
/* ================= 全武學歸檔審計修正（MARTIAL_AUDIT.md） =================
   依 YANYUN_MARTIAL_ARCHIVE.md 逐套對照：定位錯誤直接修正（無雙勢/戰意方向/
   刀勢共用熱血/乘風獨立/三垢四段/索天重擊耗天志/摧鼓跨武學/鐵衣幻影/
   斬雪熱血刺/破陣二檔耗刀勢/嗟夫三檔解鎖派生/斷水存2/無名重擊三段），
   冷卻量級向歸檔靠攏（資料層已改），設計取捨標註於審計文件不改。 */
(function(){
"use strict";
function A(){if(!G)return null;if(!G.audit)G.audit={wushuangUntil:0,reixueUntil:0,
  jiehuUnlock:false,duanStore:2,duanRegen:0,duanLast:-99};return G.audit;}
function otherArt(){try{return typeof maOtherArt==="function"?maOtherArt():null;}catch(_){return null;}}
/* ---- 資料文案修正（與實作一致） ---- */
(function(){
  const D=function(id){return MA_BY_ID[id];};
  let a=D("wumingQiang");
  a.moves.special={name:"挺槍無雙",desc:"←+K：挺槍躍進橫掃高傷，命中進無雙勢 6 秒——輕擊/旋槍增傷，蓄力旋槍段數 +2 且加速",tags:["近戰","位移","範圍","狀態"]};
  a.resource={name:"耐力/無雙勢",max:100,gain:"輕擊命中 +4、卸勢 +25、定身命中 +30；特殊技命中進無雙勢",spend:"旋槍連舞 20、閃避 10",cycle:"定身回耐力 → 特殊技挺槍進無雙勢 → 無雙勢旋槍多段 → 切回劍蓄力劍氣"};
  a.desc="機動與控場：定身武學技回復耐力並加速，特殊技命中進無雙勢改造蓄力旋槍，旋槍多段；與無名劍式同屬鋒銳成流派。";
  a=D("jiehuDao");
  a.resource={name:"戰意",max:100,gain:"輕擊命中 +5、護盾吸收累積、武學技護盾 +40（與風雷槍式共用池）",spend:"特殊技吸附聚怪 40、三檔解鎖派生 20",cycle:"E 開護盾（25% 氣血 8 秒）回戰意 → 特殊技耗戰意吸附聚怪 → 蓄力三檔解鎖派生 → 再按同鍵震盾派生；風雷摧鼓可觸發護盾感知強化"};
  a.moves.martial.desc="護盾狀態（非攻擊）：開 25% 最大氣血護盾 8 秒並回戰意 40，護盾期間蓄力不中斷並增傷（護盾破裂即中斷），受擊反震開派生；有摧鼓時消耗摧鼓強化護盾（感知變形）";
  a.moves.special.desc="←+K：耗戰意 40 刺地吸附周圍敵人至身前減速並旋斬，再按同鍵震盾派生";
  a.moves.charged.desc="按住 K 蓄力三檔：震地蓄力劈，檔位升傷害範圍；三檔解鎖點按派生（再按同鍵震盾派生耗戰意 20 強化）；僅護盾存在時蓄力不中斷，護盾破裂即中斷";
  a.desc="護盾狀態式：武學鍵開護盾回戰意（非攻擊，與風雷槍式共用戰意），護盾期間蓄力不中斷增傷、受擊反震；特殊鍵耗戰意吸附聚怪。";
  a=D("fengleiQiang");
  a.resource.gain="命中 +3、嘲諷震懾 +25、特殊技命中 Boss 返還 15（與嗟夫刀式共用戰意池）";
  a.moves.martial.desc="震波嘲諷震懾附近敵人走向你的深度帶並獲戰意；同裝嗟夫刀式時得摧鼓（餵嗟夫護盾感知）；重勢流派聯動時減傷";
  a.moves.charged.desc="按住 K 蓄力：多段連刺，末段獲摧鼓（蓄力增傷，觸發嗟夫護盾感知變形）；蓄力中可被中斷，釋放後短暫無敵";
  a=D("zhanxueDao");
  a.resource={name:"刀勢/熱血",max:100,gain:"輕擊命中 +6、滑鏟命中 +8（與破陣刀式共用刀勢池）",spend:"瞬身刀光 30（心法 Lv.10 減半），得熱血 12 秒增傷",cycle:"四段快斬累積刀勢 → E 滑鏟派生器（熱血時改刺高傷）→ ←+K 瞬身刀光得熱血 → 易武破陣鐵衣幻影追擊"};
  a.moves.martial.desc="滑鏟派生器：滑鏟位移擊倒並開啟派生/取消窗；熱血期間結束再按改刺高傷（追加突刺）；可接 同鍵再按，派生、輕擊或寶石秘技任意接續";
  a.moves.special.desc="←+K：耗刀勢 30 瞬身至敵後刀光必暴傾向，得熱血 12 秒（增傷，滑鏟改刺）";
  a.perception={condition:"刀勢 ≥30 或熱血中",name:"瞬身/熱血提示",desc:"特殊技亮起可瞬身刀光；熱血中滑鏟派生改刺"};
  a=D("pozhenDao");
  a.resource={name:"刀勢",max:100,gain:"輕擊命中 +4（與斬雪刀式共用刀勢池）",spend:"蓄力二檔躍砸耗刀勢 40（熱血時耗 20 且蓄力加速）",cycle:"←+K 開鐵衣（狀態開關，幻影追擊）→ 衝鋒掃劈 → 蓄力二檔耗刀勢躍砸 → 易武斬雪瞬身得熱血回餵"};
  a.moves.charged.desc="按住 K 蓄力二檔：衝鋒斬貫穿整列；二檔（蓄滿）耗刀勢 40 追加躍砸範圍傷（熱血耗 20）；僅鐵衣開啟期間蓄力不中斷，未開鐵衣可被中斷";
  a.moves.special.desc="←+K：鐵衣狀態開關——開啟減傷 45% 且霸體不僵直，輕擊/斬雪刺命中幻影追擊，每秒耗內力 3；再按關閉，關閉後冷卻 6 秒";
  a.desc="鐵衣開關式：特殊鍵開關鐵衣姿態（減傷霸體＋幻影追擊，持續耗內力），武學鍵衝鋒破陣，蓄力二檔耗刀勢躍砸；與斬雪刀式共用刀勢與熱血。";
  a=D("zhibiShan");
  a.resource={name:"乘風",max:100,gain:"扇風刃命中 +6、重擊三段命中 +4、卸勢 +15（獨立資源，不與藥典/引魂露水共用）",spend:"風牆 10",cycle:"輕擊彈道累積乘風 → 風牆彈道增傷 → 輕蓄旋風/突進挑擊上滯骨 → 感知追擊（乘風五連）"};
  a.moves.martial.desc="耗乘風 10：風牆 8 秒擊退近敵、阻擋投射與非精英敵人，騰空後跳帶閃避判定；彈道增傷 +20%（可疊 2 層，餵春色射擊），風牆結束得乘風狀態，同鍵再按，派生空中追擊";
  a.moves.derivative[0].desc="空中追擊連段，命中回復乘風";
  if(a.xinfa)a.xinfa.tiers[2]="Lv.15：空中追擊命中回復乘風全滿";
  a=D("sangouDao");
  a.desc="業火形態式：雙刀四段連斬進斷罪，嗔焰形態輕擊強化五段，旋轉衝刺儲存次數，點按 K 嗔焰點燃業火形態。";
  a.resource.cycle="四段連斬累積業火 → 點按 K 嗔焰點燃（狀態，無攻擊）開形態五段連打 → 踢刀派生";
  a=D("suotianBiao");
  a.moves.heavy.desc="點按 K：重甩擊退；有天志時自動耗 1 格天志擴大範圍並增傷 30%";
  a.moves.charged.desc="按住 K 蓄力：快速甩繩多段末段橫掃，耗天志 1";
  a.resource.spend="重擊強化/快速甩繩各耗 1 天志";
  a=D("duanshuiDao");
  a.moves.martial.desc="躍起挑擊兩段，空中再按擊落敵人；存 2 次、連放間隔 3 秒；酩酊時感知輕/重派生";
  a.resource.gain="命中 +6、拔刀突進首敵 +40、後撤飲酒 +25";
  a=D("wumingJian");
  a.moves.heavy.desc="點按 K：重擊三段連斬擊退";
  a=D("caoyeShan");
  a.perception={condition:"流風狀態",name:"流風強化提示",desc:"流風中武學技二段風場強化（感知變形）"};
  a=D("youchenBiao");
  a.moves.heavy.desc="點按 K：重甩擊倒；按住 K 進蓄力姿態分檔（強化召喚/回血/回真氣）";
  a=D("yaodianShan");
  a.moves.charged.desc="按住 K 蓄力：耗露水回復自身並給護盾，蓄滿護盾更厚（單人化治療蓄力）";
})();
/* ---- 三垢輕擊：常態四段、嗔焰形態五段 ---- */
const sangouFifth=MA_BY_ID.sangouDao.moves.light[4];
/* ---- 傷害修正：無雙勢/熱血 ---- */
const prevMaSwing=maSwing;
maSwing=function(o,ctx){
  if(G&&o&&!(ctx&&ctx.phantom)){
    const art=maCurArt(),au=A();
    if(art&&au){
      if(art.id==="wumingQiang"&&G.time<au.wushuangUntil&&ctx&&(ctx.light||ctx.charged))
        o=Object.assign({},o,{dmgMult:(o.dmgMult||1)*1.15});
      if((art.id==="zhanxueDao"||art.id==="pozhenDao")&&G.time<au.reixueUntil)
        o=Object.assign({},o,{dmgMult:(o.dmgMult||1)*1.12});
    }
  }
  return prevMaSwing(o,ctx);
};
/* ---- 特殊技：無雙勢/熱血 ---- */
const prevCmd=comboExecCommand;
comboExecCommand=function(cmd){
  const art=G?maCurArt():null;
  const r=prevCmd(cmd);
  if(G&&cmd==="back"&&art&&r!==false){
    const au=A(),p=G.player;
    if(art.id==="wumingQiang"){
      const hit=G.enemies.some(e=>e.hp>0&&Math.abs(e.x-p.x)<240&&Math.abs(e.y-p.y)<100);
      if(hit){au.wushuangUntil=G.time+6;
        floater(p.x,p.y-76,"無雙勢！輕擊/旋槍增傷，蓄力段數 +2","#ecd28a",17);
        calliFx("無雙勢","#ecd28a",34);}
    }
    if(art.id==="zhanxueDao"){au.reixueUntil=G.time+12;
      floater(p.x,p.y-76,"熱血！增傷 12 秒，滑鏟改刺","#e0654a",16);}
  }
  return r;
};
/* ---- 重擊釋放：無名三段/無雙旋槍/嗟夫三檔/破陣二檔/索天耗天志 ---- */
const prevHeavyRel=_comboOrig.heavyRelease;
_comboOrig.heavyRelease=function(){
  const art=G?maCurArt():null;
  const t=G&&G.heavyCharge?G.heavyCharge.t:0;
  const r=prevHeavyRel();
  if(!G||!art||G.dead)return r;
  const au=A(),p=G.player,sg=aimSign(),def=curWeapon().def,bd=effBaseDmg();
  const pend=(tt,fn)=>G.pending.push({t:tt,fn:()=>{if(!G.dead)fn();}});
  if(art.id==="wumingJian"&&t<.32){
    [0.16,0.32].forEach((tt,i)=>pend(tt,()=>{
      maSwing({angle:aimAngle(),range:112,arc:100,dmgMult:i?1.35:1.0,knock:i?300:180,
        postureMult:1.7,flow:6,weaponDef:def,baseDmg:bd,tags:["近戰"],fxKind:"heavy",
        fxStep:i+1,fxPower:.4+i*.15},{heavy:true,phantom:true});
      if(i===1)floater(p.x,p.y-60,"重擊三段！","#bfe3d8",15);}));
  }
  if(art.id==="wumingQiang"&&t>=.35&&G.time<au.wushuangUntil){
    [0.1,0.27].forEach(tt=>pend(tt,()=>{
      maSwing({angle:aimAngle()+tt*9,range:def.range+30,arc:360,dmgMult:1.1,knock:220,
        postureMult:1.3,flow:5,weaponDef:def,baseDmg:bd,tags:["近戰","範圍","蓄力"],
        fxKind:"spin",fxPower:.55},{charged:true,phantom:true});}));
    floater(p.x,p.y-72,"無雙勢·旋槍段數 +2！","#ecd28a",16);
  }
  if(art.id==="jiehuDao"&&t>=.72){
    au.jiehuUnlock=true;G.deriveWindow=Math.max(G.deriveWindow,2.2);
    floater(p.x,p.y-74,"蓄力三檔！解鎖派生鏈（再按 K 耗戰意 20 強化）","#ffd76a",16);
  }
  if(art.id==="pozhenDao"&&t>=.72){
    const cost=G.time<au.reixueUntil?20:40;
    if(window.KG&&KG.res.pozhenDao>=cost){
      KG.res.pozhenDao-=cost;KG.res.zhanxueDao=KG.res.pozhenDao;
      pend(.18,()=>{maAoe(p.x+sg*90,p.y,190,2.0,{knock:460,posture:64,stun:.5},
        {charged:true,knockdown:true,phantom:true});
        groundRing(p.x+sg*90,p.y,200,"#d9a441",.65,5);G.shake=Math.max(G.shake,9);
        floater(p.x,p.y-74,"二檔躍砸！耗刀勢 "+cost,"#ffd76a",17);});
    }else floater(p.x,p.y-70,"二檔需刀勢 "+cost+"（輕擊/斬雪累積）","#e8cf96",14);
  }
  if(art.id==="suotianBiao"&&t<.32&&G.ma2&&G.ma2.res.tianzhi>=1&&
     (aimSign()>0?(input.keys.KeyD||input.keys.ArrowRight):
      (input.keys.KeyA||input.keys.ArrowLeft))){ /* 天志手動花費：按住前方向 */
    G.ma2.res.tianzhi-=1;
    pend(.12,()=>{maSwing({angle:aimAngle(),range:196,arc:110,dmgMult:1.15,knock:320,
      postureMult:1.8,flow:6,weaponDef:def,baseDmg:bd,tags:["近戰","範圍"],
      fxKind:"heavy",fxPower:.6},{heavy:true,phantom:true});
      floater(p.x,p.y-66,"耗天志·重甩擴大增傷！","#b98ae0",15);});
  }
  return r;
};
/* ---- 武學技：摧鼓跨武學/斬雪熱血刺/斷水存2 ---- */
const prevMartial=_comboOrig.martial;
_comboOrig.martial=function(){
  const art=G?maCurArt():null,au=G?A():null;
  if(art&&art.id==="duanshuiDao"&&G.martialCd>0&&au.duanStore>0&&G.time-au.duanLast>=3){
    G.martialCd=0;
  }
  const cdBefore=G?G.martialCd:0;
  const r=prevMartial();
  if(!G||!art||G.dead)return r;
  const p=G.player,buff=maEnsure(),sg=aimSign(),def=curWeapon().def,bd=effBaseDmg();
  const cast=G.martialCd>0&&cdBefore<=0||(art.id==="duanshuiDao"&&G.martialCd>0);
  if(art.id==="fengleiQiang"&&cast){
    const o=otherArt();
    if(o&&o.id==="jiehuDao"){buff.cuiguT=Math.max(buff.cuiguT,6);
      floater(p.x,p.y-76,"摧鼓！易武嗟夫護盾感知強化","#d9a441",15);}
  }
  if(art.id==="jiehuDao"&&cast&&buff.cuiguT>0){
    buff.cuiguT=0;buff.shieldAmt+=maxHp()*.15;buff.shieldT=Math.max(buff.shieldT,8);
    G.deriveWindow=Math.max(G.deriveWindow,2);
    floater(p.x,p.y-80,"感知·摧鼓破陣！護盾強化 同鍵再按，派生","#7fd8b8",17);
    calliFx("摧鼓破陣","#7fd8b8",36);
  }
  if(art.id==="zhanxueDao"&&cast&&G.time<au.reixueUntil){
    G.pending.push({t:.3,fn:()=>{if(G.dead)return;
      dashBelt(aimSign()*120,0,.16);
      maSwing({angle:aimAngle(),range:150,arc:64,dmgMult:1.9,knock:300,postureMult:2.0,
        flow:8,weaponDef:def,baseDmg:bd,tags:["近戰","位移"],fxKind:"martial",fxPower:.7},
        {martial:true,phantom:true});
      floater(p.x,p.y-70,"熱血·刺！","#e0654a",17);}});
  }
  if(art.id==="duanshuiDao"&&G.martialCd>0){
    au.duanLast=G.time;
    if(au.duanStore>0){au.duanStore--;G.martialCd=Math.min(G.martialCd,3);
      floater(p.x,p.y-72,"挑擊存次 "+au.duanStore+"/2（連放間隔 3 秒）","#e8cf96",13);}
  }
  return r;
};
/* ---- 派生：嗟夫三檔解鎖強化 ---- */
const prevDerive=_comboOrig.derive;
_comboOrig.derive=function(){
  const art=G?maCurArt():null,au=G?A():null;
  const unlock=art&&art.id==="jiehuDao"&&au.jiehuUnlock&&window.KG&&KG.res.jiehuDao>=20;
  const r=prevDerive();
  if(unlock&&G&&!G.dead){
    au.jiehuUnlock=false;KG.res.jiehuDao-=20;
    const p=G.player;
    G.pending.push({t:.15,fn:()=>{if(G.dead)return;
      maAoe(p.x,p.y,210,1.5,{knock:480,posture:60,stun:.5},
        {derive:true,knockdown:true,phantom:true});
      groundRing(p.x,p.y,220,"#ffd76a",.65,5.2);G.shake=Math.max(G.shake,9);
      floater(p.x,p.y-78,"三檔解鎖派生！耗戰意 20","#ffd76a",17);}});
  }
  return r;
};
/* ---- 輕擊：鐵衣幻影追擊 ---- */
const prevLight=_comboOrig.light;
_comboOrig.light=function(){
  const art=G?maCurArt():null;
  if(art&&art.id==="sangouDao"){
    const form=G.ma2&&G.ma2.buff.yehuoFormT>0,L=art.moves.light;
    if(form&&L.length<5)L.push(sangouFifth);
    if(!form&&L.length>4)L.length=4;
  }
  const r=prevLight();
  if(G&&art&&art.id==="pozhenDao"&&window.KG&&KG.ironOn&&!G.dead){
    const p=G.player,def=curWeapon().def,bd=effBaseDmg();
    G.pending.push({t:.22,fn:()=>{if(G.dead)return;
      ghostAt(p.x-aimSign()*44,p.y,p.z,aimSign(),def.id);
      maSwing({angle:aimAngle(),range:140,arc:124,dmgMult:.75,knock:260,postureMult:1.4,
        flow:4,weaponDef:def,baseDmg:bd,tags:["近戰"],fxKind:"derive",fxPower:.5},
        {light:true,phantom:true});
      floater(p.x,p.y-64,"鐵衣幻影追擊！","#d9a441",13);}});
  }
  return r;
};
/* ---- 更新：刀勢共用同步/斷水存次回復 ---- */
const prevUpdate=update;
update=function(dt){
  prevUpdate(dt);
  if(!G||G.dead||G.paused)return;
  const au=A();
  if(window.KG&&KG.res){
    const v=Math.max(KG.res.zhanxueDao||0,KG.res.pozhenDao||0);
    KG.res.zhanxueDao=v;KG.res.pozhenDao=v;
  }
  if(au.duanStore<2){au.duanRegen+=dt;
    if(au.duanRegen>=10){au.duanRegen=0;au.duanStore++;}}
};
/* ---- 驗證掛鉤 ---- */
window.WUXIA_AUDIT={
  arts:function(){return MA_ARTS.map(a=>({id:a.id,name:a.name,weapon:a.weaponType,
    light:a.moves.light.length,lightTags:a.moves.light.map(m=>m.tags||["近戰"]),
    heavy:a.moves.heavy.name,martial:a.moves.martial.name,martialCd:a.moves.martial.cd,
    special:a.moves.special.name,resource:a.resource.name,
    perception:a.moves.perception.condition}));},
  state:function(){const au=G?A():null;return au?{
    wushuang:G.time<au.wushuangUntil,reixue:G.time<au.reixueUntil,
    jiehuUnlock:au.jiehuUnlock,duanStore:au.duanStore,
    daoShi:window.KG?KG.res.zhanxueDao:null,
    chengfeng:G.ma2?G.ma2.res.chengfeng:null,dew:G.ma2?G.ma2.res.dew:null}:null;}
};
})();
