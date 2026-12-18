
/* ================= 武學招式執行器（基礎招式，無寶石完整可玩） ================= */
function maCtxSet(ctx,dur){
  if(!G)return;maEnsure();
  G.maCtx=Object.assign({},ctx||{},{until:G.time+(dur||0.7),artId:maCurArt()?maCurArt().id:null});
}
function maSwing(o,ctx){maCtxSet(ctx,0.7);return meleeSwing(o);}
function maCone(range,arc,mult,opts,ctx){maCtxSet(ctx,0.7);return coneHit(aimAngle(),range,arc,mult,opts||{});}
function maAoe(x,y,r,mult,opts,ctx){maCtxSet(ctx,0.7);return aoeHit(x,y,r,mult,opts||{});}
function maAddBleed(e,n){
  if(!e||e.hp<=0||!n)return;
  const before=e.bleedStacks||0;
  e.bleedStacks=clamp(before+n,0,5);e.bleedStackT=6;
  e.bleed=Math.max(e.bleed,3);
  spawnMat(e.x,e.y,"mist",5,1,.8);
  if(e.bleedStacks>before)
    floater(e.x,e.y-e.r-30,"流血 "+e.bleedStacks+"/5"+(e.bleedStacks>=5?" · ←+K 血爆！":""),
      e.bleedStacks>=5?"#ff7a5c":"#e0654a",e.bleedStacks>=5?16:12);
}
function maBloodBurst(center,art){
  const buff=maEnsure(),lv=maXinfaLv(art);
  const targets=G.enemies.filter(e=>e.hp>0&&(e.bleedStacks||0)>=5&&
    (!center||dist(e,center)<260));
  if(!targets.length)return 0;
  buff.bloodBurstT=3;
  targets.forEach(e=>{
    const stacks=e.bleedStacks;e.bleedStacks=0;e.bleedStackT=0;
    burst(e.x,e.y,"#c94a38",26,300);groundRing(e.x,e.y,120,"#c94a38",.6,4.6);
    spawnMat(e.x,e.y,"mist",16,1,1.1);inkSplashFx(e.x,e.y,false);
    floater(e.x,e.y-62,"血爆！","#ff7a5c",24);calliFx("血爆","#e0654a",34,e.x,e.y);
    const saved=G.maCtx;G.maCtx=null;
    hitEnemy(e,skillDmg(2.6+stacks*.35),{ignoreDef:true,knock:320,posture:60});
    G.maCtx=saved;
    if(lv>=15)G.enemies.forEach(o=>{if(o!==e&&o.hp>0&&dist(o,e)<170)maAddBleed(o,3);});
  });
  G.shake=Math.max(G.shake,8);G.hitstop=Math.max(G.hitstop,.06);
  maOpenDerive("siliang",art.id,1.6);
  return targets.length;
}
function maSwordQi(dao,tier,opts){
  opts=opts||{};const p=G.player,sg=aimSign();
  const dists=[0,260,380,520],range=dists[tier]||380;
  const splits=[1,.7,.5];
  const base=skillDmg((1.15+tier*.55)*(opts.mult||1));
  for(let j=0;j<dao;j++){
    const off=(j-(dao-1)/2)*20;
    spawnProj({x:p.x+sg*26,y:beltY(p.y+off),vx:sg*820,vy:off*1.1,r:13,
      life:range/820,z:52,dmg:base*splits[j]*(1+(opts.dmgBonus||0)),
      kind:"swordqi",pierce:!!opts.pierce||tier>=3,posture:24+tier*8,
      maCtx:{slow:opts.slow||0,artId:"wumingJian"}});
  }
  spawnSwingFx(curWeapon().def,{kind:"martial",power:.4+tier*.2,range:130});
  airRing(p.x+sg*40,p.y,p.z+54,38,"#bfe3d8",.45);
  if(typeof sfxNoise==="function")sfxNoise(.22,2400,700,6,.16,"bandpass");
}
function maLight(art){
  const p=G.player,def=curWeapon().def,buff=maEnsure();
  if(p.dead||p.stagger>0||p.blocking||G.charge||G.heavyCharge)return 0;
  if(p.atkCd>0)return 0;
  const air=p.z>12;
  if(!air&&G.dashWindow>0){G.dashWindow=0;return maCommand("dash",art);}
  const lightLen=art.moves.light.length;
  const cycle=air&&art.id==="wumingJian"?2:lightLen;
  p.comboStep=p.comboT>0?(p.comboStep+1)%cycle:0;
  p.comboT=G.sect.id==="fist"?1.7:1.15;
  const step=p.comboStep,move=art.moves.light[Math.min(step,lightLen-1)];
  const speedF={wumingJian:.95,jiuhengJian:.92,wumingQiang:1,jingshenQiang:.9,
    fengleiQiang:1.05,xuanfengQiang:.82,quyeQiang:1.18}[art.id]||1;
  p.atkCd=swingCd()*speedF*(air?.82:1);
  if(air){p.vz=Math.max(p.vz,-60);p.airCombo++;}
  const final=step===cycle-1;
  let dmgMult=(final?1.28:1)*(air?1.08:1);
  if(G.swapBuff){dmgMult*=1+(G.swapBuffAmt||.5);G.swapBuff=false;}
  let launch=0,knock=def.knock,arc=move.arc||def.arc,range=move.range||def.range;
  const ctx={light:true,step};
  if(art.id==="jiuhengJian"){
    ctx.bleedStacks=1+(buff.bloodBurstT>0&&maXinfaLv(art)>=5?1:0);
    if(final)launch=300;
  }else if(art.id==="wumingJian"){
    if(final){launch=290;knock=170;}
  }else if(art.id==="wumingQiang"){
    if(final){
      const rooted=G.enemies.some(e=>e.hp>0&&e.root>0&&dist(p,e)<190);
      launch=rooted?520:300;
      if(rooted)floater(p.x,p.y-66,"感知·挑飛拿槍！","#7fd8b8",15);
    }
  }else if(art.id==="jingshenQiang"){
    if(buff.tier>=3)ctx.bleedStacks=maXinfaLv(art)>=15?1:0;
    if(final)launch=330;
  }else if(art.id==="fengleiQiang"){
    knock=final?300:190;if(final)launch=240;
  }else if(art.id==="xuanfengQiang"){
    if(final)launch=430;
  }else if(art.id==="quyeQiang"){
    knock=final?320:210;if(final)launch=260;
  }
  if(final&&typeof resonanceLv==="function"&&resonanceLv("kuang")>0)
    launch=Math.max(launch,470);
  const hits=maSwing({angle:aimAngle(),range,arc,depth:move.depth,dmgMult,knock,launch,
    postureMult:art.id==="quyeQiang"||art.id==="fengleiQiang"?1.5:1.1,flow:4,
    tags:air?["近戰","浮空"]:(move.tags||["近戰"]),
    fxKind:air?"air":(final&&launch>=400?"launch":"light"),
    fxStep:step%3,fxPower:final?.5:0},ctx);
  if(final&&supportTagMods(["近戰"]).extraHits>0){
    const bd=effBaseDmg();
    G.pending.push({t:.16,fn:()=>{if(!G.dead)maSwing({angle:aimAngle(),range,arc,
      dmgMult:.6,flow:2,weaponDef:def,baseDmg:bd,tags:["近戰"],fxStep:2,fxPower:.3},ctx);}});
  }
  floater(p.x,p.y-44,(air?"空中·":"")+move.name,"#e8cf96",final?16:13);
  return hits;
}
function maHeavyRelease(art){
  const p=G.player,def=curWeapon().def,buff=maEnsure(),a=aimAngle(),sg=aimSign();
  const t=G.heavyCharge?G.heavyCharge.t:0;G.heavyCharge=null;
  const charge=clamp(t/.9,0,1);
  G.deriveWindow=Math.max(G.deriveWindow,1.3);
  p.atkCd=Math.max(p.atkCd,.34);
  if(art.id==="wumingJian"){
    if(t<.18){
      maSwing({angle:a,range:112,arc:104,dmgMult:1.55,knock:260,postureMult:1.8,
        flow:8,tags:["近戰","範圍"],fxKind:"heavy",fxPower:.35},{heavy:true});
      floater(p.x,p.y-52,"裂帛斬！","#ecd28a",16);return;
    }
    let tier=t<.42?1:t<.72?2:3;
    const info=maTripleInfo();
    let dao=info.dao;
    let cost=15*tier+5*(dao-1);
    while(cost>G.maRes.endurance&&dao>1){dao--;cost=15*tier+5*(dao-1);}
    while(cost>G.maRes.endurance&&tier>1){tier--;dao=Math.min(dao,tier);cost=15*tier+5*(dao-1);}
    if(G.maRes.endurance<15){
      toast("耐力不足——輕擊命中與卸勢可回耐力，或易武切副武器回復。");
      maSwing({angle:a,range:104,arc:96,dmgMult:1.1,knock:180,flow:5,
        tags:["近戰"],fxKind:"heavy",fxPower:.2},{heavy:true});
      return;
    }
    if(cost>G.maRes.endurance)cost=Math.floor(G.maRes.endurance);
    G.maRes.endurance-=cost;
    const tm=supportTagMods(["投射","蓄力"]);
    const extraWaves=tm.extraProj||0;
    maSwordQi(dao,tier,{pierce:info.pierce,dmgBonus:info.dmgBonus+(tm.dmg||0)});
    for(let w=0;w<extraWaves;w++)
      G.pending.push({t:.18*(w+1),fn:()=>{if(!G.dead)
        maSwordQi(dao,tier,{pierce:info.pierce,mult:.55,dmgBonus:info.dmgBonus});}});
    if(info.xinfaLv>=15&&dao>=3)
      G.maRes.endurance=clamp(G.maRes.endurance+10,0,100);
    buff.nextTriple=0;buff.firstCharge=false;
    calliFx("無家劍氣","#bfe3d8",34);
    floater(p.x,p.y-58,"無家劍氣·"+["","一","二","三"][tier]+"檔·"+dao+"道"+
      (info.sources.length&&dao>1?"（"+info.sources.join("＋")+"）":"")+
      (info.overflow?" · 溢出增傷穿透":""),"#bfe3d8",16);
    flowGain(8);updateHud();return;
  }
  const charged=t>=.35;
  if(!charged){
    if(art.id==="jiuhengJian"){
      maSwing({angle:a,range:110,arc:96,dmgMult:1.7,knock:220,postureMult:1.8,flow:8,
        tags:["近戰","持續"],fxKind:"heavy",fxPower:.45},{heavy:true,bleedStacks:2});
      floater(p.x,p.y-52,"裂傷斬！流血 +2","#e0654a",16);
    }else if(art.id==="wumingQiang"){
      dashBelt(-sg*70,0,.14);
      G.pending.push({t:.12,fn:()=>{if(G.dead)return;
        maSwing({angle:aimAngle(),range:172,arc:48,dmgMult:1.95,knock:200,postureMult:2.6,
          flow:8,weaponDef:def,tags:["近戰"],fxKind:"heavy",fxPower:.55},{heavy:true});
        floater(p.x,p.y-52,"回馬槍！","#ecd28a",16);}});
      floater(p.x,p.y-52,"回馬槍（後撤）","#e8cf96",14);
    }else if(art.id==="xuanfengQiang"){
      const bd=effBaseDmg();
      [0,.16,.32].forEach((tt,i)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
        maSwing({angle:aimAngle(),range:150,arc:i===1?112:64,dmgMult:i===2?1.6:1.05,
          knock:i===2?260:150,postureMult:1.5,flow:5,weaponDef:def,baseDmg:bd,
          tags:["近戰"],fxKind:"heavy",fxStep:i,fxPower:.35+i*.18},{heavy:true});}}));
      floater(p.x,p.y-52,"懸鋒三段·劈掃扎！","#ecd28a",16);
      maOpenDerive("sanlian",art.id,1.6);
    }else{
      const names={jingshenQiang:"崩槍下砸",fengleiQiang:"風雷下砸",quyeQiang:"沉槍下砸"};
      const launch=art.id==="jingshenQiang"&&buff.tier>=3?520:0;
      if(launch)floater(p.x,p.y-68,"感知·江流崩槍挑飛！","#7fd8b8",15);
      maSwing({angle:a,range:def.range+34,arc:118,dmgMult:1.85,knock:360,
        postureMult:2.4,flow:9,launch,tags:["近戰","範圍"],fxKind:"heavy",fxPower:.55},
        {heavy:true,knockdown:!launch});
      groundRing(p.x+sg*76,p.y,118,weaponVfx(def).c2,.55,4.2);
      dustPuff(p.x+sg*76,p.y,13,sg);G.shake=Math.max(G.shake,6);
      floater(p.x,p.y-52,names[art.id]+"！","#ecd28a",16);
      if(art.id==="quyeQiang")maOpenDerive("hengsao",art.id,1.6);
    }
    updateHud();return;
  }
  /* 蓄力技 */
  calliFx(art.moves.charged.name,PATHS[art.path].color,34);
  if(art.id==="jiuhengJian"){
    const cost=maXinfaLv(art)>=10?0:20;
    if(G.maRes.endurance<cost){toast("耐力不足——隱身突進斬需耐力 20。");return;}
    G.maRes.endurance-=cost;G.buffs.stealth=Math.max(G.buffs.stealth,1.3);
    p.invuln=Math.max(p.invuln,.55);
    const bd=effBaseDmg();
    dashBelt(sg*235,0,.3);speedFx(p.x,p.y,sg,15,"#e0654a");
    [0,.14,.28].forEach((tt,i)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
      maSwing({angle:aimAngle(),range:126,arc:104,dmgMult:1.25,knock:160,postureMult:1.4,
        flow:6,weaponDef:def,baseDmg:bd,tags:["近戰","位移","持續"],
        fxKind:"martial",fxStep:i,fxPower:.5},{charged:true,bleedStacks:1});}}));
    floater(p.x,p.y-58,"隱身突進斬！","#e0654a",17);
  }else if(art.id==="wumingQiang"){
    if(G.maRes.endurance<20){toast("耐力不足——旋槍連舞需耐力 20。");return;}
    G.maRes.endurance-=20;deflectProjectiles();
    const bd=effBaseDmg(),n=3+Math.round(charge*2);
    airRing(p.x,p.y,p.z+58,150,weaponVfx(def).c,.7);
    for(let i=0;i<n;i++)G.pending.push({t:i*.17,fn:()=>{if(G.dead)return;
      if(maXinfaLv(art)>=10)dashBelt(aimSign()*36,0,.1);
      maSwing({angle:aimAngle()+i*2.1,range:def.range+30,arc:360,dmgMult:1.05,
        knock:220,postureMult:1.3,flow:5,weaponDef:def,baseDmg:bd,
        tags:["近戰","範圍","蓄力"],fxKind:"spin",fxStep:i%3,fxPower:.5},{charged:true});}});
    floater(p.x,p.y-58,"旋槍連舞！","#ecd28a",17);
  }else if(art.id==="jingshenQiang"){
    p.invuln=Math.max(p.invuln,.5);
    const bd=effBaseDmg();
    [0,.13,.26,.39,.52].forEach((tt,i)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
      dashBelt(aimSign()*30,0,.08);
      maSwing({angle:aimAngle(),range:168,arc:48,dmgMult:i===4?1.8:1.05,knock:150,
        postureMult:1.5,flow:5,weaponDef:def,baseDmg:bd,tags:["近戰","蓄力"],
        fxKind:"martial",fxStep:i%3,fxPower:.4+i*.1},{charged:true});}}));
    floater(p.x,p.y-58,"連環刺！霸體","#ecd28a",17);
  }else if(art.id==="fengleiQiang"){
    p.invuln=Math.max(p.invuln,.45);
    const bd=effBaseDmg();
    [0,.14,.28,.42].forEach((tt,i)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
      dashBelt(aimSign()*32,0,.08);
      maSwing({angle:aimAngle(),range:166,arc:52,dmgMult:i===3?1.9:1.1,knock:180,
        postureMult:1.7,flow:6,weaponDef:def,baseDmg:bd,tags:["近戰","蓄力"],
        fxKind:"martial",fxStep:i%3,fxPower:.4+i*.14},{charged:true,warGain:2});}}));
    buff.cuiguT=5;buff.drT=Math.max(buff.drT,3);
    floater(p.x,p.y-58,"連刺摧鼓！增傷減傷","#d9a441",17);
  }else if(art.id==="xuanfengQiang"){
    const bd=effBaseDmg(),n=3+Math.round(charge*3);
    airRing(p.x,p.y,p.z+58,148,weaponVfx(def).c,.7);
    for(let i=0;i<n;i++)G.pending.push({t:i*.15,fn:()=>{if(G.dead)return;
      maSwing({angle:aimAngle()+i*2.1,range:def.range+32,arc:360,dmgMult:.95,
        knock:200,postureMult:1.3,flow:5,weaponDef:def,baseDmg:bd,
        tags:["近戰","範圍","蓄力"],fxKind:"spin",fxStep:i%3,fxPower:.5},{charged:true});}});
    floater(p.x,p.y-58,"旋槍蓄力·"+n+"段！","#ecd28a",17);
    maOpenDerive("sanlian",art.id,1.8);
  }else if(art.id==="quyeQiang"){
    maSwing({angle:a,range:def.range+58,arc:168,dmgMult:2.1+charge*.8,knock:420,
      postureMult:2.6,flow:10,tags:["近戰","範圍","蓄力"],fxKind:"heavy",fxPower:.8},
      {charged:true,knockdown:true});
    groundRing(p.x+sg*84,p.y,150,weaponVfx(def).c2,.6,4.8);
    dustPuff(p.x+sg*84,p.y,15,sg);G.shake=Math.max(G.shake,7);
    floater(p.x,p.y-58,"蓄力橫掃！","#ecd28a",17);
    maOpenDerive("hengsao",art.id,1.8);
  }
  updateHud();
}
function maMartial(art){
  const p=G.player,def=curWeapon().def,buff=maEnsure(),sg=aimSign(),a=aimAngle();
  if(G.martialCd>0||p.stagger>0)return false;
  G.martialCd=art.moves.martial.cd*skillCdMult();
  G.deriveWindow=Math.max(G.deriveWindow,1.35);flowGain(8);
  calliFx(art.moves.martial.name,PATHS[art.path].color,36);
  const bd=effBaseDmg();
  if(art.id==="wumingJian"){
    const n=nearestEnemy(340);
    buff._feijianMark={x:p.x,y:p.y,until:G.time+4.5}; /* 留位：特殊鍵換回劍痕 */
    spawnProj({x:p.x+sg*24,y:p.y,vx:sg*860,vy:0,r:12,life:.42,z:52,
      dmg:skillDmg(1.2),kind:"swordqi",pierce:true,posture:26,
      maCtx:{artId:art.id}});
    G.pending.push({t:.14,fn:()=>{if(G.dead)return;
      if(n&&n.hp>0){p.x=clampStageX(n.x-signOf(n.x-p.x||sg)*66);p.y=beltY(n.y);
        p.faceSign=signOf(n.x-p.x||sg);p.face=p.faceSign>0?0:Math.PI;}
      else dashBelt(sg*210,0,.22);
      ghostAt(p.x-sg*40,p.y,p.z,sg,def.id);
      maSwing({angle:aimAngle(),range:118,arc:96,dmgMult:1.45,knock:180,postureMult:1.6,
        flow:7,weaponDef:def,baseDmg:bd,tags:["近戰","位移"],fxKind:"martial",fxPower:.6},
        {martial:true});
      floater(p.x,p.y-58,"飛劍式！再按 E 連環斬 · ←+K 換回劍痕","#bfe3d8",16);}});
    maOpenDerive("lianhuan",art.id,1.7);
  }else if(art.id==="jiuhengJian"){
    dashBelt(sg*190,0,.2);speedFx(p.x,p.y,sg,14,"#e0654a");
    maSwing({angle:a,range:128,arc:88,dmgMult:1.5,knock:180,postureMult:1.6,flow:7,
      tags:["近戰","位移","持續"],fxKind:"martial",fxPower:.6},
      {martial:true,bleedStacks:1});
    floater(p.x,p.y-58,"衝刺裂傷斬！再按 E 四段連斬","#e0654a",16);
    maOpenDerive("siliang",art.id,1.7);
  }else if(art.id==="wumingQiang"){
    const hits=maCone(def.range+52,84,1.35,{knock:120,posture:52,fxKind:"martial",fxPower:.6},
      {martial:true,rootDur:2+(maXinfaLv(art)>=5?1:0)});
    if(hits>0){
      G.maRes.endurance=clamp(G.maRes.endurance+30,0,100);
      buff.hasteT=3;
      floater(p.x,p.y-64,"定身！耐力 +30 · 加速","#7fd8b8",16);
      maOpenDerive("lianzi",art.id,1.7);
    }else floater(p.x,p.y-58,"定身槍勢（未命中）","#e8cf96",14);
  }else if(art.id==="jingshenQiang"){
    buff.tierCount=0;buff.tierWindow=1.35;
    airRing(p.x,p.y,p.z+58,150,weaponVfx(def).c,.75);
    for(let i=0;i<6;i++)G.pending.push({t:i*.16,fn:()=>{if(G.dead)return;
      maSwing({angle:aimAngle()+i*2.1,range:def.range+34,arc:i%2?360:132,
        dmgMult:.92,knock:170,postureMult:1.3,flow:5,weaponDef:def,baseDmg:bd,
        tags:["近戰","範圍"],fxKind:"spin",fxStep:i%3,fxPower:.45},
        {martial:true,tierCount:true});}});
    G.pending.push({t:1.08,fn:()=>{if(G.dead)return;
      const lv=maXinfaLv(art),cnt=buff.tierCount;
      const tier=cnt>=(lv>=10?8:10)?3:cnt>=5?2:cnt>=1?1:0;
      buff.tierWindow=0;
      if(tier>0){buff.tier=tier;buff.tierT=12+(lv>=5?4:0);
        const names=["","滴水","湧泉","江流"];
        banner("驚神"+names[tier],"連擊 "+cnt+" · 增益 "+buff.tierT.toFixed(0)+" 秒");
        calliFx(names[tier],"#bfe3d8",38);
        floater(p.x,p.y-72,"舞槍連擊 "+cnt+" · "+names[tier]+"！","#bfe3d8",18);}
      else floater(p.x,p.y-64,"舞槍連擊 "+cnt+"（未進階）","#e8cf96",14);
      updateHud();}});
    floater(p.x,p.y-58,"舞槍驚神！累積連擊","#bfe3d8",16);
  }else if(art.id==="fengleiQiang"){
    const lv=maXinfaLv(art),r=lv>=5?330:270;
    G.shake=Math.max(G.shake,7);
    groundRing(p.x,p.y,r*.82,"#d9a441",.65,5);
    airRing(p.x,p.y,p.z+58,110,"#d9a441",.6);
    calliFx("震懾","#d9a441",32,p.x,p.y);
    const hits=maAoe(p.x,p.y,r,1.05,{knock:160,posture:58,stun:.45},
      {martial:true,taunt:3.5,warGain:0});
    G.maRes.fenglei=clamp(G.maRes.fenglei+25,0,100);
    const st=styleInfo();
    if((st.active&&st.path==="zhong")||lv>=15)buff.drT=Math.max(buff.drT,4);
    floater(p.x,p.y-64,"挑槍震波！嘲諷震懾 · 戰意 +25","#d9a441",16);
    if(hits>0)maOpenDerive("fengleiLianzi",art.id,1.8);
  }else if(art.id==="xuanfengQiang"){
    const cx=p.x+sg*130;
    G.enemies.forEach(e=>{if(e.hp<=0)return;
      if(Math.abs(e.x-cx)<230&&Math.abs(e.y-p.y)<96){
        e.vx+=signOf(cx-e.x)*620;e.vy+=(p.y-e.y)*4.2;
        e.root=Math.max(e.root,.8*controlMult());
        tetherFx(e,weaponVfx(def).c2,"hook");}});
    maSwing({angle:a,range:def.range+52,arc:150,dmgMult:1.45,knock:120,postureMult:1.7,
      flow:8,tags:["近戰","控制","範圍"],fxKind:"martial",fxPower:.65},
      {martial:true,qiangshiGain:6});
    groundRing(cx,p.y,150,weaponVfx(def).c2,.6,4.4);
    floater(p.x,p.y-58,"轉槍聚攏！再按同鍵三連刺","#bfe3d8",16);
    maOpenDerive("sanlian",art.id,1.8);
  }else if(art.id==="quyeQiang"){
    const lv=maXinfaLv(art);
    buff.stanceT=lv>=5?1.7:1.2;
    buff.stanceCrit=lv>=10;
    p.blocking=true;p.deflectT=Math.max(p.deflectT,buff.stanceT*.8);
    domeFx("#bfe3d8");airRing(p.x,p.y,p.z+60,80,"#bfe3d8",.6);
    groundRing(p.x,p.y,96,"#bfe3d8",.55,3.6);
    floater(p.x,p.y-64,"立架防禦！紅光卸勢反擊","#bfe3d8",17);
    if(lv>=15&&buff.fengruiT>0)G.martialCd=0;
  }
  updateHud();return true;
}
function maDeriveExec(art,kind){
  const p=G.player,def=curWeapon().def,buff=maEnsure(),sg=aimSign(),bd=effBaseDmg();
  const deriveName2=(art.moves.derivative[0]||{}).name||"派生";
  calliFx(deriveName2,PATHS[art.path].color,32);
  const empowered=buff.fengruiT>0&&(art.id==="xuanfengQiang"||art.id==="quyeQiang");
  if(kind==="lianhuan"){
    [0,.18].forEach((tt,i)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
      dashBelt(aimSign()*64,0,.14);
      maSwing({angle:aimAngle(),range:120,arc:100,dmgMult:i===1?1.65:1.25,knock:200,
        postureMult:1.6,flow:7,weaponDef:def,baseDmg:bd,tags:["近戰"],
        fxKind:"derive",fxStep:i,fxPower:.55+i*.2},{derive:true});
      if(i===1){buff.shieldT=3;buff.shieldAmt=70;
        domeFx("#bfe3d8");airRing(p.x,p.y,p.z+60,76,"#bfe3d8",.6);
        floater(p.x,p.y-72,"真氣護盾！蓄力劍氣增道","#bfe3d8",16);updateHud();}}}));
  }else if(kind==="siliang"){
    for(let i=0;i<4;i++)G.pending.push({t:i*.15,fn:()=>{if(G.dead)return;
      const n=nearestEnemy(300);if(n){p.vx+=signOf(n.x-p.x)*300;p.vy+=(n.y-p.y)*3.4;}
      maSwing({angle:aimAngle(),range:122,arc:96,dmgMult:i===3?1.6:1.05,knock:170,
        postureMult:1.4,flow:6,weaponDef:def,baseDmg:bd,tags:["近戰","持續"],
        fxKind:"derive",fxStep:i%3,fxPower:.4+i*.12},{derive:true,bleedStacks:1});}});
    floater(p.x,p.y-64,"四段連斬！疊流血","#e0654a",16);
  }else if(kind==="lianzi"||kind==="fengleiLianzi"){
    [0,.15,.3].forEach((tt,i)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
      dashBelt(aimSign()*44,0,.1);
      maSwing({angle:aimAngle(),range:170,arc:50,dmgMult:i===2?1.7:1.2,knock:150,
        postureMult:1.6,flow:6,weaponDef:def,baseDmg:bd,tags:["近戰"],
        fxKind:"derive",fxStep:i,fxPower:.45+i*.15},
        {derive:true,warGain:art.id==="fengleiQiang"?3:0});}}));
    floater(p.x,p.y-64,"派生連刺！","#ecd28a",16);
  }else if(kind==="sanlian"){
    [0,.15,.3].forEach((tt,i)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
      dashBelt(aimSign()*52,0,.12);
      maSwing({angle:aimAngle(),range:172,arc:52,
        dmgMult:(i===2?1.75:1.2)*(empowered?1.3:1),knock:170,postureMult:1.6,flow:7,
        weaponDef:def,baseDmg:bd,tags:["近戰","位移"],fxKind:"derive",fxStep:i,
        fxPower:.5+i*.16,fxEmpowered:empowered},
        {derive:true,qiangshiGain:12*(maXinfaLv(art)>=5?1.5:1)});}}));
    floater(p.x,p.y-64,"三連刺！"+(empowered?"鋒銳疊印記":"回槍勢"),"#bfe3d8",16);
  }else if(kind==="hengsao"||kind==="counter"){
    const crit=kind==="counter"&&buff.stanceCrit;
    dashBelt(sg*70,0,.14);
    maSwing({angle:aimAngle(),range:def.range+56,arc:158,
      dmgMult:(kind==="counter"?2.0:1.7)*(empowered?1.3:1),knock:340,postureMult:2.0,
      flow:8,critForce:crit,tags:["近戰","範圍"],fxKind:"derive",fxPower:.7,
      fxEmpowered:empowered||crit},{derive:true,qiangshiGain:12});
    groundRing(p.x+sg*80,p.y,140,weaponVfx(def).c2,.55,4.4);
    floater(p.x,p.y-64,(kind==="counter"?"立架反擊":"橫掃派生")+"！"+
      (empowered?"鋒銳疊印記":"回槍勢"),"#bfe3d8",16);
    buff.stanceCrit=false;
  }else if(kind==="jingshenExtra"){
    maSwing({angle:aimAngle(),range:def.range+52,arc:150,dmgMult:1.8,knock:320,
      postureMult:1.9,flow:8,tags:["近戰","範圍"],fxKind:"derive",fxPower:.7},
      {derive:true,bleedStacks:1,armorBreak:2});
    floater(p.x,p.y-64,"江流追加掃擊！","#bfe3d8",16);
  }else{
    dashBelt(sg*150,0,.18);
    maSwing({angle:aimAngle(),range:def.range+36,arc:def.arc+24,dmgMult:1.75,knock:260,
      postureMult:1.7,flow:7,tags:["近戰","位移"],fxKind:"derive",fxPower:.65},
      {derive:true});
    floater(p.x,p.y-64,deriveName2+"！","#ecd28a",16);
  }
  G.deriveWindow=Math.max(G.deriveWindow,.9);
  updateHud();return true;
}
function maSpecial(art){
  const p=G.player,def=curWeapon().def,buff=maEnsure(),sg=aimSign(),bd=effBaseDmg();
  calliFx(art.moves.special.name,PATHS[art.path].color,32);
  if(art.id==="wumingJian"){
    if(buff._feijianMark&&G.time<buff._feijianMark.until&&buff.returnT<=0){
      /* 飛劍留位換位：換回劍痕並回斬（不耗耐力） */
      const m=buff._feijianMark;buff._feijianMark=null;
      ghostAt(p.x,p.y,p.z,sg,def.id);
      p.x=clampStageX(m.x);p.y=beltY(m.y);p.invuln=Math.max(p.invuln,.3);
      maSwordQi(1,2,{slow:3,mult:1.1});
      floater(p.x,p.y-58,"換回劍痕！回斬減速","#bfe3d8",16);
    }else if(buff.returnT>0){
      buff.returnT=0;dashBelt(sg*215,0,.22);speedFx(p.x,p.y,sg,13,"#bfe3d8");
      maSwing({angle:aimAngle(),range:120,arc:96,dmgMult:1.5,knock:200,postureMult:1.6,
        flow:7,tags:["近戰","位移"],fxKind:"derive",fxPower:.6},{special:true});
      floater(p.x,p.y-58,"突進回身！接輕擊","#bfe3d8",16);
    }else{
      if(G.maRes.endurance<20){toast("耐力不足——退亦有方需耐力 20。");return false;}
      G.maRes.endurance-=20;
      dashBelt(-sg*140,0,.26);ghostAt(p.x+sg*60,p.y,p.z,sg,def.id);
      maSwordQi(1,2,{slow:3,mult:.9});
      buff.returnT=2.2;
      if(maXinfaLv(art)>=10)buff.nextTriple=6;
      floater(p.x,p.y-58,"退亦有方！減速"+(maXinfaLv(art)>=10?" · 下蓄三道":"")+" · 再按 ←+K 回身","#bfe3d8",15);
    }
  }else if(art.id==="jiuhengJian"){
    if(G.maRes.endurance<15){toast("耐力不足——後閃血爆需耐力 15。");return false;}
    G.maRes.endurance-=15;
    const ox=p.x,oy=p.y;
    dashBelt(-sg*165,0,.26);ghostAt(ox,oy,p.z,sg,def.id);
    [0,.14,.28].forEach((tt,i)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
      maAoe(ox+sg*70,oy,132,1.05,{knock:180,posture:34},
        {special:true,bleedStacks:1});}}));
    G.pending.push({t:.34,fn:()=>{if(!G.dead){
      const n=maBloodBurst({x:ox,y:oy},art);
      if(!n)floater(p.x,p.y-64,"後閃多段斬（無滿層目標）","#e8cf96",14);}}});
    floater(p.x,p.y-58,"後閃血爆！","#e0654a",16);
  }else if(art.id==="wumingQiang"){
    dashBelt(sg*185,0,.22);speedFx(p.x,p.y,sg,13,weaponVfx(def).c);
    maSwing({angle:aimAngle(),range:def.range+48,arc:150,dmgMult:1.65,knock:340,
      postureMult:1.9,flow:8,tags:["近戰","位移","範圍"],fxKind:"martial",fxPower:.65},
      {special:true});
    floater(p.x,p.y-58,"躍進橫掃！","#ecd28a",16);
  }else if(art.id==="jingshenQiang"){
    const tier=buff.tier,lv=maXinfaLv(art);
    const range=def.range+44+tier*18,arc=132+tier*22;
    maSwing({angle:aimAngle(),range,arc,dmgMult:1.35+tier*.35,knock:340,
      postureMult:1.9,flow:8,tags:["近戰","範圍","持續"],fxKind:"martial",fxPower:.55+tier*.15},
      {special:true,armorBreak:tier>=2?2:0,bleedStacks:tier>=3?1:0});
    groundRing(p.x+sg*80,p.y,130+tier*24,weaponVfx(def).c2,.55,4.4);
    floater(p.x,p.y-58,"掄槍橫掃！"+["（未進階）","·滴水","·湧泉降防","·江流流血"][tier],"#bfe3d8",16);
    if(tier>=3)maOpenDerive("jingshenExtra",art.id,1.6);
  }else if(art.id==="fengleiQiang"){
    if(G.maRes.fenglei<40){toast("戰意不足——迴旋踢下砸需戰意 40（嘲諷/命中累積）。");return false;}
    G.maRes.fenglei-=40;
    p.vz=Math.max(p.vz,340);p.jumps=Math.max(p.jumps,1);
    dashBelt(sg*150,0,.24);
    G.pending.push({t:.22,fn:()=>{if(G.dead)return;
      p.vz=-760;p.fallAtk=true;
      maAoe(p.x,p.y,168,1.95,{knock:420,posture:66,stun:.6,groundOnly:false},
        {special:true,vulnDur:maXinfaLv(art)>=10?8:4,bossRefund:true});
      groundRing(p.x,p.y,184,"#d9a441",.65,5.2);
      addFx({type:"cracks",x:p.x,y:p.y,r:132,color:"#2b2f2b",max:.85,
        seeds:Array.from({length:9},()=>rand(0,6.28))});
      dustPuff(p.x,p.y,17,sg);G.shake=Math.max(G.shake,9);
      floater(p.x,p.y-64,"迴旋踢下砸！易傷","#d9a441",17);}});
    floater(p.x,p.y-58,"迴旋踢（騰空）","#e8cf96",15);
  }else if(art.id==="xuanfengQiang"){
    const n=nearestEnemy(380);
    buff._qiangMark={x:p.x,y:p.y,until:G.time+4.5}; /* 留位：再按特殊鍵換回槍痕 */
    if(buff._qiangBack&&G.time<buff._qiangBack.until){
      const m=buff._qiangBack;buff._qiangBack=null;
      ghostAt(p.x,p.y,p.z,sg,def.id);
      p.x=clampStageX(m.x);p.y=beltY(m.y);p.invuln=Math.max(p.invuln,.3);
      maSwing({angle:aimAngle(),range:166,arc:120,dmgMult:1.5,knock:300,
        postureMult:1.7,flow:8,weaponDef:def,baseDmg:bd,
        tags:["近戰","位移"],fxKind:"spin",fxPower:.65},
        {special:true,qiangshiGain:6});
      floater(p.x,p.y-58,"換回槍痕！回身橫掃","#bfe3d8",16);
      updateHud();return true;
    }
    spawnProj({x:p.x+sg*24,y:p.y,vx:sg*880,vy:0,r:11,life:.45,z:50,
      dmg:skillDmg(1.1),kind:"needle",pierce:false,posture:28,maCtx:{artId:art.id}});
    G.pending.push({t:.15,fn:()=>{if(G.dead)return;
      if(n&&n.hp>0){p.x=clampStageX(n.x-signOf(n.x-p.x||sg)*68);p.y=beltY(n.y);
        p.faceSign=signOf(n.x-p.x||sg);p.face=p.faceSign>0?0:Math.PI;}
      else dashBelt(sg*220,0,.22);
      ghostAt(p.x-sg*44,p.y,p.z,sg,def.id);
      maSwing({angle:aimAngle(),range:166,arc:54,dmgMult:1.6,knock:200,postureMult:1.7,
        flow:8,weaponDef:def,baseDmg:bd,tags:["近戰","位移"],fxKind:"martial",fxPower:.65},
        {special:true,qiangshiGain:6});
      buff._qiangBack=buff._qiangMark;
      floater(p.x,p.y-58,"擲槍閃身！再按同鍵三連刺 · 再按 ←+K 換回槍痕","#bfe3d8",16);}});
    maOpenDerive("sanlian",art.id,1.8);
  }else if(art.id==="quyeQiang"){
    const bd2=bd;
    dashBelt(sg*205,0,.26);speedFx(p.x,p.y,sg,14,weaponVfx(def).c);
    [0,.16,.32].forEach((tt,i)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
      maSwing({angle:aimAngle()+i*2.1,range:def.range+36,arc:360,dmgMult:1.05,
        knock:240,postureMult:1.5,flow:6,weaponDef:def,baseDmg:bd2,
        tags:["近戰","位移","範圍"],fxKind:"spin",fxStep:i,fxPower:.55},
        {special:true,qiangshiGain:3});}}));
    floater(p.x,p.y-58,"背槍旋衝！再按同鍵橫掃派生","#bfe3d8",16);
    maOpenDerive("hengsao",art.id,1.8);
  }
  G.deriveWindow=Math.max(G.deriveWindow,1.1);
  updateHud();return true;
}
function maCommand(cmd,art){
  const p=G.player,def=curWeapon().def,sg=aimSign(),a=aimAngle(),bd=effBaseDmg();
  const cmdDef=art.moves.commands.find(c=>c.id===cmd);
  const name=cmdDef?cmdDef.name:art.moves.special.name;
  if(cmd==="back")return maSpecial(art);
  if(cmd==="launch"){
    if(p.inner<8){toast("內力不足——挑飛招需內力 8，命中可回氣。");return false;}
    p.inner-=8;flowGain(6);
    updraftFx(p.x+sg*def.range*.7,p.y,weaponVfx(def).c2);
    calliFx(name,PATHS[art.path].color,32);
    maSwing({angle:a,range:def.range+42,arc:def.arc+34,dmgMult:1.5,postureMult:1.6,
      flow:6,launch:560,tags:["近戰","浮空"],fxKind:"launch",fxPower:.65},
      {command:true,bleedStacks:art.id==="jiuhengJian"?1:0});
    G.deriveWindow=Math.max(G.deriveWindow,1.2);
    floater(p.x,p.y-58,"搓招·"+name+"！挑飛後跳起追擊","#7fd8b8",15);
    return true;
  }
  if(cmd==="dash"||cmd==="airDash"){
    const air=cmd==="airDash";
    const ahead=G.enemies.filter(en=>en.hp>0&&(en.x-p.x)*sg>0&&Math.abs(en.y-p.y)<90)
      .sort((x,y)=>Math.abs(x.x-p.x)-Math.abs(y.x-p.x))[0];
    let dashDist=air?190:215;
    if(ahead)dashDist=clamp(Math.abs(ahead.x-p.x)-def.range*.55,46,dashDist);
    dashBelt(sg*dashDist,0,.22);
    if(air)p.vz=Math.max(p.vz,90);
    speedFx(p.x,p.y,sg,13,weaponVfx(def).c);
    maSwing({angle:a,range:def.range+48,arc:def.arc+22,dmgMult:1.6,postureMult:1.5,
      flow:6,tags:["近戰","位移"],fxKind:air?"air":"dash",fxPower:.55},
      {command:true,bleedStacks:art.id==="jiuhengJian"?1:0,
       qiangshiGain:(art.id==="xuanfengQiang"||art.id==="quyeQiang")?3:0});
    G.deriveWindow=Math.max(G.deriveWindow,1.05);
    floater(p.x,p.y-58,"搓招·"+name+"！","#a8d8c8",16);
    return true;
  }
  if(cmd==="anti"||cmd==="airLaunch"){
    if(p.z<=12){p.vz=Math.max(p.vz,300);p.jumps=Math.max(p.jumps,1);
      groundRing(p.x,p.y,58,"#a8d8c8",.45,2.6);}
    else p.vz=Math.max(p.vz,120);
    updraftFx(p.x+sg*def.range*.65,p.y,weaponVfx(def).c2);
    maSwing({angle:a,range:def.range+38,arc:def.arc+28,dmgMult:1.45,postureMult:1.5,
      flow:6,launch:545,tags:["近戰","浮空"],fxKind:"launch",fxPower:.6},
      {command:true,bleedStacks:art.id==="jiuhengJian"?1:0});
    floater(p.x,p.y-58,"搓招·"+name+"！","#a8d8c8",16);
    return true;
  }
  if(cmd==="low"){
    maSwing({angle:a,range:def.range+34,arc:def.arc+40,dmgMult:1.2,postureMult:1.3,
      knock:120,flow:5,tags:["近戰"],fxKind:"light",fxStep:1,fxPower:.4},
      {command:true,bleedStacks:art.id==="jiuhengJian"?1:0});
    dustPuff(p.x+sg*70,p.y,9,sg);
    floater(p.x,p.y-58,"搓招·"+name+"！","#e8cf96",16);
    return true;
  }
  if(cmd==="groundSlam"){
    G.shake=Math.max(G.shake,8);
    spawnSwingFx(def,{kind:"heavy",power:.9,range:def.range+30});
    maAoe(p.x,p.y,160,1.55,{posture:58,knock:360,stun:.55},
      {command:true,bleedStacks:art.id==="jiuhengJian"?1:0});
    groundRing(p.x,p.y,176,weaponVfx(def).c2,.65,5);
    dustPuff(p.x,p.y,16,sg);leafBlast(p.x,p.y,sg,9);
    G.deriveWindow=Math.max(G.deriveWindow,1.2);
    floater(p.x,p.y-58,"搓招·"+name+"！","#ecd28a",16);
    return true;
  }
  if(cmd==="slam"){
    const cs=comboEnsure();if(cs)cs.slamFlag=true;
    p.fallAtk=true;p.vz=-1080;p.faceSign=sg;p.face=sg>0?0:Math.PI;
    speedFx(p.x,p.y,sg,14,"#ecd28a");ghostAt(p.x,p.y,p.z,sg,def.id);
    floater(p.x,p.y-58,"搓招·"+art.moves.airFall.name+"！","#ecd28a",16);
    return true;
  }
  return false;
}
function maSkill(i,art){
  const p=G.player,def=curWeapon().def,buff=maEnsure(),sg=aimSign();
  const sk=art.skills[i];if(!sk)return false;
  const name=sk[0],kind=sk[2],cd=sk[3],cost0=sk[4];
  if(G.cds[i]>0)return false;
  const cost=Math.round(cost0*(isMastery(def.id)?1:1.15));
  if(p.inner<cost){toast("內力不足（"+name+" 需 "+cost+"）。");return false;}
  p.inner-=cost;G.cds[i]=cd*(isMastery(def.id)?1:1.1)*skillCdMult();
  G.deriveWindow=Math.max(G.deriveWindow,1.15);flowGain(6);
  calliFx(name,PATHS[art.path].color,32);
  const bd=effBaseDmg(),mult=isMastery(def.id)?1:.88;
  const tags=KIND_TAGS[kind]||["近戰"];
  const ctx={skill:true,
    bleedStacks:art.id==="jiuhengJian"?(kind==="proj"?2:1):0,
    qiangshiGain:(art.id==="xuanfengQiang"||art.id==="quyeQiang")?4:0,
    warGain:art.id==="fengleiQiang"?4:0,
    tierCount:art.id==="jingshenQiang"&&buff.tierWindow>0};
  const swing=o=>maSwing(Object.assign({angle:aimAngle(),weaponDef:def,baseDmg:bd,tags},o),ctx);
  if(kind==="rush3"){
    [0,.17,.34].forEach((tt,j)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
      dashBelt(aimSign()*82,0,.13);
      swing({range:def.range+34,arc:def.arc,dmgMult:(j===2?1.95:1.15)*mult,
        knock:j===2?340:130,postureMult:1.4,flow:4,fxKind:"martial",fxStep:j,
        fxPower:j===2?.65:.3});}}));
  }else if(kind==="thrust3"){
    [0,.15,.3].forEach((tt,j)=>G.pending.push({t:tt,fn:()=>{if(G.dead)return;
      dashBelt(aimSign()*36,0,.1);
      swing({range:def.range+68,arc:52,dmgMult:1.3*mult,knock:110,postureMult:1.5,
        flow:4,fxKind:"martial",fxStep:j,fxPower:.35+j*.18});}}));
  }else if(kind==="proj"){
    spawnSwingFx(def,{kind:"martial",power:.55,range:def.range+40});
    const tm=supportTagMods(["投射"]);
    const n=1+(tm.extraProj||0)+(typeof resonanceLv==="function"&&resonanceLv("lei")>0?2:0);
    for(let j=0;j<n;j++)
      spawnProj({x:p.x+sg*24,y:beltY(p.y+(j-(n-1)/2)*18),vx:sg*800,
        vy:(j-(n-1)/2)*42,r:13,life:.85,z:52,dmg:skillDmg(1.9*mult*(1+(tm.dmg||0))),
        kind:"swordqi",pierce:true,posture:30,chain:tm.chain||0,
        maCtx:{bleedStacks:ctx.bleedStacks,artId:art.id}});
  }else if(kind==="guard"){
    G.buffs.block=1.05;p.deflectT=1.05;deflectProjectiles();
    if(art.id==="wumingJian"){buff.shieldT=3;buff.shieldAmt=70;}
    if(art.id==="quyeQiang"){buff.stanceT=Math.max(buff.stanceT,1.2);
      buff.stanceCrit=maXinfaLv(art)>=10;}
    domeFx("#a8d8c8");airRing(p.x,p.y,p.z+60,74,"#a8d8c8",.6);
    floater(p.x,p.y-70,name,"#a8d8c8",17);
  }else if(kind==="rain"){
    const pt=aimPoint(460);
    for(let j=0;j<14;j++)G.pending.push({t:j*.09,fn:()=>{
      const x=pt.x+rand(-150,150),y=beltY(pt.y+rand(-62,62));
      G.particles.push({x,y,vx:0,vy:0,vz:0,z:235,t:.24,max:.24,color:def.color,r:3,sword:true});
      maAoe(x,y,62,.95*mult,{posture:18},ctx);
      burst(x,y,def.color,7,160);groundRing(x,y,56,weaponVfx(def).c,.42,2.6);}});
  }else if(kind==="spin"){
    swing({arc:360,range:def.range+36,dmgMult:1.9*mult,knock:380,postureMult:1.8,
      flow:7,fxKind:"spin",fxPower:.7});
    airRing(p.x,p.y,p.z+58,def.range+40,weaponVfx(def).c,.65);
    groundRing(p.x,p.y,def.range+56,weaponVfx(def).c2,.55,3.4);
    burst(p.x,p.y,PATHS[art.path].color,20,260);G.shake=Math.max(G.shake,6);
  }else if(kind==="sweep"){
    swing({arc:Math.min(320,def.arc+84),range:def.range+48,dmgMult:1.85*mult,knock:420,
      postureMult:1.8,flow:7,fxKind:"martial",fxPower:.7});
    addFx({type:"wave",x:p.x+sg*(def.range+30),y:p.y,vx:sg*420,r:82,
      color:weaponVfx(def).c,max:.5,width:4});
    leafBlast(p.x+sg*70,p.y,sg,9);burst(p.x+sg*70,p.y,def.color,16,220);
    if(art.id==="xuanfengQiang")maOpenDerive("sanlian",art.id,1.6);
    if(art.id==="quyeQiang")maOpenDerive("hengsao",art.id,1.6);
  }else if(kind==="launch"){
    updraftFx(p.x+sg*def.range*.7,p.y,weaponVfx(def).c2);
    swing({arc:def.arc+28,range:def.range+38,dmgMult:1.5*mult,knock:150,
      postureMult:1.6,launch:545,flow:6,fxKind:"launch",fxPower:.6});
  }else if(kind==="dashLine"){
    speedFx(p.x,p.y,sg,15,weaponVfx(def).c);
    const ox=p.x,oy=p.y;dashBelt(sg*255,0,.26);
    slashFx(p.x+sg*44,p.y,sg,weaponVfx(def).c,false);
    maCtxSet(ctx,0.7);
    G.enemies.slice().forEach(e=>{if(e.hp<=0)return;
      if(pointSegDist(e.x,e.y,ox,oy,p.x,p.y)<58)
        hitEnemy(e,bd*1.9*mult,{knock:240,knockAngle:sg>0?0:Math.PI,posture:40});});
    swing({range:def.range+32,arc:54,dmgMult:.8*mult,flow:5,fxKind:"dash",fxPower:.6});
    if(art.id==="xuanfengQiang")maOpenDerive("sanlian",art.id,1.6);
  }else if(kind==="stance"){
    G.buffs.stealth=Math.max(G.buffs.stealth,1.6);
    G.buffs.stance=Math.max(G.buffs.stance,2);
    ghostAt(p.x-sg*36,p.y,p.z,sg,def.id);
    airRing(p.x,p.y,p.z+58,70,"#e0654a",.6);
    floater(p.x,p.y-70,name+"！隱身加速","#e0654a",17);
  }else{
    swing({dmgMult:1.5*mult,flow:6,fxKind:"martial",fxPower:.55});
  }
  updateHud();return true;
}
function maSwapIn(art){
  const p=G.player,def=curWeapon().def,buff=maEnsure(),sg=aimSign();
  if(art.id==="wumingJian"){
    const st=styleInfo(),dao=st.active&&st.path==="feng"?3:1;
    maSwordQi(dao,2,{pierce:dao>=3,mult:.85});
    floater(p.x,p.y-66,"易武·切入橫斬劍氣"+dao+"道","#bfe3d8",15);
  }else if(art.id==="jiuhengJian"){
    dashBelt(sg*90,0,.16);
    maSwing({angle:aimAngle(),range:132,arc:64,dmgMult:1.35,knock:160,postureMult:1.5,
      flow:7,tags:["近戰","位移","持續"],fxKind:"swap",fxPower:.55},
      {swap:true,bleedStacks:2});
    floater(p.x,p.y-66,"易武·切入突刺 流血+2","#e0654a",15);
  }else if(art.id==="wumingQiang"){
    maSwing({angle:aimAngle(),range:def.range+44,arc:140,dmgMult:1.3,knock:260,
      postureMult:1.7,flow:7,tags:["近戰","範圍","控制"],fxKind:"swap",fxPower:.55},
      {swap:true,rootDur:.9});
    floater(p.x,p.y-66,"易武·切入橫掃定身","#7fd8b8",15);
  }else if(art.id==="jingshenQiang"){
    maSwing({angle:aimAngle(),range:def.range+44,arc:140,dmgMult:1.35,knock:280,
      postureMult:1.6,flow:7,tags:["近戰","範圍"],fxKind:"swap",fxPower:.55},{swap:true});
    floater(p.x,p.y-66,"易武·切入掃擊（保留階級）","#bfe3d8",15);
  }else if(art.id==="fengleiQiang"){
    groundRing(p.x,p.y,150,"#d9a441",.55,4.4);
    maAoe(p.x,p.y,185,.95,{knock:220,posture:44,stun:.35},
      {swap:true,taunt:1.8});
    floater(p.x,p.y-66,"易武·切入震波嘲諷","#d9a441",15);
  }else if(art.id==="xuanfengQiang"){
    dashBelt(sg*80,0,.14);
    maSwing({angle:aimAngle(),range:168,arc:54,dmgMult:1.4,knock:180,postureMult:1.6,
      flow:7,tags:["近戰","位移"],fxKind:"swap",fxPower:.55},
      {swap:true,qiangshiGain:6});
    maOpenDerive("sanlian",art.id,1.8);
    floater(p.x,p.y-66,"易武·切入突刺 再按同鍵三連刺","#bfe3d8",15);
  }else if(art.id==="quyeQiang"){
    maSwing({angle:aimAngle(),range:def.range+50,arc:152,dmgMult:1.4,knock:320,
      postureMult:1.8,flow:7,tags:["近戰","範圍"],fxKind:"swap",fxPower:.55},
      {swap:true,qiangshiGain:6});
    maOpenDerive("hengsao",art.id,1.8);
    floater(p.x,p.y-66,"易武·切入橫掃 再按同鍵橫掃派生","#bfe3d8",15);
  }
}
function maDualDeriveExec(){
  if(!G||G.dead||G.paused||modalOpen)return false;
  if(!maDualPair()){toast("雙派生需主副為懸鋒槍式＋取月槍式。");return false;}
  if(!G.maDerive){toast("雙派生未感應——先以武學技/蓄力/易武開派生窗。");return false;}
  const otherSlot=G.activeSlot===1?0:1;
  const otherArt=maArtForSlot(otherSlot);
  const kind=otherArt.id==="xuanfengQiang"?"sanlian":"hengsao";
  /* 切換至另一套雙槍武學並立即施展其派生（交替爆發） */
  const prevCombo=G.combo,prevTimer=G.comboTimer;
  _comboOrig.swap();
  G.combo=prevCombo;G.comboTimer=Math.max(G.comboTimer,prevTimer,1.8);
  G.maDerive=null;
  comboRegisterAct("derive",0,null);
  const ok=maDeriveExec(maCurArt(),kind);
  floater(G.player.x,G.player.y-88,"雙派生·"+maCurArt().name,"#bfe3d8",16);
  return ok;
}
