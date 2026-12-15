/* ================= 四種勁路 / 流派 / 心法 / 奇術 ================= */
const PATHS={
feng:{name:"鋒銳",style:"裂空鋒流",res:"鋒意",color:"#d98ae0",
bonus:"暴擊率 +8%，派生技必定暴擊",full:"鋒意滿溢：暴擊傷害大增"},
zhong:{name:"重勢",style:"鎮岳重流",res:"勢壓",color:"#ecd28a",
bonus:"削架勢 +60%，重擊蓄力不被打斷",full:"勢壓滿溢：重擊瞬間蓄滿並震地"},
ji:{name:"疾影",style:"追風疾流",res:"疾勁",color:"#7fd8b8",
bonus:"易武冷卻大減，易武技附帶突進，移速 +6%",full:"疾勁滿溢：招式冷卻快速回復"},
rou:{name:"柔控",style:"化勁柔流",res:"柔勁",color:"#8fc7dd",
bonus:"控制時間 +40%，卸勢窗口更寬",full:"柔勁滿溢：周身化勁領域減速敵人"},
};
/* 每把武器的勁路、輕/重節奏、專屬武學技（原創命名） */
const WEAPON_META={
dao:["feng","重","斷浪三疊","向前踏步連劈三刀，刀刀逼退"],
qiang:["ji","輕","追魂連環槍","突進連刺，追著敵人打"],
jian:["feng","輕","流光劍舞","身隨劍走，繞身連刺三劍"],
ji:["zhong","重","橫掃千軍","大扇面橫掃並拖拽敵人"],
fu:["zhong","重","開山一斧","躍起重劈，破甲並震地"],
yue:["feng","重","月鉞迴旋斬","旋身斬擊，低血敵人直接斬殺"],
gou:["ji","輕","雙鉤鎖喉","鉤住最遠敵人扯到面前並定身"],
cha:["rou","重","飛叉挑山","直線突刺後上挑，整列挑飛"],
tang:["zhong","重","鳳翅開屏","扇面震波擊退並削架勢"],
gun:["rou","輕","瘋魔棍法","迴旋連打周身，磕飛暗器"],
shuo:["zhong","重","破陣衝鋒","持槊衝鋒貫穿整列敵人"],
bang:["ji","輕","打狗棒法","專打要害連敲，必定暈眩"],
bian:["rou","輕","靈蛇纏身","長鞭纏住扇面內所有敵人"],
jian2:["feng","重","鐧打鐵布衫","重鐧連砸，無視護甲大削架勢"],
chui:["zhong","重","雷錘震九州","雙錘砸地，全周震暈"],
zhua:["ji","輕","分筋錯骨手","擒拿最近敵人，定身吸血"],
guai:["ji","輕","雙拐亂打","左右開弓五段連打"],
liuxing:["rou","重","流星趕月環","流星繞身加速旋轉，環帶絞殺"],
};
WEAPONS.forEach(w=>{const m=WEAPON_META[w.id];w.path=m[0];w.rhythm=m[1];w.martial=m[2];w.martialDesc=m[3];});
const SECT_DUAL={sword:["jian","dao"],blade:["dao","fu"],staff:["gun","qiang"],tang:["zhua","bian"],fist:["bang","guai"]};

