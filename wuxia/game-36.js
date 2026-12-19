/* ================= 配樂系統（程序化作曲 · 原創旋律） =================
   D 羽調五聲音階（D F G A C），92 BPM 八小節循環，同一節奏格分層疊加：
   探索＝古箏（撥弦＋共鳴箱）＋竹笛（笛膜嗡鳴＋氣聲）＋二胡（弓壓滑音顫音）
   ＋古琴（散音/泛音/走手音）；戰鬥＝加戰鼓/鼓板＋琵琶輪指掃弦，古箏轉琶音；
   Boss＝加太鼓切分、低音持續音、鑼，笛子降八度；
   勝利＝古箏刮奏＋鼓滾奏收尾樂句，之後淡回探索；敗北＝笛子下行收束。
   狀態由遊戲進程自動判定（選角/推進=探索、交戰=戰鬥、高手戰=Boss、
   清段=勝利、倒下=敗北），層間增益交叉淡入、旋律在小節邊界切換，不斷拍。
   與音效共用同一個 AudioContext；首次互動後啟動（autoplay 政策）。
   音色：免費授權真錄音取樣（base64 內嵌 window.SAMPLE_ASSETS，五聲音階子集約 0.9MB，
   首次互動後懶載入，載入前/失敗時自動用下方物理合成 fallback）：
   古箏 XSXB-Band-Samples CC0、二胡 AliExpress Erhu（Karoryfer）CC0、
   竹笛 Hypnotriod「Flute Dizi C」CC0（高音域取樣降八度）、
   古琴 RafaelCaro 空弦 CC BY 4.0、琵琶以 FluidR3 三味線 CC BY 3.0
   替代（無乾淨免費琵琶單音取樣）。署名見配樂面板「音源署名」。
   探索/選角另有 Suno 生成配樂三首（assets/bgm/cloud-peak-*.mp3，
   112kbps、響度統一、剪尾，首次互動後懶載入串流）交叉淡入輪播；
   進戰鬥/Boss 淡出暫停、程序化取樣配樂接手，回探索續播；
   勝利播 Suno 短曲 victory.mp3（探索曲退後墊底，進戰鬥淡出）。
   Suno 曲載入失敗時自動回落程序化探索配樂。 */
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
 menu:   {mel:.6, drum:0,   pipa:0,   boss:0,erhu:.75,guqin:.9},
 explore:{mel:.82,drum:0,   pipa:0,   boss:0,erhu:.8, guqin:.8},
 battle: {mel:.7, drum:.8,  pipa:.55, boss:0,erhu:.32,guqin:.22},
 boss:   {mel:.66,drum:.95, pipa:.62, boss:1,erhu:.48,guqin:.18},
 victory:{mel:.88,drum:.22, pipa:.3,  boss:0,erhu:.75,guqin:.7},
 defeat: {mel:.48,drum:0,   pipa:0,   boss:0,erhu:.9, guqin:.85}
};
var musOn=true, musVol=.8, sfxVol=.5, started=false, ctx=null;
var master=null,bus={},droneGain=null,noiseBuf=null;
var state="menu",patternState="menu",step=0,nextTime=0,timer=null,intensity=0;
var victoryUntil=0,overrideState=null,overrideUntil=0,prevWaveState=null,prevBossAlive=false;
var noteCount={guzheng:0,flute:0,pipa:0,erhu:0,guqin:0,drum:0,taiko:0,gong:0};
var soloUntil=0,prevErhuMidi=null;
/* ---------- 取樣音源（懶載入，合成 fallback） ----------
   manifest：樂器→{取樣音高 midi: 微調 cents}，資料 window.SAMPLE_ASSETS["<樂器>_<midi>"]（base64 data URI）
   （mono、響度正規化；二胡/古琴已離線延音，竹笛為高音域取樣降八度用）。
   排程器不變：voice 函式先試取樣（最近音高＋playbackRate 移調），
   未載入/失敗/超出移調範圍時回落到原物理合成。 */
var SAMPLE_MANIFEST={
 guzheng:{38:39,43:10,45:-21,50:-5,53:-4,55:-3,57:-9,60:-9,62:8,65:29,67:4,72:8,74:2},
 erhu:{62:0,65:0,67:0,69:0},
 pipa:{50:0,53:0,55:0,57:0,60:0,62:0,65:0,67:0,69:0,72:0,74:0,77:0,79:0,81:0},
 guqin:{36:0,38:0,41:0,43:0,45:0,48:0,50:0},
 flute:{77:0,79:0,81:0,84:0,86:0,88:0}
};
var SAMPLE_GAIN={guzheng:1.15,pipa:1.3,guqin:1.35,erhu:2.1,flute:1.45};
var sampleBuf={},sampleState="idle",sampleLoaded=0,sampleTotal=0;
Object.keys(SAMPLE_MANIFEST).forEach(function(k){
  sampleBuf[k]={};sampleTotal+=Object.keys(SAMPLE_MANIFEST[k]).length;});
function decodeEmbeddedSample(key){ /* base64 data URI → ArrayBuffer（失敗 reject，走合成 fallback） */
  return new Promise(function(resolve,reject){
    try{
      var uri=(window.SAMPLE_ASSETS||{})[key];
      if(!uri)throw new Error("missing sample "+key);
      var comma=uri.indexOf(",");
      var bin=atob(comma>=0?uri.slice(comma+1):uri);
      var bytes=new Uint8Array(bin.length);
      for(var j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j);
      resolve(bytes.buffer);
    }catch(e){reject(e);}
  });
}
var sampleScriptPromise=null,sampleRetryAt=0;
function loadSampleScript(){ /* sample lazy v1：取樣檔首次互動才載，不擋啟動 */
  if(window.SAMPLE_ASSETS)return Promise.resolve();
  if(sampleScriptPromise)return sampleScriptPromise;
  sampleScriptPromise=new Promise(function(resolve,reject){
    var s=document.createElement("script"),done=false;
    function fail(msg){if(done)return;done=true;clearTimeout(timer);
      sampleScriptPromise=null;reject(new Error(msg));}
    var timer=setTimeout(function(){fail("sample script timeout");},20000);
    s.src="game-35.js";
    s.onload=function(){
      if(done)return; /* 逾時後才到：SAMPLE_ASSETS 已填，下次呼叫直接命中 */
      if(window.SAMPLE_ASSETS){done=true;clearTimeout(timer);resolve();}
      else fail("sample script empty");};
    s.onerror=function(){fail("sample script load failed");};
    document.head.appendChild(s);
  });
  return sampleScriptPromise;
}
function loadSamples(){
  if(!ctx)return;
  if(sampleState==="failed"&&Date.now()>=sampleRetryAt)sampleState="idle";
  if(sampleState!=="idle")return;
  sampleState="loading";syncPanel();
  loadSampleScript().then(decodeSamples).catch(function(){
    sampleState="failed";sampleRetryAt=Date.now()+30000;syncPanel();});
}
function decodeSamples(){
  var jobs=[];
  ["guzheng","flute","erhu","pipa","guqin"].forEach(function(inst){
    Object.keys(SAMPLE_MANIFEST[inst]).forEach(function(m){
      jobs.push([inst,+m]);});});
  var i=0;
  function next(){ /* 逐檔載入，避免與遊戲資源搶頻寬 */
    if(i>=jobs.length){sampleState=sampleLoaded?"ready":"failed";
      if(!sampleLoaded)sampleRetryAt=Date.now()+30000;
      window.SAMPLE_ASSETS=null; /* 解碼完釋放 base64 字串 */
      syncPanel();return;}
    var inst=jobs[i][0],m=jobs[i][1];i++;
    decodeEmbeddedSample(inst+"_"+m)
    .then(function(ab){return ctx.decodeAudioData(ab);})
    .then(function(buf){sampleBuf[inst][m]=buf;sampleLoaded++;
      if(sampleLoaded===1||sampleLoaded%8===0)syncPanel();next();})
    .catch(function(){next();});
  }
  next();next();next(); /* 三路並行 */
}
function nearestSample(inst,midi,maxShift){
  var best=null,bd=1e9;
  Object.keys(sampleBuf[inst]||{}).forEach(function(k){
    var d=Math.abs(+k-midi);if(d<bd){bd=d;best=+k;}});
  return (best!==null&&bd<=maxShift)?best:null;
}
/* 取樣 voice：回傳 true 表示已發聲。opts: dur(秒,持續音包絡)、
   bendFrom/bendTime(滑入 cents)、vib(揉弦顫音)、fromMidi(二胡滑音)、
   dark(低通 Hz)、attack。 */
