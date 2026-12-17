#!/usr/bin/env python3
"""信心門檻剔除 + 插值清理 motion-def JSON，並產慢速火柴人預覽。

劍氣/特效遮擋幀的特徵是手腕（及肘/踝）信心驟降、武器手逐幀翻轉、
劍尖差分推論被特效帶偏。本工具：
  1. 逐關節信心門檻剔除（腕/肘/踝 <0.50、肩/髖 <0.70、膝 <0.50），
     被剔關節以鄰近合格幀線性插值，其餘關節保留原值；
  2. 武器手固定為全段多數手，劍尖改純前臂延伸重算
     （影格差分在劍氣特效下不可靠）；
  3. 重算骨架角度，輸出清理後 JSON（附 culledJoints 標記）；
  4. 可選慢速 GIF：清理後骨架 + 劍線 + 劍尖軌跡拖尾，
     被剔幀以紅點標記，方便逐段看揮劍。

用法:
  python3 converter/clean_segment.py examples/charge-swordqi/raw-24fps.json \
      -o examples/charge-swordqi/cleaned-24fps.json \
      --gif examples/charge-swordqi/charge-swordqi-slow.gif --speed 0.3
"""
import argparse, json, math, statistics as st, sys

JOINTS = ["nose", "eyeL", "eyeR", "earL", "earR", "shL", "shR", "elL",
          "elR", "wrL", "wrR", "hipL", "hipR", "kneeL", "kneeR",
          "ankL", "ankR"]
# 逐關節信心門檻：肩髖是框架錨點門檻高；頭臉本就低，不剔（不影響肢體）
THRESH = {5: 0.70, 6: 0.70, 7: 0.50, 8: 0.50, 9: 0.50, 10: 0.50,
          11: 0.70, 12: 0.70, 13: 0.50, 14: 0.50, 15: 0.50, 16: 0.50}
BONES = [(5, 6), (5, 7), (7, 9), (6, 8), (8, 10), (5, 11), (6, 12),
         (11, 12), (11, 13), (13, 15), (12, 14), (14, 16)]


def seg_angle(a, b, facing):
    return math.degrees(math.atan2((b[0] - a[0]) * facing, b[1] - a[1]))


def flex(a, j, b):
    v1 = (a[0] - j[0], a[1] - j[1]); v2 = (b[0] - j[0], b[1] - j[1])
    m = max(math.hypot(*v1) * math.hypot(*v2), 1e-6)
    return math.degrees(math.acos(max(-1, min(1, (v1[0]*v2[0]+v1[1]*v2[1]) / m))))


def clean(data):
    seg = data["segments"][0]
    ks = seg["keyframes"]
    n = len(ks)
    kpts = [[list(p) for p in k["keypoints"]] for k in ks]
    culled = [[] for _ in range(n)]
    for j, th in THRESH.items():
        good = [i for i in range(n) if kpts[i][j][2] >= th]
        if not good:
            continue
        for i in range(n):
            if kpts[i][j][2] >= th:
                continue
            culled[i].append(JOINTS[j])
            a = max([g for g in good if g < i], default=None)
            b = min([g for g in good if g > i], default=None)
            if a is None:
                kpts[i][j][:2] = kpts[b][j][:2]
            elif b is None:
                kpts[i][j][:2] = kpts[a][j][:2]
            else:
                f = (i - a) / (b - a)
                for c in (0, 1):
                    kpts[i][j][c] = kpts[a][j][c] + (kpts[b][j][c] - kpts[a][j][c]) * f
    # 武器手固定多數手，劍尖純前臂延伸（劍長 2.2 倍前臂）
    hands = [k["weapon"]["hand"] for k in ks if k.get("weapon")]
    hand = max(set(hands), key=hands.count) if hands else "R"
    el, wr = (7, 9) if hand == "L" else (8, 10)
    flips = sum(1 for k in ks if k.get("weapon") and k["weapon"]["hand"] != hand)
    for i, k in enumerate(ks):
        p = kpts[i]
        facing = k["facing"]
        hip_c = [(p[11][c] + p[12][c]) / 2 for c in (0, 1)]
        sh_c = [(p[5][c] + p[6][c]) / 2 for c in (0, 1)]
        ear_c = [(p[3][c] + p[4][c]) / 2 for c in (0, 1)]
        k["angles"] = {
            "torso": round(math.degrees(math.atan2((sh_c[0]-hip_c[0])*facing, -(sh_c[1]-hip_c[1]))), 2),
            "head": round(math.degrees(math.atan2((ear_c[0]-sh_c[0])*facing, -(ear_c[1]-sh_c[1]))), 2),
            "upperArmL": round(seg_angle(p[5], p[7], facing), 2),
            "upperArmR": round(seg_angle(p[6], p[8], facing), 2),
            "forearmL": round(seg_angle(p[7], p[9], facing), 2),
            "forearmR": round(seg_angle(p[8], p[10], facing), 2),
            "thighL": round(seg_angle(p[11], p[13], facing), 2),
            "thighR": round(seg_angle(p[12], p[14], facing), 2),
            "shinL": round(seg_angle(p[13], p[15], facing), 2),
            "shinR": round(seg_angle(p[14], p[16], facing), 2),
            "elbowFlexL": round(flex(p[5], p[7], p[9]), 2),
            "elbowFlexR": round(flex(p[6], p[8], p[10]), 2),
            "kneeFlexL": round(flex(p[11], p[13], p[15]), 2),
            "kneeFlexR": round(flex(p[12], p[14], p[16]), 2),
        }
        dx, dy = p[wr][0] - p[el][0], p[wr][1] - p[el][1]
        tip = [round(p[wr][0] + dx * 2.2, 2), round(p[wr][1] + dy * 2.2, 2)]
        k["weapon"] = {"hand": hand,
                       "angleDeg": k["angles"]["forearm" + hand],
                       "tip": tip,
                       "confidence": round(min(p[wr][2], p[el][2]), 2),
                       "inferred": True,
                       "method": "wrist-extension-fixed-hand"}
        k["keypoints"] = [[round(x, 2) for x in pt] for pt in p]
        if culled[i]:
            k["culledJoints"] = culled[i]
    return culled, hand, flips


