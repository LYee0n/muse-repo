/* ================= 四種勁路 / 流派 / 心法 / 奇術 ================= */
const PATHS={
feng:{name:"鋒銳",style:"裂空鋒流",res:"鋒意",color:"#bfe3d8",
bonus:"暴擊率 +8%，派生技必定暴擊",full:"鋒意滿溢：暴擊傷害大增"},
zhong:{name:"重勢",style:"鎮岳重流",res:"勢壓",color:"#d9a441",
bonus:"削架勢 +60%，蓄力期間減傷 +15%（蓄力不中斷需詞條/護盾/霸體狀態）",full:"勢壓滿溢：重擊瞬間蓄滿並震地"},
ji:{name:"疾影",style:"追風疾流",res:"疾勁",color:"#b98ae0",
bonus:"易武冷卻大減，易武技附帶突進，移速 +6%",full:"疾勁滿溢：招式冷卻快速回復"},
rou:{name:"柔控",style:"化勁柔流",res:"柔勁",color:"#4d9a82",
bonus:"控制時間 +40%，卸勢窗口更寬",full:"柔勁滿溢：周身化勁領域減速敵人"},
};
/* 每把武器的勁路、輕/重節奏、專屬武學技（原創命名） */
const WEAPON_META={
dao:["feng","重","斷浪三疊","向前踏步連劈三刀，刀刀逼退"],
qiang:["ji","輕","追魂連環槍","突進連刺，追著敵人打"],
jian:["feng","輕","流光劍舞","身隨劍走，繞身連刺三劍"],
ji:["zhong","重","橫掃千軍","大深度寬度橫掃並拖拽敵人"],
fu:["zhong","重","開山一斧","躍起重劈，破甲並震地"],
yue:["feng","重","月鉞迴旋斬","旋身斬擊，低血敵人直接斬殺"],
gou:["ji","輕","雙鉤鎖喉","鉤住最遠敵人扯到面前並定身"],
cha:["rou","重","飛叉挑山","直線突刺後上挑，整列挑飛"],
tang:["zhong","重","鳳翅開屏","扇面震波擊退並削架勢"],
gun:["rou","輕","瘋魔棍法","迴旋連打周身，磕飛暗器"],
shuo:["zhong","重","破陣衝鋒","持槊衝鋒貫穿整列敵人"],
bang:["ji","輕","打狗棒法","專打要害連敲，必定暈眩"],
bian:["rou","輕","靈蛇纏身","長鞭纏住前方所有敵人"],
jian2:["feng","重","鐧打鐵布衫","重鐧連砸，無視護甲大削架勢"],
chui:["zhong","重","雷錘震九州","雙錘砸地，全周震暈"],
zhua:["ji","輕","分筋錯骨手","擒拿最近敵人，定身吸血"],
guai:["ji","輕","雙拐亂打","左右開弓五段連打"],
liuxing:["rou","重","流星趕月環","流星繞身加速旋轉，環帶絞殺"],
};
WEAPONS.forEach(w=>{const m=WEAPON_META[w.id];w.path=m[0];w.rhythm=m[1];w.martial=m[2];w.martialDesc=m[3];});
/* ================= 十八般武器招式組：招式由當前武器決定 =================
   每把武器：輕擊三段 / 重擊蓄力 / 派生 / 感知反制 / 偏好專屬派生 / 四招(1-4)
   門派只決定勁路傾向、被動、輕功與偏好加成；換武器即換整組招式。 */
