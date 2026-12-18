
/* ================= 輸入與瞄準 ================= */
const input={keys:{},mouseX:innerWidth/2,mouseY:innerHeight/2,mouseAimT:-9,atkHeld:false,joyX:0,joyY:0,joyActive:false};
function aimSign(){
  const p=G.player;
  if(G.time-input.mouseAimT<4){
    const psx=innerWidth/2+(p.x-G.cam.x);
    if(Math.abs(input.mouseX-psx)>26)return signOf(input.mouseX-psx);
  }
  const n=nearestEnemy(520);
  if(n&&Math.abs(n.x-p.x)>14)return signOf(n.x-p.x);
  return p.faceSign||1;
}
function aimAngle(){return aimSign()>0?0:Math.PI;}
function aimPoint(maxD){
  /* 瞄準點：前方 maxD 內；滑鼠可指定橫向位置與深度腰帶 */
  const p=G.player,sg=aimSign();
  if(G.time-input.mouseAimT<4){
    const wx=G.cam.x+(input.mouseX-innerWidth/2);
    const x=clamp(wx,p.x-maxD,p.x+maxD);
    const beltTopS=innerHeight*.56,beltBotS=innerHeight*.865;
    const t=clamp((input.mouseY-beltTopS)/(beltBotS-beltTopS),0,1);
    return{x,y:BELT.top+t*(BELT.bot-BELT.top)};
  }
  const n=nearestEnemy(maxD);
  if(n)return{x:n.x,y:n.y};
  return{x:p.x+sg*Math.min(220,maxD),y:p.y};
}
function nearestEnemy(maxD,from){
  const p=from||G.player;let best=null,bd=maxD;
  G.enemies.forEach(e=>{if(e.hp<=0)return;const d=dist(p,e);if(d<bd){bd=d;best=e;}});
  return best;
}
function burst(x,y,color,n,spd,kind){
  if(!G)return;
  const depth=beltY(y),cnt=vfxN(n);
  for(let i=0;i<cnt;i++){const a=rand(0,6.28),sp=rand(spd*.3,spd);
    G.particles.push({x,y:depth,z:rand(24,72),vx:Math.cos(a)*sp,vy:rand(-26,26),vz:Math.sin(a)*sp*.85+60,
      t:rand(.3,.7),max:.7,color,r:rand(2,4.5),kind:kind||"dot",rot:rand(0,6.28),vr:rand(-9,9)});}
  capParticles();
}
function floater(x,y,txt,color,size){
  /* y 為呼叫端以「實體深度減偏移」傳入；轉為深度+離地高度 */
  G.floaters.push({x,y:beltY(y+44),h:92+rand(0,20),txt,color:color||"#f5ead0",size:size||15,t:1});
}
/* ================= 招式視覺特效（VFX） =================
   原則：特效表達武器文法與招式意圖（軌跡形狀/材質/節奏），不是粒子堆疊；
   判讀優先——地面特效畫在敵人紅/金前搖判定帶之下，空中特效透明度受限，
   前搖圖示與判定帶永遠最後壓上；粒子與特效物件有數量上限，強度可調低/中/高。 */
let VFX_Q=(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)?0
  :((window.matchMedia&&matchMedia("(pointer: coarse)").matches)||innerWidth<760)?1:2;
const VFX_LABEL=["低","中","高"];
function vfxN(n){return Math.max(1,Math.round(n*[.45,.75,1][VFX_Q]));}
function capParticles(){if(!G)return;const cap=[240,420,680][VFX_Q];
  if(G.particles.length>cap)G.particles.splice(0,G.particles.length-cap);}
function fxList(){if(!G)return[];if(!G.fx)G.fx=[];return G.fx;}
function addFx(o){if(!G)return;const L=fxList();o.t=o.max=o.max||.35;L.push(o);
  const cap=[70,120,180][VFX_Q];if(L.length>cap)L.splice(0,L.length-cap);}
function hexA(hex,a){const n=parseInt(hex.slice(1),16);
  return `rgba(${n>>16&255},${n>>8&255},${n&255},${clamp(a,0,1)})`;}
/* 十八般武器專屬視覺語言：主色/副色/軌跡形狀/軌跡寬/粒子材質 */
const WEAPON_VFX={
dao:{c:"#e8e2d2",c2:"#b3392b",shape:"arc",w:15,mat:"ink"},        /* 寬弧墨痕+血色刃光 */
qiang:{c:"#f2ead2",c2:"#c94a38",shape:"thrust",w:5,mat:"spark"},   /* 直線槍芒+紅纓流蘇 */
jian:{c:"#a8e0d8",c2:"#4fb8a8",shape:"slash",w:4.6,mat:"spark"},     /* 細長劍氣+青白光痕 */
ji:{c:"#e6d9ae",c2:"#a87c2f",shape:"crescent",w:9,mat:"spark"},    /* 月牙弧光 */
fu:{c:"#d8c49a",c2:"#8a683c",shape:"fan",w:13,mat:"chip"},        /* 半圓劈砍弧+木屑石屑 */
yue:{c:"#e2d2a8",c2:"#b3392b",shape:"fan",w:17,mat:"ink"},        /* 寬刃扇光 */
gou:{c:"#d4dde4",c2:"#7fa8c8",shape:"hook",w:5,mat:"spark"},       /* 鉤爪弧線+拉扯線 */
cha:{c:"#e4ecee",c2:"#8fc7dd",shape:"tri",w:4,mat:"spark"},        /* 三叉分光 */
tang:{c:"#ecd9a8",c2:"#c9a24a",shape:"twin",w:8,mat:"dust"},       /* 雙月弧 */
gun:{c:"#d8b878",c2:"#7fa06a",shape:"ring",w:7,mat:"leaf"},        /* 圓環棍影+風壓圈 */
shuo:{c:"#efe4c2",c2:"#e0654a",shape:"shock",w:8,mat:"dust"},      /* 重槍直線衝擊波 */
bang:{c:"#d8b878",c2:"#a87c2f",shape:"blunt",w:9,mat:"dust"},      /* 短促鈍擊波紋 */
bian:{c:"#cfd6da",c2:"#9a8ae0",shape:"snake",w:4,mat:"spark"},     /* 蛇形鞭影+纏繞圈 */
jian2:{c:"#c8d0d4",c2:"#d8a84a",shape:"square",w:10,mat:"chip"},   /* 方正鈍光+破甲碎片 */
chui:{c:"#d8c49a",c2:"#e0654a",shape:"quake",w:14,mat:"dust"},     /* 震地環+塵土碎石 */
zhua:{c:"#e8dcc0",c2:"#7fd8b8",shape:"claw",w:4,mat:"spark"},      /* 爪痕三線+擒拿氣勁 */
guai:{c:"#e0c898",c2:"#e8b84a",shape:"dot",w:6,mat:"spark"},       /* 短弧+點穴光點 */
liuxing:{c:"#ecd9a0",c2:"#c9a24a",shape:"orbit",w:5,mat:"spark"},  /* 鏈條軌跡+錘頭光暈環繞 */
};
function weaponVfx(def){return WEAPON_VFX[def.id]||WEAPON_VFX.jian;}
/* 材質粒子：墨/火花/塵土/碎屑/落葉/血霧/餘燼/霜晶，各有物理與畫法 */
function spawnMat(x,y,mat,n,sign,power,colorOverride){
  if(!G)return;const cnt=vfxN(n),sg=sign||1,pw=power||1;
  const conf={ink:{color:"#262b26",r:[2,4.5],sp:170,grav:1},spark:{color:"#f7ecd4",r:[1.4,2.6],sp:330,grav:.25},
    dust:{color:"#cbb894",r:[5,11],sp:110,grav:-.12},chip:{color:"#9a7c52",r:[2,4],sp:240,grav:1},
    leaf:{color:"#7fa06a",r:[3,5.5],sp:190,grav:.18},mist:{color:"#b3392b",r:[6,13],sp:90,grav:-.05},
    ember:{color:"#e0654a",r:[1.6,3],sp:120,grav:-.3},frost:{color:"#cfe8f2",r:[1.6,3.2],sp:130,grav:.3},
    petal:{color:"#e8d8e2",r:[2.6,4.6],sp:150,grav:.15}}[mat]||{color:"#f5ead0",r:[2,4],sp:180,grav:.6};
  for(let i=0;i<cnt;i++){const a=rand(-1.2,1.2)+(sg>0?0:Math.PI),sp=rand(conf.sp*.35,conf.sp)*pw;
    G.particles.push({x:x+rand(-14,14),y:beltY(y+rand(-16,16)),z:rand(18,86),
      vx:Math.cos(a)*sp,vy:rand(-30,30),vz:Math.sin(a)*sp*.7+rand(20,110),
      t:rand(.35,.85),max:.85,color:colorOverride||conf.color,r:rand(conf.r[0],conf.r[1]),
      kind:mat,rot:rand(0,6.28),vr:rand(-10,10),grav:conf.grav,seed:rand(0,6.28)});}
  capParticles();
}
function groundRing(x,y,r,color,max,width){addFx({type:"ring",x,y,r,color,max:max||.5,width:width||3});}
function airRing(x,y,z,r,color,max){addFx({type:"airring",x,y,z:z||56,r,color,max:max||.42});}
function dustPuff(x,y,n,sign){spawnMat(x,y,"dust",n,sign,1);}
function leafBlast(x,y,sign,n){spawnMat(x,y,"leaf",n,sign,1.15);}
function calliFx(text,color,size,x,y){
  if(VFX_Q===0&&size<20)return;
  const p=G.player;
  addFx({type:"calli",text,color,size:size||30,x:x!=null?x:p.x,y:y!=null?y:p.y,z:p.z,max:.95});}
function bigCalli(text,color){if(VFX_Q===0)return;addFx({type:"bigcalli",text,color,max:1.25});}
function flashFx(color){if(VFX_Q===0)return;addFx({type:"flash",color,max:.32});}
function tetherFx(e,color,kind){
  if(!e||e.hp<=0)return;const p=G.player;
  addFx({type:"tether",x:p.x,y:p.y,z:p.z+58,tx:e.x,ty:e.y,tz:(e.z||0)+52,target:e,color,kind:kind||"line",max:.42});}
function boltFx(x1,y1,x2,y2,color){
  const pts=[];for(let i=0;i<=6;i++){const t=i/6;
    pts.push([x1+(x2-x1)*t+rand(-16,16)*(i&&i<6?1:0),y1+(y2-y1)*t+rand(-10,10)*(i&&i<6?1:0)]);}
  addFx({type:"bolt",pts,color:color||"#ecd28a",max:.3});}
function slashFx(x,y,sign,color,big){
  addFx({type:"slash",x,y,sign:sign||1,color:color||"#f5ead0",big:!!big,max:big?.55:.38});
  spawnMat(x,y,"ink",big?16:8,sign,1.1);}
function speedFx(x,y,sign,n,color){
  const lines=[];for(let i=0;i<vfxN(n||9);i++)lines.push({dy:rand(-52,34),len:rand(46,130),off:rand(0,70)});
  addFx({type:"speed",x,y,sign:sign||1,color:color||"#f5ead0",lines,max:.34});}
function updraftFx(x,y,color){
  addFx({type:"updraft",x,y,color:color||"#a8d8c8",max:.55});
  spawnMat(x,y,"leaf",8,1,.8);}
function domeFx(color){const p=G.player;
  addFx({type:"dome",x:p.x,y:p.y,z:p.z,sign:p.faceSign,color:color||"#a8d8c8",max:.5});}
function ghostAt(x,y,z,sign,wid,color){
  G.particles.push({x,y:beltY(y),z:z||0,vx:0,vy:0,vz:0,t:.42,max:.42,
    color:color||G.sect.robe,r:16,ghost:true,sign:sign||1,wid:wid||curWeapon().def.id});
  capParticles();}