const XINFA=[
{id:"pojun",name:"破軍心法",path:"feng",desc:"暴擊率 +6%，暴擊傷害 +25%（鋒銳武學全效）",fx:{crit:.06,critDmg:.25}},
{id:"budong",name:"不動明王訣",path:"zhong",desc:"架勢上限 +40，格擋扣架勢減半（重勢全效）",fx:{posture:40,block:.5}},
{id:"zhuifeng",name:"追風訣",path:"ji",desc:"移速 +7%，易武技傷害 +35%（疾影全效）",fx:{speed:.07,swap:.35}},
{id:"huajin",name:"化勁訣",path:"rou",desc:"卸勢窗口 +60%，控制時間 +30%（柔控全效）",fx:{deflect:.6,control:.3}},
{id:"hunyuan",name:"混元功",path:null,desc:"氣血上限 +40，內力回復 +30%（通用）",fx:{hp:40,innerRegen:.3}},
{id:"tiebu",name:"鐵布衫",path:null,desc:"護甲 +6，架勢回復 +50%（通用）",fx:{def:6,postureRegen:.5}},
{id:"juqi",name:"聚氣訣",path:null,desc:"勁路資源獲取 +40%（通用）",fx:{flow:.4}},
{id:"shayi",name:"殺意訣",path:null,desc:"派生技與處決傷害 +35%（通用）",fx:{derive:.35}},
];
const QISHU=[
{id:"jiemai",name:"截脈指",icon:"截",cost:30,cd:12,desc:"隔空點穴：最近敵人定身 2 秒"},
{id:"yunshou",name:"雲手推山",icon:"雲",cost:25,cd:10,desc:"太極雲手把周身敵人推開並削架勢"},
{id:"jinglei",name:"驚雷吼",icon:"吼",cost:40,cd:16,desc:"獅吼功：周身敵人暈眩並大削架勢"},
{id:"jinzhong",name:"金鐘護體",icon:"鐘",cost:35,cd:18,desc:"3 秒金鐘罩：大幅減傷且不被擊退"},
{id:"tayue",name:"踏月留香",icon:"月",cost:20,cd:9,desc:"凌空踏月：向瞄準方向長距離飛掠"},
{id:"huichun",name:"回春訣",icon:"春",cost:45,cd:20,desc:"運功療傷：回復 30% 氣血"},
];
function xinfaVal(key){
if(!G||!G.xinfaEq)return 0;let v=0;const curPath=curWeapon().def.path;
G.xinfaEq.forEach(id=>{const x=XINFA.find(a=>a.id===id);if(!x||x.fx[key]==null)return;
const full=!x.path||x.path===curPath;v+=x.fx[key]*(full?1:.5);});
return v;
}
function styleInfo(){
const a=WBY[G.inventory.find(i=>i.uid===G.equippedUid).wid],b=WBY[G.inventory.find(i=>i.uid===G.subUid).wid];
if(a.path===b.path)return{active:true,path:a.path,name:PATHS[a.path].style,bonus:PATHS[a.path].bonus};
return{active:false,path:null,name:"混搭雙武學",bonus:"無流派聯動，但打法互補（同勁路雙武學可成流派）"};
}
function flowGain(n){
if(!G||G.flowFull>0)return;
const path=curWeapon().def.path;
G.flow[path]=clamp((G.flow[path]||0)+n*(1+xinfaVal("flow")),0,100);
if(G.flow[path]>=100){G.flow[path]=0;G.flowFull=6;G.flowPath=path;
banner(PATHS[path].res+"滿溢",PATHS[path].full);
if(path==="ji")G.cds=G.cds.map(c=>c*.4);
burst(G.player.x,G.player.y,PATHS[path].color,26,220);}
}

