/* ================= 門派招式（五派完全不同） ================= */
function castSkill(i){
  if(!G||G.dead||G.paused||G.player.stagger>0)return;
  const p=G.player,sect=G.sect;
  /* 狂刀蓄力：第二次按下釋放 */
  if(sect.id==="blade"&&i===1&&G.charge){releaseBladeCharge();return;}
  if(G.cds[i]>0)return;
  const sk=i<4?sect.skills[i]:sect.qing;
  if(i===4&&sect.id==="fist"&&p.qingCharges<=0)return;
  if(p.inner<sk.cost){toast("內力不足——揮擊命中與時間都能回氣。");return;}
  if(sect.id==="tang"&&i===0&&p.needles<7){toast("針囊已空，正在回針……近身用抓/鞭周旋。");return;}
  p.inner-=sk.cost;
  G.cds[i]=sk.cd*skillCdMult()*(i===4?(1-meridianLv("rendu")*.1)*(1-((G.supportFlags||{}).qingCd||0)):1);
  if(i===4&&(G.supportFlags||{}).qingCancel){p.atkCd=0;G.heavyCharge=null;}
  const a=aimAngle();p.face=a;
  if(i===4){castQinggong(a);updateHud();return;}
  floater(p.x,p.y-54,"「"+sk.name+"」",sect.trim,16);
  const key=sect.id+":"+i;
  switch(key){
    /* 華山劍派 */
    case "sword:0":
      [0,.17,.34].forEach((t,j)=>G.pending.push({t,fn:()=>{
        dashPlayer(aimAngle(),86,.14);
        coneHit(aimAngle(),128,86,j===2?1.9:1.05,{knock:j===2?340:120,posture:26});}}));
      break;
    case "sword:1":
      spawnProj({x:p.x,y:p.y,vx:Math.cos(a)*760,vy:Math.sin(a)*760,r:13,life:.85,dmg:skillDmg(1.9),
        kind:"swordqi",pierce:true,posture:30});
      break;
    case "sword:2":
      G.buffs.block=1;p.deflectT=1;deflectProjectiles();
      floater(p.x,p.y-70,"回風格擋","#a8d8c8",17);break;
    case "sword:3":{const pt=aimPoint(460);
      for(let j=0;j<14;j++)G.pending.push({t:j*.09,fn:()=>{
        const x=pt.x+rand(-130,130),y=pt.y+rand(-100,100);
        G.particles.push({x,y:y-190,vx:0,vy:950,t:.22,max:.22,color:"#dfe9ec",r:3,sword:true});
        aoeHit(x,y,62,.95,{posture:18});burst(x,y,"#dfe9ec",7,160);}});
      break;}
    /* 狂刀門 */
    case "blade:0":
      coneHit(a,150,360,1.65,{knock:380,posture:44});
      burst(p.x,p.y,"#c94a38",24,260);G.shake=Math.max(G.shake,6);break;
    case "blade:1":
      G.charge={t:0};G.cds[1]=0;p.inner+=sk.cost; /* 蓄力開始，釋放才扣 */
      toast("蓄力中……再按一次「蓄力斷岳」釋放，蓄越久斬擊越大。");break;
    case "blade:2":
      G.buffs.rage=5;floater(p.x,p.y-70,"血氣狂潮！","#ff8a70",19);
      burst(p.x,p.y,"#b3392b",26,220);break;
    case "blade:3":{const pt=aimPoint(340);
      p.x=clamp(pt.x,40,WORLD.w-40);p.y=clamp(pt.y,40,WORLD.h-40);p.invuln=Math.max(p.invuln,.3);
      aoeHit(p.x,p.y,145,1.9,{knock:420,posture:52,stun:.5});
      burst(p.x,p.y,"#8c2a20",30,300);G.shake=Math.max(G.shake,9);break;}
    /* 少林棍僧 */
    case "staff:0":
      [0,.15,.3].forEach(t=>G.pending.push({t,fn:()=>{
        coneHit(aimAngle(),196,30,1.15,{knock:90,posture:30});}}));
      break;
    case "staff:1":
      coneHit(a,150,110,1.35,{knock:140,posture:36,launch:true});break;
    case "staff:2":
      G.buffs.spin=3;deflectProjectiles();
      floater(p.x,p.y-70,"迴風棍影護身","#ecd28a",17);break;
    case "staff:3":{const pt=aimPoint(420);
      G.zones.push({x:pt.x,y:pt.y,r:150,t:5,kind:"luohan",tick:0});break;}
    /* 唐門暗器 */
    case "tang:0":
      p.needles-=7;
      for(let j=-3;j<=3;j++){const ang=a+j*.13;
        spawnProj({x:p.x,y:p.y,vx:Math.cos(ang)*680,vy:Math.sin(ang)*680,r:6,life:.62,
          dmg:skillDmg(.62),kind:"needle",mark:true,poison:2.5,posture:8});}
      break;
    case "tang:1":{const pt=aimPoint(430);
      G.zones.push({x:pt.x,y:pt.y,r:135,t:4.5,kind:"poison",tick:0});break;}
    case "tang:2":
      G.decoys.push({x:p.x,y:p.y,t:3.2,hp:200});
      dashPlayer(a+Math.PI*.7,120,.25);
      floater(p.x,p.y-70,"影分身","#b9c6e4",17);break;
    case "tang:3":{
      const marked=G.enemies.filter(e=>e.hp>0&&e.mark>0);
      if(!marked.length){toast("沒有被毒針標記的敵人——先施展暴雨梨花針。");G.cds[3]=0;p.inner+=sk.cost;break;}
      marked.forEach(e=>{e.mark=0;aoeHit(e.x,e.y,86,1.5,{posture:34,knock:240});
        burst(e.x,e.y,"#e0654a",24,280);});
      G.shake=Math.max(G.shake,7);break;}
    /* 丐幫拳掌 */
    case "fist:0":
      [0,.13,.26,.39,.52].forEach((t,j)=>G.pending.push({t,fn:()=>{
        const n=nearestEnemy(210);if(n){const ang=Math.atan2(n.y-p.y,n.x-p.x);
          p.vx+=Math.cos(ang)*300;p.vy+=Math.sin(ang)*300;}
        coneHit(aimAngle(),104,92,j===4?1.9:.78,{knock:j===4?420:150,posture:20});}}));
      break;
    case "fist:1":
      coneHit(a,215,84,2.0,{knock:520,posture:58});
      spawnProj({x:p.x,y:p.y,vx:Math.cos(a)*520,vy:Math.sin(a)*520,r:26,life:.42,
        dmg:skillDmg(.8),kind:"palm",pierce:true,posture:30});
      G.shake=Math.max(G.shake,6);break;
    case "fist:2":{const n=nearestEnemy(300);
      if(!n){toast("附近沒有可點穴的敵人。");G.cds[2]=0;p.inner+=sk.cost;break;}
      n.stun=Math.max(n.stun,2.5*controlMult());n.vuln=3;postureHit(n,70);
      floater(n.x,n.y-52,"點穴截脈！","#e3e6c4",19);burst(n.x,n.y,"#e3e6c4",16,180);break;}
    case "fist:3":
      G.buffs.stance=4;floater(p.x,p.y-70,"醉八仙","#e3e6c4",19);break;
  }
  updateHud();
}
function releaseBladeCharge(){
  const p=G.player,t=G.charge.t;G.charge=null;
  const sk=G.sect.skills[1];
  if(p.inner<sk.cost){toast("內力不足，蓄力散去。");return;}
  p.inner-=sk.cost;G.cds[1]=sk.cd*skillCdMult();
  const charge=clamp(t/1.15,0,1),a=aimAngle();
  coneHit(a,150+charge*120,120+charge*90,1.6+charge*2.6,{knock:320+charge*420,posture:50+charge*80});
  burst(p.x+Math.cos(a)*90,p.y+Math.sin(a)*90,"#c94a38",26,300);
  G.shake=Math.max(G.shake,6+charge*7);G.deriveWindow=1.3;
  floater(p.x,p.y-56,charge>.8?"斷岳！":"蓄力斬","#ff8a70",19);
  updateHud();
}
function castQinggong(a){
  const p=G.player,sect=G.sect;
  floater(p.x,p.y-54,"「"+sect.qing.name+"」",sect.trim,15);
  switch(sect.id){
    case "sword":{
      const ox=p.x,oy=p.y;dashPlayer(a,215,.32);
      G.particles.push({x:ox,y:oy,vx:0,vy:0,t:.5,max:.5,color:sect.robe,r:16,ghost:true});
      break;}
    case "blade":{
      const ox=p.x,oy=p.y;dashPlayer(a,235,.26);
      G.enemies.slice().forEach(e=>{if(e.hp<=0)return;
        const d=pointSegDist(e.x,e.y,ox,oy,p.x,p.y);
        if(d<56)hitEnemy(e,skillDmg(1.0),{knock:200,knockAngle:a,posture:26});});
      break;}
    case "staff":
      dashPlayer(a,300,.45);
      aoeHit(p.x,p.y,125,.9,{knock:340,posture:38});
      burst(p.x,p.y,"#b08954",20,220);break;
    case "tang":{
      const n=nearestEnemy(460);
      if(n){p.x=clamp(n.x-Math.cos(n.face)*58,40,WORLD.w-40);
        p.y=clamp(n.y-Math.sin(n.face)*58,40,WORLD.h-40);p.face=Math.atan2(n.y-p.y,n.x-p.x);}
      else dashPlayer(a,230,.3);
      p.invuln=Math.max(p.invuln,.35);G.buffs.stealth=1.6;
      burst(p.x,p.y,"#3d4a6b",18,180);break;}
    case "fist":
      p.qingCharges--;G.cds[4]=0; /* 丐幫以充能計 */
      dashPlayer(a,150,.24);break;
  }
}
function pointSegDist(px,py,x1,y1,x2,y2){
  const dx=x2-x1,dy=y2-y1,len2=dx*dx+dy*dy||1;
  let t=((px-x1)*dx+(py-y1)*dy)/len2;t=clamp(t,0,1);
  return Math.hypot(px-(x1+t*dx),py-(y1+t*dy));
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
      dashPlayer(aimAngle(),340,.4);break;
    case "huichun":
      p.hp=Math.min(maxHp(),p.hp+maxHp()*.3);burst(p.x,p.y,"#9fd8ae",22,160);break;
  }
  updateHud();
}
