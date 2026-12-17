# motion-tool — 影片轉骨架動作定義

把武術/動作影片轉成遊戲骨架動作定義 JSON：逐幀姿態估計（YOLO pose ONNX + ort）
→ COCO 17 關節點換算骨架角度 → 平滑去抖 → 分段 → 關鍵幀抽稀。
附火柴人預覽與武器尖端推論，方便人工檢查推論品質。

## 用法

```sh
motion-tool <輸入> [選項]
# 輸入:影片檔(mp4/mov/webm,需 ffmpeg)/ 圖片目錄 / 單張圖片

# 例:燕雲招式影片,12fps 抽幀,自動分段,輸出 JSON + 火柴人 GIF
motion-tool yanyun-skill.mp4 --fps 12 --auto-segment \
  --preview stick.gif -o skill.json

# 只取 3.5~7 秒
motion-tool yanyun-skill.mp4 --start 3.5 --end 7 -o skill.json
```

選項：`--model`、`--fps`（預設 12）、`--conf`（預設 0.35）、
`--smooth`（平滑窗格，預設 5）、`--threshold`（關鍵幀抽稀角度門檻，預設 8°，0=全幀）、
`--start/--end`（秒）、`--auto-segment`（依停頓切段）、
`--preview <路徑>`（`.gif` / `.mp4` / 目錄=PNG 序列）、
`--no-weapon`、`--weapon-len <倍數>`（武器長=前臂長×倍數，預設 2.2 約劍長）、
`--name`、`--crop auto|x,y,w,h`（預處理裁切放大，見下）、
`-o`（預設 stdout）。`--help` 看完整說明。

## 輸出格式 motion-def/v1

```jsonc
{
  "name": "skill",
  "format": "motion-def/v1",
  "fps": 12, "duration": 3.5,
  "frameCount": 42, "detectedFrames": 42,
  "segments": [              // 每段一個招式;--auto-segment 時多段
    {
      "index": 0, "name": "skill_1",
      "start": 0.0, "end": 1.83,
      "linkFromPrev": "start",   // start | pause(停頓切分) | cut
      "keyframes": [
        {
          "t": 0.0,                       // 秒
          "root": [0.0, 0.0],             // 髖中心位移,軀幹長單位,相對首幀,+x 朝向側 +y 向下
          "rootHeight": 1.12,             // 髖高(軀幹長單位,相對雙踝平均)
          "facing": 1,                    // 1=面朝畫面右 -1=左
          "angles": {                     // 度;骨段 0=朝下,正=朝向側
            "torso": -4.52,               // 0=直立,正=前傾
            "head": -0.22,
            "upperArmL": 53.11, "upperArmR": 59.82,
            "forearmL": 111.14, "forearmR": 127.04,  // 90=水平向前,>90 上舉
            "thighL": -15.6, "thighR": 20.74,
            "shinL": -24.46, "shinR": -1.54,
            "elbowFlexL": 121.97, "elbowFlexR": 112.77,  // 內角,180=伸直
            "kneeFlexL": 171.14, "kneeFlexR": 157.72
          },
          "weapon": {                     // 推論值,非偵測真值
            "hand": "R",
            "angleDeg": 127.04,           // 武器方向角,同骨段慣例
            "tip": [506.91, 85.17],       // 尖端原圖像素座標
            "tipFromRoot": [1.49, -1.47], // 尖端相對根節點(軀幹長單位)
            "confidence": 0.34,
            "inferred": true,
            "method": "wrist-extension+frame-diff"
          },
          "keypoints": [[x, y, conf], ...]  // COCO 17 點原圖座標,供除錯
        }
      ]
    }
  ]
}
```

角度已鏡像正規化：不論人物面朝左或右，「正」一律朝向側，遊戲端不用再翻。

## 分段

- `--start/--end`：手動取時間段（影片以 ffmpeg `-ss/-t` 抽幀；圖片目錄以 fps 換算幀號）。
- `--auto-segment`：關節角速度＋根速度持續低於門檻 ≥0.4 秒視為停頓，
  在停頓中點切段，每段一個招式，`linkFromPrev: "pause"` 標記銜接。
  招式連綿無停頓（如太極套路）會整段不切，屬預期行為。