/* 揮擊軌跡：形狀由武器決定，節奏由招式決定（輕擊三段遞進/重擊/派生/衝刺/空中） */
function spawnSwingFx(def,o){
  if(!G||!def)return;o=o||{};const p=G.player,v=weaponVfx(def);
  if(!o.enemy)sfxSwing(def.id,o.power||0);
  let c=o.color||v.c,c2=o.color2||v.c2;
  if(!o.enemy&&G.flowFull>0)c=PATHS[G.flowPath].color; /* 流派滿溢：軌跡帶流派色 */
  else if(!o.enemy&&G.resonance){const act=Object.keys(G.resonance).find(k=>G.resonance[k]>0);
    if(act&&typeof GEM_CATS!=="undefined")c2=GEM_CATS[act].color;} /* 共鳴期間副色帶共鳴色 */
  if(o.empowered)c=PATHS[def.path].color;
  const step=o.step||0,power=o.power||0;
  addFx({type:"swing",x:o.x!=null?o.x:p.x,y:o.y!=null?o.y:p.y,z:o.z!=null?o.z:p.z,
    sign:o.sign||p.faceSign,defId:def.id,shape:v.shape,c,c2,w:v.w,
    range:o.range||def.range,step,power,kind:o.kind||"light",
    max:o.kind==="heavy"||o.kind==="martial"?.34:.27});
  const tipX=(o.x!=null?o.x:p.x)+(o.sign||p.faceSign)*(o.range||def.range)*.72;
  spawnMat(tipX,o.y!=null?o.y:p.y,v.mat,(step===2?9:5)+power*8,o.sign||p.faceSign,1+power*.5);
  if(v.shape==="quake"||(o.kind==="heavy"&&power>.55)){
    groundRing(tipX,o.y!=null?o.y:p.y,86+power*70,v.c2,.55,4);
    dustPuff(tipX,o.y!=null?o.y:p.y,12,o.sign||p.faceSign);
    leafBlast(tipX,o.y!=null?o.y:p.y,o.sign||p.faceSign,6);
    addFx({type:"cracks",x:tipX,y:o.y!=null?o.y:p.y,r:70+power*56,color:"#2b2f2b",max:.7,
      seeds:Array.from({length:7},()=>rand(0,6.28))});}
}
/* 輔助標籤特效：只在標籤吻合且有輔助支援時出現，表達意圖而非堆疊 */
function tagFx(tags,def,tm){
  if(!tags||!tm)return;const p=G.player,v=weaponVfx(def);
  const supported=tm.dmg||tm.range||tm.arc||tm.posture||tm.extraHits||tm.extraProj||tm.afterimage;
  if(!supported)return;
  if(tags.includes("浮空"))updraftFx(p.x+p.faceSign*def.range*.6,p.y,v.c2);
  if(tags.includes("位移"))ghostAt(p.x-p.faceSign*26,p.y,p.z,p.faceSign,def.id);
  if(tags.includes("範圍"))groundRing(p.x,p.y,def.range+34,v.c,.45,2.4);
  if(tags.includes("持續"))airRing(p.x,p.y,p.z+56,62,v.c2,.6);
  if(tags.includes("卸勢"))domeFx("#7fd8b8");
  if(tags.includes("處決"))slashFx(p.x+p.faceSign*60,p.y,p.faceSign,"#b3392b",false);
}
/* 命中反饋分級 */
function hitSparkFx(e,crit){
  const sg=signOf(e.x-G.player.x);
  spawnMat(e.x,e.y,"spark",crit?14:5,sg,crit?1.5:.9);
  if(crit){airRing(e.x,e.y,(e.z||0)+56,44,"#ffd76a",.36);
    slashFx(e.x,e.y,sg,"#ffd76a",false);}
}
function shatterFx(x,y,color){
  spawnMat(x,y,"chip",16,1,1.3);spawnMat(x,y,"spark",10,1,1.2);
  groundRing(x,y,92,color||"#ffd76a",.55,4);airRing(x,y,58,58,color||"#ffd76a",.45);}
function inkSplashFx(x,y,big){
  spawnMat(x,y,"ink",big?30:18,1,1.25);spawnMat(x,y,"mist",big?12:7,1,1);
  groundRing(x,y,big?120:84,"#262b26",.6,5);}