function sampleVoice(inst,midi,t,vel,dest,opts){
  opts=opts||{};
  var target=midi,dark=opts.dark||0;
  if(inst==="flute"){ /* 取樣在高音域，降八度演奏；Boss 低八度改同音高＋暗化 */
    if(target<62){target+=12;dark=dark||1900;}
    var fm=nearestSample(inst,target+12,3);
    if(fm===null)return false;
    return playSample(inst,fm,target,t,vel,dest,opts,dark);
  }
  if(inst==="erhu"&&target<57){target+=12;dark=dark||2100; /* Boss 低吟同理 */
    if(opts.fromMidi)opts.fromMidi+=12;}
  var maxShift=inst==="guzheng"?12:inst==="guqin"?7:inst==="erhu"?5:3;
  var sm=nearestSample(inst,target,maxShift);
  if(sm===null)return false;
  return playSample(inst,sm,target,t,vel,dest,opts,dark);
}
function playSample(inst,sm,target,t,vel,dest,opts,dark){
  var buf=sampleBuf[inst][sm];if(!buf)return false;
  var tune=(SAMPLE_MANIFEST[inst][sm]||0);
  var rate=Math.pow(2,(target-sm)/12+tune/1200);
  var src=ctx.createBufferSource();src.buffer=buf;
  var g=ctx.createGain(),peak=vel*(SAMPLE_GAIN[inst]||1);
  var dur=opts.dur||0;
  if(dur>0){ /* 持續音（二胡/竹笛）：起音—保持—收音包絡 */
    var atk=opts.attack||.1,rel=Math.min(.22,dur*.4);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(peak,t+atk);
    g.gain.setValueAtTime(peak,Math.max(t+atk,t+dur-rel));
    g.gain.linearRampToValueAtTime(0,t+dur+.03);
  }else{
    g.gain.setValueAtTime(peak,t);
  }
  if(opts.fromMidi&&opts.fromMidi!==target){ /* 二胡滑音 */
    src.playbackRate.setValueAtTime(
      rate*Math.pow(2,(opts.fromMidi-target)/12),t);
    src.playbackRate.exponentialRampToValueAtTime(
      rate,t+Math.min(.32,(dur||.6)*.42));
  }else if(opts.bendFrom){ /* 古琴走手/古箏按弦滑入 */
    src.playbackRate.setValueAtTime(
      rate*Math.pow(2,opts.bendFrom/1200),t);
    src.playbackRate.exponentialRampToValueAtTime(
      rate,t+(opts.bendTime||.5));
  }else{
    src.playbackRate.setValueAtTime(rate,t);
  }
  if(opts.vib||inst==="erhu"||inst==="flute"){ /* 揉弦/顫音延遲漸入 */
    var lfo=ctx.createOscillator();
    lfo.frequency.value=inst==="flute"?5.4:5.6;
    var lg=ctx.createGain();lg.gain.setValueAtTime(0,t);
    lg.gain.linearRampToValueAtTime(rate*(inst==="flute"?.006:.007),
      t+Math.min(.9,(dur||2)*.75));
    lfo.connect(lg);lg.connect(src.playbackRate);
    lfo.start(t);lfo.stop(t+(dur||3)+.1);
  }
  var node=g;
  if(dark){var lp=ctx.createBiquadFilter();lp.type="lowpass";
    lp.frequency.value=dark;node.connect(lp);node=lp;}
  if(ctx.createStereoPanner){var pan=ctx.createStereoPanner();
    pan.pan.value=Math.max(-.3,Math.min(.3,(target-62)/40))*
      (inst==="pipa"?-1:1);
    node.connect(pan);node=pan;}
  node.connect(dest);
  src.connect(g);
  var playLen=dur>0?dur+.15:buf.duration/rate+.05;
  src.start(t);src.stop(t+Math.min(playLen,buf.duration/rate+.05));
  return true;
}
function $(s){return document.querySelector(s);}
function midiHz(m){return 440*Math.pow(2,(m-69)/12);}
function nowS(){return performance.now()/1000;}

/* ---------- Suno 探索配樂輪播（懶載入串流＋交叉淡入） ----------
   兩顆 <audio> 交替：當前曲近尾（xfade 秒）時下一首淡入、當前淡出，
   三首循環即無縫輪播（原曲非 loop 剪輯，故以輪播銜接取代硬循環點）。
   經 MediaElementSource→各自增益→sunoGain（狀態淡入/暫停）→sunoDuck
   （獨奏試聽退後）→master（總音量/靜音/面板 duck 一併生效）。 */
var SUNO_TRACKS=[
 {src:null,parts:[0,2],title:"雲峰之旅 · 其一",end:159.4,xfade:5},
 {src:null,parts:[2,5],title:"雲峰之旅 · 其二",end:183.9,xfade:6},
 {src:null,parts:[5,8],title:"雲峰之旅 · 其三",end:201.2,xfade:5}];
var SUNO_VICTORY={src:null,parts:[8,9],title:"凱旋短曲"};
/* ---------- BGM 分片逐曲懶載入（Pages 版） ----------
   bgm-01..09.js 不再同步載入（原合計約 10.5MB 擋啟動）；
   每首只在需要時動態載自己的分片（其一 2 片、其二/其三各 3 片、
   勝利 1 片），分片以索引寫入 window.BGM_PARTS，可平行載。 */
