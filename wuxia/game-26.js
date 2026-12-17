
/* ================= 文法寶石 × 資源層寶石 × 戰鬥 HUD 精簡 =================
   GEM_MARTIAL_INTERACTION §2.3 資源層 / §2.4 文法層（BUILD_SYSTEM_CORE 質變層）：
   1) 文法寶石（傳奇級，每武器限一顆，進傳奇文法槽綁武器保存）改變鍵位功能本身：
      蓄勢訣（輕擊可蓄力）、燃心訣（重擊改狀態點燃，原重擊併入派生）、
      架勢訣（特殊改架勢，卸勢成功觸發原特殊）、召喚訣（武學技改脫手維持，可易武）、
      引爆訣（特殊改引爆異常層數）。招式列功能標籤即時更新，圖鑑/武學卡顯示改後
      鍵位語義；與武學原生/心法質變衝突時提示並以文法寶石為準（原生效果併入強化）。
   2) 資源層寶石（輔助槽）：資源獲取（命中/卸勢/派生額外武學資源）、資源花費換
      節奏強化、易武資源互轉、滿資源觸發質變；只給節奏不給必選傷害，
      提示依當前武學資源名逐招顯示。
   3) UI 簡化：戰鬥時左上角色看板自動收合為精簡 HUD（血/內力/武學資源/當前
      武學名/套裝件數小字＋架勢細條），門派/武器/流派/套裝詳情/蓄力浮空來源
      移至展開狀態與暫停/構築面板；點看板或按 H 切換展開，非戰鬥維持完整資訊；
      右上區域牌、側欄、招式列同步瘦身，手機版一併精簡不溢出。
   連段實驗室不在本批。 */
