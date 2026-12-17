#!/usr/bin/env python3
"""motion-def/v1 (motion-tool) -> 《江湖十八兵》 SKEL_ANIM pose keys.

Angle conventions already match: limb 0 = pointing down, positive toward
facing; torso/head 0 = upright, positive lean forward. So conversion is
mostly side assignment (weapon hand = front/near side), root grounding,
keyframe thinning, and optional 大開大合 exaggeration of the deviation
from the game's neutral stance (POSE0 in wuxia/game-18.js).

Usage:
  python3 motion_to_wuxia.py skill.json --start 2 --exaggerate 1.35 \
      --name capturedMove --max-keys 24 > captured-move.js
"""
import argparse, copy, json, math, statistics, sys

POSE0 = dict(torso=4, head=0, uaF=14, faF=34, uaB=-16, faB=6,
             thF=12, shF=2, thB=-14, shB=-4, rootY=0, rootX=0, wrist=0)
CAPS = dict(torso=(-45, 55), head=(-40, 40), uaF=(-170, 175), faF=(-170, 175),
            uaB=(-170, 175), faB=(-170, 175), thF=(-90, 110), shF=(-120, 70),
            thB=(-90, 110), shB=(-120, 70), wrist=(-90, 90))

def clamp(v, lo, hi): return max(lo, min(hi, v))

def convert_key(kf, ex):
    a = kf["angles"]
    front = (kf.get("weapon") or {}).get("hand", "R")
    back = "L" if front == "R" else "R"
    pose = dict(
        torso=a["torso"], head=a["head"] - a["torso"],
        uaF=a[f"upperArm{front}"], faF=a[f"forearm{front}"],
        uaB=a[f"upperArm{back}"], faB=a[f"forearm{back}"],
        thF=a[f"thigh{front}"], shF=a[f"shin{front}"],
        thB=a[f"thigh{back}"], shB=a[f"shin{back}"],
        wrist=0.0,
    )
    w = kf.get("weapon") or {}
    if w.get("confidence", 0) >= 0.3 and "angleDeg" in w:
        # wrist = weapon angle relative to forearm (game adds it on top)
        pose["wrist"] = w["angleDeg"] - pose["faF"]
    for key in pose:  # soft exaggeration: tanh keeps noisy extremes usable
        dev = (pose[key] - POSE0[key]) * ex
        cap = 40 if key in ("torso", "head") else 60 if key == "wrist" else 125
        pose[key] = POSE0[key] + cap * math.tanh(dev / cap)
        if key in CAPS: pose[key] = clamp(pose[key], *CAPS[key])
    # ground the root: hip sits at y=-62+rootY, legs are 31+31
    ext = []
    for th, sh in ((pose["thF"], pose["shF"]), (pose["thB"], pose["shB"])):
        ext.append(31 * math.cos(math.radians(th)) + 31 * math.cos(math.radians(sh)))
    pose["rootY"] = round(clamp(62 - max(ext), -6, 30), 1)
    pose["rootX"] = 0
    return {k: round(v, 1) for k, v in pose.items()}

def smooth(kfs):
    """Unwrap +-180 jumps, then median-5 + mean-3 per angle field.
    Back-view captures spike hard; without this, thinning keeps noise."""
    kfs = copy.deepcopy(kfs)
    for f in kfs[0]["angles"]:
        vals = [k["angles"][f] for k in kfs]
        for i in range(1, len(vals)):
            while vals[i] - vals[i-1] > 180: vals[i] -= 360
            while vals[i] - vals[i-1] < -180: vals[i] += 360
        med = [statistics.median(vals[max(0, i-2):i+3]) for i in range(len(vals))]
        vals = [sum(med[max(0, i-1):i+2]) / len(med[max(0, i-1):i+2])
                for i in range(len(med))]
        for k, v in zip(kfs, vals): k["angles"][f] = v
    return kfs

def thin(keys, max_keys):
    """Keep first/last plus the keys with the largest pose change."""
    if len(keys) <= max_keys: return keys
    scored = []
    for i in range(1, len(keys) - 1):
        d = sum(abs(keys[i][1][f] - keys[i-1][1][f]) for f in POSE0)
        scored.append((d, i))
    keep = {0, len(keys) - 1}
    min_gap = 0.5 / max_keys  # normalized time; stops spike clusters
    for _, i in sorted(scored, reverse=True):
        if len(keep) >= max_keys: break
        if all(abs(keys[i][0] - keys[j][0]) >= min_gap for j in keep):
            keep.add(i)
    return [keys[i] for i in sorted(keep)]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input")
    ap.add_argument("--start", type=float, default=0, help="skip seconds (recording UI)")
    ap.add_argument("--segment", type=int, default=-1, help="segment index, -1 = longest")
    ap.add_argument("--exaggerate", type=float, default=1.35)
    ap.add_argument("--max-keys", type=int, default=24)
    ap.add_argument("--name", default="capturedMove")
    args = ap.parse_args()
    data = json.load(open(args.input))
    if data.get("format") != "motion-def/v1":
        sys.exit(f"unexpected format: {data.get('format')!r}")
    segs = data["segments"]
    seg = segs[args.segment] if args.segment >= 0 else max(
        segs, key=lambda s: s["end"] - s["start"])
    kfs = smooth([k for k in seg["keyframes"] if k["t"] >= args.start])
    if len(kfs) < 2: sys.exit("fewer than 2 keyframes after --start")
    t0, dur = kfs[0]["t"], kfs[-1]["t"] - kfs[0]["t"]
    keys = thin([((k["t"] - t0) / dur, convert_key(k, args.exaggerate))
                 for k in kfs], args.max_keys)
    body = ",\n    ".join(
        f"[{t:.3f},P({json.dumps(p, separators=(',', ':'))})]" for t, p in keys)
    print(f"/* from {args.input} segment {seg['index']} "
          f"{seg['start']:.2f}-{seg['end']:.2f}s, exaggerate x{args.exaggerate}; "
          f"paste into SKEL_ANIM (wuxia/game-18.js) */")
    print(f"{args.name}:{{dur:{dur:.2f},keys:[\n    {body}]}}")

if __name__ == "__main__":
    main()