## 預處理裁切放大（`--crop`）

人物只占畫面一小塊時，先把人物區塊剪出來放大再偵測，等同剪輯時
放大人物區塊：模型 letterbox 到 640 的有效解析度大幅提升。

```sh
# auto:先抽樣幀全圖偵測,人物框聯集+邊距定裁切框
motion-tool yanyun-skill.mp4 --start 2 --crop auto -o skill.json
# 手動:原圖像素矩形 x,y,w,h(已知人物位置/要避開 UI 時)
motion-tool yanyun-skill.mp4 --start 2 --crop 349,320,824,608 -o skill.json
```

- **auto 定框**：抽樣約 48–61 幀全圖偵測（追蹤上一幀中心挑人），
  人物框取 2/98 百分位穩健聯集去離群；裁切高以人物框高中位數
  /0.65 為目標（人物占裁切高約 65%），聯集較高（跳躍/翻滾）時
  放寬至 /0.60 下限（占高仍 ≥60%，極值幀可能輕微裁到頭腳）；
  寬取聯集寬 ×1.18 與高 ×0.72 較大者。抽樣偵測不到 3 幀會報錯，
  改手動框或降低 `--conf`。
- **放大**：影片輸入以 ffmpeg `crop+scale`（lanczos）重新抽幀，
  放大至裁切高約 960、寬上限 1280（裁切本身已大時不縮小）；
  圖片/目錄輸入逐幀記憶體裁切放大。放大是插值，不產生新細節，
  收益來自模型輸入中人物像素變多、背景/UI 干擾變少。
- **座標映射**：偵測在裁切放大圖上做，`keypoints` 與武器 `tip`
  一律映射回原圖像素（`orig = crop_origin + det / scale`），
  下游轉換器不用改。輸出 JSON 頂層 `crop` 欄位記錄
  mode/矩形/scale/輸出尺寸/auto 的 `personHeightRatio`。
- **漏偵測 fallback**：裁切圖漏偵測的幀（特效填滿裁切框、人物
  移出固定裁切範圍）自動退回全圖偵測該幀，避免固定裁切反而
  丟幀。與逐幀追蹤裁切（`--no-track-crop`）可疊加：預處理
  裁切定大框、追蹤裁切再逐幀微調。
- **限度**：裁切框固定整段，人物大範圍移動/鏡頭跟隨時聯集變大、
  占高比下降；auto 抽樣多一輪推論（約 +50% 時間）。錄屏 UI 段
  仍請用 `--start` 跳過，否則 auto 會把 UI 裡的小人物算進聯集。

實測（燕雲影片 `--start 2 --fps 12`，121 幀，2026-12-17）：
auto 裁切 (349,320) 824×608 → 1280×944（×1.55），人物框高中位數
365px、占裁切高 60%（原畫面 39%）。

| 設定 | 偵測 | 關節信心均值 | 腕信心 | 角度抖動 mean/p95 | facing 翻轉 |
|---|---|---|---|---|---|
| 預設（追蹤裁切） | 119/121（98.3%） | 0.781 | 0.802 | 10.23° / 28.22° | 4 |
| 預設 + `--crop auto` | 118/121（97.5%） | 0.783 | 0.809 | 9.59° / 23.18° | 2 |
| `--no-track-crop` | 114/121（94.2%） | 0.761 | 0.772 | 9.88° / 38.28° | 6 |
| `--no-track-crop --crop auto` | 116/121（95.9%） | 0.785 | 0.811 | 10.10° / 22.85° | 4 |

（抖動=相鄰偵測幀 10 個骨段角差均值的 mean/p95，平滑後。）
結論：裁切放大主要降抖動尾部（p95 -18%~-40%）與 facing 翻轉、
小幅升信心；偵測率在已有追蹤裁切時不升反微降 1 幀（劍氣特效
段放大後更遮擋，靠全圖 fallback 補回大半）。人物更小、背景更
雜的素材收益應更大；人物已占高 60%+ 時不必開。

