
/* ================= 人體骨架＋紙娃娃（完整切換） =================
   玩家全門派（五組皮膚）、全武器（十八般＋扇/傘/繩鏢/手甲/雙刀掛件）、
   全武學（依武器文法動作庫＋武學標誌姿勢）皆用骨架；易武/換武器/換武學
   不退回切圖。敵人/Boss 同骨架換鏽紅皮膚與體型。Y 鍵僅作除錯對照，
   預設骨架。判定/取消窗/搓招/特效不變，骨架只換表現層，動作與
   combo act（命中/取消標記來源）同源。 */
(function(){
"use strict";
window.SKEL={on:true,fps:0,mode:"skeleton"};
const D2R=Math.PI/180;
/* ---- 紙娃娃皮膚：門派定裝（華山藍白/狂刀赭紅/少林灰黃/唐門深紫/丐幫補丁土色） ---- */
function skin(o){return Object.assign({
  head:{skin:"#e8c39a",hair:"#26221e"},
  torso:{main:"#e9edf2",mainFar:"#b9c4d2",trim:"#3f6ea5",inner:"#d7e2ee"},
  skirt:{main:"#dfe7f0",trim:"#3f6ea5"},
  sleeve:{main:"#e9edf2",mainFar:"#aebdd0",trim:"#3f6ea5"},
  hand:{skin:"#e8c39a"},
  pants:{main:"#44546b",mainFar:"#334154"},
  boots:{main:"#2e2a26"},
  belt:{main:"#3f6ea5",buckle:"#a87c2f"},
  cape:{main:"#5d7ea6"},
  headwear:{pin:"#2e5e52",ribbon:"#b3392b"},
  bulk:1,skirtLen:42,sleeveW:11.5,hair:"bun",capeOn:true},o);}
const SKEL_SKINS={
  sword:skin({}), /* 華山藍白定裝 */
  blade:skin({head:{skin:"#d9a878",hair:"#1c1713"},
    torso:{main:"#6e2a22",mainFar:"#4e1e18",trim:"#c94a38",inner:"#3a2a24"},
    skirt:{main:"#4a2c22",trim:"#8c2a20"},
    sleeve:{main:"#5e2a24",mainFar:"#40201c",trim:"#c94a38"},
    hand:{skin:"#d9a878"},pants:{main:"#33302c",mainFar:"#262420"},
    boots:{main:"#241d18"},belt:{main:"#2e2118",buckle:"#c9a24a"},
    cape:{main:"#3d1f1a"},headwear:{pin:"#c94a38",ribbon:"#8c2a20"},
    bulk:1.15,skirtLen:33,sleeveW:9,hair:"band"}),
  staff:skin({head:{skin:"#dcb088",hair:"#3a342c"},
    torso:{main:"#9a7f4a",mainFar:"#75603a",trim:"#5e4a2a",inner:"#cbb98a"},
    skirt:{main:"#6e5a38",trim:"#a87c2f"},
    sleeve:{main:"#8a6f42",mainFar:"#66522f",trim:"#a87c2f"},
    hand:{skin:"#dcb088"},pants:{main:"#5c5040",mainFar:"#463c30"},
    boots:{main:"#3a3226"},belt:{main:"#4a3a26",buckle:"#a87c2f"},
    cape:{main:"#6e5a38"},headwear:{pin:"#a87c2f",ribbon:"#8c2a20"},
    bulk:1.09,skirtLen:37,sleeveW:10,hair:"shaved",capeOn:false,beads:true}),
  tang:skin({head:{skin:"#e3bda0",hair:"#1e1c30"},
    torso:{main:"#3d3a5e",mainFar:"#2c2a46",trim:"#7a6ea8",inner:"#26243e"},
    skirt:{main:"#2e2c4a",trim:"#7a6ea8"},
    sleeve:{main:"#36345a",mainFar:"#282644",trim:"#7a6ea8"},
    hand:{skin:"#e3bda0"},pants:{main:"#26243a",mainFar:"#1c1a2c"},
    boots:{main:"#1c1a26"},belt:{main:"#241f3d",buckle:"#9a8ae0"},
    cape:{main:"#241f3d"},headwear:{pin:"#9a8ae0",ribbon:"#4a4468"},
    bulk:.94,skirtLen:40,sleeveW:9.5,hair:"hood",pouch:true}),
  fist:skin({head:{skin:"#d9a878",hair:"#2c2620"},
    torso:{main:"#6b6a4a",mainFar:"#4e4d36",trim:"#8a7a4a",inner:"#57543e"},
    skirt:{main:"#5a563e",trim:"#8a7a4a"},
    sleeve:{main:"#625f44",mainFar:"#47452f",trim:"#8a7a4a"},
    hand:{skin:"#d9a878"},pants:{main:"#4a4636",mainFar:"#38352a"},
    boots:{main:"#33291e"},belt:{main:"#4a3a26",buckle:"#8a7a4a"},
    cape:{main:"#4e4a38"},headwear:{pin:"#8a7a4a",ribbon:"#6b5636"},
    bulk:1.0,skirtLen:35,sleeveW:10,hair:"messy",capeOn:false,patch:true,gourd:true}),
};
/* 敵人鏽紅皮膚（同骨架，體型/頭飾區分兵種，Boss 放大＋披風冠飾） */
function enemySkin(main,far,trim,o){
  return skin(Object.assign({
    head:{skin:"#d8a878",hair:"#241a14"},
    torso:{main,mainFar:far,trim,inner:far},
    skirt:{main:far,trim},
    sleeve:{main,mainFar:far,trim},
    hand:{skin:"#d8a878"},pants:{main:"#3d322a",mainFar:"#2e2620"},
    boots:{main:"#241c16"},belt:{main:"#33241c",buckle:"#8a6a3a"},
    cape:{main:"#4a241c"},headwear:{pin:"#7a3b2e",ribbon:"#7a3b2e"},
    bulk:1.02,skirtLen:36,sleeveW:10,hair:"band"},o||{}));}
const SKEL_ENEMY_SKINS={
  bandit:enemySkin("#6e4630","#4e3222","#7a3b2e",{hair:"hat"}),
  spearman:enemySkin("#5e4a34","#423324","#7a3b2e",{hair:"band"}),
  assassin:enemySkin("#3a3f52","#282c3a","#7a3b2e",{hair:"hood",bulk:.92,skirtLen:40}),
  archer:enemySkin("#47503c","#333a2c","#7a3b2e",{hair:"hat",bulk:.95}),
  monk:enemySkin("#6b5636","#4e3f28","#8c2a20",{hair:"shaved",bulk:1.26,skirtLen:32,beads:true}),
  cultist:enemySkin("#2e4a42","#20362f","#7a3b2e",{hair:"hood"}),
  boss:enemySkin("#5e1f1a","#421512","#c94a38",{hair:"crown",bulk:1.22,skirtLen:44,capeOn:true}),
};
/* ---- 武器文法：掛件長度/雙持/雙手握持/站姿/前傾/速度 ---- */
const SKEL_FAM={
  jian:{len:58,lean:2,speed:1},dao:{len:56,lean:6,arm:-8,stance:4,speed:.92},
  yue:{len:54,lean:6,arm:-6,stance:4,speed:.9},
  qiang:{len:88,two:true,lean:4,stance:6,speed:.95},
  ji:{len:84,two:true,lean:5,stance:5,speed:.9},
  cha:{len:84,two:true,lean:4,stance:5,speed:.92},
  tang:{len:86,two:true,lean:6,stance:6,speed:.86},
  shuo:{len:90,two:true,lean:6,stance:6,speed:.85},
  fu:{len:62,two:true,lean:8,stance:5,speed:.82},
  chui:{len:58,two:true,lean:10,stance:6,speed:.74},
  jian2:{len:52,lean:6,stance:4,speed:.88},
  gun:{len:86,two:true,spin:true,lean:4,stance:5,speed:1.02},
  bang:{len:52,lean:5,speed:1.05},
  bian:{len:90,soft:true,lean:3,speed:.95},
  liuxing:{len:86,soft:true,spin:true,lean:4,speed:.88},
  gou:{len:50,lean:6,speed:1.08},zhua:{len:46,lean:8,speed:1.1},
  guai:{len:46,dual:true,lean:6,speed:1.14},
  shan:{len:56,lean:1,speed:1.02},san:{len:64,spin:true,lean:2,speed:1},
  shengbiao:{len:88,soft:true,lean:5,speed:1.02},
  shoujia:{len:42,dual:true,lean:10,stance:5,speed:1.16},
  shuangdao:{len:48,dual:true,spin:true,lean:8,stance:4,speed:1.12},
};
function skelFam(def){return SKEL_FAM[def.id]||{len:56,lean:4,speed:1};}
/* 武學標誌姿勢偏移（同武器不同武學的姿勢微調/標誌招） */
const SKEL_ART_POSE={
  wumingJian:{torso:-2},jiuhengJian:{torso:10,rootY:6,uaB:-34},
  wumingQiang:{torso:2},jingshenQiang:{torso:6,rootY:2},
  fengleiQiang:{torso:4,rootY:9,thF:8,thB:-8},
  xuanfengQiang:{torso:9,rootX:6},quyeQiang:{torso:-4,rootY:8,uaF:-18,faF:26},
  zhibiShan:{uaB:-58,torso:-3},yaodianShan:{uaB:-40,torso:2},
  caoyeShan:{torso:6,rootY:-2},chunseSan:{uaB:-44},
  yinhunSan:{uaB:-36,torso:2},youchunSan:{torso:7},
  sangouDao:{torso:11,rootY:5},duanshuiDao:{torso:13,head:8},
  youchenBiao:{torso:7,uaB:-30},xingyunBiao:{torso:5,uaB:-52},
  suotianBiao:{torso:8,rootY:6},chuixiangQuan:{uaB:-72,torso:9},
  xuanshenQuan:{torso:12,head:10,rootY:7},
  jiehuDao:{torso:2,rootY:9,thF:8,thB:-8},pozhenDao:{torso:8,rootY:7},
  zhanxueDao:{torso:12,rootY:4,uaB:-40},
};
/* 姿勢：角度（度，前傾/前擺為正）；rootY 下沉為正 */
const POSE0={torso:4,head:0,uaF:14,faF:34,uaB:-16,faB:6,thF:12,shF:-8,thB:-14,shB:10,rootY:0,rootX:0,wrist:0,rot:0};
function P(o){return Object.assign({},POSE0,o);}
/* 劍文法動作庫：關鍵幀角度曲線（t 為 0–1 正規化時間） */
const SKEL_ANIM={
  idle:{loop:true,dur:2.2,keys:[[0,P({})],[.5,P({torso:6,uaF:17,faF:38,rootY:2})],[1,P({})]]},
  run:{loop:true,dur:.52,keys:[[0,P({torso:14,uaF:-32,faF:18,uaB:36,faB:52,thF:42,shF:-18,thB:-36,shB:34,rootY:2})],
    [.5,P({torso:14,uaF:36,faF:52,uaB:-32,faB:18,thF:-36,shF:34,thB:42,shB:-18,rootY:5})],
    [1,P({torso:14,uaF:-32,faF:18,uaB:36,faB:52,thF:42,shF:-18,thB:-36,shB:34,rootY:2})]]},
  jump:{dur:.4,keys:[[0,P({torso:8,thF:30,shF:-46,thB:-8,shB:-30,uaF:-40,faF:10,uaB:-30})],
    [1,P({torso:10,thF:38,shF:-52,thB:6,shB:-58,uaF:64,faF:40,uaB:-42,faB:0})]]},
  air:{loop:true,dur:.9,keys:[[0,P({torso:10,thF:34,shF:-48,thB:4,shB:-54,uaF:58,faF:44,uaB:-38,rootY:1})],
    [.5,P({torso:12,thF:28,shF:-40,thB:10,shB:-46,uaF:66,faF:36,uaB:-30,rootY:-2})],
    [1,P({torso:10,thF:34,shF:-48,thB:4,shB:-54,uaF:58,faF:44,uaB:-38,rootY:1})]]},
  fall:{dur:.5,keys:[[0,P({torso:16,thF:22,shF:-24,thB:-16,shB:-8,uaF:96,faF:60,uaB:-56})],
    [1,P({torso:20,thF:30,shF:-30,thB:-22,shB:-12,uaF:110,faF:52,uaB:-64})]]},
  land:{dur:.28,keys:[[0,P({torso:24,thF:44,shF:-58,thB:-30,shB:-44,uaF:40,faF:30,uaB:-40,rootY:14})],
    [1,P({})]]},
  hit:{dur:.34,keys:[[0,P({torso:-20,head:-16,uaF:-52,faF:-10,uaB:-44,thF:-18,shF:6,thB:20,rootY:4})],
    [.45,P({torso:-26,head:-20,uaF:-64,faF:-16,uaB:-52,thF:-24,thB:26,rootY:6})],[1,P({})]]},
  down:{dur:.8,keys:[[0,P({torso:-72,head:-30,uaF:-90,faF:-40,uaB:-70,thF:56,shF:-70,thB:20,shB:-30,rootY:44})],
    [1,P({torso:-80,head:-36,uaF:-96,faF:-48,uaB:-78,thF:62,shF:-76,thB:26,shB:-36,rootY:48})]]},
  dodge:{dur:.36,keys:[[0,P({torso:34,head:8,uaF:-30,faF:70,uaB:44,faB:60,thF:52,shF:-64,thB:-42,shB:20,rootY:12})],
    [.6,P({torso:44,uaF:-46,faF:84,uaB:58,faB:70,thF:64,shF:-78,thB:-52,shB:28,rootY:16})],
    [1,P({torso:12,thF:24,shF:-30,thB:-20,rootY:4})]]},
  deflect:{dur:.32,keys:[[0,P({torso:-6,uaF:78,faF:118,uaB:-34,faB:20,thF:20,shF:-16,thB:-24,rootY:3})],
    [.4,P({torso:8,uaF:96,faF:74,uaB:-48,thF:28,thB:-30,rootY:5})],[1,P({})]]},
  block:{loop:true,dur:1,keys:[[0,P({torso:8,uaF:64,faF:104,uaB:30,faB:66,thF:22,shF:-18,thB:-26,shB:14,rootY:5})],
    [.5,P({torso:9,uaF:66,faF:106,uaB:32,faB:68,thF:23,shF:-19,thB:-27,shB:15,rootY:6})],
    [1,P({torso:8,uaF:64,faF:104,uaB:30,faB:66,thF:22,shF:-18,thB:-26,shB:14,rootY:5})]]},
  execute:{dur:.62,keys:[[0,P({torso:-14,uaF:-96,faF:-30,uaB:-40,thF:18,thB:-28,rootY:-4})],
    [.42,P({torso:38,head:12,uaF:128,faF:96,uaB:-62,thF:48,shF:-40,thB:-44,rootY:14})],
    [1,P({torso:16,uaF:84,faF:60,uaB:-30,thF:30,thB:-30,rootY:6})]]},
  light1:{dur:.34,keys:[[0,P({torso:-8,uaF:-58,faF:-6,uaB:26,faB:36,thF:16,thB:-18,rootX:-4})],
    [.34,P({torso:16,uaF:88,faF:96,uaB:-34,faB:12,thF:34,shF:-20,thB:-30,rootX:14},)],
    [.62,P({torso:20,uaF:112,faF:104,uaB:-44,thF:38,thB:-34,rootX:20})],
    [1,P({torso:8,uaF:52,faF:62,uaB:-16,thF:24,thB:-24,rootX:16})]]},
  light2:{dur:.34,keys:[[0,P({torso:18,uaF:104,faF:96,uaB:-40,thF:34,thB:-30,rootX:6})],
    [.36,P({torso:-12,uaF:-72,faF:-38,uaB:44,faB:54,thF:14,shF:-8,thB:-16,rootX:18})],
    [.64,P({torso:-18,uaF:-96,faF:-52,uaB:56,thF:10,thB:-12,rootX:24})],
    [1,P({torso:2,uaF:-30,faF:6,uaB:24,thF:18,thB:-20,rootX:20})]]},
  light3:{dur:.42,keys:[[0,P({torso:-16,uaF:-84,faF:-44,uaB:50,thF:8,thB:-10,rootY:4,rootX:0})],
    [.4,P({torso:26,head:8,uaF:104,faF:88,uaB:-58,faB:4,thF:52,shF:-34,thB:-46,shB:8,rootY:2,rootX:26})],
    [.68,P({torso:32,uaF:128,faF:96,uaB:-70,thF:58,thB:-52,rootY:4,rootX:32})],
    [1,P({torso:12,uaF:70,faF:70,uaB:-28,thF:36,thB:-34,rootX:26})]]},
  heavy:{dur:.5,keys:[[0,P({torso:-18,uaF:-104,faF:-64,uaB:36,faB:44,thF:12,thB:-20,rootY:2})],
    [.42,P({torso:34,head:12,uaF:118,faF:104,uaB:-64,thF:54,shF:-36,thB:-50,rootY:12,rootX:20})],
    [.7,P({torso:40,uaF:140,faF:112,uaB:-76,thF:60,thB:-56,rootY:16,rootX:26})],
    [1,P({torso:14,uaF:76,faF:76,uaB:-32,thF:38,thB:-36,rootY:6,rootX:20})]]},
  charged:{loop:true,dur:.7,keys:[[0,P({torso:-14,uaF:-72,faF:-20,uaB:48,faB:88,thF:30,shF:-38,thB:-34,shB:16,rootY:9})],
    [.5,P({torso:-17,uaF:-78,faF:-26,uaB:52,faB:94,thF:32,shF:-40,thB:-36,rootY:11})],
    [1,P({torso:-14,uaF:-72,faF:-20,uaB:48,faB:88,thF:30,shF:-38,thB:-34,shB:16,rootY:9})]]},
  martial:{dur:.56,keys:[[0,P({torso:-10,uaF:-64,faF:-16,uaB:32,thF:22,shF:-30,thB:-26,rootY:6})],
    [.34,P({torso:20,uaF:96,faF:92,uaB:-46,thF:58,shF:-58,thB:-20,rootY:-2,rootX:22})],
    [.66,P({torso:28,uaF:124,faF:104,uaB:-60,thF:44,shF:-24,thB:-42,rootY:6,rootX:34})],
    [1,P({torso:10,uaF:60,faF:66,uaB:-22,thF:30,thB:-28,rootX:28})]]},
  special:{dur:.52,keys:[[0,P({torso:18,uaF:88,faF:80,uaB:-36,thF:36,thB:-32,rootX:8})],
    [.38,P({torso:-22,head:-10,uaF:-84,faF:-52,uaB:58,faB:66,thF:-30,shF:24,thB:34,shB:-40,rootY:2,rootX:-22})],
    [.7,P({torso:-28,uaF:-104,faF:-66,uaB:70,thF:-38,thB:42,rootX:-30})],
    [1,P({torso:-6,uaF:-34,faF:8,uaB:28,thF:-14,thB:22,rootX:-24})]]},
  derivative:{dur:.54,keys:[[0,P({torso:-12,uaF:-76,faF:-34,uaB:44,thF:16,thB:-22,rootY:4})],
    [.3,P({torso:22,uaF:108,faF:100,uaB:-54,thF:48,shF:-32,thB:-44,rootX:24})],
    [.58,P({torso:-8,uaF:-88,faF:-60,uaB:62,faB:70,thF:24,thB:-30,rootX:38})],
    [1,P({torso:10,uaF:56,faF:64,uaB:-24,thF:32,thB:-32,rootX:44})]]},
  swap:{dur:.44,keys:[[0,P({torso:6,uaF:30,faF:96,uaB:-44,faB:80,thF:28,thB:-30,rootY:4})],
    [.45,P({torso:-16,uaF:-88,faF:-40,uaB:72,faB:96,thF:44,shF:-48,thB:-38,rootY:-2,rootX:16})],
    [1,P({torso:12,uaF:84,faF:92,uaB:-40,thF:34,thB:-32,rootX:26})]]},
  airLight:{dur:.36,keys:[[0,P({torso:-6,uaF:-66,faF:-24,uaB:34,thF:36,shF:-48,thB:2,shB:-52})],
    [.42,P({torso:20,uaF:102,faF:98,uaB:-52,thF:44,shF:-40,thB:-8,shB:-44,rootX:14})],
    [1,P({torso:10,uaF:60,faF:70,uaB:-28,thF:38,shF:-46,thB:0,shB:-50,rootX:12})]]},
  airFall:{dur:.44,keys:[[0,P({torso:-16,uaF:-112,faF:-72,uaB:40,thF:30,shF:-44,thB:-6,shB:-36})],
    [.55,P({torso:42,head:14,uaF:132,faF:108,uaB:-70,thF:52,shF:-52,thB:-34,rootY:8})],
    [1,P({torso:36,uaF:124,faF:102,uaB:-62,thF:48,shF:-58,thB:-40,rootY:14})]]},
  launcher:{dur:.5,keys:[[0,P({torso:24,uaF:96,faF:84,uaB:-40,thF:42,shF:-52,thB:-36,rootY:13})],
    [.4,P({torso:-18,head:-12,uaF:-128,faF:-84,uaB:56,faB:60,thF:30,shF:-36,thB:-18,rootY:-4,rootX:12})],
    [.7,P({torso:-24,uaF:-148,faF:-96,uaB:66,thF:24,thB:-12,rootX:18})],
    [1,P({torso:-4,uaF:-52,faF:0,uaB:30,thF:26,thB:-24,rootX:16})]]},
  /* 按鍵文法非攻擊姿勢：架勢/嘲諷/地形/召喚/治療/引爆/狀態/換位/累積/點燃/滑鏟/醉臥/輕蓄/持續 */
  stance:{loop:true,dur:1.1,keys:[[0,P({torso:-2,rootY:10,thF:26,shF:-22,thB:-26,shB:18,uaF:54,faF:96,uaB:30,faB:70})],
    [.5,P({torso:-1,rootY:11,thF:27,shF:-23,thB:-27,shB:19,uaF:56,faF:98,uaB:32,faB:72})],
    [1,P({torso:-2,rootY:10,thF:26,shF:-22,thB:-26,shB:18,uaF:54,faF:96,uaB:30,faB:70})]]},
  taunt:{dur:.62,keys:[[0,P({torso:6,uaF:40,faF:60,uaB:-20,thF:24,thB:-24,rootY:6})],
    [.4,P({torso:-10,head:-10,uaF:-78,faF:-24,uaB:-78,faB:-24,thF:30,shF:-24,thB:-30,rootY:8})],
    [1,P({torso:-6,head:-6,uaF:-56,faF:-8,uaB:-56,faB:-8,thF:26,thB:-26,rootY:6})]]},
  terrain:{dur:.6,keys:[[0,P({torso:10,uaF:-40,faF:20,uaB:-60,thF:28,thB:-28,rootY:8})],
    [.45,P({torso:-8,uaF:102,faF:36,uaB:-72,faB:10,thF:36,shF:-30,thB:-34,rootY:4,rootX:10})],
    [1,P({torso:-4,uaF:88,faF:44,uaB:-50,thF:30,thB:-28,rootY:5})]]},
  summon:{dur:.66,keys:[[0,P({torso:12,uaF:20,faF:70,uaB:20,faB:70,thF:22,thB:-22,rootY:9})],
    [.5,P({torso:6,head:8,uaF:74,faF:96,uaB:74,faB:96,thF:26,shF:-26,thB:-26,rootY:10})],
    [1,P({torso:8,uaF:52,faF:84,uaB:52,faB:84,thF:24,thB:-24,rootY:8})]]},
  heal:{dur:.66,keys:[[0,P({torso:14,head:14,uaF:16,faF:84,uaB:16,faB:84,thF:20,thB:-20,rootY:7})],
    [.5,P({torso:8,head:10,uaF:44,faF:116,uaB:44,faB:116,thF:22,shF:-18,thB:-22,rootY:6})],
    [1,P({torso:10,head:10,uaF:34,faF:102,uaB:34,faB:102,thF:20,thB:-20,rootY:6})]]},
  detonate:{dur:.5,keys:[[0,P({torso:8,uaF:30,faF:80,uaB:-24,thF:20,thB:-20,rootY:5})],
    [.35,P({torso:-6,head:-6,uaF:126,faF:52,wrist:40,uaB:-52,thF:26,shF:-20,thB:-28,rootY:3,rootX:8})],
    [1,P({torso:2,uaF:72,faF:64,uaB:-30,thF:22,thB:-22,rootY:4})]]},
  state:{dur:.62,keys:[[0,P({torso:16,uaF:24,faF:50,uaB:-24,thF:24,thB:-24,rootY:7})],
    [.45,P({torso:-14,head:-12,uaF:-96,faF:-34,uaB:-96,faB:-34,thF:30,shF:-24,thB:-30,rootY:2})],
    [1,P({torso:-8,uaF:-64,faF:-10,uaB:-64,faB:-10,thF:26,thB:-26,rootY:4})]]},
  swapPose:{dur:.52,keys:[[0,P({torso:18,uaF:88,faF:80,uaB:-36,thF:36,thB:-32,rootX:8})],
    [.5,P({torso:26,head:8,uaF:-84,faF:-40,uaB:72,faB:84,thF:48,shF:-56,thB:-36,rootY:6,rootX:26})],
    [1,P({torso:10,uaF:56,faF:64,uaB:-24,thF:30,thB:-28,rootX:30})]]},
  accumulate:{dur:.7,keys:[[0,P({torso:-8,uaF:-70,faF:-10,uaB:40,faB:50,thF:24,thB:-24,rootY:5})],
    [.33,P({torso:18,uaF:104,faF:92,uaB:-52,thF:36,shF:-26,thB:-32,rootY:4,wrist:36})],
    [.66,P({torso:-12,uaF:-88,faF:-34,uaB:58,faB:62,thF:20,thB:-20,rootY:6,wrist:-36})],
    [1,P({torso:8,uaF:64,faF:70,uaB:-28,thF:28,thB:-26,rootY:5})]]},
  ignite:{dur:.58,keys:[[0,P({torso:18,uaF:36,faF:96,uaB:36,faB:96,thF:26,thB:-26,rootY:8})],
    [.42,P({torso:12,head:6,uaF:66,faF:128,uaB:66,faB:128,thF:32,shF:-28,thB:-32,rootY:6})],
    [1,P({torso:-10,head:-10,uaF:-84,faF:-28,uaB:-84,faB:-28,thF:28,thB:-28,rootY:4})]]},
  slide:{dur:.52,keys:[[0,P({torso:22,uaF:60,faF:60,uaB:-30,thF:36,shF:-40,thB:-28,rootY:10})],
    [.45,P({torso:40,head:10,uaF:-44,faF:30,uaB:56,faB:66,thF:68,shF:-16,thB:-44,shB:36,rootY:27,rootX:24})],
    [1,P({torso:28,uaF:30,faF:56,uaB:-20,thF:44,shF:-44,thB:-30,rootY:14,rootX:34})]]},
  drunkLie:{dur:.8,keys:[[0,P({torso:20,uaF:84,faF:76,uaB:-36,thF:36,thB:-30,rootY:8})],
    [.5,P({torso:-52,head:-24,uaF:-76,faF:-36,uaB:-58,thF:54,shF:-64,thB:18,shB:-28,rootY:40})],
    [1,P({torso:-60,head:-28,uaF:-86,faF:-44,uaB:-66,thF:60,shF:-70,thB:24,shB:-34,rootY:44})]]},
  lightCharge:{loop:true,dur:.7,keys:[[0,P({torso:-8,uaF:-74,faF:-24,uaB:56,faB:76,thF:24,shF:-30,thB:-28,rootY:8})],
    [.5,P({torso:-12,uaF:-84,faF:-32,uaB:64,faB:84,thF:28,shF:-36,thB:-32,rootY:10})],
    [1,P({torso:-8,uaF:-74,faF:-24,uaB:56,faB:76,thF:24,shF:-30,thB:-28,rootY:8})]]},
  sustain:{loop:true,dur:.34,keys:[[0,P({torso:16,uaF:104,faF:92,uaB:-48,thF:34,shF:-26,thB:-30,rootY:6,rootX:12})],
    [.5,P({torso:-10,uaF:-72,faF:-30,uaB:52,faB:58,thF:22,thB:-20,rootY:7,rootX:16})],
    [1,P({torso:16,uaF:104,faF:92,uaB:-48,thF:34,shF:-26,thB:-30,rootY:6,rootX:12})]]},
  /* DNF 敵人反應姿勢庫：後仰/浮空翻滾/倒地彈跳/擊飛旋轉（rot=全身旋轉，剪影優先） */
  reactBack:{dur:.38,keys:[[0,P({torso:-34,head:-24,uaF:-78,faF:-24,uaB:-66,thF:-26,shF:10,thB:30,rootY:5,rootX:-14,rot:-13})],
    [.45,P({torso:-46,head:-32,uaF:-98,faF:-38,uaB:-84,thF:-36,thB:40,rootY:7,rootX:-22,rot:-20})],
    [1,P({torso:-10,uaF:-30,rootX:-6,rot:-4})]]},
  reactTumble:{dur:.72,keys:[[0,P({torso:-30,uaF:-90,uaB:-70,thF:52,shF:-70,thB:-34,shB:-40,rootY:-6,rot:-40})],
    [.35,P({torso:-54,uaF:-124,uaB:-98,thF:74,shF:-90,thB:-54,rootY:-14,rot:-152})],
    [.7,P({torso:-66,uaF:-106,uaB:-86,thF:62,shF:-78,thB:-46,rootY:-8,rot:-264})],
    [1,P({torso:-74,uaF:-98,uaB:-80,thF:64,shF:-78,thB:24,rootY:42,rot:-350})]]},
  reactSpin:{dur:.62,keys:[[0,P({torso:26,uaF:112,uaB:-82,thF:50,thB:-50,rootY:-4,rot:38})],
    [.4,P({torso:40,uaF:136,uaB:-108,thF:66,thB:-66,rootY:-12,rot:170})],
    [.75,P({torso:32,uaF:120,uaB:-94,thF:56,thB:-56,rootY:-4,rot:288})],
    [1,P({torso:14,uaF:76,uaB:-50,thF:36,thB:-36,rootY:10,rot:356})]]},
  reactBounce:{dur:.78,keys:[[0,P({torso:-80,head:-36,uaF:-102,faF:-50,uaB:-86,thF:68,shF:-82,thB:28,rootY:30,rot:-16})],
    [.28,P({torso:-90,head:-42,uaF:-114,uaB:-96,thF:76,shF:-90,thB:34,rootY:52,rot:-23})],
    [.52,P({torso:-70,head:-28,uaF:-88,uaB:-70,thF:56,shF:-66,thB:20,rootY:33,rot:-10})],
    [.76,P({torso:-86,head:-38,uaF:-106,uaB:-90,thF:72,shF:-86,thB:30,rootY:50,rot:-21})],
    [1,P({torso:-80,head:-36,uaF:-96,uaB:-78,thF:62,shF:-76,thB:26,rootY:46,rot:-18})]]},
};
/* ===== DNF 動作層：姿勢誇張化＋時間曲線模板（蓄—爆—停）＋命中標記 =====
   關鍵幀角度故意超出自然範圍（蓄勢後仰/揮擊伸展/收招定格），剪影優先，
   不升級仿人體骨架。每招動畫定義帶 markers：windup/hitStart/hitEnd/hold/hitstop，
   命中音效與停頓綁 hitStart（hitEnemy 命中幀），不綁輸入幀。 */
const SKEL_DNF_ATTACK=new Set(["light1","light2","light3","heavy","martial","special",
  "derivative","swap","airLight","airFall","launcher","execute","deflect","slide",
  "sustain","accumulate","detonate","charged","hit"]);
const SKEL_DNF_HITSTOP={light1:.03,light2:.03,light3:.03,airLight:.03,heavy:.06,
  airFall:.06,martial:.08,special:.08,launcher:.08,derivative:.12,execute:.12,swap:.03};
Object.keys(SKEL_ANIM).forEach(id=>{
  const a=SKEL_ANIM[id];
  if(id==="reactTumble"||id==="reactSpin")a.linear=true;
  if(!SKEL_DNF_ATTACK.has(id))return;
  a.keys.forEach((key,idx)=>{
    const f=idx===0?1.38:idx===1?1.30:idx===a.keys.length-1?1.16:1.24;
    const pose=key[1];
    for(const k in POSE0){if(k==="rot")continue;
      pose[k]=POSE0[k]+((pose[k]!=null?pose[k]:POSE0[k])-POSE0[k])*f;}
  });
  const hitStart=a.keys.length>1?a.keys[1][0]:0;
  const hitEnd=a.keys.length>2?a.keys[2][0]:1;
  a.curve={type:"蓄—爆—停",windup:hitStart,hitStart,hitEnd,
    hold:Math.max(0,hitEnd-hitStart),hitstop:SKEL_DNF_HITSTOP[id]||.05,
    exaggeration:[1.38,1.30,1.24,1.16]};
});
function skelSample(id,t){
  const a=SKEL_ANIM[id]||SKEL_ANIM.idle;
  let u=a.loop?((t/a.dur)%1+1)%1:clamp(t/a.dur,0,1);
  const keys=a.keys;
  for(let i=0;i<keys.length-1;i++){
    const [t0,p0]=keys[i],[t1,p1]=keys[i+1];
    if(u>=t0&&u<=t1){
      let f=t1>t0?(u-t0)/(t1-t0):0;
      if(a.linear){/* 翻滾/旋轉：等速旋轉讀得出轉速 */}
      else if(a.curve&&t1<=a.curve.hitStart+.001)f=Math.pow(f,2.6); /* 蓄：久留蓄勢姿勢，末端爆發 */
      else if(a.curve&&t0>=a.curve.hitStart-.001&&t1<=a.curve.hitEnd+.001)
        f=1-Math.pow(1-f,3); /* 爆—停：瞬達伸展姿勢後定格 */
      else f=f*f*(3-2*f); /* 收招 smoothstep */
      const out={};
      for(const k in POSE0)out[k]=p0[k]+(p1[k]-p0[k])*f;
      return out;
    }
  }
  return Object.assign({},keys[keys.length-1][1]);
}
function skelMakeState(){
  return{pose:Object.assign({},POSE0),anim:"idle",lastT:0,landT:0,wasAir:false,
    springs:{skirt:{x:0,v:0},sleeve:{x:0,v:0},hair:{x:0,v:0}},
    trail:[],smear:[],frames:0,fpsT:0,animId:"idle",skinId:"",wid:"",artId:""};
}
const skelState=skelMakeState();
function skelPickAnim(p){
  if(p.dead)return["down",0];
  if(p.stagger>0||p.hurtT>.18)return["hit",.34-p.hurtT];
  if(p.deflectT>0)return["deflect",.32-p.deflectT];
  if(window.KG&&window.KG.poseAnim&&G.time<window.KG.poseUntil)
    return[window.KG.poseAnim,G.time-window.KG.poseStart];
  if(G.heavyCharge)return["charged",G.heavyCharge.t];
  if(p.blocking)return["block",G.time];
  const cs=typeof comboEnsure==="function"?comboEnsure():null;
  const act=cs&&cs.act;
  if(act&&G.time-act.start<act.dur+.12){
    const t=G.time-act.start;
    if(act.kind==="light")return[(p.z>12?"airLight":"light"+((act.step||0)%3+1)),t];
    if(act.kind==="heavy")return[p.z>12?"airFall":"heavy",t];
    if(act.kind==="martial"||act.kind==="skill"||act.kind==="gem"||act.kind==="qishu")return["martial",t];
    if(act.kind==="derive"){
      const ex=G.enemies.some(e=>e.hp>0&&e.exhausted>0&&dist(p,e)<190);
      return[ex?"execute":"derivative",t];}
    if(act.kind==="swap")return["swap",t];
    if(act.kind==="dodge")return["dodge",t];
    if(act.kind==="command"){
      if(act.cmd==="launch"||act.cmd==="anti"||act.cmd==="airLaunch")return["launcher",t];
      if(act.cmd==="back")return["special",t];
      if(act.cmd==="slam")return["airFall",t];
      if(act.cmd==="dash"||act.cmd==="airDash")return["martial",t];
      if(act.cmd==="groundSlam")return["heavy",t];
      if(act.cmd==="low")return["derivative",t];
    }
  }
  if(p.fallAtk&&p.z>12)return["airFall",.2];
  if(p.swingT>0)return[(p.z>12?"airLight":"light"+((p.swingStep||0)%3+1)),.34-p.swingT];
  if(p.z>14)return[p.vz>140?"jump":p.vz<-300?"fall":"air",G.time];
  if(skelState.landT>0)return["land",.28-skelState.landT];
  if(Math.abs(p.vx)>36||Math.abs(p.vy)>26)return["run",G.time];
  return["idle",G.time];
}
function skelPickEnemyAnim(e,st){
  if(e.exhausted>0)return["down",.5];
  if(e._react&&G.time<e._react.until)return[e._react.anim,G.time-e._react.start];
  if(e.downT>0)return["reactBounce",clamp(.95-e.downT,0,.78)];
  if((e.z||0)>14&&Math.abs(e.vx||0)>300)return["reactSpin",G.time%.62];
  if((e.z||0)>14&&(e.juggleCount||0)>=2)return["reactTumble",G.time%.72];
  if(e.stun>0||e.root>0||(e.flash>0&&e.swingT<=0))return["reactBack",.18];
  if(e.windup>0)return["charged",G.time];
  if(e.swingT>0)return["light"+(((e.swingStep||0)%3)+1),.34-e.swingT];
  if((e.z||0)>14)return[e.vz>140?"jump":e.vz<-300?"fall":"air",G.time];
  if(st.landT>0)return["land",.28-st.landT];
  if(Math.abs(e.vx||0)>26||Math.abs(e.vy||0)>20||e.state==="chase")return["run",G.time+(e.x%7)*.13];
  return["idle",G.time+(e.x%5)*.31];
}
const SKEL_ATTACK_ANIMS=new Set(["light1","light2","light3","heavy","martial","special",
  "derivative","swap","airLight","airFall","launcher","execute","deflect","slide","sustain","accumulate","detonate"]);
function skelApplyGrammar(pose,def,animId,artId){
  const fam=skelFam(def),atk=SKEL_ATTACK_ANIMS.has(animId);
  pose.torso+=(fam.lean||0)*(atk?1:.45);
  if(fam.stance){pose.thF+=fam.stance;pose.thB-=fam.stance;}
  if(fam.arm)pose.uaF+=fam.arm*(atk?1:.4);
  if(fam.two&&(atk||animId==="charged"||animId==="block"||animId==="idle"||animId==="run")){
    /* 雙手握持：遠側手跟隨主手沿兵器軸 */
    pose.uaB=pose.uaF-26;pose.faB=pose.faF-16;
  }
  if(fam.spin&&atk)pose.wrist+=Math.sin(G.time*17)*38;
  if(fam.soft&&atk)pose.wrist+=Math.sin(G.time*13)*24;
  const ap=artId&&SKEL_ART_POSE[artId];
  if(ap&&(atk||animId==="idle"||animId==="charged")){
    for(const k in ap)pose[k]=(pose[k]||0)+ap[k]*(animId==="idle"?.45:1);
    if(artId==="xuanshenQuan"&&animId==="idle")
      pose.torso+=Math.sin(G.time*2.2)*7; /* 醉臥搖晃 */
  }
  return pose;
}
function skelFK(pose,bulk){
  const hip={x:pose.rootX,y:-62+pose.rootY};
  const ta=pose.torso*D2R;
  const shoulder={x:hip.x+Math.sin(ta)*36,y:hip.y-Math.cos(ta)*36};
  const ha=(pose.torso+pose.head)*D2R;
  const head={x:shoulder.x+Math.sin(ha)*15,y:shoulder.y-Math.cos(ha)*15};
  const limb=(from,ua,fa,l1,l2)=>{
    const a1=ua*D2R,a2=fa*D2R;
    const mid={x:from.x+Math.sin(a1)*l1,y:from.y+Math.cos(a1)*l1};
    const end={x:mid.x+Math.sin(a2)*l2,y:mid.y+Math.cos(a2)*l2};
    return{mid,end};
  };
  const armF=limb(shoulder,pose.uaF,pose.faF,25,23);
  const armB=limb({x:shoulder.x-4*bulk,y:shoulder.y+2},pose.uaB,pose.faB,25,23);
  const legF=limb({x:hip.x+3,y:hip.y+2},pose.thF,pose.shF,31,31);
  const legB=limb({x:hip.x-3,y:hip.y+2},pose.thB,pose.shB,31,31);
  return{hip,shoulder,head,armF,armB,legF,legB};
}
function skelLimb(a,b,w,color){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  ctx.strokeStyle="rgba(32,36,31,.5)";ctx.lineWidth=1.3;
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
}
/* 通用骨架演員：玩家/敵人/殘影共用（皮膚、武器掛件、體型參數化） */
function drawSkeletalActor(o){
  const st=o.state,skin=o.skin,def=o.def,fam=skelFam(def);
  const now=G.time,dt=clamp(now-st.lastT,0,.05)||.016;
  st.lastT=now;
  if(o.z<=14&&st.wasAir)st.landT=.28;
  st.wasAir=o.z>14;
  if(st.landT>0)st.landT-=dt;
  const target=skelApplyGrammar(skelSample(o.animId,o.animT*(fam.speed||1)),
    def,o.animId,o.artId);
  const blend=1-Math.exp(-dt/.045); /* 80–120ms 混合，取消截斷自然過渡 */
  for(const k in POSE0)st.pose[k]+=(target[k]-st.pose[k])*blend;
  const pose=st.pose,bulk=skin.bulk||1;
  /* DNF 骨架拖影（smear）：揮擊角速度大時取樣前幀姿勢，部件沿軌跡拉伸 */
  const dUa=st._prevUa!=null?pose.uaF-st._prevUa:0;
  st._prevUa=pose.uaF;st._smearAmt=Math.abs(dUa);
  const smearing=!!o.swinging&&VFX_Q>0&&SKEL_DNF_ATTACK.has(o.animId);
  if(smearing){st.smear.push({pose:Object.assign({},pose),t:now});
    if(st.smear.length>4)st.smear.shift();}
  else if(st.smear.length&&now-st.smear[st.smear.length-1].t>.18)st.smear=[];
  const spring=(s,tgt,stiff,damp)=>{
    s.v+=((tgt-s.x)*stiff-s.v*damp)*dt;s.x+=s.v*dt;return s.x;};
  const sway=clamp(-(o.vx||0)*.045,-26,26)+pose.torso*.35;
  const skirtA=spring(st.springs.skirt,sway,42,7);
  const sleeveA=spring(st.springs.sleeve,sway*.8+(pose.uaF-pose.faF)*.22,54,8);
  const hairA=spring(st.springs.hair,sway*1.15,36,6);
  const x=o.x,gy=o.gy,sc=o.sc;
  ctx.fillStyle="rgba(32,36,31,.28)";
  ctx.beginPath();ctx.ellipse(x,gy+4,34*sc*bulk*(1-clamp(o.z/420,0,.45)),10*sc,0,0,6.29);ctx.fill();
  ctx.save();
  if(o.alpha!=null)ctx.globalAlpha*=o.alpha;
  ctx.translate(x,gy-o.z*.92);
  ctx.scale(o.sign*sc*1.12*(o.scaleMul||1),sc*1.12*(o.scaleMul||1));
  if(pose.rot){ctx.translate(0,-58);ctx.rotate(pose.rot*D2R);ctx.translate(0,58);}
  const J=skelFK(pose,bulk),ink="#20241f",skirtLen=skin.skirtLen||42;
  if(smearing&&st.smear.length>1&&Math.abs(dUa)>2.5){
    const ghosts=VFX_Q>=2?st.smear.slice(0,-1):st.smear.slice(-2,-1);
    ctx.save();ctx.lineCap="round";
    ghosts.forEach((snap,gi)=>{
      const GJ=skelFK(snap.pose,bulk);
      const ga=(snap.pose.faF-90+snap.pose.wrist)*D2R;
      const tip={x:GJ.armF.end.x+Math.cos(ga)*fam.len*1.22,
                 y:GJ.armF.end.y+Math.sin(ga)*fam.len*1.22};
      const alpha=.10+gi*.06;
      ctx.strokeStyle=hexA(o.trailColor||skin.torso.trim,alpha+.10);
      ctx.lineWidth=15-gi*3;
      ctx.beginPath();ctx.moveTo(GJ.shoulder.x,GJ.shoulder.y);
      ctx.lineTo(GJ.armF.end.x,GJ.armF.end.y);ctx.lineTo(tip.x,tip.y);ctx.stroke();
      ctx.strokeStyle=hexA(skin.sleeve.main,alpha);
      ctx.lineWidth=19-gi*4;
      ctx.beginPath();ctx.moveTo(GJ.shoulder.x,GJ.shoulder.y);
      ctx.lineTo(GJ.armF.mid.x,GJ.armF.mid.y);ctx.stroke();
    });
    ctx.restore();
  }
  if(skin.capeOn){
    ctx.fillStyle=skin.cape.main;ctx.strokeStyle=ink;ctx.lineWidth=1.8;
    ctx.beginPath();
    ctx.moveTo(J.shoulder.x-6,J.shoulder.y+2);
    ctx.quadraticCurveTo(J.hip.x-26-skirtA*.7,J.hip.y+18,J.hip.x-18-skirtA,J.hip.y+skirtLen+2);
    ctx.quadraticCurveTo(J.hip.x-4,J.hip.y+skirtLen-8,J.hip.x-2,J.hip.y+4);
    ctx.closePath();ctx.fill();ctx.stroke();
  }
  /* 遠側腿/臂（暗色後層）＋副手武器（雙持） */
  skelLimb({x:J.hip.x-3,y:J.hip.y+2},J.legB.mid,11*bulk,skin.pants.mainFar);
  skelLimb(J.legB.mid,J.legB.end,9*bulk,skin.pants.mainFar);
  ctx.fillStyle=skin.boots.main;
  ctx.beginPath();ctx.ellipse(J.legB.end.x+5,J.legB.end.y-2,9,4.4,0,0,6.29);ctx.fill();
  skelLimb({x:J.shoulder.x-4*bulk,y:J.shoulder.y+2},J.armB.mid,10*bulk,skin.sleeve.mainFar);
  skelLimb(J.armB.mid,J.armB.end,8*bulk,skin.sleeve.mainFar);
  ctx.fillStyle=skin.hand.skin;ctx.beginPath();ctx.arc(J.armB.end.x,J.armB.end.y,4.6,0,6.29);ctx.fill();
  if(fam.dual){
    const wAngB=(pose.faB-90+pose.wrist)*D2R;
    ctx.save();ctx.translate(J.armB.end.x,J.armB.end.y);ctx.rotate(wAngB);
    ctx.globalAlpha*=.92;drawWeaponShape(def,fam.len*.92);ctx.restore();
  }
  /* 近側腿 */
  skelLimb({x:J.hip.x+3,y:J.hip.y+2},J.legF.mid,12*bulk,skin.pants.main);
  skelLimb(J.legF.mid,J.legF.end,9.5*bulk,skin.pants.main);
  ctx.fillStyle=skin.boots.main;ctx.strokeStyle=ink;ctx.lineWidth=1.4;
  ctx.beginPath();ctx.ellipse(J.legF.end.x+6,J.legF.end.y-2,10,4.8,0,0,6.29);ctx.fill();ctx.stroke();
  /* 衣擺（彈簧擺動） */
  ctx.fillStyle=skin.skirt.main;ctx.strokeStyle=ink;ctx.lineWidth=1.9;
  ctx.beginPath();
  ctx.moveTo(J.hip.x-13*bulk,J.hip.y-4);
  ctx.quadraticCurveTo(J.hip.x-20-skirtA,J.hip.y+skirtLen*.62,J.hip.x-12-skirtA*1.15,J.hip.y+skirtLen);
  ctx.lineTo(J.hip.x+2-skirtA*.5,J.hip.y+skirtLen-8);
  ctx.lineTo(J.hip.x+15-skirtA*.35,J.hip.y+skirtLen-2);
  ctx.quadraticCurveTo(J.hip.x+17*bulk,J.hip.y+16,J.hip.x+13*bulk,J.hip.y-4);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle=skin.skirt.trim;ctx.lineWidth=2.6;
  ctx.beginPath();ctx.moveTo(J.hip.x-12-skirtA*1.15,J.hip.y+skirtLen);
  ctx.lineTo(J.hip.x+2-skirtA*.5,J.hip.y+skirtLen-8);
  ctx.lineTo(J.hip.x+15-skirtA*.35,J.hip.y+skirtLen-2);ctx.stroke();
  if(skin.patch){ctx.fillStyle="rgba(138,122,74,.75)";
    ctx.fillRect(J.hip.x-9,J.hip.y+14,9,8);ctx.fillRect(J.hip.x+3,J.hip.y+24,7,7);}
  /* 上身衣 */
  const ta=pose.torso*D2R;
  ctx.save();ctx.translate(J.hip.x,J.hip.y);ctx.rotate(ta);
  ctx.fillStyle=skin.torso.main;ctx.strokeStyle=ink;ctx.lineWidth=2;
  ctx.beginPath();
  ctx.moveTo(-13*bulk,4);ctx.lineTo(-11*bulk,-30);
  ctx.quadraticCurveTo(0,-39,12*bulk,-31);
  ctx.lineTo(14*bulk,4);ctx.quadraticCurveTo(0,9,-13*bulk,4);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=skin.torso.inner;
  ctx.beginPath();ctx.moveTo(-4,-36);ctx.lineTo(7,-34);ctx.lineTo(1,-16);ctx.closePath();ctx.fill();
  ctx.strokeStyle=skin.torso.trim;ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-6,-37);ctx.lineTo(2,-15);ctx.lineTo(10,-36);ctx.stroke();
  if(skin.patch){ctx.fillStyle="rgba(90,86,62,.8)";ctx.fillRect(-10,-22,8,7);}
  if(skin.beads){ctx.fillStyle="#4a3a26";
    for(let i=0;i<6;i++){ctx.beginPath();
      ctx.arc(-5+i*2.2,-32+Math.sin(i/5*Math.PI)*9,1.9,0,6.29);ctx.fill();}}
  ctx.fillStyle=skin.belt.main;ctx.fillRect(-14*bulk,-3,28*bulk,7);
  ctx.fillStyle=skin.belt.buckle;ctx.fillRect(-3,-2,7,5);
  if(skin.gourd){ctx.fillStyle="#8a6a3a";ctx.strokeStyle=ink;ctx.lineWidth=1.2;
    ctx.beginPath();ctx.arc(-15*bulk,8,5,0,6.29);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(-15*bulk,2,3.2,0,6.29);ctx.fill();ctx.stroke();}
  if(skin.pouch){ctx.fillStyle="#26243e";ctx.strokeStyle=ink;ctx.lineWidth=1.2;
    ctx.fillRect(9*bulk,2,9,11);ctx.strokeRect(9*bulk,2,9,11);}
  ctx.restore();
  /* 頭＋髮型/頭飾（門派與兵種區分） */
  ctx.fillStyle=skin.head.skin;ctx.strokeStyle=ink;ctx.lineWidth=1.8;
  ctx.beginPath();ctx.arc(J.head.x,J.head.y,11,0,6.29);ctx.fill();ctx.stroke();
  ctx.fillStyle=skin.head.hair;
  if(skin.hair==="shaved"){
    ctx.beginPath();ctx.arc(J.head.x-1,J.head.y-4,10.2,Math.PI*.95,Math.PI*1.95);ctx.fill();
  }else if(skin.hair==="hood"){
    ctx.beginPath();ctx.arc(J.head.x-2,J.head.y-2,13,Math.PI*.72,Math.PI*2.12);
    ctx.quadraticCurveTo(J.head.x-14,J.head.y+14,J.head.x-7,J.head.y+16);
    ctx.quadraticCurveTo(J.head.x-9,J.head.y+2,J.head.x-6,J.head.y-8);ctx.closePath();ctx.fill();
    ctx.fillStyle=skin.torso.main;
    ctx.fillRect(J.head.x+1,J.head.y+3,10,6); /* 面罩 */
  }else if(skin.hair==="hat"){
    ctx.beginPath();ctx.arc(J.head.x-1.5,J.head.y-3.5,10.6,Math.PI*.82,Math.PI*2.02);ctx.fill();
    ctx.fillStyle="#8a6f42";ctx.strokeStyle=ink;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.ellipse(J.head.x,J.head.y-9,19,5,-.08,0,6.29);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(J.head.x,J.head.y-10,9,Math.PI,0);ctx.fill();ctx.stroke();
  }else if(skin.hair==="crown"){
    ctx.beginPath();ctx.arc(J.head.x-1.5,J.head.y-3.5,10.6,Math.PI*.82,Math.PI*2.02);ctx.fill();
    ctx.fillStyle="#a87c2f";ctx.strokeStyle=ink;ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(J.head.x-9,J.head.y-12);ctx.lineTo(J.head.x-6,J.head.y-21);
    ctx.lineTo(J.head.x-1,J.head.y-14);ctx.lineTo(J.head.x+3,J.head.y-22);
    ctx.lineTo(J.head.x+7,J.head.y-13);ctx.closePath();ctx.fill();ctx.stroke();
  }else{
    ctx.beginPath();ctx.arc(J.head.x-1.5,J.head.y-3.5,10.6,Math.PI*.82,Math.PI*2.02);ctx.fill();
    if(skin.hair==="bun"){
      ctx.beginPath();ctx.arc(J.head.x-4,J.head.y-13,5.6,0,6.29);ctx.fill();
      ctx.strokeStyle=skin.headwear.pin;ctx.lineWidth=2.6;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(J.head.x-10,J.head.y-15);ctx.lineTo(J.head.x+3,J.head.y-11);ctx.stroke();
    }else if(skin.hair==="band"){
      ctx.strokeStyle=skin.headwear.ribbon;ctx.lineWidth=4.4;ctx.lineCap="round";
      ctx.beginPath();ctx.arc(J.head.x-1,J.head.y-5,10.4,Math.PI*1.02,Math.PI*1.92);ctx.stroke();
    }else if(skin.hair==="messy"){
      ctx.beginPath();
      for(let i=0;i<5;i++){const a=Math.PI*(.95+i*.24);
        ctx.moveTo(J.head.x+Math.cos(a)*9,J.head.y-3+Math.sin(a)*9);
        ctx.lineTo(J.head.x+Math.cos(a)*15,J.head.y-6+Math.sin(a)*13);}
      ctx.strokeStyle=skin.head.hair;ctx.lineWidth=3.4;ctx.lineCap="round";ctx.stroke();
    }
  }
  /* 髮束（彈簧） */
  if(skin.hair!=="shaved"&&skin.hair!=="hood"){
    ctx.strokeStyle=skin.head.hair;ctx.lineWidth=4.6;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(J.head.x-8,J.head.y-6);
    ctx.quadraticCurveTo(J.head.x-15-hairA*.6,J.head.y+10,J.head.x-12-hairA,J.head.y+26);ctx.stroke();
    ctx.strokeStyle=skin.headwear.ribbon;ctx.lineWidth=2.4;
    ctx.beginPath();ctx.moveTo(J.head.x-7,J.head.y-12);
    ctx.quadraticCurveTo(J.head.x-16-hairA*.7,J.head.y+2,J.head.x-15-hairA,J.head.y+16);ctx.stroke();
  }
  ctx.fillStyle=ink;ctx.beginPath();ctx.arc(J.head.x+6.4,J.head.y-.6,1.5,0,6.29);ctx.fill();
  /* 近側臂＋袖 */
  skelLimb(J.shoulder,J.armF.mid,(skin.sleeveW||11.5)*bulk,skin.sleeve.main);
  const cuff={x:J.armF.mid.x+(J.armF.end.x-J.armF.mid.x)*.55,
              y:J.armF.mid.y+(J.armF.end.y-J.armF.mid.y)*.55};
  ctx.fillStyle=skin.sleeve.main;ctx.strokeStyle=ink;ctx.lineWidth=1.8;
  ctx.beginPath();
  ctx.moveTo(cuff.x-8,cuff.y-6);
  ctx.quadraticCurveTo(cuff.x-13-sleeveA*.5,cuff.y+12,cuff.x-5-sleeveA,cuff.y+20);
  ctx.lineTo(cuff.x+9-sleeveA*.4,cuff.y+15);
  ctx.quadraticCurveTo(cuff.x+11,cuff.y+2,cuff.x+7,cuff.y-7);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle=skin.sleeve.trim;ctx.lineWidth=2.6;
  ctx.beginPath();ctx.moveTo(cuff.x-5-sleeveA,cuff.y+20);
  ctx.lineTo(cuff.x+9-sleeveA*.4,cuff.y+15);ctx.stroke();
  skelLimb(J.armF.mid,J.armF.end,8.5*bulk,skin.sleeve.main);
  ctx.fillStyle=skin.hand.skin;ctx.strokeStyle=ink;ctx.lineWidth=1.3;
  ctx.beginPath();ctx.arc(J.armF.end.x,J.armF.end.y,5,0,6.29);ctx.fill();ctx.stroke();
  /* 主手武器掛件（握點=手骨，長度依武器文法） */
  const wAng=(pose.faF-90+pose.wrist)*D2R;
  if(o.windupGlow){
    ctx.save();ctx.translate(J.armF.end.x,J.armF.end.y);ctx.rotate(wAng);
    ctx.strokeStyle=o.windupGlow;ctx.globalAlpha*=.55+.3*Math.sin(now*18);
    ctx.lineWidth=9;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(fam.len,0);ctx.stroke();ctx.restore();
  }
  if(smearing&&Math.abs(dUa)>6){ /* 揮擊幀武器沿軌跡拉伸（拖影幀變形） */
    ctx.save();ctx.translate(J.armF.end.x,J.armF.end.y);
    ctx.rotate(wAng-clamp(dUa,-26,26)*D2R*.55);
    ctx.globalAlpha*=.30;ctx.scale(1.24,1.85);
    drawWeaponShape(def,fam.len);ctx.restore();
  }
  ctx.save();ctx.translate(J.armF.end.x,J.armF.end.y);ctx.rotate(wAng);
  drawWeaponShape(def,fam.len);
  ctx.restore();
  ctx.restore();
  /* 武器拖尾（玩家） */
  if(o.trail){
    const tipLocal={x:J.armF.end.x+Math.cos(wAng)*fam.len,
                    y:J.armF.end.y+Math.sin(wAng)*fam.len};
    const mul=sc*1.12*(o.scaleMul||1);
    st.trail.push({x:x+o.sign*tipLocal.x*mul,y:gy-o.z*.92+tipLocal.y*mul,t:now});
    st.trail=st.trail.filter(q=>now-q.t<.16);
    if(o.swinging&&st.trail.length>2){
      ctx.save();ctx.lineCap="round";
      for(let i=1;i<st.trail.length;i++){
        const a=st.trail[i-1],b=st.trail[i];
        ctx.strokeStyle=hexA(o.trailColor||"#bfe3d8",(i/st.trail.length)*.55);
        ctx.lineWidth=2+i*.8;
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
      ctx.restore();
    }
  }
  return J;
}
function drawSkeletalPlayer(vw,vh){
  const p=G.player,def=curWeapon().def,art=typeof maCurArt==="function"?maCurArt():null;
  const skin=SKEL_SKINS[G.sect.id]||SKEL_SKINS.sword;
  const x=projX(p.x,vw),gy=projY(p.y,vh),sc=projScale(p.y);
  const now=G.time;
  skelState.frames++;skelState.fpsT+=.016;
  if(skelState.fpsT>=.5){window.SKEL.fps=Math.round(skelState.frames/skelState.fpsT);
    skelState.frames=0;skelState.fpsT=0;}
  const [animId,animT]=skelPickAnim(p);
  skelState.animId=animId;skelState.skinId=G.sect.id;
  skelState.wid=def.id;skelState.artId=art?art.id:"";
  /* 氣焰（流派滿溢/血氣/醉步） */
  const auraCol=G.flowFull>0?PATHS[G.flowPath].color:G.buffs.rage>0?"#c94a38":
    G.buffs.stance>0?"#a8d8c8":null;
  if(auraCol&&VFX_Q>=1){
    ctx.save();
    for(let i=0;i<3;i++){const fh=(64+Math.sin(now*11+i*2.1)*13)*sc;
      ctx.fillStyle=hexA(auraCol,.20-i*.05);
      ctx.beginPath();ctx.moveTo(x-(34-i*8)*sc,gy-p.z*.92);
      ctx.quadraticCurveTo(x,gy-p.z*.92-fh*1.7,x+(34-i*8)*sc,gy-p.z*.92);
      ctx.closePath();ctx.fill();}
    ctx.strokeStyle=hexA(auraCol,.8);ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,gy+4,(50+Math.sin(now*7)*5)*sc,13*sc,0,0,6.29);ctx.stroke();
    ctx.restore();
  }
  let alpha=1;
  if(p.invuln>0&&Math.floor(now*18)%2===0)alpha*=.6;
  if(G.buffs.stealth>0)alpha*=.55;
  drawSkeletalActor({state:skelState,skin,def,artId:art?art.id:null,
    x,gy,sc,sign:p.faceSign,z:p.z,vx:p.vx,animId,animT,alpha,
    trail:true,swinging:p.swingT>0||SKEL_DNF_ATTACK.has(animId),trailColor:PATHS[def.path].color});
  ctx.globalAlpha=1;
  const bodyY=gy-p.z*.92-66*sc,buff=G.maBuff||{};
  if(buff.shieldT>0){
    ctx.strokeStyle="rgba(191,227,216,.9)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,bodyY,50*sc,70*sc,0,0,6.29);ctx.stroke();
    ctx.strokeStyle="rgba(191,227,216,.4)";ctx.lineWidth=6;
    ctx.beginPath();ctx.ellipse(x,bodyY,58*sc,78*sc,0,now*2,now*2+4.6);ctx.stroke();
    ctx.fillStyle="#bfe3d8";ctx.font=(15*sc)+"px 'Ma Shan Zheng'";ctx.textAlign="center";
    ctx.fillText("盾",x,bodyY-60*sc);
  }
  if(buff.stanceT>0){
    ctx.strokeStyle="rgba(127,216,184,.9)";ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(x,bodyY,56*sc,p.faceSign>0?-1.25:Math.PI-1.25,
      p.faceSign>0?1.25:Math.PI+1.25);ctx.stroke();
    ctx.fillStyle="#7fd8b8";ctx.font="900 14px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.fillText("立架",x,bodyY-66*sc);
  }
  if(buff.fengruiT>0&&VFX_Q>=1){
    ctx.strokeStyle="rgba(191,227,216,.75)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,gy+4,(58+Math.sin(now*9)*6)*sc,15*sc,0,0,6.29);ctx.stroke();
  }
  if(buff.tier>=3&&VFX_Q>=1){
    ctx.strokeStyle="rgba(127,216,184,.7)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,gy+4,(54+Math.sin(now*8)*5)*sc,14*sc,0,0,6.29);ctx.stroke();
  }
  if(p.blocking||G.buffs.block>0){
    ctx.strokeStyle=p.deflectT>0?"#7fd8b8":"#ecd28a";ctx.lineWidth=p.deflectT>0?4.5:3;
    ctx.beginPath();ctx.arc(x,bodyY,52*sc,p.faceSign>0?-1.15:Math.PI-1.15,p.faceSign>0?1.15:Math.PI+1.15);ctx.stroke();
  }
  if(G.buffs.jinzhong>0){
    ctx.strokeStyle="rgba(236,210,138,.9)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,bodyY,48*sc,68*sc,0,0,6.29);ctx.stroke();
    ctx.strokeStyle="rgba(236,210,138,.45)";ctx.lineWidth=6;
    ctx.beginPath();ctx.ellipse(x,bodyY,56*sc,76*sc,0,now*2.4,now*2.4+4.8);ctx.stroke();
    ctx.fillStyle="rgba(236,210,138,.9)";ctx.font=`${15*sc}px 'Ma Shan Zheng'`;ctx.textAlign="center";
    ctx.fillText("鐘",x,bodyY-58*sc);}
  const chargeT=G.heavyCharge?G.heavyCharge.t/.9:G.charge?G.charge.t/1.15:0;
  if(chargeT>0){
    const col=PATHS[def.path].color,full=chargeT>=.98;
    ctx.strokeStyle=hexA(full?"#ffd76a":col,.85);ctx.lineWidth=full?5:3.4;
    ctx.beginPath();ctx.ellipse(x,gy+4,(96-chargeT*38)*sc,(24-chargeT*9)*sc,0,0,6.29);ctx.stroke();
    ctx.strokeStyle=full?"#ffd76a":col;ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(x,bodyY,58*sc,-Math.PI/2,-Math.PI/2+clamp(chargeT,0,1)*6.29);ctx.stroke();
  }
  if(G.deriveWindow>0||G.perceptWindow>0){
    const winCol=G.perceptWindow>0?"#7fd8b8":"#ffd76a";
    const winT=G.perceptWindow>0?G.perceptWindow/1.6:G.deriveWindow/1.35;
    ctx.save();ctx.strokeStyle=hexA(winCol,.85);ctx.lineWidth=3.4;ctx.setLineDash([9,7]);
    ctx.lineDashOffset=-now*42;
    ctx.beginPath();ctx.ellipse(x,gy+4,(44+clamp(winT,0,1)*26)*sc,13*sc,0,0,6.29);ctx.stroke();
    ctx.restore();
    ctx.fillStyle=winCol;ctx.font="900 15px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineWidth=3;
    const t=G.perceptWindow>0?"F "+movesOf(def).counter:"F "+deriveName(def);
    ctx.strokeText(t,x,gy-p.z*.92-140*sc+Math.sin(now*8)*2);
    ctx.fillText(t,x,gy-p.z*.92-140*sc+Math.sin(now*8)*2);
  }
  if(G.buffs.spin>0){const vc=weaponVfx(def);
    ctx.strokeStyle=hexA(vc.c,.72);ctx.lineWidth=5;ctx.lineCap="round";
    ctx.beginPath();ctx.ellipse(x,bodyY,104*sc,44*sc,0,now*13,now*13+4.2);ctx.stroke();}
  if(G.buffs.stance>0){
    ctx.strokeStyle="rgba(168,216,200,.55)";ctx.lineWidth=2.6;ctx.setLineDash([6,7]);
    ctx.lineDashOffset=now*30;
    ctx.beginPath();ctx.ellipse(x,gy+4,54*sc,14*sc,0,0,6.29);ctx.stroke();ctx.setLineDash([]);}
}
function drawSkeletalEnemy(e,vw,vh){
  const x=projX(e.x,vw),gy=projY(e.y,vh),sc=projScale(e.y);
  if(x<-170||x>vw+170)return;
  if(e.elite&&!e.boss){
    ctx.strokeStyle=e.affix==="毒霧"?"rgba(111,174,142,.85)":"rgba(232,207,150,.9)";
    ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(x,gy+4,44*sc,11*sc,0,0,6.29);ctx.stroke();
  }
  if(e.exhausted>0){
    ctx.fillStyle="rgba(255,215,106,.22)";ctx.beginPath();
    ctx.ellipse(x,gy-30*sc,54*sc,40*sc,0,0,6.29);ctx.fill();
  }
  if(!e._skel)e._skel=skelMakeState();
  const st=e._skel;
  const [animId,animT]=skelPickEnemyAnim(e,st);
  st.animId=animId;st.skinId=e.boss?"boss":e.type;st.wid=e.weapon;
  drawSkeletalActor({state:st,
    skin:SKEL_ENEMY_SKINS[e.boss?"boss":e.type]||SKEL_ENEMY_SKINS.bandit,
    def:WBY[e.weapon]||WBY.dao,artId:null,x,gy,sc,
    sign:e.faceSign||1,z:e.z||0,vx:e.vx||0,animId,animT,
    scaleMul:e.boss?1.3:e.elite?1.13:1,swinging:e.swingT>0,
    trail:!!e.swingT,trailColor:"#c94a38",
    windupGlow:e.windup>0?(e.windColor==="gold"?"#ffc740":"#ff4a34"):null});
  if(e.flash>0){
    ctx.save();ctx.globalAlpha=clamp(e.flash*3,0,.5);ctx.fillStyle="#fff";
    ctx.beginPath();ctx.ellipse(x,gy-(e.z||0)*.92-62*sc,30*sc,62*sc,0,0,6.29);
    ctx.fill();ctx.restore();
  }
  drawStatusFx(e,x,gy,sc);
  const H=142*sc*(e.boss?1.34:e.elite?1.13:1),topY=gy-(e.z||0)*.92-H-20;
  const w=e.boss?96:52,bx=x-w/2;
  ctx.fillStyle="#f5ead0";ctx.font="700 11.5px 'Noto Serif TC'";ctx.textAlign="center";
  const label=(e.elite&&!e.boss?e.affix+" · ":"")+e.name;
  ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineWidth=3;ctx.strokeText(label,x,topY-6);
  ctx.fillText(label,x,topY-6);
  ctx.fillStyle="rgba(0,0,0,.58)";ctx.fillRect(bx,topY,w,6);
  ctx.fillStyle=e.boss?"#b3392b":e.elite?"#e0b95c":"#c94a38";
  ctx.fillRect(bx,topY,w*clamp(e.hp/e.maxHp,0,1),6);
  ctx.fillStyle="rgba(0,0,0,.58)";ctx.fillRect(bx,topY+7,w,4);
  ctx.fillStyle=e.exhausted>0?"#ff7a5c":"#ecd28a";
  ctx.fillRect(bx,topY+7,w*clamp(e.posture/e.maxPosture,0,1),4);
  if(e.exhausted>0){
    ctx.strokeStyle="rgba(20,24,20,.9)";ctx.lineWidth=1.6;
    for(let i=0;i<5;i++){const cx=bx+w*(i+.5)/5;
      ctx.beginPath();ctx.moveTo(cx-4,topY+6);ctx.lineTo(cx+2,topY+9);ctx.lineTo(cx-2,topY+12);ctx.stroke();}}
  const status=e.exhausted>0?"氣竭 · F 處決":e.stun>0?"暈":e.root>0?"纏":e.poison>0?"毒":e.mark>0?"印":"";
  if(status){ctx.fillStyle=e.exhausted>0?"#ffd76a":"#a8d8c8";ctx.font="900 14px 'Noto Serif TC'";
    ctx.strokeText(status,x,topY-22);ctx.fillText(status,x,topY-22);}
  if(e.windup>0&&(e.windColor==="red"||e.windColor==="gold")){
    ctx.fillStyle=e.windColor==="gold"?"#ffd76a":"#ff6a52";
    ctx.font="900 25px 'Noto Serif TC'";
    ctx.strokeStyle="rgba(0,0,0,.7)";ctx.lineWidth=4;
    const t=e.windColor==="gold"?"金":"紅";
    ctx.strokeText(t,x,topY-34+Math.sin(G.time*16)*2);
    ctx.fillText(t,x,topY-34+Math.sin(G.time*16)*2);
  }
  /* 武學標記（流血層/印記/嘲諷/失魂等） */
  if((e.bleedStacks||0)>0){
    for(let i=0;i<5;i++){
      ctx.beginPath();ctx.arc(x-24+i*12,topY+22,4.2,0,6.29);
      ctx.fillStyle=i<e.bleedStacks?(e.bleedStacks>=5?"#ff5a3c":"#c94a38"):"rgba(245,234,208,.28)";
      ctx.fill();ctx.strokeStyle="rgba(0,0,0,.6)";ctx.lineWidth=1;ctx.stroke();
    }
    if(e.bleedStacks>=5){ctx.fillStyle="#ff7a5c";ctx.font="900 12px 'Noto Serif TC'";
      ctx.textAlign="center";ctx.fillText("血爆",x,topY+38);}
  }
  const marks=[];
  if((e.maMark||0)>0)marks.push("印記×"+e.maMark);
  if(e.tauntT>0)marks.push("嘲諷");
  if(e.shihun>0)marks.push("失魂 "+e.shihun+"/5");
  if(e.luopoT>0)marks.push("失魂落魄！");
  if(e.choushaT>0)marks.push("仇殺令");
  if(e.tianweiT>0)marks.push("天威");
  if(marks.length){
    ctx.fillStyle="#e8cf96";ctx.font="900 12.5px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineWidth=3;
    const t=marks.join(" · ");
    ctx.strokeText(t,x,topY+24);ctx.fillText(t,x,topY+24);
  }
}
/* ---- 接管繪製：預設全骨架，Y 僅除錯對照切圖 ---- */
const _skelPrevDrawPlayer=drawPlayer;
drawPlayer=function(vw,vh){
  if(window.SKEL.on&&G){drawSkeletalPlayer(vw,vh);return;}
  _skelPrevDrawPlayer(vw,vh);
};
const _skelPrevDrawEnemy=drawEnemy;
drawEnemy=function(e,vw,vh){
  if(window.SKEL.on&&G){drawSkeletalEnemy(e,vw,vh);return;}
  _skelPrevDrawEnemy(e,vw,vh);
};
const _skelPrevDrawFighter=drawFighter;
drawFighter=function(sx,gy,scale,o){
  if(window.SKEL.on&&G&&o&&o.ghost){
    const sectId=(o.sprite||"").replace("sect-","");
    const st=skelMakeState();st.lastT=G.time-.016;
    drawSkeletalActor({state:st,skin:SKEL_SKINS[sectId]||SKEL_SKINS[G.sect.id],
      def:o.weaponDef||curWeapon().def,artId:null,x:sx,gy,sc:scale,
      sign:o.sign||1,z:o.z||0,vx:0,animId:"dodge",animT:.18,alpha:.42});
    return;
  }
  _skelPrevDrawFighter(sx,gy,scale,o);
};
addEventListener("keydown",e=>{
  if(e.code==="KeyY"&&G&&document.body.classList.contains("playing")&&!modalOpen){
    window.SKEL.on=!window.SKEL.on;
    toast("骨架紙娃娃（全門派/全武器/敵人）：<b>"+
      (window.SKEL.on?"開啟":"關閉（切圖除錯對照）")+"</b>");
  }
});
const _skelPrevBuild=openBuild;
openBuild=function(){
  _skelPrevBuild();
  const body=document.querySelector("#modalBox");
  if(!body||body.querySelector("#skelToggleBtn"))return;
  const div=document.createElement("div");
  div.className="build-sec";
  div.innerHTML=`<h4>人物表現 · 骨架紙娃娃（完整切換）</h4>
    <p style="font-size:13.5px;line-height:1.8;color:var(--ink2)">
    玩家五門派皮膚（華山藍白/狂刀赭紅/少林灰黃/唐門深紫/丐幫補丁）、
    十八般＋扇/傘/繩鏢/手甲/雙刀武器掛件、全武學依武器文法動作庫＋標誌姿勢，
    敵人/Boss 同骨架鏽紅皮膚；易武、換武器、換武學皆維持骨架，不退回切圖。
    按 <b>Y</b> 僅作除錯對照。</p>
    <button class="small-btn red" id="skelToggleBtn">骨架紙娃娃：${window.SKEL.on?"開啟":"關閉"}</button>`;
  body.insertBefore(div,body.children[1]||null);
  div.querySelector("#skelToggleBtn").addEventListener("click",ev=>{
    window.SKEL.on=!window.SKEL.on;
    ev.target.textContent="骨架紙娃娃："+(window.SKEL.on?"開啟":"關閉");
    toast("骨架紙娃娃：<b>"+(window.SKEL.on?"開啟":"關閉（切圖除錯對照）")+"</b>");
  });
};
window.SKEL.anim=()=>skelState.animId;
window.SKEL.state=()=>({on:window.SKEL.on,fps:window.SKEL.fps,
  active:!!(window.SKEL.on&&G),mode:"skeleton-full",
  sect:G?G.sect.id:null,skin:skelState.skinId,weapon:skelState.wid,
  art:skelState.artId,anim:skelState.animId,enemySkeleton:true,
  skins:Object.keys(SKEL_SKINS),families:Object.keys(SKEL_FAM)});
window.SKEL.skins=SKEL_SKINS;window.SKEL.families=SKEL_FAM;
window.SKEL.animDef=id=>{const a=SKEL_ANIM[id];return a?{id,dur:a.dur,loop:!!a.loop,
  curve:a.curve||null,keys:a.keys.map(k=>({t:k[0],pose:Object.assign({},k[1])}))}:null;};
window.SKEL.dnf={attackAnims:[...SKEL_DNF_ATTACK],hitstop:SKEL_DNF_HITSTOP,
  reactions:["reactBack","reactTumble","reactBounce","reactSpin"],
  curveOf:id=>(SKEL_ANIM[id]&&SKEL_ANIM[id].curve)||null,
  smear:()=>({amt:skelState._smearAmt||0,samples:skelState.smear.length})};
})();
