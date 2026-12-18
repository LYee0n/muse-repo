/* ================= 按鍵文法改造（KEY_GRAMMAR_REFLECTION.md） =================
   燕雲原則：鍵位是輸入文法，功能由武學定義。
   - 每武學每槽位 functionType（combo/charge/state/stance/summon/heal/
     detonate/terrain/taunt/maintain/swap-pose/accumulate/sustain/spend/
     control/dash-derive/attack/derive/percept/swap），執行器依功能分派。
   - 專屬武學至少一鍵偏離通用文法（輕連段/重攻擊/蓄力/武攻擊/特攻擊）；
     無名劍/無名槍/懸鋒槍為基準型保留。設計文件已有非攻擊功能者恢復：
     春色輕擊蓄力升空（春飛燕型）、三垢重擊嗔焰點燃（無攻擊）、
     斷水重擊長按持續、取月立架、執筆風牆、風雷嘲諷、驚神累積器、
     九衡/行雲引爆前置、藥典治療、引魂/遊春狀態與換位、遊塵召喚維持、
     垂象天志花費、懸身醉臥；新增刀法嗟夫（護盾狀態）/破陣（鐵衣開關）/
     斬雪（滑鏟派生器）。
   - 取消/連段依招式標籤（狀態/架勢/召喚/引爆…），不依槽位；
     寶石招式通用插入不變，非攻擊鍵同樣可插入/接出。
   - 招式列每格顯示功能標籤與狀態；冷卻/成本依功能，不得無限連按。 */
