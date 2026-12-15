/* ================= 工具與狀態 ================= */
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=(a,b)=>a+Math.random()*(b-a);
const irand=(a,b)=>Math.floor(rand(a,b+1));
const choice=arr=>arr[Math.floor(Math.random()*arr.length)];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d;};
const WORLD={w:1700,h:1120};
let selectedSect=0, G=null, uidSeq=1, modalOpen=false;

function makeWeapon(wid,rarity){
  const w=WBY[wid];
  const prefix=rarity>=3?choice(["倚天","屠龍","打狗","寒玉","玄鐵","金蛇","碧血","鴛鴦"]):choice(W_PREFIX);
  const inst={uid:uidSeq++,wid,rarity,name:prefix+w.name};
  const count=[2,3,4,4,5][rarity],paths=Object.keys(PATHS);
  inst.sockets=[];
  for(let i=0;i<count;i++){
    const color=i===0?w.path:(Math.random()<.55?w.path:choice(paths));
    inst.sockets.push({color,gem:null});
  }
  inst.links=[];
  for(let i=0;i<count-1;i++)inst.links.push(rarity>=4?true:Math.random()<.78);
  if(rarity>=4)inst.trait=choice(["allLinked","gemLevel","anyPath"]);
  return inst;
}
const TRAIT_NAME={allLinked:"全連結（所有插槽相連）",gemLevel:"寶石等級 +1",anyPath:"萬象插槽（視為任意勁路）"};
function rollRarity(bonus){
const r=Math.random()-(bonus||0);
if(r<.02)return 4; if(r<.10)return 3; if(r<.30)return 2; if(r<.62)return 1; return 0;
}
function curInst(){return G.inventory.find(i=>i.uid===(G.activeSlot===1?G.subUid:G.equippedUid))||G.inventory[0];}
function otherInst(){return G.inventory.find(i=>i.uid===(G.activeSlot===1?G.equippedUid:G.subUid));}
function curWeapon(){const inst=curInst();return{inst,def:WBY[inst.wid]};}
function isMastery(wid){return G.sect.mastery.includes(wid);}
function meridianLv(id){return G.meridians[id]||0;}
function effBaseDmg(){
const {inst,def}=curWeapon();
let d=G.sect.dmg*def.dmg*RARITY[inst.rarity].m;
d*=1+meridianLv("du")*.09+G.gear.dmgPct+(G.level-1)*.045+xinfaVal("dmg");
if(isMastery(def.id))d*=1.15;
if(G.buffs.rage>0)d*=1.15;
return d;
}
function effSpeed(){return G.sect.speed*(1+meridianLv("taiyin")*.05+G.gear.speedPct+xinfaVal("speed"))*(G.buffs.rage>0?1.18:1)*(G.buffs.stealth>0?1.25:1)*(G.charge?0.45:1);}
function effCrit(){const{def}=curWeapon();return G.sect.crit+meridianLv("qijing")*.04+G.gear.crit+xinfaVal("crit")+(def.special==="crit"?.08:0);}
function swingCd(){const{def}=curWeapon();return def.cd*(1-meridianLv("taiyin")*.04)*(isMastery(def.id)?.92:1)*(G.buffs.rage>0?.78:1);}
function skillCdMult(){return 1-meridianLv("rendu")*.07;}
function maxHp(){return G.sect.hp+meridianLv("ren")*35+(G.level-1)*14+G.gear.hp+xinfaVal("hp");}
function maxInner(){return G.sect.inner+meridianLv("shaoyin")*18;}

function toast(html){
const box=$("#toasts");const el=document.createElement("div");el.className="toast";el.innerHTML=html;
box.appendChild(el);while(box.children.length>3)box.firstChild.remove();
setTimeout(()=>{el.style.opacity="0";el.style.transition="opacity.4s";setTimeout(()=>el.remove(),420);},4200);
}
let bannerTimer=null;
function banner(big,small){
$("#bannerBig").textContent=big;$("#bannerSmall").textContent=small||"";
const b=$("#banner");b.style.opacity="1";
clearTimeout(bannerTimer);bannerTimer=setTimeout(()=>b.style.opacity="0",2400);
}

