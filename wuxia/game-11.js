
/* ================= 寶石形狀 / 插槽過濾 / 傳奇插槽 / 奇術冷卻 =================
   形狀定案：形狀 = 插槽相容限制，功能相當於 POE 插槽顏色，同時編碼類別——
   ○圓形=武學寶石、△三角形=輔助寶石、□方形=心法寶石、◇菱形=奇術寶石、
   ☆星形=萬象（通用）：星形寶石可鑲任意插槽，星形插槽可鑲任意寶石，最稀有。
   同名寶石出現多種形狀是掉落變體：多數掉落為類別本形，少數為變體形
   （可鑲進該形狀插槽），極少數為星形萬象變體（最靈活）。插槽形狀由裝備
   紋譜決定，可用銀兩重鑄（對應 POE 洗色通貨）。
   傳奇裝備（對應 POE 傳奇裝備特殊插槽）：全星形 / 全連結 / 寶石等級+1/+2 /
   免費支援 / 質變插槽 / 六孔全連 / 腐化插槽 / 萬象勁路。 */
const SHAPE_INFO={
 circle:{name:"圓形",kind:"martial",label:"武學形"},
 triangle:{name:"三角形",kind:"support",label:"輔助形"},
 square:{name:"方形",kind:"xinfa",label:"心法形"},
 diamond:{name:"菱形",kind:"qishu",label:"奇術形"},
 pentagon:{name:"星形",kind:null,label:"萬象形"}};
const KIND_SHAPE={martial:"circle",support:"triangle",xinfa:"square",qishu:"diamond"};
const KIND_NAME={martial:"武學寶石",support:"輔助寶石",xinfa:"心法寶石",qishu:"奇術寶石"};
const TRAIT_INFO={
 allStar:{name:"全星形萬象插槽",desc:"所有插槽皆為☆星形，任何形狀的寶石皆可鑲嵌"},
 allLinked:{name:"全連結",desc:"所有插槽相連，輔助寶石支援整組連結招式，鏈結量最大"},
 gemLevel:{name:"寶石等級 +1",desc:"鑲嵌的寶石有效等級 +1（量變成長）"},
 gemLevel2:{name:"寶石等級 +2",desc:"鑲嵌的寶石有效等級 +2（量變成長）"},
 anyPath:{name:"萬象勁路",desc:"插槽視為任意勁路，跨勁路鑲嵌不打折"},
 freeSupport:{name:"免費支援插槽",desc:"視為已鑲嵌一顆輔助寶石，免費支援連結招式（不佔插槽）"},
 extraQual:{name:"質變插槽",desc:"鑲嵌寶石效果 +35%；武學寶石額外 +1 道多重打擊（依武器形態轉譯）與 30% 殘影重演"},
 sixHole:{name:"六孔全連",desc:"超出常規的六個插槽且全部連結"},
 corrupted:{name:"腐化插槽",desc:"其中一孔腐化：鑲入寶石有效等級 +2、效果 +50%，但鎖定不可卸下或替換"}};
Object.keys(TRAIT_INFO).forEach(k=>TRAIT_NAME[k]=TRAIT_INFO[k].name);
function traitDesc(inst){
  if(!inst||!inst.trait)return "";
  let s=TRAIT_INFO[inst.trait].desc;
  if(inst.trait==="freeSupport"&&inst.freeSupportId){
    const d=SUPPORT_GEMS.find(x=>x.id===inst.freeSupportId);
    if(d)s+="：免費「"+d.name+"」Lv."+(inst.freeSupportLv||3)+"（"+d.desc+"）";}
  return s;
}
function legendaryHtml(inst){
  if(!inst||!inst.trait)return "";
  return ` · <b style="color:#8a5f1f">☆傳奇插槽「${TRAIT_INFO[inst.trait].name}」</b> ${traitDesc(inst)}`;
}
function shapeLabel(shape){return SHAPES[shape]+" "+SHAPE_INFO[shape].name+"（"+SHAPE_INFO[shape].label+"）";}
function gemShapeNote(g){
  if(g.shape==="pentagon")return "☆萬象變體：可鑲任意形狀插槽";
  if(g.shape!==KIND_SHAPE[g.kind])return "變體形：本形應為"+shapeLabel(KIND_SHAPE[g.kind])+"，此顆可鑲"+shapeLabel(g.shape)+"插槽";
  return "可鑲"+shapeLabel(g.shape)+"插槽（或☆星形插槽）";
}
/* ---- 更多招式 / 輔助寶石（覆蓋標籤與連技，每顆有等級量變與消耗取捨） ---- */
const NEW_SUPPORTS=[
 {id:"liuyun",name:"流雲訣",cat:"ying",mods:{cancelWindow:.09,bufferBonus:.05,dmg:-.08},desc:"連技：取消窗提前開啟、輸入緩衝延長，招式傷害 -8%"},
 {id:"fukong",name:"浮空訣",cat:"ying",mods:{juggleBonus:2,airDmg:.25,floatPower:70,floatTime:.12,costMult:1.15},desc:"浮空力 +70、浮空時間延長、浮空段數上限 +2，對浮空敵人傷害 +25%，內力消耗 +15%"},
 {id:"cuozhao",name:"搓招訣",cat:"ying",mods:{commandDerive:1,cancelWindow:.04,costMult:1.2},desc:"連技：搓招命中追加派生一擊、取消窗提前，內力消耗 +20%"},
 {id:"pozhenyiwu",name:"破陣易武訣",cat:"kuang",mods:{swapBuff:1.7,swapCdCut:.25,dmg:-.1},desc:"易武後第一擊強化 +85%、易武冷卻 -25%，招式傷害 -10%"},
 {id:"shunxu",name:"瞬蓄訣",cat:"lei",mods:{chargeRate:1,heavyDmg:-.2,cdMult:.85},desc:"重擊蓄力快 100%、寶石招式冷卻 -15%，但重擊傷害 -20%"},
 {id:"chenzhong",name:"沉重訣",cat:"kuang",mods:{chargeRate:-.5,heavyDmg:.8,dmg:.15,cdMult:1.25},desc:"慢蓄強擊：蓄力慢 50%，重擊 +80%、招式傷害 +15%，冷卻 +25%"},
 {id:"tingjin",name:"聽勁訣",cat:"shou",mods:{deflect:.9,reflect:.5,dmg:-.12},desc:"卸勢判定窗口 +90%、格擋反震，招式傷害 -12%"},
 {id:"jueming",name:"絕命訣",cat:"kuang",mods:{execute:.85,posture:.3,costMult:1.2},desc:"處決傷害 +85%、削架勢 +30%，內力消耗 +20%"},
 {id:"yingbu",name:"影步訣",cat:"ying",mods:{afterimage:.45,qingCd:.2,airCancel:.04,costMult:1.2},desc:"位移殘影：殘影以 45% 威力重演寶石招式，輕功冷卻 -20%、空中取消窗提前"},
 {id:"lianzhu",name:"連珠訣",cat:"lei",mods:{extraProj:1,chain:2,projSpeed:.35,dmg:-.15},desc:"投射招式追加一道、連鎖兩次、速度 +35%，傷害 -15%（僅投射標籤）"},
 {id:"jifengqi",name:"疾風劍氣訣",cat:"lei",mods:{projSpeed:.6,extraProj:1,costMult:1.15},desc:"投射招式速度 +60% 並追加一道，形態依武器轉譯（僅投射標籤）"},
 {id:"jizhong",name:"集中訣",cat:"kuang",mods:{range:-.28,arc:-.32,dmg:.5,posture:.25},desc:"範圍集中：橫距 -28%、深度寬 -32%，傷害 +50%、削架勢 +25%"},
 {id:"kuanglan",name:"狂瀾訣",cat:"shou",mods:{range:.55,arc:.5,dmg:-.18,costMult:1.35},desc:"範圍擴大：橫距 +55%、深度寬 +50%，傷害 -18%、內力消耗 +35%"},
 {id:"hanshuang",name:"寒霜訣",cat:"du",mods:{freezeChance:.28,freezeDur:1,costMult:1.15},desc:"招式 28% 機率冰凍敵人（定身且受傷加深，Boss 免疫），內力消耗 +15%"},
 {id:"xuehen",name:"血痕訣",cat:"kuang",mods:{bleed:1.6,lifesteal:.04,dmg:-.08},desc:"出血持續大幅延長，命中吸血 4%，招式傷害 -8%"},
 {id:"dujing",name:"毒經訣",cat:"du",mods:{poison:1.6,statusDur:.5,dmg:-.08},desc:"劇毒與異常狀態持續 +50% 以上，招式傷害 -8%"},
 {id:"fenxin",name:"焚心訣",cat:"lei",mods:{burn:1.6,crit:.06,costMult:1.25},desc:"灼燒持續延長、暴擊率 +6%，內力消耗 +25%"},
 {id:"dianmai",name:"點脈訣",cat:"du",mods:{stunChance:.45,posture:.35,dmg:-.1},desc:"招式 45% 機率點穴定身、削架勢 +35%，傷害 -10%"},
 {id:"huiyuan",name:"回元訣",cat:"shou",mods:{innerGain:7,jingqiGain:3,flowGain:4,dmg:-.1},desc:"招式命中回復內力、精氣與流派資源，傷害 -10%"},
 {id:"ningshen",name:"凝神訣",cat:"shou",mods:{cdMult:.68,costMult:1.3,dmg:-.12},desc:"寶石招式冷卻 -32%，內力消耗 +30%、傷害 -12%"},
 {id:"pojia",name:"破甲訣",cat:"kuang",mods:{crit:.1,critDmg:.35,posture:.3,costMult:1.2},desc:"暴擊率 +10%、暴擊傷害 +35%、削架勢 +30%，內力消耗 +20%"},
 {id:"bengshi",name:"崩勢訣",cat:"kuang",mods:{posture:1.1,stunChance:.15,dmg:-.15},desc:"破勢強化：削架勢 +110%、15% 機率震暈，傷害 -15%"},
 {id:"qingling",name:"輕靈訣",cat:"ying",mods:{moveSpeed:.1,qingCd:.35,airCancel:.06,dmg:-.08},desc:"移速 +10%、輕功冷卻 -35%、空中取消窗提前，傷害 -8%"},
 {id:"tiebi",name:"鐵壁訣",cat:"shou",mods:{reflect:1.4,deflect:.35,moveSpeed:-.05},desc:"格擋強力反震、卸勢窗口 +35%，移速 -5%"},
 {id:"zhuipai",name:"追派訣",cat:"ying",mods:{deriveDmg:.4,deriveWindow:.5,costMult:1.15},desc:"派生技傷害 +40%、派生窗口延長，內力消耗 +15%"},
];
const NEW_SUPPORT_TAGS={liuyun:["位移","近戰"],fukong:["浮空"],cuozhao:["位移","近戰"],
 pozhenyiwu:["位移"],shunxu:["蓄力"],chenzhong:["蓄力","範圍"],tingjin:["卸勢"],
 jueming:["處決"],yingbu:["位移"],lianzhu:["投射"],jifengqi:["投射"],jizhong:["近戰","範圍"],
 kuanglan:["範圍"],hanshuang:["持續","近戰"],xuehen:["近戰","持續"],dujing:["持續"],
 fenxin:["持續"],dianmai:["近戰"],huiyuan:["近戰"],
 ningshen:["近戰","投射","範圍","位移","浮空","蓄力","持續","卸勢","處決"],
 pojia:["近戰"],bengshi:["近戰","範圍"],qingling:["位移"],tiebi:["卸勢"],zhuipai:["近戰"]};