/* 特效更新：蓄力匯聚、流派氣焰、異常狀態環境粒子、落葉 */
function updateFx(dt){
  if(!G)return;const p=G.player;
  if(G.fx)G.fx=G.fx.filter(f=>{f.t-=dt;
    if(f.type==="wave"){f.x+=f.vx*dt;if(Math.random()<dt*22)dustPuff(f.x,f.y,2,signOf(f.vx));}
    if(f.type==="tether"&&f.target&&f.target.hp>0){f.tx=f.target.x;f.ty=f.target.y;f.tz=(f.target.z||0)+52;}
    return f.t>0;});
  /* 重擊/招式蓄力：氣勁向武器匯聚，蓄滿閃光提示 */
  const chargeT=G.heavyCharge?G.heavyCharge.t/.9:G.charge?G.charge.t/1.15:0;
  if(chargeT>0){
    const def=curWeapon().def,col=PATHS[def.path].color;
    if(Math.random()<dt*(16+chargeT*34)*[.5,.8,1][VFX_Q]){
      const a=rand(0,6.28),r=rand(74,124);
      G.particles.push({x:p.x+Math.cos(a)*r,y:beltY(p.y+rand(-24,24)),z:rand(10,110),
        vx:-Math.cos(a)*190,vy:0,vz:rand(-40,40),t:.34,max:.34,color:col,r:rand(1.8,3.2),kind:"spark"});}
    if(chargeT>=.98&&!G._chgFlash){G._chgFlash=true;
      airRing(p.x,p.y,p.z+60,76,"#ffd76a",.4);flashFx("#ffd76a");
      burst(p.x,p.y,"#ffd76a",14,220);floater(p.x,p.y-66,"蓄滿！","#ffd76a",17);}
  }else G._chgFlash=false;
  /* 流派滿溢氣焰餘燼 */
  if(G.flowFull>0&&Math.random()<dt*20*[.5,.8,1][VFX_Q])
    G.particles.push({x:p.x+rand(-26,26),y:beltY(p.y+rand(-14,14)),z:rand(0,26),
      vx:rand(-24,24),vy:0,vz:rand(90,170),t:rand(.4,.8),max:.8,
      color:PATHS[G.flowPath].color,r:rand(2,4),kind:"ember"});
  /* 異常狀態環境粒子（出血血霧/毒霧/灼燒餘燼/冰凍霜晶） */
  G.enemies.forEach(e=>{if(e.hp<=0)return;
    if(e.bleed>0&&Math.random()<dt*7)spawnMat(e.x,e.y,"mist",2,1,.6);
    if(e.poison>0&&Math.random()<dt*6)spawnMat(e.x,e.y,"mist",2,1,.5,"#6fae8e");
    if(e.burn>0&&Math.random()<dt*9)spawnMat(e.x,e.y,"ember",2,1,.8);
    if(e.slow>0&&Math.random()<dt*5)spawnMat(e.x,e.y,"frost",2,1,.6);
    if(e.windup>0&&(e.windColor==="red"||e.windColor==="gold")&&Math.random()<dt*26)
      G.particles.push({x:e.x+rand(-30,30),y:beltY(e.y+rand(-14,14)),z:rand(50,110),
        vx:rand(-50,50),vy:0,vz:rand(-30,60),t:.3,max:.3,
        color:e.windColor==="gold"?"#ffc740":"#ff4a34",r:rand(1.8,3),kind:"spark"});});
  /* 竹葉/落葉隨風飄（中/高強度） */
  if(VFX_Q>=1&&Math.random()<dt*.8){
    const x=G.cam.x+rand(-innerWidth/2,innerWidth/2);
    G.particles.push({x,y:beltY(rand(BELT.top,BELT.bot)),z:rand(150,260),
      vx:rand(-70,-24),vy:rand(-8,8),vz:rand(-46,-22),t:rand(1.6,2.6),max:2.6,
      color:G.areaIdx===5?"#8fa3c8":"#7fa06a",r:rand(3,5),kind:"leaf",rot:rand(0,6.28),vr:rand(-4,4),seed:rand(0,6.28)});}
  capParticles();
}
/* ---- 特效繪製（地面層在前搖判定帶之下） ---- */
function drawFxGround(vw,vh){
  if(!G.fx)return;
  G.fx.forEach(f=>{const age=1-f.t/f.max;
    if(f.type==="ring"||f.type==="wave"){
      const x=projX(f.x,vw),y=projY(f.y,vh),r=f.r*(.35+age*.85);
      ctx.save();ctx.globalAlpha=(1-age)*.75;ctx.strokeStyle=f.color;ctx.lineWidth=f.width||3;
      ctx.beginPath();ctx.ellipse(x,y,r,r*.30,0,0,6.29);ctx.stroke();
      ctx.globalAlpha=(1-age)*.35;ctx.lineWidth=(f.width||3)*2.6;
      ctx.beginPath();ctx.ellipse(x,y,r*.82,r*.25,0,0,6.29);ctx.stroke();ctx.restore();
    }else if(f.type==="cracks"){
      const x=projX(f.x,vw),y=projY(f.y,vh);
      ctx.save();ctx.globalAlpha=(1-age)*.65;ctx.strokeStyle=f.color;ctx.lineWidth=2.2;ctx.lineCap="round";
      f.seeds.forEach(s=>{const dx=Math.cos(s)*f.r*age,dy=Math.sin(s)*f.r*.30*age;
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.lineTo(x+dx*.55+Math.sin(s*7)*9,y+dy*.55);ctx.lineTo(x+dx,y+dy);ctx.stroke();});
      ctx.restore();
    }});
}
function drawSwingFx(f,vw,vh){
  const age=1-f.t/f.max,sc=projScale(f.y);
  const sx=projX(f.x,vw),sy=projY(f.y,vh)-(f.z||0)*.92-72*sc;
  const R=(36+f.range*.36)*(f.step===2?1.12:1)*(1+f.power*.24);
  const W=f.w*(f.step===2?1.4:1)*(1+f.power*.55);
  const fade=Math.sin(Math.min(1,age*1.15)*Math.PI)*.92+.08;
  ctx.save();ctx.translate(sx,sy);ctx.scale(f.sign*sc,sc);ctx.lineCap="round";
  const sweep={light:f.step===1?[.78,-1.82]:f.step===2?[-2.32,.98]:[-1.86,.72],
    heavy:[-2.52,1.02],martial:[-2.24,.96],derive:[-2.12,.92],swap:[-1.62,1.24],
    dash:[-1.24,.62],air:[-2.02,1.16],launch:[.98,-2.18],spin:[-2.4,2.4]}[f.kind]||[-1.86,.72];
  const ease=1-Math.pow(1-age,2.4),cur=sweep[0]+(sweep[1]-sweep[0])*ease;
  const arcStroke=(r,a0,a1,width,color,alpha)=>{
    ctx.save();ctx.globalAlpha=alpha*fade;ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.beginPath();ctx.arc(0,0,r,a0,a1,a1<a0);ctx.stroke();ctx.restore();};
  const layered=(r,a0,a1,width)=>{
    arcStroke(r,a0,a1,width*2.7,f.c,.20);
    arcStroke(r,a0,a1,width,f.c,.74);
    arcStroke(r,a0,a1,Math.max(1.4,width*.36),"#fffaf0",.95);};
  switch(f.shape){
    case "arc": /* 刀：墨痕底+血色刃口 */
      arcStroke(R-7,sweep[0],cur,W*1.5,"#262b26",.42);
      layered(R,sweep[0],cur,W);
      arcStroke(R+W*.55,sweep[0],cur,2.6,f.c2,.85);break;
    case "slash": /* 劍：細長雙光痕+尖端星芒 */
      layered(R*1.08,sweep[0],cur,W);
      arcStroke(R*.92,sweep[0],cur,1.6,f.c2,.7);
      ctx.save();ctx.globalAlpha=fade;ctx.strokeStyle="#fffaf0";ctx.lineWidth=2;
      const tx=Math.cos(cur)*R*1.08,ty=Math.sin(cur)*R*1.08;
      ctx.beginPath();ctx.moveTo(tx-9,ty);ctx.lineTo(tx+9,ty);ctx.moveTo(tx,ty-9);ctx.lineTo(tx,ty+9);ctx.stroke();ctx.restore();break;
    case "crescent": /* 戟：月牙雙弧 */
      layered(R,sweep[0],cur,W);
      arcStroke(R-15,sweep[0]+.22,cur+.1,W*.55,f.c2,.65);break;
    case "fan": /* 斧/鉞：扇面+放射劈痕 */
      ctx.save();ctx.globalAlpha=.17*fade;ctx.fillStyle=f.c;
      ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R,sweep[0],cur,cur<sweep[0]);ctx.closePath();ctx.fill();ctx.restore();
      layered(R,sweep[0],cur,W);
      for(let i=0;i<3;i++){const a=sweep[0]+(cur-sweep[0])*(i/2);
        ctx.save();ctx.globalAlpha=.4*fade;ctx.strokeStyle=f.c2;ctx.lineWidth=2.4;
        ctx.beginPath();ctx.moveTo(Math.cos(a)*R*.34,Math.sin(a)*R*.34);
        ctx.lineTo(Math.cos(a)*R,Math.sin(a)*R);ctx.stroke();ctx.restore();}break;
    case "hook": /* 鉤：弧線+鉤尖迴捲+拉扯虛線 */
      layered(R,sweep[0],cur,W);
      ctx.save();ctx.globalAlpha=.75*fade;ctx.strokeStyle=f.c2;ctx.lineWidth=3;
      const hx=Math.cos(cur)*R,hy=Math.sin(cur)*R;
      ctx.beginPath();ctx.arc(hx,hy,13,cur,cur+4.4);ctx.stroke();
      ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(hx,hy);ctx.stroke();ctx.restore();break;
    case "claw": /* 抓：三線爪痕 */
      [-13,0,13].forEach((off,i)=>layered(R+off,sweep[0]+i*.07,cur+i*.05,W));break;
    case "twin": /* 鏜：雙月弧 */
      layered(R,sweep[0],cur,W);
      arcStroke(R-21,sweep[0],cur,W*.8,f.c2,.6);
      arcStroke(R-21,sweep[0],cur,1.6,"#fffaf0",.6);break;
    case "square": /* 鐧：方正鈍弧+沿弧碎片+波紋 */
      ctx.save();ctx.lineCap="butt";layered(R,sweep[0],cur,W);ctx.restore();
      for(let i=0;i<4;i++){const a=sweep[0]+(cur-sweep[0])*i/3;
        ctx.save();ctx.translate(Math.cos(a)*(R+12),Math.sin(a)*(R+12));ctx.rotate(a+age*3);
        ctx.globalAlpha=.8*fade;ctx.fillStyle=f.c2;ctx.fillRect(-4,-4,8,8);ctx.restore();}
      arcStroke(R+16,cur-.5,cur+.5,2.4,f.c2,.55);break;
    case "blunt": /* 棒：短弧+鈍擊波紋 */
      layered(R*.92,sweep[0]*.72,cur*.72,W);
      [10,22,34].forEach((off,i)=>arcStroke(R*.92+off,cur*.72-.55,cur*.72+.55,2.6-i*.5,f.c2,.6-i*.16));break;
    case "dot": /* 拐：短弧+點穴光點 */
      layered(R*.9,sweep[0],cur,W);
      for(let i=0;i<5;i++){const a=sweep[0]+(cur-sweep[0])*i/4;
        ctx.save();ctx.globalAlpha=.9*fade;ctx.fillStyle=f.c2;
        ctx.beginPath();ctx.arc(Math.cos(a)*(R*.9+11),Math.sin(a)*(R*.9+11),3.6,0,6.29);ctx.fill();ctx.restore();}break;
    case "ring": /* 棍：圓環棍影+風壓圈 */
      ctx.save();ctx.globalAlpha=.62*fade;ctx.strokeStyle=f.c;ctx.lineWidth=W;
      ctx.setLineDash([R*.9,R*.42]);ctx.lineDashOffset=-age*R*3.4;
      ctx.beginPath();ctx.ellipse(0,16,R*1.02,R*.44,0,0,6.29);ctx.stroke();
      ctx.globalAlpha=.34*fade;ctx.strokeStyle=f.c2;ctx.lineWidth=3;ctx.setLineDash([]);
      ctx.beginPath();ctx.ellipse(0,16,R*(1.08+age*.16),R*.5,0,0,6.29);ctx.stroke();ctx.restore();break;
    case "orbit": /* 流星：鏈條虛線環+錘頭光暈 */
      ctx.save();ctx.globalAlpha=.8*fade;ctx.strokeStyle=f.c;ctx.lineWidth=2.6;
      ctx.setLineDash([6,7]);ctx.lineDashOffset=-age*160;
      ctx.beginPath();ctx.ellipse(0,12,R*1.12,R*.52,0,0,6.29);ctx.stroke();ctx.setLineDash([]);
      const oa=age*9.4,ox=Math.cos(oa)*R*1.12,oy=12+Math.sin(oa)*R*.52;
      const grd=ctx.createRadialGradient(ox,oy,2,ox,oy,30);
      grd.addColorStop(0,hexA(f.c2,.95*fade));grd.addColorStop(1,hexA(f.c2,0));
      ctx.fillStyle=grd;ctx.beginPath();ctx.arc(ox,oy,30,0,6.29);ctx.fill();
      ctx.fillStyle="#3a3f3a";ctx.beginPath();ctx.arc(ox,oy,9,0,6.29);ctx.fill();
      ctx.strokeStyle=f.c;ctx.lineWidth=2;ctx.stroke();ctx.restore();break;
    case "snake": /* 鞭：蛇形鞭影+末端纏繞圈 */
      ctx.save();ctx.globalAlpha=.9*fade;ctx.lineCap="round";
      for(const [width,color,alpha] of [[W*2.4,f.c2,.22],[W,f.c,.9],[1.8,"#fffaf0",.85]]){
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.globalAlpha=alpha*fade;
        ctx.beginPath();ctx.moveTo(6,0);
        for(let i=1;i<=16;i++){const t=i/16;
          ctx.lineTo(6+t*R*1.62*ease,Math.sin(t*7.2-age*13)*26*t+(f.step===1?-1:1)*t*t*22);}
        ctx.stroke();}
      const ex2=6+R*1.62*ease,ey2=Math.sin(7.2-age*13)*26+(f.step===1?-22:22);
      ctx.globalAlpha=.8*fade;ctx.strokeStyle=f.c2;ctx.lineWidth=3;
      [9,17].forEach(r=>{ctx.beginPath();ctx.arc(ex2,ey2,r,age*6,age*6+4.6);ctx.stroke();});
      ctx.restore();break;
    case "thrust":case "tri":case "shock": /* 槍/叉/槊：直線槍芒（叉三叉、槊衝擊波） */
      ctx.save();ctx.lineCap="round";
      const L=R*1.78*Math.sin(Math.min(1,age*1.25)*Math.PI*.62);
      const lance=(ang,len,width)=>{
        ctx.save();ctx.rotate(ang);
        ctx.globalAlpha=.20*fade;ctx.strokeStyle=f.c;ctx.lineWidth=width*2.8;
        ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(len,0);ctx.stroke();
        ctx.globalAlpha=.85*fade;ctx.lineWidth=width;
        ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(len,0);ctx.stroke();
        ctx.globalAlpha=.95*fade;ctx.strokeStyle="#fffaf0";ctx.lineWidth=Math.max(1.4,width*.36);
        ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(len,0);ctx.stroke();
        ctx.globalAlpha=fade;ctx.fillStyle=f.c;
        ctx.beginPath();ctx.moveTo(len,-width*.9);ctx.lineTo(len+20,0);ctx.lineTo(len,width*.9);ctx.closePath();ctx.fill();
        ctx.restore();};
      if(f.shape==="tri"){lance(-.17,L*.86,W);lance(0,L,W);lance(.17,L*.86,W);}
      else lance(0,L,W);
      if(f.shape==="thrust"){ /* 紅纓流蘇殘影 */
        ctx.globalAlpha=.85*fade;ctx.strokeStyle=f.c2;ctx.lineWidth=4;
        for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(L*.72,i*3);
          ctx.quadraticCurveTo(L*.72-30,i*11+Math.sin(age*16+i)*5,L*.72-58,i*7+Math.sin(age*16+i*2)*8);ctx.stroke();}}
      if(f.shape==="shock"){ /* 衝擊波錐 */
        [16,36,58].forEach((off,i)=>{ctx.globalAlpha=(.62-i*.17)*fade;ctx.strokeStyle=f.c2;
          ctx.lineWidth=4-i;ctx.beginPath();ctx.arc(L+off,0,20+off*.72,-.72,.72);ctx.stroke();});}
      ctx.restore();break;
    case "quake": /* 錘：高舉砸落弧+落地衝擊環（地面環由 spawn 產生） */
      layered(R,sweep[0],cur,W);
      arcStroke(R+W*.6,sweep[0],cur,3,f.c2,.8);
      if(age>.5){ctx.save();ctx.globalAlpha=(1-age)*.8;ctx.strokeStyle=f.c2;ctx.lineWidth=4;
        ctx.beginPath();ctx.ellipse(R*.8,74,(age-.5)*190,(age-.5)*57,0,0,6.29);ctx.stroke();ctx.restore();}
      break;
    default:layered(R,sweep[0],cur,W);
  }
  ctx.restore();
}
function drawFxAir(vw,vh){
  if(!G.fx)return;
  G.fx.forEach(f=>{const age=1-f.t/f.max;
    if(f.type==="swing"){drawSwingFx(f,vw,vh);return;}
    if(f.type==="ring"||f.type==="wave"||f.type==="cracks"||f.type==="bigcalli"||f.type==="flash"||f.type==="inkvig")return;
    const x=projX(f.x,vw),gy=projY(f.y,vh);
    ctx.save();
    if(f.type==="airring"){
      const y=gy-(f.z||56)*.92,r=f.r*(.45+age*.8);
      ctx.globalAlpha=(1-age)*.8;ctx.strokeStyle=f.color;ctx.lineWidth=3.4;
      ctx.beginPath();ctx.ellipse(x,y,r,r*.72,0,0,6.29);ctx.stroke();
      ctx.globalAlpha=(1-age)*.32;ctx.lineWidth=8;
      ctx.beginPath();ctx.ellipse(x,y,r*.86,r*.62,0,0,6.29);ctx.stroke();
    }else if(f.type==="dome"){
      const y=gy-(f.z||0)*.92-62,r=58+age*30;
      ctx.globalAlpha=(1-age)*.85;ctx.strokeStyle=f.color;ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(x,y,r,f.sign>0?-1.25:Math.PI-1.25,f.sign>0?1.25:Math.PI+1.25);ctx.stroke();
      ctx.globalAlpha=(1-age)*.25;ctx.lineWidth=11;
      ctx.beginPath();ctx.arc(x,y,r-8,f.sign>0?-1.1:Math.PI-1.1,f.sign>0?1.1:Math.PI+1.1);ctx.stroke();
    }else if(f.type==="tether"){
      const y1=gy-(f.z||58)*.92,x2=projX(f.tx,vw),y2=projY(f.ty,vh)-(f.tz||52)*.92;
      ctx.globalAlpha=(1-age)*.9;ctx.strokeStyle=f.color;ctx.lineWidth=3;ctx.lineCap="round";
      if(f.kind==="coil"){ /* 纏繞：沿線螺旋圈 */
        for(let i=0;i<6;i++){const t=i/5,cx=x+(x2-x)*t,cy=y1+(y2-y1)*t+Math.sin(t*12+age*9)*7;
          ctx.beginPath();ctx.ellipse(cx,cy,13,8,t,0,6.29);ctx.stroke();}
      }else{
        if(f.kind==="hook")ctx.setLineDash([6,5]);
        ctx.beginPath();ctx.moveTo(x,y1);
        ctx.quadraticCurveTo((x+x2)/2,(y1+y2)/2+26,x2,y2);ctx.stroke();ctx.setLineDash([]);
        ctx.beginPath();ctx.arc(x2,y2,11,age*7,age*7+4.4);ctx.stroke();}
    }else if(f.type==="bolt"){
      ctx.globalAlpha=(1-age)*.95;ctx.lineJoin="round";
      for(const [width,color] of [[7,hexA(f.color,.35)],[2.6,"#fffaf0"]]){
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
        f.pts.forEach((pt,i)=>{const px=projX(pt[0],vw),py=projY(pt[1],vh)-58;
          i?ctx.lineTo(px,py):ctx.moveTo(px,py);});ctx.stroke();}
    }else if(f.type==="slash"){
      const y=gy-62,s=f.big?118:74,sg=f.sign;
      ctx.globalAlpha=(1-age)*.92;ctx.lineCap="round";
      for(const [off,width,color] of [[0,f.big?13:8,f.color],[16,3,"#fffaf0"]]){
        ctx.strokeStyle=color;ctx.lineWidth=width;
        ctx.beginPath();ctx.moveTo(x-sg*s*.72,y-s*.62+off);
        ctx.lineTo(x+sg*s*.78,y+s*.55+off);ctx.stroke();}
      if(f.big){ctx.strokeStyle=f.color;ctx.lineWidth=7;
        ctx.beginPath();ctx.moveTo(x+sg*s*.7,y-s*.6);ctx.lineTo(x-sg*s*.76,y+s*.52);ctx.stroke();}
    }else if(f.type==="speed"){
      const y=gy-58;ctx.strokeStyle=f.color;ctx.lineCap="round";
      f.lines.forEach(ln=>{ctx.globalAlpha=(1-age)*.55;ctx.lineWidth=2.4;
        const sx=x-f.sign*(ln.off+age*90);
        ctx.beginPath();ctx.moveTo(sx,y+ln.dy);ctx.lineTo(sx-f.sign*ln.len,y+ln.dy);ctx.stroke();});
    }else if(f.type==="updraft"){
      ctx.strokeStyle=f.color;ctx.lineWidth=3;ctx.lineCap="round";
      for(let i=0;i<3;i++){const yy=gy-age*150-i*26;
        ctx.globalAlpha=(1-age)*(.75-i*.18);
        ctx.beginPath();ctx.ellipse(x,yy,34-i*7+age*16,11,0,age*7+i,age*7+i+4.2);ctx.stroke();}
    }else if(f.type==="calli"){
      const y=gy-(f.z||0)*.92-148-age*26,pop=age<.18?age/.18:1;
      ctx.translate(x,y);ctx.rotate(-.035);ctx.scale(pop,pop);
      ctx.globalAlpha=Math.min(1,(1-age)*2.4)*.94;
      ctx.fillStyle="rgba(32,36,31,.55)";
      ctx.beginPath();ctx.ellipse(0,0,f.text.length*f.size*.56,f.size*.72,0,0,6.29);ctx.fill();
      ctx.font=`${f.size}px 'Ma Shan Zheng','Noto Serif TC',serif`;
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.strokeStyle="rgba(0,0,0,.6)";ctx.lineWidth=3;ctx.strokeText(f.text,0,2);
      ctx.fillStyle=f.color;ctx.fillText(f.text,0,2);ctx.textBaseline="alphabetic";
    }
    ctx.restore();});
}
function drawFxScreen(vw,vh){
  if(!G.fx)return;
  G.fx.forEach(f=>{const age=1-f.t/f.max;
    if(f.type==="flash"){
      ctx.save();ctx.globalAlpha=Math.sin(age*Math.PI)*.16;ctx.fillStyle=f.color;
      ctx.fillRect(0,0,vw,vh);ctx.restore();
    }else if(f.type==="inkvig"){ /* 處決墨 splash 邊框 */
      ctx.save();ctx.globalAlpha=Math.sin(Math.min(1,age*1.2)*Math.PI)*.5;
      ctx.fillStyle="#1c201c";
      for(let i=0;i<14;i++){const t=i/13;
        ctx.beginPath();ctx.ellipse(t*vw,-6,54+((i*37)%40),20+((i*23)%26),0,0,6.29);ctx.fill();
        ctx.beginPath();ctx.ellipse(t*vw,vh+6,54+((i*41)%40),20+((i*29)%26),0,0,6.29);ctx.fill();}
      ctx.restore();
    }else if(f.type==="bigcalli"){ /* 共鳴/流派全屏書法字 */
      const pop=age<.16?age/.16:1;
      ctx.save();ctx.translate(vw/2,vh*.34);ctx.scale(pop,pop);ctx.rotate(-.02);
      ctx.globalAlpha=Math.min(1,(1-age)*2.2)*.92;
      ctx.font=`${Math.min(92,vw*.13)}px 'Ma Shan Zheng','Noto Serif TC',serif`;
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.strokeStyle="rgba(20,24,20,.75)";ctx.lineWidth=7;ctx.strokeText(f.text,0,0);
      ctx.fillStyle=f.color;ctx.fillText(f.text,0,0);
      ctx.restore();ctx.textBaseline="alphabetic";
    }});
}
/* 異常狀態外觀：出血血霧/點穴經絡/毒霧/灼燒/冰凍霜晶/纏繞圈/暈眩星 */
function drawStatusFx(e,x,gy,sc){
  const zPx=(e.z||0)*.92,bodyY=gy-zPx-58*sc,t=G.time;
  ctx.save();
  if(e.bleed>0){ctx.fillStyle="rgba(179,57,43,.30)";
    ctx.beginPath();ctx.ellipse(x,bodyY,34*sc,44*sc,0,0,6.29);ctx.fill();
    ctx.fillStyle="rgba(140,32,24,.85)";
    for(let i=0;i<3;i++){const dx=(i-1)*17*sc,dy=((t*46+i*23)%54)*sc;
      ctx.beginPath();ctx.ellipse(x+dx,bodyY-24*sc+dy,2.6*sc,5*sc,0,0,6.29);ctx.fill();}}
  if(e.poison>0){ctx.fillStyle="rgba(111,174,142,.26)";
    ctx.beginPath();ctx.ellipse(x,bodyY,38*sc,48*sc,0,0,6.29);ctx.fill();
    ctx.strokeStyle="rgba(143,216,174,.8)";ctx.lineWidth=1.8;
    for(let i=0;i<4;i++){const bx=x+Math.sin(t*2.4+i*1.7)*24*sc,
      by=gy-zPx-((t*30+i*27)%96)*sc;
      ctx.beginPath();ctx.arc(bx,by,(3.4+i)*sc,0,6.29);ctx.stroke();}}
  if(e.burn>0){for(let i=-1;i<=1;i++){const fh=(30+Math.sin(t*17+i*2.2)*9)*sc;
    ctx.fillStyle=i===0?"rgba(236,140,64,.82)":"rgba(201,74,56,.72)";
    ctx.beginPath();ctx.moveTo(x+i*15*sc-8*sc,gy-zPx-16*sc);
    ctx.quadraticCurveTo(x+i*15*sc,gy-zPx-16*sc-fh,x+i*15*sc+8*sc,gy-zPx-16*sc);
    ctx.closePath();ctx.fill();}}
  if(e.slow>0){ctx.fillStyle="rgba(180,220,238,.30)";
    ctx.beginPath();ctx.ellipse(x,gy-zPx-8*sc,36*sc,15*sc,0,0,6.29);ctx.fill();
    ctx.fillStyle="rgba(224,244,252,.92)";
    for(let i=0;i<5;i++){const cx=x+(i-2)*15*sc,cy=gy-zPx-(6+((i*13)%22))*sc;
      ctx.save();ctx.translate(cx,cy);ctx.rotate(i*.7);
      ctx.fillRect(-2.4*sc,-7*sc,4.8*sc,14*sc);ctx.restore();}}
  if(e.root>0){ctx.strokeStyle="rgba(154,138,224,.9)";ctx.lineWidth=3.2*sc;
    for(let i=0;i<3;i++){ctx.beginPath();
      ctx.ellipse(x,gy-zPx-(8+i*13)*sc,(30-i*4)*sc,9*sc,0,t*2.6+i,t*2.6+i+4.8);ctx.stroke();}}
  if(e.stun>0&&e.exhausted<=0){ctx.fillStyle="#ffd76a";
    ctx.font=`${15*sc}px 'Noto Serif TC'`;ctx.textAlign="center";
    for(let i=0;i<3;i++){const a=t*5.2+i*2.09;
      ctx.fillText("✦",x+Math.cos(a)*25*sc,gy-zPx-122*sc+Math.sin(a)*7*sc);}}
  if(e.vuln>0||e.mark>0){ /* 點穴定身：金色光點與經絡線 */
    ctx.strokeStyle="rgba(255,215,106,.75)";ctx.lineWidth=1.8;ctx.setLineDash([4,4]);
    ctx.beginPath();ctx.moveTo(x,gy-zPx-104*sc);ctx.lineTo(x,gy-zPx-24*sc);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle="#ffd76a";
    [96,74,52,32].forEach((h,i)=>{const pulse=1+Math.sin(t*7+i)*.25;
      ctx.beginPath();ctx.arc(x+(i%2?7:-7)*sc,gy-zPx-h*sc,3.4*pulse*sc,0,6.29);ctx.fill();});}
  ctx.restore();
}
function skillDmg(mult){return G.sect.dmg*2.1*mult*(1+meridianLv("du")*.09+G.gear.dmgPct+(G.level-1)*.045+xinfaVal("dmg"));}
function controlMult(){return (styleInfo().active&&styleInfo().path==="rou"?1.4:1)*(1+xinfaVal("control"));}