var bgmPartPromises={};
function bgmLoadPart(i){
  if(window.BGM_PARTS&&typeof window.BGM_PARTS[i]==="string")
    return Promise.resolve();
  if(bgmPartPromises[i])return bgmPartPromises[i];
  bgmPartPromises[i]=new Promise(function(resolve,reject){
    var s=document.createElement("script"),done=false;
    function fail(msg){if(done)return;done=true;clearTimeout(timer);
      delete bgmPartPromises[i];reject(new Error(msg));}
    var timer=setTimeout(function(){fail("bgm part "+i+" timeout");},20000);
    s.src="bgm-"+(i+1<10?"0":"")+(i+1)+".js";
    s.onload=function(){
      if(done)return; /* 逾時後才到：BGM_PARTS 已填，下次呼叫直接命中 */
      if(window.BGM_PARTS&&typeof window.BGM_PARTS[i]==="string"){
        done=true;clearTimeout(timer);resolve();}
      else fail("bgm part "+i+" empty");};
    s.onerror=function(){fail("bgm part "+i+" load failed");};
    document.head.appendChild(s);
  });
  return bgmPartPromises[i];
}
function bgmTrackSrc(track){ /* 回傳 Promise<data URI|null>，失敗不拋 */
  if(track.src)return Promise.resolve(track.src);
  if(track._loading)return track._loading;
  var jobs=[];
  for(var i=track.parts[0];i<track.parts[1];i++)jobs.push(bgmLoadPart(i));
  track._loading=Promise.all(jobs).then(function(){
    track.src="data:audio/mpeg;base64,"+
      window.BGM_PARTS.slice(track.parts[0],track.parts[1]).join("");
    return track.src;
  }).catch(function(){track._loading=null;return null;});
  return track._loading;
}
function sunoEnsureSrc(el,track){ /* 確保 el 已掛上該曲 src；回傳 Promise<boolean> */
  return bgmTrackSrc(track).then(function(src){
    if(!src)return false;
    if(el.getAttribute("src")!==src){el.src=src;el.preload="auto";el.load();}
    return true;
  });
}

/* BGM robustness v1：分片逾時/空片清快取、失敗退回程序化不重疊、
   手勢重試、切歌/勝利曲 play 失敗復原、iOS 元素解鎖緩解、ended 安全網 */
var sunoGain=null,sunoDuck=null,sunoEls=[],sunoCur=0,sunoActive=0,
    sunoReady=false,sunoFailed=false,sunoFading=false,sunoWanted=false,
    sunoPauseTimer=null,vicEl=null,vicGain=null,vicReady=false,vicPlaying=false,
    sunoBroken=false,vicBroken=false,sunoUnlocked=false;
function sunoMakeEl(track){
  var el=new Audio();el.preload="none";if(track.src)el.src=track.src;
  el.addEventListener("error",function(){
    if(el===sunoEls[sunoActive]&&!sunoReady){
      sunoFailed=true;sunoApplyState(1.2);syncPanel();}});
  el.addEventListener("canplay",function(){
    if(el===sunoEls[sunoActive]){sunoReady=true;syncPanel();}});
  el.addEventListener("ended",function(){ /* 安全網：近尾 tick 未及時切歌時
      先讓程序化層回來（sunoReady=false），tick 之後仍會嘗試切下一首 */
    if(el===sunoEls[sunoActive]&&!sunoFading){sunoReady=false;syncPanel();}});
  return el;
}
function sunoInit(){ /* ensureCtx 後呼叫：建增益圖與播放器（尚不載入音檔） */
  if(sunoGain||!ctx)return;
  sunoDuck=ctx.createGain();sunoDuck.gain.value=1;sunoDuck.connect(master);
  sunoGain=ctx.createGain();sunoGain.gain.value=0;sunoGain.connect(sunoDuck);
  for(var i=0;i<2;i++){
    var el=sunoMakeEl(SUNO_TRACKS[(sunoCur+i)%SUNO_TRACKS.length]);
    var g=ctx.createGain();g.gain.value=i===0?1:0;
    try{ctx.createMediaElementSource(el).connect(g);}
    catch(e){sunoFailed=true;sunoBroken=true;}
    g.connect(sunoGain);
    sunoEls.push(el);el._gain=g;
  }
  vicEl=new Audio();vicEl.preload="none";if(SUNO_VICTORY.src)vicEl.src=SUNO_VICTORY.src;
  vicGain=ctx.createGain();vicGain.gain.value=0;vicGain.connect(sunoDuck);
  try{ctx.createMediaElementSource(vicEl).connect(vicGain);}
  catch(e){vicBroken=true;} /* 接不上就別播，免得繞過 master 直出 */
  vicEl.addEventListener("canplay",function(){vicReady=true;});
  vicEl.addEventListener("error",function(){vicFail();});
  vicEl.addEventListener("ended",function(){vicPlaying=false;sunoApplyState(2.2);syncPanel();});
}
function sunoUnlock(){ /* iOS Safari 每顆 <audio> 需各自在手勢內 play 過才准播；
   首次手勢對暫停中的輪播/勝利元素 play+pause 解鎖。只是緩解、非保證，
   仍需真機驗證；已在播的不碰，解鎖完成時若已是該播的狀態也不 pause 打斷 */
  if(sunoUnlocked||!sunoEls.length)return;sunoUnlocked=true;
  sunoEls.concat(vicEl?[vicEl]:[]).forEach(function(el){
    if(!el.paused)return;
    try{var p=el.play();
      if(p&&p.then)p.then(function(){
        var keep=(el===sunoEls[sunoActive]&&sunoWanted)||(el===vicEl&&vicPlaying);
        if(!keep)el.pause();},function(){});
    }catch(e){}
  });
}
function sunoLoad(){ /* 互動後：只載當前曲分片，勝利短曲隨後背景預載 */
  if(!sunoEls.length||sunoBroken)return;
  sunoUnlock();
  if(sunoFailed)sunoFailed=false; /* 只在手勢觸發時重試一次：暫時性失敗不永久鎖死 */
  var el=sunoEls[sunoActive];
  sunoEnsureSrc(el,SUNO_TRACKS[sunoCur]).then(function(ok){
    if(!ok){sunoFailed=true;sunoApplyState(1.2);syncPanel();return;}
    if(sunoWanted&&musOn&&el.paused){var p=el.play();if(p&&p.catch)p.catch(function(){});}
    if(vicEl&&!vicBroken)sunoEnsureSrc(vicEl,SUNO_VICTORY);
  });
}
function sunoPreloadNext(){
  var nx=sunoEls[1-sunoActive];if(!nx)return;
  sunoEnsureSrc(nx,SUNO_TRACKS[(sunoCur+1)%SUNO_TRACKS.length]);
}
function sunoRampGain(node,to,dur){
  if(!node||!ctx)return;var t=ctx.currentTime;
  node.gain.cancelScheduledValues(t);
  node.gain.setValueAtTime(node.gain.value,t);
  node.gain.linearRampToValueAtTime(to,t+dur);
}
function sunoAudibleState(){return state==="menu"||state==="explore"||state==="victory";}
function sunoApplyState(fadeDur){ /* 依配樂狀態淡入/淡出/暫停輪播 */
  if(!sunoGain)return;
  var want=sunoAudibleState()&&musOn&&started&&!sunoFailed&&!sunoBroken;
  sunoWanted=want;
  if(sunoPauseTimer){clearTimeout(sunoPauseTimer);sunoPauseTimer=null;}
  if(want){
    var el=sunoEls[sunoActive];
    /* src 未到齊不 play（到齊後 sunoLoad 補播），免得空元素 play 卡住/報錯 */
    if(el&&el.paused&&SUNO_TRACKS[sunoCur].src){
      var p=el.play();if(p&&p.catch)p.catch(function(){});}
    sunoRampGain(sunoGain,vicPlaying?.16:.52,fadeDur||2);
  }else{
    sunoRampGain(sunoGain,0,Math.min(fadeDur||1.4,1.6));
    sunoPauseTimer=setTimeout(function(){
      if(!sunoWanted)sunoEls.forEach(function(e){e.pause();});
    },1700);
  }
}
function sunoNext(manual){ /* 交叉淡入下一首（手動切歌淡入較短） */
  if(sunoFading||!sunoEls.length||sunoFailed||sunoBroken)return;
  var from=sunoEls[sunoActive],to=sunoEls[1-sunoActive];
  var nextCur=(sunoCur+1)%SUNO_TRACKS.length;
  sunoFading=true; /* 等分片期間防重入，當前曲續播不中斷 */
  sunoEnsureSrc(to,SUNO_TRACKS[nextCur]).then(function(ok){
    if(!ok){ /* 淡出當前曲讓程序化層接手，兩邊不重疊；下次手勢可重試 */
      sunoFading=false;sunoFailed=true;sunoApplyState(1.4);syncPanel();return;}
    if(!sunoWanted||!musOn||sunoFailed){ /* 等分片期間已進戰鬥/靜音：
        src 留作預載，不切歌、不播、不推進 sunoCur */
      sunoFading=false;return;}
    sunoCur=nextCur;
    try{to.currentTime=0;}catch(e){}
    var dur=manual?2.2:SUNO_TRACKS[(sunoCur+SUNO_TRACKS.length-1)%SUNO_TRACKS.length].xfade;
    var playFailed=false;
    var p=to.play();
    if(p&&p.catch)p.catch(function(){ /* 新曲播不出：程序化層回來，舊曲續播 */
      playFailed=true;sunoReady=false;
      sunoRampGain(to._gain,0,.5);sunoRampGain(from._gain,1,.5);
      if(sunoWanted&&musOn&&from.paused){
        var q=from.play();if(q&&q.catch)q.catch(function(){});}
      syncPanel();});
    sunoRampGain(to._gain,1,dur);sunoRampGain(from._gain,0,dur);
    sunoActive=1-sunoActive;sunoReady=true;
    setTimeout(function(){
      if(!playFailed){from.pause();try{from.currentTime=0;}catch(e){}}
      sunoFading=false;},dur*1000+150);
    syncPanel();
  });
}
function sunoTick(){ /* poll 呼叫：近尾自動輪播；意外停播時自救 */
  if(!sunoWanted||sunoFading||!sunoEls.length)return;
  var el=sunoEls[sunoActive],tr=SUNO_TRACKS[sunoCur];
  if(!tr.src)return; /* 分片載入中，程序化配樂先頂 */
  if(el.paused&&!el.ended){var p=el.play();if(p&&p.catch)p.catch(function(){});return;}
  if(el.currentTime>=tr.end-45)sunoPreloadNext();
  if(el.currentTime>=tr.end-tr.xfade)sunoNext(false);
}
function vicFail(){ /* 勝利曲播不出：清 vicPlaying、增益歸零、探索曲回全量 */
  vicPlaying=false;sunoRampGain(vicGain,0,.5);sunoApplyState(1.2);syncPanel();
}
function vicPlay(){
  if(!vicEl||vicBroken||sunoFailed)return false;
  if(!SUNO_VICTORY.src){ /* 分片未到：先佔位防重複 sting，到齊再播 */
    vicPlaying=true;sunoRampGain(vicGain,.62,.5);
    sunoEnsureSrc(vicEl,SUNO_VICTORY).then(function(ok){
      if(ok&&vicPlaying){try{vicEl.currentTime=0;}catch(e){}
        var p=vicEl.play();if(p&&p.catch)p.catch(function(){vicFail();});}
      else if(!ok){vicFail();}
    });
    sunoApplyState(1.2);syncPanel();return true;
  }
  try{vicEl.currentTime=0;}catch(e){}
  vicPlaying=true;sunoRampGain(vicGain,.62,.5);
  var p=vicEl.play();if(p&&p.catch)p.catch(function(){vicFail();});
  sunoApplyState(1.2);syncPanel();return true;
}
function vicStop(fade){
  if(!vicPlaying)return;vicPlaying=false;
  sunoRampGain(vicGain,0,fade||1);
  setTimeout(function(){if(!vicPlaying)vicEl.pause();},(fade||1)*1000+120);
}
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
    [["mel",.34],["drum",.1],["pipa",.3],["boss",.16],["sting",.4],["erhu",.4],["guqin",.48],["solo",.42]].forEach(function(pair){
      var g=ctx.createGain();g.gain.value=0;g.connect(master);
      var send=ctx.createGain();send.gain.value=pair[1];g.connect(send);send.connect(verb);
      bus[pair[0]]=g;
    });
    bus.sting.gain.value=1;bus.solo.gain.value=1;
    /* Boss 低音持續音：D2＋A2，增益隨 Boss 層淡入淡出 */
    droneGain=ctx.createGain();droneGain.gain.value=0;
    var lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=320;
    droneGain.connect(lp);lp.connect(bus.boss);
    [[38,"sine",.5],[45,"triangle",.22],[50,"sine",.12]].forEach(function(o){
      var osc=ctx.createOscillator();osc.type=o[1];osc.frequency.value=midiHz(o[0]);
      var og=ctx.createGain();og.gain.value=o[2];osc.connect(og);og.connect(droneGain);osc.start();
    });
    sunoInit();
    return true;
  }catch(e){return false;}
}
/* ---------- 撥弦物理模型：古箏 / 琵琶 / 古琴 ----------
   Karplus-Strong 弦振動＋撥弦位置梳狀濾波（決定泛音缺口，撥點越靠
   琴碼越亮越脆）＋指甲/義甲起音瞬態＋共鳴箱峰值濾波組（面板共振
   頻率依樂器不同）＋依音高微立體聲定位。古箏餘韻長、箱體低頻厚；
   琵琶梨形小箱體中高頻鼻音、衰減快；古琴最暗最沉、餘韻最長。 */
