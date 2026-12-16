//! motion-tool: 影片 / 圖片序列 → 遊戲骨架動作定義 JSON
//!
//! 流程: ffmpeg 抽幀(影片輸入時) → YOLO pose ONNX(ort)逐幀姿態估計
//!      → COCO 17 關節點換算骨架角度 → 平滑去抖 → 分段 → 關鍵幀抽稀 → JSON
//!      → 可選火柴人預覽(GIF/MP4/PNG 序列)與武器尖端推論。
//! 格式定義見 README.md。

use anyhow::{bail, Context, Result};
use image::imageops::FilterType;
use ort::session::Session;
use ort::value::Tensor;
use serde::Serialize;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

const SIZE: u32 = 640;
// COCO 17 關節點索引
const NOSE: usize = 0;
const L_EAR: usize = 3;
const R_EAR: usize = 4;
const L_SH: usize = 5;
const R_SH: usize = 6;
const L_EL: usize = 7;
const R_EL: usize = 8;
const L_WR: usize = 9;
const R_WR: usize = 10;
const L_HIP: usize = 11;
const R_HIP: usize = 12;
const L_KNEE: usize = 13;
const R_KNEE: usize = 14;
const L_ANK: usize = 15;
const R_ANK: usize = 16;

const BONES: [(usize, usize); 16] = [
    (5, 6), (5, 7), (7, 9), (6, 8), (8, 10), (5, 11), (6, 12), (11, 12),
    (11, 13), (13, 15), (12, 14), (14, 16), (0, 5), (0, 6), (3, 5), (4, 6),
];

#[derive(Clone, Copy, Debug, Default)]
struct Kpt {
    x: f32,
    y: f32,
    conf: f32,
}

#[derive(Clone, Debug)]
struct Detection {
    conf: f32,
    bbox: [f32; 4],
    kpts: [Kpt; 17],
}

/// 武器尖端推論(手腕延伸 + 影格差分),非偵測真值
#[derive(Serialize, Clone, Debug)]
struct Weapon {
    /// 持武器手: "L" / "R"(依腕速與信心挑選)
    hand: String,
    /// 武器方向角:0=朝下,正=朝向側(同骨段慣例)
    #[serde(rename = "angleDeg")]
    angle_deg: f32,
    /// 尖端位置(原圖像素座標)
    tip: [f32; 2],
    /// 尖端相對根節點(軀幹長單位,+x 朝向側,+y 向下)
    #[serde(rename = "tipFromRoot")]
    tip_from_root: [f32; 2],
    /// 推論信心 0-1(差分支持度)
    confidence: f32,
    inferred: bool,
    method: String,
}

#[derive(Serialize, Clone, Debug)]
struct Angles {
    torso: f32,
    head: f32,
    #[serde(rename = "upperArmL")]
    upper_arm_l: f32,
    #[serde(rename = "upperArmR")]
    upper_arm_r: f32,
    #[serde(rename = "forearmL")]
    forearm_l: f32,
    #[serde(rename = "forearmR")]
    forearm_r: f32,
    #[serde(rename = "thighL")]
    thigh_l: f32,
    #[serde(rename = "thighR")]
    thigh_r: f32,
    #[serde(rename = "shinL")]
    shin_l: f32,
    #[serde(rename = "shinR")]
    shin_r: f32,
    #[serde(rename = "elbowFlexL")]
    elbow_flex_l: f32,
    #[serde(rename = "elbowFlexR")]
    elbow_flex_r: f32,
    #[serde(rename = "kneeFlexL")]
    knee_flex_l: f32,
    #[serde(rename = "kneeFlexR")]
    knee_flex_r: f32,
}

impl Angles {
    fn max_delta(&self, o: &Angles) -> f32 {
        let a = [self.torso, self.head, self.upper_arm_l, self.upper_arm_r,
            self.forearm_l, self.forearm_r, self.thigh_l, self.thigh_r,
            self.shin_l, self.shin_r];
        let b = [o.torso, o.head, o.upper_arm_l, o.upper_arm_r,
            o.forearm_l, o.forearm_r, o.thigh_l, o.thigh_r,
            o.shin_l, o.shin_r];
        a.iter().zip(b.iter())
            .map(|(x, y)| angle_diff(*x, *y).abs())
            .fold(0.0f32, f32::max)
    }
}

#[derive(Serialize, Clone, Debug)]
struct Keyframe {
    t: f32,
    root: [f32; 2],
    #[serde(rename = "rootHeight")]
    root_height: f32,
    facing: i32,
    angles: Angles,
    #[serde(skip_serializing_if = "Option::is_none")]
    weapon: Option<Weapon>,
    keypoints: Vec<[f32; 3]>,
}

#[derive(Serialize)]
struct Segment {
    index: usize,
    name: String,
    /// 段起訖秒(相對輸入起點;--start 時相對原影片)
    start: f32,
    end: f32,
    /// 與前段銜接: "start" | "pause"(動作停頓切分) | "cut"(手動範圍)
    #[serde(rename = "linkFromPrev")]
    link_from_prev: String,
    keyframes: Vec<Keyframe>,
}

