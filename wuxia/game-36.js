
/* ================= 派生鏈重構（燕雲概念：派生＝招式的延續） =================
   舊制：獨立派生招掛 F 鍵，武學技/重擊/易武等開窗後總接同一招。
   新制：每招自身派生鏈——施展招式後有限時間內「同鍵再按」觸發該招的
   延續招（輕擊連段本就是此概念：段段同鍵延續，末段再按出收尾派生）。
   例：無名劍式特殊技「退亦有方」第一次按向後空翻斬劍氣，2.2 秒內
   再按 ←+K 向前跳斬；飛劍式後再按 E 出連環斬。
   F 鍵取消獨立派生，只保留處決與感知反制；招式列原派生格改為
   「派生鏈提示格」（顯示當前待觸發的同鍵與延續招名，不可代替同鍵）。
   雙槍雙派生保留為副武學派生鏈（G＝另一套武學的延續招，仍屬該招）。
   逐套檢視（23 武學＋傘基礎＋太極，對照 YANYUN_MARTIAL_ARCHIVE
   派生五型與 MARTIAL_AUDIT）：原生再按型（退亦有方/閃回水影/收傘/
   換位/破妄橫斬/踢倒/鷹隼穿梭/連環腿）保留原二段實作並改同鍵觸發
   且窗口內免特殊冷卻；感應型（雙槍三連刺/橫掃、震盾、雪落、單鞭…）
   內容不變，觸發鍵改為開窗招式本身；其餘每招補自身延續招。
   檢視表見招式面板「派生鏈檢視表」與 WUXIA_CHAIN.audit()。 */