/* ================= 開局 ================= */
function startGameBase(sectIdx){
const sect=SECTS[sectIdx];uidSeq=1;
const [mainWid,subWid]=SECT_DUAL[sect.id];
const main=makeWeapon(mainWid,1),sub=makeWeapon(subWid,0);
G={
sect,level:1,xp:0,xpNext:60,gold:70,potions:3,kills:0,wave:0,areaIdx:0,
inventory:[main,sub],equippedUid:main.uid,subUid:sub.uid,activeSlot:0,
gear:{def:0,dmgPct:0,speedPct:0,crit:0,hp:0},gearNames:[],
meridians:{},meridianPts:0,
xinfaOwned:["hunyuan","juqi"],xinfaEq:["hunyuan","juqi"],
qishuOwned:["yunshou","tayue"],qishuEq:["yunshou","tayue"],qishuCds:[0,0],jingqi:60,
flow:{feng:0,zhong:0,ji:0,rou:0},flowFull:0,flowPath:null,
assistDeflect:true,timeScale:1,
player:{x:WORLD.w/2,y:WORLD.h/2,vx:0,vy:0,r:17,hp:sect.hp,inner:sect.inner,face:-Math.PI/2,
posture:100,blocking:false,deflectT:0,stagger:0,invuln:0,swingT:0,swingDir:0,swingWeapon:null,
atkCd:0,comboStep:0,comboT:0,needles:21,needleT:0,qingCharges:sect.id==="fist"?2:1,qingRecharge:0,
walkT:0,hurtT:0,dead:false},
cds:[0,0,0,0,0],martialCd:0,swapCd:0,deriveWindow:0,perceptWindow:0,charge:null,heavyCharge:null,
buffs:{rage:0,block:0,spin:0,stealth:0,stance:0,jinzhong:0},
enemies:[],projs:[],zones:[],particles:[],floaters:[],drops:[],decoys:[],pending:[],shrines:[],
spawnQueue:[],spawnT:0,waveState:"intro",waveT:1.2,combo:0,comboTimer:0,shake:0,paused:false,dead:false,
cam:{x:WORLD.w/2,y:WORLD.h/2},time:0,decor:makeDecor(),bossRef:null,
};
G.player.hp=maxHp();
document.body.classList.add("playing");
$("#hudSeal").textContent=sect.seal;$("#hudSeal").style.background=sect.color;
$("#hudSect").textContent=sect.name;
initGems();buildSkillBar();buildActionBar();buildGemBar();resize();updateHud();
const st=styleInfo();
banner(sect.name,`${WBY[mainWid].name} + ${WBY[subWid].name} · ${st.name}`);
toast(`雙武學已備：主 <b>${main.name}</b>、副 <b>${sub.name}</b>。按 <b>R</b> 易武切換，易武本身就是一記攻擊。`);
setTimeout(()=>{if(G)toast(`敵人出招有顏色提示：<b style="color:#ff8a70">紅光</b>須卸勢/閃避，<b style="color:#ffd76a">金光</b>只能閃避。點按 Shift 卸勢，削空架勢可處決。`);},5200);
}
function makeDecor(){
const arr=[];let seed=1234567;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
for(let i=0;i<70;i++)arr.push({x:60+rnd()*(WORLD.w-120),y:60+rnd()*(WORLD.h-120),t:rnd()<.62?"bamboo":rnd()<.5?"rock":"grass",s:.7+rnd()*.9,ph:rnd()*6.28});
return arr;
}
function buildSkillBar(){
const s=G.sect;
const btns=s.skills.map((sk,i)=>`<button class="skill-btn" data-skill="${i}" aria-label="${sk.name}：${sk.desc}">
<span class="key">${i+1}</span><span class="cost">${sk.cost||""}</span><span class="ic">${sk.icon}</span><span class="nm">${sk.name}</span>
<span class="cdov"></span><span class="cdtxt"></span></button>`).join("");
$("#skillBar").innerHTML=btns+`<button class="skill-btn qing" data-skill="4" aria-label="輕功 ${s.qing.name}：${s.qing.desc}">
<span class="key">␣</span><span class="cost">${s.qing.cost}</span><span class="ic">${s.qing.icon}</span><span class="nm">${s.qing.name}</span>
<span class="cdov"></span><span class="cdtxt"></span></button>`;
document.querySelectorAll("[data-skill]").forEach(b=>{
b.addEventListener("pointerdown",e=>{e.preventDefault();castSkill(+b.dataset.skill);});
});
}
function buildActionBar(){
$("#actionBar").innerHTML=`
<button class="act-btn" id="heavyBtn" aria-label="重擊蓄力（按住 K）"><span class="key">K</span><span class="ic">重</span><span class="nm">重擊蓄力</span></button>
<button class="act-btn" id="martialBtn" aria-label="武學技（E）"><span class="key">E</span><span class="ic">武</span><span class="nm" id="martialNm">武學技</span></button>
<button class="act-btn" id="swapBtn" aria-label="易武切換（R）"><span class="key">R</span><span class="ic">易</span><span class="nm" id="swapNm">易武</span></button>
<button class="act-btn" id="blockBtn" aria-label="格擋與卸勢（Shift，點按卸勢）"><span class="key">⇧</span><span class="ic">卸</span><span class="nm">格擋/卸勢</span></button>
<button class="act-btn" id="deriveBtn" aria-label="派生追擊或處決（F）"><span class="key">F</span><span class="ic">派</span><span class="nm" id="deriveNm">派生</span></button>
<button class="act-btn" id="atkBtn" aria-label="輕擊（左鍵或 J）"><span class="key">J</span><span class="ic">攻</span><span class="nm">輕擊連段</span></button>`;
const hold=(id,down,up)=>{const el=$(id);
el.addEventListener("pointerdown",e=>{e.preventDefault();el.setPointerCapture(e.pointerId);down();});
el.addEventListener("pointerup",e=>{e.preventDefault();if(up)up();});
el.addEventListener("pointercancel",()=>{if(up)up();});};
hold("#atkBtn",()=>input.atkHeld=true,()=>input.atkHeld=false);
hold("#heavyBtn",()=>startHeavy(),()=>releaseHeavy());
hold("#blockBtn",()=>pressBlock(),()=>releaseBlock());
$("#martialBtn").addEventListener("pointerdown",e=>{e.preventDefault();castMartial();});
$("#swapBtn").addEventListener("pointerdown",e=>{e.preventDefault();swapWeapon();});
$("#deriveBtn").addEventListener("pointerdown",e=>{e.preventDefault();doDerive();});
}