const KIND_DESC={
rush3:"持{w}突進連擊三段，第三段重擊擊退",thrust3:"持{w}直線連扎三下，貫穿整列敵人",
multi:"持{w}貼身連打五段，最後一段爆發擊退",proj:"凝內力於{w}，化作劍氣直線貫穿（遠程，耗內力）",
guard:"以{w}架勢格擋 1 秒並磕飛暗器，卸勢窗口大開",rain:"{w}影自天而降，轟擊瞄準區域",
spin:"旋身以{w}橫掃周身 360°，擊退所有敵人",sweep:"以{w}超大深度寬度橫掃，震退前方敵人",
charge:"按一次開始蓄力、再按釋放{w}重擊，蓄越久範圍越大越痛",rage:"血氣上湧：5 秒攻速移速提升，{w}命中吸血",
leap:"躍向瞄準處以{w}重擊落地，震飛周圍敵人",launch:"以{w}前方上挑，把面前敵人挑上半空",
spinGuard:"{w}迴旋護身 3 秒：傷近身敵、磕飛所有暗器",zoneSlow:"在瞄準處佈下{w}勢範圍，敵人減速並持續受傷",
zonePoison:"在瞄準處放出毒霧，敵人中毒持續掉血",pull:"以{w}把遠處敵人硬生生扯到面前並定身",
root:"以{w}纏住前方敵人，使其動彈不得",stunGrab:"以{w}擒住最近敵人：定身且受傷加深",
stance:"醉步身法 4 秒：高閃避，被打自動以{w}反擊",quake:"以{w}重擊地面，震暈周身並大削架勢",
dashLine:"持{w}衝鋒貫穿整列敵人"};
const WEAPON_MOVES={
dao:{light:["迎風劈","橫掃千軍","回身撩斬"],heavy:"斷岳重劈",derive:"血浪追劈",counter:"迎鋒斷腕",exclusive:"狂刀追魂",
 skills:[["血戰八方","八","spin",6,16],["蓄力斷岳","蓄","charge",8,20],["血氣狂潮","狂","rage",14,0],["怒斬追魂","怒","leap",7,18]]},
qiang:{light:["青龍扎喉","橫攔千軍","回馬拿槍"],heavy:"破陣重扎",derive:"追魂回馬槍",counter:"撥槍反扎",exclusive:"七探蛇盤槍",
 skills:[["直搗黃龍","直","thrust3",4.2,14],["挑簾飛槍","挑","launch",6,16],["回馬槍","回","dashLine",6.5,18],["梨花槍雨","梨","rain",15,40]]},
jian:{light:["白虹刺日","挑簾劍式","回風挽劍"],heavy:"凝鋒重刺",derive:"裂空追劍",counter:"截劍反刺",exclusive:"萬劍追魂",
 skills:[["連環三劍","連","rush3",4.5,14],["破空劍氣","氣","proj",3.2,22],["回風格擋","擋","guard",7,10],["萬劍歸宗","萬","rain",16,45]]},
ji:{light:["月牙啄擊","方天橫掃","鉤拖回戟"],heavy:"劈山重戟",derive:"鉤魂追戟",counter:"架戟反啄",exclusive:"方天畫戟·破",
 skills:[["橫掃千軍","掃","sweep",5.5,16],["鉤拖千軍","鉤","pull",7,18],["挑飛月牙","挑","launch",6.5,16],["破陣方天","破","leap",8,22]]},
fu:{light:["開山一劈","橫掄千鈞","回身劈浪"],heavy:"劈山重斧",derive:"追風劈浪",counter:"架斧反劈",exclusive:"盤古開天斧",
 skills:[["開山三斧","開","rush3",5.5,16],["蓄力劈山","蓄","charge",8,20],["血斧狂潮","狂","rage",14,0],["躍劈震地","躍","leap",7.5,20]]},
yue:{light:["迎頭斬鉞","旋身月鉞","回鉞斷喉"],heavy:"斷首重鉞",derive:"追魂月鉞",counter:"格鉞反斬",exclusive:"月鉞斬首令",
 skills:[["月鉞迴旋","月","spin",6,16],["蓄力斬首","蓄","charge",8,20],["斬首狂潮","狂","rage",14,0],["飛鉞追魂","飛","leap",7,18]]},
gou:{light:["勾腕奪兵","倒鉤拉扯","雙鉤鎖喉"],heavy:"重鉤鎖拿",derive:"追鉤擒拿",counter:"勾腕反拿",exclusive:"雙鉤奪命鎖",
 skills:[["倒鉤擒拿","鉤","pull",6,16],["鎖喉擒拿","鎖","stunGrab",9,18],["勾兵格擋","擋","guard",7,10],["飛鉤追魂","飛","rush3",6.5,18]]},
cha:{light:["三股扎叉","挑簾飛叉","回叉橫掃"],heavy:"重叉挑山",derive:"追叉挑飛",counter:"架叉反挑",exclusive:"飛叉挑山令",
 skills:[["直叉連扎","直","thrust3",4.5,14],["挑簾式","挑","launch",6,16],["叉影護身","護","spinGuard",11,22],["飛叉破陣","飛","dashLine",7,20]]},
tang:{light:["鳳翅震鏜","橫掃鳳翅","回鏜震波"],heavy:"鳳翅重震",derive:"追鏜震波",counter:"架鏜反震",exclusive:"鳳翅開屏·震",
 skills:[["鳳翅震波","震","sweep",5.5,16],["蓄力震鏜","蓄","charge",8,20],["鏜影護身","護","spinGuard",11,22],["震地鳳翅","地","quake",9,26]]},
gun:{light:["當頭劈棍","橫掃棍影","迴風棍影"],heavy:"重棍砸山",derive:"追風棍影",counter:"架棍反打",exclusive:"瘋魔棍法·狂",
 skills:[["連環棍法","連","multi",4.8,14],["挑簾棍式","挑","launch",6,16],["迴風護身","迴","spinGuard",11,22],["羅漢棍陣","陣","zoneSlow",15,36]]},
shuo:{light:["破陣扎槊","橫攔重槊","衝鋒回槊"],heavy:"破陣重槊",derive:"追槊衝鋒",counter:"撥槊反扎",exclusive:"破陣槊·千軍",
 skills:[["破陣衝鋒","衝","dashLine",6,18],["連環扎槊","扎","thrust3",5,16],["挑飛重槊","挑","launch",6.5,16],["千軍破陣","千","leap",8.5,24]]},
bang:{light:["當頭棒喝","掃腿絆棒","連環敲打"],heavy:"重棒悶棍",derive:"打狗追棒",counter:"架棒反敲",exclusive:"打狗棒法·纏",
 skills:[["連環棒法","連","multi",4.8,14],["點穴棒法","穴","stunGrab",9,18],["醉八仙棒","醉","stance",13,20],["棒打雙犬","雙","sweep",6,16]]},
bian:{light:["靈蛇抽鞭","纏身索命","回鞭拉扯"],heavy:"重鞭裂空",derive:"追鞭纏身",counter:"卸鞭反纏",exclusive:"九節鞭·鎖魂",
 skills:[["靈蛇纏身","纏","root",7,18],["連環抽鞭","抽","multi",5,14],["鞭影護身","護","spinGuard",11,22],["纏拉千軍","拉","pull",8,20]]},
jian2:{light:["迎頭砸鐧","橫掄鐵鐧","回鐧破甲"],heavy:"破硬重鐧",derive:"追鐧砸甲",counter:"架鐧反砸",exclusive:"雙鐧破金鐘",
 skills:[["連環砸鐧","砸","rush3",5.5,16],["蓄力破硬","蓄","charge",8,20],["鐧影格擋","擋","guard",7,10],["震地砸鐧","震","quake",9,26]]},
chui:{light:["掄錘開山","迎頭砸錘","震地雷錘"],heavy:"泰山壓頂錘",derive:"追錘震地",counter:"架錘反砸",exclusive:"雙錘震九州",
 skills:[["掄錘三砸","掄","rush3",6,16],["蓄力震地","蓄","charge",8.5,22],["雷錘震地","震","quake",9,26],["飛錘壓頂","飛","leap",8,22]]},
zhua:{light:["擒拿鎖腕","分筋錯骨","摔投擒拿"],heavy:"重手鎖喉",derive:"追拿摔投",counter:"卸手反擒",exclusive:"分筋錯骨·絕",
 skills:[["飛抓擒拿","抓","pull",6,16],["鎖喉點穴","穴","stunGrab",9,18],["影步擒拿","影","rush3",6,16],["擒拿摔投","摔","launch",7,20]]},
guai:{light:["左拐橫打","右拐回打","雙拐連環"],heavy:"雙拐重打",derive:"追拐連打",counter:"架拐反打",exclusive:"雙拐亂打·絕",
 skills:[["雙拐連打","連","multi",4.5,14],["點穴拐法","穴","stunGrab",9,18],["拐影護身","護","spinGuard",11,22],["醉拐步法","醉","stance",13,20]]},
liuxing:{light:["甩星探路","繞身飛星","回星砸落"],heavy:"重星壓頂",derive:"追星趕月",counter:"卸星反砸",exclusive:"流星趕月·環",
 skills:[["流星繞身","繞","spin",6.5,16],["飛星追魂","飛","rush3",6,16],["星環護身","環","spinGuard",11,22],["流星雨落","雨","rain",15,40]]},
};
function movesOf(def){return WEAPON_MOVES[def.id];}
function weaponSkills(def){return movesOf(def).skills.map(s=>({name:s[0],icon:s[1],kind:s[2],cd:s[3],cost:s[4],
 desc:KIND_DESC[s[2]].split("{w}").join(def.name)}));}
/* 偏好武器：招式威力/效率全開並追加偏好追擊（不改招名）；非偏好：招式完整可用，耗內 +15%、冷卻 +10%、威力略降 */
function skillCost(sk,def){return Math.round(sk.cost*(isMastery(def.id)?1:1.15));}
function skillCd(sk,def){return sk.cd*(isMastery(def.id)?1:1.1)*skillCdMult();}
function weaponSkillMult(def){return isMastery(def.id)?1:.88;}
function deriveName(def){const m=movesOf(def);return m.derive;} /* 派生名恆為當前武學派生；門派偏好只給威力/追擊，不改招名 */
const DASH_MOVES={dao:"疾風劈",qiang:"疾風扎槍",jian:"疾風刺劍",ji:"疾風啄戟",fu:"疾風劈斧",yue:"疾風斬鉞",
gou:"疾風勾拿",cha:"疾風扎叉",tang:"疾風震鏜",gun:"疾風劈棍",shuo:"疾風衝槊",bang:"疾風敲棒",
bian:"疾風抽鞭",jian2:"疾風砸鐧",chui:"疾風掄錘",zhua:"疾風擒拿",guai:"疾風雙拐",liuxing:"疾風甩星"};
Object.keys(WEAPON_MOVES).forEach(id=>WEAPON_MOVES[id].dash=DASH_MOVES[id]);
function movesSummary(def){const m=movesOf(def);
 const an=window.WUXIA_AIR&&WUXIA_AIR.names(def.id);
 return `輕擊「${m.light.join("·")}」重擊「${m.heavy}」武學技「${def.martial}」派生「${m.derive}」感知反制「${m.counter}」衝刺「${m.dash}」`+
  (an?`空中輕「${an[0]}」空重「${an[1]}」空武「${an[2]}」空特「${an[3]}」`:"");}
