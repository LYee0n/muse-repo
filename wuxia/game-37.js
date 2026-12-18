
/* ================= 新詞條擴充 × 仿生複製（AFFIX_OPPORTUNITIES 30 條＋動物家族） =================
   30 條全實作：第 1 條行雲步＝既有邊攻擊邊移動（邊戰移形訣／裝備詞條，
   面板標明來源），其餘 29 條為新裝備詞條（質變解鎖＋量隨稀有度成長，
   生成於稀有以上裝備／武器，兵器庫可定向購）。
   仿生複製家族：複製動物能力（虎撲／鶴翔／蛇行／熊抱／鷹眼／龜息／
   猿躍／狼群）＋影獸複製招式（動物影延遲重演你的揮擊形態）；
   湊滿 3 種仿生小共鳴 +10%，5 種五禽共鳴 +20% 且影獸每 2 揮複製。
   防無限連：連環訣只開一層三段鏈（冷卻 4 秒）、變招冷卻 3 秒、
   影獸不複製自身、借力／破架追加傷害不遞迴觸發。 */
(function(){
"use strict";
/* [key, 名, 分組, lo, hi, 單位, 說明, min稀有, 權重, inv(越小越好)] */
var DEFS=[
["taxue","踏雪無痕","位移",.45,.85,"%","位移/瞬移穿敵，原地殘影延遲一擊（殘影傷害比例）",1,1],
["lingkong","凌空借力","浮空",2.4,1.2,"s","空中命中重置二段跳（重置冷卻）",1,1,1],
["zhuixing","墜星","浮空",.6,1.2,"x","空中墜砸/高速落地，落地範圍／傷害隨墜落高度成長（倍率）",1,1],
["xushi","蓄勢分段","蓄力",.35,.65,"%","重擊/武器蓄力鬆開只耗一檔，餘檔保留下次蓄力（保留比例）",1,1],
["lianhuan","連環訣·派生三段","派生鏈",.9,1.5,"s","派生延續招命中再開一層派生窗（三段鏈，窗口長度；冷卻 4 秒防無限連）",2,.8],
["bianzhao","變招","派生鏈",.15,.40,"%","派生窗內按重擊／武學／特殊鍵改延續招形態（震地／突進／落背，變招增傷；冷卻 3 秒）",2,.8],
["jieli","借力打力","卸勢",.5,1.0,"%","卸勢成功把敵招傷害存為下一擊加成（儲存比例）",1,1],
["kongmen","空門","卸勢",.25,.45,"s","衝刺／位移／高速移動中可卸勢（滑步卸勢窗）",1,1],
["cangfeng","藏鋒","易武",.3,.8,"%","易武入場首招必暴並附流血（暴傷／流血量成長）",1,1],
["shuangchi","雙持架勢","易武",3,5.5,"s","易武後副武器自動補刀（持續時間）",2,.7],
["xianji","先機","感知",30,16,"","感知窗可主動開啟：無窗時按 F 耗內力開感知（消耗內力）",1,1,1],
["yuqi","御器","召喚脫手",90,170,"","脫手傘/水人/幻影/鼠鼠可用方向鍵微調位置（微調速度）",1,.8],
["qiling","器靈","召喚脫手",.8,1.5,"x","脫手物（傘/水人/幻影/鼠鼠）結束時自爆並回斬一擊（結束一擊倍率）",1,.8],
["yichuan","疫傳","異常",.5,.9,"%","異常敵死亡傳染同異常給鄰近敵（層數保留比例）",1,1],
["shiyi","噬異常","異常",2,5,"","命中異常敵回內力，異常種類越多回越多（每種回復）",1,1],
["saotang","掃堂擴散","範圍",24,52,"","範圍招 dy 掃掠加寬並自動朝敵群深度選向（加寬量）",1,1],
["yubo","餘波","範圍",2.5,4.5,"s","範圍招命中後地面留持續傷害區（持續時間）",1,.9],
["pozhan","破綻","式部位",.04,.09,"%","連續命中同高度部位（上/中/下/浮空）疊破綻增傷，換部位清層（每層增傷，上限 5 層）",1,1],
["bianshi","變式","式部位",.12,.30,"%","輕擊中按住 W 跳下一段、S 跳回上一段選式（跳段增傷）",1,.9],
["juexue","絕學餘韻","絕學",4,7,"s","絕學後招式附絕學屬性（燃燒＋增傷，持續時間）",2,.8],
["niliu","逆流","資源",.5,1.0,"%","戰鬥中內力溢出轉護盾而非浪費（轉換率；脫戰不生盾）",1,.9],
["jifengCancel","疾風取消","取消窗",.18,.38,"%","命中取消窗提前，連段節奏加快（後搖縮短比例，上限 45%）",1,1],
["jianhua","簡化搓招","搓招",.55,.80,"%","搓招簡化為方向＋單鍵（W/S+J、後+K），獎勵保留比例",1,.8],
["jifengbu","疾風步","衝刺",380,560,"","衝刺穿敵且衝刺攻擊附浮空（浮空力）",1,1],
["huixuan","回旋","投射",.5,.85,"%","投射物命中／結束後回返再打一次（回返傷害比例）",1,.9],
["dingshen","定身連鎖","控制",130,210,"","控制命中時鄰近敵同受短控制（擴散範圍）",1,.9],
["yiliao","溢療轉攻","治療",.5,1.0,"%","治療溢出轉下一擊增傷（轉換率）",1,.8],
["chujue","處決連環","處決",1.2,2.0,"s","處決成功立即開感知窗（窗口長度）",1,.9],
["pojia","破架","架勢",.35,.70,"%","架勢傷害溢出轉真傷（轉換率）",1,1],
/* ---- 仿生複製家族 ---- */
["hu","虎撲","仿生複製",.25,.55,"%","複製虎撲：衝刺攻擊增傷、附流血與擊退（增傷）",1,.7],
["he","鶴翔","仿生複製",.35,.65,"%","複製鶴翔：空中滑翔緩墜，滯空連段更久（緩墜比例）",1,.7],
["she","蛇行","仿生複製",2.5,4.5,"s","複製蛇行：位移穿敵留下毒痕，穿過的敵人中毒（中毒時間）",1,.7],
["xiong","熊抱","仿生複製",.9,1.6,"x","複製熊抱：每 6 次近戰命中擒拿扯近、定身並大削架勢（擒拿倍率）",2,.6],
["ying","鷹眼","仿生複製",.06,.14,"%","複製鷹眼：暴擊提升，卸勢感知窗延長（暴擊）",1,.7],
["gui","龜息","仿生複製",1.5,3.5,"","複製龜息：格擋時回復氣血與內力、格擋承傷降低（每秒回復）",1,.7],
["yuan","猿躍","仿生複製",.15,.35,"%","複製猿躍：跳躍更高，躍起後首擊增傷（增傷）",1,.7],
["yingshou","影獸·複製招式","仿生複製",.4,.7,"%","召喚動物影複製你的招式：每 3 揮獸影延遲重演同形態（複製威力）",2,.6],
["lang","狼群","仿生複製",.7,1.2,"x","複製狼群：斬敵召狼影撲擊最近敵人（撲擊倍率）",1,.7]
];
var BYK={};DEFS.forEach(function(d){BYK[d[0]]={k:d[0],name:d[1],group:d[2],lo:d[3],hi:d[4],
 unit:d[5],desc:d[6],min:d[7],w:d[8],inv:!!d[9],
 animal:d[2]==="仿生複製"};});
function fmt(def,v){
 if(def.unit==="%")return Math.round(v*100)+"%";
 if(def.unit==="s")return v.toFixed(1)+" 秒";
 if(def.unit==="x")return "×"+v.toFixed(2);
 return ""+Math.round(v);
}
function genVal(def,rarity){var r=Math.min(1,(rarity||0)/4);
 return def.lo+(def.hi-def.lo)*r;}
function affixText(a){var d=BYK[a.k];return d?("詞條「"+d.name+" "+fmt(d,a.v)+"」"):"";}
/* ---------- 生成：稀有以上裝備／武器帶新詞條 ---------- */
function ensureAffixes(item){
 if(!item||item.nxAffixes)return item;
 var rarity=item.rarity||0;
 var n=rarity>=3?2:rarity>=1?1:0;
 item.nxAffixes=[];var used={};
 for(var i=0;i<n;i++){
  var pool=DEFS.filter(function(d){return rarity>=d[7]&&!used[d[0]];});
  if(!pool.length)break;
  var total=0;pool.forEach(function(d){total+=d[8];});
  var roll=Math.random()*total,def=pool[0];
  for(var j=0;j<pool.length;j++){roll-=pool[j][8];if(roll<=0){def=pool[j];break;}}
  used[def[0]]=1;
  item.nxAffixes.push({k:def[0],v:genVal(BYK[def[0]],rarity)});
 }
 return item;
}
function scan(){if(!G)return;
 if(G.gearBag)G.gearBag.forEach(ensureAffixes);
 if(G.inventory)G.inventory.forEach(ensureAffixes);}
function equippedGear(){
 if(!G||!G.gearBag||!G.gearEq)return[];
 return Object.keys(G.gearEq).map(function(s){
  return G.gearBag.find(function(i){return i.uid===G.gearEq[s];})||null;}).filter(Boolean);
}
/* ---------- 仿生寶石（鑲嵌路徑） ---------- */
var ANIMAL_GEMS=[
 ["nxhu","虎撲訣","hu",.30,"近戰"],["nxhe","鶴翔訣","he",.40,"浮空"],
 ["nxshe","蛇行訣","she",3,"位移"],["nxxiong","熊抱訣","xiong",1.0,"近戰"],
 ["nxying","鷹眼訣","ying",.08,"卸勢"],["nxgui","龜息訣","gui",2,"卸勢"],
 ["nxyuan","猿躍訣","yuan",.20,"位移"],["nxyingshou","影獸訣","yingshou",.45,"召喚"],
 ["nxlang","狼群訣","lang",.8,"召喚"]];
ANIMAL_GEMS.forEach(function(g){
 var def=BYK[g[2]];
 var mods={};mods["nx_"+g[2]]=g[3];
 if(typeof SUPPORT_TAGS!=="undefined")SUPPORT_TAGS[g[0]]=[g[4]];
 if(!SUPPORT_GEMS.some(function(x){return x.id===g[0];}))
  SUPPORT_GEMS.push({id:g[0],name:g[1],cat:"ying",rarity:"rare",mods:mods,
   desc:"仿生複製·質變："+def.desc+"（寶石等級量成長）",tags:[g[4]]});
 if(!RARE_SUPPORTS.some(function(x){return x.id===g[0];}))
  RARE_SUPPORTS.push(SUPPORT_GEMS.find(function(x){return x.id===g[0];}));
});
function activeSupports(){
 var out=[];if(!G)return out;
 var art=(typeof maCurArt==="function")?maCurArt():null;
 var inst=(typeof curInst==="function")?curInst():null;
 if(art&&G.artLoadouts&&G.artLoadouts[art.id])
  G.artLoadouts[art.id].support.forEach(function(g){
   if(g)out.push({gem:g,def:gemDef(g),scale:1+(g.level-1)*.18});});
 if(inst&&inst.sockets)inst.sockets.forEach(function(s){
  if(s.gem&&s.gem.kind==="support")
   out.push({gem:s.gem,def:gemDef(s.gem),
    scale:((typeof gemScale==="function")?gemScale(inst,s,s.gem):1)*(1+(s.gem.level-1)*.18)});});
 var free=inst&&(typeof freeSupportDef==="function")?freeSupportDef(inst):null;
 if(free)out.push({gem:null,def:free,scale:1+((inst.freeSupportLv||3)-1)*.18});
 return out;
}
/* ---------- 聚合 ---------- */
var cache={t:-9,st:null};
function stats(){
 if(!G)return{v:{},src:{},animals:0,resonance:false};
 if(cache.st&&G.time-cache.t<.25)return cache.st;
 scan();
 var v={},src={},bag={};
 function add(k,val,source){
  var def=BYK[k];if(!def||!val)return;
  if(!bag[k])bag[k]=[];
  bag[k].push(val);
  if(!src[k])src[k]=[];
  if(src[k].indexOf(source)<0)src[k].push(source);
 }
 equippedGear().concat((typeof curInst==="function"&&curInst())?[curInst()]:[])
 .forEach(function(item){
  (item.nxAffixes||[]).forEach(function(a){
   add(a.k,a.v,"裝備詞條「"+BYK[a.k].name+"」（"+item.name+"）");});
 });
 activeSupports().forEach(function(e){
  var m=(e.def&&e.def.mods)||{};
  Object.keys(m).forEach(function(mk){
   if(mk.indexOf("nx_")===0)add(mk.slice(3),m[mk]*e.scale,"寶石「"+e.def.name+"」");});
 });
 /* 聚合護欄：同名取高＋其餘溢出 25%（不再直接相加疊爆）；
    越小越好者取低＋其餘改善量 25% */
 Object.keys(bag).forEach(function(k){
  var def=BYK[k],list=bag[k].slice();
  if(def.inv){
   list.sort(function(a,b){return a-b;});
   var best=list[0],extra=0;
   for(var i=1;i<list.length;i++)extra+=Math.max(0,list[i]-best);
   v[k]=Math.max(def.hi*.65,best-extra*.25);
  }else{
   list.sort(function(a,b){return b-a;});
   var sum=0;
   for(var j=1;j<list.length;j++)sum+=list[j];
   v[k]=list[0]+sum*.25;
  }
 });
 var animals=DEFS.filter(function(d){return d[2]==="仿生複製"&&v[d[0]]>0;}).length;
 /* 五禽名實：3 種小共鳴 +10%，5 種才是五禽共鳴 +20%＋影獸每 2 揮；
    共鳴乘算在上限之前，最終值不破上限 */
 var resonance=animals>=5,miniResonance=animals>=3;
 if(miniResonance)DEFS.forEach(function(d){
  if(d[2]==="仿生複製"&&v[d[0]]&&!BYK[d[0]].inv)
   v[d[0]]*=resonance?1.2:1.1;});
 /* 全詞條上限防疊爆（傳奇滿值 hi 的 1.3 倍為天花板，百分比另封頂） */
 var CAPS={jifengCancel:.45,huixuan:.9,he:.8,yingshou:.85,hu:.8,
  taxue:.95,yichuan:.95,niliu:.95,jieli:1.2,yiliao:1.2,pojia:.9,
  xushi:.8,bianzhao:.55,cangfeng:1.0,bianshi:.4,yuan:.5,ying:.2,
  pozhan:.12,gui:5,shiyi:7,saotang:70,dingshen:280,yuqi:230,
  jifengbu:720,lianhuan:2.0,bian2:0};
 DEFS.forEach(function(d){
  var k=d[0];if(!v[k]||BYK[k].inv)return;
  var cap=CAPS[k]!=null?CAPS[k]:
   (BYK[k].unit==="%"?Math.min(.95,BYK[k].hi*1.3):BYK[k].hi*1.3);
  if(cap>0)v[k]=Math.min(v[k],cap);
 });
 var st={v:v,src:src,animals:animals,resonance:resonance,miniResonance:miniResonance};
 cache={t:G.time,st:st};
 return st;
}
function val(k){return stats().v[k]||0;}
function state(){
 if(!G._nx)G._nx={cd:{},swingCount:0,xiongCount:0,pozhanZone:-1,pozhanStack:0,
  stored:0,jieli:0,yiliaoBonus:0,cangfengUntil:0,shuangchiUntil:0,shuangchiT:0,
  juexueUntil:0,dashAtkUntil:0,yuanFlag:false,bianshiFlag:false,jianhuaUntil:0,
  inMelee:0,internal:0,peakZ:0,wasFall:false,umbT:0,umbX:0,umbY:0,shadowIdx:0,
  niliuShield:0,lastFloater:{}};
 return G._nx;
}
function ready(key,cd){var s=state();
 if(G.time<(s.cd[key]||0))return false;s.cd[key]=G.time+cd;return true;}
function note(key,x,y,text,color){
 var s=state();if(G.time-(s.lastFloater[key]||-9)<1.2)return;
 s.lastFloater[key]=G.time;floater(x,y,text,color||"#e8cf96",14);
}
/* ---------- 命中總掛鉤 ---------- */
var prevHit=hitEnemy;
hitEnemy=function(e,dmg,opts){
 opts=opts||{};
 if(!G||!e||e.hp<=0)return prevHit(e,dmg,opts);
 var s=state(),p=G.player,st=stats(),v=st.v;
 var pre={root:e.root||0,stun:e.stun||0,freeze:e.freeze||0};
 if(!s.internal&&!opts.nxExtra){
  /* 破綻：同段位連續命中疊層 */
  if(v.pozhan&&s.inMelee>0){
   /* 部位＝命中高度帶：浮空/上段（空中招）/下段（挑飛掃堂）/中段 */
   var zone=(e.z||0)>60?"air":p.z>40?"high":(opts.launch||0)>0?"low":"mid";
   if(zone===s.pozhanZone)s.pozhanStack=Math.min(5,s.pozhanStack+1);
   else{s.pozhanZone=zone;s.pozhanStack=0;}
   if(s.pozhanStack>0)dmg*=1+s.pozhanStack*v.pozhan;
  }
  if(v.cangfeng&&G.time<s.cangfengUntil){
   opts=Object.assign({},opts,{critForce:true});
   e.bleed=Math.max(e.bleed||0,2+v.cangfeng*3);
   s.cangfengUntil=0;note("cangfeng",p.x,p.y-70,"藏鋒·首招必暴！","#ffd76a");
  }
  if(v.ying&&Math.random()<v.ying)opts=Object.assign({},opts,{critForce:true});
  if(v.hu&&G.time<s.dashAtkUntil){
   dmg*=1+v.hu;e.bleed=Math.max(e.bleed||0,3);
   opts=Object.assign({},opts,{knock:(opts.knock||160)+280});
   note("hu",e.x,e.y-64,"虎撲！","#ffb59a");
  }
  if(v.jifengbu&&G.time<s.dashAtkUntil&&!e.boss){
   opts=Object.assign({},opts,{launch:Math.max(opts.launch||0,v.jifengbu)});
  }
  if(v.yuan&&s.yuanFlag){dmg*=1+v.yuan;s.yuanFlag=false;
   note("yuan",p.x,p.y-70,"猿躍首擊！","#a8d8c8");}
  if(v.bianshi&&s.bianshiFlag){dmg*=1+v.bianshi;s.bianshiFlag=false;}
  if(v.juexue&&G.time<s.juexueUntil){dmg*=1.15;e.burn=Math.max(e.burn||0,2.5);}
  if(G.time<s.jianhuaUntil&&v.jianhua){
   var csJ=(typeof comboEnsure==="function")?comboEnsure():null;
   if(csJ&&csJ.act&&csJ.act.kind==="command")dmg*=v.jianhua;
  }
  if(s.jieli>0){dmg+=s.jieli;
   note("jieli",e.x,e.y-70,"借力打力 +"+Math.round(s.jieli),"#7fd8b8");s.jieli=0;}
  if(s.yiliaoBonus>0){dmg+=s.yiliaoBonus;
   note("yiliao",e.x,e.y-70,"溢療轉攻 +"+Math.round(s.yiliaoBonus),"#9fd8ae");
   s.yiliaoBonus=0;}
 }
 var dealt=prevHit(e,dmg,opts);
 if(dealt>0){s.hitCount=(s.hitCount||0)+1;s.lastHitAt=G.time;}
 if(dealt>0&&!s.internal){
  /* 凌空借力 */
  if(v.lingkong&&p.z>12&&ready("lingkong",v.lingkong)){
   p.jumps=Math.min(p.jumps,1);p.airCombo=0;
   note("lingkong",p.x,p.y-76,"凌空借力·重置二段跳","#a8d8c8");
  }
  /* 噬異常 */
  if(v.shiyi){
   var kinds=(e.bleed>0||(e.bleedStacks||0)>0?1:0)+(e.poison>0?1:0)+
    (e.burn>0?1:0)+(e.freeze>0?1:0)+((e.shihun||0)>0||(e.luopoT||0)>0?1:0)+
    (e.root>0?1:0)+((e.slow||0)>0?1:0)+((e.vuln||0)>0?1:0)+
    ((e.armorBreak||0)>0?1:0)+((e.tauntT||0)>0?1:0)+((e.zhiguT||0)>0?1:0)+
    ((e.choushaT||0)>0?1:0)+((e.mark||0)>0||(e.maMark||0)>0?1:0)+
    (e.exhausted>0?1:0)+((e.stun||0)>0?1:0);
   if(kinds>0){p.inner=Math.min(maxInner(),p.inner+v.shiyi*kinds);
    G.jingqi=clamp(G.jingqi+v.shiyi*.6*kinds,0,100);}
  }
  /* 定身連鎖 */
  if(v.dingshen&&((e.root||0)>pre.root+.2||(e.stun||0)>pre.stun+.2||(e.freeze||0)>pre.freeze+.2)){
   G.enemies.forEach(function(o){
    if(o!==e&&o.hp>0&&dist(e,o)<v.dingshen){
     o.root=Math.max(o.root||0,.7*controlMult());
     note("dingshen",o.x,o.y-56,"定身連鎖","#c8bcf2");}});
  }
  /* 疾風取消 */
  if(v.jifengCancel&&s.inMelee>0&&p.atkCd>0&&
     s.jifengSwing!==s.swingSeq){
   s.jifengSwing=s.swingSeq;p.atkCd*=1-v.jifengCancel;}
  /* 熊抱 */
  if(v.xiong&&s.inMelee>0&&e.hp>0){
   s.xiongCount++;
   if(s.xiongCount>=6){s.xiongCount=0;
    var resist=e.boss?.2:e.elite?.5:1;
    e.vx+=signOf(p.x-e.x)*520*resist;e.vy+=(p.y-e.y)*4*resist;
    e.stun=Math.max(e.stun,.8*controlMult());
    s.internal++;hitEnemy(e,skillDmg(v.xiong),{posture:70,nxExtra:true});s.internal--;
    floater(e.x,e.y-72,"熊抱擒拿！","#e8cf96",17);}
  }
 }
 return dealt;
};
/* ---------- 揮擊：掃堂擴散／餘波／影獸複製 ---------- */
var prevSwing=meleeSwing;
meleeSwing=function(o){
 o=o||{};
 if(!G)return prevSwing(o);
 var s=state(),p=G.player,v=stats().v;
 var tags=o.tags||[];
 var isRange=tags.indexOf("範圍")>=0||(o.arc||0)>=130;
 if(v.saotang&&isRange&&!o.nxCopy){
  o=Object.assign({},o,{dySweep:(o.dySweep||0)+v.saotang});
  var near=G.enemies.filter(function(e){return e.hp>0&&Math.abs(e.x-p.x)<260;});
  if(near.length){
   var cy=near.reduce(function(a,e){return a+e.y;},0)/near.length;
   p.y=beltY(p.y+clamp(cy-p.y,-v.saotang*.7,v.saotang*.7));}
 }
 s.inMelee++;s.swingSeq=(s.swingSeq||0)+1;
 var hits=prevSwing(o);
 s.inMelee--;
 if(hits>0&&v.yubo&&isRange&&!o.nxCopy&&ready("yubo",1.6)){
  G.zones.push({x:p.x+(p.faceSign||1)*70,y:p.y,r:120,t:v.yubo,kind:"poison",
   tick:0,mult:.8});
  note("yubo",p.x,p.y-66,"餘波·地面持續區","#c9b18c");
 }
 /* 影獸複製招式：動物影重演同形態（不複製自身） */
 if(v.yingshou&&!o.nxCopy&&tags.indexOf("近戰")>=0){
  s.swingCount++;
  var every=stats().resonance?2:3;
  if(s.swingCount%every===0){
   var names=["虎影","鶴影","蛇影","熊影","狼影"];
   var nm=names[s.shadowIdx++%names.length];
   var copy=Object.assign({},o,{dmgMult:(o.dmgMult||1)*v.yingshou,
    nxCopy:true,fxKind:"derive",fxPower:.4});
   var ox=p.x,oy=p.y,sg=p.faceSign||1;
   G.pending.push({t:.28,fn:function(){
    if(!G||G.dead)return;
    if(typeof ghostAt==="function")ghostAt(ox-sg*40,oy,p.z,sg);
    meleeSwing(copy);
    floater(ox,oy-78,nm+"複製招式！","#c8bcf2",15);}});
  }
 }
 return hits;
};
/* ---------- 位移：踏雪／蛇行／空門／虎撲窗 ---------- */
var prevDash=dashBelt;
dashBelt=function(dx,dyDepth,invuln){
 if(!G)return prevDash(dx,dyDepth,invuln);
 var s=state(),p=G.player,v=stats().v;
 var ox=p.x,oy=p.y;
 var r=prevDash(dx,dyDepth,invuln);
 var moved=Math.hypot(p.x-ox,(p.y-oy)*2);
 if(moved>80){
  s.dashAtkUntil=G.time+.7;
  if(v.kongmen)p.deflectT=Math.max(p.deflectT,v.kongmen);
  if(v.taxue&&ready("taxue",1.4)){
   if(typeof ghostAt==="function")ghostAt(ox,oy,p.z,p.faceSign);
   G.pending.push({t:.35,fn:function(){
    if(!G||G.dead)return;
    aoeHit(ox,oy,110,v.taxue,{posture:30,knock:220});
    floater(ox,oy-60,"踏雪無痕·殘影一擊","#cfe3d8",14);}});
  }
  if(v.she&&ready("she",.8)){
   G.enemies.forEach(function(e){
    if(e.hp<=0)return;
    var d=(typeof pointSegDist==="function")?pointSegDist(e.x,e.y,ox,oy,p.x,p.y):999;
    if(d<58){e.poison=Math.max(e.poison||0,v.she);
     note("she",e.x,e.y-58,"蛇行毒痕","#6fae8e");}});
  }
 }
 return r;
};
/* ---------- 卸勢：借力／鷹眼 ---------- */
var prevDamage=damagePlayer;
damagePlayer=function(amount,opts){
 if(!G)return prevDamage(amount,opts);
 var v=stats().v,p=G.player;
 if(v.gui&&p.blocking)amount*=.75;
 var r=prevDamage(amount,opts);
 if(r==="deflect"){
  if(v.jieli){var s=state();
   s.jieli=Math.min(220,s.jieli+amount*v.jieli);
   note("jieliStore",p.x,p.y-78,"借力儲存 "+Math.round(s.jieli),"#7fd8b8");}
  if(v.ying)G.perceptWindow=Math.max(G.perceptWindow,1.6+v.ying*6);
 }
 return r;
};
/* ---------- 破架 ---------- */
var prevPosture=postureHit;
postureHit=function(e,amount){
 if(!G||!e)return prevPosture(e,amount);
 var v=stats().v,s=state();
 var before=e.posture;
 var r=prevPosture(e,amount);
 if(v.pojia&&before>0&&amount>before&&e.hp>0&&!s.internal){
  var over=(amount-before)*v.pojia;
  s.internal++;hitEnemy(e,over,{ignoreDef:true,noCrit:true,nxExtra:true});s.internal--;
  note("pojia",e.x,e.y-70,"破架真傷 +"+Math.round(over),"#ffd76a");
 }
 return r;
};
/* ---------- 擊殺：疫傳／狼群 ---------- */
var prevKill=killEnemy;
killEnemy=function(e){
 if(!G||!e)return prevKill(e);
 var v=stats().v;
 var status={bleed:e.bleed||0,poison:e.poison||0,burn:e.burn||0};
 var ex=e.x,ey=e.y;
 var r=prevKill(e);
 if(v.yichuan&&(status.bleed>0||status.poison>0||status.burn>0)){
  G.enemies.forEach(function(o){
   if(o!==e&&o.hp>0&&Math.hypot(o.x-ex,(o.y-ey)*2.2)<190){
    if(status.bleed>0)o.bleed=Math.max(o.bleed||0,status.bleed*v.yichuan);
    if(status.poison>0)o.poison=Math.max(o.poison||0,status.poison*v.yichuan);
    if(status.burn>0)o.burn=Math.max(o.burn||0,status.burn*v.yichuan);
    note("yichuan",o.x,o.y-58,"疫傳","#6fae8e");}});
 }
 if(v.lang){
  var n=(typeof nearestEnemy==="function")?nearestEnemy(420):null;
  if(n&&n.hp>0){
   if(typeof ghostAt==="function")ghostAt(ex,ey,0,signOf(n.x-ex));
   G.pending.push({t:.22,fn:function(){
    if(n.hp>0){hitEnemy(n,skillDmg(v.lang),{knock:300,posture:36,nxExtra:true});
     floater(n.x,n.y-66,"狼影撲擊！","#c8bcf2",15);}}});
  }
 }
 return r;
};
/* ---------- 易武：藏鋒／雙持 ---------- */
var prevSwap=swapWeapon;
swapWeapon=function(){
 var before=G?G.activeSlot:null;
 var r=prevSwap();
 if(G&&before!==null&&G.activeSlot!==before){
  var v=stats().v,s=state();
  if(v.cangfeng)s.cangfengUntil=G.time+3;
  if(v.shuangchi){s.shuangchiUntil=G.time+v.shuangchi;s.shuangchiT=.3;
   note("shuangchi",G.player.x,G.player.y-80,"雙持架勢·副武器補刀","#e8cf96");}
 }
 return r;
};
/* ---------- 蓄勢分段（重擊＋武器蓄力技） ---------- */
if(typeof releaseWeaponCharge==="function"){
 var prevReleaseWeaponNx=releaseWeaponCharge;
 releaseWeaponCharge=function(){
  if(!G||!G.charge)return prevReleaseWeaponNx();
  var v=stats().v,s=state(),t=G.charge.t;
  var r=prevReleaseWeaponNx();
  if(v.xushi&&t>=.5){
   s.stored=Math.min(.6,(t-.45)*v.xushi+.18);
   s.storedUntil=G.time+6;
   note("xushi",G.player.x,G.player.y-80,
    "蓄勢分段·保留 "+Math.round(s.stored*100)+"%","#ecd28a");
  }
  return r;
 };
}
var prevReleaseHeavy=releaseHeavy;
releaseHeavy=function(){
 if(!G||!G.heavyCharge)return prevReleaseHeavy();
 var v=stats().v,s=state(),t=G.heavyCharge.t;
 var r=prevReleaseHeavy();
 if(v.xushi&&t>=.5){
  s.stored=Math.min(.6,(t-.45)*v.xushi+.18);
  s.storedUntil=G.time+6;
  note("xushi",G.player.x,G.player.y-80,
   "蓄勢分段·保留 "+Math.round(s.stored*100)+"%","#ecd28a");
 }
 return r;
};
/* ---------- 派生鏈：連環三段／變招 ---------- */
function morphStrike(key){
 var v=stats().v,s=state(),p=G.player;
 if(!ready("bianzhao",3))return false;
 G._chain=null;G.deriveWindow=0;
 var sg=(typeof aimSign==="function")?aimSign():(p.faceSign||1);
 if(key==="heavy"){
  aoeHit(p.x,p.y,165,1.7*(1+v.bianzhao),{posture:64,knock:380,stun:.55});
  if(typeof groundRing==="function")groundRing(p.x,p.y,178,"#e0654a",.6,4.6);
  floater(p.x,p.y-72,"變招·震地形態！","#ffb59a",17);
 }else if(key==="special"){
  var tgt=(typeof nearestEnemy==="function")?nearestEnemy(460):null;
  if(typeof ghostAt==="function")ghostAt(p.x,p.y,p.z,sg);
  if(tgt){p.x=clampStageX(tgt.x+signOf(tgt.x-p.x||sg)*58);
   p.y=beltY(tgt.y);p.faceSign=signOf(tgt.x-p.x)||sg;
   p.face=p.faceSign>0?0:Math.PI;}
  else dashBelt(sg*190,0,.2);
  p.invuln=Math.max(p.invuln,.24);
  meleeSwing({angle:p.face,range:curWeapon().def.range+52,arc:96,
   dmgMult:1.9*(1+v.bianzhao),postureMult:1.8,flow:7,critForce:true,
   tags:["近戰","位移","派生"],fxKind:"derive",fxPower:.7,fxEmpowered:true});
  floater(p.x,p.y-72,"變招·落背形態！","#ffb59a",17);
 }else{
  dashBelt(sg*170,0,.2);
  meleeSwing({angle:sg>0?0:Math.PI,range:curWeapon().def.range+60,
   arc:80,dmgMult:1.85*(1+v.bianzhao),postureMult:1.8,flow:7,
   tags:["近戰","位移","派生"],fxKind:"derive",fxPower:.7,fxEmpowered:true});
  floater(p.x,p.y-72,"變招·突進形態！","#ffb59a",17);
 }
 p.atkCd=Math.max(p.atkCd,.32);
 return true;
}
function chainWrap(key,fn){
 return function(){
  if(!G||G.dead||G.paused)return fn.apply(null,arguments);
  var v=stats().v,s=state();
  var before=G._chain||null;
  var morphKey=key==="special"&&arguments[0]===1?"special":key;
  /* 變招：派生窗內按其他鍵（重擊／武學／特殊）改形態，輕擊不劫持連段 */
  if(before&&v.bianzhao&&
     (morphKey==="heavy"||morphKey==="martial"||morphKey==="special")&&
     before.slot!==morphKey&&G.time<before.until&&!before.nxLayer){
   if(morphStrike(morphKey))return true;
  }
  var hitsBefore=s.hitCount||0;
  var r=fn.apply(null,arguments);
  /* 連環訣：延續招「命中」才再開一層（揮空不開；延遲判定等彈道命中） */
  if(before&&!G._chain&&v.lianhuan&&!before.nxLayer&&
     G.time<before.until+.05){
   var openLayer=function(){
    if(!G||G.dead||G._chain)return;
    if((state().hitCount||0)<=hitsBefore)return;
    if(!ready("lianhuan",4))return;
    G._chain={slot:before.slot,key:before.key,artId:before.artId,
     name:"連環·"+before.name,fx:"custom",via:"custom",
     until:G.time+v.lianhuan,armedAt:G.time,nxLayer:2};
    G.deriveWindow=Math.max(G.deriveWindow,v.lianhuan);
    floater(G.player.x,G.player.y-92,
     "連環訣·三段鏈：再按 "+before.key,"#ffd76a",15);
   };
   if((s.hitCount||0)>hitsBefore)openLayer();
   else G.pending.push({t:.38,fn:openLayer});
  }
  return r;
 };
}
castMartial=chainWrap("martial",castMartial);
var prevStartHeavyNx=startHeavy;
startHeavy=chainWrap("heavy",function(){
 if(!G)return prevStartHeavyNx.apply(null,arguments);
 var v=stats().v,s=state(),p=G.player;
 /* 簡化搓招：後方向＋K 直接後撤反擊（獎勵打折） */
 if(v.jianhua&&!G.heavyCharge&&p.z<=12){
  var backHeld=(p.faceSign>0)?
   (input.keys["KeyA"]||input.keys["ArrowLeft"]):
   (input.keys["KeyD"]||input.keys["ArrowRight"]);
  if(backHeld&&ready("jianhua",1.4)&&typeof comboExecCommand==="function"){
   s.jianhuaUntil=G.time+1.2;
   floater(p.x,p.y-72,"簡化搓招·後撤反擊","#a8d8c8",14);
   return comboExecCommand("back");
  }
 }
 var before=G.heavyCharge;
 var r=prevStartHeavyNx.apply(null,arguments);
 /* 蓄勢分段：新蓄力帶入保留檔位 */
 if(!before&&G.heavyCharge&&s.stored>0&&G.time<(s.storedUntil||0)){
  G.heavyCharge.t=Math.max(G.heavyCharge.t,s.stored);
  floater(p.x,p.y-72,"蓄勢分段·帶入保留檔位","#ecd28a",14);
  s.stored=0;
 }
 return r;
});
var prevLightNx=lightAttack;
lightAttack=chainWrap("light",function(){
 if(!G)return prevLightNx.apply(null,arguments);
 var v=stats().v,s=state(),p=G.player;
 if(G.dashWindow>0)s.dashAtkUntil=G.time+.7; /* 疾風步／虎撲衝刺攻擊窗 */
 var up=input.keys["KeyW"]||input.keys["ArrowUp"];
 var down=input.keys["KeyS"]||input.keys["ArrowDown"];
 /* 變式：連段中按住 W 跳下一段、S 跳回上一段選式 */
 if(v.bianshi&&(up||down)&&p.comboT>0&&p.atkCd<=0&&p.z<=12){
  var artL=(typeof maCurArt==="function")?maCurArt():null;
  var lenL=artL&&artL.moves.light?artL.moves.light.length:3;
  p.comboStep=(p.comboStep+(up?1:lenL-1))%lenL;s.bianshiFlag=true;
  floater(p.x,p.y-72,"變式·"+(up?"跳下一段":"跳回上一段")+"選式！","#e8cf96",14);
 }
 /* 簡化搓招：方向＋J 直接出搓招（非連段中） */
 else if(v.jianhua&&(up||down)&&p.comboT<=0&&p.atkCd<=0&&
   ready("jianhua",1.4)&&typeof comboExecCommand==="function"){
  s.jianhuaUntil=G.time+1.2;
  floater(p.x,p.y-72,"簡化搓招·"+(up?"對空":"掃堂"),"#a8d8c8",14);
  return comboExecCommand(up?"anti":"low");
 }
 return prevLightNx.apply(null,arguments);
});
castSkill=chainWrap("special",castSkill);
var prevComboQueueNx=comboQueue;
comboQueue=function(kind,arg,label){
 var wrapped=chainWrap(kind,function(){return prevComboQueueNx(kind,arg,label);});
 return wrapped();
};
/* ---------- F：先機主動感知／處決連環 ---------- */
var prevDoDeriveNx=doDerive;
doDerive=function(){
 if(!G)return prevDoDeriveNx();
 var v=stats().v,p=G.player;
 var exhausted=G.enemies.some(function(e){return e.hp>0&&e.exhausted>0&&
  dist(p,e)<170;});
 if(!exhausted&&G.perceptWindow<=0&&!G._chain&&v.xianji){
  if(p.inner>=v.xianji){
   p.inner-=v.xianji;G.perceptWindow=1.6;
   floater(p.x,p.y-80,"先機·主動感知！（耗內力 "+Math.round(v.xianji)+"）",
    "#7fd8b8",16);
   if(typeof airRing==="function")airRing(p.x,p.y,p.z+60,80,"#7fd8b8",.55);
   updateHud();return true;
  }
  toast("先機：內力不足（需 "+Math.round(v.xianji)+"）主動開感知窗。");
  return false;
 }
 var exBefore=G.enemies.filter(function(e){return e.hp>0&&e.exhausted>0;})
  .map(function(e){return{e:e,hp:e.hp};});
 var r=prevDoDeriveNx();
 var exSuccess=exBefore.some(function(x){
  return x.e.hp<=0||x.hp-x.e.hp>maxHp()*.25;});
 if(exhausted&&exSuccess&&v.chujue){
  G.perceptWindow=Math.max(G.perceptWindow,v.chujue);
  G.deriveWindow=Math.max(G.deriveWindow,1.2);
  floater(p.x,p.y-88,"處決連環·感知窗開啟！","#ff7a5c",16);
 }
 return r;
};
/* ---------- 絕學餘韻／溢療轉攻／猿躍 ---------- */
/* castUlt 原在絕學 IIFE 內，靠 window.castUlt 匯出才引用得到
   （舊碼無匯出，typeof 永遠落空、餘韻從未觸發）；覆寫 window
   屬性，絕學層內部呼叫點委派到此包裹版。呼叫原版時設
   _castUltDelegating 防原版入口委派回來遞迴。 */
if(typeof castUlt==="function"){
 var prevUltNx=castUlt;
 castUlt=function(){
  var ultSt0=window.WUXIA_ULT?WUXIA_ULT.state():null;
  var casts0=ultSt0?ultSt0.casts:0;
  window._castUltDelegating=true;
  var r;try{r=prevUltNx.apply(null,arguments);}
  finally{window._castUltDelegating=false;}
  var ultSt1=window.WUXIA_ULT?WUXIA_ULT.state():null;
  /* 只認真施放（casts 增加）：演出中再按是跳過演出（同回 true），
     不得重複觸發／刷新餘韻窗 */
  var realCast=ultSt1?ultSt1.casts>casts0:!!r;
  if(r&&realCast&&G&&val("juexue")){
   state().juexueUntil=G.time+val("juexue");
   floater(G.player.x,G.player.y-104,"絕學餘韻·招式附絕學屬性","#ffd76a",15);
  }
  return r;
 };
}
var prevPotionNx=usePotion;
usePotion=function(){
 if(!G)return prevPotionNx();
 var v=val("yiliao"),p=G.player;
 var potionsBefore=G.potions,hpBefore=p.hp;
 var r=prevPotionNx();
 /* 只有真的耗掉一瓶藥才轉溢療：滿血按藥不耗藥，不得累加增傷；
    累計上限＝一瓶全溢出量，連喝多瓶也不能無限疊下一擊 */
 if(v&&G.potions<potionsBefore){
  var overflow=Math.max(0,maxHp()*.42-(maxHp()-hpBefore));
  if(overflow>0){
   var cap=maxHp()*.42*v,s=state();
   s.yiliaoBonus=Math.min(cap,s.yiliaoBonus+overflow*v);
   floater(p.x,p.y-80,"溢療轉攻·下一擊 +"+Math.round(s.yiliaoBonus),
    "#9fd8ae",15);
  }
 }
 return r;
};
var prevJumpNx=doJump;
doJump=function(){
 if(!G)return prevJumpNx();
 var p=G.player,vz0=p.vz,z0=p.z;
 var r=prevJumpNx();
 if(val("yuan")&&p.vz>vz0&&p.vz>200){
  p.vz*=1+val("yuan")*.45;state().yuanFlag=true;
 }
 return r;
};
/* ---------- 回旋投射 ---------- */
var prevSpawnProjNx=spawnProj;
spawnProj=function(o){
 var pr=prevSpawnProjNx(o);
 if(G&&pr&&pr.friendly&&!(o&&o.nxReturned)&&val("huixuan"))
  pr.nxReturn=val("huixuan");
 return pr;
};
/* ---------- 更新：雙持／御器／器靈／逆流／龜息／鶴翔／墜星／回旋 ---------- */
var prevUpdateNx=update;
update=function(dt){
 var s=G?state():null;
 var fallBefore=G?!!G.player.fallAtk:false;
 var zBefore=G?G.player.z:0;
 /* 回旋：先記下更新前的投射物——非穿透投射命中即被移除，
    更新後再掃 G.projs 永遠看不到它 */
 var projsBefore=(G&&G.projs)?G.projs.slice():[];
 var posBefore=G?{x:G.player.x,y:G.player.y,area:G.areaIdx}:null;
 prevUpdateNx(dt);
 if(!G||G.dead||G.paused)return;
 var p=G.player,v=stats().v;
 if(G.comboTimer<=0){s.pozhanStack=0;s.pozhanZone=-1;}
 /* 踏雪：瞬移/換位（直接改座標、不經 dashBelt）也留殘影一擊 */
 if(v.taxue&&posBefore&&posBefore.area===G.areaIdx&&
    Math.hypot(p.x-posBefore.x,(p.y-posBefore.y)*2)>170&&
    ready("taxue",1.4)){
  var tx0=posBefore.x,ty0=posBefore.y;
  if(typeof ghostAt==="function")ghostAt(tx0,ty0,p.z,p.faceSign);
  G.pending.push({t:.35,fn:function(){
   if(!G||G.dead)return;
   aoeHit(tx0,ty0,110,v.taxue,{posture:30,knock:220});
   floater(tx0,ty0-60,"踏雪無痕·殘影一擊","#cfe3d8",14);}});
 }
 /* 空門：衝刺窗/高速移動全程可卸勢，不只 dash 落點後一瞬 */
 if(v.kongmen&&(G.dashWindow>0||Math.abs(p.vx||0)>260||
    G.time<s.dashAtkUntil))
  p.deflectT=Math.max(p.deflectT,v.kongmen*.6);
 /* 雙持架勢：副武器自動補刀 */
 if(v.shuangchi&&G.time<s.shuangchiUntil){
  s.shuangchiT-=dt;
  if(s.shuangchiT<=0){
   s.shuangchiT=.55;
   var otherUid=G.activeSlot===1?G.equippedUid:G.subUid;
   var other=G.inventory.find(function(i){return i.uid===otherUid;});
   if(other&&typeof WBY!=="undefined"&&WBY[other.wid]){
    meleeSwing({angle:p.faceSign>0?0:Math.PI,weaponDef:WBY[other.wid],
     range:WBY[other.wid].range+10,arc:WBY[other.wid].arc,dmgMult:.45,
     flow:2,tags:["近戰"],fxKind:"swap",fxStep:1,nxCopy:true});
    note("shuangchiHit",p.x,p.y-84,"副武器補刀","#e8cf96");
   }
  }
 }
 /* 御器／器靈：全部維持物（脫手傘/水人/幻影傘/鼠鼠），不只傘 */
 var buff=G.ma2&&G.ma2.buff;
 var maintains=[];
 if(buff){
  if(buff.umbrellaT>0)maintains.push({kind:"umbrella",t:buff.umbrellaT,
   get x(){return buff.umbrellaX;},set x(vv){buff.umbrellaX=vv;},
   get y(){return buff.umbrellaY;},set y(vv){buff.umbrellaY=vv;}});
  if(buff.waterManT>0)maintains.push({kind:"waterMan",t:buff.waterManT,
   get x(){return buff.waterManX;},set x(vv){buff.waterManX=vv;},
   get y(){return buff.waterManY;},set y(vv){buff.waterManY=vv;}});
  if(G.ma2.phantom)maintains.push({kind:"phantom",t:G.ma2.phantom.t||1,
   get x(){return G.ma2.phantom.x;},set x(vv){G.ma2.phantom.x=vv;},
   get y(){return G.ma2.phantom.y;},set y(vv){G.ma2.phantom.y=vv;}});
  if(buff.ratT>0&&G._ratPos)maintains.push({kind:"rat",t:buff.ratT,
   get x(){return G._ratPos.x;},set x(vv){G._ratPos.x=vv;},
   get y(){return G._ratPos.y;},set y(vv){G._ratPos.y=vv;}});
 }
 if(v.yuqi&&maintains.length){
  var mx=(input.keys["KeyD"]||input.keys["ArrowRight"]?1:0)-
         (input.keys["KeyA"]||input.keys["ArrowLeft"]?1:0);
  var my=(input.keys["KeyS"]||input.keys["ArrowDown"]?1:0)-
         (input.keys["KeyW"]||input.keys["ArrowUp"]?1:0);
  if(mx||my)maintains.forEach(function(m){
   m.x=clampStageX(m.x+mx*v.yuqi*dt);
   m.y=beltY(m.y+my*v.yuqi*.55*dt);
   note("yuqi",m.x,m.y-84,"御器微調","#c8bcf2");
  });
 }
 if(!s.maintainPrev)s.maintainPrev={};
 maintains.forEach(function(m){
  s.maintainPrev[m.kind]={x:m.x,y:m.y,t:m.t};});
 Object.keys(s.maintainPrev).forEach(function(kind){
  var prev=s.maintainPrev[kind];
  var alive=maintains.some(function(m){return m.kind===kind;});
  if(!alive&&prev.t>0){
   if(v.qiling){
    aoeHit(prev.x,prev.y,140,v.qiling,{posture:50,knock:320});
    if(typeof groundRing==="function")
     groundRing(prev.x,prev.y,150,"#c8bcf2",.6,4.4);
    spawnProj({x:prev.x,y:prev.y,vx:signOf(p.x-prev.x||1)*720,vy:0,r:12,
     life:.7,z:52,dmg:skillDmg(v.qiling*.7),kind:"swordqi",pierce:true,
     posture:30,nxReturned:true});
    floater(prev.x,prev.y-76,"器靈·自爆回斬！","#c8bcf2",16);
   }
   delete s.maintainPrev[kind];
  }
 });
 /* 逆流：內力溢出轉護盾 */
 if(v.niliu&&p.inner>=maxInner()-.5&&
    G.time-(s.lastHitAt||-9)<4&&
    G.enemies.some(function(e){return e.hp>0&&dist(p,e)<460;})){
  if(!G.maBuff)G.maBuff={shieldT:0,shieldAmt:0};
  var cap=40+40*v.niliu;
  if((G.maBuff.shieldAmt||0)<cap){
   G.maBuff.shieldAmt=Math.min(cap,(G.maBuff.shieldAmt||0)+dt*9*v.niliu);
   G.maBuff.shieldT=Math.max(G.maBuff.shieldT||0,3);
   note("niliu",p.x,p.y-84,"逆流·溢出轉護盾","#8fc7dd");
  }
 }
 /* 龜息：格擋回復 */
 if(v.gui&&p.blocking&&p.stagger<=0){
  p.hp=Math.min(maxHp(),p.hp+v.gui*dt);
  p.inner=Math.min(maxInner(),p.inner+v.gui*1.6*dt);
 }
 /* 鶴翔滑翔（落下攻擊除外） */
 if(v.he&&p.z>20&&p.vz<0&&!p.fallAtk)
  p.vz=Math.max(p.vz,-620*(1-v.he));
 /* 墜星：墜砸/空中重擊/高速落地皆結算墜高 */
 if(p.z>0)s.peakZ=Math.max(s.peakZ||0,p.z,zBefore);
 if(zBefore>0&&p.z<=0&&v.zhuixing&&(s.peakZ||0)>90&&
    (fallBefore||p.fallAtk||(s.peakZ||0)>170)){
  var h=s.peakZ;
  aoeHit(p.x,p.y,90+h*v.zhuixing*.35,.8+(h/300)*v.zhuixing,
   {posture:56,knock:380,stun:.5,groundOnly:true});
  if(typeof groundRing==="function")
   groundRing(p.x,p.y,110+h*v.zhuixing*.4,"#ecd28a",.65,5);
  floater(p.x,p.y-72,"墜星！（墜高 "+Math.round(h)+"）","#ffd76a",17);
  s.peakZ=0;
 }
 if(p.z<=0&&!p.fallAtk)s.peakZ=0;
 /* 回旋：投射命中或自然結束後回返再打一次。
    pr.life 是總時長、pr.t 是已飛時間，剩餘＝life-t（舊碼誤用 life
    當剩餘，未命中永不回返）；命中判定含本幀已被移除的投射物。
    節流 .45 秒，擋下的回返排隊補發，不直接吞掉。 */
 if(v.huixuan&&G.projs){
  if(!s.huixuanQueue)s.huixuanQueue=[];
  var seen=new Set(),cands=[];
  projsBefore.concat(G.projs).forEach(function(pr){
   if(!seen.has(pr)){seen.add(pr);cands.push(pr);}});
  cands.forEach(function(pr){
   if(!pr.nxReturn||pr.nxDone)return;
   var hit=pr.hitSet&&pr.hitSet.size>0;
   var ended=(pr.t||0)>=(pr.life||0)-.06;
   if(!hit&&!ended)return;
   pr.nxDone=true;
   /* 命中回返從命中敵中心出發：從命中點邊緣朝玩家飛會直接
      離開判定圈、打不到原目標（回返再打一次落空） */
   var hitE=hit?pr.hitSet.values().next().value:null;
   s.huixuanQueue.push({x:hitE?hitE.x:pr.x,y:hitE?hitE.y:pr.y,
    r:pr.r,z:pr.z||52,
    dmg:(pr.dmg||skillDmg(1))*pr.nxReturn,kind:pr.kind||"swordqi",
    expire:G.time+.7});
  });
  s.huixuanQueue=s.huixuanQueue.filter(function(q){
   return G.time<=q.expire;});
  while(s.huixuanQueue.length&&ready("huixuan",.45)){
   var q=s.huixuanQueue.shift();
   spawnProj({x:q.x,y:q.y,vx:signOf(p.x-q.x||1)*740,
    vy:clamp((p.y-q.y)*2,-80,80),r:q.r,life:.65,z:q.z,
    dmg:q.dmg,kind:q.kind,pierce:true,posture:24,nxReturned:true});
   note("huixuan",q.x,q.y-56,"回旋回返！","#a8d8c8");
  }
 }
};
/* ---------- HUD 行 ---------- */
var prevHudNx=updateHud;
updateHud=function(){
 prevHudNx();
 if(!G)return;
 var line=document.querySelector("#nxLine");
 if(!line){
  var anchor=document.querySelector("#cfLine")||
   document.querySelector("#styleLine");
  if(!anchor)return;
  line=document.createElement("div");line.id="nxLine";
  anchor.parentNode.insertBefore(line,anchor.nextSibling);
 }
 var st=stats(),s=state();
 var cf=(window.WUXIA_CHARGE_FLOAT&&WUXIA_CHARGE_FLOAT.stats())||{};
 var active=DEFS.filter(function(d){return st.v[d[0]]>0;});
 var names=active.map(function(d){return BYK[d[0]].name;});
 if(cf.atkMove>0)names.unshift("行雲步");
 /* 分母與面板一致：行雲步＋38 條＝39；直接列生效詞條名 */
 var parts=["詞條 <b>"+names.length+"</b>/39 生效"+
  (names.length?"："+names.join("、"):"")];
 if(st.animals)parts.push("仿生 "+st.animals+" 種"+
  (st.resonance?"·<b>五禽共鳴</b>（+20%）":
   st.miniResonance?"·小共鳴（+10%，5 種五禽）":"（3 種小共鳴/5 種五禽）"));
 if(s.jieli>0)parts.push("借力儲存 "+Math.round(s.jieli));
 if(s.stored>0)parts.push("蓄勢保留 "+Math.round(s.stored*100)+"%");
 if(G._chain&&G._chain.nxLayer)parts.push("連環三段鏈待觸發");
 var html=parts.join(" · ");
 if(line.innerHTML!==html)line.innerHTML=html;
};
/* ---------- 面板 ---------- */
function sectionHtml(){
 var st=stats();
 var cf=(window.WUXIA_CHARGE_FLOAT&&WUXIA_CHARGE_FLOAT.stats())||{};
 var rows=[];
 rows.push("<div><b>1. 行雲步</b>（位移）<span>攻擊中方向鍵可移動——既有詞條："+
  (cf.atkMove>0?"<b>已生效 "+Math.round(cf.atkMove*100)+"%</b>（"+
   ((cf.sources&&cf.sources.atkMove)||[]).join("、")+"）":
   "未生效，寶石「邊戰移形訣」或裝備詞條「邊攻擊邊移動」取得，量成長 40%→69%")+
  "</span></div>");
 DEFS.forEach(function(d,i){
  var def=BYK[d[0]],owned=st.v[d[0]]>0;
  rows.push("<div><b>"+(i+2)+". "+def.name+"</b>（"+def.group+"）<span>"+
   def.desc+"。"+
   (owned?"<b>已生效 "+fmt(def,st.v[d[0]])+"</b>（"+
     (st.src[d[0]]||[]).join("、")+"）":"未取得")+
   "</span></div>");
 });
 return "<div class=\"build-sec nx-sec\"><h4>新詞條擴充 × 仿生複製"+
  "<small> 30 條全實作＋動物複製家族 9 條，質變＋量成長</small></h4>"+
  "<p style=\"font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0\">"+
  "取得：稀有度 1 以上裝備／武器生成 1 條新詞條、稀有度 3 以上 2 條，"+
  "數值依稀有度在區間內成長；兵器庫可<b>定向購</b>（自選詞條/仿生寶石，見商店選單）。"+
  "同名聚合取高＋溢出 25%，全詞條有上限。"+
  "仿生寶石（虎撲訣／影獸訣等）鑲嵌即質變、等級量成長。"+
  "動物複製兩路：複製動物能力（虎撲衝刺、鶴翔滑翔、蛇行毒痕、熊抱擒拿、鷹眼暴擊感知、"+
  "龜息格擋回復、猿躍跳擊、狼群斬敵撲擊）與影獸複製招式（動物影延遲重演你的揮擊形態，"+
  "虎／鶴／蛇／熊／狼影輪替）。湊滿 3 種仿生小共鳴 +10%，5 種<b>五禽共鳴</b> +20%、影獸每 2 揮複製。"+
  "防無限連：連環訣命中才開一層三段鏈（冷卻 4 秒）、變招冷卻 3 秒、影獸不複製自身。"+
  "當前仿生 "+st.animals+" 種"+(st.resonance?"，五禽共鳴生效中":
   st.miniResonance?"，小共鳴生效中":"")+"。</p>"+
  "<div class=\"nx-grid\">"+rows.join("")+"</div></div>";
}
function appendSection(){
 var box=document.querySelector("#modalBox");
 if(!box||box.querySelector(".nx-sec"))return;
 var div=document.createElement("div");
 div.innerHTML=sectionHtml();
 box.appendChild(div.firstChild);
}
var prevBuildNx=openBuild;
openBuild=function(){prevBuildNx();if(G)appendSection();};
var prevHelpNx=openHelp;
openHelp=function(){prevHelpNx();appendSection();};
var prevMovesNx=openMoveList;
openMoveList=function(){prevMovesNx();appendSection();};
/* ---------- 兵器庫：詞條顯示＋定向購 ---------- */
var NX_GEAR_PRICE=120,NX_GEM_PRICE=150;
var prevWeaponsNx=openWeapons;
openWeapons=function(){
 prevWeaponsNx();
 if(!G)return;
 scan();
 var box=document.querySelector("#modalBox");
 if(!box)return;
 var row=box.querySelector(".shop-row");
 if(row&&!box.querySelector("#buyNxGear")){
  /* 真定向購：先選詞條/寶石再買，不再隨機冒充定向 */
  var sel1=document.createElement("select");
  sel1.id="nxTargetAffix";sel1.className="small-btn";
  sel1.setAttribute("aria-label","定向詞條選擇");
  DEFS.forEach(function(d){
   var op=document.createElement("option");
   op.value=d[0];op.textContent="詞條·"+d[1]+"（"+d[2]+"）";
   sel1.appendChild(op);});
  row.appendChild(sel1);
  var b1=document.createElement("button");
  b1.className="small-btn";b1.id="buyNxGear";
  b1.textContent="定向購詞條裝備（"+NX_GEAR_PRICE+" 兩，自選詞條）";
  b1.disabled=G.gold<NX_GEAR_PRICE;
  b1.onclick=function(){
   if(G.gold<NX_GEAR_PRICE)return;
   var target=sel1.value;
   if(!BYK[target])return;
   G.gold-=NX_GEAR_PRICE;
   var sets=window.WUXIA_SETS?WUXIA_SETS.sets:[];
   var granted=window.WUXIA_SETS?
    WUXIA_SETS.grant(choice(sets).id,null,2):null;
   var item=granted?G.gearBag.find(function(i){return i.uid===granted.uid;}):null;
   if(item){
    item.nxAffixes=[{k:target,v:genVal(BYK[target],2)}];
    cache.t=-9;
    toast("定向購得 <b>"+item.name+"</b>，"+affixText(item.nxAffixes[0])+
     "——裝備後生效，構築面板看全清單。");
   }
   updateHud();openWeapons();
  };
  row.appendChild(b1);
  var sel2=document.createElement("select");
  sel2.id="nxTargetGem";sel2.className="small-btn";
  sel2.setAttribute("aria-label","定向仿生寶石選擇");
  ANIMAL_GEMS.forEach(function(g){
   var op=document.createElement("option");
   op.value=g[0];op.textContent="寶石·"+g[1];
   sel2.appendChild(op);});
  row.appendChild(sel2);
  var b2=document.createElement("button");
  b2.className="small-btn";b2.id="buyNxGem";
  b2.textContent="定向購仿生寶石（"+NX_GEM_PRICE+" 兩，自選動物）";
  b2.disabled=G.gold<NX_GEM_PRICE;
  b2.onclick=function(){
   if(G.gold<NX_GEM_PRICE)return;
   var g=ANIMAL_GEMS.find(function(x){return x[0]===sel2.value;})||
    ANIMAL_GEMS[0];
   G.gold-=NX_GEM_PRICE;
   G.gemBag.push(makeGem("support",g[0]));
   toast("定向購得仿生寶石 <b>"+g[1]+"</b>——鑲嵌後複製動物能力，"+
    "3 種小共鳴、5 種五禽共鳴。");
   updateHud();openWeapons();
  };
  row.appendChild(b2);
 }
 /* 防具／行囊卡補新詞條行 */
 var slots=box.querySelectorAll(".st-sec .st-slot");
 var slotOrder=["armor","wrist","boots","helm","charm","mirror"];
 var equipped=slotOrder.map(function(s){
  return G.gearBag&&G.gearEq?
   G.gearBag.find(function(i){return i.uid===G.gearEq[s];})||null:null;});
 var bag=(G.gearBag||[]).filter(function(i){
  return !G.gearEq||G.gearEq[i.slot]!==i.uid;});
 var items=equipped.concat(bag);
 slots.forEach(function(el,i){
  var item=items[i];
  if(!item||!item.nxAffixes||!item.nxAffixes.length)return;
  if(el.querySelector(".nx-affix"))return;
  var sm=document.createElement("small");
  sm.className="nx-affix";
  sm.textContent=item.nxAffixes.map(affixText).join(" · ");
  el.appendChild(sm);
 });
 box.querySelectorAll(".inv-row").forEach(function(rw){
  if(rw.querySelector(".nx-affix"))return;
  var btn=rw.querySelector("[data-eqmain],[data-eqsub],[data-sell]");
  if(!btn)return;
  var uid=+(btn.dataset.eqmain||btn.dataset.eqsub||btn.dataset.sell);
  var inst=G.inventory.find(function(i){return i.uid===uid;});
  if(!inst||!inst.nxAffixes||!inst.nxAffixes.length)return;
  var info=rw.querySelector(".info small")||rw.querySelector(".info");
  if(info)info.insertAdjacentHTML("beforeend",
   " <span class=\"nx-affix\">"+inst.nxAffixes.map(affixText).join(" · ")+"</span>");
 });
};
/* ---------- 開局保底：影獸訣試用 ---------- */
var prevStartNx=startGame;
startGame=function(sectIdx){
 prevStartNx(sectIdx);
 if(!G)return;
 scan();cache.t=-9;
 if(!G._nxStarter){
  G._nxStarter=true;
  if(G.gemBag)G.gemBag.push(makeGem("support","nxyingshou"));
 }
 updateHud();
 setTimeout(function(){
  if(G&&!G.dead)toast(
   "<b>新詞條擴充 × 仿生複製</b>：30 條詞條全實作（行雲步＝邊攻擊邊移動），"+
   "另加動物複製家族——寶石袋有「影獸訣」，鑲上後動物影會複製你的招式；"+
   "稀有裝備生成新詞條，兵器庫可定向購，構築面板看 39 條全清單與生效狀態。");
 },21000);
};
/* 樣式 */
(function(){
 var style=document.createElement("style");
 style.textContent=
  "#nxLine{font-size:12.5px;line-height:1.5}"+
  ".nx-sec h4 small{font-weight:400;color:var(--ink2);font-size:12px}"+
  ".nx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px;margin-top:8px}"+
  ".nx-grid>div{border:1px solid rgba(32,36,31,.22);border-radius:8px;padding:8px 10px;font-size:13px;background:rgba(255,252,244,.5)}"+
  ".nx-grid span{display:block;color:var(--ink2);font-size:12.5px;line-height:1.6;margin-top:2px}"+
  ".nx-affix{color:#5a6e3a;font-weight:700}"+
  "@media (max-width:640px){.nx-grid{grid-template-columns:1fr}}";
 document.head.appendChild(style);
})();
/* 驗證掛鉤 */
window.WUXIA_AFFIXES={
 defs:DEFS.map(function(d){return{k:d[0],name:d[1],group:d[2],desc:d[6]};}),
 stats:function(){var st=stats();return{v:st.v,src:st.src,
  animals:st.animals,resonance:st.resonance};},
 grantAffix:function(k){
  if(!G||!BYK[k])return null;
  scan();
  var item=equippedGear()[0]||curInst();
  if(!item)return null;
  item.nxAffixes=(item.nxAffixes||[]).filter(function(a){return a.k!==k;});
  item.nxAffixes.push({k:k,v:BYK[k].hi});
  cache.t=-9;updateHud();
  return{item:item.name,affix:affixText({k:k,v:BYK[k].hi}),
   stats:window.WUXIA_AFFIXES.stats()};
 },
 grantGem:function(id){
  var g=makeGem("support",id);G.gemBag.push(g);
  return{id:id,name:gemDef(g).name,uid:g.uid};},
 hitCount:function(){return G?state().hitCount||0:0;},
 state:function(){var s=G?state():null;
  return s?{jieli:s.jieli,stored:s.stored,swingCount:s.swingCount,
   pozhanStack:s.pozhanStack,chain:G._chain?{slot:G._chain.slot,
   name:G._chain.name,nxLayer:G._chain.nxLayer||0}:null}:null;}
};
if(G){scan();updateHud();}
})();
