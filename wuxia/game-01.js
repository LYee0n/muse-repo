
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

/* ================= 資料：五大門派（勁路傾向/被動/輕功/偏好武器；招式由當前武器決定） ================= */
const SECTS=[
 {id:"sword",name:"華山劍派",seal:"劍",role:"鋒銳傾向 · 卸勢反制 · 偏好劍/鉤/拐/扇",color:"#2e5e52",robe:"#33584e",trim:"#cfe3d8",
  desc:"劍宗氣宗之爭未息，劍卻從不說謊。華山弟子卸勢判讀最準，偏好鋒銳兵器；但拿起錘，便使錘法——招式由手中兵器與所選武學決定，換武學整組招式改變。",
  hp:240,inner:110,speed:238,dmg:26,crit:.16,weapon:"jian",mastery:["jian","gou","guai","shan"],pathPref:"feng",
  passive:{name:"劍心通明",desc:"卸勢判定窗口 +30%（門派被動，與所持武器無關）"},
  qing:{name:"踏雪無痕",icon:"雪",cd:3.4,cost:8,desc:"向前疾掠並留下殘影，短暫無敵"}},
 {id:"blade",name:"狂刀門",seal:"刀",role:"鋒銳/重勢傾向 · 血氣 · 偏好刀/斧/鉞/錘/雙刀",color:"#8c2a20",robe:"#5e2a24",trim:"#e8c9a8",
  desc:"狂刀門人不講規矩，越傷越狂。偏好大開大闔的重兵與利刃；換上任何兵器，招式便換成那把兵器的打法。",
  hp:320,inner:80,speed:222,dmg:32,crit:.12,weapon:"dao",mastery:["dao","fu","yue","chui","shuangdao"],pathPref:"feng",
  passive:{name:"血戰之軀",desc:"氣血低於 45% 時傷害 +18%（門派被動）"},
  qing:{name:"逐風步",icon:"逐",cd:4,cost:8,desc:"向前衝撞，穿過的敵人被刀風割傷"}},
 {id:"staff",name:"少林棍僧",seal:"棍",role:"柔控/疾影傾向 · 羅漢體 · 偏好棍/槍/棒/叉/槊/傘",color:"#a87c2f",robe:"#7a5a2e",trim:"#f0dfae",
  desc:"天下武功出少林，棍僧架勢沉穩、收放自如，偏好長兵；招式由手中兵器決定，門派給的是體魄與傾向。",
  hp:300,inner:95,speed:226,dmg:28,crit:.10,weapon:"gun",mastery:["gun","qiang","bang","cha","shuo","san"],pathPref:"rou",
  passive:{name:"羅漢體",desc:"格擋扣架勢 -35%，架勢回復 +50%（門派被動）"},
  qing:{name:"一葦渡江",icon:"渡",cd:4.6,cost:10,desc:"騰空長躍，落地時震退周圍敵人"}},
 {id:"tang",name:"唐門暗器",seal:"唐",role:"疾影/柔控傾向 · 淬毒 · 偏好抓/鞭/流星/鉤/繩鏢",color:"#3d4a6b",robe:"#2c3550",trim:"#b9c6e4",
  desc:"蜀中唐門，毒冠絕天下。兵器上淬了毒，偏好擒拿與軟兵；招式跟著兵器走，毒意跟著人走。",
  hp:215,inner:120,speed:252,dmg:24,crit:.20,weapon:"zhua",mastery:["zhua","bian","liuxing","gou","shengbiao"],pathPref:"ji",
  passive:{name:"淬毒針囊",desc:"命中 22% 機率使敵人中毒（門派被動，任何武器皆可觸發）"},
  qing:{name:"鬼影迷蹤",icon:"鬼",cd:5,cost:14,desc:"瞬移至最近敵人身後，短暫隱身加速"}},
 {id:"fist",name:"丐幫拳掌",seal:"掌",role:"疾影傾向 · 連打節奏 · 偏好棒/拐/抓/棍/手甲",color:"#5e6b35",robe:"#55603a",trim:"#e3e6c4",
  desc:"丐幫弟子步法靈活、連打節奏最快，偏好短兵與擒拿；拿起什麼兵器，就使什麼兵器的招式。",
  hp:275,inner:100,speed:246,dmg:27,crit:.14,weapon:"bang",mastery:["bang","guai","zhua","gun","shoujia"],pathPref:"ji",
  passive:{name:"連環步法",desc:"輕擊連段窗口大幅延長，輕功可連續施展兩次（門派被動）"},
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
