
/* ================= 武學系統一期：劍 2 套 + 槍 5 套 =================
   依 MARTIAL_ARTS_CONVERSION.md / MARTIAL_ARTS_MOVES.md：
   - 武器類型是物理文法，武學是招式文法：換武學不換武器，招式整組改變。
   - 武學招式 = 基礎招式，無寶石完整可玩；寶石招式通用插入連段，不綁個別武學。
   - 質變三路徑：心法等級（條件式）/ 質變輔助寶石（即時式）/ 共鳴（配裝式），
     取高不疊段數，上限三道，溢出轉增傷與穿透（三段劍氣為範例）。
   - 資料驅動：後續武學只加 MA_ARTS 資料與對應執行器分支。
   本層包裹既有入口（輕擊/重擊/武學技/派生/易武/搓招/命中/受傷/更新），
   其餘武器維持現有招式組為「基礎武學」。 */
const MA_ARTS=[
{id:"wumingJian",name:"無名劍式",weaponType:"jian",path:"feng",role:"輸出 · 距離節奏",
 desc:"蓄力劍氣式：打距離與節奏。派生連環斬給真氣護盾，護盾與退亦有方是三段劍氣的條件。",
 resource:{name:"耐力",max:100,gain:"輕擊命中 +4、卸勢成功 +25、切換副武器期間加速回復",spend:"蓄力劍氣每檔 15（每多一道 +5）、退亦有方 20、閃避 10",cycle:"輕擊/卸勢回耐力 → 蓄力劍氣與退亦有方消耗 → 缺耐力易武切副武器回復（流派聯動更快）"},
 moves:{
  light:[{name:"青鋒橫斬",range:92,arc:96,depth:46,tags:["近戰"],cancel:["heavy","derive","swap","gem"]},
         {name:"青鋒上挑",range:96,arc:96,depth:46,tags:["近戰"],cancel:["heavy","derive","swap","gem"]},
         {name:"青鋒突刺",range:112,arc:72,depth:42,tags:["近戰"],cancel:["heavy","derive","swap","gem"]},
         {name:"青鋒回斬",range:104,arc:104,depth:48,tags:["近戰"],cancel:["heavy","derive","swap","gem"]}],
  heavy:{name:"裂帛斬",desc:"點按 K：前踏重劈擊退",tags:["近戰","範圍"]},
  charged:{name:"無家劍氣",desc:"按住 K 蓄力 1–3 檔釋放劍氣：距離 260/380/520，3 檔穿透同深度帶；蓄力可被受擊中斷，真氣護盾存在時才不中斷（護盾破裂即中斷），也可閃避取消",tags:["投射","蓄力"]},
  martial:{name:"飛劍式",cd:9,cost:0,desc:"擲飛劍命中後身隨劍動突進至敵前，後搖窗內再按 E 派生連環斬",tags:["近戰","位移"]},
  special:{name:"退亦有方",desc:"←+K：向後空翻斬劍氣減速 3 秒（耗耐力 20）；2.2 秒內再按 ←+K 向前跳斬突進回身，接輕擊",tags:["投射","位移"]},
  derivative:[{trigger:"飛劍式後搖窗",name:"連環斬",desc:"兩段連斬，第二段後給真氣護盾 3 秒（吸收傷害）"}],
  perception:{condition:"真氣護盾存在時被攻擊",name:"護盾反震劍氣",desc:"自動反震周身劍氣並開啟派生窗（冷卻 8 秒）"},
  swap:{name:"切入橫斬劍氣",desc:"易武切入時橫斬劍氣一道；鋒銳流派聯動時三道"},
  airLight:{name:"空中兩段斬",desc:"空中輕擊兩段，滯空微調"},airFall:{name:"墜劍式",desc:"空中 K / ↓+J 下墜插劍，落地衝擊"},
  commands:[{input:"→→+J",id:"dash",name:"突進斬"},{input:"↓↑+E",id:"launch",name:"挑飛劍"},
   {input:"↑+J",id:"anti",name:"對空劍"},{input:"←+K",id:"back",name:"退亦有方"},
   {input:"↓+J",id:"low",name:"掃葉劍"},{input:"↓+K",id:"groundSlam",name:"震地劍氣"},
   {input:"空中↓+J",id:"slam",name:"墜劍式"},{input:"空中→→+J",id:"airDash",name:"御劍掠影"},
   {input:"空中↑+J",id:"airLaunch",name:"挑空劍"}]},
 skills:[["青鋒連刺","連","rush3",4.5,14,"身隨劍走突進連刺三劍"],["破空劍氣","氣","proj",3.2,22,"凝劍氣直線貫穿（投射標籤，吃投射追加）"],
  ["回風護盾","盾","guard",8,12,"回風格擋並凝真氣護盾"],["劍氣縱橫","縱","rain",15,42,"劍氣自天而降轟擊瞄準區域"]],
 routes:["輕擊三段 → 取消重擊 → 飛劍式 → 再按 E 連環斬拿護盾 → 蓄力三檔劍氣收尾",
  "退亦有方減速 → 蓄力劍氣穿透 → 飛劍式突進 → 輕擊三段",
  "輕擊兩段 → R 易武切無名槍式（流派三道劍氣）→ 挑飛 → 空中連擊 → 切回墜劍式落地",
  "寶石插入：輕擊三段 → 取消插入寶石秘技 → 再按 E 連環斬 → 護盾 → 蓄力劍氣"],
 synergy:{pairPath:"feng",effect:"與鋒銳武學成流派：易武劍氣三道、耐力互通加速回復、雷意共鳴時三段劍氣常駐"},
 unlock:{type:"start",hint:"初始自帶",price:0},gemTags:["投射","蓄力","位移","近戰"],
 xinfa:{id:"wumingXinfa",name:"無名心訣",tiers:["Lv.5：真氣護盾存在時蓄力劍氣兩道","Lv.10：護盾存在時三道；退亦有方後下一次蓄力直接三道","Lv.15：開局/非戰鬥首蓄三道，第三道必穿透並回耐力"]}},
{id:"jiuhengJian",name:"九衡劍式",weaponType:"jian",path:"feng",role:"輸出 · 貼身疊層爆發",
 desc:"流血血爆式：貼身疊流血層數（上限 5，顯示於敵人頭上），滿層後閃血爆；與無名劍式形成同武器兩種打法。",
 resource:{name:"耐力",max:100,gain:"輕擊命中 +4、卸勢成功 +25",spend:"隱身突進斬 20、後閃血爆 15、閃避 10",cycle:"招式疊流血層數（第二資源）→ 滿 5 層特殊技血爆清除 → 派生窗重置疊層"},
 moves:{
  light:[{name:"衡徑疾刺",range:94,arc:72,depth:42,tags:["近戰","持續"],cancel:["heavy","derive","swap","gem"]},
         {name:"衡徑橫斬",range:96,arc:96,depth:46,tags:["近戰","持續"],cancel:["heavy","derive","swap","gem"]},
         {name:"衡徑上挑",range:100,arc:88,depth:44,tags:["近戰","持續"],cancel:["heavy","derive","swap","gem"]},
         {name:"衡徑回刺",range:104,arc:80,depth:44,tags:["近戰","持續"],cancel:["heavy","derive","swap","gem"]}],
  heavy:{name:"裂傷斬",desc:"點按 K：重斬施加 2 層流血",tags:["近戰","持續"]},
  charged:{name:"隱身突進斬",desc:"按住 K 蓄力：隱身高速穿身多段斬，沿途施加流血，突進期間無敵",tags:["近戰","位移","持續"]},
  martial:{name:"衝刺裂傷斬",cd:9,cost:0,desc:"衝刺斬施加流血，後搖窗內再按 E 派生四段連斬各施加流血",tags:["近戰","位移","持續"]},
  special:{name:"後閃血爆",desc:"←+K：後閃拉開距離對原位置多段斬；命中 5 層流血敵人立即血爆高傷並清除層數",tags:["近戰","位移","持續"]},
  derivative:[{trigger:"衝刺斬後搖窗",name:"四段連斬",desc:"四段連斬各施加 1 層流血；血爆後派生窗開啟接輕擊重置疊層"}],
  perception:{condition:"敵人 5 層流血",name:"血爆提示",desc:"特殊技圖示亮起（HUD 顯示），←+K 立即血爆"},
  swap:{name:"切入衡徑突刺",desc:"易武切入突刺施加 2 層流血"},
  airLight:{name:"空中裂傷斬",desc:"空中輕擊各施加流血"},airFall:{name:"墜劍裂傷",desc:"落下插劍小範圍施加流血"},
  commands:[{input:"→→+J",id:"dash",name:"疾風突刺"},{input:"↓↑+E",id:"launch",name:"挑飛裂傷"},
   {input:"↑+J",id:"anti",name:"對空斬"},{input:"←+K",id:"back",name:"後閃血爆"},
   {input:"↓+J",id:"low",name:"掃腿裂傷"},{input:"↓+K",id:"groundSlam",name:"震地裂傷"},
   {input:"空中↓+J",id:"slam",name:"墜劍裂傷"},{input:"空中→→+J",id:"airDash",name:"掠影突刺"},
   {input:"空中↑+J",id:"airLaunch",name:"挑空裂傷"}]},
 skills:[["疾刺連斬","疾","rush3",4.5,14,"突進連斬三段，各施加流血"],["裂傷劍氣","裂","proj",4,20,"劍氣貫穿並施加 2 層流血"],
  ["隱身疾步","隱","stance",10,16,"短暫隱身加速，下一擊必暴"],["血爆劍雨","血","rain",15,42,"劍雨轟擊並施加流血"]],
 routes:["輕擊三段（3 層）→ E 衝刺斬（4 層）→ 再按 E 四段連斬（滿層）→ ←+K 後閃血爆 → R 易武收尾",
  "蓄力隱身突進穿身疊層 → 輕擊三段 → 血爆 → 派生窗重置疊層",
  "寶石插入：流血疊層中插入挑飛秘技 → 空中連斬疊層 → 落地血爆"],
 synergy:{pairPath:"feng",effect:"與鋒銳武學成流派：易武派生強化、耐力互通；與驚神槍式同流派時血爆接江流降防"},
 unlock:{type:"steal",hint:"偷師挑戰（精英/Boss/秘境石碑）或兵器庫秘笈",price:260},gemTags:["近戰","位移","持續"],
 xinfa:{id:"hengjingXinfa",name:"衡徑心訣",tiers:["Lv.5：血爆後 3 秒內輕擊疊層 +1","Lv.10：隱身突進斬不耗耐力","Lv.15：血爆同時對周圍敵人施加 3 層流血（傳染）"]}},
{id:"wumingQiang",name:"無名槍式",weaponType:"qiang",path:"feng",role:"機動控場 · 耐力回復站",
 desc:"機動與控場：定身武學技回復耐力並加速，旋槍多段、躍進橫掃；與無名劍式同屬鋒銳成流派。",
 resource:{name:"耐力",max:100,gain:"輕擊命中 +4、卸勢 +25、定身槍勢命中 +30",spend:"旋槍連舞 20、閃避 10",cycle:"定身命中回耐力並加速 → 輕擊/派生連刺控場 → 切回劍蓄力劍氣"},
 moves:{
  light:[{name:"青龍扎喉",range:140,arc:44,depth:36,tags:["近戰"],cancel:["heavy","derive","swap","gem"]},
         {name:"橫攔千軍",range:132,arc:104,depth:62,tags:["近戰","範圍"],cancel:["heavy","derive","swap","gem"]},
         {name:"回馬拿槍",range:138,arc:56,depth:42,tags:["近戰"],cancel:["heavy","derive","swap","gem"]}],
  heavy:{name:"回馬槍",desc:"點按 K：後撤半步反扎，高破勢",tags:["近戰"]},
  charged:{name:"旋槍連舞",desc:"按住 K 蓄力：原地多段橫掃，蓄力期間磕飛暗器",tags:["近戰","範圍","蓄力"]},
  martial:{name:"定身槍勢",cd:9,cost:0,desc:"命中定身非精英 2 秒（精英/Boss 削架勢），回復耐力並加速；命中後 同鍵再按，派生連刺",tags:["近戰","控制"]},
  special:{name:"躍進橫掃",desc:"←+K：躍進位移加大範圍橫掃",tags:["近戰","位移","範圍"]},
  derivative:[{trigger:"定身命中後",name:"派生連刺",desc:"連刺三段追擊定身敵人"}],
  perception:{condition:"敵人被定身",name:"挑飛拿槍",desc:"輕擊第三段對定身敵人改挑飛"},
  swap:{name:"切入橫掃定身",desc:"易武切入橫掃，短暫定身"},
  airLight:{name:"空中下扎",desc:"空中輕擊下扎滯空"},airFall:{name:"撐槍下砸",desc:"落下撐槍下砸擊倒"},
  commands:[{input:"→→+J",id:"dash",name:"突進扎"},{input:"↓↑+E",id:"launch",name:"挑飛槍"},
   {input:"↑+J",id:"anti",name:"對空扎"},{input:"←+K",id:"back",name:"躍進橫掃"},
   {input:"↓+J",id:"low",name:"掃腿攔槍"},{input:"↓+K",id:"groundSlam",name:"震地扎槍"},
   {input:"空中↓+J",id:"slam",name:"墜槍下砸"},{input:"空中→→+J",id:"airDash",name:"掠空扎槍"},
   {input:"空中↑+J",id:"airLaunch",name:"挑空槍"}]},
 skills:[["青龍連扎","扎","thrust3",4.2,14,"直線連扎三下貫穿整列"],["挑山飛槍","挑","launch",6,16,"前方上挑整片敵人"],
  ["回馬槍","回","dashLine",6.5,18,"衝鋒貫穿整列敵人"],["梨花槍雨","梨","rain",15,40,"槍影自天而降轟擊區域"]],
 routes:["E 定身槍勢 → 同鍵再按，派生連刺 → 輕擊三段挑飛 → 空中下扎 → R 易武切劍蓄力劍氣",
  "旋槍連舞控場 → 躍進橫掃 → 定身 → 連刺收尾",
  "寶石插入：定身後插入寶石秘技 → 再按 E 連刺 → 易武切劍"],
 synergy:{pairPath:"feng",effect:"與無名劍式同屬鋒銳成流派：耐力互通、易武劍氣三道"},
 unlock:{type:"start",hint:"初始自帶",price:0},gemTags:["近戰","範圍","控制"],
 xinfa:{id:"changfengXinfa",name:"長風心訣",tiers:["Lv.5：定身時間 +1 秒","Lv.10：旋槍連舞可移動施展","Lv.15：定身命中 Boss 額外回復全耐力並開派生窗"]}},
{id:"jingshenQiang",name:"驚神槍式",weaponType:"qiang",path:"feng",role:"連擊增益 · 越打越強",
 desc:"連擊三階：舞槍連擊累積滴水→湧泉→江流增益（持續 12 秒），掃擊依階強化降防流血。",
 resource:{name:"連擊階級",max:3,gain:"武學技舞槍期間連擊數決定階級（<5 滴水/≥5 湧泉/≥10 江流）",spend:"階級持續 12 秒後消退，不消耗",cycle:"E 舞槍累積連擊進階 → 特殊技依階降防流血 → 江流期間全招增傷"},
 moves:{
  light:[{name:"驚神扎槍",range:138,arc:44,depth:36,tags:["近戰"],cancel:["heavy","derive","swap","gem"]},
         {name:"驚神掃槍",range:132,arc:104,depth:62,tags:["近戰","範圍"],cancel:["heavy","derive","swap","gem"]},
         {name:"驚神挑槍",range:136,arc:64,depth:44,tags:["近戰"],cancel:["heavy","derive","swap","gem"]},
         {name:"驚神劈槍",range:134,arc:88,depth:54,tags:["近戰"],cancel:["heavy","derive","swap","gem"]}],
  heavy:{name:"崩槍下砸",desc:"點按 K：下砸擊倒；江流狀態改挑飛",tags:["近戰","範圍"]},
  charged:{name:"連環刺",desc:"按住 K 蓄力：多段突刺；蓄力中可被受擊中斷，釋放後多段期間短暫無敵",tags:["近戰","蓄力"]},
  martial:{name:"舞槍驚神",cd:10,cost:0,desc:"舞槍六段掃劈，結束依連擊數給三階增益（滴水/湧泉/江流）",tags:["近戰","範圍"]},
  special:{name:"掄槍橫掃",desc:"←+K：依階強化——滴水中傷、湧泉增範圍降防、江流再增並施加流血",tags:["近戰","範圍","持續"]},
  derivative:[{trigger:"江流狀態特殊技後",name:"追加掃擊",desc:"江流時掄槍橫掃後同鍵再按，追加掃擊"}],
  perception:{condition:"江流狀態",name:"崩槍挑飛",desc:"江流時重擊改挑飛，接空中連段"},
  swap:{name:"切入驚神掃擊",desc:"易武切入掃擊，保留連擊階級"},
  airLight:{name:"空中旋槍",desc:"空中輕擊旋槍滯空"},airFall:{name:"墜槍震地",desc:"落下下砸震地"},
  commands:[{input:"→→+J",id:"dash",name:"連環突刺"},{input:"↓↑+E",id:"launch",name:"挑飛驚神槍"},
   {input:"↑+J",id:"anti",name:"對空掃槍"},{input:"←+K",id:"back",name:"掄槍橫掃"},
   {input:"↓+J",id:"low",name:"掃腿驚神槍"},{input:"↓+K",id:"groundSlam",name:"崩槍震地"},
   {input:"空中↓+J",id:"slam",name:"墜槍震地"},{input:"空中→→+J",id:"airDash",name:"掠空連刺"},
   {input:"空中↑+J",id:"airLaunch",name:"挑空驚神槍"}]},
 skills:[["舞槍連掃","舞","spin",6,16,"旋身橫掃周身並累積連擊"],["連環刺","刺","thrust3",4.5,15,"直線連刺三下"],
  ["掄槍橫掃","掄","sweep",5.5,17,"超大深度寬度橫掃，依階降防"],["江流槍雨","江","rain",15,40,"槍影轟擊區域"]],
 routes:["E 舞槍累積江流 → ←+K 掄槍降防流血 → 蓄力連環刺 → R 易武切九衡劍血爆",
  "輕擊四段累積節奏 → E 舞槍進階 → 江流重擊挑飛 → 空中旋槍",
  "寶石插入：江流期間插入寶石秘技增傷 → 再按 ←+K 追加掃擊"],
 synergy:{pairPath:"feng",effect:"與鋒銳武學成流派：易武保留階級、派生強化；與九衡劍式配對血爆接降防"},
 unlock:{type:"steal",hint:"偷師挑戰（精英/Boss/秘境石碑）或兵器庫秘笈",price:260},gemTags:["近戰","範圍","持續"],
 xinfa:{id:"jingshenXinfa",name:"驚神心訣",tiers:["Lv.5：階級持續 +4 秒","Lv.10：江流門檻降至 8 連擊","Lv.15：江流期間輕擊附帶流血"]}},
{id:"fengleiQiang",name:"風雷槍式",weaponType:"qiang",path:"zhong",role:"承傷坦克 · 嘲諷易傷",
 desc:"嘲諷震懾聚怪、連刺摧鼓、迴旋踢下砸易傷；重勢勁路，與嗟夫刀式（後期）同流派。",
 resource:{name:"戰意",max:100,gain:"命中 +3、嘲諷震懾 +25、特殊技命中 Boss 返還 15",spend:"迴旋踢下砸 40",cycle:"嘲諷聚怪累積戰意 → 連刺摧鼓 → 耗戰意下砸易傷，Boss 戰返還續航"},
 moves:{
  light:[{name:"風雷扎槍",range:138,arc:48,depth:38,tags:["近戰"],cancel:["heavy","derive","swap","gem"]},
         {name:"風雷掃槍",range:132,arc:108,depth:64,tags:["近戰","範圍"],cancel:["heavy","derive","swap","gem"]},
         {name:"風雷挑槍",range:136,arc:68,depth:46,tags:["近戰"],cancel:["heavy","derive","swap","gem"]}],
  heavy:{name:"風雷下砸",desc:"點按 K：下砸擊倒，高破勢",tags:["近戰","範圍"]},
  charged:{name:"連刺摧鼓",desc:"按住 K 蓄力：多段連刺，末段獲摧鼓增益（增傷減傷）；蓄力中可被中斷，釋放後短暫無敵",tags:["近戰","蓄力"]},
  martial:{name:"挑槍震波",cd:12,cost:0,desc:"震波嘲諷震懾附近敵人走向你的深度帶並獲戰意；重勢流派聯動時減傷",tags:["控制","範圍"]},
  special:{name:"迴旋踢下砸",desc:"←+K：耗戰意 40 撐槍迴旋踢翻身下砸擊倒並施加易傷；命中 Boss 額外傷害並返戰意",tags:["近戰","範圍","控制"]},
  derivative:[{trigger:"嘲諷命中後",name:"派生連刺",desc:"連刺三段追擊被嘲諷敵人"}],
  perception:{condition:"敵人被嘲諷",name:"易傷提示",desc:"特殊技亮起（HUD 顯示），下砸施加易傷"},
  swap:{name:"切入震波嘲諷",desc:"易武切入震波，短暫嘲諷"},
  airLight:{name:"空中下扎",desc:"空中輕擊下扎"},airFall:{name:"震地嘲諷",desc:"落下震地並短暫嘲諷"},
  commands:[{input:"→→+J",id:"dash",name:"突進扎槍"},{input:"↓↑+E",id:"launch",name:"挑飛風雷槍"},
   {input:"↑+J",id:"anti",name:"對空扎槍"},{input:"←+K",id:"back",name:"迴旋踢下砸"},
   {input:"↓+J",id:"low",name:"掃腿風雷槍"},{input:"↓+K",id:"groundSlam",name:"風雷震地"},
   {input:"空中↓+J",id:"slam",name:"震地嘲諷"},{input:"空中→→+J",id:"airDash",name:"掠空扎槍"},
   {input:"空中↑+J",id:"airLaunch",name:"挑空風雷槍"}]},
 skills:[["風雷連刺","刺","thrust3",4.5,15,"直線連刺三下累積戰意"],["震波橫掃","震","sweep",5.5,17,"超大深度寬度橫掃震退"],
  ["鐵壁架勢","壁","guard",8,12,"架勢格擋並磕飛暗器"],["風雷槍雨","雷","rain",15,40,"槍影轟擊區域"]],
 routes:["E 挑槍震波嘲諷 → 同鍵再按，派生連刺 → 蓄力連刺摧鼓 → ←+K 下砸易傷 → R 易武輸出",
  "嘲諷聚怪 → 震地 → 易傷 → 寶石秘技插入爆發",
  "Boss 戰：嘲諷鎖仇恨 → 下砸易傷返戰意 → 循環"],
 synergy:{pairPath:"zhong",effect:"與重勢武學成流派：嘲諷期間減傷、削架勢強化"},
 unlock:{type:"shop",hint:"商店購買秘笈（兵器庫/武學面板）或石碑線索",price:220},gemTags:["控制","近戰","護盾"],
 xinfa:{id:"fengleiXinfa",name:"風雷心訣",tiers:["Lv.5：嘲諷範圍擴大","Lv.10：易傷持續翻倍","Lv.15：嘲諷期間減傷常駐"]}},
{id:"xuanfengQiang",name:"懸鋒槍式",weaponType:"qiang",path:"feng",role:"強攻破陣 · 雙槍進攻端",
 desc:"輕槍強攻：聚攏破陣、擲槍閃身、派生三連刺累積槍勢；槍勢滿進鋒銳狀態，派生疊結算印記。",
 resource:{name:"槍勢",max:100,gain:"派生命中 +12、輕擊命中 +2、武學技命中 +6（與取月槍式共用池）",spend:"滿 100 進鋒銳狀態 8 秒：派生強化並疊印記，結束結算必暴傷害",cycle:"派生三連刺累積槍勢 → 滿進鋒銳 → 與取月槍式交替派生疊印記 → 結算爆發"},
 moves:{
  light:[{name:"懸鋒扎槍",range:140,arc:44,depth:36,tags:["近戰"],cancel:["heavy","derive","swap","gem"]},
         {name:"懸鋒掃槍",range:134,arc:104,depth:62,tags:["近戰","範圍"],cancel:["heavy","derive","swap","gem"]},
         {name:"懸鋒崩槍",range:136,arc:72,depth:46,tags:["近戰"],cancel:["heavy","derive","swap","gem"]},
         {name:"懸鋒挑槍",range:138,arc:64,depth:44,tags:["近戰"],cancel:["heavy","derive","swap","gem"]}],
  heavy:{name:"懸鋒三段",desc:"點按 K：劈、掃、扎三段，可接派生",tags:["近戰"]},
  charged:{name:"旋槍蓄力",desc:"按住 K 蓄力：旋槍多段，段數隨蓄力增加，結束感應派生",tags:["近戰","範圍","蓄力"]},
  martial:{name:"轉槍聚攏",cd:10,cost:0,desc:"斜揮聚怪不得逃離，結束感應派生三連刺",tags:["近戰","控制","範圍"]},
  special:{name:"擲槍閃身",desc:"←+K：擲槍命中後閃身而至突刺，感應派生",tags:["近戰","位移"]},
  derivative:[{trigger:"武學技/蓄力/易武後感應",name:"三連刺",desc:"派生三連刺命中回槍勢；鋒銳狀態強化並疊結算印記（上限 15 層）"}],
  perception:{condition:"鋒銳狀態",name:"雙派生感應",desc:"與取月槍式同流派時雙派生同時感應：同鍵再按本派生鏈、G/雙派生鈕施展副武學派生鏈"},
  swap:{name:"切入懸鋒突刺",desc:"易武切入突刺並感應派生三連刺"},
  airLight:{name:"空中下扎",desc:"空中輕擊下扎"},airFall:{name:"挑砸墜槍",desc:"落下挑砸衝擊"},
  commands:[{input:"→→+J",id:"dash",name:"突進扎槍"},{input:"↓↑+E",id:"launch",name:"挑飛懸鋒槍"},
   {input:"↑+J",id:"anti",name:"對空扎槍"},{input:"←+K",id:"back",name:"擲槍閃身"},
   {input:"↓+J",id:"low",name:"掃腿懸鋒槍"},{input:"↓+K",id:"groundSlam",name:"懸鋒震地"},
   {input:"空中↓+J",id:"slam",name:"挑砸墜槍"},{input:"空中→→+J",id:"airDash",name:"掠空扎槍"},
   {input:"空中↑+J",id:"airLaunch",name:"挑空懸鋒槍"}]},
 skills:[["三連刺","刺","thrust3",4.2,14,"直線連刺三下回槍勢"],["聚攏橫掃","聚","sweep",5.5,16,"橫掃聚怪並感應派生"],
  ["擲槍閃身","擲","dashLine",6,18,"衝鋒貫穿整列"],["懸鋒槍雨","懸","rain",15,40,"槍影轟擊區域"]],
 routes:["←+K 擲槍閃身 → 再按同鍵三連刺 → R 易武切取月槍 再按同鍵橫掃派生 → 槍勢滿鋒銳交替派生疊印記結算",
  "E 轉槍聚攏 → 再按同鍵三連刺 → 輕擊四段 → 蓄力旋槍 → 再按同鍵三連刺",
  "寶石插入：三連刺取消插入寶石秘技 → 易武取月派生"],
 synergy:{pairPath:"feng",effect:"與取月槍式雙槍流派：槍勢共用、鋒銳雙派生同時感應任選（F/G）"},
 unlock:{type:"boss",hint:"Boss 挑戰/石碑線索或兵器庫秘笈",price:320},gemTags:["近戰","位移","派生"],
 xinfa:{id:"xuanfengXinfa",name:"懸鋒心訣",tiers:["Lv.5：派生回槍勢 +50%","Lv.10：鋒銳印記上限 20 層","Lv.15：鋒銳期間易武不中斷派生窗"]}},
{id:"quyeQiang",name:"取月槍式",weaponType:"qiang",path:"feng",role:"架勢反擊 · 雙槍守禦端",
 desc:"重槍守禦：立架防禦卸勢反擊、背槍旋衝、派生橫掃累積槍勢；與懸鋒槍式共用槍勢進鋒銳。",
 resource:{name:"槍勢",max:100,gain:"派生命中 +12、輕擊命中 +2、架勢卸勢成功 +15（與懸鋒槍式共用池）",spend:"滿 100 進鋒銳狀態 8 秒：派生強化疊印記，結束結算必暴",cycle:"立架卸勢反擊 → 派生橫掃累積槍勢 → 鋒銳與懸鋒交替派生爆發"},
 moves:{
  light:[{name:"取月攔槍",range:136,arc:72,depth:46,tags:["近戰"],cancel:["heavy","derive","swap","gem"]},
         {name:"取月拿槍",range:134,arc:88,depth:54,tags:["近戰","範圍"],cancel:["heavy","derive","swap","gem"]},
         {name:"取月扎槍",range:140,arc:48,depth:38,tags:["近戰"],cancel:["heavy","derive","swap","gem"]}],
  heavy:{name:"沉槍下砸",desc:"點按 K：沉槍下砸擊倒，高破勢",tags:["近戰","範圍"]},
  charged:{name:"蓄力橫掃",desc:"按住 K 蓄力：大範圍橫掃，結束感應派生",tags:["近戰","範圍","蓄力"]},
  martial:{name:"立架防禦",cd:12,cost:0,desc:"立架姿勢 1.2 秒：成功格擋/卸勢（紅光可卸、金光減傷）後同鍵再按，連續反擊派生",tags:["卸勢"]},
  special:{name:"背槍旋衝",desc:"←+K：背槍旋轉前衝多段傷害，結束感應派生",tags:["近戰","位移","範圍"]},
  derivative:[{trigger:"蓄力/特殊技/易武/立架反擊後感應",name:"橫掃派生",desc:"派生橫掃命中回槍勢；鋒銳狀態強化疊印記"}],
  perception:{condition:"紅光攻擊前/立架成功",name:"架勢反擊",desc:"紅光前武學技提示；卸勢成功開反擊派生（必暴依心法）"},
  swap:{name:"切入取月橫掃",desc:"易武切入橫掃並感應派生"},
  airLight:{name:"空中下劈",desc:"空中輕擊下劈"},airFall:{name:"墜槍震地",desc:"落下震地衝擊"},
  commands:[{input:"→→+J",id:"dash",name:"旋衝扎槍"},{input:"↓↑+E",id:"launch",name:"挑飛取月槍"},
   {input:"↑+J",id:"anti",name:"對空掃槍"},{input:"←+K",id:"back",name:"背槍旋衝"},
   {input:"↓+J",id:"low",name:"掃腿取月槍"},{input:"↓+K",id:"groundSlam",name:"取月震地"},
   {input:"空中↓+J",id:"slam",name:"墜槍震地"},{input:"空中→→+J",id:"airDash",name:"掠空旋衝"},
   {input:"空中↑+J",id:"airLaunch",name:"挑空取月槍"}]},
 skills:[["攔拿連扎","攔","thrust3",4.5,15,"連扎三下高破勢"],["橫掃千軍","掃","sweep",5.5,17,"超大深度寬度橫掃回槍勢"],
  ["立架格擋","架","guard",7,10,"架勢格擋並磕飛暗器"],["取月槍雨","月","rain",15,40,"槍影轟擊區域"]],
 routes:["E 立架卸勢反擊 → 再按同鍵橫掃派生 → R 易武切懸鋒 再按同鍵三連刺 → 鋒銳交替派生結算",
  "背槍旋衝 → 再按 ←+K 橫掃 → 蓄力橫掃 → 再按 K 橫掃累積槍勢",
  "寶石插入：立架反擊後插入寶石秘技 → 易武懸鋒派生"],
 synergy:{pairPath:"feng",effect:"與懸鋒槍式雙槍流派：槍勢共用、鋒銳雙派生同時感應任選（F/G）"},
 unlock:{type:"boss",hint:"Boss 挑戰/石碑線索或兵器庫秘笈",price:320},gemTags:["近戰","卸勢","範圍"],
 xinfa:{id:"quyeXinfa",name:"取月心訣",tiers:["Lv.5：架勢卸勢窗擴大（立架時間延長）","Lv.10：立架反擊必暴","Lv.15：鋒銳期間立架不耗冷卻"]}},
];
const MA_BY_ID={};MA_ARTS.forEach(a=>MA_BY_ID[a.id]=a);
const MA_PHASE1=new Set(MA_ARTS.map(a=>a.id));
/* 心法寶石：武學專屬心法（階梯質變）。裝備心法欄 +5 重，鑲嵌心法寶石等級疊加，滿 15 重。 */
MA_ARTS.forEach(a=>{
  if(!XINFA.some(x=>x.id===a.xinfa.id))
    XINFA.push({id:a.xinfa.id,name:a.xinfa.name,path:a.path,fx:{},
      desc:"「"+a.name+"」專屬心法："+a.xinfa.tiers.join("；")+"（裝備心法欄 +5 重，鑲嵌寶石等級疊加）"});
});
(function(){const s=SUPPORT_GEMS.find(x=>x.id==="sancai");
  if(s&&!s.desc.includes("無家劍氣"))s.desc+="；鑲在劍上時「無家劍氣」即時三道（質變即時路徑，內力倍增、傷害分攤）";})();