(function(){
"use strict";
/* ---------- 功能類型 ---------- */
const FT={
 combo:{label:"連段",icon:"連"},charge:{label:"蓄力",icon:"蓄"},
 state:{label:"狀態",icon:"態"},stance:{label:"架勢",icon:"架"},
 summon:{label:"召喚",icon:"召"},heal:{label:"治療",icon:"療"},
 detonate:{label:"引爆",icon:"爆"},terrain:{label:"地形",icon:"牆"},
 taunt:{label:"嘲諷",icon:"嘲"},maintain:{label:"維持",icon:"持"},
 "swap-pose":{label:"換位",icon:"換"},accumulate:{label:"累積",icon:"累"},
 sustain:{label:"持續",icon:"續"},spend:{label:"花費",icon:"花"},
 control:{label:"控制",icon:"控"},"dash-derive":{label:"位移派生",icon:"滑"},
 attack:{label:"攻擊",icon:"攻"},derive:{label:"派生",icon:"派"},
 percept:{label:"感知",icon:"感"},swap:{label:"易武",icon:"易"}};
const KG_BASE={light:"combo",heavy:"attack",charged:"charge",martial:"attack",
 special:"attack",derive:"derive",percept:"percept",swap:"swap"};
const KG_SLOTS=["light","heavy","charged","martial","special","derive","percept","swap"];
const KG_SLOT_KEY={light:"輕擊 J",heavy:"重擊 K",charged:"按住 K",martial:"武學 E",
 special:"特殊 ←+K",derive:"派生鏈",percept:"感知",swap:"易武 R"};
const KG_SLOT_SHORT={light:"輕",heavy:"重",charged:"蓄",martial:"武",
 special:"特",derive:"派",percept:"感",swap:"易"};
/* 逐套鍵位語義：未列槽位＝通用文法；baseline＝基準型保留 */
const KG_GRAMMAR={
 wumingJian:{baseline:true,note:"基準型（通用文法對照）：輕連段、重蓄力劍氣、武飛劍突進、特退亦有方"},
 jiuhengJian:{heavy:"accumulate",special:"detonate",note:"特殊鍵＝血爆引爆（前置：5 層流血）；重擊鍵疊層"},
 wumingQiang:{baseline:true,note:"基準型（通用文法）：武學鍵定身控場回耐力"},
 jingshenQiang:{martial:"accumulate",special:"spend",note:"武學鍵＝階級累積器（舞槍連擊進階），特殊鍵依階結算"},
 fengleiQiang:{martial:"taunt",note:"武學鍵＝嘲諷震懾（仇恨/戰意），非主攻"},
 xuanfengQiang:{baseline:true,note:"基準型（通用文法）：聚攏控場＋派生累積槍勢"},
 quyeQiang:{martial:"stance",note:"武學鍵＝立架架勢（非攻擊，卸勢反擊）"},
 zhibiShan:{light:"charge",martial:"terrain",note:"輕擊彈道可蓄力旋風浮空上滯骨；武學鍵＝風牆地形（阻投射/推敵）＋彈道增傷＋騰空"},
 yaodianShan:{heavy:"heal",charged:"heal",martial:"summon",special:"heal",note:"輕擊遠程四段彈道、重擊治療鍵、武學鍵召喚水人、特殊鍵治療、蓄力治療護盾"},
 sanJichu:{baseline:true,note:"基礎傘文法：輕連段近身傘擊、重傘面重掃、蓄撐傘飛天（無遠程核心）"},
 caoyeShan:{martial:"terrain",note:"武學鍵＝周身風場地形增益"},
 chunseSan:{light:"charge",special:"maintain",note:"輕重擊近身傘擊；輕擊蓄力春飛燕：按住 J 升空，蓄力過程中持續射擊並耗耐力，鬆開或耐力耗光停射；特殊鍵脫手傘維持射擊（繁花≥50、每秒耗 10）"},
 yinhunSan:{martial:"state",special:"maintain",note:"武學鍵增傷狀態＋治療、特殊鍵脫手治療傘維持（皆非純攻擊）"},
 youchunSan:{martial:"state",special:"swap-pose",note:"武學鍵葬花狀態、特殊鍵幻影換位"},
 sangouDao:{heavy:"state",note:"重擊鍵＝嗔焰點燃業火狀態（無攻擊，耗業火開形態）；按住 K 旋衝斬"},
 duanshuiDao:{heavy:"sustain",note:"重擊鍵＝長按持續揮刀（耗狂飲延續），鬆開拔刀斬"},
 youchenBiao:{charged:"stance",special:"summon",note:"特殊鍵＝召喚鼠鼠維持協攻；蓄力站樁姿態分檔"},
 xingyunBiao:{charged:"stance",special:"detonate",note:"特殊鍵＝響指引爆（前置：失魂/失魂落魄，無前置不可施展）"},
 suotianBiao:{martial:"dash-derive",special:"control",note:"武學鍵滑鏟位移派生、特殊鍵繩圈聚怪縛足控制"},
 chuixiangQuan:{heavy:"spend",note:"重擊蓄力＝耗天志花費（資源花費型，非免費重劈）"},
 xuanshenQuan:{special:"stance",note:"特殊鍵＝醉臥姿態（酩酊限定閃避姿態）"},
 jiehuDao:{martial:"state",special:"control",note:"武學鍵＝護盾狀態（護盾期間蓄力不中斷，破裂即中斷）、特殊鍵吸附聚怪"},
 pozhenDao:{special:"state",note:"特殊鍵＝鐵衣姿態開關（持續耗內力，關閉後冷卻）"},
 zhanxueDao:{martial:"dash-derive",note:"武學鍵＝滑鏟派生器（取消接輕擊/派生/寶石）"},
};
const KG_LABEL={chunseSan:{light:"近身·蓄力持續射"},zhibiShan:{light:"彈道·蓄力旋風",special:"突進/追擊"},
 yaodianShan:{heavy:"治療"},sangouDao:{heavy:"狀態·點燃"},
 duanshuiDao:{heavy:"持續"},chuixiangQuan:{heavy:"花費"},
 jingshenQiang:{special:"結算"},suotianBiao:{martial:"位移"},
 zhanxueDao:{martial:"滑鏟派生"},youchenBiao:{charged:"蓄力姿態"},
 xingyunBiao:{charged:"蓄力姿態"},pozhenDao:{special:"狀態開關"},
 jiehuDao:{martial:"護盾狀態"},xuanshenQuan:{special:"醉臥姿態"},
 wumingQiang:{martial:"定身"},xuanfengQiang:{martial:"聚攏",derive:"累積槍勢"},
 quyeQiang:{martial:"架勢"},zhibiShan:{martial:"地形"},
 caoyeShan:{martial:"地形"},fengleiQiang:{martial:"嘲諷"},
 jiuhengJian:{special:"引爆"},xingyunBiao2:{}};
/* ---------- 全域狀態（骨架讀 window.KG 姿勢） ---------- */
const KG={poseAnim:null,poseStart:0,poseUntil:0,cd:{},lightCharge:null,
 sustainT:0,sustainFree:0,ironOn:false,ironCdUntil:0,
 res:{jiehuDao:50,pozhenDao:0,zhanxueDao:0},lastToastArt:null};
window.KG=KG;
function kgEnsure(){if(G)G.kg=KG;return KG;}
function kgPose(anim,dur){
  if(!anim||!G)return;
  KG.poseAnim=anim;KG.poseStart=G.time;KG.poseUntil=G.time+(dur||.6);
  KG.poseFrom=0;KG.poseTo=1;
}
const KG_POSE_OF={stance:"stance",taunt:"taunt",terrain:"terrain",summon:"summon",
 maintain:"summon",heal:"heal",detonate:"detonate",state:"state",
 "swap-pose":"swapPose",accumulate:"accumulate","dash-derive":"slide",
 control:"terrain",spend:"heavy",sustain:"sustain",charge:"lightCharge"};
/* ---------- 套用 functionType 到資料結構 ---------- */
function kgApplyGrammar(art){
  if(!art||!art.moves)return art;
  const g=KG_GRAMMAR[art.id]||{};
  const fn={};
  KG_SLOTS.forEach(slot=>{
    fn[slot]=g[slot]||KG_BASE[slot];
    const mv=art.moves[slot==="derive"?"derivative":slot==="percept"?"perception":slot];
    if(slot==="light")art.moves.light.forEach(m=>{m.functionType=fn.light;});
    else if(Array.isArray(mv))mv.forEach(m=>{m.functionType=fn[slot];});
    else if(mv)mv.functionType=fn[slot];
  });
  art.keyGrammar={slots:fn,baseline:!!g.baseline,note:g.note||
    (art.base?"基礎武學保留通用文法（輕連段/重蓄力）":"")};
  art.deviations=KG_SLOTS.filter(s=>fn[s]!==KG_BASE[s]);
  return art;
}
function kgFn(art,slot){
  if(!art)return KG_BASE[slot];
  if(!art.keyGrammar)kgApplyGrammar(art);
  return art.keyGrammar.slots[slot];
}
function kgFnLabel(art,slot){
  const o=KG_LABEL[art.id]&&KG_LABEL[art.id][slot];
  return o||FT[kgFn(art,slot)].label;
}
function kgIsDeviation(art,slot){return kgFn(art,slot)!==KG_BASE[slot];}
const _kgPrevBaseArt=maBaseArt;
maBaseArt=function(wid){return kgApplyGrammar(_kgPrevBaseArt(wid));};
/* 招名/說明依新功能修正（被槽位框架壓成攻擊者恢復功能） */
function kgRetuneMoves(){
  const A=id=>MA_BY_ID[id];
  let a;
  if(a=A("sangouDao")){
    a.moves.heavy.name="嗔焰·點燃業火";
    a.moves.heavy.desc="點按 K：點燃業火狀態（無攻擊，嗔焰型）——耗業火 30 開業火形態（增傷加速、輕擊附燃燒），冷卻 5 秒；業火不足時不攻擊，先輕擊累積。按住 K 仍為旋轉衝刺斬";
    a.moves.heavy.tags=["狀態"];
    a.resource.spend="點按 K 嗔焰耗業火 30 開形態（冷卻 5 秒）；滿 100 自動開形態 8 秒";
    a.resource.cycle="五段連斬累積業火 → 點按 K 嗔焰點燃（無攻擊）開形態連打 → 踢刀派生";
    a.routes.unshift("輕擊累積業火 30 → 點按 K 嗔焰點燃（狀態，無攻擊）→ 形態中五段連斬附燃燒 → 再按 E 斷罪追斬");
    delete a._movesObj;
  }
  if(a=A("chunseSan")){
    a.moves.light[0].desc="點按 J 近身傘擊三段（與基礎傘共用文法）；按住 J 蓄力春飛燕：升空後在蓄力過程中持續射擊、每秒耗耐力 26，鬆開或耐力耗光停射下落，命中快速回繁花；持續射擊可被受擊中斷（不中斷需詞條/護盾/霸體）";
    delete a._movesObj;
  }
  if(a=A("zhibiShan")){
    a.moves.light[0].desc="點按 J 扇風刃彈道三段；按住 J 蓄力旋風：鬆開旋風浮空並上滯骨，檔位越高挑飛越強；輕擊蓄力可被受擊中斷";
    delete a._movesObj;
  }
  if(a=A("duanshuiDao")){
    a.moves.heavy.name="重斬連揮·長按持續";
    a.moves.heavy.desc="點按 K 重斬連揮；按住 K 長按持續揮刀（持續輸入型，每段耗狂飲 3 延續、命中回狂飲），鬆開以蓄力拔刀斬收尾";
    a.routes.unshift("按住 K 長按持續揮刀累積狂飲 → 鬆開拔刀斬 → 酩酊輕擊末段再按 J 抽刀斷水");
    delete a._movesObj;
  }
  if(a=A("jiuhengJian")){
    a.moves.special.desc="←+K：引爆鍵——後閃拉開，對 5 層流血敵人立即血爆高傷並清除層數（前置：先疊滿流血）；無滿層目標時僅後閃多段斬疊層";
  }
  if(a=A("xingyunBiao")){
    a.moves.special.desc="←+K：響指引爆（引爆鍵）——前置需場上有失魂/失魂落魄目標，無前置不可施展（不耗冷卻）；失魂落魄引爆高傷破防進屏息";
  }
  if(a=A("quyeQiang"))a.moves.martial.desc="立架架勢（非攻擊）：姿勢 1.2 秒成功格擋/卸勢後同鍵再按，連續反擊派生；架勢期間招式列顯示架勢剩餘";
  if(a=A("zhibiShan"))a.moves.martial.desc="風牆地形：生成風牆擊退近敵、阻擋投射與非精英敵人，借力騰空後跳獲乘風，同鍵再按，派生空中追擊";
  if(a=A("fengleiQiang"))a.moves.martial.desc="嘲諷震懾：震波嘲諷附近敵人走向你的深度帶並獲戰意（仇恨鍵，非主攻）；重勢流派聯動時減傷";
  if(a=A("jingshenQiang"))a.moves.martial.desc="階級累積器：舞槍六段掃劈，結束依連擊數給三階增益（滴水/湧泉/江流），特殊鍵依階結算";
  if(a=A("yaodianShan"))a.moves.special.desc="←+K：治療鍵——耗露水 50 持續回復＋護盾（非攻擊）";
  if(a=A("yinhunSan"))a.moves.martial.desc="增傷狀態＋治療（非純攻擊）：自身增傷 12 秒並回復；增傷期間輕擊末段再按 J 追加袖劍";
  if(a=A("youchunSan")){
    a.moves.martial.desc="葬花狀態：12 秒霸體，輕擊自動丟迴旋傘來回傷（每把耗殘紅 15）";
    a.moves.special.desc="←+K：幻影換位——場上有幻影傘時與之交換位置與深度帶，再按換回並原地傷害；無幻影時撐傘旋轉聚怪";
  }
  if(a=A("youchenBiao"))a.moves.special.desc="←+K：召喚維持——耗恩字牌 1 召喚鼠鼠協攻 14 秒，每次輕擊鑽出攻擊（維持中招式列顯示剩餘）";
  if(a=A("chuixiangQuan"))a.moves.charged.desc="按住 K 蓄力：耗天志 2 的蓄力重拳（資源花費型），命中天威狀態敵人強化；天志不足不可施展";
  if(a=A("xuanshenQuan"))a.moves.special.desc="←+K：醉臥姿態——酩酊限定前踢倒地醉臥帶閃避判定，成功閃避觸發鷹隼，再按 ←+K 地趟/點將派生；非酩酊時後撤飲酒";
}

/* ---------- 新增刀法：嗟夫/破陣/斬雪（文件 §3 刀法偏離點） ---------- */
function kgCmds(dash,launch,anti,back,low,gs,slam,ad,al){
  return[{input:"→→+J",id:"dash",name:dash},{input:"↓↑+E",id:"launch",name:launch},
   {input:"↑+J",id:"anti",name:anti},{input:"←+K",id:"back",name:back},
   {input:"↓+J",id:"low",name:low},{input:"↓+K",id:"groundSlam",name:gs},
   {input:"空中↓+J",id:"slam",name:slam},{input:"空中→→+J",id:"airDash",name:ad},
   {input:"空中↑+J",id:"airLaunch",name:al}];
}
function kgL(name,range,arc,tags){
  return{name,range,arc,depth:48,tags:tags||["近戰"],
    cancel:["heavy","derive","swap","gem","martial"]};
}
const KG_DAO_ARTS=[
{id:"jiehuDao",name:"嗟夫刀式",weaponType:"dao",path:"zhong",role:"護盾蓄力 · 吸附聚怪",
 desc:"護盾狀態式：武學鍵開護盾（非攻擊），護盾期間蓄力不中斷增傷（護盾破裂即中斷）、受擊反震；特殊鍵吸附聚怪。與風雷槍式同屬重勢流派。",
 resource:{name:"戰意",max:100,gain:"輕擊命中 +5、護盾吸收傷害累積",spend:"開護盾耗戰意 40",cycle:"輕擊累積戰意 → E 開護盾狀態 → 護盾中蓄力下劈/吸附聚怪 → 再按同鍵震盾派生"},
 moves:{
  light:[kgL("嗟夫橫掃",96,120),kgL("嗟夫回劈",98,116),kgL("嗟夫沉劈",102,104,["近戰","範圍"])],
  heavy:{name:"沉刀下劈",desc:"點按 K：沉刀下劈擊退",tags:["近戰","範圍"]},
  charged:{name:"蓄力震劈",desc:"按住 K 蓄力：震地蓄力劈；僅護盾存在時蓄力不中斷並增傷，護盾破裂即中斷（無護盾可被中斷）",tags:["近戰","範圍","蓄力"]},
  martial:{name:"嗟夫護盾",cd:12,cost:0,desc:"護盾狀態（非攻擊）：耗戰意 40 開護盾 6 秒吸收傷害，護盾期間蓄力不中斷並增傷（護盾破裂即中斷），受擊反震開派生",tags:["護盾","狀態"]},
  special:{name:"吸附聚怪",desc:"←+K：吸附周圍敵人至身前並旋斬，獲戰意；再按同鍵震盾派生",tags:["控制","範圍"]},
  derivative:[{trigger:"護盾反震/吸附後",name:"震盾派生",desc:"震地派生擊退周身，護盾越厚傷害越高"}],
  perception:{condition:"護盾存在時被攻擊",name:"護盾反震",desc:"自動反震周身並開啟派生窗（冷卻 8 秒）"},
  swap:{name:"切入橫掃護盾",desc:"易武切入橫掃並凝小護盾"},
  airLight:{name:"空中橫掃",desc:"空中輕擊橫掃"},airFall:{name:"墜刀震地",desc:"落下震地衝擊"},
  commands:kgCmds("疾風劈","撩天刀","迎鋒斷空","吸附聚怪","掃堂滾刀","震地劈","墜刀震地","踏浪追劈","撩空刀")},
 skills:[["盾擊連斬","盾","rush3",4.5,14,"突進連斬三段累積戰意"],["吸附刀浪","吸","sweep",6,16,"大範圍橫掃吸附敵人"],
  ["鐵壁護盾","壁","guard",8,12,"架勢格擋並凝護盾"],["嗟夫刀雨","嗟","rain",15,42,"刀影自天而降轟擊區域"]],
 routes:["輕擊累積戰意 → E 開護盾（狀態）→ 蓄力震劈霸體 → ←+K 吸附聚怪 → 再按同鍵震盾派生",
  "護盾反震感知 → 再按同鍵震盾 → R 易武切風雷槍嘲諷",
  "寶石插入：護盾狀態取消窗插入寶石秘技 → 蓄力震劈接回"],
 synergy:{pairPath:"zhong",effect:"與風雷槍式同屬重勢：護盾期間嘲諷減傷疊加、吸附接下砸易傷"},
 unlock:{type:"start",hint:"初始自帶（刀的起始武學）",price:0},gemTags:["護盾","控制","範圍"],
 xinfa:{id:"jiehuXinfa",name:"嗟夫心訣",tiers:["Lv.5：護盾持續 +2 秒","Lv.10：護盾期間蓄力不中斷且增傷提升","Lv.15：護盾反震必開派生且回戰意"]}},
{id:"pozhenDao",name:"破陣刀式",weaponType:"dao",path:"zhong",role:"鐵衣姿態 · 衝鋒破陣",
 desc:"鐵衣開關式：特殊鍵開關鐵衣姿態（減傷霸體，持續耗內力），武學鍵衝鋒破陣；開關節奏決定攻守。",
 resource:{name:"內力",max:100,gain:"命中與時間回復",spend:"鐵衣開啟期間每秒耗內力 3",cycle:"←+K 開鐵衣（狀態開關）→ 衝鋒掃劈承傷輸出 → 內力將盡關閉鐵衣（冷卻 6 秒）→ 易武回復"},
 moves:{
  light:[kgL("破陣掃劈",98,124),kgL("破陣橫掃",100,120),kgL("破陣回身劈",102,110,["近戰","範圍"])],
  heavy:{name:"破陣下砸",desc:"點按 K：下砸擊倒，高破勢",tags:["近戰","範圍"]},
  charged:{name:"蓄力衝鋒斬",desc:"按住 K 蓄力：衝鋒斬貫穿整列；僅鐵衣開啟期間蓄力不中斷（霸體狀態），未開鐵衣可被中斷",tags:["近戰","位移","蓄力"]},
  martial:{name:"破陣衝鋒",cd:12,cost:0,desc:"衝鋒撞擊擊倒，結束感應 再按 E 破陣追劈",tags:["近戰","位移"]},
  special:{name:"鐵衣姿態",desc:"←+K：鐵衣狀態開關——開啟減傷 45% 且霸體不僵直，每秒耗內力 3；再按關閉，關閉後冷卻 6 秒才可再開",tags:["狀態","護盾"]},
  derivative:[{trigger:"衝鋒命中後",name:"破陣追劈",desc:"追劈兩段，鐵衣期間增傷"}],
  perception:{condition:"鐵衣開啟",name:"鐵衣承傷",desc:"承傷不僵直，招式列顯示鐵衣狀態"},
  swap:{name:"切入衝鋒掃",desc:"易武切入衝鋒橫掃"},
  airLight:{name:"空中掃劈",desc:"空中輕擊掃劈"},airFall:{name:"墜刀破陣",desc:"落下震地擊倒"},
  commands:kgCmds("衝鋒劈","撩天刀","迎鋒斷空","鐵衣姿態","掃堂滾刀","震地劈","墜刀破陣","踏浪追劈","撩空刀")},
 skills:[["破陣連劈","破","rush3",4.5,14,"突進連劈三段"],["橫掃千軍","掃","sweep",5.5,17,"超大範圍橫掃"],
  ["鐵衣架勢","鐵","guard",8,12,"架勢格擋減傷"],["破陣刀雨","陣","rain",15,40,"刀影轟擊區域"]],
 routes:["←+K 開鐵衣（狀態開關）→ E 破陣衝鋒 → 再按 E 追劈 → 內力將盡 ←+K 關鐵衣易武",
  "鐵衣承傷蓄力衝鋒斬貫穿 → 掃劈三段",
  "寶石插入：鐵衣狀態取消窗插入寶石秘技 → 衝鋒接回"],
 synergy:{pairPath:"zhong",effect:"與重勢武學成流派：鐵衣期間削架勢強化"},
 unlock:{type:"shop",hint:"商店購買秘笈（兵器庫/武學面板）或石碑線索",price:260},gemTags:["近戰","護盾","位移"],
 xinfa:{id:"pozhenXinfa",name:"破陣心訣",tiers:["Lv.5：鐵衣耗內力減半","Lv.10：鐵衣期間輕擊附帶破甲","Lv.15：關閉鐵衣時震退周身敵人"]}},
{id:"zhanxueDao",name:"斬雪刀式",weaponType:"dao",path:"feng",role:"滑鏟派生 · 居合瞬身",
 desc:"滑鏟派生器式：武學鍵滑鏟位移開啟派生與取消窗，接輕擊/派生/寶石任意接續；蓄力居合、瞬身刀光收尾。",
 resource:{name:"刀勢",max:100,gain:"輕擊命中 +6、滑鏟命中 +8",spend:"瞬身刀光耗刀勢 30",cycle:"四段快斬累積刀勢 → E 滑鏟派生器接連段 → ←+K 瞬身刀光收尾"},
 moves:{
  light:[kgL("斬雪一式",92,96),kgL("斬雪二式",94,100),kgL("斬雪三式",96,104),kgL("斬雪收刀",98,96)],
  heavy:{name:"斬雪快斬",desc:"點按 K：快斬擊退",tags:["近戰"]},
  charged:{name:"居合蓄力",desc:"按住 K 蓄力：居合拔刀斬，蓄滿必暴傾向；蓄力可被受擊中斷（不中斷需詞條/護盾/霸體）",tags:["近戰","蓄力"]},
  martial:{name:"滑鏟派生",cd:9,cost:0,desc:"滑鏟派生器：滑鏟位移擊倒並開啟派生/取消窗，可接 同鍵再按，派生、輕擊或寶石秘技任意接續",tags:["近戰","位移","派生"]},
  special:{name:"瞬身刀光",desc:"←+K：耗刀勢 30 瞬身至敵後刀光必暴傾向",tags:["近戰","位移"]},
  derivative:[{trigger:"滑鏟命中後",name:"雪落追斬",desc:"追斬兩段，命中回刀勢"}],
  perception:{condition:"刀勢滿 30",name:"瞬身提示",desc:"特殊技亮起，可瞬身刀光"},
  swap:{name:"切入滑鏟",desc:"易武切入滑鏟並開派生窗"},
  airLight:{name:"空中斬雪",desc:"空中輕擊快斬"},airFall:{name:"墜刀斬雪",desc:"落下插刀衝擊"},
  commands:kgCmds("疾風劈","撩天刀","迎鋒斷空","瞬身刀光","掃堂滾刀","震地劈","墜刀斬雪","踏浪追劈","撩空刀")},
 skills:[["雪影連斬","雪","rush3",4.2,14,"突進連斬三段"],["居合刀氣","居","proj",4,20,"刀氣直線貫穿"],
  ["滑鏟挑飛","滑","launch",6,16,"前方上挑整片敵人"],["斬雪刀雨","斬","rain",15,40,"刀影轟擊區域"]],
 routes:["E 滑鏟派生器 → 再按 E 雪落追斬 → 輕擊四段 → ←+K 瞬身刀光",
  "滑鏟取消插入寶石秘技 → 居合蓄力收尾",
  "輕擊兩段 → R 易武切無名劍蓄力劍氣 → 切回滑鏟派生"],
 synergy:{pairPath:"feng",effect:"與鋒銳武學成流派：滑鏟派生窗延長、瞬身回刀勢"},
 unlock:{type:"steal",hint:"偷師挑戰（精英/Boss/秘境石碑）或兵器庫秘笈",price:280},gemTags:["近戰","位移","派生"],
 xinfa:{id:"zhanxueXinfa",name:"斬雪心訣",tiers:["Lv.5：滑鏟派生窗延長","Lv.10：瞬身刀光耗刀勢減半","Lv.15：居合蓄滿必暴且回刀勢"]}},
];
KG_DAO_ARTS.forEach(a=>{
  if(MA_BY_ID[a.id])return;
  MA_ARTS.push(a);MA_BY_ID[a.id]=a;MA_PHASE1.add(a.id);
  if(a.xinfa&&!XINFA.some(x=>x.id===a.xinfa.id))
    XINFA.push({id:a.xinfa.id,name:a.xinfa.name,path:a.path,fx:{},
      desc:"「"+a.name+"」專屬心法："+a.xinfa.tiers.join("；")+"（裝備心法欄 +5 重，鑲嵌寶石等級疊加）"});
});
MA_UNLOCKED.add("jiehuDao"); /* 刀的起始武學（取代刀基礎武學） */
const KG_DAO_IDS=new Set(KG_DAO_ARTS.map(a=>a.id));
function kgIsDao(art){return !!(art&&KG_DAO_IDS.has(art.id));}
MA_ARTS.forEach(kgApplyGrammar);
kgRetuneMoves();

/* ---------- 刀法執行器 ---------- */
function kgDaoLight(art){
  const p=G.player,def=curWeapon().def,buff=maEnsure();
  if(p.dead||p.stagger>0||p.blocking||G.charge||G.heavyCharge)return 0;
  if(p.atkCd>0)return 0;
  const air=p.z>12;
  if(!air&&G.dashWindow>0){G.dashWindow=0;return maCommand("dash",art);}
  const len=art.moves.light.length;
  p.comboStep=p.comboT>0?(p.comboStep+1)%len:0;
  p.comboT=1.15;
  const step=p.comboStep,move=art.moves.light[step],final=step===len-1;
  const speedF=art.id==="zhanxueDao"?.78:art.id==="jiehuDao"?1.05:1;
  p.atkCd=swingCd()*speedF*(air?.82:1);
  if(air){p.vz=Math.max(p.vz,-60);p.airCombo++;}
  let dmgMult=(final?1.3:1)*(air?1.08:1);
  if(art.id==="pozhenDao"&&KG.ironOn)dmgMult*=1.15;
  if(art.id==="jiehuDao"&&buff.shieldT>0)dmgMult*=1.1;
  const hits=maSwing({angle:aimAngle(),range:move.range||def.range,arc:move.arc||def.arc,
    dmgMult,knock:final?def.knock+110:def.knock,launch:final?(art.id==="zhanxueDao"?400:300):0,
    postureMult:1.3,flow:4,tags:air?["近戰","浮空"]:(move.tags||["近戰"]),
    fxKind:air?"air":(final?"launch":"light"),fxStep:step%3,fxPower:final?.5:0},
    {light:true,step});
  floater(p.x,p.y-44,(air?"空中·":"")+move.name,"#e8cf96",final?16:13);
  return hits;
}
function kgDaoHeavy(art){
  const p=G.player,def=curWeapon().def,buff=maEnsure(),sg=aimSign(),a=aimAngle();
  const t=G.heavyCharge?G.heavyCharge.t:0;G.heavyCharge=null;
  const charge=clamp(t/.9,0,1),charged=t>=.32;
  G.deriveWindow=Math.max(G.deriveWindow,1.3);
  p.atkCd=Math.max(p.atkCd,.34);
  const bd=effBaseDmg();
  const swing=(o,ctx)=>maSwing(Object.assign({angle:aimAngle(),weaponDef:def,baseDmg:bd},o),ctx||{heavy:true});
  if(!charged){
    if(art.id==="jiehuDao"&&t>=.12){
      /* 輕蓄一檔：短蓄震劈，護盾期間回護盾量 */
      const shielded=buff.shieldT>0&&buff.shieldAmt>0;
      calliFx("輕蓄震劈",PATHS[art.path].color,32);
      swing({range:def.range+44,arc:140,dmgMult:1.95,
        knock:420,postureMult:2.3,flow:9,tags:["近戰","範圍","蓄力"],
        fxKind:"heavy",fxPower:.7},{heavy:true,knockdown:true});
      if(shielded){buff.shieldAmt=Math.min(maxHp()*.25,buff.shieldAmt+30);
        floater(p.x,p.y-64,"輕蓄震劈！護盾 +30","#ffd76a",16);}
      else floater(p.x,p.y-64,"輕蓄震劈！","#ecd28a",16);
      groundRing(p.x+sg*76,p.y,140,weaponVfx(def).c2,.55,4.6);
      updateHud();return;
    }
    calliFx(art.moves.heavy.name,PATHS[art.path].color,30);
    if(art.id==="zhanxueDao")
      swing({range:118,arc:104,dmgMult:1.5,knock:240,postureMult:1.6,flow:8,tags:["近戰"],fxKind:"heavy",fxPower:.45});
    else
      swing({range:def.range+36,arc:126,dmgMult:1.85,knock:380,postureMult:2.2,flow:9,
        tags:["近戰","範圍"],fxKind:"heavy",fxPower:.6},
        {heavy:true,knockdown:art.id==="pozhenDao"});
    floater(p.x,p.y-52,art.moves.heavy.name+"！","#ecd28a",16);
    updateHud();return;
  }
  calliFx(art.moves.charged.name,PATHS[art.path].color,34);
  if(art.id==="jiehuDao"){
    const shielded=buff.shieldT>0&&buff.shieldAmt>0;
    if(shielded)p.invuln=Math.max(p.invuln,.5);
    swing({range:def.range+52,arc:150,dmgMult:(2.1+charge*.9)*(shielded?1.35:1),
      knock:460,postureMult:2.6,flow:10,tags:["近戰","範圍","蓄力"],fxKind:"heavy",fxPower:.85},
      {charged:true,knockdown:true});
    groundRing(p.x+sg*84,p.y,160,weaponVfx(def).c2,.65,5);
    dustPuff(p.x+sg*84,p.y,15,sg);G.shake=Math.max(G.shake,8);
    floater(p.x,p.y-60,"蓄力震劈！"+(shielded?"護盾霸體增傷":""),"#d9a441",17);
  }else if(art.id==="pozhenDao"){
    if(KG.ironOn)p.invuln=Math.max(p.invuln,.45);
    dashBelt(sg*(220+charge*140),0,.26);speedFx(p.x,p.y,sg,15,weaponVfx(def).c);
    swing({range:150,arc:110,dmgMult:2.0+charge*.8,knock:440,postureMult:2.4,flow:10,
      tags:["近戰","位移","蓄力"],fxKind:"martial",fxPower:.8},{charged:true,knockdown:true});
    floater(p.x,p.y-60,"蓄力衝鋒斬！"+(KG.ironOn?"鐵衣霸體":""),"#d9a441",17);
  }else{
    dashBelt(sg*170,0,.2);speedFx(p.x,p.y,sg,16,"#dfe9ec");
    const perfect=t>=.68&&t<=.88; /* 居合完美窗：必暴+刀勢退費 */
    const crit=charge>=.8||perfect;
    swing({range:146,arc:96,dmgMult:(2.3+charge*1.0)*(perfect?1.25:1),
      knock:380,postureMult:2.2,flow:10,
      tags:["近戰","蓄力"],fxKind:"heavy",fxPower:.85,critForce:crit},{charged:true});
    if(perfect){KG.res.zhanxueDao=clamp(KG.res.zhanxueDao+25,0,100);
      G.slowmo=Math.max(G.slowmo,.4);}
    if(crit&&maXinfaLv(art)>=15)KG.res.zhanxueDao=clamp(KG.res.zhanxueDao+20,0,100);
    floater(p.x,p.y-60,"居合拔刀斬！"+(perfect?"完美窗·刀勢 +25":crit?"蓄滿必暴":""),
      perfect?"#ffd76a":"#dfe9ec",17);
  }
  updateHud();
}
function kgDaoMartial(art){
  const p=G.player,def=curWeapon().def,buff=maEnsure(),sg=aimSign();
  if(G.martialCd>0||p.stagger>0)return false;
  G.martialCd=art.moves.martial.cd*skillCdMult();
  G.deriveWindow=Math.max(G.deriveWindow,1.35);flowGain(8);
  calliFx(art.moves.martial.name,PATHS[art.path].color,36);
  const bd=effBaseDmg();
  const swing=(o,ctx)=>maSwing(Object.assign({angle:aimAngle(),weaponDef:def,baseDmg:bd},o),ctx||{martial:true});
  if(art.id==="jiehuDao"){
    KG.res.jiehuDao=clamp(KG.res.jiehuDao+40,0,100);
    const lv=maXinfaLv(art);
    buff.shieldT=8+(lv>=5?2:0);buff.shieldAmt=Math.max(buff.shieldAmt,maxHp()*.25);
    domeFx("#d9a441");airRing(p.x,p.y,p.z+60,84,"#d9a441",.65);
    groundRing(p.x,p.y,110,"#d9a441",.6,4.2);
    floater(p.x,p.y-68,"嗟夫護盾！25% 護盾 8 秒 · 戰意 +40","#ffd76a",17);
    kgPose("state",.62);
  }else if(art.id==="pozhenDao"){
    if(KG.ironOn)p.invuln=Math.max(p.invuln,.4);
    dashBelt(sg*235,0,.26);speedFx(p.x,p.y,sg,15,weaponVfx(def).c);
    swing({range:140,arc:120,dmgMult:1.75,knock:460,postureMult:2.2,flow:9,
      tags:["近戰","位移"],fxKind:"martial",fxPower:.7},{martial:true,knockdown:true});
    floater(p.x,p.y-64,"破陣衝鋒！再按 E 破陣追劈","#d9a441",16);
    maOpenDerive("pozhenDerive",art.id,1.8);
  }else{
    dashBelt(sg*265,0,.28);speedFx(p.x,p.y,sg,16,"#dfe9ec");
    dustPuff(p.x,p.y,12,sg);
    swing({range:136,arc:128,dmgMult:1.25,knock:320,postureMult:1.7,flow:8,
      tags:["近戰","位移","派生"],fxKind:"derive",fxPower:.6},{martial:true,knockdown:true});
    floater(p.x,p.y-64,"滑鏟派生器！同鍵再按，派生/輕擊/寶石任意接","#dfe9ec",16);
    kgPose("slide",.52);
    maOpenDerive("zhanxueDerive",art.id,maXinfaLv(art)>=5?2.3:1.8);
  }
  updateHud();return true;
}
function kgDaoSpecial(art){
  const p=G.player,def=curWeapon().def,buff=maEnsure(),sg=aimSign(),bd=effBaseDmg();
  const swing=(o,ctx)=>maSwing(Object.assign({angle:aimAngle(),weaponDef:def,baseDmg:bd},o),ctx||{special:true});
  if(art.id==="jiehuDao"){
    if(KG.res.jiehuDao<40){toast("戰意不足——吸附聚怪需戰意 40（護盾/輕擊命中累積，與風雷槍式共用）。");return false;}
    KG.res.jiehuDao-=40;
    calliFx(art.moves.special.name,PATHS[art.path].color,32);
    G.enemies.forEach(e=>{if(e.hp<=0||e.boss)return;
      if(Math.abs(e.x-p.x)<300&&Math.abs(e.y-p.y)<110){
        e.vx+=signOf(p.x-e.x)*760;e.vy+=(p.y-e.y)*4.4;
        if(!e.elite)e.root=Math.max(e.root,.7*controlMult());}});
    swing({range:170,arc:200,dmgMult:1.35,knock:240,postureMult:1.8,flow:9,
      tags:["控制","範圍"],fxKind:"spin",fxPower:.7});

    groundRing(p.x,p.y,220,"#d9a441",.65,5);
    floater(p.x,p.y-68,"吸附聚怪！耗戰意 40 · 減速 再按同鍵震盾派生","#ffd76a",16);
    kgPose("terrain",.6);
    maOpenDerive("jiehuDerive",art.id,1.8);
  }else if(art.id==="pozhenDao"){
    if(KG.ironOn){
      KG.ironOn=false;KG.ironCdUntil=G.time+6;
      calliFx("鐵衣收勢",PATHS[art.path].color,30);
      if(maXinfaLv(art)>=15){
        maAoe(p.x,p.y,170,1.1,{knock:420,posture:44},{special:true});
        groundRing(p.x,p.y,190,"#d9a441",.6,4.8);}
      floater(p.x,p.y-68,"鐵衣關閉（冷卻 6 秒）","#e8cf96",16);
      kgPose("state",.5);
    }else{
      if(G.time<KG.ironCdUntil){
        floater(p.x,p.y-68,"鐵衣冷卻中 "+(KG.ironCdUntil-G.time).toFixed(1)+"s","#e8cf96",15);
        return false;}
      if(p.inner<10){toast("內力不足——鐵衣開啟需內力，命中可回氣。");return false;}
      KG.ironOn=true;
      calliFx("鐵衣姿態",PATHS[art.path].color,36);
      domeFx("#d9a441");airRing(p.x,p.y,p.z+60,80,"#d9a441",.6);
      floater(p.x,p.y-68,"鐵衣開啟！減傷霸體，每秒耗內力 3，再按 ←+K 關閉","#ffd76a",16);
      kgPose("state",.62);
    }
  }else{
    const cost=maXinfaLv(art)>=10?15:30;
    if(KG.res.zhanxueDao<cost){
      toast("刀勢不足——瞬身刀光需刀勢 "+cost+"（輕擊/滑鏟命中累積）。");return false;}
    KG.res.zhanxueDao-=cost;
    calliFx(art.moves.special.name,PATHS[art.path].color,34);
    const n=nearestEnemy(420);
    ghostAt(p.x,p.y,p.z,sg,def.id);
    if(n){p.x=clampStageX(n.x+signOf(n.x-p.x||sg)*62);p.y=beltY(n.y);
      p.faceSign=-signOf(n.x-p.x||sg)||sg;p.face=p.faceSign>0?0:Math.PI;
      p.faceSign=signOf(n.x-p.x)||sg;p.face=p.faceSign>0?0:Math.PI;}
    else dashBelt(sg*240,0,.22);
    p.invuln=Math.max(p.invuln,.3);
    swing({range:140,arc:110,dmgMult:1.95,knock:340,postureMult:2.0,flow:9,
      tags:["近戰","位移"],fxKind:"martial",fxPower:.75,critForce:true});
    floater(p.x,p.y-68,"瞬身刀光！","#dfe9ec",17);
    kgPose("swapPose",.52);
  }
  G.deriveWindow=Math.max(G.deriveWindow,1.1);
  updateHud();return true;
}
function kgDaoDerive(art){
  const p=G.player,def=curWeapon().def,buff=maEnsure(),sg=aimSign(),bd=effBaseDmg();
  const dName=(art.moves.derivative[0]||{}).name||"派生";
  calliFx(dName,PATHS[art.path].color,32);
  const swing=(o,ctx)=>maSwing(Object.assign({angle:aimAngle(),weaponDef:def,baseDmg:bd},o),ctx||{derive:true});
  if(art.id==="jiehuDao"){
    const bonus=buff.shieldT>0?Math.min(.6,buff.shieldAmt/180):0;
    maAoe(p.x,p.y,185,1.6+bonus,{knock:440,posture:58,stun:.5},{derive:true,knockdown:true});
    groundRing(p.x,p.y,200,"#d9a441",.65,5);G.shake=Math.max(G.shake,8);
    floater(p.x,p.y-68,"震盾派生！"+(bonus?"護盾增傷":""),"#ffd76a",17);
  }else if(art.id==="pozhenDao"){
    [0,.16].forEach((tt,i)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
      dashBelt(aimSign()*76,0,.13);
      swing({range:138,arc:124,dmgMult:(i===1?1.8:1.3)*(KG.ironOn?1.2:1),knock:360,
        postureMult:1.9,flow:8,tags:["近戰","位移"],fxKind:"derive",fxStep:i,fxPower:.6+i*.2});}}));
    floater(p.x,p.y-68,"破陣追劈！","#d9a441",16);
  }else{
    [0,.15].forEach((tt,i)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
      dashBelt(aimSign()*84,0,.13);
      swing({range:132,arc:110,dmgMult:i===1?1.75:1.3,knock:300,postureMult:1.7,flow:8,
        tags:["近戰","位移"],fxKind:"derive",fxStep:i,fxPower:.6+i*.2});}}));
    KG.res.zhanxueDao=clamp(KG.res.zhanxueDao+10,0,100);
    floater(p.x,p.y-68,"雪落追斬！刀勢 +10","#dfe9ec",16);
  }
  updateHud();return true;
}
function kgDaoSwapIn(art){
  const p=G.player,def=curWeapon().def,buff=maEnsure(),sg=aimSign();
  const swing=(o,ctx)=>maSwing(Object.assign({angle:aimAngle(),weaponDef:def},o),ctx||{swap:true});
  if(art.id==="jiehuDao"){
    swing({range:150,arc:160,dmgMult:1.3,knock:320,postureMult:1.8,flow:8,
      tags:["近戰","範圍"],fxKind:"swap",fxPower:.6});
    buff.shieldT=Math.max(buff.shieldT,3);buff.shieldAmt=Math.max(buff.shieldAmt,45);
    domeFx("#d9a441");
  }else if(art.id==="pozhenDao"){
    dashBelt(sg*150,0,.2);
    swing({range:146,arc:140,dmgMult:1.45,knock:400,postureMult:2.0,flow:8,
      tags:["近戰","位移"],fxKind:"swap",fxPower:.65},{swap:true,knockdown:true});
  }else{
    dashBelt(sg*220,0,.24);speedFx(p.x,p.y,sg,15,"#dfe9ec");dustPuff(p.x,p.y,10,sg);
    swing({range:132,arc:126,dmgMult:1.25,knock:300,postureMult:1.7,flow:8,
      tags:["近戰","位移","派生"],fxKind:"derive",fxPower:.6},{swap:true,knockdown:true});
    kgPose("slide",.52);
    maOpenDerive("zhanxueDerive",art.id,1.8);
  }
  floater(p.x,p.y-66,"易武·"+art.moves.swap.name,"#a8d8c8",15);
}
/* 刀法分派（包裹 _comboOrig，取消窗/緩衝/冷卻閘門不變） */
const _kgPrevLight=_comboOrig.light;
_comboOrig.light=function(){
  const art=G?maCurArt():null;
  if(kgIsDao(art))return kgDaoLight(art);
  return _kgPrevLight();
};
const _kgPrevHeavyRelease=_comboOrig.heavyRelease;
_comboOrig.heavyRelease=function(){
  const art=G?maCurArt():null;
  if(kgIsDao(art)&&G.heavyCharge)return kgDaoHeavy(art);
  return _kgPrevHeavyRelease();
};
const _kgPrevMartial=_comboOrig.martial;
_comboOrig.martial=function(){
  const art=G?maCurArt():null;
  if(kgIsDao(art))return kgDaoMartial(art);
  return _kgPrevMartial();
};
const _kgPrevDerive=_comboOrig.derive;
_comboOrig.derive=function(){
  if(!G)return _kgPrevDerive();
  const art=maCurArt();
  if(!kgIsDao(art))return _kgPrevDerive();
  const p=G.player;
  const exhausted=G.enemies.find(e=>e.hp>0&&e.exhausted>0&&dist(p,e)<170);
  if(exhausted)return _kgPrevDerive();
  if(G.perceptWindow>0){
    G.perceptWindow=0;
    const n=nearestEnemy(340);
    if(n)dashBelt(clamp(n.x-p.x,-210,210),clamp(n.y-p.y,-70,70),.22);
    ghostAt(p.x,p.y,p.z,p.faceSign);
    airRing(p.x,p.y,p.z+60,80,"#7fd8b8",.55);
    maSwing({angle:aimAngle(),arc:150,range:curWeapon().def.range+44,dmgMult:2.1,
      postureMult:2.6,critForce:true,flow:10,tags:["近戰","卸勢"],
      fxKind:"derive",fxPower:.85,fxEmpowered:true},{perception:true});
    floater(p.x,p.y-52,"感知反制·"+art.moves.perception.name+"！","#7fd8b8",19);
    updateHud();return;
  }
  if(G.deriveWindow>0||(G.maDerive&&G.maDerive.artId===art.id)){
    G.maDerive=null;return kgDaoDerive(art);}
  return _kgPrevDerive();
};
const _kgPrevSwap=_comboOrig.swap;
_comboOrig.swap=function(){
  _kgPrevSwap();
  if(!G)return;
  const art=maCurArt();
  if(kgIsDao(art)){kgDaoSwapIn(art);updateHud();}
};
const _kgPrevCommand=comboExecCommand;
comboExecCommand=function(cmd){
  const art=G?maCurArt():null;
  if(kgIsDao(art)){
    if(cmd==="back")return kgDaoSpecial(art);
    return maCommand(cmd,art);
  }
  return _kgPrevCommand(cmd);
};