#[derive(Serialize)]
struct MotionDef {
    name: String,
    format: String,
    source: String,
    model: String,
    fps: f32,
    duration: f32,
    #[serde(rename = "frameCount")]
    frame_count: usize,
    #[serde(rename = "detectedFrames")]
    detected_frames: usize,
    #[serde(rename = "angleConvention")]
    angle_convention: String,
    segments: Vec<Segment>,
}

struct Args {
    input: PathBuf,
    output: Option<PathBuf>,
    model: PathBuf,
    fps: f32,
    conf: f32,
    smooth: usize,
    threshold: f32,
    name: Option<String>,
    start: Option<f32>,
    end: Option<f32>,
    auto_segment: bool,
    preview: Option<PathBuf>,
    weapon: bool,
    weapon_len: f32,
}

fn parse_args() -> Result<Args> {
    let mut a = Args {
        input: PathBuf::new(),
        output: None,
        model: PathBuf::from("models/yolo11n-pose.onnx"),
        fps: 12.0,
        conf: 0.35,
        smooth: 5,
        threshold: 8.0,
        name: None,
        start: None,
        end: None,
        auto_segment: false,
        preview: None,
        weapon: true,
        weapon_len: 2.2,
    };
    let argv: Vec<String> = std::env::args().skip(1).collect();
    let mut i = 0;
    while i < argv.len() {
        let s = &argv[i];
        let mut next = || -> Result<String> {
            i += 1;
            argv.get(i).cloned().context(format!("{s} 需要參數"))
        };
        match s.as_str() {
            "-o" | "--output" => a.output = Some(PathBuf::from(next()?)),
            "--model" => a.model = PathBuf::from(next()?),
            "--fps" => a.fps = next()?.parse().context("--fps 需為數字")?,
            "--conf" => a.conf = next()?.parse().context("--conf 需為數字")?,
            "--smooth" => a.smooth = next()?.parse().context("--smooth 需為整數")?,
            "--threshold" => a.threshold = next()?.parse().context("--threshold 需為數字")?,
            "--name" => a.name = Some(next()?),
            "--start" => a.start = Some(next()?.parse().context("--start 需為秒數")?),
            "--end" => a.end = Some(next()?.parse().context("--end 需為秒數")?),
            "--auto-segment" => a.auto_segment = true,
            "--preview" => a.preview = Some(PathBuf::from(next()?)),
            "--no-weapon" => a.weapon = false,
            "--weapon-len" => a.weapon_len = next()?.parse().context("--weapon-len 需為數字")?,
            "-h" | "--help" => {
                print_help();
                std::process::exit(0);
            }
            _ if s.starts_with('-') => bail!("未知選項 {s}(--help 看用法)"),
            _ => {
                if !a.input.as_os_str().is_empty() {
                    bail!("只能有一個輸入路徑");
                }
                a.input = PathBuf::from(s);
            }
        }
        i += 1;
    }
    if a.input.as_os_str().is_empty() {
        print_help();
        bail!("缺少輸入路徑");
    }
    Ok(a)
}

fn print_help() {
    println!(
        "motion-tool — 影片/圖片序列 → 骨架動作定義 JSON\n\n\
         用法: motion-tool <輸入> [選項]\n\
         輸入: 影片檔(mp4/mov/webm…需 ffmpeg) / 圖片目錄 / 單張圖片\n\n\
         選項:\n  \
         -o, --output <檔>     輸出 JSON(預設 stdout)\n  \
         --model <檔>          ONNX 模型(預設 models/yolo11n-pose.onnx)\n  \
         --fps <n>             影片抽幀率/圖片序列幀率(預設 12)\n  \
         --conf <0-1>          偵測信心門檻(預設 0.35)\n  \
         --smooth <n>          平滑窗格幀數(預設 5,1=不平滑)\n  \
         --threshold <度>      關鍵幀抽稀角度門檻(預設 8,0=全幀)\n  \
         --name <名稱>         動作名稱(預設取輸入檔名)\n  \
         --start <秒> --end <秒>  只處理此時間段(影片/序列皆可)\n  \
         --auto-segment        依動作停頓自動切段,每段一個招式定義\n  \
         --preview <路徑>      火柴人預覽:.gif / .mp4(需 ffmpeg)/ 目錄(PNG 序列)\n  \
         --no-weapon           關閉武器尖端推論\n  \
         --weapon-len <倍數>   武器長=前臂長×倍數(預設 2.2,約劍長)"
    );
}

fn is_image(p: &Path) -> bool {
    matches!(
        p.extension().and_then(|e| e.to_str()).map(|e| e.to_ascii_lowercase()).as_deref(),
        Some("jpg" | "jpeg" | "png" | "webp" | "bmp")
    )
}

