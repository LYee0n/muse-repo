#!/usr/bin/env python3
"""motion-def/v1 (motion-tool) -> 《江湖十八兵》 SKEL_ANIM pose keys.

Angle conventions already match: limb 0 = pointing down, positive toward
facing; torso/head 0 = upright, positive lean forward. Conversion is side
assignment (weapon hand = front/near side), root grounding, keyframe
thinning, and optional 大開大合 exaggeration of the deviation from the
game's neutral stance (POSE0 in wuxia/game-18.js).

Robustness (back-view / occluded captures are noisy; diagnosed 2026-12-17
on the 燕雲 sample, where the preview looked 怪):
  * Front side is fixed for the whole segment (confidence-weighted
    majority weapon hand). Per-frame assignment swapped front/back limbs
    26 times in the sample -- the single biggest source of weirdness.
  * Outlier frames (torso near upside-down, elbow folded to ~0 deg) are
    rejected and interpolated; per-field spikes are median-replaced.
  * Per-frame mirror / L-R-swap correction: if negating all angles (a
    facing-flip transition frame) or swapping L/R labels is much closer
    to the previous corrected frame, apply it.
  * Unwrap-then-smooth, then shift each series back so its median sits in
    [-180, 180]; without this, accumulated +-360 turns pinned poses at
    the exaggeration cap for seconds.
  * Exaggeration is piecewise-linear (full factor up to 80 deg deviation,
    gentler beyond) instead of tanh, which saturated overhead arms into
    a frozen plateau.
  * rootY allows airborne rise from rootHeight (grounding alone only
    ever sank the hip into a squat); rootX carries step sway.
  * Shoulder-hip frame (雙肩+雙髖, the four most confident keypoints,
    ~0.95-0.99 on the sample): shoulder-mid anchors the neck/head
    direction (head no longer floats off the torso), shoulder-vs-hip
    x-separation infers waist twist (game `waist` field: shoulder
    shifts toward facing, hip counter-shifts), shoulder-line tilt
    gives dropF/dropB so arms hang from their own shoulder point,
    shoulder-width projection (yaw) down-weights dy confidence while
    turning, and frame math uses the segment-majority facing sign so
    per-frame facing flips cannot invert twist/head.
  * dy is the depth-lane offset (belt units, + = foreground) inferred
    from apparent character size (bbox/torso/leg scale proxies vs
    segment start), with per-key dyConf; low-confidence segments are
    zeroed instead of guessed. Range attacks that sweep across lanes
    need this; camera zoom contaminates it (see infer_dy).

Guided spin (--spin guided): for a charge -> horizontal sweep ->
return sweep -> 360 spin -> final sweep move (ground truth supplied
by the user for 無名劍式蓄力三段劍氣: charge back-to-camera half-squat,
sword horizontal at shoulder height tip forward; swing left->right,
back to left, spin a full turn from the left, final swing
right->left). Shoulder-order sign flips (signed shoulder dx crossing
zero with hysteresis) detect the yaw rotation the side skeleton
cannot represent; guided mode anchors phase times on captured
sword-tip extrema + the spin flip pair, then overrides front arm /
waist with smoothstep interpolation between phase poses and emits
`spin` (cumulative yaw deg) + `tipX` (-1 left .. +1 right sword-tip
screen projection) for preview/game use. Captured legs/torso/root
(half-squat) are kept. --spin mark only reports events;
procedural synthesizes spin at the last flip pair without the
guided arm sequence.

Usage:
  python3 motion_to_wuxia.py skill.json --start 2 --amplify 1.35 \
      --name capturedMove --max-keys 24 > captured-move.js
"""
import argparse, copy, json, math, statistics, sys

POSE0 = dict(torso=4, head=0, uaF=14, faF=34, uaB=-16, faB=6,
             thF=12, shF=2, thB=-14, shB=-4, rootY=0, rootX=0, wrist=0,
             dy=0, waist=0, dropF=0, dropB=0)
# dy: depth-lane offset (belt units, + = foreground);
# waist: shoulder-hip twist (+ shoulder toward facing, game POSE0);
# dropF/dropB: front/back shoulder drop (arms hang from shoulder frame)
CAPS = dict(torso=(-45, 55), head=(-38, 38), uaF=(-160, 160), faF=(-160, 160),
            uaB=(-160, 160), faB=(-160, 160), thF=(-95, 115), shF=(-120, 70),
            thB=(-95, 115), shB=(-120, 70), wrist=(-55, 55),
            waist=(-42, 42), dropF=(-7, 9), dropB=(-7, 9))
LIMB_FIELDS = ["upperArmL", "upperArmR", "forearmL", "forearmR",
               "thighL", "thighR", "shinL", "shinR"]
SWAP_PAIRS = [("upperArmL", "upperArmR"), ("forearmL", "forearmR"),
              ("thighL", "thighR"), ("shinL", "shinR"),
              ("elbowFlexL", "elbowFlexR"), ("kneeFlexL", "kneeFlexR")]

def clamp(v, lo, hi): return max(lo, min(hi, v))
def wrap180(v): return (v + 180) % 360 - 180

def ang_cost(a, b, fields):
    return sum(abs(wrap180(a[f] - b[f])) for f in fields)

def reject_outliers(kfs):
    """Mark implausible frames, interpolate their angles from good ones.
    Returns (kfs, rejected_count)."""
    bad = []
    for k in kfs:
        a = k["angles"]
        bad.append(abs(wrap180(a["torso"])) > 70
                   or abs(wrap180(a["head"] - a["torso"])) > 85
                   or min(a.get("elbowFlexL", 90), a.get("elbowFlexR", 90)) < 12)
    if all(bad) or not any(bad):
        return kfs, sum(bad)
    fields = list(kfs[0]["angles"])
    good = [i for i, b in enumerate(bad) if not b]
    for i, b in enumerate(bad):
        if not b:
            continue
        prev = max([g for g in good if g < i], default=None)
        nxt = min([g for g in good if g > i], default=None)
        for f in fields:
            if prev is not None and nxt is not None:
                v0 = kfs[prev]["angles"][f]
                v1 = v0 + wrap180(kfs[nxt]["angles"][f] - v0)
                kfs[i]["angles"][f] = wrap180(
                    v0 + (v1 - v0) * (i - prev) / (nxt - prev))
            elif prev is not None:
                kfs[i]["angles"][f] = kfs[prev]["angles"][f]
            else:
                kfs[i]["angles"][f] = kfs[nxt]["angles"][f]
    return kfs, sum(bad)

