
/* ================= 構築地基批（BUILD_SYSTEM_CORE / SOCKET_RETHINK / GEM_MARTIAL_INTERACTION） =================
   1) 插槽混合制：主/副武學各一組核心插槽（1 武學寶石＋2 輔助＋1 心法）綁武學配裝保存，
      換武學自動切換各自配裝；裝備保留擴充插槽（額外輔助/奇術，依稀有度 0→2 孔）與
      傳奇插槽特性（等級+1/+2、免費輔助、質變槽、萬象+20%、共鳴增幅、腐化、文法槽預留）。
      形狀取消硬限制（類別標識/過濾保留，☆萬象效果 +20%），洗形移除；
      鏈結改共鳴計數，輔助作用於該武學全部符合標籤/功能招式；舊寶石遷移（溢出回寶石袋）。
   2) 寶石功能層：輔助依招式 functionType 轉譯（持續/範圍/冷卻/連環/回復/霸體 ×
      攻擊/狀態/架勢/召喚維持/引爆），提示逐招顯示、鑲嵌預覽功能標籤與資源循環、全無效警告。
   3) 流派資源共用（指定配對共用池，一套累積另一套花費）＋感知同鍵條件變形
      （資源滿/敵人浮空標記/完美卸勢/跨武器狀態，招式列顯示變形狀態）。
   套裝門檻/文法寶石/連段實驗室不在本批。 */
