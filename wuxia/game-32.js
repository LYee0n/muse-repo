/* ================= 絕學大招（構築排程收尾） =================
   每套武學一招絕學（基礎武學依武器絕技命名）：招式列第 9 格＋專用鍵 O
   ＋手機動作列絕學鈕。絕學值共用一池（易武換招不換池）：命中/派生命中/
   卸勢/感知觸發/斬敵累積，滿 100 施放並消耗。演出：短暫慢鏡＋書法招名
   （bigCalli）＋骨架關鍵姿勢（KG.poseAnim）＋五層特效（地面環/空中環穹頂/
   揮擊軌跡/材質粒子/閃光書法）＋命中頓幀最重檔（140ms）；演出可按 O 或
   攻擊鍵跳過，Boss 戰不全屏鎖定。效果依武學定位質變並接真狀態（業火形態
   延長、戰意全開、脫手傘陣、鼠群、失魂引爆…）。寶石標籤/共鳴/套裝門檻/
   文法寶石皆有實際互動並在招式格提示。連段實驗室有無限絕學值開關。 */
(function(){
"use strict";
const ULT_MAX=100;
const ULT_DEFS={
 wumingJian:{name:"三千里·劍氣長河",color:"#a8e0d8",tags:["投射","範圍"],pose:"martial",
   desc:"三波三道穿透劍氣齊射（共九道），並刷新真氣護盾；護盾在身時劍氣增傷"},
 jiuhengJian:{name:"衡徑·血月當空",color:"#e0654a",tags:["近戰","持續"],pose:"execute",
   desc:"周身敵人流血 +3 層，滿層者立即血爆結算，開派生窗重置疊層"},
 wumingQiang:{name:"定海·無雙槍勢",color:"#bfe3d8",tags:["近戰","控制"],pose:"launcher",
   desc:"槍勢震定前方敵人並挑飛，耐力回滿、加速 6 秒，易武切劍蓄力收尾"},
 jingshenQiang:{name:"江流·驚神舞",color:"#ecd28a",tags:["近戰","範圍"],pose:"martial",
   desc:"直接進入江流階（12 秒）：六段舞槍橫掃降防流血，階級不退"},
 fengleiQiang:{name:"風雷·摧鼓震天",color:"#d9a441",tags:["範圍","控制"],pose:"heavy",
   desc:"震波嘲諷全場聚怪、易傷眩暈，戰意回滿並凝護盾，摧鼓感知強化"},
 xuanfengQiang:{name:"懸鋒·破陣千刺",color:"#cfe3d8",tags:["近戰","位移","派生"],pose:"martial",
   desc:"槍勢回滿進鋒銳狀態，連續突刺破陣，派生三連刺疊結算印記"},
 quyeQiang:{name:"取月·架勢天成",color:"#a8d8c8",tags:["卸勢","範圍"],pose:"special",
   desc:"立架天成：護盾＋槍勢回滿進鋒銳，反震周身並開派生窗"},
 zhibiShan:{name:"青山·萬壑松風",color:"#7fd8b8",tags:["投射","範圍"],pose:"martial",
   desc:"風牆重立 10 秒、彈道增傷疊滿，扇風刃連射餵春色射擊"},
 yaodianShan:{name:"藥典·回天露",color:"#9fd8ae",tags:["範圍","持續"],pose:"special",
   desc:"露水回滿：大回復＋護盾、水人再臨，藥霧定身周身敵人"},
 caoyeShan:{name:"草野·燎原風場",color:"#e0b95c",tags:["範圍","持續"],pose:"martial",
   desc:"風場擴張 10 秒、流風回滿，周身燎原灼燒並擊退"},
 sanJichu:{name:"撐傘·遮天蔽日",color:"#e8b8c4",tags:["範圍","卸勢"],pose:"special",
   desc:"傘面遮天：護盾穹頂震退周身、繁花回滿，基礎傘的保命絕學"},
 chunseSan:{name:"繁花·傘陣傾城",color:"#e8b8c4",tags:["投射","範圍"],pose:"martial",
   desc:"繁花回滿、脫手傘陣自動射擊延長，飛花彈道連射定身——易武切扇傘照射"},
 yinhunSan:{name:"引魂·燈下歸人",color:"#a8d8c8",tags:["投射","持續"],pose:"special",
   desc:"引魂傘再臨：回復護盾、露水回滿，魂燈彈道連射緩速定身"},
 youchunSan:{name:"遊春·幻影千重",color:"#c8bcf2",tags:["位移","近戰"],pose:"martial",
   desc:"殘紅回滿、幻影分身齊攻，連續換位突刺千重影"},
 sangouDao:{name:"業火·三垢焚身",color:"#c94a38",tags:["近戰","持續"],pose:"execute",
   desc:"業火形態直接開啟/延長 10 秒（五段輕擊），焚身斬擊灼燒周身"},
 duanshuiDao:{name:"斷水·酩酊一刀",color:"#e8cf96",tags:["近戰","位移"],pose:"execute",
   desc:"酩酊開啟 12 秒、狂飲回滿，霸體突進一刀斷水，派生抽刀接續"},
 jiehuDao:{name:"嗟夫·戰意全開斬",color:"#ffd76a",tags:["近戰","範圍"],pose:"heavy",
   desc:"戰意全開回滿、護盾加身，前方大範圍全開斬，三檔派生解鎖"},
 pozhenDao:{name:"破陣·鐵衣千軍",color:"#d9a441",tags:["範圍","控制"],pose:"heavy",
   desc:"鐵衣開啟、刀勢回滿，震地擊倒全場，鐵衣幻影追擊開啟"},
 zhanxueDao:{name:"斬雪·熱血滑鏟",color:"#e0654a",tags:["位移","近戰"],pose:"martial",
   desc:"刀勢回滿、增傷熱血，長距離滑鏟連斬穿陣"},
 youchenBiao:{name:"遊塵·鼠群夜行",color:"#b98ae0",tags:["範圍","持續"],pose:"special",
   desc:"恩字牌回滿，鼠群三隻協攻 14 秒，輕擊鑽出頻率大增"},
 xingyunBiao:{name:"行雲·失魂引爆",color:"#9a8ae0",tags:["範圍","持續"],pose:"special",
   desc:"全場失魂印記 +3 並立即引爆結算，恩字牌回滿"},
 suotianBiao:{name:"索天·天羅地網",color:"#b98ae0",tags:["控制","範圍"],pose:"special",
   desc:"天志回滿，繩鏢天羅拉聚全場縛足，範圍重甩結算"},
 chuixiangQuan:{name:"垂象·鷹隼天志",color:"#8fc7dd",tags:["近戰","浮空"],pose:"launcher",
   desc:"天志回滿，鷹隼連環挑飛浮空連段，拳風破勢"},
 xuanshenQuan:{name:"懸身·醉臥山河",color:"#e8cf96",tags:["近戰","範圍"],pose:"special",
   desc:"酩酊醉臥開啟，地趟連環掃腿擊倒全場並回復氣血"},
 taijiQuan:{name:"太極·陰陽魚圖",color:"#7fd8b8",tags:["範圍","控制","卸勢"],pose:"tj_lanquewei",
   desc:"陰陽魚圖展開：柔勁回滿、如封似閉架勢開啟，攬雀尾四勁全場結算，末段按勁擊倒並開派生單鞭"}
};
function ultEnsure(){
  if(!G)return null;
  if(!G.ult)G.ult={val:0,inf:true,casting:0,last:null,lastArt:null,
    casts:0,skipped:0,gainLog:{hit:0,derive:0,deflect:0,percept:0,kill:0},
    lastPerceptAt:0,toastAt:-9};
  return G.ult;
}
function ultDef(art){
  art=art||(G?maCurArt():null);
  if(!art)return null;
  if(ULT_DEFS[art.id])return Object.assign({artId:art.id},ULT_DEFS[art.id]);
  const def=WBY[art.weaponType]||curWeapon().def;
  return{artId:art.id,name:(def.specName||def.name)+"·絕",color:"#e8cf96",
    tags:["近戰","範圍"],pose:"martial",
    desc:"基礎武學絕學："+def.name+"絕技全開，前方大範圍重擊並開派生窗"};
}
function ultReady(){const u=ultEnsure();return !!u&&(u.inf&&window.WUXIA_LAB&&WUXIA_LAB.on()||u.val>=ULT_MAX);}
function ultGain(n,src){
  const u=ultEnsure();if(!u||!G||G.dead)return 0;
  const before=u.val;
  u.val=clamp(u.val+n,0,ULT_MAX);
  if(src&&u.gainLog[src]!=null)u.gainLog[src]+=u.val-before;
  if(before<ULT_MAX&&u.val>=ULT_MAX&&G.player){
    floater(G.player.x,G.player.y-84,"絕學就緒！按 O","#ffd76a",19);
    calliFx("絕學就緒","#ffd76a",30);
    if(typeof sfxNoise==="function")sfxNoise(.3,1800,900,4,.12,"bandpass");
  }
  return u.val-before;
}
/* ---------- 互動：寶石標籤/共鳴/套裝/文法 ---------- */
function ultInteractions(art,def){
  const notes=[];let dmgMul=1,extraProj=0,refund=0;
  const tm=(typeof supportTagMods==="function")?supportTagMods(def.tags):null;
  if(tm&&(tm.dmg||tm.extraProj||tm.posture)){
    dmgMul*=1+(tm.dmg||0);extraProj+=Math.max(0,tm.extraProj||0);
    notes.push("輔助寶石（"+def.tags.join("/")+"標籤）：傷害 "+
      (tm.dmg>=0?"+":"")+Math.round((tm.dmg||0)*100)+"%"+
      (extraProj?"、投射 +"+extraProj:"")+
      (tm.posture?"、削架勢 +"+Math.round(tm.posture*100)+"%":""));
  }
  if(typeof resonanceLv==="function"){
    const lei=resonanceLv("lei"),kuang=resonanceLv("kuang"),
      shou=resonanceLv("shou"),ying=resonanceLv("ying"),du=resonanceLv("du");
    if(lei>0){extraProj+=lei;notes.push("雷意共鳴 Lv."+lei+"：絕學投射 +"+lei+"、命中引雷鏈");}
    if(kuang>0){dmgMul*=1+.12*kuang;notes.push("狂意共鳴 Lv."+kuang+"：絕學傷害 +"+(12*kuang)+"%、挑飛強化");}
    if(shou>0)notes.push("守意共鳴 Lv."+shou+"：絕學後凝護盾");
    if(ying>0)notes.push("影意共鳴 Lv."+ying+"：絕學殘影追擊 "+ying+" 段");
    if(du>0)notes.push("毒意共鳴 Lv."+du+"：絕學命中附加中毒");
  }
  if(window.WUXIA_SETS&&WUXIA_SETS.counts){
    const counts=WUXIA_SETS.counts();
    const best=Math.max(0,...Object.values(counts));
    if(best>=6){dmgMul*=1.25;refund=25;
      notes.push("套裝 6 件門檻：絕學傷害 +25%、返還絕學值 25、開派生+感知窗");}
    else if(best>=4){dmgMul*=1.15;refund=15;
      notes.push("套裝 4 件門檻：絕學傷害 +15%、返還絕學值 15");}
    else if(best>=2){refund=8;notes.push("套裝 2 件門檻：絕學返還絕學值 8");}
  }
  let grammar=null;
  if(window.WUXIA_GRAMMAR&&WUXIA_GRAMMAR.active)grammar=WUXIA_GRAMMAR.active();
  if(grammar){
    const gtxt={xushi:"蓄勢訣：絕學傷害 +20%（蓄勢全開）",
      ranxin:"燃心訣：絕學命中點燃灼燒",
      jiashi:"架勢訣：絕學後架勢護盾、卸勢窗開啟",
      zhaohuan:"召喚訣：絕學召喚脫手殘影協攻",
      yinbao:"引爆訣：絕學引爆敵人異常層數追加傷害"}[grammar.id];
    if(gtxt)notes.push("文法「"+grammar.name+"」："+gtxt);
    if(grammar.id==="xushi")dmgMul*=1.2;
  }
  return{notes,dmgMul,extraProj,refund,grammar:grammar?grammar.id:null,tm};
}
/* ---------- 演出五層特效 ---------- */
function ultFx(def){
  const p=G.player,sg=aimSign(),wdef=curWeapon().def;
  if(def.artId!=="taijiQuan")G._ultTitle={artId:def.artId,name:def.name};
  groundRing(p.x,p.y,190,def.color,.8,6);                 /* 1 地面環 */
  groundRing(p.x,p.y,120,"#f5ead0",.65,3);
  airRing(p.x,p.y,p.z+64,104,def.color,.7);               /* 2 空中環 */
  domeFx(def.color);
  spawnSwingFx(wdef,{kind:"martial",power:1,range:190,sign:sg,tier:4,
    color:def.color});                                     /* 3 揮擊軌跡（絕學分級） */
  const _uav=artVfxFor(wdef);
  if(_uav){spawnMat(p.x+sg*70,p.y,_uav.mat,26,sg,1.7,_uav.c);
    if(_uav.mat2)spawnMat(p.x,p.y,_uav.mat2,18,sg,1.3,_uav.c2);}
  speedFx(p.x,p.y,sg,14,def.color);
  burst(p.x,p.y,def.color,34,330);                         /* 4 材質粒子 */
  spawnMat(p.x+sg*70,p.y,"spark",22,sg,1.6,def.color);
  spawnMat(p.x,p.y,"ink",16,sg,1.2);
  ghostAt(p.x-sg*46,p.y,p.z,sg,wdef.id,def.color);
  ghostAt(p.x-sg*92,p.y,p.z,sg,wdef.id,def.color);
  flashFx(def.color);                                      /* 5 閃光+書法 */
  if(def.artId==="taijiQuan"){bigCalli(def.name,def.color);
    calliFx(def.name,def.color,44);} /* 太極原演出不動 */
  else G._ultTitle={artId:def.artId,name:def.name}; /* 直書招名＋印章由大場面層顯示 */
}
function ultStep(t,fn){
  G.pending.push({t,fn:function(){
    if(!G||G.dead)return;
    G._ultHitting=true;
    try{fn();}finally{G._ultHitting=false;}
    G.hitstop=Math.max(G.hitstop,.14); /* 頓幀最重檔（派生 120ms 之上） */
    G.shake=Math.max(G.shake,9);
  }});
}
function ultAoe(x,y,r,mult,opts){
  opts=opts||{};
  return maAoe(x,y,r,mult,opts,{ult:true});
}
function ultSwing(o){
  return maSwing(Object.assign({angle:aimAngle(),fxKind:"martial",
    fxPower:.9,flow:6},o),{ult:true});
}
function ultShoot(mult,opts){
  opts=opts||{};
  return ma2Shoot(Object.assign({mult,range:520,speed:900,r:13,
    posture:34,knock:120,pierce:true,ctx:{ult:true}},opts));
}
/* ---------- 各武學絕學效果（質變接真狀態） ---------- */
function ultExecute(art,def,inter){
  const p=G.player,sg=aimSign(),M=inter.dmgMul;
  const buff=maEnsure(),st=(typeof ma2Ensure==="function")?ma2Ensure():null;
  const b2=st?st.buff:{},res=st?st.res:{};
  const extra=inter.extraProj;
  G._ultProjUntil=G.time+2.6;
  const front={x:p.x+sg*130,y:p.y};
  switch(art.id){
    case "wumingJian":
      var ultShieldMul=buff.shieldT>0?1.3:1; /* 護盾在身時劍氣增傷 */
      buff.shieldT=Math.max(buff.shieldT,5);
      buff.shieldAmt=Math.max(buff.shieldAmt,maxHp()*.18);
      [0,.16,.32].forEach(function(t,w){ultStep(t,function(){
        for(let i=0;i<3+extra;i++)
          spawnProj({x:p.x+sg*26,y:beltY(p.y+(i-(2+extra)/2)*22),
            vx:sg*880,vy:(i-(2+extra)/2)*36,r:14,life:.72,z:52,
            dmg:skillDmg(1.5*M*ultShieldMul),kind:"swordqi",pierce:true,posture:36,
            knock:160,maCtx:{ult:true,artId:art.id}});
        spawnSwingFx(curWeapon().def,{kind:"martial",power:.9,range:150,sign:sg});
      });});
      break;
    case "jiuhengJian":
      ultStep(0,function(){
        G.enemies.slice().forEach(function(e){
          if(e.hp>0&&dist(p,e)<300)maAddBleed(e,3);});
        ultAoe(p.x,p.y,290,2.2*M,{knock:300,posture:60});
      });
      ultStep(.22,function(){maBloodBurst(p,art);
        G.deriveWindow=Math.max(G.deriveWindow,2);});
      break;
    case "wumingQiang":
      if(G.maRes)G.maRes.endurance=100;
      buff.hasteT=Math.max(buff.hasteT,6);
      ultStep(0,function(){ultAoe(front.x,front.y,300,2.6*M,
        {knock:260,posture:80,root:2.2,launch:true});});
      ultStep(.2,function(){ultSwing({range:210,arc:120,dmgMult:2.2*M,
        knock:420,launch:520,postureMult:2,tags:def.tags});});
      break;
    case "jingshenQiang":
      buff.tier=3;buff.tierT=Math.max(buff.tierT,12);
      for(let i=0;i<6;i++)(function(i){ultStep(i*.13,function(){
        ultSwing({range:205,arc:150,dmgMult:(i===5?2.6:1.25)*M,
          knock:i===5?460:170,launch:i===5?480:0,postureMult:1.8,
          tags:def.tags,fxStep:i%3});
        G.enemies.slice().forEach(function(e){
          if(e.hp>0&&dist(p,e)<230){e.vuln=Math.max(e.vuln,3);
            if(i===5)e.bleed=Math.max(e.bleed,4);}});
      });})(i);
      break;
    case "fengleiQiang":
      if(G.maRes)G.maRes.fenglei=100;
      buff.shieldT=Math.max(buff.shieldT,8);
      buff.shieldAmt=Math.max(buff.shieldAmt,maxHp()*.2);
      buff.cuiguT=Math.max(buff.cuiguT,6);
      ultStep(0,function(){
        G.enemies.slice().forEach(function(e){if(e.hp>0&&dist(p,e)<420){
          e.tauntT=Math.max(e.tauntT||0,4);e.vuln=Math.max(e.vuln,4);}});
        ultAoe(p.x,p.y,380,2.8*M,{knock:520,posture:110,stun:1.2});
      });
      break;
    case "xuanfengQiang":
      if(G.maRes)G.maRes.qiangshi=100;
      buff.fengruiT=Math.max(buff.fengruiT,8);
      for(let i=0;i<5;i++)(function(i){ultStep(i*.14,function(){
        dashBelt(sg*74,0,.16);
        ultSwing({range:205,arc:64,dmgMult:(i===4?2.8:1.5)*M,
          knock:i===4?480:150,launch:i===4?500:0,postureMult:2,tags:def.tags});
      });})(i);
      break;
    case "quyeQiang":
      if(G.maRes)G.maRes.qiangshi=100;
      buff.fengruiT=Math.max(buff.fengruiT,8);
      buff.shieldT=Math.max(buff.shieldT,8);
      buff.shieldAmt=Math.max(buff.shieldAmt,maxHp()*.22);
      p.deflectT=Math.max(p.deflectT,.8);
      ultStep(0,function(){ultAoe(p.x,p.y,320,2.6*M,
        {knock:560,posture:100});G.deriveWindow=Math.max(G.deriveWindow,2);});
      break;
    case "zhibiShan":
      b2.windwallT=Math.max(b2.windwallT,10);
      b2.windwallX=p.x+sg*120;b2.windwallY=p.y;
      b2.projBuffT=Math.max(b2.projBuffT,10);b2.projBuffStacks=2;
      res.chengfeng=100;
      [0,.15,.3,.45].forEach(function(t){ultStep(t,function(){
        ultShoot(1.15*M,{kind:"windblade"});});});
      break;
    case "yaodianShan":
      res.dew=100;b2.waterManT=Math.max(b2.waterManT,12);
      b2.waterManX=p.x-sg*70;b2.waterManY=p.y;
      if(typeof ma2Heal==="function")ma2Heal(maxHp()*.35,maxHp()*.15);
      ultStep(0,function(){ultAoe(p.x,p.y,330,2.0*M,
        {knock:320,posture:60,root:2.4});});
      break;
    case "caoyeShan":
      res.liufeng=100;b2.windfieldT=Math.max(b2.windfieldT,10);
      ultStep(0,function(){
        G.enemies.slice().forEach(function(e){
          if(e.hp>0&&dist(p,e)<360)e.burn=Math.max(e.burn||0,5);});
        ultAoe(p.x,p.y,360,2.6*M,{knock:520,posture:70});
      });
      ultStep(.25,function(){ultAoe(p.x,p.y,300,1.6*M,{knock:380,posture:50});});
      break;
    case "sanJichu":
      res.fanhua=100;
      b2.shieldT=Math.max(b2.shieldT,8);
      b2.shieldAmt=Math.max(b2.shieldAmt,maxHp()*.25);
      ultStep(0,function(){ultAoe(p.x,p.y,340,2.8*M,
        {knock:640,posture:90});});
      break;
    case "chunseSan":
      res.fanhua=100;
      b2.umbrellaT=Math.max(b2.umbrellaT,10);b2.umbrellaKind="chunse";
      b2.umbrellaX=p.x-sg*40;b2.umbrellaY=p.y;b2.umbrellaAtkT=0;
      [0,.14,.28,.42,.56].forEach(function(t){ultStep(t,function(){
        ultShoot(.95*M,{kind:"petal",ctx:{ult:true,root:1.2}});});});
      ultStep(.1,function(){
        G.enemies.slice().forEach(function(e){
          if(e.hp>0&&(e.x-p.x)*sg>0&&Math.abs(e.x-p.x)<480&&!e.boss)
            e.root=Math.max(e.root,1.6*controlMult());});});
      break;
    case "yinhunSan":
      res.dew=100;
      b2.umbrellaT=Math.max(b2.umbrellaT,10);b2.umbrellaKind="yinhun";
      b2.umbrellaX=p.x-sg*40;b2.umbrellaY=p.y;
      if(typeof ma2Heal==="function")ma2Heal(maxHp()*.25,maxHp()*.18);
      [0,.16,.32,.48].forEach(function(t){ultStep(t,function(){
        ultShoot(1.05*M,{kind:"soul"});});});
      ultStep(.05,function(){
        G.enemies.slice().forEach(function(e){
          if(e.hp>0&&dist(p,e)<420)e.slow=Math.max(e.slow,3);});});
      break;
    case "youchunSan":
      res.canhong=100;b2.shadowT=Math.max(b2.shadowT,8);
      b2.shadowX=p.x;b2.shadowY=p.y;
      for(let i=0;i<5;i++)(function(i){ultStep(i*.13,function(){
        const n=nearestEnemy(460);
        if(n)dashBelt(clamp((n.x-sg*70)-p.x,-220,220),
          clamp(n.y-p.y,-70,70),.18);
        ghostAt(p.x-sg*50,p.y,p.z,sg,curWeapon().def.id,def.color);
        ultSwing({range:175,arc:130,dmgMult:(i===4?2.7:1.45)*M,
          knock:i===4?480:180,launch:i===4?460:0,postureMult:1.7,tags:def.tags});
      });})(i);
      break;
    case "sangouDao":
      b2.yehuoFormT=Math.max(b2.yehuoFormT,0)+10;
      res.yehuo=0;
      for(let i=0;i<4;i++)(function(i){ultStep(i*.15,function(){
        ultSwing({range:185,arc:150,dmgMult:(i===3?3.0:1.6)*M,
          knock:i===3?520:200,launch:i===3?480:0,postureMult:1.8,tags:def.tags});
        G.enemies.slice().forEach(function(e){
          if(e.hp>0&&dist(p,e)<240)e.burn=Math.max(e.burn||0,4);});
        spawnMat(p.x+sg*80,p.y,"ember",18,sg,1.4);
      });})(i);
      break;
    case "duanshuiDao":
      res.kuangyin=100;b2.mingdingT=Math.max(b2.mingdingT,12);
      ultStep(0,function(){dashBelt(sg*240,0,.3);
        ultSwing({range:215,arc:110,dmgMult:4.2*M,knock:620,
          launch:420,postureMult:2.6,tags:def.tags});
        G.deriveWindow=Math.max(G.deriveWindow,2.2);});
      break;
    case "jiehuDao":
      if(window.KG&&KG.res)KG.res.jiehuDao=100;
      buff.shieldT=Math.max(buff.shieldT,8);
      buff.shieldAmt=Math.max(buff.shieldAmt,maxHp()*.22);
      ultStep(0,function(){
        ultSwing({range:260,arc:170,dmgMult:4.6*M,knock:720,
          launch:520,postureMult:3,tags:def.tags});
        ultAoe(front.x,front.y,300,1.8*M,{knock:480,posture:90});
        G.deriveWindow=Math.max(G.deriveWindow,2.2);
      });
      break;
    case "pozhenDao":
      if(window.KG){KG.ironOn=true;if(KG.res)KG.res.pozhenDao=100;}
      buff.shieldT=Math.max(buff.shieldT,8);
      buff.shieldAmt=Math.max(buff.shieldAmt,maxHp()*.2);
      ultStep(0,function(){ultAoe(p.x,p.y,380,3.4*M,
        {knock:680,posture:130,stun:1.0,launch:true});});
      break;
    case "zhanxueDao":
      if(window.KG&&KG.res)KG.res.zhanxueDao=100;
      b2.dmgBuffT=Math.max(b2.dmgBuffT,8);b2.dmgBuffAmt=Math.max(b2.dmgBuffAmt,.3);
      for(let i=0;i<4;i++)(function(i){ultStep(i*.14,function(){
        dashBelt(sg*110,0,.18);
        ultSwing({range:195,arc:130,dmgMult:(i===3?3.0:1.55)*M,
          knock:i===3?540:220,launch:i===3?500:0,postureMult:2,tags:def.tags});
      });})(i);
      break;
    case "youchenBiao":
      res.enzipai=3;b2.ratT=Math.max(b2.ratT,14);b2.ratCount=3;
      ultStep(0,function(){ultAoe(p.x,p.y,340,2.4*M,
        {knock:420,posture:80,root:1.6});});
      [0.12,.3,.48].forEach(function(t){ultStep(t,function(){
        const n=nearestEnemy(420);if(n)hitEnemy(n,skillDmg(1.3*M),
          {knock:240,posture:50});});});
      break;
    case "xingyunBiao":
      res.enzipai=3;
      ultStep(0,function(){
        G.enemies.slice().forEach(function(e){if(e.hp>0&&dist(p,e)<520){
          e.maMark=Math.min(9,(e.maMark||0)+3);
          const marks=e.maMark;e.maMark=0;
          burst(e.x,e.y,def.color,20,280);
          hitEnemy(e,skillDmg((1.2+marks*.55)*M),
            {ignoreDef:true,knock:320,posture:60});
        }});
      });
      break;
    case "suotianBiao":
      res.tianzhi=5;
      ultStep(0,function(){
        if(typeof ma2Pull==="function")ma2Pull(p.x+sg*110,p.y,520,560,2.2);
        ultAoe(front.x,front.y,360,3.2*M,{knock:300,posture:120,root:2.2});
      });
      break;
    case "chuixiangQuan":
      res.tianzhi=5;
      for(let i=0;i<5;i++)(function(i){ultStep(i*.14,function(){
        const n=nearestEnemy(420);
        if(n)dashBelt(clamp((n.x-sg*66)-p.x,-200,200),
          clamp(n.y-p.y,-60,60),.16);
        ultSwing({range:175,arc:110,dmgMult:(i===4?3.0:1.5)*M,
          knock:i===4?520:140,launch:i===4?620:520,postureMult:2.2,tags:def.tags});
      });})(i);
      break;
    case "xuanshenQuan":
      res.kuangyin=100;b2.mingdingT=Math.max(b2.mingdingT,12);
      b2.drunkT=Math.max(b2.drunkT,8);
      p.hp=Math.min(maxHp(),p.hp+maxHp()*.15);
      for(let i=0;i<4;i++)(function(i){ultStep(i*.16,function(){
        ultAoe(p.x,p.y,300+i*24,(i===3?2.8:1.5)*M,
          {knock:520,posture:80,stun:.7,launch:i===3});
      });})(i);
      break;
    case "taijiQuan":{
      if(window.WUXIA_TAIJI)WUXIA_TAIJI.ult();
      for(let i=0;i<4;i++)(function(i){ultStep(i*.34,function(){
        ultAoe(p.x+sg*70,p.y,250+i*30,(i===3?2.6:1.25)*M,
          {knock:i===3?560:200,posture:56,stun:i===1?.5:0,
           launch:i===3});
        groundRing(p.x,p.y,200+i*46,"#7fd8b8",.7,4.6);
        floater(p.x,p.y-84,["掤","捋","擠","按"][i],"#bfe3d8",30);
      });})(i);
      break;}
    default:
      ultStep(0,function(){
        ultSwing({range:230,arc:160,dmgMult:3.6*M,knock:640,
          launch:500,postureMult:2.6,tags:def.tags});
        ultAoe(front.x,front.y,300,1.8*M,{knock:460,posture:90});
        G.deriveWindow=Math.max(G.deriveWindow,2);
      });
  }
  /* 共鳴/文法追加段 */
  if(typeof resonanceLv==="function"){
    if(resonanceLv("shou")>0){buff.shieldT=Math.max(buff.shieldT,6);
      buff.shieldAmt=Math.max(buff.shieldAmt,maxHp()*.14);}
    const ying=resonanceLv("ying");
    for(let i=0;i<ying;i++)(function(i){ultStep(.55+i*.16,function(){
      ghostAt(p.x-sg*60,p.y,p.z,sg,curWeapon().def.id,"#9a8ae0");
      ultSwing({range:200,arc:140,dmgMult:1.2*M,knock:300,
        postureMult:1.4,tags:def.tags});});})(i);
    if(resonanceLv("lei")>0)ultStep(.3,function(){
      G.enemies.filter(function(e){return e.hp>0&&dist(p,e)<420;})
        .slice(0,4).forEach(function(e){
          boltFx(p.x,p.y-40,e.x,e.y,"#ecd28a");
          hitEnemy(e,skillDmg(.8*M),{posture:40,noCrit:true});});});
    if(resonanceLv("du")>0)ultStep(.05,function(){
      G.enemies.slice().forEach(function(e){
        if(e.hp>0&&dist(p,e)<380)e.poison=Math.max(e.poison,4);});});
  }
  if(inter.grammar==="ranxin")ultStep(.05,function(){
    G.enemies.slice().forEach(function(e){
      if(e.hp>0&&dist(p,e)<400)e.burn=Math.max(e.burn||0,4);});});
  if(inter.grammar==="jiashi"){p.deflectT=Math.max(p.deflectT,1);
    buff.shieldT=Math.max(buff.shieldT,6);
    buff.shieldAmt=Math.max(buff.shieldAmt,maxHp()*.16);}
  if(inter.grammar==="zhaohuan")ultStep(.4,function(){
    ghostAt(p.x-sg*70,p.y,p.z,sg,curWeapon().def.id,def.color);
    ultSwing({range:210,arc:150,dmgMult:1.5*M,knock:360,
      postureMult:1.6,tags:def.tags});});
  if(inter.grammar==="yinbao")ultStep(.12,function(){
    G.enemies.slice().forEach(function(e){if(e.hp>0&&dist(p,e)<440){
      const layers=(e.bleedStacks||0)+(e.maMark||0)+
        (e.poison>0?2:0)+(e.burn>0?2:0)+(e.bleed>0?1:0);
      if(layers>0){e.bleedStacks=0;e.maMark=0;e.poison=0;e.burn=0;e.bleed=0;
        burst(e.x,e.y,"#b98ae0",18,260);
        hitEnemy(e,skillDmg(.5*layers*M),{ignoreDef:true,posture:40});}
    }});});
  if(inter.refund>0)ultGain(inter.refund,null);
  if(inter.notes.some(function(n){return n.indexOf("6 件")>=0;})){
    G.deriveWindow=Math.max(G.deriveWindow,2);
    G.perceptWindow=Math.max(G.perceptWindow,1.6);
  }
}
/* ---------- 施放 ---------- */
function castUlt(){
  /* 本層在 IIFE 內，詞條層（後載 script）只能覆寫 window.castUlt；
     內部呼叫點（O 鍵／招式列與手機絕學鈕／WUXIA_ULT.cast）須委派
     覆寫版，否則絕學餘韻包裹永遠裝不上。包裹層呼叫原版時設
     _castUltDelegating 防委派遞迴（同 hb 呼應層模式）。 */
  if(!window._castUltDelegating&&window.castUlt&&
     window.castUlt!==castUlt){
    window._castUltDelegating=true;
    try{return window.castUlt.apply(null,arguments);}
    finally{window._castUltDelegating=false;}
  }
  if(!G||G.dead||G.paused||modalOpen)return false;
  const u=ultEnsure(),p=G.player,art=maCurArt(),def=ultDef(art);
  if(u.casting>0){ /* 演出中再按＝跳過演出 */
    G.slowmo=0;u.casting=0;u.skipped++;
    floater(p.x,p.y-76,"跳過演出","#e8cf96",14);
    return true;
  }
  if(p.stagger>0)return false;
  const labInf=u.inf&&window.WUXIA_LAB&&WUXIA_LAB.on();
  if(!labInf&&u.val<ULT_MAX){
    floater(p.x,p.y-76,"絕學值 "+Math.floor(u.val)+"/100","#e8cf96",16);
    if(G.time-u.toastAt>6){u.toastAt=G.time;
      toast("絕學「<b>"+def.name+"</b>」未就緒（"+Math.floor(u.val)+
        "/100）——命中、派生命中、卸勢、感知觸發、斬敵累積絕學值，滿值按 <b>O</b>。");}
    return false;
  }
  if(!labInf)u.val=0;
  u.casts++;u.last=def.name;u.lastArt=art.id;u.casting=.6;
  const inter=ultInteractions(art,def);
  p.faceSign=aimSign();p.face=p.faceSign>0?0:Math.PI;
  p.invuln=Math.max(p.invuln,.9);
  p.atkCd=Math.max(p.atkCd,.35);
  G.heavyCharge=null;
  G.slowmo=Math.max(G.slowmo,.42);          /* 短暫慢鏡，不全屏鎖定 */
  G.hitstop=Math.max(G.hitstop,.05);
  if(window.KG){KG.poseAnim=def.pose;KG.poseStart=G.time;
    KG.poseUntil=G.time+.85;KG.poseFrom=0;KG.poseTo=1;} /* 骨架關鍵姿勢 */
  fxStamp("ult",1.4);
  ultFx(def);
  floater(p.x,p.y-92,"絕學·"+def.name,def.color,22);
  if(inter.notes.length)
    toast("絕學「<b>"+def.name+"</b>」："+def.desc+"<br>"+
      inter.notes.join("；")+"。演出中按 <b>O</b>/攻擊鍵可跳過。");
  else toast("絕學「<b>"+def.name+"</b>」："+def.desc+
    "。演出中按 <b>O</b>/攻擊鍵可跳過。");
  if(window.WUXIA_LAB&&WUXIA_LAB.on())
    WUXIA_LAB.push({kind:"command",arg:0,cmd:"ult"},"絕學·"+def.name);
  ultExecute(art,def,inter);
  updateHud();ultPaint();
  return true;
}
/* ---------- 累積來源 ---------- */
const ultPrevHitEnemy=hitEnemy;
hitEnemy=function(e,dmg,opts){
  const ctx=G?G.maCtx:null;
  const wasAlive=e&&e.hp>0;
  const r=ultPrevHitEnemy(e,dmg,opts);
  if(G&&r>0&&wasAlive&&!G._ultHitting){
    let g=2.2;
    if(ctx&&ctx.derive)g=5;
    else if(ctx&&(ctx.percept||ctx.counter))g=6;
    if(G.time<(G._ultProjUntil||0))g*=.25; /* 絕學彈道只回少量 */
    if(e.boss)g+=.6;
    ultGain(g,ctx&&ctx.derive?"derive":"hit");
    if(e.hp<=0)ultGain(e.boss?30:e.elite?12:4,"kill");
  }
  return r;
};
const ultPrevDamagePlayer=damagePlayer;
damagePlayer=function(amount,opts){
  const r=ultPrevDamagePlayer(amount,opts);
  if(G&&r==="deflect")ultGain(14,"deflect");
  return r;
};
const ultPrevUpdate=update;
update=function(dt){
  ultPrevUpdate(dt);
  if(!G||G.dead||G.paused)return;
  const u=ultEnsure();
  if(u.casting>0)u.casting=Math.max(0,u.casting-dt*3.2);
  if(G.hbLastPercept&&G.hbLastPercept.at>u.lastPerceptAt){
    u.lastPerceptAt=G.hbLastPercept.at;
    ultGain(12,"percept");
  }
  if(u.inf&&window.WUXIA_LAB&&WUXIA_LAB.on())u.val=ULT_MAX;
  ultLabInject();
  ultPaint();
};
/* ---------- 招式列第 9 格＋手機絕學鈕 ---------- */
function ultInjectStyle(){
  if(document.querySelector("#ultStyle"))return;
  const s=document.createElement("style");s.id="ultStyle";
  s.textContent=
   "#skillBar .skill-btn.slot.ult{border-color:rgba(255,215,106,.9);"+
   "background:linear-gradient(180deg,rgba(90,52,16,.95),rgba(52,26,14,.95))}"+
   "#skillBar .skill-btn.slot.ult .slot-tag{color:#ffd76a}"+
   "#skillBar .skill-btn.slot.ult .ic{color:#ffd76a}"+
   "#skillBar .skill-btn.slot.ult.ready{border-color:#ffd76a;"+
   "box-shadow:0 0 0 2px rgba(255,215,106,.65),0 0 22px rgba(255,190,60,.8);"+
   "animation:pulseBtn .5s infinite alternate}"+
   "#ultBtn{grid-column:1/-1;width:auto;height:42px;border-radius:21px;"+
   "border-color:rgba(255,215,106,.9);"+
   "background:linear-gradient(180deg,rgba(90,52,16,.95),rgba(52,26,14,.95))}"+
   "#ultBtn .ic{display:inline;font-size:19px;color:#ffd76a;margin-right:6px}"+
   "#ultBtn .nm{display:inline;font-size:11px}"+
   "#ultBtn.ready{border-color:#ffd76a;"+
   "box-shadow:0 0 0 2px rgba(255,215,106,.65),0 0 22px rgba(255,190,60,.8);"+
   "animation:pulseBtn .5s infinite alternate}"+
   "@media (pointer:coarse),(max-width:820px){"+
   "body.gr-slim .skill-btn.slot{width:37px}"+
   ".skill-btn.slot{width:37px}"+
   "#ultBtn{height:38px}}";
  document.head.appendChild(s);
}
const ultPrevBuildSkillBar=buildSkillBar;
buildSkillBar=function(){
  ultPrevBuildSkillBar();
  if(!G)return;
  ultInjectStyle();
  const bar=document.querySelector("#skillBar");
  if(!bar||bar.querySelector('[data-slot="ult"]'))return;
  const art=maCurArt(),def=ultDef(art);
  const b=document.createElement("button");
  b.className="skill-btn slot ult";b.dataset.slot="ult";
  b.innerHTML='<span class="key">O</span><span class="slot-tag">絕學</span>'+
    '<span class="ic">絕</span><span class="nm"></span>'+
    '<span class="res"></span><span class="cdov"></span>'+
    '<span class="cdtxt"></span>';
  b.addEventListener("pointerdown",function(e){
    e.preventDefault();castUlt();});
  bar.appendChild(b);
  ultPaint(true);
};
const ultPrevBuildActionBar=buildActionBar;
buildActionBar=function(){
  ultPrevBuildActionBar();
  ultInjectStyle();
  const bar=document.querySelector("#actionBar");
  if(!bar||bar.querySelector("#ultBtn"))return;
  const b=document.createElement("button");
  b.className="act-btn";b.id="ultBtn";
  b.setAttribute("aria-label","絕學大招（O，絕學值滿值施放）");
  b.innerHTML='<span class="key">O</span><span class="ic">絕</span>'+
    '<span class="nm" id="ultNm">絕學</span>';
  b.addEventListener("pointerdown",function(e){
    e.preventDefault();castUlt();});
  bar.insertBefore(b,bar.firstChild);
  ultPaint(true);
};
const ultPrevUpdateSkillBar=updateSkillBar;
updateSkillBar=function(){
  ultPrevUpdateSkillBar();
  ultPaint();
};
let ultPaintedArt=null;
function ultPaint(force){
  if(!G)return;
  const u=ultEnsure(),art=maCurArt(),def=ultDef(art);
  if(!def)return;
  const ready=ultReady();
  const pct=ready?100:clamp(u.val,0,100);
  const b=document.querySelector('#skillBar [data-slot="ult"]');
  if(b){
    const nm=b.querySelector(".nm"),res=b.querySelector(".res"),
      ov=b.querySelector(".cdov"),txt=b.querySelector(".cdtxt");
    if(nm&&nm.textContent!==def.name)nm.textContent=def.name;
    const resTxt=ready?"絕學就緒 · O":"絕學值 "+Math.floor(u.val)+"/100";
    if(res&&res.textContent!==resTxt)res.textContent=resTxt;
    if(ov)ov.style.height=(100-pct)+"%";
    if(txt){txt.style.display=ready?"none":"grid";
      txt.textContent=Math.floor(u.val);txt.style.fontSize="13px";}
    b.classList.toggle("ready",ready);
    b.setAttribute("aria-label",art.name+" 絕學 "+def.name+"："+def.desc);
    if(force||ultPaintedArt!==art.id){
      ultPaintedArt=art.id;
      const inter=ultInteractions(art,def);
      b.title="絕學 O「"+def.name+"」（"+art.name+"）："+def.desc+
        "\n絕學值：命中/派生命中/卸勢/感知觸發/斬敵累積，滿 100 施放（共用池，易武換招）；演出慢鏡可按 O 跳過。"+
        (inter.notes.length?"\n互動："+inter.notes.join("；"):"\n互動：輔助寶石標籤（"+def.tags.join("/")+"）/共鳴/套裝門檻/文法寶石皆可強化絕學。");
    }
  }
  const ab=document.querySelector("#ultBtn");
  if(ab){
    const nm=ab.querySelector("#ultNm");
    const txt="絕學·"+def.name+" "+(ready?"就緒":Math.floor(u.val)+"/100");
    if(nm&&nm.textContent!==txt)nm.textContent=txt;
    ab.classList.toggle("ready",ready);
    ab.title="絕學 O「"+def.name+"」："+def.desc;
  }
}
/* ---------- 鍵位：O 絕學，演出中攻擊鍵跳過 ---------- */
addEventListener("keydown",function(e){
  if(e.repeat)return;
  if(!G||!document.body.classList.contains("playing")||modalOpen)return;
  const u=ultEnsure();
  if(e.code==="KeyO"){e.preventDefault();castUlt();return;}
  if(u&&u.casting>0&&["KeyJ","KeyK","KeyE","KeyF","KeyR",
      "ShiftLeft","ShiftRight","Space"].includes(e.code)){
    G.slowmo=0;u.casting=0;u.skipped++;
    floater(G.player.x,G.player.y-76,"跳過演出","#e8cf96",14);
  }
});
/* ---------- 實驗室：無限絕學值開關 ---------- */
function ultLabInject(){
  const panel=document.querySelector("#labPanel");
  if(!panel)return;
  const exist=panel.querySelector("#labUltBtn");
  if(exist){const u=ultEnsure();
    const t="無限絕學值："+(u&&u.inf?"開":"關");
    if(exist.textContent!==t)exist.textContent=t;
    exist.classList.toggle("on",!!(u&&u.inf));return;}
  const rows=panel.querySelectorAll(".lab-row");
  const host=rows[2]||panel.querySelector("#labBody");
  if(!host)return;
  const b=document.createElement("button");
  b.className="lab-btn";b.id="labUltBtn";
  const paint=function(){
    const u=ultEnsure();
    b.textContent="無限絕學值："+(u&&u.inf?"開":"關");
    b.classList.toggle("on",!!(u&&u.inf));
  };
  b.onclick=function(){
    const u=ultEnsure();u.inf=!u.inf;
    if(u.inf)u.val=ULT_MAX;
    paint();ultPaint(true);
    toast("<b>連段實驗室</b>：無限絕學值"+(u.inf?
      "開啟——按 O 或絕學鈕連續測各武學絕學。":"關閉——實測絕學值累積（命中/派生/卸勢/感知）。"));
  };
  b.style.fontSize="12px";
  host.insertBefore(b,host.firstChild);paint();
}
setInterval(ultLabInject,600); /* 面板建立/開啟即注入，不依賴 update */
addEventListener("pointerdown",function(){setTimeout(ultLabInject,60);});
/* ---------- 開局/說明/圖鑑 ---------- */
const ultPrevStartGame=startGame;
startGame=function(sectIdx){
  ultPrevStartGame(sectIdx);
  if(!G)return;
  G.ult=null;ultEnsure();
  buildSkillBar();buildActionBar();ultPaint(true);
  setTimeout(function(){
    if(G&&!G.dead){const def=ultDef(maCurArt());
      toast("<b>絕學大招</b>：招式列第 9 格「"+def.name+
        "」——命中/派生/卸勢/感知累積絕學值，滿值按 <b>O</b>（手機絕學鈕）；每套武學一招，易武換招。");}
  },26000);
};
function ultHelpHtml(){
  const art=G?maCurArt():null,def=art?ultDef(art):null;
  const inter=(art&&def)?ultInteractions(art,def):null;
  return "<b>絕學大招（每武學一招）</b><br>"+
    "招式列第 9 格＋專用鍵 <b>O</b>＋手機動作列絕學鈕。絕學值共用一池："+
    "命中 +2.2、派生命中 +5、卸勢 +14、感知觸發 +12、斬敵 +4（精英/Boss 更多），"+
    "滿 100 施放消耗；易武換武學即換絕學。演出為短暫慢鏡＋書法招名＋骨架關鍵姿勢＋"+
    "五層特效＋最重頓幀，演出中按 O 或攻擊鍵跳過，Boss 戰不全屏鎖定。"+
    (def?"<br>當前「"+art.name+"」絕學「<b>"+def.name+"</b>」："+def.desc+"。":"")+
    (inter&&inter.notes.length?"<br>目前互動："+inter.notes.join("；")+"。":
      "<br>互動：輔助寶石依絕學標籤強化、共鳴追加段、套裝 2/4/6 件返還與增傷、文法寶石改寫絕學追加效果。")+
    "<br>連段實驗室（N）有「無限絕學值」開關，可逐套測絕學。";
}
const ultPrevOpenHelp=openHelp;
openHelp=function(){
  ultPrevOpenHelp();
  const cols=document.querySelector(".help-cols");
  if(cols&&!cols.querySelector(".ult-help")){
    const div=document.createElement("div");
    div.className="ult-help";div.innerHTML=ultHelpHtml();
    cols.appendChild(div);
  }
};
const ultPrevOpenCodex=openCodex;
openCodex=function(h){
  ultPrevOpenCodex(h);
  const box=document.querySelector("#modalBox");
  if(box&&!box.querySelector(".ult-codex")){
    const div=document.createElement("div");
    div.className="ult-codex";div.innerHTML=ultHelpHtml();
    box.appendChild(div);
  }
};
(function(){
  const note=document.querySelector(".controls-note");
  if(note&&!note.querySelector(".ult-note")){
    const span=document.createElement("span");
    span.className="ult-note";
    span.innerHTML=" <b>O</b> 絕學大招（招式列第 9 格，絕學值滿值施放，每武學一招，演出可跳過）。";
    note.appendChild(span);
  }
})();
/* ---------- 驗證掛鉤 ---------- */
/* 匯出供詞條層包裹（絕學餘韻）；內部呼叫點已委派 window 覆寫版 */
window.castUlt=castUlt;
window.WUXIA_ULT={
  defs:function(){return Object.keys(ULT_DEFS).map(function(id){
    return{id:id,name:ULT_DEFS[id].name,tags:ULT_DEFS[id].tags,
      desc:ULT_DEFS[id].desc};});},
  cur:function(){const art=G?maCurArt():null,def=art?ultDef(art):null;
    return def?{art:art.id,artName:art.name,name:def.name,
      desc:def.desc,tags:def.tags,
      interactions:ultInteractions(art,def).notes}:null;},
  state:function(){const u=G?ultEnsure():null;
    return u?{val:Math.round(u.val),max:ULT_MAX,ready:ultReady(),
      inf:u.inf,casting:u.casting>0,casts:u.casts,skipped:u.skipped,
      last:u.last,lastArt:u.lastArt,gainLog:Object.assign({},u.gainLog),
      slot:!!document.querySelector('#skillBar [data-slot="ult"]'),
      mobileBtn:!!document.querySelector("#ultBtn"),
      labBtn:!!document.querySelector("#labUltBtn")}:null;},
  cast:function(){return castUlt();},
  gain:function(n){return ultGain(n||10,"hit");},
  set:function(v){const u=ultEnsure();if(u)u.val=clamp(v,0,ULT_MAX);
    ultPaint(true);return window.WUXIA_ULT.state();},
  setInf:function(on){const u=ultEnsure();if(u){u.inf=!!on;
    if(u.inf)u.val=ULT_MAX;}ultPaint(true);
    return window.WUXIA_ULT.state();}
};
})();