def stats(data, raw):
    ks = data["segments"][0]["keyframes"]
    rks = raw["segments"][0]["keyframes"]
    fps = data["fps"]

    def jitter(frames, field):
        vals = []
        for a, b in zip(frames, frames[1:]):
            d = abs(b["angles"][field] - a["angles"][field]) % 360
            vals.append(min(d, 360 - d))
        return st.mean(vals), sorted(vals)[int(len(vals) * 0.95)]

    def tip_speed(frames):
        vals = [math.hypot(b["weapon"]["tip"][0]-a["weapon"]["tip"][0],
                           b["weapon"]["tip"][1]-a["weapon"]["tip"][1]) * fps
                for a, b in zip(frames, frames[1:])]
        return st.mean(vals), sorted(vals)[int(len(vals) * 0.95)], max(vals)

    out = {}
    for f in ("forearmR", "forearmL", "upperArmR", "torso"):
        out[f + "JitterDeg"] = {"raw": [round(x, 1) for x in jitter(rks, f)],
                                "cleaned": [round(x, 1) for x in jitter(ks, f)]}
    out["tipSpeedPxS"] = {"raw": [round(x) for x in tip_speed(rks)],
                          "cleaned": [round(x) for x in tip_speed(ks)]}
    return out


def make_gif(data, path, speed):
    from PIL import Image, ImageDraw
    ks = data["segments"][0]["keyframes"]
    fps = data["fps"]
    W, H = 720, 560
    # 以髖中心置中、人物高約佔 72% 畫面
    heights = []
    for k in ks:
        ys = [k["keypoints"][j][1] for j in (3, 4, 5, 6, 11, 12, 15, 16)]
        heights.append(max(ys) - min(ys))
    scale = H * 0.56 / max(st.median(heights), 1)
    tips = [k["weapon"]["tip"] for k in ks]
    # 鏡頭:髖 x 慢速跟隨(±0.5s 均值),地面 y 固定中位踝高,
    # 避免逐幀置中把劍尖軌跡與步幅放大變形
    hips = [[(k["keypoints"][11][c] + k["keypoints"][12][c]) / 2
             for c in (0, 1)] for k in ks]
    cam_x = [st.mean(h[0] for h in hips[max(0, i-12):i+13])
             for i in range(len(ks))]
    ground_y = st.median(max(k["keypoints"][15][1], k["keypoints"][16][1])
                          for k in ks)
    imgs = []
    for i, k in enumerate(ks):
        p = k["keypoints"]
        pt = lambda q, i=i: (W/2 + (q[0]-cam_x[i]) * scale,
                             H*0.86 + (q[1]-ground_y) * scale)
        img = Image.new("RGB", (W, H), (251, 247, 236))
        d = ImageDraw.Draw(img)
        ground = H * 0.86
        d.line([(30, ground), (W-30, ground)], fill=(216, 203, 176), width=2)
        # 劍尖軌跡拖尾（前 12 幀）
        for j in range(max(0, i-12), i):
            a = 60 + int(160 * (j - max(0, i-12)) / 12)
            d.line([pt(tips[j]), pt(tips[j+1])],
                   fill=(255-a//3, 200-a//2, 190-a//2), width=3)
        for a, b in BONES:
            col = (138, 122, 92) if a in (5, 7, 11, 13) and b in (7, 9, 13, 15) else (32, 36, 31)
            d.line([pt(p[a]), pt(p[b])], fill=col, width=7)
        sh_c = [(p[5][c]+p[6][c])/2 for c in (0, 1)]
        ear_c = [(p[3][c]+p[4][c])/2 for c in (0, 1)]
        d.line([pt(sh_c), pt(ear_c)], fill=(32, 36, 31), width=6)
        hx, hy = pt(ear_c)
        d.ellipse([hx-14, hy-14, hx+14, hy+14], fill=(232, 201, 168),
                  outline=(32, 36, 31), width=2)
        wr = 9 if k["weapon"]["hand"] == "L" else 10
        d.line([pt(p[wr]), pt(tips[i])], fill=(176, 58, 46), width=4)
        tx, ty = pt(tips[i])
        d.ellipse([tx-4, ty-4, tx+4, ty+4], fill=(176, 58, 46))
        for j in range(5, 17):
            x, y = pt(p[j])
            bad = JOINTS[j] in k.get("culledJoints", [])
            d.ellipse([x-4, y-4, x+4, y+4],
                      fill=(220, 40, 30) if bad else (46, 94, 82))
        t = k["t"]
        phase = ("Charge (fx)" if t < 6.2 else "Sword-qi swings x3"
                 if t < 8.8 else "Retreat / flip prep")
        d.text((18, 14), "Wuming Jian charge + sword-qi x3 (24fps, "
                         f"{speed}x slow)", fill=(32, 36, 31))
        d.text((18, 36), phase, fill=(179, 57, 43))
        d.text((W-110, 14), f"{t:.2f}s", fill=(122, 106, 74))
        d.text((W-230, 36), f"wrR conf {p[10][2]:.2f}  wrL {p[9][2]:.2f}",
               fill=(122, 106, 74))
        if k.get("culledJoints"):
            d.text((18, H-28), "culled+interp: " + ",".join(k["culledJoints"]),
                   fill=(220, 40, 30))
        # 時間軸
        x0, x1 = 40, W-40
        d.line([(x0, H-48), (x1, H-48)], fill=(200, 188, 160), width=3)
        fx = x0 + (x1-x0) * i / max(len(ks)-1, 1)
        d.ellipse([fx-5, H-53, fx+5, H-43], fill=(179, 57, 43))
        imgs.append(img)
    dur = round(1000 / (fps * speed))
    imgs[0].save(path, save_all=True, append_images=imgs[1:],
                 duration=dur, loop=0)
    return dur


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input")
    ap.add_argument("-o", "--output", required=True)
    ap.add_argument("--gif")
    ap.add_argument("--speed", type=float, default=0.3)
    args = ap.parse_args()
    raw = json.load(open(args.input))
    data = json.loads(json.dumps(raw))
    culled, hand, flips = clean(data)
    s = stats(data, raw)
    ks = data["segments"][0]["keyframes"]
    report = {
        "frames": len(ks), "fps": data["fps"],
        "detectedFrames": data["detectedFrames"],
        "detectionRate": round(data["detectedFrames"] / data["frameCount"], 3),
        "toolInterpolatedFrames": data["interpolatedFrames"],
        "weaponHandFixed": hand, "weaponHandFlipsRemoved": flips,
        "culledFrames": sum(1 for c in culled if c),
        "culledJointInstances": sum(len(c) for c in culled),
        "culledByJoint": {j: sum(j in c for c in culled)
                          for j in JOINTS if any(j in c for c in culled)},
        "culledTimes": [ks[i]["t"] for i, c in enumerate(culled) if c],
        "wristConf": {h: {"mean": round(st.mean(k["keypoints"][idx][2] for k in ks), 2),
                          "median": round(st.median(k["keypoints"][idx][2] for k in ks), 2),
                          "min": min(k["keypoints"][idx][2] for k in ks),
                          "below0.5": sum(k["keypoints"][idx][2] < 0.5 for k in ks)}
                      for h, idx in (("L", 9), ("R", 10))},
        "weaponConfRaw": {"mean": round(st.mean(k["weapon"]["confidence"]
                                                for k in raw["segments"][0]["keyframes"]), 2)},
        **s,
    }
    data["cleaning"] = report
    json.dump(data, open(args.output, "w"), ensure_ascii=False, indent=1)
    print(json.dumps(report, ensure_ascii=False, indent=1))
    if args.gif:
        dur = make_gif(data, args.gif, args.speed)
        print(f"gif {args.gif}: {len(ks)} frames, {dur}ms/frame "
              f"({args.speed}x), total {len(ks)*dur/1000:.1f}s")


if __name__ == "__main__":
    main()
