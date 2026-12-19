/* ================= 招式位移規則 =================
   招式執行期間，方向鍵/搖桿不產生位移（橫向與深度帶皆然）：位移只能來自
   招式自身定義的位移量（前踏/突進/後躍/升空等 dashBelt 與 vx/vy 衝量，
   照常生效）。方向輸入在招式中只作搓招/取消緩衝與朝向預判（連段層照常
   記錄方向邊緣，不受此鎖影響）。
   例外僅限明確設計：蓄力可移動詞條（蓄力移形訣/裝備詞條）生效時可走位
   蓄力；邊攻擊邊移動詞條（邊戰移形訣/裝備詞條）生效時全攻擊招式執行與
   後搖期間可方向移動（蓄力期間不生效，兩者區分）；長風心訣 Lv.10 旋槍
   連舞可移動施展；空中招式保留三成空中控制；
   衝刺攻擊的衝刺動量屬招式位移（dashBelt 前送）；易武/跳躍/格擋架勢/
   脫手維持與狀態類非攻擊招式本身可移動（其施放後搖仍鎖）。 */
function playerMoveLock(){
  if(!G||!G.player)return 1;
  const p=G.player;
  let factor=1,reason="free";
  const charging=!!(G.heavyCharge||G.charge||G._grLightCharge||
    (typeof KG!=="undefined"&&KG.lightCharge));
  if(charging){
    /* cfStats 在蓄力詞條 IIFE 內，須走驗證掛鉤取得（舊寫法 typeof 永遠 undefined，
       蓄力移動從未生效）；factor 即蓄力移動速度比例（常速的 50%→85%） */
    const cm=(window.WUXIA_CHARGE_FLOAT&&WUXIA_CHARGE_FLOAT.stats().chargeMove)||0;
    if(cm>0){
      factor=Math.min(.85,cm);reason="chargeMove";
    }else if(G.heavyCharge&&typeof maCurArt==="function"&&
      typeof maXinfaLv==="function"&&maCurArt()&&
      maCurArt().id==="wumingQiang"&&maXinfaLv(maCurArt())>=10){
      factor=2.2;reason="xinfaSpinMove"; /* 抵銷蓄力 .4 慢速，接近常速 */
    }else{factor=0;reason="charging";}
  }else{
    const cs=(typeof comboEnsure==="function")?comboEnsure():null;
    const act=cs?cs.act:null;
    const inAct=act&&G.time<act.start+act.dur&&
      act.kind!=="swap"&&act.kind!=="jump";
    let lockReason=null;
    if(inAct)lockReason="act:"+act.kind;
    else if(p.swingT>0||p.atkCd>0)lockReason="recovery";
    else if(input.atkHeld&&!p.blocking)lockReason="lightHeld";
      /* 按住輕擊自動連打＝持續出招承諾，防連打滑步（格擋中輕擊不觸發，不鎖） */
    if(lockReason){
      factor=p.z>12?.3:0;reason=lockReason;
      /* 邊攻擊邊移動詞條（邊戰移形訣/裝備詞條「邊攻擊邊移動」）：全攻擊招式
         執行與後搖期間方向鍵/搖桿可移動（含深度換位），比例隨詞條數值/寶石
         等級量成長（取高＋溢出，上限 90%）；蓄力期間不生效，仍需蓄力移動
         詞條（兩者區分）。無詞條維持攻擊定身。閃避自身位移不疊加方向移動。 */
      if(!(inAct&&act.kind==="dodge")){
        const am=(window.WUXIA_CHARGE_FLOAT&&WUXIA_CHARGE_FLOAT.stats().atkMove)||0;
        if(am>factor){factor=Math.min(.9,am);reason="atkMove:"+lockReason;}
      }
    }
  }
  G._moveLock={factor,reason};
  return factor;
}
/* ================= 遊戲更新 ================= */
function update(dt){
G.time+=dt;const p=G.player;
/* 段落推進：打完一段開門，走向右側關門進入下一段 */
if(G.waveState==="intro"){
G.waveT-=dt;if(G.waveT<=0)nextWave();
}else if(G.waveState==="fighting"){
if(G.spawnQueue.length){G.spawnT-=dt;
if(G.spawnT<=0){spawnEnemy(G.spawnQueue.shift());G.spawnT=G.wave%3===0?.9:.55;}}
else if(!G.enemies.some(e=>e.hp>0)&&!p.dead){
G.waveState="advance";G.locked=false;const reward=30+G.wave*8;G.gold+=reward;
p.hp=Math.min(maxHp(),p.hp+maxHp()*.12);
G.chests.push({x:G.segRight-150,y:(BELT.top+BELT.bot)/2,opened:false});
banner("此段已清","賞銀 "+reward+" 兩 · 開寶箱後向右前進 ➜");
toast("前方道路已開——拾取掉落、探索石碑，走向右側關門<b>前進</b>。");
updateHud();
}
}else if(G.waveState==="advance"){
if(p.x>=G.gateX&&!p.dead)nextWave();
}
/* 玩家移動：A/D 橫向、W/S 深度換位（深度速度較慢，近大遠小由繪製處理） */
let mx=0,my=0;
if(input.keys["KeyA"]||input.keys["ArrowLeft"])mx-=1;
if(input.keys["KeyD"]||input.keys["ArrowRight"])mx+=1;
if(input.keys["KeyW"]||input.keys["ArrowUp"])my-=1;
if(input.keys["KeyS"]||input.keys["ArrowDown"])my+=1;
if(input.joyActive){mx=input.joyX;my=input.joyY;}
const moveLock=playerMoveLock(); /* 招式期間方向不位移（見 playerMoveLock） */
if(Math.abs(mx)>.14&&p.stagger<=0&&!p.dead){
const sp=effSpeed()*(p.blocking?.38:1)*(G.heavyCharge?(G._moveLock&&G._moveLock.reason==="chargeMove"?1:.4):1)*(p.z>10?1.06:1)*moveLock;
p.x+=mx*sp*dt;p.walkT+=dt*10*moveLock;
if(moveLock>=1&&!input.atkHeld&&p.swingT<=0){p.faceSign=signOf(mx);p.face=p.faceSign>0?0:Math.PI;}
}
if(Math.abs(my)>.14&&p.stagger<=0&&!p.dead){
const sp=effSpeed()*.52*(p.blocking?.4:1)*moveLock;
p.y+=my*sp*dt;p.walkT+=dt*6*moveLock;
}
p.x=clampStageX(p.x+p.vx*dt);p.y=beltY(p.y+p.vy*dt);
if(window.SKEL&&SKEL.applyDy)SKEL.applyDy(); /* 招式 dy 深度道位移（game-18） */
p.vx*=Math.pow(.0018,dt);p.vy*=Math.pow(.0018,dt);
/* 高度物理：跳躍/浮空/落下攻擊落地衝擊 */
if(p.z>0||p.vz>0){
const fallSpeed=-p.vz;
p.z+=p.vz*dt;p.vz-=1580*dt;
if(p.z<=0){p.z=0;
  const hard=p.fallAtk||fallSpeed>760;
  if(hard)fxStamp("heavy"); /* 落地衝擊是重擊小招：緞帶＋步法塵，不帶大場面 */
  burst(p.x,p.y,hard?"#e6d7b8":"#c9b18c",hard?12:8,hard?220:140);
  groundRing(p.x,p.y,hard?88:70,hard?"#ecd28a":"#c9b18c",hard?.5:.45,hard?3.4:2.6);
  dustPuff(p.x,p.y,hard?14:7,p.faceSign);
  if(hard){leafBlast(p.x,p.y,p.faceSign,6);
    spawnSwingFx(curWeapon().def,{kind:"heavy",power:.8,range:curWeapon().def.range+24});
    G.shake=Math.max(G.shake,7);G.hitstop=Math.max(G.hitstop,.05);
    aoeHit(p.x,p.y,132,1.05,{knock:340,posture:44,stun:.45,groundOnly:true});
    floater(p.x,p.y-52,"落地衝擊","#ecd28a",16);G.deriveWindow=Math.max(G.deriveWindow,1.1);}
  p.vz=0;p.jumps=0;p.fallAtk=false;p.airCombo=0;
}
}
if(input.atkHeld)lightAttack();
/* 計時器 */
p.atkCd-=dt;p.invuln-=dt;p.swingT-=dt;p.hurtT-=dt;p.stagger-=dt;p.deflectT-=dt;p.comboT-=dt;
G.dodgeCd=Math.max(0,(G.dodgeCd||0)-dt);
G.cds=G.cds.map(c=>Math.max(0,c-dt));
if(G.gemCds)Object.keys(G.gemCds).forEach(k=>G.gemCds[k]=Math.max(0,G.gemCds[k]-dt));
G.martialCd=Math.max(0,G.martialCd-dt);G.swapCd=Math.max(0,G.swapCd-dt);
G.deriveWindow-=dt;G.perceptWindow-=dt;G.dashWindow=Math.max(0,(G.dashWindow||0)-dt);
G.qishuCds=G.qishuCds.map(c=>Math.max(0,c-dt));
Object.keys(G.buffs).forEach(k=>G.buffs[k]=Math.max(0,G.buffs[k]-dt));
if(G.flowFull>0){G.flowFull-=dt;
if(G.flowPath==="rou")G.enemies.forEach(e=>{if(dist(p,e)<210)e.slow=Math.max(e.slow,.3);});}
if(G.charge){G.charge.t+=dt;if(G.charge.t>=1.3)releaseWeaponCharge();}
if(G.heavyCharge){G.heavyCharge.t+=dt*(1+((G.supportFlags||{}).chargeRate||0));if(G.heavyCharge.t>=1)releaseHeavy();}
if(G.sect.id==="fist"&&p.qingCharges<2){p.qingRecharge+=dt;
if(p.qingRecharge>=2.6){p.qingRecharge=0;p.qingCharges++;}}
p.inner=Math.min(maxInner(),p.inner+dt*(7+meridianLv("shaoyin")*2)*(1+xinfaVal("innerRegen")+((G.supportFlags||{}).innerRegen||0)));
const postMax=100+xinfaVal("posture");
if(!p.blocking&&p.stagger<=0)p.posture=Math.min(postMax,p.posture+dt*16*(1+xinfaVal("postureRegen"))*(G.sect.id==="staff"?1.5:1));
if(p.stagger>0&&p.posture<=0)p.posture=Math.min(postMax,dt*30+p.posture);
G.jingqi=clamp(G.jingqi+dt*2.2,0,100);
if(G.comboTimer>0){G.comboTimer-=dt;if(G.comboTimer<=0)G.combo=0;}
if(G.buffs.spin>0){G.spinTick=(G.spinTick||0)-dt;deflectProjectiles();
if(G.spinTick<=0){G.spinTick=.34;aoeHit(p.x,p.y,140,.62,{knock:200,posture:20});
airRing(p.x,p.y,p.z+58,132,weaponVfx(curWeapon().def).c,.42);}}
/* 待執行招式 */
G.pending=G.pending.filter(o=>{o.t-=dt;if(o.t<=0){o.fn();return false;}return true;});
/* 敵人 */
G.enemies=G.enemies.filter(e=>e.hp>0);
G.enemies.forEach(e=>updateEnemy(e,dt));
/* 分身 */
G.decoys=G.decoys.filter(d=>{d.t-=dt;
if(d.t<=0){aoeHit(d.x,d.y,140,1.5,{posture:40,knock:320});
groundRing(d.x,d.y,152,"#9a8ae0",.6,4.4);inkSplashFx(d.x,d.y,false);
burst(d.x,d.y,"#3d4a6b",20,260);return false;}
return true;});
/* 投射物 */
G.projs=G.projs.filter(pr=>updateProj(pr,dt));
/* 區域（腰帶橢圓） */
G.zones=G.zones.filter(z=>{z.t-=dt;z.tick-=dt;
if(Math.random()<dt*7)spawnMat(z.x+rand(-z.r,z.r)*.8,z.y+rand(-30,30),
  z.kind==="poison"?"mist":"petal",2,1,.55,z.kind==="poison"?"#6fae8e":"#e8cf96");
if(z.tick<=0){z.tick=.5;groundRing(z.x,z.y,z.r*.92,z.kind==="poison"?"#6fae8e":"#e8cf96",.55,2.6);
G.enemies.slice().forEach(e=>{if(e.hp<=0||Math.hypot(e.x-z.x,(e.y-z.y)*2.6)>z.r+e.r)return;
if(z.kind==="poison"){e.poison=Math.max(e.poison,3);hitEnemy(e,skillDmg(.34*(z.mult||1)),{noCrit:true,noHitstop:true});}
else{e.slow=Math.max(e.slow,.8);hitEnemy(e,skillDmg(.4*(z.mult||1)),{posture:16,noCrit:true,noHitstop:true});}});}
return z.t>0;});
/* 掉落拾取 */
G.drops=G.drops.filter(d=>{d.t+=dt;const dd=dist(p,d);
if(dd<150&&p.z<90){d.x+=(p.x-d.x)*dt*7;d.y+=(p.y-d.y)*dt*7;}
if(dd<42&&p.z<90){pickup(d);return false;}return d.t<40;});
/* 秘境石碑探索（偷師點） */
G.shrines.forEach(s2=>{if(s2.done)return;
if(dist(p,s2)<92&&p.z<60){s2.channel+=dt;
if(s2.channel>=2){s2.done=true;unlockReward("探索秘境石碑，偷師得藝");}}
else s2.channel=Math.max(0,s2.channel-dt*2);});
/* 寶箱 */
(G.chests||[]).forEach(c=>{if(c.opened)return;
if(dist(p,c)<66&&p.z<60){c.opened=true;openChest(c);}});
/* 粒子與飄字（z=高度；材質各有物理：塵土上浮擴散、落葉飄搖、墨滴墜落、火花飛濺） */
G.particles=G.particles.filter(o=>{o.t-=dt;
if(o.z===undefined)o.z=o.sword?230:46;
if(o.sword){o.z-=980*dt;} /* 劍雨自天而降 */
else if(o.ghost){/* 殘影原地消散 */}
else{const drag=o.kind==="dust"||o.kind==="mist"?.92:o.kind==="leaf"||o.kind==="petal"?.97:.995;
  o.vx=(o.vx||0)*Math.pow(drag,dt*8);o.vy=(o.vy||0)*Math.pow(drag,dt*8);
  o.x+=o.vx*dt+(o.kind==="leaf"||o.kind==="petal"?Math.sin(G.time*5+(o.seed||0))*34*dt:0);
  o.y=beltY(o.y+o.vy*dt);
  o.z+=(o.vz||0)*dt;
  o.vz=(o.vz||0)-900*(o.grav!=null?o.grav:.85)*dt;
  if(o.kind==="dust"||o.kind==="mist")o.r+=dt*13;
  if(o.kind==="leaf"||o.kind==="petal")o.vz=Math.max(o.vz,-58);
  if(o.rot!=null)o.rot+=(o.vr||0)*dt;
  if(o.z<0){o.z=0;o.vz*=-.32;o.vx*=.72;}}
return o.t>0;});
updateFx(dt);
G.floaters=G.floaters.filter(o=>{o.t-=dt;o.h=(o.h||90)+46*dt;return o.t>0;});
G.shake=Math.max(0,G.shake-dt*26);
/* 輔助卸勢慢動作 */
updateAssist();
/* 相機：橫向跟隨（段落比畫面窄時置中段落） */
const vw=innerWidth;
let camTarget=p.x+p.faceSign*36+(vw<640?58:0); /* 手機直式讓主角避開右側按鈕區 */
if(G.locked&&vw>= (G.segRight-G.segLeft)+160)camTarget=(G.segLeft+G.segRight)/2;
G.cam.x+=(Math.max(vw/2-60,camTarget)-G.cam.x)*Math.min(1,dt*5.2);
updateSkillBar();updateHud();
}
function openChest(c){
burst(c.x,c.y,"#e0b95c",30,260);
const roll=Math.random();
if(roll<.38){const inst=makeWeapon(choice(WEAPONS).id,rollRarity(.08));G.inventory.push(inst);
toast(`開啟寶箱：得兵器 <b class="rar-${inst.rarity}">${inst.name}</b>`);banner("寶箱",inst.name);}
else if(roll<.66){const g=rollGem(true);G.gemBag.push(g);
toast(`開啟寶箱：得寶石 <b>${gemName(g)}</b>——到「寶石」介面鑲嵌。`);banner("寶箱",gemDef(g).name);}
else if(roll<.85){const gold=irand(70,140);G.gold+=gold;
toast(`開啟寶箱：銀兩 <b>${gold}</b> 兩`);banner("寶箱","銀兩 "+gold);}
else{G.potions+=2;toast("開啟寶箱：<b>金創藥 ×2</b>");banner("寶箱","金創藥 ×2");}
updateHud();
}
function pickup(d){
sfxPickup();
if(d.kind==="weapon"){G.inventory.push(d.data);
toast(`拾得兵器 <b class="rar-${d.data.rarity}">${d.data.name}</b>——兵器庫可裝為主/副武學。`);}
else if(d.kind==="potion"){G.potions++;toast("拾得 <b>金創藥</b> ×1");}
else if(d.kind==="gear"){d.data.apply();G.gearNames.push(d.data.name);
toast(`裝備 <b>${d.data.name}</b>——${d.data.desc}。`);}
else if(d.kind==="gem"){G.gemBag.push(d.data);
toast(`拾得寶石 <b>${gemName(d.data)}</b>——到「寶石」介面鑲嵌。`);}
updateHud();
}
function updateAssist(){
const p=G.player;let danger=null;
G.enemies.forEach(e=>{if(e.windup>0&&e.windup<.52&&(e.windColor==="red"||e.windColor==="gold")){
const ranged=ENEMY_TYPES[e.type]&&ENEMY_TYPES[e.type].ranged;
const inLane=ranged?Math.abs(e.y-p.y)<52:(Math.abs(e.x-p.x)<e.range+96&&Math.abs(e.y-p.y)<62);
if(inLane)danger=e;}});
const prompt=$("#deflectPrompt");
if(danger&&G.assistDeflect&&!p.dead){
G.assistScale=.36;prompt.style.display="block";
const gold=danger.windColor==="gold";
$("#deflectBig").textContent=gold?"金光！只能閃避":"紅光！卸勢";
$("#deflectBig").style.color=gold?"#ffd76a":"#ff8a70";
$("#deflectSmall").textContent=gold?"W/S 換位、空白跳躍或 Shift 輕功離開判定帶":"點按 L 或「卸」鍵卸勢，或換位閃避";
}else{G.assistScale=1;prompt.style.display="none";}
}
function updateEnemy(e,dt){
const p=G.player;
e.flash-=dt;e.stun-=dt;e.root-=dt;e.slow-=dt;e.vuln-=dt;e.mark-=dt;e.swingT=Math.max(0,(e.swingT||0)-dt);
e.castLockT=Math.max(0,(e.castLockT||0)-dt);
if(e.freeze>0){e.freeze-=dt;if(Math.random()<dt*7)spawnMat(e.x,e.y,"frost",2,1,.55);}
if(e.poison>0){e.poison-=dt;e.hp-=skillDmg(.30)*dt*2;if(Math.random()<dt*6)burst(e.x,e.y,"#6fae8e",2,60);
if(e.hp<=0){killEnemy(e);return;}}
if(e.bleed>0){e.bleed-=dt;e.hp-=skillDmg(.22)*dt*2;if(e.hp<=0){killEnemy(e);return;}}
if(e.burn>0){e.burn-=dt;e.hp-=skillDmg(.34)*dt*2;if(Math.random()<dt*8)burst(e.x,e.y,"#e0654a",2,70);if(e.hp<=0){killEnemy(e);return;}}
if(e.z>0||e.vz>0){const fall=-e.vz;e.z+=e.vz*dt;e.vz-=1520*dt;
if(e.z<=0){e.z=0;e.vz=0;burst(e.x,e.y,"#c9b18c",fall>620?14:7,fall>620?200:120);
dustPuff(e.x,e.y,fall>620?11:5,1);
if(fall>620){groundRing(e.x,e.y,92,"#c9b18c",.55,3.6);
e.stun=Math.max(e.stun,.45);G.shake=Math.max(G.shake,3);}}}
if(e.exhausted>0){e.exhausted-=dt;
if(e.exhausted<=0)e.posture=e.maxPosture*.55;
e.x+=e.vx*dt;e.y=beltY(e.y+e.vy*dt);e.vx*=Math.pow(.001,dt);e.vy*=Math.pow(.001,dt);return;}
if(e.postureT>0)e.postureT-=dt;
else e.posture=Math.min(e.maxPosture,e.posture+dt*e.maxPosture*.05);
if(e.affix==="毒霧"&&dist(p,e)<120&&Math.random()<dt*2)damagePlayer(4,{color:"normal"});
/* 目標：分身優先 */
let tx=p.x,ty=p.y;
if(G.decoys.length){tx=G.decoys[0].x;ty=G.decoys[0].y;}
const ranged=ENEMY_TYPES[e.type]&&ENEMY_TYPES[e.type].ranged;
e.faceSign=signOf(tx-e.x);e.face=e.faceSign>0?0:Math.PI;
/* 出招前搖：鎖定方向，給玩家判讀/換位時間 */
if(e.windup>0){
e.windup-=dt;
if(e.windup<=0)enemyStrike(e,ranged);
return;
}
e.atkT-=dt;
if(e.stun>0||e.root>0||e.freeze>0||e.z>0){e.x+=e.vx*dt;e.y=beltY(e.y+e.vy*dt);e.vx*=Math.pow(.001,dt);e.vy*=Math.pow(.001,dt);
e.x=clamp(e.x,G.segLeft-110,G.segRight+110);return;}
/* 腰帶站位：左右包抄 + 深度錯位；刺客繞背、遠程保持距離 */
e.strafeT-=dt;
if(e.strafeT<=0){e.strafeT=rand(1.1,2.6);
if(!e.boss&&Math.random()<.3)e.slotSide*=-1;
e.slotDepth=clamp(e.slotDepth+rand(-56,56),-72,72);}
let wantX,wantY;
if(ranged){wantX=tx+signOf(e.x-tx||1)*285;wantY=ty+clamp(e.slotDepth,-40,40);}
else if(e.type==="assassin"){wantX=tx-(p.faceSign||1)*(e.range*.9);wantY=ty+e.slotDepth*.5;}
else{wantX=tx+e.slotSide*(e.range*.86);wantY=ty+e.slotDepth;}
const spd=e.spd*(e.slow>0?.45:1)*(G.buffs.stealth>0?.55:1);
const dxw=wantX-e.x,dyw=wantY-e.y;
/* 招式期間不走位（前搖已在上方鎖定）：出招後搖/Boss 大招前搖同理，
   位移只來自招式自身衝量（衝鋒 vx）與受擊擊退 */
const eMoveLocked=e.swingT>0||(e.castLockT||0)>0;
if(!eMoveLocked&&Math.abs(dxw)>10){e.x+=signOf(dxw)*Math.min(Math.abs(dxw),spd*dt);e.walkT+=dt*9;}
if(!eMoveLocked&&Math.abs(dyw)>8){e.y+=signOf(dyw)*Math.min(Math.abs(dyw),spd*.55*dt);e.walkT+=dt*5;}
/* 分離（避免疊成一團） */
if(!eMoveLocked)G.enemies.forEach(o=>{if(o!==e&&o.hp>0){const ddx=e.x-o.x,ddy=e.y-o.y;
if(Math.abs(ddx)<e.r+o.r+14&&Math.abs(ddy)<34){e.x+=signOf(ddx||1)*72*dt;e.y+=signOf(ddy||1)*30*dt;}}});
e.x=clamp(e.x+e.vx*dt,G.segLeft-110,G.segRight+110);e.y=beltY(e.y+e.vy*dt);
e.vx*=Math.pow(.0018,dt);e.vy*=Math.pow(.0018,dt);
/* 發動攻擊：須同深度帶且橫向在距離內 */
const dxp=tx-e.x,dyp=Math.abs(ty-e.y);
const inRange=ranged?(Math.abs(dxp)<e.range+60&&dyp<58):(Math.abs(dxp)<e.range+30&&dyp<44);
if(inRange&&e.atkT<=0){
e.atkT=ranged?rand(1.7,2.4):rand(1.05,1.6);
const roll=Math.random();
if(e.boss)e.windColor=roll<.3?"gold":roll<.72?"red":"normal";
else if(e.elite)e.windColor=roll<.12?"gold":roll<.48?"red":"normal";
else if(e.type==="assassin"||e.type==="monk")e.windColor=roll<.3?"red":"normal";
else e.windColor=roll<.13?"red":"normal";
e.windup=e.windColor==="gold"?.84:e.windColor==="red"?.70:.54;
e.windSign=signOf(dxp||1);
e.comboLeft=(e.boss&&Math.random()<.55)?irand(1,2):(e.elite&&Math.random()<.3)?1:0; /* 精英/Boss 多段連招 */
}
/* Boss 特殊招式 */
if(e.boss){e.abilityT-=dt;
if(e.abilityT<=0){e.abilityT=rand(4.2,6);bossAbility(e);}}
}
function enemyStrike(e,ranged){
const p=G.player,color=e.windColor;e.windColor=null;
const sg=e.windSign||e.faceSign||1;
if(ranged){
e.swingT=.24; /* 遠程出招同樣進後搖，期間不走位 */
spawnProj({x:e.x+sg*22,y:e.y,vx:sg*460,vy:clamp((p.y-e.y)*1.4,-60,60),r:6,life:1.6,z:48,
dmg:e.dmg,kind:e.type==="cultist"?"poison":"arrow",friendly:false,color,attacker:e});
}else{
e.swingT=.24;e.swingStep=0;
spawnSwingFx(WBY[e.weapon],{x:e.x,y:e.y,z:e.z,sign:sg,kind:"light",step:0,power:e.boss?.6:.25,
  range:e.range+34,enemy:true,color:"#e0654a",color2:"#8c2a20"});
const dx=(p.x-e.x)*sg,dy=Math.abs(p.y-e.y);
const reach=e.range+54,depthHalf=e.boss?58:46;
if(dx>-26&&dx<reach&&dy<depthHalf){
const res=damagePlayer(e.dmg,{color,attacker:e,knockAngle:sg>0?0:Math.PI,antiAir:color==="gold"});
if(res==="hit"&&e.affix==="嗜血")e.hp=Math.min(e.maxHp,e.hp+e.dmg*.8);
}
}
if(e.comboLeft>0&&e.hp>0&&e.exhausted<=0){ /* 連招下一段：重新前搖判讀 */
e.comboLeft--;e.windColor=Math.random()<.45?"red":"normal";
e.windup=.46;e.windSign=signOf(p.x-e.x||sg);e.faceSign=e.windSign;e.face=e.faceSign>0?0:Math.PI;
}
}
function bossAbility(e){
const p=G.player,roll=Math.random();
if(roll<.3){ /* 橫向衝鋒（金光預警，可跳/換位閃） */
e.castLockT=.75; /* 大招前搖不走位，位移只來自衝鋒衝量 */
floater(e.x,e.y-70,"衝鋒預警！","#ffd76a",20);
const sg=signOf(p.x-e.x);
G.pending.push({t:.75,fn:()=>{if(e.hp<=0||e.exhausted>0)return;
speedFx(e.x,e.y,sg,15,"#e0654a");dustPuff(e.x,e.y,13,sg);
groundRing(e.x,e.y,96,"#e0654a",.55,4);
e.vx+=sg*980;e.faceSign=sg;e.face=sg>0?0:Math.PI;
G.pending.push({t:.3,fn:()=>{if(Math.abs(p.x-e.x)<96&&Math.abs(p.y-e.y)<54)
damagePlayer(e.dmg*1.5,{color:"gold",attacker:e,knockAngle:sg>0?0:Math.PI,antiAir:true});}});
}});
}else if(roll<.55){ /* 旋風斬：左右+深度帶（紅光可卸） */
e.castLockT=.55; /* 大招前搖不走位 */
floater(e.x,e.y-70,"旋風斬！","#ff8a70",20);
G.pending.push({t:.55,fn:()=>{if(e.hp<=0)return;
burst(e.x,e.y,"#c94a38",24,300);e.swingT=.3;
airRing(e.x,e.y,(e.z||0)+58,176,"#e0654a",.6);groundRing(e.x,e.y,192,"#c94a38",.6,4.6);
spawnSwingFx(WBY[e.weapon],{x:e.x,y:e.y,z:e.z,sign:e.faceSign||1,kind:"spin",power:.8,
  range:150,enemy:true,color:"#e0654a",color2:"#8c2a20"});
if(Math.abs(p.x-e.x)<185&&Math.abs(p.y-e.y)<72)
damagePlayer(e.dmg*1.25,{color:"red",attacker:e,knockAngle:p.x>=e.x?0:Math.PI});}});
}else if(roll<.78){ /* 召喚手下自兩端包抄 */
floater(e.x,e.y-70,"喚來手下！","#e8cf96",18);
for(let i=0;i<2;i++){const m=spawnEnemy({type:choice(["bandit","spearman","assassin"])});
m.x=i===0?G.segLeft-50:G.segRight+50;m.y=beltY(p.y+rand(-60,60));
spawnMat(m.x,m.y,"mist",10,1,.8,"#5e2a24");airRing(m.x,m.y,58,54,"#e0654a",.5);}
}else{ /* 暗器：左右兩向多深度散射 */
floater(e.x,e.y-70,"暗器四射！","#ff8a70",20);
speedFx(e.x,e.y,1,9,"#e0654a");speedFx(e.x,e.y,-1,9,"#e0654a");
[-1,1].forEach(sg=>{for(let i=-2;i<=2;i++)
spawnProj({x:e.x+sg*24,y:e.y,vx:sg*380,vy:i*36,r:6,life:1.4,z:44+Math.abs(i)*10,
dmg:e.dmg*.7,kind:"needle",friendly:false,color:"red",attacker:e});});
}
}
function updateProjBase(pr,dt){
pr.t+=dt;pr.x+=pr.vx*dt;pr.y=beltY(pr.y+(pr.vy||0)*dt);
pr.trailT=(pr.trailT||0)-dt;
if(pr.trailT<=0&&VFX_Q>=1&&!VFX_OFF){pr.trailT=(pr.fxTier||0)>=3?.03:.045; /* 投射拖尾：玩家武學色/材質，敵人鏽紅 */
  G.particles.push({x:pr.x,y:pr.y,z:pr.z||46,vx:-pr.vx*.14,vy:0,vz:rand(-16,16),
    t:.34,max:.34,color:pr.fxC||(pr.kind==="swordqi"?"#7fd8c8":pr.kind==="poison"?"#6fae8e":
      pr.friendly?"#e8cf96":"#e0654a"),
    r:(pr.kind==="swordqi"?3.4:2.2)+((pr.fxTier||0)>=3?1.2:0),
    kind:pr.friendly&&pr.fxMat?pr.fxMat:"spark",
    rot:rand(0,6.28),vr:rand(-9,9),seed:rand(0,6.28)});}
if(pr.vz)pr.z+=pr.vz*dt;
if(pr.t>pr.life||pr.x<G.segLeft-220||pr.x>G.segRight+320)return false;
const p=G.player;
if(pr.friendly){
let alive=true;
G.enemies.slice().forEach(e=>{if(e.hp<=0||pr.hitSet.has(e))return;
if(Math.abs(e.x-pr.x)<e.r+pr.r+8&&Math.abs(e.y-pr.y)<36&&Math.abs((e.z+42)-(pr.z||46))<58){
pr.hitSet.add(e);
hitEnemy(e,pr.dmg,{knock:pr.knock!=null?pr.knock:150,knockAngle:pr.vx>=0?0:Math.PI,posture:pr.posture||12,gemMods:pr.gemMods,launch:pr.launch||0});
if(pr.mark)e.mark=6;
if(pr.poison)e.poison=Math.max(e.poison,pr.poison);
if(!pr.pierce)alive=false;
}});
return alive;
}else{
if(Math.abs(p.x-pr.x)<p.r+pr.r+6&&Math.abs(p.y-pr.y)<34&&Math.abs((p.z+42)-(pr.z||46))<56){
damagePlayer(pr.dmg,{color:pr.color||"normal",attacker:pr.attacker,knockAngle:pr.vx>=0?0:Math.PI});
return false;
}
return true;
}
}
function updateSkillBar(){
const sect=G.sect,def=curWeapon().def,wskills=weaponSkills(def);
document.querySelectorAll("[data-skill]").forEach(b=>{
const i=+b.dataset.skill,sk=i<4?wskills[i]:sect.qing;
const cd=G.cds[i],ov=b.querySelector(".cdov"),txt=b.querySelector(".cdtxt");
if(i===4&&sect.id==="fist"){
ov.style.height=(G.player.qingCharges>=2?0:G.player.qingCharges===1?50:100)+"%";
txt.style.display="grid";txt.textContent="×"+G.player.qingCharges;txt.style.fontSize="14px";
}else if(cd>0){const full=i<4?skillCd(sk,def):sk.cd;ov.style.height=clamp(cd/full*100,0,100)+"%";
txt.style.display="grid";txt.textContent=cd.toFixed(1);}
else{ov.style.height="0%";txt.style.display="none";}
b.classList.toggle("no-mp",G.player.inner<(i<4?skillCost(sk,def):sk.cost));
});
const deriveBtn=$("#deriveBtn");
if(deriveBtn){
const exhaustedNear=G.enemies.some(e=>e.hp>0&&e.exhausted>0&&dist(G.player,e)<170);
deriveBtn.classList.toggle("ready",!exhaustedNear&&(G.deriveWindow>0||G.perceptWindow>0));
deriveBtn.classList.toggle("execute-ready",exhaustedNear);
$("#deriveNm").textContent=exhaustedNear?"處決！":G.perceptWindow>0?movesOf(def).counter:deriveName(def);
}
const mb=$("#martialBtn");if(mb)mb.style.opacity=G.martialCd>0?.45:1;
const sb=$("#swapBtn");if(sb)sb.style.opacity=G.swapCd>0?.45:1;
const bb=$("#blockBtn");if(bb)bb.style.borderColor=G.player.blocking?"#7fd8b8":"";
const db=$("#dodgeBtn");if(db)db.style.opacity=(G.cds[4]>0&&G.dodgeCd>0)?.45:1;
updateGemBar();
  const combo=$("#comboHud");
if(G.combo>=3){combo.style.display="block";$("#comboNum").textContent=G.combo;}
else combo.style.display="none";
}
