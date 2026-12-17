
/* ================= 步法前移：部分招式踏步進逼 =================
   輕擊每段向前踏步，位移量與腳步距離/步法姿勢同步：
   首段墊步進（小步試探）→ 中段弓步進（前腿探、後腿蹬）→ 末段箭步沉
   （大步沉身收勢）；四至六段武學步幅漸進、末段最大。步幅依武器文法
   縮放（長兵大弓步、短兵快墊步、軟兵中步、遠程彈道輕擊僅微墊步），
   丐幫連環步法與身法速度微調。太極自帶上步，不疊加；空中/衝刺攻擊/
   蓄力輕擊不踏步（各自已有位移語意）。
   腳不滑動：位移不是瞬移——出招瞬間僅預踏 32%（前腳離地邁出，命中
   判定以踏入後位置計，踏步入距打得到），其餘依「邁步→落步沉身→
   後腳跟步」曲線在揮擊時長內完成；同時骨架姿勢依步幅加深弓步
   （SKEL.stepPose：前腿前探/後腿蹬直/沉身/重心前移），站姿寬度與
   位移量對應，支撐腳落點近乎不動。落步瞬間前腳揚塵。
   敵人距離感知：前方同深度帶最近敵人決定步幅——貼身自動收步僅微調
   （不穿模、不把人推過敵身）、近身墊步、剛好在射程外全步踏入、
   遠處追步逼近、無敵空揮略收。踏步途中敵人逼近則提前落步停住。
   位移只來自招式本身（方向鍵仍鎖定，邊攻擊邊移動詞條另計可疊加）。 */