/* 招式標籤：輔助寶石靠標籤作用，只強化標籤吻合的招式（基礎招與寶石招皆可被支援） */
const KIND_TAGS={rush3:["近戰","位移"],thrust3:["近戰"],multi:["近戰"],proj:["投射"],guard:["卸勢"],
rain:["範圍"],spin:["近戰","範圍"],sweep:["近戰","範圍"],charge:["近戰","蓄力","範圍"],rage:["持續"],
leap:["近戰","位移","範圍"],launch:["近戰","浮空"],spinGuard:["近戰","範圍","持續"],zoneSlow:["範圍","持續"],
zonePoison:["範圍","持續"],pull:["近戰","位移"],root:["近戰","持續"],stunGrab:["近戰"],stance:["持續"],
quake:["近戰","範圍"],dashLine:["近戰","位移"]};
const GEM_KIND_TAGS={projectile:["投射"],dashmulti:["近戰","位移"],quake:["近戰","範圍"],sweep:["近戰","範圍"],
dashline:["近戰","位移"],grab:["近戰","位移"],launch:["近戰","浮空"],root:["近戰","持續"],
spin:["近戰","範圍","持續"],posture:["近戰"]};
/* 輔助寶石標籤（意圖）：效果意圖可遷移，形態由武器決定 */
const SUPPORT_TAGS={guangxiu:["範圍"],lianhuan:["近戰"],paisheng:["近戰"],poshifu:["近戰"],
jixu:["蓄力"],chenxu:["蓄力"],huiqi:["近戰"],xuecao:["近戰","持續"],dianxue:["近戰"],
cuili:["持續"],liehuo:["持續"],canying:["位移"],jianqi:["投射"],chujue:["處決"],
fanzhen:["卸勢"],xieshi:["卸勢"],yiwu:["位移"],qinggong:["位移"],sancai:["投射"],
yixing:["蓄力","位移"],xieshiying:["卸勢"],xuebaofu:["近戰"],dubao:["持續"],
fanzhenyu:["卸勢","範圍"],wanjian:["投射"],guiying:["位移","卸勢"],bumie:["卸勢"],xuemo:["近戰"]};
function supportTagsOf(defId){return SUPPORT_TAGS[defId]||[];}
/* 質變轉譯：同一意圖（如三才多重）在不同武器上表現不同，軌跡與範圍形狀必須轉譯而非複製 */
function translateText(def,n){
  const num=["","一道","兩道","三道","四道","五道","六道"][Math.min(6,n)]||n+"道";
  const form={jian:"劍氣",dao:"刀氣",chui:"震地波",fu:"劈地波",jian2:"砸地波",tang:"震波",
    bian:"鞭影",liuxing:"星影",gou:"鉤影",qiang:"突刺殘影",shuo:"衝槊殘影",cha:"扎叉殘影",
    ji:"啄擊殘影",gun:"棍影",bang:"棒影",guai:"拐影",zhua:"擒拿殘影",yue:"鉞影",shan:"風刃",san:"傘影",shengbiao:"鏢影",shoujia:"拳風",shuangdao:"刀光"}[def.id]||"殘影";
  return form.includes("殘影")?num.replace("道","段")+form:num+form;
}
function translatedStrikes(def,n,mult,baseDmg){
  /* 多重意圖轉譯為當前武器形態的追加打擊 */
  const p=G.player;
  calliFx(translateText(def,n)+"！","#c8bcf2",28);
  for(let j=0;j<n;j++)G.pending.push({t:.1+j*.14,fn:()=>{if(G.dead)return;
    if(["chui","fu","jian2","tang"].includes(def.id)){ /* 錘/斧/鐧/鏜：震地波逐道推進 */
      G.shake=Math.max(G.shake,6);
      const wx=p.x+aimSign()*(40+j*52);
      addFx({type:"wave",x:wx,y:p.y,vx:aimSign()*300,r:78+j*20,color:weaponVfx(def).c2,max:.5,width:4.4});
      groundRing(wx,p.y,92+j*22,weaponVfx(def).c2,.55,4);
      addFx({type:"cracks",x:wx,y:p.y,r:64+j*16,color:"#2b2f2b",max:.7,seeds:Array.from({length:6},()=>rand(0,6.28))});
      aoeHit(wx,p.y,96+j*22,1.05*mult,{posture:36,knock:300,stun:.35});
      dustPuff(wx,p.y,13,aimSign());leafBlast(wx,p.y,aimSign(),6);
      burst(wx,p.y,"#c9b18c",14,220);
    }else if(["jian","dao"].includes(def.id)){ /* 劍/刀：劍氣/刀氣 */
      spawnSwingFx(def,{kind:"derive",step:j%3,power:.5,range:def.range+44});
      spawnProj({x:p.x+aimSign()*24,y:p.y,vx:aimSign()*780,vy:(j-(n-1)/2)*40,r:13,life:.8,z:52,
        dmg:skillDmg(1.15*mult),kind:"swordqi",pierce:true,posture:24});
    }else if(["bian","liuxing","gun"].includes(def.id)){ /* 鞭/流星/棍：鞭影/星影/棍影錯位重演 */
      spawnSwingFx(def,{kind:"derive",step:j%3,power:.45,range:def.range+30,
        y:beltY(p.y+(j-(n-1)/2)*44)});
      meleeSwing({angle:aimAngle(),range:def.range+30,arc:def.arc+16,dmgMult:.95*mult,postureMult:1.2,flow:3,
        weaponDef:def,baseDmg:baseDmg||effBaseDmg(),tags:["近戰","位移"],fxKind:"derive",fxStep:j%3,fxPower:.4});
    }else{ /* 槍/槊/叉/戟等：突刺殘影分身 */
      ghostAt(p.x-aimSign()*(18+j*22),p.y,p.z,aimSign(),def.id,"#4a4468");
      meleeSwing({angle:aimAngle(),range:def.range+30,arc:def.arc+16,dmgMult:.95*mult,postureMult:1.2,flow:3,
        weaponDef:def,baseDmg:baseDmg||effBaseDmg(),tags:["近戰","位移"],fxKind:"derive",fxStep:j%3,fxPower:.45});
    }}});
}
/* 標籤支援聚合：當前武器上標籤吻合的輔助寶石，強化基礎招式 */
function supportTagMods(tags){
  const m={range:0,arc:0,dmg:0,posture:0,extraHits:0,extraProj:0,chain:0,afterimage:0,
    bleed:0,poison:0,burn:0,stunChance:0,innerGain:0,flowGain:0};
  if(!G||!tags||!tags.length)return m;
  const inst=curInst();if(!inst)return m;
  inst.sockets.forEach((s,i)=>{
    if(!s.gem||s.gem.kind!=="support")return;
    if(!supportTagsOf(s.gem.defId).some(t=>tags.includes(t)))return;
    const scale=gemScale(inst,s,s.gem)*(1+(effGemLevel(inst,s.gem)-1)*.18);
    const mods=gemDef(s.gem).mods;
    Object.keys(mods).forEach(k=>{
      if(k==="extraHits"||k==="extraProj"||k==="chain")m[k]+=Math.round(mods[k]*scale);
      else if(k in m)m[k]+=mods[k]*scale;
    });
  });
  return m;
}

