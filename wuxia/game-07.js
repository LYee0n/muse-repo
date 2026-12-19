/* ================= 繪製 ================= */
const cv=$("#cv");let ctx=cv.getContext("2d"); /* let：外觀預覽暫時切換至預覽 canvas */
let DPR=1;
function resize(){
  DPR=Math.min(2,devicePixelRatio||1);
  cv.width=innerWidth*DPR;cv.height=innerHeight*DPR;
}
addEventListener("resize",resize);resize();

function drawWeaponShape(def,len){
  const id=def.id;
  if(id==="jian"||id==="jian2"){
    /* 修長劍形（對照定裝圖）：刃佔全長近九成、菱形截面＋中脊線、
       金護手盤、纏繩握柄、劍首玉珠；不再是半截柄桿＋短刃的短棒。 */
    const tip=len,guard=9;
    ctx.beginPath();
    ctx.moveTo(guard,-2.6);
    ctx.lineTo(tip-13,-1.7);ctx.quadraticCurveTo(tip-4,-.9,tip,0);
    ctx.quadraticCurveTo(tip-4,.9,tip-13,1.7);ctx.lineTo(guard,2.6);
    ctx.closePath();
    const grd=ctx.createLinearGradient(0,-3,0,3);
    grd.addColorStop(0,"#f4f8f9");grd.addColorStop(.48,def.color);
    grd.addColorStop(.52,"#9fb4bc");grd.addColorStop(1,"#e6eef0");
    ctx.fillStyle=grd;ctx.fill();
    ctx.strokeStyle="rgba(32,40,44,.75)";ctx.lineWidth=1;ctx.stroke();
    ctx.strokeStyle="rgba(90,115,124,.85)";ctx.lineWidth=1.1;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(guard+2,0);ctx.lineTo(tip-9,0);ctx.stroke();
    ctx.fillStyle="#a87c2f";ctx.strokeStyle="#5e4517";ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(guard,0,3.2,7.6,0,0,6.29);ctx.fill();ctx.stroke();
    ctx.fillStyle="#c9a24a";
    ctx.beginPath();ctx.ellipse(guard-.8,0,1.6,5.4,0,0,6.29);ctx.fill();
    ctx.strokeStyle="#2e3a4a";ctx.lineWidth=4.6;
    ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(guard-2,0);ctx.stroke();
    ctx.strokeStyle="rgba(190,205,215,.55)";ctx.lineWidth=1.2;
    for(let i=0;i<4;i++){ctx.beginPath();
      ctx.moveTo(-6+i*3.4,-2.1);ctx.lineTo(-4.4+i*3.4,2.1);ctx.stroke();}
    ctx.fillStyle="#a87c2f";ctx.strokeStyle="#5e4517";ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(-10.5,0,3.4,0,6.29);ctx.fill();ctx.stroke();
    ctx.fillStyle="#7fb8a8";
    ctx.beginPath();ctx.arc(-10.5,0,1.5,0,6.29);ctx.fill();
    return;
  }
  ctx.strokeStyle="#5a4632";ctx.lineWidth=3.4;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len*.72,0);ctx.stroke();
  ctx.fillStyle=def.color;ctx.strokeStyle=def.color;
  const tip=len;
  switch(id){
    case "qiang":case "shuo":case "cha":
      ctx.beginPath();ctx.moveTo(len*.7,-4);ctx.lineTo(tip,0);ctx.lineTo(len*.7,4);ctx.closePath();ctx.fill();
      if(id==="cha"){ctx.beginPath();ctx.moveTo(len*.78,-8);ctx.lineTo(tip-4,-8);ctx.moveTo(len*.78,8);ctx.lineTo(tip-4,8);ctx.lineWidth=2.6;ctx.stroke();}
      ctx.fillStyle="#b3392b";ctx.beginPath();ctx.arc(len*.68,0,4,0,6.29);ctx.fill();break;
    case "dao":case "yue":
      ctx.beginPath();ctx.moveTo(len*.55,0);ctx.quadraticCurveTo(len*.85,-11,tip,-3);
      ctx.quadraticCurveTo(len*.82,4,len*.58,4);ctx.closePath();ctx.fill();break;
    case "ji":
      ctx.beginPath();ctx.moveTo(len*.72,-4);ctx.lineTo(tip,0);ctx.lineTo(len*.72,4);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.arc(len*.7,-9,9,-.4,2.4);ctx.lineWidth=3.4;ctx.stroke();break;
    case "fu":
      ctx.beginPath();ctx.moveTo(len*.62,-13);ctx.quadraticCurveTo(tip,-6,tip,4);
      ctx.quadraticCurveTo(len*.8,10,len*.62,8);ctx.closePath();ctx.fill();break;
    case "gou":
      ctx.beginPath();ctx.arc(len*.82,-5,10,2.6,6.6);ctx.lineWidth=3.4;ctx.stroke();
      ctx.beginPath();ctx.moveTo(len*.55,6);ctx.lineTo(len*.72,12);ctx.stroke();break;
    case "tang":
      ctx.beginPath();ctx.moveTo(len*.6,-12);ctx.lineTo(tip,0);ctx.lineTo(len*.6,12);
      ctx.lineTo(len*.72,0);ctx.closePath();ctx.fill();break;
    case "gun":case "bang":
      ctx.strokeStyle="#8a683c";ctx.lineWidth=id==="gun"?5:6;
      ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(tip,0);ctx.stroke();break;
    case "bian":
      ctx.strokeStyle="#9aa4ac";ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(0,0);
      for(let i=1;i<=6;i++)ctx.lineTo(len*i/6,Math.sin(i*1.7+G.time*14)*5);
      ctx.stroke();ctx.fillStyle="#cfd6da";ctx.beginPath();ctx.arc(tip,Math.sin(10.2+G.time*14)*5,4,0,6.29);ctx.fill();break;
    case "chui":
      ctx.beginPath();ctx.arc(len*.82,0,12,0,6.29);ctx.fill();
      ctx.fillStyle="#8c2a20";ctx.beginPath();ctx.arc(len*.82,0,5,0,6.29);ctx.fill();break;
    case "zhua":
      for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(len*.68,0);
        ctx.quadraticCurveTo(len*.9,i*10,tip,i*13);ctx.lineWidth=2.8;ctx.stroke();}break;
    case "guai":
      ctx.strokeStyle="#8a683c";ctx.lineWidth=4.6;
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(tip*.8,0);ctx.moveTo(len*.3,-11);ctx.lineTo(len*.3,11);ctx.stroke();break;
    case "liuxing":
      ctx.strokeStyle="#9aa4ac";ctx.lineWidth=2.2;ctx.setLineDash([4,4]);
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(tip*.86,0);ctx.stroke();ctx.setLineDash([]);
      ctx.beginPath();ctx.arc(tip*.92,0,9,0,6.29);ctx.fill();break;
    case "shan":
      ctx.beginPath();ctx.moveTo(len*.18,0);ctx.arc(len*.18,0,len*.62,-1.15,1.15);ctx.closePath();
      ctx.fillStyle="rgba(232,216,178,.92)";ctx.fill();ctx.strokeStyle="#2e5e52";ctx.lineWidth=2.4;ctx.stroke();
      ctx.strokeStyle="rgba(46,94,82,.55)";ctx.lineWidth=1.4;
      for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(len*.18,0);ctx.lineTo(len*.18+Math.cos(i*.5)*len*.6,Math.sin(i*.5)*len*.6);ctx.stroke();}
      ctx.fillStyle="#4d9a82";ctx.beginPath();ctx.arc(len*.1,10,4,0,6.29);ctx.fill();break;
    case "san":
      ctx.beginPath();ctx.arc(len*.52,0,len*.46,-1.35,1.35);ctx.closePath();
      ctx.fillStyle="rgba(232,184,196,.92)";ctx.fill();ctx.strokeStyle="#8c4a5a";ctx.lineWidth=2.4;ctx.stroke();
      ctx.strokeStyle="rgba(140,74,90,.6)";ctx.lineWidth=1.3;
      for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(len*.52,0);ctx.lineTo(len*.52+Math.cos(i*.62)*len*.45,Math.sin(i*.62)*len*.45);ctx.stroke();}
      ctx.strokeStyle="#5a4632";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,6);ctx.lineTo(len*.55,2);ctx.stroke();break;
    case "shengbiao":
      ctx.strokeStyle="#b3392b";ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(0,0);
      for(let i=1;i<=6;i++)ctx.lineTo(len*i/6,Math.sin(i*1.9+G.time*16)*6);
      ctx.stroke();ctx.fillStyle="#dfe9ec";
      ctx.beginPath();ctx.moveTo(len*.86,-5);ctx.lineTo(tip,0);ctx.lineTo(len*.86,5);ctx.closePath();ctx.fill();break;
    case "shoujia":
      ctx.fillStyle="#8f979e";ctx.beginPath();ctx.arc(len*.62,0,11,0,6.29);ctx.fill();
      ctx.strokeStyle="#dfe9ec";ctx.lineWidth=3;
      for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(len*.68,i*6);ctx.lineTo(tip,i*11);ctx.stroke();}
      ctx.fillStyle="#a87c2f";ctx.fillRect(len*.42,-9,6,18);break;
    case "shuangdao":
      ctx.beginPath();ctx.moveTo(len*.4,-8);ctx.quadraticCurveTo(len*.8,-18,tip,-10);
      ctx.quadraticCurveTo(len*.78,-4,len*.42,-2);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.moveTo(len*.4,8);ctx.quadraticCurveTo(len*.8,18,tip,10);
      ctx.quadraticCurveTo(len*.78,4,len*.42,2);ctx.closePath();ctx.fill();
      ctx.fillStyle="#b3392b";ctx.beginPath();ctx.arc(len*.36,-8,3.6,0,6.29);ctx.arc(len*.36,8,3.6,0,6.29);ctx.fill();break;
    default:
      ctx.beginPath();ctx.moveTo(len*.6,-3);ctx.lineTo(tip,0);ctx.lineTo(len*.6,3);ctx.closePath();ctx.fill();
  }
}
/* ===== 2.5D 投影：x 橫向卷軸、y 深度腰帶（近大遠小）、z 高度 ===== */
function projX(x,vw){return vw/2+(x-G.cam.x);}
function beltTopS(vh){return vh*.56;}
function beltBotS(vh){return vh*.865;}
function projY(y,vh){return beltTopS(vh)+depthT(y)*(beltBotS(vh)-beltTopS(vh));}
function projScale(y){return .84+depthT(y)*.36;}
function hash1(n){const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v);}
const AREA_SKY=[
 {sky:["#d8e2cf","#aebfa4","#71856a"],far:"#5d7263",mid:"#3d5747",ground:["#5c6e52","#42523c"],accent:"#9fc48a"},
 {sky:["#e3d3ae","#c2a878","#8a6f4c"],far:"#7a6248",mid:"#54402c",ground:["#6e5a40","#4e3f2c"],accent:"#e0b95c"},
 {sky:["#e8dfc4","#cbbd97","#9a8a64"],far:"#8a7a5c",mid:"#5e5040",ground:["#77694e","#554a38"],accent:"#d8b878"},
 {sky:["#cfe0d2","#93b39b","#55755f"],far:"#476552",mid:"#2e4a3c",ground:["#4c6650","#35493a"],accent:"#8fd8ae"},
 {sky:["#dfe6ec","#aebdd0","#74879c"],far:"#66788c",mid:"#46566a",ground:["#5d6a76","#424e5a"],accent:"#cfe0f2"},
 {sky:["#3d465c","#2c3448","#1e2536"],far:"#2a3247",mid:"#1c2233",ground:["#39414f","#262d3a"],accent:"#e8cf96"},
];

