/* ================= 工具與狀態 ================= */
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=(a,b)=>a+Math.random()*(b-a);
const irand=(a,b)=>Math.floor(rand(a,b+1));
const choice=arr=>arr[Math.floor(Math.random()*arr.length)];
/* 2.5D 腰帶座標：x=橫向卷軸位置，y=深度腰帶（BELT.top 後景 ~ BELT.bot 前景），z=高度（跳躍/浮空）。
   dist 為腰帶度量：深度差放大計算，使「換位閃避」在判定上真正有效。 */
const BELT={top:545,bot:765};
const dist=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*2.2);
const beltY=y=>clamp(y,BELT.top,BELT.bot);
const depthT=y=>clamp((y-BELT.top)/(BELT.bot-BELT.top),0,1);
const signOf=v=>v<0?-1:1;
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d;};
const WORLD={w:100000,h:900}; /* 卷軸長度近乎無限，段落以 segLeft/segRight 鎖定 */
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
if(G.sect.id==="blade"&&G.player.hp<maxHp()*.45)d*=1.18; /* 狂刀門被動：血戰之軀 */
return d;
}
function effSpeed(){return G.sect.speed*(1+meridianLv("taiyin")*.05+G.gear.speedPct+xinfaVal("speed")+((G.supportFlags||{}).moveSpeed||0))*(G.buffs.rage>0?1.18:1)*(G.buffs.stealth>0?1.25:1)*(G.charge?0.45:1);}
function effCrit(){const{def}=curWeapon();return G.sect.crit+meridianLv("qijing")*.04+G.gear.crit+xinfaVal("crit")+(def.special==="crit"?.08:0)+((G.supportFlags||{}).crit||0);}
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
$("#weaponStrip").innerHTML=WEAPONS.map(w=>`<button data-w="${w.id}" title="${w.name} · ${w.specName}" aria-label="${w.name}，${w.specName}">${weaponIconHtml(w.id,"")}<span>${w.name}</span></button>`).join("");
document.querySelectorAll("#weaponStrip button").forEach(b=>b.onclick=()=>openCodex(b.dataset.w));
$("#sectGrid").innerHTML=SECTS.map((s,i)=>`
<button class="sect-card ${i===selectedSect?"sel":""}" data-i="${i}" aria-pressed="${i===selectedSect}">
<div class="sect-portrait"><img class="figure" src="${artSrc('sect-'+s.id)}" alt="${s.name}定裝"><img class="emblem" src="${artSrc('emblem-'+s.id)}" alt=""><span class="stamp">${s.seal}</span></div>
<div class="top"><span class="seal" style="background:${s.color}">${s.seal}</span>
<div><h3>${s.name}</h3><div class="role">${s.role}</div></div></div>
<p>${s.desc}</p>
<div class="mastery">起始雙武學 <b>${WBY[SECT_DUAL[s.id][0]].name}</b><b>${WBY[SECT_DUAL[s.id][1]].name}</b> · 擅長 ${s.mastery.map(id=>`<b>${(WBY[id]||{name:id}).name}</b>`).join("")}</div>
${statBar("氣血",s.hp/3.4)}${statBar("內力",s.inner/1.25)}${statBar("身法",(s.speed-190)/.75)}${statBar("勁力",s.dmg*2.6)}
<ul class="skill-list">
<li><span class="k">被</span><span><b>${s.passive.name}</b> <small>${s.passive.desc}；${PATHS[s.pathPref].name}勁路資源獲取 +20%</small></span></li>
<li><span class="k">武</span><span><b>起始武學</b> <small>${typeof maStartArtSummary==="function"?maStartArtSummary(s):movesSummary(WBY[SECT_DUAL[s.id][0]])}</small></span></li>
<li><span class="k q">輕</span><span><b>${s.qing.name}</b> <small>${s.qing.desc}（門派輕功）</small></span></li>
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
<span>橫向距離 <b>${def.range}</b></span><span>深度寬度 <b>${Math.round(36+def.arc*.56)}</b></span>
<span>攻速 <b>${(1/def.cd).toFixed(1)}/秒</b></span><span>傷害 <b>×${def.dmg.toFixed(2)}</b></span>
<span>擊退 <b>${def.knock}</b></span><span>類型 <b>${def.cat.split(" · ")[0]}</b></span></div>`;
}
function openCodex(highlight){
if(G)G.paused=true;
const owned={};let eqWid=null;
if(G){G.inventory.forEach(i=>owned[i.wid]=(owned[i.wid]||0)+1);eqWid=curInst().wid;}
openModal(modalHead("兵器圖鑑 · 二十三般","刀槍劍戟斧鉞鉤叉鏜棍槊棒鞭鐧錘抓拐流星，及扇、傘、繩鏢、手甲、雙刀——招式由所選武學決定，擊敗敵人與 Boss 可掉落，兵器庫亦可購置")+
`<div class="codex-grid">${WEAPONS.map(w=>`
<div class="codex-card ${owned[w.id]?"owned":""} ${eqWid===w.id?"equipped":""}" ${highlight===w.id?'style="outline:3px solid #b3392b"':""}>
${eqWid===w.id?'<span class="tag eq">裝備中</span>':owned[w.id]?`<span class="tag">持有 ×${owned[w.id]}</span>`:""}
<div class="head"><span class="glyph">${weaponIconHtml(w.id,"")}</span><div><h4>${w.name}</h4><div class="cat">${w.cat}</div></div></div>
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
grab:"擒拿扯近、定身並吸血",double:"每次揮擊兩段連打",orbit:"繞身環帶攻擊一整圈",windblade:"扇風刃中距離投射，第三段擊退",umbrellaspin:"傘面旋掃，第三段磕飛暗器並擊退",ropepull:"繩鏢命中把敵人扯近並縛足",fistflurry:"拳擊連打，末段鷹隼追擊",twinbleed:"雙刀連斬，命中累積流血"}[w.special]||"";
}
function openWeapons(){
if(!G)return;G.paused=true;
const rows=[...G.inventory].sort((a,b)=>b.rarity-a.rarity).map(inst=>{
const def=WBY[inst.wid],eq=inst.uid===G.equippedUid;
const dps=(G.sect.dmg*def.dmg*RARITY[inst.rarity].m/def.cd).toFixed(0);
return `<div class="inv-row ${eq?"equipped":""}">
<span class="glyph">${weaponIconHtml(def.id,"")}</span>
<div class="info"><b class="rar-${inst.rarity}">${inst.name}</b> <small>${isMastery(def.id)?" · 門派擅長":""}${eq?" · 裝備中":""}</small>
<div>${def.cat} · 橫距 ${def.range} · 深度寬 ${Math.round(36+def.arc*.56)} · 攻速 ${(1/def.cd).toFixed(1)}/秒 · 估算 DPS ${dps}<br>「${def.specName}」${specDesc(def)}</div></div>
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
<div><b>操作（2.5D 腰帶卷軸）</b><br>桌面：A/D 左右、W/S 前景/後景換位、空白跳躍（再按二段跳/踏空）、左鍵/J 輕擊連段（空中輕擊=浮空連段）、按住 K 重擊蓄力（空中四鍵整組換空中招（輕/重/武/特各專屬，←+K 空中特殊；↓+J 落下攻擊））、E/U 武學技、R/I 易武、F 處決/感知反制（派生＝招式後同鍵再按）、L 或右鍵格擋（點按=卸勢）、Shift 閃避/門派輕功、1 武學技/2 特殊技/3 派生鏈提示/4 易武（下方招式列即當前武學槽位：輕擊/重擊·蓄力/武學技/特殊技/派生鏈/感知/易武，換武學或易武整組更新）、5 核心秘技（紫欄，通用插入連段）、Z/X 奇術（青欄）、Q 藥、B 兵器庫、C 圖鑑、M 經脈。<br>手機：搖桿左右+換位，右側按鈕含跳/閃/攻/重/武/易/卸/派，自動朝向最近敵人。打完一段出現「前進」提示，走向右側關門進入下一段；精英與高手戰會鎖定場地。</div>
<div><b>戰鬥核心</b><br>主動招式唯一來源是當前武器綁定的武學：輕擊、重擊/蓄力、武學技、特殊技、派生、感知、易武、空中與搓招全是該武學的基礎招式，下方招式列逐格對應這些槽位，換武學/易武/換武器即整組更換。門派不提供主動招式，只給勁路傾向、被動、輕功與偏好加成（偏好武器威力全開；非偏好招式完整、耗內 +15%）。核心秘技（5 紫欄）與奇術（Z/X 青欄）是額外插入欄，與武學招式列分開。雙武學易武連段、同勁路成流派。敵人前搖時武器亮起紅光（可卸勢）或金光（只能閃避：換位、跳躍或輕功離開深度判定帶）；卸勢成功進入慢動作並大削架勢，削空架勢使其氣竭再處決。挑飛後可跳起浮空連段，落下攻擊震地。每招施展後有限時間內同鍵再按觸發自身派生鏈（如退亦有方後空翻→再按 ←+K 向前跳斬），卸勢成功可感知反制（F）。遠程有劍氣、扇風刃、飛花彈道、脫手傘射擊、暗器、掌風，耗內力、針囊或武學資源（春色傘式輕重擊是近身傘擊，遠程核心是升空射擊/飛花/脫手傘；基礎傘武學只有近身招式組）。每套武學有專屬招式特效（無名劍氣水墨、風雷槍影雷光、九重春色櫻花瓣、執筆扇風刃、索天繩鏢天羅網光、三垢業火、太極陰陽魚……），派生帶殘影拖尾、感知有環與速度線、絕學全屏書法加地面環分級放大；每套武學另有招牌大場面（共 25 套：無名巨型水墨斬、九衡血月當空、定海槍柱、江流大浪、風雷雷龍、懸鋒千刺、取月月牙巨刃、青山松風、回天露水人、草野燎原、遮天傘蓋、春色花瓣暴風、引魂魂燈、遊春幻影傘、業火火柱、斷水瀑布一刀、嗟夫戰盾、破陣鐵衣千軍、斬雪雪原滑鏟、遊塵鼠群、行雲失魂引爆、索天天羅地網、垂象巨鷹、懸身醉臥山河，太極拳維持原有陰陽魚演出），只在武學技/派生/感知/絕學出現並隨分級放大；輕擊與重擊的小招特效依招式動作本身設計：每段軌跡幾何不同（橫斬扁弧/上挑升弧/突刺直線/雙刀交叉/繩鏢纏繞/直拳直線…），加上刃緣材質（乾筆飛白/血滴垂落/花瓣脫落/火舌舔邊…）、武器殘影材質、步法塵與命中反應，不是大場面縮小。選角「特效展示間」全收錄 25 套，大場面與輕重擊小招分開逐一播放、調分級與慢動作、重播或連播判斷。命中火花與投射拖尾同武學色系；輕擊三段軌跡遞進、重擊蓄力氣勁以武學材質匯聚。特效強度可在「構築」面板調整低/中/高/關，或按 V 切換。敵人紅/金前搖永遠壓在特效之上，不會被遮蔽。</div>
<div><b>招式框架</b><br>招式 = 武器文法（形態）× 寶石意圖（效果）× 流派資源（燃料）。武器基礎招式是完整文法（輕擊/重擊/武學技/派生/感知/空中/衝刺），無寶石也能完整遊玩，寶石是專精化而非補完。武學寶石是核心秘技（5 鍵，綁武學配裝，有武器/勁路限制）；輔助寶石靠標籤作用（近戰/蓄力/浮空/位移/投射/卸勢/處決/範圍/持續），只強化標籤吻合的招式，基礎招與寶石招皆可被支援。質變意圖可遷移、形態由武器轉譯：三才在劍是三道劍氣、在錘是三道震地波、在鞭是三道鞭影、在槍是三段突刺殘影。共鳴改變基礎文法本身（如狂意使第三段改浮空、影意使卸勢/派生召殘影）。</div>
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