fn collect_frames(input: &Path, fps: f32, start: Option<f32>, end: Option<f32>)
    -> Result<(Vec<PathBuf>, Option<PathBuf>)>
{
    if input.is_dir() {
        let mut v: Vec<PathBuf> = std::fs::read_dir(input)?
            .filter_map(|e| e.ok().map(|e| e.path()))
            .filter(|p| is_image(p))
            .collect();
        v.sort();
        if v.is_empty() {
            bail!("目錄 {} 內沒有圖片(jpg/png/webp/bmp)", input.display());
        }
        return Ok((slice_range(v, fps, start, end), None));
    }
    if !input.exists() {
        bail!("輸入不存在: {}", input.display());
    }
    if is_image(input) {
        return Ok((vec![input.to_path_buf()], None));
    }
    let tmp = std::env::temp_dir().join(format!("motion-tool-{}", std::process::id()));
    std::fs::create_dir_all(&tmp)?;
    let pattern = tmp.join("frame_%06d.png");
    let mut cmd = Command::new("ffmpeg");
    cmd.arg("-y");
    if let Some(s) = start {
        cmd.args(["-ss", &s.to_string()]);
    }
    cmd.arg("-i").arg(input);
    if let (Some(s), Some(e)) = (start, end) {
        cmd.args(["-t", &(e - s).max(0.01).to_string()]);
    } else if let Some(e) = end {
        cmd.args(["-t", &e.to_string()]);
    }
    cmd.args(["-vf", &format!("fps={fps}"), "-vsync", "vfr"])
        .arg(&pattern)
        .stdout(Stdio::null())
        .stderr(Stdio::null());
    match cmd.status() {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
            bail!(
                "找不到 ffmpeg:影片輸入需要外部 ffmpeg 抽幀。\n\
                 Windows: winget install Gyan.FFmpeg(或自 ffmpeg.org 下載後加入 PATH)\n\
                 macOS: brew install ffmpeg / Linux: apt install ffmpeg\n\
                 或先自行抽幀成圖片目錄再輸入目錄。"
            );
        }
        Err(e) => return Err(e).context("執行 ffmpeg 失敗"),
        Ok(s) if !s.success() => bail!("ffmpeg 抽幀失敗(檔案格式不支援?): {}", input.display()),
        Ok(_) => {}
    }
    let mut v: Vec<PathBuf> = std::fs::read_dir(&tmp)?
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| is_image(p))
        .collect();
    v.sort();
    if v.is_empty() {
        bail!("ffmpeg 未抽出任何幀: {}", input.display());
    }
    Ok((v, Some(tmp)))
}

fn slice_range(v: Vec<PathBuf>, fps: f32, start: Option<f32>, end: Option<f32>) -> Vec<PathBuf> {
    let s = start.map(|x| (x * fps) as usize).unwrap_or(0);
    let e = end.map(|x| (x * fps).ceil() as usize).unwrap_or(v.len());
    v.into_iter().skip(s).take(e.saturating_sub(s).max(1)).collect()
}

/// letterbox 到 640x640,回傳 (CHW data, scale, pad_x, pad_y)
fn preprocess(img: &image::DynamicImage) -> (Vec<f32>, f32, f32, f32) {
    let (w, h) = (img.width() as f32, img.height() as f32);
    let scale = (SIZE as f32 / w).min(SIZE as f32 / h);
    let nw = (w * scale).round() as u32;
    let nh = (h * scale).round() as u32;
    let resized = img.resize_exact(nw, nh, FilterType::Triangle).to_rgb8();
    let pad_x = (SIZE - nw) as f32 / 2.0;
    let pad_y = (SIZE - nh) as f32 / 2.0;
    let mut data = vec![114.0f32 / 255.0; 3 * (SIZE * SIZE) as usize];
    for (x, y, px) in resized.enumerate_pixels() {
        let ix = (x + pad_x as u32) as usize;
        let iy = (y + pad_y as u32) as usize;
        for c in 0..3 {
            data[c * (SIZE * SIZE) as usize + iy * SIZE as usize + ix] = px[c] as f32 / 255.0;
        }
    }
    (data, scale, pad_x, pad_y)
}

fn iou(a: &[f32; 4], b: &[f32; 4]) -> f32 {
    let x1 = a[0].max(b[0]);
    let y1 = a[1].max(b[1]);
    let x2 = a[2].min(b[2]);
    let y2 = a[3].min(b[3]);
    let inter = (x2 - x1).max(0.0) * (y2 - y1).max(0.0);
    let area = |r: &[f32; 4]| (r[2] - r[0]).max(0.0) * (r[3] - r[1]).max(0.0);
    inter / (area(a) + area(b) - inter + 1e-6)
}