/* ================= 傷害 / 架勢 / 擊殺 ================= */
function postureHit(e,amount){
  if(e.exhausted>0||e.hp<=0)return;
  const st=styleInfo();
  if(st.active&&st.path==="zhong")amount*=1.6;
  e.posture-=amount;e.postureT=3;
  if(e.posture<=0){e.posture=0;e.exhausted=3.6;e.state="chase";e.windup=0;
    floater(e.x,e.y-e.r-34,"氣竭！","#ffd76a",22);shatterFx(e.x,e.y,"#ffd76a");
    calliFx("破勢","#ffd76a",30,e.x,e.y);
    toast(`<b>${e.name}</b> 架勢崩潰、氣竭倒地——靠近按 <b>F</b> 處決！`);}
}
function hitEnemy(e,dmg,opts){
  opts=opts||{};if(e.hp<=0)return 0;
  const gm0=opts.gemMods||{};
  let crit=opts.critForce||Math.random()<effCrit()+(gm0.crit||0);
  if(opts.noCrit)crit=false;
  let d=dmg*(crit?1.7+meridianLv("qijing")*.15+xinfaVal("critDmg")+((G.supportFlags||{}).critDmg||0)+(gm0.critDmg||0)+(G.flowFull>0&&G.flowPath==="feng"?.6:0):1);
  if(e.z>14&&gm0.airDmg)d*=1+gm0.airDmg; /* 浮空訣：對浮空敵人加傷 */
  if(e.freeze>0)d*=1.15; /* 冰凍：受傷加深 */
  if(!opts.ignoreDef)d=Math.max(1,d-Math.max(0,(e.def||0)-e.armorBreak*3));
  if(e.vuln>0)d*=1.35;
  if(e.exhausted>0)d*=1.25;
  e.hp-=d;e.flash=.12;sfxHit(crit);
  floater(e.x+rand(-12,12),e.y-e.r-12,Math.round(d)+(crit?" 暴":""),crit?"#ffd76a":"#f5ead0",crit?23:15);
  if(opts.noHitstop){if(Math.random()<.5)spawnMat(e.x,e.y,"spark",2,signOf(e.x-G.player.x),.7);}
  else hitSparkFx(e,crit);
  if(opts.knock){const sg=opts.knockAngle!=null?signOf(Math.cos(opts.knockAngle)):signOf(e.x-G.player.x);
    const resist=e.boss?.25:e.elite?.55:1;
    e.vx+=sg*opts.knock*resist;
    e.vy+=clamp(e.y-G.player.y,-40,40)*1.1*resist; /* 深度方向僅輕微推擠 */}
  if(opts.launch&&!e.boss){e.vz=Math.max(e.vz,opts.launch);e.stun=Math.max(e.stun,.85*controlMult());}
  if(opts.juggle&&!e.boss&&e.z>8){e.vz=Math.max(e.vz,opts.juggle);e.stun=Math.max(e.stun,.5);}
  if(!opts.noHitstop)G.hitstop=Math.max(G.hitstop,crit?.05:.03);
  if(opts.posture)postureHit(e,opts.posture);
  if(opts.gemMods){const m=opts.gemMods;
    const sdur=1+(m.statusDur||0); /* 異常持續延長 */
    if(m.bleed){e.bleed=Math.max(e.bleed,3*m.bleed*sdur);spawnMat(e.x,e.y,"mist",6,1,.8);}
    if(m.poison){e.poison=Math.max(e.poison,3*m.poison*sdur);spawnMat(e.x,e.y,"mist",6,1,.7,"#6fae8e");}
    if(m.burn){e.burn=Math.max(e.burn||0,3*m.burn*sdur);spawnMat(e.x,e.y,"ember",8,1,.9);}
    if(m.freezeChance&&Math.random()<m.freezeChance&&!e.boss){
      e.freeze=Math.max(e.freeze||0,(m.freezeDur||.9)*sdur*(e.elite?.55:1));
      e.slow=Math.max(e.slow,e.freeze);e.windup=0;e.windColor=null;
      spawnMat(e.x,e.y,"frost",9,1,.9,"#bfe3f2");
      airRing(e.x,e.y,(e.z||0)+72,42,"#bfe3f2",.5);
      floater(e.x,e.y-52,"冰凍！","#bfe3f2",15);}
    if(m.stunChance&&Math.random()<m.stunChance){e.stun=Math.max(e.stun,1.1*controlMult());
      airRing(e.x,e.y,(e.z||0)+104,30,"#ffd76a",.4);}
    if(m.innerGain)G.player.inner=Math.min(maxInner(),G.player.inner+m.innerGain);
    if(m.jingqiGain)G.jingqi=clamp(G.jingqi+m.jingqiGain,0,100);
    if(m.lifesteal)G.player.hp=Math.min(maxHp(),G.player.hp+d*m.lifesteal);
    if(m.flowGain)flowGain(m.flowGain);}
  if(G.sect.id==="tang"&&Math.random()<.22)e.poison=Math.max(e.poison,3); /* 唐門被動：淬毒針囊 */
  G.combo++;G.comboTimer=2.2;G.jingqi=clamp(G.jingqi+.6,0,100);
  if(G.buffs.rage>0)G.player.hp=Math.min(maxHp(),G.player.hp+d*.06);
  if(e.hp<=0)killEnemy(e);
  return d;
}
function killEnemyBase(e){
  sfxKill();
  G.kills++;G.gold+=irand(6,14)+(e.elite?irand(30,60):0)+(e.boss?180:0);
  G.jingqi=clamp(G.jingqi+6,0,100);
  inkSplashFx(e.x,e.y,!!(e.elite||e.boss));burst(e.x,e.y,"#b3392b",12,190);
  dustPuff(e.x,e.y,8,signOf(e.x-G.player.x));
  gainXp(e.xp);
  const drop=(kind,data)=>G.drops.push({x:e.x+rand(-30,30),y:beltY(e.y+rand(-26,26)),kind,data,t:0});
  if(e.elite||e.boss){const inst=makeWeapon(choice(WEAPONS).id,rollRarity(e.boss?.14:.06));drop("weapon",inst);}
  else if(Math.random()<.10){const inst=makeWeapon(choice(WEAPONS).id,rollRarity(0));drop("weapon",inst);}
  if(Math.random()<.16)drop("potion");
  if(Math.random()<(e.elite?.8:.07))drop("gear",rollGear(e.elite));
  gainGemXp(1);
  if((e.elite&&Math.random()<.7)||e.boss)drop("gem",rollGem(e.boss));
  else if(Math.random()<.05)drop("gem",rollGem(false));
  if(e.boss){banner("高手授首",e.name);unlockReward("擊敗高手，偷師得藝");G.bossRef=null;
    G.player.hp=Math.min(maxHp(),G.player.hp+maxHp()*.25);}
  else if(e.elite&&Math.random()<.55)unlockReward("擊敗精英，偷師得藝");
  updateHud();
}
function rollGear(elite){
  const kinds=[
    {name:"金絲軟甲",apply:()=>G.gear.def+=elite?4:2,desc:"護甲提升"},
    {name:"虎力護腕",apply:()=>G.gear.dmgPct+=elite?.09:.05,desc:"傷害提升"},
    {name:"神行靴",apply:()=>G.gear.speedPct+=elite?.07:.04,desc:"移速提升"},
    {name:"鷹眼戒",apply:()=>G.gear.crit+=elite?.05:.03,desc:"暴擊提升"},
    {name:"玄鐵護心鏡",apply:()=>{G.gear.hp+=elite?50:28;G.player.hp+=elite?50:28;},desc:"氣血上限提升"},
  ];
  return choice(kinds);
}
function gainXp(n){
  G.xp+=n;
  while(G.xp>=G.xpNext){G.xp-=G.xpNext;G.level++;G.xpNext=Math.round(G.xpNext*1.45);G.meridianPts++;
    G.player.hp=Math.min(maxHp(),G.player.hp+maxHp()*.3);G.player.inner=maxInner();
    banner("功力精進","Lv."+G.level+" · 經脈修為點 +1（按 M 修煉）");
    burst(G.player.x,G.player.y,"#e0b95c",30,220);}
}
function damagePlayerBase(amount,opts){
  opts=opts||{};const p=G.player;
  if(p.dead||p.invuln>0)return "miss";
  const color=opts.color||"normal";
  /* 卸勢：點按格擋的窗口內，金光不可卸 */
  if(p.deflectT>0&&color!=="gold"){
    p.deflectT=0;G.perceptWindow=1.6;flowGain(20);
    G.slowmo=Math.max(G.slowmo,.5);G.hitstop=Math.max(G.hitstop,.07);
    floater(p.x,p.y-46,"卸勢！","#7fd8b8",22);sfxDeflect();
    spawnMat(p.x+p.faceSign*34,p.y,"spark",20,p.faceSign,1.5);
    airRing(p.x,p.y,p.z+60,66,"#7fd8b8",.48);domeFx("#7fd8b8");
    ghostAt(p.x-p.faceSign*30,p.y,p.z,p.faceSign);
    if(opts.attacker&&opts.attacker.hp>0){postureHit(opts.attacker,color==="red"?150:80);
      opts.attacker.stun=Math.max(opts.attacker.stun,.5);}
    toast("卸勢成功！按 <b>F</b> 感知反制。");
    return "deflect";
  }
  if(p.z>92&&color!=="gold"&&!opts.antiAir)return "miss"; /* 跳躍躍過地面攻擊；金光為對空招，須換位/輕功 */
  if(p.blocking||G.buffs.block>0){
    const postMax=100+xinfaVal("posture");
    let drain=amount*.9*(color==="red"?2.2:1)*(1-xinfaVal("block"))*(G.sect.id==="staff"?.65:1); /* 少林被動：羅漢體 */
    if(color==="gold"){drain=postMax+50;}
    p.posture-=drain;
    if(p.posture<=0){p.posture=0;p.stagger=1.3;p.blocking=false;
      floater(p.x,p.y-46,"架勢崩潰！","#ff8a70",22);banner("架勢崩潰","快閃避拉開距離");}
    if((G.supportFlags||{}).reflect&&opts.attacker&&opts.attacker.hp>0){
      postureHit(opts.attacker,34);hitEnemy(opts.attacker,skillDmg(.55),{noCrit:true,knock:180,knockAngle:Math.atan2(opts.attacker.y-p.y,opts.attacker.x-p.x)});
      floater(p.x,p.y-58,"反震！","#ecd28a",15);}
    const chip=color==="gold"?amount:color==="red"?amount*.45:amount*.15;
    applyPlayerHp(chip,opts);
    spawnMat(p.x+p.faceSign*36,p.y,"spark",10,p.faceSign,1.1);domeFx("#ecd28a");sfxBlock();
    return "block";
  }
  if(G.buffs.stance>0&&Math.random()<.45){
    floater(p.x,p.y-46,"醉步閃避","#a8d8c8",18);ghostAt(p.x,p.y,p.z,p.faceSign);
    const n=nearestEnemy(120);if(n)hitEnemy(n,skillDmg(1.1),{knock:260,posture:30});
    return "dodge";
  }
  applyPlayerHp(amount,opts);
  return "hit";
}
function applyPlayerHp(amount,opts){
  const p=G.player;
  let d=Math.max(1,amount-G.gear.def-xinfaVal("def"));
  if(G.buffs.jinzhong>0)d*=.3;
  p.hp-=d;p.hurtT=.25;G.shake=Math.max(G.shake,5);sfxHurt();
  floater(p.x,p.y-40,"-"+Math.round(d),"#ff8a70",17);
  if(opts.knockAngle!=null&&G.buffs.jinzhong<=0){p.vx+=signOf(Math.cos(opts.knockAngle))*240;
    if(opts.color==="gold"&&p.z<=0)p.vz=Math.max(p.vz,300);}
  if(p.hp<=0&&!p.dead){p.hp=0;p.dead=true;G.dead=true;setTimeout(showDeath,700);}
  updateHud();
}
function showDeathBase(){
  openModal(`<div class="death-box"><div class="big">俠 骨 已 寒</div>
   <p>${G.sect.name} 倒在${AREAS[G.areaIdx].name}，第 ${G.wave} 段。<br>斬敵 ${G.kills} · Lv.${G.level} · 流派「${styleInfo().name}」<br>江湖路遠，捲土重來未可知。</p>
   <div class="shop-row" style="justify-content:center">
     <button class="small-btn red" id="retryBtn">重出江湖（同門派）</button>
     <button class="small-btn" id="reselectBtn">另擇門派</button></div></div>`);
  $("#retryBtn").onclick=()=>{closeModal();startGame(SECTS.indexOf(G.sect));};
  $("#reselectBtn").onclick=()=>{closeModal();document.body.classList.remove("playing");G=null;renderSelect();};
}

