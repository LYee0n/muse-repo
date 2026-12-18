
/* ================= 太極拳式＋招式演示 demo =================
   手甲系（拳掌）第三套武學，柔控勁路：輕擊雲手連環、重擊搬攔捶蓄勁、
   武學技攬雀尾（掤捋擠按四勁分段）、特殊如封似閉卸勢架勢借力打力、
   派生單鞭、蓄力十字手。骨架姿勢見 SKEL_ANIM 的 tj_* 姿勢庫（起勢/
   攬雀尾/單鞭/白鶴亮翅/摟膝拗步/手揮琵琶/倒攆猴/雲手/搬攔捶/如封似閉/
   十字手/收勢），依楊式24式連續照片逐格校正（步型虛實/手位掌向/軀幹朝向，
   解析見 ~/workspace/wuxia-art/TAICHI_POSE_ANALYSIS.md）：虛實步重心移轉、
   腰胯帶動、沉肩墜肘、含胸拔背、頭頂懸、手指領勁、眼隨手、起吸落呼開吸合呼，
   Hermite 連續插值勻速連綿。演示以套路速度每式 3.4–4.0 秒連綿播放帶呼吸字幕；
   戰鬥招式共用同一組關鍵幀相位縮放。徒手不掛手甲。
   demo 入口：選角「太極演示」/連段實驗室面板，任意攻擊/移動鍵或按鈕中斷
   後自由操作。未解鎖可試用（本局），解鎖途徑同其他武學。 */