(function(){
"use strict";
const LONG_W=new Set(["qiang","ji","cha","tang","shuo","gun"]);
const HEAVY_W=new Set(["fu","chui","jian2","yue"]);
const SHORT_W=new Set(["shoujia","shuangdao","zhua","guai","gou","bang"]);
const SOFT_W=new Set(["bian","liuxing","shengbiao"]);
const RANGED_ART=new Set(["zhibiShan","yaodianShan","yinhunSan"]);
let active=null,lastInfo=null,toastShown=false;
const smooth=x=>x*x*(3-2*x);
function stepEase(u){ /* 邁步 25% → 落步沉身 55% → 跟步收勢 20% */
  u=clamp(u,0,1);
  if(u<.3)return .25*smooth(u/.3);
  if(u<.58)return .25+.55*smooth((u-.3)/.28);
  return .8+.2*smooth((u-.58)/.42);
}
function nearestAhead(p,sg){
  let near=null;
  G.enemies.forEach(e=>{
    if(e.hp<=0||(e.z||0)>70)return;
    const dx=(e.x-p.x)*sg;
    if(dx<=0||Math.abs(e.y-p.y)>72)return;
    if(!near||dx<near.dx)near={e,dx};
  });
  return near;
}
function plan(){
  if(!G||G.dead||G.paused||modalOpen)return null;
  const p=G.player;
  if(!p||p.dead||p.stagger>0||p.blocking||p.z>12)return null;
  if(G.dashWindow>0||G.heavyCharge||G.charge)return null;
  const art=typeof maCurArt==="function"?maCurArt():null;
  if(art&&art.id==="taijiQuan")return null; /* 太極上步自帶位移 */
  const def=curWeapon().def;
  const len=art&&art.moves&&art.moves.light?art.moves.light.length:3;
  const seg=p.comboT>0?(p.comboStep+1)%len:0;
  const final=seg===len-1;
  const stance=final?"箭步沉":seg===0?"墊步進":"弓步進";
  let dist=final?48:seg===0?26:36;
  if(len>3&&!final)dist=24+seg*4; /* 四至六段：步幅漸進 */
  let scale=1;
  if(LONG_W.has(def.id))scale=1.16;
  else if(HEAVY_W.has(def.id))scale=1.06;
  else if(SHORT_W.has(def.id))scale=.8;
  else if(SOFT_W.has(def.id))scale=.9;
  else if(def.id==="shan"||def.id==="san")scale=.86;
  if(art&&RANGED_ART.has(art.id))scale*=.45; /* 彈道輕擊僅微墊步 */
  if(G.sect.id==="fist")scale*=1.08; /* 連環步法 */
  scale*=clamp(effSpeed()/238,.92,1.1);
  dist*=scale;
  const sg=aimSign();
  const near=nearestAhead(p,sg);
  let cap=Infinity,reason="追步";
  if(near){
    const gap=near.dx-(p.r+(near.e.r||17));
    cap=Math.max(0,gap-2); /* 踏步不穿身：停在敵身前 */
    if(gap<=12){dist=Math.min(dist,6);reason="貼身收步";}
    else if(near.dx<def.range*.62){dist*=.5;reason="近身墊步";}
    else if(near.dx>def.range+dist)reason="追步逼近";
    else reason="踏步入距";
  }else dist*=.9; /* 空揮追步略收 */
  dist=Math.min(dist,cap);
  if(dist<3)return null;
  return{sg,dist,seg,final,stance,reason,
    artId:art?art.id:null,wid:def.id};
}
const prevExec=comboExec;
comboExec=function(entry,isCancel){
  let pl=null,pre=0;
  if(entry&&entry.kind==="light"){
    pl=plan();
    if(pl){ /* 預踏：前腳邁出，命中判定以踏入後位置計 */
      const p=G.player,ox=p.x;
      p.x=clampStageX(p.x+pl.sg*pl.dist*.32);
      pre=Math.abs(p.x-ox);
      p.faceSign=pl.sg;p.face=pl.sg>0?0:Math.PI;
    }
  }
  const r=prevExec(entry,isCancel);
  if(pl){
    const cs=typeof comboEnsure==="function"?comboEnsure():null;
    const act=cs&&cs.act;
    const started=r!==false&&act&&act.kind==="light";
    if(!started){ /* 出招未成立：退回預踏，不白移 */
      G.player.x=clampStageX(G.player.x-pl.sg*pre);
      return r;
    }
    const dur=clamp(act.dur||.34,.26,.46);
    active={t:0,dur,total:pl.dist,applied:pre,sg:pl.sg,
      stance:pl.stance,seg:pl.seg,reason:pl.reason,planted:false};
    lastInfo={stance:pl.stance,seg:pl.seg,final:pl.final,reason:pl.reason,
      artId:pl.artId,wid:pl.wid,planned:Math.round(pl.dist),
      pre:Math.round(pre),applied:Math.round(pre),dur:+dur.toFixed(2)};
    if(!toastShown){toastShown=true;
      toast("步法前移：輕擊每段踏步進逼——<b>墊步→弓步→箭步</b>，"+
        "步幅隨武器與段位，貼身自動收步不穿身。");}
  }
  return r;
};
const prevUpdateStep=update;
update=function(dt){
  prevUpdateStep(dt);
  if(!G||G.dead){active=null;if(window.SKEL)SKEL.stepPose=null;return;}
  const p=G.player;
  if(active&&(p.stagger>0||p.z>16||p.blocking))active=null;
  if(active){
    active.t+=dt;
    const u=clamp(active.t/active.dur,0,1);
    const want=active.total*stepEase(u);
    let delta=want-active.applied;
    if(delta>0){
      const near=nearestAhead(p,active.sg);
      const cap=near?Math.max(0,near.dx-(p.r+(near.e.r||17))-2):Infinity;
      delta=Math.min(delta,cap);
      if(delta>0){
        const ox=p.x;
        p.x=clampStageX(p.x+active.sg*delta);
        active.applied+=Math.abs(p.x-ox);
      }
      if(cap<=.5)active.t=active.dur; /* 敵身前落步停住，不滑步穿模 */
    }
    if(!active.planted&&u>=.58){ /* 前腳落步揚塵 */
      active.planted=true;
      if(typeof dustPuff==="function")
        dustPuff(p.x+active.sg*27,p.y,4,active.sg);
    }
    if(window.SKEL){
      const env=Math.sin(Math.PI*Math.min(1,u*1.06));
      SKEL.stepPose={amt:clamp(active.total*.34,5,17)*Math.pow(env,.7),
        u:+u.toFixed(2),stance:active.stance};
    }
    if(u>=1){
      if(lastInfo)lastInfo.applied=Math.round(active.applied);
      active=null;
    }
  }
  if(!active&&window.SKEL)SKEL.stepPose=null;
};
window.WUXIA_STEP={
  info:function(){return lastInfo;},
  active:function(){return active?{stance:active.stance,seg:active.seg,
    reason:active.reason,total:Math.round(active.total),
    applied:Math.round(active.applied),
    u:+clamp(active.t/active.dur,0,1).toFixed(2)}:null;},
  plan:function(){const pl=plan();
    return pl?{stance:pl.stance,seg:pl.seg,final:pl.final,reason:pl.reason,
      dist:Math.round(pl.dist),artId:pl.artId,wid:pl.wid}:null;}
};
})();
