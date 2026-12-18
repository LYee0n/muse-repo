
/* ================= 武學呼應層：燕雲對齊 × 差異化 × 同武學呼應（S→M→L） =================
   依 MARTIAL_FUNCTIONAL_OPPORTUNITIES.md 與 YANYUN_MARTIAL_ARCHIVE.md：
   S 名實修復：派生鏈條件閘門（未滿足開弱化版並明示條件）、死資源接通
     （草野流風/行雲恩字牌花費/鼠鼠跨武器協攻/鷹隼收歸垂象）、
     引魂氣竭只延長不縮短、執筆乘風不再殘留露水、刀勢/戰意共用池
     單一真相（花費不再被同步退費）、標籤統一（召喚/持續/治療/維持）。
   M 核心分化：通用延續招注入武學 ctx（命中餵本武學資源＋狀態分支），
     每套輕鏈/特殊鏈專屬形態（彈道/治療/拉拽/換位/召喚/引爆…），
     搓招逐武器型分化、同武器輕擊末段功能軸、dy 深度選道、
     傘系撐傘緩墜滯空窗、資源主動管理（業火/酩酊/鋒銳/天志/柔勁
     滿格儲存、派生窗再按引爆，不再自動花費取消決策）、驚神江流
     單 Boss 可達（雙軌計數＋階級刷新）。
   L 系統：感知逐套專屬變形（通用版保底）、命中開放輕擊/搓招取消、
     派生鏈跨易武轉副武學延續招、維持物跨易武保留（鐵衣餵斬雪幻影、
     春色/引魂脫手傘分槽並存）。
   招名與效果原創化，機制骨架對齊歸檔（派生五型/感知條件變形/資源八型）。 */
