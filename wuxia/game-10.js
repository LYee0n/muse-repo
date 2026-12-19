/* ================= 搓招與連技系統 =================
   輸入緩衝（約150ms）＋取消窗口（命中提前、揮空延後）＋方向搓招指令
   ＋跨武器易武連技＋空中浮空連技＋連段評價＋敵人受擊狀態機。
   本層包裹既有招式函式（武器文法不變）：所有按鍵/手機按鈕先進緩衝佇列，
   取消窗開啟時自動接續；命中停頓期間輸入不丟失（緩衝以遊戲時間計）。 */
const COMMAND_MOVES={
dao:{dash:"疾風劈",launch:"撩天刀",anti:"迎鋒斷空",back:"回身血浪",slam:"斷岳墜",low:"掃堂滾刀",airDash:"踏浪追劈",airLaunch:"撩空刀"},
qiang:{dash:"疾風扎槍",launch:"挑山槍",anti:"朝天扎",back:"回馬槍",slam:"墜星扎",low:"掃腿攔槍",airDash:"追魂掠槍",airLaunch:"挑空槍"},
jian:{dash:"疾風刺劍",launch:"白虹挑簾",anti:"截空劍",back:"回風劍",slam:"落英劍墜",low:"掃葉劍",airDash:"御劍掠影",airLaunch:"挑空劍"},
ji:{dash:"疾風啄戟",launch:"挑飛月牙",anti:"啄空戟",back:"鉤拖回身",slam:"劈山墜戟",low:"掃腿鉤鐮",airDash:"掠陣啄戟",airLaunch:"月牙挑空"},
fu:{dash:"疾風劈斧",launch:"撩山斧",anti:"迎空劈斧",back:"回身開山",slam:"盤古墜斧",low:"掃堂劈浪",airDash:"掠空重斧",airLaunch:"撩空斧"},
yue:{dash:"疾風斬鉞",launch:"撩月鉞",anti:"斷空月鉞",back:"回鉞斬喉",slam:"墜月斬",low:"掃腿月鉞",airDash:"飛鉞掠影",airLaunch:"撩空鉞"},
gou:{dash:"疾風勾拿",launch:"倒鉤挑拿",anti:"勾空奪兵",back:"卸腕回鉤",slam:"墜鉤鎖拿",low:"勾腿絆拿",airDash:"飛鉤掠拿",airLaunch:"挑空鉤拿"},
cha:{dash:"疾風扎叉",launch:"挑山飛叉",anti:"朝天叉",back:"回叉挑簾",slam:"墜叉扎地",low:"掃腿三股叉",airDash:"掠空飛叉",airLaunch:"挑空飛叉"},
tang:{dash:"疾風震鏜",launch:"鳳翅挑震",anti:"震空鏜",back:"回鏜震波",slam:"鳳翅墜震",low:"掃腿震鏜",airDash:"掠空鳳翅",airLaunch:"鳳翅挑空"},
gun:{dash:"疾風劈棍",launch:"挑簾棍",anti:"朝天一棍",back:"回馬棍",slam:"泰山墜棍",low:"掃堂棍",airDash:"踏空連棍",airLaunch:"挑空棍"},
shuo:{dash:"疾風衝槊",launch:"挑陣槊",anti:"朝天槊",back:"回身破陣",slam:"墜星重槊",low:"掃腿攔槊",airDash:"衝陣掠槊",airLaunch:"挑空槊"},
bang:{dash:"疾風敲棒",launch:"挑打棒喝",anti:"當頭打空",back:"回身悶棒",slam:"墜棒敲山",low:"絆馬索棒",airDash:"踏空敲棒",airLaunch:"挑空棒"},
bian:{dash:"疾風抽鞭",launch:"靈蛇挑纏",anti:"抽空鞭",back:"回鞭纏身",slam:"墜鞭裂地",low:"纏腿索命",airDash:"掠空蛇鞭",airLaunch:"挑空蛇鞭"},
jian2:{dash:"疾風砸鐧",launch:"撩鐧破甲",anti:"迎空砸鐧",back:"回鐧反砸",slam:"墜鐧震地",low:"掃腿鐵鐧",airDash:"掠空重鐧",airLaunch:"撩空鐧"},
chui:{dash:"疾風掄錘",launch:"掄錘挑山",anti:"迎空砸錘",back:"回身震地錘",slam:"泰山墜錘",low:"掃堂雷錘",airDash:"飛錘掠空",airLaunch:"掄錘挑空"},
zhua:{dash:"疾風擒拿",launch:"擒拿挑摔",anti:"卸空擒拿",back:"退步鎖腕",slam:"墜抓摔投",low:"勾腿擒拿",airDash:"掠空飛抓",airLaunch:"擒拿挑空"},
guai:{dash:"疾風雙拐",launch:"雙拐挑打",anti:"朝天拐",back:"回身雙拐",slam:"墜拐亂打",low:"掃腿拐",airDash:"踏空連拐",airLaunch:"挑空雙拐"},
liuxing:{dash:"疾風甩星",launch:"甩星挑月",anti:"迎空飛星",back:"回星繞身",slam:"墜星砸落",low:"絆腿飛星",airDash:"流星掠空",airLaunch:"挑空飛星"},
};
const COMMAND_DEFS=[
 {id:"dash",keys:"→→ + 輕擊 J",desc:"突進招：向前踏步突進一擊，形態依武器（鉤/抓拉扯、錘/鏜震地、流星環帶、槍槊直線貫穿）"},
 {id:"launch",keys:"↓↑ + 武學 E",desc:"挑飛招：把面前敵人挑上半空（耗內力 8），接跳躍空中連段"},
 {id:"anti",keys:"↑ + 輕擊 J",desc:"對空招：向上挑擊並小跳，對浮空敵人追加挑飛"},
 {id:"back",keys:"← + 重擊 K",desc:"後撤反擊：向後閃步拉開距離，隨即突進反擊一招（削架勢高）"},
 {id:"low",keys:"↓ + 輕擊 J",desc:"下段招：掃堂絆腿，命中使敵人倒地，可接落地追擊（OTG 一次）"},
 {id:"slam",keys:"空中 ↓ + 輕擊 J（或空中 K）",desc:"落下攻擊：急墜砸地，落地衝擊震退周身並開派生窗"},
 {id:"airDash",keys:"空中 →→ + 輕擊 J",desc:"空中突進：凌空前掠一擊並短暫滯空，延續浮空連段"},
 {id:"airLaunch",keys:"空中 ↑ + 輕擊 J",desc:"空中上挑：再把浮空敵人挑高（浮空衰減遞增，不可無限連）"},
 {id:"groundSlam",keys:"↓ + 重擊 K",desc:"震地重擊：原地重擊地面震退周身（重兵範圍更大）"},
];
/* 取消規則（收緊版）：只有卸勢（block）與閃躲（dodge）能柔化取消招式——
   窗口最早、揮空也能取消；進攻取消（輕/重/派生/搓招接續）窗口延後且多需命中，
   揮空幾乎吃滿後搖；易武/寶石插入只許輕擊命中後晚窗取消；武學技/技能/跳躍
   不再取消招式（須收招，或先卸勢/閃躲柔化再施放）。
   柔化取消本身是效果詞條（寶石「柔化取消訣」/裝備詞條「柔化取消」）：
   有詞條＝取消窗更早、無硬直、保留派生窗；無詞條＝卸勢/閃躲仍可取消，
   但取消後硬直 0.42 秒（攻擊鎖定、派生窗縮減）。 */
const COMBO_CANCEL={
 light:["light","heavy","derive","gem","swap","dodge","block"],
 heavy:["derive","dodge","block"],
 martial:["derive","dodge","block"],
 skill:["derive","dodge","block"],
 gem:["derive","dodge","block"],
 command:["derive","light","dodge","block"],
 derive:["light","dodge","block"],
 swap:["light","heavy","martial","derive","dodge","block"],
 dodge:["block"],
 block:["derive","dodge"],
};
const SOFT_CANCEL_RECOVERY=.42; /* 無柔化詞條時卸勢/閃躲取消的硬直代價（秒） */
function softCancelAffix(){ /* 柔化取消詞條（寶石/裝備，聚合於 supportFlags） */
  const f=G&&G.supportFlags;
  return !!f&&((f.softCancel||0)>0||(f.cf&&f.cf.softCancel>0));}