/* ================= 波次與敵人 ================= */
function nextWave(){
G.wave++;G.areaIdx=Math.floor((G.wave-1)/3)%AREAS.length;
const isBoss=G.wave%3===0;
G.spawnQueue=[];G.shrines=makeShrines();
if(isBoss){
G.spawnQueue.push({type:"boss"});
const adds=2+Math.floor(G.wave/3);
for(let i=0;i<adds;i++)G.spawnQueue.push({type:choice(["bandit","spearman","cultist"])});
banner(BOSS_NAMES[(G.wave/3-1)%BOSS_NAMES.length],"高手現身——削空架勢，處決之");
}else{
const n=Math.min(5+G.wave*2,16);
const pool=["bandit","bandit","spearman"];
if(G.wave>=2)pool.push("archer","assassin");
if(G.wave>=4)pool.push("monk","cultist");
if(G.wave>=6)pool.push("assassin","monk","cultist");
for(let i=0;i<n;i++)G.spawnQueue.push({type:choice(pool),elite:i===n-1&&G.wave>=2});
banner(AREAS[G.areaIdx].name,`第 ${G.wave} 陣 · 敵人 ${n} 名`);
}
G.waveState="fighting";G.spawnT=0.4;updateHud();
}
function makeShrines(){
const kinds=["xinfa","qishu","weapon"];
return [0,1].map(i=>({x:rand(220,WORLD.w-220),y:rand(200,WORLD.h-200),kind:kinds[(G.wave+i)%3],channel:0,done:false}));
}
function spawnPos(){
const a=rand(0,Math.PI*2),d=rand(430,560);
return{x:clamp(G.player.x+Math.cos(a)*d,50,WORLD.w-50),y:clamp(G.player.y+Math.sin(a)*d,50,WORLD.h-50)};
}
function spawnEnemy(spec){
const scale=1+(G.wave-1)*.16+(G.level-1)*.03;
const pos=spawnPos();
if(spec.type==="boss"){
const idx=(G.wave/3-1)%BOSS_NAMES.length;
const e={type:"boss",name:BOSS_NAMES[idx],x:pos.x,y:pos.y,vx:0,vy:0,r:30,
hp:1500*scale,maxHp:1500*scale,dmg:26*scale,spd:96,range:66,robe:["#4a2c22","#5e1f1a","#2e4a42","#3d3a52","#6b5636","#333a4a"][idx],
weapon:["dao","dao","bian","bang","gun","jian"][idx],def:8,xp:220,boss:true,elite:true,
posture:320,maxPosture:320,postureT:0,exhausted:0,state:"chase",atkT:rand(1,1.8),windup:0,windColor:null,
abilityT:4,phase:0,z:0,vz:0,stun:0,root:0,slow:0,poison:0,bleed:0,mark:0,armorBreak:0,vuln:0,flash:0,face:0,walkT:0};
G.enemies.push(e);G.bossRef=e;return e;
}
const t=ENEMY_TYPES[spec.type];
const e={type:spec.type,name:t.name,x:pos.x,y:pos.y,vx:0,vy:0,r:t.r*(spec.elite?1.25:1),
hp:t.hp*scale*(spec.elite?3.4:1),dmg:t.dmg*scale*(spec.elite?1.45:1),spd:t.spd*rand(.9,1.1)*(spec.elite?1.12:1),
range:t.range,robe:t.robe,weapon:t.weapon,def:t.def||0,xp:t.xp*(spec.elite?6:1),elite:!!spec.elite,
affix:spec.elite?choice(["疾風","鐵壁","嗜血","毒霧"]):null,
posture:(t.hp*.9)*(spec.elite?2.2:1),postureT:0,exhausted:0,state:"chase",atkT:rand(.4,1.4),windup:0,windColor:null,
z:0,vz:0,stun:0,root:0,slow:0,poison:0,bleed:0,mark:0,armorBreak:0,vuln:0,flash:0,face:0,walkT:0};
e.maxHp=e.hp;e.maxPosture=e.posture;
if(e.affix==="疾風")e.spd*=1.35; if(e.affix==="鐵壁"){e.def+=12;e.maxPosture*=1.6;e.posture=e.maxPosture;}
if(e.elite)toast(`精英 <b>${e.affix} · ${e.name}</b> 現身，擊敗必掉兵器！`);
G.enemies.push(e);return e;
}