/* ================= 選角畫面 ================= */
function statBar(label,v){return `<div class="stat-row"><span>${label}</span><div class="stat-bar"><i style="width:${clamp(v,4,100)}%"></i></div></div>`;}
function renderSelect(){
$("#weaponStrip").innerHTML=WEAPONS.map(w=>`<button data-w="${w.id}" title="${w.name} · ${w.specName}" aria-label="${w.name}，${w.specName}">${w.name}</button>`).join("");
document.querySelectorAll("#weaponStrip button").forEach(b=>b.onclick=()=>openCodex(b.dataset.w));
$("#sectGrid").innerHTML=SECTS.map((s,i)=>`
<button class="sect-card ${i===selectedSect?"sel":""}" data-i="${i}" aria-pressed="${i===selectedSect}">
<div class="top"><span class="seal" style="background:${s.color}">${s.seal}</span>
<div><h3>${s.name}</h3><div class="role">${s.role}</div></div></div>
<p>${s.desc}</p>
<div class="mastery">起始雙武學 <b>${WBY[SECT_DUAL[s.id][0]].name}</b><b>${WBY[SECT_DUAL[s.id][1]].name}</b> · 擅長 ${s.mastery.map(id=>`<b>${WBY[id].name}</b>`).join("")}</div>
${statBar("氣血",s.hp/3.4)}${statBar("內力",s.inner/1.25)}${statBar("身法",(s.speed-190)/.75)}${statBar("勁力",s.dmg*2.6)}
<ul class="skill-list">
${s.skills.map((sk,j)=>`<li><span class="k">${j+1}</span><span><b>${sk.name}</b> <small>${sk.desc}</small></span></li>`).join("")}
<li><span class="k q">輕</span><span><b>${s.qing.name}</b> <small>${s.qing.desc}</small></span></li>
</ul>
</button>`).join("");
document.querySelectorAll(".sect-card").forEach(c=>c.onclick=()=>{selectedSect=+c.dataset.i;renderSelect();});
}

