
/* ================= 武學選擇介面 / HUD / 面板整合 ================= */
function maArtCardHtml(art,slot){
  const inst=maSlotInst(slot),def=WBY[inst.wid];
  const cur=maArtForSlot(slot),isCur=cur&&cur.id===art.id;
  const unlocked=art.base||maIsUnlocked(art.id);
  const trial=G.maTrial[slot]===art.id;
  const lv=art.xinfa?maXinfaLv(art):0;
  const xinfaOwned=art.xinfa&&G.xinfaOwned.includes(art.xinfa.id);
  const xinfaEq=art.xinfa&&G.xinfaEq.includes(art.xinfa.id);
  const mv=art.moves;
  const moveRows=[
    ["輕擊",mv.light.map(m=>m.name).join(" → ")],
    ["重擊",mv.heavy.name+(mv.heavy.desc?"："+mv.heavy.desc:"")],
    ["蓄力",mv.charged.name+(mv.charged.desc?"："+mv.charged.desc:"")],
    ["武學技 E",mv.martial.name+"（冷卻 "+mv.martial.cd+"s）"+(mv.martial.desc?"："+mv.martial.desc:"")],
    ["特殊技 ←+K",mv.special.name+(mv.special.desc?"："+mv.special.desc:"")],
    ["派生鏈 同鍵再按",mv.derivative.map(d=>d.name+"（"+d.trigger+"）"+(d.desc?"："+d.desc:"")).join("；")],
    ["感知",mv.perception.name+"（"+mv.perception.condition+"）"+(mv.perception.desc?"："+mv.perception.desc:"")],
    ["易武技 R",mv.swap.name+(mv.swap.desc?"："+mv.swap.desc:"")],
    ["空中",mv.airLight.name+" · "+mv.airFall.name],
  ];
  return `<div class="ma-card ${isCur?"sel":""} ${unlocked?"":"locked"}">
    <div class="ma-card-head">
      ${weaponIconHtml(def.id)}
      <div><b>${art.name}</b>${isCur?' <span class="ma-tag on">使用中</span>':""}
      ${trial?' <span class="ma-tag trial">試用中·本局</span>':""}
      ${unlocked?'<span class="ma-tag">已解鎖</span>':'<span class="ma-tag lock">未解鎖</span>'}
      <small>${def.name} · ${PATHS[art.path].name}勁路 · ${art.role}</small></div>
    </div>
    <p>${art.desc}</p>
    <div class="ma-res"><b>資源「${art.resource.name}」</b> ${art.resource.cycle}<br>
      <small>獲得：${art.resource.gain} · 消耗：${art.resource.spend}</small></div>
    <details ${isCur?"open":""}><summary>招式組 / 搓招表 / 連技路線</summary>
      <div class="ma-moves">${moveRows.map(r=>`<div><b>${r[0]}</b><span>${r[1]}</span></div>`).join("")}</div>
      <div class="cmd-table">${mv.commands.map(c=>`<div class="cmd-card">
        <span class="keys">${c.input}</span><br><b>${c.name}</b>${c.desc?"<br>"+c.desc:""}</div>`).join("")}</div>
      ${art.routes&&art.routes.length?`<div class="ma-routes"><b>連技路線</b>${
        art.routes.map(r=>`<div>${r}</div>`).join("")}</div>`:""}
      <small style="color:var(--ink2)">寶石標籤：${art.gemTags.join("/")}（相容只看武器類型＋標籤，不綁武學；寶石招式可插入任一武學連段）<br>
      流派聯動：${art.synergy.effect}</small>
    </details>
    ${art.xinfa?`<div class="ma-xinfa"><b>心法「${art.xinfa.name}」Lv.${lv} 重</b>
      ${art.xinfa.tiers.map((t,i)=>`<div class="${lv>=[5,10,15][i]?"on":""}">${t}</div>`).join("")}
      <small>裝備心法欄 +5 重，鑲嵌心法寶石等級疊加（滿 15 重）。質變三路徑：心法條件式 / 三才寶石即時式 / 共鳴配裝式，取高不疊段數。</small>
      <div class="shop-row">
        ${!xinfaOwned?`<button class="small-btn" data-ma-xinfa-buy="${art.id}" ${G.gold<120?"disabled":""}>購心法秘笈（120 兩）</button>`:""}
        ${xinfaOwned&&!xinfaEq?`<button class="small-btn" data-ma-xinfa-eq="${art.id}">裝備心法（+5 重）</button>`:""}
        ${xinfaEq?'<span class="ma-tag on">心法已裝備</span>':""}
      </div></div>`:""}
    <div class="shop-row">
      ${isCur?'<button class="small-btn red" disabled>使用中</button>'
        :unlocked?`<button class="small-btn red" data-ma-select="${slot}:${art.id}">選用此武學</button>`
        :`<button class="small-btn" data-ma-trial="${slot}:${art.id}">試用（本局）</button>
          <button class="small-btn" data-ma-buy="${slot}:${art.id}" ${G.gold<art.unlock.price?"disabled":""}>
            購秘笈解鎖（${art.unlock.price} 兩）</button>`}
      ${!unlocked?`<small style="color:var(--ink2)">解鎖：${art.unlock.hint}</small>`:""}
    </div>
  </div>`;
}
function maBindCardButtons(reopen){
  document.querySelectorAll("[data-ma-select]").forEach(b=>b.onclick=()=>{
    const [slot,id]=b.dataset.maSelect.split(":");
    if(maSelectArt(+slot,id))reopen();});
  document.querySelectorAll("[data-ma-trial]").forEach(b=>b.onclick=()=>{
    const [slot,id]=b.dataset.maTrial.split(":");
    if(maSelectArt(+slot,id,{trial:true}))reopen();});
  document.querySelectorAll("[data-ma-buy]").forEach(b=>b.onclick=()=>{
    const [slot,id]=b.dataset.maBuy.split(":");
    const art=MA_BY_ID[id];
    if(G.gold<art.unlock.price){toast("銀兩不足（需 "+art.unlock.price+" 兩）。");return;}
    G.gold-=art.unlock.price;
    maUnlock(id,"購得武學秘笈");
    maSelectArt(+slot,id);
    reopen();});
  document.querySelectorAll("[data-ma-xinfa-buy]").forEach(b=>b.onclick=()=>{
    const art=MA_BY_ID[b.dataset.maXinfaBuy];
    if(G.gold<120){toast("銀兩不足（需 120 兩）。");return;}
    G.gold-=120;
    if(!G.xinfaOwned.includes(art.xinfa.id))G.xinfaOwned.push(art.xinfa.id);
    toast("購得心法 <b>「"+art.xinfa.name+"」</b>——裝備心法欄 +5 重，鑲嵌寶石等級疊加。");
    updateHud();reopen();});
  document.querySelectorAll("[data-ma-xinfa-eq]").forEach(b=>b.onclick=()=>{
    const art=MA_BY_ID[b.dataset.maXinfaEq];
    if(G.xinfaEq.length>=4){toast("心法最多裝備 4 個，先到構築面板卸下一個。");return;}
    if(!G.xinfaEq.includes(art.xinfa.id))G.xinfaEq.push(art.xinfa.id);
    toast("裝備心法 <b>「"+art.xinfa.name+"」</b>，目前 Lv."+maXinfaLv(art)+" 重。");
    updateHud();reopen();});
}
function openMartialArts(focusSlot){
  if(!G)return;G.paused=true;maEnsure();
  const st=styleInfo();
  const slotSec=slot=>{
    const inst=maSlotInst(slot),def=WBY[inst.wid],art=maArtForSlot(slot);
    const arts=maArtsForWeapon(inst.wid);
    return `<div class="build-sec" ${focusSlot===slot?'style="outline:2px solid var(--red);outline-offset:6px;border-radius:6px"':""}>
      <h4>${slot===0?"主":"副"}武器 · ${inst.name}（${def.name}）— 當前武學「${art.name}」</h4>
      <p style="font-size:13.5px;line-height:1.8;color:var(--ink2);margin:0 0 8px">
      一種武器多種武學：換武學不換武器，輕擊/重擊/蓄力/武學技/特殊技/派生/感知/易武/空中/搓招整組改變。
      戰鬥外更換，戰鬥中只能易武（R）切換主副。${arts.length===1?"此武器目前只有基礎武學，第二套後期補完。":""}</p>
      <div class="ma-grid">${arts.map(a=>maArtCardHtml(a,slot)).join("")}</div>
    </div>`;
  };
  openModal(modalHead("武學選擇",
    "主/副武器各綁武器＋武學 · 目前流派「"+st.name+"」"+(st.active?"（聯動生效）":"（混搭，無聯動）")+
    " · 銀兩 "+G.gold)+
    `<p style="font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0 0 6px">
    <b>武學招式＝基礎招式</b>，無寶石完整可玩；<b>寶石招式通用插入</b>：任何基礎招式取消窗可插入核心秘技（5），
    寶石招命中後可接輕擊/派生/易武，相容只看武器類型＋標籤，不綁個別武學。
    <b>質變三路徑</b>：心法等級條件式、三才寶石即時式、共鳴配裝式，取高不疊段數（上限三道，溢出轉增傷穿透）。
    未解鎖武學可<b>試用（本局）</b>，或以偷師/石碑/Boss/商店秘笈永久解鎖。</p>`+
    slotSec(0)+slotSec(1)+
    `<div class="shop-row"><button class="small-btn" id="maToWeapons">回兵器庫</button>
     <button class="small-btn" id="maToBuild">三層構築</button>
     <button class="small-btn" id="maToMoves">招式路線圖</button></div>`);
  maBindCardButtons(()=>openMartialArts(focusSlot));
  const tw=$("#maToWeapons");if(tw)tw.onclick=openWeapons;
  const tb=$("#maToBuild");if(tb)tb.onclick=openBuild;
  const tm=$("#maToMoves");if(tm)tm.onclick=openMoveList;
}
function maPanelSummaryHtml(){
  const st=styleInfo();
  const slotLine=slot=>{
    const inst=maSlotInst(slot),art=maArtForSlot(slot);
    const res=slot===(G.activeSlot===1?1:0)?maResInfo(art):null;
    return `<div class="ma-slot-line">${weaponIconHtml(inst.wid)}
      <span><b>${slot===0?"主":"副"} · ${inst.name}</b> — 武學「<b>${art.name}</b>」
      （${PATHS[art.path].name} · ${art.role}）${G.maTrial[slot]?" · 試用中":""}
      <br><small>資源「${art.resource.name}」：${art.resource.cycle}${res?"<br>目前："+res.text:""}</small></span>
      <button class="small-btn red" data-ma-open="${slot}">變更武學</button></div>`;
  };
  return `<div class="build-sec ma-summary-sec"><h4>武學（一種武器、多種武學）</h4>
    ${slotLine(0)}${slotLine(1)}
    <p style="font-size:13px;line-height:1.75;color:var(--ink2);margin:6px 0 0">
    流派「<b style="color:var(--red-d)">${st.name}</b>」：${st.bonus}。
    換武學不換武器，招式整組改變；未解鎖可試用（本局）或購秘笈/偷師解鎖。</p></div>`;
}
function maBindOpenButtons(){
  document.querySelectorAll("[data-ma-open]").forEach(b=>b.onclick=()=>{
    openMartialArts(+b.dataset.maOpen);});
}
const _maPrevOpenWeapons=openWeapons;
openWeapons=function(){
  _maPrevOpenWeapons();
  if(!G)return;
  const box=$("#modalBox");
  if(box&&!box.querySelector(".ma-summary-sec")){
    const head=box.querySelector(".modal-head");
    const div=document.createElement("div");
    div.innerHTML=maPanelSummaryHtml();
    if(head&&head.nextSibling)box.insertBefore(div.firstChild,head.nextSibling);
    else box.appendChild(div.firstChild);
    maBindOpenButtons();
  }
  const row=document.querySelector(".shop-row");
  if(row&&!row.querySelector("#buyMartialBtn")){
    const locked=MA_ARTS.filter(a=>!maIsUnlocked(a.id));
    const btn=document.createElement("button");
    btn.className="small-btn";btn.id="buyMartialBtn";
    btn.disabled=!locked.length||G.gold<240;
    btn.textContent=locked.length?"購武學秘笈（240 兩，隨機未解鎖）":"武學已全解鎖";
    btn.onclick=()=>{
      const pool=MA_ARTS.filter(a=>!maIsUnlocked(a.id));
      if(!pool.length||G.gold<240)return;
      G.gold-=240;maUnlock(choice(pool).id,"購得武學秘笈");
      updateHud();openWeapons();};
    row.appendChild(btn);
  }
};
const _maPrevOpenBuild=openBuild;
openBuild=function(){
  _maPrevOpenBuild();
  if(!G)return;
  const box=$("#modalBox");
  if(box&&!box.querySelector(".ma-summary-sec")){
    const div=document.createElement("div");
    div.innerHTML=maPanelSummaryHtml();
    box.appendChild(div.firstChild);
    maBindOpenButtons();
  }
};
const _maPrevOpenMoveList=openMoveList;
openMoveList=function(){
  _maPrevOpenMoveList();
  if(!G)return;
  const art=maCurArt(),other=maOtherArt(),box=$("#modalBox");
  if(!box||box.querySelector(".ma-route-sec"))return;
  const sec=document.createElement("div");
  sec.className="build-sec ma-route-sec";
  const cmdCards=a=>a.moves.commands.map(c=>`<div class="cmd-card">
    <span class="keys">${c.input}</span><br><b>${a.name} · ${c.name}</b></div>`).join("");
  sec.innerHTML=`<h4>當前武學「${art.name}」連技路線（${PATHS[art.path].name} · ${art.role}）</h4>
    <p style="font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0 0 6px">
    資源「${art.resource.name}」：${art.resource.cycle}<br>
    輕擊 ${art.moves.light.map(m=>m.name).join(" → ")} · 重擊 ${art.moves.heavy.name} ·
    蓄力 ${art.moves.charged.name} · E ${art.moves.martial.name} · ←+K ${art.moves.special.name} ·
    F ${(art.moves.derivative[0]||{}).name||"派生"} · 感知 ${art.moves.perception.name} ·
    易武 ${art.moves.swap.name}</p>
    ${art.routes&&art.routes.length?`<div class="ma-routes">${
      art.routes.map(r=>`<div>${r}</div>`).join("")}</div>`:""}
    <div class="cmd-table">${cmdCards(art)}</div>
    ${other?`<h4>副武學「${other.name}」搓招表（易武 R 後使用）</h4>
      <div class="cmd-table">${cmdCards(other)}</div>`:""}
    <p style="font-size:13.5px;line-height:1.85;color:var(--ink2)">
    <b>寶石招式通用插入</b>：任何基礎招式取消窗開啟時可取消進核心秘技（5 鍵，冷卻看寶石欄），
    寶石招命中後自帶取消窗接回輕擊/派生/易武；相容只看武器類型＋標籤，同一顆寶石在不同武學都能插入。
    ${maDualPair()?"<b>雙派生</b>：派生鏈待觸發時同鍵再按施展本武學延續招，G 或雙派生鈕施展另一套雙槍延續招。":""}</p>
    <div class="shop-row"><button class="small-btn red" data-ma-open="${G.activeSlot===1?1:0}">變更武學</button></div>`;
  const head=box.querySelector(".modal-head");
  if(head&&head.nextSibling)box.insertBefore(sec,head.nextSibling);
  else box.appendChild(sec);
  maBindOpenButtons();
};
const _maPrevOpenCodex=openCodex;
openCodex=function(highlight){
  _maPrevOpenCodex(highlight);
  document.querySelectorAll(".codex-card").forEach((card,i)=>{
    const w=WEAPONS[i];if(!w||card.querySelector(".ma-codex"))return;
    const arts=maArtsForWeapon(w.id);
    const div=document.createElement("div");
    div.className="spec-line ma-codex";
    if(arts.length===1&&arts[0].base){
      div.innerHTML="<b>武學</b> "+arts[0].name+"（第二套武學後期補完）";
    }else{
      div.innerHTML="<b>武學（"+arts.length+" 套）</b> "+arts.map(a=>
        a.name+"（"+PATHS[a.path].name+"·"+a.resource.name+
        (maIsUnlocked(a.id)?"·已解鎖":"·未解鎖："+a.unlock.hint)+"）").join("、")+
        (G?'<br><button class="small-btn" data-ma-codex="'+w.id+'">武學選擇</button>':"");
    }
    card.appendChild(div);
  });
  document.querySelectorAll("[data-ma-codex]").forEach(b=>b.onclick=()=>{
    if(!G){toast("進入江湖後可在兵器庫/構築面板變更武學。");return;}
    const wid=b.dataset.maCodex;
    const slot=maSlotInst(0)&&maSlotInst(0).wid===wid?0:
      maSlotInst(1)&&maSlotInst(1).wid===wid?1:0;
    openMartialArts(slot);});
};
const _maPrevOpenHelp=openHelp;
openHelp=function(){
  _maPrevOpenHelp();
  const cols=document.querySelector(".help-cols");
  if(cols&&!cols.querySelector(".ma-help")){
    const div=document.createElement("div");
    div.className="ma-help";
    div.innerHTML="<b>武學系統（一種武器、多種武學）</b><br>"+
      "主/副武器各綁一套武學，兵器庫/構築面板「變更武學」選用（戰鬥外更換，戰鬥中只能 R 易武）。"+
      "一期：劍有無名劍式（蓄力劍氣/護盾）與九衡劍式（流血血爆）；槍有無名槍式（定身回耐力）、驚神槍式（連擊三階）、"+
      "風雷槍式（嘲諷戰意易傷）、懸鋒槍式（輕槍派生三連刺）與取月槍式（重槍立架反擊），雙槍共用槍勢進鋒銳、雙派生同時感應（F/G 任選）。"+
      "專屬武學共 24 套：劍/槍/刀/扇/傘/繩鏢/手甲/雙刀（風牆彈道增傷/水人/脫手傘維持射擊/幻影換位/鼠鼠/失魂引爆/鷹隼天志/醉臥/業火/酩酊/嗟夫護盾/破陣鐵衣/斬雪滑鏟），傘另有基礎傘武學（近身招式組），其餘武器為基礎武學。春色傘式輕重擊近身傘擊、遠程核心為升空射擊/飛花彈道/脫手傘；執筆扇式風牆彈道增傷餵春色射擊，春色定身餵執筆感知追擊（牽絲·玉流派）。按鍵文法：鍵位功能由武學定義（輕擊可蓄力、重擊可狀態），招式列標功能與狀態。"+"武學招式是基礎招式，無寶石完整可玩；寶石秘技可插入任一武學連段取消窗，命中後接回輕擊/派生/易武。"+
      "三段劍氣質變三路徑：無名心訣等級（護盾/退身條件式）、三才寶石（即時三道）、鋒銳共鳴（配裝式），取高不疊段數、溢出轉增傷穿透。"+
      "未解鎖武學可試用（本局），或以偷師/石碑/Boss/商店秘笈永久解鎖。按 T 開武學選擇。";
    cols.appendChild(div);
  }
};
const _maPrevOpenGems=openGems;
openGems=function(){
  _maPrevOpenGems();
  const box=$("#modalBox");
  if(box&&G&&!box.querySelector(".ma-gem-note")){
    const art=maCurArt();
    const div=document.createElement("div");
    div.className="trait-banner ma-gem-note";
    div.innerHTML="當前武學「<b>"+art.name+"</b>」：寶石招式<b>通用插入</b>連段——任何基礎招式取消窗可插入秘技（5），"+
      "命中後接回輕擊/派生/易武；相容只看武器類型＋標籤，不綁個別武學。"+
      (art.id==="wumingJian"?"三才劍氣訣鑲在劍上時「無家劍氣」即時三道；無名心訣 Lv."+maXinfaLv(art)+
        " 重（護盾/退身條件式）；鋒銳共鳴（雷意共鳴＋鋒銳流派）常駐三道——三路徑取高不疊段數。":"");
    const head=box.querySelector(".modal-head");
    if(head&&head.nextSibling)box.insertBefore(div,head.nextSibling);
    else box.appendChild(div);
  }
};
/* HUD：當前武學名 / 專屬資源 / 流派聯動 */
const _maPrevUpdateHud=updateHud;
updateHud=function(){
  _maPrevUpdateHud();
  if(!G)return;
  maEnsure();
  const art=maCurArt(),other=maOtherArt(),st=styleInfo(),def=curWeapon().def;
  const line=$("#martialLine");
  if(line){
    const trial=G.maTrial[G.activeSlot===1?1:0]===art.id;
    const html="<b>武學「"+art.name+"」</b> "+PATHS[art.path].name+" · "+art.role+
      (trial?" · 試用中":"")+"<br><small>副「"+(other?other.name:"—")+"」 · 流派「"+st.name+"」"+
      (st.active?"聯動生效":"混搭無聯動")+"</small>";
    if(line.innerHTML!==html)line.innerHTML=html;
  }
  const res=maResInfo(art);
  const fill=$("#maFill"),txt=$("#maTxt");
  if(fill){fill.style.width=clamp(res.frac*100,0,100)+"%";
    fill.style.background=art.id==="jiuhengJian"?"linear-gradient(90deg,#8c2a20,#e0654a)":
      art.id==="fengleiQiang"?"linear-gradient(90deg,#8a5f1f,#d9a441)":
      "linear-gradient(90deg,#2e5e52,#7fd8b8)";}
  if(txt&&txt.textContent!==res.text)txt.textContent=res.text;
  const flowFill=$("#flowFill"),flowTxt=$("#flowTxt");
  if(flowFill)flowFill.style.width=(G.flowFull>0?100:(G.flow[art.path]||0))+"%";
  if(flowTxt)flowTxt.textContent=G.flowFull>0?
    PATHS[art.path].res+"滿溢 "+G.flowFull.toFixed(1)+"s":
    PATHS[art.path].res+" "+Math.floor(G.flow[art.path]||0)+" / 100";
  const mn=$("#martialNm");if(mn)mn.textContent=art.moves.martial.name;
  const sn=$("#swapNm");if(sn)sn.textContent="易武·"+(other?other.name:"");
  const ln=$("#lightNm");
  if(ln){const step=G.player.comboT>0?(G.player.comboStep+1)%art.moves.light.length:0;
    ln.textContent=art.moves.light[step].name;}
  const hn=$("#heavyNm");if(hn)hn.textContent=art.moves.heavy.name;
};
const _maPrevUpdateSkillBar=updateSkillBar;
updateSkillBar=function(){
  _maPrevUpdateSkillBar();
  if(!G)return;
  const art=maCurArt();
  const dn=$("#deriveNm");
  if(dn){
    const exhaustedNear=G.enemies.some(e=>e.hp>0&&e.exhausted>0&&dist(G.player,e)<170);
    if(!exhaustedNear)
      dn.textContent=G.perceptWindow>0?art.moves.perception.name:deriveName(curWeapon().def);
  }
  const mb=$("#martialBtn");
  if(mb)mb.title="武學技 E「"+art.moves.martial.name+"」"+(art.moves.martial.desc||"");
};
/* 雙派生按鈕（手機可操作） */
let _maDualBtn=null;
function maUpdateDualBtn(){
  if(!G)return;
  if(!_maDualBtn){
    _maDualBtn=document.createElement("button");
    _maDualBtn.id="dualDeriveBtn";_maDualBtn.className="hud";
    _maDualBtn.setAttribute("aria-label","雙派生：切換至另一套雙槍武學派生（G）");
    _maDualBtn.addEventListener("pointerdown",e=>{e.preventDefault();maDualDeriveExec();});
    const screen=$("#gameScreen");
    if(screen)screen.appendChild(_maDualBtn);
  }
  const show=maDualPair()&&!!G.maDerive&&!G.dead&&!modalOpen;
  _maDualBtn.style.display=show?"block":"none";
  if(show){
    const other=maOtherArt();
    const label="雙派生·"+other.name+"（G）";
    if(_maDualBtn.textContent!==label)_maDualBtn.textContent=label;
  }
}
addEventListener("keydown",e=>{
  if(e.repeat||!G||!document.body.classList.contains("playing")||modalOpen)return;
  if(e.code==="KeyG")maDualDeriveExec();
  else if(e.code==="KeyT")openMartialArts(G.activeSlot===1?1:0);
});
/* 開局：武學狀態、心法、起始寶石 */
const _maPrevStartGame=startGame;
startGame=function(sectIdx){
  _maPrevStartGame(sectIdx);
  if(!G)return;
  G.maSel={0:{},1:{}};G.maTrial={0:null,1:null};
  G.maRes={endurance:100,jingshen:0,fenglei:0,qiangshi:0};
  G.maBuff={shieldT:0,shieldAmt:0,perceptCd:0,nextTriple:0,firstCharge:true,returnT:0,
    hasteT:0,drT:0,cuiguT:0,tier:0,tierT:0,tierCount:0,tierWindow:0,fengruiT:0,
    stanceT:0,stanceCrit:false,bloodBurstT:0};
  G.maDerive=null;G.maCtx=null;
  if(!G.xinfaOwned.includes("wumingXinfa"))G.xinfaOwned.push("wumingXinfa");
  if(!G.xinfaEq.includes("wumingXinfa")&&G.xinfaEq.length<4)
    G.xinfaEq.push("wumingXinfa");
  G.gemBag.push(makeGem("xinfa","wumingXinfa","square"),
    makeGem("support","sancai","triangle"));
  buildSkillBar();buildGemBar();refreshGemState();updateHud();
  const mainArt=maArtForSlot(0),subArt=maArtForSlot(1);
  setTimeout(()=>{if(G&&!G.dead)toast(
    "武學已備：主「<b>"+mainArt.name+"</b>」副「<b>"+subArt.name+"</b>」。"+
    "一種武器多種武學——兵器庫/構築面板「變更武學」（或按 T）選用、試用未解鎖武學；換武學招式整組改變。");},3400);
  setTimeout(()=>{if(G&&!G.dead)toast(
    "核心秘技（5）可插入任一武學連段取消窗，命中後接輕擊/派生/易武；"+
    "劍的「無家劍氣」三段質變有心法/三才/共鳴三條路徑，武學面板有說明。");},11800);
};
/* 驗證掛鉤 */
window.WUXIA_MARTIAL={arts:MA_ARTS,byId:MA_BY_ID,cur:maCurArt,other:maOtherArt,
  forSlot:maArtForSlot,select:maSelectArt,unlock:maUnlock,
  unlocked:()=>[...MA_UNLOCKED],open:openMartialArts,triple:maTripleInfo,
  xinfaLv:maXinfaLv,dualDerive:maDualDeriveExec,dualPair:maDualPair,
  resource:()=>maResInfo(maCurArt()),
  state:()=>G?{sel:G.maSel,trial:G.maTrial,res:G.maRes,buff:G.maBuff,
    derive:G.maDerive,cur:maCurArt().id,other:maOtherArt().id}:null};