/* ================= 武器揮擊（輕擊文法） ================= */
function applyWeaponSpecial(e,def,dmg){
  const cm=controlMult(),p=G.player;
  const toPlayer=signOf(p.x-e.x),resist=e.boss?.15:e.elite?.4:1;
  switch(def.special){
    case "bleed":e.bleed=Math.max(e.bleed,3);spawnMat(e.x,e.y,"mist",7,-toPlayer,.9);break;
    case "hookdrag": /* 戟鉤拖拽：拖向自己並對齊深度 */
      e.vx+=toPlayer*340*resist;e.vy+=(p.y-e.y)*3.2*resist;tetherFx(e,"#a87c2f","hook");break;
    case "pull": /* 鉤：把遠處敵人扯到面前 */
      e.vx+=toPlayer*620*resist;e.vy+=(p.y-e.y)*4.2*resist;
      e.stun=Math.max(e.stun,.45*cm);tetherFx(e,"#7fa8c8","hook");break;
    case "grab": /* 抓：擒拿扯近、鎖脈吸血，第三段摔投 */
      e.vx+=toPlayer*520*resist;e.vy+=(p.y-e.y)*4.2*resist;
      e.stun=Math.max(e.stun,.7*cm);p.hp=Math.min(maxHp(),p.hp+dmg*.12);
      tetherFx(e,"#7fd8b8","line");slashFx(e.x,e.y,-toPlayer,"#a8d8c8",false);
      if(p.comboStep===2&&!e.boss){e.vz=Math.max(e.vz,460);e.vx+=-toPlayer*380;
        floater(e.x,e.y-60,"擒拿摔投！","#e8cf96",16);}
      break;
    case "launch":if(!e.boss){e.vz=Math.max(e.vz,500);e.stun=Math.max(e.stun,.95*cm);updraftFx(e.x,e.y,"#8fc7dd");}break; /* 叉挑飛 */
    case "armorbreak":e.armorBreak=Math.min(6,e.armorBreak+1);spawnMat(e.x,e.y,"chip",8,-toPlayer,1.1);break;
    case "entangle": /* 鞭纏繞拉扯：定身並往回拖 */
      e.root=Math.max(e.root,1.15*cm);e.vx+=toPlayer*190*resist;e.vy+=(p.y-e.y)*2.4*resist;
      tetherFx(e,"#9a8ae0","coil");break;
    case "stun":if(Math.random()<.28){e.stun=Math.max(e.stun,.8*cm);airRing(e.x,e.y,(e.z||0)+104,28,"#ffd76a",.4);}break;
    case "quake": /* 錘砸地：震波削架勢、機率震暈 */
      postureHit(e,26);if(Math.random()<.4)e.stun=Math.max(e.stun,.6*cm);
      G.shake=Math.max(G.shake,4);groundRing(e.x,e.y,64,"#e0654a",.45,3);break;
    case "shockwave":postureHit(e,14);airRing(e.x,e.y,(e.z||0)+54,40,"#c9a24a",.38);break;
    case "orbit": /* 流星環帶：向外甩出 */
      e.vx+=signOf(e.x-p.x)*160*resist;spawnMat(e.x,e.y,"spark",5,signOf(e.x-p.x),1);break;
  }
}
/* dy 掃掠判定擴展：範圍攻擊（迴旋/震地/橫掃/全周/範圍標籤）出招時
   沿深度道掃過，判定深度半寬隨掃掠量擴展，中心跟隨 p.y（skelApplyDy
   已把人物移到掃掠道上）。回傳額外深度半寬（腰帶單位）。 */