const SECT_DUAL={sword:["jian","dao"],blade:["dao","fu"],staff:["gun","qiang"],tang:["zhua","bian"],fist:["bang","guai"]};

const XINFA=[
{id:"pojun",name:"破軍心法",path:"feng",desc:"暴擊率 +6%，暴擊傷害 +25%（鋒銳武學全效）",fx:{crit:.06,critDmg:.25}},
{id:"budong",name:"不動明王訣",path:"zhong",desc:"架勢上限 +40，格擋扣架勢減半（重勢全效）",fx:{posture:40,block:.5}},
{id:"zhuifeng",name:"追風訣",path:"ji",desc:"移速 +7%，易武技傷害 +35%（疾影全效）",fx:{speed:.07,swap:.35}},
{id:"huajin",name:"化勁訣",path:"rou",desc:"卸勢窗口 +60%，控制時間 +30%（柔控全效）",fx:{deflect:.6,control:.3}},
{id:"hunyuan",name:"混元功",path:null,desc:"氣血上限 +40，內力回復 +30%（通用）",fx:{hp:40,innerRegen:.3}},
{id:"tiebu",name:"鐵布衫",path:null,desc:"護甲 +6，架勢回復 +50%（通用）",fx:{def:6,postureRegen:.5}},
{id:"juqi",name:"聚氣訣",path:null,desc:"勁路資源獲取 +40%（通用）",fx:{flow:.4}},
{id:"shayi",name:"殺意訣",path:null,desc:"派生技與處決傷害 +35%（通用）",fx:{derive:.35}},
];
const QISHU=[
{id:"jiemai",name:"截脈指",icon:"截",cost:30,cd:12,desc:"隔空點穴：最近敵人定身 2 秒"},
{id:"yunshou",name:"雲手推山",icon:"雲",cost:25,cd:10,desc:"太極雲手把周身敵人推開並削架勢"},
{id:"jinglei",name:"驚雷吼",icon:"吼",cost:40,cd:16,desc:"獅吼功：周身敵人暈眩並大削架勢"},
{id:"jinzhong",name:"金鐘護體",icon:"鐘",cost:35,cd:18,desc:"3 秒金鐘罩：大幅減傷且不被擊退"},
{id:"tayue",name:"踏月留香",icon:"月",cost:20,cd:9,desc:"凌空踏月：向瞄準方向長距離飛掠"},
{id:"huichun",name:"回春訣",icon:"春",cost:45,cd:20,desc:"運功療傷：回復 30% 氣血"},
];
function xinfaVal(key){
if(!G||!G.xinfaEq)return 0;let v=0;const curPath=curWeapon().def.path;
G.xinfaEq.forEach(id=>{const x=XINFA.find(a=>a.id===id);if(!x||x.fx[key]==null)return;
const full=!x.path||x.path===curPath;v+=x.fx[key]*(full?1:.5);});
return v;
}
function styleInfo(){
const a=WBY[G.inventory.find(i=>i.uid===G.equippedUid).wid],b=WBY[G.inventory.find(i=>i.uid===G.subUid).wid];
if(a.path===b.path)return{active:true,path:a.path,name:PATHS[a.path].style,bonus:PATHS[a.path].bonus};
return{active:false,path:null,name:"混搭雙武學",bonus:"無流派聯動，但打法互補（同勁路雙武學可成流派）"};
}
function flowGain(n){
if(!G||G.flowFull>0)return;
const path=curWeapon().def.path;
if(path===G.sect.pathPref)n*=1.2; /* 門派勁路傾向：偏好勁路資源獲取 +20% */
G.flow[path]=clamp((G.flow[path]||0)+n*(1+xinfaVal("flow")),0,100);
if(G.flow[path]>=100){G.flow[path]=0;G.flowFull=6;G.flowPath=path;
banner(PATHS[path].res+"滿溢",PATHS[path].full);
if(path==="ji")G.cds=G.cds.map(c=>c*.4);
burst(G.player.x,G.player.y,PATHS[path].color,26,220);
flashFx(PATHS[path].color);
groundRing(G.player.x,G.player.y,150,PATHS[path].color,.7,5);
airRing(G.player.x,G.player.y,G.player.z+60,84,PATHS[path].color,.6);
leafBlast(G.player.x,G.player.y,G.player.faceSign,10);}
}

