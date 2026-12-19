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
      t:rand(.55,1.15),max:1.15,color,r:rand(3.2,7),kind:kind||"dot",rot:rand(0,6.28),vr:rand(-9,9)});}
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
let VFX_OFF=false; /* 效能分級第四檔：全關（只留骨架動作與判定提示） */
const VFX_LABEL=["低","中","高"];
function vfxLabel(){return VFX_OFF?"關":VFX_LABEL[VFX_Q];}
function cycleVfx(){ /* 低→中→高→關→低 */
  if(VFX_OFF){VFX_OFF=false;VFX_Q=0;}
  else if(VFX_Q<2)VFX_Q++;
  else{VFX_OFF=true;if(G){G.fx=[];G.particles=[];}}
  return vfxLabel();}
function vfxN(n){if(VFX_OFF)return 0;return Math.max(1,Math.round(n*[.7,1.15,1.6][VFX_Q]));} /* 範例密度：數量先拉到看得見 */
function capParticles(){if(!G)return;const cap=VFX_OFF?0:[500,900,1500][VFX_Q];
  if(G.particles.length>cap)G.particles.splice(0,G.particles.length-cap);}
function fxList(){if(!G)return[];if(!G.fx)G.fx=[];return G.fx;}
function addFx(o){if(!G||VFX_OFF)return;const L=fxList();o.t=o.max=o.max||.35;L.push(o);
  const cap=[90,150,220][VFX_Q];if(L.length>cap)L.splice(0,L.length-cap);}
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
/* 武學專屬視覺語言（參考燕雲武學外觀：水墨筆觸＋克制配色＋材質粒子＋招牌圖騰）：
   同武器不同武學一眼可辨——劍氣水墨、刀勢火焰、槍影雷光、傘花瓣、扇風刃、繩鏢弧光。
   c 主色 / c2 副色 / mat 主粒子材質 / mat2 副材質 / motif 軌跡招牌圖騰。 */
const ART_VFX={
 wumingJian:{c:"#a8e0d8",c2:"#2e4a4a",mat:"ink",mat2:"spark",motif:"ink"},        /* 無名劍式：青白劍氣＋水墨飛白 */
 jiuhengJian:{c:"#e0654a",c2:"#8c2a20",mat:"mist",mat2:"ink",motif:"blood"},      /* 九衡劍式：血月流血 */
 wumingQiang:{c:"#bfe3d8",c2:"#4fb8a8",mat:"spark",mat2:"dust",motif:"lance"},    /* 無名槍式：槍芒直線 */
 jingshenQiang:{c:"#ecd28a",c2:"#7fa8c8",mat:"spark",mat2:"mist",motif:"river"},  /* 驚神槍式：江流水紋 */
 fengleiQiang:{c:"#ffd76a",c2:"#9a8ae0",mat:"ember",mat2:"spark",motif:"bolt"},   /* 風雷槍式：雷光電弧 */
 xuanfengQiang:{c:"#d8f0e8",c2:"#4fb8a8",mat:"spark",mat2:"frost",motif:"pierce"},/* 懸鋒槍式：鋒銳星芒 */
 quyeQiang:{c:"#e8eef2",c2:"#8fc7dd",mat:"frost",mat2:"spark",motif:"moon"},      /* 取月槍式：月牙清輝 */
 zhibiShan:{c:"#a8e0c8",c2:"#4d9a82",mat:"leaf",mat2:"spark",motif:"wind"},       /* 執筆扇式：扇風刃＋松葉 */
 yaodianShan:{c:"#b8e0b8",c2:"#6fae8e",mat:"mist",mat2:"leaf",motif:"dew"},       /* 藥典扇式：藥霧露珠 */
 caoyeShan:{c:"#e0c878",c2:"#c97a38",mat:"leaf",mat2:"ember",motif:"grass"},      /* 草野扇式：草葉燎原 */
 sanJichu:{c:"#f2d8e2",c2:"#c46a86",mat:"petal",mat2:"spark",motif:"umbrella"},   /* 傘基礎：傘骨花瓣 */
 chunseSan:{c:"#f2b8c8",c2:"#d86a8e",mat:"petal",mat2:"petal",motif:"petal"},     /* 九重春色：櫻花瓣雨 */
 yinhunSan:{c:"#a8d8c8",c2:"#5e8a7a",mat:"mist",mat2:"frost",motif:"soul"},       /* 引魂傘式：魂火幽光 */
 youchunSan:{c:"#d8c8f2",c2:"#9a8ae0",mat:"petal",mat2:"mist",motif:"phantom"},   /* 遊春傘式：幻影重疊 */
 sangouDao:{c:"#ff8a5c",c2:"#c94a38",mat:"ember",mat2:"mist",motif:"flame"},      /* 三垢刀式：業火火焰 */
 duanshuiDao:{c:"#e8cf96",c2:"#7fa8c8",mat:"spark",mat2:"mist",motif:"wine"},     /* 斷水刀式：酒花水紋 */
 jiehuDao:{c:"#ffd76a",c2:"#b3392b",mat:"ink",mat2:"spark",motif:"war"},          /* 嗟夫刀式：戰意墨斬 */
 pozhenDao:{c:"#d9a441",c2:"#8a683c",mat:"chip",mat2:"dust",motif:"iron"},        /* 破陣刀式：鐵衣碎片 */
 zhanxueDao:{c:"#eef4f8",c2:"#8fc7dd",mat:"frost",mat2:"spark",motif:"snow"},     /* 斬雪刀式：雪花霜晶 */
 youchenBiao:{c:"#c8b8e8",c2:"#8a6ac8",mat:"mist",mat2:"dust",motif:"dust"},       /* 遊塵鏢式：塵影暗鏢 */
 xingyunBiao:{c:"#b98ae0",c2:"#5e4a8a",mat:"spark",mat2:"mist",motif:"mark"},     /* 行雲鏢式：失魂印記 */
 suotianBiao:{c:"#d88ac8",c2:"#b3392b",mat:"spark",mat2:"ink",motif:"net"},        /* 索天鏢式：天羅網光 */
 chuixiangQuan:{c:"#a8d8f2",c2:"#4a7a9a",mat:"spark",mat2:"leaf",motif:"eagle"},   /* 垂象拳式：鷹羽拳風 */
 xuanshenQuan:{c:"#e8cf96",c2:"#a87c2f",mat:"dust",mat2:"mist",motif:"drunk"},    /* 懸身拳式：醉意漩渦 */
 taijiQuan:{c:"#cfe8dc",c2:"#2e3a36",mat:"ink",mat2:"mist",motif:"taiji"},        /* 太極拳式：陰陽魚圖 */
};
function artVfxFor(def){ /* 當前武學與武器吻合時回專屬視覺，否則 null（走武器視覺） */
  if(!G||!def||typeof maCurArt!=="function")return null;
  try{const a=maCurArt();
    if(a&&a.weaponType===def.id&&ART_VFX[a.id])
      return Object.assign({artId:a.id},ART_VFX[a.id]);}catch(_){}
  return null;}
/* 招式槽位判定（大場面閘門）：大場面只允許武學技/派生/感知/絕學。
   fxKind 只是軌跡形態標籤——重擊蓄力/特殊/指令/易武/空中特殊大量借用
   "martial"/"spin"/"launch" 形態，一律以槽位為準，不以形態為準；
   maCtx 殘留（武學執行器設 0.7s 供多段 pending）不得讓後續輕重擊繼承大場面：
   輕重擊入口會蓋 fxSlot 章覆寫，槽位判定優先於形態。 */
function fxCtxOf(){const ctx=G?G.maCtx:null;
  return(ctx&&(ctx.until==null||ctx.until>G.time))?ctx:null;}
function fxSlotOf(o){
  o=o||{};const ctx=fxCtxOf();
  if(ctx){
    if(ctx.ult||ctx.fxSlot==="ult")return "ult";
    if(ctx.perception||ctx.percept||ctx.counter||ctx.fxSlot==="percept")return "percept";
    if(ctx.derive||ctx.fxSlot==="derive")return "derive";
    if(ctx.martial||ctx.skill||ctx.fxSlot==="martial")return "martial";
    if(ctx.airSlot)return ctx.airSlot; /* 空中四槽：light/heavy/martial/special */
    if(ctx.light||ctx.fxSlot==="light")return "light";
    if(ctx.heavy||ctx.charged||ctx.fxSlot==="heavy")return "heavy";
    if(ctx.special||ctx.fxSlot==="special")return "special";
    if(ctx.command||ctx.fxSlot==="command")return "command";
    if(ctx.swap||ctx.fxSlot==="swap")return "swap";}
  if(o.tier>=4)return "ult";
  if(o.tier===3)return "percept";
  if(o.tier===2)return "derive";
  if(o.kind==="derive")return "derive";
  if(o.kind==="martial")return "martial";
  return o.kind||null;}
function fxIsBigSlot(slot){return slot==="martial"||slot==="derive"||
  slot==="percept"||slot==="ult";}
function fxIsSmallSlot(slot){return slot==="light"||slot==="heavy";}
function fxStamp(slot,dur){if(G)G.maCtx={fxSlot:slot,until:G.time+(dur||.85)};}
function fxSmallActive(){ /* 輕重擊進行中：大場面附屬層（閃光/大書法/大環）一律不播 */
  if(G&&(G.heavyCharge||G.charge))return false; /* 蓄滿提示是操作回饋，非招式場面 */
  if(!fxIsSmallSlot(fxSlotOf({})))return false;
  try{const a=typeof maCurArt==="function"?maCurArt():null;
    if(a&&a.id==="taijiQuan")return false;}catch(_){} /* 太極原演出不動 */
  return true;}
/* 招式分級：0 輕擊 / 1 武學技·重擊·特殊·指令·易武 / 2 派生 / 3 感知 / 4 絕學。
   以槽位為準；顯式 tier 只在槽位允許時生效（小招不得自帶大招分級）。 */
function fxTierOf(o){
  o=o||{};const slot=fxSlotOf(o);
  if(slot==="ult")return 4;
  if(slot==="percept")return 3;
  if(slot==="derive")return 2;
  if(slot==="martial")return 1;
  if(fxIsSmallSlot(slot))return slot==="heavy"||o.kind==="launch"?1:0;
  if(slot==="special"||slot==="command"||slot==="swap")return 1;
  if(o.tier!=null)return Math.min(o.tier,1);
  if(["spin","launch","heavy"].includes(o.kind))return 1;
  return 0;}
/* 材質粒子：墨/火花/塵土/碎屑/落葉/血霧/餘燼/霜晶，各有物理與畫法 */
function spawnMat(x,y,mat,n,sign,power,colorOverride){
  if(!G||VFX_OFF)return;const cnt=vfxN(n),sg=sign||1,pw=power||1;
  const conf={ink:{color:"#262b26",r:[3.4,7.5],sp:170,grav:1},spark:{color:"#f7ecd4",r:[2.4,4.6],sp:330,grav:.25},
    dust:{color:"#cbb894",r:[8,17],sp:110,grav:-.12},chip:{color:"#9a7c52",r:[3.4,7],sp:240,grav:1},
    leaf:{color:"#7fa06a",r:[5,9.5],sp:190,grav:.18},mist:{color:"#b3392b",r:[10,21],sp:90,grav:-.05},
    ember:{color:"#e0654a",r:[2.8,5.4],sp:120,grav:-.3},frost:{color:"#cfe8f2",r:[2.8,5.6],sp:130,grav:.3},
    petal:{color:"#e8d8e2",r:[4.4,8],sp:150,grav:.15}}[mat]||{color:"#f5ead0",r:[3.4,7],sp:180,grav:.6};
  for(let i=0;i<cnt;i++){const a=rand(-1.2,1.2)+(sg>0?0:Math.PI),sp=rand(conf.sp*.35,conf.sp)*pw;
    G.particles.push({x:x+rand(-14,14),y:beltY(y+rand(-16,16)),z:rand(18,86),
      vx:Math.cos(a)*sp,vy:rand(-30,30),vz:Math.sin(a)*sp*.7+rand(20,110),
      t:rand(.6,1.3),max:1.3,color:colorOverride||conf.color,r:rand(conf.r[0],conf.r[1]),
      kind:mat,rot:rand(0,6.28),vr:rand(-10,10),grav:conf.grav,seed:rand(0,6.28)});}
  capParticles();
}
function groundRing(x,y,r,color,max,width){
  if(r>96&&fxSmallActive())return; /* 小招不播大地面環（步法塵小環保留） */
  addFx({type:"ring",x,y,r,color,max:max||.5,width:width||3});}
function airRing(x,y,z,r,color,max){
  if(r>72&&fxSmallActive())return; /* 小招不播大空中環 */
  addFx({type:"airring",x,y,z:z||56,r,color,max:max||.42});}
function dustPuff(x,y,n,sign){spawnMat(x,y,"dust",n,sign,1);}
function leafBlast(x,y,sign,n){spawnMat(x,y,"leaf",n,sign,1.15);}
function calliFx(text,color,size,x,y){
  if((size||30)>=30&&fxSmallActive())return; /* 小招不播大書法字（浮字仍報招名） */
  if(VFX_Q===0&&size<20)return;
  const p=G.player;
  addFx({type:"calli",text,color,size:size||30,x:x!=null?x:p.x,y:y!=null?y:p.y,z:p.z,max:.95});}
function bigCalli(text,color){if(VFX_Q===0||fxSmallActive())return;addFx({type:"bigcalli",text,color,max:1.25});}
function flashFx(color){if(VFX_Q===0||fxSmallActive())return;addFx({type:"flash",color,max:.32});}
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
  if(VFX_OFF)return;
  G.particles.push({x,y:beltY(y),z:z||0,vx:0,vy:0,vz:0,t:.42,max:.42,
    color:color||G.sect.robe,r:16,ghost:true,sign:sign||1,wid:wid||curWeapon().def.id});
  capParticles();}
/* 揮擊軌跡：形狀由武器決定，節奏由招式決定（輕擊三段遞進/重擊/派生/衝刺/空中） */
function spawnSwingFx(def,o){
  if(!G||!def)return;o=o||{};const p=G.player,v=weaponVfx(def);
  if(!o.enemy)sfxSwing(def.id,o.power||0);
  if(VFX_OFF)return; /* 全關：只留揮擊音與骨架動作 */
  const av=o.enemy?null:artVfxFor(def); /* 武學專屬色系優先於武器色系 */
  let c=o.color||(av?av.c:v.c),c2=o.color2||(av?av.c2:v.c2);
  if(!o.enemy&&G.flowFull>0)c=PATHS[G.flowPath].color; /* 流派滿溢：軌跡帶流派色 */
  else if(!o.enemy&&G.resonance){const act=Object.keys(G.resonance).find(k=>G.resonance[k]>0);
    if(act&&typeof GEM_CATS!=="undefined")c2=GEM_CATS[act].color;} /* 共鳴期間副色帶共鳴色 */
  if(o.empowered&&!av)c=PATHS[def.path].color; /* 有武學色系時強化改走分級放大，不換色 */
  const step=o.step||0,power=o.power||0;
  const slot=o.enemy?null:fxSlotOf(o);
  const big=!o.enemy&&fxIsBigSlot(slot); /* 大場面只武學技/派生/感知/絕學 */
  const taiji=!!(av&&av.artId==="taijiQuan"); /* 太極原演出不動 */
  const tier=o.enemy?0:fxTierOf(o);
  const tierW=[1,1.18,1.42,1.66,2.0][tier],tierR=[1,1.05,1.12,1.2,1.34][tier];
  const sx0=o.x!=null?o.x:p.x,sy0=o.y!=null?o.y:p.y,sg0=o.sign||p.faceSign;
  /* 非大場面槽位（輕/重/特殊/指令/易武）只走小招系統：緞帶軌跡＋步法塵＋
     命中 小反應，不畫圖騰意象、不觸發大場面。武學技緞帶＋大場面；
     派生以上圖騰＋大場面。無專屬武學兵器走兵器文法小招（w_<wid>）。 */
  const smallKey=tier<2&&!taiji?(av&&SMALL_FX[av.artId]?av.artId:"w_"+def.id):null;
  const smallSpec=smallKey?SMALL_FX[smallKey]:null;
  if(!big&&fxIsSmallSlot(slot)&&G.fx) /* 小招接續時大場面迅速收尾，不掛在小招身上 */
    G.fx.forEach(f=>{if(f.type==="spectacle")f.t=Math.min(f.t,f.max*.22);});
  addFx({type:"swing",x:sx0,y:sy0,z:o.z!=null?o.z:p.z,
    sign:sg0,defId:def.id,shape:v.shape,c,c2,w:v.w*tierW,
    range:(o.range||def.range)*tierR,step,power,kind:o.kind||"light",
    tier,motif:(big||taiji)&&av?av.motif:null,artId:smallKey||(av?av.artId:null),
    small:!!smallSpec,geo:o.geo||null,air:!!o.air,
    seed:rand(0,100),
    max:smallSpec?(o.kind==="light"?.38:.46):
      (o.kind==="heavy"||o.kind==="martial"?.34:.27)+tier*.055});
  const tipX=sx0+sg0*(o.range||def.range)*.72;
  if(big||taiji||o.enemy){ /* 刃尖材質爆發只屬大場面槽位 */
    const matN=((step===2?18:11)+power*16)*(1+tier*.55);
    spawnMat(tipX,sy0,av?av.mat:v.mat,matN,sg0,1+power*.5+tier*.14,
      av&&av.mat!=="ink"&&av.mat!=="dust"?c:null);
    if(av&&av.mat2)spawnMat(tipX,sy0,av.mat2,matN*.55,sg0,1+tier*.12,c2);}
  /* 分級附加層：派生殘影拖尾、感知環＋速度線、絕學地面環＋爆發粒子 */
  if(tier>=2)ghostAt(sx0-sg0*34,sy0,p.z,sg0,def.id,c2);
  if(tier>=3){ghostAt(sx0-sg0*70,sy0,p.z,sg0,def.id,c);
    airRing(sx0,sy0,p.z+62,74+tier*10,c,.5);speedFx(sx0,sy0,sg0,9+tier*2,c);}
  if(tier>=4){groundRing(sx0,sy0,150,c2,.65,5);
    burst(sx0+sg0*60,sy0,c,22,300);}
  if(big)sigFxMaybe(av,tier,power,sx0,sy0,sg0,o.kind||"light"); /* 大場面：只武學技/派生/感知/絕學 */
  if(smallSpec&&!o.enemy&&!big){ /* 小招步法塵：墊步/弓步/箭步/踏地（空中不揚塵） */
    if(!o.air&&(o.z!=null?o.z:p.z)<14)
      smallStepFx(av||{c,c2},smallSpec,sx0,sy0,sg0,step,o.kind||"light",power);
    p._smallArt=smallKey;p._smallStep=step;p._smallKind=o.kind||"light";p._smallT=G.time;}
  else if(big){p._smallArt=null;p._smallT=0;} /* 大招命中不借小招反應 */
  if(big&&(v.shape==="quake"||(o.kind==="heavy"&&power>.55))){ /* 震地環/裂地只屬大場面槽位 */
    groundRing(tipX,o.y!=null?o.y:p.y,86+power*70,c2,.55,4);
    dustPuff(tipX,o.y!=null?o.y:p.y,12,o.sign||p.faceSign);
    leafBlast(tipX,o.y!=null?o.y:p.y,o.sign||p.faceSign,6);
    addFx({type:"cracks",x:tipX,y:o.y!=null?o.y:p.y,r:70+power*56,color:"#2b2f2b",max:.7,
      seeds:Array.from({length:7},()=>rand(0,6.28))});}
}
/* 輔助標籤特效：只在標籤吻合且有輔助支援時出現，表達意圖而非堆疊 */
function tagFx(tags,def,tm){
  if(!tags||!tm)return;
  if(!fxIsBigSlot(fxSlotOf({})))return; /* 輔助標籤大層只跟武學技/派生/感知/絕學 */
  const p=G.player,v=weaponVfx(def);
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
  if(VFX_OFF)return;
  const sg=signOf(e.x-G.player.x);
  const av=artVfxFor(curWeapon().def),slot=fxSlotOf({}),tier=fxTierOf({});
  const big=fxIsBigSlot(slot),taiji=!!(av&&av.artId==="taijiQuan");
  const wv=weaponVfx(curWeapon().def);
  const c=av?av.c:wv.c,c2=av?av.c2:wv.c2;
  const p=G.player,smallHit=!big&&!taiji&&p._smallArt&&SMALL_FX[p._smallArt]&&
    p._smallT!=null&&G.time-p._smallT<.5?SMALL_FX[p._smallArt]:null;
  if(smallHit){ /* 小招命中只小反應：單材質少量粒子＋命中形態，無爆發/環/斬光 */
    spawnMat(e.x,e.y,av?av.mat:"spark",crit?18:9,sg,crit?1.1:.8,
      av&&av.mat!=="ink"&&av.mat!=="dust"?c:null);
    addFx({type:"smallhit",hit:smallHit.hit,c,c2,x:e.x,y:e.y,
      z:(e.z||0)+56,sign:sg,step:p._smallStep||0,kind:p._smallKind,
      crit:!!crit,seed:rand(0,100),tx:p.x,ty:p.y,max:crit?.44:.36});
    return;}
  spawnMat(e.x,e.y,av?av.mat:"spark",crit?34:14+tier*6,sg,crit?1.5:.9+tier*.14,
    av&&av.mat!=="ink"&&av.mat!=="dust"?c:null);
  if(av&&av.mat2)spawnMat(e.x,e.y,av.mat2,crit?20:9+tier*3,sg,1,c2);
  addFx({type:"hitburst",x:e.x,y:e.y,z:(e.z||0)+56,sign:sg,color:c,color2:c2,
    crit:!!crit,tier,seed:rand(0,6.28),max:crit?.36:.25});
  if(crit&&(big||taiji)){airRing(e.x,e.y,(e.z||0)+56,44,c2,.36);
    slashFx(e.x,e.y,sg,c2,false);}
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
  if(VFX_OFF)return;
  /* 重擊/招式蓄力：氣勁向武器匯聚（材質/色隨武學：花瓣/餘燼/墨滴/雷光），蓄滿閃光提示 */
  const chargeT=G.heavyCharge?G.heavyCharge.t/.9:G.charge?G.charge.t/1.15:0;
  if(chargeT>0){
    const def=curWeapon().def,av=artVfxFor(def);
    const col=av?av.c:PATHS[def.path].color;
    if(Math.random()<dt*(46+chargeT*96)*[.5,.8,1][VFX_Q]){
      /* 凝氣匯聚（範例：劍尖/掌心聚氣）：粒子自外圈螺旋收向武器前方
         凝聚點，蓄力越滿起始半徑越小、收攏越快。 */
      const a=rand(0,6.28),r=rand(150-chargeT*72,215-chargeT*86);
      const gx=p.x+p.faceSign*56,gz=64;
      const sx=gx+Math.cos(a)*r,sz=gz+Math.sin(a)*r*.62;
      const pull=2.6+chargeT*2.2;
      G.particles.push({x:sx,y:beltY(p.y+rand(-20,20)),z:sz,
        vx:(gx-sx)*pull-Math.sin(a)*66,vy:rand(-14,14),
        vz:(gz-sz)*pull+Math.cos(a)*40,t:.52,max:.52,color:col,r:rand(3,5.6),
        kind:av?av.mat:"spark",rot:rand(0,6.28),vr:rand(-9,9),seed:rand(0,6.28)});}
    if(chargeT>=.98&&!G._chgFlash){G._chgFlash=true;
      airRing(p.x,p.y,p.z+60,76,"#ffd76a",.4);flashFx("#ffd76a");
      burst(p.x,p.y,"#ffd76a",14,220);floater(p.x,p.y-66,"蓄滿！","#ffd76a",17);}
  }else G._chgFlash=false;
  /* 流派滿溢氣焰餘燼 */
  if(G.flowFull>0&&Math.random()<dt*20*[.5,.8,1][VFX_Q])
    G.particles.push({x:p.x+rand(-26,26),y:beltY(p.y+rand(-14,14)),z:rand(0,26),
      vx:rand(-24,24),vy:0,vz:rand(90,170),t:rand(.4,.8),max:.8,
      color:PATHS[G.flowPath].color,r:rand(3.4,6.4),kind:"ember"});
  /* 異常狀態環境粒子（出血血霧/毒霧/灼燒餘燼/冰凍霜晶） */
  G.enemies.forEach(e=>{if(e.hp<=0)return;
    if(e.bleed>0&&Math.random()<dt*7)spawnMat(e.x,e.y,"mist",2,1,.6);
    if(e.poison>0&&Math.random()<dt*6)spawnMat(e.x,e.y,"mist",2,1,.5,"#6fae8e");
    if(e.burn>0&&Math.random()<dt*9)spawnMat(e.x,e.y,"ember",2,1,.8);
    if(e.slow>0&&Math.random()<dt*5)spawnMat(e.x,e.y,"frost",2,1,.6);
    if(e.windup>0&&(e.windColor==="red"||e.windColor==="gold")&&Math.random()<dt*26)
      G.particles.push({x:e.x+rand(-30,30),y:beltY(e.y+rand(-14,14)),z:rand(50,110),
        vx:rand(-50,50),vy:0,vz:rand(-30,60),t:.3,max:.3,
        color:e.windColor==="gold"?"#ffc740":"#ff4a34",r:rand(3,5.2),kind:"spark"});});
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
    if(f.type==="spectacle"){drawSpectacle(f,vw,vh,0);return;} /* 招牌場面背景層：在判定帶之下 */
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
  if(f.small){drawSmallTrail(f,R,W,fade,age);ctx.restore();return;} /* 輕重擊：依動作的軌跡/刃緣/殘影 */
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
  drawArtMotif(f,R,cur,sweep,W,fade);
  ctx.restore();
}
/* 武學招牌圖騰：沿揮擊弧分佈的專屬幾何（花瓣/火焰/雷弧/傘骨/網光/陰陽…）。
   低強度只在派生以上出現；中/高全程出現，數量隨分級增加。 */
