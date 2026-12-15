"use strict";
/* ================= 資料：十八般武器 =================
   range 攻擊距離(px) arc 扇形角度 cd 揮擊間隔 dmg 傷害倍率 knock 擊退
   special 特殊模組：決定這把武器「怎麼打」 */
const WEAPONS=[
 {id:"dao",   name:"刀", cat:"短兵 · 劈砍", range:88,  arc:132, cd:.42, dmg:1.08, knock:190, special:"bleed",   specName:"血槽放血", desc:"百兵之膽。大開大闔的橫劈扇面寬廣，劈中要害會留下流血傷口。", color:"#cfd6da"},
 {id:"qiang", name:"槍", cat:"長兵 · 突刺", range:138, arc:30,  cd:.55, dmg:1.18, knock:120, special:"pierce",  specName:"一線穿心", desc:"百兵之王。槍出如龍，只打一條直線，但距離最長、能同時貫穿整列敵人。", color:"#e8e2d2"},
 {id:"jian",  name:"劍", cat:"短兵 · 靈巧", range:94,  arc:96,  cd:.33, dmg:.96,  knock:90,  special:"crit",    specName:"劍走輕靈", desc:"百兵之君。出劍最快，第三段連擊必定暴擊，適合走位連段。", color:"#dfe9ec"},
 {id:"ji",    name:"戟", cat:"長兵 · 鉤啄", range:120, arc:82,  cd:.62, dmg:1.26, knock:150, special:"hookdrag",specName:"鉤啄拖拽", desc:"槍與戈的合體。橫掃之餘，月牙刃會把敵人往自己身邊拖拽。", color:"#d8cfae"},
 {id:"fu",    name:"斧", cat:"重兵 · 破甲", range:84,  arc:152, cd:.72, dmg:1.55, knock:260, special:"armorbreak",specName:"劈山破甲", desc:"勢大力沉的巨扇橫掃，每一斧都削去敵人護甲，越砍越痛。", color:"#c9b18c"},
 {id:"yue",   name:"鉞", cat:"重兵 · 斬首", range:80,  arc:122, cd:.60, dmg:1.36, knock:210, special:"execute", specName:"斬首之鉞", desc:"古戰場的處刑之器。對氣血低於三成的敵人造成巨額斬殺傷害。", color:"#d3c4a0"},
 {id:"gou",   name:"鉤", cat:"奇門 · 拉扯", range:100, arc:72,  cd:.45, dmg:.86,  knock:40,  special:"pull",    specName:"倒鉤擒拿", desc:"護手鉤專勾兵器與衣領。傷害不高，但能把遠處敵人硬生生扯到面前。", color:"#c4ccd4"},
 {id:"cha",   name:"叉", cat:"長兵 · 挑飛", range:114, arc:56,  cd:.58, dmg:1.12, knock:140, special:"launch",  specName:"挑簾飛叉", desc:"三股鋼叉一挑一送，命中敵人會被挑上半空，落地前任人宰割。", color:"#dde3e6"},
 {id:"tang",  name:"鏜", cat:"長兵 · 震盪", range:122, arc:92,  cd:.66, dmg:1.22, knock:200, special:"shockwave",specName:"鳳翅震波", desc:"鳳翅鏜寬大的鏜頭揮出時帶起氣浪，扇面之外的敵人也會被震退。", color:"#e2d5ae"},
 {id:"gun",   name:"棍", cat:"長兵 · 迴旋", range:106, arc:142, cd:.40, dmg:.92,  knock:170, special:"spin3",   specName:"迴風棍影", desc:"百兵之祖。第三棍化作全周迴旋，周身敵人無一倖免，還能磕飛暗器。", color:"#b08954"},
 {id:"shuo",  name:"槊", cat:"長兵 · 衝鋒", range:128, arc:46,  cd:.68, dmg:1.46, knock:300, special:"chargebonus",specName:"破陣之槊", desc:"騎兵破陣的重槊。移動或輕功衝刺中揮出，傷害與擊退大幅提升。", color:"#e6ddc4"},
 {id:"bang",  name:"棒", cat:"短兵 · 悶棍", range:90,  arc:112, cd:.38, dmg:.97,  knock:150, special:"stun",    specName:"當頭棒喝", desc:"齊眉短棒專打要害，命中頭部有機會讓敵人眼冒金星、短暫暈眩。", color:"#a97e4f"},
 {id:"bian",  name:"鞭", cat:"軟兵 · 纏繞", range:142, arc:58,  cd:.52, dmg:.82,  knock:60,  special:"entangle",specName:"纏身索命", desc:"九節鞭如靈蛇出洞，距離最遠，纏住敵人雙腿使其動彈不得。", color:"#9aa4ac"},
 {id:"jian2", name:"鐧", cat:"重兵 · 破硬功",range:82,  arc:86,  cd:.58, dmg:1.32, knock:180, special:"piercearmor",specName:"破硬功", desc:"四棱鐵鐧專破鐵布衫、金鐘罩。無視護甲，對重甲與 Boss 尤其致命。", color:"#8f979e"},
 {id:"chui",  name:"錘", cat:"重兵 · 震地", range:86,  arc:164, cd:.86, dmg:1.82, knock:340, special:"quake",   specName:"震地雷錘", desc:"擂鼓甕金錘。一錘下去地動山搖，周身敵人被震得站立不穩。", color:"#b5a58a"},
 {id:"zhua",  name:"抓", cat:"奇門 · 擒拿", range:74,  arc:78,  cd:.36, dmg:.92,  knock:30,  special:"grab",    specName:"分筋錯骨", desc:"飛抓擒拿手。抓住敵人扯到身前並鎖住經脈，還能吸取氣血。", color:"#c8bfa8"},
 {id:"guai",  name:"拐", cat:"短兵 · 雙持", range:78,  arc:104, cd:.30, dmg:.80,  knock:80,  special:"double",  specName:"雙拐連環", desc:"丁字拐左右開弓，每次揮擊都是一前一後兩段連打，攻速最快。", color:"#b59a6e"},
 {id:"liuxing",name:"流星",cat:"軟兵 · 繞身",range:158, arc:360, cd:.70, dmg:1.14, knock:120, special:"orbit",   specName:"流星趕月", desc:"流星錘繞身飛旋，不打扇面、打一整圈環帶，近身者反而打不到。", color:"#d9c98f"},
];
const WBY={}; WEAPONS.forEach(w=>WBY[w.id]=w);
const RARITY=[{n:"凡品",m:1},{n:"良品",m:1.16},{n:"精品",m:1.36},{n:"名器",m:1.62},{n:"神兵",m:2.0}];
const W_PREFIX=["粗鐵","精鋼","寒鐵","百煉","玄鐵","鎏金","寒玉","赤銅","烏金","龍紋"];