(function(){
"use strict";
const HB_FT={combo:"連段",charge:"蓄力",state:"狀態",stance:"架勢",summon:"召喚",heal:"治療",
 detonate:"引爆",terrain:"地形",taunt:"嘲諷",maintain:"維持","swap-pose":"換位",accumulate:"累積",
 sustain:"持續",spend:"花費",control:"控制","dash-derive":"位移派生",attack:"攻擊",
 derive:"派生",percept:"感知",swap:"易武"};
const HB_BASE_FN={light:"combo",heavy:"attack",charged:"charge",martial:"attack",
 special:"attack",derive:"derive",percept:"percept",swap:"swap"};
const HB_SLOTS=[["light","輕擊"],["heavy","重擊"],["charged","蓄力"],["martial","武學技"],
 ["special","特殊技"],["derive","派生"],["percept","感知"]];
function hbFn(art,slot){
  return (art&&art.keyGrammar&&art.keyGrammar.slots[slot])||HB_BASE_FN[slot];
}
function hbMoveName(art,slot){
  const m=art.moves;
  if(slot==="light")return m.light.map(x=>x.name).join(" → ");
  if(slot==="derive")return (m.derivative[0]||{}).name||"派生";
  if(slot==="percept")return m.perception.name;
  return (m[slot]||{}).name||"";
}
function hbMoveTags(art,slot){
  const m=art.moves;let mv=null;
  if(slot==="light")mv=m.light[0];
  else if(slot==="derive")mv=m.derivative[0];
  else if(slot==="percept")mv=m.perception;
  else mv=m[slot];
  return (mv&&mv.tags)||[];
}
function hbArtMoveTagSet(art){
  const s=new Set();
  HB_SLOTS.forEach(([slot])=>hbMoveTags(art,slot).forEach(t=>s.add(t)));
  (art.gemTags||[]).forEach(t=>s.add(t));
  return s;
}
/* ---------- 傳奇特性文案（混合制語義） ---------- */
if(typeof TRAIT_INFO!=="undefined"){
  TRAIT_INFO.allStar={name:"萬象插槽",desc:"擴充槽皆為☆萬象，此槽寶石效果 +20%"};
  TRAIT_INFO.allLinked={name:"共鳴增幅",desc:"輔助寶石效果 +12%（鏈結已改共鳴計數）"};
  TRAIT_INFO.freeSupport.desc="視為已鑲一顆輔助寶石，支援該武學全部符合標籤/功能招式（不佔插槽）";
  TRAIT_INFO.extraQual.desc="寶石效果 +35%；秘技額外 +1 道多重（依武器形態轉譯）與 30% 殘影重演";
  TRAIT_INFO.sixHole={name:"擴充增幅",desc:"擴充插槽增至 3 孔（額外輔助/奇術）"};
  Object.keys(TRAIT_INFO).forEach(k=>{
    if(typeof TRAIT_NAME!=="undefined")TRAIT_NAME[k]=TRAIT_INFO[k].name;});
}
/* ---------- 武學核心配裝（綁武學保存） ---------- */
function hbLoadout(artId){
  hbEnsure();
  if(!G.artLoadouts)G.artLoadouts={};
  if(!G.artLoadouts[artId])
    G.artLoadouts[artId]={martial:null,support:[null,null],xinfa:null};
  return G.artLoadouts[artId];
}
function hbExpCount(inst){
  if(!inst)return 0;
  let n=inst.trait==="sixHole"?3:inst.rarity>=3?2:inst.rarity>=1?1:0;
  inst.sockets.forEach((s,i)=>{if(s.corrupted)n=Math.max(n,i+1);});
  return Math.min(n,inst.sockets.length);
}
function hbEnsure(){
  if(!G||G.hbMigrated||G.hbMigrating)return;
  if(!G.inventory||!G.belt||!G.gemBag)return;
  hbMigrate();
}
function hbMigrate(){
  if(!G||G.hbMigrated)return;
  G.hbMigrating=true;
  G.artLoadouts={};
  const mig={moved:0,overflow:0,keptExpansion:0};
  [0,1].forEach(slot=>{
    const art=maArtForSlot(slot),inst=maSlotInst(slot);
    if(!art||!inst)return;
    if(!G.artLoadouts[art.id])
      G.artLoadouts[art.id]={martial:null,support:[null,null],xinfa:null};
    const lo=G.artLoadouts[art.id];
    const expN=hbExpCount(inst);
    let expUsed=0;
    inst.sockets.forEach((s,i)=>{
      if(!s.gem)return;
      const g=s.gem;
      if(s.corrupted){mig.keptExpansion++;expUsed++;return;}
      if(g.kind==="martial"&&!lo.martial){lo.martial=g;s.gem=null;mig.moved++;}
      else if(g.kind==="support"&&lo.support.indexOf(null)>=0){
        lo.support[lo.support.indexOf(null)]=g;s.gem=null;mig.moved++;}
      else if(g.kind==="xinfa"&&!lo.xinfa){lo.xinfa=g;s.gem=null;mig.moved++;}
      else if((g.kind==="support"||g.kind==="qishu")&&expUsed<expN){
        /* 擴充槽保留：壓實到前 expN 孔 */
        if(i>=expN){
          const empty=inst.sockets.slice(0,expN).find(x=>!x.gem);
          if(empty){empty.gem=g;s.gem=null;}
        }
        expUsed++;mig.keptExpansion++;
      }
      else{G.gemBag.push(g);s.gem=null;mig.overflow++;}
    });
  });
  /* 未裝備兵器上的武學/心法寶石回寶石袋（擴充槽只收輔助/奇術） */
  G.inventory.forEach(inst=>{
    if(inst.uid===G.equippedUid||inst.uid===G.subUid)return;
    inst.sockets.forEach(s=>{
      if(s.gem&&!s.corrupted&&(s.gem.kind==="martial"||s.gem.kind==="xinfa")){
        G.gemBag.push(s.gem);s.gem=null;mig.overflow++;}
    });
  });
  if(G.belt)G.belt.links=[true,true]; /* 腰帶輔助支援全部奇術（共鳴計數取代鏈結） */
  G.hbMigration=mig;
  G.hbMigrating=false;
  G.hbMigrated=true;
}
/* ---------- 效果倍率：勁路/萬象/傳奇特性 ---------- */
function hbGemScale(gem,ctx){
  ctx=ctx||{};
  const d=gemDef(gem);let v=1;
  const pathRef=ctx.art?ctx.art.path:(ctx.socket?ctx.socket.color:null);
  if(d.path&&pathRef&&d.path!==pathRef&&!(ctx.inst&&ctx.inst.trait==="anyPath"))v*=.65;
  if(ctx.socket&&ctx.socket.shape==="pentagon")v*=1.2; /* ☆萬象插槽 +20% */
  if(gem.shape==="pentagon")v*=1.2; /* ☆萬象寶石 +20% */
  if(ctx.socket&&ctx.socket.corrupted)v*=1.5;
  if(ctx.inst&&ctx.inst.trait==="extraQual")v*=1.35;
  if(ctx.inst&&ctx.inst.trait==="allLinked")v*=1.12; /* 共鳴增幅 */
  return v;
}
gemScale=function(inst,socket,gem){
  return hbGemScale(gem,{inst:inst,socket:socket,art:G?maCurArt():null});
};
effGemLevel=function(inst,gem){
  let v=gem.level;
  const holder=inst||(G?curInst():null);
  if(holder){
    if(holder.trait==="gemLevel")v+=1;
    if(holder.trait==="gemLevel2")v+=2;
    const s=holder.sockets&&holder.sockets.find(x=>x.gem===gem);
    if(s&&s.corrupted)v+=2;
  }
  return v;
};
shapeFits=function(){return true;}; /* 形狀取消硬限制 */
gemShapeNote=function(g){
  return g.shape==="pentagon"?"☆萬象寶石：效果 +20%"
    :"形狀為類別標識（"+shapeLabel(g.shape)+"），不限制鑲嵌";
};
reforgeSocketShape=function(){
  toast("洗形已移除——形狀只作類別標識，☆萬象改為效果 +20%，銀兩改投擴充槽與傳奇特性。");
};
/* ---------- 輔助來源：核心（綁武學）＋擴充（綁裝備）＋免費支援 ---------- */
function hbSupportsFor(slot){
  const out=[];
  if(!G)return out;
  hbEnsure();
  const art=maArtForSlot(slot),inst=maSlotInst(slot);
  if(!art)return out;
  const lo=hbLoadout(art.id);
  lo.support.forEach(g=>{
    if(g)out.push({gem:g,def:gemDef(g),zone:"core",art:art,inst:inst,
      scale:hbGemScale(g,{art:art,inst:inst})*(1+(effGemLevel(inst,g)-1)*.18)});
  });
  if(inst)inst.sockets.slice(0,hbExpCount(inst)).forEach(s=>{
    if(s.gem&&s.gem.kind==="support")
      out.push({gem:s.gem,def:gemDef(s.gem),zone:"exp",art:art,inst:inst,socket:s,
        scale:hbGemScale(s.gem,{art:art,inst:inst,socket:s})*(1+(effGemLevel(inst,s.gem)-1)*.18)});
  });
  const free=inst&&typeof freeSupportDef==="function"?freeSupportDef(inst):null;
  if(free)out.push({gem:null,def:free,zone:"free",art:art,inst:inst,
    scale:1+((inst.freeSupportLv||3)-1)*.18});
  return out;
}
function hbActiveSupports(){
  return G?hbSupportsFor(G.activeSlot===1?1:0):[];
}
function hbResonanceCountsRaw(){
  const counts={kuang:0,ying:0,du:0,lei:0,shou:0};
  if(!G)return counts;
  [0,1].forEach(slot=>hbSupportsFor(slot).forEach(e=>counts[e.def.cat]++));
  if(G.belt)G.belt.sockets.forEach(s=>{
    if(s.gem&&s.gem.kind==="support")counts[gemDef(s.gem).cat]++;});
  return counts;
}
resonanceCounts=function(){return hbResonanceCountsRaw();};
function hbResBonus(cat,counts){
  return 1+.06*Math.min(3,counts[cat]||0); /* 共鳴計數：同類每顆 +6% */
}
function hbAggMods(moveTags){
  const m={range:0,arc:0,dmg:0,posture:0,costMult:1,cdMult:1,extraHits:0,extraProj:0,chain:0,
    deriveWindow:0,afterimage:0,bleed:0,poison:0,burn:0,stunChance:0,innerGain:0,flowGain:0,
    freezeChance:0,freezeDur:0,statusDur:0,jingqiGain:0,lifesteal:0,projSpeed:0,airDmg:0};
  if(!G)return m;
  const counts=hbResonanceCountsRaw();
  hbActiveSupports().forEach(e=>{
    if(moveTags&&!supportTagOk(e.def.id,moveTags))return;
    applySupportMods(m,e.def.mods,e.scale*hbResBonus(e.def.cat,counts));
  });
  const inst=curInst();
  if(inst&&inst.trait==="extraQual"){m.extraProj+=1;m.afterimage+=.3;m.dmg+=.15;m.qual=true;}
  m.linkCount=hbActiveSupports().length;
  m.resonance=counts;
  return m;
}
gemMods=function(inst,idx,moveTags){return hbAggMods(moveTags);};
supportTagMods=function(tags){return hbAggMods(tags);};
const HB_FLAG_KEYS=["deflect","reflect","execute","swapBuff","qingCancel","qingCd",
 "chargeRate","heavyDmg","heavyDash","deflectShadow","bloodBurst","poisonBurst",
 "reflectField","swapShadow","killExplode","crit","critDmg","moveSpeed","deriveDmg",
 "innerRegen","cancelWindow","bufferBonus","juggleBonus","swapCdCut","airCancel",
 "commandDerive","heavyCancel"];
computeSupportFlags=function(){
  const flags={};HB_FLAG_KEYS.forEach(k=>flags[k]=0);
  if(!G)return flags;
  const counts=hbResonanceCountsRaw();
  hbActiveSupports().forEach(e=>{
    const scale=e.scale*hbResBonus(e.def.cat,counts);
    Object.keys(e.def.mods).forEach(k=>{
      if(HB_FLAG_KEYS.indexOf(k)>=0)flags[k]+=e.def.mods[k]*scale;});
    switch(e.def.id){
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
xinfaVal=function(key){
  if(!G||!G.xinfaEq)return 0;
  hbEnsure();
  let v=0;
  const art=maCurArt(),curPath=art?art.path:curWeapon().def.path;
  G.xinfaEq.forEach(id=>{
    const x=XINFA.find(a=>a.id===id);
    if(!x||x.fx[key]==null)return;
    v+=x.fx[key]*(!x.path||x.path===curPath?1:.5);
  });
  [0,1].forEach(slot=>{
    const a=maArtForSlot(slot),inst=maSlotInst(slot);
    if(!a)return;
    const g=hbLoadout(a.id).xinfa;
    if(!g)return;
    const x=gemDef(g);
    if(x.fx[key]==null)return;
    v+=x.fx[key]*((!x.path||x.path===curPath)?1:.5)*
      hbGemScale(g,{art:a,inst:inst})*(1+(effGemLevel(inst,g)-1)*.2);
  });
  return v;
};
maXinfaLv=function(art){
  if(!G||!art||!art.xinfa)return 0;
  hbEnsure();
  let lv=0;
  if(G.xinfaEq&&G.xinfaEq.indexOf(art.xinfa.id)>=0)lv+=5;
  const lo=G.artLoadouts&&G.artLoadouts[art.id];
  const g=lo&&lo.xinfa;
  if(g&&g.defId===art.xinfa.id){
    const slot=(maArtForSlot(0)&&maArtForSlot(0).id===art.id)?0:1;
    lv+=effGemLevel(maSlotInst(slot),g);
  }
  return lv;
};
maSancaiOnWeapon=function(){
  if(!G)return null;
  let found=null;
  hbActiveSupports().forEach(e=>{
    if(e.def.id==="sancai"||e.def.id==="wanjian")found=e.def.id;});
  return found;
};
activeMartialGems=function(){
  if(!G)return [];
  hbEnsure();
  const art=maCurArt();
  if(!art)return [];
  const g=hbLoadout(art.id).martial;
  return g?[{inst:curInst(),idx:-1,gem:g,def:gemDef(g),core:true,art:art}]:[];
};
gainGemXp=function(n){
  if(!G)return;
  hbEnsure();
  const seen=new Set(),gems=[];
  const push=g=>{if(g&&!seen.has(g.uid)){seen.add(g.uid);gems.push(g);}};
  if(G.artLoadouts)Object.keys(G.artLoadouts).forEach(id=>{
    const lo=G.artLoadouts[id];
    push(lo.martial);lo.support.forEach(push);push(lo.xinfa);
  });
  G.inventory.forEach(inst=>inst.sockets.forEach(s=>push(s.gem)));
  if(G.belt)G.belt.sockets.forEach(s=>push(s.gem));
  gems.forEach(g=>{
    g.xp+=n;
    const need=g.level*8;
    if(g.xp>=need&&g.level<10){g.xp-=need;g.level++;
      toast("寶石 <b>"+gemName(g)+"</b> 成長至 Lv."+g.level+"！");}
  });
};
socketSummary=function(inst){
  const n=hbExpCount(inst);
  if(!n)return "擴充槽未開啟（稀有度提升開啟）"+
    (inst.trait?" <b style=\"color:#8a5f1f\">☆"+TRAIT_INFO[inst.trait].name+"</b>":"");
  return "擴充 "+inst.sockets.slice(0,n).map(s=>
    "<span class=\"path-dot\" style=\"background:"+PATHS[s.color].color+"\"></span>"+
    "<span style=\""+(s.shape==="pentagon"?"color:#8a5f1f;font-weight:900":"")+
    (s.corrupted?"color:#7a1f3d":"")+"\">"+SHAPES[s.shape]+(s.corrupted?"鎖":"")+
    (s.gem?"●":"○")+"</span>").join(" ")+
    (inst.trait?" <b style=\"color:#8a5f1f\">☆"+TRAIT_INFO[inst.trait].name+"</b>":"");
};
/* ---------- 寶石功能層：意圖 × functionType 轉譯 ---------- */
const HB_INTENT_NAME={duration:"持續延長",range:"範圍擴大",cooldown:"冷卻縮減",
 chain:"連環",heal:"回復",armor:"霸體"};
const HB_FN_TEXT={
 duration:{attack:"持續傷害/異常持續延長",state:"狀態持續 +50% 級延長",stance:"架勢維持延長",
   summon:"召喚/地形存活延長",detonate:"引爆後減速/異常延長"},
 range:{attack:"判定範圍擴大",state:"狀態光環/影響範圍擴大",stance:"架勢反擊範圍擴大",
   summon:"召喚攻擊範圍擴大",detonate:"引爆範圍擴大"},
 cooldown:{attack:"冷卻縮減",state:"狀態冷卻縮減（下限保留）",stance:"架勢冷卻縮減",
   summon:"召喚冷卻縮減",detonate:"引爆冷卻縮減"},
 chain:{attack:"段數/投射追加",state:"狀態疊層/觸發追加",stance:"反擊段數 +1",
   summon:"召喚攻擊頻率提升",detonate:"引爆波次 +1"},
 heal:{attack:"命中回復內力/資源",state:"狀態期間回復",stance:"卸勢成功回復",
   summon:"召喚治療量提升",detonate:"引爆回復"},
 armor:{attack:"施展霸體",state:"狀態期間霸體",stance:"架勢霸體強化",
   summon:"召喚霸體/護體",detonate:"引爆霸體"}};
function hbIntents(def){
  const m=def.mods||{},out=[];
  if(m.statusDur||m.bleed||m.poison||m.burn||m.freezeDur||m.deriveWindow)out.push("duration");
  if(m.range||m.arc)out.push("range");
  if((m.cdMult&&m.cdMult<1)||m.chargeRate>0)out.push("cooldown");
  if(m.extraHits||m.extraProj||m.chain)out.push("chain");
  if(m.innerGain||m.flowGain||m.lifesteal||m.jingqiGain)out.push("heal");
  if(m.reflect||m.deflect||m.reflectField||m.deflectShadow)out.push("armor");
  return out;
}
function hbFnClass(fn){
  if(["state","maintain","sustain","accumulate"].indexOf(fn)>=0)return "state";
  if(fn==="stance")return "stance";
  if(["summon","heal","terrain"].indexOf(fn)>=0)return "summon";
  if(fn==="detonate")return "detonate";
  return "attack";
}
function hbIntentApplies(def,intent,art){
  const tags=hbArtMoveTagSet(art);
  const classes=HB_SLOTS.map(([s])=>hbFnClass(hbFn(art,s)));
  switch(intent){
    case "duration":return tags.has("持續")||classes.some(c=>c!=="attack");
    case "range":return tags.has("範圍")||classes.some(c=>c!=="attack");
    case "cooldown":return true;
    case "chain":return !!((def.mods.extraHits&&tags.has("近戰"))||
      (def.mods.extraProj&&tags.has("投射"))||(def.mods.chain&&tags.has("投射")));
    case "heal":return true;
    case "armor":return true;
  }
  return false;
}
function hbFnEffectsFor(def,art){
  return HB_SLOTS.map(([slot,label])=>{
    const fn=hbFn(art,slot),cls=hbFnClass(fn);
    const intents=hbIntents(def).filter(i=>hbIntentApplies(def,i,art));
    const tagOk=supportTagsOf(def.id).some(t=>hbMoveTags(art,slot).indexOf(t)>=0);
    const texts=intents.map(i=>HB_FN_TEXT[i][cls]);
    return {slot:slot,label:label,move:hbMoveName(art,slot),fn:fn,
      fnLabel:HB_FT[fn]||fn,cls:cls,intents:intents,tagOk:tagOk,
      effective:intents.length>0||tagOk,
      text:texts.join("；")||(tagOk?"標籤吻合，數值修正生效":"—")};
  });
}
function hbSupportUseless(def,art){
  return !hbFnEffectsFor(def,art).some(e=>e.effective);
}
function hbFnAgg(){
  const agg={dur:0,range:0,cdMult:1,seg:0,heal:0,armor:0,intents:{}};
  if(!G)return agg;
  const art=maCurArt(),counts=hbResonanceCountsRaw();
  hbActiveSupports().forEach(e=>{
    const scale=e.scale*hbResBonus(e.def.cat,counts),m=e.def.mods;
    hbIntents(e.def).forEach(i=>{
      if(art&&!hbIntentApplies(e.def,i,art))return;
      agg.intents[i]=(agg.intents[i]||0)+1;
      if(i==="duration")agg.dur+=.18*scale;
      else if(i==="range")agg.range+=Math.max(m.range||0,m.arc||0)*scale;
      else if(i==="cooldown"&&m.cdMult)agg.cdMult*=1+(m.cdMult-1)*Math.min(1,scale);
      else if(i==="chain")agg.seg+=(m.extraHits||0)*scale+((m.extraProj||0)>0?.5*scale:0);
      else if(i==="heal")agg.heal+=((m.innerGain||0)+(m.flowGain||0)+(m.jingqiGain||0))*scale+(m.lifesteal||0)*40*scale;
      else if(i==="armor")agg.armor+=((m.reflect||0)+(m.deflect||0)+(m.reflectField||0))*scale;
    });
  });
  agg.dur=Math.min(.9,agg.dur);
  agg.range=Math.min(.8,agg.range);
  agg.cdMult=Math.max(.55,agg.cdMult);
  agg.seg=Math.min(2,agg.seg);
  agg.heal=Math.min(30,agg.heal);
  agg.armor=Math.min(2,agg.armor);
  return agg;
}
/* 功能層落點：狀態/架勢/召喚計時延長、冷卻縮減、霸體、連環追加、引爆回復 */
function hbTimerSnapshot(){
  const s={};
  if(!G)return s;
  ["shieldT","hasteT","drT","cuiguT","tierT","fengruiT","stanceT","bloodBurstT"]
    .forEach(k=>{s["maBuff."+k]=G.maBuff?G.maBuff[k]||0:0;});
  if(G.ma2&&G.ma2.buff)Object.keys(G.ma2.buff).forEach(k=>{
    if(k.slice(-1)==="T")s["ma2."+k]=G.ma2.buff[k]||0;});
  if(G.buffs)Object.keys(G.buffs).forEach(k=>{s["buffs."+k]=G.buffs[k]||0;});
  s.deriveWindow=G.deriveWindow||0;
  return s;
}
function hbTimerAdd(key,ext){
  if(key==="deriveWindow"){G.deriveWindow+=ext;return;}
  const parts=key.split("."),o=parts[0],k=parts[1];
  if(o==="maBuff"&&G.maBuff)G.maBuff[k]+=ext;
  else if(o==="ma2"&&G.ma2)G.ma2.buff[k]+=ext;
  else if(o==="buffs"&&G.buffs)G.buffs[k]+=ext;
}
function hbTimerExtend(before,agg){
  if(agg.dur<=0)return;
  const after=hbTimerSnapshot();
  Object.keys(after).forEach(key=>{
    const b=before[key]||0,a=after[key];
    if(a>b+.05)hbTimerAdd(key,(a-Math.max(b,0))*agg.dur);
  });
}
const hbPrevComboExec=comboExec;
comboExec=function(entry,isCancel){
  if(!G)return hbPrevComboExec(entry,isCancel);
  const art=maCurArt(),agg=hbFnAgg(),before=hbTimerSnapshot();
  const cdBefore=G.martialCd||0;
  const ok=hbPrevComboExec(entry,isCancel);
  if(ok&&art){
    const slot=entry.kind==="martial"?"martial":
      (entry.kind==="command"&&entry.cmd==="back")?"special":
      entry.kind==="derive"?"derive":entry.kind==="heavy"?"heavy":null;
    if(slot){
      hbTimerExtend(before,agg);
      if(entry.kind==="martial"&&G.martialCd>cdBefore&&agg.cdMult<1){
        const floor=art.id==="sangouDao"?1.4:2.4;
        G.martialCd=Math.max(floor,G.martialCd*agg.cdMult);
      }
      const cls=hbFnClass(hbFn(art,slot));
      if(agg.armor>0&&cls!=="attack"){
        G.player.invuln=Math.max(G.player.invuln,.35+.2*Math.min(1,agg.armor));
        G.player.posture=Math.min(100+xinfaVal("posture"),G.player.posture+6*agg.armor);
      }
      if(agg.seg>=1&&cls!=="attack"&&G.time>=(G.hbSegCdUntil||0)){
        G.hbSegCdUntil=G.time+3;
        const p=G.player,sg=p.faceSign;
        G.pending.push({t:.22,fn:function(){
          if(!G||G.dead)return;
          if(cls==="detonate")
            aoeHit(p.x+sg*70,p.y,120*(1+agg.range*.5),.8,{knock:200,posture:30});
          else
            maSwing({angle:sg>0?0:Math.PI,arc:150,range:curWeapon().def.range+30,
              dmgMult:.7,postureMult:1.2,flow:4,tags:["近戰"],fxKind:"derive",
              fxPower:.5},{});
          floater(p.x,p.y-64,"連環轉譯·追加一擊","#c8bcf2",14);
        }});
      }
      if(agg.heal>0&&cls==="detonate")
        G.player.inner=Math.min(maxInner(),G.player.inner+agg.heal*.5);
    }
  }
  return ok;
};
const hbPrevAoe=aoeHit;
aoeHit=function(x,y,r,mult,opts){
  const agg=G?hbFnAgg():null;
  if(agg&&agg.range>0)r*=1+agg.range*.4;
  return hbPrevAoe(x,y,r,mult,opts);
};
const hbPrevCone=coneHit;
coneHit=function(angle,range,arcDeg,mult,opts){
  const agg=G?hbFnAgg():null;
  if(agg&&agg.range>0)range*=1+agg.range*.4;
  return hbPrevCone(angle,range,arcDeg,mult,opts);
};
const hbPrevDamage=damagePlayer;
damagePlayer=function(amount,opts){
  const r=hbPrevDamage(amount,opts);
  if(G&&r==="deflect"){
    const agg=hbFnAgg();
    if(agg.heal>0){
      G.player.hp=Math.min(maxHp(),G.player.hp+agg.heal*.4);
      G.player.inner=Math.min(maxInner(),G.player.inner+agg.heal*.3);
      floater(G.player.x,G.player.y-62,"回復轉譯·卸勢回氣","#9fd8ae",13);
    }
  }
  return r;
};
function hbExpQishuCount(){
  let n=0;
  [0,1].forEach(slot=>{
    const inst=maSlotInst(slot);
    if(!inst)return;
    inst.sockets.slice(0,hbExpCount(inst)).forEach(s=>{
      if(s.gem&&s.gem.kind==="qishu")n++;});
  });
  return Math.min(2,n);
}
const hbPrevCastQishu=castQishu;
castQishu=function(slot){
  if(!G)return hbPrevCastQishu(slot);
  const before=G.qishuCds[slot]||0,jingBefore=G.jingqi;
  hbPrevCastQishu(slot);
  if(before<=0&&G.qishuCds[slot]>0){
    const n=hbExpQishuCount();
    if(n>0){
      G.qishuCds[slot]=Math.max(5,G.qishuCds[slot]*Math.pow(.88,n));
      if(G.qishuCdMax)G.qishuCdMax[slot]=G.qishuCds[slot];
      G.jingqi=clamp(G.jingqi+(jingBefore-G.jingqi)*.10*n,0,100);
    }
  }
};
/* ---------- 流派資源共用池（同勁路雙武學，一套累積另一套花費） ---------- */
const HB_POOLS={
 feng:[["maRes","endurance"],["maRes","qiangshi"],["kg","zhanxueDao"]],
 zhong:[["maRes","fenglei"],["kg","jiehuDao"]],
 ji:[["ma2","yehuo"],["ma2","kuangyin"],["ma2","canhong"]],
 rou:[["ma2","dew"],["ma2","fanhua"]]};
function hbPoolGet(ref){
  const o=ref[0],k=ref[1];
  if(o==="maRes")return G.maRes?G.maRes[k]||0:0;
  if(o==="ma2")return G.ma2?G.ma2.res[k]||0:0;
  if(o==="kg")return window.KG?KG.res[k]||0:0;
  return 0;
}
function hbPoolSet(ref,v){
  const o=ref[0],k=ref[1];
  if(o==="maRes"&&G.maRes)G.maRes[k]=v;
  else if(o==="ma2"&&G.ma2)G.ma2.res[k]=v;
  else if(o==="kg"&&window.KG)KG.res[k]=v;
}
function hbSharedInfo(){
  /* 呼應層覆寫版（指定配對單一真相）優先：本層在 IIFE 內，
     後層只能覆寫 window 屬性，內部呼叫須委派過去，否則舊
     同勁路全同步仍在跑、扣費被 max 同步補回 */
  if(!window._hbDelegating&&window.hbSharedInfo&&
     window.hbSharedInfo!==hbSharedInfo){
    window._hbDelegating=true;
    try{return window.hbSharedInfo();}
    finally{window._hbDelegating=false;}
  }
  if(!G)return null;
  const st=styleInfo();
  if(!st.active)return null;
  const a=maArtForSlot(0),b=maArtForSlot(1);
  if(!a||!b)return null;
  return {path:st.path,arts:[a,b],refs:HB_POOLS[st.path]||[],
    value:G.hbPool?G.hbPool.value:null};
}
function hbSyncPool(){
  if(window.hbSyncPool&&window.hbSyncPool!==hbSyncPool)
    return window.hbSyncPool();
  if(!G)return;
  const info=hbSharedInfo();
  if(!info||!info.refs.length){G.hbPool=null;return;}
  const key=info.path+":"+info.arts.map(a=>a.id).join("+");
  if(!G.hbPool||G.hbPool.key!==key){
    const v=Math.max.apply(null,info.refs.map(hbPoolGet));
    G.hbPool={key:key,value:clamp(v,0,100)};
  }else{
    let delta=0;
    info.refs.forEach(ref=>{delta+=hbPoolGet(ref)-G.hbPool.value;});
    G.hbPool.value=clamp(G.hbPool.value+delta,0,100);
  }
  info.refs.forEach(ref=>hbPoolSet(ref,G.hbPool.value));
}
const hbPrevResInfo=maResInfo;
maResInfo=function(art){
  const r=hbPrevResInfo(art);
  if(!G||!r)return r;
  const info=hbSharedInfo();
  if(info&&G.hbPool)
    r.text+=" · 流派共用池 "+Math.floor(G.hbPool.value)+"/100（"+
      info.arts.map(a=>a.name).join("⇄")+"）";
  return r;
};
/* ---------- 感知同鍵條件變形 ---------- */
function hbPerceptState(art){
  if(!window._hbDelegating&&window.hbPerceptState&&
     window.hbPerceptState!==hbPerceptState){
    window._hbDelegating=true;
    try{return window.hbPerceptState(art);}
    finally{window._hbDelegating=false;}
  }
  art=art||(G?maCurArt():null);
  const out={ready:false,kind:null,label:"",
    cond:art?art.moves.perception.condition:""};
  if(!G||!art)return out;
  const p=G.player,buff=G.maBuff||{},st=G.ma2,b2=st?st.buff:{};
  const air=G.enemies.some(e=>e.hp>0&&e.z>60);
  if(G.perceptWindow>0)
    return {ready:true,kind:"deflect",label:"完美卸勢·感知反制",cond:out.cond};
  let specific=false;
  switch(art.id){
    case "wumingJian":specific=buff.shieldT>0;break;
    case "jiuhengJian":
      specific=G.enemies.some(e=>e.hp>0&&(e.bleedStacks||0)>=5);break;
    case "wumingQiang":
      specific=G.enemies.some(e=>e.hp>0&&e.root>0);break;
    case "jingshenQiang":specific=buff.tier>=3;break;
    case "fengleiQiang":
      specific=G.enemies.some(e=>e.hp>0&&e.tauntT>0);break;
    case "xuanfengQiang":case "quyeQiang":specific=buff.fengruiT>0;break;
    case "zhibiShan":specific=air;break;
    case "yaodianShan":specific=p.hp<maxHp()*.4;break;
    case "caoyeShan":
      specific=G.enemies.filter(e=>e.hp>0&&
        Math.hypot(e.x-p.x,e.y-p.y)<260).length>=3;break;
    case "chunseSan":specific=b2.umbrellaT>0&&air;break;
    case "yinhunSan":
      specific=G.enemies.some(e=>e.hp>0&&e.exhausted>0);break;
    case "youchunSan":specific=!!(st&&st.phantom);break;
    case "sangouDao":
      specific=b2.yehuoFormT>0||(st&&st.res.yehuo>=80);break;
    case "duanshuiDao":case "xuanshenQuan":specific=b2.mingdingT>0;break;
    case "youchenBiao":specific=!!(st&&st.res.enzipai>=3);break;
    case "xingyunBiao":
      specific=G.enemies.some(e=>e.hp>0&&(e.luopoT||0)>0);break;
    case "suotianBiao":
      specific=G.enemies.some(e=>e.hp>0&&e.boss&&
        e.hp<e.maxHp*.5&&!e.ma2Broken);break;
    case "chuixiangQuan":specific=!!(st&&st.res.tianzhi>=5);break;
    case "jiehuDao":specific=buff.shieldT>0;break;
    case "pozhenDao":specific=!!(window.KG&&KG.ironOn);break;
    case "zhanxueDao":
      specific=!!(window.KG&&KG.res.zhanxueDao>=30);break;
  }
  if(specific)
    return {ready:true,kind:"art",
      label:"感知變形·"+art.moves.perception.name,cond:out.cond};
  const pool=G.hbPool?G.hbPool.value:0;
  const resFull=typeof maResInfo==="function"&&maResInfo(art).frac>=.99;
  if(pool>=100||resFull||(st&&(st.res.enzipai>=3||st.res.tianzhi>=5)))
    return {ready:true,kind:"resource",label:"資源滿·感知變形",cond:out.cond};
  if(air)
    return {ready:true,kind:"air",label:"敵人浮空·感知變形",cond:out.cond};
  const marked=G.enemies.some(e=>e.hp>0&&((e.bleedStacks||0)>=5||
    (e.luopoT||0)>0||e.root>0||e.tauntT>0||e.exhausted>0));
  if(marked)
    return {ready:true,kind:"mark",label:"標記敵人·感知變形",cond:out.cond};
  const cross=b2.umbrellaT>0||b2.ratT>0||b2.windwallT>0||b2.waterManT>0||
    buff.fengruiT>0||buff.shieldT>0||b2.mingdingT>0||b2.yehuoFormT>0||
    (st&&st.phantom);
  if(cross)
    return {ready:true,kind:"cross",label:"跨武器狀態·感知變形",cond:out.cond};
  return out;
}
function hbCastPercept(){
  if(!window._hbDelegating&&window.hbCastPercept&&
     window.hbCastPercept!==hbCastPercept){
    window._hbDelegating=true;
    try{return window.hbCastPercept();}
    finally{window._hbDelegating=false;}
  }
  if(!G||G.dead||G.paused)return false;
  const art=maCurArt(),ps=hbPerceptState(art);
  if(G.perceptWindow>0){doDerive();return true;}
  if(!ps.ready){
    toast("感知「<b>"+art.moves.perception.name+"</b>」："+
      art.moves.perception.condition+
      "（資源滿/浮空標記/完美卸勢/跨武器狀態亦可同鍵變形）");
    return false;
  }
  if(G.time<(G.hbPerceptCdUntil||0)){
    floater(G.player.x,G.player.y-70,"感知變形冷卻中","#e8c8f7",14);
    return false;
  }
  G.hbPerceptCdUntil=G.time+4;
  const p=G.player;
  const target=G.enemies.filter(e=>e.hp>0).sort((a,b)=>
    ((b.z>60?1:0)-(a.z>60?1:0))||
    (Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)))[0];
  if(target)
    dashBelt(clamp(target.x-p.x,-230,230),clamp(target.y-p.y,-80,80),.2);
  ghostAt(p.x,p.y,p.z,p.faceSign);
  airRing(p.x,p.y,p.z+60,84,"#7fd8b8",.55);
  maSwing({angle:target?Math.atan2(target.y-p.y,target.x-p.x):
      (p.faceSign>0?0:Math.PI),
    arc:160,range:curWeapon().def.range+48,dmgMult:1.75,postureMult:2.3,
    critForce:true,flow:10,tags:["近戰","卸勢"],fxKind:"derive",
    fxPower:.85,fxEmpowered:true},{perception:true});
  floater(p.x,p.y-56,ps.label+"！","#7fd8b8",18);
  G.hbLastPercept={kind:ps.kind,label:ps.label,art:art.id,at:G.time};
  updateHud();
  return true;
}
const hbPrevBuildSkillBar=buildSkillBar;
buildSkillBar=function(){
  hbPrevBuildSkillBar();
  if(!G)return;
  const b=document.querySelector('#skillBar [data-slot="percept"]');
  if(b){
    const nb=b.cloneNode(true);
    b.parentNode.replaceChild(nb,b);
    nb.addEventListener("pointerdown",function(e){
      e.preventDefault();hbCastPercept();});
  }
};
const hbPrevUpdateSkillBar=updateSkillBar;
updateSkillBar=function(){
  hbPrevUpdateSkillBar();
  if(!G)return;
  hbSyncPool();
  const now=G.time;
  const dt=G.hbLastTick?Math.min(.1,now-G.hbLastTick):0;
  G.hbLastTick=now;
  if(dt>0&&!G.paused){
    const agg=hbFnAgg(),b2=G.ma2?G.ma2.buff:{};
    const stateOn=b2.yehuoFormT>0||b2.dmgBuffT>0||b2.zanghuaT>0||
      (G.maBuff&&G.maBuff.shieldT>0)||b2.waterManT>0;
    if(agg.heal>0&&stateOn&&G.player.hp<maxHp())
      G.player.hp=Math.min(maxHp(),G.player.hp+agg.heal*dt*.25);
  }
  const art=maCurArt();
  if(!art)return;
  const ps=hbPerceptState(art);
  document.querySelectorAll("#skillBar [data-slot]").forEach(b=>{
    const slot=b.dataset.slot;
    if(slot==="percept"){
      b.classList.toggle("ready",ps.ready);
      b.classList.toggle("hb-percept-on",ps.ready);
      const nm=b.querySelector(".nm");
      const nmTxt=ps.ready?
        art.moves.perception.name+"·變形":art.moves.perception.name;
      if(nm&&nm.textContent!==nmTxt)nm.textContent=nmTxt;
      let stEl=b.querySelector(".kg-state");
      if(!stEl){stEl=document.createElement("span");
        stEl.className="kg-state";b.appendChild(stEl);}
      const txt=G.time<(G.hbPerceptCdUntil||0)?
        "變形冷卻 "+Math.ceil((G.hbPerceptCdUntil)-G.time)+"s":
        (ps.ready?ps.label:"");
      if(stEl.textContent!==txt)stEl.textContent=txt;
      const ttl="感知「"+art.moves.perception.name+"」條件："+
        art.moves.perception.condition+
        "；同鍵變形：資源滿/敵人浮空標記/完美卸勢/跨武器狀態時點按施展變形（冷卻 4 秒）";
      if(b.title!==ttl)b.title=ttl;
    }
    if(slot==="swap"){
      const info=hbSharedInfo();
      if(info&&G.hbPool){
        let res=b.querySelector(".res");
        if(!res){res=document.createElement("span");
          res.className="res";b.appendChild(res);}
        const t="共用池 "+Math.floor(G.hbPool.value)+"/100";
        const nt=res.textContent.indexOf("共用池")<0?
          (res.textContent?res.textContent+" · ":"")+t:
          res.textContent.replace(/共用池 \d+\/100/,t);
        if(res.textContent!==nt)res.textContent=nt;
      }
    }
  });
};
/* ---------- 構築介面：以武學為中心 ---------- */
let hbSel=null; /* {zone:'core'|'exp'|'belt',slot:0|1,idx} */
const HB_CORE_SLOTS=[{key:"martial",kind:"martial",label:"武學寶石槽"},
 {key:"support",kind:"support",label:"輔助槽一",sub:0},
 {key:"support",kind:"support",label:"輔助槽二",sub:1},
 {key:"xinfa",kind:"xinfa",label:"心法槽"}];
function hbCoreGemAt(sel){
  const art=maArtForSlot(sel.slot);
  if(!art)return null;
  const lo=hbLoadout(art.id),def=HB_CORE_SLOTS[sel.idx];
  return def.key==="support"?lo.support[def.sub]:lo[def.key];
}
function hbSetCoreGem(sel,gem){
  const art=maArtForSlot(sel.slot),lo=hbLoadout(art.id),def=HB_CORE_SLOTS[sel.idx];
  if(def.key==="support")lo.support[def.sub]=gem;
  else lo[def.key]=gem;
}
function hbSelGem(sel){
  if(sel.zone==="core")return hbCoreGemAt(sel);
  if(sel.zone==="exp"){
    const inst=maSlotInst(sel.slot);
    return inst&&inst.sockets[sel.idx]?inst.sockets[sel.idx].gem:null;
  }
  return G.belt.sockets[sel.idx]?G.belt.sockets[sel.idx].gem:null;
}
function hbSelSetGem(sel,gem){
  if(sel.zone==="core")hbSetCoreGem(sel,gem);
  else if(sel.zone==="exp")maSlotInst(sel.slot).sockets[sel.idx].gem=gem;
  else G.belt.sockets[sel.idx].gem=gem;
}
function hbFit(sel,gem){
  const reasons=[],warnings=[];
  const art=maArtForSlot(sel.slot),inst=maSlotInst(sel.slot),d=gemDef(gem);
  if(sel.zone==="core"){
    const need=HB_CORE_SLOTS[sel.idx].kind;
    if(gem.kind!==need)reasons.push("類別不合·此槽為"+KIND_NAME[need]);
    if(gem.kind==="martial"&&art&&inst&&!gemAllowed(d,WBY[inst.wid]))
      reasons.push("武器不合·限制："+allowText(d));
    if(d.path&&art&&d.path!==art.path)
      warnings.push("勁路不合·"+PATHS[d.path].name+"≠武學"+
        PATHS[art.path].name+"，效果 65%");
  }else if(sel.zone==="exp"){
    if(gem.kind!=="support"&&gem.kind!=="qishu")
      reasons.push("類別不合·擴充槽只鑲輔助/奇術（武學/心法進核心槽）");
    const s=inst&&inst.sockets[sel.idx];
    if(s&&s.corrupted&&s.gem)reasons.push("腐化鎖定·不可替換");
    if(s&&s.corrupted&&!s.gem)
      warnings.push("腐化插槽·鑲入後鎖定不可卸（等級+2、效果+50%）");
    if(s&&s.shape==="pentagon")warnings.push("☆萬象擴充槽·效果 +20%");
  }else{
    if(gem.kind!=="qishu"&&gem.kind!=="support")
      reasons.push("類別不合·腰帶只鑲奇術/輔助");
  }
  if(gem.shape==="pentagon")warnings.push("☆萬象寶石·效果 +20%");
  if(gem.level>G.level+3)warnings.push("等級需求未滿·效果打折");
  if(gem.kind==="support"&&art){
    if(hbSupportUseless(d,art))
      warnings.push("⚠ 對「"+art.name+"」全招無效（標籤/功能皆不吻合）");
    const lo=hbLoadout(art.id);
    if(lo.support.some(g=>g&&g.defId===gem.defId))
      warnings.push("已鑲同名輔助於核心槽");
  }
  return {ok:reasons.length===0,reasons:reasons,warnings:warnings};
}
function hbPreview(sel,gem){
  const art=maArtForSlot(sel.slot),d=gemDef(gem),parts=[];
  if(gem.kind==="support"&&art){
    const eff=hbFnEffectsFor(d,art).filter(e=>e.effective);
    const intents=hbIntents(d).map(i=>HB_INTENT_NAME[i]).join("/");
    parts.push("功能轉譯"+(intents?"（"+intents+"）":"")+"："+
      (eff.length?eff.map(e=>e.label+"「"+e.move+"」["+e.fnLabel+"] "+e.text)
        .join("；"):"⚠ 全招無效"));
    const cyc=[];
    if(d.mods.innerGain||d.mods.flowGain)
      cyc.push("命中回內力/流派資源，"+art.resource.name+"循環加速");
    if(d.mods.cdMult&&d.mods.cdMult<1)
      cyc.push("冷卻縮減，"+art.resource.name+"花費頻率提升");
    if(d.mods.costMult&&d.mods.costMult>1)
      cyc.push("內力消耗 +"+Math.round((d.mods.costMult-1)*100)+"%，留意資源節奏");
    if(hbIntents(d).indexOf("duration")>=0)
      cyc.push("狀態/召喚維持延長，資源花費間隔拉長");
    parts.push("資源循環「"+art.resource.name+"」："+
      (cyc.join("；")||"不改變資源循環，改招式形態/數值"));
    const counts=hbResonanceCountsRaw();
    parts.push(GEM_CATS[d.cat].name+"共鳴計數目前 "+counts[d.cat]+
      "（2 顆觸發質變、3 顆大成；同類每顆效果 +6%）");
  }
  if(gem.kind==="martial"&&art)
    parts.push("秘技綁「"+art.name+"」配裝，插入連段取消窗（5 鍵），標籤 "+
      (GEM_KIND_TAGS[d.kind]||[]).join("/")+"，受核心＋擴充輔助支援；換武學自動切換");
  if(gem.kind==="xinfa"&&art)
    parts.push("心法綁「"+art.name+"」配裝保存："+d.desc);
  if(gem.kind==="qishu")
    parts.push(sel.zone==="exp"?
      "擴充奇術：奇術冷卻 -12%、精氣消耗 -10%（上限兩顆）":
      "腰帶奇術 Z/X 施展，精氣 "+d.cost+" · 冷卻 "+d.cd+"s");
  return parts.join("。");
}
function hbSocketBtn(sel,label,gem,sub,extraCls){
  const isSel=hbSel&&hbSel.zone===sel.zone&&hbSel.slot===sel.slot&&
    hbSel.idx===sel.idx;
  const d=gem?gemDef(gem):null;
  return "<button class=\"socket hb-socket "+(isSel?"sel":"")+" "+
    (extraCls||"")+"\" data-hbsocket=\""+sel.zone+":"+sel.slot+":"+sel.idx+"\" "+
    "aria-label=\""+label+(gem?"，已鑲 "+d.name:"，空槽")+"\">"+
    "<span class=\"hb-slot-label\">"+label+"</span>"+
    (gem?"<span class=\"gem-ic\">"+gemIconHtml(gem.kind,"")+"</span><b>"+
      SHAPES[gem.shape]+" "+d.name+"</b><small>Lv."+gem.level+
      (gem.rarity&&gem.rarity!=="common"?" · "+RARITY_GEM[gem.rarity]:"")+
      (gem.kind==="support"?" · "+GEM_CATS[d.cat].name+
        " · "+hbIntents(d).map(i=>HB_INTENT_NAME[i]).join("/"):"")+
      "</small>"
     :"<span class=\"gem-ic\" style=\"opacity:.35\">空</span><small>點選後過濾可鑲寶石</small>")+
    (sub?"<small>"+sub+"</small>":"")+"</button>";
}
function hbArtCardHtml(slot){
  const art=maArtForSlot(slot),inst=maSlotInst(slot);
  if(!art||!inst)return "";
  const lo=hbLoadout(art.id);
  const coreBtns=HB_CORE_SLOTS.map((def,i)=>{
    const g=def.key==="support"?lo.support[def.sub]:lo[def.key];
    return hbSocketBtn({zone:"core",slot:slot,idx:i},
      def.label+" "+SHAPES[KIND_SHAPE[def.kind]],g,
      def.key==="martial"?"秘技 5 鍵 · 插入連段":
      def.key==="xinfa"?"綁武學配裝":"作用全招式（標籤/功能）");
  }).join("");
  const expN=hbExpCount(inst);
  const expBtns=inst.sockets.slice(0,expN).map((s,i)=>
    hbSocketBtn({zone:"exp",slot:slot,idx:i},
      "擴充槽 "+SHAPES[s.shape]+(s.shape==="pentagon"?"萬象+20%":""),
      s.gem,
      s.corrupted?"腐化鎖定":"額外輔助/奇術 · 綁裝備",
      (inst.trait||s.shape==="pentagon"?"legendary":"")+
      (s.corrupted?" corrupted":""))).join("");
  const free=typeof freeSupportDef==="function"?freeSupportDef(inst):null;
  return "<div class=\"build-sec hb-art-card\"><h4>"+
    (slot===0?"主":"副")+"武學「"+art.name+"」核心插槽"+
    "<small> "+PATHS[art.path].name+"勁路 · 資源「"+art.resource.name+
    "」· 配裝綁武學保存，換武學自動切換</small></h4>"+
    "<div class=\"socket-row\">"+coreBtns+"</div>"+
    "<h4 style=\"margin-top:10px\">裝備擴充 · "+inst.name+
    "<small> 擴充槽 "+expN+" 孔（稀有度開啟，換裝備不動核心 build）</small></h4>"+
    (expN?"<div class=\"socket-row\">"+expBtns+"</div>":
      "<p style=\"color:var(--ink2);font-size:13px\">此裝備未開啟擴充槽——稀有度提升開啟（0→2 孔，傳奇特性可增至 3 孔）。</p>")+
    (inst.trait?"<div class=\"trait-banner "+(inst.trait==="corrupted"?"corrupt":"")+
      "\">☆傳奇插槽「"+TRAIT_INFO[inst.trait].name+"」——"+traitDesc(inst)+
      " · <span title=\"文法寶石改變鍵位功能，下一批實作\">文法槽預留</span></div>":"")+
    (free?"<span class=\"free-support\">☆免費支援：「"+free.name+"」Lv."+
      (inst.freeSupportLv||3)+" 視同已鑲，支援該武學全招式</span>":"")+
    "</div>";
}
function hbRenderBag(){
  const wrap=$("#gemBagWrap");
  if(!wrap||!G)return;
  const sel=hbSel;
  const entries=G.gemBag.map((g,i)=>({g:g,i:i,fit:sel?hbFit(sel,g):null}));
  const total=entries.length;
  const fitCount=entries.filter(e=>e.fit&&e.fit.ok).length;
  let shown=entries.filter(e=>{
    if(gemFilter.onlyFit&&sel&&!e.fit.ok)return false;
    if(gemFilter.kind!=="all"&&e.g.kind!==gemFilter.kind)return false;
    if(gemFilter.path!=="all"){
      const d=gemDef(e.g);
      if(gemFilter.path.indexOf("path:")===0&&d.path!==gemFilter.path.slice(5))return false;
      if(gemFilter.path.indexOf("cat:")===0&&
        !(e.g.kind==="support"&&d.cat===gemFilter.path.slice(4)))return false;
    }
    if(gemFilter.search&&
      gemSearchText(e.g).indexOf(gemFilter.search.toLowerCase())<0)return false;
    return true;
  });
  const rarRank={legendary:3,rare:2,common:1};
  shown.sort((a,b)=>{
    if(gemFilter.sort==="level")return b.g.level-a.g.level;
    if(gemFilter.sort==="rarity")
      return (rarRank[b.g.rarity]||1)-(rarRank[a.g.rarity]||1)||b.g.level-a.g.level;
    if(gemFilter.sort==="kind")
      return a.g.kind.localeCompare(b.g.kind)||b.g.level-a.g.level;
    const fa=a.fit?(a.fit.ok?0:1):0,fb=b.fit?(b.fit.ok?0:1):0;
    return fa-fb||((a.fit?a.fit.warnings.length:0)-(b.fit?b.fit.warnings.length:0))||
      (rarRank[b.g.rarity]||1)-(rarRank[a.g.rarity]||1)||b.g.level-a.g.level;
  });
  const countEl=$("#gemFilterCount");
  if(countEl)countEl.textContent=sel?
    "可鑲 "+fitCount+" / 共 "+total+" 顆"+
    (gemFilter.onlyFit?"（不可鑲已隱藏）":"（不可鑲灰階置底）")+
    " · 顯示 "+shown.length:"共 "+total+" 顆——先點選插槽";
  if(!shown.length){
    wrap.innerHTML="<p style=\"color:var(--ink2);line-height:1.8\">目前過濾下沒有寶石。"+
      (total&&gemFilter.onlyFit?
        "此插槽可鑲 "+fitCount+" 顆——<button class=\"small-btn\" id=\"showAllGemsBtn\">顯示全部（含不可鑲原因）</button>":
        "精英、Boss、寶箱、偷師與兵器庫商店可獲得寶石。")+"</p>";
    const b=$("#showAllGemsBtn");
    if(b)b.onclick=function(){gemFilter.onlyFit=false;openGems();};
    return;
  }
  wrap.innerHTML=shown.map(function(entry){
    const g=entry.g,i=entry.i,fit=entry.fit,d=gemDef(g);
    const cat=g.kind==="support"?
      "<span style=\"color:"+GEM_CATS[d.cat].color+"\">"+GEM_CATS[d.cat].name+"</span> · ":"";
    const restrict=g.kind==="martial"?
      "<small>秘技標籤 "+(GEM_KIND_TAGS[d.kind]||[]).join("/")+" · 限制："+allowText(d)+"</small>":
      g.kind==="support"?
      "<small>標籤 "+supportTagsOf(d.id).join("/")+" · 功能意圖 "+
        hbIntents(d).map(x=>HB_INTENT_NAME[x]).join("/")+"</small>":"";
    const tags=fit?(fit.ok?"<span class=\"ok-tag\">可鑲 ✓</span>":"")+
      fit.reasons.map(r=>"<span class=\"reason\">"+r+"</span>").join("")+
      fit.warnings.map(w=>"<span class=\"warn\">"+w+"</span>").join(""):"";
    const preview=sel&&fit&&fit.ok?hbPreview(sel,g):"";
    return "<button class=\"gem-chip "+(fit&&!fit.ok?"incompat":"")+
      "\" data-baggem=\""+i+"\" "+(fit&&!fit.ok?"disabled":"")+
      " style=\""+(g.rarity==="legendary"?"border-color:#b3392b;background:#fdf0e8":
        g.rarity==="rare"?"border-color:#a87c2f;background:#fdf6e0":"")+"\""+
      " title=\""+d.name+"｜"+shapeLabel(g.shape)+"｜"+(d.desc||"")+"\">"+
      gemIconHtml(g.kind)+"<b>"+SHAPES[g.shape]+" "+d.name+"</b> Lv."+g.level+
      (g.rarity&&g.rarity!=="common"?
        " <span style=\"color:"+(g.rarity==="legendary"?"#b3392b":"#a87c2f")+
        ";font-weight:900\">"+RARITY_GEM[g.rarity]+"</span>":"")+
      (g.shape==="pentagon"?" <span style=\"color:#8a5f1f;font-weight:900\">☆萬象+20%</span>":"")+
      "<small>"+cat+KIND_NAME[g.kind]+
      (d.path?" · "+PATHS[d.path].name+"勁路":"")+" · "+shapeLabel(g.shape)+"</small>"+
      "<small>"+(d.desc||"")+"</small>"+restrict+
      "<small>"+gemShapeNote(g)+" · 經驗 "+g.xp+"/"+(g.level*8)+"</small>"+
      "<span>"+tags+"</span>"+
      (preview?"<span class=\"preview\"><b>預覽</b> "+preview+"</span>":"")+
      "</button>";
  }).join("");
  wrap.querySelectorAll("[data-baggem]").forEach(b=>b.onclick=function(){
    if(!hbSel){toast("先點選一個插槽，再選寶石鑲嵌。");return;}
    const gem=G.gemBag[+b.dataset.baggem];
    const fit=hbFit(hbSel,gem);
    if(!fit.ok){toast("不可鑲："+fit.reasons.join("；"));return;}
    const old=hbSelGem(hbSel);
    if(old)G.gemBag.push(old);
    hbSelSetGem(hbSel,gem);
    G.gemBag.splice(+b.dataset.baggem,1);
    refreshGemState();buildGemBar();buildQishuBar();updateHud();
    const counts=hbResonanceCountsRaw();
    const active=Object.keys(counts).filter(c=>counts[c]>=2)
      .map(c=>GEM_CATS[c].name+"共鳴");
    const art=maArtForSlot(hbSel.slot);
    toast("鑲嵌 <b>"+gemName(gem)+"</b>"+
      (hbSel.zone==="core"?"——綁「"+art.name+"」配裝保存":
       hbSel.zone==="exp"?"——裝備擴充槽":"——腰帶")+
      (active.length?"；"+active.join("、")+" 生效中":""));
    openGems();
  });
}
openGems=function(){
  if(!G)return;
  hbEnsure();
  G.paused=true;
  refreshGemState();
  if(!hbSel)hbSel={zone:"core",slot:G.activeSlot===1?1:0,idx:1};
  const counts=hbResonanceCountsRaw();
  const resHtml=Object.keys(GEM_CATS).map(c=>{
    const lv=G.resonance[c];
    return "<div class=\"chip "+(lv>0?"on":"")+"\" style=\"cursor:default\">"+
      "<b style=\"color:"+GEM_CATS[c].color+"\">"+GEM_CATS[c].name+"</b> "+
      counts[c]+"/3 "+"●".repeat(Math.min(3,counts[c]))+
      "○".repeat(Math.max(0,3-counts[c]))+
      "<small>"+(lv>=2?GEM_CATS[c].res3:lv>=1?GEM_CATS[c].res2:
        "湊滿 2 顆同類輔助觸發共鳴（質變招式）；同類每顆效果 +6%")+
      "</small></div>";
  }).join("");
  const selGem=hbSelGem(hbSel);
  const selArt=maArtForSlot(hbSel.slot);
  const selLabel=hbSel.zone==="core"?
    (hbSel.slot===0?"主":"副")+"武學「"+selArt.name+"」"+HB_CORE_SLOTS[hbSel.idx].label:
    hbSel.zone==="exp"?
    (hbSel.slot===0?"主":"副")+"裝備擴充槽 "+(hbSel.idx+1):
    "腰帶插槽 "+(hbSel.idx+1);
  const beltBtns=G.belt.sockets.map((s,i)=>
    hbSocketBtn({zone:"belt",slot:0,idx:i},
      "腰帶 "+SHAPES[s.shape],s.gem,
      i<2?"奇術 "+(i===0?"Z":"X")+" 鍵":"輔助支援全部奇術")).join("");
  const shared=hbSharedInfo();
  openModal(modalHead("構築 · 武學插槽",
    "核心插槽綁武學配裝保存（換武學自動切換）· 裝備擴充槽與傳奇特性 · 形狀不卡鑲嵌")+
  "<p style=\"font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0 0 6px\">"+
    "<b>插槽混合制</b>：主/副武學各一組核心插槽（1 武學寶石＋2 輔助＋1 心法）綁武學保存，"+
    "換武學自動切換各自配裝、換裝備不動核心 build；裝備給擴充槽（額外輔助/奇術）與傳奇特性"+
    "（等級+1、免費輔助、質變槽、萬象+20%、文法槽預留）。"+
    "<b>形狀只作類別標識</b>（○武學△輔助□心法◇奇術☆萬象效果+20%），洗形已移除；"+
    "<b>鏈結改共鳴計數</b>，輔助作用於該武學全部符合標籤/功能招式。"+
    "<b>寶石功能層</b>：同一顆輔助依招式功能轉譯（狀態延長/架勢反擊段/召喚頻率/引爆波次…），"+
    "卡片預覽逐招顯示。"+
    (shared?"<b>流派共用池</b>：「"+shared.arts.map(a=>a.name).join("⇄")+
      "」指定配對共用資源池 "+Math.floor(G.hbPool?G.hbPool.value:0)+
      "/100，一套累積另一套花費。":"裝備指定配對（斬雪⇄破陣/風雷⇄嗟夫/懸鋒⇄取月/斷水⇄懸身/藥典⇄引魂/春色⇄傘基礎）後共用資源池。")+
    "</p>"+
  "<div class=\"build-sec\"><h4>共鳴（輔助類別計數，含核心＋擴充＋免費支援）</h4>"+
    "<div class=\"chip-row\">"+resHtml+"</div></div>"+
  hbArtCardHtml(0)+hbArtCardHtml(1)+
  "<div class=\"build-sec\"><h4>腰帶 · 奇術（Z / X）</h4>"+
    "<div class=\"socket-row\">"+beltBtns+"</div></div>"+
  "<div class=\"sel-socket-panel\"><b>已選插槽</b>："+selLabel+
    (selGem?" · 已鑲「"+gemName(selGem)+"」":" · 空槽")+
    "<div class=\"row\">"+
    (selGem?"<button class=\"small-btn\" id=\"hbUnsocketBtn\">卸下「"+
      gemDef(selGem).name+"」</button>":"")+
    "<span style=\"color:var(--ink2);font-size:13px\">形狀不限制鑲嵌；☆萬象效果 +20%。"+
    "輔助對當前武學全招無效時卡片會警告。</span></div></div>"+
  "<div class=\"build-sec\"><h4>寶石袋（"+G.gemBag.length+
    "）——點選寶石鑲入已選插槽，卡片含逐招功能預覽</h4>"+
    "<div class=\"gem-filter\">"+
      "<button class=\"fit-toggle "+(gemFilter.onlyFit?"":"off")+
        "\" id=\"onlyFitBtn\" aria-pressed=\""+gemFilter.onlyFit+"\">"+
        (gemFilter.onlyFit?"✓ 只顯示可鑲":"顯示全部（含不可鑲）")+"</button>"+
      "<span class=\"kind-chips\" role=\"group\" aria-label=\"依類別過濾\">"+
        [["all","全部"],["martial","○武學"],["support","△輔助"],
         ["xinfa","□心法"],["qishu","◇奇術"]]
        .map(([k,label])=>"<button data-kindfilter=\""+k+"\" class=\""+
          (gemFilter.kind===k?"on":"")+"\">"+label+"</button>").join("")+
      "</span>"+
      "<label>勁路/類別 <select id=\"gemPathFilter\">"+
        "<option value=\"all\">全部</option>"+
        Object.keys(PATHS).map(p=>"<option value=\"path:"+p+"\" "+
          (gemFilter.path==="path:"+p?"selected":"")+">"+PATHS[p].name+"勁路</option>").join("")+
        Object.keys(GEM_CATS).map(c=>"<option value=\"cat:"+c+"\" "+
          (gemFilter.path==="cat:"+c?"selected":"")+">"+GEM_CATS[c].name+"輔助</option>").join("")+
      "</select></label>"+
      "<label>排序 <select id=\"gemSort\">"+
        [["fit","契合優先"],["level","等級"],["rarity","稀有度"],["kind","類別"]]
        .map(([v,label])=>"<option value=\""+v+"\" "+
          (gemFilter.sort===v?"selected":"")+">"+label+"</option>").join("")+
      "</select></label>"+
      "<input type=\"search\" id=\"gemSearch\" placeholder=\"搜尋寶石名/標籤/效果…\" value=\""+
        gemFilter.search.replace(/"/g,"&quot;")+"\" aria-label=\"搜尋寶石\">"+
      "<span class=\"filter-count\" id=\"gemFilterCount\"></span>"+
    "</div><div class=\"gem-bag\" id=\"gemBagWrap\"></div></div>");
  hbRenderBag();
  document.querySelectorAll("[data-hbsocket]").forEach(b=>b.onclick=function(){
    const parts=b.dataset.hbsocket.split(":");
    hbSel={zone:parts[0],slot:+parts[1],idx:+parts[2]};
    selectedSocket={where:hbSel.zone==="belt"?"belt":hbSel.slot===0?"main":"sub",
      idx:hbSel.idx};
    openGems();
  });
  const un=$("#hbUnsocketBtn");
  if(un)un.onclick=function(){
    const g=hbSelGem(hbSel);
    if(!g)return;
    if(hbSel.zone==="exp"){
      const s=maSlotInst(hbSel.slot).sockets[hbSel.idx];
      if(s.corrupted){toast("腐化插槽已鎖定，不可卸下。");return;}
    }
    G.gemBag.push(g);
    hbSelSetGem(hbSel,null);
    refreshGemState();buildGemBar();buildQishuBar();updateHud();openGems();
  };
  const ofb=$("#onlyFitBtn");
  if(ofb)ofb.onclick=function(){gemFilter.onlyFit=!gemFilter.onlyFit;openGems();};
  document.querySelectorAll("[data-kindfilter]").forEach(b=>b.onclick=function(){
    gemFilter.kind=b.dataset.kindfilter;openGems();});
  const pf=$("#gemPathFilter");
  if(pf)pf.onchange=function(){gemFilter.path=pf.value;hbRenderBag();};
  const gs=$("#gemSort");
  if(gs)gs.onchange=function(){gemFilter.sort=gs.value;hbRenderBag();};
  const search=$("#gemSearch");
  if(search)search.oninput=function(){gemFilter.search=search.value;hbRenderBag();};
};
const hbGemBtn=$("#gemBtn");
if(hbGemBtn)hbGemBtn.onclick=openGems;
/* 構築面板：武學配裝摘要置頂 */
function hbBuildSummaryHtml(){
  if(!G)return "";
  hbEnsure();
  const line=slot=>{
    const art=maArtForSlot(slot),inst=maSlotInst(slot);
    if(!art)return "";
    const lo=hbLoadout(art.id);
    const names=[lo.martial,lo.support[0],lo.support[1],lo.xinfa]
      .map(g=>g?gemDef(g).name:"空").join(" · ");
    const exp=inst?inst.sockets.slice(0,hbExpCount(inst))
      .map(s=>s.gem?gemDef(s.gem).name:"空").join(" · "):"";
    return "<div><b>"+(slot===0?"主":"副")+"武學「"+art.name+"」</b> 核心："+
      names+(exp?"<br><small>裝備擴充（"+inst.name+"）："+exp+
      (inst.trait?" · ☆"+TRAIT_INFO[inst.trait].name:"")+"</small>":"")+"</div>";
  };
  const shared=hbSharedInfo();
  const counts=hbResonanceCountsRaw();
  const res=Object.keys(counts).filter(c=>counts[c]>=2)
    .map(c=>GEM_CATS[c].name+"共鳴×"+counts[c]).join("、");
  return "<div class=\"build-sec hb-build-sec\"><h4>武學構築（核心插槽綁武學）</h4>"+
    "<div style=\"font-size:13.5px;line-height:1.85\">"+line(0)+line(1)+
    (shared?"<div>流派共用池 "+Math.floor(G.hbPool?G.hbPool.value:0)+
      "/100（一套累積、另一套花費）</div>":"")+
    (res?"<div>"+res+" 生效中</div>":"")+
    "</div><div class=\"shop-row\"><button class=\"small-btn red\" id=\"hbOpenGemsBtn\">"+
    "開啟武學插槽（寶石）</button></div></div>";
}
const hbPrevOpenBuild=openBuild;
openBuild=function(){
  hbPrevOpenBuild();
  if(!G)return;
  const box=$("#modalBox");
  if(!box||box.querySelector(".hb-build-sec"))return;
  const div=document.createElement("div");
  div.innerHTML=hbBuildSummaryHtml();
  const head=box.querySelector(".modal-head");
  if(head&&head.nextSibling)box.insertBefore(div.firstChild,head.nextSibling);
  else box.appendChild(div.firstChild);
  const b=$("#hbOpenGemsBtn");
  if(b)b.onclick=openGems;
};
/* 說明/圖鑑/招式面板：構築地基說明 */
function hbSectionHtml(){
  return "<div class=\"build-sec hb-sec\"><h4>構築地基 · 插槽混合制 × 寶石功能層 × 共用池 × 感知變形</h4>"+
  "<p style=\"font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0\">"+
  "<b>核心插槽綁武學</b>：主/副武學各 1 武學寶石＋2 輔助＋1 心法，配裝隨武學保存，"+
  "換武學自動切換、換裝備不動核心 build；裝備給擴充槽（額外輔助/奇術）與傳奇特性"+
  "（等級+1、免費輔助、質變槽、萬象+20%、文法槽預留）。形狀只作類別標識，洗形移除；"+
  "鏈結改<b>共鳴計數</b>（同類 2 顆質變、3 顆大成、每顆效果 +6%），"+
  "輔助作用於該武學全部符合標籤/功能招式。<br>"+
  "<b>寶石功能層</b>：同一顆輔助依招式功能轉譯——持續延長在狀態招延長狀態、"+
  "在召喚招延長存活；連環在架勢招加反擊段、在引爆招加波次；回復在卸勢成功時回氣；"+
  "霸體在狀態/架勢施展時護體。鑲嵌卡片逐招預覽，對全招無效會警告。<br>"+
  "<b>流派資源共用</b>：指定配對雙武學共用資源池（斬雪⇄破陣、風雷⇄嗟夫、懸鋒⇄取月、斷水⇄懸身、藥典⇄引魂、春色⇄傘基礎），一套累積、另一套花費，"+
  "易武連段有經濟學（恩字牌/天志本就共用）。<br>"+
  "<b>感知同鍵變形</b>：資源滿、敵人浮空/標記、完美卸勢、跨武器狀態時，"+
  "感知格變形亮起，點按施展變形招（冷卻 4 秒），招式列顯示變形狀態。</p></div>";
}
function hbAppendSection(){
  const box=document.querySelector("#modalBox");
  if(!box||box.querySelector(".hb-sec"))return;
  const div=document.createElement("div");
  div.innerHTML=hbSectionHtml();
  box.appendChild(div.firstChild);
}
const hbPrevHelp=openHelp;
openHelp=function(){hbPrevHelp();hbAppendSection();};
const hbPrevCodex=openCodex;
openCodex=function(h){hbPrevCodex(h);hbAppendSection();};
const hbPrevMoves=openMoveList;
openMoveList=function(){hbPrevMoves();hbAppendSection();};
/* 換武學：配裝自動切換提示 */
const hbPrevSelectArt=maSelectArt;
maSelectArt=function(slot,artId,opts){
  const ok=hbPrevSelectArt(slot,artId,opts);
  if(ok&&G){
    hbEnsure();
    const lo=hbLoadout(artId);
    const names=[lo.martial,lo.support[0],lo.support[1],lo.xinfa]
      .filter(Boolean).map(g=>gemDef(g).name);
    toast("武學配裝自動切換：<b>"+MA_BY_ID[artId].name+"</b> 核心插槽"+
      (names.length?"「"+names.join("、")+"」":"（空，到「寶石」鑲嵌）")+
      "——裝備擴充槽不動核心 build。");
    refreshGemState();buildGemBar();
  }
  return ok;
};
/* 開局：舊寶石遷移 */
const hbPrevStart=startGame;
startGame=function(sectIdx){
  hbPrevStart(sectIdx);
  if(!G)return;
  hbMigrate();
  hbSyncPool();
  refreshGemState();buildGemBar();buildSkillBar();updateHud();
  setTimeout(function(){
    if(G&&!G.dead)toast(
      "<b>構築地基</b>：核心插槽綁武學（1 武學+2 輔助+1 心法，換武學自動切換配裝），"+
      "裝備只給擴充槽與傳奇特性；形狀不再卡鑲嵌（☆萬象 +20%），鏈結改共鳴計數。"+
      "同勁路雙武學共用資源池，感知同鍵變形看招式列。");
  },12500);
};
/* 樣式 */
(function(){
  const style=document.createElement("style");
  style.textContent=
   ".hb-socket .hb-slot-label{display:block;font-size:11px;letter-spacing:.08em;opacity:.75;font-weight:900}"+
   ".hb-art-card h4 small{font-weight:400;color:var(--ink2);font-size:12px}"+
   "#skillBar .skill-btn.hb-percept-on{outline:2px solid #7fd8b8;box-shadow:0 0 12px rgba(127,216,184,.65)}"+
   "#skillBar .skill-btn.slot.percept.ready{animation:none}"+
   "@media (max-width:640px){.hb-art-card .socket-row{flex-wrap:wrap}.hb-socket{min-height:64px}}";
  document.head.appendChild(style);
})();
/* 驗證掛鉤 */
window.WUXIA_HYBRID={
  loadout:function(artId){
    if(!G)return null;
    hbEnsure();
    const lo=hbLoadout(artId);
    const nm=g=>g?{name:gemDef(g).name,kind:g.kind,level:g.level,shape:g.shape}:null;
    return {martial:nm(lo.martial),support:lo.support.map(nm),xinfa:nm(lo.xinfa)};
  },
  coreOf:function(slot){
    const art=maArtForSlot(slot);
    return art?{art:art.id,loadout:window.WUXIA_HYBRID.loadout(art.id)}:null;
  },
  expansion:function(slot){
    const inst=maSlotInst(slot);
    if(!inst)return null;
    return {name:inst.name,rarity:inst.rarity,trait:inst.trait,
      expCount:hbExpCount(inst),
      gems:inst.sockets.slice(0,hbExpCount(inst))
        .map(s=>s.gem?gemDef(s.gem).name:null)};
  },
  migration:function(){return G?G.hbMigration||null:null;},
  fnEffects:function(defId,artId){
    const def=SUPPORT_GEMS.find(x=>x.id===defId);
    const art=MA_BY_ID[artId]||maCurArt();
    return def&&art?hbFnEffectsFor(def,art):null;
  },
  fnAgg:function(){return hbFnAgg();},
  useless:function(defId,artId){
    const def=SUPPORT_GEMS.find(x=>x.id===defId);
    const art=MA_BY_ID[artId]||maCurArt();
    return def&&art?hbSupportUseless(def,art):null;
  },
  sharedPool:function(){
    const info=hbSharedInfo();
    return info?{path:info.path,arts:info.arts.map(a=>a.id),
      value:G.hbPool?G.hbPool.value:null}:null;
  },
  percept:function(){return hbPerceptState();},
  castPercept:function(){return hbCastPercept();},
  resonance:function(){return hbResonanceCountsRaw();},
  activeSupports:function(){
    return hbActiveSupports().map(e=>({name:e.def.name,zone:e.zone,
      cat:e.def.cat,scale:+e.scale.toFixed(3)}));
  },
  state:function(){
    return G?{cur:maCurArt().id,other:maOtherArt().id,
      lastPercept:G.hbLastPercept||null,
      pool:window.WUXIA_HYBRID.sharedPool()}:null;
  }
};
/* 本層在 IIFE 內：匯出供呼應層覆寫（指定配對池/感知專屬變形），
   內部呼叫點已委派 window 覆寫版，否則覆寫永遠裝不上 */
window.hbSyncPool=hbSyncPool;window.hbSharedInfo=hbSharedInfo;
window.hbPerceptState=hbPerceptState;window.hbCastPercept=hbCastPercept;
})();
