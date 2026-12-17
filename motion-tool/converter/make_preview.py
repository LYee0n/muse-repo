#!/usr/bin/env python3
"""Regenerate examples/preview.html + examples/yanyun-capture.gif from
examples/yanyun-skill-v2.json via motion_to_wuxia.convert_data.
Previous preview datasets are carried over (labelled 舊版) so the
preview always shows old-vs-new. Drawing mirrors game skelFK:
waist shifts shoulder toward facing / hip counter-shifts, dropF/dropB
anchor arms at their shoulder points, neck segment joins shoulder-mid
to head centre (head anchored, not floating)."""
import json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import motion_to_wuxia as M

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
EX = os.path.join(ROOT, "examples")
SEGS = [[0, 0.5, "起手"], [0.5, 3.0, "三段輕擊"], [3.0, 5.5, "蓄力"],
        [5.5, 7.2, "三段劍氣"], [7.2, 8.3, "收勢退步"],
        [8.3, 9.1, "後空翻·退亦有方"], [9.1, 10.0, "落地收勢"]]
SEGS_EN = ["Start", "Light x3", "Charge", "Sword Qi x3", "Retreat",
           "Backflip", "Land"]

def dataset(flip_mode):
    data = json.load(open(os.path.join(EX, "yanyun-skill-v2.json")))
    dur, keys, st = M.convert_data(data, start=2.0, max_keys=32,
                                   flip_mode=flip_mode)
    return {"dur": round(dur, 2),
            "keys": [[round(t, 3), p] for t, p in keys], "segs": SEGS}, st

def pose_at(anim, u):
    ks = anim["keys"]; i = 0
    while i < len(ks) - 2 and ks[i + 1][0] < u:
        i += 1
    (t0, p0), (t1, p1) = ks[i], ks[i + 1]
    f = min(1, max(0, (u - t0) / (t1 - t0))) if t1 > t0 else 0
    return {k: p0[k] + (p1.get(k, p0[k]) - p0[k]) * f for k in p0}

def fk(p):
    """Mirror game skelFK (game-18.js)."""
    waist, D = p.get("waist", 0), math.pi / 180
    hip = (p["rootX"] - waist * .05, -62 + p["rootY"])
    ta = p["torso"] * D
    sh = (hip[0] + math.sin(ta) * 36 + waist * .16,
          hip[1] - math.cos(ta) * 36)
    ha = (p["torso"] + p["head"]) * D
    head = (sh[0] + math.sin(ha) * 15, sh[1] - math.cos(ha) * 15)
    def limb(frm, a1, a2, l1, l2):
        m = (frm[0] + math.sin(a1 * D) * l1, frm[1] + math.cos(a1 * D) * l1)
        return m, (m[0] + math.sin(a2 * D) * l2, m[1] + math.cos(a2 * D) * l2)
    shF = (sh[0], sh[1] + p.get("dropF", 0))
    shB = (sh[0] - 4 - waist * .08, sh[1] + 2 + p.get("dropB", 0))
    hipF = (hip[0] + 3 + waist * .04, hip[1] + 2)
    hipB = (hip[0] - 3 - waist * .04, hip[1] + 2)
    return dict(hip=hip, sh=sh, head=head, shF=shF, shB=shB,
                hipF=hipF, hipB=hipB,
                armF=limb(shF, p["uaF"], p["faF"], 25, 23),
                armB=limb(shB, p["uaB"], p["faB"], 25, 23),
                legF=limb(hipF, p["thF"], p["shF"], 31, 31),
                legB=limb(hipB, p["thB"], p["shB"], 31, 31))

