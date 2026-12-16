
/* ================= 武器招式（1-4 由當前武器決定）+ 門派輕功 =================
   招式 = 武器文法（形態）× 寶石意圖（標籤效果）× 流派資源（燃料）。
   無寶石時武器文法完整可玩；寶石是專精化，不是補完武器。 */
function castSkill(i){
  if(!G||G.dead||G.paused||G.player.stagger>0)return;
  const p=G.player,sect=G.sect,def=curWeapon().def;
  if(i===4){ /* 輕功屬門派身法 */
    if(G.cds[4]>0)return;
    const sk=sect.qing;
    if(sect.id==="fist"&&p.qingCharges<=0)return;
    if(p.inner<sk.cost){toast("內力不足——揮擊命中與時間都能回氣。");return;}
    p.inner-=sk.cost;
    G.cds[4]=sk.cd*skillCdMult()*(1-meridianLv("rendu")*.1)*(1-((G.supportFlags||{}).qingCd||0));
    if((G.supportFlags||{}).qingCancel){p.atkCd=0;G.heavyCharge=null;}
    castQinggong(aimAngle());G.dashWindow=.5;updateHud();return;
  }
  const sk=weaponSkills(def)[i],mv=movesOf(def);
  /* 蓄力招：第二次按下釋放 */
  if(sk.kind==="charge"&&G.charge&&G.charge.idx===i&&G.charge.wid===def.id){releaseWeaponCharge();return;}
  if(G.charge){toast("蓄力中——再按一次「"+weaponSkills(def)[G.charge.idx].name+"」釋放。");return;}
  if(G.cds[i]>0)return;
  const cost=skillCost(sk,def);
  if(p.inner<cost){toast("內力不足（"+sk.name+" 需 "+cost+(isMastery(def.id)?"":"，非偏好武器耗內 +15%")+"）。");return;}
  const a=aimAngle();p.face=a;p.faceSign=signOf(Math.cos(a));
  const mult=weaponSkillMult(def),bd=effBaseDmg(),tags=KIND_TAGS[sk.kind]||["近戰"];
  const durMult=isMastery(def.id)?1:.85;
  if(sk.kind==="charge"){
    G.charge={t:0,idx:i,wid:def.id,cost};
    groundRing(p.x,p.y,92,PATHS[def.path].color,.6,3);
    floater(p.x,p.y-54,"蓄力·"+sk.name,PATHS[def.path].color,16);
    toast("蓄力中……再按一次「"+sk.name+"」釋放，蓄越久"+def.name+"勢越盛。");
    updateHud();return;
  }
  p.inner-=cost;G.cds[i]=skillCd(sk,def);
  G.deriveWindow=Math.max(G.deriveWindow,1.15);flowGain(6);
  calliFx(sk.name,PATHS[def.path].color,32);
  const swing=(o)=>meleeSwing(Object.assign({angle:aimAngle(),weaponDef:def,baseDmg:bd,tags},o));
  switch(sk.kind){
    case "rush3":
      [0,.17,.34].forEach((t,j)=>G.pending.push({t,fn:()=>{if(G.dead)return;
        dashBelt(aimSign()*82,0,.13);
        swing({range:def.range+32,arc:def.arc,dmgMult:(j===2?1.95:1.15)*mult,knock:j===2?340:130,postureMult:1.4,flow:4,fxKind:"martial",fxStep:j,fxPower:j===2?.65:.3});}}));
      break;
    case "thrust3":
      [0,.15,.3].forEach((t,j)=>G.pending.push({t,fn:()=>{if(G.dead)return;
        dashBelt(aimSign()*36,0,.1);
        swing({range:def.range+66,arc:Math.min(def.arc,56),dmgMult:1.3*mult,knock:110,postureMult:1.5,flow:4,fxKind:"martial",fxStep:j,fxPower:.35+j*.18});}}));
      break;
    case "multi":
      [0,.13,.26,.39,.52].forEach((t,j)=>G.pending.push({t,fn:()=>{if(G.dead)return;
        const n=nearestEnemy(300);if(n){p.vx+=signOf(n.x-p.x)*320;p.vy+=(n.y-p.y)*3.6;}
        swing({range:def.range+18,arc:def.arc,dmgMult:(j===4?1.9:.85)*mult,knock:j===4?400:150,postureMult:1.2,flow:3,fxKind:"martial",fxStep:j%3,fxPower:j===4?.75:.22});}}));
      break;
    case "proj": /* 僅劍有劍氣：遠程形態由武器決定 */
      spawnSwingFx(def,{kind:"martial",power:.55,range:def.range+40});
      airRing(p.x+p.faceSign*36,p.y,p.z+54,34,weaponVfx(def).c2,.4);
      spawnProj({x:p.x+aimSign()*24,y:p.y,vx:aimSign()*780,vy:0,r:13,life:.85,z:52,
        dmg:skillDmg(1.9*mult),kind:"swordqi",pierce:true,posture:30});
      break;
    case "guard":
      G.buffs.block=1.05*durMult;p.deflectT=1.05;deflectProjectiles();
      domeFx("#a8d8c8");airRing(p.x,p.y,p.z+60,74,"#a8d8c8",.6);
      floater(p.x,p.y-70,sk.name,"#a8d8c8",17);break;
    case "rain":{const pt=aimPoint(460);
      for(let j=0;j<14;j++)G.pending.push({t:j*.09,fn:()=>{
        const x=pt.x+rand(-150,150),y=beltY(pt.y+rand(-62,62));
        G.particles.push({x,y,vx:0,vy:0,vz:0,z:235,t:.24,max:.24,color:def.color,r:3,sword:true});
        aoeHit(x,y,62,.95*mult,{posture:18});burst(x,y,def.color,7,160);
        groundRing(x,y,56,weaponVfx(def).c,.42,2.6);spawnMat(x,y,"spark",4,1,.9);}});
      break;}
    case "spin":
      swing({arc:360,range:def.range+36,dmgMult:1.9*mult,knock:380,postureMult:1.8,flow:7,fxKind:"spin",fxPower:.7});
      airRing(p.x,p.y,p.z+58,def.range+40,weaponVfx(def).c,.65);
      groundRing(p.x,p.y,def.range+56,weaponVfx(def).c2,.55,3.4);
      burst(p.x,p.y,PATHS[def.path].color,20,260);G.shake=Math.max(G.shake,6);break;
    case "sweep":
      swing({arc:Math.min(320,def.arc+72),range:def.range+46,dmgMult:1.85*mult,knock:420,postureMult:1.8,flow:7,fxKind:"martial",fxPower:.7});
      addFx({type:"wave",x:p.x+aimSign()*(def.range+30),y:p.y,vx:aimSign()*420,r:82,color:weaponVfx(def).c,max:.5,width:4});
      leafBlast(p.x+aimSign()*70,p.y,aimSign(),9);
      burst(p.x+aimSign()*70,p.y,def.color,16,220);break;
    case "rage":
      G.buffs.rage=5*durMult;floater(p.x,p.y-70,sk.name+"！","#ff8a70",19);
      airRing(p.x,p.y,p.z+60,80,"#c94a38",.65);groundRing(p.x,p.y,104,"#b3392b",.6,4);
      spawnMat(p.x,p.y,"ember",18,1,1.1);spawnMat(p.x,p.y,"mist",8,1,.9);
      burst(p.x,p.y,"#b3392b",20,220);break;
    case "leap":{const pt=aimPoint(380);
      ghostAt(p.x,p.y,p.z,p.faceSign,def.id);
      p.x=clampStageX(pt.x);p.y=beltY(pt.y);p.z=Math.max(p.z,150);p.vz=-620;p.fallAtk=true;p.invuln=Math.max(p.invuln,.3);
      speedFx(p.x,p.y,p.faceSign,12,weaponVfx(def).c);
      spawnSwingFx(def,{kind:"air",power:.85,range:def.range+34});
      aoeHit(p.x,p.y,145,1.9*mult,{knock:420,posture:52,stun:.5});
      groundRing(p.x,p.y,158,weaponVfx(def).c2,.65,5);
      addFx({type:"cracks",x:p.x,y:p.y,r:118,color:"#2b2f2b",max:.8,seeds:Array.from({length:8},()=>rand(0,6.28))});
      dustPuff(p.x,p.y,18,p.faceSign);leafBlast(p.x,p.y,p.faceSign,10);
      burst(p.x,p.y,def.color,24,300);G.shake=Math.max(G.shake,9);break;}
    case "launch":
      updraftFx(p.x+p.faceSign*def.range*.7,p.y,weaponVfx(def).c2);
      swing({arc:def.arc+26,range:def.range+36,dmgMult:1.5*mult,knock:150,postureMult:1.6,launch:540,flow:6,fxKind:"launch",fxPower:.6});break;
    case "spinGuard":
      G.buffs.spin=3*durMult;deflectProjectiles();
      airRing(p.x,p.y,p.z+58,def.range+24,weaponVfx(def).c,.8);
      floater(p.x,p.y-70,sk.name+"護身","#ecd28a",17);break;
    case "zoneSlow":{const pt=aimPoint(420);
      groundRing(pt.x,pt.y,162,"#e8cf96",.7,4);calliFx("陣","#e8cf96",34,pt.x,pt.y);
      G.zones.push({x:pt.x,y:pt.y,r:150,t:5*durMult,kind:"luohan",tick:0,mult});break;}
    case "zonePoison":{const pt=aimPoint(430);
      groundRing(pt.x,pt.y,148,"#6fae8e",.7,4);calliFx("毒","#9fd8ae",34,pt.x,pt.y);
      spawnMat(pt.x,pt.y,"mist",14,1,.8,"#6fae8e");
      G.zones.push({x:pt.x,y:pt.y,r:135,t:4.5*durMult,kind:"poison",tick:0,mult});break;}
    case "pull":{
      const targets=G.enemies.filter(e=>e.hp>0&&dist(p,e)<390).sort((x,y)=>dist(p,y)-dist(p,x)).slice(0,3);
      targets.forEach(e=>{tetherFx(e,weaponVfx(def).c2,"hook");
        e.vx+=signOf(p.x-e.x)*780;e.vy+=(p.y-e.y)*4.6;
        e.stun=Math.max(e.stun,1*controlMult());
        hitEnemy(e,bd*1.35*mult,{posture:36,gemMods:supportTagMods(tags)});});
      if(!targets.length)swing({dmgMult:1.4*mult,flow:5});
      break;}
    case "root":
      G.enemies.filter(e=>e.hp>0&&dist(p,e)<360).slice(0,4).forEach(e=>tetherFx(e,"#9a8ae0","coil"));
      swing({arc:def.arc+34,range:def.range+42,dmgMult:1.25*mult,postureMult:1.3,root:1.9,flow:6,fxKind:"martial",fxPower:.55});break;
    case "stunGrab":{const n=nearestEnemy(320);
      if(!n){toast("附近沒有可擒拿的敵人。");G.cds[i]=0;p.inner+=cost;break;}
      ghostAt(p.x,p.y,p.z,p.faceSign,def.id);
      p.x=clampStageX(n.x-signOf(n.x-p.x||1)*52);p.y=n.y;p.faceSign=signOf(n.x-p.x);
      slashFx(n.x,n.y,p.faceSign,"#ffd76a",false);
      airRing(n.x,n.y,(n.z||0)+84,42,"#ffd76a",.55);
      n.stun=Math.max(n.stun,2.5*controlMult());n.vuln=3;postureHit(n,70);
      hitEnemy(n,bd*1.2*mult,{posture:30,gemMods:supportTagMods(tags)});
      floater(n.x,n.y-52,sk.name+"！","#e3e6c4",19);burst(n.x,n.y,"#e3e6c4",16,180);break;}
    case "stance":
      G.buffs.stance=4*durMult;floater(p.x,p.y-70,sk.name,"#e3e6c4",19);
      ghostAt(p.x-p.faceSign*36,p.y,p.z,p.faceSign,def.id);
      ghostAt(p.x+p.faceSign*30,p.y,p.z,-p.faceSign,def.id);
      airRing(p.x,p.y,p.z+58,70,"#e3e6c4",.6);break;
    case "quake":
      G.shake=Math.max(G.shake,10);
      spawnSwingFx(def,{kind:"heavy",power:1,range:def.range+36});
      aoeHit(p.x,p.y,def.range+78,2.0*mult,{posture:70,knock:400,stun:.8});
      groundRing(p.x,p.y,def.range+96,weaponVfx(def).c2,.7,5.4);
      addFx({type:"cracks",x:p.x,y:p.y,r:def.range+52,color:"#2b2f2b",max:.85,seeds:Array.from({length:9},()=>rand(0,6.28))});
      dustPuff(p.x,p.y,20,p.faceSign);leafBlast(p.x,p.y,p.faceSign,11);
      burst(p.x,p.y,"#c9b18c",26,300);break;
    case "dashLine":{
      speedFx(p.x,p.y,aimSign(),15,weaponVfx(def).c);
      const ox=p.x,oy=p.y;dashBelt(aimSign()*255,0,.26);
      slashFx(p.x+aimSign()*44,p.y,aimSign(),weaponVfx(def).c,false);
      G.enemies.slice().forEach(e=>{if(e.hp<=0)return;
        if(pointSegDist(e.x,e.y,ox,oy,p.x,p.y)<58)
          hitEnemy(e,bd*1.9*mult,{knock:240,knockAngle:aimSign()>0?0:Math.PI,posture:40,gemMods:supportTagMods(tags)});});
      swing({range:def.range+30,arc:54,dmgMult:.8*mult,flow:5,fxKind:"dash",fxPower:.6});
      break;}
  }
  updateHud();
}
function releaseWeaponCharge(){
  const p=G.player,ch=G.charge;G.charge=null;
  const def=curWeapon().def,sk=weaponSkills(def)[ch.idx];
  if(p.inner<ch.cost){toast("內力不足，蓄力散去。");return;}
  p.inner-=ch.cost;G.cds[ch.idx]=skillCd(sk,def);
  const charge=clamp(ch.t/1.15,0,1),a=aimAngle(),mult=weaponSkillMult(def);
  meleeSwing({angle:a,range:def.range+40+charge*110,arc:Math.min(360,def.arc+30+charge*90),
    dmgMult:(1.7+charge*2.4)*mult,knock:320+charge*430,postureMult:2+charge*2.6,flow:10,tags:["近戰","蓄力","範圍"],fxKind:"heavy",fxPower:charge});
  calliFx(sk.name,PATHS[def.path].color,34);
  groundRing(p.x+aimSign()*96,p.y,120+charge*70,PATHS[def.path].color,.65,5);
  dustPuff(p.x+aimSign()*96,p.y,16,aimSign());leafBlast(p.x,p.y,aimSign(),10);
  if(charge>=.8)flashFx(PATHS[def.path].color);
  burst(p.x+aimSign()*90,p.y,PATHS[def.path].color,22,300);
  G.shake=Math.max(G.shake,6+charge*7);G.deriveWindow=1.3;
  floater(p.x,p.y-56,(charge>.8?"蓄滿·":"")+sk.name+"！",PATHS[def.path].color,19);
  updateHud();
}
function doJump(){
  if(!G||G.dead||G.paused||G.player.stagger>0)return;
  const p=G.player;
  const maxJumps=G.sect.id==="fist"?3:2; /* 丐幫凌波可三段踏空 */
  if(p.z<=0){p.vz=660;p.jumps=1;p.blocking=false;
    groundRing(p.x,p.y,62,"#e6d7b8",.45,2.6);dustPuff(p.x,p.y,7,p.faceSign);
    burst(p.x,p.y,"#e6d7b8",7,110);}
  else if(p.jumps<maxJumps){p.vz=600;p.jumps++;
    airRing(p.x,p.y,p.z+6,54,"#a8d8c8",.5);spawnMat(p.x,p.y,"petal",7,p.faceSign,.8);
    burst(p.x,p.y,"#a8d8c8",10,150);
    floater(p.x,p.y-58,p.jumps>=3?"凌波三踏":"踏空二段跳","#a8d8c8",14);}
  else return;
  p.fallAtk=false;
}
function doDodge(){
  if(!G||G.dead||G.paused)return;
  const p=G.player;
  if(G.cds[4]<=0&&p.inner>=G.sect.qing.cost&&!(G.sect.id==="fist"&&p.qingCharges<=0)){
    castSkill(4);return;
  }
  if(G.dodgeCd>0)return;
  G.dodgeCd=.75;
  const dir=(input.keys["KeyA"]||input.keys["ArrowLeft"])?-1:
            (input.keys["KeyD"]||input.keys["ArrowRight"])?1:p.faceSign;
  const dy=(input.keys["KeyW"]||input.keys["ArrowUp"])?-58:
           (input.keys["KeyS"]||input.keys["ArrowDown"])?58:0;
  dashBelt(dir*165,dy,.24);G.dashWindow=.5;
  floater(p.x,p.y-52,"閃步","#e8cf96",14);
}
function castQinggong(a){
  const p=G.player,sect=G.sect,sg=signOf(Math.cos(a));
  const moveDir=(input.keys["KeyA"]||input.keys["ArrowLeft"])?-1:
                (input.keys["KeyD"]||input.keys["ArrowRight"])?1:sg;
  const dy=(input.keys["KeyW"]||input.keys["ArrowUp"])?-52:
           (input.keys["KeyS"]||input.keys["ArrowDown"])?52:0;
  calliFx(sect.qing.name,sect.trim,28);
  switch(sect.id){
    case "sword":{ /* 踏雪無痕：疾掠+殘影，空中可再掠 */
      const ox=p.x,oy=p.y;dashBelt(moveDir*225,dy,.32);
      if(p.z>10)p.vz=Math.max(p.vz,120);
      G.particles.push({x:ox,y:oy,z:p.z,vx:0,vy:0,vz:0,t:.5,max:.5,color:sect.robe,r:16,ghost:true,sign:moveDir,wid:curWeapon().def.id});
      spawnMat((ox+p.x)/2,(oy+p.y)/2,"petal",12,moveDir,1);
      groundRing(p.x,p.y,70,"#cfe3d8",.5,2.6);
      break;}
    case "blade":{ /* 逐風步：衝撞割傷穿過的敵人 */
      speedFx(p.x,p.y,moveDir,15,"#e8c9a8");
      const ox=p.x,oy=p.y;dashBelt(moveDir*245,dy,.26);
      slashFx(p.x+moveDir*40,p.y,moveDir,"#e8c9a8",false);
      leafBlast(p.x,p.y,moveDir,8);
      G.enemies.slice().forEach(e=>{if(e.hp<=0)return;
        if(pointSegDist(e.x,e.y,ox,oy,p.x,p.y)<58)
          hitEnemy(e,skillDmg(1.0),{knock:220,knockAngle:moveDir>0?0:Math.PI,posture:26});});
      break;}
    case "staff": /* 一葦渡江：騰空長躍，落地震退 */
      groundRing(p.x,p.y,86,"#8fc7dd",.65,3.2); /* 踏水波紋 */
      groundRing(p.x,p.y,54,"#cfe8f2",.55,2.4);
      p.vz=Math.max(p.vz,720);p.jumps=Math.max(p.jumps,1);
      dashBelt(moveDir*265,dy,.45);p.fallAtk=true;
      floater(p.x,p.y-70,"一葦渡江","#ecd28a",15);break;
    case "tang":{ /* 鬼影迷蹤：瞬移敵人身後 */
      ghostAt(p.x,p.y,p.z,p.faceSign);
      spawnMat(p.x,p.y,"mist",12,1,.8,"#3d4a6b");
      const n=nearestEnemy(520);
      if(n){p.x=clampStageX(n.x+(n.faceSign||1)*58);p.y=n.y;
        p.faceSign=-(n.faceSign||1);p.face=p.faceSign>0?0:Math.PI;}
      else dashBelt(moveDir*235,dy,.3);
      p.invuln=Math.max(p.invuln,.35);G.buffs.stealth=1.6;
      spawnMat(p.x,p.y,"mist",12,1,.8,"#3d4a6b");
      airRing(p.x,p.y,p.z+58,62,"#9a8ae0",.5);
      burst(p.x,p.y,"#3d4a6b",14,180);break;}
    case "fist": /* 凌波微步：短閃步充能 */
      p.qingCharges--;G.cds[4]=0;
      groundRing(p.x,p.y,64,"#8fc7dd",.55,2.8); /* 凌波水紋 */
      dashBelt(moveDir*160,dy,.24);
      groundRing(p.x,p.y,52,"#cfe8f2",.5,2.4);break;
  }
}
function pointSegDist(px,py,x1,y1,x2,y2){
  const dx=x2-x1,dy=(y2-y1)*2.2,len2=dx*dx+dy*dy||1;
  let t=((px-x1)*dx+(py-y1)*2.2*dy)/len2;t=clamp(t,0,1);
  return Math.hypot(px-(x1+t*dx),(py-(y1+(y2-y1)*t))*2.2);
}
/* ================= 奇術（不綁武器，耗精氣） ================= */
function castQishu(slot){
  if(!G||G.dead||G.paused)return;
  const id=G.qishuEq[slot],q=QISHU.find(x=>x.id===id),p=G.player;
  if(G.qishuCds[slot]>0)return;
  if(G.jingqi<q.cost){toast(`精氣不足（需 ${q.cost}）——斬敵與命中可積精氣。`);return;}
  G.jingqi-=q.cost;G.qishuCds[slot]=q.cd;
  floater(p.x,p.y-56,"奇術「"+q.name+"」","#7fd8b8",16);
  switch(id){
    case "jiemai":{const n=nearestEnemy(380);
      if(n){n.stun=Math.max(n.stun,2*controlMult());n.vuln=2.5;postureHit(n,55);
        floater(n.x,n.y-50,"截脈！","#7fd8b8",18);}break;}
    case "yunshou":
      aoeHit(p.x,p.y,175,.7,{knock:560,posture:60});burst(p.x,p.y,"#a8d8c8",24,240);break;
    case "jinglei":
      aoeHit(p.x,p.y,215,1.0,{knock:200,posture:110,stun:1.1});
      burst(p.x,p.y,"#ecd28a",36,320);G.shake=Math.max(G.shake,8);break;
    case "jinzhong":
      G.buffs.jinzhong=3;floater(p.x,p.y-72,"金鐘護體","#ecd28a",18);break;
    case "tayue":
      dashBelt(aimSign()*350,0,.4);p.vz=Math.max(p.vz,260);break;
    case "huichun":
      p.hp=Math.min(maxHp(),p.hp+maxHp()*.3);burst(p.x,p.y,"#9fd8ae",22,160);break;
  }
  updateHud();
}