/* ================= 開局 ================= */
function startGameBase(sectIdx){
const sect=SECTS[sectIdx];uidSeq=1;
const [mainWid,subWid]=SECT_DUAL[sect.id];
const main=makeWeapon(mainWid,1),sub=makeWeapon(subWid,0);
G={
sect,level:1,xp:0,xpNext:60,gold:70,potions:3,kills:0,wave:0,areaIdx:0,
inventory:[main,sub],equippedUid:main.uid,subUid:sub.uid,activeSlot:0,
gear:{def:0,dmgPct:0,speedPct:0,crit:0,hp:0},gearNames:[],
meridians:{},meridianPts:0,
xinfaOwned:["hunyuan","juqi"],xinfaEq:["hunyuan","juqi"],
qishuOwned:["yunshou","tayue"],qishuEq:["yunshou","tayue"],qishuCds:[0,0],jingqi:60,
flow:{feng:0,zhong:0,ji:0,rou:0},flowFull:0,flowPath:null,
assistDeflect:true,timeScale:1,assistScale:1,hitstop:0,slowmo:0,
shakeOn:!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),
segLeft:80,segRight:1160,gateX:1290,locked:true,chests:[],
player:{x:240,y:(BELT.top+BELT.bot)/2,z:0,vz:0,jumps:0,fallAtk:false,airCombo:0,vx:0,vy:0,r:17,hp:sect.hp,inner:sect.inner,face:0,faceSign:1,
posture:100,blocking:false,deflectT:0,stagger:0,invuln:0,swingT:0,swingDir:0,swingWeapon:null,
atkCd:0,comboStep:0,comboT:0,needles:21,needleT:0,qingCharges:sect.id==="fist"?2:1,qingRecharge:0,
walkT:0,hurtT:0,dead:false},
cds:[0,0,0,0,0],martialCd:0,swapCd:0,deriveWindow:0,perceptWindow:0,charge:null,heavyCharge:null,
buffs:{rage:0,block:0,spin:0,stealth:0,stance:0,jinzhong:0},
enemies:[],projs:[],zones:[],particles:[],floaters:[],fx:[],drops:[],decoys:[],pending:[],shrines:[],
spawnQueue:[],spawnT:0,waveState:"intro",waveT:1.0,combo:0,comboTimer:0,shake:0,paused:false,dead:false,dodgeCd:0,
cam:{x:520,y:450},time:0,decor:makeDecor(),bossRef:null,
};
G.player.hp=maxHp();
document.body.classList.add("playing");
$("#hudSeal").src=artSrc("emblem-"+sect.id);
$("#hudSect").textContent=sect.name;
initGems();buildSkillBar();buildActionBar();buildGemBar();resize();updateHud();
const st=styleInfo();
banner(sect.name,`${WBY[mainWid].name} + ${WBY[subWid].name} · ${st.name}`);
toast(`雙武學已備：主 <b>${main.name}</b>、副 <b>${sub.name}</b>。A/D 左右、W/S 換位、空白跳躍，<b>R</b> 易武本身就是一記攻擊。`);
setTimeout(()=>{if(G)toast(`敵人前搖亮光：<b style="color:#ff8a70">紅光</b>點按 <b>L</b> 卸勢，<b style="color:#ffd76a">金光</b>只能換位/跳躍/<b>Shift</b> 輕功閃避。削空架勢後按 F 處決。`);},5200);
}
function makeDecor(){return[];} /* 背景改為依卷軸位置程序生成（見 render） */
function buildSkillBar(){
const s=G.sect,def=curWeapon().def;
const btns=weaponSkills(def).map((sk,i)=>`<button class="skill-btn" data-skill="${i}" title="${sk.name}（標籤：${(KIND_TAGS[sk.kind]||[]).join("/")}）${sk.desc}" aria-label="${def.name}招式 ${sk.name}，標籤 ${(KIND_TAGS[sk.kind]||[]).join("、")}：${sk.desc}">
<span class="key">${i+1}</span><span class="cost">${skillCost(sk,def)||""}</span><span class="ic">${sk.icon}</span><span class="nm">${sk.name}</span>
<span class="cdov"></span><span class="cdtxt"></span></button>`).join("");
$("#skillBar").innerHTML=btns+`<button class="skill-btn qing" data-skill="4" aria-label="輕功 ${s.qing.name}：${s.qing.desc}">
<span class="key">⇧</span><span class="cost">${s.qing.cost}</span><span class="ic">${s.qing.icon}</span><span class="nm">${s.qing.name}</span>
<span class="cdov"></span><span class="cdtxt"></span></button>`;
document.querySelectorAll("[data-skill]").forEach(b=>{
b.addEventListener("pointerdown",e=>{e.preventDefault();castSkill(+b.dataset.skill);});
});
}
function buildActionBar(){
$("#actionBar").innerHTML=`
<button class="act-btn" id="jumpBtn" aria-label="跳躍與二段跳（空白）"><span class="key">␣</span><span class="ic">跳</span><span class="nm">跳躍</span></button>
<button class="act-btn" id="dodgeBtn" aria-label="閃避與輕功（Shift）"><span class="key">⇧</span><span class="ic">閃</span><span class="nm">閃避輕功</span></button>
<button class="act-btn" id="heavyBtn" aria-label="重擊蓄力（按住 K，空中為空中重擊）"><span class="key">K</span><span class="ic">重</span><span class="nm" id="heavyNm">重擊蓄力</span></button>
<button class="act-btn" id="martialBtn" aria-label="武學技（E）"><span class="key">E</span><span class="ic">武</span><span class="nm" id="martialNm">武學技</span></button>
<button class="act-btn" id="blockBtn" aria-label="格擋與卸勢（L，點按卸勢）"><span class="key">L</span><span class="ic">卸</span><span class="nm">格擋/卸勢</span></button>
<button class="act-btn" id="deriveBtn" aria-label="處決或感知反制（F）；派生為同鍵再按"><span class="key">F</span><span class="ic">鏈</span><span class="nm" id="deriveNm">派生鏈</span></button>
<button class="act-btn" id="swapBtn" aria-label="易武切換（R）"><span class="key">R</span><span class="ic">易</span><span class="nm" id="swapNm">易武</span></button>
<button class="act-btn" id="atkBtn" aria-label="輕擊（左鍵或 J）"><span class="key">J</span><span class="ic">攻</span><span class="nm" id="lightNm">輕擊連段</span></button>`;
const hold=(id,down,up)=>{const el=$(id);
el.addEventListener("pointerdown",e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch(_){}down();});
el.addEventListener("pointerup",e=>{e.preventDefault();if(up)up();});
el.addEventListener("pointercancel",()=>{if(up)up();});};
hold("#atkBtn",()=>input.atkHeld=true,()=>input.atkHeld=false);
hold("#heavyBtn",()=>startHeavy(),()=>releaseHeavy());
hold("#blockBtn",()=>pressBlock(),()=>releaseBlock());
$("#jumpBtn").addEventListener("pointerdown",e=>{e.preventDefault();doJump();});
$("#dodgeBtn").addEventListener("pointerdown",e=>{e.preventDefault();doDodge();});
$("#martialBtn").addEventListener("pointerdown",e=>{e.preventDefault();castMartial();});
$("#swapBtn").addEventListener("pointerdown",e=>{e.preventDefault();swapWeapon();});
$("#deriveBtn").addEventListener("pointerdown",e=>{e.preventDefault();doDerive();});
}