/* ================= HUD ================= */
function updateHud(){
if(!G)return;const p=G.player,{inst,def}=curWeapon(),other=otherInst(),st=styleInfo();
$("#hudLv").textContent="Lv."+G.level;
$("#weaponLine").innerHTML=`<b>${inst.name}</b>（${PATHS[def.path].name}${def.rhythm}）⇄ ${other?other.name:"—"}${G.sect.id==="tang"?" · 針 "+Math.floor(p.needles):""}`;
$("#styleLine").textContent=st.active?`流派「${st.name}」：${st.bonus}`:`${st.name}：${st.bonus}`;
$("#hpFill").style.width=clamp(p.hp/maxHp()*100,0,100)+"%";
$("#hpTxt").textContent=`氣血 ${Math.ceil(p.hp)} / ${maxHp()}`;
$("#mpFill").style.width=clamp(p.inner/maxInner()*100,0,100)+"%";
$("#mpTxt").textContent=`內力 ${Math.floor(p.inner)} / ${maxInner()}`;
const postMax=100+xinfaVal("posture");
$("#postureFill").style.width=clamp(p.posture/postMax*100,0,100)+"%";
$("#postureTxt").textContent=`架勢 ${Math.ceil(p.posture)}`;
const resName=PATHS[def.path].res;
$("#flowFill").style.width=(G.flowFull>0?100:(G.flow[def.path]||0))+"%";
$("#flowTxt").textContent=G.flowFull>0?`${resName}滿溢 ${G.flowFull.toFixed(1)}s`:`${resName} ${Math.floor(G.flow[def.path]||0)} / 100`;
$("#jingqiFill").style.width=G.jingqi+"%";
$("#jingqiTxt").textContent=`精氣 ${Math.floor(G.jingqi)}（奇術 Z/X：${G.qishuEq.map(id=>QISHU.find(q=>q.id===id).name).join("、")}）`;
$("#xpFill").style.width=clamp(G.xp/G.xpNext*100,0,100)+"%";
$("#areaName").textContent=AREAS[G.areaIdx].name;
$("#waveLine").textContent=`第 ${Math.max(1,G.wave)} 陣${G.wave>0&&G.wave%3===0?" · 高手戰":""}`;
$("#resLine").textContent=`銀兩 ${G.gold} · 斬敵 ${G.kills}`;
$("#potionNm").textContent=`金創藥 ×${G.potions}`;
const badge=$("#meridianBadge");badge.textContent=G.meridianPts;badge.style.display=G.meridianPts>0?"grid":"none";
const mn=$("#martialNm");if(mn)mn.textContent=def.martial;
const sn=$("#swapNm");if(sn)sn.textContent="易武·"+(other?WBY[other.wid].name:"");
if(G.bossRef&&G.bossRef.hp>0){$("#bossHud").style.display="block";$("#bossName").textContent=G.bossRef.name;
$("#bossFill").style.width=clamp(G.bossRef.hp/G.bossRef.maxHp*100,0,100)+"%";}
else $("#bossHud").style.display="none";
}
function usePotion(){
if(!G||G.dead||G.paused)return;const p=G.player;
if(G.potions<=0){toast("金創藥已用盡——兵器庫可購置。");return;}
if(p.hp>=maxHp()){toast("氣血充盈，無需服藥。");return;}
G.potions--;p.hp=Math.min(maxHp(),p.hp+maxHp()*.42);
burst(p.x,p.y,"#9fd8ae",16,120);floater(p.x,p.y-40,"+"+Math.round(maxHp()*.42),"#9fd8ae",18);updateHud();
}

