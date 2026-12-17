
/* ================= 配樂系統（程序化作曲 · 原創旋律） =================
   D 羽調五聲音階（D F G A C），92 BPM 八小節循環，同一節奏格分層疊加：
   探索＝古箏（Karplus-Strong 撥弦）＋笛子（正弦＋顫音＋氣聲）；
   戰鬥＝加戰鼓/鼓板＋琵琶輪指，古箏轉八分音符琶音；
   Boss＝加太鼓切分、低音持續音、鑼，笛子降八度；
   勝利＝古箏刮奏＋鼓滾奏收尾樂句，之後淡回探索；敗北＝笛子下行收束。
   狀態由遊戲進程自動判定（選角/推進=探索、交戰=戰鬥、高手戰=Boss、
   清段=勝利、倒下=敗北），層間增益交叉淡入、旋律在小節邊界切換，不斷拍。
   與音效共用同一個 AudioContext；首次互動後啟動（autoplay 政策）。 */
(function(){
"use strict";
var BPM=92, STEP=60/BPM/4; /* 十六分音符秒數 */
var CHORDS=[ /* 八小節和聲：根音（低音古箏）＋琶音音高（midi） */
 {root:38,tones:[50,57,62,65,69]},   /* Dm */
 {root:41,tones:[53,60,65,69,72]},   /* F  */
 {root:38,tones:[50,57,62,65,69]},   /* Dm */
 {root:41,tones:[53,60,65,69,72]},   /* F  */
 {root:38,tones:[50,57,62,65,69]},   /* Dm */
 {root:41,tones:[53,60,65,69,72]},   /* F  */
 {root:43,tones:[55,62,67,74,79]},   /* G（開五度） */
 {root:38,tones:[50,57,62,65,69]}    /* Dm */
];
/* 笛子主旋律（原創）：每小節 [起始十六分, midi, 長度十六分] */
var MELODY=[
 [[0,69,6],[8,65,6]],
 [[0,67,4],[4,69,4],[8,72,8]],
 [[0,74,6],[8,72,4],[12,69,4]],
 [[0,67,8],[8,65,8]],
 [[0,69,4],[4,72,4],[8,74,8]],
 [[0,77,6],[8,74,4],[12,72,4]],
 [[0,69,6],[8,67,4],[12,65,4]],
 [[0,65,4],[4,69,4],[8,74,8]]
];
var TITLES={menu:"江湖夜雨 · 探索",explore:"山道清風 · 探索",battle:"刀光乍起 · 戰鬥",
  boss:"高手攔路 · Boss",victory:"此段已清 · 勝利",defeat:"俠骨已寒 · 敗北"};
var LAYERS={ /* 各狀態樂器層增益（交叉淡入目標） */
 menu:   {mel:.62,drum:0,   pipa:0,   boss:0},
 explore:{mel:.85,drum:0,   pipa:0,   boss:0},
 battle: {mel:.72,drum:.8,  pipa:.5,  boss:0},
 boss:   {mel:.68,drum:.95, pipa:.62, boss:1},
 victory:{mel:.9, drum:.22, pipa:.3,  boss:0},
 defeat: {mel:.5, drum:0,   pipa:0,   boss:0}
};
var musOn=true, musVol=.8, sfxVol=.5, started=false, ctx=null;
var master=null,bus={},droneGain=null,noiseBuf=null;
var state="menu",patternState="menu",step=0,nextTime=0,timer=null,intensity=0;
var victoryUntil=0,overrideState=null,overrideUntil=0,prevWaveState=null,prevBossAlive=false;
var noteCount={guzheng:0,flute:0,pipa:0,drum:0,taiko:0,gong:0};
function $(s){return document.querySelector(s);}
function midiHz(m){return 440*Math.pow(2,(m-69)/12);}
function nowS(){return performance.now()/1000;}

/* ---------- 音訊圖：主增益→壓縮→輸出；各層匯流排＋混響送出 ---------- */
function ensureCtx(){
  if(ctx)return true;
  try{
    if(typeof SFX_AC!=="undefined"&&SFX_AC){ctx=SFX_AC;}
    else{
      var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
      ctx=new AC();
      /* 與音效系統共用 context/噪聲緩衝，音效之後啟用也能直接用 */
      try{SFX_AC=ctx;
        if(!SFX_MASTER){SFX_MASTER=ctx.createGain();SFX_MASTER.gain.value=sfxVol;SFX_MASTER.connect(ctx.destination);}
        if(!SFX_NOISE){var len=ctx.sampleRate;SFX_NOISE=ctx.createBuffer(1,len,ctx.sampleRate);
          var d=SFX_NOISE.getChannelData(0);for(var i=0;i<len;i++)d[i]=Math.random()*2-1;}
      }catch(e){}
    }
    noiseBuf=(typeof SFX_NOISE!=="undefined"&&SFX_NOISE)||null;
    if(!noiseBuf){var l2=ctx.sampleRate;noiseBuf=ctx.createBuffer(1,l2,ctx.sampleRate);
      var d2=noiseBuf.getChannelData(0);for(var j=0;j<l2;j++)d2[j]=Math.random()*2-1;}
    var comp=ctx.createDynamicsCompressor();
    comp.threshold.value=-18;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.24;
    comp.connect(ctx.destination);
    master=ctx.createGain();master.gain.value=0;master.connect(comp);
    /* 程序生成混響：指數衰減噪聲脈衝響應 */
    var irLen=Math.floor(ctx.sampleRate*2.4),ir=ctx.createBuffer(2,irLen,ctx.sampleRate);
    for(var ch=0;ch<2;ch++){var cd=ir.getChannelData(ch);
      for(var k=0;k<irLen;k++)cd[k]=(Math.random()*2-1)*Math.pow(1-k/irLen,2.6);}
    var verb=ctx.createConvolver();verb.buffer=ir;
    var wet=ctx.createGain();wet.gain.value=.9;verb.connect(wet);wet.connect(master);
    [["mel",.34],["drum",.1],["pipa",.3],["boss",.16],["sting",.4]].forEach(function(pair){
      var g=ctx.createGain();g.gain.value=0;g.connect(master);
      var send=ctx.createGain();send.gain.value=pair[1];g.connect(send);send.connect(verb);
      bus[pair[0]]=g;
    });
    bus.sting.gain.value=1;
    /* Boss 低音持續音：D2＋A2，增益隨 Boss 層淡入淡出 */
    droneGain=ctx.createGain();droneGain.gain.value=0;
    var lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=320;
    droneGain.connect(lp);lp.connect(bus.boss);
    [[38,"sine",.5],[45,"triangle",.22],[50,"sine",.12]].forEach(function(o){
      var osc=ctx.createOscillator();osc.type=o[1];osc.frequency.value=midiHz(o[0]);
      var og=ctx.createGain();og.gain.value=o[2];osc.connect(og);og.connect(droneGain);osc.start();
    });
    return true;
  }catch(e){return false;}
}
/* ---------- 古箏/琵琶：Karplus-Strong 撥弦緩衝（依音高快取） ---------- */
var ksCache={};
function ksBuffer(midi,kind){
  var key=kind+":"+midi;if(ksCache[key])return ksCache[key];
  var sr=ctx.sampleRate,f=midiHz(midi),N=Math.max(2,Math.round(sr/f));
  var dur=kind==="pipa"?1.1:3.0,len=Math.floor(sr*dur);
  var buf=ctx.createBuffer(1,len,sr),out=buf.getChannelData(0);
  var damp=Math.pow(10,-3/(f*(kind==="pipa"?.85:2.7))); /* 每週期衰減，約 -60dB 於目標時長 */
  var blend=kind==="pipa"?.32:.5,prev=0;
  for(var i=0;i<N;i++){var n=(Math.random()*2-1)*(1-i/N*.35);
    prev=prev*.55+n*.45;out[i]=prev;} /* 撥弦激勵：低通噪聲爆發 */
  for(var j=N;j<len;j++){
    var a=out[j-N],b=j-N-1>=0?out[j-N-1]:a;
    out[j]=damp*((1-blend)*a+blend*b);
  }
  var peak=0;for(var p=0;p<len;p++)peak=Math.max(peak,Math.abs(out[p]));
  if(peak>0)for(var q=0;q<len;q++)out[q]*=.92/peak;
  ksCache[key]=buf;return buf;
}
function pluck(midi,t,vel,dest,kind){
  var src=ctx.createBufferSource();src.buffer=ksBuffer(midi,kind||"guzheng");
  var g=ctx.createGain();g.gain.setValueAtTime(vel,t);
  if(kind==="pipa"){var hp=ctx.createBiquadFilter();hp.type="highpass";hp.frequency.value=520;
    src.connect(hp);hp.connect(g);}else src.connect(g);
  g.connect(dest);src.start(t);src.stop(t+(kind==="pipa"?1.2:3.1));
  noteCount[kind==="pipa"?"pipa":"guzheng"]++;
}
/* ---------- 笛子：正弦＋泛音＋顫音＋氣聲，起音滑入 ---------- */
function flute(midi,t,dur,vel){
  var f=midiHz(midi),g=ctx.createGain();
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vel,t+.09);
  g.gain.setValueAtTime(vel,Math.max(t+.09,t+dur-.16));
  g.gain.linearRampToValueAtTime(0,t+dur+.05);
  g.connect(bus.mel);
  var osc=ctx.createOscillator();osc.type="sine";osc.frequency.value=f;
  osc.detune.setValueAtTime(-38,t);osc.detune.linearRampToValueAtTime(0,t+.14);
  var harm=ctx.createOscillator();harm.type="triangle";harm.frequency.value=f*2;
  var hg=ctx.createGain();hg.gain.value=.13;
  var lfo=ctx.createOscillator();lfo.frequency.value=5.4;
  var lfoG=ctx.createGain();lfoG.gain.setValueAtTime(0,t);
  lfoG.gain.linearRampToValueAtTime(17,t+Math.min(.7,dur)); /* 顫音漸入（音分） */
  lfo.connect(lfoG);lfoG.connect(osc.detune);lfoG.connect(harm.detune);
  osc.connect(g);harm.connect(hg);hg.connect(g);
  var breath=ctx.createBufferSource();breath.buffer=noiseBuf;breath.loop=true;
  var bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=Math.min(6200,f*3.1);bp.Q.value=.8;
  var bg=ctx.createGain();bg.gain.setValueAtTime(0,t);
  bg.gain.linearRampToValueAtTime(vel*.16,t+.12);
  bg.gain.linearRampToValueAtTime(0,t+dur);
  breath.connect(bp);bp.connect(bg);bg.connect(bus.mel);
  [osc,harm,lfo,breath].forEach(function(n){n.start(t);n.stop(t+dur+.1);});
  noteCount.flute++;
}
/* ---------- 鼓/板/鑼 ---------- */
function noiseHit(t,dur,vel,dest,type,freq,q){
  var src=ctx.createBufferSource();src.buffer=noiseBuf;src.loop=true;
  src.playbackRate.value=.9+Math.random()*.2;
  var flt=ctx.createBiquadFilter();flt.type=type;flt.frequency.value=freq;flt.Q.value=q||.8;
  var g=ctx.createGain();g.gain.setValueAtTime(vel,t);
  g.gain.exponentialRampToValueAtTime(.001,t+dur);
  src.connect(flt);flt.connect(g);g.connect(dest);src.start(t);src.stop(t+dur+.03);
}
function drum(t,vel,taiko,dest){
  var osc=ctx.createOscillator();osc.type="sine";
  osc.frequency.setValueAtTime(taiko?94:122,t);
  osc.frequency.exponentialRampToValueAtTime(taiko?38:47,t+(taiko?.32:.2));
  var g=ctx.createGain();g.gain.setValueAtTime(vel,t);
  g.gain.exponentialRampToValueAtTime(.001,t+(taiko?.75:.42));
  osc.connect(g);g.connect(dest||bus.drum);osc.start(t);osc.stop(t+.85);
  noiseHit(t,taiko?.22:.13,vel*.45,dest||bus.drum,"lowpass",taiko?620:980,.7);
  noteCount[taiko?"taiko":"drum"]++;
}
function woodblock(t,vel){
  var osc=ctx.createOscillator();osc.type="sine";osc.frequency.value=845;
  var g=ctx.createGain();g.gain.setValueAtTime(vel*.55,t);
  g.gain.exponentialRampToValueAtTime(.001,t+.055);
  osc.connect(g);g.connect(bus.drum);osc.start(t);osc.stop(t+.08);
  noiseHit(t,.035,vel*.5,bus.drum,"bandpass",1950,6);
}
function gong(t,vel,dest){
  [1,1.48,2.09,2.94,4.21].forEach(function(r,i){
    var osc=ctx.createOscillator();osc.type="sine";osc.frequency.value=98*r;
    var g=ctx.createGain();g.gain.setValueAtTime(vel*[.5,.34,.26,.16,.09][i],t);
    g.gain.exponentialRampToValueAtTime(.001,t+2.6-i*.3);
    osc.connect(g);g.connect(dest||bus.boss);osc.start(t);osc.stop(t+2.8);
  });
  noiseHit(t,1.1,vel*.16,dest||bus.boss,"lowpass",1250,.6);
  noteCount.gong++;
}
function pipaTremolo(midi,t,vel){
  for(var i=0;i<5;i++)pluck(midi,t+i*.032,vel*(1-i*.13),bus.pipa,"pipa"); /* 輪指 */
}
/* ---------- 樂句排程：每十六分音符依狀態疊層 ---------- */
function scheduleStep(s,t){
  var s16=s%16,bar=Math.floor(s/16)%8,ch=CHORDS[bar],st=patternState;
  if(s16===0)patternState=state,st=patternState; /* 旋律型態於小節邊界切換 */
  var fighting=(st==="battle"||st==="boss");
  /* 笛子主旋律（敗北靜默，勝利同旋律，Boss 降八度） */
  if(st!=="defeat"){
    MELODY[bar].forEach(function(n){
      if(n[0]!==s16)return;
      var oct=st==="boss"?-12:0;
      flute(n[1]+oct,t,n[2]*STEP*(fighting?.92:1.04),st==="boss"?.34:.3);
    });
  }
  /* 古箏 */
  if(st==="menu"||st==="explore"||st==="victory"){
    if(s16===0)pluck(ch.root+12,t,.42,bus.mel);
    if(s16===4)pluck(ch.tones[2],t,.3,bus.mel);
    if(s16===8)pluck(ch.tones[3],t,.32,bus.mel);
    if(s16===12)pluck(ch.tones[1],t,.26,bus.mel);
    if(st!=="menu"&&s16===14&&bar%2===1)pluck(ch.tones[4],t,.2,bus.mel);
    if(st==="victory"&&(s16===2||s16===6||s16===10))pluck(ch.tones[(s16-2)/4+1],t,.24,bus.mel);
  }else if(st==="defeat"){
    if(s16===0)pluck(ch.root+12,t,.34,bus.mel);
    if(s16===8&&bar%2===0)pluck(ch.tones[1],t,.2,bus.mel);
  }else if(st==="battle"){
    if(s16===0)pluck(ch.root,t,.5,bus.mel);
    if(s16===8)pluck(ch.root+7,t,.36,bus.mel);
    if(s16%2===0){var seq=[0,2,4,3,1,3,4,2];pluck(ch.tones[seq[s16/2]],t,s16%8===0?.4:.3,bus.mel);}
  }else if(st==="boss"){
    if(s16%4===0)pluck(ch.root,t,.55,bus.mel);
    var ost=[0,1,0,2,0,1,3,1]; /* 低音持續音型（和弦音） */
    if(s16%2===0)pluck(ch.tones[ost[s16/2]],t,s16%4===0?.42:.3,bus.mel);
    if(s16===14)pluck(ch.tones[4],t,.34,bus.mel);
  }
  /* 琵琶輪指點綴 */
  if(st==="battle"&&(s16===6||s16===14))pipaTremolo(ch.tones[4],t,.3);
  if(st==="boss"&&(s16===3||s16===7||s16===11||s16===15))pipaTremolo(ch.tones[3],t,.26);
  if(st==="victory"&&s16===0&&bar%2===0)pipaTremolo(ch.tones[4],t,.22);
  /* 鼓點 */
  if(st==="battle"){
    if(s16===0||s16===8)drum(t,.85,false);
    if(s16===6||s16===14)drum(t,.55,false);
    if(s16===4||s16===12)woodblock(t,.7);
    if(s16===7||s16===15)woodblock(t,.3);
    if(s16%4===2)noiseHit(t,.05,.05,bus.drum,"highpass",6800,.7);
  }else if(st==="boss"){
    if([0,3,6,8,11,14].indexOf(s16)>=0)drum(t,s16%8===0?1:.72,true,bus.boss);
    if(s16%2===0)woodblock(t,s16%4===0?.65:.4);
    if(s16%2===1)noiseHit(t,.04,.045,bus.drum,"highpass",7200,.7);
    if(s16===0&&bar%4===0)gong(t,.5);
  }else if(st==="victory"){
    if(s16===0)drum(t,.6,false);
    if(s16===8)woodblock(t,.5);
  }
}
function scheduler(){
  if(!ctx)return;
  if(nextTime<ctx.currentTime-.3)nextTime=ctx.currentTime+.06; /* 分頁切回後重新對齊 */
  while(nextTime<ctx.currentTime+.22){
    scheduleStep(step,nextTime);step++;nextTime+=STEP;
  }
}
/* ---------- 狀態判定與交叉淡入 ---------- */
function desiredState(){
  if(overrideState&&nowS()<overrideUntil)return overrideState;
  overrideState=null;
  var playing=document.body.classList.contains("playing");
  if(!playing||typeof G==="undefined"||!G)return "menu";
  if(G.dead)return "defeat";
  if(nowS()<victoryUntil)return "victory";
  if(G.waveState==="fighting"){
    var bossAlive=G.enemies&&G.enemies.some(function(e){return e.hp>0&&e.boss;});
    return (bossAlive||(G.wave>0&&G.wave%3===0))?"boss":"battle";
  }
  return "explore"; /* intro / advance（清段後推進）/ lab */
}
function applyGains(fast){
  if(!ctx||!master)return;
  var t=ctx.currentTime,tau=fast?.12:.5;
  var duck=(typeof modalOpen!=="undefined"&&modalOpen)||(typeof G!=="undefined"&&G&&G.paused)||document.hidden;
  master.gain.setTargetAtTime(musOn?musVol*.62*(duck?.34:1):0,t,tau);
  var L=LAYERS[state]||LAYERS.explore;
  var inten=.68+.32*intensity;
  bus.mel.gain.setTargetAtTime(L.mel,t,tau);
  bus.drum.gain.setTargetAtTime(L.drum*inten,t,tau);
  bus.pipa.gain.setTargetAtTime(L.pipa*inten,t,tau);
  bus.boss.gain.setTargetAtTime(L.boss,t,tau);
  if(droneGain)droneGain.gain.setTargetAtTime(state==="boss"?.16:0,t,.7);
}
function setState(next,sting){
  if(next===state)return;
  var prev=state;state=next;applyGains(false);syncPanel();
  if(!ctx||!started)return;
  var t=ctx.currentTime+.03;
  if(next==="boss")gong(t,.85);                       /* 高手現身：一記鑼 */
  if(next==="victory"&&sting!==false)victorySting(t);
  if(next==="defeat")defeatSting(t);
  if(prev==="boss"&&next==="battle")gong(t,.4,bus.sting);
}
function victorySting(t){
  for(var i=0;i<10;i++)drum(t+i*.075,.25+i*.055,false,bus.sting); /* 鼓滾奏 */
  [62,65,67,69,72,74,77,81].forEach(function(m,i){               /* 古箏刮奏上行 */
    pluck(m,t+.1+i*.07,.34,bus.sting);});
  flute(74,t+.78,STEP*10,.32);
  drum(t+.82,.9,true,bus.sting);gong(t+.82,.45,bus.sting);
}
function defeatSting(t){
  drum(t,.5,true,bus.sting);
  [69,65,62].forEach(function(m,i){
    setTimeout(function(){if(ctx&&musOn)flute(m,ctx.currentTime+.02,1.5,.26);},i*620);});
  pluck(38,t+.1,.45,bus.sting);
}
var prevPlaying=false;
function poll(){
  var playingNow=document.body.classList.contains("playing");
  if(playingNow&&!prevPlaying)overrideState=null; /* 試聽不帶進正式戰鬥 */
  prevPlaying=playingNow;
  /* 清段偵測：fighting→advance 觸發勝利樂句；Boss 倒下（小怪未清）只敲鑼刮奏 */
  if(typeof G!=="undefined"&&G&&document.body.classList.contains("playing")){
    if(prevWaveState==="fighting"&&G.waveState==="advance"&&!G.dead)
      victoryUntil=nowS()+5.4;
    var bossAlive=!!(G.enemies&&G.enemies.some(function(e){return e.hp>0&&e.boss;}));
    if(prevBossAlive&&!bossAlive&&G.waveState==="fighting"&&ctx&&started&&musOn){
      var t=ctx.currentTime+.03;gong(t,.55,bus.sting);
      [62,69,74].forEach(function(m,i){pluck(m,t+.08+i*.09,.3,bus.sting);});
    }
    prevBossAlive=bossAlive;prevWaveState=G.waveState;
    var alive=G.enemies?G.enemies.filter(function(e){return e.hp>0;}).length:0;
    intensity=Math.max(0,Math.min(1,alive/6*.7+Math.min(1,(G.combo||0)/24)*.3));
  }else{prevWaveState=null;prevBossAlive=false;intensity=0;}
  setState(desiredState());
  applyGains(false);
  if(typeof SFX_MASTER!=="undefined"&&SFX_MASTER&&Math.abs(SFX_MASTER.gain.value-sfxVol)>.01)
    SFX_MASTER.gain.setTargetAtTime(sfxVol,ctx?ctx.currentTime:0,.05);
}
/* ---------- 啟動（首次互動） ---------- */
function startMusic(){
  if(!musOn)return;
  if(!ensureCtx())return;
  if(ctx.state==="suspended")ctx.resume();
  if(!started){
    started=true;step=0;nextTime=ctx.currentTime+.08;patternState=state;
    timer=setInterval(scheduler,42);scheduler();
    setInterval(poll,260);poll();
  }
  applyGains(true);
}
addEventListener("pointerdown",function(){startMusic();},{passive:true});
addEventListener("keydown",function(e){
  if(e.altKey&&(e.code==="KeyM")){e.preventDefault();toggleMusic();return;}
  startMusic();
});
document.addEventListener("visibilitychange",function(){applyGains(true);});
/* ---------- 控制面板 UI ---------- */
var css=document.createElement("style");
css.textContent=
"#musicPanel{position:fixed;right:76px;top:calc(118px + env(safe-area-inset-top,0px));z-index:60;width:min(268px,calc(100vw - 96px));"+
"background:rgba(24,28,24,.94);border:1.5px solid rgba(168,124,47,.75);border-radius:10px;color:#efe4cb;padding:14px 16px;"+
"box-shadow:0 18px 44px rgba(0,0,0,.5);display:none;font-size:13px;line-height:1.6}"+
"#musicPanel.open{display:block}"+
"body:not(.playing) #musicPanel{top:auto;bottom:calc(84px + var(--bottom-pad));right:16px}"+
"#musicPanel h4{margin:0 0 2px;font-family:'Ma Shan Zheng',serif;font-size:22px;letter-spacing:.14em;color:#f3d9a4}"+
"#musicNow{color:#a8d8c8;font-weight:700;margin-bottom:10px}"+
"#musicPanel label{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:8px 0;font-weight:700}"+
"#musicPanel input[type=range]{flex:1;accent-color:#b3392b;min-height:28px}"+
".mus-row{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0 4px}"+
".mus-chip{border:1px solid rgba(239,228,203,.45);background:rgba(239,228,203,.08);color:#efe4cb;"+
"border-radius:6px;padding:6px 11px;font-size:13px;font-weight:700;min-height:36px}"+
".mus-chip.on{background:#b3392b;border-color:#8c2a20;color:#f9efdb}"+
"#musicPanel .mus-note{color:#c9bfa4;font-size:12px;margin-top:8px}"+
"#sideBtns{max-height:calc(100dvh - 150px);overflow-y:auto;scrollbar-width:none}"+
"#sideBtns::-webkit-scrollbar{display:none}"+
".mus-hud-btn{pointer-events:auto;margin-top:6px;border:1px solid rgba(168,124,47,.8);background:rgba(24,28,24,.88);color:#efe4cb;border-radius:999px;padding:5px 13px;font-size:13px;font-weight:700;min-height:34px}"+
".mus-hud-btn .ic{font-family:'Ma Shan Zheng',serif;color:#f3d9a4;margin-right:5px;font-size:16px}"+
".start-bar{flex-wrap:wrap}"+
"@media (max-width:640px){.start-bar{gap:7px;padding-left:10px;padding-right:10px}"+
".start-bar .btn{padding:9px 12px;font-size:14px;letter-spacing:.04em;white-space:nowrap}"+
".start-bar .btn.primary{order:-1;flex:1 1 100%;padding:12px 20px;font-size:18px}"+
"#selectScreen{padding-bottom:calc(196px + var(--bottom-pad))}}";
document.head.appendChild(css);
var panel=document.createElement("div");
panel.id="musicPanel";panel.setAttribute("role","dialog");panel.setAttribute("aria-label","配樂控制");
panel.innerHTML=
'<h4>配 樂</h4><div id="musicNow">♪ '+TITLES.menu+'</div>'+
'<label>配樂音量 <input type="range" id="musVol" min="0" max="100" value="80" aria-label="配樂音量"></label>'+
'<label>音效音量 <input type="range" id="sfxVol" min="0" max="100" value="50" aria-label="音效音量"></label>'+
'<div class="mus-row"><button class="mus-chip on" id="musToggle">配樂：開</button>'+
'<button class="mus-chip on" id="sfxToggle">音效：開</button></div>'+
'<div class="mus-row" aria-label="試聽配樂狀態">'+
'<button class="mus-chip" data-preview="explore">試聽·探索</button>'+
'<button class="mus-chip" data-preview="battle">試聽·戰鬥</button>'+
'<button class="mus-chip" data-preview="boss">試聽·Boss</button>'+
'<button class="mus-chip" data-preview="victory">試聽·勝利</button></div>'+
'<div class="mus-note">古箏 · 笛 · 琵琶 · 鼓，依戰況自動分層切換。Alt+M 開關配樂。</div>';
document.body.appendChild(panel);
function syncPanel(){
  var now=$("#musicNow");if(now)now.textContent="♪ "+(TITLES[state]||state)+(started?"":"（點擊畫面後啟動）");
  var mt=$("#musToggle");if(mt){mt.textContent="配樂："+(musOn?"開":"靜音");mt.classList.toggle("on",musOn);}
  var st=$("#sfxToggle");
  if(st&&typeof SFX_ON!=="undefined"){st.textContent="音效："+(SFX_ON?"開":"靜音");st.classList.toggle("on",!!SFX_ON);}
  var ic=$("#musicIc"),nm=$("#musicNm");
  if(ic)ic.textContent=musOn?"樂":"靜";
  if(nm)nm.textContent=musOn?"配樂":"靜音";
  var sb=$("#musicBtnStart");if(sb)sb.textContent=musOn?"配樂":"配樂·靜音";
}
function toggleMusic(){
  musOn=!musOn;
  if(musOn)startMusic();else applyGains(true);
  syncPanel();
}
function togglePanel(force){
  panel.classList.toggle("open",typeof force==="boolean"?force:!panel.classList.contains("open"));
  syncPanel();
}
/* 遊戲內右上「樂」鈕（區域資訊下方，側欄已滿）＋選角畫面開始列「配樂」鈕 */
var side=$("#areaHud");
if(side&&!$("#musicBtn")){
  var b=document.createElement("button");
  b.className="mus-hud-btn";b.id="musicBtn";b.setAttribute("aria-label","配樂控制");
  b.innerHTML='<span class="ic" id="musicIc">樂</span><span id="musicNm">配樂</span>';
  b.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();startMusic();togglePanel();});
  side.appendChild(b);
}
var startBar=document.querySelector(".start-bar");
if(startBar&&!$("#musicBtnStart")){
  var sb2=document.createElement("button");
  sb2.type="button";sb2.className="btn";sb2.id="musicBtnStart";sb2.textContent="配樂";
  sb2.addEventListener("pointerdown",function(e){e.preventDefault();startMusic();togglePanel();});
  startBar.insertBefore(sb2,startBar.firstChild);
}
document.addEventListener("pointerdown",function(e){
  if(panel.classList.contains("open")&&!panel.contains(e.target)&&
     e.target.id!=="musicBtn"&&e.target.id!=="musicBtnStart"&&
     !(e.target.closest&&e.target.closest("#musicBtn,#musicBtnStart")))
    panel.classList.remove("open");
},{passive:true});
$("#musVol").addEventListener("input",function(e){musVol=e.target.value/100;if(musVol>0&&!musOn){musOn=true;startMusic();}applyGains(true);syncPanel();});
$("#sfxVol").addEventListener("input",function(e){sfxVol=e.target.value/100;
  if(typeof SFX_MASTER!=="undefined"&&SFX_MASTER)SFX_MASTER.gain.setTargetAtTime(sfxVol,ctx?ctx.currentTime:0,.03);});