/* ================= 波次與敵人 ================= */
function nextWave(){
G.wave++;G.areaIdx=Math.floor((G.wave-1)/3)%AREAS.length;
const isBoss=G.wave%3===0;
G.segLeft=80+(G.wave-1)*1080;G.segRight=G.segLeft+1080;G.gateX=G.segRight+130;G.locked=true;
G.spawnQueue=[];G.shrines=makeShrines();G.chests=[];
if(isBoss){
G.spawnQueue.push({type:"boss"});
const adds=2+Math.floor(G.wave/3);
for(let i=0;i<adds;i++)G.spawnQueue.push({type:choice(["bandit","spearman","cultist"])});
banner(BOSS_NAMES[(G.wave/3-1)%BOSS_NAMES.length],AREAS[G.areaIdx].name+" · 高手攔路，場地鎖定——削空架勢，處決之");
}else{
const n=Math.min(5+G.wave*2,16);
const pool=["bandit","bandit","spearman"];
if(G.wave>=2)pool.push("archer","assassin");
if(G.wave>=4)pool.push("monk","cultist");
if(G.wave>=6)pool.push("assassin","monk","cultist");
for(let i=0;i<n;i++)G.spawnQueue.push({type:choice(pool),elite:i===n-1&&G.wave>=2});
banner(AREAS[G.areaIdx].name,`第 ${G.wave} 段 · 敵人 ${n} 名${G.wave>=2?" · 末尾有精英":""}`);
}
G.waveState="fighting";G.spawnT=0.35;updateHud();
}
function makeShrines(){
const kinds=["xinfa","qishu","weapon"];
/* 秘境石碑/偷師點：一段一座，立於後景，靠近停留探索 */
return [{x:G.segLeft+rand(300,760),y:BELT.top+26,kind:kinds[G.wave%3],channel:0,done:false}];
}
function spawnPos(boss){
/* 敵人自段落左右兩端不同深度包抄入場；Boss 自前方關門現身 */
const fromRight=boss||Math.random()<.68;
return{x:fromRight?G.segRight+rand(30,90):G.segLeft-rand(30,90),
       y:rand(BELT.top+24,BELT.bot-24)};
}
function spawnEnemy(spec){
const scale=1+(G.wave-1)*.16+(G.level-1)*.03;
const pos=spawnPos(spec.type==="boss");
if(spec.type==="boss"){
const idx=(G.wave/3-1)%BOSS_NAMES.length;
const e={type:"boss",name:BOSS_NAMES[idx],x:pos.x,y:pos.y,vx:0,vy:0,r:30,
hp:1500*scale,maxHp:1500*scale,dmg:26*scale,spd:104,range:72,robe:["#4a2c22","#5e1f1a","#2e4a42","#3d3a52","#6b5636","#333a4a"][idx],
weapon:["dao","dao","bian","bang","gun","jian"][idx],def:8,xp:220,boss:true,elite:true,
posture:320,maxPosture:320,postureT:0,exhausted:0,state:"chase",atkT:rand(1,1.8),windup:0,windColor:null,swingT:0,comboLeft:0,
abilityT:4,phase:0,z:0,vz:0,stun:0,root:0,slow:0,poison:0,bleed:0,mark:0,armorBreak:0,vuln:0,flash:0,face:Math.PI,faceSign:-1,walkT:0,
slotSide:-1,slotDepth:0,strafeT:rand(1,2)};
G.enemies.push(e);G.bossRef=e;return e;
}
const t=ENEMY_TYPES[spec.type];
const e={type:spec.type,name:t.name,x:pos.x,y:pos.y,vx:0,vy:0,r:t.r*(spec.elite?1.25:1),
hp:t.hp*scale*(spec.elite?3.4:1),dmg:t.dmg*scale*(spec.elite?1.45:1),spd:t.spd*rand(.9,1.1)*(spec.elite?1.12:1),
range:t.range,robe:t.robe,weapon:t.weapon,def:t.def||0,xp:t.xp*(spec.elite?6:1),elite:!!spec.elite,
affix:spec.elite?choice(["疾風","鐵壁","嗜血","毒霧"]):null,
posture:(t.hp*.9)*(spec.elite?2.2:1),postureT:0,exhausted:0,state:"chase",atkT:rand(.4,1.4),windup:0,windColor:null,swingT:0,comboLeft:0,
z:0,vz:0,stun:0,root:0,slow:0,poison:0,bleed:0,mark:0,armorBreak:0,vuln:0,flash:0,face:0,faceSign:1,walkT:0,
slotSide:((G.spawnSeq=(G.spawnSeq||0)+1)%2===0)?1:-1,slotDepth:rand(-72,72),strafeT:rand(.8,2.2)};
e.maxHp=e.hp;e.maxPosture=e.posture;
if(e.affix==="疾風")e.spd*=1.35; if(e.affix==="鐵壁"){e.def+=12;e.maxPosture*=1.6;e.posture=e.maxPosture;}
if(e.elite)toast(`精英 <b>${e.affix} · ${e.name}</b> 現身，擊敗必掉兵器！`);
G.enemies.push(e);return e;
}

/* ================= HUD ================= */
function updateHud(){
if(!G)return;const p=G.player,{inst,def}=curWeapon(),other=otherInst(),st=styleInfo();
$("#hudLv").textContent="Lv."+G.level;
const mv=movesOf(def),mast=isMastery(def.id);
const _art=(typeof maCurArt==="function")?maCurArt():null;
$("#weaponLine").innerHTML=weaponIconHtml(def.id)+`<b>${inst.name}</b>（${_art?PATHS[_art.path].name+"勁路 · 武學「"+_art.name+"」":PATHS[def.path].name+def.rhythm}）⇄ ${other?other.name:"—"}${mast?" · 門派偏好·威力全開":" · 非偏好·耗內+15%"}<br><small>${_art&&typeof maSlotSummary==="function"?maSlotSummary(_art):"輕「"+mv.light.join("·")+"」重「"+mv.heavy+"」派生「"+deriveName(def)+"」"}</small>`;
$("#styleLine").innerHTML='<img class="inline-ic" src="'+artSrc('path-'+(_art?_art.path:def.path))+'" alt="">'+(st.active?`流派「${st.name}」：${st.bonus}`:`${st.name}：${st.bonus}`);
$("#hpFill").style.width=clamp(p.hp/maxHp()*100,0,100)+"%";
$("#hpTxt").textContent=`氣血 ${Math.ceil(p.hp)} / ${maxHp()}`;
$("#mpFill").style.width=clamp(p.inner/maxInner()*100,0,100)+"%";
$("#mpTxt").textContent=`內力 ${Math.floor(p.inner)} / ${maxInner()}`;
const postMax=100+xinfaVal("posture");
$("#postureFill").style.width=clamp(p.posture/postMax*100,0,100)+"%";
$("#postureTxt").textContent=`架勢 ${Math.ceil(p.posture)}`;
const resName=PATHS[def.path].res;
$("#flowFill").style.width=(G.flowFull>0?100:(G.flow[def.path]||0))+"%";
$("#flowTxt").textContent=G.flowFull>0?`${resName}滿溢 ${G.flowFull.toFixed(1)}s`:`${resName} ${Math.floor(G.flow[def.path]||0)} / 100`;
$("#jingqiFill").style.width=G.jingqi+"%";
$("#jingqiTxt").textContent=`精氣 ${Math.floor(G.jingqi)}（奇術 Z/X：${G.qishuEq.map(id=>QISHU.find(q=>q.id===id).name).join("、")}）`;
$("#xpFill").style.width=clamp(G.xp/G.xpNext*100,0,100)+"%";
$("#areaName").textContent=AREAS[G.areaIdx].name;
$("#waveLine").textContent=G.waveState==="advance"?"此段已清 · 向右前進 ➜":`第 ${Math.max(1,G.wave)} 段${G.wave>0&&G.wave%3===0?" · 高手戰（場地鎖定）":""}`;
$("#resLine").textContent=`銀兩 ${G.gold} · 斬敵 ${G.kills}`;
$("#potionNm").textContent=`金創藥 ×${G.potions}`;
const badge=$("#meridianBadge");badge.textContent=G.meridianPts;badge.style.display=G.meridianPts>0?"grid":"none";
const mn=$("#martialNm");if(mn)mn.textContent=def.martial;
const sn=$("#swapNm");if(sn)sn.textContent="易武·"+(other?WBY[other.wid].name:"");
const ln=$("#lightNm");if(ln)ln.textContent=mv.light[p.comboT>0?(p.comboStep+1)%3:0];
const hn=$("#heavyNm");if(hn)hn.textContent=mv.heavy;
if(G.bossRef&&G.bossRef.hp>0){$("#bossHud").style.display="block";$("#bossName").textContent=G.bossRef.name;
$("#bossFill").style.width=clamp(G.bossRef.hp/G.bossRef.maxHp*100,0,100)+"%";}
else $("#bossHud").style.display="none";
}
function usePotion(){
if(!G||G.dead||G.paused)return;const p=G.player;
if(G.potions<=0){toast("金創藥已用盡——兵器庫可購置。");return;}
if(p.hp>=maxHp()){toast("氣血充盈，無需服藥。");return;}
G.potions--;p.hp=Math.min(maxHp(),p.hp+maxHp()*.42);
burst(p.x,p.y,"#9fd8ae",16,120);floater(p.x,p.y-40,"+"+Math.round(maxHp()*.42),"#9fd8ae",18);updateHud();
}

