/* ================= UI 精簡（Less is more） =================
   核心常駐：血條/內力/武學資源/架勢細條、招式列（圖示/招名/冷卻/狀態）、
   奇術與寶石秘技冷卻、藥、暫停。次要資訊收合/懸停/按需：
   左上看板預設精簡（懸停展開次要行，點/H 展開完整）、右上只留地名與陣次
   （懸停看銀兩斬敵）、右側面板按鈕收進「選單」（桌面懸停展開）、
   招式列功能標籤/消耗/徽章懸停才顯示、桌面藏重複的動作鍵與衝刺鈕、
   面板次要段落預設收合（點標題展開）、選門派長說明收進按鈕。 */
(function(){
"use strict";
const style=document.createElement("style");
style.textContent=
/* 左上看板：輕量、無厚框；懸停展開次要資訊 */
"body.playing #playerHud{background:rgba(24,28,24,.62);border-color:rgba(239,228,203,.22);backdrop-filter:blur(3px)}"+
"body.playing.gr-slim #playerHud{width:min(236px,54vw)}"+
"body.playing #grSetMini{display:none!important}"+
"body.playing.gr-slim #nxLine{display:none}"+
"body.playing.gr-slim #martialLine small{display:none}"+
"body.playing .bar .txt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 6px}"+
"body.playing #musicBtn{opacity:.6;transform:scale(.86);transform-origin:top right}"+
"body.playing #musicNm{display:none}"+
"body.playing.gr-slim #playerHud .bar{height:10px}"+
"body.playing.gr-slim #playerHud .bar:has(#hpFill){height:13px}"+
"body.playing.gr-slim #sprintBar{height:5px}"+
"body.playing.gr-slim #sprintBar .txt{display:none}"+
"body.playing.gr-slim #sprintBar.exhausted .txt{display:grid}"+
"@media (hover:hover) and (pointer:fine){"+
"body.playing.gr-slim #playerHud:hover{width:min(330px,60vw)}"+
"body.playing.gr-slim #playerHud:hover #hudSect,"+
"body.playing.gr-slim #playerHud:hover #weaponLine,"+
"body.playing.gr-slim #playerHud:hover #styleLine,"+
"body.playing.gr-slim #playerHud:hover #setLine,"+
"body.playing.gr-slim #playerHud:hover #nxLine,"+
"body.playing.gr-slim #playerHud:hover #cfLine{display:block}"+
"body.playing.gr-slim #playerHud:hover #martialLine small{display:inline}"+
"body.playing.gr-slim #playerHud:hover #martialLine{white-space:normal;max-height:none}"+
"body.playing.gr-slim #playerHud:hover .bar:has(#flowFill),"+
"body.playing.gr-slim #playerHud:hover .bar:has(#jingqiFill),"+
"body.playing.gr-slim #playerHud:hover #xpBar{display:block}"+
"body.playing.gr-slim #playerHud:hover #sprintBar{height:9px}"+
"body.playing.gr-slim #playerHud:hover #sprintBar .txt{display:grid}"+
"}"+
/* 右上區域牌：只留地名/陣次，懸停看銀兩斬敵 */
"body.playing #areaHud{background:rgba(24,28,24,.45);border-color:rgba(239,228,203,.18);pointer-events:auto}"+
"body.playing.gr-slim #areaName{font-size:18px}"+
"@media (hover:hover) and (pointer:fine){body.playing.gr-slim #areaHud:hover #resLine{display:block}}"+
/* 右側面板按鈕收進選單（暫停常駐；桌面懸停展開） */
"body.playing #sideBtns .side-btn{display:none;opacity:.94}"+
"body.playing #sideBtns #pauseBtn,body.playing #sideBtns #uiMenuBtn{display:block}"+
"body.playing.ui-menu-open #sideBtns .side-btn{display:block}"+
"@media (hover:hover) and (pointer:fine){body.playing #sideBtns:hover .side-btn{display:block}}"+
"#uiMenuBtn{border-color:rgba(232,207,150,.75)}"+
/* 招式列：圖示/招名/冷卻/狀態常駐，標籤消耗徽章懸停顯示 */
"body.playing #skillBar .bar-label{display:none}"+
"body.playing #skillBar .slot-tag,body.playing #skillBar .cost,"+
"body.playing #skillBar .cf-badge{opacity:0;transition:opacity .15s}"+
"body.playing #skillBar:hover .slot-tag,body.playing #skillBar:hover .cost,"+
"body.playing #skillBar:hover .cf-badge{opacity:1}"+
"body.playing #skillBar .skill-btn.slot .res{display:none}"+
"body.playing #skillBar .skill-btn.slot[data-slot=ult] .res{display:block}"+
"body.playing #gemBar::before,body.playing #qishuBar::before{display:none}"+
"body.playing .gem-btn,body.playing .qishu-btn{width:50px;height:50px;opacity:.95}"+
"body.playing .qishu-btn .cost{opacity:0;transition:opacity .15s}"+
"body.playing #qishuBar:hover .qishu-btn .cost{opacity:1}"+
/* 桌面：動作鍵與招式列/鍵盤重複，藏起；衝刺鈕藏起；藥只留圖示 */
"@media (hover:hover) and (pointer:fine) and (min-width:821px){"+
"body.playing #actionBar{display:none}"+
"body.playing #sprintBtn{display:none!important}"+
"body.playing #potionBtn{width:50px;height:50px;opacity:.94}"+
"body.playing #potionBtn .nm{display:none}"+
"body.playing .skill-btn.slot{width:58px;height:62px}"+
"}"+
/* 連擊/提示：次要數字藏起，toast 更輕 */
"body.playing #comboDmg{display:none}"+
"body.playing #comboNum{font-size:42px}"+
"body.playing .toast{font-size:12.5px;padding:6px 10px;opacity:.96}"+
"body.playing #inputHud .box{background:rgba(24,28,24,.62)}"+
/* 手機：招式列縮成冷卻條（圖示/鍵/冷卻/狀態），動作鍵保留觸控 */
"@media (pointer:coarse),(max-width:820px){"+
"body.playing.gr-slim #playerHud{width:min(196px,50vw)}"+
"body.playing #skillBar{gap:2px}"+
"body.playing .skill-btn.slot{width:37px;height:50px}"+
"body.playing .skill-btn.slot .nm{display:none}"+
"body.playing .skill-btn.slot .ic{font-size:16px;margin-top:12px}"+
"body.playing .skill-btn.slot .kg-state{bottom:3px;font-size:7px}"+
"body.playing .gem-btn,body.playing .qishu-btn{width:46px;height:46px}"+
"body.playing #areaHud{max-width:36vw}"+
"body.playing.gr-slim #areaName{font-size:15px}"+
"}"+
/* 面板：窄一點、段落可收合、選項說明懸停/選中才展開 */
".modal{max-width:900px;padding:16px clamp(12px,3vw,24px) 20px}"+
".modal-head h3{font-size:26px}"+
".build-sec{margin:10px 0}"+
".build-sec h4{font-size:19px;margin-bottom:6px}"+
".build-sec.ui-foldable>h4{cursor:pointer;user-select:none}"+
".build-sec.ui-foldable>h4::after{content:' ▾';font-size:13px;color:var(--ink2)}"+
".build-sec.ui-folded>h4::after{content:' ▸ 展開'}"+
".build-sec.ui-folded>*:not(h4){display:none!important}"+
".ui-fold-all{margin-left:auto;margin-right:8px;font-size:12px;font-weight:700;"+
"border:1px solid rgba(32,36,31,.45);background:rgba(250,244,226,.85);"+
"border-radius:20px;padding:3px 12px;color:var(--ink);cursor:pointer;white-space:nowrap}"+
".help-cols>div.ui-help-folded{display:-webkit-box;-webkit-line-clamp:1;"+
"-webkit-box-orient:vertical;overflow:hidden;cursor:pointer;opacity:.75}"+
".help-cols>div.ui-help-foldable{cursor:pointer}"+
"@media (hover:hover) and (pointer:fine){"+
".chip small{display:none}"+
".chip:hover small,.chip:focus-visible small,.chip.on small{display:block}"+
"}"+
/* 選門派長說明收合 */
".ui-note-btn{display:block;margin:20px auto 0;font-size:13px;font-weight:700;"+
"border:1px solid rgba(32,36,31,.45);background:rgba(250,244,226,.85);"+
"border-radius:20px;padding:6px 18px;color:var(--ink);cursor:pointer}"+
".controls-note.ui-note-folded{display:none}";
document.head.appendChild(style);

/* 右側選單收合 */
const sideBtns=document.querySelector("#sideBtns");
let menuBtn=null;
if(sideBtns&&!document.querySelector("#uiMenuBtn")){
  menuBtn=document.createElement("button");
  menuBtn.className="side-btn";menuBtn.id="uiMenuBtn";
  menuBtn.setAttribute("aria-label","選單：構築/寶石/兵器庫/經脈/圖鑑/招式/外觀/音效");
  menuBtn.title="選單（桌面懸停展開）";
  menuBtn.innerHTML='<span class="ic">選</span>選單<span class="badge" id="uiMenuBadge">0</span>';
  sideBtns.insertBefore(menuBtn,sideBtns.firstChild);
  menuBtn.addEventListener("click",function(){
    document.body.classList.toggle("ui-menu-open");
  });
  sideBtns.addEventListener("click",function(e){
    const b=e.target.closest?e.target.closest(".side-btn"):null;
    if(b&&b.id!=="uiMenuBtn")document.body.classList.remove("ui-menu-open");
  });
}
function uiSyncMenuBadge(){
  const src=document.querySelector("#meridianBadge");
  const dst=document.querySelector("#uiMenuBadge");
  if(!src||!dst)return;
  const n=parseInt(src.textContent,10)||0;
  const show=n>0&&src.style.display!=="none";
  const txt=show?String(n):"0";
  if(dst.textContent!==txt)dst.textContent=txt;
  const disp=show?"grid":"none";
  if(dst.style.display!==disp)dst.style.display=disp;
}
if(typeof updateHud==="function"){
  const uiPrevUpdateHud=updateHud;
  updateHud=function(){uiPrevUpdateHud();uiSyncMenuBadge();};
}

/* Toast 最多同時兩條，減少常駐干擾 */
if(typeof toast==="function"){
  const uiPrevToast=toast;
  toast=function(html){
    uiPrevToast(html);
    const box=document.querySelector("#toasts");
    if(box)while(box.children.length>2)box.firstChild.remove();
  };
}

/* 面板次要段落收合（點標題展開；說明/教學/圖鑑類預設收合） */
const UI_SECONDARY=/教學|說明|圖鑑|分工|結論|鍵位語義表|審計|機會清單|摘要/;
function uiProcessModal(){
  const box=document.querySelector("#modalBox");
  if(!box)return;
  const head=box.querySelector(".modal-head");
  if(head&&!head.querySelector(".ui-fold-all")&&
     box.querySelector(".build-sec,.help-cols")){
    const btn=document.createElement("button");
    btn.className="ui-fold-all";btn.type="button";
    btn.textContent="展開全部";
    btn.title="展開/收合面板次要段落";
    btn.addEventListener("click",function(){
      const folded=box.querySelectorAll(
        ".build-sec.ui-folded,.help-cols>div.ui-help-folded");
      const expand=folded.length>0;
      box.querySelectorAll(".build-sec.ui-foldable").forEach(function(sec){
        sec.classList.toggle("ui-folded",!expand&&sec.dataset.uiSecondary==="1");
      });
      box.querySelectorAll(".help-cols>div.ui-help-foldable")
        .forEach(function(d,idx){
          d.classList.toggle("ui-help-folded",!expand&&idx>0);
        });
      btn.textContent=expand?"收合次要":"展開全部";
    });
    const close=head.querySelector(".close-btn");
    if(close)head.insertBefore(btn,close);else head.appendChild(btn);
  }
  box.querySelectorAll(".build-sec:not(.ui-foldable)").forEach(function(sec){
    const h=sec.querySelector(":scope > h4");
    if(!h)return;
    sec.classList.add("ui-foldable");
    h.title="點標題收合/展開此段";
    const secondary=sec.classList.contains("kg-grammar-sec")||
      sec.classList.contains("kg-intro")||
      sec.classList.contains("ma-summary-sec")||
      sec.classList.contains("echo-sec")||
      sec.classList.contains("sect-art-sec")||
      UI_SECONDARY.test(h.textContent||"");
    sec.dataset.uiSecondary=secondary?"1":"0";
    if(secondary)sec.classList.add("ui-folded");
    h.addEventListener("click",function(e){
      if(e.target.closest&&e.target.closest("button,a,input,select,textarea"))
        return;
      sec.classList.toggle("ui-folded");
    });
  });
  box.querySelectorAll(".help-cols > div:not(.ui-help-foldable)")
    .forEach(function(d,idx){
      d.classList.add("ui-help-foldable");
      d.title="點此收合/展開";
      if(idx>0)d.classList.add("ui-help-folded");
      d.addEventListener("click",function(e){
        if(e.target.closest&&e.target.closest("button,a,input,select"))
          return;
        d.classList.toggle("ui-help-folded");
      });
    });
}
const modalBox=document.querySelector("#modalBox");
if(modalBox&&window.MutationObserver){
  let uiModalTimer=null;
  new MutationObserver(function(){
    clearTimeout(uiModalTimer);
    uiModalTimer=setTimeout(uiProcessModal,30);
  }).observe(modalBox,{childList:true,subtree:true});
  uiProcessModal();
}

/* 選門派長說明收進按鈕 */
(function(){
  const note=document.querySelector(".controls-note");
  if(!note||document.querySelector(".ui-note-btn"))return;
  const btn=document.createElement("button");
  btn.className="ui-note-btn";btn.type="button";
  btn.textContent="操作與系統說明 ▸";
  note.parentNode.insertBefore(btn,note);
  note.classList.add("ui-note-folded");
  btn.addEventListener("click",function(){
    const folded=note.classList.toggle("ui-note-folded");
    btn.textContent=folded?"操作與系統說明 ▸":"收合說明 ▾";
  });
})();

window.WUXIA_UI={
  state:function(){
    const vis=function(sel){
      const el=document.querySelector(sel);
      return el?getComputedStyle(el).display!=="none":null;
    };
    return{slim:document.body.classList.contains("gr-slim"),
      menuOpen:document.body.classList.contains("ui-menu-open"),
      sideBtnsVisible:[].filter.call(
        document.querySelectorAll("#sideBtns .side-btn"),
        function(b){return getComputedStyle(b).display!=="none";})
        .map(function(b){return b.id;}),
      actionBarVisible:vis("#actionBar"),
      playerHudVisible:vis("#playerHud"),
      foldedSections:document.querySelectorAll(
        "#modalBox .build-sec.ui-folded").length,
      noteFolded:!!document.querySelector(".controls-note.ui-note-folded")};
  },
  toggleMenu:function(){
    document.body.classList.toggle("ui-menu-open");
    return window.WUXIA_UI.state();
  },
  processModal:uiProcessModal
};
})();