$("#musToggle").addEventListener("click",toggleMusic);
$("#sfxToggle").addEventListener("click",function(){
  if(typeof SFX_ON==="undefined")return;
  SFX_ON=!SFX_ON;
  var ic=$("#soundIc"),nm=$("#soundNm");
  if(ic)ic.textContent=SFX_ON?"音":"靜";
  if(nm)nm.textContent=SFX_ON?"音效":"靜音";
  if(SFX_ON&&typeof sfxInit==="function"){sfxInit();if(typeof sfxUi==="function")sfxUi();}
  syncPanel();
});
panel.querySelectorAll("[data-preview]").forEach(function(btn){
  btn.addEventListener("click",function(){
    startMusic();
    overrideState=btn.dataset.preview;overrideUntil=nowS()+9;
    if(overrideState==="victory")victoryUntil=nowS()+5.4;
    setState(overrideState);
  });
});
/* 說明文字補一行（選角頁操作說明） */
var note=document.querySelector(".controls-note");
if(note&&note.textContent.indexOf("配樂")<0)
  note.innerHTML+="<br><b>配樂</b>：古箏、笛、琵琶與鼓依探索／戰鬥／Boss／勝利自動分層切換，右上「樂」或開始列「配樂」可調音量、靜音與試聽（Alt+M 開關）。";
syncPanel();
/* ---------- 驗證掛鉤 ---------- */
window.WUXIA_MUSIC={
  info:function(){return{on:musOn,vol:musVol,sfxVol:sfxVol,started:started,
    ctxState:ctx?ctx.state:null,state:state,patternState:patternState,
    step:step,bar:Math.floor(step/16)%8,intensity:+intensity.toFixed(2),
    notes:Object.assign({},noteCount),
    layers:ctx?{mel:+bus.mel.gain.value.toFixed(3),drum:+bus.drum.gain.value.toFixed(3),
      pipa:+bus.pipa.gain.value.toFixed(3),boss:+bus.boss.gain.value.toFixed(3),
      master:+master.gain.value.toFixed(3)}:null};},
  start:startMusic,toggle:toggleMusic,
  setVolume:function(v){musVol=Math.max(0,Math.min(1,v));applyGains(true);syncPanel();},
  preview:function(s){startMusic();overrideState=s;overrideUntil=nowS()+9;
    if(s==="victory")victoryUntil=nowS()+5.4;setState(s);},
  titles:TITLES
};
})();