/* ================= 解鎖：偷師 / 探索 / 擊敗高手 ================= */
function unlockReward(source){
const lockedX=XINFA.filter(x=>!G.xinfaOwned.includes(x.id));
const lockedQ=QISHU.filter(q=>!G.qishuOwned.includes(q.id));
const pool=[];
if(lockedX.length)pool.push("xinfa");if(lockedQ.length)pool.push("qishu");pool.push("weapon","gem","gem");
const kind=choice(pool);
if(kind==="gem"){const g=rollGem(true);G.gemBag.push(g);
toast(`${source}：偷師得寶石 <b>${gemName(g)}</b>——到「寶石」介面鑲嵌（點插槽會自動過濾可鑲寶石）。`);
banner("得寶石",gemDef(g).name);}
if(kind==="xinfa"){const x=choice(lockedX);G.xinfaOwned.push(x.id);
toast(`${source}：習得心法 <b>「${x.name}」</b>——到「構築」欄裝備（最多 4 個）。`);banner("習得心法",x.name);}
else if(kind==="qishu"){const q=choice(lockedQ);G.qishuOwned.push(q.id);
toast(`${source}：習得奇術 <b>「${q.name}」</b>——到「構築」欄裝備，耗精氣施展。`);banner("習得奇術",q.name);}
else{const unowned=WEAPONS.filter(w=>!G.inventory.some(i=>i.wid===w.id));
const w=unowned.length?choice(unowned):choice(WEAPONS);
const inst=makeWeapon(w.id,rollRarity(.08));G.inventory.push(inst);
toast(`${source}：獲得兵器 <b class="rar-${inst.rarity}">${inst.name}</b>，可在兵器庫裝為主/副武學。`);
banner("得兵器",inst.name);}
updateHud();
}

/* ================= 三層構築面板 ================= */
function openBuildBase(){
if(!G)return;G.paused=true;const st=styleInfo();
const main=WBY[G.inventory.find(i=>i.uid===G.equippedUid).wid],sub=WBY[G.inventory.find(i=>i.uid===G.subUid).wid];
openModal(modalHead("三層構築","武學（雙武器）+ 心法（被動）+ 奇術（工具技）——身分由武學組合定義")+
`<div class="build-sec"><h4>壹 · 雙武學與流派</h4>
<p style="font-size:14px;line-height:1.85;margin:0">${typeof maBuildSlotLine==="function"?maBuildSlotLine(0)+"<br>"+maBuildSlotLine(1):"主武學：<b>"+main.name+"</b>"+movesSummary(main)+"<br>副武學：<b>"+sub.name+"</b>"+movesSummary(sub)}<br>門派被動「<b>${G.sect.passive.name}</b>」${G.sect.passive.desc}；輕功「<b>${G.sect.qing.name}</b>」${G.sect.qing.desc}；偏好 ${G.sect.mastery.map(id=>WBY[id].name).join("/")}（威力全開），非偏好招式完整、耗內 +15%。門派不提供主動招式，招式全由武學決定。<br>
目前流派：<b style="color:var(--red-d)">${st.name}</b>——${st.bonus}<br>
<small style="color:var(--ink2)">四種勁路：鋒銳（刀劍鉞鐧）、重勢（斧錘戟槊鏜）、疾影（槍鉤抓拐棒）、柔控（叉棍鞭流星）。同勁路雙武學成流派並有聯動派生；換裝在兵器庫進行。</small></p></div>
<div class="build-sec"><h4>貳 · 心法（已裝 ${G.xinfaEq.length}/4）</h4>
<div class="chip-row">${XINFA.map(x=>{const owned=G.xinfaOwned.includes(x.id),on=G.xinfaEq.includes(x.id);
return `<button class="chip ${on?"on":""} ${owned?"":"locked"}" data-xinfa="${x.id}" ${owned?"":"disabled"}>
${gemIconHtml("xinfa")}<b>${x.name}</b>${on?" · 已裝":""}<small>${owned?x.desc:"尚未習得——探索秘境石碑、擊敗精英/Boss 偷師習得"}</small></button>`;}).join("")}</div>
<small style="color:var(--ink2)">心法與當前武學勁路匹配時全效，否則只發揮一半。</small></div>
<div class="build-sec"><h4>參 · 奇術（Z / X 施展，耗精氣）</h4>
<div class="chip-row">${QISHU.map(q=>{const owned=G.qishuOwned.includes(q.id),slot=G.qishuEq.indexOf(q.id);
return `<button class="chip ${slot>=0?"on":""} ${owned?"":"locked"}" data-qishu="${q.id}" ${owned?"":"disabled"}>
${gemIconHtml("qishu")}<b>${q.name}</b>${slot>=0?` · ${slot===0?"Z":"X"} 槽`:""}<small>${owned?q.desc+`（精氣 ${q.cost}）`:"尚未習得——探索秘境或擊敗高手習得"}</small></button>`;}).join("")}</div>
<small style="color:var(--ink2)">點選奇術將其裝入 Z 槽，原 Z 槽移至 X 槽。</small></div>
<div class="build-sec"><h4>輔助</h4>
<div class="toggle-row"><span>輔助卸勢（紅/金光攻擊前慢動作提示）</span>
<button class="small-btn ${G.assistDeflect?"red":""}" id="assistToggle">${G.assistDeflect?"開啟中":"已關閉"}</button>
<span>螢幕震動</span>
<button class="small-btn ${G.shakeOn?"red":""}" id="shakeToggle">${G.shakeOn?"開啟中":"已關閉"}</button>
<span>招式特效強度</span>
<button class="small-btn red" id="vfxToggle">${vfxLabel()}（點按切換）</button></div></div>`);
document.querySelectorAll("[data-xinfa]").forEach(b=>b.onclick=()=>{
const id=b.dataset.xinfa,i=G.xinfaEq.indexOf(id);
if(i>=0)G.xinfaEq.splice(i,1);
else if(G.xinfaEq.length>=4){toast("心法最多裝備 4 個，先卸下一個。");return;}
else G.xinfaEq.push(id);
updateHud();openBuild();});
document.querySelectorAll("[data-qishu]").forEach(b=>b.onclick=()=>{
const id=b.dataset.qishu;if(G.qishuEq.includes(id))return;
G.qishuEq=[id,G.qishuEq[0]];updateHud();openBuild();});
$("#assistToggle").onclick=()=>{G.assistDeflect=!G.assistDeflect;openBuild();};
const _shT=$("#shakeToggle");if(_shT)_shT.onclick=()=>{G.shakeOn=!G.shakeOn;if(!G.shakeOn)G.shake=0;openBuild();};
}
$("#buildBtn").onclick=()=>openBuild(); /* 延遲解析：覆寫版 openBuild 定義於後段 script */