var ksCache={};
var PLUCK_SPEC={
 guzheng:{dur:4.6,t60:5.5,blend:.3,roll:1.5,pick:.17,pickGain:.55,
   peaks:[[196,1.1,4.5],[392,1.6,3.2],[587,2.1,2.2],[932,2.6,1.6]],lp:5400,nail:2600,nailGain:.16},
 pipa:{dur:2.0,t60:5.2,blend:.35,roll:1.15,pick:.11,pickGain:.72,
   peaks:[[740,1.7,5],[1180,2.2,4],[2140,3,2.4]],lp:7000,hp:360,nail:1900,nailGain:.22},
 guqin:{dur:7.6,t60:9.0,blend:.45,roll:1.9,pick:.26,pickGain:.42,
   peaks:[[98,1.2,4],[196,1.8,3],[330,2.4,1.8]],lp:1900,nail:1200,nailGain:.1}
};
function ksBuffer(midi,kind){
  var key=kind+":"+midi;if(ksCache[key])return ksCache[key];
  var sp=PLUCK_SPEC[kind]||PLUCK_SPEC.guzheng;
  var sr=ctx.sampleRate,f=midiHz(midi),N=Math.max(2,Math.round(sr/f));
  var len=Math.floor(sr*sp.dur);
  var buf=ctx.createBuffer(1,len,sr),out=buf.getChannelData(0);
  /* 激勵：撥弦泛音列（振幅隨泛音次數衰減，roll 越小越亮）＋少量
     義甲噪聲。純噪聲激勵基頻太弱、聽感薄而假，故以泛音列塑形。 */
  var raw=new Float32Array(N),lp=0,phases=[];
  for(var h=0;h<24;h++)phases.push(Math.random()*6.283);
  for(var i=0;i<N;i++){
    var v=0;
    for(var h2=0;h2<24;h2++)
      v+=Math.sin(6.283*(h2+1)*i/N+phases[h2])/Math.pow(h2+1,sp.roll);
    lp+=.25*((Math.random()*2-1)-lp);
    raw[i]=v+.18*lp;}
  /* 撥弦位置梳狀濾波：抑制撥點整數倍泛音，是撥弦樂器辨識度來源 */
  var pick=Math.max(1,Math.round(N*sp.pick));
  for(var i2=0;i2<N;i2++)out[i2]=raw[i2]-sp.pickGain*raw[(i2-pick+N)%N];
  /* 弦振動迴路：低通混合使高泛音先衰減（真弦行為）；低音弦餘韻更長 */
  var t60=sp.t60*Math.max(.55,Math.min(1.5,Math.sqrt(261/f)));
  var damp=Math.pow(10,-3/(f*t60));
  for(var j=N;j<len;j++){
    var a=out[j-N],b=j-N-1>=0?out[j-N-1]:a;
    out[j]=damp*((1-sp.blend)*a+sp.blend*b);
  }
  var peak=0;for(var p=0;p<len;p++)peak=Math.max(peak,Math.abs(out[p]));
  if(peak>0)for(var q=0;q<len;q++)out[q]*=.92/peak;
  ksCache[key]=buf;return buf;
}
function bodyChain(kind,midi,dest){
  var sp=PLUCK_SPEC[kind]||PLUCK_SPEC.guzheng;
  var input=ctx.createGain(),node=input;
  if(sp.hp){var hp=ctx.createBiquadFilter();hp.type="highpass";
    hp.frequency.value=sp.hp;node.connect(hp);node=hp;}
  sp.peaks.forEach(function(pk){ /* 共鳴箱面板共振 */
    var flt=ctx.createBiquadFilter();flt.type="peaking";
    flt.frequency.value=pk[0];flt.Q.value=pk[1];flt.gain.value=pk[2];
    node.connect(flt);node=flt;});
  var lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=sp.lp;
  node.connect(lp);node=lp;
  var out=node;
  if(ctx.createStereoPanner){var pan=ctx.createStereoPanner();
    var pv=Math.max(-.3,Math.min(.3,(midi-62)/40));
    pan.pan.value=kind==="pipa"?-pv:pv;node.connect(pan);out=pan;}
  out.connect(dest);
  return{input:input,tail:out};
}
function pluck(midi,t,vel,dest,kind,opts){
  kind=kind||"guzheng";opts=opts||{};
  if(sampleVoice(kind,midi,t,vel,dest,opts)){
    noteCount[kind==="pipa"?"pipa":kind==="guqin"?"guqin":"guzheng"]++;
    return;
  }
  var sp=PLUCK_SPEC[kind]||PLUCK_SPEC.guzheng;
  var src=ctx.createBufferSource();src.buffer=ksBuffer(midi,kind);
  if(opts.bendFrom){ /* 按弦/走手音：起音滑入目標音 */
    src.playbackRate.setValueAtTime(Math.pow(2,opts.bendFrom/1200),t);
    src.playbackRate.exponentialRampToValueAtTime(1,t+(opts.bendTime||.5));}
  if(opts.vib){ /* 揉弦：餘韻中微顫 */
    var lfo=ctx.createOscillator();lfo.frequency.value=4.6;
    var lg=ctx.createGain();lg.gain.setValueAtTime(0,t);
    lg.gain.linearRampToValueAtTime(.0038,t+1.1);
    lfo.connect(lg);lg.connect(src.playbackRate);
    lfo.start(t);lfo.stop(t+sp.dur);}
  var g=ctx.createGain();g.gain.setValueAtTime(vel,t);
  var bc=bodyChain(kind,midi,dest);
  src.connect(g);g.connect(bc.input);
  src.start(t);src.stop(t+sp.dur+.1);
  /* 義甲/指甲觸弦瞬態 */
  noiseHit(t,.035,vel*sp.nailGain,bc.tail,"highpass",sp.nail,.7);
  noteCount[kind==="pipa"?"pipa":kind==="guqin"?"guqin":"guzheng"]++;
}
/* ---------- 竹笛（笛子）：笛膜嗡鳴＋氣聲＋泛音列 ----------
   笛膜是辨識關鍵：膜振動產生鋸齒狀嗡鳴與豐富高泛音，故泛音列經
   軟削波整形，再疊一層以基頻調幅的膜噪聲；起音帶氣口 chiff、
   音高微滑入，顫音延遲漸入，收音微降。 */