NEW_SUPPORTS.forEach(d=>{SUPPORT_TAGS[d.id]=NEW_SUPPORT_TAGS[d.id];d.tags=NEW_SUPPORT_TAGS[d.id];
  if(!SUPPORT_GEMS.some(x=>x.id===d.id))SUPPORT_GEMS.push(d);});
const NEW_SUPPORT_IDS=new Set(NEW_SUPPORTS.map(d=>d.id));
const NEW_MARTIALS=[
 {id:"bingfeng",name:"冰封劍氣訣",icon:"冰",path:"feng",allowWeapons:["jian","dao"],cd:5,cost:22,kind:"projectile",desc:"寒冰劍氣直線貫穿（僅劍/刀可鑲）"},
 {id:"leiting",name:"雷霆震地訣",icon:"雷",path:"zhong",allowPaths:["zhong"],cd:8,cost:26,kind:"quake",desc:"雷霆重擊震暈周身（重勢武學）"},
 {id:"jiying",name:"疾影連環訣",icon:"影",path:"ji",allowPaths:["ji"],cd:5,cost:18,kind:"dashmulti",desc:"疾影突進連斬三段（疾影武學）"},
 {id:"rouxuan",name:"柔勁迴旋訣",icon:"柔",path:"rou",allowPaths:["rou"],cd:9,cost:20,kind:"spin",desc:"柔勁迴旋護身磕飛暗器（柔控武學）"},
 {id:"poshici",name:"破勢連刺訣",icon:"刺",path:"ji",allowPaths:["ji","feng"],cd:6,cost:18,kind:"dashline",desc:"衝鋒連刺專破架勢（疾影/鋒銳武學）"},
 {id:"chanlong",name:"纏龍索訣",icon:"纏",path:"rou",allowPaths:["rou","ji"],cd:6,cost:18,kind:"root",desc:"纏龍柔勁定住前方敵人（柔控/疾影武學）"},
];
NEW_MARTIALS.forEach(d=>{if(!MARTIAL_GEMS.some(x=>x.id===d.id))MARTIAL_GEMS.push(d);});
/* ---- 寶石生成：本形為主、變體形次之、星形萬象最稀有 ---- */
makeGem=function(kind,defId,shape){
  let sh=shape;
  if(!sh){
    const r=Math.random();
    const starRate=(kind==="support"&&SUPPORT_GEMS.find(x=>x.id===defId)&&
      SUPPORT_GEMS.find(x=>x.id===defId).rarity==="legendary")?.22:.07;
    if(r<starRate)sh="pentagon";
    else if(r<starRate+.20)sh=choice(Object.keys(KIND_SHAPE).map(k=>KIND_SHAPE[k]).filter(s=>s!==KIND_SHAPE[kind]));
    else sh=KIND_SHAPE[kind];
  }
  const g={uid:gemUidSeq++,kind,defId,level:1,xp:0,rarity:"common",shape:sh};
  if(kind==="support"){const d=SUPPORT_GEMS.find(x=>x.id===defId);if(d&&d.rarity)g.rarity=d.rarity;}
  return g;
};
rollGem=function(good){
  const r=Math.random();
  if(r<.45){const roll=Math.random();
    if(roll<(good?.10:.05))return makeGem("support",choice(RARE_SUPPORTS.filter(x=>x.rarity==="legendary")).id);
    if(roll<(good?.38:.24))return makeGem("support",choice(RARE_SUPPORTS.filter(x=>x.rarity==="rare")).id);
    return makeGem("support",choice(SUPPORT_GEMS.filter(x=>!x.rarity)).id);}
  if(r<.70)return makeGem("martial",choice(MARTIAL_GEMS).id);
  if(r<.85)return makeGem("xinfa",choice(XINFA).id);
  return makeGem("qishu",choice(QISHU).id);
};
gemName=function(g){
  const d=gemDef(g);
  const cat=g.kind==="support"?"·"+GEM_CATS[d.cat].name:"";
  const variant=g.shape==="pentagon"?"·☆萬象":g.shape!==KIND_SHAPE[g.kind]?"·變體形":"";
  return `${SHAPES[g.shape]} ${d.name}（${KIND_NAME[g.kind]}${cat} Lv.${g.level}${variant}）`;
};
/* ---- 插槽形狀紋譜 ---- */
assignSocketShapes=function(inst){
  if(inst.trait==="allStar"){inst.sockets.forEach(s=>s.shape="pentagon");
    inst.patternName="☆☆☆";return;}
  const patterns={
    2:[["circle","triangle"],["circle","square"],["triangle","circle"]],
    3:[["circle","triangle","triangle"],["circle","triangle","square"],["circle","circle","triangle"]],
    4:[["circle","triangle","triangle","square"],["circle","circle","triangle","triangle"],["circle","triangle","square","triangle"]],
    5:[["circle","triangle","triangle","square","pentagon"],["circle","circle","triangle","triangle","square"],["circle","triangle","triangle","triangle","square"]],
    6:[["circle","triangle","triangle","circle","triangle","pentagon"]]};
  const list=patterns[inst.sockets.length]||patterns[4];
  const pat=list[Math.abs((inst.wid?inst.wid.length:0)+(inst.uid||0))%list.length];
  inst.sockets.forEach((s,i)=>s.shape=pat[i%pat.length]);
  inst.patternName=inst.sockets.map(s=>SHAPES[s.shape]).join("");
};
shapeFits=function(socket,gem){
  return socket.shape==="pentagon"||gem.shape==="pentagon"||gem.shape===socket.shape;};