/* ================= 彈窗：圖鑑 / 兵器庫 / 經脈 / 說明 ================= */
function openModal(html){$("#modalBox").innerHTML=html;$("#modalWrap").classList.add("open");modalOpen=true;
const c=$("#modalClose");if(c)c.onclick=closeModal;}
function closeModal(){$("#modalWrap").classList.remove("open");modalOpen=false;if(G)G.paused=false;}
$("#modalWrap").addEventListener("pointerdown",e=>{if(e.target.id==="modalWrap"&&!(G&&G.dead))closeModal();});
function modalHead(title,sub){return `<div class="modal-head"><div><h3>${title}</h3><div class="sub">${sub}</div></div><button class="close-btn" id="modalClose" aria-label="關閉">✕</button></div>`;}
function weaponStatHtml(def){
return `<div class="wstats">
<span>距離 <b>${def.range}</b></span><span>扇形 <b>${def.arc}°</b></span>
<span>攻速 <b>${(1/def.cd).toFixed(1)}/秒</b></span><span>傷害 <b>×${def.dmg.toFixed(2)}</b></span>
<span>擊退 <b>${def.knock}</b></span><span>類型 <b>${def.cat.split(" · ")[0]}</b></span></div>`;
}
function openCodex(highlight){
if(G)G.paused=true;
const owned={};let eqWid=null;
if(G){G.inventory.forEach(i=>owned[i.wid]=(owned[i.wid]||0)+1);eqWid=curInst().wid;}
openModal(modalHead("十八般武器圖鑑","刀槍劍戟斧鉞鉤叉鏜棍槊棒鞭鐧錘抓拐流星——每把武器都是一種打法，擊敗敵人與 Boss 可掉落，兵器庫亦可購置")+
`<div class="codex-grid">${WEAPONS.map(w=>`
<div class="codex-card ${owned[w.id]?"owned":""} ${eqWid===w.id?"equipped":""}" ${highlight===w.id?'style="outline:3px solid #b3392b"':""}>
${eqWid===w.id?'<span class="tag eq">裝備中</span>':owned[w.id]?`<span class="tag">持有 ×${owned[w.id]}</span>`:""}
<div class="head"><span class="glyph">${w.name}</span><div><h4>${w.name}</h4><div class="cat">${w.cat}</div></div></div>
<p>${w.desc}</p>${weaponStatHtml(w)}
<div class="spec-line"><b>「${w.specName}」</b> ${specDesc(w)}</div>
</div>`).join("")}</div>`);
if(highlight){const el=document.querySelector(".codex-card[style]");if(el)el.scrollIntoView({block:"center"});}
}
function specDesc(w){
return {bleed:"命中造成流血，持續掉血",pierce:"直線貫穿整列敵人",crit:"第三段連擊必暴擊",hookdrag:"命中把敵人拖向自己",
armorbreak:"命中削去護甲（可疊加）",execute:"對低血敵人斬殺加傷",pull:"把敵人扯到面前",launch:"命中挑飛敵人",
shockwave:"扇面外緣另有震波擊退",spin3:"第三棍全周迴旋並磕飛暗器",chargebonus:"移動/衝刺中揮擊大幅加傷",
stun:"命中機率暈眩",entangle:"命中纏繞定身",piercearmor:"無視護甲，剋重甲與 Boss",quake:"命中引發震地暈眩",
grab:"擒拿扯近、定身並吸血",double:"每次揮擊兩段連打",orbit:"繞身環帶攻擊一整圈"}[w.special]||"";
}
function openWeapons(){
if(!G)return;G.paused=true;
const rows=[...G.inventory].sort((a,b)=>b.rarity-a.rarity).map(inst=>{
const def=WBY[inst.wid],eq=inst.uid===G.equippedUid;
const dps=(G.sect.dmg*def.dmg*RARITY[inst.rarity].m/def.cd).toFixed(0);
return `<div class="inv-row ${eq?"equipped":""}">
<span class="glyph">${def.name}</span>
<div class="info"><b class="rar-${inst.rarity}">${inst.name}</b> <small>${isMastery(def.id)?" · 門派擅長":""}${eq?" · 裝備中":""}</small>
<div>${def.cat} · 距離 ${def.range} · 扇形 ${def.arc}° · 攻速 ${(1/def.cd).toFixed(1)}/秒 · 估算 DPS ${dps}<br>「${def.specName}」${specDesc(def)}</div></div>
${eq?"":`<button class="small-btn red" data-eq="${inst.uid}">裝備</button><button class="small-btn" data-sell="${inst.uid}">出售 ${18+inst.rarity*22} 兩</button>`}
</div>`;}).join("");
openModal(modalHead("兵器庫",`銀兩 ${G.gold} · 換武器即換打法：距離、扇形、攻速與特殊模組全都不同`)+
rows+
`<div class="shop-row">
<button class="small-btn" id="buyWeapon" ${G.gold<90?"disabled":""}>向鐵匠購兵器（90 兩，隨機一把）</button>
<button class="small-btn" id="buyPotion" ${G.gold<35?"disabled":""}>購金創藥（35 兩）</button>
</div>
<p style="font-size:13px;color:var(--ink2);line-height:1.8">裝備：${G.gearNames.join("、")||"布衣"}（護甲 ${G.gear.def} · 傷害 +${Math.round(G.gear.dmgPct*100)}% · 移速 +${Math.round(G.gear.speedPct*100)}% · 暴擊 +${Math.round(G.gear.crit*100)}%）<br>精英與 Boss 必掉兵器，普通敵人亦有機會掉落；集齊十八般，方稱兵器大師。</p>`);
document.querySelectorAll("[data-eq]").forEach(b=>b.onclick=()=>{G.equippedUid=+b.dataset.eq;const{inst,def}=curWeapon();toast(`換上 <b>${inst.name}</b>——${def.specName}，打法已變。`);updateHud();openWeapons();});
document.querySelectorAll("[data-sell]").forEach(b=>b.onclick=()=>{const inst=G.inventory.find(i=>i.uid===+b.dataset.sell);G.gold+=18+inst.rarity*22;G.inventory=G.inventory.filter(i=>i.uid!==inst.uid);updateHud();openWeapons();});
const bw=$("#buyWeapon");if(bw)bw.onclick=()=>{if(G.gold<90)return;G.gold-=90;const unowned=WEAPONS.filter(w=>!G.inventory.some(i=>i.wid===w.id));const w=unowned.length&&Math.random()<.75?choice(unowned):choice(WEAPONS);const inst=makeWeapon(w.id,rollRarity(.04));G.inventory.push(inst);toast(`購得 <b class="rar-${inst.rarity}">${inst.name}</b>`);updateHud();openWeapons();};
const bp=$("#buyPotion");if(bp)bp.onclick=()=>{if(G.gold<35)return;G.gold-=35;G.potions++;updateHud();openWeapons();};
}
function openMeridian(){
if(!G)return;G.paused=true;
openModal(modalHead("經脈修煉",`可用修為點：${G.meridianPts}（升級獲得）· 打通經脈，內功自成`)+
`<div class="meridian-grid">${MERIDIANS.map(m=>{const lv=meridianLv(m.id);return `
<div class="meridian-card"><h4>${m.name}</h4><p>${m.desc}</p>
<div class="pips">${"●".repeat(lv)}${"○".repeat(m.max-lv)}</div>
<button class="small-btn red" data-mer="${m.id}" ${G.meridianPts<1||lv>=m.max?"disabled":""}>${lv>=m.max?"已打通":"打通一重"}</button></div>`;}).join("")}</div>`);
document.querySelectorAll("[data-mer]").forEach(b=>b.onclick=()=>{
const id=b.dataset.mer;if(G.meridianPts<1)return;G.meridianPts--;
G.meridians[id]=meridianLv(id)+1;
if(id==="ren")G.player.hp=Math.min(maxHp(),G.player.hp+35);
if(id==="shaoyin")G.player.inner=Math.min(maxInner(),G.player.inner+18);
toast(`<b>${MERIDIANS.find(m=>m.id===id).name}</b> 打通至第 ${G.meridians[id]} 重！`);
updateHud();openMeridian();
});
}
function openHelp(){
if(G)G.paused=true;
openModal(modalHead("江湖規矩","暫停中——看完規矩，關閉視窗繼續闖蕩")+
`<div class="help-cols">
<div><b>操作</b><br>桌面：WASD 移動、左鍵/J 輕擊連段、按住 K 重擊蓄力、E 武學技、R 易武、F 派生/感知反制/處決、Shift 格擋（點按=卸勢）、1–4 門派招式、空白輕功、Z/X 奇術、Q 藥、B 兵器庫、C 圖鑑、M 經脈。<br>手機：搖桿移動、右側動作鍵，自動鎖定最近敵人。</div>
<div><b>戰鬥核心</b><br>雙武學易武連段、同勁路成流派。紅光攻擊須卸勢或閃避，金光只能閃避；削空敵人架勢使其氣竭再處決。武學技/重擊/易武後有派生窗口，卸勢成功可感知反制。遠程只有劍氣、暗器、掌風，耗內力或針囊。</div>
<div><b>三層構築與寶石</b><br>武學（主/副雙武器）+ 心法 + 奇術。寶石鑲在武器插槽（顏色=勁路）並以連結相連：武學寶石賦予招式（有武器/勁路限制）、輔助寶石改變連結招式、心法寶石給被動、奇術寶石鑲腰帶。雙層質變：稀有/傳說輔助單顆鑲上即改變招式形態，同類鏈結量達門檻再觸發共鳴大質變；跨色鑲嵌效果打折，神兵有全連結/寶石+1/萬象插槽等非常規特性。</div>
</div>
<div class="shop-row"><button class="small-btn red" id="resumeBtn">繼續闖蕩</button><button class="small-btn" id="quitBtn">回門派選擇</button></div>`);
$("#resumeBtn").onclick=closeModal;
$("#quitBtn").onclick=()=>{closeModal();document.body.classList.remove("playing");G=null;renderSelect();};
}
$("#codexBtnStart").onclick=()=>openCodex();
$("#startBtn").onclick=()=>startGame(selectedSect);
$("#weaponsBtn").onclick=openWeapons;
$("#meridianBtn").onclick=openMeridian;
$("#codexBtn").onclick=()=>openCodex();
$("#pauseBtn").onclick=openHelp;
$("#potionBtn").onclick=()=>usePotion();
