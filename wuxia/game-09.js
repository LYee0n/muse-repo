/* ================= 寶石系統：插槽 / 連結 / 共鳴 =================
   武學寶石賦予招式（武器/勁路限制）、輔助寶石改變連結招式、
   心法寶石給被動、奇術寶石鑲腰帶。輔助寶石分五種「意」，
   同類湊滿門檻觸發共鳴——質變招式，而非數值加成。 */
const GEM_CATS={
 kuang:{name:"狂意",color:"#e0654a",res2:"共鳴·改文法：輕擊第三段改為浮空挑擊並引發血爆",res3:"狂意大成：血爆範圍與傷害大增"},
 ying:{name:"影意",color:"#9a8ae0",res2:"共鳴·改文法：卸勢與派生召喚殘影重演招式，易武留殘影",res3:"影意大成：殘影追擊兩段"},
 du:{name:"毒意",color:"#6fae8e",res2:"共鳴·毒爆：中毒敵人死亡時毒霧爆炸並擴散",res3:"毒意大成：毒爆範圍大增"},
 lei:{name:"雷意",color:"#ecd28a",res2:"共鳴·改文法：重擊與武學技引發連鎖閃電，投射招式多發兩道",res3:"雷意大成：連鎖閃電跳躍更多目標"},
 shou:{name:"守意",color:"#8fc7dd",res2:"共鳴·改文法：輕擊第三段回復架勢，格擋/卸勢反震周身",res3:"守意大成：輕功後獲得護體真氣"},
};
/* 每種勁路武學固定對應三種輔助類別（同類共鳴更容易湊） */
const PATH_CATS={feng:["kuang","ying","lei"],zhong:["kuang","shou","lei"],ji:["ying","du","lei"],rou:["shou","du","ying"]};
const SHAPES={circle:"○",triangle:"△",square:"□",diamond:"◇",pentagon:"☆"};
const MARTIAL_GEMS=[
 {id:"liekong",name:"裂空劍氣訣",icon:"裂",path:"feng",allowWeapons:["jian","dao"],cd:4,cost:18,kind:"projectile",
  desc:"凝劍氣直線貫穿（僅劍/刀可鑲）"},
 {id:"zhuiming",name:"連環追命訣",icon:"追",path:"feng",allowPaths:["feng"],cd:6,cost:20,kind:"dashmulti",
  desc:"突進連斬三段（鋒銳武學）"},
 {id:"bengshan",name:"崩山勁",icon:"崩",path:"zhong",allowPaths:["zhong"],cd:7,cost:24,kind:"quake",
  desc:"重擊地面震暈周身（重勢武學）"},
 {id:"saoye",name:"掃葉橫斬訣",icon:"掃",path:"zhong",allowPaths:["zhong","rou"],cd:5,cost:18,kind:"sweep",
  desc:"超大深度寬度橫掃擊退（重勢/柔控）"},
 {id:"zhuifengci",name:"追風連刺訣",icon:"刺",path:"ji",allowPaths:["ji"],cd:5,cost:16,kind:"dashline",
  desc:"持兵衝鋒貫穿整列（疾影武學）"},
 {id:"suohou",name:"擒拿鎖喉訣",icon:"鎖",path:"ji",allowWeapons:["zhua","guai","gou"],cd:7,cost:18,kind:"grab",
  desc:"擒拿扯近並定身（僅抓/拐/鉤）"},
 {id:"tiaofei",name:"挑飛式",icon:"挑",path:"rou",allowWeapons:["qiang","ji","cha","tang","gun","shuo"],cd:6,cost:18,kind:"launch",
  desc:"前方上挑整片敵人（僅長兵）"},
 {id:"chansi",name:"纏絲勁",icon:"纏",path:"rou",allowPaths:["rou"],cd:7,cost:20,kind:"root",
  desc:"柔勁纏身定住前方敵人（柔控武學）"},
 {id:"huixuan",name:"迴旋護身訣",icon:"護",path:"rou",allowWeapons:["gun","bang","liuxing","bian"],cd:10,cost:22,kind:"spin",
  desc:"迴旋護身磕飛暗器（棍/棒/流星/鞭）"},
 {id:"poshi",name:"破勢一擊訣",icon:"破",path:null,allowPaths:["feng","zhong","ji","rou"],cd:6,cost:16,kind:"posture",
  desc:"專打架勢的一擊，令敵氣竭（任意武學）"},
];
const SUPPORT_GEMS=[
 {id:"guangxiu",name:"廣袖訣",cat:"shou",mods:{range:.35,arc:.35,costMult:1.3},desc:"招式橫向距離與深度寬度 +35%，內力消耗 +30%"},
 {id:"lianhuan",name:"連環訣",cat:"ying",mods:{extraHits:1,costMult:1.35},desc:"招式追加一段連擊，內力消耗 +35%"},
 {id:"paisheng",name:"派生訣",cat:"ying",mods:{deriveWindow:.9,dmg:.15},desc:"施招後派生窗口延長，傷害 +15%"},
 {id:"poshifu",name:"破勢輔訣",cat:"kuang",mods:{posture:.7,costMult:1.15},desc:"削架勢 +70%，內力消耗 +15%"},
 {id:"jixu",name:"疾蓄訣",cat:"lei",mods:{chargeRate:.6,cdMult:.8},desc:"重擊蓄力快 60%，寶石招式冷卻 -20%"},
 {id:"chenxu",name:"沉蓄訣",cat:"kuang",mods:{chargeRate:-.35,heavyDmg:.45,dmg:.3,cdMult:1.3},desc:"蓄力慢 35%，但重擊 +45%、招式傷害 +30%"},
 {id:"huiqi",name:"回氣訣",cat:"shou",mods:{innerGain:4,flowGain:5},desc:"招式命中回復內力與流派資源"},
 {id:"xuecao",name:"血槽訣",cat:"kuang",mods:{bleed:1},desc:"招式附加出血"},
 {id:"dianxue",name:"點穴訣",cat:"du",mods:{stunChance:.3},desc:"招式 30% 機率點穴定身"},
 {id:"cuili",name:"淬毒訣",cat:"du",mods:{poison:1},desc:"招式附加劇毒"},
 {id:"liehuo",name:"烈火訣",cat:"lei",mods:{burn:1,costMult:1.2},desc:"招式附加灼燒，內力消耗 +20%"},
 {id:"canying",name:"殘影訣",cat:"ying",mods:{afterimage:.55,costMult:1.25},desc:"殘影以 55% 威力重演招式"},
 {id:"jianqi",name:"劍氣訣",cat:"lei",mods:{extraProj:2,chain:1,costMult:1.3},desc:"投射招式追加兩道並連鎖（僅投射招式有效）"},
 {id:"chujue",name:"處決訣",cat:"kuang",mods:{execute:.4},desc:"處決傷害 +40%（連結武學寶石時生效）"},
 {id:"fanzhen",name:"反震訣",cat:"shou",mods:{reflect:1},desc:"格擋時反震攻擊者（連結武學寶石時生效）"},
 {id:"xieshi",name:"卸勢訣",cat:"shou",mods:{deflect:.55},desc:"卸勢判定窗口 +55%（連結武學寶石時生效）"},
 {id:"yiwu",name:"易武訣",cat:"ying",mods:{swapBuff:1},desc:"易武後第一擊強化 50%（連結武學寶石時生效）"},
 {id:"qinggong",name:"輕功訣",cat:"ying",mods:{qingCancel:1,qingCd:.25},desc:"輕功取消後搖且冷卻 -25%（連結武學寶石時生效）"},
];
/* 稀有/傳說輔助：單顆鑲上即質變，不需累積 */
const RARE_SUPPORTS=[
 {id:"sancai",name:"三才劍氣訣",cat:"lei",rarity:"rare",mods:{extraProj:2,chain:1,costMult:1.25},desc:"質變：投射招式化為三道並連鎖彈跳"},
 {id:"yixing",name:"移形蓄力訣",cat:"ying",rarity:"rare",mods:{heavyDash:1},desc:"質變：重擊蓄力改為位移斬，衝向敵人劈落"},
 {id:"xieshiying",name:"卸勢殘影訣",cat:"ying",rarity:"rare",mods:{deflectShadow:1},desc:"質變：卸勢成功召喚殘影追擊"},
 {id:"xuebaofu",name:"血爆訣",cat:"kuang",rarity:"rare",mods:{bloodBurst:1},desc:"質變：第三段連擊命中引發出血爆發"},
 {id:"dubao",name:"毒爆訣",cat:"du",rarity:"rare",mods:{poisonBurst:1},desc:"質變：中毒敵人死亡時毒霧爆炸擴散"},
 {id:"fanzhenyu",name:"反震領域訣",cat:"shou",rarity:"rare",mods:{reflectField:1},desc:"質變：格擋/卸勢震退周身並回復架勢"},
 {id:"wanjian",name:"萬劍訣",cat:"lei",rarity:"legendary",mods:{extraProj:4,chain:2,dmg:.2,costMult:1.4},desc:"傳說質變：投射招式化為五道劍氣，連鎖兩次"},
 {id:"guiying",name:"鬼影訣",cat:"ying",rarity:"legendary",mods:{swapShadow:1,deflectShadow:1},desc:"傳說質變：易武留殘影、卸勢召殘影"},
 {id:"bumie",name:"不滅訣",cat:"shou",rarity:"legendary",mods:{reflectField:1,deflect:.4},desc:"傳說質變：反震領域且卸勢窗口大增"},
 {id:"xuemo",name:"血魔訣",cat:"kuang",rarity:"legendary",mods:{bloodBurst:1,killExplode:1},desc:"傳說質變：血爆，且斬殺敵人時屍爆傷周圍"},
];
SUPPORT_GEMS.push(...RARE_SUPPORTS);
SUPPORT_GEMS.forEach(d=>d.tags=supportTagsOf(d.id));
const RARITY_GEM={common:"普通",rare:"稀有·質變",legendary:"傳說·大質變"};
let gemUidSeq=1;
function makeGem(kind,defId,shape){
  const g={uid:gemUidSeq++,kind,defId,level:1,xp:0,rarity:"common",
    shape:shape||choice(["circle","triangle","square","diamond","pentagon"])};
  if(kind==="support"){const d=SUPPORT_GEMS.find(x=>x.id===defId);if(d&&d.rarity)g.rarity=d.rarity;}
  return g;
}
function gemDef(g){
  if(g.kind==="martial")return MARTIAL_GEMS.find(x=>x.id===g.defId);
  if(g.kind==="support")return SUPPORT_GEMS.find(x=>x.id===g.defId);
  if(g.kind==="xinfa")return XINFA.find(x=>x.id===g.defId);
  return QISHU.find(x=>x.id===g.defId);
}
function gemName(g){
  const d=gemDef(g),kindName={martial:"武學寶石",support:"輔助寶石",xinfa:"心法寶石",qishu:"奇術寶石"}[g.kind];
  const cat=g.kind==="support"?"·"+GEM_CATS[d.cat].name:"";
  return `${d.name}（${kindName}${cat} Lv.${g.level}）`;
}
function rollGem(good){
  const r=Math.random();
  if(r<.40){const roll=Math.random();
    if(roll<(good?.10:.05))return makeGem("support",choice(RARE_SUPPORTS.filter(x=>x.rarity==="legendary")).id);
    if(roll<(good?.38:.24))return makeGem("support",choice(RARE_SUPPORTS.filter(x=>x.rarity==="rare")).id);
    return makeGem("support",choice(SUPPORT_GEMS.filter(x=>!x.rarity)).id);}
  if(r<.62)return makeGem("martial",choice(MARTIAL_GEMS).id);
  if(r<.82)return makeGem("xinfa",choice(XINFA).id);
  return makeGem("qishu",choice(QISHU).id);
}
function socketSummary(inst){
  return inst.sockets.map(s=>`<span class="path-dot" style="background:${PATHS[s.color].color}"></span>${SHAPES[s.shape]||"○"}${s.gem?"●":"○"}`).join(" ");
}
/* 插槽形狀：依武器紋譜生成 */
function assignSocketShapes(inst){
  const patterns=[["circle","triangle","circle","diamond","pentagon"],
    ["square","circle","triangle","circle","diamond"],
    ["diamond","square","circle","triangle","pentagon"],
    ["triangle","diamond","square","circle","pentagon"]];
  const pat=patterns[inst.wid.length%patterns.length];
  inst.sockets.forEach((s,i)=>s.shape=pat[i%pat.length]);
  inst.patternName=["圓紋譜","方紋譜","菱紋譜","三角紋譜"][inst.wid.length%4];
}
function shapeFits(socket,gem){return socket.shape==="pentagon"||gem.shape===socket.shape;}
function gemScale(inst,socket,gem){
  const d=gemDef(gem);
  if(inst.trait==="anyPath"||!d.path||d.path===socket.color)return 1;
  return .65; /* 跨色鑲嵌效果打折 */
}
function effGemLevel(inst,gem){return gem.level+(inst&&inst.trait==="gemLevel"?1:0);}
function linkedGroup(inst,idx){
  const seen=new Set([idx]),stack=[idx];
  while(stack.length){const i=stack.pop();
    if(i>0&&inst.links[i-1]&&!seen.has(i-1)){seen.add(i-1);stack.push(i-1);}
    if(i<inst.links.length&&inst.links[i]&&!seen.has(i+1)){seen.add(i+1);stack.push(i+1);}}
  return [...seen];
}
/* 連結輔助修正聚合 */
function gemMods(inst,idx,moveTags){
  const m={range:0,arc:0,dmg:0,posture:0,costMult:1,cdMult:1,extraHits:0,extraProj:0,chain:0,
    deriveWindow:0,afterimage:0,bleed:0,poison:0,burn:0,stunChance:0,innerGain:0,flowGain:0};
  const group=linkedGroup(inst,idx);
  const linkBonus=1+Math.max(0,group.length-2)*.12; /* 鏈結量：連結插槽越多，輔助越強 */
  m.linkCount=group.length;
  group.forEach(i=>{
    const s=inst.sockets[i];if(!s.gem||s.gem.kind!=="support")return;
    /* 標籤作用：只強化標籤吻合的招式；多重/殘影意圖可遷移，轉譯為武器形態後仍生效 */
    if(moveTags&&!supportTagsOf(s.gem.defId).some(t=>moveTags.includes(t))
       &&!gemDef(s.gem).mods.extraProj&&!gemDef(s.gem).mods.afterimage)return;
    const scale=gemScale(inst,s,s.gem)*(1+(effGemLevel(inst,s.gem)-1)*.18)*linkBonus;
    const mods=gemDef(s.gem).mods;
    Object.keys(mods).forEach(k=>{
      if(k==="costMult"||k==="cdMult")m[k]*=1+(mods[k]-1)*scale;
      else if(k==="extraHits"||k==="extraProj"||k==="chain")m[k]+=Math.round(mods[k]*scale);
      else m[k]=(m[k]||0)+mods[k]*scale;
    });
  });
  return m;
}
/* 標籤型輔助旗標：鑲在當前武器即作用於標籤吻合的基礎招式（蓄力/卸勢/處決/位移…） */
function computeSupportFlags(){
  const flags={deflect:0,reflect:0,execute:0,swapBuff:0,qingCancel:0,qingCd:0,chargeRate:0,heavyDmg:0,
    heavyDash:0,deflectShadow:0,bloodBurst:0,poisonBurst:0,reflectField:0,swapShadow:0,killExplode:0};
  if(!G)return flags;
  const inst=curInst();
  inst.sockets.forEach((s,i)=>{
    if(!s.gem||s.gem.kind!=="support")return;
    const scale=gemScale(inst,s,s.gem),mods=gemDef(s.gem).mods;
    ["deflect","reflect","execute","swapBuff","qingCancel","qingCd","chargeRate","heavyDmg",
     "heavyDash","deflectShadow","bloodBurst","poisonBurst","reflectField","swapShadow","killExplode"].forEach(k=>{
      if(mods[k])flags[k]+=mods[k]*scale;});
  });
  return flags;
}
/* 共鳴計數：已鑲嵌輔助寶石的類別數量 */
function resonanceCounts(){
  const counts={kuang:0,ying:0,du:0,lei:0,shou:0};
  if(!G)return counts;
  const holders=[...G.inventory.filter(i=>i.uid===G.equippedUid||i.uid===G.subUid),G.belt];
  holders.forEach(inst=>{if(!inst)return;
    inst.sockets.forEach(s=>{if(s.gem&&s.gem.kind==="support")counts[gemDef(s.gem).cat]++;});});
  return counts;
}
function resonanceLv(cat){const n=resonanceCounts()[cat];return n>=3?2:n>=2?1:0;}
function refreshGemState(){
  if(!G)return;
  G.supportFlags=computeSupportFlags();
  const counts=resonanceCounts(),prev=G.resonance;
  G.resonance={};
  Object.keys(counts).forEach(c=>G.resonance[c]=counts[c]>=3?2:counts[c]>=2?1:0);
  if(prev&&!G.paused&&G.player)Object.keys(counts).forEach(c=>{
    if(G.resonance[c]>(prev[c]||0)){ /* 共鳴觸發：全屏書法字+氣場爆發 */
      bigCalli(GEM_CATS[c].name+"共鳴",GEM_CATS[c].color);
      flashFx(GEM_CATS[c].color);
      groundRing(G.player.x,G.player.y,168,GEM_CATS[c].color,.75,5);
      airRing(G.player.x,G.player.y,G.player.z+60,96,GEM_CATS[c].color,.65);
      burst(G.player.x,G.player.y,GEM_CATS[c].color,28,260);
      leafBlast(G.player.x,G.player.y,G.player.faceSign,10);}});
}
function gainGemXp(n){
  if(!G)return;
  const holders=[...G.inventory,G.belt];
  holders.forEach(inst=>{if(!inst)return;
    inst.sockets.forEach(s=>{if(!s.gem)return;const g=s.gem;
      g.xp+=n;const need=g.level*8;
      if(g.xp>=need&&g.level<10){g.xp-=need;g.level++;
        toast(`寶石 <b>${gemName(g)}</b> 成長至 Lv.${g.level}！`);}});});
}
/* 心法寶石被動（覆寫 xinfaVal 納入鑲嵌） */
function xinfaVal(key){
  if(!G||!G.xinfaEq)return 0;let v=0;const curPath=curWeapon().def.path;
  G.xinfaEq.forEach(id=>{const x=XINFA.find(a=>a.id===id);if(!x||x.fx[key]==null)return;
    v+=x.fx[key]*(!x.path||x.path===curPath?1:.5);});
  [G.equippedUid,G.subUid].forEach(uid=>{
    const inst=G.inventory.find(i=>i.uid===uid);if(!inst)return;
    inst.sockets.forEach(s=>{
      if(!s.gem||s.gem.kind!=="xinfa")return;
      const x=gemDef(s.gem);if(x.fx[key]==null)return;
      const match=!x.path||x.path===curPath;
      v+=x.fx[key]*(match?1:.5)*gemScale(inst,s,s.gem)*(1+(effGemLevel(inst,s.gem)-1)*.2);
    });});
  return v;
}
/* ================= 起始寶石 ================= */
function initGems(){
  gemUidSeq=1;
  G.gemBag=[];G.gemCds={};G.swapBuff=false;
  G.belt={name:"俠客腰帶",sockets:[{color:"ji",shape:"circle",gem:null},{color:"rou",shape:"pentagon",gem:null}],links:[true],trait:null};
  const main=G.inventory.find(i=>i.uid===G.equippedUid);
  const sub=G.inventory.find(i=>i.uid===G.subUid);
  [main,sub].forEach(assignSocketShapes);
  const mainDef=WBY[main.wid];
  /* 主武器：符合限制的武學寶石 + 同勁路輔助（形狀對齊插槽） */
  const martial=MARTIAL_GEMS.find(m=>gemAllowed(m,mainDef)&&m.path===mainDef.path)
    ||MARTIAL_GEMS.find(m=>gemAllowed(m,mainDef));
  const sup1=SUPPORT_GEMS.find(s=>PATH_CATS[mainDef.path].includes(s.cat));
  main.sockets[0].gem=makeGem("martial",martial.id,main.sockets[0].shape);
  if(main.sockets[1]){main.links[0]=true;
    main.sockets[1].gem=makeGem("support",sup1.id,main.sockets[1].shape);}
  if(main.sockets[2]){main.links[1]=true;
    const rareId=mainDef.path==="feng"||mainDef.path==="ji"?"sancai":mainDef.path==="zhong"?"xuebaofu":"fanzhenyu";
    main.sockets[2].gem=makeGem("support",rareId,main.sockets[2].shape);}
  /* 副武器：心法寶石 */
  sub.sockets[0].gem=makeGem("xinfa","hunyuan",sub.sockets[0].shape);
  /* 腰帶奇術 */
  G.belt.sockets[0].gem=makeGem("qishu","yunshou","circle");
  G.belt.sockets[1].gem=makeGem("qishu","tayue","pentagon");
  /* 背包：可立即替換體驗的一組 */
  G.gemBag.push(makeGem("support","lianhuan"),makeGem("support","xuecao"),
    makeGem("support","xieshi"),makeGem("support","canying"),
    makeGem("martial",choice(MARTIAL_GEMS.filter(m=>m.id!==martial.id)).id),
    makeGem("xinfa",choice(XINFA.filter(x=>x.path===mainDef.path||!x.path)).id));
  refreshGemState();
}
function gemAllowed(martialDef,weaponDef){
  if(martialDef.allowWeapons)return martialDef.allowWeapons.includes(weaponDef.id);
  if(martialDef.allowPaths)return martialDef.allowPaths.includes(weaponDef.path);
  return true;
}
function allowText(m){
  if(m.allowWeapons)return "僅 "+m.allowWeapons.map(id=>WBY[id].name).join("/");
  return m.allowPaths.map(p=>PATHS[p].name).join("/")+" 武學";
}
/* ================= 寶石招式列 ================= */
function activeMartialGems(){
  const inst=curInst(),out=[];
  inst.sockets.forEach((s,i)=>{if(s.gem&&s.gem.kind==="martial")out.push({inst,idx:i,gem:s.gem,def:gemDef(s.gem)});});
  return out.slice(0,3);
}
function buildGemBar(){
  const bar=$("#gemBar");if(!bar||!G)return;
  const gems=activeMartialGems();
  const wdef=curWeapon().def;
  bar.innerHTML=gems.map((g,i)=>`<button class="gem-btn" data-gemskill="${i}" title="秘技 ${g.def.name}（標籤：${(GEM_KIND_TAGS[g.def.kind]||[]).join("/")}；限制：${allowText(g.def)}）${g.def.desc}" aria-label="寶石秘技 ${g.def.name}，標籤 ${(GEM_KIND_TAGS[g.def.kind]||[]).join("、")}：${g.def.desc}">
    <span class="key">${5+i}</span><img class="gem-art" src="${artSrc('gem-martial')}" alt=""><span class="nm">${g.def.name.replace("訣","")}</span>
    <span class="cdov"></span><span class="cdtxt"></span></button>`).join("");
  bar.querySelectorAll("[data-gemskill]").forEach(b=>
    b.addEventListener("pointerdown",e=>{e.preventDefault();castGemSkill(+b.dataset.gemskill);}));
}
function updateGemBar(){
  if(!G||!G.gemCds)return;
  document.querySelectorAll("[data-gemskill]").forEach(b=>{
    const g=activeMartialGems()[+b.dataset.gemskill];if(!g)return;
    const cd=G.gemCds[g.gem.uid]||0,ov=b.querySelector(".cdov"),txt=b.querySelector(".cdtxt");
    if(cd>0){ov.style.height=clamp(cd/g.def.cd*100,0,100)+"%";txt.style.display="grid";txt.textContent=cd.toFixed(1);}
    else{ov.style.height="0%";txt.style.display="none";}
  });
}
function castGemSkill(slot,powerScale){
  if(!G||G.dead||G.paused||G.player.stagger>0)return;
  const entry=activeMartialGems()[slot];
  if(!entry){if(!powerScale)toast("當前武器沒有鑲嵌武學寶石——按「寶石」鑲嵌，或易武切換。");return;}
  const {inst,idx,gem,def}=entry,p=G.player;
  if(!powerScale&&(G.gemCds[gem.uid]||0)>0)return;
  const moveTags=GEM_KIND_TAGS[def.kind]||["近戰"];
  const mods=gemMods(inst,idx,moveTags);
  const socket=inst.sockets[idx];
  const scale=gemScale(inst,socket,gem)*(powerScale||1);
  const gemLv=effGemLevel(inst,gem);
  const cost=Math.round(def.cost*mods.costMult*(1+(gemLv-1)*.08)); /* 高等級內力需求更高 */
  if(!powerScale){
    if(p.inner<cost){toast(`內力不足（${def.name} 需 ${cost}，輔助寶石使消耗變化）。`);return;}
    p.inner-=cost;
    G.gemCds[gem.uid]=def.cd*mods.cdMult*skillCdMult()*Math.max(.7,1-(gemLv-1)*.03);
    gem.xp+=2;if(gem.xp>=gem.level*8&&gem.level<10){gem.xp-=gem.level*8;gem.level++;
      toast(`寶石 <b>${gemName(gem)}</b> 成長至 Lv.${gem.level}！`);}
  }
  const lvMult=1+(gemLv-1)*.14;
  const reqPenalty=gemLv>G.level+3?.7:1; /* 等級需求：寶石等級遠超人物等級時效果打折 */
  if(reqPenalty<1&&!powerScale)floater(p.x,p.y-72,"寶石等級需求未滿，效果打折","#ff8a70",13);
  const dmgMult=(1+mods.dmg)*lvMult*scale*reqPenalty;
  const range=150*(1+mods.range)*(1+(gemLv-1)*.03),arc=100*(1+mods.arc)*(1+(gemLv-1)*.03);
  const posture=30*(1+mods.posture);
  const a=aimAngle();p.face=a;
  if(!powerScale){calliFx(def.name,"#e8c8f7",32);
    airRing(p.x,p.y,p.z+60,68,"#c8bcf2",.5);}
  const hits=1+mods.extraHits;
  const doKind=(mult)=>{
    switch(def.kind){
      case "projectile":{
        spawnSwingFx(curWeapon().def,{kind:"martial",power:.6,range:curWeapon().def.range+44});
        const n=1+mods.extraProj+(resonanceLv("lei")>0?2:0);
        for(let j=0;j<n;j++){
          spawnProj({x:p.x+aimSign()*24,y:p.y,vx:aimSign()*800*(1+(mods.projSpeed||0)),vy:(j-(n-1)/2)*42,r:13,life:.85,z:52,
            dmg:skillDmg(1.8*dmgMult*mult),kind:"swordqi",pierce:true,posture,gemMods:mods,
            chain:mods.chain});}
        break;}
      case "dashmulti":
        [0,.16,.32].forEach((t,j)=>G.pending.push({t,fn:()=>{
          dashBelt(aimSign()*84,0,.13);
          coneHit(aimAngle(),132*(1+mods.range),92*(1+mods.arc),(j===2?1.7:1.0)*dmgMult*mult,
            {knock:160,posture,gemMods:mods,fxKind:"martial",fxStep:j,fxPower:j===2?.65:.3});}}));
        break;
      case "quake":
        G.shake=Math.max(G.shake,9);
        spawnSwingFx(curWeapon().def,{kind:"heavy",power:.9,range:curWeapon().def.range+36});
        aoeHit(p.x,p.y,range+30,1.9*dmgMult*mult,{knock:380,posture:posture+30,stun:.7,gemMods:mods});
        groundRing(p.x,p.y,range+48,"#c8bcf2",.65,5);
        addFx({type:"cracks",x:p.x,y:p.y,r:range*.8,color:"#2b2f2b",max:.8,seeds:Array.from({length:8},()=>rand(0,6.28))});
        dustPuff(p.x,p.y,17,p.faceSign);leafBlast(p.x,p.y,p.faceSign,9);
        burst(p.x,p.y,"#c9b18c",24,290);break;
      case "sweep":
        coneHit(a,range+36,Math.min(320,170*(1+mods.arc)),1.7*dmgMult*mult,{knock:420,posture,gemMods:mods,fxKind:"martial",fxPower:.7});
        addFx({type:"wave",x:p.x+aimSign()*(range+20),y:p.y,vx:aimSign()*400,r:80,color:"#c8bcf2",max:.5,width:4});
        break;
      case "dashline":{
        speedFx(p.x,p.y,aimSign(),15,"#c8bcf2");
        const ox=p.x,oy=p.y;dashBelt(aimSign()*255,0,.26);
        slashFx(p.x+aimSign()*44,p.y,aimSign(),"#c8bcf2",false);
        G.enemies.slice().forEach(e=>{if(e.hp<=0)return;
          if(pointSegDist(e.x,e.y,ox,oy,p.x,p.y)<58)
            hitEnemy(e,skillDmg(1.8*dmgMult*mult),{knock:220,knockAngle:aimSign()>0?0:Math.PI,posture,gemMods:mods});});
        break;}
      case "grab":{
        const targets=G.enemies.filter(e=>e.hp>0&&dist(p,e)<360).sort((x,y)=>dist(p,y)-dist(p,x)).slice(0,2);
        targets.forEach(e=>{tetherFx(e,"#c8bcf2","hook");
          e.vx+=signOf(p.x-e.x)*780;e.vy+=(p.y-e.y)*4.6;
          e.stun=Math.max(e.stun,1.2*controlMult());
          hitEnemy(e,skillDmg(1.5*dmgMult*mult),{posture,gemMods:mods});});
        if(!targets.length)coneHit(a,range,arc,1.4*dmgMult*mult,{posture,gemMods:mods,fxKind:"martial"});
        break;}
      case "launch":
        updraftFx(p.x+p.faceSign*90,p.y,"#c8bcf2");
        coneHit(a,range+30,96*(1+mods.arc),1.55*dmgMult*mult,{knock:150,posture,launch:true,gemMods:mods,fxKind:"launch",fxPower:.6});
        break;
      case "root":
        G.enemies.filter(e=>e.hp>0&&dist(p,e)<360).slice(0,4).forEach(e=>tetherFx(e,"#9a8ae0","coil"));
        coneHit(a,range+26,120*(1+mods.arc),1.25*dmgMult*mult,{posture,root:1.9,gemMods:mods,fxKind:"martial",fxPower:.55});
        break;
      case "spin":
        G.buffs.spin=Math.max(G.buffs.spin,2.6);deflectProjectiles();
        airRing(p.x,p.y,p.z+58,range*.9,"#c8bcf2",.7);
        groundRing(p.x,p.y,range,"#c8bcf2",.55,3.6);
        aoeHit(p.x,p.y,range,1.1*dmgMult*mult,{knock:260,posture,gemMods:mods});
        break;
      case "posture":
        coneHit(a,range,arc,1.35*dmgMult*mult,{knock:200,posture:posture+85,gemMods:mods,fxKind:"martial",fxPower:.65});
        shatterFx(p.x+p.faceSign*90,p.y,"#c8bcf2");
        break;
    }
  };
  doKind(1);
  for(let h=1;h<hits;h++)G.pending.push({t:h*.22,fn:()=>doKind(.65)});
  /* 多重意圖轉譯：非投射招式上，追加打擊以當前武器形態表現（三才：劍=劍氣、錘=震地波、鞭=鞭影、槍=突刺殘影） */
  if(mods.extraProj>0&&def.kind!=="projectile"&&!powerScale)
    translatedStrikes(curWeapon().def,mods.extraProj+(resonanceLv("lei")>0?2:0),dmgMult,effBaseDmg());
  if(mods.afterimage>0&&!powerScale)
    G.pending.push({t:.38,fn:()=>{burst(p.x,p.y,"#9a8ae0",14,170);
      ghostAt(p.x-p.faceSign*36,p.y,p.z,p.faceSign,curWeapon().def.id,"#4a4468");
      castGemSkill(slot,mods.afterimage);}});
  G.deriveWindow=Math.max(G.deriveWindow,1.1+mods.deriveWindow);
  flowGain(6);
  updateHud();
}
/* 投射連鎖（劍氣訣） */
const _updateProj=window._orig.updateProj;
function updateProj(pr,dt){
  const before=G.enemies.filter(e=>e.hp>0).length;
  const alive=_updateProj(pr,dt);
  if(pr.friendly&&pr.chain>0&&pr.hitSet.size>0&&!pr._chained){
    pr._chained=true;
    const hit=[...pr.hitSet][0];
    const next=G.enemies.filter(e=>e.hp>0&&!pr.hitSet.has(e)&&dist(hit,e)<240)
      .sort((x,y)=>dist(hit,x)-dist(hit,y))[0];
    if(next){const sg=signOf(next.x-hit.x);
      spawnProj({x:hit.x+sg*16,y:hit.y,vx:sg*740,vy:clamp((next.y-hit.y)*2.2,-90,90),r:11,life:.5,z:(hit.z||0)+46,
        dmg:pr.dmg*.7,kind:pr.kind,pierce:false,posture:pr.posture,gemMods:pr.gemMods});
      boltFx(hit.x,hit.y,next.x,next.y,"#ecd28a");
      floater(hit.x,hit.y-40,"連鎖！","#ecd28a",14);}
  }
  return alive;
}
/* 奇術改由腰帶寶石決定 */
function castQishu(slot){
  if(!G||G.dead||G.paused)return;
  const socket=G.belt.sockets[slot];
  if(!socket||!socket.gem||socket.gem.kind!=="qishu"){
    toast("腰帶該插槽沒有奇術寶石——按「寶石」鑲嵌。");return;}
  const gem=socket.gem,q=gemDef(gem),p=G.player;
  if(G.qishuCds[slot]>0)return;
  /* 腰帶連結的輔助寶石降低消耗/冷卻 */
  let costMult=1,cdMult=1;
  linkedGroup(G.belt,slot).forEach(i=>{const s=G.belt.sockets[i];
    if(s.gem&&s.gem.kind==="support"){const m=gemDef(s.gem).mods;
      if(m.costMult)costMult*=m.costMult;if(m.cdMult)cdMult*=m.cdMult;}});
  const cost=Math.round(q.cost*costMult);
  if(G.jingqi<cost){toast(`精氣不足（需 ${cost}）。`);return;}
  G.jingqi-=cost;G.qishuCds[slot]=q.cd*cdMult*(1-(effGemLevel(null,gem)-1)*.07);
  calliFx(q.name,"#7fd8b8",30);
  const lv=1+(effGemLevel(null,gem)-1)*.18;
  switch(q.id){
    case "jiemai":{const n=nearestEnemy(380);
      if(n){boltFx(p.x,p.y,n.x,n.y,"#7fd8b8");
        airRing(n.x,n.y,(n.z||0)+84,44,"#ffd76a",.6);
        n.stun=Math.max(n.stun,2*lv*controlMult());n.vuln=2.5;postureHit(n,55*lv);
        floater(n.x,n.y-50,"截脈！","#7fd8b8",18);}break;}
    case "yunshou":aoeHit(p.x,p.y,175*lv,.7*lv,{knock:560,posture:60*lv});
      groundRing(p.x,p.y,190*lv,"#a8d8c8",.65,4.4);airRing(p.x,p.y,p.z+58,120,"#a8d8c8",.55);
      leafBlast(p.x,p.y,p.faceSign,10);
      burst(p.x,p.y,"#a8d8c8",20,240);break;
    case "jinglei":aoeHit(p.x,p.y,215*lv,1.0*lv,{knock:200,posture:110*lv,stun:1.1});
      groundRing(p.x,p.y,232*lv,"#ecd28a",.7,5.4);flashFx("#ecd28a");
      G.enemies.filter(e=>e.hp>0&&dist(p,e)<260).slice(0,3)
        .forEach(e=>boltFx(p.x,p.y,e.x,e.y,"#ecd28a"));
      burst(p.x,p.y,"#ecd28a",30,320);G.shake=Math.max(G.shake,8);break;
    case "jinzhong":G.buffs.jinzhong=3*lv;floater(p.x,p.y-72,"金鐘護體","#ecd28a",18);
      domeFx("#ecd28a");airRing(p.x,p.y,p.z+62,82,"#ecd28a",.7);
      groundRing(p.x,p.y,96,"#ecd28a",.6,3.6);break;
    case "tayue":speedFx(p.x,p.y,aimSign(),14,"#cfe8f2");
      dashBelt(aimSign()*350*lv,0,.4);p.vz=Math.max(p.vz,280);
      groundRing(p.x,p.y,76,"#8fc7dd",.55,3);
      if(resonanceLv("shou")>=2)G.buffs.jinzhong=Math.max(G.buffs.jinzhong,1.2);break;
    case "huichun":p.hp=Math.min(maxHp(),p.hp+maxHp()*.3*lv);
      spawnMat(p.x,p.y,"petal",16,1,.8,"#9fd8ae");
      airRing(p.x,p.y,p.z+60,72,"#9fd8ae",.65);
      burst(p.x,p.y,"#9fd8ae",18,160);break;
  }
  updateHud();
}
/* ================= 共鳴質變效果掛鉤 ================= */
const _damagePlayer=window._orig.damagePlayer;
function damagePlayer(amount,opts){
  const res=_damagePlayer(amount,opts);
  if(!G)return res;
  if(res==="deflect"){
    if(resonanceLv("ying")>0||(G.supportFlags||{}).deflectShadow){
      const n=nearestEnemy(320);
      if(n){const times=resonanceLv("ying")>=2?2:1;
        for(let i=0;i<times;i++)G.pending.push({t:.12+i*.18,fn:()=>{
          if(n.hp<=0)return;burst(n.x,n.y,"#9a8ae0",14,190);
          ghostAt(n.x-signOf(n.x-G.player.x)*54,n.y,n.z||0,signOf(n.x-G.player.x),curWeapon().def.id,"#4a4468");
          slashFx(n.x,n.y,signOf(n.x-G.player.x),"#c8bcf2",false);
          hitEnemy(n,skillDmg(1.25),{knock:200,posture:36});
          floater(n.x,n.y-46,"殘影追擊","#c8bcf2",15);}});}
    }
    if(resonanceLv("shou")>0||(G.supportFlags||{}).reflectField){
      G.player.posture=Math.min(100+xinfaVal("posture"),G.player.posture+26);
      aoeHit(G.player.x,G.player.y,150,.55,{knock:420,posture:30});
      groundRing(G.player.x,G.player.y,166,"#8fc7dd",.6,4.4);
      airRing(G.player.x,G.player.y,G.player.z+58,96,"#8fc7dd",.55);domeFx("#8fc7dd");
      floater(G.player.x,G.player.y-64,"守意反震","#8fc7dd",15);
    }
  }
  if(res==="block"&&resonanceLv("shou")>0)
    G.player.posture=Math.min(100+xinfaVal("posture"),G.player.posture+10);
  return res;
}
const _killEnemy=window._orig.killEnemy;
function killEnemy(e){
  const wasPoisoned=e.poison>0;
  _killEnemy(e);
  if((G.supportFlags||{}).killExplode){
    burst(e.x,e.y,"#b3392b",22,280);groundRing(e.x,e.y,162,"#b3392b",.6,4.6);
    spawnMat(e.x,e.y,"mist",12,1,1);floater(e.x,e.y-44,"屍爆！","#ff8a70",17);
    G.enemies.slice().forEach(o=>{if(o.hp>0&&dist(o,e)<150)
      hitEnemy(o,skillDmg(.8),{noCrit:true});});}
  if(wasPoisoned&&(resonanceLv("du")>0||(G.supportFlags||{}).poisonBurst)){
    const r=resonanceLv("du")>=2?190:130;
    burst(e.x,e.y,"#6fae8e",24,280);
    groundRing(e.x,e.y,r+18,"#6fae8e",.65,4.6);
    spawnMat(e.x,e.y,"mist",16,1,1,"#6fae8e");
    floater(e.x,e.y-44,"毒爆！","#9fd8ae",18);
    G.enemies.slice().forEach(o=>{if(o.hp>0&&dist(o,e)<r){
      o.poison=Math.max(o.poison,3);hitEnemy(o,skillDmg(.85),{noCrit:true});}});
  }
}
const _swapWeapon=window._orig.swapWeapon;
function swapWeapon(){
  const ox=G?G.player.x:0,oy=G?G.player.y:0;
  _swapWeapon();
  if(G&&(resonanceLv("ying")>0||(G.supportFlags||{}).swapShadow)){
    G.decoys.push({x:ox,y:oy,t:1.6,hp:120});
    airRing(ox,oy,58,62,"#9a8ae0",.55);
    floater(ox,oy-44,"易武殘影","#c8bcf2",14);
  }
  refreshGemState();
}
const _castMartial=window._orig.castMartial;
function castMartial(){
  _castMartial();
  if(G&&resonanceLv("lei")>0){
    const targets=G.enemies.filter(e=>e.hp>0&&dist(G.player,e)<330)
      .sort((x,y)=>dist(G.player,x)-dist(G.player,y))
      .slice(0,resonanceLv("lei")>=2?4:2);
    targets.forEach((e,i)=>G.pending.push({t:.1+i*.09,fn:()=>{
      if(e.hp<=0)return;boltFx(G.player.x,G.player.y,e.x,e.y,"#ecd28a");
      burst(e.x,e.y,"#ecd28a",12,200);
      hitEnemy(e,skillDmg(.7),{posture:24,noCrit:true});
      floater(e.x,e.y-42,"雷鏈","#ecd28a",14);}}));
  }
}
const _lightAttack=window._orig.lightAttack;
function lightAttack(){
  const stepBefore=G?G.player.comboStep:0,cdBefore=G?G.player.atkCd:0;
  _lightAttack();
  if(G&&cdBefore<=0&&G.player.comboStep===2&&(resonanceLv("kuang")>0||(G.supportFlags||{}).bloodBurst)){
    const n=nearestEnemy(190);
    if(n){const r=resonanceLv("kuang")>=2?170:120;
      burst(n.x,n.y,"#e0654a",18,260);
      groundRing(n.x,n.y,r+16,"#c94a38",.6,4.6);
      spawnMat(n.x,n.y,"mist",13,1,1);
      floater(n.x,n.y-48,"狂意血爆","#ff8a70",16);
      G.enemies.slice().forEach(o=>{if(o.hp>0&&dist(o,n)<r){
        o.bleed=Math.max(o.bleed,3);hitEnemy(o,skillDmg(.6),{noCrit:true});}});}
  }
}
/* ================= 寶石鑲嵌介面 ================= */
let selectedSocket=null; /* {where:'main'|'sub'|'belt',idx} */
function holderInst(where){
  if(where==="belt")return G.belt;
  return G.inventory.find(i=>i.uid===(where==="main"?G.equippedUid:G.subUid));
}
function socketHtml(where,inst){
  if(!inst.sockets[0].shape)assignSocketShapes(inst);
  return `<div class="socket-row">${inst.sockets.map((s,i)=>{
    const sel=selectedSocket&&selectedSocket.where===where&&selectedSocket.idx===i;
    const g=s.gem,d=g?gemDef(g):null;
    const mismatch=g&&gemScale(inst,s,g)<1;
    return `${i>0?`<div class="link-bar ${inst.links[i-1]?"on":""}"></div>`:""}
    <button class="socket ${sel?"sel":""}" data-socket="${where}:${i}" style="border-color:${PATHS[s.color].color}">
      <span class="path-dot" style="background:${PATHS[s.color].color}"></span>${PATHS[s.color].name} ${SHAPES[s.shape]}
      ${g?`<span class="gem-ic">${gemIconHtml(g.kind,"")}</span><b>${d.name}</b><small>Lv.${effGemLevel(inst,g)}${g.rarity&&g.rarity!=="common"?" · "+RARITY_GEM[g.rarity]:""}${mismatch?" · 跨色打折":""}</small>`
         :`<span class="gem-ic" style="opacity:.35">空</span><small>點選後鑲嵌</small>`}
    </button>`;}).join("")}</div>`;
}
function martialTooltip(inst,idx){
  const s=inst.sockets[idx];if(!s.gem||s.gem.kind!=="martial")return "";
  const def=gemDef(s.gem),moveTags=GEM_KIND_TAGS[def.kind]||["近戰"],mods=gemMods(inst,idx,moveTags);
  const wdef=WBY[inst.wid];
  const compat=linkedGroup(inst,idx).map(j=>inst.sockets[j].gem)
    .filter(g=>g&&g.kind==="support")
    .map(g=>{const d=gemDef(g),ok=supportTagsOf(d.id).some(t=>moveTags.includes(t))||d.mods.extraProj||d.mods.afterimage;
      return `${d.name}[${supportTagsOf(d.id).join("/")}]${ok?"✓":"✗標籤不合"}`;}).join("、");
  const trans=mods.extraProj>0&&def.kind!=="projectile"
    ?` · 多重意圖轉譯為${wdef.name}形態：${translateText(wdef,mods.extraProj)}`:"";
  const scale=gemScale(inst,s,s.gem);
  const cost=Math.round(def.cost*mods.costMult*(1+(effGemLevel(inst,s.gem)-1)*.08));
  const cd=(def.cd*mods.cdMult*Math.max(.7,1-(effGemLevel(inst,s.gem)-1)*.03)).toFixed(1);
  const dmgPct=Math.round((1+mods.dmg)*scale*(1+(effGemLevel(inst,s.gem)-1)*.14)*100);
  const gemLv=effGemLevel(inst,s.gem);
  return `<div class="spec-line"><b>「${def.name}」Lv.${gemLv} 修正後</b> 內力 ${cost} · 冷卻 ${cd}s · 威力 ${dmgPct}% · 範圍 +${(gemLv-1)*3}%${gemLv>G.level+3?" · ⚠等級需求未滿":""}`+
    `${mods.range?` · 橫距/深度寬 +${Math.round(mods.range*100)}%`:""}${mods.extraHits?` · 追加 ${mods.extraHits} 段`:""}`+
    `${mods.posture?` · 削架勢 +${Math.round(mods.posture*100)}%`:""}${mods.extraProj?` · 投射 +${mods.extraProj}`:""}`+
    `${mods.afterimage?` · 殘影 ${Math.round(mods.afterimage*100)}%`:""}${scale<1?" · 跨色效果 65%":""} · 鏈結量 ${mods.linkCount||1}`+
    `<br>標籤 ${moveTags.join("/")} · 限制 ${allowText(def)}${compat?` · 連結輔助 ${compat}`:""}${trans}</div>`;
}
function openGems(){
  if(!G)return;G.paused=true;refreshGemState();
  const main=holderInst("main"),sub=holderInst("sub");
  const counts=resonanceCounts();
  const resHtml=Object.keys(GEM_CATS).map(c=>{
    const lv=G.resonance[c],cat=PATH_CATS[WBY[main.wid].path].includes(c);
    return `<div class="chip ${lv>0?"on":""}" style="cursor:default">
      <b style="color:${GEM_CATS[c].color}">${GEM_CATS[c].name}</b> ${counts[c]}/3 ${"●".repeat(counts[c])}${"○".repeat(Math.max(0,3-counts[c]))}
      ${cat?"<small>當前武學對應類別</small>":""}
      <small>${lv>=2?GEM_CATS[c].res3:lv>=1?GEM_CATS[c].res2:"湊滿 2 顆同類輔助寶石觸發共鳴（質變招式）"}</small></div>`;
  }).join("");
  const selInst=selectedSocket?holderInst(selectedSocket.where):null;
  const selSocket=selInst?selInst.sockets[selectedSocket.idx]:null;
  openModal(modalHead("寶石鑲嵌","招式 = 武器文法 × 寶石意圖 × 流派資源：武器招式無寶石也完整，寶石是專精化")+
  `<p style="font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0 0 6px">
    <b>武器文法</b>：輕擊/重擊/武學技/派生/感知/空中/衝刺由武器物理決定，無寶石也能完整遊玩；換武器即換整組招式。<br>
    <b>武學寶石=額外秘技</b>（5–7 欄）：有武器/勁路相容限制、冷卻與內力成本。<b>輔助寶石靠標籤作用</b>（近戰/蓄力/浮空/位移/投射/卸勢/處決/範圍/持續），只強化標籤吻合的招式，基礎招與寶石招皆可被支援。<br>
    <b>量變·寶石等級</b>：靠使用與斬敵升級（Lv.1–10），等級決定威力、範圍、冷卻與修正幅度；高等級耗內更高，遠超人物等級時打折。<br>
    <b>質變·單顆稀有寶石，意圖遷移、形態轉譯</b>：如三才在劍=三道劍氣、錘=三道震地波、鞭=三道鞭影、槍=三段突刺殘影；軌跡與範圍形狀不複製、只轉譯。<br>
    <b>共鳴·改變基礎文法</b>：同類輔助湊滿 2 顆觸發、3 顆大成（如狂意第三段改浮空、影意卸勢召殘影）；鏈結量也決定輔助強度。插槽顏色=勁路、形狀須吻合（☆ 任意）；跨色效果 65%。</p>`+
  `<div class="build-sec"><h4>共鳴（輔助寶石類別計數）</h4><div class="chip-row">${resHtml}</div></div>
   <div class="build-sec"><h4>主武器 · ${main.name}（${main.patternName||""}紋譜${main.trait?" · "+TRAIT_NAME[main.trait]:""}）</h4>
     ${socketHtml("main",main)}
     ${main.sockets.map((s,i)=>martialTooltip(main,i)).join("")}</div>
   <div class="build-sec"><h4>副武器 · ${sub.name}（${sub.patternName||""}紋譜${sub.trait?" · "+TRAIT_NAME[sub.trait]:""}）</h4>
     ${socketHtml("sub",sub)}
     ${sub.sockets.map((s,i)=>martialTooltip(sub,i)).join("")}</div>
   <div class="build-sec"><h4>腰帶 · 奇術寶石（Z / X）</h4>${socketHtml("belt",G.belt)}</div>
   ${selSocket&&selSocket.gem?`<div class="shop-row"><button class="small-btn" id="unsocketBtn">卸下「${gemName(selSocket.gem)}」</button></div>`:""}
   <div class="build-sec"><h4>寶石袋（${G.gemBag.length}）${selectedSocket?"——點選寶石鑲入所選插槽":"——先點選上方插槽"}</h4>
     <div class="gem-bag">${G.gemBag.length?G.gemBag.map((g,i)=>{
       const d=gemDef(g);
       const cat=g.kind==="support"?`<span style="color:${GEM_CATS[d.cat].color}">${GEM_CATS[d.cat].name}</span> · `:"";
       const restrict=g.kind==="martial"?`<small>秘技標籤 ${(GEM_KIND_TAGS[d.kind]||[]).join("/")} · 限制：${allowText(d)} · 當前${curWeapon().def.name}${gemAllowed(d,curWeapon().def)?"相容 ✓":"不相容 ✗"}</small>`
         :g.kind==="support"?`<small>標籤 ${supportTagsOf(d.id).join("/")} · 在${curWeapon().def.name}上：${d.mods.extraProj?translateText(curWeapon().def,2+(d.mods.extraProj>2?2:0))+"（意圖轉譯）":"強化標籤吻合的招式"}</small>`:"";
       return `<button class="gem-chip" data-baggem="${i}" style="${g.rarity==="legendary"?"border-color:#b3392b;background:#fdf0e8":g.rarity==="rare"?"border-color:#a87c2f;background:#fdf6e0":""}">${gemIconHtml(g.kind)}<b>${SHAPES[g.shape]} ${d.name}</b> Lv.${g.level}${g.rarity&&g.rarity!=="common"?` <span style="color:${g.rarity==="legendary"?"#b3392b":"#a87c2f"};font-weight:900">${RARITY_GEM[g.rarity]}</span>`:""}
         <small>${cat}${{martial:"武學寶石",support:"輔助寶石",xinfa:"心法寶石",qishu:"奇術寶石"}[g.kind]}${d.path?" · "+PATHS[d.path].name:""}</small>
         <small>${d.desc}</small>${restrict}<small>經驗 ${g.xp}/${g.level*8}（使用/斬敵升級，量變成長）</small></button>`;}).join("")
       :'<p style="color:var(--ink2)">寶石袋是空的——精英、Boss、秘境石碑與偷師挑戰可獲得寶石。</p>'}</div></div>`);
  document.querySelectorAll("[data-socket]").forEach(b=>b.onclick=()=>{
    const [where,idx]=b.dataset.socket.split(":");
    selectedSocket={where,idx:+idx};openGems();});
  const un=$("#unsocketBtn");
  if(un)un.onclick=()=>{
    const inst=holderInst(selectedSocket.where),s=inst.sockets[selectedSocket.idx];
    G.gemBag.push(s.gem);s.gem=null;refreshGemState();buildGemBar();updateHud();openGems();};
  document.querySelectorAll("[data-baggem]").forEach(b=>b.onclick=()=>{
    if(!selectedSocket){toast("先點選一個插槽，再選寶石鑲嵌。");return;}
    const gem=G.gemBag[+b.dataset.baggem];
    const inst=holderInst(selectedSocket.where),socket=inst.sockets[selectedSocket.idx];
    if(selectedSocket.where==="belt"&&!(gem.kind==="qishu"||gem.kind==="support")){
      toast("腰帶只能鑲奇術寶石與輔助寶石。");return;}
    if(selectedSocket.where!=="belt"&&gem.kind==="qishu"){
      toast("奇術寶石不綁武器，請鑲到腰帶插槽。");return;}
    if(gem.kind==="martial"&&!gemAllowed(gemDef(gem),WBY[inst.wid])){
      toast(`「${gemDef(gem).name}」限制：${allowText(gemDef(gem))}，無法鑲入 ${WBY[inst.wid].name}。`);return;}
    if(!shapeFits(socket,gem)){
      toast(`形狀不合：插槽是 ${SHAPES[socket.shape]}，寶石是 ${SHAPES[gem.shape]}（☆ 插槽可鑲任意）。`);return;}
    if(socket.gem)G.gemBag.push(socket.gem);
    socket.gem=gem;G.gemBag.splice(+b.dataset.baggem,1);
    refreshGemState();buildGemBar();updateHud();
    const counts=resonanceCounts();
    const active=Object.keys(counts).filter(c=>counts[c]>=2).map(c=>GEM_CATS[c].name+"共鳴");
    toast(`鑲嵌 <b>${gemName(gem)}</b>${active.length?"——"+active.join("、")+" 生效中":""}`);
    openGems();});
}
$("#gemBtn").onclick=openGems;
/* 構築面板奇術區改為腰帶寶石說明 */
const _openBuild=window._orig.openBuild;
function openBuild(){
  _openBuild();
  const secs=document.querySelectorAll(".build-sec");
  if(secs[2]&&G){
    secs[2].innerHTML=`<h4>參 · 奇術寶石（腰帶插槽，Z / X）</h4>
      ${socketHtml("belt",G.belt)}
      <small style="color:var(--ink2)">奇術不綁武器，鑲在腰帶；連結輔助寶石可降低精氣消耗與冷卻。到「寶石」介面鑲嵌/更換。</small>
      <div class="shop-row"><button class="small-btn red" id="toGemsBtn">前往寶石鑲嵌</button></div>`;
    document.querySelectorAll("[data-socket]").forEach(b=>b.onclick=()=>{
      const [where,idx]=b.dataset.socket.split(":");
      selectedSocket={where,idx:+idx};openGems();});
    const tg=$("#toGemsBtn");if(tg)tg.onclick=openGems;
  }
  const vt=$("#vfxToggle");
  if(vt)vt.onclick=()=>{VFX_Q=(VFX_Q+1)%3;
    toast("招式特效強度：<b>"+VFX_LABEL[VFX_Q]+"</b>（低=省電流暢、中=平衡、高=完整軌跡與粒子）");
    openBuild();};
}
$("#buildBtn").onclick=openBuild;
/* 局外永久成長（本局歷練結算，下局保留於本次遊玩） */
const META={points:0,talents:{hp:0,dmg:0,gold:0}};
const _showDeath=window._orig.showDeath;
function showDeath(){
  const earned=Math.max(1,Math.floor(G.wave/2)+Math.floor(G.kills/25));
  META.points+=earned;
  openModal(`<div class="death-box"><div class="big">俠 骨 已 寒</div>
   <p>${G.sect.name} 倒在${AREAS[G.areaIdx].name}，第 ${G.wave} 段。斬敵 ${G.kills} · Lv.${G.level} · 流派「${styleInfo().name}」<br>
   歷練結算：獲得 <b>俠名點 ${earned}</b>（累計 ${META.points}）——局外天賦永久保留於本次遊玩。</p>
   <div class="chip-row" style="justify-content:center">
     <button class="chip" data-meta="hp"><b>鐵骨天賦 Lv.${META.talents.hp}</b><small>開局氣血 +25（1 點）</small></button>
     <button class="chip" data-meta="dmg"><b>劍心天賦 Lv.${META.talents.dmg}</b><small>開局傷害 +4%（1 點）</small></button>
     <button class="chip" data-meta="gold"><b>俠名天賦 Lv.${META.talents.gold}</b><small>開局銀兩 +40、金創藥 +1（1 點）</small></button>
   </div>
   <div class="shop-row" style="justify-content:center">
     <button class="small-btn red" id="retryBtn">重出江湖（同門派）</button>
     <button class="small-btn" id="reselectBtn">另擇門派</button></div></div>`);
  document.querySelectorAll("[data-meta]").forEach(b=>b.onclick=()=>{
    if(META.points<1){toast("俠名點不足。");return;}
    META.points--;META.talents[b.dataset.meta]++;showDeathAgain();});
  $("#retryBtn").onclick=()=>{closeModal();startGame(SECTS.indexOf(G.sect));};
  $("#reselectBtn").onclick=()=>{closeModal();document.body.classList.remove("playing");G=null;renderSelect();};
}
function showDeathAgain(){ /* 重新渲染但不重複結算 */
  const earned=0;const keep=META.points;
  const html=$("#modalBox").innerHTML;
  showDeathRefresh();
}
function showDeathRefresh(){
  document.querySelectorAll("[data-meta]").forEach(b=>{
    const k=b.dataset.meta;
    b.querySelector("b").textContent=b.querySelector("b").textContent.replace(/Lv\.\d+/,"Lv."+META.talents[k]);});
  const p=document.querySelector(".death-box p");
  if(p)p.innerHTML=p.innerHTML.replace(/累計 \d+/,"累計 "+META.points);
}
const _startGame=window._orig.startGame;
function startGame(sectIdx){
  _startGame(sectIdx);
  if(META.talents.hp)G.gear.hp+=META.talents.hp*25;
  if(META.talents.dmg)G.gear.dmgPct+=META.talents.dmg*.04;
  if(META.talents.gold){G.gold+=META.talents.gold*40;G.potions+=META.talents.gold;}
  G.player.hp=maxHp();G.cam.x=innerWidth>=1240?620:334;refreshGemState();buildGemBar();updateHud();
  if(META.points>0||META.talents.hp+META.talents.dmg+META.talents.gold>0)
    toast(`局外天賦生效：鐵骨 Lv.${META.talents.hp} · 劍心 Lv.${META.talents.dmg} · 俠名 Lv.${META.talents.gold}`);
}
/* 開始按鈕：pointerdown 與 click 都響應（觸控環境 click 可能被宿主手勢吞掉），
   以 guard 防兩者接連觸發造成重複開局；開局失敗時退回選角畫面讓玩家可重試。 */
let _entering=false;
function enterGame(){
  if(_entering||document.body.classList.contains("playing"))return;
  _entering=true;
  try{startGame(selectedSect);}
  catch(err){document.body.classList.remove("playing");_entering=false;throw err;}
  setTimeout(()=>{_entering=false;},800);
}
const _startBtn=$("#startBtn");
_startBtn.onclick=null;
_startBtn.addEventListener("pointerdown",e=>{e.preventDefault();enterGame();});
_startBtn.addEventListener("click",enterGame);
const _codexBtnStart=$("#codexBtnStart");
_codexBtnStart.onclick=null;
_codexBtnStart.addEventListener("pointerdown",e=>{e.preventDefault();openCodex();});
_codexBtnStart.addEventListener("click",()=>openCodex());