var shaperCurve=null;
function flute(midi,t,dur,vel,dest){
  dest=dest||bus.mel;
  if(sampleVoice("flute",midi,t,vel,dest,{dur:dur,attack:dur<.2?.03:.09})){
    noiseHit(t,.05,vel*.22,dest,"highpass",3300,.7); /* 起音氣口 */
    noteCount.flute++;return;
  }
  var f=midiHz(midi),g=ctx.createGain();
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vel*1.08,t+.07);
  g.gain.linearRampToValueAtTime(vel,t+.2);
  g.gain.setValueAtTime(vel,Math.max(t+.2,t+dur-.14));
  g.gain.linearRampToValueAtTime(0,t+dur+.04);
  /* 膜腔共振峰＋高頻收束 */
  var node=g;
  [[2400,1.4,4],[3600,2.2,3]].forEach(function(pk){
    var flt=ctx.createBiquadFilter();flt.type="peaking";
    flt.frequency.value=pk[0];flt.Q.value=pk[1];flt.gain.value=pk[2];
    node.connect(flt);node=flt;});
  var lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=7200;
  node.connect(lp);lp.connect(dest);
  if(!shaperCurve){shaperCurve=new Float32Array(257);
    for(var i=0;i<257;i++){var x=i/128-1;
      shaperCurve[i]=Math.tanh(1.7*x)/Math.tanh(1.7);}}
  var shaper=ctx.createWaveShaper();shaper.curve=shaperCurve;shaper.connect(g);
  var lfo=ctx.createOscillator();lfo.frequency.value=5.5;
  var lfoG=ctx.createGain();lfoG.gain.setValueAtTime(0,t);
  lfoG.gain.linearRampToValueAtTime(22,t+Math.min(.75,dur*.8));
  lfo.connect(lfoG);
  var oscs=[lfo];
  [[1,1],[2,.34],[3,.15],[4,.06]].forEach(function(h){
    var osc=ctx.createOscillator();osc.type="sine";osc.frequency.value=f*h[0];
    osc.detune.setValueAtTime(-55,t);
    osc.detune.linearRampToValueAtTime(0,t+.13);
    osc.detune.setValueAtTime(0,Math.max(t+.13,t+dur-.12));
    osc.detune.linearRampToValueAtTime(-16,t+dur);
    lfoG.connect(osc.detune);
    var hg=ctx.createGain();hg.gain.value=h[1];
    osc.connect(hg);hg.connect(shaper);oscs.push(osc);});
  /* 氣聲：帶通噪聲隨音量呼吸 */
  var breath=ctx.createBufferSource();breath.buffer=noiseBuf;breath.loop=true;
  var bp=ctx.createBiquadFilter();bp.type="bandpass";
  bp.frequency.value=Math.min(6400,f*2.6);bp.Q.value=.7;
  var bg=ctx.createGain();bg.gain.setValueAtTime(0,t);
  bg.gain.linearRampToValueAtTime(vel*.2,t+.1);
  bg.gain.linearRampToValueAtTime(0,t+dur);
  breath.connect(bp);bp.connect(bg);bg.connect(g);oscs.push(breath);
  /* 笛膜嗡鳴：高頻膜噪聲被基頻調幅，產生嗡嗡邊帶 */
  var buzz=ctx.createBufferSource();buzz.buffer=noiseBuf;buzz.loop=true;
  buzz.playbackRate.value=1.7;
  var zbp=ctx.createBiquadFilter();zbp.type="bandpass";
  zbp.frequency.value=2900;zbp.Q.value=6;
  var zg=ctx.createGain();zg.gain.value=vel*.055;
  var mod=ctx.createOscillator();mod.type="sine";mod.frequency.value=f;
  var modG=ctx.createGain();modG.gain.value=vel*.055;
  mod.connect(modG);modG.connect(zg.gain);
  buzz.connect(zbp);zbp.connect(zg);zg.connect(g);
  oscs.push(buzz,mod);
  noiseHit(t,.07,vel*.4,dest,"highpass",3300,.7); /* 起音氣口 */
  oscs.forEach(function(n){n.start(t);n.stop(t+dur+.1);});
  noteCount.flute++;
}
/* ---------- 二胡：弓弦摩擦＋蛇皮筒共振＋滑音顫音 ----------
   鋸齒波近似黏滑摩擦弦，經筒體共振峰（中頻隆起、高頻被蛇皮吸收
   而帶鼻音）與弓壓動態低通（起弓漸亮）；換音滑音（portamento）
   與延遲漸入的揉弦顫音是二胡的靈魂，弓毛噪聲墊底。 */
