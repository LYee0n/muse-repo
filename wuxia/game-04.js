/* ================= 輸入與瞄準 ================= */
const input={keys:{},mouseX:innerWidth/2,mouseY:innerHeight/2,mouseAimT:-9,atkHeld:false,joyX:0,joyY:0,joyActive:false};
function aimAngle(){
  const p=G.player;
  if(G.time-input.mouseAimT<4){
    const wx=G.cam.x+(input.mouseX-innerWidth/2),wy=G.cam.y+(input.mouseY-innerHeight/2);
    return Math.atan2(wy-p.y,wx-p.x);
  }
  const n=nearestEnemy(460);if(n)return Math.atan2(n.y-p.y,n.x-p.x);
  return p.face;
}
function aimPoint(maxD){
  const p=G.player,a=aimAngle();
  if(G.time-input.mouseAimT<4){
    let wx=G.cam.x+(input.mouseX-innerWidth/2),wy=G.cam.y+(input.mouseY-innerHeight/2);
    const d=Math.hypot(wx-p.x,wy-p.y);if(d>maxD){wx=p.x+Math.cos(a)*maxD;wy=p.y+Math.sin(a)*maxD;}
    return{x:wx,y:wy};
  }
  const n=nearestEnemy(maxD);if(n)return{x:n.x,y:n.y};
  return{x:p.x+Math.cos(a)*Math.min(220,maxD),y:p.y+Math.sin(a)*Math.min(220,maxD)};
}
function nearestEnemy(maxD,from){
  const p=from||G.player;let best=null,bd=maxD;
  G.enemies.forEach(e=>{if(e.hp<=0)return;const d=dist(p,e);if(d<bd){bd=d;best=e;}});
  return best;
}
function burst(x,y,color,n,spd){
  for(let i=0;i<n;i++){const a=rand(0,6.28),s=rand(spd*.3,spd);
    G.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:rand(.3,.7),max:.7,color,r:rand(2,4.5)});}
}
function floater(x,y,txt,color,size){G.floaters.push({x,y,txt,color:color||"#f5ead0",size:size||15,t:1});}
function skillDmg(mult){return G.sect.dmg*2.1*mult*(1+meridianLv("du")*.09+G.gear.dmgPct+(G.level-1)*.045+xinfaVal("dmg"));}
function controlMult(){return (styleInfo().active&&styleInfo().path==="rou"?1.4:1)*(1+xinfaVal("control"));}