(function(){
"use strict";
/* ---------- 文法寶石定義 ---------- */
const GR_GEMS=[
{id:"xushi",name:"蓄勢訣",cat:"lei",rarity:"legendary",grammar:true,mods:{},slot:"light",fn:"charge",
 fnLabel:"蓄力",tags:["蓄力","近戰"],
 desc:"文法質變·輕擊鍵改為可蓄力：按住 J 蓄檔（點按仍連段），鬆開釋放蓄力輕擊（檔位越高範圍/浮空/回資源越多，蓄力可被受擊中斷）；春色傘式原生蓄力時改為命中回繁花強化"},
{id:"ranxin",name:"燃心訣",cat:"kuang",rarity:"legendary",grammar:true,mods:{},slot:"heavy",fn:"state",
 fnLabel:"狀態·點燃",tags:["狀態"],
 desc:"文法質變·重擊鍵改為狀態點燃：點按 K 耗武學資源點燃燃心狀態（無攻擊，期間輕擊附燃燒並回資源），原重擊併入派生（點燃後同鍵再按，追加原重擊）；按住 K 仍蓄力"},
{id:"jiashi",name:"架勢訣",cat:"shou",rarity:"legendary",grammar:true,mods:{},slot:"special",fn:"stance",
 fnLabel:"架勢",tags:["架勢","卸勢"],
 desc:"文法質變·特殊鍵改為架勢：←+K 立架 1.2 秒，架勢期間卸勢成功立即觸發原特殊技（同鍵變形）；架勢未卸勢則不耗原特殊冷卻"},
{id:"zhaohuan",name:"召喚訣",cat:"ying",rarity:"legendary",grammar:true,mods:{},slot:"martial",fn:"summon",
 fnLabel:"召喚·脫手維持",tags:["召喚","持續"],
 desc:"文法質變·武學技改為脫手維持：E 在原地留下武器形態脫手攻擊 8 秒周期打擊，自身可自由連段/易武（易武不中斷維持）；原生召喚武學維持更久更快"},
{id:"yinbao",name:"引爆訣",cat:"du",rarity:"legendary",grammar:true,mods:{},slot:"special",fn:"detonate",
 fnLabel:"引爆",tags:["引爆","範圍"],
 desc:"文法質變·特殊鍵改為引爆：←+K 引爆周身敵人全部異常層數（流血/中毒/燃燒/失魂/破甲/易傷…依層數結算並清除）；無異常層數不可施展、不耗冷卻"}
];
/* ---------- 資源層寶石定義（輔助槽） ---------- */
const GR_RES_GEMS=[
{id:"yuanxi",name:"源息訣",cat:"shou",mods:{resGainHit:2,resGainDeflect:8,resGainDerive:6},
 tags:["近戰","卸勢","派生"],
 desc:"資源層·獲取：命中/卸勢成功/派生命中額外獲得武學資源（依當前武學資源名結算），加速資源循環——給節奏不給傷害"},
{id:"yiyuan",name:"易源訣",cat:"ying",mods:{resSwapConvert:.5},
 tags:["位移","近戰"],
 desc:"資源層·互轉：易武時離場武學資源依比例轉入入場武學資源（上限換算 50%），跨武學連段不斷資源"},
{id:"zhuoyuan",name:"灼源訣",cat:"kuang",rarity:"rare",mods:{resSpend:20},
 tags:["近戰","蓄力"],
 desc:"資源層·花費換強化：施展武學技/特殊技時自動耗武學資源 20，換冷卻返還 30%、派生窗延長、架勢回復（節奏強化，不直接加傷）"},
{id:"manyuan",name:"滿源訣",cat:"lei",rarity:"rare",mods:{resFullQual:1},
 tags:["近戰","範圍"],
 desc:"資源層·滿資源質變：武學資源滿時下一招（武學技/特殊/派生）觸發質變——追加武器形態一擊並開啟派生/感知窗，耗資源 30（冷卻 6 秒）"}
];
GR_GEMS.concat(GR_RES_GEMS).forEach(function(d){
  SUPPORT_TAGS[d.id]=d.tags;d.tags=d.tags||[];
  if(!SUPPORT_GEMS.some(function(x){return x.id===d.id;}))SUPPORT_GEMS.push(d);
  if(d.rarity==="rare"&&!RARE_SUPPORTS.some(function(x){return x.id===d.id;}))
    RARE_SUPPORTS.push(d);
});
const GR_IDS=GR_GEMS.map(function(d){return d.id;});
const GR_RES_IDS=GR_RES_GEMS.map(function(d){return d.id;});
function grDefOf(gem){return gem?SUPPORT_GEMS.find(function(x){return x.id===gem.defId;}):null;}
function grIsGrammarGem(gem){const d=grDefOf(gem);return !!(d&&d.grammar);}
function grInstForSlot(slot){
  return G?G.inventory.find(function(i){
    return i.uid===(slot===1?G.subUid:G.equippedUid);}):null;
}
function grGrammarOfInst(inst){
  if(!inst||!inst.grammarGem)return null;
  const d=grDefOf(inst.grammarGem);
  return d&&d.grammar?{gem:inst.grammarGem,def:d,inst:inst}:null;
}
function grActiveGrammar(){
  if(!G||typeof curInst!=="function")return null;
  return grGrammarOfInst(curInst());
}
function grGrammarId(){const a=grActiveGrammar();return a?a.def.id:null;}
/* ---------- 生效輔助（核心綁武學＋擴充＋免費支援） ---------- */
function grExpCount(inst){
  if(!inst)return 0;
  let n=inst.trait==="sixHole"?3:inst.rarity>=3?2:inst.rarity>=1?1:0;
  inst.sockets.forEach(function(s,i){if(s.corrupted)n=Math.max(n,i+1);});
  return Math.min(n,inst.sockets.length);
}
function grSupportsFor(slot){
  const out=[];
  if(!G)return out;
  const art=typeof maArtForSlot==="function"?maArtForSlot(slot):null;
  const inst=grInstForSlot(slot);
  if(art&&G.artLoadouts&&G.artLoadouts[art.id])
    G.artLoadouts[art.id].support.forEach(function(g){
      if(g)out.push({gem:g,def:gemDef(g),zone:"核心槽",
        scale:1+((typeof effGemLevel==="function"?effGemLevel(inst,g):g.level)-1)*.18});
    });
  if(inst)inst.sockets.slice(0,grExpCount(inst)).forEach(function(s){
    if(s.gem&&s.gem.kind==="support")
      out.push({gem:s.gem,def:gemDef(s.gem),zone:"擴充槽",
        scale:(typeof gemScale==="function"?gemScale(inst,s,s.gem):1)*
          (1+((typeof effGemLevel==="function"?effGemLevel(inst,s.gem):s.gem.level)-1)*.18)});
  });
  const free=inst&&typeof freeSupportDef==="function"?freeSupportDef(inst):null;
  if(free)out.push({gem:null,def:free,zone:"免費支援",
    scale:1+((inst.freeSupportLv||3)-1)*.18});
  return out;
}
function grActiveSupports(){return G?grSupportsFor(G.activeSlot===1?1:0):[];}
function grResAgg(slot){
  const agg={hit:0,deflect:0,derive:0,swapConvert:0,spend:0,fullQual:0,names:[]};
  const list=slot==null?grActiveSupports():grSupportsFor(slot);
  list.forEach(function(e){
    const m=e.def.mods||{};
    if(m.resGainHit)agg.hit+=m.resGainHit*e.scale;
    if(m.resGainDeflect)agg.deflect+=m.resGainDeflect*e.scale;
    if(m.resGainDerive)agg.derive+=m.resGainDerive*e.scale;
    if(m.resSwapConvert)agg.swapConvert=Math.max(agg.swapConvert,m.resSwapConvert*e.scale);
    if(m.resSpend)agg.spend=Math.max(agg.spend,m.resSpend);
    if(m.resFullQual)agg.fullQual=Math.max(agg.fullQual,m.resFullQual*e.scale);
    if(GR_RES_IDS.indexOf(e.def.id)>=0)agg.names.push(e.def.name);
  });
  return agg;
}
/* ---------- 武學資源統一介面（依當前武學資源名） ---------- */
const GR_MA2_KEY={zhibiShan:"chengfeng",yaodianShan:"dew",caoyeShan:"liufeng",
 chunseSan:"fanhua",sanJichu:"fanhua",yinhunSan:"dew",youchunSan:"canhong",sangouDao:"yehuo",
 duanshuiDao:"kuangyin",youchenBiao:"enzipai",xingyunBiao:"enzipai",
 suotianBiao:"tianzhi",chuixiangQuan:"tianzhi",xuanshenQuan:"kuangyin"};
function grResRef(art){
  art=art||(typeof maCurArt==="function"?maCurArt():null);
  if(!G||!art)return null;
  const name=(art.resource&&art.resource.name)||"資源";
  const ma2Key=GR_MA2_KEY[art.id];
  if(ma2Key){
    const max=ma2Key==="enzipai"?3:ma2Key==="tianzhi"?5:100;
    return {name:name,max:max,key:"ma2:"+ma2Key,
      get:function(){return G.ma2?G.ma2.res[ma2Key]||0:0;},
      set:function(v){if(G.ma2)G.ma2.res[ma2Key]=clamp(v,0,max);},
      gain:function(n){
        if(!G.ma2||n===0)return;
        G.ma2.res[ma2Key]=clamp((G.ma2.res[ma2Key]||0)+n,0,max);
        if(ma2Key==="yehuo"&&G.ma2.res.yehuo>=100&&G.ma2.buff.yehuoFormT<=0){
          G.ma2.res.yehuo=0;G.ma2.buff.yehuoFormT=8;
          banner("業火形態","三垢刀式強化：增傷加速");
          calliFx("業火","#c94a38",40);flashFx("#c94a38");
          airRing(G.player.x,G.player.y,G.player.z+60,92,"#c94a38",.65);
        }
        if(ma2Key==="kuangyin"&&G.ma2.res.kuangyin>=60&&G.ma2.buff.mingdingT<=0){
          G.ma2.buff.mingdingT=8;
          banner("酩酊","派生鏈開啟：輕擊末段再按 J 抽刀斷水 / 醉臥後再按 ←+K 地趟掃腿");
          calliFx("酩酊","#e8cf96",38);
        }
      }};
  }
  if(art.id==="wumingJian"||art.id==="jiuhengJian"||art.id==="wumingQiang")
    return {name:name,max:100,key:"maRes:endurance",
      get:function(){return G.maRes?G.maRes.endurance:0;},
      set:function(v){if(G.maRes)G.maRes.endurance=clamp(v,0,100);},
      gain:function(n){if(G.maRes)G.maRes.endurance=clamp(G.maRes.endurance+n,0,100);}};
  if(art.id==="fengleiQiang")
    return {name:name,max:100,key:"maRes:fenglei",
      get:function(){return G.maRes?G.maRes.fenglei:0;},
      set:function(v){if(G.maRes)G.maRes.fenglei=clamp(v,0,100);},
      gain:function(n){if(G.maRes)G.maRes.fenglei=clamp(G.maRes.fenglei+n,0,100);}};
  if(art.id==="xuanfengQiang"||art.id==="quyeQiang")
    return {name:name,max:100,key:"maRes:qiangshi",
      get:function(){return G.maRes?G.maRes.qiangshi:0;},
      set:function(v){if(G.maRes)G.maRes.qiangshi=clamp(v,0,100);},
      gain:function(n){
        if(typeof maGainQiangshi==="function"&&n>0)maGainQiangshi(n);
        else if(G.maRes)G.maRes.qiangshi=clamp(G.maRes.qiangshi+n,0,100);
      }};
  if(art.id==="jingshenQiang")
    return {name:name,max:3,key:"buff:tier",
      get:function(){return G.maBuff?G.maBuff.tier||0:0;},
      set:function(v){if(G.maBuff){G.maBuff.tier=clamp(Math.round(v),0,3);
        if(G.maBuff.tier>0)G.maBuff.tierT=Math.max(G.maBuff.tierT||0,6);}},
      gain:function(n){if(!G.maBuff)return;
        if(n>=8)G.maBuff.tier=Math.min(3,(G.maBuff.tier||0)+1);
        if(G.maBuff.tier>0)G.maBuff.tierT=Math.max(G.maBuff.tierT||0,6);}};
  if(art.id==="jiehuDao"||art.id==="zhanxueDao")
    return {name:name,max:100,key:"kg:"+art.id,
      get:function(){return window.KG?KG.res[art.id]||0:0;},
      set:function(v){if(window.KG)KG.res[art.id]=clamp(v,0,100);},
      gain:function(n){if(window.KG)KG.res[art.id]=clamp((KG.res[art.id]||0)+n,0,100);}};
  if(art.id==="pozhenDao")
    return {name:name,max:100,key:"inner",
      get:function(){return G.player.inner;},
      set:function(v){G.player.inner=clamp(v,0,maxInner());},
      gain:function(n){G.player.inner=clamp(G.player.inner+n,0,maxInner());}};
  const path=art.path;
  return {name:name,max:100,key:"flow:"+path,
    get:function(){return G.flow?G.flow[path]||0:0;},
    set:function(v){if(G.flow)G.flow[path]=clamp(v,0,100);},
    gain:function(n){if(G.flow)G.flow[path]=clamp((G.flow[path]||0)+n,0,100);}};
}
function grResInfo(art){
  const r=grResRef(art);
  if(!r)return null;
  const val=r.get();
  return {name:r.name,val:val,max:r.max,frac:r.max?val/r.max:0,
    text:r.name+" "+Math.floor(val)+" / "+r.max};
}
function grGainRes(n,art,why){
  const r=grResRef(art);
  if(!r||!n)return 0;
  const before=r.get();
  r.gain(n);
  const got=r.get()-before;
  if(why&&got>0.5&&(!G._grGainToastAt||G.time-G._grGainToastAt>3)){
    G._grGainToastAt=G.time;
    floater(G.player.x,G.player.y-80,why+"「"+r.name+"」+"+Math.round(got),"#7fd8b8",13);
  }
  return got;
}
function grSpendRes(n,art){
  const r=grResRef(art);
  if(!r||r.get()<n)return false;
  r.set(r.get()-n);
  return true;
}
/* ---------- 文法衝突提示（原生/心法質變 vs 文法寶石） ---------- */
const GR_FN_LABEL={combo:"連段",charge:"蓄力",state:"狀態",stance:"架勢",
 summon:"召喚",heal:"治療",detonate:"引爆",terrain:"地形",taunt:"嘲諷",
 maintain:"維持","swap-pose":"換位",accumulate:"累積",sustain:"持續",
 spend:"花費",control:"控制","dash-derive":"位移派生",attack:"攻擊",
 derive:"派生",percept:"感知",swap:"易武"};
function grNativeFn(art,slot){
  if(!art)return null;
  if(art.keyGrammar&&art.keyGrammar.slots)return art.keyGrammar.slots[slot];
  return {light:"combo",heavy:"attack",martial:"attack",special:"attack"}[slot];
}
function grConflictText(art,def){
  if(!art||!def)return "";
  const native=grNativeFn(art,def.slot);
  const xinfa=art.xinfa?("心法「"+art.xinfa.name+"」質變（"+(art.xinfa.tiers||[]).join("；")+"）"):"";
  if(def.id==="xushi"&&art.id==="chunseSan")
    return "衝突：「"+art.name+"」輕擊原生蓄力（升空射擊）"+(xinfa?"與"+xinfa:"")+
      "——以文法寶石為準，原生蓄力保留，蓄勢訣改為命中回繁花強化。";
  if(def.id==="xushi"&&art.id==="zhibiShan")
    return "衝突：「"+art.name+"」輕擊原生蓄力（旋風浮空滯骨）"+(xinfa?"與"+xinfa:"")+
      "——以文法寶石為準，原生蓄力保留，蓄勢訣改為命中回露水強化。";
  if(def.id==="ranxin"&&art.id==="sangouDao")
    return "衝突：「"+art.name+"」重擊原生嗔焰點燃"+(xinfa?"與"+xinfa:"")+
      "——以文法寶石為準，燃心點燃成本降低、持續延長，原重擊仍併入派生。";
  if(def.id==="yinbao"&&(art.id==="jiuhengJian"||art.id==="xingyunBiao"))
    return "衝突：「"+art.name+"」特殊鍵原生引爆"+(xinfa?"與"+xinfa:"")+
      "——以文法寶石為準，引爆訣改為引爆全部異常層數且結算強化。";
  if(def.id==="zhaohuan"&&(native==="summon"||native==="maintain"))
    return "衝突：「"+art.name+"」武學技原生"+(GR_FN_LABEL[native]||native)+
      (xinfa?"與"+xinfa:"")+"——以文法寶石為準，脫手維持持續更久、打擊更快。";
  if(def.id==="jiashi"&&native==="stance")
    return "衝突：「"+art.name+"」特殊鍵原生架勢"+(xinfa?"與"+xinfa:"")+
      "——以文法寶石為準，架勢持續延長，卸勢成功觸發原特殊。";
  if(native&&native!==({light:"combo",heavy:"attack",martial:"attack",special:"attack"})[def.slot])
    return "鍵位改寫：「"+art.name+"」此鍵原生功能「"+(GR_FN_LABEL[native]||native)+
      "」改為文法寶石「"+def.fnLabel+"」"+(xinfa?"；與"+xinfa+"衝突時以文法寶石為準":"")+"。";
  return xinfa?("與"+xinfa+"分工：心法改招式形態，文法寶石改鍵位功能；衝突時以文法寶石為準。"):"";
}
function grGrammarTableHtml(art,inst){
  const gr=grGrammarOfInst(inst);
  if(!art)return "";
  if(!gr)return "<div class=\"gr-grammar\"><b>傳奇文法槽</b>：空"+
    "<small style=\"color:var(--ink2)\">（文法寶石改變鍵位功能，每武器限一顆；精英/Boss/寶箱/商店取得）</small></div>";
  const d=gr.def,m=art.moves;
  const rows={
    xushi:"輕擊 J：連段 → <b>可蓄力</b>（按住蓄檔、鬆開釋放蓄力輕擊；點按仍連段）",
    ranxin:"重擊 K："+m.heavy.name+" → <b>狀態·燃心點燃</b>（無攻擊）；原重擊併入重擊派生鏈（再按 K）；按住 K 仍蓄力「"+m.charged.name+"」",
    jiashi:"特殊 ←+K："+m.special.name+" → <b>架勢</b>（卸勢成功觸發原特殊「"+m.special.name+"」）",
    zhaohuan:"武學 E："+m.martial.name+" → <b>召喚·脫手維持</b>（原地周期打擊，自身可易武）",
    yinbao:"特殊 ←+K："+m.special.name+" → <b>引爆異常層數</b>（無異常不可施展）"
  };
  const conflict=grConflictText(art,d);
  return "<div class=\"gr-grammar\"><b>傳奇文法槽「"+d.name+"」</b>（改後鍵位語義）"+
    "<div>"+rows[d.id]+"</div>"+
    (conflict?"<small style=\"color:#b3392b;font-weight:700\">"+conflict+"</small>":"")+"</div>";
}
/* ---------- 文法動作：蓄勢（輕擊蓄力） ---------- */
function grLightChargeTier(held){return held>=.85?3:held>=.5?2:held>=.22?1:0;}
function grReleaseLightCharge(held){
  const art=maCurArt(),p=G.player,def=curWeapon().def;
  G._grLightCharge=null;
  if(held<.22){grPrevPressLight();return true;} /* 點按＝原輕擊連段 */
  const tier=grLightChargeTier(held);
  const cs=typeof comboEnsure==="function"?comboEnsure():null;
  if(cs){const act=comboRegisterAct("light",0,null);
    act.dur=.55;act.hit=true;act.tags=["近戰","蓄力","浮空"];
    act.fnType="charge";act.slot="light";}
  p.atkCd=Math.max(p.atkCd,.38);
  meleeSwing({angle:aimAngle(),range:def.range+26+tier*22,
    arc:Math.min(360,def.arc+30+tier*36),dmgMult:.95+tier*.5,
    knock:240+tier*70,launch:300+tier*90,postureMult:1.6+tier*.4,flow:8,
    tags:["近戰","蓄力","浮空"],fxKind:"heavy",fxPower:.35+tier*.2});
  airRing(p.x,p.y,p.z+58,74+tier*24,"#ecd28a",.55);
  groundRing(p.x,p.y,100+tier*28,"#ecd28a",.5,4);
  if(tier===3)calliFx("蓄勢","#ecd28a",36);
  floater(p.x,p.y-70,"蓄勢訣·"+["","一檔","二檔","滿檔"][tier]+"蓄力輕擊！",
    "#ecd28a",tier===3?18:15);
  G.deriveWindow=Math.max(G.deriveWindow,1.1);
  grGainRes(tier*4,art,"蓄勢回資源");
  G._grLastGrammar={id:"xushi",tier:tier,held:held,at:G.time};
  updateHud();
  return true;
}
const grPrevPressLight=comboPressLight;
comboPressLight=function(){
  if(!G||G.dead||G.paused||modalOpen)return grPrevPressLight();
  if(grGrammarId()!=="xushi")return grPrevPressLight();
  const art=maCurArt(),p=G.player;
  if(!art||art.id==="chunseSan"||art.id==="zhibiShan")return grPrevPressLight(); /* 原生蓄力保留 */
  if(p.z>12||p.stagger>0||p.blocking||G.heavyCharge||G.charge||G.dashWindow>0)
    return grPrevPressLight();
  if(G._grLightCharge)return;
  const recent=typeof comboRecentDirs==="function"?comboRecentDirs(.5):[];
  const toks=recent.map(function(d){return d.tok;});
  if(toks.length>=2&&toks[toks.length-1]==="F"&&toks[toks.length-2]==="F")
    return grPrevPressLight(); /* →→+J 突進搓招優先 */
  G._grLightCharge={t0:G.time,tier:0};
};
const grPrevLightAttack=lightAttack;
lightAttack=function(){
  if(G&&G._grLightCharge)return; /* 蓄力中不自動連打，鬆開釋放 */
  return grPrevLightAttack();
};
/* ---------- 文法動作：燃心（重擊狀態點燃，原重擊併入派生） ---------- */
function grIgnite(){
  const art=maCurArt(),p=G.player;
  const sangou=art&&art.id==="sangouDao";
  const r=grResRef(art);
  const cost=!r?0:r.max<=5?1:sangou?20:30;
  const cdLeft=(G._grIgniteCdUntil||0)-G.time;
  if(cdLeft>0){
    floater(p.x,p.y-66,"燃心冷卻中 "+cdLeft.toFixed(1)+"s","#e8cf96",15);
    return false;
  }
  if(r&&r.get()<cost){
    floater(p.x,p.y-66,"燃心需「"+r.name+"」"+cost+"（目前 "+Math.floor(r.get())+
      "）——先命中累積","#e8cf96",15);
    toast("燃心訣是<b>狀態鍵</b>（無攻擊）：耗「"+r.name+"」"+cost+
      " 點燃，原重擊併入重擊派生鏈（再按 K）。");
    return false;
  }
  if(cost)grSpendRes(cost,art);
  const dur=sangou?8:6;
  G._grIgniteT=dur;
  G._grHeavyPending=true;
  G._grIgniteCdUntil=G.time+10;
  G.deriveWindow=Math.max(G.deriveWindow,1.6);
  p.atkCd=Math.max(p.atkCd,.3);
  const cs=typeof comboEnsure==="function"?comboEnsure():null;
  if(cs){const act=comboRegisterAct("heavy",0,null);
    act.dur=.55;act.hit=true;act.tags=["狀態"];act.fnType="state";act.slot="heavy";}
  calliFx("燃心","#c94a38",40);
  burst(p.x,p.y,"#c94a38",26,300);
  airRing(p.x,p.y,p.z+60,92,"#c94a38",.65);
  groundRing(p.x,p.y,120,"#c94a38",.6,4.6);
  floater(p.x,p.y-72,"燃心點燃！"+dur+"s 輕擊附燃燒回資源 · 再按 K 追加原重擊（冷卻 10s）",
    "#ff8a70",16);
  G._grLastGrammar={id:"ranxin",dur:dur,cost:cost,at:G.time};
  updateHud();
  return true;
}
const grPrevReleaseHeavy=releaseHeavy;
releaseHeavy=function(){
  if(G&&G.heavyCharge&&grGrammarId()==="ranxin"&&G.heavyCharge.t<.32){
    G.heavyCharge=null;
    grIgnite();
    return;
  }
  return grPrevReleaseHeavy();
};
/* ---------- 文法動作：架勢 / 召喚 / 引爆（特殊/武學鍵攔截） ---------- */
function grStance(){
  const art=maCurArt(),p=G.player;
  const cdLeft=(G._grStanceCdUntil||0)-G.time;
  if(cdLeft>0){
    floater(p.x,p.y-66,"架勢訣冷卻中 "+cdLeft.toFixed(1)+"s","#e8cf96",15);
    return false;
  }
  const native=grNativeFn(art,"special")==="stance";
  const dur=native?1.8:1.2;
  G._grStanceT=dur;
  G._grStanceCdUntil=G.time+6;
  p.blocking=true;
  p.invuln=Math.min(p.invuln||0,.05); /* 架勢需可被卸勢判定觸發 */
  p.deflectT=Math.max(p.deflectT||0,dur);
  if(typeof domeFx==="function")domeFx("#8fc7dd");
  airRing(p.x,p.y,p.z+58,70,"#8fc7dd",.6);
  floater(p.x,p.y-70,"架勢訣·立架 "+dur.toFixed(1)+"s——卸勢成功觸發原特殊「"+
    art.moves.special.name+"」","#8fc7dd",15);
  G._grLastGrammar={id:"jiashi",dur:dur,at:G.time};
  updateHud();
  return true;
}
function grSummon(){
  const art=maCurArt(),p=G.player,def=curWeapon().def;
  if(G.martialCd>0){
    floater(p.x,p.y-66,"武學技冷卻中 "+G.martialCd.toFixed(1)+"s","#e8cf96",15);
    return false;
  }
  const native=["summon","maintain"].indexOf(grNativeFn(art,"martial"))>=0;
  const dur=native?12:8,sg=p.faceSign||1;
  G.martialCd=(art.moves.martial.cd||6);
  G._grSummon={t:dur,tick:.35,x:p.x+sg*84,y:p.y,artId:art.id,
    artName:art.name,moveName:art.moves.martial.name,wid:def.id,
    tickDur:native?.6:.8};
  G.deriveWindow=Math.max(G.deriveWindow,1.2);
  calliFx("脫手","#9a8ae0",36);
  groundRing(G._grSummon.x,G._grSummon.y,120,"#9a8ae0",.65,4.6);
  if(typeof ghostAt==="function")ghostAt(G._grSummon.x,G._grSummon.y,0,sg,def.id,"#6a5aa8");
  floater(p.x,p.y-72,"召喚訣·「"+art.moves.martial.name+"」脫手維持 "+dur+
    "s——自身可連段/易武","#c8bcf2",16);
  G._grLastGrammar={id:"zhaohuan",dur:dur,at:G.time};
  updateHud();
  return true;
}
function grAnomalyStacks(e){
  let n=(e.bleedStacks||0)+(e.shihun||0)+(e.armorBreak||0);
  if(e.bleed>0)n+=2;
  if(e.poison>0)n+=2;
  if(e.burn>0)n+=2;
  if(e.luopoT>0)n+=5;
  if(e.mark>0)n+=1;
  if(e.vuln>0)n+=2;
  if(e.freeze>0)n+=2;
  if(e.slow>0)n+=1;
  if(e.root>0)n+=1;
  return n;
}
function grDetonate(){
  const art=maCurArt(),p=G.player;
  const cdLeft=(G._grDetonateCdUntil||0)-G.time;
  if(cdLeft>0){
    floater(p.x,p.y-66,"引爆訣冷卻中 "+cdLeft.toFixed(1)+"s","#e8cf96",15);
    return false;
  }
  const targets=G.enemies.filter(function(e){
    return e.hp>0&&Math.hypot(e.x-p.x,(e.y-p.y)*2.2)<380&&grAnomalyStacks(e)>0;});
  if(!targets.length){
    floater(p.x,p.y-70,"引爆訣需異常層數——先疊流血/中毒/燃燒/失魂等異常",
      "#c9a0e0",15);
    return false;
  }
  const native=art&&(art.id==="jiuhengJian"||art.id==="xingyunBiao");
  let total=0;
  targets.forEach(function(e){
    const stacks=Math.min(14,grAnomalyStacks(e));
    total+=stacks;
    const dmg=skillDmg(.34*stacks)*(native?1.5:1);
    burst(e.x,e.y,"#c94a38",18,280);
    groundRing(e.x,e.y,86,"#c94a38",.55,4.4);
    floater(e.x,e.y-62,"引爆 "+stacks+" 層異常！","#ff8a70",16);
    e.bleedStacks=0;e.bleedStackT=0;e.bleed=0;e.poison=0;e.burn=0;
    e.shihun=0;e.luopoT=0;e.mark=0;e.armorBreak=0;e.vuln=0;
    e.freeze=0;e.slow=0;e.root=0;
    hitEnemy(e,dmg,{knock:260,knockAngle:e.x>=p.x?0:Math.PI,
      posture:26+stacks*4,launch:stacks>=6?420:0,noCrit:true});
  });
  G._grDetonateCdUntil=G.time+5;
  G.deriveWindow=Math.max(G.deriveWindow,1.3);
  calliFx("引爆","#b3392b",40);
  G.shake=Math.max(G.shake,8);
  floater(p.x,p.y-76,"引爆訣·共引爆 "+total+" 層異常（"+targets.length+
    " 名敵人，冷卻 5s）","#ff8a70",17);
  G._grLastGrammar={id:"yinbao",stacks:total,targets:targets.length,at:G.time};
  updateHud();
  return true;
}
/* ---------- 資源層落點：花費換強化 / 滿資源質變 / 易武互轉 ---------- */
function grApplyResCast(entry,art,resBefore){
  if(!G||!art)return;
  const agg=grResAgg();
  const r=grResRef(art);
  if(!r)return;
  const castKind=entry.kind==="martial"||entry.kind==="derive"||
    (entry.kind==="command"&&entry.cmd==="back");
  if(!castKind)return;
  /* 滿資源質變優先（取高不疊：同招不疊加花費強化） */
  if(agg.fullQual>0&&resBefore&&resBefore.frac>=.99&&
     G.time>=(G._grFullCdUntil||0)){
    const cost=r.max<=5?1:30;
    if(r.get()>=cost){
      grSpendRes(cost,art);
      G._grFullCdUntil=G.time+6;
      const p=G.player,def=curWeapon().def,sg=p.faceSign||1;
      G.pending.push({t:.18,fn:function(){
        if(!G||G.dead)return;
        meleeSwing({angle:sg>0?0:Math.PI,arc:170,range:def.range+44,
          dmgMult:1.15,postureMult:1.8,flow:6,launch:380,
          tags:["近戰","浮空"],fxKind:"derive",fxPower:.7,fxEmpowered:true});
        floater(p.x,p.y-84,"滿源質變·武器形態追加一擊！","#ecd28a",17);
      }});
      G.deriveWindow=Math.max(G.deriveWindow,1.6);
      G.perceptWindow=Math.max(G.perceptWindow,1.0);
      calliFx("滿源","#ecd28a",38);
      floater(p.x,p.y-76,"滿源訣·「"+r.name+"」滿觸發質變（耗 "+cost+"）",
        "#ecd28a",16);
      G._grLastRes={kind:"full",name:r.name,cost:cost,at:G.time};
      updateHud();
      return;
    }
  }
  if(agg.spend>0&&(entry.kind==="martial"||
     (entry.kind==="command"&&entry.cmd==="back"))){
    const cost=r.max<=5?1:agg.spend;
    if(r.get()>=cost&&grSpendRes(cost,art)){
      if(entry.kind==="martial"&&G.martialCd>0)G.martialCd*=.7;
      G.deriveWindow=Math.max(G.deriveWindow,1.6);
      const postMax=100+(typeof xinfaVal==="function"?xinfaVal("posture"):0);
      G.player.posture=Math.min(postMax,G.player.posture+15);
      floater(G.player.x,G.player.y-76,"灼源訣·耗「"+r.name+"」"+cost+
        " 換冷卻返還/派生窗/架勢","#e0654a",14);
      G._grLastRes={kind:"spend",name:r.name,cost:cost,at:G.time};
      updateHud();
    }
  }
}
const grPrevComboExec=comboExec;
comboExec=function(entry,isCancel){
  if(!G)return grPrevComboExec(entry,isCancel);
  const art=maCurArt();
  const gid=grGrammarId();
  const resBefore=grResInfo(art);
  /* 易武互轉：記錄離場資源 */
  let swapFrom=null;
  if(entry.kind==="swap"){
    const fromArt=art,toArt=maOtherArt();
    const aggFrom=grResAgg(G.activeSlot===1?1:0);
    const aggTo=grResAgg(G.activeSlot===1?0:1);
    const conv=Math.max(aggFrom.swapConvert,aggTo.swapConvert);
    if(conv>0&&fromArt&&toArt)
      swapFrom={fromArt:fromArt,toArt:toArt,conv:conv,
        info:grResInfo(fromArt),slotBefore:G.activeSlot};
  }
  if(entry.kind==="dodge"||entry.kind==="swap"){
    if(G._grLightCharge)G._grLightCharge=null; /* 閃避/易武取消輕擊蓄力 */
  }
  /* 文法攔截：特殊/武學鍵功能改寫 */
  let ok=null;
  if(entry.kind==="command"&&entry.cmd==="back"&&!G._grBypassSpecial){
    if(gid==="jiashi")ok=grStance();
    else if(gid==="yinbao")ok=grDetonate();
  }else if(entry.kind==="martial"&&gid==="zhaohuan"){
    ok=grSummon();
  }
  if(ok!==null){
    if(ok){
      const cs=typeof comboEnsure==="function"?comboEnsure():null;
      if(cs){const act=comboRegisterAct(entry.kind,entry.arg,entry.cmd);
        act.dur=.55;act.hit=true;
        act.fnType=gid==="jiashi"?"stance":gid==="yinbao"?"detonate":"summon";
        act.slot=entry.kind==="martial"?"martial":"special";
        act.tags=gid==="jiashi"?["架勢","卸勢"]:
          gid==="yinbao"?["引爆","範圍"]:["召喚","持續"];}
      grApplyResCast(entry,art,resBefore);
    }
    return ok;
  }
  ok=grPrevComboExec(entry,isCancel);
  if(ok){
    grApplyResCast(entry,art,resBefore);
    /* 燃心：原重擊併入派生 */
    if(entry.kind==="derive"&&G._grHeavyPending&&gid==="ranxin"){
      G._grHeavyPending=false;
      const p=G.player,def=curWeapon().def,sg=p.faceSign||1;
      G.pending.push({t:.16,fn:function(){
        if(!G||G.dead)return;
        meleeSwing({angle:sg>0?0:Math.PI,range:def.range*1.2,
          arc:Math.min(360,def.arc*1.35),dmgMult:1.7,knock:def.knock*1.7,
          postureMult:2.6,flow:10,tags:["近戰","蓄力","範圍"],
          fxKind:"heavy",fxPower:.65});
        floater(p.x,p.y-72,"燃心派生·原重擊「"+art.moves.heavy.name+"」！",
          "#ff8a70",16);
      }});
    }
    /* 易源互轉 */
    if(entry.kind==="swap"&&swapFrom&&G.activeSlot!==swapFrom.slotBefore){
      const toRef=grResRef(swapFrom.toArt);
      const fromRef=grResRef(swapFrom.fromArt);
      if(toRef&&fromRef&&toRef.key!==fromRef.key&&swapFrom.info){
        const gain=toRef.max*swapFrom.info.frac*swapFrom.conv;
        if(gain>0.5){
          toRef.gain(gain);
          floater(G.player.x,G.player.y-84,"易源訣·「"+swapFrom.info.name+
            "」轉「"+toRef.name+"」+"+Math.round(gain),"#7fd8b8",15);
          G._grLastRes={kind:"swap",from:swapFrom.info.name,
            to:toRef.name,gain:gain,at:G.time};
          updateHud();
        }
      }
    }
  }
  return ok;
};
/* ---------- 命中：資源獲取 / 燃心燃燒 / 春色蓄勢強化 ---------- */
const grPrevHitEnemy=hitEnemy;
hitEnemy=function(e,dmg,opts){
  const dealt=grPrevHitEnemy(e,dmg,opts);
  if(!G||!(dealt>0))return dealt;
  const art=maCurArt();
  const agg=grResAgg();
  if(agg.hit>0&&G.time>=(G._grHitGainCdUntil||0)){
    G._grHitGainCdUntil=G.time+.15;
    grGainRes(agg.hit,art,"源息命中");
  }
  const cs=typeof comboEnsure==="function"?comboEnsure():null;
  if(agg.derive>0&&cs&&cs.act&&cs.act.kind==="derive"&&
     G.time>=(G._grDeriveGainCdUntil||0)){
    G._grDeriveGainCdUntil=G.time+.5;
    grGainRes(agg.derive,art,"源息派生");
  }
  if(G._grIgniteT>0){
    e.burn=Math.max(e.burn||0,2.5);
    if(G.time>=(G._grIgniteGainCdUntil||0)){
      G._grIgniteGainCdUntil=G.time+.4;
      grGainRes(2,art,null);
    }
  }
  if(grGrammarId()==="xushi"&&art&&(art.id==="chunseSan"||art.id==="zhibiShan")&&
     G.time>=(G._grChunseGainCdUntil||0)){
    G._grChunseGainCdUntil=G.time+.3;
    grGainRes(3,art,art.id==="chunseSan"?"蓄勢回繁花":"蓄勢回露水");
  }
  return dealt;
};
/* ---------- 受傷：卸勢資源/架勢觸發、輕擊蓄力中斷 ---------- */
const grPrevDamage=damagePlayer;
damagePlayer=function(amount,opts){
  const charging=!!(G&&G._grLightCharge);
  const res=grPrevDamage(amount,opts);
  if(!G)return res;
  if(res==="deflect"){
    const agg=grResAgg();
    if(agg.deflect>0)grGainRes(agg.deflect,maCurArt(),"源息卸勢");
    if(G._grStanceT>0){
      G._grStanceT=0;
      G.player.blocking=false;
      const art=maCurArt();
      floater(G.player.x,G.player.y-78,"架勢訣·卸勢成功觸發原特殊「"+
        art.moves.special.name+"」！","#8fc7dd",17);
      G._grBypassSpecial=true;
      try{castSkill(1);}finally{G._grBypassSpecial=false;}
      G._grLastGrammar={id:"jiashi",triggered:true,at:G.time};
    }
  }
  if(charging&&G._grLightCharge&&res==="hit"){
    const shield=(G.maBuff&&G.maBuff.shieldAmt)||0;
    const unint=window.WUXIA_CHARGE_FLOAT?WUXIA_CHARGE_FLOAT.uninterrupt():null;
    if(unint&&unint.ok&&unint.sources.length){
      floater(G.player.x,G.player.y-72,
        "蓄力不中斷（"+unint.sources.join("、")+"）","#7fd8b8",14);
    }else if(shield<=0){
      G._grLightCharge=null;
      G.player.atkCd=Math.max(G.player.atkCd,.3);
      floater(G.player.x,G.player.y-72,"蓄力中斷！「蓄勢訣輕擊蓄力」·受擊",
        "#ff8a70",16);
      toast("<b>蓄力中斷</b>：蓄勢訣輕擊蓄力預設受擊中斷——不中斷靠蓄勢不中斷訣/詞條/護盾/霸體。");
    }else{
      floater(G.player.x,G.player.y-72,"蓄力不中斷（護盾）","#7fd8b8",14);
    }
  }
  return res;
};
/* ---------- 更新：文法計時器 / 脫手維持 / 輕擊蓄力釋放 ---------- */
const grPrevUpdate=update;
update=function(dt){
  grPrevUpdate(dt);
  if(!G||G.dead||G.paused)return;
  const p=G.player;
  if(G._grIgniteT>0){
    G._grIgniteT-=dt;
    if(Math.random()<dt*10)burst(p.x+rand(-16,16),p.y,"#e0654a",2,90);
    if(G._grIgniteT<=0)floater(p.x,p.y-64,"燃心狀態結束","#c9b18c",13);
  }
  if(G._grStanceT>0){
    G._grStanceT-=dt;
    if(G._grStanceT<=0){
      p.blocking=false;
      floater(p.x,p.y-64,"架勢訣·架勢結束（未觸發原特殊）","#c9b18c",13);
    }
  }
  if(G._grSummon){
    const s=G._grSummon;
    s.t-=dt;s.tick-=dt;
    if(Math.random()<dt*6&&typeof ghostAt==="function")
      ghostAt(s.x,s.y,0,p.faceSign||1,s.wid,"#6a5aa8");
    if(s.tick<=0&&s.t>0){
      s.tick=s.tickDur||.8;
      aoeHit(s.x,s.y,152,.62,{knock:150,posture:14});
      groundRing(s.x,s.y,152,"#9a8ae0",.45,3.4);
      airRing(s.x,s.y,58,66,"#c8bcf2",.4);
      floater(s.x,s.y-64,"脫手「"+s.moveName+"」打擊","#c8bcf2",12);
    }
    if(s.t<=0){
      floater(s.x,s.y-64,"召喚訣·脫手維持結束","#c9b18c",13);
      G._grSummon=null;
    }
  }
  if(G._grLightCharge){
    const held=G.time-G._grLightCharge.t0;
    const tier=grLightChargeTier(held);
    if(tier!==G._grLightCharge.tier){
      G._grLightCharge.tier=tier;
      if(tier>0)floater(p.x,p.y-66,"蓄勢"+["","一檔","二檔","滿檔"][tier],
        "#ecd28a",14);
    }
    if(!input.atkHeld)grReleaseLightCharge(held);
    else if(held>=1.15)grReleaseLightCharge(held); /* 滿檔自動釋放 */
  }
};
/* ---------- 戰鬥 HUD 精簡（自動收合 / 可切換展開） ---------- */
function grInCombat(){
  if(!G||G.dead)return false;
  if(modalOpen||G.paused)return false;
  const alive=G.enemies&&G.enemies.some(function(e){return e.hp>0;});
  return G.waveState==="fighting"&&(alive||(G.spawnQueue&&G.spawnQueue.length>0));
}
function grHudSlim(){
  if(!G)return false;
  if(G._grHudOverride==="expanded")return false;
  if(G._grHudOverride==="slim")return true;
  return grInCombat();
}
function grSetMiniText(){
  const parts=[];
  if(window.WUXIA_SETS&&typeof WUXIA_SETS.counts==="function"){
    const c=WUXIA_SETS.counts();
    const best=Object.keys(c).sort(function(a,b){return c[b]-c[a];})[0];
    const setDef=(WUXIA_SETS.sets||[]).find(function(s){return s.id===best;});
    if(best&&c[best]>0&&setDef)
      parts.push("套裝「"+setDef.name+"」"+c[best]+"/6 件");
  }
  const gr=grActiveGrammar();
  if(gr)parts.push("文法「"+gr.def.name+"」");
  const agg=grResAgg();
  if(agg.names.length)parts.push("資源寶石 "+agg.names.join("、"));
  return parts.join(" · ");
}
function grApplyHud(){
  if(!G)return;
  const combat=grInCombat();
  if(G._grWasCombat&&!combat)G._grHudOverride=null; /* 戰鬥結束重置手動展開 */
  G._grWasCombat=combat;
  const slim=grHudSlim();
  const body=document.body;
  if(body.classList.contains("gr-slim")!==slim)
    body.classList.toggle("gr-slim",slim);
  const hud=document.querySelector("#playerHud");
  if(hud){
    hud.title=slim?"戰鬥精簡 HUD（血/內力/武學資源/武學名/套裝件數）——點此或按 H 展開完整看板":
      "完整角色看板——戰鬥中自動收合，點此或按 H 切換";
    let mini=document.querySelector("#grSetMini");
    if(!mini){
      mini=document.createElement("div");
      mini.id="grSetMini";
      const anchor=document.querySelector("#martialLine");
      if(anchor&&anchor.parentNode)
        anchor.parentNode.insertBefore(mini,anchor.nextSibling);
      else hud.appendChild(mini);
    }
    const txt=grSetMiniText();
    if(mini.textContent!==txt)mini.textContent=txt;
    let tog=document.querySelector("#grHudToggle");
    if(!tog){
      tog=document.createElement("span");
      tog.id="grHudToggle";
      const line=hud.querySelector(".name-line");
      if(line)line.appendChild(tog);
    }
    const togTxt=slim?"展開 ⌄":"收合 ⌃";
    if(tog.textContent!==togTxt)tog.textContent=togTxt;
  }
}
function grToggleHud(){
  if(!G)return false;
  G._grHudOverride=grHudSlim()?"expanded":"slim";
  grApplyHud();
  toast(G._grHudOverride==="expanded"?
    "<b>HUD 已展開</b>：門派/武器/流派/套裝/蓄力浮空來源完整顯示（戰鬥結束自動恢復精簡）。":
    "<b>HUD 已收合</b>：戰鬥精簡看板（血/內力/武學資源/武學名/套裝件數）。");
  return grHudSlim();
}
(function(){
  const hud=document.querySelector("#playerHud");
  if(hud)hud.addEventListener("click",function(){grToggleHud();});
  addEventListener("keydown",function(e){
    if(e.repeat||!G||!document.body.classList.contains("playing")||modalOpen)return;
    if(e.code==="KeyH")grToggleHud();
  });
})();
const grPrevUpdateHud=updateHud;
updateHud=function(){
  grPrevUpdateHud();
  if(!G)return;
  grApplyHud();
  /* 動作按鈕名稱同步文法（手機/桌面共用） */
  const gid=grGrammarId(),art=maCurArt();
  if(!art)return;
  const setNm=function(id,txt){
    const el=document.querySelector(id);
    if(el&&txt&&el.textContent!==txt)el.textContent=txt;
  };
  if(gid==="ranxin"&&!G.heavyCharge)setNm("#heavyNm","燃心點燃");
  if(gid==="zhaohuan")setNm("#martialNm","脫手·"+art.moves.martial.name);
  if(gid==="xushi"&&art.id!=="chunseSan"&&art.id!=="zhibiShan")
    setNm("#lightNm",G._grLightCharge?"蓄勢蓄力":"輕擊·可蓄力");
};
/* ---------- 招式列功能標籤即時更新（文法改寫） ---------- */
function grAnnotateBar(){
  if(!G)return;
  const art=maCurArt();if(!art)return;
  const gr=grActiveGrammar(),gid=gr?gr.def.id:null;
  document.querySelectorAll("#skillBar [data-slot]").forEach(function(b){
    const slot=b.dataset.slot;
    const tag=b.querySelector(".slot-tag");
    const nm=b.querySelector(".nm");
    let stEl=b.querySelector(".kg-state");
    if(!stEl){stEl=document.createElement("span");
      stEl.className="kg-state";b.appendChild(stEl);}
    const setTag=function(t){if(tag&&tag.textContent!==t)tag.textContent=t;};
    const setNm=function(t){if(nm&&t&&nm.textContent!==t)nm.textContent=t;};
    const setState=function(t){if(stEl.textContent!==t)stEl.textContent=t;};
    b.classList.toggle("gr-grammar-on",
      !!gr&&gr.def.slot===slot);
    if(gid==="xushi"&&slot==="light"){
      setTag("輕·蓄力");
      if(G._grLightCharge){
        const held=G.time-G._grLightCharge.t0;
        setNm("蓄勢蓄力");
        setState("蓄力"+["…","一檔","二檔","滿檔"][grLightChargeTier(held)]+
          "·鬆開釋放");
        b.classList.add("ready");
      }else{
        setState(art.id==="chunseSan"?"原生蓄力·命中回繁花":
          art.id==="zhibiShan"?"原生蓄力·命中回露水":"按住蓄力（蓄勢訣）");
      }
      if(b.title.indexOf("蓄勢訣")<0)
        b.title+="\n文法「蓄勢訣」：輕擊鍵可蓄力，"+grConflictText(art,gr.def);
    }
    if(gid==="ranxin"&&slot==="heavy"){
      setTag("重·狀態");
      if(!G.heavyCharge)setNm("燃心點燃");
      const cd=(G._grIgniteCdUntil||0)-G.time;
      setState(G._grIgniteT>0?"燃心 "+G._grIgniteT.toFixed(1)+"s":
        cd>0?"燃心冷卻 "+cd.toFixed(1)+"s":"點按點燃·按住蓄力");
      if(b.title.indexOf("燃心訣")<0)
        b.title+="\n文法「燃心訣」：重擊鍵改狀態點燃，原重擊併入派生。"+
          grConflictText(art,gr.def);
    }
    if(gid==="ranxin"&&slot==="derive"&&G._grHeavyPending){
      setTag("派·原重擊");
      setState("追加原重擊「"+art.moves.heavy.name+"」");
      b.classList.add("ready");
    }
    if(gid==="jiashi"&&slot==="special"){
      setTag("特·架勢");
      setNm("架勢·卸勢觸發");
      const cd=(G._grStanceCdUntil||0)-G.time;
      setState(G._grStanceT>0?"立架中 "+G._grStanceT.toFixed(1)+"s":
        cd>0?"架勢冷卻 "+cd.toFixed(1)+"s":"卸勢→"+art.moves.special.name);
      if(G._grStanceT>0)b.classList.add("ready");
      if(b.title.indexOf("架勢訣")<0)
        b.title+="\n文法「架勢訣」：特殊鍵改架勢，卸勢成功觸發原特殊「"+
          art.moves.special.name+"」。"+grConflictText(art,gr.def);
    }
    if(gid==="zhaohuan"&&slot==="martial"){
      setTag("武·召喚");
      setNm("脫手·"+art.moves.martial.name);
      setState(G._grSummon?"脫手維持 "+G._grSummon.t.toFixed(1)+"s":"脫手維持·可易武");
      if(G._grSummon)b.classList.add("ready");
      if(b.title.indexOf("召喚訣")<0)
        b.title+="\n文法「召喚訣」：武學技改脫手維持，自身可易武。"+
          grConflictText(art,gr.def);
    }
    if(gid==="yinbao"&&slot==="special"){
      setTag("特·引爆");
      setNm("引爆異常");
      const mx=G.enemies.reduce(function(m,e){
        return Math.max(m,e.hp>0?grAnomalyStacks(e):0);},0);
      const cd=(G._grDetonateCdUntil||0)-G.time;
      setState(cd>0?"引爆冷卻 "+cd.toFixed(1)+"s":
        mx>0?"最高異常 "+mx+" 層·可引爆":"需異常層數");
      if(mx>0&&cd<=0)b.classList.add("ready");
      if(b.title.indexOf("引爆訣")<0)
        b.title+="\n文法「引爆訣」：特殊鍵改引爆全部異常層數。"+
          grConflictText(art,gr.def);
    }
  });
}
const grPrevBuildSkillBar=buildSkillBar;
buildSkillBar=function(){grPrevBuildSkillBar();grAnnotateBar();};
const grPrevUpdateSkillBar=updateSkillBar;
updateSkillBar=function(){grPrevUpdateSkillBar();grAnnotateBar();};
/* ---------- 寶石面板：傳奇文法槽（每武器一顆）＋資源層逐招提示 ---------- */
function grResPreviewText(def,art){
  if(!art)return def.desc;
  const rn=art.resource.name,m=def.mods||{};
  if(def.id==="yuanxi")
    return "逐招（資源「"+rn+"」）：輕擊/重擊/武學技命中 +"+m.resGainHit+
      "「"+rn+"」；卸勢成功 +"+m.resGainDeflect+"「"+rn+"」；派生命中 +"+
      m.resGainDerive+"「"+rn+"」——「"+art.name+"」資源循環加速。";
  if(def.id==="yiyuan")
    return "逐招（資源「"+rn+"」）：易武離開「"+art.name+"」時，「"+rn+
      "」依上限換算 50% 轉入副武學資源；切回時同理互轉。";
  if(def.id==="zhuoyuan")
    return "逐招（資源「"+rn+"」）：武學技「"+art.moves.martial.name+
      "」/特殊技「"+art.moves.special.name+"」施展時耗「"+rn+"」20，"+
      "換冷卻返還 30%、派生窗延長、架勢 +15。";
  if(def.id==="manyuan")
    return "逐招（資源「"+rn+"」）：「"+rn+"」滿時武學技「"+art.moves.martial.name+
      "」/特殊技「"+art.moves.special.name+"」/派生觸發質變追加一擊，耗「"+rn+"」30。";
  return def.desc;
}
function grSocketGrammar(slot,gem){
  const inst=grInstForSlot(slot),art=maArtForSlot(slot);
  if(!inst||!gem)return false;
  if(inst.grammarGem)G.gemBag.push(inst.grammarGem);
  inst.grammarGem=gem;
  G.gemBag=G.gemBag.filter(function(g){return g!==gem;});
  const d=grDefOf(gem);
  refreshGemState();buildSkillBar();updateHud();
  toast("文法寶石「<b>"+d.name+"</b>」鑲入"+(slot===0?"主":"副")+
    "武器「"+inst.name+"」傳奇文法槽——「"+art.name+"」鍵位功能已改寫，招式列標籤即時更新。"+
    (grConflictText(art,d)?"<br>"+grConflictText(art,d):""));
  return true;
}
function grUnsocketGrammar(slot){
  const inst=grInstForSlot(slot);
  if(!inst||!inst.grammarGem)return false;
  G.gemBag.push(inst.grammarGem);
  inst.grammarGem=null;
  refreshGemState();buildSkillBar();updateHud();
  return true;
}
function grGemPanelSection(){
  const art=maCurArt();
  const slotHtml=[0,1].map(function(slot){
    const inst=grInstForSlot(slot),a=maArtForSlot(slot);
    if(!inst||!a)return "";
    const gr=grGrammarOfInst(inst);
    const bag=G.gemBag.filter(grIsGrammarGem);
    return "<div class=\"gr-slot-card\"><h5>"+(slot===0?"主":"副")+"武器「"+
      inst.name+"」· 武學「"+a.name+"」傳奇文法槽（每武器限一顆）</h5>"+
      (gr?"<div><b style=\"color:#b3392b\">☆傳奇文法「"+gr.def.name+
        "」</b> Lv."+gr.gem.level+"<small style=\"display:block;color:var(--ink2);line-height:1.65\">"+
        gr.def.desc+"</small>"+grGrammarTableHtml(a,inst)+
        "<button class=\"small-btn\" data-gr-unsocket=\""+slot+"\">卸下「"+
        gr.def.name+"」</button></div>"
       :"<div>文法槽空——鑲入文法寶石改變此武器鍵位功能。"+
        grGrammarTableHtml(a,inst)+"</div>")+
      (bag.length?"<div class=\"gr-bag-row\">"+bag.map(function(g){
        const d=grDefOf(g);
        return "<button class=\"small-btn red\" data-gr-socket=\""+slot+":"+
          g.uid+"\" title=\""+d.desc+"\">鑲入「"+d.name+"」Lv."+g.level+
          "（"+d.fnLabel+"）</button>";
      }).join("")+"</div>"
       :"<small style=\"color:var(--ink2)\">寶石袋無文法寶石——精英/Boss 掉落、寶箱、偷師、商店取得（開局已贈蓄勢訣）。</small>")+
      "</div>";
  }).join("");
  const ownedRes=[];
  const seen={};
  const pushRes=function(g,where){
    if(!g||GR_RES_IDS.indexOf(g.defId)<0||seen[g.uid])return;
    seen[g.uid]=1;ownedRes.push({g:g,where:where});};
  if(G.artLoadouts)Object.keys(G.artLoadouts).forEach(function(id){
    G.artLoadouts[id].support.forEach(function(g){pushRes(g,"核心槽·"+id);});});
  (G.gemBag||[]).forEach(function(g){pushRes(g,"寶石袋");});
  G.inventory.forEach(function(inst){inst.sockets.forEach(function(s){
    pushRes(s.gem,"擴充槽");});});
  const resList=ownedRes.length?ownedRes.map(function(o){
    const d=gemDef(o.g);
    return "<div><b>"+d.name+"</b>（"+o.where+" Lv."+o.g.level+"）<span>"+
      d.desc+"；"+grResPreviewText(d,art)+"</span></div>";
  }).join(""):"<div><span>尚無資源層寶石——源息訣/易源訣（普通）、灼源訣/滿源訣（稀有）由掉落/寶箱/商店取得，鑲輔助槽。</span></div>";
  return "<div class=\"build-sec gr-gem-sec\"><h4>文法寶石 × 資源層寶石"+
    "<small> 文法改鍵位功能（傳奇文法槽）· 資源給節奏（輔助槽）</small></h4>"+
    "<p style=\"font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0 0 8px\">"+
    "<b>文法寶石</b>五顆：蓄勢訣（輕擊可蓄力）、燃心訣（重擊狀態點燃、原重擊併入派生）、"+
    "架勢訣（特殊改架勢、卸勢觸發原特殊）、召喚訣（武學技脫手維持可易武）、"+
    "引爆訣（特殊引爆異常層數）。每武器限一顆、綁武器保存，易武即換文法；"+
    "與原生/心法質變衝突時以文法寶石為準並提示。"+
    "<b>資源層寶石</b>只給節奏不給必選傷害，逐招提示依當前武學資源「"+
    (art?art.resource.name:"—")+"」顯示。</p>"+
    slotHtml+
    "<h4 style=\"margin-top:12px\">資源層寶石 · 逐招提示（當前「"+
    (art?art.name:"—")+"」資源「"+(art?art.resource.name:"—")+"」）</h4>"+
    "<div class=\"gr-grid\">"+resList+"</div></div>";
}
const grPrevOpenGems=openGems;
openGems=function(){
  grPrevOpenGems();
  if(!G)return;
  const box=document.querySelector("#modalBox");
  if(!box||box.querySelector(".gr-gem-sec"))return;
  /* 文法寶石不可鑲入一般插槽：袋中卡片停用並註明去向 */
  box.querySelectorAll("#gemBagWrap button").forEach(function(btn){
    const hit=GR_GEMS.find(function(d){
      return btn.textContent.indexOf(d.name)>=0;});
    if(!hit)return;
    btn.disabled=true;
    btn.classList.add("incompat");
    if(!btn.querySelector(".gr-card-note")){
      const note=document.createElement("small");
      note.className="gr-card-note";
      note.textContent="文法寶石請鑲入下方傳奇文法槽（每武器限一顆）";
      btn.appendChild(note);
    }
  });
  /* 資源寶石卡補逐招行 */
  const art=maCurArt();
  box.querySelectorAll("#gemBagWrap button").forEach(function(btn){
    if(btn.querySelector(".gr-res-note"))return;
    const hit=GR_RES_GEMS.find(function(d){
      return btn.textContent.indexOf(d.name)>=0;});
    if(!hit)return;
    const note=document.createElement("small");
    note.className="gr-res-note";
    note.textContent=grResPreviewText(hit,art);
    btn.appendChild(note);
  });
  const div=document.createElement("div");
  div.innerHTML=grGemPanelSection();
  box.appendChild(div.firstChild);
  box.querySelectorAll("[data-gr-socket]").forEach(function(b){
    b.onclick=function(){
      const parts=b.dataset.grSocket.split(":");
      const gem=G.gemBag.find(function(g){return g.uid===+parts[1];});
      if(gem&&grSocketGrammar(+parts[0],gem))openGems();
    };
  });
  box.querySelectorAll("[data-gr-unsocket]").forEach(function(b){
    b.onclick=function(){
      if(grUnsocketGrammar(+b.dataset.grUnsocket))openGems();
    };
  });
};
/* ---------- 面板說明：構築/說明/圖鑑/招式 ---------- */
function grSectionHtml(){
  const art=G?maCurArt():null;
  const gr=grActiveGrammar();
  return "<div class=\"build-sec gr-sec\"><h4>文法寶石 × 資源層 × 戰鬥 HUD 精簡"+
  "<small> 質變改鍵位 · 資源給節奏 · 戰鬥看板收合</small></h4>"+
  "<p style=\"font-size:13.5px;line-height:1.85;color:var(--ink2);margin:0\">"+
  "<b>文法寶石（傳奇文法槽，每武器限一顆）：</b>蓄勢訣輕擊可蓄力、"+
  "燃心訣重擊改狀態點燃（原重擊併入派生）、架勢訣特殊改架勢（卸勢成功觸發原特殊）、"+
  "召喚訣武學技改脫手維持（可易武）、引爆訣特殊改引爆異常層數。"+
  "招式列功能標籤即時更新，圖鑑/武學卡顯示改後鍵位語義；"+
  "與原生/心法質變衝突時以文法寶石為準，原生效果併入強化。"+
  (gr&&art?"當前武器文法「<b>"+gr.def.name+"</b>」："+
    grConflictText(art,gr.def):"當前武器文法槽空——到「寶石」面板鑲入。")+"<br>"+
  "<b>資源層寶石（輔助槽）：</b>源息訣命中/卸勢/派生額外武學資源、"+
  "灼源訣耗資源換冷卻/派生窗/架勢、易源訣易武資源互轉、"+
  "滿源訣滿資源下一招質變；只給節奏不給必選傷害，逐招提示依當前武學資源名。"+
  (art?"當前「"+art.name+"」資源「"+art.resource.name+"」："+
    grResInfo(art).text+"。":"")+"<br>"+
  "<b>戰鬥 HUD 精簡：</b>戰鬥中左上看板自動收合為血/內力/武學資源/武學名/"+
  "套裝件數小字（架勢細條），門派/武器/流派/套裝詳情/蓄力浮空來源在展開狀態與"+
  "暫停/構築面板；點看板或按 <b>H</b> 切換展開，非戰鬥維持完整資訊。"+
  "右上區域牌與側欄同步瘦身，手機版一併精簡。</p>"+
  "<div class=\"shop-row\"><button class=\"small-btn\" id=\"grHudToggleBtn\">"+
  (grHudSlim()?"展開 HUD 完整看板":"收合 HUD 精簡看板")+"</button></div></div>";
}
function grAppendSection(){
  const box=document.querySelector("#modalBox");
  if(!box||box.querySelector(".gr-sec"))return;
  const div=document.createElement("div");
  div.innerHTML=grSectionHtml();
  box.appendChild(div.firstChild);
  const b=document.querySelector("#grHudToggleBtn");
  if(b)b.onclick=function(){grToggleHud();b.textContent=
    grHudSlim()?"展開 HUD 完整看板":"收合 HUD 精簡看板";};
}
const grPrevOpenBuild=openBuild;
openBuild=function(){grPrevOpenBuild();if(G)grAppendSection();};
const grPrevHelp=openHelp;
openHelp=function(){grPrevHelp();grAppendSection();};
const grPrevCodex=openCodex;
openCodex=function(h){grPrevCodex(h);grAppendSection();};
const grPrevMoves=openMoveList;
openMoveList=function(){grPrevMoves();grAppendSection();};
/* 圖鑑/武學卡：改後鍵位語義 */
const grPrevArtCard=maArtCardHtml;
maArtCardHtml=function(art,slot){
  let html=grPrevArtCard(art,slot);
  const inst=grInstForSlot(slot||0);
  const table=grGrammarTableHtml(art,inst);
  const idx=html.lastIndexOf("<div class=\"shop-row\">");
  if(idx>0)html=html.slice(0,idx)+table+html.slice(idx);
  else html+=table;
  return html;
};
/* ---------- 取得 / 誤鑲回收 / 成長 ---------- */
const grPrevRollGem=rollGem;
rollGem=function(good){
  if(Math.random()<(good?.14:.09))
    return makeGem("support",choice(GR_GEMS).id,"pentagon");
  return grPrevRollGem(good);
};
const grPrevRefresh=refreshGemState;
refreshGemState=function(){
  if(G){
    /* 文法寶石誤入一般插槽時回收至寶石袋（文法槽專屬） */
    let ejected=0;
    const scan=function(get,set){
      const g=get();
      if(g&&grIsGrammarGem(g)){G.gemBag.push(g);set(null);ejected++;}
    };
    if(G.artLoadouts)Object.keys(G.artLoadouts).forEach(function(id){
      const lo=G.artLoadouts[id];
      lo.support.forEach(function(g,i){
        scan(function(){return lo.support[i];},
          function(v){lo.support[i]=v;});});
    });
    G.inventory.forEach(function(inst){
      inst.sockets.forEach(function(s){
        if(s.corrupted)return;
        scan(function(){return s.gem;},function(v){s.gem=v;});});
    });
    if(G.belt)G.belt.sockets.forEach(function(s){
      scan(function(){return s.gem;},function(v){s.gem=v;});});
    if(ejected)toast("文法寶石已回收至寶石袋——請鑲入武器<b>傳奇文法槽</b>（每武器限一顆）。");
  }
  return grPrevRefresh();
};
const grPrevGainXp=gainGemXp;
gainGemXp=function(n){
  grPrevGainXp(n);
  if(!G)return;
  G.inventory.forEach(function(inst){
    const g=inst.grammarGem;
    if(!g)return;
    g.xp+=n;
    const need=g.level*8;
    if(g.xp>=need&&g.level<10){g.xp-=need;g.level++;
      toast("文法寶石 <b>"+gemName(g)+"</b> 成長至 Lv."+g.level+"！");}
  });
};
/* ---------- 開局：起始文法/資源寶石 ---------- */
const grPrevStart=startGame;
startGame=function(sectIdx){
  grPrevStart(sectIdx);
  if(!G)return;
  G._grHudOverride=null;G._grWasCombat=false;
  G._grLightCharge=null;G._grIgniteT=0;G._grHeavyPending=false;
  G._grStanceT=0;G._grSummon=null;
  if(!G._grStarter){
    G._grStarter=true;
    if(G.gemBag){
      G.gemBag.push(makeGem("support","xushi","pentagon"));
      G.gemBag.push(makeGem("support","yuanxi"));
    }
  }
  refreshGemState();buildSkillBar();updateHud();
  setTimeout(function(){
    if(G&&!G.dead)toast(
      "<b>文法寶石</b>：寶石袋有傳奇「蓄勢訣」（輕擊可蓄力）與資源層「源息訣」——"+
      "到「寶石」面板鑲入武器傳奇文法槽（每武器限一顆）與輔助槽，招式列標籤即時更新。"+
      "戰鬥時左上看板自動精簡，點看板或按 H 展開。");
  },18500);
};
/* 重綁側欄按鈕 */
(function(){
  const wb=document.querySelector("#weaponsBtn");
  if(wb)wb.onclick=function(){openWeapons();};
  const bb=document.querySelector("#buildBtn");
  if(bb)bb.onclick=function(){openBuild();};
  const pb=document.querySelector("#pauseBtn");
  if(pb)pb.onclick=function(){openHelp();};
  const cb=document.querySelector("#codexBtn");
  if(cb)cb.onclick=function(){openCodex();};
  const gb=document.querySelector("#gemBtn");
  if(gb)gb.onclick=function(){openGems();};
})();
/* ---------- 樣式：精簡 HUD / 文法標籤 / 面板 ---------- */
(function(){
  const style=document.createElement("style");
  style.textContent=
   "#playerHud{pointer-events:auto;cursor:pointer;max-width:min(440px,94vw)}"+
   "#grHudToggle{margin-left:auto;font-size:11px;color:#e8cf96;font-weight:900;"+
   "border:1px solid rgba(232,207,150,.55);border-radius:20px;padding:1px 8px;white-space:nowrap}"+
   "#grSetMini{display:none;font-size:11px;line-height:1.45;color:#d8cba6;"+
   "white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
   "body.gr-slim #grSetMini{display:block}"+
   /* 左上看板精簡：血/內力/武學資源/武學名/套裝小字＋架勢細條 */
   "body.gr-slim #playerHud{min-width:0;width:min(252px,54vw);padding:6px 10px 7px}"+
   "body.gr-slim #playerHud .name-line{font-size:13px;gap:6px}"+
   "body.gr-slim #hudSeal{width:22px;height:22px}"+
   "body.gr-slim #hudSect{display:none}"+
   "body.gr-slim #weaponLine,body.gr-slim #styleLine,"+
   "body.gr-slim #setLine,body.gr-slim #cfLine{display:none}"+
   "body.gr-slim #martialLine{font-size:12.5px;line-height:1.4;margin-top:1px;"+
   "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-height:1.45em}"+
   "body.gr-slim #playerHud .bar{height:11px;margin-top:3px}"+
   "body.gr-slim #playerHud .bar .txt{font-size:9px}"+
   "body.gr-slim #playerHud .bar:has(#postureFill){height:5px}"+
   "body.gr-slim #playerHud .bar:has(#postureFill) .txt{display:none}"+
   "body.gr-slim #playerHud .bar:has(#flowFill),"+
   "body.gr-slim #playerHud .bar:has(#jingqiFill),"+
   "body.gr-slim #xpBar{display:none}"+
   /* 右上區域牌精簡 */
   "body.gr-slim #areaHud{padding:5px 10px}"+
   "body.gr-slim #areaName{font-size:19px}"+
   "body.gr-slim #waveLine{font-size:11.5px}"+
   "body.gr-slim #resLine{display:none}"+
   "body.gr-slim #bossHud{top:calc(64px + env(safe-area-inset-top,0px))}"+
   /* 側欄/招式列/輸入提示不遮戰場 */
   "body.gr-slim #sideBtns{top:calc(86px + env(safe-area-inset-top,0px));gap:5px}"+
   "body.gr-slim .side-btn{width:42px;height:42px;font-size:11px;opacity:.92}"+
   "body.gr-slim .side-btn .ic{font-size:16px}"+
   "body.gr-slim #inputHud{top:calc(158px + env(safe-area-inset-top,0px))}"+
   "body.gr-slim .skill-btn.slot{width:58px;height:62px}"+
   "body.gr-slim .skill-btn .ic{font-size:23px}"+
   "#skillBar .skill-btn.gr-grammar-on{outline:2px solid #b3392b;"+
   "box-shadow:0 0 12px rgba(179,57,43,.55)}"+
   "#skillBar .skill-btn.gr-grammar-on .slot-tag{color:#ffb59d;font-weight:900}"+
   ".gr-grammar{font-size:13px;line-height:1.7;margin:6px 0;padding:7px 10px;"+
   "border:1px solid rgba(179,57,43,.45);border-radius:7px;background:rgba(253,240,232,.65)}"+
   ".gr-slot-card{border:1px solid rgba(32,36,31,.25);border-radius:8px;"+
   "padding:9px 11px;margin:8px 0;background:rgba(255,252,244,.55)}"+
   ".gr-slot-card h5{margin:0 0 6px;font-size:14.5px}"+
   ".gr-bag-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}"+
   ".gr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));"+
   "gap:8px;margin-top:8px}"+
   ".gr-grid>div{border:1px solid rgba(32,36,31,.22);border-radius:8px;"+
   "padding:8px 10px;font-size:13px;background:rgba(255,252,244,.5)}"+
   ".gr-grid span{display:block;color:var(--ink2);font-size:12.5px;"+
   "line-height:1.6;margin-top:2px}"+
   ".gr-card-note,.gr-res-note{color:#b3392b;font-weight:700}"+
   "@media (pointer:coarse),(max-width:820px){"+
   "body.gr-slim #playerHud{width:min(208px,50vw);padding:5px 8px 6px}"+
   "body.gr-slim #martialLine{font-size:11.5px}"+
   "body.gr-slim #grSetMini{font-size:10px}"+
   "body.gr-slim #areaHud{max-width:40vw;padding:4px 8px}"+
   "body.gr-slim #areaName{font-size:16px}"+
   "body.gr-slim #waveLine{font-size:10.5px}"+
   "body.gr-slim #sideBtns{top:calc(76px + env(safe-area-inset-top,0px))}"+
   "body.gr-slim .side-btn{width:38px;height:38px;font-size:10px}"+
   "body.gr-slim #inputHud{top:calc(142px + env(safe-area-inset-top,0px));left:8px}"+
   "body.gr-slim .skill-btn.slot{width:42px;height:54px}"+
   "body.gr-slim .act-btn,body.gr-slim #atkBtn{width:50px;height:50px}"+
   "body.gr-slim #actionBar{grid-template-columns:repeat(4,50px)}"+
   "}"+
   "@media (max-width:640px){.gr-grid{grid-template-columns:1fr}}";
  document.head.appendChild(style);
})();
/* ---------- 驗證掛鉤 ---------- */
window.WUXIA_GRAMMAR={
  gems:GR_GEMS.map(function(d){return{id:d.id,name:d.name,slot:d.slot,
    fn:d.fn,fnLabel:d.fnLabel,desc:d.desc};}),
  resourceGems:GR_RES_GEMS.map(function(d){return{id:d.id,name:d.name,
    rarity:d.rarity||"common",desc:d.desc};}),
  active:function(){
    const gr=grActiveGrammar();
    return gr?{id:gr.def.id,name:gr.def.name,slot:gr.def.slot,
      weapon:gr.inst.name,level:gr.gem.level}:null;
  },
  grammarOf:function(slot){
    const gr=grGrammarOfInst(grInstForSlot(slot||0));
    return gr?{id:gr.def.id,name:gr.def.name,weapon:gr.inst.name}:null;
  },
  grant:function(id){
    const g=makeGem("support",id,GR_IDS.indexOf(id)>=0?"pentagon":undefined);
    G.gemBag.push(g);
    return{id:id,name:gemDef(g).name,uid:g.uid};
  },
  equip:function(id,slot){
    slot=slot==null?(G.activeSlot===1?1:0):slot;
    let g=(G.gemBag||[]).find(function(x){return x.defId===id;});
    if(!g){g=makeGem("support",id,"pentagon");G.gemBag.push(g);}
    const ok=grSocketGrammar(slot,g);
    return ok?{id:id,name:grDefOf(g).name,slot:slot,
      labels:window.WUXIA_GRAMMAR.labels()}:false;
  },
  unsocket:function(slot){
    return grUnsocketGrammar(slot==null?(G.activeSlot===1?1:0):slot);
  },
  labels:function(){
    return Array.prototype.map.call(
      document.querySelectorAll("#skillBar [data-slot]"),function(b){
        return{slot:b.dataset.slot,
          tag:(b.querySelector(".slot-tag")||{}).textContent||"",
          name:(b.querySelector(".nm")||{}).textContent||"",
          state:(b.querySelector(".kg-state")||{}).textContent||"",
          grammar:b.classList.contains("gr-grammar-on")};
      });
  },
  conflict:function(id,artId){
    const d=GR_GEMS.find(function(x){return x.id===id;});
    const art=artId?MA_BY_ID[artId]:maCurArt();
    return grConflictText(art,d);
  },
  table:function(slot){
    slot=slot||0;
    return grGrammarTableHtml(maArtForSlot(slot),grInstForSlot(slot));
  },
  resource:function(){return grResInfo();},
  resAgg:function(){return grResAgg();},
  gainRes:function(n){return grGainRes(n,maCurArt(),null);},
  setRes:function(n){const r=grResRef();if(r)r.set(n);updateHud();
    return grResInfo();},
  pressLight:function(){input.atkHeld=true;comboPressLight();
    return{charging:!!G._grLightCharge};},
  releaseLight:function(){input.atkHeld=false;
    if(G._grLightCharge)grReleaseLightCharge(G.time-G._grLightCharge.t0);
    return G._grLastGrammar||null;},
  ignite:function(){return grIgnite();},
  stance:function(){return grStance();},
  summon:function(){return grSummon();},
  detonate:function(){return grDetonate();},
  hud:function(){
    const hud=document.querySelector("#playerHud");
    const r=hud?hud.getBoundingClientRect():null;
    return{slim:grHudSlim(),combat:grInCombat(),
      override:G?G._grHudOverride||null:null,
      width:r?Math.round(r.width):0,height:r?Math.round(r.height):0,
      mini:(document.querySelector("#grSetMini")||{}).textContent||""};
  },
  toggleHud:function(){grToggleHud();return window.WUXIA_GRAMMAR.hud();},
  state:function(){
    return G?{grammar:window.WUXIA_GRAMMAR.active(),
      resource:grResInfo(),resAgg:grResAgg(),
      lightCharge:!!G._grLightCharge,igniteT:G._grIgniteT||0,
      heavyPending:!!G._grHeavyPending,stanceT:G._grStanceT||0,
      summon:G._grSummon?{t:G._grSummon.t,move:G._grSummon.moveName}:null,
      lastGrammar:G._grLastGrammar||null,lastRes:G._grLastRes||null,
      hud:window.WUXIA_GRAMMAR.hud()}:null;
  }
};
})();