/* ================= 資料：五大門派（招式完全不同） ================= */
const SECTS=[
 {id:"sword",name:"華山劍派",seal:"劍",role:"連段 · 格擋反擊 · 劍氣",color:"#2e5e52",robe:"#33584e",trim:"#cfe3d8",
  desc:"劍宗氣宗之爭未息，劍卻從不說謊。以快劍連段壓制，格擋反擊一劍封喉，劍氣是唯一的遠程手段且耗內力。",
  hp:240,inner:110,speed:238,dmg:26,crit:.16,weapon:"jian",mastery:["jian","gou","guai"],
  skills:[
   {name:"連環三劍",icon:"連",cd:4.5,cost:14,desc:"向前連續突進三劍，第三劍傷害翻倍並擊退"},
   {name:"破空劍氣",icon:"氣",cd:3.2,cost:22,desc:"凝內力為劍氣直線貫穿（遠程，耗內力）"},
   {name:"回風格擋",icon:"擋",cd:7,cost:10,desc:"1 秒內格擋一切攻擊並反擊，磕飛暗器"},
   {name:"萬劍歸宗",icon:"萬",cd:16,cost:45,desc:"召喚劍影自天而降，轟擊瞄準區域"}],
  qing:{name:"踏雪無痕",icon:"雪",cd:3.4,cost:8,desc:"向前疾掠並留下殘影，短暫無敵"}},
 {id:"blade",name:"狂刀門",seal:"刀",role:"大範圍橫掃 · 蓄力 · 血氣",color:"#8c2a20",robe:"#5e2a24",trim:"#e8c9a8",
  desc:"刀客不講規矩，只講一刀兩斷。招式全是大開大闔的近身橫掃，越戰越狂，以血換命。",
  hp:320,inner:80,speed:222,dmg:32,crit:.12,weapon:"dao",mastery:["dao","fu","yue","chui"],
  skills:[
   {name:"血戰八方",icon:"八",cd:6,cost:16,desc:"旋身一刀橫掃周身 360°，擊退所有敵人"},
   {name:"蓄力斷岳",icon:"蓄",cd:8,cost:20,desc:"按一次開始蓄力、再按釋放，蓄越久斬擊越大越痛"},
   {name:"血氣狂潮",icon:"狂",cd:14,cost:0,desc:"5 秒內攻速與移速提升，揮擊吸血"},
   {name:"怒斬追魂",icon:"怒",cd:7,cost:18,desc:"躍向瞄準處重劈落地，震飛周圍敵人"}],
  qing:{name:"逐風步",icon:"逐",cd:4,cost:8,desc:"向前衝撞，穿過的敵人被刀風割傷"}},
 {id:"staff",name:"少林棍僧",seal:"棍",role:"直線突刺 · 挑飛 · 迴旋防禦",color:"#a87c2f",robe:"#7a5a2e",trim:"#f0dfae",
  desc:"天下武功出少林，棍法講究勢大力沉又收放自如。直線突刺、挑飛、迴旋護身，還能佈下羅漢陣。",
  hp:300,inner:95,speed:226,dmg:28,crit:.10,weapon:"gun",mastery:["gun","qiang","bang","cha","shuo"],
  skills:[
   {name:"直搗黃龍",icon:"直",cd:4.2,cost:14,desc:"長兵直線連刺三下，貫穿整列敵人"},
   {name:"挑簾式",icon:"挑",cd:6,cost:16,desc:"扇形上挑，把面前敵人全部挑上半空"},
   {name:"迴風棍影",icon:"迴",cd:11,cost:22,desc:"3 秒迴旋護身：傷近身敵、磕飛所有暗器"},
   {name:"羅漢伏魔陣",icon:"陣",cd:15,cost:36,desc:"在瞄準處佈陣，陣中敵人減速並持續受傷"}],
  qing:{name:"一葦渡江",icon:"渡",cd:4.6,cost:10,desc:"騰空長躍，落地時震退周圍敵人"}},
 {id:"tang",name:"唐門暗器",seal:"唐",role:"暗器 · 劇毒 · 分身位移",color:"#3d4a6b",robe:"#2c3550",trim:"#b9c6e4",
  desc:"蜀中唐門，暗器與毒冠絕天下。唯一以遠程為主的門派——但針囊有限、回氣緩慢，被近身便凶險萬分。",
  hp:215,inner:120,speed:252,dmg:24,crit:.20,weapon:"zhua",mastery:["zhua","bian","liuxing","gou"],
  skills:[
   {name:"暴雨梨花針",icon:"針",cd:2.6,cost:12,desc:"扇形射出 7 枚毒針並留下印記（耗針囊）"},
   {name:"蝕骨毒霧",icon:"毒",cd:9,cost:26,desc:"在瞄準處放出毒霧，敵人中毒持續掉血"},
   {name:"影分身",icon:"影",cd:12,cost:24,desc:"留下分身吸引敵人，數秒後爆裂傷人"},
   {name:"千機引爆",icon:"爆",cd:8,cost:20,desc:"引爆所有被毒針標記的敵人，連鎖爆炸"}],
  qing:{name:"鬼影迷蹤",icon:"鬼",cd:5,cost:14,desc:"瞬移至最近敵人身後，短暫隱身加速"}},
 {id:"fist",name:"丐幫拳掌",seal:"掌",role:"近身連打 · 掌風 · 點穴",color:"#5e6b35",robe:"#55603a",trim:"#e3e6c4",
  desc:"降龍十八掌剛猛無儔，打狗棒法專打要害。貼身連打節奏最快，點穴截脈能讓高手動彈不得。",
  hp:275,inner:100,speed:246,dmg:27,crit:.14,weapon:"bang",mastery:["bang","guai","zhua","gun"],
  skills:[
   {name:"連環掌",icon:"連",cd:4.8,cost:14,desc:"貼身打出五掌連環，掌掌擊退，最後一掌爆發"},
   {name:"降龍掌風",icon:"龍",cd:6.5,cost:24,desc:"雙掌推出龍形掌風，扇形擊退並重創"},
   {name:"點穴截脈",icon:"穴",cd:9,cost:18,desc:"點中最近敵人穴道：定身 2.5 秒且受傷加深"},
   {name:"醉八仙",icon:"醉",cd:13,cost:20,desc:"4 秒醉拳身法：高閃避，被打自動反擊一掌"}],
  qing:{name:"凌波微步",icon:"凌",cd:2.6,cost:6,desc:"短距離連續閃步，可連續施展兩次"}},
];
const AREAS=[
 {name:"竹林驛道",ground:"#4a5a44",ground2:"#55664c",accent:"#7fa06a"},
 {name:"黑風寨",ground:"#5a4c3c",ground2:"#665740",accent:"#b08954"},
 {name:"洛陽城郊",ground:"#555a4a",ground2:"#606652",accent:"#c2b280"},
 {name:"五毒嶺",ground:"#40584c",ground2:"#4a6658",accent:"#6fae8e"},
 {name:"華山之巔",ground:"#4c545e",ground2:"#59636e",accent:"#aebdd0"},
 {name:"皇城夜雨",ground:"#454c5a",ground2:"#505868",accent:"#8fa3c8"},
];
const BOSS_NAMES=["黑風寨主 · 屠三刀","血刀老祖","五毒教主 · 藍鳳凰","鐵掌幫主 · 裘千仞","西域狂僧 · 鳩摩智","魔教護法 · 楊逍"];
const ENEMY_TYPES={
 bandit:{name:"山賊刀手",hp:70,spd:96,dmg:13,range:52,robe:"#5a4632",weapon:"dao",r:17,xp:14},
 spearman:{name:"寨中槍手",hp:78,spd:88,dmg:15,range:84,robe:"#4c4238",weapon:"qiang",r:17,xp:17},
 assassin:{name:"採花賊",hp:52,spd:168,dmg:11,range:44,robe:"#3a3f52",weapon:"jian",r:15,xp:18,fast:true},
 archer:{name:"弓箭手",hp:50,spd:92,dmg:12,range:330,robe:"#47503c",weapon:"qiang",r:16,xp:18,ranged:true},
 monk:{name:"鐵布衫",hp:210,spd:62,dmg:18,range:50,robe:"#6b5636",weapon:"bang",r:21,xp:30,def:14},
 cultist:{name:"五毒教徒",hp:64,spd:84,dmg:14,range:290,robe:"#2e4a42",weapon:"bian",r:16,xp:22,ranged:true,poison:true},
};
const MERIDIANS=[
 {id:"ren",name:"任脈",desc:"氣血上限 +35，並立即回復 35 氣血",max:5},
 {id:"du",name:"督脈",desc:"所有傷害 +9%",max:5},
 {id:"taiyin",name:"手太陰肺經",desc:"移動速度 +5%，揮擊間隔 -4%",max:5},
 {id:"shaoyin",name:"足少陰腎經",desc:"內力上限 +18，回復速度 +25%",max:5},
 {id:"qijing",name:"奇經八脈",desc:"暴擊率 +4%，暴擊傷害 +15%",max:5},
 {id:"rendu",name:"任督二脈",desc:"招式冷卻 -7%，輕功冷卻 -10%",max:5},
];
