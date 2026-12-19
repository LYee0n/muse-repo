/* ================= 二期：扇/傘/繩鏢/手甲/雙刀 + 招式列一致性 =================
   原則：門派不提供主動招式（只給被動/輕功/勁路傾向/偏好加成）；
   所有主動招式唯一來源＝當前武器綁定的武學（基礎招式，無寶石完整可玩）；
   下方招式列逐格對應武學槽位，核心秘技（5）與奇術（Z/X）為額外插入欄。
   二期武學依 MARTIAL_ARTS_MOVES.md 第 7–11、13–20 節逐套實作。 */
(function(){
"use strict";
/* ---------- 新武器類型註冊 ---------- */
const MA2_WEAPONS=[
 {id:"shan",name:"扇",cat:"奇門 · 風刃",range:150,arc:64,cd:.40,dmg:.90,knock:110,special:"windblade",specName:"扇風刃",desc:"摺扇開合之間風刃成形，中距離投射、深度判定窄，乘風追擊浮空之敵。",color:"#bfe0d2",path:"rou",rhythm:"輕",martial:"乘風扇舞",martialDesc:"扇風騰空追擊浮空敵人"},
 {id:"san",name:"傘",cat:"奇門 · 脫手",range:104,arc:96,cd:.44,dmg:.94,knock:130,special:"umbrellaspin",specName:"傘旋袖劍",desc:"油紙傘近身傘擊袖劍連刺（基礎文法）；春色傘式另有升空射擊、飛花彈道與脫手傘自動射擊等遠程核心，定身、治療、幻影換位皆由此出。",color:"#e8b8c4",path:"rou",rhythm:"輕",martial:"飛花傘舞",martialDesc:"飛花定身後袖劍連刺"},
 {id:"shengbiao",name:"繩鏢",cat:"軟兵 · 拉拽",range:146,arc:52,cd:.46,dmg:.98,knock:90,special:"ropepull",specName:"繩鏢縛足",desc:"繩鏢甩擊中距離拉拽縛足，鼠鼠協攻、失魂引爆、聚怪斷招。",color:"#e0a89a",path:"ji",rhythm:"輕",martial:"遊塵甩鏢",martialDesc:"甩鏢拉拽並連續踢倒"},
 {id:"shoujia",name:"手甲",cat:"拳掌 · 連打",range:76,arc:84,cd:.27,dmg:.86,knock:120,special:"fistflurry",specName:"鷹隼追擊",desc:"鋼製手甲拳拳到肉，六段連打末段召鷹隼追擊；蓄力重拳耗天志。",color:"#c8ccd4",path:"ji",rhythm:"輕",martial:"垂象砸拳",martialDesc:"躍起砸拳，鷹隼穿梭追擊"},
 {id:"shuangdao",name:"雙刀",cat:"短兵 · 連斬",range:86,arc:104,cd:.30,dmg:.92,knock:100,special:"twinbleed",specName:"雙刀血槽",desc:"雙刀連斬節奏極快，業火形態與酩酊派生兩種打法。",color:"#e8d2c2",path:"ji",rhythm:"輕",martial:"旋衝雙斬",martialDesc:"旋轉衝刺多段斬"},
];
const MA2_MOVES={
 shan:{light:["扇風刃·一","扇風刃·二","扇風刃·三"],heavy:"聚風重扇",derive:"乘風追擊",counter:"借風反扇",exclusive:"乘風追擊",dash:"疾風扇",
  skills:[["扇風連刃","扇","proj",4,16],["風牆後跳","牆","guard",8,12],["乘風追擊","乘","rush3",5,16],["旋扇風暴","旋","spin",9,24]]},
 san:{light:["傘擊","袖劍刺","傘旋掃"],heavy:"傘面重掃",derive:"袖劍連刺",counter:"撐傘反震",exclusive:"袖劍連刺",dash:"疾風傘",
  skills:[["袖劍連刺","袖","rush3",4.5,14],["飛花定身","花","root",8,16],["傘旋護身","旋","spinGuard",10,20],["花雨傘陣","雨","rain",15,40]]},
 shengbiao:{light:["甩鏢一式","甩鏢二式","甩鏢三式"],heavy:"重甩擊倒",derive:"拉拽踢倒",counter:"繩圈反縛",exclusive:"拉拽踢倒",dash:"疾風鏢",
  skills:[["甩鏢拉拽","拉","pull",6,16],["繩圈聚怪","圈","root",8,18],["鏢影連甩","影","multi",5,14],["索天鏢雨","索","rain",15,40]]},
 shoujia:{light:["直拳","擺拳","勾拳"],heavy:"蓄力重拳",derive:"反擊拳",counter:"卸勢反拳",exclusive:"反擊拳",dash:"疾風拳",
  skills:[["連環拳擊","拳","multi",4.5,14],["升龍挑拳","升","launch",6,16],["鐵山靠撞","靠","dashLine",6,18],["鷹隼拳風","鷹","sweep",7,20]]},
 shuangdao:{light:["左刀斬","右刀斬","交叉斬"],heavy:"交叉重斬",derive:"斷罪追斬",counter:"雙刀反斬",exclusive:"斷罪追斬",dash:"疾風雙刀",
  skills:[["雙刀連斬","連","multi",4.5,14],["旋衝斬","旋","dashLine",6,18],["踢刀旋斬","踢","spin",7,18],["業火刀雨","業","rain",15,40]]},
};
const MA2_COMMANDS={
 shan:{dash:"突進扇斬",launch:"挑飛風",anti:"對空扇",back:"風牆後跳",slam:"旋扇墜",low:"掃葉扇風",airDash:"乘風掠影",airLaunch:"挑空扇"},
 san:{dash:"袖劍突進",launch:"傘挑飛",anti:"對空傘",back:"後躍飛花",slam:"撐傘墜擊",low:"掃腿傘旋",airDash:"掠空傘旋",airLaunch:"挑空傘"},
 shengbiao:{dash:"鏢突進",launch:"鏢挑飛",anti:"對空鏢",back:"後躍甩鏢",slam:"墜鏢下砸",low:"掃腿繩鏢",airDash:"掠空甩鏢",airLaunch:"挑空鏢"},
 shoujia:{dash:"衝拳",launch:"升龍拳",anti:"對空拳",back:"後躍拳風",slam:"砸地拳",low:"掃堂腿",airDash:"掠空拳擊",airLaunch:"挑空拳"},
 shuangdao:{dash:"旋衝斬",launch:"挑飛雙刀",anti:"對空雙斬",back:"後閃踢刀",slam:"交叉墜斬",low:"掃堂雙刀",airDash:"掠空旋斬",airLaunch:"挑空雙刀"},
};
const MA2_VFX={
 shan:{c:"#d8f0e2",c2:"#4d9a82",shape:"fan",w:7,mat:"leaf"},      /* 扇風刃+落葉 */
 san:{c:"#f2d8e2",c2:"#c46a86",shape:"ring",w:6,mat:"petal"},    /* 傘旋+花瓣 */
 shengbiao:{c:"#f0d2c2",c2:"#b3392b",shape:"snake",w:4,mat:"spark"},/* 紅繩蛇形+鏢光 */
 shoujia:{c:"#e2e6ec",c2:"#7a8aa0",shape:"blunt",w:8,mat:"spark"},/* 拳風鈍光+鷹羽 */
 shuangdao:{c:"#f2e2d2",c2:"#c94a38",shape:"twin",w:7,mat:"ink"}, /* 雙弧刀光+墨痕 */
};
MA2_WEAPONS.forEach(w=>{
  if(WBY[w.id])return;
  WEAPONS.push(w);WBY[w.id]=w;
  WEAPON_META[w.id]=[w.path,w.rhythm,w.martial,w.martialDesc];
  WEAPON_MOVES[w.id]=MA2_MOVES[w.id];
  WEAPON_MOVES[w.id].dash=MA2_COMMANDS[w.id].dash;
  COMMAND_MOVES[w.id]=MA2_COMMANDS[w.id];
  WEAPON_VFX[w.id]=MA2_VFX[w.id];
  const im=new Image();im.src=window.ART_ASSETS["weapon-"+w.id];ART_IMG["weapon-"+w.id]=im;
});
/* 寶石相容：新武器加入對應武學寶石白名單（相容只看武器類型+標籤） */
[["liekong","shuangdao"],["bingfeng","shuangdao"],["suohou","shoujia"],
 ["huixuan","shan"],["huixuan","san"],["tiaofei","shengbiao"]].forEach(([gid,wid])=>{
  const g=MARTIAL_GEMS.find(x=>x.id===gid);
  if(g&&g.allowWeapons&&!g.allowWeapons.includes(wid))g.allowWeapons.push(wid);
});

/* ---------- 武學資料（槽位/資源/搓招/路線/心法/解鎖） ---------- */
const L2=(name,range,arc,tags)=>({name,range:range||100,arc:arc||90,depth:46,
  tags:tags||["近戰"],cancel:["heavy","derive","swap","gem"]});
const C2=(dash,launch,anti,back,low,gs,slam,ad,al)=>[
 {input:"→→+J",id:"dash",name:dash},{input:"↓↑+E",id:"launch",name:launch},
 {input:"↑+J",id:"anti",name:anti},{input:"←+K",id:"back",name:back},
 {input:"↓+J",id:"low",name:low},{input:"↓+K",id:"groundSlam",name:gs},
 {input:"空中↓+J",id:"slam",name:slam},{input:"空中→→+J",id:"airDash",name:ad},
 {input:"空中↑+J",id:"airLaunch",name:al}];
const MA2_ARTS=[
{id:"zhibiShan",name:"執筆扇式",weaponType:"shan",path:"rou",role:"遠程輸出 · 浮空追擊",
 desc:"風牆彈道式：輕擊扇風刃彈道、輕蓄旋風浮空上滯骨、重擊三段近身扇擊；風牆阻敵並給彈道增傷（餵春色射擊），特殊鍵突進挑擊留水影，感知追擊浮空/滯骨/定身之敵。",
 resource:{name:"露水",max:100,gain:"扇風刃命中 +6、重擊三段命中 +4、卸勢 +15",spend:"風牆 10",cycle:"輕擊彈道累積露水 → 風牆彈道增傷 → 輕蓄旋風/突進挑擊上滯骨 → 感知追擊（乘風五連）"},
 moves:{
  light:[L2("扇風刃·一",330,36,["投射"]),L2("扇風刃·二",340,36,["投射"]),L2("扇風刃·三",360,42,["投射"])],
  heavy:{name:"執筆三段",desc:"點按 K：近身扇擊三段",tags:["近戰"]},
  charged:{name:"突進兩段斬",desc:"按住 K 蓄力：突進兩段斬，蓄滿吸附距離更遠",tags:["近戰","位移","蓄力"]},
  martial:{name:"風牆騰空",cd:12,cost:0,desc:"耗露水 10：風牆 8 秒擊退近敵、阻擋投射與非精英敵人，騰空後跳帶閃避判定；彈道增傷 +20%（可疊 2 層，餵春色射擊），風牆結束得乘風，同鍵再按，派生空中追擊",tags:["控制","位移"]},
  special:{name:"突進挑擊",desc:"←+K：突進挑擊浮空並上滯骨，留水影 5 秒再按閃回；敵人浮空/滯骨/定身時改感知追擊騰空三連，乘風五連",tags:["近戰","浮空","位移"]},
  derivative:[{trigger:"風牆騰空後",name:"乘風追擊",desc:"空中追擊連段，命中回復露水"}],
  perception:{condition:"敵人浮空/滯骨/定身",name:"感知追擊提示",desc:"特殊技亮起，騰空追擊三連（乘風五連）"} ,
  swap:{name:"切入風刃",desc:"易武切入扇風刃彈道一道"},
  airLight:{name:"空中扇風"},airFall:{name:"旋扇下墜"},
  commands:C2("突進斬","挑飛風","對空扇","突進挑擊","掃葉扇風","震地扇風","旋扇墜","乘風掠影","挑空扇")},
 routes:["E 風牆彈道增傷 → R 易武切春色傘升空射擊/脫手傘吃增傷 → 切回 ←+K 感知追擊定身之敵",
  "按住 J 輕蓄旋風浮空上滯骨 → ←+K 感知追擊三連 → 空中↓+J 旋扇下墜",
  "←+K 突進挑擊留水影 → 輕擊彈道 → ←+K 閃回水影拉開",
  "寶石插入：風牆後插入寶石秘技 → 再按 E 追擊接回"],
 synergy:{pairPath:"rou",effect:"與春色傘式成牽絲·玉流派：風牆彈道增傷餵春色射擊，春色飛花定身餵執筆感知追擊"},
 unlock:{type:"steal",hint:"偷師挑戰（精英/Boss/秘境石碑）或兵器庫秘笈",price:260},
 gemTags:["投射","浮空","位移"],
 xinfa:{id:"zhibiXinfa",name:"執筆心訣",tiers:["Lv.5：風牆持續 +3 秒","Lv.10：乘風常駐至落地","Lv.15：空中追擊命中回復露水全滿"]}},
{id:"yaodianShan",name:"藥典扇式",weaponType:"shan",path:"rou",role:"續航治療 · 護盾",
 desc:"水人治療式（單人化）：輕擊遠程四段水袖彈道是唯一常規攻擊，重擊是治療鍵；召喚水人定點治療並攻擊同帶敵人，水流治療給護盾。",
 resource:{name:"露水",max:100,gain:"輕擊彈道命中 +7、重擊治療 +12、水人治療期間緩回",spend:"水流治療 50、聚露蓄力 20",cycle:"遠程輕擊累積露水 → 重擊治療回露水 → 水人召喚續航 → 耗露水治療護盾 → 易武輸出"},
 moves:{
  light:[L2("水袖扇擊·一",320,36,["投射"]),L2("水袖扇擊·二",330,36,["投射"]),L2("水袖扇擊·三",340,40,["投射"]),L2("水袖扇擊·四",360,44,["投射"])],
  heavy:{name:"水袖治療",desc:"點按 K：治療自身並回露水（非攻擊，治療鍵）",tags:["治療"]},
  charged:{name:"聚露蓄力",desc:"按住 K 蓄力：耗露水回復自身並給護盾，蓄滿護盾更厚",tags:["治療","護盾","蓄力"]},
  martial:{name:"召喚水人",cd:15,cost:0,desc:"水人定點 7 秒：治療範圍內自身並攻擊同深度帶敵人；露水滿時再按 E 感知大治療",tags:["治療","持續","召喚"]},
  special:{name:"水流治療",desc:"←+K：耗露水 50 持續回復＋護盾",tags:["治療","護盾","持續"]},
  derivative:[{trigger:"露水滿且水人存在",name:"感知大治療",desc:"大範圍治療並給護盾"}],
  perception:{condition:"自身低血",name:"低血治療提示",desc:"特殊技亮起，水流治療優先"},
  swap:{name:"切入治療波",desc:"易武切入治療波回復自身"},
  airLight:{name:"空中水袖"},airFall:{name:"水花墜"},
  commands:C2("水袖突進","水柱挑飛","對空水袖","後躍治療","掃葉水波","水花震地","水花墜","掠空水袖","挑空水袖")},
 routes:["遠程輕擊四段累積露水 → E 召喚水人 → ←+K 水流治療護盾 → R 易武切傘增傷輸出",
  "聚露蓄力護盾 → 水人治療 → 露水滿再按 E 大治療",
  "寶石插入：水人期間插入寶石秘技輸出，治療不斷"],
 synergy:{pairPath:"rou",effect:"與柔控武學成流派：治療效果提升、露水回復加速"},
 unlock:{type:"sect",hint:"門派/偷師或兵器庫秘笈",price:220},
 gemTags:["投射","治療","持續"],
 xinfa:{id:"yaodianXinfa",name:"藥典心訣",tiers:["Lv.5：水人持續 +3 秒","Lv.10：治療溢出轉護盾","Lv.15：露水滿時治療附帶淨化與霸體"]}},
{id:"caoyeShan",name:"草野扇式",weaponType:"shan",path:"rou",role:"風場增益 · 瞬移輸出",
 desc:"風場瞬移式：瞬移揮扇獲流風，周身風場增益傷敵，流風強化二段風場。",
 resource:{name:"流風",max:100,gain:"瞬移揮扇命中獲得流風狀態",spend:"流風強化武學技二段風場",cycle:"←+K 瞬移獲流風 → E 二段風場 → 輕擊風刃 → 易武收尾"},
 moves:{
  light:[L2("風刃·一",195,46,["投射"]),L2("風刃·二",205,46,["投射"]),L2("風刃·三",215,54,["投射"])],
  heavy:{name:"旋風扇",desc:"點按 K：旋風扇小範圍聚怪",tags:["近戰","範圍","控制"]},
  charged:{name:"蓄力風刃",desc:"按住 K 蓄力：穿透風刃，蓄滿更遠更痛",tags:["投射","蓄力"]},
  martial:{name:"周身風場",cd:12,cost:0,desc:"風場 5 秒：自身移速/攻速提升並傷敵；有流風時強化二段風場，同鍵再按，派生",tags:["範圍","持續"]},
  special:{name:"瞬移揮扇",desc:"←+K：瞬移至敵側弧形風刃三段，獲流風，位移無敵幀",tags:["投射","位移"]},
  derivative:[{trigger:"流風狀態武學技後",name:"二段風場",desc:"風場擴大並追加風刃爆發"}],
  perception:{condition:"敵人聚集",name:"聚怪提示",desc:"重擊亮起，旋風扇聚怪"},
  swap:{name:"切入瞬移風刃",desc:"易武切入瞬移風刃"},
  airLight:{name:"空中風刃"},airFall:{name:"旋風墜"},
  commands:C2("瞬移扇","風柱挑飛","對空風刃","後瞬風刃","掃葉旋風","旋風震地","旋風墜","掠空風刃","挑空風刃")},
 routes:["←+K 瞬移獲流風 → E 二段風場 → 再按 E 風刃爆發 → 輕擊三段",
  "旋風扇聚怪 → 風場傷敵 → 蓄力風刃穿透收尾",
  "寶石插入：風場期間插入寶石秘技，增益全吃"],
 synergy:{pairPath:"rou",effect:"與柔控武學成流派：流風持續延長、風場增益提升"},
 unlock:{type:"explore",hint:"探索線索/門派或兵器庫秘笈",price:240},
 gemTags:["投射","位移","範圍"],
 xinfa:{id:"caoyeXinfa",name:"草野心訣",tiers:["Lv.5：流風持續翻倍","Lv.10：瞬移可穿敵並留風刃","Lv.15：風場期間輕擊附帶瞬移追擊"]}},
{id:"sanJichu",name:"傘基礎武學",weaponType:"san",path:"rou",role:"近身傘擊 · 基礎文法",base:true,
 desc:"基礎傘式：只有近身招式組——傘擊袖劍三段、傘面重掃、撐傘飛天、袖劍連刺、後躍飛花。飛花彈道與脫手傘射擊等遠程核心是春色傘式專屬。",
 resource:{name:"繁花",max:100,gain:"傘擊/袖劍命中 +6",spend:"後躍飛花 10",cycle:"近身傘擊累積繁花 → 袖劍連刺/傘旋掃收尾 → 後躍飛花拉開距離"},
 moves:{
  light:[L2("傘擊",104,96),L2("袖劍刺",112,64),L2("傘旋掃",118,120,["近戰","範圍"])],
  heavy:{name:"傘面重掃",desc:"點按 K：傘面重掃擊退",tags:["近戰","範圍"]},
  charged:{name:"撐傘飛天",desc:"按住 K 蓄力：升空範圍傷，蓄滿落下強化範圍攻擊；蓄力可被受擊中斷",tags:["近戰","範圍","蓄力"]},
  martial:{name:"袖劍連刺",cd:5,cost:0,desc:"突進袖劍三連刺，命中後再按 E 傘旋掃派生",tags:["近戰","位移"]},
  special:{name:"後躍飛花",desc:"←+K：耗繁花 10 後躍拉開距離並飛花短定身",tags:["控制","位移"]},
  derivative:[{trigger:"袖劍連刺後",name:"傘旋掃",desc:"傘面大範圍旋掃追擊"}],
  perception:{condition:"卸勢成功",name:"撐傘反震",desc:"感知反制傘面反震"},
  swap:{name:"切入傘旋掃",desc:"易武切入傘面旋掃"},
  airLight:{name:"空中傘旋"},airFall:{name:"撐傘墜擊"},
  commands:C2("袖劍突進","傘挑飛","對空傘","後躍飛花","掃腿傘旋","傘面震地","撐傘墜擊","掠空傘旋","挑空傘")},
 routes:["輕擊三段傘擊袖劍 → E 袖劍連刺 → 再按 E 傘旋掃 → ←+K 後躍飛花拉開",
  "蓄力撐傘飛天升空 → 落下範圍攻擊 → 輕擊三段",
  "寶石插入：傘旋掃取消窗插入寶石秘技 → 袖劍連刺接回"],
 synergy:{pairPath:"rou",effect:"與柔控武學成流派：定身時間延長"},
 unlock:{type:"start",hint:"基礎武學",price:0},
 gemTags:["近戰","範圍"],xinfa:null},
{id:"chunseSan",name:"春色傘式",weaponType:"san",path:"rou",role:"遠程核心 · 定身控場",
 desc:"遠程核心式（九重春色）：輕重擊是近身花傘擊（前後搖大，命中附短定身餵飛花），遠程輸出靠輕擊蓄力春飛燕——按住 J 升空後在蓄力過程中持續射擊、持續耗耐力，鬆開或耐力耗光停射下落——加飛花彈道定身、脫手傘自動射擊與蓄力飛天下落；繁花循環維持脫手傘。",
 resource:{name:"繁花",max:100,gain:"輕重傘擊命中 +6、春飛燕持續射擊命中 +3、飛花定身命中 +15",spend:"春飛燕持續射擊每秒耗耐力 26（耐力耗光停射）；脫手傘啟動需繁花≥50，維持每秒耗 10（再按收傘）",cycle:"按住 J 春飛燕持續射擊耗耐力、命中累積繁花 → 飛花定身 → 脫手傘維持射擊 → 易武切扇浮空強化彈道"},
 moves:{
  light:[L2("花傘點刺",108,72),L2("袖劍穿花",116,58),L2("傘面旋花",122,132,["近戰","範圍","控制"])],
  heavy:{name:"傘擊四段",desc:"點按 K：近身傘擊四段（前後搖大）；輕擊後搖點按改交叉派生旋傘回風（迴旋傘來回彈道）",tags:["近戰"]},
  charged:{name:"花天傘舞",desc:"按住 K 蓄力：撐傘飛起周身範圍傷並散射花瓣彈道，空中蓄力依時長分普通/強化下落；蓄力可被受擊中斷",tags:["投射","範圍","蓄力"]},
  martial:{name:"飛花勁",cd:12,cost:0,desc:"飛花彈道定身非精英 3 秒（連續定身衰減），Boss/精英削架勢；命中回繁花，再按 E 袖劍連刺",tags:["投射","控制"]},
  special:{name:"脫手傘",desc:"←+K：繁花≥50 拋傘自動跟隨射擊（每秒耗繁花 10，再按收傘），自身持袖劍可易武；浮空敵強化彈道並延長浮空",tags:["投射","持續","召喚"]},
  derivative:[{trigger:"飛花定身命中後",name:"袖劍連刺",desc:"再按 E 袖劍三連刺追擊定身敵人；交叉派生：輕後搖點按 K 旋傘回風（迴旋傘來回）、重後搖點按 J 袖劍追花突進"}],
  perception:{condition:"敵人浮空且脫手傘存在",name:"強化彈道提示",desc:"脫手傘彈道強化並延長浮空"},
  swap:{name:"切入飛花",desc:"易武切入飛花彈道短暫定身"},
  airLight:{name:"空中傘旋"},airFall:{name:"撐傘墜擊"},
  commands:C2("袖劍追花","傘挑飛","對空傘","脫手傘","掃腿傘旋","傘面震地","撐傘墜擊","掠空傘旋","挑空傘")},
 routes:["按住 J 春飛燕蓄力中持續射擊（耗耐力至耗光）回繁花 → E 飛花定身 → 再按 E 袖劍連刺 → ←+K 脫手傘維持射擊 → R 易武切扇浮空強化彈道",
  "輕擊三段近身傘擊 → 後搖點按 K 旋傘回風；重擊四段 → 後搖點按 J 袖劍追花",
  "寶石插入：脫手傘維持期間插入寶石秘技，彈道同步"],
 synergy:{pairPath:"rou",effect:"與執筆扇式成牽絲·玉流派：飛花定身餵執筆感知追擊，執筆風牆彈道增傷餵春色射擊"},
 unlock:{type:"steal",hint:"偷師挑戰（精英/Boss/秘境石碑）或兵器庫秘笈",price:260},
 gemTags:["投射","蓄力","控制","持續","近戰"],
 xinfa:{id:"chunseXinfa",name:"春色心訣",tiers:["Lv.5：脫手傘啟動門檻繁花 25、維持消耗減半（每秒 5）","Lv.10：定身不衰減","Lv.15：脫手傘雙彈道"]}},
{id:"yinhunSan",name:"引魂傘式",weaponType:"san",path:"rou",role:"脫手治療 · 增傷",
 desc:"引魂治療式（單人化）：輕擊三段飛花彈道，擲傘增傷治療，脫手傘自動治療自身並回露水，旋傘延長氣竭。",
 resource:{name:"露水",max:100,gain:"輕擊彈道命中 +6、脫手傘治療期間緩回",spend:"脫手傘治療 40",cycle:"遠程輕擊累積露水 → 擲傘增傷 → 脫手傘治療續航 → 易武切藥典扇雙召喚"},
 moves:{
  light:[L2("引魂飛花·一",320,36,["投射"]),L2("引魂飛花·二",330,36,["投射"]),L2("引魂飛花·三",350,44,["投射"])],
  heavy:{name:"旋傘掃擊",desc:"點按 K：旋傘掃擊擊退",tags:["近戰","範圍"]},
  charged:{name:"推傘旋轉",desc:"按住 K 蓄力：推傘旋轉多段，命中氣竭敵人延長氣竭，蓄滿強化",tags:["近戰","範圍","蓄力"]},
  martial:{name:"擲傘增傷",cd:15,cost:0,desc:"自身增傷 12 秒＋治療；與藥典扇式同流派增傷提升；增傷期間輕擊末段再按 J 追加袖劍",tags:["治療","持續"]},
  special:{name:"脫手傘治療",desc:"←+K：耗露水 40，傘漂浮自動治療自身 8 秒、治療效果提升並回露水，自身持袖劍",tags:["治療","持續","召喚"]},
  derivative:[{trigger:"增傷期間",name:"追加袖劍",desc:"輕擊派生追加袖劍一段"}],
  perception:{condition:"敵人氣竭",name:"延長氣竭提示",desc:"蓄力技亮起，推傘延長氣竭"},
  swap:{name:"切入治療傘影",desc:"易武切入治療傘影回復自身"},
  airLight:{name:"空中傘旋"},airFall:{name:"旋傘墜"},
  commands:C2("袖劍突進","傘挑飛","對空傘","後躍治療","掃腿傘旋","傘面震地","旋傘墜","掠空傘旋","挑空傘")},
 routes:["E 擲傘增傷 → ←+K 脫手傘治療 → 袖劍連段 → R 易武切藥典扇水人雙召喚",
  "推傘旋轉延長氣竭 → F 處決 → 增傷收尾",
  "寶石插入：增傷期間插入寶石秘技全吃增傷"],
 synergy:{pairPath:"rou",effect:"與藥典扇式同流派：增傷提升、治療效果提升"},
 unlock:{type:"steal",hint:"偷師挑戰（精英/Boss/秘境石碑）或兵器庫秘笈",price:260},
 gemTags:["投射","治療","持續"],
 xinfa:{id:"yinhunXinfa",name:"引魂心訣",tiers:["Lv.5：增傷持續 +6 秒","Lv.10：脫手傘同時攻擊敵人","Lv.15：氣竭延長上限翻倍"]}},
{id:"youchunSan",name:"遊春傘式",weaponType:"san",path:"ji",role:"迴旋傘 · 幻影換位",
 desc:"幻影換位式：迴旋傘來回兩段傷並留幻影傘，撐傘旋轉聚怪，與幻影交換位置與深度帶。",
 resource:{name:"殘紅",max:100,gain:"傘擊/迴旋傘命中 +8",spend:"葬花狀態每把迴旋傘耗 15",cycle:"蓄力迴旋傘留幻影 → 旋轉聚怪 → 換位脫身/追擊 → 葬花連擲"},
 moves:{
  light:[L2("殘紅傘擊",110,88),L2("袖劍迴旋",114,76),L2("迴旋傘掃",126,140,["近戰","範圍"])],
  heavy:{name:"旋傘重掃",desc:"點按 K：旋傘重掃擊退",tags:["近戰","範圍"]},
  charged:{name:"擲迴旋傘",desc:"按住 K 蓄力：迴旋傘來回兩段傷，最遠處生成幻影傘 5 秒",tags:["投射","蓄力"]},
  martial:{name:"葬花狀態",cd:16,cost:0,desc:"葬花 12 秒：霸體，輕擊自動丟迴旋傘來回傷（每把耗殘紅 15）",tags:["投射","持續"]},
  special:{name:"撐傘旋轉",desc:"←+K：撐傘旋轉多段聚怪可移動；場上有幻影傘時與之交換位置與深度帶，再按換回並原地傷害",tags:["近戰","範圍","位移"]},
  derivative:[{trigger:"換位後",name:"旋傘掃",desc:"換位後派生旋傘掃擊"}],
  perception:{condition:"幻影傘存在",name:"換位提示",desc:"特殊技亮起，可與幻影傘換位"},
  swap:{name:"切入迴旋傘",desc:"易武切入迴旋傘一道"},
  airLight:{name:"空中傘旋"},airFall:{name:"旋傘墜"},
  commands:C2("迴旋傘突進","傘挑飛","對空傘","幻影換位","掃腿傘旋","傘面震地","旋傘墜","掠空傘旋","挑空傘")},
 routes:["蓄力迴旋傘留幻影 → ←+K 旋轉聚怪 → ←+K 換位 → 再按 ←+K 旋傘掃",
  "E 葬花狀態 → 輕擊連擲迴旋傘 → 換位脫身",
  "寶石插入：葬花期間插入寶石秘技，迴旋傘同步"],
 synergy:{pairPath:"ji",effect:"與疾影武學成流派：幻影傘持續延長、換位冷卻縮短"},
 unlock:{type:"steal",hint:"偷師挑戰（精英/Boss/秘境石碑）或兵器庫秘笈",price:280},
 gemTags:["投射","位移","範圍"],
 xinfa:{id:"youchunXinfa",name:"遊春心訣",tiers:["Lv.5：幻影傘持續 +3 秒","Lv.10：葬花期間殘紅回復","Lv.15：換位後派生必暴"]}},
{id:"sangouDao",name:"三垢刀式",weaponType:"shuangdao",path:"ji",role:"高機動連打 · 業火形態",
 desc:"業火形態式：雙刀五段連斬進斷罪，旋轉衝刺儲存次數，業火滿開強化形態。",
 resource:{name:"業火",max:100,gain:"輕擊命中 +5、派生命中 +10",spend:"滿 100 自動開業火形態 8 秒（增傷加速）",cycle:"五段連斬斷罪 → 衝刺斬 → 踢刀派生 → 業火形態連打"},
 moves:{
  light:[L2("左刀斬",88,96),L2("右刀斬",88,96),L2("交叉斬",92,104),L2("旋身斬",94,120,["近戰","範圍"]),L2("收刀斷罪",96,96)],
  heavy:{name:"交叉重斬",desc:"點按 K：交叉重斬擊退",tags:["近戰","範圍"]},
  charged:{name:"旋轉衝刺斬",desc:"按住 K 蓄力：長距離多段旋衝，業火形態前搖縮短帶閃避判定",tags:["近戰","位移","蓄力"]},
  martial:{name:"旋衝斬",cd:8,cost:0,desc:"旋轉衝刺斬（儲存 2 次）；斷罪狀態直達派生段，同鍵再按 追斬",tags:["近戰","位移"]},
  special:{name:"踢刀旋斬",desc:"←+K：長刀踢至空中旋轉多段，再按大範圍橫斬，收刀進破妄派生兩段並減武學技冷卻",tags:["近戰","範圍"]},
  derivative:[{trigger:"斷罪/破妄狀態",name:"斷罪追斬",desc:"派生追斬兩段，命中回業火"}],
  perception:{condition:"業火滿",name:"業火形態提示",desc:"業火滿自動開強化形態"},
  swap:{name:"切入旋斬",desc:"易武切入旋斬"},
  airLight:{name:"空中雙刀旋"},airFall:{name:"交叉墜斬"},
  commands:C2("旋衝斬","挑飛雙刀","對空雙斬","後閃踢刀","掃堂雙刀","雙刀震地","交叉墜斬","掠空旋斬","挑空雙刀")},
 routes:["輕擊五段斷罪 → E 旋衝斬 → 再按 E 斷罪追斬 → ←+K 踢刀破妄派生",
  "業火滿形態 → 五段連打 → 蓄力旋衝穿身 → R 易武切繩鏢召喚協攻",
  "寶石插入：斷罪後插入寶石秘技 → 再按 E 追斬接回"],
 synergy:{pairPath:"ji",effect:"與疾影武學成流派：業火累積加速、衝刺斬次數回復加快"},
 unlock:{type:"sect",hint:"門派/偷師或兵器庫秘笈",price:240},
 gemTags:["近戰","位移","持續"],
 xinfa:{id:"sangouXinfa",name:"三垢心訣",tiers:["Lv.5：業火累積 +30%","Lv.10：業火形態吸血","Lv.15：斷罪狀態可疊加保留兩次"]}},
{id:"duanshuiDao",name:"斷水刀式",weaponType:"shuangdao",path:"ji",role:"醉酒狂飲 · 酩酊派生",
 desc:"酩酊派生式：命中累積狂飲，酩酊狀態開輕/重派生，挑擊擊落與拔刀突進。",
 resource:{name:"狂飲",max:100,gain:"命中 +6、拔刀突進首敵 +20、後撤飲酒 +25",spend:"滿 60 進酩酊 8 秒（派生開啟、增傷）",cycle:"突進累積狂飲 → 酩酊派生 → 挑擊擊落 → 易武切懸身拳醉臥"},
 moves:{
  light:[L2("左刀斬",88,96),L2("右刀斬",88,96),L2("交叉斬",92,104),L2("回身斬",94,112,["近戰","範圍"])],
  heavy:{name:"重斬連揮",desc:"點按 K：重斬後持續快速揮刀，末段轉身兩刀；酩酊時重擊後再按 K 傾杯逐浪",tags:["近戰"]},
  charged:{name:"蓄力拔刀斬",desc:"按住 K 蓄力：拔刀斬，酩酊時強化",tags:["近戰","蓄力"]},
  martial:{name:"躍起挑擊",cd:10,cost:0,desc:"躍起挑擊兩段，空中再按擊落敵人；酩酊時感知輕/重派生",tags:["近戰","浮空"]},
  special:{name:"拔刀突進",desc:"←+K：拔刀突進兩段，命中首敵獲狂飲，霸體",tags:["近戰","位移"]},
  derivative:[{trigger:"酩酊狀態",name:"抽刀斷水",desc:"酩酊輕擊派生抽刀斷水；重擊派生傾杯逐浪"}],
  perception:{condition:"酩酊狀態",name:"酩酊派生提示",desc:"派生圖示亮起，同鍵再按 抽刀斷水"},
  swap:{name:"切入拔刀斬",desc:"易武切入拔刀斬"},
  airLight:{name:"空中雙刀旋"},airFall:{name:"墜斬倒地"},
  commands:C2("拔刀突進","挑飛雙刀","對空雙斬","後撤飲酒","掃堂雙刀","雙刀震地","擊落斬","掠空旋斬","挑空雙刀")},
 routes:["←+K 拔刀突進累積狂飲 → 酩酊 → E 挑擊擊落 → 輕擊末段再按 J 抽刀斷水",
  "後撤飲酒（←+K 搓招外）→ 酩酊蓄力拔刀 → 重斬派生傾杯逐浪",
  "寶石插入：酩酊期間插入寶石秘技增傷 → 同鍵再按，派生"],
 synergy:{pairPath:"ji",effect:"與懸身拳式同流派：狂飲共用、酩酊持續延長"},
 unlock:{type:"explore",hint:"探索線索/Boss 或兵器庫秘笈",price:260},
 gemTags:["近戰","位移","浮空"],
 xinfa:{id:"duanshuiXinfa",name:"斷水心訣",tiers:["Lv.5：狂飲累積 +30%","Lv.10：酩酊持續 +4 秒","Lv.15：酩酊派生必暴"]}},
{id:"youchenBiao",name:"遊塵鏢式",weaponType:"shengbiao",path:"ji",role:"召喚協攻 · 拉拽控制",
 desc:"鼠鼠協攻式：召喚鼠鼠依輕擊鑽出攻擊，甩鏢拉拽踢倒施加仇殺令，切武器仍生效。",
 resource:{name:"恩字牌",max:3,gain:"命中回復（每 4 次命中 +1）、仇殺令目標鼠鼠命中回復",spend:"召喚鼠鼠 1 牌",cycle:"召喚鼠鼠 → 輕擊同步協攻 → 拉拽踢倒仇殺令 → 易武連打鼠鼠續攻"},
 moves:{
  light:[L2("遊塵甩鏢",148,50),L2("回繩勾鏢",152,62),L2("鼠痕追鏢",156,70)],
  heavy:{name:"重甩擊倒",desc:"點按 K：重甩擊倒",tags:["近戰","範圍"]},
  charged:{name:"站樁蓄力",desc:"按住 K 蓄力分檔：強化召喚/回血/回真氣；蓄力可被受擊中斷（不中斷需詞條/護盾/霸體），釋放瞬間短暫無敵",tags:["蓄力","持續"]},
  martial:{name:"甩鏢拉拽",cd:8,cost:0,desc:"精英拉自身至敵前、非精英拉敵至身前，再按連續踢倒，施加仇殺令，再按 E 踢倒派生",tags:["近戰","控制","位移"]},
  special:{name:"召喚鼠鼠",desc:"←+K：耗恩字牌 1 召喚鼠鼠協攻 10 秒，每次輕擊鑽出攻擊（同流派每次觸發，異武學兩次一次）",tags:["召喚","持續"]},
  derivative:[{trigger:"拉拽命中後",name:"連續踢倒",desc:"踢倒派生，仇殺令目標鼠鼠增傷"}],
  perception:{condition:"恩字牌滿",name:"強化召喚提示",desc:"召喚鼠鼠強化（持續延長）"},
  swap:{name:"切入甩鏢拉拽",desc:"易武切入甩鏢拉拽"},
  airLight:{name:"空中甩鏢"},airFall:{name:"下砸鏢"},
  commands:C2("鏢突進","鏢挑飛","對空鏢","後躍召喚","掃腿繩鏢","鏢震地","墜鏢下砸","掠空甩鏢","挑空鏢")},
 routes:["←+K 召喚鼠鼠 → 輕擊連段同步協攻 → E 拉拽踢倒仇殺令 → R 易武切雙刀鼠鼠續攻",
  "站樁蓄力回血 → 強化召喚 → 拉拽踢倒",
  "寶石插入：鼠鼠期間插入寶石秘技，輕擊觸發不斷"],
 synergy:{pairPath:"ji",effect:"與疾影武學成流派：鼠鼠每次輕擊觸發、持續延長"},
 unlock:{type:"sect",hint:"門派/偷師或兵器庫秘笈",price:240},
 gemTags:["召喚","控制","近戰"],
 xinfa:{id:"youchenXinfa",name:"遊塵心訣",tiers:["Lv.5：鼠鼠持續 +5 秒","Lv.10：雙鼠協攻","Lv.15：仇殺令目標鼠鼠必暴"]}},
{id:"xingyunBiao",name:"行雲鏢式",weaponType:"shengbiao",path:"ji",role:"失魂狀態 · 響指引爆",
 desc:"失魂引爆式：輕擊疊失魂，攝魂橫掃施加失魂落魄，響指引爆進屏息慢動作。",
 resource:{name:"恩字牌",max:3,gain:"引爆命中回復、命中累積",spend:"蓄力姿態派生段數依恩字牌",cycle:"輕擊疊失魂 → 橫掃失魂落魄 → 響指引爆屏息 → 蓄力派生收尾"},
 moves:{
  light:[L2("失魂甩鏢",150,48,["近戰","持續"]),L2("攝魂回甩",154,60,["近戰","持續"]),L2("響指前甩",158,66,["近戰","持續"])],
  heavy:{name:"重甩失魂",desc:"點按 K：重甩施加失魂落魄",tags:["近戰","持續"]},
  charged:{name:"蓄力姿態",desc:"按住 K 蓄力分檔，依恩字牌決定派生連段段數；蓄力可被受擊中斷（不中斷需詞條/護盾/霸體），釋放瞬間短暫無敵",tags:["蓄力","近戰"]},
  martial:{name:"攝魂橫掃",cd:10,cost:0,desc:"攝魂附魔三段橫掃施加失魂落魄，結束自動進蓄力姿態獲回魂，同鍵再按，派生連段",tags:["近戰","範圍","持續"]},
  special:{name:"響指引爆",desc:"←+K：失魂目標受傷減速，失魂落魄目標高傷破防並進屏息慢動作",tags:["控制","範圍"]},
  derivative:[{trigger:"回魂狀態蓄力後",name:"回魂連段",desc:"蓄力派生連段，段數依恩字牌"}],
  perception:{condition:"場上有失魂落魄目標",name:"引爆提示",desc:"特殊技亮起，響指引爆"},
  swap:{name:"切入甩鏢失魂",desc:"易武切入甩鏢施加失魂"},
  airLight:{name:"空中甩鏢"},airFall:{name:"墜鏢引爆"},
  commands:C2("鏢突進","鏢挑飛","對空鏢","後躍響指","掃腿繩鏢","鏢震地","墜鏢引爆","掠空甩鏢","挑空鏢")},
 routes:["輕擊疊失魂 → E 攝魂橫掃失魂落魄 → ←+K 響指引爆屏息 → 蓄力後再按 K 回魂連段",
  "重甩失魂落魄 → 引爆傳染（心法）→ 蓄力姿態派生",
  "寶石插入：屏息期間插入寶石秘技慢動作爆發"],
 synergy:{pairPath:"ji",effect:"與疾影武學成流派：失魂持續延長、引爆增傷"},
 unlock:{type:"steal",hint:"偷師挑戰（精英/Boss/秘境石碑）或兵器庫秘笈",price:260},
 gemTags:["控制","持續","範圍"],
 xinfa:{id:"xingyunXinfa",name:"行雲心訣",tiers:["Lv.5：失魂持續 +3 秒","Lv.10：引爆傳染周圍失魂","Lv.15：屏息期間派生必暴"]}},
{id:"suotianBiao",name:"索天鏢式",weaponType:"shengbiao",path:"ji",role:"聚怪縛足 · 感知斷招",
 desc:"聚怪斷招式：繩圈聚怪縛足獲天人合一，滑鏟下踢，Boss 低真氣時感知斷招。",
 resource:{name:"天志",max:5,gain:"命中累積、聚怪縛足 +1（與垂象拳式共用）",spend:"快速甩繩耗 1 天志穩定銜接",cycle:"聚怪縛足 → 滑鏟下踢 → 易武切垂象拳砸地鷹隼追擊"},
 moves:{
  light:[L2("索天甩鏢",152,54),L2("繩圈回甩",156,72),L2("縛足收鏢",150,80,["近戰","控制"])],
  heavy:{name:"重甩擊退",desc:"點按 K：重甩擊退",tags:["近戰"]},
  charged:{name:"快速甩繩",desc:"按住 K 蓄力：快速甩繩多段末段橫掃，耗天志 1",tags:["近戰","範圍","蓄力"]},
  martial:{name:"滑鏟下踢",cd:9,cost:0,desc:"甩鏢命中滑鏟借力躍起下踢擊倒；Boss 真氣低於半且非霸體時感知斷招（氣竭前一次）",tags:["近戰","位移"]},
  special:{name:"繩圈聚怪",desc:"←+K：拽聚範圍敵人並縛足非精英，獲天人合一增益，霸體；同鍵再按，派生橫掃",tags:["控制","範圍"]},
  derivative:[{trigger:"聚怪縛足後",name:"派生橫掃",desc:"橫掃聚怪敵人"}],
  perception:{condition:"Boss 可斷招",name:"斷招提示",desc:"武學技亮起，滑鏟斷招"},
  swap:{name:"切入甩鏢滑鏟",desc:"易武切入甩鏢滑鏟"},
  airLight:{name:"空中甩鏢"},airFall:{name:"下踢墜鏢"},
  commands:C2("滑鏟鏢","鏢挑飛","對空鏢","後躍聚怪","掃腿繩鏢","鏢震地","下踢墜鏢","掠空甩鏢","挑空鏢")},
 routes:["←+K 繩圈聚怪縛足 → 同鍵再按，派生橫掃 → E 滑鏟下踢 → R 易武切垂象拳砸地",
  "Boss 半血感知斷招 → 氣竭處決",
  "寶石插入：聚怪後插入範圍寶石秘技全吃"],
 synergy:{pairPath:"ji",effect:"與垂象拳式同流派：天志共用、聚怪後砸地增傷"},
 unlock:{type:"explore",hint:"門派/探索或兵器庫秘笈",price:240},
 gemTags:["控制","位移","範圍"],
 xinfa:{id:"suotianXinfa",name:"索天心訣",tiers:["Lv.5：縛足 +2 秒","Lv.10：聚怪範圍擴大","Lv.15：斷招成功回滿天志"]}},
{id:"chuixiangQuan",name:"垂象拳式",weaponType:"shoujia",path:"ji",role:"鷹隼追擊 · 蓄力重拳",
 desc:"鷹隼天志式：六段拳擊末段鷹隼追擊回天志，蓄力重拳耗天志，完美閃避派生反擊。",
 resource:{name:"天志",max:5,gain:"輕擊末段/鷹隼命中 +1（與索天鏢式共用）",spend:"蓄力重拳耗 2 格",cycle:"六段拳擊鷹隼回天志 → 拳風接第五段 → 蓄力重拳 → 易武聚怪再砸"},
 moves:{
  light:[L2("垂象直拳",78,72),L2("垂象擺拳",80,84),L2("垂象勾拳",80,72),L2("垂象肘擊",82,84),L2("垂象衝拳",88,64),L2("鷹隼收拳",84,84)],
  heavy:{name:"重拳",desc:"點按 K：重拳擊退；天志滿時強化",tags:["近戰"]},
  charged:{name:"蓄力重拳",desc:"按住 K 蓄力分檔：耗天志 2 高傷演出，命中天威狀態敵人強化；蓄力可被受擊中斷（不中斷需詞條/護盾/霸體）",tags:["近戰","蓄力"]},
  martial:{name:"躍起砸拳",cd:12,cost:0,desc:"近處躍起砸拳、遠處抓鷹隼飛行砸拳；再按後退召鷹隼穿梭多段回天志，再按 E 鷹隼派生",tags:["近戰","位移","召喚"]},
  special:{name:"四道拳風",desc:"←+K：四道拳風投射，命中後可立即接第五段輕擊，霸體",tags:["投射","近戰"]},
  derivative:[{trigger:"完美閃避/卸勢後",name:"反擊拳",desc:"派生反擊拳必暴傾向"}],
  perception:{condition:"天志滿",name:"重拳提示",desc:"重擊亮起，蓄力重拳強化"},
  swap:{name:"切入衝拳",desc:"易武切入衝拳"},
  airLight:{name:"空中拳擊"},airFall:{name:"砸地拳"},
  commands:C2("衝拳","升龍拳","對空拳","後躍拳風","掃堂腿","砸地拳震波","砸地拳","掠空拳擊","挑空拳")},
 routes:["輕擊六段鷹隼回天志 → ←+K 拳風接第五段 → 蓄力重拳 → R 易武切索天鏢聚怪",
  "E 鷹隼砸拳 → 再按 E 鷹隼穿梭 → 完美閃避反擊拳",
  "寶石插入：六段中插入寶石秘技 → 鷹隼收拳接回"],
 synergy:{pairPath:"ji",effect:"與索天鏢式同流派：天志共用、聚怪後砸拳增傷"},
 unlock:{type:"explore",hint:"門派/探索或兵器庫秘笈",price:240},
 gemTags:["近戰","召喚","蓄力"],
 xinfa:{id:"chuixiangXinfa",name:"垂象心訣",tiers:["Lv.5：鷹隼追擊 +1 段","Lv.10：蓄力拳耗天志 -1 格","Lv.15：完美閃避派生必暴並回天志"]}},
{id:"xuanshenQuan",name:"懸身拳式",weaponType:"shoujia",path:"ji",role:"醉拳地趟 · 酩酊派生",
 desc:"醉臥地趟式：六段拳擊累積狂飲，酩酊醉臥帶閃避判定，地趟掃腿與點將派生。",
 resource:{name:"狂飲",max:100,gain:"每段輕擊 +4、飲酒回復（與斷水刀式共用）",spend:"滿 60 進酩酊 8 秒，醉臥限定",cycle:"六段累積狂飲 → 酩酊醉臥閃避 → 地趟派生掃倒 → 易武切斷水刀"},
 moves:{
  light:[L2("醉步直拳",80,70),L2("醉擺晃拳",82,88),L2("醉勾撩拳",80,74),L2("醉肘靠擊",84,86),L2("醉衝貫拳",90,62),L2("醉墜收拳",86,96,["近戰","範圍"])],
  heavy:{name:"重拳四段",desc:"點按 K：重拳連打，前段後可接輕擊",tags:["近戰"]},
  charged:{name:"蓄力鐵山靠",desc:"按住 K 蓄力：鐵山靠衝撞擊退",tags:["近戰","位移","蓄力"]},
  martial:{name:"鐵山靠",cd:10,cost:0,desc:"鐵山靠撞擊，再按連環腿兩踢，酩酊時強化版，再按 E 連環腿派生",tags:["近戰","位移"]},
  special:{name:"醉臥",desc:"←+K：酩酊限定前踢倒地醉臥帶閃避判定，成功閃避觸發鷹隼，再按 ←+K 地趟/點將派生",tags:["近戰","位移"]},
  derivative:[{trigger:"醉臥閃避成功",name:"地趟掃腿",desc:"地趟掃腿掃倒，點將突指定身"}],
  perception:{condition:"酩酊狀態",name:"醉臥提示",desc:"特殊技亮起，可醉臥"},
  swap:{name:"切入衝拳",desc:"易武切入衝拳"},
  airLight:{name:"空中拳擊"},airFall:{name:"醉墜砸地"},
  commands:C2("鐵山靠","升龍挑飛","對空拳","醉臥","掃堂腿","醉墜震地","醉墜砸地","掠空拳擊","挑空拳")},
 routes:["輕擊六段累積狂飲 → 酩酊 ←+K 醉臥閃避 → 再按 ←+K 地趟掃倒 → R 易武切斷水刀派生",
  "E 鐵山靠 → 再按 E 連環腿 → 蓄力鐵山靠撞牆",
  "寶石插入：酩酊期間插入寶石秘技 → 醉臥接回"],
 synergy:{pairPath:"ji",effect:"與斷水刀式同流派：狂飲共用、酩酊持續延長"},
 unlock:{type:"explore",hint:"探索/Boss 或兵器庫秘笈",price:260},
 gemTags:["近戰","位移","持續"],
 xinfa:{id:"xuanshenXinfa",name:"懸身心訣",tiers:["Lv.5：醉臥閃避窗擴大","Lv.10：地趟派生追加一段","Lv.15：酩酊期間霸體"]}},
];
MA2_ARTS.forEach(a=>{
  if(MA_BY_ID[a.id])return;
  MA_ARTS.push(a);MA_BY_ID[a.id]=a;MA_PHASE1.add(a.id);
  if(a.base)MA_UNLOCKED.add(a.id); /* 基礎武學（如傘基礎武學）預設可用 */
  if(a.xinfa&&!XINFA.some(x=>x.id===a.xinfa.id))
    XINFA.push({id:a.xinfa.id,name:a.xinfa.name,path:a.path,fx:{},
      desc:"「"+a.name+"」專屬心法："+a.xinfa.tiers.join("；")+"（裝備心法欄 +5 重，鑲嵌寶石等級疊加）"});
});
const MA2_IDS=new Set(MA2_ARTS.map(a=>a.id));
function ma2IsArt(art){return !!(art&&MA2_IDS.has(art.id));}

/* ---------- 二期狀態/資源 ---------- */
function ma2Ensure(){
  if(!G)return null;
  if(!G.ma2)G.ma2={
    res:{dew:50,chengfeng:50,liufeng:0,fanhua:30,canhong:30,yehuo:0,kuangyin:0,enzipai:2,tianzhi:3},
    buff:{chengfengT:0,windwallT:0,windwallX:0,windwallY:0,waterManT:0,waterManX:0,waterManY:0,
      healT:0,healRate:0,shieldT:0,shieldAmt:0,windfieldT:0,liufengT:0,
      umbrellaT:0,umbrellaKind:null,umbrellaX:0,umbrellaY:0,umbrellaAtkT:0,
      dmgBuffT:0,dmgBuffAmt:0,zanghuaT:0,yehuoFormT:0,mingdingT:0,duanzui:0,powangT:0,
      ratT:0,ratCount:1,ratAlt:0,huirenT:0,stanceT:0,stanceTier:0,drunkT:0,rootLockT:0,
      projBuffT:0,projBuffStacks:0,shadowT:0,shadowX:0,shadowY:0},
    phantom:null,hitCount:0,chargeStore:2,chargeStoreT:0,specialAlt:0,
    crossKind:null,crossUntil:0};
  return G.ma2;
}
function ma2ResKey(art){
  return {zhibiShan:"chengfeng",yaodianShan:"dew",caoyeShan:"liufeng",chunseSan:"fanhua",sanJichu:"fanhua",
    yinhunSan:"dew",youchunSan:"canhong",sangouDao:"yehuo",duanshuiDao:"kuangyin",
    youchenBiao:"enzipai",xingyunBiao:"enzipai",suotianBiao:"tianzhi",
    chuixiangQuan:"tianzhi",xuanshenQuan:"kuangyin"}[art.id]||null;
}
function ma2ResMax(art){return art.resource.max||100;}
function ma2Gain(key,n){
  if(!G||!key)return;const st=ma2Ensure();
  const max=(key==="enzipai")?3:(key==="tianzhi")?5:100;
  st.res[key]=clamp((st.res[key]||0)+n,0,max);
  /* 資源主動管理：業火/狂飲只累積儲存，不在此自動開形態/酩酊
     （業火點按 K 嗔焰、狂飲派生鏈再按飲酒進酩酊，可延遲） */
  const stored=(key==="yehuo"&&st.res.yehuo>=100&&st.buff.yehuoFormT<=0)?
      "業火滿格儲存——點按 K 嗔焰點燃（不再自動開形態）":
    (key==="kuangyin"&&st.res.kuangyin>=60&&st.buff.mingdingT<=0)?
      "狂飲已足——派生鏈再按飲酒進酩酊（可延遲）":null;
  if(stored&&(!st._storedPromptAt||G.time-st._storedPromptAt>6)){
    st._storedPromptAt=G.time;
    floater(G.player.x,G.player.y-92,stored,
      key==="yehuo"?"#ff8a70":"#e8cf96",15);
  }
}
/* 本層在 IIFE 內，呼應層（後載 script）以全域名稱引用下列函式；
   不匯出則 typeof 守衛全落空（ST() 恆 null、proj 形態無彈、
   閘門/儲存引爆失效）。匯出到 window 供後層包裹/呼叫。 */
window.ma2Ensure=ma2Ensure;window.ma2ResKey=ma2ResKey;
window.ma2Gain=ma2Gain;window.ma2Proj=ma2Proj;window.ma2Shoot=ma2Shoot;
window.ma2Heal=ma2Heal;window.ma2RatBite=ma2RatBite;
window.ma2Falcon=ma2Falcon;
function ma2Spend(key,n,label){
  const st=ma2Ensure();
  if((st.res[key]||0)<n){toast((label||"資源")+"不足——需 "+n+"，命中可累積。");return false;}
  st.res[key]-=n;return true;
}
function ma2Heal(n,shieldAmt){
  const p=G.player,st=ma2Ensure();
  const art=maCurArt();
  let amt=n;
  if(art&&art.id==="yaodianShan"&&maXinfaLv(art)>=15&&st.res.dew>=100){
    p.stagger=0;st.buff.drunkT=Math.max(st.buff.drunkT,2);
    floater(p.x,p.y-76,"淨化霸體！","#7fd8b8",15);}
  const before=p.hp;
  p.hp=Math.min(maxHp(),p.hp+amt);
  let over=amt-(p.hp-before);
  if(over>0&&art&&art.id==="yaodianShan"&&maXinfaLv(art)>=10)
    shieldAmt=(shieldAmt||0)+over;
  if(shieldAmt>0){st.buff.shieldAmt=Math.max(st.buff.shieldAmt,shieldAmt);
    st.buff.shieldT=Math.max(st.buff.shieldT,5);domeFx("#7fd8b8");}
  if(p.hp>before)floater(p.x,p.y-64,"回復 +"+Math.round(p.hp-before),"#9fd8ae",15);
  spawnMat(p.x,p.y,"petal",10,1,.8,"#9fd8ae");
  updateHud();
}
function ma2Swing(o,ctx){return maSwing(o,ctx||{});}
function ma2Multi(n,interval,fn){for(let i=0;i<n;i++)G.pending.push({t:i*interval,fn:()=>{if(!G.dead)fn(i);}});}
function ma2Proj(o){
  const p=G.player,sg=o.sg||aimSign();
  spawnProj({x:o.x!=null?o.x:p.x+sg*26,y:beltY(o.y!=null?o.y:p.y),vx:sg*(o.speed||780),vy:o.vy||0,
    r:o.r||12,life:o.life||.55,z:o.z!=null?o.z:52,dmg:skillDmg(o.mult||1.2),
    kind:o.kind||"swordqi",pierce:o.pierce!==false,posture:o.posture||24,
    knock:o.knock,launch:o.launch,chain:o.chain||0,
    maCtx:Object.assign({artId:maCurArt()?maCurArt().id:null},o.ctx||{})});
}
/* 遠程彈道：朝向前方敵人做深度/高度瞄準輔助，吃投射標籤寶石與斷翠彈道增傷 */
function ma2Shoot(o){
  const p=G.player,sg=o.sg||aimSign(),st=ma2Ensure(),buff=st.buff;
  const range=o.range||360,speed=o.speed||840;
  const tm=supportTagMods(["投射"]);
  const fromX=o.x!=null?o.x:p.x,fromY=o.y!=null?o.y:p.y;
  const n=G.enemies.filter(e=>e.hp>0&&(e.x-fromX)*sg>-30&&(e.x-fromX)*sg<range+90&&
    Math.abs(e.y-fromY)<140).sort((a,b)=>Math.abs(a.x-fromX)-Math.abs(b.x-fromX))[0];
  const vy=n?clamp((n.y-fromY)*1.7,-110,110):(o.vy||0);
  const z=n?clamp((n.z||0)+42,34,230):(p.z+52);
  let mult=(o.mult||.6)*(1+tm.dmg);
  if(buff.projBuffT>0)mult*=1+.2*(buff.projBuffStacks||1); /* 斷翠彈道增傷餵春色/執筆射擊 */
  const life=(range*(1+tm.range))/speed;
  const shots=1+Math.max(0,tm.extraProj||0);
  for(let i=0;i<shots;i++)
    ma2Proj({x:fromX+sg*26,y:fromY+(i?(i%2?20:-20):0),sg,speed,vy:vy+(i?(i%2?46:-46):0),
      r:o.r||11,life,z,dmg:undefined,mult:i?mult*.7:mult,kind:o.kind||"swordqi",
      pierce:!!o.pierce,posture:o.posture||20,knock:o.knock!=null?o.knock:40,
      launch:o.launch||0,chain:tm.chain||0,ctx:o.ctx||{}});
  spawnSwingFx(curWeapon().def,{kind:"martial",power:.35,range:120});
  return n;
}
function ma2Pull(cx,cy,r,strength,rootDur){
  G.enemies.forEach(e=>{if(e.hp<=0||e.boss)return;
    if(Math.abs(e.x-cx)<r&&Math.abs(e.y-cy)<110){
      e.vx+=signOf(cx-e.x)*strength;e.vy+=(cy-e.y)*4.2;
      if(rootDur&&!e.elite)e.root=Math.max(e.root,rootDur*controlMult());
      tetherFx(e,weaponVfx(curWeapon().def).c2,"coil");}});
}
function ma2Falcon(target,mult,ctx){
  const p=G.player;
  const n=target&&target.hp>0?target:nearestEnemy(360);
  const tx=n?n.x:p.x+aimSign()*150,ty=n?n.y:p.y;
  spawnMat(tx,ty,"petal",8,1,.9,"#d8e2ec");
  airRing(tx,ty,(n?(n.z||0):0)+70,44,"#d8e2ec",.4);
  maAoe(tx,ty,86,mult||1.1,{knock:160,posture:34},ctx||{falcon:true});
  floater(tx,ty-66,"鷹隼追擊！","#d8e2ec",14);
}
function ma2RatBite(art){
  const st=ma2Ensure(),p=G.player;
  if(st.buff.ratT<=0)return;
  const style=styleInfo();
  if(!(style.active&&style.path==="ji")){
    st.buff.ratAlt++;
    if(st.buff.ratAlt%2===1)return;
  }
  const n=nearestEnemy(420);if(!n)return;
  const lv=maXinfaLv(MA_BY_ID.youchenBiao);
  const count=lv>=10?2:1;
  for(let i=0;i<count;i++)G.pending.push({t:.08+i*.14,fn:()=>{if(G.dead||n.hp<=0)return;
    const crit=lv>=15&&(n.choushaT||0)>0;
    burst(n.x,n.y,"#c9b18c",10,180);dustPuff(n.x,n.y,6,signOf(n.x-p.x));
    floater(n.x,n.y-58,"鼠鼠協攻！","#e8cf96",13);
    const saved=G.maCtx;G.maCtx={rat:true,until:Infinity};
    hitEnemy(n,skillDmg((n.choushaT||0)>0?1.05:.7),{knock:120,posture:26,critForce:crit});
    G.maCtx=saved;
    if((n.choushaT||0)>0)ma2Gain("enzipai",.34);
  }});
}
/* ---------- 輕擊 ---------- */
function ma2Light(art){
  const p=G.player,def=curWeapon().def,st=ma2Ensure(),buff=st.buff;
  if(p.dead||p.stagger>0||p.blocking||G.charge||G.heavyCharge)return 0;
  if(p.atkCd>0)return 0;
  const air=p.z>12;
  if(!air&&G.dashWindow>0){G.dashWindow=0;return ma2Command("dash",art);}
  if(!air&&art.id==="chunseSan"&&st.crossKind==="heavy"&&G.time<(st.crossUntil||0)){
    st.crossKind=null; /* 交叉派生：重擊後搖按輕＝袖劍追花突進 */
    p.atkCd=Math.max(p.atkCd,.34);
    const ahead=G.enemies.filter(en=>en.hp>0&&(en.x-p.x)*aimSign()>0&&Math.abs(en.y-p.y)<90)
      .sort((x,y)=>Math.abs(x.x-p.x)-Math.abs(y.x-p.x))[0];
    dashBelt(aimSign()*(ahead?clamp(Math.abs(ahead.x-p.x)-64,36,170):170),0,.18);
    speedFx(p.x,p.y,aimSign(),13,"#e8b8c4");
    ma2Swing({angle:aimAngle(),range:128,arc:84,dmgMult:1.45,knock:240,postureMult:1.6,
      flow:7,tags:["近戰","位移"],fxKind:"derive",fxPower:.6},
      {light:true,derive:true,resGain:["fanhua",5]});
    floater(p.x,p.y-58,"交叉派生·袖劍追花！","#e8b8c4",16);
    G.deriveWindow=Math.max(G.deriveWindow,1.0);
    return 1;
  }
  const len=art.moves.light.length;
  p.comboStep=p.comboT>0?(p.comboStep+1)%len:0;
  p.comboT=G.sect.id==="fist"?1.7:1.15;
  const step=p.comboStep,move=art.moves.light[step],final=step===len-1;
  const speedF={shan:.95,san:1,shengbiao:1,shoujia:.78,shuangdao:.8}[def.id]||1;
  let cdMul=1;
  if(buff.yehuoFormT>0)cdMul*=.78;
  if(buff.windfieldT>0)cdMul*=.85;
  if(buff.mingdingT>0)cdMul*=.9;
  p.atkCd=swingCd()*speedF*cdMul*(air?.82:1);
  if(air){p.vz=Math.max(p.vz,-60);p.airCombo++;}
  let dmgMult=(final?1.3:1)*(air?1.08:1);
  if(buff.dmgBuffT>0)dmgMult*=1+buff.dmgBuffAmt;
  if(buff.yehuoFormT>0)dmgMult*=1.3;
  if(buff.mingdingT>0)dmgMult*=1.15;
  if(buff.zanghuaT>0&&art.id==="youchunSan"&&st.res.canhong>=15&&
     (aimSign()>0?(input.keys["KeyD"]||input.keys["ArrowRight"]):
       (input.keys["KeyA"]||input.keys["ArrowLeft"]))){
    /* 葬花手動扣：按住前方向輕擊才擲迴旋傘耗殘紅，不自動扣 */
    st.res.canhong-=15;
    ma2Proj({mult:.9,speed:720,life:.5,kind:"swordqi",ctx:{resGain:["canhong",4]}});
    G.pending.push({t:.32,fn:()=>{if(!G.dead)ma2Proj({mult:.9,speed:720,life:.5,sg:-aimSign(),ctx:{}});}});
    floater(p.x,p.y-62,"葬花迴旋傘！","#e8b8c4",13);
  }
  if(buff.zanghuaT>0&&art.id==="youchunSan"&&maXinfaLv(art)>=10)ma2Gain("canhong",2);
  const ctx={light:true,step};
  const resKey=ma2ResKey(art);
  if(art.id==="zhibiShan"||art.id==="caoyeShan")ctx.resGain=[resKey,art.id==="zhibiShan"?6:6];
  else if(art.id==="yaodianShan"||art.id==="yinhunSan")ctx.resGain=["dew",art.id==="yaodianShan"?7:6];
  else if(art.id==="chunseSan"||art.id==="sanJichu")ctx.resGain=["fanhua",6];
  else if(art.id==="youchunSan")ctx.resGain=["canhong",8];
  else if(art.id==="sangouDao")ctx.resGain=["yehuo",5*(maXinfaLv(art)>=5?1.3:1)];
  else if(art.id==="duanshuiDao")ctx.resGain=["kuangyin",6*(maXinfaLv(art)>=5?1.3:1)];
  else if(art.id==="xuanshenQuan")ctx.resGain=["kuangyin",4];
  else if(art.id==="xingyunBiao")ctx.shihun=1;
  else if(art.id==="youchenBiao"||art.id==="suotianBiao")ctx.hitCountRes=art.id;
  if(art.id==="zhibiShan"||art.id==="yaodianShan"||art.id==="yinhunSan"){
    /* 遠程輕擊：真彈道（距離/深度判定，貼身無近戰擊退） */
    ma2Shoot({mult:.52*dmgMult,speed:840,range:move.range||330,knock:40,ctx});
    floater(p.x,p.y-44,(air?"空中·":"")+move.name,"#e8cf96",final?16:13);
    return 1;
  }
  let launch=final?320:0;
  if(art.id==="zhibiShan"&&final)launch=460;
  if(def.id==="shoujia"&&final)launch=300;
  if(final&&typeof resonanceLv==="function"&&resonanceLv("kuang")>0)launch=Math.max(launch,470);
  const hits=ma2Swing({angle:aimAngle(),range:move.range||def.range,arc:move.arc||def.arc,depth:move.depth,
    dmgMult,knock:final?def.knock+90:def.knock,launch,postureMult:1.1,flow:4,
    tags:air?["近戰","浮空"]:(move.tags||["近戰"]),
    fxKind:air?"air":(final&&launch>=400?"launch":"light"),fxStep:step%3,fxPower:final?.5:0},ctx);
  if(art.id==="caoyeShan"&&buff.windfieldT>0&&maXinfaLv(art)>=15){
    const n=nearestEnemy(320);
    if(n){p.x=clampStageX(n.x-signOf(n.x-p.x||1)*70);p.y=beltY(n.y);ghostAt(p.x,p.y,p.z,p.faceSign,def.id);}
  }
  if(art.id==="xuanshenQuan"&&final&&!air){
    /* 懸身末段醉墜掃腿（鷹隼收歸垂象，懸身以地趟掃倒分化） */
    G.pending.push({t:.14,fn:()=>{if(G.dead)return;
      maAoe(p.x+aimSign()*54,p.y,118,1.15,{knock:360,posture:40,stun:.4},
        {light:true,knockdown:true,resGain:["kuangyin",6]});
      dustPuff(p.x+aimSign()*60,p.y,10,aimSign());
      floater(p.x,p.y-62,"醉墜掃腿！掃倒","#e8cf96",15);}});
  }
  if(art.id==="chuixiangQuan"&&final){
    const n=nearestEnemy(360);
    const falconN=maXinfaLv(art)>=5?2:1;
    for(let i=0;i<falconN;i++)G.pending.push({t:.16+i*.18,fn:()=>{if(!G.dead){
      ma2Falcon(n,1.15,{falcon:true});
      if(art.id==="chuixiangQuan")ma2Gain("tianzhi",1);}}});
  }
  if(art.id==="sangouDao"&&final){
    const lv=maXinfaLv(art);
    st.buff.duanzui=Math.min(lv>=15?2:1,st.buff.duanzui+1);
    floater(p.x,p.y-66,"斷罪！下次輕擊直達第三段","#e0654a",14);
    p.comboStep=1; /* 下一段為第三段 */
  }
  if(art.id==="chunseSan"&&!air){st.crossKind="light";st.crossUntil=G.time+1.25;}
  ma2RatBite(art);
  floater(p.x,p.y-44,(air?"空中·":"")+move.name,"#e8cf96",final?16:13);
  return hits;
}
/* ---------- 重擊/蓄力 ---------- */
function ma2Heavy(art){
  const p=G.player,def=curWeapon().def,st=ma2Ensure(),buff=st.buff,sg=aimSign(),a=aimAngle();
  const t=G.heavyCharge?G.heavyCharge.t:0;G.heavyCharge=null;
  const charge=clamp(t/.9,0,1),charged=t>=.32;
  G.deriveWindow=Math.max(G.deriveWindow,1.3);
  p.atkCd=Math.max(p.atkCd,.34);
  const bd=effBaseDmg();
  const swing=(o,ctx)=>ma2Swing(Object.assign({angle:aimAngle(),weaponDef:def,baseDmg:bd},o),ctx||{heavy:true});
  if(!charged){
    calliFx(art.moves.heavy.name,PATHS[art.path].color,30);
    if(art.id==="yaodianShan"){
      /* 重擊＝治療鍵：耗露水增療，不再治療還回露水自給自足 */
      const spend=Math.min(20,st.res.dew||0);
      st.res.dew-=spend;
      ma2Heal(26+spend*1.2,spend);
      floater(p.x,p.y-64,"水袖治療·耗露水 "+Math.round(spend),"#9fd8ae",15);
    }else if(art.id==="zhibiShan"){
      ma2Multi(3,.15,i=>swing({range:152,arc:i===2?140:96,dmgMult:i===2?1.35:.85,
        knock:i===2?320:140,postureMult:1.5,flow:6,tags:["近戰"],fxKind:"heavy",
        fxStep:i,fxPower:.4+i*.14},{heavy:true,resGain:["chengfeng",4]}));
      p.atkCd=Math.max(p.atkCd,.5);
    }else if(art.id==="caoyeShan"){
      swing({range:170,arc:130,dmgMult:1.55,knock:380,postureMult:1.7,flow:8,tags:["近戰","範圍"],fxKind:"heavy",fxPower:.5});
      ma2Pull(p.x+sg*110,p.y,190,520,.4);
    }else if(art.id==="chunseSan"){
      if(st.crossKind==="light"&&G.time<(st.crossUntil||0)){
        st.crossKind=null; /* 交叉派生：輕擊後搖按重＝旋傘回風迴旋傘來回 */
        ma2Shoot({mult:.85,speed:760,range:380,pierce:true,knock:60,
          ctx:{heavy:true,derive:true,resGain:["fanhua",6]}});
        const ox=p.x,oy=p.y;
        G.pending.push({t:.42,fn:()=>{if(!G.dead)
          ma2Shoot({x:ox+sg*330,y:oy,sg:-sg,mult:.85,speed:760,range:380,pierce:true,
            knock:60,ctx:{heavy:true,derive:true,resGain:["fanhua",4]}});}});
        floater(p.x,p.y-58,"交叉派生·旋傘回風！","#e8b8c4",16);
      }else{
        ma2Multi(4,.16,i=>swing({range:i===3?132:118,arc:i===3?140:100,
          dmgMult:i===3?1.3:.82,knock:i===3?330:130,postureMult:1.6,flow:6,
          tags:["近戰"],fxKind:"heavy",fxStep:i%3,fxPower:.42+i*.13},
          {heavy:true,resGain:["fanhua",4]}));
        airRing(p.x+sg*60,p.y,p.z+58,90,weaponVfx(def).c2,.5);
        st.crossKind="heavy";st.crossUntil=G.time+1.9;
        p.atkCd=Math.max(p.atkCd,.58); /* 近身傘擊前後搖大 */
      }
    }else if(art.id==="sanJichu"||art.id==="yinhunSan"||art.id==="youchunSan"){
      swing({range:140,arc:150,dmgMult:1.6,knock:360,postureMult:1.8,flow:8,tags:["近戰","範圍"],fxKind:"heavy",fxPower:.55});
      airRing(p.x+sg*60,p.y,p.z+58,90,weaponVfx(def).c2,.5);
    }else if(art.id==="sangouDao"||art.id==="duanshuiDao"){
      if(art.id==="duanshuiDao"){
        ma2Multi(4,.13,i=>swing({range:104,arc:i===3?140:96,dmgMult:i===3?1.5:.85,knock:i===3?320:130,
          postureMult:1.4,flow:5,tags:["近戰"],fxKind:"heavy",fxStep:i%3,fxPower:.35+i*.12},
          {heavy:true,resGain:["kuangyin",3]}));
        if(buff.mingdingT>0)ma2OpenDerive(art);
      }else swing({range:118,arc:140,dmgMult:1.8,knock:380,postureMult:1.9,flow:8,tags:["近戰","範圍"],fxKind:"heavy",fxPower:.6},
        {heavy:true,resGain:["yehuo",8]});
    }else if(art.id==="youchenBiao"||art.id==="xingyunBiao"||art.id==="suotianBiao"){
      swing({range:168,arc:76,dmgMult:1.7,knock:340,postureMult:1.9,flow:8,tags:["近戰"],fxKind:"heavy",fxPower:.55},
        {heavy:true,knockdown:true,
         shihun:art.id==="xingyunBiao"?2:0}); /* 重甩疊失魂，不直接跳落魄 */
    }else if(art.id==="chuixiangQuan"){
      const full=st.res.tianzhi>=5;
      swing({range:104,arc:96,dmgMult:full?2.2:1.7,knock:400,postureMult:2.2,flow:8,tags:["近戰"],fxKind:"heavy",fxPower:.6});
      if(full)floater(p.x,p.y-64,"天志滿·重拳強化！","#d8e2ec",16);
    }else if(art.id==="xuanshenQuan"){
      ma2Multi(4,.15,i=>swing({range:100,arc:96,dmgMult:i===3?1.55:.9,knock:i===3?340:150,
        postureMult:1.5,flow:5,tags:["近戰"],fxKind:"heavy",fxStep:i%3,fxPower:.35+i*.12},
        {heavy:true,resGain:["kuangyin",3]}));
    }
    floater(p.x,p.y-52,art.moves.heavy.name+"！","#ecd28a",16);
    updateHud();return;
  }
  calliFx(art.moves.charged.name,PATHS[art.path].color,34);
  if(art.id==="zhibiShan"){
    const dist=200+charge*180;
    dashBelt(sg*dist*.6,0,.24);speedFx(p.x,p.y,sg,14,"#4d9a82");
    ma2Multi(2,.16,i=>swing({range:170,arc:80,dmgMult:1.5,knock:240,postureMult:1.6,flow:7,
      tags:["近戰","位移"],fxKind:"martial",fxStep:i,fxPower:.55},{charged:true,resGain:["chengfeng",6]}));
    if(charge>=.8)ma2Pull(p.x+sg*160,p.y,220,620,.5);
  }else if(art.id==="yaodianShan"){
    if(!ma2Spend("dew",20,"露水"))return;
    ma2Heal(30+charge*50,40+charge*60);
    floater(p.x,p.y-64,"聚露蓄力·治療護盾","#9fd8ae",16);
  }else if(art.id==="caoyeShan"){
    ma2Proj({mult:1.6+charge*1.2,speed:860,life:.7,pierce:true,ctx:{resGain:["liufeng",8]}});
    spawnSwingFx(def,{kind:"martial",power:.6,range:160});
  }else if(art.id==="chunseSan"){
    p.vz=Math.max(p.vz,640);p.jumps=Math.max(p.jumps,1);
    swing({range:150,arc:360,dmgMult:1.3,knock:300,postureMult:1.6,flow:8,tags:["範圍","蓄力"],fxKind:"spin",fxPower:.6},{charged:true});
    for(let i=0;i<5;i++)G.pending.push({t:.08+i*.07,fn:()=>{if(!G.dead)
      ma2Shoot({mult:.5,speed:780,range:400,knock:40,vy:(i-2)*52,
        ctx:{charged:true,resGain:["fanhua",2]}});}});
    G.pending.push({t:.6,fn:()=>{if(G.dead)return;p.vz=-860;p.fallAtk=true;
      maAoe(p.x,p.y,charge>=.8?215:165,charge>=.8?2.3:1.65,{knock:430,posture:62,stun:.5},{charged:true});
      groundRing(p.x,p.y,195,weaponVfx(def).c2,.65,5);G.shake=Math.max(G.shake,8);
      floater(p.x,p.y-64,charge>=.8?"花天傘舞·強化下落！":"花天傘舞·下落","#e8b8c4",15);}});
    floater(p.x,p.y-64,"花天傘舞！撐傘飛起散射","#e8b8c4",16);
  }else if(art.id==="sanJichu"){
    p.vz=Math.max(p.vz,620);p.jumps=Math.max(p.jumps,1);
    swing({range:150,arc:360,dmgMult:1.3,knock:300,postureMult:1.6,flow:8,tags:["近戰","範圍"],fxKind:"spin",fxPower:.6},{charged:true});
    G.pending.push({t:.55,fn:()=>{if(G.dead)return;p.vz=-820;p.fallAtk=true;
      maAoe(p.x,p.y,charge>=.8?210:160,charge>=.8?2.2:1.6,{knock:420,posture:60,stun:.5},{charged:true});
      groundRing(p.x,p.y,190,weaponVfx(def).c2,.65,5);G.shake=Math.max(G.shake,8);}});
    floater(p.x,p.y-64,"撐傘飛天！","#e8b8c4",16);
  }else if(art.id==="yinhunSan"){
    ma2Multi(3,.16,i=>swing({range:150,arc:150,dmgMult:1.1+charge*.5,knock:220,postureMult:1.5,flow:6,
      tags:["近戰","範圍"],fxKind:"spin",fxStep:i,fxPower:.5},{charged:true,extendExhaust:true}));
  }else if(art.id==="youchunSan"){
    const ox=p.x,oy=p.y;
    ma2Proj({mult:1.4,speed:760,life:.55,ctx:{resGain:["canhong",6]}});
    G.pending.push({t:.4,fn:()=>{if(G.dead)return;
      st.phantom={x:clampStageX(ox+sg*(260+charge*120)),
      y:beltY(oy+((input.keys["KeyW"]||input.keys["ArrowUp"])?-52:
        (input.keys["KeyS"]||input.keys["ArrowDown"])?52:0)),
      t:5+(maXinfaLv(art)>=5?3:0)}; /* 幻影落點深度帶可選 W/S */
      ma2Proj({mult:1.4,speed:760,life:.55,sg:-sg,y:oy,ctx:{}});
      floater(st.phantom.x,oy-70,"幻影傘！←+K 換位","#e8b8c4",15);
      airRing(st.phantom.x,oy,60,52,"#e8b8c4",.55);}});
  }else if(art.id==="sangouDao"){
    if(buff.yehuoFormT>0)p.invuln=Math.max(p.invuln,.4);
    dashBelt(sg*(240+charge*160),0,.3);speedFx(p.x,p.y,sg,16,"#c94a38");
    ma2Multi(4,.13,i=>swing({range:122,arc:130,dmgMult:1.15,knock:180,postureMult:1.4,flow:6,
      tags:["近戰","位移"],fxKind:"spin",fxStep:i%3,fxPower:.55},{charged:true,resGain:["yehuo",5]}));
  }else if(art.id==="duanshuiDao"){
    const ming=buff.mingdingT>0;
    dashBelt(sg*150,0,.18);
    swing({range:140,arc:110,dmgMult:(1.9+charge*.9)*(ming?1.4:1),knock:420,postureMult:2.2,flow:9,
      tags:["近戰","蓄力"],fxKind:"heavy",fxPower:.8,critForce:ming&&maXinfaLv(art)>=15},
      {charged:true,resGain:["kuangyin",8]});
    slashFx(p.x+sg*80,p.y,sg,"#e8cf96",true);
  }else if(art.id==="youchenBiao"||art.id==="xingyunBiao"){
    p.invuln=Math.max(p.invuln,.5);
    const tier=charge>=.8?3:charge>=.45?2:1;
    if(art.id==="youchenBiao"){
      if(tier===1){buff.ratT=Math.max(buff.ratT,10);floater(p.x,p.y-64,"蓄力一檔·鼠鼠強化召喚","#e8cf96",15);}
      else if(tier===2)ma2Heal(45,30);
      else{p.inner=Math.min(maxInner(),p.inner+50);ma2Gain("enzipai",1);
        floater(p.x,p.y-64,"蓄力三檔·真氣回復","#a8d8c8",15);}
    }else{
      buff.stanceTier=tier;buff.stanceT=4;
      floater(p.x,p.y-64,"蓄力姿態 "+tier+" 檔·再按 K 回魂連段","#b98ae0",15);
      ma2OpenDerive(art);
    }
    groundRing(p.x,p.y,110,weaponVfx(def).c2,.6,4.4);
  }else if(art.id==="suotianBiao"){
    if(st.res.tianzhi<1){toast("天志不足——快速甩繩需天志 1。");return;}
    st.res.tianzhi-=1;
    ma2Multi(5,.12,i=>swing({range:166,arc:i===4?150:64,dmgMult:i===4?1.7:1.0,knock:i===4?360:150,
      postureMult:1.5,flow:6,tags:["近戰","範圍"],fxKind:i===4?"spin":"martial",fxStep:i%3,fxPower:.45+i*.1},
      {charged:true}));
  }else if(art.id==="chuixiangQuan"){
    const cost=maXinfaLv(art)>=10?1:2;
    if(st.res.tianzhi<cost){toast("天志不足——蓄力重拳需天志 "+cost+"（六段末段鷹隼回復）。");return;}
    st.res.tianzhi-=cost;
    dashBelt(sg*90,0,.16);
    const tianwei=G.enemies.some(e=>e.hp>0&&(e.tianweiT||0)>0&&dist(p,e)<220);
    swing({range:126,arc:110,dmgMult:(2.3+charge*1.3)*(tianwei?1.45:1),knock:560,postureMult:3,flow:10,
      tags:["近戰","蓄力"],fxKind:"heavy",fxPower:.95},{charged:true,knockdown:true,tianwei:true});
    groundRing(p.x+sg*80,p.y,150,"#d8e2ec",.65,5);G.shake=Math.max(G.shake,10);G.hitstop=Math.max(G.hitstop,.07);
    floater(p.x,p.y-66,"蓄力重拳！"+(tianwei?"天威強化":""),"#d8e2ec",18);
  }else if(art.id==="xuanshenQuan"){
    dashBelt(sg*(200+charge*140),0,.26);speedFx(p.x,p.y,sg,15,"#e8cf96");
    swing({range:116,arc:110,dmgMult:1.9+charge*.8,knock:520,postureMult:2.4,flow:9,
      tags:["近戰","位移","蓄力"],fxKind:"heavy",fxPower:.8},{charged:true,knockdown:true,resGain:["kuangyin",8]});
    G.shake=Math.max(G.shake,8);
  }
  floater(p.x,p.y-58,art.moves.charged.name+"！","#ecd28a",16);
  updateHud();
}
function ma2OpenDerive(art,t){maOpenDerive(art.id,art.id,t||1.7);}
/* ---------- 武學技 ---------- */
function ma2Martial(art){
  const p=G.player,def=curWeapon().def,st=ma2Ensure(),buff=st.buff,sg=aimSign();
  if(G.martialCd>0||p.stagger>0)return false;
  if(art.id==="sangouDao"){
    if(st.chargeStore<=0){toast("旋衝斬次數儲存中——稍候回復。");return false;}
    st.chargeStore--;
  }
  G.martialCd=art.moves.martial.cd*skillCdMult();
  if(art.id==="sangouDao"&&st.chargeStore>0)G.martialCd=Math.min(G.martialCd,.6);
  G.deriveWindow=Math.max(G.deriveWindow,1.35);flowGain(8);
  calliFx(art.moves.martial.name,PATHS[art.path].color,36);
  const bd=effBaseDmg();
  const swing=(o,ctx)=>ma2Swing(Object.assign({angle:aimAngle(),weaponDef:def,baseDmg:bd},o),ctx||{martial:true});
  if(art.id==="zhibiShan"){
    if((st.res.chengfeng||0)<10){toast("乘風不足——風牆需乘風 10（扇風刃命中累積）。");G.martialCd=0;return false;}
    st.res.chengfeng-=10;
    buff.windwallT=8+(maXinfaLv(art)>=5?3:0);
    buff.projBuffT=8;buff.projBuffStacks=Math.min(2,(buff.projBuffStacks||0)+1);
    p.invuln=Math.max(p.invuln,.3); /* 騰空後跳瞬間閃避判定 */
    buff.windwallX=p.x+sg*120;buff.windwallY=p.y;
    maAoe(buff.windwallX,p.y,150,1.2,{knock:460,posture:44},{martial:true});
    deflectProjectiles();
    p.vz=Math.max(p.vz,520);p.jumps=Math.max(p.jumps,1);
    dashBelt(-sg*130,0,.24);
    buff.chengfengT=maXinfaLv(art)>=10?99:4;
    groundRing(buff.windwallX,p.y,130,"#4d9a82",.7,5);
    floater(p.x,p.y-66,"風牆騰空！彈道增傷 +"+(buff.projBuffStacks*20)+"%（餵春色射擊）","#7fd8b8",16);
    ma2OpenDerive(art,2);
  }else if(art.id==="yaodianShan"){
    buff.waterManT=7+(maXinfaLv(art)>=5?3:0);
    buff.waterManX=p.x+sg*70;buff.waterManY=p.y;
    airRing(buff.waterManX,p.y,60,70,"#7fc7dd",.6);
    floater(p.x,p.y-66,"召喚水人！治療+攻擊同帶敵人","#7fc7dd",16);
    if(st.res.dew>=100)ma2OpenDerive(art,2.2);
  }else if(art.id==="caoyeShan"){
    const liufeng=buff.liufengT>0;
    buff.windfieldT=liufeng?7:5;
    if(liufeng)buff.liufengT=0;
    airRing(p.x,p.y,p.z+58,150,"#7fa06a",.7);groundRing(p.x,p.y,170,"#7fa06a",.65,4.6);
    floater(p.x,p.y-66,liufeng?"二段風場！移速攻速提升":"周身風場！移速攻速提升","#a8d8a8",16);
    if(liufeng)ma2OpenDerive(art,2);
  }else if(art.id==="chunseSan"){
    /* 定身衰減逐目標計（命中時依該敵連續定身次數），非全域鎖 */
    ma2Shoot({mult:1.0,speed:790,range:470,knock:30,posture:56,
      ctx:{martial:true,rootDur:3,rootDecay:maXinfaLv(art)>=10?1:.6,
        resGain:["fanhua",15]}});
    floater(p.x,p.y-66,"飛花彈道定身！再按 E 袖劍連刺","#e8b8c4",16);
    ma2OpenDerive(art,2.2);
  }else if(art.id==="sanJichu"){
    dashBelt(sg*150,0,.18);speedFx(p.x,p.y,sg,13,"#e8b8c4");
    ma2Multi(3,.14,i=>swing({range:126,arc:76,dmgMult:1.2,knock:i===2?300:160,
      postureMult:1.6,flow:7,tags:["近戰","位移"],fxKind:"derive",fxStep:i,fxPower:.55},
      {martial:true,resGain:["fanhua",5]}));
    floater(p.x,p.y-66,"袖劍連刺！再按 E 傘旋掃","#e8b8c4",16);
    ma2OpenDerive(art);
  }else if(art.id==="yinhunSan"){
    const paired=maOtherArt()&&maOtherArt().id==="yaodianShan"&&styleInfo().active;
    buff.dmgBuffT=12+(maXinfaLv(art)>=5?6:0);
    buff.dmgBuffAmt=paired?.32:.22;
    ma2Heal(40,0);
    floater(p.x,p.y-66,"擲傘增傷 +"+Math.round(buff.dmgBuffAmt*100)+"% · 治療","#e8b8c4",16);
    ma2OpenDerive(art,2.4);
  }else if(art.id==="youchunSan"){
    buff.zanghuaT=12;p.invuln=Math.max(p.invuln,.5);
    floater(p.x,p.y-66,"葬花狀態！輕擊連擲迴旋傘","#e8b8c4",16);
    airRing(p.x,p.y,p.z+58,110,"#e8b8c4",.65);
  }else if(art.id==="sangouDao"){
    dashBelt(sg*230,0,.26);speedFx(p.x,p.y,sg,16,"#c94a38");
    ma2Multi(3,.14,i=>swing({range:122,arc:126,dmgMult:1.2,knock:190,postureMult:1.5,flow:7,
      tags:["近戰","位移"],fxKind:"spin",fxStep:i,fxPower:.6},{martial:true,resGain:["yehuo",6]}));
    floater(p.x,p.y-64,"旋衝斬！"+(buff.duanzui>0?"斷罪直達派生鏈（再按 E）":""),"#e0654a",16);
    if(buff.duanzui>0)ma2OpenDerive(art);
  }else if(art.id==="duanshuiDao"){
    p.vz=Math.max(p.vz,560);p.jumps=Math.max(p.jumps,1);
    dashBelt(sg*120,0,.2);
    ma2Multi(2,.18,i=>swing({range:118,arc:96,dmgMult:1.35,knock:170,postureMult:1.6,flow:7,
      launch:i===0?520:0,tags:["近戰","浮空"],fxKind:"launch",fxStep:i,fxPower:.6},
      {martial:true,resGain:["kuangyin",6]}));
    G.pending.push({t:.5,fn:()=>{if(G.dead)return;p.vz=-760;p.fallAtk=true;
      maAoe(p.x,p.y,140,1.6,{knock:380,posture:52,stun:.4},{martial:true,knockdown:true});
      groundRing(p.x,p.y,150,weaponVfx(def).c2,.6,4.6);}});
    floater(p.x,p.y-66,"躍起挑擊！擊落","#e8cf96",16);
    if(buff.mingdingT>0)ma2OpenDerive(art,2);
  }else if(art.id==="youchenBiao"){
    const n=nearestEnemy(380);
    if(n&&(n.elite||n.boss)){
      p.x=clampStageX(n.x-signOf(n.x-p.x||sg)*72);p.y=beltY(n.y);
      p.faceSign=signOf(n.x-p.x||sg);p.face=p.faceSign>0?0:Math.PI;
      tetherFx(n,"#b3392b","hook");
    }else if(n){
      n.vx+=signOf(p.x-n.x)*860;n.vy+=(p.y-n.y)*4.6;
      n.stun=Math.max(n.stun,.8*controlMult());tetherFx(n,"#b3392b","hook");
    }
    swing({range:150,arc:80,dmgMult:1.5,knock:220,postureMult:1.8,flow:8,
      tags:["近戰","控制"],fxKind:"martial",fxPower:.6},{martial:true,chousha:true});
    floater(p.x,p.y-66,"甩鏢拉拽！仇殺令 再按 E 踢倒","#e0a89a",16);
    ma2OpenDerive(art);
  }else if(art.id==="xingyunBiao"){
    ma2Multi(3,.17,i=>swing({range:166,arc:140,dmgMult:1.15,knock:240,postureMult:1.6,flow:7,
      tags:["近戰","範圍","持續"],fxKind:"spin",fxStep:i,fxPower:.55},
      {martial:true,shihun:2})); /* 每段疊失魂，滿 5 才落魄 */
    buff.huirenT=4;buff.stanceTier=Math.max(buff.stanceTier,2);
    floater(p.x,p.y-66,"攝魂橫掃！疊失魂 · 蓄力後再按 K 回魂連段","#b98ae0",16);
    ma2OpenDerive(art,2.2);
  }else if(art.id==="suotianBiao"){
    const boss=G.enemies.find(e=>e.hp>0&&e.boss);
    const canBreak=boss&&boss.hp<boss.maxHp*.5&&boss.exhausted<=0&&!boss.ma2Broken;
    dashBelt(sg*190,0,.22);speedFx(p.x,p.y,sg,14,"#e0a89a");
    p.vz=Math.max(p.vz,420);p.jumps=Math.max(p.jumps,1);
    G.pending.push({t:.24,fn:()=>{if(G.dead)return;p.vz=-700;p.fallAtk=true;
      maAoe(p.x,p.y,150,1.7,{knock:400,posture:64,stun:.5},{martial:true,knockdown:true});
      groundRing(p.x,p.y,164,weaponVfx(def).c2,.6,4.8);G.shake=Math.max(G.shake,7);}});
    if(canBreak){
      boss.ma2Broken=true;boss.exhausted=Math.max(boss.exhausted,2.2);
      postureHit(boss,220);
      if(maXinfaLv(art)>=15)st.res.tianzhi=5;
      banner("感知斷招","索天鏢式斷去 Boss 招式，氣竭！");
      calliFx("斷招","#e0a89a",38);
    }
    floater(p.x,p.y-66,canBreak?"滑鏟下踢·斷招成功！":"滑鏟下踢！擊倒","#e0a89a",16);
  }else if(art.id==="chuixiangQuan"){
    const n=nearestEnemy(420);
    if(n&&dist(p,n)>190){
      p.x=clampStageX(n.x-signOf(n.x-p.x||sg)*70);p.y=beltY(n.y);
      ghostAt(p.x-sg*60,p.y,60,sg,def.id);
      floater(p.x,p.y-72,"抓鷹隼飛行砸拳！","#d8e2ec",15);
    }else dashBelt(sg*130,0,.2);
    p.vz=Math.max(p.vz,460);p.jumps=Math.max(p.jumps,1);
    G.pending.push({t:.26,fn:()=>{if(G.dead)return;p.vz=-780;p.fallAtk=true;
      maAoe(p.x,p.y,156,1.85,{knock:440,posture:68,stun:.55},{martial:true,knockdown:true,tianwei:true});
      groundRing(p.x,p.y,172,"#d8e2ec",.65,5);G.shake=Math.max(G.shake,9);}});
    floater(p.x,p.y-66,"躍起砸拳！再按 E 鷹隼穿梭","#d8e2ec",16);
    ma2OpenDerive(art,2);
  }else if(art.id==="xuanshenQuan"){
    const ming=buff.mingdingT>0;
    dashBelt(sg*210,0,.24);speedFx(p.x,p.y,sg,15,"#e8cf96");
    swing({range:112,arc:104,dmgMult:ming?2.1:1.7,knock:480,postureMult:2.2,flow:9,
      tags:["近戰","位移"],fxKind:"heavy",fxPower:.75},{martial:true,knockdown:true,resGain:["kuangyin",8]});
    G.shake=Math.max(G.shake,7);
    floater(p.x,p.y-66,"鐵山靠！"+(ming?"酩酊強化":"")+" 再按 E 連環腿","#e8cf96",16);
    ma2OpenDerive(art);
  }
  updateHud();return true;
}
/* ---------- 特殊技 ---------- */
function ma2Special(art){
  const p=G.player,def=curWeapon().def,st=ma2Ensure(),buff=st.buff,sg=aimSign();
  calliFx(art.moves.special.name,PATHS[art.path].color,32);
  const bd=effBaseDmg();
  const swing=(o,ctx)=>ma2Swing(Object.assign({angle:aimAngle(),weaponDef:def,baseDmg:bd},o),ctx||{special:true});
  if(art.id==="zhibiShan"){
    if(buff.shadowT>0){ /* 留影期間再按：閃回水影 */
      ghostAt(p.x,p.y,p.z,sg,def.id);
      p.x=clampStageX(buff.shadowX);p.y=beltY(buff.shadowY);
      p.invuln=Math.max(p.invuln,.3);buff.shadowT=0;
      floater(p.x,p.y-66,"閃回水影！","#7fd8b8",16);
      updateHud();return true;
    }
    const cheng=buff.chengfengT>0;
    const chase=G.enemies.filter(e=>e.hp>0&&dist(p,e)<520&&
      (e.z>60||(e.zhiguT||0)>0||e.root>0))
      .sort((a,b)=>dist(p,a)-dist(p,b))[0];
    if(chase){ /* 感知追擊：浮空/滯骨/定身目標騰空三連，乘風五連 */
      p.x=clampStageX(chase.x-signOf(chase.x-p.x||sg)*66);p.y=beltY(chase.y);
      p.z=Math.max(p.z,120);p.vz=Math.max(p.vz,160);
      p.faceSign=signOf(chase.x-p.x||sg);p.face=p.faceSign>0?0:Math.PI;
      const hitsN=cheng?5:3;
      ma2Multi(hitsN,.15,i=>{p.vz=Math.max(p.vz,40);
        swing({range:150,arc:96,dmgMult:i===hitsN-1?1.7:1.15,knock:170,postureMult:1.5,flow:6,
          launch:i<hitsN-1?380:0,tags:["近戰","浮空"],fxKind:"air",fxStep:i%3,fxPower:.5},
          {special:true,resGain:["chengfeng",maXinfaLv(art)>=15?34:5]});});
      if(cheng)buff.chengfengT=0; /* 乘風強化五連消耗乘風狀態 */
      floater(p.x,p.y-66,"感知追擊 "+hitsN+" 連！"+(cheng?"乘風強化（耗乘風）":""),"#7fd8b8",16);
    }else{ /* 突進挑擊浮空上滯骨，留水影可閃回 */
      buff.shadowX=p.x;buff.shadowY=p.y;buff.shadowT=5;
      const n=nearestEnemy(460);
      if(n){p.x=clampStageX(n.x-signOf(n.x-p.x||sg)*70);p.y=beltY(n.y);
        p.faceSign=signOf(n.x-p.x||sg);p.face=p.faceSign>0?0:Math.PI;}
      else dashBelt(sg*220,0,.2);
      p.vz=Math.max(p.vz,380);p.jumps=Math.max(p.jumps,1);
      swing({range:152,arc:100,dmgMult:1.45,knock:200,postureMult:1.7,flow:8,launch:520,
        tags:["近戰","浮空","位移"],fxKind:"launch",fxPower:.65},
        {special:true,zhigu:1,resGain:["chengfeng",8]});
      floater(p.x,p.y-66,"突進挑擊·滯骨！再按 ←+K 閃回水影","#7fd8b8",15);
    }
  }else if(art.id==="yaodianShan"){
    if(!ma2Spend("dew",50,"露水"))return false;
    buff.healT=4;buff.healRate=26;
    ma2Heal(20,50);
    floater(p.x,p.y-66,"水流治療！持續回復+護盾","#9fd8ae",16);
  }else if(art.id==="caoyeShan"){
    const n=nearestEnemy(420);
    p.invuln=Math.max(p.invuln,.35);
    ghostAt(p.x,p.y,p.z,sg,def.id);
    /* 落點可選：W 後景道/S 前景道、按住前方向貼身/後方向拉開 */
    const laneDy=(input.keys["KeyW"]||input.keys["ArrowUp"])?-52:
      (input.keys["KeyS"]||input.keys["ArrowDown"])?52:0;
    const fwdHeld=sg>0?(input.keys["KeyD"]||input.keys["ArrowRight"]):
      (input.keys["KeyA"]||input.keys["ArrowLeft"]);
    const backHeld=sg>0?(input.keys["KeyA"]||input.keys["ArrowLeft"]):
      (input.keys["KeyD"]||input.keys["ArrowRight"]);
    if(n){const gap=fwdHeld?52:backHeld?150:84;
      p.x=clampStageX(n.x-signOf(n.x-p.x||sg)*gap);
      p.y=beltY(n.y+laneDy);
      p.faceSign=signOf(n.x-p.x||sg);p.face=p.faceSign>0?0:Math.PI;}
    else dashBelt(sg*(backHeld?150:230),laneDy,.2);
    ma2Multi(3,.14,i=>swing({range:190,arc:70,dmgMult:1.2,knock:190,postureMult:1.5,flow:7,
      tags:["投射","位移"],fxKind:"martial",fxStep:i,fxPower:.55},{special:true}));
    if(maXinfaLv(art)>=10)ma2Proj({mult:1.1,speed:760,life:.5,ctx:{}});
    buff.liufengT=6*(maXinfaLv(art)>=5?2:1);
    floater(p.x,p.y-66,"瞬移揮扇！獲流風 E 二段風場","#a8d8a8",16);
  }else if(art.id==="chunseSan"){
    if(buff.umbrellaT>0&&buff.umbrellaKind==="chunse"){
      const ux=buff.umbrellaX,uy=buff.umbrellaY;
      buff.umbrellaT=0;buff.umbrellaKind=null;
      spawnProj({x:ux,y:beltY(uy),vx:signOf(p.x-ux||1)*780,
        vy:clamp((p.y-uy)*2,-80,80),r:12,life:.65,z:60,
        dmg:skillDmg(1.25),kind:"swordqi",pierce:true,posture:36,
        maCtx:{artId:art.id,derive:true}});
      floater(p.x,p.y-66,"收傘回斬！","#e8b8c4",15);
      updateHud();return true;
    }
    const gate=maXinfaLv(art)>=5?25:50;
    if(st.res.fanhua<gate){
      toast("繁花不足——脫手傘需繁花≥"+gate+"（升空射擊/傘擊/飛花定身累積）。");
      return false;}
    buff.umbrellaKind="chunse";
    buff.umbrellaT=st.res.fanhua/(maXinfaLv(art)>=5?5:10);
    buff.umbrellaX=p.x+sg*90;buff.umbrellaY=p.y;buff.umbrellaAtkT=0;
    floater(p.x,p.y-66,"脫手傘！自動射擊維持（每秒耗繁花 "+(maXinfaLv(art)>=5?5:10)+"，再按收傘）","#e8b8c4",15);
    airRing(buff.umbrellaX,p.y,70,56,"#e8b8c4",.55);
  }else if(art.id==="sanJichu"){
    if(!ma2Spend("fanhua",10,"繁花"))return false;
    dashBelt(-sg*150,0,.22);p.invuln=Math.max(p.invuln,.25);
    maCone(175,92,1.0,{knock:140,posture:42,fxKind:"martial",fxPower:.5},
      {special:true,rootDur:1.2});
    floater(p.x,p.y-66,"後躍飛花·短定身","#e8b8c4",15);
  }else if(art.id==="yinhunSan"){
    if(!ma2Spend("dew",40,"露水"))return false;
    buff.umbrellaT=8;buff.umbrellaKind="yinhun";
    buff.umbrellaX=p.x+sg*70;buff.umbrellaY=p.y;buff.umbrellaAtkT=0;
    floater(p.x,p.y-66,"脫手傘治療！自動回復+回露水","#e8b8c4",16);
    airRing(buff.umbrellaX,p.y,70,56,"#9fd8ae",.55);
  }else if(art.id==="youchunSan"){
    if(st.phantom){
      const px=p.x,py=p.y;
      p.x=clampStageX(st.phantom.x);p.y=beltY(st.phantom.y);
      st.phantom.x=px;st.phantom.y=py;
      p.invuln=Math.max(p.invuln,.3);
      ghostAt(px,py,p.z,sg,def.id);
      maAoe(p.x,p.y,140,1.35,{knock:300,posture:44},{special:true});
      floater(p.x,p.y-70,"幻影換位！再按 ←+K 旋傘掃","#e8b8c4",17);
      ma2OpenDerive(art);
    }else{
      dashBelt(sg*120,0,.22);
      ma2Multi(3,.16,i=>{ma2Pull(p.x,p.y,230,560,.3);
        swing({range:150,arc:360,dmgMult:1.05,knock:180,postureMult:1.4,flow:6,
          tags:["近戰","範圍"],fxKind:"spin",fxStep:i,fxPower:.55},{special:true,resGain:["canhong",5]});});
      floater(p.x,p.y-66,"撐傘旋轉聚怪！","#e8b8c4",16);
    }
  }else if(art.id==="sangouDao"){
    st.specialAlt++;
    if(st.specialAlt%2===1){
      ma2Multi(4,.13,i=>swing({range:140,arc:150,dmgMult:1.05,knock:190,postureMult:1.4,flow:6,
        tags:["近戰","範圍"],fxKind:"spin",fxStep:i%3,fxPower:.55},{special:true,resGain:["yehuo",5]}));
      floater(p.x,p.y-66,"踢刀旋斬！再按 ←+K 大橫斬","#e0654a",15);
    }else{
      swing({range:170,arc:190,dmgMult:2.0,knock:460,postureMult:2.2,flow:9,
        tags:["近戰","範圍"],fxKind:"heavy",fxPower:.85},{special:true,resGain:["yehuo",10]});
      buff.powangT=4;G.martialCd=Math.max(0,G.martialCd-2);
      st.chargeStore=Math.min(2,st.chargeStore+1);
      floater(p.x,p.y-70,"大範圍橫斬！破妄 同鍵再按，派生兩段","#e0654a",16);
      ma2OpenDerive(art);
    }
  }else if(art.id==="duanshuiDao"){
    p.invuln=Math.max(p.invuln,.4);
    dashBelt(sg*240,0,.26);speedFx(p.x,p.y,sg,16,"#e8cf96");
    ma2Multi(2,.16,i=>swing({range:124,arc:100,dmgMult:1.5,knock:260,postureMult:1.8,flow:8,
      tags:["近戰","位移"],fxKind:"martial",fxStep:i,fxPower:.65},
      {special:true,resGain:["kuangyin",i===0?20:6]}));
    floater(p.x,p.y-66,"拔刀突進！霸體獲狂飲","#e8cf96",16);
  }else if(art.id==="youchenBiao"){
    if(st.res.enzipai<1){toast("恩字牌不足——命中回復後再召喚鼠鼠。");return false;}
    st.res.enzipai-=1;
    const full=st.res.enzipai>=2;
    buff.ratT=10+(maXinfaLv(art)>=5?5:0)+(full?4:0);
    buff.ratCount=maXinfaLv(art)>=10?2:1;
    floater(p.x,p.y-70,"召喚鼠鼠協攻！輕擊觸發"+(full?"（強化）":""),"#e8cf96",16);
    burst(p.x+sg*50,p.y,"#c9b18c",16,200);dustPuff(p.x+sg*50,p.y,10,sg);
  }else if(art.id==="xingyunBiao"){
    dashBelt(-sg*110,0,.22);
    let exploded=0;
    G.enemies.slice().forEach(e=>{if(e.hp<=0)return;
      const stacks=e.shihun||0,luopo=(e.luopoT||0)>0;
      if(!stacks&&!luopo)return;
      exploded++;
      e.shihun=0;
      const mult=luopo?2.4:.7+stacks*.35;
      burst(e.x,e.y,"#b98ae0",20,260);airRing(e.x,e.y,(e.z||0)+56,64,"#b98ae0",.5);
      floater(e.x,e.y-62,luopo?"失魂落魄引爆！":"失魂引爆","#c9a0e0",luopo?17:13);
      const saved=G.maCtx;G.maCtx={explode:true,until:Infinity};
      hitEnemy(e,skillDmg(mult),{knock:300,posture:luopo?80:36,ignoreDef:luopo});
      G.maCtx=saved;
      e.slow=Math.max(e.slow,2.5*controlMult());
      if(luopo){e.luopoT=0;G.slowmo=Math.max(G.slowmo,.55);
        floater(p.x,p.y-76,"屏息！慢動作","#c9a0e0",17);}
      if(maXinfaLv(art)>=10)G.enemies.forEach(o=>{if(o!==e&&o.hp>0&&dist(o,e)<170)
        o.shihun=Math.min(5,(o.shihun||0)+2);});
    });
    if(!exploded)floater(p.x,p.y-64,"響指引爆（無失魂目標）","#e8cf96",14);
    else ma2Gain("enzipai",.5);
  }else if(art.id==="suotianBiao"){
    p.invuln=Math.max(p.invuln,.4);
    const r=maXinfaLv(art)>=10?340:270;
    ma2Pull(p.x+sg*80,p.y,r,980,2+(maXinfaLv(art)>=5?2:0));
    swing({range:180,arc:170,dmgMult:1.45,knock:200,postureMult:1.9,flow:9,
      tags:["控制","範圍"],fxKind:"spin",fxPower:.7},{special:true});
    buff.dmgBuffT=Math.max(buff.dmgBuffT,5);buff.dmgBuffAmt=Math.max(buff.dmgBuffAmt,.18);
    ma2Gain("tianzhi",1);
    groundRing(p.x+sg*80,p.y,r*.8,"#e0a89a",.65,5);
    floater(p.x,p.y-70,"繩圈聚怪縛足！天人合一 再按 ←+K 橫掃","#e0a89a",16);
    ma2OpenDerive(art);
  }else if(art.id==="chuixiangQuan"){
    p.invuln=Math.max(p.invuln,.35);
    ma2Multi(4,.13,i=>ma2Proj({mult:1.05,speed:820,life:.42,y:p.y+(i-1.5)*16,
      ctx:{fistWind:true}}));
    p.comboStep=3;p.comboT=1.4; /* 下一輕擊為第五段 */
    floater(p.x,p.y-66,"四道拳風！接第五段輕擊","#d8e2ec",16);
  }else if(art.id==="xuanshenQuan"){
    if(buff.mingdingT<=0){
      /* 非酩酊：後撤飲酒回復狂飲（搓招表後撤飲酒的特殊技備援） */
      dashBelt(-sg*130,0,.24);
      ma2Gain("kuangyin",25);
      floater(p.x,p.y-66,"後撤飲酒·狂飲 +25（酩酊後 ←+K 醉臥）","#e8cf96",15);
      return true;
    }
    swing({range:112,arc:96,dmgMult:1.4,knock:320,postureMult:1.7,flow:7,
      tags:["近戰"],fxKind:"martial",fxPower:.6},{special:true,knockdown:true});
    buff.drunkT=maXinfaLv(art)>=5?1.6:1.1;
    p.invuln=Math.max(p.invuln,.45);
    floater(p.x,p.y-70,"醉臥！閃避判定中，成功觸發鷹隼 再按 ←+K 地趟","#e8cf96",16);
    ma2OpenDerive(art,2.2);
  }
  G.deriveWindow=Math.max(G.deriveWindow,1.1);
  updateHud();return true;
}
/* ---------- 派生 ---------- */
function ma2Derive(art){
  const p=G.player,def=curWeapon().def,st=ma2Ensure(),buff=st.buff,sg=aimSign(),bd=effBaseDmg();
  const dName=(art.moves.derivative[0]||{}).name||"派生";
  calliFx(dName,PATHS[art.path].color,32);
  const swing=(o,ctx)=>ma2Swing(Object.assign({angle:aimAngle(),weaponDef:def,baseDmg:bd},o),ctx||{derive:true});
  if(art.id==="zhibiShan"){
    const n=nearestEnemy(420);
    if(n){p.x=clampStageX(n.x-signOf(n.x-p.x||sg)*64);p.y=beltY(n.y);p.z=Math.max(p.z,110);p.vz=Math.max(p.vz,140);}
    ma2Multi(3,.15,i=>{p.vz=Math.max(p.vz,50);
      swing({range:150,arc:96,dmgMult:1.25,knock:180,postureMult:1.5,flow:7,launch:360,
        tags:["近戰","浮空"],fxKind:"air",fxStep:i,fxPower:.55},{derive:true,resGain:["chengfeng",8]});});
  }else if(art.id==="yaodianShan"){
    ma2Heal(90,70);
    maAoe(p.x,p.y,190,1.1,{knock:320,posture:40},{derive:true});
    floater(p.x,p.y-72,"感知大治療！","#9fd8ae",17);
  }else if(art.id==="caoyeShan"){
    buff.windfieldT=Math.max(buff.windfieldT,6);
    ma2Multi(3,.14,i=>swing({range:210,arc:90,dmgMult:1.25,knock:260,postureMult:1.6,flow:7,
      tags:["投射","範圍"],fxKind:"martial",fxStep:i,fxPower:.6},{derive:true}));
    groundRing(p.x,p.y,220,"#7fa06a",.65,5);
  }else if(art.id==="sanJichu"){
    swing({range:158,arc:175,dmgMult:1.75,knock:400,postureMult:2.1,flow:9,
      tags:["近戰","範圍"],fxKind:"spin",fxPower:.8},
      {derive:true,resGain:["fanhua",8]});
    airRing(p.x,p.y,p.z+58,105,weaponVfx(def).c2,.55);
  }else if(art.id==="chunseSan"||art.id==="yinhunSan"){
    ma2Multi(3,.14,i=>{dashBelt(aimSign()*46,0,.1);
      swing({range:124,arc:72,dmgMult:1.2,knock:170,postureMult:1.5,flow:7,
        tags:["近戰"],fxKind:"derive",fxStep:i,fxPower:.5},
        {derive:true,resGain:[art.id==="chunseSan"?"fanhua":"dew",5]});});
  }else if(art.id==="youchunSan"){
    swing({range:156,arc:170,dmgMult:1.85,knock:420,postureMult:2.1,flow:9,
      tags:["近戰","範圍"],fxKind:"spin",fxPower:.8,critForce:maXinfaLv(art)>=15},
      {derive:true,resGain:["canhong",10]});
  }else if(art.id==="sangouDao"){
    if(buff.duanzui>0)buff.duanzui--;
    ma2Multi(2,.15,i=>{dashBelt(aimSign()*70,0,.12);
      swing({range:122,arc:110,dmgMult:1.45,knock:240,postureMult:1.7,flow:8,
        tags:["近戰","位移"],fxKind:"derive",fxStep:i,fxPower:.65},
        {derive:true,resGain:["yehuo",10]});});
  }else if(art.id==="duanshuiDao"){
    const crit=maXinfaLv(art)>=15;
    dashBelt(sg*170,0,.2);speedFx(p.x,p.y,sg,15,"#e8cf96");
    swing({range:146,arc:120,dmgMult:2.1,knock:460,postureMult:2.3,flow:10,
      tags:["近戰","位移"],fxKind:"heavy",fxPower:.85,critForce:crit},
      {derive:true,resGain:["kuangyin",8]});
    slashFx(p.x+sg*84,p.y,sg,"#e8cf96",true);
    floater(p.x,p.y-70,"抽刀斷水！","#e8cf96",17);
  }else if(art.id==="youchenBiao"){
    ma2Multi(3,.15,i=>swing({range:130,arc:96,dmgMult:1.15,knock:300,postureMult:1.6,flow:7,
      tags:["近戰","控制"],fxKind:"derive",fxStep:i,fxPower:.55},
      {derive:true,knockdown:i===2,chousha:true}));
    ma2RatBite(art);
  }else if(art.id==="xingyunBiao"){
    const cards=Math.floor(st.res.enzipai||0);
    if(cards>0){st.res.enzipai-=cards;
      floater(p.x,p.y-78,"恩字牌 ×"+cards+" 追加連段！","#c9a0e0",15);}
    const n=Math.max(2,buff.stanceTier+1+cards);
    const crit=maXinfaLv(art)>=15&&G.slowmo>0;
    ma2Multi(n,.14,i=>{dashBelt(aimSign()*44,0,.1);
      swing({range:158,arc:76,dmgMult:1.2,knock:200,postureMult:1.6,flow:7,
        tags:["近戰","持續"],fxKind:"derive",fxStep:i%3,fxPower:.55,critForce:crit},
        {derive:true,shihun:1});});
    buff.stanceTier=0;buff.huirenT=0;
  }else if(art.id==="suotianBiao"){
    swing({range:186,arc:180,dmgMult:1.85,knock:440,postureMult:2.2,flow:9,
      tags:["近戰","範圍","控制"],fxKind:"spin",fxPower:.8},{derive:true});
    groundRing(p.x+sg*80,p.y,190,"#e0a89a",.6,4.8);
  }else if(art.id==="chuixiangQuan"){
    const n=nearestEnemy(400);
    const crit=maXinfaLv(art)>=15;
    ma2Multi(3,.16,i=>ma2Falcon(n,1.25,{derive:true}));
    if(crit)ma2Gain("tianzhi",1);
    floater(p.x,p.y-70,"鷹隼穿梭派生！","#d8e2ec",16);
  }else if(art.id==="xuanshenQuan"){
    const extra=maXinfaLv(art)>=10?1:0;
    ma2Multi(2+extra,.16,i=>swing({range:140,arc:150,dmgMult:1.35,knock:380,postureMult:1.9,flow:8,
      tags:["近戰","範圍"],fxKind:"spin",fxStep:i,fxPower:.65},
      {derive:true,knockdown:true,resGain:["kuangyin",6]}));
    const n=nearestEnemy(300);
    if(n){n.root=Math.max(n.root,1.4*controlMult());
      floater(n.x,n.y-62,"點將突指·定身","#e8cf96",14);}
  }
  G.deriveWindow=Math.max(G.deriveWindow,.9);
  floater(p.x,p.y-64,dName+"！","#ecd28a",16);
  updateHud();return true;
}
/* ---------- 易武切入 ---------- */
function ma2SwapIn(art){
  const p=G.player,def=curWeapon().def,sg=aimSign(),st=ma2Ensure();
  const swing=(o,ctx)=>ma2Swing(Object.assign({angle:aimAngle(),weaponDef:def},o),ctx||{swap:true});
  if(art.id==="zhibiShan"||art.id==="caoyeShan"){
    ma2Proj({mult:1.3,speed:820,life:.5,ctx:{swap:true}});
  }else if(art.id==="yaodianShan"||art.id==="yinhunSan"){
    ma2Heal(26,24);
    swing({range:130,arc:120,dmgMult:1.0,knock:240,postureMult:1.4,flow:7,tags:["近戰","範圍"],fxKind:"swap",fxPower:.5});
  }else if(art.id==="chunseSan"){
    ma2Shoot({mult:.95,speed:790,range:430,knock:30,posture:44,
      ctx:{swap:true,rootDur:1.2,resGain:["fanhua",8]}});
  }else if(art.id==="sanJichu"){
    swing({range:142,arc:145,dmgMult:1.25,knock:310,postureMult:1.7,flow:7,
      tags:["近戰","範圍"],fxKind:"spin",fxPower:.55},
      {swap:true,resGain:["fanhua",6]});
  }else if(art.id==="youchunSan"){
    ma2Proj({mult:1.25,speed:760,life:.5,ctx:{swap:true,resGain:["canhong",6]}});
    G.pending.push({t:.35,fn:()=>{if(!G.dead)ma2Proj({mult:1.25,speed:760,life:.5,sg:-aimSign(),ctx:{}});}});
  }else if(art.id==="sangouDao"||art.id==="duanshuiDao"){
    dashBelt(sg*90,0,.16);
    swing({range:120,arc:130,dmgMult:1.35,knock:260,postureMult:1.7,flow:8,tags:["近戰","位移"],fxKind:"spin",fxPower:.6},
      {swap:true,resGain:[art.id==="sangouDao"?"yehuo":"kuangyin",8]});
  }else if(art.id==="youchenBiao"||art.id==="xingyunBiao"||art.id==="suotianBiao"){
    const n=nearestEnemy(340);
    if(n&&!n.boss){n.vx+=signOf(p.x-n.x)*640;n.vy+=(p.y-n.y)*4;tetherFx(n,"#b3392b","hook");}
    swing({range:160,arc:76,dmgMult:1.3,knock:200,postureMult:1.7,flow:8,tags:["近戰","控制"],fxKind:"swap",fxPower:.55},
      {swap:true,shihun:art.id==="xingyunBiao"?2:0,chousha:art.id==="youchenBiao"});
  }else if(art.id==="chuixiangQuan"||art.id==="xuanshenQuan"){
    dashBelt(sg*110,0,.18);
    swing({range:104,arc:96,dmgMult:1.45,knock:360,postureMult:2,flow:8,tags:["近戰","位移"],fxKind:"swap",fxPower:.65},
      {swap:true,resGain:[art.id==="chuixiangQuan"?"tianzhi":"kuangyin",art.id==="chuixiangQuan"?0:6]});
  }
  floater(p.x,p.y-66,"易武·"+art.moves.swap.name,"#a8d8c8",15);
}
/* ---------- 搓招（名稱/形態依武學） ---------- */
function ma2Command(cmd,art){
  const p=G.player,def=curWeapon().def,sg=aimSign(),bd=effBaseDmg();
  const cmdDef=art.moves.commands.find(c=>c.id===cmd);
  const name=cmdDef?cmdDef.name:art.moves.special.name;
  if(cmd==="back")return ma2Special(art);
  const swing=(o,ctx)=>ma2Swing(Object.assign({angle:aimAngle(),weaponDef:def,baseDmg:bd},o),ctx||{command:true});
  if(cmd==="launch"){
    if(p.inner<8){toast("內力不足——挑飛招需內力 8，命中可回氣。");return false;}
    p.inner-=8;flowGain(6);
    updraftFx(p.x+sg*def.range*.7,p.y,weaponVfx(def).c2);
    calliFx(name,PATHS[art.path].color,32);
    swing({range:def.range+52,arc:def.arc+40,dmgMult:1.5,postureMult:1.6,flow:6,launch:560,
      tags:["近戰","浮空"],fxKind:"launch",fxPower:.65},
      {command:true,shihun:art.id==="xingyunBiao"?1:0});
    G.deriveWindow=Math.max(G.deriveWindow,1.2);
    floater(p.x,p.y-58,"搓招·"+name+"！挑飛後跳起追擊","#7fd8b8",15);
    return true;
  }
  if(cmd==="dash"||cmd==="airDash"){
    const air=cmd==="airDash";
    const ahead=G.enemies.filter(en=>en.hp>0&&(en.x-p.x)*sg>0&&Math.abs(en.y-p.y)<90)
      .sort((x,y)=>Math.abs(x.x-p.x)-Math.abs(y.x-p.x))[0];
    let dashDist=air?190:215;
    if(ahead)dashDist=clamp(Math.abs(ahead.x-p.x)-def.range*.55,46,dashDist);
    dashBelt(sg*dashDist,0,.22);
    if(air)p.vz=Math.max(p.vz,90);
    speedFx(p.x,p.y,sg,13,weaponVfx(def).c);
    swing({range:def.range+52,arc:def.arc+26,dmgMult:1.6,postureMult:1.5,flow:6,
      tags:["近戰","位移"],fxKind:air?"air":"dash",fxPower:.55},
      {command:true,shihun:art.id==="xingyunBiao"?1:0});
    G.deriveWindow=Math.max(G.deriveWindow,1.05);
    floater(p.x,p.y-58,"搓招·"+name+"！","#a8d8c8",16);
    return true;
  }
  if(cmd==="anti"||cmd==="airLaunch"){
    if(p.z<=12){p.vz=Math.max(p.vz,300);p.jumps=Math.max(p.jumps,1);
      groundRing(p.x,p.y,58,"#a8d8c8",.45,2.6);}
    else p.vz=Math.max(p.vz,120);
    updraftFx(p.x+sg*def.range*.65,p.y,weaponVfx(def).c2);
    swing({range:def.range+46,arc:def.arc+32,dmgMult:1.45,postureMult:1.5,flow:6,launch:545,
      tags:["近戰","浮空"],fxKind:"launch",fxPower:.6},{command:true});
    floater(p.x,p.y-58,"搓招·"+name+"！","#a8d8c8",16);
    return true;
  }
  if(cmd==="low"){
    swing({range:def.range+42,arc:def.arc+46,dmgMult:1.2,postureMult:1.3,knock:140,flow:5,
      tags:["近戰"],fxKind:"light",fxStep:1,fxPower:.4},{command:true,knockdown:true});
    dustPuff(p.x+sg*70,p.y,9,sg);
    floater(p.x,p.y-58,"搓招·"+name+"！掃倒","#e8cf96",16);
    return true;
  }
  if(cmd==="groundSlam"){
    G.shake=Math.max(G.shake,8);
    spawnSwingFx(def,{kind:"heavy",power:.9,range:def.range+30});
    maAoe(p.x,p.y,165,1.55,{posture:58,knock:360,stun:.55},{command:true});
    groundRing(p.x,p.y,182,weaponVfx(def).c2,.65,5);
    dustPuff(p.x,p.y,16,sg);leafBlast(p.x,p.y,sg,9);
    G.deriveWindow=Math.max(G.deriveWindow,1.2);
    floater(p.x,p.y-58,"搓招·"+name+"！","#ecd28a",16);
    return true;
  }
  if(cmd==="slam"){
    const cs=comboEnsure();if(cs)cs.slamFlag=true;
    p.fallAtk=true;p.vz=-1080;p.faceSign=sg;p.face=sg>0?0:Math.PI;
    speedFx(p.x,p.y,sg,14,"#ecd28a");ghostAt(p.x,p.y,p.z,sg,def.id);
    floater(p.x,p.y-58,"搓招·"+art.moves.airFall.name+"！","#ecd28a",16);
    return true;
  }
  return false;
}
/* ---------- 感知就緒 / 資源顯示 ---------- */
function ma2PerceptReady(art){
  if(!G||!art)return false;
  const st=ma2Ensure(),buff=st.buff,p=G.player;
  if(G.perceptWindow>0)return true;
  switch(art.id){
    case "zhibiShan":return G.enemies.some(e=>e.hp>0&&(e.z>60||(e.zhiguT||0)>0||e.root>0));
    case "yaodianShan":return p.hp<maxHp()*.4;
    case "caoyeShan":return G.enemies.filter(e=>e.hp>0&&dist(p,e)<260).length>=3;
    case "chunseSan":return buff.umbrellaT>0&&G.enemies.some(e=>e.hp>0&&e.z>60);
    case "yinhunSan":return G.enemies.some(e=>e.hp>0&&e.exhausted>0);
    case "youchunSan":return !!st.phantom;
    case "sangouDao":return buff.yehuoFormT>0||st.res.yehuo>=80;
    case "duanshuiDao":case "xuanshenQuan":return buff.mingdingT>0;
    case "youchenBiao":return st.res.enzipai>=3;
    case "xingyunBiao":return G.enemies.some(e=>e.hp>0&&(e.luopoT||0)>0);
    case "suotianBiao":{const b=G.enemies.find(e=>e.hp>0&&e.boss);
      return !!(b&&b.hp<b.maxHp*.5&&!b.ma2Broken);}
    case "chuixiangQuan":return st.res.tianzhi>=5;
    default:return false;
  }
}
function ma2ResInfo(art){
  const st=ma2Ensure(),buff=st.buff;
  const key=ma2ResKey(art),max=ma2ResMax(art);
  const v=key==="enzipai"||key==="tianzhi"?Math.floor(st.res[key]):Math.floor(st.res[key]||0);
  let extra="";
  if(art.id==="zhibiShan")extra=(buff.chengfengT>0?" · 乘風":"")+(buff.windwallT>0?" · 風牆 "+buff.windwallT.toFixed(1)+"s":"")+
    (buff.projBuffT>0?" · 彈道增傷 +"+(buff.projBuffStacks*20)+"%":"")+
    (buff.shadowT>0?" · 水影 "+buff.shadowT.toFixed(1)+"s（←+K 閃回）":"");
  if(art.id==="yaodianShan")extra=buff.waterManT>0?" · 水人 "+buff.waterManT.toFixed(1)+"s":"";
  if(art.id==="caoyeShan")extra=buff.liufengT>0?" · 流風 "+buff.liufengT.toFixed(1)+"s（E 二段風場）":
    buff.windfieldT>0?" · 風場 "+buff.windfieldT.toFixed(1)+"s":"（←+K 瞬移獲流風）";
  if(art.id==="chunseSan")extra=" · 耐力 "+Math.floor(G&&G.maRes?G.maRes.endurance:100)+
    (buff.umbrellaT>0?" · 脫手傘維持 "+buff.umbrellaT.toFixed(1)+"s（←+K 收傘）":
    "（按住 J 春飛燕持續射擊耗耐力；繁花≥"+(maXinfaLv(art)>=5?25:50)+" ←+K 脫手傘）");
  if(art.id==="sanJichu")extra="（基礎傘：近身招式組）";
  if(art.id==="yinhunSan")extra=(buff.dmgBuffT>0?" · 增傷 "+buff.dmgBuffT.toFixed(0)+"s":"")+
    (buff.umbrellaT>0?" · 脫手傘治療 "+buff.umbrellaT.toFixed(1)+"s":"");
  if(art.id==="youchunSan")extra=(buff.zanghuaT>0?" · 葬花 "+buff.zanghuaT.toFixed(1)+"s":"")+
    (st.phantom?" · 幻影傘存在（←+K 換位）":"");
  if(art.id==="sangouDao")extra=buff.yehuoFormT>0?" · 業火形態 "+buff.yehuoFormT.toFixed(1)+"s":
    (buff.duanzui>0?" · 斷罪×"+buff.duanzui:"")+" · 旋衝次數 "+st.chargeStore+"/2";
  if(art.id==="duanshuiDao"||art.id==="xuanshenQuan")
    extra=buff.mingdingT>0?" · 酩酊 "+buff.mingdingT.toFixed(1)+"s（派生開啟）":"（滿 60 酩酊）";
  if(art.id==="youchenBiao")extra=buff.ratT>0?" · 鼠鼠協攻 "+buff.ratT.toFixed(1)+"s":"（←+K 召喚鼠鼠）";
  if(art.id==="xingyunBiao"){
    const mx=G.enemies.reduce((m,e)=>Math.max(m,e.shihun||0),0);
    const luopo=G.enemies.some(e=>e.hp>0&&(e.luopoT||0)>0);
    extra=" · 最高失魂 "+mx+"/5"+(luopo?" · 失魂落魄（←+K 引爆！）":"");}
  if(art.id==="suotianBiao"||art.id==="chuixiangQuan")
    extra=ma2PerceptReady(art)?" · 感知亮起！":"";
  if(buff.shieldT>0&&buff.shieldAmt>0)extra+=" · 護盾 "+Math.ceil(buff.shieldAmt);
  return{name:art.resource.name,val:v,max,frac:clamp(v/max,0,1),
    text:art.resource.name+" "+v+" / "+max+extra};
}

/* ---------- 分派包裹（輕/重/武學/派生/易武/搓招） ---------- */
const _ma2PrevLight=_comboOrig.light;
_comboOrig.light=function(){
  const art=G?maCurArt():null;
  if(ma2IsArt(art))return ma2Light(art);
  return _ma2PrevLight();
};
const _ma2PrevHeavyRelease=_comboOrig.heavyRelease;
_comboOrig.heavyRelease=function(){
  const art=G?maCurArt():null;
  if(ma2IsArt(art)&&G.heavyCharge)return ma2Heavy(art);
  return _ma2PrevHeavyRelease();
};
const _ma2PrevMartial=_comboOrig.martial;
_comboOrig.martial=function(){
  const art=G?maCurArt():null;
  if(ma2IsArt(art))return ma2Martial(art);
  return _ma2PrevMartial();
};
const _ma2PrevDerive=_comboOrig.derive;
_comboOrig.derive=function(){
  if(!G)return _ma2PrevDerive();
  const art=maCurArt();
  if(!ma2IsArt(art))return _ma2PrevDerive();
  const p=G.player;
  const exhausted=G.enemies.find(e=>e.hp>0&&e.exhausted>0&&dist(p,e)<170);
  if(exhausted)return _ma2PrevDerive();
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
  if(G.maDerive&&G.maDerive.artId===art.id){G.maDerive=null;return ma2Derive(art);}
  if(G.deriveWindow>0)return ma2Derive(art);
  return _ma2PrevDerive();
};
const _ma2PrevSwap=_comboOrig.swap;
_comboOrig.swap=function(){
  _ma2PrevSwap();
  if(!G)return;
  const art=maCurArt();
  if(ma2IsArt(art)){ma2SwapIn(art);updateHud();}
};
const _ma2PrevCommand=comboExecCommand;
comboExecCommand=function(cmd){
  const art=G?maCurArt():null;
  if(ma2IsArt(art))return ma2Command(cmd,art);
  return _ma2PrevCommand(cmd);
};
/* ---------- 命中：資源/標記/增傷 ---------- */
const _ma2PrevHit=hitEnemy;
hitEnemy=function(e,dmg,opts){
  opts=opts||{};
  if(!G||e.hp<=0)return 0;
  const st=ma2Ensure(),buff=st.buff;
  const ctx=(G.maCtx&&G.time<=G.maCtx.until)?G.maCtx:null;
  if(buff.dmgBuffT>0&&!(ctx&&ctx.light))dmg*=1+buff.dmgBuffAmt;
  if(buff.yehuoFormT>0&&!(ctx&&ctx.light))dmg*=1.3;
  if(buff.mingdingT>0&&!(ctx&&ctx.light))dmg*=1.15;
  const dealt=_ma2PrevHit(e,dmg,opts);
  if(dealt>0&&ctx){
    if(ctx.resGain&&ctx.resGain[1])ma2Gain(ctx.resGain[0],ctx.resGain[1]);
    if(ctx.shihun){e.shihun=Math.min(5,(e.shihun||0)+ctx.shihun);e.shihunT=6;
      if(e.shihun>=5){e.luopoT=Math.max(e.luopoT||0,5+(maXinfaLv(MA_BY_ID.xingyunBiao)>=5?3:0));
        floater(e.x,e.y-e.r-44,"失魂落魄！←+K 引爆","#c9a0e0",15);}
      else floater(e.x,e.y-e.r-40,"失魂 "+e.shihun+"/5","#b98ae0",12);}
    if(ctx.luopo){e.luopoT=Math.max(e.luopoT||0,5+(maXinfaLv(MA_BY_ID.xingyunBiao)>=5?3:0));
      e.shihun=5;floater(e.x,e.y-e.r-44,"失魂落魄！","#c9a0e0",15);}
    if(ctx.chousha){e.choushaT=6;floater(e.x,e.y-e.r-44,"仇殺令！","#ff8a70",14);}
    if(ctx.zhigu){e.zhiguT=5;floater(e.x,e.y-e.r-44,"滯骨！","#7fd8b8",14);}
    if(ctx.extendExhaust&&e.exhausted>0){
      /* 歸檔：延長總量上限（首領 +2／其他 +4，心法翻倍），只延長不縮短 */
      const cap=(e.boss?2:4)*(maXinfaLv(MA_BY_ID.yinhunSan)>=15?2:1);
      const used=e.exhaustExtend||0,add=Math.min(.8,cap-used);
      if(add>0){e.exhausted+=add;e.exhaustExtend=used+add;
        floater(e.x,e.y-e.r-44,"氣竭延長 +"+add.toFixed(1)+"！","#e8b8c4",14);}}
    if(ctx.tianwei)e.tianweiT=5;
    if(ctx.hitCountRes){
      st.hitCount++;
      if(st.hitCount>=4){st.hitCount=0;
        ma2Gain(ctx.hitCountRes==="youchenBiao"?"enzipai":"tianzhi",ctx.hitCountRes==="youchenBiao"?1:.5);}}
    if(buff.yehuoFormT>0&&maXinfaLv(MA_BY_ID.sangouDao)>=10){
      G.player.hp=Math.min(maxHp(),G.player.hp+dealt*.04);}
  }
  return dealt;
};
/* ---------- 受傷：護盾/醉臥閃避/霸體 ---------- */
const _ma2PrevDamage=damagePlayer;
damagePlayer=function(amount,opts){
  opts=opts||{};
  if(!G)return _ma2PrevDamage(amount,opts);
  const p=G.player,st=ma2Ensure(),buff=st.buff;
  if(p.dead||p.invuln>0){
    if(buff.drunkT>0&&p.invuln>0&&!p.dead){
      buff.drunkT=0;
      ma2Falcon(opts.attacker,1.3,{derive:true});
      floater(p.x,p.y-72,"醉臥閃避成功！鷹隼攻擊 再按 ←+K 地趟","#e8cf96",16);
      const art=maCurArt();if(art)ma2OpenDerive(art,2.2);
    }
    return _ma2PrevDamage(amount,opts);
  }
  if(buff.shieldT>0&&buff.shieldAmt>0&&p.deflectT<=0){
    const absorb=Math.min(buff.shieldAmt,amount);
    buff.shieldAmt-=absorb;
    floater(p.x,p.y-56,"護盾抵擋","#7fd8b8",14);
    if(buff.shieldAmt<=0)buff.shieldT=0;
    const remain=amount-absorb;
    updateHud();
    if(remain<=0)return "block";
    return _ma2PrevDamage(remain,opts);
  }
  let amt=amount;
  const art=maCurArt();
  if(art&&art.id==="xuanshenQuan"&&buff.mingdingT>0&&maXinfaLv(art)>=15)amt*=.55;
  if(buff.zanghuaT>0)amt*=.7;
  return _ma2PrevDamage(amt,opts);
};
/* ---------- 更新：二期狀態機/召喚/脫手機制 ---------- */
const _ma2PrevUpdate=update;
update=function(dt){
  _ma2PrevUpdate(dt);
  if(!G||G.dead)return;
  const st=ma2Ensure(),buff=st.buff,p=G.player,art=maCurArt();
  const wwPrev=buff.windwallT;
  const dec=k=>{if(buff[k]>0)buff[k]=Math.max(0,buff[k]-dt);};
  ["chengfengT","windwallT","waterManT","healT","shieldT","windfieldT","liufengT",
   "umbrellaT","dmgBuffT","zanghuaT","yehuoFormT","mingdingT","powangT","ratT","projBuffT",
   "huirenT","stanceT","drunkT","rootLockT","projBuffT","shadowT"].forEach(dec);
  if(wwPrev>0&&buff.windwallT<=0){ /* 風牆結束得乘風 */
    buff.chengfengT=Math.max(buff.chengfengT,maXinfaLv(MA_BY_ID.zhibiShan)>=10?99:4);
    floater(p.x,p.y-70,"乘風！追擊五連","#7fd8b8",15);}
  if(buff.projBuffT<=0)buff.projBuffStacks=0;
  if(buff.shieldT<=0)buff.shieldAmt=0;
  /* 狂飲≥60 是儲存狀態（派生鏈再按主動飲酒進酩酊），不得每幀重置回 30 */
  if(buff.chengfengT>90&&p.z<=0)buff.chengfengT=0;
  if(st.phantom){st.phantom.t-=dt;if(st.phantom.t<=0)st.phantom=null;}
  if(st.chargeStore<2){st.chargeStoreT+=dt;
    if(st.chargeStoreT>=5){st.chargeStoreT=0;st.chargeStore++;}}
  if(buff.healT>0){p.hp=Math.min(maxHp(),p.hp+buff.healRate*dt);}
  /* 風牆：阻擋敵方投射、推開非精英 */
  if(buff.windwallT>0){
    G.projs=G.projs.filter(pr=>{
      if(pr.friendly===false&&Math.abs(pr.x-buff.windwallX)<26&&Math.abs(pr.y-buff.windwallY)<95){
        burst(pr.x,pr.y,"#7fd8b8",6,160);return false;}
      return true;});
    G.enemies.forEach(e=>{if(e.hp>0&&!e.elite&&!e.boss&&
      Math.abs(e.x-buff.windwallX)<44&&Math.abs(e.y-buff.windwallY)<95)
      e.vx+=signOf(e.x-buff.windwallX||1)*620*dt*8;});
    if(Math.random()<dt*14)spawnMat(buff.windwallX,buff.windwallY,"leaf",3,1,.9,"#7fd8b8");
  }
  /* 水人三態：露水<40 治療態、40-99 攻擊態、滿 100 雙效態 */
  if(buff.waterManT>0){
    const dew=st.res.dew||0;
    const wmMode=dew>=100?"dual":dew>=40?"atk":"heal";
    if(st._wmMode!==wmMode){st._wmMode=wmMode;
      floater(buff.waterManX,buff.waterManY-110,
        wmMode==="dual"?"水人·雙效態":wmMode==="atk"?"水人·攻擊態":"水人·治療態",
        "#7fc7dd",14);}
    buff.waterManY+=(p.y-buff.waterManY)*dt*.8;
    if(wmMode!=="atk"&&dist(p,{x:buff.waterManX,y:buff.waterManY})<240)
      p.hp=Math.min(maxHp(),p.hp+(wmMode==="dual"?14:17)*dt);
    if(wmMode==="heal")ma2Gain("dew",dt*2);
    st._waterAtkT=(st._waterAtkT||0)-dt;
    if(wmMode!=="heal"&&st._waterAtkT<=0){st._waterAtkT=wmMode==="dual"?.85:1.1;
      const n=G.enemies.filter(e=>e.hp>0&&Math.abs(e.y-buff.waterManY)<80&&
        Math.abs(e.x-buff.waterManX)<330).sort((x,y)=>Math.abs(x.x-buff.waterManX)-Math.abs(y.x-buff.waterManX))[0];
      if(n){spawnMat(n.x,n.y,"frost",8,1,.9,"#7fc7dd");
        const saved=G.maCtx;G.maCtx={summon:true,until:Infinity};
        hitEnemy(n,skillDmg(wmMode==="dual"?1.0:.9),{knock:140,posture:26});
        G.maCtx=saved;
        floater(n.x,n.y-56,"水人攻擊","#7fc7dd",12);}}
  }
  /* 風場：傷敵 */
  if(buff.windfieldT>0){
    st._windAtkT=(st._windAtkT||0)-dt;
    if(Math.random()<dt*16)spawnMat(p.x,p.y,"leaf",3,p.faceSign,1,"#a8d8a8");
    if(st._windAtkT<=0){st._windAtkT=.8;
      maAoe(p.x,p.y,190,.55,{knock:180,posture:22},{windfield:true});}
  }
  /* 脫手傘：固定深度帶、延遲跟隨；春色維持每秒耗繁花，耗盡收傘 */
  if(buff.umbrellaT>0&&buff.umbrellaKind==="chunse"){
    const drainRate=maXinfaLv(MA_BY_ID.chunseSan)>=5?5:10;
    st.res.fanhua-=drainRate*dt;
    if(st.res.fanhua<=0){st.res.fanhua=0;buff.umbrellaT=0;buff.umbrellaKind=null;
      floater(p.x,p.y-66,"繁花耗盡·脫手傘收回","#e8b8c4",14);}
    else buff.umbrellaT=st.res.fanhua/drainRate;
  }
  if(buff.umbrellaT>0){
    buff.umbrellaY+=(p.y-buff.umbrellaY)*dt*.55;
    const dx=p.x-buff.umbrellaX;
    if(Math.abs(dx)>300)buff.umbrellaX+=signOf(dx)*(Math.abs(dx)-300)*dt*1.4;
    buff.umbrellaAtkT-=dt;
    if(buff.umbrellaKind==="chunse"&&buff.umbrellaAtkT<=0){
      buff.umbrellaAtkT=maXinfaLv(MA_BY_ID.chunseSan)>=15?.55:.85;
      const n=G.enemies.filter(e=>e.hp>0&&Math.abs(e.y-buff.umbrellaY)<85)
        .sort((x,y)=>Math.abs(x.x-buff.umbrellaX)-Math.abs(y.x-buff.umbrellaX))[0];
      if(n){
        const airborne=n.z>60;
        const shots=maXinfaLv(MA_BY_ID.chunseSan)>=15?2:1;
        for(let i=0;i<shots;i++){
          spawnProj({x:buff.umbrellaX,y:beltY(buff.umbrellaY+(i?18:-6)),
            vx:signOf(n.x-buff.umbrellaX||1)*720,vy:clamp((n.y-buff.umbrellaY)*1.6,-70,70),
            r:10,life:.7,z:64,knock:40,dmg:skillDmg((airborne?1.25:.85)*
              (buff.projBuffT>0?1+.2*(buff.projBuffStacks||1):1)),kind:"swordqi",pierce:true,
            posture:22,maCtx:{umbrella:true,artId:"chunseSan"}});}
        if(airborne)n.vz=Math.max(n.vz,120);
        floater(buff.umbrellaX,buff.umbrellaY-76,airborne?"脫手傘強化彈道！":"脫手傘彈道","#e8b8c4",12);
      }
    }
    if(buff.umbrellaKind==="yinhun"){
      if(dist(p,{x:buff.umbrellaX,y:buff.umbrellaY})<300){
        p.hp=Math.min(maxHp(),p.hp+13*dt);ma2Gain("dew",dt*2.2);}
      if(maXinfaLv(MA_BY_ID.yinhunSan)>=10&&buff.umbrellaAtkT<=0){
        buff.umbrellaAtkT=1.2;
        const n=nearestEnemy(360,{x:buff.umbrellaX,y:buff.umbrellaY});
        if(n)spawnProj({x:buff.umbrellaX,y:beltY(buff.umbrellaY),
          vx:signOf(n.x-buff.umbrellaX||1)*700,vy:0,r:10,life:.6,z:64,
          dmg:skillDmg(.8),kind:"swordqi",pierce:true,posture:20,
          maCtx:{umbrella:true,artId:"yinhunSan"}});
      }
    }
  }
  /* 敵人標記計時 */
  G.enemies.forEach(e=>{
    if(e.shihunT>0){e.shihunT-=dt;if(e.shihunT<=0)e.shihun=0;}
    if(e.luopoT>0)e.luopoT-=dt;
    if(e.choushaT>0)e.choushaT-=dt;
    if(e.tianweiT>0)e.tianweiT-=dt;
    if(e.zhiguT>0)e.zhiguT-=dt;
  });
};
/* 移速：風場/業火形態 */
const _ma2PrevEffSpeed=effSpeed;
effSpeed=function(){
  let v=_ma2PrevEffSpeed();
  if(G&&G.ma2){if(G.ma2.buff.windfieldT>0)v*=1.16;
    if(G.ma2.buff.yehuoFormT>0)v*=1.12;
    if(G.ma2.buff.chengfengT>0)v*=1.08;}
  return v;
};
/* 資源顯示接管 */
const _ma2PrevResInfo=maResInfo;
maResInfo=function(art){
  art=art||maCurArt();
  if(ma2IsArt(art))return ma2ResInfo(art);
  return _ma2PrevResInfo(art);
};
/* ---------- 繪製：脫手物/召喚/風牆/幻影 ---------- */
const _ma2PrevRender=render;
render=function(){
  _ma2PrevRender();
  if(!G||!G.ma2||!document.body.classList.contains("playing"))return;
  const vw=innerWidth,vh=innerHeight,st=G.ma2,buff=st.buff,p=G.player;
  const drawUmbrella=(x,y,z,color,alpha)=>{
    const sx=projX(x,vw),gy=projY(y,vh),sc=projScale(y);
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(sx,gy-(z||64)*sc);ctx.scale(sc,sc);
    ctx.rotate(Math.sin(G.time*3+x*.01)*.18);
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,34,Math.PI,0);ctx.closePath();ctx.fill();
    ctx.strokeStyle="rgba(60,36,44,.8)";ctx.lineWidth=2;ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,26);ctx.stroke();
    ctx.restore();};
  if(buff.windwallT>0){
    const sx=projX(buff.windwallX,vw),gy=projY(buff.windwallY,vh),sc=projScale(buff.windwallY);
    ctx.save();ctx.globalAlpha=.4+Math.sin(G.time*6)*.1;
    const grd=ctx.createLinearGradient(sx-16*sc,0,sx+16*sc,0);
    grd.addColorStop(0,"rgba(127,216,184,0)");grd.addColorStop(.5,"rgba(127,216,184,.75)");
    grd.addColorStop(1,"rgba(127,216,184,0)");
    ctx.fillStyle=grd;ctx.fillRect(sx-16*sc,gy-150*sc,32*sc,150*sc);
    ctx.restore();
    ctx.fillStyle="#bfe3d8";ctx.font="700 13px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.fillText("風牆",sx,gy-158*sc);
  }
  if(buff.waterManT>0){
    const sx=projX(buff.waterManX,vw),gy=projY(buff.waterManY,vh),sc=projScale(buff.waterManY);
    ctx.save();ctx.translate(sx,gy);ctx.scale(sc,sc);ctx.globalAlpha=.88;
    ctx.fillStyle="rgba(127,199,221,.75)";
    ctx.beginPath();ctx.ellipse(0,-52,20,34,0,0,6.29);ctx.fill();
    ctx.beginPath();ctx.arc(0,-96,14,0,6.29);ctx.fill();
    ctx.strokeStyle="rgba(60,110,140,.9)";ctx.lineWidth=2.4;
    ctx.beginPath();ctx.moveTo(-16,-70);ctx.quadraticCurveTo(-38,-46,-30,-22);ctx.stroke();
    ctx.beginPath();ctx.moveTo(16,-70);ctx.quadraticCurveTo(38,-46,30,-22);ctx.stroke();
    ctx.restore();
    ctx.fillStyle="#bfe6f2";ctx.font="700 13px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.fillText("水人",sx,gy-122*sc);
  }
  if(buff.shadowT>0){
    const sx=projX(buff.shadowX,vw),gy=projY(buff.shadowY,vh),sc=projScale(buff.shadowY);
    ctx.save();ctx.globalAlpha=.5;ctx.translate(sx,gy);ctx.scale(sc,sc);
    ctx.fillStyle="rgba(127,216,184,.7)";
    ctx.beginPath();ctx.ellipse(0,-52,17,34,0,0,6.29);ctx.fill();
    ctx.beginPath();ctx.arc(0,-96,13,0,6.29);ctx.fill();ctx.restore();
    ctx.fillStyle="#bfe3d8";ctx.font="700 12px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.fillText("水影·閃回",sx,gy-122*sc);
  }
  if(buff.umbrellaT>0)
    drawUmbrella(buff.umbrellaX,buff.umbrellaY,72,
      buff.umbrellaKind==="yinhun"?"rgba(168,216,190,.92)":"rgba(232,184,196,.92)",.95);
  if(st.phantom)drawUmbrella(st.phantom.x,st.phantom.y,58,"rgba(216,190,230,.55)",.6);
  if(buff.ratT>0){
    const rx=p.x-p.faceSign*54,ry=beltY(p.y+22);
    const sx=projX(rx,vw),gy=projY(ry,vh),sc=projScale(ry);
    ctx.save();ctx.translate(sx,gy);ctx.scale(p.faceSign*sc,sc);
    ctx.fillStyle="#8a7a68";ctx.beginPath();ctx.ellipse(0,-10,17,10,0,0,6.29);ctx.fill();
    ctx.beginPath();ctx.arc(15,-14,8,0,6.29);ctx.fill();
    ctx.fillStyle="#c9b8a8";ctx.beginPath();ctx.arc(11,-21,4.5,0,6.29);ctx.arc(19,-21,4.5,0,6.29);ctx.fill();
    ctx.strokeStyle="#a88a76";ctx.lineWidth=2.6;
    ctx.beginPath();ctx.moveTo(-16,-8);ctx.quadraticCurveTo(-34,-4,-40,2);ctx.stroke();
    ctx.fillStyle="#262b26";ctx.beginPath();ctx.arc(18,-15,1.8,0,6.29);ctx.fill();
    ctx.restore();
    ctx.fillStyle="#e8cf96";ctx.font="700 12px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.fillText("鼠鼠",sx,gy-34*sc);
  }
  if(buff.windfieldT>0){
    const sx=projX(p.x,vw),gy=projY(p.y,vh),sc=projScale(p.y);
    ctx.save();ctx.strokeStyle="rgba(168,216,168,.65)";ctx.lineWidth=3;
    ctx.setLineDash([10,8]);ctx.lineDashOffset=-G.time*60;
    ctx.beginPath();ctx.ellipse(sx,gy+4,120*sc,30*sc,0,0,6.29);ctx.stroke();ctx.restore();
  }
};
const _ma2PrevDrawEnemy=drawEnemy;
drawEnemy=function(e,vw,vh){
  _ma2PrevDrawEnemy(e,vw,vh);
  if(!G||e.hp<=0)return;
  const marks=[];
  if(e.shihun>0)marks.push("失魂 "+e.shihun+"/5");
  if(e.luopoT>0)marks.push("失魂落魄！");
  if(e.choushaT>0)marks.push("仇殺令");
  if(e.tianweiT>0)marks.push("天威");
  if(e.zhiguT>0)marks.push("滯骨");
  if(!marks.length)return;
  const x=projX(e.x,vw),gy=projY(e.y,vh),sc=projScale(e.y);
  ctx.fillStyle="#c9a0e0";ctx.font="900 "+Math.round(13*sc)+"px 'Noto Serif TC'";
  ctx.textAlign="center";ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineWidth=3;
  const t=marks.join(" · ");
  ctx.strokeText(t,x,gy-(e.z||0)*.92-118*sc);
  ctx.fillText(t,x,gy-(e.z||0)*.92-118*sc);
};
/* ---------- 招式來源一致性：movesOf/deriveName 全武學化 ---------- */
function maArtForWeaponDef(def){
  if(!def)return null;
  if(G&&curWeapon().def.id===def.id)return maCurArt();
  if(G){for(const slot of [0,1]){const inst=maSlotInst(slot);
    if(inst&&inst.wid===def.id)return maArtForSlot(slot);}}
  const arts=maArtsForWeapon(def.id);
  return arts.find(a=>a.base||maIsUnlocked(a.id))||arts[0];
}
const _ma2PrevMovesOf=movesOf;
movesOf=function(def){
  const art=maArtForWeaponDef(def);
  if(!art)return _ma2PrevMovesOf(def);
  if(!art._movesObj)art._movesObj={
    light:art.moves.light.map(m=>m.name),heavy:art.moves.heavy.name,
    derive:(art.moves.derivative[0]||{}).name||"派生",
    counter:art.moves.perception.name,
    exclusive:(art.moves.derivative[0]||{}).name||"派生",
    dash:(art.moves.commands.find(c=>c.id==="dash")||{}).name||"突進",
    skills:art.skills||[]};
  return art._movesObj;
};
const _ma2PrevDeriveName=deriveName;
deriveName=function(def){
  if(G&&def&&def.id===curWeapon().def.id){
    const art=maCurArt();
    if(ma2IsArt(art))return (art.moves.derivative[0]||{}).name||"派生";
    return _ma2PrevDeriveName(def);
  }
  const art=maArtForWeaponDef(def);
  return art?((art.moves.derivative[0]||{}).name||"派生"):_ma2PrevDeriveName(def);
};
/* ---------- 摘要 helpers（門派卡/構築/圖鑑/兵器庫） ---------- */
function maSlotSummary(art){
  const m=art.moves;
  return "輕「"+m.light.map(x=>x.name).join("·")+"」重「"+m.heavy.name+"」蓄「"+m.charged.name+
    "」武「"+m.martial.name+"」特「"+m.special.name+"」派「"+((m.derivative[0]||{}).name||"派生")+
    "」感「"+m.perception.name+"」易「"+m.swap.name+"」";
}
window.maSlotSummary=maSlotSummary;
window.maStartArtSummary=function(sect){
  const [mainWid,subWid]=SECT_DUAL[sect.id];
  const a=maArtForWeaponDef(WBY[mainWid]),b=maArtForWeaponDef(WBY[subWid]);
  return "主「"+a.name+"」"+maSlotSummary(a)+"<br>副「"+b.name+"」"+maSlotSummary(b);
};
window.maBuildSlotLine=function(slot){
  const inst=maSlotInst(slot),art=maArtForSlot(slot);
  return (slot===0?"主":"副")+"武學：<b>「"+art.name+"」</b>（"+WBY[inst.wid].name+" · "+
    PATHS[art.path].name+"勁路 · "+art.role+"）"+maSlotSummary(art);
};
window.maWeaponArtsSummary=function(w){
  const arts=maArtsForWeapon(w.id);
  return arts.map(a=>"<b>武學「"+a.name+"」</b>（"+PATHS[a.path].name+" · "+a.role+
    (a.base?"":maIsUnlocked(a.id)?" · 已解鎖":" · 未解鎖")+"）<br>"+maSlotSummary(a)).join("<br>");
};
window.maInstArtSummary=function(inst,def){
  const art=maArtForWeaponDef(def);
  return "武學「<b>"+art.name+"</b>」"+maSlotSummary(art);
};
/* ---------- 招式面板：路線圖/搓招表全武學化 ---------- */
comboCommandCards=function(def){
  const art=maArtForWeaponDef(def);
  return art.moves.commands.map(c=>`<div class="cmd-card"><span class="keys">${c.input}</span><br>
    <b>${art.name} · ${c.name}</b>${c.desc?"<br>"+c.desc:""}</div>`).join("");
};
comboRouteHtml=function(def){
  const art=maArtForWeaponDef(def),other=maOtherArt();
  const m=art.moves;
  const nodes=m.light.map((x,i)=>`<span class="node${i===m.light.length-1?" hot":""}">${i===0?"輕擊 J ":""}${x.name}</span>`).join('<span class="arr">→</span>');
  return `<div class="route-flow">${nodes}<span class="arr">分支</span>
    <span class="node">K ${m.heavy.name}</span>
    <span class="node">蓄力 ${m.charged.name}</span>
    <span class="node">E ${m.martial.name}</span>
    <span class="node">←+K ${m.special.name}</span>
    <span class="node hot">再按同鍵 ${(m.derivative[0]||{}).name||"派生"}</span>
    <span class="node">感知 ${m.perception.name}</span>
    <span class="node">R 易武${other?"·"+other.name:""}</span></div>
  ${art.routes&&art.routes.length?`<div class="ma-routes">${art.routes.map(r=>`<div>${r}</div>`).join("")}</div>`:""}
  <p style="font-size:13.5px;line-height:1.85;color:var(--ink2);margin:6px 0">
    <b>招式來源</b>：以上全是「${art.name}」的基礎招式（無寶石完整可玩），下方招式列逐格對應槽位；
    門派只給被動/輕功/偏好，不提供主動招式。<b>核心秘技（5）通用插入</b>任一取消窗，
    命中後接回輕擊/派生/易武；奇術（Z/X）為額外工具欄。
    <b>輸入緩衝</b>約 150ms，命中取消窗提前、揮空延後。</p>`;
};
openMoveList=function(){
  if(!G){openCodex();return;}
  G.paused=true;
  const art=maCurArt(),other=maOtherArt();
  const slotRows=a=>{const m=a.moves;return [
    ["輕擊 J",m.light.map(x=>x.name).join(" → ")],
    ["重擊 K",m.heavy.name+(m.heavy.desc?"："+m.heavy.desc:"")],
    ["蓄力 按住K",m.charged.name+(m.charged.desc?"："+m.charged.desc:"")],
    ["武學技 E",m.martial.name+"（冷卻 "+m.martial.cd+"s）"+(m.martial.desc?"："+m.martial.desc:"")],
    ["特殊技 ←+K / 2",m.special.name+(m.special.desc?"："+m.special.desc:"")],
    ["派生鏈 同鍵再按",m.derivative.map(d=>d.name+"（"+d.trigger+"）").join("；")],
    ["感知",m.perception.name+"（"+m.perception.condition+"）"],
    ["易武 R",m.swap.name+(m.swap.desc?"："+m.swap.desc:"")],
    ["空中",m.airLight.name+" · "+m.airFall.name],
  ].map(r=>`<div><b>${r[0]}</b><span>${r[1]}</span></div>`).join("");};
  openModal(modalHead("招式 · "+art.name,
    "下方招式列逐格對應當前武學槽位 · 資源「"+art.resource.name+"」："+art.resource.cycle)+
  `<div class="build-sec"><h4>當前武學「${art.name}」槽位招式</h4>
    <div class="ma-moves">${slotRows(art)}</div></div>
   <div class="build-sec"><h4>連技路線圖 · ${art.name}</h4>${comboRouteHtml(curWeapon().def)}</div>
   <div class="build-sec"><h4>搓招表 · ${art.name}</h4>
    <div class="cmd-table">${comboCommandCards(curWeapon().def)}</div></div>
   ${other?`<div class="build-sec"><h4>副武學「${other.name}」槽位（易武 R 後使用）</h4>
    <div class="ma-moves">${slotRows(other)}</div>
    <div class="cmd-table">${comboCommandCards(WBY[maSlotInst(G.activeSlot===1?0:1).wid])}</div></div>`:""}
   <div class="shop-row"><button class="small-btn red" data-ma-open="${G.activeSlot===1?1:0}">變更武學</button></div>`);
  maBindOpenButtons();
};
/* ---------- 下方招式列＝武學槽位 ---------- */
function maPerceptReady(art){
  if(!art||!G)return false;
  if(ma2IsArt(art))return ma2PerceptReady(art);
  if(G.perceptWindow>0)return true;
  const buff=maEnsure();
  switch(art.id){
    case "wumingJian":return buff.shieldT>0;
    case "jiuhengJian":return G.enemies.some(e=>e.hp>0&&(e.bleedStacks||0)>=5);
    case "wumingQiang":return G.enemies.some(e=>e.hp>0&&e.root>0);
    case "jingshenQiang":return buff.tier>=3;
    case "fengleiQiang":return G.enemies.some(e=>e.hp>0&&e.tauntT>0);
    case "xuanfengQiang":case "quyeQiang":return buff.fengruiT>0;
    default:return false;
  }
}
function ma2QueueSpecial(){
  if(!G||G.dead||G.paused||modalOpen)return false;
  const entry={kind:"command",arg:0,cmd:"back",viaKey:true,pressedAt:G.time,
    expire:G.time+comboBufferWindow(),quick:false};
  comboPushInput("特",true);
  const can=comboCanExecute(entry);
  if(can.ok){comboEnsure().buffer=null;return comboExec(entry,can.cancel);}
  if(can.wait){comboEnsure().buffer=entry;return false;}
  const cs2=comboEnsure();
  if(cs2.act&&G.time<cs2.act.start+cs2.act.dur)return false; /* 不繞過取消表 */
  return comboExec(entry,false);
}
const MA2_SPECIAL_COST={zhibiShan:"突進/追擊",yaodianShan:"露水50",chunseSan:"繁花≥50·耗10/s",sanJichu:"繁花10",
  yinhunSan:"露水40",youchenBiao:"恩字牌1",suotianBiao:"聚怪縛足",chuixiangQuan:"拳風",
  xuanshenQuan:"酩酊限定",sangouDao:"踢刀旋斬",duanshuiDao:"霸體突進"};