def fix_mirror_and_swaps(kfs):
    """Per-frame: if mirroring (negate) or L/R-swapping this frame's
    angles is far closer to the previous corrected frame, apply it.
    Catches facing-flip transition frames and detector label swaps."""
    fields = ["torso"] + LIMB_FIELDS
    fixed = 0
    for i in range(1, len(kfs)):
        prev, cur = kfs[i - 1]["angles"], kfs[i]["angles"]
        raw = ang_cost(cur, prev, fields)
        if raw < 120:
            continue
        neg = {f: -cur[f] for f in cur}
        swapped = dict(cur)
        for l, r in SWAP_PAIRS:
            if l in cur and r in cur:
                swapped[l], swapped[r] = cur[r], cur[l]
        cands = [(ang_cost(neg, prev, fields), neg),
                 (ang_cost(swapped, prev, fields), swapped)]
        best_cost, best = min(cands, key=lambda c: c[0])
        if best_cost < 0.55 * raw:
            kfs[i]["angles"] = best
            fixed += 1
    return kfs, fixed

def despike(kfs):
    """Replace per-field spikes: value far from the median of its +-2
    neighbours while those neighbours agree with each other."""
    fields = list(kfs[0]["angles"])
    n = 0
    for f in fields:
        vals = [k["angles"][f] for k in kfs]
        out = list(vals)
        for i in range(len(vals)):
            nb = [vals[j] for j in range(max(0, i - 2), min(len(vals), i + 3))
                  if j != i]
            if len(nb) < 3:
                continue
            med = statistics.median(nb)
            if (abs(wrap180(vals[i] - med)) > 70
                    and max(abs(wrap180(x - med)) for x in nb) < 45):
                out[i] = med
                n += 1
        for k, v in zip(kfs, out):
            k["angles"][f] = v
    return kfs, n

def smooth(kfs):
    """Unwrap +-180 jumps, median + mean-3 per angle field, then rewrap
    each value to [-180, 180] (no accumulated-turn saturation). Arms get
    a wider median window (~0.65s): in back/3-4 view their 2D projected
    angle flips as the arm crosses the torso, and a side-view skeleton
    cannot represent that -- heavy smoothing is the pragmatic fix."""
    kfs = copy.deepcopy(kfs)
    dur = max(kfs[-1]["t"] - kfs[0]["t"], 0.01)
    fps = len(kfs) / dur
    def window(seconds, lo, hi):
        w = int(round(fps * seconds))
        w = max(lo, min(hi, w))
        return w if w % 2 == 1 else w + 1
    for f in kfs[0]["angles"]:
        vals = [k["angles"][f] for k in kfs]
        for i in range(1, len(vals)):
            vals[i] = vals[i - 1] + wrap180(vals[i] - vals[i - 1])
        w = (window(0.65, 5, 11) if f.startswith(("upperArm", "forearm"))
             else window(0.4, 3, 7))
        h = w // 2
        med = [statistics.median(vals[max(0, i - h):i + h + 1])
               for i in range(len(vals))]
        vals = [sum(med[max(0, i - 1):i + 2]) / len(med[max(0, i - 1):i + 2])
                for i in range(len(med))]
        for k, v in zip(kfs, vals):
            k["angles"][f] = wrap180(v)
    return kfs

def pick_front(kfs, override):
    if override in ("L", "R"):
        return override
    score = {"L": 0.0, "R": 0.0}
    for k in kfs:
        w = k.get("weapon") or {}
        if w.get("hand") in score:
            score[w["hand"]] += 0.3 + w.get("confidence", 0)
    return "R" if score["R"] >= score["L"] else "L"

def exaggerate(dev, ex):
    """Piecewise: full factor to 80 deg, gentler beyond (no plateau)."""
    a = abs(dev)
    mag = min(a, 80) * ex + max(0.0, a - 80) * 0.35
    return math.copysign(mag, dev)

def _dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])

def _smooth_series(vals, weights, fps, seconds):
    """Weighted-confidence series: interpolate low-weight frames from
    confident neighbours, median+mean smooth. vals may contain None."""
    n = len(vals)
    good = [i for i in range(n) if vals[i] is not None and weights[i] >= 0.35]
    if not good:
        return [0.0] * n
    filled = []
    for i in range(n):
        if i in good:
            filled.append(vals[i]); continue
        prev = max([g for g in good if g < i], default=None)
        nxt = min([g for g in good if g > i], default=None)
        if prev is not None and nxt is not None:
            filled.append(vals[prev] + (vals[nxt] - vals[prev])
                          * (i - prev) / (nxt - prev))
        elif prev is not None:
            filled.append(vals[prev])
        else:
            filled.append(vals[nxt])
    w = max(3, min(15, int(round(fps * seconds))))
    w = w if w % 2 == 1 else w + 1
    h = w // 2
    med = [statistics.median(filled[max(0, i - h):i + h + 1])
           for i in range(n)]
    return [statistics.mean(med[max(0, i - 1):i + 2]) for i in range(n)]

