
/* ================= 武學層包裹：取消窗 / 寶石通用插入 / 資源循環 ================= */
/* 寶石招式通用插入：任何基礎招式取消窗可插入寶石招式；
   寶石招式自帶取消窗接回輕擊/重擊/派生/易武/搓招/閃避/跳躍。 */
["heavy","martial","skill","derive"].forEach(k=>{
  if(!COMBO_CANCEL[k].includes("gem"))COMBO_CANCEL[k].push("gem");});
["heavy","martial","command","dodge","jump"].forEach(k=>{
  if(!COMBO_CANCEL.gem.includes(k))COMBO_CANCEL.gem.push(k);});
const _maPrevMovesOf=movesOf;
movesOf=function(def){
  if(!G&&def&&(def.id==="jian"||def.id==="qiang")){
    const art=maArtsForWeapon(def.id)[0];
    if(!art._movesObj)art._movesObj={
      light:art.moves.light.map(m=>m.name),heavy:art.moves.heavy.name,
      derive:(art.moves.derivative[0]||{}).name||"派生",
      counter:art.moves.perception.name,
      exclusive:(art.moves.derivative[0]||{}).name||"派生",
      dash:(art.moves.commands.find(c=>c.id==="dash")||{}).name||"突進",
      skills:(art.skills||[]).map(sk=>[sk[0],sk[1],sk[2],sk[3],sk[4]])};
    return art._movesObj;
  }
  if(G&&def&&def.id===curWeapon().def.id){
    const art=maCurArt();
    if(maIsPhase1(art)){
      if(!art._movesObj)art._movesObj={
        light:art.moves.light.map(m=>m.name),heavy:art.moves.heavy.name,
        derive:(art.moves.derivative[0]||{}).name||"派生",
        counter:art.moves.perception.name,
        exclusive:(art.moves.derivative[0]||{}).name||"派生",
        dash:(art.moves.commands.find(c=>c.id==="dash")||{}).name||"突進",
        skills:(art.skills||[]).map(s=>[s[0],s[1],s[2],s[3],s[4]])};
      return art._movesObj;
    }
  }
  return _maPrevMovesOf(def);
};
const _maPrevWeaponSkills=weaponSkills;
weaponSkills=function(def){
  const list=_maPrevWeaponSkills(def);
  if(G&&def&&def.id===curWeapon().def.id){
    const art=maCurArt();
    if(maIsPhase1(art))list.forEach((sk,i)=>{if(art.skills&&art.skills[i]&&art.skills[i][5])sk.desc=art.skills[i][5];});
  }
  return list;
};
const _maPrevDeriveName=deriveName;
deriveName=function(def){
  if(G&&def&&def.id===curWeapon().def.id){
    const art=maCurArt();
    if(maIsPhase1(art)){
      if(G.maDerive&&G.maDerive.artId===art.id){
        const names={lianhuan:"連環斬",siliang:"四段連斬",lianzi:"派生連刺",
          fengleiLianzi:"派生連刺",sanlian:"三連刺",hengsao:"橫掃派生",
          counter:"立架反擊",jingshenExtra:"追加掃擊"};
        return names[G.maDerive.kind]||(art.moves.derivative[0]||{}).name||"派生";
      }
      return (art.moves.derivative[0]||{}).name||"派生";
    }
  }
  return _maPrevDeriveName(def);
};
const _maPrevStyleInfo=styleInfo;
styleInfo=function(){
  if(!G)return _maPrevStyleInfo();
  const a=maArtForSlot(0),b=maArtForSlot(1);
  if(!a||!b)return _maPrevStyleInfo();
  if(a.path===b.path){
    let name=PATHS[a.path].style,bonus=PATHS[a.path].bonus;
    if(maDualPair()){name="雙槍鋒銳流";
      bonus="槍勢共用、鋒銳雙派生同時感應任選（同鍵本派生鏈 / G 副武學派生鏈），派生疊印記結算必暴";}
    else if(a.id==="wumingJian"||b.id==="wumingJian")
      bonus+="；易武劍氣三道、耐力互通加速回復";
    return{active:true,path:a.path,name,bonus};
  }
  return{active:false,path:null,name:"混搭雙武學",
    bonus:"無流派聯動，但打法互補（主副武學同勁路可成流派）"};
};
const _maPrevFlowGain=flowGain;
flowGain=function(n){
  if(!G||G.flowFull>0)return;
  const art=maCurArt(),path=art?art.path:curWeapon().def.path;
  if(path===G.sect.pathPref)n*=1.2;
  G.flow[path]=clamp((G.flow[path]||0)+n*(1+xinfaVal("flow")),0,100);
  if(G.flow[path]>=100){G.flow[path]=0;G.flowFull=6;G.flowPath=path;
    banner(PATHS[path].res+"滿溢",PATHS[path].full);
    if(path==="ji")G.cds=G.cds.map(c=>c*.4);
    burst(G.player.x,G.player.y,PATHS[path].color,26,220);
    flashFx(PATHS[path].color);
    groundRing(G.player.x,G.player.y,150,PATHS[path].color,.7,5);
    airRing(G.player.x,G.player.y,G.player.z+60,84,PATHS[path].color,.6);
    leafBlast(G.player.x,G.player.y,G.player.faceSign,10);}
};
const _maPrevXinfaVal=xinfaVal;
xinfaVal=function(key){
  if(!G||!G.xinfaEq)return 0;
  const art=maCurArt(),curPath=art?art.path:curWeapon().def.path;
  let v=0;
  G.xinfaEq.forEach(id=>{const x=XINFA.find(a=>a.id===id);
    if(!x||x.fx[key]==null)return;
    v+=x.fx[key]*(!x.path||x.path===curPath?1:.5);});
  [G.equippedUid,G.subUid].forEach(uid=>{
    const inst=G.inventory.find(i=>i.uid===uid);if(!inst)return;
    inst.sockets.forEach(s=>{
      if(!s.gem||s.gem.kind!=="xinfa")return;
      const x=gemDef(s.gem);if(x.fx[key]==null)return;
      v+=x.fx[key]*(!x.path||x.path===curPath?1:.5)*
        gemScale(inst,s,s.gem)*(1+(effGemLevel(inst,s.gem)-1)*.2);});});
  return v;
};
const _maPrevGemAllowed=gemAllowed;
gemAllowed=function(martialDef,weaponDef){
  if(martialDef.allowWeapons)return martialDef.allowWeapons.includes(weaponDef.id);
  if(martialDef.allowPaths){
    const paths=new Set([weaponDef.path]);
    if(G)[0,1].forEach(slot=>{
      const inst=maSlotInst(slot);
      if(inst&&inst.wid===weaponDef.id){
        const art=maArtForSlot(slot);if(art)paths.add(art.path);}});
    return martialDef.allowPaths.some(p=>paths.has(p));
  }
  return true;
};
const _maPrevEffSpeed=effSpeed;
effSpeed=function(){
  let v=_maPrevEffSpeed();
  if(G&&G.maBuff&&G.maBuff.hasteT>0)v*=1.18;
  return v;
};
const _maPrevSwingCd=swingCd;
swingCd=function(){
  let v=_maPrevSwingCd();
  if(G){const art=maCurArt();
    if(maIsPhase1(art))v*={wumingJian:.95,jiuhengJian:.92,wumingQiang:1,
      jingshenQiang:.9,fengleiQiang:1.05,xuanfengQiang:.82,quyeQiang:1.18}[art.id]||1;}
  return v;
};
/* 招式入口分派（comboExec 經 _comboOrig 呼叫，取消窗/緩衝不變） */
const _maPrevLight=_comboOrig.light;
_comboOrig.light=function(){
  const art=G?maCurArt():null;
  if(maIsPhase1(art))return maLight(art);
  return _maPrevLight();
};
const _maPrevHeavyRelease=_comboOrig.heavyRelease;
_comboOrig.heavyRelease=function(){
  const art=G?maCurArt():null;
  if(maIsPhase1(art)&&G.heavyCharge)return maHeavyRelease(art);
  return _maPrevHeavyRelease();
};
const _maPrevMartial=_comboOrig.martial;
_comboOrig.martial=function(){
  const art=G?maCurArt():null;
  if(maIsPhase1(art))return maMartial(art);
  return _maPrevMartial();
};
const _maPrevDerive=_comboOrig.derive;
_comboOrig.derive=function(){
  if(!G)return _maPrevDerive();
  const p=G.player,art=maCurArt();
  const exhausted=G.enemies.find(e=>e.hp>0&&e.exhausted>0&&dist(p,e)<170);
  if(exhausted)return _maPrevDerive();
  if(!maIsPhase1(art))return _maPrevDerive();
  if(G.perceptWindow>0){
    G.perceptWindow=0;
    const n=nearestEnemy(340);
    if(n)dashBelt(clamp(n.x-p.x,-210,210),clamp(n.y-p.y,-70,70),.22);
    ghostAt(p.x,p.y,p.z,p.faceSign);
    airRing(p.x,p.y,p.z+60,80,"#7fd8b8",.55);
    maSwing({angle:aimAngle(),arc:150,range:curWeapon().def.range+40,dmgMult:2.1,
      postureMult:2.6,critForce:true,flow:10,tags:["近戰","卸勢"],
      fxKind:"derive",fxPower:.85,fxEmpowered:true},
      {perception:true,bleedStacks:art.id==="jiuhengJian"?1:0,
       qiangshiGain:(art.id==="xuanfengQiang"||art.id==="quyeQiang")?8:0});
    floater(p.x,p.y-52,"感知反制·"+art.moves.perception.name+"！","#7fd8b8",19);
    if(art.id==="quyeQiang")maOpenDerive("counter",art.id,1.6);
    updateHud();return;
  }
  if(G.maDerive&&G.maDerive.artId===art.id){
    const kind=G.maDerive.kind;G.maDerive=null;
    return maDeriveExec(art,kind);
  }
  if(G.deriveWindow>0)return maDeriveExec(art,"generic");
  return _maPrevDerive();
};
const _maPrevSwap=_comboOrig.swap;
_comboOrig.swap=function(){
  const prevDerive=G?G.maDerive:null;
  _maPrevSwap();
  if(!G)return;
  const art=maCurArt();
  if(maIsPhase1(art))maSwapIn(art);
  /* 雙槍：派生窗跨武器延續，雙派生同時感應 */
  if(maDualPair()&&prevDerive&&!(G.maDerive&&G.maDerive.artId===art.id)){
    const kind=art.id==="xuanfengQiang"?"sanlian":"hengsao";
    maOpenDerive(kind,art.id,Math.max(prevDerive.t,1.2));
  }
  updateHud();
};
const _maPrevSkill=_comboOrig.skill;
_comboOrig.skill=function(i){
  const art=G?maCurArt():null;
  if(i<4&&maIsPhase1(art))return maSkill(i,art);
  return _maPrevSkill(i);
};
const _maPrevDodge=_comboOrig.dodge;
_comboOrig.dodge=function(){
  const art=G?maCurArt():null;
  if(art&&["wumingJian","jiuhengJian","wumingQiang"].includes(art.id))
    G.maRes.endurance=clamp(G.maRes.endurance-10,0,100);
  return _maPrevDodge();
};
const _maPrevCommand=comboExecCommand;
comboExecCommand=function(cmd){
  const art=G?maCurArt():null;
  if(maIsPhase1(art))return maCommand(cmd,art);
  return _maPrevCommand(cmd);
};
/* 命中：資源循環 / 流血層數 / 槍勢印記 / 階級連擊 / 嘲諷易傷 */
const _maPrevHit=hitEnemy;
hitEnemy=function(e,dmg,opts){
  opts=opts||{};
  if(!G||e.hp<=0)return 0;
  const art=maCurArt(),buff=maEnsure();
  const ctx=(G.maCtx&&G.time<=G.maCtx.until)?G.maCtx:null;
  if(art&&art.id==="jingshenQiang"&&buff.tier>0)
    dmg*=1+buff.tier*.085+(buff.cuiguT>0?.15:0);
  if(buff.cuiguT>0&&art&&art.id==="fengleiQiang")dmg*=1.15;
  const dealt=_maPrevHit(e,dmg,opts);
  if(dealt>0&&art&&maIsPhase1(art)){
    const act=comboEnsure()&&comboEnsure().act;
    const kind=act?act.kind:null;
    if(kind==="light"){
      if(["wumingJian","jiuhengJian","wumingQiang"].includes(art.id))
        G.maRes.endurance=clamp(G.maRes.endurance+4,0,100);
      if(art.id==="xuanfengQiang"||art.id==="quyeQiang")maGainQiangshi(2);
      if(art.id==="fengleiQiang")
        G.maRes.fenglei=clamp(G.maRes.fenglei+3,0,100);
    }
    if(ctx){
      if(ctx.bleedStacks)maAddBleed(e,ctx.bleedStacks);
      if(ctx.slow)e.slow=Math.max(e.slow,ctx.slow*controlMult());
      if(ctx.rootDur){
        if(e.boss||e.elite)postureHit(e,55);
        else{
          if(ctx.rootDecay!=null&&ctx.rootDecay<1){
            if(G.time-(e._rootAt||-9)>7)e._rootChain=0;
            e._rootChain=(e._rootChain||0)+1;e._rootAt=G.time;
          }
          const rd=ctx.rootDur*(ctx.rootDecay!=null?
            Math.pow(ctx.rootDecay,Math.max(0,(e._rootChain||1)-1)):1);
          e.root=Math.max(e.root,rd*controlMult());
          e.stun=Math.max(e.stun,rd*.7*controlMult());}
      }
      if(ctx.taunt)e.tauntT=Math.max(e.tauntT||0,ctx.taunt);
      if(ctx.vulnDur)e.vuln=Math.max(e.vuln,ctx.vulnDur);
      if(ctx.armorBreak)e.armorBreak=Math.min(8,(e.armorBreak||0)+ctx.armorBreak);
      if(ctx.knockdown&&!e.boss&&e.z<=14&&e.exhausted<=0){
        e.downT=e.elite?.65:.95;e.otgUsed=false;
        e.stun=Math.max(e.stun,e.downT);
        floater(e.x,e.y-50,"倒地！","#e8cf96",15);}
      if(ctx.tierCount&&buff.tierWindow>0)buff.tierCount++;
      if(ctx.qiangshiGain)maGainQiangshi(ctx.qiangshiGain);
      if(ctx.warGain)G.maRes.fenglei=clamp(G.maRes.fenglei+ctx.warGain,0,100);
      if(ctx.bossRefund&&e.boss)
        G.maRes.fenglei=clamp(G.maRes.fenglei+15,0,100);
      if(ctx.derive&&buff.fengruiT>0&&
         (art.id==="xuanfengQiang"||art.id==="quyeQiang")){
        const cap=maXinfaLv(art)>=10&&art.id==="xuanfengQiang"?20:15;
        e.maMark=Math.min(cap,(e.maMark||0)+1);
        floater(e.x,e.y-e.r-44,"印記 "+e.maMark+"/"+cap,"#bfe3d8",12);
      }
    }
  }
  return dealt;
};
const _maPrevUpdateProj=updateProj;
updateProj=function(pr,dt){
  if(pr&&pr.maCtx&&G){
    const saved=G.maCtx;
    G.maCtx=Object.assign({},pr.maCtx,{until:Infinity});
    const alive=_maPrevUpdateProj(pr,dt);
    G.maCtx=saved;
    return alive;
  }
  return _maPrevUpdateProj(pr,dt);
};
/* 受傷：護盾吸收/感知反震、立架卸勢、減傷、卸勢回耐力 */
const _maPrevDamagePlayer=damagePlayer;
damagePlayer=function(amount,opts){
  opts=opts||{};
  if(!G)return _maPrevDamagePlayer(amount,opts);
  const p=G.player,art=maCurArt(),buff=maEnsure();
  const color=opts.color||"normal";
  if(p.dead||p.invuln>0)return _maPrevDamagePlayer(amount,opts);
  if(art&&art.id==="quyeQiang"&&buff.stanceT>0){
    buff.stanceT=0;p.blocking=false;
    if(color!=="gold"){
      G.perceptWindow=1.6;flowGain(20);maGainQiangshi(15);
      G.slowmo=Math.max(G.slowmo,.5);G.hitstop=Math.max(G.hitstop,.07);
      floater(p.x,p.y-52,"立架卸勢！再按 E 立架反擊","#7fd8b8",20);
      if(typeof sfxDeflect==="function")sfxDeflect();
      spawnMat(p.x+p.faceSign*34,p.y,"spark",20,p.faceSign,1.5);
      airRing(p.x,p.y,p.z+60,70,"#7fd8b8",.5);domeFx("#7fd8b8");
      if(opts.attacker&&opts.attacker.hp>0){
        const atk=opts.attacker,sg2=aimSign();
        const fwd=sg2>0?(input.keys["KeyD"]||input.keys["ArrowRight"]):
          (input.keys["KeyA"]||input.keys["ArrowLeft"]);
        const back=sg2>0?(input.keys["KeyA"]||input.keys["ArrowLeft"]):
          (input.keys["KeyD"]||input.keys["ArrowRight"]);
        if(fwd){buff.stanceCrit=true;
          floater(p.x,p.y-84,"立架·前迎（反擊必暴）","#ffd76a",15);}
        else if(back){atk.vx+=signOf(p.x-atk.x)*720;
          atk.vy+=(p.y-atk.y)*4.2;atk.root=Math.max(atk.root,1.1*controlMult());
          floater(p.x,p.y-84,"立架·後引（拉扯定身）","#bfe3d8",15);}
        else floater(p.x,p.y-84,"立架·中定（削架勢）","#bfe3d8",15);
        postureHit(atk,(color==="red"?150:90)*(back?.6:1.3));
        atk.stun=Math.max(atk.stun,.55);}
      maOpenDerive("counter",art.id,1.8);
      updateHud();return "deflect";
    }
    floater(p.x,p.y-52,"立架硬擋金光（減傷）","#ecd28a",16);
    p.deflectT=0;
    return _maPrevDamagePlayer(amount*.45,opts);
  }
  if(art&&art.id==="wumingJian"&&buff.shieldT>0&&buff.shieldAmt>0&&p.deflectT<=0){
    const absorb=Math.min(buff.shieldAmt,amount);
    buff.shieldAmt-=absorb;
    if(buff.perceptCd<=0){
      buff.perceptCd=8;
      maAoe(p.x,p.y,150,.85,{knock:320,posture:42},{perception:true});
      airRing(p.x,p.y,p.z+60,96,"#bfe3d8",.55);domeFx("#bfe3d8");
      floater(p.x,p.y-64,"感知·護盾反震劍氣！","#bfe3d8",17);
      G.deriveWindow=Math.max(G.deriveWindow,1.3);
    }else floater(p.x,p.y-56,"真氣護盾抵擋","#bfe3d8",15);
    if(buff.shieldAmt<=0)buff.shieldT=0;
    const remain=amount-absorb;
    updateHud();
    if(remain<=0)return "block";
    return _maPrevDamagePlayer(remain,opts);
  }
  let amt=amount;
  if(buff.drT>0)amt*=.7;
  const res=_maPrevDamagePlayer(amt,opts);
  if(res==="deflect"){
    if(art&&["wumingJian","jiuhengJian","wumingQiang"].includes(art.id))
      G.maRes.endurance=clamp(G.maRes.endurance+25,0,100);
    if(art&&art.id==="quyeQiang"){maGainQiangshi(15);
      maOpenDerive("counter",art.id,1.8);}
    if(art&&art.id==="xuanfengQiang")maGainQiangshi(8);
  }
  return res;
};
/* 更新：資源回復/衰減、鋒銳結算、派生窗、嘲諷走位、流血層數衰減 */
const _maPrevUpdate=update;
update=function(dt){
  _maPrevUpdate(dt);
  if(!G||G.dead)return;
  const buff=maEnsure(),art=maCurArt(),p=G.player;
  const dec=k=>{if(buff[k]>0)buff[k]=Math.max(0,buff[k]-dt);};
  ["shieldT","perceptCd","nextTriple","returnT","hasteT","drT","cuiguT",
   "tierWindow","stanceT","bloodBurstT"].forEach(dec);
  if(buff.shieldT<=0)buff.shieldAmt=0;
  if(buff.stanceT<=0&&p.blocking&&art.id==="quyeQiang"&&!(input&&input.keys&&input.keys.KeyL))
    p.blocking=false;
  if(buff.tierT>0){buff.tierT-=dt;
    if(buff.tierT<=0){buff.tier=0;floater(p.x,p.y-64,"驚神階級消退","#c9b18c",14);}}
  if(buff.fengruiT>0){buff.fengruiT-=dt;
    if(buff.fengruiT<=0){
      let settled=0;
      G.enemies.slice().forEach(e=>{
        if(e.hp>0&&(e.maMark||0)>0){
          const marks=e.maMark;e.maMark=0;settled++;
          burst(e.x,e.y,"#bfe3d8",22,300);
          groundRing(e.x,e.y,110,"#bfe3d8",.6,4.6);
          floater(e.x,e.y-62,"印記結算 ×"+marks+" 必暴！","#bfe3d8",18);
          const saved=G.maCtx;G.maCtx=null;
          hitEnemy(e,skillDmg(.38*marks),{ignoreDef:true,critForce:true,knock:300,posture:50});
          G.maCtx=saved;
        }});
      if(settled)banner("鋒銳結算","結算印記必暴傷害");
      floater(p.x,p.y-70,"鋒銳狀態結束","#c9b18c",15);
    }}
  if(G.maDerive){G.maDerive.t-=dt;if(G.maDerive.t<=0)G.maDerive=null;}
  /* 耐力：當前非耐力武學時加速回復（流派聯動更快） */
  const enduranceArt=art&&["wumingJian","jiuhengJian","wumingQiang"].includes(art.id);
  const st=styleInfo();
  const regen=enduranceArt?1.6:(st.active?9:6);
  G.maRes.endurance=clamp(G.maRes.endurance+regen*dt,0,100);
  if(G.waveState==="advance"||G.waveState==="intro")buff.firstCharge=true;
  G.enemies.forEach(e=>{
    if(e.bleedStackT>0){e.bleedStackT-=dt;
      if(e.bleedStackT<=0)e.bleedStacks=0;}
    if(e.tauntT>0){e.tauntT-=dt;e.slotDepth=0;
      e.slotSide=signOf(e.x-p.x)||1;}
  });
  maUpdateDualBtn();
};
/* 敵人頭上：流血層數 / 印記 / 嘲諷 */
const _maPrevDrawEnemy=drawEnemy;
drawEnemy=function(e,vw,vh){
  _maPrevDrawEnemy(e,vw,vh);
  if(!G||e.hp<=0)return;
  const x=projX(e.x,vw),gy=projY(e.y,vh),sc=projScale(e.y);
  if(x<-150||x>vw+150)return;
  const H=142*sc*(e.boss?1.34:e.elite?1.13:1);
  const topY=gy-(e.z||0)*.92-H-20;
  if((e.bleedStacks||0)>0){
    for(let i=0;i<5;i++){
      ctx.beginPath();
      ctx.arc(x-24+i*12,topY+22,4.2,0,6.29);
      ctx.fillStyle=i<e.bleedStacks?(e.bleedStacks>=5?"#ff5a3c":"#c94a38"):"rgba(245,234,208,.28)";
      ctx.fill();
      ctx.strokeStyle="rgba(0,0,0,.6)";ctx.lineWidth=1;ctx.stroke();
    }
    if(e.bleedStacks>=5){
      ctx.fillStyle="#ff7a5c";ctx.font="900 12px 'Noto Serif TC'";ctx.textAlign="center";
      ctx.fillText("血爆",x,topY+38);
    }
  }
  if((e.maMark||0)>0){
    ctx.fillStyle="#bfe3d8";ctx.font="900 12.5px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineWidth=3;
    const t="印記×"+e.maMark;
    ctx.strokeText(t,x+44,topY+24);ctx.fillText(t,x+44,topY+24);
  }
  if(e.tauntT>0){
    ctx.fillStyle="#ffd76a";ctx.font="900 13px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineWidth=3;
    ctx.strokeText("嘲諷",x-44,topY+24);ctx.fillText("嘲諷",x-44,topY+24);
  }
};
const _maPrevDrawPlayer=drawPlayer;
drawPlayer=function(vw,vh){
  _maPrevDrawPlayer(vw,vh);
  if(!G||!G.maBuff)return;
  const p=G.player,buff=G.maBuff;
  const x=projX(p.x,vw),gy=projY(p.y,vh),sc=projScale(p.y);
  const bodyY=gy-p.z*.92-72*sc;
  if(buff.shieldT>0){
    ctx.strokeStyle="rgba(191,227,216,.9)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,bodyY,50*sc,70*sc,0,0,6.29);ctx.stroke();
    ctx.strokeStyle="rgba(191,227,216,.4)";ctx.lineWidth=6;
    ctx.beginPath();ctx.ellipse(x,bodyY,58*sc,78*sc,0,G.time*2, G.time*2+4.6);ctx.stroke();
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
    ctx.beginPath();ctx.ellipse(x,gy+4,(58+Math.sin(G.time*9)*6)*sc,15*sc,0,0,6.29);ctx.stroke();
  }
  if(buff.tier>=3&&VFX_Q>=1){
    ctx.strokeStyle="rgba(127,216,184,.7)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,gy+4,(54+Math.sin(G.time*8)*5)*sc,14*sc,0,0,6.29);ctx.stroke();
  }
};
/* 寶石招式：冷卻/內力提示（HUD 冷卻已可視），插入後派生窗接出 */
const _maPrevCastGem=castGemSkill;
castGemSkill=function(slot,powerScale){
  if(!powerScale&&G&&!G.dead&&!G.paused){
    const entry=activeMartialGems()[slot];
    if(entry){
      const cd=G.gemCds[entry.gem.uid]||0;
      if(cd>0){floater(G.player.x,G.player.y-70,
        "秘技冷卻中 "+cd.toFixed(1)+"s","#e8c8f7",14);return;}
    }
  }
  return _maPrevCastGem(slot,powerScale);
};
const _maPrevBuildGemBar=buildGemBar;
buildGemBar=function(){
  _maPrevBuildGemBar();
  if(!G)return;
  document.querySelectorAll("[data-gemskill]").forEach(b=>{
    const g=activeMartialGems()[+b.dataset.gemskill];if(!g)return;
    b.title="秘技「"+g.def.name+"」內力 "+g.def.cost+" · 冷卻 "+g.def.cd+
      "s：任何基礎招式取消窗可插入，命中後可接輕擊/派生/易武。"+g.def.desc;
    if(!b.querySelector(".gem-cost")){
      const s=document.createElement("span");
      s.className="gem-cost";s.textContent=g.def.cost;
      b.appendChild(s);
    }
  });
};
/* 解鎖來源：偷師/石碑/精英/Boss 有機會直接習得武學 */
const _maPrevUnlockReward=unlockReward;
unlockReward=function(source){
  const locked=MA_ARTS.filter(a=>!maIsUnlocked(a.id));
  if(locked.length&&Math.random()<.5){
    const ownedWids=new Set(G.inventory.map(i=>i.wid));
    const preferred=locked.filter(a=>ownedWids.has(a.weaponType));
    const pool=preferred.length&&Math.random()<.75?preferred:locked;
    maUnlock(choice(pool).id,source);
    updateHud();return;
  }
  return _maPrevUnlockReward(source);
};
