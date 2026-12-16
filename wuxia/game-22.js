
/* ================= DNF 取經批次（系統層＋動作效果層） =================
   系統：1) 指令施放獎勵——搓招指令施放內力消耗 -20%、冷卻 -15%
         （按鍵/招式列按鈕施放維持原成本，特殊技 2 鍵以 viaKey 區分）。
         2) 抓取技破霸體——抓/鉤/戟/鞭/繩鏢/手甲（抓取標籤）重擊/武學/
         搓招/派生/末段命中精英/Boss 霸體轉固定演出傷害＋大破勢並打斷前搖；
         普通敵人抓取投擲倒地。同一目標抓取內建冷卻，防無限抓。
   動作：命中停頓分級（輕30/重60/武學80/派生120ms，停頓期特效粒子不停）、
         敵人反應（後仰/翻滾/彈跳/旋轉，骨架層姿勢庫）、特效五層
         （軌跡/火花/粒子/地面/殘影，勁路色統一）、命中音綁 hitStart 命中幀。
   姿勢誇張化/時間曲線/骨架拖影在骨架層（SKEL.dnf）。絕學/Boss破招/修煉點不在本批。 */
(function(){
"use strict";
const HITSTOP_MS={light:30,heavy:60,martial:80,derive:120,command:80,
  special:80,skill:80,gem:80,swap:30,qishu:80};
const GRAB_WEAPONS=new Set(["zhua","gou","ji","bian","shengbiao","shoujia"]);
const GRAB_ARTS=new Set(["youchenBiao","xingyunBiao","suotianBiao",
  "chuixiangQuan","xuanshenQuan"]);
const PATH_COLOR={feng:"#cfe8ff",zhong:"#d9a441",ji:"#b98ae0",rou:"#5fd0b0"};
const REACT_DUR={reactBack:.38,reactTumble:.72,reactBounce:.78,reactSpin:.62};
const DNF={lastCommand:null,lastKeyCast:null,lastHitstop:null,lastGrab:null,
  lastReaction:null,reactionCounts:{},lastFxLayers:[],lastHitSfxAt:-9,
  fxAdvancedFrames:0,rewardUntil:0,commandCount:0,grabCount:0};
function grabCapable(){
  if(!G)return false;
  const def=curWeapon().def,art=typeof maCurArt==="function"?maCurArt():null;
  return GRAB_WEAPONS.has(def.id)||(art&&GRAB_ARTS.has(art.id));
}
function pathColor(){
  const art=typeof maCurArt==="function"?maCurArt():null;
  const path=art?art.path:curWeapon().def.path;
  return PATH_COLOR[path]||"#f5ead0";
}
/* ---------- 樣式：抓取徽章＋指令獎勵 HUD ---------- */
(function(){
  const st=document.createElement("style");
  st.textContent=
   ".skill-btn.slot .dnf-grab{position:absolute;left:3px;bottom:12px;z-index:3;"+
   "font-size:8.5px;font-weight:900;color:#ffe9d6;background:rgba(179,57,43,.92);"+
   "border:1px solid rgba(255,215,106,.8);border-radius:4px;padding:0 3px;line-height:1.5}"+
   "#dnfReward{display:none;color:#7fd8b8;font-weight:900;font-size:12px;margin-top:2px}"+
   "@media (pointer:coarse),(max-width:820px){.skill-btn.slot .dnf-grab{font-size:7.5px;bottom:11px}}";
  document.head.appendChild(st);
  const note=document.querySelector(".controls-note");
  if(note&&!note.querySelector(".dnf-note")){
    const span=document.createElement("span");span.className="dnf-note";
    span.innerHTML="<br><b>指令獎勵</b>：搓招指令施放招式<b>內力消耗 -20%、冷卻 -15%</b>"+
      "（按鍵/招式列按鈕施放維持原成本）。<b>抓取破霸體</b>：抓/鉤/戟/鞭/繩鏢/手甲"+
      "帶「抓取」標籤，重擊/武學/搓招/派生命中精英/Boss 霸體轉固定演出傷害＋大破勢，"+
      "普通敵人則抓取投擲。";
    note.appendChild(span);
  }
})();
function rewardHud(text){
  const box=document.querySelector("#inputHud .box");
  if(!box)return;
  let el=document.querySelector("#dnfReward");
  if(!el){el=document.createElement("div");el.id="dnfReward";box.appendChild(el);}
  el.textContent=text;el.style.display="block";
  DNF.rewardUntil=G?G.time+2.2:0;
}
/* ---------- 1) 指令施放獎勵 ---------- */
function snapCosts(){
  const gate=G.gate||{until:{},full:{}};
  return{inner:G.player.inner,until:Object.assign({},gate.until),
    full:Object.assign({},gate.full),martialCd:G.martialCd||0,
    cds:(G.cds||[]).slice(),gemCds:Object.assign({},G.gemCds||{}),
    qishuCds:(G.qishuCds||[]).slice()};
}
function applyCommandReward(entry,before){
  const p=G.player;
  const spent=Math.max(0,before.inner-p.inner);
  const refund=spent*.20;
  if(refund>0)p.inner=Math.min(maxInner(),p.inner+refund);
  let cdBefore=0,cdAfter=0;
  const cut=(get,set)=>{const now=get();if(now>0){cdBefore+=now;set(now*.85);cdAfter+=now*.85;}};
  const gate=G.gate;
  if(gate){
    Object.keys(gate.until).forEach(key=>{
      const prev=before.until[key]||0,now=gate.until[key]||0;
      if(now>prev&&now>G.time){
        const remain=now-G.time;cdBefore+=remain;
        gate.until[key]=G.time+remain*.85;cdAfter+=remain*.85;
        if(gate.full[key])gate.full[key]*=.85;
      }
    });
  }
  if((G.martialCd||0)>before.martialCd)cut(()=>G.martialCd,v=>{G.martialCd=v;});
  (G.cds||[]).forEach((v,i)=>{if(v>(before.cds[i]||0))cut(()=>G.cds[i],x=>{G.cds[i]=x;});});
  Object.keys(G.gemCds||{}).forEach(k=>{
    if(G.gemCds[k]>(before.gemCds[k]||0))cut(()=>G.gemCds[k],x=>{G.gemCds[k]=x;});});
  (G.qishuCds||[]).forEach((v,i)=>{if(v>(before.qishuCds[i]||0))cut(()=>G.qishuCds[i],x=>{G.qishuCds[i]=x;});});
  DNF.commandCount++;
  DNF.lastCommand={cmd:entry.cmd,via:"command",innerSpent:+spent.toFixed(2),
    innerRefund:+refund.toFixed(2),innerCostPct:-20,
    cdBefore:+cdBefore.toFixed(3),cdAfter:+cdAfter.toFixed(3),cdCutPct:-15,at:G.time};
  if(refund>0.05||cdBefore-cdAfter>0.01){
    floater(p.x,p.y-92,"指令獎勵 · 內力-20% 冷卻-15%","#7fd8b8",14);
    rewardHud("指令獎勵：內力 -20% · 冷卻 -15%");
  }
  if(refund>0)updateHud();
  return DNF.lastCommand;
}
const _dnfPrevExec=comboExec;
comboExec=function(entry,isCancel){
  if(!G||!entry)return _dnfPrevExec(entry,isCancel);
  const isCommand=entry.kind==="command"&&!entry.viaKey;
  const before=isCommand?snapCosts():null;
  const ok=_dnfPrevExec(entry,isCancel);
  if(!ok)return ok;
  if(isCommand)applyCommandReward(entry,before);
  else if(entry.kind==="command"||entry.kind==="martial"||entry.kind==="special"){
    DNF.lastKeyCast={kind:entry.kind,cmd:entry.cmd||null,via:"key",
      innerCostPct:0,cdCutPct:0,at:G.time};
    if(entry.kind==="command")DNF.lastCommand={cmd:entry.cmd,via:"key",
      innerSpent:0,innerRefund:0,innerCostPct:0,cdBefore:0,cdAfter:0,cdCutPct:0,at:G.time};
  }
  return ok;
};
/* ---------- 2) 抓取判定＋命中停頓/反應/五層特效/命中音 ---------- */
function isGrabHit(opts,kind,act){
  if(opts.grab||(opts.tags&&opts.tags.includes("抓取")))return true;
  if(!grabCapable())return false;
  if(["heavy","martial","command","derive","skill","gem"].includes(kind))return true;
  if(kind==="light"&&act&&(act.step||0)>=2)return true; /* 輕擊末段抓取 */
  return false;
}
function setReaction(e,anim){
  if(!e||e.hp<=0||e.exhausted>0||!REACT_DUR[anim])return;
  const cur=e._react;
  if(cur&&G.time<cur.until&&cur.anim!=="reactBack"&&anim==="reactBack")return;
  e._react={anim,start:G.time,until:G.time+REACT_DUR[anim]};
  DNF.lastReaction={anim,enemy:e.name,at:G.time};
  DNF.reactionCounts[anim]=(DNF.reactionCounts[anim]||0)+1;
}
let _fxThrottle=0;
function hitFxLayers(e,kind,grabProc){
  const p=G.player,col=pathColor(),sg=signOf(e.x-p.x)||p.faceSign;
  const heavy=["heavy","martial","derive","command","skill","gem"].includes(kind)||!!grabProc;
  /* 五層：軌跡（揮擊軌跡已由 spawnSwingFx 出；此處補命中斬痕）/火花/粒子/地面/殘影 */
  slashFx(e.x,e.y,sg,col,heavy);
  spawnMat(e.x,e.y,"spark",heavy?14:7,sg,heavy?1.5:1,col);
  burst(e.x,e.y,col,heavy?16:8,heavy?280:190);
  if(G.time-_fxThrottle>.07){
    _fxThrottle=G.time;
    groundRing(e.x,e.y,heavy?104:46,col,heavy?.55:.38,heavy?4.4:2.6);
    ghostAt(p.x-p.faceSign*(heavy?34:22),p.y,p.z,p.faceSign,curWeapon().def.id,col);
  }
  DNF.lastFxLayers=["軌跡","火花","粒子","地面","殘影"];
  /* 音效綁 hitStart 命中幀：與停頓同幀，依重量分級（揮空只有揮擊聲） */
  DNF.lastHitSfxAt=G.time;
  if(typeof sfxGate==="function"&&sfxGate("dnfHit",45)){
    if(kind==="derive"||grabProc){sfxNoise(.16,900,180,4,.34);sfxTone(.22,150,55,.30);}
    else if(kind==="heavy"||kind==="command"){sfxNoise(.13,1100,240,4,.28);sfxTone(.18,130,60,.24);}
    else if(kind==="martial"||kind==="skill"||kind==="gem"){sfxNoise(.12,1500,320,4,.24);sfxTone(.14,240,110,.16,"triangle");}
    else sfxNoise(.08,1700,420,4,.17);
  }
}
const _dnfPrevHit=hitEnemy;
hitEnemy=function(e,dmg,opts){
  opts=Object.assign({},opts||{});
  if(!G||!e||e.hp<=0)return _dnfPrevHit(e,dmg,opts);
  const cs=typeof comboEnsure==="function"?comboEnsure():null;
  const act=cs&&cs.act;
  const kind=opts.dnfKind||(act?act.kind:"light");
  const armored=!!(e.boss||e.elite);
  let grabProc=null;
  if(!opts.noHitstop&&e.exhausted<=0&&G.time>=(e._grabUntil||0)&&isGrabHit(opts,kind,act)){
    if(armored){
      /* 抓取破霸體：固定演出傷害（不吃護甲）＋大破勢 */
      dmg+=effBaseDmg()*(e.boss?1.5:1.25);
      opts.posture=(opts.posture||0)+(e.boss?95:70);
      opts.ignoreDef=true;grabProc="armor";
    }else{
      opts.posture=(opts.posture||0)+30;grabProc="throw";
    }
  }
  const wasDown=e.downT>0;
  const dealt=_dnfPrevHit(e,dmg,opts);
  if(dealt>0){
    if(!opts.noHitstop){
      const ms=grabProc?120:(HITSTOP_MS[kind]!=null?HITSTOP_MS[kind]:30);
      G.hitstop=Math.max(G.hitstop,ms/1000);
      DNF.lastHitstop={kind,ms,grab:!!grabProc,at:G.time};
    }
    let react="reactBack";
    if(grabProc==="armor")react="reactSpin";
    else if(grabProc==="throw")react="reactTumble";
    else if(wasDown||e.downT>0)react="reactBounce";
    else if(opts.launch||opts.juggle||(e.z||0)>14)react="reactTumble";
    else if((opts.knock||0)>=270)react="reactSpin";
    setReaction(e,react);
    hitFxLayers(e,kind,grabProc);
    if(grabProc&&e.hp>0){
      const p=G.player,sg=signOf(e.x-p.x)||p.faceSign;
      e._grabUntil=G.time+(e.boss?4:e.elite?3.2:2.6);
      DNF.grabCount++;
      tetherFx(e,pathColor(),"hook");
      if(grabProc==="armor"){
        e.windup=0;e.windColor=null;
        e.stun=Math.max(e.stun,e.boss?.35:.6);
        G.shake=Math.max(G.shake,9);
        floater(e.x,e.y-78,"抓取破霸體！固定演出＋大破勢","#ffd76a",19);
        calliFx("破霸體","#ffd76a",34,e.x,e.y);
      }else{
        e.vz=Math.max(e.vz||0,540);e.vx+=sg*430;
        e.knockdownFlag=true;e.stun=Math.max(e.stun,.85);
        floater(e.x,e.y-72,"抓取投擲！","#7fd8b8",18);
      }
      DNF.lastGrab={proc:grabProc,enemy:e.name,boss:!!e.boss,elite:!!e.elite,
        weapon:curWeapon().def.id,kind,at:G.time};
      updateHud();
    }
  }
  return dealt;
};
/* ---------- 停頓期間特效粒子不停（角色定格、粒子/FX/飄字照常推進） ---------- */
function advanceFxOnly(extra){
  if(extra<=0)return;
  DNF.fxAdvancedFrames++;
  G.particles=G.particles.filter(o=>{
    o.t-=extra;
    if(o.ghost){/* 殘影消散 */}
    else if(o.sword){o.z=(o.z||230)-980*extra;}
    else{
      o.x+=(o.vx||0)*extra;o.y=beltY(o.y+(o.vy||0)*extra);
      o.z=Math.max(0,(o.z||0)+(o.vz||0)*extra);
      o.vz=(o.vz||0)-900*(o.grav!=null?o.grav:.85)*extra;
      if(o.rot!=null)o.rot+=(o.vr||0)*extra;
    }
    return o.t>0;
  });
  if(G.fx)G.fx=G.fx.filter(f=>{f.t-=extra;
    if(f.type==="wave")f.x+=f.vx*extra;
    if(f.type==="tether"&&f.target&&f.target.hp>0){
      f.tx=f.target.x;f.ty=f.target.y;f.tz=(f.target.z||0)+52;}
    return f.t>0;});
  G.floaters=G.floaters.filter(o=>{o.t-=extra;o.h=(o.h||90)+46*extra;return o.t>0;});
}
const _dnfPrevUpdate=update;
update=function(dt){
  const inHitstop=G&&(G.hitstop>0||(G.timeScale!=null&&G.timeScale<=.075));
  _dnfPrevUpdate(dt);
  if(!G||G.dead)return;
  if(inHitstop){
    const scale=Math.max(.07,G.timeScale||.07);
    advanceFxOnly(Math.min(.05,dt*(1/scale-1)));
  }
  if(DNF.rewardUntil&&G.time>DNF.rewardUntil){
    DNF.rewardUntil=0;
    const el=document.querySelector("#dnfReward");
    if(el)el.style.display="none";
  }
};
/* ---------- 落地反應：倒地彈跳/擊飛旋轉 ---------- */
const _dnfPrevUpdateEnemy=updateEnemy;
updateEnemy=function(e,dt){
  const prevZ=e.z||0,prevVx=e.vx||0;
  _dnfPrevUpdateEnemy(e,dt);
  if(!G||e.hp<=0)return;
  if(prevZ>0&&(e.z||0)<=0&&e.downT>0)setReaction(e,"reactBounce");
  else if((e.z||0)>14&&Math.abs(prevVx)>340)setReaction(e,"reactSpin");
};
/* ---------- 招式列抓取標籤 ---------- */
const _dnfPrevBuildSkillBar=buildSkillBar;
buildSkillBar=function(){
  _dnfPrevBuildSkillBar();
  if(!G||!grabCapable())return;
  document.querySelectorAll("#skillBar [data-slot]").forEach(b=>{
    const slot=b.dataset.slot;
    if(!["heavy","martial","special","derive"].includes(slot))return;
    if(!b.querySelector(".dnf-grab")){
      const s=document.createElement("span");
      s.className="dnf-grab";s.textContent="抓取";
      s.title="抓取技：命中精英/Boss 霸體轉固定演出傷害＋大破勢，普通敵人投擲";
      b.appendChild(s);
    }
    if(!b.title.includes("抓取破霸體"))
      b.title+="\n抓取標籤：此槽命中霸體（精英/Boss）轉固定演出傷害＋大破勢，普通敵人抓取投擲";
  });
};
/* ---------- 說明/圖鑑/招式面板 ---------- */
function dnfSectionHtml(){
  return "<div class=\"build-sec dnf-sec\"><h4>DNF 取經 · 指令獎勵與抓取破霸體</h4>"+
  "<p style=\"font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0\">"+
  "<b>指令施放獎勵</b>：搓招指令（→→+J、↓↑+E、↑+J、←+K、↓+J、↓+K 與空中指令）"+
  "施放招式，<b>內力消耗 -20%、冷卻 -15%</b>，浮字與輸入 HUD 提示；"+
  "按鍵（E/2/F）與招式列按鈕施放維持原成本。例：↓↑+E 挑飛內力 8→6.4、冷卻 3s→2.55s；"+
  "特殊技 ←+K 指令施放冷卻 -15%，按 2 則原冷卻。<br>"+
  "<b>抓取破霸體</b>：抓/鉤/戟/鞭/繩鏢/手甲帶「抓取」標籤（招式列紅徽章），"+
  "重擊/武學/搓招/派生/輕擊末段命中精英/Boss 霸體時轉<b>固定演出傷害（不吃護甲）＋大破勢</b>"+
  "並打斷前搖；普通敵人改為抓取投擲倒地。同一目標抓取後短暫免疫，防無限抓。<br>"+
  "<b>動作表現</b>：姿勢誇張化（蓄勢後仰/揮擊伸展/收招定格）、蓄—爆—停時間曲線、"+
  "命中停頓分級（輕擊 30ms/重擊 60ms/武學技 80ms/派生 120ms，停頓時特效粒子不停）、"+
  "敵人反應（受擊後仰/浮空翻滾/倒地彈跳/擊飛旋轉）、骨架拖影、"+
  "特效五層（軌跡/火花/粒子/地面/殘影，勁路色：鋒銳藍白/重勢赭金/疾影紫/柔控玉青），"+
  "命中音綁命中幀。</p></div>";
}
function appendDnfSection(){
  const box=document.querySelector("#modalBox");
  if(!box||box.querySelector(".dnf-sec"))return;
  const div=document.createElement("div");
  div.innerHTML=dnfSectionHtml();
  const hr=box.querySelector("hr");
  if(hr&&hr.nextSibling)box.insertBefore(div.firstChild,hr.nextSibling);
  else box.appendChild(div.firstChild);
}
const _dnfPrevHelp=openHelp;
openHelp=function(){_dnfPrevHelp();appendDnfSection();};
const _dnfPrevCodex=openCodex;
openCodex=function(h){_dnfPrevCodex(h);appendDnfSection();};
const _dnfPrevMoves=openMoveList;
openMoveList=function(){_dnfPrevMoves();appendDnfSection();};
/* ---------- 開局 ---------- */
const _dnfPrevStart=startGame;
startGame=function(sectIdx){
  _dnfPrevStart(sectIdx);
  if(!G)return;
  DNF.lastCommand=null;DNF.lastHitstop=null;DNF.lastGrab=null;
  DNF.reactionCounts={};DNF.commandCount=0;DNF.grabCount=0;
  buildSkillBar();
  setTimeout(()=>{if(G&&!G.dead)toast(
    "<b>指令獎勵</b>：搓招施放內力 -20%、冷卻 -15%（按鍵原成本）；"+
    "抓/鉤/戟/鞭/繩鏢/手甲<b>抓取破霸體</b>，招式列有紅徽章。");},9500);
};
/* ---------- 驗證掛鉤 ---------- */
window.WUXIA_DNF={
  hitstopMs:HITSTOP_MS,grabWeapons:[...GRAB_WEAPONS],grabArts:[...GRAB_ARTS],
  pathColors:PATH_COLOR,reactions:Object.keys(REACT_DUR),
  fxLayers:["軌跡","火花","粒子","地面","殘影"],
  grabCapable:()=>grabCapable(),
  state:()=>({lastCommand:DNF.lastCommand,lastKeyCast:DNF.lastKeyCast,
    lastHitstop:DNF.lastHitstop,lastGrab:DNF.lastGrab,
    lastReaction:DNF.lastReaction,reactionCounts:Object.assign({},DNF.reactionCounts),
    lastFxLayers:DNF.lastFxLayers.slice(),lastHitSfxAt:DNF.lastHitSfxAt,
    fxAdvancedFrames:DNF.fxAdvancedFrames,commandCount:DNF.commandCount,
    grabCount:DNF.grabCount,grabCapable:grabCapable(),
    weapon:G?curWeapon().def.id:null,hitstop:G?G.hitstop:0}),
};
})();
