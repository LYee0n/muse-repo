
/* ================= 招式位移規則（說明與驗證掛鉤） =================
   核心鎖定在基礎 update 的 playerMoveLock()：招式期間方向鍵/搖桿不位移，
   位移只來自招式自身（前踏/突進/後躍/升空/衝刺動量）；方向只作搓招與
   取消緩衝。例外：蓄力可移動詞條、長風心訣 Lv.10 旋槍連舞、空中招式
   三成空中控制；易武/跳躍/格擋/脫手維持/狀態招式本身可移動。 */
(function(){
"use strict";
const mlPrevOpenHelp=openHelp;
openHelp=function(){
  mlPrevOpenHelp();
  const cols=document.querySelector(".help-cols");
  if(cols&&!cols.querySelector(".ml-help")){
    const div=document.createElement("div");
    div.className="ml-help";
    div.innerHTML="<b>招式位移</b><br>"+
      "招式執行期間<b>方向鍵/搖桿不產生位移</b>（含深度帶換位）："+
      "位移只來自招式自身的前踏、突進、後躍、升空與衝刺動量；"+
      "招式中按方向只作<b>搓招/取消緩衝</b>與朝向預判，招式結束才開始移動。"+
      "例外：鑲<b>蓄力移形訣</b>（常速 50%，升級至 80%；開局贈一顆、兵器庫定向購、稀有掉落）或穿帶「蓄力移動」詞條的靴/護腕（兵器庫可購保證詞條移形靴）可走位蓄力，鍵盤/搖桿皆然，無詞條蓄力定身；再疊蓄勢不中斷訣成完整蓄力流派、"+
      "鑲<b>邊戰移形訣</b>（常速 40%，升級至約 69%；兵器庫定向購、稀有掉落）"+
      "或穿帶「邊攻擊邊移動」詞條的靴/護腕（兵器庫可購保證詞條遊身靴），"+
      "全攻擊招式執行與後搖期間可方向移動（含深度換位；蓄力期間不生效，需蓄力移動詞條；"+
      "無詞條攻擊定身）；"+
      "長風心訣 Lv.10 旋槍連舞可移動施展、空中招式保留三成空中控制；"+
      "易武、跳躍、格擋架勢、脫手維持與狀態類招式本身可移動（施放後搖仍定身）。"+
      "敵人同理：前搖、出招後搖與 Boss 大招前搖期間不走位。";
    cols.appendChild(div);
  }
};
(function(){
  const note=document.querySelector(".controls-note");
  if(note&&!note.querySelector(".ml-note")){
    const span=document.createElement("span");
    span.className="ml-note";
    span.innerHTML=" 招式中方向鍵只作搓招緩衝、不位移（位移來自招式本身；"+
      "蓄力可移動需詞條）。";
    note.appendChild(span);
  }
})();
/* 驗證掛鉤 */
window.WUXIA_MOVELOCK={
  factor:function(){return G?playerMoveLock():null;},
  state:function(){
    if(!G)return null;
    const f=playerMoveLock(),p=G.player;
    return{factor:f,reason:G._moveLock?G._moveLock.reason:null,
      playerX:Math.round(p.x),playerY:Math.round(p.y),playerZ:Math.round(p.z||0),
      swingT:+(p.swingT||0).toFixed(3),atkCd:+(p.atkCd||0).toFixed(3),
      charging:!!(G.heavyCharge||G.charge||
        (typeof KG!=="undefined"&&KG.lightCharge))};
  }
};
})();