gemScale=function(inst,socket,gem){
  const d=gemDef(gem);
  let v=(inst.trait==="anyPath"||!d.path||d.path===socket.color)?1:.65; /* 跨勁路效果 65% */
  if(socket.corrupted)v*=1.5; /* 腐化插槽效果 +50% */
  if(inst.trait==="extraQual")v*=1.35; /* 質變插槽效果 +35% */
  return v;
};
effGemLevel=function(inst,gem){
  let v=gem.level;
  if(inst){
    if(inst.trait==="gemLevel")v+=1;
    if(inst.trait==="gemLevel2")v+=2;
    const s=inst.sockets.find(x=>x.gem===gem);
    if(s&&s.corrupted)v+=2; /* 腐化插槽等級 +2 */
  }
  return v;
};
function applyLegendaryTrait(inst){
  if(!inst.trait)return inst;
  inst.legendary=true;
  if(inst.trait==="allStar")assignSocketShapes(inst);
  if(inst.trait==="allLinked")inst.links=inst.links.map(()=>true);
  if(inst.trait==="sixHole"){
    const paths=Object.keys(PATHS),w=WBY[inst.wid];
    while(inst.sockets.length<6)
      inst.sockets.push({color:Math.random()<.6?w.path:choice(paths),gem:null});
    inst.links=Array.from({length:5},()=>true);
    assignSocketShapes(inst);
  }
  if(inst.trait==="freeSupport"&&!inst.freeSupportId){
    inst.freeSupportId=choice(["lianhuan","guangxiu","jianqi","poshifu","canying","fukong","liuyun"]);
    inst.freeSupportLv=3;
  }
  if(inst.trait==="corrupted"&&!inst.sockets.some(s=>s.corrupted)){
    const idx=inst.sockets.length>1?irand(1,inst.sockets.length-1):0;
    inst.sockets[idx].corrupted=true;
  }
  return inst;
}
const _prevMakeWeapon=makeWeapon;
makeWeapon=function(wid,rarity){
  const inst=_prevMakeWeapon(wid,rarity);
  assignSocketShapes(inst);
  if(rarity>=4){
    inst.trait=choice(["allStar","allLinked","gemLevel","gemLevel2","anyPath",
      "freeSupport","extraQual","sixHole","corrupted","allStar","freeSupport","extraQual"]);
  }else if(rarity===3&&Math.random()<.35){
    inst.trait=choice(["allLinked","gemLevel","anyPath","freeSupport","extraQual","corrupted"]);
  }else inst.trait=null;
  applyLegendaryTrait(inst);
  return inst;
};
socketSummary=function(inst){
  if(!inst.sockets[0].shape)assignSocketShapes(inst);
  return inst.sockets.map(s=>{
    const gold=s.shape==="pentagon"||inst.trait;
    return `<span class="path-dot" style="background:${PATHS[s.color].color}"></span>`+
      `<span style="${gold?"color:#8a5f1f;font-weight:900":""}${s.corrupted?"color:#7a1f3d":""}">${SHAPES[s.shape]}${s.corrupted?"鎖":""}${s.gem?"●":"○"}</span>`;
  }).join(" ")+(inst.trait?` <b style="color:#8a5f1f">☆${TRAIT_INFO[inst.trait].name}</b>`:"");
};
/* ---- 輔助修正聚合（含免費支援 / 質變插槽 / 新修正鍵） ---- */
const FLAG_ONLY_KEYS=["crit","critDmg","moveSpeed","deriveDmg","innerRegen",
  "cancelWindow","bufferBonus","juggleBonus","swapCdCut","airCancel","commandDerive","heavyCancel"];