(function(){
"use strict";
function art(){return (typeof maCurArt==="function"&&G)?maCurArt():null;}
function otherArt(){return (typeof maOtherArt==="function"&&G)?maOtherArt():null;}
function P(){return G?G.player:null;}
function ST(){return (typeof ma2Ensure==="function"&&G)?ma2Ensure():null;}
function B2(){var s=ST();return s?s.buff:{};}
function MB(){return (typeof maEnsure==="function"&&G)?maEnsure():{};}
function held(){return (typeof comboHeldDirs==="function")?comboHeldDirs():new Set();}
function heldDy(){var h=held();return h.has("U")?-1:h.has("Dn")?1:0;}
function fwdHeld(){var p=P();if(!p)return false;
  return aimSign()>0?(input.keys.KeyD||input.keys.ArrowRight):
    (input.keys.KeyA||input.keys.ArrowLeft);}
function dirIntent(kind){
  var recent=(typeof comboRecentDirs==="function")?comboRecentDirs(.5):[];
  var toks=recent.map(function(d){return d.tok;});
  var fresh=recent.length&&G.time-recent[recent.length-1].t<=.30;
  var ff=toks.length>=2&&toks[toks.length-1]==="F"&&toks[toks.length-2]==="F"&&fresh;
  if(kind==="light")return ff||(fresh&&(toks[toks.length-1]==="U"||toks[toks.length-1]==="Dn"));
  if(kind==="martial")return fresh&&toks.length>=2&&
    toks[toks.length-2]==="Dn"&&toks[toks.length-1]==="U";
  if(kind==="heavy")return held().has("B")||held().has("Dn")||
    (fresh&&(toks[toks.length-1]==="B"||toks[toks.length-1]==="Dn"));
  return false;
}
function nearEnemy(maxD,filter){
  var p=P(),best=null,bd=1e9;
  G.enemies.forEach(function(e){if(e.hp<=0)return;
    if(filter&&!filter(e))return;
    var d=dist(p,e);if(d<bd&&d<=(maxD||460)){bd=d;best=e;}});
  return best;
}
function anyEnemy(filter){return G.enemies.some(function(e){return e.hp>0&&filter(e);});}

/* ---------- 統一資源餵養（命中餵本武學資源） ---------- */
var promptAt={};
function storedPrompt(key,txt,color){
  if(!G||G.time-(promptAt[key]||-9)<6)return;
  promptAt[key]=G.time;
  floater(P().x,P().y-92,txt,color||"#ffd76a",15);
}
function warPool(){return Math.max((window.KG&&KG.res.jiehuDao)||0,
  (G.maRes&&G.maRes.fenglei)||0);}
function setWar(v){v=clamp(v,0,100);
  if(window.KG)KG.res.jiehuDao=v;
  if(G.maRes)G.maRes.fenglei=v;return v;}
function daoPool(){return Math.max((window.KG&&KG.res.zhanxueDao)||0,
  (window.KG&&KG.res.pozhenDao)||0);}
function setDao(v){v=clamp(v,0,100);
  if(window.KG){KG.res.zhanxueDao=v;KG.res.pozhenDao=v;}return v;}
function gain(a,n){
  if(!G||!a||!n)return;
  var s=ST(),b=MB();
  switch(a.id){
    case "wumingJian":case "jiuhengJian":case "wumingQiang":
      G.maRes.endurance=clamp(G.maRes.endurance+n,0,100);return;
    case "jingshenQiang":
      if(b.tier>0)b.tierT=Math.min(16,b.tierT+n*.35);
      else b.tierCount=(b.tierCount||0)+1;
      return;
    case "fengleiQiang":case "jiehuDao":setWar(warPool()+n);return;
    case "xuanfengQiang":case "quyeQiang":
      if(typeof maGainQiangshi==="function")maGainQiangshi(n);return;
    case "pozhenDao":case "zhanxueDao":setDao(daoPool()+n);return;
    case "taijiQuan":
      if(!G.taiji)G.taiji={res:50,stanceT:0,stanceHit:false,borrows:0,casts:{}};
      G.taiji.res=clamp(G.taiji.res+n,0,100);return;
    default:
      var key=(typeof ma2ResKey==="function")?ma2ResKey(a):null;
      if(key&&typeof ma2Gain==="function")ma2Gain(key,n);
      else if(typeof flowGain==="function")flowGain(n);
  }
}
function resVal(a){
  if(!G||!a)return 0;var s=ST(),b=MB();
  switch(a.id){
    case "wumingJian":case "jiuhengJian":case "wumingQiang":return G.maRes.endurance;
    case "jingshenQiang":return b.tier*34;
    case "fengleiQiang":case "jiehuDao":return warPool();
    case "xuanfengQiang":case "quyeQiang":return G.maRes.qiangshi;
    case "pozhenDao":case "zhanxueDao":return daoPool();
    case "taijiQuan":return G.taiji?G.taiji.res:50;
    default:
      var key=(typeof ma2ResKey==="function")?ma2ResKey(a):null;
      return key&&s?(s.res[key]||0):0;
  }
}

/* ---------- 資源主動管理：滿格儲存、派生窗引爆 ---------- */
if(typeof ma2Gain==="function"){
  ma2Gain=function(key,n){
    if(!G||!key)return;var s=ST();if(!s)return;
    var max=(key==="enzipai")?3:(key==="tianzhi")?5:100;
    s.res[key]=clamp((s.res[key]||0)+n,0,max);
    if(key==="yehuo"&&s.res.yehuo>=100&&s.buff.yehuoFormT<=0)
      storedPrompt("yehuoFull","業火滿格儲存——點按 K 嗔焰點燃（不再自動開形態）","#ff8a70");
    if(key==="kuangyin"&&s.res.kuangyin>=60&&s.buff.mingdingT<=0)
      storedPrompt("mingdingStored","狂飲已足——派生鏈再按飲酒進酩酊（可延遲）","#e8cf96");
  };
}
if(typeof maGainQiangshi==="function"){
  maGainQiangshi=function(n){
    if(!G)return;MB();
    if(G.maBuff.fengruiT>0)return;
    G.maRes.qiangshi=clamp(G.maRes.qiangshi+n,0,100);
    if(G.maRes.qiangshi>=100)
      storedPrompt("fengruiStored","槍勢滿格儲存——派生鏈再按引爆鋒銳","#bfe3d8");
  };
}
function activateFengrui(a){
  if(!G||G.maRes.qiangshi<100||G.maBuff.fengruiT>0)return false;
  G.maRes.qiangshi=0;G.maBuff.fengruiT=8;
  banner("槍勢引爆 · 鋒銳","派生強化疊結算印記"+
    ((typeof maDualPair==="function"&&maDualPair())?" · 雙派生同時感應（同鍵本鏈 / G 副鏈）":""));
  calliFx("鋒銳","#bfe3d8",40);flashFx("#bfe3d8");
  groundRing(P().x,P().y,160,"#bfe3d8",.7,5);
  airRing(P().x,P().y,P().z+60,92,"#bfe3d8",.6);
  return true;
}
function activateMingding(a){
  var s=ST();if(!s||s.res.kuangyin<60||s.buff.mingdingT>0)return false;
  s.res.kuangyin-=60;
  var lv=a?maXinfaLv(a):0;
  s.buff.mingdingT=8+((a&&a.id==="duanshuiDao"&&lv>=10)?4:0);
  banner("酩酊","主動飲酒進酩酊：派生變形開啟（抽刀斷水／醉臥地趟）");
  calliFx("酩酊","#e8cf96",38);
  floater(P().x,P().y-72,"酩酊！耗狂飲 60","#e8cf96",17);
  return true;
}

/* ---------- 狀態 ops（呼應注入） ---------- */
function opsApply(e,ops,scale){
  if(!e||e.hp<=0||!ops)return;
  var k=scale||1,p=P();
  if(ops.bleed){var bn=Math.max(1,Math.round(ops.bleed*k));
    if(typeof maAddBleed==="function")maAddBleed(e,bn);
    else{e.bleedStacks=clamp((e.bleedStacks||0)+bn,0,5);e.bleed=Math.max(e.bleed,3);}}
  if(ops.shihun){e.shihun=Math.min(5,(e.shihun||0)+Math.max(1,Math.round(ops.shihun*k)));
    e.shihunT=6;
    if(e.shihun>=5){e.luopoT=Math.max(e.luopoT||0,5);
      floater(e.x,e.y-e.r-44,"失魂落魄！←+K 引爆","#c9a0e0",15);}}
  if(ops.root&&!e.boss)e.root=Math.max(e.root,ops.root*k*controlMult());
  if(ops.slow)e.slow=Math.max(e.slow||0,ops.slow*k);
  if(ops.stun&&!e.boss)e.stun=Math.max(e.stun,ops.stun*k*controlMult());
  if(ops.vuln)e.vuln=Math.max(e.vuln||0,ops.vuln*k);
  if(ops.armorBreak)e.armorBreak=Math.min(6,(e.armorBreak||0)+ops.armorBreak*k);
  if(ops.taunt)e.tauntT=Math.max(e.tauntT||0,ops.taunt*k);
  if(ops.zhigu)e.zhiguT=Math.max(e.zhiguT||0,ops.zhigu*k);
  if(ops.chousha){e.choushaT=Math.max(e.choushaT||0,6*k);
    floater(e.x,e.y-e.r-44,"仇殺令！","#ff8a70",14);}
  if(ops.burn)e.burn=Math.max(e.burn||0,ops.burn*k);
  if(ops.poison)e.poison=Math.max(e.poison||0,ops.poison*k);
  if(ops.launch&&!e.boss){e.vz=Math.max(e.vz,ops.launch*k);
    e.stun=Math.max(e.stun,.7*controlMult());}
  if(ops.pull&&!e.boss){e.vx+=signOf(p.x-e.x)*ops.pull*k;
    e.vy+=(p.y-e.y)*3.4*k;}
  if(ops.push&&!e.boss)e.vx+=signOf(e.x-p.x||aimSign())*ops.push*k;
  if(ops.posture&&typeof postureHit==="function")postureHit(e,ops.posture*k);
  if(ops.mark)e.mark=Math.max(e.mark||0,ops.mark*k);
}


/* ---------- 同武學呼應表：派生命中餵資源＋狀態分支 ---------- */
var ECHO={
 wumingJian:{name:"劍氣回耐",feed:6,ops:{slow:1.6},
   desc:"派生命中回耐力並緩速，餵蓄力劍氣與退亦有方；護盾期間派生額外回耐"},
 jiuhengJian:{name:"流血回疊",feed:5,ops:{bleed:1},
   desc:"派生命中必疊流血，血爆追斬鎖最高層、溢出傳染鄰敵"},
 wumingQiang:{name:"定身回耐",feed:7,ops:{root:.8},
   desc:"派生命中短定身回耐力，定身目標被派生挑飛"},
 jingshenQiang:{name:"階級續命",feed:6,ops:{armorBreak:1},
   desc:"派生命中刷新階級時間並降防，江流派生附流血"},
 fengleiQiang:{name:"嘲諷回戰意",feed:8,ops:{taunt:3,vuln:2},
   desc:"派生命中嘲諷＋易傷回戰意，餵下砸與嗟夫護盾感知"},
 xuanfengQiang:{name:"三連回槍勢",feed:9,ops:{mark:3},
   desc:"派生命中回槍勢上結算印記，滿格儲存、派生引爆鋒銳"},
 quyeQiang:{name:"橫掃回槍勢",feed:9,ops:{push:180},
   desc:"派生橫掃擊退回槍勢，立架成功派生必暴傾向"},
 zhibiShan:{name:"滯骨回乘風",feed:7,ops:{zhigu:3,slow:1.2},
   desc:"派生命中上滯骨回乘風，餵風牆與感知追擊五連"},
 yaodianShan:{name:"露水回湧",feed:8,ops:{slow:1.4},
   desc:"派生命中回露水，露水滿派生變感知大治療並耗露水"},
 caoyeShan:{name:"流風決策",feed:8,ops:{slow:1.6},
   desc:"輕擊/派生命中回流風（死資源接通），流風≥30 派生耗流風開二段風場"},
 sanJichu:{name:"繁花傘旋",feed:7,ops:{root:.7},
   desc:"派生命中短定身回繁花，撐傘緩墜作傘系基礎文法"},
 chunseSan:{name:"繁花定身",feed:7,ops:{root:.9},
   desc:"派生命中定身回繁花，餵脫手傘維持與升空射擊"},
 yinhunSan:{name:"增傷回露",feed:7,ops:{slow:1.4},
   desc:"增傷期間派生追加袖劍回露水，氣竭目標派生延長氣竭"},
 youchunSan:{name:"殘紅幻影",feed:8,ops:{pull:220},
   desc:"派生命中聚怪回殘紅，幻影傘在場派生雙點火力"},
 sangouDao:{name:"斷罪燃業",feed:8,ops:{burn:2.4},
   desc:"派生命中附燃燒回業火，斷罪狀態派生直達第三段"},
 duanshuiDao:{name:"酩酊狂飲",feed:8,ops:{slow:1.2},
   desc:"派生命中回狂飲，狂飲≥60 派生主動飲酒進酩酊變形"},
 youchenBiao:{name:"仇殺集火",feed:.34,ops:{chousha:1},
   desc:"派生命中上仇殺令，鼠鼠跨武器協攻集火仇殺目標回恩字牌"},
 xingyunBiao:{name:"失魂回魂",feed:.34,ops:{shihun:1},
   desc:"派生命中疊失魂，回魂連段段數依恩字牌並實際消耗"},
 suotianBiao:{name:"縛足回天志",feed:.5,ops:{root:.9},
   desc:"派生命中縛足回天志，天志花費改按住前方向手動決定"},
 chuixiangQuan:{name:"鷹隼回天志",feed:.5,ops:{mark:3},
   desc:"派生命中標記回天志，鷹隼只歸垂象、拳風接第五段"},
 xuanshenQuan:{name:"醉步狂飲",feed:7,ops:{slow:1.4},
   desc:"派生命中緩速回狂飲，末段醉墜掃腿、醉臥需酩酊或閃避成功"},
 jiehuDao:{name:"護盾回戰意",feed:8,ops:{push:200,slow:1.2},
   desc:"派生命中擊退回戰意，護盾狀態派生震盾強化、吸收返戰意"},
 pozhenDao:{name:"鐵衣幻影",feed:7,ops:{armorBreak:1},
   desc:"派生命中破甲回刀勢，鐵衣跨易武保留餵斬雪幻影追擊"},
 zhanxueDao:{name:"熱血回刀勢",feed:8,ops:{slow:1.2,mark:3},
   desc:"派生命中回刀勢上懼刃，熱血期間滑鏟派生改刺"},
 taijiQuan:{name:"化勁回柔",feed:7,ops:{slow:1.8,pull:160},
   desc:"派生命中牽引緩速回柔勁，柔勁花費改手動（前方向蓄勁/十字手三檔）"}
};
/* 輕擊末段功能軸（同武器差異化） */
var LIGHT_FINAL={
 wumingJian:{ops:{slow:1.4},feed:4},
 jiuhengJian:{ops:{bleed:1},feed:3},
 wumingQiang:{ops:{root:.7},feed:5},
 jingshenQiang:{ops:{armorBreak:1},feed:5},
 fengleiQiang:{ops:{taunt:2.4},feed:6},
 xuanfengQiang:{ops:{launch:380},feed:5},
 quyeQiang:{ops:{push:220},feed:5},
 zhibiShan:{ops:{zhigu:2.6},feed:5},
 yaodianShan:{ops:{slow:1.2},feed:6,heal:14},
 caoyeShan:{ops:{slow:1.4},feed:6,proj:1},
 sanJichu:{ops:{root:.6},feed:5},
 chunseSan:{ops:{root:.7},feed:5},
 yinhunSan:{ops:{slow:1.2},feed:5,heal:10},
 youchunSan:{ops:{pull:180},feed:6},
 sangouDao:{ops:{burn:2},feed:5},
 duanshuiDao:{ops:{slow:1.1},feed:5},
 youchenBiao:{ops:{chousha:1},feed:.2},
 xingyunBiao:{ops:{shihun:1,pull:200},feed:.2},
 suotianBiao:{ops:{root:.8},feed:.4},
 chuixiangQuan:{ops:{mark:3},feed:.4},
 xuanshenQuan:{ops:{slow:1.3},feed:5},
 jiehuDao:{ops:{push:180},feed:6},
 pozhenDao:{ops:{armorBreak:1},feed:5},
 zhanxueDao:{ops:{mark:3,slow:1},feed:6},
 taijiQuan:{ops:{slow:1.6,pull:140},feed:5}
};
/* 輕擊逐段功能軸：同武器三套輕鏈不再同名同形——每段命中附本武學
   狀態（繩鏢/傘/拳優先，其餘武學以末段功能軸＋派生形態分化） */
var LIGHT_SEG={
 youchenBiao:[{ops:{pull:160}},{ops:{slow:1}},{ops:{chousha:1}}],
 xingyunBiao:[{ops:{shihun:1}},{ops:{shihun:1,pull:140}},{ops:{shihun:1}}],
 suotianBiao:[{ops:{slow:1.2}},{ops:{pull:180}},{ops:{root:.7}}],
 sanJichu:[{ops:{}},{ops:{slow:.8}},{ops:{root:.6}}],
 chunseSan:[{ops:{root:.4}},{ops:{slow:1}},{ops:{root:.7}}],
 youchunSan:[{ops:{pull:120}},{ops:{slow:1}},{ops:{pull:200}}],
 yinhunSan:[{ops:{slow:.8}},{ops:{slow:1}},{ops:{slow:1.2}}],
 chuixiangQuan:[{ops:{}},{ops:{}},{ops:{mark:2}},{ops:{}},{ops:{mark:2}},{ops:{mark:3}}],
 xuanshenQuan:[{ops:{slow:.7}},{ops:{slow:.8}},{ops:{slow:.9}},
  {ops:{push:140}},{ops:{slow:1.1}},{ops:{slow:1.3}}],
 sangouDao:[{ops:{burn:1.2}},{ops:{burn:1.2}},{ops:{burn:1.6}},
  {ops:{burn:1.8}},{ops:{burn:2.2}}],
 duanshuiDao:[{ops:{slow:.8}},{ops:{slow:.9}},{ops:{slow:1}},{ops:{slow:1.1}}]
};
/* ---------- 派生鏈條件閘門（燕雲感知/狀態條件不再被通用窗侵蝕） ---------- */
function gateTest(id,slot){
  var s=ST(),b=B2(),mb=MB(),a=art();
  switch(id+"|"+slot){
    case "yaodianShan|martial":return s&&s.res.dew>=100;
    case "caoyeShan|martial":return b.liufengT>0||(s&&s.res.liufeng>=30);
    case "sangouDao|light":case "sangouDao|martial":
      return b.duanzui>0||b.yehuoFormT>0;
    case "yinhunSan|light":return b.dmgBuffT>0;
    case "duanshuiDao|light":case "duanshuiDao|heavy":
      return b.mingdingT>0||(s&&s.res.kuangyin>=60);
    case "xuanshenQuan|special":return b.drunkT>0||b.mingdingT>0||
      (s&&s.res.kuangyin>=60);
    case "jiehuDao|heavy":case "jiehuDao|martial":
      return mb.shieldT>0||(G.audit&&G.audit.jiehuUnlock);
    case "jingshenQiang|special":return mb.tier>=3;
    case "jiuhengJian|special":
      return anyEnemy(function(e){return (e.bleedStacks||0)>=5;});
    case "zhibiShan|martial":return b.chengfengT>0||b.windwallT>0;
    case "chunseSan|special":return b.umbrellaT>0&&b.umbrellaKind==="chunse";
    case "youchunSan|special":return !!(s&&s.phantom);
    case "youchenBiao|special":return b.ratT>0&&
      anyEnemy(function(e){return (e.choushaT||0)>0;});
    case "xingyunBiao|special":
      return anyEnemy(function(e){return (e.luopoT||0)>0;});
    case "suotianBiao|martial":
      return anyEnemy(function(e){return e.exhausted>0||
        (e.boss&&e.hp<e.maxHp*.5);});
    case "pozhenDao|special":return !!(window.KG&&KG.ironOn);
    case "zhanxueDao|martial":case "zhanxueDao|heavy":
      return (G.audit&&G.time<G.audit.reixueUntil)||daoPool()>=30;
    case "fengleiQiang|special":
      return anyEnemy(function(e){return e.tauntT>0;});
    case "wumingQiang|martial":
      return anyEnemy(function(e){return e.root>0;});
    default:return true;
  }
}
var GATE_LABEL={
 "yaodianShan|martial":"露水滿 100 感知大治療",
 "caoyeShan|martial":"流風狀態/流風≥30 二段風場",
 "sangouDao|light":"斷罪/業火形態", "sangouDao|martial":"斷罪/業火形態",
 "yinhunSan|light":"增傷狀態追加袖劍",
 "duanshuiDao|light":"酩酊（狂飲≥60 派生飲酒）",
 "duanshuiDao|heavy":"酩酊（狂飲≥60 派生飲酒）",
 "xuanshenQuan|special":"醉臥閃避成功/酩酊地趟",
 "jiehuDao|heavy":"護盾存在/三檔解鎖", "jiehuDao|martial":"護盾存在摧鼓反震",
 "jingshenQiang|special":"江流階級追加掃擊",
 "jiuhengJian|special":"5 層流血血爆追斬",
 "zhibiShan|martial":"乘風/風牆乘風追擊",
 "chunseSan|special":"脫手傘在場收傘",
 "youchunSan|special":"幻影傘在場換位",
 "youchenBiao|special":"鼠鼠在場＋仇殺令集火",
 "xingyunBiao|special":"失魂落魄目標屏息追擊",
 "suotianBiao|martial":"Boss 半血/氣竭斷招",
 "pozhenDao|special":"鐵衣開啟幻影",
 "zhanxueDao|martial":"熱血/刀勢≥30 雪落",
 "zhanxueDao|heavy":"熱血/刀勢≥30 雪落",
 "fengleiQiang|special":"嘲諷中摧鼓追砸",
 "wumingQiang|martial":"定身目標派生連刺"
};
function gateState(a,slot){
  if(!a)return{gated:false,ok:true,label:""};
  var label=GATE_LABEL[a.id+"|"+slot];
  if(!label)return{gated:false,ok:true,label:""};
  return{gated:true,ok:gateTest(a.id,slot),label:label};
}
/* ---------- 延續招專屬形態（輕鏈/特殊鏈優先分化） ---------- */
/* form: dash突進 sweep橫掃 quake震地 launch挑飛 proj彈道 backproj後撤彈道
   pull聚怪 rootwave定身波 heal治療 teleport換位 pierce穿身 spin旋掃 */
var FORM={
 wumingJian:{light:"dash",heavy:"sweep"},
 jiuhengJian:{light:"pierce",heavy:"sweep",special:"teleport"},
 wumingQiang:{light:"pierce",heavy:"backproj",martial:"pierce",special:"spin"},
 jingshenQiang:{light:"sweep",heavy:"quake",martial:"spin",special:"sweep"},
 fengleiQiang:{light:"pierce",heavy:"quake",special:"quake"},
 xuanfengQiang:{light:"pierce"},
 quyeQiang:{light:"sweep"},
 zhibiShan:{light:"proj",heavy:"dash",martial:"dash"},
 yaodianShan:{light:"proj",heavy:"heal",martial:"heal",special:"heal"},
 caoyeShan:{light:"proj",heavy:"spin",martial:"spin",special:"teleport"},
 sanJichu:{light:"dash",heavy:"spin",special:"proj"},
 chunseSan:{light:"dash",heavy:"spin",special:"dash"},
 yinhunSan:{light:"dash",heavy:"rootwave",martial:"dash",special:"heal"},
 youchunSan:{light:"spin",heavy:"proj",martial:"spin",special:"spin"},
 sangouDao:{light:"sweep",heavy:"spin",martial:"sweep"},
 duanshuiDao:{light:"pierce",heavy:"sweep",martial:"quake",special:"dash"},
 youchenBiao:{light:"pull",heavy:"quake",special:"pull"},
 xingyunBiao:{light:"pull",martial:"dash",special:"teleport"},
 suotianBiao:{light:"pull",heavy:"quake",martial:"quake"},
 chuixiangQuan:{light:"dash",heavy:"quake",special:"dash"},
 xuanshenQuan:{light:"dash",heavy:"dash",special:"sweep"},
 jiehuDao:{light:"sweep",martial:"quake"},
 pozhenDao:{light:"dash",heavy:"quake",special:"dash"},
 zhanxueDao:{light:"pierce",heavy:"pierce",martial:"pierce",special:"teleport"},
 taijiQuan:{light:"sweep",heavy:"sweep",martial:"pull",special:"sweep"}
};
var FORM_TAGS={proj:["投射","派生"],backproj:["投射","位移","派生"],
 heal:["治療","派生"],pull:["控制","派生"],rootwave:["控制","範圍","派生"],
 teleport:["位移","派生"],pierce:["近戰","位移","派生"],
 spin:["近戰","範圍","派生"],quake:["近戰","範圍","派生"],
 launch:["近戰","浮空","派生"],dash:["近戰","位移","派生"],
 sweep:["近戰","範圍","派生"]};

/* ---------- 呼應窗：派生執行期間命中共用注入 ---------- */
var echoWin=null,lianhuanCdUntil=0,lastRatAct=-1,lastPhantomAt=-9;
function openEcho(a,slot,weak){
  var e=ECHO[a.id]||{feed:5,ops:{}};
  echoWin={artId:a.id,slot:slot,until:G.time+.85,weak:!!weak,
    hitSet:new Set(),feedLeft:(e.feed||5)*(weak?.5:1)*3};
}
function echoHit(e,dealt){
  if(!echoWin||G.time>echoWin.until||dealt<=0)return;
  var a=art();if(!a||a.id!==echoWin.artId)return;
  if(echoWin.hitSet.has(e))return;
  echoWin.hitSet.add(e);
  var ec=ECHO[a.id]||{feed:5,ops:{}};
  opsApply(e,ec.ops,echoWin.weak?.55:1);
  if(echoWin.slot==="special"&&a.id==="jiuhengJian"&&(e.bleedStacks||0)>=5){
    /* 血爆溢出傳染：鄰敵上 2 層流血 */
    G.enemies.forEach(function(o){if(o!==e&&o.hp>0&&dist(e,o)<170)
      opsApply(o,{bleed:2},1);});
    floater(e.x,e.y-e.r-52,"血痕傳染！","#c94a38",14);
  }
  if(echoWin.feedLeft>0){
    var f=Math.min(ec.feed||5,echoWin.feedLeft);
    echoWin.feedLeft-=f;gain(a,f);
  }
}
/* ---------- 延續招形態執行（取代通用 chainStrike 五模板） ---------- */
function execForm(c,weak){
  var a=art(),p=P(),def=curWeapon().def,sg=aimSign();
  /* c.form 是搓招逐武學算出的專屬形態，必須優先於武學技形態表，
     否則 CMD_FORM 分化算了也白算 */
  var form=c.form||(FORM[a.id]&&FORM[a.id][c.slot])||
    ({dash:"dash",sweep:"sweep",quake:"quake",crit:"pierce",bleed:"pierce"}[c.fx]||"dash");
  var dy=heldDy()*58;
  var name=(weak?"弱化·":"")+c.name;
  calliFx(name,PATHS[a.path].color,32);
  openEcho(a,c.slot,weak);
  var mult=weak?1.05:1.62,tags=FORM_TAGS[form]||["近戰","派生"];
  var swing=function(o){
    return meleeSwing(Object.assign({angle:aimAngle(),range:def.range+46,arc:110,
      dmgMult:mult,knock:260,postureMult:1.7,flow:7,weaponDef:def,
      baseDmg:effBaseDmg(),tags:tags,fxKind:"derive",fxPower:.65,
      fxEmpowered:!weak},o||{}));
  };
  if(form==="heal"){
    var amt=Math.round(maxHp()*(weak?.05:.11));
    p.hp=Math.min(maxHp(),p.hp+amt);
    if(typeof domeFx==="function")domeFx("#9fd8b8");
    gain(a,(ECHO[a.id]||{}).feed||6);
    floater(p.x,p.y-64,name+"！回復 "+amt,"#9fd8b8",16);
  }else if(form==="proj"||form==="backproj"){
    if(form==="backproj")dashBelt(-sg*120,dy,.2);
    else if(dy)dashBelt(0,dy,.14);
    var shots=weak?1:3;
    for(var i=0;i<shots;i++)(function(i){
      G.pending.push({t:i*.13,fn:function(){if(G.dead)return;
        if(typeof ma2Shoot==="function")
          ma2Shoot({mult:(weak?.8:1.05),speed:860,range:430,
            ctx:{derive:true,echo:true}});
        else if(typeof ma2Proj==="function")
          ma2Proj({mult:1.1,speed:860,life:.55,ctx:{derive:true,echo:true}});
      }});})(i);
    floater(p.x,p.y-64,name+"！","#ffd76a",16);
  }else if(form==="teleport"){
    var tgt=nearEnemy(480,function(e){
      return a.id!=="jiuhengJian"||(e.bleedStacks||0)>=3;})||nearEnemy(480);
    ghostAt(p.x,p.y,p.z,sg,def.id);
    if(tgt){p.x=clampStageX(tgt.x+signOf(tgt.x-p.x||sg)*58);
      p.y=beltY(tgt.y+dy*.5);
      p.faceSign=signOf(tgt.x-p.x)||sg;p.face=p.faceSign>0?0:Math.PI;}
    else dashBelt(sg*170,dy,.2);
    p.invuln=Math.max(p.invuln,.24);
    swing({range:def.range+52,arc:96,dmgMult:mult*1.08,critForce:!weak});
    floater(p.x,p.y-64,name+"！落背後","#ffd76a",16);
  }else if(form==="pull"){
    dashBelt(sg*56,dy,.16);
    G.enemies.forEach(function(e){if(e.hp>0&&!e.boss&&
      Math.abs(e.x-p.x)<300&&Math.abs(e.y-p.y)<120)
      opsApply(e,{pull:weak?380:640},1);});
    swing({range:def.range+58,arc:150,knock:120});
    floater(p.x,p.y-64,name+"！聚怪","#ffd76a",16);
  }else if(form==="rootwave"){
    dashBelt(sg*64,dy,.16);
    swing({range:def.range+64,arc:168,knock:160});
    G.enemies.forEach(function(e){if(e.hp>0&&Math.abs(e.x-p.x)<230&&
      Math.abs(e.y-p.y)<105)opsApply(e,{root:weak?.7:1.5,slow:1.4},1);});
    groundRing(p.x+sg*70,p.y,150,PATHS[a.path].color,.55,4);
    floater(p.x,p.y-64,name+"！定身波","#ffd76a",16);
  }else if(form==="spin"){
    dashBelt(sg*52,dy,.16);
    swing({range:def.range+58,arc:300,dmgMult:mult*.95,knock:330});
    airRing(p.x,p.y,p.z+58,96,PATHS[a.path].color,.5);
    floater(p.x,p.y-64,name+"！","#ffd76a",16);
  }else if(form==="quake"){
    dashBelt(sg*84,dy,.18);
    if(p.z>20)p.vz=Math.min(p.vz,-520);
    swing({range:def.range+52,arc:150,dmgMult:mult*1.08,knock:430,
      postureMult:2.2});
    groundRing(p.x+sg*72,p.y,150,PATHS[a.path].color,.55,4.4);
    G.shake=Math.max(G.shake,6);
    floater(p.x,p.y-64,name+"！","#ffd76a",16);
  }else if(form==="launch"){
    dashBelt(sg*76,dy,.16);
    swing({range:def.range+48,arc:104,launch:520,knock:180});
    floater(p.x,p.y-64,name+"！挑飛","#ffd76a",16);
  }else if(form==="pierce"){
    dashBelt(sg*(weak?110:168),dy,.2);
    speedFx(p.x,p.y,sg,12,PATHS[a.path].color);
    swing({range:def.range+54,arc:82,dmgMult:mult*1.05,knock:220,
      critForce:c.fx==="crit"&&!weak});
    floater(p.x,p.y-64,name+"！穿身","#ffd76a",16);
  }else{ /* dash / sweep */
    dashBelt(sg*(form==="sweep"?70:142),dy,.18);
    speedFx(p.x,p.y,sg,11,PATHS[a.path].color);
    swing({arc:form==="sweep"?164:112,
      range:def.range+(form==="sweep"?56:46),
      knock:form==="sweep"?340:260});
    floater(p.x,p.y-64,name+"！","#ffd76a",16);
  }
  if(weak){
    var gs=gateState(a,c.slot);
    floater(p.x,p.y-88,"條件未滿："+gs.label,"#e8cf96",13);
  }
  p.atkCd=Math.max(p.atkCd,.3);
  if(c.slot==="light"){p.comboT=0;p.comboStep=0;}
  updateHud();
  return true;
}
function maybeLianhuan(c,hitsBefore){
  /* 連環訣相容：延續招命中才開一層三段鏈（揮空不開） */
  try{
    var v=window.WUXIA_AFFIXES&&WUXIA_AFFIXES.stats().v;
    if(!v||!v.lianhuan||c.nxLayer||G.time<lianhuanCdUntil)return;
    var open=function(){
      if(!G||G.dead||G._chain||G.time<lianhuanCdUntil)return;
      var hc=window.WUXIA_AFFIXES&&WUXIA_AFFIXES.hitCount?
        WUXIA_AFFIXES.hitCount():0;
      if(hitsBefore!=null&&hc<=hitsBefore)return;
      lianhuanCdUntil=G.time+4;
      G._chain={slot:c.slot,key:c.key,artId:c.artId,
        name:"連環·"+c.name,fx:"custom",via:"custom",
        until:G.time+v.lianhuan,armedAt:G.time,nxLayer:2};
      G.deriveWindow=Math.max(G.deriveWindow,v.lianhuan);
      floater(P().x,P().y-92,"連環訣·三段鏈：再按 "+c.key,"#ffd76a",15);
    };
    var hc0=window.WUXIA_AFFIXES&&WUXIA_AFFIXES.hitCount?
      WUXIA_AFFIXES.hitCount():0;
    if(hitsBefore==null||hc0>hitsBefore)open();
    else G.pending.push({t:.38,fn:open});
  }catch(_){}
}
function nxHitCount(){
  return window.WUXIA_AFFIXES&&WUXIA_AFFIXES.hitCount?
    WUXIA_AFFIXES.hitCount():0;
}
/* ---------- 共用池對帳（花費不退費、收益同步） ---------- */
function poolSnap(){
  return{daoZ:window.KG?KG.res.zhanxueDao:0,daoP:window.KG?KG.res.pozhenDao:0,
    warJ:window.KG?KG.res.jiehuDao:0,warF:G&&G.maRes?G.maRes.fenglei:0,
    umbKind:B2().umbrellaKind,umbT:B2().umbrellaT||0,
    umbX:B2().umbrellaX,umbY:B2().umbrellaY,slot:G?G.activeSlot:0,
    chain:G?G._chain:null};
}
function reconcile(before){
  if(!G||!before)return;
  syncPools(); /* 刀勢/戰意 delta 對帳：扣費不退、收益同步 */
  /* 脫手傘分槽：春色/引魂並存，舊傘轉第二槽維持 */
  var b=B2();
  if(before.umbKind&&before.umbT>0&&b.umbrellaKind&&
     b.umbrellaKind!==before.umbKind){
    G._echoUmb2={kind:before.umbKind,T:Math.max(before.umbT,4),
      X:before.umbX,Y:before.umbY,atkT:.4};
    floater(P().x,P().y-96,"脫手傘分槽並存（"+
      (before.umbKind==="chunse"?"春色射擊傘":"引魂治療傘")+"維持）","#e8b8c4",13);
  }
}
/* ---------- 共用池：指定配對＋單一真相（取代同勁路全同步） ----------
   舊 hbSyncPool 把同勁路所有資源欄位同步成同一值（耐力=槍勢=刀勢、
   業火=狂飲=殘紅…），扣費可被其他資源收益補回、換配裝取 max
   免費灌滿。現只認指定配對：刀勢（斬雪⇄破陣）、戰意（風雷⇄嗟夫）
   兩欄位 delta 對帳；槍勢/狂飲/露水/繁花本就是單一欄位。
   對帳規則：兩欄同額變化＝一次 setBoth（只算一次）；單欄變化＝
   收益/扣費全額進池；兩欄異額＝各自收益/扣費相加。扣費不會被補回。 */
var POOL_PAIRS=[
 {arts:["zhanxueDao","pozhenDao"],name:"刀勢",kind:"dao"},
 {arts:["fengleiQiang","jiehuDao"],name:"戰意",kind:"war"},
 {arts:["xuanfengQiang","quyeQiang"],name:"槍勢",kind:"qiangshi"},
 {arts:["duanshuiDao","xuanshenQuan"],name:"狂飲",kind:"kuangyin"},
 {arts:["yaodianShan","yinhunSan"],name:"露水",kind:"dew"},
 {arts:["chunseSan","sanJichu"],name:"繁花",kind:"fanhua"}
];
function poolPairOf(a,b){
  if(!a||!b)return null;
  for(var i=0;i<POOL_PAIRS.length;i++){
    var pr=POOL_PAIRS[i];
    if((pr.arts[0]===a.id&&pr.arts[1]===b.id)||
       (pr.arts[0]===b.id&&pr.arts[1]===a.id))return pr;
  }
  return null;
}
function reconcilePair(key,getA,getB,setBoth,curVal){
  if(!G._poolBase)G._poolBase={};
  var a=getA(),b=getB(),base=G._poolBase[key],pool;
  /* 初次對帳取高：保留既有存量（如截胡戰意初始 50），
     取低/取當前欄會在首幀把另一欄存量清零 */
  if(base==null)pool=Math.max(a,b);
  else{
    var dz=a-base,dp=b-base;
    pool=base+(dz===dp?dz:dz+dp);
  }
  pool=clamp(pool,0,100);
  setBoth(pool);
  G._poolBase[key]=pool;
  return pool;
}
function syncPools(){
  if(!G)return null;
  var a=art(),dao=null,war=null;
  if(window.KG&&KG.res)
    dao=reconcilePair("dao",
      function(){return KG.res.zhanxueDao||0;},
      function(){return KG.res.pozhenDao||0;},
      setDao,
      a&&a.id==="zhanxueDao"?(KG.res.zhanxueDao||0):
      a&&a.id==="pozhenDao"?(KG.res.pozhenDao||0):null);
  if(window.KG&&KG.res&&G.maRes)
    war=reconcilePair("war",
      function(){return G.maRes.fenglei||0;},
      function(){return KG.res.jiehuDao||0;},
      setWar,
      a&&a.id==="fengleiQiang"?(G.maRes.fenglei||0):
      a&&a.id==="jiehuDao"?(KG.res.jiehuDao||0):null);
  var s=ST();
  var vals={dao:dao,war:war,
    qiangshi:G.maRes?G.maRes.qiangshi:null,
    kuangyin:s?s.res.kuangyin:null,
    dew:s?s.res.dew:null,fanhua:s?s.res.fanhua:null};
  var a0=(typeof maArtForSlot==="function")?maArtForSlot(0):null;
  var a1=(typeof maArtForSlot==="function")?maArtForSlot(1):null;
  var pair=poolPairOf(a0,a1);
  if(pair&&vals[pair.kind]!=null)
    G.hbPool={key:pair.kind+":"+pair.arts.join("+"),
      value:clamp(vals[pair.kind],0,100),name:pair.name};
  else G.hbPool=null;
  return vals;
}
if(typeof hbSyncPool==="function")hbSyncPool=function(){syncPools();};
if(typeof hbSharedInfo==="function")hbSharedInfo=function(){
  if(!G)return null;
  var a=(typeof maArtForSlot==="function")?maArtForSlot(0):null;
  var b=(typeof maArtForSlot==="function")?maArtForSlot(1):null;
  var pair=poolPairOf(a,b);
  if(!pair)return null;
  return{path:a.path,arts:[a,b],refs:[],name:pair.name,kind:pair.kind,
    value:G.hbPool?G.hbPool.value:null};
};
/* ---------- 入口攔截：閘門弱化 / 形態分化 / 呼應注入 ---------- */
function chainFor(slot){
  if(!G||G.dead||G.paused||modalOpen)return null;
  var c=G._chain;if(!c||c.slot!==slot||G.time>c.until)return null;
  var a=art();if(!a||a.id!==c.artId)return null;
  return c;
}
function preChainExec(c,isCustom){
  if(c._echoPre)return;c._echoPre=true;
  var a=art();if(!a)return;
  /* 滿格儲存引爆：派生窗再按主動花費 */
  if(a.id==="xuanfengQiang"||a.id==="quyeQiang")activateFengrui(a);
  if(a.id==="duanshuiDao"||a.id==="xuanshenQuan")activateMingding(a);
  if(a.id==="yaodianShan"&&c.slot==="martial"&&ST()&&ST().res.dew>=100){
    ST().res.dew-=50;
    floater(P().x,P().y-96,"感知大治療耗露水 50","#9fd8b8",13);
  }
  if(a.id==="caoyeShan"&&c.slot==="martial"&&ST()&&ST().res.liufeng>=30&&
     B2().liufengT<=0){
    ST().res.liufeng-=30;
    floater(P().x,P().y-96,"二段風場耗流風 30","#a8d8a8",13);
  }
  if(a.id==="jiehuDao"&&G.audit&&G.audit.jiehuUnlock&&warPool()>=20){
    G.audit.jiehuUnlock=false;setWar(warPool()-20);
    floater(P().x,P().y-96,"三檔解鎖派生耗戰意 20","#ffd76a",13);
  }
  /* dy 選道：派生執行前按住 W/S 換深度道（輕鏈搓招優先，不攔） */
  if(c.slot!=="light"&&!isCustom){
    var dy=heldDy();
    if(dy){dashBelt(0,dy*46,.14);
      floater(P().x,P().y-80,dy<0?"換道·後景":"換道·前景","#a8d8c8",12);}
  }
  openEcho(a,c.slot,false);
}
function wrapEntry(fn,slot){
  return function(){
    if(!G||G.dead||G.paused)return fn.apply(null,arguments);
    var before=poolSnap();
    var c=chainFor(slot);
    var willExec=c&&!dirIntent(slot==="special"?"none":slot);
    if(willExec){
      var a=art(),gs=gateState(a,slot);
      if(gs.gated&&!gs.ok){
        /* 條件未滿：弱化版延續招，不侵蝕狀態閘門 */
        G._chain=null;G.deriveWindow=0;
        if(typeof comboRegisterAct==="function")comboRegisterAct("derive",0,null);
        var hb1=nxHitCount(),r=execForm(c,true);
        reconcile(before);maybeLianhuan(c,hb1);
        return r;
      }
      if(c.via==="custom"||c.nxLayer){
        G._chain=null;G.deriveWindow=0;
        if(typeof comboRegisterAct==="function")comboRegisterAct("derive",0,null);
        preChainExec(c,true);
        var hb2=nxHitCount(),r2=execForm(c,false);
        reconcile(before);maybeLianhuan(c,hb2);
        return r2;
      }
      preChainExec(c); /* derive/native：原內容＋呼應注入 */
    }
    var out=fn.apply(null,arguments);
    reconcile(before);
    return out;
  };
}
if(typeof castMartial==="function")castMartial=wrapEntry(castMartial,"martial");
if(typeof startHeavy==="function"){
  var prevStartHeavyEcho=startHeavy;
  startHeavy=function(){
    if(G&&!G.dead&&!G.paused&&held().has("B")){
      var cs=chainFor("special");
      if(cs){
        var beforeS=poolSnap(),aS=art(),gsS=gateState(aS,"special");
        if(gsS.gated&&!gsS.ok){
          G._chain=null;G.deriveWindow=0;
          if(typeof comboRegisterAct==="function")comboRegisterAct("derive",0,null);
          var hbS1=nxHitCount(),rw=execForm(cs,true);
          reconcile(beforeS);maybeLianhuan(cs,hbS1);
          return rw;
        }
        if(cs.via==="custom"||cs.nxLayer){
          G._chain=null;G.deriveWindow=0;
          if(typeof comboRegisterAct==="function")comboRegisterAct("derive",0,null);
          preChainExec(cs,true);
          var hbS2=nxHitCount(),rc=execForm(cs,false);
          reconcile(beforeS);maybeLianhuan(cs,hbS2);
          return rc;
        }
        preChainExec(cs,false);
        var outS=prevStartHeavyEcho.apply(null,arguments);
        reconcile(beforeS);return outS;
      }
    }
    return wrapEntry(prevStartHeavyEcho,"heavy").apply(null,arguments);
  };
}
/* 招式列特殊格點擊：閘門/形態優先於舊鏈提示格處理 */
document.addEventListener("pointerdown",function(e){
  if(!G||G.dead||G.paused||modalOpen)return;
  var b=e.target&&e.target.closest&&e.target.closest('[data-slot="special"]');
  if(!b)return;
  var c=chainFor("special");if(!c)return;
  var a=art(),gs=gateState(a,"special");
  if(gs.gated&&!gs.ok){
    e.preventDefault();e.stopPropagation();
    G._chain=null;G.deriveWindow=0;
    if(typeof comboRegisterAct==="function")comboRegisterAct("derive",0,null);
    var hbP1=nxHitCount();execForm(c,true);maybeLianhuan(c,hbP1);
  }else if(c.via==="custom"||c.nxLayer){
    e.preventDefault();e.stopPropagation();
    G._chain=null;G.deriveWindow=0;
    if(typeof comboRegisterAct==="function")comboRegisterAct("derive",0,null);
    var hbP2=nxHitCount();
    preChainExec(c,true);execForm(c,false);maybeLianhuan(c,hbP2);
  }
},true);
if(typeof lightAttack==="function")lightAttack=wrapEntry(lightAttack,"light");
/* 輕擊鍵 J（點按/觸控）與按住輪詢 lightAttack 是兩條入口：
   J 原本直達派生鏈層 execChain，繞過閘門/形態/呼應（25 套輕鏈
   實際走舊五模板）。兩條入口都必須經 wrapEntry。 */
if(typeof comboPressLight==="function")
  comboPressLight=wrapEntry(comboPressLight,"light");
/* G 雙派生（副武學派生鏈）同樣經閘門/儲存引爆/呼應注入/對帳，
   不得繞過派生閘門直接施展副武學延續招 */
if(typeof maDualDeriveExec==="function"){
  var prevDualEcho=maDualDeriveExec;
  maDualDeriveExec=function(){
    if(!G||G.dead||G.paused||modalOpen)return prevDualEcho();
    var other=otherArt();
    if(!other||typeof maDualPair!=="function"||!maDualPair()||!G.maDerive)
      return prevDualEcho();
    var before=poolSnap();
    var gs=gateState(other,"martial");
    if(gs.gated&&!gs.ok){
      floater(P().x,P().y-92,"雙派生條件未滿："+gs.label,"#e8cf96",13);
      return false;
    }
    activateFengrui(other); /* 槍勢滿格儲存：G 亦是主動引爆入口 */
    openEcho(other,"martial",false);
    var out=prevDualEcho();
    reconcile(before);
    return out;
  };
}
if(typeof castSkill==="function"){
  var prevCastSkillEcho=castSkill;
  castSkill=function(i){
    if(i===1)return wrapEntry(function(){return prevCastSkillEcho(1);},"special")();
    var before=poolSnap();
    var out=prevCastSkillEcho.apply(null,arguments);
    reconcile(before);return out;
  };
}
if(typeof comboQueue==="function"){
  var prevComboQueueEcho=comboQueue;
  comboQueue=function(kind,arg,label){
    if(kind==="martial"||kind==="light")
      return wrapEntry(function(){
        return prevComboQueueEcho(kind,arg,label);},kind)();
    return prevComboQueueEcho(kind,arg,label);
  };
}

/* ---------- 命中總掛鉤：呼應注入/輕末功能軸/鼠鼠跨武器/江流雙軌 ---------- */
if(typeof hitEnemy==="function"){
  var prevHitEcho=hitEnemy;
  hitEnemy=function(e,dmg,opts){
    var dealt=prevHitEcho(e,dmg,opts);
    if(!G||!(dealt>0)||e.hp<=-999)return dealt;
    var a=art(),ctx=(G.maCtx&&G.time<=G.maCtx.until)?G.maCtx:null;
    /* 驚神江流雙軌：單 Boss 每段額外計數，六段可達門檻 */
    if(a&&a.id==="jingshenQiang"&&ctx&&ctx.tierCount&&e.boss&&
       MB().tierWindow>0)MB().tierCount=(MB().tierCount||0)+1;
    G._echoHitAt=G.time;
    echoHit(e,dealt);
    if(a&&ctx&&ctx.light&&typeof ctx.step==="number"){
      var segFx=LIGHT_SEG[a.id]&&LIGHT_SEG[a.id][ctx.step];
      if(segFx&&segFx.ops)opsApply(e,segFx.ops,1);
      var len=a.moves.light.length;
      if(ctx.step===len-1){
        var lf=LIGHT_FINAL[a.id];
        if(lf){opsApply(e,lf.ops,1);gain(a,lf.feed||0);
          if(lf.heal&&P().hp<maxHp()*.75)
            P().hp=Math.min(maxHp(),P().hp+lf.heal);
          if(lf.proj&&typeof ma2Shoot==="function"&&e.hp>0)
            ma2Shoot({mult:.85,speed:840,range:380,ctx:{light:true,echo:true}});}
      }
      /* 鼠鼠跨武器協攻：任何武學輕擊觸發（異武學兩次一次） */
      if(B2().ratT>0&&a.id!=="youchenBiao"&&typeof ma2RatBite==="function"){
        var cs=(typeof comboEnsure==="function")?comboEnsure():null;
        var actStart=cs&&cs.act?cs.act.start:-1;
        if(actStart!==lastRatAct){lastRatAct=actStart;ma2RatBite(a);}
      }
      if((e.choushaT||0)>0&&ST())ma2Gain("enzipai",.17);
      /* 鐵衣跨易武：任何武學輕擊末段幻影追擊（不限破陣⇄斬雪） */
      if(ctx.step===len-1&&window.KG&&KG.ironOn&&
         G.time-lastPhantomAt>.5){
        lastPhantomAt=G.time;
        var p=P(),def=curWeapon().def;
        G.pending.push({t:.2,fn:function(){if(G.dead)return;
          ghostAt(p.x-aimSign()*44,p.y,p.z,aimSign(),def.id);
          meleeSwing({angle:aimAngle(),range:142,arc:120,dmgMult:.8,
            knock:260,postureMult:1.4,flow:4,weaponDef:def,
            baseDmg:effBaseDmg(),tags:["近戰","派生"],fxKind:"derive",
            fxPower:.5});
          floater(p.x,p.y-64,"鐵衣幻影追擊！","#d9a441",13);}});
      }
    }
    return dealt;
  };
}
/* 護盾吸收返戰意（嗟夫）＋無名護盾反震開鏈 */
if(typeof damagePlayer==="function"){
  var prevDmgEcho=damagePlayer;
  damagePlayer=function(amount,opts){
    var a=art(),shieldBefore=MB().shieldAmt||0;
    var r=prevDmgEcho(amount,opts);
    if(G&&a&&(a.id==="jiehuDao"||a.id==="wumingJian")&&shieldBefore>0){
      var absorbed=Math.max(0,shieldBefore-(MB().shieldAmt||0));
      if(absorbed>0){gain(a,Math.min(12,absorbed*.12));
        floater(P().x,P().y-84,"護盾吸收返"+(a.id==="jiehuDao"?"戰意":"耐力"),
          "#7fd8b8",12);}
    }
    return r;
  };
}
/* ---------- 搓招分化：每武器型至少兩招換功能 ---------- */
var CMD_FORM={
 wumingJian:{low:"proj"}, jiuhengJian:{dash:"teleport",low:"sweep"},
 wumingQiang:{low:"rootwave"}, jingshenQiang:{low:"sweep"},
 fengleiQiang:{groundSlam:"quake"}, xuanfengQiang:{dash:"pierce"},
 quyeQiang:{low:"sweep"},
 zhibiShan:{low:"proj",dash:"dash"}, yaodianShan:{low:"heal",dash:"teleport"},
 caoyeShan:{dash:"teleport",low:"rootwave"},
 sanJichu:{low:"rootwave"}, chunseSan:{low:"rootwave"},
 yinhunSan:{low:"heal",dash:"rootwave"}, youchunSan:{dash:"teleport",low:"pull"},
 sangouDao:{dash:"pierce",low:"sweep"}, duanshuiDao:{dash:"pierce",low:"sweep"},
 youchenBiao:{low:"pull",dash:"pull"}, xingyunBiao:{low:"pull",dash:"pierce"},
 suotianBiao:{low:"rootwave",groundSlam:"pull"},
 chuixiangQuan:{low:"sweep"}, xuanshenQuan:{low:"quake",dash:"dash"},
 jiehuDao:{low:"pull"}, pozhenDao:{dash:"pierce"}, zhanxueDao:{dash:"pierce"},
 /* 太極搓招走原生 tjCommand（摟膝/雲手姿勢分化），但仍進呼應層
    注入與對帳，不再是表外武學 */
 taijiQuan:{low:"native",dash:"native",groundSlam:"native",launch:"native"}
};
if(typeof comboExecCommand==="function"){
  var prevCmdEcho=comboExecCommand;
  comboExecCommand=function(cmd){
    if(!G||cmd==="back"||cmd==="slam")return prevCmdEcho(cmd);
    var a=art();if(!a)return prevCmdEcho(cmd);
    var form=CMD_FORM[a.id]&&CMD_FORM[a.id][cmd];
    if(!form)return prevCmdEcho(cmd);
    var before=poolSnap();
    var cmdDef=a.moves.commands&&a.moves.commands.find(function(x){
      return x.id===cmd;});
    var c={slot:"martial",key:"搓",artId:a.id,fx:"custom",via:"custom",
      form:form,name:cmdDef?cmdDef.name:a.moves.martial.name};
    if(form==="native"){ /* 太極原生搓招＋呼應注入 */
      openEcho(a,"martial",false);
      var outN=prevCmdEcho(cmd);
      reconcile(before);
      return outN;
    }
    /* 搓招專屬功能：形態依武學，命中走呼應注入 */
    var dy=heldDy()*40;
    if(a.id==="yaodianShan"&&cmd==="dash"&&B2().waterManT>0){
      ghostAt(P().x,P().y,P().z,P().faceSign,curWeapon().def.id);
      P().x=clampStageX(B2().waterManX);P().y=beltY(B2().waterManY);
      P().invuln=Math.max(P().invuln,.3);
      floater(P().x,P().y-66,"水人換位！","#7fc7dd",15);
      openEcho(a,"martial",false);gain(a,8);updateHud();
      reconcile(before);return true;
    }
    if(a.id==="youchunSan"&&cmd==="dash"&&ST()&&ST().phantom){
      ghostAt(P().x,P().y,P().z,P().faceSign,curWeapon().def.id);
      P().x=clampStageX(ST().phantom.x);P().y=beltY(ST().phantom.y);
      P().invuln=Math.max(P().invuln,.3);
      floater(P().x,P().y-66,"幻影突進！","#e8b8c4",15);
    }
    if(a.id==="caoyeShan"&&cmd==="low"){
      B2().windfieldT=Math.max(B2().windfieldT,5);
      floater(P().x,P().y-80,"風場錨定！","#a8d8a8",14);
    }
    if(a.id==="fengleiQiang"&&cmd==="groundSlam"){
      G.enemies.forEach(function(e){if(e.hp>0&&dist(P(),e)<300)
        opsApply(e,{taunt:4,vuln:2},1);});
    }
    if(a.id==="youchenBiao"&&cmd==="dash"&&B2().ratT>0&&
       typeof ma2RatBite==="function")ma2RatBite(a);
    var savedDy=dy;
    var out=execForm(c,false);
    if(savedDy&&form!=="proj"&&form!=="heal")dashBelt(0,savedDy*.5,.1);
    floater(P().x,P().y-84,"搓招分化·"+c.name,"#a8d8c8",12);
    reconcile(before);
    return out;
  };
}
/* ---------- 命中開放取消（揮空不開放） ---------- */
if(typeof comboCanExecute==="function"){
  var prevCanEcho=comboCanExecute;
  comboCanExecute=function(entry){
    var r=prevCanEcho(entry);
    if(r.ok||!G)return r;
    var cs=(typeof comboEnsure==="function")?comboEnsure():null;
    var act=cs&&cs.act;
    if(!act||act.charging||!act.hit)return r;
    var frac={"light":.38,"command":.38,"derive":.38,"gem":.5,
      "martial":.55,"heavy":.55,"skill":.55}[entry.kind];
    if(frac==null)return r;
    if(entry.kind==="skill"&&entry.arg===4)return r; /* 輕功走閃避取消 */
    if(G.time<act.start+act.dur*frac)return r;
    var pre=(typeof comboPrecheck==="function")?comboPrecheck(entry):{ok:true};
    if(!pre.ok)return r;
    return{ok:true,cancel:true,echoHitCancel:true};
  };
}
/* ---------- 易武：派生鏈跨易武轉副武學延續招 ---------- */
if(typeof swapWeapon==="function"){
  var prevSwapEcho=swapWeapon;
  swapWeapon=function(){
    var before=poolSnap();
    var chainBefore=G?G._chain:null;
    var slotBefore=G?G.activeSlot:0;
    var out=prevSwapEcho.apply(null,arguments);
    if(G&&G.activeSlot!==slotBefore){
      var a=art(),b=B2(),s2=ST();
      /* 入場召回變體：場上有維持物時易武入場改召回一擊
         （第二脫手傘優先召回回斬，不再不可收） */
      var recall=null;
      if(G._echoUmb2)recall={x:G._echoUmb2.X,y:G._echoUmb2.Y,
        name:"第二傘召回回斬"};
      else if(b.umbrellaT>0)recall={x:b.umbrellaX,y:b.umbrellaY,
        name:"脫手傘召回回斬"};
      else if(s2&&s2.phantom)recall={x:s2.phantom.x,y:s2.phantom.y,
        name:"幻影召回旋掃"};
      else if(b.waterManT>0)recall={x:b.waterManX,y:b.waterManY,
        name:"水人召回水箭"};
      else if(b.ratT>0&&G._ratPos)recall={x:G._ratPos.x,y:G._ratPos.y,
        name:"鼠鼠召回撲擊"};
      if(recall&&a){
        if(G._echoUmb2&&recall.name.indexOf("第二傘")===0)G._echoUmb2=null;
        spawnProj({x:recall.x,y:beltY(recall.y),
          vx:signOf(P().x-recall.x||1)*760,
          vy:clamp((P().y-recall.y)*2,-80,80),r:12,life:.65,z:56,
          dmg:skillDmg(1.15),kind:"swordqi",pierce:true,posture:30,
          maCtx:{artId:a.id,derive:true,echo:true}});
        floater(P().x,P().y-96,"易武入場·"+recall.name,"#e8b8c4",14);
      }
      if(chainBefore&&G.time<chainBefore.until&&a&&
         a.id!==chainBefore.artId){
        /* 保留原 slot 與同鍵，不再一律改掛 E */
        var slotNames={light:"輕鏈",heavy:"重鏈",martial:"武鏈",
          special:"特鏈"};
        G._chain={slot:chainBefore.slot,key:chainBefore.key,artId:a.id,
          name:(a.moves.derivative[0]||{}).name||"易武延續",
          fx:"custom",via:"custom",until:G.time+1.4,armedAt:G.time,
          crossSwap:true};
        G.deriveWindow=Math.max(G.deriveWindow,1.4);
        floater(P().x,P().y-92,"派生跨易武（"+slotNames[chainBefore.slot]+
          "）：再按 "+chainBefore.key+" · "+G._chain.name,"#ffd76a",14);
      }
    }
    reconcile(before);
    return out;
  };
}

/* ---------- 感知專屬變形（通用版保底） ---------- */
function perceptExec(a,ps){
  var p=P(),def=curWeapon().def,sg=aimSign(),s=ST(),b=B2(),mb=MB();
  var tgt=nearEnemy(520,function(e){return e.z>60;})||nearEnemy(520);
  var name="感知·"+a.moves.perception.name;
  calliFx(name,"#7fd8b8",34);
  openEcho(a,"special",false);
  var swing=function(o){
    return meleeSwing(Object.assign({angle:aimAngle(),range:def.range+54,
      arc:150,dmgMult:1.8,knock:340,postureMult:2.3,flow:10,weaponDef:def,
      baseDmg:effBaseDmg(),tags:["近戰","卸勢","派生"],fxKind:"derive",
      fxPower:.85,fxEmpowered:true},o||{}));};
  var aoe=function(x,y,r,mult,ops){
    var hits=(typeof maAoe==="function")?maAoe(x,y,r,mult,
      {knock:380,posture:56,stun:.5},{perception:true,derive:true}):0;
    G.enemies.forEach(function(e){if(e.hp>0&&dist({x:x,y:y},e)<r+40)
      opsApply(e,ops,1);});
    groundRing(x,y,r,"#7fd8b8",.6,4.6);return hits;};
  switch(a.id){
    case "wumingJian":
      aoe(p.x,p.y,185,1.5,{slow:2});
      for(var i=0;i<3;i++)(function(i){G.pending.push({t:i*.12,fn:function(){
        if(!G.dead&&typeof ma2Proj==="function")
          ma2Proj({mult:1.1,speed:900,life:.55,sg:i===1?-sg:sg,
            ctx:{derive:true,echo:true}});}});})(i);
      mb.shieldT=Math.max(mb.shieldT,2);gain(a,10);break;
    case "jiuhengJian":
      if(anyEnemy(function(e){return (e.bleedStacks||0)>=5;})&&
         typeof maBloodBurst==="function"){
        var c=nearEnemy(520,function(e){return (e.bleedStacks||0)>=5;});
        maBloodBurst(c,a);
      }else swing({arc:120});
      gain(a,8);break;
    case "wumingQiang":
      swing({arc:110,launch:560,knock:200});
      G.enemies.forEach(function(e){if(e.hp>0&&e.root>0)
        opsApply(e,{root:1,launch:520},1);});
      gain(a,14);break;
    case "jingshenQiang":
      swing({arc:190,launch:500});
      G.enemies.forEach(function(e){if(e.hp>0&&dist(p,e)<240)
        opsApply(e,{bleed:1,armorBreak:2},1);});
      mb.tierT=Math.max(mb.tierT,8);break;
    case "fengleiQiang":
      aoe(p.x+sg*60,p.y,210,1.7,{taunt:4,vuln:4});
      gain(a,14);break;
    case "xuanfengQiang":case "quyeQiang":
      activateFengrui(a);
      swing({arc:a.id==="quyeQiang"?210:110,critForce:true});
      gain(a,10);break;
    case "zhibiShan":
      if(tgt){ghostAt(p.x,p.y,p.z,sg,def.id);
        p.x=clampStageX(tgt.x-signOf(tgt.x-p.x||sg)*64);p.y=beltY(tgt.y);
        p.z=Math.max(p.z,120);p.vz=Math.max(p.vz,160);}
      for(var j=0;j<5;j++)(function(j){G.pending.push({t:j*.13,fn:function(){
        if(G.dead)return;p.vz=Math.max(p.vz,40);
        swing({range:152,arc:100,dmgMult:1.2,launch:j<4?360:0});}});})(j);
      gain(a,10);break;
    case "yaodianShan":{
      if(s&&s.res.dew>=50)s.res.dew-=50;
      var amt=Math.round(maxHp()*.2);
      p.hp=Math.min(maxHp(),p.hp+amt);
      if(typeof ma2Heal==="function")ma2Heal(0,90);
      aoe(p.x,p.y,200,1.1,{slow:2});
      floater(p.x,p.y-72,"感知群療！回復 "+amt,"#9fd8b8",17);break;}
    case "caoyeShan":
      b.windfieldT=Math.max(b.windfieldT,7);
      if(s&&s.res.liufeng>=30)s.res.liufeng-=30;
      aoe(p.x,p.y,230,1.4,{pull:520,slow:2});gain(a,10);break;
    case "sanJichu":
      swing({arc:260,range:def.range+66});
      G.enemies.forEach(function(e){if(e.hp>0&&dist(p,e)<230)
        opsApply(e,{root:1.2},1);});
      gain(a,10);break;
    case "chunseSan":
      swing({arc:180});
      G.enemies.forEach(function(e){if(e.hp>0&&e.z>50)
        opsApply(e,{root:1.6,launch:180},1);});
      gain(a,12);break;
    case "yinhunSan":
      G.enemies.forEach(function(e){if(e.hp>0&&e.exhausted>0){
        var cap=(e.boss?2:4),used=e.exhaustExtend||0;
        var add=Math.min(1.2,Math.max(0,cap-used));
        e.exhausted+=add;e.exhaustExtend=used+add;}});
      p.hp=Math.min(maxHp(),p.hp+Math.round(maxHp()*.12));
      aoe(p.x,p.y,190,1.2,{slow:2});gain(a,10);break;
    case "youchunSan":
      if(s&&s.phantom){
        aoe(s.phantom.x,s.phantom.y,190,1.6,{pull:420});
        ghostAt(p.x,p.y,p.z,sg,def.id);
        p.x=clampStageX(s.phantom.x);p.y=beltY(s.phantom.y);
        p.invuln=Math.max(p.invuln,.3);
      }
      aoe(p.x,p.y,200,1.5,{pull:420});gain(a,10);break;
    case "sangouDao":
      aoe(p.x,p.y,205,1.7,{burn:3.5});
      if(s&&s.res.yehuo>=100)storedPrompt("yehuoFull",
        "業火滿格——點按 K 嗔焰點燃","#ff8a70");
      gain(a,8);break;
    case "duanshuiDao":
      activateMingding(a);
      dashBelt(sg*190,heldDy()*40,.22);
      swing({arc:120,critForce:true});gain(a,8);break;
    case "xuanshenQuan":
      activateMingding(a);
      aoe(p.x,p.y,205,1.6,{slow:2});
      G.enemies.forEach(function(e){if(e.hp>0&&!e.boss&&dist(p,e)<215){
        e.vz=Math.max(e.vz,300);e.stun=Math.max(e.stun,.8);}});
      gain(a,8);break;
    case "youchenBiao":{
      var ct=nearEnemy(560,function(e){return (e.choushaT||0)>0;})||tgt;
      if(ct)opsApply(ct,{chousha:1},1);
      if(typeof ma2RatBite==="function"){ma2RatBite(a);
        G.pending.push({t:.3,fn:function(){if(!G.dead)ma2RatBite(a);}});}
      swing({arc:130});gain(a,.5);break;}
    case "xingyunBiao":
      G.enemies.forEach(function(e){if(e.hp>0&&(e.luopoT||0)>0){
        hitEnemy(e,skillDmg(2.2),{knock:300,posture:60,critForce:true});
        e.luopoT=0;e.shihun=0;
        floater(e.x,e.y-e.r-52,"失魂引爆！","#c9a0e0",16);}});
      swing({arc:150});gain(a,.5);break;
    case "suotianBiao":{
      var boss=nearEnemy(620,function(e){return e.boss;});
      if(boss&&typeof postureHit==="function"){
        postureHit(boss,boss.maxPosture*.6);
        floater(boss.x,boss.y-boss.r-56,"感知斷招！","#ffd76a",18);}
      swing({arc:170});gain(a,.6);break;}
    case "chuixiangQuan":
      if(typeof ma2Falcon==="function"){ma2Falcon(tgt,1.5,{derive:true});
        G.pending.push({t:.22,fn:function(){if(!G.dead)
          ma2Falcon(tgt,1.5,{derive:true});}});}
      swing({arc:130});gain(a,.6);break;
    case "jiehuDao":
      aoe(p.x,p.y,215,1.7,{push:420,slow:1.6});
      mb.shieldT=Math.max(mb.shieldT,4);
      mb.shieldAmt=Math.max(mb.shieldAmt,maxHp()*.15);
      gain(a,14);break;
    case "pozhenDao":
      aoe(p.x,p.y,220,1.8,{armorBreak:2});
      if(window.KG)KG.ironOn=true;
      gain(a,10);break;
    case "zhanxueDao":
      if(tgt){ghostAt(p.x,p.y,p.z,sg,def.id);
        p.x=clampStageX(tgt.x+signOf(tgt.x-p.x||sg)*58);p.y=beltY(tgt.y);
        p.faceSign=signOf(tgt.x-p.x)||sg;p.face=p.faceSign>0?0:Math.PI;
        p.invuln=Math.max(p.invuln,.26);}
      swing({arc:110,critForce:true});gain(a,10);break;
    case "taijiQuan":
      swing({arc:170,critForce:true,knock:520});
      G.enemies.forEach(function(e){if(e.hp>0&&dist(p,e)<240)
        opsApply(e,{slow:2.4,pull:200},1);});
      gain(a,14);break;
    default:
      if(tgt)dashBelt(clamp(tgt.x-p.x,-230,230),
        clamp(tgt.y-p.y,-80,80),.2);
      swing({arc:170,critForce:true});gain(a,8);
  }
  floater(p.x,p.y-58,name+"！","#7fd8b8",18);
  G.hbLastPercept={kind:ps?ps.kind:"art",label:name,art:a.id,at:G.time,
    echo:true};
  updateHud();
  return true;
}
if(typeof hbPerceptState==="function"){
  var prevPerceptStateEcho=hbPerceptState;
  hbPerceptState=function(a){
    /* prev 是 hb IIFE 內部版，其入口會委派回 window 覆寫版；
       呼叫 prev 時設旗標防委派遞迴 */
    window._hbDelegating=true;
    var ps;try{ps=prevPerceptStateEcho(a);}
    finally{window._hbDelegating=false;}
    if(!G||!a||!ps||!ps.ready)return ps;
    if(ps.kind==="deflect"||ps.kind==="art"||ps.kind==="resource")return ps;
    /* air/mark/cross 通用觸發：需本武學鋪墊成立（敵人帶本武學狀態
       或本武學維持物在場），否則感知不亮 */
    var ec=ECHO[a.id]||{ops:{}};
    var setup=anyEnemy(function(e){
      if(ec.ops.bleed&&(e.bleedStacks||0)>=3)return true;
      if(ec.ops.shihun&&((e.shihun||0)>=3||(e.luopoT||0)>0))return true;
      if(ec.ops.root&&e.root>0)return true;
      if(ec.ops.taunt&&e.tauntT>0)return true;
      if(ec.ops.zhigu&&(e.zhiguT||0)>0)return true;
      if(ec.ops.chousha&&(e.choushaT||0)>0)return true;
      if(ec.ops.burn&&e.burn>0)return true;
      if(ec.ops.slow&&(e.slow||0)>0&&resVal(a)>=40)return true;
      if(ec.ops.mark&&((e.mark||0)>0||(e.maMark||0)>0))return true;
      return false;});
    var b=B2(),s=ST();
    var maintain=(a.id==="chunseSan"&&b.umbrellaKind==="chunse")||
      (a.id==="yinhunSan"&&b.umbrellaKind==="yinhun")||
      (a.id==="youchunSan"&&s&&s.phantom)||
      (a.id==="youchenBiao"&&b.ratT>0)||
      (a.id==="yaodianShan"&&b.waterManT>0)||
      (a.id==="zhibiShan"&&b.windwallT>0)||
      (a.id==="caoyeShan"&&b.windfieldT>0);
    if(setup||maintain)return ps;
    return{ready:false,kind:null,label:"",cond:ps.cond};
  };
}
if(typeof hbCastPercept==="function"){
  var prevPerceptEcho=hbCastPercept;
  var prevCast=function(){ /* 同上：防 hb 內部版委派遞迴 */
    window._hbDelegating=true;
    try{return prevPerceptEcho();}
    finally{window._hbDelegating=false;}};
  hbCastPercept=function(){
    if(!G||G.dead||G.paused)return false;
    var a=art();if(!a)return prevCast();
    if(G.perceptWindow>0)return prevCast();
    var ps=(typeof hbPerceptState==="function")?hbPerceptState(a):null;
    if(!ps||!ps.ready)return prevCast();
    if(G.time<(G.hbPerceptCdUntil||0)){
      floater(P().x,P().y-70,"感知變形冷卻中","#e8c8f7",14);
      return false;
    }
    G.hbPerceptCdUntil=G.time+4;
    return perceptExec(a,ps);
  };
}
if(typeof doDerive==="function"){
  var prevDeriveEcho=doDerive;
  doDerive=function(){
    if(!G)return prevDeriveEcho();
    var exhausted=G.enemies.some(function(e){return e.hp>0&&
      e.exhausted>0&&dist(P(),e)<170;});
    if(exhausted||G.perceptWindow>0||G._chain)return prevDeriveEcho();
    var a=art();
    var ps=a&&typeof hbPerceptState==="function"?hbPerceptState(a):null;
    /* F 與感知格同一入口：感知就緒（專屬或鋪墊成立）都施展專屬變形 */
    if(ps&&ps.ready&&typeof hbCastPercept==="function")
      return hbCastPercept();
    return prevDeriveEcho();
  };
}

/* ---------- 更新：滯空緩墜/第二傘槽/儲存提示/閘門標註 ---------- */
var hangNoted=false,echoToastShown=false;
if(typeof update==="function"){
  var prevUpdateEcho=update;
  update=function(dt){
    prevUpdateEcho(dt);
    if(!G||G.dead||G.paused)return;
    syncPools(); /* 每幀對帳指定配對池，任何入口的扣費/收益都進單一真相 */
    var a=art(),p=P(),b=B2(),s=ST();
    if(!echoToastShown&&G.time>1.2){echoToastShown=true;
      toast("<b>武學呼應</b>：派生鏈有條件閘門（未滿弱化並明示），"+
        "派生命中餵本武學資源；業火/酩酊/鋒銳滿格儲存、派生窗再按引爆；"+
        "感知逐套專屬變形（F/感知格），招式面板看全武學呼應表。");}
    /* 傘系撐傘緩墜滯空窗：按住空白緩墜，W/S 深度漂移 */
    if(a&&["chunseSan","sanJichu","yinhunSan","youchunSan"].indexOf(a.id)>=0&&
       p.z>42&&p.vz<0&&input.keys.Space){
      p.vz=Math.max(p.vz,-92);
      var dy=heldDy();
      if(dy)p.y=beltY(p.y+dy*86*dt);
      if(!hangNoted){hangNoted=true;
        floater(p.x,p.y-84,"撐傘緩墜·W/S 漂移換道，J 射擊/K 下砸","#e8b8c4",13);}
      if(G.time%0.22<dt)spawnMat(p.x,p.y,"petal",2,p.faceSign,.6,"#e8b8c4");
    }
    if(p.z<=4)hangNoted=false;
    /* 第二脫手傘槽維持 */
    if(G._echoUmb2){
      var u=G._echoUmb2;u.T-=dt;u.atkT-=dt;
      u.Y+=(p.y-u.Y)*dt*.55;
      if(Math.abs(p.x-u.X)>300)u.X+=signOf(p.x-u.X)*(Math.abs(p.x-u.X)-300)*dt*1.4;
      if(u.kind==="yinhun"&&dist(p,{x:u.X,y:u.Y})<300){
        p.hp=Math.min(maxHp(),p.hp+11*dt);
        if(typeof ma2Gain==="function")ma2Gain("dew",dt*1.8);
      }
      if(u.kind==="chunse"&&u.atkT<=0){
        u.atkT=.9;
        var n=G.enemies.filter(function(e){return e.hp>0&&
          Math.abs(e.y-u.Y)<90;}).sort(function(x,y){
          return Math.abs(x.x-u.X)-Math.abs(y.x-u.X);})[0];
        if(n)spawnProj({x:u.X,y:beltY(u.Y),vx:signOf(n.x-u.X||1)*720,
          vy:clamp((n.y-u.Y)*1.6,-70,70),r:10,life:.7,z:64,knock:40,
          dmg:skillDmg(.85),kind:"swordqi",pierce:true,posture:22,
          maCtx:{umbrella:true,artId:"chunseSan",echo:true}});
      }
      if(u.T<=0){G._echoUmb2=null;
        floater(p.x,p.y-80,"第二脫手傘收回","#e8b8c4",12);}
    }
    /* 脫手傘分槽追蹤（涵蓋招式列點擊等入口） */
    if(b.umbrellaKind&&G._echoLastUmb&&G._echoLastUmb.kind&&
       G._echoLastUmb.kind!==b.umbrellaKind&&G._echoLastUmb.T>1&&
       !(G._echoUmb2&&G._echoUmb2.kind===G._echoLastUmb.kind)){
      G._echoUmb2={kind:G._echoLastUmb.kind,
        T:Math.max(G._echoLastUmb.T,4),X:G._echoLastUmb.X,
        Y:G._echoLastUmb.Y,atkT:.4};
      floater(p.x,p.y-96,"脫手傘分槽並存（"+
        (G._echoLastUmb.kind==="chunse"?"春色射擊傘":"引魂治療傘")+
        "維持）","#e8b8c4",13);
    }
    G._echoLastUmb={kind:b.umbrellaKind,T:b.umbrellaT||0,
      X:b.umbrellaX,Y:b.umbrellaY};
    /* 風牆增傷層數隨時間消退 */
    if(b.projBuffT<=0&&b.projBuffStacks)b.projBuffStacks=0;
    /* 氣竭延長計數重置 */
    G.enemies.forEach(function(e){
      if(e.exhausted<=0&&e.exhaustExtend)e.exhaustExtend=0;});
    /* 派生鏈閘門標註：開窗即明示條件 */
    var c=G._chain;
    if(c&&!c._gateNoted&&G.time<c.until){
      c._gateNoted=true;
      var ca=(typeof MA_BY_ID!=="undefined")?MA_BY_ID[c.artId]:a;
      var gs=ca?gateState(ca,c.slot):{gated:false};
      if(gs.gated&&!gs.ok)
        floater(p.x,p.y-104,"派生條件："+gs.label+"（未滿弱化）",
          "#e8cf96",12);
      else if(gs.gated)
        floater(p.x,p.y-104,"派生條件成立："+gs.label,"#7fd8b8",12);
    }
    /* 閘門開窗名實：條件未滿時派生窗縮短為弱化窗（0.85 秒）並明示，
       條件在窗內成立則恢復全窗——不再無條件開滿窗侵蝕閘門 */
    if(c&&G.time<c.until){
      var ca2=(typeof MA_BY_ID!=="undefined")?MA_BY_ID[c.artId]:a;
      var gs2=ca2?gateState(ca2,c.slot):{gated:false};
      if(gs2.gated&&!gs2.ok){
        if(c.untilFull==null)c.untilFull=c.until;
        c.until=Math.min(c.until,c.armedAt+.85);
        c.weakArmed=true;
      }else if(gs2.gated&&gs2.ok&&c.weakArmed&&c.untilFull){
        c.until=Math.max(c.until,Math.min(c.untilFull,G.time+.9));
        c.weakArmed=false;
        floater(p.x,p.y-104,"派生條件成立，恢復全窗："+gs2.label,
          "#7fd8b8",12);
      }
    }
    /* 通用滯空窗：空中招式命中/施展後短暫滯空銜接（傘系緩墜更強，
       斷水/垂象/索天不再只能定時下砸） */
    if(p.z>56&&p.vz<0&&!p.fallAtk){
      var csH=(typeof comboEnsure==="function")?comboEnsure():null;
      var actH=csH&&csH.act;
      if(actH&&G.time-actH.start<.55&&
         ["light","martial","command","derive"].indexOf(actH.kind)>=0)
        p.vz=Math.max(p.vz,-150);
    }
    /* 鼠鼠實體座標：跟隨玩家側後，協攻/御器/器靈以此為原點 */
    if(b.ratT>0){
      if(!G._ratPos)G._ratPos={x:p.x-aimSign()*54,y:p.y+18};
      var rp=G._ratPos;
      rp.x+=(p.x-aimSign()*54-rp.x)*Math.min(1,dt*3.2);
      rp.y=beltY(rp.y+(p.y+18-rp.y)*Math.min(1,dt*3.2));
      if(G.time%0.3<dt&&typeof spawnMat==="function")
        spawnMat(rp.x,rp.y,"dust",1,aimSign(),.5,"#c9b18c");
    }else if(G._ratPos)G._ratPos=null;
    /* 索天讀招窗：Boss 前搖時感知亮起，武學技可斷招 */
    if(a&&a.id==="suotianBiao"){
      var bossWind=G.enemies.some(function(e){
        return e.hp>0&&e.boss&&e.windup>0&&dist(p,e)<480;});
      if(bossWind){
        G.perceptWindow=Math.max(G.perceptWindow,.7);
        storedPrompt("suotianRead","讀招！Boss 前搖——E 滑鏟斷招/F 感知",
          "#ffd76a");
      }
    }
    /* 三垢維持：業火形態命中續燃（上限 +4 秒），熄滅留餘燼下次點燃半價 */
    if(a&&a.id==="sangouDao"&&s){
      if(b.yehuoFormT>0){
        s._yehuoWasOn=true;
        if(G._echoHitAt&&G.time-G._echoHitAt<dt*1.5&&
           (s._yehuoExtend||0)<4){
          b.yehuoFormT+=.25;s._yehuoExtend=(s._yehuoExtend||0)+.25;
        }
      }else if(s._yehuoWasOn){
        s._yehuoWasOn=false;s._yehuoExtend=0;
        s._emberUntil=G.time+5;
        floater(p.x,p.y-84,"業火餘燼：5 秒內嗔焰點燃半價","#ff8a70",13);
      }
    }
    /* 斬雪滑鏟雪徑：武學技滑鏟路徑留雪痕緩速 */
    if(a&&a.id==="zhanxueDao"&&p.z<=12){
      var csZ=(typeof comboEnsure==="function")?comboEnsure():null;
      if(csZ&&csZ.act&&csZ.act.kind==="martial"&&
         G.time-csZ.act.start<.4&&G.time%0.12<dt){
        G.zones.push({x:p.x,y:p.y,r:74,t:2.2,kind:"luohan",
          tick:0,mult:.25});
        if(typeof spawnMat==="function")
          spawnMat(p.x,p.y,"frost",2,aimSign(),.6,"#dfe9ec");
      }
    }
    /* 儲存資源提示（節流） */
    if(a&&s){
      if(a.id==="sangouDao"&&s.res.yehuo>=100&&b.yehuoFormT<=0)
        storedPrompt("yehuoFull","業火滿格儲存——點按 K 嗔焰點燃","#ff8a70");
      if((a.id==="duanshuiDao"||a.id==="xuanshenQuan")&&
         s.res.kuangyin>=60&&b.mingdingT<=0)
        storedPrompt("mingdingStored","狂飲已足——派生鏈再按飲酒進酩酊（可延遲）",
          "#e8cf96");
      if((a.id==="xuanfengQiang"||a.id==="quyeQiang")&&
         G.maRes.qiangshi>=100&&MB().fengruiT<=0)
        storedPrompt("fengruiStored","槍勢滿格儲存——派生鏈再按引爆鋒銳","#bfe3d8");
    }
  };
}
/* 資源列：儲存狀態明示 */
if(typeof maResInfo==="function"){
  var prevResInfoEcho=maResInfo;
  maResInfo=function(a){
    var r=prevResInfoEcho(a);
    if(!G||!a||!r)return r;
    var s=ST(),b=B2(),extra="";
    if((a.id==="xuanfengQiang"||a.id==="quyeQiang")&&
       G.maRes.qiangshi>=100&&MB().fengruiT<=0)
      extra=" · 滿格儲存（派生引爆鋒銳）";
    else if(a.id==="sangouDao"&&s&&s.res.yehuo>=100&&b.yehuoFormT<=0)
      extra=" · 滿格儲存（K 嗔焰點燃）";
    else if((a.id==="duanshuiDao"||a.id==="xuanshenQuan")&&s&&
       s.res.kuangyin>=60&&b.mingdingT<=0)
      extra=" · 狂飲已足（派生飲酒酩酊）";
    else if(a.id==="caoyeShan"&&s)
      extra=" · 流風 "+Math.floor(s.res.liufeng)+
        (b.liufengT>0?"（流風狀態）":"（≥30 派生二段風場）");
    else if(a.id==="yaodianShan"&&s&&s.res.dew>=100)
      extra=" · 露水滿（E 派生感知大治療）";
    if(extra)r=Object.assign({},r,{text:r.text+extra});
    return r;
  };
}
/* 招式列：鏈格標閘門/儲存 */
if(typeof updateSkillBar==="function"){
  var prevBarEcho=updateSkillBar;
  updateSkillBar=function(){
    prevBarEcho();
    if(!G)return;
    var a=art(),c=G._chain;
    if(!a||!c||G.time>c.until)return;
    var gs=gateState(a,c.slot);
    if(!gs.gated)return;
    document.querySelectorAll("#skillBar [data-slot]").forEach(function(el){
      if(el.dataset.slot!==c.slot)return;
      var res=el.querySelector(".res");
      if(res)res.textContent=(gs.ok?"條件成立·":"未滿弱化·")+gs.label;
    });
  };
}
/* ---------- 資料文案對齊（主動管理/標籤統一） ---------- */
(function(){
  function D(id){return (typeof MA_BY_ID!=="undefined")?MA_BY_ID[id]:null;}
  function tag(a,slot,t){
    if(!a||!a.moves[slot])return;
    var mv=a.moves[slot];
    if(Array.isArray(mv))mv=mv[0];
    if(!mv)return;
    mv.tags=mv.tags||[];
    if(mv.tags.indexOf(t)<0)mv.tags.push(t);
  }
  var a;
  if(a=D("sangouDao"))a.resource.spend=
    "點按 K 嗔焰耗業火 30 開形態（冷卻 5 秒）；滿 100 儲存不自動開，點燃時長依業火量";
  if(a=D("duanshuiDao"))a.resource.spend=
    "狂飲≥60 儲存，派生鏈再按主動飲酒耗 60 進酩酊 8 秒（可延遲）；持續揮刀每段耗 3";
  if(a=D("xuanshenQuan"))a.resource.spend=
    "狂飲≥60 儲存，派生鏈再按飲酒進酩酊；酩酊限定醉臥，非酩酊後撤飲酒 +25";
  if(a=D("xuanfengQiang"))a.resource.spend=
    "槍勢滿 100 儲存，派生鏈再按引爆鋒銳 8 秒（派生強化疊印記結算）";
  if(a=D("quyeQiang"))a.resource.spend=
    "槍勢滿 100 儲存，派生鏈再按引爆鋒銳 8 秒（與懸鋒共用池）";
  if(a=D("caoyeShan")){
    a.resource={name:"流風",max:100,
      gain:"輕擊命中 +6、瞬移揮扇獲流風狀態、派生命中 +8",
      spend:"流風≥30 時 E 派生耗 30 開二段風場；流風狀態直接強化",
      cycle:"輕擊累積流風 → ←+K 瞬移獲流風 → E 風場 → 再按 E 耗流風二段風場"};
  }
  if(a=D("xingyunBiao"))a.resource.spend=
    "回魂連段段數依恩字牌並實際消耗全部恩字牌追加段數";
  if(a=D("suotianBiao"))a.moves.heavy.desc=
    "點按 K：重甩擊退；按住前方向＋K 手動耗 1 格天志擴大範圍增傷 30%（不自動花費）";
  if(a=D("taijiQuan")){
    a.moves.heavy.desc="點按 K：搬攔捶快發；按住前方向＋K 蓄勁耗柔勁 15 大幅增傷（手動花費）";
    a.moves.charged.desc="按住 K 蓄勁十字手：三檔花費柔勁 15/25/40，依檔擴大推勁範圍";
  }
  tag(D("youchenBiao"),"special","召喚");tag(D("youchenBiao"),"special","維持");
  tag(D("yaodianShan"),"martial","召喚");tag(D("yaodianShan"),"martial","治療");
  tag(D("yaodianShan"),"special","治療");tag(D("yaodianShan"),"heavy","治療");
  tag(D("yinhunSan"),"special","維持");tag(D("yinhunSan"),"special","治療");
  tag(D("chunseSan"),"special","維持");tag(D("caoyeShan"),"martial","持續");
  tag(D("zhibiShan"),"martial","持續");tag(D("youchunSan"),"martial","持續");
  tag(D("sangouDao"),"heavy","狀態");tag(D("pozhenDao"),"special","狀態");
  if(typeof MA_ARTS!=="undefined")MA_ARTS.forEach(function(x){
    if(x.moves&&x.moves.perception&&x.moves.perception.desc&&
       x.moves.perception.desc.indexOf("專屬變形")<0)
      x.moves.perception.desc+="（感知格/F 觸發本武學專屬變形）";
  });
})();
/* ---------- 面板：全武學呼應表 ---------- */
function echoSectionHtml(){
  var arts=(typeof MA_ARTS!=="undefined")?MA_ARTS:[];
  var rows=arts.map(function(a){
    var e=ECHO[a.id]||{name:"—",desc:""};
    var gates=Object.keys(GATE_LABEL).filter(function(k){
      return k.indexOf(a.id+"|")===0;}).map(function(k){
      return GATE_LABEL[k];}).join("；")||"無條件派生";
    var forms=FORM[a.id]?Object.keys(FORM[a.id]).map(function(slot){
      return {light:"輕鏈",heavy:"重鏈",martial:"武鏈",special:"特鏈"}[slot]+
        ":"+({dash:"突進",sweep:"橫掃",quake:"震地",launch:"挑飛",proj:"彈道",
        backproj:"後撤彈道",pull:"聚怪",rootwave:"定身波",heal:"治療",
        teleport:"換位落背",pierce:"穿身",spin:"旋掃"}[FORM[a.id][slot]]||
        FORM[a.id][slot]);}).join(" "):"原派生內容＋呼應注入";
    return "<div><b>"+a.name+"</b>（"+e.name+"）<span>"+e.desc+
      "<br>閘門："+gates+"<br>形態："+forms+
      "<br>感知："+a.moves.perception.name+"（"+
      a.moves.perception.condition+"）專屬變形</span></div>";
  }).join("");
  return "<div class=\"build-sec echo-sec\"><h4>武學呼應 × 燕雲對齊"+
    "<small> S 閘門修復 · M 形態分化 · L 感知專屬</small></h4>"+
    "<p style=\"font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0\">"+
    "派生鏈條件閘門：狀態條件未滿時延續招弱化並明示條件，不再無條件開窗侵蝕感知/狀態；"+
    "通用延續招注入武學 ctx，派生命中餵本武學資源並上本武學狀態（同武學招式互相呼應）。"+
    "資源主動管理：業火/酩酊/鋒銳滿格儲存、派生窗再按引爆，天志/柔勁按住前方向手動花費。"+
    "dy 選道：E/K/←+K 派生執行前按住 W/S 換深度道；傘系空中按住空白撐傘緩墜、W/S 漂移。"+
    "感知逐套專屬變形（感知格或 F，通用版保底）；命中開放輕擊/搓招取消、揮空不開放；"+
    "派生鏈跨易武轉副武學延續招，鐵衣/脫手傘等維持物跨易武保留（春色/引魂傘分槽並存）。"+
    "鼠鼠跨武器輕擊協攻集火仇殺令；驚神江流單 Boss 雙軌計數可達。</p>"+
    "<div class=\"nx-grid\">"+rows+"</div></div>";
}
function appendEchoSection(){
  var box=document.querySelector("#modalBox");
  if(!box||box.querySelector(".echo-sec"))return;
  var div=document.createElement("div");
  div.innerHTML=echoSectionHtml();
  box.appendChild(div.firstChild);
}
if(typeof openMoveList==="function"){
  var prevMovesEcho=openMoveList;
  openMoveList=function(){prevMovesEcho();appendEchoSection();};
}
if(typeof openHelp==="function"){
  var prevHelpEcho=openHelp;
  openHelp=function(){prevHelpEcho();appendEchoSection();};
}
/* ---------- 驗證掛鉤 ---------- */
window.WUXIA_ECHO={
  audit:function(){
    return (typeof MA_ARTS!=="undefined"?MA_ARTS:[]).map(function(a){
      return{id:a.id,name:a.name,echo:(ECHO[a.id]||{}).name||null,
        feed:(ECHO[a.id]||{}).feed||null,
        gates:Object.keys(GATE_LABEL).filter(function(k){
          return k.indexOf(a.id+"|")===0;}).map(function(k){
          return{slot:k.split("|")[1],label:GATE_LABEL[k],
            ok:G?gateTest(a.id,k.split("|")[1]):null};}),
        forms:FORM[a.id]||null,
        lightFinal:!!LIGHT_FINAL[a.id],
        perception:a.moves.perception.name};
    });
  },
  gate:function(id,slot){
    var a=(typeof MA_BY_ID!=="undefined")?MA_BY_ID[id]:null;
    return a?gateState(a,slot):null;
  },
  state:function(){
    if(!G)return null;
    var a=art(),s=ST(),b=B2();
    return{art:a?a.id:null,chain:G._chain?{slot:G._chain.slot,
      name:G._chain.name,artId:G._chain.artId,via:G._chain.via,
      left:+(G._chain.until-G.time).toFixed(2)}:null,
      gate:a&&G._chain?gateState(a,G._chain.slot):null,
      echoWin:echoWin&&G.time<echoWin.until?{artId:echoWin.artId,
        slot:echoWin.slot,weak:echoWin.weak}:null,
      stored:{yehuo:s?s.res.yehuo:null,kuangyin:s?s.res.kuangyin:null,
        qiangshi:G.maRes?G.maRes.qiangshi:null,
        liufeng:s?s.res.liufeng:null,dew:s?s.res.dew:null,
        enzipai:s?s.res.enzipai:null,tianzhi:s?s.res.tianzhi:null},
      forms:{yehuo:b.yehuoFormT||0,mingding:b.mingdingT||0,
        fengrui:MB().fengruiT||0,iron:!!(window.KG&&KG.ironOn),
        rat:b.ratT||0,umbrella:b.umbrellaKind||null,
        umbrella2:G._echoUmb2?G._echoUmb2.kind:null},
      pools:{dao:daoPool(),war:warPool()},
      percept:a&&typeof hbPerceptState==="function"?
        hbPerceptState(a):null};
  }
};
})();