## 火柴人預覽

`--preview stick.gif` / `stick.mp4`（需 ffmpeg）/ `stick-dir/`（PNG 序列）。
骨架線條＋關節點＋地面線，藍線為推論武器。先看預覽確認推論品質再用 JSON。

## 武器尖端推論

MVP 法：挑腕速較大（或信心較高）的手，沿前臂方向延伸
（長度=前臂長×`--weapon-len`），再沿射線找影格差分支持的最遠點修正尖端。
輸出標 `inferred: true` 與信心（差分支持度×腕信心）。
靜止持劍、劍與背景同色、特效遮擋時信心低，僅供參考；
後續可加武器物件偵測模型輔助。

## 轉換器：motion-def → 《江湖十八兵》骨架招式

`converter/motion_to_wuxia.py` 把本工具輸出的 motion-def/v1 JSON 直接轉成
遊戲 `SKEL_ANIM` 的 pose 關鍵幀（`wuxia/game-18.js`）。兩邊角度慣例本來就
一致（肢體 0=下垂、正值朝向側；軀幹/頭 0=直立、正值前傾），不用換算；
轉換器負責武器手定為前側、root 貼地/騰空、異常幀剔除與平滑、
大開大合放大、抽稀到指定關鍵幀數。

```sh
# 先用本工具產 JSON（--start 跳過錄屏 UI 段）
motion-tool yanyun-skill.mp4 --start 2 --auto-segment -o skill.json

# 再轉成可貼進 SKEL_ANIM 的招式定義
python3 converter/motion_to_wuxia.py skill.json --start 2 \
  --amplify 1.35 --name capturedMove --max-keys 24 > captured-move.js
```

選項：`--start <秒>`（跳過開頭秒數）、`--segment <編號>`（預設取最長段）、
`--amplify <倍數>`（別名 `--exaggerate`；預設 1.35，1.0=忠實原動作，
調高剪影更大開大合但噪聲同步放大，建議 1.2–1.6）、
`--max-keys <數>`（預設 24）、`--front auto|L|R`（武器/前側，預設取
多數武器手）、`--flip mark|procedural|raw`（翻轉段處理，見下）、`--dy-gain/--dy-max/--no-dy`（深度推論，見下）、`--name <招式名>`（預設 `capturedMove`）。輸出貼進
`SKEL_ANIM` 即可；招式時長取該段實際秒數，節奏需在遊戲端再依招式
定位調整。單招請先分段（每段 1–3 秒、16–24 keys）；整段連招直接轉
key 間距太長，插值會像慢動作變形。

抗噪處理（2026-12-17 診斷 preview「動作很怪」後加入）：前側整段固定
（逐幀判定曾使前後肢互換 26 次）、異常幀剔除插值（軀幹近倒立、
肘折到 ~0°）、facing 翻轉幀鏡像/左右互換逐幀校正、unwrap 平滑後
rewrap（避免累積整圈把姿勢釘在上限）、手臂加寬中值平滑（背面視角
手臂 2D 投影角會翻，側面骨架無法表示）、放大改分段線性（tanh 會把
舉過頭的手臂壓成僵硬平台）、均勻＋變化量混合抽稀、rootY 騰空與
rootX 步幅擺動。輸出檔頭註解會報告剔除/校正幀數。

**翻轉類招式限度**：後空翻/側翻等翻轉，姿態偵測器不會回報旋轉——
實測無名劍式「退亦有方」後空翻段，軀幹角度最大只到 51°、肩部關鍵點
永遠在髖上方，偵測器把翻轉「修正」成騰空收腿；擷取角度裡只有髖部
拋物線與後退位移，沒有翻轉本身。轉換器以「頭相對軀幹倒置＋root
位移」偵測翻轉段，`--flip` 三種處理：`mark`（預設）保留擷取角度、
補 root 騰空拋物線、檔頭標記翻轉段時間；`procedural` 合成 -360°
旋轉＋抱膝＋拋物線＋後退（遊戲內建議用此版，翻轉節奏再依招式調整）；
`raw` 不處理（髖會下沉成蹲姿，與實際相反）。同理，轉身 360°、旋風
斬等繞垂直軸旋轉，2D 側面骨架也只能擷取到投影變形，建議程序化。