function isSoftCancelKind(kind){return kind==="dodge"||kind==="block";}
function comboRankOf(n){
  if(n>=80)return"天外飛仙";if(n>=50)return"驚鴻掠影";if(n>=35)return"疾風驟雨";
  if(n>=20)return"劍氣縱橫";if(n>=10)return"行雲流水";if(n>=5)return"初露鋒芒";return"";
}
function comboEnsure(){
  if(!G)return null;
  if(!G.comboSys)G.comboSys={act:null,buffer:null,dirs:[],inputs:[],dmg:0,maxCombo:0,
    cancels:0,commands:0,slamFlag:false,cancelFx:false,prevAtkHeld:false,lastLightPress:-9,
    heavyHeld:false,joyDir:{},milestone:0,lastCancelLabel:"",tutorialStep:0};
  return G.comboSys;
}
function comboFlags(){
  const f=(G&&G.supportFlags)||{};
  return{cancelWindow:f.cancelWindow||0,bufferBonus:f.bufferBonus||0,
    juggleBonus:f.juggleBonus||0,swapCdCut:f.swapCdCut||0,
    airCancel:f.airCancel||0,commandDerive:f.commandDerive||0,heavyCancel:f.heavyCancel||0};
}
function comboBufferWindow(){return .15+comboFlags().bufferBonus+(typeof resonanceLv==="function"&&resonanceLv("ying")>0?.05:0);}
function comboPushInput(label,hot){
  const cs=comboEnsure();if(!cs)return;
  cs.inputs.push({label,hot:!!hot,t:G.time});
  if(cs.inputs.length>9)cs.inputs.splice(0,cs.inputs.length-9);
}
function comboRecordDir(tok){
  const cs=comboEnsure();if(!cs||!G||G.dead)return;
  const p=G.player,face=aimSign();
  const label=tok==="F"?(face>0?"→":"←"):tok==="B"?(face>0?"←":"→"):tok==="U"?"↑":"↓";
  const last=cs.dirs[cs.dirs.length-1];
  if(last&&last.tok===tok&&G.time-last.t<.09)return;
  cs.dirs.push({tok,t:G.time,label});
  cs.dirs=cs.dirs.filter(d=>G.time-d.t<.6);
  comboPushInput(label,false);
}
function comboHeldDirs(){
  const held=new Set();if(!G)return held;
  const face=aimSign();
  const left=input.keys["KeyA"]||input.keys["ArrowLeft"]||(input.joyActive&&input.joyX<-.5);
  const right=input.keys["KeyD"]||input.keys["ArrowRight"]||(input.joyActive&&input.joyX>.5);
  if(left)held.add(face>0?"B":"F");
  if(right)held.add(face>0?"F":"B");
  if(input.keys["KeyW"]||input.keys["ArrowUp"]||(input.joyActive&&input.joyY<-.5))held.add("U");
  if(input.keys["KeyS"]||input.keys["ArrowDown"]||(input.joyActive&&input.joyY>.5))held.add("Dn");
  return held;
}
function comboRecentDirs(win){
  const cs=comboEnsure();if(!cs)return[];
  return cs.dirs.filter(d=>G.time-d.t<=(win||.45));
}
function comboDetectCommand(kind){
  const cs=comboEnsure();if(!cs)return null;
  const p=G.player,air=p.z>12,held=comboHeldDirs();
  const recent=comboRecentDirs(.5),toks=recent.map(d=>d.tok);
  const lastTok=toks[toks.length-1],lastT=recent.length?recent[recent.length-1].t:-9;
  const fresh=G.time-lastT<=.30;
  const ff=toks.length>=2&&toks[toks.length-1]==="F"&&toks[toks.length-2]==="F"&&fresh;
  let cmd=null;
  if(kind==="light"){
    if(air&&(held.has("Dn")||(lastTok==="Dn"&&fresh)))cmd="slam";
    else if(air&&ff)cmd="airDash";
    else if(air&&lastTok==="U"&&fresh)cmd="airLaunch";
    else if(!air&&ff)cmd="dash";
    else if(!air&&lastTok==="U"&&fresh)cmd="anti";
    else if(!air&&lastTok==="Dn"&&fresh)cmd="low";
  }else if(kind==="martial"){
    if(toks.length>=2&&toks[toks.length-2]==="Dn"&&toks[toks.length-1]==="U"&&fresh)cmd="launch";
  }else if(kind==="heavy"){
    if(!air&&(held.has("B")||(lastTok==="B"&&fresh)))cmd="back";
    else if(!air&&lastTok==="Dn"&&fresh)cmd="groundSlam";
  }
  if(cmd){cs.dirs=[];} /* 指令成立即消耗方向輸入，避免重複觸發 */
  return cmd;
}
function comboActDuration(kind,arg,cmd){
  const def=curWeapon().def,p=G.player;
  if(kind==="light")return p.z>12?.28:Math.max(.30,swingCd()*1.02);
  if(kind==="heavy")return .48;
  if(kind==="martial")return .62;
  if(kind==="skill"||kind==="gem")return .58;
  if(kind==="command")return cmd==="back"?.58:cmd==="slam"?.30:.52;
  if(kind==="derive")return .50;
  if(kind==="swap")return .30;
  if(kind==="dodge")return .34;
  if(kind==="block")return .34;
  return .3;
}
function comboReadyAt(act,targetKind){
 const soft=isSoftCancelKind(targetKind),affix=softCancelAffix();
 if(act.charging) /* 蓄力只許卸勢/閃躲柔化取消 */
   return soft?act.start+(affix?.08:.16):Infinity;
 if(act.kind==="block"&&targetKind==="derive")return act.start+.12; /* 卸勢成功接感知反制 */
 if(act.kind==="swap")return act.start+(soft?.05:.16);
 if(soft){ /* 柔化取消：最早窗口，揮空也可；詞條再提前 */
   const frac=affix?(act.hit?.16:.30):(act.hit?.30:.46);
   return act.start+Math.max(.05,act.dur*frac);}
 if(targetKind==="gem"||targetKind==="swap") /* 寶石插入/易武：只許命中後晚窗 */
   return act.hit?act.start+act.dur*.68:Infinity;
 const fl=comboFlags();
 let bonus=Math.min(.07,fl.cancelWindow+(typeof resonanceLv==="function"&&resonanceLv("ying")>0?.03:0));
 if(act.air)bonus+=Math.min(.04,fl.airCancel);
 if(act.kind==="heavy")bonus+=Math.min(.04,fl.heavyCancel);
 let frac;
 if(act.hit)frac=targetKind==="derive"?.50:
   (act.kind==="light"&&targetKind==="light")?.66:.58;
 else frac=.97; /* 揮空進攻取消幾乎吃滿後搖 */
 return act.start+Math.max(.07,act.dur*frac-bonus);
}
function comboPrecheck(entry){
  /* 回傳 {ok, wait}：wait=true 表示冷卻/窗口即將就緒、值得緩衝等待 */
  if(!G||G.dead||G.paused||G.player.stagger>0)return{ok:false,wait:false};
  const p=G.player;
  if(entry.kind==="martial"&&G.martialCd>0)return{ok:false,wait:G.martialCd<=.30};
  if(entry.kind==="swap"&&G.swapCd>0)return{ok:false,wait:G.swapCd<=.30};
  if(entry.kind==="skill"&&entry.arg<4){
    const def=curWeapon().def,sk=weaponSkills(def)[entry.arg];
    if(!(sk.kind==="charge"&&G.charge)&&G.cds[entry.arg]>0)return{ok:false,wait:G.cds[entry.arg]<=.30};
  }
  if(entry.kind==="gem"){
    const g=activeMartialGems()[entry.arg];
    if(!g)return{ok:false,wait:false};
    const cd=G.gemCds[g.gem.uid]||0;
    if(cd>0)return{ok:false,wait:cd<=.30};
  }
  if(entry.kind==="derive"){
    const exhausted=G.enemies.some(e=>e.hp>0&&e.exhausted>0&&dist(p,e)<170);
    if(!exhausted&&G.perceptWindow<=0&&G.deriveWindow<=0)
      return{ok:false,wait:!!comboEnsure().act}; /* 連段中先緩衝，命中開窗後接續 */
  }
  if(entry.kind==="command"&&entry.cmd==="launch"&&p.inner<8)return{ok:false,wait:false};
  return{ok:true,wait:false};
}
function comboCanExecute(entry){
  const cs=comboEnsure();if(!cs)return{ok:false};
  const pre=comboPrecheck(entry);
  if(!pre.ok)return{ok:false,wait:pre.wait};
 const act=cs.act;
 if(entry.kind==="derive"&&G.enemies.some(e=>e.hp>0&&e.exhausted>0&&dist(G.player,e)<170))
   return{ok:true,cancel:!!act}; /* 處決不受硬直鎖 */
 if(cs.recoverUntil&&G.time<cs.recoverUntil&&!isSoftCancelKind(entry.kind))
   return{ok:false,wait:true}; /* 無柔化詞條取消後硬直：進攻輸入鎖定 */
  if(!act||(!act.charging&&G.time>=act.start+act.dur))return{ok:true,cancel:false};
  const allowed=COMBO_CANCEL[act.kind]||[];
  if(!allowed.includes(entry.kind))return{ok:false,wait:true};
  if(G.time>=comboReadyAt(act,entry.kind))return{ok:true,cancel:true};
  return{ok:false,wait:true};
}
const _comboOrig={
  light:lightAttack,martial:castMartial,swap:swapWeapon,derive:doDerive,
  dodge:doDodge,jump:doJump,skill:castSkill,gem:castGemSkill,
 heavyStart:startHeavy,heavyRelease:releaseHeavy,block:pressBlock,releaseBlock:releaseBlock,
  hit:hitEnemy,melee:meleeSwing,update:update,updateEnemy:updateEnemy,
  damagePlayer:damagePlayer,skillBar:updateSkillBar,codex:openCodex,
  help:openHelp,build:openBuild,start:startGame,flags:computeSupportFlags,
};
function comboRegisterAct(kind,arg,cmd){
  const cs=comboEnsure(),p=G.player;
  cs.act={kind,arg,cmd:cmd||null,start:G.time,dur:comboActDuration(kind,arg,cmd),
    hit:false,air:p.z>12,wid:curWeapon().def.id,step:p.comboStep};
  return cs.act;
}
function comboCancelVisual(fromKind,toKind){
  const cs=comboEnsure(),p=G.player;
  cs.cancels++;cs.cancelFx=true;cs.lastCancelLabel=fromKind+"→"+toKind;
  ghostAt(p.x-p.faceSign*26,p.y,p.z,p.faceSign,curWeapon().def.id);
  airRing(p.x,p.y,p.z+58,54,"#7fd8b8",.38);
  floater(p.x,p.y-66,toKind==="swap"?"易武連段！":"取消連段","#7fd8b8",13);
  G.comboTimer=Math.max(G.comboTimer,1.6);
}
function comboExec(entry,isCancel){
 const cs=comboEnsure(),p=G.player;
 const fromKind=cs.act?cs.act.kind:null;
 if(isCancel){
   p.atkCd=0;p.blocking=false;
   if(isSoftCancelKind(entry.kind)){
     G.heavyCharge=null;G.charge=null;
     cs.cancels++;cs.lastCancelLabel=fromKind+"→"+entry.kind;
     ghostAt(p.x-p.faceSign*26,p.y,p.z,p.faceSign,curWeapon().def.id);
     if(softCancelAffix()){ /* 柔化取消（詞條）：無硬直、保留派生窗 */
       airRing(p.x,p.y,p.z+58,54,"#7fd8b8",.38);
       floater(p.x,p.y-66,"柔化取消·"+(entry.kind==="block"?"卸勢":"閃躲"),"#7fd8b8",13);
       G.deriveWindow=Math.max(G.deriveWindow,.95);
       G.comboTimer=Math.max(G.comboTimer,1.8);
     }else{ /* 無詞條：硬直代價 */
       cs.recoverUntil=G.time+SOFT_CANCEL_RECOVERY;
       p.atkCd=Math.max(p.atkCd,SOFT_CANCEL_RECOVERY);
       G.deriveWindow=Math.min(G.deriveWindow,.25);
       G.comboTimer=Math.min(G.comboTimer,1.0);
       floater(p.x,p.y-66,"硬直·無柔化詞條","#ff8a70",13);
       if(!cs._softToast){cs._softToast=true;
         toast("卸勢/閃躲可取消招式，但無<b>柔化取消</b>詞條時取消後<b>硬直 "+
           SOFT_CANCEL_RECOVERY+" 秒</b>——鑲寶石「柔化取消訣」或裝備詞條「柔化取消」可免硬直、提前取消窗、保留派生窗。");}
     }
   }else comboCancelVisual(fromKind,entry.kind);
 }
  const act=comboRegisterAct(entry.kind,entry.arg,entry.cmd);
  /* 特效槽位蓋章：覆寫上一招殘留 maCtx，輕重擊永不繼承大場面；
     武學執行器隨後以自身 ctx（資源旗標）覆寫，槽位判定仍正確。 */
  fxStamp({light:"light",heavy:"heavy",martial:"martial",derive:"derive",
    swap:"swap",skill:"martial",gem:"martial",command:"command"}[entry.kind]||null);
  if(!{light:1,heavy:1,martial:1,derive:1,swap:1,skill:1,gem:1,command:1}[entry.kind])
    G.maCtx=null; /* 閃躲/跳躍/卸勢不繼承上一招槽位 */
  let ok=true;
  if(entry.kind==="light"){p.atkCd=Math.min(p.atkCd,0);_comboOrig.light();ok=p.swingT>0||p.atkCd>0;}
  else if(entry.kind==="heavy"){
    _comboOrig.heavyStart();
    if(p.z>12){act.dur=.30;ok=p.fallAtk;}
    else{act.dur=9;act.charging=true;ok=!!G.heavyCharge;
      if(ok&&entry.quick)G.pending.push({t:.10,fn:()=>{if(G.heavyCharge)releaseHeavy();}});}
  }
  else if(entry.kind==="martial"){_comboOrig.martial();ok=G.martialCd>0;}
  else if(entry.kind==="derive"){_comboOrig.derive();ok=true;}
  else if(entry.kind==="swap"){
    const prevDerive=G.deriveWindow,wasAir=p.z>12,prevCombo=G.combo;
    _comboOrig.swap();
    G.deriveWindow=Math.max(G.deriveWindow,prevDerive); /* 派生窗跨武器延續 */
    G.combo=prevCombo;G.comboTimer=Math.max(G.comboTimer,1.8); /* 連段計數跨武器累積 */
    if(wasAir)p.vz=Math.max(p.vz,40); /* 空中易武滯空微調 */
    const cut=comboFlags().swapCdCut;
    if(cut>0)G.swapCd*=Math.max(.25,1-cut);
    const st=styleInfo();
    if(isCancel&&st.active){ /* 同勁路專屬易武派生：切換瞬間追加一擊 */
      const def=curWeapon().def,bd=effBaseDmg();
      floater(p.x,p.y-84,"同勁路易武派生·"+PATHS[st.path].style,"#e8cf96",15);
      G.pending.push({t:.14,fn:()=>{if(G.dead)return;
        meleeSwing({angle:aimAngle(),range:def.range+26,arc:Math.min(360,def.arc+30),
          dmgMult:1.15,postureMult:1.5,flow:6,weaponDef:def,baseDmg:bd,
          tags:["近戰","位移"],fxKind:"swap",fxPower:.6,fxEmpowered:true});}});
    }
    ok=G.swapCd>0;
  }
 else if(entry.kind==="dodge"){cs._inDodge=true;_comboOrig.dodge();cs._inDodge=false;ok=true;}
 else if(entry.kind==="block"){cs._inBlockExec=true;pressBlock();cs._inBlockExec=false;
   G.pending.push({t:.38,fn:()=>{const c2=comboEnsure();
     if(c2&&!c2._blockHeld)releaseBlock();}});ok=true;}
  else if(entry.kind==="jump"){const z0=p.z,j0=p.jumps;_comboOrig.jump();ok=p.vz>0||p.jumps!==j0||p.z!==z0;}
  else if(entry.kind==="skill"){_comboOrig.skill(entry.arg);ok=G.cds[entry.arg]>0||!!G.charge;}
  else if(entry.kind==="gem"){const g0=activeMartialGems()[entry.arg];
    _comboOrig.gem(entry.arg);ok=!!g0&&(G.gemCds[g0.gem.uid]||0)>0;}
  else if(entry.kind==="command"){ok=comboExecCommand(entry.cmd);}
  if(!ok&&cs.act===act)cs.act=null;
  return ok;
}
function comboQueue(kind,arg,label){
  if(!G||G.dead||G.paused||modalOpen)return false;
  const cs=comboEnsure();
  let cmd=null;
  if(kind==="light"||kind==="martial"||kind==="heavy"){
    cmd=comboDetectCommand(kind);
    if(cmd)kind="command";
  }
  const entry={kind,arg:arg||0,cmd,pressedAt:G.time,
    expire:G.time+comboBufferWindow(),quick:false};
 comboPushInput(label||({light:"J",heavy:"K",martial:"E",derive:"F",swap:"R",
   dodge:"閃",block:"卸",jump:"跳",skill:String((arg||0)+1),gem:String((arg||0)+5),
   command:"搓招"}[kind]||kind),kind==="command");
  const can=comboCanExecute(entry);
  if(can.ok){cs.buffer=null;return comboExec(entry,can.cancel);}
  if(can.wait){cs.buffer=entry;return false;}
  /* 無法緩衝（冷卻太久/資源不足）：無招式進行中才直接交給原函式給提示；
     招式進行中不繞過取消表（取消收緊） */
  if((kind==="derive"||kind==="gem"||kind==="skill")&&
     !(cs.act&&G.time<cs.act.start+cs.act.dur))return comboExec(entry,false);
  if(kind==="command"&&cmd==="launch")toast("內力不足——挑飛招需內力 8，命中可回氣。");
  return false;
}
function comboProcessBuffer(){
  const cs=comboEnsure();if(!cs||!G||G.dead||G.paused)return;
  if(cs.act&&cs.act.charging&&!G.heavyCharge)cs.act=null;
  if(cs.act&&!cs.act.charging&&G.time>=cs.act.start+cs.act.dur)cs.act=null;
  if(!cs.buffer)return;
 const eligible=(cs.act&&(COMBO_CANCEL[cs.act.kind]||[]).includes(cs.buffer.kind))||
   (cs.recoverUntil&&G.time<cs.recoverUntil&&!isSoftCancelKind(cs.buffer.kind));
  if(G.time>cs.buffer.expire&&!eligible){cs.buffer=null;return;}
  const can=comboCanExecute(cs.buffer);
  if(can.ok){const e=cs.buffer;cs.buffer=null;comboExec(e,can.cancel);}
  else if(!can.wait&&!cs.act)cs.buffer=null;
}
function comboPressLight(){
  if(!G||G.dead||G.paused||modalOpen)return;
  const cs=comboEnsure();
  if(G.time-cs.lastLightPress<.035)return;
  cs.lastLightPress=G.time;
  comboQueue("light",0,"J");
}
/* ---- 搓招指令執行：名稱與形態依武器文法 ---- */
function comboExecCommand(cmd){
  const cs=comboEnsure(),p=G.player,def=curWeapon().def,mv=movesOf(def);
  const names=COMMAND_MOVES[def.id]||COMMAND_MOVES.jian;
  const name=names[cmd]||mv.dash,sg=aimSign(),a=aimAngle(),bd=effBaseDmg();
  cs.commands++;
  const sp=def.special;
  const heavyForm=["quake","shockwave","armorbreak"].includes(sp);
  const pullForm=["pull","grab","hookdrag","entangle"].includes(sp);
  const spinForm=["orbit","spin3"].includes(sp);
  const lineForm=["pierce","chargebonus"].includes(sp);
  if(cmd==="launch"){
    if(p.inner<8)return false;
    p.inner-=8;flowGain(6);
    updraftFx(p.x+sg*def.range*.7,p.y,weaponVfx(def).c2);
    calliFx(name,PATHS[def.path].color,32);
    if(heavyForm){
      G.shake=Math.max(G.shake,7);
      aoeHit(p.x+sg*60,p.y,150,1.35,{posture:44,knock:180,launch:true});
      groundRing(p.x+sg*60,p.y,164,weaponVfx(def).c2,.6,4.6);
      dustPuff(p.x+sg*60,p.y,14,sg);
    }else{
      meleeSwing({angle:a,range:def.range+38,arc:def.arc+28,dmgMult:1.5,postureMult:1.6,
        flow:6,launch:sp==="launch"?600:545,tags:["近戰","浮空"],fxKind:"launch",fxPower:.65});
    }
    G.deriveWindow=Math.max(G.deriveWindow,1.2);
    floater(p.x,p.y-58,"搓招·"+name+"！挑飛後跳起追擊","#7fd8b8",15);
    return true;
  }
  if(cmd==="dash"||cmd==="airDash"){
    const air=cmd==="airDash";
    const ahead=G.enemies.filter(en=>en.hp>0&&(en.x-p.x)*sg>0&&Math.abs(en.y-p.y)<90)
      .sort((x,y)=>Math.abs(x.x-p.x)-Math.abs(y.x-p.x))[0];
    let dashDist=air?190:215;
    if(ahead)dashDist=clamp(Math.abs(ahead.x-p.x)-def.range*.55,46,dashDist);
    dashBelt(sg*dashDist,0,.22);
    if(air)p.vz=Math.max(p.vz,90);
    speedFx(p.x,p.y,sg,13,weaponVfx(def).c);
    if(pullForm){
      G.enemies.filter(e=>e.hp>0&&dist(p,e)<330).slice(0,3).forEach(e=>{
        tetherFx(e,weaponVfx(def).c2,sp==="entangle"?"coil":"hook");
        e.vx+=signOf(p.x-e.x)*560;e.vy+=(p.y-e.y)*3.8;
        if(sp==="entangle")e.root=Math.max(e.root,1*controlMult());
        else e.stun=Math.max(e.stun,.55*controlMult());});
    }
    meleeSwing({angle:a,range:def.range+(lineForm?76:42),
      arc:spinForm?360:lineForm?48:def.arc+20,dmgMult:1.6,postureMult:1.5,flow:6,
      launch:sp==="launch"?480:0,tags:["近戰","位移"],
      fxKind:air?"air":"dash",fxPower:.55});
    if(heavyForm){groundRing(p.x+sg*70,p.y,118,weaponVfx(def).c2,.55,4);
      dustPuff(p.x+sg*70,p.y,12,sg);G.shake=Math.max(G.shake,5);}
    G.deriveWindow=Math.max(G.deriveWindow,1.05);
    floater(p.x,p.y-58,"搓招·"+name+"！","#a8d8c8",16);
    return true;
  }
  if(cmd==="anti"||cmd==="airLaunch"){
    if(p.z<=12){p.vz=Math.max(p.vz,300);p.jumps=Math.max(p.jumps,1);
      groundRing(p.x,p.y,58,"#a8d8c8",.45,2.6);}
    else p.vz=Math.max(p.vz,120);
    updraftFx(p.x+sg*def.range*.65,p.y,weaponVfx(def).c2);
    meleeSwing({angle:a,range:def.range+34,arc:def.arc+24,dmgMult:1.45,postureMult:1.5,
      flow:6,launch:540,tags:["近戰","浮空"],fxKind:"launch",fxPower:.6});
    floater(p.x,p.y-58,"搓招·"+name+"！","#a8d8c8",16);
    return true;
  }
  if(cmd==="back"){
    const threat=G.enemies.some(e=>e.hp>0&&e.windup>0&&dist(p,e)<240);
    dashBelt(-sg*175,0,.26);
    ghostAt(p.x+sg*60,p.y,p.z,sg,def.id);
    speedFx(p.x,p.y,-sg,10,weaponVfx(def).c2);
    floater(p.x,p.y-58,"搓招·"+name+"（後撤）","#e8cf96",15);
    G.pending.push({t:.20,fn:()=>{if(G.dead)return;
      dashBelt(aimSign()*150,0,.18);
      meleeSwing({angle:aimAngle(),range:def.range+44,arc:lineForm?52:def.arc+22,
        dmgMult:threat?2.3:1.9,postureMult:2.2,flow:7,weaponDef:def,baseDmg:bd,
        critForce:threat,tags:["近戰","位移"],fxKind:"derive",fxPower:.7,fxEmpowered:threat});
      floater(p.x,p.y-58,threat?"看破反擊！":"反擊！","#ffd76a",16);
      G.deriveWindow=Math.max(G.deriveWindow,1.15);}});
    return true;
  }
  if(cmd==="low"){
    meleeSwing({angle:a,range:def.range+30,arc:def.arc+36,dmgMult:1.2,postureMult:1.3,
      knock:120,flow:5,tags:["近戰"],fxKind:"light",fxStep:1,fxPower:.4});
    /* 命中者倒地（hitEnemy 包裹依 act.cmd 標記） */
    dustPuff(p.x+sg*70,p.y,9,sg);
    floater(p.x,p.y-58,"搓招·"+name+"！","#e8cf96",16);
    return true;
  }
  if(cmd==="groundSlam"){
    G.shake=Math.max(G.shake,8);
    spawnSwingFx(def,{kind:"heavy",power:.9,range:def.range+30});
    aoeHit(p.x,p.y,heavyForm?185:145,1.55,{posture:58,knock:360,stun:.55});
    groundRing(p.x,p.y,heavyForm?200:160,weaponVfx(def).c2,.65,5);
    addFx({type:"cracks",x:p.x,y:p.y,r:120,color:"#2b2f2b",max:.8,
      seeds:Array.from({length:8},()=>rand(0,6.28))});
    dustPuff(p.x,p.y,16,sg);leafBlast(p.x,p.y,sg,9);
    G.deriveWindow=Math.max(G.deriveWindow,1.2);
    floater(p.x,p.y-58,"搓招·"+names.slam+"！","#ecd28a",16);
    return true;
  }
  if(cmd==="slam"){
    cs.slamFlag=true;p.fallAtk=true;p.vz=-1080;
    p.faceSign=sg;p.face=sg>0?0:Math.PI;
    speedFx(p.x,p.y,sg,14,"#ecd28a");ghostAt(p.x,p.y,p.z,sg,def.id);
    floater(p.x,p.y-58,"搓招·"+names.slam+"！","#ecd28a",16);
    return true;
  }
  return false;
}
/* ---- 連段結算 ---- */
function comboSettle(reason,nOverride){
  const cs=comboEnsure();if(!cs)return;
  const n=nOverride!=null?nOverride:G.combo;
  if(n>=5){
    const rank=comboRankOf(n);
    floater(G.player.x,G.player.y-84,n+" 連擊 · "+rank+"（傷害 "+Math.round(cs.dmg)+"）",
      n>=20?"#ffd76a":"#7fd8b8",n>=20?21:17);
    if(n>=10){
      flowGain(Math.min(34,8+n*.7));
      gainGemXp(1+Math.floor(n/20));
      G.player.inner=Math.min(maxInner(),G.player.inner+8);
      toast("連段評價 <b>"+rank+"</b>（"+n+" 段）——流派資源與寶石經驗入帳。");
    }
  }
  cs.dmg=0;cs.milestone=0;
}
/* ================= 包裹：招式入口（按鍵與手機按鈕共用緩衝） ================= */
lightAttack=function(){
  /* update() 的按住輪詢：取消窗開啟才自動接下一段輕擊，不灌爆緩衝 */
  if(!G||G.dead||G.paused)return;
  const cs=comboEnsure();
  if(cs.buffer)return; /* 已緩衝的下一招優先於按住連打 */
  const entry={kind:"light",arg:0,cmd:null};
  const can=comboCanExecute(entry);
  if(can.ok)comboExec(entry,can.cancel);
};
castMartial=function(){comboQueue("martial",0,"E");};
swapWeapon=function(){comboQueue("swap",0,"R");};
doDerive=function(){comboQueue("derive",0,"F");};
doDodge=function(){comboQueue("dodge",0,"閃");};
doJump=function(){comboQueue("jump",0,"跳");};
castSkill=function(i){
  if(i===4){ /* 輕功：經閃避取消佇列；doDodge 內部呼叫則直接施展 */
    const cs=comboEnsure();
    if(cs&&cs._inDodge){_comboOrig.skill(4);return;}
    comboQueue("dodge",0,"閃");return;
  }
  const def=G?curWeapon().def:null;
  if(def&&weaponSkills(def)[i]&&weaponSkills(def)[i].kind==="charge"&&G.charge){
    comboRegisterAct("skill",i,null);fxStamp("martial");
    _comboOrig.skill(i);return; /* 蓄力招第二次按下=釋放，不進緩衝 */
  }
  comboQueue("skill",i,String(i+1));
};
castGemSkill=function(slot,powerScale){
  if(powerScale){fxStamp("martial");_comboOrig.gem(slot,powerScale);return;} /* 殘影重演不進緩衝 */
  comboQueue("gem",slot,String(slot+5));
};
startHeavy=function(){
  const cs=comboEnsure();if(cs)cs.heavyHeld=true;
  comboQueue("heavy",0,"K");
};
releaseHeavy=function(){
  const cs=comboEnsure();if(cs)cs.heavyHeld=false;
  if(!G)return;
  if(cs&&cs.buffer&&cs.buffer.kind==="heavy"){cs.buffer.quick=true;return;}
  if(!G.heavyCharge)return;
  const act=comboRegisterAct("heavy",0,null);
  fxStamp("heavy"); /* 重擊釋放蓋章：蓄力招借用 martial 形態也不觸發大場面 */
  _comboOrig.heavyRelease();
  act.hit=!!(cs&&cs._heavyHit);if(cs)cs._heavyHit=false;
};
pressBlock=function(){
 const cs=comboEnsure();if(cs)cs._blockHeld=true;
 comboPushInput("卸",false);
 if(cs&&cs._inBlockExec){_comboOrig.block();return;}
 const act=cs&&cs.act;
 if(act&&G&&G.time<act.start+act.dur&&act.kind!=="block"){
   comboQueue("block",0,"卸");return;} /* 招式中：卸勢柔化取消（經取消表/窗口） */
 _comboOrig.block();
};
releaseBlock=function(){
 const cs=comboEnsure();if(cs)cs._blockHeld=false;
 _comboOrig.releaseBlock();
};
meleeSwing=function(o){
  const cs=comboEnsure();
  if(cs&&cs.cancelFx){o=Object.assign({},o,{fxEmpowered:true});cs.cancelFx=false;}
  if(!o.tags)o=Object.assign({},o,{tags:["近戰"]});
  return _comboOrig.melee(o);
};
/* ================= 包裹：命中（連段計數/取消開窗/敵人受擊狀態機） ================= */
hitEnemy=function(e,dmg,opts){
  opts=Object.assign({},opts||{});
  if(!G||e.hp<=0)return 0;
  const cs=comboEnsure(),p=G.player,fl=comboFlags();
  /* 起身無敵（氣竭處決除外） */
  if(e.getupT>0&&e.exhausted<=0)return 0;
  /* 倒地追擊 OTG：只許一次，之後揮空至起身 */
  let otg=false;
  if(e.downT>0&&e.exhausted<=0){
    if(e.otgUsed)return 0;
    otg=true;e.otgUsed=true;e.downT=0;e.juggleCount=1;
    opts.launch=Math.max(opts.launch||0,430*(e.elite?.7:1));
    floater(e.x,e.y-58,"落地追擊 OTG！","#ffd76a",16);
  }
  /* 霸體與浮空抗性：Boss 不可挑飛（氣竭除外），精英挑飛衰減 */
  if(opts.launch){
    if(e.boss&&e.exhausted<=0){
      opts.launch=0;opts.posture=(opts.posture||0)+26;
      if(Math.random()<.5)floater(e.x,e.y-62,"霸體","#e0654a",14);
    }else if(e.elite)opts.launch*=.68;
  }
  /* 浮空計數與遞減：段數越多挑得越低，超過上限不再浮空 */
  const airborne=e.z>14;
  if(airborne&&(opts.juggle||opts.launch)){
    e.juggleCount=(e.juggleCount||0)+1;
    const limit=(e.boss?3:e.elite?5:8)+fl.juggleBonus;
    if(e.juggleCount>limit){
      opts.juggle=0;opts.launch=0;
      floater(e.x,e.y-62,"浮空衰減","#c9b18c",13);
    }else{
      const decay=e.boss?64:e.elite?44:28;
      opts.juggle=Math.max(130,365-e.juggleCount*decay+fl.juggleBonus*22);
    }
    if(e.juggleCount>4)dmg*=Math.max(.55,1-(e.juggleCount-4)*.07);
  }
  const comboBefore=G.combo;
  const dealt=_comboOrig.hit(e,dmg,opts);
  if(dealt>0){
    cs.dmg+=dealt;
    cs.maxCombo=Math.max(cs.maxCombo,G.combo);
    G.comboTimer=2.6;
    if(G.combo>=10&&Math.floor(G.combo/10)>cs.milestone){
      cs.milestone=Math.floor(G.combo/10);
      flowGain(10);G.player.inner=Math.min(maxInner(),G.player.inner+6);
      floater(p.x,p.y-92,G.combo+" 連擊 · "+comboRankOf(G.combo),"#ffd76a",19);
    }
    /* 命中確認：取消窗提前開啟；輕擊命中也開派生窗 */
    const act=cs.act;
    if(act&&G.time-act.start<Math.max(act.dur,.7)&&!opts.noHitstop){
      if(!act.hit&&act.kind==="heavy")cs._heavyHit=true;
      act.hit=true;
      if(["light","command","skill","gem"].includes(act.kind))
        G.deriveWindow=Math.max(G.deriveWindow,1.05);
      if(act.kind==="command"&&fl.commandDerive>0&&!act._cmdDerive){
        act._cmdDerive=true;
        const def=curWeapon().def,bd=effBaseDmg();
        G.pending.push({t:.22,fn:()=>{if(!G.dead)meleeSwing({angle:aimAngle(),
          range:def.range+22,arc:def.arc+18,dmgMult:.65,flow:3,weaponDef:def,baseDmg:bd,
          tags:["近戰","位移"],fxKind:"derive",fxStep:2,fxPower:.4});
          floater(p.x,p.y-60,"殘影訣·搓招派生追加","#c8bcf2",13);}});
      }
      if(act.air&&p.z>12)p.vz=Math.max(p.vz,-40); /* 空中招式滯空微調 */
      if(act.cmd==="low"&&!e.boss){
        if(e.z<=14&&e.exhausted<=0){
          e.downT=e.elite?.65:.95;e.otgUsed=false;
          e.stun=Math.max(e.stun,e.downT);e.windup=0;e.windColor=null;
          floater(e.x,e.y-50,"倒地！","#e8cf96",15);dustPuff(e.x,e.y,9,1);
        }else e.knockdownFlag=true;
      }
    }
    /* 硬直與打斷前搖（精英/Boss 霸體抗性） */
    if(e.hp>0&&!opts.noHitstop){
      const kind=act?act.kind:"light";
      const baseStun=kind==="heavy"||kind==="command"?.42:kind==="martial"||kind==="derive"?.38:.27;
      if(e.boss){
        if(kind==="heavy"||kind==="derive")e.stun=Math.max(e.stun,.16);
      }else if(e.elite){
        e.stun=Math.max(e.stun,baseStun*.55);
        if(e.windup>0&&["heavy","command","derive","martial"].includes(kind)){
          e.windup=0;e.windColor=null;floater(e.x,e.y-62,"打斷！","#7fd8b8",15);
        }
      }else{
        e.stun=Math.max(e.stun,baseStun);
        if(e.windup>0){e.windup=0;e.windColor=null;
          floater(e.x,e.y-62,"打斷！","#7fd8b8",14);}
      }
      if(e.z>14)e.stun=Math.max(e.stun,.5); /* 浮空硬直 */
    }
  }
  return dealt;
};
damagePlayer=function(amount,opts){
  const res=_comboOrig.damagePlayer(amount,opts);
  if(G&&res==="hit"){
    const cs=comboEnsure();
    if(G.combo>=5)floater(G.player.x,G.player.y-80,"連段中斷","#ff8a70",16);
    comboSettle("hurt");
    G.combo=0;G.comboTimer=0;
    if(cs){cs.act=null;cs.buffer=null;cs.slamFlag=false;}
  }
  return res;
};
/* ================= 包裹：敵人狀態機（浮空重力縮放/倒地/起身無敵） ================= */
updateEnemy=function(e,dt){
  const prevZ=e.z||0,prevVz=e.vz||0;
  if(e.getupT>0)e.getupT-=dt;
  if(e.downT>0){
    e.windup=0;e.windColor=null;
    e.downT-=dt;
    e.stun=Math.max(e.stun,.12);
    if(e.downT<=0&&e.hp>0&&e.exhausted<=0){
      e.getupT=.6;e.juggleCount=0;e.otgUsed=false;e.knockdownFlag=false;
      floater(e.x,e.y-54,"起身","#c9b18c",13);
      airRing(e.x,e.y,44,"#c9b18c",.4);
    }
  }
  /* 浮空重力縮放：浮空段數越多重力越大（精英/Boss 更快），防無限連 */
  if(e.z>0||e.vz>0){
    const cnt=e.juggleCount||0;
    const gravScale=clamp(.55+cnt*(e.boss?.34:e.elite?.22:.12),.55,1.7);
    e.vz+=1520*(1-gravScale)*dt;
  }
  _comboOrig.updateEnemy(e,dt);
  /* 落地判定：高浮空/下段命中 → 倒地（可 OTG 一次） */
  if(prevZ>0&&(e.z||0)<=0&&e.hp>0&&e.exhausted<=0){
    const hardFall=prevVz<-760;
    if(e.knockdownFlag||(e.juggleCount||0)>=3||hardFall){
      e.downT=e.boss?.35:e.elite?.65:.95;
      e.otgUsed=false;e.knockdownFlag=false;
      e.stun=Math.max(e.stun,e.downT);
      floater(e.x,e.y-50,"倒地！","#e8cf96",15);
      dustPuff(e.x,e.y,10,1);
    }else{
      e.juggleCount=0;
    }
  }
  if(e.z<=0&&(e.juggleCount||0)>0&&e.downT<=0&&e.exhausted<=0&&prevZ<=0)
    e.juggleCount=0;
};
/* ================= 包裹：主更新（緩衝處理/搖桿方向/落地砸擊/連段結算） ================= */
update=function(dt){
  const cs=comboEnsure();
  const p=G.player;
  const prevCombo=G.combo,prevTimer=G.comboTimer;
  const prevZ=p.z,prevFall=p.fallAtk,wasSlam=cs?cs.slamFlag:false;
  /* 搖桿方向邊緣觸發（手機搓招） */
  if(cs){
    const joyDirs={F:false,B:false,U:false,Dn:false};
    if(input.joyActive){
      const face=aimSign();
      if(input.joyX>.55)joyDirs[face>0?"F":"B"]=true;
      if(input.joyX<-.55)joyDirs[face>0?"B":"F"]=true;
      if(input.joyY<-.55)joyDirs.U=true;
      if(input.joyY>.55)joyDirs.Dn=true;
    }
    Object.keys(joyDirs).forEach(k=>{
      if(joyDirs[k]&&!cs.joyDir[k])comboRecordDir(k);
      cs.joyDir[k]=joyDirs[k];
    });
    /* 輕擊按壓邊緣（鍵盤/滑鼠/手機按鈕的 atkHeld 上升沿） */
    if(input.atkHeld&&!cs.prevAtkHeld)comboPressLight();
    cs.prevAtkHeld=input.atkHeld;
    comboProcessBuffer();
  }
  _comboOrig.update(dt);
  if(!G)return;
  const cs2=comboEnsure();
  /* 落下攻擊落地追加衝擊（搓招 slam 強化） */
  if(wasSlam&&prevZ>0&&p.z<=0){
    cs2.slamFlag=false;
    const def=curWeapon().def;
    aoeHit(p.x,p.y,150,1.25,{knock:380,posture:52,stun:.5,groundOnly:true});
    groundRing(p.x,p.y,168,weaponVfx(def).c2,.65,5.4);
    addFx({type:"cracks",x:p.x,y:p.y,r:122,color:"#2b2f2b",max:.85,
      seeds:Array.from({length:9},()=>rand(0,6.28))});
    G.shake=Math.max(G.shake,8);G.hitstop=Math.max(G.hitstop,.05);
    G.deriveWindow=Math.max(G.deriveWindow,1.25);
    floater(p.x,p.y-56,(COMMAND_MOVES[def.id]||{}).slam+" · 落地衝擊","#ecd28a",16);
  }
  if(prevFall&&p.z<=0&&cs2.act&&cs2.act.kind==="command")cs2.act=null;
  /* 連段計時到期結算 */
  if(prevCombo>0&&prevTimer>0&&G.combo===0)comboSettle("timeout",prevCombo);
  comboProcessBuffer();
  comboUpdateInputHud();
};
function comboUpdateInputHud(){
  const hud=$("#inputHud");if(!hud||!G)return;
  const cs=comboEnsure();
  const recent=cs.inputs.filter(i=>G.time-i.t<1.6);
  const act=cs.act;
  const cancelOpen=act&&!act.charging&&G.time<act.start+act.dur&&
    (COMBO_CANCEL[act.kind]||[]).some(k=>G.time>=comboReadyAt(act,k));
  if(!recent.length&&!act){hud.style.display="none";return;}
  hud.style.display="block";
  const seq=recent.map(i=>i.hot?"<b>"+i.label+"</b>":i.label).join(" ");
  const seqEl=$("#inputSeq");
  if(seqEl.innerHTML!==seq)seqEl.innerHTML=seq||"&nbsp;";
  const hint=$("#cancelHint");
  let txt="";
  if(cs.buffer)txt="已緩衝："+({light:"輕擊",heavy:"重擊",martial:"武學技",derive:"派生",
    swap:"易武",dodge:"閃躲",block:"卸勢",jump:"跳躍",skill:"招式",gem:"寶石秘技",command:"搓招"}[cs.buffer.kind]||cs.buffer.kind)+"（取消窗開啟自動接續）";
  else if(act&&act.charging)txt="重擊蓄力中——放開 K 釋放；只有卸勢/閃躲可柔化取消蓄力"+(softCancelAffix()?"（柔化詞條：免硬直）":"（無柔化詞條：取消後硬直）");
  else if(cancelOpen)txt="取消窗開啟！"+(act.hit?"（命中）":"（揮空延後）")+"可接 "+
    (COMBO_CANCEL[act.kind]||[]).map(k=>({light:"輕",heavy:"重",derive:"派生",swap:"易武",block:"卸勢",
      dodge:"閃躲",block:"卸勢",jump:"跳",martial:"武學",command:"搓招",skill:"武學",gem:"秘技"}[k]||k)).join("/");
  else if(act)txt=act.hit?"命中！取消窗即將開啟":"揮空——取消窗延後，命中才能快速連段";
  if(hint.textContent!==txt)hint.textContent=txt;
  hint.classList.toggle("open",!!cancelOpen);
  /* 取消窗開啟時對應按鈕亮起 */
  const glow={heavyBtn:"heavy",deriveBtn:"derive",swapBtn:"swap",dodgeBtn:"dodge",
    martialBtn:"martial",atkBtn:"light",jumpBtn:"jump"};
  Object.keys(glow).forEach(id=>{
    const el=document.getElementById(id);if(!el)return;
    const on=act&&!act.charging&&(COMBO_CANCEL[act.kind]||[]).includes(glow[id])&&
      G.time>=comboReadyAt(act,glow[id])&&G.time<act.start+act.dur;
    el.classList.toggle("cancel-ready",!!on);
  });
}
updateSkillBar=function(){
  _comboOrig.skillBar();
  if(!G)return;
  const cs=comboEnsure(),combo=$("#comboHud");
  if(G.combo>=3){
    combo.style.display="block";
    $("#comboNum").textContent=G.combo;
    $("#comboRank").textContent=comboRankOf(G.combo);
    $("#comboDmg").textContent="累計傷害 "+Math.round(cs.dmg)+(cs.maxCombo>G.combo?" · 最高 "+cs.maxCombo+" 段":"");
    $("#comboTimerFill").style.width=clamp(G.comboTimer/2.6*100,0,100)+"%";
  }else combo.style.display="none";
};
/* ================= 寶石連技效果 ================= */
computeSupportFlags=function(){
  const flags=_comboOrig.flags();
  flags.cancelWindow=0;flags.bufferBonus=0;flags.juggleBonus=0;flags.swapCdCut=0;
  flags.airCancel=0;flags.commandDerive=0;flags.heavyCancel=0;
  if(!G)return flags;
  const inst=curInst();if(!inst)return flags;
  inst.sockets.forEach(s=>{
    if(!s.gem||s.gem.kind!=="support")return;
    const scale=gemScale(inst,s,s.gem)*(1+(effGemLevel(inst,s.gem)-1)*.15);
    switch(s.gem.defId){
      case "paisheng":flags.cancelWindow+=.06*scale;break;
      case "lianhuan":flags.bufferBonus+=.07*scale;flags.juggleBonus+=1;break;
      case "yiwu":flags.swapCdCut+=.35*scale;break;
      case "qinggong":flags.airCancel+=.05*scale;break;
      case "canying":flags.commandDerive+=1;break;
      case "jixu":flags.heavyCancel+=.05*scale;break;
      case "guiying":flags.swapCdCut+=.2*scale;break;
    }
  });
  return flags;
};
/* 輔助寶石說明補上連技效果（tooltip/寶石袋顯示） */
(function(){
  const extra={paisheng:"；連技：取消窗提前開啟",lianhuan:"；連技：輸入緩衝窗延長、浮空段數 +1",
    yiwu:"；連技：易武冷卻 -35%",qinggong:"；連技：空中取消窗提前開啟",
    canying:"；連技：搓招命中追加殘影派生",jixu:"；連技：重擊取消窗提前開啟",
    guiying:"；連技：易武冷卻 -20%"};
  SUPPORT_GEMS.forEach(d=>{if(extra[d.id]&&!d.desc.includes("連技"))d.desc+=extra[d.id];});
})();
/* ================= 招式面板：連段路線圖＋搓招表 ================= */
function comboCommandCards(def){
  const names=COMMAND_MOVES[def.id];
  return COMMAND_DEFS.map(c=>`<div class="cmd-card"><span class="keys">${c.keys}</span><br>
    <b>${def.name} · ${names[c.id==="groundSlam"?"slam":c.id]}</b><br>${c.desc}</div>`).join("");
}
function comboRouteHtml(def){
  const mv=movesOf(def),names=COMMAND_MOVES[def.id];
  const other=otherInst()?WBY[otherInst().wid]:null;
  const st=styleInfo();
  return `<div class="route-flow">
    <span class="node">輕擊 ${mv.light[0]}</span><span class="arr">→</span>
    <span class="node">${mv.light[1]}</span><span class="arr">→</span>
    <span class="node hot">${mv.light[2]}（挑飛）</span><span class="arr">分支</span>
    <span class="node">K ${mv.heavy}</span>
    <span class="node">再按同鍵 ${deriveName(def)}</span>
    <span class="node">R 易武${other?"·"+other.name:""}${st.active?"（同勁路專屬派生）":""}</span>
    <span class="node">Shift 閃避/輕功</span>
    <span class="node">空白 跳躍取消</span></div>
  <div class="route-flow">
    <span class="node hot">↓↑+E ${names.launch}</span><span class="arr">→</span>
    <span class="node">跳躍</span><span class="arr">→</span>
    <span class="node">空中輕擊 ×N</span><span class="arr">→</span>
    <span class="node">空中 E ${def.martial}</span>
    <span class="node">空中 R 易武</span>
    <span class="node">空中 →→+J ${names.airDash}</span>
    <span class="node">空中 ↑+J ${names.airLaunch}</span><span class="arr">→</span>
    <span class="node hot">空中 ↓+J ${names.slam}</span><span class="arr">→</span>
    <span class="node">倒地 OTG 追擊一次</span></div>
  <p style="font-size:13.5px;line-height:1.85;color:var(--ink2);margin:6px 0">
    <b>輸入緩衝</b>：招式收招前約 150ms 內輸入下一招會排隊，取消窗開啟自動接續；命中停頓期間輸入不丟失，手機按鈕相同。
    <b>取消窗口（收緊）</b>：只有卸勢/閃躲能柔化取消招式（窗口最早、揮空也可；無柔化詞條取消後硬直 0.42 秒，寶石「柔化取消訣」/裝備詞條「柔化取消」免硬直、提前窗口、保留派生窗）。進攻取消多需命中且窗口延後，揮空幾乎吃滿後搖；易武/寶石插入只許輕擊命中後晚窗；武學技/技能/跳躍不取消招式，須收招或先卸勢/閃躲柔化。
    <b>跨武器</b>：易武只許輕擊命中後晚窗取消接續，派生窗與連段計數跨武器延續；同勁路雙武學有專屬易武派生追加一擊。
    <b>浮空衰減</b>：浮空段數越多敵人重力越大、挑得越低，精英/Boss 衰減更快且有霸體，不可無限連鎖。
    <b>連段獎勵</b>：10 段起評價「行雲流水」，結算流派資源、內力與寶石經驗；受擊會中斷連段。</p>`;
}
function openMoveList(){
  if(!G){openCodex();return;}
  G.paused=true;
  const def=curWeapon().def,other=otherInst()?WBY[otherInst().wid]:null;
  openModal(modalHead("招式 · 搓招與連技",
    "當前武器「"+def.name+"」連段路線圖與搓招表——方向以面對方向為準（→=朝敵人），方向輸入窗約 250ms，判定寬容")+
  `<div class="build-sec"><h4>連段路線圖 · ${def.name}（${PATHS[def.path].name}勁路）</h4>
    ${comboRouteHtml(def)}</div>
   <div class="build-sec"><h4>搓招表 · ${def.name}</h4>
    <div class="cmd-table">${comboCommandCards(def)}</div></div>
   ${other?`<div class="build-sec"><h4>副武器搓招表 · ${other.name}（易武 R 後使用）</h4>
    <div class="cmd-table">${comboCommandCards(other)}</div></div>`:""}
   <div class="build-sec"><h4>寶石連技效果</h4>
    <p style="font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0">
    派生訣：取消窗提前 · 連環訣：緩衝窗延長＋浮空段數 +1 · 易武訣：易武冷卻 -35% ·
    輕功訣：空中取消窗提前 · 殘影訣：搓招命中追加殘影派生 · 疾蓄訣：重擊取消窗提前 ·
    影意共鳴：緩衝與取消窗再放寬。鑲在當前武器即生效，寶石袋 tooltip 有標示。</p></div>`);
}
const _moveBtn=$("#moveBtn");
if(_moveBtn)_moveBtn.addEventListener("pointerdown",e=>{e.preventDefault();openMoveList();});
openCodex=function(highlight){
  _comboOrig.codex(highlight);
  document.querySelectorAll(".codex-card").forEach((card,i)=>{
    const w=WEAPONS[i];if(!w)return;
    const _art=(typeof maArtForWeaponDef==="function")?maArtForWeaponDef(w):null;
    const names=_art?Object.fromEntries(_art.moves.commands.map(c=>[c.id,c.name])):COMMAND_MOVES[w.id];
    const div=document.createElement("div");
    div.className="spec-line";
    div.innerHTML="<b>搓招"+(_art?"（"+_art.name+"）":"")+"</b> →→+J "+names.dash+" · ↓↑+E "+names.launch+
      " · ↑+J "+names.anti+" · ←+K "+names.back+" · ↓+J "+names.low+
      " · 空中↓+J "+names.slam+" · 空中→→+J "+names.airDash;
    card.appendChild(div);
  });
};
openHelp=function(){
  _comboOrig.help();
  const cols=document.querySelector(".help-cols");
  if(cols){
    const div=document.createElement("div");
    div.innerHTML="<b>搓招與連技</b><br>招式命中後收招可取消接下一招，提前輸入會以約 150ms 緩衝排隊自動接續（手機按鈕相同）。"+
      "只有卸勢/閃躲能柔化取消招式（無柔化詞條取消後硬直 0.42 秒）；進攻取消多需命中、窗口延後，揮空幾乎吃滿後搖；易武/寶石插入只許輕擊命中後晚窗。"+
      "搓招（方向以面對方向為準）：→→+J 突進、↓↑+E 挑飛、↑+J 對空、←+K 後撤反擊、↓+J 下段掃堂、↓+K 震地；"+
      "空中 ↓+J 落下攻擊、→→+J 空中突進、↑+J 空中上挑。每把武器搓招名稱與形態依其文法，側欄「招」可看路線圖與搓招表。"+
      "連段中易武接副武器招式，派生窗與連擊數跨武器延續；同勁路有專屬易武派生。"+
      "挑飛後空中輕擊/武學/易武/搓招可接續，浮空衰減防無限連；敵人倒地可 OTG 追擊一次，起身短暫無敵，精英/Boss 有霸體。";
    cols.appendChild(div);
  }
};
openBuild=function(){
  _comboOrig.build();
  if(!G)return;
  const box=$("#modalBox");
  if(box&&!box.querySelector(".combo-build-sec")){
    const def=curWeapon().def;
    const sec=document.createElement("div");
    sec.className="build-sec combo-build-sec";
    sec.innerHTML="<h4>連段路線圖 · "+(typeof maCurArt==="function"&&maCurArt()?maCurArt().name:def.name)+"</h4>"+comboRouteHtml(def)+
      '<div class="shop-row"><button class="small-btn red" id="toMovesBtn">搓招表（當前＋副武器）</button></div>';
    box.appendChild(sec);
    const b=$("#toMovesBtn");if(b)b.onclick=openMoveList;
  }
};
/* ================= 開局教學提示 ================= */
startGame=function(sectIdx){
  _comboOrig.start(sectIdx);
  comboEnsure();
  if(G){G.comboSys=null;comboEnsure();refreshGemState();}
  setTimeout(()=>{if(G&&!G.dead)toast(
    "連技入門：輕擊<b>命中</b>後按 <b>K</b> 重擊或 <b>F</b> 派生接續（進攻取消需命中、窗口延後）；想中途改招只有卸勢/閃躲柔化取消，無柔化詞條會硬直 0.42 秒。提前按會緩衝排隊。");},9000);
  setTimeout(()=>{if(G&&!G.dead)toast(
    "搓招：<b>→→+J</b> 突進、<b>↓↑+E</b> 挑飛後跳起空中連擊、<b>←+K</b> 後撤反擊；連段中按 <b>R</b> 易武接副武器。側欄「招」有完整路線圖。");},15000);
};
/* ================= 方向與按壓輸入監聽 ================= */
addEventListener("keydown",e=>{
  if(e.repeat||!G||!document.body.classList.contains("playing")||modalOpen)return;
  const face=aimSign();
  if(e.code==="KeyA"||e.code==="ArrowLeft")comboRecordDir(face>0?"B":"F");
  else if(e.code==="KeyD"||e.code==="ArrowRight")comboRecordDir(face>0?"F":"B");
  else if(e.code==="KeyW"||e.code==="ArrowUp")comboRecordDir("U");
  else if(e.code==="KeyS"||e.code==="ArrowDown")comboRecordDir("Dn");
  else if(e.code==="KeyJ")comboPressLight();
});
document.addEventListener("pointerdown",e=>{
  if(!G||!document.body.classList.contains("playing")||modalOpen)return;
  const t=e.target;
  if(t&&t.closest&&t.closest("#atkBtn"))comboPressLight();
  else if(t===cv&&e.pointerType==="mouse"&&e.button===0)comboPressLight();
},true);
/* 驗證掛鉤（供自動化實測讀取連技狀態） */
window.WUXIA_COMBO={commands:COMMAND_MOVES,defs:COMMAND_DEFS,cancel:COMBO_CANCEL,
  rank:comboRankOf,queue:comboQueue,pressLight:comboPressLight,recordDir:comboRecordDir,
  state:function(){return G?G.comboSys:null;},openMoves:openMoveList};