/* ===== 定裝 sprite 人物：骨骼式變形承載動畫（呼吸/跑動/跳躍/前撲/後仰/倒地） =====
   sprite 本身持門派兵器（視為副武學隨身）；揮擊/前搖/蓄力時疊加當前武器掛件與軌跡，
   換錘出錘、換鞭出鞭，招式形態仍由當前武器決定。 */
function drawSpriteFighter(sx,gy,scale,o,img){
  const bossK=o.boss?1.34:o.elite?1.13:1;
  const H0=142*bossK,zPx=(o.z||0)*.92,feetY=gy-zPx,sign=o.sign||1;
  ctx.save();
  const shS=clamp(1-(o.z||0)/340,.42,1);
  ctx.fillStyle=`rgba(10,12,10,${.38*shS})`;
  ctx.beginPath();ctx.ellipse(sx,gy+4,38*scale*shS*bossK,9.5*scale*shS,0,0,6.29);ctx.fill();
  /* 精英/Boss 光環（地面環，判讀色之下） */
  if(o.elite||o.boss){
    ctx.strokeStyle=o.boss?"rgba(179,57,43,.85)":"rgba(217,164,65,.8)";ctx.lineWidth=2.6;
    ctx.beginPath();ctx.ellipse(sx,gy+4,(52+Math.sin(G.time*4)*4)*scale*bossK,13*scale,0,0,6.29);ctx.stroke();
  }
  ctx.translate(sx,feetY);ctx.scale(sign*scale,scale);
  if(o.ghost)ctx.globalAlpha*=.42;
  const t=G.time+(o.ph||0);
  let bob=0,lean=.02,sqx=1,sqy=1,lunge=0;
  if(o.dead){lean=-1.42;bob=2;}
  else if(o.exhausted){sqy=.64;lean=.24;bob=0;}
  else if(o.windup>0){sqy=.93;sqx=1.03;lean=-.15+Math.sin(G.time*22)*.012;}
  else if(o.swingT>0){
    const prog=clamp(1-o.swingT/.24,0,1);
    lunge=Math.sin(prog*Math.PI)*17;lean=.05+Math.sin(prog*Math.PI)*.13;
    sqx=1+Math.sin(prog*Math.PI)*.045;sqy=1-Math.sin(prog*Math.PI)*.02;
  }
  else if((o.z||0)>10){sqy=1.07;sqx=.95;lean=.1;}
  else if(o.walkT){bob=Math.abs(Math.sin(o.walkT))*4.2;lean=.07+Math.sin(o.walkT)*.028;sqy=1-Math.abs(Math.sin(o.walkT))*.02;}
  else{bob=Math.sin(t*2.3)*1.3;sqy=1+Math.sin(t*2.3)*.012;lean=.02+Math.sin(t*1.4)*.008;}
  if(o.flash>0&&!o.dead)lean-=.09; /* 受擊後仰 */
  if(o.blocking)lean-=.06; /* 卸勢/格擋姿態 */
  ctx.translate(lunge,-bob);ctx.rotate(lean);ctx.scale(sqx,sqy);
  const w0=H0*img.naturalWidth/img.naturalHeight;
  const anchor=(ART_ANCHOR[o.sprite]!=null?ART_ANCHOR[o.sprite]:.5);
  if(o.flash>0)ctx.filter="brightness(2.1) saturate(.25)";
  else if(o.ghost)ctx.filter="brightness(1.25) saturate(.6)";
  ctx.drawImage(img,-w0*anchor,-H0,w0,H0);
  ctx.filter="none";
  /* 當前武器掛件：揮擊/前搖/蓄力發光時出現，角度文法與向量版一致 */
  const def=o.weaponDef;
  if(def&&(o.swingT>0||o.windup>0||o.glowAmt>0)&&!o.dead&&!o.exhausted){
    const shX=12,shY=-H0*.74;
    const thrust=["qiang","shuo","cha","jian","gou","zhua"].includes(def.id);
    const overhead=["chui","fu","jian2","tang","ji","yue"].includes(def.id);
    const whip=["bian","liuxing"].includes(def.id);
    const spin=def.special==="orbit"||o.spinning;
    let wa=.62,reach=36+def.range*.34;
    if(o.windup>0){wa=-2.15+Math.sin(G.time*22)*.05;reach*=.92;}
    else if(spin&&o.swingT>0){wa=G.time*17;}
    else if(o.swingT>0){
      const prog=clamp(1-o.swingT/.24,0,1),step=o.swingStep||0;
      if(thrust){wa=-.10+Math.sin(prog*Math.PI)*.06;reach*=1+Math.sin(prog*Math.PI)*.34;}
      else if(overhead)wa=-2.35+prog*3.2;
      else if(whip)wa=-.6+Math.sin(prog*6.28)*.7;
      else if(step===1)wa=.82-prog*2.72;
      else if(step===2)wa=-2.32+prog*3.3;
      else wa=-1.95+prog*2.75;
      if(def.special==="launch")wa=.85-prog*2.5;
    }
    if(o.swingT>0&&!o.isPlayer){ /* 敵人鏽紅弧光 */
      ctx.save();ctx.globalAlpha=(o.swingT/.24)*.32;ctx.fillStyle=o.swingColor||"#e0654a";
      if(thrust){ctx.strokeStyle=o.swingColor||"#e0654a";ctx.lineWidth=5;ctx.lineCap="round";
        ctx.beginPath();ctx.moveTo(shX,shY);ctx.lineTo(shX+reach+22,shY+4);ctx.stroke();}
      else{ctx.beginPath();ctx.moveTo(shX,shY);ctx.arc(shX,shY,reach+16,wa-1.15,wa+.18);ctx.closePath();ctx.fill();}
      ctx.restore();
    }
    const hx=shX+Math.cos(wa)*19,hy2=shY+Math.sin(wa)*19;
    ctx.strokeStyle=o.robe||"#3a4038";ctx.lineWidth=9.5;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(shX-4,shY+4);ctx.lineTo(hx,hy2);ctx.stroke();
    ctx.fillStyle="#e8c39a";ctx.beginPath();ctx.arc(hx,hy2,4.6,0,6.29);ctx.fill();
    ctx.save();ctx.translate(hx,hy2);ctx.rotate(wa);drawWeaponShape(def,reach);ctx.restore();
    if(o.glowAmt>0){
      const tx2=hx+Math.cos(wa)*reach,ty2=hy2+Math.sin(wa)*reach;
      ctx.save();
      const grd=ctx.createRadialGradient(tx2,ty2,2,tx2,ty2,28+o.glowAmt*32);
      grd.addColorStop(0,hexA(o.glowColor||"#ffd76a",.75*o.glowAmt));
      grd.addColorStop(1,hexA(o.glowColor||"#ffd76a",0));
      ctx.fillStyle=grd;ctx.beginPath();ctx.arc(tx2,ty2,28+o.glowAmt*32,0,6.29);ctx.fill();
      ctx.restore();
    }
    if(o.windup>0&&(o.windColor==="red"||o.windColor==="gold")){
      const col=o.windColor==="gold"?"255,199,64":"255,74,52";
      ctx.save();ctx.globalAlpha=.6+Math.sin(G.time*20)*.28;
      ctx.strokeStyle=`rgba(${col},.98)`;ctx.lineWidth=5.5;
      ctx.beginPath();ctx.arc(hx+Math.cos(wa)*reach*.66,hy2+Math.sin(wa)*reach*.66,reach*.44,0,6.29);ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}
function drawFighter(sx,gy,scale,o){
  /* 側面人物：sx/gy 為地面投影點，o.z 高度、o.sign 朝向、o.walkT 步態 */
  if(o.sprite){const _img=artReady(o.sprite);if(_img){drawSpriteFighter(sx,gy,scale,o,_img);return;}}
  const H=118*scale*(o.boss?1.28:1),zPx=(o.z||0)*.92;
  const feetY=gy-zPx,sign=o.sign||1;
  ctx.save();
  /* 地面陰影標示落點（高度越高影越小越淡） */
  const shS=clamp(1-(o.z||0)/340,.42,1);
  ctx.fillStyle=`rgba(10,12,10,${.36*shS})`;
  ctx.beginPath();ctx.ellipse(sx,gy+4,36*scale*shS,9*scale*shS,0,0,6.29);ctx.fill();
  ctx.translate(sx,feetY);ctx.scale(sign*scale,scale);
  if(o.ghost)ctx.globalAlpha=.45;
  const kneel=o.exhausted?1:0;
  const bodyH=kneel?74:118*(o.boss?1.28:1);
  const bob=o.walkT?Math.abs(Math.sin(o.walkT))*3:Math.sin(G.time*2.4+(o.ph||0))*1.2;
  const lean=o.windup>0?-.16:o.swingT>0?.14:(o.z>10?.08:.03);
  ctx.translate(0,-bob*(kneel?0:1));ctx.rotate(lean*(kneel?0:1));
  const robe=o.flash>0?"#f7efdc":o.robe,trim=o.trim||"#c9b18c";
  /* 腿與步態 */
  ctx.strokeStyle="#2b2f2b";ctx.lineWidth=7;ctx.lineCap="round";
  if(kneel){
    ctx.beginPath();ctx.moveTo(-4,-26);ctx.lineTo(-20,-4);ctx.moveTo(6,-26);ctx.lineTo(16,-3);ctx.stroke();
  }else if(o.z>10){
    ctx.beginPath();ctx.moveTo(-3,-52);ctx.lineTo(-16,-24);ctx.lineTo(-8,-8);
    ctx.moveTo(5,-52);ctx.lineTo(18,-30);ctx.lineTo(26,-14);ctx.stroke();
  }else{
    const sw=o.walkT?Math.sin(o.walkT)*17:5;
    ctx.beginPath();ctx.moveTo(-3,-54);ctx.lineTo(-3+sw,-26);ctx.lineTo(-1+sw*1.25,-2);
    ctx.moveTo(5,-54);ctx.lineTo(5-sw,-26);ctx.lineTo(7-sw*1.25,-2);ctx.stroke();
  }
  /* 長袍下襬（向後飄） */
  const sway=Math.sin(G.time*3.2+(o.ph||0))*3-(o.z>10?7:0);
  ctx.fillStyle=robe;
  ctx.beginPath();
  ctx.moveTo(-13,-bodyH+34);ctx.quadraticCurveTo(2,-bodyH+26,15,-bodyH+36);
  ctx.quadraticCurveTo(19,-60,16,-42);ctx.quadraticCurveTo(2,-35,-9,-41);
  ctx.quadraticCurveTo(-24+sway,-46,-25+sway,-60);
  ctx.quadraticCurveTo(-20,-bodyH+52,-13,-bodyH+34);
  ctx.closePath();ctx.fill();
  ctx.strokeStyle="rgba(0,0,0,.38)";ctx.lineWidth=1.6;ctx.stroke();
  /* 交領、腰帶、袖 */
  ctx.strokeStyle=trim;ctx.lineWidth=2.6;
  ctx.beginPath();ctx.moveTo(-7,-bodyH+36);ctx.lineTo(4,-bodyH+56);ctx.lineTo(13,-bodyH+38);ctx.stroke();
  ctx.fillStyle=trim;ctx.fillRect(-14,-62,29,5);
  /* 頭：側臉、髮髻/斗笠 */
  const hy=-bodyH+16;
  ctx.fillStyle="#e8c39a";ctx.beginPath();ctx.arc(3,hy,12.5,0,6.29);ctx.fill();
  ctx.beginPath();ctx.moveTo(13,hy+1);ctx.lineTo(17,hy+4);ctx.lineTo(12,hy+6);ctx.closePath();ctx.fill();
  ctx.fillStyle="#20241f";ctx.beginPath();ctx.arc(8,hy-2,1.7,0,6.29);ctx.fill();
  if(o.hat){
    ctx.fillStyle="#c9b18c";ctx.beginPath();ctx.ellipse(1,hy-9,24,6,0,0,6.29);ctx.fill();
    ctx.fillStyle="#a98f5f";ctx.beginPath();ctx.ellipse(1,hy-12,12,5,0,Math.PI,0);ctx.fill();
  }else{
    ctx.fillStyle="#1c1c1c";ctx.beginPath();ctx.arc(0,hy-4,12,Math.PI*.85,Math.PI*2.05);ctx.fill();
    ctx.beginPath();ctx.arc(-6,hy-15,5.2,0,6.29);ctx.fill();
    ctx.strokeStyle="#1c1c1c";ctx.lineWidth=2.4;ctx.beginPath();
    ctx.moveTo(-6,hy-15);ctx.quadraticCurveTo(-20,hy-4+sway,-17,hy+18);ctx.stroke();
    ctx.strokeStyle=trim;ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(-11,hy-11);ctx.lineTo(4,hy-17);ctx.stroke();
  }
  /* 手臂與武器：前搖舉至身後、揮擊掃至身前（側面判讀） */
  const def=o.weaponDef;
  if(def){
    const shX=8,shY=-bodyH+44;
    const thrust=["qiang","shuo","cha","jian","gou","zhua"].includes(def.id);
    const overhead=["chui","fu","jian2","tang","ji","yue"].includes(def.id); /* 重兵：高舉砸落 */
    const whip=["bian","liuxing"].includes(def.id);
    const spin=def.special==="orbit"||o.spinning;
    let wa=.62,reach=30+def.range*.30;
    if(o.windup>0){wa=-2.15+Math.sin(G.time*22)*.05;reach*=.92;}
    else if(spin&&o.swingT>0){wa=G.time*17;}
    else if(o.swingT>0){
      const prog=1-o.swingT/.24,step=o.swingStep||0;
      if(thrust){wa=-.10+Math.sin(prog*Math.PI)*.06;reach*=1+Math.sin(prog*Math.PI)*.34;} /* 突刺：直線前送 */
      else if(overhead)wa=-2.35+prog*3.2; /* 砸/劈：自頭頂砸落至地面 */
      else if(whip)wa=-.6+Math.sin(prog*6.28)*.7; /* 軟兵：波浪抽打 */
      else if(step===1)wa=.82-prog*2.72; /* 輕擊第二段：反手回掃 */
      else if(step===2)wa=-2.32+prog*3.3; /* 輕擊第三段：大開大闔 */
      else wa=-1.95+prog*2.75; /* 橫掃弧線 */
      if(def.special==="launch")wa=.85-prog*2.5; /* 挑飛：自下而上 */
    }
    /* 揮擊弧光軌跡：玩家軌跡由武器專屬 VFX 繪製；敵人用鏽紅弧光與玩家區分色系 */
    if(o.swingT>0&&!o.isPlayer){
      ctx.save();ctx.globalAlpha=(o.swingT/.24)*.34;
      ctx.fillStyle=o.swingColor||"#e0654a";
      if(thrust){ctx.strokeStyle=o.swingColor||"#e0654a";ctx.lineWidth=5;ctx.lineCap="round";
        ctx.beginPath();ctx.moveTo(shX,shY);ctx.lineTo(shX+reach+22,shY+4);ctx.stroke();}
      else{ctx.beginPath();ctx.moveTo(shX,shY);
        ctx.arc(shX,shY,reach+16,wa-1.15,wa+.18);
        ctx.closePath();ctx.fill();}
      ctx.restore();
    }
    if(o.windup>0&&(o.windColor==="red"||o.windColor==="gold")){
      const col=o.windColor==="gold"?"255,199,64":"255,74,52";
      ctx.save();ctx.globalAlpha=.55+Math.sin(G.time*20)*.25;
      ctx.strokeStyle=`rgba(${col},.95)`;ctx.lineWidth=5;
      ctx.beginPath();ctx.arc(shX+Math.cos(wa)*reach*.72,shY+Math.sin(wa)*reach*.72,reach*.42,0,6.29);ctx.stroke();
      ctx.restore();
    }
    const hx=shX+Math.cos(wa)*17,hy2=shY+Math.sin(wa)*17;
    ctx.strokeStyle=robe;ctx.lineWidth=8;
    ctx.beginPath();ctx.moveTo(shX,shY);ctx.lineTo(hx,hy2);ctx.stroke();
    ctx.fillStyle="#e8c39a";ctx.beginPath();ctx.arc(hx,hy2,4.4,0,6.29);ctx.fill();
    ctx.save();ctx.translate(hx,hy2);ctx.rotate(wa);
    drawWeaponShape(def,reach);
    ctx.restore();
    /* 蓄力/流派滿溢：武器發光（光暈+刃口光線，強度隨蓄力） */
    if(o.glowAmt>0){
      const tx2=hx+Math.cos(wa)*reach,ty2=hy2+Math.sin(wa)*reach;
      ctx.save();
      const grd=ctx.createRadialGradient(tx2,ty2,2,tx2,ty2,26+o.glowAmt*30);
      grd.addColorStop(0,hexA(o.glowColor||"#ffd76a",.75*o.glowAmt));
      grd.addColorStop(1,hexA(o.glowColor||"#ffd76a",0));
      ctx.fillStyle=grd;ctx.beginPath();ctx.arc(tx2,ty2,26+o.glowAmt*30,0,6.29);ctx.fill();
      ctx.strokeStyle=hexA(o.glowColor||"#ffd76a",.85*o.glowAmt);ctx.lineWidth=2.6;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(hx,hy2);ctx.lineTo(tx2,ty2);ctx.stroke();
      ctx.restore();
    }
    /* 後手 */
    ctx.strokeStyle=robe;ctx.lineWidth=7;
    ctx.beginPath();ctx.moveTo(-4,shY+3);ctx.lineTo(-15,shY+20+sway*.4);ctx.stroke();
  }
  ctx.restore();
}

/* ===== 場景概念圖多層視差：遠景場景圖（視差 .32）+ 地面紋理層（視差 1）+ 前景剪影 ===== */
function sceneKey(){
  if(G.wave>0&&G.wave%3===0)return "arena"; /* 高手戰擂台 */
  return ["bamboo","inn","inn","bamboo","mountain","arena"][G.areaIdx%6];
}
function drawSceneTiled(img,vw,y,h,off,alpha,srcY0,srcY1){
  const sw=img.naturalWidth,sh=img.naturalHeight;
  const sy=srcY0!=null?sh*srcY0:0,sht=srcY1!=null?sh*(srcY1-srcY0):sh;
  const w=h*(sw/sht);if(w<10)return;
  ctx.save();ctx.globalAlpha=alpha;
  let start=-(((off% (w*2))+(w*2))%(w*2));
  for(let x=start-w*2;x<vw+w;x+=w*2){
    ctx.drawImage(img,0,sy,sw,sht,x,y,w,h);
    ctx.save();ctx.translate(x+w*2,0);ctx.scale(-1,1);
    ctx.drawImage(img,0,sy,sw,sht,0,y,w,h);ctx.restore();
  }
  ctx.restore();
}
function drawSceneBackdrop(vw,vh,pal){
  const img=artReady("scene-"+sceneKey());if(!img)return false;
  const horizon=vh*.535,h=vh*.62,y=horizon-h+vh*.035;
  drawSceneTiled(img,vw,y,h,G.cam.x*.32,.97);
  /* 遠景淡化與地平線霧氣，讓腰帶地面可讀 */
  const mist=ctx.createLinearGradient(0,horizon-vh*.2,0,horizon+vh*.05);
  mist.addColorStop(0,"rgba(239,228,203,0)");mist.addColorStop(1,"rgba(239,228,203,.5)");
  ctx.fillStyle=mist;ctx.fillRect(0,horizon-vh*.2,vw,vh*.25);
  if(G.areaIdx===5){ctx.fillStyle="rgba(28,36,56,.42)";ctx.fillRect(0,0,vw,horizon+4);} /* 皇城夜雨夜色 */
  return true;
}
function drawGroundTexture(vw,vh,pal){
  const img=artReady("scene-"+sceneKey());if(!img)return;
  const horizon=vh*.535;
  drawSceneTiled(img,vw,horizon,vh-horizon,G.cam.x,.5,.66,1);
  const shade=ctx.createLinearGradient(0,horizon,0,vh);
  shade.addColorStop(0,"rgba(24,28,24,.18)");shade.addColorStop(1,"rgba(16,20,16,.52)");
  ctx.fillStyle=shade;ctx.fillRect(-30,horizon,vw+60,vh-horizon+30);
}
function render(){
  if(!G)return;
  const vw=innerWidth,vh=innerHeight,p=G.player;
  const pal=AREA_SKY[G.areaIdx%AREA_SKY.length];
  ctx.setTransform(DPR,0,0,DPR,0,0);
  /* 天空水墨漸層 + 日/月 */
  const sky=ctx.createLinearGradient(0,0,0,vh*.62);
  sky.addColorStop(0,pal.sky[0]);sky.addColorStop(.62,pal.sky[1]);sky.addColorStop(1,pal.sky[2]);
  ctx.fillStyle=sky;ctx.fillRect(0,0,vw,vh);
  ctx.fillStyle=G.areaIdx===5?"rgba(240,234,210,.92)":"rgba(247,238,210,.85)";
  ctx.beginPath();ctx.arc(vw*.78-((G.cam.x*.03)%60),vh*.15,vh*.055,0,6.29);ctx.fill();
  const shx=G.shake&&G.shakeOn?rand(-G.shake,G.shake):0;
  const shy=G.shake&&G.shakeOn?rand(-G.shake,G.shake)*.6:0;
  ctx.save();ctx.translate(shx,shy);
  const _sceneOk=drawSceneBackdrop(vw,vh,pal);
  if(!_sceneOk){
  /* 遠山（視差 .16） */
  ctx.fillStyle=pal.far;ctx.globalAlpha=.72;
  const farOff=G.cam.x*.16,baseY=vh*.545;
  ctx.beginPath();ctx.moveTo(-40,baseY);
  for(let i=-1;i<vw/240+2;i++){
    const wx=Math.floor(farOff/240)+i,peak=baseY-vh*(.13+hash1(wx*3.7)*.17);
    const x=i*240-(farOff%240);
    ctx.lineTo(x+90,peak);ctx.lineTo(x+190,baseY-vh*.045);ctx.lineTo(x+240,baseY);
  }
  ctx.lineTo(vw+40,baseY);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
  /* 中景（視差 .45）：依場景主題 */
  drawMidLayer(vw,vh,pal);
  }
  /* 地面腰帶 */
  const horizon=vh*.535,gTop=beltTopS(vh),gBot=beltBotS(vh);
  const gr=ctx.createLinearGradient(0,horizon,0,vh);
  gr.addColorStop(0,pal.ground[0]);gr.addColorStop(1,pal.ground[1]);
  ctx.fillStyle=gr;ctx.fillRect(-30,horizon,vw+60,vh-horizon+30);
  if(_sceneOk)drawGroundTexture(vw,vh,pal);
  ctx.fillStyle="rgba(245,234,208,.10)";
  ctx.fillRect(-30,gTop-6,vw+60,gBot-gTop+14);
  /* 深度腰帶線 */
  for(let i=0;i<=4;i++){
    const y=gTop+(gBot-gTop)*i/4;
    ctx.strokeStyle=i===0||i===4?"rgba(245,234,208,.34)":"rgba(245,234,208,.13)";
    ctx.lineWidth=i===0||i===4?2:1.2;
    ctx.beginPath();ctx.moveTo(-20,y);ctx.lineTo(vw+20,y);ctx.stroke();
  }
  /* 石板/地紋（隨卷軸移動） */
  const step=118,startI=Math.floor((G.cam.x-vw/2)/step);
  for(let i=startI;i<startI+vw/step+2;i++){
    const x=projX(i*step,vw),h=hash1(i*1.31);
    ctx.strokeStyle="rgba(20,24,20,.20)";ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(x+(x-vw/2)*-.045,gTop+4);ctx.lineTo(x,gBot+8);ctx.stroke();
    ctx.fillStyle="rgba(245,234,208,.07)";
    ctx.beginPath();ctx.ellipse(x+40+h*40,gTop+(gBot-gTop)*(.2+h*.62),34+h*26,6+h*5,0,0,6.29);ctx.fill();
  }
  /* 中央土路與草叢 */
  ctx.fillStyle="rgba(230,214,178,.13)";
  ctx.fillRect(-30,gTop+(gBot-gTop)*.30,vw+60,(gBot-gTop)*.42);
  ctx.strokeStyle="rgba(30,42,30,.5)";ctx.lineWidth=2;ctx.lineCap="round";
  for(let i=startI;i<startI+vw/step+2;i++){
    const gx=projX(i*step+hash1(i*5.3)*90,vw),gy=gTop+(gBot-gTop)*(.12+hash1(i*9.1)*.8);
    if(hash1(i*3.9)<.35)continue;
    ctx.beginPath();
    for(let b=-2;b<=2;b++){ctx.moveTo(gx+b*4,gy);ctx.quadraticCurveTo(gx+b*6,gy-9,gx+b*8,gy-15-Math.abs(b)*2);}
    ctx.stroke();
  }
  /* 段落邊界與關門 */
  if(G.locked){drawBoundPost(projX(G.segLeft,vw),gTop,gBot,pal);drawBoundPost(projX(G.segRight,vw),gTop,gBot,pal);}
  drawGate(vw,vh,pal);
  /* 秘境石碑 */
  G.shrines.forEach(sh=>{if(sh.done)return;
    const x=projX(sh.x,vw),y=projY(sh.y,vh),sc=projScale(sh.y);
    if(x<-90||x>vw+90)return;
    const pulse=.6+Math.sin(G.time*3)*.25;
    ctx.fillStyle=`rgba(232,207,150,${.13*pulse})`;
    ctx.beginPath();ctx.ellipse(x,y,86*sc,26*sc,0,0,6.29);ctx.fill();
    ctx.fillStyle="#4c4a42";ctx.fillRect(x-17*sc,y-66*sc,34*sc,66*sc);
    ctx.strokeStyle="#e8cf96";ctx.lineWidth=1.6;ctx.strokeRect(x-17*sc,y-66*sc,34*sc,66*sc);
    ctx.fillStyle="#f5ead0";ctx.textAlign="center";
    ctx.font=`700 ${19*sc}px 'Noto Serif TC'`;ctx.fillText("秘",x,y-38*sc);
    ctx.font=`${12*sc}px 'Noto Serif TC'`;
    ctx.fillText(sh.kind==="xinfa"?"心法石碑":sh.kind==="qishu"?"奇術石碑":"兵器塚",x,y+18*sc);
    if(sh.channel>0){ctx.strokeStyle="#e8cf96";ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(x,y-84*sc,13,-Math.PI/2,-Math.PI/2+sh.channel/2*6.29);ctx.stroke();}
  });
  /* 寶箱 */
  (G.chests||[]).forEach(c=>{
    const x=projX(c.x,vw),y=projY(c.y,vh),sc=projScale(c.y);
    if(x<-90||x>vw+90)return;
    if(!c.opened){ctx.fillStyle=`rgba(232,207,150,${.16+Math.sin(G.time*4)*.06})`;
      ctx.beginPath();ctx.ellipse(x,y,58*sc,18*sc,0,0,6.29);ctx.fill();}
    ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);
    ctx.fillStyle="#5e4028";ctx.fillRect(-27,-24,54,24);
    ctx.fillStyle=c.opened?"#7a5636":"#8a683c";
    ctx.beginPath();ctx.moveTo(-27,-24);ctx.quadraticCurveTo(0,c.opened?-52:-38,27,-24);ctx.closePath();ctx.fill();
    ctx.strokeStyle="#e0b95c";ctx.lineWidth=2.4;ctx.strokeRect(-27,-24,54,24);
    ctx.fillStyle="#e0b95c";ctx.fillRect(-5,-27,10,13);
    ctx.restore();
    if(!c.opened){ctx.fillStyle="#f5ead0";ctx.font="700 13px 'Noto Serif TC'";ctx.textAlign="center";
      ctx.fillText("寶箱",x,y-52*sc+Math.sin(G.time*4)*3);}
  });
  /* 區域（毒霧/羅漢陣）腰帶橢圓：殘留氣場，雙環反向旋轉+上升光塵 */
  G.zones.forEach(z=>{
    const x=projX(z.x,vw),y=projY(z.y,vh);
    const col=z.kind==="poison"?"#6fae8e":"#e8cf96";
    ctx.fillStyle=z.kind==="poison"?"rgba(90,160,110,.26)":"rgba(232,207,150,.18)";
    ctx.beginPath();ctx.ellipse(x,y,z.r,z.r*.30,0,0,6.29);ctx.fill();
    ctx.strokeStyle=col;ctx.lineWidth=2.4;ctx.setLineDash([13,9]);ctx.lineDashOffset=G.time*34;
    ctx.beginPath();ctx.ellipse(x,y,z.r,z.r*.30,0,0,6.29);ctx.stroke();
    ctx.lineDashOffset=-G.time*22;ctx.lineWidth=1.8;ctx.globalAlpha=.75;
    ctx.beginPath();ctx.ellipse(x,y,z.r*.74,z.r*.22,0,0,6.29);ctx.stroke();
    ctx.setLineDash([]);ctx.globalAlpha=1;
    if(VFX_Q>=1)for(let i=0;i<7;i++){const a=i*2.4+G.time*.7,
      mx=x+Math.cos(a)*z.r*.72,my=y+Math.sin(a)*z.r*.2-((G.time*26+i*31)%64);
      ctx.fillStyle=hexA(col,.55);ctx.beginPath();ctx.arc(mx,my,2.6,0,6.29);ctx.fill();}
    ctx.fillStyle="rgba(245,234,208,.85)";ctx.font="26px 'Ma Shan Zheng'";ctx.textAlign="center";
    ctx.fillText(z.kind==="poison"?"毒":"陣",x,y+9);
  });
  /* 掉落 */
  G.drops.forEach(d=>{
    const x=projX(d.x,vw),y=projY(d.y,vh),sc=projScale(d.y);
    if(x<-60||x>vw+60)return;
    const bobY=Math.sin(G.time*4+d.x)*4;
    ctx.save();ctx.translate(x,y+bobY-16*sc);ctx.scale(sc,sc);
    ctx.fillStyle="rgba(0,0,0,.3)";ctx.beginPath();ctx.ellipse(0,18,15,5,0,0,6.29);ctx.fill();
    if(d.kind==="weapon"){
      const def=WBY[d.data.wid],wimg=artReady("weapon-"+def.id);
      ctx.fillStyle="#efe4cb";ctx.fillRect(-19,-17,38,34);
      if(wimg)ctx.drawImage(wimg,-19,-17,38,34);
      ctx.strokeStyle=["#9aa4ac","#5da87e","#5b84c9","#a86fd0","#e0654a"][d.data.rarity];ctx.lineWidth=2.6;
      ctx.strokeRect(-19,-17,38,34);
      ctx.fillStyle="#f5ead0";ctx.font="700 12px 'Noto Serif TC'";ctx.textAlign="center";
      ctx.strokeStyle="rgba(0,0,0,.7)";ctx.lineWidth=3;
      ctx.strokeText(def.name,0,30);ctx.fillText(def.name,0,30);
    }else if(d.kind==="gem"){
      const gimg=artReady("gem-"+(d.data&&d.data.kind?d.data.kind:"martial"));
      ctx.fillStyle="rgba(239,228,203,.92)";ctx.beginPath();ctx.arc(0,0,17,0,6.29);ctx.fill();
      ctx.strokeStyle="#a87c2f";ctx.lineWidth=2.2;ctx.stroke();
      if(gimg)ctx.drawImage(gimg,-14,-14,28,28);
    }else if(d.kind==="potion"){
      ctx.fillStyle="#2e6e4e";ctx.beginPath();ctx.arc(0,0,13,0,6.29);ctx.fill();
      ctx.fillStyle="#eaf5ec";ctx.font="15px 'Ma Shan Zheng'";ctx.textAlign="center";ctx.fillText("藥",0,5);
    }else{
      ctx.fillStyle="#a87c2f";ctx.beginPath();ctx.arc(0,0,13,0,6.29);ctx.fill();
      ctx.fillStyle="#fff4d6";ctx.font="15px 'Ma Shan Zheng'";ctx.textAlign="center";ctx.fillText("裝",0,5);
    }
    ctx.restore();
  });
  /* 地面特效（震地環/波紋/裂紋）在判定帶之下，永不遮蔽判讀 */
  drawFxGround(vw,vh);
  /* 敵人前搖判定帶：紅光可卸、金光只能閃 */
  G.enemies.forEach(e=>{
    if(e.windup<=0)return;
    const ranged=ENEMY_TYPES[e.type]&&ENEMY_TYPES[e.type].ranged;
    const col=e.windColor==="gold"?"255,199,64":e.windColor==="red"?"255,74,52":"245,234,208";
    const ex=projX(e.x,vw),ey=projY(e.y,vh),sg=e.windSign||e.faceSign||1;
    ctx.fillStyle=`rgba(${col},${.16+Math.sin(G.time*18)*.06})`;
    ctx.strokeStyle=`rgba(${col},.92)`;ctx.lineWidth=2.8;
    if(ranged){
      const py2=projY(p.y,vh);
      ctx.beginPath();ctx.moveTo(ex,ey-52*projScale(e.y));
      ctx.lineTo(projX(p.x,vw),py2-52*projScale(p.y));ctx.stroke();
      ctx.fillRect(Math.min(ex,projX(p.x,vw)),Math.min(ey,py2)-4,Math.abs(p.x-e.x),8);
    }else{
      const reach=e.range+54,depthHalf=e.boss?58:46;
      const x2=ex+sg*reach,yTop=projY(beltY(e.y-depthHalf),vh),yBot=projY(beltY(e.y+depthHalf),vh);
      ctx.beginPath();
      ctx.moveTo(ex,yTop);ctx.lineTo(x2,yTop+(yBot-yTop)*.16);
      ctx.lineTo(x2,yBot-(yBot-yTop)*.16);ctx.lineTo(ex,yBot);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
  });
  /* 實體依深度排序 */
  const entities=[];
  G.decoys.forEach(d=>entities.push({y:d.y,kind:"decoy",d}));
  G.enemies.forEach(e=>entities.push({y:e.y,kind:"enemy",e}));
  entities.push({y:p.y,kind:"player"});
  entities.sort((a,b)=>a.y-b.y).forEach(en=>{
    if(en.kind==="decoy"){
      drawFighter(projX(en.d.x,vw),projY(en.d.y,vh),projScale(en.d.y),
        {sprite:"sect-tang",robe:"#2c3550",trim:"#b9c6e4",sign:p.faceSign,weaponDef:WBY.zhua,ghost:true,z:0});
      ctx.fillStyle="#b9c6e4";ctx.font="12px 'Noto Serif TC'";ctx.textAlign="center";
      ctx.fillText("影分身",projX(en.d.x,vw),projY(en.d.y,vh)-128*projScale(en.d.y));
    }
    else if(en.kind==="enemy")drawEnemy(en.e,vw,vh);
    else drawPlayer(vw,vh);
  });
  /* 空中特效（軌跡/書法字/拉扯線）：透明度受限，敵人輪廓與前搖圖示已先繪製 */
  drawFxAir(vw,vh);
  /* 投射物 */
  G.projs.forEach(pr=>{
    const x=projX(pr.x,vw),y=projY(pr.y,vh)-(pr.z||46)*.92;
    ctx.save();ctx.translate(x,y);ctx.scale(pr.vx<0?-1:1,1);
    if(pr.kind==="swordqi"){ /* 劍氣/飛花/風刃：月牙刃光＋武學色拖尾 */
      const pc=pr.fxC||"#7fd8c8",pc2=pr.fxC2||"#a8d8c8";
      ctx.strokeStyle=hexA(pc,.34);ctx.lineWidth=15;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(-52,0);ctx.lineTo(-8,0);ctx.stroke();
      ctx.strokeStyle=hexA(pc2,.6);ctx.lineWidth=10;
      ctx.beginPath();ctx.arc(-4,0,19,-1.05,1.05);ctx.stroke();
      ctx.strokeStyle="#f2fbf8";ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(0,0,19,-1.15,1.15);ctx.stroke();
      if(pr.fxMotif==="petal"||pr.fxMotif==="umbrella"){ /* 飛花彈道：瓣形 */
        ctx.fillStyle=hexA(pc,.9);ctx.beginPath();ctx.ellipse(2,0,11,5.5,0,0,6.29);ctx.fill();}
      if(pr.fxMotif==="bolt"){ /* 雷槍彈道：電弧尾 */
        ctx.strokeStyle=hexA(pc,.9);ctx.lineWidth=2;ctx.beginPath();
        ctx.moveTo(-46,0);ctx.lineTo(-34,-6);ctx.lineTo(-24,5);ctx.lineTo(-12,-4);ctx.stroke();}
    }else if(pr.kind==="palm"){
      ctx.strokeStyle="rgba(227,230,196,.75)";ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(0,0,26,G.time*6,G.time*6+4.6);ctx.stroke();
      ctx.fillStyle="rgba(227,230,196,.5)";ctx.beginPath();ctx.arc(0,0,23,0,6.29);ctx.fill();
      ctx.fillStyle="#55603a";ctx.font="22px 'Ma Shan Zheng'";ctx.textAlign="center";ctx.fillText("龍",0,8);
    }else if(pr.kind==="poison"){
      ctx.fillStyle="rgba(111,174,142,.34)";ctx.beginPath();ctx.arc(-12,2,10,0,6.29);ctx.fill();
      ctx.fillStyle="#6fae8e";ctx.beginPath();ctx.arc(0,0,8,0,6.29);ctx.fill();
      ctx.strokeStyle="rgba(159,216,174,.85)";ctx.lineWidth=1.8;
      ctx.beginPath();ctx.arc(-5,-6,4.4,0,6.29);ctx.stroke();
      ctx.beginPath();ctx.arc(4,6,3.4,0,6.29);ctx.stroke();
    }else{
      if(pr.color==="red"||pr.color==="gold"){ /* 敵人紅/金暗器：光暈標示判讀色 */
        ctx.fillStyle=pr.color==="gold"?"rgba(255,199,64,.4)":"rgba(255,74,52,.4)";
        ctx.beginPath();ctx.arc(8,0,13,0,6.29);ctx.fill();}
      ctx.strokeStyle=pr.friendly?(pr.fxC||"#e8e2d2"):"#d8c9a8";ctx.lineWidth=2.6;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(11,0);ctx.stroke();
      ctx.fillStyle=pr.color==="gold"?"#ffc740":pr.color==="red"?"#ff4a34":(pr.fxC2||"#cfd6da");
      ctx.beginPath();ctx.moveTo(11,-3.6);ctx.lineTo(19,0);ctx.lineTo(11,3.6);ctx.closePath();ctx.fill();
    }
    ctx.restore();
  });
  /* 粒子（材質畫法：火花拉線、塵土/血霧柔邊擴散、墨滴、碎屑旋轉、落葉飄搖）
     可見度：範例是黑底加色混合，本作是亮色場景——淡色粒子直接畫必然被背景吃掉。
     改走暗色光暈底＋飽和芯＋白熱點，壽命前段保持不透明，亮底上也跳得出來。 */
  G.particles.forEach(o=>{
    const x=projX(o.x,vw),gy=projY(o.y,vh);
    const life=clamp(o.t/o.max,0,1);
    ctx.globalAlpha=Math.min(1,life*2.2);
    if(o.sword){
      const y=gy-(o.z||230)*.92;
      ctx.strokeStyle=o.color;ctx.lineWidth=3;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(x,y-42);ctx.lineTo(x,y+8);ctx.stroke();
      ctx.strokeStyle="rgba(127,216,200,.5)";ctx.lineWidth=7;
      ctx.beginPath();ctx.moveTo(x,y-30);ctx.lineTo(x,y+2);ctx.stroke();
      ctx.fillStyle=o.color;ctx.beginPath();ctx.moveTo(x-4,y+6);ctx.lineTo(x+4,y+6);ctx.lineTo(x,y+17);ctx.closePath();ctx.fill();
    }else if(o.ghost){
      drawFighter(x,gy,projScale(o.y),{sprite:"sect-"+G.sect.id,robe:o.color,trim:"#cfe3d8",sign:o.sign||p.faceSign,
        weaponDef:(o.wid&&WBY[o.wid])||curWeapon().def,ghost:true,z:o.z||0});
    }else{
      const y=gy-(o.z||40)*.92,al=ctx.globalAlpha;
      /* 暗色光暈底：亮色背景上的對比錨點（墨粒子本身已深，跳過） */
      if(o.kind!=="ink"&&o.kind!=="dust"){
        ctx.globalAlpha=al*.24;ctx.fillStyle="#141a16";
        ctx.beginPath();ctx.arc(x,y,o.r*1.8,0,6.29);ctx.fill();
        ctx.globalAlpha=al;}
      if(o.kind==="spark"||o.kind==="ember"){
        ctx.lineCap="round";
        ctx.strokeStyle="#141a16";ctx.globalAlpha=al*.5;ctx.lineWidth=o.r*2.6;
        ctx.beginPath();ctx.moveTo(x-(o.vx||0)*.06,y+(o.vz||0)*.06);ctx.lineTo(x,y);ctx.stroke();
        ctx.globalAlpha=al;ctx.strokeStyle=o.color;ctx.lineWidth=o.r*1.7;
        ctx.beginPath();ctx.moveTo(x-(o.vx||0)*.06,y+(o.vz||0)*.06);ctx.lineTo(x,y);ctx.stroke();
        ctx.strokeStyle="#fffaf0";ctx.lineWidth=Math.max(1.2,o.r*.62);
        ctx.beginPath();ctx.moveTo(x-(o.vx||0)*.028,y+(o.vz||0)*.028);ctx.lineTo(x,y);ctx.stroke();
        ctx.fillStyle="#fffaf0";ctx.beginPath();ctx.arc(x,y,o.r*.66,0,6.29);ctx.fill();
      }else if(o.kind==="dust"||o.kind==="mist"){
        ctx.globalAlpha=Math.min(1,life*1.6)*.55;ctx.fillStyle=o.color;
        ctx.beginPath();ctx.ellipse(x,y,o.r,o.r*.62,0,0,6.29);ctx.fill();
        ctx.globalAlpha=Math.min(1,life*1.6)*.5;ctx.strokeStyle=o.color;ctx.lineWidth=2;
        ctx.beginPath();ctx.ellipse(x,y,o.r*.78,o.r*.48,0,0,6.29);ctx.stroke();
      }else if(o.kind==="ink"){
        ctx.fillStyle=o.color;
        ctx.beginPath();ctx.ellipse(x,y,o.r*.8,o.r*1.25,0,0,6.29);ctx.fill();
        ctx.globalAlpha=al*.5;ctx.fillStyle="#fffaf0";
        ctx.beginPath();ctx.ellipse(x-o.r*.24,y-o.r*.4,o.r*.2,o.r*.34,0,0,6.29);ctx.fill();
      }else if(o.kind==="chip"||o.kind==="frost"){
        ctx.save();ctx.translate(x,y);ctx.rotate(o.rot||0);ctx.fillStyle=o.color;
        ctx.strokeStyle="rgba(20,26,22,.65)";ctx.lineWidth=1.4;
        if(o.kind==="frost"){ctx.beginPath();ctx.moveTo(0,-o.r*1.7);ctx.lineTo(o.r,0);
          ctx.lineTo(0,o.r*1.7);ctx.lineTo(-o.r,0);ctx.closePath();ctx.fill();ctx.stroke();}
        else{ctx.fillRect(-o.r,-o.r*.55,o.r*2,o.r*1.1);
          ctx.strokeRect(-o.r,-o.r*.55,o.r*2,o.r*1.1);}
        ctx.restore();
      }else if(o.kind==="leaf"||o.kind==="petal"){
        ctx.save();ctx.translate(x,y);ctx.rotate((o.rot||0)+Math.sin(G.time*6+(o.seed||0))*.7);
        ctx.fillStyle=o.color;ctx.strokeStyle="rgba(20,26,22,.55)";ctx.lineWidth=1.3;
        ctx.beginPath();
        ctx.ellipse(0,0,o.r*1.5,o.r*.62,0,0,6.29);ctx.fill();ctx.stroke();
        ctx.strokeStyle="rgba(255,250,240,.8)";ctx.lineWidth=1.1;
        ctx.beginPath();ctx.moveTo(-o.r*1.25,0);ctx.lineTo(o.r*1.25,0);ctx.stroke();
        ctx.restore();
      }else{
        ctx.fillStyle=o.color;ctx.beginPath();ctx.arc(x,y,o.r,0,6.29);ctx.fill();
        ctx.globalAlpha=al*.85;ctx.fillStyle="#fffaf0";ctx.beginPath();ctx.arc(x,y,o.r*.3,0,6.29);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
  });
  /* 飄字 */
  ctx.textAlign="center";
  G.floaters.forEach(o=>{
    const x=projX(o.x,vw),y=projY(o.y,vh)-(o.h||96);
    ctx.globalAlpha=clamp(o.t,0,1);
    ctx.font=`900 ${o.size}px 'Noto Serif TC'`;
    ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineWidth=3;
    ctx.strokeText(o.txt,x,y);ctx.fillStyle=o.color;ctx.fillText(o.txt,x,y);
    ctx.globalAlpha=1;
  });
  drawFxScreen(vw,vh);
  /* 前景剪影（視差 1.18，僅兩側不遮戰鬥） */
  drawForeground(vw,vh,pal);
  ctx.restore();
  /* 前進邊緣箭頭 */
  if(G.waveState==="advance"){
    const gx=projX(G.gateX,vw);
    if(gx>vw-70){
      const bob=Math.sin(G.time*5)*7;
      ctx.fillStyle="rgba(24,28,24,.82)";
      ctx.beginPath();ctx.roundRect(vw-118, vh*.40, 96, 46, 10);ctx.fill();
      ctx.fillStyle="#ffd76a";ctx.font="900 21px 'Noto Serif TC'";ctx.textAlign="center";
      ctx.fillText("前進 ➜",vw-70+bob*.4,vh*.40+30);
    }
  }
  /* 暗角與受傷閃爍 */
  const grad=ctx.createRadialGradient(vw/2,vh/2,Math.min(vw,vh)*.42,vw/2,vh/2,Math.max(vw,vh)*.78);
  grad.addColorStop(0,"rgba(0,0,0,0)");grad.addColorStop(1,"rgba(8,10,8,.46)");
  ctx.fillStyle=grad;ctx.fillRect(0,0,vw,vh);
  if(p.hurtT>0){ctx.fillStyle=`rgba(179,57,43,${p.hurtT*.55})`;ctx.fillRect(0,0,vw,vh);}
  if(p.hp<maxHp()*.28&&!p.dead){ctx.fillStyle=`rgba(120,20,14,${.12+Math.sin(G.time*5)*.05})`;ctx.fillRect(0,0,vw,vh);}
}
function drawBoundPost(x,gTop,gBot,pal){
  if(x<-40)return;
  ctx.strokeStyle="rgba(20,24,20,.55)";ctx.lineWidth=3;ctx.setLineDash([7,7]);
  ctx.beginPath();ctx.moveTo(x,gTop-70);ctx.lineTo(x,gBot+10);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle=pal.mid;ctx.fillRect(x-4,gTop-96,8,96);
  ctx.fillStyle="#b3392b";ctx.beginPath();
  ctx.moveTo(x+4,gTop-96);ctx.lineTo(x+34,gTop-86);ctx.lineTo(x+4,gTop-76);ctx.closePath();ctx.fill();
}
function drawGate(vw,vh,pal){
  const x=projX(G.gateX,vw);if(x<-160||x>vw+160)return;
  const gTop=beltTopS(vh),gBot=beltBotS(vh),open=G.waveState==="advance";
  ctx.fillStyle=pal.mid;
  ctx.fillRect(x-58,gTop-128,13,gBot-gTop+128);
  ctx.fillRect(x+45,gTop-128,13,gBot-gTop+128);
  ctx.fillRect(x-78,gTop-148,156,15);
  ctx.fillRect(x-64,gTop-118,128,10);
  ctx.fillStyle=open?"#b3392b":"rgba(60,64,60,.9)";
  ctx.fillRect(x-30,gTop-112,60,34);
  ctx.fillStyle="#f5ead0";ctx.font="700 19px 'Ma Shan Zheng'";ctx.textAlign="center";
  ctx.fillText(open?"前進":"關門",x,gTop-88);
  if(open){
    const bob=Math.sin(G.time*5)*8;
    ctx.fillStyle="#ffd76a";ctx.font="900 34px 'Noto Serif TC'";
    ctx.fillText("➜",x-6+bob,gTop-162);
    ctx.fillStyle="rgba(255,215,106,.20)";
    ctx.beginPath();ctx.ellipse(x,(gTop+gBot)/2,64,(gBot-gTop)/2,0,0,6.29);ctx.fill();
  }
}
function drawMidLayer(vw,vh,pal){
  const off=G.cam.x*.45,base=vh*.555,theme=G.areaIdx%6;
  ctx.fillStyle=pal.mid;
  const step=theme===0||theme===3?168:210;
  const startI=Math.floor(off/step);
  for(let i=startI;i<startI+vw/step+2;i++){
    const x=i*step-off,h=hash1(i*2.17+theme*9);
    if(theme===0||theme===3){ /* 竹林 */
      for(let k=0;k<3;k++){
        const bx=x+k*34+h*26,sway=Math.sin(G.time*1.3+i+k)*3;
        ctx.strokeStyle=pal.mid;ctx.globalAlpha=.52+hash1(i+k)*.3;ctx.lineWidth=5;ctx.lineCap="round";
        ctx.beginPath();ctx.moveTo(bx,base+6);
        ctx.quadraticCurveTo(bx+sway,base-vh*.22,bx+sway*1.8,base-vh*(.34+h*.1));ctx.stroke();
        ctx.strokeStyle=pal.accent;ctx.lineWidth=2;ctx.globalAlpha=.5;
        for(let j=0;j<2;j++){const ly=base-vh*(.22+j*.1+h*.05);
          ctx.beginPath();ctx.moveTo(bx+sway,ly);
          ctx.quadraticCurveTo(bx+24,ly-9,bx+40,ly+3);ctx.stroke();
          ctx.beginPath();ctx.moveTo(bx+sway,ly-6);
          ctx.quadraticCurveTo(bx-22,ly-14,bx-36,ly-2);ctx.stroke();}
        ctx.globalAlpha=1;
      }
    }else if(theme===4){ /* 山道松岩 */
      ctx.beginPath();ctx.moveTo(x-30,base+8);ctx.lineTo(x+20,base-vh*(.16+h*.14));
      ctx.lineTo(x+86,base-vh*.08);ctx.lineTo(x+120,base+8);ctx.closePath();ctx.fill();
      ctx.strokeStyle=pal.mid;ctx.lineWidth=6;
      ctx.beginPath();ctx.moveTo(x+96,base);ctx.quadraticCurveTo(x+88,base-vh*.16,x+104,base-vh*.24);ctx.stroke();
      ctx.fillStyle=pal.accent;ctx.globalAlpha=.8;
      ctx.beginPath();ctx.ellipse(x+104,base-vh*.27,52,15,-.15,0,6.29);ctx.fill();
      ctx.beginPath();ctx.ellipse(x+82,base-vh*.21,38,12,.1,0,6.29);ctx.fill();
      ctx.globalAlpha=1;ctx.fillStyle=pal.mid;
    }else{ /* 客棧街/寨牆/皇城屋簷 */
      const w=step-16,hh=vh*(.17+h*.09);
      ctx.fillRect(x+4,base-hh,w,hh+8);
      ctx.beginPath();ctx.moveTo(x-8,base-hh);ctx.lineTo(x+w/2,base-hh-vh*.075);
      ctx.lineTo(x+w+12,base-hh);ctx.closePath();ctx.fill();
      ctx.fillStyle=theme===5?"rgba(255,205,120,.92)":"rgba(255,226,160,.75)";
      for(let wy=0;wy<2;wy++)for(let wx=0;wx<3;wx++)
        if(hash1(i*7+wx*3+wy)>.38)ctx.fillRect(x+24+wx*(w/3.4),base-hh+20+wy*38,17,23);
      /* 燈籠與招牌 */
      ctx.strokeStyle=pal.mid;ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(x+w-12,base-hh+6);ctx.lineTo(x+w-12,base-hh+30);ctx.stroke();
      ctx.fillStyle="#b3392b";ctx.beginPath();ctx.ellipse(x+w-12,base-hh+42,11,14,0,0,6.29);ctx.fill();
      ctx.fillStyle="#f5ead0";ctx.font="12px 'Ma Shan Zheng'";ctx.textAlign="center";
      ctx.fillText(theme===1?"寨":theme===2?"棧":"樓",x+w-12,base-hh+47);
      ctx.fillStyle=pal.mid;
    }
  }
  /* Boss 擂台旗幟 */
  if(G.wave>0&&G.wave%3===0&&G.locked){
    [G.segLeft+70,G.segRight-70].forEach(wx=>{
      const x=projX(wx,vw);if(x<-80||x>vw+80)return;
      ctx.fillStyle=pal.mid;ctx.fillRect(x-3,base-vh*.30,6,vh*.30);
      ctx.fillStyle="#8c2a20";ctx.fillRect(x+3,base-vh*.30,44,vh*.17);
      ctx.fillStyle="#f5ead0";ctx.font="700 22px 'Ma Shan Zheng'";ctx.textAlign="center";
      ctx.fillText("擂",x+25,base-vh*.30+34);
    });
  }
  if(theme===5){ /* 皇城夜雨 */
    ctx.strokeStyle="rgba(200,216,238,.4)";ctx.lineWidth=1.4;
    ctx.beginPath();
    for(let i=0;i<70;i++){
      const rx=(hash1(i*3.3)*vw+G.time*260)%vw,ry=(hash1(i*7.1)*vh+G.time*620)%vh;
      ctx.moveTo(rx,ry);ctx.lineTo(rx-7,ry+17);
    }
    ctx.stroke();
  }
}
function drawForeground(vw,vh,pal){
  /* 前景落葉（視差 1.3，確定性飄落，不遮戰鬥判讀） */
  if(VFX_Q>=1){ctx.save();
    for(let i=0;i<16;i++){
      const seed=hash1(i*7.7),sp=.5+seed*.8;
      const lx=((seed*1400+G.time*36*sp-G.cam.x*1.3)%(vw+80)+(vw+80))%(vw+80)-40;
      const ly=((hash1(i*3.1)*vh+G.time*44*sp)%(vh+40))-20;
      ctx.save();ctx.translate(lx,ly);ctx.rotate(G.time*sp*2+i);
      ctx.globalAlpha=.5;ctx.fillStyle=i%4===0?"rgba(179,57,43,.75)":"rgba(90,120,70,.8)";
      ctx.beginPath();ctx.ellipse(0,0,6,2.8,0,0,6.29);ctx.fill();ctx.restore();
    }
    ctx.restore();}
  const off=G.cam.x*1.18;
  ctx.fillStyle="rgba(18,22,18,.5)";
  for(let i=Math.floor(off/520);i<off/520+vw/520+2;i++){
    const x=i*520-off;if(x>vw*.14&&x<vw*.86)continue;
    for(let k=0;k<3;k++){
      const bx=x+k*17,sway=Math.sin(G.time*1.6+i+k)*4;
      ctx.strokeStyle="rgba(18,22,18,.42)";ctx.lineWidth=7;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(bx,vh+8);
      ctx.quadraticCurveTo(bx+sway,vh*.84,bx+sway*1.7,vh*(.72+hash1(i+k)*.08));ctx.stroke();
    }
  }
}
function drawEnemy(e,vw,vh){
  const x=projX(e.x,vw),gy=projY(e.y,vh),sc=projScale(e.y);
  if(x<-150||x>vw+150)return;
  if(e.elite&&!e.boss){
    ctx.strokeStyle=e.affix==="毒霧"?"rgba(111,174,142,.85)":"rgba(232,207,150,.9)";
    ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(x,gy+4,44*sc,11*sc,0,0,6.29);ctx.stroke();
  }
  if(e.exhausted>0){
    ctx.fillStyle="rgba(255,215,106,.22)";ctx.beginPath();ctx.ellipse(x,gy-30*sc,54*sc,40*sc,0,0,6.29);ctx.fill();
  }
  drawFighter(x,gy,sc,{sprite:"enemy-"+(e.boss?"boss":e.type),elite:e.elite,robe:e.robe,trim:"#c9b18c",sign:e.faceSign||1,weaponDef:WBY[e.weapon],
    swingT:e.swingT||0,swingStep:e.swingStep||0,windup:e.windup,windColor:e.windColor,walkT:e.walkT,z:e.z,flash:e.flash,
    hat:e.type==="archer"||e.type==="bandit",ph:e.x*.01,boss:e.boss,exhausted:e.exhausted>0,
    swingColor:"#e0654a",spinning:e.boss&&e.swingT>0,
    glowColor:e.windColor==="gold"?"#ffc740":"#ff4a34",glowAmt:e.windup>0?.85:0});
  drawStatusFx(e,x,gy,sc);
  const H=142*sc*(e.boss?1.34:e.elite?1.13:1),topY=gy-(e.z||0)*.92-H-20;
  const w=e.boss?96:52,bx=x-w/2;
  ctx.fillStyle="#f5ead0";ctx.font="700 11.5px 'Noto Serif TC'";ctx.textAlign="center";
  const label=(e.elite&&!e.boss?e.affix+" · ":"")+e.name;
  ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineWidth=3;ctx.strokeText(label,x,topY-6);
  ctx.fillText(label,x,topY-6);
  ctx.fillStyle="rgba(0,0,0,.58)";ctx.fillRect(bx,topY,w,6);
  ctx.fillStyle=e.boss?"#b3392b":e.elite?"#e0b95c":"#c94a38";
  ctx.fillRect(bx,topY,w*clamp(e.hp/e.maxHp,0,1),6);
  ctx.fillStyle="rgba(0,0,0,.58)";ctx.fillRect(bx,topY+7,w,4);
  ctx.fillStyle=e.exhausted>0?"#ff7a5c":"#ecd28a";
  ctx.fillRect(bx,topY+7,w*clamp(e.posture/e.maxPosture,0,1),4);
  if(e.exhausted>0){ /* 架勢條碎裂 */
    ctx.strokeStyle="rgba(20,24,20,.9)";ctx.lineWidth=1.6;
    for(let i=0;i<5;i++){const cx=bx+w*(i+.5)/5;
      ctx.beginPath();ctx.moveTo(cx-4,topY+6);ctx.lineTo(cx+2,topY+9);ctx.lineTo(cx-2,topY+12);ctx.stroke();}}
  const status=e.exhausted>0?"氣竭 · F 處決":e.stun>0?"暈":e.root>0?"纏":e.poison>0?"毒":e.mark>0?"印":"";
  if(status){ctx.fillStyle=e.exhausted>0?"#ffd76a":"#a8d8c8";ctx.font="900 14px 'Noto Serif TC'";
    ctx.strokeText(status,x,topY-22);ctx.fillText(status,x,topY-22);}
  if(e.windup>0&&(e.windColor==="red"||e.windColor==="gold")){
    ctx.fillStyle=e.windColor==="gold"?"#ffd76a":"#ff6a52";
    ctx.font="900 25px 'Noto Serif TC'";
    ctx.strokeStyle="rgba(0,0,0,.7)";ctx.lineWidth=4;
    const t=e.windColor==="gold"?"金":"紅";
    ctx.strokeText(t,x,topY-34+Math.sin(G.time*16)*2);ctx.fillText(t,x,topY-34+Math.sin(G.time*16)*2);
  }
}
function drawPlayer(vw,vh){
  const p=G.player,def=curWeapon().def;
  const x=projX(p.x,vw),gy=projY(p.y,vh),sc=projScale(p.y);
  const chargeT0=G.heavyCharge?G.heavyCharge.t/.9:G.charge?G.charge.t/1.15:0;
  /* 流派滿溢/血氣/醉步氣焰（周身氣焰顏色依勁路與狀態變化） */
  const auraCol=G.flowFull>0?PATHS[G.flowPath].color:G.buffs.rage>0?"#c94a38":
    G.buffs.stance>0?"#a8d8c8":null;
  if(auraCol&&VFX_Q>=1){
    ctx.save();
    for(let i=0;i<3;i++){const fh=(64+Math.sin(G.time*11+i*2.1)*13)*sc;
      ctx.fillStyle=hexA(auraCol,.20-i*.05);
      ctx.beginPath();ctx.moveTo(x-(34-i*8)*sc,gy-p.z*.92);
      ctx.quadraticCurveTo(x,gy-p.z*.92-fh*1.7,x+(34-i*8)*sc,gy-p.z*.92);
      ctx.closePath();ctx.fill();}
    ctx.strokeStyle=hexA(auraCol,.8);ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,gy+4,(50+Math.sin(G.time*7)*5)*sc,13*sc,0,0,6.29);ctx.stroke();
    ctx.restore();
  }
  if(G.buffs.stealth>0)ctx.globalAlpha=.55;
  if(p.invuln>0&&Math.floor(G.time*18)%2===0)ctx.globalAlpha*=.6;
  drawFighter(x,gy,sc,{sprite:"sect-"+G.sect.id,dead:p.dead,blocking:p.blocking||p.deflectT>0,robe:G.sect.robe,trim:G.sect.trim,sign:p.faceSign,weaponDef:(p.swingT>0&&p.swingWeapon)?p.swingWeapon:def,
    swingT:p.swingT,swingStep:p.swingStep||0,isPlayer:true,walkT:p.walkT,z:p.z,flash:p.hurtT>0?.1:0,
    swingColor:PATHS[def.path].color,spinning:G.buffs.spin>0,
    glowColor:chargeT0>0?PATHS[def.path].color:auraCol,
    glowAmt:chargeT0>0?.35+chargeT0*.65:(G.flowFull>0?.55:0)});
  ctx.globalAlpha=1;
  const bodyY=gy-p.z*.92-72*sc;
  if(p.blocking||G.buffs.block>0){
    ctx.strokeStyle=p.deflectT>0?"#7fd8b8":"#ecd28a";ctx.lineWidth=p.deflectT>0?4.5:3;
    ctx.beginPath();ctx.arc(x,bodyY,52*sc,p.faceSign>0?-1.15:Math.PI-1.15,p.faceSign>0?1.15:Math.PI+1.15);ctx.stroke();
  }
  if(G.buffs.jinzhong>0){ /* 金鐘罩：雙層鐘形光罩+梵文環 */
    ctx.strokeStyle="rgba(236,210,138,.9)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,bodyY,48*sc,68*sc,0,0,6.29);ctx.stroke();
    ctx.strokeStyle="rgba(236,210,138,.45)";ctx.lineWidth=6;
    ctx.beginPath();ctx.ellipse(x,bodyY,56*sc,76*sc,0,G.time*2.4,G.time*2.4+4.8);ctx.stroke();
    ctx.fillStyle="rgba(236,210,138,.9)";ctx.font=`${15*sc}px 'Ma Shan Zheng'`;ctx.textAlign="center";
    ctx.fillText("鐘",x,bodyY-58*sc);}
  if(G.buffs.spin>0){const vc=weaponVfx(def);
    ctx.strokeStyle=hexA(vc.c,.72);ctx.lineWidth=5;ctx.lineCap="round";
    ctx.beginPath();ctx.ellipse(x,bodyY,104*sc,44*sc,0,G.time*13,G.time*13+4.2);ctx.stroke();
    ctx.strokeStyle=hexA(vc.c2,.55);ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,bodyY,112*sc,49*sc,0,-G.time*10,-G.time*10+3.6);ctx.stroke();}
  if(G.buffs.stance>0){ /* 醉步殘影搖曳 */
    ctx.strokeStyle="rgba(168,216,200,.55)";ctx.lineWidth=2.6;ctx.setLineDash([6,7]);
    ctx.lineDashOffset=G.time*30;
    ctx.beginPath();ctx.ellipse(x,gy+4,54*sc,14*sc,0,0,6.29);ctx.stroke();ctx.setLineDash([]);}
  const chargeT=chargeT0;
  if(chargeT>0){
    const col=PATHS[def.path].color,full=chargeT>=.98;
    /* 地面氣圈收縮匯聚 + 蓄滿金色閃爍 */
    ctx.strokeStyle=hexA(full?"#ffd76a":col,.85);ctx.lineWidth=full?5:3.4;
    ctx.beginPath();ctx.ellipse(x,gy+4,(96-chargeT*38)*sc,(24-chargeT*9)*sc,0,0,6.29);ctx.stroke();
    ctx.strokeStyle=hexA(col,.4);ctx.lineWidth=8;
    ctx.beginPath();ctx.ellipse(x,gy+4,(112-chargeT*40)*sc,28*sc,0,G.time*5,G.time*5+4.4);ctx.stroke();
    ctx.strokeStyle=full?"#ffd76a":col;ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(x,bodyY,58*sc,-Math.PI/2,-Math.PI/2+clamp(chargeT,0,1)*6.29);ctx.stroke();
    ctx.fillStyle=hexA(col,.13);
    const reach=def.range*(1+chargeT*.4);
    ctx.fillRect(p.faceSign>0?x:x-reach,projY(beltY(p.y-52),vh),reach,projY(beltY(p.y+52),vh)-projY(beltY(p.y-52),vh));
  }
  if(G.deriveWindow>0||G.perceptWindow>0){
    /* 派生窗口提示光圈（感知反制為青色、派生為金色，脈動收縮提示時限） */
    const winCol=G.perceptWindow>0?"#7fd8b8":"#ffd76a";
    const winT=G.perceptWindow>0?G.perceptWindow/1.6:G.deriveWindow/1.35;
    ctx.save();ctx.strokeStyle=hexA(winCol,.85);ctx.lineWidth=3.4;ctx.setLineDash([9,7]);
    ctx.lineDashOffset=-G.time*42;
    ctx.beginPath();ctx.ellipse(x,gy+4,(44+clamp(winT,0,1)*26)*sc,13*sc,0,0,6.29);ctx.stroke();
    ctx.setLineDash([]);ctx.restore();
    ctx.fillStyle=winCol;
    ctx.font="900 15px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineWidth=3;
    const t=G.perceptWindow>0?"F "+movesOf(def).counter:(G._chain?"再按 "+G._chain.key+" "+G._chain.name:"同鍵再按，派生");
    ctx.strokeText(t,x,gy-p.z*.92-140*sc+Math.sin(G.time*8)*2);
    ctx.fillText(t,x,gy-p.z*.92-140*sc+Math.sin(G.time*8)*2);
  }
}

/* ================= 輸入綁定 ================= */
addEventListener("keydown",e=>{
  if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();
  if(e.repeat)return;
  input.keys[e.code]=true;
  if(!G||!document.body.classList.contains("playing"))return;
  if(modalOpen){if(e.code==="Escape"&&!G.dead)closeModal();return;}
  if(e.code.startsWith("Digit")){const n=+e.code.slice(5);if(n>=1&&n<=4)castSkill(n-1);else if(n>=5&&n<=7)castGemSkill(n-5);}
  else if(e.code==="Space")doJump();
  else if(e.code==="KeyJ")input.atkHeld=true;
  else if(e.code==="KeyK")startHeavy();
  else if(e.code==="KeyE"||e.code==="KeyU")castMartial();
  else if(e.code==="KeyR"||e.code==="KeyI")swapWeapon();
  else if(e.code==="KeyF")doDerive();
  else if(e.code==="ShiftLeft"||e.code==="ShiftRight")doDodge();
  else if(e.code==="KeyL")pressBlock();
  else if(e.code==="KeyQ")usePotion();
  else if(e.code==="KeyZ")castQishu(0);
  else if(e.code==="KeyX")castQishu(1);
  else if(e.code==="KeyV"){cycleVfx();
    toast("招式特效強度：<b>"+vfxLabel()+"</b>"+(VFX_OFF?"（全關，只留動作與判定提示）":""));}
  else if(e.code==="KeyB")openWeapons();
  else if(e.code==="KeyC")openCodex();
  else if(e.code==="KeyM")openMeridian();
  else if(e.code==="KeyP"||e.code==="Escape")openHelp();
});
addEventListener("keyup",e=>{
  input.keys[e.code]=false;
  if(e.code==="KeyJ")input.atkHeld=false;
  if(e.code==="KeyK")releaseHeavy();
  if(e.code==="KeyL")releaseBlock();
});
cv.addEventListener("pointermove",e=>{input.mouseX=e.clientX;input.mouseY=e.clientY;
  if(e.pointerType==="mouse")input.mouseAimT=G?G.time:-9;});
cv.addEventListener("pointerdown",e=>{
  input.mouseX=e.clientX;input.mouseY=e.clientY;
  if(e.pointerType==="mouse"){input.mouseAimT=G?G.time:-9;
    if(e.button===0)input.atkHeld=true;
    if(e.button===2)pressBlock();}
});
addEventListener("pointerup",e=>{if(e.pointerType==="mouse"){input.atkHeld=false;if(e.button===2)releaseBlock();}});
cv.addEventListener("contextmenu",e=>e.preventDefault());
/* 搖桿 */
(function(){
  const joy=$("#joy"),knob=$("#joyKnob");let pid=null;
  const setKnob=(dx,dy)=>{knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;};
  joy.addEventListener("pointerdown",e=>{pid=e.pointerId;joy.setPointerCapture(pid);move(e);});
  joy.addEventListener("pointermove",e=>{if(e.pointerId===pid)move(e);});
  const end=e=>{if(e.pointerId!==pid)return;pid=null;input.joyActive=false;input.joyX=input.joyY=0;setKnob(0,0);};
  joy.addEventListener("pointerup",end);joy.addEventListener("pointercancel",end);
  function move(e){
    const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy),max=42;
    if(d>max){dx=dx/d*max;dy=dy/d*max;}
    input.joyX=dx/max;input.joyY=dy/max;input.joyActive=Math.hypot(dx,dy)>7;
    setKnob(dx,dy);
  }
})();
/* 主迴圈 */
let lastT=performance.now();
function loop(now){
  requestAnimationFrame(loop);
  const rawDt=Math.min(.05,(now-lastT)/1000);lastT=now;
  if(G&&document.body.classList.contains("playing")){
    if(!G.paused){
      let scale=Math.min(G.assistScale||1,G._sigSlow||1); /* _sigSlow：特效展示間慢動作 */
      if(G.slowmo>0){G.slowmo-=rawDt;scale=Math.min(scale,.26);}
      if(G.hitstop>0){G.hitstop-=rawDt;scale=Math.min(scale,.07);}
      G.timeScale=scale;
      update(rawDt*scale);
    }
    render();
  }
}
requestAnimationFrame(loop);
renderSelect();
