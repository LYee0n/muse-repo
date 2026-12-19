/* ================= 空中招式（輕/重/武學/特殊各專屬，不重用地面招） =================
   地面四鍵在空中整組換招：名稱、骨架動作（airLight/airHeavy/airMartial/
   airSpecial）、判定形狀（斜下切/俯刺/旋環/墜砸/俯衝/投射扇/拉升/燕返…）、
   位移（滯空/上升/俯衝回彈/後翻）與特效幾何（air* 軌跡＋下墜風線）皆與地面區分。
   ↓+J 落下攻擊、→→+J 空中突進、↑+J 空中上挑維持搓招；空中 ←+K 新增為空中特殊。
   武學技共用地面武學冷卻，特殊技有獨立冷卻與內力成本，避免空中無限滯空。 */
(function(){
"use strict";
/* n:[輕,重,武,特] L:輕擊三段幾何 H/M/S:重/武/特形態 fx:附加狀態 */
var AIR_MOVES={
 wumingJian:{n:["凌空兩段斬","墜空裂帛","御劍凌空","燕返劍氣"],L:["airSlash","airBack","airThrust"],H:"spike",M:"blink",S:"backflip"},
 jiuhengJian:{n:["空中裂傷斬","血墜重斬","凌空血爆斬","後翻血痕"],L:["airThrust","airSlash","airRise"],H:"spike",M:"detonate",S:"backflip",fx:"bleed"},
 wumingQiang:{n:["空中下扎","撐槍墜砸","凌空定身槍","回馬燕返"],L:["airThrust","airSpin","airThrust"],H:"spike",M:"pullUp",S:"dashThrough",fx:"root"},
 jingshenQiang:{n:["空中旋槍","江流墜槍","凌空舞槍","踏浪回身"],L:["airSpin","airSlash","airRise"],H:"wave",M:"spinMulti",S:"hover"},
 fengleiQiang:{n:["空中雷扎","震空重砸","凌空雷震","風雷燕返"],L:["airThrust","airSlash","airSlash"],H:"wave",M:"rain",S:"dashThrough",fx:"taunt"},
 xuanfengQiang:{n:["空中疾刺","墜空貫刺","凌空聚槍","閃身燕返"],L:["airThrust","airSlash","airThrust"],H:"dive",M:"pullUp",S:"dashThrough"},
 quyeQiang:{n:["空中攔槍","月墜重劈","凌空立架","背槍回旋"],L:["airFan","airBack","airThrust"],H:"spike",M:"stance",S:"spinGuard"},
 zhibiShan:{n:["空中扇風","墜空挑扇","凌空乘風","燕返松風"],L:["airFan","airRise","airFan"],H:"rise",M:"projFan",S:"backflip"},
 yaodianShan:{n:["空中水袖","露墜輕拍","凌空回天露","懸空藥霧"],L:["airFan","airSlash","airRise"],H:"wave",M:"healHover",S:"hover",fx:"heal"},
 caoyeShan:{n:["空中風刃","燎原墜扇","凌空風場","瞬身燕返"],L:["airRise","airFan","airFan"],H:"wave",M:"rain",S:"dashThrough",fx:"fire"},
 sanJichu:{n:["空中傘旋","撐傘墜擊","凌空傘陣","後躍飛花"],L:["airSpin","airThrust","airSpin"],H:"spike",M:"spinMulti",S:"backflip",fx:"root"},
 chunseSan:{n:["空中傘旋","花墜重擊","凌空花瓣雨","脫手燕返"],L:["airSpin","airThrust","airSpin"],H:"spike",M:"rain",S:"hover"},
 yinhunSan:{n:["空中擲花","魂墜旋傘","凌空引魂燈","魂火回身"],L:["airFan","airSlash","airSpin"],H:"wave",M:"healHover",S:"pull"},
 youchunSan:{n:["空中幻傘","幻墜交叉","凌空幻影傘","換位燕返"],L:["airBack","airThrust","airSpin"],H:"cross",M:"blink",S:"dashThrough"},
 sangouDao:{n:["空中雙刀旋","業火墜斬","凌空火柱斬","踢刀燕返"],L:["airCross","airCross","airSlash"],H:"spike",M:"diveBomb",S:"spinGuard",fx:"fire"},
 duanshuiDao:{n:["空中醉斬","墜空旋斬","凌空酩酊斬","醉步燕返"],L:["airCross","airBack","airCross"],H:"cross",M:"spinMulti",S:"hover"},
 jiehuDao:{n:["空中橫掃","墜空沉劈","凌空戰意斬","吸附燕返"],L:["airSlash","airSlash","airSlash"],H:"spike",M:"waveBig",S:"pull",fx:"taunt"},
 pozhenDao:{n:["空中掃劈","鐵墜重劈","凌空鐵衣震","鐵壁懸空"],L:["airSlash","airFan","airSpin"],H:"spike",M:"waveBig",S:"stance"},
 zhanxueDao:{n:["空中斬雪","雪墜瞬斬","凌空滑雪斬","瞬身燕返"],L:["airSlash","airThrust","airBack"],H:"dive",M:"blink",S:"dashThrough",fx:"slow"},
 youchenBiao:{n:["空中甩鏢","墜鏢重砸","凌空鼠群鏢","繩燕返"],L:["airWhip","airWhip","airSpin"],H:"spike",M:"projFan",S:"pull"},
 xingyunBiao:{n:["空中印鏢","墜鏢引爆","凌空失魂鏢","響指燕返"],L:["airWhip","airSpin","airWhip"],H:"spike",M:"detonate",S:"bind",fx:"root"},
 suotianBiao:{n:["空中網鏢","墜網重拉","凌空天羅網","繩圈燕返"],L:["airWhip","airWhip","airSpin"],H:"wave",M:"pullUp",S:"bind",fx:"root"},
 chuixiangQuan:{n:["空中拳擊","墜空重拳","凌空鷹隼拳","拳風燕返"],L:["airJab","airSlash","airRise"],H:"spike",M:"diveBomb",S:"proj"},
 xuanshenQuan:{n:["空中醉拳","醉墜砸拳","凌空醉旋","懸空醉臥"],L:["airJab","airBack","airRise"],H:"spike",M:"spinMulti",S:"hover"},
 taijiQuan:{n:["空中雲手","十字墜勁","凌空太極圖","如封燕返"],L:["airFan","airBack","airFan"],H:"wave",M:"waveBig",S:"stance"}
};
/* 基礎兵器空中形態（依文法）：[輕幾何三段, 重, 武, 特] */
var AIR_WEAPON={
 dao:[["airSlash","airBack","airSlash"],"spike","spinMulti","backflip"],
 qiang:[["airThrust","airSpin","airThrust"],"spike","pullUp","dashThrough"],
 jian:[["airSlash","airBack","airThrust"],"spike","blink","backflip"],
 ji:[["airSlash","airBack","airSlash"],"spike","pullUp","pull"],
 fu:[["airSlash","airSlash","airSpike"],"spike","waveBig","spinGuard"],
 yue:[["airSlash","airCross","airSlash"],"cross","waveBig","backflip"],
 gou:[["airBack","airSlash","airSpin"],"dive","pullUp","pull"],
 cha:[["airThrust","airRise","airThrust"],"rise","projFan","dashThrough"],
 tang:[["airFan","airSlash","airFan"],"wave","waveBig","spinGuard"],
 gun:[["airSlash","airBack","airSpin"],"wave","spinMulti","hover"],
 shuo:[["airThrust","airThrust","airSlash"],"dive","diveBomb","dashThrough"],
 bang:[["airJab","airSlash","airSlash"],"spike","spinMulti","backflip"],
 bian:[["airWhip","airWhip","airSpin"],"wave","pullUp","bind"],
 jian2:[["airSlash","airSlash","airSpike"],"spike","waveBig","stance"],
 chui:[["airSlash","airSlash","airSpike"],"spike","diveBomb","spinGuard"],
 zhua:[["airClaw","airClaw","airRise"],"dive","pullUp","pull"],
 guai:[["airCross","airCross","airSlash"],"cross","spinMulti","backflip"],
 liuxing:[["airSpin","airSpin","airWhip"],"wave","rain","bind"],
 shan:[["airFan","airRise","airFan"],"rise","projFan","backflip"],
 san:[["airSpin","airThrust","airSpin"],"spike","rain","hover"],
 shengbiao:[["airWhip","airWhip","airSpin"],"spike","projFan","pull"],
 shoujia:[["airJab","airSlash","airRise"],"spike","diveBomb","proj"],
 shuangdao:[["airCross","airCross","airSlash"],"spike","spinMulti","spinGuard"]
};
function airSpec(){
  if(!G)return null;
  var art=(typeof maCurArt==="function")?maCurArt():null;
  var def=curWeapon().def;
  if(art&&AIR_MOVES[art.id])return{art:art,def:def,spec:AIR_MOVES[art.id]};
  var w=AIR_WEAPON[def.id]||AIR_WEAPON.jian,mv=movesOf(def);
  return{art:art,def:def,spec:{
    n:["凌空"+def.name+"擊","墜空"+mv.heavy,"凌空"+(def.martial||mv.derive),
       "燕返"+def.name],
    L:w[0],H:w[1],M:w[2],S:w[3]}};
}
function airFxColor(){
  var av=(typeof artVfxFor==="function")?artVfxFor(curWeapon().def):null;
  return av?av.c:weaponVfx(curWeapon().def).c;
}
function applyAirFx(e,fx,sg){
  if(!fx||!e||e.hp<=0)return;
  if(fx==="bleed"){e.bleed=Math.max(e.bleed,3);
    if(typeof maAddBleed==="function")maAddBleed(e,1);}
  else if(fx==="fire")e.burn=Math.max(e.burn||0,3);
  else if(fx==="root")e.root=Math.max(e.root,1.1*controlMult());
  else if(fx==="slow")e.slow=Math.max(e.slow||0,2.2);
  else if(fx==="taunt"){e.tauntT=Math.max(e.tauntT||0,3.5);}
}
/* 空中專屬判定：front 前方帶 / ring 環身 / below 下方帶 / line 直線帶。
   高度閘門與地面不同：可打浮空敵與下方地面敵（zReach），打不到頭頂上方。 */
function airStrike(o){
  var p=G.player,def=curWeapon().def,sg=o.sg||aimSign();
  var tags=o.tags||["近戰","浮空"];
  var tm=(typeof supportTagMods==="function")?supportTagMods(tags):null;
  var range=(o.range||def.range)*(tm?1+tm.range:1);
  var depthHalf=o.depth!=null?o.depth:clamp(24+(o.arc||110)*.3,30,120);
  p.swingT=.24;p.swingDir=sg>0?0:Math.PI;p.swingSign=sg;p.swingWeapon=def;
  p.face=sg>0?0:Math.PI;p.faceSign=sg;p.swingStep=o.step||0;
  spawnSwingFx(def,{sign:sg,step:o.step||0,power:o.power||.5,
    kind:o.kind||"martial",range:range,geo:o.geo,air:true,
    tier:o.tier!=null?o.tier:1});
  if(tm&&typeof tagFx==="function")tagFx(tags,def,tm);
  var hits=0;
  G.enemies.slice().forEach(function(e){
    if(e.hp<=0)return;
    var dx=e.x-p.x,dy=Math.abs(e.y-p.y),inZone=false;
    if(o.shape==="ring")inZone=Math.abs(dx)<range+e.r&&dy<depthHalf+e.r*.5;
    else if(o.shape==="below")inZone=dx*sg>-30&&dx*sg<range+e.r&&
      dy<depthHalf+e.r*.5&&(e.z||0)<p.z+46;
    else inZone=dx*sg>-26&&dx*sg<range+e.r&&dy<depthHalf+e.r*.5;
    if(!inZone)return;
    if((e.z||0)>p.z+(o.zUp||120))return;
    if(p.z>(e.z||0)+(o.zReach||240))return;
    var dealt=hitEnemy(e,effBaseDmg()*(o.mult||1)*(tm?1+tm.dmg:1),{
      knock:o.knock!=null?o.knock:150,
      knockAngle:o.shape==="ring"?(dx>=0?0:Math.PI):p.face,
      posture:(16+def.dmg*10)*(o.postureMult||1.2)*(tm?1+tm.posture:1),
      critForce:!!o.critForce,gemMods:tm,
      launch:o.launch||0,juggle:o.juggle!=null?o.juggle:340});
    if(dealt>0){hits++;if(o.onHit)o.onHit(e,dealt);}
  });
  if(hits>0)flowGain((o.flow||5)*hits);
  return hits;
}
function airProj(n,mult,opts){
  opts=opts||{};var p=G.player,sg=aimSign();
  var tm=(typeof supportTagMods==="function")?
    supportTagMods(["投射","浮空"]):null;
  var total=n+((tm&&tm.extraProj)||0);
  for(var j=0;j<total;j++){
    var off=(j-(total-1)/2);
    spawnProj({x:p.x+sg*26,y:beltY(p.y+off*17),z:p.z+44,
      vx:sg*(opts.speed||780),vy:off*46,vz:opts.vz!=null?opts.vz:-190,
      r:12,life:opts.life||.62,dmg:skillDmg(mult*(1+((tm&&tm.dmg)||0))),
      kind:opts.kind||"swordqi",pierce:!!opts.pierce,posture:24,
      maCtx:{air:true,artId:opts.artId||null}});
  }
  return total;
}
var SLOT_IDX={light:0,heavy:1,martial:2,special:3};
function execAir(slot,entry,isCancel){
  var p=G.player;
  if(!G||G.dead||p.dead||p.stagger>0||p.blocking)return false;
  var ctx=airSpec();if(!ctx)return false;
  var art=ctx.art,def=ctx.def,spec=ctx.spec,sg=aimSign();
  var name=spec.n[SLOT_IDX[slot]];
  if(slot==="martial"&&G.martialCd>0)return false;
  if(slot==="special"){
    if(G._airSpecCdUntil&&G.time<G._airSpecCdUntil){
      floater(p.x,p.y-64,"空中特殊冷卻中","#c9b48a",13);return false;}
    if(p.inner<8){toast("內力不足——空中特殊技需內力 8。");return false;}
  }
  if(isCancel){p.atkCd=0;p.blocking=false;
    ghostAt(p.x-p.faceSign*26,p.y,p.z,p.faceSign,def.id,airFxColor());}
  var act=(typeof comboRegisterAct==="function")?
    comboRegisterAct(entry.kind,entry.arg,entry.cmd):null;
  if(act){act.airSlot=slot;act.air=true;act.airName=name;
    act.dur={light:.3,heavy:.46,martial:.56,special:.5}[slot];}
  if(typeof maCtxSet==="function")
    maCtxSet({air:true,airSlot:slot,artId:art?art.id:null},.7);
  G.deriveWindow=Math.max(G.deriveWindow,.95);
  var hits=0;
  if(slot==="light"){
    var step=(p._airStep||0)%3;p._airStep=step+1;p.airCombo=(p.airCombo||0)+1;
    p.atkCd=.3;p.comboT=1.15;
    p.vz=Math.max(p.vz,-46); /* 滯空微調：空中輕擊不墜 */
    var geo=spec.L[step],final=step===2;
    var form={airThrust:{arc:54,range:def.range+54,drift:52},
      airSpin:{arc:360,range:def.range+22,drift:10},
      airFan:{arc:152,range:def.range+30,drift:22},
      airWhip:{arc:72,range:def.range+72,drift:14},
      airJab:{arc:74,range:def.range+20,drift:44},
      airCross:{arc:132,range:def.range+34,drift:30}}[geo]||
      {arc:122,range:def.range+34,drift:28};
    dashBelt(sg*form.drift,0,.14);
    hits=airStrike({sg:sg,geo:geo,step:step,kind:"light",tier:0,
      shape:form.arc>=300?"ring":"front",range:form.range,arc:form.arc,
      mult:final?1.22:.94,power:final?.5:.22,knock:final?170:110,
      postureMult:1.05,launch:final?400:0,zReach:210,
      onHit:function(e){applyAirFx(e,spec.fx,sg);}});
    floater(p.x,p.y-46,name+"·"+["一","二","三"][step]+"段","#cfe8dc",
      final?16:13);
  }else if(slot==="heavy"){
    p.atkCd=.42;p.vz=Math.max(p.vz,-30);
    var H=spec.H;
    if(H==="spike"){
      hits=airStrike({sg:sg,geo:"airSpike",kind:"heavy",shape:"below",
        range:def.range+52,arc:118,mult:1.92,power:.95,knock:120,
        postureMult:2.1,zReach:300,juggle:0,
        onHit:function(e){e.vz=-780;e.stun=Math.max(e.stun,.5*controlMult());
          applyAirFx(e,spec.fx,sg);}});
      p.vz=Math.max(p.vz,150); /* 砸中借力回彈，不跟著墜地 */
    }else if(H==="rise"){
      hits=airStrike({sg:sg,geo:"airRise",kind:"heavy",shape:"front",
        range:def.range+44,arc:126,mult:1.7,power:.85,knock:140,
        postureMult:1.8,launch:640,zReach:220,
        onHit:function(e){applyAirFx(e,spec.fx,sg);}});
      p.vz=Math.max(p.vz,300); /* 上挑重擊：人隨招上升 */
    }else if(H==="wave"){
      hits=airStrike({sg:sg,geo:"airSpin",kind:"heavy",shape:"ring",
        range:def.range+58,arc:360,depth:120,mult:1.66,power:.9,
        knock:330,postureMult:2,zReach:260,
        onHit:function(e){applyAirFx(e,spec.fx,sg);}});
      airRing(p.x,p.y,p.z+58,def.range+66,airFxColor(),.5);
      if(spec.fx==="heal")p.hp=Math.min(maxHp(),p.hp+maxHp()*.03);
    }else if(H==="dive"){
      dashBelt(sg*158,0,.2);p.vz=-430;
      hits=airStrike({sg:sg,geo:"airDive",kind:"heavy",shape:"below",
        range:def.range+66,arc:76,mult:2.02,power:1,knock:260,
        postureMult:2.2,zReach:320,juggle:0,
        onHit:function(e){e.vz=-560;applyAirFx(e,spec.fx,sg);}});
      if(hits>0)p.vz=260; /* 俯衝命中回彈滯空，揮空則墜 */
      speedFx(p.x,p.y,sg,12,airFxColor());
    }else{ /* cross */
      hits=airStrike({sg:sg,geo:"airCross",kind:"heavy",shape:"front",
        range:def.range+48,arc:136,mult:1.86,power:.92,knock:220,
        postureMult:1.9,launch:360,zReach:240,
        onHit:function(e){applyAirFx(e,spec.fx,sg);}});
    }
    floater(p.x,p.y-56,"空中重擊·"+name,"#ecd28a",17);
  }else if(slot==="martial"){
    G.martialCd=(art&&art.moves&&art.moves.martial?
      art.moves.martial.cd:6)*skillCdMult();
    flowGain(8);calliFx(name,airFxColor(),36);
    p.vz=Math.max(p.vz,-20);
    var M=spec.M;
    if(M==="blink"){
      var n=nearestEnemy(420);
      ghostAt(p.x,p.y,p.z,sg,def.id,airFxColor());
      if(n){p.x=clampStageX(n.x-signOf(n.x-p.x||sg)*64);p.y=beltY(n.y);
        p.z=Math.max(p.z,(n.z||0)+40);p.faceSign=signOf(n.x-p.x||sg);
        p.face=p.faceSign>0?0:Math.PI;sg=p.faceSign;}
      else dashBelt(sg*210,0,.2);
      p.vz=Math.max(p.vz,60);
      hits=airStrike({sg:sg,geo:spec.L[2],kind:"martial",shape:"front",
        range:def.range+52,arc:128,mult:1.72,power:.8,knock:190,
        postureMult:1.8,launch:420,zReach:260,
        onHit:function(e){applyAirFx(e,spec.fx,sg);}});
    }else if(M==="projFan"){
      spawnSwingFx(def,{sign:sg,kind:"martial",power:.7,geo:"airFan",
        air:true,tier:1,range:def.range+40});
      airProj(4,1.05,{artId:art?art.id:null});
      p.vz=Math.max(p.vz,90);
    }else if(M==="rain"){
      spawnSwingFx(def,{sign:sg,kind:"martial",power:.8,geo:"airFan",
        air:true,tier:1,range:def.range+40});
      for(var j=0;j<7;j++)(function(j){
        G.pending.push({t:j*.09,fn:function(){
          if(G.dead)return;
          var x=p.x+sg*(50+j*42)+rand(-24,24),y=beltY(p.y+rand(-56,56));
          spawnProj({x:x,y:y,z:p.z+150,vx:sg*120,vy:0,vz:-760,r:12,
            life:.42,dmg:skillDmg(1.0),kind:"swordqi",pierce:true,
            posture:22,maCtx:{air:true,artId:art?art.id:null}});
          groundRing(x,y,52,airFxColor(),.4,2.6);}});})(j);
      p._hoverT=G.time+.8;
    }else if(M==="spinMulti"){
      for(var k=0;k<3;k++)(function(k){
        G.pending.push({t:k*.15,fn:function(){
          if(G.dead||p.z<=8)return;p.vz=Math.max(p.vz,-30);
          airStrike({sg:aimSign(),geo:"airSpin",step:k,kind:"martial",
            shape:"ring",range:def.range+44,arc:360,depth:116,
            mult:k===2?1.3:.92,power:.55+k*.18,knock:k===2?300:140,
            postureMult:1.5,launch:k===2?460:0,zReach:250,
            onHit:function(e){applyAirFx(e,spec.fx,aimSign());}});}});})(k);
    }else if(M==="diveBomb"){
      var tx=p.x+sg*150,ty=p.y;
      dashBelt(sg*120,0,.18);p.vz=-520;
      spawnSwingFx(def,{sign:sg,kind:"martial",power:1,geo:"airDive",
        air:true,tier:1,range:def.range+60});
      speedFx(p.x,p.y,sg,14,airFxColor());
      G.pending.push({t:.17,fn:function(){
        if(G.dead)return;
        aoeHit(tx,ty,168,1.95,{posture:58,knock:340,stun:.5});
        groundRing(tx,ty,182,airFxColor(),.65,5);
        addFx({type:"cracks",x:tx,y:ty,r:126,color:"#2b2f2b",max:.8,
          seeds:Array.from({length:8},function(){return rand(0,6.28);})});
        dustPuff(tx,ty,16,sg);G.shake=Math.max(G.shake,7);
        p.vz=540;p._hoverT=G.time+.5; /* 墜擊回彈，不落地 */
      }});
    }else if(M==="healHover"){
      spawnSwingFx(def,{sign:sg,kind:"martial",power:.6,geo:"airFan",
        air:true,tier:1,range:def.range+30});
      p.hp=Math.min(maxHp(),p.hp+maxHp()*.09);
      p._hoverT=G.time+1.8;p.invuln=Math.max(p.invuln,.5);
      airRing(p.x,p.y,p.z+58,92,airFxColor(),.7);
      domeFx(airFxColor());
      floater(p.x,p.y-72,"凌空回復","#a8e0b8",16);
    }else if(M==="pullUp"){
      G.enemies.slice().forEach(function(e){
        if(e.hp<=0||dist(p,e)>380)return;
        tetherFx(e,airFxColor(),"hook");
        e.vx+=signOf(p.x-e.x)*560;e.vy+=(p.y-e.y)*3.8;
        e.vz=Math.max(e.vz||0,440); /* 拉升浮空，接空中連段 */
        if(spec.fx==="root")e.root=Math.max(e.root,.9*controlMult());});
      hits=airStrike({sg:sg,geo:"airSpin",kind:"martial",shape:"ring",
        range:def.range+62,arc:360,depth:122,mult:1.5,power:.8,
        knock:160,postureMult:1.7,launch:460,zReach:280,
        onHit:function(e){applyAirFx(e,spec.fx,sg);}});
    }else if(M==="detonate"){
      var marked=G.enemies.filter(function(e){return e.hp>0&&
        ((e.bleedStacks||0)>0||e.root>0||e.burn>0||(e.z||0)>30)&&
        dist(p,e)<420;});
      spawnSwingFx(def,{sign:sg,kind:"martial",power:.9,geo:"airCross",
        air:true,tier:1,range:def.range+50});
      if(marked.length)marked.slice(0,6).forEach(function(e){
        burst(e.x,e.y,airFxColor(),20,300);
        airRing(e.x,e.y,(e.z||0)+56,64,airFxColor(),.5);
        hitEnemy(e,skillDmg(2.1),{knock:240,knockAngle:sg>0?0:Math.PI,
          posture:52,launch:380});
        if(e.bleedStacks)e.bleedStacks=0;});
      else hits=airStrike({sg:sg,geo:"airCross",kind:"martial",
        shape:"front",range:def.range+54,arc:132,mult:1.66,power:.85,
        knock:220,postureMult:1.8,launch:420,zReach:260,
        onHit:function(e){applyAirFx(e,spec.fx,sg);}});
      p.vz=Math.max(p.vz,110);
    }else if(M==="stance"){
      p.blocking=true;p.deflectT=Math.max(p.deflectT,1.05);
      p._hoverT=G.time+1.1;G.perceptWindow=Math.max(G.perceptWindow,1.2);
      spawnSwingFx(def,{sign:sg,kind:"martial",power:.6,geo:"airFan",
        air:true,tier:1,range:def.range+30});
      domeFx(airFxColor());airRing(p.x,p.y,p.z+60,84,airFxColor(),.6);
    }else{ /* waveBig */
      hits=airStrike({sg:sg,geo:"airSpin",kind:"martial",shape:"ring",
        range:def.range+84,arc:360,depth:134,mult:1.78,power:1,
        knock:360,postureMult:2.2,zReach:300,
        onHit:function(e){applyAirFx(e,spec.fx,sg);}});
      airRing(p.x,p.y,p.z+58,def.range+96,airFxColor(),.65);
      groundRing(p.x,p.y,def.range+80,airFxColor(),.55,4);
      if(art&&art.id==="taijiQuan") /* 太極原陰陽魚演出疊加，不另做場面 */
        spawnSwingFx(def,{sign:sg,kind:"martial",power:.9,step:2,
          range:150,tier:2});
    }
    floater(p.x,p.y-60,"空中武學·"+name,airFxColor(),17);
  }else{ /* special */
    p.inner-=8;G._airSpecCdUntil=G.time+3.2;
    var S=spec.S;
    if(S==="backflip"){
      ghostAt(p.x,p.y,p.z,sg,def.id,airFxColor());
      dashBelt(-sg*178,0,.26);p.vz=Math.max(p.vz,320);
      spawnSwingFx(def,{sign:sg,kind:"martial",power:.6,geo:"airBack",
        air:true,tier:1,range:def.range+30});
      airProj(2,1.15,{speed:840,vz:-60,artId:art?art.id:null});
      G.enemies.forEach(function(e){if(e.hp>0&&dist(p,e)<300)
        applyAirFx(e,spec.fx,sg);});
    }else if(S==="hover"){
      p._hoverT=G.time+1.7;p.invuln=Math.max(p.invuln,.45);
      spawnSwingFx(def,{sign:sg,kind:"martial",power:.5,geo:"airSpin",
        air:true,tier:1,range:def.range+36});
      airRing(p.x,p.y,p.z+52,96,airFxColor(),.75);domeFx(airFxColor());
      if(spec.fx==="heal")p.hp=Math.min(maxHp(),p.hp+maxHp()*.05);
    }else if(S==="pull"){
      G.enemies.slice().forEach(function(e){
        if(e.hp<=0||dist(p,e)>360)return;
        tetherFx(e,airFxColor(),"coil");
        e.vx+=signOf(p.x-e.x)*620;e.vy+=(p.y-e.y)*4;
        e.vz=Math.max(e.vz||0,470);});
      hits=airStrike({sg:sg,geo:"airWhip",kind:"martial",shape:"ring",
        range:def.range+56,arc:360,depth:118,mult:1.28,power:.7,
        knock:120,postureMult:1.5,launch:440,zReach:280,
        onHit:function(e){applyAirFx(e,spec.fx,sg);}});
      p.vz=Math.max(p.vz,90);
    }else if(S==="dashThrough"){
      var n2=nearestEnemy(380);
      ghostAt(p.x,p.y,p.z,sg,def.id,airFxColor());
      if(n2){p.x=clampStageX(n2.x+signOf(n2.x-p.x||sg)*70);
        p.y=beltY(n2.y);p.z=Math.max(p.z,(n2.z||0)+36);
        p.faceSign=signOf(n2.x-p.x||sg);p.face=p.faceSign>0?0:Math.PI;
        sg=p.faceSign;}
      else dashBelt(sg*220,0,.2);
      p.invuln=Math.max(p.invuln,.34);p.vz=Math.max(p.vz,80);
      hits=airStrike({sg:sg,geo:"airThrust",kind:"martial",shape:"front",
        range:def.range+54,arc:104,mult:1.5,power:.8,knock:200,
        postureMult:1.7,launch:430,zReach:270,
        onHit:function(e){applyAirFx(e,spec.fx,sg);}});
      speedFx(p.x,p.y,sg,12,airFxColor());
    }else if(S==="bind"){
      hits=airStrike({sg:sg,geo:"airWhip",kind:"martial",shape:"front",
        range:def.range+78,arc:120,mult:1.22,power:.7,knock:60,
        postureMult:1.4,launch:380,zReach:280,
        onHit:function(e){e.root=Math.max(e.root,1.5*controlMult());
          e.slow=Math.max(e.slow||0,2);applyAirFx(e,spec.fx,sg);}});
      p._hoverT=G.time+.7;
    }else if(S==="spinGuard"){
      deflectProjectiles();
      hits=airStrike({sg:sg,geo:"airSpin",kind:"martial",shape:"ring",
        range:def.range+52,arc:360,depth:118,mult:1.36,power:.75,
        knock:280,postureMult:1.6,zReach:270,
        onHit:function(e){applyAirFx(e,spec.fx,sg);}});
      domeFx(airFxColor());p._hoverT=G.time+.8;
    }else if(S==="stance"){
      p.blocking=true;p.deflectT=Math.max(p.deflectT,1.1);
      p._hoverT=G.time+1.15;G.perceptWindow=Math.max(G.perceptWindow,1.25);
      spawnSwingFx(def,{sign:sg,kind:"martial",power:.55,geo:"airFan",
        air:true,tier:1,range:def.range+30});
      domeFx(airFxColor());
    }else{ /* proj */
      spawnSwingFx(def,{sign:sg,kind:"martial",power:.7,geo:"airJab",
        air:true,tier:1,range:def.range+34});
      airProj(3,1.1,{speed:860,vz:-90,artId:art?art.id:null});
      p.vz=Math.max(p.vz,120);
    }
    floater(p.x,p.y-58,"空中特殊·"+name,"#a8d8c8",16);
  }
  if(act)act.hit=hits>0;
  updateHud();
  return true;
}
/* ---- 入口攔截：空中四鍵走空中招，地面維持原分派 ---- */
if(typeof comboExec==="function"){
  var prevExecAir=comboExec;
  comboExec=function(entry,isCancel){
    if(G&&entry&&G.player.z>12&&!G.dead&&!G.paused){
      var slot=entry.kind==="light"?"light":
        entry.kind==="heavy"?"heavy":
        entry.kind==="martial"?"martial":
        (entry.kind==="command"&&entry.cmd==="back")?"special":null;
      if(slot)return execAir(slot,entry,isCancel);
    }
    return prevExecAir(entry,isCancel);
  };
}
/* 空中 ←+K 偵測為特殊（地面 ←+K 不變） */
if(typeof comboDetectCommand==="function"){
  var prevDetectAir=comboDetectCommand;
  comboDetectCommand=function(kind){
    var cmd=prevDetectAir(kind);
    if(cmd||kind!=="heavy"||!G||G.player.z<=12)return cmd;
    var held=(typeof comboHeldDirs==="function")?comboHeldDirs():new Set();
    var recent=(typeof comboRecentDirs==="function")?comboRecentDirs(.5):[];
    var last=recent[recent.length-1];
    if(held.has("B")||(last&&last.tok==="B"&&G.time-last.t<=.3)){
      var cs=(typeof comboEnsure==="function")?comboEnsure():null;
      if(cs)cs.dirs=[];
      return "back";
    }
    return cmd;
  };
}
/* 滯空窗＋落地重置空中段位 */
if(typeof update==="function"){
  var prevUpdateAir=update;
  update=function(dt){
    if(G&&!G.dead){
      var p=G.player;
      if(p._hoverT&&G.time<p._hoverT&&p.z>12&&!p.fallAtk)
        p.vz=Math.max(p.vz,-58);
      if(p.z<=12){p._airStep=0;}
    }
    return prevUpdateAir(dt);
  };
}
/* 招式列空中顯示空中招名（與地面區分） */
if(typeof updateSkillBar==="function"){
  var prevBarAir=updateSkillBar;
  updateSkillBar=function(){
    prevBarAir();
    if(!G)return;
    var p=G.player,air=p.z>12,ctx=airSpec();
    if(!ctx)return;
    var art=ctx.art,m=art&&art.moves;
    var names=air?ctx.spec.n:(m?[m.light[0].name,m.heavy.name,
      m.martial.name,m.special.name]:null);
    if(!names)return;
    ["light","heavy","martial","special"].forEach(function(slot,i){
      var b=document.querySelector('#skillBar [data-slot="'+slot+'"] .nm');
      if(b&&b.textContent!==names[i])b.textContent=names[i];
      var tag=document.querySelector('#skillBar [data-slot="'+slot+'"] .slot-tag');
      if(tag){var want=air?["空輕","空重","空武","空特"][i]:
        ["輕擊","重擊·蓄力","武學技","特殊技"][i];
        if(tag.textContent!==want)tag.textContent=want;}
    });
  };
}
/* 展示間空中四招播放（特效判斷用；實戰判定走 execAir） */
window.sigShowPlayAir=function(item){
  var p=G.player;
  var av=Object.assign({artId:item.artId},ART_VFX[item.artId]);
  var wid=SIG_ART_WEAPON[item.artId]||curWeapon().def.id;
  var wdef=(typeof WBY!=="undefined"&&WBY[wid])||curWeapon().def;
  var spec=AIR_MOVES[item.artId];
  if(!spec)return false;
  var dummy=G.enemies&&G.enemies.find(function(e){return e.hp>0;});
  var sg=p.faceSign;
  if(typeof sigShowClearSmall==="function")sigShowClearSmall();
  p.z=Math.max(p.z,175);p.vz=0;p._hoverT=G.time+4.2;
  var slots=[["light",spec.L[0],0],["heavy",
    {spike:"airSpike",rise:"airRise",wave:"airSpin",dive:"airDive",
     cross:"airCross"}[spec.H]||"airSlash",2],
    ["martial","airSpin",2],["special","airBack",1]];
  slots.forEach(function(s,i){
    setTimeout(function(){
      if(!SIGSHOW.open||!G)return;
      p.z=Math.max(p.z,175);p.vz=0;p._hoverT=G.time+1.2;
      addFx({type:"swing",x:p.x,y:p.y,z:p.z,sign:sg,defId:wid,
        shape:"slash",c:av.c,c2:av.c2,w:weaponVfx(wdef).w||6,
        range:wdef.range||130,step:s[2],power:i===0?.3:.85,
        kind:s[0]==="light"?"light":"martial",tier:s[0]==="light"?0:1,
        motif:av.motif,artId:item.artId,small:true,geo:s[1],air:true,
        seed:rand(0,100),max:.5});
      var hx=dummy?dummy.x:p.x+sg*110,hy=dummy?dummy.y:p.y;
      setTimeout(function(){
        if(!G)return;
        var sm=SMALL_FX[item.artId];
        if(sm)addFx({type:"smallhit",hit:sm.hit,c:av.c,c2:av.c2,x:hx,y:hy,
          z:150,sign:sg,step:s[2],kind:s[0],crit:i>0,seed:rand(0,100),
          tx:p.x,ty:p.y,max:.44});
      },170/SIGSHOW.speed);
      floater(p.x,p.y-70,"空中"+["輕擊","重擊","武學","特殊"][i]+"·"+
        spec.n[i],"#cfe8dc",16);
      sigShowStatus("播放中：<b>"+item.name.split(" · ")[0]+
        "</b> 空中四招——"+["輕擊","重擊","武學","特殊"][i]+"「"+
        spec.n[i]+"」<br>"+item.air);
    },i*720/SIGSHOW.speed);
  });
  return true;
};
window.WUXIA_AIR={moves:AIR_MOVES,weapon:AIR_WEAPON,spec:airSpec,
  exec:execAir,
  names:function(artId){var s=AIR_MOVES[artId];return s?s.n:null;}};
})();
