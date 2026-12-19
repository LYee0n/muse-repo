/* ================= 冷卻審計閘門＋門派/武學分欄 =================
   審計結論（原可無限連續按者）：
   1) 派生 F：maDeriveExec/ma2Derive 執行後又開 deriveWindow，且入口未消耗
      窗口 → F 無限派生。修：執行即消耗窗口/感應，派生內建冷卻。
   2) 特殊技 ←+K/2：多套無冷卻無成本（躍進橫掃/掄槍/擲槍/背槍/瞬移揮扇/
      撐傘旋轉/踢刀/拔刀/響指/聚怪/拳風/後撤飲酒…）→ 逐套冷卻（有資源
      成本者較短、無成本者較長），招式列顯示遮罩，冷卻中按鍵無效。
   3) 搓招：突進/對空/下段/震地無冷卻且指令可取消接指令 → 逐指令冷卻，
      易武/取消不重置。
   4) 易武：疾影＋易武訣可壓至 ~0.16s 連切 → 下限＋連切疲勞遞增。
   5) 武學技重置例外：取月心法 Lv.15 鋒銳期間冷卻歸零、三垢儲存 0.6s
      → 冷卻下限（質變改為大幅縮短，不歸零）。
   6) 重擊點按、卸勢點按無間隔 → 重擊收招/卸勢間隔。
   7) 寶石秘技/奇術已有冷卻與成本，補下限且不被取消窗/易武重置；
      輕擊靠動作後搖（末段加長收招、揮空取消延後既有規則）。
   連打同一招（特殊/搓招/派生/易武/重擊）疲勞遞增：冷卻 ×(1+0.25×層)。 */