def make_gif(anim, path, frames=100):
    from PIL import Image, ImageDraw
    W, H = 640, 520
    imgs = []
    for fi in range(frames):
        t = anim["dur"] * fi / frames
        p = pose_at(anim, t / anim["dur"])
        j = fk(p)
        img = Image.new("RGB", (W, H), (251, 247, 236))
        d = ImageDraw.Draw(img)
        dy = p.get("dy", 0)
        S = 2.6 * (1 + dy * .0016); OX, OY = 300, 440 + dy * .92
        pt = lambda q: (OX + q[0] * S, OY + q[1] * S)
        for o in (-46, 0, 46):
            d.line([(40, 440 + o * .92), (600, 440 + o * .92)],
                   fill=(216, 203, 176))
        d.text((545, 440 - 46 * .92 - 14), "back lane", fill=(122, 106, 74))
        d.text((540, 440 + 46 * .92 + 4), "front lane", fill=(122, 106, 74))
        seg = next((SEGS_EN[i] for i, s in enumerate(SEGS)
                    if s[0] <= t < s[1]), "")
        d.text((18, 14), "Wuming Jian - shoulder-hip frame + procedural "
                         "backflip", fill=(32, 36, 31))
        d.text((18, 34), seg, fill=(179, 57, 43))
        d.text((500, 14), f"{t:.1f}s", fill=(122, 106, 74))
        d.text((452, 34), f"dy {dy:+.0f} waist {p.get('waist',0):+.0f}",
               fill=(122, 106, 74))
        def line(a, b, w, c):
            d.line([pt(a), pt(b)], fill=c, width=w)
            for q in (a, b):
                x, y = pt(q); d.ellipse([x - w/2, y - w/2, x + w/2, y + w/2],
                                        fill=c)
        line(j["hipB"], j["legB"][0], 9, (138, 122, 92))
        line(j["legB"][0], j["legB"][1], 7, (138, 122, 92))
        line(j["shB"], j["armB"][0], 8, (138, 122, 92))
        line(j["armB"][0], j["armB"][1], 6, (138, 122, 92))
        line(j["hip"], j["sh"], 13, (46, 74, 68))
        line(j["shB"], j["shF"], 7, (46, 94, 82))   # shoulder bar
        line(j["hipB"], j["hipF"], 7, (46, 94, 82))  # hip bar
        line(j["sh"], j["head"], 7, (32, 36, 31))    # neck: anchored
        line(j["hipF"], j["legF"][0], 10, (32, 36, 31))
        line(j["legF"][0], j["legF"][1], 8, (32, 36, 31))
        line(j["shF"], j["armF"][0], 9, (32, 36, 31))
        line(j["armF"][0], j["armF"][1], 7, (32, 36, 31))
        wa = (p["faF"] + p["wrist"]) * math.pi / 180
        tip = (j["armF"][1][0] + math.sin(wa) * 52,
               j["armF"][1][1] + math.cos(wa) * 52)
        line(j["armF"][1], tip, 3, (176, 58, 46))
        hx, hy = pt(j["head"]); r = 13
        d.ellipse([hx - r, hy - r, hx + r, hy + r],
                  fill=(232, 201, 168), outline=(32, 36, 31), width=2)
        # dy + waist curves strip
        for series, color, scale in (("dy", (179, 57, 43), 0.55),
                                     ("waist", (46, 94, 82), 0.55)):
            pts = [(40 + k[0] * 560, 492 - k[1].get(series, 0) * scale)
                   for k in anim["keys"]]
            d.line(pts, fill=color, width=2)
        x = 40 + (t / anim["dur"]) * 560
        d.line([(x, 462), (x, 512)], fill=(32, 36, 31), width=2)
        d.text((40, 462), "dy", fill=(179, 57, 43))
        d.text((64, 462), "waist", fill=(46, 94, 82))
        imgs.append(img)
    imgs[0].save(path, save_all=True, append_images=imgs[1:],
                 duration=100, loop=0)