/// 單幀推論:YOLO pose 輸出 [1, 56, 8400] = cx,cy,w,h,conf + 17*(x,y,conf)
fn detect(session: &mut Session, img: &image::DynamicImage, conf_thr: f32) -> Result<Vec<Detection>> {
    let (data, scale, pad_x, pad_y) = preprocess(img);
    let input = Tensor::from_array(([1usize, 3, SIZE as usize, SIZE as usize], data)).map_err(|e| anyhow::anyhow!("{e}"))?;
    let outputs = session.run(ort::inputs!["images" => input]).map_err(|e| anyhow::anyhow!("{e}"))?;
    let (shape, pred) = outputs["output0"].try_extract_tensor::<f32>().map_err(|e| anyhow::anyhow!("{e}"))?;
    // shape [1,56,N],row-major:pred[row*N + i]
    let rows = shape[1] as usize;
    let n = shape[2] as usize;
    if rows < 56 {
        bail!("模型輸出形狀異常 {shape:?},需 YOLO pose(56 列)");
    }
    let at = |r: usize, i: usize| pred[r * n + i];
    let unmap = |x: f32, y: f32| ((x - pad_x) / scale, (y - pad_y) / scale);
    let mut dets = Vec::new();
    for i in 0..n {
        let conf = at(4, i);
        if conf < conf_thr {
            continue;
        }
        let (cx, cy, w, h) = (at(0, i), at(1, i), at(2, i), at(3, i));
        let (x1, y1) = unmap(cx - w / 2.0, cy - h / 2.0);
        let (x2, y2) = unmap(cx + w / 2.0, cy + h / 2.0);
        let mut kpts = [Kpt::default(); 17];
        for k in 0..17 {
            let (kx, ky) = unmap(at(5 + k * 3, i), at(5 + k * 3 + 1, i));
            kpts[k] = Kpt { x: kx, y: ky, conf: at(5 + k * 3 + 2, i) };
        }
        dets.push(Detection { conf, bbox: [x1, y1, x2, y2], kpts });
    }
    dets.sort_by(|a, b| b.conf.total_cmp(&a.conf));
    let mut kept: Vec<Detection> = Vec::new();
    for d in dets {
        if kept.iter().all(|k| iou(&k.bbox, &d.bbox) < 0.45) {
            kept.push(d);
        }
    }
    Ok(kept)
}

fn seg_angle(from: Kpt, to: Kpt, facing: f32) -> f32 {
    let dx = (to.x - from.x) * facing;
    let dy = to.y - from.y;
    dx.atan2(dy).to_degrees()
}

fn flex_angle(a: Kpt, joint: Kpt, b: Kpt) -> f32 {
    let (v1x, v1y) = (a.x - joint.x, a.y - joint.y);
    let (v2x, v2y) = (b.x - joint.x, b.y - joint.y);
    let dot = v1x * v2x + v1y * v2y;
    let m = (v1x.hypot(v1y) * v2x.hypot(v2y)).max(1e-6);
    (dot / m).clamp(-1.0, 1.0).acos().to_degrees()
}

fn angle_diff(a: f32, b: f32) -> f32 {
    let mut d = a - b;
    while d > 180.0 { d -= 360.0; }
    while d < -180.0 { d += 360.0; }
    d
}

fn mid(a: Kpt, b: Kpt) -> Kpt {
    Kpt { x: (a.x + b.x) / 2.0, y: (a.y + b.y) / 2.0, conf: (a.conf + b.conf) / 2.0 }
}

fn round2(v: f32) -> f32 {
    (v * 100.0).round() / 100.0
}

/// 武器尖端推論:前臂方向延伸 + 沿射線找影格差分支持的最遠點
fn infer_weapon(
    k: &[Kpt; 17],
    prev_k: Option<&[Kpt; 17]>,
    gray: &image::GrayImage,
    prev_gray: Option<&image::GrayImage>,
    gray_scale: f32,
    facing: f32,
    hip_c: Kpt,
    torso_len: f32,
    weapon_len_ratio: f32,
) -> Option<Weapon> {
    // 挑手:腕速大者優先,其次信心
    let speed = |idx: usize| -> f32 {
        prev_k.map(|p| (k[idx].x - p[idx].x).hypot(k[idx].y - p[idx].y)).unwrap_or(0.0)
    };
    let (hand, el, wr) = if speed(R_WR) + k[R_WR].conf * 5.0 >= speed(L_WR) + k[L_WR].conf * 5.0 {
        ("R", R_EL, R_WR)
    } else {
        ("L", L_EL, L_WR)
    };
    if k[wr].conf < 0.2 || k[el].conf < 0.2 {
        return None;
    }
    let (dx, dy) = (k[wr].x - k[el].x, k[wr].y - k[el].y);
    let forearm = dx.hypot(dy).max(1e-6);
    let (ux, uy) = (dx / forearm, dy / forearm);
    let nominal_len = forearm * weapon_len_ratio;
    // 差分法:沿射線步進,找差分強的點;最遠連續支持點為尖端候選
    let (mut tip_len, mut support) = (nominal_len, 0.0f32);
    if let Some(pg) = prev_gray {
        let steps = 40;
        let mut hits = 0;
        let mut farthest = 0.0f32;
        for s in 1..=steps {
            let d = nominal_len * 1.4 * s as f32 / steps as f32;
            let x = ((k[wr].x + ux * d) * gray_scale) as i32;
            let y = ((k[wr].y + uy * d) * gray_scale) as i32;
            if x < 0 || y < 0 || x >= gray.width() as i32 || y >= gray.height() as i32 {
                break;
            }
            let cur = gray.get_pixel(x as u32, y as u32)[0] as i32;
            let prev = pg.get_pixel(x as u32, y as u32)[0] as i32;
            if (cur - prev).abs() > 28 {
                hits += 1;
                farthest = d;
            }
        }
        if hits >= 3 && farthest > forearm * 0.5 {
            tip_len = farthest;
            support = (hits as f32 / steps as f32).min(1.0);
        }
    }
    let tip = [k[wr].x + ux * tip_len, k[wr].y + uy * tip_len];
    let angle = seg_angle(k[el], Kpt { x: tip[0], y: tip[1], conf: 1.0 }, facing);
    Some(Weapon {
        hand: hand.into(),
        angle_deg: round2(angle),
        tip: [round2(tip[0]), round2(tip[1])],
        tip_from_root: [
            round2((tip[0] - hip_c.x) * facing / torso_len.max(1e-6)),
            round2((tip[1] - hip_c.y) / torso_len.max(1e-6)),
        ],
        confidence: round2((0.35 + 0.65 * support) * k[wr].conf),
        inferred: true,
        method: if support > 0.0 { "wrist-extension+frame-diff".into() } else { "wrist-extension".into() },
    })
}