(function(){
"use strict";
const TJ_ID="taijiQuan";
const TJ_POSES=["tj_qishi","tj_lanquewei","tj_danbian","tj_baihe","tj_louxi",
  "tj_pipa","tj_daonian","tj_yunshou","tj_banlan","tj_rufeng","tj_shizi","tj_shoushi"];
const TJ={fx:[],chargePose:null,demo:null};
const L=(name,range,arc,tags)=>({name,range:range||104,arc:arc||110,depth:52,
  tags:tags||["近戰","控制"],cancel:["heavy","derive","swap","gem"]});
const C=(dash,launch,anti,back,low,gs,slam,ad,al)=>[
 {input:"→→+J",id:"dash",name:dash},{input:"↓↑+E",id:"launch",name:launch},
 {input:"↑+J",id:"anti",name:anti},{input:"←+K",id:"back",name:back},
 {input:"↓+J",id:"low",name:low},{input:"↓+K",id:"groundSlam",name:gs},
 {input:"空中↓+J",id:"slam",name:slam},{input:"空中→→+J",id:"airDash",name:ad},
 {input:"空中↑+J",id:"airLaunch",name:al}];
const taijiArt={id:TJ_ID,name:"太極拳式",weaponType:"shoujia",path:"rou",
 role:"柔控化勁 · 大開大合 · 借力打力",
 desc:"以柔克剛式：推掌、擺掌、蹬腳、雙掌按四段大開大合累積柔勁，攬雀尾掤捋擠按四勁連環，如封似閉架勢卸勢借力打力接派生單鞭；搬攔捶蓄勁花費柔勁，蓄力十字手開合推勁。骨架走想像中的太極：沉肩墜肘、白鶴亮翅姿勢可辨，但步幅拉滿、圓弧誇張、蓄勢沉身發勁爆發。",
 resource:{name:"柔勁",max:100,gain:"雲手命中 +5、攬雀尾每勁命中 +4、卸勢借力 +18、單鞭命中 +8",
  spend:"搬攔捶蓄勁 15（增傷）、蓄力十字手至多 40（依耗量擴大推勁）",
  cycle:"雲手連環累積柔勁 → 攬雀尾四勁控場 → 如封似閉卸勢借力 → 同鍵再按，派生單鞭 → 蓄力十字手收尾"},
 moves:{
  light:[L("推掌·撥雲",106,118),L("擺掌·見日",110,126),L("白鶴蹬腳",104,112),L("雙掌·琵琶按",116,138)],
  heavy:{name:"搬攔捶",desc:"點按 K：搬攔捶快發重捶；柔勁≥15 時自動蓄勁花費 15，傷害大幅提升（花費鍵）",tags:["近戰","蓄力"]},
  charged:{name:"十字手",desc:"按住 K 蓄勁（十字交叉合抱），鬆開十字手開合推勁：前方大範圍擊退擊倒，耗柔勁至多 40 依耗量擴大",tags:["近戰","範圍","蓄力","控制"]},
  martial:{name:"攬雀尾",cd:10,cost:0,desc:"掤、捋、擠、按四勁分段連環：掤勁棚出削架勢，捋勁引進落空拉扯聚怪，擠勁貼身擠靠，按勁雙掌推出擊退並開派生單鞭",tags:["近戰","控制","範圍"]},
  special:{name:"如封似閉",desc:"←+K：架勢鍵——雙掌封閉如封似閉 1.1 秒，期間受非金光攻擊自動卸勢並借力打力反打攻擊者、回柔勁開派生；無人來攻則收勢推掌小範圍擊退（冷卻 4 秒）",tags:["卸勢","控制"]},
  derivative:[{trigger:"攬雀尾按勁/卸勢借力/雲手末段後",name:"單鞭",desc:"勾手後引、推掌前送的派生重推，命中回柔勁；感知窗內施展為借力強化版必暴"}],
  perception:{condition:"如封似閉卸勢成功",name:"借力打力提示",desc:"卸勢成功開感知窗，同鍵單鞭借力強化反打"} ,
  swap:{name:"切入雲手",desc:"易武切入雲手圓弧橫撥擊退"},
  airLight:{name:"空中雲手"},airFall:{name:"十字手墜勁"},
  commands:C("摟膝拗步","白鶴亮翅","白鶴亮翅","如封似閉","摟膝掃步","十字手震地","十字手墜勁","雲手掠步","白鶴挑空")},
 routes:["輕擊雲手四段累積柔勁 → E 攬雀尾掤捋擠按 → 同鍵再按，派生單鞭推掌",
  "←+K 如封似閉架勢等紅光攻擊 → 卸勢借力打力 → 同鍵再按感知單鞭反打",
  "柔勁≥15 點按 K 搬攔捶蓄勁快發 → 按住 K 十字手開合推勁收尾",
  "寶石插入：攬雀尾捋勁聚怪後插入範圍寶石秘技 → 按勁接回"],
 synergy:{pairPath:"rou",effect:"與柔控武學成流派：卸勢借力回柔勁，雲手控場延長"},
 unlock:{type:"explore",hint:"探索/偷師或兵器庫秘笈；選角「太極演示」與實驗室可直接試用",price:240},
 gemTags:["控制","卸勢","範圍","蓄力"],
 xinfa:{id:"taijiXinfa",name:"太極心訣",tiers:["Lv.5：雲手命中回柔勁 +2、如封似閉架勢 +0.3 秒",
   "Lv.10：借力打力傷害 +50%、攬雀尾按勁範圍擴大","Lv.15：十字手不耗柔勁、柔勁滿時雲手附化勁緩速"]}};
taijiArt.keyGrammar={slots:{light:"combo",heavy:"spend",charged:"charge",
  martial:"control",special:"stance",derive:"derive",percept:"percept",swap:"swap"},
  baseline:false,note:"特殊鍵＝如封似閉卸勢架勢（借力打力）、武學鍵＝攬雀尾四勁控場、重擊鍵＝搬攔捶蓄勁花費柔勁"};
taijiArt.deviations=["heavy","martial","special"];
(function(){
  const ft={light:"combo",heavy:"spend",charged:"charge",martial:"control",
    special:"stance",derive:"derive",percept:"percept",swap:"swap"};
  taijiArt.moves.light.forEach(m=>{m.functionType=ft.light;});
  ["heavy","charged","martial","special","swap"].forEach(k=>{
    taijiArt.moves[k].functionType=ft[k];});
  taijiArt.moves.derivative.forEach(m=>{m.functionType=ft.derive;});
  taijiArt.moves.perception.functionType=ft.percept;
})();
if(!MA_BY_ID[TJ_ID]){
  MA_ARTS.push(taijiArt);MA_BY_ID[TJ_ID]=taijiArt;
  if(typeof MA_PHASE1!=="undefined")MA_PHASE1.add(TJ_ID);
  if(!XINFA.some(x=>x.id===taijiArt.xinfa.id))
    XINFA.push({id:taijiArt.xinfa.id,name:taijiArt.xinfa.name,path:"rou",fx:{},
      desc:"「太極拳式」專屬心法："+taijiArt.xinfa.tiers.join("；")+
        "（裝備心法欄 +5 重，鑲嵌寶石等級疊加）"});
}
function tjIsCur(){const a=G?maCurArt():null;return !!(a&&a.id===TJ_ID);}
function tjEnsure(){
  if(!G)return null;
  if(!G.taiji)G.taiji={res:50,stanceT:0,stanceHit:false,borrows:0,casts:{}};
  return G.taiji;
}
function tjGain(n){const st=tjEnsure();if(st)st.res=clamp(st.res+n,0,100);}
function tjPose(anim,dur,from,to){
  if(!G||!window.KG)return;
  KG.poseAnim=anim;KG.poseStart=G.time;KG.poseUntil=G.time+(dur||.8);
  KG.poseFrom=from||0;KG.poseTo=to==null?1:to;
}
function tjRing(x,y,r,max){TJ.fx.push({kind:"inkring",x,y,r,t:0,max:max||.7});}
function tjYinyang(x,y,r,max){TJ.fx.push({kind:"yinyang",x,y,r,t:0,max:max||1.1,
  spin:Math.random()<.5?-1:1});}
function tjCast(name){const st=tjEnsure();if(st)st.casts[name]=(st.casts[name]||0)+1;}
function tjSwing(o,ctx){
  return maSwing(Object.assign({angle:aimAngle(),weaponDef:curWeapon().def,
    baseDmg:effBaseDmg(),flow:5},o),ctx||{});
}
/* ---------- 輕擊：雲手連環 ---------- */
function tjLight(){
  const p=G.player,art=maCurArt(),st=tjEnsure();
  if(p.dead||p.stagger>0||p.blocking||G.charge||G.heavyCharge)return 0;
  if(p.atkCd>0)return 0;
  const air=p.z>12;
  if(!air&&G.dashWindow>0){G.dashWindow=0;return tjCommand("dash");}
  const len=art.moves.light.length;
  p.comboStep=p.comboT>0?(p.comboStep+1)%len:0;
  p.comboT=1.5; /* 連環窗寬：蓄勢不斷勁 */
  const step=p.comboStep,move=art.moves.light[step],final=step===len-1;
  p.atkCd=swingCd()*1.12*(air?.85:1); /* 蓄勢沉身、發勁爆發的節奏 */
  if(air){p.vz=Math.max(p.vz,-60);p.airCombo++;}
  let dmgMult=[.95,1,1.05,1.3][step]*(air?1.08:1);
  if(G.swapBuff){dmgMult*=1+(G.swapBuffAmt||.5);G.swapBuff=false;}
  /* 四段剪影：直推掌→擺掌橫掃→白鶴蹬腳→雙掌前按，每段前踏位移 */
  tjPose(["tj_palm1","tj_palm2","tj_kick","tj_push"][step],[.5,.52,.58,.56][step]);
  if(!air)dashBelt(aimSign()*(step===2?42:30),0,.14);
  tjRing(p.x+aimSign()*46,p.y,54+step*10,.65);
  const hits=tjSwing({range:move.range,arc:move.arc,dmgMult,
    knock:final?340:150,postureMult:1.25,
    tags:air?["近戰","浮空","控制"]:move.tags,
    fxKind:air?"air":"light",fxStep:step%3,fxPower:final?.5:.22},
    {light:true,step});
  if(hits>0){
    tjGain(hits*(5+(maXinfaLv(art)>=5?2:0)));
    if(maXinfaLv(art)>=15&&st.res>=100)
      G.enemies.forEach(e=>{if(e.hp>0&&Math.abs(e.x-p.x)<150&&
        Math.abs(e.y-p.y)<80)e.slow=Math.max(e.slow||0,1.2);});
  }
  if(final)G.deriveWindow=Math.max(G.deriveWindow,1.4);
  tjCast(move.name);
  floater(p.x,p.y-44,(air?"空中·":"")+move.name,"#bfe3d8",final?16:13);
  updateHud();
  return hits;
}
/* ---------- 重擊搬攔捶蓄勁 / 蓄力十字手 ---------- */
function tjHeavy(){
  const p=G.player,art=maCurArt(),st=tjEnsure(),sg=aimSign();
  const t=G.heavyCharge?G.heavyCharge.t:0;G.heavyCharge=null;
  const charge=clamp(t/.9,0,1),charged=t>=.35;
  G.deriveWindow=Math.max(G.deriveWindow,1.3);
  p.atkCd=Math.max(p.atkCd,.4);
  if(!charged){
    const fwdHeld=aimSign()>0?(input.keys.KeyD||input.keys.ArrowRight):
      (input.keys.KeyA||input.keys.ArrowLeft);
    const spend=(fwdHeld&&st.res>=15)?15:0; /* 柔勁手動花費：按住前方向蓄勁 */
    if(spend)st.res-=spend;
    tjPose("tj_banlan",.62);
    calliFx("搬攔捶","#7fd8b8",32);
    const hits=tjSwing({range:114,arc:94,dmgMult:spend?2.5:1.85,knock:470,
      postureMult:2.4,flow:8,tags:["近戰","蓄力"],fxKind:"heavy",fxPower:.65},
      {heavy:true});
    if(hits>0)tjGain(4);
    tjRing(p.x+sg*62,p.y,66,.6);
    floater(p.x,p.y-54,"搬攔捶！"+(spend?"蓄勁耗柔勁 15":
      st.res>=15?"平捶（按住前方向蓄勁耗柔勁）":"柔勁不足·平捶"),
      spend?"#7fd8b8":"#e8cf96",16);
    tjCast("搬攔捶");updateHud();return;
  }
  const free=maXinfaLv(art)>=15;
  const tierSpend=charge>=.85?40:charge>=.5?25:15; /* 十字手三檔花費 */
  const spend=free?0:Math.min(tierSpend,Math.floor(st.res));
  st.res-=spend;
  tjPose("tj_shizi",.58,.58,1); /* 鬆開才分手開掌 */
  calliFx("十字手","#7fd8b8",36);
  const r=175+charge*45+spend*1.1;
  const hits=maAoe(p.x+sg*82,p.y,r,1.9+charge*.9+spend*.02,
    {knock:540,posture:64,stun:.5},{charged:true});
  groundRing(p.x,p.y,r*.9,"#7fd8b8",.7,4.6);
  tjYinyang(p.x,p.y,58+charge*26,1.15);
  tjRing(p.x+sg*82,p.y,r*.62,.8);
  G.shake=Math.max(G.shake,7);G.hitstop=Math.max(G.hitstop,.06);
  floater(p.x,p.y-60,"十字手！開合推勁"+(spend?" · 耗柔勁 "+spend:
    free?" · 心訣免耗":""),"#7fd8b8",17);
  tjCast("十字手");updateHud();
  return hits;
}
/* ---------- 武學技：攬雀尾四勁 ---------- */
function tjMartial(){
  const p=G.player,art=maCurArt(),sg=aimSign();
  const st0=tjEnsure();
  if(st0._lanque&&st0._lanque.idx>=1&&st0._lanque.idx<4){
    const L=st0._lanque;
    L.seg[L.idx]();L.idx++;L.until=G.time+1.1;
    if(L.idx>=4)st0._lanque=null;
    else floater(p.x,p.y-92,"再按 E "+["","捋","擠","按"][L.idx],"#bfe3d8",13);
    updateHud();return true;
  }
  if(G.martialCd>0||p.stagger>0)return false;
  G.martialCd=art.moves.martial.cd*skillCdMult();
  G.deriveWindow=Math.max(G.deriveWindow,1.35);flowGain(8);
  tjPose("tj_lanquewei",1.5);
  calliFx("攬雀尾","#7fd8b8",38);
  tjYinyang(p.x,p.y,64,1.45);
  const lv=maXinfaLv(art);
  const seg=[
    function(){ /* 掤 */
      const hits=tjSwing({range:120,arc:122,dmgMult:1.0,knock:190,
        postureMult:2.2,flow:6,tags:["近戰","控制"],fxKind:"martial",fxPower:.5},
        {martial:true});
      if(hits>0)tjGain(4*hits);
      floater(p.x,p.y-66,"掤","#bfe3d8",26);tjRing(p.x+sg*58,p.y,72,.6);},
    function(){ /* 捋：引進落空，拉扯聚怪＋緩速 */
      let pulled=0;
      G.enemies.forEach(e=>{if(e.hp<=0||e.boss)return;
        const dx=(e.x-p.x)*sg;
        if(dx>-30&&dx<260&&Math.abs(e.y-p.y)<95){
          e.vx+=signOf(p.x+sg*70-e.x)*(e.elite?260:560);
          e.vy+=(p.y-e.y)*3.6;e.slow=Math.max(e.slow||0,1.4*controlMult());
          pulled++;}});
      const hits=tjSwing({range:112,arc:130,dmgMult:.8,knock:60,
        postureMult:1.4,flow:6,tags:["近戰","控制"],fxKind:"martial",
        fxStep:1,fxPower:.4},{martial:true});
      if(hits>0||pulled>0)tjGain(4);
      floater(p.x,p.y-66,"捋·引進落空","#bfe3d8",20);
      tjRing(p.x+sg*40,p.y,88,.65);},
    function(){ /* 擠 */
      dashBelt(sg*34,0,.14);
      const hits=tjSwing({range:106,arc:104,dmgMult:1.25,knock:270,
        postureMult:2.4,flow:6,tags:["近戰","控制"],fxKind:"martial",
        fxStep:2,fxPower:.55},{martial:true});
      if(hits>0)tjGain(4*hits);
      floater(p.x,p.y-66,"擠","#bfe3d8",26);tjRing(p.x+sg*54,p.y,68,.6);},
    function(){ /* 按：雙掌推出，開派生單鞭 */
      const hits=tjSwing({range:lv>=10?142:128,arc:134,dmgMult:1.7,knock:570,
        postureMult:2.8,flow:8,tags:["近戰","控制","範圍"],fxKind:"heavy",
        fxPower:.75},{martial:true,knockdown:true});
      if(hits>0)tjGain(4*hits);
      groundRing(p.x+sg*76,p.y,128,"#7fd8b8",.6,4.2);
      tjRing(p.x+sg*76,p.y,96,.75);
      G.shake=Math.max(G.shake,6);
      floater(p.x,p.y-66,"按！同鍵再按，派生單鞭","#7fd8b8",20);
      maOpenDerive(TJ_ID,TJ_ID,1.9);}
  ];
  /* 逐段輸入：掤自動起手，之後每再按 E 推進一勁（捋/擠/按）；
     1.1 秒未按自動推進保底，不卡招 */
  const st=tjEnsure();
  st._lanque={seg:seg,idx:0,until:G.time+1.6};
  G.pending.push({t:.32,fn:function(){if(!G.dead&&st._lanque){
    st._lanque.seg[0]();st._lanque.idx=1;st._lanque.until=G.time+1.1;
    floater(p.x,p.y-92,"再按 E 捋","#bfe3d8",13);}}});
  const autoStep=function(){
    if(G.dead||!st._lanque)return;
    if(G.time<st._lanque.until){G.pending.push({t:.25,fn:autoStep});return;}
    const L=st._lanque;
    if(L.idx<4){L.seg[L.idx]();L.idx++;L.until=G.time+1.1;
      if(L.idx<4)G.pending.push({t:.25,fn:autoStep});
      else st._lanque=null;}
    else st._lanque=null;};
  G.pending.push({t:.6,fn:autoStep});
  tjCast("攬雀尾");updateHud();
  return true;
}
/* ---------- 特殊：如封似閉卸勢架勢 ---------- */
function tjSpecial(){
  const p=G.player,art=maCurArt(),st=tjEnsure();
  const dur=1.1+(maXinfaLv(art)>=5?.3:0);
  st.stanceT=dur;st.stanceHit=false;
  p.deflectT=Math.max(p.deflectT,dur*.92);
  p.atkCd=Math.max(p.atkCd,.42);
  tjPose("tj_rufeng",dur+.15,0,.58); /* 收腳封閉段 */
  calliFx("如封似閉","#7fd8b8",34);
  tjYinyang(p.x,p.y,56,dur+.2);
  domeFx("#7fd8b8");
  floater(p.x,p.y-62,"如封似閉·架勢——來攻即借力","#7fd8b8",16);
  tjCast("如封似閉");updateHud();
  return true;
}
function tjStanceExpire(){
  const p=G.player,st=tjEnsure(),sg=aimSign();
  if(st.stanceHit)return;
  tjPose("tj_rufeng",.5,.58,1); /* 分掌前按段 */
  const hits=maAoe(p.x+sg*66,p.y,132,1.05,{knock:380,posture:40},
    {special:true});
  tjRing(p.x+sg*66,p.y,84,.65);
  floater(p.x,p.y-58,"如封似閉·收勢推掌"+(hits>0?"":"（無人來攻）"),
    "#bfe3d8",15);
  G.deriveWindow=Math.max(G.deriveWindow,1.2);
  updateHud();
}
/* ---------- 派生：單鞭（感知窗＝借力強化） ---------- */
function tjDerive(percept){
  const p=G.player,sg=aimSign(),st=tjEnsure();
  const borrow=st.borrowPow||0;st.borrowPow=0; /* 釋放存勁 */
  tjPose("tj_danbian",.7);
  calliFx("單鞭","#7fd8b8",34);
  dashBelt(sg*52,0,.16);
  const hits=tjSwing({range:130,arc:98,
    dmgMult:(percept?2.65:1.9)+borrow,knock:490+borrow*160,
    postureMult:2.6,flow:8,critForce:!!percept,
    tags:percept?["近戰","卸勢"]:["近戰","控制"],
    fxKind:"derive",fxPower:.75,fxEmpowered:!!percept},
    {derive:true,perception:!!percept,knockdown:true});
  if(hits>0)tjGain(8*hits);
  tjRing(p.x+sg*70,p.y,80,.7);
  floater(p.x,p.y-60,(percept?"感知·借力單鞭！":"單鞭！")+
    (borrow>0?"釋放存勁":"勾手推掌"),
    percept?"#ffd76a":"#7fd8b8",17);
  G.deriveWindow=Math.max(G.deriveWindow,.9);
  tjCast("單鞭");updateHud();
  return true;
}
/* ---------- 搓招：摟膝拗步/白鶴亮翅等 ---------- */
function tjCommand(cmd){
  const p=G.player,sg=aimSign();
  if(cmd==="back")return tjSpecial();
  flowGain(6);G.deriveWindow=Math.max(G.deriveWindow,1.15);
  if(cmd==="dash"||cmd==="airDash"){
    tjPose("tj_louxi",.75);calliFx("摟膝拗步","#7fd8b8",30);
    dashBelt(sg*118,0,.2);
    const hits=tjSwing({range:118,arc:102,dmgMult:1.5,knock:390,
      postureMult:1.9,flow:7,tags:["近戰","位移","控制"],fxKind:"dash",
      fxPower:.55},{command:true});
    if(hits>0)tjGain(5);
    floater(p.x,p.y-56,"摟膝拗步！","#bfe3d8",16);
  }else if(cmd==="launch"||cmd==="anti"||cmd==="airLaunch"){
    tjPose("tj_baihe",.78);calliFx("白鶴亮翅","#7fd8b8",30);
    if(p.z<=12&&cmd!=="anti"){p.vz=Math.max(p.vz,260);p.jumps=Math.max(p.jumps,1);}
    const hits=tjSwing({range:112,arc:114,dmgMult:1.45,knock:200,launch:520,
      postureMult:1.7,flow:7,tags:["近戰","浮空","控制"],fxKind:"launch",
      fxPower:.6},{command:true});
    if(hits>0)tjGain(5);
    floater(p.x,p.y-56,"白鶴亮翅！挑空","#bfe3d8",16);
  }else if(cmd==="low"){
    tjPose("tj_louxi",.72);
    const hits=tjSwing({range:122,arc:142,dmgMult:1.25,knock:300,
      postureMult:1.5,flow:6,tags:["近戰","控制"],fxKind:"light",fxStep:1,
      fxPower:.45},{command:true,knockdown:true});
    if(hits>0)tjGain(5);
    floater(p.x,p.y-56,"摟膝掃步！","#bfe3d8",16);
  }else if(cmd==="groundSlam"||cmd==="slam"){
    tjPose("tj_shizi",.72);calliFx("十字手","#7fd8b8",30);
    if(cmd==="slam"&&p.z>12){p.vz=-780;p.fallAtk=true;}
    maAoe(p.x,p.y,168,1.6,{knock:430,posture:58,stun:.5},{command:true});
    groundRing(p.x,p.y,180,"#7fd8b8",.65,4.8);tjYinyang(p.x,p.y,54,.9);
    G.shake=Math.max(G.shake,8);
    floater(p.x,p.y-56,"十字手震地！","#bfe3d8",16);
  }else return false;
  tjCast(cmd);updateHud();
  return true;
}
/* ---------- 分派包裹 ---------- */
const tjPrevLight=_comboOrig.light;
_comboOrig.light=function(){return tjIsCur()?tjLight():tjPrevLight();};
const tjPrevHeavy=_comboOrig.heavyRelease;
_comboOrig.heavyRelease=function(){
  if(tjIsCur()&&G.heavyCharge)return tjHeavy();
  return tjPrevHeavy();};
const tjPrevMartial=_comboOrig.martial;
_comboOrig.martial=function(){return tjIsCur()?tjMartial():tjPrevMartial();};
const tjPrevDerive=_comboOrig.derive;
_comboOrig.derive=function(){
  if(!G||!tjIsCur())return tjPrevDerive();
  const p=G.player;
  const exhausted=G.enemies.find(e=>e.hp>0&&e.exhausted>0&&dist(p,e)<170);
  if(exhausted)return tjPrevDerive(); /* 處決照舊 */
  if(G.perceptWindow>0){G.perceptWindow=0;return tjDerive(true);}
  if((G.maDerive&&G.maDerive.artId===TJ_ID)||G.deriveWindow>0)
    return tjDerive(false);
  return tjPrevDerive();};
const tjPrevSwap=_comboOrig.swap;
_comboOrig.swap=function(){
  tjPrevSwap();
  if(!G||!tjIsCur()||G.dead)return;
  const p=G.player,sg=aimSign();
  tjPose("tj_yunshou",.68);
  const hits=tjSwing({range:120,arc:132,dmgMult:1.2,knock:310,
    postureMult:1.7,flow:7,tags:["近戰","控制"],fxKind:"swap",fxPower:.5},
    {swap:true});
  if(hits>0)tjGain(6);
  tjRing(p.x+sg*52,p.y,76,.65);
  floater(p.x,p.y-56,"易武·切入雲手","#bfe3d8",15);
  updateHud();};
const tjPrevCommand=comboExecCommand;
comboExecCommand=function(cmd){
  if(tjIsCur())return tjCommand(cmd);
  return tjPrevCommand(cmd);};
/* ---------- 受擊：如封似閉卸勢借力打力 ---------- */
const tjPrevDamage=damagePlayer;
damagePlayer=function(amount,opts){
  opts=opts||{};
  const st=G?tJEnsureSafe():null;
  const stance=!!(st&&st.stanceT>0&&tjIsCur());
  const r=tjPrevDamage(amount,opts);
  if(stance&&G&&!G.dead){
    if(r==="deflect"){
      st.stanceHit=true;st.stanceT=0;st.borrows++;
      const atk=opts.attacker,p=G.player;
      tjGain(18);
      tjPose("tj_danbian",.7);
      tjYinyang(p.x,p.y,62,.9);
      calliFx("借力打力","#ffd76a",34);
      if(atk&&atk.hp>0){
        const lv=maXinfaLv(maCurArt());
        const dmg=skillDmg((1.5+Math.min(1.2,amount*.03))*(lv>=10?1.5:1));
        hitEnemy(atk,dmg,{knock:520,posture:70,
          knockAngle:Math.atan2(atk.y-p.y,atk.x-p.x)});
        postureHit(atk,60);
      }
      st.borrowPow=Math.min(1.2,amount*.03); /* 存勁：單鞭消耗增傷 */
      G.perceptWindow=Math.max(G.perceptWindow,1.6);
      maOpenDerive(TJ_ID,TJ_ID,1.9);
      floater(p.x,p.y-74,"借力打力！存勁 · 同鍵單鞭釋放","#ffd76a",18);
      tjCast("借力打力");updateHud();
    }else if(r==="hit"){st.stanceT=0;st.stanceHit=true;}
  }
  return r;
};
function tJEnsureSafe(){return G&&G.taiji?G.taiji:null;}
/* ---------- 資源顯示 ---------- */
const tjPrevResInfo=maResInfo;
maResInfo=function(art){
  art=art||(G?maCurArt():null);
  if(art&&art.id===TJ_ID&&G){
    const st=tjEnsure(),v=Math.floor(st.res);
    return{name:"柔勁",val:v,max:100,frac:v/100,
      text:"柔勁 "+v+" / 100"+(st.stanceT>0?" · 如封似閉架勢 "+
        st.stanceT.toFixed(1)+"s":v>=40?" · 十字手蓄滿":"（雲手/卸勢累積）")};
  }
  return tjPrevResInfo(art);};
/* ---------- 更新：架勢計時/蓄勁姿勢/演示推進 ---------- */
const tjPrevUpdate=update;
update=function(dt){
  tjPrevUpdate(dt);
  if(!G||G.dead||G.paused)return;
  const st=tjEnsure();
  if(tjIsCur()){
    st.res=clamp(st.res+dt*1.1,0,100); /* 氣沉丹田緩回 */
    if(st.stanceT>0){
      st.stanceT-=dt;
      if(st.stanceT<=0){st.stanceT=0;tjStanceExpire();}
    }
    if(G.heavyCharge){
      const want=G.heavyCharge.t<.35?"banlan":"shizi";
      if(TJ.chargePose!==want){TJ.chargePose=want;
        if(want==="banlan")tjPose("tj_banlan",.5,0,.42);
        else tjPose("tj_shizi",.65,.16,.58);} /* 蓄力停在搭腕，不提前開掌 */
    }else TJ.chargePose=null;
  }
  for(let i=TJ.fx.length-1;i>=0;i--){
    TJ.fx[i].t+=dt;
    if(TJ.fx[i].t>=TJ.fx[i].max)TJ.fx.splice(i,1);
  }
  tjDemoTick(dt);
};
/* ---------- 繪製：陰陽魚＋水墨圓環 ---------- */
function tjDrawYinyang(sx,sy,r,rot,alpha){
  ctx.save();ctx.translate(sx,sy);ctx.scale(1,.42);ctx.rotate(rot);
  ctx.globalAlpha=alpha;
  ctx.fillStyle="#20241f";
  ctx.beginPath();ctx.arc(0,0,r,Math.PI/2,Math.PI*1.5);ctx.fill();
  ctx.fillStyle="#f5ead0";
  ctx.beginPath();ctx.arc(0,0,r,-Math.PI/2,Math.PI/2);ctx.fill();
  ctx.beginPath();ctx.arc(0,-r/2,r/2,0,6.29);ctx.fill();
  ctx.fillStyle="#20241f";
  ctx.beginPath();ctx.arc(0,r/2,r/2,0,6.29);ctx.fill();
  ctx.beginPath();ctx.arc(0,-r/2,r*.14,0,6.29);ctx.fill();
  ctx.fillStyle="#f5ead0";
  ctx.beginPath();ctx.arc(0,r/2,r*.14,0,6.29);ctx.fill();
  ctx.strokeStyle="rgba(32,36,31,.85)";ctx.lineWidth=2.4;
  ctx.beginPath();ctx.arc(0,0,r,0,6.29);ctx.stroke();
  ctx.restore();
}
const tjPrevRender=render;
render=function(){
  tjPrevRender();
  if(!G||!document.body.classList.contains("playing"))return;
  const vw=innerWidth,vh=innerHeight,p=G.player;
  TJ.fx.forEach(function(f){
    const u=clamp(f.t/f.max,0,1);
    const sx=projX(f.x,vw),gy=projY(f.y,vh),sc=projScale(f.y);
    if(f.kind==="yinyang"){
      tjDrawYinyang(sx,gy+6*sc,f.r*sc*(0.7+u*.45),
        f.spin*(f.t*2.4),Math.sin(Math.PI*Math.min(1,u*1.15))*.85);
    }else{ /* 水墨圓環：筆觸漸細的墨弧 */
      const r=f.r*sc*(0.45+u*.75);
      ctx.save();ctx.translate(sx,gy-(46)*sc);ctx.scale(1,.62);
      for(let k=0;k<3;k++){
        ctx.strokeStyle="rgba(32,36,31,"+(0.55*(1-u)*(1-k*.28))+")";
        ctx.lineWidth=(7-k*2)*sc*(1-u*.5);
        ctx.lineCap="round";
        ctx.beginPath();
        ctx.arc(0,0,r-k*7*sc,-2.4+u*2.2+k*.5,1.5+u*2.2+k*.5);
        ctx.stroke();
      }
      ctx.strokeStyle="rgba(127,216,184,"+(0.7*(1-u))+")";
      ctx.lineWidth=2.2*sc;
      ctx.beginPath();ctx.arc(0,0,r+5*sc,-2.2+u*2.2,1.7+u*2.2);ctx.stroke();
      ctx.restore();
    }
  });
  const st=tJEnsureSafe();
  if(st&&st.stanceT>0&&tjIsCur()){
    const sx=projX(p.x,vw),gy=projY(p.y,vh),sc=projScale(p.y);
    tjDrawYinyang(sx,gy+6*sc,54*sc,G.time*2.2,.8);
  }
};
/* ---------- 試用裝備 ---------- */
function tjEquipTrial(){
  if(!G)return false;
  maEnsure();
  let inst=G.inventory.find(i=>i.wid==="shoujia");
  if(!inst){inst=makeWeapon("shoujia",2);G.inventory.push(inst);}
  G.equippedUid=inst.uid;G.activeSlot=0;
  if(G.subUid===inst.uid&&G.inventory.length>1){
    const alt=G.inventory.find(i=>i.uid!==inst.uid);
    if(alt)G.subUid=alt.uid;
  }
  G.maSel[0].shoujia=TJ_ID;
  G.maTrial[0]=maIsUnlocked(TJ_ID)?null:TJ_ID;
  tjEnsure();
  buildSkillBar();if(typeof buildGemBar==="function")buildGemBar();
  refreshGemState();updateHud();
  return true;
}
/* ---------- 演示 demo ---------- */
const TJ_DEMO=[
 {name:"起勢",pose:"tj_qishi",dur:1.9,photo:"1–2",
  sub:"並步垂手，兩臂大開平舉過肩，再沉身屈膝、雙掌猛然下按。沉肩墜肘，蓄勢待發。",
  breath:[[0,"蓄 · 兩臂大開平舉"],[.55,"發 · 沉身下按，氣沉丹田"]]},
 {name:"攬雀尾",pose:"tj_lanquewei",dur:2.2,photo:"15–21",
  sub:"抱球大步上前、掤成大弓步、捋勁後坐引空、擠靠貼身、雙掌爆發前按。掤捋擠按，腰胯帶手。",
  breath:[[0,"蓄 · 抱球上步"],[.3,"發 · 掤擠前送"],[.55,"蓄 · 捋引分手"],[.82,"發 · 雙掌前按"]]},
 {name:"單鞭",pose:"tj_danbian",dur:1.8,photo:"28",
  sub:"擰腰成勾手甩至頭側，推掌直貫肩高、指尖領勁，大弓步軀幹猛然轉正。",
  breath:[[0,"蓄 · 擰腰成勾"],[.5,"發 · 推掌直貫"]]},
 {name:"白鶴亮翅",pose:"tj_baihe",dur:1.8,photo:"7",
  sub:"重心後坐成虛步，前趾高抬輕點；上手指天過頭、下手重按胯側，白鶴亮翅上下大開。",
  breath:[[0,"蓄 · 提手亮翅"],[.6,"發 · 下按沉肩"]]},
 {name:"摟膝拗步",pose:"tj_louxi",dur:1.9,photo:"8–10",
  sub:"跟步抱球，大步上前成弓步：推掌過耳、另一手摟膝掃過，步到掌到。",
  breath:[[0,"蓄 · 跟步抱球"],[.5,"發 · 拗步推掌"]]},
 {name:"手揮琵琶",pose:"tj_pipa",dur:1.8,photo:"11",
  sub:"虛步前跟、重心壓後；上手高舉過鼻、下手沉按胸前，雙掌大開如抱琵琶。",
  breath:[[0,"蓄 · 合手抱琵琶"],[.6,"發 · 沉肩墜肘"]]},
 {name:"倒卷肱",pose:"tj_daonian",dur:2.0,photo:"12–14",
  sub:"大步退成虛步，推掌與卷肱過耳交替爆發，擰腰帶手，勢退勁不退。",
  breath:[[0,"蓄 · 卷肱過耳"],[.35,"發 · 退步推掌"],[.6,"蓄 · 換手卷肱"],[.85,"發 · 推掌"]]},
 {name:"雲手",pose:"tj_yunshou",dur:2.2,photo:"29–32",
  sub:"側行大開步與並步交替，雙掌如雲大開大合、圓弧橫掃，擰腰帶手，眼神隨上手。",
  breath:[[0,"蓄 · 開步雲手"],[.4,"發 · 並步轉腰"],[.6,"蓄 · 換側開步"],[.85,"發 · 收步"]]},
 {name:"搬攔捶",pose:"tj_banlan",dur:1.8,photo:"58–60",
  sub:"拳抱腰、掌攔前，沉身蓄勢，大步上前弓步搬攔，捶出如炮。",
  breath:[[0,"蓄 · 搬攔沉身"],[.6,"發 · 上步出捶"]]},
 {name:"如封似閉",pose:"tj_rufeng",dur:1.9,photo:"61–62",
  sub:"收腳跟步，雙掌封閉胸前蓄滿，再大弓步雙掌爆發前按。",
  breath:[[0,"蓄 · 收腳封閉"],[.65,"發 · 分掌前按"]]},
 {name:"十字手",pose:"tj_shizi",dur:1.9,photo:"63–64",
  sub:"大開步搭腕合抱蓄勢，再猛然分手開掌，開合之間勁力爆發。",
  breath:[[0,"蓄 · 搭腕合抱"],[.65,"發 · 分手開掌"]]},
 {name:"收勢",pose:"tj_shoushi",dur:1.8,photo:"65–66",
  sub:"翻掌下按，兩臂垂落，並步還原。演示完畢，接著自由操作：輕擊推掌擺掌蹬腳雙掌按、E 攬雀尾、←+K 如封似閉、按住 K 十字手。",
  breath:[[0,"發 · 翻掌下按"],[.6,"收 · 垂手還原，氣沉丹田"]]}
];
function tjDemoStyle(){
  if(document.querySelector("#tjStyle"))return;
  const s=document.createElement("style");s.id="tjStyle";
  s.textContent=
   "#tjDemo{position:fixed;left:50%;transform:translateX(-50%);"+
   "bottom:calc(80px + max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)));"+
   "width:min(640px,92vw);z-index:60;pointer-events:none;"+
   "background:rgba(22,27,23,.9);border:1px solid rgba(127,216,184,.65);"+
   "border-radius:10px;padding:10px 16px 12px;color:#f5ead0;"+
   "box-shadow:0 10px 34px rgba(0,0,0,.55);text-align:center}"+
   "#tjDemo .tj-name{font-family:'Ma Shan Zheng','Noto Serif TC',serif;"+
   "font-size:36px;line-height:1.15;color:#bfe3d8;letter-spacing:.18em;"+
   "text-indent:.18em;text-shadow:0 2px 0 rgba(20,60,50,.8)}"+
   "#tjDemo .tj-sub{font-size:15px;line-height:1.75;margin-top:2px}"+
   "#tjDemo .tj-breath{display:inline-block;margin-top:6px;padding:2px 16px;"+
   "border:1px solid rgba(127,216,184,.7);border-radius:999px;"+
   "color:#bfe3d8;font-size:14.5px;font-weight:700;letter-spacing:.12em}"+
   "#tjDemo .tj-row{display:flex;align-items:center;gap:10px;"+
   "justify-content:center;margin-top:8px}"+
   "#tjDemo .tj-prog{font-size:12.5px;color:#a8d8c8}"+
   "#tjDemo button{pointer-events:auto;min-height:40px;padding:6px 18px;"+
   "border-radius:20px;border:1px solid rgba(232,207,150,.8);"+
   "background:rgba(90,52,16,.92);color:#f5ead0;font-size:14.5px;"+
   "font-family:inherit;cursor:pointer}"+
   "body.tj-demo #toasts,body.tj-demo #labPanel{display:none!important}"+
   "@media (max-width:820px){#tjDemo{bottom:calc(70px + "+
   "max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)));"+
   "padding:8px 12px 10px}#tjDemo .tj-name{font-size:28px}"+
   "#tjDemo .tj-sub{font-size:13.5px;line-height:1.65}}";
  document.head.appendChild(s);
}
function tjDemoOverlay(){
  tjDemoStyle();
  let el=document.querySelector("#tjDemo");
  if(el)return el;
  el=document.createElement("div");el.id="tjDemo";
  el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  el.innerHTML='<div class="tj-name"></div><div class="tj-sub"></div>'+
    '<div><span class="tj-breath"></span></div>'+
    '<div class="tj-row"><span class="tj-prog"></span>'+
    '<button type="button" id="tjDemoStop">中斷演示 · 自由操作</button></div>';
  document.body.appendChild(el);
  el.querySelector("#tjDemoStop").addEventListener("click",function(){
    tjDemoStop(true);});
  return el;
}
function tjDemoPositions(){
  const p=G.player;
  p.x=innerWidth<640?620:700;p.y=618;p.z=0;p.vz=0;p.vx=0;p.vy=0;
  p.faceSign=1;p.face=0;p.stagger=0;p.blocking=false;p.atkCd=0;
  p.invuln=Math.max(p.invuln,1.2);
  G.cam.x=p.x;
  G.enemies.forEach(function(e){
    if(e._labDummy){e.x=p.x+235;e.y=565;e.z=0;e.vz=0;e.vx=0;e.vy=0;
      e.stun=0;e.root=0;e.slow=0;e.downT=0;e.posture=e.maxPosture;
      e.hp=e.maxHp;e.faceSign=-1;e.face=Math.PI;}
  });
}
function tjDemoLabCollapse(collapse){
  const body=document.querySelector("#labBody");
  const btn=document.querySelector("#labCollapseBtn");
  if(!body||!btn)return false;
  const open=body.style.display!=="none";
  if(collapse&&open){btn.click();return true;}
  if(!collapse&&!open){btn.click();return true;}
  return open;
}
function tjDemoStep(i){
  const d=TJ.demo;if(!d)return;
  if(i>=TJ_DEMO.length){tjDemoStop(false,true);return;}
  d.idx=i;d.t=0;d.breathIdx=-1;
  const step=TJ_DEMO[i];
  /* 不逐式重置站位：套路連綿不斷，僅防漂移出界 */
  const p=G.player;
  if(Math.abs(p.x-(innerWidth<640?620:700))>90||Math.abs(p.y-618)>70)
    tjDemoPositions();
  p.vx=0;p.vy=0;p.z=0;p.vz=0;p.faceSign=1;p.face=0;
  G.heavyCharge=null;G.charge=null;
  const el=tjDemoOverlay();
  el.style.display="block";
  el.querySelector(".tj-name").textContent=step.name;
  el.querySelector(".tj-sub").textContent=step.sub;
  el.querySelector(".tj-prog").textContent=
    "大開大合 · 第 "+(i+1)+" / "+TJ_DEMO.length+" 式";
  calliFx(step.name,"#bfe3d8",40);
  tjPose(step.pose,step.dur);
  if(step.pose==="tj_qishi"||step.pose==="tj_shoushi")
    tjYinyang(p.x,p.y,58,step.dur);
  d.played.push(step.name);
  tjDemoBreath();
}
function tjDemoBreath(){
  const d=TJ.demo;if(!d)return;
  const step=TJ_DEMO[d.idx];if(!step||!step.breath)return;
  const u=clamp(d.t/step.dur,0,1);
  let idx=0;
  step.breath.forEach(function(b,i){if(u>=b[0])idx=i;});
  if(idx===d.breathIdx)return;
  d.breathIdx=idx;d.breath=step.breath[idx][1];
  const el=document.querySelector("#tjDemo .tj-breath");
  if(el)el.textContent=d.breath;
}
function tjDemoTick(dt){
  const d=TJ.demo;if(!d||!G)return;
  if(window.WUXIA_LAB&&!WUXIA_LAB.on()){tjDemoStop(false);return;}
  d.t+=dt;
  tjDemoBreath();
  const step=TJ_DEMO[d.idx];
  if(step&&d.t>=step.dur)tjDemoStep(d.idx+1);
}
function tjDemoStart(){
  if(!G||!document.body.classList.contains("playing"))
    startGame(typeof selectedSect!=="undefined"?selectedSect:0);
  if(!G)return false;
  if(modalOpen)closeModal();
  if(window.WUXIA_LAB&&!WUXIA_LAB.on())WUXIA_LAB.enter();
  tjEquipTrial();
  if(window.WUXIA_LAB)WUXIA_LAB.reset();
  tjEnsure().res=60;
  const labBody=document.querySelector("#labBody");
  const labWasOpen=!!(labBody&&labBody.style.display!=="none");
  TJ.demo={idx:0,t:0,played:[],startedAt:G.time,labWasOpen:labWasOpen,
    breathIdx:-1,breath:""};
  window.WUXIA_TAIJI_DEMO_SCALE=innerWidth<640?1.28:1.38;
  tjDemoPositions();
  tjDemoLabCollapse(true); /* 收起實驗室面板，骨架姿勢完整可見 */
  const toasts=document.querySelector("#toasts");
  if(toasts)toasts.innerHTML=""; /* 清掉進場提示，手機不遮骨架 */
  document.body.classList.add("tj-demo");
  banner("太極拳式","大開大合演示 · 任意攻擊/移動鍵可中斷自由操作");
  tjDemoStep(0);
  return true;
}
function tjDemoStop(interrupted,finished){
  if(!TJ.demo)return false;
  const labWasOpen=TJ.demo.labWasOpen;
  TJ.demo=null;
  document.body.classList.remove("tj-demo");
  window.WUXIA_TAIJI_DEMO_SCALE=1;
  const el=document.querySelector("#tjDemo");
  if(el)el.style.display="none";
  if(labWasOpen)tjDemoLabCollapse(false);
  if(G&&!G.dead){
    G.heavyCharge=null;
    toast(finished?
      "<b>太極拳式演示完畢</b>——已試用裝備（本局）：輕擊推掌/擺掌/蹬腳/雙掌按、E 攬雀尾四勁、"+
      "←+K 如封似閉卸勢借力、同鍵再按，派生單鞭、按住 K 十字手，打木樁自由操作。":
      "<b>演示中斷</b>——太極拳式已試用裝備（本局），自由操作打木樁；"+
      "實驗室面板可重播演示。");
  }
  return true;
}
/* 中斷：攻擊/移動鍵或點畫面/動作鈕即停演示並自由操作（按鍵照常生效） */
addEventListener("keydown",function(e){
  if(!TJ.demo||e.repeat)return;
  if(["KeyJ","KeyK","KeyE","KeyF","KeyR","KeyO","Space","ShiftLeft",
      "ShiftRight","KeyA","KeyD","KeyW","KeyS","ArrowLeft","ArrowRight",
      "ArrowUp","ArrowDown","Escape"].includes(e.code))
    tjDemoStop(true);
},true);
document.addEventListener("pointerdown",function(e){
  if(!TJ.demo)return;
  if(e.target.closest&&e.target.closest("#tjDemo"))return;
  if(e.target.id==="cv"||(e.target.closest&&
     e.target.closest("#actionBar,#skillBar")))tjDemoStop(true);
},true);
/* ---------- 入口：選角按鈕＋實驗室面板 ---------- */
(function(){
  const startBar=document.querySelector(".start-bar");
  if(startBar&&!document.querySelector("#tjStartBtn")){
    const b=document.createElement("button");
    b.type="button";b.className="btn";b.id="tjStartBtn";
    b.textContent="太極演示";
    b.setAttribute("aria-label","進入實驗室自動演示太極拳式招式，可中斷自由操作");
    startBar.insertBefore(b,startBar.querySelector("#startBtn"));
    let guard=false;
    const go=function(ev){ev.preventDefault();
      if(guard)return;guard=true;
      setTimeout(function(){guard=false;},900);
      tjDemoStart();};
    b.addEventListener("pointerdown",go);
    b.addEventListener("click",go);
  }
})();
function tjLabInject(){
  const panel=document.querySelector("#labPanel");
  if(!panel||panel.querySelector("#labTjRow"))return;
  const body=panel.querySelector("#labBody");
  if(!body)return;
  const row=document.createElement("div");
  row.className="lab-row";row.id="labTjRow";
  row.innerHTML='<button class="lab-btn" id="labTjDemoBtn">太極拳演示</button>'+
    '<button class="lab-btn" id="labTjEquipBtn">太極拳式試用</button>';
  body.insertBefore(row,body.firstChild);
  row.querySelector("#labTjDemoBtn").onclick=function(){tjDemoStart();};
  row.querySelector("#labTjEquipBtn").onclick=function(){
    tjEquipTrial();
    toast("<b>太極拳式</b>已試用裝備（手甲系 · 柔控）——輕擊推掌擺掌蹬腳、E 攬雀尾、"+
      "←+K 如封似閉、同鍵單鞭、按住 K 十字手。");};
}
setInterval(tjLabInject,700);
document.addEventListener("pointerdown",function(){setTimeout(tjLabInject,60);});
/* ---------- 開局/說明/圖鑑 ---------- */
const tjPrevStartGame=startGame;
startGame=function(sectIdx){
  if(TJ.demo){TJ.demo=null;
    document.body.classList.remove("tj-demo");
    window.WUXIA_TAIJI_DEMO_SCALE=1;
    const el=document.querySelector("#tjDemo");
    if(el)el.style.display="none";}
  tjPrevStartGame(sectIdx);
  if(G){G.taiji=null;tjEnsure();}
};
function tjHelpHtml(){
  return "<b>太極拳式（手甲系 · 柔控）＋招式演示</b><br>"+
    "輕擊四段剪影（直推掌/擺掌橫掃/白鶴蹬腳/雙掌前按）累積柔勁；重擊搬攔捶蓄勁"+
    "花費柔勁快發；武學技 E 攬雀尾掤捋擠按四勁分段（捋勁拉扯聚怪、按勁開派生）；"+
    "特殊 ←+K 如封似閉架勢卸勢借力打力；派生 同鍵單鞭（感知窗借力強化）；"+
    "按住 K 蓄力十字手開合推勁。骨架走想像中的大開大合太極：沉肩墜肘、"+
    "白鶴亮翅姿勢可辨，步幅拉滿、圓弧誇張、蓄勢沉身發勁爆發，徒手不掛手甲。"+
    "選角「太極演示」或實驗室面板以武俠演出速度（每式約 1.8–2.2 秒）播放"+
    "12 式（書法招名＋蓄/發字幕），任意攻擊/移動鍵中斷自由操作；"+
    "未解鎖可試用（本局）。";
}
const tjPrevOpenHelp=openHelp;
openHelp=function(){
  tjPrevOpenHelp();
  const cols=document.querySelector(".help-cols");
  if(cols&&!cols.querySelector(".tj-help")){
    const div=document.createElement("div");
    div.className="tj-help";div.innerHTML=tjHelpHtml();
    cols.appendChild(div);
  }
};
const tjPrevOpenCodex=openCodex;
openCodex=function(h){
  tjPrevOpenCodex(h);
  const box=document.querySelector("#modalBox");
  if(box&&!box.querySelector(".tj-codex")){
    const div=document.createElement("div");
    div.className="tj-codex";div.innerHTML=tjHelpHtml();
    box.appendChild(div);
  }
};
/* ---------- 驗證掛鉤 ---------- */
window.WUXIA_TAIJI={
  art:function(){return{id:taijiArt.id,name:taijiArt.name,
    weaponType:taijiArt.weaponType,path:taijiArt.path,
    light:taijiArt.moves.light.map(m=>m.name),
    heavy:taijiArt.moves.heavy.name,charged:taijiArt.moves.charged.name,
    martial:taijiArt.moves.martial.name,special:taijiArt.moves.special.name,
    derivative:taijiArt.moves.derivative[0].name,
    unlocked:maIsUnlocked(TJ_ID),poses:TJ_POSES.slice(),
    poseDefs:TJ_POSES.map(id=>window.SKEL&&SKEL.animDef?SKEL.animDef(id):null)
      .map(a=>a?{id:a.id,dur:a.dur,keys:a.keys.length}:null)};},
  state:function(){const st=G?tJEnsureSafe():null;
    return G?{cur:maCurArt()?maCurArt().id:null,
      trial:G.maTrial?G.maTrial[0]:null,
      res:st?Math.round(st.res):null,stanceT:st?+st.stanceT.toFixed(2):0,
      borrows:st?st.borrows:0,casts:st?Object.assign({},st.casts):{},
      pose:window.KG?KG.poseAnim:null,
      demo:TJ.demo?{idx:TJ.demo.idx,t:+TJ.demo.t.toFixed(2),
        breath:TJ.demo.breath,played:TJ.demo.played.slice(),
        total:TJ_DEMO.length}:null,
      skelPose:window.SKEL&&SKEL.pose?SKEL.pose():null}:null;},
  equip:function(){return tjEquipTrial();},
  ult:function(){const st=tjEnsure();if(!st)return false;
    st.res=100;st.stanceT=Math.max(st.stanceT,1.4);st.stanceHit=false;
    if(G){G.player.deflectT=Math.max(G.player.deflectT,1.3);
      maOpenDerive(TJ_ID,TJ_ID,2.2);
      tjYinyang(G.player.x,G.player.y,86,1.6);}
    return true;},
  demo:{start:function(){return tjDemoStart();},
    stop:function(){return tjDemoStop(true);},
    state:function(){return TJ.demo?{idx:TJ.demo.idx,t:+TJ.demo.t.toFixed(2),
      name:TJ_DEMO[TJ.demo.idx]?TJ_DEMO[TJ.demo.idx].name:null,
      breath:TJ.demo.breath,
      played:TJ.demo.played.slice(),total:TJ_DEMO.length}:null;},
    steps:function(){return TJ_DEMO.map(s=>({name:s.name,pose:s.pose,
      dur:s.dur,photo:s.photo,breath:s.breath.map(b=>b[1])}));},
    sample:function(pose,u){return window.SKEL&&SKEL.sample?
      SKEL.sample(pose,u):null;}}
};
})();