/* ================= 傷害 / 架勢 / 擊殺 ================= */
function postureHit(e,amount){
  if(e.exhausted>0||e.hp<=0)return;
  const st=styleInfo();
  if(st.active&&st.path==="zhong")amount*=1.6;
  e.posture-=amount;e.postureT=3;
  if(e.posture<=0){e.posture=0;e.exhausted=3.6;e.state="chase";e.windup=0;
    floater(e.x,e.y-e.r-34,"氣竭！","#ffd76a",22);burst(e.x,e.y,"#ffd76a",20,200);
    toast(`<b>${e.name}</b> 架勢崩潰、氣竭倒地——靠近按 <b>F</b> 處決！`);}
}
function hitEnemy(e,dmg,opts){
  opts=opts||{};if(e.hp<=0)return 0;
  let crit=opts.critForce||Math.random()<effCrit();
  if(opts.noCrit)crit=false;
  let d=dmg*(crit?1.7+meridianLv("qijing")*.15+xinfaVal("critDmg")+(G.flowFull>0&&G.flowPath==="feng"?.6:0):1);
  if(!opts.ignoreDef)d=Math.max(1,d-Math.max(0,(e.def||0)-e.armorBreak*3));
  if(e.vuln>0)d*=1.35;
  if(e.exhausted>0)d*=1.25;
  e.hp-=d;e.flash=.12;
  floater(e.x+rand(-12,12),e.y-e.r-12,Math.round(d)+(crit?" 暴":""),crit?"#ffd76a":"#f5ead0",crit?20:15);
  burst(e.x,e.y,crit?"#ffd76a":"#c94a38",crit?10:5,150);
  if(opts.knock){const a=opts.knockAngle!=null?opts.knockAngle:Math.atan2(e.y-G.player.y,e.x-G.player.x);
    const resist=e.boss?.25:e.elite?.55:1;
    e.vx+=Math.cos(a)*opts.knock*resist;e.vy+=Math.sin(a)*opts.knock*resist;}
  if(opts.posture)postureHit(e,opts.posture);
  if(opts.gemMods){const m=opts.gemMods;
    if(m.bleed)e.bleed=Math.max(e.bleed,3*m.bleed);
    if(m.poison)e.poison=Math.max(e.poison,3*m.poison);
    if(m.burn)e.burn=Math.max(e.burn,3*m.burn);
    if(m.stunChance&&Math.random()<m.stunChance)e.stun=Math.max(e.stun,1.1*controlMult());
    if(m.innerGain)G.player.inner=Math.min(maxInner(),G.player.inner+m.innerGain);
    if(m.flowGain)flowGain(m.flowGain);}
  G.combo++;G.comboTimer=2.2;G.jingqi=clamp(G.jingqi+.6,0,100);
  if(G.buffs.rage>0)G.player.hp=Math.min(maxHp(),G.player.hp+d*.06);
  if(e.hp<=0)killEnemy(e);
  return d;
}
function killEnemyBase(e){
  G.kills++;G.gold+=irand(6,14)+(e.elite?irand(30,60):0)+(e.boss?180:0);
  G.jingqi=clamp(G.jingqi+6,0,100);
  burst(e.x,e.y,"#2b2f2b",26,240);burst(e.x,e.y,"#b3392b",14,180);
  gainXp(e.xp);
  const drop=(kind,data)=>G.drops.push({x:e.x+rand(-24,24),y:e.y+rand(-18,18),kind,data,t:0});
  if(e.elite||e.boss){const inst=makeWeapon(choice(WEAPONS).id,rollRarity(e.boss?.14:.06));drop("weapon",inst);}
  else if(Math.random()<.10){const inst=makeWeapon(choice(WEAPONS).id,rollRarity(0));drop("weapon",inst);}
  if(Math.random()<.16)drop("potion");
  if(Math.random()<(e.elite?.8:.07))drop("gear",rollGear(e.elite));
  gainGemXp(1);
  if((e.elite&&Math.random()<.7)||e.boss)drop("gem",rollGem(e.boss));
  else if(Math.random()<.05)drop("gem",rollGem(false));
  if(e.boss){banner("高手授首",e.name);unlockReward("擊敗高手，偷師得藝");G.bossRef=null;
    G.player.hp=Math.min(maxHp(),G.player.hp+maxHp()*.25);}
  else if(e.elite&&Math.random()<.55)unlockReward("擊敗精英，偷師得藝");
  updateHud();
}
function rollGear(elite){
  const kinds=[
    {name:"金絲軟甲",apply:()=>G.gear.def+=elite?4:2,desc:"護甲提升"},
    {name:"虎力護腕",apply:()=>G.gear.dmgPct+=elite?.09:.05,desc:"傷害提升"},
    {name:"神行靴",apply:()=>G.gear.speedPct+=elite?.07:.04,desc:"移速提升"},
    {name:"鷹眼戒",apply:()=>G.gear.crit+=elite?.05:.03,desc:"暴擊提升"},
    {name:"玄鐵護心鏡",apply:()=>{G.gear.hp+=elite?50:28;G.player.hp+=elite?50:28;},desc:"氣血上限提升"},
  ];
  return choice(kinds);
}
function gainXp(n){
  G.xp+=n;
  while(G.xp>=G.xpNext){G.xp-=G.xpNext;G.level++;G.xpNext=Math.round(G.xpNext*1.45);G.meridianPts++;
    G.player.hp=Math.min(maxHp(),G.player.hp+maxHp()*.3);G.player.inner=maxInner();
    banner("功力精進","Lv."+G.level+" · 經脈修為點 +1（按 M 修煉）");
    burst(G.player.x,G.player.y,"#e0b95c",30,220);}
}
function damagePlayerBase(amount,opts){
  opts=opts||{};const p=G.player;
  if(p.dead||p.invuln>0)return "miss";
  const color=opts.color||"normal";
  /* 卸勢：點按格擋的窗口內，金光不可卸 */
  if(p.deflectT>0&&color!=="gold"){
    p.deflectT=0;G.perceptWindow=1.6;flowGain(20);
    floater(p.x,p.y-46,"卸勢！","#7fd8b8",22);burst(p.x,p.y,"#7fd8b8",18,200);
    if(opts.attacker&&opts.attacker.hp>0){postureHit(opts.attacker,color==="red"?150:80);
      opts.attacker.stun=Math.max(opts.attacker.stun,.5);}
    toast("卸勢成功！按 <b>F</b> 感知反制。");
    return "deflect";
  }
  if(p.blocking||G.buffs.block>0){
    const postMax=100+xinfaVal("posture");
    let drain=amount*.9*(color==="red"?2.2:1)*(1-xinfaVal("block"));
    if(color==="gold"){drain=postMax+50;}
    p.posture-=drain;
    if(p.posture<=0){p.posture=0;p.stagger=1.3;p.blocking=false;
      floater(p.x,p.y-46,"架勢崩潰！","#ff8a70",22);banner("架勢崩潰","快閃避拉開距離");}
    if((G.supportFlags||{}).reflect&&opts.attacker&&opts.attacker.hp>0){
      postureHit(opts.attacker,34);hitEnemy(opts.attacker,skillDmg(.55),{noCrit:true,knock:180,knockAngle:Math.atan2(opts.attacker.y-p.y,opts.attacker.x-p.x)});
      floater(p.x,p.y-58,"反震！","#ecd28a",15);}
    const chip=color==="gold"?amount:color==="red"?amount*.45:amount*.15;
    applyPlayerHp(chip,opts);
    burst(p.x,p.y,"#ecd28a",10,160);
    return "block";
  }
  if(G.buffs.stance>0&&Math.random()<.45){
    floater(p.x,p.y-46,"醉步閃避","#a8d8c8",18);
    const n=nearestEnemy(120);if(n)hitEnemy(n,skillDmg(1.1),{knock:260,posture:30});
    return "dodge";
  }
  applyPlayerHp(amount,opts);
  return "hit";
}
function applyPlayerHp(amount,opts){
  const p=G.player;
  let d=Math.max(1,amount-G.gear.def-xinfaVal("def"));
  if(G.buffs.jinzhong>0)d*=.3;
  p.hp-=d;p.hurtT=.25;G.shake=Math.max(G.shake,5);
  floater(p.x,p.y-40,"-"+Math.round(d),"#ff8a70",17);
  if(opts.knockAngle!=null&&G.buffs.jinzhong<=0){p.vx+=Math.cos(opts.knockAngle)*220;p.vy+=Math.sin(opts.knockAngle)*220;}
  if(p.hp<=0&&!p.dead){p.hp=0;p.dead=true;G.dead=true;setTimeout(showDeath,700);}
  updateHud();
}
function showDeathBase(){
  openModal(`<div class="death-box"><div class="big">俠 骨 已 寒</div>
   <p>${G.sect.name} 倒在${AREAS[G.areaIdx].name}，第 ${G.wave} 陣。<br>斬敵 ${G.kills} · Lv.${G.level} · 流派「${styleInfo().name}」<br>江湖路遠，捲土重來未可知。</p>
   <div class="shop-row" style="justify-content:center">
     <button class="small-btn red" id="retryBtn">重出江湖（同門派）</button>
     <button class="small-btn" id="reselectBtn">另擇門派</button></div></div>`);
  $("#retryBtn").onclick=()=>{closeModal();startGame(SECTS.indexOf(G.sect));};
  $("#reselectBtn").onclick=()=>{closeModal();document.body.classList.remove("playing");G=null;renderSelect();};
}