fn to_keyframe(
    t: f32,
    k: &[Kpt; 17],
    origin: (f32, f32),
    torso_len: f32,
    weapon: Option<Weapon>,
) -> Keyframe {
    let hip_c = mid(k[L_HIP], k[R_HIP]);
    let sh_c = mid(k[L_SH], k[R_SH]);
    let head_ref = if k[NOSE].conf > 0.3 { k[NOSE] } else { mid(k[L_EAR], k[R_EAR]) };
    let facing = if head_ref.x >= sh_c.x { 1.0f32 } else { -1.0 };
    let ear_c = mid(k[L_EAR], k[R_EAR]);
    let head_top = if ear_c.conf > 0.3 { ear_c } else { k[NOSE] };
    let ground_y = (k[L_ANK].y + k[R_ANK].y) / 2.0;
    let tl = torso_len.max(1e-6);
    let torso = ((sh_c.x - hip_c.x) * facing).atan2(-(sh_c.y - hip_c.y)).to_degrees();
    let head = ((head_top.x - sh_c.x) * facing).atan2(-(head_top.y - sh_c.y)).to_degrees();
    let mut kf = Keyframe {
        t,
        root: [(hip_c.x - origin.0) * facing / tl, (hip_c.y - origin.1) / tl],
        root_height: (ground_y - hip_c.y) / tl,
        facing: facing as i32,
        angles: Angles {
            torso,
            head,
            upper_arm_l: seg_angle(k[L_SH], k[L_EL], facing),
            upper_arm_r: seg_angle(k[R_SH], k[R_EL], facing),
            forearm_l: seg_angle(k[L_EL], k[L_WR], facing),
            forearm_r: seg_angle(k[R_EL], k[R_WR], facing),
            thigh_l: seg_angle(k[L_HIP], k[L_KNEE], facing),
            thigh_r: seg_angle(k[R_HIP], k[R_KNEE], facing),
            shin_l: seg_angle(k[L_KNEE], k[L_ANK], facing),
            shin_r: seg_angle(k[R_KNEE], k[R_ANK], facing),
            elbow_flex_l: flex_angle(k[L_SH], k[L_EL], k[L_WR]),
            elbow_flex_r: flex_angle(k[R_SH], k[R_EL], k[R_WR]),
            knee_flex_l: flex_angle(k[L_HIP], k[L_KNEE], k[L_ANK]),
            knee_flex_r: flex_angle(k[R_HIP], k[R_KNEE], k[R_ANK]),
        },
        weapon,
        keypoints: k.iter().map(|p| [round2(p.x), round2(p.y), round2(p.conf)]).collect(),
    };
    round_keyframe(&mut kf);
    kf
}

fn round_keyframe(kf: &mut Keyframe) {
    kf.t = round2(kf.t);
    kf.root = [round2(kf.root[0]), round2(kf.root[1])];
    kf.root_height = round2(kf.root_height);
    let a = &mut kf.angles;
    for v in [
        &mut a.torso, &mut a.head, &mut a.upper_arm_l, &mut a.upper_arm_r,
        &mut a.forearm_l, &mut a.forearm_r, &mut a.thigh_l, &mut a.thigh_r,
        &mut a.shin_l, &mut a.shin_r, &mut a.elbow_flex_l, &mut a.elbow_flex_r,
        &mut a.knee_flex_l, &mut a.knee_flex_r,
    ] {
        *v = round2(*v);
    }
}