/* ---------- 三垢嗔焰：重擊鍵＝狀態（無攻擊） ---------- */
function kgIgnite(art){
  const p=G.player,st=G.ma2,buff=st?st.buff:null;
  const act=comboRegisterAct("state",0,null);
  act.dur=.55;act.hit=true;act.tags=["狀態"];act.fnType="state";act.slot="heavy";
  G.deriveWindow=Math.max(G.deriveWindow,.9);
  p.atkCd=Math.max(p.atkCd,.3);
  if(!buff){updateHud();return;}
  if(buff.yehuoFormT>0){
    floater(p.x,p.y-66,"業火形態中（"+buff.yehuoFormT.toFixed(1)+"s）——嗔焰無需再點","#e0654a",15);
    updateHud();return;
  }
  const cdLeft=(KG.cd.igniteUntil||0)-G.time;
  if(cdLeft>0){
    floater(p.x,p.y-66,"嗔焰冷卻中 "+cdLeft.toFixed(1)+"s","#e8cf96",15);
    updateHud();return;
  }
  const ember=st._emberUntil&&G.time<st._emberUntil;
  const igniteCost=ember?15:30; /* 熄滅餘燼 5 秒內半價續燃 */
  if(st.res.yehuo<igniteCost){
    floater(p.x,p.y-66,"業火不足（需 "+igniteCost+"，目前 "+Math.floor(st.res.yehuo)+"）——輕擊命中累積後再點燃","#e8cf96",15);
    toast("嗔焰是<b>狀態鍵</b>（無攻擊）：耗業火 "+igniteCost+" 點燃業火形態。先以輕擊累積業火。");
    updateHud();return;
  }
  const before=st.res.yehuo;
  st.res.yehuo-=igniteCost;
  if(ember){st._emberUntil=0;
    floater(p.x,p.y-86,"餘燼續燃·半價","#ff8a70",15);}
  const dur=before>=70?8:before>=50?7:6;
  buff.yehuoFormT=dur;
  KG.cd.igniteUntil=G.time+5;
  calliFx("嗔焰","#c94a38",40);
  burst(p.x,p.y,"#c94a38",26,300);
  airRing(p.x,p.y,p.z+60,92,"#c94a38",.65);
  groundRing(p.x,p.y,120,"#c94a38",.6,4.6);
  floater(p.x,p.y-72,"嗔焰點燃業火！形態 "+dur+"s 增傷加速、輕擊附燃燒（冷卻 5s）","#ff8a70",16);
  kgPose("ignite",.58);
  updateHud();
}
const _kgPrevReleaseHeavy=releaseHeavy;
releaseHeavy=function(){
  if(G&&G.heavyCharge){
    const art=maCurArt();
    if(art&&art.id==="sangouDao"&&G.heavyCharge.t<.32){
      G.heavyCharge=null;
      kgIgnite(art);
      return;
    }
    if(art&&art.id==="duanshuiDao"&&KG.sustainFree>0)
      floater(G.player.x,G.player.y-64,"持續揮刀收尾·拔刀斬！","#e8cf96",15);
  }
  KG.sustainT=0;KG.sustainFree=0;
  return _kgPrevReleaseHeavy();
};
/* ---------- 輕擊蓄力：九重春色持續射擊耗耐力 / 執筆旋風滯骨 ---------- */
const _kgPrevPressLight=comboPressLight;
comboPressLight=function(){
  if(!G||G.dead||G.paused||modalOpen)return _kgPrevPressLight();
  const art=maCurArt(),p=G.player;
  if(!art||(art.id!=="chunseSan"&&art.id!=="zhibiShan")||p.z>12||p.stagger>0||p.blocking||
     G.heavyCharge||G.charge)return _kgPrevPressLight();
  if(KG.lightCharge)return; /* 按住中重複邊緣忽略 */
  if(G.dashWindow>0)return _kgPrevPressLight();
  const recent=typeof comboRecentDirs==="function"?comboRecentDirs(.5):[];
  const toks=recent.map(d=>d.tok);
  if(toks.length>=2&&toks[toks.length-1]==="F"&&toks[toks.length-2]==="F")
    return _kgPrevPressLight(); /* →→+J 突進搓招優先 */
  KG.lightCharge={t0:G.time,tier:0,artId:art.id,started:false,firing:false,
    exhausted:false,shotT:0,shots:0};
  kgPose("lightCharge",.7);
};
const _kgPrevLightAttack=lightAttack;
lightAttack=function(){
  if(KG.lightCharge)return; /* 蓄力/持續射擊中不自動連打 */
  return _kgPrevLightAttack();
};
/* 九重春色（春色傘式）輕擊蓄力＝春飛燕：按住 J 過門檻即升空，
   蓄力過程中持續射擊並持續耗耐力，鬆開或耐力耗光才停射下落；
   不是蓄檔後鬆開一次放出固定發數。點按仍是近身輕擊連段。 */