def shoulder_hip_frame(kfs, front):
    """軀幹框架 from 雙肩+雙髖 (COCO 5,6,11,12 -- highest-confidence
    keypoints). Per frame: shoulder/hip mids, torso length, shoulder
    width projection (yaw: wide = facing camera/back, narrow = side),
    waist twist from front-vs-back shoulder x-separation relative to
    hips, shoulder-line tilt -> dropF/dropB, head direction anchored
    at shoulder-mid. All x signs use the segment-majority facing, so
    per-frame facing flips (8/121 on the sample) cannot invert the
    frame. Returns (frame list aligned with kfs, stats dict); frame
    entries carry smoothed waist/dropF/dropB/head_rel/sw_ratio."""
    n = len(kfs)
    back = "L" if front == "R" else "R"
    votes = sum(1 if (k.get("facing") or 1) > 0 else -1 for k in kfs)
    F = 1 if votes >= 0 else -1
    flip_frames = sum(1 for k in kfs if (k.get("facing") or 1) != F)
    raw = []
    for k in kfs:
        kp = k.get("keypoints") or []
        if len(kp) < 17:
            raw.append(None); continue
        sh = {"L": kp[5], "R": kp[6]}
        hip = {"L": kp[11], "R": kp[12]}
        conf = statistics.mean(kp[i][2] for i in (5, 6, 11, 12))
        if conf < 0.25:
            raw.append(None); continue
        sm = [(sh["L"][0] + sh["R"][0]) / 2, (sh["L"][1] + sh["R"][1]) / 2]
        hm = [(hip["L"][0] + hip["R"][0]) / 2, (hip["L"][1] + hip["R"][1]) / 2]
        tl = _dist(sm, hm)
        if tl < 8:
            raw.append(None); continue
        # twist proxies (torso-length units, + = front shoulder swings
        # toward facing relative to back shoulder / hips)
        tw1 = F * (sh[front][0] - sh[back][0]) / tl
        tw2 = F * ((sh[front][0] - sm[0]) - (hip[front][0] - hm[0])) / tl
        sw_ratio = _dist(sh["L"], sh["R"]) / tl
        # head centre: confidence-weighted nose/eyes/ears, direction
        # from shoulder-mid (neck anchor -- head cannot float)
        pts = [kp[i] for i in range(5) if kp[i][2] >= 0.3]
        if pts:
            wsum = sum(p[2] for p in pts)
            hc = [sum(p[0] * p[2] for p in pts) / wsum,
                  sum(p[1] * p[2] for p in pts) / wsum]
            head_conf = min(1.0, wsum / 2.0)
            head_dir = math.degrees(math.atan2(
                F * (hc[0] - sm[0]), max(sm[1] - hc[1], 4.0)))
            neck_ratio = _dist(hc, sm) / tl
        else:
            head_conf, head_dir, neck_ratio = 0.0, None, None
        raw.append(dict(
            conf=conf, tl=tl, sw_ratio=sw_ratio, tw1=tw1, tw2=tw2,
            dropF=(sh[front][1] - sm[1]) / tl * 36,
            dropB=(sh[back][1] - sm[1]) / tl * 36,
            head_dir=head_dir, head_conf=head_conf,
            neck_ratio=neck_ratio,
            head_rel_captured=wrap180(k["angles"]["head"]
                                      - k["angles"]["torso"])))
    dur = max(kfs[-1]["t"] - kfs[0]["t"], 0.01)
    fps = n / dur
    good = [r for r in raw if r]
    stats = dict(frame_conf=0.0, waist_range=0.0, waist_peak=0.0,
                 neck_ratio=0.0, facing_majority=F,
                 facing_flip_frames=flip_frames, sw_ratio_med=0.0)
    if len(good) < max(3, n * 0.3):
        return [dict(waist=0.0, dropF=0.0, dropB=0.0, head_rel=None,
                     sw_ratio=0.0, conf=0.0) for _ in range(n)], stats
    # centre twist proxies on their segment median: back/front view
    # has a large constant x-separation baseline that is not twist
    med1 = statistics.median(r["tw1"] for r in good)
    med2 = statistics.median(r["tw2"] for r in good)
    # calibrate head_dir offset (face centre sits forward of the neck
    # axis) against captured head-relative-to-torso, robust median
    offs = [r["head_dir"] - r["head_rel_captured"] for r in good
            if r["head_dir"] is not None and r["head_conf"] >= 0.4
            and abs(r["head_rel_captured"]) < 60]
    head_off = statistics.median(offs) if offs else 0.0
    weights = [(r["conf"] if r else 0.0) for r in raw]
    waist = _smooth_series(
        [(45 * (r["tw1"] - med1) + 80 * (r["tw2"] - med2)) if r else None
         for r in raw], weights, fps, 0.9)
    # waist twist is a slow whole-torso rotation: rate-limit it so
    # shoulder-order flips during turns cannot snap the chest around
    for i in range(1, n):
        dt = max(kfs[i]["t"] - kfs[i - 1]["t"], 1e-3)
        waist[i] = clamp(waist[i], waist[i - 1] - 55 * dt,
                         waist[i - 1] + 55 * dt)
    waist = [clamp(v, -42, 42) for v in waist]
    dropF = _smooth_series([r["dropF"] if r else None for r in raw],
                           weights, fps, 0.4)
    dropB = _smooth_series([r["dropB"] if r else None for r in raw],
                           weights, fps, 0.4)
    sw_ratio = _smooth_series([r["sw_ratio"] if r else None for r in raw],
                              weights, fps, 0.4)
    head_rel = _smooth_series(
        [(r["head_dir"] - head_off)
         if r and r["head_dir"] is not None else None for r in raw],
        [(r["head_conf"] * r["conf"] if r else 0.0) for r in raw],
        fps, 0.75)
    frame = [dict(waist=clamp(waist[i], -42, 42),
                  dropF=clamp(dropF[i], -7, 9),
                  dropB=clamp(dropB[i], -7, 9),
                  head_rel=clamp(head_rel[i], -40, 40),
                  sw_ratio=sw_ratio[i],
                  conf=weights[i]) for i in range(n)]
    stats.update(
        frame_conf=round(statistics.median(r["conf"] for r in good), 2),
        waist_range=round(max(waist) - min(waist), 1),
        waist_peak=round(max(waist, key=abs), 1),
        neck_ratio=round(statistics.median(
            [r["neck_ratio"] for r in good if r["neck_ratio"]]), 2),
        sw_ratio_med=round(statistics.median(
            r["sw_ratio"] for r in good), 2))
    return frame, stats