function drawArtMotif(f,R,cur,sweep,W,fade){
  if(!f.motif||(VFX_Q===0&&(f.tier||0)<2))return;
  const a0=sweep[0],span=cur-a0,n=(f.tier||0)>=3?9:(f.tier||0)>=2?7:5;
  const pt=(tt,r)=>{const a=a0+span*tt;return[Math.cos(a)*(r||R),Math.sin(a)*(r||R),a];};
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  const S=(color,width,alpha)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.globalAlpha=alpha*fade;};
  const F=(color,alpha)=>{ctx.fillStyle=color;ctx.globalAlpha=alpha*fade;};
  const each=fn=>{for(let i=0;i<n;i++)fn(i,n===1?.5:i/(n-1));};
  switch(f.motif){
    case "ink":case "war": /* 水墨飛白：墨滴＋乾筆斷續弧 */
      S("#262b26",W*.9,.5);ctx.setLineDash([R*.32,R*.16]);ctx.lineDashOffset=-R*.2;
      ctx.beginPath();ctx.arc(0,0,R-W*.8,a0,cur,cur<a0);ctx.stroke();ctx.setLineDash([]);
      each((i,tt)=>{const[x,y]=pt(tt,R+8+((i*37)%18));F("#262b26",.75);
        ctx.beginPath();ctx.ellipse(x,y,3.4,5.2,tt*3,0,6.29);ctx.fill();});break;
    case "blood":case "wine": /* 血滴/酒花＋弧端月牙 */
      each((i,tt)=>{const[x,y]=pt(tt,R+6+((i*29)%22));F(f.c2,.8);
        ctx.beginPath();ctx.ellipse(x,y,3,5.6,tt*2.4,0,6.29);ctx.fill();});
      {const[x,y,a]=pt(1,R+16);S(f.c,4.4,.9);
       ctx.beginPath();ctx.arc(x,y,17,a+2.2,a+5.6);ctx.stroke();}break;
    case "lance":case "pierce": /* 槍芒星芒：弧端放射短線 */
      {const[x,y]=pt(1,R*1.04);S(f.c,2.6,.95);
       for(let i=0;i<6;i++){const a=i*1.05+.4;
         ctx.beginPath();ctx.moveTo(x+Math.cos(a)*5,y+Math.sin(a)*5);
         ctx.lineTo(x+Math.cos(a)*(15+(f.tier||0)*4),y+Math.sin(a)*(15+(f.tier||0)*4));ctx.stroke();}}
      each((i,tt)=>{const[x,y,a]=pt(tt,R*.98);S(f.c2,2,.55);
        ctx.beginPath();ctx.moveTo(x-Math.cos(a)*16,y-Math.sin(a)*16);ctx.lineTo(x,y);ctx.stroke();});break;
    case "river": /* 江流水紋：三道波浪弧 */
      [-14,0,14].forEach((off,k)=>{S(k===1?f.c:f.c2,k===1?3.4:2.2,.75);
        ctx.beginPath();for(let i=0;i<=20;i++){const tt=i/20;
          const[x,y]=pt(tt,R+off+Math.sin(tt*12+k*2)*5);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();});break;
    case "bolt": /* 雷光：沿弧鋸齒電弧＋分叉 */
      S(f.c,2.8,.95);ctx.beginPath();
      for(let i=0;i<=14;i++){const tt=i/14,jit=((i*53)%17)-8;
        const[x,y]=pt(tt,R+jit);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();
      S("#fffaf0",1.4,.9);ctx.beginPath();
      for(let i=0;i<=14;i++){const tt=i/14,jit=((i*53)%17)-8;
        const[x,y]=pt(tt,R+jit);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();
      each((i,tt)=>{if(i%2)return;const[x,y,a]=pt(tt,R);
        S(f.c2,1.8,.7);ctx.beginPath();ctx.moveTo(x,y);
        ctx.lineTo(x+Math.cos(a+.7)*20,y+Math.sin(a+.7)*20);ctx.stroke();});break;
    case "moon": /* 取月：弧端月牙＋清輝點 */
      {const[x,y,a]=pt(1,R+10);F(f.c,.95);
       ctx.beginPath();ctx.arc(x,y,16,0,6.29);ctx.fill();
       ctx.globalCompositeOperation="destination-out";
       ctx.beginPath();ctx.arc(x+Math.cos(a)*9,y+Math.sin(a)*9,13,0,6.29);ctx.fill();
       ctx.globalCompositeOperation="source-over";}
      each((i,tt)=>{const[x,y]=pt(tt,R+12);F(f.c2,.8);
        ctx.beginPath();ctx.arc(x,y,2.2,0,6.29);ctx.fill();});break;
    case "wind":case "grass": /* 風刃：拖尾彎月線 */
      each((i,tt)=>{const[x,y,a]=pt(tt,R*.96);S(i%2?f.c2:f.c,2.6,.8);
        ctx.beginPath();ctx.moveTo(x-Math.cos(a-.5)*34,y-Math.sin(a-.5)*34);
        ctx.quadraticCurveTo(x-Math.cos(a)*14,y-Math.sin(a)*14,x,y);ctx.stroke();});break;
    case "dew":case "soul": /* 露珠/魂火：圓珠＋幽光 */
      each((i,tt)=>{const[x,y]=pt(tt,R+4+((i*41)%16));
        F(f.c,.35);ctx.beginPath();ctx.arc(x,y,8.5,0,6.29);ctx.fill();
        F(f.c,.9);ctx.beginPath();ctx.ellipse(x,y-3,3.2,5.4,0,0,6.29);ctx.fill();
        F("#fffaf0",.9);ctx.beginPath();ctx.arc(x,y-4,1.4,0,6.29);ctx.fill();});break;
    case "umbrella": /* 傘骨：中心放射傘骨＋扇面 */
      F(f.c,.13);ctx.beginPath();ctx.moveTo(0,0);
      ctx.arc(0,0,R,a0,cur,cur<a0);ctx.closePath();ctx.fill();
      each((i,tt)=>{const[x,y]=pt(tt,R);S(f.c2,2,.75);
        ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(x,y);ctx.stroke();
        F(f.c,.9);ctx.beginPath();ctx.arc(x,y,3,0,6.29);ctx.fill();});break;
    case "petal": /* 花瓣雨：沿弧花瓣橢圓 */
      each((i,tt)=>{const[x,y,a]=pt(tt,R+((i*31)%24)-6);
        ctx.save();ctx.translate(x,y);ctx.rotate(a+tt*4);
        F(i%2?f.c2:f.c,.88);ctx.beginPath();ctx.ellipse(0,0,8.5,4.2,0,0,6.29);ctx.fill();
        ctx.restore();});break;
    case "phantom": /* 幻影：偏移重疊弧 */
      [16,32].forEach((off,k)=>{S(k?f.c2:f.c,W*.7,.4-k*.14);
        ctx.beginPath();ctx.arc(-off*.7,off*.36,R,a0,cur,cur<a0);ctx.stroke();});break;
    case "flame": /* 業火：沿弧火焰舌 */
      each((i,tt)=>{const[x,y,a]=pt(tt,R*.97),h=17+((i*37)%13)+(f.tier||0)*3;
        F(i%2?f.c2:f.c,.85);ctx.beginPath();
        ctx.moveTo(x-Math.cos(a+1.57)*6,y-Math.sin(a+1.57)*6);
        ctx.quadraticCurveTo(x+Math.cos(a)*h*.6-Math.cos(a+1.57)*2,
          y+Math.sin(a)*h*.6-Math.sin(a+1.57)*2,
          x+Math.cos(a)*h,y+Math.sin(a)*h);
        ctx.quadraticCurveTo(x+Math.cos(a)*h*.5+Math.cos(a+1.57)*3,
          y+Math.sin(a)*h*.5+Math.sin(a+1.57)*3,
          x+Math.cos(a+1.57)*6,y+Math.sin(a+1.57)*6);
        ctx.closePath();ctx.fill();});break;
    case "iron": /* 鐵衣碎片：沿弧方片 */
      each((i,tt)=>{const[x,y,a]=pt(tt,R+10);
        ctx.save();ctx.translate(x,y);ctx.rotate(a+tt*5);
        F(i%2?f.c2:f.c,.9);ctx.fillRect(-5,-3.4,10,6.8);ctx.restore();});break;
    case "snow": /* 雪花：六角星點 */
      each((i,tt)=>{const[x,y]=pt(tt,R+((i*43)%20)-4);S(f.c,1.9,.92);
        for(let k=0;k<3;k++){const a=k*1.05+tt*2;
          ctx.beginPath();ctx.moveTo(x-Math.cos(a)*6.5,y-Math.sin(a)*6.5);
          ctx.lineTo(x+Math.cos(a)*6.5,y+Math.sin(a)*6.5);ctx.stroke();}});break;
    case "dust": /* 塵影暗鏢：小鏢影＋塵點 */
      each((i,tt)=>{const[x,y,a]=pt(tt,R+((i*27)%18));
        ctx.save();ctx.translate(x,y);ctx.rotate(a+1.57);
        F(f.c,.85);ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-6,-3.6);
        ctx.lineTo(-3,0);ctx.lineTo(-6,3.6);ctx.closePath();ctx.fill();ctx.restore();});break;
    case "mark": /* 失魂印記：環印＋中心點 */
      each((i,tt)=>{const[x,y]=pt(tt,R+6);S(f.c,2.2,.9);
        ctx.beginPath();ctx.arc(x,y,7.5,tt*4,tt*4+5.2);ctx.stroke();
        F(f.c2,.95);ctx.beginPath();ctx.arc(x,y,2,0,6.29);ctx.fill();});break;
    case "net": /* 天羅網光：弧點與內環交織 */
      each((i,tt)=>{const[x,y]=pt(tt,R),[x2,y2]=pt(Math.min(1,tt+.14),R*.62);
        S(i%2?f.c2:f.c,1.9,.8);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
        const[x3,y3]=pt(Math.max(0,tt-.14),R*.62);
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x3,y3);ctx.stroke();});
      S(f.c2,2,.6);ctx.beginPath();ctx.arc(0,0,R*.62,a0,cur,cur<a0);ctx.stroke();break;
    case "eagle": /* 鷹羽：小月牙羽弧 */
      each((i,tt)=>{const[x,y,a]=pt(tt,R+4);S(i%2?f.c2:f.c,2.8,.88);
        ctx.beginPath();ctx.arc(x,y,11,a+2.4,a+5.4);ctx.stroke();});break;
    case "drunk": /* 醉意漩渦：弧端螺旋 */
      {const[x,y]=pt(1,R*.92);S(f.c,3,.9);ctx.beginPath();
       for(let i=0;i<=26;i++){const tt=i/26,a=tt*9.4,r=3+tt*21;
         const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.72;
         i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.stroke();}
      each((i,tt)=>{const[x,y]=pt(tt,R+8);F(f.c2,.75);
        ctx.beginPath();ctx.arc(x,y,2.6,0,6.29);ctx.fill();});break;
    case "taiji": /* 陰陽魚：弧端雙魚圖 */
      {const[x,y]=pt(1,R*.9),r=15+(f.tier||0)*2;
       F(f.c,.92);ctx.beginPath();ctx.arc(x,y,r,Math.PI*.5,Math.PI*1.5);ctx.fill();
       ctx.beginPath();ctx.arc(x,y-r/2,r/2,0,6.29);ctx.fill();
       F(f.c2,.92);ctx.beginPath();ctx.arc(x,y,r,-Math.PI*.5,Math.PI*.5);ctx.fill();
       ctx.beginPath();ctx.arc(x,y+r/2,r/2,0,6.29);ctx.fill();
       F(f.c2,.95);ctx.beginPath();ctx.arc(x,y-r/2,2.8,0,6.29);ctx.fill();
       F(f.c,.95);ctx.beginPath();ctx.arc(x,y+r/2,2.8,0,6.29);ctx.fill();
       S(f.c2,1.8,.8);ctx.beginPath();ctx.arc(x,y,r,0,6.29);ctx.stroke();}
      S(f.c2,W*.6,.4);ctx.beginPath();ctx.arc(0,0,R-W,a0,cur,cur<a0);ctx.stroke();break;
  }
  ctx.restore();
}
/* ================= 招牌技大場面（25 套武學全覆蓋） =================
   除太極拳外 24 套各一招大場面（意象取自各武學絕學/核心機制），
   只在武學技/派生/感知/絕學槽位觸發（fxSlotOf 閘門，形態標籤不算）；
   輕擊/重擊/特殊/指令/易武改走小招系統（SMALL_FX：依動作的
   軌跡幾何/刃緣材質/武器殘影/步法塵/命中反應），不畫縮小意象。
   太極拳原有陰陽魚演出已足夠，不在此列、不做更動；
   背景層畫在敵人前搖判定帶之下（drawFxGround），前景層只留亮邊與頭部，
   敵人輪廓與紅/金判讀永遠壓在上面。多段招重觸發不疊新圖，改放大既有場面（boost）。 */
const SIG_FX={
  wumingJian:"inkblade",jiuhengJian:"bloodmoon",
  wumingQiang:"seapillar",jingshenQiang:"greatriver",fengleiQiang:"thunderdragon",
  xuanfengQiang:"thousandthrust",quyeQiang:"moonblade",
  zhibiShan:"pinemountain",yaodianShan:"dewfigure",caoyeShan:"grassfire",
  sanJichu:"canopy",chunseSan:"petalstorm",yinhunSan:"soullantern",
  youchunSan:"phantomumbrellas",
  sangouDao:"firepillar",duanshuiDao:"waterfall",jiehuDao:"warshield",
  pozhenDao:"ironarmy",zhanxueDao:"snowfield",
  youchenBiao:"mouserush",xingyunBiao:"soulburst",suotianBiao:"skynet",
  chuixiangQuan:"eagle",xuanshenQuan:"drunkriver"}; /* 太極拳維持原演出，不列入 */
function sigScale(tier){return [0,.84,1.02,1.2,1.52][tier||1]*[.6,.85,1][VFX_Q];}
function sigFxMaybe(av,tier,power,x,y,sg,kind){
  if(!av||VFX_OFF||!G)return false;
  const sig=SIG_FX[av.artId];if(!sig)return false;
  /* 大場面閘門：只武學技/派生/感知/絕學槽位。形態標籤（kind="martial" 被
     重擊蓄力/特殊/指令/易武/空中特殊借用）與殘留 ctx 都不能單獨觸發。 */
  if(!fxIsBigSlot(fxSlotOf({kind,tier})))return false;
  const ex=fxList().find(f=>f.type==="spectacle"&&f.sig===sig);
  if(ex){ex.t=Math.max(ex.t,ex.max*.7);ex.boost=Math.min(3,(ex.boost||0)+1);
    if(tier>ex.tier){ex.tier=tier;ex.scale=Math.max(ex.scale,sigScale(tier));}
    return true;}
  addFx({type:"spectacle",sig,x,y,sign:sg||1,tier,scale:sigScale(tier),boost:0,
    artId:av.artId,c:av.c,c2:av.c2,mat:av.mat,mat2:av.mat2,
    title:(tier>=4&&G._ultTitle&&G._ultTitle.artId===av.artId)?G._ultTitle.name:null,
    q:VFX_Q,seed:rand(0,100),max:[0,1.05,1.2,1.35,1.75][tier]||1.2});
  spawnMat(x+(sg||1)*60,y,av.mat,tier>=4?72:44,sg||1,1.5,
    av.mat==="ink"||av.mat==="dust"?null:av.c);
  if(av.mat2)spawnMat(x,y,av.mat2,28,sg||1,1.2,av.c2);
  groundRing(x,y,120+tier*36,av.c2,.7,4.5);
  if(tier>=3&&G.shakeOn!==false)G.shake=Math.max(G.shake,tier>=4?7:5);
  return true;
}

/* ================= 輕重擊小招特效（依招式動作本身設計，非大場面縮小） =================
   大場面是「意象」（巨傘/火柱/雷龍）；小招不畫意象，只表達動作本身，四個通道：
   1) 軌跡幾何：每段輕擊依其動作取形——橫斬扁弧、上挑升弧、突刺直線、雙刀交叉、
      繩鏢蛇形/纏繞螺旋、扇面開合、傘面寬弧、直拳直線/擺拳扁弧/勾拳升弧、收刀內收…
      重擊取其重招形態（劈/旋/滑鏟直線/點燃交叉/治療螺旋）。
   2) 刃緣材質：軌跡邊緣的材質行為——乾筆斷續、血滴垂落、紅纓流蘇、水紋雙線、
      電弧抖動、花瓣脫落飄、魂火回流、火舌舔邊、霜晶、網格交織、醉晃…
   3) 武器殘影：刃身在先前位置的殘留，材質各異（墨痕停留/幻影偏移/電弧抖影/
      花瓣點跡/霜晶虛線/霧暈…），不是圖騰。
   4) 步法塵＋命中反應：墊步/弓步/箭步的腳下材質（花瓣/雪霧/酒花/魂霧/醉步雙塵…）
      與命中瞬間的反應（墨痕/血噴/穿刺星芒/火舌上竄/霜花綻/印記蓋印/網縛收緊/
      魂火被吸回/爪痕…）。
   太極拳維持原陰陽魚演出，不在此列。派生/感知/絕學（tier>=2）維持圖騰＋大場面。 */
const SMALL_FX={
 wumingJian:{seg:["flat","rise","thrust"],heavy:"chop",edge:"dry",after:"ink",step:"inkdust",hit:"inkmark",wmul:1.9},
 jiuhengJian:{seg:["thrust","flatLow","rise"],heavy:"chopLow",edge:"drip",after:"bleed",step:"blooddust",hit:"bloodspray",wmul:1.35},
 wumingQiang:{seg:["thrust","spin","thrustLow"],heavy:"thrust",edge:"tassel",after:"line",step:"stamp",hit:"pierce",wmul:.95},
 jingshenQiang:{seg:["thrust","flat","rise"],heavy:"chopLow",edge:"ripple",after:"ripple",step:"splash",hit:"splashcrown",wmul:1.1},
 fengleiQiang:{seg:["thrust","sweepHeavy","rise"],heavy:"chopLow",edge:"jitter",after:"jitter",step:"heavystamp",hit:"shockcrawl",wmul:1.15},
 xuanfengQiang:{seg:["thrust","flat","chop"],heavy:"thrust",edge:"glint",after:"thin",step:"gritstreak",hit:"converge",wmul:1},
 quyeQiang:{seg:["flat","back","thrust"],heavy:"chopLow",edge:"moonlit",after:"crescent",step:"still",hit:"mooncut",wmul:1.05},
 zhibiShan:{seg:["fan","flick","lowfan"],heavy:"spin",edge:"leaf",after:"wind",step:"leafswirl",hit:"windcut",wmul:1.3},
 yaodianShan:{seg:["fan","lowfan","flick"],heavy:"heal",edge:"dew",after:"mist",step:"dewmist",hit:"dewmist",wmul:1.25},
 caoyeShan:{seg:["flick","fan","lowfan"],heavy:"spin",edge:"grass",after:"wind",step:"grasskick",hit:"grasscut",wmul:1.3},
 sanJichu:{seg:["umb","thrust","spin"],heavy:"spin",edge:"ribpetal",after:"canopy",step:"petaldust",hit:"ribjab",wmul:1.35},
 chunseSan:{seg:["umb","thrustHigh","spin"],heavy:"spin",edge:"petal",after:"petal",step:"petalkick",hit:"petalburst",wmul:1.35},
 yinhunSan:{seg:["throw","fan","whipLow"],heavy:"spin",edge:"soul",after:"soul",step:"soulmist",hit:"soulreturn",wmul:1.15},
 youchunSan:{seg:["back","thrust","spin"],heavy:"spin",edge:"phantom",after:"phantom",step:"phantomstep",hit:"tripleslash",wmul:1.3},
 sangouDao:{seg:["dualF","dualB","cross"],heavy:"ignite",edge:"ember",after:"ember",step:"emberdust",hit:"flamelick",wmul:1.25},
 duanshuiDao:{seg:["dualF","dualB","cross"],heavy:"spin",edge:"wine",after:"wine",step:"winestagger",hit:"winesplash",wmul:1.25},
 jiehuDao:{seg:["flat","chop","chopLow"],heavy:"chopLow",edge:"grit",after:"heavyink",step:"bigdust",hit:"inkgrit",wmul:1.55},
 pozhenDao:{seg:["chop","flat","spin"],heavy:"chopLow",edge:"shard",after:"shard",step:"heavydust",hit:"shatter",wmul:1.5},
 zhanxueDao:{seg:["flat","thrust","back"],heavy:"slide",edge:"frost",after:"frost",step:"snowspray",hit:"frostbloom",wmul:1.2},
 youchenBiao:{seg:["whip","whipLow","wrap"],heavy:"whip",edge:"dustdart",after:"rope",step:"dustkick",hit:"dartpull",wmul:.85},
 xingyunBiao:{seg:["whip","wrap","whipLow"],heavy:"whip",edge:"markrope",after:"purplerope",step:"mistdust",hit:"sealring",wmul:.85},
 suotianBiao:{seg:["whipLow","whip","wrap"],heavy:"whip",edge:"net",after:"net",step:"ropedrag",hit:"netbind",wmul:.85},
 chuixiangQuan:{seg:["jab","swing","hook"],heavy:"jab",edge:"feather",after:"fist",step:"lightdust",hit:"featherburst",wmul:1.7},
 xuanshenQuan:{seg:["jab","swing","hook"],heavy:"spin",edge:"wobble",after:"wobble",step:"stagger",hit:"spiralsplash",wmul:1.6},
 /* ---- 基礎兵器小招（無專屬武學的 15 般：依兵器文法取形，非舊弧光） ---- */
 w_ji:{seg:["flat","hookarc","chop"],heavy:"chopLow",edge:"glint",after:"crescent",step:"heavydust",hit:"hookpull",wmul:1.15},   /* 戟：橫掃→鉤啄回捲→劈 */
 w_fu:{seg:["chop","flatLow","chopLow"],heavy:"chopLow",edge:"grit",after:"heavyink",step:"bigdust",hit:"inkgrit",wmul:1.5},    /* 斧：劈→低掃→沉劈，木屑崩 */
 w_yue:{seg:["flat","chop","cross"],heavy:"chopLow",edge:"dry",after:"bleed",step:"heavydust",hit:"bloodspray",wmul:1.55},    /* 鉞：寬刃橫斬→劈→交叉斬首 */
 w_gou:{seg:["hookarc","flat","wrap"],heavy:"hookarc",edge:"glint",after:"thin",step:"lightdust",hit:"hookpull",wmul:1.1},    /* 鉤：鉤拉弧→橫劃→纏捲 */
 w_cha:{seg:["tri","rise","tri"],heavy:"tri",edge:"glint",after:"line",step:"stamp",hit:"pierce",wmul:1.05},                  /* 叉：三叉直送→挑飛升弧→三叉 */
 w_tang:{seg:["twinarc","flat","twinarc"],heavy:"spin",edge:"grit",after:"wind",step:"bigdust",hit:"shatter",wmul:1.3},       /* 鏜：雙月弧→橫掃→雙月，震波 */
 w_gun:{seg:["flat","back","spin"],heavy:"spin",edge:"leaf",after:"wind",step:"leafswirl",hit:"windcut",wmul:1.25},           /* 棍：橫掃→回撥→迴風環 */
 w_shuo:{seg:["thrust","thrustLow","sweepHeavy"],heavy:"thrust",edge:"tassel",after:"line",step:"heavystamp",hit:"pierce",wmul:1.1}, /* 槊：衝刺直線→低刺→重掃 */
 w_bang:{seg:["jab","swing","chop"],heavy:"chop",edge:"grit",after:"fist",step:"lightdust",hit:"stunburst",wmul:1.45},        /* 棒：點打→橫敲→當頭劈，暈星 */
 w_bian:{seg:["whip","whipLow","wrap"],heavy:"whip",edge:"jitter",after:"rope",step:"dustkick",hit:"netbind",wmul:.9},        /* 鞭：蛇形甩→低掃→纏身螺旋 */
 w_jian2:{seg:["chop","flat","chopLow"],heavy:"chopLow",edge:"shard",after:"shard",step:"heavydust",hit:"shatter",wmul:1.45},  /* 鐧：方正劈砸，碎片崩 */
 w_chui:{seg:["chop","flatLow","quakechop"],heavy:"quakechop",edge:"grit",after:"heavyink",step:"bigdust",hit:"quakehit",wmul:1.6}, /* 錘：掄砸→低掃→震地砸 */
 w_zhua:{seg:["claw","claw","hook"],heavy:"claw",edge:"glint",after:"thin",step:"lightdust",hit:"clawmark",wmul:1.2},         /* 抓：三線爪痕→擒拿勾 */
 w_guai:{seg:["dualF","dualB","cross"],heavy:"dualF",edge:"grit",after:"fist",step:"lightdust",hit:"stunburst",wmul:1.25},    /* 拐：雙拐左右連打→交叉 */
 w_liuxing:{seg:["orbit","orbit","wrap"],heavy:"orbit",edge:"glint",after:"rope",step:"dustkick",hit:"sealring",wmul:1},      /* 流星：鏈錘繞身環→纏捲 */
 /* 有專屬武學兵器的無武學後備（易武/副武器不吻合時仍走緞帶，不落回圖騰弧光） */
 w_dao:{seg:["flat","chop","flatLow"],heavy:"chopLow",edge:"dry",after:"heavyink",step:"bigdust",hit:"inkgrit",wmul:1.45},
 w_jian:{seg:["flat","rise","thrust"],heavy:"chop",edge:"dry",after:"ink",step:"inkdust",hit:"inkmark",wmul:1.5},
 w_qiang:{seg:["thrust","flat","thrustLow"],heavy:"thrust",edge:"tassel",after:"line",step:"stamp",hit:"pierce",wmul:1},
 w_shan:{seg:["fan","flick","lowfan"],heavy:"spin",edge:"leaf",after:"wind",step:"leafswirl",hit:"windcut",wmul:1.3},
 w_san:{seg:["umb","thrust","spin"],heavy:"spin",edge:"ribpetal",after:"canopy",step:"petaldust",hit:"ribjab",wmul:1.35},
 w_shuangdao:{seg:["dualF","dualB","cross"],heavy:"spin",edge:"ember",after:"ember",step:"emberdust",hit:"flamelick",wmul:1.25},
 w_shengbiao:{seg:["whip","whipLow","wrap"],heavy:"whip",edge:"dustdart",after:"rope",step:"dustkick",hit:"dartpull",wmul:.85},
 w_shoujia:{seg:["jab","swing","hook"],heavy:"jab",edge:"feather",after:"fist",step:"lightdust",hit:"featherburst",wmul:1.6}
};
function smallGeoOf(spec,f){
  if(!spec)return "flat";
  if(f.kind==="light"||f.kind==="air"||f.kind==="dash"||f.kind==="launch")
    return spec.seg[Math.min(2,f.step||0)]||spec.seg[0];
  return spec.heavy||spec.seg[2];}
/* 軌跡幾何採樣：回傳路徑陣列，每點 [x,y,寬度倍率]，原點=胸口、+x=前方 */
function smallTrailPaths(geo,R){
  const N=22,arc=(cx,cy,rx,ry,a0,a1,w0,w1,n)=>{
    const pts=[],m=n||N;
    for(let i=0;i<=m;i++){const t=i/m,a=a0+(a1-a0)*t;
      pts.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,w0+(w1-w0)*t]);}
    return pts;};
  const bez=(p0,pc,p1,w0,w1,n)=>{
    const pts=[],m=n||N;
    for(let i=0;i<=m;i++){const t=i/m,mt=1-t;
      pts.push([mt*mt*p0[0]+2*mt*t*pc[0]+t*t*p1[0],
        mt*mt*p0[1]+2*mt*t*pc[1]+t*t*p1[1],w0+(w1-w0)*t]);}
    return pts;};
  switch(geo){
    case "flat":return[arc(0,14,R*1.02,R*.52,-2.55,.45,.7,1)];            /* 橫斬：扁寬弧 */
    case "flatLow":return[arc(0,34,R*.98,R*.44,-2.5,.5,.75,1.05)];        /* 貼身低掃：低身扁弧 */
    case "sweepHeavy":return[arc(0,22,R*1.06,R*.64,-2.62,.62,1.05,1.35)]; /* 馬步重掃：沉身寬弧頭重 */
    case "rise":return[arc(6,10,R*.98,R*.98,.85,-1.85,.95,.5)];           /* 上挑：升弧收尖 */
    case "back":return[arc(0,6,R,R*.85,2.75,.25,.8,1)];                   /* 回斬：自後下掃回前方 */
    case "chop":return[arc(0,-6,R*1.02,R*1.05,-2.3,1.05,.5,1.55)];       /* 劈：頭重下壓 */
    case "chopLow":return[arc(0,2,R*1.05,R,-2.15,1.28,.5,1.65)];         /* 沉劈：壓到低處 */
    case "thrust":return[bez([R*.08,4],[R*.82,-2],[R*1.64,-4],.95,.1)];  /* 突刺：直線收尖 */
    case "thrustLow":return[bez([R*.08,10],[R*.82,26],[R*1.56,42],.95,.1)];
    case "thrustHigh":return[bez([R*.08,-6],[R*.82,-26],[R*1.56,-46],.95,.1)];
    case "spin":return[arc(0,18,R*1.08,R*.5,-2.6,3.68,.85,.85,30)];      /* 迴旋：繞身橢圓環 */
    case "umb":return[arc(0,-10,R*1.13,R*.62,-2.7,.35,.7,1)];            /* 傘擊：寬淺傘面弧 */
    case "fan":return[arc(0,6,R*1.05,R*.78,-2.45,.6,.65,1.05)];          /* 扇揮：扇面弧 */
    case "lowfan":return[arc(0,34,R*1.08,R*.42,-2.6,.5,.7,1.1)];         /* 低掃扇：貼地扁弧 */
    case "flick":return[arc(R*.25,16,R*.72,R*.72,.7,-1.7,.85,.4),        /* 挑腕：小升弧＋風刃前送 */
      bez([R*.62,-R*.52],[R*1.22,-R*.66],[R*1.72,-R*.42],.5,.12)];
    case "throw":return[bez([R*.18,-20],[R*1.02,-36],[R*1.78,28],.7,.18), /* 擲花：拋物弧 */
      arc(0,0,R*.62,R*.62,-1.9,.5,.7,.9,12)];
    case "whip":case "whipLow":{                                          /* 繩鏢：蛇形甩出、末端回捲 */
      const low=geo==="whipLow",pts=[];
      for(let i=0;i<=26;i++){const t=i/26;
        pts.push([t*R*1.72,(low?42:-8)+Math.sin(t*5.4)*(low?17:26)*t-(low?0:14*t),
          .8-.45*t]);}
      return[pts];}
    case "wrap":{                                                         /* 纏繞：引繩＋螺旋收圈 */
      const lead=bez([R*.1,6],[R*.55,-4],[R*.5,-2],.7,.6,10),pts=[];
      for(let i=0;i<=24;i++){const t=i/24,a=Math.PI+t*4.7,r=R*(.56-.4*t);
        pts.push([R*1.04+Math.cos(a)*r,2+Math.sin(a)*r*.82,.75-.4*t]);}
      return[lead,pts];}
    case "dualF":return[arc(-8,2,R*.96,R*.96,-2.05,.78,.8,1.05)];        /* 左刀斬 */
    case "dualB":return[arc(12,10,R*.96,R*.96,.82,-1.98,.9,.55)];         /* 右刀回斬（反向） */
    case "cross":return[arc(0,-2,R,R,-2.28,1.02,.75,1.1),                /* 交叉斬：雙弧交錯 */
      arc(0,10,R,R*.92,2.58,-.78,.75,1.1)];
    case "jab":return[bez([R*.12,2],[R*.7,0],[R*1.3,-2],1.5,.95)];       /* 直拳：短直線、拳頭重 */
    case "swing":return[arc(0,10,R*.88,R*.55,-2.4,.5,.95,1.15)];         /* 擺拳：扁弧 */
    case "hook":return[arc(R*.35,26,R*.62,R*.8,.95,-1.92,1.05,.6)];      /* 勾拳：近身升弧 */
    case "palm":return[.68,.94,1.2].map(k=>arc(-R*.22,4,R*k,R*k,-.78,.78,1.1,.8,14));
    case "heal":{                                                         /* 收袖治療：露水螺旋上升 */
      const pts=[];
      for(let i=0;i<=26;i++){const t=i/26,a=Math.PI*.5+t*5.4;
        pts.push([Math.cos(a)*R*.74,16+Math.sin(a)*R*.6-t*58,.65]);}
      return[pts];}
    case "ignite":return[bez([-R*.06,-R*.44],[R*.3,-R*.1],[R*.66,R*.32],1.35,.5,12),
      bez([-R*.06,R*.36],[R*.3,R*.02],[R*.66,-R*.48],1.35,.5,12)];       /* 嗔焰點燃：胸前交叉 flare */
    case "slide":return[bez([-R*.42,66],[R*.7,62],[R*1.88,56],.85,.28)]; /* 滑鏟/瞬斬：貼地長直線 */
    case "shoulder":return[arc(-R*.1,6,R*.82,R*.96,-1.05,1.05,1.55,1.2)];/* 肩撞：前方鈍楔 */
    case "sheathe":return[arc(0,10,R,R*.85,.78,-2.5,1,.32)];             /* 收刀：弧內收至腰側 */
    case "hookarc":return[arc(R*.3,8,R*.78,R*.78,-2.5,.9,.75,1),        /* 鉤啄：弧末回捲鉤尖 */
      arc(R*1.02,34,26,26,.9,4.6,.6,.25,12)];
    case "tri":return[-.2,0,.2].map(a=>bez([R*.1,4],[R*.8,Math.tan(a)*R*.8],
      [R*1.58,Math.tan(a)*R*1.58],.8,.12));                              /* 三叉：三線直送 */
    case "twinarc":return[arc(0,2,R*1.02,R*.62,-2.55,.5,.7,1),          /* 雙月：上下雙弧 */
      arc(0,30,R*.9,R*.5,-2.4,.45,.6,.9)];
    case "claw":return[-22,0,22].map(off=>arc(off*.4,off,R*.94,R*.8,
      -2.35,.62,.7,1));                                                  /* 爪痕：三線平行弧 */
    case "orbit":return[arc(0,14,R*1.14,R*.56,-2.7,3.9,.7,.7,32)];      /* 流星：鏈環繞身橢圓 */
    case "quakechop":return[arc(0,-14,R*1.04,R*1.12,-2.45,1.32,.45,1.8)];/* 震地砸：高舉重落 */
    /* ---- 空中幾何（與地面區分：斜下切/俯衝線/傾斜環/上升弧，起點在身側上方） ---- */
    case "airSlash":return[arc(-R*.18,-R*.34,R*1.06,R*1.02,-2.15,1.02,.55,1.25)]; /* 空中斜下斬 */
    case "airBack":return[arc(R*.1,-R*.3,R,R*.95,2.5,-.55,.9,.55)];     /* 空中回斬（反向升） */
    case "airThrust":return[bez([R*.02,-R*.3],[R*.78,R*.08],[R*1.62,R*.42],.95,.1)]; /* 空中俯刺斜線 */
    case "airRise":return[arc(R*.16,R*.3,R*.96,R*1.02,.72,-2.0,.95,.45)];/* 空中上挑升弧 */
    case "airSpin":return[arc(0,-6,R*1.16,R*.42,-2.75,3.85,.85,.85,32)];/* 空中旋身傾斜環 */
    case "airCross":return[arc(0,-R*.2,R,R,-2.2,1.05,.75,1.15),
      arc(0,R*.06,R,R*.9,2.5,-.85,.75,1.15)];                            /* 空中交叉斬 */
    case "airFan":return[arc(0,-R*.26,R*1.1,R*.66,-2.6,.42,.7,1.05)];   /* 空中扇面寬弧 */
    case "airWhip": {const pts=[];for(let i=0;i<=26;i++){const t=i/26;
      pts.push([t*R*1.74,-R*.34+Math.sin(t*5.2)*24*t+R*.62*t*t,.8-.45*t]);}
      return[pts];}                                                      /* 空中甩鏢下墜蛇形 */
    case "airClaw":return[-20,0,20].map(off=>arc(off*.4,-R*.22+off,R*.96,
      R*.86,-2.2,.85,.7,1.05));                                          /* 空中爪痕斜切 */
    case "airJab":return[bez([R*.08,-R*.16],[R*.72,R*.02],[R*1.34,R*.16],1.5,.95)]; /* 空中直拳斜下 */
    case "airSpike":return[arc(-R*.3,-R*.55,R*1.12,R*1.2,-1.95,1.25,.4,1.9)]; /* 空中重劈壓落 */
    case "airDive":return[bez([-R*.5,-R*.72],[R*.42,-R*.18],[R*1.5,R*.66],1.1,.3)]; /* 俯衝長斜線 */
    default:return[arc(0,10,R,R*.8,-2.2,.7,.8,1)];
  }
}
/* 沿路徑描邊：reveal 0..1 揭示比例，win 只畫尾段窗口（殘影用） */
function smallStrokePath(pts,reveal,W,color,alpha,opt){
  opt=opt||{};
  const n=pts.length-1,end=Math.max(1,Math.round(n*clamp(reveal,0,1)));
  const start=opt.win?Math.max(0,end-Math.round(n*opt.win)):0;
  if(end-start<1)return;
  ctx.save();ctx.strokeStyle=color;ctx.lineCap="round";ctx.lineJoin="round";
  if(opt.dash)ctx.setLineDash(opt.dash);
  const off=opt.off||[0,0],jit=opt.jitter||0,seed=opt.seed||0;
  for(let i=start;i<end;i++){
    const a=pts[i],b=pts[i+1];
    const ja=jit?Math.sin(i*12.99+seed*7.3)*jit:0,
          jb=jit?Math.sin((i+1)*12.99+seed*7.3)*jit:0;
    ctx.globalAlpha=alpha*(opt.tailFade?(.35+.65*(i-start)/Math.max(1,end-start)):1);
    ctx.lineWidth=Math.max(.8,W*(a[2]+b[2])*.5);
    ctx.beginPath();
    ctx.moveTo(a[0]+off[0]+ja,a[1]+off[1]+ja*.6);
    ctx.lineTo(b[0]+off[0]+jb,b[1]+off[1]+jb*.6);
    ctx.stroke();}
  ctx.restore();
}
function smallHead(pts,reveal){
  const i=Math.min(pts.length-1,Math.max(0,Math.round((pts.length-1)*clamp(reveal,0,1))));
  return pts[i];}