(function(){
"use strict";
var SLOT_KEY={light:"J",heavy:"K",martial:"E",special:"←+K"};
var SLOT_LABEL={light:"輕擊",heavy:"重擊",martial:"武學技",special:"特殊技"};
var SLOT_WIN={light:1.15,heavy:1.5,martial:1.8,special:2.2};
/* 逐套派生鏈表：[延續招名, 形態]；形態 native=原二段實作，
   derive=原感應派生內容，餘為本層延續招形態。武學技欄多為原派生
   內容歸位至開窗招；原派生屬特殊/重擊/輕擊開窗者歸位至該欄，
   武學技另立自身延續招（見檢視表備註）。 */
var CHAINS={
 wumingJian:{light:["青鋒追斬","dash"],heavy:["裂帛回斬","sweep"],martial:["連環斬","derive"],special:["突進跳斬","native"]},
 jiuhengJian:{light:["衡徑追刺","bleed"],heavy:["裂傷回斬","bleed"],martial:["四段連斬","derive"],special:["血爆追斬","bleed"]},
 wumingQiang:{light:["回馬追扎","dash"],heavy:["回馬回槍","sweep"],martial:["派生連刺","derive"],special:["無雙追掃","sweep"]},
 jingshenQiang:{light:["驚神追劈","sweep"],heavy:["崩槍追砸","quake"],martial:["舞槍收勢掃","sweep"],special:["追加掃擊","derive"]},
 fengleiQiang:{light:["風雷追扎","dash"],heavy:["風雷追砸","quake"],martial:["派生連刺","derive"],special:["摧鼓追砸","quake"]},
 xuanfengQiang:{light:["懸鋒追扎","dash"],heavy:["三連刺","derive"],martial:["三連刺","derive"],special:["三連刺","derive"]},
 quyeQiang:{light:["取月追扎","dash"],heavy:["橫掃派生","derive"],martial:["立架反擊","derive"],special:["橫掃派生","derive"]},
 zhibiShan:{light:["風刃連射","dash"],heavy:["突進追斬","dash"],martial:["乘風追擊","derive"],special:["閃回水影","native"]},
 yaodianShan:{light:["露水追擊","dash"],heavy:["聚露回湧","heal"],martial:["感知大治療","derive"],special:["護盾擴散","heal"]},
 caoyeShan:{light:["風刃追擊","dash"],heavy:["旋風追掃","sweep"],martial:["二段風場","derive"],special:["流風追刃","dash"]},
 sanJichu:{light:["袖劍追刺","dash"],heavy:["傘面追掃","sweep"],martial:["傘旋掃","derive"],special:["飛花追刺","dash"]},
 chunseSan:{light:["袖劍追花","dash"],heavy:["旋傘回風","sweep"],martial:["袖劍連刺","derive"],special:["收傘","native"]},
 yinhunSan:{light:["追加袖劍","derive"],heavy:["推傘追掃","sweep"],martial:["增傷追擊","dash"],special:["收傘回湧","heal"]},
 youchunSan:{light:["迴旋傘追擊","sweep"],heavy:["擲傘追掃","sweep"],martial:["葬花追擊","sweep"],special:["換位旋傘掃","native"]},
 sangouDao:{light:["斷罪追斬","derive"],heavy:["天怒追斬","crit"],martial:["斷罪追斬","derive"],special:["破妄橫斬","native"]},
 duanshuiDao:{light:["抽刀斷水","crit"],heavy:["傾杯逐浪","sweep"],martial:["空中擊落","quake"],special:["狂飲追斬","crit"]},
 youchenBiao:{light:["鼠鼠追擊","dash"],heavy:["重甩追踢","quake"],martial:["連續踢倒","derive"],special:["鼠鼠集火","dash"]},
 xingyunBiao:{light:["失魂追甩","sweep"],heavy:["回魂連段","derive"],martial:["回魂追段","dash"],special:["屏息追擊","crit"]},
 suotianBiao:{light:["繩鏢追甩","sweep"],heavy:["重甩追擊","quake"],martial:["斷招追踢","quake"],special:["派生橫掃","derive"]},
 chuixiangQuan:{light:["鷹隼追拳","dash"],heavy:["蓄力追拳","quake"],martial:["鷹隼穿梭","derive"],special:["第五段·鷹隼拳","dash"]},
 xuanshenQuan:{light:["鷹隼追擊","dash"],heavy:["衝拳銜接","dash"],martial:["連環腿","derive"],special:["地趟掃腿","sweep"]},
 jiehuDao:{light:["嗟夫追掃","sweep"],heavy:["震盾派生","derive"],martial:["摧鼓反震","quake"],special:["震盾派生","derive"]},
 pozhenDao:{light:["熱血追劈","crit"],heavy:["躍砸追劈","quake"],martial:["破陣追劈","derive"],special:["鐵衣幻影","dash"]},
 zhanxueDao:{light:["懼刃追斬","crit"],heavy:["雪落追斬","derive"],martial:["雪落追斬","derive"],special:["熱血追刺","crit"]},
 taijiQuan:{light:["單鞭","derive"],heavy:["單鞭重推","sweep"],martial:["單鞭","derive"],special:["借力單鞭","derive"]}
};
var NATIVE_SPECIAL={wumingJian:1,zhibiShan:1,chunseSan:1,youchunSan:1,sangouDao:1};
var NATIVE_MARTIAL={};
function chainDef(art,slot){
  if(!art)return null;
  var t=CHAINS[art.id];
  if(t&&t[slot])return{name:t[slot][0],fx:t[slot][1]};
  var mv=(typeof WEAPON_MOVES!=="undefined"&&WEAPON_MOVES[art.weaponType])||null;
  var dn=(art.moves.derivative[0]||{}).name||(mv&&mv.derive)||"追擊";
  if(slot==="martial")return{name:dn,fx:"derive"};
  if(slot==="heavy")return{name:(mv&&mv.derive)||dn,fx:"sweep"};
  if(slot==="light")return{name:((art.moves.light[0]||{}).name||"輕擊").slice(0,2)+"追擊",fx:"dash"};
  return{name:"回身追擊",fx:"dash"};
}
/* 每招定義 derivative 欄位（觸發鍵/窗口/延續動作），供面板與檢視表 */
function defineChains(art){
  if(!art||!art.moves||art.moves._chainDefined)return art;
  art.moves._chainDefined=true;
  var m=art.moves;
  m.light.forEach(function(seg,i){
    var last=i===m.light.length-1;
    seg.derivative={key:"J",window:SLOT_WIN.light,
      name:last?chainDef(art,"light").name:m.light[i+1].name,
      desc:last?"末段後 "+SLOT_WIN.light+" 秒內再按 J："+chainDef(art,"light").name
               :"再按 J 延續下一段（輕擊連段即派生鏈）"};
  });
  ["heavy","charged","martial","special"].forEach(function(slot){
    if(!m[slot])return;
    var d=chainDef(art,slot==="charged"?"heavy":slot);
    m[slot].derivative={key:SLOT_KEY[slot==="charged"?"heavy":slot],
      window:SLOT_WIN[slot==="charged"?"heavy":slot],name:d.name,fx:d.fx,
      desc:"施展後 "+SLOT_WIN[slot==="charged"?"heavy":slot]+" 秒內同鍵再按："+d.name};
  });
  return art;
}
function allArts(){
  var list=[];
  if(typeof MA_BY_ID!=="undefined")Object.keys(MA_BY_ID).forEach(function(id){list.push(MA_BY_ID[id]);});
  if(typeof taijiArt!=="undefined"&&taijiArt&&list.indexOf(taijiArt)<0)list.push(taijiArt);
  return list;
}
allArts().forEach(defineChains);
/* 無名劍式特殊技正名：退亦有方（後空翻→向前跳斬） */
(function(){
  var a=(typeof MA_BY_ID!=="undefined")&&MA_BY_ID.wumingJian;
  if(a){a.moves.special.name="退亦有方";
    a.moves.special.desc="←+K：向後空翻斬劍氣減速 3 秒（耗耐力 20）；2.2 秒內再按 ←+K 向前跳斬突進回身，接輕擊";
    a.moves.martial.desc="擲飛劍命中後身隨劍動突進至敵前；後搖窗內再按 E 派生連環斬";}
})();
/* ---------- 鏈狀態 ---------- */
var lastKind=null,lastCmd=null,prevDeriveWin=0,execing=false,promptT=0;
function chain(){return G?G._chain||null:null;}
function armChain(slot,via,nameOverride,winOverride){
  if(!G||execing)return null;
  var art=maCurArt();if(!art)return null;
  defineChains(art);
  var d=chainDef(art,slot);
  var c={slot:slot,key:SLOT_KEY[slot],artId:art.id,
    name:nameOverride||d.name,fx:via==="native"?"native":(via==="derive"?"derive":d.fx),
    via:via,until:G.time+(winOverride||SLOT_WIN[slot]),armedAt:G.time};
  G._chain=c;
  floater(G.player.x,G.player.y-84,"派生鏈：再按 "+c.key+" · "+c.name,"#ffd76a",14);
  return c;
}
function chainReady(slot){
  var c=chain();
  if(!c||!G||G.dead||G.paused||modalOpen)return null;
  if(G.time>c.until){G._chain=null;return null;}
  var art=maCurArt();
  if(!art||art.id!==c.artId){G._chain=null;return null;}
  if(slot&&c.slot!==slot)return null;
  return c;
}
/* ---------- 延續招執行 ---------- */
function chainStrike(c){
  var p=G.player,art=maCurArt(),def=curWeapon().def,sg=aimSign(),bd=effBaseDmg();
  calliFx(c.name,PATHS[art.path].color,32);
  if(c.fx==="heal"){
    var amt=Math.round(maxHp()*.10);
    p.hp=Math.min(maxHp(),p.hp+amt);
    if(typeof domeFx==="function")domeFx("#9fd8b8");
    floater(p.x,p.y-64,c.name+"！回復 "+amt,"#9fd8b8",16);
    updateHud();return true;
  }
  var opt={dash:{dist:150,range:def.range+44,arc:def.arc+22,mult:1.65,posture:1.6,knock:240},
    sweep:{dist:70,range:def.range+52,arc:158,mult:1.7,posture:1.7,knock:330},
    quake:{dist:90,range:def.range+40,arc:140,mult:1.85,posture:2.2,knock:420},
    crit:{dist:130,range:def.range+48,arc:96,mult:1.8,posture:1.7,knock:260},
    bleed:{dist:120,range:def.range+42,arc:100,mult:1.6,posture:1.5,knock:220}}[c.fx]||
    {dist:110,range:def.range+40,arc:def.arc+20,mult:1.65,posture:1.6,knock:260};
  dashBelt(sg*opt.dist,0,.18);
  if(c.slot==="special"&&art.id==="wumingJian")p.vz=Math.max(p.vz,560);
  speedFx(p.x,p.y,sg,11,PATHS[art.path].color);
  meleeSwing({angle:aimAngle(),range:opt.range,arc:opt.arc,dmgMult:opt.mult,
    knock:opt.knock,postureMult:opt.posture,flow:7,weaponDef:def,baseDmg:bd,
    critForce:c.fx==="crit",tags:["近戰","位移","派生"],fxKind:"derive",
    fxPower:.65,fxEmpowered:true});
  if(c.fx==="quake"&&typeof groundRing==="function")
    groundRing(p.x+sg*70,p.y,140,PATHS[art.path].color,.55,4.4);
  floater(p.x,p.y-64,c.name+"！","#ffd76a",16);
  return true;
}
function execChain(c){
  if(!c||execing)return false;
  var art=maCurArt(),p=G.player;
  G._chain=null;execing=true;
  var snapMa=G.maDerive,snapPercept=G.perceptWindow;
  var exhausted=G.enemies.filter(function(e){return e.exhausted>0;});
  var exVals=exhausted.map(function(e){return e.exhausted;});
  try{
    comboRegisterAct("derive",0,null);
    if(typeof comboPushInput==="function")comboPushInput(c.key+"派",true);
    var ok=true;
    if(c.via==="native"){
      if(c.slot==="martial")ok=(_comboOrig.martial(),true);
      else{
        if(art.id==="wumingJian")p.vz=Math.max(p.vz,560); /* 向前跳斬 */
        ok=comboExecCommand("back")!==false;
      }
    }else if(c.via==="derive"){
      /* 原感應派生內容；感知/處決不搶同鍵派生（F 仍可觸發） */
      G.perceptWindow=0;
      exhausted.forEach(function(e){e.exhausted=0;});
      G.deriveWindow=Math.max(G.deriveWindow,.4);
      _comboOrig.derive();
      G.perceptWindow=Math.max(G.perceptWindow,snapPercept);
      exhausted.forEach(function(e,i){e.exhausted=Math.max(e.exhausted,exVals[i]);});
    }else ok=chainStrike(c);
    if(G._grHeavyPending){ /* 燃心：原重擊併入重擊派生鏈 */
      G._grHeavyPending=false;
      var def2=curWeapon().def,sg2=p.faceSign||1,art2=art;
      G.pending.push({t:.16,fn:function(){
        if(!G||G.dead)return;
        meleeSwing({angle:sg2>0?0:Math.PI,range:def2.range*1.2,
          arc:Math.min(360,def2.arc*1.35),dmgMult:1.7,knock:def2.knock*1.7,
          postureMult:2.6,flow:10,tags:["近戰","蓄力","範圍"],
          fxKind:"heavy",fxPower:.65});
        floater(p.x,p.y-72,"燃心派生·原重擊「"+art2.moves.heavy.name+"」！","#ff8a70",16);
      }});
    }
    /* 派生不自我再開窗（防無限派生）：清掉執行後重開的通用窗；
       執行中新開的感應（如立架反擊）保留並改掛其招式鏈 */
    if(G.maDerive&&G.maDerive!==snapMa){
      var nd=G.maDerive;execing=false;
      armChain(c.slot,"derive",(art.moves.derivative[0]||{}).name,Math.max(nd.t,1.2));
    }else{G.maDerive=null;G.deriveWindow=0;}
    if(c.slot==="light"){p.comboT=0;p.comboStep=0;}
    p.atkCd=Math.max(p.atkCd,.30);
    updateHud();
    return ok;
  }finally{execing=false;}
}
/* 方向指令意圖窺探（不消耗輸入）：搓招優先於派生鏈 */
function dirIntent(kind){
  if(!G)return false;
  var held=(typeof comboHeldDirs==="function")?comboHeldDirs():new Set();
  var recent=(typeof comboRecentDirs==="function")?comboRecentDirs(.5):[];
  var toks=recent.map(function(d){return d.tok;});
  var fresh=recent.length&&G.time-recent[recent.length-1].t<=.30;
  var ff=toks.length>=2&&toks[toks.length-1]==="F"&&toks[toks.length-2]==="F"&&fresh;
  if(kind==="light")return ff||(fresh&&(toks[toks.length-1]==="U"||toks[toks.length-1]==="Dn"));
  if(kind==="martial")return fresh&&toks.length>=2&&
    toks[toks.length-2]==="Dn"&&toks[toks.length-1]==="U";
  if(kind==="heavyBack")return held.has("B")||(fresh&&toks[toks.length-1]==="B");
  if(kind==="heavyDown")return fresh&&toks[toks.length-1]==="Dn";
  return false;
}
/* ---------- 開窗招式追蹤：感應派生改掛開窗招的同鍵 ---------- */
var ACT_SLOT={martial:"martial",heavy:"heavy",light:"light",swap:"martial",
  skill:"martial",gem:"martial",dodge:"light",jump:"light",derive:"martial",state:"heavy"};
var prevOpenDerive=maOpenDerive;
maOpenDerive=function(kind,artId,t){
  var r=prevOpenDerive(kind,artId,t);
  if(!G||execing)return r;
  var art=maCurArt();
  if(!art||(artId&&artId!==art.id))return r;
  var cs=(typeof comboEnsure==="function")?comboEnsure():null;
  var act=cs&&cs.act;
  var slot=act?(act.kind==="command"?(act.cmd==="back"?"special":"light")
    :(ACT_SLOT[act.kind]||"martial")):"martial";
  var name=kind==="counter"?"立架反擊":((art.moves.derivative[0]||{}).name||chainDef(art,slot).name);
  var win=Math.max(t||0,SLOT_WIN[slot]);
  if(G.maDerive)G.maDerive.t=Math.max(G.maDerive.t,win);
  G.deriveWindow=Math.max(G.deriveWindow,win);
  armChain(slot,"derive",name,win);
  return r;
};
var prevComboExec=comboExec;
comboExec=function(entry,isCancel){
  var beforeChain=chain();
  var retT0=G&&G.maBuff?G.maBuff.returnT||0:0;
  var ok=prevComboExec(entry,isCancel);
  if(!G||!ok||execing)return ok;
  lastKind=entry.kind;lastCmd=entry.cmd||null;
  var art=maCurArt();if(!art)return ok;
  if(entry.kind==="martial"){
    if(NATIVE_MARTIAL[art.id])armChain("martial","native");
    else if(G.maDerive&&G.maDerive.artId===art.id){/* maOpenDerive 已掛鏈 */}
    else armChain("martial",chainDef(art,"martial").fx==="derive"?"derive":"custom");
  }else if(entry.kind==="command"&&entry.cmd==="back"){
    if(art.id==="wumingJian"&&G.maBuff&&G.maBuff.returnT>0&&retT0<=0)
      G.player.vz=Math.max(G.player.vz,540); /* 退亦有方：向後空翻 */
    if(NATIVE_SPECIAL[art.id])armChain("special","native",null,
      art.id==="wumingJian"?2.2:SLOT_WIN.special);
    else if(G.maDerive&&G.maDerive.artId===art.id){/* 已掛鏈 */}
    else armChain("special",chainDef(art,"special").fx==="derive"?"derive":"custom");
  }else if(entry.kind==="light"){
    var len=art.moves.light.length;
    if(G.player.comboT>0&&G.player.comboStep===len-1&&
       !(G.maDerive&&G.maDerive.artId===art.id&&chain()&&chain().slot==="light"))
      armChain("light",chainDef(art,"light").fx==="derive"?"derive":"custom");
  }else if(entry.kind==="swap"){
    if(!(chain()&&chain().armedAt>=G.time-.05)&&G.deriveWindow>0)
      armChain("martial","derive",(art.moves.derivative[0]||{}).name);
  }else if(entry.kind==="derive"){
    if(beforeChain&&chain()===beforeChain)G._chain=null;
  }
  return ok;
};
var prevReleaseHeavy=releaseHeavy;
releaseHeavy=function(){
  var had=G&&!!G.heavyCharge;
  var r=prevReleaseHeavy();
  if(had&&G&&!execing){
    var art=maCurArt();
    if(art&&!(G.maDerive&&G.maDerive.artId===art.id&&chain()&&chain().slot==="heavy"))
      armChain("heavy",chainDef(art,"heavy").fx==="derive"?"derive":"custom");
  }
  return r;
};
/* ---------- 同鍵再按攔截 ---------- */
var prevCastMartial=castMartial;
castMartial=function(){
  var c=chainReady("martial");
  if(c&&!dirIntent("martial"))return execChain(c);
  return prevCastMartial();
};
var prevCastSkill=castSkill;
castSkill=function(i){
  if(i===1){var c=chainReady("special");if(c)return execChain(c);}
  return prevCastSkill(i);
};
var prevStartHeavy=startHeavy;
startHeavy=function(){
  if(dirIntent("heavyBack")){
    var cs=chainReady("special");
    if(cs)return execChain(cs);
  }else if(!dirIntent("heavyDown")){
    var ch=chainReady("heavy");
    if(ch)return execChain(ch);
  }
  return prevStartHeavy();
};
var prevPressLight=comboPressLight;
comboPressLight=function(){
  var c=chainReady("light");
  if(c&&!dirIntent("light"))return execChain(c);
  return prevPressLight();
};
var prevLightAttack=lightAttack;
lightAttack=function(){
  var c=chainReady("light");
  if(c&&!dirIntent("light")&&G.player.atkCd<=0)return execChain(c);
  return prevLightAttack();
};
var prevComboQueue=comboQueue;
comboQueue=function(kind,arg,label){
  if(kind==="martial"||kind==="light"){
    var c=chainReady(kind);
    if(c&&!dirIntent(kind))return execChain(c);
  }
  return prevComboQueue(kind,arg,label);
};
/* F：只留處決/感知反制，不再是獨立派生招 */
var prevDoDerive=doDerive;
doDerive=function(){
  if(!G)return prevDoDerive();
  var exhausted=G.enemies.some(function(e){return e.hp>0&&e.exhausted>0&&
    dist(G.player,e)<170;});
  if(exhausted||G.perceptWindow>0)return prevDoDerive();
  var c=chainReady(null);
  if(G.time-promptT>.8){
    promptT=G.time;
    if(c)floater(G.player.x,G.player.y-84,
      "派生是延續招：再按 "+c.key+" · "+c.name,"#ffd76a",15);
    else toast("派生是<b>招式的延續</b>：施展輕擊末段/重擊/武學技/特殊技後，"+
      "有限時間內<b>同鍵再按</b>觸發該招派生鏈；F 只作處決/感知反制。");
  }
  return false;
};
var prevDual=maDualDeriveExec;
maDualDeriveExec=function(){
  var r=prevDual();
  if(r&&G){G._chain=null;G.deriveWindow=0;}
  return r;
};
/* ---------- 招式列：派生格改派生鏈提示，各格標同鍵延續 ---------- */
var prevBuildSkillBar=buildSkillBar;
buildSkillBar=function(){
  prevBuildSkillBar();
  if(!G)return;
  var art=maCurArt();if(!art)return;
  defineChains(art);
  document.querySelectorAll("#skillBar [data-slot]").forEach(function(b){
    var slot=b.dataset.slot;
    if(SLOT_KEY[slot]){
      var d=chainDef(art,slot);
      b.title+="｜派生鏈：施展後 "+SLOT_WIN[slot]+" 秒內再按 "+SLOT_KEY[slot]+" → "+d.name;
    }else if(slot==="derive"){
      var tag=b.querySelector(".slot-tag"),key=b.querySelector(".key"),
          ic=b.querySelector(".ic"),nm=b.querySelector(".nm");
      if(tag)tag.textContent="派生鏈";
      if(key)key.textContent="同鍵";
      if(ic)ic.textContent="鏈";
      if(nm)nm.textContent="同鍵再按";
      b.title="派生鏈提示：派生是招式的延續——施展招式後同鍵再按觸發延續招；"+
        "F 只作處決/感知反制";
      b.setAttribute("aria-label","派生鏈提示：同鍵再按觸發延續招");
    }
  });
  var db=document.querySelector("#deriveBtn");
  if(db)db.setAttribute("aria-label","處決或感知反制（F）；派生為同鍵再按");
  var bar=document.querySelector("#skillBar");
  if(bar&&!bar.dataset.chainCapture){
    bar.dataset.chainCapture="1";
    bar.addEventListener("pointerdown",function(e){
      var b=e.target.closest&&e.target.closest('[data-slot="special"]');
      if(!b)return;
      var c=chainReady("special");
      if(c){e.preventDefault();e.stopPropagation();execChain(c);}
    },true);
  }
};
var prevUpdateSkillBar=updateSkillBar;
updateSkillBar=function(){
  prevUpdateSkillBar();
  if(!G)return;
  /* 通用窗新開（易武/閃避/秘技/搓招等）改掛開窗招同鍵 */
  var dw=G.deriveWindow||0;
  if(dw>0&&prevDeriveWin<=0&&!chain()&&!execing&&
     ["swap","dodge","gem","skill","jump"].indexOf(lastKind)>=0){
    var art0=maCurArt();
    if(art0)armChain(ACT_SLOT[lastKind]||"martial","derive",
      (art0.moves.derivative[0]||{}).name);
  }
  prevDeriveWin=dw;
  var c=chainReady(null);
  var art=maCurArt();
  document.querySelectorAll("#skillBar [data-slot]").forEach(function(b){
    var slot=b.dataset.slot,nm=b.querySelector(".nm"),res=b.querySelector(".res");
    if(slot==="derive"){
      var key=b.querySelector(".key");
      if(key)key.textContent=c?c.key:"同鍵";
      if(nm)nm.textContent=c?c.name:"同鍵再按";
      b.classList.toggle("ready",!!c);
      b.classList.toggle("lab-derive",!!c);
      var ov=b.querySelector(".cdov"),tx=b.querySelector(".cdtxt");
      if(ov)ov.style.height="0%";if(tx)tx.style.display="none";
    }else if(c&&slot===c.slot){
      if(nm)nm.textContent=c.name;
      if(res){if(res.dataset.chainOrig==null)res.dataset.chainOrig=res.textContent;
        res.textContent="再按 "+c.key+" 派生 "+Math.max(0,c.until-G.time).toFixed(1)+"s";}
      b.classList.add("ready");
    }else if(SLOT_KEY[slot]&&art&&nm){
      if(res&&res.dataset.chainOrig!=null){res.textContent=res.dataset.chainOrig;
        delete res.dataset.chainOrig;}
      /* 還原原招名（上一幀可能被鏈名覆蓋） */
      var m=art.moves,orig=slot==="light"?null:slot==="heavy"?
        (G.heavyCharge?m.charged.name:m.heavy.name):m[slot].name;
      if(orig&&nm.textContent!==orig)nm.textContent=orig;
    }
  });
  var db=document.querySelector("#deriveBtn"),dn=document.querySelector("#deriveNm");
  if(db&&dn){
    var exhausted=G.enemies.some(function(e){return e.hp>0&&e.exhausted>0&&
      dist(G.player,e)<170;});
    dn.textContent=exhausted?"處決！":G.perceptWindow>0?
      ((art&&art.moves.perception.name)||"感知反制"):
      c?("再按"+c.key+"·"+c.name):"派生鏈";
    db.classList.toggle("ready",!!c||G.perceptWindow>0);
    db.classList.toggle("execute-ready",exhausted);
  }
  /* 實驗室面板同步顯示當前派生鏈（可驗） */
  var lab=document.querySelector("#labPanel .lab-chain-line");
  if(!lab){var lp=document.querySelector("#labPanel #labLive");
    if(lp){lab=document.createElement("div");lab.className="lab-chain-line";
      lab.style.cssText="color:#ffd76a;font-size:13px;margin:4px 0";
      lp.parentNode.insertBefore(lab,lp.nextSibling);}}
  if(lab)lab.textContent=c?("派生鏈待觸發：再按 "+c.key+" · "+c.name+
    "（"+Math.max(0,c.until-G.time).toFixed(1)+"s）"):"派生鏈：施展招式後同鍵再按";
};
/* ---------- 招式面板：派生鏈檢視表（全武學逐套） ---------- */
function chainTableHtml(){
  var rows=allArts().map(function(art){
    defineChains(art);
    var m=art.moves;
    function cell(slot,base){
      var d=chainDef(art,slot);
      return base+"<br><small>再按 "+SLOT_KEY[slot]+" → <b>"+d.name+"</b></small>";
    }
    return "<tr><td><b>"+art.name+"</b></td>"+
      "<td>"+cell("light",m.light.map(function(x){return x.name;}).join("→"))+"</td>"+
      "<td>"+cell("heavy",m.heavy.name+"／蓄 "+m.charged.name)+"</td>"+
      "<td>"+cell("martial",m.martial.name)+"</td>"+
      "<td>"+cell("special",m.special.name)+"</td></tr>";
  }).join("");
  return "<div class=\"build-sec chain-sec\"><h4>派生鏈檢視表 · 全武學逐套</h4>"+
    "<p style=\"font-size:13px;line-height:1.8;color:var(--ink2);margin:6px 0\">"+
    "派生是招式的延續：每招施展後有限時間內<b>同鍵再按</b>觸發自身延續招"+
    "（輕擊末段 "+SLOT_WIN.light+"s／重擊 "+SLOT_WIN.heavy+"s／武學技 "+
    SLOT_WIN.martial+"s／特殊技 "+SLOT_WIN.special+"s），不再有獨立派生招總接在某些招後；"+
    "F 只作處決/感知反制。例：無名劍式特殊技「退亦有方」向後空翻後再按 ←+K 向前跳斬。</p>"+
    "<div style=\"overflow-x:auto\"><table class=\"chain-table\" style=\"width:100%;"+
    "border-collapse:collapse;font-size:12.5px;line-height:1.55\">"+
    "<thead><tr><th>武學</th><th>輕擊 J</th><th>重擊 K</th><th>武學技 E</th>"+
    "<th>特殊技 ←+K</th></tr></thead><tbody>"+rows+"</tbody></table></div></div>"+
    "<style>.chain-table th,.chain-table td{border:1px solid rgba(140,120,80,.35);"+
    "padding:5px 7px;text-align:left;vertical-align:top}.chain-table th{"+
    "background:rgba(140,120,80,.14)}</style>";
}
var prevOpenMoveList=openMoveList;
openMoveList=function(){
  prevOpenMoveList();
  try{
    var box=document.querySelector("#modalBox");
    if(!box||box.querySelector(".chain-sec"))return;
    var wrap=document.createElement("div");
    wrap.innerHTML=chainTableHtml();
    box.appendChild(wrap);
  }catch(e){}
};
var prevOpenHelp=openHelp;
openHelp=function(){
  prevOpenHelp();
  try{
    var cols=document.querySelector(".help-cols");
    if(cols&&!cols.querySelector(".chain-help")){
      var div=document.createElement("div");
      div.className="chain-help";
      div.innerHTML="<b>派生鏈（燕雲概念）</b><br>派生是招式的延續，不是獨立招式："+
        "輕擊末段、重擊、武學技、特殊技施展後，有限時間內<b>同鍵再按</b>觸發該招自身延續招"+
        "（如無名劍式「退亦有方」後空翻→再按 ←+K 向前跳斬；飛劍式→再按 E 連環斬）。"+
        "招式列金色提示格顯示當前待觸發的同鍵與延續招；F 只作處決/感知反制，"+
        "雙槍 G 為副武學派生鏈。招式面板（招）有全武學派生鏈檢視表，實驗室可逐套驗證。";
      cols.appendChild(div);
    }
  }catch(e){}
};
/* 摘要行派生改鏈顯示 */
if(typeof window.maSlotSummary==="function"){
  var prevSummary=window.maSlotSummary;
  window.maSlotSummary=function(art){
    var s=prevSummary(art);
    if(!art)return s;
    defineChains(art);
    return s.replace(/派「[^」]*」/,
      "鏈「E→"+chainDef(art,"martial").name+" · ←+K→"+chainDef(art,"special").name+"」");
  };
}
/* ---------- 驗證掛鉤 ---------- */
window.WUXIA_CHAIN={
  audit:function(){
    return allArts().map(function(art){
      defineChains(art);
      var o={id:art.id,name:art.name};
      ["light","heavy","martial","special"].forEach(function(slot){
        var d=chainDef(art,slot);
        o[slot]={key:SLOT_KEY[slot],window:SLOT_WIN[slot],
          base:slot==="light"?art.moves.light.map(function(x){return x.name;}).join("→")
            :art.moves[slot].name,derivative:d.name,fx:d.fx};
      });
      return o;
    });
  },
  state:function(){
    var c=chain();
    return G?{chain:c?{slot:c.slot,key:c.key,name:c.name,artId:c.artId,
      via:c.via,left:+(c.until-G.time).toFixed(2)}:null,
      deriveWindow:+(G.deriveWindow||0).toFixed(2),
      maDerive:G.maDerive?{kind:G.maDerive.kind,artId:G.maDerive.artId}:null,
      art:maCurArt()?maCurArt().id:null}:null;
  },
  tableHtml:chainTableHtml
};
if(G){buildSkillBar();updateHud();}
})();