/* ================= 武器揮擊（輕擊文法） ================= */
function applyWeaponSpecial(e,def,dmg){
  const cm=controlMult();
  switch(def.special){
    case "bleed":e.bleed=Math.max(e.bleed,3);break;
    case "hookdrag":case "pull":case "grab":{
      const a=Math.atan2(G.player.y-e.y,G.player.x-e.x),force=def.special==="pull"?560:def.special==="grab"?480:300;
      const resist=e.boss?.15:e.elite?.4:1;e.vx+=Math.cos(a)*force*resist;e.vy+=Math.sin(a)*force*resist;
      if(def.special==="grab"){e.stun=Math.max(e.stun,.7*cm);G.player.hp=Math.min(maxHp(),G.player.hp+dmg*.12);}
      break;}
    case "launch":if(!e.boss){e.vz=430;e.stun=Math.max(e.stun,.9*cm);}break;
    case "armorbreak":e.armorBreak=Math.min(6,e.armorBreak+1);break;
    case "entangle":e.root=Math.max(e.root,1.1*cm);break;
    case "stun":if(Math.random()<.28)e.stun=Math.max(e.stun,.8*cm);break;
    case "quake":postureHit(e,26);if(Math.random()<.4)e.stun=Math.max(e.stun,.6*cm);break;
    case "shockwave":postureHit(e,14);break;
  }
}
function meleeSwing(o){
  /* o: {angle,range,arc,dmgMult,knock,postureMult,critForce,weaponDef,flow} */
  const p=G.player,def=o.weaponDef||curWeapon().def;
  const range=o.range||def.range,arc=(o.arc||def.arc)*Math.PI/180;
  p.swingT=.22;p.swingDir=o.angle;p.swingWeapon=def;p.face=o.angle;
  let hits=0;
  G.enemies.slice().forEach(e=>{
    if(e.hp<=0)return;const d=dist(p,e),a=Math.atan2(e.y-p.y,e.x-p.x);
    let inZone;
    if(def.special==="orbit"&&!o.ignoreOrbit)inZone=d>62&&d<range+e.r;
    else inZone=d<range+e.r&&(arc>=Math.PI*2||Math.abs(angDiff(a,o.angle))<arc/2);
    if(!inZone)return;
    let mult=o.dmgMult||1;
    if(def.special==="execute"&&e.hp<e.maxHp*.3)mult*=1.9;
    if(def.special==="chargebonus"&&(Math.hypot(p.vx,p.vy)>160||p.invuln>0))mult*=1.55;
    const dmg=effBaseDmg()*mult;
    const dealt=hitEnemy(e,dmg,{knock:(o.knock!=null?o.knock:def.knock)*(def.special==="chargebonus"&&mult>1.4?1.6:1),
      knockAngle:a,posture:(16+def.dmg*10)*(o.postureMult||1),critForce:o.critForce,
      ignoreDef:def.special==="piercearmor"});
    applyWeaponSpecial(e,def,dealt);hits++;
  });
  if(def.special==="shockwave"&&!o.noShock){
    G.enemies.forEach(e=>{if(e.hp<=0)return;const d=dist(p,e),a=Math.atan2(e.y-p.y,e.x-p.x);
      if(d>=range&&d<range+70&&Math.abs(angDiff(a,o.angle))<arc/2){
        e.vx+=Math.cos(a)*260;e.vy+=Math.sin(a)*260;postureHit(e,10);}});
    burst(p.x+Math.cos(o.angle)*range,p.y+Math.sin(o.angle)*range,"#e2d5ae",12,180);
  }
  if(hits>0)flowGain((o.flow||4)*hits);
  return hits;
}
function lightAttackBase(){
  const p=G.player;if(p.dead||p.stagger>0||p.blocking||G.charge||G.heavyCharge)return;
  if(p.atkCd>0)return;
  const def=curWeapon().def;
  p.atkCd=swingCd();
  p.comboStep=p.comboT>0?(p.comboStep+1)%3:0;p.comboT=1.1;
  const third=p.comboStep===2;
  const a=aimAngle();
  let arc=def.arc,critForce=false;
  if(def.special==="spin3"&&third){arc=360;deflectProjectiles();}
  if(def.special==="crit"&&third)critForce=true;
  meleeSwing({angle:a,arc,dmgMult:(third?1.25:1)*(G.swapBuff?1.5:1),critForce,flow:4});G.swapBuff=false;
  if(def.special==="double"){
    G.pending.push({t:.13,fn:()=>{if(!G.dead)meleeSwing({angle:aimAngle(),dmgMult:.55,flow:2});}});
  }
  if(third)floater(p.x,p.y-44,def.special==="spin3"?"迴風棍影":def.special==="crit"?"第三劍":"連段","#e8cf96",14);
}
function deflectProjectiles(){
  G.projs=G.projs.filter(pr=>{if(pr.friendly)return true;
    burst(pr.x,pr.y,"#ecd28a",6,140);return false;});
}
/* 重擊蓄力 */
function startHeavy(){
  if(!G||G.dead||G.paused||G.heavyCharge||G.player.stagger>0||G.player.blocking)return;
  G.heavyCharge={t:0};
}
function releaseHeavy(){
  if(!G||!G.heavyCharge)return;
  const t=G.heavyCharge.t;G.heavyCharge=null;
  const def=curWeapon().def,st=styleInfo();
  const full=G.flowFull>0&&G.flowPath==="zhong";
  const charge=full?1:clamp(t/.9,0,1);
  const a=aimAngle();
  if((G.supportFlags||{}).heavyDash){dashPlayer(a,190,.28);
    floater(G.player.x,G.player.y-56,"移形位移斬！","#c8bcf2",16);}
  meleeSwing({angle:a,range:def.range*(1.05+charge*.35),arc:Math.min(360,def.arc*(1.15+charge*.5)),
    dmgMult:(1.35+charge*1.9)*(1+((G.supportFlags||{}).heavyDmg||0)),knock:def.knock*(1.4+charge),postureMult:2.2+charge*2.4,flow:10});
  G.player.atkCd=Math.max(G.player.atkCd,.34);
  G.deriveWindow=1.3;
  if(charge>.75){G.shake=Math.max(G.shake,7);burst(G.player.x+Math.cos(a)*70,G.player.y+Math.sin(a)*70,PATHS[def.path].color,18,220);
    if(full)aoeHit(G.player.x,G.player.y,150,.8,{posture:40,knock:300});}
  floater(G.player.x,G.player.y-48,charge>.75?"蓄力重擊！":"重擊","#ecd28a",16);
}
/* 武學技（武器綁定） */
function castMartialBase(){
  if(!G||G.dead||G.paused||G.martialCd>0||G.player.stagger>0)return;
  const p=G.player,def=curWeapon().def,a=aimAngle();
  G.martialCd=(def.rhythm==="輕"?5.5:7.5)*skillCdMult();
  G.deriveWindow=1.35;flowGain(8);
  floater(p.x,p.y-52,"「"+def.martial+"」",PATHS[def.path].color,17);
  const sp=def.special;
  if(sp==="pierce"||sp==="chargebonus"){
    dashPlayer(a,230,.28);meleeSwing({angle:a,range:def.range+70,arc:44,dmgMult:1.9,postureMult:1.8,flow:6});
  }else if(sp==="spin3"||sp==="orbit"){
    deflectProjectiles();
    [0,.18,.36].forEach((t,i)=>G.pending.push({t,fn:()=>meleeSwing({angle:p.face+i*2.1,arc:360,range:def.range+26,dmgMult:1.05,flow:4})}));
  }else if(sp==="pull"||sp==="grab"){
    const targets=G.enemies.filter(e=>e.hp>0&&dist(p,e)<380).sort((x,y)=>dist(p,y)-dist(p,x)).slice(0,sp==="grab"?1:3);
    targets.forEach(e=>{const ang=Math.atan2(p.y-e.y,p.x-e.x);e.vx+=Math.cos(ang)*720;e.vy+=Math.sin(ang)*720;
      e.stun=Math.max(e.stun,1*controlMult());hitEnemy(e,effBaseDmg()*1.3,{posture:36});});
    if(!targets.length)meleeSwing({angle:a,dmgMult:1.4});
  }else if(sp==="quake"||sp==="shockwave"||sp==="armorbreak"){
    G.shake=Math.max(G.shake,9);
    aoeHit(p.x,p.y,def.range+62,1.7,{posture:55,knock:340,stun:.7});
    burst(p.x,p.y,"#c9b18c",30,280);
  }else if(sp==="launch"){
    coneHit(a,def.range+44,74,1.5,{posture:34,launch:true});
  }else if(sp==="entangle"){
    coneHit(a,def.range+40,96,1.1,{posture:26,root:1.8});
  }else if(sp==="execute"){
    meleeSwing({angle:a,arc:360,dmgMult:1.8,postureMult:1.6,flow:8});
  }else{
    /* 連打型武學：三段追擊 */
    [0,.16,.32].forEach((t,i)=>G.pending.push({t,fn:()=>{
      if(G.dead)return;const n=nearestEnemy(240);if(n){const ang=Math.atan2(n.y-p.y,n.x-p.x);
        p.vx+=Math.cos(ang)*260;p.vy+=Math.sin(ang)*260;}
      meleeSwing({angle:aimAngle(),dmgMult:i===2?1.7:1.05,postureMult:1.3,flow:4,
        critForce:sp==="crit"&&i===2});
      if(sp==="stun"&&i===2){const n2=nearestEnemy(130);if(n2)n2.stun=Math.max(n2.stun,1.2*controlMult());}
    }}));
  }
  updateHud();
}
/* 易武切換（帶易武技，取消後搖） */
function swapWeaponBase(){
  if(!G||G.dead||G.paused||G.swapCd>0)return;
  const st=styleInfo();
  G.activeSlot=G.activeSlot===1?0:1;
  G.swapCd=(st.active&&st.path==="ji")?.65:1.25;
  const p=G.player;p.atkCd=0;G.heavyCharge=null;G.charge=null;
  const def=curWeapon().def,a=aimAngle();
  if(st.active&&st.path==="ji")dashPlayer(a,110,.16);
  const hits=meleeSwing({angle:a,range:def.range+16,arc:Math.min(360,def.arc+26),
    dmgMult:.95*(1+xinfaVal("swap")),postureMult:1.2,flow:8});
  G.deriveWindow=1.35;
  if(G.supportFlags&&G.supportFlags.swapBuff)G.swapBuff=true;
  buildGemBar();
  floater(p.x,p.y-52,"易武 · "+def.name,"#a8d8c8",17);
  burst(p.x,p.y,PATHS[def.path].color,14,180);
  updateHud();
}
/* 派生 / 感知反制 / 處決 */
function doDerive(){
  if(!G||G.dead||G.paused)return;const p=G.player;
  const exhausted=G.enemies.find(e=>e.hp>0&&e.exhausted>0&&dist(p,e)<150);
  if(exhausted){
    const dmg=(exhausted.maxHp*.34+skillDmg(3.2)*(1+xinfaVal("derive")))*(1+((G.supportFlags||{}).execute||0));
    exhausted.exhausted=0;exhausted.posture=exhausted.maxPosture*.6;
    floater(exhausted.x,exhausted.y-56,"處決！","#ff7a5c",26);
    burst(exhausted.x,exhausted.y,"#b3392b",34,300);G.shake=Math.max(G.shake,10);
    hitEnemy(exhausted,dmg,{ignoreDef:true,noCrit:true,knock:420});
    p.hp=Math.min(maxHp(),p.hp+maxHp()*.08);flowGain(24);updateHud();return;
  }
  const path=curWeapon().def.path;
  const empowered=(G.flow[path]||0)>=30;
  if(G.perceptWindow>0){
    G.perceptWindow=0;const n=nearestEnemy(300);
    if(n){dashPlayer(Math.atan2(n.y-p.y,n.x-p.x),Math.min(200,dist(p,n)),.22);}
    meleeSwing({angle:aimAngle(),arc:150,dmgMult:2.1*(1+xinfaVal("derive")),postureMult:2.6,critForce:true,flow:10});
    floater(p.x,p.y-52,"感知反制！","#7fd8b8",19);return;
  }
  if(G.deriveWindow<=0){toast("派生窗口未開——先施展武學技、重擊或易武，再按 F 追擊。");return;}
  G.deriveWindow=0;
  if(empowered)G.flow[path]-=30;
  const mult=(empowered?1.65:1)*(1+xinfaVal("derive"));
  const st=styleInfo();
  if(path==="feng"){
    dashPlayer(aimAngle(),170,.2);
    meleeSwing({angle:aimAngle(),arc:120,dmgMult:1.9*mult,postureMult:1.6,critForce:st.active,flow:6});
    floater(p.x,p.y-52,"派生 · 裂空追劍","#d98ae0",17);
  }else if(path==="zhong"){
    G.shake=Math.max(G.shake,8);
    aoeHit(p.x,p.y,165,1.55*mult,{posture:60,knock:380,stun:.6});
    burst(p.x,p.y,"#ecd28a",26,260);
    floater(p.x,p.y-52,"派生 · 鎮岳砸地","#ecd28a",17);
  }else if(path==="ji"){
    const n=nearestEnemy(380);
    if(n){p.x=clamp(n.x-Math.cos(n.face)*56,40,WORLD.w-40);p.y=clamp(n.y-Math.sin(n.face)*56,40,WORLD.h-40);
      burst(p.x,p.y,"#7fd8b8",16,180);}
    [0,.14].forEach(t=>G.pending.push({t,fn:()=>meleeSwing({angle:aimAngle(),dmgMult:1.25*mult,postureMult:1.2,flow:5})}));
    floater(p.x,p.y-52,"派生 · 追風背刺","#7fd8b8",17);
  }else{
    G.enemies.forEach(e=>{if(e.hp>0&&dist(p,e)<300){const a=Math.atan2(p.y-e.y,p.x-e.x);
      e.vx+=Math.cos(a)*460;e.vy+=Math.sin(a)*460;e.root=Math.max(e.root,1*controlMult());}});
    G.pending.push({t:.22,fn:()=>meleeSwing({angle:aimAngle(),arc:360,dmgMult:1.35*mult,postureMult:1.4,flow:6})});
    floater(p.x,p.y-52,"派生 · 化勁回旋","#8fc7dd",17);
  }
  updateHud();
}
/* 格擋 / 卸勢 */
function pressBlock(){
  if(!G||G.dead||G.paused)return;const p=G.player;
  const st=styleInfo();
  p.blocking=true;
  p.deflectT=.30*(1+xinfaVal("deflect")+((G.supportFlags||{}).deflect||0))*(st.active&&st.path==="rou"?1.35:1);
}
function releaseBlock(){if(G)G.player.blocking=false;}