function smallNormal(pts,i){
  const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
  const dx=b[0]-a[0],dy=b[1]-a[1],dl=Math.hypot(dx,dy)||1;
  return[-dy/dl,dx/dl];}
/* 武器殘影材質：刃身先前位置的殘留形態 */
const SMALL_AFTER={
 ink:{mode:"stain",color:"ink",w:1.25,alpha:.34,n:1},
 heavyink:{mode:"stain",color:"ink",w:1.5,alpha:.4,n:1},
 bleed:{mode:"stain",color:"c2",w:1.3,alpha:.3,n:1},
 line:{mode:"window",color:"c",w:.8,alpha:.5,n:2,gap:.17},
 thin:{mode:"window",color:"c",w:.55,alpha:.55,n:3,gap:.13},
 crescent:{mode:"window",color:"c",w:.7,alpha:.45,n:2,gap:.2},
 wind:{mode:"window",color:"c",w:.9,alpha:.34,n:2,gap:.18},
 mist:{mode:"stain",color:"c",w:1.7,alpha:.16,n:1},
 soul:{mode:"stain",color:"c",w:1.5,alpha:.2,n:1},
 wine:{mode:"stain",color:"c2",w:1.35,alpha:.22,n:1},
 canopy:{mode:"offset",color:"c",w:1,alpha:.32,n:2,gap:.15,off:[-13,7]},
 phantom:{mode:"offset",color:"c2",w:1,alpha:.42,n:3,gap:.14,off:[-16,9]},
 petal:{mode:"dots",color:"c2",w:1,alpha:.8,n:1},
 ember:{mode:"window",color:"c2",w:.85,alpha:.55,n:2,gap:.15},
 shard:{mode:"window",color:"c2",w:.9,alpha:.5,n:2,gap:.16,dash:[7,6]},
 frost:{mode:"window",color:"c",w:.8,alpha:.6,n:2,gap:.16,dash:[3,5]},
 jitter:{mode:"window",color:"c",w:.7,alpha:.6,n:2,gap:.15,jitter:5},
 rope:{mode:"window",color:"c2",w:.7,alpha:.5,n:2,gap:.17},
 purplerope:{mode:"window",color:"c",w:.75,alpha:.55,n:2,gap:.16},
 net:{mode:"window",color:"c2",w:.65,alpha:.5,n:2,gap:.17},
 fist:{mode:"window",color:"c",w:1.05,alpha:.45,n:2,gap:.16},
 wobble:{mode:"offset",color:"c2",w:1,alpha:.36,n:2,gap:.17,off:[-9,11]},
 ripple:{mode:"window",color:"c2",w:.8,alpha:.45,n:2,gap:.18}
};
function drawSmallAfter(f,spec,paths,reveal,W,fade){
  const st=SMALL_AFTER[spec.after];if(!st)return;
  const col=st.color==="ink"?"#262b26":st.color==="c2"?f.c2:f.c;
  const n=VFX_Q===0?1:st.n;
  paths.forEach(pts=>{
    if(st.mode==="stain"){
      smallStrokePath(pts,reveal,W*st.w,col,st.alpha*fade,{tailFade:true,seed:f.seed});
    }else if(st.mode==="dots"){ /* 花瓣點跡：沿已走過軌跡留瓣 */
      ctx.save();ctx.fillStyle=col;
      const end=Math.round((pts.length-1)*reveal);
      for(let i=2;i<=end;i+=2){const p=pts[i];
        ctx.globalAlpha=.75*fade*(i/end);
        ctx.save();ctx.translate(p[0],p[1]+((i*29)%13)-4);ctx.rotate(i*1.7);
        ctx.beginPath();ctx.ellipse(0,0,6.5,3.2,0,0,6.29);ctx.fill();ctx.restore();}
      ctx.restore();
    }else{
      for(let k=1;k<=n;k++){
        const rv=reveal*(1-k*(st.gap||.16));if(rv<.06)continue;
        const off=st.mode==="offset"?[st.off[0]*k,st.off[1]*k]:null;
        smallStrokePath(pts,rv,W*st.w,col,st.alpha*fade*(1-k*.22),
          {win:.3,off,dash:st.dash,jitter:st.jitter,seed:(f.seed||0)+k*3});}
    }});
}
/* 刃緣材質：沿揭示軌跡的邊緣行為 */
function drawSmallEdge(f,spec,paths,reveal,R,W,fade,age){
  const edge=spec.edge,seed=f.seed||0;
  const rnd=i=>{const v=Math.sin(seed*91.7+i*127.1)*43758.5453;return v-Math.floor(v);};
  const step=VFX_Q===0?3:2;
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  paths.forEach((pts,pi)=>{
    const end=Math.max(1,Math.round((pts.length-1)*reveal));
    const head=pts[end];
    const each=fn=>{for(let i=1;i<=end;i+=step)fn(i,pts[i],smallNormal(pts,i));};
    switch(edge){
      case "dry": /* 乾筆飛白：內側斷續墨痕＋甩出墨點 */
        smallStrokePath(pts,reveal,W*.85,"#262b26",.5*fade,
          {dash:[R*.3,R*.17],off:[0,3],seed});
        each((i,p,nm)=>{ctx.globalAlpha=.8*fade;ctx.fillStyle="#262b26";
          ctx.beginPath();ctx.ellipse(p[0]+nm[0]*(10+rnd(i)*14),
            p[1]+nm[1]*(10+rnd(i)*14),2.6,4.4,i,0,6.29);ctx.fill();});break;
      case "drip": /* 血滴垂落：刃緣血珠下墜 */
        each((i,p,nm)=>{const fall=((age*1.6+rnd(i))%1)*34;
          ctx.globalAlpha=.85*fade*(1-fall/44);ctx.fillStyle=f.c2;
          ctx.beginPath();ctx.ellipse(p[0]+nm[0]*7,p[1]+nm[1]*7+fall,
            2.7,4.6+fall*.06,0,0,6.29);ctx.fill();});break;
      case "tassel": /* 紅纓流蘇：槍尖後拖三縷 */
        ctx.strokeStyle=f.c2;ctx.lineWidth=3.6;
        for(let k=-1;k<=1;k++){ctx.globalAlpha=.85*fade;ctx.beginPath();
          ctx.moveTo(head[0]-14,head[1]+k*3);
          ctx.quadraticCurveTo(head[0]-44,head[1]+k*10+Math.sin(age*18+k)*5,
            head[0]-74,head[1]+k*7+Math.sin(age*18+k*2)*8);ctx.stroke();}
        break;
      case "ripple": /* 江流水紋：平行雙波線＋水滴 */
        [-1,1].forEach(s=>{ctx.strokeStyle=s<0?f.c:f.c2;ctx.lineWidth=2.2;
          ctx.globalAlpha=.65*fade;ctx.beginPath();
          for(let i=0;i<=end;i++){const p=pts[i],nm=smallNormal(pts,i);
            const o=s*(9+Math.sin(i*1.15+age*9)*3.4);
            i?ctx.lineTo(p[0]+nm[0]*o,p[1]+nm[1]*o)
             :ctx.moveTo(p[0]+nm[0]*o,p[1]+nm[1]*o);}
          ctx.stroke();});
        each((i,p,nm)=>{ctx.globalAlpha=.8*fade;ctx.fillStyle=f.c;
          ctx.beginPath();ctx.arc(p[0]+nm[0]*13,p[1]+nm[1]*13+age*16,2.4,0,6.29);
          ctx.fill();});break;
      case "jitter": /* 雷光：抖動電弧＋分叉 */
        smallStrokePath(pts,reveal,2.6,"#fffaf0",.9*fade,{jitter:6,seed:seed+9});
        each((i,p,nm)=>{if(i%4>1)return;
          ctx.globalAlpha=.75*fade;ctx.strokeStyle=f.c2;ctx.lineWidth=1.8;
          ctx.beginPath();ctx.moveTo(p[0],p[1]);
          ctx.lineTo(p[0]+nm[0]*22+(rnd(i)-.5)*12,p[1]+nm[1]*22+(rnd(i+3)-.5)*12);
          ctx.stroke();});break;
      case "glint": /* 鋒芒：沿刃星點閃爍、向尖匯聚 */
        each((i,p)=>{const s=(4+rnd(i)*6)*(0.6+0.4*Math.sin(age*22+i*2));
          ctx.globalAlpha=.9*fade;ctx.strokeStyle="#fffaf0";ctx.lineWidth=1.7;
          ctx.beginPath();
          ctx.moveTo(p[0]-s,p[1]);ctx.lineTo(p[0]+s,p[1]);
          ctx.moveTo(p[0],p[1]-s);ctx.lineTo(p[0],p[1]+s);ctx.stroke();});break;
      case "moonlit": /* 月華清輝：霜點＋尖端小月牙 */
        each((i,p,nm)=>{ctx.globalAlpha=.85*fade;ctx.fillStyle=f.c;
          ctx.beginPath();ctx.arc(p[0]+nm[0]*11,p[1]+nm[1]*11,2.1,0,6.29);ctx.fill();});
        ctx.globalAlpha=.95*fade;ctx.fillStyle=f.c;ctx.beginPath();
        ctx.arc(head[0]+8,head[1]-6,10,-1.35,1.35,true);
        ctx.quadraticCurveTo(head[0]+17,head[1]-6,head[0]+8,head[1]-16);ctx.fill();
        break;
      case "leaf":case "grass":case "petal":case "feather":{ /* 葉/草/瓣/羽：自刃緣脫落飄散 */
        each((i,p,nm)=>{
          const drift=age*(26+rnd(i)*30),x=p[0]+nm[0]*8-drift*.55,
                y=p[1]+nm[1]*8+drift*(edge==="petal"?.5:.28)+Math.sin(age*9+i)*4;
          ctx.save();ctx.translate(x,y);ctx.rotate(i*1.3+age*5);
          ctx.globalAlpha=.88*fade;ctx.fillStyle=i%4<2?f.c:f.c2;
          ctx.beginPath();
          if(edge==="grass"){ctx.moveTo(0,7);ctx.quadraticCurveTo(2.4,-2,7,-9);
            ctx.quadraticCurveTo(1,-3,-2.4,7);ctx.closePath();}
          else if(edge==="feather"){ctx.ellipse(0,0,9,2.6,0,0,6.29);}
          else ctx.ellipse(0,0,edge==="petal"?7.4:6.4,3.1,0,0,6.29);
          ctx.fill();ctx.restore();});}break;
      case "dew": /* 露珠：刃緣水珠滑落、折光 */
        each((i,p,nm)=>{const slide=((age*1.2+rnd(i))%1)*18;
          ctx.globalAlpha=.5*fade;ctx.fillStyle=f.c;
          ctx.beginPath();ctx.arc(p[0]+nm[0]*8,p[1]+nm[1]*8+slide,5.6,0,6.29);ctx.fill();
          ctx.globalAlpha=.95*fade;ctx.fillStyle="#fffaf0";
          ctx.beginPath();ctx.arc(p[0]+nm[0]*8-1.6,p[1]+nm[1]*8+slide-2,1.5,0,6.29);
          ctx.fill();});break;
      case "ribpetal": /* 傘骨：骨架隨掃掠張開、傘緣花瓣 */
        ctx.strokeStyle=f.c2;ctx.lineWidth=2;
        each((i,p)=>{ctx.globalAlpha=.7*fade;ctx.beginPath();
          ctx.moveTo(0,-6);ctx.lineTo(p[0],p[1]);ctx.stroke();
          ctx.globalAlpha=.9*fade;ctx.fillStyle=f.c;
          ctx.beginPath();ctx.ellipse(p[0],p[1],6,3,i,0,6.29);ctx.fill();});break;
      case "soul": /* 魂火回流：幽火自刃緣向身回收 */
        each((i,p)=>{const back=age*(.35+rnd(i)*.4);
          const x=p[0]*(1-back),y=p[1]*(1-back)-age*10;
          ctx.globalAlpha=.4*fade;ctx.fillStyle=f.c;
          ctx.beginPath();ctx.arc(x,y,7.5,0,6.29);ctx.fill();
          ctx.globalAlpha=.92*fade;
          ctx.beginPath();ctx.ellipse(x,y-2,3,5.4,0,0,6.29);ctx.fill();});break;
      case "phantom": /* 幻影傘緣：偏移傘影線 */
        smallStrokePath(pts,reveal,W*.7,f.c2,.4*fade,{off:[-19,11],seed});
        smallStrokePath(pts,reveal,W*.55,f.c,.3*fade,{off:[-36,20],seed});break;
      case "ember": /* 業火舔邊：火舌沿外緣竄動 */
        each((i,p,nm)=>{const h=13+rnd(i)*13+Math.sin(age*26+i*2.4)*4.5;
          ctx.globalAlpha=.88*fade;ctx.fillStyle=i%4<2?f.c:f.c2;
          ctx.beginPath();
          ctx.moveTo(p[0]-nm[1]*5,p[1]+nm[0]*5);
          ctx.quadraticCurveTo(p[0]+nm[0]*h*.55,p[1]+nm[1]*h*.55,
            p[0]+nm[0]*h,p[1]+nm[1]*h);
          ctx.quadraticCurveTo(p[0]+nm[0]*h*.45+nm[1]*3,p[1]+nm[1]*h*.45-nm[0]*3,
            p[0]+nm[1]*5,p[1]-nm[0]*5);
          ctx.closePath();ctx.fill();});break;
      case "wine":case "wobble": /* 酒花飛濺（醉晃另有軌跡偏移殘影） */
        each((i,p,nm)=>{const sp=age*(30+rnd(i)*36);
          ctx.globalAlpha=.85*fade*(1-age*.55);ctx.fillStyle=i%4<2?f.c:f.c2;
          ctx.beginPath();ctx.ellipse(p[0]+nm[0]*(7+sp*.5),
            p[1]+nm[1]*(7+sp*.5)+sp*.42,2.8,4.2,i,0,6.29);ctx.fill();});break;
      case "grit": /* 戰塵：粗礫沿刃崩濺 */
        each((i,p,nm)=>{ctx.save();
          ctx.translate(p[0]+nm[0]*(9+rnd(i)*15),p[1]+nm[1]*(9+rnd(i)*15));
          ctx.rotate(i*2.1+age*6);ctx.globalAlpha=.85*fade;
          ctx.fillStyle=i%4<2?"#8a7a5c":f.c2;ctx.fillRect(-3,-2,6,4);ctx.restore();});
        break;
      case "shard": /* 鐵衣碎片：方片沿刃飛旋 */
        each((i,p,nm)=>{ctx.save();
          ctx.translate(p[0]+nm[0]*13,p[1]+nm[1]*13);ctx.rotate(i*1.9+age*9);
          ctx.globalAlpha=.92*fade;ctx.fillStyle=i%4<2?f.c:f.c2;
          ctx.fillRect(-5.4,-3.4,10.8,6.8);ctx.restore();});break;
      case "frost": /* 霜晶：菱晶沿刃綻放 */
        each((i,p,nm)=>{ctx.save();
          ctx.translate(p[0]+nm[0]*11,p[1]+nm[1]*11);ctx.rotate(i*1.1);
          ctx.globalAlpha=.92*fade;ctx.fillStyle=f.c;
          ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(3.4,0);ctx.lineTo(0,7);
          ctx.lineTo(-3.4,0);ctx.closePath();ctx.fill();ctx.restore();});break;
      case "dustdart": /* 遊塵：繩身揚塵、鏢尖 glint */
        each((i,p)=>{ctx.globalAlpha=.3*fade;ctx.fillStyle="#cbb894";
          ctx.beginPath();ctx.ellipse(p[0],p[1]+7,8.5,4.6,0,0,6.29);ctx.fill();});
        ctx.globalAlpha=.95*fade;ctx.strokeStyle="#fffaf0";ctx.lineWidth=2;
        ctx.beginPath();
        ctx.moveTo(head[0]-10,head[1]);ctx.lineTo(head[0]+10,head[1]);
        ctx.moveTo(head[0],head[1]-10);ctx.lineTo(head[0],head[1]+10);ctx.stroke();
        break;
      case "markrope": /* 失魂繩光：紫光環珠沿繩滑向鏢尖 */
        smallStrokePath(pts,reveal,W*1.7,f.c,.28*fade,{seed});
        each((i,p)=>{ctx.globalAlpha=.9*fade;ctx.strokeStyle=f.c;ctx.lineWidth=2;
          ctx.beginPath();ctx.arc(p[0],p[1],5.6,i+age*7,i+age*7+4.6);ctx.stroke();});
        break;
      case "net": /* 天羅網光：繩弧與內弧交織成網 */
        ctx.strokeStyle=f.c2;ctx.lineWidth=1.8;
        each((i,p)=>{ctx.globalAlpha=.72*fade;ctx.beginPath();
          ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0]*.58,p[1]*.58+8);ctx.stroke();});
        smallStrokePath(pts.map(p=>[p[0]*.58,p[1]*.58+8,p[2]]),reveal,2,f.c2,
          .6*fade,{seed});break;
    }
    if(pi===0&&(f.kind==="light"||f.kind==="heavy")&&
       (spec.seg[2]==="thrust"||spec.heavy==="jab")&&reveal>.72){
      /* 突刺/直拳收勢：尖端衝擊小環 */
      ctx.globalAlpha=.8*fade*(1-age*.4);ctx.strokeStyle=f.c;ctx.lineWidth=2.6;
      ctx.beginPath();ctx.ellipse(head[0],head[1],10+age*22,(10+age*22)*.72,0,0,6.29);
      ctx.stroke();}
  });
  ctx.restore();
}
/* 小招軌跡主繪：殘影（底）→ 刃緣材質 → 主軌跡三層（暈/身/芯） */
/* 緞帶填充：沿路徑法線展開的收尖帶面（起細→中寬→尖收），與舊弧光描邊一眼可分 */
function smallRibbon(pts,reveal,wBase,color,alpha){
  const n=pts.length-1,end=Math.max(1,Math.round(n*clamp(reveal,0,1)));
  if(end<2)return;
  ctx.save();ctx.fillStyle=color;ctx.globalAlpha=alpha;
  ctx.beginPath();
  for(let i=0;i<=end;i++){
    const p=pts[i],nm=smallNormal(pts,i),tt=i/Math.max(1,end);
    const w=wBase*p[2]*(.3+1.95*Math.pow(Math.sin(Math.PI*Math.min(1,tt*1.04)),.8));
    i?ctx.lineTo(p[0]+nm[0]*w,p[1]+nm[1]*w):ctx.moveTo(p[0]+nm[0]*w,p[1]+nm[1]*w);}
  for(let i=end;i>=0;i--){
    const p=pts[i],nm=smallNormal(pts,i),tt=i/Math.max(1,end);
    const w=wBase*p[2]*(.3+1.95*Math.pow(Math.sin(Math.PI*Math.min(1,tt*1.04)),.8));
    ctx.lineTo(p[0]-nm[0]*w,p[1]-nm[1]*w);}
  ctx.closePath();ctx.fill();ctx.restore();
}
function drawSmallTrail(f,R,W,fade,age){
  const spec=SMALL_FX[f.artId];if(!spec)return;
  const geo=f.geo||smallGeoOf(spec,f),paths=smallTrailPaths(geo,R);
  const reveal=1-Math.pow(1-clamp(age*1.3,0,1),2.3);
  const wBase=W*(spec.wmul||1)*(f.kind==="heavy"?1.22:1)*(f.air?1.12:1);
  drawSmallAfter(f,spec,paths,reveal,wBase,fade);
  if(age>.42){ /* 餘韻：軌跡殘影帶在原位停留淡出（墨痕/瓣跡/霜線…），
      不是再揮一次——揭示凍結、只剩材質色殘留。 */
    const lp=(age-.42)/.58;
    paths.forEach(pts=>{
      smallRibbon(pts,1,wBase*1.25,f.c2,.34*(1-lp)*fade);
      smallStrokePath(pts,1,Math.max(1.2,wBase*.3),f.c,.4*(1-lp)*fade,
        {seed:f.seed});});}
  paths.forEach(pts=>{ /* 帶面底（副色）→ 帶面身（主色）→ 刃口亮線 */
    smallRibbon(pts,reveal,wBase*1.55,f.c,.5*fade);
    smallRibbon(pts,reveal,wBase,f.c2,.62*fade);});
  drawSmallEdge(f,spec,paths,reveal,R,wBase,fade,age);
  paths.forEach(pts=>{
    smallStrokePath(pts,reveal,Math.max(1.6,wBase*.4),"#fffaf0",.95*fade,
      {seed:f.seed});
    /* 刃尖疾光：揭示頭部的伸長菱形＋尾隨速度線，讀得出揮擊方向 */
    const hi=Math.min(pts.length-1,Math.max(1,Math.round((pts.length-1)*reveal)));
    const hp=pts[hi],pp=pts[hi-1];
    const dx=hp[0]-pp[0],dy=hp[1]-pp[1],dl=Math.hypot(dx,dy)||1;
    const ux=dx/dl,uy=dy/dl,nx=-uy,ny=ux,L=wBase*3.4+16;
    ctx.save();ctx.globalAlpha=.95*fade;ctx.fillStyle="#fffaf0";
    ctx.beginPath();
    ctx.moveTo(hp[0]+ux*L,hp[1]+uy*L);
    ctx.lineTo(hp[0]+nx*wBase*.55,hp[1]+ny*wBase*.55);
    ctx.lineTo(hp[0]-ux*L*.5,hp[1]-uy*L*.5);
    ctx.lineTo(hp[0]-nx*wBase*.55,hp[1]-ny*wBase*.55);
    ctx.closePath();ctx.fill();
    ctx.strokeStyle=f.c;ctx.lineCap="round";
    for(let k=-1;k<=1;k++){
      ctx.globalAlpha=.5*fade;ctx.lineWidth=2.2;
      ctx.beginPath();
      ctx.moveTo(hp[0]-ux*14+nx*k*11,hp[1]-uy*14+ny*k*11);
      ctx.lineTo(hp[0]-ux*(44+Math.abs(k)*10)+nx*k*13,
        hp[1]-uy*(44+Math.abs(k)*10)+ny*k*13);
      ctx.stroke();}
    ctx.restore();});
  if(f.air){ /* 空中專屬：下墜風線＋滯空環，與地面小招區分 */
    ctx.save();ctx.strokeStyle="#dff2ee";ctx.lineCap="round";
    for(let i=0;i<7;i++){
      const x=-R*.7+i*R*.24+((f.seed*13+i*37)%17)-8;
      const y0=-R*.85+((i*53)%40),len=34+((i*29)%30);
      ctx.globalAlpha=.34*fade;ctx.lineWidth=2.4;
      ctx.beginPath();ctx.moveTo(x,y0+age*46);ctx.lineTo(x-7,y0+len+age*46);
      ctx.stroke();}
    ctx.globalAlpha=.4*fade;ctx.strokeStyle=f.c;ctx.lineWidth=2.6;
    ctx.beginPath();ctx.ellipse(0,R*.72,R*(.5+age*.34),R*.16,0,0,6.29);
    ctx.stroke();ctx.restore();}
}
/* 步法塵：墊步（段0）/弓步（段1）/箭步（段2）/重擊踏地，材質隨武學 */
const SMALL_STEP={
 inkdust:{kind:"dust",color:"#b8b0a0",pattern:"back"},
 blooddust:{kind:"dust",color:"#9a6a5e",pattern:"back"},
 stamp:{kind:"dust",color:"#cbb894",pattern:"stamp"},
 splash:{kind:"ink",color:"#8fc7dd",pattern:"splash"},
 heavystamp:{kind:"dust",color:"#c4ae84",pattern:"stamp",big:1},
 gritstreak:{kind:"chip",color:"#c9b48a",pattern:"spray"},
 still:{kind:"dust",color:"#d8e2e8",pattern:"still"},
 leafswirl:{kind:"leaf",color:"#7fa06a",pattern:"swirl"},
 dewmist:{kind:"mist",color:"#b8e0d8",pattern:"rise"},
 grasskick:{kind:"leaf",color:"#a8b86a",pattern:"spray"},
 petaldust:{kind:"petal",color:"#f2d8e2",pattern:"back"},
 petalkick:{kind:"petal",color:"#f2b8c8",pattern:"swirl"},
 soulmist:{kind:"mist",color:"#a8d8c8",pattern:"rise"},
 phantomstep:{kind:"mist",color:"#c8b8f2",pattern:"phantom"},
 emberdust:{kind:"ember",color:"#ff8a5c",pattern:"back"},
 winestagger:{kind:"ink",color:"#d8b878",pattern:"stagger"},
 bigdust:{kind:"dust",color:"#c4ae84",pattern:"stamp",big:1},
 heavydust:{kind:"dust",color:"#b89a6e",pattern:"stamp",big:1},
 snowspray:{kind:"frost",color:"#eef4f8",pattern:"spray"},
 dustkick:{kind:"dust",color:"#cbb894",pattern:"back"},
 mistdust:{kind:"mist",color:"#b98ae0",pattern:"rise"},
 ropedrag:{kind:"dust",color:"#cbb894",pattern:"drag"},
 lightdust:{kind:"dust",color:"#d8d2c2",pattern:"back"},
 stagger:{kind:"dust",color:"#d8c49a",pattern:"stagger"}
};
function smallStepFx(av,spec,x,y,sg,step,kind,power){
  if(!G||VFX_OFF||!spec)return;
  const st=SMALL_STEP[spec.step];if(!st)return;
  const heavy=kind==="heavy"||kind==="martial";
  const inten=heavy?1.5:.62+step*.34+(power||0)*.4; /* 墊步輕、箭步重、重擊踏地 */
  const n=vfxN(Math.round(7*inten*(st.big?1.4:1)));
  const push=(px,py,z,vx,vz,r,kind2,color,t)=>{
    G.particles.push({x:px,y:beltY(py),z,vx,vy:rand(-16,16),vz,
      t:t||rand(.34,.72),max:.72,color:color||st.color,r,
      kind:kind2||st.kind,rot:rand(0,6.28),vr:rand(-9,9),
      grav:st.kind==="mist"||st.kind==="dust"?.14:.72,seed:rand(0,6.28)});};
  const heelX=x-sg*16;
  switch(st.pattern){
    case "stamp":
      groundRing(x,y,(heavy?64:44)*inten,av.c2,.42,2.6);
      for(let i=0;i<n;i++)push(heelX+rand(-24,24),y+rand(-10,10),rand(2,12),
        rand(-110,110)*inten,rand(24,86)*inten,rand(4.5,9));break;
    case "splash":
      for(let i=0;i<n;i++)push(heelX+rand(-18,18),y+rand(-8,8),rand(2,10),
        rand(-84,84),rand(110,230)*inten,rand(2.2,3.8));break;
    case "swirl":
      for(let i=0;i<n;i++){const a=rand(0,6.28),rr=rand(14,40);
        push(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.4,rand(4,30),
          -Math.sin(a)*120*inten,rand(36,96),rand(3,5.2));}break;
    case "rise":
      for(let i=0;i<n;i++)push(heelX+rand(-22,22),y+rand(-10,10),rand(2,16),
        rand(-30,30),rand(52,128)*inten,rand(5,10));break;
    case "spray":
      for(let i=0;i<n;i++)push(heelX,y+rand(-8,8),rand(2,14),
        sg*rand(90,240)*inten,rand(18,84),rand(2.6,5));break;
    case "stagger": /* 醉步：左右雙塵、重心搖晃 */
      [-30,26].forEach((off,k)=>{
        for(let i=0;i<Math.ceil(n/2);i++)
          push(x+off+rand(-12,12),y+rand(-8,8),rand(2,12),
            (k?-1:1)*rand(30,96),rand(20,70),rand(4,8));});break;
    case "phantom": /* 幻影步：身後兩道紫霧足跡 */
      [20,46].forEach((off,k)=>{
        for(let i=0;i<Math.ceil(n/2);i++)
          push(x-sg*off+rand(-10,10),y+rand(-7,7),rand(2,10),
            -sg*rand(8,40),rand(16,52),rand(5,9.5),"mist",
            k?"#9a8ae0":"#c8b8f2",rand(.5,.9));});break;
    case "drag": /* 繩拖地：身後塵線 */
      for(let i=0;i<n;i++)push(x-sg*(10+i*13),y+rand(-6,6),rand(1,7),
        -sg*rand(16,54),rand(8,36),rand(3.6,7));break;
    case "still": /* 不動如山：僅一圈微塵環 */
      groundRing(x,y,40*inten,av.c,.5,2);
      for(let i=0;i<Math.min(3,n);i++)push(heelX+rand(-16,16),y+rand(-8,8),
        rand(2,8),rand(-36,36),rand(12,40),rand(3.6,6.4));break;
    default: /* back：墊步蹬地、塵向後揚 */
      for(let i=0;i<n;i++)push(heelX+rand(-12,12),y+rand(-9,9),rand(2,14),
        -sg*rand(44,142)*inten,rand(16,78)*inten,rand(3.4,7.6));
  }
  capParticles();
}
/* 命中反應：命中瞬間在敵人身上的反應形態（非圖騰、非大場面縮小） */
function drawSmallHit(f,vw,vh){
  const age=1-f.t/f.max,sc=projScale(f.y);
  const x=projX(f.x,vw),y=projY(f.y,vh)-(f.z||56)*.92,sg=f.sign||1;
  const fade=Math.sin(Math.min(1,age)*Math.PI);
  if(fade<=0)return;
  const R=(f.crit?46:34)*sc,grow=.45+age*.85;
  const segAng=[.18,-.72,.02][f.step||0]; /* 命中切口方向隨段位動作 */
  ctx.save();ctx.translate(x,y);ctx.scale(sg,1);
  /* 命中衝擊（微型，非大場面）：白芯閃＋沿切口方向火花＋小環，
     只在命中瞬間前段出現，讀得出「打中了」與方向。 */
  if(age<.5){const ip=age/.5,inv=1-ip;
    ctx.save();ctx.globalAlpha=inv*.85*fade;ctx.fillStyle="#fffaf0";
    ctx.beginPath();ctx.arc(0,0,(f.crit?17:12)*inv*sc+3,0,6.29);ctx.fill();
    ctx.globalAlpha=inv*.55*fade;ctx.strokeStyle=f.c;ctx.lineWidth=2.4;
    ctx.beginPath();ctx.arc(0,0,(10+ip*(f.crit?44:32))*sc,0,6.29);ctx.stroke();
    ctx.lineCap="round";
    for(let i=0;i<(f.crit?7:5);i++){
      const a=segAng+(i-2)*.42,d=(14+ip*34)*sc;
      ctx.globalAlpha=inv*.9*fade;ctx.strokeStyle=i%2?f.c:"#fffaf0";
      ctx.lineWidth=2.2;ctx.beginPath();
      ctx.moveTo(Math.cos(a)*d*.45,Math.sin(a)*d*.45);
      ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d);ctx.stroke();}
    ctx.restore();}
  ctx.lineCap="round";ctx.lineJoin="round";
  const S=(col,w,al)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.globalAlpha=al*fade;};
  const F=(col,al)=>{ctx.fillStyle=col;ctx.globalAlpha=al*fade;};
  const slashMark=(ang,len,w,col,al,ox,oy)=>{
    ctx.save();ctx.translate(ox||0,oy||0);ctx.rotate(ang);S(col,w,al);ctx.beginPath();
    ctx.moveTo(-len*.72,-len*.3);ctx.quadraticCurveTo(0,len*.12,len*.78,len*.34);
    ctx.stroke();ctx.restore();};
  const droplets=(n,col,up,spread)=>{
    for(let i=0;i<n;i++){const a=-1.2+i*(2.4/Math.max(1,n-1));
      const d=R*grow*(.7+((i*37)%10)/16);
      F(col,.9);ctx.beginPath();
      ctx.ellipse(Math.cos(a)*d,Math.sin(a)*d*.7-up*age*R*.5+age*age*22,
        2.7,4.4,a,0,6.29);ctx.fill();}};
  switch(f.hit){
    case "inkmark": /* 墨痕：切口墨線停留、墨點濺 */
      slashMark(segAng,R*1.5,7,"#262b26",.88);
      slashMark(segAng,R*1.5,2.6,f.c,.95);
      droplets(5,"#262b26",.4);break;
    case "bloodspray": /* 血噴：沿切口方向噴濺垂落 */
      slashMark(segAng,R*1.35,5,f.c2,.95);
      droplets(8,f.c2,.9);break;
    case "pierce": /* 穿刺：星芒＋貫穿線 */
      S("#fffaf0",3,.95);for(let i=0;i<6;i++){const a=i*1.05+.35;
        ctx.beginPath();ctx.moveTo(Math.cos(a)*R*.16,Math.sin(a)*R*.16);
        ctx.lineTo(Math.cos(a)*R*grow,Math.sin(a)*R*grow);ctx.stroke();}
      S(f.c,3.4,.9);ctx.beginPath();ctx.moveTo(-R*1.15,3);ctx.lineTo(R*.5,0);
      ctx.stroke();break;
    case "splashcrown": /* 水花冠：水滴上湧成冠＋漣漪 */
      droplets(9,f.c,1.15);
      S(f.c2,2.6,.85);ctx.beginPath();
      ctx.ellipse(0,R*.42,R*grow*.95,R*grow*.3,0,0,6.29);ctx.stroke();break;
    case "shockcrawl": /* 電弧爬身：鋸齒電流在敵身竄動 */
      for(let k=0;k<3;k++){S(k?"#ffd76a":"#fffaf0",k?2.2:3,.92);
        ctx.beginPath();let px=-R*.7,py=-R*.5+k*R*.5;
        ctx.moveTo(px,py);
        for(let i=1;i<=5;i++){px+=R*.3;
          py+=((i*53+k*29)%17-8)*1.6;ctx.lineTo(px,py);}
        ctx.stroke();}
      droplets(4,"#ffd76a",.7);break;
    case "converge": /* 鋒芒匯聚：碎光向命中點收攏（聚怪感） */
      for(let i=0;i<7;i++){const a=i*.9+.4,d=R*(1.25-age*.75);
        S(f.c,2.4,.92);ctx.beginPath();
        ctx.moveTo(Math.cos(a)*d,Math.sin(a)*d);
        ctx.lineTo(Math.cos(a)*d*.55,Math.sin(a)*d*.55);ctx.stroke();}
      F("#fffaf0",.95);ctx.beginPath();ctx.arc(0,0,4.4,0,6.29);ctx.fill();break;
    case "mooncut": /* 月華切口：清輝弧切＋霜點 */
      S(f.c,4.4,.95);ctx.beginPath();
      ctx.arc(0,0,R*grow*.82,-1.15,1.15);ctx.stroke();
      S("#fffaf0",1.8,.9);ctx.beginPath();
      ctx.arc(3,0,R*grow*.82,-1.15,1.15);ctx.stroke();
      droplets(5,f.c,.5);break;
    case "windcut": /* 風刃切：三道平行風切＋葉 */
      [-.42,0,.42].forEach((off,k)=>{
        S(k===1?f.c:f.c2,3,.92);ctx.beginPath();
        ctx.moveTo(-R*grow,off*R+R*.24);
        ctx.quadraticCurveTo(0,off*R-R*.3,R*grow,off*R-R*.06);ctx.stroke();});
      droplets(4,f.c2,.8);break;
    case "dewmist": /* 藥霧露：霧團擴散＋露珠 */
      F(f.c,.3);ctx.beginPath();ctx.arc(0,0,R*grow*1.05,0,6.29);ctx.fill();
      droplets(7,f.c,.65);
      F("#fffaf0",.9);ctx.beginPath();ctx.arc(-R*.2,-R*.3,2.4,0,6.29);ctx.fill();
      break;
    case "grasscut": /* 草葉切：草屑飛＋燎尖火星 */
      for(let i=0;i<8;i++){const a=-1.3+i*.36,d=R*grow;
        ctx.save();ctx.translate(Math.cos(a)*d,Math.sin(a)*d*.72-age*14);
        ctx.rotate(a+age*4);F(i%3?f.c:"#e0654a",.92);
        ctx.beginPath();ctx.moveTo(0,6);ctx.quadraticCurveTo(2,-2,6.4,-8);
        ctx.quadraticCurveTo(1,-2.4,-2,6);ctx.closePath();ctx.fill();ctx.restore();}
      break;
    case "ribjab": /* 傘骨點刺：骨架放射點＋花瓣 */
      S(f.c2,2.4,.9);for(let i=0;i<5;i++){const a=-1.1+i*.55;
        ctx.beginPath();ctx.moveTo(0,0);
        ctx.lineTo(Math.cos(a)*R*grow,Math.sin(a)*R*grow);ctx.stroke();}
      droplets(5,f.c,.75);break;
    case "petalburst": /* 花瓣爆：瓣片四散飄落 */
      for(let i=0;i<10;i++){const a=i*.63+.3,d=R*grow*(0.75+((i*31)%10)/18);
        ctx.save();ctx.translate(Math.cos(a)*d,
          Math.sin(a)*d*.74+age*age*26-age*12);ctx.rotate(a+age*6);
        F(i%2?f.c:f.c2,.92);ctx.beginPath();
        ctx.ellipse(0,0,7.6,3.6,0,0,6.29);ctx.fill();ctx.restore();}
      slashMark(segAng,R*1.2,3.4,f.c2,.85);break;
    case "soulreturn": /* 魂火被吸回：幽火沿弧飛向玩家 */
      {const tx=(projX(f.tx!=null?f.tx:f.x,vw)-x)*sg,
             ty=projY(f.ty!=null?f.ty:f.y,vh)-58*sc-y;
       for(let i=0;i<5;i++){const t=clamp(age*1.25-i*.09,0,1);
         const px=tx*t*t,py=ty*t*t-Math.sin(t*Math.PI)*36;
         F(f.c,.4);ctx.beginPath();ctx.arc(px,py,8.5,0,6.29);ctx.fill();
         F(f.c,.95);ctx.beginPath();ctx.ellipse(px,py-2,3.2,5.6,0,0,6.29);
         ctx.fill();}}break;
    case "tripleslash": /* 幻影三切：三道偏移切口 */
      [-15,0,15].forEach((off,k)=>
        slashMark(segAng,R*(1.3-Math.abs(k-1)*.14),k===1?4.6:3.1,
          k===1?f.c:f.c2,k===1?.95:.55,off,off*.55));break;
    case "flamelick": /* 業火上竄：火舌自命中點竄起 */
      [[1,f.c2,.85],[.68,f.c,.9],[.4,"#ffd76a",.95]].forEach(([k,col,al])=>{
        const h=R*(1.15+age*.7)*k;
        F(col,al);ctx.beginPath();
        ctx.moveTo(-R*.44*k,R*.5);
        ctx.quadraticCurveTo(-R*.5*k,-h*.35,Math.sin(age*16)*R*.12,-h);
        ctx.quadraticCurveTo(R*.5*k,-h*.35,R*.44*k,R*.5);
        ctx.quadraticCurveTo(0,R*.68,-R*.44*k,R*.5);ctx.fill();});
      droplets(5,"#ff8a5c",1.2);break;
    case "winesplash": /* 酒花濺：酒滴＋漣漪環 */
      droplets(9,f.c,1);
      S(f.c2,2.6,.85);ctx.beginPath();
      ctx.ellipse(0,R*.3,R*grow,R*grow*.34,0,0,6.29);ctx.stroke();break;
    case "inkgrit": /* 戰墨切：粗墨切口＋礫石崩 */
      slashMark(segAng,R*1.55,9,"#262b26",.9);
      slashMark(segAng,R*1.55,3.2,f.c,.95);
      for(let i=0;i<7;i++){const a=-1.2+i*.4,d=R*grow;
        ctx.save();ctx.translate(Math.cos(a)*d,Math.sin(a)*d*.7);
        ctx.rotate(i*2.2);F("#8a7a5c",.92);ctx.fillRect(-3.4,-2.2,6.8,4.4);
        ctx.restore();}break;
    case "shatter": /* 破甲碎：鐵片崩飛＋鈍環 */
      for(let i=0;i<8;i++){const a=i*.79+.2,d=R*grow;
        ctx.save();ctx.translate(Math.cos(a)*d,Math.sin(a)*d*.78);
        ctx.rotate(a+age*7);F(i%2?f.c:f.c2,.94);
        ctx.fillRect(-6,-3.8,12,7.6);ctx.restore();}
      S(f.c2,3,.8);ctx.beginPath();ctx.arc(0,0,R*grow*.72,0,6.29);ctx.stroke();
      break;
    case "frostbloom": /* 霜花綻：冰晶自命中點綻開 */
      for(let i=0;i<6;i++){const a=i*1.05+.4;
        ctx.save();ctx.translate(Math.cos(a)*R*grow*.55,Math.sin(a)*R*grow*.55);
        ctx.rotate(a+1.57);F(f.c,.94);ctx.beginPath();
        ctx.moveTo(0,-R*.42*grow);ctx.lineTo(R*.15*grow,0);
        ctx.lineTo(0,R*.42*grow);ctx.lineTo(-R*.15*grow,0);
        ctx.closePath();ctx.fill();ctx.restore();}
      F("#fffaf0",.95);ctx.beginPath();ctx.arc(0,0,3.6,0,6.29);ctx.fill();break;
    case "dartpull": /* 鏢中拉扯：鏢身釘入＋繩線繃向玩家 */
      {const tx=(projX(f.tx!=null?f.tx:f.x,vw)-x)*sg;
       S(f.c2,2.6,.9);ctx.beginPath();ctx.moveTo(0,0);
       ctx.quadraticCurveTo(tx*.5,16+age*10,tx,26);ctx.stroke();
       ctx.save();ctx.rotate(segAng);F(f.c,.95);ctx.beginPath();
       ctx.moveTo(R*.62,0);ctx.lineTo(-R*.3,-5);ctx.lineTo(-R*.16,0);
       ctx.lineTo(-R*.3,5);ctx.closePath();ctx.fill();ctx.restore();
       droplets(5,"#cbb894",.5);}break;
    case "sealring": /* 失魂印記：環印蓋上、收縮定印 */
      {const rr=R*(1.3-age*.62);
       S(f.c,3.6,.95);ctx.beginPath();ctx.arc(0,0,rr,age*5,age*5+5.4);ctx.stroke();
       S(f.c2,2.2,.85);ctx.beginPath();ctx.arc(0,0,rr*.68,-age*4,-age*4+4.8);
       ctx.stroke();
       F(f.c2,.96);ctx.beginPath();ctx.arc(0,0,4.6,0,6.29);ctx.fill();}break;
    case "netbind": /* 網縛收緊：網線向內收束 */
      {const rr=R*(1.25-age*.5);
       S(f.c,2.4,.92);
       for(let i=0;i<6;i++){const a=i*1.05+age*.8;
         ctx.beginPath();
         ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr*.86);
         ctx.lineTo(Math.cos(a+1.05)*rr,Math.sin(a+1.05)*rr*.86);ctx.stroke();
         ctx.beginPath();ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr*.86);
         ctx.lineTo(0,0);ctx.stroke();}}break;
    case "featherburst": /* 鷹羽爆：羽片＋爪痕（段2） */
      if((f.step||0)>=2){[-.3,0,.3].forEach(off=>{
        S(f.c,3.4,.94);ctx.beginPath();
        ctx.moveTo(-R*.7,off*R-R*.34);
        ctx.quadraticCurveTo(0,off*R+R*.1,R*.78,off*R+R*.44);ctx.stroke();});}
      else slashMark(segAng,R*1.15,4.6,f.c,.92);
      for(let i=0;i<7;i++){const a=-1.25+i*.42,d=R*grow;
        ctx.save();ctx.translate(Math.cos(a)*d,Math.sin(a)*d*.72-age*10);
        ctx.rotate(a+.5);F(i%2?f.c:f.c2,.9);
        ctx.beginPath();ctx.ellipse(0,0,9,2.7,0,0,6.29);ctx.fill();ctx.restore();}
      break;
    case "spiralsplash": /* 醉意漩渦：螺旋擴散＋酒滴 */
      S(f.c,3.2,.92);ctx.beginPath();
      for(let i=0;i<=28;i++){const t=i/28,a=t*9.4+age*5,r=R*(.12+t*.95)*grow;
        const px=Math.cos(a)*r,py=Math.sin(a)*r*.78;
        i?ctx.lineTo(px,py):ctx.moveTo(px,py);}
      ctx.stroke();
      droplets(6,f.c2,.8);break;
    case "hookpull": /* 鉤啄拉扯：鉤弧扣住＋拉力線向玩家收 */
      S(f.c,4.2,.95);ctx.beginPath();ctx.arc(6,-4,R*.62,-2.4,1.5);ctx.stroke();
      S(f.c2,2.6,.9);ctx.beginPath();ctx.arc(6,-4,R*.4,-2.2,1.2);ctx.stroke();
      {const tx=(projX(f.tx!=null?f.tx:f.x,vw)-x)*sg,
             ty=projY(f.ty!=null?f.ty:f.y,vh)-58*sc-y;
       S(f.c2,2.2,.75);ctx.setLineDash([6,5]);ctx.beginPath();
       ctx.moveTo(0,0);ctx.lineTo(tx*.72,ty*.72);ctx.stroke();ctx.setLineDash([]);}
      droplets(4,f.c,.5);break;
    case "quakehit": /* 震地命中：放射裂紋＋塵環 */
      S("#2b2f2b",3,.9);
      for(let i=0;i<7;i++){const a=i*.9+.4;
        ctx.beginPath();ctx.moveTo(0,R*.5);
        ctx.lineTo(Math.cos(a)*R*1.25*grow,R*.5+Math.sin(a)*R*.42*grow);
        ctx.stroke();}
      S(f.c2,3.4,.85);ctx.beginPath();
      ctx.ellipse(0,R*.5,R*1.15*grow,R*.34*grow,0,0,6.29);ctx.stroke();
      droplets(6,"#cbb894",.7);break;
    case "clawmark": /* 爪痕：三道平行切口 */
      [-.34,0,.34].forEach(off=>{
        S(f.c,4,.95);ctx.beginPath();
        ctx.moveTo(-R*.72,off*R-R*.4);
        ctx.quadraticCurveTo(0,off*R+R*.06,R*.8,off*R+R*.46);ctx.stroke();
        S("#fffaf0",1.6,.9);ctx.beginPath();
        ctx.moveTo(-R*.72,off*R-R*.4);
        ctx.quadraticCurveTo(0,off*R+R*.06,R*.8,off*R+R*.46);ctx.stroke();});
      droplets(4,f.c2,.5);break;
    case "stunburst": /* 悶棍暈星：星芒繞頭＋鈍環 */
      S(f.c2,3,.9);ctx.beginPath();ctx.arc(0,-R*.3,R*.78*grow,0,6.29);ctx.stroke();
      for(let i=0;i<5;i++){const a=age*7+i*1.257;
        const px=Math.cos(a)*R*.78,py=-R*.3+Math.sin(a)*R*.34;
        S("#ffd76a",2.4,.95);ctx.beginPath();
        ctx.moveTo(px-6,py);ctx.lineTo(px+6,py);
        ctx.moveTo(px,py-6);ctx.lineTo(px,py+6);ctx.stroke();}
      slashMark(segAng,R*.9,5,f.c,.9);break;
    default:
      slashMark(segAng,R*1.3,4.4,f.c,.92);
  }
  ctx.restore();
}