const KG_CHUNSE={startAt:.22,interval:.14,mult:.42,drain:26,minStart:8};
function kgChunseSustain(dt){
  const lc=KG.lightCharge,p=G.player;
  if(!lc||lc.artId!=="chunseSan"||lc.exhausted)return;
  if(G.time-lc.t0<KG_CHUNSE.startAt)return; /* 點按窗：未過門檻不射 */
  maEnsure();
  if(!lc.started){
    if(G.maRes.endurance<KG_CHUNSE.minStart){
      lc.exhausted=true;
      floater(p.x,p.y-70,"耐力不足——春飛燕需耐力 "+KG_CHUNSE.minStart+
        " 起射，耐力隨時間回復","#ff8a70",15);
      return;
    }
    lc.started=true;lc.firing=true;lc.shotT=0;
    p.vz=Math.max(p.vz,620);p.jumps=Math.max(p.jumps,1);
    airRing(p.x,p.y,p.z+58,92,"#e8b8c4",.6);
    groundRing(p.x,p.y,124,"#e8b8c4",.55,4.2);
    calliFx("春飛燕","#e8b8c4",38);
    floater(p.x,p.y-74,"春飛燕！按住持續射擊，耗耐力至耗光","#e8b8c4",16);
  }
  if(!lc.firing)return;
  /* 蓄力檔位詞條轉持續射擊強化：增傷＋省耐力（不再有檔位彈幕） */
  const cf=(G.supportFlags&&G.supportFlags.cf)||{};
  const tierUp=cf.chargeTier||0;
  G.maRes.endurance-=KG_CHUNSE.drain*(1-.1*Math.min(2,tierUp))*dt;
  if(G.maRes.endurance<=0){
    G.maRes.endurance=0;lc.firing=false;lc.exhausted=true;
    p.atkCd=Math.max(p.atkCd,.35);
    floater(p.x,p.y-74,"耐力耗光！春飛燕停射下落（鬆開 J 收勢）","#ff8a70",16);
    updateHud();return;
  }
  /* 撐傘旋轉浮空：射擊期間托住高度，停射即下落 */
  if(p.z<135)p.vz=Math.max(p.vz,60);
  lc.shotT-=dt;
  if(lc.shotT<=0){
    lc.shotT+=KG_CHUNSE.interval;
    lc.shots++;
    const sg=aimSign();p.faceSign=sg;p.face=sg>0?0:Math.PI;
    ma2Shoot({mult:KG_CHUNSE.mult*(1+.12*tierUp),speed:860,range:440,knock:30,
      ctx:{light:true,sustain:true,resGain:["fanhua",3]}});
  }
  kgPose("lightCharge",.25);
}
function kgChunseRelease(held){
  const art=maCurArt(),p=G.player,def=curWeapon().def;
  const lc=KG.lightCharge,chargeArt=lc&&lc.artId;
  KG.lightCharge=null;
  if(!art||art.id!==chargeArt)return;
  if(held<.22){_kgPrevPressLight();return;} /* 點按＝輕擊連段 */
  const act=comboRegisterAct("light",0,null);
  act.dur=.55;act.hit=true;act.fnType="charge";act.slot="light";
  if(art.id==="chunseSan"){
    /* 蓄力期間已持續射擊，鬆開只是收勢，不另放彈幕、不再升空 */
    act.dur=.5;act.tags=["投射","蓄力","持續","浮空"];
    p.atkCd=Math.max(p.atkCd,.35);
    if(lc.shots>0&&!lc.exhausted)
      floater(p.x,p.y-72,"春飛燕收勢 · 射 "+lc.shots+" 發 · 耐力剩 "+
        Math.floor(G.maRes?G.maRes.endurance:0),"#e8b8c4",14);
  }else{
    const tier=held>=.85?3:held>=.5?2:1;
    act.tags=["投射","蓄力","浮空"];
    p.atkCd=Math.max(p.atkCd,.42);
    maSwing({angle:aimAngle(),range:150+tier*22,arc:170,
      dmgMult:.9+tier*.4,knock:220+tier*50,launch:380+tier*110,postureMult:1.6,flow:8,
      weaponDef:def,baseDmg:effBaseDmg(),tags:["投射","蓄力","浮空"],
      fxKind:"spin",fxPower:.5+tier*.15},
      {light:true,chargeTier:tier,zhigu:1,resGain:["chengfeng",8]});
    airRing(p.x,p.y,p.z+58,80+tier*22,"#7fd8b8",.6);
    groundRing(p.x,p.y,110+tier*30,"#7fd8b8",.55,4.2);
    if(tier===3)calliFx("旋風浮空","#7fd8b8",38);
    floater(p.x,p.y-72,["","旋風浮空·一檔","旋風浮空·二檔滯骨","旋風浮空·滿檔滯骨！"][tier],
      "#7fd8b8",tier===3?18:15);
  }
  kgPose("lightCharge",.5);
  G.deriveWindow=Math.max(G.deriveWindow,1.1);
  updateHud();
}
/* ---------- 取消依標籤（不依槽位） ---------- */
const KG_TAG_CANCEL={
 "近戰":["light","heavy","martial","derive","swap","dodge","jump","command","skill","gem"],
 "狀態":["light","heavy","martial","derive","swap","dodge","jump","command","skill","gem"],
 "架勢":["light","derive","swap","dodge","gem","command"],
 "召喚":["light","heavy","martial","derive","swap","dodge","gem"],
 "維持":["light","heavy","martial","derive","swap","dodge","gem"],
 "治療":["light","derive","swap","dodge","gem"],
 "地形":["light","heavy","derive","swap","dodge","gem","command"],
 "嘲諷":["light","heavy","derive","swap","dodge","gem"],
 "換位":["light","derive","swap","dodge","gem","command"],
 "引爆":["light","derive","swap","dodge","gem","command"],
 "蓄力":["dodge","swap","gem"],
 "投射":["light","derive","swap","dodge","gem"],
 "位移":["light","derive","swap","dodge","gem","command"],
 "持續":["light","derive","swap","dodge","gem"],
 "累積":["light","heavy","derive","swap","dodge","gem"],
 "控制":["light","heavy","derive","swap","dodge","gem"],
 "派生":["light","derive","swap","dodge","gem","command"],
 "護盾":["light","heavy","derive","swap","dodge","gem"]};
