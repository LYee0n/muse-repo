
/* ================= 蓄力移動：取得途徑 × HUD 蓄力條 =================
   兩條路徑：寶石「蓄力移形訣」（開局贈低階、兵器庫定向購 120 兩、稀有掉落池）
   與裝備詞條「蓄力移動」（靴/護腕權重最高，兵器庫可購保證詞條移形靴 140 兩）。
   速度比例：寶石 50%（等級→80%）/ 詞條依數值，多來源取高＋其餘 25%，上限 85%；
   與蓄勢不中斷訣疊加成完整蓄力流派。HUD 蓄力條顯示進度與可移動標記/來源。 */
(function(){
"use strict";
const CM_GEM_PRICE=120,CM_BOOTS_PRICE=140,CM_BOOTS_RATIO=.55;
const AM_GEM_PRICE=130,AM_BOOTS_PRICE=150,AM_BOOTS_RATIO=.45;
function cmStats(){return window.WUXIA_CHARGE_FLOAT?WUXIA_CHARGE_FLOAT.stats():null;}
function cmChargeInfo(){
  if(!G)return null;
  const info=window.WUXIA_CHARGE_FLOAT?WUXIA_CHARGE_FLOAT.charge():null;
  if(info)return info;
  if(G._grLightCharge)return{kind:"grammar",t:G.time-G._grLightCharge.t0,
    name:"蓄勢訣輕擊蓄力"};
  return null;
}
/* ---------- HUD 蓄力條（可移動標記） ---------- */
function cmEnsureBar(){
  let bar=document.querySelector("#chargeBar");
  if(bar)return bar;
  const hud=document.querySelector("#playerHud");
  if(!hud)return null;
  bar=document.createElement("div");
  bar.className="bar";bar.id="chargeBar";bar.style.display="none";
  bar.title="蓄力條：鑲「蓄力移形訣」或穿「蓄力移動」詞條裝備，蓄力期間可方向移動";
  bar.innerHTML='<i id="chargeFill"></i><span class="txt" id="chargeTxt"></span>'+
    '<b id="chargeMoveMark" aria-hidden="true">移</b>';
  const anchor=document.querySelector("#sprintBar")||
    (document.querySelector("#mpFill")||{}).parentNode;
  if(anchor&&anchor.nextSibling)hud.insertBefore(bar,anchor.nextSibling);
  else hud.appendChild(bar);
  const style=document.createElement("style");
  style.textContent=
   "#chargeBar{height:13px}"+
   "#chargeFill{background:linear-gradient(90deg,#8a5f1f,#ecd28a)}"+
   "#chargeBar.movable{border-color:rgba(127,216,184,.85)}"+
   "#chargeBar.movable #chargeFill{background:linear-gradient(90deg,#2e5e52,#7fd8b8)}"+
   "#chargeMoveMark{position:absolute;right:2px;top:50%;transform:translateY(-50%);"+
   "font-size:9px;line-height:1;padding:2px 3px;border-radius:3px;color:#10241c;"+
   "background:#7fd8b8;display:none}"+
   "#chargeBar.movable #chargeMoveMark{display:block}"+
   "body.gr-slim #chargeBar{height:11px}"+
   "@media (max-width:640px){#chargeBar .txt{font-size:8.5px}}";
  document.head.appendChild(style);
  return bar;
}
function cmPaintBar(){
  const bar=cmEnsureBar();
  if(!bar)return;
  const info=G?cmChargeInfo():null;
  if(!info||G.dead){if(bar.style.display!=="none")bar.style.display="none";return;}
  const denom=info.kind==="heavy"?.9:info.kind==="weapon"?1.15:.85;
  const pct=Math.max(0,Math.min(1,info.t/denom));
  const st=cmStats();
  const ratio=st?st.chargeMove:0;
  const movable=ratio>0;
  bar.style.display="";
  bar.classList.toggle("movable",movable);
  const fill=bar.querySelector("#chargeFill");
  if(fill)fill.style.width=Math.round(pct*100)+"%";
  const src=movable?((st.sources.chargeMove||[]).join("、")):"";
  const label="蓄力 "+Math.round(pct*100)+"% · "+
    (movable?"可移動 "+Math.round(ratio*100)+"%（"+src+"）":"定身");
  const txt=bar.querySelector("#chargeTxt");
  if(txt&&txt.textContent!==label)txt.textContent=label;
  bar.dataset.movable=movable?"1":"0";
  bar.dataset.ratio=ratio?ratio.toFixed(3):"0";
}
const cmPrevUpdate=update;
let cmWasGrammar=false;
update=function(dt){
  cmPrevUpdate(dt);
  if(!G)return;
  const gr=!!G._grLightCharge;
  if(gr&&!cmWasGrammar&&!G.dead){
    const st=cmStats();
    floater(G.player.x,G.player.y-66,
      "蓄力中·"+(st&&st.chargeMove>0?
        "可移動 "+Math.round(st.chargeMove*100)+"%":"定身"),
      st&&st.chargeMove>0?"#7fd8b8":"#e8cf96",13);
  }
  cmWasGrammar=gr;
  cmPaintBar();
};
const cmPrevUpdateHud=updateHud;
updateHud=function(){cmPrevUpdateHud();cmPaintBar();};
/* ---------- 兵器庫商店：定向購寶石 / 保證詞條移形靴 ---------- */
const cmPrevOpenWeapons=openWeapons;
openWeapons=function(){
  cmPrevOpenWeapons();
  if(!G)return;
  const row=document.querySelector(".shop-row");
  if(!row||row.querySelector("#buyXuyiBtn"))return;
  const bg=document.createElement("button");
  bg.className="small-btn";bg.id="buyXuyiBtn";bg.disabled=G.gold<CM_GEM_PRICE;
  bg.textContent="購蓄力移形訣（"+CM_GEM_PRICE+" 兩，定向·蓄力可移動 50%）";
  bg.onclick=function(){
    if(G.gold<CM_GEM_PRICE)return;
    G.gold-=CM_GEM_PRICE;
    const g=makeGem("support","xuyi");
    G.gemBag.push(g);
    toast("購得 <b>"+gemName(g)+"</b>——鑲輔助槽後蓄力可走位（常速 50%，升級至 80%）；"+
      "疊蓄勢不中斷訣成完整蓄力流派。");
    updateHud();openWeapons();
  };
  const bb=document.createElement("button");
  bb.className="small-btn";bb.id="buyChargeBootsBtn";
  bb.disabled=G.gold<CM_BOOTS_PRICE;
  bb.textContent="購移形靴（"+CM_BOOTS_PRICE+" 兩，保證詞條「蓄力移動 "+
    Math.round(CM_BOOTS_RATIO*100)+"%」）";
  bb.onclick=function(){
    if(G.gold<CM_BOOTS_PRICE)return;
    G.gold-=CM_BOOTS_PRICE;
    if(!G.gearBag){G.gearBag=[];G.gearEq={};
      G._stApplied={def:0,dmgPct:0,speedPct:0,crit:0,hp:0};}
    const item={uid:"cm"+Date.now().toString(36)+
      Math.floor(Math.random()*1e6).toString(36),
      slot:"boots",setId:G.sect.pathPref,rarity:2,name:"移形靴",
      stats:{speedPct:.065},
      cfAffixes:[{k:"chargeMove",v:CM_BOOTS_RATIO}]};
    G.gearBag.push(item);
    toast("購得 <b class=\"rar-2\">移形靴</b>（靴·詞條「蓄力移動 "+
      Math.round(CM_BOOTS_RATIO*100)+"%」）——在下方防具欄裝備後，"+
      "蓄力期間可方向移動；與蓄力移形訣取高＋其餘 25% 疊加。");
    updateHud();openWeapons();
  };
  const bg2=document.createElement("button");
  bg2.className="small-btn";bg2.id="buyBianzhanBtn";bg2.disabled=G.gold<AM_GEM_PRICE;
  bg2.textContent="購邊戰移形訣（"+AM_GEM_PRICE+" 兩，定向·邊攻擊邊移動 40%）";
  bg2.onclick=function(){
    if(G.gold<AM_GEM_PRICE)return;
    G.gold-=AM_GEM_PRICE;
    const g=makeGem("support","bianzhan");
    G.gemBag.push(g);
    toast("購得 <b>"+gemName(g)+"</b>——鑲輔助槽後全攻擊招式期間可方向移動"+
      "（常速 40%，升級至約 69%）；蓄力期間不生效，需蓄力移動詞條。");
    updateHud();openWeapons();
  };
  const bb2=document.createElement("button");
  bb2.className="small-btn";bb2.id="buyAtkMoveBootsBtn";
  bb2.disabled=G.gold<AM_BOOTS_PRICE;
  bb2.textContent="購遊身靴（"+AM_BOOTS_PRICE+" 兩，保證詞條「邊攻擊邊移動 "+
    Math.round(AM_BOOTS_RATIO*100)+"%」）";
  bb2.onclick=function(){
    if(G.gold<AM_BOOTS_PRICE)return;
    G.gold-=AM_BOOTS_PRICE;
    if(!G.gearBag){G.gearBag=[];G.gearEq={};
      G._stApplied={def:0,dmgPct:0,speedPct:0,crit:0,hp:0};}
    const item={uid:"am"+Date.now().toString(36)+
      Math.floor(Math.random()*1e6).toString(36),
      slot:"boots",setId:G.sect.pathPref,rarity:2,name:"遊身靴",
      stats:{speedPct:.065},
      cfAffixes:[{k:"atkMove",v:AM_BOOTS_RATIO}]};
    G.gearBag.push(item);
    toast("購得 <b class=\"rar-2\">遊身靴</b>（靴·詞條「邊攻擊邊移動 "+
      Math.round(AM_BOOTS_RATIO*100)+"%」）——在下方防具欄裝備後，"+
      "全攻擊招式期間可方向移動；與邊戰移形訣取高＋其餘 25% 疊加，上限 90%。");
    updateHud();openWeapons();
  };
  row.appendChild(bg);row.appendChild(bb);
  row.appendChild(bg2);row.appendChild(bb2);
  const note=document.createElement("small");
  note.id="cmShopNote";
  note.style.cssText="display:block;width:100%;color:var(--ink2);line-height:1.7";
  note.innerHTML="<b>蓄力移動</b>：寶石「蓄力移形訣」或裝備詞條「蓄力移動」"+
    "（靴/護腕掉落權重最高）皆可，蓄力期間以常速 50%–85% 方向移動（鍵盤/搖桿）；"+
    "開局寶石袋已贈低階移形訣，稀有掉落池亦有。無詞條蓄力定身；"+
    "再疊「蓄勢不中斷訣」即完整蓄力流派。"+
    "<br><b>邊攻擊邊移動</b>：寶石「邊戰移形訣」或裝備詞條「邊攻擊邊移動」"+
    "（靴/護腕掉落權重最高）皆可，全攻擊招式執行與後搖期間以常速 40%–90% 方向移動"+
    "（含深度換位）；蓄力期間不生效（需蓄力移動詞條），無詞條攻擊定身。";
  row.appendChild(note);
};
const cmWeaponsBtn=document.querySelector("#weaponsBtn");
if(cmWeaponsBtn)cmWeaponsBtn.onclick=function(){openWeapons();};
/* 驗證掛鉤 */
window.WUXIA_CHARGE_MOVE={
  ratio:function(){const st=cmStats();return st?st.chargeMove:0;},
  sources:function(){const st=cmStats();
    return st?(st.sources.chargeMove||[]):[];},
  status:function(){return window.WUXIA_CHARGE_FLOAT?
    WUXIA_CHARGE_FLOAT.status():null;},
  inDropPool:function(){
    return typeof RARE_SUPPORTS!=="undefined"&&
      RARE_SUPPORTS.some(function(d){return d.id==="xuyi";});},
  shop:{gemPrice:CM_GEM_PRICE,bootsPrice:CM_BOOTS_PRICE,
    bootsRatio:CM_BOOTS_RATIO,atkMoveGemPrice:AM_GEM_PRICE,
    atkMoveBootsPrice:AM_BOOTS_PRICE,atkMoveBootsRatio:AM_BOOTS_RATIO},
  starter:function(){
    if(!G)return false;
    if((G.gemBag||[]).some(function(g){return g.defId==="xuyi";}))return true;
    const st=cmStats();
    return !!(st&&st.chargeMove>0);},
  bar:function(){
    const bar=document.querySelector("#chargeBar");
    if(!bar)return null;
    return{display:bar.style.display,movable:bar.dataset.movable||"0",
      ratio:bar.dataset.ratio||"0",
      text:(bar.querySelector("#chargeTxt")||{}).textContent||""};},
  paint:function(){cmPaintBar();return this.bar();}
};
window.WUXIA_ATK_MOVE={
  ratio:function(){const st=cmStats();return st?st.atkMove:0;},
  sources:function(){const st=cmStats();
    return st?(st.sources.atkMove||[]):[];},
  status:function(){return window.WUXIA_CHARGE_FLOAT?
    WUXIA_CHARGE_FLOAT.atkMove().text:null;},
  inDropPool:function(){
    return typeof RARE_SUPPORTS!=="undefined"&&
      RARE_SUPPORTS.some(function(d){return d.id==="bianzhan";});},
  shop:{gemPrice:AM_GEM_PRICE,bootsPrice:AM_BOOTS_PRICE,
    bootsRatio:AM_BOOTS_RATIO}
};
cmEnsureBar();
})();