/// 自動切段:關節角速度+根速度持續低於門檻 >=0.4s 視為停頓,在停頓中點切
fn auto_segment_bounds(all: &[Keyframe], fps: f32) -> Vec<(usize, usize)> {
    if all.len() < 3 {
        return vec![(0, all.len())];
    }
    let mut speed = vec![0.0f32; all.len()];
    for i in 1..all.len() {
        let ang = all[i].angles.max_delta(&all[i - 1].angles);
        let root = (all[i].root[0] - all[i - 1].root[0])
            .hypot(all[i].root[1] - all[i - 1].root[1]) * 60.0;
        speed[i] = ang + root;
    }
    let min_pause = (0.4 * fps).ceil() as usize;
    let min_seg = (0.5 * fps).ceil() as usize;
    let mut cuts = vec![0usize];
    let mut i = 1;
    while i < all.len() {
        if speed[i] < 3.0 {
            let start = i;
            while i < all.len() && speed[i] < 3.0 {
                i += 1;
            }
            if i - start >= min_pause && i < all.len() {
                let cut = (start + i) / 2;
                if cut - *cuts.last().unwrap() >= min_seg && all.len() - cut >= min_seg {
                    cuts.push(cut);
                }
            }
        } else {
            i += 1;
        }
    }
    cuts.push(all.len());
    cuts.windows(2).map(|w| (w[0], w[1])).collect()
}

fn thin(all: &[Keyframe], threshold: f32) -> Vec<Keyframe> {
    if threshold <= 0.0 || all.len() <= 2 {
        return all.to_vec();
    }
    let mut out = vec![all[0].clone()];
    for kf in all.iter().skip(1) {
        let last = out.last().unwrap();
        let root_move = (kf.root[0] - last.root[0]).hypot(kf.root[1] - last.root[1]);
        if kf.angles.max_delta(&last.angles) >= threshold || root_move >= 0.08 {
            out.push(kf.clone());
        }
    }
    if out.last().map(|k| k.t) != all.last().map(|k| k.t) {
        out.push(all.last().unwrap().clone());
    }
    out
}

// ---------- 火柴人預覽 ----------

fn draw_line(img: &mut image::RgbImage, x0: i32, y0: i32, x1: i32, y1: i32, color: [u8; 3], thick: i32) {
    let steps = (x1 - x0).abs().max((y1 - y0).abs()).max(1);
    for s in 0..=steps {
        let x = x0 + (x1 - x0) * s / steps;
        let y = y0 + (y1 - y0) * s / steps;
        for dy in -thick..=thick {
            for dx in -thick..=thick {
                let (px, py) = (x + dx, y + dy);
                if px >= 0 && py >= 0 && px < img.width() as i32 && py < img.height() as i32 {
                    img.put_pixel(px as u32, py as u32, image::Rgb(color));
                }
            }
        }
    }
}

fn render_stick(
    seq: &[[Kpt; 17]],
    weapons: &[Option<Weapon>],
    src_w: u32,
    src_h: u32,
) -> Vec<image::RgbImage> {
    let scale = 480.0 / src_w.max(src_h) as f32;
    let (w, h) = ((src_w as f32 * scale) as u32, (src_h as f32 * scale) as u32);
    let pt = |p: Kpt| ((p.x * scale) as i32, (p.y * scale) as i32);
    seq.iter()
        .enumerate()
        .map(|(i, k)| {
            let mut img = image::RgbImage::from_pixel(w, h, image::Rgb([24, 24, 32]));
            // 地面線
            let gy = ((k[L_ANK].y + k[R_ANK].y) / 2.0 * scale) as i32;
            draw_line(&mut img, 0, gy, w as i32 - 1, gy, [70, 70, 90], 0);
            for (a, b) in BONES {
                if k[a].conf > 0.15 && k[b].conf > 0.15 {
                    let (x0, y0) = pt(k[a]);
                    let (x1, y1) = pt(k[b]);
                    draw_line(&mut img, x0, y0, x1, y1, [240, 230, 200], 1);
                }
            }
            for p in k.iter() {
                if p.conf > 0.15 {
                    let (x, y) = pt(*p);
                    draw_line(&mut img, x, y, x, y, [255, 90, 60], 2);
                }
            }
            if let Some(Some(wp)) = weapons.get(i) {
                let wr = if wp.hand == "R" { k[R_WR] } else { k[L_WR] };
                let (x0, y0) = pt(wr);
                let (x1, y1) = ((wp.tip[0] * scale) as i32, (wp.tip[1] * scale) as i32);
                draw_line(&mut img, x0, y0, x1, y1, [120, 220, 255], 1);
                draw_line(&mut img, x1, y1, x1, y1, [120, 220, 255], 2);
            }
            img
        })
        .collect()
}