const KG_FN_TAGS={combo:["近戰"],charge:["蓄力","近戰"],state:["狀態"],
 stance:["架勢"],summon:["召喚"],heal:["治療"],detonate:["引爆"],
 terrain:["地形"],taunt:["嘲諷"],maintain:["維持","召喚"],
 "swap-pose":["換位","位移"],accumulate:["累積","近戰"],sustain:["持續","近戰"],
 spend:["近戰"],control:["控制"],attack:["近戰"],
 "dash-derive":["位移","派生"],derive:["派生"],percept:["近戰"],swap:["位移"]};
const KG_NON_ATTACK=new Set(["state","stance","summon","heal","terrain",
 "taunt","maintain","swap-pose"]);
const _kgPrevCanExecute=comboCanExecute;
comboCanExecute=function(entry){
  const prev=_kgPrevCanExecute(entry);
  if(prev.ok||!G)return prev;
  const cs=comboEnsure(),act=cs&&cs.act;
  if(!act||act.charging||!act.tags||!act.tags.length)return prev;
  const allowed=new Set();
  act.tags.forEach(t=>(KG_TAG_CANCEL[t]||[]).forEach(k=>allowed.add(k)));
  if(!allowed.has(entry.kind))return prev;
  const pre=comboPrecheck(entry);
  if(!pre.ok)return{ok:false,wait:pre.wait};
  if(G.time>=comboReadyAt(act,entry.kind))return{ok:true,cancel:true};
  return{ok:false,wait:true};
};
/* ---------- comboExec：引爆前置閘門＋功能標籤/姿勢 ---------- */
function kgSlotOfEntry(entry){
  if(entry.kind==="light")return"light";
  if(entry.kind==="heavy")return"heavy";
  if(entry.kind==="martial")return"martial";
  if(entry.kind==="command"&&entry.cmd==="back")return"special";
  if(entry.kind==="derive")return"derive";
  if(entry.kind==="swap")return"swap";
  return null;
}
const _kgPrevExec=comboExec;
comboExec=function(entry,isCancel){
  if(!G)return _kgPrevExec(entry,isCancel);
  const art=maCurArt();
  /* 引爆需前置層數：行雲無失魂目標不可施展，不耗冷卻 */
  if(art&&art.id==="xingyunBiao"&&entry.kind==="command"&&entry.cmd==="back"){
    const has=G.enemies.some(e=>e.hp>0&&((e.shihun||0)>0||(e.luopoT||0)>0));
    if(!has){
      floater(G.player.x,G.player.y-70,"響指引爆需失魂前置——先輕擊疊失魂","#c9a0e0",15);
      return false;
    }
  }
  const slot=kgSlotOfEntry(entry);
  const fn=art&&slot?kgFn(art,slot):null;
  const maxBleed=art&&art.id==="jiuhengJian"?
    G.enemies.reduce((m,e)=>Math.max(m,e.bleedStacks||0),0):0;
  const ok=_kgPrevExec(entry,isCancel);
  if(!ok||!art||!slot)return ok;
  const cs=comboEnsure(),act=cs&&cs.act;
  if(act&&act.kind===entry.kind){
    act.fnType=fn;act.slot=slot;
    act.tags=(KG_FN_TAGS[fn]||["近戰"]).slice();
    const mv=slot==="light"?art.moves.light[0]:
      slot==="derive"?(art.moves.derivative[0]||{}):
      slot==="percept"?art.moves.perception:art.moves[slot];
    if(mv&&mv.tags)mv.tags.forEach(t=>{if(!act.tags.includes(t))act.tags.push(t);});
    if(KG_NON_ATTACK.has(fn)){
      act.hit=true; /* 非攻擊鍵取消窗依標籤提前開啟，可插入/接出 */
      act.dur=Math.min(act.dur,.62);
    }
  }
  /* 非攻擊功能姿勢（骨架） */
  if(fn&&KG_POSE_OF[fn]&&entry.kind!=="light"){
    if(fn==="detonate"&&art.id==="jiuhengJian"&&maxBleed<5){
      /* 無滿層後閃多段斬維持攻擊姿勢 */
    }else if(!(art.id==="sangouDao"&&slot==="heavy")){
      kgPose(KG_POSE_OF[fn],fn==="stance"&&art.id==="quyeQiang"?1.25:
        fn==="stance"&&art.id==="xuanshenQuan"?1.4:.62);
    }
  }
  return ok;
};
/* ---------- 命中：嗔焰燃燒/刀法資源 ---------- */
const _kgPrevHit=hitEnemy;
hitEnemy=function(e,dmg,opts){
  const dealt=_kgPrevHit(e,dmg,opts);
  if(dealt>0&&G&&e.hp>0){
    const art=maCurArt();
    const ctx=(G.maCtx&&G.time<=G.maCtx.until)?G.maCtx:null;
    if(art&&art.id==="sangouDao"&&G.ma2&&G.ma2.buff.yehuoFormT>0&&ctx&&ctx.light)
      e.burn=Math.max(e.burn||0,2.5);
    if(art&&kgIsDao(art)&&ctx){
      if(ctx.light)KG.res[art.id]=clamp(KG.res[art.id]+
        (art.id==="jiehuDao"?5:art.id==="zhanxueDao"?6:4),0,100);
      if(ctx.martial&&art.id==="zhanxueDao")
        KG.res.zhanxueDao=clamp(KG.res.zhanxueDao+8,0,100);
    }
  }
  return dealt;
};
/* ---------- 受傷：嗟夫護盾吸收/破陣鐵衣 ---------- */
const _kgPrevDamage=damagePlayer;
damagePlayer=function(amount,opts){
  opts=opts||{};
  if(!G)return _kgPrevDamage(amount,opts);
  const p=G.player,art=maCurArt(),buff=maEnsure();
  if(p.dead||p.invuln>0)return _kgPrevDamage(amount,opts);
  if(art&&art.id==="jiehuDao"&&buff.shieldT>0&&buff.shieldAmt>0&&p.deflectT<=0){
    const absorb=Math.min(buff.shieldAmt,amount);
    buff.shieldAmt-=absorb;
    KG.res.jiehuDao=clamp(KG.res.jiehuDao+absorb*.3,0,100);
    if(buff.perceptCd<=0){
      buff.perceptCd=8;
      maAoe(p.x,p.y,160,.9,{knock:340,posture:46},{perception:true});
      airRing(p.x,p.y,p.z+60,100,"#d9a441",.55);domeFx("#d9a441");
      floater(p.x,p.y-68,"感知·護盾反震！再按同鍵震盾派生","#ffd76a",17);
      maOpenDerive("jiehuDerive",art.id,1.8);
    }else floater(p.x,p.y-56,"嗟夫護盾抵擋","#ffd76a",15);
    if(buff.shieldAmt<=0)buff.shieldT=0;
    const remain=amount-absorb;
    updateHud();
    if(remain<=0)return"block";
    return _kgPrevDamage(remain,opts);
  }
  if(art&&art.id==="pozhenDao"&&KG.ironOn){
    const res=_kgPrevDamage(amount*.55,opts);
    if(res!=="deflect"&&res!=="block"){
      p.stagger=0; /* 鐵衣霸體不僵直 */
      floater(p.x,p.y-56,"鐵衣承傷","#d9a441",14);
    }
    return res;
  }
  return _kgPrevDamage(amount,opts);
};
/* ---------- 移速：蓄力/持續期間放慢 ---------- */
const _kgPrevEffSpeed=effSpeed;
effSpeed=function(){
  let v=_kgPrevEffSpeed();
  if(G&&KG.lightCharge&&G.time-KG.lightCharge.t0>.2)v*=.45;
  if(G&&G.heavyCharge){
    const art=maCurArt();
    if(art&&art.id==="duanshuiDao"&&G.heavyCharge.t>.32)v*=.3;
  }
  return v;
};
/* ---------- 更新：春飛燕釋放/斷水持續/鐵衣耗內 ---------- */
const _kgPrevUpdate=update;
update=function(dt){
  kgEnsure();
  /* 斷水長按持續：蓄力封頂防自動釋放（狂飲延續） */
  if(G&&!G.dead&&G.heavyCharge){
    const art=maCurArt();
    if(art&&art.id==="duanshuiDao"&&G.heavyCharge.t>.32){
      const st=G.ma2;
      if((st&&st.res.kuangyin>0)||KG.sustainFree<3)
        G.heavyCharge.t=Math.min(G.heavyCharge.t,.92);
    }
  }
  _kgPrevUpdate(dt);
  if(!G||G.dead)return;
  const art=maCurArt(),p=G.player;
  /* 輕擊蓄力（九重春色持續射擊耗耐力/執筆旋風蓄檔） */
  if(KG.lightCharge){
    if(p.stagger>0||G.paused||modalOpen||!art||art.id!==KG.lightCharge.artId){
      KG.lightCharge=null;
    }else{
      const held=G.time-KG.lightCharge.t0;
      if(art.id==="chunseSan"){
        kgChunseSustain(dt); /* 蓄力過程中持續發射，直到耐力耗光 */
        if(held>=KG_CHUNSE.startAt)kgPose("lightCharge",.25);
      }else{
        const tier=held>=.85?3:held>=.5?2:held>=.22?1:0;
        if(tier>KG.lightCharge.tier){
          KG.lightCharge.tier=tier;
          floater(p.x,p.y-66,["","旋風蓄力一檔","二檔·旋風滯骨","滿檔·旋風浮空！"][tier],
            "#7fd8b8",14+tier);
          airRing(p.x,p.y,p.z+58,56+tier*18,"#7fd8b8",.45);
        }
        if(tier>0)kgPose("lightCharge",.25);
      }
      if(!input.atkHeld)kgChunseRelease(held);
    }
  }
  /* 斷水長按持續揮刀 */
  if(art&&art.id==="duanshuiDao"&&G.heavyCharge&&G.heavyCharge.t>.32&&p.z<=12){
    KG.sustainT+=dt;
    kgPose("sustain",.25);
    if(KG.sustainT>=.17){
      KG.sustainT=0;
      const st=G.ma2;
      if(st&&st.res.kuangyin>=3)st.res.kuangyin-=3;
      else KG.sustainFree++;
      const bd=effBaseDmg();
      maSwing({angle:aimAngle(),range:108,arc:100,dmgMult:.82,knock:130,
        postureMult:1.2,flow:4,weaponDef:curWeapon().def,baseDmg:bd,
        tags:["近戰","持續"],fxKind:"heavy",fxStep:KG.sustainFree%3,fxPower:.4},
        {heavy:true,sustain:true,resGain:["kuangyin",2]});
      if(KG.sustainFree===1)
        floater(p.x,p.y-64,"長按持續揮刀！耗狂飲延續，鬆開拔刀","#e8cf96",15);
      p.atkCd=Math.max(p.atkCd,.12);
    }
  }
  /* 破陣鐵衣：持續耗內力/換武學自動收勢 */
  if(KG.ironOn){
    const ironOther=(typeof maOtherArt==="function")?maOtherArt():null;
    const ironArt=(art&&art.id==="pozhenDao")?art:
      (art&&art.id==="zhanxueDao"&&ironOther&&ironOther.id==="pozhenDao")?ironOther:null;
    if(!ironArt){
      KG.ironOn=false;
    }else{
      const drain=(maXinfaLv(ironArt)>=5?1.5:3)*dt;
      p.inner-=drain;
      if(p.inner<=0){
        p.inner=0;KG.ironOn=false;KG.ironCdUntil=G.time+6;
        floater(p.x,p.y-68,"內力耗盡，鐵衣收勢（冷卻 6 秒）","#e8cf96",15);
        updateHud();
      }
    }
  }
};

