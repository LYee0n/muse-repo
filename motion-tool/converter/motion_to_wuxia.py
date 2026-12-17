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
  * dy is the depth-lane offset (belt units, + = foreground) inferred
    from apparent character size (bbox/torso/leg scale proxies vs
    segment start), with per-key dyConf; low-confidence segments are
    zeroed instead of guessed. Range attacks that sweep across lanes
    need this; camera zoom contaminates it (see infer_dy).

Usage:
  python3 motion_to_wuxia.py skill.json --start 2 --amplify 1.35 \
      --name capturedMove --max-keys 24 > captured-move.js
"""
import argparse, copy, json, math, statistics, sys

POSE0 = dict(torso=4, head=0, uaF=14, faF=34, uaB=-16, faB=6,
             thF=12, shF=2, thB=-14, shB=-4, rootY=0, rootX=0, wrist=0,
             dy=0)  # dy: depth-lane offset (belt units, + = foreground)
CAPS = dict(torso=(-45, 55), head=(-38, 38), uaF=(-160, 160), faF=(-160, 160),
            uaB=(-160, 160), faB=(-160, 160), thF=(-95, 115), shF=(-120, 70),
            thB=(-95, 115), shB=(-120, 70), wrist=(-55, 55))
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

def infer_dy(kfs, gain=140.0, dy_max=45.0, flip=None):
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

def convert(kfs, front, ex, dy_series=None, dy_conf=None):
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
        pose = dict(
            torso=a["torso"],
            head=clamp(wrap180(a["head"] - a["torso"]), -35, 35),
            uaF=a[f"upperArm{front}"], faF=a[f"forearm{front}"],
            uaB=a[f"upperArm{back}"], faB=a[f"forearm{back}"],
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
        pose["rootY"] = round(-38 * tuck, 1)
        pose["rootX"] = round(base_lo["rootX"]
                              + (base_hi["rootX"] - base_lo["rootX"]) * prog
                              - 10 * tuck, 1)
    return poses


def convert_data(data, start=0.0, segment=-1, exaggerate_factor=1.35,
                 max_keys=24, front_override="auto", flip_mode="mark",
                 dy_gain=140.0, dy_max=45.0, use_dy=True):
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
    if use_dy:
        dy_series, dy_conf, dy_stats = infer_dy(kfs, dy_gain, dy_max, flip)
    else:
        dy_series, dy_conf = None, None
        dy_stats = dict(dy_mean_conf=0.0, dy_good_frac=0.0,
                        dy_zeroed=True, dy_peak=0.0, dy_range=0.0)
    poses = apply_flip(convert(smooth(kfs), front, exaggerate_factor,
                               dy_series, dy_conf),
                       flip, flip_mode)
    t0, dur = poses[0][0], poses[-1][0] - poses[0][0]
    forced = (flip[0], (flip[0] + flip[1]) // 2, flip[1]) if flip else ()
    keys = make_continuous(thin([((t - t0) / dur, p) for t, p in poses],
                                max_keys, forced))
    stats = dict(segment=seg["index"], seg_start=seg["start"],
                 seg_end=seg["end"], front=front, rejected=n_rejected,
                 mirror_swap_fixed=n_fixed, despiked=n_despiked,
                 frames=len(kfs),
                 flip=(round(kfs[flip[0]]["t"], 2),
                       round(kfs[flip[1]]["t"], 2)) if flip else None,
                 flip_mode=flip_mode)
    stats.update(dy_stats)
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
                                     not args.no_dy)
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
          + (f"; FLIP segment {st['flip'][0]}-{st['flip'][1]}s "
             f"({st['flip_mode']}: detector does not report flip "
             f"rotation, see README)" if st["flip"] else "")
          + "; paste into SKEL_ANIM (wuxia/game-18.js) */")
    print(f"{args.name}:{{dur:{dur:.2f},keys:[\n    {body}]}}")

if __name__ == "__main__":
    main()