/* ================= 通用命中形狀 ================= */
function aoeHit(x,y,r,mult,opts){
  opts=opts||{};let hits=0;
  G.enemies.slice().forEach(e=>{if(e.hp<=0||Math.hypot(e.x-x,e.y-y)>r+e.r)return;
    hitEnemy(e,skillDmg(mult),{knock:opts.knock||0,knockAngle:Math.atan2(e.y-y,e.x-x),
      posture:opts.posture||0,ignoreDef:opts.ignoreDef,gemMods:opts.gemMods});
    if(opts.stun)e.stun=Math.max(e.stun,opts.stun*controlMult());
    if(opts.root)e.root=Math.max(e.root,opts.root*controlMult());
    if(opts.launch&&!e.boss){e.vz=440;e.stun=Math.max(e.stun,.9*controlMult());}
    hits++;});
  return hits;
}
function coneHit(angle,range,arcDeg,mult,opts){
  opts=opts||{};const p=G.player;let hits=0;
  p.swingT=.22;p.swingDir=angle;p.swingWeapon=curWeapon().def;p.face=angle;
  G.enemies.slice().forEach(e=>{if(e.hp<=0)return;const d=dist(p,e),a=Math.atan2(e.y-p.y,e.x-p.x);
    if(d>range+e.r||Math.abs(angDiff(a,angle))>arcDeg*Math.PI/360)return;
    hitEnemy(e,skillDmg(mult),{knock:opts.knock||180,knockAngle:a,posture:opts.posture||22,gemMods:opts.gemMods});
    if(opts.launch&&!e.boss){e.vz=460;e.stun=Math.max(e.stun,1*controlMult());}
    if(opts.root)e.root=Math.max(e.root,opts.root*controlMult());
    if(opts.stun)e.stun=Math.max(e.stun,opts.stun*controlMult());
    hits++;});
  return hits;
}
function dashPlayer(angle,distPx,invuln){
  const p=G.player;
  p.x=clamp(p.x+Math.cos(angle)*distPx,36,WORLD.w-36);
  p.y=clamp(p.y+Math.sin(angle)*distPx,36,WORLD.h-36);
  p.invuln=Math.max(p.invuln,invuln||.18);p.face=angle;
  burst(p.x,p.y,G.sect.trim,12,150);
}
function spawnProj(o){G.projs.push(Object.assign({r:7,t:0,life:1.6,friendly:true,pierce:false,hitSet:new Set()},o));}