**dy 深度軸**：pose key 帶 `dy`（相對招式起點的深度道偏移，腰帶單位，
+前景/−後景）與 `dyConf`（信心 0–1）。2D 影片沒有深度軸，dy 由人物
表觀大小推論：以軀幹長（肩中點→髖中點）為主代理（實測姿勢變化下
約 ±8%；人物框高/腿長會隨蹲身舉手擺動 2 倍，只作信心佐證），對數
比值平滑後換算（`--dy-gain` 預設 140、`--dy-max` 夾限 45、`--no-dy`
關閉）。低信心幀由鄰近高信心幀插值；整段平均信心過低或 dy 變化
在噪聲範圍內（<6）直接歸零不亂猜，檔頭註解會報告 peak/range/信心
與是否歸零。後空翻段軀幹倒置無尺度訊號，信心壓低改插值。限度：
鏡頭推拉/跟隨會污染表觀大小，dy 是推論草稿值（同武器尖端）；範圍
攻擊掃過深度道、斜進繞後這類招式最需要它，錄影時鏡頭固定效果最好。
遊戲端執行：招式 dy 逐幀轉成真實深度道位移＋縮放微調，判定中心
跟隨，範圍招判定深度寬度再隨 dy 掃掠擴展。

**肩髖框架**：雙肩+雙髖是信心最高的四個關鍵點（燕雲樣本中位數
0.99），轉換器以此定軀幹框架：肩中點錨定頭頸方向（頭不再浮在
軀幹外，頸長/軀幹長中位數 0.36）、肩髖 x 分離推論腰扭 `waist`
（遊戲 POSE0 既有欄位，肩隨腰轉、胯反移；樣本放大後範圍
-22°..+18°，速率限制 55°/s 防轉身時肩序翻轉 snap）、肩線傾斜
給 `dropF/dropB` 手臂掛各自肩點、肩寬投影（轉向：寬=面對/背對
鏡頭、窄=側面）校正 facing（整段多數決，樣本 8 幀翻轉幀不再
反轉腰扭/頭向）並在快速轉身時壓低 dy 信心。檔頭註解報告框架
信心、腰扭範圍、頸比與 facing 校正幀數。限度：腰扭是投影推論，
背對鏡頭時基線以整段中位數扣除，絕對零點不可靠、相對變化可信。

範例：`examples/yanyun-capture.js`（由 `examples/yanyun-skill-v2.json`
實轉，32 keys，含 waist/dropF/dropB）與 `examples/preview.html`（肩髖框架版 vs 舊版對照預覽，`converter/make_preview.py` 重產，
瀏覽器開啟）。注意該範例來源是背面逆光＋10 秒整段連招，手臂角度
仍不可靠，主要看步型與軀幹；側面、大人物、關 UI 的素材轉出品質才
足以直接用。轉換器以合成乾淨動作驗證過（角度誤差平均約 7°，主要
來自手臂平滑延遲）；輸出尚未實際貼進遊戲驗證，貼入後請在遊戲內
檢查一遍。

**特效遮擋段清理**：`converter/clean_segment.py` 對快速揮擊＋劍氣特效段
做逐關節信心門檻剔除插值（腕/肘/踝 <0.50、肩/髖 <0.70），武器手固定
全段多數手、劍尖改純前臂延伸（差分推論會被劍氣帶偏），並可產慢速
火柴人 GIF（骨架＋劍尖軌跡拖尾＋被剔幀紅點標記）。範例
`examples/charge-swordqi/`：無名劍式蓄力＋三段劍氣 5.0–9.2s 以 24fps
重跑（101 幀、偵測 98），`charge-swordqi-slow.gif` 為 0.3 倍慢速。
注意抽幀修正（2026-12-17）：ffmpeg 改輸出端 `-ss`＋`-an`＋`-vsync cfr`，
輸入端 seek 在關鍵幀稀疏的錄屏檔會落在關鍵幀填重複幀、vfr 會丟幀
壓縮時間軸，舊版 `--start` 分段時間可能錯位約 0.8 秒。