function dySweepOf(def,arcDeg,o){
  o=o||{};
  if(o.dySweep!=null)return o.dySweep;
  const tags=o.tags||[];
  if(arcDeg>=300||def.special==="orbit"||def.special==="spin3")return 46;
  if(def.special==="quake"||def.special==="shockwave")return 38;
  if(tags.includes("範圍"))return 36;
  if(arcDeg>=130)return 32;
  if(arcDeg>=105)return 22;
  return 0;
}
function meleeSwing(o){
  /* o: {angle,range,arc,dmgMult,knock,postureMult,critForce,weaponDef,baseDmg,flow,launch,root,stun,tags}
     tags：招式標籤，輔助寶石只強化標籤吻合的招式（基礎招與寶石招皆可被支援） */
  const p=G.player,def=o.weaponDef||curWeapon().def;
  const tm=o.tags?supportTagMods(o.tags):null;
  const range=(o.range||def.range)*(tm?1+tm.range:1),arcDeg=Math.min(360,(o.arc||def.arc)*(tm?1+tm.arc:1));
  const sg=o.angle!=null?signOf(Math.cos(o.angle)):p.faceSign;
  const both=arcDeg>=300;
  const dySweep=dySweepOf(def,arcDeg,o);
  /* 招式 depth 欄位進判定：輕擊段位深度寬窄有別（槍扎窄、掃槍寬） */
  const depthHalf=(both?130:o.depth!=null?o.depth:
    clamp(20+arcDeg*.30,26,118))+dySweep;
  p._lastDySweep=dySweep; /* 扇形轉深度寬度＋dy 掃掠擴展 */
  p.swingT=.22;p.swingDir=sg>0?0:Math.PI;p.swingSign=sg;p.swingWeapon=def;
  p.face=sg>0?0:Math.PI;p.faceSign=sg;p.swingStep=o.fxStep||0;
  spawnSwingFx(def,{sign:sg,step:o.fxStep||0,power:o.fxPower||0,kind:o.fxKind||"light",
    range,empowered:o.fxEmpowered});
  tagFx(o.tags,def,tm);
  let hits=0;
  G.enemies.slice().forEach(e=>{
    if(e.hp<=0)return;
    const dx=e.x-p.x,dy=Math.abs(e.y-p.y);
    let inZone;
    if(def.special==="orbit"&&!o.ignoreOrbit)
      inZone=Math.abs(dx)>58&&Math.abs(dx)<range+e.r&&dy<86+dySweep; /* 流星環帶＋dy掃掠：近身打不到，左右皆可 */
    else if(both)inZone=Math.abs(dx)<range+e.r&&dy<depthHalf+e.r*.5;
    else inZone=dx*sg>-24&&dx*sg<range+e.r&&dy<depthHalf+e.r*.5;
    if(!inZone)return;
    if(e.z>p.z+135||p.z>e.z+165)return; /* 高度判定：地面招打不到高空，空中招太高也打不到地面 */
    let mult=o.dmgMult||1;
    if(def.special==="execute"&&e.hp<e.maxHp*.3)mult*=1.9;
    if(def.special==="chargebonus"&&(Math.abs(p.vx)>150||p.invuln>0||p.z>10))mult*=1.55;
    const dmg=(o.baseDmg||effBaseDmg())*mult*(tm?1+tm.dmg:1);
    const dealt=hitEnemy(e,dmg,{knock:(o.knock!=null?o.knock:def.knock)*(def.special==="chargebonus"&&mult>1.4?1.6:1),
      knockAngle:both?signOf(dx)>0?0:Math.PI:p.face,posture:(16+def.dmg*10)*(o.postureMult||1)*(tm?1+tm.posture:1),critForce:o.critForce,
      ignoreDef:def.special==="piercearmor",gemMods:tm,
      launch:o.launch||(def.special==="launch"?500:0),
      juggle:p.z>10?330:0});
    if(o.root)e.root=Math.max(e.root,o.root*controlMult());
    if(o.stun)e.stun=Math.max(e.stun,o.stun*controlMult());
    applyWeaponSpecial(e,def,dealt);hits++;
  });
  if(def.special==="shockwave"&&!o.noShock){
    /* 鏜震波：橫向外緣的深度帶內敵人被震退 */
    G.enemies.forEach(e=>{if(e.hp<=0)return;const dx=(e.x-p.x)*sg;
      if(dx>=range&&dx<range+78&&Math.abs(e.y-p.y)<depthHalf+16){
        e.vx+=sg*280;postureHit(e,10);}});
    burst(p.x+sg*range,p.y,"#e2d5ae",12,180);
    addFx({type:"wave",x:p.x+sg*range,y:p.y,vx:sg*340,r:64,color:"#c9a24a",max:.42,width:3.4});
  }
  if(def.special==="quake"&&hits>0)dustPuff(p.x+sg*range*.7,p.y,10,sg);
  if(hits>0)flowGain((o.flow||4)*hits);
  return hits;
}
function lightAttackBase(){
  const p=G.player;if(p.dead||p.stagger>0||p.blocking||G.charge||G.heavyCharge)return;
  if(p.atkCd>0)return;
  const def=curWeapon().def,mv=movesOf(def),baseDmg=effBaseDmg();
  const air=p.z>10;
  /* 衝刺攻擊：輕功/閃避後短窗口內輕擊，形態由武器決定 */
  if(!air&&G.dashWindow>0){
    G.dashWindow=0;p.atkCd=swingCd()*1.15;p.comboStep=0;p.comboT=G.sect.id==="fist"?1.7:1.1;
    dashBelt(aimSign()*150,0,.2);
    speedFx(p.x,p.y,aimSign(),11,weaponVfx(def).c);
    const dh=meleeSwing({angle:aimAngle(),range:def.range+34,arc:def.arc+18,dmgMult:1.55,flow:6,tags:["近戰","位移"],fxKind:"dash",fxPower:.35});
    floater(p.x,p.y-50,"衝刺·"+mv.dash,"#a8d8c8",16);G.deriveWindow=Math.max(G.deriveWindow,1.0);
    return dh;
  }
  p.atkCd=swingCd()*(air?.82:1);
  p.comboStep=p.comboT>0?(p.comboStep+1)%3:0;p.comboT=G.sect.id==="fist"?1.7:1.1; /* 丐幫被動：連環步法 */
  const third=p.comboStep===2;
  if(air){p.vz=Math.max(p.vz,-60);p.airCombo++;} /* 空中輕擊短暫滯空，維持浮空連段 */
  const a=aimAngle();
  let arc=def.arc,critForce=false;
  if(def.special==="spin3"&&third){arc=360;deflectProjectiles();}
  if(def.special==="crit"&&third)critForce=true;
  /* 共鳴改變基礎文法：狂意共鳴使第三段改為浮空挑擊 */
  const kuangRes=typeof resonanceLv==="function"&&resonanceLv("kuang")>0;
  if(air)speedFx(p.x,p.y,p.faceSign,7,weaponVfx(def).c2);
  const hits=meleeSwing({angle:a,arc,dmgMult:(third?1.25:1)*(G.swapBuff?1+(G.swapBuffAmt||.5):1)*(air?1.08:1),critForce,flow:4,
    tags:air?["近戰","浮空"]:["近戰"],fxKind:air?"air":(third&&kuangRes?"launch":"light"),
    fxStep:p.comboStep,fxPower:third?.5:0,
    launch:third&&def.special!=="orbit"?(kuangRes?470:300):0});G.swapBuff=false;
  if(def.special==="double"){
    G.pending.push({t:.13,fn:()=>{if(!G.dead)meleeSwing({angle:aimAngle(),dmgMult:.55,flow:2,weaponDef:def,baseDmg,tags:["近戰"],fxStep:1});}});
  }
  /* 連環訣（近戰標籤）：第三段追加一段 */
  if(third&&supportTagMods(["近戰"]).extraHits>0)
    G.pending.push({t:.16,fn:()=>{if(!G.dead)meleeSwing({angle:aimAngle(),dmgMult:.6,flow:2,weaponDef:def,baseDmg,tags:["近戰"],fxStep:2,fxPower:.3});}});
  if(third&&typeof resonanceLv==="function"&&resonanceLv("shou")>0)
    p.posture=Math.min(100+xinfaVal("posture"),p.posture+12); /* 守意共鳴：第三段回架勢 */
  floater(p.x,p.y-44,(air?"空中·":"")+mv.light[p.comboStep],"#e8cf96",third?16:13);
  return hits;
}
function deflectProjectiles(){
  G.projs=G.projs.filter(pr=>{if(pr.friendly)return true;
    burst(pr.x,pr.y,"#ecd28a",6,140);return false;});
}
/* 重擊蓄力 */
function startHeavy(){
  if(!G||G.dead||G.paused||G.heavyCharge||G.player.stagger>0||G.player.blocking)return;
  const p=G.player;
  if(p.z>26){ /* 空中重擊 = 落下攻擊，形態由武器決定 */
    p.fallAtk=true;p.vz=-980;p.faceSign=aimSign();p.face=p.faceSign>0?0:Math.PI;
    speedFx(p.x,p.y,p.faceSign,12,"#ecd28a");ghostAt(p.x,p.y,p.z,p.faceSign);
    floater(p.x,p.y-56,"落下·"+movesOf(curWeapon().def).heavy+"！","#ecd28a",16);return;
  }
  G.heavyCharge={t:0};
}
function releaseHeavy(){
  if(!G||!G.heavyCharge)return;
  const t=G.heavyCharge.t;G.heavyCharge=null;
  const def=curWeapon().def,st=styleInfo();
  const full=G.flowFull>0&&G.flowPath==="zhong";
  const charge=full?1:clamp(t/.9,0,1);
  const a=aimAngle();
  if((G.supportFlags||{}).heavyDash){dashBelt(signOf(Math.cos(a))*190,0,.28);
    floater(G.player.x,G.player.y-56,"移形·"+movesOf(def).heavy+"！","#c8bcf2",16);} /* 移形意圖轉譯為當前武器重擊形態 */
  meleeSwing({angle:a,range:def.range*(1.05+charge*.35),arc:Math.min(360,def.arc*(1.15+charge*.5)),
    dmgMult:(1.35+charge*1.9)*(1+((G.supportFlags||{}).heavyDmg||0)),knock:def.knock*(1.4+charge),postureMult:2.2+charge*2.4,flow:10,tags:["近戰","蓄力","範圍"],fxKind:"heavy",fxPower:charge});
  if(typeof resonanceLv==="function"&&resonanceLv("lei")>0){ /* 雷意共鳴：重擊引發連鎖閃電，改寫重擊文法 */
    G.enemies.filter(e=>e.hp>0&&dist(G.player,e)<300).slice(0,2).forEach((e,i)=>
      G.pending.push({t:.08+i*.08,fn:()=>{if(e.hp>0){boltFx(G.player.x,G.player.y,e.x,e.y,"#ecd28a");
        burst(e.x,e.y,"#ecd28a",12,200);
        hitEnemy(e,skillDmg(.6),{posture:20,noCrit:true});floater(e.x,e.y-42,"雷鏈","#ecd28a",14);}}}));}
  G.player.atkCd=Math.max(G.player.atkCd,.34);
  G.deriveWindow=1.3;
  if(charge>.75){G.shake=Math.max(G.shake,7);burst(G.player.x+signOf(Math.cos(a))*70,G.player.y,PATHS[def.path].color,18,220);
    groundRing(G.player.x+signOf(Math.cos(a))*76,G.player.y,120,PATHS[def.path].color,.6,4.4);
    dustPuff(G.player.x+signOf(Math.cos(a))*76,G.player.y,14,signOf(Math.cos(a)));
    leafBlast(G.player.x,G.player.y,signOf(Math.cos(a)),9);
    if(charge>=.98)flashFx(PATHS[def.path].color);
    if(full)aoeHit(G.player.x,G.player.y,150,.8,{posture:40,knock:300});}
  floater(G.player.x,G.player.y-48,(charge>.75?"蓄滿·":"")+movesOf(def).heavy+"！","#ecd28a",16);
}
/* 武學技（武器綁定） */
function castMartialBase(){
  if(!G||G.dead||G.paused||G.martialCd>0||G.player.stagger>0)return;
  const p=G.player,def=curWeapon().def,a=aimAngle();
  G.martialCd=(def.rhythm==="輕"?5.5:7.5)*skillCdMult();
  G.deriveWindow=1.35;flowGain(8);
  calliFx(def.martial,PATHS[def.path].color,36);
  const sp=def.special;
  if(sp==="pierce"||sp==="chargebonus"){
    speedFx(p.x,p.y,signOf(Math.cos(a)),14,weaponVfx(def).c);
    dashBelt(signOf(Math.cos(a))*230,0,.28);meleeSwing({angle:a,range:def.range+70,arc:44,dmgMult:1.9,postureMult:1.8,flow:6,fxKind:"martial",fxPower:.7});
  }else if(sp==="spin3"||sp==="orbit"){
    deflectProjectiles();
    const bd=effBaseDmg();
    airRing(p.x,p.y,p.z+58,def.range+30,weaponVfx(def).c,.7);
    groundRing(p.x,p.y,def.range+44,weaponVfx(def).c2,.6,3.4);
    [0,.18,.36].forEach((t,i)=>G.pending.push({t,fn:()=>meleeSwing({angle:p.face+i*2.1,arc:360,range:def.range+26,dmgMult:1.05,flow:4,weaponDef:def,baseDmg:bd,tags:["近戰","範圍"],fxKind:"spin",fxStep:i,fxPower:.45})}));
  }else if(sp==="pull"||sp==="grab"){
    const targets=G.enemies.filter(e=>e.hp>0&&dist(p,e)<380).sort((x,y)=>dist(p,y)-dist(p,x)).slice(0,sp==="grab"?1:3);
    targets.forEach(e=>{tetherFx(e,weaponVfx(def).c2,sp==="grab"?"line":"hook");
      e.vx+=signOf(p.x-e.x)*760;e.vy+=(p.y-e.y)*4.6;
      e.stun=Math.max(e.stun,1*controlMult());
      hitEnemy(e,effBaseDmg()*1.3,{posture:36,launch:sp==="grab"?520:0}); /* 抓：扯近後摔投上天 */
      if(sp==="grab")floater(e.x,e.y-62,"分筋錯骨 · 摔投","#e8cf96",15);});
    if(!targets.length)meleeSwing({angle:a,dmgMult:1.4});
  }else if(sp==="quake"||sp==="shockwave"||sp==="armorbreak"){
    G.shake=Math.max(G.shake,9);
    spawnSwingFx(def,{kind:"martial",power:.85,range:def.range+30});
    aoeHit(p.x,p.y,def.range+62,1.7,{posture:55,knock:340,stun:.7});
    groundRing(p.x,p.y,def.range+78,weaponVfx(def).c2,.65,5);
    addFx({type:"cracks",x:p.x,y:p.y,r:def.range+40,color:"#2b2f2b",max:.8,seeds:Array.from({length:8},()=>rand(0,6.28))});
    dustPuff(p.x,p.y,18,p.faceSign);leafBlast(p.x,p.y,p.faceSign,10);
    burst(p.x,p.y,"#c9b18c",24,280);
  }else if(sp==="launch"){
    updraftFx(p.x+p.faceSign*def.range*.7,p.y,weaponVfx(def).c2);
    coneHit(a,def.range+44,74,1.5,{posture:34,launch:true,fxKind:"launch"});
  }else if(sp==="entangle"){
    G.enemies.filter(e=>e.hp>0&&dist(p,e)<340).slice(0,4).forEach(e=>tetherFx(e,"#9a8ae0","coil"));
    coneHit(a,def.range+40,96,1.1,{posture:26,root:1.8,fxKind:"martial"});
  }else if(sp==="execute"){
    slashFx(p.x+p.faceSign*64,p.y,p.faceSign,"#b3392b",true);
    meleeSwing({angle:a,arc:360,dmgMult:1.8,postureMult:1.6,flow:8,fxKind:"spin",fxPower:.7});
  }else{
    /* 連打型武學：三段追擊 */
    const bd2=effBaseDmg();
    [0,.16,.32].forEach((t,i)=>G.pending.push({t,fn:()=>{
      if(G.dead)return;const n=nearestEnemy(300);if(n){p.vx+=signOf(n.x-p.x)*300;p.vy+=(n.y-p.y)*3.4;}
      meleeSwing({angle:aimAngle(),dmgMult:i===2?1.7:1.05,postureMult:1.3,flow:4,weaponDef:def,baseDmg:bd2,tags:["近戰","位移"],
        critForce:sp==="crit"&&i===2,fxKind:"martial",fxStep:i,fxPower:i===2?.65:.25});
      if(sp==="stun"&&i===2){const n2=nearestEnemy(130);if(n2)n2.stun=Math.max(n2.stun,1.2*controlMult());}
    }}));
  }
  updateHud();
}
/* 易武切換（帶易武技，取消後搖） */
function swapWeaponBase(){
  if(!G||G.dead||G.paused||G.swapCd>0)return;
  const st=styleInfo();
  G.activeSlot=G.activeSlot===1?0:1;
  G.swapCd=(st.active&&st.path==="ji")?.65:1.25;
  const p=G.player;p.atkCd=0;G.heavyCharge=null;G.charge=null;
  const def=curWeapon().def,a=aimAngle();
  if(st.active&&st.path==="ji")dashBelt(signOf(Math.cos(a))*110,0,.16);
  ghostAt(p.x,p.y,p.z,p.faceSign);
  const hits=meleeSwing({angle:a,range:def.range+16,arc:Math.min(360,def.arc+26),
    dmgMult:.95*(1+xinfaVal("swap")),postureMult:1.2,flow:8,tags:["近戰","位移"],fxKind:"swap",fxPower:.4});
  airRing(p.x,p.y,p.z+58,72,PATHS[def.path].color,.5);
  groundRing(p.x,p.y,96,PATHS[def.path].color,.5,3);
  G.deriveWindow=1.35;
  if(G.supportFlags&&G.supportFlags.swapBuff){G.swapBuff=true;G.swapBuffAmt=Math.min(1.1,.5*G.supportFlags.swapBuff);}
  buildSkillBar();buildGemBar(); /* 易武 = 整組招式切換：1-4 招、輕/重/派生名稱同步更新 */
  floater(p.x,p.y-52,"易武 · "+((typeof maCurArt==="function"&&maCurArt())?maCurArt().name+"「"+maCurArt().moves.swap.name+"」":def.name+"「"+def.martial+"」"),"#a8d8c8",17);
  burst(p.x,p.y,PATHS[def.path].color,14,180);
  updateHud();
}
/* 派生 / 感知反制 / 處決 */
function doDerive(){
  if(!G||G.dead||G.paused)return;const p=G.player;
  const exhausted=G.enemies.find(e=>e.hp>0&&e.exhausted>0&&dist(p,e)<150);
  if(exhausted){
    const dmg=(exhausted.maxHp*.34+skillDmg(3.2)*(1+xinfaVal("derive")))*(1+((G.supportFlags||{}).execute||0));
    exhausted.exhausted=0;exhausted.posture=exhausted.maxPosture*.6;
    /* 處決演出：閃身貼近、慢動作、命中停頓、大弧光 */
    p.x=clampStageX(exhausted.x-signOf(exhausted.x-p.x||1)*54);p.y=exhausted.y;p.z=Math.max(p.z,26);p.vz=Math.max(p.vz,240);
    p.faceSign=signOf(exhausted.x-p.x);p.face=p.faceSign>0?0:Math.PI;
    p.swingT=.3;p.swingSign=p.faceSign;p.swingWeapon=curWeapon().def;
    G.slowmo=Math.max(G.slowmo,.55);G.hitstop=Math.max(G.hitstop,.12);
    floater(exhausted.x,exhausted.y-56,"處決！","#ff7a5c",28);sfxExecute();
    slashFx(exhausted.x,exhausted.y,p.faceSign,
      (G.supportFlags||{}).execute?"#b3392b":"#f5ead0",true);
    addFx({type:"inkvig",max:.8});inkSplashFx(exhausted.x,exhausted.y,true);
    spawnSwingFx(curWeapon().def,{kind:"derive",power:1,step:2,range:curWeapon().def.range+26});
    burst(exhausted.x,exhausted.y,"#b3392b",30,320);burst(exhausted.x,exhausted.y,"#f5ead0",14,240);
    G.shake=Math.max(G.shake,11);
    hitEnemy(exhausted,dmg,{ignoreDef:true,noCrit:true,knock:460,launch:exhausted.boss?0:380,noHitstop:true});
    p.hp=Math.min(maxHp(),p.hp+maxHp()*.08);flowGain(24);updateHud();return;
  }
  const path=curWeapon().def.path;
  const empowered=(G.flow[path]||0)>=30;
  if(G.perceptWindow>0){
    G.perceptWindow=0;const n=nearestEnemy(340);
    if(n){dashBelt(clamp(n.x-p.x,-210,210),clamp(n.y-p.y,-70,70),.22);}
    ghostAt(p.x,p.y,p.z,p.faceSign);airRing(p.x,p.y,p.z+60,80,"#7fd8b8",.55);
    meleeSwing({angle:aimAngle(),arc:150,dmgMult:2.1*(1+xinfaVal("derive")),postureMult:2.6,critForce:true,flow:10,tags:["近戰","卸勢"],fxKind:"derive",fxPower:.85,fxEmpowered:true});
    floater(p.x,p.y-52,"感知反制·"+movesOf(curWeapon().def).counter+"！","#7fd8b8",19);return;
  }
  if(G.deriveWindow<=0){toast("派生窗口未開——先施展武學技、重擊或易武，再同鍵再按追擊。");return;}
  G.deriveWindow=0;
  if(empowered)G.flow[path]-=30;
  const mult=(empowered?1.65:1)*(1+xinfaVal("derive")+((G.supportFlags||{}).deriveDmg||0));
  const st=styleInfo(),def=curWeapon().def,mv=movesOf(def),mast=isMastery(def.id),bd=effBaseDmg();
  const dName=deriveName(def);
  /* 派生形態由武器物理決定（special），名稱為該武器派生招；偏好武器解鎖專屬派生（追加一段） */
  const sp=def.special;
  if(sp==="quake"||sp==="shockwave"||sp==="armorbreak"){
    G.shake=Math.max(G.shake,8);
    spawnSwingFx(def,{kind:"derive",power:.8,empowered});
    aoeHit(p.x,p.y,165,1.55*mult*weaponSkillMult(def),{posture:60,knock:380,stun:.6});
    groundRing(p.x,p.y,178,PATHS[def.path].color,.6,4.6);
    dustPuff(p.x,p.y,16,p.faceSign);leafBlast(p.x,p.y,p.faceSign,9);
    burst(p.x,p.y,PATHS[def.path].color,20,260);
  }else if(sp==="pull"||sp==="grab"||sp==="hookdrag"||sp==="entangle"){
    G.enemies.forEach(e=>{if(e.hp>0&&dist(p,e)<340){
      tetherFx(e,weaponVfx(def).c2,sp==="entangle"?"coil":"hook");
      e.vx+=signOf(p.x-e.x)*540;e.vy+=(p.y-e.y)*3.8;
      if(sp==="entangle")e.root=Math.max(e.root,1.1*controlMult());else e.stun=Math.max(e.stun,.7*controlMult());}});
    G.pending.push({t:.2,fn:()=>meleeSwing({angle:aimAngle(),arc:def.arc+30,dmgMult:1.45*mult,postureMult:1.5,flow:6,weaponDef:def,baseDmg:bd,tags:["近戰","位移"],fxKind:"derive",fxPower:.6,fxEmpowered:empowered})});
  }else if(sp==="launch"){
    updraftFx(p.x+p.faceSign*def.range*.7,p.y,weaponVfx(def).c2);
    meleeSwing({angle:aimAngle(),arc:def.arc+24,range:def.range+30,dmgMult:1.5*mult,postureMult:1.6,flow:6,launch:540,tags:["近戰","浮空"],fxKind:"launch",fxPower:.6,fxEmpowered:empowered});
  }else if(sp==="orbit"||sp==="spin3"){
    deflectProjectiles();
    airRing(p.x,p.y,p.z+58,def.range+26,weaponVfx(def).c,.6);
    meleeSwing({angle:aimAngle(),arc:360,range:def.range+24,dmgMult:1.45*mult,postureMult:1.4,flow:6,tags:["近戰","範圍"],fxKind:"spin",fxPower:.6,fxEmpowered:empowered});
  }else if(sp==="pierce"||sp==="chargebonus"){
    speedFx(p.x,p.y,aimSign(),13,weaponVfx(def).c);
    dashBelt(aimSign()*190,0,.2);
    meleeSwing({angle:aimAngle(),arc:52,range:def.range+70,dmgMult:1.8*mult,postureMult:1.8,flow:6,tags:["近戰","位移"],fxKind:"derive",fxPower:.7,fxEmpowered:empowered});
  }else{
    speedFx(p.x,p.y,aimSign(),11,weaponVfx(def).c);
    dashBelt(aimSign()*160,0,.2);
    meleeSwing({angle:aimAngle(),arc:def.arc+20,dmgMult:1.75*mult,postureMult:1.6,critForce:st.active&&st.path==="feng",flow:6,tags:["近戰","位移"],fxKind:"derive",fxPower:.65,fxEmpowered:empowered});
  }
  if(mast) /* 偏好武器專屬派生：追加一段武器形態追擊 */
    G.pending.push({t:.24,fn:()=>{if(!G.dead)meleeSwing({angle:aimAngle(),arc:def.arc+16,dmgMult:1.05*mult,postureMult:1.3,flow:5,weaponDef:def,baseDmg:bd,tags:["近戰","位移"],fxKind:"derive",fxStep:2,fxPower:.5,fxEmpowered:true});}});
  if(typeof resonanceLv==="function"&&resonanceLv("ying")>0) /* 影意共鳴：派生召殘影重演 */
    G.pending.push({t:.38,fn:()=>{if(!G.dead){burst(p.x,p.y,"#9a8ae0",14,170);
      ghostAt(p.x-p.faceSign*34,p.y,p.z,p.faceSign,def.id,"#4a4468");
      meleeSwing({angle:aimAngle(),arc:def.arc,dmgMult:.7*mult,flow:3,weaponDef:def,baseDmg:bd,tags:["近戰","位移"],fxKind:"derive",fxStep:1,fxPower:.35});
      floater(p.x,p.y-46,"殘影派生","#c8bcf2",14);}}});
  calliFx((mast?"偏好追擊·":"")+dName,PATHS[def.path].color,30);
  updateHud();
}
/* 格擋 / 卸勢 */
function pressBlock(){
  if(!G||G.dead||G.paused)return;const p=G.player;
  const st=styleInfo();
  p.blocking=true;domeFx("#7fd8b8");
  p.deflectT=.30*(1+xinfaVal("deflect")+((G.supportFlags||{}).deflect||0))*(st.active&&st.path==="rou"?1.35:1)*(G.sect.id==="sword"?1.3:1); /* 華山被動：劍心通明 */
}
function releaseBlock(){if(G)G.player.blocking=false;}