/* ---------- 招式列：功能標籤＋狀態 ---------- */
function kgSlotState(art,slot){
if(!G||!art)return"";
const buff=G.maBuff||{},st=G.ma2,b2=st?st.buff:{},p=G.player;
const sec=v=>v>0?v.toFixed(1)+"s":"";
if(slot==="light"){
if(art.id==="chunseSan"||art.id==="zhibiShan"){
if(KG.lightCharge){
const held=G.time-KG.lightCharge.t0;
if(art.id==="chunseSan"){
const en=Math.floor(G.maRes?G.maRes.endurance:0);
if(KG.lightCharge.firing)return"持續射擊 · 耐力 "+en;
if(KG.lightCharge.exhausted)return"耐力耗光 · 鬆開收勢";
return held>=.22?"春飛燕升空…":"按住蓄力…";
}
return"蓄力"+(held>=.85?"滿檔":held>=.5?"二檔":held>=.22?"一檔":"…");
}
return art.id==="chunseSan"?"按住 J 持續射擊耗耐力":"按住蓄力旋風";
}
return"";
}
if(slot==="heavy"){
if(art.id==="sangouDao"){
if(b2.yehuoFormT>0)return"業火形態 "+sec(b2.yehuoFormT);
const cd=(KG.cd.igniteUntil||0)-G.time;
if(cd>0)return"嗔焰冷卻 "+cd.toFixed(1)+"s";
return"業火 "+Math.floor(st?st.res.yehuo:0)+"/30 點燃";
}
if(art.id==="duanshuiDao"){
if(G.heavyCharge&&G.heavyCharge.t>.32)return"持續揮刀中";
return"長按持續";
}
if(art.id==="chuixiangQuan")return"天志 "+Math.floor(st?st.res.tianzhi:0)+"/2 花費";
if(G.heavyCharge)return"蓄力中";
return"";
}
if(slot==="martial"){
if(art.id==="quyeQiang"&&buff.stanceT>0)return"立架中 "+sec(buff.stanceT);
if(art.id==="zhibiShan"&&b2.windwallT>0)return"風牆 "+sec(b2.windwallT);
if(art.id==="caoyeShan"&&b2.windfieldT>0)return"風場 "+sec(b2.windfieldT);
if(art.id==="jingshenQiang")
return buff.tier>0?["","滴水","湧泉","江流"][buff.tier]+" "+sec(buff.tierT):"舞槍累積階級";
if(art.id==="fengleiQiang"&&G.enemies.some(e=>e.hp>0&&e.tauntT>0))return"嘲諷中";
if(art.id==="yaodianShan"&&b2.waterManT>0)return"水人 "+sec(b2.waterManT);
if(art.id==="yinhunSan"&&b2.dmgBuffT>0)return"增傷狀態 "+sec(b2.dmgBuffT);
if(art.id==="youchunSan"&&b2.zanghuaT>0)return"葬花 "+sec(b2.zanghuaT);
if(art.id==="jiehuDao"&&buff.shieldT>0)return"護盾 "+sec(buff.shieldT);
if(art.id==="zhanxueDao")return"滑鏟派生器";
return"";
}
if(slot==="special"){
if(art.id==="jiuhengJian"){
const mx=G.enemies.reduce((m,e)=>Math.max(m,e.bleedStacks||0),0);
return mx>=5?"血爆就緒！":"流血 "+mx+"/5";
}
if(art.id==="xingyunBiao"){
const luopo=G.enemies.some(e=>e.hp>0&&(e.luopoT||0)>0);
const mx=G.enemies.reduce((m,e)=>Math.max(m,e.shihun||0),0);
return luopo?"失魂落魄·可引爆":mx>0?"失魂 "+mx+"/5":"需失魂前置";
}
if((art.id==="chunseSan"||art.id==="yinhunSan")&&b2.umbrellaT>0)
return"脫手傘維持 "+sec(b2.umbrellaT);
if(art.id==="chunseSan")return"繁花 "+Math.floor(st?st.res.fanhua:0)+"/50 啟動";
if(art.id==="zhibiShan"&&b2.shadowT>0)return"水影 "+sec(b2.shadowT)+" 閃回";
if(art.id==="youchenBiao"&&b2.ratT>0)return"鼠鼠維持 "+sec(b2.ratT);
if(art.id==="yaodianShan"&&b2.healT>0)return"治療中 "+sec(b2.healT);
if(art.id==="xuanshenQuan"){
if(b2.drunkT>0)return"醉臥姿態 "+sec(b2.drunkT);
return b2.mingdingT>0?"酩酊·可醉臥":"需酩酊";
}
if(art.id==="youchunSan"&&st&&st.phantom)return"幻影傘·可換位";
if(art.id==="pozhenDao"){
if(KG.ironOn)return"鐵衣開啟中";
const cd=KG.ironCdUntil-G.time;
return cd>0?"鐵衣冷卻 "+cd.toFixed(1)+"s":"鐵衣開關";
}
if(art.id==="zhanxueDao")return"刀勢 "+Math.floor(KG.res.zhanxueDao)+"/30";
if(art.id==="jiehuDao")return"吸附聚怪";
return"";
}
if(slot==="percept"){
if(G.perceptWindow>0)return"感知窗開啟";
return"";
}
return"";
}
const _kgPrevBuildSkillBar=buildSkillBar;
buildSkillBar=function(){
_kgPrevBuildSkillBar();
if(!G)return;
const art=maCurArt();if(!art)return;
document.querySelectorAll("#skillBar [data-slot]").forEach(b=>{
const slot=b.dataset.slot;
if(slot==="qing"){
const tag=b.querySelector(".slot-tag");
if(tag)tag.textContent="門派輕功";
return;
}
const fn=kgFn(art,slot),dev=kgIsDeviation(art,slot);
b.classList.toggle("deviation",dev);
b.dataset.fnType=fn;
const tag=b.querySelector(".slot-tag");
if(tag)tag.textContent=KG_SLOT_SHORT[slot]+"·"+kgFnLabel(art,slot);
const ic=b.querySelector(".ic");
if(ic&&dev)ic.textContent=FT[fn].icon;
if(!b.querySelector(".kg-state")){
const s=document.createElement("span");
s.className="kg-state";b.appendChild(s);
}
const note=art.keyGrammar&&art.keyGrammar.note;
b.title="鍵位語義"+b.title+
(note?"\n"+art.name+"："+note:"");
b.setAttribute("aria-label",art.name+" "+KG_SLOT_KEY[slot]+" "+
kgFnLabel(art,slot)+" "+((b.querySelector(".nm")||{}).textContent||""));
});
};
const _kgPrevUpdateSkillBar=updateSkillBar;
updateSkillBar=function(){
_kgPrevUpdateSkillBar();
if(!G)return;
const art=maCurArt();if(!art)return;
document.querySelectorAll("#skillBar [data-slot]").forEach(b=>{
const slot=b.dataset.slot;
const stEl=b.querySelector(".kg-state");
if(stEl){
const txt=kgSlotState(art,slot);
if(stEl.textContent!==txt)stEl.textContent=txt;
}
if(slot==="light"&&(art.id==="chunseSan"||art.id==="zhibiShan")&&KG.lightCharge){
const nm=b.querySelector(".nm");
if(nm)nm.textContent=art.id==="chunseSan"?"春飛燕·持續射擊":"旋風蓄力";
b.classList.add("ready");
}
if(slot==="heavy"){
const nm=b.querySelector(".nm");
if(art.id==="duanshuiDao"&&G.heavyCharge&&G.heavyCharge.t>.32&&nm)
nm.textContent="長按持續揮刀";
if(art.id==="sangouDao"){
const cd=(KG.cd.igniteUntil||0)-G.time;
const ov=b.querySelector(".cdov"),txt=b.querySelector(".cdtxt");
if(cd>0&&ov&&txt){
ov.style.height=clamp(cd/12*100,0,100)+"%";
txt.style.display="grid";txt.textContent=cd.toFixed(1);
b.classList.remove("ready");
}
}
}
if(slot==="special"&&art.id==="pozhenDao"&&KG.ironOn)b.classList.add("ready");
if(slot==="martial"&&art.id==="jiehuDao"&&G.maBuff&&G.maBuff.shieldT>0)
b.classList.add("ready");
});
};
/* ---------- 資源顯示：刀法 ---------- */
const _kgPrevResInfo=maResInfo;
maResInfo=function(art){
art=art||maCurArt();
if(art&&kgIsDao(art)&&G){
const buff=maEnsure();
if(art.id==="jiehuDao"){
const v=Math.floor(KG.res.jiehuDao);
return{name:"戰意",val:v,max:100,frac:v/100,
text:"戰意 "+v+" / 100"+(buff.shieldT>0?
" · 護盾狀態 "+buff.shieldT.toFixed(1)+"s（吸收 "+Math.ceil(buff.shieldAmt)+"）":
"（E 耗 40 開護盾狀態）")};
}
if(art.id==="pozhenDao"){
const v=Math.floor(G.player.inner);
return{name:"內力",val:v,max:Math.floor(maxInner()),frac:clamp(v/maxInner(),0,1),
text:"內力 "+v+(KG.ironOn?" · 鐵衣開啟中（每秒耗內力）":
G.time<KG.ironCdUntil?" · 鐵衣冷卻 "+(KG.ironCdUntil-G.time).toFixed(1)+"s":
"（←+K 鐵衣開關）")};
}
const v=Math.floor(KG.res.zhanxueDao);
return{name:"刀勢",val:v,max:100,frac:v/100,
text:"刀勢 "+v+" / 100（E 滑鏟派生器 · ←+K 瞬身耗 30）"};
}
return _kgPrevResInfo(art);
};
/* ---------- 鍵位語義表（武學卡/招式面板/圖鑑/教學） ---------- */
function kgMoveName(art,slot){
const m=art.moves;
if(slot==="light")return m.light.map(x=>x.name).join(" → ");
if(slot==="derive")return(m.derivative[0]||{}).name||"派生";
if(slot==="percept")return m.perception.name;
return(m[slot]||{}).name||"";
}
function kgGrammarTableHtml(art){
const rows=KG_SLOTS.map(slot=>{
const fn=kgFn(art,slot),dev=kgIsDeviation(art,slot);
return"<div><b>"+KG_SLOT_KEY[slot]+"</b><span>"+
"<span class=\"kg-fn"+(dev?" dev":"")+"\">"+kgFnLabel(art,slot)+
(dev?" · 偏離":"")+"</span> "+kgMoveName(art,slot)+"</span></div>";
}).join("");
return"<div class=\"kg-grammar\"><b>鍵位語義</b>（鍵位是輸入文法，功能由武學定義"+
(art.keyGrammar&&art.keyGrammar.baseline?"；本套為基準型":"")+"）"+
"<div class=\"kg-table\">"+rows+"</div>"+
(art.keyGrammar&&art.keyGrammar.note?
"<small style=\"color:var(--ink2)\">"+art.keyGrammar.note+"</small>":"")+"</div>";
}
const _kgPrevArtCard=maArtCardHtml;
maArtCardHtml=function(art,slot){
let html=_kgPrevArtCard(art,slot);
const table=kgGrammarTableHtml(art);
const idx=html.lastIndexOf("<div class=\"shop-row\">");
if(idx>0)html=html.slice(0,idx)+table+html.slice(idx);
else html+=table;
return html;
};
function kgAppendGrammarSec(title,arts){
const box=document.querySelector("#modalBox");
if(!box||box.querySelector(".kg-grammar-sec"))return;
const div=document.createElement("div");
div.className="build-sec kg-grammar-sec";
div.innerHTML="<h4>"+title+"</h4>"+
"<p style=\"font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0 0 6px\">"+
"<b>按鍵文法</b>：鍵位只是輸入位置，功能由武學定義。輕擊可蓄力升空"+
"（春色傘式按住 J，春飛燕型）、重擊可非攻擊狀態（三垢刀式點按 K "+
"嗔焰點燃業火）、武學鍵可架勢/地形/嘲諷/累積/狀態、特殊鍵可引爆/"+
"治療/召喚維持/換位/醉臥。取消與連段依招式標籤不依槽位，寶石秘技"+
"通用插入不變；非攻擊鍵同樣可被取消窗插入與接出。下方招式列每格"+
"標示功能與狀態（狀態剩餘/召喚維持/蓄力檔位/架勢中），冷卻與成本"+
"依功能：狀態持續＋冷卻、蓄力檔位資源、召喚維持成本、引爆需前置層數。</p>"+
arts.map(a=>"<b>"+a.name+"</b>"+kgGrammarTableHtml(a)).join("");
box.appendChild(div);
}
const _kgPrevOpenMoves=openMoveList;
openMoveList=function(){
_kgPrevOpenMoves();
if(!G)return;
const arts=[maCurArt(),maOtherArt()].filter(Boolean);
kgAppendGrammarSec("鍵位語義表 · 當前雙武學",arts);
};
const _kgPrevOpenHelp=openHelp;
openHelp=function(){
_kgPrevOpenHelp();
const arts=G?[maCurArt(),maOtherArt()].filter(Boolean):
[MA_BY_ID.wumingJian,MA_BY_ID.chunseSan,MA_BY_ID.sangouDao];
kgAppendGrammarSec("按鍵文法教學 · 鍵位語義",arts);
};
const _kgPrevOpenCodex=openCodex;
openCodex=function(h){
_kgPrevOpenCodex(h);
kgAppendGrammarSec("圖鑑 · 全武學鍵位語義表",MA_ARTS.slice());
};
const _kgPrevOpenMartial=openMartialArts;
openMartialArts=function(focusSlot){
_kgPrevOpenMartial(focusSlot);
const box=document.querySelector("#modalBox");
if(box&&!box.querySelector(".kg-intro")){
const div=document.createElement("div");
div.className="build-sec kg-intro";
div.innerHTML="<h4>按鍵文法：換武學＝換鍵位語義</h4>"+
"<p style=\"font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0\">"+
"同一顆鍵在不同武學功能不同：輕擊可蓄力（春色）、重擊可狀態"+
"（三垢嗔焰）或長按持續（斷水）、武學鍵可架勢/地形/嘲諷/累積、"+
"特殊鍵可引爆/治療/召喚/換位/醉臥。每張武學卡附鍵位語義表，"+
"偏離通用文法者標紅；無名劍/無名槍/懸鋒槍為基準型。</p>";
const head=box.querySelector(".modal-head");
if(head&&head.nextSibling)box.insertBefore(div,head.nextSibling);
else box.appendChild(div);
}
};
/* 摘要行附鍵位語義（門派卡/構築/兵器庫） */
if(typeof window.maSlotSummary==="function"){
const _kgPrevSummary=window.maSlotSummary;
window.maSlotSummary=function(art){
return _kgPrevSummary(art)+" 鍵位語義：輕["+kgFnLabel(art,"light")+
"] 重["+kgFnLabel(art,"heavy")+"] 武["+kgFnLabel(art,"martial")+
"] 特["+kgFnLabel(art,"special")+"]";
};
}
/* ---------- 開局 ---------- */
const _kgPrevStart=startGame;
startGame=function(sectIdx){
_kgPrevStart(sectIdx);
if(!G)return;
KG.cd={};KG.lightCharge=null;KG.sustainT=0;KG.sustainFree=0;
KG.ironOn=false;KG.ironCdUntil=0;KG.poseAnim=null;KG.poseUntil=0;
KG.res={jiehuDao:50,pozhenDao:0,zhanxueDao:0};
kgEnsure();
buildSkillBar();updateHud();
const art=maCurArt();
setTimeout(()=>{if(G&&!G.dead)toast(
"<b>按鍵文法</b>：鍵位是輸入位置，功能由武學定義。當前「<b>"+
(art?art.name:"")+"</b>」"+(art&&art.keyGrammar&&art.keyGrammar.note?
"——"+art.keyGrammar.note:"")+
"。招式列每格標功能與狀態，換武學先看鍵位語義（T 面板）。");},5200);
};
/* ---------- 驗證掛鉤 ---------- */
window.WUXIA_KEYGRAMMAR={
functionTypes:Object.keys(FT),baseline:KG_BASE,
grammar:()=>MA_ARTS.map(a=>({id:a.id,name:a.name,baseline:!!a.keyGrammar.baseline,
slots:Object.assign({},a.keyGrammar.slots),deviations:a.deviations.slice(),
note:a.keyGrammar.note})),
deviations:()=>MA_ARTS.filter(a=>!a.keyGrammar.baseline)
.map(a=>({id:a.id,deviations:a.deviations})),
state:()=>({cd:Object.assign({},KG.cd),ironOn:KG.ironOn,
lightCharge:!!KG.lightCharge,
lightChargeDetail:KG.lightCharge?{artId:KG.lightCharge.artId,
started:!!KG.lightCharge.started,firing:!!KG.lightCharge.firing,
exhausted:!!KG.lightCharge.exhausted,shots:KG.lightCharge.shots||0}:null,
endurance:G&&G.maRes?Math.round(G.maRes.endurance):null,
res:Object.assign({},KG.res),
pose:KG.poseAnim,cur:G?maCurArt().id:null}),
slotState:(slot)=>G?kgSlotState(maCurArt(),slot):"",
};
if(window.WUXIA_MARTIAL)window.WUXIA_MARTIAL.keyGrammar=window.WUXIA_KEYGRAMMAR.grammar;
renderSelect();
})();