**轉身/旋轉招式（`--spin`）**：繞垂直軸 360° 轉身在 2D 側面骨架只剩
投影變形，但肩序（左右肩 x 順序）翻轉是可靠事件——背/正面肩寬投影
大、側面收窄、轉過半圈順序反轉，一圈翻兩次。轉換器以肩序符號
（軀幹長單位、±0.08 遲滯＋3 幀持續）偵測翻轉事件並報告髖序跟隨
時間（腰相位差）。`--spin mark` 只報告；`procedural` 在最後一對
翻轉間合成 `spin` 0→-360°；`guided` 依使用者 ground truth 標註整段
序列（無名劍式蓄力三段劍氣：蓄力背對鏡頭半蹲、劍水平持於肩部附近
劍尖朝前 → 揮劍左→右 → 回左 → 從左轉身一圈 → 右→左），以擷取劍尖
左右極值＋肩序翻轉對錨定相位時間，前臂/腰以 smoothstep 在相位姿勢
間插值（蓄力劍姿校正為肩高水平前指），腿/軀幹/root 保留擷取半蹲，
輸出 `spin`（累積 yaw）與 `tipX`（劍尖螢幕投影 -1 左..+1 右）供預覽/
遊戲使用。範例 `examples/charge-swordqi/charge-swordqi-guided.gif`
（左擷取 vs 右 guided、0.3 倍慢速、含俯視劍尖弧線，
`converter/make_guided_preview.py` 重產）；該段偵測到 4 次肩序翻轉
（5.83/6.33s 蓄力入勢轉身一對、8.42/8.83s 揮劍轉身一對），guided
相位錨點：蓄力 7.42s、左 7.92s、右 8.17s、左 8.46s、轉身完成
8.83s。限度：guided 是依描述合成的相位姿勢、非偵測真值；最後一劍
在擷取片段尾端（9.17s 後接退步）僅以標註補足，貼進遊戲前需在
遊戲內調整節奏。


## 建置

需求：Rust stable、ffmpeg（影片輸入與 MP4 預覽時）、ONNX Runtime 共享庫。

本專案用 ort `load-dynamic`：建置不需 ONNX Runtime，執行時動態載入。
程式依序尋找：`ORT_DYLIB_PATH` 環境變數 → 執行檔同目錄 →
`runtime/lib/` → 當前目錄（`onnxruntime.dll` / `libonnxruntime.so` / `.dylib`）。

### Linux

```sh
cargo build --release
# 下載 ONNX Runtime 官方版(版本需 >= ort 釘版對應的 1.31)
curl -fsSL -o ort.tgz https://github.com/microsoft/onnxruntime/releases/download/v1.32.0/onnxruntime-linux-x64-1.32.0.tgz
mkdir -p runtime && tar xzf ort.tgz -C runtime --strip-components=1
./target/release/motion-tool examples/taichi-cells/cell_r0_c7.png
```

### Windows

```powershell
# 1. 安裝 Rust(https://rustup.rs)與 ffmpeg
winget install Gyan.FFmpeg
# 2. 編譯
cargo build --release
# 3. 下載 ONNX Runtime Windows 版,把 onnxruntime.dll 放到 exe 同目錄
#    https://github.com/microsoft/onnxruntime/releases
#    onnxruntime-win-x64-1.32.0.zip → lib\onnxruntime.dll
copy ort-dist\onnxruntime-win-x64-1.32.0\lib\onnxruntime.dll target\release\
# 4. 模型放 models\yolo11n-pose.onnx(見下),執行
.\target\release\motion-tool.exe skill.mp4 --auto-segment --preview stick.gif -o skill.json
```