fn write_preview(path: &Path, frames: &[image::RgbImage], fps: f32) -> Result<()> {
    let ext = path.extension().and_then(|e| e.to_str()).unwrap_or("").to_ascii_lowercase();
    match ext.as_str() {
        "gif" => {
            let file = std::fs::File::create(path)?;
            let mut enc = image::codecs::gif::GifEncoder::new_with_speed(file, 10);
            enc.set_repeat(image::codecs::gif::Repeat::Infinite)?;
            let delay = image::Delay::from_numer_denom_ms((1000.0 / fps) as u32, 1);
            for f in frames {
                let rgba = image::DynamicImage::ImageRgb8(f.clone()).to_rgba8();
                enc.encode_frame(image::Frame::from_parts(rgba, 0, 0, delay))?;
            }
        }
        "mp4" | "webm" | "mov" => {
            let (w, h) = (frames[0].width(), frames[0].height());
            let mut child = Command::new("ffmpeg")
                .args(["-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                       "-s", &format!("{w}x{h}"), "-r", &fps.to_string(),
                       "-i", "-", "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-pix_fmt", "yuv420p"])
                .arg(path)
                .stdin(Stdio::piped())
                .stdout(Stdio::null())
                .stderr(Stdio::null())
                .spawn()
                .map_err(|e| {
                    if e.kind() == std::io::ErrorKind::NotFound {
                        anyhow::anyhow!("MP4 預覽需要 ffmpeg;或改用 .gif / PNG 目錄")
                    } else {
                        e.into()
                    }
                })?;
            {
                let stdin = child.stdin.as_mut().unwrap();
                for f in frames {
                    stdin.write_all(f.as_raw())?;
                }
            }
            let st = child.wait()?;
            if !st.success() {
                bail!("ffmpeg 寫預覽失敗");
            }
        }
        _ => {
            // 目錄:PNG 序列
            std::fs::create_dir_all(path)?;
            for (i, f) in frames.iter().enumerate() {
                f.save(path.join(format!("stick_{i:06}.png")))?;
            }
        }
    }
    eprintln!("火柴人預覽:{} 幀 → {}", frames.len(), path.display());
    Ok(())
}

