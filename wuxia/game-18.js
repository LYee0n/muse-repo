/* ================= 人體骨架＋紙娃娃（完整切換） =================
   玩家全門派（五組皮膚）、全武器（十八般＋扇/傘/繩鏢/手甲/雙刀掛件）、
   全武學（依武器文法動作庫＋武學標誌姿勢）皆用骨架；易武/換武器/換武學
   不退回切圖。敵人/Boss 同骨架換鏽紅皮膚與體型。Y 鍵僅作除錯對照，
   預設骨架。判定/取消窗/搓招/特效不變，骨架只換表現層，動作與
   combo act（命中/取消標記來源）同源。 */
(function(){
"use strict";
window.SKEL={on:true,fps:0,mode:"skeleton",skinMode:"vector"};
const D2R=Math.PI/180;
/* ---- 紙娃娃皮膚：門派定裝（華山藍白/狂刀赭紅/少林灰黃/唐門深紫/丐幫補丁土色） ---- */
function skin(o){return Object.assign({
  head:{skin:"#e8c39a",hair:"#26221e"},
  torso:{main:"#e9edf2",mainFar:"#b9c4d2",trim:"#3f6ea5",inner:"#d7e2ee"},
  skirt:{main:"#dfe7f0",trim:"#3f6ea5"},
  sleeve:{main:"#e9edf2",mainFar:"#aebdd0",trim:"#3f6ea5"},
  hand:{skin:"#e8c39a"},
  pants:{main:"#44546b",mainFar:"#334154"},
  boots:{main:"#2e2a26"},
  belt:{main:"#3f6ea5",buckle:"#a87c2f"},
  cape:{main:"#5d7ea6"},
  headwear:{pin:"#2e5e52",ribbon:"#b3392b"},
  bulk:1,skirtLen:42,sleeveW:11.5,hair:"bun",capeOn:true},o);}
const SKEL_SKINS={
  sword:skin({skirtLen:62,bulk:.96}), /* 華山藍白定裝：長袍近腳踝（對照美術圖） */
  blade:skin({head:{skin:"#d9a878",hair:"#1c1713"},
    torso:{main:"#6e2a22",mainFar:"#4e1e18",trim:"#c94a38",inner:"#3a2a24"},
    skirt:{main:"#4a2c22",trim:"#8c2a20"},
    sleeve:{main:"#5e2a24",mainFar:"#40201c",trim:"#c94a38"},
    hand:{skin:"#d9a878"},pants:{main:"#33302c",mainFar:"#262420"},
    boots:{main:"#241d18"},belt:{main:"#2e2118",buckle:"#c9a24a"},
    cape:{main:"#3d1f1a"},headwear:{pin:"#c94a38",ribbon:"#8c2a20"},
    bulk:1.13,skirtLen:41,sleeveW:9,hair:"band"}),
  staff:skin({head:{skin:"#dcb088",hair:"#3a342c"},
    torso:{main:"#9a7f4a",mainFar:"#75603a",trim:"#5e4a2a",inner:"#cbb98a"},
    skirt:{main:"#6e5a38",trim:"#a87c2f"},
    sleeve:{main:"#8a6f42",mainFar:"#66522f",trim:"#a87c2f"},
    hand:{skin:"#dcb088"},pants:{main:"#5c5040",mainFar:"#463c30"},
    boots:{main:"#3a3226"},belt:{main:"#4a3a26",buckle:"#a87c2f"},
    cape:{main:"#6e5a38"},headwear:{pin:"#a87c2f",ribbon:"#8c2a20"},
    bulk:1.07,skirtLen:45,sleeveW:10,hair:"shaved",capeOn:false,beads:true}),
  tang:skin({head:{skin:"#e3bda0",hair:"#1e1c30"},
    torso:{main:"#3d3a5e",mainFar:"#2c2a46",trim:"#7a6ea8",inner:"#26243e"},
    skirt:{main:"#2e2c4a",trim:"#7a6ea8"},
    sleeve:{main:"#36345a",mainFar:"#282644",trim:"#7a6ea8"},
    hand:{skin:"#e3bda0"},pants:{main:"#26243a",mainFar:"#1c1a2c"},
    boots:{main:"#1c1a26"},belt:{main:"#241f3d",buckle:"#9a8ae0"},
    cape:{main:"#241f3d"},headwear:{pin:"#9a8ae0",ribbon:"#4a4468"},
    bulk:.92,skirtLen:49,sleeveW:9.5,hair:"hood",pouch:true}),
  fist:skin({head:{skin:"#d9a878",hair:"#2c2620"},
    torso:{main:"#6b6a4a",mainFar:"#4e4d36",trim:"#8a7a4a",inner:"#57543e"},
    skirt:{main:"#5a563e",trim:"#8a7a4a"},
    sleeve:{main:"#625f44",mainFar:"#47452f",trim:"#8a7a4a"},
    hand:{skin:"#d9a878"},pants:{main:"#4a4636",mainFar:"#38352a"},
    boots:{main:"#33291e"},belt:{main:"#4a3a26",buckle:"#8a7a4a"},
    cape:{main:"#4e4a38"},headwear:{pin:"#8a7a4a",ribbon:"#6b5636"},
    bulk:.98,skirtLen:43,sleeveW:10,hair:"messy",capeOn:false,patch:true,gourd:true}),
};
/* 敵人鏽紅皮膚（同骨架，體型/頭飾區分兵種，Boss 放大＋披風冠飾） */
function enemySkin(main,far,trim,o){
  return skin(Object.assign({
    head:{skin:"#d8a878",hair:"#241a14"},
    torso:{main,mainFar:far,trim,inner:far},
    skirt:{main:far,trim},
    sleeve:{main,mainFar:far,trim},
    hand:{skin:"#d8a878"},pants:{main:"#3d322a",mainFar:"#2e2620"},
    boots:{main:"#241c16"},belt:{main:"#33241c",buckle:"#8a6a3a"},
    cape:{main:"#4a241c"},headwear:{pin:"#7a3b2e",ribbon:"#7a3b2e"},
    bulk:1.0,skirtLen:43,sleeveW:10,hair:"band"},o||{}));}
const SKEL_ENEMY_SKINS={
  bandit:enemySkin("#6e4630","#4e3222","#7a3b2e",{hair:"hat"}),
  spearman:enemySkin("#5e4a34","#423324","#7a3b2e",{hair:"band"}),
  assassin:enemySkin("#3a3f52","#282c3a","#7a3b2e",{hair:"hood",bulk:.90,skirtLen:48}),
  archer:enemySkin("#47503c","#333a2c","#7a3b2e",{hair:"hat",bulk:.93,skirtLen:44}),
  monk:enemySkin("#6b5636","#4e3f28","#8c2a20",{hair:"shaved",bulk:1.24,skirtLen:39,beads:true}),
  cultist:enemySkin("#2e4a42","#20362f","#7a3b2e",{hair:"hood"}),
  boss:enemySkin("#5e1f1a","#421512","#c94a38",{hair:"crown",bulk:1.20,skirtLen:52,capeOn:true}),
};
/* ---- 紙娃娃外觀：可選定裝款＋分項自訂（髮型/髮色/袍色/配飾/披風/袍長/袖型）
   按門派分別保存（localStorage，失敗退回記憶體）；「門派定裝」恆保留為預設款，
   未自訂的門派維持原定裝。外觀只換皮膚參數，骨架/動作/判定不變。 ---- */
const AP_ROBES={
  qingshan:{name:"青衫",main:"#5e7f74",mainFar:"#47635a",trim:"#2e4a42",inner:"#d8e2d4",
    skirt:"#527468",pants:"#3c4a44",pantsFar:"#2e3a35",belt:"#2e4a42",buckle:"#c9a24a",
    cape:"#3d5c52",ribbon:"#b3392b"},
  yuebai:{name:"月白",main:"#eef0ea",mainFar:"#c9cec4",trim:"#8a97a8",inner:"#dfe5ea",
    skirt:"#e2e6de",pants:"#5a6570",pantsFar:"#46505a",belt:"#7d8a99",buckle:"#a87c2f",
    cape:"#aeb9c4",ribbon:"#b3392b"},
  xuanhei:{name:"玄黑",main:"#33363d",mainFar:"#23262c",trim:"#8c2a20",inner:"#1d1f24",
    skirt:"#2a2d34",pants:"#1f2126",pantsFar:"#16181c",belt:"#17181c",buckle:"#c9a24a",
    cape:"#1c1e23",ribbon:"#8c2a20"},
  feihong:{name:"緋紅",main:"#a83a32",mainFar:"#7e2a24",trim:"#e0b95c",inner:"#5e201c",
    skirt:"#8c322b",pants:"#40302c",pantsFar:"#2f2320",belt:"#4a201c",buckle:"#e0b95c",
    cape:"#6e2620",ribbon:"#e0b95c"},
  ziyi:{name:"紫衣",main:"#5a4a7d",mainFar:"#443863",trim:"#c9a24a",inner:"#342a4e",
    skirt:"#4c3f6b",pants:"#322a44",pantsFar:"#251f34",belt:"#2c2440",buckle:"#c9a24a",
    cape:"#3a3054",ribbon:"#c9a24a"},
  cangsong:{name:"蒼松",main:"#4a6b4f",mainFar:"#38523d",trim:"#c9b458",inner:"#d6dec8",
    skirt:"#405f45",pants:"#33402f",pantsFar:"#26301f",belt:"#2e4028",buckle:"#a87c2f",
    cape:"#2f4a34",ribbon:"#8c2a20"},
  ejin:{name:"金縷",main:"#d9b45c",mainFar:"#b8933f",trim:"#8c5a20",inner:"#f0dfae",
    skirt:"#c9a44a",pants:"#6b5636",pantsFar:"#52402a",belt:"#7a4a1e",buckle:"#f0dfae",
    cape:"#a87c2f",ribbon:"#8c2a20"},
  oufen:{name:"藕粉",main:"#d8a7b0",mainFar:"#b98590",trim:"#8c4a5e",inner:"#f2dde0",
    skirt:"#c996a1",pants:"#6b4a52",pantsFar:"#52383f",belt:"#7a4252",buckle:"#e8cf96",
    cape:"#a87482",ribbon:"#8c4a5e"},
  lanyin:{name:"藍靛",main:"#3f5e8c",mainFar:"#2f4769",trim:"#d8c98a",inner:"#26364e",
    skirt:"#37537d",pants:"#2a3444",pantsFar:"#1f2733",belt:"#22304a",buckle:"#d8c98a",
    cape:"#2c4062",ribbon:"#b3392b"},
};
const AP_HAIRS={bun:"高髻玉簪",band:"束髮帶",pony:"高馬尾",loose:"披髮",twin:"雙髻",
  hat:"斗笠",hood:"兜帽面罩",messy:"亂髮",shaved:"剃度"};
const AP_HAIRCOLS={black:["墨黑","#26221e"],brown:["深棕","#4a3423"],
  silver:["銀白","#cfd4d8"],indigo:["靛藍","#2c3a5e"],red:["緋紅","#7a2e24"],
  grey:["花白","#8a8d90"]};
const AP_ACCS={none:"無配飾",beads:"佛珠",gourd:"酒葫蘆",pouch:"錦囊",
  patch:"補丁",jade:"玉佩",tassel:"紅流蘇",fan:"腰插摺扇"};
const AP_PRESETS=[
  {id:"sect",name:"門派定裝",desc:"本門原裝",sel:{}},
  {id:"qingke",name:"青衫客",desc:"高馬尾 · 玉佩 · 短披",
    sel:{hair:"pony",robe:"qingshan",acc:"jade",cape:"short",robeLen:"long",sleeve:"narrow"}},
  {id:"yuexia",name:"月下白衣",desc:"披髮銀絲 · 長披廣袖",
    sel:{hair:"loose",hairCol:"silver",robe:"yuebai",acc:"tassel",cape:"long",robeLen:"long",sleeve:"wide"}},
  {id:"yexing",name:"玄衣夜行",desc:"兜帽 · 錦囊 · 長披",
    sel:{hair:"hood",robe:"xuanhei",acc:"pouch",cape:"long",robeLen:"mid",sleeve:"narrow"}},
  {id:"feiyi",name:"緋衣行者",desc:"雙髻 · 流蘇 · 短披",
    sel:{hair:"twin",hairCol:"red",robe:"feihong",acc:"tassel",cape:"short",robeLen:"mid"}},
  {id:"ziyin",name:"紫衣隱士",desc:"高髻 · 葫蘆 · 無披",
    sel:{hair:"bun",hairCol:"indigo",robe:"ziyi",acc:"gourd",cape:"none",robeLen:"long",sleeve:"wide"}},
  {id:"songdao",name:"蒼松道人",desc:"花白高髻 · 佛珠",
    sel:{hair:"bun",hairCol:"grey",robe:"cangsong",acc:"beads",cape:"none",robeLen:"long"}},
  {id:"jinlv",name:"金縷貴客",desc:"束髮帶 · 玉佩 · 長披",
    sel:{hair:"band",robe:"ejin",acc:"jade",cape:"long",robeLen:"mid"}},
  {id:"oufen",name:"藕粉俠影",desc:"雙髻 · 廣袖長袍",
    sel:{hair:"twin",robe:"oufen",acc:"tassel",cape:"short",robeLen:"long",sleeve:"wide"}},
  {id:"douli",name:"斗笠遊俠",desc:"斗笠 · 葫蘆 · 長披",
    sel:{hair:"hat",robe:"lanyin",acc:"gourd",cape:"long",robeLen:"mid"}},
];
const AP_KEY="wuxia-appear-v1";
let AP_STORE=null;
function apLoad(){
  if(AP_STORE)return AP_STORE;
  try{AP_STORE=JSON.parse(localStorage.getItem(AP_KEY)||"{}")||{};}
  catch(_){AP_STORE={};}
  return AP_STORE;
}
function apSave(){try{localStorage.setItem(AP_KEY,JSON.stringify(AP_STORE));}catch(_){}}
function apSelOf(sectId){return Object.assign({},apLoad()[sectId]||{});}
function apSetSel(sectId,sel){
  apLoad()[sectId]=sel;apSave();AP_CACHE={};
}
let AP_CACHE={};
function appearSkin(sectId,selOverride){
  const sel=selOverride||apSelOf(sectId);
  const key=sectId+"|"+JSON.stringify(sel);
  if(AP_CACHE[key])return AP_CACHE[key];
  const base=SKEL_SKINS[sectId]||SKEL_SKINS.sword;
  const sk=JSON.parse(JSON.stringify(base));
  const pal=sel.robe&&AP_ROBES[sel.robe];
  if(pal){
    sk.torso={main:pal.main,mainFar:pal.mainFar,trim:pal.trim,inner:pal.inner};
    sk.skirt={main:pal.skirt,trim:pal.trim};
    sk.sleeve={main:pal.main,mainFar:pal.mainFar,trim:pal.trim};
    sk.pants={main:pal.pants,mainFar:pal.pantsFar};
    sk.belt={main:pal.belt,buckle:pal.buckle};
    sk.cape={main:pal.cape};
    sk.headwear={pin:pal.trim,ribbon:pal.ribbon||pal.trim};
  }
  if(sel.hair&&AP_HAIRS[sel.hair])sk.hair=sel.hair;
  if(sel.hairCol&&AP_HAIRCOLS[sel.hairCol])sk.head.hair=AP_HAIRCOLS[sel.hairCol][1];
  if(sel.acc&&AP_ACCS[sel.acc]){
    sk.beads=sk.gourd=sk.pouch=sk.patch=false;sk.acc=null;
    if(sel.acc==="beads")sk.beads=true;
    else if(sel.acc==="gourd")sk.gourd=true;
    else if(sel.acc==="pouch")sk.pouch=true;
    else if(sel.acc==="patch")sk.patch=true;
    else if(sel.acc!=="none")sk.acc=sel.acc; /* jade/tassel/fan */
  }
  if(sel.cape==="none")sk.capeOn=false;
  else if(sel.cape==="short"){sk.capeOn=true;sk.capeLen=.62;}
  else if(sel.cape==="long"){sk.capeOn=true;sk.capeLen=1.22;}
  if(sel.robeLen==="short")sk.skirtLen=34;
  else if(sel.robeLen==="mid")sk.skirtLen=46;
  else if(sel.robeLen==="long")sk.skirtLen=62;
  if(sel.sleeve==="narrow")sk.sleeveW=8.5;
  else if(sel.sleeve==="wide")sk.sleeveW=14.5;
  AP_CACHE[key]=sk;
  return sk;
}
/* ---- 外觀面板：定裝款＋分項自訂，左側即時預覽（待機→輕擊三段踏步→走回） ---- */
let apSect="sword",apRaf=0,apState=null,apT=0,apLast=0;
function apChip(group,val,label,sel,dot){
  const on=(sel[group]||"default")===val;
  return `<button type="button" class="ap-chip${on?" sel":""}" data-ap-group="${group}"
    data-ap-val="${val}" aria-pressed="${on}">${dot?`<i style="background:${dot}"></i>`:""}${label}</button>`;
}
function apGroupHtml(title,group,opts,sel){
  return `<div class="ap-group"><h5>${title}</h5><div class="ap-chips">`+
    apChip(group,"default","門派預設",sel)+
    opts.map(o=>apChip(group,o[0],o[1],sel,o[2])).join("")+"</div></div>";
}
function openAppear(sectId){
  apSect=sectId||(G?G.sect.id:SECTS[selectedSect].id);
  if(G)G.paused=true;
  const sel=apSelOf(apSect);
  const presetId=sel.preset||"sect";
  const sectTabs=SECTS.map(s=>
    `<button type="button" class="ap-chip${s.id===apSect?" sel":""}" data-ap-sect="${s.id}"
      aria-pressed="${s.id===apSect}"><i style="background:${s.color}"></i>${s.name}</button>`).join("");
  const presets=AP_PRESETS.map(pr=>{
    const pal=pr.sel.robe?AP_ROBES[pr.sel.robe]:null;
    const base=SKEL_SKINS[apSect];
    const c1=pal?pal.main:base.torso.main,c2=pal?pal.trim:base.torso.trim,
      c3=pal?pal.cape:base.cape.main;
    return `<button type="button" class="ap-preset${presetId===pr.id?" sel":""}"
      data-ap-preset="${pr.id}" aria-pressed="${presetId===pr.id}">
      <span class="ap-dots"><i style="background:${c1}"></i><i style="background:${c2}"></i><i style="background:${c3}"></i></span>
      <b>${pr.name}</b><small>${pr.desc}</small></button>`;
  }).join("");
  openModal(modalHead("紙娃娃 · 外觀",
    "定裝款一鍵換裝，或逐項自訂髮型／袍色／配飾／披風；按門派分別保存，門派定裝恆可回復。")+
  `<div class="ap-wrap">
    <div class="ap-left">
      <canvas id="apCanvas" width="640" height="680" aria-label="外觀預覽"></canvas>
      <div class="ap-cap">預覽：待機 → 輕擊三段踏步（墊步→弓步→箭步）→ 走回</div>
      <div class="ap-chips ap-sects">${sectTabs}</div>
    </div>
    <div class="ap-right">
      <div class="ap-group"><h5>可選定裝</h5><div class="ap-presets">${presets}</div></div>
      ${apGroupHtml("髮型","hair",Object.keys(AP_HAIRS).map(k=>[k,AP_HAIRS[k]]),sel)}
      ${apGroupHtml("髮色","hairCol",Object.keys(AP_HAIRCOLS).map(k=>[k,AP_HAIRCOLS[k][0],AP_HAIRCOLS[k][1]]),sel)}
      ${apGroupHtml("袍色","robe",Object.keys(AP_ROBES).map(k=>[k,AP_ROBES[k].name,AP_ROBES[k].main]),sel)}
      ${apGroupHtml("配飾","acc",Object.keys(AP_ACCS).map(k=>[k,AP_ACCS[k]]),sel)}
      ${apGroupHtml("披風","cape",[["none","無披風"],["short","短披"],["long","長披"]],sel)}
      ${apGroupHtml("袍長","robeLen",[["short","短打"],["mid","及膝"],["long","長袍"]],sel)}
      ${apGroupHtml("袖型","sleeve",[["narrow","窄袖"],["wide","廣袖"]],sel)}
      <div class="shop-row"><button type="button" class="small-btn" id="apReset">回復門派定裝</button>
      <span class="ap-note">${G&&apSect!==G.sect.id?"此門派外觀將於以該門派入江湖時生效。":"換裝即時生效並已保存。"}</span></div>
    </div>
  </div>`);
  const box=$("#modalBox");
  box.querySelectorAll("[data-ap-sect]").forEach(b=>b.onclick=()=>openAppear(b.dataset.apSect));
  box.querySelectorAll("[data-ap-preset]").forEach(b=>b.onclick=()=>{
    const pr=AP_PRESETS.find(x=>x.id===b.dataset.apPreset);
    apSetSel(apSect,Object.assign({},pr.sel,{preset:pr.id}));
    openAppear(apSect);
  });
  box.querySelectorAll("[data-ap-group]").forEach(b=>b.onclick=()=>{
    const s2=apSelOf(apSect);
    if(b.dataset.apVal==="default")delete s2[b.dataset.apGroup];
    else s2[b.dataset.apGroup]=b.dataset.apVal;
    s2.preset="custom";
    apSetSel(apSect,s2);
    openAppear(apSect);
  });
  const rst=box.querySelector("#apReset");
  if(rst)rst.onclick=()=>{apSetSel(apSect,{});openAppear(apSect);};
  apStartPreview();
}
function apStartPreview(){
  cancelAnimationFrame(apRaf);
  if(!apState)apState=skelMakeState();
  apState.lastT=apT;
  apLast=performance.now();
  const frame=now=>{
    const cv2=document.querySelector("#apCanvas");
    if(!cv2||!$("#modalWrap").classList.contains("open"))return;
    const dt=Math.min(.05,(now-apLast)/1000);apLast=now;apT+=dt;
    apDrawPreview(cv2);
    apRaf=requestAnimationFrame(frame);
  };
  apRaf=requestAnimationFrame(frame);
}
function apDrawPreview(cv2){
  const c2=cv2.getContext("2d");
  const W=320,H=340,cyc=apT%3.6;
  c2.setTransform(2,0,0,2,0,0);
  const bg=c2.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,"#e9e2cc");bg.addColorStop(.62,"#d8d2b4");bg.addColorStop(1,"#b9b28e");
  c2.fillStyle=bg;c2.fillRect(0,0,W,H);
  c2.fillStyle="rgba(90,104,84,.35)"; /* 遠山 */
  c2.beginPath();c2.moveTo(0,238);
  c2.quadraticCurveTo(70,168,150,224);c2.quadraticCurveTo(225,150,320,222);
  c2.lineTo(320,340);c2.lineTo(0,340);c2.closePath();c2.fill();
  c2.strokeStyle="rgba(62,84,58,.55)";c2.lineWidth=5;c2.lineCap="round";
  [26,44,292].forEach((bx,i)=>{ /* 竹 */
    c2.beginPath();c2.moveTo(bx,340);c2.quadraticCurveTo(bx+(i-1)*7,190,bx+(i-1)*13,36);c2.stroke();
    c2.lineWidth=2.4;
    for(let j=0;j<4;j++){const ly=70+j*44;
      c2.beginPath();c2.moveTo(bx+(i-1)*10,ly);
      c2.quadraticCurveTo(bx+22,ly-12,bx+38,ly+4);c2.stroke();}
    c2.lineWidth=5;
  });
  c2.fillStyle="rgba(70,76,58,.30)";
  c2.beginPath();c2.ellipse(160,306,128,17,0,0,6.29);c2.fill();
  let animId="idle",animT=cyc,x=128,sign=1;
  const seg=(t0,t1)=>clamp((cyc-t0)/(t1-t0),0,1);
  if(cyc<1.0){animId="idle";animT=cyc;}
  else if(cyc<1.34){animId="light1";animT=cyc-1.0;x=128+13*seg(1.0,1.34);}
  else if(cyc<1.68){animId="light2";animT=cyc-1.34;x=141+16*seg(1.34,1.68);}
  else if(cyc<2.10){animId="light3";animT=cyc-1.68;x=157+20*seg(1.68,2.10);}
  else if(cyc<2.5){animId="idle";animT=cyc;x=177;}
  else{animId="walk";animT=cyc;sign=-1;x=177-49*seg(2.5,3.6);}
  const def=WBY[SECT_DUAL[apSect][0]];
  const mainCtx=ctx,mainG=G;
  ctx=c2;G={time:apT};
  try{
    drawSkeletalActor({state:apState,skin:appearSkin(apSect),def,artId:null,
      parts:false,x,gy:302,sc:1.5,sign,z:0,vx:animId==="walk"?-90:0,vy:0,
      animId,animT,alpha:1,trail:false,swinging:animId.indexOf("light")===0});
  }finally{ctx=mainCtx;G=mainG;}
}
(function(){
  const st=document.createElement("style");
  st.textContent=
  ".ap-wrap{display:flex;gap:18px;align-items:flex-start}"+
  ".ap-left{flex:0 0 320px;max-width:100%}"+
  "#apCanvas{width:320px;max-width:100%;height:auto;border:2px solid rgba(32,36,31,.5);border-radius:8px;display:block}"+
  ".ap-cap{font-size:12.5px;color:var(--ink2);margin:7px 2px 9px;line-height:1.5}"+
  ".ap-right{flex:1;min-width:0}"+
  ".ap-group{margin:0 0 13px}.ap-group h5{margin:0 0 7px;font-size:15px;letter-spacing:.14em}"+
  ".ap-chips{display:flex;flex-wrap:wrap;gap:6px}"+
  ".ap-chip{display:inline-flex;align-items:center;gap:6px;border:1.5px solid rgba(32,36,31,.45);"+
  "background:#fbf4df;border-radius:999px;padding:6px 12px;font-size:13.5px;font-weight:700;cursor:pointer;min-height:34px}"+
  ".ap-chip i{width:13px;height:13px;border-radius:50%;border:1px solid rgba(32,36,31,.5);display:inline-block}"+
  ".ap-chip.sel{background:var(--red);border-color:var(--red-d);color:#f9efdb}"+
  ".ap-presets{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:8px}"+
  ".ap-preset{text-align:left;border:1.5px solid rgba(32,36,31,.45);background:#fbf4df;border-radius:8px;"+
  "padding:9px 11px;cursor:pointer;display:flex;flex-direction:column;gap:3px;min-height:64px}"+
  ".ap-preset b{font-size:15px}.ap-preset small{color:var(--ink2);font-size:12px;line-height:1.45}"+
  ".ap-preset.sel{border-color:var(--red-d);background:#f6e3c8;box-shadow:inset 0 0 0 1.5px var(--red-d)}"+
  ".ap-dots{display:flex;gap:4px}.ap-dots i{width:15px;height:15px;border-radius:50%;border:1px solid rgba(32,36,31,.5)}"+
  ".ap-note{font-size:13px;color:var(--ink2);margin-left:10px}"+
  "@media (max-width:760px){.ap-wrap{flex-direction:column}.ap-left{flex:none;margin:0 auto}}";
  document.head.appendChild(st);
  const b1=document.querySelector("#appearBtn");
  if(b1)b1.addEventListener("pointerdown",e=>{e.preventDefault();openAppear();});
  const b2=document.querySelector("#appearBtnStart");
  if(b2)b2.addEventListener("click",()=>openAppear());
})();
window.WUXIA_APPEAR={open:openAppear,skin:appearSkin,sel:apSelOf,
  presets:AP_PRESETS.map(p=>({id:p.id,name:p.name,sel:p.sel})),
  robes:Object.keys(AP_ROBES),hairs:Object.keys(AP_HAIRS),accs:Object.keys(AP_ACCS),
  set:function(sectId,sel){apSetSel(sectId,sel||{});return apSelOf(sectId);}};
/* ---- 武器文法：掛件長度/雙持/雙手握持/站姿/前傾/速度 ---- */
const SKEL_FAM={
  jian:{len:68,lean:2,speed:1},dao:{len:56,lean:6,arm:-8,stance:4,speed:.92},
  yue:{len:54,lean:6,arm:-6,stance:4,speed:.9},
  qiang:{len:88,two:true,lean:4,stance:6,speed:.95},
  ji:{len:84,two:true,lean:5,stance:5,speed:.9},
  cha:{len:84,two:true,lean:4,stance:5,speed:.92},
  tang:{len:86,two:true,lean:6,stance:6,speed:.86},
  shuo:{len:90,two:true,lean:6,stance:6,speed:.85},
  fu:{len:62,two:true,lean:8,stance:5,speed:.82},
  chui:{len:58,two:true,lean:10,stance:6,speed:.74},
  jian2:{len:60,lean:6,stance:4,speed:.88},
  gun:{len:86,two:true,spin:true,lean:4,stance:5,speed:1.02},
  bang:{len:52,lean:5,speed:1.05},
  bian:{len:90,soft:true,lean:3,speed:.95},
  liuxing:{len:86,soft:true,spin:true,lean:4,speed:.88},
  gou:{len:50,lean:6,speed:1.08},zhua:{len:46,lean:8,speed:1.1},
  guai:{len:46,dual:true,lean:6,speed:1.14},
  shan:{len:56,lean:1,speed:1.02},san:{len:64,spin:true,lean:2,speed:1},
  shengbiao:{len:88,soft:true,lean:5,speed:1.02},
  shoujia:{len:42,dual:true,lean:10,stance:5,speed:1.16},
  shuangdao:{len:48,dual:true,spin:true,lean:8,stance:4,speed:1.12},
};
function skelFam(def){return SKEL_FAM[def.id]||{len:56,lean:4,speed:1};}
/* 武學標誌姿勢偏移（同武器不同武學的姿勢微調/標誌招） */
const SKEL_ART_POSE={
  wumingJian:{torso:-2},jiuhengJian:{torso:10,rootY:6,uaB:-34},
  wumingQiang:{torso:2},jingshenQiang:{torso:6,rootY:2},
  fengleiQiang:{torso:4,rootY:9,thF:8,thB:-8},
  xuanfengQiang:{torso:9,rootX:6},quyeQiang:{torso:-4,rootY:8,uaF:-18,faF:26},
  zhibiShan:{uaB:-58,torso:-3},yaodianShan:{uaB:-40,torso:2},
  caoyeShan:{torso:6,rootY:-2},chunseSan:{uaB:-44},
  yinhunSan:{uaB:-36,torso:2},youchunSan:{torso:7},
  sangouDao:{torso:11,rootY:5},duanshuiDao:{torso:13,head:8},
  youchenBiao:{torso:7,uaB:-30},xingyunBiao:{torso:5,uaB:-52},
  suotianBiao:{torso:8,rootY:6},chuixiangQuan:{uaB:-72,torso:9},
  xuanshenQuan:{torso:12,head:10,rootY:7},
  jiehuDao:{torso:2,rootY:9,thF:8,thB:-8},pozhenDao:{torso:8,rootY:7},
  zhanxueDao:{torso:12,rootY:4,uaB:-40},
  taijiQuan:{torso:-7,rootY:5,uaF:14,faF:20,uaB:18,faB:24,thF:7,thB:-5},
};
/* 姿勢：角度（度，前傾/前擺為正）；rootY 下沉為正。
   太極專用參數（楊式24式照片校正，見 TAICHI_POSE_ANALYSIS.md）：
   waist 腰胯轉向（+向正面/-向背面，肩胯反向微移呈現轉腰帶手、胯不外頂）；
   chest 含胸拔背量；dropF/dropB 沉肩（肩點下移）；
   handF/handB 手型 0握持 1掌 2勾手 3拳；finF/finB 指尖領勁絕對角（0下垂 90前指 180上指）；
   toeF/toeB 腳尖向（0平放 +趾點地 -跟著地翹趾）；weight 前腳承重比（虛實）；
   gaze 眼神隨手（+向前）；breath 呼吸相位（+吸 -呼，胸廓微張合）。 */
const POSE0={torso:4,head:0,uaF:14,faF:34,uaB:-16,faB:6,thF:12,shF:2,thB:-14,shB:-4,
  rootY:0,rootX:0,wrist:0,rot:0,dy:0,waist:0,chest:0,dropF:0,dropB:0,handF:0,handB:0,
  finF:90,finB:90,toeF:0,toeB:0,weight:.5,gaze:0,breath:0};
function P(o){return Object.assign({},POSE0,o);}
/* 太極步型預設（想像中的大開大合，非現實套路投影）：步幅拉滿、沉身蓄勢。
   小腿 sh 為絕對角（與 FK 一致）：弓步前腳落點 +43、後腳 -29，步幅約 72；
   虛步前趾高抬輕點、重心全壓後腿；開步/坐步雙腳大開。rootY 依腿長補償貼地。 */
const TJ_STANCE={
  parallel:{thF:12,shF:4,thB:-12,shB:-4,rootY:0,rootX:0,weight:.5,toeF:0,toeB:0},
  sit:{thF:38,shF:6,thB:-38,shB:-6,rootY:5,rootX:0,weight:.5,toeF:0,toeB:0},
  bow:{thF:52,shF:16,thB:-38,shB:-40,rootY:11,rootX:10,weight:.74,toeF:0,toeB:0},
  bowDeep:{thF:58,shF:20,thB:-42,shB:-44,rootY:14,rootX:12,weight:.78,toeF:0,toeB:0},
  empty:{thF:44,shF:2,thB:-30,shB:-12,rootY:3,rootX:-10,weight:.14,toeF:55,toeB:0},
  heel:{thF:40,shF:8,thB:-28,shB:-16,rootY:5,rootX:-8,weight:.2,toeF:-35,toeB:0},
  follow:{thF:30,shF:6,thB:-24,shB:-20,rootY:3,rootX:-4,weight:.3,toeF:40,toeB:0},
  gather:{thF:16,shF:2,thB:-16,shB:-2,rootY:1,rootX:0,weight:.45,toeF:0,toeB:0},
  open:{thF:40,shF:10,thB:-40,shB:-10,rootY:6,rootX:0,weight:.5,toeF:0,toeB:0}
};
function TP(o,stance){
  return P(Object.assign({torso:2,head:-2,chest:6,dropF:4,dropB:4,
    handF:1,handB:1,finF:90,finB:90,gaze:10},
    TJ_STANCE[stance||"sit"]||{},o||{}));
}
/* 劍文法動作庫：關鍵幀角度曲線（t 為 0–1 正規化時間） */
const SKEL_ANIM={
  idle:{loop:true,dur:2.2,keys:[[0,P({torso:5,head:-2,waist:-10,uaF:42,faF:94,wrist:-10,dropF:5,uaB:-36,faB:0,dropB:3,thF:20,shF:2,thB:-20,shB:-4,gaze:18})],
    [.5,P({torso:7,head:-2,waist:-8,uaF:45,faF:97,wrist:-10,dropF:5,uaB:-34,faB:2,dropB:3,thF:21,shF:1,thB:-21,shB:-5,rootY:2,breath:1,gaze:18})],
    [1,P({torso:5,head:-2,waist:-10,uaF:42,faF:94,wrist:-10,dropF:5,uaB:-36,faB:0,dropB:3,thF:20,shF:2,thB:-20,shB:-4,gaze:18})]]},
  /* 步態四相位：接觸（前腳落、後腳蹬地離）→ passing（擺動腿屈膝抬腳過支撐腿）
     → 換邊接觸 → passing。小腿為絕對角，腳掌真前後跨開；toe 表現蹬地/抬腳，
     rootY 接觸沉、passing 升，重心起伏；手臂與同側腿反向擺。相位由移動速度推進。 */
  walk:{loop:true,dur:.72,keys:[
    [0,P({torso:8,waist:-9,uaF:-30,faF:22,uaB:34,faB:58,thF:32,shF:20,toeF:-16,thB:-26,shB:-44,toeB:52,rootY:5,weight:.78})],
    [.25,P({torso:9,waist:0,uaF:-6,faF:40,uaB:8,faB:44,thF:2,shF:-4,toeF:0,thB:30,shB:-30,toeB:38,rootY:1,weight:.92})],
    [.5,P({torso:8,waist:9,uaF:34,faF:58,uaB:-30,faB:22,thF:-26,shF:-44,toeF:52,thB:32,shB:20,toeB:-16,rootY:5,weight:.22})],
    [.75,P({torso:9,waist:0,uaF:8,faF:44,uaB:-6,faB:40,thF:30,shF:-30,toeF:38,thB:2,shB:-4,toeB:0,rootY:1,weight:.08})],
    [1,P({torso:8,waist:-9,uaF:-30,faF:22,uaB:34,faB:58,thF:32,shF:20,toeF:-16,thB:-26,shB:-44,toeB:52,rootY:5,weight:.78})]]},
  run:{loop:true,dur:.46,keys:[
    [0,P({torso:16,waist:-12,uaF:-44,faF:30,uaB:48,faB:76,thF:44,shF:30,toeF:-20,thB:-40,shB:-64,toeB:62,rootY:10,weight:.82})],
    [.25,P({torso:18,waist:0,uaF:-10,faF:58,uaB:14,faB:62,thF:52,shF:-20,toeF:44,thB:-34,shB:-58,toeB:58,rootY:2,weight:.5})],
    [.5,P({torso:16,waist:12,uaF:48,faF:76,uaB:-44,faB:30,thF:-40,shF:-64,toeF:62,thB:44,shB:30,toeB:-20,rootY:10,weight:.18})],
    [.75,P({torso:18,waist:0,uaF:14,faF:62,uaB:-10,faB:58,thF:-34,shF:-58,toeF:58,thB:52,shB:-20,toeB:44,rootY:2,weight:.5})],
    [1,P({torso:16,waist:-12,uaF:-44,faF:30,uaB:48,faB:76,thF:44,shF:30,toeF:-20,thB:-40,shB:-64,toeB:62,rootY:10,weight:.82})]]},
  jump:{dur:.4,keys:[[0,P({torso:8,thF:30,shF:-46,thB:-8,shB:-30,uaF:-40,faF:10,uaB:-30})],
    [1,P({torso:10,thF:38,shF:-52,thB:6,shB:-58,uaF:64,faF:40,uaB:-42,faB:0})]]},
  air:{loop:true,dur:.9,keys:[[0,P({torso:10,thF:34,shF:-48,thB:4,shB:-54,uaF:58,faF:44,uaB:-38,rootY:1})],
    [.5,P({torso:12,thF:28,shF:-40,thB:10,shB:-46,uaF:66,faF:36,uaB:-30,rootY:-2})],
    [1,P({torso:10,thF:34,shF:-48,thB:4,shB:-54,uaF:58,faF:44,uaB:-38,rootY:1})]]},
  fall:{dur:.5,keys:[[0,P({torso:16,thF:22,shF:-24,thB:-16,shB:-8,uaF:96,faF:60,uaB:-56})],
    [1,P({torso:20,thF:30,shF:-30,thB:-22,shB:-12,uaF:110,faF:52,uaB:-64})]]},
  land:{dur:.28,keys:[[0,P({torso:24,thF:44,shF:-58,thB:-30,shB:-44,uaF:40,faF:30,uaB:-40,rootY:14})],
    [1,P({})]]},
  hit:{dur:.34,keys:[[0,P({torso:-20,head:-16,uaF:-52,faF:-10,uaB:-44,thF:-18,shF:6,thB:20,rootY:4})],
    [.45,P({torso:-26,head:-20,uaF:-64,faF:-16,uaB:-52,thF:-24,thB:26,rootY:6})],[1,P({})]]},
  down:{dur:.8,keys:[[0,P({torso:-72,head:-30,uaF:-90,faF:-40,uaB:-70,thF:56,shF:-70,thB:20,shB:-30,rootY:44})],
    [1,P({torso:-80,head:-36,uaF:-96,faF:-48,uaB:-78,thF:62,shF:-76,thB:26,shB:-36,rootY:48})]]},
  dodge:{dur:.36,keys:[[0,P({torso:34,head:8,uaF:-30,faF:70,uaB:44,faB:60,thF:52,shF:-64,thB:-42,shB:20,rootY:12})],
    [.6,P({torso:44,uaF:-46,faF:84,uaB:58,faB:70,thF:64,shF:-78,thB:-52,shB:28,rootY:16})],
    [1,P({torso:12,thF:24,shF:-30,thB:-20,rootY:4})]]},
  deflect:{dur:.32,keys:[[0,P({torso:-6,uaF:78,faF:118,uaB:-34,faB:20,thF:20,shF:-16,thB:-24,rootY:3})],
    [.4,P({torso:8,uaF:96,faF:74,uaB:-48,thF:28,thB:-30,rootY:5})],[1,P({})]]},
  block:{loop:true,dur:1,keys:[[0,P({torso:8,uaF:64,faF:104,uaB:30,faB:66,thF:22,shF:-18,thB:-26,shB:14,rootY:5})],
    [.5,P({torso:9,uaF:66,faF:106,uaB:32,faB:68,thF:23,shF:-19,thB:-27,shB:15,rootY:6})],
    [1,P({torso:8,uaF:64,faF:104,uaB:30,faB:66,thF:22,shF:-18,thB:-26,shB:14,rootY:5})]]},
  execute:{dur:.62,keys:[[0,P({torso:-14,uaF:-96,faF:-30,uaB:-40,thF:18,thB:-28,rootY:-4})],
    [.42,P({torso:38,head:12,uaF:128,faF:96,uaB:-62,thF:48,shF:-40,thB:-44,rootY:14})],
    [1,P({torso:16,uaF:84,faF:60,uaB:-30,thF:30,thB:-30,rootY:6})]]},
  light1:{dur:.34,keys:[[0,P({torso:-8,uaF:-58,faF:-6,uaB:26,faB:36,thF:16,thB:-18,rootX:-4})],
    [.34,P({torso:16,uaF:88,faF:96,uaB:-34,faB:12,thF:34,shF:-20,thB:-30,rootX:14},)],
    [.62,P({torso:20,uaF:112,faF:104,uaB:-44,thF:38,thB:-34,rootX:20})],
    [1,P({torso:8,uaF:52,faF:62,uaB:-16,thF:24,thB:-24,rootX:16})]]},
  light2:{dur:.34,keys:[[0,P({torso:18,uaF:104,faF:96,uaB:-40,thF:34,thB:-30,rootX:6})],
    [.36,P({torso:-12,uaF:-72,faF:-38,uaB:44,faB:54,thF:14,shF:-8,thB:-16,rootX:18})],
    [.64,P({torso:-18,uaF:-96,faF:-52,uaB:56,thF:10,thB:-12,rootX:24})],
    [1,P({torso:2,uaF:-30,faF:6,uaB:24,thF:18,thB:-20,rootX:20})]]},
  light3:{dur:.42,keys:[[0,P({torso:-16,uaF:-84,faF:-44,uaB:50,thF:8,thB:-10,rootY:4,rootX:0})],
    [.4,P({torso:26,head:8,uaF:104,faF:88,uaB:-58,faB:4,thF:52,shF:-34,thB:-46,shB:8,rootY:2,rootX:26})],
    [.68,P({torso:32,uaF:128,faF:96,uaB:-70,thF:58,thB:-52,rootY:4,rootX:32})],
    [1,P({torso:12,uaF:70,faF:70,uaB:-28,thF:36,thB:-34,rootX:26})]]},
  /* DNF 女格鬥家普攻參考（點陣改版三幀：寬步直拳全伸展/高踢後仰/弓步收勢）：
     拳掌六段各有剪影——左直拳（遠手直線伸滿）→右擺拳（扭腰橫掃肘彎）→
     前踢（提膝→高踢軀幹後仰）→勾拳（沉身→上挑）→肘擊（肘尖領勁）→衝拳（大弓步直貫）。
     每段前踏 rootX 位移、軀幹扭轉送肩、命中幀定格（curve 蓄—爆—停）。 */
  fist1:{dur:.34,keys:[
    [0,P({torso:6,waist:-14,uaB:24,faB:132,uaF:20,faF:138,handF:3,handB:3,thF:36,shF:14,thB:-34,shB:-36,rootY:7,rootX:0,weight:.65})],
    [.38,P({torso:17,waist:20,uaB:88,faB:92,uaF:18,faF:138,handF:3,handB:3,thF:42,shF:18,thB:-38,shB:-40,toeB:34,rootY:10,rootX:15,weight:.76})],
    [.64,P({torso:18,waist:22,uaB:90,faB:94,uaF:18,faF:140,handF:3,handB:3,thF:43,shF:19,thB:-39,shB:-41,toeB:38,rootY:10,rootX:17,weight:.78})],
    [1,P({torso:10,waist:2,uaB:30,faB:118,uaF:24,faF:130,handF:3,handB:3,thF:38,shF:15,thB:-35,shB:-37,rootY:8,rootX:11,weight:.68})]]},
  fist2:{dur:.36,keys:[
    [0,P({torso:2,waist:-28,uaF:-58,faF:28,uaB:26,faB:132,handF:3,handB:3,thF:36,shF:14,thB:-34,shB:-36,rootY:8,rootX:2,weight:.6})],
    [.38,P({torso:21,waist:26,uaF:80,faF:122,uaB:24,faB:134,handF:3,handB:3,thF:44,shF:20,thB:-40,shB:-42,toeB:40,rootY:11,rootX:18,weight:.78})],
    [.64,P({torso:23,waist:29,uaF:82,faF:126,uaB:24,faB:136,handF:3,handB:3,thF:45,shF:21,thB:-41,shB:-43,toeB:44,rootY:11,rootX:20,weight:.8})],
    [1,P({torso:11,waist:4,uaF:36,faF:112,uaB:26,faB:128,handF:3,handB:3,thF:38,shF:15,thB:-35,shB:-37,rootY:8,rootX:13,weight:.68})]]},
  fist3:{dur:.44,keys:[
    [0,P({torso:8,waist:-8,uaF:52,faF:104,uaB:-34,faB:40,handF:3,handB:3,thF:64,shF:-16,toeF:48,thB:-16,shB:-22,rootY:5,rootX:4,weight:.12})],
    [.36,P({torso:-14,head:-8,waist:-16,uaF:-52,faF:16,uaB:64,faB:96,handF:3,handB:3,thF:86,shF:82,toeF:58,thB:-14,shB:-24,rootY:3,rootX:10,weight:.06})],
    [.62,P({torso:-16,head:-9,waist:-18,uaF:-56,faF:12,uaB:66,faB:98,handF:3,handB:3,thF:88,shF:84,toeF:60,thB:-15,shB:-25,rootY:3,rootX:12,weight:.06})],
    [.84,P({torso:4,uaF:44,faF:96,uaB:-24,faB:48,handF:3,handB:3,thF:58,shF:-10,toeF:44,thB:-18,shB:-24,rootY:5,rootX:8,weight:.18})],
    [1,P({torso:10,uaF:30,faF:118,uaB:26,faB:128,handF:3,handB:3,thF:40,shF:16,thB:-36,shB:-38,rootY:8,rootX:10,weight:.7})]]},
  fist4:{dur:.38,keys:[
    [0,P({torso:14,waist:-16,uaF:-24,faF:66,uaB:30,faB:130,handF:3,handB:3,thF:40,shF:16,thB:-36,shB:-38,rootY:13,rootX:2,weight:.66})],
    [.4,P({torso:6,head:-6,waist:16,uaF:96,faF:150,uaB:-40,faB:30,handF:3,handB:3,thF:30,shF:8,thB:-30,shB:-34,toeB:42,rootY:4,rootX:14,weight:.72})],
    [.66,P({torso:4,head:-7,waist:18,uaF:100,faF:154,uaB:-44,faB:26,handF:3,handB:3,thF:29,shF:7,thB:-31,shB:-35,toeB:46,rootY:3,rootX:16,weight:.74})],
    [1,P({torso:10,uaF:34,faF:114,uaB:26,faB:128,handF:3,handB:3,thF:38,shF:15,thB:-35,shB:-37,rootY:8,rootX:11,weight:.68})]]},
  fist5:{dur:.36,keys:[
    [0,P({torso:0,waist:-24,uaF:-66,faF:-20,uaB:28,faB:132,handF:3,handB:3,thF:36,shF:14,thB:-34,shB:-36,rootY:8,rootX:2,weight:.6})],
    [.38,P({torso:24,waist:30,uaF:86,faF:168,uaB:20,faB:136,handF:3,handB:3,thF:46,shF:22,thB:-42,shB:-44,toeB:44,rootY:12,rootX:18,weight:.8})],
    [.64,P({torso:26,waist:32,uaF:88,faF:170,uaB:20,faB:138,handF:3,handB:3,thF:47,shF:23,thB:-43,shB:-45,toeB:48,rootY:12,rootX:20,weight:.82})],
    [1,P({torso:11,waist:4,uaF:36,faF:112,uaB:26,faB:128,handF:3,handB:3,thF:38,shF:15,thB:-35,shB:-37,rootY:8,rootX:13,weight:.68})]]},
  fist6:{dur:.42,keys:[
    [0,P({torso:4,waist:-20,uaF:22,faF:134,uaB:24,faB:130,handF:3,handB:3,thF:38,shF:15,thB:-36,shB:-38,rootY:9,rootX:0,weight:.62})],
    [.4,P({torso:23,waist:30,uaF:90,faF:94,uaB:-58,faB:24,handF:3,handB:3,thF:50,shF:24,thB:-44,shB:-46,toeB:46,rootY:12,rootX:24,weight:.82})],
    [.68,P({torso:25,waist:32,uaF:92,faF:96,uaB:-62,faB:20,handF:3,handB:3,thF:51,shF:25,thB:-45,shB:-47,toeB:50,rootY:12,rootX:26,weight:.84})],
    [1,P({torso:12,waist:6,uaF:38,faF:110,uaB:24,faB:126,handF:3,handB:3,thF:40,shF:16,thB:-36,shB:-38,rootY:8,rootX:16,weight:.7})]]},
  /* 太極輕擊四段剪影（大開大合版）：直推掌→擺掌橫掃→白鶴蹬腳→雙掌前按，
     不再四段都像推掌；掌型 fin 指尖領勁，步型弓步/開步拉滿。 */
  tj_palm1:{dur:.5,keys:[
    [0,TP({torso:4,waist:-20,uaF:30,faF:118,finF:150,uaB:24,faB:96,finB:120,rootX:2},"bow")],
    [.4,TP({torso:15,waist:24,uaF:86,faF:90,finF:90,uaB:-44,faB:30,finB:40,rootX:16,gaze:20},"bow")],
    [.66,TP({torso:16,waist:26,uaF:88,faF:92,finF:90,uaB:-48,faB:26,finB:36,rootX:18,gaze:20},"bowDeep")],
    [1,TP({torso:8,waist:4,uaF:52,faF:84,finF:120,uaB:20,faB:72,finB:96,rootX:10},"bow")]]},
  tj_palm2:{dur:.52,keys:[
    [0,TP({torso:0,waist:-30,uaF:-62,faF:24,finF:30,uaB:28,faB:104,finB:132,rootX:0},"open")],
    [.4,TP({torso:17,waist:28,uaF:78,faF:124,finF:128,uaB:28,faB:110,finB:138,rootX:18,gaze:20},"bowDeep")],
    [.66,TP({torso:18,waist:30,uaF:80,faF:128,finF:130,uaB:28,faB:112,finB:140,rootX:20,gaze:20},"bowDeep")],
    [1,TP({torso:8,waist:4,uaF:50,faF:88,finF:118,uaB:24,faB:80,finB:104,rootX:10},"bow")]]},
  tj_kick:{dur:.58,keys:[
    [0,P({torso:6,waist:-8,chest:6,dropF:4,dropB:4,uaF:58,faF:112,finF:150,uaB:24,faB:72,finB:96,handF:1,handB:1,thF:64,shF:-16,toeF:48,thB:-16,shB:-22,rootY:5,rootX:4,weight:.12,gaze:14})],
    [.38,P({torso:-12,head:-8,waist:-16,chest:6,dropF:4,dropB:4,uaF:118,faF:156,finF:172,uaB:16,faB:52,finB:62,handF:1,handB:1,thF:86,shF:82,toeF:58,thB:-14,shB:-24,rootY:3,rootX:10,weight:.06,gaze:16})],
    [.64,P({torso:-14,head:-9,waist:-18,chest:6,dropF:4,dropB:4,uaF:122,faF:160,finF:174,uaB:15,faB:50,finB:60,handF:1,handB:1,thF:88,shF:84,toeF:60,thB:-15,shB:-25,rootY:3,rootX:12,weight:.06,gaze:16})],
    [.86,TP({torso:4,waist:-6,uaF:72,faF:118,finF:148,uaB:26,faB:76,finB:100,rootX:6},"empty")],
    [1,TP({torso:8,waist:4,uaF:52,faF:84,finF:120,uaB:20,faB:72,finB:96,rootX:10},"bow")]]},
  tj_push:{dur:.56,keys:[
    [0,TP({torso:6,waist:-12,uaF:34,faF:116,finF:150,uaB:30,faB:112,finB:146,rootX:0},"sit")],
    [.42,TP({torso:17,waist:10,uaF:84,faF:88,finF:92,uaB:80,faB:86,finB:90,rootX:18,gaze:20},"bowDeep")],
    [.68,TP({torso:18,waist:11,uaF:86,faF:90,finF:92,uaB:82,faB:88,finB:90,rootX:20,gaze:20},"bowDeep")],
    [1,TP({torso:8,waist:2,uaF:52,faF:84,finF:120,uaB:44,faB:78,finB:108,rootX:10},"bow")]]},
  heavy:{dur:.5,keys:[[0,P({torso:-18,uaF:-104,faF:-64,uaB:36,faB:44,thF:12,thB:-20,rootY:2})],
    [.42,P({torso:34,head:12,uaF:118,faF:104,uaB:-64,thF:54,shF:-36,thB:-50,rootY:12,rootX:20})],
    [.7,P({torso:40,uaF:140,faF:112,uaB:-76,thF:60,thB:-56,rootY:16,rootX:26})],
    [1,P({torso:14,uaF:76,faF:76,uaB:-32,thF:38,thB:-36,rootY:6,rootX:20})]]},
  charged:{loop:true,dur:.7,keys:[[0,P({torso:12,head:4,waist:-20,uaF:-26,faF:82,wrist:158,dropF:6,uaB:-12,faB:56,dropB:5,thF:46,shF:-32,thB:-42,shB:-44,toeF:44,rootY:15,rootX:-12,weight:.24,gaze:20})],
    [.5,P({torso:15,head:5,waist:-23,uaF:-24,faF:85,wrist:158,dropF:6,uaB:-10,faB:59,dropB:5,thF:48,shF:-34,thB:-44,shB:-46,toeF:46,rootY:17,rootX:-13,weight:.22,breath:-1,gaze:20})],
    [1,P({torso:12,head:4,waist:-20,uaF:-26,faF:82,wrist:158,dropF:6,uaB:-12,faB:56,dropB:5,thF:46,shF:-32,thB:-42,shB:-44,toeF:44,rootY:15,rootX:-12,weight:.24,gaze:20})]]},
  martial:{dur:.56,keys:[[0,P({torso:-10,uaF:-64,faF:-16,uaB:32,thF:22,shF:-30,thB:-26,rootY:6})],
    [.34,P({torso:20,uaF:96,faF:92,uaB:-46,thF:58,shF:-58,thB:-20,rootY:-2,rootX:22})],
    [.66,P({torso:28,uaF:124,faF:104,uaB:-60,thF:44,shF:-24,thB:-42,rootY:6,rootX:34})],
    [1,P({torso:10,uaF:60,faF:66,uaB:-22,thF:30,thB:-28,rootX:28})]]},
  special:{dur:.52,keys:[[0,P({torso:18,uaF:88,faF:80,uaB:-36,thF:36,thB:-32,rootX:8})],
    [.38,P({torso:-22,head:-10,uaF:-84,faF:-52,uaB:58,faB:66,thF:-30,shF:24,thB:34,shB:-40,rootY:2,rootX:-22})],
    [.7,P({torso:-28,uaF:-104,faF:-66,uaB:70,thF:-38,thB:42,rootX:-30})],
    [1,P({torso:-6,uaF:-34,faF:8,uaB:28,thF:-14,thB:22,rootX:-24})]]},
  derivative:{dur:.54,keys:[[0,P({torso:-12,uaF:-76,faF:-34,uaB:44,thF:16,thB:-22,rootY:4})],
    [.3,P({torso:22,uaF:108,faF:100,uaB:-54,thF:48,shF:-32,thB:-44,rootX:24})],
    [.58,P({torso:-8,uaF:-88,faF:-60,uaB:62,faB:70,thF:24,thB:-30,rootX:38})],
    [1,P({torso:10,uaF:56,faF:64,uaB:-24,thF:32,thB:-32,rootX:44})]]},
  swap:{dur:.44,keys:[[0,P({torso:6,uaF:30,faF:96,uaB:-44,faB:80,thF:28,thB:-30,rootY:4})],
    [.45,P({torso:-16,uaF:-88,faF:-40,uaB:72,faB:96,thF:44,shF:-48,thB:-38,rootY:-2,rootX:16})],
    [1,P({torso:12,uaF:84,faF:92,uaB:-40,thF:34,thB:-32,rootX:26})]]},
  airLight:{dur:.36,keys:[[0,P({torso:-6,uaF:-66,faF:-24,uaB:34,thF:36,shF:-48,thB:2,shB:-52})],
    [.42,P({torso:20,uaF:102,faF:98,uaB:-52,thF:44,shF:-40,thB:-8,shB:-44,rootX:14})],
    [1,P({torso:10,uaF:60,faF:70,uaB:-28,thF:38,shF:-46,thB:0,shB:-50,rootX:12})]]},
  airFall:{dur:.44,keys:[[0,P({torso:-16,uaF:-112,faF:-72,uaB:40,thF:30,shF:-44,thB:-6,shB:-36})],
    [.55,P({torso:42,head:14,uaF:132,faF:108,uaB:-70,thF:52,shF:-52,thB:-34,rootY:8})],
    [1,P({torso:36,uaF:124,faF:102,uaB:-62,thF:48,shF:-58,thB:-40,rootY:14})]]},
  /* 空中四鍵專屬剪影：重=高舉壓落收腿、武=旋身展臂、特=後翻收身（與地面同鍵區分） */
  airHeavy:{dur:.5,keys:[[0,P({torso:-24,head:-10,uaF:-138,faF:-92,uaB:52,faB:30,thF:58,shF:-72,thB:6,shB:-64,rootY:-6})],
    [.45,P({torso:30,head:10,uaF:126,faF:110,uaB:-72,thF:44,shF:-58,thB:-22,shB:-52,rootX:16})],
    [.72,P({torso:38,head:14,uaF:142,faF:116,uaB:-80,thF:38,shF:-50,thB:-30,shB:-46,rootX:22})],
    [1,P({torso:18,uaF:92,faF:88,uaB:-40,thF:42,shF:-56,thB:-12,shB:-54,rootX:14})]]},
  airMartial:{dur:.56,keys:[[0,P({torso:-14,waist:-34,uaF:-88,faF:-40,uaB:64,faB:80,thF:52,shF:-66,thB:-4,shB:-60,rootY:-4})],
    [.38,P({torso:16,waist:36,uaF:112,faF:96,uaB:-78,faB:10,thF:40,shF:-48,thB:-26,shB:-44,rootX:20})],
    [.68,P({torso:22,waist:42,uaF:132,faF:104,uaB:-88,thF:34,shF:-42,thB:-34,shB:-40,rootX:28})],
    [1,P({torso:6,waist:8,uaF:64,faF:70,uaB:-30,thF:44,shF:-58,thB:-8,shB:-56,rootX:16})]]},
  airSpecial:{dur:.52,keys:[[0,P({torso:20,uaF:92,faF:76,uaB:-44,thF:48,shF:-60,thB:-2,shB:-58,rootX:6})],
    [.4,P({torso:-34,head:-16,uaF:-96,faF:-64,uaB:72,faB:84,thF:-18,shF:30,thB:44,shB:-52,rootX:-26,rootY:-8})],
    [.72,P({torso:-40,head:-18,uaF:-118,faF:-80,uaB:84,thF:-26,shF:36,thB:52,shB:-58,rootX:-34})],
    [1,P({torso:-12,uaF:-40,faF:0,uaB:36,thF:20,shF:-44,thB:8,shB:-52,rootX:-22})]]},
  launcher:{dur:.5,keys:[[0,P({torso:24,uaF:96,faF:84,uaB:-40,thF:42,shF:-52,thB:-36,rootY:13})],
    [.4,P({torso:-18,head:-12,uaF:-128,faF:-84,uaB:56,faB:60,thF:30,shF:-36,thB:-18,rootY:-4,rootX:12})],
    [.7,P({torso:-24,uaF:-148,faF:-96,uaB:66,thF:24,thB:-12,rootX:18})],
    [1,P({torso:-4,uaF:-52,faF:0,uaB:30,thF:26,thB:-24,rootX:16})]]},
  /* 按鍵文法非攻擊姿勢：架勢/嘲諷/地形/召喚/治療/引爆/狀態/換位/累積/點燃/滑鏟/醉臥/輕蓄/持續 */
  stance:{loop:true,dur:1.1,keys:[[0,P({torso:-2,rootY:10,thF:26,shF:-22,thB:-26,shB:18,uaF:54,faF:96,uaB:30,faB:70})],
    [.5,P({torso:-1,rootY:11,thF:27,shF:-23,thB:-27,shB:19,uaF:56,faF:98,uaB:32,faB:72})],
    [1,P({torso:-2,rootY:10,thF:26,shF:-22,thB:-26,shB:18,uaF:54,faF:96,uaB:30,faB:70})]]},
  taunt:{dur:.62,keys:[[0,P({torso:6,uaF:40,faF:60,uaB:-20,thF:24,thB:-24,rootY:6})],
    [.4,P({torso:-10,head:-10,uaF:-78,faF:-24,uaB:-78,faB:-24,thF:30,shF:-24,thB:-30,rootY:8})],
    [1,P({torso:-6,head:-6,uaF:-56,faF:-8,uaB:-56,faB:-8,thF:26,thB:-26,rootY:6})]]},
  terrain:{dur:.6,keys:[[0,P({torso:10,uaF:-40,faF:20,uaB:-60,thF:28,thB:-28,rootY:8})],
    [.45,P({torso:-8,uaF:102,faF:36,uaB:-72,faB:10,thF:36,shF:-30,thB:-34,rootY:4,rootX:10})],
    [1,P({torso:-4,uaF:88,faF:44,uaB:-50,thF:30,thB:-28,rootY:5})]]},
  summon:{dur:.66,keys:[[0,P({torso:12,uaF:20,faF:70,uaB:20,faB:70,thF:22,thB:-22,rootY:9})],
    [.5,P({torso:6,head:8,uaF:74,faF:96,uaB:74,faB:96,thF:26,shF:-26,thB:-26,rootY:10})],
    [1,P({torso:8,uaF:52,faF:84,uaB:52,faB:84,thF:24,thB:-24,rootY:8})]]},
  heal:{dur:.66,keys:[[0,P({torso:14,head:14,uaF:16,faF:84,uaB:16,faB:84,thF:20,thB:-20,rootY:7})],
    [.5,P({torso:8,head:10,uaF:44,faF:116,uaB:44,faB:116,thF:22,shF:-18,thB:-22,rootY:6})],
    [1,P({torso:10,head:10,uaF:34,faF:102,uaB:34,faB:102,thF:20,thB:-20,rootY:6})]]},
  detonate:{dur:.5,keys:[[0,P({torso:8,uaF:30,faF:80,uaB:-24,thF:20,thB:-20,rootY:5})],
    [.35,P({torso:-6,head:-6,uaF:126,faF:52,wrist:40,uaB:-52,thF:26,shF:-20,thB:-28,rootY:3,rootX:8})],
    [1,P({torso:2,uaF:72,faF:64,uaB:-30,thF:22,thB:-22,rootY:4})]]},
  state:{dur:.62,keys:[[0,P({torso:16,uaF:24,faF:50,uaB:-24,thF:24,thB:-24,rootY:7})],
    [.45,P({torso:-14,head:-12,uaF:-96,faF:-34,uaB:-96,faB:-34,thF:30,shF:-24,thB:-30,rootY:2})],
    [1,P({torso:-8,uaF:-64,faF:-10,uaB:-64,faB:-10,thF:26,thB:-26,rootY:4})]]},
  swapPose:{dur:.52,keys:[[0,P({torso:18,uaF:88,faF:80,uaB:-36,thF:36,thB:-32,rootX:8})],
    [.5,P({torso:26,head:8,uaF:-84,faF:-40,uaB:72,faB:84,thF:48,shF:-56,thB:-36,rootY:6,rootX:26})],
    [1,P({torso:10,uaF:56,faF:64,uaB:-24,thF:30,thB:-28,rootX:30})]]},
  accumulate:{dur:.7,keys:[[0,P({torso:-8,uaF:-70,faF:-10,uaB:40,faB:50,thF:24,thB:-24,rootY:5})],
    [.33,P({torso:18,uaF:104,faF:92,uaB:-52,thF:36,shF:-26,thB:-32,rootY:4,wrist:36})],
    [.66,P({torso:-12,uaF:-88,faF:-34,uaB:58,faB:62,thF:20,thB:-20,rootY:6,wrist:-36})],
    [1,P({torso:8,uaF:64,faF:70,uaB:-28,thF:28,thB:-26,rootY:5})]]},
  ignite:{dur:.58,keys:[[0,P({torso:18,uaF:36,faF:96,uaB:36,faB:96,thF:26,thB:-26,rootY:8})],
    [.42,P({torso:12,head:6,uaF:66,faF:128,uaB:66,faB:128,thF:32,shF:-28,thB:-32,rootY:6})],
    [1,P({torso:-10,head:-10,uaF:-84,faF:-28,uaB:-84,faB:-28,thF:28,thB:-28,rootY:4})]]},
  slide:{dur:.52,keys:[[0,P({torso:22,uaF:60,faF:60,uaB:-30,thF:36,shF:-40,thB:-28,rootY:10})],
    [.45,P({torso:40,head:10,uaF:-44,faF:30,uaB:56,faB:66,thF:68,shF:-16,thB:-44,shB:36,rootY:27,rootX:24})],
    [1,P({torso:28,uaF:30,faF:56,uaB:-20,thF:44,shF:-44,thB:-30,rootY:14,rootX:34})]]},
  drunkLie:{dur:.8,keys:[[0,P({torso:20,uaF:84,faF:76,uaB:-36,thF:36,thB:-30,rootY:8})],
    [.5,P({torso:-52,head:-24,uaF:-76,faF:-36,uaB:-58,thF:54,shF:-64,thB:18,shB:-28,rootY:40})],
    [1,P({torso:-60,head:-28,uaF:-86,faF:-44,uaB:-66,thF:60,shF:-70,thB:24,shB:-34,rootY:44})]]},
  lightCharge:{loop:true,dur:.7,keys:[[0,P({torso:-8,uaF:-74,faF:-24,uaB:56,faB:76,thF:24,shF:-30,thB:-28,rootY:8})],
    [.5,P({torso:-12,uaF:-84,faF:-32,uaB:64,faB:84,thF:28,shF:-36,thB:-32,rootY:10})],
    [1,P({torso:-8,uaF:-74,faF:-24,uaB:56,faB:76,thF:24,shF:-30,thB:-28,rootY:8})]]},
  sustain:{loop:true,dur:.34,keys:[[0,P({torso:16,uaF:104,faF:92,uaB:-48,thF:34,shF:-26,thB:-30,rootY:6,rootX:12})],
    [.5,P({torso:-10,uaF:-72,faF:-30,uaB:52,faB:58,thF:22,thB:-20,rootY:7,rootX:16})],
    [1,P({torso:16,uaF:104,faF:92,uaB:-48,thF:34,shF:-26,thB:-30,rootY:6,rootX:12})]]},
  /* 太極拳式姿勢庫（楊式24式照片逐格校正：chart24 編號見 TAICHI_POSE_ANALYSIS.md）。
     flow:true＝Hermite 連續插值（勻速連綿、無頓點）；dur 為套路速度，
     戰鬥以 tjPose 相位縮放同一組關鍵幀。軀幹近直立（torso -1..6）、
     沉肩墜肘（drop + 肘低於肩）、腰胯帶動（waist 先轉、手隨腰走）。 */
  tj_idle:{loop:true,flow:true,dur:4.4,keys:[
    [0,TP({uaF:38,faF:78,finF:104,uaB:30,faB:66,finB:78,waist:-4,breath:-.7,gaze:8},"sit")],
    [.5,TP({uaF:40,faF:80,finF:106,uaB:32,faB:68,finB:80,waist:4,breath:.8,gaze:10,rootY:5},"sit")],
    [1,TP({uaF:38,faF:78,finF:104,uaB:30,faB:66,finB:78,waist:-4,breath:-.7,gaze:8},"sit")]]},
  /* 起勢（照片1–2）：並步垂手→兩臂平舉至肩高掌心向下（吸）→屈膝下按至腹前（呼） */
  tj_qishi:{flow:true,dur:1.9,keys:[
    [0,TP({torso:1,head:0,uaF:6,faF:10,finF:8,uaB:4,faB:8,finB:6,gaze:2,breath:0},"parallel")],
    [.18,TP({uaF:34,faF:42,finF:55,uaB:30,faB:38,finB:50,breath:.5,rootY:2},"parallel")],
    [.42,TP({uaF:76,faF:86,finF:88,uaB:72,faB:82,finB:86,dropF:5,dropB:5,breath:1,rootY:2,gaze:12},"parallel")],
    [.58,TP({uaF:62,faF:72,finF:90,uaB:58,faB:68,finB:88,breath:.4,rootY:3},"parallel")],
    [.82,TP({uaF:38,faF:56,finF:92,uaB:34,faB:52,finB:90,breath:-1,gaze:8},"sit")],
    [1,TP({uaF:34,faF:52,finF:94,uaB:30,faB:48,finB:90,waist:-6,breath:-.6,gaze:8},"sit")]]},
  /* 攬雀尾（照片15–21）：抱球跟步15→掤弓步16→捋後坐前跟17→擠弓步18→分手19→後坐20→按弓步21 */
  tj_lanquewei:{flow:true,dur:2.2,keys:[
    [0,TP({uaF:34,faF:52,finF:94,uaB:30,faB:48,finB:90,waist:-6,breath:-.6},"sit")],
    [.12,TP({uaF:48,faF:92,finF:96,uaB:24,faB:58,finB:72,waist:-14,breath:.6,gaze:10},"follow")],
    [.26,TP({uaF:46,faF:104,finF:152,uaB:-8,faB:28,finB:55,waist:12,breath:-.2,gaze:16},"bow")],
    [.42,TP({torso:1,uaF:-16,faF:30,finF:35,uaB:-22,faB:24,finB:30,waist:-24,breath:.7,gaze:-6,rootX:-9},"heel")],
    [.56,TP({uaF:48,faF:88,finF:132,uaB:40,faB:80,finB:122,waist:8,breath:-.4,gaze:14},"bow")],
    [.68,TP({uaF:50,faF:90,finF:138,uaB:42,faB:82,finB:128,waist:14,breath:-.7,gaze:16},"bowDeep")],
    [.80,TP({uaF:54,faF:70,finF:90,uaB:46,faB:64,finB:88,waist:-10,breath:.8,gaze:12},"heel")],
    [.92,TP({uaF:58,faF:82,finF:158,uaB:52,faB:78,finB:154,waist:10,breath:-.6,gaze:18},"bow")],
    [1,TP({uaF:56,faF:80,finF:156,uaB:50,faB:76,finB:152,waist:8,breath:-.8,gaze:16},"bow")]]},
  /* 單鞭（照片28）：勾手高在頭側、推掌肩高指尖領勁、弓步軀幹轉正 */
  tj_danbian:{flow:true,dur:1.8,keys:[
    [0,TP({uaF:56,faF:80,finF:156,uaB:50,faB:76,finB:152,waist:8,breath:-.6},"bow")],
    [.16,TP({uaF:42,faF:92,finF:140,uaB:-24,faB:-70,handB:2,finB:-30,waist:-18,breath:.6,gaze:6,weight:.55,rootX:2},"bow")],
    [.38,TP({uaF:50,faF:84,finF:155,uaB:-64,faB:-128,handB:2,finB:-35,waist:-8,breath:.2,gaze:14},"bow")],
    [.68,TP({uaF:62,faF:86,finF:162,uaB:-82,faB:-158,handB:2,finB:-28,waist:10,breath:-.7,gaze:18},"bowDeep")],
    [1,TP({uaF:60,faF:84,finF:160,uaB:-80,faB:-155,handB:2,finB:-28,waist:8,breath:-.9,gaze:16},"bowDeep")]]},
  /* 白鶴亮翅（照片7）：上手指天過頭、下手按於胯側、虛步前趾點地、重心在後 */
  tj_baihe:{flow:true,dur:1.8,keys:[
    [0,TP({uaF:60,faF:84,finF:160,uaB:-80,faB:-155,handB:2,finB:-28,waist:8,breath:-.6},"bowDeep")],
    [.18,TP({uaF:82,faF:118,finF:160,uaB:10,faB:36,finB:60,waist:-10,breath:.6,gaze:12,weight:.35,rootX:-2},"follow")],
    [.45,TP({uaF:132,faF:158,finF:172,uaB:14,faB:48,finB:68,waist:-6,breath:.9,gaze:14},"empty")],
    [.72,TP({torso:1,head:-4,uaF:150,faF:168,finF:176,uaB:18,faB:54,finB:62,waist:-4,breath:-.3,gaze:14},"empty")],
    [1,TP({torso:1,head:-4,uaF:146,faF:166,finF:174,uaB:17,faB:52,finB:62,waist:-4,breath:-.7,gaze:12},"empty")]]},
  /* 摟膝拗步（照片8–10）：跟步抱球9→上步弓步推掌耳高、摟膝手護膝8/10 */
  tj_louxi:{flow:true,dur:1.9,keys:[
    [0,TP({uaF:146,faF:166,finF:174,uaB:17,faB:52,finB:62,waist:-4,breath:-.6},"empty")],
    [.16,TP({uaF:96,faF:126,finF:150,uaB:28,faB:72,finB:96,waist:-18,breath:.6,gaze:8},"heel")],
    [.34,TP({uaF:54,faF:96,finF:110,uaB:30,faB:62,finB:80,waist:-12,breath:.9,gaze:10},"follow")],
    [.58,TP({uaF:58,faF:84,finF:158,uaB:16,faB:36,finB:55,waist:10,breath:-.4,gaze:16},"bow")],
    [.80,TP({uaF:64,faF:88,finF:164,uaB:12,faB:32,finB:48,waist:14,breath:-.7,gaze:18},"bowDeep")],
    [1,TP({uaF:62,faF:86,finF:162,uaB:13,faB:34,finB:50,waist:12,breath:-.9,gaze:16},"bowDeep")]]},
  /* 手揮琵琶（照片11）：虛步前跟、重心在後、上手鼻高下手胸前、雙掌相對如抱琵琶 */
  tj_pipa:{flow:true,dur:1.8,keys:[
    [0,TP({uaF:62,faF:86,finF:162,uaB:13,faB:34,finB:50,waist:12,breath:-.6},"bowDeep")],
    [.18,TP({uaF:56,faF:96,finF:150,uaB:34,faB:78,finB:120,waist:-12,breath:.6,gaze:12},"heel")],
    [.42,TP({uaF:68,faF:110,finF:158,uaB:38,faB:88,finB:132,waist:-6,breath:.9,gaze:14},"heel")],
    [.72,TP({uaF:72,faF:114,finF:162,uaB:40,faB:92,finB:138,waist:-4,breath:-.4,gaze:14},"heel")],
    [1,TP({uaF:70,faF:112,finF:160,uaB:39,faB:90,finB:136,waist:-4,breath:-.7,gaze:12},"heel")]]},
  /* 倒卷肱/倒攆猴（照片12–14）：退步虛步、推掌與卷肱過耳交替、轉腰帶手 */
  tj_daonian:{flow:true,dur:2.0,keys:[
    [0,TP({uaF:70,faF:112,finF:160,uaB:39,faB:90,finB:136,waist:-4,breath:-.6},"heel")],
    [.14,TP({uaF:62,faF:86,finF:160,uaB:-36,faB:116,finB:150,waist:-16,breath:.6,gaze:16},"empty")],
    [.36,TP({uaF:64,faF:88,finF:162,uaB:-44,faB:126,finB:156,waist:-18,breath:-.5,gaze:18,rootX:-10},"empty")],
    [.54,TP({uaF:84,faF:128,finF:158,uaB:54,faB:84,finB:155,waist:14,breath:.6,gaze:12},"follow")],
    [.78,TP({uaF:76,faF:138,finF:162,uaB:62,faB:88,finB:160,waist:16,breath:-.5,gaze:16,rootX:-11},"empty")],
    [1,TP({uaF:58,faF:92,finF:140,uaB:34,faB:70,finB:105,waist:-8,breath:-.8,gaze:10},"gather")]]},
  /* 雲手（照片29–32）：側行開步/並步交替、轉腰帶手、上手面高下手腹前、眼隨上手 */
  tj_yunshou:{flow:true,dur:2.2,keys:[
    [0,TP({uaF:52,faF:96,finF:130,uaB:28,faB:62,finB:85,waist:-12,breath:.6,gaze:12},"gather")],
    [.18,TP({uaF:66,faF:108,finF:150,uaB:24,faB:56,finB:70,waist:16,breath:.9,gaze:18,weight:.62,rootX:6},"open")],
    [.38,TP({uaF:58,faF:118,finF:145,uaB:48,faB:96,finB:125,waist:-8,breath:-.4,gaze:10},"gather")],
    [.58,TP({uaF:24,faF:56,finF:70,uaB:66,faB:108,finB:150,waist:-18,breath:.8,gaze:-8,weight:.38,rootX:-6},"open")],
    [.80,TP({uaF:48,faF:104,finF:135,uaB:38,faB:82,finB:110,waist:8,breath:-.5,gaze:12},"follow")],
    [1,TP({uaF:-10,faF:42,handF:3,finF:80,uaB:58,faB:86,finB:150,waist:-10,breath:-.7,gaze:14},"heel")]]},
  /* 搬攔捶（照片58–60）：拳抱腰、掌攔前58→上步弓步搬攔59→捶出胸高60、另一掌護肘 */
  tj_banlan:{flow:true,dur:1.8,keys:[
    [0,TP({uaF:-10,faF:42,handF:3,finF:80,uaB:58,faB:86,finB:150,waist:-10,breath:-.6},"heel")],
    [.18,TP({uaF:-28,faF:64,handF:3,finF:70,uaB:50,faB:92,finB:145,waist:-20,breath:.6,gaze:10},"follow")],
    [.42,TP({uaF:18,faF:66,handF:3,finF:82,uaB:60,faB:88,finB:150,waist:8,breath:.2,gaze:16},"bow")],
    [.68,TP({uaF:34,faF:78,handF:3,finF:88,uaB:62,faB:90,finB:152,waist:12,breath:-.3,gaze:18},"bow")],
    [.86,TP({uaF:62,faF:88,handF:3,finF:90,uaB:38,faB:84,finB:140,waist:16,breath:-.8,gaze:20},"bowDeep")],
    [1,TP({uaF:60,faF:86,handF:3,finF:90,uaB:37,faB:82,finB:138,waist:14,breath:-1,gaze:18},"bowDeep")]]},
  /* 如封似閉（照片61–62）：收腳跟步雙掌封閉胸前61→後坐收掌→弓步雙掌前按62 */
  tj_rufeng:{flow:true,dur:1.9,keys:[
    [0,TP({uaF:60,faF:86,handF:3,finF:90,uaB:37,faB:82,finB:138,waist:14,breath:-.6},"bowDeep")],
    [.16,TP({uaF:44,faF:96,finF:135,uaB:40,faB:92,finB:130,waist:-6,breath:.5,gaze:12,weight:.55,rootX:2},"bow")],
    [.38,TP({uaF:48,faF:108,finF:140,uaB:42,faB:116,finB:150,waist:-8,breath:-.6,gaze:10},"follow")],
    [.58,TP({uaF:42,faF:102,finF:138,uaB:36,faB:108,finB:146,waist:-10,breath:-1,gaze:8},"heel")],
    [.80,TP({uaF:56,faF:84,finF:152,uaB:50,faB:80,finB:148,waist:8,breath:.7,gaze:16},"bow")],
    [1,TP({uaF:60,faF:84,finF:160,uaB:54,faB:80,finB:156,waist:10,breath:-.3,gaze:18},"bow")]]},
  /* 十字手（照片63–64）：開步搭腕於頷下63（合呼）→分手開掌64（開吸） */
  tj_shizi:{flow:true,dur:1.9,keys:[
    [0,TP({uaF:60,faF:84,finF:160,uaB:54,faB:80,finB:156,waist:10,breath:-.4},"bow")],
    [.16,TP({uaF:72,faF:92,finF:120,uaB:66,faB:88,finB:116,waist:-14,breath:.8,gaze:10},"gather")],
    [.38,TP({uaF:58,faF:124,finF:150,uaB:52,faB:132,finB:160,waist:-6,breath:-.6,gaze:8},"open")],
    [.58,TP({uaF:62,faF:128,finF:154,uaB:56,faB:136,finB:164,waist:-4,breath:-1,gaze:8},"open")],
    [.80,TP({uaF:72,faF:90,finF:122,uaB:-58,faB:-78,finB:-118,waist:10,breath:.8,gaze:14},"open")],
    [1,TP({uaF:70,faF:88,finF:120,uaB:-56,faB:-76,finB:-116,waist:8,breath:.3,gaze:12},"open")]]},
  /* 收勢（照片65–66）：翻掌下按65→兩臂垂落並步還原66 */
  tj_shoushi:{flow:true,dur:1.8,keys:[
    [0,TP({uaF:70,faF:88,finF:120,uaB:-56,faB:-76,finB:-116,waist:8,breath:.2},"open")],
    [.20,TP({uaF:58,faF:76,finF:90,uaB:-34,faB:-20,finB:40,waist:-4,breath:-.4,gaze:8},"gather")],
    [.45,TP({uaF:38,faF:56,finF:92,uaB:32,faB:52,finB:90,waist:0,breath:-1,gaze:6},"sit")],
    [.72,TP({uaF:18,faF:28,finF:45,uaB:14,faB:24,finB:40,breath:-.6,gaze:3,rootY:3},"parallel")],
    [1,TP({torso:1,head:0,uaF:6,faF:10,finF:8,uaB:4,faB:8,finB:6,gaze:2,breath:0},"parallel")]]},
  /* DNF 敵人反應姿勢庫：後仰/浮空翻滾/倒地彈跳/擊飛旋轉（rot=全身旋轉，剪影優先） */
  reactBack:{dur:.38,keys:[[0,P({torso:-34,head:-24,uaF:-78,faF:-24,uaB:-66,thF:-26,shF:10,thB:30,rootY:5,rootX:-14,rot:-13})],
    [.45,P({torso:-46,head:-32,uaF:-98,faF:-38,uaB:-84,thF:-36,thB:40,rootY:7,rootX:-22,rot:-20})],
    [1,P({torso:-10,uaF:-30,rootX:-6,rot:-4})]]},
  reactTumble:{dur:.72,keys:[[0,P({torso:-30,uaF:-90,uaB:-70,thF:52,shF:-70,thB:-34,shB:-40,rootY:-6,rot:-40})],
    [.35,P({torso:-54,uaF:-124,uaB:-98,thF:74,shF:-90,thB:-54,rootY:-14,rot:-152})],
    [.7,P({torso:-66,uaF:-106,uaB:-86,thF:62,shF:-78,thB:-46,rootY:-8,rot:-264})],
    [1,P({torso:-74,uaF:-98,uaB:-80,thF:64,shF:-78,thB:24,rootY:42,rot:-350})]]},
  reactSpin:{dur:.62,keys:[[0,P({torso:26,uaF:112,uaB:-82,thF:50,thB:-50,rootY:-4,rot:38})],
    [.4,P({torso:40,uaF:136,uaB:-108,thF:66,thB:-66,rootY:-12,rot:170})],
    [.75,P({torso:32,uaF:120,uaB:-94,thF:56,thB:-56,rootY:-4,rot:288})],
    [1,P({torso:14,uaF:76,uaB:-50,thF:36,thB:-36,rootY:10,rot:356})]]},
  reactBounce:{dur:.78,keys:[[0,P({torso:-80,head:-36,uaF:-102,faF:-50,uaB:-86,thF:68,shF:-82,thB:28,rootY:30,rot:-16})],
    [.28,P({torso:-90,head:-42,uaF:-114,uaB:-96,thF:76,shF:-90,thB:34,rootY:52,rot:-23})],
    [.52,P({torso:-70,head:-28,uaF:-88,uaB:-70,thF:56,shF:-66,thB:20,rootY:33,rot:-10})],
    [.76,P({torso:-86,head:-38,uaF:-106,uaB:-90,thF:72,shF:-86,thB:30,rootY:50,rot:-21})],
    [1,P({torso:-80,head:-36,uaF:-96,uaB:-78,thF:62,shF:-76,thB:26,rootY:46,rot:-18})]]},
};
/* ===== 全武學招式剪影庫（太極/拳掌同標準推及其他武學） =====
   做法：步型庫（弓步拉滿/虛步點地/馬步沉身/滑鏟/踢腿…）× 動作原語庫
   （突刺/橫斬/回斬/縱劈/上挑/迴旋/掃堂/擲出/扇揮/撐傘/雙刀交叉/繩鏢弧甩/
   響指/召喚/治療/架勢/狂飲/居合收刀…）× 逐套武學風味（幅度/前傾/沉身/速度）。
   每套武學逐招定義：輕擊連段每段原語不同（剪影分明）、重擊沉身蓄勢、
   武學技/特殊技/派生/絕學各自招牌原語、蓄力與待機專屬架勢。
   基礎武學依 23 種武器文法同樣生成（劍點刺/刀大開大合/槍突刺旋槍/棍掃掄/
   鞭繩鏢弧線/扇傘開合/雙刀交叉/錘斧重砸…）。全部帶蓄—爆—停曲線與命中定格。 */
const SKEL_STANCE={
  bow:{thF:52,shF:16,thB:-38,shB:-40,rootY:11,rootX:10,weight:.74,toeF:0,toeB:34},
  bowDeep:{thF:58,shF:20,thB:-42,shB:-44,rootY:14,rootX:13,weight:.8,toeF:0,toeB:42},
  lunge:{thF:62,shF:24,thB:-46,shB:-48,rootY:15,rootX:18,weight:.84,toeF:0,toeB:50},
  open:{thF:42,shF:8,thB:-42,shB:-8,rootY:8,rootX:0,weight:.5,toeF:0,toeB:0},
  horse:{thF:44,shF:-16,thB:-44,shB:-16,rootY:17,rootX:0,weight:.5,toeF:0,toeB:0},
  empty:{thF:46,shF:-2,thB:-32,shB:-14,rootY:4,rootX:-9,weight:.13,toeF:56,toeB:0},
  heel:{thF:42,shF:6,thB:-30,shB:-18,rootY:6,rootX:-7,weight:.2,toeF:-36,toeB:0},
  back:{thF:30,shF:-8,thB:-36,shB:-32,rootY:9,rootX:-13,weight:.24,toeF:42,toeB:0},
  low:{thF:50,shF:-30,thB:-38,shB:-50,rootY:19,rootX:4,weight:.62,toeF:0,toeB:40},
  slide:{thF:70,shF:-14,thB:-46,shB:38,rootY:28,rootX:22,weight:.7,toeF:-20,toeB:56},
  kick:{thF:88,shF:84,thB:-15,shB:-25,rootY:3,rootX:10,weight:.05,toeF:60,toeB:0},
  sweepLeg:{thF:76,shF:68,thB:-30,shB:-52,rootY:25,rootX:6,weight:.15,toeF:44,toeB:0},
  air:{thF:40,shF:-54,thB:2,shB:-60,rootY:-2,rootX:6,weight:.5,toeF:48,toeB:48},
  kneel:{thF:34,shF:-62,thB:-20,shB:-72,rootY:31,rootX:-2,weight:.6,toeF:0,toeB:52},
  tall:{thF:18,shF:4,thB:-18,shB:-4,rootY:-1,rootX:0,weight:.5,toeF:0,toeB:0},
  gather:{thF:24,shF:-6,thB:-24,shB:-6,rootY:7,rootX:0,weight:.5,toeF:0,toeB:0}
};
/* 原語：[時長, 蓄勢步型, 命中步型, 蓄勢上身, 命中上身, 選項]
   上身角度：ua 肩（90前平舉/0下垂/負後擺/180上舉）、fa 肘前臂絕對角
   （武器角=90-fa+wrist：劍身與前臂成線，fa90武器水平前指、fa>90前上、fa<90前下；
   wrist 為腕翻偏移，居合納刀 wrist≈160 使刃口朝後收腰側）、waist 腰胯扭轉。 */
const SKEL_PRIM={
  thrust:[.36,"back","lunge",{torso:2,waist:-26,uaF:30,faF:124,uaB:36,faB:118,head:-4},
    {torso:22,head:6,waist:28,uaF:90,faF:92,wrist:0,uaB:-52,faB:26,rootX:24,gaze:20}],
  thrustLow:[.36,"bow","bowDeep",{torso:8,waist:-22,uaF:22,faF:104,uaB:30,faB:100},
    {torso:30,head:10,waist:26,uaF:62,faF:66,wrist:0,uaB:-50,faB:16,rootX:26,rootY:16,gaze:16}],
  thrustHigh:[.36,"empty","bow",{torso:-4,waist:-24,uaF:44,faF:140,uaB:20,faB:96,head:-8},
    {torso:16,head:-2,waist:28,uaF:110,faF:106,wrist:0,uaB:-62,faB:12,rootX:24,gaze:22}],
  dashThrust:[.44,"back","lunge",{torso:0,waist:-30,uaF:24,faF:130,uaB:40,faB:110,rootX:-10},
    {torso:30,head:10,waist:32,uaF:92,faF:90,wrist:0,uaB:-64,faB:14,rootX:36,gaze:22}],
  hSlash:[.38,"back","lunge",{torso:-10,head:-8,waist:-36,uaF:-104,faF:-104,wrist:0,uaB:48,faB:72,rootX:-8,gaze:16},
    {torso:24,head:7,waist:34,uaF:92,faF:74,wrist:-4,uaB:-56,faB:14,rootX:26,gaze:20}], /* 過頭大弧→斜下 20°，前腳墊步送肩 */
  backSlash:[.38,"bow","back",{torso:16,waist:30,uaF:102,faF:134,uaB:-40,faB:24},
    {torso:-10,head:-6,waist:-34,uaF:-62,faF:-38,wrist:-14,uaB:58,faB:74,rootX:-16,gaze:-8}],
  chop:[.42,"back","lunge",{torso:-18,head:-10,waist:-22,uaF:-128,faF:-118,wrist:-6,uaB:42,faB:58,rootX:-10,gaze:16},
    {torso:36,head:12,waist:24,uaF:100,faF:46,wrist:-2,uaB:-66,faB:8,rootX:28,rootY:16,gaze:18}], /* 劍過頭頂後仰→墊步弓步斜劈至前下 46° */
  chopLow:[.5,"back","horse",{torso:-20,head:-12,waist:-18,uaF:-132,faF:-122,wrist:-6,uaB:46,faB:62,rootX:-10,gaze:14},
    {torso:44,head:16,waist:18,uaF:78,faF:12,wrist:0,uaB:-72,faB:0,rootX:24,rootY:22,gaze:14}],
  upper:[.4,"low","bow",{torso:26,head:10,waist:-18,uaF:24,faF:12,wrist:2,uaB:36,faB:72,rootX:-4,rootY:20,gaze:18},
    {torso:-16,head:-12,waist:24,uaF:132,faF:156,wrist:8,uaB:-58,faB:6,rootX:22,rootY:0,gaze:24}], /* 低身劍尖前下→墊步上挑過頭 */
  spinSlash:{dur:.52,keys:[[0,"open",{torso:-8,waist:-38,uaF:-74,faF:-30,uaB:52,faB:78,head:-8}],
    [.34,"bow",{torso:14,waist:6,uaF:88,faF:96,wrist:20,uaB:-40,faB:30,rootX:16,gaze:18}],
    [.58,"open",{torso:18,head:6,waist:38,uaF:-58,faF:-44,wrist:-16,uaB:66,faB:88,rootX:24,gaze:10}],
    [.8,"bowDeep",{torso:22,waist:18,uaF:92,faF:118,wrist:14,uaB:-52,faB:20,rootX:28,gaze:20}],
    [1,"bow",{torso:10,waist:2,uaF:54,faF:74,uaB:-22,faB:34,rootX:18}]]},
  sweepLow:[.44,"bow","slide",{torso:12,waist:-26,uaF:-48,faF:-8,uaB:40,faB:60},
    {torso:38,head:12,waist:30,uaF:60,faF:26,wrist:0,uaB:-58,faB:8,rootX:24,gaze:16}],
  throwPose:[.42,"back","lunge",{torso:-10,head:-8,waist:-30,uaF:-88,faF:-64,uaB:48,faB:80,rootX:-8},
    {torso:26,head:8,waist:30,uaF:98,faF:112,wrist:24,uaB:-58,faB:18,rootX:26,gaze:22}],
  retreatSlash:[.46,"bow","back",{torso:14,waist:24,uaF:92,faF:120,uaB:-36,faB:30,rootX:8},
    {torso:-8,head:-6,waist:-30,uaF:-70,faF:-42,wrist:-12,uaB:62,faB:84,rootX:-30,gaze:14}],
  leapSmash:[.52,"air","low",{torso:-14,head:-10,waist:-14,uaF:-128,faF:-84,uaB:40,faB:56,rootY:-6},
    {torso:40,head:14,waist:18,uaF:82,faF:22,wrist:0,uaB:-66,faB:6,rootX:18,rootY:20,gaze:16}],
  shoulder:[.46,"back","lunge",{torso:8,waist:-24,uaF:36,faF:96,uaB:-44,faB:30,rootX:-12},
    {torso:40,head:14,waist:26,uaF:34,faF:104,wrist:0,uaB:-72,faB:6,rootX:34,gaze:18}],
  kickPose:[.48,"bow","kick",{torso:10,waist:-18,uaF:52,faF:96,uaB:24,faB:72,rootX:2},
    {torso:-16,head:-8,waist:-20,uaF:-56,faF:12,uaB:68,faB:100,rootX:14,gaze:20}],
  slidePose:[.5,"bow","slide",{torso:16,waist:-20,uaF:64,faF:72,uaB:-30,faB:36},
    {torso:42,head:12,waist:24,uaF:-48,faF:24,wrist:0,uaB:60,faB:80,rootX:34,gaze:18}],
  sheathe:{dur:.5,keys:[[0,"back",{torso:14,head:5,waist:-24,uaF:-26,faF:82,wrist:158,dropF:6,uaB:-12,faB:56,dropB:5,thF:46,shF:-32,thB:-42,shB:-44,toeF:44,rootX:-12,rootY:15,weight:.24,gaze:21}],
    [.3,"back",{torso:17,head:6,waist:-27,uaF:-24,faF:85,wrist:158,dropF:6,uaB:-10,faB:59,dropB:5,thF:48,shF:-34,thB:-44,shB:-46,toeF:46,rootX:-14,rootY:17,weight:.22,gaze:22}], /* 半蹲沉氣納刀腰側 */
    [.52,"lunge",{torso:32,head:10,waist:34,uaF:94,faF:94,wrist:0,uaB:-66,faB:10,rootX:38,gaze:24}],
    [.74,"lunge",{torso:34,head:10,waist:36,uaF:96,faF:98,wrist:6,uaB:-70,faB:6,rootX:42,gaze:24}],
    [1,"bow",{torso:12,waist:4,uaF:40,faF:66,uaB:-18,faB:40,rootX:24}]]},
  /* 扇：開合揮灑，虛步點地、腕翻送風 */
  fanWave:[.4,"empty","bow",{torso:-4,waist:-30,uaF:-58,faF:6,wrist:-30,uaB:36,faB:88,head:-6},
    {torso:14,head:4,waist:30,uaF:80,faF:128,wrist:38,uaB:-62,faB:-24,rootX:16,gaze:20}],
  fanFlickUp:[.4,"bow","empty",{torso:16,waist:-14,uaF:30,faF:34,wrist:-20,uaB:28,faB:84,rootY:14},
    {torso:-12,head:-12,waist:20,uaF:126,faF:162,wrist:30,uaB:-58,faB:-16,rootX:10,gaze:24}],
  fanSweepLow:[.42,"open","low",{torso:2,waist:-28,uaF:-52,faF:-16,wrist:-24,uaB:42,faB:78},
    {torso:32,head:10,waist:28,uaF:64,faF:52,wrist:26,uaB:-54,faB:6,rootX:18,gaze:16}],
  fanOpen:[.54,"gather","open",{torso:10,head:8,waist:0,uaF:36,faF:96,wrist:0,uaB:36,faB:96,rootY:10},
    {torso:-12,head:-14,waist:14,uaF:122,faF:164,wrist:22,uaB:-74,faB:-30,rootX:8,gaze:24}],
  /* 傘：傘尖刺/傘面撐開/旋傘 */
  umbSlash:[.38,"open","bowDeep",{torso:-4,waist:-32,uaF:-62,faF:-14,wrist:-18,uaB:40,faB:70,head:-6},
    {torso:18,head:6,waist:30,uaF:86,faF:118,wrist:26,uaB:-52,faB:14,rootX:18,gaze:20}],
  umbOpen:[.54,"gather","bow",{torso:8,head:6,waist:-8,uaF:44,faF:84,wrist:-10,uaB:30,faB:80,rootY:10},
    {torso:-10,head:-12,waist:16,uaF:100,faF:156,wrist:-34,uaB:-66,faB:-22,rootX:12,gaze:22}],
  /* 雙刀/雙持：左右交替與交叉 */
  dualF:[.34,"open","bowDeep",{torso:-4,waist:-30,uaF:-64,faF:-28,uaB:64,faB:104,head:-6},
    {torso:20,head:6,waist:30,uaF:88,faF:120,wrist:14,uaB:18,faB:128,rootX:20,gaze:20}],
  dualB:[.34,"bow","bowDeep",{torso:14,waist:28,uaF:84,faF:122,uaB:-58,faB:-20},
    {torso:-6,head:-4,waist:-32,uaF:16,faF:132,uaB:92,faB:116,wrist:14,rootX:22,gaze:20}],
  crossDual:[.44,"open","lunge",{torso:-8,waist:-20,uaF:-56,faF:-96,uaB:72,faB:150,head:-8},
    {torso:24,head:8,waist:18,uaF:90,faF:124,wrist:18,uaB:88,faB:58,wristB:0,rootX:26,gaze:22}],
  /* 繩鏢/鞭/流星：弧線甩出、纏繞拉回 */
  whipArc:[.44,"back","bowDeep",{torso:-12,head:-8,waist:-32,uaF:-100,faF:-126,wrist:-44,uaB:46,faB:78,rootX:-8},
    {torso:24,head:8,waist:32,uaF:74,faF:100,wrist:58,uaB:-54,faB:16,rootX:20,gaze:22}],
  whipLow:[.42,"open","low",{torso:4,waist:-30,uaF:-72,faF:-60,wrist:-36,uaB:42,faB:72},
    {torso:34,head:12,waist:28,uaF:52,faF:40,wrist:44,uaB:-58,faB:8,rootX:18,gaze:16}],
  whipWrap:{dur:.56,keys:[[0,"back",{torso:-8,waist:-30,uaF:-92,faF:-110,wrist:-40,uaB:44,faB:76,rootX:-6}],
    [.36,"lunge",{torso:22,head:8,waist:28,uaF:90,faF:90,wrist:36,uaB:-50,faB:20,rootX:24,gaze:22}],
    [.62,"bow",{torso:6,waist:6,uaF:64,faF:118,wrist:10,uaB:30,faB:96,rootX:8,gaze:18}],
    [.82,"back",{torso:-12,head:-6,waist:-24,uaF:24,faF:132,uaB:52,faB:110,rootX:-18,gaze:14}],
    [1,"bow",{torso:6,waist:0,uaF:48,faF:82,uaB:-16,faB:44,rootX:2}]]},
  /* 非攻擊招牌：指向定身/召喚/治療/護盾/聚怪/引爆/響指/狂飲/醉臥 */
  pointPose:[.56,"gather","tall",{torso:8,waist:-12,uaF:40,faF:110,uaB:24,faB:84,head:4},
    {torso:2,head:-2,waist:18,uaF:94,faF:94,wrist:0,uaB:-64,faB:-18,rootX:10,gaze:24}],
  summonPose:[.6,"gather","open",{torso:14,head:12,waist:0,uaF:24,faF:72,uaB:24,faB:72,rootY:12},
    {torso:-14,head:-14,waist:0,uaF:126,faF:156,uaB:126,faB:156,rootX:0,gaze:20}],
  summonLow:[.6,"gather","kneel",{torso:16,head:12,waist:0,uaF:30,faF:80,uaB:30,faB:80,rootY:12},
    {torso:30,head:14,waist:0,uaF:82,faF:64,uaB:82,faB:64,rootX:10,gaze:14}],
  healPose:[.6,"gather","empty",{torso:16,head:14,waist:0,uaF:20,faF:84,uaB:20,faB:84,rootY:10},
    {torso:6,head:6,waist:10,uaF:52,faF:122,uaB:52,faB:122,rootX:6,gaze:8}],
  shieldPose:[.56,"open","horse",{torso:10,waist:0,uaF:30,faF:80,uaB:30,faB:80,rootY:10},
    {torso:4,head:-4,waist:0,uaF:58,faF:102,uaB:58,faB:102,rootX:0,gaze:20}],
  gatherPose:{dur:.6,keys:[[0,"open",{torso:-6,waist:0,uaF:96,faF:96,uaB:96,faB:96,head:-6}],
    [.4,"horse",{torso:10,head:6,waist:0,uaF:56,faF:124,uaB:56,faB:124,rootY:16,gaze:16}],
    [.68,"horse",{torso:16,head:8,waist:0,uaF:34,faF:138,uaB:34,faB:138,rootY:18,gaze:14}],
    [1,"bow",{torso:8,waist:0,uaF:50,faF:86,uaB:20,faB:70,rootX:4}]]},
  burstPose:[.54,"gather","open",{torso:18,head:12,waist:0,uaF:26,faF:88,uaB:26,faB:88,rootY:14},
    {torso:-18,head:-16,waist:0,uaF:-98,faF:-40,uaB:-98,faB:-40,rootX:0,gaze:16}],
  snapPose:[.5,"bow","empty",{torso:10,waist:-16,uaF:36,faF:104,uaB:28,faB:88,head:4},
    {torso:-8,head:-10,waist:16,uaF:108,faF:150,wrist:52,uaB:-60,faB:-20,rootX:8,gaze:22}],
  drinkPose:[.62,"bow","back",{torso:12,head:8,waist:-10,uaF:44,faF:96,uaB:-24,faB:36},
    {torso:-18,head:-22,waist:8,uaF:98,faF:172,uaB:-70,faB:-24,rootX:-10,gaze:6}],
  drunkFall:{dur:.7,keys:[[0,"bow",{torso:14,head:8,waist:-12,uaF:72,faF:84,uaB:-34,faB:40}],
    [.42,"sweepLeg",{torso:-34,head:-18,waist:14,uaF:-72,faF:-30,uaB:-52,faB:-6,rootY:30,rootX:12,gaze:8}],
    [.7,"sweepLeg",{torso:-46,head:-24,waist:18,uaF:-86,faF:-42,uaB:-62,faB:-16,rootY:38,rootX:16,gaze:4}],
    [1,"low",{torso:-20,head:-12,waist:8,uaF:-40,faF:10,uaB:-30,faB:20,rootY:24,rootX:10}]]},
  palmPush:[.46,"open","bowDeep",{torso:6,waist:-16,uaF:34,faF:122,handF:1,finF:150,uaB:34,faB:122,handB:1,finB:150},
    {torso:22,head:8,waist:14,uaF:86,faF:88,handF:1,finF:90,uaB:82,faB:86,handB:1,finB:90,rootX:24,gaze:20}],
  eagleClaw:[.44,"empty","bowDeep",{torso:2,waist:-24,uaF:58,faF:118,wrist:20,uaB:-66,faB:-30,head:-6},
    {torso:20,head:6,waist:26,uaF:98,faF:136,wrist:34,uaB:-58,faB:4,rootX:22,gaze:22}]
};
/* 架勢（蓄力/待機循環）：[步型, 上身]，呼吸微沉微起 */
const SKEL_GUARD={
  sword:["tall",{torso:5,head:-2,waist:-12,uaF:46,faF:96,wrist:-12,dropF:5,uaB:-44,faB:-6,dropB:3,gaze:20}], /* 閒置：沉肩肘微屈、劍身與前臂成線、劍尖前上微指敵 */
  swordCharge:["back",{torso:14,head:5,waist:-25,uaF:-27,faF:83,wrist:160,dropF:6,uaB:-13,faB:57,dropB:5,thF:47,shF:-33,thB:-43,shB:-45,toeF:45,rootY:10,weight:.23,gaze:22}], /* 蓄力：半蹲沉氣、劍收腰側如居合納刀、重心後坐 */
  swordLow:["low",{torso:16,head:6,waist:-18,uaF:32,faF:90,wrist:-10,dropF:5,uaB:36,faB:88,rootY:12,gaze:22}],
  spear:["bow",{torso:8,head:0,waist:-10,uaF:46,faF:168,uaB:30,faB:96,gaze:20}],
  spearHorse:["horse",{torso:10,head:2,waist:0,uaF:52,faF:104,uaB:36,faB:84,gaze:20}],
  fan:["empty",{torso:0,head:-6,waist:-16,uaF:56,faF:118,wrist:24,uaB:-58,faB:-20,gaze:20}],
  fanHeal:["empty",{torso:6,head:6,waist:-8,uaF:44,faF:116,uaB:44,faB:116,gaze:10}],
  umb:["bow",{torso:4,head:-4,waist:-12,uaF:62,faF:140,wrist:-24,uaB:-48,faB:-10,gaze:20}],
  umbOpen:["empty",{torso:-6,head:-10,waist:10,uaF:96,faF:156,wrist:-34,uaB:-62,faB:-20,gaze:22}],
  dual:["open",{torso:10,head:2,waist:-12,uaF:54,faF:110,uaB:30,faB:128,gaze:20}],
  dualCross:["horse",{torso:12,head:4,waist:0,uaF:64,faF:140,uaB:64,faB:44,gaze:22}],
  whip:["back",{torso:6,head:0,waist:-18,uaF:-36,faF:-70,wrist:-30,uaB:44,faB:88,gaze:20}],
  whipSpin:["open",{torso:2,head:-8,waist:-10,uaF:112,faF:158,wrist:44,uaB:-52,faB:-12,gaze:22}],
  fist:["bow",{torso:12,head:2,waist:-14,uaF:30,faF:132,handF:3,uaB:26,faB:130,handB:3,gaze:20}],
  eagle:["empty",{torso:6,head:-4,waist:-16,uaF:64,faF:124,wrist:24,uaB:-70,faB:-34,gaze:22}],
  drunk:["back",{torso:14,head:10,waist:12,uaF:38,faF:104,uaB:-44,faB:20,gaze:10}],
  dao:["horse",{torso:12,head:2,waist:-12,uaF:34,faF:96,uaB:-36,faB:30,gaze:20}],
  daoLow:["low",{torso:20,head:8,waist:-18,uaF:30,faF:92,wrist:-10,dropF:5,uaB:38,faB:90,rootY:12,gaze:22}],
  daoCharge:["back",{torso:15,head:6,waist:-27,uaF:-28,faF:84,wrist:162,dropF:6,uaB:-14,faB:58,dropB:5,thF:48,shF:-34,thB:-44,shB:-46,toeF:45,rootY:9,weight:.22,gaze:22}], /* 斬雪居合：半蹲沉氣納刀腰側 */
  heavy:["horse",{torso:16,head:4,waist:-10,uaF:28,faF:84,uaB:22,faB:76,gaze:20}],
  staff:["bow",{torso:8,head:0,waist:-12,uaF:52,faF:112,uaB:34,faB:88,gaze:20}],
  soft:["back",{torso:8,head:0,waist:-16,uaF:-28,faF:-56,wrist:-26,uaB:42,faB:86,gaze:20}]
};
/* 逐套定義：f=風味（amp 幅度/lean 前傾/sink 沉身/spd 速度），
   light 每段原語依招名文法區分；heavy/martial/special/derive/ult 招牌原語 */
const SKEL_ART_DEF={
  wumingJian:{w:"jian",f:{amp:1.05,lean:-2,spd:1.05},light:["hSlash","upper","thrust","backSlash"],
    heavy:"chop",martial:"dashThrust",special:"retreatSlash",derive:"spinSlash",ult:"summonPose",
    charge:"swordCharge",idle:"sword",note:"閒置劍尖前上指敵、蓄力半蹲沉氣居合納刀、揮劍過頭大弧墊步斜劈；劍輕靈點刺：橫斬→上挑→突刺→回斬，飛劍身隨劍突進，退亦有方後躍回斬"},
  jiuhengJian:{w:"jian",f:{amp:1.1,lean:6,sink:4,spd:1.12},light:["thrust","hSlash","upper","thrustLow"],
    heavy:"chopLow",martial:"dashThrust",special:"burstPose",derive:"spinSlash",ult:"burstPose",
    charge:"swordCharge",idle:"swordLow",note:"閒置低身劍尖水平、蓄力半蹲沉氣居合納刀、揮劍過頭大弧墊步斜劈；貼身疾刺疊層：疾刺→橫斬→上挑→回刺低身，後閃血爆張臂爆發"},
  wumingQiang:{w:"qiang",f:{amp:1.05,spd:1},light:["thrust","spinSlash","thrustLow"],
    heavy:["thrust",{amp:1.25}],martial:"pointPose",special:"spinSlash",derive:"dashThrust",ult:"upper",
    charge:"spear",idle:"spear",note:"槍突刺旋槍：扎喉直貫→橫攔迴旋→回馬拿槍低刺，定身槍勢指向靜止"},
  jingshenQiang:{w:"qiang",f:{amp:1.12,lean:2,spd:1.1},light:["thrust","hSlash","upper","chop"],
    heavy:"chopLow",martial:"spinSlash",special:["spinSlash",{amp:1.3}],derive:"thrust",ult:"spinSlash",
    charge:"spear",idle:"spear",note:"舞槍連段：扎→掃→挑→劈四段剪影全異，舞槍驚神迴旋不止"},
  fengleiQiang:{w:"qiang",f:{amp:1.15,lean:4,sink:6,spd:.92},light:["thrust","hSlash","upper"],
    heavy:"chopLow",martial:"chopLow",special:"kickPose",derive:"chop",ult:"chopLow",
    charge:"spearHorse",idle:"spearHorse",note:"重勢坦克：馬步沉身扎掃挑，迴旋踢高踢下砸，摧鼓震天砸地"},
  xuanfengQiang:{w:"qiang",f:{amp:1.1,lean:4,spd:1.08},light:["thrust","hSlash","chop","upper"],
    heavy:"dashThrust",martial:"gatherPose",special:"throwPose",derive:"thrust",ult:"dashThrust",
    charge:"spear",idle:"spear",note:"強攻破陣：扎掃崩挑，轉槍聚攏收槍聚怪，擲槍閃身全伸展擲出"},
  quyeQiang:{w:"qiang",f:{amp:.95,lean:-2,sink:5,spd:.95},light:["hSlash","backSlash","thrust"],
    heavy:"chopLow",martial:"shieldPose",special:"spinSlash",derive:"upper",ult:"shieldPose",
    charge:"spearHorse",idle:"spearHorse",note:"守禦架勢：攔槍橫格→拿槍回撥→扎槍反擊，立架馬步沉身不動如山"},
  zhibiShan:{w:"shan",f:{amp:1,lean:-3,spd:1.02},light:["fanWave","fanFlickUp","fanSweepLow"],
    heavy:"spinSlash",martial:"fanOpen",special:"upper",derive:"fanWave",ult:"fanOpen",
    charge:"fan",idle:"fan",note:"扇開合風刃：橫揮→上挑腕→低掃三段風刃，風牆騰空開扇舉高"},
  yaodianShan:{w:"shan",f:{amp:.92,lean:0,spd:.94},light:["fanWave","fanSweepLow","fanFlickUp","fanOpen"],
    heavy:"healPose",martial:"summonPose",special:"healPose",derive:"fanWave",ult:"healPose",
    charge:"fanHeal",idle:"fanHeal",note:"水袖治療：四段水袖揮灑方向各異，重擊特殊皆收袖治療，召喚水人雙臂舉高"},
  caoyeShan:{w:"shan",f:{amp:1.08,lean:3,spd:1.06},light:["fanFlickUp","fanWave","fanSweepLow"],
    heavy:"spinSlash",martial:"fanOpen",special:"dashThrust",derive:"fanWave",ult:"fanOpen",
    charge:"fan",idle:"fan",note:"風場瞬移：扇揮上挑低掃，旋風扇迴旋，周身風場開扇，瞬移揮扇弓步前送"},
  sanJichu:{w:"san",f:{amp:1,spd:1},light:["umbSlash","thrust","spinSlash"],
    heavy:["spinSlash",{amp:1.25}],martial:"thrust",special:"retreatSlash",derive:"umbSlash",ult:"umbOpen",
    charge:"umb",idle:"umb",note:"傘基礎文法：傘擊橫掃→袖劍突刺→傘旋掃迴旋，遮天蔽日撐傘舉高"},
  chunseSan:{w:"san",f:{amp:1.06,lean:-2,spd:1.04},light:[["umbSlash",{lean:-6}],"thrustHigh",["spinSlash",{amp:1.2}]],
    heavy:"spinSlash",martial:"throwPose",special:"umbOpen",derive:"fanWave",ult:"umbOpen",
    charge:"umbOpen",idle:"umb",note:"春色近身傘擊同基礎但幅度放大，飛花勁擲花，脫手傘撐開，蓄力升空撐傘虛步"},
  yinhunSan:{w:"san",f:{amp:.95,lean:0,spd:.96},light:["throwPose","fanWave","whipLow"],
    heavy:"spinSlash",martial:"throwPose",special:"healPose",derive:"throwPose",ult:"healPose",
    charge:"umb",idle:"umb",note:"引魂飛花遠程：擲花→揮扇→低甩三段投射，擲傘增傷全伸展，脫手治療收傘抱懷"},
  youchunSan:{w:"san",f:{amp:1.12,lean:4,spd:1.12},light:["backSlash",["thrust",{amp:1.2}],"spinSlash"],
    heavy:["spinSlash",{amp:1.2}],martial:"burstPose",special:"umbOpen",derive:"dashThrust",ult:"spinSlash",
    charge:"umb",idle:"umb",note:"迴旋幻影：傘擊袖劍旋掃，葬花狀態張臂，撐傘旋轉，幻影換位突進"},
  sangouDao:{w:"shuangdao",f:{amp:1.12,lean:6,sink:3,spd:1.14},light:["dualF","dualB","crossDual","spinSlash",["crossDual",{amp:1.3,sink:6}]],
    heavy:"crossDual",martial:"spinSlash",special:"kickPose",derive:"crossDual",ult:"burstPose",
    charge:"dualCross",idle:"dual",note:"雙刀交叉：左斬→右斬→交叉→旋身→收刀斷罪交叉，五段全異，嗔焰點燃交叉胸前"},
  duanshuiDao:{w:"shuangdao",f:{amp:1.08,lean:8,sink:5,spd:1.06},light:["dualF","dualB","crossDual","backSlash"],
    heavy:"spinSlash",martial:"upper",special:"sheathe",derive:"sheathe",ult:"sheathe",
    charge:"dual",idle:"drunk",note:"醉刀：左右交叉回身，躍起挑擊上挑，拔刀突進居合收刀→瞬斬，待機醉態搖晃"},
  youchenBiao:{w:"shengbiao",f:{amp:1.05,lean:3,spd:1.02},light:["whipArc","whipLow","whipWrap"],
    heavy:["whipArc",{amp:1.3,sink:5}],martial:"whipWrap",special:"summonLow",derive:"whipArc",ult:"summonLow",
    charge:"whipSpin",idle:"whip",note:"繩鏢弧線：高弧甩→低弧掃→纏繞拉回，拉拽收繩，召喚鼠鼠蹲身招手"},
  xingyunBiao:{w:"shengbiao",f:{amp:1.02,lean:1,spd:1.05},light:["whipArc","whipWrap","whipLow"],
    heavy:["whipArc",{amp:1.25}],martial:"spinSlash",special:"snapPose",derive:"whipArc",ult:"snapPose",
    charge:"whipSpin",idle:"whip",note:"失魂引爆：弧甩纏繞低掃，攝魂橫掃迴旋，響指引爆單手高舉打響指"},
  suotianBiao:{w:"shengbiao",f:{amp:1.1,lean:5,sink:4,spd:1},light:["whipLow","whipArc","whipWrap"],
    heavy:["whipArc",{amp:1.3}],martial:"slidePose",special:"gatherPose",derive:"whipWrap",ult:"gatherPose",
    charge:"whipSpin",idle:"whip",note:"聚怪縛足：低甩高弧纏拉，滑鏟下踢貼地，繩圈聚怪雙臂收繩"},
  chuixiangQuan:{w:"shoujia",f:{amp:1.08,lean:-2,spd:1.04},light:["fist1","fist2","fist4","fist5","fist6","eagleClaw"],
    heavy:"dashThrust",martial:"leapSmash",special:"palmPush",derive:"upper",ult:"eagleClaw",
    charge:"eagle",idle:"eagle",note:"鷹隼拳：直拳擺拳勾拳肘擊衝拳（DNF剪影）收鷹爪，躍起砸拳，四道拳風雙掌前按"},
  xuanshenQuan:{w:"shoujia",f:{amp:1.02,lean:8,sink:5,spd:.96,sway:10},light:["fist1","fist2","fist3","fist4","fist5","fist6"],
    heavy:"spinSlash",martial:"shoulder",special:"drunkFall",derive:"sweepLow",ult:"drunkFall",
    charge:"drunk",idle:"drunk",note:"醉拳地趟：拳掌六段帶醉態搖晃，鐵山靠肩撞，醉臥倒地掃腿"},
  jiehuDao:{w:"dao",f:{amp:1.18,lean:5,sink:7,spd:.9},light:["hSlash","chop","chopLow"],
    heavy:"chopLow",martial:"shieldPose",special:"gatherPose",derive:"chop",ult:"chop",
    charge:"dao",idle:"dao",note:"刀大開大合：橫掃→回劈→沉劈，護盾馬步抱刀，吸附聚怪收刀聚敵"},
  pozhenDao:{w:"dao",f:{amp:1.16,lean:7,sink:7,spd:.92},light:["chop","hSlash","spinSlash"],
    heavy:"chopLow",martial:"shoulder",special:"shieldPose",derive:"shoulder",ult:"chopLow",
    charge:"dao",idle:"dao",note:"破陣重刀：掃劈橫掃回身劈，衝鋒肩撞破陣，鐵衣馬步沉身"},
  zhanxueDao:{w:"dao",f:{amp:1.1,lean:9,sink:5,spd:1.14},light:["hSlash","thrust","backSlash","sheathe"],
    heavy:"dashThrust",martial:"slidePose",special:"dashThrust",derive:"slidePose",ult:"slidePose",
    charge:"daoCharge",idle:"daoLow",note:"閒置低身刀尖水平、蓄力半蹲沉氣納刀腰側；居合滑鏟：橫斬突刺回斬收刀，滑鏟貼地，瞬身刀光弓步瞬斬"}
};
/* 基礎武學：23 種武器文法（十八般＋扇/傘/繩鏢/手甲/雙刀） */
const SKEL_BASE_DEF={
  dao:{f:{amp:1.18,lean:6,sink:5,spd:.92},light:["chop","hSlash","upper"],heavy:"chopLow",martial:"spinSlash",special:"retreatSlash",derive:"chop",charge:"dao",idle:"dao",note:"刀：迎風劈→橫掃千軍→回身撩斬，大開大合"},
  qiang:{f:{amp:1.05,spd:.98},light:["thrust","spinSlash","thrustLow"],heavy:"dashThrust",martial:"thrust",special:"retreatSlash",derive:"thrust",charge:"spear",idle:"spear",note:"槍：扎喉→橫攔→回馬拿槍，突刺旋槍"},
  jian:{f:{amp:1,lean:-2,spd:1.08},light:["thrust","upper","backSlash"],heavy:"thrustHigh",martial:"dashThrust",special:"retreatSlash",derive:"hSlash",charge:"swordCharge",idle:"sword",note:"劍：閒置劍尖前上指敵、蓄力半蹲沉氣居合納刀、白虹刺日→挑簾上挑→回風挽劍，輕靈點刺"},
  ji:{f:{amp:1.12,lean:4,sink:4,spd:.92},light:["thrust","hSlash","whipWrap"],heavy:"chop",martial:"spinSlash",special:"upper",derive:"whipWrap",charge:"spear",idle:"spear",note:"戟：月牙啄刺→方天橫掃→鉤拖回戟拉回"},
  fu:{f:{amp:1.24,lean:8,sink:8,spd:.84},light:["chop","hSlash","backSlash"],heavy:"chopLow",martial:"leapSmash",special:"burstPose",derive:"chop",charge:"heavy",idle:"heavy",note:"斧：開山劈→橫掄千鈞→回身劈浪，重砸破甲"},
  yue:{f:{amp:1.16,lean:6,sink:6,spd:.9},light:["chop","spinSlash","backSlash"],heavy:"chopLow",martial:"spinSlash",special:"throwPose",derive:"backSlash",charge:"heavy",idle:"heavy",note:"鉞：迎頭斬→旋身月鉞→回鉞斷喉"},
  gou:{f:{amp:1.02,lean:3,spd:1.08},light:["whipWrap","dualB","crossDual"],heavy:"crossDual",martial:"whipWrap",special:"shieldPose",derive:"whipWrap",charge:"dual",idle:"dual",note:"鉤：勾腕拉扯→倒鉤回拉→雙鉤鎖喉交叉"},
  cha:{f:{amp:1.08,lean:2,spd:.96},light:["thrust","upper","spinSlash"],heavy:"upper",martial:"upper",special:"spinSlash",derive:"upper",charge:"spear",idle:"spear",note:"叉：三股扎→挑簾飛叉上挑→回叉橫掃"},
  tang:{f:{amp:1.16,lean:6,sink:7,spd:.88},light:["hSlash","chop","backSlash"],heavy:"chopLow",martial:"spinSlash",special:"shieldPose",derive:"hSlash",charge:"spearHorse",idle:"spearHorse",note:"鏜：鳳翅震橫掃→下劈→回鏜震波，馬步沉身"},
  gun:{f:{amp:1.12,lean:3,spd:1.04},light:["chop","hSlash","spinSlash"],heavy:"chopLow",martial:"spinSlash",special:"shieldPose",derive:"spinSlash",charge:"staff",idle:"staff",note:"棍：當頭劈→橫掃棍影→迴風棍影迴旋，掃掄成圓"},
  shuo:{f:{amp:1.14,lean:6,sink:5,spd:.88},light:["thrust","hSlash","dashThrust"],heavy:"dashThrust",martial:"dashThrust",special:"leapSmash",derive:"thrust",charge:"spearHorse",idle:"spearHorse",note:"槊：破陣扎→橫攔重槊→衝鋒回槊弓步衝貫"},
  bang:{f:{amp:1.06,lean:4,spd:1.06},light:["chop","sweepLow","dualF"],heavy:"chopLow",martial:"spinSlash",special:"drunkFall",derive:"sweepLow",charge:"staff",idle:"staff",note:"棒：當頭棒喝→掃絆低掃→連環敲打"},
  bian:{f:{amp:1.08,lean:2,spd:1},light:["whipArc","whipWrap","whipLow"],heavy:"whipArc",martial:"whipWrap",special:"spinSlash",derive:"whipWrap",charge:"soft",idle:"soft",note:"鞭：靈蛇抽鞭高弧→纏身拉回→低弧掃腿"},
  jian2:{f:{amp:1.16,lean:7,sink:7,spd:.9},light:["chop","hSlash","backSlash"],heavy:"chopLow",martial:"dashThrust",special:"shieldPose",derive:"chop",charge:"heavy",idle:"heavy",note:"鐧：迎頭砸→橫掄鐵鐧→回鐧破甲，重砸硬功"},
  chui:{f:{amp:1.28,lean:10,sink:10,spd:.8},light:["spinSlash","chop","chopLow"],heavy:"chopLow",martial:"chopLow",special:"leapSmash",derive:"chopLow",charge:"heavy",idle:"heavy",note:"錘：掄錘開山迴旋→迎頭砸→震地雷錘，泰山壓頂"},
  zhua:{f:{amp:1.04,lean:6,spd:1.1},light:["whipWrap","crossDual","throwPose"],heavy:"crossDual",martial:"whipWrap",special:"dashThrust",derive:"throwPose",charge:"fist",idle:"fist",note:"抓：擒拿拉回→分筋交叉鎖腕→摔投擲出"},
  guai:{f:{amp:1.04,lean:4,spd:1.16},light:["dualF","dualB","crossDual"],heavy:"crossDual",martial:"spinSlash",special:"drunkFall",derive:"dualF",charge:"dual",idle:"dual",note:"拐：左拐橫打→右拐回打→雙拐連環交叉"},
  liuxing:{f:{amp:1.14,lean:3,spd:.94},light:["whipArc","spinSlash","chop"],heavy:"chopLow",martial:"spinSlash",special:"throwPose",derive:"whipArc",charge:"whipSpin",idle:"soft",note:"流星：甩星探路高弧→繞身飛星迴旋→回星砸落"},
  shan:{f:{amp:1,lean:-3,spd:1.02},light:["fanWave","fanFlickUp","fanSweepLow"],heavy:"spinSlash",martial:"fanOpen",special:"upper",derive:"fanWave",charge:"fan",idle:"fan",note:"扇基礎：橫揮上挑低掃，開扇風牆"},
  san:{f:{amp:1,spd:1},light:["umbSlash","thrust","spinSlash"],heavy:"spinSlash",martial:"thrust",special:"retreatSlash",derive:"umbSlash",charge:"umb",idle:"umb",note:"傘基礎：傘擊袖劍旋掃，撐傘遮天"},
  shengbiao:{f:{amp:1.06,lean:3,spd:1.02},light:["whipArc","whipLow","whipWrap"],heavy:"whipArc",martial:"whipWrap",special:"gatherPose",derive:"whipArc",charge:"whipSpin",idle:"whip",note:"繩鏢基礎：高弧低弧纏拉，弧線甩鏢"},
  shoujia:{f:{amp:1.05,lean:4,spd:1.08},light:["fist1","fist2","fist3","fist4","fist5","fist6"],heavy:"dashThrust",martial:"leapSmash",special:"palmPush",derive:"upper",charge:"fist",idle:"fist",note:"手甲基礎：DNF拳掌六段直拳擺拳前踢勾拳肘擊衝拳"},
  shuangdao:{f:{amp:1.1,lean:6,sink:3,spd:1.14},light:["dualF","dualB","crossDual","spinSlash"],heavy:"crossDual",martial:"spinSlash",special:"kickPose",derive:"crossDual",charge:"dualCross",idle:"dual",note:"雙刀基礎：左斬右斬交叉旋身"}
};
/* dy 掃掠峰值（深度道單位，腰帶全深 220）：迴旋最大、掃堂/震地次之 */
const SKEL_DY_PRIM={spinSlash:46,sweepLow:38,chopLow:32,leapSmash:36,
  hSlash:26,fanSweepLow:30,whipLow:26,umbSlash:22,crossDual:20,
  fanWave:20,whipArc:24,drunkFall:30,gatherPose:24,burstPose:28};
/* ---- 生成器：原語＋步型＋風味 → 關鍵幀（蓄勢→命中→定格→收招） ---- */
const SKEL_ART_POSES={},SKEL_GEN_ANIMS=[];
function skelGenPose(stanceName,upper,flavor,phase){
  const st=SKEL_STANCE[stanceName]||SKEL_STANCE.bow;
  const q=P(Object.assign({},st,upper||{}));
  const amp=flavor.amp||1;
  q.waist=(q.waist||0)*amp;
  q.rootX=(q.rootX||0)*amp;
  q.torso+=(flavor.lean||0)*(phase==="hit"?1:.45);
  if(phase==="hit"||phase==="hold")q.rootY+=(flavor.sink||0);
  if(flavor.sway)q.head+=(flavor.sway)*(phase==="hit"?1:-.6);
  return q;
}
function skelGenAnim(ref,flavor,slotScale){
  const name=Array.isArray(ref)?ref[0]:ref;
  const f=Object.assign({},flavor,Array.isArray(ref)?ref[1]:null);
  f.amp=(f.amp||1)*(slotScale.amp||1);
  f.sink=(f.sink||0)+(slotScale.sink||0);
  const prim=SKEL_PRIM[name];
  let dur,keys;
  if(prim&&Array.isArray(prim.keys)){
    dur=prim.dur;
    keys=prim.keys.map(k=>[k[0],skelGenPose(k[1],k[2],f,
      k[0]>=.3&&k[0]<=.85?"hit":"wind")]);
  }else if(prim){
    dur=prim[0];
    const wind=skelGenPose(prim[1],prim[3],f,"wind");
    const hit=skelGenPose(prim[2],prim[4],f,"hit");
    const hold=Object.assign({},hit,{torso:hit.torso+3,rootX:hit.rootX+3,
      uaF:hit.uaF+4,waist:hit.waist+3});
    const rec=skelGenPose("bow",{torso:9,waist:2,uaF:54,faF:76,uaB:-22,faB:36,gaze:16},f,"rec");
    rec.rootX=Math.max(rec.rootX,hit.rootX*.55);
    keys=[[0,wind],[.38,hit],[.64,hold],[1,rec]];
  }else if(SKEL_ANIM[name]){ /* 拳掌六段克隆＋武學風味 */
    const src=SKEL_ANIM[name];dur=src.dur;
    keys=src.keys.map(k=>{
      const q=Object.assign({},k[1]);
      q.waist=(q.waist||0)*(f.amp||1);q.rootX=(q.rootX||0)*(f.amp||1);
      q.torso+=(f.lean||0)*(k[0]>=.3&&k[0]<=.7?1:.4);
      if(k[0]>=.3&&k[0]<=.7)q.rootY+=(f.sink||0);
      if(f.sway)q.head+=(f.sway)*(k[0]>=.3&&k[0]<=.7?1:-.6);
      return[k[0],q];});
  }else{ /* 未知原語退回通用輕擊，避免空白 */
    const src=SKEL_ANIM.light1;dur=src.dur;
    keys=src.keys.map(k=>[k[0],Object.assign({},k[1])]);
  }
  /* dy 深度掃掠：範圍原語（迴旋/掃堂/沉劈震地/躍砸/橫掃）出招時
     人物沿深度道掃過再回位（dy 0→峰值→0，+前景），判定深度寬度
     隨之擴展（meleeSwing/coneHit 的 dySweep）；縮放由 projScale
     隨 p.y 自動微調。非範圍原語 dy=0，不亂換道。 */
  const dyPeak=SKEL_DY_PRIM[name]||0;
  if(dyPeak)keys.forEach(k=>{
    k[1].dy=Math.round(dyPeak*Math.sin(Math.PI*
      clamp((k[0]-.12)/.76,0,1))*10)/10;});
  dur=dur*(slotScale.dur||1)/((f.spd||1));
  return{dur,keys,gen:true,prim:name,dyPeak,
    fistLike:name.indexOf("fist")===0||name==="eagleClaw"||name==="palmPush",
    skirtShort:["kickPose","slidePose","sweepLow","drunkFall","summonLow"].includes(name)};
}
function skelGenGuard(guardName,flavor,sinkExtra){
  const g=SKEL_GUARD[guardName]||SKEL_GUARD.sword;
  const base=skelGenPose(g[0],g[1],flavor,"hit");
  base.rootY+=(sinkExtra||0);
  const breathe=Object.assign({},base,{torso:base.torso+2.5,rootY:base.rootY+2.5,
    uaF:base.uaF+4,faF:base.faF+4,breath:1});
  return{dur:1.6,loop:true,gen:true,prim:"guard:"+guardName,
    keys:[[0,base],[.5,breathe],[1,Object.assign({},base)]]};
}
const SKEL_SLOT_SCALE={
  light:{amp:1,dur:1,hitstop:.03},heavy:{amp:1.16,dur:1.3,sink:4,hitstop:.06},
  martial:{amp:1.12,dur:1.35,hitstop:.08},special:{amp:1.14,dur:1.3,hitstop:.08},
  derive:{amp:1.1,dur:1.15,hitstop:.12},ult:{amp:1.38,dur:1.7,sink:3,hitstop:.14},
  air:{amp:1.05,dur:1,hitstop:.03},launch:{amp:1.12,dur:1.2,hitstop:.08},
  low:{amp:1.1,dur:1.15,hitstop:.05},swap:{amp:1.12,dur:1.1,hitstop:.03}};
function skelRegisterArt(id,def,prefix){
  const flavor=def.f||{};
  const reg={note:def.note||"",light:[],prims:{}};
  const put=(slot,ref)=>{
    const animId=prefix+id+"_"+slot;
    const a=skelGenAnim(ref,flavor,SKEL_SLOT_SCALE[slot]||SKEL_SLOT_SCALE.light);
    a.hitstop=(SKEL_SLOT_SCALE[slot]||{}).hitstop||.05;
    a.artId=id;a.slot=slot;
    SKEL_ANIM[animId]=a;SKEL_GEN_ANIMS.push(animId);
    reg[slot]=animId;reg.prims[slot]=Array.isArray(ref)?ref[0]:ref;
    return animId;};
  (def.light||[]).forEach((ref,i)=>{
    const animId=prefix+id+"_light"+(i+1);
    const a=skelGenAnim(ref,flavor,SKEL_SLOT_SCALE.light);
    a.hitstop=i===(def.light.length-1)?.05:.03;a.artId=id;a.slot="light"+(i+1);
    SKEL_ANIM[animId]=a;SKEL_GEN_ANIMS.push(animId);reg.light.push(animId);});
  reg.prims.light=(def.light||[]).map(r=>Array.isArray(r)?r[0]:r);
  put("heavy",def.heavy||"chop");
  put("martial",def.martial||"spinSlash");
  put("special",def.special||"retreatSlash");
  put("derive",def.derive||def.martial||"spinSlash");
  put("ult",def.ult||def.martial||"burstPose");
  put("air",def.air||"upper");
  put("launch",def.launch||"upper");
  put("low",def.low||"sweepLow");
  put("swap",def.swap||def.derive||"spinSlash");
  const chargeId=prefix+id+"_charge",idleId=prefix+id+"_idle";
  SKEL_ANIM[chargeId]=skelGenGuard(def.charge||"sword",flavor,4);
  SKEL_ANIM[chargeId].artId=id;SKEL_ANIM[chargeId].slot="charge";
  SKEL_ANIM[idleId]=skelGenGuard(def.idle||def.charge||"sword",flavor,0);
  SKEL_ANIM[idleId].artId=id;SKEL_ANIM[idleId].slot="idle";
  SKEL_GEN_ANIMS.push(chargeId,idleId);
  reg.charge=chargeId;reg.idle=idleId;
  SKEL_ART_POSES[id]=reg;
  return reg;
}
Object.keys(SKEL_ART_DEF).forEach(id=>skelRegisterArt(id,SKEL_ART_DEF[id],"art_"));
Object.keys(SKEL_BASE_DEF).forEach(wid=>skelRegisterArt("base_"+wid,SKEL_BASE_DEF[wid],""));
function skelArtAnimId(artId,slot,step){
  if(slot==="light"&&window.SKEL&&window.SKEL._shiLightHook){
    const _h=window.SKEL._shiLightHook(artId,step||0);if(_h)return _h;}
  const reg=artId&&SKEL_ART_POSES[artId];
  if(!reg)return null;
  if(slot==="light")return reg.light.length?
    reg.light[((step||0)%reg.light.length+reg.light.length)%reg.light.length]:null;
  return reg[slot]||null;
}
/* ===== DNF 動作層：姿勢誇張化＋時間曲線模板（蓄—爆—停）＋命中標記 =====
   關鍵幀角度故意超出自然範圍（蓄勢後仰/揮擊伸展/收招定格），剪影優先，
   不升級仿人體骨架。每招動畫定義帶 markers：windup/hitStart/hitEnd/hold/hitstop，
   命中音效與停頓綁 hitStart（hitEnemy 命中幀），不綁輸入幀。 */
const SKEL_DNF_ATTACK=new Set(["light1","light2","light3","heavy","martial","special",
  "derivative","swap","airLight","airFall","launcher","execute","deflect","slide",
  "sustain","accumulate","detonate","charged","hit",
  "fist1","fist2","fist3","fist4","fist5","fist6",
  "tj_palm1","tj_palm2","tj_kick","tj_push",...SKEL_GEN_ANIMS]);
const SKEL_DNF_HITSTOP={light1:.03,light2:.03,light3:.03,airLight:.03,heavy:.06,
  fist1:.03,fist2:.03,fist3:.05,fist4:.04,fist5:.04,fist6:.05,
  tj_palm1:.04,tj_palm2:.04,tj_kick:.06,tj_push:.06,
  airFall:.06,martial:.08,special:.08,launcher:.08,derivative:.12,execute:.12,swap:.03};
Object.keys(SKEL_ANIM).forEach(id=>{
  const a=SKEL_ANIM[id];
  if(id==="reactTumble"||id==="reactSpin")a.linear=true;
  if(!SKEL_DNF_ATTACK.has(id))return;
  const preExaggerated=id.indexOf("fist")===0||id.indexOf("tj_")===0||!!a.gen;
  if(!preExaggerated)a.keys.forEach((key,idx)=>{
    const f=idx===0?1.38:idx===1?1.30:idx===a.keys.length-1?1.16:1.24;
    const pose=key[1];
    for(const k in POSE0){if(k==="rot")continue;
      pose[k]=POSE0[k]+((pose[k]!=null?pose[k]:POSE0[k])-POSE0[k])*f;}
  });
  const hitStart=a.keys.length>1?a.keys[1][0]:0;
  const hitEnd=a.keys.length>2?a.keys[2][0]:1;
  a.curve={type:"蓄—爆—停",windup:hitStart,hitStart,hitEnd,
    hold:Math.max(0,hitEnd-hitStart),hitstop:a.hitstop||SKEL_DNF_HITSTOP[id]||.05,
    exaggeration:[1.38,1.30,1.24,1.16]};
});
/* 太極大開大合放大：保留沉肩墜肘/白鶴亮翅/勾手推掌等可辨姿勢，但幅度拉滿——
   軀幹俯仰、腰胯扭轉、雙臂開合、根節點前送全部誇張化，蓄勢沉身、發勁爆發。
   輕擊四段（tj_palm/kick/push）與站樁已按最終幅度定義，不再放大。 */
Object.keys(SKEL_ANIM).forEach(id=>{
  if(id.indexOf("tj_")!==0||id==="tj_idle"||id==="tj_palm1"||id==="tj_palm2"||
     id==="tj_kick"||id==="tj_push")return;
  SKEL_ANIM[id].keys.forEach(key=>{
    const q=key[1];
    q.torso=2+(q.torso-2)*2.2;
    q.head=(q.head||0)*1.6;
    q.waist=clamp((q.waist||0)*1.9,-44,44);
    q.rootX=(q.rootX||0)*1.7;
    q.uaF=clamp(40+(q.uaF-40)*1.28,-120,168);
    q.faF=clamp(70+(q.faF-70)*1.22,-175,178);
    q.uaB=clamp(20+(q.uaB-20)*1.28,-118,168);
    q.faB=clamp(60+(q.faB-60)*1.22,-175,178);
    q.dropF=(q.dropF||0)*1.3;q.dropB=(q.dropB||0)*1.3;
    q.gaze=(q.gaze||0)*1.3;
  });
});
/* 通用招 dy 掃掠（非生成原語）：重擊/武學/特殊/派生/落砸等範圍招
   同樣沿深度道掃過；輕擊前兩段不掃，第三段小掃。dy 曲線 0→峰→0。 */
const SKEL_DY_GENERIC={heavy:32,martial:38,special:32,derivative:42,
  airFall:36,launcher:26,light3:18,execute:20};
Object.keys(SKEL_DY_GENERIC).forEach(id=>{
  const a=SKEL_ANIM[id];if(!a)return;
  a.keys.forEach(k=>{k[1].dy=Math.round(SKEL_DY_GENERIC[id]*
    Math.sin(Math.PI*clamp((k[0]-.12)/.76,0,1))*10)/10;});});
/* 每招 dyPeak 預算（判定擴展/實驗室顯示/執行追蹤共用） */
Object.keys(SKEL_ANIM).forEach(id=>{
  const a=SKEL_ANIM[id];
  a.dyPeak=a.keys.reduce((m,k)=>Math.max(m,Math.abs(k[1].dy||0)),0);});
function skelSample(id,t){
  const a=SKEL_ANIM[id]||SKEL_ANIM.idle;
  let u=a.loop?((t/a.dur)%1+1)%1:clamp(t/a.dur,0,1);
  const keys=a.keys;
  for(let i=0;i<keys.length-1;i++){
    const [t0,p0]=keys[i],[t1,p1]=keys[i+1];
    if(u>=t0&&u<=t1){
      const h=Math.max(1e-6,t1-t0),f=clamp((u-t0)/h,0,1),out={};
      if(a.flow){
        /* 太極連綿：三次 Hermite，斜率取相鄰關鍵幀有限差分，
           關鍵幀處速度不歸零——勻速不斷勁、圓弧過渡、無頓點。 */
        const kp=keys[Math.max(0,i-1)],kn=keys[Math.min(keys.length-1,i+2)];
        const fw=f-.55*Math.sin(6.2832*f)/6.2832; /* 蓄—爆—停：慢起、快發、定勢 */
        const f2=fw*fw,f3=f2*fw;
        const h00=2*f3-3*f2+1,h10=f3-2*f2+fw,h01=-2*f3+3*f2,h11=f3-f2;
        for(const k in POSE0){
          const m0=(p1[k]-kp[1][k])/Math.max(1e-6,t1-kp[0]);
          const m1=(kn[1][k]-p0[k])/Math.max(1e-6,kn[0]-t0);
          out[k]=h00*p0[k]+h10*h*m0+h01*p1[k]+h11*h*m1;
        }
        return out;
      }
      let ff=f;
      if(a.linear){/* 翻滾/旋轉：等速旋轉讀得出轉速 */}
      else if(a.curve&&t1<=a.curve.hitStart+.001)ff=Math.pow(f,2.6);
      else if(a.curve&&t0>=a.curve.hitStart-.001&&t1<=a.curve.hitEnd+.001)
        ff=1-Math.pow(1-f,3);
      else ff=f*f*(3-2*f);
      for(const k in POSE0)out[k]=p0[k]+(p1[k]-p0[k])*ff;
      return out;
    }
  }
  return Object.assign({},keys[keys.length-1][1]);
}
function skelMakeState(){
  return{pose:Object.assign({},POSE0),anim:"idle",lastT:0,landT:0,wasAir:false,
    springs:{skirt:{x:0,v:0},skirtB:{x:0,v:0},skirtF:{x:0,v:0},sleeve:{x:0,v:0},hair:{x:0,v:0}},
    trail:[],smear:[],frames:0,fpsT:0,animId:"idle",skinId:"",wid:"",artId:""};
}
const skelState=skelMakeState();
function skelPickAnim(p){
  if(p.dead)return["down",0];
  if(p.stagger>0||p.hurtT>.18)return["hit",.34-p.hurtT];
  if(p.deflectT>0)return["deflect",.32-p.deflectT];
  const artNow=typeof maCurArt==="function"?maCurArt():null;
  const taijiNow=!!(artNow&&artNow.id==="taijiQuan");
  if(window.KG&&window.KG.poseAnim&&G.time<window.KG.poseUntil){
    /* 相位縮放：同一組關鍵幀在指定時長內完整播完（演示套路速度/戰鬥加速同源）；
       poseFrom/poseTo 取片段（如如封似閉封閉段、十字手搭腕段）。
       通用姿勢（絕學/非攻擊功能/輕蓄）翻譯成當前武學招牌姿勢。 */
    let poseAnim=window.KG.poseAnim;
    if(artNow&&SKEL_ART_POSES[artNow.id]&&poseAnim.indexOf("tj_")!==0){
      const reg=SKEL_ART_POSES[artNow.id];
      if(G.ult&&G.ult.casting>0)poseAnim=reg.ult;
      else{
        const cs0=typeof comboEnsure==="function"?comboEnsure():null;
        const act0=cs0&&cs0.act;
        const slotMap={martial:"martial",special:"special",heavy:"heavy",
          derive:"derive",swap:"swap",percept:"derive"};
        if(act0&&slotMap[act0.slot])poseAnim=reg[slotMap[act0.slot]];
        else if(poseAnim==="lightCharge")poseAnim=reg.charge;
        else if(["stance","taunt","terrain","summon","heal","detonate","state",
          "swapPose","accumulate","ignite","slide","drunkLie","sustain"]
          .includes(poseAnim))poseAnim=reg.martial;
      }
    }
    const a=SKEL_ANIM[poseAnim];
    const from=window.KG.poseFrom||0,to=window.KG.poseTo==null?1:window.KG.poseTo;
    const span=Math.max(.05,window.KG.poseUntil-window.KG.poseStart);
    const u=clamp((G.time-window.KG.poseStart)/span,0,1);
    return[poseAnim,(from+(to-from)*u)*(a?a.dur:1)];
  }
  if(G.heavyCharge){
    if(taijiNow)return["tj_shizi",.58*SKEL_ANIM.tj_shizi.dur];
    const chId=artNow&&skelArtAnimId(artNow.id,"charge");
    return[chId||"charged",G.heavyCharge.t];}
  if(p.blocking)return taijiNow?["tj_rufeng",.58*SKEL_ANIM.tj_rufeng.dur]
    :["block",G.time];
  const cs=typeof comboEnsure==="function"?comboEnsure():null;
  const act=cs&&cs.act;
  if(act&&G.time-act.start<act.dur+.12){
    const t=G.time-act.start;
    const artId=artNow?artNow.id:null;
    if(act.airSlot&&p.z>8) /* 空中四招專屬動作，不重用地面同鍵動畫 */
      return[{light:skelArtAnimId(artId,"air")||"airLight",
        heavy:"airHeavy",martial:"airMartial",special:"airSpecial"}[act.airSlot],t];
    if(act.kind==="light"){
      if(p.z>12)return[skelArtAnimId(artId,"air")||"airLight",t];
      return[skelArtAnimId(artId,"light",act.step||0)||
        (artNow&&artNow.weaponType==="shoujia"?
          "fist"+((act.step||0)%6+1):"light"+((act.step||0)%3+1)),t];}
    if(act.kind==="heavy")return[p.z>12?"airFall":
      (skelArtAnimId(artId,"heavy")||"heavy"),t];
    if(act.kind==="martial"||act.kind==="skill"||act.kind==="gem"||act.kind==="qishu")
      return[skelArtAnimId(artId,"martial")||"martial",t];
    if(act.kind==="special")
      return[skelArtAnimId(artId,"special")||"special",t];
    if(act.kind==="derive"){
      const ex=G.enemies.some(e=>e.hp>0&&e.exhausted>0&&dist(p,e)<190);
      return[ex?"execute":(skelArtAnimId(artId,"derive")||"derivative"),t];}
    if(act.kind==="swap")return[skelArtAnimId(artId,"swap")||"swap",t];
    if(act.kind==="dodge")return["dodge",t];
    if(act.kind==="command"){
      if(act.cmd==="launch"||act.cmd==="anti"||act.cmd==="airLaunch")
        return[skelArtAnimId(artId,"launch")||"launcher",t];
      if(act.cmd==="back")return[skelArtAnimId(artId,"special")||"special",t];
      if(act.cmd==="slam")return["airFall",t];
      if(act.cmd==="dash"||act.cmd==="airDash")
        return[skelArtAnimId(artId,"martial")||"martial",t];
      if(act.cmd==="groundSlam")return[skelArtAnimId(artId,"heavy")||"heavy",t];
      if(act.cmd==="low")return[skelArtAnimId(artId,"low")||"derivative",t];
    }
  }
  if(p.fallAtk&&p.z>12)return["airFall",.2];
  if(p.swingT>0){
    if(p.z>12)return[skelArtAnimId(artNow?artNow.id:null,"air")||"airLight",.34-p.swingT];
    return[skelArtAnimId(artNow?artNow.id:null,"light",p.swingStep||0)||
      (artNow&&artNow.weaponType==="shoujia"?
        "fist"+((p.swingStep||0)%6+1):"light"+((p.swingStep||0)%3+1)),.34-p.swingT];}
  if(p.z>14)return[p.vz>140?"jump":p.vz<-300?"fall":"air",G.time];
  if(skelState.landT>0)return["land",.28-skelState.landT];
  const spd=Math.hypot(p.vx||0,(p.vy||0)*1.5);
  if(spd>36)return[spd<185?"walk":"run",G.time]; /* 蓄力移形/慢速=走路，正常移動=跑 */
  if(taijiNow)return["tj_idle",G.time]; /* 太極站樁抱球呼吸，不用通用待機 */
  return[skelArtAnimId(artNow?artNow.id:null,"idle")||"idle",G.time];
}
function skelPickEnemyAnim(e,st){
  if(e.exhausted>0)return["down",.5];
  if(e._react&&G.time<e._react.until)return[e._react.anim,G.time-e._react.start];
  if(e.downT>0)return["reactBounce",clamp(.95-e.downT,0,.78)];
  if((e.z||0)>14&&Math.abs(e.vx||0)>300)return["reactSpin",G.time%.62];
  if((e.z||0)>14&&(e.juggleCount||0)>=2)return["reactTumble",G.time%.72];
  if(e.stun>0||e.root>0||(e.flash>0&&e.swingT<=0))return["reactBack",.18];
  if(e.windup>0)return["charged",G.time];
  if(e.swingT>0)return[skelArtAnimId("base_"+(e.weapon||"dao"),"light",e.swingStep||0)||
    "light"+(((e.swingStep||0)%3)+1),.34-e.swingT];
  if((e.z||0)>14)return[e.vz>140?"jump":e.vz<-300?"fall":"air",G.time];
  if(st.landT>0)return["land",.28-st.landT];
  const espd=Math.hypot(e.vx||0,(e.vy||0)*1.5);
  if(espd>26||e.state==="chase")
    return[(espd>0&&espd<150)?"walk":"run",G.time+(e.x%7)*.13];
  return["idle",G.time+(e.x%5)*.31];
}
/* ===== dy 深度執行：招式姿勢的 dy 轉成真實深度道位移 =====
   語意：pose.dy = 相對招式起點的深度偏移（+前景，腰帶單位）。
   執行器逐幀取樣當前招 dy，把增量加到 p.y（beltY 夾限）——
   人物真的換道，projY/projScale 隨 p.y 自動給深度位置與縮放微調，
   判定以 p.y 為中心自然跟隨，範圍招再加 dySweep 擴展深度寬度。
   範圍招 dy 曲線 0→峰→0（掃過回位）；擷取招 dy 末值非零＝真換道，
   招結束保留新道不彈回。動作檢視/演示（KG pose）同樣位移讓
   實驗室看得見，但結束還原起始道不漂移。方向鍵位移鎖不變：
   dy 來自招式本身，不是輸入。 */
let _dyTrack=null;
function skelApplyDy(){
  if(!G||!G.player||G.player.dead){_dyTrack=null;return;}
  const p=G.player;
  const picked=skelPickAnim(p),animId=picked[0],animT=picked[1];
  const a=SKEL_ANIM[animId];
  const preview=!!(window.KG&&KG.poseAnim&&G.time<KG.poseUntil);
  if(!a||!(a.dyPeak>0)){
    if(_dyTrack&&_dyTrack.preview)p.y=beltY(_dyTrack.startY);
    _dyTrack=null;G._dyNow=null;return;}
  const dy=skelSample(animId,animT).dy||0;
  if(!_dyTrack||_dyTrack.animId!==animId||animT<_dyTrack.lastT-.01)
    _dyTrack={animId,lastT:animT,lastDy:0,startY:p.y,preview};
  const delta=dy-_dyTrack.lastDy;
  if(delta)p.y=beltY(p.y+delta);
  _dyTrack.lastDy=dy;_dyTrack.lastT=animT;
  G._dyNow={animId,dy:Math.round(dy*10)/10,peak:a.dyPeak,
    lane:Math.round(p.y),preview};
}
const SKEL_ATTACK_ANIMS=new Set(["light1","light2","light3","heavy","martial","special",
  "derivative","swap","airLight","airFall","launcher","execute","deflect","slide","sustain","accumulate","detonate",
  "fist1","fist2","fist3","fist4","fist5","fist6","tj_palm1","tj_palm2","tj_kick","tj_push",
  ...SKEL_GEN_ANIMS]);
function skelApplyGrammar(pose,def,animId,artId){
  /* 太極骨架不套武器文法：手甲前傾/站姿偏移會破壞虛領頂勁與虛實步 */
  if(animId&&animId.indexOf("tj_")===0)return pose;
  const fam=skelFam(def),atk=SKEL_ATTACK_ANIMS.has(animId);
  const gait=animId==="walk"||animId==="run";
  if(SKEL_ANIM[animId]&&SKEL_ANIM[animId].gen){
    /* 招牌姿勢已烘焙步型/前傾/沉身，不再疊武器文法偏移；
       只保留雙手握持跟隨與旋轉/軟兵腕部弧線。 */
    if(fam.two&&atk&&!animId.endsWith("_idle")){
      pose.uaB=pose.uaF-26;pose.faB=pose.faF-16;}
    if(fam.spin&&atk)pose.wrist+=Math.sin(G.time*17)*30;
    if(fam.soft&&atk)pose.wrist+=Math.sin(G.time*13)*20;
    return pose;
  }
  pose.torso+=(fam.lean||0)*(atk?1:gait?.35:.45);
  if(fam.stance&&!gait){pose.thF+=fam.stance;pose.thB-=fam.stance;}
  if(fam.arm)pose.uaF+=fam.arm*(atk?1:.4);
  if(fam.two&&(atk||animId==="charged"||animId==="block"||animId==="idle"||animId==="run")){
    /* 雙手握持：遠側手跟隨主手沿兵器軸 */
    pose.uaB=pose.uaF-26;pose.faB=pose.faF-16;
  }
  if(fam.spin&&atk)pose.wrist+=Math.sin(G.time*17)*38;
  if(fam.soft&&atk)pose.wrist+=Math.sin(G.time*13)*24;
  const ap=artId&&SKEL_ART_POSE[artId];
  if(ap&&(atk||animId==="idle"||animId==="charged")){
    for(const k in ap)pose[k]=(pose[k]||0)+ap[k]*(animId==="idle"?.45:1);
    if(artId==="xuanshenQuan"&&animId==="idle")
      pose.torso+=Math.sin(G.time*2.2)*7; /* 醉臥搖晃 */
  }
  return pose;
}
function skelFK(pose,bulk,slim){
  const waist=pose.waist||0,chest=pose.chest||0,breath=pose.breath||0;
  /* 七頭身比例（對照定裝美術圖）：腿35+35、軀幹40、頸頭13，
     總高約133、頭高約19。rootY 依腿長比放大，寬步沉身仍貼地。
     腰胯帶動：胯微反移、肩隨腰轉，胯不外頂；含胸拔背使肩點微前沉。
     slim（華山部件圖）：腿38+38、軀幹43、頸頭12、臂28+26，
     再修長一截、頭佔比更小，貼近美術圖修長挺拔；他派/敵人不變。 */
  /* 向量升級：全員修長比例（腿37+37/軀幹42/頸頭12，約7.5頭身），
     姿勢角度不變，只拉長骨段、縮小頭佔比 */
  const legL=slim?38:37,torsoL=slim?43:42,neckL=12;
  const hip={x:pose.rootX-waist*.05,
    y:slim?-76+pose.rootY*1.23:-74+pose.rootY*1.18};
  const ta=(pose.torso+chest*.22)*D2R;
  const shoulder={x:hip.x+Math.sin(ta)*torsoL+waist*.16,
    y:hip.y-Math.cos(ta)*torsoL-breath*1.1};
  const ha=(pose.torso+pose.head-chest*.18)*D2R;
  const head={x:shoulder.x+Math.sin(ha)*neckL+(pose.gaze||0)*.05,
    y:shoulder.y-Math.cos(ha)*neckL};
  const limb=(from,ua,fa,l1,l2)=>{
    const a1=ua*D2R,a2=fa*D2R;
    const mid={x:from.x+Math.sin(a1)*l1,y:from.y+Math.cos(a1)*l1};
    const end={x:mid.x+Math.sin(a2)*l2,y:mid.y+Math.cos(a2)*l2};
    return{mid,end};
  };
  const shoulderF={x:shoulder.x,y:shoulder.y+(pose.dropF||0)};
  const shoulderB={x:shoulder.x-(slim?4.6:5.0)*bulk-waist*.08,
    y:shoulder.y+2+(pose.dropB||0)};
  const hipF={x:hip.x+4+waist*.04,y:hip.y+2};
  const hipB={x:hip.x-4-waist*.04,y:hip.y+2};
  const armF=limb(shoulderF,pose.uaF,pose.faF,28,26);
  const armB=limb(shoulderB,pose.uaB,pose.faB,28,26);
  const legF=limb(hipF,pose.thF,pose.shF,legL,legL);
  const legB=limb(hipB,pose.thB,pose.shB,legL,legL);
  return{hip,shoulder,shoulderF,shoulderB,hipF,hipB,head,armF,armB,legF,legB};
}
function skelShade(hex,amt){ /* amt>0 提亮 <0 壓暗，供漸層/遠近明暗 */
  if(!hex||hex[0]!=="#")return hex;
  const n=parseInt(hex.slice(1),16);let r=n>>16&255,g=n>>8&255,b=n&255;
  if(amt>=0){r+=(255-r)*amt;g+=(255-g)*amt;b+=(255-b)*amt;}
  else{r*=1+amt;g*=1+amt;b*=1+amt;}
  return "rgb("+(r|0)+","+(g|0)+","+(b|0)+")";}
function skelGrad(x0,y0,x1,y1,c,hi,lo){
  const g=ctx.createLinearGradient(x0,y0,x1,y1);
  g.addColorStop(0,skelShade(c,hi));g.addColorStop(.48,c);
  g.addColorStop(1,skelShade(c,lo));return g;}
/* 錐形肢體：根部寬、末端收窄＋橫向漸層（受光面亮、背光面暗）＋
   水墨描邊＋一道高光摺線，取代圓頭粗線，讀起來修長有布料感 */
function skelLimb(a,b,w,color){
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
  const px=-dy/len,py=dx/len,w1=w/2,w2=w*.35;
  ctx.fillStyle=skelGrad(a.x+px*w1,a.y+py*w1,a.x-px*w1,a.y-py*w1,color,.22,-.28);
  ctx.strokeStyle="rgba(24,28,26,.72)";ctx.lineWidth=1.2;ctx.lineJoin="round";
  ctx.beginPath();
  ctx.moveTo(a.x+px*w1,a.y+py*w1);
  ctx.quadraticCurveTo(a.x+dx*.5+px*w*.45,a.y+dy*.5+py*w*.45,b.x+px*w2,b.y+py*w2);
  ctx.quadraticCurveTo(b.x+dx/len*w2*.95,b.y+dy/len*w2*.95,b.x-px*w2,b.y-py*w2);
  ctx.quadraticCurveTo(a.x+dx*.5-px*w*.39,a.y+dy*.5-py*w*.39,a.x-px*w1,a.y-py*w1);
  ctx.quadraticCurveTo(a.x-dx/len*w1*.75,a.y-dy/len*w1*.75,a.x+px*w1,a.y+py*w1);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,.18)";ctx.lineWidth=Math.max(.9,w*.12);
  ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(a.x+px*w*.20+dx*.10,a.y+py*w*.20+dy*.10);
  ctx.lineTo(b.x+px*w*.12-dx*.08,b.y+py*w*.12-dy*.08);ctx.stroke();
}
/* ---- 部件圖皮膚層（P0 華山試作，見 APPEARANCE_UPGRADE.md） ----
   主圖為切分而畫（側面/衣擺不遮膝/武器離手），切部件＋隱藏邊緣延伸補圖；
   FK 關節為錨點、骨骼方向旋轉、骨長縮放。向量色塊保留作底層銜接與
   fallback：部件圖未就緒或 skinMode="vector" 時整體退回色塊。
   其他門派/敵人尚無部件圖，維持色塊（逐門派漸進替換）。
   去背去白邊（十部件已重切，二修）：一修後仍殘 alpha≈200 的寬羽化環，
   淺色衣料半透明疊深色背景仍現白暈。二修＝alpha 硬化（≤150 全透明、
   ≥215 全不透明，羽化環整圈切除）、輪廓內 3px 依距離向墨色 (26,32,36)
   混色作描邊（72%/42%/18%）、透明區 RGB 以最近邊緣色壓暗填滿防縮放
   滲色，無損 webp 重嵌。後續門派/怪物部件切圖須同流程，深色底驗證。
    三修（手機截圖）：馬尾部件原帶不透明白底楔形（白邊＋黑直條主因），
    已去白楔只留髮絲；衣擺烘焙手已鏡像袍面補除；全部件邊框亮像素
    歸零。皮膚開啟時向量底層全隱藏（藍腰帶/紅髮帶/肢體色塊不再露出），
    只留大腿/前臂/頸/胯銜接填充；整體縮 6% 對齊骨架身高，軀幹加寬、
    衣擺上提與軀幹重疊，遠側手/靴縮小壓暗不作紅橢圓探出。
    四修（對照定裝美術圖）：骨架拉長至約七頭身（腿35+35/軀幹40/頭13，
    部件長寬同步收窄）、劍改修長劍形（刃近九成＋護手盤＋劍首）、
    衣擺三片彈簧分片飄動（後片遲滯/前片疊近腿）、遠側肢減暗加墨色
    剪影描邊形狀清晰、腿靴描邊分離且靴部件切除烘焙的遠靴只留單靴。
    五修（對照美術圖再拉近＋走路截圖）：人物顯示放大（partK .94→1.07）
    ＋FK slim 修長（腿38+38/軀幹43/頭12）＋部件寬收窄；紋樣簡化大
    色塊（中值＋降採樣去細紋、量化平色、白面提亮、藍只留領口袖口
    腰帶大形，臉手輕處理）；袍加長至近腳踝（skirtLen 62，衣擺圖白
    袍面延伸至 279 羽化融合），走跑袍及膝下（48）不再短袍露腿，
    衣擺前後分片依 thF/thB 步幅擺動跟隨、不穿腿，踢腿收至 40 露腿。
    六修（外觀仍怪逐項修）：衣擺部件原為正面百褶裙面（與側面軀幹不搭，
    直條紋主因），重繪為側面袍面——柔和垂墜摺影/前襟藍邊/曲線下襬/頂部
    羽化，加寬覆大腿；袖改錐形圓筒明暗＋肘摺，繪製分上臂/前臂兩段跟肘
    彎（clipY+ayOff），待機持劍肘下沉（ua35/fa83）；頭不再橫壓（wm.94）、
    臉部眉眼頰影、頸延伸入領、肩頸銜接；軀幹圓筒明暗＋交領、肩斜切；
    胯填塞縮小不外露。仍怪：部件拼接在大幅揮擊時袖段銜接可見、袍面
    紋樣簡化後偏素、敵人仍向量卡通與華山部件不同畫風。 */
