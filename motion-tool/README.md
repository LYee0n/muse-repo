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
`--name`、`-o`（預設 stdout）。`--help` 看完整說明。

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

範例：`examples/yanyun-capture.js`（由 `examples/yanyun-skill-v2.json`
實轉，32 keys）與 `examples/preview.html`（新舊轉換器對照預覽，
瀏覽器開啟）。注意該範例來源是背面逆光＋10 秒整段連招，手臂角度
仍不可靠，主要看步型與軀幹；側面、大人物、關 UI 的素材轉出品質才
足以直接用。轉換器以合成乾淨動作驗證過（角度誤差平均約 7°，主要
來自手臂平滑延遲）；輸出尚未實際貼進遊戲驗證，貼入後請在遊戲內
檢查一遍。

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
- **fps**：快速招式用 `--fps 15~24`，慢招 12 足夠；fps 越高平滑越穩但越慢。
- **模型**：預設 yolo11n-pose；要更準可用 `--model` 換 yolo11s/m-pose
  （需自行以 ultralytics 匯出 ONNX：`yolo export model=yolo11s-pose.pt format=onnx`，
  輸出同為 [1,56,8400] 可直接替換；授權同 AGPL-3.0）。
- **拍攝**：人物占畫面高 60% 以上、側面或 3/4 視角、關閉 UI（拍照模式）、
  避免逆光剪影與特效全屏、固定機位或慢速跟隨、招式前後留靜止段方便分段。
- **root**：預設 `--root stabilized` 去鏡頭跟隨；要畫面座標用 `--root screen`。
- 漏偵測幀以線性插值補齊並標 `interpolated: true`，總數在 `interpolatedFrames`。