fn main() -> Result<()> {
    let args = parse_args()?;
    if !args.model.exists() {
        bail!(
            "找不到模型 {}。下載:yolo11n-pose.onnx 放到 models/(見 README,授權 AGPL-3.0)",
            args.model.display()
        );
    }
    let (frames, tmp) = collect_frames(&args.input, args.fps, args.start, args.end)?;
    // load-dynamic:自動尋找 onnxruntime 共享庫(ORT_DYLIB_PATH 優先)
    if std::env::var_os("ORT_DYLIB_PATH").is_none() {
        let names = ["onnxruntime.dll", "libonnxruntime.so", "libonnxruntime.dylib"];
        let mut dirs = vec![PathBuf::from("."), PathBuf::from("runtime/lib"), PathBuf::from("runtime")];
        if let Ok(exe) = std::env::current_exe() {
            if let Some(d) = exe.parent() {
                dirs.push(d.to_path_buf());
                dirs.push(d.join("runtime/lib"));
            }
        }
        'outer: for d in &dirs {
            for n in names {
                let p = d.join(n);
                if p.exists() {
                    std::env::set_var("ORT_DYLIB_PATH", &p);
                    break 'outer;
                }
            }
        }
    }
    let env = ort::init().with_name("motion-tool").build().map_err(|e| anyhow::anyhow!("{e}"))?;
    let mut session = Session::builder(&env)
        .map_err(|e| anyhow::anyhow!("{e}"))?
        .with_optimization_level(ort::session::builder::GraphOptimizationLevel::Level3)
        .map_err(|e| anyhow::anyhow!("{e}"))?
        .commit_from_file(&args.model)
        .map_err(|e| anyhow::anyhow!("{e}"))
        .with_context(|| format!("載入模型失敗: {}", args.model.display()))?;

    let mut seq: Vec<Option<[Kpt; 17]>> = Vec::with_capacity(frames.len());
    let mut grays: Vec<image::GrayImage> = Vec::with_capacity(frames.len());
    let mut gray_scale = 1.0f32;
    let (mut src_w, mut src_h) = (0u32, 0u32);
    let mut prev_center: Option<(f32, f32)> = None;
    for f in &frames {
        let img = image::open(f).with_context(|| format!("讀圖失敗: {}", f.display()))?;
        src_w = img.width();
        src_h = img.height();
        // 差分用灰階縮圖
        gray_scale = (480.0 / src_w.max(src_h) as f32).min(1.0);
        let gw = (src_w as f32 * gray_scale) as u32;
        let gh = (src_h as f32 * gray_scale) as u32;
        grays.push(img.resize_exact(gw.max(1), gh.max(1), FilterType::Triangle).to_luma8());
        let dets = detect(&mut session, &img, args.conf)?;
        let pick = match prev_center {
            Some((px, py)) if dets.len() > 1 => dets.iter().min_by(|a, b| {
                let da = ((a.bbox[0] + a.bbox[2]) / 2.0 - px).hypot((a.bbox[1] + a.bbox[3]) / 2.0 - py);
                let db = ((b.bbox[0] + b.bbox[2]) / 2.0 - px).hypot((b.bbox[1] + b.bbox[3]) / 2.0 - py);
                da.total_cmp(&db)
            }),
            _ => dets.first(),
        };
        match pick {
            Some(d) => {
                prev_center = Some(((d.bbox[0] + d.bbox[2]) / 2.0, (d.bbox[1] + d.bbox[3]) / 2.0));
                seq.push(Some(d.kpts));
            }
            None => seq.push(None),
        }
    }
    if let Some(t) = &tmp {
        let _ = std::fs::remove_dir_all(t);
    }
    let detected = seq.iter().filter(|s| s.is_some()).count();
    if detected == 0 {
        bail!("所有幀都未偵測到人物(降低 --conf 或確認畫面有人物全身)");
    }
    let mut filled: Vec<[Kpt; 17]> = Vec::with_capacity(seq.len());
    let first = *seq.iter().flatten().next().unwrap();
    let mut last = first;
    for s in &seq {
        if let Some(k) = s {
            last = *k;
        }
        filled.push(last);
    }
    // 平滑:移動平均(信心加權)
    let win = if args.smooth % 2 == 0 { args.smooth + 1 } else { args.smooth.max(1) };
    let half = win / 2;
    let mut smoothed = filled.clone();
    if win > 1 {
        for i in 0..filled.len() {
            for j in 0..17 {
                let (mut sx, mut sy, mut sw) = (0.0f32, 0.0f32, 0.0f32);
                for d in 0..win {
                    let idx = (i + d).saturating_sub(half).min(filled.len() - 1);
                    let p = filled[idx][j];
                    let w = p.conf.max(0.05);
                    sx += p.x * w;
                    sy += p.y * w;
                    sw += w;
                }
                smoothed[i][j].x = sx / sw;
                smoothed[i][j].y = sy / sw;
            }
        }
    }
    let hip0 = mid(smoothed[0][L_HIP], smoothed[0][R_HIP]);
    let sh0 = mid(smoothed[0][L_SH], smoothed[0][R_SH]);
    let torso_len = (sh0.x - hip0.x).hypot(sh0.y - hip0.y).max(1e-6);
    let t_offset = args.start.unwrap_or(0.0);

    // 武器推論(逐幀,平滑前座標較貼差分;用 smoothed 保持一致)
    let weapons: Vec<Option<Weapon>> = if args.weapon {
        smoothed
            .iter()
            .enumerate()
            .map(|(i, k)| {
                let hip_c = mid(k[L_HIP], k[R_HIP]);
                let sh_c = mid(k[L_SH], k[R_SH]);
                let head_ref = if k[NOSE].conf > 0.3 { k[NOSE] } else { mid(k[L_EAR], k[R_EAR]) };
                let facing = if head_ref.x >= sh_c.x { 1.0 } else { -1.0 };
                infer_weapon(
                    k,
                    if i > 0 { Some(&smoothed[i - 1]) } else { None },
                    &grays[i],
                    if i > 0 { Some(&grays[i - 1]) } else { None },
                    gray_scale,
                    facing,
                    hip_c,
                    torso_len,
                    args.weapon_len,
                )
            })
            .collect()
    } else {
        vec![None; smoothed.len()]
    };

    let all: Vec<Keyframe> = smoothed
        .iter()
        .enumerate()
        .map(|(i, k)| {
            to_keyframe(
                t_offset + i as f32 / args.fps,
                k,
                (hip0.x, hip0.y),
                torso_len,
                weapons[i].clone(),
            )
        })
        .collect();

    let name = args.name.clone().unwrap_or_else(|| {
        args.input
            .file_stem()
            .map(|s| s.to_string_lossy().into_owned())
            .unwrap_or_else(|| "motion".into())
    });
    let bounds = if args.auto_segment {
        auto_segment_bounds(&all, args.fps)
    } else {
        vec![(0, all.len())]
    };
    let segments: Vec<Segment> = bounds
        .iter()
        .enumerate()
        .map(|(idx, (s, e))| Segment {
            index: idx,
            name: if bounds.len() > 1 { format!("{name}_{}", idx + 1) } else { name.clone() },
            start: round2(all[*s].t),
            end: round2(all[e - 1].t),
            link_from_prev: if idx == 0 {
                "start".into()
            } else if args.auto_segment {
                "pause".into()
            } else {
                "cut".into()
            },
            keyframes: thin(&all[*s..*e], args.threshold),
        })
        .collect();

    if let Some(p) = &args.preview {
        let stick = render_stick(&smoothed, &weapons, src_w, src_h);
        write_preview(p, &stick, args.fps)?;
    }

    let def = MotionDef {
        name,
        format: "motion-def/v1".into(),
        source: args.input.display().to_string(),
        model: args.model.display().to_string(),
        fps: args.fps,
        duration: round2(frames.len() as f32 / args.fps),
        frame_count: frames.len(),
        detected_frames: detected,
        angle_convention:
            "degrees; limb/weapon segment 0=pointing down, positive=toward facing side; torso/head 0=upright, positive=lean forward; flex 180=straight; weapon is inferred (wrist extension + frame diff)"
                .into(),
        segments,
    };
    let json = serde_json::to_string_pretty(&def)?;
    match &args.output {
        Some(p) => {
            std::fs::write(p, &json)?;
            eprintln!(
                "完成:{} 幀(偵測到 {}),{} 段,關鍵幀 {} → {}",
                def.frame_count,
                def.detected_frames,
                def.segments.len(),
                def.segments.iter().map(|s| s.keyframes.len()).sum::<usize>(),
                p.display()
            );
        }
        None => println!("{json}"),
    }
    Ok(())
}