或用 repo 內 GitHub Actions（`.github/workflows/build.yml`）：
push 或手動觸發後在 windows-latest runner 編譯，
artifact 含 exe + onnxruntime.dll，下載即用（模型另放 `models/`）。

> 註：ort 的 `download-binaries` 靜態連結在部分網路環境下載被擋（403），
> 故採 load-dynamic + 官方共享庫，部署多一個 dll/so 檔，行為可預期。

## 模型與授權

- 姿態模型 `models/yolo11n-pose.onnx`：Ultralytics YOLO11n-pose，
  **AGPL-3.0**（https://github.com/ultralytics/ultralytics）。
  商用或閉源散布需取得 Ultralytics 企業授權，或換用其他授權的 pose 模型
  （同為 [1,56,8400] 輸出格式者可直接 `--model` 替換）。
- ONNX Runtime：MIT。ffmpeg：LGPL/GPL 依建置而定（外部呼叫）。
- 本工具程式碼：MIT OR Apache-2.0（模型授權獨立，見上）。

下載模型：

```sh
mkdir -p models
curl -fsSL -o models/yolo11n-pose.onnx \
  https://github.com/ultralytics/assets/releases/download/v8.3.0/yolo11n-pose.onnx
```

## 限度

- **鏡頭運動**：運鏡/跟拍會污染 root 位移與角度；固定機位、人物全身入鏡最佳。
- **遮擋與特效**：武器光效、披風、煙霧遮住關節時該點信心低、角度跳動；
  平滑與信心加權只能緩解。看 `keypoints` 的 conf 判斷可用幀。
- **2D 投影**：單鏡頭無深度，轉身/朝向鏡頭的招式角度失真；
  側面或 3/4 視角素材最適合側面骨架遊戲。
- **多人**：追蹤上一幀中心最近者，交叉走位可能換人。
- **武器推論**：見上，推論值非真值。

## 範例

`examples/`：太極 24 式圖表裁切單格與 66 格序列的推論輸出
（`taichi-pose.json`、`taichi-seq.json`、`taichi-stick.gif`）。
參考圖僅作驗證，未作遊戲資產。

## 燕雲類影片使用建議（2026-12-16 實測診斷）

實測影片（1602×932、12.1 秒、12fps 共 145 幀）診斷：前約 2 秒是錄屏 UI
（非遊戲畫面，請用 `--start` 跳過）；人物高約占畫面 1/3、逆光剪影、
底部 UI 遮腳、鏡頭跟隨、背面視角，舊版偵測 115/145、facing 翻轉 16 次。

改進後（追蹤裁切放大二次推論＋gamma 提亮、漏幀線性插值、One Euro 平滑、
左右肢一致性修正、facing 遲滯、root 穩定化、火柴人置中放大預覽）：
偵測 120/145（82.8%）、角度幀間變化平均 13.5°→9.3°（-31%）、
p95 60.6°→35.5°、facing 翻轉 16→4。範例：`examples/yanyun-skill-v2.json/.gif`。

建議：
- **裁切**：預設開追蹤裁切（`--no-track-crop` 可關）；人物越小越需要。
  人物占高 <40% 時再加 `--crop auto` 預處理裁切放大（見上節實測）。
- **fps**：快速招式用 `--fps 15~24`，慢招 12 足夠；fps 越高平滑越穩但越慢。
- **模型**：預設 yolo11n-pose；要更準可用 `--model` 換 yolo11s/m-pose
  （需自行以 ultralytics 匯出 ONNX：`yolo export model=yolo11s-pose.pt format=onnx`，
  輸出同為 [1,56,8400] 可直接替換；授權同 AGPL-3.0）。
- **拍攝**：人物占畫面高 60% 以上、側面或 3/4 視角、關閉 UI（拍照模式）、
  避免逆光剪影與特效全屏、固定機位或慢速跟隨、招式前後留靜止段方便分段。
- **root**：預設 `--root stabilized` 去鏡頭跟隨；要畫面座標用 `--root screen`。
- 漏偵測幀以線性插值補齊並標 `interpolated: true`，總數在 `interpolatedFrames`。
