/* ================= 寶石 / 裝備 / 構築 UI 精簡（Less is more 第二層） =================
   預設只顯示圖示、名稱、等級與核心效果（一至兩行）；
   詳細說明（標籤/限制/逐招預覽/經驗/詞條全表/長段落）懸停或點「詳」展開；
   次要區塊（說明類段落、商店、篩選進階項、逐招提示清單）預設摺疊。
   只做 DOM 後處理：不改鑲嵌/裝備/購買等既有 handler 與資料。 */
(function(){
"use strict";
var style=document.createElement("style");
style.textContent=
"#modalBox .modal-head .sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:62vw}"+
"#modalBox .build-sec>h4{font-size:17.5px;position:relative;padding-right:64px}"+
"#modalBox .build-sec.ui-foldable>h4::after{position:absolute;right:2px;top:1px}"+
"#modalBox .build-sec.ui-foldable>h4:not(:first-of-type)::after{content:none}"+
"#modalBox div.chip small.ui2-clamp,#modalBox .chip.locked small.ui2-clamp{-webkit-line-clamp:1}"+
"#modalBox .ui2-open div.chip small.ui2-clamp,#modalBox .ui2-wrap:hover div.chip small.ui2-clamp{-webkit-line-clamp:unset}"+
"#modalBox .build-sec>h4 small{display:block;font-size:11.5px;font-weight:400;color:var(--ink2);"+
"white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:0}"+
/* 詳細預設隱藏，點「詳」或桌面懸停展開 */
"#modalBox .ui2-detail{display:none!important}"+
"#modalBox .ui2-open .ui2-detail{display:block!important}"+
"#modalBox .ui2-clamp{display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}"+
"#modalBox .ui2-clamp3{display:-webkit-box!important;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}"+
"#modalBox .ui2-open .ui2-clamp,#modalBox .ui2-open .ui2-clamp3{display:block!important;-webkit-line-clamp:unset}"+
"@media (hover:hover) and (pointer:fine){"+
"#modalBox .ui2-wrap:hover .ui2-detail{display:block!important}"+
"#modalBox .ui2-wrap:hover .ui2-clamp{display:block!important;-webkit-line-clamp:unset}"+
"#modalBox .socket:hover .ui2-detail,#modalBox .socket.sel .ui2-detail{display:block!important}"+
"}"+
"#modalBox .ui2-hidden{display:none!important}"+
/* 卡片外框與「詳」鈕（主按鈕行為不變，詳情另開） */
"#modalBox .ui2-wrap{position:relative;display:flex}"+
"#modalBox .ui2-wrap-gem{flex:1 1 230px;max-width:320px}"+
"#modalBox .ui2-wrap-chip{flex:1 1 190px;max-width:300px}"+
"#modalBox .ui2-wrap>.gem-chip,#modalBox .ui2-wrap>.chip{flex:1;width:100%;max-width:none;padding-right:50px}"+
"#modalBox .ui2-more{position:absolute;top:6px;right:6px;z-index:2;min-height:28px;min-width:40px;"+
"font-size:12px;font-weight:700;line-height:1;border:1px solid rgba(32,36,31,.4);border-radius:999px;"+
"background:rgba(250,244,226,.92);color:var(--ink2);cursor:pointer;padding:4px 9px}"+
"#modalBox .ui2-more:hover{color:var(--ink);border-color:rgba(32,36,31,.7)}"+
"#modalBox .inv-row .ui2-more,#modalBox .st-slot .ui2-more,#modalBox .st-card .ui2-more,"+
"#modalBox .sel-socket-panel .ui2-more{position:static;flex:none;align-self:flex-start}"+
"@media (max-width:640px){#modalBox .ui2-wrap-gem{flex:1 1 100%;max-width:100%}"+
"#modalBox .ui2-wrap-chip{flex:1 1 44%;max-width:none}"+
"#modalBox .modal-head h3{font-size:22px}"+
"#modalBox .modal-head .sub{max-width:46vw}"+
"#modalBox .ui-fold-all{font-size:11px;padding:3px 8px;margin-right:4px}"+
"#modalBox .socket{width:82px}#modalBox .socket b{font-size:12px}}"+
/* 摺疊鈕（說明段落 / 商店 / 篩選 / 清單） */
"#modalBox .ui2-fold-btn{display:inline-block;margin:4px 0 8px;font-size:12.5px;font-weight:700;"+
"border:1px solid rgba(32,36,31,.4);background:rgba(250,244,226,.85);border-radius:999px;"+
"padding:4px 14px;color:var(--ink2);cursor:pointer}"+
"#modalBox .ui2-fold-btn:hover{color:var(--ink)}"+
/* 插槽：只留標籤/圖示/名稱/等級，說明懸停或選中才顯示 */
"#modalBox .socket{width:98px;min-height:0;padding:6px 4px}"+
"#modalBox .socket b{display:block;font-size:13px;line-height:1.3}"+
"#modalBox .socket small{font-size:10.5px;line-height:1.35}"+
"#modalBox .socket .hb-slot-label{display:block;font-size:10.5px;color:var(--ink2);"+
"white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
"#modalBox .sel-socket-panel{padding:8px 12px}"+
"#modalBox .trait-banner{cursor:pointer}"+
/* 裝備列 / 防具卡 / 套裝卡：核心一行，詳情點開 */
"#modalBox .inv-row{padding:8px 10px;margin-bottom:6px}"+
"#modalBox .inv-row .info{min-width:150px}"+
"#modalBox .inv-row .ui2-core{font-size:12.5px;color:var(--ink2);line-height:1.55}"+
"#modalBox .inv-row .ui2-inv-detail{font-size:12.5px;color:var(--ink2);line-height:1.65;margin-top:2px}"+
"#modalBox .st-slot{flex:1 1 175px;padding:7px 9px}"+
"#modalBox .st-card{position:relative}"+
"#modalBox .st-card h5 small{display:block;font-size:11px;font-weight:400;color:var(--ink2);"+
"white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
"#modalBox .gem-filter{padding:7px 10px;margin:6px 0}"+
"#modalBox .gem-chip>small span,#modalBox div.chip>b{filter:brightness(.7) saturate(1.25)}"+
"#modalBox .ui2-filter-more{display:inline-flex;flex-wrap:wrap;gap:8px;align-items:center}";
document.head.appendChild(style);

function qsa(root,sel){
  return Array.prototype.slice.call(root.querySelectorAll(sel));
}
function moreBtn(owner){
  var b=document.createElement("button");
  b.type="button";b.className="ui2-more";b.textContent="詳 ▾";
  b.setAttribute("aria-expanded","false");
  b.setAttribute("aria-label","展開詳細說明");
  b.title="詳細說明";
  b.addEventListener("click",function(e){
    e.stopPropagation();e.preventDefault();
    var open=owner.classList.toggle("ui2-open");
    b.textContent=open?"收 ▴":"詳 ▾";
    b.setAttribute("aria-expanded",open?"true":"false");
  });
  return b;
}
function wrapCard(card,kind){
  if(card.dataset.ui2||!card.parentNode)return;
  card.dataset.ui2=kind;
  var wrap=document.createElement("div");
  wrap.className="ui2-wrap ui2-wrap-"+kind;
  card.parentNode.insertBefore(wrap,card);
  wrap.appendChild(card);
  wrap.appendChild(moreBtn(wrap));
}
function foldToggle(label,target,beforeEl){
  var b=document.createElement("button");
  b.type="button";b.className="ui2-fold-btn";
  b.textContent=label+" ▸";
  b.setAttribute("aria-expanded","false");
  target.classList.add("ui2-hidden");
  beforeEl.parentNode.insertBefore(b,beforeEl);
  b.addEventListener("click",function(){
    var hidden=target.classList.toggle("ui2-hidden");
    b.textContent=label+(hidden?" ▸":" ▴");
    b.setAttribute("aria-expanded",hidden?"false":"true");
  });
  return b;
}

function processGemCards(box){
  qsa(box,".gem-chip:not([data-ui2])").forEach(function(card){
    qsa(card,":scope > small").forEach(function(s,i){
      if(i===1)s.classList.add("ui2-clamp");       /* 核心效果 */
      else if(i>=2)s.classList.add("ui2-detail");  /* 標籤/限制/形狀/經驗 */
    });
    qsa(card,".preview,.cf-card-note,.gr-card-note,.gr-res-note")
      .forEach(function(el){el.classList.add("ui2-detail");});
    wrapCard(card,"gem");
  });
  qsa(box,".chip:not([data-ui2])").forEach(function(card){
    qsa(card,":scope > small").forEach(function(s){
      s.classList.add("ui2-clamp");
    });
    wrapCard(card,"chip");
  });
  qsa(box,".socket:not([data-ui2])").forEach(function(sock){
    sock.dataset.ui2="socket";
    var hasGem=!!sock.querySelector(":scope > b");
    qsa(sock,":scope > small").forEach(function(s,i){
      if(!hasGem||i>=1)s.classList.add("ui2-detail");
    });
  });
  qsa(box,".trait-banner:not([data-ui2])").forEach(function(el){
    el.dataset.ui2="trait";
    el.classList.add("ui2-clamp");
    el.title="點按展開/收合傳奇特性說明";
    el.addEventListener("click",function(){
      el.classList.toggle("ui2-open");
      el.classList.toggle("ui2-clamp");
    });
  });
  var panel=box.querySelector(".sel-socket-panel:not([data-ui2])");
  if(panel){
    panel.dataset.ui2="sel";
    var note=panel.querySelector(".row > span");
    if(note){
      note.classList.add("ui2-detail");
      panel.querySelector(".row").appendChild(moreBtn(panel));
    }
  }
  /* 篩選進階項（勁路/排序/搜尋/計數）摺疊，只留可鑲切換與類別 */
  var filter=box.querySelector(".gem-filter:not([data-ui2])");
  if(filter){
    filter.dataset.ui2="filter";
    var more=document.createElement("span");
    more.className="ui2-filter-more";
    qsa(filter,"label,#gemSearch,#gemFilterCount").forEach(function(el){
      more.appendChild(el);
    });
    if(more.children.length){
      filter.appendChild(more);
      var b=document.createElement("button");
      b.type="button";b.className="ui2-fold-btn";b.style.margin="0";
      b.textContent="篩選 ▸";b.setAttribute("aria-expanded","false");
      more.classList.add("ui2-hidden");
      filter.appendChild(b);
      b.addEventListener("click",function(){
        var hidden=more.classList.toggle("ui2-hidden");
        b.textContent=hidden?"篩選 ▸":"篩選 ▴";
        b.setAttribute("aria-expanded",hidden?"false":"true");
      });
    }
  }
  /* 資源層逐招提示清單摺疊（文法槽本身保持可操作） */
  var grid=box.querySelector(".gr-gem-sec .gr-grid:not([data-ui2])");
  if(grid){
    grid.dataset.ui2="grgrid";
    var h=grid.previousElementSibling;
    var wrap=document.createElement("div");
    grid.parentNode.insertBefore(wrap,grid);
    if(h&&h.tagName==="H4")wrap.appendChild(h);
    wrap.appendChild(grid);
    foldToggle("資源層寶石 · 逐招提示",wrap,wrap);
  }
}

function processGear(box){
  qsa(box,".inv-row:not([data-ui2])").forEach(function(row){
    row.dataset.ui2="inv";
    var info=row.querySelector(".info");
    var detailDiv=info?info.querySelector(":scope > div"):null;
    var hasDetail=false;
    if(detailDiv){
      var parts=detailDiv.innerHTML.split(/<br\s*\/?>/i);
      var rest=parts.slice(1).join("<br>").trim();
      detailDiv.innerHTML='<span class="ui2-core">'+parts[0]+"</span>"+
        (rest?'<span class="ui2-detail ui2-inv-detail">'+rest+"</span>":"");
      hasDetail=!!rest;
    }
    /* 詞條行移入詳情，名稱列只留套裝歸屬與主/副標記 */
    var affixes=qsa(row,".cf-affix,.nx-affix");
    if(affixes.length&&detailDiv){
      var det=detailDiv.querySelector(".ui2-inv-detail");
      if(!det){
        det=document.createElement("span");
        det.className="ui2-detail ui2-inv-detail";
        detailDiv.appendChild(det);
      }
      affixes.forEach(function(a){
        if(det.innerHTML)det.appendChild(document.createElement("br"));
        det.appendChild(a);
      });
      hasDetail=true;
    }
    if(hasDetail)row.appendChild(moreBtn(row));
  });
  qsa(box,".st-slot:not([data-ui2])").forEach(function(slot){
    slot.dataset.ui2="stslot";
    var smalls=qsa(slot,":scope > small");
    smalls.forEach(function(s,i){
      if(i===0)s.classList.add("ui2-clamp");
      else s.classList.add("ui2-detail");
    });
    if(smalls.length>1)slot.appendChild(moreBtn(slot));
  });
  qsa(box,".st-card:not([data-ui2])").forEach(function(card){
    card.dataset.ui2="stcard";
    var hasDetail=false;
    qsa(card,".st-tier").forEach(function(t){
      if(t.classList.contains("active")||t.classList.contains("next"))
        t.classList.add("ui2-clamp3");
      else{t.classList.add("ui2-detail");hasDetail=true;}
    });
    if(hasDetail||card.querySelector(".ui2-clamp3"))
      card.appendChild(moreBtn(card));
  });
}

function processSections(box,panelKind){
  qsa(box,".build-sec:not([data-ui2-sec])").forEach(function(sec){
    sec.dataset.ui2Sec="1";
    var h=sec.querySelector(":scope > h4");
    var title=h?h.textContent.trim():"";
    var core=false;
    if(panelKind==="build"){
      core=sec.classList.contains("hb-build-sec")||
        sec.classList.contains("ma-summary-sec")||
        /^(壹|貳|參|輔助)/.test(title);
    }else if(panelKind==="gem"){
      core=sec.classList.contains("hb-art-card")||
        sec.classList.contains("gr-gem-sec")||
        /^(共鳴|腰帶|寶石袋)/.test(title);
    }else if(panelKind==="weapons"){
      core=sec.classList.contains("st-sec");
    }
    sec.dataset.uiSecondary=core?"0":"1";
    sec.classList.toggle("ui-folded",!core);
  });
}

function processLongText(box,panelKind){
  qsa(box,"p:not([data-ui2])").forEach(function(p){
    p.dataset.ui2="p";
    if((p.textContent||"").trim().length<=140)return;
    if(p.closest&&p.closest(".ui2-wrap"))return;
    var bold=p.querySelector("b");
    var boldText=bold?bold.textContent.trim():"";
    var label=boldText&&!/[「」]/.test(boldText)?boldText.slice(0,14):"說明";
    if(!label)label="說明";
    foldToggle(label,p,p);
  });
  if(panelKind==="weapons"){
    qsa(box,".shop-row:not([data-ui2])").forEach(function(row){
      row.dataset.ui2="shop";
      if(!row.querySelector("button,select"))return;
      foldToggle("商店 / 購買",row,row);
    });
  }
}

var ui2Busy=false;
function ui2Process(){
  if(ui2Busy)return;
  var box=document.querySelector("#modalBox");
  if(!box)return;
  var head=box.querySelector(".modal-head h3");
  var title=head?head.textContent:"";
  var kind=/武學插槽/.test(title)?"gem":
    /兵器庫/.test(title)?"weapons":
    /三層構築/.test(title)?"build":null;
  if(!kind)return;
  ui2Busy=true;
  try{
    var sub=box.querySelector(".modal-head .sub");
    if(sub&&sub.title!==sub.textContent)sub.title=sub.textContent;
    qsa(box,".build-sec>h4 small").forEach(function(s){
      if(s.title!==s.textContent)s.title=s.textContent.trim();
    });
    processSections(box,kind);
    processGemCards(box);
    processGear(box);
    processLongText(box,kind);
  }finally{
    setTimeout(function(){ui2Busy=false;},0);
  }
}
var modalBox2=document.querySelector("#modalBox");
if(modalBox2&&window.MutationObserver){
  var ui2Timer=null;
  new MutationObserver(function(){
    clearTimeout(ui2Timer);
    ui2Timer=setTimeout(ui2Process,60);
  }).observe(modalBox2,{childList:true,subtree:true});
  ui2Process();
}
window.WUXIA_UI2={
  process:ui2Process,
  state:function(){
    var box=document.querySelector("#modalBox");
    if(!box)return null;
    var head=box.querySelector(".modal-head h3");
    return{
      panel:head?head.textContent:"",
      gemCards:box.querySelectorAll(".ui2-wrap-gem").length,
      chips:box.querySelectorAll(".ui2-wrap-chip").length,
      sockets:box.querySelectorAll(".socket[data-ui2]").length,
      invRows:box.querySelectorAll(".inv-row[data-ui2]").length,
      gearSlots:box.querySelectorAll(".st-slot[data-ui2]").length,
      detailToggles:box.querySelectorAll(".ui2-more").length,
      foldToggles:box.querySelectorAll(".ui2-fold-btn").length,
      sections:box.querySelectorAll(".build-sec").length,
      foldedSections:box.querySelectorAll(".build-sec.ui-folded").length,
      hiddenDetails:box.querySelectorAll(".ui2-detail").length
    };
  }
};
})();