/* ================= 覆寫：圖鑑（含勁路/武學）與兵器庫（主/副裝備） ================= */
function openCodex(highlight){
if(G)G.paused=true;
const owned={};let mainWid=null,subWid=null;
if(G){G.inventory.forEach(i=>owned[i.wid]=(owned[i.wid]||0)+1);
mainWid=G.inventory.find(i=>i.uid===G.equippedUid).wid;
subWid=G.inventory.find(i=>i.uid===G.subUid).wid;}
openModal(modalHead("兵器圖鑑","十八般與扇/傘/繩鏢/手甲/雙刀——每種武器可綁多套武學：招式由所選武學決定，門派只給被動、輕功與偏好")+
`<div class="codex-grid">${WEAPONS.map(w=>`
<div class="codex-card ${owned[w.id]?"owned":""} ${mainWid===w.id||subWid===w.id?"equipped":""}" ${highlight===w.id?'style="outline:3px solid #b3392b"':""}>
${mainWid===w.id?'<span class="tag eq">主武學</span>':subWid===w.id?'<span class="tag eq">副武學</span>':owned[w.id]?`<span class="tag">持有 ×${owned[w.id]}</span>`:""}
<div class="head"><span class="glyph">${weaponIconHtml(w.id,"")}</span><div><h4>${w.name}</h4><div class="cat">${w.cat} · ${PATHS[w.path].name}勁路 · ${w.rhythm}武學</div></div></div>
<p>${w.desc}</p>${weaponStatHtml(w)}
<div class="spec-line">${typeof maWeaponArtsSummary==="function"?maWeaponArtsSummary(w):"<b>招式組</b> "+movesSummary(w)}<br><b>「${w.specName}」</b> ${specDesc(w)}</div>
</div>`).join("")}</div>`);
if(highlight){const el=document.querySelector(".codex-card[style]");if(el)el.scrollIntoView({block:"center"});}
}
function openWeapons(){
if(!G)return;G.paused=true;const st=styleInfo();
const rows=[...G.inventory].sort((a,b)=>b.rarity-a.rarity).map(inst=>{
const def=WBY[inst.wid],isMain=inst.uid===G.equippedUid,isSub=inst.uid===G.subUid;
const dps=(G.sect.dmg*def.dmg*RARITY[inst.rarity].m/def.cd).toFixed(0);
return `<div class="inv-row ${isMain||isSub?"equipped":""}">
<span class="glyph">${weaponIconHtml(def.id,"")}</span>
<div class="info"><b class="rar-${inst.rarity}">${inst.name}</b> <small>${isMastery(def.id)?" · 門派擅長":""}${isMain?" · 主武學":isSub?" · 副武學":""}</small>
<div>${def.cat} · 橫距 ${def.range} · 深度寬 ${Math.round(36+def.arc*.56)} · 攻速 ${(1/def.cd).toFixed(1)}/秒 · DPS ${dps}<br>${typeof maInstArtSummary==="function"?maInstArtSummary(inst,def):movesSummary(def)}${isMastery(def.id)?" · 門派偏好·威力全開":" · 非偏好：招式完整，耗內+15%"}<br>「${def.specName}」${specDesc(def)}<br>插槽 ${socketSummary(inst)}${typeof legendaryHtml==="function"?legendaryHtml(inst):""}</div></div>
${isMain?"":`<button class="small-btn red" data-eqmain="${inst.uid}">裝為主</button>`}
${isSub?"":`<button class="small-btn" data-eqsub="${inst.uid}">裝為副</button>`}
${isMain||isSub?"":`<button class="small-btn" data-sell="${inst.uid}">出售 ${18+inst.rarity*22} 兩</button>`}
</div>`;}).join("");
openModal(modalHead("兵器庫",`銀兩 ${G.gold} · 目前流派「${st.name}」——同勁路雙武學成流派，混搭無聯動`)+rows+
`<div class="shop-row">
<button class="small-btn" id="buyWeapon" ${G.gold<90?"disabled":""}>向鐵匠購兵器（90 兩）</button>
<button class="small-btn" id="buyPotion" ${G.gold<35?"disabled":""}>購金創藥（35 兩）</button>
<button class="small-btn" id="openBuildBtn">三層構築（心法/奇術）</button>
</div>
<p style="font-size:13px;color:var(--ink2);line-height:1.8">裝備：${G.gearNames.join("、")||"布衣"}（護甲 ${G.gear.def} · 傷害 +${Math.round(G.gear.dmgPct*100)}% · 移速 +${Math.round(G.gear.speedPct*100)}% · 暴擊 +${Math.round(G.gear.crit*100)}%）<br>精英與 Boss 必掉兵器並可偷師習得心法/奇術；場上秘境石碑亦可探索解鎖。</p>`);
const afterEquip=()=>{const s2=styleInfo(),cd2=curWeapon().def;G.charge=null;G.heavyCharge=null;
toast(`雙武學更新——當前武學<b>「${typeof maCurArt==="function"?maCurArt().name:cd2.name}」</b>${typeof maCurArt==="function"&&typeof maSlotSummary==="function"?"："+maSlotSummary(maCurArt()):""}，流派「<b>${s2.name}</b>」${s2.active?"聯動生效！":"（混搭，無聯動）"}`);
buildSkillBar();buildGemBar();refreshGemState();updateHud();openWeapons();};
document.querySelectorAll("[data-eqmain]").forEach(b=>b.onclick=()=>{const uid=+b.dataset.eqmain;
if(uid===G.subUid)G.subUid=G.equippedUid;G.equippedUid=uid;G.activeSlot=0;afterEquip();});
document.querySelectorAll("[data-eqsub]").forEach(b=>b.onclick=()=>{const uid=+b.dataset.eqsub;
if(uid===G.equippedUid)G.equippedUid=G.subUid;G.subUid=uid;afterEquip();});
document.querySelectorAll("[data-sell]").forEach(b=>b.onclick=()=>{const inst=G.inventory.find(i=>i.uid===+b.dataset.sell);
G.gold+=18+inst.rarity*22;G.inventory=G.inventory.filter(i=>i.uid!==inst.uid);updateHud();openWeapons();});
const bw=$("#buyWeapon");if(bw)bw.onclick=()=>{if(G.gold<90)return;G.gold-=90;
const unowned=WEAPONS.filter(w=>!G.inventory.some(i=>i.wid===w.id));
const w=unowned.length&&Math.random()<.75?choice(unowned):choice(WEAPONS);
const inst=makeWeapon(w.id,rollRarity(.04));G.inventory.push(inst);
toast(`購得 <b class="rar-${inst.rarity}">${inst.name}</b>`);updateHud();openWeapons();};
const bp=$("#buyPotion");if(bp)bp.onclick=()=>{if(G.gold<35)return;G.gold-=35;G.potions++;updateHud();openWeapons();};
$("#openBuildBtn").onclick=()=>openBuild();
}
$("#weaponsBtn").onclick=openWeapons;
$("#codexBtn").onclick=()=>openCodex();
