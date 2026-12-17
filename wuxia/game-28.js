
/* ================= 衝刺跑步（移動狀態，非招式） =================
   雙擊方向或按住 Shift／手機衝刺鈕＋方向進入衝刺跑：速度 ×1.62（深度帶同步）、
   骨架 run 姿勢＋衣擺/袖/髮次級運動（以視覺速度驅動彈簧）、氣力消耗/回復/耗盡。
   衝刺中輕擊＝衝刺攻擊（各武器突進文法，獨立冷卻與氣力成本，保留動量）；
   衝刺可取消進閃避/跳躍（帶水平動量）/輕擊。與搓招 →→+J 區分：雙擊後
   立即按 J（0.25 秒內）仍是搓招突進招，衝刺持續中按 J 才是衝刺攻擊；
   衝刺是移動狀態，搓招是招式。敵人追擊同步加速，前搖不變。 */
(function(){
"use strict";
const SPR={on:false,dir:0,via:null,startAt:0,stamina:100,exhausted:false,
  regenDelay:0,attackCd:0,lastTap:{},shiftHeld:false,btnHeld:false,
  joyEdgeT:0,dustT:0};
function sprDirHeld(){
  const left=input.keys["KeyA"]||input.keys["ArrowLeft"]||
    (input.joyActive&&input.joyX<-.35);
  const right=input.keys["KeyD"]||input.keys["ArrowRight"]||
    (input.joyActive&&input.joyX>.35);
  if(left&&right)return SPR.dir||0;
  return left?-1:right?1:0;
}
function sprCan(){
  if(!G||G.dead||G.paused||modalOpen)return false;
  if(!document.body.classList.contains("playing"))return false;
  const p=G.player;
  return p.z<=12&&p.stagger<=0&&!p.blocking&&!G.heavyCharge&&!G.charge&&
    playerMoveLock()>=1&& /* 招式中雙擊方向只作搓招緩衝，不啟動衝刺 */
    !SPR.exhausted&&SPR.stamina>1;
}
function sprStart(dir,via){
  if(!dir||!sprCan())return false;
  const p=G.player;
  if(!SPR.on){
    SPR.startAt=G.time;
    floater(p.x,p.y-58,"衝刺跑","#a8d8c8",15);
    dustPuff(p.x,p.y,10,dir);
    if(typeof sfxTone==="function")sfxTone(.12,320,560,.06,"triangle");
  }
  SPR.on=true;SPR.dir=dir;SPR.via=via;
  p.faceSign=dir;p.face=dir>0?0:Math.PI;
  return true;
}
function sprStop(){
  SPR.on=false;SPR.via=null;SPR.joyEdgeT=0;
}
/* 速度：橫向與深度帶同步加速（effSpeed 同時驅動兩軸） */
const sprPrevEffSpeed=effSpeed;
effSpeed=function(){
  const v=sprPrevEffSpeed();
  return SPR.on?v*1.62:v;
};
/* 衝刺攻擊：武器突進文法＋動量，獨立冷卻/氣力，與搓招突進區分 */
function sprAttackName(){
  const art=maCurArt();
  if(art){
    const c=(art.moves.commands||[]).find(function(x){return x.id==="dash";});
    if(c)return c.name;
  }
  const wid=curWeapon().def.id;
  return (typeof COMMAND_MOVES!=="undefined"&&COMMAND_MOVES[wid]&&
    COMMAND_MOVES[wid].dash)||"突進斬";
}
function sprAttack(){
  if(!G||G.dead||G.paused)return false;
  const p=G.player,def=curWeapon().def,dir=SPR.dir||p.faceSign;
  SPR.attackCd=1.1;
  SPR.stamina=Math.max(0,SPR.stamina-12);
  SPR.regenDelay=.8;
  p.faceSign=dir;p.face=dir>0?0:Math.PI;
  const cs=typeof comboEnsure==="function"?comboEnsure():null;
  if(cs){const act=comboRegisterAct("command",0,"dash");
    act.sprint=true;act.dur=.52;}
  dashBelt(dir*105,0,.18); /* 衝刺動量前送 */
  ghostAt(p.x-dir*30,p.y,p.z,dir,def.id);
  speedFx(p.x,p.y,dir,16,weaponVfx(def).c);
  const name=sprAttackName();
  const ok=comboExecCommand("dash");
  floater(p.x,p.y-76,"衝刺攻擊·"+name+"！","#7fd8b8",17);
  G.deriveWindow=Math.max(G.deriveWindow,1.15);
  if(window.WUXIA_LAB&&WUXIA_LAB.on())
    WUXIA_LAB.push({kind:"command",arg:0,cmd:"dash"},"衝刺·"+name);
  return ok;
}
const sprPrevPressLight=comboPressLight;
comboPressLight=function(){
  if(SPR.on&&G&&!G.dead&&!G.paused&&!modalOpen&&G.player.z<=12){
    const cs=typeof comboEnsure==="function"?comboEnsure():null;
    const act=cs?cs.act:null;
    const inAct=act&&G.time<act.start+act.dur;
    /* 雙擊後立即 J＝搓招 →→+J 突進招，不攔截 */
    if(!inAct&&SPR.attackCd<=0&&G.time-SPR.startAt>.25){
      sprAttack();return;
    }
    if(!inAct&&SPR.attackCd>0)sprStop(); /* 冷卻中輕擊＝取消進普通輕擊 */
  }
  return sprPrevPressLight();
};
/* 取消進閃避/跳躍/重擊/武學/易武/格擋/受擊 */
const sprPrevDodge=doDodge;
doDodge=function(){if(SPR.on)sprStop();return sprPrevDodge();};
const sprPrevJump=doJump;
doJump=function(){
  const wasSprint=SPR.on,dir=SPR.dir;
  const z0=G?G.player.z:0;
  const r=sprPrevJump();
  if(wasSprint&&G&&G.player.z>z0){
    G.player.vx=dir*300; /* 衝刺跳帶水平動量 */
    G.player.vz*=1.08;
    floater(G.player.x,G.player.y-64,"衝刺跳","#a8d8c8",14);
  }
  if(wasSprint)sprStop();
  return r;
};
const sprPrevHeavy=startHeavy;
startHeavy=function(){if(SPR.on)sprStop();return sprPrevHeavy();};
const sprPrevMartial=castMartial;
castMartial=function(){if(SPR.on)sprStop();return sprPrevMartial();};
const sprPrevSwap=swapWeapon;
swapWeapon=function(){if(SPR.on)sprStop();return sprPrevSwap();};
const sprPrevBlock=pressBlock;
pressBlock=function(){if(SPR.on)sprStop();return sprPrevBlock();};
const sprPrevDamage=damagePlayer;
damagePlayer=function(amount,opts){
  const r=sprPrevDamage(amount,opts);
  if(r==="hit"&&SPR.on)sprStop();
  return r;
};
/* 輸入：雙擊方向 / 按住 Shift（有方向時不觸發輕功，點按 Shift 仍閃避） */
addEventListener("keydown",function(e){
  if(e.code==="ShiftLeft"||e.code==="ShiftRight"){
    SPR.shiftHeld=true;
    if(e.repeat||!G||modalOpen||
       !document.body.classList.contains("playing"))return;
    const dir=sprDirHeld();
    if(dir&&!SPR.on&&sprCan()){
      e.stopImmediatePropagation();e.preventDefault();
      input.keys[e.code]=true;
      sprStart(dir,"shift");
    }else if(SPR.on&&SPR.via!=="shift"){
      sprStop(); /* 衝刺中按 Shift＝取消進閃避/輕功（走原流程） */
    }
    return;
  }
  if(e.repeat||!G||modalOpen||
     !document.body.classList.contains("playing"))return;
  let dir=0;
  if(e.code==="KeyA"||e.code==="ArrowLeft")dir=-1;
  else if(e.code==="KeyD"||e.code==="ArrowRight")dir=1;
  if(!dir)return;
  const now=performance.now();
  if(now-(SPR.lastTap[dir]||0)<300)sprStart(dir,"double");
  SPR.lastTap[dir]=now;
},true);
addEventListener("keyup",function(e){
  if(e.code==="ShiftLeft"||e.code==="ShiftRight"){
    SPR.shiftHeld=false;
    if(SPR.on&&SPR.via==="shift")sprStop();
  }
});
/* 主更新：狀態維持/氣力/搖桿邊緣衝刺/塵土 */
const sprPrevUpdate=update;
update=function(dt){
  if(G&&!G.dead&&!G.paused&&!modalOpen){
    const dir=sprDirHeld();
    if(SPR.on){
      const p=G.player;
      const keepDir=SPR.via==="double"?dir===SPR.dir:!!dir;
      if(!keepDir||p.z>12||p.stagger>0||p.blocking||
         G.heavyCharge||G.charge)sprStop();
      else{
        /* 衝刺攻擊等招式期間不改衝刺方向/朝向（方向只作緩衝） */
        if(SPR.via!=="double"&&playerMoveLock()>=1)SPR.dir=dir;
        p.faceSign=SPR.dir;p.face=SPR.dir>0?0:Math.PI;
        SPR.stamina-=26*dt;SPR.regenDelay=.8;
        if(SPR.stamina<=0){
          SPR.stamina=0;SPR.exhausted=true;sprStop();
          floater(p.x,p.y-64,"氣力耗盡！","#ff8a70",16);
          toast("<b>氣力耗盡</b>：衝刺停止，氣力回復至 30 後可再衝刺。");
        }
      }
    }else{
      if((SPR.shiftHeld||SPR.btnHeld)&&dir)sprStart(dir,
        SPR.btnHeld?"button":"shift");
      else if(input.joyActive&&Math.abs(input.joyX)>.92){
        SPR.joyEdgeT+=dt;
        if(SPR.joyEdgeT>.28)sprStart(signOf(input.joyX),"joy");
      }else SPR.joyEdgeT=0;
    }
    if(!SPR.on){
      SPR.regenDelay-=dt;
      if(SPR.regenDelay<=0)
        SPR.stamina=Math.min(100,SPR.stamina+18*dt);
      if(SPR.exhausted&&SPR.stamina>=30)SPR.exhausted=false;
    }
    SPR.attackCd=Math.max(0,SPR.attackCd-dt);
  }else if(SPR.on)sprStop();
  sprPrevUpdate(dt);
  if(SPR.on&&G&&!G.dead){
    const p=G.player;
    p.walkT+=dt*9;
    SPR.dustT-=dt;
    if(SPR.dustT<=0){
      SPR.dustT=.09;
      dustPuff(p.x-SPR.dir*18,p.y,2,SPR.dir);
      if(Math.random()<.5)
        speedFx(p.x,p.y,SPR.dir,3,weaponVfx(curWeapon().def).c);
    }
  }
  sprPaintHud();
};
/* 敵人追擊節奏：玩家衝刺時敵人加速追擊（前搖不變，拉打有空間） */
const sprPrevUpdateEnemy=updateEnemy;
updateEnemy=function(e,dt){
  if(SPR.on&&G&&e&&e.hp>0&&!e._labDummy&&(e.z||0)<=14&&
     e.stun<=0&&e.windup<=0&&e.exhausted<=0&&
     (e.swingT||0)<=0&&(e.castLockT||0)<=0){ /* 敵人招式期間不追擊走位 */
    const p=G.player,dx=p.x-e.x;
    if(Math.abs(dx)>e.range){
      const boost=(e.boss||e.elite)?.07:.14;
      e.x+=signOf(dx)*e.spd*boost*dt;
      e.y=beltY(e.y+clamp(p.y-e.y,-1,1)*e.spd*.05*dt);
      e.walkT+=dt*3;
    }
  }
  return sprPrevUpdateEnemy(e,dt);
};
/* 骨架跑姿＋衣擺次級運動：以視覺速度驅動 run 動畫與裙擺/袖/髮彈簧 */
const sprPrevDrawPlayer=drawPlayer;
drawPlayer=function(vw,vh){
  if(!G)return sprPrevDrawPlayer(vw,vh);
  const p=G.player;
  const dir=sprDirHeld();
  const moving=p.z<=12&&dir&&p.stagger<=0;
  if(!moving)return sprPrevDrawPlayer(vw,vh);
  const oldVx=p.vx;
  p.vx=dir*(SPR.on?360:150);
  try{sprPrevDrawPlayer(vw,vh);}finally{p.vx=oldVx;}
};
/* 氣力 HUD */
function sprEnsureHud(){
  let bar=document.querySelector("#sprintBar");
  if(bar)return bar;
  const hud=document.querySelector("#playerHud");
  if(!hud)return null;
  bar=document.createElement("div");
  bar.className="bar";bar.id="sprintBar";
  bar.title="氣力：衝刺跑消耗，停止後回復；耗盡須回復至 30";
  bar.innerHTML='<i id="sprintFill"></i><span class="txt" id="sprintTxt"></span>';
  const mp=document.querySelector("#mpFill");
  const anchor=mp?mp.closest(".bar"):null;
  if(anchor&&anchor.nextSibling)hud.insertBefore(bar,anchor.nextSibling);
  else hud.appendChild(bar);
  const style=document.createElement("style");
  style.textContent=
   "#sprintBar{height:9px}"+
   "#sprintFill{background:linear-gradient(90deg,#2e5e52,#7fd8b8)}"+
   "#sprintBar.exhausted #sprintFill{background:linear-gradient(90deg,#8c2a20,#e0654a)}"+
   "#sprintBar .txt{font-size:8.5px}"+
   "body.gr-slim #sprintBar{height:6px}"+
   "body.gr-slim #sprintBar .txt{display:none}"+
   "#sprintBtn{position:absolute;z-index:12;right:12px;"+
   "bottom:calc(148px + var(--bottom-pad));width:54px;height:54px;"+
   "border-radius:50%;border:1.5px solid var(--panel-line);"+
   "background:var(--panel);color:var(--paper);padding:0;line-height:1.2}"+
   "#sprintBtn .ic{font-family:'Ma Shan Zheng',serif;font-size:20px;display:block}"+
   "#sprintBtn .nm{font-size:10px;font-weight:700}"+
   "#sprintBtn.on{border-color:#7fd8b8;"+
   "box-shadow:0 0 0 2px rgba(127,216,184,.55),0 0 16px rgba(127,216,184,.5)}"+
   "@media (pointer:coarse),(max-width:820px){"+
   "#sprintBtn{right:8px;bottom:calc(278px + var(--bottom-pad));"+
   "width:50px;height:50px}}";
  document.head.appendChild(style);
  return bar;
}
function sprPaintHud(){
  if(!G)return;
  const bar=sprEnsureHud();if(!bar)return;
  const fill=bar.querySelector("#sprintFill");
  const txt=bar.querySelector("#sprintTxt");
  const v=Math.round(SPR.stamina);
  if(fill)fill.style.width=v+"%";
  bar.classList.toggle("exhausted",SPR.exhausted);
  const label=SPR.on?"衝刺跑 · 氣力 "+v:
    SPR.exhausted?"氣力耗盡 "+v+" / 30":"氣力 "+v;
  if(txt&&txt.textContent!==label)txt.textContent=label;
  const btn=document.querySelector("#sprintBtn");
  if(btn)btn.classList.toggle("on",SPR.on);
}
/* 手機衝刺鈕（按住＋搖桿方向；不遮戰場，置於動作鍵上方） */
(function(){
  sprEnsureHud();
  const screen=document.querySelector("#gameScreen");
  if(!screen||document.querySelector("#sprintBtn"))return;
  const b=document.createElement("button");
  b.id="sprintBtn";b.className="hud";
  b.setAttribute("aria-label","衝刺跑：按住並推搖桿方向；桌面雙擊方向或按住 Shift");
  b.innerHTML='<span class="ic">疾</span><span class="nm">衝刺</span>';
  screen.appendChild(b);
  const down=function(e){e.preventDefault();
    try{b.setPointerCapture(e.pointerId);}catch(_){}
    SPR.btnHeld=true;
    const dir=sprDirHeld();
    if(dir)sprStart(dir,"button");
    else floater(G?G.player.x:0,G?G.player.y-58:0,
      "按住衝刺＋推方向","#a8d8c8",13);
  };
  const up=function(e){e.preventDefault();SPR.btnHeld=false;
    if(SPR.on&&SPR.via==="button")sprStop();};
  b.addEventListener("pointerdown",down);
  b.addEventListener("pointerup",up);
  b.addEventListener("pointercancel",up);
  b.addEventListener("pointerleave",up);
})();
/* 招式列/教學/說明更新 */
const sprPrevBuildSkillBar=buildSkillBar;
buildSkillBar=function(){
  sprPrevBuildSkillBar();
  const b=document.querySelector('#skillBar [data-slot="qing"]');
  if(b){
    const tag=b.querySelector(".slot-tag");
    if(tag)tag.textContent="輕功·衝刺";
    b.title+="\n衝刺跑：雙擊方向或按住 Shift＋方向（手機按住衝刺鈕＋搖桿，"+
      "或搖桿推至邊緣）；速度提升、耗氣力，衝刺中輕擊＝衝刺攻擊，"+
      "可取消進閃避/跳躍。與搓招 →→+J 突進招區分：雙擊後立即 J 是搓招。";
  }
};
const sprPrevUpdateSkillBar=updateSkillBar;
updateSkillBar=function(){
  sprPrevUpdateSkillBar();
  if(!G)return;
  const b=document.querySelector('#skillBar [data-slot="qing"]');
  if(!b)return;
  b.classList.toggle("ready",SPR.on||b.classList.contains("ready"));
  if(SPR.on){
    let st=b.querySelector(".kg-state");
    if(!st){st=document.createElement("span");
      st.className="kg-state";b.appendChild(st);}
    const txt="衝刺跑 · 氣力 "+Math.round(SPR.stamina);
    if(st.textContent!==txt)st.textContent=txt;
  }
};
const sprPrevOpenHelp=openHelp;
openHelp=function(){
  sprPrevOpenHelp();
  const cols=document.querySelector(".help-cols");
  if(cols&&!cols.querySelector(".spr-help")){
    const div=document.createElement("div");
    div.className="spr-help";
    div.innerHTML="<b>衝刺跑步</b><br>"+
      "雙擊方向（A/D）或按住 <b>Shift</b>＋方向進入衝刺跑（點按 Shift 仍是"+
      "閃避/輕功）；手機按住「疾」衝刺鈕＋搖桿，或搖桿推至邊緣。"+
      "速度 ×1.62、深度帶移動同步加速、骨架跑姿與衣擺飄動；耗氣力，"+
      "耗盡須回復至 30。衝刺中按 <b>J</b>＝衝刺攻擊（各武器突進文法，"+
      "獨立冷卻，命中開派生窗）；衝刺可取消進閃避、跳躍（帶動量）與輕擊。"+
      "與搓招 <b>→→+J</b> 區分：雙擊後立即 J 是搓招突進招，"+
      "衝刺持續中 J 才是衝刺攻擊——衝刺是移動狀態，搓招是招式。"+
      "敵人會加速追擊，但攻擊前搖不變。";
    cols.appendChild(div);
  }
};
(function(){
  const note=document.querySelector(".controls-note");
  if(note&&!note.querySelector(".spr-note")){
    const span=document.createElement("span");
    span.className="spr-note";
    span.innerHTML=" 衝刺跑：<b>雙擊方向</b>或<b>按住 Shift＋方向</b>"+
      "（手機按住「疾」鈕＋搖桿）；衝刺中 <b>J</b> 衝刺攻擊，"+
      "耗氣力，可取消進閃避/跳躍。";
    note.appendChild(span);
  }
})();
const sprPrevStartGame=startGame;
startGame=function(sectIdx){
  sprPrevStartGame(sectIdx);
  SPR.on=false;SPR.stamina=100;SPR.exhausted=false;SPR.attackCd=0;
  sprEnsureHud();sprPaintHud();
  setTimeout(function(){
    if(G&&!G.dead)toast(
      "<b>衝刺跑步</b>：雙擊方向或按住 <b>Shift</b>＋方向衝刺（耗氣力），"+
      "衝刺中 <b>J</b> 衝刺攻擊，可取消進閃避/跳躍；"+
      "雙擊後立即 J 仍是搓招突進。");
  },21000);
};
/* 驗證掛鉤 */
window.WUXIA_SPRINT={
  state:function(){return G?{on:SPR.on,dir:SPR.dir,via:SPR.via,
    stamina:Math.round(SPR.stamina),exhausted:SPR.exhausted,
    attackCd:+SPR.attackCd.toFixed(2),
    speed:Math.round(effSpeed()),
    playerX:Math.round(G.player.x),playerY:Math.round(G.player.y),
    anim:(window.SKEL&&SKEL.anim)?SKEL.anim():null}:null;},
  start:function(dir){return sprStart(dir||1,"api");},
  stop:function(){sprStop();return true;},
  attack:function(){return sprAttack();},
  setStamina:function(v){SPR.stamina=clamp(v,0,100);
    if(SPR.stamina>=30)SPR.exhausted=false;sprPaintHud();
    return SPR.stamina;}
};
})();
