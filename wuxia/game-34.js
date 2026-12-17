
/* ================= 太吾式動作庫（表現層） =================
   借太吾繪卷「每式對應一個人物動作」：每種武器有自己的式集合，
   每式 = 關鍵姿勢（原語起勢/發力/收勢＋步型）+ 弧線類型/方向序
        + 部位標籤（上/中/下段）+ 節奏（蓄—爆—停）。
   輕擊連段每段對應一式（段位循環式表），骨架大開大合剪影，
   出招顯示式名；招式面板可逐式播放檢視。
   純動作表現層：判定/傷害/冷卻/資源/取消窗全部不動，
   只換輕擊的骨架動畫與式名顯示（dy 深度掃掠隨式弧線，
   與既有範圍原語同語意）。太極拳式自有套路，不套手甲式表。 */
(function(){
"use strict";
/* [式名, 部位, 弧線, 方向序, 原語, 風味/姿勢微調(可選)] */
var SHI={
 jian:[["刺","中","突刺","前","thrust"],["撩","下","上挑","下→上","upper"],
   ["抹","中","橫掃","左→右","hSlash"],["挑","上","上挑","下→上","upper",{amp:1.12,ua:10,fa:8}],
   ["點","上","點刺","前上","thrustHigh"],["崩","中","崩彈","前","snapPose",{spd:1.15}]],
 dao:[["劈","上","縱劈","上→下","chop"],["掃","中","橫掃","左→右","hSlash"],
   ["撩","下","上挑","下→上","upper"],["扎","中","突刺","前","thrust"],
   ["斬","下","縱劈","上→下","chopLow"],["掛","中","回帶","右→左","backSlash"]],
 qiang:[["扎","中","突刺","前","thrust"],["攔","中","橫撥","左→右","hSlash",{ua:-8}],
   ["拿","中","回撥","右→左","backSlash"],["圈","中","迴旋","圓","spinSlash"],
   ["挑","上","上挑","下→上","upper"],["崩","下","崩彈","前下","thrustLow",{spd:1.1}]],
 ji:[["啄","上","縱劈","上→下","chop"],["鉤","中","回帶","右→左","backSlash"],
   ["扎","中","突刺","前","thrust"],["掃","中","橫掃","左→右","hSlash"],
   ["挑","上","上挑","下→上","upper"],["剁","下","縱劈","上→下","chopLow"]],
 fu:[["劈","上","縱劈","上→下","chop"],["掃","中","橫掃","左→右","hSlash"],
   ["剁","下","縱劈","上→下","chopLow"],["撩","下","上挑","下→上","upper"],
   ["掄","中","迴旋","圓","spinSlash"]],
 yue:[["斬","上","縱劈","上→下","chop"],["掃","中","橫掃","左→右","hSlash"],
   ["勾","中","回帶","右→左","backSlash"],["劈","下","縱劈","上→下","chopLow",{amp:1.1}],
   ["撩","下","上挑","下→上","upper"]],
 gou:[["鉤","中","回帶","右→左","backSlash"],["掛","中","橫掃","左→右","hSlash",{fa:14}],
   ["扎","中","突刺","前","thrust"],["撩","下","上挑","下→上","upper"],
   ["帶","中","回帶","後","retreatSlash"]],
 cha:[["扎","中","突刺","前","thrust"],["挑","上","上挑","下→上","upper"],
   ["掃","中","橫掃","左→右","hSlash"],["架","上","架擋","前上","shieldPose",{spd:1.2}],
   ["崩","下","縱劈","上→下","chopLow"]],
 tang:[["掃","中","橫掃","左→右","hSlash"],["扎","中","突刺","前","thrust"],
   ["劈","上","縱劈","上→下","chop"],["挑","上","上挑","下→上","upper"],
   ["掄","中","迴旋","圓","spinSlash"]],
 gun:[["掃","中","橫掃","左→右","hSlash"],["劈","上","縱劈","上→下","chop"],
   ["撩","下","上挑","下→上","upper"],["戳","中","突刺","前","thrust"],
   ["掄","中","迴旋","圓","spinSlash"],["點","下","點刺","前下","thrustLow"]],
 shuo:[["扎","中","突刺","前","thrust"],["掃","中","橫掃","左→右","hSlash"],
   ["劈","上","縱劈","上→下","chop"],["挑","上","上挑","下→上","upper"],
   ["崩","下","突刺","前下","dashThrust",{amp:.92}]],
 bang:[["劈","上","縱劈","上→下","chop"],["掃","下","橫掃","左→右","sweepLow"],
   ["撩","下","上挑","下→上","upper"],["戳","中","突刺","前","thrust"],
   ["點","上","點刺","前上","thrustHigh",{spd:1.12}]],
 bian:[["掃","中","甩弧","左→右","whipArc"],["纏","中","纏繞","圓","whipWrap"],
   ["撩","下","甩弧","下→上","whipLow",{ua:16}],["抽","上","甩弧","右→左","whipArc",{amp:1.12,spd:1.1}],
   ["掛","下","橫掃","左→右","whipLow"]],
 jian2:[["砸","上","縱劈","上→下","chopLow"],["掃","中","橫掃","左→右","hSlash"],
   ["劈","上","縱劈","上→下","chop",{amp:1.08}],["撩","下","上挑","下→上","upper"],
   ["戳","中","突刺","前","thrust"]],
 chui:[["砸","上","縱劈","上→下","chopLow"],["掃","中","橫掃","左→右","hSlash"],
   ["掄","中","迴旋","圓","spinSlash"],["撩","下","上挑","下→上","upper",{amp:.94}],
   ["擂","下","縱劈","上→下","leapSmash"]],
 zhua:[["抓","中","擒拿","前","eagleClaw"],["拿","中","擒拿","右→左","eagleClaw",{amp:1.1,ua:-10}],
   ["扣","上","點刺","前上","snapPose"],["撕","中","回帶","右→左","backSlash"],
   ["鎖","下","纏繞","圓","gatherPose",{spd:1.15}]],
 guai:[["點","中","點刺","前","thrust"],["掃","中","橫掃","左→右","dualF"],
   ["撩","下","上挑","下→上","dualB"],["架","上","架擋","前上","shieldPose",{spd:1.2}],
   ["戳","中","交叉","前","crossDual"]],
 liuxing:[["掄","中","迴旋","圓","spinSlash"],["掃","中","甩弧","左→右","whipArc"],
   ["纏","中","纏繞","圓","whipWrap"],["拋","上","拋擲","前上","throwPose"],
   ["掛","下","橫掃","左→右","whipLow"]],
 shan:[["揮","中","橫揮","左→右","fanWave"],["挑","上","上挑","下→上","fanFlickUp"],
   ["掃","下","橫掃","左→右","fanSweepLow"],["開","上","開扇","圓","fanOpen"],
   ["點","中","點刺","前","pointPose",{spd:1.15}]],
 san:[["刺","中","突刺","前","thrust"],["掃","中","橫掃","左→右","umbSlash"],
   ["撐","上","撐開","圓","umbOpen"],["旋","中","迴旋","圓","spinSlash",{amp:.94}],
   ["挑","上","上挑","下→上","upper"]],
 shengbiao:[["甩","中","甩弧","左→右","whipArc"],["纏","中","纏繞","圓","whipWrap"],
   ["掃","下","橫掃","左→右","whipLow"],["拋","上","拋擲","前上","throwPose"],
   ["拉","中","回帶","後","whipWrap",{amp:.92,spd:1.12}]],
 shoujia:[["沖","中","直拳","前","fist1"],["擺","中","橫掃","左→右","fist2"],
   ["蹬","上","蹬腿","前上","fist3"],["勾","下","上挑","下→上","fist4"],
   ["肘","中","肘擊","左→右","fist5"],["貫","中","直拳","前","fist6"]],
 shuangdao:[["左斬","中","橫掃","左→右","dualF"],["右斬","中","橫掃","右→左","dualB"],
   ["交叉","中","交叉","左→右","crossDual"],["旋斬","中","迴旋","圓","spinSlash",{amp:.96}],
   ["撩斬","下","上挑","下→上","dualF",{ua:18,fa:10}]]
};
/* 節奏（蓄/爆/停 佔動畫時長比，餘為收招）：突刺蓄短爆急、縱劈蓄長停重 */
var SHI_RHYTHM={"突刺":[.26,.14,.20],"點刺":[.24,.12,.16],"橫掃":[.32,.16,.20],
 "縱劈":[.40,.16,.24],"上挑":[.30,.16,.22],"迴旋":[.24,.30,.18],
 "回帶":[.28,.16,.18],"橫撥":[.26,.16,.16],"回撥":[.26,.16,.16],
 "崩彈":[.22,.12,.14],"甩弧":[.34,.18,.18],"纏繞":[.30,.26,.18],
 "擒拿":[.26,.16,.22],"架擋":[.20,.14,.26],"拋擲":[.34,.16,.18],
 "開扇":[.30,.20,.24],"撐開":[.28,.20,.24],"橫揮":[.30,.16,.20],
 "直拳":[.24,.14,.20],"蹬腿":[.32,.16,.24],"肘擊":[.28,.14,.20],
 "交叉":[.30,.16,.22]};
function shiId(wid,i){return "shi_"+wid+"_"+i;}
function shiOf(wid){return SHI[wid]||null;}
function shiAt(wid,step){
  var list=SHI[wid];if(!list||!list.length)return null;
  var i=((step||0)%list.length+list.length)%list.length,s=list[i];
  return{wid:wid,idx:i,name:s[0],part:s[1],arc:s[2],dir:s[3],prim:s[4],
    rhythm:(SHI_RHYTHM[s[2]]||[.3,.16,.2]).slice(),animId:shiId(wid,i)};
}
/* 生成每式骨架動畫：原語關鍵姿勢＋武器風味，依節奏重排關鍵幀時間 */
Object.keys(SHI).forEach(function(wid){
  var base=(window.SKEL._baseDef&&window.SKEL._baseDef[wid])||{};
  SHI[wid].forEach(function(s,i){
    var tw=s[5]||{};
    var flavor=Object.assign({},base.f||{});
    if(tw.amp)flavor.amp=(flavor.amp||1)*tw.amp;
    if(tw.lean)flavor.lean=(flavor.lean||0)+tw.lean;
    if(tw.sink)flavor.sink=(flavor.sink||0)+tw.sink;
    if(tw.spd)flavor.spd=(flavor.spd||1)*tw.spd;
    if(tw.sway)flavor.sway=tw.sway;
    var a=window.SKEL._genAnim(s[4],flavor,window.SKEL._slotScale.light);
    var r=SHI_RHYTHM[s[2]]||[.3,.16,.2];
    var hitT=r[0],holdT=Math.min(.9,r[0]+r[1]+r[2]);
    a.keys=a.keys.map(function(k){
      var t=k[0],nt;
      if(t<=.38)nt=t/.38*hitT;
      else if(t<=.64)nt=hitT+(t-.38)/.26*(holdT-hitT);
      else nt=holdT+(t-.64)/.36*(1-holdT);
      var q=Object.assign({},k[1]);
      var w=Math.sin(Math.PI*Math.min(1,Math.max(0,t)));
      if(tw.ua)q.uaF=(q.uaF||0)+tw.ua*w;
      if(tw.fa)q.faF=(q.faF||0)+tw.fa*w;
      if(tw.torso)q.torso=(q.torso||0)+tw.torso*w;
      if(tw.rootY)q.rootY=(q.rootY||0)+tw.rootY*w;
      return[Math.round(nt*1000)/1000,q];
    });
    a.hitstop=.03;a.shi={wid:wid,idx:i,name:s[0],part:s[1],arc:s[2],dir:s[3],
      rhythm:r.slice()};
    window.SKEL._anim[shiId(wid,i)]=a;
    window.SKEL._genAnims.push(shiId(wid,i));
    window.SKEL._attackAnims.add(shiId(wid,i));
    window.SKEL._dnfAttack.add(shiId(wid,i));
  });
});
/* 輕擊段位 → 式動作（玩家武學與敵人基礎文法同源；太極自有套路除外） */
window.SKEL._shiLightHook=function(artId,step){
  if(!artId||artId==="taijiQuan")return null;
  var wid=artId.indexOf("base_")===0?artId.slice(5):
    ((typeof MA_BY_ID!=="undefined"&&MA_BY_ID[artId])?
      MA_BY_ID[artId].weaponType:null);
  var shi=wid&&shiAt(wid,step||0);
  return shi?shi.animId:null;
};
/* 出招顯示式名（偵測輕擊真的執行：冷卻/揮擊計時被刷新） */
var _shiPrevLight=lightAttack;
lightAttack=function(){
  var before=null;
  if(typeof G!=="undefined"&&G&&G.player)
    before={cd:G.player.atkCd||0,swing:G.player.swingT||0};
  var r=_shiPrevLight();
  try{
    if(before&&G&&G.player&&!G.player.dead){
      var p=G.player;
      var executed=(p.atkCd||0)>before.cd+.005||(p.swingT||0)>before.swing+.05;
      var art=(typeof maCurArt==="function")?maCurArt():null;
      if(executed&&(!art||art.id!=="taijiQuan")){
        var wid=curWeapon().def.id,shi=shiAt(wid,p.comboStep||0);
        if(shi){
          G._shiLast={wid:wid,idx:shi.idx,name:shi.name,part:shi.part,
            arc:shi.arc,step:p.comboStep||0,at:G.time};
          floater(p.x,p.y-82,shi.name+"式 · "+shi.part+"段","#f0d9a0",13);
        }
      }
    }
  }catch(e){/* 式名顯示失敗不影響戰鬥 */}
  return r;
};
/* ---------- 動作檢視：逐式播放 ---------- */
var _shiPlayToken=0;
function shiPlay(wid,idx,dur){
  var shi=shiAt(wid,idx||0);
  if(!shi||typeof G==="undefined"||!G||!window.KG)return null;
  _shiPlayToken++;
  window.KG.poseAnim=shi.animId;window.KG.poseStart=G.time;
  window.KG.poseUntil=G.time+(dur||1.15);window.KG.poseFrom=0;window.KG.poseTo=1;
  var wname=(typeof WBY!=="undefined"&&WBY[wid])?WBY[wid].name:wid;
  floater(G.player.x,G.player.y-88,
    "式檢視 · "+wname+"·"+shi.name+"式（"+shi.part+"段 · "+shi.arc+" · "+shi.dir+"）",
    "#e8cf96",15);
  G._shiLast={wid:wid,idx:shi.idx,name:shi.name,part:shi.part,arc:shi.arc,
    preview:true,at:G.time};
  return shi.animId;
}
function shiPlayAll(wid,durEach){
  var list=SHI[wid];if(!list||typeof G==="undefined"||!G)return 0;
  var token=++_shiPlayToken,each=durEach||1.05,i=0;
  var stepFn=function(){
    if(token!==_shiPlayToken||i>=list.length)return;
    if(typeof modalOpen!=="undefined"&&modalOpen)return;
    if(!G||G.dead)return;
    var cur=i++;
    _shiPlayToken=token; /* shiPlay 會遞增，先還原序號 */
    shiPlay(wid,cur,each);_shiPlayToken=token;
    setTimeout(stepFn,each*1000);
  };
  stepFn();return list.length;
}
if(window.SKEL)window.SKEL.previewShi=function(wid,idx,dur){
  return idx==null?shiPlayAll(wid,dur):shiPlay(wid,idx,dur);};
/* ---------- 招式面板：式表＋逐式播放 ---------- */
function shiSectionHtml(def){
  var list=SHI[def.id];if(!list)return"";
  var btns=list.map(function(s,i){
    return '<button class="small-btn shi-play-btn" data-shi-wid="'+def.id+
      '" data-shi-idx="'+i+'" aria-label="播放'+def.name+s[0]+'式動作">'+
      s[0]+'式<small style="opacity:.75"> '+s[1]+'段·'+s[2]+'</small></button>';
  }).join(" ");
  return '<div class="build-sec shi-sec"><h4>式動作 · '+def.name+
    '（每式一個人物動作，輕擊連段依序出式）</h4>'+
    '<p style="font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0 0 8px">'+
    list.map(function(s){return "<b>"+s[0]+"式</b>（"+s[1]+"段·"+s[2]+"·"+s[3]+"）";}).join(" → ")+
    '。點按逐式播放骨架動作，或連播整套式表；式只決定動作剪影與式名，判定/傷害/冷卻不變。</p>'+
    '<div class="shop-row" style="flex-wrap:wrap;gap:6px">'+btns+
    ' <button class="small-btn red shi-playall-btn" data-shi-wid="'+def.id+
    '" aria-label="連播'+def.name+'全部式動作">連播全部式</button></div></div>';
}
function shiBindPanel(box){
  if(!box)return;
  box.querySelectorAll(".shi-play-btn").forEach(function(b){
    b.onclick=function(){
      var wid=b.dataset.shiWid,idx=+b.dataset.shiIdx;
      closeModal();if(G)G.paused=false;
      shiPlay(wid,idx,1.2);
    };
  });
  box.querySelectorAll(".shi-playall-btn").forEach(function(b){
    b.onclick=function(){
      var wid=b.dataset.shiWid;
      closeModal();if(G)G.paused=false;
      shiPlayAll(wid,1.05);
    };
  });
}
var _shiPrevOpenMoveList=openMoveList;
openMoveList=function(){
  _shiPrevOpenMoveList();
  try{
    var box=document.querySelector("#modalBox");
    if(!box||box.querySelector(".shi-sec")||typeof G==="undefined"||!G)return;
    var def=curWeapon().def;
    var other=(typeof otherInst==="function"&&otherInst())?WBY[otherInst().wid]:null;
    var wrap=document.createElement("div");
    wrap.innerHTML=shiSectionHtml(def)+(other&&other.id!==def.id?shiSectionHtml(other):"");
    box.insertBefore(wrap,box.children[1]||null); /* 式表置頂，逐式播放不用捲到底 */
    shiBindPanel(box);
  }catch(e){/* 面板附加失敗不影響原面板 */}
};
/* ---------- 兵器圖鑑：每把武器式表 ---------- */
var _shiPrevOpenCodex=openCodex;
openCodex=function(h){
  _shiPrevOpenCodex(h);
  try{
    document.querySelectorAll(".codex-card").forEach(function(card,i){
      var w=WEAPONS[i];if(!w||!SHI[w.id]||card.querySelector(".shi-line"))return;
      var div=document.createElement("div");
      div.className="spec-line shi-line";
      div.innerHTML="<b>式</b> "+SHI[w.id].map(function(s){
        return s[0]+"式（"+s[1]+"段）";}).join(" → ");
      card.appendChild(div);
    });
  }catch(e){/* 圖鑑附加失敗不影響原圖鑑 */}
};
/* ---------- 說明 ---------- */
var _shiPrevOpenHelp=openHelp;
openHelp=function(){
  _shiPrevOpenHelp();
  try{
    var cols=document.querySelector(".help-cols");
    if(cols&&!cols.querySelector(".shi-help")){
      var div=document.createElement("div");
      div.className="shi-help";
      div.innerHTML="<b>式動作（太吾式）</b><br>每種武器有自己的式集合"+
        "（劍：刺/撩/抹/挑/點/崩，槍：扎/攔/拿/圈/挑/崩，棍：掃/劈/撩/戳/掄/點…"+
        "十八般加扇/傘/繩鏢/手甲/雙刀各有式），每式對應一個人物動作："+
        "關鍵姿勢＋弧線＋部位（上/中/下段）＋蓄—爆—停節奏。"+
        "輕擊連段每段依序出式並顯示式名；側欄「招」面板可逐式播放檢視。"+
        "式只決定動作剪影，判定/傷害/冷卻/資源不變（太極拳式自有套路除外）。";
      cols.appendChild(div);
    }
  }catch(e){/* 說明附加失敗不影響原說明 */}
};
/* ---------- 驗證掛鉤 ---------- */
window.WUXIA_SHI={
  table:function(){var o={};Object.keys(SHI).forEach(function(wid){
    o[wid]=SHI[wid].map(function(s,i){var shi=shiAt(wid,i);
      var a=window.SKEL._anim[shi.animId];
      return{name:s[0],part:s[1],arc:s[2],dir:s[3],prim:s[4],
        animId:shi.animId,dur:a?+a.dur.toFixed(3):null,
        keys:a?a.keys.length:0,dyPeak:a?a.dyPeak||0:0,
        rhythm:shi.rhythm};});});return o;},
  weapons:function(){return Object.keys(SHI);},
  of:function(wid){return SHI[wid]?SHI[wid].map(function(s,i){return shiAt(wid,i);}):null;},
  at:shiAt,
  play:shiPlay,playAll:shiPlayAll,
  last:function(){return(typeof G!=="undefined"&&G)?G._shiLast||null:null;},
  animFor:function(artId,step){var h=window.SKEL._shiLightHook(artId,step||0);return h; }
};
})();