const PART_DEFS={head:{ax:75.2,ay:115.2,ang:-1.4659,src:65,ref:13,wm:1.0},hair:{ax:79.7,ay:18.0,ang:1.739,src:157,ref:42,wm:1.0},torso:{ax:32.9,ay:170.1,ang:-1.5708,src:155.2,ref:40,wm:1.0},skirt:{ax:77.9,ay:12.6,ang:1.5708,src:243,ref:62,wm:1.0},sleeve:{ax:50.9,ay:16.7,ang:1.6199,src:165,ref:41,wm:1.0},forearm:{ax:25.7,ay:35.1,ang:-1.6657,src:39,ref:9,wm:1.0},hand:{ax:20.2,ay:10.8,ang:1.4957,src:42.0,ref:10,wm:1.0},thigh:{ax:41.4,ay:3.1,ang:1.6513,src:140.0,ref:35,wm:1.0},shin:{ax:37.4,ay:9.5,ang:1.6089,src:135,ref:35,wm:0.88},boot:{ax:28.8,ay:99.5,ang:0.0,src:90.0,ref:23,wm:1.0}};
function partsReady(){
  for(const n in PART_DEFS)if(!artReady("skin-huashan-"+n))return false;
  return true;
}
function drawPart(name,joint,dirPt,lenUnits,opts){
  const d=PART_DEFS[name],img=artReady("skin-huashan-"+name);
  if(!d||!img)return;
  opts=opts||{};
  const s=lenUnits/d.src;
  ctx.save();
  ctx.translate(joint.x,joint.y);
  ctx.rotate(Math.atan2(dirPt.y-joint.y,dirPt.x-joint.x)-d.ang+(opts.rot||0));
  ctx.scale(s*d.wm*(opts.wm||1),s);
  const ay=d.ay+(opts.ayOff||0); /* ayOff：部件中段起畫（袖前臂段） */
  const draw=()=>{
    if(opts.clip||opts.clipY){ /* 分片：衣擺橫向片/袖縱向段，各片獨立旋轉 */
      ctx.save();ctx.beginPath();
      ctx.rect(opts.clip?img.width*opts.clip[0]-d.ax:-d.ax-6,
        opts.clipY?img.height*opts.clipY[0]-ay:-ay-6,
        opts.clip?img.width*(opts.clip[1]-opts.clip[0]):img.width+12,
        opts.clipY?img.height*(opts.clipY[1]-opts.clipY[0]):img.height+12);
      ctx.clip();ctx.drawImage(img,-d.ax,-ay);ctx.restore();
    }else ctx.drawImage(img,-d.ax,-ay);};
  if(opts.outline){ /* 墨色剪影描邊：遠側肢/腿靴與背景、彼此分離 */
    const o=1.15/s;
    ctx.save();
    try{ctx.filter="brightness(.16) saturate(.35)";}catch(e){}
    ctx.globalAlpha*=.42;
    [[o,0],[-o,0],[0,o],[0,-o]].forEach(q=>{
      ctx.save();ctx.translate(q[0],q[1]);draw();ctx.restore();});
    ctx.restore();}
  if(opts.dark){try{ctx.filter=opts.darker?
    "brightness(.66) saturate(.72)":"brightness(.8) saturate(.85)";}catch(e){}}
  draw();
  ctx.restore();
}
/* 太極手型：掌（指尖領勁 fin 絕對角）/勾手（五指捏攏腕屈）/拳（拳面領勁） */
function skelHand(end,hand,fin,skin,far){
  const type=Math.round(hand||0),a=(fin==null?90:fin)*D2R;
  const dx=Math.sin(a),dy=Math.cos(a),px=dy,py=-dx;
  ctx.fillStyle=skin.hand.skin;ctx.strokeStyle="#20241f";
  ctx.lineWidth=far?1.1:1.35;ctx.lineCap="round";
  if(type===3){ /* 拳 */
    ctx.beginPath();
    ctx.ellipse(end.x+dx*4.5,end.y+dy*4.5,6.2,5.2,Math.atan2(dy,dx),0,6.29);
    ctx.fill();ctx.stroke();
    ctx.strokeStyle="rgba(32,36,31,.55)";ctx.lineWidth=1.1;
    for(let i=-1;i<=1;i++){ctx.beginPath();
      ctx.moveTo(end.x+dx*7+px*i*3.2,end.y+dy*7+py*i*3.2);
      ctx.lineTo(end.x+dx*10+px*i*3.2,end.y+dy*10+py*i*3.2);ctx.stroke();}
    return;
  }
  if(type===2){ /* 勾手：腕屈、指尖捏攏下垂 */
    ctx.beginPath();ctx.arc(end.x,end.y,4.4,0,6.29);ctx.fill();ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(end.x-3,end.y+2);
    ctx.quadraticCurveTo(end.x+dx*8,end.y+dy*8+3,end.x+dx*10,end.y+dy*10+6);
    ctx.quadraticCurveTo(end.x+dx*4,end.y+dy*4+6,end.x+3,end.y+3);
    ctx.closePath();ctx.fill();ctx.stroke();
    return;
  }
  /* 掌：掌身沿指尖方向，舒指微分 */
  ctx.beginPath();
  ctx.moveTo(end.x-px*3.6,end.y-py*3.6);
  ctx.lineTo(end.x+dx*9-px*3.1,end.y+dy*9-py*3.1);
  ctx.quadraticCurveTo(end.x+dx*14,end.y+dy*14,end.x+dx*9+px*3.1,end.y+dy*9+py*3.1);
  ctx.lineTo(end.x+px*3.6,end.y+py*3.6);
  ctx.quadraticCurveTo(end.x-dx*2,end.y-dy*2,end.x-px*3.6,end.y-py*3.6);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle="rgba(32,36,31,.5)";ctx.lineWidth=1;
  for(let i=-1;i<=1;i++){ctx.beginPath();
    ctx.moveTo(end.x+dx*8+px*i*2.4,end.y+dy*8+py*i*2.4);
    ctx.lineTo(end.x+dx*13.5+px*i*2.7,end.y+dy*13.5+py*i*2.7);ctx.stroke();}
}
/* 太極腳型：toe 0平放/+趾點地（跟抬起）/-跟著地翹趾；weightShare 呈現虛實著地 */
function skelFoot(end,toe,weightShare,skin,far){
  const t=toe||0,share=clamp(weightShare==null?.5:weightShare,0,1);
  ctx.save();
  const groundK=clamp(1-Math.max(0,3.5-end.y)/64,0,1);
  ctx.fillStyle="rgba(32,36,31,"+((0.10+share*.30)*groundK)+")";
  ctx.beginPath();ctx.ellipse(end.x+5,3.5,13*groundK+3,3.6,0,0,6.29);ctx.fill();
  ctx.fillStyle=skelGrad(end.x,end.y-7,end.x,end.y+4,skin.boots.main,.30,-.25);
  ctx.strokeStyle="#20241f";
  ctx.lineWidth=far?1.1:1.4;ctx.lineJoin="round";
  ctx.beginPath();
  if(t>18){ /* 虛步趾點：踝在上、趾尖觸地 */
    ctx.moveTo(end.x-6,end.y-7);ctx.lineTo(end.x+3,end.y-3);
    ctx.lineTo(end.x+10,end.y+4);ctx.lineTo(end.x+4,end.y+5);
    ctx.lineTo(end.x-3,end.y-1);ctx.closePath();
  }else if(t<-14){ /* 跟著地：趾翹起 */
    ctx.moveTo(end.x-7,end.y+3);ctx.lineTo(end.x-2,end.y-4);
    ctx.lineTo(end.x+9,end.y-7);ctx.lineTo(end.x+13,end.y-3);
    ctx.lineTo(end.x+4,end.y+3);ctx.closePath();
  }else{ /* 平放：跟到趾完整著地 */
    ctx.moveTo(end.x-7,end.y+2);ctx.lineTo(end.x-5,end.y-4);
    ctx.lineTo(end.x+6,end.y-4);ctx.lineTo(end.x+14,end.y+1);
    ctx.lineTo(end.x+13,end.y+3.4);ctx.lineTo(end.x-6,end.y+3.4);
    ctx.closePath();
  }
  ctx.fill();ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,.28)";ctx.lineWidth=1.1;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(end.x-4,end.y-2.6);
  ctx.quadraticCurveTo(end.x+3,end.y-3.4,end.x+10,end.y-.6);ctx.stroke();
  ctx.restore();
}
/* 通用骨架演員：玩家/敵人/殘影共用（皮膚、武器掛件、體型參數化） */
function drawSkeletalActor(o){
  const st=o.state,skin=o.skin,def=o.def,fam=skelFam(def);
  const now=G.time;
  if(now<st.lastT){ /* 新局時間歸零：清掉上一局的拖尾/拖影，否則未來戳記永不過期、
       拖尾點無限累積、線寬暴增，在武器尖端黏成一顆大圓球 */
    st.trail=[];st.smear=[];st.landT=0;st.wasAir=false;st._prevUa=null;}
  const dt=clamp(now-st.lastT,0,.05)||.016;
  st.lastT=now;
  if(o.z<=14&&st.wasAir)st.landT=.28;
  st.wasAir=o.z>14;
  if(st.landT>0)st.landT-=dt;
  const taijiPose=!!(o.animId&&o.animId.indexOf("tj_")===0);
  const bareHands=taijiPose||o.artId==="taijiQuan"; /* 太極徒手，不掛手甲 */
  const gaitAnim=o.animId==="walk"||o.animId==="run";
  let sampleT=o.animT*(taijiPose?1:(fam.speed||1));
  if(gaitAnim){
    /* 相位依地面速度推進：一循環距離≈步幅（走108/跑124px），速度變步頻跟著變 */
    const spd=Math.hypot(o.vx||0,(o.vy||0)*1.5);
    st.gaitU=((st.gaitU||0)+dt*Math.max(spd,40)/(o.animId==="walk"?118:136))%1;
    sampleT=st.gaitU*(SKEL_ANIM[o.animId]?SKEL_ANIM[o.animId].dur:.5);
    st.gaitSpeed=spd;
  }
  const target=skelApplyGrammar(skelSample(o.animId,sampleT),
    def,o.animId,o.artId);
  if(o.parts&&o.animId==="idle"){ /* 華山待機持劍：肘自然下沉彎曲，非直棍平舉 */
    target.uaF=35;target.faF=83;target.wrist=-6;}
  if(o.isPlayer&&window.SKEL.stepPose&&o.z<=14){
    /* 步法前移姿勢同步：步幅越大弓步越深——前腿前探、後腿蹬直、沉身、
       重心前移、胯前送；位移量與站姿寬度對應，腳掌落點不滑（見步法層） */
    const sp=window.SKEL.stepPose;
    if(sp.amt>0){target.thF+=sp.amt*.62;target.thB-=sp.amt*.5;
      target.shF-=sp.amt*.34;target.rootY+=sp.amt*.16;
      target.rootX=(target.rootX||0)+sp.amt*.22;
      target.weight=clamp((target.weight==null?.5:target.weight)+sp.amt*.012,0,.92);}
  }
  const blend=1-Math.exp(-dt/(taijiPose?.06:gaitAnim?.028:.045));
  for(const k in POSE0)st.pose[k]+=(target[k]-st.pose[k])*blend;
  const pose=st.pose,bulk=skin.bulk||1;
  /* DNF 骨架拖影（smear）：揮擊角速度大時取樣前幀姿勢，部件沿軌跡拉伸 */
  const dUa=st._prevUa!=null?pose.uaF-st._prevUa:0;
  st._prevUa=pose.uaF;st._smearAmt=Math.abs(dUa);
  const smearing=!!o.swinging&&VFX_Q>0&&SKEL_DNF_ATTACK.has(o.animId);
  if(smearing){st.smear.push({pose:Object.assign({},pose),t:now});
    if(st.smear.length>4)st.smear.shift();}
  else if(st.smear.length&&now-st.smear[st.smear.length-1].t>.18)st.smear=[];
  const spring=(s,tgt,stiff,damp)=>{
    s.v+=((tgt-s.x)*stiff-s.v*damp)*dt;s.x+=s.v*dt;return s.x;};
  const sway=clamp(-(o.vx||0)*.045,-26,26)+pose.torso*.35;
  const damp=taijiPose?.28:1; /* 太極衣袖髮束不甩動，勁在腰胯不在衣擺 */
  if(!st.springs.skirtB){st.springs.skirtB={x:0,v:0};st.springs.skirtF={x:0,v:0};}
  const skirtA=spring(st.springs.skirt,sway*damp,42,7);
  /* 衣擺分片彈簧：後片遲滯大擺、前片跟隨快，靜止時微飄分開 */
  const skirtB=spring(st.springs.skirtB,(sway*1.4+Math.sin(now*2.1)*1.6)*damp,30,5.5);
  const skirtF=spring(st.springs.skirtF,(sway*.55+Math.sin(now*2.1+1.4)*1.1)*damp,58,8.5);
  const sleeveA=spring(st.springs.sleeve,(sway*.8+(pose.uaF-pose.faF)*.22)*damp,54,8);
  const hairA=spring(st.springs.hair,sway*1.15*(taijiPose?.5:1),36,6);
  let x=o.x,gy=o.gy,sc=o.sc;
  if(o.dyVisual&&pose.dy){ /* 敵人 dy 只作視覺深度偏移＋縮放微調，
      不改其判定道（玩家 dy 已由 skelApplyDy 真實位移 p.y） */
    gy+=pose.dy*.92;sc*=1+pose.dy*.0016;}
  const useParts=!!o.parts&&window.SKEL.skinMode!=="vector"&&partsReady();
  const partK=useParts?1.07:1; /* 華山人物顯示放大，紋樣在遊戲尺寸可讀 */
  ctx.fillStyle="rgba(32,36,31,.28)";
  ctx.beginPath();ctx.ellipse(x,gy+4,34*sc*bulk*partK*(1-clamp(o.z/420,0,.45)),10*sc,0,0,6.29);ctx.fill();
  ctx.save();
  if(o.alpha!=null)ctx.globalAlpha*=o.alpha;
  ctx.translate(x,gy-o.z*.92);
  ctx.scale(o.sign*sc*1.06*(o.scaleMul||1)*partK,sc*1.06*(o.scaleMul||1)*partK);
  if(pose.rot){ctx.translate(0,-66);ctx.rotate(pose.rot*D2R);ctx.translate(0,66);}
  const J=skelFK(pose,bulk,useParts),ink="#20241f";
  const cuffOf=(arm,k)=>({x:arm.mid.x+(arm.end.x-arm.mid.x)*k,
                           y:arm.mid.y+(arm.end.y-arm.mid.y)*k});
  const toeRot=t=>(t||0)>18?.52:(t||0)<-14?-.34:0;
  let skirtLen=bareHands?Math.min(skin.skirtLen||42,useParts?46:38)
    :(skin.skirtLen||42);
  if(gaitAnim)skirtLen=Math.min(skirtLen,useParts?48:37);
    /* 走跑長袍及膝下，分片跟步幅（見下），不再短袍露整腿 */
  else if(o.animId==="fist3"||o.animId==="tj_kick"||
    (SKEL_ANIM[o.animId]&&SKEL_ANIM[o.animId].skirtShort))
    skirtLen=Math.min(skirtLen,useParts?40:30); /* 踢腿/滑鏟/掃堂收袍露腿 */
  const famLen=(o.animId&&(o.animId.indexOf("fist")===0||
    (SKEL_ANIM[o.animId]&&SKEL_ANIM[o.animId].fistLike)))?fam.len*.52:fam.len;
  if(smearing&&st.smear.length>1&&Math.abs(dUa)>2.5){
    const ghosts=VFX_Q>=2?st.smear.slice(0,-1):st.smear.slice(-2,-1);
    ctx.save();ctx.lineCap="round";
    ghosts.forEach((snap,gi)=>{
      const GJ=skelFK(snap.pose,bulk,useParts);
      const ga=(90-snap.pose.faF+snap.pose.wrist)*D2R; /* 武器=前臂延長線 */
      const tip={x:GJ.armF.end.x+Math.cos(ga)*famLen*1.22,
                 y:GJ.armF.end.y+Math.sin(ga)*famLen*1.22};
      const alpha=.10+gi*.06;
      ctx.strokeStyle=hexA(o.trailColor||skin.torso.trim,alpha+.10);
      ctx.lineWidth=15-gi*3;
      ctx.beginPath();ctx.moveTo(GJ.shoulder.x,GJ.shoulder.y);
      ctx.lineTo(GJ.armF.end.x,GJ.armF.end.y);ctx.lineTo(tip.x,tip.y);ctx.stroke();
      if(!useParts)ctx.strokeStyle=hexA(skin.sleeve.main,alpha);
      else ctx.strokeStyle="rgba(0,0,0,0)";
      ctx.lineWidth=19-gi*4;
      ctx.beginPath();ctx.moveTo(GJ.shoulder.x,GJ.shoulder.y);
      ctx.lineTo(GJ.armF.mid.x,GJ.armF.mid.y);ctx.stroke();
    });
    ctx.restore();
  }
  if(useParts){
    const hj={x:J.head.x-4,y:J.head.y-5};
    drawPart("hair",hj,{x:hj.x-5-clamp(hairA,-12,12)*.5,y:hj.y+46},46,{wm:.78});
  }else if(skin.capeOn){
    const capePx=skirtLen*(skin.capeLen||1); /* 短披/長披（外觀可選） */
    ctx.fillStyle=skelGrad(J.shoulder.x,J.shoulder.y,J.hip.x-24-skirtA,
      J.hip.y+capePx,skin.cape.main,.14,-.30);
    ctx.strokeStyle=ink;ctx.lineWidth=1.6;
    ctx.beginPath();
    ctx.moveTo(J.shoulder.x-6,J.shoulder.y+2);
    ctx.quadraticCurveTo(J.hip.x-27-skirtA*.7,J.hip.y+18,J.hip.x-19-skirtA,J.hip.y+capePx+3);
    ctx.quadraticCurveTo(J.hip.x-10-skirtA*.6,J.hip.y+capePx-4,J.hip.x-4,J.hip.y+capePx-9);
    ctx.quadraticCurveTo(J.hip.x-2,J.hip.y+20,J.hip.x-2,J.hip.y+4);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle="rgba(0,0,0,.28)";ctx.lineWidth=1.3;
    ctx.beginPath();
    ctx.moveTo(J.shoulder.x-8,J.shoulder.y+8);
    ctx.quadraticCurveTo(J.hip.x-18-skirtB*.7,J.hip.y+24,J.hip.x-14-skirtB,J.hip.y+capePx-2);
    ctx.stroke();
    ctx.strokeStyle=skin.torso.trim;ctx.lineWidth=1.6;
    ctx.beginPath();
    ctx.moveTo(J.hip.x-19-skirtA,J.hip.y+capePx+3);
    ctx.quadraticCurveTo(J.hip.x-10-skirtA*.6,J.hip.y+capePx-4,J.hip.x-4,J.hip.y+capePx-9);
    ctx.stroke();
  }
  /* 遠側腿/臂（暗色後層）＋副手武器（雙持）；
     部件圖開啟時向量底層全隱藏，只留大腿/前臂銜接填充 */
  if(useParts){
    skelLimb(J.hipB,J.legB.mid,7.5,"#2c3644");
    skelLimb(J.armB.mid,J.armB.end,6,skin.sleeve.mainFar);
  }else{
  skelLimb(J.hipB,J.legB.mid,11*bulk,skin.pants.mainFar);
  skelLimb(J.legB.mid,J.legB.end,9*bulk,skin.pants.mainFar);
  skelFoot(J.legB.end,pose.toeB,1-(pose.weight==null?.5:pose.weight),skin,true);
  skelLimb(J.shoulderB,J.armB.mid,10*bulk,skin.sleeve.mainFar);
  skelLimb(J.armB.mid,J.armB.end,8*bulk,skin.sleeve.mainFar);
  if(bareHands)skelHand(J.armB.end,pose.handB,pose.finB,skin,true);
  else{ctx.fillStyle=skelShade(skin.hand.skin,-.18);
    ctx.strokeStyle="rgba(24,28,26,.7)";ctx.lineWidth=1.1;
    ctx.beginPath();ctx.ellipse(J.armB.end.x,J.armB.end.y,4.6,4.1,.4,0,6.29);
    ctx.fill();ctx.stroke();}
  }
  if(fam.dual&&!bareHands){
    const wAngB=(90-pose.faB+pose.wrist)*D2R;
    ctx.save();ctx.translate(J.armB.end.x,J.armB.end.y);ctx.rotate(wAngB);
    ctx.globalAlpha*=.92;drawWeaponShape(def,famLen*.92);ctx.restore();
  }
  if(useParts){
    drawPart("thigh",J.hipB,J.legB.mid,38,{dark:true,wm:.82,outline:true});
    drawPart("shin",J.legB.mid,J.legB.end,38,{dark:true,wm:.74,outline:true});
    drawPart("boot",J.legB.end,{x:J.legB.end.x+20,y:J.legB.end.y},20,
      {dark:true,darker:true,wm:.94,outline:true,rot:toeRot(pose.toeB)});
    drawPart("sleeve",J.shoulderB,J.armB.mid,37,
      {dark:true,darker:true,wm:.88,outline:true,clipY:[0,.72]});
    drawPart("sleeve",J.armB.mid,cuffOf(J.armB,.55),28,
      {dark:true,darker:true,wm:.80,outline:true,clipY:[.36,1],ayOff:59.6});
    drawPart("forearm",J.armB.end,J.armB.mid,10,{dark:true,outline:true});
    const hbAng=fam.dual&&!bareHands?(90-pose.faB+pose.wrist)*D2R:
      Math.atan2(J.armB.end.y-J.armB.mid.y,J.armB.end.x-J.armB.mid.x);
    drawPart("hand",J.armB.end,
      {x:J.armB.end.x+Math.cos(hbAng)*8.5,y:J.armB.end.y+Math.sin(hbAng)*8.5},
      8.5,{dark:true,darker:true,wm:.9,outline:true});
  }
  /* 衣擺（彈簧擺動，畫在近側腿之後層） */
  const skirtJoint={x:J.hip.x,y:J.hip.y-7},
    skirtDir={x:J.hip.x-skirtA*.9+(pose.thF+pose.thB)*.06,
              y:J.hip.y+skirtLen},
    skirtWm=clamp(68/Math.max(skirtLen+7,1),.92,1.15), /* 側面袍面加寬覆大腿 */
    /* 分片跟步幅：前片隨前腿、後片隨後腿擺，走路衣擺不穿腿；
       站立/攻擊只微跟站姿，彈簧遲滯保留飄動 */
    strideK=gaitAnim?.5:.22,
    skirtRotB=clamp((skirtB-skirtA)*.9/(skirtLen+7)
      +pose.thB*D2R*strideK,-.55,.55),
    skirtRotF=clamp((skirtF-skirtA)*.9/(skirtLen+7)
      +pose.thF*D2R*strideK,-.55,.55);
  if(useParts){
    /* 衣擺下緣飄動分片：後片遲滯大擺、中片跟隨、前片稍後疊近腿 */
    drawPart("skirt",skirtJoint,skirtDir,skirtLen+7,
      {wm:skirtWm,clip:[0,.37],rot:skirtRotB});
    drawPart("skirt",skirtJoint,skirtDir,skirtLen+7,
      {wm:skirtWm,clip:[.34,.66],rot:(skirtRotB+skirtRotF)*.35});
  }else{
  /* 長袍三片布料：後片壓暗遲滯、中片漸層主體、前片提亮跟步，
     摺影隨彈簧擺、雙道鑲邊、波浪下緣——布料物理讀得出層次 */
  const hemB={x:J.hip.x-13-skirtB*1.1,y:J.hip.y+skirtLen+2},
        hemM={x:J.hip.x+1-skirtA*.55,y:J.hip.y+skirtLen-6},
        hemF={x:J.hip.x+15-skirtF*.4,y:J.hip.y+skirtLen};
  ctx.strokeStyle=ink;ctx.lineWidth=1.6;ctx.lineJoin="round";
  ctx.fillStyle=skelShade(skin.skirt.main,-.30); /* 後片 */
  ctx.beginPath();
  ctx.moveTo(J.hip.x-12*bulk,J.hip.y-5);
  ctx.quadraticCurveTo(J.hip.x-21-skirtB*.8,J.hip.y+skirtLen*.6,hemB.x,hemB.y);
  ctx.quadraticCurveTo(J.hip.x-6-skirtB*.6,J.hip.y+skirtLen-3,J.hip.x-4,J.hip.y-3);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=skelGrad(J.hip.x+8,J.hip.y-4,J.hip.x-14-skirtA,
    J.hip.y+skirtLen,skin.skirt.main,.16,-.24); /* 中片 */
  ctx.beginPath();
  ctx.moveTo(J.hip.x-11*bulk,J.hip.y-5);
  ctx.quadraticCurveTo(J.hip.x-17-skirtA*.9,J.hip.y+skirtLen*.62,hemB.x+3,hemB.y-1);
  ctx.quadraticCurveTo((hemB.x+hemM.x)/2,J.hip.y+skirtLen+1,hemM.x,hemM.y);
  ctx.quadraticCurveTo(J.hip.x+8-skirtA*.3,J.hip.y+skirtLen*.5,J.hip.x+10*bulk,J.hip.y-5);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=skelGrad(J.hip.x+14,J.hip.y,J.hip.x+2-skirtF,
    J.hip.y+skirtLen,skin.skirt.main,.26,-.10); /* 前片 */
  ctx.beginPath();
  ctx.moveTo(J.hip.x+3,J.hip.y-5);
  ctx.quadraticCurveTo(J.hip.x+16*bulk,J.hip.y+skirtLen*.42,hemF.x,hemF.y);
  ctx.quadraticCurveTo((hemF.x+hemM.x)/2+2,J.hip.y+skirtLen-1,hemM.x+2,hemM.y+1);
  ctx.quadraticCurveTo(J.hip.x+6-skirtF*.5,J.hip.y+skirtLen*.45,J.hip.x+3,J.hip.y-5);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle="rgba(32,36,31,.34)";ctx.lineWidth=1.3;ctx.lineCap="round";
  ctx.beginPath(); /* 摺影三道，隨各片彈簧彎曲 */
  ctx.moveTo(J.hip.x-7,J.hip.y+2);
  ctx.quadraticCurveTo(J.hip.x-10-skirtB*.7,J.hip.y+skirtLen*.55,hemB.x+5,hemB.y-4);
  ctx.moveTo(J.hip.x,J.hip.y+2);
  ctx.quadraticCurveTo(J.hip.x-2-skirtA*.7,J.hip.y+skirtLen*.55,hemM.x-2,hemM.y-3);
  ctx.moveTo(J.hip.x+8,J.hip.y+2);
  ctx.quadraticCurveTo(J.hip.x+10-skirtF*.6,J.hip.y+skirtLen*.5,hemF.x-4,hemF.y-4);
  ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,.22)";ctx.lineWidth=1.6;
  ctx.beginPath(); /* 前片受光摺 */
  ctx.moveTo(J.hip.x+11,J.hip.y+4);
  ctx.quadraticCurveTo(J.hip.x+13-skirtF*.5,J.hip.y+skirtLen*.5,hemF.x-2,hemF.y-6);
  ctx.stroke();
  ctx.strokeStyle=skin.skirt.trim;ctx.lineWidth=2.4; /* 下襬鑲邊 */
  ctx.beginPath();
  ctx.moveTo(hemB.x,hemB.y);
  ctx.quadraticCurveTo((hemB.x+hemM.x)/2,J.hip.y+skirtLen+1,hemM.x,hemM.y);
  ctx.quadraticCurveTo((hemF.x+hemM.x)/2+2,J.hip.y+skirtLen-1,hemF.x,hemF.y);
  ctx.stroke();
  ctx.strokeStyle=skelShade(skin.skirt.trim,.35);ctx.lineWidth=1;
  ctx.beginPath();
  ctx.moveTo(hemB.x+1,hemB.y-3.4);
  ctx.quadraticCurveTo((hemB.x+hemM.x)/2,J.hip.y+skirtLen-2.4,hemM.x,hemM.y-3.4);
  ctx.quadraticCurveTo((hemF.x+hemM.x)/2+2,J.hip.y+skirtLen-4.4,hemF.x-1,hemF.y-3.4);
  ctx.stroke();
  if(skin.patch){ctx.fillStyle="rgba(138,122,74,.75)";
    ctx.fillRect(J.hip.x-9,J.hip.y+14,9,8);ctx.fillRect(J.hip.x+3,J.hip.y+24,7,7);}
  }
  /* 近側腿（部件圖時只留大腿銜接，靴/小腿部件覆蓋其餘） */
  if(useParts)skelLimb(J.hipF,J.legF.mid,8,"#334154");
  else{
  skelLimb(J.hipF,J.legF.mid,12*bulk,skin.pants.main);
  skelLimb(J.legF.mid,J.legF.end,9.5*bulk,skin.pants.main);
  skelFoot(J.legF.end,pose.toeF,pose.weight,skin,false);
  }
  if(useParts){
    drawPart("thigh",J.hipF,J.legF.mid,38,{wm:.82,outline:true});
    drawPart("shin",J.legF.mid,J.legF.end,38,{wm:.74,outline:true});
    drawPart("boot",J.legF.end,{x:J.legF.end.x+23,y:J.legF.end.y},23,
      {wm:.96,outline:true,rot:toeRot(pose.toeF)});
    drawPart("skirt",skirtJoint,skirtDir,skirtLen+7,
      {wm:skirtWm,clip:[.63,1],rot:skirtRotF});
  }
  /* 上身衣（部件圖時向量軀幹/藍腰帶全隱藏） */
  const ta=pose.torso*D2R;
  if(!useParts){
  ctx.save();ctx.translate(J.hip.x,J.hip.y);ctx.rotate(ta);
  /* 收腰軀幹：肩寬腰窄、橫向漸層（胸前受光、背側壓暗） */
  ctx.fillStyle=skelGrad(13*bulk,-20,-14*bulk,-6,skin.torso.main,.18,-.26);
  ctx.strokeStyle=ink;ctx.lineWidth=1.7;
  const chestCurve=(pose.chest||0)*.55,breathW=(pose.breath||0)*1.1;
  ctx.beginPath();
  ctx.moveTo(-10.5*bulk,5);
  ctx.quadraticCurveTo(-13*bulk-chestCurve,-14,-10.5*bulk,-31); /* 拔背 */
  ctx.quadraticCurveTo(-4,-38.5-breathW,3,-38-breathW); /* 肩斜 */
  ctx.quadraticCurveTo(10*bulk,-36,11.5*bulk,-30);
  ctx.quadraticCurveTo(12*bulk-chestCurve*.7,-13,11*bulk,5); /* 含胸收腰 */
  ctx.quadraticCurveTo(0,9.5,-10.5*bulk,5);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle="rgba(32,36,31,.26)";ctx.lineWidth=1.2;ctx.lineCap="round";
  ctx.beginPath(); /* 衣紋摺：腋下與腰側 */
  ctx.moveTo(9*bulk,-24);ctx.quadraticCurveTo(7*bulk,-14,8.5*bulk,-4);
  ctx.moveTo(-8*bulk,-22);ctx.quadraticCurveTo(-6.5*bulk,-12,-7.5*bulk,-3);
  ctx.stroke();
  /* 交領：內衫 V＋雙層領緣（外領鑲邊、內領壓暗） */
  ctx.fillStyle=skelGrad(6,-36,-2,-16,skin.torso.inner,.12,-.18);
  ctx.beginPath();ctx.moveTo(-3.5,-37);ctx.lineTo(7.5,-35);ctx.lineTo(1.5,-17);
  ctx.closePath();ctx.fill();
  ctx.strokeStyle=skelShade(skin.torso.trim,-.25);ctx.lineWidth=4.6;
  ctx.beginPath();ctx.moveTo(-5.5,-37.5);ctx.lineTo(2,-15.5);ctx.lineTo(10,-36);ctx.stroke();
  ctx.strokeStyle=skin.torso.trim;ctx.lineWidth=2.2;
  ctx.beginPath();ctx.moveTo(-5.5,-37.5);ctx.lineTo(2,-15.5);ctx.lineTo(10,-36);ctx.stroke();
  ctx.strokeStyle=skelShade(skin.torso.trim,.45);ctx.lineWidth=.9;
  ctx.beginPath();ctx.moveTo(-4.2,-36.6);ctx.lineTo(2.6,-17.5);ctx.lineTo(9,-35.2);ctx.stroke();
  ctx.fillStyle=skin.torso.trim; /* 領口盤扣 */
  ctx.beginPath();ctx.arc(2,-15.5,1.9,0,6.29);ctx.fill();
  if(skin.patch){ctx.fillStyle="rgba(90,86,62,.8)";ctx.fillRect(-10,-22,8,7);}
  if(skin.beads){ctx.fillStyle="#4a3a26";
    for(let i=0;i<6;i++){ctx.beginPath();
      ctx.arc(-5+i*2.2,-32+Math.sin(i/5*Math.PI)*9,1.9,0,6.29);ctx.fill();}}
  /* 腰帶：漸層帶身＋扣＋結＋兩條垂帶（隨衣擺彈簧飄）＋腰牌 */
  ctx.fillStyle=skelGrad(0,-4,0,5,skin.belt.main,.22,-.30);
  ctx.strokeStyle=ink;ctx.lineWidth=1.3;
  ctx.beginPath();
  ctx.moveTo(-11.5*bulk,-3.5);ctx.lineTo(11.5*bulk,-3.5);
  ctx.lineTo(11*bulk,3.5);ctx.quadraticCurveTo(0,5.5,-11*bulk,3.5);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle=skelShade(skin.belt.main,.4);ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(-11*bulk,-1.8);ctx.lineTo(11*bulk,-1.8);ctx.stroke();
  ctx.fillStyle=skelGrad(-3,-3,4,3,skin.belt.buckle,.35,-.25);
  ctx.strokeStyle=ink;ctx.lineWidth=1.1;
  ctx.beginPath();ctx.rect(-3.2,-2.6,7,5.4);ctx.fill();ctx.stroke();
  ctx.fillStyle=skelShade(skin.belt.buckle,-.35);
  ctx.beginPath();ctx.arc(.3,0,1.5,0,6.29);ctx.fill();
  const sash=clamp(skirtA*.55,-14,14);
  ctx.fillStyle=skelShade(skin.belt.main,.08);ctx.strokeStyle=ink;ctx.lineWidth=1.1;
  ctx.beginPath(); /* 垂帶長 */
  ctx.moveTo(-6*bulk,3.5);
  ctx.quadraticCurveTo(-8*bulk-sash*.6,12,-7*bulk-sash,20);
  ctx.lineTo(-3.4*bulk-sash,19);
  ctx.quadraticCurveTo(-4*bulk-sash*.5,11,-3*bulk,3.5);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath(); /* 垂帶短 */
  ctx.moveTo(-2.6*bulk,3.5);
  ctx.quadraticCurveTo(-3.4*bulk-sash*.5,10,-2.8*bulk-sash*.85,15.5);
  ctx.lineTo(.4*bulk-sash*.85,14.6);
  ctx.quadraticCurveTo(-.2*bulk-sash*.4,9,.6*bulk,3.5);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle=skin.belt.buckle;ctx.lineWidth=1.2; /* 腰牌繩＋牌 */
  ctx.beginPath();ctx.moveTo(8.5*bulk,3);ctx.lineTo(9.5*bulk-sash*.3,9);ctx.stroke();
  ctx.fillStyle=skelShade(skin.belt.buckle,.15);ctx.strokeStyle=ink;ctx.lineWidth=1;
  ctx.beginPath();ctx.ellipse(9.8*bulk-sash*.3,12,2.6,3.6,.15,0,6.29);
  ctx.fill();ctx.stroke();
  if(skin.gourd){ctx.fillStyle="#8a6a3a";ctx.strokeStyle=ink;ctx.lineWidth=1.2;
    ctx.beginPath();ctx.arc(-15*bulk,8,5,0,6.29);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(-15*bulk,2,3.2,0,6.29);ctx.fill();ctx.stroke();}
  if(skin.pouch){ctx.fillStyle="#26243e";ctx.strokeStyle=ink;ctx.lineWidth=1.2;
    ctx.fillRect(9*bulk,2,9,11);ctx.strokeRect(9*bulk,2,9,11);}
  if(skin.acc==="jade"){ /* 玉佩：繩結＋玉環＋穗，隨衣擺彈簧擺 */
    ctx.strokeStyle="#8c2a20";ctx.lineWidth=1.4;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(6*bulk,3.5);
    ctx.quadraticCurveTo(6.6*bulk-sash*.4,8,6.2*bulk-sash*.7,11);ctx.stroke();
    ctx.fillStyle=skelGrad(3,11,9,19,"#5e9b7a",.4,-.3);
    ctx.strokeStyle=ink;ctx.lineWidth=1.1;
    ctx.beginPath();ctx.ellipse(6.2*bulk-sash*.7,15,3.4,4.4,.12,0,6.29);
    ctx.fill();ctx.stroke();
    ctx.fillStyle="#e9f2e4";ctx.beginPath();
    ctx.ellipse(6.2*bulk-sash*.7,15,1.5,2.2,.12,0,6.29);ctx.fill();
    ctx.strokeStyle="#8c2a20";ctx.lineWidth=1.2;
    for(let i=-1;i<=1;i++){ctx.beginPath();
      ctx.moveTo(6.2*bulk-sash*.7+i*1.4,19);
      ctx.quadraticCurveTo(6.2*bulk-sash+i*1.8,23,6*bulk-sash*1.15+i*2,26.5);
      ctx.stroke();}
  }
  if(skin.acc==="tassel"){ /* 紅流蘇：金帽＋絲束，隨衣擺彈簧擺 */
    ctx.fillStyle="#c9a24a";ctx.strokeStyle=ink;ctx.lineWidth=1.1;
    ctx.beginPath();ctx.moveTo(-9.5*bulk,3.5);ctx.lineTo(-6.5*bulk,3.5);
    ctx.lineTo(-7*bulk-sash*.5,8);ctx.lineTo(-9*bulk-sash*.5,8);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle="#b3392b";ctx.lineWidth=1.5;ctx.lineCap="round";
    for(let i=0;i<5;i++){const fx=-9.2*bulk+i*1.15;
      ctx.beginPath();ctx.moveTo(fx-sash*.5,8);
      ctx.quadraticCurveTo(fx-sash*.9,15,fx-sash*1.25+(i-2)*.7,22.5);
      ctx.stroke();}
  }
  if(skin.acc==="fan"){ /* 腰插摺扇：扇骨束斜插腰後 */
    ctx.save();ctx.translate(-11*bulk,1);ctx.rotate(.62+sash*.012);
    ctx.fillStyle="#e9dfc4";ctx.strokeStyle=ink;ctx.lineWidth=1.1;
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-4.6,17);
    ctx.quadraticCurveTo(0,19.6,4.6,17);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle="rgba(90,70,50,.7)";ctx.lineWidth=.9;
    for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(0,1);
      ctx.lineTo(i*2.1,17.4-Math.abs(i)*.7);ctx.stroke();}
    ctx.strokeStyle="#8c2a20";ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(-3.4,6.5);ctx.lineTo(3.4,6.5);ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  }
  if(useParts){
    ctx.fillStyle="#2e3a4a"; /* 胯部銜接： plug 軀幹與衣擺間缺口 */
    ctx.beginPath();ctx.ellipse(J.hip.x,J.hip.y-2,6.5,8,ta,0,6.29);ctx.fill();
    skelLimb(J.shoulder,J.head,5.5,"#d9b48c"); /* 頸銜接（頭部件含頸延伸） */
    drawPart("torso",{x:J.hip.x,y:J.hip.y+6},J.shoulder,49,{wm:1.04});
  }
  /* 頭＋髮型/頭飾（門派與兵種區分；部件圖時向量頭/紅髮帶全隱藏） */
  if(!useParts){
  /* 頸＋修長臉型：橢圓下頜收窄、膚色漸層、耳 */
  skelLimb({x:J.shoulder.x+1,y:J.shoulder.y+1},
    {x:J.head.x,y:J.head.y+6},6,skin.head.skin);
  ctx.fillStyle=skelGrad(J.head.x+7,J.head.y-6,J.head.x-7,J.head.y+7,
    skin.head.skin,.16,-.20);
  ctx.strokeStyle=ink;ctx.lineWidth=1.6;
  ctx.beginPath();
  ctx.moveTo(J.head.x-7.6,J.head.y-4);
  ctx.quadraticCurveTo(J.head.x-8.2,J.head.y-11,J.head.x-1,J.head.y-11.6);
  ctx.quadraticCurveTo(J.head.x+7.8,J.head.y-11.2,J.head.x+7.6,J.head.y-3);
  ctx.quadraticCurveTo(J.head.x+7,J.head.y+4.5,J.head.x+2.6,J.head.y+8.6);
  ctx.quadraticCurveTo(J.head.x-2,J.head.y+9.4,J.head.x-5.4,J.head.y+5);
  ctx.quadraticCurveTo(J.head.x-7.4,J.head.y+1,J.head.x-7.6,J.head.y-4);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=skelShade(skin.head.skin,-.10);ctx.strokeStyle="rgba(24,28,26,.5)";
  ctx.lineWidth=1;
  ctx.beginPath();ctx.ellipse(J.head.x-3.4,J.head.y+.6,1.9,2.7,.1,0,6.29);
  ctx.fill();ctx.stroke();
  ctx.fillStyle=skin.head.hair;
  if(skin.hair==="shaved"){
    ctx.beginPath();ctx.arc(J.head.x-1,J.head.y-3.5,8.4,Math.PI*.95,Math.PI*1.95);ctx.fill();
    ctx.strokeStyle=skelShade(skin.head.hair,.5);ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(J.head.x-1,J.head.y-3.5,7.2,Math.PI*1.15,Math.PI*1.8);ctx.stroke();
  }else if(skin.hair==="hood"){
    ctx.beginPath();ctx.arc(J.head.x-2,J.head.y-2,13,Math.PI*.72,Math.PI*2.12);
    ctx.quadraticCurveTo(J.head.x-14,J.head.y+14,J.head.x-7,J.head.y+16);
    ctx.quadraticCurveTo(J.head.x-9,J.head.y+2,J.head.x-6,J.head.y-8);ctx.closePath();ctx.fill();
    ctx.fillStyle=skin.torso.main;
    ctx.fillRect(J.head.x+1,J.head.y+3,10,6); /* 面罩 */
  }else if(skin.hair==="hat"){
    ctx.beginPath();ctx.arc(J.head.x-1.2,J.head.y-3.2,8.5,Math.PI*.82,Math.PI*2.02);ctx.fill();
    ctx.fillStyle="#8a6f42";ctx.strokeStyle=ink;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.ellipse(J.head.x,J.head.y-9,19,5,-.08,0,6.29);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(J.head.x,J.head.y-10,9,Math.PI,0);ctx.fill();ctx.stroke();
  }else if(skin.hair==="crown"){
    ctx.beginPath();ctx.arc(J.head.x-1.2,J.head.y-3.2,8.5,Math.PI*.82,Math.PI*2.02);ctx.fill();
    ctx.fillStyle="#a87c2f";ctx.strokeStyle=ink;ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(J.head.x-9,J.head.y-12);ctx.lineTo(J.head.x-6,J.head.y-21);
    ctx.lineTo(J.head.x-1,J.head.y-14);ctx.lineTo(J.head.x+3,J.head.y-22);
    ctx.lineTo(J.head.x+7,J.head.y-13);ctx.closePath();ctx.fill();ctx.stroke();
  }else{
    ctx.beginPath();ctx.arc(J.head.x-1.2,J.head.y-3.2,8.5,Math.PI*.82,Math.PI*2.02);ctx.fill();
    if(skin.hair==="bun"){
      ctx.beginPath();ctx.arc(J.head.x-3.5,J.head.y-11,4.8,0,6.29);ctx.fill();
      ctx.strokeStyle=skin.headwear.pin;ctx.lineWidth=2.6;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(J.head.x-10,J.head.y-15);ctx.lineTo(J.head.x+3,J.head.y-11);ctx.stroke();
    }else if(skin.hair==="pony"){ /* 高馬尾：冠頂束結＋金環，尾束見髮束段 */
      ctx.beginPath();ctx.arc(J.head.x-4,J.head.y-12.5,4.4,0,6.29);ctx.fill();
      ctx.strokeStyle="#c9a24a";ctx.lineWidth=2.4;ctx.lineCap="round";
      ctx.beginPath();ctx.arc(J.head.x-4,J.head.y-11,4.6,Math.PI*.15,Math.PI*.95);ctx.stroke();
    }else if(skin.hair==="twin"){ /* 雙髻：雙團＋紅繩結 */
      ctx.beginPath();ctx.arc(J.head.x-8,J.head.y-9.5,4.6,0,6.29);ctx.fill();
      ctx.beginPath();ctx.arc(J.head.x+5.5,J.head.y-10.5,4.3,0,6.29);ctx.fill();
      ctx.fillStyle=skin.headwear.ribbon;
      ctx.beginPath();ctx.arc(J.head.x-8,J.head.y-12.5,1.9,0,6.29);ctx.fill();
      ctx.beginPath();ctx.arc(J.head.x+5.5,J.head.y-13.4,1.8,0,6.29);ctx.fill();
    }else if(skin.hair==="band"){
      ctx.strokeStyle=skin.headwear.ribbon;ctx.lineWidth=4.4;ctx.lineCap="round";
      ctx.beginPath();ctx.arc(J.head.x-1,J.head.y-5,10.4,Math.PI*1.02,Math.PI*1.92);ctx.stroke();
    }else if(skin.hair==="messy"){
      ctx.beginPath();
      for(let i=0;i<5;i++){const a=Math.PI*(.95+i*.24);
        ctx.moveTo(J.head.x+Math.cos(a)*9,J.head.y-3+Math.sin(a)*9);
        ctx.lineTo(J.head.x+Math.cos(a)*15,J.head.y-6+Math.sin(a)*13);}
      ctx.strokeStyle=skin.head.hair;ctx.lineWidth=3.4;ctx.lineCap="round";ctx.stroke();
    }
  }
  if(skin.hair!=="hood"&&skin.hair!=="hat"&&skin.hair!=="crown"){
    ctx.strokeStyle=skelShade(skin.head.hair,.55);ctx.lineWidth=1.1;
    ctx.lineCap="round";
    for(let i=0;i<3;i++){ctx.beginPath();
      ctx.arc(J.head.x-1.2,J.head.y-3.2,7.6-i*1.7,
        Math.PI*(1.02+i*.1),Math.PI*(1.72+i*.06));ctx.stroke();}
    ctx.strokeStyle=skin.head.hair;ctx.lineWidth=1.6; /* 鬢角 */
    ctx.beginPath();ctx.moveTo(J.head.x-6.8,J.head.y-5);
    ctx.quadraticCurveTo(J.head.x-7.4,J.head.y+1,J.head.x-6.2,J.head.y+6);ctx.stroke();
  }
  /* 髮束（彈簧）：雙髻雙尾、高馬尾冠頂垂尾、披髮寬長、其餘單束 */
  if(skin.hair==="twin"){
    ctx.fillStyle=skelGrad(J.head.x-8,J.head.y-9,J.head.x-15-hairA,J.head.y+24,
      skin.head.hair,.28,-.15);
    ctx.strokeStyle="rgba(24,28,26,.65)";ctx.lineWidth=1.2;
    ctx.beginPath();
    ctx.moveTo(J.head.x-9.5,J.head.y-8);
    ctx.quadraticCurveTo(J.head.x-16-hairA*.6,J.head.y+6,J.head.x-14.5-hairA,J.head.y+23);
    ctx.quadraticCurveTo(J.head.x-10.5-hairA*.6,J.head.y+9,J.head.x-6.5,J.head.y-6);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(J.head.x+6.5,J.head.y-9);
    ctx.quadraticCurveTo(J.head.x+11-hairA*.4,J.head.y+4,J.head.x+9.5-hairA*.7,J.head.y+19);
    ctx.quadraticCurveTo(J.head.x+6-hairA*.4,J.head.y+6,J.head.x+3.8,J.head.y-7);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle=skin.headwear.ribbon;ctx.lineWidth=1.8;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(J.head.x-8,J.head.y-12);
    ctx.quadraticCurveTo(J.head.x-14-hairA*.7,J.head.y-2,J.head.x-13.5-hairA,J.head.y+9);
    ctx.stroke();
  }else if(skin.hair!=="shaved"&&skin.hair!=="hood"){
    const pony=skin.hair==="pony",loose=skin.hair==="loose";
    const pt={x:J.head.x-(loose?14:11)-hairA*(pony?1.25:1),
      y:J.head.y+(pony?36:loose?40:30)};
    ctx.fillStyle=skelGrad(J.head.x-5,J.head.y-8,pt.x,pt.y,skin.head.hair,.28,-.15);
    ctx.strokeStyle="rgba(24,28,26,.65)";ctx.lineWidth=1.2;
    ctx.beginPath();
    ctx.moveTo(J.head.x-4.5,J.head.y-(pony?13.5:9.5));
    ctx.quadraticCurveTo(J.head.x-(loose?17:14)-hairA*.55,J.head.y+8,pt.x,pt.y);
    ctx.quadraticCurveTo(J.head.x-(loose?12.5:9.5)-hairA*.7,J.head.y+12,J.head.x-8.6,J.head.y-4);
    ctx.quadraticCurveTo(J.head.x-7,J.head.y-8.6,J.head.x-4.5,J.head.y-(pony?13.5:9.5));
    ctx.closePath();ctx.fill();ctx.stroke();
    if(loose){ /* 披髮前束垂肩 */
      ctx.beginPath();
      ctx.moveTo(J.head.x+6.8,J.head.y-6);
      ctx.quadraticCurveTo(J.head.x+10.5-hairA*.35,J.head.y+10,J.head.x+8-hairA*.6,J.head.y+26);
      ctx.quadraticCurveTo(J.head.x+5.4-hairA*.35,J.head.y+10,J.head.x+4.2,J.head.y-4);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    ctx.strokeStyle=skelShade(skin.head.hair,.6);ctx.lineWidth=1;ctx.lineCap="round";
    for(let i=0;i<3;i++){ctx.beginPath();
      ctx.moveTo(J.head.x-6-i*1.3,J.head.y-7+i*2);
      ctx.quadraticCurveTo(J.head.x-12.5-hairA*.55-i,J.head.y+9+i*3,
        pt.x+1.6-i*1.4,pt.y-3-i*4);ctx.stroke();}
    ctx.strokeStyle=skin.headwear.ribbon;ctx.lineWidth=2.2;
    ctx.beginPath();ctx.moveTo(J.head.x-6,J.head.y-11);
    ctx.quadraticCurveTo(J.head.x-15-hairA*.7,J.head.y+1,J.head.x-14.5-hairA,J.head.y+15);
    ctx.stroke();
    ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(J.head.x-5,J.head.y-10.4);
    ctx.quadraticCurveTo(J.head.x-12.5-hairA*.65,J.head.y+3,J.head.x-11.5-hairA,J.head.y+12);
    ctx.stroke();
  }
  const gz=clamp(pose.gaze||0,-12,22);
  ctx.strokeStyle=ink;ctx.lineWidth=1.7;ctx.lineCap="round"; /* 眉 */
  ctx.beginPath();
  ctx.moveTo(J.head.x+2.2+gz*.05,J.head.y-3.6-gz*.02);
  ctx.quadraticCurveTo(J.head.x+5+gz*.06,J.head.y-4.6-gz*.03,
    J.head.x+7.2+gz*.06,J.head.y-3.4-gz*.02);ctx.stroke();
  ctx.fillStyle=ink;ctx.beginPath(); /* 眼 */
  ctx.ellipse(J.head.x+5+gz*.07,J.head.y-1.2-gz*.035,1.35,1.7,0,0,6.29);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.85)";ctx.beginPath();
  ctx.arc(J.head.x+5.5+gz*.07,J.head.y-1.9-gz*.035,.45,0,6.29);ctx.fill();
  ctx.strokeStyle="rgba(90,60,40,.55)";ctx.lineWidth=1; /* 鼻樑 */
  ctx.beginPath();ctx.moveTo(J.head.x+7.3,J.head.y-.4);
  ctx.quadraticCurveTo(J.head.x+7.9,J.head.y+1.8,J.head.x+6.6,J.head.y+3.2);ctx.stroke();
  }
  if(useParts)drawPart("head",J.shoulder,J.head,12,{wm:.94}); /* 不再橫向壓扁臉 */
  /* 近側臂＋袖（部件圖時只留前臂銜接） */
  if(useParts)skelLimb(J.armF.mid,J.armF.end,6.5,skin.sleeve.mainFar);
  else skelLimb(J.shoulderF,J.armF.mid,(skin.sleeveW||11.5)*bulk,skin.sleeve.main);
  const cuff={x:J.armF.mid.x+(J.armF.end.x-J.armF.mid.x)*(bareHands?.34:.55),
              y:J.armF.mid.y+(J.armF.end.y-J.armF.mid.y)*(bareHands?.34:.55)};
  const cw=bareHands?.62:1;
  if(!useParts){
  ctx.fillStyle=skelGrad(cuff.x+9*cw,cuff.y-6*cw,cuff.x-11*cw-sleeveA,
    cuff.y+18*cw,skin.sleeve.main,.20,-.28);
  ctx.strokeStyle=ink;ctx.lineWidth=1.6;ctx.lineJoin="round";
  ctx.beginPath();
  ctx.moveTo(cuff.x-7.5*cw,cuff.y-6.5*cw);
  ctx.quadraticCurveTo(cuff.x-13.5*cw-sleeveA*.5,cuff.y+11*cw,
    cuff.x-5.5*cw-sleeveA,cuff.y+21*cw);
  ctx.quadraticCurveTo(cuff.x+2*cw-sleeveA*.7,cuff.y+18.5*cw,
    cuff.x+9.5*cw-sleeveA*.4,cuff.y+15.5*cw);
  ctx.quadraticCurveTo(cuff.x+11*cw,cuff.y+2*cw,cuff.x+6.5*cw,cuff.y-7.5*cw);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle="rgba(32,36,31,.30)";ctx.lineWidth=1.2;ctx.lineCap="round";
  ctx.beginPath(); /* 袖摺兩道隨袖彈簧彎 */
  ctx.moveTo(cuff.x-2*cw,cuff.y-3*cw);
  ctx.quadraticCurveTo(cuff.x-5*cw-sleeveA*.6,cuff.y+8*cw,cuff.x-3*cw-sleeveA*.9,cuff.y+18*cw);
  ctx.moveTo(cuff.x+4*cw,cuff.y-3*cw);
  ctx.quadraticCurveTo(cuff.x+3*cw-sleeveA*.4,cuff.y+7*cw,cuff.x+5.5*cw-sleeveA*.5,cuff.y+15*cw);
  ctx.stroke();
  ctx.strokeStyle=skin.sleeve.trim;ctx.lineWidth=2.6; /* 袖緣鑲邊 */
  ctx.beginPath();ctx.moveTo(cuff.x-5.5*cw-sleeveA,cuff.y+21*cw);
  ctx.quadraticCurveTo(cuff.x+2*cw-sleeveA*.7,cuff.y+18.5*cw,
    cuff.x+9.5*cw-sleeveA*.4,cuff.y+15.5*cw);ctx.stroke();
  ctx.strokeStyle=skelShade(skin.sleeve.trim,.4);ctx.lineWidth=.9;
  ctx.beginPath();ctx.moveTo(cuff.x-5*cw-sleeveA*.95,cuff.y+18.2*cw);
  ctx.quadraticCurveTo(cuff.x+2*cw-sleeveA*.65,cuff.y+15.8*cw,
    cuff.x+9*cw-sleeveA*.38,cuff.y+13*cw);ctx.stroke();
  }
  if(!useParts)skelLimb(J.armF.mid,J.armF.end,8.5*bulk,skin.sleeve.main);
  if(useParts){
    /* 袖分兩段跟肘彎：上臂段＋前臂段重疊銜接，肘部不再被直筒蓋住 */
    drawPart("sleeve",J.shoulderF,J.armF.mid,37,{wm:.92,clipY:[0,.72]});
    drawPart("sleeve",J.armF.mid,cuff,28,{wm:.84,clipY:[.36,1],ayOff:59.6});
    drawPart("forearm",J.armF.end,J.armF.mid,10);
  }
  if(bareHands&&!useParts)skelHand(J.armF.end,pose.handF,pose.finF,skin,false);
  else if(!useParts){
    ctx.fillStyle=skelGrad(J.armF.end.x+3,J.armF.end.y-3,J.armF.end.x-3,
      J.armF.end.y+4,skin.hand.skin,.18,-.22);
    ctx.strokeStyle=ink;ctx.lineWidth=1.3;
    ctx.beginPath();ctx.ellipse(J.armF.end.x,J.armF.end.y,5,4.4,.4,0,6.29);
    ctx.fill();ctx.stroke();
    ctx.strokeStyle="rgba(90,60,40,.5)";ctx.lineWidth=.9;
    ctx.beginPath();ctx.arc(J.armF.end.x+1.4,J.armF.end.y-.6,2.6,-.6,1.5);ctx.stroke();}
  /* 主手武器掛件（握點=手骨，長度依武器文法） */
  const wAng=(90-pose.faF+pose.wrist)*D2R; /* 劍身與前臂成線，不再 V 形折腕 */
  if(o.windupGlow&&!bareHands){
    ctx.save();ctx.translate(J.armF.end.x,J.armF.end.y);ctx.rotate(wAng);
    ctx.strokeStyle=o.windupGlow;ctx.globalAlpha*=.55+.3*Math.sin(now*18);
    ctx.lineWidth=9;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(famLen,0);ctx.stroke();ctx.restore();
  }
  if(smearing&&!bareHands&&Math.abs(dUa)>6){ /* 揮擊幀武器沿軌跡拉伸（拖影幀變形） */
    ctx.save();ctx.translate(J.armF.end.x,J.armF.end.y);
    ctx.rotate(wAng-clamp(dUa,-26,26)*D2R*.55);
    ctx.globalAlpha*=.30;ctx.scale(1.24,1.85);
    drawWeaponShape(def,famLen);ctx.restore();
  }
  if(!bareHands){
    ctx.save();ctx.translate(J.armF.end.x,J.armF.end.y);ctx.rotate(wAng);
    drawWeaponShape(def,famLen);
    ctx.restore();
  }
  if(useParts){
    const hAng=bareHands?((pose.finF==null?90:pose.finF)-90)*D2R:wAng;
    drawPart("hand",J.armF.end,
      {x:J.armF.end.x+Math.cos(hAng)*9.5,y:J.armF.end.y+Math.sin(hAng)*9.5},
      9.5,{wm:.95});
  }
  ctx.restore();
  /* 武器拖尾（玩家） */
  if(o.trail&&!bareHands){
    const tipLocal={x:J.armF.end.x+Math.cos(wAng)*famLen,
                    y:J.armF.end.y+Math.sin(wAng)*famLen};
    const mul=sc*1.06*(o.scaleMul||1)*partK;
    st.trail.push({x:x+o.sign*tipLocal.x*mul,y:gy-o.z*.92+tipLocal.y*mul,t:now});
    st.trail=st.trail.filter(q=>q.t<=now&&now-q.t<.16).slice(-22);
    if(o.swinging&&st.trail.length>2){
      ctx.save();ctx.lineCap="round";
      for(let i=1;i<st.trail.length;i++){
        const a=st.trail[i-1],b=st.trail[i];
        ctx.strokeStyle=hexA(o.trailColor||"#bfe3d8",(i/st.trail.length)*.55);
        ctx.lineWidth=Math.min(11,2+i*.8);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
      ctx.restore();
    }
  }
  return J;
}
function drawSkeletalPlayer(vw,vh){
  const p=G.player,def=curWeapon().def,art=typeof maCurArt==="function"?maCurArt():null;
  const skin=appearSkin(G.sect.id); /* 紙娃娃外觀（門派定裝或自訂） */
  const x=projX(p.x,vw),gy=projY(p.y,vh),sc=projScale(p.y);
  const now=G.time;
  skelState.frames++;skelState.fpsT+=.016;
  if(skelState.fpsT>=.5){window.SKEL.fps=Math.round(skelState.frames/skelState.fpsT);
    skelState.frames=0;skelState.fpsT=0;}
  const [animId,animT]=skelPickAnim(p);
  skelState.animId=animId;skelState.skinId=G.sect.id;
  skelState.wid=def.id;skelState.artId=art?art.id:"";
  /* 氣焰（流派滿溢/血氣/醉步） */
  const auraCol=G.flowFull>0?PATHS[G.flowPath].color:G.buffs.rage>0?"#c94a38":
    G.buffs.stance>0?"#a8d8c8":null;
  if(auraCol&&VFX_Q>=1){
    ctx.save();
    for(let i=0;i<3;i++){const fh=(64+Math.sin(now*11+i*2.1)*13)*sc;
      ctx.fillStyle=hexA(auraCol,.20-i*.05);
      ctx.beginPath();ctx.moveTo(x-(34-i*8)*sc,gy-p.z*.92);
      ctx.quadraticCurveTo(x,gy-p.z*.92-fh*1.7,x+(34-i*8)*sc,gy-p.z*.92);
      ctx.closePath();ctx.fill();}
    ctx.strokeStyle=hexA(auraCol,.8);ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,gy+4,(50+Math.sin(now*7)*5)*sc,13*sc,0,0,6.29);ctx.stroke();
    ctx.restore();
  }
  let alpha=1;
  if(p.invuln>0&&Math.floor(now*18)%2===0)alpha*=.6;
  if(G.buffs.stealth>0)alpha*=.55;
  drawSkeletalActor({state:skelState,skin,def,artId:art?art.id:null,
    parts:false,isPlayer:true,
    x,gy,sc,sign:p.faceSign,z:p.z,vx:p.vx,vy:p.vy,animId,animT,alpha,
    scaleMul:window.WUXIA_TAIJI_DEMO_SCALE||1,
    trail:!(art&&art.id==="taijiQuan"),
    swinging:p.swingT>0||SKEL_DNF_ATTACK.has(animId),trailColor:PATHS[def.path].color});
  ctx.globalAlpha=1;
  const bodyY=gy-p.z*.92-(G.sect.id==="sword"?86:72)*sc,buff=G.maBuff||{};
  if(buff.shieldT>0){
    ctx.strokeStyle="rgba(191,227,216,.9)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,bodyY,50*sc,70*sc,0,0,6.29);ctx.stroke();
    ctx.strokeStyle="rgba(191,227,216,.4)";ctx.lineWidth=6;
    ctx.beginPath();ctx.ellipse(x,bodyY,58*sc,78*sc,0,now*2,now*2+4.6);ctx.stroke();
    ctx.fillStyle="#bfe3d8";ctx.font=(15*sc)+"px 'Ma Shan Zheng'";ctx.textAlign="center";
    ctx.fillText("盾",x,bodyY-60*sc);
  }
  if(buff.stanceT>0){
    ctx.strokeStyle="rgba(127,216,184,.9)";ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(x,bodyY,56*sc,p.faceSign>0?-1.25:Math.PI-1.25,
      p.faceSign>0?1.25:Math.PI+1.25);ctx.stroke();
    ctx.fillStyle="#7fd8b8";ctx.font="900 14px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.fillText("立架",x,bodyY-66*sc);
  }
  if(buff.fengruiT>0&&VFX_Q>=1){
    ctx.strokeStyle="rgba(191,227,216,.75)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,gy+4,(58+Math.sin(now*9)*6)*sc,15*sc,0,0,6.29);ctx.stroke();
  }
  if(buff.tier>=3&&VFX_Q>=1){
    ctx.strokeStyle="rgba(127,216,184,.7)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,gy+4,(54+Math.sin(now*8)*5)*sc,14*sc,0,0,6.29);ctx.stroke();
  }
  if(p.blocking||G.buffs.block>0){
    ctx.strokeStyle=p.deflectT>0?"#7fd8b8":"#ecd28a";ctx.lineWidth=p.deflectT>0?4.5:3;
    ctx.beginPath();ctx.arc(x,bodyY,52*sc,p.faceSign>0?-1.15:Math.PI-1.15,p.faceSign>0?1.15:Math.PI+1.15);ctx.stroke();
  }
  if(G.buffs.jinzhong>0){
    ctx.strokeStyle="rgba(236,210,138,.9)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,bodyY,48*sc,68*sc,0,0,6.29);ctx.stroke();
    ctx.strokeStyle="rgba(236,210,138,.45)";ctx.lineWidth=6;
    ctx.beginPath();ctx.ellipse(x,bodyY,56*sc,76*sc,0,now*2.4,now*2.4+4.8);ctx.stroke();
    ctx.fillStyle="rgba(236,210,138,.9)";ctx.font=`${15*sc}px 'Ma Shan Zheng'`;ctx.textAlign="center";
    ctx.fillText("鐘",x,bodyY-58*sc);}
  const chargeT=G.heavyCharge?G.heavyCharge.t/.9:G.charge?G.charge.t/1.15:0;
  if(chargeT>0){
    const col=PATHS[def.path].color,full=chargeT>=.98;
    ctx.strokeStyle=hexA(full?"#ffd76a":col,.85);ctx.lineWidth=full?5:3.4;
    ctx.beginPath();ctx.ellipse(x,gy+4,(96-chargeT*38)*sc,(24-chargeT*9)*sc,0,0,6.29);ctx.stroke();
    ctx.strokeStyle=full?"#ffd76a":col;ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(x,bodyY,58*sc,-Math.PI/2,-Math.PI/2+clamp(chargeT,0,1)*6.29);ctx.stroke();
  }
  if(G.deriveWindow>0||G.perceptWindow>0){
    const winCol=G.perceptWindow>0?"#7fd8b8":"#ffd76a";
    const winT=G.perceptWindow>0?G.perceptWindow/1.6:G.deriveWindow/1.35;
    ctx.save();ctx.strokeStyle=hexA(winCol,.85);ctx.lineWidth=3.4;ctx.setLineDash([9,7]);
    ctx.lineDashOffset=-now*42;
    ctx.beginPath();ctx.ellipse(x,gy+4,(44+clamp(winT,0,1)*26)*sc,13*sc,0,0,6.29);ctx.stroke();
    ctx.restore();
    ctx.fillStyle=winCol;ctx.font="900 15px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineWidth=3;
    const t=G.perceptWindow>0?"F "+movesOf(def).counter:(G._chain?"再按 "+G._chain.key+" "+G._chain.name:"同鍵再按，派生");
    ctx.strokeText(t,x,gy-p.z*.92-140*sc+Math.sin(now*8)*2);
    ctx.fillText(t,x,gy-p.z*.92-140*sc+Math.sin(now*8)*2);
  }
  if(G.buffs.spin>0){const vc=weaponVfx(def);
    ctx.strokeStyle=hexA(vc.c,.72);ctx.lineWidth=5;ctx.lineCap="round";
    ctx.beginPath();ctx.ellipse(x,bodyY,104*sc,44*sc,0,now*13,now*13+4.2);ctx.stroke();}
  if(G.buffs.stance>0){
    ctx.strokeStyle="rgba(168,216,200,.55)";ctx.lineWidth=2.6;ctx.setLineDash([6,7]);
    ctx.lineDashOffset=now*30;
    ctx.beginPath();ctx.ellipse(x,gy+4,54*sc,14*sc,0,0,6.29);ctx.stroke();ctx.setLineDash([]);}
}
function drawSkeletalEnemy(e,vw,vh){
  const x=projX(e.x,vw),gy=projY(e.y,vh),sc=projScale(e.y);
  if(x<-170||x>vw+170)return;
  if(e.elite&&!e.boss){
    ctx.strokeStyle=e.affix==="毒霧"?"rgba(111,174,142,.85)":"rgba(232,207,150,.9)";
    ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(x,gy+4,44*sc,11*sc,0,0,6.29);ctx.stroke();
  }
  if(e.exhausted>0){
    ctx.fillStyle="rgba(255,215,106,.22)";ctx.beginPath();
    ctx.ellipse(x,gy-30*sc,54*sc,40*sc,0,0,6.29);ctx.fill();
  }
  if(!e._skel)e._skel=skelMakeState();
  const st=e._skel;
  const [animId,animT]=skelPickEnemyAnim(e,st);
  st.animId=animId;st.skinId=e.boss?"boss":e.type;st.wid=e.weapon;
  drawSkeletalActor({state:st,
    skin:SKEL_ENEMY_SKINS[e.boss?"boss":e.type]||SKEL_ENEMY_SKINS.bandit,
    def:WBY[e.weapon]||WBY.dao,artId:null,x,gy,sc,
    sign:e.faceSign||1,z:e.z||0,vx:e.vx||0,vy:e.vy||0,animId,animT,dyVisual:true,
    scaleMul:e.boss?1.3:e.elite?1.13:1,swinging:e.swingT>0,
    trail:!!e.swingT,trailColor:"#c94a38",
    windupGlow:e.windup>0?(e.windColor==="gold"?"#ffc740":"#ff4a34"):null});
  if(e.flash>0){
    ctx.save();ctx.globalAlpha=clamp(e.flash*3,0,.5);ctx.fillStyle="#fff";
    ctx.beginPath();ctx.ellipse(x,gy-(e.z||0)*.92-68*sc,29*sc,68*sc,0,0,6.29);
    ctx.fill();ctx.restore();
  }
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
  if(e.exhausted>0){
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
    ctx.strokeText(t,x,topY-34+Math.sin(G.time*16)*2);
    ctx.fillText(t,x,topY-34+Math.sin(G.time*16)*2);
  }
  /* 武學標記（流血層/印記/嘲諷/失魂等） */
  if((e.bleedStacks||0)>0){
    for(let i=0;i<5;i++){
      ctx.beginPath();ctx.arc(x-24+i*12,topY+22,4.2,0,6.29);
      ctx.fillStyle=i<e.bleedStacks?(e.bleedStacks>=5?"#ff5a3c":"#c94a38"):"rgba(245,234,208,.28)";
      ctx.fill();ctx.strokeStyle="rgba(0,0,0,.6)";ctx.lineWidth=1;ctx.stroke();
    }
    if(e.bleedStacks>=5){ctx.fillStyle="#ff7a5c";ctx.font="900 12px 'Noto Serif TC'";
      ctx.textAlign="center";ctx.fillText("血爆",x,topY+38);}
  }
  const marks=[];
  if((e.maMark||0)>0)marks.push("印記×"+e.maMark);
  if(e.tauntT>0)marks.push("嘲諷");
  if(e.shihun>0)marks.push("失魂 "+e.shihun+"/5");
  if(e.luopoT>0)marks.push("失魂落魄！");
  if(e.choushaT>0)marks.push("仇殺令");
  if(e.tianweiT>0)marks.push("天威");
  if(marks.length){
    ctx.fillStyle="#e8cf96";ctx.font="900 12.5px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineWidth=3;
    const t=marks.join(" · ");
    ctx.strokeText(t,x,topY+24);ctx.fillText(t,x,topY+24);
  }
}
/* ---- 接管繪製：預設全骨架，Y 僅除錯對照切圖 ---- */
const _skelPrevDrawPlayer=drawPlayer;
drawPlayer=function(vw,vh){
  if(window.SKEL.on&&G){drawSkeletalPlayer(vw,vh);return;}
  _skelPrevDrawPlayer(vw,vh);
};
const _skelPrevDrawEnemy=drawEnemy;
drawEnemy=function(e,vw,vh){
  if(window.SKEL.on&&G){drawSkeletalEnemy(e,vw,vh);return;}
  _skelPrevDrawEnemy(e,vw,vh);
};
const _skelPrevDrawFighter=drawFighter;
drawFighter=function(sx,gy,scale,o){
  if(window.SKEL.on&&G&&o&&o.ghost){
    const sectId=(o.sprite||"").replace("sect-","");
    const st=skelMakeState();st.lastT=G.time-.016;
    drawSkeletalActor({state:st,skin:sectId===G.sect.id?appearSkin(sectId):
      (SKEL_SKINS[sectId]||appearSkin(G.sect.id)),
      parts:false,
      def:o.weaponDef||curWeapon().def,artId:null,x:sx,gy,sc:scale,
      sign:o.sign||1,z:o.z||0,vx:0,animId:"dodge",animT:.18,alpha:.42});
    return;
  }
  _skelPrevDrawFighter(sx,gy,scale,o);
};
addEventListener("keydown",e=>{
  if(e.code==="KeyY"&&G&&document.body.classList.contains("playing")&&!modalOpen){
    window.SKEL.on=!window.SKEL.on;
    toast("骨架紙娃娃（全門派/全武器/敵人）：<b>"+
      (window.SKEL.on?"開啟":"關閉（切圖除錯對照）")+"</b>");
  }
});
const _skelPrevBuild=openBuild;
openBuild=function(){
  _skelPrevBuild();
  const body=document.querySelector("#modalBox");
  if(!body||body.querySelector("#skelToggleBtn"))return;
  const div=document.createElement("div");
  div.className="build-sec";
  div.innerHTML=`<h4>人物表現 · 骨架紙娃娃（完整切換）</h4>
    <p style="font-size:13.5px;line-height:1.8;color:var(--ink2)">
    玩家五門派皮膚（華山藍白/狂刀赭紅/少林灰黃/唐門深紫/丐幫補丁）、
    十八般＋扇/傘/繩鏢/手甲/雙刀武器掛件、全武學依武器文法動作庫＋標誌姿勢，
    敵人/Boss 同骨架鏽紅皮膚；易武、換武器、換武學皆維持骨架，不退回切圖。
    按 <b>Y</b> 僅作除錯對照。</p>
    <button class="small-btn red" id="skelToggleBtn">骨架紙娃娃：${window.SKEL.on?"開啟":"關閉"}</button>
`;
  body.insertBefore(div,body.children[1]||null);
  div.querySelector("#skelToggleBtn").addEventListener("click",ev=>{
    window.SKEL.on=!window.SKEL.on;
    ev.target.textContent="骨架紙娃娃："+(window.SKEL.on?"開啟":"關閉");
    toast("骨架紙娃娃：<b>"+(window.SKEL.on?"開啟":"關閉（切圖除錯對照）")+"</b>");
  });
};
window.SKEL.anim=()=>skelState.animId;
window.SKEL.sample=(id,u)=>{const a=SKEL_ANIM[id];return a?
  skelSample(id,clamp(u==null?0:u,0,1)*a.dur):null;};