(function(){
"use strict";
const SPECIAL_CD={ /* 特殊技逐套冷卻（秒）：資源成本高者短、無成本者長 */
  wumingJian:4,jiuhengJian:4,wumingQiang:4.5,jingshenQiang:4,fengleiQiang:5,
  xuanfengQiang:5,quyeQiang:5,
  zhibiShan:3,yaodianShan:6,caoyeShan:5,chunseSan:.6,sanJichu:5,yinhunSan:6,youchunSan:4.5,
  sangouDao:4.5,duanshuiDao:4.5,youchenBiao:6,xingyunBiao:4,suotianBiao:7,
  chuixiangQuan:4.5,xuanshenQuan:5,jiehuDao:6,pozhenDao:1.2,zhanxueDao:4.5};
const CMD_CD={dash:2.2,airDash:2.2,launch:3,anti:2.4,airLaunch:2.4,low:2.6,
  groundSlam:3.2,slam:1.4};
const DERIVE_CD=2.4,PERCEPT_CD=4,HEAVY_RECOVERY=.62,DEFLECT_GAP=1.05;
function gate(){
  if(!G)return null;
  if(!G.gate)G.gate={until:{},full:{},fatigue:{},lastUse:{},noteT:0};
  return G.gate;
}
function gateLeft(key){
  const g=gate();if(!g)return 0;
  return Math.max(0,(g.until[key]||0)-G.time);
}
function gateSet(key,cd){
  const g=gate();if(!g)return cd;
  const last=g.lastUse[key]||-99,lastCd=g.full[key]||0;
  /* 疲勞只罰「冷卻一好立刻再按同一招」；正常輪轉（就緒後隔 >1.5s）重置 */
  const stack=(G.time-last<lastCd+1.5)?Math.min(3,(g.fatigue[key]||0)+1):0;
  g.fatigue[key]=stack;g.lastUse[key]=G.time;
  const eff=cd*(1+.25*stack);
  g.until[key]=G.time+eff;g.full[key]=eff;
  return eff;
}
function gateNote(label,left){
  const g=gate();if(!g||G.time-g.noteT<.6)return;
  g.noteT=G.time;
  floater(G.player.x,G.player.y-70,label+"冷卻中 "+left.toFixed(1)+"s","#e8cf96",14);
}
function specialCdOf(art){
  if(!art)return 4;
  let cd=SPECIAL_CD[art.id]||4; /* 基礎武學特殊技（後撤反擊）4s */
  if(art.id==="xuanshenQuan"&&G.ma2&&G.ma2.buff.mingdingT<=0)cd=8; /* 後撤飲酒回資源，長冷卻防刷 */
  return cd;
}
function entryKey(entry){
  const art=typeof maCurArt==="function"?maCurArt():null;
  if(entry.kind==="command"&&entry.cmd==="back")
    return{key:"special:"+(art?art.id:"base"),cd:specialCdOf(art),
      label:"特殊技「"+(art?art.moves.special.name:"後撤反擊")+"」"};
  if(entry.kind==="command")
    return{key:"cmd:"+entry.cmd,cd:CMD_CD[entry.cmd]||2.4,label:"搓招"};
  if(entry.kind==="derive"){
    const ex=G.enemies.some(e=>e.hp>0&&e.exhausted>0&&dist(G.player,e)<190);
    if(ex)return null; /* 處決：氣竭本身即閘門，消耗後不可連按 */
    if(G.perceptWindow>0)return{key:"percept",cd:PERCEPT_CD,label:"感知反制"};
    return{key:"derive",cd:DERIVE_CD,label:"派生技"};
  }
  if(entry.kind==="heavy")return{key:"heavy",cd:0,label:"重擊"}; /* 冷卻於釋放後起算 */
  return null;
}
function gateBlocked(entry){
  const info=entryKey(entry);if(!info)return null;
  const left=gateLeft(info.key);
  return left>0?{info,left}:null;
}
/* 動作時長：末段輕擊/重擊/派生/特殊加長收招（不可無後搖連打） */
const _gatePrevActDur=comboActDuration;
comboActDuration=function(kind,arg,cmd){
  let d=_gatePrevActDur(kind,arg,cmd);
  if(kind==="light"){
    const art=typeof maCurArt==="function"?maCurArt():null;
    const len=art?art.moves.light.length:3;
    const step=G.player.comboT>0?(G.player.comboStep+1)%len:0;
    if(step===len-1)d=Math.max(d,.52); /* 連段末段收招 */
  }
  if(kind==="heavy")d=Math.max(d,.58);
  if(kind==="derive")d=Math.max(d,.58);
  if(kind==="command"&&cmd==="back")d=Math.max(d,.68);
  if(kind==="martial")d=Math.max(d,.7);
  if(kind==="swap")d=Math.max(d,.34);
  return d;
};
/* 緩衝預檢：冷卻未近就緒不緩衝（按鍵無效），接近就緒才排隊 */
const _gatePrevPrecheck=comboPrecheck;
comboPrecheck=function(entry){
  const b=gateBlocked(entry);
  if(b)return{ok:false,wait:b.left<=.3};
  return _gatePrevPrecheck(entry);
};
/* 執行閘門：成功才起冷卻；派生消耗窗口；各冷卻下限；易武疲勞 */
const _gatePrevExec=comboExec;
comboExec=function(entry,isCancel){
  if(!G)return _gatePrevExec(entry,isCancel);
  const b=gateBlocked(entry);
  if(b){gateNote(b.info.label,b.left);return false;}
  const info=entryKey(entry);
  const art=typeof maCurArt==="function"?maCurArt():null;
  const snap={slot:G.activeSlot,martialCd:G.martialCd,swapCd:G.swapCd,
    deriveWindow:G.deriveWindow,perceptWindow:G.perceptWindow,
    maDerive:G.maDerive,swingT:G.player.swingT,atkCd:G.player.atkCd,
    cds:G.cds.slice(),returnT:G.maBuff?G.maBuff.returnT:0,dashWindow:G.dashWindow||0};
  if(entry.kind==="light"&&G.dashWindow>0&&gateLeft("cmd:dash")>0)
    G.dashWindow=0; /* 突進搓招冷卻中：閃避後輕擊只出普通輕擊 */
  const ok=_gatePrevExec(entry,isCancel);
  if(!ok)return ok;
  const p=G.player;
  if(entry.kind==="command"&&entry.cmd==="back"){
    /* 無名劍式退身→回身為同一招兩段：回身段不另起冷卻，起於回身後 */
    const isReturn=art&&art.id==="wumingJian"&&snap.returnT>0;
    const startedReturn=art&&art.id==="wumingJian"&&snap.returnT<=0&&
      G.maBuff&&G.maBuff.returnT>0;
    if(isReturn)gateSet(info.key,info.cd);
    else if(!startedReturn)gateSet(info.key,info.cd);
    /* 特殊技失敗（資源不足）不吃冷卻：以 deriveWindow/動作變化粗判，
       資源不足時 maSpecial/ma2Special 回 false → comboExec ok=false 已擋 */
  }else if(entry.kind==="command"){
    gateSet(info.key,info.cd);
  }else if(entry.kind==="derive"){
    const consumed=snap.perceptWindow>0||snap.deriveWindow>0||snap.maDerive;
    if(consumed){
      /* 消耗窗口：派生執行後重開的 deriveWindow 一律清除（防 F 無限）；
         感知派生新開的感應（立架反擊）保留 maDerive */
      G.deriveWindow=0;
      if(G.maDerive===snap.maDerive)G.maDerive=null;
      if(info)gateSet(info.key,info.cd); /* 處決 info=null，不起派生冷卻 */
    }
  }else if(entry.kind==="martial"){
    if(G.martialCd>0||snap.martialCd>0){
      const floor=art&&art.id==="sangouDao"?1.4:2.4;
      G.martialCd=Math.max(G.martialCd,floor);
    }
  }else if(entry.kind==="swap"){
    if(G.activeSlot!==snap.slot){
      const g=gate();
      const last=g.lastUse.swap||-99;
      const stack=(G.time-last<1.7)?Math.min(3,(g.fatigue.swap||0)+1):0;
      g.fatigue.swap=stack;g.lastUse.swap=G.time;
      G.swapCd=Math.max(G.swapCd,.8+stack*.35);
      g.until.swap=G.time+G.swapCd;g.full.swap=G.swapCd;
    }
  }else if(entry.kind==="skill"&&entry.arg<4){
    if(G.cds[entry.arg]>0)G.cds[entry.arg]=Math.max(G.cds[entry.arg],2.5);
  }else if(entry.kind==="gem"){
    const gems=typeof activeMartialGems==="function"?activeMartialGems():[];
    const e0=gems[entry.arg];
    if(e0&&G.gemCds[e0.gem.uid]>0)
      G.gemCds[e0.gem.uid]=Math.max(G.gemCds[e0.gem.uid],3);
  }else if(entry.kind==="heavy"){
    if(p.fallAtk)gateSet("heavy",.8); /* 空中落下攻擊收招 */
  }else if(entry.kind==="light"){
    if(snap.dashWindow>0&&(G.dashWindow||0)<=0&&p.swingT>0)
      gateSet("cmd:dash",CMD_CD.dash);
    if(p.z>12&&(p.airCombo||0)>6)p.vz=Math.min(p.vz,-170); /* 空中輕擊滯空上限 */
    if(p.swingT>0&&p.comboT>0){
      const len=art?art.moves.light.length:3;
      if(p.comboStep===len-1)p.atkCd=Math.max(p.atkCd,.42); /* 末段後搖 */
    }
  }
  return ok;
};
/* 重擊：釋放後收招冷卻（點按與蓄力皆然，蓄滿略短） */
const _gatePrevReleaseHeavy=releaseHeavy;
releaseHeavy=function(){
  if(!G||!G.heavyCharge)return _gatePrevReleaseHeavy();
  const t=G.heavyCharge.t;
  _gatePrevReleaseHeavy();
  const rec=t>=.8?.45:HEAVY_RECOVERY;
  gateSet("heavy",rec);
  G.player.atkCd=Math.max(G.player.atkCd,rec*.8);
};
/* 卸勢：點按間隔（格擋本身可持續，卸勢判定窗不可連點常駐） */
const _gatePrevPressBlock=pressBlock;
pressBlock=function(){
 if(!G)return _gatePrevPressBlock();
 const left=gateLeft("deflect");
 const prevDeflect=G.player.deflectT,prevBlocking=G.player.blocking;
 _gatePrevPressBlock();
 const executed=(G.player.blocking&&!prevBlocking)||G.player.deflectT>prevDeflect;
 if(!executed)return; /* 進柔化取消佇列：執行時再計卸勢間隔 */
 if(left>0){G.player.deflectT=Math.min(prevDeflect,G.player.deflectT);}
 else gateSet("deflect",DEFLECT_GAP);
};
/* 雙派生 G：同派生冷卻＋易武下限，不可繞過 */
const _gatePrevDual=maDualDeriveExec;
maDualDeriveExec=function(){
  if(!G)return _gatePrevDual();
  const left=Math.max(gateLeft("derive"),gateLeft("swap"));
  if(left>0){gateNote("雙派生",left);return false;}
  const ok=_gatePrevDual();
  if(ok){gateSet("derive",DERIVE_CD);G.deriveWindow=0;
    G.swapCd=Math.max(G.swapCd,.8);}
  return ok;
};
/* 奇術：冷卻下限，取消窗/易武不重置（qishuCds 本就跨武器保留） */
const _gatePrevQishu=castQishu;
castQishu=function(slot){
  if(!G)return _gatePrevQishu(slot);
  const before=G.qishuCds[slot]||0;
  _gatePrevQishu(slot);
  if(before<=0&&G.qishuCds[slot]>0){
    G.qishuCds[slot]=Math.max(G.qishuCds[slot],5);
    if(!G.qishuCdMax)G.qishuCdMax=[0,0];
    G.qishuCdMax[slot]=G.qishuCds[slot];
    if(typeof updateQishuBar==="function")updateQishuBar();
  }
};
/* 取月心法 Lv.15 文案與下限一致（不再宣稱不耗冷卻） */
(function(){
  const art=MA_BY_ID.quyeQiang;
  if(art&&art.xinfa)art.xinfa.tiers[2]="Lv.15：鋒銳期間立架冷卻大幅縮短（下限 2.4 秒）";
  const x=XINFA.find(a=>a.id==="quyeXinfa");
  if(x&&art)x.desc="「"+art.name+"」專屬心法："+art.xinfa.tiers.join("；")+
    "（裝備心法欄 +5 重，鑲嵌寶石等級疊加）";
})();
/* 招式列冷卻遮罩與實際一致：特殊/派生/感知/重擊/易武顯示閘門冷卻 */
const _gatePrevUpdateSkillBar=updateSkillBar;
updateSkillBar=function(){
  _gatePrevUpdateSkillBar();
  if(!G)return;
  const art=typeof maCurArt==="function"?maCurArt():null;
  document.querySelectorAll("#skillBar [data-slot]").forEach(b=>{
    const slot=b.dataset.slot,ov=b.querySelector(".cdov"),txt=b.querySelector(".cdtxt");
    if(!ov||!txt)return;
    let key=null;
    if(slot==="special")key="special:"+(art?art.id:"base");
    else if(slot==="derive")key=G.perceptWindow>0?"percept":"derive";
    else if(slot==="percept")key="percept";
    else if(slot==="heavy")key="heavy";
    else if(slot==="swap")key="swap";
    if(!key)return;
    const left=slot==="swap"?G.swapCd:gateLeft(key);
    const full=(gate().full[key])||left||1;
    if(left>0){
      ov.style.height=clamp(left/Math.max(.1,full)*100,0,100)+"%";
      txt.style.display="grid";txt.textContent=left.toFixed(1);txt.style.fontSize="";
      b.classList.remove("ready");
    }else if(slot==="special"||slot==="heavy"||slot==="percept"){
      ov.style.height="0%";txt.style.display="none";
    }
  });
};
const _gatePrevBuildSkillBar=buildSkillBar;
buildSkillBar=function(){
  _gatePrevBuildSkillBar();
  if(!G)return;
  const art=typeof maCurArt==="function"?maCurArt():null;
  if(!art)return;
  const label=document.querySelector("#skillBar .bar-label");
  if(label)label.textContent="武學·"+art.name;
  document.querySelectorAll("#skillBar [data-slot]").forEach(b=>{
    const slot=b.dataset.slot;
    if(slot==="special"){
      b.title+="（冷卻 "+specialCdOf(art)+" 秒，連打疲勞遞增；冷卻中按鍵無效）";
      let res=b.querySelector(".res");
      if(!res){res=document.createElement("span");res.className="res";b.appendChild(res);}
      res.textContent=(res.textContent?res.textContent+" · ":"")+"冷卻"+specialCdOf(art)+"s";
    }else if(slot==="derive")b.title+="（需派生窗，執行消耗窗口，內建冷卻 "+DERIVE_CD+" 秒）";
    else if(slot==="percept")b.title+="（感知反制冷卻 "+PERCEPT_CD+" 秒）";
    else if(slot==="swap")b.title+="（易武冷卻下限 0.8 秒，連切疲勞遞增）";
    else if(slot==="heavy")b.title+="（釋放後收招，點按不可無後搖連打）";
    else if(slot==="qing")b.title="門派輕功（門派只給輕功/被動/偏好，不提供主動招式）："+b.title;
  });
};
/* ================= 門派 vs 武學分欄（結論入遊戲內說明） ================= */
function sectArtHtml(){
  const sect=G?G.sect:SECTS[0];
  const art=G&&typeof maCurArt==="function"?maCurArt():MA_BY_ID.wumingJian;
  const other=G&&typeof maOtherArt==="function"?maOtherArt():null;
  return `<div class="build-sec sect-art-sec"><h4>門派與武學分工（結論）</h4>
  <p style="font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0">
  <b>門派：${sect.name}</b>——只給被動「${sect.passive.name}」、輕功「${sect.qing.name}」、
  ${PATHS[sect.pathPref].name}勁路傾向、偏好兵器（${sect.mastery.map(id=>(WBY[id]||{name:id}).name).join("/")}，威力全開；非偏好招式完整、耗內 +15%）與定裝皮膚。
  門派<b>不提供任何主動招式</b>。<br>
  <b>武學：${art.name}</b>——當前武器綁定的招式組（輕擊/重擊·蓄力/武學技/特殊技/派生鏈/感知/易武/搓招）
  與專屬資源「${art.resource.name}」${other?"；副武學「"+other.name+"」易武後整組切換":""}。
  下方招式列逐格即此武學槽位（末格為門派輕功）。<br>
  例：華山劍派是<b>門派</b>（劍心通明被動＋踏雪無痕輕功＋偏好劍＋藍白定裝），
  無名劍式是<b>劍的武學</b>（青鋒三式/裂帛斬/無家劍氣/飛劍式/退亦有方/連環斬/護盾反震，耐力與三段劍氣）——
  兩者不混合：華山弟子改用九衡劍式或槍法時，招式列完全是該武學，只保留華山被動與輕功；
  其他門派用無名劍式，招式亦完全相同，只差被動/輕功/偏好與皮膚。</p></div>`;
}
function appendSectArt(){
  const box=document.querySelector("#modalBox");
  if(!box||box.querySelector(".sect-art-sec"))return;
  const div=document.createElement("div");
  div.innerHTML=sectArtHtml();
  const hr=box.querySelector("hr");
  if(hr&&hr.nextSibling)box.insertBefore(div.firstChild,hr.nextSibling);
  else box.appendChild(div.firstChild);
}
const _gatePrevHelp=openHelp;
openHelp=function(){_gatePrevHelp();appendSectArt();};
const _gatePrevCodex=openCodex;
openCodex=function(h){_gatePrevCodex(h);appendSectArt();};
const _gatePrevBuild=openBuild;
openBuild=function(){_gatePrevBuild();appendSectArt();};
const _gatePrevMoves=openMoveList;
openMoveList=function(){_gatePrevMoves();appendSectArt();};
/* 門派卡分欄：門派欄（被動/輕功/偏好/皮膚）vs 武學欄（起始招式組） */
const _gatePrevRenderSelect=renderSelect;
renderSelect=function(){
  _gatePrevRenderSelect();
  document.querySelectorAll(".sect-card").forEach((card,i)=>{
    const s=SECTS[i];if(!s)return;
    const mastery=card.querySelector(".mastery");
    if(mastery)mastery.innerHTML="門派：偏好 <b>"+
      s.mastery.map(id=>(WBY[id]||{name:id}).name).join("</b><b>")+
      "</b> · 定裝皮膚（不提供主動招式）";
    const lis=card.querySelectorAll(".skill-list li");
    if(lis[0]){const k=lis[0].querySelector(".k");if(k)k.textContent="門派";}
    if(lis[1]){const k=lis[1].querySelector(".k");if(k)k.textContent="武學";
      const b=lis[1].querySelector("b");if(b)b.textContent="起始武學（招式組）";}
    if(lis[2]){const k=lis[2].querySelector(".k");if(k)k.textContent="輕功";}
  });
};
renderSelect();
/* HUD 分欄：門派行 vs 武學行 */
const _gatePrevUpdateHud=updateHud;
updateHud=function(){
  _gatePrevUpdateHud();
  if(!G)return;
  const hs=document.querySelector("#hudSect");
  if(hs){
    const t="門派："+G.sect.name;
    if(hs.textContent!==t)hs.textContent=t;
    hs.title="被動「"+G.sect.passive.name+"」· 輕功「"+G.sect.qing.name+
      "」· 偏好 "+G.sect.mastery.map(id=>(WBY[id]||{name:id}).name).join("/")+
      "（門派不提供主動招式）";
  }
};
const _gatePrevStart=startGame;
startGame=function(sectIdx){
  _gatePrevStart(sectIdx);
  if(!G)return;
  G.gate=null;gate();
  const sect=G.sect,art=typeof maCurArt==="function"?maCurArt():null;
  setTimeout(()=>{if(G&&!G.dead)toast(
    "門派 <b>"+sect.name+"</b>（被動/輕功/偏好/皮膚）· 武學 <b>"+
    (art?art.name:"")+"</b>（招式組）——招式列全是武學，門派不混招。"+
    "特殊技/派生/搓招皆有冷卻，冷卻看招式列遮罩。");},1600);
};
window.WUXIA_GATE={left:gateLeft,specialCd:SPECIAL_CD,cmdCd:CMD_CD,
  deriveCd:DERIVE_CD,perceptCd:PERCEPT_CD,
  state:()=>G?{until:Object.assign({},gate().until),
    fatigue:Object.assign({},gate().fatigue)}:null};
})();