/* ================= 範例手法層：分階段演出（蓄勢匯聚→爆發衝擊→餘韻） =================
   參考五份招式特效範例（劍氣長虹/失魂引爆/亢龍有悔/陰陽魚圖/三垢焚身）：
   蓄勢＝材質粒子向主體匯聚＋聚氣環收縮；爆發＝白芯閃光＋放射光楔＋雙環
   （第二環延遲）；餘韻＝材質依性質飄落/上升/沉降。材質形狀隨武學
   （花瓣/餘燼/墨滴/霜晶/魂霧/電弧…），不是同一粒子換色。
   只套在大場面（武學技/派生/感知/絕學）；小招走微型命中衝擊＋軌跡餘韻，
   不加直書/大環；太極拳原演出不動、不套此層。 */
const SIG_SEAL={wumingJian:"劍",jiuhengJian:"血",wumingQiang:"定",jingshenQiang:"江",
 fengleiQiang:"雷",xuanfengQiang:"鋒",quyeQiang:"月",zhibiShan:"松",yaodianShan:"露",
 caoyeShan:"草",sanJichu:"傘",chunseSan:"春",yinhunSan:"魂",youchunSan:"幻",
 sangouDao:"焚",duanshuiDao:"酒",jiehuDao:"戰",pozhenDao:"鐵",zhanxueDao:"雪",
 youchenBiao:"塵",xingyunBiao:"鏢",suotianBiao:"網",chuixiangQuan:"鷹",xuanshenQuan:"醉"};