window.SKEL.pose=()=>Object.assign({anim:skelState.animId},skelState.pose);
window.SKEL.state=()=>({on:window.SKEL.on,fps:window.SKEL.fps,
  active:!!(window.SKEL.on&&G),mode:"skeleton-full",skinMode:window.SKEL.skinMode,
  sect:G?G.sect.id:null,skin:skelState.skinId,weapon:skelState.wid,
  art:skelState.artId,anim:skelState.animId,enemySkeleton:true,
  skins:Object.keys(SKEL_SKINS),families:Object.keys(SKEL_FAM)});
window.SKEL.skins=SKEL_SKINS;window.SKEL.families=SKEL_FAM;
window.SKEL.applyDy=skelApplyDy;
window.SKEL.dy=()=>({now:(typeof G!=="undefined"&&G)?G._dyNow||null:null,
  prims:SKEL_DY_PRIM,generic:SKEL_DY_GENERIC});
window.SKEL.animDef=id=>{const a=SKEL_ANIM[id];return a?{id,dur:a.dur,loop:!!a.loop,dyPeak:a.dyPeak||0,
  curve:a.curve||null,keys:a.keys.map(k=>({t:k[0],pose:Object.assign({},k[1])}))}:null;};
window.SKEL.gait=()=>({anim:skelState.animId,phase:+(skelState.gaitU||0).toFixed(3),
  speed:Math.round(skelState.gaitSpeed||0)});