def infer_dy(kfs, gain=140.0, dy_max=45.0, flip=None, sh_frame=None):
    """Depth-lane offset dy (game belt units, + = toward foreground /
    camera) inferred from apparent character size. 2D video has no
    depth axis; the tells are scale change (bigger = nearer) and, in
    the game, foot screen position. Scale proxies that fail
    differently under pose change are combined robustly:
      * keypoint bbox height (fails when arms raise / crouch)
      * torso length shoulder-mid -> hip-mid (fails leaning/flipping)
      * leg length hip -> ankle, both sides (fails knee bend)
    Per frame the median log-ratio vs the segment-start baseline is
    taken; proxy disagreement and low keypoint confidence lower the
    confidence. Low-confidence frames are interpolated from confident
    neighbours; a segment whose overall confidence is low (or whose
    dy range is within noise) is zeroed entirely rather than guessed.
    Camera zoom/follow contaminates this signal -- dy is an inferred
    draft value, like the weapon tip. Returns (dy list, conf list,
    stats dict)."""
    n = len(kfs)
    proxies = []  # per frame: list of (name, value, conf)
    for k in kfs:
        kp = k.get("keypoints") or []
        frame = []
        if len(kp) >= 17:
            ys = [p[1] for p in kp if len(p) >= 3 and p[2] >= 0.3]
            if len(ys) >= 6:
                frame.append(("bbox", max(ys) - min(ys),
                              statistics.mean(p[2] for p in kp
                                              if len(p) >= 3 and p[2] >= 0.3)))
            sh = [(kp[5][0] + kp[6][0]) / 2, (kp[5][1] + kp[6][1]) / 2]
            hip = [(kp[11][0] + kp[12][0]) / 2, (kp[11][1] + kp[12][1]) / 2]
            torso_conf = statistics.mean(kp[i][2] for i in (5, 6, 11, 12))
            if torso_conf >= 0.25:
                frame.append(("torso", _dist(sh, hip), torso_conf))
            legs = []
            for h, a in ((11, 15), (12, 16)):
                if kp[h][2] >= 0.25 and kp[a][2] >= 0.25:
                    legs.append(_dist(kp[h], kp[a]))
            if legs:
                frame.append(("leg", statistics.mean(legs),
                              statistics.mean(kp[i][2]
                                              for i in (11, 12, 15, 16))))
        proxies.append(frame)
    # Torso length is the primary scale proxy: on the 燕雲 sample it
    # stays within ~+-8% while bbox height and leg length swing
    # 2x with pose (crouch, arm raise, knee bend) and would saturate
    # dy. Bbox/leg only corroborate for confidence. Baseline is the
    # whole-segment median (segment-start frames may be mid-pose);
    # the curve is shifted afterwards so dy starts at 0.
    torso_vals = [v for frame in proxies for nm, v, _ in frame
                  if nm == "torso" and v > 1]
    baseline = statistics.median(torso_vals) if torso_vals else None
    logs, confs = [], []
    for i, frame in enumerate(proxies):
        torso = next((v for nm, v, _ in frame if nm == "torso"), None)
        if torso is None or not baseline:
            logs.append(None); confs.append(0.0); continue
        med = math.log(torso / baseline)
        others = [math.log(v / statistics.median(
            [vv for fr in proxies for nn, vv, _ in fr if nn == nm and vv > 1]))
            for nm, v, _ in frame if nm != "torso" and v > 1]
        spread = (statistics.median([abs(o - med) for o in others])
                  if others else 0.12)
        kp_conf = statistics.mean(c for _, _, c in frame)
        conf = kp_conf * (0.55 + 0.45 * math.exp(-spread / 0.10))
        if kfs[i].get("interpolated"):
            conf *= 0.45
        if flip and flip[0] <= i <= flip[1]:
            conf *= 0.2  # torso foreshortens/inverts mid-flip: no scale signal
        if sh_frame and 0 < i < len(sh_frame):
            # turning (shoulder-width projection changing fast) swings
            # bbox/leg scale proxies: dy signal untrustworthy mid-turn
            dt = max(kfs[i]["t"] - kfs[i - 1]["t"], 1e-3)
            yaw_rate = abs(sh_frame[i]["sw_ratio"]
                           - sh_frame[i - 1]["sw_ratio"]) / dt
            conf *= math.exp(-yaw_rate / 1.4)
        logs.append(med); confs.append(clamp(conf, 0.0, 1.0))
    good = [i for i in range(n) if logs[i] is not None and confs[i] >= 0.35]
    mean_conf = statistics.mean(confs) if confs else 0.0
    stats = dict(dy_mean_conf=round(mean_conf, 2),
                 dy_good_frac=round(len(good) / max(n, 1), 2),
                 dy_zeroed=False, dy_peak=0.0, dy_range=0.0)
    if len(good) < max(3, n * 0.35) or mean_conf < 0.30:
        stats["dy_zeroed"] = True
        return [0.0] * n, confs, stats
    # interpolate log-ratio over low-confidence frames from good ones
    filled = []
    for i in range(n):
        if i in good:
            filled.append(logs[i]); continue
        prev = max([g for g in good if g < i], default=None)
        nxt = min([g for g in good if g > i], default=None)
        if prev is not None and nxt is not None:
            filled.append(logs[prev] + (logs[nxt] - logs[prev])
                          * (i - prev) / (nxt - prev))
        elif prev is not None:
            filled.append(logs[prev])
        else:
            filled.append(logs[nxt])
    # smooth ~0.5s median + mean (depth moves are slow vs pose noise)
    dur = max(kfs[-1]["t"] - kfs[0]["t"], 0.01)
    fps = n / dur
    w = max(3, min(15, int(round(fps * 0.5))))
    w = w if w % 2 == 1 else w + 1
    h = w // 2
    sm = [statistics.median(filled[max(0, i - h):i + h + 1])
          for i in range(n)]
    sm = [statistics.mean(sm[max(0, i - 1):i + 2]) for i in range(n)]
    dy = [clamp(gain * (v - sm[0]), -dy_max, dy_max) for v in sm]
    # rate limit: lane changes faster than this are scale noise
    for i in range(1, n):
        dt = max(kfs[i]["t"] - kfs[i - 1]["t"], 1e-3)
        dy[i] = clamp(dy[i], dy[i - 1] - 110 * dt, dy[i - 1] + 110 * dt)
    dy = [0.0 if abs(v) < 2.5 else v for v in dy]  # deadband
    stats["dy_peak"] = round(max(dy, key=abs), 1)
    stats["dy_range"] = round(max(dy) - min(dy), 1)
    if stats["dy_range"] < 6.0:
        stats["dy_zeroed"] = True
        return [0.0] * n, confs, stats
    return dy, confs, stats