function erhu(midi,t,dur,vel,dest,fromMidi){
  dest=dest||bus.erhu||bus.mel;
  if(sampleVoice("erhu",midi,t,vel,dest,
      {dur:dur,attack:.14,fromMidi:fromMidi})){
    noiseHit(t,.08,vel*.12,dest,"bandpass",3400,2); /* 起弓松香擦聲 */
    noteCount.erhu++;return;
  }
  var f=midiHz(midi),g=ctx.createGain();
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vel,t+.15);          /* 起弓 */
  g.gain.linearRampToValueAtTime(vel*.92,t+Math.min(.6,dur*.5));
  g.gain.setValueAtTime(vel*.92,Math.max(t+.2,t+dur-.2));
  g.gain.linearRampToValueAtTime(0,t+dur+.05);        /* 收弓 */
  var node=g;
  [[450,1.3,5],[950,2,4],[1850,3,2.6]].forEach(function(pk){
    var flt=ctx.createBiquadFilter();flt.type="peaking";
    flt.frequency.value=pk[0];flt.Q.value=pk[1];flt.gain.value=pk[2];
    node.connect(flt);node=flt;});
  var notch=ctx.createBiquadFilter();notch.type="notch";
  notch.frequency.value=2650;notch.Q.value=2.5;node.connect(notch);
  var lp=ctx.createBiquadFilter();lp.type="lowpass"; /* 弓壓：起弓漸亮後回落 */
  lp.frequency.setValueAtTime(950,t);
  lp.frequency.linearRampToValueAtTime(2300,t+.28);
  lp.frequency.linearRampToValueAtTime(1500,t+dur);
  notch.connect(lp);lp.connect(dest);
  var osc=ctx.createOscillator();osc.type="sawtooth";
  if(fromMidi&&fromMidi!==midi){ /* 滑音：自前一音滑入 */
    osc.frequency.setValueAtTime(midiHz(fromMidi),t);
    osc.frequency.exponentialRampToValueAtTime(f,t+Math.min(.3,dur*.42));
  }else{
    osc.frequency.setValueAtTime(f*.986,t);
    osc.frequency.exponentialRampToValueAtTime(f,t+.16);}
  var harm=ctx.createOscillator();harm.type="sine";harm.frequency.value=f*2;
  if(fromMidi&&fromMidi!==midi){
    harm.frequency.setValueAtTime(midiHz(fromMidi)*2,t);
    harm.frequency.exponentialRampToValueAtTime(f*2,t+Math.min(.3,dur*.42));}
  var hg=ctx.createGain();hg.gain.value=.16;
  var lfo=ctx.createOscillator();lfo.frequency.value=5.6; /* 揉弦顫音延遲漸入 */
  var lfoG=ctx.createGain();lfoG.gain.setValueAtTime(0,t);
  lfoG.gain.linearRampToValueAtTime(30,t+Math.min(.9,dur*.75));
  lfo.connect(lfoG);lfoG.connect(osc.detune);lfoG.connect(harm.detune);
  osc.connect(g);harm.connect(hg);hg.connect(g);
  /* 弓毛摩擦噪聲 */
  var bow=ctx.createBufferSource();bow.buffer=noiseBuf;bow.loop=true;
  var bbp=ctx.createBiquadFilter();bbp.type="bandpass";
  bbp.frequency.value=3100;bbp.Q.value=.8;
  var bg2=ctx.createGain();bg2.gain.setValueAtTime(0,t);
  bg2.gain.linearRampToValueAtTime(vel*.07,t+.18);
  bg2.gain.linearRampToValueAtTime(0,t+dur);
  bow.connect(bbp);bbp.connect(bg2);bg2.connect(dest);
  noiseHit(t,.09,vel*.16,dest,"bandpass",3600,2); /* 起弓松香擦聲 */
  [osc,harm,lfo,bow].forEach(function(n){n.start(t);n.stop(t+dur+.12);});
  noteCount.erhu++;
}
/* ---------- 古琴：散音 / 泛音 / 按音走手 ----------
   散音＝空弦撥弦（最沉）；泛音＝輕觸弦節點，只剩純淨泛音列、
   如珠落玉盤；按音＝撥後左手走手滑音＋指腹擦弦聲。 */