/* ================= 解鎖：偷師 / 探索 / 擊敗高手 ================= */
function unlockReward(source){
const lockedX=XINFA.filter(x=>!G.xinfaOwned.includes(x.id));
const lockedQ=QISHU.filter(q=>!G.qishuOwned.includes(q.id));
const pool=[];
if(lockedX.length)pool.push("xinfa");if(lockedQ.length)pool.push("qishu");pool.push("weapon");
const kind=choice(pool);
if(kind==="xinfa"){const x=choice(lockedX);G.xinfaOwned.push(x.id);
toast(`${source}：習得心法 <b>「${x.name}」</b>——到「構築」欄裝備（最多 4 個）。`);banner("習得心法",x.name);}
else if(kind==="qishu"){const q=choice(lockedQ);G.qishuOwned.push(q.id);
toast(`${source}：習得奇術 <b>「${q.name}」</b>——到「構築」欄裝備，耗精氣施展。`);banner("習得奇術",q.name);}
else{const unowned=WEAPONS.filter(w=>!G.inventory.some(i=>i.wid===w.id));
const w=unowned.length?choice(unowned):choice(WEAPONS);
const inst=makeWeapon(w.id,rollRarity(.08));G.inventory.push(inst);
toast(`${source}：獲得兵器 <b class="rar-${inst.rarity}">${inst.name}</b>，可在兵器庫裝為主/副武學。`);
banner("得兵器",inst.name);}
updateHud();
}

/* ================= 三層構築面板 ================= */
function openBuildBase(){
if(!G)return;G.paused=true;const st=styleInfo();
const main=WBY[G.inventory.find(i=>i.uid===G.equippedUid).wid],sub=WBY[G.inventory.find(i=>i.uid===G.subUid).wid];
openModal(modalHead("三層構築","武學（雙武器）+ 心法（被動）+ 奇術（工具技）——身分由武學組合定義")+
`<div class="build-sec"><h4>壹 · 雙武學與流派</h4>
<p style="font-size:14px;line-height:1.85;margin:0">主武學：<b>${main.name}</b>（${PATHS[main.path].name}·${main.rhythm}武學「${main.martial}」）　副武學：<b>${sub.name}</b>（${PATHS[sub.path].name}·${sub.rhythm}武學「${sub.martial}」）<br>
目前流派：<b style="color:var(--red-d)">${st.name}</b>——${st.bonus}<br>
<small style="color:var(--ink2)">四種勁路：鋒銳（刀劍鉞鐧）、重勢（斧錘戟槊鏜）、疾影（槍鉤抓拐棒）、柔控（叉棍鞭流星）。同勁路雙武學成流派並有聯動與專屬派生；換裝在兵器庫進行。</small></p></div>
<div class="build-sec"><h4>貳 · 心法（已裝 ${G.xinfaEq.length}/4）</h4>
<div class="chip-row">${XINFA.map(x=>{const owned=G.xinfaOwned.includes(x.id),on=G.xinfaEq.includes(x.id);
return `<button class="chip ${on?"on":""} ${owned?"":"locked"}" data-xinfa="${x.id}" ${owned?"":"disabled"}>
<b>${x.name}</b>${x.path?``:""}${on?" · 已裝":""}<small>${owned?x.desc:"尚未習得——探索秘境石碑、擊敗精英/Boss 偷師習得"}</small></button>`;}).join("")}</div>
<small style="color:var(--ink2)">心法與當前武學勁路匹配時全效，否則只發揮一半。</small></div>
<div class="build-sec"><h4>參 · 奇術（Z / X 施展，耗精氣）</h4>
<div class="chip-row">${QISHU.map(q=>{const owned=G.qishuOwned.includes(q.id),slot=G.qishuEq.indexOf(q.id);
return `<button class="chip ${slot>=0?"on":""} ${owned?"":"locked"}" data-qishu="${q.id}" ${owned?"":"disabled"}>
<b>${q.name}</b>${slot>=0?` · ${slot===0?"Z":"X"} 槽`:""}<small>${owned?q.desc+`（精氣 ${q.cost}）`:"尚未習得——探索秘境或擊敗高手習得"}</small></button>`;}).join("")}</div>
<small style="color:var(--ink2)">點選奇術將其裝入 Z 槽，原 Z 槽移至 X 槽。</small></div>
<div class="build-sec"><h4>輔助</h4>
<div class="toggle-row"><span>輔助卸勢（紅/金光攻擊前慢動作提示）</span>
<button class="small-btn ${G.assistDeflect?"red":""}" id="assistToggle">${G.assistDeflect?"開啟中":"已關閉"}</button></div></div>`);
document.querySelectorAll("[data-xinfa]").forEach(b=>b.onclick=()=>{
const id=b.dataset.xinfa,i=G.xinfaEq.indexOf(id);
if(i>=0)G.xinfaEq.splice(i,1);
else if(G.xinfaEq.length>=4){toast("心法最多裝備 4 個，先卸下一個。");return;}
else G.xinfaEq.push(id);
updateHud();openBuild();});
document.querySelectorAll("[data-qishu]").forEach(b=>b.onclick=()=>{
const id=b.dataset.qishu;if(G.qishuEq.includes(id))return;
G.qishuEq=[id,G.qishuEq[0]];updateHud();openBuild();});
$("#assistToggle").onclick=()=>{G.assistDeflect=!G.assistDeflect;openBuild();};
}
$("#buildBtn").onclick=()=>openBuild(); /* 延遲解析：覆寫版 openBuild 定義於後段 script */