buildSkillBar=function(){
  if(!G)return;
  const art=maCurArt(),other=maOtherArt(),sect=G.sect,m=art.moves;
  const cells=[
   {slot:"light",key:"J",ic:"輕",tag:"輕擊",name:m.light[0].name,
    title:"輕擊 J："+m.light.map(x=>x.name).join(" → ")},
   {slot:"heavy",key:"K",ic:"重",tag:"重擊·蓄力",name:m.heavy.name,
    res:"蓄："+m.charged.name,
    title:"重擊 K「"+m.heavy.name+"」；按住蓄力「"+m.charged.name+"」"+(m.charged.desc?"："+m.charged.desc:"")},
   {slot:"martial",key:"E",ic:"武",tag:"武學技",name:m.martial.name,
    title:"武學技 E「"+m.martial.name+"」冷卻 "+m.martial.cd+"s"+(m.martial.desc?"："+m.martial.desc:"")},
   {slot:"special",key:"2",ic:"特",tag:"特殊技",name:m.special.name,
    res:MA2_SPECIAL_COST[art.id]||"",
    title:"特殊技 ←+K / 2「"+m.special.name+"」"+(m.special.desc?"："+m.special.desc:"")},
   {slot:"derive",key:"F",ic:"派",tag:"派生",name:(m.derivative[0]||{}).name||"派生",
    title:"派生鏈（同鍵再按）「"+((m.derivative[0]||{}).name||"派生")+"」（"+((m.derivative[0]||{}).trigger||"窗口開啟")+"）"},
   {slot:"percept",key:"感",ic:"感",tag:"感知",name:m.perception.name,cls:"percept",
    title:"感知「"+m.perception.name+"」條件："+m.perception.condition+(m.perception.desc?"："+m.perception.desc:"")},
   {slot:"swap",key:"R",ic:"易",tag:"易武",name:m.swap.name,
    res:other?"切至"+other.name:"",
    title:"易武 R 切至「"+(other?other.name:"")+"」，切入技「"+m.swap.name+"」"+(m.swap.desc?"："+m.swap.desc:"")},
   {slot:"qing",key:"⇧",ic:sect.qing.icon,tag:"門派輕功",name:sect.qing.name,cls:"qing",
    title:"門派輕功 Shift「"+sect.qing.name+"」："+sect.qing.desc+"（門派只給輕功/被動/偏好）"},
  ];
  $("#skillBar").innerHTML=
    `<div class="bar-label" title="下方招式列＝當前武學「${art.name}」槽位">${art.name}</div>`+
    cells.map(c=>`<button class="skill-btn slot ${c.cls||""}" data-slot="${c.slot}" title="${c.title}"
      aria-label="${art.name} ${c.tag} ${c.name}">
      <span class="key">${c.key}</span><span class="slot-tag">${c.tag}</span>
      <span class="ic">${c.ic}</span><span class="nm">${c.name}</span>
      ${c.res?`<span class="res">${c.res}</span>`:""}
      <span class="cdov"></span><span class="cdtxt"></span></button>`).join("");
  document.querySelectorAll("#skillBar [data-slot]").forEach(b=>{
    const slot=b.dataset.slot;
    const down=e=>{e.preventDefault();
      if(slot==="light"){input.atkHeld=true;comboPressLight();}
      else if(slot==="heavy")startHeavy();
      else if(slot==="martial")castMartial();
      else if(slot==="special")ma2QueueSpecial();
      else if(slot==="derive")doDerive();
      else if(slot==="percept"){
        if(G.perceptWindow>0)doDerive();
        else toast("感知「<b>"+art.moves.perception.name+"</b>」："+art.moves.perception.condition+
          (art.moves.perception.desc?"——"+art.moves.perception.desc:""));}
      else if(slot==="swap")swapWeapon();
      else if(slot==="qing")castSkill(4);
    };
    const up=e=>{e.preventDefault();
      if(slot==="light")input.atkHeld=false;
      else if(slot==="heavy")releaseHeavy();
    };
    b.addEventListener("pointerdown",down);
    b.addEventListener("pointerup",up);
    b.addEventListener("pointercancel",up);
    b.addEventListener("pointerleave",up);
  });
};
const _ma2PrevUpdateSkillBar=updateSkillBar;
updateSkillBar=function(){
  _ma2PrevUpdateSkillBar();
  if(!G)return;
  const art=maCurArt(),p=G.player;
  document.querySelectorAll("#skillBar [data-slot]").forEach(b=>{
    const slot=b.dataset.slot,ov=b.querySelector(".cdov"),txt=b.querySelector(".cdtxt");
    const nm=b.querySelector(".nm");
    let cd=0,full=1,ready=false;
    if(slot==="light"){
      const step=p.comboT>0?(p.comboStep+1)%art.moves.light.length:0;
      if(nm&&nm.textContent!==art.moves.light[step].name)nm.textContent=art.moves.light[step].name;
    }else if(slot==="heavy"){
      if(nm)nm.textContent=G.heavyCharge?art.moves.charged.name:art.moves.heavy.name;
      ready=!!G.heavyCharge;
    }else if(slot==="martial"){cd=G.martialCd;full=art.moves.martial.cd;}
    else if(slot==="special"){ready=maPerceptReady(art);}
    else if(slot==="derive"){
      const dn=deriveName(curWeapon().def);
      if(nm&&nm.textContent!==dn)nm.textContent=dn;
      ready=G.deriveWindow>0||!!G.maDerive;
    }else if(slot==="percept"){ready=maPerceptReady(art);}
    else if(slot==="swap"){cd=G.swapCd;full=1.25;}
    else if(slot==="qing"){
      cd=G.cds[4];full=G.sect.qing.cd;
      if(G.sect.id==="fist"){
        ov.style.height=(p.qingCharges>=2?0:p.qingCharges===1?50:100)+"%";
        txt.style.display="grid";txt.textContent="×"+p.qingCharges;txt.style.fontSize="14px";
        b.classList.toggle("ready",false);return;
      }
    }
    if(cd>0){ov.style.height=clamp(cd/full*100,0,100)+"%";
      txt.style.display="grid";txt.textContent=cd.toFixed(1);txt.style.fontSize="";}
    else{ov.style.height="0%";txt.style.display="none";}
    b.classList.toggle("ready",ready);
  });
};
/* 數字鍵 1-4 改對應武學槽位（武學技/特殊技/派生/易武），5 核心秘技 */
castSkill=function(i){
  if(i===0)return castMartial();
  if(i===1)return ma2QueueSpecial();
  if(i===2)return doDerive();
  if(i===3)return swapWeapon();
  if(i===4){
    const cs=comboEnsure();
    if(cs&&cs._inDodge){_comboOrig.skill(4);return;}
    comboQueue("dodge",0,"閃");return;
  }
};
/* ---------- 開局/說明/驗證掛鉤 ---------- */
const _ma2PrevStart=startGame;
startGame=function(sectIdx){
  _ma2PrevStart(sectIdx);
  if(!G)return;
  G.ma2=null;ma2Ensure();
  buildSkillBar();updateHud();
  setTimeout(()=>{if(G&&!G.dead)toast(
    "下方招式列即當前武學槽位（輕擊/重擊·蓄力/武學技/特殊技/派生鏈/感知/易武＋門派輕功）；"+
    "二期兵器<b>扇/傘/繩鏢/手甲/雙刀</b>可由掉落與兵器庫取得，13 套新武學在武學面板（T）試用/解鎖。");},15000);
};
const _ma2PrevHelp=openHelp;
openHelp=function(){
  _ma2PrevHelp();
  const cols=document.querySelector(".help-cols");
  if(cols&&!cols.querySelector(".ma2-help")){
    const div=document.createElement("div");
    div.className="ma2-help";
    div.innerHTML="<b>招式來源與二期武學</b><br>"+
      "門派不提供主動招式，只給被動、輕功、勁路傾向與偏好加成；所有主動招式唯一來源是當前武學，"+
      "下方招式列逐格對應輕擊/重擊·蓄力/武學技/特殊技/派生鏈/感知/易武，換武學、易武、換武器即整組更新。"+
      "核心秘技（5 紫欄）通用插入連段，奇術（Z/X 青欄）為額外工具欄，與武學招式列分開。"+
      "二期新增扇（執筆風牆/藥典水人/草野風場）、傘（春色脫手/引魂治療/遊春幻影換位）、"+
      "繩鏢（遊塵鼠鼠/行雲失魂引爆/索天聚怪斷招）、手甲（垂象鷹隼天志/懸身醉臥地趟）、"+
      "雙刀（三垢業火/斷水酩酊），共 13 套，解鎖/試用/心法質變同前。";
    cols.appendChild(div);
  }
};
if(window.WUXIA_MARTIAL){
  window.WUXIA_MARTIAL.phase2=[...MA2_IDS];
  window.WUXIA_MARTIAL.slotBar=()=>[...document.querySelectorAll("#skillBar .skill-btn")]
    .map(b=>b.dataset.slot+":"+(b.querySelector(".nm")||{}).textContent);
  window.WUXIA_MARTIAL.ma2State=()=>G?{res:G.ma2.res,buff:G.ma2.buff,phantom:G.ma2.phantom}:null;
}
renderSelect();
})();
