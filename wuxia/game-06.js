/* ================= 遊戲更新 ================= */
function update(dt){
G.time+=dt;const p=G.player;
/* 波次 */
if(G.waveState==="intro"||G.waveState==="rest"){
G.waveT-=dt;if(G.waveT<=0)nextWave();
}else if(G.waveState==="fighting"){
if(G.spawnQueue.length){G.spawnT-=dt;
if(G.spawnT<=0){spawnEnemy(G.spawnQueue.shift());G.spawnT=G.wave%3===0?.9:.55;}}
else if(!G.enemies.some(e=>e.hp>0)&&!p.dead){
G.waveState="rest";G.waveT=3.2;const reward=30+G.wave*8;G.gold+=reward;
p.hp=Math.min(maxHp(),p.hp+maxHp()*.12);
banner("此陣已破",`賞銀 ${reward} 兩 · 氣血回復 · 下一陣將至`);
updateHud();
}
}
/* 玩家移動 */
let mx=0,my=0;
if(input.keys["KeyA"]||input.keys["ArrowLeft"])mx-=1;
if(input.keys["KeyD"]||input.keys["ArrowRight"])mx+=1;
if(input.keys["KeyW"]||input.keys["ArrowUp"])my-=1;
if(input.keys["KeyS"]||input.keys["ArrowDown"])my+=1;
if(input.joyActive){mx=input.joyX;my=input.joyY;}
const ml=Math.hypot(mx,my);
if(ml>.12&&p.stagger<=0&&!p.dead){
const sp=effSpeed()*(p.blocking?.38:1)*(G.heavyCharge?.4:1);
p.x+=mx/Math.max(1,ml)*sp*dt;p.y+=my/Math.max(1,ml)*sp*dt;
p.walkT+=dt*9;
if(G.time-input.mouseAimT>=4&&!nearestEnemy(300))p.face=Math.atan2(my,mx);
}
p.x=clamp(p.x+p.vx*dt,36,WORLD.w-36);p.y=clamp(p.y+p.vy*dt,36,WORLD.h-36);
p.vx*=Math.pow(.0018,dt);p.vy*=Math.pow(.0018,dt);
if(input.atkHeld)lightAttack();
/* 計時器 */
p.atkCd-=dt;p.invuln-=dt;p.swingT-=dt;p.hurtT-=dt;p.stagger-=dt;p.deflectT-=dt;p.comboT-=dt;
G.cds=G.cds.map(c=>Math.max(0,c-dt));
G.martialCd=Math.max(0,G.martialCd-dt);G.swapCd=Math.max(0,G.swapCd-dt);
G.deriveWindow-=dt;G.perceptWindow-=dt;
G.qishuCds=G.qishuCds.map(c=>Math.max(0,c-dt));
Object.keys(G.buffs).forEach(k=>G.buffs[k]=Math.max(0,G.buffs[k]-dt));
if(G.flowFull>0){G.flowFull-=dt;
if(G.flowPath==="rou")G.enemies.forEach(e=>{if(dist(p,e)<190)e.slow=Math.max(e.slow,.3);});}
if(G.charge){G.charge.t+=dt;if(G.charge.t>=1.3)releaseBladeCharge();}
if(G.heavyCharge){G.heavyCharge.t+=dt*(1+((G.supportFlags||{}).chargeRate||0));if(G.heavyCharge.t>=1)releaseHeavy();}
if(G.sect.id==="fist"&&p.qingCharges<2){p.qingRecharge+=dt;
if(p.qingRecharge>=2.6){p.qingRecharge=0;p.qingCharges++;}}
if(G.sect.id==="tang"){p.needleT+=dt;if(p.needleT>.55){p.needleT=0;p.needles=Math.min(21,p.needles+1);}}
p.inner=Math.min(maxInner(),p.inner+dt*(7+meridianLv("shaoyin")*2)*(1+xinfaVal("innerRegen")));
const postMax=100+xinfaVal("posture");
if(!p.blocking&&p.stagger<=0)p.posture=Math.min(postMax,p.posture+dt*16*(1+xinfaVal("postureRegen")));
if(p.stagger>0&&p.posture<=0)p.posture=Math.min(postMax,dt*30+p.posture);
G.jingqi=clamp(G.jingqi+dt*2.2,0,100);
if(G.comboTimer>0){G.comboTimer-=dt;if(G.comboTimer<=0)G.combo=0;}
if(G.buffs.spin>0){G.spinTick=(G.spinTick||0)-dt;deflectProjectiles();
if(G.spinTick<=0){G.spinTick=.34;aoeHit(p.x,p.y,132,.62,{knock:190,posture:20});}}
/* 待執行招式 */
G.pending=G.pending.filter(o=>{o.t-=dt;if(o.t<=0){o.fn();return false;}return true;});
/* 敵人 */
G.enemies=G.enemies.filter(e=>e.hp>0);
G.enemies.forEach(e=>updateEnemy(e,dt));
/* 分身 */
G.decoys=G.decoys.filter(d=>{d.t-=dt;
if(d.t<=0){aoeHit(d.x,d.y,130,1.5,{posture:40,knock:300});burst(d.x,d.y,"#3d4a6b",26,260);return false;}
return true;});
/* 投射物 */
G.projs=G.projs.filter(pr=>updateProj(pr,dt));
/* 區域 */
G.zones=G.zones.filter(z=>{z.t-=dt;z.tick-=dt;
if(z.tick<=0){z.tick=.5;
G.enemies.slice().forEach(e=>{if(e.hp<=0||Math.hypot(e.x-z.x,e.y-z.y)>z.r+e.r)return;
if(z.kind==="poison"){e.poison=Math.max(e.poison,3);hitEnemy(e,skillDmg(.34),{noCrit:true});}
else{e.slow=Math.max(e.slow,.8);hitEnemy(e,skillDmg(.4),{posture:16,noCrit:true});}});}
return z.t>0;});
/* 掉落拾取 */
G.drops=G.drops.filter(d=>{d.t+=dt;const dd=dist(p,d);
if(dd<130){d.x+=(p.x-d.x)*dt*7;d.y+=(p.y-d.y)*dt*7;}
if(dd<38){pickup(d);return false;}return d.t<40;});
/* 秘境石碑探索 */
G.shrines.forEach(s=>{if(s.done)return;
if(dist(p,s)<76){s.channel+=dt;
if(s.channel>=2){s.done=true;unlockReward("探索秘境石碑");}}
else s.channel=Math.max(0,s.channel-dt*2);});
/* 粒子與飄字 */
G.particles=G.particles.filter(o=>{o.t-=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=Math.pow(.02,dt);o.vy*=Math.pow(.02,dt);return o.t>0;});
G.floaters=G.floaters.filter(o=>{o.t-=dt;o.y-=42*dt;return o.t>0;});
G.shake=Math.max(0,G.shake-dt*26);
/* 輔助卸勢慢動作 */
updateAssist();
/* 相機 */
const vw=innerWidth,vh=innerHeight;
G.cam.x+= (clamp(p.x,vw/2,WORLD.w-vw/2)-G.cam.x)*Math.min(1,dt*6);
G.cam.y+= (clamp(p.y,vh/2,WORLD.h-vh/2)-G.cam.y)*Math.min(1,dt*6);
if(vw>=WORLD.w)G.cam.x=WORLD.w/2;if(vh>=WORLD.h)G.cam.y=WORLD.h/2;
updateSkillBar();updateHud();
}
function pickup(d){
if(d.kind==="weapon"){G.inventory.push(d.data);
toast(`拾得兵器 <b class="rar-${d.data.rarity}">${d.data.name}</b>——兵器庫可裝為主/副武學。`);}
else if(d.kind==="potion"){G.potions++;toast("拾得 <b>金創藥</b> ×1");}
else if(d.kind==="gear"){d.data.apply();G.gearNames.push(d.data.name);
toast(`裝備 <b>${d.data.name}</b>——${d.data.desc}。`);}
updateHud();
}
function updateAssist(){
const p=G.player;let danger=null;
G.enemies.forEach(e=>{if(e.windup>0&&e.windup<.5&&(e.windColor==="red"||e.windColor==="gold")){
const reach=ENEMY_TYPES[e.type]&&ENEMY_TYPES[e.type].ranged?999:e.range+70;
if(dist(p,e)<reach)danger=e;}});
const prompt=$("#deflectPrompt");
if(danger&&G.assistDeflect&&!p.dead){
G.timeScale=.34;prompt.style.display="block";
const gold=danger.windColor==="gold";
$("#deflectBig").textContent=gold?"金光！只能閃避":"紅光！卸勢";
$("#deflectBig").style.color=gold?"#ffd76a":"#ff8a70";
$("#deflectSmall").textContent=gold?"輕功 / 閃步離開攻擊範圍":"點按 Shift 或「卸」鍵卸勢，或輕功閃避";
}else{G.timeScale=1;prompt.style.display="none";}
}
function updateEnemy(e,dt){
const p=G.player;
e.flash-=dt;e.stun-=dt;e.root-=dt;e.slow-=dt;e.vuln-=dt;e.mark-=dt;
if(e.poison>0){e.poison-=dt;e.hp-=skillDmg(.30)*dt*2;if(Math.random()<dt*6)burst(e.x,e.y,"#6fae8e",2,60);
if(e.hp<=0){killEnemy(e);return;}}
if(e.bleed>0){e.bleed-=dt;e.hp-=skillDmg(.22)*dt*2;if(e.hp<=0){killEnemy(e);return;}}
  if(e.burn>0){e.burn-=dt;e.hp-=skillDmg(.34)*dt*2;if(Math.random()<dt*8)burst(e.x,e.y,"#e0654a",2,70);if(e.hp<=0){killEnemy(e);return;}}
if(e.z>0||e.vz>0){e.z+=e.vz*dt;e.vz-=1500*dt;if(e.z<=0){e.z=0;e.vz=0;burst(e.x,e.y,"#c9b18c",8,120);}}
if(e.exhausted>0){e.exhausted-=dt;
if(e.exhausted<=0)e.posture=e.maxPosture*.55;
e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=Math.pow(.001,dt);e.vy*=Math.pow(.001,dt);return;}
if(e.postureT>0)e.postureT-=dt;
else e.posture=Math.min(e.maxPosture,e.posture+dt*e.maxPosture*.05);
if(e.affix==="毒霧"&&dist(p,e)<110&&Math.random()<dt*2)damagePlayer(4,{color:"normal"});
/* 目標：分身優先 */
let tx=p.x,ty=p.y;
if(G.decoys.length){tx=G.decoys[0].x;ty=G.decoys[0].y;}
const d=Math.hypot(tx-e.x,ty-e.y),a=Math.atan2(ty-e.y,tx-e.x);
e.face=a;
const ranged=ENEMY_TYPES[e.type]&&ENEMY_TYPES[e.type].ranged;
/* 出招前搖 */
if(e.windup>0){
e.windup-=dt;e.windDir=a;
if(e.windup<=0)enemyStrike(e,ranged);
return;
}
e.atkT-=dt;
if(e.stun>0||e.root>0||e.z>0){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=Math.pow(.001,dt);e.vy*=Math.pow(.001,dt);return;}
const wantDist=ranged?270:e.range*.82;
const spd=e.spd*(e.slow>0?.45:1)*(G.buffs.stealth>0?.55:1);
if(d>wantDist+8){e.x+=Math.cos(a)*spd*dt;e.y+=Math.sin(a)*spd*dt;e.walkT+=dt*8;}
else if(ranged&&d<170){e.x-=Math.cos(a)*spd*.8*dt;e.y-=Math.sin(a)*spd*.8*dt;e.walkT+=dt*8;}
/* 分離 */
G.enemies.forEach(o=>{if(o!==e&&o.hp>0){const dd=dist(e,o);
if(dd<e.r+o.r&&dd>0){e.x+=(e.x-o.x)/dd*40*dt;e.y+=(e.y-o.y)/dd*40*dt;}}});
e.x=clamp(e.x+e.vx*dt,36,WORLD.w-36);e.y=clamp(e.y+e.vy*dt,36,WORLD.h-36);
e.vx*=Math.pow(.0018,dt);e.vy*=Math.pow(.0018,dt);
/* 發動攻擊 */
const inRange=ranged?d<e.range:d<e.range+34;
if(inRange&&e.atkT<=0){
e.atkT=ranged?rand(1.7,2.4):rand(1.05,1.6);
const roll=Math.random();
if(e.boss)e.windColor=roll<.3?"gold":roll<.72?"red":"normal";
else if(e.elite)e.windColor=roll<.12?"gold":roll<.48?"red":"normal";
else if(e.type==="assassin"||e.type==="monk")e.windColor=roll<.3?"red":"normal";
else e.windColor=roll<.13?"red":"normal";
e.windup=e.windColor==="gold"?.82:e.windColor==="red"?.68:.52;
e.windDir=a;
}
/* Boss 特殊招式 */
if(e.boss){e.abilityT-=dt;
if(e.abilityT<=0){e.abilityT=rand(4.2,6);bossAbility(e);}}
}
function enemyStrike(e,ranged){
const p=G.player,color=e.windColor;e.windColor=null;
if(ranged){
const a=Math.atan2(p.y-e.y,p.x-e.x);
spawnProj({x:e.x,y:e.y-10,vx:Math.cos(a)*430,vy:Math.sin(a)*430,r:6,life:1.5,
dmg:e.dmg,kind:e.type==="cultist"?"poison":"arrow",friendly:false,color,attacker:e});
return;
}
e.swingT=.22;
const d=dist(p,e),a=Math.atan2(p.y-e.y,p.x-e.x);
if(d<e.range+52&&Math.abs(angDiff(a,e.windDir))<1.25){
const res=damagePlayer(e.dmg,{color,attacker:e,knockAngle:a});
if(res==="hit"&&e.affix==="嗜血")e.hp=Math.min(e.maxHp,e.hp+e.dmg*.8);
}
}
function bossAbility(e){
const p=G.player,roll=Math.random();
if(roll<.3){ /* 衝鋒（金光預警） */
floater(e.x,e.y-70,"衝鋒預警！","#ffd76a",20);
const a=Math.atan2(p.y-e.y,p.x-e.x);
G.pending.push({t:.75,fn:()=>{if(e.hp<=0||e.exhausted>0)return;
e.vx+=Math.cos(a)*950;e.vy+=Math.sin(a)*950;
G.pending.push({t:.28,fn:()=>{if(dist(p,e)<95)damagePlayer(e.dmg*1.5,{color:"gold",attacker:e,knockAngle:a});}});
}});
}else if(roll<.55){ /* 旋風斬 */
floater(e.x,e.y-70,"旋風斬！","#ff8a70",20);
G.pending.push({t:.55,fn:()=>{if(e.hp<=0)return;
burst(e.x,e.y,"#c94a38",30,300);
if(dist(p,e)<175)damagePlayer(e.dmg*1.25,{color:"red",attacker:e,knockAngle:Math.atan2(p.y-e.y,p.x-e.x)});}});
}else if(roll<.78){ /* 召喚 */
floater(e.x,e.y-70,"喚來手下！","#e8cf96",18);
for(let i=0;i<2;i++){const m=spawnEnemy({type:choice(["bandit","spearman","assassin"])});
m.x=clamp(e.x+rand(-90,90),50,WORLD.w-50);m.y=clamp(e.y+rand(-70,70),50,WORLD.h-50);}
}else{ /* 暗器新星 */
floater(e.x,e.y-70,"暗器四射！","#ff8a70",20);
for(let i=0;i<12;i++){const a=i/12*Math.PI*2;
spawnProj({x:e.x,y:e.y,vx:Math.cos(a)*330,vy:Math.sin(a)*330,r:6,life:1.3,
dmg:e.dmg*.7,kind:"needle",friendly:false,color:"red",attacker:e});}
}
}
function updateProjBase(pr,dt){
pr.t+=dt;pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;
if(pr.t>pr.life||pr.x<10||pr.x>WORLD.w-10||pr.y<10||pr.y>WORLD.h-10)return false;
const p=G.player;
if(pr.friendly){
let alive=true;
G.enemies.slice().forEach(e=>{if(e.hp<=0||pr.hitSet.has(e))return;
if(Math.hypot(e.x-pr.x,e.y-pr.y)<e.r+pr.r){
pr.hitSet.add(e);
hitEnemy(e,pr.dmg,{knock:140,knockAngle:Math.atan2(pr.vy,pr.vx),posture:pr.posture||12});
if(pr.mark)e.mark=6;
if(pr.poison)e.poison=Math.max(e.poison,pr.poison);
if(!pr.pierce)alive=false;
}});
return alive;
}else{
if(Math.hypot(p.x-pr.x,p.y-pr.y)<p.r+pr.r){
damagePlayer(pr.dmg,{color:pr.color||"normal",attacker:pr.attacker,knockAngle:Math.atan2(pr.vy,pr.vx)});
return false;
}
return true;
}
}
function updateSkillBar(){
const sect=G.sect;
document.querySelectorAll("[data-skill]").forEach(b=>{
const i=+b.dataset.skill,sk=i<4?sect.skills[i]:sect.qing;
const cd=G.cds[i],ov=b.querySelector(".cdov"),txt=b.querySelector(".cdtxt");
if(i===4&&sect.id==="fist"){
ov.style.height=(G.player.qingCharges>=2?0:G.player.qingCharges===1?50:100)+"%";
txt.style.display="grid";txt.textContent="×"+G.player.qingCharges;txt.style.fontSize="14px";
}else if(cd>0){ov.style.height=clamp(cd/sk.cd*100,0,100)+"%";
txt.style.display="grid";txt.textContent=cd.toFixed(1);}
else{ov.style.height="0%";txt.style.display="none";}
b.classList.toggle("no-mp",G.player.inner<sk.cost);
});
const deriveBtn=$("#deriveBtn");
if(deriveBtn){
const exhaustedNear=G.enemies.some(e=>e.hp>0&&e.exhausted>0&&dist(G.player,e)<170);
deriveBtn.classList.toggle("ready",!exhaustedNear&&(G.deriveWindow>0||G.perceptWindow>0));
deriveBtn.classList.toggle("execute-ready",exhaustedNear);
$("#deriveNm").textContent=exhaustedNear?"處決！":G.perceptWindow>0?"感知反制":G.deriveWindow>0?"派生追擊":"派生";
}
const mb=$("#martialBtn");if(mb)mb.style.opacity=G.martialCd>0?.45:1;
const sb=$("#swapBtn");if(sb)sb.style.opacity=G.swapCd>0?.45:1;
const bb=$("#blockBtn");if(bb)bb.style.borderColor=G.player.blocking?"#7fd8b8":"";
updateGemBar();
  const combo=$("#comboHud");
if(G.combo>=3){combo.style.display="block";$("#comboNum").textContent=G.combo;}
else combo.style.display="none";
}
