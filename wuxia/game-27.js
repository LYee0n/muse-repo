/* ================= 連段實驗室（BUILD_SYSTEM_CORE §4 跨武學連段開發工具） =================
   木樁（霸體/重量/架勢抗性/浮空抗性可調）＋無限資源/無冷卻開關＋取消窗/派生窗/
   感知變形窗可視（招式列亮起＋角色腳下環）＋輸入記錄（鍵位/招名/命中/取消/浮空力/
   資源變化）＋連段路線錄製保存/重播示範/分享碼（配裝快照隨路線保存）。
   實驗室為沙盒：進場保存江湖進度與配裝快照，離場還原波次/站位/銀兩經驗；
   實驗室內自由換主副武學（試用）、寶石、套裝湊件試連段。絕學大招不在本批。 */
(function(){
"use strict";
const LAB={
  on:false,collapsed:false,
  set:{armor:false,weight:1,postureRes:0,floatRes:0,infRes:true,noCd:true},
  dummy:null,saved:null,enterBuild:null,
  log:[],recording:false,rec:[],recT0:0,routes:[],routeSeq:1,
  replay:null,stats:{dmg:0,hits:0,cancels:0,maxCombo:0,lastFloat:null,lastResDelta:null},
  uiT:0,lastPerceptAt:-9,applyOnReplay:true
};
const LAB_KIND_LABEL={light:"輕擊",heavy:"重擊",martial:"武學技",command:"搓招",
  derive:"派生",swap:"易武",dodge:"閃躲",block:"卸勢",jump:"跳躍",skill:"招式",gem:"秘技",
  qishu:"奇術",block:"卸勢",percept:"感知變形"};
const LAB_KIND_KEY={light:"J",heavy:"K",martial:"E",derive:"F",swap:"R",
  dodge:"⇧",jump:"␣",block:"L",percept:"感"};
const LAB_SLOT_OF={light:"light",heavy:"heavy",martial:"martial",derive:"derive",
  swap:"swap",dodge:"qing",command:"special"};
function labEsc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
  return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function labDummy(){
  return{type:"monk",name:"木樁 · 鐵布衫",x:645,y:655,vx:0,vy:0,r:21,
    hp:999999,maxHp:999999,dmg:0,spd:0,range:52,robe:"#6b5636",weapon:"bang",
    def:0,xp:0,elite:false,boss:false,affix:null,
    posture:300,maxPosture:300,postureT:0,exhausted:0,state:"chase",atkT:9999,
    windup:0,windColor:null,swingT:0,comboLeft:0,z:0,vz:0,stun:0,root:0,slow:0,
    poison:0,bleed:0,burn:0,mark:0,armorBreak:0,vuln:0,flash:0,face:Math.PI,
    faceSign:-1,walkT:0,slotSide:1,slotDepth:0,strafeT:9999,freeze:0,
    bleedStacks:0,maMark:0,tauntT:0,downT:0,getupT:0,juggleCount:0,
    otgUsed:false,knockdownFlag:false,cfFloatGrav:1,cfPeakZ:0,_labDummy:true};
}
function labResetPositions(keepLog){
  if(!G)return;
  const p=G.player;
  p.x=500;p.y=655;p.z=0;p.vz=0;p.vx=0;p.vy=0;p.faceSign=1;p.face=0;
  p.comboStep=0;p.comboT=0;p.stagger=0;p.blocking=false;p.fallAtk=false;p.airCombo=0;
  p.hp=maxHp();p.inner=maxInner();
  if(!LAB.dummy||!G.enemies.includes(LAB.dummy)){
    LAB.dummy=labDummy();G.enemies=[LAB.dummy];
  }
  const d=LAB.dummy;
  d.x=645;d.y=655;d.z=0;d.vz=0;d.vx=0;d.vy=0;d.stun=0;d.root=0;d.slow=0;
  d.downT=0;d.getupT=0;d.juggleCount=0;d.exhausted=0;d.posture=d.maxPosture;
  d.bleedStacks=0;d.maMark=0;d.tauntT=0;d.poison=0;d.bleed=0;d.burn=0;
  d.freeze=0;d.mark=0;d.vuln=0;d.armorBreak=0;d.windup=0;d.windColor=null;
  d.hp=d.maxHp;d.faceSign=-1;d.face=Math.PI;d.cfPeakZ=0;d.cfLastFloat=null;
  G.combo=0;G.comboTimer=0;G.deriveWindow=0;G.perceptWindow=0;G.maDerive=null;
  G.heavyCharge=null;G.charge=null;G.projs=[];G.pending=[];
  const cs=typeof comboEnsure==="function"?comboEnsure():null;
  if(cs){cs.act=null;cs.buffer=null;cs.dmg=0;cs.milestone=0;}
  G.cam.x=575;
  if(!keepLog){LAB.log=[];LAB.stats={dmg:0,hits:0,cancels:0,maxCombo:0,
    lastFloat:null,lastResDelta:null};}
  labRefreshPanel(true);updateHud();
}
/* ---------- 配裝快照（武學/寶石/套裝/心法奇術） ---------- */
function labExpCount(inst){
  if(!inst)return 0;
  let n=inst.trait==="sixHole"?3:inst.rarity>=3?2:inst.rarity>=1?1:0;
  inst.sockets.forEach(function(s,i){if(s.corrupted)n=Math.max(n,i+1);});
  return Math.min(n,inst.sockets.length);
}
function labGemId(g){return g?g.defId:null;}
function labCaptureBuild(){
  if(!G)return null;
  const slots=[0,1].map(function(slot){
    const inst=maSlotInst(slot),art=maArtForSlot(slot);
    const lo=(art&&G.artLoadouts&&G.artLoadouts[art.id])||null;
    return{wid:inst?inst.wid:null,art:art?art.id:null,
      grammar:inst&&inst.grammarGem?inst.grammarGem.defId:null,
      core:lo?{martial:labGemId(lo.martial),
        support:lo.support.map(labGemId),xinfa:labGemId(lo.xinfa)}:
        {martial:null,support:[null,null],xinfa:null},
      exp:inst?inst.sockets.slice(0,labExpCount(inst)).map(function(s){
        return s.gem?{kind:s.gem.kind,defId:s.gem.defId}:null;}):[]};
  });
  const gearEq=(G.gearBag&&G.gearEq)?Object.keys(G.gearEq).map(function(slot){
    const it=G.gearBag.find(function(i){return i.uid===G.gearEq[slot];});
    return it?{slot:slot,setId:it.setId,rarity:it.rarity}:null;
  }).filter(Boolean):[];
  return{sect:G.sect.id,slots:slots,gearEq:gearEq,
    setCounts:(window.WUXIA_SETS&&WUXIA_SETS.counts)?WUXIA_SETS.counts():null,
    xinfaEq:(G.xinfaEq||[]).slice(),qishuEq:(G.qishuEq||[]).slice(),
    activeSlot:G.activeSlot===1?1:0};
}
function labBuildSummary(snap){
  if(!snap)return"";
  const parts=snap.slots.map(function(s,i){
    const art=s.art&&MA_BY_ID[s.art]?MA_BY_ID[s.art].name:s.art;
    const gems=[s.core.martial].concat(s.core.support,[s.core.xinfa,s.grammar])
      .filter(Boolean).length;
    return (i===0?"主":"副")+"「"+labEsc(art||"無")+"」寶石×"+gems;
  });
  if(snap.setCounts){
    const best=Object.keys(snap.setCounts).sort(function(a,b){
      return snap.setCounts[b]-snap.setCounts[a];})[0];
    if(best&&snap.setCounts[best]>0){
      const def=(window.WUXIA_SETS&&WUXIA_SETS.sets||[])
        .find(function(x){return x.id===best;});
      parts.push("套裝「"+labEsc(def?def.name:best)+"」"+clamp(Math.round(Number(snap.setCounts[best])||0),0,6)+"/6");
    }
  }
  return parts.join(" · ");
}
function labMakeGemSafe(kind,defId){
  if(!defId)return null;
  try{const g=makeGem(kind,defId,kind==="support"?"pentagon":undefined);
    return gemDef(g)?g:null;}catch(_){return null;}
}
function labApplyBuild(snap){
  if(!G||!snap)return false;
  /* 武器：找同類型實例，沒有就實驗室發一把 */
  snap.slots.forEach(function(s,slot){
    if(!s.wid)return;
    let inst=G.inventory.find(function(i){return i.wid===s.wid;});
    if(!inst){inst=makeWeapon(s.wid,2);G.inventory.push(inst);}
    if(slot===0)G.equippedUid=inst.uid;else G.subUid=inst.uid;
  });
  if(G.equippedUid===G.subUid&&G.inventory.length>1){
    const alt=G.inventory.find(function(i){return i.uid!==G.equippedUid;});
    if(alt)G.subUid=alt.uid;
  }
  G.activeSlot=snap.activeSlot===1?1:0;
  snap.slots.forEach(function(s,slot){
    const inst=maSlotInst(slot);if(!inst)return;
    if(s.art&&MA_BY_ID[s.art]&&MA_BY_ID[s.art].weaponType===inst.wid){
      if(!G.maSel)G.maSel={0:{},1:{}};
      if(!G.maTrial)G.maTrial={0:null,1:null};
      G.maSel[slot][inst.wid]=s.art;
      G.maTrial[slot]=s.art; /* 實驗室試用，不受解鎖限制 */
    }
    const art=maArtForSlot(slot);
    if(art){
      if(!G.artLoadouts)G.artLoadouts={};
      G.artLoadouts[art.id]={
        martial:labMakeGemSafe("martial",s.core.martial),
        support:[labMakeGemSafe("support",s.core.support[0]),
                 labMakeGemSafe("support",s.core.support[1])],
        xinfa:labMakeGemSafe("xinfa",s.core.xinfa)};
    }
    const expN=labExpCount(inst);
    for(let i=0;i<expN;i++){
      const e=s.exp&&s.exp[i];
      inst.sockets[i].gem=e?labMakeGemSafe(e.kind,e.defId):null;
    }
    inst.grammarGem=s.grammar?labMakeGemSafe("support",s.grammar):null;
  });
  /* 套裝防具：缺件由實驗室補齊並裝備 */
  if(snap.gearEq&&window.WUXIA_SETS){
    if(!G.gearBag)G.gearBag=[];if(!G.gearEq)G.gearEq={};
    snap.gearEq.forEach(function(ge){
      let it=G.gearBag.find(function(i){
        return i.slot===ge.slot&&i.setId===ge.setId;});
      if(!it){
        it={uid:"lab"+Date.now().toString(36)+Math.floor(Math.random()*1e6),
          slot:ge.slot,setId:ge.setId,rarity:ge.rarity||2,
          name:"實驗室套裝件",stats:{}};
        G.gearBag.push(it);
      }
      WUXIA_SETS.equip(it.uid);
    });
  }
  if(snap.xinfaEq){snap.xinfaEq.forEach(function(id){
    if(!G.xinfaOwned.includes(id))G.xinfaOwned.push(id);});
    G.xinfaEq=snap.xinfaEq.slice();}
  if(snap.qishuEq){snap.qishuEq.forEach(function(id){
    if(!G.qishuOwned.includes(id))G.qishuOwned.push(id);});
    G.qishuEq=snap.qishuEq.slice();}
  G.maDerive=null;G.charge=null;G.heavyCharge=null;
  refreshGemState();buildSkillBar();
  if(typeof buildGemBar==="function")buildGemBar();
  updateHud();labRefreshPanel(true);
  return true;
}
/* ---------- 進出實驗室 ---------- */
function labEnter(){
  if(LAB.on)return true;
  if(!G){startGame(typeof selectedSect!=="undefined"?selectedSect:0);}
  if(!G)return false;
  if(modalOpen)closeModal();
  const p=G.player;
  LAB.saved={wave:G.wave,waveState:G.waveState,waveT:G.waveT,areaIdx:G.areaIdx,
    segLeft:G.segLeft,segRight:G.segRight,gateX:G.gateX,locked:G.locked,
    enemies:G.enemies,spawnQueue:G.spawnQueue,spawnT:G.spawnT,shrines:G.shrines,
    chests:G.chests,drops:G.drops,projs:G.projs,zones:G.zones,decoys:G.decoys,
    bossRef:G.bossRef,combo:G.combo,comboTimer:G.comboTimer,
    gold:G.gold,kills:G.kills,xp:G.xp,level:G.level,potions:G.potions,
    px:p.x,py:p.y,pz:p.z,php:p.hp,pinner:p.inner,
    hudOverride:G._grHudOverride||null};
  LAB.enterBuild=labCaptureBuild();
  LAB.on=true;LAB.recording=false;LAB.rec=[];LAB.replay=null;
  document.body.classList.add("lab-on");
  G._grHudOverride="slim";
  G.segLeft=80;G.segRight=1160;G.gateX=1290;G.locked=true;
  G.waveState="lab";G.spawnQueue=[];G.shrines=[];G.chests=[];G.drops=[];
  G.zones=[];G.decoys=[];G.bossRef=null;
  G.gold+=9000; /* 實驗室經費，離場還原銀兩 */
  LAB.dummy=labDummy();G.enemies=[LAB.dummy];
  labResetPositions(false);
  LAB.collapsed=window.innerWidth<640;
  labShowPanel(true);
  const _lb=document.querySelector("#labBody");
  if(_lb)_lb.style.display=LAB.collapsed?"none":"block";
  const _lc=document.querySelector("#labCollapseBtn");
  if(_lc)_lc.textContent=LAB.collapsed?"展開":"收合";
  banner("連段實驗室","木樁已就位 · 取消窗/派生窗/感知窗即時顯示 · 按 N 離場");
  toast("<b>連段實驗室</b>：打木樁開發跨武學連段——招式列亮起＝取消窗可接、"+
    "金環＝派生窗、青環＝感知變形。左側面板調木樁/開關/配裝，錄製路線可重播與分享。");
  return true;
}
function labExit(){
  if(!LAB.on)return false;
  LAB.recording=false;LAB.replay=null;
  const s=LAB.saved;
  if(G&&s){
    G.wave=s.wave;G.waveState=s.waveState==="lab"?"fighting":s.waveState;
    G.waveT=s.waveT;G.areaIdx=s.areaIdx;
    G.segLeft=s.segLeft;G.segRight=s.segRight;G.gateX=s.gateX;G.locked=s.locked;
    G.enemies=s.enemies;G.spawnQueue=s.spawnQueue;G.spawnT=s.spawnT;
    G.shrines=s.shrines;G.chests=s.chests;G.drops=s.drops;G.projs=s.projs;
    G.zones=s.zones;G.decoys=s.decoys;G.bossRef=s.bossRef;
    G.combo=s.combo;G.comboTimer=s.comboTimer;
    G.gold=s.gold;G.kills=s.kills;G.xp=s.xp;G.level=s.level;G.potions=s.potions;
    const p=G.player;
    p.x=s.px;p.y=s.py;p.z=s.pz;p.vz=0;p.hp=Math.min(maxHp(),Math.max(1,s.php));
    p.inner=s.pinner;p.stagger=0;
    G._grHudOverride=s.hudOverride;
    G.deriveWindow=0;G.perceptWindow=0;G.maDerive=null;
    const cs=typeof comboEnsure==="function"?comboEnsure():null;
    if(cs){cs.act=null;cs.buffer=null;}
    if(G.waveState==="fighting"&&!G.enemies.some(function(e){return e.hp>0;})&&
       !G.spawnQueue.length)G.waveState="advance";
  }
  LAB.on=false;LAB.dummy=null;LAB.saved=null;
  document.body.classList.remove("lab-on");
  labShowPanel(false);labClearCancelClasses();
  if(G){buildSkillBar();updateHud();}
  toast("<b>離開連段實驗室</b>：江湖進度還原（配裝變更保留，銀兩/經驗還原）。");
  return true;
}
/* ---------- 取消窗 / 派生窗 / 感知窗判讀 ---------- */
function labCancelState(){
  const out={act:null,ready:[],pending:[],derive:0,percept:0,
    perceptReady:false,perceptLabel:""};
  if(!G)return out;
  out.derive=Math.max(0,G.deriveWindow||0);
  out.percept=Math.max(0,G.perceptWindow||0);
  if(window.WUXIA_HYBRID&&WUXIA_HYBRID.percept){
    const ps=WUXIA_HYBRID.percept();
    out.perceptReady=!!ps.ready;out.perceptLabel=ps.label||"";
  }
  const cs=typeof comboEnsure==="function"?comboEnsure():null;
  const act=cs?cs.act:null;
  if(act&&G.time<act.start+act.dur+.001){
    out.act={kind:act.kind,cmd:act.cmd||null,hit:!!act.hit,
      charging:!!act.charging,
      remain:Math.max(0,act.start+act.dur-G.time),
      progress:clamp((G.time-act.start)/Math.max(.01,act.dur),0,1)};
    const allowed=(typeof COMBO_CANCEL!=="undefined"&&COMBO_CANCEL[act.kind])||[];
    allowed.forEach(function(k){
      if(!act.charging&&G.time>=comboReadyAt(act,k))out.ready.push(k);
      else out.pending.push(k);
    });
  }
  return out;
}
function labKindNames(kinds){
  return kinds.map(function(k){return LAB_KIND_LABEL[k]||k;}).join("/");
}
function labClearCancelClasses(){
  document.querySelectorAll(".lab-cancel,.lab-derive,.lab-percept")
    .forEach(function(el){
      el.classList.remove("lab-cancel","lab-derive","lab-percept");});
}
function labPaintCancel(){
  if(!LAB.on||!G)return;
  const st=labCancelState();
  const readySlots={};
  st.ready.forEach(function(k){
    if(LAB_SLOT_OF[k])readySlots[LAB_SLOT_OF[k]]=true;});
  document.querySelectorAll("#skillBar [data-slot]").forEach(function(b){
    const slot=b.dataset.slot;
    b.classList.toggle("lab-cancel",!!readySlots[slot]);
    b.classList.toggle("lab-derive",slot==="derive"&&st.derive>0);
    b.classList.toggle("lab-percept",
      slot==="percept"&&(st.percept>0||st.perceptReady));
  });
  const actMap={atkBtn:"light",heavyBtn:"heavy",martialBtn:"martial",
    deriveBtn:"derive",swapBtn:"swap",dodgeBtn:"dodge",jumpBtn:"jump"};
  Object.keys(actMap).forEach(function(id){
    const el=document.getElementById(id);if(!el)return;
    el.classList.toggle("lab-cancel",st.ready.includes(actMap[id]));
    if(id==="deriveBtn")el.classList.toggle("lab-derive",st.derive>0);
  });
  document.querySelectorAll("#gemBar [data-gemskill]").forEach(function(b){
    b.classList.toggle("lab-cancel",st.ready.includes("gem"));});
  return st;
}
/* ---------- 招名 / 鍵位解析 ---------- */
function labMoveName(entry,art){
  art=art||(G?maCurArt():null);
  const kind=entry.kind;
  if(!art)return LAB_KIND_LABEL[kind]||kind;
  const m=art.moves,p=G.player;
  if(kind==="light"){
    if(p.z>12)return m.airLight.name;
    const len=m.light.length;
    const step=p.comboT>0?(p.comboStep+1)%len:0;
    return m.light[step].name;
  }
  if(kind==="heavy")return m.heavy.name;
  if(kind==="martial")return m.martial.name;
  if(kind==="command"){
    if(entry.cmd==="back")return m.special.name;
    const c=(m.commands||[]).find(function(x){return x.id===entry.cmd;});
    if(c)return c.name;
    const wid=curWeapon().def.id;
    return (typeof COMMAND_MOVES!=="undefined"&&COMMAND_MOVES[wid]&&
      COMMAND_MOVES[wid][entry.cmd])||"搓招";
  }
  if(kind==="derive"){
    if(G.perceptWindow>0)return m.perception.name+"·反制";
    return (m.derivative[0]||{}).name||"派生";
  }
  if(kind==="swap"){
    const other=maOtherArt();
    return "易武→"+(other?other.name:"副武學");
  }
  if(kind==="gem"){
    const g=(typeof activeMartialGems==="function")?
      activeMartialGems()[entry.arg]:null;
    return g?g.def.name:"寶石秘技";
  }
  if(kind==="qishu"){
    const q=QISHU.find(function(x){return x.id===G.qishuEq[entry.arg];});
    return q?q.name:"奇術";
  }
  if(kind==="percept")return m.perception.name+"·變形";
  if(kind==="dodge")return G.sect.qing.name;
  if(kind==="block")return "卸勢/格擋";
  if(kind==="jump")return p.z>12?"二段跳":"跳躍";
  if(kind==="skill")return "招式"+(entry.arg+1);
  return LAB_KIND_LABEL[kind]||kind;
}
function labKeyLabel(entry,art){
  if(entry.kind==="command"){
    if(entry.cmd==="back")return "特";
    art=art||maCurArt();
    const c=art&&(art.moves.commands||[])
      .find(function(x){return x.id===entry.cmd;});
    return c?c.input.replace(/\s+/g,""):"搓招";
  }
  if(entry.kind==="gem")return String((entry.arg||0)+5);
  if(entry.kind==="qishu")return entry.arg===1?"X":"Z";
  if(entry.kind==="skill")return String((entry.arg||0)+1);
  return LAB_KIND_KEY[entry.kind]||entry.kind;
}
function labResSnapshot(){
  if(!G)return null;
  const art=maCurArt();
  let res=null;
  try{const r=maResInfo(art);res={name:r.name,val:r.val};}catch(_){}
  return{inner:Math.floor(G.player.inner),res:res,art:art?art.id:null};
}
/* ---------- 輸入記錄 / 錄製 ---------- */
function labPushEntry(entry,name,art,isCancel,resBefore){
  const e={t:G.time,kind:entry.kind,arg:entry.arg||0,cmd:entry.cmd||null,
    key:labKeyLabel(entry,art),name:name,
    art:art?art.id:null,artName:art?art.name:"",
    cancel:!!isCancel,hit:false,whiff:false,dmg:0,hold:0,
    resBefore:resBefore,resDelta:null,float:null};
  LAB.log.push(e);
  if(LAB.log.length>48)LAB.log.splice(0,LAB.log.length-48);
  if(isCancel)LAB.stats.cancels++;
  if(LAB.recording){
    LAB.rec.push({dt:+(G.time-LAB.recT0).toFixed(3),kind:e.kind,arg:e.arg,
      cmd:e.cmd,key:e.key,name:e.name,art:e.art,artName:e.artName,
      cancel:e.cancel,hit:false,hold:0,_logRef:e});
  }
  labRefreshPanel();
  return e;
}
function labMarkHit(dealt){
  if(!LAB.on||!(dealt>0))return;
  LAB.stats.dmg+=dealt;LAB.stats.hits++;
  LAB.stats.maxCombo=Math.max(LAB.stats.maxCombo,G.combo);
  for(let i=LAB.log.length-1;i>=0;i--){
    const e=LAB.log[i];
    if(G.time-e.t>1.4)break;
    if(!e.hit){e.hit=true;e.dmg+=dealt;
      const d=LAB.dummy;
      if(d&&d.cfLastFloat){e.float=Object.assign({},d.cfLastFloat);
        LAB.stats.lastFloat=e.float;}
      break;}
    e.dmg+=dealt;break;
  }
  if(LAB.recording&&LAB.rec.length){
    const r=LAB.rec[LAB.rec.length-1];
    if(r._logRef&&r._logRef.hit)r.hit=true;
  }
}
/* ---------- 包裹：招式執行（記錄輸入） ---------- */
const labPrevComboExec=comboExec;
comboExec=function(entry,isCancel){
  if(!LAB.on||!G)return labPrevComboExec(entry,isCancel);
  const art=maCurArt();
  const name=labMoveName(entry,art);
  const resBefore=labResSnapshot();
  const ok=labPrevComboExec(entry,isCancel);
  if(ok)labPushEntry(entry,name,art,isCancel,resBefore);
  return ok;
};
const labPrevReleaseHeavy=releaseHeavy;
releaseHeavy=function(){
  const held=G&&G.heavyCharge?G.heavyCharge.t:0;
  const r=labPrevReleaseHeavy();
  if(LAB.on&&held>0){
    for(let i=LAB.log.length-1;i>=0;i--){
      if(LAB.log[i].kind==="heavy"){LAB.log[i].hold=+held.toFixed(2);
        if(held>=.35){const art=MA_BY_ID[LAB.log[i].art];
          if(art)LAB.log[i].name=art.moves.charged.name+"（蓄力）";}
        break;}
    }
    if(LAB.recording)for(let i=LAB.rec.length-1;i>=0;i--){
      if(LAB.rec[i].kind==="heavy"){LAB.rec[i].hold=+held.toFixed(2);break;}
    }
    labRefreshPanel();
  }
  return r;
};
const labPrevPressBlock=pressBlock;
pressBlock=function(){
  const r=labPrevPressBlock();
  if(LAB.on&&G)labPushEntry({kind:"block",arg:0},"卸勢/格擋",
    maCurArt(),false,labResSnapshot());
  return r;
};
const labPrevCastQishu=castQishu;
castQishu=function(slot){
  const before=G?G.qishuCds[slot]:0;
  const r=labPrevCastQishu(slot);
  if(LAB.on&&G&&before<=0)
    labPushEntry({kind:"qishu",arg:slot},
      labMoveName({kind:"qishu",arg:slot}),maCurArt(),false,labResSnapshot());
  return r;
};
/* ---------- 包裹：命中（木樁抗性/霸體 + 命中標記） ---------- */
const labPrevHitEnemy=hitEnemy;
hitEnemy=function(e,dmg,opts){
  if(LAB.on&&e&&e._labDummy){
    opts=Object.assign({},opts||{});
    const s=LAB.set;
    if(s.armor){
      if(opts.launch||opts.juggle)opts.posture=(opts.posture||0)+22;
      opts.launch=0;opts.juggle=0;
      if(opts.knock)opts.knock*=.12;
    }else{
      const div=s.weight*(1+s.floatRes);
      if(opts.launch)opts.launch=opts.launch/div;
      if(opts.juggle)opts.juggle=opts.juggle/div;
      if(opts.knock)opts.knock=opts.knock/s.weight;
    }
    if(opts.posture)opts.posture*=Math.max(0,1-s.postureRes);
    const dealt=labPrevHitEnemy(e,dmg,opts);
    if(s.armor){e.stun=0;e.downT=0;e.windup=0;e.windColor=null;
      if(e.z>0&&e.vz>0)e.vz=0;}
    if(e.hp<e.maxHp*.5)e.hp=e.maxHp;
    labMarkHit(dealt);
    return dealt;
  }
  return labPrevHitEnemy(e,dmg,opts);
};
const labPrevKillEnemy=killEnemy;
killEnemy=function(e){
  if(e&&e._labDummy){e.hp=e.maxHp;return;}
  return labPrevKillEnemy(e);
};
/* ---------- 包裹：木樁更新（不攻擊、只受擊物理） ---------- */
const labPrevUpdateEnemy=updateEnemy;
updateEnemy=function(e,dt){
  if(!e||!e._labDummy)return labPrevUpdateEnemy(e,dt);
  const p=G.player;
  e.flash-=dt;e.stun-=dt;e.root-=dt;e.slow-=dt;e.vuln-=dt;e.mark-=dt;
  e.swingT=Math.max(0,(e.swingT||0)-dt);
  if(e.freeze>0)e.freeze-=dt;
  if(e.poison>0)e.poison-=dt;
  if(e.bleed>0)e.bleed-=dt;
  if(e.burn>0)e.burn-=dt;
  if(e.getupT>0)e.getupT-=dt;
  if(e.downT>0){e.downT-=dt;e.stun=Math.max(e.stun,.12);
    if(e.downT<=0&&e.exhausted<=0){e.getupT=.6;e.juggleCount=0;
      e.otgUsed=false;e.knockdownFlag=false;
      floater(e.x,e.y-54,"木樁起身","#c9b18c",13);}}
  if(e.z>0||e.vz>0){
    const cnt=e.juggleCount||0;
    const gravScale=clamp(.55+cnt*.12,.55,1.7);
    const prevZ=e.z,prevVz=e.vz;
    e.z+=e.vz*dt;
    e.vz-=1520*gravScale*(e.cfFloatGrav||1)*dt;
    e.cfPeakZ=Math.max(e.cfPeakZ||0,e.z);
    if(e.z<=0){e.z=0;e.vz=0;
      const peak=e.cfPeakZ||0;e.cfPeakZ=0;e.cfFloatGrav=1;
      burst(e.x,e.y,"#c9b18c",peak>220?14:7,peak>220?200:120);
      dustPuff(e.x,e.y,peak>220?11:5,1);
      if(peak>=150&&e.exhausted<=0&&(e.downT||0)<=0&&!LAB.set.armor){
        e.downT=.9;e.otgUsed=false;e.stun=Math.max(e.stun,.9);
        floater(e.x,e.y-54,"重挑飛落地倒地！OTG 追擊","#ffd76a",14);
      }else if(prevZ>0)e.juggleCount=0;
      if(prevVz<-760){groundRing(e.x,e.y,92,"#c9b18c",.55,3.6);
        e.stun=Math.max(e.stun,.45);}
    }
  }
  if(e.exhausted>0){e.exhausted-=dt;
    if(e.exhausted<=0){e.posture=e.maxPosture;
      floater(e.x,e.y-58,"木樁架勢回復","#ecd28a",13);}}
  else if(e.postureT>0)e.postureT-=dt;
  else e.posture=Math.min(e.maxPosture,e.posture+dt*e.maxPosture*.05);
  e.faceSign=signOf(p.x-e.x)||-1;e.face=e.faceSign>0?0:Math.PI;
  e.x=clamp(e.x+e.vx*dt,G.segLeft+30,G.segRight-30);
  e.y=beltY(e.y+e.vy*dt);
  e.vx*=Math.pow(.0018,dt);e.vy*=Math.pow(.0018,dt);
  if(e.hp<e.maxHp*.5)e.hp=e.maxHp;
};
/* ---------- 包裹：主更新（開關/記錄結算/重播排程） ---------- */
const labPrevUpdate=update;
update=function(dt){
  labPrevUpdate(dt);
  if(!LAB.on||!G||G.dead||G.paused||modalOpen)return;
  labTick(dt);
};
function labTick(dt){
  const p=G.player,s=LAB.set;
  if(s.infRes){
    p.hp=maxHp();p.inner=maxInner();G.jingqi=100;p.needles=99;
    p.posture=100+(typeof xinfaVal==="function"?xinfaVal("posture"):0);
    if(G.flow)Object.keys(G.flow).forEach(function(k){
      G.flow[k]=Math.max(G.flow[k],99);});
    if(G.maRes){G.maRes.endurance=100;G.maRes.fenglei=100;
      G.maRes.qiangshi=Math.max(G.maRes.qiangshi||0,99);}
    if(G.ma2&&G.ma2.res){const r=G.ma2.res;
      ["dew","liufeng","fanhua","canhong","yehuo","kuangyin"].forEach(
        function(k){if(r[k]!=null)r[k]=100;});
      if(r.enzipai!=null)r.enzipai=3;
      if(r.tianzhi!=null)r.tianzhi=5;}
    if(G.hbPool)G.hbPool.value=100;
    if(window.KG&&KG.res){KG.res.jiehuDao=100;KG.res.zhanxueDao=100;}
    p.qingCharges=Math.max(p.qingCharges||0,2);
  }
  if(s.noCd){
    G.martialCd=0;G.swapCd=0;G.dodgeCd=0;
    if(G.cds)G.cds=G.cds.map(function(){return 0;});
    if(G.qishuCds)G.qishuCds=G.qishuCds.map(function(){return 0;});
    if(G.gemCds)Object.keys(G.gemCds).forEach(function(k){G.gemCds[k]=0;});
    if(G.gate){G.gate.until={};G.gate.fatigue={};}
    G.hbPerceptCdUntil=0;
    ["_grIgniteCdUntil","_grStanceCdUntil","_grDetonateCdUntil",
     "_grFullCdUntil"].forEach(function(k){G[k]=0;});
    if(window.KG){KG.cd={};KG.ironCdUntil=0;}
  }
  /* 感知變形偵測（不經 comboExec） */
  if(G.hbLastPercept&&G.hbLastPercept.at>LAB.lastPerceptAt){
    LAB.lastPerceptAt=G.hbLastPercept.at;
    labPushEntry({kind:"percept",arg:0},
      labMoveName({kind:"percept",arg:0}),maCurArt(),true,labResSnapshot());
    const last=LAB.log[LAB.log.length-1];if(last)last.hit=true;
  }
  /* 記錄結算：揮空標記 + 資源變化 */
  LAB.log.forEach(function(e){
    if(!e.hit&&!e.whiff&&G.time-e.t>.85&&
       ["light","heavy","martial","command","derive","gem","percept"]
       .includes(e.kind))e.whiff=true;
    if(e.resDelta==null&&G.time-e.t>.45&&e.resBefore){
      const now=labResSnapshot();
      const dInner=now.inner-e.resBefore.inner;
      let txt="內力"+(dInner>=0?"+":"")+dInner;
      if(now.res&&e.resBefore.res&&now.art===e.resBefore.art){
        const d=Math.round(now.res.val-e.resBefore.res.val);
        txt+=" · "+now.res.name+(d>=0?"+":"")+d;
      }
      e.resDelta=txt;LAB.stats.lastResDelta=txt;
    }
  });
  LAB.stats.maxCombo=Math.max(LAB.stats.maxCombo,G.combo);
  labReplayTick();
  LAB.uiT-=dt;
  if(LAB.uiT<=0){LAB.uiT=.08;labPaintCancel();labRefreshLive();}
}
/* ---------- 路線：錄製 / 保存 / 分享碼 / 重播 ---------- */
function labStartRecord(){
  if(!LAB.on)return false;
  labResetPositions(true);
  LAB.recording=true;LAB.rec=[];LAB.recT0=G.time;
  LAB.recBuild=labCaptureBuild();
  LAB.recDummy=Object.assign({},LAB.set);
  toast("<b>開始錄製</b>：打一套連段（跨武學易武/派生/感知/秘技皆可），"+
    "按「停止並保存」存為路線。");
  labRefreshPanel(true);
  return true;
}
function labStopRecord(name){
  if(!LAB.recording)return null;
  LAB.recording=false;
  const entries=LAB.rec.map(function(r){
    return{dt:r.dt,kind:r.kind,arg:r.arg,cmd:r.cmd,key:r.key,name:r.name,
      art:r.art,artName:r.artName,cancel:r.cancel,hit:!!(r._logRef&&r._logRef.hit),
      hold:r.hold||0};});
  if(!entries.length){toast("錄製內容為空——先打幾招再保存。");
    labRefreshPanel(true);return null;}
  const route={id:"r"+(LAB.routeSeq++),
    name:name||("連段路線 "+LAB.routes.length+" 號"),
    entries:entries,build:LAB.recBuild||labCaptureBuild(),
    dummy:LAB.recDummy||Object.assign({},LAB.set),
    stats:{hits:entries.filter(function(e){return e.hit;}).length,
      cancels:entries.filter(function(e){return e.cancel;}).length,
      dur:entries.length?entries[entries.length-1].dt:0}};
  LAB.routes.push(route);
  toast("<b>路線已保存</b>：「"+labEsc(route.name)+"」"+entries.length+
    " 招 · 命中 "+route.stats.hits+" · 取消 "+route.stats.cancels+
    "——可重播示範或匯出分享碼。");
  labRefreshPanel(true);
  return route;
}
function labRouteCode(route){
  const payload={v:1,name:route.name,entries:route.entries,
    build:route.build,dummy:route.dummy,stats:route.stats};
  return "WXL1."+btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
}
function labImportCode(code){
  code=String(code||"").trim();
  if(!code)return null;
  try{
    const b64=code.indexOf("WXL1.")===0?code.slice(5):code;
    const payload=JSON.parse(decodeURIComponent(escape(atob(b64))));
    if(!payload||!Array.isArray(payload.entries)||!payload.entries.length)
      throw new Error("bad");
    /* 分享碼為外部輸入：全欄位型別淨化，數值強制有限數字、字串截斷，
       避免惡意碼經 innerHTML 注入 */
    const num=function(v,d){v=Number(v);return isFinite(v)?v:(d||0);};
    const str=function(v,n){return typeof v==="string"?v.slice(0,n||80):"";};
    const entries=payload.entries.slice(0,240).map(function(en){
      en=en&&typeof en==="object"?en:{};
      return{dt:clamp(num(en.dt),0,600),kind:str(en.kind,16),
        arg:clamp(Math.round(num(en.arg)),0,9),
        cmd:en.cmd?str(en.cmd,24):null,key:str(en.key,24),
        name:str(en.name,40),art:str(en.art,40),
        cancel:!!en.cancel,hit:!!en.hit,hold:clamp(num(en.hold),0,3)};});
    const dummy=payload.dummy&&typeof payload.dummy==="object"?{
      armor:!!payload.dummy.armor,
      weight:clamp(num(payload.dummy.weight,1),.6,2),
      postureRes:clamp(num(payload.dummy.postureRes),0,.8),
      floatRes:clamp(num(payload.dummy.floatRes),0,.8)}:null;
    let build=null;
    if(payload.build&&typeof payload.build==="object"&&
       Array.isArray(payload.build.slots)){
      const slot=function(o){o=o&&typeof o==="object"?o:{};
        const core=o.core&&typeof o.core==="object"?o.core:{};
        return{wid:str(o.wid,24)||null,art:str(o.art,40)||null,
          grammar:str(o.grammar,40)||null,
          core:{martial:str(core.martial,40)||null,
            support:(Array.isArray(core.support)?core.support:[null,null])
              .slice(0,2).map(function(x){return str(x,40)||null;}),
            xinfa:str(core.xinfa,40)||null},
          exp:(Array.isArray(o.exp)?o.exp:[]).slice(0,6).map(function(x){
            if(!x||typeof x!=="object")return null;
            return{kind:str(x.kind,16),defId:str(x.defId,40)};})};};
      const setCounts={};
      if(payload.build.setCounts&&
         typeof payload.build.setCounts==="object")
        Object.keys(payload.build.setCounts).slice(0,8).forEach(function(k){
          setCounts[str(k,40)]=clamp(Math.round(
            num(payload.build.setCounts[k])),0,6);});
      build={sect:str(payload.build.sect,24),
        slots:[slot(payload.build.slots[0]),slot(payload.build.slots[1])],
        gearEq:(Array.isArray(payload.build.gearEq)?
          payload.build.gearEq:[]).slice(0,8).map(function(g){
            g=g&&typeof g==="object"?g:{};
            return{slot:str(g.slot,16),setId:str(g.setId,40),
              rarity:clamp(Math.round(num(g.rarity,2)),0,4)};}),
        setCounts:setCounts,
        xinfaEq:(Array.isArray(payload.build.xinfaEq)?
          payload.build.xinfaEq:[]).slice(0,8).map(function(x){
            return str(x,40);}).filter(Boolean),
        qishuEq:(Array.isArray(payload.build.qishuEq)?
          payload.build.qishuEq:[]).slice(0,8).map(function(x){
            return str(x,40);}).filter(Boolean),
        activeSlot:payload.build.activeSlot===1?1:0};
    }
    const route={id:"r"+(LAB.routeSeq++),
      name:str(payload.name,60)||"匯入路線",entries:entries,
      build:build,dummy:dummy,
      stats:{hits:clamp(Math.round(num(payload.stats&&payload.stats.hits)),0,9999),
        cancels:clamp(Math.round(num(payload.stats&&payload.stats.cancels)),0,9999),
        dur:clamp(num(payload.stats&&payload.stats.dur),0,600)}};
    LAB.routes.push(route);
    toast("<b>分享碼匯入成功</b>：「"+labEsc(route.name)+"」"+
      route.entries.length+" 招——按重播套用其配裝快照示範。");
    labRefreshPanel(true);
    return route;
  }catch(_){
    toast("<b>分享碼無法解析</b>：請確認貼上完整 WXL1. 開頭字串。");
    return null;
  }
}
function labDispatch(entry){
  if(!G||G.dead)return;
  const kind=entry.kind;
  if(kind==="light"){
    input.atkHeld=true;comboPressLight();
    const hold=Math.max(.07,entry.hold||.09);
    LAB.replayQueue.push({at:G.time+hold,fn:function(){
      input.atkHeld=false;}});
  }else if(kind==="heavy"){
    startHeavy();
    const hold=Math.max(.08,entry.hold||.12);
    LAB.replayQueue.push({at:G.time+hold,fn:function(){releaseHeavy();}});
  }else if(kind==="command"){
    comboExec({kind:"command",arg:0,cmd:entry.cmd,viaKey:true,
      pressedAt:G.time,expire:G.time+comboBufferWindow(),quick:false},false);
  }else if(kind==="martial")castMartial();
  else if(kind==="derive")doDerive();
  else if(kind==="swap")swapWeapon();
  else if(kind==="dodge")doDodge();
  else if(kind==="jump")doJump();
  else if(kind==="gem")castGemSkill(entry.arg||0);
  else if(kind==="skill")castSkill(entry.arg||0);
  else if(kind==="qishu")castQishu(entry.arg||0);
  else if(kind==="block"){pressBlock();
    LAB.replayQueue.push({at:G.time+.25,fn:function(){releaseBlock();}});}
  else if(kind==="percept"){
    if(window.WUXIA_HYBRID&&WUXIA_HYBRID.castPercept)
      WUXIA_HYBRID.castPercept();
  }
}
function labReplay(route){
  if(!LAB.on||!route||!route.entries.length)return false;
  if(LAB.applyOnReplay&&route.build)labApplyBuild(route.build);
  if(route.dummy)Object.assign(LAB.set,route.dummy);
  labResetPositions(true);
  /* 壓縮過長間隔，示範節奏不拖沓 */
  let shift=0,prev=0;
  const plan=route.entries.map(function(e){
    let dt=e.dt;
    if(dt-prev>1.5)shift+=dt-prev-1.5;
    prev=dt;
    return{at:dt-shift,entry:e};
  });
  LAB.replay={route:route,plan:plan,idx:0,startAt:G.time+.35};
  LAB.replayQueue=[];
  toast("<b>重播示範</b>：「"+labEsc(route.name)+"」"+
    (LAB.applyOnReplay&&route.build?"（已套用配裝快照）":"")+
    "——自動執行輸入，觀察取消窗亮起時機。");
  labRefreshPanel(true);
  return true;
}
function labReplayTick(){
  if(LAB.replayQueue&&LAB.replayQueue.length){
    LAB.replayQueue=LAB.replayQueue.filter(function(q){
      if(G.time>=q.at){q.fn();return false;}return true;});
  }
  const rp=LAB.replay;if(!rp)return;
  while(rp.idx<rp.plan.length&&G.time>=rp.startAt+rp.plan[rp.idx].at){
    labDispatch(rp.plan[rp.idx].entry);rp.idx++;
  }
  if(rp.idx>=rp.plan.length&&(!LAB.replayQueue||!LAB.replayQueue.length)){
    LAB.replay=null;
    toast("<b>重播完成</b>：「"+labEsc(rp.route.name)+"」——"+
      "換配裝再打一次，對比取消窗與浮空力。");
    labRefreshPanel(true);
  }
}
function labStopReplay(){
  LAB.replay=null;LAB.replayQueue=[];input.atkHeld=false;
  labRefreshPanel(true);
}
/* ---------- 繪製：角色腳下取消環 + 木樁設定標籤 ---------- */
const labPrevDrawPlayer=drawPlayer;
drawPlayer=function(vw,vh){
  labPrevDrawPlayer(vw,vh);
  if(!LAB.on||!G)return;
  const st=labCancelState();
  const p=G.player;
  const x=projX(p.x,vw),gy=projY(p.y,vh),sc=projScale(p.y);
  let col=null,label="";
  if(st.ready.length){
    col="#7fd8b8";
    label="取消窗："+labKindNames(st.ready);
  }else if(st.percept>0){
    col="#5ec8c0";
    label=st.perceptLabel||"感知變形窗";
  }else if(st.derive>0){
    col="#ffd76a";
    label="派生鏈窗（"+st.derive.toFixed(1)+"s）";
  }else if(st.act){
    col="rgba(232,207,150,.55)";
    label=(LAB_KIND_LABEL[st.act.kind]||st.act.kind)+
      (st.act.hit?" 命中":"")+" · 可接 "+labKindNames(st.pending);
  }
  if(!col)return;
  ctx.save();
  ctx.strokeStyle=col;ctx.lineWidth=3.4;
  ctx.setLineDash([9,7]);ctx.lineDashOffset=-G.time*46;
  const pulse=1+Math.sin(G.time*9)*.06;
  ctx.beginPath();
  ctx.ellipse(x,gy+5,58*sc*pulse,15*sc*pulse,0,0,6.29);ctx.stroke();
  ctx.setLineDash([]);
  if(st.act){
    ctx.strokeStyle=col;ctx.lineWidth=4.5;
    ctx.beginPath();
    ctx.ellipse(x,gy+5,66*sc,17*sc,0,-Math.PI/2,
      -Math.PI/2+st.act.progress*6.29);ctx.stroke();
  }
  ctx.font="900 14px 'Noto Serif TC'";ctx.textAlign="center";
  ctx.strokeStyle="rgba(0,0,0,.7)";ctx.lineWidth=3.5;
  const ty=gy-p.z*.92-152*sc+Math.sin(G.time*8)*2;
  ctx.strokeText(label,x,ty);
  ctx.fillStyle=col;ctx.fillText(label,x,ty);
  ctx.restore();
};
const labPrevDrawEnemy=drawEnemy;
drawEnemy=function(e,vw,vh){
  labPrevDrawEnemy(e,vw,vh);
  if(!LAB.on||!e||!e._labDummy)return;
  const x=projX(e.x,vw),gy=projY(e.y,vh),sc=projScale(e.y);
  if(x<-170||x>vw+170)return;
  const s=LAB.set;
  const parts=[];
  if(s.armor)parts.push("霸體");
  parts.push("重量×"+s.weight.toFixed(2));
  if(s.postureRes>0)parts.push("架勢抗"+Math.round(s.postureRes*100)+"%");
  if(s.floatRes>0)parts.push("浮空抗"+Math.round(s.floatRes*100)+"%");
  parts.push("架勢 "+Math.ceil(e.posture)+"/"+e.maxPosture);
  if(e.z>14)parts.push("浮空高 "+Math.round(e.z)+
    " · 段數 "+(e.juggleCount||0));
  ctx.save();
  ctx.font="700 12px 'Noto Serif TC'";ctx.textAlign="center";
  ctx.strokeStyle="rgba(0,0,0,.7)";ctx.lineWidth=3;
  const label=parts.join(" · ");
  const ty=gy-(e.z||0)*.92-196*sc;
  ctx.strokeText(label,x,ty);
  ctx.fillStyle="#e8cf96";ctx.fillText(label,x,ty);
  ctx.strokeStyle=s.armor?"rgba(224,101,74,.9)":"rgba(232,207,150,.55)";
  ctx.lineWidth=2.6;ctx.setLineDash([7,6]);
  ctx.lineDashOffset=G.time*30;
  ctx.beginPath();ctx.ellipse(x,gy+5,52*sc,13*sc,0,0,6.29);ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
};
/* ---------- 面板 UI ---------- */
function labInjectStyle(){
  if(document.querySelector("#labStyle"))return;
  const style=document.createElement("style");
  style.id="labStyle";
  style.textContent=
   "#labPanel{position:absolute;z-index:14;left:12px;"+
   "top:calc(158px + env(safe-area-inset-top,0px));width:min(316px,88vw);"+
   "max-height:calc(100vh - 300px - var(--bottom-pad));overflow-y:auto;"+
   "background:rgba(24,28,24,.92);border:1px solid rgba(232,207,150,.5);"+
   "border-radius:10px;color:var(--paper);padding:10px 12px;"+
   "backdrop-filter:blur(5px);display:none;font-size:13px;line-height:1.55}"+
   "body.lab-on #labPanel{display:block}"+
   "#labPanel h4{margin:10px 0 5px;font-size:13.5px;color:#e8cf96;"+
   "letter-spacing:.08em;border-top:1px dashed rgba(232,207,150,.35);"+
   "padding-top:8px}"+
   "#labPanel h4:first-of-type{border-top:none;padding-top:0;margin-top:6px}"+
   ".lab-head{display:flex;align-items:center;gap:8px}"+
   ".lab-head .t{font-family:'Ma Shan Zheng',serif;font-size:21px;"+
   "color:#f3d9a4;letter-spacing:.1em}"+
   ".lab-head .sp{flex:1}"+
   ".lab-btn{border:1px solid rgba(239,228,203,.45);"+
   "background:rgba(247,240,220,.1);color:var(--paper);border-radius:6px;"+
   "padding:5px 10px;font-size:12.5px;font-weight:700;min-height:34px}"+
   ".lab-btn:hover{background:rgba(247,240,220,.22)}"+
   ".lab-btn.on{background:#2e5e52;border-color:#7fd8b8;color:#eafff5}"+
   ".lab-btn.red{background:#8c2a20;border-color:#e0654a;color:#ffe9e2}"+
   ".lab-btn.rec{background:#8c2a20;border-color:#ff8a70;color:#fff}"+
   ".lab-row{display:flex;flex-wrap:wrap;gap:6px;margin:5px 0;align-items:center}"+
   ".lab-slider{display:grid;grid-template-columns:64px 1fr 52px;gap:7px;"+
   "align-items:center;margin:4px 0;font-size:12.5px}"+
   ".lab-slider input[type=range]{width:100%;accent-color:#e0b95c}"+
   ".lab-slider output{text-align:right;color:#e8cf96;font-weight:700}"+
   "#labLive{font-size:12.5px;color:#d8cba6;min-height:2.6em}"+
   "#labLive b{color:#7fd8b8}"+
   "#labStats{font-size:12.5px;color:#e8cf96;font-weight:700}"+
   "#labLog{max-height:168px;overflow-y:auto;margin:4px 0;padding:0;"+
   "list-style:none}"+
   "#labLog li{display:flex;gap:6px;align-items:baseline;padding:2.5px 4px;"+
   "border-bottom:1px solid rgba(239,228,203,.12);font-size:12.5px}"+
   "#labLog .k{flex:none;min-width:30px;text-align:center;background:#20241f;"+
   "border:1px solid rgba(232,207,150,.55);border-radius:4px;padding:0 4px;"+
   "font-weight:900;color:#f3d9a4;font-size:11.5px}"+
   "#labLog .nm{font-weight:700}"+
   "#labLog .meta{color:#b9ac8d;font-size:11.5px}"+
   "#labLog .hit{color:#7fd8b8;font-weight:900}"+
   "#labLog .whiff{color:#ff9a82}"+
   "#labLog .cancel{color:#ffd76a;font-weight:900}"+
   ".lab-route{border:1px solid rgba(239,228,203,.3);border-radius:7px;"+
   "padding:7px 9px;margin:6px 0;background:rgba(247,240,220,.06)}"+
   ".lab-route b{font-size:13.5px}"+
   ".lab-route .meta{display:block;color:#b9ac8d;font-size:11.5px;margin:2px 0}"+
   "#labPanel input[type=text],#labPanel textarea,#labPanel select{"+
   "background:rgba(20,24,20,.85);color:var(--paper);"+
   "border:1px solid rgba(239,228,203,.4);border-radius:6px;"+
   "padding:6px 8px;font-family:inherit;font-size:12.5px}"+
   "#labPanel textarea{width:100%;min-height:44px;resize:vertical}"+
   "#labPanel input[type=text]{flex:1;min-width:110px}"+
   ".lab-note{color:#b9ac8d;font-size:11.5px;line-height:1.6}"+
   "#skillBar .skill-btn.lab-cancel,.act-btn.lab-cancel{"+
   "border-color:#7fd8b8;box-shadow:0 0 0 2px rgba(127,216,184,.65),"+
   "0 0 18px rgba(127,216,184,.6)}"+
   "#skillBar .skill-btn.lab-derive,.act-btn.lab-derive{"+
   "border-color:#ffd76a;box-shadow:0 0 0 2px rgba(255,215,106,.6),"+
   "0 0 18px rgba(255,215,106,.55)}"+
   "#skillBar .skill-btn.lab-percept{border-color:#5ec8c0;"+
   "border-style:dashed;box-shadow:0 0 0 2px rgba(94,200,192,.6),"+
   "0 0 18px rgba(94,200,192,.55)}"+
   "#gemBar .lab-cancel{border-color:#7fd8b8;"+
   "box-shadow:0 0 0 2px rgba(127,216,184,.65),0 0 16px rgba(127,216,184,.6)}"+
   "body.lab-on #inputHud{display:none!important}"+
   "@media (pointer:coarse),(max-width:820px){"+
   "#labPanel{left:8px;top:calc(150px + env(safe-area-inset-top,0px));"+
   "width:min(292px,84vw);max-height:42vh;font-size:12.5px}"+
   "#labLog{max-height:110px}}";
  document.head.appendChild(style);
}
function labBuildPanel(){
  if(document.querySelector("#labPanel"))return;
  labInjectStyle();
  const panel=document.createElement("div");
  panel.id="labPanel";
  panel.setAttribute("aria-label","連段實驗室面板");
  panel.innerHTML=
   '<div class="lab-head"><span class="t">連段實驗室</span><span class="sp"></span>'+
   '<button class="lab-btn" id="labCollapseBtn">收合</button>'+
   '<button class="lab-btn red" id="labExitBtn">離場</button></div>'+
   '<div id="labBody">'+
   '<div id="labLive"></div>'+
   '<h4>木樁設定</h4>'+
   '<div class="lab-row">'+
   '<button class="lab-btn" data-lab-preset="normal">普通木樁</button>'+
   '<button class="lab-btn" data-lab-preset="elite">精英抗性</button>'+
   '<button class="lab-btn" data-lab-preset="boss">Boss 霸體</button></div>'+
   '<div class="lab-row"><button class="lab-btn" id="labArmorBtn">霸體</button>'+
   '<button class="lab-btn" id="labResetBtn">重置站位</button></div>'+
   '<div class="lab-slider"><span>重量</span>'+
   '<input type="range" id="labWeight" min="0.6" max="2" step="0.05">'+
   '<output id="labWeightOut"></output></div>'+
   '<div class="lab-slider"><span>架勢抗性</span>'+
   '<input type="range" id="labPostureRes" min="0" max="0.8" step="0.05">'+
   '<output id="labPostureResOut"></output></div>'+
   '<div class="lab-slider"><span>浮空抗性</span>'+
   '<input type="range" id="labFloatRes" min="0" max="0.8" step="0.05">'+
   '<output id="labFloatResOut"></output></div>'+
   '<h4>開關</h4><div class="lab-row">'+
   '<button class="lab-btn" id="labInfResBtn">無限資源</button>'+
   '<button class="lab-btn" id="labNoCdBtn">無冷卻</button>'+
   '<button class="lab-btn" id="labApplyReplayBtn">重播套用配裝</button></div>'+
   '<h4>配裝（自由試）</h4><div class="lab-row">'+
   '<button class="lab-btn" id="labPoseBtn">動作檢視：待機＋蓄力架勢＋輕擊連段＋重擊＋武學技＋特殊＋派生＋絕學</button></div>'+
   '<div class="lab-row">'+
   '<button class="lab-btn" id="labArtsBtn">變更武學</button>'+
   '<button class="lab-btn" id="labGemsBtn">寶石</button>'+
   '<button class="lab-btn" id="labWeaponsBtn">兵器庫</button>'+
   '<button class="lab-btn" id="labBuildBtn">構築</button></div>'+
   '<div class="lab-row"><select id="labSetSel" aria-label="套裝選擇"></select>'+
   '<button class="lab-btn" data-lab-set="2">湊 2 件</button>'+
   '<button class="lab-btn" data-lab-set="4">湊 4 件</button>'+
   '<button class="lab-btn" data-lab-set="6">湊 6 件</button></div>'+
   '<div class="lab-row"><button class="lab-btn" id="labRestoreBuildBtn">'+
   '還原進場配裝</button><span class="lab-note" id="labBuildNow"></span></div>'+
   '<h4>輸入記錄</h4><div id="labStats"></div><ul id="labLog"></ul>'+
   '<h4>連段路線</h4>'+
   '<div class="lab-row"><button class="lab-btn" id="labRecBtn">● 開始錄製</button>'+
   '<input type="text" id="labRouteName" placeholder="路線名稱" maxlength="24"></div>'+
   '<div id="labRoutes"></div>'+
   '<div class="lab-row"><textarea id="labCodeIn" '+
   'placeholder="貼上分享碼 WXL1.… 匯入路線"></textarea></div>'+
   '<div class="lab-row"><button class="lab-btn" id="labImportBtn">匯入分享碼</button>'+
   '<span class="lab-note">路線存於本局；分享碼含配裝快照，可帶走保存。</span></div>'+
   '</div>';
  const screen=document.querySelector("#gameScreen");
  (screen||document.body).appendChild(panel);
  const setSel=panel.querySelector("#labSetSel");
  if(window.WUXIA_SETS&&WUXIA_SETS.sets)
    setSel.innerHTML=WUXIA_SETS.sets.map(function(s){
      return '<option value="'+s.id+'">'+labEsc(s.name)+'</option>';}).join("");
  panel.querySelector("#labExitBtn").onclick=function(){labExit();};
  panel.querySelector("#labCollapseBtn").onclick=function(ev){
    LAB.collapsed=!LAB.collapsed;
    panel.querySelector("#labBody").style.display=
      LAB.collapsed?"none":"block";
    ev.target.textContent=LAB.collapsed?"展開":"收合";
  };
  panel.querySelectorAll("[data-lab-preset]").forEach(function(b){
    b.onclick=function(){labPreset(b.dataset.labPreset);};});
  panel.querySelector("#labArmorBtn").onclick=function(){
    LAB.set.armor=!LAB.set.armor;labRefreshPanel(true);};
  panel.querySelector("#labResetBtn").onclick=function(){
    labResetPositions(true);toast("站位已重置，木樁狀態回復。");};
  const bindSlider=function(id,out,key,fmt){
    const el=panel.querySelector(id);
    el.addEventListener("input",function(){
      LAB.set[key]=+el.value;
      panel.querySelector(out).textContent=fmt(LAB.set[key]);
    });
  };
  bindSlider("#labWeight","#labWeightOut","weight",
    function(v){return "×"+v.toFixed(2);});
  bindSlider("#labPostureRes","#labPostureResOut","postureRes",
    function(v){return Math.round(v*100)+"%";});
  bindSlider("#labFloatRes","#labFloatResOut","floatRes",
    function(v){return Math.round(v*100)+"%";});
  panel.querySelector("#labInfResBtn").onclick=function(){
    LAB.set.infRes=!LAB.set.infRes;labRefreshPanel(true);};
  panel.querySelector("#labNoCdBtn").onclick=function(){
    LAB.set.noCd=!LAB.set.noCd;labRefreshPanel(true);};
  panel.querySelector("#labApplyReplayBtn").onclick=function(){
    LAB.applyOnReplay=!LAB.applyOnReplay;labRefreshPanel(true);};
  panel.querySelector("#labArtsBtn").onclick=function(){
    openMartialArts(G.activeSlot===1?1:0);};
  panel.querySelector("#labPoseBtn").onclick=function(){
    const art=typeof maCurArt==="function"?maCurArt():null;
    if(!art||!window.SKEL||!SKEL.previewSeq)return;
    if(art.id==="taijiQuan"){toast("太極拳式請用選角「太極演示」檢視套路。");return;}
    const n=SKEL.previewSeq(art.id,
      ["idle","charge","light","heavy","martial","special","derive","ult"],1.05);
    toast("<b>動作檢視</b>："+art.name+" 共 "+n+
      " 招慢速播放（待機→蓄力架勢→輕擊每段→重擊→武學技→特殊→派生→絕學；範圍招帶 dy 深度掃掠，人物會沿深度道移動並縮放微調，飄字標 dy 值），換武學再按可逐套檢視。");};
  panel.querySelector("#labGemsBtn").onclick=function(){openGems();};
  panel.querySelector("#labWeaponsBtn").onclick=function(){openWeapons();};
  panel.querySelector("#labBuildBtn").onclick=function(){openBuild();};
  panel.querySelectorAll("[data-lab-set]").forEach(function(b){
    b.onclick=function(){
      labFillSet(setSel.value,+b.dataset.labSet);};});
  panel.querySelector("#labRestoreBuildBtn").onclick=function(){
    if(LAB.enterBuild&&labApplyBuild(LAB.enterBuild))
      toast("<b>已還原進場配裝</b>。");};
  panel.querySelector("#labRecBtn").onclick=function(){
    if(LAB.recording){
      const nm=panel.querySelector("#labRouteName").value.trim();
      labStopRecord(nm||undefined);
      panel.querySelector("#labRouteName").value="";
    }else labStartRecord();
  };
  panel.querySelector("#labImportBtn").onclick=function(){
    const code=panel.querySelector("#labCodeIn").value;
    if(labImportCode(code))panel.querySelector("#labCodeIn").value="";
  };
}
function labPreset(name){
  if(name==="elite")Object.assign(LAB.set,
    {armor:false,weight:1.35,postureRes:.35,floatRes:.3});
  else if(name==="boss")Object.assign(LAB.set,
    {armor:true,weight:1.6,postureRes:.5,floatRes:.5});
  else Object.assign(LAB.set,
    {armor:false,weight:1,postureRes:0,floatRes:0});
  toast("<b>木樁設定</b>："+
    (name==="boss"?"Boss 霸體（不挑飛/不硬直，架勢照常削）":
     name==="elite"?"精英抗性（重量/架勢/浮空抗性提升）":"普通木樁")+"。");
  labRefreshPanel(true);
}
function labFillSet(setId,target){
  if(!window.WUXIA_SETS)return;
  const slots=["armor","wrist","boots","helm","charm","mirror"];
  let guard=0;
  while(WUXIA_SETS.counts()[setId]<target&&guard++<8){
    const worn=WUXIA_SETS.equipped()
      .filter(function(i){return i.setId===setId;})
      .map(function(i){return i.slot;});
    const slot=slots.find(function(s){return !worn.includes(s);});
    if(!slot)break;
    let it=WUXIA_SETS.bag().find(function(i){
      return i.slot===slot&&i.setId===setId&&!i.equipped;});
    if(!it)it=WUXIA_SETS.grant(setId,slot,2);
    WUXIA_SETS.equip(it.uid);
  }
  const c=WUXIA_SETS.counts()[setId];
  const def=(WUXIA_SETS.sets||[]).find(function(s){return s.id===setId;});
  toast("<b>套裝湊件</b>：「"+(def?def.name:setId)+"」目前 "+c+
    "/6 件（門檻 "+WUXIA_SETS.tier(setId)+"）——打木樁驗證質變。");
  refreshGemState();updateHud();labRefreshPanel(true);
}
function labShowPanel(show){
  labBuildPanel();
  const panel=document.querySelector("#labPanel");
  if(panel)panel.style.display=show?"block":"none";
  if(show)labRefreshPanel(true);
}
function labRefreshLive(){
  if(!LAB.on)return;
  const panel=document.querySelector("#labPanel");if(!panel)return;
  const live=panel.querySelector("#labLive");
  const st=labCancelState();
  const art=maCurArt();
  let txt="當前武學「"+(art?art.name:"")+"」";
  if(st.act)txt+=" · "+(LAB_KIND_LABEL[st.act.kind]||st.act.kind)+
    (st.act.hit?"（命中）":"");
  if(st.ready.length)txt+=" · <b>取消窗可接 "+labKindNames(st.ready)+"</b>";
  else if(st.act&&st.pending.length)
    txt+=" · 取消窗將開："+labKindNames(st.pending);
  if(st.derive>0)txt+=" · 派生鏈窗 "+st.derive.toFixed(1)+"s";
  if(st.percept>0)txt+=" · 感知反制窗 "+st.percept.toFixed(1)+"s";
  else if(st.perceptReady)txt+=" · <b>"+labEsc(st.perceptLabel)+"</b>";
  if(LAB.recording)txt+=" · <b>錄製中 "+LAB.rec.length+" 招</b>";
  if(LAB.replay)txt+=" · 重播中 "+LAB.replay.idx+"/"+
    LAB.replay.plan.length;
  if(live.innerHTML!==txt)live.innerHTML=txt;
  const stats=panel.querySelector("#labStats");
  const lf=LAB.stats.lastFloat;
  const stxt="連段 "+G.combo+" · 最高 "+LAB.stats.maxCombo+
    " · 累計傷害 "+Math.round(LAB.stats.dmg)+
    " · 取消成功 "+LAB.stats.cancels+
    (lf?" · 浮空力 "+lf.eff+"（基礎 "+lf.base+"，重量×"+lf.weight+
      "，段數 "+lf.juggleCount+"）":"")+
    (LAB.stats.lastResDelta?" · 資源 "+LAB.stats.lastResDelta:"");
  if(stats.textContent!==stxt)stats.textContent=stxt;
}
function labRefreshPanel(force){
  const panel=document.querySelector("#labPanel");if(!panel)return;
  const s=LAB.set;
  const setBtn=function(id,on){const el=panel.querySelector(id);
    if(el)el.classList.toggle("on",!!on);};
  setBtn("#labArmorBtn",s.armor);
  setBtn("#labInfResBtn",s.infRes);
  setBtn("#labNoCdBtn",s.noCd);
  setBtn("#labApplyReplayBtn",LAB.applyOnReplay);
  const sliders=[["#labWeight","#labWeightOut",s.weight,
      function(v){return "×"+v.toFixed(2);}],
    ["#labPostureRes","#labPostureResOut",s.postureRes,
      function(v){return Math.round(v*100)+"%";}],
    ["#labFloatRes","#labFloatResOut",s.floatRes,
      function(v){return Math.round(v*100)+"%";}]];
  sliders.forEach(function(cfg){
    const el=panel.querySelector(cfg[0]);
    if(el&&document.activeElement!==el)el.value=cfg[2];
    const out=panel.querySelector(cfg[1]);
    if(out)out.textContent=cfg[3](cfg[2]);
  });
  const recBtn=panel.querySelector("#labRecBtn");
  if(recBtn){
    recBtn.textContent=LAB.recording?"■ 停止並保存":"● 開始錄製";
    recBtn.classList.toggle("rec",LAB.recording);
  }
  const buildNow=panel.querySelector("#labBuildNow");
  if(buildNow&&G)buildNow.textContent=labBuildSummary(labCaptureBuild());
  const logEl=panel.querySelector("#labLog");
  if(logEl){
    const items=LAB.log.slice(-14).reverse().map(function(e){
      const marks=[];
      if(e.cancel)marks.push('<span class="cancel">取消⟳</span>');
      if(e.hit)marks.push('<span class="hit">命中✓</span>');
      else if(e.whiff)marks.push('<span class="whiff">揮空</span>');
      const meta=[e.artName,
        e.dmg?Math.round(e.dmg)+" 傷":"",
        e.float?"浮空力 "+e.float.eff:"",
        e.resDelta||""].filter(Boolean).join(" · ");
      return '<li><span class="k">'+labEsc(e.key)+'</span>'+
        '<span class="nm">'+labEsc(e.name)+'</span>'+
        marks.join(" ")+
        (meta?'<span class="meta">'+labEsc(meta)+'</span>':"")+"</li>";
    }).join("");
    const html=items||'<li><span class="meta">尚無輸入——打木樁開始連段</span></li>';
    if(logEl.innerHTML!==html)logEl.innerHTML=html;
  }
  const routesEl=panel.querySelector("#labRoutes");
  if(routesEl&&(force||routesEl.dataset.n!=String(LAB.routes.length))){
    routesEl.dataset.n=String(LAB.routes.length);
    routesEl.innerHTML=LAB.routes.length?LAB.routes.map(function(r){
      return '<div class="lab-route"><b>'+labEsc(r.name)+'</b>'+
        '<span class="meta">'+r.entries.length+" 招 · 命中 "+
        r.stats.hits+" · 取消 "+r.stats.cancels+" · "+
        r.stats.dur.toFixed(1)+"s<br>"+
        labEsc(labBuildSummary(r.build))+"<br>"+
        labEsc(r.entries.map(function(e){return e.key;}).join(" → "))+
        '</span><div class="lab-row">'+
        '<button class="lab-btn" data-lab-replay="'+r.id+'">重播示範</button>'+
        '<button class="lab-btn" data-lab-code="'+r.id+'">分享碼</button>'+
        '<button class="lab-btn" data-lab-del="'+r.id+'">刪除</button>'+
        "</div></div>";
    }).join(""):'<div class="lab-note">尚無路線——錄製一套跨武學連段保存。</div>';
    routesEl.querySelectorAll("[data-lab-replay]").forEach(function(b){
      b.onclick=function(){
        const r=LAB.routes.find(function(x){return x.id===b.dataset.labReplay;});
        if(r)labReplay(r);};});
    routesEl.querySelectorAll("[data-lab-code]").forEach(function(b){
      b.onclick=function(){
        const r=LAB.routes.find(function(x){return x.id===b.dataset.labCode;});
        if(!r)return;
        const code=labRouteCode(r);
        const ta=panel.querySelector("#labCodeIn");
        ta.value=code;ta.select();
        if(navigator.clipboard&&navigator.clipboard.writeText)
          navigator.clipboard.writeText(code).catch(function(){});
        toast("<b>分享碼已產生</b>（已複製/填入下方欄位）："+
          code.slice(0,28)+"…");};});
    routesEl.querySelectorAll("[data-lab-del]").forEach(function(b){
      b.onclick=function(){
        LAB.routes=LAB.routes.filter(function(x){
          return x.id!==b.dataset.labDel;});
        labRefreshPanel(true);};});
  }
  labRefreshLive();
}
/* ---------- 入口：選角 / 側欄 / 構築面板 / 快捷鍵 ---------- */
(function(){
  labBuildPanel();
  const startBar=document.querySelector(".start-bar");
  if(startBar&&!document.querySelector("#labStartBtn")){
    const b=document.createElement("button");
    b.type="button";b.className="btn";b.id="labStartBtn";
    b.textContent="連段實驗室";
    b.setAttribute("aria-label","以所選門派進入連段實驗室打木樁");
    startBar.insertBefore(b,startBar.querySelector("#startBtn"));
    let guard=false;
    const go=function(ev){ev.preventDefault();
      if(guard)return;guard=true;
      setTimeout(function(){guard=false;},800);
      labEnter();};
    b.addEventListener("pointerdown",go);
    b.addEventListener("click",go);
  }
  const side=document.querySelector("#sideBtns");
  if(side&&!document.querySelector("#labSideBtn")){
    const b=document.createElement("button");
    b.className="side-btn";b.id="labSideBtn";
    b.setAttribute("aria-label","連段實驗室（N）");
    b.innerHTML='<span class="ic">試</span>實驗室';
    b.onclick=function(){LAB.on?labExit():labEnter();};
    side.appendChild(b);
  }
  addEventListener("keydown",function(e){
    if(e.repeat||!document.body.classList.contains("playing"))return;
    if(modalOpen)return;
    if(e.code==="KeyN")LAB.on?labExit():labEnter();
  });
})();
const labPrevOpenBuild=openBuild;
openBuild=function(){
  labPrevOpenBuild();
  if(!G)return;
  const body=document.querySelector("#modalBox");
  if(!body||body.querySelector("#labBuildSec"))return;
  const div=document.createElement("div");
  div.className="build-sec";div.id="labBuildSec";
  div.innerHTML="<h4>連段實驗室</h4>"+
    '<p style="font-size:13.5px;line-height:1.8;color:var(--ink2)">'+
    "木樁開發跨武學連段：取消窗/派生窗/感知變形窗即時顯示，輸入記錄含"+
    "命中/取消/浮空力/資源變化；路線可錄製保存、重播示範、分享碼匯出匯入"+
    "（配裝快照隨路線保存）。實驗室內自由換主副武學（試用）、寶石與套裝湊件，"+
    "離場還原江湖進度。</p>"+
    '<button class="small-btn red" id="labEnterBtn">進入連段實驗室（N）</button>';
  body.insertBefore(div,body.children[1]||null);
  div.querySelector("#labEnterBtn").onclick=function(){labEnter();};
};
const labPrevOpenHelp=openHelp;
openHelp=function(){
  labPrevOpenHelp();
  const cols=document.querySelector(".help-cols");
  if(cols&&!cols.querySelector(".lab-help")){
    const div=document.createElement("div");
    div.className="lab-help";
    div.innerHTML="<b>連段實驗室（N / 選角 / 構築面板）</b><br>"+
      "木樁可調霸體、重量、架勢抗性、浮空抗性；無限資源與無冷卻開關；"+
      "取消窗開啟時招式列與角色腳下環提示可接招式類別，派生窗（金）與"+
      "感知變形窗（青）同樣可視。輸入記錄即時顯示鍵位、招名、命中/取消、"+
      "連段計數、浮空力衰減與資源變化。錄製路線保存招式序列與配裝快照，"+
      "可命名、重播示範、分享碼匯出/匯入；實驗室內自由換武學/寶石/套裝試連段。";
    cols.appendChild(div);
  }
};
const labPrevStartGame=startGame;
startGame=function(sectIdx){
  if(LAB.on){LAB.on=false;LAB.dummy=null;LAB.saved=null;
    LAB.recording=false;LAB.replay=null;
    document.body.classList.remove("lab-on");labShowPanel(false);}
  labPrevStartGame(sectIdx);
};
/* ---------- 驗證掛鉤 ---------- */
window.WUXIA_LAB={
  enter:function(){return labEnter();},
  exit:function(){return labExit();},
  on:function(){return LAB.on;},
  settings:function(){return Object.assign({},LAB.set);},
  set:function(patch){Object.assign(LAB.set,patch||{});
    labRefreshPanel(true);return Object.assign({},LAB.set);},
  preset:function(name){labPreset(name);return Object.assign({},LAB.set);},
  reset:function(){labResetPositions(true);return window.WUXIA_LAB.state();},
  cancel:function(){return labCancelState();},
  log:function(){return LAB.log.map(function(e){
    return{kind:e.kind,cmd:e.cmd,key:e.key,name:e.name,art:e.art,
      cancel:e.cancel,hit:e.hit,whiff:e.whiff,dmg:Math.round(e.dmg),
      hold:e.hold,float:e.float,resDelta:e.resDelta};});},
  stats:function(){return Object.assign({},LAB.stats,
    {combo:G?G.combo:0});},
  dummy:function(){const d=LAB.dummy;return d?{x:d.x,y:d.y,z:d.z,vz:d.vz,
    posture:d.posture,maxPosture:d.maxPosture,exhausted:d.exhausted,
    downT:d.downT,juggleCount:d.juggleCount,
    lastFloat:d.cfLastFloat||null}:null;},
  build:function(){return labCaptureBuild();},
  applyBuild:function(snap){return labApplyBuild(snap);},
  fillSet:function(setId,target){labFillSet(setId,target||6);
    return window.WUXIA_SETS?WUXIA_SETS.counts():null;},
  record:function(){return labStartRecord();},
  stopRecord:function(name){const r=labStopRecord(name);
    return r?{id:r.id,name:r.name,entries:r.entries.length,
      stats:r.stats}:null;},
  routes:function(){return LAB.routes.map(function(r){
    return{id:r.id,name:r.name,entries:r.entries.length,stats:r.stats,
      summary:labBuildSummary(r.build)};});},
  replay:function(id){
    const r=id?LAB.routes.find(function(x){return x.id===id;}):
      LAB.routes[LAB.routes.length-1];
    return r?labReplay(r):false;},
  stopReplay:function(){labStopReplay();return true;},
  code:function(id){
    const r=id?LAB.routes.find(function(x){return x.id===id;}):
      LAB.routes[LAB.routes.length-1];
    return r?labRouteCode(r):null;},
  importCode:function(code){const r=labImportCode(code);
    return r?{id:r.id,name:r.name,entries:r.entries.length}:null;},
  push:function(entry,name){if(LAB.on&&G)labPushEntry(entry,name,
    maCurArt(),false,labResSnapshot());},
  state:function(){
    return G?{on:LAB.on,waveState:G.waveState,
      dummy:window.WUXIA_LAB.dummy(),
      cancel:labCancelState(),log:window.WUXIA_LAB.log(),
      stats:window.WUXIA_LAB.stats(),
      routes:window.WUXIA_LAB.routes(),
      recording:LAB.recording,replaying:!!LAB.replay,
      panelVisible:!!(document.querySelector("#labPanel")&&
        document.querySelector("#labPanel").style.display!=="none"),
      buildSummary:labBuildSummary(labCaptureBuild())}:null;}
};
})();