function sigMatShape(x,y,r,mat,col,al,rot){
  if(al<=0||r<=0)return;
  if(mat!=="ink"){ /* 亮色場景對比：暗色光暈底（範例黑底的效果移植） */
    ctx.save();ctx.globalAlpha=al*.36;ctx.fillStyle="#141a16";
    ctx.beginPath();ctx.arc(x,y,r*2.15,0,6.29);ctx.fill();ctx.restore();}
  ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);ctx.globalAlpha=al;
  ctx.fillStyle=col;ctx.strokeStyle=col;ctx.lineCap="round";
  switch(mat){
    case "petal":case "leaf": /* 瓣/葉：扁橢圓＋中脈 */
      ctx.beginPath();ctx.ellipse(0,0,r*1.5,r*.68,0,0,6.29);ctx.fill();
      ctx.globalAlpha=al*.55;ctx.strokeStyle="#fffaf0";ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(-r*1.3,0);ctx.lineTo(r*1.3,0);ctx.stroke();break;
    case "ember": /* 餘燼：外暈＋白熱芯 */
      ctx.globalAlpha=al*.32;ctx.beginPath();ctx.arc(0,0,r*1.9,0,6.29);ctx.fill();
      ctx.globalAlpha=al;ctx.beginPath();ctx.arc(0,0,r*.72,0,6.29);ctx.fill();
      ctx.fillStyle="#fff3d8";ctx.beginPath();ctx.arc(0,0,r*.3,0,6.29);ctx.fill();break;
    case "ink": /* 墨滴：深墨橢圓（不隨主色） */
      ctx.fillStyle="#22261f";ctx.beginPath();
      ctx.ellipse(0,0,r*.72,r*1.15,0,0,6.29);ctx.fill();break;
    case "frost": /* 霜晶：六角星線 */
      ctx.lineWidth=Math.max(1,r*.34);ctx.beginPath();
      for(let k=0;k<3;k++){const a=k*1.047;
        ctx.moveTo(-Math.cos(a)*r*1.25,-Math.sin(a)*r*1.25);
        ctx.lineTo(Math.cos(a)*r*1.25,Math.sin(a)*r*1.25);}
      ctx.stroke();break;
    case "spark": /* 電弧/火花：沿方向短 streak＋分叉 */
      ctx.lineWidth=Math.max(1.1,r*.4);ctx.beginPath();
      ctx.moveTo(-r*1.7,0);ctx.lineTo(0,-r*.5);ctx.lineTo(r*1.7,0);
      ctx.moveTo(0,-r*.5);ctx.lineTo(r*.5,r*.8);ctx.stroke();break;
    case "chip": /* 碎片：旋轉方片 */
      ctx.fillRect(-r,-r*.62,r*2,r*1.24);break;
    case "mist": /* 霧/魂火：柔暈＋淚滴芯 */
      ctx.globalAlpha=al*.3;ctx.beginPath();ctx.arc(0,0,r*1.8,0,6.29);ctx.fill();
      ctx.globalAlpha=al;ctx.beginPath();
      ctx.ellipse(0,-r*.3,r*.55,r*1.05,0,0,6.29);ctx.fill();
      ctx.fillStyle="#fffaf0";ctx.beginPath();ctx.arc(0,-r*.55,r*.22,0,6.29);ctx.fill();break;
    default: /* dust 等：柔塵點 */
      ctx.globalAlpha=al*.55;ctx.beginPath();ctx.arc(0,0,r*1.25,0,6.29);ctx.fill();
  }
  ctx.restore();
}
function drawSigStage(f,layer,u0,S,cx,gy,sg,fade,rnd,Q){
  const av=ART_VFX[f.artId]||{},c=f.c||av.c||"#e8cf96",c2=f.c2||av.c2||c;
  const mat=f.mat||av.mat||"spark",mat2=f.mat2||av.mat2||mat;
  const tier=f.tier||1,fx=cx+sg*64*S,fy=gy-118*S,t=G?G.time:0;
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  if(layer===0){ /* 地面：聚氣環收縮→爆發環擴散 */
    if(u0<.16){const p=u0/.16,r=(212-142*p)*S;
      ctx.globalAlpha=.5*fade*(.4+.6*p);ctx.strokeStyle=c;ctx.lineWidth=3;
      ctx.setLineDash([16,11]);ctx.lineDashOffset=-t*70;
      ctx.beginPath();ctx.ellipse(cx+sg*40*S,gy+8,r,r*.26,0,0,6.29);ctx.stroke();
      ctx.setLineDash([]);}
    else if(u0<.42){const p=(u0-.16)/.26;
      ctx.globalAlpha=(1-p)*.65*fade;ctx.strokeStyle=c2;ctx.lineWidth=4.5;
      ctx.beginPath();ctx.ellipse(cx+sg*40*S,gy+8,(70+p*182)*S,(18+p*46)*S,0,0,6.29);
      ctx.stroke();}
    ctx.restore();return;
  }
  /* ---- 蓄勢：材質粒子匯聚＋聚氣環 ---- */
  if(u0<.16){
    const p=u0/.16,e=Math.pow(p,1.55);
    const n=Math.round([26,48,80][Q]*(tier>=3?1.3:1));
    for(let i=0;i<n;i++){
      const a=rnd(i+301)*6.28,dist=(148+rnd(i+311)*112)*S;
      const sx=fx+Math.cos(a)*dist,sy=fy+Math.sin(a)*dist*.7;
      const sw=Math.sin(p*5.2+i)*26*S*(1-p);
      const px=sx+(fx-sx)*e-Math.sin(a)*sw,py=sy+(fy-sy)*e+Math.cos(a)*sw*.6;
      sigMatShape(px,py,(7.4-rnd(i+321)*2.4)*(1-p*.4)*S,
        i%3?mat:mat2,i%3?c:c2,.92*Math.sin(Math.min(1,p*1.12)*Math.PI*.72)*fade,
        a+Math.PI/2+p*2.4);}
    const rr=(134-94*p)*S; /* 收縮虛線聚氣環（雙環反轉） */
    [[rr,c,1],[-rr*.72,c2,-1]].forEach(([r,col,dir])=>{
      ctx.globalAlpha=.62*fade*(.35+.65*p);ctx.strokeStyle=col;ctx.lineWidth=2.6;
      ctx.setLineDash([15,10]);ctx.lineDashOffset=dir*t*86;
      ctx.beginPath();ctx.ellipse(fx,fy,Math.abs(r),Math.abs(r)*.82,0,0,6.29);
      ctx.stroke();ctx.setLineDash([]);});
    ctx.globalAlpha=.5*fade*p;ctx.fillStyle="#fffaf0"; /* 凝聚芯 */
    ctx.beginPath();ctx.arc(fx,fy,(5+p*13)*S,0,6.29);ctx.fill();
  }
  /* ---- 爆發：白芯＋放射光楔＋雙環（延遲）＋方向火花 ---- */
  if(u0>=.16&&u0<.4){
    const p=(u0-.16)/.24,inv=1-p;
    const rays=11+tier*2;
    for(let i=0;i<rays;i++){
      const a=i*6.283/rays+rnd(i+401)*.22,len=(52+p*116+rnd(i+411)*34)*S;
      const w=.03+rnd(i+421)*.035;
      ctx.globalAlpha=inv*.36*fade;ctx.fillStyle=i%3?c:"#fffaf0";
      ctx.beginPath();ctx.moveTo(fx,fy);
      ctx.lineTo(fx+Math.cos(a-w)*len,fy+Math.sin(a-w)*len*.86);
      ctx.lineTo(fx+Math.cos(a+w)*len,fy+Math.sin(a+w)*len*.86);
      ctx.closePath();ctx.fill();}
    ctx.globalAlpha=inv*.82*fade;ctx.fillStyle="#fffaf0";
    ctx.beginPath();ctx.arc(fx,fy,(30*inv+7)*S,0,6.29);ctx.fill();
    ctx.globalAlpha=inv*.4*fade;ctx.fillStyle=c;
    ctx.beginPath();ctx.arc(fx,fy,(48*inv+12)*S,0,6.29);ctx.fill();
    [[0,c],[.34,c2]].forEach(([dly,col])=>{ /* 第二環延遲擴散 */
      const q=clamp((p-dly)/(1-dly),0,1);if(q<=0)return;
      ctx.globalAlpha=(1-q)*.78*fade;ctx.strokeStyle=col;
      ctx.lineWidth=(5.2-q*2.6)*S;
      ctx.beginPath();ctx.ellipse(fx,fy,(20+q*154)*S,(17+q*130)*S,0,0,6.29);
      ctx.stroke();});
    const n=[24,42,68][Q];
    for(let i=0;i<n;i++){ /* 方向火花 streak */
      const a=rnd(i+431)*6.28,d=(28+p*(118+rnd(i+441)*72))*S;
      sigMatShape(fx+Math.cos(a)*d,fy+Math.sin(a)*d*.84,(6+rnd(i+451)*3.4)*S,
        i%3?mat:mat2,i%3?c:c2,inv*.95*fade,a);}
  }
  /* ---- 餘韻：材質依性質飄移（瓣落/燼升/墨沉/霜降/魂浮） ---- */
  if(u0>.5){
    const p=(u0-.5)/.5,n=[24,44,72][Q];
    const rise=(mat==="ember"||mat==="mist")?1:mat==="spark"?0:-1;
    for(let i=0;i<n;i++){
      const bx=cx+(rnd(i+501)-.42)*402*S,by=gy-(26+rnd(i+511)*238)*S;
      const drift=rise>0?-p*(56+rnd(i+521)*72)*S:
        rise<0?p*(44+rnd(i+521)*64)*S:Math.sin(t*7+i*2.3)*5*S;
      const sway=Math.sin(t*(1.3+rnd(i+531))+i*1.9)*(10+rnd(i+541)*15)*S;
      sigMatShape(bx+sway+p*sg*26*S,by+drift,(6.2+rnd(i+551)*4)*S,
        i%3?mat:mat2,i%3?c:c2,(1-p)*.88*fade,
        rnd(i+561)*6.28+t*(rise? .9:1.7)*(i%2?1:-1));}
  }
  ctx.restore();
}
function drawSpectacle(f,vw,vh,layer){
  const u0=clamp(1-f.t/f.max,0,1);
  /* 分階段時間軸：蓄勢(.16 前主體只微露、粒子匯聚)→爆發(主體疾長)
     →餘韻(緩收)。分支仍吃 u，經重映射自動分段。 */
  const u=u0<.16?u0*.3:.048+(u0-.16)/.84*.952;
  const fade=Math.min(clamp(u0/.07,0,1),clamp((1-u0)/.3,0,1));
  if(fade<=0)return;
  const grow=1-Math.pow(1-clamp((u0-.1)*2.5,0,1),3);
  const fit=Math.min(1,Math.max(.6,vw/920)); /* 窄螢幕收一點，不整片蓋滿 */
  const S=f.scale*(.42+.58*grow)*(1+(f.boost||0)*.07)*fit;
  const cx=projX(f.x,vw),gy=projY(f.y,vh),sg=f.sign||1,t=G?G.time:0;
  const rnd=i=>{const v=Math.sin(f.seed*91.7+i*127.1)*43758.5453;return v-Math.floor(v);};
  const Q=f.q==null?1:f.q;
  const ring=(x,y,rx,ry,col,w,al)=>{ctx.globalAlpha=al*fade;ctx.strokeStyle=col;
    ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,6.29);ctx.stroke();};
  const disc=(x,y,r,col,al)=>{ctx.globalAlpha=al*fade;ctx.fillStyle=col;
    ctx.beginPath();ctx.arc(x,y,r,0,6.29);ctx.fill();};
  const poly=(pts,col,al)=>{ctx.globalAlpha=al*fade;ctx.fillStyle=col;ctx.beginPath();
    pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));
    ctx.closePath();ctx.fill();};
  const strokePts=(pts,col,w,al)=>{ctx.globalAlpha=al*fade;ctx.strokeStyle=col;
    ctx.lineWidth=w;ctx.beginPath();
    pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.stroke();};
  const star=(x,y,r,col,al)=>{ctx.save();ctx.translate(x,y);
    ctx.globalAlpha=al*fade;ctx.fillStyle=col;ctx.beginPath();
    ctx.moveTo(0,-r);ctx.lineTo(r*.3,0);ctx.lineTo(0,r);ctx.lineTo(-r*.3,0);
    ctx.closePath();ctx.fill();ctx.restore();};
  const drop=(x,y,r,col,al,rot)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);
    ctx.globalAlpha=al*fade;ctx.fillStyle=col;ctx.beginPath();
    ctx.ellipse(0,0,r*.62,r,0,0,6.29);ctx.fill();ctx.restore();};
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  if(layer===0){ /* 暗色襯底：範例黑底輝光移植——淡色大場面在亮色場景先壓暗一圈才跳得出來 */
    const bg=ctx.createRadialGradient(cx+sg*40*S,gy-118*S,30*S,cx+sg*40*S,gy-118*S,372*S);
    bg.addColorStop(0,"rgba(16,20,18,"+(.42*fade)+")");
    bg.addColorStop(.62,"rgba(16,20,18,"+(.26*fade)+")");
    bg.addColorStop(1,"rgba(16,20,18,0)");
    ctx.fillStyle=bg;ctx.beginPath();
    ctx.ellipse(cx+sg*40*S,gy-118*S,372*S,300*S,0,0,6.29);ctx.fill();}
  if(f.sig==="petalstorm"){ /* 春色：巨傘蓋＋花瓣暴風柱 */
    if(layer===0){
      ctx.save();ctx.translate(cx+sg*26*S,gy-150*S);
      ctx.globalAlpha=.38*fade;ctx.fillStyle="#f2b8c8";
      ctx.beginPath();ctx.moveTo(-192*S,34*S);
      ctx.quadraticCurveTo(0,-120*S,192*S,34*S);
      ctx.quadraticCurveTo(96*S,4*S,0,22*S);
      ctx.quadraticCurveTo(-96*S,4*S,-192*S,34*S);ctx.fill();
      ctx.globalAlpha=.55*fade;ctx.strokeStyle="#d86a8e";ctx.lineWidth=3;
      for(let i=-4;i<=4;i++){ctx.beginPath();ctx.moveTo(0,-66*S);
        ctx.quadraticCurveTo(i*30*S,-32*S,i*47*S,30*S);ctx.stroke();}
      ctx.restore();
      ctx.globalAlpha=.4*fade;ctx.strokeStyle="#d86a8e";ctx.lineWidth=5;
      ctx.beginPath();ctx.ellipse(cx,gy+6,198*S,52*S,0,0,6.29);ctx.stroke();
    }else{
      const n=[26,42,62][f.q||1],cols=["#f2b8c8","#d86a8e","#fff0f4","#e88cae"];
      ctx.globalAlpha=.35*fade;ctx.strokeStyle="#e88cae";ctx.lineWidth=4*S;
      for(let arm=0;arm<2;arm++){ctx.beginPath();
        for(let i=0;i<=22;i++){const tt=i/22,h=tt*248*S;
          const a=arm*Math.PI+u*7*sg-tt*4.4*sg,rr=(34+h*.5)*1;
          const px=cx+sg*30*S+Math.cos(a)*rr,py=gy-14*S-h;
          i?ctx.lineTo(px,py):ctx.moveTo(px,py);}
        ctx.stroke();}
      for(let i=0;i<n;i++){
        const h=rnd(i)*248*S,a=rnd(i+40)*6.28+u*(6+rnd(i+80)*4)*sg-h*.016*sg;
        const rr=30*S+h*.52,px=cx+sg*30*S+Math.cos(a)*rr,py=gy-12*S-h;
        ctx.save();ctx.translate(px,py);ctx.rotate(a+u*9);
        ctx.globalAlpha=.92*fade;ctx.fillStyle=cols[i%4];
        ctx.beginPath();ctx.ellipse(0,0,(7+rnd(i+9)*6)*S,(3.4+rnd(i+9)*2.6)*S,0,0,6.29);
        ctx.fill();ctx.restore();}
    }
  }else if(f.sig==="firepillar"){ /* 業火：前方火柱群＋焦土裂紋 */
    const flame=(x,y,h,w,al,seed)=>{
      const sway=Math.sin(t*9+seed*2.7)*w*.5;
      [[1,"#c94a38",.42],[.72,"#ff8a5c",.55],[.44,"#ffd76a",.78]].forEach(([k,col,a])=>{
        ctx.globalAlpha=a*al;ctx.fillStyle=col;
        ctx.beginPath();ctx.moveTo(x-w*k,y);
        ctx.quadraticCurveTo(x-w*k*.9,y-h*k*.55,x+sway*k,y-h*k);
        ctx.quadraticCurveTo(x+w*k*.9,y-h*k*.55,x+w*k,y);
        ctx.quadraticCurveTo(x,y+h*.04,x-w*k,y);ctx.fill();});};
    if(layer===0){
      ctx.globalAlpha=.34*fade;ctx.fillStyle="#2b1c16";
      ctx.beginPath();ctx.ellipse(cx+sg*110*S,gy+7,215*S,46*S,0,0,6.29);ctx.fill();
      ctx.globalAlpha=.65*fade;ctx.strokeStyle="#ff8a5c";ctx.lineWidth=2.6;
      for(let i=0;i<7;i++){const a=rnd(i+5)*6.28;
        ctx.beginPath();ctx.moveTo(cx+sg*110*S,gy+7);
        ctx.lineTo(cx+sg*110*S+Math.cos(a)*(120+rnd(i)*110)*S,
          gy+7+Math.sin(a)*34*S);ctx.stroke();}
      const cols=f.q===0?3:5;
      for(let i=0;i<cols;i++){
        const fx2=cx+sg*(2+i*54)*S+(rnd(i)-.5)*18;
        const h=(215+((i*67)%115))*S*(.5+grow*.5)*(1+Math.sin(t*11+i*2.1)*.06);
        flame(fx2,gy+4,h,(36+((i*29)%16))*S,fade,i);}
    }else{
      flame(cx+sg*98*S,gy+8,152*S,27*S,fade,9);
      flame(cx-sg*44*S,gy+8,118*S,22*S,fade,11);
      for(let i=0;i<24;i++){ /* 上升火星 */
        const rise=((rnd(i+20)*280+u*340)%300)*S;
        const px=cx+sg*(rnd(i+30)*230-30)*S+Math.sin(t*6+i)*9;
        ctx.globalAlpha=.9*fade*(1-rise/(320*S));ctx.fillStyle=i%3?"#ff8a5c":"#ffd76a";
        ctx.beginPath();ctx.arc(px,gy-16*S-rise,(2+rnd(i)*2.4)*S,0,6.29);ctx.fill();}
    }
  }else if(f.sig==="inkblade"){ /* 無名劍：巨型水墨斬，乾筆飛白＋濺墨 */
    const rev=clamp(u*1.7,0,1);
    const slash=(offY,offX,wMax,al,revK)=>{
      const p0=[cx-sg*214*S+offX,gy-262*S+offY],pc=[cx+sg*10*S+offX,gy-238*S+offY],
        p1=[cx+sg*304*S+offX,gy-24*S+offY],N=26,pts=[];
      for(let i=0;i<=N;i++){const tt=i/N*revK,mt=1-tt;
        const x=mt*mt*p0[0]+2*mt*tt*pc[0]+tt*tt*p1[0];
        const y=mt*mt*p0[1]+2*mt*tt*pc[1]+tt*tt*p1[1];
        const dx=2*mt*(pc[0]-p0[0])+2*tt*(p1[0]-pc[0]);
        const dy=2*mt*(pc[1]-p0[1])+2*tt*(p1[1]-pc[1]);
        const dl=Math.hypot(dx,dy)||1;
        pts.push([x,y,-dy/dl,dx/dl,tt]);}
      return{pts,wMax,al};};
    const band=(sl,col)=>{
      ctx.globalAlpha=sl.al*fade;ctx.fillStyle=col;ctx.beginPath();
      sl.pts.forEach(([x,y,nx,ny,tt],i)=>{
        const w=(sl.wMax*Math.pow(Math.sin(Math.PI*clamp(tt,0,1)),.65)+3)*S;
        i?ctx.lineTo(x+nx*w,y+ny*w):ctx.moveTo(x+nx*w,y+ny*w);});
      for(let i=sl.pts.length-1;i>=0;i--){const[x,y,nx,ny,tt]=sl.pts[i];
        const w=(sl.wMax*Math.pow(Math.sin(Math.PI*clamp(tt,0,1)),.65)+3)*S;
        ctx.lineTo(x-nx*w,y-ny*w);}
      ctx.closePath();ctx.fill();};
    /* 一筆書：整套絕學是一筆字——墨滴起筆→飛劍行筆（飛白收鋒）→兩筆交叉落點留白→圓相護盾。
       配色鎖墨/青白/玉青，不用紅金（紅金留給敵方前搖判讀）。歸檔：飛劍式→連環斬→3 秒真氣護盾 */
    const INK="#20241f",JC="#a8e0d8",JW="#f2fff9",
      hx=cx+sg*40*S,hy=gy-150*S,ex=cx+sg*304*S,ey=gy-24*S,iy=ey-70*S,
      bq=clamp((u0-.16)/.34,0,1),bqe=1-Math.pow(1-bq,2);
    const brush=s=>[hx+(ex-hx)*s,hy+(iy-hy)*s-Math.sin(Math.PI*s)*30*S];
    if(layer===0){
      ctx.globalAlpha=.4*fade;ctx.fillStyle="#0a0e0d"; /* 暗底襯，讓光層更跳 */
      ctx.beginPath();ctx.ellipse(cx+sg*150*S,gy-100*S,420*S,230*S,0,0,6.29);ctx.fill();
      /* 凝氣：墨滴落地，同心墨漣漪 */
      if(u0<.22){const p=u0/.22,fp=clamp(p*1.6,0,1),y0=hy-90*S,dy=y0+(gy+8-y0)*fp*fp;
        if(p<.62){ctx.globalAlpha=.85*fade;ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(hx,dy,4.6*S,8*S,0,0,6.29);ctx.fill();}
        else{const r=(p-.62)/.38;for(let k=0;k<3;k++){const rk=clamp(r-k*.18,0,1);if(rk<=0)continue;
          ctx.globalAlpha=(1-rk)*.55*fade;ctx.strokeStyle=INK;ctx.lineWidth=(3-k*.6)*S;
          ctx.beginPath();ctx.ellipse(hx,gy+8,(24+rk*90+k*20)*S,(6+rk*22+k*5)*S,0,0,6.29);ctx.stroke();}}}
      /* 退身殘影：淡墨剪影，邊緣飛白虛線 */
      if(u0>=.2&&u0<.7){const a0=clamp((u0-.2)/.12,0,1)*clamp((.7-u0)/.2,0,1);
        for(let k=1;k<=2;k++){const gx=cx-sg*k*52*S;
          const body=()=>{ctx.beginPath();ctx.arc(gx,gy-138*S,10*S,0,6.29);ctx.moveTo(gx-15*S,gy-124*S);
            ctx.lineTo(gx+15*S,gy-124*S);ctx.lineTo(gx+11*S,gy-22*S);ctx.lineTo(gx-11*S,gy-22*S);ctx.closePath();};
          ctx.globalAlpha=a0*.14/k*fade;ctx.fillStyle=INK;body();ctx.fill();
          ctx.globalAlpha=a0*.28/k*fade;ctx.strokeStyle=JC;ctx.lineWidth=1.6*S;ctx.setLineDash([5*S,4*S]);body();ctx.stroke();ctx.setLineDash([]);}}
      /* 飛劍行筆：起筆粗重→漸細→收鋒飛白，筆跡留場後暈散 */
      if(u0>=.16){
        const dis=1-clamp((u0-.62)/.3,0,1),N=34,pts=[];
        for(let i=0;i<=N;i++){const s=i/N*bqe,p=brush(s);pts.push([p[0],p[1],s]);}
        const wAt=s=>((s<.1?s/.1:1-(s-.1)/.9*.82)*11+1.4)*S;
        const nrm=i=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;return[-dy/L,dx/L];};
        const band2=(m,al)=>{ctx.globalAlpha=al*dis*fade;ctx.fillStyle=INK;ctx.beginPath();
          pts.forEach((p,i)=>{const n=nrm(i),w=wAt(p[2])*m;i?ctx.lineTo(p[0]+n[0]*w,p[1]+n[1]*w):ctx.moveTo(p[0]+n[0]*w,p[1]+n[1]*w);});
          for(let i=N;i>=0;i--){const p=pts[i],n=nrm(i),w=wAt(p[2])*m;ctx.lineTo(p[0]-n[0]*w,p[1]-n[1]*w);}
          ctx.closePath();ctx.fill();};
        band2(2.4,.13);band2(1,.74);
        ctx.strokeStyle=INK;ctx.lineWidth=1.8*S;ctx.setLineDash([13*S,10*S]);
        [-.55,.55].forEach(k=>{ctx.globalAlpha=.42*dis*fade;ctx.beginPath();let st=false;
          pts.forEach((p,i)=>{if(p[2]<.3)return;const n=nrm(i),w=wAt(p[2])*k;
            st?ctx.lineTo(p[0]+n[0]*w,p[1]+n[1]*w):(ctx.moveTo(p[0]+n[0]*w,p[1]+n[1]*w),st=true);});ctx.stroke();});
        ctx.setLineDash([]);
      }
      band(slash(0,0,40,.34,rev),"#20241f"); /* 外層淡墨暈 */
      band(slash(0,0,25,.62,rev),"#20241f"); /* 內層濃墨芯 */
      band(slash(52*S,-30*S,22,.34,clamp(u*1.7-.18,0,1)),"#2e4a4a");
      const sl=slash(0,0,34,1,rev); /* 乾筆斷續 streak */
      ctx.strokeStyle="#20241f";ctx.setLineDash([26*S,15*S]);
      [-.55,0,.55].forEach((k,ki)=>{
        ctx.globalAlpha=.4*fade;ctx.lineWidth=(5-ki)*S;ctx.beginPath();
        sl.pts.forEach(([x,y,nx,ny],i)=>{
          const w=30*S*k;i?ctx.lineTo(x+nx*w,y+ny*w):ctx.moveTo(x+nx*w,y+ny*w);});
        ctx.stroke();});
      ctx.setLineDash([]);
    }else{
      const sl=slash(0,0,34,1,rev); /* 青白刃口亮邊 */
      ctx.globalAlpha=.95*fade;ctx.strokeStyle="#a8e0d8";ctx.lineWidth=4.4*S;
      ctx.beginPath();
      sl.pts.forEach(([x,y,nx,ny,tt],i)=>{
        const w=(34*Math.pow(Math.sin(Math.PI*clamp(tt,0,1)),.65)+3)*S;
        i?ctx.lineTo(x+nx*w,y+ny*w):ctx.moveTo(x+nx*w,y+ny*w);});
      ctx.stroke();
      ctx.fillStyle="#20241f"; /* 濺墨 */
      for(let i=0;i<20;i++){const tt=rnd(i)*rev;
        const base=sl.pts[Math.min(26,Math.floor(tt*26))];
        if(!base)continue;
        ctx.globalAlpha=.75*fade;
        ctx.beginPath();
        ctx.ellipse(base[0]+(rnd(i+50)-.3)*130*S,base[1]+(rnd(i+60)-.5)*90*S,
          (2+rnd(i+70)*4.5)*S,(3+rnd(i+70)*6)*S,rnd(i)*3,0,6.29);ctx.fill();}
      /* 飛劍劍尖：青白亮邊，抵達後隱去 */
      if(u0>=.16&&u0<.64){const out=1-clamp((u0-.5)/.14,0,1),t1=brush(bqe),t0p=brush(Math.max(0,bqe-.1));
        ctx.globalAlpha=.4*out*fade;ctx.strokeStyle=JC;ctx.lineWidth=7*S;
        ctx.beginPath();ctx.moveTo(t0p[0],t0p[1]);ctx.lineTo(t1[0],t1[1]);ctx.stroke();
        ctx.globalAlpha=out*fade;ctx.strokeStyle=JW;ctx.lineWidth=2.2*S;
        ctx.beginPath();ctx.moveTo(t0p[0],t0p[1]);ctx.lineTo(t1[0],t1[1]);ctx.stroke();}
      const nb=[2,3,4][Q];
      for(let i=0;i<nb;i++){ /* 細長劍氣＋飛白拖線 */
        const st=.34+i*.05;if(u0<st||u0>.9)continue;
        const q=clamp((u0-st)/.36,0,1),qe=1-Math.pow(1-q,2.2),
          bx=cx+sg*(70+qe*500)*S,by=gy-(66+i*44)*S,L=(150+i*22)*S,th=(5.2-i*.6)*S;
        const g=ctx.createLinearGradient(bx,0,bx-sg*L*1.5,0);
        g.addColorStop(0,"rgba(242,255,249,.85)");g.addColorStop(1,"rgba(242,255,249,0)");
        ctx.globalAlpha=(1-q*.55)*fade;ctx.strokeStyle=g;ctx.lineWidth=1.4*S;
        for(let k=-1;k<=1;k++){ctx.beginPath();ctx.moveTo(bx-sg*L*.3,by+k*th*1.4);
          ctx.lineTo(bx-sg*L*(1.1+rnd(i*3+k+801)*.5),by+k*th*1.4);ctx.stroke();}
        [[1,JC,.7],[.45,JW,1]].forEach(([m,col,al])=>{
          ctx.globalAlpha=al*(1-q*.4)*fade;ctx.fillStyle=col;ctx.beginPath();
          ctx.moveTo(bx,by);ctx.lineTo(bx-sg*L*.3,by-th*m);ctx.lineTo(bx-sg*L,by);
          ctx.lineTo(bx-sg*L*.3,by+th*m);ctx.closePath();ctx.fill();});}
      if(u0>=.5){ /* 落點：留白閃現＋直立氣浪＋濺墨 */
        const p=clamp((u0-.5)/.3,0,1);
        if(G&&u0<.54&&G.shakeOn!==false)G.shake=Math.max(G.shake,(f.tier||1)>=3?15:10);
        ctx.globalAlpha=(1-p)*(1-p)*.6*fade;ctx.fillStyle="#f3eee0";
        ctx.beginPath();ctx.ellipse(ex,iy,(30+p*120)*S,(40+p*150)*S,0,0,6.29);ctx.fill();
        for(let k=0;k<3;k++){const qk=clamp((p-k*.14)/(1-k*.14),0,1);if(qk<=0)continue;
          const r=(12+qk*118)*S;ctx.globalAlpha=(1-qk)*.85*fade;
          ctx.strokeStyle=k?JC:JW;ctx.lineWidth=(1+(1-qk)*5)*S;
          ctx.beginPath();ctx.ellipse(ex,iy,r*.55,r*1.5,0,0,6.29);ctx.stroke();}
        const nn=[12,22,36][Q];
        for(let i=0;i<nn;i++){const a=(rnd(i+731)-.5)*3.2,sp=(50+rnd(i+741)*190)*S,ink=rnd(i+751)>.25;
          ctx.globalAlpha=(1-p*.5)*(ink?.9:.8)*fade;ctx.fillStyle=ink?INK:JC;
          ctx.beginPath();ctx.ellipse(ex+sg*Math.cos(a)*sp*p,iy+Math.sin(a)*sp*p+150*S*p*p,
            (1.5+rnd(i+761)*3.6)*S,(1.5+rnd(i+761)*3.6)*S*1.3,rnd(i)*3,0,6.29);ctx.fill();}
      }
      if(u0>=.58){ /* 圓相：一筆畫圓護盾，缺口隨護盾時間收合 */
        const sp=clamp((u0-.58)/.1,0,1),gap=.2*(1-clamp((u0-.68)/.22,0,1)),
          scx=cx,scy=gy-84*S,rx=62*S,ry=100*S,a0=-1.9,sweep=6.283*(1-gap)*sp,M=44;
        ctx.globalAlpha=.1*sp*fade;ctx.fillStyle=JC;ctx.beginPath();ctx.ellipse(scx,scy,rx,ry,0,0,6.29);ctx.fill();
        for(let i=0;i<M;i++){const s0=i/M,s1=(i+1)/M,w=(1-s0)*6.5+1.6;
          const A=a0+sweep*s0,B=a0+sweep*s1;
          ctx.lineCap="round";
          ctx.globalAlpha=.88*sp*fade;ctx.strokeStyle=INK;ctx.lineWidth=w*S;
          ctx.beginPath();ctx.ellipse(scx,scy,rx,ry,0,A,B+.02);ctx.stroke();
          ctx.globalAlpha=.9*sp*fade;ctx.strokeStyle=JC;ctx.lineWidth=Math.max(1,w*.28)*S;
          ctx.beginPath();ctx.ellipse(scx,scy,rx+w*.35*S,ry+w*.35*S,0,A,B+.02);ctx.stroke();}
        ctx.globalAlpha=.85*sp*fade;ctx.fillStyle=INK; /* 起筆墨點 */
        ctx.beginPath();ctx.arc(scx+Math.cos(a0)*rx,scy+Math.sin(a0)*ry,5*S,0,6.29);ctx.fill();
      }
      /* 光層（加色發光）：光化筆跡＋劍氣地湧＋放射光楔＋火花＋全屏閃光，墨筆當芯、青白成輝 */
      ctx.save();ctx.globalCompositeOperation="lighter";ctx.lineCap="round";
      const tm=G?G.time:0,fadeAll=fade,
        dotG=(x,y,r,al)=>{ctx.globalAlpha=al*.22*fadeAll;ctx.fillStyle=JC;ctx.beginPath();ctx.arc(x,y,r*2.8,0,6.29);ctx.fill();
          ctx.globalAlpha=al*.95*fadeAll;ctx.fillStyle=JW;ctx.beginPath();ctx.arc(x,y,r,0,6.29);ctx.fill();};
      if(u0>=.16&&u0<.8){ /* 筆跡光化＋沿筆飄升光點＋劍頭光暈 */
        const d2=1-clamp((u0-.6)/.2,0,1),M2=30;
        [[22,JC,.2],[9,JC,.5],[2.8,JW,.95]].forEach(([w,col,al])=>{
          ctx.globalAlpha=al*d2*fade;ctx.strokeStyle=col;ctx.lineWidth=w*S;ctx.beginPath();
          for(let i=0;i<=M2;i++){const p=brush(i/M2*bqe);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);}ctx.stroke();});
        const ns=[26,46,74][Q];
        for(let i=0;i<ns;i++){const p=brush(rnd(i+901)*bqe),life=((tm*.9+rnd(i+911))%1);
          dotG(p[0]+Math.sin(tm*5+i)*7*S,p[1]-life*(50+rnd(i+931)*70)*S,(1+rnd(i+921)*2.2)*S*(1-life*.6),(1-life)*d2);}
        if(u0<.56){const h=brush(bqe);dotG(h[0],h[1],8*S,1);ctx.globalAlpha=.3*fade;ctx.fillStyle=JC;ctx.beginPath();ctx.arc(h[0],h[1],34*S,0,6.29);ctx.fill();}
      }
      if(u0>=.16&&u0<.24){ctx.globalAlpha=(1-(u0-.16)/.08)*.2*fade;ctx.fillStyle="#e9fff8";ctx.fillRect(-20,-20,vw+40,vh+40);}
      if(u0>=.5){
        const p=clamp((u0-.5)/.3,0,1);
        if(u0<.58){ctx.globalAlpha=(1-(u0-.5)/.08)*.5*fade;ctx.fillStyle="#e9fff8";ctx.fillRect(-20,-20,vw+40,vh+40);}
        for(let i=0;i<16;i++){ /* 放射光楔 */
          const a=i*Math.PI/8+rnd(i+961)*.2,len=(70+p*(210+rnd(i+971)*160))*S,w=.018+rnd(i+981)*.022;
          ctx.globalAlpha=(1-p)*.5*fade;ctx.fillStyle=i%3?JC:JW;ctx.beginPath();ctx.moveTo(ex,iy);
          ctx.lineTo(ex+Math.cos(a-w)*len,iy+Math.sin(a-w)*len*.9);ctx.lineTo(ex+Math.cos(a+w)*len,iy+Math.sin(a+w)*len*.9);ctx.closePath();ctx.fill();}
        for(let k=0;k<3;k++){const qk=clamp((p-k*.12)/(1-k*.12),0,1);if(qk<=0)continue; /* 地面光環 */
          ctx.globalAlpha=(1-qk)*.8*fade;ctx.strokeStyle=k?JC:JW;ctx.lineWidth=(2+(1-qk)*7)*S;
          ctx.beginPath();ctx.ellipse(ex,gy+6,(30+qk*380)*S,(8+qk*86)*S,0,0,6.29);ctx.stroke();}
        const nbl=[10,16,24][Q];
        for(let i=0;i<nbl;i++){ /* 劍氣地湧：青白劍刃自地面破土而出 */
          const bx=ex+(rnd(i+931)-.5)*440*S,dl=rnd(i+941)*.14,q=clamp((u0-.5-dl)/.2,0,1);if(q<=0)continue;
          const e=1-Math.pow(1-clamp(q*2.4),2),h=(140+rnd(i+951)*280)*S*e,w=(8+rnd(i+961)*9)*S,al=(1-clamp((q-.55)/.45));
          [[1,JC,.7],[.42,JW,.95]].forEach(([m,col,aa])=>{ctx.globalAlpha=aa*al*fade;ctx.fillStyle=col;ctx.beginPath();
            ctx.moveTo(bx,gy+4);ctx.lineTo(bx-w*m,gy-h*.35);ctx.lineTo(bx,gy-h);ctx.lineTo(bx+w*m,gy-h*.35);ctx.closePath();ctx.fill();});
          dotG(bx,gy-h,3*S,al);}
        const nsp=[28,54,88][Q];
        for(let i=0;i<nsp;i++){ /* 迸射火花 streak */
          const a=-Math.PI/2+(rnd(i+991)-.5)*2.9,sp=(70+rnd(i+1001)*260)*S,
            px=ex+Math.cos(a)*sp*p*sg,py=iy+Math.sin(a)*sp*p+190*S*p*p,
            vx=Math.cos(a)*sg,vy=Math.sin(a)+.8*p*2,ln=(8+rnd(i+1011)*16)*S*(1-p);
          ctx.globalAlpha=(1-p)*.95*fade;ctx.strokeStyle=rnd(i+1021)<.3?JW:JC;ctx.lineWidth=(1+rnd(i+1031)*1.6)*S;
          ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-vx*ln,py-vy*ln);ctx.stroke();}
      }
      if(u0>=.58){ /* 圓相光輝：光環＋環繞光點＋內升光點 */
        const sp=clamp((u0-.58)/.1,0,1),scx=cx,scy=gy-84*S;
        ctx.globalAlpha=.22*sp*fade;ctx.strokeStyle=JC;ctx.lineWidth=10*S;
        ctx.beginPath();ctx.ellipse(scx,scy,62*S,100*S,0,0,6.29);ctx.stroke();
        for(let i=0;i<12;i++){const a=tm*1.8+i*.5236;dotG(scx+Math.cos(a)*62*S,scy+Math.sin(a)*100*S,2.2*S,sp);}
        for(let i=0;i<10;i++){const life=((tm*.7+rnd(i+1041))%1);
          dotG(scx+(rnd(i+1051)-.5)*90*S,gy-8*S-life*170*S,1.8*S,(1-life)*sp);}
      }
      ctx.restore();
    }
  }else if(f.sig==="thunderdragon"){ /* 風雷槍：雷龍盤空撲擊＋落雷 */
    const rev=clamp(u*1.5,0,1);
    const spine=tt=>{ /* 貝茲脊線：身後低起、盤空、俯衝前方地面 */
      const p0=[cx-sg*214*S,gy-48*S],pc=[cx-sg*6*S,gy-338*S],
        p1=[cx+sg*252*S,gy-62*S],mt=1-tt;
      return[mt*mt*p0[0]+2*mt*tt*pc[0]+tt*tt*p1[0],
        mt*mt*p0[1]+2*mt*tt*pc[1]+tt*tt*p1[1]+Math.sin(tt*10-u*7)*9*S];};
    const ribbon=(wMax,col,al)=>{ /* 漸細龍身緞帶 */
      const N=30,pts=[];
      for(let i=0;i<=N;i++){const tt=i/N*rev,[x,y]=spine(tt);
        const[x2,y2]=spine(Math.min(1,tt+.02));
        const dl=Math.hypot(x2-x,y2-y)||1;
        pts.push([x,y,-(y2-y)/dl,(x2-x)/dl,tt]);}
      ctx.globalAlpha=al*fade;ctx.fillStyle=col;ctx.beginPath();
      pts.forEach(([x,y,nx,ny,tt],i)=>{
        const w=(wMax*Math.pow(Math.sin(Math.PI*clamp(tt*1.04,0,1)),.55)+2.5)*S;
        i?ctx.lineTo(x+nx*w,y+ny*w):ctx.moveTo(x+nx*w,y+ny*w);});
      for(let i=pts.length-1;i>=0;i--){const[x,y,nx,ny,tt]=pts[i];
        const w=(wMax*Math.pow(Math.sin(Math.PI*clamp(tt*1.04,0,1)),.55)+2.5)*S;
        ctx.lineTo(x-nx*w,y-ny*w);}
      ctx.closePath();ctx.fill();return pts;};
    if(layer===0){
      ribbon(30,"#9a8ae0",.26);ribbon(19,"#ffd76a",.46);
      ctx.strokeStyle="#ffd76a";ctx.lineWidth=2.4; /* 龍身分叉電弧 */
      [.2,.45,.68].forEach((tt,bi)=>{
        if(tt>rev)return;const[x,y]=spine(tt);
        ctx.globalAlpha=.65*fade;ctx.beginPath();ctx.moveTo(x,y);
        for(let i=1;i<=4;i++)
          ctx.lineTo(x+sg*i*22*S+(rnd(bi*9+i)-.5)*26,y+i*30*S);
        ctx.stroke();});
      ctx.globalAlpha=.36*fade;ctx.strokeStyle="#9a8ae0";ctx.lineWidth=4;
      ctx.beginPath();ctx.ellipse(cx+sg*248*S,gy+6,120*S,30*S,0,0,6.29);ctx.stroke();
    }else{
      const pts=ribbon(4.6,"#fffaf0",.92);
      ctx.strokeStyle="#c9a24a";ctx.lineWidth=2.2*S; /* 龍鱗節紋 */
      pts.forEach(([x,y,nx,ny,tt],i)=>{
        if(i%3||tt<.06||tt>.94)return;
        const w=(17*Math.pow(Math.sin(Math.PI*clamp(tt*1.04,0,1)),.55)+2.5)*S;
        ctx.globalAlpha=.55*fade;ctx.beginPath();
        ctx.moveTo(x+nx*w,y+ny*w);ctx.lineTo(x-nx*w,y-ny*w);ctx.stroke();});
      ctx.fillStyle="#9a8ae0"; /* 背鬃電刺 */
      pts.forEach(([x,y,nx,ny,tt],i)=>{
        if(i%3||tt<.08||tt>.92)return;
        const w=(19*Math.pow(Math.sin(Math.PI*clamp(tt*1.04,0,1)),.55)+2.5)*S;
        const up=ny<0?1:-1;
        ctx.globalAlpha=.85*fade;ctx.beginPath();
        ctx.moveTo(x+nx*w*up,y+ny*w*up);
        ctx.lineTo(x+nx*(w+17*S)*up-sg*7*S,y+ny*(w+17*S)*up);
        ctx.lineTo(x+nx*w*up+sg*11*S,y+ny*w*up+4*S);
        ctx.closePath();ctx.fill();});
      const[hx,hy]=spine(Math.min(1,rev)); /* 龍頭：俯衝角隨進度下壓 */
      const[px2,py2]=spine(Math.max(0,Math.min(1,rev)-.03));
      ctx.save();ctx.translate(hx,hy);ctx.scale(sg,1);
      ctx.rotate(clamp(Math.atan2((hy-py2)*sg,Math.abs(hx-px2)+1),-.9,.95));
      ctx.fillStyle="#9a8ae0"; /* 頭後鬃刺 */
      [[-14,-16,-44,-30,-24,-4],[-18,-4,-50,-8,-26,6],[-14,8,-42,24,-20,16]]
        .forEach(([x1,y1,x2,y2,x3,y3])=>{
          ctx.globalAlpha=.9*fade;ctx.beginPath();
          ctx.moveTo(x1*S,y1*S);ctx.lineTo(x2*S,y2*S);ctx.lineTo(x3*S,y3*S);
          ctx.closePath();ctx.fill();});
      ctx.globalAlpha=.97*fade;ctx.fillStyle="#e8b84a";
      ctx.strokeStyle="#8a683c";ctx.lineWidth=2.6*S;
      ctx.beginPath();ctx.moveTo(-20*S,-13*S);ctx.lineTo(8*S,-17*S);
      ctx.lineTo(34*S,-8*S);ctx.lineTo(56*S,2*S);ctx.lineTo(34*S,8*S);
      ctx.lineTo(46*S,20*S);ctx.lineTo(14*S,16*S);ctx.lineTo(-6*S,20*S);
      ctx.lineTo(-20*S,10*S);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle="#c94a38"; /* 張口 */
      ctx.beginPath();ctx.moveTo(30*S,7*S);ctx.lineTo(54*S,3*S);
      ctx.lineTo(42*S,17*S);ctx.closePath();ctx.fill();
      ctx.fillStyle="#fffaf0"; /* 獠牙 */
      [[36,6,46,6,40,14],[30,13,40,15,32,20]].forEach(([x1,y1,x2,y2,x3,y3])=>{
        ctx.beginPath();ctx.moveTo(x1*S,y1*S);ctx.lineTo(x2*S,y2*S);
        ctx.lineTo(x3*S,y3*S);ctx.closePath();ctx.fill();});
      ctx.strokeStyle="#9a8ae0";ctx.lineWidth=4.6*S; /* 龍角後掠 */
      [-1,1].forEach(d=>{ctx.beginPath();ctx.moveTo(-10*S,d*12*S);
        ctx.quadraticCurveTo(-38*S,d*28*S,-58*S,d*22*S);ctx.stroke();
        ctx.beginPath();ctx.moveTo(-28*S,d*23*S);
        ctx.lineTo(-40*S,d*38*S);ctx.stroke();});
      ctx.strokeStyle="#fffaf0";ctx.lineWidth=2.4*S; /* 龍鬚 */
      [-1,1].forEach(d=>{ctx.beginPath();ctx.moveTo(48*S,d*4*S);
        ctx.quadraticCurveTo(18*S,d*30*S,-22*S,d*36*S);ctx.stroke();});
      ctx.fillStyle="#20241f"; /* 眼＋眉骨 */
      ctx.beginPath();ctx.arc(14*S,-7*S,4.6*S,0,6.29);ctx.fill();
      ctx.fillStyle="#fffaf0";
      ctx.beginPath();ctx.arc(15.6*S,-8.6*S,1.8*S,0,6.29);ctx.fill();
      ctx.strokeStyle="#8a683c";ctx.lineWidth=3.4*S;
      ctx.beginPath();ctx.moveTo(4*S,-14*S);ctx.lineTo(24*S,-11*S);ctx.stroke();
      ctx.restore();
      if(u>.42){ /* 落雷劈地 */
        const tx=cx+sg*252*S;
        [[8,"#ffd76a",.5],[3.4,"#fffaf0",.95]].forEach(([w,col,al])=>{
          ctx.globalAlpha=al*fade;ctx.strokeStyle=col;ctx.lineWidth=w*S;
          ctx.beginPath();ctx.moveTo(hx+sg*30*S,hy+10*S);
          for(let i=1;i<=5;i++){const tt=i/5;
            ctx.lineTo(hx+sg*30*S+(tx-hx-sg*30*S)*tt+(rnd(i+90)-.5)*44*S*(i<5?1:0),
              hy+10*S+(gy-hy)*tt);}
          ctx.stroke();});
        ctx.globalAlpha=.8*fade;ctx.strokeStyle="#ffd76a";ctx.lineWidth=3.4;
        ctx.beginPath();ctx.ellipse(tx,gy+6,(60+u*70)*S,(16+u*18)*S,0,0,6.29);ctx.stroke();
      }
    }
  }else if(f.sig==="moonblade"){ /* 取月：滿月當空＋月牙巨刃橫掃 */
    const mx=cx+sg*124*S,my=gy-214*S;
    if(layer===0){
      ctx.globalAlpha=.2*fade;ctx.fillStyle="#e8eef2";
      ctx.beginPath();ctx.arc(mx,my,122*S,0,6.29);ctx.fill();
      ctx.globalAlpha=.6*fade;
      ctx.beginPath();ctx.arc(mx,my,92*S,0,6.29);ctx.fill();
      ctx.globalAlpha=.16*fade;ctx.fillStyle="#8fc7dd";
      [[-30,-18,17],[24,26,13],[38,-34,9],[-8,44,11]].forEach(([dx,dy,r])=>{
        ctx.beginPath();ctx.arc(mx+dx*S,my+dy*S,r*S,0,6.29);ctx.fill();});
      ctx.globalAlpha=.5*fade;ctx.strokeStyle="#8fc7dd";ctx.lineWidth=2.6;
      ctx.beginPath();ctx.arc(mx,my,106*S,u*2,u*2+4.4);ctx.stroke();
      ctx.globalAlpha=.36*fade;ctx.lineWidth=4;
      ctx.beginPath();ctx.ellipse(cx+sg*60*S,gy+6,190*S,44*S,0,0,6.29);ctx.stroke();
    }else{
      ctx.save();ctx.translate(cx+sg*42*S,gy-106*S);ctx.scale(sg,1);
      const R=172*S,a0=-2.3+u*2.7,a1=a0+2.45;
      ctx.globalAlpha=.82*fade;ctx.fillStyle="#dfeef6";
      ctx.beginPath();ctx.arc(0,0,R,a0,a1);
      ctx.arc(40*S,0,R*.85,a1,a0,true);ctx.closePath();ctx.fill();
      ctx.globalAlpha=.95*fade;ctx.strokeStyle="#8fc7dd";ctx.lineWidth=4.4*S;
      ctx.beginPath();ctx.arc(0,0,R,a0,a1);ctx.stroke();
      ctx.strokeStyle="#fffaf0";ctx.lineWidth=2*S;
      ctx.beginPath();ctx.arc(40*S,0,R*.85,a0,a1);ctx.stroke();
      ctx.restore();
      ctx.fillStyle="#e8eef2"; /* 霜星 */
      for(let i=0;i<16;i++){
        const px=cx+(rnd(i+11)-.35)*380*S,py=gy-(60+rnd(i+21)*230)*S;
        ctx.globalAlpha=.85*fade;ctx.save();ctx.translate(px,py);
        ctx.rotate(rnd(i)*3+u*4);
        const r=(4+rnd(i+31)*5)*S;
        ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.32,0);ctx.lineTo(0,r);
        ctx.lineTo(-r*.32,0);ctx.closePath();ctx.fill();ctx.restore();}
    }
  }else if(f.sig==="bloodmoon"){ /* 九衡劍：血月當空＋五層流血環 */
    const mx=cx+sg*96*S,my=gy-222*S;
    if(layer===0){
      disc(mx,my,128*S,"#8c2a20",.22);disc(mx,my,102*S,"#c94a38",.5);
      disc(mx,my,84*S,"#e0654a",.62);
      [[-28,-20,15],[30,24,12],[40,-36,9],[-6,42,10]].forEach(([dx,dy,r])=>
        disc(mx+dx*S,my+dy*S,r*S,"#8c2a20",.35));
      ring(cx+sg*70*S,gy+6,205*S,44*S,"#8c2a20",5,.4);
      ctx.globalAlpha=.3*fade;ctx.fillStyle="#5e1c16";
      ctx.beginPath();ctx.ellipse(cx+sg*80*S,gy+8,170*S,34*S,0,0,6.29);ctx.fill();
    }else{
      for(let i=0;i<5;i++){ /* 流血五層逐層亮起 */
        const a=-2.2+i*1.05+u*.6,rr=(118+i*13)*S;
        const px=mx+Math.cos(a)*rr,py=my+Math.sin(a)*rr*.82;
        const on=u*5>i;
        ring(px,py,(15+i*2)*S,(15+i*2)*S,on?"#ff8a5c":"#8c2a20",3.4,on?.95:.5);
        if(on)disc(px,py,4.4*S,"#fff0e8",.95);}
      ctx.save();ctx.translate(cx+sg*36*S,gy-104*S);ctx.scale(sg,1);
      const R=158*S,a0=-2.5+u*2.9;
      ctx.globalAlpha=.85*fade;ctx.fillStyle="#e0654a";
      ctx.beginPath();ctx.arc(0,0,R,a0,a0+2.3);
      ctx.arc(34*S,0,R*.86,a0+2.3,a0,true);ctx.closePath();ctx.fill();
      ctx.globalAlpha=.95*fade;ctx.strokeStyle="#ffd9c8";ctx.lineWidth=3.6*S;
      ctx.beginPath();ctx.arc(0,0,R,a0,a0+2.3);ctx.stroke();ctx.restore();
      const n=[10,16,24][Q];
      for(let i=0;i<n;i++){ /* 血滴墜落 */
        const px=mx+(rnd(i+3)-.5)*230*S;
        const py=my+40*S+((rnd(i+13)*190+u*230)%220)*S;
        drop(px,py,(4+rnd(i+23)*4)*S,i%3?"#c94a38":"#e0654a",.85,0);}
    }
  }else if(f.sig==="seapillar"){ /* 無名槍：定海槍柱＋定身環 */
    const px=cx+sg*150*S;
    if(layer===0){
      poly([[px-30*S,gy+4],[px-11*S,gy-300*S],[px,gy-352*S],[px+11*S,gy-300*S],
        [px+30*S,gy+4]],"#4fb8a8",.34);
      poly([[px-15*S,gy+4],[px-5*S,gy-292*S],[px,gy-330*S],[px+5*S,gy-292*S],
        [px+15*S,gy+4]],"#bfe3d8",.5);
      for(let i=0;i<3;i++)
        ring(px,gy+6,(70+i*58+u*36)*S,(17+i*14+u*9)*S,"#4fb8a8",4-i*.7,.55-i*.13);
      for(let i=0;i<2;i++){ /* 旋槍弧 */
        ctx.globalAlpha=.4*fade;ctx.strokeStyle="#bfe3d8";ctx.lineWidth=5*S;
        ctx.beginPath();ctx.ellipse(cx+sg*40*S,gy-96*S,(150+i*34)*S,(52+i*16)*S,0,
          u*5+i*3.1,u*5+i*3.1+3.6);ctx.stroke();}
    }else{
      strokePts([[px,gy-344*S],[px,gy]],"#fffaf0",4.4*S,.95);
      poly([[px-17*S,gy-292*S],[px,gy-356*S],[px+17*S,gy-292*S],
        [px,gy-272*S]],"#e8f6f0",.95);
      star(px,gy-10*S,44*S,"#bfe3d8",.9);star(px,gy-10*S,22*S,"#fffaf0",.95);
      const n=[8,13,18][Q];
      for(let i=0;i<n;i++){ /* 定身星芒放射 */
        const a=rnd(i+7)*6.28,rr=(46+rnd(i+17)*120)*S;
        star(px+Math.cos(a)*rr,gy-16*S-Math.abs(Math.sin(a))*rr*.62,
          (4+rnd(i+27)*5)*S,"#bfe3d8",.85);}
      strokePts([[px-40*S,gy-250*S],[px-58*S,gy-196*S]],"#c94a38",5*S,.85);
      strokePts([[px+40*S,gy-250*S],[px+58*S,gy-196*S]],"#c94a38",5*S,.85);
    }
  }else if(f.sig==="greatriver"){ /* 驚神槍：江流大浪三階 */
    if(layer===0){
      [[0,"#3a6a8a",.52,64],[1,"#5e96b8",.55,108],[2,"#c9a24a",.42,152]].forEach(
        ([k,col,al,h])=>{
        ctx.globalAlpha=al*fade;ctx.fillStyle=col;ctx.beginPath();
        const base=gy+8-k*7*S;
        ctx.moveTo(cx-sg*270*S,base);
        for(let i=0;i<=24;i++){const tt=i/24;
          const x=cx+sg*(-270+tt*560)*S;
          const y=base-(Math.sin(tt*7.4-u*6+k*1.7)*.5+.5)*h*S*(.35+tt*.75);
          ctx.lineTo(x,y);}
        ctx.lineTo(cx+sg*290*S,base);ctx.closePath();ctx.fill();});
      ring(cx+sg*90*S,gy+8,230*S,42*S,"#7fa8c8",4,.4);
    }else{
      for(let k=0;k<3;k++){ /* 浪峰白沫線 */
        ctx.globalAlpha=.85*fade;ctx.strokeStyle=k===2?"#ecd28a":"#eef6fa";
        ctx.lineWidth=(4.6-k)*S;ctx.beginPath();
        for(let i=0;i<=24;i++){const tt=i/24;
          const x=cx+sg*(-250+tt*530)*S;
          const y=gy-(26+k*44)*S-(Math.sin(tt*7.4-u*6+k*1.7)*.5+.5)*(52+k*42)*S*(.35+tt*.75);
          i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
        ctx.stroke();}
      const n=[12,20,30][Q];
      for(let i=0;i<n;i++)
        drop(cx+sg*(rnd(i+5)*430-160)*S,gy-(30+rnd(i+15)*190)*S,
          (3.6+rnd(i+25)*4.4)*S,i%4?"#cfe8f2":"#ecd28a",.88,sg*.5);
      [0,1,2].forEach(k=>{ /* 滴水→湧泉→江流三階珠 */
        const px=cx+sg*(-70+k*78)*S,py=gy-(196+k*30)*S+Math.sin(t*4+k*2)*7*S;
        disc(px,py,(13+k*7)*S,"#7fa8c8",.4);
        ring(px,py,(13+k*7)*S,(13+k*7)*S,"#ecd28a",3,.9);});
    }
  }else if(f.sig==="thousandthrust"){ /* 懸鋒槍：破陣千刺匯聚一點 */
    const tx=cx+sg*238*S,ty=gy-118*S;
    if(layer===0){
      const n=[16,26,38][Q];
      for(let i=0;i<n;i++){ /* 千刺線影自後方匯聚 */
        const a=(rnd(i+3)-.5)*2.5,rr=(230+rnd(i+13)*150)*S;
        const sx=tx-sg*Math.cos(a)*rr,sy=ty+Math.sin(a)*rr*.78;
        const rev=clamp(u*1.6-rnd(i+23)*.35,0,1);
        strokePts([[sx,sy],[sx+(tx-sx)*rev,sy+(ty-sy)*rev]],
          i%4?"#d8f0e8":"#4fb8a8",2.2,.34+rnd(i+33)*.3);}
      ring(tx,gy+6,150*S,34*S,"#4fb8a8",4,.38);
    }else{
      const n=[7,11,15][Q];
      for(let i=0;i<n;i++){ /* 主刺：粗線＋槍尖 */
        const a=(i/(n-1)-.5)*1.9,rr=(250+((i*53)%90))*S;
        const sx=tx-sg*Math.cos(a)*rr,sy=ty+Math.sin(a)*rr*.74;
        const rev=clamp(u*1.7-i*.03,0,1);
        const ex=sx+(tx-sx)*rev,ey=sy+(ty-sy)*rev;
        strokePts([[sx,sy],[ex,ey]],i%3?"#d8f0e8":"#fffaf0",4.6*S,.92);
        const ang=Math.atan2(ty-sy,(tx-sx)*sg);
        ctx.save();ctx.translate(ex,ey);ctx.scale(sg,1);ctx.rotate(ang);
        ctx.globalAlpha=.95*fade;ctx.fillStyle="#fffaf0";ctx.beginPath();
        ctx.moveTo(24*S,0);ctx.lineTo(-6*S,-7*S);ctx.lineTo(-6*S,7*S);
        ctx.closePath();ctx.fill();ctx.restore();}
      star(tx,ty,(54+u*30)*S,"#d8f0e8",.92);
      star(tx,ty,(28+u*16)*S,"#fffaf0",.97);
      ring(tx,ty,(64+u*54)*S,(64+u*54)*S,"#4fb8a8",3.4,.75);
    }
  }else if(f.sig==="pinemountain"){ /* 執筆扇：青山萬壑＋松風風牆 */
    if(layer===0){
      const ridge=(peaks,col,al)=>{ctx.globalAlpha=al*fade;ctx.fillStyle=col;
        ctx.beginPath();ctx.moveTo(cx-308*S,gy+8);
        peaks.forEach(([dx,dy],i)=>{const px=cx+dx*S,py=gy+dy*S;
          if(i===0)ctx.quadraticCurveTo(cx-268*S,gy-70*S,px,py);
          else{const [qx,qy]=peaks[i-1];
            ctx.quadraticCurveTo(cx+(qx+dx)/2*S,gy+Math.max(qy,dy)*S+34*S,px,py);}});
        ctx.quadraticCurveTo(cx+272*S,gy-64*S,cx+308*S,gy+8);
        ctx.closePath();ctx.fill();};
      ridge([[-196,-196],[-104,-104],[-24,-252],[64,-126],[152,-216]],"#2e5a4a",.4);
      ridge([[-146,-142],[-64,-76],[28,-182],[116,-92],[208,-152]],"#4d9a82",.34);
      /* 風牆：前方直立半透明牆面 */
      ctx.globalAlpha=.26*fade;ctx.fillStyle="#a8e0c8";
      ctx.fillRect(cx+sg*168*S-(sg>0?0:52*S),gy-272*S,52*S,272*S);
      ring(cx+sg*80*S,gy+7,225*S,42*S,"#4d9a82",4,.4);
    }else{
      const pine=(x,y,h,col)=>{ /* 松樹剪影 */
        strokePts([[x,y],[x+sg*8*S,y-h*.55]],"#3a2f22",5*S,.9);
        for(let k=0;k<3;k++){const w=h*(.62-k*.16),yy=y-h*(.5+k*.2);
          poly([[x-w/2,yy+h*.16],[x,yy-h*.06],[x+w/2,yy+h*.16],
            [x+w*.3,yy+h*.1],[x,yy+h*.2],[x-w*.3,yy+h*.1]],col,.78);
          strokePts([[x-w/2,yy+h*.14],[x,yy],[x+w/2,yy+h*.14]],col,6*S,.92);
          for(let j=-2;j<=2;j++)
            strokePts([[x+j*w/5,yy+h*.08],[x+j*w/5+sg*7*S,yy+h*.2]],col,2.4*S,.8);}};
      pine(cx-sg*196*S,gy,150*S,"#2e7a5e");
      pine(cx+sg*238*S,gy,118*S,"#4d9a82");
      pine(cx-sg*96*S,gy,96*S,"#6fae8e");
      const n=[10,16,24][Q];
      for(let i=0;i<n;i++){ /* 松針風刃橫飛 */
        const px=cx+sg*((rnd(i+4)*480-220)+u*190)*S;
        const py=gy-(36+rnd(i+14)*220)*S;
        strokePts([[px,py],[px+sg*(26+rnd(i+24)*30)*S,py-6*S]],
          i%3?"#a8e0c8":"#fffaf0",2.8,.88);}
      for(let k=0;k<3;k++){ /* 風牆亮邊波紋 */
        ctx.globalAlpha=.7*fade;ctx.strokeStyle="#c8f0dc";ctx.lineWidth=3;
        ctx.beginPath();
        for(let i=0;i<=16;i++){const tt=i/16;
          const x=cx+sg*(176+k*16)*S+Math.sin(tt*10-u*7+k)*8*S;
          const y=gy-tt*262*S;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
        ctx.stroke();}
    }
  }else if(f.sig==="dewfigure"){ /* 藥典扇：回天露＋水人 */
    const wx=cx+sg*128*S;
    if(layer===0){
      ctx.globalAlpha=.3*fade;ctx.fillStyle="#6fae8e"; /* 巨露珠輪廓 */
      ctx.beginPath();ctx.moveTo(cx-sg*40*S,gy-316*S);
      ctx.quadraticCurveTo(cx-sg*196*S,gy-150*S,cx-sg*150*S,gy-52*S);
      ctx.quadraticCurveTo(cx-sg*40*S,gy+16*S,cx+sg*70*S,gy-52*S);
      ctx.quadraticCurveTo(cx+sg*116*S,gy-150*S,cx-sg*40*S,gy-316*S);ctx.fill();
      for(let i=0;i<3;i++)
        ring(cx+sg*40*S,gy+7,(110+i*62+u*30)*S,(26+i*15+u*7)*S,"#6fae8e",3.6,.5-i*.12);
    }else{
      /* 水人剪影：頭＋水袖袍 */
      disc(wx,gy-196*S,30*S,"#b8e0b8",.88);
      ctx.globalAlpha=.78*fade;ctx.fillStyle="#8fc7a8";ctx.beginPath();
      ctx.moveTo(wx-26*S,gy-164*S);
      ctx.quadraticCurveTo(wx-86*S,gy-96*S,wx-72*S,gy-6*S);
      ctx.quadraticCurveTo(wx,gy+10*S,wx+72*S,gy-6*S);
      ctx.quadraticCurveTo(wx+86*S,gy-96*S,wx+26*S,gy-164*S);
      ctx.quadraticCurveTo(wx,gy-142*S,wx-26*S,gy-164*S);ctx.fill();
      ctx.globalAlpha=.9*fade;ctx.strokeStyle="#e8f6e8";ctx.lineWidth=3.4*S;
      [-1,1].forEach(d=>{ctx.beginPath(); /* 水袖流線 */
        ctx.moveTo(wx+d*30*S,gy-150*S);
        ctx.quadraticCurveTo(wx+d*104*S,gy-110*S+Math.sin(t*3+d)*10*S,
          wx+d*88*S,gy-30*S);ctx.stroke();});
      disc(wx-10*S,gy-204*S,6*S,"#fffaf0",.9);
      const n=[14,22,32][Q];
      for(let i=0;i<n;i++){ /* 回天露雨緩降 */
        const px=cx+(rnd(i+6)-.42)*460*S;
        const py=gy-((rnd(i+16)*280+u*150)%300)*S;
        drop(px,py,(3.8+rnd(i+26)*4.6)*S,i%4?"#b8e0b8":"#e8f6e8",.9,0);}
      ring(wx,gy+6,(96+u*40)*S,(24+u*10)*S,"#b8e0b8",4,.8);
    }
  }else if(f.sig==="grassfire"){ /* 草野扇：燎原風場＋草浪 */
    if(layer===0){
      for(let i=0;i<3;i++)
        ring(cx,gy+7,(130+i*76+u*46)*S,(32+i*19+u*11)*S,
          i===2?"#c97a38":"#e0c878",4.4-i*.8,.52-i*.13);
      ctx.globalAlpha=.3*fade;ctx.fillStyle="#7a5a28";
      ctx.beginPath();ctx.ellipse(cx+sg*60*S,gy+9,255*S,40*S,0,0,6.29);ctx.fill();
      /* 風場旋渦弧 */
      for(let arm=0;arm<2;arm++){ctx.globalAlpha=.42*fade;
        ctx.strokeStyle="#e0c878";ctx.lineWidth=5*S;ctx.beginPath();
        for(let i=0;i<=22;i++){const tt=i/22,a=arm*Math.PI+u*6*sg+tt*4.6*sg;
          const rr=(40+tt*215)*S;
          const x=cx+Math.cos(a)*rr,y=gy-70*S+Math.sin(a)*rr*.42-tt*90*S;
          i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
        ctx.stroke();}
    }else{
      const n=[22,36,52][Q];
      for(let i=0;i<n;i++){ /* 草浪：成排草葉被風壓彎 */
        const bx=cx+(rnd(i+2)-.5)*520*S;
        const h=(44+rnd(i+12)*86)*S;
        const bend=sg*(30+Math.sin(t*5+i)*13)*S;
        const hot=rnd(i+22)>.62;
        ctx.globalAlpha=.92*fade;
        ctx.strokeStyle=hot?"#e0654a":(i%3?"#a8b86a":"#e0c878");
        ctx.lineWidth=3.4*S;ctx.beginPath();ctx.moveTo(bx,gy+8);
        ctx.quadraticCurveTo(bx+bend*.3,gy-h*.62,bx+bend,gy-h);ctx.stroke();
        if(hot)drop(bx+bend,gy-h-8*S,6*S,"#ffd76a",.92,sg*.7);}
      const m=[10,17,26][Q];
      for(let i=0;i<m;i++){ /* 燎原火星順風 */
        const px=cx+sg*((rnd(i+32)*440-200)+u*260)*S;
        const py=gy-(24+rnd(i+42)*170)*S;
        disc(px,py,(2.4+rnd(i+52)*3)*S,i%3?"#ff8a5c":"#ffd76a",.92);}
    }
  }else if(f.sig==="canopy"){ /* 傘基礎：遮天蔽日巨傘蓋＋護盾穹頂 */
    if(layer===0){
      ctx.save();ctx.translate(cx,gy-196*S);
      ctx.globalAlpha=.5*fade;ctx.fillStyle="#8a5a6a";
      ctx.beginPath();ctx.moveTo(-308*S,58*S);
      ctx.quadraticCurveTo(0,-168*S,308*S,58*S);
      ctx.quadraticCurveTo(154*S,10*S,0,34*S);
      ctx.quadraticCurveTo(-154*S,10*S,-308*S,58*S);ctx.fill();
      ctx.globalAlpha=.4*fade;ctx.fillStyle="#f2d8e2";
      ctx.beginPath();ctx.moveTo(-262*S,48*S);
      ctx.quadraticCurveTo(0,-128*S,262*S,48*S);
      ctx.quadraticCurveTo(0,-6*S,-262*S,48*S);ctx.fill();
      ctx.restore();
      ring(cx,gy+8,262*S,54*S,"#c46a86",5,.42);
    }else{
      ctx.save();ctx.translate(cx,gy-196*S);
      ctx.globalAlpha=.85*fade;ctx.strokeStyle="#c46a86";ctx.lineWidth=3.2;
      for(let i=-6;i<=6;i++){ctx.beginPath();ctx.moveTo(0,-96*S);
        ctx.quadraticCurveTo(i*34*S,-44*S,i*50*S,54*S);ctx.stroke();
        disc(i*50*S,56*S,4.6*S,"#f2d8e2",.95);}
      ctx.globalAlpha=.95*fade;ctx.strokeStyle="#fff0f4";ctx.lineWidth=4*S;
      ctx.beginPath();ctx.moveTo(-308*S,58*S);
      ctx.quadraticCurveTo(0,-168*S,308*S,58*S);ctx.stroke();
      ctx.restore();
      strokePts([[cx,gy-292*S],[cx,gy-120*S]],"#e8cf96",5*S,.92); /* 傘柄 */
      star(cx,gy-300*S,20*S,"#f2d8e2",.95);
      /* 護盾穹頂弧 */
      ctx.globalAlpha=.75*fade;ctx.strokeStyle="#f2d8e2";ctx.lineWidth=4.4*S;
      ctx.beginPath();ctx.arc(cx,gy-10*S,238*S,Math.PI*1.08,Math.PI*1.92);ctx.stroke();
      ctx.globalAlpha=.34*fade;ctx.lineWidth=10*S;
      ctx.beginPath();ctx.arc(cx,gy-10*S,222*S,Math.PI*1.12,Math.PI*1.88);ctx.stroke();
      const n=[10,16,24][Q];
      for(let i=0;i<n;i++){ /* 袖劍 glint 自傘緣落下 */
        const px=cx+(rnd(i+8)-.5)*520*S;
        const py=gy-150*S+((rnd(i+18)*150+u*170)%170)*S;
        star(px,py,(4+rnd(i+28)*5)*S,"#fff0f4",.88);}
    }
  }else if(f.sig==="soullantern"){ /* 引魂傘：魂燈浮空＋魂火歸傘 */
    if(layer===0){
      ctx.save();ctx.translate(cx-sg*70*S,gy-168*S);ctx.globalAlpha=.34*fade;
      ctx.fillStyle="#5e8a7a";ctx.beginPath();ctx.moveTo(-168*S,36*S);
      ctx.quadraticCurveTo(0,-108*S,168*S,36*S);
      ctx.quadraticCurveTo(0,-8*S,-168*S,36*S);ctx.fill();ctx.restore();
      ring(cx+sg*50*S,gy+7,215*S,44*S,"#5e8a7a",4,.4);
      ctx.globalAlpha=.24*fade;ctx.fillStyle="#22332c";
      ctx.beginPath();ctx.ellipse(cx+sg*50*S,gy+9,200*S,36*S,0,0,6.29);ctx.fill();
    }else{
      const lantern=(x,y,r,seed)=>{
        const bob=Math.sin(t*2.4+seed)*8*S;
        disc(x,y+bob,r*1.7,"#a8d8c8",.18);
        ctx.globalAlpha=.92*fade;ctx.fillStyle="#dcefe4";
        ctx.beginPath();ctx.ellipse(x,y+bob,r*.82,r,0,0,6.29);ctx.fill();
        ctx.globalAlpha=.85*fade;ctx.strokeStyle="#5e8a7a";ctx.lineWidth=2.4;
        [-.5,0,.5].forEach(k=>{ctx.beginPath();
          ctx.ellipse(x,y+bob,r*.82*Math.abs(Math.cos(k*1.4))+.1,r,0,0,6.29);ctx.stroke();});
        disc(x,y+bob,r*.34,"#ffd76a",.95);
        strokePts([[x,y+bob+r],[x,y+bob+r+18*S]],"#c94a38",3,.9);
        drop(x,y+bob+r+24*S,5*S,"#c94a38",.92,0);};
      const spots=[[-190,-238,26],[-70,-292,32],[70,-262,28],[190,-214,24],
        [120,-140,20],[-150,-132,19]];
      spots.forEach(([dx,dy,r],i)=>lantern(cx+dx*S,gy+dy*S,r*S,i*1.7));
      const n=[12,20,30][Q];
      for(let i=0;i<n;i++){ /* 魂火拖尾向傘匯聚 */
        const tt=(rnd(i+9)+u*.7)%1;
        const sx=cx+(rnd(i+19)-.5)*480*S,sy=gy-(30+rnd(i+29)*180)*S;
        const px=sx+(cx-sg*70*S-sx)*tt,py=sy+(gy-190*S-sy)*tt-Math.sin(tt*Math.PI)*36*S;
        drop(px,py,(4.4+rnd(i+39)*4)*S,i%3?"#a8d8c8":"#ffd76a",.9,sg*.6);
        strokePts([[px,py],[px-sg*22*S,py+12*S]],"#a8d8c8",2.4,.55);}
    }
  }else if(f.sig==="phantomumbrellas"){ /* 遊春傘：幻影千重傘陣 */
    const umb=(x,y,r,col,al,rot)=>{
      ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);
      ctx.globalAlpha=al*fade;ctx.fillStyle=col;ctx.beginPath();
      ctx.moveTo(-r,r*.3);ctx.quadraticCurveTo(0,-r*1.02,r,r*.3);
      ctx.quadraticCurveTo(r*.5,r*.02,0,r*.18);
      ctx.quadraticCurveTo(-r*.5,r*.02,-r,r*.3);ctx.fill();
      ctx.globalAlpha=Math.min(1,al+.25)*fade;ctx.strokeStyle=col;ctx.lineWidth=2.4;
      [-.66,-.33,0,.33,.66].forEach(k=>{ctx.beginPath();ctx.moveTo(0,-r*.58);
        ctx.quadraticCurveTo(k*r*.8,-r*.16,k*r,r*.3);ctx.stroke();});
      ctx.restore();};
    if(layer===0){
      [[-230,-120,86],[-120,-216,104],[30,-262,118],[180,-196,96],
       [258,-96,76],[-282,-40,64]].forEach(([dx,dy,r],i)=>
        umb(cx+dx*S,gy+dy*S,r*S,i%2?"#9a8ae0":"#d8c8f2",.3,Math.sin(u*4+i)*.14));
      ring(cx,gy+7,240*S,48*S,"#9a8ae0",4.4,.42);
      ring(cx,gy+7,168*S,34*S,"#d8c8f2",3,.4);
    }else{
      const n=[5,7,9][Q];
      for(let i=0;i<n;i++){ /* 幻影傘繞身旋轉換位 */
        const a=u*6.28*sg+i*6.28/n;
        const px=cx+Math.cos(a)*196*S,py=gy-128*S+Math.sin(a)*86*S;
        umb(px,py,(52+((i*37)%26))*S,i%2?"#d8c8f2":"#b8a0e8",.88,Math.sin(a)*.5);
        strokePts([[px,py+18*S],[cx,gy-92*S]],"#9a8ae0",2,.4);}
      umb(cx+sg*40*S,gy-188*S,96*S,"#e8def8",.95,sg*.12);
      const m=[10,16,24][Q];
      for(let i=0;i<m;i++)
        drop(cx+(rnd(i+11)-.5)*470*S,gy-(26+rnd(i+21)*230)*S,
          (4+rnd(i+31)*4.6)*S,i%3?"#d8c8f2":"#f2b8c8",.88,rnd(i)*3);
    }
  }else if(f.sig==="waterfall"){ /* 斷水刀：瀑布被一刀斷開 */
    const wx=cx+sg*150*S;
    if(layer===0){
      [[-1,"#7fa8c8",.5],[1,"#a8c8dc",.46]].forEach(([d,col,al])=>{
        ctx.globalAlpha=al*fade;ctx.fillStyle=col;ctx.beginPath();
        const inner=wx+d*sg*26*S,outer=wx+d*sg*128*S;
        ctx.moveTo(inner,gy-322*S);
        ctx.quadraticCurveTo(inner+d*sg*22*S,gy-170*S,inner+d*sg*44*S,gy);
        ctx.lineTo(outer+d*sg*30*S,gy);
        ctx.quadraticCurveTo(outer,gy-170*S,outer-d*sg*16*S,gy-322*S);
        ctx.closePath();ctx.fill();});
      ctx.globalAlpha=.36*fade;ctx.fillStyle="#eef6fa";
      ctx.beginPath();ctx.ellipse(wx,gy+6,190*S,38*S,0,0,6.29);ctx.fill();
      ring(wx,gy+7,205*S,42*S,"#7fa8c8",4,.42);
    }else{
      const n=[16,26,38][Q];
      for(let i=0;i<n;i++){ /* 瀑布水紋直落 */
        const d=i%2?1:-1;
        const px=wx+d*sg*(34+rnd(i+4)*92)*S;
        const py=gy-((rnd(i+14)*320+u*340)%330)*S;
        strokePts([[px,py],[px+d*sg*7*S,py+34*S]],
          i%4?"#eef6fa":"#e8cf96",2.8,.85);}
      /* 斷水一刀：斜切亮線穿過瀑心 */
      const rev=clamp(u*1.8,0,1);
      const x0=wx-sg*210*S,y0=gy-292*S,x1=wx+sg*226*S,y1=gy-36*S;
      const ex=x0+(x1-x0)*rev,ey=y0+(y1-y0)*rev;
      strokePts([[x0,y0],[ex,ey]],"#e8cf96",13*S,.5);
      strokePts([[x0,y0],[ex,ey]],"#fffaf0",4.6*S,.97);
      star(ex,ey,30*S,"#fffaf0",.95);
      const m=[10,16,24][Q];
      for(let i=0;i<m;i++) /* 酒花水珠飛濺 */
        drop(wx+(rnd(i+24)-.5)*300*S,gy-(20+rnd(i+34)*210)*S,
          (3.8+rnd(i+44)*4.4)*S,i%3?"#cfe8f2":"#e8cf96",.9,sg*.8);
    }
  }else if(f.sig==="warshield"){ /* 嗟夫刀：戰盾牆＋戰旗＋吸附漩渦 */
    const sx=cx+sg*128*S;
    if(layer===0){
      poly([[sx-104*S,gy-286*S],[sx+104*S,gy-286*S],[sx+88*S,gy-60*S],
        [sx,gy+6],[sx-88*S,gy-60*S]],"#6a4a26",.52);
      poly([[sx-84*S,gy-264*S],[sx+84*S,gy-264*S],[sx+70*S,gy-72*S],
        [sx,gy-16*S],[sx-70*S,gy-72*S]],"#a87c2f",.46);
      ring(cx+sg*60*S,gy+7,232*S,46*S,"#b3392b",4.4,.42);
      /* 吸附漩渦弧向盾心收 */
      for(let arm=0;arm<2;arm++){ctx.globalAlpha=.44*fade;
        ctx.strokeStyle="#ffd76a";ctx.lineWidth=4.6*S;ctx.beginPath();
        for(let i=0;i<=22;i++){const tt=i/22,a=arm*Math.PI-u*6*sg+tt*4.8*sg;
          const rr=(1-tt)*250*S+30*S;
          const x=sx+Math.cos(a)*rr,y=gy-150*S+Math.sin(a)*rr*.5;
          i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
        ctx.stroke();}
    }else{
      ctx.globalAlpha=.92*fade;ctx.strokeStyle="#ffd76a";ctx.lineWidth=5*S;
      ctx.beginPath();ctx.moveTo(sx-104*S,gy-286*S);ctx.lineTo(sx+104*S,gy-286*S);
      ctx.lineTo(sx+88*S,gy-60*S);ctx.lineTo(sx,gy+6);ctx.lineTo(sx-88*S,gy-60*S);
      ctx.closePath();ctx.stroke();
      disc(sx,gy-168*S,40*S,"#b3392b",.92);
      ring(sx,gy-168*S,40*S,40*S,"#ffd76a",4,.95);
      star(sx,gy-168*S,24*S,"#ffd76a",.95);
      [-1,1].forEach(d=>{ /* 戰旗 */
        const fx2=cx+d*252*S;
        strokePts([[fx2,gy],[fx2,gy-268*S]],"#3a2f22",6*S,.92);
        const wave=Math.sin(t*6+d)*12*S;
        poly([[fx2,gy-268*S],[fx2-sg*d*92*S,gy-238*S+wave],
          [fx2,gy-204*S]],d>0?"#b3392b":"#8c2a20",.92);
        star(fx2-sg*d*34*S,gy-236*S+wave*.6,13*S,"#ffd76a",.95);});
      const n=[10,16,24][Q];
      for(let i=0;i<n;i++){ /* 戰意火星被吸向盾心 */
        const tt=(rnd(i+15)+u*.8)%1;
        const px=sx+(rnd(i+25)-.5)*480*S*(1-tt*.85);
        const py=gy-150*S+(rnd(i+35)-.5)*260*S*(1-tt*.85);
        disc(px,py,(2.6+rnd(i+45)*3.2)*S,i%3?"#ffd76a":"#e0654a",.92);}
    }
  }else if(f.sig==="ironarmy"){ /* 破陣刀：鐵衣千軍衝鋒 */
    if(layer===0){
      ctx.globalAlpha=.34*fade;ctx.fillStyle="#4a3a26";
      ctx.beginPath();ctx.ellipse(cx+sg*70*S,gy+9,268*S,42*S,0,0,6.29);ctx.fill();
      const soldier=(x,y,h,col,al)=>{
        disc(x,y-h*.92,h*.17,col,al); /* 盔 */
        poly([[x-h*.2,y-h*.92],[x+h*.2,y-h*.92],[x+h*.14,y-h*1.08],
          [x-h*.14,y-h*1.08]],col,al);
        poly([[x-h*.34,y-h*.72],[x+h*.34,y-h*.72],[x+h*.28,y],
          [x-h*.28,y]],col,al); /* 鐵衣盾身 */
        strokePts([[x+sg*h*.34,y-h*.6],[x+sg*h*.72,y-h*1.02]],col,h*.07,al);};
      const rows=[[0,150,.5],[1,118,.42],[2,92,.34]];
      rows.forEach(([row,h,al])=>{
        const n=[4,5,6][Q];
        for(let i=0;i<n;i++){
          const x=cx+sg*(-260+i*(520/Math.max(1,n-1))+row*36)*S
            +Math.sin(t*7+i+row)*4*S;
          soldier(x,gy-row*16*S,h*S,row?"#8a683c":"#6a5638",al);}});
      ring(cx+sg*60*S,gy+8,248*S,48*S,"#d9a441",4.4,.42);
    }else{
      const n=[5,7,9][Q];
      for(let i=0;i<n;i++){ /* 前排鐵盾亮邊＋槍尖 */
        const x=cx+sg*(-228+i*(456/Math.max(1,n-1)))*S;
        const h=(132+((i*41)%30))*S,bob=Math.abs(Math.sin(t*8+i*1.3))*9*S;
        ctx.globalAlpha=.9*fade;ctx.strokeStyle="#e8cf96";ctx.lineWidth=3.4;
        ctx.beginPath();ctx.moveTo(x-38*S,gy-96*S-bob);ctx.lineTo(x+38*S,gy-96*S-bob);
        ctx.lineTo(x+31*S,gy-bob);ctx.lineTo(x-31*S,gy-bob);ctx.closePath();ctx.stroke();
        disc(x,gy-62*S-bob,11*S,"#d9a441",.92);
        strokePts([[x+sg*38*S,gy-78*S-bob],[x+sg*86*S,gy-138*S-bob]],
          "#fffaf0",3.6,.92);}
      for(let i=0;i<7;i++){ /* 震地裂紋 */
        const a=(i/6-.5)*2.4;
        strokePts([[cx+sg*60*S,gy+8],
          [cx+sg*60*S+Math.cos(a)*(150+rnd(i)*110)*S,gy+8+Math.sin(a)*30*S]],
          "#d9a441",2.8,.75);}
      const m=[10,16,24][Q];
      for(let i=0;i<m;i++){ /* 鐵片飛散 */
        ctx.save();
        ctx.translate(cx+(rnd(i+16)-.5)*480*S,gy-(24+rnd(i+26)*190)*S);
        ctx.rotate(rnd(i+36)*6.28+u*5);
        ctx.globalAlpha=.9*fade;ctx.fillStyle=i%2?"#d9a441":"#8a683c";
        ctx.fillRect(-7*S,-4*S,14*S,8*S);ctx.restore();}
    }
  }else if(f.sig==="snowfield"){ /* 斬雪刀：雪原＋熱血滑鏟軌跡 */
    if(layer===0){
      ctx.globalAlpha=.55*fade;ctx.fillStyle="#dfeef6";
      ctx.beginPath();ctx.ellipse(cx+sg*60*S,gy+10,292*S,52*S,0,0,6.29);ctx.fill();
      poly([[cx-300*S,gy+6],[cx-196*S,gy-128*S],[cx-104*S,gy-52*S],
        [cx-16*S,gy-168*S],[cx+84*S,gy-64*S],[cx+186*S,gy-140*S],
        [cx+300*S,gy+6]],"#b8d4e4",.4);
      ring(cx+sg*60*S,gy+8,252*S,48*S,"#8fc7dd",4,.45);
    }else{
      /* 滑鏟熱痕：貼地紅線融雪 */
      const rev=clamp(u*1.7,0,1);
      const x0=cx-sg*252*S,x1=cx+sg*272*S;
      const ex=x0+(x1-x0)*rev;
      strokePts([[x0,gy-8*S],[ex,gy-14*S]],"#c94a38",12*S,.55);
      strokePts([[x0,gy-10*S],[ex,gy-16*S]],"#ff8a5c",5*S,.95);
      strokePts([[x0,gy-11*S],[ex,gy-17*S]],"#fffaf0",2.2*S,.95);
      star(ex,gy-22*S,34*S,"#ff8a5c",.92);
      for(let i=0;i<3;i++){ /* 雪浪被鏟起 */
        ctx.globalAlpha=.85*fade;ctx.strokeStyle="#eef4f8";ctx.lineWidth=4.6*S;
        ctx.beginPath();ctx.arc(ex-sg*i*52*S,gy-16*S,(34+i*20)*S,
          sg>0?Math.PI:0,sg>0?6.29:Math.PI,sg<0);ctx.stroke();}
      const n=[16,26,40][Q];
      for(let i=0;i<n;i++){ /* 暴雪斜飛＋雪花 */
        const px=cx+((rnd(i+17)-.5)*560-u*sg*160)*S;
        const py=gy-((rnd(i+27)*300+u*120)%310)*S;
        if(i%3){strokePts([[px,py],[px+sg*30*S,py+13*S]],"#eef4f8",2.6,.8);}
        else{ctx.globalAlpha=.92*fade;ctx.strokeStyle="#fffaf0";ctx.lineWidth=2;
          for(let k=0;k<3;k++){const a=k*1.05+rnd(i)*2;
            ctx.beginPath();ctx.moveTo(px-Math.cos(a)*8*S,py-Math.sin(a)*8*S);
            ctx.lineTo(px+Math.cos(a)*8*S,py+Math.sin(a)*8*S);ctx.stroke();}}}
    }
  }else if(f.sig==="mouserush"){ /* 遊塵鏢：鼠群夜行 */
    if(layer===0){
      disc(cx-sg*196*S,gy-252*S,52*S,"#e8e2d2",.5);
      disc(cx-sg*196*S,gy-252*S,40*S,"#f5ead0",.62);
      ctx.globalAlpha=.36*fade;ctx.fillStyle="#4a4058";
      ctx.beginPath();ctx.ellipse(cx+sg*50*S,gy+10,272*S,44*S,0,0,6.29);ctx.fill();
      for(let i=0;i<5;i++) /* 鼠洞 */
        ring(cx+sg*(-210+i*105)*S,gy+8,34*S,10*S,"#8a6ac8",3,.6);
      ring(cx+sg*50*S,gy+8,246*S,46*S,"#8a6ac8",4,.4);
    }else{
      const mouse=(x,y,r,col)=>{
        ctx.save();ctx.translate(x,y);ctx.scale(sg,1);
        ctx.globalAlpha=.94*fade;ctx.fillStyle=col;
        ctx.beginPath();ctx.ellipse(0,0,r*1.5,r*.82,0,0,6.29);ctx.fill();
        ctx.beginPath();ctx.moveTo(r*1.3,-r*.3);ctx.lineTo(r*2.05,r*.12);
        ctx.lineTo(r*1.25,r*.5);ctx.closePath();ctx.fill(); /* 尖吻 */
        disc(r*.82,-r*.72,r*.44,col,.94); /* 耳 */
        disc(r*.82,-r*.72,r*.2,"#e8b8c4",.95);
        disc(r*1.34,-r*.14,r*.13,"#20241f",.97); /* 眼 */
        ctx.globalAlpha=.9*fade;ctx.strokeStyle=col;ctx.lineWidth=r*.22;
        ctx.beginPath();ctx.moveTo(-r*1.45,r*.2);
        ctx.quadraticCurveTo(-r*2.5,-r*.5+Math.sin(t*11+x)*r*.3,-r*3.1,-r*.9);
        ctx.stroke(); /* 長尾 */
        ctx.lineWidth=r*.26;
        [-.8,.55].forEach(off=>{const run=Math.sin(t*17+x+off*4)*r*.5;
          ctx.beginPath();ctx.moveTo(off*r,r*.66);
          ctx.lineTo(off*r+run,r*1.18);ctx.stroke();});
        ctx.restore();};
      const n=[6,9,13][Q];
      for(let i=0;i<n;i++){ /* 鼠群自後向前竄 */
        const lane=i%3;
        const prog=(rnd(i+18)+u*1.15)%1.25-.12;
        const x=cx+sg*(-280+prog*560)*S;
        const y=gy-(14+lane*22)*S-Math.abs(Math.sin(t*13+i*2))*10*S;
        mouse(x,y,(8.5+((i*29)%7)-lane*1.4)*S,
          i%4?"#6a5a7a":"#8a7a9a");}
      /* 仇殺令紅印 */
      const lx=cx+sg*196*S,ly=gy-150*S+Math.sin(t*5)*8*S;
      ring(lx,ly,21*S,21*S,"#c94a38",3.6,.95);
      strokePts([[lx-12*S,ly],[lx+12*S,ly]],"#c94a38",3.6,.95);
      strokePts([[lx,ly-12*S],[lx,ly+12*S]],"#c94a38",3.6,.95);
      const m=[8,13,20][Q];
      for(let i=0;i<m;i++)
        disc(cx+(rnd(i+28)-.5)*500*S,gy-(8+rnd(i+38)*44)*S,
          (3+rnd(i+48)*5)*S,"#c8b8e8",.55);
    }
  }else if(f.sig==="soulburst"){ /* 行雲鏢：失魂印記＋響指引爆 */
    const hx=cx+sg*66*S,hy=gy-150*S;
    if(layer===0){
      ring(hx,hy,168*S,168*S,"#5e4a8a",7,.42);
      ring(hx,hy,128*S,128*S,"#b98ae0",4,.5);
      for(let i=0;i<12;i++){const a=i*6.28/12+u*1.2;
        strokePts([[hx+Math.cos(a)*132*S,hy+Math.sin(a)*132*S],
          [hx+Math.cos(a)*164*S,hy+Math.sin(a)*164*S]],"#b98ae0",4.6,.65);}
      ring(cx+sg*50*S,gy+8,232*S,44*S,"#5e4a8a",4,.42);
    }else{
      for(let i=0;i<3;i++) /* 響指衝擊波 */
        ring(hx,hy,(36+u*190+i*34)*S,(36+u*190+i*34)*S,
          i?"#b98ae0":"#fffaf0",4.6-i,.9-i*.22);
      star(hx,hy,44*S,"#e8def8",.96);
      const n=[8,12,17][Q];
      for(let i=0;i<n;i++){ /* 失魂魂影四散 */
        const a=i*6.28/n+rnd(i+19)*.4;
        const rr=(70+u*190+rnd(i+29)*50)*S;
        const px=hx+Math.cos(a)*rr,py=hy+Math.sin(a)*rr*.78;
        disc(px,py,15*S,"#d8c8f2",.85);
        poly([[px-15*S,py+8*S],[px-8*S,py+34*S],[px,py+22*S],
          [px+8*S,py+34*S],[px+15*S,py+8*S]],"#b98ae0",.8);
        disc(px-5*S,py-3*S,2.8*S,"#2e2440",.95);
        disc(px+5*S,py-3*S,2.8*S,"#2e2440",.95);
        ring(px,py-26*S,10*S,10*S,"#ffd76a",2.6,.9);}
      const m=[10,16,24][Q];
      for(let i=0;i<m;i++)
        star(hx+(rnd(i+39)-.5)*470*S,hy+(rnd(i+49)-.5)*330*S,
          (4+rnd(i+59)*6)*S,i%3?"#b98ae0":"#ffd76a",.9);
    }
  }else if(f.sig==="skynet"){ /* 索天鏢：天羅地網穹頂 */
    const nx=cx+sg*56*S;
    if(layer===0){
      ctx.globalAlpha=.2*fade;ctx.fillStyle="#5e4a8a";
      ctx.beginPath();ctx.ellipse(nx,gy-6*S,282*S,292*S,0,Math.PI,6.29);
      ctx.closePath();ctx.fill();
      ring(nx,gy+8,282*S,52*S,"#b3392b",5,.45);
      ring(nx,gy+8,206*S,39*S,"#d88ac8",3.4,.42);
    }else{
      for(let i=0;i<=6;i++){ /* 經線 */
        const k=i/6,rx=282*S*Math.cos((k-.5)*Math.PI*.92);
        ctx.globalAlpha=.82*fade;ctx.strokeStyle=i%2?"#d88ac8":"#b98ae0";
        ctx.lineWidth=3;ctx.beginPath();
        ctx.ellipse(nx,gy-6*S,Math.max(12*S,Math.abs(rx)),292*S,0,Math.PI,6.29);
        ctx.stroke();}
      for(let i=1;i<=4;i++){ /* 緯線 */
        const yy=gy-6*S-i*58*S;
        const rx=282*S*Math.sqrt(Math.max(.06,1-Math.pow(i*58/292,2)));
        ctx.globalAlpha=.82*fade;ctx.strokeStyle=i%2?"#b98ae0":"#d88ac8";
        ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(nx,yy,rx,rx*.2,0,0,6.29);
        ctx.stroke();
        for(let j=-2;j<=2;j++)disc(nx+j*rx/2.4,yy,4.4*S,"#ffd76a",.92);}
      star(nx,gy-304*S,26*S,"#ffd76a",.95); /* 網心 */
      for(let i=0;i<5;i++){ /* 繩索匯回手心＋縛足環 */
        const tx2=nx+(-220+i*110)*S;
        strokePts([[tx2,gy-40*S],[cx+sg*30*S,gy-104*S]],"#d88ac8",2.6,.65);
        ring(tx2,gy+6,(30+u*16)*S,(10+u*5)*S,"#b3392b",3.4,.88);}
    }
  }else if(f.sig==="eagle"){ /* 垂象拳：巨鷹俯衝 */
    const ex=cx+sg*70*S,ey=gy-196*S+u*44*S;
    if(layer===0){
      ring(cx+sg*80*S,gy+8,238*S,46*S,"#4a7a9a",4.4,.42);
      for(let i=0;i<3;i++){ /* 俯衝風壓弧 */
        ctx.globalAlpha=.4*fade;ctx.strokeStyle="#a8d8f2";ctx.lineWidth=5*S;
        ctx.beginPath();ctx.ellipse(ex,ey+30*S,(150+i*52)*S,(44+i*17)*S,0,
          .25,Math.PI-.25);ctx.stroke();}
    }else{
      ctx.save();ctx.translate(ex,ey);ctx.scale(sg*.74,.74);
      ctx.rotate(.16+u*.14);
      [-1,1].forEach(d=>{ /* 雙翼：羽指分叉 */
        ctx.globalAlpha=.92*fade;ctx.fillStyle=d>0?"#4a7a9a":"#5e8aa8";
        ctx.beginPath();ctx.moveTo(0,-8*S);
        ctx.quadraticCurveTo(d*130*S,-104*S,d*252*S,-72*S);
        for(let k=0;k<5;k++){
          const fx2=d*(252-k*36)*S,fy=(-72+k*19)*S;
          ctx.lineTo(fx2,fy+34*S);ctx.lineTo(fx2-d*20*S,fy+8*S);}
        ctx.quadraticCurveTo(d*80*S,26*S,0,20*S);ctx.closePath();ctx.fill();
        ctx.globalAlpha=.75*fade;ctx.strokeStyle="#cfe8f2";ctx.lineWidth=3;
        for(let k=0;k<4;k++){ctx.beginPath();
          ctx.moveTo(d*24*S,-4*S);
          ctx.quadraticCurveTo(d*(110+k*30)*S,(-52+k*10)*S,
            d*(216-k*24)*S,(-58+k*20)*S);ctx.stroke();}});
      ctx.globalAlpha=.96*fade;ctx.fillStyle="#7fa8c8"; /* 身 */
      ctx.beginPath();ctx.ellipse(0,4*S,74*S,30*S,.12,0,6.29);ctx.fill();
      poly([[-62*S,-8*S],[-128*S,-38*S],[-112*S,4*S],[-134*S,34*S],
        [-58*S,24*S]],"#4a7a9a",.94); /* 尾羽 */
      disc(72*S,-16*S,19*S,"#eef4f8",.97); /* 白頭 */
      poly([[92*S,-24*S],[132*S,-8*S],[94*S,4*S],[104*S,-10*S]],
        "#e8b84a",.97); /* 喙 */
      disc(78*S,-19*S,3.2*S,"#20241f",.97);
      ctx.globalAlpha=.95*fade;ctx.strokeStyle="#e8b84a";ctx.lineWidth=5*S;
      [26,58].forEach(off=>{ /* 利爪前探 */
        ctx.beginPath();ctx.moveTo(off*S,26*S);
        ctx.quadraticCurveTo((off+34)*S,52*S,(off+62)*S,44*S);ctx.stroke();
        ctx.beginPath();ctx.moveTo((off+62)*S,44*S);
        ctx.lineTo((off+84)*S,58*S);ctx.stroke();});
      ctx.restore();
      const n=[10,16,24][Q];
      for(let i=0;i<n;i++){ /* 鷹羽飄落 */
        const px=cx+(rnd(i+21)-.5)*500*S;
        const py=gy-((rnd(i+31)*280+u*130)%300)*S;
        ctx.save();ctx.translate(px,py);ctx.rotate(rnd(i+41)*6.28+u*4);
        ctx.globalAlpha=.9*fade;ctx.fillStyle=i%3?"#a8d8f2":"#eef4f8";
        ctx.beginPath();ctx.ellipse(0,0,13*S,4.6*S,0,0,6.29);ctx.fill();
        ctx.restore();}
    }
  }else if(f.sig==="drunkriver"){ /* 懸身拳：醉臥山河＋酒葫蘆 */
    if(layer===0){
      poly([[cx-300*S,gy+8],[cx-204*S,gy-150*S],[cx-112*S,gy-66*S],
        [cx-24*S,gy-196*S],[cx+72*S,gy-84*S],[cx+176*S,gy-164*S],
        [cx+300*S,gy+8]],"#5e6a4a",.42);
      ctx.globalAlpha=.4*fade;ctx.fillStyle="#a87c2f"; /* 河帶 */
      ctx.beginPath();ctx.moveTo(cx-292*S,gy+8);
      for(let i=0;i<=20;i++){const tt=i/20;
        ctx.lineTo(cx+(-292+tt*584)*S,
          gy-(16+Math.sin(tt*8-u*4)*13)*S);}
      ctx.lineTo(cx+292*S,gy+14*S);ctx.lineTo(cx-292*S,gy+14*S);
      ctx.closePath();ctx.fill();
      ring(cx,gy+8,252*S,48*S,"#a87c2f",4.4,.42);
    }else{
      const gx=cx-sg*168*S,gyy=gy-238*S;
      ctx.save();ctx.translate(gx,gyy);ctx.rotate(sg*(.72+Math.sin(t*3)*.07));
      disc(0,34*S,56*S,"#8a683c",.94); /* 葫蘆下肚 */
      disc(0,-34*S,38*S,"#a87c2f",.94); /* 上肚 */
      ctx.globalAlpha=.95*fade;ctx.fillStyle="#5e4020";
      ctx.fillRect(-11*S,-92*S,22*S,26*S);
      ctx.globalAlpha=.8*fade;ctx.strokeStyle="#e8cf96";ctx.lineWidth=4*S;
      ctx.beginPath();ctx.arc(0,34*S,42*S,3.4,5.6);ctx.stroke();
      star(0,34*S,17*S,"#e8cf96",.92);
      ctx.restore();
      /* 酒液螺旋傾瀉 */
      ctx.globalAlpha=.9*fade;ctx.strokeStyle="#e8cf96";ctx.lineWidth=5*S;
      ctx.beginPath();
      for(let i=0;i<=30;i++){const tt=i/30;
        const x=gx+sg*(54+tt*210)*S+Math.sin(tt*11-u*8)*17*S;
        const y=gyy-58*S+tt*216*S;
        i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
      ctx.stroke();
      ctx.globalAlpha=.55*fade;ctx.lineWidth=10*S;ctx.stroke();
      /* 醉臥掃腿地環 */
      for(let i=0;i<3;i++)
        ring(cx+sg*56*S,gy+7,(96+i*64+u*38)*S,(25+i*16+u*9)*S,
          i?"#a87c2f":"#e8cf96",4.4-i*.8,.85-i*.2);
      const n=[12,20,30][Q];
      for(let i=0;i<n;i++)
        drop(cx+(rnd(i+22)-.46)*480*S,gy-(24+rnd(i+32)*220)*S,
          (3.8+rnd(i+42)*4.6)*S,i%3?"#e8cf96":"#fff3d8",.9,sg*.6);
      /* 醉意螺旋 */
      ctx.globalAlpha=.88*fade;ctx.strokeStyle="#fff3d8";ctx.lineWidth=3.4*S;
      ctx.beginPath();
      for(let i=0;i<=34;i++){const tt=i/34,a=tt*9.4+u*6,r=(8+tt*58)*S;
        const x=cx+sg*196*S+Math.cos(a)*r,y=gy-190*S+Math.sin(a)*r*.76;
        i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
      ctx.stroke();
    }
  }
  drawSigStage(f,layer,u0,S,cx,gy,sg,fade,rnd,Q);
  ctx.restore();
}
/* ================= 特效展示間（25 套招牌技全收錄） =================
   借連段實驗室場景與木樁：選一套招牌技即在角色身上播放其大場面，
   可調分級（武學技/派生/感知/絕學）與速度（正常/慢動作/極慢），
   重播或連播全部 25 套。太極拳維持原陰陽魚演出，一併收錄播放原軌跡。 */
const SIG_SHOW=[
 {grp:"劍",artId:"wumingJian",name:"無名劍 · 巨型水墨斬",desc:"乾筆飛白＋濺墨雙斬",small:"輕：橫斬扁弧→上挑升弧→突刺直線，乾筆飛白、墨痕殘留；重：劈。命中墨痕，步法墨塵"},
 {grp:"劍",artId:"jiuhengJian",name:"九衡劍 · 血月當空",desc:"血月＋五層流血環＋血滴",small:"輕：疾刺→橫斬→上挑，血滴垂落、血霧殘影；重：沉劈。命中血噴"},
 {grp:"槍",artId:"wumingQiang",name:"無名槍 · 定海槍柱",desc:"定海神槍柱＋定身環",small:"輕：扎喉直線→旋槍環→低刺，紅纓流蘇；重：貫刺。命中穿刺星芒，踏地塵環"},
 {grp:"槍",artId:"jingshenQiang",name:"驚神槍 · 江流大浪",desc:"三層江浪＋滴水湧泉江流",small:"輕：扎→掃→挑，水紋雙線；重：沉劈。命中水花冠，步法濺水"},
 {grp:"槍",artId:"fengleiQiang",name:"風雷槍 · 雷龍撲擊",desc:"雷龍盤空＋落雷劈地",small:"輕：扎→掃→挑，電弧抖動分叉；重：砸地沉劈。命中電弧爬身，馬步重踏"},
 {grp:"槍",artId:"xuanfengQiang",name:"懸鋒槍 · 破陣千刺",desc:"千刺匯聚一點＋鋒銳星芒",small:"輕：扎→掃→崩，鋒芒星點；重：突進貫刺。命中碎光匯聚"},
 {grp:"槍",artId:"quyeQiang",name:"取月槍 · 月牙巨刃",desc:"滿月當空＋月牙橫掃",small:"輕：攔槍扁弧→回撥→扎槍，月華清輝；重：沉劈。命中月華切口，步法幾乎無塵（不動如山）"},
 {grp:"扇",artId:"zhibiShan",name:"執筆扇 · 青山松風",desc:"青山萬壑＋松樹＋風牆",small:"輕：扇揮→挑腕風刃→低掃，松葉脫落；重：旋扇。命中三道風切，步法葉旋"},
 {grp:"扇",artId:"yaodianShan",name:"藥典扇 · 回天露",desc:"巨露珠＋水人＋露雨",small:"輕：揮灑→低掃→挑腕，露珠滑落；重：收袖治療螺旋。命中藥霧露"},
 {grp:"扇",artId:"caoyeShan",name:"草野扇 · 燎原風場",desc:"風場漩渦＋草浪燎原",small:"輕：挑腕→揮扇→低掃，草葉飛散；重：旋扇。命中草屑燎尖"},
 {grp:"傘",artId:"sanJichu",name:"傘基礎 · 遮天蔽日",desc:"遮天巨傘蓋＋護盾穹頂",small:"輕：傘擊寬弧（傘骨隨掃張開）→袖劍刺→傘旋；重：旋傘。命中傘骨點刺"},
 {grp:"傘",artId:"chunseSan",name:"九重春色 · 花瓣暴風",desc:"巨傘蓋＋花瓣暴風柱",small:"輕：傘擊→高刺→旋掃，花瓣脫落飄、瓣跡殘影；重：旋傘。命中花瓣爆，步法踢瓣"},
 {grp:"傘",artId:"yinhunSan",name:"引魂傘 · 燈下歸人",desc:"魂燈浮空＋魂火歸傘",small:"輕：擲花拋弧→揮扇→低甩，魂火回流；重：旋傘。命中魂火被吸回身邊"},
 {grp:"傘",artId:"youchunSan",name:"遊春傘 · 幻影千重",desc:"幻影傘陣繞身換位",small:"輕：回斬→突刺→旋掃，三重幻影傘偏移；重：旋傘。命中三道偏移切口，幻影足跡"},
 {grp:"刀",artId:"sangouDao",name:"三垢刀 · 業火火柱",desc:"前方火柱群＋焦土裂紋",small:"輕：左斬→右回斬→交叉，火舌舔邊；重：胸前交叉點燃。命中火舌上竄，步法餘燼"},
 {grp:"刀",artId:"duanshuiDao",name:"斷水刀 · 酩酊一刀",desc:"瀑布被一刀斷開＋酒花",small:"輕：左斬→右回斬→交叉，酒花飛濺；重：旋斬。命中酒花漣漪，醉步雙塵"},
 {grp:"刀",artId:"jiehuDao",name:"嗟夫刀 · 戰意全開",desc:"戰盾牆＋戰旗＋吸附漩渦",small:"輕：橫掃→回劈→沉劈，戰塵崩濺、重墨殘留；重：沉劈。命中粗墨切口"},
 {grp:"刀",artId:"pozhenDao",name:"破陣刀 · 鐵衣千軍",desc:"鐵衣軍陣衝鋒＋震地裂紋",small:"輕：劈→橫掃→旋身，鐵片飛旋；重：沉劈。命中破甲碎片，步法重塵"},
 {grp:"刀",artId:"zhanxueDao",name:"斬雪刀 · 熱血滑鏟",desc:"雪原暴雪＋貼地熱痕",small:"輕：橫斬→突刺→回斬，霜晶沿刃；重：貼地滑鏟直線。命中霜花綻，步法雪霧"},
 {grp:"鏢",artId:"youchenBiao",name:"遊塵鏢 · 鼠群夜行",desc:"鼠群竄行＋仇殺令紅印",small:"輕：高弧甩→低弧掃→纏繞螺旋，繩身揚塵；重：重甩。命中鏢釘入＋繩線拉扯"},
 {grp:"鏢",artId:"xingyunBiao",name:"行雲鏢 · 失魂引爆",desc:"失魂印記＋響指衝擊波",small:"輕：弧甩→纏繞→低掃，紫光環珠沿繩滑；重：重甩。命中失魂印記蓋印收縮"},
 {grp:"鏢",artId:"suotianBiao",name:"索天鏢 · 天羅地網",desc:"繩網穹頂＋縛足環",small:"輕：低甩→高弧→纏拉，網格交織；重：重甩。命中網縛收緊，繩拖地塵線"},
 {grp:"拳",artId:"chuixiangQuan",name:"垂象拳 · 鷹隼天志",desc:"巨鷹俯衝＋鷹羽飄落",small:"輕：直拳直線→擺拳扁弧→勾拳升弧，羽片脫落；重：蓄力直拳。命中羽爆、末段爪痕"},
 {grp:"拳",artId:"xuanshenQuan",name:"懸身拳 · 醉臥山河",desc:"酒葫蘆傾瀉＋醉臥地環",small:"輕：直拳→擺拳→勾拳，軌跡醉晃、酒滴飛濺；重：醉旋。命中漩渦酒花，醉步雙塵"},
 {grp:"拳",artId:"taijiQuan",name:"太極拳 · 陰陽魚圖",desc:"原演出維持 · 陰陽魚軌跡＋地面環",small:"原演出維持：陰陽魚軌跡（輕重擊同）"}];
const SIGSHOW={open:false,artId:"fengleiQiang",tier:4,speed:1,timer:null,seq:-1,mode:"big"};
function sigShowStopSeq(){if(SIGSHOW.timer){clearTimeout(SIGSHOW.timer);
  SIGSHOW.timer=null;}SIGSHOW.seq=-1;
  const b=document.querySelector("#sigShowAllBtn");
  if(b)b.classList.remove("on");}
function sigShowStatus(txt){
  const el=document.querySelector("#sigShowStatus");
  if(el)el.innerHTML=txt;}
function sigShowSyncBtns(){
  document.querySelectorAll("[data-sig-art]").forEach(b=>
    b.classList.toggle("on",b.dataset.sigArt===SIGSHOW.artId));
  document.querySelectorAll("[data-sig-tier]").forEach(b=>
    b.classList.toggle("on",+b.dataset.sigTier===SIGSHOW.tier));
  document.querySelectorAll("[data-sig-speed]").forEach(b=>
    b.classList.toggle("on",+b.dataset.sigSpeed===SIGSHOW.speed));
  document.querySelectorAll("[data-sig-mode]").forEach(b=>
    b.classList.toggle("on",b.dataset.sigMode===SIGSHOW.mode));
  const panel=document.querySelector("#sigShowPanel");
  if(panel)panel.classList.toggle("small-mode",SIGSHOW.mode==="small");
  document.querySelectorAll("[data-sig-desc]").forEach(el=>{
    const it=SIG_SHOW.find(x=>x.artId===el.dataset.sigDesc);
    if(!it)return;
    if(SIGSHOW.mode==="air"){
      const nm=window.WUXIA_AIR&&WUXIA_AIR.names(it.artId);
      it.air=nm?("空輕「"+nm[0]+"」空重「"+nm[1]+"」空武「"+nm[2]+
        "」空特「"+nm[3]+"」"):"";
      el.textContent=it.air;
    }else el.textContent=SIGSHOW.mode==="small"?it.small:it.desc;});
  const sp=document.querySelector("#sigShowPanel");
  if(sp)sp.classList.toggle("small-mode",SIGSHOW.mode!=="big");
}
const SIG_ART_WEAPON={wumingJian:"jian",jiuhengJian:"jian",wumingQiang:"qiang",
 jingshenQiang:"qiang",fengleiQiang:"qiang",xuanfengQiang:"qiang",quyeQiang:"qiang",
 zhibiShan:"shan",yaodianShan:"shan",caoyeShan:"shan",sanJichu:"san",chunseSan:"san",
 yinhunSan:"san",youchunSan:"san",sangouDao:"shuangdao",duanshuiDao:"shuangdao",
 jiehuDao:"dao",pozhenDao:"dao",zhanxueDao:"dao",youchenBiao:"shengbiao",
 xingyunBiao:"shengbiao",suotianBiao:"shengbiao",chuixiangQuan:"shoujia",
 xuanshenQuan:"shoujia",taijiQuan:"shoujia"};
let sigShowSmallTimers=[];
function sigShowClearSmall(){sigShowSmallTimers.forEach(clearTimeout);sigShowSmallTimers=[];}
/* 輕重擊小招播放：輕擊三段→重擊逐段，含步法塵與命中反應（木樁身上） */
function sigShowPlaySmall(item){
  fxStamp("light",3); /* 展示小招：槽位蓋章，確保不觸發大場面附屬層 */
  const p=G.player,av=Object.assign({artId:item.artId},ART_VFX[item.artId]);
  const wid=SIG_ART_WEAPON[item.artId]||curWeapon().def.id;
  const wdef=(typeof WBY!=="undefined"&&WBY[wid])||curWeapon().def;
  const dummy=G.enemies&&G.enemies.find(e=>e.hp>0);
  const sg=p.faceSign,spec=SMALL_FX[item.artId];
  sigShowClearSmall();
  [["light",0],["light",1],["light",2],["heavy",2]].forEach(([kind,step],i)=>{
    sigShowSmallTimers.push(setTimeout(()=>{
      if(!SIGSHOW.open||!G)return;
      addFx({type:"swing",x:p.x,y:p.y,z:p.z,sign:sg,defId:wid,shape:"slash",
        c:av.c,c2:av.c2,w:weaponVfx(wdef).w||6,range:wdef.range||130,step,
        power:kind==="heavy"?.8:step*.25,kind,tier:kind==="heavy"?1:0,
        motif:av.motif,artId:item.artId,small:!!spec,seed:rand(0,100),
        max:kind==="heavy"?.48:.42});
      if(spec){
        smallStepFx(av,spec,p.x,p.y,sg,step,kind,kind==="heavy"?.8:0);
        const hx=dummy?dummy.x:p.x+sg*(wdef.range||130)*.72;
        const hy=dummy?dummy.y:p.y;
        sigShowSmallTimers.push(setTimeout(()=>{
          if(!G)return;
          addFx({type:"smallhit",hit:spec.hit,c:av.c,c2:av.c2,x:hx,y:hy,z:56,
            sign:sg,step,kind,crit:kind==="heavy",seed:rand(0,100),
            tx:p.x,ty:p.y,max:.42});
          spawnMat(hx,hy,av.mat,6,sg,1,av.mat==="ink"||av.mat==="dust"?null:av.c);
        },180/SIGSHOW.speed));
      }else spawnMat(p.x+sg*70,p.y,"ink",10,sg,1); /* 太極原演出 */
      sigShowStatus("播放中：<b>"+item.name.split(" · ")[0]+"</b> 輕重擊小招——"+
        (kind==="heavy"?"重擊":"輕擊第"+(step+1)+"段")+"<br>"+item.small+
        "<br>循環清單 ✓ 軌跡幾何 ✓ 刃緣材質 ✓ 武器殘影 ✓ 步法塵 "+
        "✓ 命中微衝擊（白芯/方向火花）✓ 軌跡餘韻停留；"+
        "刻意不做：直書印章/大環/主體意象（小招不帶大場面）");
    },i*640/SIGSHOW.speed));
  });
  return true;
}
function sigShowPlay(artId){
  if(!G)return false;
  if(artId)SIGSHOW.artId=artId;
  const item=SIG_SHOW.find(x=>x.artId===SIGSHOW.artId)||SIG_SHOW[0];
  const p=G.player;
  const dummy=G.enemies&&G.enemies.find(e=>e.hp>0);
  if(dummy){p.faceSign=dummy.x>=p.x?1:-1;p.face=p.faceSign>0?0:Math.PI;}
  if(G.fx)G.fx=G.fx.filter(f=>f.type!=="spectacle"); /* 重播不疊舊場面 */
  G._sigSlow=SIGSHOW.speed;
  if(SIGSHOW.mode==="air"){
    const ok3=!VFX_OFF&&typeof window.sigShowPlayAir==="function"&&
      window.sigShowPlayAir(item);
    sigShowSyncBtns();
    if(!ok3)sigShowStatus("特效目前為「關」，按 V 開啟後再播放。");
    return ok3;}
  if(SIGSHOW.mode==="small"){
    const ok2=!VFX_OFF&&sigShowPlaySmall(item);
    sigShowSyncBtns();
    if(!ok2)sigShowStatus("特效目前為「關」，按 V 開啟後再播放。");
    return ok2;}
  const av=Object.assign({artId:item.artId},ART_VFX[item.artId]);
  let ok;
  if(item.artId==="taijiQuan"){ /* 太極維持原演出：陰陽魚軌跡＋環，不加新場面 */
    ok=!VFX_OFF;
    if(ok){addFx({type:"swing",x:p.x,y:p.y,z:p.z,sign:p.faceSign,
        defId:curWeapon().def.id,shape:"slash",c:av.c,c2:av.c2,
        w:6+SIGSHOW.tier*1.6,range:140+SIGSHOW.tier*26,step:2,power:.9,
        kind:"martial",tier:SIGSHOW.tier,motif:"taiji",
        max:.55+SIGSHOW.tier*.09});
      groundRing(p.x,p.y,110+SIGSHOW.tier*34,av.c2,.7,4.5);
      airRing(p.x,p.y,p.z+62,66+SIGSHOW.tier*12,av.c,.55);
      spawnMat(p.x+p.faceSign*70,p.y,"ink",16,p.faceSign,1.1);
      spawnMat(p.x,p.y,"mist",10,p.faceSign,1,av.c);}
  }else{fxStamp(SIGSHOW.tier>=4?"ult":SIGSHOW.tier===3?"percept":
      SIGSHOW.tier===2?"derive":"martial",2);
    ok=sigFxMaybe(av,SIGSHOW.tier,.9,p.x,p.y,p.faceSign,"martial");}
  if(ok){if(item.artId!=="taijiQuan"){
      const sp=(G.fx||[]).find(f=>f.type==="spectacle");
      if(sp)sp.show=true; /* 展示間：直書招名＋印章＋階段字幕各分級顯示對照 */
    }else calliFx(item.name.split(" · ")[1]||item.name,av.c,40);
    ghostAt(p.x-p.faceSign*40,p.y,p.z,p.faceSign,curWeapon().def.id,av.c);}
  sigShowSyncBtns();
  const tierName=["","武學技","派生","感知","絕學"][SIGSHOW.tier];
  const speedName=SIGSHOW.speed===1?"正常速度":
    SIGSHOW.speed===.35?"慢動作 ×0.35":"極慢 ×0.15";
  const check=item.artId==="taijiQuan"?
    "循環清單：太極原演出維持（陰陽魚圖）——依指示不套新手法、不更動。":
    "循環清單 ✓ 蓄勢匯聚（"+av.mat+"材質）✓ 爆發衝擊（白芯/光楔/雙環）"+
    "✓ 主體形態（"+item.desc+"）✓ 餘韻飄移 ✓ 直書招名＋「"+
    (SIG_SEAL[item.artId]||"")+"」印章＋階段字幕"+
    "（實戰直書只絕學）✓ 小招四通道＋命中微衝擊（切小招模式對照）";
  sigShowStatus(ok?
    "播放中：<b>"+item.name+"</b>（"+tierName+"分級 · "+speedName+
    " · 特效強度 "+vfxLabel()+"，V 可切換"+
    (item.artId==="taijiQuan"?" · 原演出未更動":"")+"）<br>"+check:
    "特效目前為「關」，按 V 開啟後再播放。");
  return ok;
}
function sigShowPlayAll(){
  sigShowStopSeq();
  const btn=document.querySelector("#sigShowAllBtn");
  if(btn)btn.classList.add("on");
  const step=i=>{
    if(!SIGSHOW.open||i>=SIG_SHOW.length){sigShowStopSeq();
      if(i>=SIG_SHOW.length)sigShowStatus("25 套連播完畢——點任一套可單獨重播判斷。");
      return;}
    SIGSHOW.seq=i;sigShowPlay(SIG_SHOW[i].artId);
    const dur=SIGSHOW.mode==="air"?4*.72/SIGSHOW.speed+.5:
      SIGSHOW.mode==="small"?4*.64/SIGSHOW.speed+.5:([0,1.05,1.2,1.35,1.75][SIGSHOW.tier]||1.2)/SIGSHOW.speed;
    SIGSHOW.timer=setTimeout(()=>step(i+1),dur*1000+420);};
  step(0);
}
function sigShowBuildPanel(){
  if(document.querySelector("#sigShowPanel"))return;
  const style=document.createElement("style");style.id="sigShowStyle";
  style.textContent=
   "#sigShowPanel{position:absolute;z-index:15;right:12px;"+
   "top:calc(170px + env(safe-area-inset-top,0px));width:min(302px,88vw);"+
   "max-height:calc(100vh - 262px - var(--bottom-pad,0px));overflow-y:auto;"+
   "background:rgba(24,28,24,.93);border:1px solid rgba(232,207,150,.55);"+
   "border-radius:10px;color:var(--paper);padding:10px 12px;"+
   "backdrop-filter:blur(5px);display:none;font-size:13px;line-height:1.55}"+
   "body.sigshow-on #sigShowPanel{display:block}"+
   "#sigShowPanel.small-mode .sig-tier-row{display:none}"+
   "#sigShowPanel h4{margin:10px 0 5px;font-size:13.5px;color:#e8cf96;"+
   "letter-spacing:.08em;border-top:1px dashed rgba(232,207,150,.35);"+
   "padding-top:8px}"+
   "#sigShowPanel .sig-art{display:block;width:100%;text-align:left;margin:4px 0;padding:4px 10px}"+
   "#sigShowPanel .sig-art small{display:block;font-weight:400;"+
   "color:#b9ac8d;font-size:11.5px}"+
   "#sigShowPanel .sig-art.on small{color:#cfe8dc}"+
   "#sigShowStatus{color:#d8cba6;font-size:12.5px;min-height:2.4em;margin-top:6px}"+
   "#sigShowStatus b{color:#7fd8b8}"+
   "@media (pointer:coarse),(max-width:820px){"+
   "#sigShowPanel{left:8px;right:8px;width:auto;top:auto;"+
   "bottom:calc(124px + var(--bottom-pad,0px));max-height:44vh}}";
  document.head.appendChild(style);
  const panel=document.createElement("div");
  panel.id="sigShowPanel";
  panel.setAttribute("aria-label","特效展示間面板");
  panel.innerHTML=
   '<div class="lab-head"><span class="t">特效展示間</span><span class="sp"></span>'+
   '<button class="lab-btn" id="sigShowCloseBtn">收起</button>'+
   '<button class="lab-btn red" id="sigShowExitBtn">離場</button></div>'+
   '<div class="lab-note">25 套武學全收錄，招牌大場面與輕重擊小招分開播放判斷；'+
   '太極拳維持原陰陽魚演出。小招依招式動作設計（軌跡幾何/刃緣材質/武器殘影/'+
   '步法塵/命中反應），不是大場面縮小。</div>'+
   "<h4>循環清單（對照五份範例逐套檢視）</h4>"+
   '<div class="lab-note">已做（24 套，太極原演出不動）：'+
   "①分階段演出 蓄勢→爆發→餘韻 ②粒子匯聚（各武學材質形狀）"+
   "③主體形態具象（龍/月/傘/鷹/網…）④命中衝擊（大招白芯光楔雙環、"+
   "小招微衝擊）⑤直書招名＋印章＋階段字幕（實戰只絕學，展示間全分級）"+
   "⑥蓄力凝氣匯聚 ⑦小招軌跡餘韻停留。<br>"+
   "刻意不做：小招直書/大環/意象（不帶大場面）、全屏強閃（判讀優先）、"+
   "太極改版。點任一套播放，狀態列逐套列清單對照。</div>"+
   "<h4>播放內容</h4>"+
   '<div class="lab-row">'+
   '<button class="lab-btn" data-sig-mode="big">招牌大場面</button>'+
   '<button class="lab-btn" data-sig-mode="small">輕重擊小招（輕三段＋重擊）</button>' +
   '<button class="lab-btn" data-sig-mode="air">空中四招（輕/重/武/特）</button></div>'+
   "<h4>武學 25 套（點選即播放）</h4>"+
   SIG_SHOW.map((x,i)=>(i===0||SIG_SHOW[i-1].grp!==x.grp?
     '<h4>'+x.grp+"</h4>":"")+
     '<button class="lab-btn sig-art" data-sig-art="'+x.artId+'">'+
     x.name+'<small data-sig-desc="'+x.artId+'">'+x.desc+"</small></button>").join("")+
   '<div class="sig-tier-row"><h4>分級（場面大小）</h4>'+
   '<div class="lab-row">'+
   [[1,"武學技"],[2,"派生"],[3,"感知"],[4,"絕學"]].map(([v,n])=>
     '<button class="lab-btn" data-sig-tier="'+v+'">'+n+"</button>").join("")+
   "</div></div><h4>速度</h4>"+
   '<div class="lab-row">'+
   [[1,"正常"],[.35,"慢動作 ×0.35"],[.15,"極慢 ×0.15"]].map(([v,n])=>
     '<button class="lab-btn" data-sig-speed="'+v+'">'+n+"</button>").join("")+
   '</div><div class="lab-row">'+
   '<button class="lab-btn" id="sigShowReplayBtn">▶ 播放／重播</button>'+
   '<button class="lab-btn" id="sigShowAllBtn">連播全部 25 套</button>'+
   '<button class="lab-btn" id="sigShowStopBtn">停止</button></div>'+
   '<div id="sigShowStatus"></div>';
  document.body.appendChild(panel);
  panel.querySelectorAll("[data-sig-art]").forEach(b=>
    b.onclick=()=>{sigShowStopSeq();sigShowPlay(b.dataset.sigArt);});
  panel.querySelectorAll("[data-sig-mode]").forEach(b=>{
    b.onclick=()=>{sigShowStopSeq();sigShowClearSmall();SIGSHOW.mode=b.dataset.sigMode;
      sigShowSyncBtns();
      sigShowStatus(SIGSHOW.mode==="small"?
        "輕重擊小招模式：點一套武學，逐段播放輕擊三段＋重擊（含步法塵與命中反應）。":
        SIGSHOW.mode==="air"?
        "空中四招模式：點一套武學，逐招播放空中輕擊/重擊/武學/特殊（專屬幾何＋下墜風線，不重用地面招）。":
        "招牌大場面模式：點一套武學播放大場面。");};});
  panel.querySelectorAll("[data-sig-tier]").forEach(b=>
    b.onclick=()=>{SIGSHOW.tier=+b.dataset.sigTier;sigShowSyncBtns();
      sigShowStatus("分級改為「"+b.textContent+"」——按播放／重播看大小。");});
  panel.querySelectorAll("[data-sig-speed]").forEach(b=>
    b.onclick=()=>{SIGSHOW.speed=+b.dataset.sigSpeed;
      if(G)G._sigSlow=SIGSHOW.speed;sigShowSyncBtns();
      sigShowStatus("速度改為「"+b.textContent+"」（立即生效）。");});
  panel.querySelector("#sigShowReplayBtn").onclick=()=>{
    sigShowStopSeq();sigShowPlay();};
  panel.querySelector("#sigShowAllBtn").onclick=()=>sigShowPlayAll();
  panel.querySelector("#sigShowStopBtn").onclick=()=>{
    sigShowStopSeq();sigShowClearSmall();
    if(G&&G.fx)G.fx=G.fx.filter(f=>f.type!=="spectacle");
    sigShowStatus("已停止。");};
  panel.querySelector("#sigShowCloseBtn").onclick=()=>sigShowClose();
  panel.querySelector("#sigShowExitBtn").onclick=()=>{
    sigShowClose();
    if(window.WUXIA_LAB&&WUXIA_LAB.on())WUXIA_LAB.exit();
    else if(typeof labExit==="function")labExit();};
  sigShowSyncBtns();
}
function sigShowOpen(){
  /* 跨 script 進實驗室走 WUXIA_LAB.enter（labEnter 本身不在全域作用域） */
  if(window.WUXIA_LAB&&!WUXIA_LAB.on())WUXIA_LAB.enter();
  else if(typeof labEnter==="function")labEnter();
  if(!G)return false;
  sigShowBuildPanel();
  SIGSHOW.open=true;
  document.body.classList.add("sigshow-on");
  if(innerWidth<820){ /* 窄螢幕收起實驗室面板，展示間置底不互擠 */
    const lb=document.querySelector("#labBody");
    if(lb&&lb.style.display!=="none"){lb.style.display="none";
      const lc=document.querySelector("#labCollapseBtn");
      if(lc)lc.textContent="展開";}}
  sigShowSyncBtns();
  sigShowStatus("25 套全收錄——可切換招牌大場面／輕重擊小招，點一套播放；慢動作可調。");
  return true;
}
function sigShowClose(){
  SIGSHOW.open=false;sigShowStopSeq();sigShowClearSmall();
  document.body.classList.remove("sigshow-on");
  if(G)G._sigSlow=1;
}
function sigShowInject(){ /* 入口：選角 start-bar ＋ 實驗室面板 */
  const startBar=document.querySelector(".start-bar");
  if(startBar&&!document.querySelector("#sigShowStartBtn")){
    const b=document.createElement("button");
    b.type="button";b.className="btn";b.id="sigShowStartBtn";
    b.textContent="特效展示間";
    b.setAttribute("aria-label","進入特效展示間，逐一播放 25 套武學招牌技特效，可慢動作與重播");
    startBar.insertBefore(b,startBar.querySelector("#startBtn"));
    let guard=false;
    const go=ev=>{ev.preventDefault();
      if(guard)return;guard=true;
      setTimeout(()=>{guard=false;},800);
      sigShowOpen();};
    b.addEventListener("pointerdown",go);
    b.addEventListener("click",go);
  }
  const body=document.querySelector("#labBody");
  if(body&&!body.querySelector("#labSigShowBtn")){
    const row=document.createElement("div");
    row.className="lab-row";row.id="labSigShowRow";
    row.innerHTML='<button class="lab-btn" id="labSigShowBtn">'+
      "特效展示間（25 套大場面／輕重擊小招逐一播放）</button>";
    body.insertBefore(row,body.firstChild);
    row.querySelector("#labSigShowBtn").onclick=()=>sigShowOpen();
  }
}
setInterval(sigShowInject,700);
window.WUXIA_SIGSHOW={open:sigShowOpen,close:sigShowClose,play:sigShowPlay,
  playAll:sigShowPlayAll,SIG_SHOW,state:SIGSHOW};
function drawFxAir(vw,vh){
  if(!G.fx)return;
  G.fx.forEach(f=>{const age=1-f.t/f.max;
    if(f.type==="swing"){drawSwingFx(f,vw,vh);return;}
    if(f.type==="spectacle"){drawSpectacle(f,vw,vh,1);return;} /* 招牌場面前景亮邊 */
    if(f.type==="smallhit"){drawSmallHit(f,vw,vh);return;} /* 小招命中反應 */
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
    }else if(f.type==="hitburst"){ /* 命中爆點：放射火花線＋小環（武學色） */
      const y=gy-(f.z||56)*.92,nB=f.crit?10:6+(f.tier||0),len=(f.crit?34:20+(f.tier||0)*5)*(.4+age*.9);
      ctx.lineCap="round";
      for(let i=0;i<nB;i++){const a=(f.seed||0)+i*6.283/nB;
        ctx.globalAlpha=(1-age)*.92;ctx.strokeStyle=i%2?f.color2:f.color;
        ctx.lineWidth=f.crit?3:2.2;ctx.beginPath();
        ctx.moveTo(x+Math.cos(a)*len*.32,y+Math.sin(a)*len*.32);
        ctx.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);ctx.stroke();}
      ctx.globalAlpha=(1-age)*.7;ctx.strokeStyle=f.color;ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(x,y,len*.62,0,6.29);ctx.stroke();
      if((f.tier||0)>=2||f.crit){ /* 命中衝擊：白芯＋放射光楔＋延遲第二環 */
        ctx.globalAlpha=(1-age)*.8;ctx.fillStyle="#fffaf0";
        ctx.beginPath();ctx.arc(x,y,(f.crit?15:11)*(1-age)+3,0,6.29);ctx.fill();
        for(let i=0;i<9;i++){const a=(f.seed||0)+i*.698;
          const L2=len*(1.7+((i*37)%10)/14);
          ctx.globalAlpha=(1-age)*.42;ctx.fillStyle=i%3?f.color:"#fffaf0";
          ctx.beginPath();ctx.moveTo(x,y);
          ctx.lineTo(x+Math.cos(a-.05)*L2,y+Math.sin(a-.05)*L2);
          ctx.lineTo(x+Math.cos(a+.05)*L2,y+Math.sin(a+.05)*L2);
          ctx.closePath();ctx.fill();}
        const q=clamp((age-.3)/.7,0,1);
        if(q>0){ctx.globalAlpha=(1-q)*.6;ctx.strokeStyle=f.color2;
          ctx.lineWidth=2.6;ctx.beginPath();
          ctx.arc(x,y,len*(.5+q*1.15),0,6.29);ctx.stroke();}}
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
    if(f.type==="spectacle"&&(f.tier>=4||f.show)&&VFX_Q>=1){
      /* 直書招名＋印章＋階段字幕（範例手法）：爆發時字現、印章落下，
         餘韻中淡出。實戰只絕學；展示間各分級都顯示供對照。
         小招/派生/感知實戰不加，避免頻繁遮擋判讀。 */
      const item=(typeof SIG_SHOW!=="undefined")?
        SIG_SHOW.find(x=>x.artId===f.artId):null;
      const title=f.title||(item?item.name.split(" · ")[1]:null);
      const seal=SIG_SEAL[f.artId];
      const al=Math.min(clamp((age-.16)/.14,0,1),clamp((1-age)/.18,0,1));
      if(title&&al>0){
        const fs=Math.min(42,Math.max(26,vh*.062)),sg=f.sign||1;
        const tx=sg>0?Math.max(46,vw*.27):vw-Math.max(46,vw*.27); /* 避開展示間/實驗室面板 */
        const chars=[...title.replace(/[·・\s]/g,"")].slice(0,7);
        ctx.save();ctx.globalAlpha=al*.94;
        ctx.font=`700 ${fs}px 'Ma Shan Zheng','Noto Serif TC',serif`;
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.shadowColor=f.c||"#e8cf96";ctx.shadowBlur=13;
        chars.forEach((ch,i)=>{
          ctx.strokeStyle="rgba(18,20,18,.72)";ctx.lineWidth=4.5;
          const cy=vh*.15+i*fs*1.17+(1-al)*-12;
          ctx.strokeText(ch,tx,cy);
          ctx.fillStyle="#f2ead2";ctx.fillText(ch,tx,cy);});
        ctx.shadowBlur=0;
        if(seal){ /* 印章：爆發後落印，微彈＋微傾 */
          const sp=clamp((age-.3)/.12,0,1);
          if(sp>0){const pop=sp<.6?.6+sp*1.05:1.23-(sp-.6)*.58;
            const sy=vh*.15+chars.length*fs*1.17+fs*.62;
            ctx.save();ctx.translate(tx,sy);ctx.rotate(-.055);
            ctx.scale(pop,pop);ctx.globalAlpha=al*.96;
            ctx.fillStyle="#b3261e";
            const hs=fs*.46;ctx.fillRect(-hs,-hs,hs*2,hs*2);
            ctx.fillStyle="#f3e3d8";
            ctx.font=`700 ${fs*.62}px 'Noto Serif TC',serif`;
            ctx.fillText(seal,0,2);ctx.restore();}}
        ctx.restore();ctx.textBaseline="alphabetic";
      }
      /* 階段字幕：蓄勢→爆發→餘韻 */
      const cap=age<.16?"蓄　勢":age<.5?"爆　發":"餘　韻";
      ctx.save();ctx.globalAlpha=.9*Math.min(1,age/.05)*clamp((1-age)/.12,0,1);
      ctx.font=`${Math.min(20,Math.max(15,vh*.028))}px 'Noto Serif TC',serif`;
      ctx.textAlign="center";
      ctx.fillStyle="rgba(22,26,22,.55)";
      ctx.beginPath();ctx.ellipse(vw/2,vh*.845-7,58,17,0,0,6.29);ctx.fill();
      ctx.fillStyle="#f0e6cc";
      ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=6;
      ctx.fillText(cap,vw/2,vh*.845);ctx.restore();
    }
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
window.WUXIA_VFX={ART_VFX,artVfxFor,fxTierOf,cycleVfx,vfxLabel,SIG_FX,sigFxMaybe,drawSpectacle,drawSigStage,sigMatShape,SIG_SEAL,
  SMALL_FX,smallGeoOf,smallTrailPaths,drawSmallTrail,smallStepFx,drawSmallHit,
  get off(){return VFX_OFF;},get q(){return VFX_Q;}};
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
    range,empowered:o.fxEmpowered,geo:o.fxGeo||null,air:!!o.fxAir,
    tier:o.fxTier!=null?o.fxTier:undefined});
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
    if(e.z>p.z+(o.zUp||135)||p.z>e.z+(o.zReach||165))return; /* 高度判定：地面招打不到高空；空中招以 zReach 決定能打多下方 */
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
  fxStamp(G.perceptWindow>0?"percept":"derive");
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
  const _slot=fxSlotOf({}),_tier=fxTierOf({});
  /* 範圍大層只跟武學技/派生/感知/絕學；小招 AoE（落地/末段掃腿等）不帶大場面 */
  if(fxIsBigSlot(_slot)&&_tier>=1&&!VFX_OFF){const av=artVfxFor(curWeapon().def);
    const c=av?av.c:"#e8cf96",c2=av?av.c2:"#c9a24a";
    groundRing(x,y,r,c,.55,4);
    if(_tier>=3)airRing(x,y,60,r*.72,c2,.5);
    spawnMat(x,y,av?av.mat:"spark",8+_tier*4,1,1.1,av?c:null);
    if(_tier>=4)flashFx(c);
    sigFxMaybe(av,_tier,.6,x,y,aimSign(),"aoe");}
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
    if(moved>130)speedFx((ox+p.x)/2,(oy+p.y)/2,p.faceSign,10,
      (artVfxFor(curWeapon().def)||{}).c||G.sect.trim);}
  const _av=artVfxFor(curWeapon().def);
  burst(ox,oy,_av?_av.c2:G.sect.trim,8,140);burst(p.x,p.y,_av?_av.c:G.sect.trim,8,140);
  return{x:ox,y:oy};
}
function dashPlayer(angle,distPx,invuln){
  return dashBelt(signOf(Math.cos(angle))*distPx,0,invuln);
}
function spawnProj(o){
  const pr=Object.assign({r:7,t:0,life:1.6,friendly:true,pierce:false,hitSet:new Set(),z:46,vz:0},o);
  pr.y=beltY(pr.y);
  if(pr.friendly&&!pr.fxC){ /* 玩家投射帶武學色系/材質拖尾（劍氣水墨、飛花花瓣、扇風刃…） */
    const av=artVfxFor(curWeapon().def);
    if(av){pr.fxC=av.c;pr.fxC2=av.c2;pr.fxMat=av.mat;pr.fxMotif=av.motif;}
    const mc=o.maCtx||G.maCtx;
    pr.fxTier=mc&&mc.ult?4:mc&&(mc.perception||mc.percept||mc.counter)?3
      :mc&&mc.derive?2:fxIsBigSlot(fxSlotOf({}))?1:0; /* 小招投射不帶大招拖尾分級 */}
  G.projs.push(pr);return pr;
}