def convert(kfs, front, ex, dy_series=None, dy_conf=None, frame=None):
    """Smoothed keyframes -> list of (t, pose dict)."""
    back = "L" if front == "R" else "R"
    wrist_raw = []
    for k in kfs:
        w = k.get("weapon") or {}
        if (w.get("hand") == front and w.get("confidence", 0) >= 0.4
                and "angleDeg" in w):
            wrist_raw.append(wrap180(w["angleDeg"]
                                     - k["angles"][f"forearm{front}"]))
        else:
            wrist_raw.append(None)
    known = [i for i, v in enumerate(wrist_raw) if v is not None]
    wrist = []
    for i, v in enumerate(wrist_raw):
        if v is not None:
            wrist.append(v)
        elif not known:
            wrist.append(0.0)
        else:
            prev = max([j for j in known if j < i], default=None)
            nxt = min([j for j in known if j > i], default=None)
            if prev is not None and nxt is not None:
                v0 = wrist_raw[prev]
                v1 = v0 + wrap180(wrist_raw[nxt] - v0)
                wrist.append(wrap180(v0 + (v1 - v0) * (i - prev) / (nxt - prev)))
            else:
                wrist.append(wrist_raw[prev if prev is not None else nxt])
    wrist = [statistics.median(wrist[max(0, i - 2):i + 3])
             for i in range(len(wrist))]
    rh = [k.get("rootHeight", 1.0) for k in kfs]
    rh_s = [statistics.median(rh[max(0, i - 2):i + 3]) for i in range(len(rh))]
    baseline = sorted(rh_s)[len(rh_s) // 4]
    rx = [k.get("root", [0, 0])[0] for k in kfs]
    rx_s = [statistics.median(rx[max(0, i - 2):i + 3]) for i in range(len(rx))]
    half = max(6, len(rx) // 8)
    poses = []
    for i, k in enumerate(kfs):
        a = k["angles"]
        fr = frame[i] if frame else None
        head_rel = clamp(wrap180(a["head"] - a["torso"]), -35, 35)
        if fr and fr["head_rel"] is not None:
            # neck anchored at shoulder-mid: frame head direction
            # dominates, captured angle only seasons it
            head_rel = clamp(0.45 * head_rel + 0.55 * fr["head_rel"],
                             -35, 35)
        waist = fr["waist"] if fr else 0.0
        pose = dict(
            torso=a["torso"],
            head=head_rel,
            waist=waist,
            dropF=fr["dropF"] if fr else 0.0,
            dropB=fr["dropB"] if fr else 0.0,
            # arms hang from the shoulder frame: chest twist carries
            # the arm swing part-way (front more than back)
            uaF=a[f"upperArm{front}"] + 0.15 * waist,
            faF=a[f"forearm{front}"] + 0.08 * waist,
            uaB=a[f"upperArm{back}"] + 0.08 * waist,
            faB=a[f"forearm{back}"],
            thF=a[f"thigh{front}"], shF=a[f"shin{front}"],
            thB=a[f"thigh{back}"], shB=a[f"shin{back}"],
            wrist=clamp(wrist[i], -55, 55),
        )
        for key in list(pose):
            factor = 1 + (ex - 1) / 2 if key == "head" else ex
            pose[key] = POSE0[key] + exaggerate(pose[key] - POSE0[key], factor)
            if key in CAPS:
                pose[key] = clamp(pose[key], *CAPS[key])
        ext = max(31 * math.cos(math.radians(pose[th]))
                  + 31 * math.cos(math.radians(pose[sh]))
                  for th, sh in (("thF", "shF"), ("thB", "shB")))
        grounded = clamp(62 - ext, 0, 26)
        # rootHeight alone is unreliable (ankles occluded by UI etc.):
        # only rise when the legs are also tucked (grounded large),
        # i.e. genuinely airborne rather than standing tall in frame
        jump = (clamp((rh_s[i] - baseline) * 36, 0, 20)
                * clamp(grounded / 18, 0, 1))
        pose["rootY"] = round(clamp(grounded - jump, -18, 26), 1)
        lo, hi = max(0, i - half), min(len(rx_s), i + half + 1)
        sway = rx_s[i] - statistics.median(rx_s[lo:hi])
        pose["rootX"] = round(clamp(sway * 14, -16, 20), 1)
        pose["dy"] = round(dy_series[i], 1) if dy_series else 0.0
        pose["dyConf"] = round(dy_conf[i], 2) if dy_conf else 0.0
        poses.append((k["t"], {kk: round(v, 2) if kk == "dyConf"
                                else round(v, 1)
                                for kk, v in pose.items()}))
    ry = [p["rootY"] for _, p in poses]
    for i, (_, p) in enumerate(poses):
        p["rootY"] = round(statistics.median(ry[max(0, i - 1):i + 2]), 1)
    return poses

def thin(keys, max_keys, forced=()):
    """Hybrid thinning: a uniform-time backbone (preserves rhythm --
    pure largest-change selection clusters keys on noise flips and
    leaves long morphing gaps) plus largest-change keys filling the
    rest, per-field contribution capped."""
    if len(keys) <= max_keys:
        return keys
    n_backbone = max(2, int(max_keys * 0.6))
    keep = {round(i * (len(keys) - 1) / (n_backbone - 1))
            for i in range(n_backbone)} | set(forced)
    scored = []
    for i in range(1, len(keys) - 1):
        d = sum(min(abs(keys[i][1][f] - keys[i - 1][1][f]), 25) for f in POSE0)
        scored.append((d, i))
    min_gap = 0.6 / max_keys
    for _, i in sorted(scored, reverse=True):
        if len(keep) >= max_keys:
            break
        if i in keep:
            continue
        if all(abs(keys[i][0] - keys[j][0]) >= min_gap for j in keep):
            keep.add(i)
    return [keys[i] for i in sorted(keep)]

def make_continuous(keys):
    """After thinning, shift limb angles by +-360 where needed so
    linear interpolation between keys crosses the +-180 seam the short
    way (overhead) instead of sweeping through 0. Values may exceed
    +-180 slightly; direction is unchanged (sin/cos)."""
    fields = ["uaF", "faF", "uaB", "faB", "thF", "shF", "thB", "shB"]
    for i in range(1, len(keys)):
        prev, cur = keys[i - 1][1], keys[i][1]
        for f in fields:
            # only genuine seam crossings: adjusted step must be small,
            # otherwise it is a detection flip and shifting would
            # accumulate whole turns key after key
            if abs(prev[f]) <= 185 and cur[f] - prev[f] > 290:
                cur[f] -= 360
            elif abs(prev[f]) <= 185 and cur[f] - prev[f] < -290:
                cur[f] += 360
            cur[f] = round(cur[f], 1)
    return keys

def detect_flip(kfs):
    """Detect a backflip/flip segment. The pose detector does NOT report
    the rotation: torso stays upright-ish (max ~52 deg in the sample)
    and shoulders stay above hips in keypoints -- it 'corrects' the
    flip into a crouch-jump. The tells are head angle inverting
    relative to torso (|head-torso| > 70) plus hip parabola / root
    retreat. Returns (start_idx, end_idx) inclusive, or None."""
    core = [i for i, k in enumerate(kfs)
            if abs(wrap180(k["angles"]["head"] - k["angles"]["torso"])) > 70]
    if len(core) < 2:
        return None
    # largest cluster allowing gaps of 2
    clusters, cur = [], [core[0]]
    for i in core[1:]:
        if i - cur[-1] <= 3:
            cur.append(i)
        else:
            clusters.append(cur); cur = [i]
    clusters.append(cur)
    cluster = max(clusters, key=len)
    if len(cluster) < 2:
        return None
    # a real flip is brief; a multi-second "inverted head" cluster is
    # detection garbage (e.g. chart-photo sequences), not a flip
    if kfs[cluster[-1]]["t"] - kfs[cluster[0]]["t"] > 1.2:
        return None
    # a flip travels (retreat/advance); static inverted-head detections
    # (chart photos, hair occlusion) do not
    rx = [kfs[i].get("root", [0, 0])[0] for i in cluster]
    if max(rx) - min(rx) < 0.5:
        return None
    # expand to takeoff/landing: rootHeight depressed or head still off
    lo, hi = cluster[0], cluster[-1]
    med_rh = statistics.median(k.get("rootHeight", 1.0) for k in kfs)
    while lo > 0 and kfs[hi]["t"] - kfs[lo - 1]["t"] <= 1.6 and (kfs[lo - 1].get("rootHeight", 1.0) < 0.8 * med_rh
                      or abs(wrap180(kfs[lo - 1]["angles"]["head"]
                                     - kfs[lo - 1]["angles"]["torso"])) > 45):
        lo -= 1
    while hi < len(kfs) - 1 and kfs[hi + 1]["t"] - kfs[lo]["t"] <= 1.6 and (kfs[hi + 1].get("rootHeight", 1.0) < 0.8 * med_rh
                      or abs(wrap180(kfs[hi + 1]["angles"]["head"]
                                     - kfs[hi + 1]["angles"]["torso"])) > 45):
        hi += 1
    # pad +-0.25s for takeoff/landing so the root parabola and any
    # synthesized rotation join the capture smoothly
    t_lo, t_hi = kfs[lo]["t"] - 0.25, kfs[hi]["t"] + 0.25
    while lo > 0 and kfs[lo - 1]["t"] >= t_lo:
        lo -= 1
    while hi < len(kfs) - 1 and kfs[hi + 1]["t"] <= t_hi:
        hi += 1
    return lo, hi

def apply_flip(poses, flip, mode):
    """poses: list of (t, pose). mode: mark | procedural | raw.
    mark: keep captured angles, but give the hip its airborne parabola
    (captured rootY sinks into a squat during flips -- the opposite of
    what happened). procedural: synthesize the flip rotation the
    detector never reported (torso/limbs rotate -360, tuck, parabola,
    retreat); boundary poses are blended so it joins the capture."""
    if not flip or mode == "raw":
        return poses
    lo, hi = flip
    n = max(hi - lo, 1)
    if mode == "mark":
        for i in range(lo, hi + 1):
            prog = (i - lo) / n
            poses[i][1]["rootY"] = round(-38 * math.sin(math.pi * prog), 1)
        return poses
    # procedural
    base_lo = poses[max(lo - 1, 0)][1]
    base_hi = poses[min(hi + 1, len(poses) - 1)][1]
    angle_fields = ["torso", "head", "uaF", "faF", "uaB", "faB",
                    "thF", "shF", "thB", "shB"]
    for i in range(lo, hi + 1):
        prog = (i - lo) / n
        # ease: fast rotation through inversion, slower at ends
        rot = -360 * (prog - 0.12 * math.sin(2 * math.pi * prog) / (2 * math.pi) * 2)
        tuck = math.sin(math.pi * prog)
        pose = poses[i][1]
        for f in angle_fields:
            base = base_lo[f] + (base_hi[f] - base_lo[f]) * prog
            pose[f] = round(base + (rot if f != "head" else rot * 0.92), 1)
        pose["shF"] = round(pose["shF"] - 45 * tuck, 1)
        pose["shB"] = round(pose["shB"] - 45 * tuck, 1)
        pose["thF"] = round(pose["thF"] + 35 * tuck, 1)
        pose["thB"] = round(pose["thB"] + 35 * tuck, 1)
        for f in ("waist", "dropF", "dropB"):
            pose[f] = round(base_lo.get(f, 0)
                            + (base_hi.get(f, 0) - base_lo.get(f, 0)) * prog, 1)
        pose["rootY"] = round(-38 * tuck, 1)
        pose["rootX"] = round(base_lo["rootX"]
                              + (base_hi["rootX"] - base_lo["rootX"]) * prog
                              - 10 * tuck, 1)
    return poses


def _shoulder_dx(k):
    kp = k.get("keypoints") or []
    if len(kp) < 17:
        return None, None
    sm = [(kp[5][c] + kp[6][c]) / 2 for c in (0, 1)]
    hm = [(kp[11][c] + kp[12][c]) / 2 for c in (0, 1)]
    tl = _dist(sm, hm)
    if tl < 8:
        return None, None
    return (kp[6][0] - kp[5][0]) / tl, (kp[12][0] - kp[11][0]) / tl

def detect_spin_events(kfs):
    """Yaw-turn events from shoulder order: signed shoulder dx
    (torso-length units) crossing zero. Back/front view has wide
    |dx|; side view collapses it; a 360 turn flips the sign twice.
    Hysteresis +-0.08 with 3-frame sustain rejects label jitter.
    Returns list of dicts {t, from, to, hip_t} where hip_t is when
    the hip order followed (waist phase lag), or None."""
    vals = [_shoulder_dx(k) for k in kfs]
    events, state = [], 0
    for i, (dx, _) in enumerate(vals):
        if dx is None:
            continue
        s = 1 if dx > 0.08 else -1 if dx < -0.08 else 0
        if s and state and s != state:
            # confirm sustain: next 3 valid frames mostly new sign
            nxt = [v[0] for v in vals[i:i + 4] if v[0] is not None]
            if sum(1 for v in nxt if v * s > 0) >= min(3, len(nxt)):
                hip_t = None
                for j in range(max(0, i - 6), min(len(kfs), i + 12)):
                    hd = vals[j][1]
                    if hd is not None and hd * s > 0.05 and (
                            j == 0 or (vals[j - 1][1] or 0) * s <= 0.05):
                        hip_t = round(kfs[j]["t"], 2); break
                events.append(dict(t=round(kfs[i]["t"], 2),
                                   idx=i, frm=state, to=s, hip_t=hip_t))
                state = s
        elif s:
            state = s
    return events

def _tip_x_series(kfs):
    """Sword-tip x relative to hip centre, torso-length units,
    median smoothed. Screen left negative."""
    out = []
    for k in kfs:
        kp = k.get("keypoints") or []
        w = k.get("weapon") or {}
        if len(kp) < 17 or "tip" not in w:
            out.append(out[-1] if out else 0.0); continue
        hipx = (kp[11][0] + kp[12][0]) / 2
        sm = [(kp[5][c] + kp[6][c]) / 2 for c in (0, 1)]
        hm = [(kp[11][c] + kp[12][c]) / 2 for c in (0, 1)]
        tl = max(_dist(sm, hm), 8)
        out.append((w["tip"][0] - hipx) / tl)
    return [statistics.median(out[max(0, i - 1):i + 2])
            for i in range(len(out))]

def guided_phases(kfs, events):
    """Anchor the guided sequence on captured evidence: sword-tip
    left trough -> right peak -> left trough (the two horizontal
    sweeps), then the shoulder-order flip pair completing the spin.
    Returns dict of frame indices or None if the extrema sequence
    is not present (guided mode then falls back to mark)."""
    tip = _tip_x_series(kfs)
    n = len(kfs)
    # right peak: strongest tip excursion in the latter 60%
    lo = int(n * 0.4)
    peak = max(range(lo, n), key=lambda i: tip[i])
    if tip[peak] < 0.55:
        return None
    trough1 = min(range(0, peak), key=lambda i: tip[i])
    if tip[trough1] > -0.55:
        return None
    trough2 = min(range(peak, n), key=lambda i: tip[i])
    if tip[trough2] > -0.55:
        return None
    # spin completes at the first shoulder flip after trough2
    spin_end = next((e["idx"] for e in events if e["idx"] > trough2),
                    min(n - 1, trough2 + 8))
    charge = max(0, trough1 - int(0.5 * n / max(
        kfs[-1]["t"] - kfs[0]["t"], 0.01)))
    return dict(charge=charge, left1=trough1, right=peak,
                left2=trough2, spin_end=spin_end, end=n - 1,
                tip=tip)

def _smoothstep(f):
    f = clamp(f, 0.0, 1.0)
    return f * f * (3 - 2 * f)

def apply_spin(poses, kfs, events, mode):
    """poses: list of (t, pose) aligned with kfs. Adds spin/tipX.
    mark: fields zeroed, events only reported. procedural: spin
    0->-360 across the last flip pair. guided: full phase sequence
    (charge sword horizontal at shoulder, tip forward; L->R; R->L;
    360 spin from the left; R->L) overriding front arm + waist,
    keeping captured legs/torso/root."""
    for _, p in poses:
        p["spin"] = 0.0; p["tipX"] = 0.0
    if mode in ("off", "mark") or not events:
        return poses, None
    if mode == "procedural":
        pair = events[-2:] if len(events) >= 2 else events
        i0, i1 = pair[0]["idx"], pair[-1]["idx"]
        for i in range(i0, len(poses)):
            f = _smoothstep((i - i0) / max(i1 - i0, 1))
            poses[i][1]["spin"] = round(-360 * f, 1)
            poses[i][1]["tipX"] = round(math.cos(math.pi * f), 2)
        return poses, None
    ph = guided_phases(kfs, events)
    if not ph:
        return poses, None
    # phase anchors: (idx, uaF, faF, wrist, waist, spin, tipX)
    # sword screen angle = faF+wrist; charge +90 = horizontal
    # forward, wrist raised to near shoulder height (uaF 65)
    A = [(ph["charge"], 65, 82, 8, -18, 0, 0.15),
         (ph["left1"], -75, -80, -10, -30, 0, -1.0),
         (ph["right"], 75, 80, 10, 30, 0, 1.0),
         (ph["left2"], -75, -80, -10, -30, 0, -1.0),
         (ph["spin_end"], 75, 80, 10, 30, -360, 1.0),
         (ph["end"], -75, -80, -10, -30, -360, -1.0)]
    blend0 = max(0, ph["charge"] - int(0.35 * len(kfs)))
    for i, (_, p) in enumerate(poses):
        if i < blend0:
            continue
        # locate anchor segment
        if i <= A[0][0]:
            a, b, f = None, A[0], _smoothstep(
                (i - blend0) / max(A[0][0] - blend0, 1))
            vals = [p["uaF"], p["faF"], p["wrist"], p["waist"], 0, 0]
            tgt = list(b[1:])
        else:
            a = max([x for x in A if x[0] <= i], key=lambda x: x[0])
            b = next((x for x in A if x[0] > i), A[-1])
            f = _smoothstep((i - a[0]) / max(b[0] - a[0], 1)) \
                if b[0] > a[0] else 1.0
            vals, tgt = list(a[1:]), list(b[1:])
        out = []
        for j, (v0, v1) in enumerate(zip(vals, tgt)):
            if j < 4:  # angles: shortest arc
                v1 = v0 + wrap180(v1 - v0)
            out.append(v0 + (v1 - v0) * f)
        # waist during spin: shoulder leads, hip follows (sine swell)
        if ph["left2"] <= i <= ph["spin_end"]:
            sf = (i - ph["left2"]) / max(ph["spin_end"] - ph["left2"], 1)
            out[3] += 22 * math.sin(2 * math.pi * sf)
            out[5] = -math.cos(math.pi * sf)  # tip L->away->R
        p["uaF"], p["faF"], p["wrist"], p["waist"] = (
            round(out[0], 1), round(out[1], 1),
            round(clamp(out[2], -55, 55), 1),
            round(clamp(out[3], -42, 42), 1))
        p["spin"] = round(out[4], 1)
        p["tipX"] = round(clamp(out[5], -1, 1), 2)
        # charge half-squat: keep captured rootY but floor it so
        # the stance reads crouched, easing out by first sweep
        if i <= ph["left1"]:
            cf = 1 - _smoothstep((i - ph["charge"])
                                 / max(ph["left1"] - ph["charge"], 1)) \
                if i > ph["charge"] else 1.0
            p["rootY"] = round(max(p["rootY"], 13 * cf), 1)
    return poses, ph


def convert_data(data, start=0.0, segment=-1, exaggerate_factor=1.35,
                 max_keys=24, front_override="auto", flip_mode="mark",
                 dy_gain=140.0, dy_max=45.0, use_dy=True,
                 spin_mode="off"):
    if data.get("format") != "motion-def/v1":
        raise ValueError(f"unexpected format: {data.get('format')!r}")
    segs = data["segments"]
    seg = segs[segment] if segment >= 0 else max(
        segs, key=lambda s: s["end"] - s["start"])
    kfs = copy.deepcopy([k for k in seg["keyframes"] if k["t"] >= start])
    if len(kfs) < 2:
        raise ValueError("fewer than 2 keyframes after --start")
    flip = detect_flip(kfs)  # before cleaning erases the head signal
    kfs, n_rejected = reject_outliers(kfs)
    kfs, n_fixed = fix_mirror_and_swaps(kfs)
    kfs, n_despiked = despike(kfs)
    front = pick_front(kfs, front_override)
    frame, frame_stats = shoulder_hip_frame(kfs, front)
    if use_dy:
        dy_series, dy_conf, dy_stats = infer_dy(kfs, dy_gain, dy_max, flip,
                                                frame)
    else:
        dy_series, dy_conf = None, None
        dy_stats = dict(dy_mean_conf=0.0, dy_good_frac=0.0,
                        dy_zeroed=True, dy_peak=0.0, dy_range=0.0)
    spin_events = detect_spin_events(kfs)
    poses = apply_flip(convert(smooth(kfs), front, exaggerate_factor,
                               dy_series, dy_conf, frame),
                       flip, flip_mode)
    poses, guided = apply_spin(poses, kfs, spin_events, spin_mode)
    t0, dur = poses[0][0], poses[-1][0] - poses[0][0]
    forced = tuple(x for x in ((flip[0], (flip[0] + flip[1]) // 2,
                                 flip[1]) if flip else ())
                   + (tuple(guided[k] for k in
                            ("charge", "left1", "right", "left2",
                             "spin_end", "end")) if guided else ())
                   if 0 <= x < len(poses))
    keys = make_continuous(thin([((t - t0) / dur, p) for t, p in poses],
                                max_keys, forced))
    stats = dict(segment=seg["index"], seg_start=seg["start"],
                 seg_end=seg["end"], front=front, rejected=n_rejected,
                 mirror_swap_fixed=n_fixed, despiked=n_despiked,
                 frames=len(kfs),
                 flip=(round(kfs[flip[0]]["t"], 2),
                       round(kfs[flip[1]]["t"], 2)) if flip else None,
                 flip_mode=flip_mode, spin_mode=spin_mode,
                 spin_events=[{k: e[k] for k in
                               ("t", "frm", "to", "hip_t")}
                              for e in spin_events],
                 guided=({k: round(kfs[guided[k]]["t"], 2) for k in
                          ("charge", "left1", "right", "left2",
                           "spin_end", "end")} if guided else None))
    stats.update(dy_stats)
    stats.update(frame_stats)
    return dur, keys, stats

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input")
    ap.add_argument("--start", type=float, default=0,
                    help="skip seconds (recording UI)")
    ap.add_argument("--segment", type=int, default=-1,
                    help="segment index, -1 = longest")
    ap.add_argument("--exaggerate", "--amplify", type=float, default=1.35,
                    dest="exaggerate",
                    help="大開大合放大係數 (default 1.35; 1.0 = faithful, "
                         "higher = bigger silhouettes but more noise)")
    ap.add_argument("--max-keys", type=int, default=24)
    ap.add_argument("--flip", choices=["mark", "procedural", "raw"],
                    default="mark",
                    help="flip/backflip segment handling: mark = keep "
                         "captured angles + airborne root parabola + "
                         "header note (default); procedural = synthesize "
                         "the -360 rotation the detector never reports; "
                         "raw = no special handling")
    ap.add_argument("--spin", choices=["off", "mark", "procedural",
                                       "guided"], default="off",
                    help="360 yaw-turn handling via shoulder-order "
                         "flips: mark = report events; procedural = "
                         "synthesize spin across last flip pair; "
                         "guided = charge (sword horizontal at "
                         "shoulder, tip forward) -> swing L->R -> "
                         "R->L -> 360 spin from left -> R->L, "
                         "anchored on captured tip extrema + flips")
    ap.add_argument("--front", choices=["auto", "L", "R"], default="auto",
                    help="weapon/front side; auto = majority weapon hand")
    ap.add_argument("--dy-gain", type=float, default=140.0,
                    help="depth inference gain: belt units per e-fold "
                         "apparent-size change (default 140; bigger = "
                         "more lane travel for the same scale change)")
    ap.add_argument("--dy-max", type=float, default=45.0,
                    help="clamp |dy| to this many belt units (default 45)")
    ap.add_argument("--no-dy", action="store_true",
                    help="disable depth (dy) inference, emit dy=0")
    ap.add_argument("--name", default="capturedMove")
    args = ap.parse_args()
    data = json.load(open(args.input))
    try:
        dur, keys, st = convert_data(data, args.start, args.segment,
                                     args.exaggerate, args.max_keys,
                                     args.front, args.flip,
                                     args.dy_gain, args.dy_max,
                                     not args.no_dy, args.spin)
    except ValueError as e:
        sys.exit(str(e))
    body = ",\n    ".join(
        f"[{t:.3f},P({json.dumps(p, separators=(',', ':'))})]"
        for t, p in keys)
    print(f"/* from {args.input} segment {st['segment']} "
          f"{st['seg_start']:.2f}-{st['seg_end']:.2f}s, amplify "
          f"x{args.exaggerate}, front={st['front']}, rejected "
          f"{st['rejected']} outlier frames, fixed "
          f"{st['mirror_swap_fixed']} mirror/swap frames, despiked "
          f"{st['despiked']} values"
          + (f"; dy depth inferred from apparent size (peak "
             f"{st['dy_peak']}, range {st['dy_range']}, mean conf "
             f"{st['dy_mean_conf']}"
             + (", ZEROED: low confidence/noise" if st["dy_zeroed"] else "")
             + ")")
          + (f"; shoulder-hip frame conf {st['frame_conf']}, waist "
             f"twist range {st['waist_range']}deg peak {st['waist_peak']}, "
             f"neck/shoulder-mid ratio {st['neck_ratio']}, facing "
             f"majority {st['facing_majority']:+d} "
             f"({st['facing_flip_frames']} flip frames corrected)")
          + (f"; FLIP segment {st['flip'][0]}-{st['flip'][1]}s "
             f"({st['flip_mode']}: detector does not report flip "
             f"rotation, see README)" if st["flip"] else "")
          + (f"; SPIN events (shoulder-order flips) "
             + ", ".join(f"{e['t']}s {e['frm']:+d}->{e['to']:+d}"
                         + (f" hip {e['hip_t']}s" if e['hip_t']
                            else "") for e in st["spin_events"])
             + f" ({st['spin_mode']}"
             + (f"; guided phases charge {st['guided']['charge']}s "
                f"L {st['guided']['left1']}s R {st['guided']['right']}s "
                f"L {st['guided']['left2']}s spin-end "
                f"{st['guided']['spin_end']}s end {st['guided']['end']}s"
                if st["guided"] else "")
             + ")" if st["spin_events"] and st["spin_mode"] != "off"
             else "")
          + "; paste into SKEL_ANIM (wuxia/game-18.js) */")
    print(f"{args.name}:{{dur:{dur:.2f},keys:[\n    {body}]}}")

if __name__ == "__main__":
    main()