function freeSupportDef(inst){
  if(!inst||inst.trait!=="freeSupport"||!inst.freeSupportId)return null;
  return SUPPORT_GEMS.find(x=>x.id===inst.freeSupportId)||null;
}
function applySupportMods(m,mods,scale){
  Object.keys(mods).forEach(k=>{
    if(FLAG_ONLY_KEYS.includes(k))return;
    if(k==="costMult"||k==="cdMult")m[k]*=1+(mods[k]-1)*scale;
    else if(k==="extraHits"||k==="extraProj"||k==="chain")m[k]+=Math.round(mods[k]*scale);
    else m[k]=(m[k]||0)+mods[k]*scale;
  });
}
function supportTagOk(defId,moveTags){
  if(!moveTags)return true;
  const mods=(SUPPORT_GEMS.find(x=>x.id===defId)||{}).mods||{};
  return supportTagsOf(defId).some(t=>moveTags.includes(t))||mods.extraProj||mods.afterimage;
}
gemMods=function(inst,idx,moveTags){
  const m={range:0,arc:0,dmg:0,posture:0,costMult:1,cdMult:1,extraHits:0,extraProj:0,chain:0,
    deriveWindow:0,afterimage:0,bleed:0,poison:0,burn:0,stunChance:0,innerGain:0,flowGain:0,
    freezeChance:0,freezeDur:0,statusDur:0,jingqiGain:0,lifesteal:0,projSpeed:0,airDmg:0};
  const group=linkedGroup(inst,idx);
  const linkBonus=1+Math.max(0,group.length-2)*.12;
  m.linkCount=group.length;
  group.forEach(i=>{
    const s=inst.sockets[i];if(!s.gem||s.gem.kind!=="support")return;
    if(!supportTagOk(s.gem.defId,moveTags))return;
    const scale=gemScale(inst,s,s.gem)*(1+(effGemLevel(inst,s.gem)-1)*.18)*linkBonus;
    applySupportMods(m,gemDef(s.gem).mods,scale);
  });
  const free=freeSupportDef(inst);
  if(free&&supportTagOk(free.id,moveTags)){
    m.freeSupport=free.name;
    applySupportMods(m,free.mods,(1+((inst.freeSupportLv||3)-1)*.18)*linkBonus);
  }
  if(inst.trait==="extraQual"){m.extraProj+=1;m.afterimage+=.3;m.dmg+=.15;m.qual=true;}
  return m;
};
supportTagMods=function(tags){
  const m={range:0,arc:0,dmg:0,posture:0,extraHits:0,extraProj:0,chain:0,afterimage:0,
    bleed:0,poison:0,burn:0,stunChance:0,innerGain:0,flowGain:0,
    freezeChance:0,freezeDur:0,statusDur:0,jingqiGain:0,lifesteal:0,projSpeed:0,airDmg:0};
  if(!G||!tags||!tags.length)return m;
  const inst=curInst();if(!inst)return m;
  inst.sockets.forEach(s=>{
    if(!s.gem||s.gem.kind!=="support")return;
    if(!supportTagsOf(s.gem.defId).some(t=>tags.includes(t)))return;
    const scale=gemScale(inst,s,s.gem)*(1+(effGemLevel(inst,s.gem)-1)*.18);
    applySupportMods(m,gemDef(s.gem).mods,scale);
  });
  const free=freeSupportDef(inst);
  if(free&&supportTagsOf(free.id).some(t=>tags.includes(t)))
    applySupportMods(m,free.mods,1+((inst.freeSupportLv||3)-1)*.18);
  return m;
};
const _prevComputeFlags=computeSupportFlags;
computeSupportFlags=function(){
  const flags=_prevComputeFlags();
  ["crit","critDmg","moveSpeed","deriveDmg","innerRegen"].forEach(k=>{if(flags[k]==null)flags[k]=0;});
  if(!G)return flags;
  const inst=curInst();if(!inst)return flags;
  const addFlags=(mods,scale,allKeys)=>{
    Object.keys(mods).forEach(k=>{
      if(FLAG_ONLY_KEYS.includes(k))flags[k]=(flags[k]||0)+mods[k]*scale;
      else if(allKeys&&["deflect","reflect","execute","swapBuff","qingCancel","qingCd",
        "chargeRate","heavyDmg","heavyDash","deflectShadow","bloodBurst","poisonBurst",
        "reflectField","swapShadow","killExplode"].includes(k))
        flags[k]=(flags[k]||0)+mods[k]*scale;
    });};
  inst.sockets.forEach(s=>{
    if(!s.gem||s.gem.kind!=="support")return;
    const scale=gemScale(inst,s,s.gem)*(1+(effGemLevel(inst,s.gem)-1)*.15);
    addFlags(gemDef(s.gem).mods,scale,false);
  });
  const free=freeSupportDef(inst);
  if(free)addFlags(free.mods,1+((inst.freeSupportLv||3)-1)*.15,true);
  return flags;
};
const _prevResonanceCounts=resonanceCounts;
resonanceCounts=function(){
  const counts=_prevResonanceCounts();
  if(G)[G.equippedUid,G.subUid].forEach(uid=>{
    const inst=G.inventory.find(i=>i.uid===uid);
    const free=inst&&freeSupportDef(inst);
    if(free)counts[free.cat]++;
  });
  return counts;
};
/* ---- 起始寶石與傳奇兵器（可立即體驗全星形插槽） ---- */
initGems=function(){
  gemUidSeq=1;
  G.gemBag=[];G.gemCds={};G.swapBuff=false;G.swapBuffAmt=.5;G.qishuCdMax=[0,0];
  G.belt={name:"俠客腰帶",trait:null,links:[true,true],sockets:[
    {color:"ji",shape:"diamond",gem:null},
    {color:"rou",shape:"diamond",gem:null},
    {color:"ji",shape:"triangle",gem:null}]};
  const main=G.inventory.find(i=>i.uid===G.equippedUid);
  const sub=G.inventory.find(i=>i.uid===G.subUid);
  [main,sub].forEach(inst=>{if(!inst.sockets[0].shape)assignSocketShapes(inst);});
  const mainDef=WBY[main.wid];
  const martial=MARTIAL_GEMS.find(m=>gemAllowed(m,mainDef)&&m.path===mainDef.path)
    ||MARTIAL_GEMS.find(m=>gemAllowed(m,mainDef));
  const sup1=SUPPORT_GEMS.find(s=>PATH_CATS[mainDef.path].includes(s.cat));
  main.sockets[0].gem=makeGem("martial",martial.id,main.sockets[0].shape);
  if(main.sockets[1]){main.links[0]=true;
    main.sockets[1].gem=makeGem("support",sup1.id,main.sockets[1].shape);}
  if(main.sockets[2]){main.links[1]=true;
    const rareId=mainDef.path==="feng"||mainDef.path==="ji"?"sancai":mainDef.path==="zhong"?"xuebaofu":"fanzhenyu";
    main.sockets[2].gem=makeGem("support",rareId,main.sockets[2].shape);}
  sub.sockets[0].gem=makeGem("xinfa","hunyuan",sub.sockets[0].shape);
  G.belt.sockets[0].gem=makeGem("qishu","yunshou","diamond");
  G.belt.sockets[1].gem=makeGem("qishu","tayue","diamond");
  /* 起始傳奇兵器：全星形萬象插槽，任何寶石皆可鑲（兵器庫裝備體驗） */
  const legendWid=G.sect.mastery.find(id=>id!==main.wid&&id!==sub.wid)||sub.wid;
  const legend=makeWeapon(legendWid,3);
  legend.trait="allStar";legend.freeSupportId=null;
  legend.sockets.forEach(s=>{s.corrupted=false;});
  applyLegendaryTrait(legend);
  legend.name="萬象·"+WBY[legendWid].name;
  G.starterLegendaryUid=legend.uid;
  G.inventory.push(legend);
  /* 寶石袋：一組可立即替換、形狀各異（含星形萬象與變體形） */
  G.gemBag.push(
    makeGem("support","lianhuan","triangle"),makeGem("support","fukong","triangle"),
    makeGem("support","liuyun","triangle"),makeGem("support","hanshuang","triangle"),
    makeGem("support","jizhong","square"),
    makeGem("martial",choice(MARTIAL_GEMS.filter(m=>m.id!==martial.id)).id,"pentagon"),
    makeGem("martial",choice(MARTIAL_GEMS).id,"circle"),
    makeGem("xinfa",choice(XINFA.filter(x=>x.path===mainDef.path||!x.path)).id,"square"),
    makeGem("qishu","jinglei","diamond"),
    makeGem("support","xieshi","triangle"));
  refreshGemState();
};
/* ---- 可鑲判定：形狀 / 類別 / 武器為硬限制，勁路不合為打折警示 ---- */
function gemFitInfo(where,inst,idx,gem){
  const socket=inst.sockets[idx],d=gemDef(gem);
  const reasons=[],warnings=[];
  if(socket.corrupted&&socket.gem)reasons.push("腐化鎖定·不可替換");
  if(where==="belt"&&!(gem.kind==="qishu"||gem.kind==="support"))
    reasons.push("類別不合·腰帶只鑲奇術/輔助");
  if(where!=="belt"&&gem.kind==="qishu")
    reasons.push("類別不合·奇術鑲腰帶");
  if(!shapeFits(socket,gem))
    reasons.push("形狀不合·插槽"+SHAPES[socket.shape]+SHAPE_INFO[socket.shape].name+
      "≠寶石"+SHAPES[gem.shape]+SHAPE_INFO[gem.shape].name);
  if(gem.kind==="martial"&&where!=="belt"&&!gemAllowed(d,WBY[inst.wid]))
    reasons.push("武器不合·限制："+allowText(d));
  if(d.path&&inst.trait!=="anyPath"&&d.path!==socket.color)
    warnings.push("勁路不合·"+PATHS[d.path].name+"≠插槽"+PATHS[socket.color].name+"，效果 65%");
  if(gem.level>G.level+3)warnings.push("等級需求未滿·效果打折");
  if(gem.kind==="support"){
    const linkedMartial=linkedGroup(inst,idx).map(j=>inst.sockets[j].gem)
      .find(g=>g&&g.kind==="martial");
    if(linkedMartial&&!supportTagOk(gem.defId,GEM_KIND_TAGS[gemDef(linkedMartial).kind]||["近戰"]))
      warnings.push("標籤不合·連結秘技「"+gemDef(linkedMartial).name+"」不受益（基礎招仍可）");
    if(inst.sockets.some((s,j)=>j!==idx&&s.gem&&s.gem.defId===gem.defId&&s.gem.kind==="support"))
      warnings.push("已鑲同名輔助");
  }
  if(socket.corrupted&&!socket.gem)warnings.push("腐化插槽·鑲入後鎖定不可卸（等級+2、效果+50%）");
  return {ok:reasons.length===0,reasons,warnings};
}
function martialMetricsAt(inst,idx){
  const s=inst.sockets[idx];
  if(!s.gem||s.gem.kind!=="martial")return null;
  const def=gemDef(s.gem),tags=GEM_KIND_TAGS[def.kind]||["近戰"];
  const mods=gemMods(inst,idx,tags),lv=effGemLevel(inst,s.gem);
  return {name:def.name,lv,
    cost:Math.round(def.cost*mods.costMult*(1+(lv-1)*.08)),
    cd:(def.cd*mods.cdMult*Math.max(.7,1-(lv-1)*.03)).toFixed(1),
    dmgPct:Math.round((1+mods.dmg)*gemScale(inst,s,s.gem)*(1+(lv-1)*.14)*100),
    rangePct:Math.round(mods.range*100),extraHits:mods.extraHits,extraProj:mods.extraProj};
}
function gemPreviewText(where,inst,idx,gem,fit){
  if(!fit.ok)return "";
  const socket=inst.sockets[idx],old=socket.gem,d=gemDef(gem);
  const beforeM=martialMetricsAt(inst,idx);
  const linkedIdx=linkedGroup(inst,idx).find(j=>j!==idx&&inst.sockets[j].gem&&
    inst.sockets[j].gem.kind==="martial");
  const beforeLinked=linkedIdx!=null?martialMetricsAt(inst,linkedIdx):null;
  const beforeRes=resonanceCounts();
  socket.gem=gem;
  const afterM=martialMetricsAt(inst,idx);
  const afterLinked=linkedIdx!=null?martialMetricsAt(inst,linkedIdx):null;
  const afterRes=resonanceCounts();
  socket.gem=old;
  const parts=[];
  if(gem.kind==="martial"&&afterM){
    parts.push((old?"替換預覽：":"鑲入預覽：")+"秘技「"+afterM.name+"」Lv."+afterM.lv+
      " 內力 "+(beforeM?beforeM.cost+"→":"")+afterM.cost+
      " · 冷卻 "+(beforeM?beforeM.cd+"→":"")+afterM.cd+"s"+
      " · 威力 "+(beforeM?beforeM.dmgPct+"%→":"")+afterM.dmgPct+"%"+
      (afterM.extraProj?" · 多重+"+afterM.extraProj+"（"+translateText(WBY[inst.wid]||curWeapon().def,afterM.extraProj)+"）":""));
  }else if(gem.kind==="support"){
    if(beforeLinked&&afterLinked)
      parts.push("替換預覽：連結秘技「"+afterLinked.name+"」威力 "+beforeLinked.dmgPct+"%→"+afterLinked.dmgPct+
        "% · 範圍 "+beforeLinked.rangePct+"%→"+afterLinked.rangePct+"%"+
        (afterLinked.extraHits!==beforeLinked.extraHits?" · 追加段 "+beforeLinked.extraHits+"→"+afterLinked.extraHits:"")+
        (afterLinked.extraProj!==beforeLinked.extraProj?" · 多重 "+beforeLinked.extraProj+"→"+afterLinked.extraProj:""));
    else parts.push("鑲入預覽：強化標籤「"+supportTagsOf(gem.defId).join("/")+"」的招式（基礎招與寶石招皆可）");
    if(afterRes[d.cat]!==beforeRes[d.cat])
      parts.push(GEM_CATS[d.cat].name+"共鳴 "+beforeRes[d.cat]+"→"+afterRes[d.cat]+
        (afterRes[d.cat]>=2&&beforeRes[d.cat]<2?"（觸發共鳴！）":""));
  }else if(gem.kind==="qishu"){
    parts.push((old?"替換預覽：「"+gemDef(old).name+"」→":"鑲入預覽：")+"奇術「"+d.name+
      "」精氣 "+d.cost+" · 冷卻 "+d.cd+"s（HUD 圖示顯示冷卻）");
  }else{
    parts.push((old?"替換預覽：「"+gemDef(old).name+"」→":"鑲入預覽：")+"心法「"+d.name+"」"+d.desc);
  }
  if(old&&old.kind==="support"&&gem.kind!=="support")
    parts.push("卸下輔助「"+gemDef(old).name+"」，其修正移除");
  return parts.join("；");
}
/* ---- 插槽呈現（傳奇金框 / 腐化鎖定 / 奇術冷卻徽章） ---- */
socketHtml=function(where,inst){
  if(!inst.sockets[0].shape)assignSocketShapes(inst);
  return `<div class="socket-row">${inst.sockets.map((s,i)=>{
    const sel=selectedSocket&&selectedSocket.where===where&&selectedSocket.idx===i;
    const g=s.gem,d=g?gemDef(g):null;
    const mismatch=g&&d.path&&inst.trait!=="anyPath"&&d.path!==s.color;
    const qcd=(where==="belt"&&g&&g.kind==="qishu"&&G.qishuCds[i]>0)
      ?`<span class="cd-badge">冷卻 ${G.qishuCds[i].toFixed(1)}s</span>`:"";
    const traitTag=s.corrupted?`<span class="trait-tag">腐化鎖定${g?"·不可卸":"·鑲入即鎖"}</span>`
      :s.shape==="pentagon"?`<span class="trait-tag">☆萬象插槽·任意寶石</span>`:"";
    return `${i>0?`<div class="link-bar ${inst.links[i-1]?"on":""}"></div>`:""}
    <button class="socket ${sel?"sel":""} ${inst.trait||s.shape==="pentagon"?"legendary":""} ${s.corrupted?"corrupted":""}"
      data-socket="${where}:${i}" style="border-color:${PATHS[s.color].color}"
      aria-label="${where==="belt"?"腰帶":inst.name}插槽 ${i+1}，${PATHS[s.color].name}勁路，${shapeLabel(s.shape)}${g?"，已鑲 "+d.name:"，空槽"}">
      <span class="path-dot" style="background:${PATHS[s.color].color}"></span>${PATHS[s.color].name} ${SHAPES[s.shape]}${SHAPE_INFO[s.shape].name}
      ${traitTag}
      ${g?`<span class="gem-ic">${gemIconHtml(g.kind,"")}</span><b>${SHAPES[g.shape]} ${d.name}</b>
          <small>Lv.${effGemLevel(inst,g)}${effGemLevel(inst,g)!==g.level?"（寶石 Lv."+g.level+"）":""}${g.rarity&&g.rarity!=="common"?" · "+RARITY_GEM[g.rarity]:""}${mismatch?" · 跨勁路 65%":""}</small>${qcd}`
         :`<span class="gem-ic" style="opacity:.35">空</span><small>點選後過濾可鑲寶石</small>`}
    </button>`;}).join("")}</div>`+
    (freeSupportDef(inst)?`<span class="free-support">☆免費支援：「${freeSupportDef(inst).name}」Lv.${inst.freeSupportLv||3} 視同已鑲，不佔插槽</span>`:"");
};
const _prevMartialTooltip=martialTooltip;
martialTooltip=function(inst,idx){
  const html=_prevMartialTooltip(inst,idx);
  if(!html)return html;
  const s=inst.sockets[idx];
  const extra=[];
  if(s.gem)extra.push("寶石形狀 "+shapeLabel(s.gem.shape)+"（"+gemShapeNote(s.gem)+"）");
  if(inst.trait)extra.push("傳奇插槽「"+TRAIT_INFO[inst.trait].name+"」"+traitDesc(inst));
  if(s.corrupted)extra.push("腐化插槽：等級+2、效果+50%、鎖定不可卸");
  return html.replace(/<\/div>$/,"")+(extra.length?"<br>"+extra.join(" · "):"")+"</div>";
};
/* ---- 寶石袋過濾 / 排序 / 搜尋 ---- */
const gemFilter={onlyFit:true,kind:"all",path:"all",sort:"fit",search:""};
function gemSearchText(g){
  const d=gemDef(g);
  return [d.name,d.desc||"",KIND_NAME[g.kind],SHAPE_INFO[g.shape].name,
    g.kind==="support"?GEM_CATS[d.cat].name+" "+supportTagsOf(g.defId).join(" "):"",
    d.path?PATHS[d.path].name:"",g.rarity||""].join(" ").toLowerCase();
}
function renderGemBagList(){
  const wrap=$("#gemBagWrap");if(!wrap||!G)return;
  const selInst=selectedSocket?holderInst(selectedSocket.where):null;
  const entries=G.gemBag.map((g,i)=>({g,i,
    fit:selInst?gemFitInfo(selectedSocket.where,selInst,selectedSocket.idx,g):null}));
  const total=entries.length;
  const fitCount=entries.filter(e=>e.fit&&e.fit.ok).length;
  let shown=entries.filter(e=>{
    if(gemFilter.onlyFit&&selInst&&!e.fit.ok)return false;
    if(gemFilter.kind!=="all"&&e.g.kind!==gemFilter.kind)return false;
    if(gemFilter.path!=="all"){
      const d=gemDef(e.g);
      if(gemFilter.path.startsWith("path:")&&d.path!==gemFilter.path.slice(5))return false;
      if(gemFilter.path.startsWith("cat:")&&!(e.g.kind==="support"&&d.cat===gemFilter.path.slice(4)))return false;
    }
    if(gemFilter.search&&!gemSearchText(e.g).includes(gemFilter.search.toLowerCase()))return false;
    return true;
  });
  const rarRank={legendary:3,rare:2,common:1};
  shown.sort((a,b)=>{
    if(gemFilter.sort==="level")return b.g.level-a.g.level;
    if(gemFilter.sort==="rarity")return (rarRank[b.g.rarity]||1)-(rarRank[a.g.rarity]||1)||b.g.level-a.g.level;
    if(gemFilter.sort==="kind")return a.g.kind.localeCompare(b.g.kind)||b.g.level-a.g.level;
    if(gemFilter.sort==="path"){
      const pa=gemDef(a.g).path||(a.g.kind==="support"?gemDef(a.g).cat:"");
      const pb=gemDef(b.g).path||(b.g.kind==="support"?gemDef(b.g).cat:"");
      return String(pa).localeCompare(String(pb))||b.g.level-a.g.level;}
    /* 契合優先：可鑲 > 警示少 > 稀有 > 等級 */
    const fa=a.fit?(a.fit.ok?0:1):0,fb=b.fit?(b.fit.ok?0:1):0;
    return fa-fb||((a.fit?a.fit.warnings.length:0)-(b.fit?b.fit.warnings.length:0))||
      (rarRank[b.g.rarity]||1)-(rarRank[a.g.rarity]||1)||b.g.level-a.g.level;
  });
  const countEl=$("#gemFilterCount");
  if(countEl)countEl.textContent=selInst
    ?`可鑲 ${fitCount} / 共 ${total} 顆${gemFilter.onlyFit?"（不可鑲已隱藏）":"（不可鑲灰階置底）"} · 顯示 ${shown.length}`
    :`共 ${total} 顆——先點選插槽`;
  if(!shown.length){
    wrap.innerHTML=`<p style="color:var(--ink2);line-height:1.8">目前過濾下沒有寶石。`+
      (total&&gemFilter.onlyFit?`此插槽可鑲 ${fitCount} 顆——<button class="small-btn" id="showAllGemsBtn">顯示全部（含不可鑲原因）</button>`:
       "精英、Boss、寶箱、偷師與兵器庫商店可獲得寶石。")+`</p>`;
    const b=$("#showAllGemsBtn");
    if(b)b.onclick=()=>{gemFilter.onlyFit=false;openGems();};
    return;
  }
  wrap.innerHTML=shown.map(({g,i,fit})=>{
    const d=gemDef(g);
    const cat=g.kind==="support"?`<span style="color:${GEM_CATS[d.cat].color}">${GEM_CATS[d.cat].name}</span> · `:"";
    const restrict=g.kind==="martial"
      ?`<small>秘技標籤 ${(GEM_KIND_TAGS[d.kind]||[]).join("/")} · 限制：${allowText(d)}</small>`
      :g.kind==="support"
      ?`<small>標籤 ${supportTagsOf(d.id).join("/")} · 等級提升修正幅度（量變），消耗取捨見說明</small>`:"";
    const tags=fit?(fit.ok?`<span class="ok-tag">可鑲 ✓</span>`:"")+
      fit.reasons.map(r=>`<span class="reason">${r}</span>`).join("")+
      fit.warnings.map(w=>`<span class="warn">${w}</span>`).join(""):"";
    const preview=selInst&&fit&&fit.ok?gemPreviewText(selectedSocket.where,selInst,selectedSocket.idx,g,fit):"";
    return `<button class="gem-chip ${fit&&!fit.ok?"incompat":""}" data-baggem="${i}" ${fit&&!fit.ok?"disabled":""}
      style="${g.rarity==="legendary"?"border-color:#b3392b;background:#fdf0e8":g.rarity==="rare"?"border-color:#a87c2f;background:#fdf6e0":""}"
      title="${d.name}｜${shapeLabel(g.shape)}｜${gemShapeNote(g)}｜${d.desc||""}">
      ${gemIconHtml(g.kind)}<b>${SHAPES[g.shape]} ${d.name}</b> Lv.${g.level}${g.rarity&&g.rarity!=="common"?` <span style="color:${g.rarity==="legendary"?"#b3392b":"#a87c2f"};font-weight:900">${RARITY_GEM[g.rarity]}</span>`:""}
      ${g.shape==="pentagon"?` <span style="color:#8a5f1f;font-weight:900">☆萬象</span>`:g.shape!==KIND_SHAPE[g.kind]?` <span style="color:#8a5f1f;font-weight:900">變體形</span>`:""}
      <small>${cat}${KIND_NAME[g.kind]}${d.path?" · "+PATHS[d.path].name+"勁路":""} · ${shapeLabel(g.shape)}</small>
      <small>${d.desc||""}</small>${restrict}
      <small>${gemShapeNote(g)} · 經驗 ${g.xp}/${g.level*8}</small>
      <span>${tags}</span>
      ${preview?`<span class="preview"><b>預覽</b> ${preview}</span>`:""}
    </button>`;
  }).join("");
  wrap.querySelectorAll("[data-baggem]").forEach(b=>b.onclick=()=>{
    if(!selectedSocket){toast("先點選一個插槽，再選寶石鑲嵌。");return;}
    const gem=G.gemBag[+b.dataset.baggem];
    const inst=holderInst(selectedSocket.where),socket=inst.sockets[selectedSocket.idx];
    const fit=gemFitInfo(selectedSocket.where,inst,selectedSocket.idx,gem);
    if(!fit.ok){toast("不可鑲："+fit.reasons.join("；"));return;}
    if(socket.gem)G.gemBag.push(socket.gem);
    socket.gem=gem;G.gemBag.splice(+b.dataset.baggem,1);
    refreshGemState();buildGemBar();buildQishuBar();updateHud();
    const counts=resonanceCounts();
    const active=Object.keys(counts).filter(c=>counts[c]>=2).map(c=>GEM_CATS[c].name+"共鳴");
    toast(`鑲嵌 <b>${gemName(gem)}</b>${socket.corrupted?"——腐化鎖定，不可卸下":""}`+
      `${active.length?"——"+active.join("、")+" 生效中":""}`);
    openGems();
  });
}
function reforgeSocketShape(targetShape){
  if(!selectedSocket)return;
  const inst=holderInst(selectedSocket.where),socket=inst.sockets[selectedSocket.idx];
  if(socket.corrupted&&socket.gem){toast("腐化插槽已鎖定，不可重鑄。");return;}
  const cost=targetShape?90:40;
  if(G.gold<cost){toast(`銀兩不足（重鑄需 ${cost} 兩，目前 ${G.gold} 兩）。`);return;}
  G.gold-=cost;
  let next=targetShape;
  if(!next){
    const pool=selectedSocket.where==="belt"
      ?["diamond","diamond","triangle","triangle","pentagon"]
      :["circle","triangle","triangle","square","pentagon"];
    next=choice(pool.filter(s=>s!==socket.shape));
  }
  const oldShape=socket.shape;socket.shape=next;
  if(inst.trait==="allStar")inst.trait=null,inst.legendary=false; /* 重鑄破壞全星形特性 */
  let ejected="";
  if(socket.gem&&!shapeFits(socket,socket.gem)){
    G.gemBag.push(socket.gem);
    ejected=`原寶石「${gemDef(socket.gem).name}」形狀不合，已卸回寶石袋。`;
    socket.gem=null;
  }
  refreshGemState();buildGemBar();buildQishuBar();updateHud();
  toast(`插槽形狀重鑄：${shapeLabel(oldShape)} → <b>${shapeLabel(next)}</b>（-${cost} 兩）。${ejected}`);
  openGems();
}
openGems=function(){
  if(!G)return;G.paused=true;refreshGemState();
  if(!selectedSocket)selectedSocket={where:"main",idx:0};
  const main=holderInst("main"),sub=holderInst("sub");
  const counts=resonanceCounts();
  const resHtml=Object.keys(GEM_CATS).map(c=>{
    const lv=G.resonance[c],cat=PATH_CATS[WBY[main.wid].path].includes(c);
    return `<div class="chip ${lv>0?"on":""}" style="cursor:default">
      <b style="color:${GEM_CATS[c].color}">${GEM_CATS[c].name}</b> ${counts[c]}/3 ${"●".repeat(counts[c])}${"○".repeat(Math.max(0,3-counts[c]))}
      ${cat?"<small>當前武學對應類別</small>":""}
      <small>${lv>=2?GEM_CATS[c].res3:lv>=1?GEM_CATS[c].res2:"湊滿 2 顆同類輔助寶石觸發共鳴（質變招式）"}</small></div>`;
  }).join("");
  const selInst=holderInst(selectedSocket.where);
  const selSocket=selInst.sockets[selectedSocket.idx];
  const holderSec=(where,inst,title)=>`<div class="build-sec"><h4>${title} · ${inst.name}`+
    `（${inst.patternName||""} 紋譜 · 插槽 ${inst.sockets.length} 孔）</h4>`+
    (inst.trait?`<div class="trait-banner ${inst.trait==="corrupted"?"corrupt":""}">☆傳奇插槽「${TRAIT_INFO[inst.trait].name}」——${traitDesc(inst)}</div>`:"")+
    socketHtml(where,inst)+
    (where!=="belt"?inst.sockets.map((s,i)=>martialTooltip(inst,i)).join(""):"")+
    `</div>`;
  const reforgeShapes=selectedSocket.where==="belt"?["diamond","triangle"]:["circle","triangle","square"];
  openModal(modalHead("寶石鑲嵌","點選插槽 → 下方自動過濾可鑲寶石（形狀/類別/武器相容），不可鑲隱藏或灰階標示原因")+
  `<p style="font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0 0 6px">
    <b>形狀 = 插槽相容</b>（相當於 POE 插槽顏色），同時編碼類別。同名寶石多種形狀是<b>掉落變體</b>：本形最常見、變體形可鑲進該形狀插槽、☆星形萬象最稀有且任意插槽可鑲；☆星形插槽則任意寶石可鑲。插槽形狀由裝備紋譜決定，可用銀兩<b>重鑄形狀</b>（對應 POE 洗色）。<br>
    <b>武學寶石=額外秘技</b>（5 鍵，有武器/勁路限制）；<b>輔助寶石靠標籤作用</b>（近戰/蓄力/浮空/位移/投射/卸勢/處決/範圍/持續），等級是量變、稀有寶石是質變、同類累積是共鳴。跨勁路鑲嵌效果 65%（警示但可鑲）。</p>
   <div class="shape-legend" aria-label="寶石形狀圖例">
     <span>○ 圓形 = 武學寶石</span><span>△ 三角形 = 輔助寶石</span>
     <span>□ 方形 = 心法寶石</span><span>◇ 菱形 = 奇術寶石</span>
     <span class="star">☆ 星形 = 萬象通用（任意插槽/任意寶石）</span>
   </div>
   <div class="build-sec"><h4>共鳴（輔助寶石類別計數，含免費支援）</h4><div class="chip-row">${resHtml}</div></div>`+
  holderSec("main",main,"主武器")+
  holderSec("sub",sub,"副武器")+
  holderSec("belt",G.belt,"腰帶 · 奇術寶石（Z / X）")+
  `<div class="sel-socket-panel">
     <b>已選插槽</b>：${selectedSocket.where==="belt"?"腰帶":selInst.name} 第 ${selectedSocket.idx+1} 孔 ·
     ${PATHS[selSocket.color].name}勁路 · ${shapeLabel(selSocket.shape)}
     ${selSocket.corrupted?" · <b style=\"color:#7a1f3d\">腐化插槽</b>":""}
     ${selSocket.gem?` · 已鑲「${gemName(selSocket.gem)}」Lv.${effGemLevel(selInst,selSocket.gem)}`:" · 空槽"}
     <div class="row">
       ${selSocket.gem&&!selSocket.corrupted?`<button class="small-btn" id="unsocketBtn">卸下「${gemDef(selSocket.gem).name}」</button>`:""}
       ${selSocket.gem&&selSocket.corrupted?`<span style="color:#7a1f3d;font-weight:900">腐化鎖定：不可卸下或替換</span>`:""}
       <span>重鑄形狀（銀兩 ${G.gold}）：</span>
       <button class="small-btn" id="reforgeRandomBtn">隨機重鑄 40 兩</button>
       ${reforgeShapes.map(s=>`<button class="small-btn" data-reforge="${s}" ${selSocket.shape===s?"disabled":""}>指定 ${SHAPES[s]}${SHAPE_INFO[s].name} 90 兩</button>`).join("")}
     </div>
     <small style="color:var(--ink2)">重鑄後若原寶石形狀不合會卸回寶石袋；隨機重鑄有機會出☆星形萬象插槽。</small>
   </div>
   <div class="build-sec"><h4>寶石袋（${G.gemBag.length}）——點選寶石鑲入已選插槽，卡片含替換預覽</h4>
     <div class="gem-filter">
       <button class="fit-toggle ${gemFilter.onlyFit?"":"off"}" id="onlyFitBtn" aria-pressed="${gemFilter.onlyFit}">
         ${gemFilter.onlyFit?"✓ 只顯示可鑲":"顯示全部（含不可鑲）"}</button>
       <span class="kind-chips" role="group" aria-label="依類別過濾">
         ${[["all","全部"],["martial","○武學"],["support","△輔助"],["xinfa","□心法"],["qishu","◇奇術"]]
           .map(([k,label])=>`<button data-kindfilter="${k}" class="${gemFilter.kind===k?"on":""}">${label}</button>`).join("")}
       </span>
       <label>勁路/類別 <select id="gemPathFilter">
         <option value="all">全部</option>
         ${Object.keys(PATHS).map(p=>`<option value="path:${p}" ${gemFilter.path==="path:"+p?"selected":""}>${PATHS[p].name}勁路</option>`).join("")}
         ${Object.keys(GEM_CATS).map(c=>`<option value="cat:${c}" ${gemFilter.path==="cat:"+c?"selected":""}>${GEM_CATS[c].name}輔助</option>`).join("")}
       </select></label>
       <label>排序 <select id="gemSort">
         ${[["fit","契合優先"],["level","等級"],["rarity","稀有度"],["kind","類別"],["path","勁路/類別"]]
           .map(([v,label])=>`<option value="${v}" ${gemFilter.sort===v?"selected":""}>${label}</option>`).join("")}
       </select></label>
       <input type="search" id="gemSearch" placeholder="搜尋寶石名/標籤/效果…" value="${gemFilter.search.replace(/"/g,"&quot;")}" aria-label="搜尋寶石">
       <span class="filter-count" id="gemFilterCount"></span>
     </div>
     <div class="gem-bag" id="gemBagWrap"></div>
   </div>`);
  renderGemBagList();
  document.querySelectorAll("[data-socket]").forEach(b=>b.onclick=()=>{
    const [where,idx]=b.dataset.socket.split(":");
    selectedSocket={where,idx:+idx};openGems();});
  const un=$("#unsocketBtn");
  if(un)un.onclick=()=>{
    const inst=holderInst(selectedSocket.where),s=inst.sockets[selectedSocket.idx];
    if(s.corrupted){toast("腐化插槽已鎖定，不可卸下。");return;}
    G.gemBag.push(s.gem);s.gem=null;
    refreshGemState();buildGemBar();buildQishuBar();updateHud();openGems();};
  const rr=$("#reforgeRandomBtn");if(rr)rr.onclick=()=>reforgeSocketShape(null);
  document.querySelectorAll("[data-reforge]").forEach(b=>b.onclick=()=>reforgeSocketShape(b.dataset.reforge));
  const ofb=$("#onlyFitBtn");
  if(ofb)ofb.onclick=()=>{gemFilter.onlyFit=!gemFilter.onlyFit;openGems();};
  document.querySelectorAll("[data-kindfilter]").forEach(b=>b.onclick=()=>{
    gemFilter.kind=b.dataset.kindfilter;openGems();});
  const pf=$("#gemPathFilter");if(pf)pf.onchange=()=>{gemFilter.path=pf.value;renderGemBagList();};
  const gs=$("#gemSort");if(gs)gs.onchange=()=>{gemFilter.sort=gs.value;renderGemBagList();};
  const search=$("#gemSearch");
  if(search)search.oninput=()=>{gemFilter.search=search.value;renderGemBagList();};
};
$("#gemBtn").onclick=openGems;
/* ---- 奇術冷卻 HUD：扇形掃描遮罩 + 秒數 + 完成閃光/音效（手機按鈕同步） ---- */
function buildQishuBar(){
  const bar=$("#qishuBar");if(!bar||!G||!G.belt)return;
  bar.innerHTML=[0,1].map(slot=>{
    const s=G.belt.sockets[slot],g=s&&s.gem&&s.gem.kind==="qishu"?s.gem:null;
    const q=g?gemDef(g):null;
    return `<button class="qishu-btn ${q?"":"empty"}" data-qishu-slot="${slot}"
      aria-label="奇術 ${slot===0?"Z":"X"} 槽${q?"「"+q.name+"」精氣 "+q.cost+"，"+q.desc:"（空槽，到寶石介面鑲嵌奇術寶石）"}"
      title="${q?"奇術「"+q.name+"」（"+(slot===0?"Z":"X")+"）精氣 "+q.cost+" · 冷卻 "+q.cd+"s："+q.desc:"奇術空槽——到「寶石」介面鑲嵌◇奇術寶石"}">
      <span class="key">${slot===0?"Z":"X"}</span><span class="cost">${q?q.cost:"—"}</span>
      <span class="ic">${q?q.icon:"奇"}</span><span class="nm">${q?q.name:"空槽"}</span>
      <span class="cdov"></span><span class="cdtxt"></span><span class="cdbar"></span></button>`;
  }).join("");
  bar.querySelectorAll("[data-qishu-slot]").forEach(b=>
    b.addEventListener("pointerdown",e=>{e.preventDefault();castQishu(+b.dataset.qishuSlot);}));
  updateQishuBar();
}
function updateQishuBar(){
  if(!G||!G.belt)return;
  document.querySelectorAll("[data-qishu-slot]").forEach(b=>{
    const slot=+b.dataset.qishuSlot;
    const s=G.belt.sockets[slot],g=s&&s.gem&&s.gem.kind==="qishu"?s.gem:null;
    const q=g?gemDef(g):null;
    const cd=G.qishuCds[slot]||0;
    const max=(G.qishuCdMax&&G.qishuCdMax[slot])||(q?q.cd:1);
    const frac=clamp(cd/Math.max(.1,max),0,1);
    const ov=b.querySelector(".cdov"),txt=b.querySelector(".cdtxt"),bar=b.querySelector(".cdbar");
    if(ov)ov.style.background=cd>0
      ?`conic-gradient(from -90deg, rgba(8,14,12,.80) ${frac*360}deg, rgba(8,14,12,.18) ${frac*360}deg)`
      :"transparent";
    if(txt){txt.style.display=cd>0?"grid":"none";
      txt.textContent=cd>=10?Math.ceil(cd):cd.toFixed(1);}
    if(bar)bar.style.width=((1-frac)*100)+"%";
    b.classList.toggle("no-jingqi",!!q&&cd<=0&&G.jingqi<q.cost);
    b.setAttribute("aria-label","奇術 "+(slot===0?"Z":"X")+" 槽"+
      (q?"「"+q.name+"」"+(cd>0?"冷卻中，剩餘 "+cd.toFixed(1)+" 秒":"可施展，精氣 "+q.cost):"（空槽）"));
  });
}
const _prevCastQishu=castQishu;
castQishu=function(slot){
  if(!G||G.dead||G.paused)return;
  if((G.qishuCds[slot]||0)>0){
    floater(G.player.x,G.player.y-64,"奇術冷卻中 "+G.qishuCds[slot].toFixed(1)+"s","#7fd8b8",14);
    updateQishuBar();return;
  }
  _prevCastQishu(slot);
  if(G.qishuCds[slot]>0){
    if(!G.qishuCdMax)G.qishuCdMax=[0,0];
    G.qishuCdMax[slot]=G.qishuCds[slot];
  }
  updateQishuBar();
};
const _prevUpdateSkillBar=updateSkillBar;
updateSkillBar=function(){_prevUpdateSkillBar();updateQishuBar();};
const _prevUpdate=update;
update=function(dt){
  const prevCds=G?[...G.qishuCds]:null;
  _prevUpdate(dt);
  if(G&&prevCds){
    [0,1].forEach(slot=>{
      if(prevCds[slot]>0&&(G.qishuCds[slot]||0)<=0){
        const btn=document.querySelector(`[data-qishu-slot="${slot}"]`);
        if(btn){btn.classList.remove("cd-ready");void btn.offsetWidth;
          btn.classList.add("cd-ready");
          setTimeout(()=>btn.classList.remove("cd-ready"),700);}
        if(typeof sfxTone==="function")sfxTone(.16,880,1320,.10,"triangle");
        const s=G.belt.sockets[slot];
        if(s&&s.gem&&s.gem.kind==="qishu")
          floater(G.player.x,G.player.y-78,"奇術「"+gemDef(s.gem).name+"」就緒","#7fd8b8",13);
      }
    });
    updateQishuBar();
  }
};
const _prevRefreshGemState=refreshGemState;
refreshGemState=function(){_prevRefreshGemState();if(G&&G.belt)buildQishuBar();};
const _prevStartGame=startGame;
startGame=function(sectIdx){
  _prevStartGame(sectIdx);
  buildQishuBar();
  setTimeout(()=>{if(G&&!G.dead)toast(
    "兵器庫有一把起始<b>傳奇兵器</b>（全☆星形萬象插槽，任何寶石可鑲）——裝備體驗。點「寶石」選插槽會自動過濾可鑲寶石；奇術 Z/X 冷卻看左下圖示。");},2600);
};
/* ---- 構築面板：奇術冷卻顯示 ---- */
const _prevOpenBuild=openBuild;
openBuild=function(){
  _prevOpenBuild();
  if(!G)return;
  const secs=document.querySelectorAll(".build-sec");
  if(secs[2]&&!secs[2].querySelector(".qishu-cd-line")){
    const div=document.createElement("div");
    div.className="qishu-cd-line";
    div.innerHTML=[0,1].map(slot=>{
      const s=G.belt.sockets[slot],g=s&&s.gem&&s.gem.kind==="qishu"?s.gem:null;
      const q=g?gemDef(g):null,cd=G.qishuCds[slot]||0;
      const max=(G.qishuCdMax&&G.qishuCdMax[slot])||(q?q.cd:1);
      const pct=q?clamp((1-cd/Math.max(.1,max))*100,0,100):0;
      return `<div class="qcd"><b>${slot===0?"Z":"X"} 槽 · ${q?q.name:"空槽"}</b>`+
        (q?` 精氣 ${q.cost} · ${cd>0?"<b style=\"color:#b3392b\">冷卻中 "+cd.toFixed(1)+"s</b>":"<b style=\"color:#2e5e52\">可施展</b>"}（精氣 ${Math.floor(G.jingqi)}）`:" 到「寶石」介面鑲◇奇術寶石")+
        `<div class="bar2"><i style="width:${pct}%"></i></div></div>`;
    }).join("");
    secs[2].appendChild(div);
    const note=document.createElement("small");
    note.style.color="var(--ink2)";
    note.textContent="形狀圖例：○圓=武學 △三角=輔助 □方=心法 ◇菱=奇術 ☆星=萬象通用；腰帶第三孔△可鑲輔助寶石支援奇術（降消耗/冷卻）。";
    secs[2].appendChild(note);
  }
};
/* ---- 兵器庫商店：購寶石 / 購傳奇兵器 ---- */
const _prevOpenWeapons=openWeapons;
openWeapons=function(){
  _prevOpenWeapons();
  if(!G)return;
  const row=document.querySelector(".shop-row");
  if(row&&!row.querySelector("#buyGemBtn")){
    const bg=document.createElement("button");
    bg.className="small-btn";bg.id="buyGemBtn";bg.disabled=G.gold<70;
    bg.textContent="購寶石（70 兩，招式/輔助隨機）";
    bg.onclick=()=>{if(G.gold<70)return;G.gold-=70;
      const g=Math.random()<.7
        ?makeGem("support",choice(SUPPORT_GEMS.filter(x=>!x.rarity)).id)
        :makeGem("martial",choice(MARTIAL_GEMS).id);
      G.gemBag.push(g);
      toast(`購得寶石 <b>${gemName(g)}</b>——到「寶石」介面鑲嵌。`);
      updateHud();openWeapons();};
    const bl=document.createElement("button");
    bl.className="small-btn";bl.id="buyLegendaryBtn";bl.disabled=G.gold<300;
    bl.textContent="☆購傳奇兵器（300 兩，保證傳奇插槽）";
    bl.onclick=()=>{if(G.gold<300)return;G.gold-=300;
      const inst=makeWeapon(choice(WEAPONS).id,4);
      G.inventory.push(inst);
      toast(`購得傳奇兵器 <b class="rar-4">${inst.name}</b>——☆傳奇插槽「${TRAIT_INFO[inst.trait].name}」：${traitDesc(inst)}`);
      banner("傳奇兵器",inst.name);
      updateHud();openWeapons();};
    row.appendChild(bg);row.appendChild(bl);
  }
};
/* ---- 說明：形狀 / 傳奇插槽 / 過濾 / 奇術冷卻 ---- */
const _prevOpenHelp=openHelp;
openHelp=function(){
  _prevOpenHelp();
  const cols=document.querySelector(".help-cols");
  if(cols&&!cols.querySelector(".gem-help")){
    const div=document.createElement("div");
    div.className="gem-help";
    div.innerHTML="<b>插槽混合制與傳奇特性</b><br>"+
      "核心插槽綁武學（1 武學＋2 輔助＋1 心法，配裝隨武學保存，換武學自動切換）；裝備給擴充槽（額外輔助/奇術，稀有度開啟 0→2 孔）與傳奇特性，換裝備不動核心 build。"+
      "形狀只作類別標識與過濾（○武學△輔助□心法◇奇術☆萬象效果 +20%），不再卡鑲嵌，洗形已移除；鏈結改共鳴計數，輔助作用於該武學全部符合標籤/功能招式，卡片逐招預覽功能轉譯與資源循環變化，全招無效會警告。"+
      "點選插槽後寶石袋自動只顯示可鑲寶石，可切換顯示全部（不可鑲灰階並標示類別/武器不合原因，勁路不合為 65% 打折警示），並可依類別/勁路/等級/稀有度排序與搜尋。"+
      "<br><b>傳奇裝備特性</b>：萬象插槽（效果+20%）、共鳴增幅（輔助+12%）、寶石等級+1/+2、免費支援（視同已鑲輔助）、質變插槽（效果+35%且秘技多重+1）、擴充增幅（擴充槽 3 孔）、腐化插槽（等級+2/效果+50%但鎖定不可卸）、萬象勁路、文法槽預留。"+
      "名器有機會、神兵必帶傳奇特性；精英/Boss 掉落、偷師、寶箱與兵器庫商店（購寶石 70 兩、購傳奇兵器 300 兩）可取得，開局兵器庫有一把萬象傳奇兵器可體驗。"+
      "<br><b>奇術冷卻</b>：左下 Z/X 圖示以扇形遮罩、秒數與進度條顯示冷卻，精氣不足會灰階，完成時閃光並提示音；手機按鈕同步，構築面板亦顯示。";
    cols.appendChild(div);
  }
};
/* 重新綁定按鈕到包裹後的函式（舊綁定指向包裹前參考） */
$("#weaponsBtn").onclick=openWeapons;
$("#buildBtn").onclick=openBuild;
$("#pauseBtn").onclick=openHelp;
$("#gemBtn").onclick=openGems;
/* 驗證掛鉤 */
window.WUXIA_GEMS={shapeInfo:SHAPE_INFO,kindShape:KIND_SHAPE,traits:TRAIT_INFO,
  fit:gemFitInfo,preview:gemPreviewText,filter:gemFilter,openGems:openGems,
  buildQishuBar:buildQishuBar,updateQishuBar:updateQishuBar,
  supportCount:function(){return SUPPORT_GEMS.length;},
  martialCount:function(){return MARTIAL_GEMS.length;},
  newSupports:NEW_SUPPORTS.map(d=>d.id)};
