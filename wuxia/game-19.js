
/* 兵器庫：二期五般指定購置（掉落/隨機購置之外，保證取得途徑） */
(function(){
"use strict";
const _prevOpenWeapons=openWeapons;
openWeapons=function(){
  _prevOpenWeapons();
  const body=document.querySelector("#modalBox");
  if(!body||body.querySelector("#ma2Shop"))return;
  const types=[["shan","扇"],["san","傘"],["shengbiao","繩鏢"],["shoujia","手甲"],["shuangdao","雙刀"]];
  const div=document.createElement("div");
  div.className="build-sec";div.id="ma2Shop";
  div.innerHTML="<h4>奇門新兵（二期）</h4><p style=\"font-size:13.5px;line-height:1.8;color:var(--ink2)\">"+
    "扇/傘/繩鏢/手甲/雙刀各有專屬武學（共 13 套），裝備後按 T 試用/選用武學，下方招式列即整組更新。</p>"+
    types.map(t=>`<button class="small-btn" data-buy-type="${t[0]}" ${G.gold<90?"disabled":""}>購${t[1]}（90 兩）</button>`).join(" ");
  body.insertBefore(div,body.children[1]||null);
  div.querySelectorAll("[data-buy-type]").forEach(b=>b.addEventListener("click",()=>{
    if(G.gold<90)return;G.gold-=90;
    const inst=makeWeapon(b.dataset.buyType,rollRarity(.06));
    G.inventory.push(inst);
    toast("購得 <b class=\"rar-"+inst.rarity+"\">"+inst.name+"</b>——裝備後按 T 選武學。");
    updateHud();openWeapons();
  }));
};
const _wb=document.querySelector("#weaponsBtn");if(_wb)_wb.onclick=openWeapons;
})();
