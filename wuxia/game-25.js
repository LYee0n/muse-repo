/* ================= 蓄力詞條化 × 浮空量變（BUILD_SYSTEM_CORE §8） =================
蓄力是詞條不是招式自帶屬性：可蓄力招式（重擊蓄力/武器蓄力技/春色輕擊蓄力）
預設受擊中斷；「蓄力不中斷」只能來自質變寶石/裝備詞條/護盾/霸體狀態/套裝門檻，
來源逐招顯示（招式列徽章+提示、構築面板、HUD）。護盾破裂即中斷。
已審計移除天生不中斷：重勢流派（改蓄力減傷）、連環刺/連刺摧鼓、站樁蓄力/蓄力姿態
（霸體改為釋放後短暫無敵）；嗟夫護盾、無名劍氣護盾、破陣鐵衣改條件式（狀態存在才不中斷）；
垂象蓄力重拳、斬雪居合、春色輕擊蓄力皆可被中斷。
浮空量變：挑飛/浮空改連續「浮空力」數值（基礎值＋寶石/詞條增減），敵人重量/架勢抗性抵銷，
衰減依浮空力與連擊數；輕挑飛（沉墜）接地面連段、重挑飛（沖天）接空中連段/落地倒地 OTG。
文法寶石/連段實驗室不在本批（蓄力不中斷寶石屬質變寶石先行）。 */
(function(){
"use strict";
/* ---------- 蓄力/浮空寶石家族 ---------- */
const CF_GEMS=[
{id:"xusu",name:"蓄速訣",cat:"lei",mods:{chargeRate:.45},desc:"蓄力詞條·加速：蓄力速度 +45%（重擊/武器蓄力技/輕擊蓄力皆適用）",tags:["蓄力"]},
{id:"xuren",name:"蓄力減傷訣",cat:"shou",mods:{chargeDR:.3},desc:"蓄力詞條·減傷：蓄力期間受傷 -30%（仍會被中斷，配合不中斷詞條成坦蓄流）",tags:["蓄力"]},
{id:"chongtian",name:"沖天訣",cat:"ying",mods:{floatPower:150,floatTime:.18,airDrift:.3,costMult:1.15},desc:"浮空量變·重挑飛：浮空力 +150、浮空時間延長、空中位移 +30%，內力消耗 +15%（接空中連段/落地倒地 OTG）",tags:["浮空"]},
{id:"chenzhui",name:"沉墜訣",cat:"kuang",mods:{floatPower:-150,heavyDmg:.25},desc:"浮空量變·輕挑飛：浮空力 -150（挑得低、落地快），重擊傷害 +25%（接地面連段/OTG）",tags:["浮空","蓄力"]},
{id:"xubuduan",name:"蓄勢不中斷訣",cat:"shou",rarity:"rare",mods:{chargeUninterrupt:1},desc:"質變·蓄力不中斷：鑲上後蓄力受擊不中斷（仍承傷），蓄力流派成立；未鑲時蓄力是風險操作",tags:["蓄力"]},
{id:"xudang",name:"蓄力檔位訣",cat:"lei",rarity:"rare",mods:{chargeTier:1},desc:"質變·蓄力檔位 +1：釋放時蓄力檔位視為高一檔（已滿檔溢出轉派生窗與回內力）",tags:["蓄力"]},
{id:"xuyi",name:"蓄力移形訣",cat:"ying",rarity:"rare",mods:{chargeMove:.5,dmg:-.08},desc:"質變·蓄力可移動：蓄力期間可方向移動（鍵盤/搖桿），移速為常速 50%，寶石等級提升至 80%（Lv.5）；無此詞條蓄力定身。與蓄勢不中斷訣疊加成完整蓄力流派，招式傷害 -8%。取得：開局寶石袋贈一顆、兵器庫定向購、稀有掉落池",tags:["蓄力","位移"]},
{id:"bianzhan",name:"邊戰移形訣",cat:"ying",rarity:"rare",mods:{atkMove:.4,dmg:-.05},desc:"質變·邊攻擊邊移動：所有攻擊招式（輕擊連段/重擊/武學技/派生/寶石技）執行與後搖期間可方向移動（鍵盤/搖桿，含深度換位），移速為常速 40%，寶石等級量成長至約 69%（Lv.5）；蓄力期間不生效（需蓄力移動詞條，兩者區分）。無此詞條攻擊定身，招式傷害 -5%。取得：兵器庫定向購、稀有掉落池",tags:["近戰","位移"]},
{id:"manxu",name:"滿蓄派生訣",cat:"kuang",rarity:"rare",mods:{fullChargeDerive:1},desc:"質變·滿蓄力派生：滿蓄力釋放追加派生一擊並開啟派生窗",tags:["蓄力"]},
{id:"rouhua",name:"柔化取消訣",cat:"ying",rarity:"rare",mods:{softCancel:1,dmg:-.05},desc:"質變·柔化取消：卸勢/閃躲取消招式不付硬直代價、取消窗提前（揮空也可）、保留派生窗；無此詞條時卸勢/閃躲雖可取消招式，但取消後硬直 0.42 秒、派生窗縮減。其他取消已收緊：進攻取消多需命中且窗口延後，揮空幾乎吃滿後搖，易武/寶石插入只許輕擊命中後晚窗。招式傷害 -5%。取得：稀有掉落池、裝備詞條「柔化取消」",tags:["卸勢","位移"]}
];
CF_GEMS.forEach(function(d){
SUPPORT_TAGS[d.id]=d.tags;
if(!SUPPORT_GEMS.some(function(x){return x.id===d.id;}))SUPPORT_GEMS.push(d);
if(d.rarity&&!RARE_SUPPORTS.some(function(x){return x.id===d.id;}))RARE_SUPPORTS.push(d);
});
const CF_GEM_IDS=CF_GEMS.map(function(d){return d.id;}).concat(["fukong","jixu","chenxu","shunxu","chenzhong","yixing"]);
/* 標籤審計：每套武學輕擊末段皆挑飛/空中連段（浮空）、蓄力招皆蓄力，
   補標籤使浮空/蓄力寶石逐招預覽正確（不誤判全招無效） */
if(typeof MA_ARTS!=="undefined")MA_ARTS.forEach(function(art){
  if(!art.moves)return;
  const l0=art.moves.light&&art.moves.light[0];
  if(l0){l0.tags=l0.tags||["近戰"];if(l0.tags.indexOf("浮空")<0)l0.tags.push("浮空");}
  const ch=art.moves.charged;
  if(ch){ch.tags=ch.tags||[];if(ch.tags.indexOf("蓄力")<0)ch.tags.push("蓄力");}
});
/* ---------- 裝備詞條池（蓄力/浮空類） ---------- */
const CF_AFFIX_POOL=[
{k:"chargeRate",label:"蓄力加速",min:0,w:3,gen:function(r){return.18+.14*r;},fmt:function(v){return "+"+Math.round(v*100)+"%";}},
{k:"chargeDR",label:"蓄力減傷",min:0,w:3,gen:function(r){return.15+.12*r;},fmt:function(v){return "+"+Math.round(v*100)+"%";}},
{k:"floatPower",label:"浮空力",min:0,w:3,gen:function(r){return Math.round(40+60*r);},fmt:function(v){return (v>0?"+":"")+v;}},
{k:"floatPowerNeg",label:"沉墜·浮空力",min:0,w:1,gen:function(r){return -Math.round(50+60*r);},fmt:function(v){return ""+v;}},
{k:"floatTime",label:"浮空時間",min:1,w:2,gen:function(r){return.08+.1*r;},fmt:function(v){return "+"+Math.round(v*100)+"%";}},
{k:"airDrift",label:"空中位移",min:1,w:2,gen:function(r){return.2+.25*r;},fmt:function(v){return "+"+Math.round(v*100)+"%";}},
{k:"chargeMove",label:"蓄力移動",min:1,w:2,slots:{boots:6,wrist:4,charm:2,armor:1},gen:function(r){return .42+.28*r;},fmt:function(v){return Math.round(Math.min(v,.8)*100)+"%";}},
{k:"atkMove",label:"邊攻擊邊移動",min:1,w:2,slots:{boots:6,wrist:4,charm:2,armor:1},gen:function(r){return .30+.30*r;},fmt:function(v){return Math.round(Math.min(v,.75)*100)+"%";}},
{k:"chargeTier",label:"蓄力檔位 +1",min:3,w:1,binary:true,gen:function(){return 1;},fmt:function(){return "";}},
{k:"fullChargeDerive",label:"滿蓄力派生",min:3,w:1,binary:true,gen:function(){return 1;},fmt:function(){return "";}},
{k:"chargeUninterrupt",label:"蓄力不中斷",min:3,w:1,binary:true,gen:function(){return 1;},fmt:function(){return "";}},
{k:"softCancel",label:"柔化取消",min:2,w:1,binary:true,slots:{boots:5,wrist:4,charm:3,armor:1},gen:function(){return 1;},fmt:function(){return "";}}
];
function cfAffixText(a){
const def=CF_AFFIX_POOL.find(function(d){return d.k===a.k;});
return def?("詞條「"+def.label+(def.binary?"":" "+def.fmt(a.v))+"」"):"";
}
function cfEnsureAffixes(item){
if(!item||item.cfAffixes)return item;
const rarity=item.rarity||0;
const n=rarity>=3?2:rarity>=1?1:0;
item.cfAffixes=[];
const used={};
for(let i=0;i<n;i++){
const pool=CF_AFFIX_POOL.filter(function(d){return rarity>=d.min&&!used[d.k];});
if(!pool.length)break;
const wt=function(d){return d.w*(d.slots?(d.slots[item.slot]!=null?d.slots[item.slot]:.4):1);};
let total=0;pool.forEach(function(d){total+=wt(d);});
let roll=Math.random()*total,def=pool[0];
for(const d of pool){roll-=wt(d);if(roll<=0){def=d;break;}}
used[def.k]=1;
item.cfAffixes.push({k:def.k,v:def.gen(rarity/4)});
}
return item;
}
function cfScanAffixes(){
if(!G)return;
if(G.gearBag)G.gearBag.forEach(cfEnsureAffixes);
if(G.inventory)G.inventory.forEach(cfEnsureAffixes);
}
function cfEquippedGear(){
if(!G||!G.gearBag||!G.gearEq)return[];
return Object.keys(G.gearEq).map(function(slot){
return G.gearBag.find(function(i){return i.uid===G.gearEq[slot];})||null;
}).filter(Boolean);
}
/* ---------- 生效寶石（核心綁武學＋擴充＋免費支援） ---------- */
function cfExpCount(inst){
if(!inst)return 0;
let n=inst.trait==="sixHole"?3:inst.rarity>=3?2:inst.rarity>=1?1:0;
inst.sockets.forEach(function(s,i){if(s.corrupted)n=Math.max(n,i+1);});
return Math.min(n,inst.sockets.length);
}
function cfActiveSupports(){
const out=[];
if(!G)return out;
const art=typeof maCurArt==="function"?maCurArt():null;
const inst=typeof curInst==="function"?curInst():null;
if(art&&G.artLoadouts&&G.artLoadouts[art.id]){
G.artLoadouts[art.id].support.forEach(function(g){
if(g)out.push({gem:g,def:gemDef(g),zone:"核心槽",
scale:(typeof gemScale==="function"?1:1)*(1+(g.level-1)*.18)});
});
}
if(inst)inst.sockets.slice(0,cfExpCount(inst)).forEach(function(s){
if(s.gem&&s.gem.kind==="support")
out.push({gem:s.gem,def:gemDef(s.gem),zone:"擴充槽",
scale:(typeof gemScale==="function"?gemScale(inst,s,s.gem):1)*(1+(s.gem.level-1)*.18)});
});
const free=inst&&typeof freeSupportDef==="function"?freeSupportDef(inst):null;
if(free)out.push({gem:null,def:free,zone:"免費支援",scale:1+((inst.freeSupportLv||3)-1)*.18});
return out;
}
/* ---------- 聚合：蓄力/浮空詞條 ---------- */
function cfStats(){
const st={chargeUninterrupt:0,chargeRate:0,chargeTier:0,chargeMove:0,atkMove:0,chargeDR:0,
fullChargeDerive:0,softCancel:0,floatPower:0,floatPct:0,floatTime:0,airDrift:0,sources:{}};
if(!G)return st;
cfScanAffixes();
const add=function(k,v,src){
if(!v)return;
st[k]+=v;
if(!st.sources[k])st.sources[k]=[];
if(st.sources[k].indexOf(src)<0)st.sources[k].push(src);
};
const cmParts=[];
const addMove=function(v,src){
if(!v)return;
cmParts.push(Math.min(v,.8));
if(!st.sources.chargeMove)st.sources.chargeMove=[];
if(st.sources.chargeMove.indexOf(src)<0)st.sources.chargeMove.push(src);
};
const amParts=[];
const addAtkMove=function(v,src){
if(!v)return;
amParts.push(Math.min(v,.75));
if(!st.sources.atkMove)st.sources.atkMove=[];
if(st.sources.atkMove.indexOf(src)<0)st.sources.atkMove.push(src);
};
cfActiveSupports().forEach(function(e){
const m=e.def.mods||{};
["chargeUninterrupt","chargeTier","fullChargeDerive","softCancel"].forEach(function(k){
if(m[k])add(k,1,"寶石「"+e.def.name+"」");});
if(m.chargeMove){const lv=e.gem?e.gem.level:Math.round(1+(e.scale-1)/.18);
addMove(Math.min(.8,m.chargeMove*(1+(lv-1)*.15)),
"寶石「"+e.def.name+"」Lv."+lv);}
if(m.atkMove){const lv=e.gem?e.gem.level:Math.round(1+(e.scale-1)/.18);
addAtkMove(Math.min(.75,m.atkMove*(1+(lv-1)*.18)),
"寶石「"+e.def.name+"」Lv."+lv);}
["chargeDR","floatPower","floatTime","airDrift"].forEach(function(k){
if(m[k])add(k,m[k]*e.scale,"寶石「"+e.def.name+"」");});
if(m.chargeRate)add("chargeRate",m.chargeRate*e.scale,"寶石「"+e.def.name+"」");
});
const gearItems=cfEquippedGear();
const inst=typeof curInst==="function"?curInst():null;
if(inst)gearItems.push(inst);
gearItems.forEach(function(item){
(item.cfAffixes||[]).forEach(function(a){
const src="裝備詞條「"+(CF_AFFIX_POOL.find(function(d){return d.k===a.k;})||{}).label+"」（"+item.name+"）";
if(a.k==="floatPowerNeg")add("floatPower",a.v,src);
else if(a.k==="chargeMove")addMove(a.v,src+" "+Math.round(Math.min(a.v,.8)*100)+"%");
else if(a.k==="atkMove")addAtkMove(a.v,src+" "+Math.round(Math.min(a.v,.75)*100)+"%");
else add(a.k,a.v,src);
});
});
if(cmParts.length){const mx=Math.max.apply(null,cmParts);
const rest=cmParts.reduce(function(s,v){return s+v;},0)-mx;
st.chargeMove=Math.min(.85,mx+rest*.25);st.chargeMoveParts=cmParts;}
if(amParts.length){const mx=Math.max.apply(null,amParts);
const rest=amParts.reduce(function(s,v){return s+v;},0)-mx;
st.atkMove=Math.min(.9,mx+rest*.25);st.atkMoveParts=amParts;}
st.chargeDR=Math.min(.7,st.chargeDR);
st.floatTime=Math.max(-.4,Math.min(.6,st.floatTime));
return st;
}
function cfShieldTotal(){
let v=0;
if(!G)return 0;
if(G.maBuff)v+=G.maBuff.shieldAmt||0;
if(G.ma2&&G.ma2.buff)v+=G.ma2.buff.shieldAmt||0;
return v;
}
/* 不中斷來源（護盾分開計：破裂即中斷） */
function cfUninterruptInfo(){
const st=cfStats(),sources=[];
if(st.chargeUninterrupt>0)
(st.sources.chargeUninterrupt||[]).forEach(function(s){sources.push(s);});
const art=G&&typeof maCurArt==="function"?maCurArt():null;
const b2=G&&G.ma2?G.ma2.buff:{};
if(typeof KG!=="undefined"&&KG.ironOn)sources.push("霸體狀態「鐵衣姿態」");
if(b2.zanghuaT>0)sources.push("霸體狀態「葬花」");
if(G&&G.buffs&&G.buffs.jinzhong>0)sources.push("霸體狀態「金鐘護體」");
if(b2.mingdingT>0&&art&&typeof maXinfaLv==="function"&&maXinfaLv(art)>=15)
sources.push("霸體狀態「酩酊」（心法 Lv.15）");
const shield=cfShieldTotal();
/* 套裝護盾蓄力依附護盾：護盾破裂仍中斷，不列入獨立來源 */
const shieldSources=[];
if(shield>0)shieldSources.push("護盾 "+Math.ceil(shield));
if(shield>0&&window.WUXIA_SETS&&WUXIA_SETS.has("zhong",6))
shieldSources.push("套裝門檻「重勢鎮嶽 6 件·護盾蓄力」");
return {ok:sources.length>0||shield>0,sources:sources,
shieldSources:shieldSources,shield:shield,stats:st};
}
function cfChargeInfo(){
if(!G)return null;
const art=typeof maCurArt==="function"?maCurArt():null;
if(G.heavyCharge)return{kind:"heavy",t:G.heavyCharge.t,
name:art?art.moves.charged.name:"重擊蓄力"};
if(G.charge)return{kind:"weapon",t:G.charge.t,name:"武器蓄力技"};
if(typeof KG!=="undefined"&&KG.lightCharge)
return{kind:"light",t:G.time-KG.lightCharge.t0,
name:art&&art.id==="zhibiShan"?"旋風輕擊蓄力":"春飛燕持續射擊"};
return null;
}
function cfMoveStatusText(){
const st=cfStats();
if(st.chargeMove>0)return"蓄力可移動 "+Math.round(st.chargeMove*100)+
"%（來源："+(st.sources.chargeMove||[]).join("、")+"）";
return"蓄力定身（可移動需寶石「蓄力移形訣」或裝備詞條「蓄力移動」）";
}
function cfAtkMoveText(){
const st=cfStats();
if(st.atkMove>0)return"邊攻擊邊移動 "+Math.round(st.atkMove*100)+
"%（來源："+(st.sources.atkMove||[]).join("、")+"；蓄力期間需蓄力移動詞條）";
return"攻擊定身（邊攻擊邊移動需寶石「邊戰移形訣」或裝備詞條「邊攻擊邊移動」）";
}
function cfChargeStatusText(){
const info=cfUninterruptInfo();let base;
if(info.sources.length)base="蓄力不中斷（來源："+info.sources.join("、")+"）";
else if(info.shield>0)base="蓄力不中斷（來源："+(info.shieldSources||[]).join("、")+"，破裂即中斷）";
else base="蓄力可被受擊中斷（不中斷需寶石/詞條/護盾/霸體）";
return base+"；"+cfMoveStatusText();
}
function cfInterrupt(reason){
const info=cfChargeInfo();
if(!info)return false;
G.heavyCharge=null;G.charge=null;
if(typeof KG!=="undefined")KG.lightCharge=null;
G.player.atkCd=Math.max(G.player.atkCd,.35);
G._cfLastInterrupt={name:info.name,kind:info.kind,reason:reason||"受擊",t:G.time};
floater(G.player.x,G.player.y-72,"蓄力中斷！「"+info.name+"」"+(reason?"·"+reason:""),"#ff8a70",17);
if(typeof sfxTone==="function")sfxTone(.18,220,90,.14,"square");
toast("<b>蓄力中斷</b>：「"+info.name+"」"+(reason||"受擊")+
"——蓄力是詞條，鑲「蓄勢不中斷訣」/裝備詞條/護盾/霸體才不中斷；閃避取消蓄力可保留派生窗。");
updateHud();
return true;
}
/* ---------- 受傷：中斷判定（護盾破裂即中斷） ---------- */
const cfPrevDamage=damagePlayer;
damagePlayer=function(amount,opts){
opts=opts||{};
if(!G)return cfPrevDamage(amount,opts);
const charging=cfChargeInfo();
if(!charging)return cfPrevDamage(amount,opts);
const info=cfUninterruptInfo();
const shieldBefore=info.shield;
let amt=amount;
let dr=info.stats.chargeDR||0;
const style=typeof styleInfo==="function"?styleInfo():null;
if(style&&style.active&&style.path==="zhong")dr+=.15; /* 重勢流派：蓄力減傷（非不中斷） */
if(dr>0)amt*=1-Math.min(.75,dr);
const res=cfPrevDamage(amt,opts);
if(!cfChargeInfo())return res; /* 已被其他路徑取消/釋放 */
const shieldAfter=cfShieldTotal();
const shieldBroke=shieldBefore>0&&shieldAfter<=0&&(res==="hit"||res==="block");
if(G.player.stagger>0&&(res==="hit"||res==="block")){
cfInterrupt("架勢崩潰");return res;
}
if(shieldBroke&&info.sources.length===0){
cfInterrupt("護盾破裂");return res;
}
if(res==="hit"&&info.sources.length===0&&shieldAfter<=0){
cfInterrupt("受擊");return res;
}
if(res==="hit"||shieldBroke){
if(!G._cfHoldToastAt||G.time-G._cfHoldToastAt>2.5){
G._cfHoldToastAt=G.time;
const src=info.sources.length?info.sources.join("、"):"護盾";
floater(G.player.x,G.player.y-72,"蓄力不中斷（"+src+"）","#7fd8b8",15);
}
}else if(res==="block"&&shieldBefore>0&&shieldAfter>0){
if(!G._cfHoldToastAt||G.time-G._cfHoldToastAt>2.5){
G._cfHoldToastAt=G.time;
floater(G.player.x,G.player.y-72,"護盾護蓄力（剩 "+Math.ceil(shieldAfter)+"）","#7fd8b8",14);
}
}
return res;
};
/* ---------- 旗標注入：裝備詞條蓄力加速等 ---------- */
const cfPrevRefresh=refreshGemState;
refreshGemState=function(){
cfPrevRefresh();
if(!G||!G.supportFlags)return;
const st=cfStats();
G.supportFlags.cf=st;
/* 寶石 chargeRate 已由 computeSupportFlags 計入；只補裝備詞條部分 */
let affixRate=0;
const items=cfEquippedGear();const inst=curInst();if(inst)items.push(inst);
items.forEach(function(item){(item.cfAffixes||[]).forEach(function(a){
if(a.k==="chargeRate")affixRate+=a.v;});});
G.supportFlags.chargeRate=(G.supportFlags.chargeRate||0)+affixRate;
G.supportFlags.chargeUninterrupt=st.chargeUninterrupt;
G.supportFlags.softCancel=st.softCancel;
G.supportFlags.floatPower=st.floatPower;
G.supportFlags.atkMove=st.atkMove;
};
/* ---------- 蓄力可移動 ---------- */
const cfPrevEffSpeed=effSpeed;
effSpeed=function(){
let v=cfPrevEffSpeed();
if(G&&cfChargeInfo()&&cfStats().chargeMove>0){
/* 抵銷各蓄力慢速懲罰至常速，實際比例由 playerMoveLock 的 factor 決定 */
if(G.charge)v/=.45;
if(typeof KG!=="undefined"&&KG.lightCharge&&G.time-KG.lightCharge.t0>.2)v/=.45;
if(G.heavyCharge&&typeof maCurArt==="function"&&maCurArt()&&
maCurArt().id==="duanshuiDao"&&G.heavyCharge.t>.32)v/=.3;
}
return v;
};
/* ---------- 更新：武器/輕擊蓄力加速、蓄力開始提示 ---------- */
const cfPrevUpdate=update;
update=function(dt){
const before=cfChargeInfo();
cfPrevUpdate(dt);
if(!G||G.dead||G.paused)return;
const st=cfStats();
const rate=(G.supportFlags&&G.supportFlags.chargeRate)||0;
if(G.charge&&rate>0)G.charge.t+=dt*rate;
if(typeof KG!=="undefined"&&KG.lightCharge&&rate>0)KG.lightCharge.t0-=dt*rate;
const now=cfChargeInfo();
if(now&&(!before||before.kind!==now.kind)){
floater(G.player.x,G.player.y-66,
(cfUninterruptInfo().ok?"蓄力中·不中斷":"蓄力中·受擊中斷")+
(st.chargeMove>0?"·可移動 "+Math.round(st.chargeMove*100)+"%":"·定身"),
cfUninterruptInfo().ok?"#7fd8b8":"#e8cf96",13);
}
};
/* ---------- 釋放：檔位 +1 / 滿蓄派生 ---------- */
function cfFullDerive(name){
const st=cfStats();
if(st.fullChargeDerive<=0)return;
const p=G.player,sg=p.faceSign||1;
G.deriveWindow=Math.max(G.deriveWindow,1.6);
G.pending.push({t:.2,fn:function(){
if(!G||G.dead)return;
if(typeof meleeSwing==="function")meleeSwing({angle:sg>0?0:Math.PI,
range:curWeapon().def.range+36,arc:150,dmgMult:.75,knock:260,
postureMult:1.4,flow:4,tags:["近戰","蓄力"],fxKind:"derive",fxPower:.55});
floater(p.x,p.y-70,"滿蓄派生！（"+name+"）","#ffd76a",15);
}});
}
const cfPrevReleaseHeavy=releaseHeavy;
releaseHeavy=function(){
if(!G||!G.heavyCharge)return cfPrevReleaseHeavy();
const st=cfStats(),t0=G.heavyCharge.t;
const art=typeof maCurArt==="function"?maCurArt():null;
if(st.chargeTier>0&&t0>=.32){
if(t0>=.9){
G.player.inner=Math.min(maxInner(),G.player.inner+12);
G.deriveWindow=Math.max(G.deriveWindow,1.5);
floater(G.player.x,G.player.y-78,"檔位 +1 溢出·轉派生窗/回內力","#ecd28a",14);
}else{
G.heavyCharge.t=Math.min(1.05,t0+.3);
floater(G.player.x,G.player.y-78,"蓄力檔位 +1（詞條）","#ecd28a",14);
}
}
const full=t0>=.85;
const r=cfPrevReleaseHeavy();
if(full)cfFullDerive(art?art.moves.charged.name:"蓄力招");
return r;
};
if(typeof releaseWeaponCharge==="function"){
const cfPrevReleaseWeapon=releaseWeaponCharge;
releaseWeaponCharge=function(){
if(G&&G.charge){
const st=cfStats();
if(st.chargeTier>0&&G.charge.t>=.3&&G.charge.t<1.05){
G.charge.t=Math.min(1.2,G.charge.t+.32);
floater(G.player.x,G.player.y-78,"蓄力檔位 +1（詞條）","#ecd28a",14);
}
if(G.charge.t>=1.0)cfFullDerive("武器蓄力技");
}
return cfPrevReleaseWeapon();
};
}
if(typeof kgChunseRelease==="function"){
const cfPrevChunse=kgChunseRelease;
kgChunseRelease=function(held){
/* 九重春色蓄力期間已持續射擊耗耐力：檔位詞條已在射擊中轉增傷/省耐力，
   鬆開不做檔位 +1、不觸發滿蓄派生；執筆旋風維持蓄檔釋放。 */
const art=typeof maCurArt==="function"?maCurArt():null;
if(art&&art.id==="chunseSan")return cfPrevChunse(held);
const st=cfStats();
let h=held;
if(st.chargeTier>0&&held>=.22&&held<.85){
h=held+.35;
floater(G.player.x,G.player.y-82,"蓄力檔位 +1（詞條）","#ecd28a",14);
}
const r=cfPrevChunse(h);
if(held>=.85)cfFullDerive("旋風浮空");
return r;
};
}
/* ---------- 卸勢/閃躲柔化取消蓄力：有柔化詞條才保留派生窗 ---------- */
const cfPrevComboExec=comboExec;
comboExec=function(entry,isCancel){
const charging=G?cfChargeInfo():null;
const ok=cfPrevComboExec(entry,isCancel);
if(ok&&charging&&entry&&(entry.kind==="dodge"||entry.kind==="block")&&
!cfChargeInfo()&&charging.t>=.25&&cfStats().softCancel>0){
G.deriveWindow=Math.max(G.deriveWindow,.95);
G.player.inner=Math.min(maxInner(),G.player.inner+6);
G._cfLastCancel={name:charging.name,kind:entry.kind,t:G.time};
floater(G.player.x,G.player.y-72,
"蓄力柔化取消·保留派生窗（"+(entry.kind==="dodge"?"閃躲":"卸勢")+"）","#a8d8c8",14);
}
return ok;
};
/* ---------- 浮空量變 ---------- */
function cfWeight(e){
let w=clamp((e.r||22)/24,.8,1.35);
if(e.affix==="鐵壁")w*=1.25;
if(e.maxPosture&&e.posture>e.maxPosture*.7)w*=1.15; /* 架勢抗性 */
if(e.boss)w*=1.5;
return w;
}
function cfEffFloat(base,e,st){
st=st||cfStats();
return Math.max(0,(base+st.floatPower)*(1+st.floatPct)/cfWeight(e));
}
const cfPrevHit=hitEnemy;
hitEnemy=function(e,dmg,opts){
opts=Object.assign({},opts||{});
if(!G||!e||e.hp<=0)return cfPrevHit(e,dmg,opts);
const st=cfStats();
const baseLaunch=opts.launch===true?470:(opts.launch||0);
const baseJuggle=opts.juggle||0;
const airborne=(e.z||0)>14;
const downBefore=(e.downT||0)>0;
const zBefore=e.z||0;
let intended=0;
if(baseLaunch>0){
intended=cfEffFloat(baseLaunch,e,st);
/* 連擊衰減依浮空力與段數：段數越多、浮空力越低，衰減越快 */
if(airborne){
const cnt=e.juggleCount||0;
const decay=clamp(1-cnt*(intended>=560?.045:intended>=400?.07:.11),.25,1);
intended*=decay;
}
opts.launch=intended;
}
if(baseJuggle>0)opts.juggle=cfEffFloat(baseJuggle,e,st);
if(airborne&&opts.knock&&st.airDrift)opts.knock*=1+st.airDrift;
const dealt=cfPrevHit(e,dmg,opts);
if(dealt>0&&(baseLaunch>0||baseJuggle>0||downBefore)){
/* 空中連段：combo 層重算 juggle，事後補浮空力差額（量變可見） */
if(airborne&&(e.z||0)>8&&e.vz>0&&st.floatPower){
const cnt=e.juggleCount||0;
const limit=(e.boss?3:e.elite?5:8)+(((G.supportFlags||{}).juggleBonus)||0);
if(cnt<=limit)e.vz+=st.floatPower*.55*clamp(1-cnt*.06,.3,1)/cfWeight(e);
}
/* OTG：倒地追擊浮空量依詞條（輕挑飛低浮空接地面、重挑飛再升空） */
if(downBefore&&e.vz>0&&st.floatPower)
e.vz=Math.max(60,e.vz+st.floatPower*.5/cfWeight(e));
if(e.vz>0&&(e.z||0)>=0){
e.cfFloatGrav=clamp(1-st.floatTime,.5,1.45);
e.cfPeakZ=Math.max(e.cfPeakZ||0,e.z||0);
const eff=Math.round(e.vz);
e.cfLastFloat={base:Math.round(baseLaunch||baseJuggle||430),
eff:eff,floatPower:Math.round(st.floatPower),
weight:+cfWeight(e).toFixed(2),
heightEst:Math.round(eff*eff/(2*1520*(e.cfFloatGrav||1))),
juggleCount:e.juggleCount||0,otg:downBefore};
if(baseLaunch>=240&&(!e._cfFloatAt||G.time-e._cfFloatAt>.6)){
e._cfFloatAt=G.time;
floater(e.x,e.y-(e.r||22)-34,"浮空力 "+eff+(st.floatPower?
"（"+(st.floatPower>0?"+":"")+Math.round(st.floatPower)+"）":""),
"#8fc7dd",13);
}
}
}
return dealt;
};
const cfPrevUpdateEnemy=updateEnemy;
updateEnemy=function(e,dt){
const prevZ=e.z||0,prevVz=e.vz||0;
if(e.z>0&&e.cfFloatGrav&&e.cfFloatGrav!==1){
const cnt=e.juggleCount||0;
const fade=clamp(1-cnt*.07,.35,1); /* 浮空時間增益隨連擊衰減 */
e.vz+=1520*(1-e.cfFloatGrav)*fade*dt;
}
cfPrevUpdateEnemy(e,dt);
if(!G||e.hp<=0)return;
if((e.z||0)>0)e.cfPeakZ=Math.max(e.cfPeakZ||0,e.z||0);
if(prevZ>0&&(e.z||0)<=0){
const peak=e.cfPeakZ||0;
e.cfPeakZ=0;e.cfFloatGrav=1;
/* 重挑飛落地倒地（可 OTG 一次）；輕挑飛落地站立接地面連段 */
if(peak>=150&&!e.boss&&e.exhausted<=0&&(e.downT||0)<=0){
e.downT=e.elite?.65:.9;e.otgUsed=false;
e.stun=Math.max(e.stun,e.downT);
floater(e.x,e.y-54,"重挑飛落地倒地！OTG 追擊","#ffd76a",14);
}
}
};
/* ---------- 提示：招式列徽章/標題、HUD 行 ---------- */
function cfMoveFloatText(){
const st=cfStats();
const fmt=function(base){return Math.round(Math.max(0,base+st.floatPower));};
return "浮空力（基礎＋詞條 "+(st.floatPower>=0?"+":"")+Math.round(st.floatPower)+
"）：輕擊末段 "+fmt(300)+" · 挑飛搓招 "+fmt(560)+" · 空中上挑 "+fmt(540)+
" · OTG "+fmt(430)+"（敵人重量/架勢抗性抵銷，連擊衰減）";
}
function cfAnnotateSkillBar(){
if(!G)return;
const art=typeof maCurArt==="function"?maCurArt():null;
const status=cfChargeStatusText();
const floatText=cfMoveFloatText();
const uninterruptOk=cfUninterruptInfo().ok;
const cfBaseTitle=function(b){
return (b.title||"").split("\n蓄力不中斷（來源")[0]
.split("\n蓄力可被受擊中斷")[0].split("\n蓄力可移動")[0]
.split("\n蓄力定身")[0].split("\n浮空力（基礎")[0]
.split("\n邊攻擊邊移動")[0].split("\n攻擊定身")[0];};
document.querySelectorAll("#skillBar [data-slot]").forEach(function(b){
const slot=b.dataset.slot;
const isCharge=slot==="heavy"||(slot==="light"&&art&&(art.id==="chunseSan"||art.id==="zhibiShan"));
if(isCharge){
let badge=b.querySelector(".cf-badge");
if(!badge){badge=document.createElement("span");badge.className="cf-badge";b.appendChild(badge);}
const ok=uninterruptOk;
const cm=cfStats().chargeMove;
const txt=(ok?"不中斷":"可中斷")+
(cm>0?"·移"+Math.round(cm*100)+"%":"·定身");
if(badge.textContent!==txt)badge.textContent=txt;
badge.classList.toggle("on",ok);
const ttl=cfBaseTitle(b)+"\n"+status+"\n"+floatText;
if(b.title!==ttl)b.title=ttl;
}
if(slot==="light"&&!isCharge){
let badge=b.querySelector(".cf-badge");
const am=cfStats().atkMove;
if(am>0){
if(!badge){badge=document.createElement("span");badge.className="cf-badge";b.appendChild(badge);}
const txt="邊移"+Math.round(am*100)+"%";
if(badge.textContent!==txt)badge.textContent=txt;
badge.classList.add("on");
}else if(badge)badge.remove();
}
if(slot==="light"||slot==="derive"){
const ttl=cfBaseTitle(b)+"\n"+floatText+"\n"+cfAtkMoveText();
if(b.title!==ttl)b.title=ttl;
}
});
}
const cfPrevBuildSkillBar=buildSkillBar;
buildSkillBar=function(){cfPrevBuildSkillBar();cfAnnotateSkillBar();};
const cfPrevUpdateSkillBar=updateSkillBar;
updateSkillBar=function(){cfPrevUpdateSkillBar();cfAnnotateSkillBar();};
const cfPrevUpdateHud=updateHud;
updateHud=function(){
cfPrevUpdateHud();
if(!G)return;
let line=document.querySelector("#cfLine");
if(!line){
const anchor=document.querySelector("#setLine")||document.querySelector("#styleLine");
if(!anchor)return;
line=document.createElement("div");line.id="cfLine";
anchor.parentNode.insertBefore(line,anchor.nextSibling);
}
const st=cfStats(),info=cfUninterruptInfo();
const parts=[];
parts.push(info.ok?"蓄力<b>不中斷</b>（"+(info.sources.join("、")||"護盾 "+Math.ceil(info.shield))+"）"
:"蓄力<b>可中斷</b>");
if(st.chargeRate)parts.push("蓄速 +"+Math.round(st.chargeRate*100)+"%");
if(st.chargeTier)parts.push("檔位 +"+st.chargeTier);
parts.push(st.chargeMove>0?"蓄力可移動 <b>"+Math.round(st.chargeMove*100)+"%</b>（"+(st.sources.chargeMove||[]).join("、")+"）":"蓄力定身");
parts.push(st.atkMove>0?"邊打邊移 <b>"+Math.round(st.atkMove*100)+"%</b>（"+(st.sources.atkMove||[]).join("、")+"）":"攻擊定身");
if(st.chargeDR)parts.push("蓄力減傷 "+Math.round(st.chargeDR*100)+"%");
if(st.fullChargeDerive)parts.push("滿蓄派生");
parts.push(st.softCancel>0?"柔化取消<b>免硬直</b>（"+(st.sources.softCancel||[]).join("、")+"）"
:"無柔化詞條（卸勢/閃躲取消硬直 0.42s）");
parts.push("浮空力 "+(st.floatPower>=0?"+":"")+Math.round(st.floatPower)+
(st.floatTime?" · 浮空時間 "+(st.floatTime>0?"+":"")+Math.round(st.floatTime*100)+"%":""));
const html=parts.join(" · ");
if(line.innerHTML!==html)line.innerHTML=html;
};
/* ---------- 面板：構築/兵器庫/寶石/說明 ---------- */
function cfSectionHtml(){
const st=cfStats(),art=G&&typeof maCurArt==="function"?maCurArt():null;
const rows=[
["輕擊末段挑飛",300,"輕挑飛接地面連段"],
["挑飛搓招 ↓↑+E",560,"重挑飛接空中連段"],
["空中上挑 ↑+J",540,"空中續浮（連擊衰減）"],
["倒地 OTG 追擊",430,"浮空量決定再升空或貼地追擊"]
].map(function(r){
const eff=Math.round(Math.max(0,r[1]+st.floatPower));
const h=Math.round(eff*eff/(2*1520*clamp(1-st.floatTime,.5,1.45)));
return "<div><b>"+r[0]+"</b><span>浮空力 "+r[1]+" → <b>"+eff+"</b>（約高 "+h+"）· "+r[2]+"</span></div>";
}).join("");
const affixes=[];
cfEquippedGear().concat(curInst()?[curInst()]:[]).forEach(function(item){
(item.cfAffixes||[]).forEach(function(a){
affixes.push(item.name+"："+cfAffixText(a));});
});
return "<div class=\"build-sec cf-sec\"><h4>蓄力詞條 × 邊攻擊邊移動 × 浮空量變"+
"<small> 蓄力不中斷是質變方向，浮空是連續數值</small></h4>"+
"<p style=\"font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0\">"+
"<b>當前武學「"+(art?art.name:"—")+"」"+(art?art.moves.charged.name:"蓄力招")+"：</b>"+
cfChargeStatusText()+"。可蓄力招式預設受擊中斷（護盾/霸體狀態除外，護盾破裂即中斷）；"+
"嗟夫護盾、無名劍氣護盾、破陣鐵衣僅狀態存在時不中斷，垂象蓄力重拳、斬雪居合、春色輕擊蓄力皆可中斷。"+
"取消收緊：只有卸勢/閃躲能柔化取消招式（蓄力亦然），進攻取消多需命中且窗口延後、揮空幾乎吃滿後搖，易武/寶石插入只許輕擊命中後晚窗；柔化取消是詞條——寶石「柔化取消訣」/裝備詞條「柔化取消」免硬直、提前取消窗、保留派生窗，無詞條取消後硬直 0.42 秒。<br>"+
"<b>蓄力詞條家族：</b>蓄勢不中斷訣（質變）、蓄速訣（加速）、蓄力檔位訣（檔位 +1）、"+
"蓄力移形訣（可移動 50%→80%，開局贈一顆、兵器庫定向購、稀有掉落池）、蓄力減傷訣、滿蓄派生訣；裝備詞條「蓄力移動」靴/護腕權重最高（兵器庫可購保證詞條移形靴），與寶石取高＋其餘 25% 疊加上限 85%，再疊蓄勢不中斷訣成完整蓄力流派；詞條池亦含其他蓄力/浮空類詞條"+
(affixes.length?"（已裝備："+affixes.join("；")+"）":"")+"。<br>"+
"<b>邊攻擊邊移動：</b>"+cfAtkMoveText()+"。質變詞條，兩條路徑：寶石「邊戰移形訣」"+
"（常速 40%，等級量成長至約 69%，兵器庫定向購、稀有掉落池）與裝備詞條「邊攻擊邊移動」"+
"（靴/護腕權重最高，數值依稀有度約 38%–60%，兵器庫可購保證詞條遊身靴）；"+
"多來源取高＋其餘 25% 疊加上限 90%。全攻擊招式執行與後搖皆可方向移動（含深度換位），"+
"與蓄力移動區分：蓄力期間本詞條不生效，仍需蓄力移動詞條；無詞條攻擊定身，方向鍵只作搓招緩衝。<br>"+
"<b>浮空量變：</b>挑飛高度/浮空時間/空中位移依浮空力連續變化，敵人重量與架勢抗性抵銷，"+
"衰減依浮空力與連擊數；沉墜輕挑飛接地面連段，沖天重挑飛接空中連段、落地倒地 OTG。</p>"+
"<div class=\"cf-grid\">"+rows+"</div></div>";
}
function cfAppendSection(){
const box=document.querySelector("#modalBox");
if(!box||box.querySelector(".cf-sec"))return;
const div=document.createElement("div");
div.innerHTML=cfSectionHtml();
box.appendChild(div.firstChild);
}
const cfPrevOpenBuild=openBuild;
openBuild=function(){cfPrevOpenBuild();if(G)cfAppendSection();};
const cfPrevHelp=openHelp;
openHelp=function(){cfPrevHelp();cfAppendSection();};
const cfPrevCodex=openCodex;
openCodex=function(h){cfPrevCodex(h);cfAppendSection();};
const cfPrevMoves=openMoveList;
openMoveList=function(){cfPrevMoves();cfAppendSection();};
const cfPrevOpenWeapons=openWeapons;
openWeapons=function(){
cfPrevOpenWeapons();
if(!G)return;
cfScanAffixes();
const box=document.querySelector("#modalBox");
if(!box)return;
/* 防具欄/行囊卡片補詞條行（順序：六欄已裝備 → 行囊） */
const slots=box.querySelectorAll(".st-sec .st-slot");
const slotOrder=["armor","wrist","boots","helm","charm","mirror"];
const equipped=slotOrder.map(function(s){
return G.gearBag&&G.gearEq?G.gearBag.find(function(i){return i.uid===G.gearEq[s];})||null:null;});
const bag=(G.gearBag||[]).filter(function(i){return!G.gearEq||G.gearEq[i.slot]!==i.uid;});
const items=equipped.concat(bag);
slots.forEach(function(el,i){
const item=items[i];
if(!item||!item.cfAffixes||!item.cfAffixes.length)return;
if(el.querySelector(".cf-affix"))return;
const s=document.createElement("small");
s.className="cf-affix";
s.textContent=item.cfAffixes.map(cfAffixText).join(" · ");
el.appendChild(s);
});
/* 武器卡補詞條 */
box.querySelectorAll(".inv-row").forEach(function(row){
if(row.querySelector(".cf-affix"))return;
const btn=row.querySelector("[data-eqmain],[data-eqsub],[data-sell]");
if(!btn)return;
const uid=+(btn.dataset.eqmain||btn.dataset.eqsub||btn.dataset.sell);
const inst=G.inventory.find(function(i){return i.uid===uid;});
if(!inst||!inst.cfAffixes||!inst.cfAffixes.length)return;
const info=row.querySelector(".info small")||row.querySelector(".info");
if(info)info.insertAdjacentHTML("beforeend",
" <span class=\"cf-affix\">"+inst.cfAffixes.map(cfAffixText).join(" · ")+"</span>");
});
};
const cfPrevOpenGems=openGems;
openGems=function(){
cfPrevOpenGems();
if(!G)return;
const box=document.querySelector("#modalBox");
if(!box||box.querySelector(".cf-gem-sec"))return;
const art=typeof maCurArt==="function"?maCurArt():null;
const owned=[];
const seen={};
const pushGem=function(g,where){
if(!g||g.kind!=="support"||CF_GEM_IDS.indexOf(g.defId)<0||seen[g.uid])return;
seen[g.uid]=1;owned.push({g:g,where:where});};
if(G.artLoadouts)Object.keys(G.artLoadouts).forEach(function(id){
G.artLoadouts[id].support.forEach(function(g){pushGem(g,"核心槽·"+id);});});
(G.gemBag||[]).forEach(function(g){pushGem(g,"寶石袋");});
G.inventory.forEach(function(inst){inst.sockets.forEach(function(s){pushGem(s.gem,"擴充槽");});});
const perMove=function(d){
const status=cfChargeStatusText();
const chargeMoves=[(art?art.name+"蓄力招「"+art.moves.charged.name+"」":"蓄力招"),
"武器蓄力技","春色傘式輕擊蓄力「春飛燕」"];
const floatMoves=["輕擊末段挑飛","挑飛搓招","空中上挑","倒地 OTG 追擊"];
if(d.mods&&d.mods.atkMove)return"逐招邊打邊移：輕擊連段、重擊、武學技、派生、寶石技全攻擊適用——"+
cfAtkMoveText()+"（蓄力期間不生效，需蓄力移動詞條）";
const isFloat=(d.tags||[]).indexOf("浮空")>=0&&!(d.mods&&d.mods.chargeUninterrupt);
return isFloat?
"逐招浮空："+floatMoves.join("、")+"——"+cfMoveFloatText():
"逐招蓄力："+chargeMoves.map(function(m){return m+"目前"+status;}).join("；")+
"；"+cfMoveFloatText();};
const list=owned.length?owned.map(function(o){
const d=gemDef(o.g);
return "<div><b>"+d.name+"</b>（"+o.where+" Lv."+o.g.level+"）<span>"+d.desc+
"；"+perMove(d)+"</span></div>";
}).join(""):"<div><span>尚無蓄力/浮空/邊打邊移寶石——精英/Boss 掉落、寶箱、商店取得；質變寶石「蓄勢不中斷訣」鑲上後蓄力流派成立。</span></div>";
/* 寶石卡本身補逐招行（預覽內可見） */
box.querySelectorAll("button").forEach(function(btn){
if(btn.querySelector(".cf-card-note"))return;
const hit=owned.find(function(o){return btn.textContent.indexOf(gemDef(o.g).name)>=0&&
btn.textContent.indexOf("Lv.")>=0;});
if(!hit)return;
const note=document.createElement("small");
note.className="cf-card-note";
note.textContent=perMove(gemDef(hit.g));
btn.appendChild(note);
});
const div=document.createElement("div");
div.innerHTML="<div class=\"build-sec cf-gem-sec\"><h4>蓄力/浮空/邊打邊移寶石 · 逐招提示</h4>"+
"<div class=\"cf-grid\">"+list+"</div></div>";
box.appendChild(div.firstChild);
};
/* ---------- 開局：起始蓄力/浮空寶石 ---------- */
const cfPrevStart=startGame;
startGame=function(sectIdx){
cfPrevStart(sectIdx);
if(!G)return;
cfScanAffixes();
if(!G._cfStarter){
G._cfStarter=true;
if(G.gemBag){
G.gemBag.push(makeGem("support","xusu"));
G.gemBag.push(makeGem("support","chongtian"));
G.gemBag.push(makeGem("support","xuyi")); /* 低階蓄力移形訣保底試用 */
}
}
refreshGemState();buildSkillBar();updateHud();
setTimeout(function(){
if(G&&!G.dead)toast(
"<b>蓄力詞條化</b>：蓄力預設受擊中斷（護盾破裂即中斷），不中斷靠寶石/詞條/護盾/霸體，來源看招式列徽章與 HUD；"+
"寶石袋有「蓄速訣/沖天訣/蓄力移形訣」——鑲移形訣蓄力可走位（50%，升級至 80%），或穿帶「蓄力移動」詞條的靴/護腕；浮空力改量變（輕挑飛接地面、重挑飛接空中）。");
},15500);
};
/* 重綁側欄按鈕 */
(function(){
const wb=document.querySelector("#weaponsBtn");if(wb)wb.onclick=function(){openWeapons();};
const bb=document.querySelector("#buildBtn");if(bb)bb.onclick=function(){openBuild();};
const pb=document.querySelector("#pauseBtn");if(pb)pb.onclick=function(){openHelp();};
const cb=document.querySelector("#codexBtn");if(cb)cb.onclick=function(){openCodex();};
const gb=document.querySelector("#gemBtn");if(gb)gb.onclick=function(){openGems();};
})();
/* 樣式 */
(function(){
const style=document.createElement("style");
style.textContent=
"#cfLine{font-size:12.5px;line-height:1.5}"+
".cf-sec h4 small{font-weight:400;color:var(--ink2);font-size:12px}"+
".cf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;margin-top:8px}"+
".cf-grid>div{border:1px solid rgba(32,36,31,.22);border-radius:8px;padding:8px 10px;font-size:13px;background:rgba(255,252,244,.5)}"+
".cf-grid span{display:block;color:var(--ink2);font-size:12.5px;line-height:1.6;margin-top:2px}"+
".cf-affix{color:#8a5f1f;font-weight:700}"+
"#skillBar .skill-btn:has(.cf-badge){overflow:visible}"+
"#skillBar .cf-badge{position:absolute;top:-15px;left:50%;transform:translateX(-50%);"+
"white-space:nowrap;font-size:9.5px;line-height:1.3;color:#ffb59a;font-weight:900;z-index:3;"+
"background:rgba(30,18,14,.88);border:1px solid rgba(179,57,43,.7);border-radius:4px;padding:0 4px}"+
"#skillBar .cf-badge.on{color:#7fd8b8;border-color:rgba(127,216,184,.7)}"+
"@media (max-width:640px){.cf-grid{grid-template-columns:1fr}#skillBar .cf-badge{font-size:8.5px;top:-14px}}";
document.head.appendChild(style);
})();
/* 驗證掛鉤 */
window.WUXIA_CHARGE_FLOAT={
gems:CF_GEMS.map(function(d){return{id:d.id,name:d.name,rarity:d.rarity||"common",desc:d.desc};}),
stats:function(){return cfStats();},
status:function(){return cfChargeStatusText();},
uninterrupt:function(){const i=cfUninterruptInfo();
return{ok:i.ok,sources:i.sources,shield:i.shield};},
charge:function(){return cfChargeInfo();},
lastInterrupt:function(){return G?G._cfLastInterrupt||null:null;},
lastCancel:function(){return G?G._cfLastCancel||null:null;},
startCharge:function(){if(!G)return null;G.heavyCharge={t:.5};updateHud();return cfChargeInfo();},
hitPlayer:function(amount){return damagePlayer(amount||20,{color:"normal"});},
grantGem:function(id){const g=makeGem("support",id);G.gemBag.push(g);
return{id:id,name:gemDef(g).name,uid:g.uid};},
equipGem:function(id){
const art=maCurArt();if(!art||!G.artLoadouts)return false;
if(!G.artLoadouts[art.id])G.artLoadouts[art.id]={martial:null,support:[null,null],xinfa:null};
const lo=G.artLoadouts[art.id];
let g=(G.gemBag||[]).find(function(x){return x.defId===id;});
if(g)G.gemBag=G.gemBag.filter(function(x){return x!==g;});
else g=makeGem("support",id);
if(lo.support[0])G.gemBag.push(lo.support[0]);
lo.support[0]=g;refreshGemState();buildSkillBar();updateHud();
return{name:gemDef(g).name,status:cfChargeStatusText()};},
clearCoreSupport:function(){
const art=maCurArt();if(!art||!G.artLoadouts||!G.artLoadouts[art.id])return false;
const lo=G.artLoadouts[art.id];
lo.support.forEach(function(g){if(g)G.gemBag.push(g);});
lo.support=[null,null];refreshGemState();buildSkillBar();updateHud();return true;},
setShield:function(amt){
if(!G.maBuff)G.maBuff={shieldT:0,shieldAmt:0};
G.maBuff.shieldAmt=amt;G.maBuff.shieldT=amt>0?6:0;updateHud();
return cfShieldTotal();},
affixes:function(){
cfScanAffixes();
return cfEquippedGear().concat(curInst()?[curInst()]:[]).map(function(item){
return{name:item.name,rarity:item.rarity,
affixes:(item.cfAffixes||[]).map(cfAffixText)};});},
floatInfo:function(idx){
const e=G&&G.enemies[idx||0];if(!e)return null;
return{z:e.z,vz:e.vz,peak:e.cfPeakZ||0,downT:e.downT||0,
juggleCount:e.juggleCount||0,weight:+cfWeight(e).toFixed(2),
last:e.cfLastFloat||null};},
launchTest:function(idx,base){
const e=G&&G.enemies[idx||0];if(!e)return null;
e.hp=Math.max(e.hp,9999);e.downT=0;e.getupT=0;e.exhausted=0;
const dealt=hitEnemy(e,1,{launch:base||560,knock:120,posture:10});
return{dealt:dealt,z:e.z,vz:e.vz,last:e.cfLastFloat||null};},
moveFloat:function(){return cfMoveFloatText();},
atkMove:function(){const st=cfStats();
return{ratio:st.atkMove,parts:st.atkMoveParts||[],
sources:st.sources.atkMove||[],text:cfAtkMoveText()};}
};
})();