HTML = """<!doctype html><meta charset=utf-8><title>motion-tool → 江湖十八兵 骨架預覽</title>
<style>body{font-family:system-ui;background:#f4efe4;color:#20241f;margin:24px}canvas{background:#fbf7ec;border:1px solid #c9bfa5;border-radius:12px;max-width:100%}button,select{font-size:16px;padding:6px 14px;margin-right:8px}p{max-width:700px;line-height:1.6}
#timeline{display:flex;width:640px;max-width:100%;height:34px;border:1px solid #c9bfa5;border-radius:8px;overflow:hidden;margin:8px 0}
#timeline div{font-size:12px;text-align:center;line-height:34px;cursor:pointer;border-right:1px solid #c9bfa5;background:#efe6d0;white-space:nowrap;overflow:hidden}
#timeline div.on{background:#b3392b;color:#fff}
#seglabel{font-weight:bold;font-size:18px}</style>
<h2>motion-tool → 《江湖十八兵》骨架預覽（肩髖框架版 vs 舊版）</h2>
<p>素材 ground truth（無名劍式）：三段輕擊 → 蓄力揮出三段劍氣 → 退亦有方後空翻帶劍氣。
肩髖框架版：雙肩+雙髖四點定軀幹框架——肩中點錨定頭頸（頭不浮）、肩髖 x 分離推論
腰扭 waist（肩隨腰轉、胯反移）、肩線傾斜給 dropF/dropB 手臂掛肩、肩寬投影校正
facing/dy 信心。後空翻段偵測器不回報翻轉，程序化版合成 -360° 旋轉＋抱膝＋拋物線。</p>
<select id=src></select><button id=play>暫停</button>
<input id=scrub type=range min=0 max=1000 value=0 style=width:280px><span id=t></span>
<div id=timeline></div><div id=seglabel></div><br>
<canvas id=c width=640 height=480></canvas><br>
<div style="font-weight:bold;margin-top:10px">dy 深度曲線（紅，+前景）／ waist 腰扭曲線（綠）／ dyConf 信心（淡）</div>
<canvas id=dyc width=640 height=150></canvas>
<script>
const DATA=__DATA__;
const sel=document.getElementById('src');
Object.keys(DATA).forEach(k=>{let o=document.createElement('option');o.textContent=k;sel.append(o)});
sel.selectedIndex=Object.keys(DATA).length-1;
let playing=true,start=performance.now(),offset=0;
const ctx=document.getElementById('c').getContext('2d');
const tl=document.getElementById('timeline'),seglabel=document.getElementById('seglabel');
function buildTimeline(){const anim=DATA[sel.value];tl.innerHTML='';
 anim.segs.forEach(s=>{const d=document.createElement('div');
  d.style.flex=(s[1]-s[0]);d.textContent=s[2];d.title=s[2];
  d.onclick=()=>{offset=s[0]+0.01;start=performance.now()-offset*1000};
  tl.append(d)});}
function poseAt(anim,u){const ks=anim.keys;let i=0;while(i<ks.length-2&&ks[i+1][0]<u)i++;
 const [t0,p0]=ks[i],[t1,p1]=ks[i+1],f=t1>t0?Math.min(1,Math.max(0,(u-t0)/(t1-t0))):0;
 const p={};for(const k in p0)p[k]=p0[k]+((p1[k]??p0[k])-p0[k])*f;return p}
function draw(p){ctx.clearRect(0,0,640,480);const dy=p.dy||0,waist=p.waist||0,S=2.6*(1+dy*.0016),OX=300,OY=430+dy*.92,D=Math.PI/180;
 const pt=(x,y)=>[OX+x*S,OY+y*S];
 ctx.strokeStyle='#d8cbb0';[-46,46].forEach(o=>{ctx.beginPath();ctx.moveTo(40,430+o*.92);ctx.lineTo(600,430+o*.92);ctx.stroke()});
 ctx.strokeStyle='#b8a888';ctx.beginPath();ctx.moveTo(40,430);ctx.lineTo(600,430);ctx.stroke();
 ctx.fillStyle='#7a6a4a';ctx.font='13px system-ui';
 ctx.fillText('dy '+(dy>=0?'+':'')+dy.toFixed(0)+'（信心 '+((p.dyConf||0).toFixed(2))+'） waist '+(waist>=0?'+':'')+waist.toFixed(0)+'°',400,26);
 const hip={x:p.rootX-waist*.05,y:-62+p.rootY},ta=p.torso*D;
 const sh={x:hip.x+Math.sin(ta)*36+waist*.16,y:hip.y-Math.cos(ta)*36};
 const ha=(p.torso+p.head)*D,head={x:sh.x+Math.sin(ha)*15,y:sh.y-Math.cos(ha)*15};
 const limb=(from,a1,a2,l1,l2)=>{const m={x:from.x+Math.sin(a1*D)*l1,y:from.y+Math.cos(a1*D)*l1};
   return[m,{x:m.x+Math.sin(a2*D)*l2,y:m.y+Math.cos(a2*D)*l2}]};
 const seg=(a,b,w,c)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(...pt(a.x,a.y));ctx.lineTo(...pt(b.x,b.y));ctx.stroke()};
 const shF={x:sh.x,y:sh.y+(p.dropF||0)},shB={x:sh.x-4-waist*.08,y:sh.y+2+(p.dropB||0)};
 const hipF={x:hip.x+3+waist*.04,y:hip.y+2},hipB={x:hip.x-3-waist*.04,y:hip.y+2};
 const armB=limb(shB,p.uaB,p.faB,25,23),legB=limb(hipB,p.thB,p.shB,31,31);
 const armF=limb(shF,p.uaF,p.faF,25,23),legF=limb(hipF,p.thF,p.shF,31,31);
 seg(hipB,legB[0],9,'#8a7a5c');seg(legB[0],legB[1],7,'#8a7a5c');
 seg(shB,armB[0],8,'#8a7a5c');seg(armB[0],armB[1],6,'#8a7a5c');
 seg(hip,sh,13,'#2e4a44');
 seg(shB,shF,7,'#2e5e52');seg(hipB,hipF,7,'#2e5e52');
 seg(sh,head,7,'#20241f');
 seg(hipF,legF[0],10,'#20241f');seg(legF[0],legF[1],8,'#20241f');
 seg(shF,armF[0],9,'#20241f');seg(armF[0],armF[1],7,'#20241f');
 const wa=(p.faF+p.wrist)*D,tip={x:armF[1].x+Math.sin(wa)*52,y:armF[1].y+Math.cos(wa)*52};
 seg(armF[1],tip,3,'#b03a2e');
 ctx.fillStyle='#e8c9a8';ctx.strokeStyle='#20241f';ctx.lineWidth=2;
 ctx.beginPath();ctx.arc(...pt(head.x,head.y),13,0,6.29);ctx.fill();ctx.stroke();}
const dyCtx=document.getElementById('dyc').getContext('2d');
function drawDyCurve(anim,u){
 const c=dyCtx;c.clearRect(0,0,640,150);
 const X=t=>40+t*560,Y=v=>75-v*1.25;
 c.strokeStyle='#b8a888';c.beginPath();c.moveTo(40,Y(0));c.lineTo(600,Y(0));c.stroke();
 c.fillStyle='#7a6a4a';c.font='12px system-ui';
 c.fillText('+45',2,Y(45)+4);c.fillText('0',24,Y(0)+4);c.fillText('-45',2,Y(-45)+4);
 anim.segs.forEach(s=>{c.strokeStyle='#e2d5b8';c.beginPath();
  c.moveTo(X(s[0]/anim.dur),8);c.lineTo(X(s[0]/anim.dur),142);c.stroke()});
 c.strokeStyle='rgba(46,94,82,.35)';c.lineWidth=1.5;c.beginPath();
 anim.keys.forEach((k,i)=>{const x=X(k[0]),y=Y((k[1].dyConf||0)*45);
  i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
 c.strokeStyle='#2e5e52';c.lineWidth=2;c.beginPath();
 anim.keys.forEach((k,i)=>{const x=X(k[0]),y=Y(k[1].waist||0);
  i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
 c.strokeStyle='#b3392b';c.lineWidth=2.5;c.beginPath();
 anim.keys.forEach((k,i)=>{const x=X(k[0]),y=Y(k[1].dy||0);
  i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
 c.strokeStyle='#20241f';c.lineWidth=1.5;c.beginPath();
 c.moveTo(X(u),6);c.lineTo(X(u),144);c.stroke();
}
function frame(now){const anim=DATA[sel.value];
 if(playing)offset=((now-start)/1000)%anim.dur;
 const u=offset/anim.dur;draw(poseAt(anim,u));drawDyCurve(anim,u);
 document.getElementById('scrub').value=u*1000;
 document.getElementById('t').textContent=offset.toFixed(1)+' / '+anim.dur+'s';
 let cur='';
 anim.segs.forEach((s,i)=>{const on=offset>=s[0]&&offset<s[1];
  if(tl.children[i])tl.children[i].className=on?'on':'';
  if(on)cur=s[2]});
 seglabel.textContent=cur;
 requestAnimationFrame(frame)}
document.getElementById('play').onclick=e=>{playing=!playing;
 if(playing)start=performance.now()-offset*1000;e.target.textContent=playing?'暫停':'播放'};
document.getElementById('scrub').oninput=e=>{const anim=DATA[sel.value];
 offset=e.target.value/1000*anim.dur;start=performance.now()-offset*1000};
sel.onchange=()=>{offset=0;start=performance.now();buildTimeline()};
buildTimeline();requestAnimationFrame(frame);
</script>
"""

def main():
    preview = os.path.join(EX, "preview.html")
    data = {}
    if os.path.exists(preview):
        m = re.search(r"const DATA=(\{.*?\});\nconst sel",
                      open(preview).read(), re.S)
        if m:
            for k, v in json.loads(m.group(1)).items():
                if "肩髖框架" not in k:
                    data[k if "舊版" in k or "太極" in k
                         else k + "（舊版）"] = v
    mark, st = dataset("mark")
    proc, _ = dataset("procedural")
    data["燕雲無名劍式（肩髖框架·擷取角度）"] = mark
    data["燕雲無名劍式（肩髖框架＋程序化後空翻）"] = proc
    open(preview, "w").write(HTML.replace("__DATA__", json.dumps(data)))
    make_gif(proc, os.path.join(EX, "yanyun-capture.gif"))
    print("preview datasets:", list(data))
    print("frame stats:", {k: st[k] for k in
          ("frame_conf", "waist_range", "waist_peak", "neck_ratio",
           "facing_flip_frames", "sw_ratio_med")})

if __name__ == "__main__":
    main()