/* ================= 通用命中形狀 ================= */
function aoeHit(x,y,r,mult,opts){
  /* 腰帶橢圓範圍：橫向半徑 r，深度半寬約 r/2.6 */
  opts=opts||{};let hits=0;
  /* dy 掃掠：大範圍震地/迴旋的深度橢圓隨掃掠擴展（除數變小） */
  const dySweep=opts.dySweep!=null?opts.dySweep:(r>=130?36:r>=105?22:0);
  const dyScale=2.6/(1+dySweep/70);
  G.enemies.slice().forEach(e=>{if(e.hp<=0)return;
    const dx=e.x-x,dy=(e.y-y)*dyScale;
    if(Math.hypot(dx,dy)>r+e.r)return;
    if(opts.groundOnly&&e.z>110)return;
    hitEnemy(e,skillDmg(mult),{knock:opts.knock||0,knockAngle:dx>=0?0:Math.PI,
      posture:opts.posture||0,ignoreDef:opts.ignoreDef,gemMods:opts.gemMods,
      launch:opts.launch?470:0});
    if(opts.stun)e.stun=Math.max(e.stun,opts.stun*controlMult());
    if(opts.root)e.root=Math.max(e.root,opts.root*controlMult());
    hits++;});
  return hits;
}
function coneHit(angle,range,arcDeg,mult,opts){
  /* 前方命中帶：橫向 range + 深度寬度（arcDeg 轉換） */
  opts=opts||{};const p=G.player;let hits=0;
  const sg=signOf(Math.cos(angle)),both=arcDeg>=300;
  const depthHalf=(both?130:clamp(20+arcDeg*.30,26,118))+
    dySweepOf(curWeapon().def,arcDeg,opts); /* dy 掃掠擴展 */
  p.swingT=.22;p.swingDir=sg>0?0:Math.PI;p.swingSign=sg;p.swingWeapon=curWeapon().def;
  p.face=sg>0?0:Math.PI;p.faceSign=sg;p.swingStep=opts.fxStep||0;
  spawnSwingFx(curWeapon().def,{sign:sg,kind:opts.fxKind||"martial",
    step:opts.fxStep||0,power:opts.fxPower!=null?opts.fxPower:.5,range});
  G.enemies.slice().forEach(e=>{if(e.hp<=0)return;
    const dx=e.x-p.x;
    const inZone=(both?Math.abs(dx)<range+e.r:(dx*sg>-24&&dx*sg<range+e.r))&&Math.abs(e.y-p.y)<depthHalf+e.r*.5;
    if(!inZone||e.z>p.z+150||p.z>e.z+180)return;
    hitEnemy(e,skillDmg(mult),{knock:opts.knock||180,knockAngle:both?(dx>=0?0:Math.PI):p.face,
      posture:opts.posture||22,gemMods:opts.gemMods,launch:opts.launch?480:0});
    if(opts.root)e.root=Math.max(e.root,opts.root*controlMult());
    if(opts.stun)e.stun=Math.max(e.stun,opts.stun*controlMult());
    hits++;});
  return hits;
}
function clampStageX(x){
  if(!G)return x;
  const lo=G.locked?G.segLeft+26:G.segLeft+26;
  const hi=G.locked?G.segRight-26:G.gateX+160;
  return clamp(x,lo,hi);
}
function dashBelt(dx,dyDepth,invuln){
  const p=G.player,ox=p.x,oy=p.y;
  /* dy 選道：位移招未指定深度時，出招瞬間按住 W/S 換道
     （位移仍只來自招式本身，方向鍵只選落點深度帶） */
  if(!dyDepth&&Math.abs(dx)>70&&typeof input!=="undefined"&&input.keys){
    if(input.keys["KeyW"]||input.keys["ArrowUp"])dyDepth=-42;
    else if(input.keys["KeyS"]||input.keys["ArrowDown"])dyDepth=42;
  }
  p.x=clampStageX(p.x+dx);p.y=beltY(p.y+(dyDepth||0));
  if(dx)p.faceSign=signOf(dx),p.face=p.faceSign>0?0:Math.PI;
  p.invuln=Math.max(p.invuln,invuln||.18);
  const moved=Math.hypot(p.x-ox,(p.y-oy)*2);
  if(moved>64){ /* 位移殘影分身 + 速度線 */
    const ghosts=VFX_Q===0?1:moved>190?3:2;
    for(let i=0;i<ghosts;i++){const t=i/(ghosts);
      ghostAt(ox+(p.x-ox)*t,oy+(p.y-oy)*t,p.z,p.faceSign);}
    if(moved>130)speedFx((ox+p.x)/2,(oy+p.y)/2,p.faceSign,10,G.sect.trim);}
  burst(ox,oy,G.sect.trim,8,140);burst(p.x,p.y,G.sect.trim,8,140);
  return{x:ox,y:oy};
}
function dashPlayer(angle,distPx,invuln){
  return dashBelt(signOf(Math.cos(angle))*distPx,0,invuln);
}
function spawnProj(o){
  const pr=Object.assign({r:7,t:0,life:1.6,friendly:true,pierce:false,hitSet:new Set(),z:46,vz:0},o);
  pr.y=beltY(pr.y);
  G.projs.push(pr);return pr;
}
