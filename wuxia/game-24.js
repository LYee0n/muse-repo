
/* ================= 裝備套裝門檻（BUILD_SYSTEM_CORE §3 裝備層 / issue #13） =================
   DNF 異界式量變引發質變：四套（依勁路）× 2/4/6 件門檻，門檻只改形態/規則
   （蓄力檔位、派生觸發、護盾破裂、易武冷卻結構、召喚數量、感知窗），禁止純數值。
   件數來源：六個防具欄（衣甲/護腕/靴/頭巾/佩飾/護心）＋主/副武器套裝歸屬；
   散件傳奇武器（傳奇特性）與套裝並存，傳奇武器也可帶套裝歸屬計件。
   疊加：套裝質變與心法/寶石/共鳴取高不疊段數，溢出轉增傷/穿透
   （鋒銳 6 件三段劍氣常駐一道為範例；疾影 4 件與易武訣冷卻縮減取高、溢出轉易武增傷）。
   跨武學連段：鋒銳 4 件派生跨武學、疾影 4/6 件易武無冷卻開感知窗、
   重勢 6 件派生跨武學、柔控 6 件易武召流雲分身。文法寶石/連段實驗室不在本批。 */
(function(){
"use strict";
const ST_SETS={
 feng:{name:"鋒銳劍意",color:"#7fd8b8",theme:"蓄力檔位 × 派生連環 × 劍氣段數",
  tiers:{2:"蓄力檔位加速（蓄力時間 -30%）；蓄力招釋放開啟派生窗",
         4:"派生感應延長；派生窗中易武不消耗派生窗，副武學派生同步感應（跨武學連段）",
         6:"三段劍氣常駐一道（無名劍式蓄力劍氣至少兩道）；蓄力招追加一道劍意投射。與心法/三才/共鳴取高不疊段數，溢出轉增傷與穿透"}},
 zhong:{name:"重勢鎮嶽",color:"#d9a441",theme:"護盾循環 × 破裂反震 × 震地派生",
  tiers:{2:"卸勢成功凝聚鎮嶽護盾（吸收傷害 30，4 秒；護盾薄、易破裂觸發 4 件）",
         4:"護盾破裂反震周身（護盾被打掉六成或歸零即破裂，擊退＋削架勢）並開啟派生窗",
         6:"護盾存在時蓄力招改震地衝擊波並開派生窗；派生窗中易武保留派生（跨武學連段）"}},
 ji:{name:"疾影無痕",color:"#b98ae0",theme:"易武冷卻結構 × 連段段數 × 感知窗",
  tiers:{2:"易武保留輕擊連段段數，派生窗延長——連段不斷檔",
         4:"易武不耗冷卻（3.5 秒內連切第 3 次起恢復冷卻，防無限連切）；與易武訣冷卻縮減取高，溢出轉易武後增傷",
         6:"易武開啟感知變形窗並重置派生冷卻——跨武學感知/派生任選接續"}},
 rou:{name:"柔控流雲",color:"#4d9a82",theme:"卸勢化勁 × 脫手維持 × 召喚數量",
  tiers:{2:"卸勢成功化勁回流派資源並開啟派生窗",
         4:"脫手/召喚維持延長 50%；召喚存在期間派生窗不衰減至消失",
         6:"脫手召喚 +1：召喚時同步維持流雲分身周期攻擊周身；易武亦召分身（跨武學連段）"}}
};
const ST_SLOTS=[["armor","衣甲"],["wrist","護腕"],["boots","靴"],
 ["helm","頭巾"],["charm","佩飾"],["mirror","護心"]];
const ST_SLOT_NAME={};ST_SLOTS.forEach(s=>ST_SLOT_NAME[s[0]]=s[1]);
const ST_NAMES={
 feng:{armor:"青鋒勁裝",wrist:"劍意護腕",boots:"踏雪靴",helm:"青鋒巾",charm:"劍穗佩",mirror:"劍心護心"},
 zhong:{armor:"鎮嶽重甲",wrist:"鎮嶽護腕",boots:"不動靴",helm:"鎮嶽鐵盔",charm:"山嶽佩",mirror:"鎮嶽護心鏡"},
 ji:{armor:"無痕夜行衣",wrist:"疾影護腕",boots:"追風靴",helm:"影巾",charm:"無痕佩",mirror:"影心鏡"},
 rou:{armor:"流雲衫",wrist:"化勁護腕",boots:"凌波靴",helm:"流雲巾",charm:"雲紋佩",mirror:"流雲護心"}};
let stUidSeq=1;
function stSlotStats(slot,rarity){
  const r=rarity;
  if(slot==="armor")return{def:2+r*2,hp:20+r*18};
  if(slot==="wrist")return{dmgPct:.03+r*.025};
  if(slot==="boots")return{speedPct:.025+r*.02};
  if(slot==="helm")return{crit:.015+r*.012,hp:10+r*8};
  if(slot==="charm")return{dmgPct:.02+r*.02,crit:.01+r*.01};
  return{def:1+r,hp:30+r*22}; /* mirror */
}
function stMakeGear(setId,slot,rarity){
  return{uid:"st"+(stUidSeq++),slot:slot,setId:setId,rarity:rarity,
    name:ST_NAMES[setId][slot],stats:stSlotStats(slot,rarity)};
}
function stEnsure(){
  if(!G)return false;
  if(!G.gearBag){G.gearBag=[];G.gearEq={};
    G._stApplied={def:0,dmgPct:0,speedPct:0,crit:0,hp:0};}
  return true;
}
function stEquippedGear(){
  if(!stEnsure())return[];
  return ST_SLOTS.map(s=>G.gearBag.find(i=>i.uid===G.gearEq[s[0]])||null)
    .filter(Boolean);
}
function stCounts(){
  const c={feng:0,zhong:0,ji:0,rou:0};
  if(!G)return c;
  stEquippedGear().forEach(i=>{if(c[i.setId]!=null)c[i.setId]++;});
  [G.equippedUid,G.subUid].forEach(uid=>{
    const inst=G.inventory.find(i=>i.uid===uid);
    if(inst&&inst.setId&&c[inst.setId]!=null)c[inst.setId]++;});
  Object.keys(c).forEach(k=>c[k]=Math.min(6,c[k])); /* 門檻上限 6 件，超出不疊（取高） */
  return c;
}
function stTierOf(count){return count>=6?6:count>=4?4:count>=2?2:0;}
function stHas(setId,n){return G&&stCounts()[setId]>=n;}
function stNext(setId){
  const n=stCounts()[setId];
  return n<2?2:n<4?4:n<6?6:0;
}
function stSyncStats(){
  if(!stEnsure())return;
  const sum={def:0,dmgPct:0,speedPct:0,crit:0,hp:0};
  stEquippedGear().forEach(i=>Object.keys(i.stats).forEach(k=>sum[k]+=i.stats[k]));
  Object.keys(sum).forEach(k=>{
    G.gear[k]+=sum[k]-(G._stApplied[k]||0);});
  G._stApplied=sum;
  if(G.player)G.player.hp=Math.min(maxHp(),Math.max(1,G.player.hp));
}
function stStatsText(item){
  const s=item.stats,parts=[];
  if(s.def)parts.push("護甲 +"+s.def);
  if(s.hp)parts.push("氣血 +"+s.hp);
  if(s.dmgPct)parts.push("傷害 +"+Math.round(s.dmgPct*100)+"%");
  if(s.speedPct)parts.push("移速 +"+Math.round(s.speedPct*100)+"%");
  if(s.crit)parts.push("暴擊 +"+Math.round(s.crit*100)+"%");
  return parts.join(" · ");
}
function stPreferredSet(){
  const c=stCounts();
  const open=Object.keys(c).filter(k=>c[k]<6); /* 掉落避開已滿套裝 */
  if(!open.length)return G&&G.sect?G.sect.pathPref:"feng";
  const best=open.slice().sort((a,b)=>c[b]-c[a])[0];
  if(best&&c[best]>=2&&Math.random()<.65)return best;
  if(G&&G.sect&&open.indexOf(G.sect.pathPref)>=0&&Math.random()<.6)
    return G.sect.pathPref;
  return choice(open);
}
function stMissingSlot(setId){
  const worn=new Set(stEquippedGear().filter(i=>i.setId===setId).map(i=>i.slot));
  const missing=ST_SLOTS.map(s=>s[0]).filter(s=>!worn.has(s));
  return missing.length?choice(missing):choice(ST_SLOTS)[0];
}
function stGrant(setId,slot,rarity,source){
  stEnsure();
  const item=stMakeGear(setId,slot,rarity);
  G.gearBag.push(item);
  const c=stCounts()[setId];
  toast((source||"獲得套裝件")+"：<b class=\"rar-"+rarity+"\">"+item.name+"</b>（"+
    ST_SLOT_NAME[slot]+"）· 套裝「"+ST_SETS[setId].name+"」目前裝備 "+c+
    "/6 件——兵器庫裝備防具湊門檻。");
  updateHud();
  return item;
}
function stEquip(uid){
  stEnsure();
  const item=G.gearBag.find(i=>i.uid===uid);
  if(!item)return false;
  G.gearEq[item.slot]=uid; /* 原同欄裝備留在行囊 */
  stSyncStats();refreshGemState();updateHud();
  return true;
}
function stUnequip(slot){
  stEnsure();
  if(!G.gearEq[slot])return false;
  delete G.gearEq[slot];
  stSyncStats();refreshGemState();updateHud();
  return true;
}
/* ---------- 武器套裝歸屬（散件傳奇特性保留，可同時計件） ---------- */
const stPrevMakeWeapon=makeWeapon;
makeWeapon=function(wid,rarity){
  const inst=stPrevMakeWeapon(wid,rarity);
  const def=WBY[wid];
  const chance=rarity>=3?1:rarity===2?.55:.18;
  if(Math.random()<chance)
    inst.setId=(def&&ST_SETS[def.path])?def.path:choice(Object.keys(ST_SETS));
  return inst;
};
/* ---------- 門檻效果 ---------- */
/* 鋒銳 2：蓄力檔位加速 */
const stPrevRefresh=refreshGemState;
refreshGemState=function(){
  stPrevRefresh();
  if(G&&G.supportFlags&&stHas("feng",2))
    G.supportFlags.chargeRate=(G.supportFlags.chargeRate||0)+.45;
};
/* 鋒銳 4：派生感應延長 */
const stPrevOpenDerive=maOpenDerive;
maOpenDerive=function(kind,artId,t){
  return stPrevOpenDerive(kind,artId,(t||1.6)+(stHas("feng",4)?.5:0));
};
/* 鋒銳 6：三段劍氣常駐一道，取高不疊、溢出轉增傷穿透 */
const stPrevTriple=maTripleInfo;
maTripleInfo=function(){
  const info=stPrevTriple();
  const art=G?maCurArt():null;
  if(!art||art.id!=="wumingJian"||!stHas("feng",6))return info;
  if(info.dao<2){info.dao=2;info.sources.push("鋒銳劍意 6 件（常駐一道）");}
  else if(info.dao>=3){info.overflow+=1;info.dmgBonus+=.25;info.pierce=true;
    info.sources.push("鋒銳劍意 6 件（取高不疊，溢出轉增傷/穿透）");}
  else info.sources.push("鋒銳劍意 6 件（常駐一道）");
  return info;
};
/* 蓄力釋放：鋒銳 2 開派生窗 / 鋒銳 6 追加劍意投射 / 重勢 6 護盾震地 */
const stPrevReleaseHeavy=releaseHeavy;
releaseHeavy=function(){
  if(!G||!G.heavyCharge)return stPrevReleaseHeavy();
  const t=G.heavyCharge.t,p=G.player;
  const shielded=(G.maBuff&&G.maBuff.shieldAmt>0)||
    (G.ma2&&G.ma2.buff&&G.ma2.buff.shieldAmt>0);
  stPrevReleaseHeavy();
  /* 短蓄（t<0.3）套裝蓄力效果亦觸發，威力依蓄力時間縮放，不靜默失效 */
  const shortScale=clamp(.45+t/.3*.55,.45,1);
  if(stHas("feng",2)){
    G.deriveWindow=Math.max(G.deriveWindow,1.3);
    floater(p.x,p.y-64,"劍意蓄勢·派生窗開啟（F）","#7fd8b8",14);
  }
  if(stHas("feng",6)){
    spawnProj({x:p.x+aimSign()*26,y:p.y,vx:aimSign()*820,vy:0,r:12,life:.85,z:58,
      dmg:skillDmg(1.0*shortScale),kind:"swordqi",pierce:true,posture:22});
    floater(p.x,p.y-78,"鋒銳劍意·追加劍意一道","#bfe3d8",15);
  }
  if(stHas("zhong",6)&&shielded){
    aoeHit(p.x,p.y,175,1.05*shortScale,{knock:320,posture:22});
    groundRing(p.x,p.y,175,"#d9a441",.65,6);
    G.deriveWindow=Math.max(G.deriveWindow,1.6);
    floater(p.x,p.y-78,"鎮嶽震地！護盾蓄力改震地派生","#ffd76a",16);
  }
};
/* 受傷/卸勢：重勢 2 護盾、重勢 4 破裂反震、柔控 2 化勁 */
function stShieldTotal(){
  let v=0;
  if(G.maBuff)v+=G.maBuff.shieldAmt||0;
  if(G.ma2&&G.ma2.buff)v+=G.ma2.buff.shieldAmt||0;
  return v;
}
const stPrevDamage=damagePlayer;
damagePlayer=function(amount,opts){
  if(!G)return stPrevDamage(amount,opts);
  const before=stShieldTotal();
  const r=stPrevDamage(amount,opts);
  const p=G.player;
  if(r==="deflect"&&!p.dead){
    if(stHas("zhong",2)){
      const buff=ma2Ensure().buff;
      buff.shieldT=Math.max(buff.shieldT,4);
      buff.shieldAmt=Math.max(buff.shieldAmt,30);
      floater(p.x,p.y-80,"鎮嶽護盾！（重勢 2 件）","#ffd76a",14);
    }
    if(stHas("rou",2)){
      flowGain(10);
      G.deriveWindow=Math.max(G.deriveWindow,1.25);
      floater(p.x,p.y-80,"流雲化勁·回資源開派生（柔控 2 件）","#7fd8b8",14);
    }
  }
  const afterShield=stShieldTotal();
  if(before>0&&afterShield<=before*.4&&stHas("zhong",4)&&!p.dead&&
     G.time>=(G._stShieldBreakCdUntil||0)){
    G._stShieldBreakCdUntil=G.time+4;
    if(G.maBuff)G.maBuff.shieldAmt=0;
    if(G.ma2&&G.ma2.buff)G.ma2.buff.shieldAmt=0; /* 破裂耗盡殘盾 */
    aoeHit(p.x,p.y,155,1.15,{knock:300,posture:20});
    groundRing(p.x,p.y,155,"#d9a441",.6,5);
    G.deriveWindow=Math.max(G.deriveWindow,1.6);
    floater(p.x,p.y-84,"護盾破裂·反震派生！（F）","#ffd76a",16);
    if(typeof sfxTone==="function")sfxTone(.25,180,90,.16,"square");
  }
  return r;
};
/* 易武：疾影 2/4/6、鋒銳 4、重勢 6、柔控 6（跨武學連段） */
function stSummonMirror(dur,why){
  if(!G)return;
  const p=G.player,sg=p.faceSign||1;
  if(G._stMirror){ /* 刷新：延長持續並重置位置，不疊第二具 */
    G._stMirror.t=Math.max(G._stMirror.t,dur);
    G._stMirror.x=p.x-sg*72;G._stMirror.y=p.y;
    floater(p.x,p.y-84,"流雲分身刷新！持續延長","#7fd8b8",15);
    groundRing(G._stMirror.x,G._stMirror.y,110,"#4d9a82",.6,4);
    return;
  }
  G._stMirror={t:dur,tick:.4,fxT:0,x:p.x-sg*72,y:p.y};
  floater(p.x,p.y-84,"流雲分身！脫手召喚 +1"+(why?"（"+why+"）":""),"#7fd8b8",15);
  groundRing(G._stMirror.x,G._stMirror.y,120,"#4d9a82",.6,4);
  if(typeof ghostAt==="function")ghostAt(G._stMirror.x,G._stMirror.y,0,sg,null,"#4d9a82");
}
const stPrevComboExec=comboExec;
comboExec=function(entry,isCancel){
  if(!G||!entry||entry.kind!=="swap")return stPrevComboExec(entry,isCancel);
  const snap={slot:G.activeSlot,derive:G.deriveWindow,
    comboStep:G.player.comboStep,comboT:G.player.comboT};
  const ok=stPrevComboExec(entry,isCancel);
  if(!ok||G.activeSlot===snap.slot)return ok;
  const p=G.player;
  if(stHas("ji",2)){
    p.comboStep=snap.comboStep;p.comboT=Math.max(p.comboT,snap.comboT);
    G.deriveWindow=Math.max(G.deriveWindow,1.8);
  }
  if(stHas("feng",4)&&snap.derive>0){
    G.deriveWindow=Math.max(G.deriveWindow,1.7);
    floater(p.x,p.y-84,"劍意連環·派生跨武學感應！","#bfe3d8",15);
  }
  if(stHas("zhong",6)&&snap.derive>0){
    G.deriveWindow=Math.max(G.deriveWindow,1.6);
    floater(p.x,p.y-84,"鎮嶽派生跨武學保留！","#ffd76a",15);
  }
  if(stHas("ji",4)){
    if(!G._stSwapTimes)G._stSwapTimes=[];
    G._stSwapTimes=G._stSwapTimes.filter(t=>G.time-t<3.5);
    if(G._stSwapTimes.length<2){
      G._stSwapTimes.push(G.time);
      G.swapCd=0;
      if(G.gate)G.gate.until.swap=0;
      /* 與易武訣冷卻縮減取高不疊：溢出轉易武後增傷 */
      if(G.supportFlags&&G.supportFlags.swapCdCut>0){
        G.swapBuff=true;
        G.swapBuffAmt=Math.min(1.1,.35+G.supportFlags.swapCdCut);
      }
      floater(p.x,p.y-96,"無痕易武·不耗冷卻（疾影 4 件）","#d9b8f0",15);
    }else{
      floater(p.x,p.y-96,"連切疲勞·易武冷卻恢復","#e8cf96",13);
    }
  }
  if(stHas("ji",6)){
    G.perceptWindow=Math.max(G.perceptWindow,1.6);
    if(G.gate)G.gate.until.derive=0;
    floater(p.x,p.y-108,"無痕連段·感知窗開＋派生重置！","#d9b8f0",15);
  }
  if(stHas("rou",6))stSummonMirror(6,"易武");
  return ok;
};
/* 更新：柔控 4 維持延長/派生不衰減、柔控 6 分身周期攻擊 */
const ST_SUMMON_FIELDS=["waterManT","umbrellaT","ratT","windwallT","windfieldT"];
let stPrevSummonOn=false;
const stPrevUpdate=update;
update=function(dt){
  stPrevUpdate(dt);
  if(!G||G.dead||G.paused)return;
  const buff=G.ma2&&G.ma2.buff;
  let summonOn=false,summonLeft=0;
  if(buff)ST_SUMMON_FIELDS.forEach(k=>{
    if(buff[k]>0){summonOn=true;summonLeft=Math.max(summonLeft,buff[k]);}});
  if(stHas("rou",4)&&buff){
    ST_SUMMON_FIELDS.forEach(k=>{if(buff[k]>0)buff[k]+=dt/3;}); /* 衰減減至 2/3 → 維持 +50% */
    if(summonOn&&G.deriveWindow>0&&G.deriveWindow<.8)G.deriveWindow=.8;
  }
  if(stHas("rou",6)&&summonOn&&(!stPrevSummonOn||!G._stMirror))
    stSummonMirror(Math.max(4,summonLeft),"召喚同步");
  stPrevSummonOn=summonOn;
  if(G._stMirror){
    const m=G._stMirror,p=G.player,sg=p.faceSign||1;
    m.t-=dt;m.tick-=dt;m.fxT=(m.fxT||0)-dt;
    /* 實體分身：跟隨玩家側後方，殘影視覺常駐 */
    const tx=p.x-sg*72,ty=p.y;
    if(m.x==null){m.x=tx;m.y=ty;}
    m.x+=(tx-m.x)*Math.min(1,dt*5);m.y+=(ty-m.y)*Math.min(1,dt*5);
    if(m.fxT<=0){
      m.fxT=.22;
      if(typeof ghostAt==="function")ghostAt(m.x,m.y,0,sg,null,"#4d9a82");
      if(typeof airRing==="function")airRing(m.x,m.y,52,44,"#7fd8b8",.35);
    }
    if(m.tick<=0){
      m.tick=.8;
      aoeHit(m.x,m.y,145,.55,{knock:130,posture:8});
      groundRing(m.x,m.y,145,"#4d9a82",.45,3);
      floater(m.x,m.y-64,"流雲分身攻擊","#7fd8b8",12);
    }
    if(m.t<=0){
      floater(m.x,m.y-64,"流雲分身消散","#c9b18c",12);
      G._stMirror=null;
    }
  }
};
/* ---------- 取得：掉落 / 寶箱 / 偷師 ---------- */
rollGear=function(elite){
  const setId=stPreferredSet();
  const item=stMakeGear(setId,stMissingSlot(setId),rollRarity(elite?.10:.02));
  return{setGear:item,name:item.name,
    desc:"套裝「"+ST_SETS[setId].name+"」· "+ST_SLOT_NAME[item.slot],
    apply:function(){}};
};
const stPrevPickup=pickup;
pickup=function(d){
  if(d&&d.kind==="gear"&&d.data&&d.data.setGear){
    if(typeof sfxPickup==="function")sfxPickup();
    stEnsure();
    G.gearBag.push(d.data.setGear);
    const it=d.data.setGear;
    toast("拾得套裝件 <b class=\"rar-"+it.rarity+"\">"+it.name+"</b>（"+
      ST_SLOT_NAME[it.slot]+"）·「"+ST_SETS[it.setId].name+"」裝備 "+
      stCounts()[it.setId]+"/6 件——兵器庫裝備防具湊 2/4/6 門檻。");
    updateHud();
    return;
  }
  return stPrevPickup(d);
};
const stPrevOpenChest=openChest;
openChest=function(c){
  stPrevOpenChest(c);
  if(G&&Math.random()<.35){
    const setId=stPreferredSet();
    stGrant(setId,stMissingSlot(setId),rollRarity(.08),"寶箱套裝件");
  }
};
const stPrevUnlockReward=unlockReward;
unlockReward=function(source){
  const r=stPrevUnlockReward(source);
  if(G&&Math.random()<.4){
    const setId=stPreferredSet();
    stGrant(setId,stMissingSlot(setId),rollRarity(.08),"偷師獎勵套裝件");
  }
  return r;
};
/* ---------- 介面 ---------- */
function stSetCardHtml(setId){
  const s=ST_SETS[setId],n=stCounts()[setId],tier=stTierOf(n),next=stNext(setId);
  const dots=[2,4,6].map(t=>"<span class=\"st-dot"+(n>=t?" on":"")+
    "\" style=\""+(n>=t?"background:"+s.color+";border-color:"+s.color:"")+
    "\">"+t+"</span>").join("<span class=\"st-dot-line\"></span>");
  const tiers=[2,4,6].map(t=>"<div class=\"st-tier"+(tier>=t?" active":"")+
    (next===t?" next":"")+"\"><b>"+t+" 件</b>"+(tier>=t?" ✓ 已啟用":next===t?" · 下一門檻":"")+
    "<br>"+s.tiers[t]+"</div>").join("");
  return "<div class=\"st-card\"><h5 style=\"color:"+s.color+"\">「"+s.name+"」"+
    "<small> "+PATHS[setId].name+"勁路 · "+s.theme+"</small>"+
    "<span class=\"st-count\">"+n+"/6 件</span></h5>"+
    "<div class=\"st-dots\">"+dots+"</div>"+tiers+"</div>";
}
function stGearSectionHtml(){
  stEnsure();
  const equipped=ST_SLOTS.map(function(sl){
    const item=G.gearBag.find(i=>i.uid===G.gearEq[sl[0]]);
    if(!item)return "<div class=\"st-slot empty\"><b>"+sl[1]+"</b><small>未裝備</small></div>";
    return "<div class=\"st-slot\"><b>"+sl[1]+"</b> <span class=\"rar-"+item.rarity+"\">"+
      item.name+"</span><small>「"+ST_SETS[item.setId].name+"」"+stCounts()[item.setId]+
      "/6 · "+RARITY[item.rarity].n+" · "+stStatsText(item)+"</small>"+
      "<button class=\"small-btn\" data-st-unequip=\""+sl[0]+"\">卸下</button></div>";
  }).join("");
  const bag=G.gearBag.filter(i=>G.gearEq[i.slot]!==i.uid);
  const bagHtml=bag.length?bag.map(function(item){
    return "<div class=\"st-slot\"><b>"+ST_SLOT_NAME[item.slot]+"</b> "+
      "<span class=\"rar-"+item.rarity+"\">"+item.name+"</span><small>「"+
      ST_SETS[item.setId].name+"」裝備 "+stCounts()[item.setId]+"/6 件 · "+
      RARITY[item.rarity].n+" · "+stStatsText(item)+"</small>"+
      "<button class=\"small-btn red\" data-st-equip=\""+item.uid+"\">裝備</button>"+
      "<button class=\"small-btn\" data-st-sell=\""+item.uid+"\">出售 "+
      (15+item.rarity*20)+" 兩</button></div>";
  }).join(""):"<p style=\"font-size:13px;color:var(--ink2)\">行囊無套裝件——精英/Boss 掉落、寶箱、偷師獎勵或下方商店取得。</p>";
  return "<div class=\"build-sec st-sec\"><h4>裝備套裝門檻（異界式量變引發質變）"+
    "<small> 防具六欄＋主/副武器歸屬計件；2/4/6 件門檻改形態/規則，不堆純數值；"+
    "與心法/寶石/共鳴取高不疊段數，溢出轉增傷/穿透；散件傳奇特性與套裝並存</small></h4>"+
    "<div class=\"st-grid\">"+Object.keys(ST_SETS).map(stSetCardHtml).join("")+"</div>"+
    "<h4 style=\"margin-top:10px\">防具欄（已裝備）</h4><div class=\"st-slots\">"+equipped+"</div>"+
    "<h4 style=\"margin-top:10px\">行囊套裝件</h4><div class=\"st-slots\">"+bagHtml+"</div>"+
    "<div class=\"shop-row\" style=\"margin-top:8px\">"+
    "<button class=\"small-btn\" id=\"stBuyRandom\" "+(G.gold<90?"disabled":"")+">購套裝件（隨機 90 兩）</button>"+
    "<label style=\"font-size:13px\">定向套裝 <select id=\"stTargetSet\" aria-label=\"定向補件自選套裝\">"+
    Object.keys(ST_SETS).map(function(k){
      const n=stCounts()[k];
      return "<option value=\""+k+"\""+(n>=6?" disabled":"")+">「"+ST_SETS[k].name+"」"+n+"/6"+(n>=6?"（已滿）":"")+"</option>";
    }).join("")+"</select></label>"+
    "<button class=\"small-btn red\" id=\"stBuyTarget\" "+(G.gold<160?"disabled":"")+">定向補件（自選套裝缺位 160 兩）</button></div></div>";
}
function stBindGearSection(box){
  box.querySelectorAll("[data-st-equip]").forEach(b=>b.onclick=function(){
    stEquip(b.dataset.stEquip);openWeapons();});
  box.querySelectorAll("[data-st-unequip]").forEach(b=>b.onclick=function(){
    stUnequip(b.dataset.stUnequip);openWeapons();});
  box.querySelectorAll("[data-st-sell]").forEach(b=>b.onclick=function(){
    const item=G.gearBag.find(i=>i.uid===b.dataset.stSell);
    if(item){G.gold+=15+item.rarity*20;
      G.gearBag=G.gearBag.filter(i=>i.uid!==item.uid);}
    updateHud();openWeapons();});
  const br=box.querySelector("#stBuyRandom");
  if(br)br.onclick=function(){
    if(G.gold<90)return;G.gold-=90;
    stGrant(stPreferredSet(),choice(ST_SLOTS)[0],rollRarity(.04),"購得套裝件");
    openWeapons();};
  const bt=box.querySelector("#stBuyTarget");
  if(bt)bt.onclick=function(){
    if(G.gold<160)return;
    const sel=box.querySelector("#stTargetSet");
    const c=stCounts();
    let setId=sel&&ST_SETS[sel.value]?sel.value:null;
    if(!setId||c[setId]>=6)
      setId=Object.keys(c).filter(k=>c[k]<6).sort((a,b)=>c[b]-c[a])[0]||
        G.sect.pathPref;
    G.gold-=160;
    stGrant(setId,stMissingSlot(setId),rollRarity(.08),"定向補件（自選「"+ST_SETS[setId].name+"」）");
    openWeapons();};
}
const stPrevOpenWeapons=openWeapons;
openWeapons=function(){
  stPrevOpenWeapons();
  if(!G)return;
  stEnsure();
  const box=$("#modalBox");
  if(!box)return;
  /* 兵器卡標示套裝歸屬與件數 */
  box.querySelectorAll(".inv-row").forEach(function(row){
    if(row.querySelector(".st-tag"))return;
    const btn=row.querySelector("[data-eqmain],[data-eqsub],[data-sell]");
    if(!btn)return;
    const uid=+(btn.dataset.eqmain||btn.dataset.eqsub||btn.dataset.sell);
    const inst=G.inventory.find(i=>i.uid===uid);
    if(!inst||!inst.setId)return;
    const info=row.querySelector(".info small")||row.querySelector(".info");
    if(info)info.insertAdjacentHTML("beforeend",
      " <span class=\"st-tag\" style=\"color:"+ST_SETS[inst.setId].color+
      ";font-weight:900\">套裝「"+ST_SETS[inst.setId].name+"」"+
      stCounts()[inst.setId]+"/6 件</span>");
  });
  if(box.querySelector(".st-sec"))return;
  const div=document.createElement("div");
  div.innerHTML=stGearSectionHtml();
  const head=box.querySelector(".modal-head");
  if(head&&head.nextSibling)box.insertBefore(div.firstChild,head.nextSibling);
  else box.appendChild(div.firstChild);
  stBindGearSection(box);
};
function stSummaryHtml(){
  const c=stCounts();
  const lines=Object.keys(ST_SETS).filter(k=>c[k]>0).map(function(k){
    const tier=stTierOf(c[k]),next=stNext(k);
    return "<div>「<b style=\"color:"+ST_SETS[k].color+"\">"+ST_SETS[k].name+
      "</b>」"+c[k]+"/6 件"+
      (tier?" · <b>"+tier+" 件門檻已啟用</b>："+ST_SETS[k].tiers[tier]:" · 未達 2 件門檻")+
      (next?"<br><small>下一門檻 "+next+" 件："+ST_SETS[k].tiers[next]+"</small>":"")+"</div>";
  }).join("");
  return "<div class=\"build-sec st-build-sec\"><h4>裝備套裝（量變引發質變）</h4>"+
    "<div style=\"font-size:13.5px;line-height:1.85\">"+
    (lines||"尚未湊套裝——防具六欄＋主/副武器歸屬計件，2/4/6 件改招式形態/規則。")+
    "</div><div class=\"shop-row\"><button class=\"small-btn red\" id=\"stOpenWeaponsBtn\">"+
    "兵器庫裝備防具 / 購套裝件</button></div></div>";
}
const stPrevOpenBuild=openBuild;
openBuild=function(){
  stPrevOpenBuild();
  if(!G)return;
  const box=$("#modalBox");
  if(!box||box.querySelector(".st-build-sec"))return;
  const div=document.createElement("div");
  div.innerHTML=stSummaryHtml();
  box.appendChild(div.firstChild);
  const b=$("#stOpenWeaponsBtn");
  if(b)b.onclick=openWeapons;
};
function stSectionHtml(){
  return "<div class=\"build-sec st-help-sec\"><h4>裝備套裝門檻 · 異界式量變引發質變</h4>"+
  "<p style=\"font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0\">"+
  "四套依勁路：<b>鋒銳劍意</b>（蓄力檔位加速→派生跨武學→三段劍氣常駐一道）、"+
  "<b>重勢鎮嶽</b>（卸勢護盾→護盾破裂反震派生→護盾蓄力震地）、"+
  "<b>疾影無痕</b>（易武保留連段→易武不耗冷卻→易武開感知窗重置派生）、"+
  "<b>柔控流雲</b>（卸勢化勁→召喚維持延長→脫手召喚 +1 流雲分身）。"+
  "件數＝防具六欄（衣甲/護腕/靴/頭巾/佩飾/護心）＋主/副武器套裝歸屬，"+
  "2/4/6 件門檻只改形態/規則（段數、派生觸發、資源循環、冷卻結構、召喚數量），不堆純數值；"+
  "套裝質變與心法/寶石/共鳴<b>取高不疊段數，溢出轉增傷/穿透</b>；"+
  "散件傳奇武器單點質變與套裝並存，傳奇武器也可帶套裝歸屬計件。"+
  "取得：精英/Boss 掉落、寶箱、偷師獎勵、兵器庫商店（隨機 90 兩/定向補件 160 兩）；"+
  "進度與下一門檻在兵器庫/構築面板，拆件門檻即失效。</p></div>";
}
function stAppendSection(){
  const box=document.querySelector("#modalBox");
  if(!box||box.querySelector(".st-help-sec"))return;
  const div=document.createElement("div");
  div.innerHTML=stSectionHtml();
  box.appendChild(div.firstChild);
}
const stPrevHelp=openHelp;
openHelp=function(){stPrevHelp();stAppendSection();};
const stPrevCodex=openCodex;
openCodex=function(h){stPrevCodex(h);stAppendSection();};
const stPrevMoves=openMoveList;
openMoveList=function(){stPrevMoves();stAppendSection();};
/* HUD 套裝行＋門檻啟用/失效提示（涵蓋換武器/拆件所有路徑） */
const stPrevUpdateHud=updateHud;
updateHud=function(){
  stPrevUpdateHud();
  if(!G)return;
  stEnsure();
  const c=stCounts();
  const tiers={};Object.keys(c).forEach(k=>tiers[k]=stTierOf(c[k]));
  if(!G._stTiers){G._stTiers=tiers;}
  else{
    Object.keys(c).forEach(function(k){
      if(tiers[k]>G._stTiers[k])
        toast("套裝「<b>"+ST_SETS[k].name+"</b>」"+tiers[k]+" 件門檻啟用——"+
          ST_SETS[k].tiers[tiers[k]]);
      else if(tiers[k]<G._stTiers[k])
        toast("套裝「<b>"+ST_SETS[k].name+"</b>」拆件至 "+c[k]+
          " 件，"+G._stTiers[k]+" 件門檻失效。");
    });
    G._stTiers=tiers;
  }
  let line=$("#setLine");
  if(!line){
    const style=$("#styleLine");
    if(!style)return;
    line=document.createElement("div");
    line.id="setLine";
    style.parentNode.insertBefore(line,style.nextSibling);
  }
  const best=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];
  const html=c[best]>0?
    "套裝「<b style=\"color:"+ST_SETS[best].color+"\">"+ST_SETS[best].name+"</b>」"+
    c[best]+"/6 件"+(stTierOf(c[best])?" · "+stTierOf(c[best])+" 件門檻生效":"")+
    (stNext(best)?" · 下一門檻 "+stNext(best)+" 件":" · 滿套"):"";
  if(line.innerHTML!==html)line.innerHTML=html;
};
/* 開局：門派勁路起始套裝（2 件已裝＋主武器歸屬＝3/6，行囊 2 件裝上＝5/6 啟用 4 件門檻，差 1 件滿套） */
const stPrevStart=startGame;
startGame=function(sectIdx){
  stPrevStart(sectIdx);
  if(!G)return;
  stEnsure();
  if(!G._stStarter){
    G._stStarter=true;
    const setId=ST_SETS[G.sect.pathPref]?G.sect.pathPref:"feng";
    [["armor",true],["wrist",true],["boots",false],["helm",false]]
      .forEach(function(pair){
        const item=stMakeGear(setId,pair[0],1);
        G.gearBag.push(item);
        if(pair[1])G.gearEq[pair[0]]=item.uid;
      });
    const main=G.inventory.find(i=>i.uid===G.equippedUid);
    if(main)main.setId=setId;
    const sub=G.inventory.find(i=>i.uid===G.subUid);
    if(sub&&sub.setId===setId)sub.setId=null; /* 起始件數確定：已裝 3/6，裝行囊兩件 5/6 */
    stSyncStats();
  }
  const c=stCounts(),tiers={};
  Object.keys(c).forEach(k=>tiers[k]=stTierOf(c[k]));
  G._stTiers=tiers;
  refreshGemState();updateHud();
  setTimeout(function(){
    if(G&&!G.dead)toast(
      "<b>裝備套裝</b>：「"+ST_SETS[G.sect.pathPref].name+"」起始 2 件已裝＋主武器歸屬＝"+
      stCounts()[G.sect.pathPref]+"/6，行囊另有 2 件——兵器庫裝上即 5/6，啟用 4 件門檻、差 1 件滿套；"+
      "2/4/6 件改招式形態/規則，掉落/寶箱/偷師/商店補件（定向補件可自選套裝）。");
  },6000);
};
/* 重綁側欄按鈕（舊綁定捕捉覆寫前函式參照） */
(function(){
  const wb=$("#weaponsBtn");if(wb)wb.onclick=function(){openWeapons();};
  const bb=$("#buildBtn");if(bb)bb.onclick=function(){openBuild();};
  const pb=$("#pauseBtn");if(pb)pb.onclick=function(){openHelp();};
  const cb=$("#codexBtn");if(cb)cb.onclick=function(){openCodex();};
})();
/* 樣式 */
(function(){
  const style=document.createElement("style");
  style.textContent=
   ".st-sec h4 small{font-weight:400;color:var(--ink2);font-size:12px}"+
   ".st-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}"+
   ".st-card{border:1px solid rgba(32,36,31,.25);border-radius:8px;padding:9px 11px;background:rgba(255,252,244,.55)}"+
   ".st-card h5{margin:0 0 6px;font-size:15px}"+
   ".st-card h5 small{color:var(--ink2);font-weight:400;font-size:11.5px}"+
   ".st-count{float:right;font-size:13px;color:var(--ink)}"+
   ".st-dots{display:flex;align-items:center;gap:0;margin:4px 0 8px}"+
   ".st-dot{width:24px;height:24px;border-radius:50%;border:1.5px solid rgba(32,36,31,.4);display:grid;place-items:center;font-size:12px;font-weight:900;color:var(--ink2)}"+
   ".st-dot.on{color:#1d2420}"+
   ".st-dot-line{flex:1;height:2px;background:rgba(32,36,31,.25)}"+
   ".st-tier{font-size:12.5px;line-height:1.65;color:var(--ink2);padding:5px 7px;border-radius:6px;margin-top:4px}"+
   ".st-tier.active{background:rgba(127,216,184,.16);color:var(--ink);font-weight:700}"+
   ".st-tier.next{outline:1px dashed rgba(32,36,31,.45)}"+
   ".st-slots{display:flex;flex-wrap:wrap;gap:8px}"+
   ".st-slot{flex:1 1 200px;border:1px solid rgba(32,36,31,.22);border-radius:8px;padding:8px 10px;font-size:13.5px;background:rgba(255,252,244,.5)}"+
   ".st-slot small{display:block;color:var(--ink2);font-size:12px;line-height:1.6;margin:2px 0 6px}"+
   ".st-slot .small-btn{min-height:36px;margin-right:6px}"+
   ".st-slot.empty{opacity:.65}"+
   "#setLine{font-size:12.5px;line-height:1.5}"+
   "@media (max-width:640px){.st-grid{grid-template-columns:1fr}.st-slot{flex:1 1 100%}.st-slot .small-btn{min-height:44px}}";
  document.head.appendChild(style);
})();
/* 驗證掛鉤 */
window.WUXIA_SETS={
  sets:Object.keys(ST_SETS).map(k=>({id:k,name:ST_SETS[k].name,tiers:ST_SETS[k].tiers})),
  counts:function(){return stCounts();},
  tier:function(setId){return stTierOf(stCounts()[setId]);},
  has:function(setId,n){return stHas(setId,n);},
  grant:function(setId,slot,rarity){
    const it=stGrant(setId,slot||stMissingSlot(setId),rarity==null?2:rarity,"驗證取得");
    return{uid:it.uid,name:it.name,slot:it.slot,setId:it.setId};},
  equip:function(uid){return stEquip(uid);},
  unequip:function(slot){return stUnequip(slot);},
  equipped:function(){return stEquippedGear().map(i=>({uid:i.uid,name:i.name,slot:i.slot,setId:i.setId}));},
  bag:function(){stEnsure();return G.gearBag.map(i=>({uid:i.uid,name:i.name,slot:i.slot,setId:i.setId,equipped:G.gearEq[i.slot]===i.uid}));},
  triple:function(){return maTripleInfo();},
  mirror:function(){return G&&G._stMirror?{t:G._stMirror.t,x:G._stMirror.x,y:G._stMirror.y}:null;},
  state:function(){
    return G?{counts:stCounts(),
      tiers:Object.keys(ST_SETS).reduce((o,k)=>(o[k]=stTierOf(stCounts()[k]),o),{}),
      swapCd:G.swapCd,deriveWindow:G.deriveWindow,perceptWindow:G.perceptWindow,
      mirror:!!G._stMirror,gear:Object.assign({},G.gear)}:null;}
};
})();