window.SKEL.artPoses=SKEL_ART_POSES;
window.SKEL.genAnims=SKEL_GEN_ANIMS.slice();
window.SKEL._anim=SKEL_ANIM;window.SKEL._genAnim=skelGenAnim;
window.SKEL._slotScale=SKEL_SLOT_SCALE;window.SKEL._baseDef=SKEL_BASE_DEF;
window.SKEL._attackAnims=SKEL_ATTACK_ANIMS;window.SKEL._dnfAttack=SKEL_DNF_ATTACK;
window.SKEL._genAnims=SKEL_GEN_ANIMS;
window.SKEL.preview=function(artId,slot,step,dur){
  const animId=skelArtAnimId(artId,slot,step||0);
  if(!animId)return null;
  if(window.KG&&typeof G!=="undefined"&&G){
    KG.poseAnim=animId;KG.poseStart=G.time;
    KG.poseUntil=G.time+(dur||1.1);KG.poseFrom=0;KG.poseTo=1;}
  return animId;};
window.SKEL.previewSeq=function(artId,slots,durEach){
  const seq=(slots||["light","martial"]).flatMap(function(slot){
    if(slot==="light"){
      const reg=SKEL_ART_POSES[artId];
      return reg?reg.light.map(function(_,i){return["light",i];}):[];}
    return[[slot,0]];});
  let i=0;const each=durEach||1.05;
  const stepFn=function(){
    if(i>=seq.length)return;
    const cur=seq[i++];
    const animId=window.SKEL.preview(artId,cur[0],cur[1],each);
    if(typeof floater==="function"&&typeof G!=="undefined"&&G&&animId){
      const zh={light:"輕擊",heavy:"重擊",martial:"武學技",special:"特殊技",
        derive:"派生",ult:"絕學",charge:"蓄力架勢",idle:"待機架勢"};
      const dyPk=(SKEL_ANIM[animId]&&SKEL_ANIM[animId].dyPeak)||0;
      floater(G.player.x,G.player.y-84,
        "動作檢視 · "+(zh[cur[0]]||cur[0])+
        (cur[0]==="light"?"第"+(cur[1]+1)+"段":"")+
        (dyPk?" · dy掃掠 "+Math.round(dyPk):""),"#e8cf96",15);}
    setTimeout(stepFn,each*1000);};
  stepFn();return seq.length;};
window.SKEL.dnf={attackAnims:[...SKEL_DNF_ATTACK],hitstop:SKEL_DNF_HITSTOP,
  fistAnims:["fist1","fist2","fist3","fist4","fist5","fist6"],
  taijiLightAnims:["tj_palm1","tj_palm2","tj_kick","tj_push"],
  reactions:["reactBack","reactTumble","reactBounce","reactSpin"],
  curveOf:id=>(SKEL_ANIM[id]&&SKEL_ANIM[id].curve)||null,
  smear:()=>({amt:skelState._smearAmt||0,samples:skelState.smear.length})};
})();
