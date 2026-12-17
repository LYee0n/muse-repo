#!/usr/bin/env python3
"""Side-by-side slow GIF: captured skeleton vs --spin guided poses
for the charge + sword-qi segment. Guided ground truth (user):
charge back-to-camera half-squat, sword horizontal at shoulder
height tip forward; swing L->R, back to L, spin 360 from the
left, final swing R->L. Right panel draws the guided pose FK with
sword tip projected by tipX, shoulder-bar width by cos(spin), and
a top-down tip-arc inset. Usage:
  python3 converter/make_guided_preview.py \
      examples/charge-swordqi/cleaned-24fps.json \
      examples/charge-swordqi/charge-swordqi-guided.gif"""
import json, math, os, statistics as st, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import motion_to_wuxia as M
from make_preview import fk

BONES = [(5, 6), (5, 7), (7, 9), (6, 8), (8, 10), (5, 11), (6, 12),
         (11, 12), (11, 13), (13, 15), (12, 14), (14, 16)]
PHASES = [(0, "Charge: half-squat, sword fwd"),
          ("left1", "Swing L->R"), ("right", "Return R->L"),
          ("left2", "Spin 360 from left"),
          ("spin_end", "Final swing R->L (guided)")]

def main(inp, out, speed=0.3):
    from PIL import Image, ImageDraw
    data = json.load(open(inp))
    ks = data["segments"][0]["keyframes"]
    # full-density guided poses: max_keys >= frames keeps every frame
    dur, keys, stats = M.convert_data(data, max_keys=len(ks) + 5,
                                      spin_mode="guided")
    poses = [p for _, p in keys]
    assert len(poses) == len(ks), (len(poses), len(ks))
    g = stats["guided"]
    bounds = [(ks[0]["t"], PHASES[0][1])] + [
        (g[k], label) for k, label in PHASES[1:]]
    W, H, PW = 1040, 560, 520
    heights = [max(k["keypoints"][j][1] for j in (3, 4, 5, 6, 15, 16))
               - min(k["keypoints"][j][1] for j in (3, 4, 5, 6, 15, 16))
               for k in ks]
    scale = H * 0.56 / max(st.median(heights), 1)
    hips = [[(k["keypoints"][11][c] + k["keypoints"][12][c]) / 2
             for c in (0, 1)] for k in ks]
    cam_x = [st.mean(h[0] for h in hips[max(0, i - 12):i + 13])
             for i in range(len(ks))]
    ground_y = st.median(max(k["keypoints"][15][1],
                             k["keypoints"][16][1]) for k in ks)
    imgs, tip_trail = [], []
    for i, (k, p) in enumerate(zip(ks, poses)):
        img = Image.new("RGB", (W, H), (251, 247, 236))
        d = ImageDraw.Draw(img)
        t = k["t"]
        phase = [lbl for bt, lbl in bounds if t >= bt][-1]
        d.line([(PW, 0), (PW, H)], fill=(200, 188, 160), width=2)
        d.text((18, 14), "Captured (cleaned 24fps)", fill=(32, 36, 31))
        d.text((PW + 18, 14), "Guided: charge + spin sequence",
               fill=(32, 36, 31))
        d.text((18, 36), phase, fill=(179, 57, 43))
        d.text((W - 90, 14), f"{t:.2f}s", fill=(122, 106, 74))
        d.text((PW + 18, 36),
               f"spin {p.get('spin', 0):+.0f}  tipX {p.get('tipX', 0):+.2f}"
               f"  waist {p.get('waist', 0):+.0f}",
               fill=(122, 106, 74))
        # left: captured keypoints
        kp = k["keypoints"]
        pt = lambda q: (PW / 2 + (q[0] - cam_x[i]) * scale,
                        H * 0.86 + (q[1] - ground_y) * scale)
        d.line([(30, H * 0.86), (PW - 30, H * 0.86)],
               fill=(216, 203, 176), width=2)
        for a, b in BONES:
            col = (138, 122, 92) if a in (5, 7, 11, 13) else (32, 36, 31)
            d.line([pt(kp[a]), pt(kp[b])], fill=col, width=6)
        sh_c = [(kp[5][c] + kp[6][c]) / 2 for c in (0, 1)]
        ear_c = [(kp[3][c] + kp[4][c]) / 2 for c in (0, 1)]
        d.line([pt(sh_c), pt(ear_c)], fill=(32, 36, 31), width=5)
        hx, hy = pt(ear_c)
        d.ellipse([hx - 13, hy - 13, hx + 13, hy + 13],
                  fill=(232, 201, 168), outline=(32, 36, 31), width=2)
        d.line([pt(kp[10]), pt(k["weapon"]["tip"])],
               fill=(176, 58, 46), width=4)
        # right: guided FK pose
        j = fk(p)
        S, OX, OY = 2.6, PW + PW / 2, H * 0.86
        gp = lambda q: (OX + q[0] * S, OY + q[1] * S)
        d.line([(PW + 30, OY), (W - 30, OY)], fill=(216, 203, 176),
               width=2)
        def line(a, b, w, c):
            d.line([gp(a), gp(b)], fill=c, width=w)
        line(j["hipB"], j["legB"][0], 9, (138, 122, 92))
        line(j["legB"][0], j["legB"][1], 7, (138, 122, 92))
        line(j["shB"], j["armB"][0], 8, (138, 122, 92))
        line(j["armB"][0], j["armB"][1], 6, (138, 122, 92))
        line(j["hip"], j["sh"], 13, (46, 74, 68))
        # shoulder bar width follows yaw: cos(spin) collapses side-on
        yaw = math.cos(math.radians(p.get("spin", 0)))
        shw = 16 * yaw
        d.line([(gp(j["sh"])[0] - shw, gp(j["sh"])[1]),
                (gp(j["sh"])[0] + shw, gp(j["sh"])[1])],
               fill=(46, 94, 82), width=7)
        line(j["hipB"], j["hipF"], 7, (46, 94, 82))
        line(j["sh"], j["head"], 7, (32, 36, 31))
        line(j["hipF"], j["legF"][0], 10, (32, 36, 31))
        line(j["legF"][0], j["legF"][1], 8, (32, 36, 31))
        line(j["shF"], j["armF"][0], 9, (32, 36, 31))
        line(j["armF"][0], j["armF"][1], 7, (32, 36, 31))
        # sword: horizontal sweep, tip projected by tipX; slight
        # vertical arc so the sweep reads as a cut, not a slide
        wrist = j["armF"][1]
        tip = (wrist[0] + p.get("tipX", 0) * 54,
               wrist[1] - 6 * (1 - abs(p.get("tipX", 0))))
        tip_trail.append(gp(tip))
        for a, b in zip(tip_trail[-9:], tip_trail[-8:]):
            if a[0] > PW + 8 and b[0] > PW + 8:
                d.line([a, b], fill=(230, 170, 160), width=3)
        line(wrist, tip, 4, (176, 58, 46))
        tx, ty = gp(tip)
        d.ellipse([tx - 4, ty - 4, tx + 4, ty + 4], fill=(176, 58, 46))
        hx, hy = gp(j["head"])
        d.ellipse([hx - 13, hy - 13, hx + 13, hy + 13],
                  fill=(232, 201, 168), outline=(32, 36, 31), width=2)
        # top-down tip arc inset (guided panel, bottom right).
        # Bearing phi: 0 = fwd (up), +90 = R, 180 = back, -90 = L.
        # Sweeps map tipX -1..+1 onto L..R across the front; the
        # spin phase instead unwraps phi by the full spin value
        # (-90 + spin, spin 0 -> -360) so the tip trail accumulates
        # a complete circle L -> back -> R -> fwd -> L, matching
        # the R->L sweep momentum. (tipX alone is only the x
        # projection and can never show the turn.)
        cx, cy, r = W - 108, H - 108, 64
        spin = p.get("spin", 0)
        in_spin = g["left2"] <= t <= g["spin_end"]
        after_spin = t > g["spin_end"]
        if in_spin:
            phi = -90 + spin
        else:
            phi = p.get("tipX", 0) * 90
        def polar(bearing, rad=r):
            a = math.radians(bearing)
            return (cx + rad * math.sin(a), cy - rad * math.cos(a))
        def arc(b0, b1, col, w, rad=r):
            steps = max(int(abs(b1 - b0) / 3), 1)
            pts = [polar(b0 + (b1 - b0) * s / steps, rad)
                   for s in range(steps + 1)]
            if len(pts) > 1:
                d.line(pts, fill=col, width=w, joint="curve")
        d.ellipse([cx - r, cy - r, cx + r, cy + r],
                  outline=(200, 188, 160), width=2)
        d.text((cx - r, cy - r - 34), "top-down: tip + spin",
               fill=(122, 106, 74))
        for lbl, brg, dx, dy in (("L", -90, -16, -6), ("R", 90, 8, -6),
                                 ("fwd", 0, 8, -8),
                                 ("back", 180, 10, -14)):
            lx, ly = polar(brg, r + 2)
            d.text((lx + dx, ly + dy), lbl, fill=(122, 106, 74))
        # accumulated spin trail: full swept arc, kept (faint)
        # after the turn so the completed 360 stays visible
        if in_spin or after_spin:
            swept = spin if in_spin else -360
            arc(-90, -90 + swept,
                (176, 58, 46) if in_spin else (232, 178, 168), 6)
            # angle ticks every 90 deg of turn, lit once reached;
            # 0 and 360 share the left point, labelled once each
            # side of it instead of overlapping
            for k in range(4):
                brg = -90 - 90 * k
                reached = abs(swept) >= 90 * k - 1
                tx, ty = polar(brg)
                d.ellipse([tx - 4, ty - 4, tx + 4, ty + 4],
                          fill=(176, 58, 46) if reached
                          else (251, 247, 236),
                          outline=(176, 58, 46), width=2)
                if k:
                    lx, ly = polar(brg, r - 22)
                    d.text((lx - 11, ly - 6), f"{90 * k}",
                           fill=(176, 58, 46) if reached
                           else (190, 178, 150))
            sx, sy = polar(-90)
            d.text((sx + 8, sy + 8), "0 start", fill=(122, 106, 74))
            if after_spin:
                d.text((sx + 8, sy - 18), "360 end",
                       fill=(176, 58, 46))
        elif t >= g["charge"]:
            # pre-spin sweeps: trail across the front semicircle
            arc(-90, phi, (232, 178, 168), 5)
        if after_spin:
            # final R->L sweep arc over the front, on top of the
            # completed circle
            arc(90, phi, (176, 58, 46), 5)
        # facing arrow rotates with the body during the spin
        face = spin if (in_spin or after_spin) else 0
        fx, fy = polar(face, 20)
        d.line([(cx, cy), (fx, fy)], fill=(46, 94, 82), width=4)
        # sword line center -> tip, tip dot, tangent arrowhead
        ex, ey = polar(phi)
        d.line([(cx, cy), (ex, ey)], fill=(176, 58, 46), width=3)
        if in_spin:
            ax, ay = polar(phi - 14)
            d.line([(ex, ey), (ax, ay)], fill=(176, 58, 46), width=5)
        d.ellipse([ex - 5, ey - 5, ex + 5, ey + 5],
                  fill=(176, 58, 46))
        d.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=(32, 36, 31))
        swept_now = abs(spin) if in_spin else (360 if after_spin else 0)
        d.text((cx - 34, cy + 12), f"turn {swept_now:.0f}/360",
               fill=(176, 58, 46) if swept_now else (122, 106, 74))
        # timeline
        x0, x1 = 40, W - 40
        d.line([(x0, H - 30), (x1, H - 30)], fill=(200, 188, 160),
               width=3)
        fx = x0 + (x1 - x0) * i / max(len(ks) - 1, 1)
        d.ellipse([fx - 5, H - 35, fx + 5, H - 25], fill=(179, 57, 43))
        imgs.append(img)
    dur_ms = round(1000 / (data["fps"] * speed))
    imgs[0].save(out, save_all=True, append_images=imgs[1:],
                 duration=dur_ms, loop=0)
    print(json.dumps({"gif": out, "frames": len(imgs),
                      "msPerFrame": dur_ms, "speed": speed,
                      "spinEvents": stats["spin_events"],
                      "guidedPhases": g}, ensure_ascii=False, indent=1))

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2],
         float(sys.argv[3]) if len(sys.argv) > 3 else 0.3)