/* 解鎖持久化（localStorage，失敗時退回記憶體） */
const MA_UNLOCK_KEY="wuxia-martial-unlocks-v1";
const MA_UNLOCKED=new Set(["wumingJian","wumingQiang"]);
try{const raw=localStorage.getItem(MA_UNLOCK_KEY);
  if(raw)JSON.parse(raw).forEach(id=>{if(MA_BY_ID[id])MA_UNLOCKED.add(id);});}catch(_){}
function maSaveUnlocks(){try{localStorage.setItem(MA_UNLOCK_KEY,JSON.stringify([...MA_UNLOCKED]));}catch(_){}}
function maIsUnlocked(id){return MA_UNLOCKED.has(id);}
function maUnlock(id,source){
  if(!MA_BY_ID[id]||MA_UNLOCKED.has(id))return false;
  MA_UNLOCKED.add(id);maSaveUnlocks();
  if(G&&G.maTrial){[0,1].forEach(s=>{if(G.maTrial[s]===id)G.maTrial[s]=null;});}
  banner("習得武學",MA_BY_ID[id].name);
  toast((source||"偷師得藝")+"：解鎖武學 <b>「"+MA_BY_ID[id].name+"」</b>——兵器庫/構築面板「變更武學」選用（換武學不換武器，招式整組改變）。");
  if(typeof sfxPickup==="function")sfxPickup();
  return true;
}
function maBaseArt(wid){
  const def=WBY[wid],mv=WEAPON_MOVES[wid];
  return{id:"base_"+wid,name:def.name+"基礎武學",weaponType:wid,path:def.path,
    role:PATHS[def.path].name+"勁路 · 基礎武學",
    desc:"現有招式組為該武器基礎武學（第二套武學後期補完）。",
    resource:{name:PATHS[def.path].res,max:100,gain:"命中累積",spend:"滿溢觸發流派效果",cycle:"命中累積勁路資源，滿溢強化"},
    moves:{light:mv.light.map(n=>({name:n,tags:["近戰"]})),
      heavy:{name:mv.heavy},charged:{name:mv.heavy+"·蓄力"},
      martial:{name:def.martial,cd:def.rhythm==="輕"?5.5:7.5,desc:def.martialDesc},
      special:{name:COMMAND_MOVES[wid].back,desc:"←+K 後撤反擊"},
      derivative:[{trigger:"武學技/重擊/易武後",name:mv.derive,desc:"派生追擊"}],
      perception:{condition:"卸勢成功",name:mv.counter,desc:"感知反制"},
      swap:{name:"易武·"+def.martial,desc:"易武切入攻擊"},
      airLight:{name:"空中"+mv.light[2]},airFall:{name:"落下"+mv.heavy},
      commands:COMMAND_DEFS.map(c=>({input:c.keys,id:c.id,name:COMMAND_MOVES[wid][c.id==="groundSlam"?"slam":c.id],desc:c.desc}))},
    skills:mv.skills.map(s=>[s[0],s[1],s[2],s[3],s[4],KIND_DESC[s[2]].split("{w}").join(def.name)]),
    routes:[],synergy:{pairPath:def.path,effect:"同勁路雙武學成流派"},
    unlock:{type:"start",hint:"基礎武學",price:0},gemTags:["近戰"],xinfa:null,base:true};
}
function maArtsForWeapon(wid){
  const list=MA_ARTS.filter(a=>a.weaponType===wid);
  return list.length?list:[maBaseArt(wid)];
}
function maEnsure(){
  if(!G)return null;
  if(!G.maSel){G.maSel={0:{},1:{}};G.maTrial={0:null,1:null};
    G.maRes={endurance:100,jingshen:0,fenglei:0,qiangshi:0};
    G.maBuff={shieldT:0,shieldAmt:0,perceptCd:0,nextTriple:0,firstCharge:true,returnT:0,
      hasteT:0,drT:0,cuiguT:0,tier:0,tierT:0,tierCount:0,tierWindow:0,fengruiT:0,
      stanceT:0,stanceCrit:false,bloodBurstT:0};
    G.maDerive=null;G.maCtx=null;}
  return G.maBuff;
}
function maSlotInst(slot){return G.inventory.find(i=>i.uid===(slot===1?G.subUid:G.equippedUid));}
function maArtForSlot(slot){
  if(!G)return null;maEnsure();
  const inst=maSlotInst(slot);if(!inst)return null;
  const wid=inst.wid,sel=G.maSel[slot][wid];
  if(sel&&MA_BY_ID[sel]&&MA_BY_ID[sel].weaponType===wid&&
     (maIsUnlocked(sel)||G.maTrial[slot]===sel))return MA_BY_ID[sel];
  const arts=maArtsForWeapon(wid);
  return arts.find(a=>maIsUnlocked(a.id))||arts[0];
}
function maCurArt(){return G?maArtForSlot(G.activeSlot===1?1:0):null;}
function maOtherArt(){return G?maArtForSlot(G.activeSlot===1?0:1):null;}
function maIsPhase1(art){return !!(art&&MA_PHASE1.has(art.id));}
function maDualPair(){
  if(!G)return false;
  const a=maArtForSlot(0),b=maArtForSlot(1);
  return !!(a&&b&&((a.id==="xuanfengQiang"&&b.id==="quyeQiang")||
    (a.id==="quyeQiang"&&b.id==="xuanfengQiang")));
}
function maXinfaLv(art){
  if(!G||!art||!art.xinfa)return 0;
  let lv=0;
  if(G.xinfaEq&&G.xinfaEq.includes(art.xinfa.id))lv+=5;
  let gemLv=0;
  [G.equippedUid,G.subUid].forEach(uid=>{
    const inst=G.inventory.find(i=>i.uid===uid);if(!inst)return;
    inst.sockets.forEach(s=>{if(s.gem&&s.gem.kind==="xinfa"&&s.gem.defId===art.xinfa.id)
      gemLv=Math.max(gemLv,effGemLevel(inst,s.gem));});});
  return lv+gemLv;
}
function maSancaiOnWeapon(){
  if(!G)return null;
  const inst=curInst();if(!inst)return null;
  let found=null;
  inst.sockets.forEach(s=>{if(s.gem&&s.gem.kind==="support"&&
    (s.gem.defId==="sancai"||s.gem.defId==="wanjian"))found=s.gem.defId;});
  const free=(typeof freeSupportDef==="function")?freeSupportDef(inst):null;
  if(!found&&free&&(free.id==="sancai"||free.id==="wanjian"))found=free.id;
  return found;
}
/* 三段劍氣質變三路徑：取高不疊段數，上限三道，溢出轉增傷/穿透 */
function maTripleInfo(){
  const art=maCurArt(),buff=maEnsure();
  const info={dao:1,sources:[],overflow:0,pierce:false,dmgBonus:0,xinfaLv:0};
  if(!art||art.id!=="wumingJian")return info;
  const lv=maXinfaLv(art);info.xinfaLv=lv;
  let xinfaDao=1;
  if(lv>=10&&(buff.shieldT>0||buff.nextTriple>0))xinfaDao=3;
  else if(lv>=15&&(buff.firstCharge||buff.shieldT>0||buff.nextTriple>0))xinfaDao=3;
  else if(lv>=5&&buff.shieldT>0)xinfaDao=2;
  if(xinfaDao>1)info.sources.push("無名心訣 Lv."+lv+"（條件式）");
  const sancai=maSancaiOnWeapon();
  const sancaiDao=sancai?3:1;
  if(sancai)info.sources.push((sancai==="wanjian"?"萬劍訣":"三才劍氣訣")+"（即時式）");
  const st=(typeof styleInfo==="function")?styleInfo():{active:false};
  const resonanceDao=(st.active&&st.path==="feng"&&
    typeof resonanceLv==="function"&&resonanceLv("lei")>0)?3:1;
  if(resonanceDao>1)info.sources.push("鋒銳共鳴·雷意（配裝式）");
  info.dao=Math.max(xinfaDao,sancaiDao,resonanceDao);
  const triplePaths=[xinfaDao,sancaiDao,resonanceDao].filter(d=>d>=3).length;
  info.overflow=Math.max(0,triplePaths-1)+(sancai==="wanjian"?1:0);
  info.dmgBonus=info.overflow*.25;
  info.pierce=info.overflow>0||(lv>=15&&info.dao>=3);
  return info;
}
function maResInfo(art){
  art=art||maCurArt();if(!art||!G)return{name:"資源",val:0,max:100,frac:0,text:""};
  maEnsure();const buff=G.maBuff;
  if(["wumingJian","jiuhengJian","wumingQiang"].includes(art.id)){
    const v=Math.floor(G.maRes.endurance);
    let extra="";
    if(art.id==="wumingJian"){const t=maTripleInfo();
      extra=(buff.shieldT>0?" · 護盾 "+buff.shieldT.toFixed(1)+"s":"")+
        " · 劍氣 "+t.dao+" 道"+(t.sources.length?"（"+t.sources.join("＋")+"）":"");}
    if(art.id==="jiuhengJian"){
      const mx=G.enemies.reduce((m,e)=>Math.max(m,e.bleedStacks||0),0);
      extra=" · 最高流血 "+mx+"/5 層"+(mx>=5?"（←+K 血爆！）":"");}
    return{name:"耐力",val:v,max:100,frac:v/100,text:"耐力 "+v+" / 100"+extra};
  }
  if(art.id==="jingshenQiang"){
    const names=["未進階","滴水","湧泉","江流"];
    return{name:"連擊階級",val:buff.tier,max:3,frac:buff.tier/3,
      text:"階級 "+names[buff.tier]+(buff.tier>0?" · "+buff.tierT.toFixed(1)+"s":"（E 舞槍累積連擊進階）")};
  }
  if(art.id==="fengleiQiang"){
    const v=Math.floor(G.maRes.fenglei);
    const taunted=G.enemies.some(e=>e.hp>0&&e.tauntT>0);
    return{name:"戰意",val:v,max:100,frac:v/100,
      text:"戰意 "+v+" / 100"+(taunted?" · 嘲諷中（←+K 下砸易傷）":"")};
  }
  if(art.id==="xuanfengQiang"||art.id==="quyeQiang"){
    if(buff.fengruiT>0)return{name:"鋒銳狀態",val:buff.fengruiT,max:8,frac:buff.fengruiT/8,
      text:"鋒銳狀態 "+buff.fengruiT.toFixed(1)+"s · 派生疊印記，結束結算必暴"+(maDualPair()?" · 雙派生感應（F/G）":"")};
    const v=Math.floor(G.maRes.qiangshi);
    return{name:"槍勢",val:v,max:100,frac:v/100,
      text:"槍勢 "+v+" / 100（派生命中累積，滿進鋒銳）"+(maDualPair()?" · 雙槍流派":"")};
  }
  const v=Math.floor(G.flow[art.path]||0);
  return{name:PATHS[art.path].res,val:v,max:100,frac:v/100,
    text:PATHS[art.path].res+" "+v+" / 100"};
}
function maGainQiangshi(n){
  if(!G)return;maEnsure();
  if(G.maBuff.fengruiT>0)return;
  G.maRes.qiangshi=clamp(G.maRes.qiangshi+n,0,100);
  if(G.maRes.qiangshi>=100){
    G.maRes.qiangshi=0;G.maBuff.fengruiT=8;
    banner("槍勢滿溢 · 鋒銳","派生強化疊結算印記"+(maDualPair()?" · 雙派生同時感應（同鍵本派生鏈 / G 副武學派生鏈）":""));
    calliFx("鋒銳","#bfe3d8",40);flashFx("#bfe3d8");
    groundRing(G.player.x,G.player.y,160,"#bfe3d8",.7,5);
    airRing(G.player.x,G.player.y,G.player.z+60,92,"#bfe3d8",.6);
    if(typeof sfxTone==="function")sfxTone(.3,660,1180,.14,"triangle");
  }
}
function maOpenDerive(kind,artId,t){
  if(!G)return;maEnsure();
  G.maDerive={kind,artId:artId||maCurArt().id,t:t||1.6};
  G.deriveWindow=Math.max(G.deriveWindow,t||1.6);
}
function maSelectArt(slot,artId,opts){
  opts=opts||{};if(!G)return false;maEnsure();
  const inst=maSlotInst(slot);if(!inst)return false;
  const art=MA_BY_ID[artId];
  if(!art||art.weaponType!==inst.wid){toast("該武學不屬於當前武器類型。");return false;}
  if(!maIsUnlocked(artId)&&!opts.trial){toast("「"+art.name+"」尚未解鎖——"+art.unlock.hint+"，或先試用（本局）。");return false;}
  G.maSel[slot][inst.wid]=artId;
  G.maTrial[slot]=opts.trial&&!maIsUnlocked(artId)?artId:null;
  G.maDerive=null;G.charge=null;G.heavyCharge=null;
  buildSkillBar();buildGemBar();refreshGemState();updateHud();
  const st=styleInfo();
  toast((slot===0?"主":"副")+"武學改為 <b>「"+art.name+"」</b>"+(G.maTrial[slot]?"（試用中，本局限定）":"")+
    "——招式整組改變，流派「<b>"+st.name+"</b>」"+(st.active?"聯動生效":"（混搭，無聯動）")+"。");
  if(typeof sfxUi==="function")sfxUi();
  return true;
}