function guqin(midi,t,vel,dest,mode){
  dest=dest||bus.guqin||bus.mel;
  if(mode==="fan"){
    var f=midiHz(midi);
    [[1,1],[2,.42],[3,.16],[4,.06]].forEach(function(h){
      var osc=ctx.createOscillator();osc.type="sine";
      osc.frequency.value=f*h[0];
      var g=ctx.createGain();g.gain.setValueAtTime(vel*h[1],t);
      g.gain.exponentialRampToValueAtTime(.001,t+4.4-h[0]*.55);
      osc.connect(g);g.connect(dest);osc.start(t);osc.stop(t+4.6);});
    noiseHit(t,.03,vel*.08,dest,"highpass",1500,.7);
    noteCount.guqin++;return;
  }
  if(mode==="an"){
    pluck(midi,t,vel,dest,"guqin",{bendFrom:-170,bendTime:.7});
    var slide=ctx.createBufferSource();slide.buffer=noiseBuf;slide.loop=true;
    var sbp=ctx.createBiquadFilter();sbp.type="bandpass";sbp.Q.value=2.4;
    sbp.frequency.setValueAtTime(850,t);
    sbp.frequency.exponentialRampToValueAtTime(1650,t+.65);
    var sg=ctx.createGain();sg.gain.setValueAtTime(0,t);
    sg.gain.linearRampToValueAtTime(vel*.13,t+.15);
    sg.gain.linearRampToValueAtTime(0,t+.75);
    slide.connect(sbp);sbp.connect(sg);sg.connect(dest);
    slide.start(t);slide.stop(t+.85);return;
  }
  pluck(midi,t,vel,dest,"guqin");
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
function pipaTremolo(midi,t,vel,dest,n){ /* 輪指：五指輪番，力度與間隔微參差 */
  dest=dest||bus.pipa;n=n||5;
  var pat=[1,.8,.92,.76,.88];
  for(var i=0;i<n;i++)
    pluck(midi,t+i*.034+(i%2)*.004,vel*pat[i%5],dest,"pipa");
}
function pipaStrum(tones,t,vel,dest){ /* 掃弦：自低而高快速掃過四弦 */
  dest=dest||bus.pipa;
  tones.slice(0,4).forEach(function(m,i){
    pluck(m,t+i*.028,vel*(1-i*.12),dest,"pipa");});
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
    if(s16===0)pluck(ch.root+12,t,.42,bus.mel,"guzheng",{vib:true});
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
  /* 二胡副旋律：長音滑音墊底（探索/選角/勝利/敗北為主，戰鬥稀疏，
     Boss 降八度低吟）；與笛子主旋律構成對位 */
  var ERHU_LINE=[[[0,57,16]],[[0,60,16]],[[0,62,10],[10,60,6]],[[0,60,16]],
    [[0,62,16]],[[0,65,10],[10,62,6]],[[0,62,16]],[[0,57,16]]];
  if(st==="menu"||st==="explore"||st==="victory"||st==="defeat"||
     ((st==="battle"||st==="boss")&&bar%2===0)){
    ERHU_LINE[bar].forEach(function(n){
      if(n[0]!==s16)return;
      var m=n[1]+(st==="boss"?-12:0);
      erhu(m,t,n[2]*STEP*1.02,st==="defeat"?.2:fighting?.13:.16,
        bus.erhu,prevErhuMidi);
      prevErhuMidi=m;});
  }
  /* 古琴點綴：偶數小節散音低吟，樂句末泛音收束 */
  if(st==="menu"||st==="explore"||st==="defeat"){
    if(s16===0&&bar%2===0)guqin(ch.root+12,t,.34,bus.guqin,"san");
    if(s16===8&&bar===3)guqin(69,t,.26,bus.guqin,"fan");
    if(s16===8&&bar===7)guqin(74,t,.26,bus.guqin,"fan");
    if(s16===12&&bar===5)guqin(ch.tones[1],t,.24,bus.guqin,"an");
  }
  if(st==="victory"&&s16===0&&bar%2===0)guqin(74,t,.28,bus.guqin,"fan");
  if((st==="explore"||st==="menu")&&bar===7&&s16===12) /* 古箏搖指收句 */
    for(var yi=0;yi<6;yi++)pluck(ch.tones[3],t+yi*.045,.2,bus.mel);
  /* 琵琶輪指點綴 */
  if(st==="battle"&&s16===0)pipaStrum(ch.tones,t,.2);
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
  var duckSolo=nowS()<soloUntil?.1:1; /* 獨奏試聽時背景配樂退後 */
  if(sunoDuck)sunoDuck.gain.setTargetAtTime(duckSolo,t,tau);
  /* Suno 輪播就緒時，探索/選角（及勝利短曲播放中）程序化層全退，
     載入前/失敗則維持程序化配樂 fallback，不斷音樂 */
  var procScale=(sunoReady&&!sunoFailed&&
    (state==="menu"||state==="explore"||(state==="victory"&&vicPlaying)))?0:1;
  duckSolo*=procScale;
  bus.mel.gain.setTargetAtTime(L.mel*duckSolo,t,tau);
  bus.drum.gain.setTargetAtTime(L.drum*inten*duckSolo,t,tau);
  bus.pipa.gain.setTargetAtTime(L.pipa*inten*duckSolo,t,tau);
  bus.boss.gain.setTargetAtTime(L.boss*duckSolo,t,tau);
  if(bus.erhu)bus.erhu.gain.setTargetAtTime(L.erhu*duckSolo,t,tau);
  if(bus.guqin)bus.guqin.gain.setTargetAtTime(L.guqin*duckSolo,t,tau);
  if(bus.solo)bus.solo.gain.setTargetAtTime(1,t,tau);
  if(droneGain)droneGain.gain.setTargetAtTime(state==="boss"?.16:0,t,.7);
}
function setState(next,sting){
  if(next===state)return;
  var prev=state;state=next;applyGains(false);syncPanel();
  if(ctx&&started){
    if(next==="victory"&&sting!==false)vicPlay();     /* 勝利短曲（探索曲退後） */
    if(next==="battle"||next==="boss"||next==="defeat")vicStop(1);
    sunoApplyState(next==="battle"||next==="boss"?1.4:2);
  }
  if(!ctx||!started)return;
  var t=ctx.currentTime+.03;
  if(next==="boss")gong(t,.85);                       /* 高手現身：一記鑼 */
  if(next==="victory"&&sting!==false&&!vicPlaying)victorySting(t);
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
  sunoTick();
  applyGains(false);
  if(typeof SFX_MASTER!=="undefined"&&SFX_MASTER&&Math.abs(SFX_MASTER.gain.value-sfxVol)>.01)
    SFX_MASTER.gain.setTargetAtTime(sfxVol,ctx?ctx.currentTime:0,.05);
}
/* ---------- 啟動（首次互動） ---------- */
function startMusic(){
  if(!musOn)return;
  if(!ensureCtx())return;
  if(ctx.state==="suspended")ctx.resume();
  loadSamples();sunoLoad();
  if(!started){
    started=true;step=0;nextTime=ctx.currentTime+.08;patternState=state;
    timer=setInterval(scheduler,42);scheduler();
    setInterval(poll,260);poll();
  }
  sunoApplyState(2.4);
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
"#musicPanel .mus-credits{color:#c9bfa4;font-size:11.5px;margin-top:6px;line-height:1.55}"+
"#musicPanel .mus-credits summary{cursor:pointer;font-weight:700;color:#e8cf96;min-height:28px}"+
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
'<div class="mus-row" aria-label="樂器獨奏試聽">'+
'<button class="mus-chip" data-solo="guzheng">獨奏·古箏</button>'+
'<button class="mus-chip" data-solo="erhu">獨奏·二胡</button>'+
'<button class="mus-chip" data-solo="pipa">獨奏·琵琶</button>'+
'<button class="mus-chip" data-solo="guqin">獨奏·古琴</button>'+
'<button class="mus-chip" data-solo="flute">獨奏·竹笛</button></div>'+
'<div class="mus-row" aria-label="試聽配樂狀態">'+
'<button class="mus-chip" data-preview="explore">試聽·探索</button>'+
'<button class="mus-chip" data-preview="battle">試聽·戰鬥</button>'+
'<button class="mus-chip" data-preview="boss">試聽·Boss</button>'+
'<button class="mus-chip" data-preview="victory">試聽·勝利</button></div>'+
'<div class="mus-note">探索為 Suno 配樂輪播，戰鬥切回古箏·二胡·琵琶·古琴·竹笛·鼓取樣分層。Alt+M 開關。</div>'+
'<div class="mus-note" id="musSunoStatus">探索配樂：載入中…</div>'+
'<div class="mus-row"><button class="mus-chip" id="musNext">探索曲·下一首</button></div>'+
'<div class="mus-note" id="musSampleStatus">取樣音源：尚未載入（合成音色）</div>'+
'<details class="mus-credits"><summary>音源署名</summary>'+
'古箏：XSXB-Band-Samples（CC0）<br>'+
'二胡：AliExpress Erhu · Karoryfer Samples（CC0）<br>'+
'竹笛：Hypnotriod「Flute Dizi C」（CC0，Freesound）<br>'+
'古琴：RafaelCaro「Guqin-open-strings」（CC BY 4.0，Freesound）<br>'+
'琵琶：FluidR3 三味線替代（CC BY 3.0）<br>'+
'取樣經裁切、移調與響度處理後使用。<br>'+
'探索/勝利配樂：Suno 生成（雲峰之旅三首輪播＋凱旋短曲）。</details>';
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
  var su=$("#musSunoStatus");
  if(su)su.textContent="探索配樂："+(sunoFailed?"Suno 曲載入失敗（程序化配樂）":
    vicPlaying?"♪ "+SUNO_VICTORY.title+"（勝利）":
    sunoReady?"♪ "+SUNO_TRACKS[sunoCur].title+"（三首輪播）":
    started?"載入中…（先以程序化配樂演奏）":"點擊畫面後載入");
  var ss=$("#musSampleStatus");
  if(ss)ss.textContent="取樣音源："+(
    sampleState==="ready"?"真錄音取樣已載入（"+sampleLoaded+"/"+sampleTotal+"）":
    sampleState==="loading"?"載入中 "+sampleLoaded+"/"+sampleTotal+"（先以合成音色演奏）":
    sampleState==="failed"?"載入失敗，使用合成音色":
    "尚未載入（合成音色）");
}
function toggleMusic(){
  musOn=!musOn;
  if(musOn)startMusic();
  else{applyGains(true);sunoApplyState(.6);vicStop(.6);}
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
$("#musNext").addEventListener("click",function(){
  musOn=true;startMusic();sunoNext(true);});
$("#sfxToggle").addEventListener("click",function(){
  if(typeof SFX_ON==="undefined")return;
  SFX_ON=!SFX_ON;
  var ic=$("#soundIc"),nm=$("#soundNm");
  if(ic)ic.textContent=SFX_ON?"音":"靜";
  if(nm)nm.textContent=SFX_ON?"音效":"靜音";
  if(SFX_ON&&typeof sfxInit==="function"){sfxInit();if(typeof sfxUi==="function")sfxUi();}
  syncPanel();
});
/* ---------- 樂器獨奏試聽：各奏一段招牌技法，方便判斷像不像 ---------- */
function soloPlay(kind){
  musOn=true;startMusic();if(!ctx)return;
  var t=ctx.currentTime+.06,d=bus.solo,total=4;
  if(kind==="guzheng"){ /* 琶音→刮奏→搖指→揉弦長音 */
    [62,65,69,74,77,81].forEach(function(m,i){pluck(m,t+i*.17,.5,d);});
    [62,65,67,69,72,74,77,79,81,84,86].forEach(function(m,i){
      pluck(m,t+1.25+i*.05,.42,d);});
    for(var i=0;i<14;i++)pluck(74,t+2.05+i*.05,.34,d);
    pluck(50,t+2.85,.5,d,"guzheng",{vib:true});
    pluck(74,t+2.85,.46,d,"guzheng",{vib:true,bendFrom:-90,bendTime:.6});
    total=5.2;
  }else if(kind==="erhu"){ /* 滑音連綴＋顫音長音 */
    var seq=[[62,1.15],[65,1],[69,1.35],[67,.8],[65,1.7]],at=t,prev=null;
    seq.forEach(function(n){erhu(n[0],at,n[1],.34,d,prev);prev=n[0];at+=n[1]*.96;});
    total=at-t+.6;
  }else if(kind==="pipa"){ /* 輪指長音→掃弦→彈挑急奏→輪指收 */
    pipaTremolo(74,t,.42,d,26);
    pipaStrum([57,62,69,74],t+1.05,.5,d);
    [74,72,69,72,74,77,74,72,69,67,69,72,74,72,69,65].forEach(function(m,i){
      pluck(m,t+1.35+i*.13,i%2?.34:.44,d,"pipa");});
    pipaTremolo(81,t+3.55,.4,d,18);
    total=4.6;
  }else if(kind==="guqin"){ /* 散音→泛音列→按音走手 */
    guqin(38,t,.55,d,"san");guqin(45,t+.9,.48,d,"san");
    [62,69,74,77].forEach(function(m,i){guqin(m,t+1.8+i*.55,.34,d,"fan");});
    guqin(57,t+4.15,.44,d,"an");
    total=6.2;
  }else if(kind==="flute"){ /* 疊音裝飾＋笛膜嗡鳴長音 */
    var mel=[[74,.6],[77,.5],[74,.45],[72,.45],[69,.7],[74,1.5]],ft=t;
    mel.forEach(function(n,i){
      if(i===1||i===4)flute(n[0]-5,ft-.11,.1,.2,d); /* 疊音 */
      flute(n[0],ft,n[1],.36,d);ft+=n[1]*.97;});
    total=ft-t+.5;
  }
  soloUntil=nowS()+total;applyGains(true);syncPanel();
  setTimeout(function(){applyGains(false);},total*1000+120);
}
panel.querySelectorAll("[data-solo]").forEach(function(btn){
  btn.addEventListener("click",function(){soloPlay(btn.dataset.solo);});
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
  note.innerHTML+="<br><b>配樂</b>：探索為 Suno《雲峰之旅》三首輪播，戰鬥／Boss 切回古箏、二胡、琵琶、古琴、竹笛與鼓取樣分層，勝利播凱旋短曲；右上「樂」或開始列「配樂」可調音量、切歌、靜音、樂器獨奏試聽（Alt+M 開關）。";
syncPanel();
/* ---------- 驗證掛鉤 ---------- */
window.WUXIA_MUSIC={
  info:function(){return{on:musOn,vol:musVol,sfxVol:sfxVol,started:started,
    ctxState:ctx?ctx.state:null,state:state,patternState:patternState,
    step:step,bar:Math.floor(step/16)%8,intensity:+intensity.toFixed(2),
    notes:Object.assign({},noteCount),
    suno:{ready:sunoReady,failed:sunoFailed,wanted:sunoWanted,
      track:SUNO_TRACKS[sunoCur].title,index:sunoCur,
      t:sunoEls[sunoActive]?+sunoEls[sunoActive].currentTime.toFixed(1):0,
      paused:sunoEls[sunoActive]?sunoEls[sunoActive].paused:true,
      gain:sunoGain?+sunoGain.gain.value.toFixed(3):0,
      victory:{ready:vicReady,playing:vicPlaying}},
    samples:{state:sampleState,loaded:sampleLoaded,total:sampleTotal,
      ready:Object.keys(sampleBuf).filter(function(k){
        return Object.keys(sampleBuf[k]).length>0;})},
    layers:ctx?{mel:+bus.mel.gain.value.toFixed(3),drum:+bus.drum.gain.value.toFixed(3),
      pipa:+bus.pipa.gain.value.toFixed(3),boss:+bus.boss.gain.value.toFixed(3),
      erhu:bus.erhu?+bus.erhu.gain.value.toFixed(3):0,
      guqin:bus.guqin?+bus.guqin.gain.value.toFixed(3):0,
      master:+master.gain.value.toFixed(3)}:null};},
  start:startMusic,toggle:toggleMusic,solo:soloPlay,loadSamples:loadSamples,
  nextTrack:function(){startMusic();sunoNext(true);},
  setVolume:function(v){musVol=Math.max(0,Math.min(1,v));applyGains(true);syncPanel();},
  preview:function(s){startMusic();overrideState=s;overrideUntil=nowS()+9;
    if(s==="victory")victoryUntil=nowS()+5.4;setState(s);},
  titles:TITLES
};
})();