/* ================= 覆寫：圖鑑（含勁路/武學）與兵器庫（主/副裝備） ================= */
function openCodex(highlight){
if(G)G.paused=true;
const owned={};let mainWid=null,subWid=null;
if(G){G.inventory.forEach(i=>owned[i.wid]=(owned[i.wid]||0)+1);
mainWid=G.inventory.find(i=>i.uid===G.equippedUid).wid;
subWid=G.inventory.find(i=>i.uid===G.subUid).wid;}
openModal(modalHead("十八般武器圖鑑","每把武器都是一套武學：勁路、輕/重節奏、距離扇形、專屬武學技與特殊模組各異")+
`<div class="codex-grid">${WEAPONS.map(w=>`
<div class="codex-card ${owned[w.id]?"owned":""} ${mainWid===w.id||subWid===w.id?"equipped":""}" ${highlight===w.id?'style="outline:3px solid #b3392b"':""}>
${mainWid===w.id?'<span class="tag eq">主武學</span>':subWid===w.id?'<span class="tag eq">副武學</span>':owned[w.id]?`<span class="tag">持有 ×${owned[w.id]}</span>`:""}
<div class="head"><span class="glyph">${w.name}</span><div><h4>${w.name}</h4><div class="cat">${w.cat} · ${PATHS[w.path].name}勁路 · ${w.rhythm}武學</div></div></div>
<p>${w.desc}</p>${weaponStatHtml(w)}
<div class="spec-line"><b>武學技「${w.martial}」</b> ${w.martialDesc}<br><b>「${w.specName}」</b> ${specDesc(w)}</div>
</div>`).join("")}</div>`);
if(highlight){const el=document.querySelector(".codex-card[style]");if(el)el.scrollIntoView({block:"center"});}
}
function openWeapons(){
if(!G)return;G.paused=true;const st=styleInfo();
const rows=[...G.inventory].sort((a,b)=>b.rarity-a.rarity).map(inst=>{
const def=WBY[inst.wid],isMain=inst.uid===G.equippedUid,isSub=inst.uid===G.subUid;
const dps=(G.sect.dmg*def.dmg*RARITY[inst.rarity].m/def.cd).toFixed(0);
return `<div class="inv-row ${isMain||isSub?"equipped":""}">
<span class="glyph">${def.name}</span>
<div class="info"><b class="rar-${inst.rarity}">${inst.name}</b> <small>${isMastery(def.id)?" · 門派擅長":""}${isMain?" · 主武學":isSub?" · 副武學":""}</small>
<div>${def.cat} · 距離 ${def.range} · 扇形 ${def.arc}° · 攻速 ${(1/def.cd).toFixed(1)}/秒 · DPS ${dps}<br>武學技「${def.martial}」${def.martialDesc}；「${def.specName}」${specDesc(def)}<br>插槽 ${socketSummary(inst)}${inst.trait?" · 神兵特性「"+TRAIT_NAME[inst.trait]+"」":""}</div></div>
${isMain?"":`<button class="small-btn red" data-eqmain="${inst.uid}">裝為主</button>`}
${isSub?"":`<button class="small-btn" data-eqsub="${inst.uid}">裝為副</button>`}
${isMain||isSub?"":`<button class="small-btn" data-sell="${inst.uid}">出售 ${18+inst.rarity*22} 兩</button>`}
</div>`;}).join("");
openModal(modalHead("兵器庫",`銀兩 ${G.gold} · 目前流派「${st.name}」——同勁路雙武學成流派，混搭無聯動`)+rows+
`<div class="shop-row">
<button class="small-btn" id="buyWeapon" ${G.gold<90?"disabled":""}>向鐵匠購兵器（90 兩）</button>
<button class="small-btn" id="buyPotion" ${G.gold<35?"disabled":""}>購金創藥（35 兩）</button>
<button class="small-btn" id="openBuildBtn">三層構築（心法/奇術）</button>
</div>
<p style="font-size:13px;color:var(--ink2);line-height:1.8">裝備：${G.gearNames.join("、")||"布衣"}（護甲 ${G.gear.def} · 傷害 +${Math.round(G.gear.dmgPct*100)}% · 移速 +${Math.round(G.gear.speedPct*100)}% · 暴擊 +${Math.round(G.gear.crit*100)}%）<br>精英與 Boss 必掉兵器並可偷師習得心法/奇術；場上秘境石碑亦可探索解鎖。</p>`);
const afterEquip=()=>{const s2=styleInfo();toast(`雙武學更新——流派「<b>${s2.name}</b>」${s2.active?"聯動生效！":"（混搭，無聯動）"}`);updateHud();openWeapons();};
document.querySelectorAll("[data-eqmain]").forEach(b=>b.onclick=()=>{const uid=+b.dataset.eqmain;
if(uid===G.subUid)G.subUid=G.equippedUid;G.equippedUid=uid;G.activeSlot=0;afterEquip();});
document.querySelectorAll("[data-eqsub]").forEach(b=>b.onclick=()=>{const uid=+b.dataset.eqsub;
if(uid===G.equippedUid)G.equippedUid=G.subUid;G.subUid=uid;afterEquip();});
document.querySelectorAll("[data-sell]").forEach(b=>b.onclick=()=>{const inst=G.inventory.find(i=>i.uid===+b.dataset.sell);
G.gold+=18+inst.rarity*22;G.inventory=G.inventory.filter(i=>i.uid!==inst.uid);updateHud();openWeapons();});
const bw=$("#buyWeapon");if(bw)bw.onclick=()=>{if(G.gold<90)return;G.gold-=90;
const unowned=WEAPONS.filter(w=>!G.inventory.some(i=>i.wid===w.id));
const w=unowned.length&&Math.random()<.75?choice(unowned):choice(WEAPONS);
const inst=makeWeapon(w.id,rollRarity(.04));G.inventory.push(inst);
toast(`購得 <b class="rar-${inst.rarity}">${inst.name}</b>`);updateHud();openWeapons();};
const bp=$("#buyPotion");if(bp)bp.onclick=()=>{if(G.gold<35)return;G.gold-=35;G.potions++;updateHud();openWeapons();};
$("#openBuildBtn").onclick=()=>openBuild();
}
$("#weaponsBtn").onclick=openWeapons;
$("#codexBtn").onclick=()=>openCodex();
