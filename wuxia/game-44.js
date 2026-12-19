/* ================= 開局全域清理（退出重選門派殘留修復） =================
   暫停退出→重選門派→再進入時，G 本身是新物件，但全域狀態（骨架拖尾/
   拖影、輸入按壓、展示間計時、DNF 獎勵窗）不在 G 內，上一局的殘留會
   跟進新局：最明顯的是武器尖端黏著一顆會移動的大圓球——骨架拖尾點以
   G.time 戳記，新局 time 歸零後舊點全在「未來」、永不過期無限累積，
   線寬隨點數暴增成球。此層在所有 startGame 包裝之後執行，統一重置
   全域殘留與新局特效物件，任何入口（重選/死亡重開/實驗室）都乾淨。 */
(function(){
  const _cleanPrevStart=startGame;
  startGame=function(sectIdx){
    _cleanPrevStart(sectIdx);
    if(!G)return;
    /* 骨架狀態：拖尾/拖影/姿勢/彈簧全重置 */
    try{
      skelState.trail=[];skelState.smear=[];skelState.lastT=0;
      skelState.landT=0;skelState.wasAir=false;skelState._prevUa=null;
      skelState._smearAmt=0;skelState.pose=Object.assign({},POSE0);
      skelState.springs={skirt:{x:0,v:0},skirtB:{x:0,v:0},skirtF:{x:0,v:0},
        sleeve:{x:0,v:0},hair:{x:0,v:0}};
      if(window.SKEL)window.SKEL.stepPose=null;
    }catch(_){}
    /* 輸入殘留：上一局按住的鍵/搖桿不帶進新局（避免一進場就蓄力/移動） */
    try{
      input.keys={};input.atkHeld=false;
      input.joyX=0;input.joyY=0;input.joyActive=false;input.mouseAimT=-9;
    }catch(_){}
    /* 展示間/實驗室計時與 DNF 獎勵窗 */
    try{if(typeof sigShowStopSeq==="function")sigShowStopSeq();}catch(_){}
    try{if(typeof SIGSHOW!=="undefined"){SIGSHOW.open=false;SIGSHOW.seq=-1;}}catch(_){}
    try{if(typeof DNF!=="undefined")DNF.rewardUntil=0;}catch(_){}
    try{if(typeof KG!=="undefined"){KG.poseAnim=null;KG.poseUntil=0;
      KG.lightCharge=null;}}catch(_){}
    /* 新局特效物件與附著狀態歸零（防任何包裝層在開局時塞入殘留） */
    G.fx=[];G.particles=[];G.floaters=[];G.projs=[];G.zones=[];
    G.decoys=[];G.drops=[];G.pending=[];
    G.charge=null;G.heavyCharge=null;G.maCtx=null;G._chain=null;
    G.flowFull=0;G.shake=0;G.hitstop=0;G.slowmo=0;
    if(G.player){G.player.swingT=0;G.player.swingWeapon=null;
      G.player.blocking=false;G.player._smallArt=null;G.player._hoverT=0;}
  };
  window.WUXIA_CLEAN={state:function(){return{
    trail:typeof skelState!=="undefined"?skelState.trail.length:-1,
    smear:typeof skelState!=="undefined"?skelState.smear.length:-1,
    fx:G&&G.fx?G.fx.length:-1,
    particles:G&&G.particles?G.particles.length:-1};}};
})();
