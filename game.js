"use strict";
/* ============================== helpers ============================== */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a);
const irand=(a,b)=>Math.floor(rand(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const dist2=(x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1;return dx*dx+dy*dy};
const angTo=(x1,y1,x2,y2)=>Math.atan2(y2-y1,x2-x1);
const fmt=n=>Math.round(n).toLocaleString("en-US");
const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ============================== data ============================== */
const CLASSES={
  marauder:{name:"Marauder",icon:"⚒",color:"#b03a2a",cloak:"#6e2418",sprite:window.GAME_ASSETS["asset-01"],spriteAnchor:0.516,spriteH:124,
    portrait:window.GAME_ASSETS["asset-01"],portraitAlt:"The Marauder — bearded Karui warrior in spiked black plate and fur cloak, holding a war axe",hp:175,mana:62,dmg:15,speed:222,crit:5,armor:26,
    desc:"A Karui warrior exiled for refusing to kneel. Slow to anger, slower to fall — his Leap Slam cracks the earth itself.",
    stats:"<b>175</b> Life · <b>62</b> Mana<br>Heavy damage, high armour"},
  witch:{name:"Witch",icon:"☾",color:"#7a4fd0",cloak:"#3c2566",sprite:window.GAME_ASSETS["asset-02"],spriteAnchor:0.449,spriteH:118,
    portrait:window.GAME_ASSETS["asset-02"],portraitAlt:"The Witch — black-haired sorceress in a tattered deep-purple robe holding a blue-orb staff",hp:112,mana:145,dmg:19,speed:232,crit:7,armor:8,
    desc:"Burned at the stake for raising the dead — she simply refused to stay burned. Her spells hit like a collapsing cathedral.",
    stats:"<b>112</b> Life · <b>145</b> Mana<br>Highest spell damage"},
  ranger:{name:"Ranger",icon:"➶",color:"#3f9e4d",cloak:"#224d2c",sprite:window.GAME_ASSETS["asset-03"],spriteAnchor:0.435,spriteH:118,
    portrait:window.GAME_ASSETS["asset-03"],portraitAlt:"The Ranger — black-haired archer in green leather armour and cloak with quiver and longbow",hp:132,mana:96,dmg:16,speed:258,crit:14,armor:14,
    desc:"A poacher who fed a village and was exiled for it. Fast feet, faster arrows, and a crit chance that borders on rude.",
    stats:"<b>132</b> Life · <b>96</b> Mana<br>Swift feet, deadly crits"},
  huntress:{name:"Umbral Huntress",epithet:"黑髮兔耳獵影",icon:"☽",color:"#4da3ff",cloak:"#1a2148",sprite:window.GAME_ASSETS["asset-04"],spriteAnchor:0.468,spriteH:120,hp:124,mana:118,dmg:16,speed:270,crit:11,armor:10,
    portrait:window.GAME_ASSETS["asset-04"],portraitAlt:"The Umbral Huntress — black bob hair, one upright and one flopped cursed black rabbit ear, blue crystal earring, deep-blue curse robe and soulwraith staff",
    isNew:true,trait:"Cursed Ears — dash recharges 40% faster; chaos skills inflict Wither (+25% damage taken)",
    desc:"Her black rabbit ears are no costume but a Vaal relic grafted by her jailers, drinking moonlight and whispering where prey hides. The blue crystal at her ear was their leash. She stole it — and now she hunts with it.",
    stats:"<b>124</b> Life · <b>118</b> Mana<br>Twin chaos shards · Wither · fastest feet"}
};
/* Realistic full-body character sprites (cut-out portraits), preloaded so the
   in-world hero is the same figure as the class-select art. drawPlayer falls
   back to the painted figure until an image arrives or if it fails. */
const SPRITES={};
for(const key in CLASSES){
  const img=new Image();
  const entry={img,ready:false};
  img.onload=()=>{entry.ready=img.naturalWidth>0};
  img.onerror=()=>{entry.ready=false};
  img.src=CLASSES[key].sprite;
  SPRITES[key]=entry;
}
const ZONE_NAMES=["The Fetid Pool","The Mud Flats","The Submerged Passage","The Ledge","The Climb","The Prison","The Ship Graveyard","The Caverns","The Sceptre of God","The Dried Lake","The Mines","The Belly of the Beast"];
const ZONE_TINTS=["#3d4a33","#4a4030","#2e3d4a","#4a3a2e","#3a3348","#33383f","#2e4038","#453028","#40342a","#4d4230","#2f3a3a","#4a2c2c"];
const BOSS_NAMES=["BRUTUS, THE WARDEN","MERVEIL, THE SIREN","VAAL OVERSOUL","DOMINUS, HIGH TEMPLAR","MALACHAI, THE NIGHTMARE","KITAVA, THE INSATIABLE"];

const ICONS={
  basic:'<svg viewBox="0 0 48 48"><path d="M24 4 L29 19 L44 24 L29 29 L24 44 L19 29 L4 24 L19 19 Z" fill="#ffe9b0" stroke="#8a6d2f"/></svg>',
  fireball:'<svg viewBox="0 0 48 48"><path d="M24 3 C30 14 40 19 40 30 a16 15 0 1 1 -32 0 C8 19 18 14 24 3Z" fill="#e85a1e" stroke="#7d2a08"/><path d="M24 18 C28 25 33 27 33 33 a9 8 0 1 1 -18 0 C15 27 20 25 24 18Z" fill="#ffc23c"/></svg>',
  frost:'<svg viewBox="0 0 48 48"><g stroke="#9fd8ff" stroke-width="3.4" stroke-linecap="round"><path d="M24 5v38M8 14l32 20M40 14L8 34M24 5l-6 7M24 5l6 7M24 43l-6-7M24 43l6-7"/></g><circle cx="24" cy="24" r="4.5" fill="#e8f6ff"/></svg>',
  chain:'<svg viewBox="0 0 48 48"><path d="M27 3 L10 28 h11 L17 45 L38 18 H26 Z" fill="#ffe14d" stroke="#8a6d1e" stroke-linejoin="round"/></svg>',
  leap:'<svg viewBox="0 0 48 48"><path d="M6 40 Q24 2 42 40" fill="none" stroke="#ffb199" stroke-width="3.4" stroke-dasharray="5 4"/><path d="M42 40 l-11-2 6 9Z" fill="#e05545"/><ellipse cx="24" cy="42" rx="15" ry="3.6" fill="#8a6d2f"/></svg>',
  shard:'<svg viewBox="0 0 48 48"><path d="M17 5 L23 20 L17 43 L11 20 Z" fill="#6fc3ff" stroke="#174ea8"/><path d="M32 5 L38 20 L32 43 L26 20 Z" fill="#b48cff" stroke="#4a2a8a"/></svg>',
  bloom:'<svg viewBox="0 0 48 48"><g fill="#4da3ff" stroke="#174ea8"><path d="M24 4 L29 20 L24 27 L19 20Z"/><path d="M6 18 L20 22 L22 29 L10 31Z"/><path d="M42 18 L28 22 L26 29 L38 31Z"/><path d="M13 42 L21 30 L27 33 L21 44Z"/><path d="M35 42 L27 30 L21 33 L27 44Z"/></g><circle cx="24" cy="27" r="5" fill="#eaf4ff"/></svg>',
  moonfall:'<svg viewBox="0 0 48 48"><path d="M32 5 A19 19 0 1 0 32 43 A15 15 0 1 1 32 5Z" fill="#dbeafe" stroke="#4da3ff"/><circle cx="35" cy="14" r="3" fill="#8fc3ff"/><circle cx="40" cy="27" r="2.2" fill="#b48cff"/></svg>',
  crystalArc:'<svg viewBox="0 0 48 48"><path d="M27 3 L10 28 h11 L17 45 L38 18 H26 Z" fill="#6fc3ff" stroke="#174ea8" stroke-linejoin="round"/><path d="M38 6 l2.4 5.6 L46 14 l-5.6 2.4 L38 22 l-2.4-5.6 L30 14 l5.6-2.4Z" fill="#eaf4ff"/></svg>',
  gambit:'<svg viewBox="0 0 48 48"><path d="M15 42 C10 24 12 10 20 3 C23 14 22 28 19 42Z" fill="#14161f" stroke="#4da3ff"/><path d="M27 42 C28 25 34 12 43 7 C42 20 37 33 31 42Z" fill="#14161f" stroke="#4da3ff"/><ellipse cx="24" cy="44" rx="15" ry="3" fill="#174ea8"/></svg>',
  flaskHp:'<svg viewBox="0 0 48 48"><path d="M19 4h10v7l6 8v21a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V19l6-8Z" fill="rgba(255,255,255,.14)" stroke="#c8a24a"/><path d="M15 26h18v14a2 2 0 0 1-2 2H17a2 2 0 0 1-2-2Z" fill="#d42a1e"/></svg>',
  flaskMp:'<svg viewBox="0 0 48 48"><path d="M19 4h10v7l6 8v21a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V19l6-8Z" fill="rgba(255,255,255,.14)" stroke="#c8a24a"/><path d="M15 26h18v14a2 2 0 0 1-2 2H17a2 2 0 0 1-2-2Z" fill="#2a6ad4"/></svg>',
  iceSpear:'<svg viewBox="0 0 48 48"><path d="M40 4 L22 26 L8 44 L14 30 L4 34 L18 18 Z" fill="#bfe8ff" stroke="#3a8fe8" stroke-linejoin="round"/><path d="M40 4 L26 22" stroke="#ffffff" stroke-width="3"/></svg>',
  stormCall:'<svg viewBox="0 0 48 48"><ellipse cx="24" cy="38" rx="17" ry="5" fill="none" stroke="#ffe14d" stroke-width="3"/><path d="M27 3 L13 27 h9 L18 40 L34 15 H25 Z" fill="#ffe14d" stroke="#8a6d1e" stroke-linejoin="round"/></svg>',
  quake:'<svg viewBox="0 0 48 48"><path d="M24 6 L28 20 L42 16 L32 27 L43 36 L29 34 L24 45 L19 34 L5 36 L16 27 L6 16 L20 20 Z" fill="#c8862a" stroke="#5c3a10" stroke-linejoin="round"/><circle cx="24" cy="26" r="5" fill="#ffe9b0"/></svg>',
  splitArrow:'<svg viewBox="0 0 48 48"><g stroke="#7de87d" stroke-width="3.4" stroke-linecap="round"><path d="M8 40 L38 10"/><path d="M8 26 L40 26"/><path d="M8 12 L38 38"/></g><g fill="#e8f6d8"><path d="M42 6 l-2 9 -7-5Z"/><path d="M44 26 l-9-4 0 8Z"/><path d="M42 42 l-9 1 5-7Z"/></g></svg>',
  soulRend:'<svg viewBox="0 0 48 48"><path d="M38 8 A17 17 0 1 0 38 40 A13 13 0 1 1 38 8Z" fill="#b48cff" stroke="#4a2a8a"/><circle cx="20" cy="24" r="5" fill="#eaf4ff"/></svg>',
  venom:'<svg viewBox="0 0 48 48"><path d="M24 3 C31 15 40 20 40 31 a16 14 0 1 1 -32 0 C8 20 17 15 24 3Z" fill="#3f9e4d" stroke="#145c2a"/><circle cx="19" cy="30" r="3.4" fill="#b8f0a0"/><circle cx="28" cy="36" r="2.4" fill="#b8f0a0"/></svg>'
};
const SKILLS={
  basic:{name:"Arcane Bolt",short:"Bolt",key:"LMB",icon:"basic",mana:0,cd:0.34,mult:1,desc:"Hurl a bolt of raw energy at your cursor. Hold to keep firing."},
  fireball:{name:"Fireball",short:"Fire",key:"Q",icon:"fireball",mana:14,cd:1.15,mult:2.6,desc:"A roaring fireball that explodes on impact, igniting everything it touches."},
  frost:{name:"Frost Nova",short:"Nova",key:"F",icon:"frost",mana:18,cd:4.2,mult:1.9,desc:"A ring of bitter cold bursts from you, damaging and chilling nearby enemies."},
  chain:{name:"Arc",short:"Chain",key:"E",icon:"chain",mana:16,cd:2.6,mult:2.1,desc:"Lightning leaps between up to 5 enemies, shocking them so they take more damage."},
  leap:{name:"Leap Slam",short:"Leap",key:"R",icon:"leap",mana:12,cd:3.2,mult:2.3,desc:"Leap to your cursor and slam the ground. You are untouchable mid-leap."}
};
const SKILL_ORDER=["basic","fireball","frost","chain","leap"];
/* The Umbral Huntress replaces the shared kit with chaos-crystal skills. */
const CLASS_SKILLS={
  huntress:{
    basic:{name:"Umbral Shards",short:"Shards",icon:"shard",cd:0.30,mult:0.58,shards:2,pierce:1,projType:"chaos",projColor:"#6fc3ff",projSpeed:720,
      desc:"Loose twin shards of blue chaos crystal. Each shard pierces through an enemy and inflicts Wither. Hold to keep firing."},
    fireball:{name:"Chaos Bloom",short:"Bloom",icon:"bloom",mana:13,cd:1.0,mult:2.4,aoe:124,aoeType:"chaos",projColor:"#4da3ff",ringColor:"#6fc3ff",
      desc:"Hurl a blooming chaos crystal that bursts on impact, withering everything in the blast."},
    frost:{name:"Moonfall Nova",short:"Moon",icon:"moonfall",mana:16,cd:3.6,mult:1.7,radius:232,dmgType:"cold",ringColor:"#8fc3ff",
      desc:"Moonlight answers her cursed ears: a wide ring of bitter cold bursts from her, chilling nearby enemies."},
    chain:{name:"Crystal Arc",short:"Crystal",icon:"crystalArc",mana:15,cd:2.2,mult:1.9,chains:6,falloff:0.10,dmgType:"chaos",boltColor:"#6fc3ff",
      desc:"Blue crystal lightning leaps between up to 6 enemies, withering each one it touches."},
    leap:{name:"Rabbit's Gambit",short:"Gambit",icon:"gambit",mana:10,cd:2.4,mult:2.0,leapDist:405,landRadius:122,dmgType:"chaos",ringColor:"#6fc3ff",
      desc:"A prey animal's impossible bound — leap far to your cursor and land in a burst of chaos that withers the pack. Untouchable mid-leap."}
  }
};
function skillDef(id){
  const over=(CLASS_SKILLS[P.cls]||{})[id];
  return over?Object.assign({},SKILLS[id],over):SKILLS[id];
}

/* ============================== sockets & gems ============================== */
const GEM_COLORS={
  red:{label:"Red",css:"#e8382a"},green:{label:"Green",css:"#3fcf5a"},
  blue:{label:"Blue",css:"#3a8fe8"},white:{label:"White",css:"#e8e4da"}
};
/* Skill gems: socket one into equipped gear and assign it to a skill-bar
   slot (LMB/Q/F/E/R) to cast it. Any class can use any skill gem. */
const SKILL_GEMS={
  fireball:{name:"Fireball",short:"Fire",color:"blue",icon:"fireball",behavior:"aoeProj",pref:"fireball",
    tags:["projectile","aoe","spell"],mana:14,cd:1.15,mult:2.6,aoe:118,aoeType:"fire",projSpeed:520,projColor:"#ff7a2a",
    desc:"Hurl a roaring fireball that explodes on impact, igniting everything it touches."},
  frostNova:{name:"Frost Nova",short:"Nova",color:"blue",icon:"frost",behavior:"nova",pref:"frost",
    tags:["aoe","spell"],mana:18,cd:4.2,mult:1.9,radius:215,dmgType:"cold",ringColor:"#9fd8ff",
    desc:"A ring of bitter cold bursts from you, damaging and chilling nearby enemies."},
  arc:{name:"Arc",short:"Arc",color:"blue",icon:"chain",behavior:"chain",pref:"chain",
    tags:["chain","spell"],mana:16,cd:2.6,mult:2.1,chains:5,falloff:0.13,dmgType:"lightning",boltColor:"#ffe14d",
    desc:"Lightning leaps between up to 5 enemies, shocking them so they take more damage."},
  leapSlam:{name:"Leap Slam",short:"Leap",color:"red",icon:"leap",behavior:"leap",pref:"leap",
    tags:["aoe","attack"],mana:12,cd:3.2,mult:2.3,leapDist:330,landRadius:132,dmgType:"physical",ringColor:"#ffb199",
    desc:"Leap to your cursor and slam the ground. You are untouchable mid-leap."},
  umbralShards:{name:"Umbral Shards",short:"Shards",color:"blue",icon:"shard",behavior:"projectile",pref:"basic",
    tags:["projectile","spell"],mana:4,cd:0.30,mult:0.58,projCount:2,pierce:1,projSpeed:720,projType:"chaos",projColor:"#6fc3ff",
    desc:"Loose twin shards of blue chaos crystal. Each pierces an enemy and inflicts Wither."},
  chaosBloom:{name:"Chaos Bloom",short:"Bloom",color:"blue",icon:"bloom",behavior:"aoeProj",pref:"fireball",
    tags:["projectile","aoe","spell"],mana:13,cd:1.0,mult:2.4,aoe:124,aoeType:"chaos",projSpeed:540,projColor:"#4da3ff",ringColor:"#6fc3ff",
    desc:"Hurl a blooming chaos crystal that bursts on impact, withering everything in the blast."},
  moonfall:{name:"Moonfall Nova",short:"Moon",color:"blue",icon:"moonfall",behavior:"nova",pref:"frost",
    tags:["aoe","spell"],mana:16,cd:3.6,mult:1.7,radius:232,dmgType:"cold",ringColor:"#8fc3ff",
    desc:"A wide ring of moonlit cold bursts from you, chilling nearby enemies."},
  crystalArc:{name:"Crystal Arc",short:"Crystal",color:"blue",icon:"crystalArc",behavior:"chain",pref:"chain",
    tags:["chain","spell"],mana:15,cd:2.2,mult:1.9,chains:6,falloff:0.10,dmgType:"chaos",boltColor:"#6fc3ff",
    desc:"Blue crystal lightning leaps between up to 6 enemies, withering each one it touches."},
  rabbitsGambit:{name:"Rabbit's Gambit",short:"Gambit",color:"green",icon:"gambit",behavior:"leap",pref:"leap",
    tags:["aoe","attack"],mana:10,cd:2.4,mult:2.0,leapDist:405,landRadius:122,dmgType:"chaos",ringColor:"#6fc3ff",
    desc:"A prey animal's impossible bound — leap far and land in a burst of chaos that withers the pack."},
  iceSpear:{name:"Ice Spear",short:"Spear",color:"green",icon:"iceSpear",behavior:"projectile",pref:"basic",
    tags:["projectile","spell"],mana:6,cd:0.42,mult:1.15,projCount:1,pierce:2,projSpeed:820,projType:"cold",projColor:"#bfe8ff",
    desc:"A fast spear of ice that pierces through two enemies, chilling what it passes."},
  splitArrow:{name:"Split Arrow",short:"Split",color:"green",icon:"splitArrow",behavior:"projectile",pref:"basic",
    tags:["projectile","attack"],mana:5,cd:0.38,mult:0.72,projCount:3,projSpeed:760,projType:"physical",projColor:"#b8f0a0",
    desc:"Fire three arrows in a spread. Simple, honest, and very hard to dodge all of."},
  soulRend:{name:"Soul Rend",short:"Rend",color:"blue",icon:"soulRend",behavior:"projectile",pref:"basic",
    tags:["projectile","spell"],mana:9,cd:0.55,mult:1.35,projCount:1,homing:3.2,projSpeed:520,projType:"chaos",projColor:"#b48cff",
    desc:"A hungry soul that homes in on the nearest enemy and withers it."},
  stormCall:{name:"Storm Call",short:"Storm",color:"blue",icon:"stormCall",behavior:"aoeAim",pref:"fireball",
    tags:["aoe","spell"],mana:17,cd:1.6,mult:2.8,aoe:132,aoeType:"lightning",ringColor:"#ffe14d",
    desc:"Call lightning down on your cursor, shocking everything in the strike zone."},
  earthquake:{name:"Earthquake",short:"Quake",color:"red",icon:"quake",behavior:"nova",pref:"frost",
    tags:["aoe","attack"],mana:15,cd:3.4,mult:2.5,radius:188,dmgType:"physical",ringColor:"#ffb199",
    desc:"Slam the earth around you. The ground itself objects, violently."},
  causticArrow:{name:"Caustic Arrow",short:"Caustic",color:"green",icon:"venom",behavior:"aoeProj",pref:"fireball",
    tags:["projectile","aoe","attack"],mana:12,cd:1.05,mult:2.2,aoe:126,aoeType:"chaos",projSpeed:600,projColor:"#7de87d",ringColor:"#7de87d",
    desc:"An arrow that bursts into corrosive chaos, withering everything it splashes."}
};
/* Support gems: only support a skill gem in the same linked socket group.
   Every support has a trade-off, usually a mana multiplier. */
const SUPPORT_GEMS={
  gmp:{name:"Greater Multiple Projectiles",short:"GMP",color:"green",req:["projectile"],
    desc:"+2 additional projectiles. 26% less damage. 40% more mana cost.",
    apply:(m,l)=>{m.projAdd+=2;m.dmgMult*=0.74;m.manaMult*=1.4}},
  fork:{name:"Fork",short:"Fork",color:"green",req:["projectile"],
    desc:"Projectiles fork into two on hitting an enemy. 20% less damage. 30% more mana cost.",
    apply:(m,l)=>{m.fork+=1;m.dmgMult*=0.80;m.manaMult*=1.3}},
  chainSup:{name:"Chain",short:"Chain",color:"green",req:["projectile","chain"],
    desc:"Projectiles bounce to 2 more enemies; chain skills chain +2 times. 25% less damage. 40% more mana cost.",
    apply:(m,l)=>{m.bounce+=2;m.chainAdd+=2;m.dmgMult*=0.75;m.manaMult*=1.4}},
  pierce:{name:"Pierce",short:"Pierce",color:"green",req:["projectile"],
    desc:"Projectiles pierce 2 additional enemies. 10% less damage. 20% more mana cost.",
    apply:(m,l)=>{m.pierceAdd+=2;m.dmgMult*=0.90;m.manaMult*=1.2}},
  slowerProj:{name:"Slower Projectiles",short:"Slower",color:"green",req:["projectile"],
    desc:"30% slower projectiles, but 40% more damage. 30% more mana cost.",
    apply:(m,l)=>{m.projSpeedMult*=0.70;m.dmgMult*=1.40;m.manaMult*=1.3}},
  fasterProj:{name:"Faster Projectiles",short:"Faster",color:"green",req:["projectile"],
    desc:"45% faster projectiles and 20% increased damage. 20% more mana cost.",
    apply:(m,l)=>{m.projSpeedMult*=1.45;m.dmgMult*=1.20;m.manaMult*=1.2}},
  incAoe:{name:"Increased Area of Effect",short:"Inc AoE",color:"blue",req:["aoe"],
    desc:"45% increased area of effect. 30% more mana cost.",
    apply:(m,l)=>{m.aoeMult*=1.45;m.manaMult*=1.3}},
  concEffect:{name:"Concentrated Effect",short:"Conc",color:"blue",req:["aoe"],
    desc:"35% less area of effect, but 45% more damage. 40% more mana cost.",
    apply:(m,l)=>{m.aoeMult*=0.65;m.dmgMult*=1.45;m.manaMult*=1.4}},
  fasterCasting:{name:"Faster Casting",short:"Faster Cast",color:"blue",req:["spell"],
    desc:"35% faster casting (shorter cooldown). 10% less damage. 20% more mana cost.",
    apply:(m,l)=>{m.cdMult*=0.65;m.dmgMult*=0.90;m.manaMult*=1.2}},
  fasterAttacks:{name:"Faster Attacks",short:"Faster Atk",color:"green",req:["attack"],
    desc:"35% faster attacks (shorter cooldown). 10% less damage. 20% more mana cost.",
    apply:(m,l)=>{m.cdMult*=0.65;m.dmgMult*=0.90;m.manaMult*=1.2}},
  addedFire:{name:"Added Fire Damage",short:"Added Fire",color:"red",req:["spell","attack"],
    desc:"30% more damage, and hits ignite. 30% more mana cost.",
    apply:(m,l)=>{m.dmgMult*=1.30;m.ailment="fire";m.manaMult*=1.3}},
  brutality:{name:"Brutality",short:"Brutality",color:"red",req:["spell","attack"],
    desc:"45% more damage, but critical strike chance is halved. 40% more mana cost.",
    apply:(m,l)=>{m.dmgMult*=1.45;m.critScale*=0.5;m.manaMult*=1.4}},
  incCrit:{name:"Increased Critical Strikes",short:"Inc Crit",color:"blue",req:["spell","attack"],
    desc:"+18% critical strike chance for the supported skill. 20% more mana cost.",
    apply:(m,l)=>{m.critBonus+=18;m.manaMult*=1.2}},
  reducedMana:{name:"Inspiration",short:"Inspiration",color:"blue",req:["spell","attack"],
    desc:"40% less mana cost, but 10% less damage.",
    apply:(m,l)=>{m.manaMult*=0.60;m.dmgMult*=0.90}},
  secondWind:{name:"Second Wind",short:"2nd Wind",color:"green",req:["spell","attack"],
    desc:"30% reduced cooldown, but 15% less damage. 20% more mana cost.",
    apply:(m,l)=>{m.cdMult*=0.70;m.dmgMult*=0.85;m.manaMult*=1.2}},
  empower:{name:"Empower",short:"Empower",color:"blue",req:["spell","attack"],
    desc:"25% more damage. 50% more mana cost.",
    apply:(m,l)=>{m.dmgMult*=1.25;m.manaMult*=1.5}}
};
let gemSeq=1;
function makeGem(kind,defId,level){
  return{uid:gemSeq++,kind,defId,level:level||1};
}
function gemDef(gem){
  return gem.kind==="skill"?SKILL_GEMS[gem.defId]:SUPPORT_GEMS[gem.defId];
}
function rollGem(source){
  const kind=Math.random()<0.45?"skill":"support";
  const pool=Object.keys(kind==="skill"?SKILL_GEMS:SUPPORT_GEMS);
  const lvlBonus=source==="boss"?1:0;
  const level=clamp(1+Math.floor(G.zone/3)+lvlBonus+(Math.random()<0.25?1:0),1,5);
  return makeGem(kind,pick(pool),level);
}
/* Socket count/colour/links by slot and rarity. White sockets accept any gem. */
const SLOT_MAX_SOCKETS={weapon:6,body:6,helm:4,gloves:4,boots:4,amulet:2,ring:2};
const SLOT_COLOR_BIAS={
  weapon:["red","green","blue"],body:["red","blue","green"],helm:["blue","red","green"],
  gloves:["green","red","blue"],boots:["green","green","red"],amulet:["blue","blue","red"],ring:["blue","green","red"]
};
function rollSockets(slot,rarity,ilvl){
  const max=SLOT_MAX_SOCKETS[slot]||2;
  let lo,hi;
  if(rarity==="unique"){lo=Math.min(max,3);hi=max}
  else if(rarity==="rare"){lo=Math.min(max,2);hi=max}
  else if(rarity==="magic"){lo=1;hi=Math.min(max,4)}
  else{lo=1;hi=Math.min(max,3)}
  if(ilvl>=6)lo=Math.min(max,lo+1);
  const count=irand(lo,hi);
  const bias=SLOT_COLOR_BIAS[slot]||["red","green","blue"];
  const sockets=[];
  for(let i=0;i<count;i++){
    const color=Math.random()<0.06?"white":bias[Math.floor(Math.random()*bias.length)];
    sockets.push({color,gem:null});
  }
  const linkChance=rarity==="unique"?0.78:rarity==="rare"?0.66:rarity==="magic"?0.52:0.38;
  const links=[];
  for(let i=0;i<count-1;i++)links.push(Math.random()<linkChance);
  return{sockets,links};
}
function ensureSockets(item){
  if(!item.sockets){
    const s=rollSockets(item.slot,item.rarity,item.ilvl||1);
    item.sockets=s.sockets;item.links=s.links;
  }
  return item;
}
function socketGroup(item,idx){
  if(item.effect==="allLinked")return[0,item.sockets.length-1];
  let a=idx,b=idx;
  while(a>0&&item.links[a-1])a--;
  while(b<item.sockets.length-1&&item.links[b])b++;
  return[a,b];
}
function largestLink(item){
  ensureSockets(item);
  let best=1,cur=1;
  for(let i=0;i<item.links.length;i++){
    cur=item.links[i]?cur+1:1;
    best=Math.max(best,cur);
  }
  return item.sockets.length?best:0;
}
function socketSummary(item){
  ensureSockets(item);
  return item.sockets.length+" sockets · "+largestLink(item)+"-link";
}
function socketPipsHTML(item){
  ensureSockets(item);
  let h='<span class="socketRow" aria-label="'+socketSummary(item)+'">';
  item.sockets.forEach((s,i)=>{
    if(i>0)h+=item.links[i-1]?'<span class="socketLink"></span>':'<span class="socketGap"></span>';
    const gem=s.gem;
    h+='<span class="socketPip '+s.color+(gem?" filled":"")+'"'+
      (gem?' style="--gem:'+GEM_COLORS[gemDef(gem).color].css+'" title="'+gemDef(gem).name+'"':' title="'+GEM_COLORS[s.color].label+' socket"')+"></span>";
  });
  return h+"</span>";
}
function supportsFor(item,idx){
  const[a,b]=socketGroup(item,idx);
  const skill=item.sockets[idx].gem;
  const active=[],inactive=[];
  if(!skill||skill.kind!=="skill")return{active,inactive};
  const tags=SKILL_GEMS[skill.defId].tags;
  for(let i=a;i<=b;i++){
    if(i===idx)continue;
    const g=item.sockets[i].gem;
    if(!g||g.kind!=="support")continue;
    const def=SUPPORT_GEMS[g.defId];
    if(def.req.some(t=>tags.includes(t)))active.push(g);
    else inactive.push(g);
  }
  return{active,inactive};
}
/* Find a socketed skill gem in equipped gear, with its linked supports. */
function findGemSetup(uid){
  for(const slot in P.equipment){
    const item=P.equipment[slot];
    if(!item)continue;
    ensureSockets(item);
    for(let i=0;i<item.sockets.length;i++){
      const g=item.sockets[i].gem;
      if(g&&g.uid===uid&&g.kind==="skill")
        return{item,slot,idx:i,gem:g,supports:supportsFor(item,i)};
    }
  }
  return null;
}
const SLOT_BEHAVIOR={basic:"projectile",fireball:"aoeProj",frost:"nova",chain:"chain",leap:"leap"};
/* The skill actually cast from a bar slot: an assigned skill gem (with its
   linked supports applied) or the class's innate skill. */
function effectiveSkill(slotId){
  const uid=P.skillAssign?P.skillAssign[slotId]:null;
  const setup=uid?findGemSetup(uid):null;
  let sk,source=null,supports=[];
  if(setup){
    const def=SKILL_GEMS[setup.gem.defId];
    sk=Object.assign({},def);
    const lvlBonus=(setup.item.effect==="tabula"||setup.item.effect==="gemLevel")?1:0;
    sk.gemLevel=setup.gem.level+lvlBonus;
    sk.mult=def.mult*(1+0.12*(sk.gemLevel-1));
    source=setup;
    supports=setup.supports.active;
  }else{
    sk=skillDef(slotId);
    sk.behavior=SLOT_BEHAVIOR[slotId];
  }
  sk.slotId=slotId;
  sk.key=SKILLS[slotId].key;
  sk.projCount=sk.projCount||sk.shards||1;
  const m={dmgMult:1,manaMult:1,cdMult:1,aoeMult:1,projAdd:0,projSpeedMult:1,
    pierceAdd:0,fork:0,bounce:0,chainAdd:0,critBonus:0,critScale:1,ailment:null};
  supports.forEach(g=>SUPPORT_GEMS[g.defId].apply(m,g.level+
    ((source&&(source.item.effect==="tabula"||source.item.effect==="gemLevel"))?1:0)));
  sk.mult*=m.dmgMult;
  sk.mana=Math.ceil((sk.mana||0)*m.manaMult);
  sk.cd=sk.cd*m.cdMult;
  sk.projCount+=m.projAdd;
  if(sk.projSpeed)sk.projSpeed*=m.projSpeedMult;
  sk.pierce=(sk.pierce||0)+m.pierceAdd;
  sk.fork=m.fork;sk.bounce=m.bounce;
  if(sk.chains)sk.chains+=m.chainAdd;
  if(sk.aoe)sk.aoe*=m.aoeMult;
  if(sk.radius)sk.radius*=m.aoeMult;
  if(sk.landRadius)sk.landRadius*=m.aoeMult;
  sk.critBonus=m.critBonus;sk.critScale=m.critScale;sk.ailment=m.ailment;
  sk.mods=m;sk.source=source;sk.supports=supports;
  sk.isGem=!!setup;
  return sk;
}
function effectiveCd(sk){
  return sk.cd/(1+D.castSpeed/100);
}

const SLOT_INFO={
  weapon:{label:"Weapon",icon:"⚔️"},helm:{label:"Helmet",icon:"⛑️"},body:{label:"Body Armour",icon:"🦺"},
  gloves:{label:"Gloves",icon:"🧤"},boots:{label:"Boots",icon:"🥾"},amulet:{label:"Amulet",icon:"📿"},ring:{label:"Ring",icon:"💍"}
};
const BASES={
  weapon:[["Rusted Sword",7],["War Axe",10],["Arcane Wand",9],["Driftwood Bow",8],["Mace",11],["Sceptre",9],["Dagger",6],["Quarterstaff",12]],
  helm:[["Iron Cap",6],["Leather Hood",4],["Circlet",3],["Great Helm",10],["Tricorne",5]],
  body:[["Padded Vest",10],["Chainmail",16],["Silk Robe",7],["Plate Vest",24],["Leather Armour",13]],
  gloves:[["Rawhide Gloves",4],["Iron Gauntlets",7],["Silk Gloves",3],["Steelscale Gauntlets",6]],
  boots:[["Goathide Boots",4],["Iron Greaves",7],["Velvet Slippers",3],["Dragonscale Boots",6]],
  amulet:[["Coral Amulet",0],["Paua Amulet",0],["Jade Amulet",0],["Onyx Amulet",0]],
  ring:[["Iron Ring",0],["Coral Ring",0],["Sapphire Ring",0],["Ruby Ring",0],["Topaz Ring",0]]
};
const AFFIXES=[
  {stat:"life",min:12,max:42,label:v=>"+"+v+" to maximum Life"},
  {stat:"mana",min:10,max:34,label:v=>"+"+v+" to maximum Mana"},
  {stat:"damage",min:2,max:9,label:v=>"Adds "+v+" Damage"},
  {stat:"incDamage",min:8,max:28,label:v=>v+"% increased Damage"},
  {stat:"armor",min:14,max:55,label:v=>"+"+v+" to Armour"},
  {stat:"crit",min:2,max:7,label:v=>"+"+v+"% Critical Strike Chance"},
  {stat:"critMult",min:10,max:32,label:v=>"+"+v+"% Critical Strike Multiplier"},
  {stat:"speed",min:3,max:9,label:v=>v+"% increased Movement Speed"},
  {stat:"fireRes",min:8,max:26,label:v=>"+"+v+"% to Fire Resistance"},
  {stat:"coldRes",min:8,max:26,label:v=>"+"+v+"% to Cold Resistance"},
  {stat:"lightRes",min:8,max:26,label:v=>"+"+v+"% to Lightning Resistance"},
  {stat:"regen",min:1,max:4,label:v=>"Regenerate "+v+" Life per second"},
  {stat:"manaRegen",min:1,max:4,label:v=>"Regenerate "+v+" Mana per second"},
  {stat:"castSpeed",min:4,max:12,label:v=>v+"% increased Cast Speed"}
];
const MAGIC_PREFIX=["Frosted","Burning","Humming","Sturdy","Jagged","Glimmering","Cruel","Vigorous","Sparking","Ample","Fleet","Resolute"];
const MAGIC_SUFFIX=["of the Bear","of the Fox","of Warding","of the Owl","of Embers","of Winter","of Storms","of the Brute","of Light","of the Exile"];
const RARE_A=["Grim","Doom","Storm","Blood","Night","Soul","Dread","Rune","Grave","Wrath","Thorn","Ash"];
const RARE_B=["fang","song","ward","brand","reaver","caller","mantle","spire","shroud","bite","crown","veil"];
/* Legendary (unique) gear: each has a named, build-changing effect that
   really fires in combat — not just bigger numbers. */
const UNIQUES=[
  {id:"obliteration",name:"Obliteration",slot:"weapon",effect:"explode",
    effectText:"Enemies you kill explode, dealing chaos damage to nearby enemies. Explosions can chain.",
    stats:{incDamage:18},flavour:"\"Every corpse is a promise kept.\""},
  {id:"lifesprig",name:"Lifesprig",slot:"weapon",effect:"gemLevel",
    effectText:"+1 to Level of Socketed Gems in this item. Kills restore life.",
    stats:{mana:24},flavour:"\"From the smallest twig, the mightiest tree.\""},
  {id:"tabula",name:"Tabula Rasa",slot:"body",effect:"tabula",
    effectText:"Six white sockets, all linked. +1 to Level of Socketed Gems. No armour — only possibility.",
    stats:{},flavour:"\"Robe of a thousand sockets.\" — It holds nothing, and therefore everything."},
  {id:"shavronne",name:"Shavronne's Wrappings",slot:"body",effect:"bloodMagic",
    effectText:"Blood Magic: skill costs are paid with Life instead of Mana. Kills grant an energy shield.",
    stats:{life:36},flavour:"\"Death is a gift she refused to accept.\""},
  {id:"bramblejack",name:"Bramblejack",slot:"body",effect:"counter",
    effectText:"When you are hit, thorns erupt: physical damage and knockback to nearby enemies (2s cooldown).",
    stats:{armor:40,life:24},flavour:"\"The forest does not forgive. It retaliates.\""},
  {id:"inpulsa",name:"Inpulsa's Broken Heart",slot:"body",effect:"shockExplode",
    effectText:"Shocked enemies you kill explode in lightning, shocking and damaging nearby enemies.",
    stats:{incDamage:14,lightRes:18},flavour:"\"Her heart still beats. It beats in thunder.\""},
  {id:"goldrim",name:"Goldrim",slot:"helm",effect:"hitShield",
    effectText:"When you are hit, gain an energy shield that absorbs damage (4s cooldown).",
    stats:{fireRes:12,coldRes:12,lightRes:12},flavour:"\"Fortune favours the well-dressed.\""},
  {id:"bringer",name:"The Bringer of Rain",slot:"helm",effect:"allLinked",
    effectText:"Sockets in this item count as linked, whatever the links say.",
    stats:{crit:5,armor:26},flavour:"\"It rains. It always rains.\""},
  {id:"wanderlust",name:"Wanderlust",slot:"boots",effect:"dashTrail",
    effectText:"Dashing leaves a trail of fire that burns enemies standing in it. 12% increased Movement Speed.",
    stats:{speed:12},flavour:"\"The road calls, and the exile answers.\""},
  {id:"deerstalker",name:"Deerstalker",slot:"boots",effect:"moveTraps",
    effectText:"While moving, drop a frost trap every second. Traps explode, damaging and chilling enemies.",
    stats:{speed:7,crit:4},flavour:"\"The prey sets the snare now.\""},
  {id:"soulstrike",name:"Soul Strike",slot:"gloves",effect:"killShield",
    effectText:"Kills restore Life; overhealing becomes an energy shield.",
    stats:{critMult:22},flavour:"\"Every soul taken is a shield raised.\""},
  {id:"headhunter",name:"Headhunter",slot:"amulet",effect:"phantom",
    effectText:"Critical strikes summon a phantom that fights beside you for 4 seconds. Kills grant speed.",
    stats:{life:30},flavour:"\"A man's soul rules from a cavern of bone.\""},
  {id:"astral",name:"Astral Projector",slot:"amulet",effect:"orbitals",
    effectText:"Three chaos orbs orbit you, damaging enemies they touch.",
    stats:{mana:30,incDamage:10},flavour:"\"The stars do not watch. They circle.\""},
  {id:"distillate",name:"Divination Distillate",slot:"amulet",effect:"flaskNova",
    effectText:"Using a flask releases a nova and makes you invulnerable for 1.2 seconds.",
    stats:{fireRes:14,coldRes:14},flavour:"\"Drink deep. See far. Fear nothing, briefly.\""},
  {id:"emberwake",name:"Emberwake",slot:"ring",effect:"ailmentSpread",
    effectText:"Ignite, Chill, Shock and Wither you inflict spread to nearby enemies.",
    stats:{incDamage:12},flavour:"\"One spark is never only one spark.\""},
  {id:"deathsdoor",name:"Death's Door",slot:"ring",effect:"deathSave",
    effectText:"While below 35% Life, deal 40% more damage and move faster. Once per zone, a fatal blow instead leaves you at 1 Life and unleashes a nova.",
    stats:{life:26},flavour:"\"It knocked. She did not answer.\""}
];
function uniqueDef(id){return UNIQUES.find(u=>u.id===id)}
function hasEffect(effect){
  for(const slot in P.equipment){
    const it=P.equipment[slot];
    if(it&&it.effect===effect)return it;
  }
  return null;
}

/* Passive tree: x/y in % of the tree box. parent = node it connects from. */
const PASSIVES=[
  {id:"root",x:50,y:50,icon:"✦",name:"Exile's Resolve",desc:"+10 to maximum Life",stats:{life:10}},
  {id:"life1",x:50,y:35,icon:"♥",name:"Heart of Oak",desc:"+18 to maximum Life",stats:{life:18},parent:"root"},
  {id:"life2",x:50,y:20,icon:"♥",name:"Blood Siphon",desc:"+26 to maximum Life, regenerate 1 Life/s",stats:{life:26,regen:1},parent:"life1"},
  {id:"armor1",x:38,y:27,icon:"⛨",name:"Iron Skin",desc:"+40 to Armour",stats:{armor:40},parent:"life1"},
  {id:"armor2",x:27,y:18,icon:"⛨",name:"Unwavering Stance",desc:"+70 to Armour, +14 Life",stats:{armor:70,life:14},parent:"armor1",big:true},
  {id:"regen1",x:62,y:27,icon:"✚",name:"Vitality",desc:"Regenerate 2.5 Life per second",stats:{regen:2.5},parent:"life1"},
  {id:"fire1",x:65,y:50,icon:"♨",name:"Fire Walker",desc:"14% increased Damage",stats:{incDamage:14},parent:"root"},
  {id:"fire2",x:80,y:50,icon:"♨",name:"Heart of Flame",desc:"22% increased Damage, +14% Fire Resistance",stats:{incDamage:22,fireRes:14},parent:"fire1"},
  {id:"crit1",x:72,y:64,icon:"✧",name:"Assassination",desc:"+5% Critical Strike Chance",stats:{crit:5},parent:"fire1"},
  {id:"crit2",x:86,y:74,icon:"✧",name:"Deadly Precision",desc:"+6% Crit Chance, +30% Crit Multiplier",stats:{crit:6,critMult:30},parent:"crit1",big:true},
  {id:"cold1",x:35,y:50,icon:"❄",name:"Coldhearted",desc:"+22 to maximum Mana, 10% increased Damage",stats:{mana:22,incDamage:10},parent:"root"},
  {id:"cold2",x:20,y:50,icon:"❄",name:"Deep Thoughts",desc:"+34 Mana, regenerate 2 Mana/s",stats:{mana:34,manaRegen:2},parent:"cold1"},
  {id:"cast1",x:28,y:64,icon:"≋",name:"Mental Rapidity",desc:"12% increased Cast Speed",stats:{castSpeed:12},parent:"cold1"},
  {id:"cast2",x:15,y:76,icon:"≋",name:"Arcane Surge",desc:"16% Cast Speed, +20 Mana",stats:{castSpeed:16,mana:20},parent:"cast1",big:true},
  {id:"light1",x:50,y:65,icon:"⚡",name:"Static Blows",desc:"12% increased Damage, +4% Crit Multiplier",stats:{incDamage:12,critMult:14},parent:"root"},
  {id:"speed1",x:50,y:80,icon:"➤",name:"Fleetfoot",desc:"8% increased Movement Speed",stats:{speed:8},parent:"light1"},
  {id:"speed2",x:38,y:90,icon:"➤",name:"Phase Acrobatics",desc:"10% Movement Speed, +18 Life",stats:{speed:10,life:18},parent:"speed1",big:true},
  {id:"res1",x:63,y:86,icon:"◈",name:"Elemental Aegis",desc:"+16% to all Resistances",stats:{fireRes:16,coldRes:16,lightRes:16},parent:"speed1"},
  {id:"glass",x:88,y:28,icon:"☠",name:"Glass Cannon",desc:"38% increased Damage, -25 maximum Life",stats:{incDamage:38,life:-25},parent:"fire2",big:true},
  {id:"tank",x:12,y:28,icon:"♜",name:"Iron Reflexes",desc:"+90 Armour, 6% increased Movement Speed",stats:{armor:90,speed:6},parent:"cold2",big:true}
];
const PASSIVE_BY_ID={}; PASSIVES.forEach(n=>PASSIVE_BY_ID[n.id]=n);

const ENEMY_TYPES={
  zombie:{name:"Risen Zombie",hp:46,dmg:11,speed:64,xp:12,r:19,color:"#5a7040",dark:"#33401f",range:34,atkCd:1.05,
    sprite:window.GAME_ASSETS["asset-05"],spriteAnchor:0.52,spriteH:104},
  wraith:{name:"Drowned Wraith",hp:27,dmg:9,speed:138,xp:13,r:16,color:"#7fb7c9",dark:"#2e5566",range:30,atkCd:0.75,
    sprite:window.GAME_ASSETS["asset-06"],spriteAnchor:0.52,spriteH:108,hover:true},
  skeleton:{name:"Skeleton Archer",hp:32,dmg:10,speed:82,xp:15,r:17,color:"#d8d2c0",dark:"#6b6552",range:330,atkCd:1.9,ranged:"arrow",
    sprite:window.GAME_ASSETS["asset-07"],spriteAnchor:0.50,spriteH:106},
  cultist:{name:"Ashen Cultist",hp:38,dmg:14,speed:74,xp:18,r:18,color:"#8a4fd0",dark:"#3c2566",range:300,atkCd:2.4,ranged:"orb",
    sprite:window.GAME_ASSETS["asset-08"],spriteAnchor:0.57,spriteH:108},
  brute:{name:"Undying Brute",hp:165,dmg:26,speed:50,xp:34,r:29,color:"#9c5a34",dark:"#4d2a14",range:52,atkCd:1.7,slam:true,
    sprite:window.GAME_ASSETS["asset-09"],spriteAnchor:0.52,spriteH:132},
  boss:{name:"Boss",hp:1050,dmg:30,speed:62,xp:320,r:42,color:"#c03a2a",dark:"#571a10",range:66,atkCd:1.5,slam:true,boss:true}
};
/* Each boss has its own realistic cut-out sprite, in BOSS_NAMES order. */
const BOSS_SPRITES=[
  {sprite:window.GAME_ASSETS["asset-10"],spriteAnchor:0.54,spriteH:196,glow:"#c03a2a"},   /* Brutus, the Warden */
  {sprite:window.GAME_ASSETS["asset-11"],spriteAnchor:0.50,spriteH:202,glow:"#2a9db8"},  /* Merveil, the Siren */
  {sprite:window.GAME_ASSETS["asset-12"],spriteAnchor:0.52,spriteH:208,glow:"#e8a93c"},     /* Vaal Oversoul */
  {sprite:window.GAME_ASSETS["asset-13"],spriteAnchor:0.58,spriteH:204,glow:"#ffd23c"},  /* Dominus, High Templar */
  {sprite:window.GAME_ASSETS["asset-14"],spriteAnchor:0.50,spriteH:200,glow:"#e83a4a"}, /* Malachai, the Nightmare */
  {sprite:window.GAME_ASSETS["asset-15"],spriteAnchor:0.50,spriteH:188,glow:"#ff7a2a"}    /* Kitava, the Insatiable */
];
/* Realistic monster/boss sprites, preloaded like the hero sprites;
   drawEnemy falls back to the painted figure until one arrives. */
const ENEMY_SPRITES={};
function preloadEnemySprite(key,src){
  const img=new Image();
  const entry={img,ready:false};
  img.onload=()=>{entry.ready=img.naturalWidth>0};
  img.onerror=()=>{entry.ready=false};
  img.src=src;
  ENEMY_SPRITES[key]=entry;
}
for(const key in ENEMY_TYPES)if(ENEMY_TYPES[key].sprite)preloadEnemySprite(key,ENEMY_TYPES[key].sprite);
BOSS_SPRITES.forEach((b,i)=>preloadEnemySprite("boss"+i,b.sprite));
function enemySpriteDef(e){
  if(e.type==="boss")return BOSS_SPRITES[e.bossIdx||0];
  return ENEMY_TYPES[e.type];
}
function enemySpriteEntry(e){
  return ENEMY_SPRITES[e.type==="boss"?"boss"+(e.bossIdx||0):e.type];
}
const RARE_MODS=[["of the Fleet","fast"],["the Armoured","armored"],["the Vampiric","vamp"],["the Savage","savage"],["the Frenzied","frenzy"]];

/* ============================== state ============================== */
const WORLD={w:2400,h:1750};
const canvas=$("game"),ctx=canvas.getContext("2d");
let view={w:0,h:0,dpr:1};
const G={
  started:false,running:false,paused:false,panelOpen:false,dead:false,helpOpen:false,
  zone:1,kills:0,lootFound:0,zonesCleared:0,time:0,shake:0,hitstop:0,
  enemies:[],projs:[],eprojs:[],particles:[],floaters:[],loot:[],obstacles:[],torches:[],
  telegraphs:[],rings:[],bolts:[],trails:[],traps:[],phantoms:[],
  portal:null,boss:null,floorCanvas:null,tint:"#3d4a33",
  announceTimer:0,objective:"",muted:false,selectedClass:"huntress",panelTab:"inv",
  gemUI:{gemUid:null,socket:null}
};
const P={
  cls:"huntress",x:WORLD.w/2,y:WORLD.h/2,vx:0,vy:0,r:18,facing:-Math.PI/2,walkPhase:0,moving:false,
  hp:100,mana:60,level:1,xp:0,xpNext:80,passivePoints:1,allocated:new Set(["root"]),
  equipment:{},inventory:[],gems:[],skillAssign:{},
  currency:{chaos:0,alchemy:0,transmute:0,regret:1,chromatic:0,jeweller:0,fusing:0},
  cds:{},flasks:{hp:{charges:3,max:3},mp:{charges:3,max:3}},
  hurtTimer:0,attackAnim:0,invuln:0,leap:null,moveTarget:null,pendingLoot:null,dashCd:0,regenBuff:0,
  shield:0,shieldCd:0,counterCd:0,phantomCd:0,trapTimer:0,trailTimer:0,
  deathSaveUsed:false,killSpeedTimer:0,orbitAngle:0
};
let D={}; /* derived stats */
const keys={};
const mouse={x:innerWidth/2,y:innerHeight/2,down:false,rdown:false,seen:false};
const joy={active:false,dx:0,dy:0};
let touchAttack=false;
const cam={x:0,y:0};

function xpForLevel(l){return Math.round(80*Math.pow(l,1.38))}

function recalc(keepRatio=true){
  const c=CLASSES[P.cls];
  const s={life:0,mana:0,damage:0,incDamage:0,armor:0,crit:0,critMult:0,speed:0,fireRes:0,coldRes:0,lightRes:0,regen:0,manaRegen:0,castSpeed:0};
  const add=st=>{for(const k in st)if(k in s)s[k]+=st[k]};
  Object.values(P.equipment).forEach(it=>{if(it)add(it.stats)});
  P.allocated.forEach(id=>add(PASSIVE_BY_ID[id].stats));
  const oldMaxHp=D.maxHp||1,oldMaxMana=D.maxMana||1;
  D={
    maxHp:Math.max(30,c.hp+(P.level-1)*13+s.life),
    maxMana:Math.max(20,c.mana+(P.level-1)*6+s.mana),
    baseDamage:c.dmg+(P.level-1)*1.6+s.damage,
    incDamage:s.incDamage,
    armor:c.armor+s.armor+(P.level-1)*3,
    critChance:clamp(c.crit+s.crit,0,80),
    critMult:150+s.critMult,
    speed:c.speed*(1+s.speed/100),
    fireRes:clamp(s.fireRes,0,75),coldRes:clamp(s.coldRes,0,75),lightRes:clamp(s.lightRes,0,75),
    regen:s.regen,manaRegen:4.5+s.manaRegen,
    castSpeed:s.castSpeed,raw:s
  };
  if(keepRatio&&G.started){P.hp*=D.maxHp/oldMaxHp;P.mana*=D.maxMana/oldMaxMana}
  P.hp=clamp(P.hp,0,D.maxHp);P.mana=clamp(P.mana,0,D.maxMana);
}
function lowLifeEnraged(){
  return hasEffect("deathSave")&&D.maxHp&&P.hp<D.maxHp*0.35;
}
function skillDamage(mult){
  return D.baseDamage*mult*(1+D.incDamage/100)*(lowLifeEnraged()?1.4:1);
}
function playerSpeed(){
  let sp=D.speed;
  if(lowLifeEnraged())sp*=1.22;
  if(P.killSpeedTimer>0)sp*=1.25;
  return sp;
}
function gainShield(amount){
  const cap=D.maxHp*0.6;
  const before=P.shield;
  P.shield=clamp(P.shield+amount,0,cap);
  if(P.shield>before+1)floater(P.x,P.y-140,"+"+fmt(P.shield-before)+" Shield","#bfe8ff",14);
}
function armorReduction(){return D.armor/(D.armor+90+18*G.zone)}

/* ============================== audio ============================== */
let audioCtx=null,masterGain=null,lastSound={};
function initAudio(){
  if(audioCtx)return;
  try{
    audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    masterGain=audioCtx.createGain();masterGain.gain.value=0.32;masterGain.connect(audioCtx.destination);
  }catch(e){audioCtx=null}
}
function tone(freq,dur,type,vol,slideTo){
  if(!audioCtx||G.muted)return;
  const t=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type=type||"sine";o.frequency.setValueAtTime(freq,t);
  if(slideTo)o.frequency.exponentialRampToValueAtTime(Math.max(20,slideTo),t+dur);
  g.gain.setValueAtTime(vol||0.2,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g);g.connect(masterGain);o.start(t);o.stop(t+dur+0.02);
}
function noiseBurst(dur,vol,freq){
  if(!audioCtx||G.muted)return;
  const t=audioCtx.currentTime,len=Math.max(1,audioCtx.sampleRate*dur|0);
  const buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
  const src=audioCtx.createBufferSource();src.buffer=buf;
  const f=audioCtx.createBiquadFilter();f.type="lowpass";f.frequency.value=freq||900;
  const g=audioCtx.createGain();g.gain.value=vol||0.25;
  src.connect(f);f.connect(g);g.connect(masterGain);src.start(t);
}
function sfx(name){
  if(!audioCtx||G.muted)return;
  const now=performance.now();
  if(lastSound[name]&&now-lastSound[name]<55)return;
  lastSound[name]=now;
  switch(name){
    case "bolt":tone(rand(680,820),0.12,"triangle",0.10,240);break;
    case "fire":noiseBurst(0.35,0.22,700);tone(160,0.3,"sawtooth",0.08,60);break;
    case "boom":noiseBurst(0.5,0.4,420);tone(90,0.45,"sine",0.32,38);break;
    case "frost":tone(1250,0.4,"sine",0.13,2400);noiseBurst(0.3,0.08,3800);break;
    case "zap":tone(rand(1500,2100),0.14,"square",0.06,300);noiseBurst(0.12,0.12,4200);break;
    case "hit":noiseBurst(0.09,0.16,1100);break;
    case "crit":tone(980,0.16,"triangle",0.16,1500);noiseBurst(0.12,0.18,2000);break;
    case "hurt":tone(180,0.2,"sawtooth",0.16,90);break;
    case "die":tone(rand(300,380),0.35,"triangle",0.1,60);noiseBurst(0.25,0.12,600);break;
    case "pickup":tone(880,0.12,"sine",0.14);setTimeout(()=>tone(1320,0.16,"sine",0.12),70);break;
    case "coin":tone(1560,0.1,"square",0.06);setTimeout(()=>tone(2090,0.18,"square",0.05),60);break;
    case "flask":tone(520,0.18,"sine",0.12,760);break;
    case "level":{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,0.4,"triangle",0.15),i*110))}break;
    case "portal":tone(220,1.1,"sine",0.14,880);tone(331,1.1,"sine",0.08,1320);break;
    case "leap":noiseBurst(0.28,0.14,900);break;
    case "slam":noiseBurst(0.4,0.36,380);tone(70,0.4,"sine",0.3,34);break;
    case "equip":tone(660,0.1,"triangle",0.12,990);break;
    case "deny":tone(160,0.16,"square",0.08,120);break;
  }
}

"use strict";
/* ============================== items ============================== */
let itemSeq=1;
function rollAffix(ilvl,used){
  const pool=AFFIXES.filter(a=>!used.has(a.stat));
  const a=pick(pool);used.add(a.stat);
  const scale=0.75+ilvl*0.16;
  const v=Math.max(1,Math.round(rand(a.min,a.max)*scale));
  return{stat:a.stat,value:v,line:a.label(v)};
}
function genItem(ilvl,rarityBoost,forceRarity,forceUniqueId){
  rarityBoost=rarityBoost||0;
  const roll=Math.random()*100-rarityBoost;
  let rarity=forceRarity||(roll<3?"unique":roll<20?"rare":roll<55?"magic":"normal");
  const udef=rarity==="unique"?(forceUniqueId?uniqueDef(forceUniqueId):pick(UNIQUES)):null;
  const slot=udef?udef.slot:pick(Object.keys(BASES));
  const base=pick(BASES[slot]);
  const stats={},lines=[];
  /* implicit from base (Tabula Rasa famously has none) */
  if(udef&&udef.id==="tabula"){/* no implicit, no armour */}
  else if(slot==="weapon"){stats.damage=base[1]+Math.round(ilvl*1.4);lines.push({t:"Damage: "+stats.damage+" (implicit)",implicit:true})}
  else if(base[1]>0){stats.armor=base[1]+Math.round(ilvl*2.2);lines.push({t:"Armour: "+stats.armor+" (implicit)",implicit:true})}
  else if(slot==="amulet"){const v=14+ilvl*3;stats.life=v;lines.push({t:"+"+v+" to maximum Life (implicit)",implicit:true})}
  else{const res=pick(["fireRes","coldRes","lightRes"]);const v=12+ilvl*2;stats[res]=v;
    lines.push({t:"+"+v+"% to "+res.replace("Res"," Resistance")+" (implicit)",implicit:true})}
  const nAffix=rarity==="normal"?0:rarity==="magic"?irand(1,2):rarity==="rare"?irand(3,4):3;
  const used=new Set(Object.keys(stats));
  for(let i=0;i<nAffix;i++){
    const af=rollAffix(ilvl,used);
    stats[af.stat]=(stats[af.stat]||0)+af.value;
    lines.push({t:af.line});
  }
  let name,flavour="",effect=null,effectText="";
  if(rarity==="normal")name=base[0];
  else if(rarity==="magic")name=pick(MAGIC_PREFIX)+" "+base[0]+" "+pick(MAGIC_SUFFIX);
  else if(rarity==="rare")name=pick(RARE_A)+pick(RARE_B)+" "+base[0];
  else{
    name=udef.name;flavour=udef.flavour;effect=udef.effect;effectText=udef.effectText;
    for(const k in udef.stats){
      stats[k]=(stats[k]||0)+udef.stats[k];
      lines.push({t:statLine(k,udef.stats[k])});
    }
  }
  let sock=rollSockets(slot,rarity,ilvl);
  if(udef&&udef.id==="tabula"){
    sock={sockets:Array.from({length:6},()=>({color:"white",gem:null})),
      links:[true,true,true,true,true]};
  }
  return{id:itemSeq++,slot,base:base[0],name,rarity,ilvl,stats,lines,flavour,
    effect,effectText,uniqueId:udef?udef.id:null,
    sockets:sock.sockets,links:sock.links};
}
function statLine(stat,v){
  return{
    life:"+"+v+" to maximum Life",mana:"+"+v+" to maximum Mana",
    damage:"Adds "+v+" Damage",incDamage:v+"% increased Damage",
    armor:"+"+v+" to Armour",crit:"+"+v+"% Critical Strike Chance",
    critMult:"+"+v+"% Critical Strike Multiplier",
    speed:v+"% increased Movement Speed",
    fireRes:"+"+v+"% to Fire Resistance",coldRes:"+"+v+"% to Cold Resistance",
    lightRes:"+"+v+"% to Lightning Resistance",
    regen:"Regenerate "+v+" Life per second",manaRegen:"Regenerate "+v+" Mana per second",
    castSpeed:v+"% increased Cast Speed"
  }[stat]||("+"+v+" "+stat);
}
function starterItem(slot){
  const it=genItem(1,-1000); /* force normal */
  it.slot=slot;const base=BASES[slot][2]||BASES[slot][0];
  it.base=base[0];it.name=base[0];it.rarity="normal";it.flavour="";
  it.stats={};it.lines=[];
  if(slot==="weapon"){it.stats.damage=base[1];it.lines.push({t:"Damage: "+base[1]+" (implicit)",implicit:true})}
  else{it.stats.armor=base[1];it.lines.push({t:"Armour: "+base[1]+" (implicit)",implicit:true})}
  /* starter gear always has a linked 4-socket so gems work from minute one */
  if(slot==="weapon"){
    it.sockets=[{color:"blue",gem:null},{color:"blue",gem:null},{color:"green",gem:null},{color:"red",gem:null}];
    it.links=[true,true,true];
  }else if(slot==="body"){
    it.sockets=[{color:"green",gem:null},{color:"blue",gem:null},{color:"red",gem:null},{color:"white",gem:null}];
    it.links=[true,true,false];
  }else{
    const sock=rollSockets(slot,"normal",1);
    it.sockets=sock.sockets;it.links=sock.links;
  }
  return it;
}
const CURRENCIES={
  chaos:{name:"Chaos Orb",color:"radial-gradient(circle at 35% 30%,#ffe9b0,#c8862a 55%,#6e4410)"},
  alchemy:{name:"Orb of Alchemy",color:"radial-gradient(circle at 35% 30%,#fff3d0,#e8b93c 55%,#8a6410)"},
  transmute:{name:"Orb of Transmutation",color:"radial-gradient(circle at 35% 30%,#bfe0ff,#3a7ad4 55%,#173a6e)"},
  regret:{name:"Orb of Regret",color:"radial-gradient(circle at 35% 30%,#e8d8ff,#8a5ad4 55%,#3c2566)"},
  chromatic:{name:"Chromatic Orb",color:"conic-gradient(from 20deg,#e8382a,#3fcf5a,#3a8fe8,#e8382a)"},
  jeweller:{name:"Jeweller's Orb",color:"radial-gradient(circle at 35% 30%,#d8f4ff,#5aa8c8 55%,#1e4a66)"},
  fusing:{name:"Orb of Fusing",color:"radial-gradient(circle at 35% 30%,#ffe9b0,#c8a24a 55%,#6e5210)"}
};
function dropLoot(x,y,source){
  const ilvl=Math.max(1,G.zone+Math.floor(P.level/3));
  const boost=source==="boss"?26:source==="rare"?16:source==="magic"?8:0;
  const drops=[];
  if(source==="boss"){
    /* bosses are the legendary hunters' prey: often a named unique */
    if(Math.random()<0.55)drops.push(genItem(ilvl,boost,"unique"));
    drops.push(genItem(ilvl,boost),genItem(ilvl,10));
  }
  else if(source==="rare"){
    if(Math.random()<0.14)drops.push(genItem(ilvl,boost,"unique"));
    else drops.push(genItem(ilvl,boost));
    if(Math.random()<0.5)drops.push(genItem(ilvl,4));
  }
  else if(source==="magic"){if(Math.random()<0.75)drops.push(genItem(ilvl,boost))}
  else if(Math.random()<0.16)drops.push(genItem(ilvl,0));
  drops.forEach((item,i)=>{
    const a=rand(0,Math.PI*2),d=rand(6,54);
    G.loot.push({kind:"item",item,x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,phase:rand(0,6.28),born:G.time});
    if(item.rarity==="rare"||item.rarity==="unique")toast(item.name,item.rarity);
  });
  const curChance=source==="boss"?1:source==="rare"?0.55:source==="magic"?0.28:0.07;
  if(Math.random()<curChance){
    const roll=Math.random();
    const kind=source==="boss"&&roll<0.4?"chaos"
      :roll<0.18?"chaos":roll<0.36?"alchemy":roll<0.52?"transmute"
      :roll<0.70?"chromatic":roll<0.86?"jeweller":"fusing";
    const a=rand(0,Math.PI*2);
    G.loot.push({kind:"currency",currency:kind,x:x+Math.cos(a)*30,y:y+Math.sin(a)*30,phase:rand(0,6.28),born:G.time});
  }
  /* gems: bosses always drop a skill + a support, elites often, normals rarely */
  const gemDrops=source==="boss"?2:source==="rare"?(Math.random()<0.45?1:0)
    :source==="magic"?(Math.random()<0.16?1:0):(Math.random()<0.035?1:0);
  for(let i=0;i<gemDrops;i++){
    let gem=rollGem(source);
    if(source==="boss")gem=makeGem(i===0?"skill":"support",
      pick(Object.keys(i===0?SKILL_GEMS:SUPPORT_GEMS)),gem.level);
    const a=rand(0,Math.PI*2),d=rand(14,58);
    G.loot.push({kind:"gem",gem,x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,phase:rand(0,6.28),born:G.time});
    toast(gemDef(gem).name+" gem dropped","magic");
  }
  if(Math.random()<0.05)
    G.loot.push({kind:"flaskCharge",x:x+rand(-30,30),y:y+rand(-30,30),phase:rand(0,6.28),born:G.time});
}

/* ============================== zone generation ============================== */
function shade(hex,amt){
  const n=parseInt(hex.slice(1),16);
  let r=(n>>16)+amt,g=((n>>8)&255)+amt,b=(n&255)+amt;
  r=clamp(r,0,255);g=clamp(g,0,255);b=clamp(b,0,255);
  return "rgb("+r+","+g+","+b+")";
}
function buildFloor(tint){
  const fc=document.createElement("canvas");fc.width=WORLD.w;fc.height=WORLD.h;
  const f=fc.getContext("2d");
  f.fillStyle=shade(tint,-52);f.fillRect(0,0,WORLD.w,WORLD.h);
  const tile=86;
  for(let ty=0;ty<WORLD.h/tile;ty++)for(let tx=0;tx<WORLD.w/tile;tx++){
    const v=irand(-16,16);
    f.fillStyle=shade(tint,v-31);
    f.fillRect(tx*tile+2,ty*tile+2,tile-4,tile-4);
    f.fillStyle="rgba(255,255,255,0.045)";
    f.fillRect(tx*tile+2,ty*tile+2,tile-4,3);
    f.fillStyle="rgba(0,0,0,0.16)";
    f.fillRect(tx*tile+2,ty*tile+tile-6,tile-4,4);
    for(let i=0;i<7;i++){
      f.fillStyle=Math.random()<0.5?"rgba(0,0,0,0.13)":"rgba(255,255,255,0.05)";
      f.fillRect(tx*tile+rand(4,tile-8),ty*tile+rand(4,tile-8),rand(2,6),rand(2,4));
    }
    if(Math.random()<0.10){ /* crack */
      f.strokeStyle="rgba(0,0,0,0.4)";f.lineWidth=1.6;f.beginPath();
      let cx=tx*tile+rand(8,tile-8),cy=ty*tile+rand(8,tile-8);f.moveTo(cx,cy);
      for(let s=0;s<4;s++){cx+=rand(-24,24);cy+=rand(-24,24);f.lineTo(cx,cy)}
      f.stroke();
    }
    if(Math.random()<0.07){ /* moss / stain */
      const gx=tx*tile+rand(14,tile-14),gy=ty*tile+rand(14,tile-14);
      const gr=f.createRadialGradient(gx,gy,2,gx,gy,rand(20,44));
      gr.addColorStop(0,Math.random()<0.5?"rgba(30,52,26,0.5)":"rgba(12,10,8,0.55)");
      gr.addColorStop(1,"rgba(0,0,0,0)");
      f.fillStyle=gr;f.beginPath();f.arc(gx,gy,46,0,6.29);f.fill();
    }
  }
  /* puddles */
  for(let i=0;i<12;i++){
    const px=rand(90,WORLD.w-90),py=rand(90,WORLD.h-90),pr=rand(26,68);
    const gr=f.createRadialGradient(px-pr*0.3,py-pr*0.25,4,px,py,pr);
    gr.addColorStop(0,"rgba(140,170,200,0.11)");gr.addColorStop(0.75,"rgba(24,36,48,0.34)");gr.addColorStop(1,"rgba(0,0,0,0)");
    f.fillStyle=gr;f.beginPath();f.ellipse(px,py,pr,pr*0.55,rand(0,3),0,6.29);f.fill();
  }
  /* scattered bones & rubble */
  for(let i=0;i<130;i++){
    const bx=rand(50,WORLD.w-50),by=rand(50,WORLD.h-50);
    if(Math.random()<0.45){
      f.strokeStyle="rgba(216,210,192,0.5)";f.lineWidth=2.4;f.lineCap="round";
      const a=rand(0,6.28),l=rand(9,20);
      f.beginPath();f.moveTo(bx,by);f.lineTo(bx+Math.cos(a)*l,by+Math.sin(a)*l);f.stroke();
    }else{
      f.fillStyle="rgba(0,0,0,0.28)";
      f.beginPath();f.ellipse(bx,by,rand(4,11),rand(3,6),rand(0,3),0,6.29);f.fill();
    }
  }
  /* border wall */
  f.fillStyle="#171208";
  f.fillRect(0,0,WORLD.w,44);f.fillRect(0,WORLD.h-44,WORLD.w,44);
  f.fillRect(0,0,44,WORLD.h);f.fillRect(WORLD.w-44,0,44,WORLD.h);
  f.fillStyle="#2c2113";
  for(let x=0;x<WORLD.w;x+=64){
    f.fillRect(x+2,4,60,36);f.fillRect(x+2,WORLD.h-40,60,36);
    f.fillStyle="rgba(255,240,200,0.08)";f.fillRect(x+2,4,60,4);f.fillRect(x+2,WORLD.h-40,60,4);
    f.fillStyle="#2c2113";
  }
  for(let y=0;y<WORLD.h;y+=64){f.fillRect(4,y+2,36,60);f.fillRect(WORLD.w-40,y+2,36,60)}
  f.strokeStyle="#8a6d2f";f.lineWidth=2;f.strokeRect(44,44,WORLD.w-88,WORLD.h-88);
  return fc;
}
function genZone(n){
  G.zone=n;
  G.tint=ZONE_TINTS[(n-1)%ZONE_TINTS.length];
  G.floorCanvas=buildFloor(G.tint);
  G.enemies=[];G.projs=[];G.eprojs=[];G.loot=[];G.telegraphs=[];G.portal=null;G.boss=null;
  G.trails=[];G.traps=[];G.phantoms=[];P.deathSaveUsed=false;
  G.obstacles=[];G.torches=[];
  P.x=WORLD.w/2;P.y=WORLD.h-260;P.vx=0;P.vy=0;P.moveTarget=null;P.pendingLoot=null;P.leap=null;
  /* obstacles */
  const kinds=["pillar","rock","tree","statue","pillar","rock"];
  for(let i=0;i<17;i++){
    let x,y,tries=0;
    do{x=rand(150,WORLD.w-150);y=rand(150,WORLD.h-150);tries++}
    while(tries<24&&(dist2(x,y,P.x,P.y)<260*260||G.obstacles.some(o=>dist2(x,y,o.x,o.y)<190*190)));
    const kind=pick(kinds);
    G.obstacles.push({x,y,kind,r:kind==="pillar"||kind==="statue"?30:kind==="tree"?16:38,seed:rand(0,100)});
    if(kind==="pillar"&&Math.random()<0.75)G.torches.push({x:x+34,y:y-52,phase:rand(0,6.28)});
  }
  for(let i=0;i<8;i++){
    const side=i%4;
    G.torches.push({
      x:side===0?rand(200,WORLD.w-200):side===1?rand(200,WORLD.w-200):side===2?66:WORLD.w-66,
      y:side===0?66:side===1?WORLD.h-66:rand(200,WORLD.h-200),
      phase:rand(0,6.28)});
  }
  const isBoss=n%3===0;
  if(!isBoss)$("bossBar").classList.add("hidden");
  if(isBoss){
    spawnEnemy("boss",WORLD.w/2,330,"boss");
    for(let i=0;i<4+n;i++)spawnPack(pick(["zombie","skeleton","cultist"]));
  }else{
    const packs=4+Math.min(5,Math.floor(n*0.8));
    for(let i=0;i<packs;i++){
      const type=pick(zonePool(n));
      spawnPack(type);
    }
  }
  updateZoneUI();
  const name=ZONE_NAMES[(n-1)%ZONE_NAMES.length]+(n>ZONE_NAMES.length?" (Depth "+n+")":"");
  if(G.started)announce(name,isBoss?"Something ancient stirs ahead…":"Monster level "+(n+2)+" — clear the zone to open a portal");
}
function zonePool(n){
  const pool=["zombie","zombie","skeleton","wraith"];
  if(n>=2)pool.push("cultist","wraith");
  if(n>=3)pool.push("brute");
  if(n>=5)pool.push("brute","cultist");
  return pool;
}
function spawnPack(type){
  let cx,cy,tries=0;
  do{cx=rand(220,WORLD.w-220);cy=rand(200,WORLD.h-420);tries++}
  while(tries<20&&dist2(cx,cy,P.x,P.y)<430*430);
  const count=type==="brute"?irand(1,2):irand(3,6);
  for(let i=0;i<count;i++)
    spawnEnemy(type,cx+rand(-95,95),cy+rand(-80,80));
}
function spawnEnemy(type,x,y,forceElite){
  const base=ENEMY_TYPES[type];
  const scale=1+(G.zone-1)*0.42;
  let elite=forceElite||null;
  if(!elite&&type!=="boss"){
    const r=Math.random();
    if(r<0.045)elite="rare";else if(r<0.17)elite="magic";
  }
  const e={
    type,x:clamp(x,80,WORLD.w-80),y:clamp(y,80,WORLD.h-80),vx:0,vy:0,
    r:base.r,hp:base.hp*scale,maxHp:base.hp*scale,
    dmg:base.dmg*(1+(G.zone-1)*0.3),speed:base.speed*rand(0.88,1.12),
    xp:Math.round(base.xp*(1+(G.zone-1)*0.35)),elite,mod:null,
    atkTimer:rand(0.3,1.2),castTimer:rand(2.5,4.5),flash:0,walkPhase:rand(0,6.28),
    burn:0,burnDps:0,chill:0,shock:0,wither:0,facing:Math.PI/2,aggro:false,dead:false,
    summonTimer:6,novaTimer:4.5,enraged:false,seed:rand(0,100)
  };
  if(elite==="magic"){e.hp*=2.1;e.maxHp*=2.1;e.dmg*=1.35;e.xp*=2.2;e.r*=1.14}
  if(elite==="rare"){
    e.hp*=4.2;e.maxHp*=4.2;e.dmg*=1.7;e.xp*=4.5;e.r*=1.3;
    const m=pick(RARE_MODS);e.mod=m[1];e.modName=m[0];
    if(e.mod==="fast")e.speed*=1.55;
    if(e.mod==="savage")e.dmg*=1.45;
    if(e.mod==="frenzy")e.atkCdScale=0.55;
    e.name=pick(RARE_A)+pick(RARE_B)+" "+m[0];
  }
  if(type==="boss"){
    e.bossIdx=Math.floor(G.zone/3-1)%BOSS_NAMES.length;
    e.name=BOSS_NAMES[e.bossIdx];
    e.hp*=1+(G.zone/3-1)*0.9;e.maxHp=e.hp;e.xp*=1+G.zone*0.2;
    G.boss=e;
    $("bossName").textContent=e.name;
    $("bossBar").classList.remove("hidden");
  }
  G.enemies.push(e);
  return e;
}

/* ============================== combat ============================== */
function aimPoint(){
  if(mouse.seen&&!document.body.classList.contains("touch"))
    return{x:mouse.x+cam.x,y:mouse.y+cam.y};
  let best=null,bd=620*620;
  for(const e of G.enemies){if(e.dead)continue;const d=dist2(P.x,P.y,e.x,e.y);if(d<bd){bd=d;best=e}}
  if(best)return{x:best.x,y:best.y,enemy:best};
  return{x:P.x+Math.cos(P.facing)*220,y:P.y+Math.sin(P.facing)*220};
}
function burst(x,y,n,color,speed,life,size,grav){
  for(let i=0;i<n;i++){
    const a=rand(0,6.28),s=rand(speed*0.25,speed);
    G.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-rand(0,40),life:rand(life*0.5,life),maxLife:life,
      color,size:rand(size*0.5,size*1.3),grav:grav||0});
  }
  if(G.particles.length>900)G.particles.splice(0,G.particles.length-900);
}
function floater(x,y,text,color,size){
  G.floaters.push({x:x+rand(-8,8),y:y-24,vy:-56,life:0.95,text:String(text),color,size:size||15});
  if(G.floaters.length>70)G.floaters.shift();
}
function damageEnemy(e,raw,type,opts){
  if(e.dead)return;
  opts=opts||{};
  let amt=raw*rand(0.88,1.12);
  const critChance=(D.critChance+(opts.critBonus||0))*(opts.critScale!=null?opts.critScale:1);
  const isCrit=!opts.noCrit&&Math.random()*100<critChance;
  if(isCrit)amt*=D.critMult/100;
  if(e.shock>0)amt*=1.28;
  if(e.wither>0)amt*=1.25;
  if(e.mod==="armored")amt*=0.55;
  amt=Math.max(1,amt);
  e.hp-=amt;e.flash=0.12;e.aggro=true;
  if(opts.knock){const a=angTo(P.x,P.y,e.x,e.y);e.vx+=Math.cos(a)*opts.knock;e.vy+=Math.sin(a)*opts.knock}
  const hadAilment={burn:e.burn>0,chill:e.chill>0,shock:e.shock>0,wither:e.wither>0};
  if(type==="fire"||opts.ailment==="fire"){e.burn=2.6;e.burnDps=Math.max(e.burnDps,amt*0.22)}
  if(type==="cold")e.chill=2.2;
  if(type==="lightning")e.shock=2.6;
  if(type==="chaos"||opts.ailment==="chaos")e.wither=2.8;
  /* Emberwake: fresh ailments spread to nearby enemies */
  if(hasEffect("ailmentSpread")&&!opts.noSpread){
    const fresh=[];
    if(e.burn>0&&!hadAilment.burn)fresh.push("burn");
    if(e.chill>0&&!hadAilment.chill)fresh.push("chill");
    if(e.shock>0&&!hadAilment.shock)fresh.push("shock");
    if(e.wither>0&&!hadAilment.wither)fresh.push("wither");
    if(fresh.length){
      for(const o of G.enemies){
        if(o===e||o.dead||dist2(e.x,e.y,o.x,o.y)>165*165)continue;
        fresh.forEach(k=>{
          if(k==="burn"){o.burn=Math.max(o.burn,1.6);o.burnDps=Math.max(o.burnDps,e.burnDps*0.7)}
          if(k==="chill")o.chill=Math.max(o.chill,1.4);
          if(k==="shock")o.shock=Math.max(o.shock,1.6);
          if(k==="wither")o.wither=Math.max(o.wither,1.8);
        });
        o.aggro=true;
        burst(o.x,o.y-14,6,"#ff9a3c",110,0.4,3,-40);
      }
    }
  }
  /* Headhunter: critical strikes summon a fighting phantom */
  if(isCrit&&hasEffect("phantom")&&P.phantomCd<=0&&!opts.noPhantom){
    P.phantomCd=2.5;
    G.phantoms.push({x:P.x+rand(-46,46),y:P.y+rand(-20,30),life:4,atkTimer:0.25,phase:rand(0,6.28)});
    burst(P.x,P.y-30,18,"#b48cff",170,0.6,3.6,-60);
    floater(P.x,P.y-150,"Phantom!","#b48cff",15);
  }
  const colors={fire:"#ff9a3c",cold:"#9fd8ff",lightning:"#ffe14d",chaos:"#b48cff",physical:"#f0e6d0"};
  floater(e.x,e.y-e.r,fmt(amt),isCrit?"#ffd23c":(colors[type]||"#fff"),isCrit?23:15);
  burst(e.x,e.y-e.r*0.4,isCrit?13:6,type==="fire"?"#ff7a2a":type==="cold"?"#bfe8ff":type==="lightning"?"#ffe14d":type==="chaos"?"#6f5ae8":"#a31621",170,0.45,3.4,320);
  sfx(isCrit?"crit":"hit");
  if(e.hp<=0)killEnemy(e);
}
function killEnemy(e){
  if(e.dead)return;
  e.dead=true;G.kills++;
  burst(e.x,e.y,26,e.type==="wraith"?"#bfe8ff":"#7d130d",230,0.7,4,300);
  burst(e.x,e.y-14,10,"#d8f4ff",60,1.15,3.2,-70); /* soul wisps */
  sfx("die");
  gainXP(Math.round(e.xp));
  dropLoot(e.x,e.y,e.type==="boss"?"boss":e.elite||"normal");
  /* legendary on-kill effects */
  if(hasEffect("explode")&&e.type!=="boss"&&!e.exploded){
    e.exploded=true;
    const R=118;
    G.rings.push({x:e.x,y:e.y,r:10,maxR:R,life:0.34,maxLife:0.34,color:"#b48cff",width:11});
    burst(e.x,e.y,36,"#8a4fd0",320,0.6,4.4,220);
    sfx("boom");
    G.enemies.slice().forEach(o=>{
      if(!o.dead&&o!==e&&dist2(e.x,e.y,o.x,o.y)<(R+o.r)*(R+o.r))
        damageEnemy(o,skillDamage(1.25),"chaos",{knock:160,noPhantom:true});
    });
  }
  if(hasEffect("shockExplode")&&e.shock>0&&e.type!=="boss"&&!e.exploded){
    e.exploded=true;
    const R=132;
    G.rings.push({x:e.x,y:e.y,r:10,maxR:R,life:0.34,maxLife:0.34,color:"#ffe14d",width:11});
    burst(e.x,e.y,40,"#ffe14d",340,0.6,4.4,160);
    sfx("zap");
    G.enemies.slice().forEach(o=>{
      if(!o.dead&&o!==e&&dist2(e.x,e.y,o.x,o.y)<(R+o.r)*(R+o.r))
        damageEnemy(o,skillDamage(1.45),"lightning",{knock:140,noPhantom:true});
    });
  }
  if(hasEffect("killShield")||hasEffect("gemLevel")){
    const heal=D.maxHp*0.04;
    const before=P.hp;
    P.hp=clamp(P.hp+heal,0,D.maxHp);
    const overflow=heal-(P.hp-before);
    if(overflow>0&&hasEffect("killShield"))gainShield(overflow*1.6);
  }
  if(hasEffect("bloodMagic"))gainShield(6+P.level);
  if(hasEffect("phantom"))P.killSpeedTimer=3;
  /* flask refill on kill */
  if(Math.random()<0.30&&P.flasks.hp.charges<P.flasks.hp.max)P.flasks.hp.charges++;
  if(Math.random()<0.24&&P.flasks.mp.charges<P.flasks.mp.max)P.flasks.mp.charges++;
  if(e.type==="boss"){
    G.boss=null;$("bossBar").classList.add("hidden");
    G.shake=reducedMotion?0:16;sfx("boom");
    announce("BOSS SLAIN",e.name+" has fallen");
    burst(e.x,e.y,90,"#ffd873",380,1.2,4.6,200);
  }
  checkZoneClear();
}
function damagePlayer(raw,type){
  if(G.dead||P.invuln>0||P.leap)return;
  let amt=raw;
  if(type==="fire")amt*=1-D.fireRes/100;
  else if(type==="cold")amt*=1-D.coldRes/100;
  else if(type==="lightning")amt*=1-D.lightRes/100;
  else amt*=1-armorReduction();
  amt=Math.max(1,amt*rand(0.9,1.1));
  /* energy shield absorbs first */
  if(P.shield>0){
    const absorbed=Math.min(P.shield,amt);
    P.shield-=absorbed;amt-=absorbed;
    floater(P.x,P.y-146,"Shield -"+fmt(absorbed),"#bfe8ff",13);
    burst(P.x,P.y-40,10,"#bfe8ff",150,0.4,3,-40);
    if(amt<=0){P.hurtTimer=0.2;sfx("hit");updateHUD();return}
  }
  P.hp-=amt;P.hurtTimer=0.35;
  floater(P.x,P.y-30,"-"+fmt(amt),"#ff5a4a",17);
  burst(P.x,P.y-16,8,"#c81e12",170,0.45,3.4,320);
  G.shake=Math.max(G.shake,reducedMotion?0:5);
  sfx("hurt");
  /* Goldrim: shield on hit */
  if(hasEffect("hitShield")&&P.shieldCd<=0){
    P.shieldCd=4;
    gainShield(46+P.level*5);
  }
  /* Bramblejack: thorn counterattack */
  if(hasEffect("counter")&&P.counterCd<=0){
    P.counterCd=2;
    const R=150;
    G.rings.push({x:P.x,y:P.y,r:12,maxR:R,life:0.36,maxLife:0.36,color:"#7de87d",width:12});
    burst(P.x,P.y,36,"#3f9e4d",320,0.55,4,300);
    sfx("slam");
    G.enemies.slice().forEach(e=>{
      if(!e.dead&&dist2(P.x,P.y,e.x,e.y)<(R+e.r)*(R+e.r))
        damageEnemy(e,skillDamage(1.5),"physical",{knock:330,noPhantom:true});
    });
  }
  if(P.hp<=0){
    /* Death's Door: once per zone, refuse to die */
    if(hasEffect("deathSave")&&!P.deathSaveUsed){
      P.deathSaveUsed=true;
      P.hp=1;P.invuln=1.6;
      announce("DEATH REFUSED","Death's Door holds — for now");
      const R=190;
      G.rings.push({x:P.x,y:P.y,r:14,maxR:R,life:0.5,maxLife:0.5,color:"#ff9a3c",width:16});
      burst(P.x,P.y,70,"#ff9a3c",380,0.9,4.6,180);
      sfx("boom");
      G.enemies.slice().forEach(e=>{
        if(!e.dead&&dist2(P.x,P.y,e.x,e.y)<(R+e.r)*(R+e.r))
          damageEnemy(e,skillDamage(2.2),"fire",{knock:420,noPhantom:true});
      });
    }else{P.hp=0;die()}
  }
  updateHUD();
}
function die(){
  G.dead=true;G.running=false;
  burst(P.x,P.y,70,"#e8dcc3",300,1.3,4,140);
  sfx("boom");
  $("deathQuote").textContent=pick([
    "The coast claims another exile.","Wraeclast does not forgive. It barely notices.",
    "Still sane, exile?","Death is merely a change of address."]);
  $("deathStats").innerHTML=
    statBox(P.level,"LEVEL")+statBox(G.zone,"ZONE REACHED")+statBox(G.kills,"MONSTERS SLAIN")+
    statBox(G.lootFound,"ITEMS LOOTED")+statBox(Math.floor(G.time/60)+":"+String(Math.floor(G.time%60)).padStart(2,"0"),"TIME SURVIVED");
  setTimeout(()=>$("deathScreen").classList.remove("hidden"),650);
}
function statBox(n,l){return '<div><div class="n">'+n+'</div><div class="l">'+l+"</div></div>"}
function gainXP(n){
  P.xp+=n;
  while(P.xp>=P.xpNext){
    P.xp-=P.xpNext;P.level++;P.passivePoints++;
    P.xpNext=xpForLevel(P.level);
    recalc(false);P.hp=clamp(P.hp+D.maxHp*0.3,0,D.maxHp);P.mana=D.maxMana;
    announce("LEVEL "+P.level,"Passive skill point gained — press P");
    burst(P.x,P.y,60,"#ffd873",260,1.2,4,-60);
    G.rings.push({x:P.x,y:P.y,r:10,maxR:150,life:0.7,maxLife:0.7,color:"#ffd873",width:5});
    sfx("level");updatePassiveBadge();
  }
  updateHUD();
}
function checkZoneClear(){
  if(G.portal||G.enemies.some(e=>!e.dead))return;
  G.portal={x:WORLD.w/2,y:WORLD.h/2-120,phase:0};
  announce("ZONE CLEARED","A portal tears open at the heart of the zone");
  sfx("portal");
  updateZoneUI();
}
function enterPortal(){
  G.zonesCleared++;
  P.hp=clamp(P.hp+D.maxHp*0.35,0,D.maxHp);
  P.mana=D.maxMana;
  P.flasks.hp.charges=P.flasks.hp.max;P.flasks.mp.charges=P.flasks.mp.max;
  genZone(G.zone+1);
  updateHUD();
}

/* ============================== skills ============================== */
function castSkill(id){
  if(!G.running||G.dead||G.paused||G.panelOpen)return false;
  const sk=effectiveSkill(id);
  if((P.cds[id]||0)>0)return false;
  const bloodMagic=!!hasEffect("bloodMagic");
  if(bloodMagic){
    if(P.hp<=sk.mana+1){sfx("deny");floater(P.x,P.y-128,"Not enough life","#ff8a7a",14);return false}
  }else if(P.mana<sk.mana){sfx("deny");floater(P.x,P.y-128,"Not enough mana","#8fc3ff",14);return false}
  const aim=aimPoint();
  const a=angTo(P.x,P.y,aim.x,aim.y);
  const hitOpts={critBonus:sk.critBonus||0,critScale:sk.critScale!=null?sk.critScale:1,ailment:sk.ailment};
  if(sk.behavior==="chain"&&!(aim.enemy||nearestEnemy(P.x,P.y,560))){
    floater(P.x,P.y-44,"No target in range","#ffe14d",14);return false;
  }
  P.facing=a;P.attackAnim=0.28;
  P.cds[id]=effectiveCd(sk);
  if(bloodMagic)P.hp=Math.max(1,P.hp-sk.mana);else P.mana-=sk.mana;
  if(sk.behavior==="projectile"){
    const count=sk.projCount||1,spd=sk.projSpeed||640;
    for(let i=0;i<count;i++){
      const sa=a+(count>1?(i-(count-1)/2)*0.11:0);
      G.projs.push({x:P.x+Math.cos(sa)*24,y:P.y-34+Math.sin(sa)*24,vx:Math.cos(sa)*spd,vy:Math.sin(sa)*spd,
        r:9,dmg:skillDamage(sk.mult),type:sk.projType||(CLASSES[P.cls].color==="#b03a2a"?"physical":"lightning"),
        color:sk.projColor||CLASSES[P.cls].color,life:0.95,kind:"bolt",pierce:sk.pierce||0,
        fork:sk.fork||0,bounce:sk.bounce||0,homing:sk.homing||0,hitOpts});
    }
    sfx("bolt");
  }else if(sk.behavior==="aoeProj"){
    const count=sk.projCount||1,spd=sk.projSpeed||520;
    for(let i=0;i<count;i++){
      const sa=a+(count>1?(i-(count-1)/2)*0.13:0);
      G.projs.push({x:P.x+Math.cos(sa)*26,y:P.y-34+Math.sin(sa)*26,vx:Math.cos(sa)*spd,vy:Math.sin(sa)*spd,
        r:15,dmg:skillDamage(sk.mult),type:sk.aoeType||"fire",color:sk.projColor||"#ff7a2a",life:1.5,kind:"fireball",
        aoe:sk.aoe||118,aoeType:sk.aoeType||"fire",ringColor:sk.ringColor,
        pierce:0,fork:sk.fork||0,bounce:sk.bounce||0,hitOpts});
    }
    sfx("fire");
  }else if(sk.behavior==="aoeAim"){
    const R=sk.aoe||132;
    const tx=clamp(aim.x,60,WORLD.w-60),ty=clamp(aim.y,60,WORLD.h-60);
    G.rings.push({x:tx,y:ty,r:12,maxR:R,life:0.36,maxLife:0.36,color:sk.ringColor||"#ffe14d",width:13});
    burst(tx,ty,46,sk.ringColor||"#ffe14d",340,0.55,4,140);
    G.bolts.push({x1:tx+rand(-30,30),y1:ty-260,x2:tx,y2:ty,life:0.22,color:sk.ringColor});
    G.enemies.slice().forEach(e=>{
      if(!e.dead&&dist2(tx,ty,e.x,e.y)<(R+e.r)*(R+e.r))
        damageEnemy(e,skillDamage(sk.mult),sk.aoeType||"lightning",
          Object.assign({knock:120},hitOpts));
    });
    sfx("zap");G.shake=Math.max(G.shake,reducedMotion?0:4);
  }else if(sk.behavior==="nova"){
    const R=sk.radius||215;
    G.rings.push({x:P.x,y:P.y,r:16,maxR:R,life:0.42,maxLife:0.42,color:sk.ringColor||"#9fd8ff",width:16});
    burst(P.x,P.y,44,sk.ringColor||"#bfe8ff",330,0.55,3.6,60);
    G.enemies.slice().forEach(e=>{
      if(!e.dead&&dist2(P.x,P.y,e.x,e.y)<(R+e.r)*(R+e.r))
        damageEnemy(e,skillDamage(sk.mult),sk.dmgType||"cold",
          Object.assign({knock:210},hitOpts));
    });
    sfx(sk.dmgType==="physical"?"slam":"frost");G.shake=Math.max(G.shake,reducedMotion?0:3);
  }else if(sk.behavior==="chain"){
    let from={x:P.x,y:P.y-20},hit=new Set(),cur=aim.enemy||nearestEnemy(P.x,P.y,560);
    for(let i=0;i<(sk.chains||5)&&cur;i++){
      G.bolts.push({x1:from.x,y1:from.y,x2:cur.x,y2:cur.y-cur.r*0.5,life:0.2,color:sk.boltColor});
      burst(cur.x,cur.y-14,12,sk.boltColor||"#ffe14d",220,0.35,3,120);
      const target=cur;hit.add(target);
      damageEnemy(target,skillDamage(sk.mult)*(1-i*(sk.falloff!=null?sk.falloff:0.13)),
        sk.dmgType||"lightning",hitOpts);
      from={x:target.x,y:target.y-16};
      cur=null;let bd=265*265;
      for(const e of G.enemies){
        if(e.dead||hit.has(e))continue;
        const d=dist2(from.x,from.y,e.x,e.y);
        if(d<bd){bd=d;cur=e}
      }
    }
    sfx("zap");
  }else if(sk.behavior==="leap"){
    const d=Math.min(sk.leapDist||330,Math.hypot(aim.x-P.x,aim.y-P.y));
    const tx=clamp(P.x+Math.cos(a)*d,70,WORLD.w-70),ty=clamp(P.y+Math.sin(a)*d,70,WORLD.h-70);
    P.leap={sx:P.x,sy:P.y,tx,ty,t:0,dur:0.34,skill:sk};
    sfx("leap");
  }
  updateHUD();
  return true;
}
function nearestEnemy(x,y,maxD){
  let best=null,bd=maxD*maxD;
  for(const e of G.enemies){if(e.dead)continue;const d=dist2(x,y,e.x,e.y);if(d<bd){bd=d;best=e}}
  return best;
}
function leapLand(skArg){
  const sk=skArg||effectiveSkill("leap"),R=sk.landRadius||132;
  G.rings.push({x:P.x,y:P.y,r:12,maxR:R,life:0.38,maxLife:0.38,color:sk.ringColor||"#ffb199",width:13});
  burst(P.x,P.y,40,sk.ringColor||"#b08954",300,0.6,4.2,420);
  G.enemies.slice().forEach(e=>{
    if(!e.dead&&dist2(P.x,P.y,e.x,e.y)<(R+e.r)*(R+e.r))
      damageEnemy(e,skillDamage(sk.mult),sk.dmgType||"physical",
        {knock:sk.dmgType==="chaos"?260:340,critBonus:sk.critBonus||0,
         critScale:sk.critScale!=null?sk.critScale:1,ailment:sk.ailment});
  });
  G.shake=Math.max(G.shake,reducedMotion?0:8);
  sfx("slam");
}
function dash(){
  if(!G.running||G.dead||P.dashCd>0||P.leap)return;
  const aim=aimPoint();let a;
  const mv=moveVector();
  a=(mv.x||mv.y)?Math.atan2(mv.y,mv.x):angTo(P.x,P.y,aim.x,aim.y);
  P.vx+=Math.cos(a)*880;P.vy+=Math.sin(a)*880;
  const cursed=P.cls==="huntress"; /* Cursed Ears trait */
  P.invuln=Math.max(P.invuln,cursed?0.34:0.28);P.dashCd=cursed?1.26:2.1;P.facing=a;
  burst(P.x,P.y,16,CLASSES[P.cls].color,150,0.4,3.4,0);
  sfx("leap");
}
function useFlask(kind){
  if(!G.running||G.dead)return;
  const f=P.flasks[kind];
  if(f.charges<=0){sfx("deny");toast(kind==="hp"?"Life flask is empty — kill to refill":"Mana flask is empty","normal");return}
  if(kind==="hp"&&P.hp>=D.maxHp-1)return;
  if(kind==="mp"&&P.mana>=D.maxMana-1)return;
  f.charges--;
  if(kind==="hp"){
    const heal=D.maxHp*0.42;P.hp=clamp(P.hp+heal,0,D.maxHp);P.regenBuff=3;
    floater(P.x,P.y-128,"+"+fmt(heal),"#7de87d",18);
    burst(P.x,P.y-16,22,"#e8382a",120,0.7,3.4,-90);
  }else{
    const gain=D.maxMana*0.55;P.mana=clamp(P.mana+gain,0,D.maxMana);
    floater(P.x,P.y-128,"+"+fmt(gain),"#8fc3ff",18);
    burst(P.x,P.y-16,22,"#3a8fe8",120,0.7,3.4,-90);
  }
  /* Divination Distillate: flask nova + brief invulnerability */
  if(hasEffect("flaskNova")){
    P.invuln=Math.max(P.invuln,1.2);
    const R=168;
    G.rings.push({x:P.x,y:P.y,r:12,maxR:R,life:0.42,maxLife:0.42,color:"#ffd873",width:14});
    burst(P.x,P.y,44,"#ffd873",330,0.65,4,-60);
    G.enemies.slice().forEach(e=>{
      if(!e.dead&&dist2(P.x,P.y,e.x,e.y)<(R+e.r)*(R+e.r))
        damageEnemy(e,skillDamage(1.35),"lightning",{knock:260,noPhantom:true});
    });
    floater(P.x,P.y-150,"Invulnerable!","#ffd873",15);
  }
  sfx("flask");updateHUD();
}
function moveVector(){
  let x=0,y=0;
  if(keys["a"]||keys["arrowleft"])x-=1;
  if(keys["d"]||keys["arrowright"])x+=1;
  if(keys["w"]||keys["arrowup"])y-=1;
  if(keys["s"]||keys["arrowdown"])y+=1;
  if(joy.active&&(Math.abs(joy.dx)>0.14||Math.abs(joy.dy)>0.14)){x=joy.dx;y=joy.dy}
  const m=Math.hypot(x,y);
  if(m>1){x/=m;y/=m}
  return{x,y};
}

"use strict";
/* ============================== update ============================== */
function collideObstacles(ent){
  for(const o of G.obstacles){
    const d2=dist2(ent.x,ent.y,o.x,o.y),min=o.r+ent.r*0.72;
    if(d2<min*min&&d2>0.01){
      const d=Math.sqrt(d2),push=(min-d)/d;
      ent.x+=(ent.x-o.x)*push;ent.y+=(ent.y-o.y)*push;
    }
  }
  ent.x=clamp(ent.x,58,WORLD.w-58);ent.y=clamp(ent.y,58,WORLD.h-58);
}
function update(dt){
  G.time+=dt;
  /* timers */
  for(const k in P.cds)P.cds[k]=Math.max(0,P.cds[k]-dt);
  P.dashCd=Math.max(0,P.dashCd-dt);
  P.invuln=Math.max(0,P.invuln-dt);
  P.hurtTimer=Math.max(0,P.hurtTimer-dt);
  P.attackAnim=Math.max(0,P.attackAnim-dt);
  P.regenBuff=Math.max(0,P.regenBuff-dt);
  P.hp=clamp(P.hp+(D.regen+(P.regenBuff>0?D.maxHp*0.03:0))*dt,0,D.maxHp);
  P.mana=clamp(P.mana+D.manaRegen*dt,0,D.maxMana);

  /* player movement */
  const mv=moveVector();
  P.moving=!!(mv.x||mv.y);
  if(P.leap){
    const L=P.leap;L.t+=dt/L.dur;
    const t=Math.min(1,L.t);
    P.x=lerp(L.sx,L.tx,t);P.y=lerp(L.sy,L.ty,t);
    if(Math.random()<0.8)G.particles.push({x:P.x,y:P.y,vx:rand(-30,30),vy:rand(-10,50),life:0.4,maxLife:0.4,color:"#cbbd97",size:3,grav:0});
    if(t>=1){const lsk=L.skill;P.leap=null;leapLand(lsk)}
  }else{
    let tx=0,ty=0;
    if(P.moving){tx=mv.x*playerSpeed();ty=mv.y*playerSpeed();P.moveTarget=null;P.pendingLoot=null}
    else if(P.moveTarget){
      const d=Math.hypot(P.moveTarget.x-P.x,P.moveTarget.y-P.y);
      if(d<16){
        P.moveTarget=null;
        if(P.pendingLoot){tryPickup(P.pendingLoot);P.pendingLoot=null}
      }else{tx=(P.moveTarget.x-P.x)/d*playerSpeed();ty=(P.moveTarget.y-P.y)/d*playerSpeed()}
      P.moving=true;
    }
    const accel=1-Math.pow(0.0001,dt); /* snappy but smooth */
    P.vx=lerp(P.vx,tx,accel);P.vy=lerp(P.vy,ty,accel);
    P.x+=P.vx*dt;P.y+=P.vy*dt;
    collideObstacles(P);
    if(P.moving)P.walkPhase+=dt*11;
    if(P.cls==="huntress"&&P.moving&&Math.random()<0.45)
      G.particles.push({x:P.x+rand(-9,9),y:P.y+rand(-4,6),vx:rand(-18,18),vy:rand(-46,-18),life:0.55,maxLife:0.55,color:"#6fc3ff",size:2.6,grav:-30});
    if(!mouse.down&&!touchAttack&&P.moving)P.facing=Math.atan2(P.vy,P.vx);
  }
  /* held attack */
  if((mouse.down||touchAttack)&&!P.leap)castSkill("basic");
  if(mouse.rdown)castSkill("fireball");

  /* portal */
  if(G.portal){
    G.portal.phase+=dt;
    if(Math.random()<0.5)
      G.particles.push({x:G.portal.x+rand(-34,34),y:G.portal.y+rand(-8,26),vx:rand(-16,16),vy:rand(-120,-60),
        life:rand(0.5,1),maxLife:1,color:pick(["#8fd8ff","#c8a24a","#ffffff"]),size:rand(2,4),grav:-40});
    if(dist2(P.x,P.y,G.portal.x,G.portal.y)<58*58){enterPortal();return}
  }
  /* currency auto-pickup */
  for(let i=G.loot.length-1;i>=0;i--){
    const l=G.loot[i];
    if((l.kind==="currency"||l.kind==="flaskCharge")&&dist2(P.x,P.y,l.x,l.y)<42*42)collectLoot(i);
  }

  /* legendary timers + field effects */
  P.shieldCd=Math.max(0,P.shieldCd-dt);
  P.counterCd=Math.max(0,P.counterCd-dt);
  P.phantomCd=Math.max(0,P.phantomCd-dt);
  P.killSpeedTimer=Math.max(0,P.killSpeedTimer-dt);
  /* Wanderlust: fire trail while dashing (dash velocity well past run speed) */
  if(hasEffect("dashTrail")&&Math.hypot(P.vx,P.vy)>playerSpeed()*1.35){
    P.trailTimer-=dt;
    if(P.trailTimer<=0){
      P.trailTimer=0.045;
      G.trails.push({x:P.x+rand(-8,8),y:P.y+rand(-4,8),r:44,life:2.6,maxLife:2.6,tick:0});
    }
  }
  for(let i=G.trails.length-1;i>=0;i--){
    const t=G.trails[i];t.life-=dt;t.tick-=dt;
    if(Math.random()<0.5)G.particles.push({x:t.x+rand(-26,26),y:t.y+rand(-10,10),
      vx:rand(-16,16),vy:rand(-90,-40),life:0.45,maxLife:0.45,color:pick(["#ff7a2a","#ffc23c"]),size:3.6,grav:-50});
    if(t.tick<=0){
      t.tick=0.3;
      G.enemies.slice().forEach(e=>{
        if(!e.dead&&dist2(t.x,t.y,e.x,e.y)<(t.r+e.r)*(t.r+e.r))
          damageEnemy(e,skillDamage(0.55),"fire",{noCrit:true,noPhantom:true});
      });
    }
    if(t.life<=0)G.trails.splice(i,1);
  }
  /* Deerstalker: frost traps while moving */
  if(hasEffect("moveTraps")&&P.moving&&!P.leap){
    P.trapTimer-=dt;
    if(P.trapTimer<=0){
      P.trapTimer=1.05;
      G.traps.push({x:P.x,y:P.y+8,life:7,arm:0.35});
      if(G.traps.length>14)G.traps.shift();
    }
  }
  for(let i=G.traps.length-1;i>=0;i--){
    const t=G.traps[i];t.life-=dt;t.arm-=dt;
    if(t.arm<=0){
      const victim=G.enemies.find(e=>!e.dead&&dist2(t.x,t.y,e.x,e.y)<58*58);
      if(victim){
        const R=118;
        G.rings.push({x:t.x,y:t.y,r:10,maxR:R,life:0.36,maxLife:0.36,color:"#9fd8ff",width:12});
        burst(t.x,t.y,34,"#bfe8ff",300,0.55,3.8,120);
        sfx("frost");
        G.enemies.slice().forEach(e=>{
          if(!e.dead&&dist2(t.x,t.y,e.x,e.y)<(R+e.r)*(R+e.r))
            damageEnemy(e,skillDamage(1.3),"cold",{knock:150,noPhantom:true});
        });
        G.traps.splice(i,1);
        continue;
      }
    }
    if(t.life<=0)G.traps.splice(i,1);
  }
  /* Headhunter phantoms */
  for(let i=G.phantoms.length-1;i>=0;i--){
    const ph=G.phantoms[i];ph.life-=dt;ph.atkTimer-=dt;
    const anchorX=P.x+Math.cos(G.time*1.7+ph.phase)*86;
    const anchorY=P.y+Math.sin(G.time*1.7+ph.phase)*44;
    ph.x=lerp(ph.x,anchorX,1-Math.pow(0.01,dt));
    ph.y=lerp(ph.y,anchorY,1-Math.pow(0.01,dt));
    if(ph.atkTimer<=0){
      ph.atkTimer=0.55;
      const t=nearestEnemy(ph.x,ph.y,560);
      if(t){
        const a=angTo(ph.x,ph.y,t.x,t.y-t.r*0.6);
        G.projs.push({x:ph.x,y:ph.y-36,vx:Math.cos(a)*680,vy:Math.sin(a)*680,r:9,
          dmg:skillDamage(0.85),type:"chaos",color:"#b48cff",life:0.9,kind:"bolt",
          pierce:0,fork:0,bounce:0,hitOpts:{noPhantom:true}});
        sfx("bolt");
      }
    }
    if(ph.life<=0){burst(ph.x,ph.y-30,16,"#b48cff",150,0.6,3.4,-50);G.phantoms.splice(i,1)}
  }
  /* Astral Projector: orbiting chaos orbs */
  if(hasEffect("orbitals")){
    P.orbitAngle+=dt*2.7;
    for(let k=0;k<3;k++){
      const a=P.orbitAngle+k*Math.PI*2/3;
      const ox2=P.x+Math.cos(a)*82,oy2=P.y-24+Math.sin(a)*52;
      for(const e of G.enemies){
        if(e.dead||(e.orbitCd||0)>G.time)continue;
        if(dist2(ox2,oy2,e.x,e.y-e.r*0.6)<(30+e.r)*(30+e.r)){
          e.orbitCd=G.time+0.75;
          damageEnemy(e,skillDamage(0.75),"chaos",{knock:120,noPhantom:true});
        }
      }
    }
  }

  updateEnemies(dt);
  updateProjectiles(dt);

  /* telegraphs */
  for(let i=G.telegraphs.length-1;i>=0;i--){
    const t=G.telegraphs[i];t.t+=dt;
    if(t.t>=t.dur){
      G.telegraphs.splice(i,1);
      burst(t.x,t.y,34,"#b08954",320,0.6,4.4,460);
      G.rings.push({x:t.x,y:t.y,r:10,maxR:t.r,life:0.32,maxLife:0.32,color:"#e05545",width:10});
      G.shake=Math.max(G.shake,reducedMotion?0:7);sfx("slam");
      if(dist2(P.x,P.y,t.x,t.y)<t.r*t.r)damagePlayer(t.dmg,"physical");
    }
  }
  /* fx */
  for(let i=G.particles.length-1;i>=0;i--){
    const p=G.particles[i];p.life-=dt;
    if(p.life<=0){G.particles.splice(i,1);continue}
    p.vy+=(p.grav||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    p.vx*=Math.pow(0.12,dt);
  }
  for(let i=G.floaters.length-1;i>=0;i--){
    const f=G.floaters[i];f.life-=dt;f.y+=f.vy*dt;f.vy*=Math.pow(0.05,dt);
    if(f.life<=0)G.floaters.splice(i,1);
  }
  for(let i=G.rings.length-1;i>=0;i--){const r=G.rings[i];r.life-=dt;r.r=lerp(r.maxR,r.r,Math.pow(0.001,dt));if(r.life<=0)G.rings.splice(i,1)}
  for(let i=G.bolts.length-1;i>=0;i--){G.bolts[i].life-=dt;if(G.bolts[i].life<=0)G.bolts.splice(i,1)}
  G.shake*=Math.pow(0.001,dt);if(G.shake<0.1)G.shake=0;
  G.enemies=G.enemies.filter(e=>!e.dead);
  updateHUD();
}
function updateEnemies(dt){
  for(const e of G.enemies){
    if(e.dead)continue;
    e.flash=Math.max(0,e.flash-dt);
    e.atkAnim=Math.max(0,(e.atkAnim||0)-dt);
    e.atkTimer-=dt;e.castTimer-=dt;
    if(e.burn>0){
      e.burn-=dt;e.hp-=e.burnDps*dt;
      if(Math.random()<0.35)G.particles.push({x:e.x+rand(-e.r,e.r)*0.7,y:e.y-rand(0,e.r*1.4),vx:rand(-24,24),vy:rand(-90,-40),life:0.45,maxLife:0.45,color:"#ff7a2a",size:3.6,grav:-60});
      if(e.hp<=0){killEnemy(e);continue}
    }
    e.chill=Math.max(0,e.chill-dt);e.shock=Math.max(0,e.shock-dt);
    if(e.wither>0){e.wither=Math.max(0,e.wither-dt);
      if(Math.random()<0.22)G.particles.push({x:e.x+rand(-e.r,e.r)*0.7,y:e.y-rand(0,e.r),vx:rand(-16,16),vy:rand(-70,-34),life:0.5,maxLife:0.5,color:"#8a6ae8",size:3,grav:-40})}
    const dP=Math.hypot(P.x-e.x,P.y-e.y);
    if(dP<560)e.aggro=true;
    const base=ENEMY_TYPES[e.type];
    let wantX=0,wantY=0;
    if(e.aggro&&!G.dead){
      const a=angTo(e.x,e.y,P.x,P.y);
      e.facing=a;
      const range=base.range;
      if(base.ranged){
        if(dP>range) {wantX=Math.cos(a);wantY=Math.sin(a)}
        else if(dP<range*0.55){wantX=-Math.cos(a);wantY=-Math.sin(a)}
        else{const strafe=Math.sin(G.time*0.9+e.seed)>0?1:-1;wantX=Math.cos(a+Math.PI/2)*strafe*0.45;wantY=Math.sin(a+Math.PI/2)*strafe*0.45}
        if(dP<range+70&&e.atkTimer<=0){
          e.atkTimer=base.atkCd*(e.atkCdScale||1)*rand(0.9,1.15);
          enemyShoot(e,a);
        }
      }else{
        if(dP>range+e.r*0.4){wantX=Math.cos(a);wantY=Math.sin(a)}
        else if(e.atkTimer<=0){
          e.atkTimer=base.atkCd*(e.atkCdScale||1)*rand(0.9,1.15);
          if(base.slam&&dP<150){
            e.atkAnim=0.45;
            G.telegraphs.push({x:P.x,y:P.y,r:e.type==="boss"?128:96,t:0,dur:e.type==="boss"?0.75:0.85,dmg:e.dmg*1.5});
            sfx("leap");
          }else{
            e.lunge=0.22;e.atkAnim=0.3;
            setTimeout(()=>{if(!e.dead&&!G.dead&&!G.paused&&!G.panelOpen&&Math.hypot(P.x-e.x,P.y-e.y)<range+34){
              damagePlayer(e.dmg,"physical");
              if(e.mod==="vamp")e.hp=Math.min(e.maxHp,e.hp+e.dmg*0.8);
            }},140);
          }
        }
      }
      /* boss abilities */
      if(e.type==="boss"){
        if(!e.enraged&&e.hp<e.maxHp*0.35){e.enraged=true;e.speed*=1.35;announce(e.name.split(",")[0]+" ENRAGES","Finish it, exile!");sfx("boom")}
        e.novaTimer-=dt;e.summonTimer-=dt;
        if(e.novaTimer<=0){
          e.atkAnim=0.5;
          e.novaTimer=e.enraged?3.4:4.8;
          const n=e.enraged?18:13,off=rand(0,6.28);
          for(let i=0;i<n;i++){
            const a=off+i/n*Math.PI*2;
            G.eprojs.push({x:e.x,y:e.y-30,vx:Math.cos(a)*265,vy:Math.sin(a)*265,r:11,dmg:e.dmg*0.85,type:"fire",color:"#ff5a2a",life:2.6,kind:"orb"});
          }
          sfx("fire");
        }
        if(e.summonTimer<=0&&G.enemies.length<16){
          e.atkAnim=0.5;
          e.summonTimer=9;
          for(let i=0;i<3;i++){
            const m=spawnEnemy(pick(["zombie","wraith","cultist"]),e.x+rand(-170,170),e.y+rand(-140,140));
            m.aggro=true;burst(m.x,m.y,18,"#8a4fd0",190,0.6,3.6,80);
          }
          floater(e.x,e.y-90,"Rise, my servants!","#c8a0ff",16);
          updateZoneUI();
        }
      }
    }else{
      /* idle wander */
      const a=Math.sin(G.time*0.35+e.seed)*6.28;
      wantX=Math.cos(a)*0.22;wantY=Math.sin(a)*0.22;
      e.facing=a;
    }
    /* separation */
    for(const o of G.enemies){
      if(o===e||o.dead)continue;
      const d2=dist2(e.x,e.y,o.x,o.y),min=e.r+o.r+4;
      if(d2<min*min&&d2>0.01){
        const d=Math.sqrt(d2);
        wantX+=(e.x-o.x)/d*0.85;wantY+=(e.y-o.y)/d*0.85;
      }
    }
    const slow=e.chill>0?0.45:1;
    const wm=Math.hypot(wantX,wantY);
    if(wm>0.01){
      e.vx=lerp(e.vx,wantX/Math.max(1,wm)*e.speed*slow,1-Math.pow(0.001,dt));
      e.vy=lerp(e.vy,wantY/Math.max(1,wm)*e.speed*slow,1-Math.pow(0.001,dt));
      e.walkPhase+=dt*(e.type==="wraith"?4:9);
    }else{e.vx*=Math.pow(0.001,dt);e.vy*=Math.pow(0.001,dt)}
    if(e.lunge>0){e.lunge-=dt;e.vx+=Math.cos(e.facing)*620*dt;e.vy+=Math.sin(e.facing)*620*dt}
    e.x+=e.vx*dt;e.y+=e.vy*dt;
    collideObstacles(e);
  }
}
function enemyShoot(e,a){
  e.atkAnim=0.32;
  const base=ENEMY_TYPES[e.type];
  if(base.ranged==="arrow"){
    const lead=0.55,tx=P.x+P.vx*lead,ty=P.y+P.vy*lead,aa=angTo(e.x,e.y,tx,ty);
    G.eprojs.push({x:e.x,y:e.y-26,vx:Math.cos(aa)*470,vy:Math.sin(aa)*470,r:7,dmg:e.dmg,type:"physical",color:"#e8dcc3",life:1.6,kind:"arrow",angle:aa});
    sfx("bolt");
  }else{
    G.eprojs.push({x:e.x,y:e.y-30,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:12,dmg:e.dmg,type:"fire",color:"#b06ae8",life:2.8,kind:"orb",homing:1.5});
    sfx("fire");
  }
}
function forkProjectile(p,hitEnemy){
  const baseA=Math.atan2(p.vy,p.vx),spd=Math.hypot(p.vx,p.vy);
  [-0.55,0.55].forEach(off=>{
    const a=baseA+off;
    const child=Object.assign({},p,{
      x:p.x+Math.cos(a)*10,y:p.y+Math.sin(a)*10,
      vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,
      fork:(p.fork||1)-1,life:Math.max(p.life,0.55),
      hit:new Set(p.hit||[])
    });
    if(hitEnemy)child.hit.add(hitEnemy);
    G.projs.push(child);
  });
}
function updateProjectiles(dt){
  for(let i=G.projs.length-1;i>=0;i--){
    const p=G.projs[i];p.life-=dt;
    if(p.homing){
      const t=nearestEnemy(p.x,p.y,520);
      if(t&&!(p.hit&&p.hit.has(t))){
        const want=angTo(p.x,p.y,t.x,t.y-t.r*0.6),cur=Math.atan2(p.vy,p.vx);
        let diff=want-cur;
        while(diff>Math.PI)diff-=Math.PI*2;
        while(diff<-Math.PI)diff+=Math.PI*2;
        const na=cur+clamp(diff,-p.homing*dt,p.homing*dt),sp=Math.hypot(p.vx,p.vy);
        p.vx=Math.cos(na)*sp;p.vy=Math.sin(na)*sp;
      }
    }
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.kind==="fireball"&&Math.random()<0.9)
      G.particles.push({x:p.x+rand(-6,6),y:p.y+rand(-6,6),vx:rand(-40,40),vy:rand(-60,-10),life:0.4,maxLife:0.4,
        color:pick(p.type==="chaos"?["#4da3ff","#b48cff","#8fc3ff"]:p.type==="lightning"?["#ffe14d","#fff3b0"]:["#ff7a2a","#ffc23c","#e85a1e"]),size:rand(3,6),grav:-30});
    if(p.kind==="bolt"&&Math.random()<0.7)
      G.particles.push({x:p.x,y:p.y,vx:rand(-24,24),vy:rand(-24,24),life:0.28,maxLife:0.28,color:p.color,size:2.8,grav:0});
    let dead=p.life<=0||p.x<50||p.x>WORLD.w-50||p.y<50||p.y>WORLD.h-50;
    if(!dead)for(const o of G.obstacles){
      if(o.kind!=="tree"&&dist2(p.x,p.y,o.x,o.y-14)<(o.r*0.8)*(o.r*0.8)){dead=true;break}
    }
    if(!dead){
      for(const e of G.enemies){
        if(e.dead||(p.hit&&p.hit.has(e)))continue;
        if(dist2(p.x,p.y,e.x,e.y-e.r*0.9)<(p.r+e.r)*(p.r+e.r)){
          (p.hit=p.hit||new Set()).add(e);
          if(p.kind==="fireball"){
            explodeFireball(p);
            if(p.fork>0)forkProjectile(p,e);
            else if(p.bounce>0){
              /* chain: the orb leaps to the next enemy instead of dying */
              let nxt=null,bd=320*320;
              for(const o of G.enemies){
                if(o.dead||p.hit.has(o))continue;
                const d=dist2(p.x,p.y,o.x,o.y);
                if(d<bd){bd=d;nxt=o}
              }
              if(nxt){
                const a=angTo(p.x,p.y,nxt.x,nxt.y-nxt.r*0.6),sp=Math.hypot(p.vx,p.vy);
                p.vx=Math.cos(a)*sp;p.vy=Math.sin(a)*sp;p.bounce--;
                p.life=Math.max(p.life,0.6);
              }else dead=true;
            }else dead=true;
          }else{
            damageEnemy(e,p.dmg,p.type,Object.assign({knock:90},p.hitOpts||{}));
            if(p.pierce>0){p.pierce--}
            else if(p.bounce>0){
              let nxt=null,bd=320*320;
              for(const o of G.enemies){
                if(o.dead||p.hit.has(o))continue;
                const d=dist2(p.x,p.y,o.x,o.y);
                if(d<bd){bd=d;nxt=o}
              }
              if(nxt){
                const a=angTo(p.x,p.y,nxt.x,nxt.y-nxt.r*0.6),sp=Math.hypot(p.vx,p.vy);
                p.vx=Math.cos(a)*sp;p.vy=Math.sin(a)*sp;p.bounce--;
                p.life=Math.max(p.life,0.6);
                G.bolts.push({x1:e.x,y1:e.y-16,x2:nxt.x,y2:nxt.y-16,life:0.16,color:p.color});
              }else if(p.fork>0){forkProjectile(p,e);dead=true}
              else dead=true;
            }
            else if(p.fork>0){forkProjectile(p,e);dead=true}
            else dead=true;
          }
          break;
        }
      }
    }else if(p.kind==="fireball"&&p.life>0){
      explodeFireball(p);
    }
    if(dead)G.projs.splice(i,1);
  }
  for(let i=G.eprojs.length-1;i>=0;i--){
    const p=G.eprojs[i];p.life-=dt;
    if(p.homing&&!G.dead){
      const a=angTo(p.x,p.y,P.x,P.y-16),cur=Math.atan2(p.vy,p.vx);
      let diff=a-cur;while(diff>Math.PI)diff-=Math.PI*2;while(diff<-Math.PI)diff+=Math.PI*2;
      const na=cur+clamp(diff,-p.homing*dt,p.homing*dt),sp=Math.hypot(p.vx,p.vy);
      p.vx=Math.cos(na)*sp;p.vy=Math.sin(na)*sp;
    }
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.kind==="orb"&&Math.random()<0.8)
      G.particles.push({x:p.x,y:p.y,vx:rand(-30,30),vy:rand(-40,10),life:0.35,maxLife:0.35,color:p.color,size:3,grav:0});
    let dead=p.life<=0||p.x<50||p.x>WORLD.w-50||p.y<50||p.y>WORLD.h-50;
    if(!dead)for(const o of G.obstacles){
      if(o.kind!=="tree"&&dist2(p.x,p.y,o.x,o.y-14)<(o.r*0.8)*(o.r*0.8)){dead=true;break}
    }
    if(!dead&&!G.dead&&dist2(p.x,p.y,P.x,P.y-16)<(p.r+P.r)*(p.r+P.r)){
      damagePlayer(p.dmg,p.type);dead=true;
    }
    if(dead)G.eprojs.splice(i,1);
  }
}
function explodeFireball(p){
  const chaos=p.aoeType==="chaos";
  burst(p.x,p.y,42,chaos?"#4da3ff":p.aoeType==="lightning"?"#ffe14d":"#ff7a2a",340,0.6,4.6,160);
  burst(p.x,p.y,20,chaos?"#b48cff":"#ffc23c",220,0.45,3.6,60);
  G.rings.push({x:p.x,y:p.y,r:10,maxR:p.aoe,life:0.34,maxLife:0.34,color:p.ringColor||"#ff9a3c",width:12});
  G.shake=Math.max(G.shake,reducedMotion?0:5);
  sfx("boom");
  G.enemies.slice().forEach(e=>{
    if(!e.dead&&dist2(p.x,p.y,e.x,e.y)<(p.aoe+e.r)*(p.aoe+e.r))
      damageEnemy(e,p.dmg,p.aoeType||"fire",Object.assign({knock:190},p.hitOpts||{}));
  });
}

/* ============================== loot pickup ============================== */
function collectLoot(idx){
  const l=G.loot[idx];
  if(!l)return;
  if(l.kind==="item"){
    if(P.inventory.length>=24){toast("Inventory full — equip or discard something","normal");sfx("deny");return}
    P.inventory.push(l.item);G.lootFound++;
    toast("Picked up "+l.item.name,l.item.rarity);
    sfx(l.item.rarity==="unique"||l.item.rarity==="rare"?"level":"pickup");
    if(G.panelOpen&&G.panelTab==="inv")renderPanel();
  }else if(l.kind==="gem"){
    if(P.gems.length>=36){toast("Gem pouch full — socket or discard gems in the Gems tab","normal");sfx("deny");return}
    P.gems.push(l.gem);G.lootFound++;
    toast("Picked up "+gemDef(l.gem).name+" ("+(l.gem.kind==="skill"?"Skill":"Support")+" gem, Lv "+l.gem.level+")","magic");
    sfx("level");
    if(G.panelOpen&&G.panelTab==="gems")renderPanel();
  }else if(l.kind==="currency"){
    P.currency[l.currency]++;
    toast("+1 "+CURRENCIES[l.currency].name,"magic");
    sfx("coin");
    if(G.panelOpen&&G.panelTab==="inv")renderPanel();
  }else if(l.kind==="flaskCharge"){
    P.flasks.hp.charges=Math.min(P.flasks.hp.max,P.flasks.hp.charges+1);
    P.flasks.mp.charges=Math.min(P.flasks.mp.max,P.flasks.mp.charges+1);
    toast("Flask charges restored","normal");sfx("flask");
  }
  burst(l.x,l.y-8,12,"#ffd873",130,0.5,3,-60);
  G.loot.splice(idx,1);
  updateHUD();
}
function tryPickup(lootObj){
  const idx=G.loot.indexOf(lootObj);
  if(idx>=0)collectLoot(idx);
}
function pickupNearest(){
  let best=null,bd=130*130;
  for(const l of G.loot){
    const d=dist2(P.x,P.y,l.x,l.y);
    if(d<bd){bd=d;best=l}
  }
  if(best)tryPickup(best);
  else toast("No loot within reach","normal");
}

/* ============================== HUD ============================== */
function announce(main,sub){
  const m=$("announceMain"),s=$("announceSub");
  m.textContent=main;s.textContent=sub||"";
  m.style.opacity=1;s.style.opacity=1;
  clearTimeout(G.announceTimer);
  G.announceTimer=setTimeout(()=>{m.style.opacity=0;s.style.opacity=0},2600);
}
function toast(text,rarity){
  const box=$("toasts");
  const el=document.createElement("div");
  el.className="toast r-"+(rarity||"normal");
  el.textContent=text;
  box.appendChild(el);
  while(box.children.length>5)box.firstChild.remove();
  setTimeout(()=>{el.style.transition="opacity .4s";el.style.opacity=0;setTimeout(()=>el.remove(),420)},3200);
}
function updateZoneUI(){
  const name=ZONE_NAMES[(G.zone-1)%ZONE_NAMES.length];
  $("zoneName").textContent=name;
  $("zoneSub").textContent="Zone "+G.zone+" · Monster level "+(G.zone+2)+(G.zone%3===0?" · Boss zone":"");
  const remaining=G.enemies.filter(e=>!e.dead).length;
  $("objective").innerHTML=G.portal
    ?"Enter the <b>portal</b> to descend deeper"
    :"Slay the monsters — <b>"+remaining+"</b> remaining";
}
function updatePassiveBadge(){
  const b=$("passiveBadge");
  b.textContent=P.passivePoints;
  b.classList.toggle("hidden",P.passivePoints<=0);
}
let hudTick=0;
function updateHUD(){
  if(!G.started)return;
  const hpPct=clamp(P.hp/D.maxHp*100,0,100),mpPct=clamp(P.mana/D.maxMana*100,0,100);
  $("hpLiquid").style.height=hpPct+"%";
  $("mpLiquid").style.height=mpPct+"%";
  $("hpNum").textContent=fmt(Math.ceil(P.hp))+" / "+fmt(D.maxHp);
  $("shieldNum").textContent=P.shield>0?"+"+fmt(Math.ceil(P.shield))+" SHIELD":"";
  $("mpNum").textContent=fmt(Math.floor(P.mana))+" / "+fmt(D.maxMana);
  $("hpOrb").classList.toggle("low",hpPct<30&&!G.dead);
  $("lowHp").style.opacity=hpPct<30&&!G.dead?String(0.45+0.3*Math.sin(performance.now()/240)):0;
  $("xpFill").style.width=clamp(P.xp/P.xpNext*100,0,100)+"%";
  $("lvlText").textContent="LEVEL "+P.level+"  ·  "+fmt(P.xp)+" / "+fmt(P.xpNext)+" XP";
  SKILL_ORDER.forEach(id=>{
    const el=$("skill-"+id);if(!el)return;
    const sk=effectiveSkill(id);
    const cd=P.cds[id]||0,total=effectiveCd(sk);
    el.querySelector(".cd").style.height=(cd>0?clamp(cd/total*100,0,100):0)+"%";
    el.querySelector(".cdNum").textContent=cd>0.15?cd.toFixed(1):"";
    el.classList.toggle("noMana",hasEffect("bloodMagic")?P.hp<=sk.mana+1:P.mana<sk.mana);
  });
  ["hp","mp"].forEach(k=>{
    const el=$("flask-"+k);if(!el)return;
    const f=P.flasks[k];
    el.classList.toggle("empty",f.charges<=0);
    el.querySelectorAll(".pip").forEach((pip,i)=>pip.classList.toggle("on",i<f.charges));
  });
  if(G.boss&&!G.boss.dead)
    $("bossFill").style.width=clamp(G.boss.hp/G.boss.maxHp*100,0,100)+"%";
  if(++hudTick%12===0)updateZoneUI();
}
function buildSkillBar(){
  const row=$("skillRow");row.innerHTML="";
  const mkFlask=(kind,icon,key,label)=>{
    const b=document.createElement("button");
    b.className="flask";b.id="flask-"+kind;b.title=label+" ("+key+") — refills on kill";
    b.setAttribute("aria-label",label);
    b.innerHTML='<span class="key">'+key+"</span>"+ICONS[icon]+'<span class="pips"><span class="pip on"></span><span class="pip on"></span><span class="pip on"></span></span>';
    b.addEventListener("click",()=>{initAudio();useFlask(kind)});
    return b;
  };
  row.appendChild(mkFlask("hp","flaskHp","1","Life flask"));
  SKILL_ORDER.forEach(id=>{
    const sk=effectiveSkill(id);
    const b=document.createElement("button");
    b.className="skill";b.id="skill-"+id;
    b.setAttribute("aria-label",sk.name+(sk.isGem?" (skill gem)":""));
    b.innerHTML='<span class="key">'+sk.key+"</span>"+ICONS[sk.icon]+
      (sk.isGem?'<span class="gemDot" title="Skill gem"></span>':"")+
      (sk.mana?'<span class="cost">'+sk.mana+"</span>":"")+
      '<span class="cd"></span><span class="cdNum"></span>';
    b.addEventListener("pointerdown",ev=>{ev.preventDefault();initAudio();castSkill(id)});
    b.addEventListener("mouseenter",ev=>showTooltip(skillTooltip(id),ev));
    b.addEventListener("mousemove",moveTooltip);
    b.addEventListener("mouseleave",hideTooltip);
    row.appendChild(b);
  });
  row.appendChild(mkFlask("mp","flaskMp","2","Mana flask"));
  document.querySelectorAll("#touchBtns [data-skill]").forEach(b=>{
    b.textContent=effectiveSkill(b.dataset.skill).short||b.textContent;
  });
}
function skillStatsLines(sk){
  const lines=[];
  lines.push("Damage ≈ "+fmt(skillDamage(sk.mult))+
    (sk.projCount>1?" × "+sk.projCount+" projectiles":" per hit"));
  if(sk.aoe)lines.push("Area radius "+fmt(sk.aoe));
  if(sk.radius)lines.push("Nova radius "+fmt(sk.radius));
  if(sk.landRadius)lines.push("Landing radius "+fmt(sk.landRadius));
  if(sk.chains)lines.push("Chains to "+sk.chains+" enemies");
  if(sk.fork)lines.push("Forks into two on hit");
  if(sk.bounce)lines.push("Bounces to "+sk.bounce+" more enemies");
  if(sk.pierce)lines.push("Pierces "+sk.pierce+" enemies");
  if(sk.projSpeed&&(sk.behavior==="projectile"||sk.behavior==="aoeProj"))
    lines.push("Projectile speed "+fmt(sk.projSpeed));
  if(sk.critBonus)lines.push("+"+sk.critBonus+"% critical strike chance (this skill)");
  if(sk.critScale&&sk.critScale!==1)
    lines.push("Critical strike chance × "+sk.critScale+" (this skill)");
  return lines;
}
function skillTooltip(id){
  const sk=effectiveSkill(id);
  let h='<div class="tName" style="color:#f0d9a0">'+sk.name+"</div>"+
    '<div class="tBase">'+sk.key+(sk.mana?" · "+sk.mana+" mana":"")+
    " · "+effectiveCd(sk).toFixed(2)+"s cooldown"+
    (sk.isGem?" · Skill gem Lv"+(sk.gemLevel||sk.source.gem.level)+" in "+sk.source.item.name:" · Class skill")+"</div>"+
    "<div>"+sk.desc+"</div>";
  if(sk.isGem&&sk.supports.length)
    h+='<div class="tLine" style="margin-top:6px">Supported by: '+
      sk.supports.map(g=>SUPPORT_GEMS[g.defId].name).join(", ")+"</div>";
  if(sk.isGem&&sk.source.supports.inactive.length)
    h+='<div class="tHint">Not supporting (wrong type): '+
      sk.source.supports.inactive.map(g=>SUPPORT_GEMS[g.defId].name).join(", ")+"</div>";
  h+='<div class="tHint">'+skillStatsLines(sk).join("<br>")+"</div>";
  return h;
}

"use strict";
/* ============================== rendering ============================== */
function resize(){
  view.dpr=Math.min(1.6,window.devicePixelRatio||1);
  view.w=innerWidth;view.h=innerHeight;
  canvas.width=view.w*view.dpr;canvas.height=view.h*view.dpr;
}
window.addEventListener("resize",resize);resize();

function draw(){
  ctx.setTransform(view.dpr,0,0,view.dpr,0,0);
  /* camera */
  const tx=clamp(P.x-view.w/2,0,Math.max(0,WORLD.w-view.w));
  const ty=clamp(P.y-view.h/2,0,Math.max(0,WORLD.h-view.h));
  cam.x=lerp(cam.x,tx,0.14);cam.y=lerp(cam.y,ty,0.14);
  if(view.w>=WORLD.w)cam.x=(WORLD.w-view.w)/2;
  if(view.h>=WORLD.h)cam.y=(WORLD.h-view.h)/2;
  const shx=G.shake?rand(-G.shake,G.shake):0,shy=G.shake?rand(-G.shake,G.shake):0;
  const ox=-cam.x+shx,oy=-cam.y+shy;

  /* void beyond the walls */
  const bg=ctx.createRadialGradient(view.w/2,view.h/2,80,view.w/2,view.h/2,Math.max(view.w,view.h)*0.75);
  bg.addColorStop(0,"#171208");bg.addColorStop(1,"#050403");
  ctx.fillStyle=bg;ctx.fillRect(0,0,view.w,view.h);

  ctx.save();ctx.translate(ox,oy);
  if(G.floorCanvas)ctx.drawImage(G.floorCanvas,0,0);

  /* telegraphs under everything */
  for(const t of G.telegraphs){
    const p=t.t/t.dur;
    ctx.fillStyle="rgba(200,40,25,0.16)";
    ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,6.29);ctx.fill();
    ctx.fillStyle="rgba(230,60,35,0.30)";
    ctx.beginPath();ctx.arc(t.x,t.y,t.r*p,0,6.29);ctx.fill();
    ctx.strokeStyle="rgba(255,110,80,0.85)";ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,6.29);ctx.stroke();
  }
  /* legendary field effects: fire trails + frost traps */
  for(const t of G.trails){
    const a=clamp(t.life/t.maxLife,0,1);
    const gr=ctx.createRadialGradient(t.x,t.y,4,t.x,t.y,t.r);
    gr.addColorStop(0,"rgba(255,150,50,"+(0.5*a)+")");
    gr.addColorStop(0.6,"rgba(220,70,20,"+(0.34*a)+")");
    gr.addColorStop(1,"rgba(160,30,5,0)");
    ctx.fillStyle=gr;
    ctx.beginPath();ctx.ellipse(t.x,t.y,t.r,t.r*0.55,0,0,6.29);ctx.fill();
  }
  for(const t of G.traps){
    const pulse=0.7+Math.sin(G.time*6+t.x)*0.3;
    ctx.strokeStyle="rgba(159,216,255,"+(0.85*pulse)+")";ctx.lineWidth=2.2;
    ctx.beginPath();ctx.ellipse(t.x,t.y,26,14,0,0,6.29);ctx.stroke();
    ctx.fillStyle="rgba(191,232,255,0.9)";
    ctx.save();ctx.translate(t.x,t.y-4);ctx.rotate(Math.PI/4);
    ctx.fillRect(-5,-5,10,10);ctx.restore();
  }
  /* loot beams + ground items */
  for(const l of G.loot)drawLootGround(l);
  /* portal */
  if(G.portal)drawPortal(G.portal);
  /* rings */
  for(const r of G.rings){
    ctx.globalAlpha=clamp(r.life/r.maxLife,0,1)*0.85;
    ctx.strokeStyle=r.color;ctx.lineWidth=r.width*(r.life/r.maxLife)+1;
    ctx.beginPath();ctx.ellipse(r.x,r.y,r.r,r.r*0.62,0,0,6.29);ctx.stroke();
    ctx.globalAlpha=1;
  }
  /* depth-sorted drawables */
  const drawables=[];
  for(const o of G.obstacles)drawables.push({y:o.y+o.r*0.6,fn:()=>drawObstacle(o)});
  for(const e of G.enemies)if(!e.dead)drawables.push({y:e.y,fn:()=>drawEnemy(e)});
  for(const ph of G.phantoms)drawables.push({y:ph.y,fn:()=>drawPhantom(ph)});
  if(!G.dead)drawables.push({y:P.y,fn:drawPlayer});
  drawables.sort((a,b)=>a.y-b.y).forEach(d=>d.fn());
  /* energy shield bubble + orbiting orbs */
  if(!G.dead&&P.shield>0){
    ctx.save();
    ctx.globalAlpha=0.35+Math.sin(G.time*4)*0.1;
    ctx.strokeStyle="#9fd8ff";ctx.lineWidth=2.4;
    ctx.shadowColor="#6fc3ff";ctx.shadowBlur=16;
    ctx.beginPath();ctx.ellipse(P.x,P.y-52,44,62,0,0,6.29);ctx.stroke();
    ctx.restore();
  }
  if(!G.dead&&hasEffect("orbitals")){
    ctx.save();
    ctx.globalAlpha=0.25;ctx.strokeStyle="#b48cff";ctx.lineWidth=1.6;
    ctx.beginPath();ctx.ellipse(P.x,P.y-24,82,52,0,0,6.29);ctx.stroke();
    ctx.globalAlpha=1;
    for(let k=0;k<3;k++){
      const a=P.orbitAngle+k*Math.PI*2/3;
      const ox2=P.x+Math.cos(a)*82,oy2=P.y-24+Math.sin(a)*52;
      ctx.shadowColor="#b48cff";ctx.shadowBlur=18;
      const gr=ctx.createRadialGradient(ox2-4,oy2-4,1,ox2,oy2,15);
      gr.addColorStop(0,"#ffffff");gr.addColorStop(0.4,"#b48cff");gr.addColorStop(1,"rgba(74,42,138,0.15)");
      ctx.fillStyle=gr;
      ctx.beginPath();ctx.arc(ox2,oy2,14,0,6.29);ctx.fill();
    }
    ctx.restore();
  }

  /* projectiles */
  for(const p of G.projs)drawProjectile(p);
  for(const p of G.eprojs)drawProjectile(p);
  /* chain lightning bolts */
  for(const b of G.bolts)drawBolt(b);
  /* particles */
  for(const p of G.particles){
    ctx.globalAlpha=clamp(p.life/p.maxLife,0,1);
    ctx.fillStyle=p.color;
    ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,6.29);ctx.fill();
  }
  ctx.globalAlpha=1;
  /* torch glow */
  ctx.globalCompositeOperation="lighter";
  for(const t of G.torches){
    const flick=0.85+Math.sin(G.time*11+t.phase)*0.1+Math.sin(G.time*23+t.phase*2)*0.05;
    const gr=ctx.createRadialGradient(t.x,t.y,4,t.x,t.y,190*flick);
    gr.addColorStop(0,"rgba(255,170,70,0.30)");gr.addColorStop(1,"rgba(255,120,30,0)");
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(t.x,t.y,190*flick,0,6.29);ctx.fill();
    ctx.fillStyle="#ffb84d";
    ctx.beginPath();ctx.ellipse(t.x,t.y,5,9+Math.sin(G.time*17+t.phase)*2.4,0,0,6.29);ctx.fill();
    ctx.fillStyle="#fff3d0";
    ctx.beginPath();ctx.ellipse(t.x,t.y+2,2.4,4.6,0,0,6.29);ctx.fill();
  }
  /* player light */
  const pl=ctx.createRadialGradient(P.x,P.y-58,10,P.x,P.y-58,330);
  pl.addColorStop(0,"rgba(255,214,140,0.15)");pl.addColorStop(1,"rgba(255,214,140,0)");
  ctx.fillStyle=pl;ctx.beginPath();ctx.arc(P.x,P.y-58,330,0,6.29);ctx.fill();
  ctx.globalCompositeOperation="source-over";

  /* loot labels (topmost in world) */
  for(const l of G.loot)drawLootLabel(l,ox,oy);
  /* damage floaters */
  ctx.textAlign="center";
  for(const f of G.floaters){
    ctx.globalAlpha=clamp(f.life/0.95,0,1);
    ctx.font="800 "+f.size+"px 'Alegreya Sans',sans-serif";
    ctx.lineWidth=3.4;ctx.strokeStyle="rgba(0,0,0,0.85)";
    ctx.strokeText(f.text,f.x,f.y);
    ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,f.y);
  }
  ctx.globalAlpha=1;
  ctx.restore();

  /* vignette + darkness at edges */
  const vg=ctx.createRadialGradient(view.w/2,view.h/2,Math.min(view.w,view.h)*0.42,view.w/2,view.h/2,Math.max(view.w,view.h)*0.78);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,0.62)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,view.w,view.h);
}
function shadow(x,y,rx){
  ctx.fillStyle="rgba(0,0,0,0.42)";
  ctx.beginPath();ctx.ellipse(x,y,rx,rx*0.38,0,0,6.29);ctx.fill();
}
function drawObstacle(o){
  shadow(o.x,o.y+6,o.r*1.25);
  if(o.kind==="pillar"){
    const h=118,w=46;
    ctx.fillStyle="#241b10";ctx.fillRect(o.x-w/2-5,o.y-h-14,w+10,18); /* capital */
    const gr=ctx.createLinearGradient(o.x-w/2,0,o.x+w/2,0);
    gr.addColorStop(0,"#171008");gr.addColorStop(0.38,"#4a3a24");gr.addColorStop(0.62,"#5d4a2e");gr.addColorStop(1,"#120c06");
    ctx.fillStyle=gr;ctx.fillRect(o.x-w/2,o.y-h,w,h);
    ctx.strokeStyle="rgba(0,0,0,0.5)";ctx.lineWidth=2;
    for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(o.x+i*13,o.y-h+6);ctx.lineTo(o.x+i*13,o.y-8);ctx.stroke()}
    ctx.fillStyle="#33261262";ctx.fillRect(o.x-w/2-6,o.y-16,w+12,18);
    ctx.fillStyle="#3d2f1a";ctx.fillRect(o.x-w/2-6,o.y-16,w+12,5);
    /* cracks + moss */
    ctx.strokeStyle="rgba(0,0,0,0.55)";ctx.lineWidth=1.6;ctx.beginPath();
    ctx.moveTo(o.x-8+Math.sin(o.seed)*8,o.y-h+22);ctx.lineTo(o.x+3,o.y-h+58);ctx.lineTo(o.x-5,o.y-34);ctx.stroke();
    ctx.fillStyle="rgba(46,74,38,0.55)";
    ctx.beginPath();ctx.ellipse(o.x-w/2+7,o.y-24,8,15,0.2,0,6.29);ctx.fill();
  }else if(o.kind==="rock"){
    const s=o.r;
    ctx.fillStyle="#2c2620";
    ctx.beginPath();
    ctx.moveTo(o.x-s,o.y+8);ctx.lineTo(o.x-s*0.72,o.y-s*0.72);ctx.lineTo(o.x-s*0.1,o.y-s*1.12);
    ctx.lineTo(o.x+s*0.66,o.y-s*0.8);ctx.lineTo(o.x+s,o.y+8);ctx.closePath();ctx.fill();
    ctx.fillStyle="#453b30";
    ctx.beginPath();
    ctx.moveTo(o.x-s*0.72,o.y-s*0.72);ctx.lineTo(o.x-s*0.1,o.y-s*1.12);ctx.lineTo(o.x+s*0.2,o.y-s*0.3);
    ctx.lineTo(o.x-s*0.3,o.y-s*0.18);ctx.closePath();ctx.fill();
    ctx.strokeStyle="rgba(0,0,0,0.5)";ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(o.x-s*0.1,o.y-s*1.12);ctx.lineTo(o.x+s*0.05,o.y-s*0.2);ctx.stroke();
  }else if(o.kind==="tree"){
    ctx.strokeStyle="#1d1409";ctx.lineCap="round";
    ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(o.x,o.y+8);
    ctx.quadraticCurveTo(o.x+Math.sin(o.seed)*16,o.y-56,o.x+Math.sin(o.seed*2)*26,o.y-104);ctx.stroke();
    ctx.lineWidth=6;
    for(let i=0;i<4;i++){
      const by=o.y-52-i*17,bx=o.x+Math.sin(o.seed*2)*14*(i/4),dir=i%2?1:-1;
      ctx.beginPath();ctx.moveTo(bx,by);
      ctx.quadraticCurveTo(bx+dir*30,by-16,bx+dir*rand(38,54)+Math.sin(o.seed+i)*8,by-rand(26,44));ctx.stroke();
    }
    ctx.fillStyle="rgba(46,74,38,0.4)";
    ctx.beginPath();ctx.ellipse(o.x+8,o.y+4,26,8,0,0,6.29);ctx.fill();
  }else{ /* statue */
    const h=104;
    ctx.fillStyle="#2c2113";ctx.fillRect(o.x-30,o.y-14,60,16);
    const gr=ctx.createLinearGradient(o.x-20,0,o.x+20,0);
    gr.addColorStop(0,"#241c12");gr.addColorStop(0.5,"#57462c");gr.addColorStop(1,"#1a130a");
    ctx.fillStyle=gr;
    ctx.beginPath(); /* robed figure */
    ctx.moveTo(o.x-21,o.y-12);ctx.quadraticCurveTo(o.x-17,o.y-h*0.62,o.x-10,o.y-h+22);
    ctx.lineTo(o.x+10,o.y-h+22);ctx.quadraticCurveTo(o.x+17,o.y-h*0.62,o.x+21,o.y-12);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.arc(o.x,o.y-h+12,12,0,6.29);ctx.fill();
    ctx.fillStyle="rgba(0,0,0,0.65)";
    ctx.beginPath();ctx.arc(o.x-4,o.y-h+11,2.2,0,6.29);ctx.arc(o.x+4,o.y-h+11,2.2,0,6.29);ctx.fill();
    ctx.strokeStyle="rgba(200,162,74,0.4)";ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(o.x,o.y-h+26);ctx.lineTo(o.x,o.y-20);ctx.stroke();
  }
}
function drawPortal(p){
  const bob=Math.sin(p.phase*2.2)*5;
  shadow(p.x,p.y+34,54);
  ctx.save();ctx.translate(p.x,p.y+bob);
  ctx.globalCompositeOperation="lighter";
  for(let i=0;i<3;i++){
    const gr=ctx.createRadialGradient(0,0,4,0,0,86-i*18);
    gr.addColorStop(0,i===0?"rgba(200,240,255,0.5)":"rgba(90,170,255,0.28)");
    gr.addColorStop(1,"rgba(40,90,220,0)");
    ctx.fillStyle=gr;
    ctx.beginPath();ctx.ellipse(0,0,54-i*11,80-i*14,Math.sin(p.phase*1.4+i)*0.08,0,6.29);ctx.fill();
  }
  ctx.strokeStyle="rgba(190,235,255,0.9)";ctx.lineWidth=2.6;
  for(let i=0;i<3;i++){
    const a=p.phase*(1.6+i*0.5)+i*2.1;
    ctx.beginPath();
    ctx.ellipse(0,0,40-i*8,64-i*11,0,a,a+3.6);ctx.stroke();
  }
  ctx.globalCompositeOperation="source-over";
  ctx.restore();
  ctx.font="700 14px Cinzel,serif";ctx.textAlign="center";
  ctx.lineWidth=3.4;ctx.strokeStyle="rgba(0,0,0,0.85)";
  ctx.strokeText("PORTAL — walk in",p.x,p.y-104+bob);
  ctx.fillStyle="#bfe8ff";ctx.fillText("PORTAL — walk in",p.x,p.y-104+bob);
}
const RARITY_COLORS={normal:"#e8e4da",magic:"#8f9fff",rare:"#ffe14d",unique:"#ff9a3c"};
function drawLootGround(l){
  const bob=Math.sin(G.time*3+l.phase)*3;
  shadow(l.x,l.y+4,15);
  if(l.kind==="item"){
    const c=RARITY_COLORS[l.item.rarity];
    if(l.item.rarity==="rare"||l.item.rarity==="unique"){
      const gr=ctx.createLinearGradient(l.x,l.y-150,l.x,l.y);
      gr.addColorStop(0,"rgba(255,225,120,0)");gr.addColorStop(1,l.item.rarity==="unique"?"rgba(255,154,60,0.55)":"rgba(255,225,77,0.5)");
      ctx.fillStyle=gr;ctx.fillRect(l.x-5,l.y-150,10,150);
    }
    ctx.save();ctx.translate(l.x,l.y-8+bob);
    ctx.fillStyle="#1a1409";ctx.strokeStyle=c;ctx.lineWidth=1.8;
    ctx.beginPath();ctx.arc(0,0,12,0,6.29);ctx.fill();ctx.stroke();
    ctx.font="13px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(SLOT_INFO[l.item.slot].icon,0,1);
    ctx.restore();ctx.textBaseline="alphabetic";
  }else if(l.kind==="gem"){
    const def=gemDef(l.gem),gc=GEM_COLORS[def.color].css;
    const gr=ctx.createLinearGradient(l.x,l.y-110,l.x,l.y);
    gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(1,gc+"66");
    ctx.fillStyle=gr;ctx.fillRect(l.x-4,l.y-110,8,110);
    ctx.save();ctx.translate(l.x,l.y-10+bob);ctx.rotate(Math.PI/4);
    ctx.shadowColor=gc;ctx.shadowBlur=14;
    const gg=ctx.createRadialGradient(-4,-4,1,0,0,15);
    gg.addColorStop(0,"#ffffff");gg.addColorStop(0.45,gc);gg.addColorStop(1,"rgba(0,0,0,0.65)");
    ctx.fillStyle=gg;ctx.fillRect(-9,-9,18,18);
    ctx.strokeStyle="#f0e6d0";ctx.lineWidth=1.3;ctx.strokeRect(-9,-9,18,18);
    ctx.restore();
    ctx.font="800 10px 'Alegreya Sans',sans-serif";ctx.textAlign="center";
    ctx.fillStyle="#fff";ctx.strokeStyle="rgba(0,0,0,0.85)";ctx.lineWidth=2.6;
    const letter=l.gem.kind==="skill"?"S":"+";
    ctx.strokeText(letter,l.x,l.y-6+bob);ctx.fillText(letter,l.x,l.y-6+bob);
  }else if(l.kind==="currency"){
    ctx.save();ctx.translate(l.x,l.y-8+bob);
    const gr=ctx.createRadialGradient(-4,-5,2,0,0,12);
    gr.addColorStop(0,"#fff3d0");
    gr.addColorStop(0.55,l.currency==="transmute"||l.currency==="jeweller"?"#3a7ad4"
      :l.currency==="chromatic"?"#b45ad4":"#e8b93c");
    gr.addColorStop(1,"#5c4315");
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,10,0,6.29);ctx.fill();
    ctx.strokeStyle="#ffe9b0";ctx.lineWidth=1.4;ctx.stroke();
    ctx.restore();
  }else{
    ctx.font="17px sans-serif";ctx.textAlign="center";
    ctx.fillText("🧪",l.x,l.y-4+bob);
  }
}
function drawLootLabel(l,ox,oy){
  if(l.kind!=="item"&&l.kind!=="currency"&&l.kind!=="gem")return;
  let label,color;
  if(l.kind==="item"){label=l.item.name;color=RARITY_COLORS[l.item.rarity]}
  else if(l.kind==="gem"){
    label=gemDef(l.gem).name+" · "+(l.gem.kind==="skill"?"Skill":"Support")+" Lv"+l.gem.level;
    color=GEM_COLORS[gemDef(l.gem).color].css;
  }else{label=CURRENCIES[l.currency].name;color="#ffd873"}
  ctx.font="700 13px 'Alegreya Sans',sans-serif";
  const hasSockets=l.kind==="item";
  const w=Math.max(ctx.measureText(label).width+18,hasSockets?l.item.sockets.length*17+22:0);
  const h=hasSockets?36:22;
  const bob=Math.sin(G.time*3+l.phase)*3;
  const x=l.x-w/2,y=l.y-(hasSockets?66:52)+bob;
  /* store screen rect for click detection */
  l._rect={x:x+ox,y:y+oy,w,h};
  const near=dist2(P.x,P.y,l.x,l.y)<150*150;
  ctx.fillStyle=near?"rgba(30,22,10,0.94)":"rgba(8,6,4,0.78)";
  ctx.fillRect(x,y,w,h);
  ctx.strokeStyle=color;ctx.lineWidth=near?1.8:1.1;ctx.strokeRect(x,y,w,h);
  ctx.fillStyle=color;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText(label,l.x,y+11.5);
  ctx.textBaseline="alphabetic";
  if(hasSockets){
    /* socket pips + links, readable before pickup */
    const item=l.item,n=item.sockets.length,step=17;
    let px=l.x-(n-1)*step/2;const py=y+27;
    item.sockets.forEach((s,i)=>{
      if(i>0&&item.links[i-1]){
        ctx.strokeStyle="#ffd873";ctx.lineWidth=2.4;
        ctx.beginPath();ctx.moveTo(px-step+5,py);ctx.lineTo(px-5,py);ctx.stroke();
      }
      ctx.fillStyle="#0a0705";ctx.strokeStyle=GEM_COLORS[s.color].css;ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(px,py,5.4,0,6.29);ctx.fill();ctx.stroke();
      if(s.gem){
        ctx.fillStyle=GEM_COLORS[gemDef(s.gem).color].css;
        ctx.beginPath();ctx.arc(px,py,2.8,0,6.29);ctx.fill();
      }
      px+=step;
    });
  }
}
function drawFigure(x,y,r,cloak,accent,facing,walkPhase,moving,flash,opts){
  opts=opts||{};
  const bob=moving?Math.abs(Math.sin(walkPhase))*3.4:Math.sin(G.time*2.2+(opts.seed||0))*1.2;
  const h=r*2.55;
  shadow(x,y+4,r*1.05);
  /* cloak */
  const sway=moving?Math.sin(walkPhase)*r*0.16:0;
  ctx.fillStyle=cloak;
  ctx.beginPath();
  ctx.moveTo(x-r*0.92+sway,y+2);
  ctx.quadraticCurveTo(x-r*0.98,y-h*0.55-bob,x-r*0.52,y-h*0.82-bob);
  ctx.quadraticCurveTo(x,y-h*0.94-bob,x+r*0.52,y-h*0.82-bob);
  ctx.quadraticCurveTo(x+r*0.98,y-h*0.55-bob,x+r*0.92-sway,y+2);
  ctx.quadraticCurveTo(x,y+r*0.34,x-r*0.92+sway,y+2);
  ctx.closePath();ctx.fill();
  ctx.strokeStyle="rgba(0,0,0,0.55)";ctx.lineWidth=2;ctx.stroke();
  /* trim + belt */
  ctx.strokeStyle=accent;ctx.lineWidth=2.4;
  ctx.beginPath();ctx.moveTo(x,y-h*0.84-bob);ctx.lineTo(x,y-r*0.2-bob*0.4);ctx.stroke();
  ctx.fillStyle="rgba(0,0,0,0.4)";ctx.fillRect(x-r*0.62,y-h*0.42-bob*0.6,r*1.24,r*0.2);
  ctx.fillStyle="#c8a24a";ctx.fillRect(x-3.4,y-h*0.42-bob*0.6,6.8,r*0.2);
  /* shoulders */
  ctx.fillStyle=accent;
  ctx.beginPath();ctx.ellipse(x-r*0.62,y-h*0.78-bob,r*0.34,r*0.24,-0.4,0,6.29);ctx.fill();
  ctx.beginPath();ctx.ellipse(x+r*0.62,y-h*0.78-bob,r*0.34,r*0.24,0.4,0,6.29);ctx.fill();
  /* head */
  const hy=y-h+ r*0.34-bob;
  ctx.fillStyle=opts.skin||"#d9a878";
  ctx.beginPath();ctx.arc(x,hy,r*0.42,0,6.29);ctx.fill();
  ctx.strokeStyle="rgba(0,0,0,0.4)";ctx.lineWidth=1.4;ctx.stroke();
  /* eyes toward facing */
  const ex=Math.cos(facing)*r*0.14,ey=Math.sin(facing)*r*0.08;
  ctx.fillStyle=opts.eye||"#1a1208";
  ctx.beginPath();
  ctx.arc(x-r*0.15+ex,hy+ey,Math.max(1.6,r*0.07),0,6.29);
  ctx.arc(x+r*0.15+ex,hy+ey,Math.max(1.6,r*0.07),0,6.29);
  ctx.fill();
  if(flash>0){
    ctx.globalAlpha=clamp(flash/0.12,0,1)*0.75;
    ctx.fillStyle="#ffffff";
    ctx.beginPath();ctx.ellipse(x,y-h*0.48-bob,r*0.95,h*0.52,0,0,6.29);ctx.fill();
    ctx.globalAlpha=1;
  }
  return{headY:hy,bob,h};
}

/* Realistic sprite hero: full-body cut-out anchored at the feet, flipped to
   face left/right, with a walk bob + lean, idle breathing, an attack lunge
   with a cast arc, and afterimage ghosts while dashing or leaping. */
function drawPhantom(ph){
  const sp=SPRITES[P.cls];
  shadow(ph.x,ph.y+6,24);
  ctx.save();
  ctx.globalAlpha=0.55+Math.sin(G.time*5+ph.phase)*0.12;
  ctx.shadowColor="#b48cff";ctx.shadowBlur=22;
  if(sp&&sp.ready){
    const img=sp.img,H=104,W=H*img.naturalWidth/img.naturalHeight;
    const bob=Math.sin(G.time*3.4+ph.phase)*5;
    ctx.filter="hue-rotate(38deg) saturate(1.5) brightness(1.15)";
    ctx.drawImage(img,ph.x-W*(CLASSES[P.cls].spriteAnchor||0.5),ph.y+6-bob-H,W,H);
  }else{
    drawFigure(ph.x,ph.y,17,"#3c2566","#b48cff",-Math.PI/2,ph.phase,false,0,{seed:ph.phase});
  }
  ctx.restore();
}
function drawSpritePlayer(sp){
  const c=CLASSES[P.cls],img=sp.img;
  const leapH=P.leap?Math.sin(Math.min(1,P.leap.t)*Math.PI)*86:0;
  const H=(c.spriteH||118)*(1+leapH/340);
  const W=H*img.naturalWidth/img.naturalHeight;
  const anchor=c.spriteAnchor||0.5;
  /* facing flip with hysteresis so running straight up/down doesn't flicker */
  const fx=Math.cos(P.facing);
  if(fx>0.28)P.spriteFlip=1;else if(fx<-0.28)P.spriteFlip=-1;
  const flip=P.spriteFlip||1;
  const moving=P.moving&&!P.leap;
  const bob=moving?Math.abs(Math.sin(P.walkPhase))*4.2:Math.sin(G.time*2.2)*1.5;
  const squash=moving?Math.sin(P.walkPhase*2)*0.016:Math.sin(G.time*2.2)*0.008;
  const atk=P.attackAnim>0?1-P.attackAnim/0.28:0;      /* 0 -> 1 through the swing */
  const swing=P.attackAnim>0?Math.sin(atk*Math.PI):0;  /* ease in/out */
  const lungeX=Math.cos(P.facing)*swing*8,lungeY=Math.sin(P.facing)*swing*4;
  const lean=(moving?clamp(P.vx/Math.max(1,D.speed),-1,1)*0.055+Math.sin(P.walkPhase)*0.02:0)
    +flip*swing*0.07+(P.leap?clamp(P.vx/900,-1,1)*0.12:0);
  const feetY=P.y+7;

  /* ground shadow + class-colour footing ring (stays on the floor mid-leap) */
  shadow(P.x,feetY,30*(1-leapH/260));
  ctx.save();
  ctx.globalAlpha=0.34+swing*0.4;
  ctx.strokeStyle=c.color;ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(P.x,feetY,27+swing*7,(27+swing*7)*0.36,0,0,6.29);ctx.stroke();
  ctx.restore();

  /* afterimages while dashing (velocity well past run speed) or leaping */
  if(!P.trail)P.trail=[];
  const speedNow=Math.hypot(P.vx,P.vy);
  if((P.leap||speedNow>D.speed*1.45)&&!reducedMotion){
    const last=P.trail[P.trail.length-1];
    if(!last||dist2(P.x,P.y,last.x,last.y)>15*15)
      P.trail.push({x:P.x,y:feetY-leapH-bob,flip,t:G.time});
    if(P.trail.length>12)P.trail.shift();
  }
  P.trail=P.trail.filter(g=>G.time-g.t<0.3);
  for(const g of P.trail){
    ctx.save();
    ctx.globalAlpha=0.20*(1-(G.time-g.t)/0.3);
    ctx.translate(g.x,g.y);ctx.scale(g.flip,1);
    ctx.drawImage(img,-W*anchor,-H,W,H);
    ctx.restore();
  }

  /* cast glow behind the torso while a skill fires */
  if(swing>0.05){
    ctx.save();
    ctx.globalCompositeOperation="lighter";
    const gy=feetY-leapH-bob-H*0.55;
    const gr=ctx.createRadialGradient(P.x,gy,4,P.x,gy,74);
    gr.addColorStop(0,c.color+"55");gr.addColorStop(1,c.color+"00");
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(P.x,gy,74,0,6.29);ctx.fill();
    ctx.restore();
  }

  ctx.save();
  if(P.invuln>0&&Math.floor(G.time*18)%2===0)ctx.globalAlpha=0.45;
  if(P.hurtTimer>0.18){ctx.shadowColor="rgba(255,50,30,0.95)";ctx.shadowBlur=24}
  else if(swing>0.05){ctx.shadowColor=c.color;ctx.shadowBlur=18*swing}
  ctx.filter="brightness(1.16) saturate(1.06)";
  ctx.translate(P.x+lungeX,feetY-leapH-bob+lungeY);
  ctx.rotate(lean);
  ctx.scale(flip*(1+swing*0.045-squash*0.6),1+squash+swing*0.02);
  ctx.drawImage(img,-W*anchor,-H,W,H);
  ctx.restore();

  /* weapon/cast arc sweeping through the facing direction */
  if(swing>0.05){
    ctx.save();
    ctx.globalCompositeOperation="lighter";
    ctx.globalAlpha=0.75*swing;
    ctx.strokeStyle=c.color;ctx.lineWidth=4.5;ctx.lineCap="round";
    const cy=feetY-leapH-bob-H*0.52;
    ctx.beginPath();
    ctx.arc(P.x+lungeX,cy,52,P.facing-1.15+atk*0.9,P.facing-0.15+atk*0.9);
    ctx.stroke();
    ctx.globalAlpha=0.4*swing;ctx.lineWidth=9;
    ctx.beginPath();
    ctx.arc(P.x+lungeX,cy,52,P.facing-1.0+atk*0.9,P.facing-0.3+atk*0.9);
    ctx.stroke();
    ctx.restore();
  }
}
function drawPlayer(){
  const sp=SPRITES[P.cls];
  if(sp&&sp.ready){drawSpritePlayer(sp);return}
  const c=CLASSES[P.cls];
  const leapH=P.leap?Math.sin(Math.min(1,P.leap.t)*Math.PI)*86:0;
  const invulnBlink=P.invuln>0&&Math.floor(G.time*18)%2===0;
  ctx.save();
  if(invulnBlink)ctx.globalAlpha=0.45;
  if(P.hurtTimer>0.18){ctx.shadowColor="rgba(255,50,30,0.9)";ctx.shadowBlur=22}
  const y=P.y-leapH;
  if(leapH>4)shadow(P.x,P.y+4,P.r*(1-leapH/220));
  const fig=drawFigure(P.x,y,P.r,c.cloak,c.color,P.facing,P.walkPhase,P.moving&&!P.leap,0,
    P.cls==="huntress"?{seed:2,skin:"#ecd9c8",eye:"#2a6ad4"}:{seed:2});
  /* class headgear */
  ctx.fillStyle=c.color;
  if(P.cls==="huntress"){
    const hx0=P.x,hy0=fig.headY;
    /* cursed rabbit ears: one tall and bent, one flopped */
    ctx.fillStyle="#0c0d13";ctx.strokeStyle="#39406b";ctx.lineWidth=1.6;
    ctx.beginPath();
    ctx.moveTo(hx0-7,hy0-4);
    ctx.quadraticCurveTo(hx0-17,hy0-32,hx0-28,hy0-39);
    ctx.quadraticCurveTo(hx0-15,hy0-40,hx0-8,hy0-21);
    ctx.quadraticCurveTo(hx0-3,hy0-11,hx0-1,hy0-5);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hx0+4,hy0-6);
    ctx.quadraticCurveTo(hx0+18,hy0-30,hx0+32,hy0-26);
    ctx.quadraticCurveTo(hx0+25,hy0-15,hx0+13,hy0-11);
    ctx.quadraticCurveTo(hx0+7,hy0-8,hx0+4,hy0-6);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle="#23356e";
    ctx.beginPath();
    ctx.moveTo(hx0-8,hy0-12);ctx.quadraticCurveTo(hx0-14,hy0-28,hx0-21,hy0-34);
    ctx.quadraticCurveTo(hx0-12,hy0-30,hx0-7,hy0-18);ctx.closePath();ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx0+10,hy0-13);ctx.quadraticCurveTo(hx0+18,hy0-23,hx0+26,hy0-23);
    ctx.quadraticCurveTo(hx0+19,hy0-15,hx0+12,hy0-12);ctx.closePath();ctx.fill();
    /* black bob with side-swept fringe over one eye */
    ctx.fillStyle="#101016";
    ctx.beginPath();ctx.arc(hx0,hy0-1,10.6,Math.PI*0.9,Math.PI*2.1);ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx0-10.6,hy0-3);ctx.lineTo(hx0-6.6,hy0-3);ctx.lineTo(hx0-7.4,hy0+11);ctx.lineTo(hx0-10.2,hy0+9);
    ctx.closePath();ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx0+10.6,hy0-3);ctx.lineTo(hx0+6.6,hy0-3);ctx.lineTo(hx0+7.4,hy0+11);ctx.lineTo(hx0+10.2,hy0+9);
    ctx.closePath();ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx0-10,hy0-7);ctx.lineTo(hx0+10,hy0-9);ctx.lineTo(hx0+4,hy0-1);
    ctx.lineTo(hx0-6,hy0+3.4);ctx.lineTo(hx0-10,hy0-1);
    ctx.closePath();ctx.fill();
    /* blue crystal earring — the stolen leash */
    ctx.strokeStyle="#9aa4c8";ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(hx0+10.4,hy0+4);ctx.lineTo(hx0+11.4,hy0+15);ctx.stroke();
    ctx.fillStyle="#4da3ff";ctx.shadowColor="#4da3ff";ctx.shadowBlur=9;
    [[10.8,7,2.5],[11.2,11.4,3.3],[11.5,16,2.3]].forEach(g=>{
      ctx.beginPath();ctx.arc(hx0+g[0],hy0+g[1],g[2],0,6.29);ctx.fill();
    });
    ctx.shadowBlur=0;
    /* crystal pendant */
    ctx.strokeStyle="rgba(200,208,232,0.75)";ctx.lineWidth=1.2;
    ctx.beginPath();ctx.arc(hx0,y-40-fig.bob,7,Math.PI*0.15,Math.PI*0.85);ctx.stroke();
    ctx.fillStyle="#4da3ff";ctx.shadowColor="#4da3ff";ctx.shadowBlur=10;
    ctx.beginPath();
    ctx.moveTo(hx0,y-37-fig.bob);ctx.lineTo(hx0+3.6,y-32.4-fig.bob);
    ctx.lineTo(hx0,y-27.6-fig.bob);ctx.lineTo(hx0-3.6,y-32.4-fig.bob);
    ctx.closePath();ctx.fill();ctx.shadowBlur=0;
  }else if(P.cls==="witch"){
    ctx.beginPath();
    ctx.moveTo(P.x-11,fig.headY-6);ctx.quadraticCurveTo(P.x-2,fig.headY-30,P.x+9,fig.headY-38);
    ctx.quadraticCurveTo(P.x+5,fig.headY-20,P.x+11,fig.headY-6);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.ellipse(P.x,fig.headY-6,16,4.4,0,0,6.29);ctx.fill();
  }else if(P.cls==="marauder"){
    ctx.strokeStyle="#e8dcc3";ctx.lineWidth=4.4;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(P.x-9,fig.headY-7);ctx.quadraticCurveTo(P.x-19,fig.headY-14,P.x-20,fig.headY-26);ctx.stroke();
    ctx.beginPath();ctx.moveTo(P.x+9,fig.headY-7);ctx.quadraticCurveTo(P.x+19,fig.headY-14,P.x+20,fig.headY-26);ctx.stroke();
  }else{
    ctx.beginPath();ctx.arc(P.x,fig.headY-2,11.5,Math.PI*0.95,Math.PI*2.05);ctx.fill();
    ctx.beginPath();ctx.moveTo(P.x+8,fig.headY-11);ctx.lineTo(P.x+19,fig.headY-21);ctx.lineTo(P.x+13,fig.headY-6);ctx.closePath();ctx.fill();
  }
  /* weapon toward facing */
  const swing=P.attackAnim>0?(0.28-P.attackAnim)/0.28:0;
  const wa=P.facing-0.7+swing*1.5;
  const hx=P.x+Math.cos(P.facing)*13,hy2=y-30-fig.bob+Math.sin(P.facing)*8;
  ctx.strokeStyle="#d8d2c0";ctx.lineWidth=3.6;ctx.lineCap="round";
  if(P.cls==="ranger"){
    ctx.strokeStyle="#7a5a34";ctx.lineWidth=3.2;
    ctx.beginPath();ctx.arc(hx,hy2,17,P.facing-1.25,P.facing+1.25);ctx.stroke();
    ctx.strokeStyle="rgba(232,220,195,0.8)";ctx.lineWidth=1.4;
    ctx.beginPath();
    ctx.moveTo(hx+Math.cos(P.facing-1.25)*17,hy2+Math.sin(P.facing-1.25)*17);
    ctx.lineTo(hx+Math.cos(P.facing+1.25)*17,hy2+Math.sin(P.facing+1.25)*17);ctx.stroke();
  }else if(P.cls==="witch"){
    ctx.strokeStyle="#5d4226";ctx.lineWidth=3.4;
    ctx.beginPath();ctx.moveTo(hx,hy2+12);ctx.lineTo(hx+Math.cos(wa)*26,hy2+Math.sin(wa)*26-8);ctx.stroke();
    ctx.fillStyle="#c8a0ff";ctx.shadowColor="#a06ae8";ctx.shadowBlur=13;
    ctx.beginPath();ctx.arc(hx+Math.cos(wa)*28,hy2+Math.sin(wa)*28-9,5,0,6.29);ctx.fill();
    ctx.shadowBlur=0;
  }else if(P.cls==="huntress"){
    /* soulwraith staff with a blue chaos orb in crescent prongs */
    const tx=hx+Math.cos(wa)*27,ty=hy2+Math.sin(wa)*27-9;
    ctx.strokeStyle="#2a2038";ctx.lineWidth=3.4;
    ctx.beginPath();ctx.moveTo(hx,hy2+13);ctx.lineTo(tx,ty);ctx.stroke();
    ctx.strokeStyle="#8a93b8";ctx.lineWidth=2.2;
    ctx.beginPath();ctx.arc(tx,ty,8.4,wa+0.7,wa+Math.PI*1.55);ctx.stroke();
    ctx.fillStyle="#4da3ff";ctx.shadowColor="#4da3ff";ctx.shadowBlur=15;
    ctx.beginPath();ctx.arc(tx,ty,5.4,0,6.29);ctx.fill();
    ctx.fillStyle="#eaf4ff";
    ctx.beginPath();ctx.arc(tx-1.6,ty-1.6,1.9,0,6.29);ctx.fill();
    ctx.shadowBlur=0;
  }else{
    ctx.beginPath();ctx.moveTo(hx,hy2);ctx.lineTo(hx+Math.cos(wa)*34,hy2+Math.sin(wa)*34);ctx.stroke();
    ctx.fillStyle="#8a6d2f";
    ctx.beginPath();ctx.arc(hx+Math.cos(wa)*34,hy2+Math.sin(wa)*34,4.6,0,6.29);ctx.fill();
  }
  ctx.restore();
}
/* Realistic sprite monster: full-body cut-out anchored at the feet, flipped
   to face its movement, with a type-flavoured gait (zombie shamble, wraith
   hover, brute stomp), an attack lunge/cast pulse, and a hit flash.
   Returns the drawn height so nameplates sit above the head. */
function drawSpriteEnemy(e,def,entry){
  const img=entry.img,base=ENEMY_TYPES[e.type];
  const eliteScale=e.type==="boss"?1:e.r/base.r; /* magic 1.14x, rare 1.3x */
  const H=def.spriteH*eliteScale;
  const W=H*img.naturalWidth/img.naturalHeight;
  const anchor=def.spriteAnchor||0.5;
  const speedNow=Math.hypot(e.vx,e.vy);
  const moving=speedNow>14;
  /* facing flip with hysteresis, driven by travel then by facing */
  const fx=moving?e.vx/Math.max(1,speedNow):Math.cos(e.facing);
  if(fx>0.28)e.spriteFlip=1;else if(fx<-0.28)e.spriteFlip=-1;
  const flip=e.spriteFlip||1;
  const hover=def.hover?10+Math.sin(G.time*2.6+e.seed)*5:0;
  let bob=0,sway=0;
  if(moving&&!reducedMotion){
    if(e.type==="zombie"){bob=Math.abs(Math.sin(e.walkPhase))*3;sway=Math.sin(e.walkPhase)*0.045}
    else if(e.type==="brute"||e.type==="boss"){bob=Math.abs(Math.sin(e.walkPhase*0.7))*2.4;sway=Math.sin(e.walkPhase*0.7)*0.018}
    else if(e.type==="skeleton"){bob=Math.abs(Math.sin(e.walkPhase*1.3))*2.6}
    else if(e.type==="wraith"){bob=Math.sin(e.walkPhase*0.8)*3}
    else bob=Math.abs(Math.sin(e.walkPhase))*2;
  }else if(!reducedMotion){
    bob=Math.sin(G.time*2+e.seed)*1.2; /* idle breathing */
  }
  const atk=e.atkAnim>0?Math.sin(clamp(1-e.atkAnim/0.45,0,1)*Math.PI):0;
  const lungeX=Math.cos(e.facing)*atk*(e.type==="boss"?13:9);
  const lungeY=Math.sin(e.facing)*atk*5;
  const lean=sway+flip*atk*0.06+(moving?clamp(e.vx/Math.max(1,e.speed),-1,1)*0.03:0);
  const feetY=e.y+6;

  /* ground shadow (wraiths hover, so theirs is smaller and fainter) */
  if(def.hover){
    ctx.save();ctx.globalAlpha=0.55;
    shadow(e.x,feetY+4,W*0.30);
    ctx.restore();
  }else shadow(e.x,feetY,Math.max(e.r*1.15,W*0.34));

  /* cast/attack glow behind the torso */
  if(atk>0.08&&(base.ranged||e.type==="boss"||e.type==="cultist")){
    const gc=def.glow||base.color;
    ctx.save();
    ctx.globalCompositeOperation="lighter";
    const gy=feetY-hover-bob-H*0.55,gr2=H*0.52;
    const gr=ctx.createRadialGradient(e.x,gy,4,e.x,gy,gr2);
    gr.addColorStop(0,gc+"44");gr.addColorStop(1,gc+"00");
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(e.x,gy,gr2,0,6.29);ctx.fill();
    ctx.restore();
  }

  ctx.save();
  if(e.type==="wraith")ctx.globalAlpha=0.9;
  if(e.flash>0){
    ctx.filter="brightness("+(1+clamp(e.flash/0.12,0,1)*1.5)+") saturate(0.55)";
    ctx.shadowColor="rgba(255,240,220,0.9)";ctx.shadowBlur=16;
  }else if(e.type==="boss"&&e.enraged){
    ctx.shadowColor="rgba(255,60,30,0.85)";
    ctx.shadowBlur=18+Math.sin(G.time*6)*6;
  }else if(atk>0.08){
    ctx.shadowColor=def.glow||base.color;ctx.shadowBlur=14*atk;
  }
  ctx.translate(e.x+lungeX,feetY-hover-bob+lungeY);
  ctx.rotate(lean);
  ctx.scale(flip*(1+atk*0.04),1+atk*0.02);
  ctx.drawImage(img,-W*anchor,-H,W,H);
  ctx.restore();
  return H+hover;
}
function drawEnemy(e){
  const base=ENEMY_TYPES[e.type];
  const def=enemySpriteDef(e),entry=enemySpriteEntry(e);
  const spriteReady=entry&&entry.ready;
  const eliteScale=e.type==="boss"?1:e.r/base.r;
  const figH=spriteReady?def.spriteH*eliteScale:e.r*2.55;
  const figW=spriteReady?figH*entry.img.naturalWidth/entry.img.naturalHeight:e.r*2;
  /* elite / boss aura — rarity colours stay readable under the sprite */
  if(e.elite||e.type==="boss"){
    const isRare=e.elite==="rare"||e.type==="boss";
    const ac=e.type==="boss"?"rgba(255,90,50,":isRare?"rgba(255,225,77,":"rgba(110,140,255,";
    const pulse=e.type==="boss"&&e.enraged?0.12+Math.sin(G.time*6)*0.06:0;
    const cy=e.y-figH*0.42,rad=Math.max(figW,figH)*0.62;
    const gr=ctx.createRadialGradient(e.x,cy,4,e.x,cy,rad);
    gr.addColorStop(0,ac+(0.30+pulse)+")");gr.addColorStop(1,ac+"0)");
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(e.x,cy,rad,0,6.29);ctx.fill();
    ctx.strokeStyle=ac+"0.8)";ctx.lineWidth=e.type==="boss"?2.6:2;
    ctx.beginPath();
    ctx.ellipse(e.x,e.y+6,Math.max(e.r*1.3,figW*0.42),Math.max(e.r*0.5,figW*0.16),0,0,6.29);
    ctx.stroke();
  }
  let topH;
  if(spriteReady){
    topH=drawSpriteEnemy(e,def,entry);
  }else{
    /* painted fallback until the sprite arrives (or if it fails) */
    const moving=Math.hypot(e.vx,e.vy)>14;
    const opts={seed:e.seed,skin:e.type==="skeleton"?"#e8e2d0":e.type==="zombie"?"#8aa468":e.type==="wraith"?"#cfeaf4":"#c9976b",
      eye:e.type==="boss"?"#ffcf3c":"#ff3b2a"};
    if(e.type==="wraith")ctx.globalAlpha=0.82;
    const fig=drawFigure(e.x,e.y,e.r,base.dark,base.color,e.facing,e.walkPhase,moving,e.flash,opts);
    ctx.globalAlpha=1;
    if(e.type==="cultist"||e.type==="boss"){
      ctx.fillStyle=base.color;
      ctx.beginPath();ctx.arc(e.x,fig.headY-2,e.r*0.52,Math.PI*0.92,Math.PI*2.08);ctx.fill();
      ctx.beginPath();
      ctx.moveTo(e.x-e.r*0.5,fig.headY-4);ctx.lineTo(e.x,fig.headY-e.r*1.05);ctx.lineTo(e.x+e.r*0.5,fig.headY-4);
      ctx.closePath();ctx.fill();
    }
    if(e.type==="boss"){
      ctx.strokeStyle="#e8dcc3";ctx.lineWidth=6;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(e.x-16,fig.headY-10);ctx.quadraticCurveTo(e.x-36,fig.headY-22,e.x-40,fig.headY-48);ctx.stroke();
      ctx.beginPath();ctx.moveTo(e.x+16,fig.headY-10);ctx.quadraticCurveTo(e.x+36,fig.headY-22,e.x+40,fig.headY-48);ctx.stroke();
    }
    if(e.type==="skeleton"){
      const hx=e.x+Math.cos(e.facing)*13,hy=e.y-30-fig.bob;
      ctx.strokeStyle="#7a5a34";ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(hx,hy,15,e.facing-1.2,e.facing+1.2);ctx.stroke();
    }
    if(e.type==="brute"){
      ctx.strokeStyle="#5d4226";ctx.lineWidth=6;ctx.lineCap="round";
      const hx=e.x+Math.cos(e.facing)*20,hy=e.y-44-fig.bob;
      ctx.beginPath();ctx.moveTo(hx,hy+18);ctx.lineTo(hx+Math.cos(e.facing)*38,hy+Math.sin(e.facing)*38-14);ctx.stroke();
      ctx.fillStyle="#6b6558";
      ctx.beginPath();ctx.arc(hx+Math.cos(e.facing)*40,hy+Math.sin(e.facing)*40-15,9,0,6.29);ctx.fill();
    }
    if(e.type==="zombie"){
      ctx.strokeStyle=base.color;ctx.lineWidth=6;ctx.lineCap="round";
      const reach=e.lunge>0?30:21;
      ctx.beginPath();
      ctx.moveTo(e.x-9,e.y-32-fig.bob);ctx.lineTo(e.x-9+Math.cos(e.facing)*reach,e.y-26+Math.sin(e.facing)*reach);
      ctx.moveTo(e.x+9,e.y-32-fig.bob);ctx.lineTo(e.x+9+Math.cos(e.facing)*reach,e.y-26+Math.sin(e.facing)*reach);
      ctx.stroke();
    }
    topH=fig.h;
  }
  /* status icons */
  let sx=e.x-14;
  ctx.font="12px sans-serif";ctx.textAlign="center";
  if(e.burn>0){ctx.fillText("🔥",sx,e.y-topH-12);sx+=15}
  if(e.chill>0){ctx.fillText("❄️",sx,e.y-topH-12);sx+=15}
  if(e.shock>0){ctx.fillText("⚡",sx,e.y-topH-12);sx+=15}
  if(e.wither>0){ctx.fillStyle="#b48cff";ctx.fillText("◆",sx,e.y-topH-12)}
  /* nameplate + hp bar */
  if(e.elite||e.type==="boss"){
    ctx.font="700 12.5px 'Alegreya Sans',sans-serif";
    ctx.lineWidth=3.2;ctx.strokeStyle="rgba(0,0,0,0.85)";
    const label=e.type==="boss"?e.name:(e.elite==="rare"?e.name:base.name);
    ctx.strokeText(label,e.x,e.y-topH-16);
    ctx.fillStyle=e.elite==="rare"||e.type==="boss"?"#ffe14d":"#8f9fff";
    ctx.fillText(label,e.x,e.y-topH-16);
  }
  if(e.hp<e.maxHp){
    const w=Math.max(44,Math.min(120,figW*0.8)),pct=clamp(e.hp/e.maxHp,0,1);
    ctx.fillStyle="rgba(0,0,0,0.72)";ctx.fillRect(e.x-w/2,e.y-topH-11,w,6);
    ctx.fillStyle=pct>0.45?"#c81e12":pct>0.2?"#e85a1e":"#ffcf3c";
    ctx.fillRect(e.x-w/2+1,e.y-topH-10,(w-2)*pct,4);
    ctx.strokeStyle="rgba(200,162,74,0.6)";ctx.lineWidth=1;
    ctx.strokeRect(e.x-w/2,e.y-topH-11,w,6);
  }
}
function drawProjectile(p){
  ctx.save();
  ctx.shadowColor=p.color;ctx.shadowBlur=16;
  if(p.kind==="arrow"){
    ctx.translate(p.x,p.y);ctx.rotate(p.angle||Math.atan2(p.vy,p.vx));
    ctx.strokeStyle="#e8dcc3";ctx.lineWidth=2.6;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(-13,0);ctx.lineTo(11,0);ctx.stroke();
    ctx.fillStyle="#d8d2c0";
    ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(8,-3.6);ctx.lineTo(8,3.6);ctx.closePath();ctx.fill();
    ctx.fillStyle="#c81e12";
    ctx.beginPath();ctx.moveTo(-13,0);ctx.lineTo(-18,-4);ctx.lineTo(-16,0);ctx.lineTo(-18,4);ctx.closePath();ctx.fill();
  }else{
    const gr=ctx.createRadialGradient(p.x,p.y,1,p.x,p.y,p.r*1.7);
    gr.addColorStop(0,"#ffffff");gr.addColorStop(0.35,p.color);gr.addColorStop(1,"rgba(0,0,0,0)");
    ctx.fillStyle=gr;
    ctx.beginPath();ctx.arc(p.x,p.y,p.r*1.7,0,6.29);ctx.fill();
    ctx.fillStyle="#fff8ea";
    ctx.beginPath();ctx.arc(p.x,p.y,p.r*0.42,0,6.29);ctx.fill();
  }
  ctx.restore();
}
function drawBolt(b){
  ctx.save();
  ctx.globalAlpha=clamp(b.life/0.2,0,1);
  ctx.strokeStyle=b.color||"#ffe14d";ctx.lineWidth=3;ctx.shadowColor=b.color||"#ffe14d";ctx.shadowBlur=14;
  ctx.lineCap="round";
  const seg=6;
  ctx.beginPath();ctx.moveTo(b.x1,b.y1);
  for(let i=1;i<seg;i++){
    const t=i/seg;
    ctx.lineTo(lerp(b.x1,b.x2,t)+rand(-17,17),lerp(b.y1,b.y2,t)+rand(-17,17));
  }
  ctx.lineTo(b.x2,b.y2);ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,0.9)";ctx.lineWidth=1.3;ctx.stroke();
  ctx.restore();
}
function drawMinimap(){
  const mm=$("minimap"),m=mm.getContext("2d");
  const W=mm.width,H=mm.height,sx=W/WORLD.w,sy=H/WORLD.h;
  m.fillStyle="rgba(10,8,5,0.92)";m.fillRect(0,0,W,H);
  m.fillStyle=shade(G.tint,-6);m.fillRect(6,6,W-12,H-12);
  m.fillStyle="rgba(0,0,0,0.5)";
  for(const o of G.obstacles)m.fillRect(o.x*sx-2,o.y*sy-2,4,4);
  for(const l of G.loot){
    if(l.kind!=="item")continue;
    m.fillStyle=RARITY_COLORS[l.item.rarity];
    m.fillRect(l.x*sx-2.4,l.y*sy-2.4,4.8,4.8);
  }
  for(const e of G.enemies){
    if(e.dead)continue;
    m.fillStyle=e.type==="boss"?"#ffcf3c":e.elite==="rare"?"#ffe14d":e.elite==="magic"?"#8f9fff":"#e8382a";
    m.beginPath();m.arc(e.x*sx,e.y*sy,e.type==="boss"?6:3.6,0,6.29);m.fill();
  }
  if(G.portal){
    m.strokeStyle="#8fd8ff";m.lineWidth=2.6;
    m.beginPath();m.arc(G.portal.x*sx,G.portal.y*sy,7+Math.sin(G.time*4)*2,0,6.29);m.stroke();
  }
  /* player arrow */
  m.save();m.translate(P.x*sx,P.y*sy);m.rotate(P.facing);
  m.fillStyle="#ffffff";m.strokeStyle="#c8a24a";m.lineWidth=1.6;
  m.beginPath();m.moveTo(8,0);m.lineTo(-5.4,-5);m.lineTo(-2.6,0);m.lineTo(-5.4,5);m.closePath();
  m.fill();m.stroke();m.restore();
  m.strokeStyle="rgba(200,162,74,0.5)";m.lineWidth=1.4;
  m.strokeRect(cam.x*sx,cam.y*sy,view.w*sx,view.h*sy);
}

"use strict";
/* ============================== panel ============================== */
function itemTooltip(item,hint){
  ensureSockets(item);
  let h='<div class="tName r-'+item.rarity+'">'+item.name+"</div>";
  h+='<div class="tBase">'+item.base+" · "+SLOT_INFO[item.slot].label+" · Item level "+item.ilvl+" · "+item.rarity+"</div>";
  item.lines.forEach(l=>{h+='<div class="tLine'+(l.implicit?" implicit":"")+'">'+l.t+"</div>"});
  if(item.effectText)
    h+='<div style="color:#ffcf87;font-weight:700;margin-top:7px">◆ '+item.effectText+"</div>";
  h+='<div style="margin-top:7px">'+socketPipsHTML(item)+
    '<span style="color:#a08c5f;font-size:11.5px;margin-left:7px">'+socketSummary(item)+"</span></div>";
  const socketed=item.sockets.filter(s=>s.gem);
  if(socketed.length)
    h+='<div class="tLine" style="margin-top:4px">'+socketed.map(s=>
      gemDef(s.gem).name+" ("+(s.gem.kind==="skill"?"Skill":"Support")+" Lv"+s.gem.level+")").join("<br>")+"</div>";
  if(item.flavour)h+='<div class="tFlavour">'+item.flavour+"</div>";
  if(hint)h+='<div class="tHint">'+hint+"</div>";
  return h;
}
function gemTooltip(gem,hint){
  const def=gemDef(gem);
  let h='<div class="tName" style="color:'+GEM_COLORS[def.color].css+'">'+def.name+"</div>"+
    '<div class="tBase">'+(gem.kind==="skill"?"Skill gem":"Support gem")+" · "+
    GEM_COLORS[def.color].label+" · Level "+gem.level+"</div>"+
    "<div>"+def.desc+"</div>";
  if(gem.kind==="skill")
    h+='<div class="tHint">Socket into equipped gear, then assign it to a skill-bar slot in the Gems tab. Supports in the same linked group modify it.</div>';
  else
    h+='<div class="tHint">Supports a skill gem in the same linked socket group ('+
      def.req.join(" / ")+" skills).</div>";
  if(hint)h+='<div class="tHint">'+hint+"</div>";
  return h;
}
function showTooltip(html,ev){
  const t=$("tooltip");t.innerHTML=html;t.style.display="block";
  if(ev)moveTooltip(ev);
}
function moveTooltip(ev){
  const t=$("tooltip");
  if(t.style.display==="none")return;
  const w=262,h=t.offsetHeight||180;
  let x=ev.clientX+18,y=ev.clientY+14;
  if(x+w>innerWidth-8)x=ev.clientX-w-14;
  if(y+h>innerHeight-8)y=innerHeight-h-10;
  t.style.left=Math.max(6,x)+"px";t.style.top=Math.max(6,y)+"px";
}
function hideTooltip(){$("tooltip").style.display="none"}
function bindItemHover(el,item,hint){
  el.addEventListener("mouseenter",ev=>showTooltip(itemTooltip(item,hint),ev));
  el.addEventListener("mousemove",moveTooltip);
  el.addEventListener("mouseleave",hideTooltip);
  el.addEventListener("focus",()=>{
    const r=el.getBoundingClientRect();
    showTooltip(itemTooltip(item,hint),{clientX:r.left,clientY:r.bottom});
  });
  el.addEventListener("blur",hideTooltip);
}
function syncMenu(){document.body.classList.toggle("menu",G.panelOpen||G.paused||G.helpOpen)}
function openPanel(tab){
  G.panelTab=tab||G.panelTab;
  G.panelOpen=true;syncMenu();
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===G.panelTab));
  renderPanel();
  $("panel").classList.add("open");
}
function closePanel(){
  G.panelOpen=false;syncMenu();
  $("panel").classList.remove("open");
  hideTooltip();
}
function togglePanel(tab){
  if(G.panelOpen&&G.panelTab===tab)closePanel();
  else openPanel(tab);
}
function renderPanel(){
  const body=$("panelBody");
  if(G.panelTab==="inv")renderInventory(body);
  else if(G.panelTab==="gems")renderGems(body);
  else if(G.panelTab==="tree")renderTree(body);
  else renderCharacter(body);
}
function renderInventory(body){
  let h='<div class="currencyRow">';
  for(const k in CURRENCIES)
    h+='<div class="currency"><span class="orbIcon" style="background:'+CURRENCIES[k].color+'"></span>'+CURRENCIES[k].name+" × "+P.currency[k]+"</div>";
  h+="</div>";
  h+='<h3 class="secHead">EQUIPPED</h3><div id="equipGrid">';
  for(const slot in SLOT_INFO){
    const it=P.equipment[slot];
    h+='<button class="equipSlot '+(it?"b-"+it.rarity:"empty")+'" data-equip="'+slot+'">'+
      '<span class="slotLab">'+SLOT_INFO[slot].icon+" "+SLOT_INFO[slot].label.toUpperCase()+"</span>"+
      '<span class="slotItem '+(it?"r-"+it.rarity:"")+'">'+(it?it.name:"Empty")+"</span>"+
      (it?socketPipsHTML(it):"")+"</button>";
  }
  h+="</div>";
  h+='<h3 class="secHead">INVENTORY — '+P.inventory.length+" / 24</h3>";
  if(P.inventory.length===0)
    h+='<p class="panelNote">Nothing here yet. Slay monsters, click the loot they drop (or press G), and it lands in this grid. Rare and unique items announce themselves with a beam of light.</p>';
  else{
    h+='<div id="invGrid">';
    P.inventory.forEach((it,i)=>{
      h+='<button class="invCell b-'+it.rarity+'" data-inv="'+i+'">'+
        '<span class="cellIcon">'+SLOT_INFO[it.slot].icon+"</span>"+
        '<span class="cellName r-'+it.rarity+'">'+it.name+"</span>"+
        '<span class="cellMeta">'+SLOT_INFO[it.slot].label+" · ilvl "+it.ilvl+" · "+socketSummary(it)+"</span>"+
        socketPipsHTML(it)+"</button>";
    });
    h+="</div>";
  }
  h+='<p class="panelNote" style="margin-top:14px">Click an item to equip it. Click equipped gear to take it off. <b>Shift-click</b> an inventory item to discard it (socketed gems return to your pouch). Coloured circles are <b>sockets</b> — gold bars are links. Open the <b>Gems</b> tab (K) to socket skill and support gems.</p>';
  body.innerHTML=h;
  body.querySelectorAll("[data-equip]").forEach(el=>{
    const slot=el.dataset.equip,it=P.equipment[slot];
    if(it)bindItemHover(el,it,"Click to unequip");
    el.addEventListener("click",()=>{if(it)unequip(slot)});
  });
  body.querySelectorAll("[data-inv]").forEach(el=>{
    const i=+el.dataset.inv,it=P.inventory[i];
    bindItemHover(el,it,"Click to equip · Shift-click to discard");
    el.addEventListener("click",ev=>{
      if(ev.shiftKey){
        ensureSockets(it);
        it.sockets.forEach(s2=>{if(s2.gem){P.gems.push(s2.gem);s2.gem=null}});
        P.inventory.splice(i,1);hideTooltip();renderPanel();
        toast("Discarded "+it.name,"normal");
      }else equipItem(i);
    });
  });
}
function equipItem(i){
  const it=P.inventory[i];if(!it)return;
  const old=P.equipment[it.slot];
  P.equipment[it.slot]=it;
  P.inventory.splice(i,1);
  if(old)P.inventory.push(old);
  recalc();sfx("equip");hideTooltip();buildSkillBar();renderPanel();updateHUD();
  toast("Equipped "+it.name,it.rarity);
}
function unequip(slot){
  const it=P.equipment[slot];if(!it)return;
  if(P.inventory.length>=24){toast("Inventory full","normal");sfx("deny");return}
  P.inventory.push(it);delete P.equipment[slot];
  recalc();sfx("equip");hideTooltip();buildSkillBar();renderPanel();updateHUD();
}
/* ============================== gems panel ============================== */
function gemItemRef(ref){
  if(!ref)return null;
  if(ref.where==="equip")return P.equipment[ref.slot]||null;
  return P.inventory[ref.index]||null;
}
function refreshAfterGemChange(){
  buildSkillBar();updateHUD();
  if(G.panelOpen)renderPanel();
}
function canSocket(gem,socket){
  return socket.color==="white"||socket.color===gemDef(gem).color;
}
function trySocketGem(gemUid,ref){
  const item=gemItemRef(ref);
  if(!item)return;
  ensureSockets(item);
  const gi=P.gems.findIndex(g=>g.uid===gemUid);
  if(gi<0)return;
  const gem=P.gems[gi],socket=item.sockets[ref.idx];
  if(!canSocket(gem,socket)){
    sfx("deny");
    toast(gemDef(gem).name+" is a "+GEM_COLORS[gemDef(gem).color].label+
      " gem — it needs a "+GEM_COLORS[gemDef(gem).color].label+" or White socket","normal");
    return;
  }
  const old=socket.gem;
  socket.gem=gem;
  P.gems.splice(gi,1);
  if(old)P.gems.push(old);
  G.gemUI.gemUid=null;
  G.gemUI.socket=ref;
  sfx("equip");
  toast("Socketed "+gemDef(gem).name+" into "+item.name,"magic");
  /* auto-assign a freshly socketed skill gem to its natural bar slot,
     unless another gem already holds that slot */
  if(gem.kind==="skill"&&ref.where==="equip"){
    const pref=SKILL_GEMS[gem.defId].pref;
    if(!P.skillAssign[pref]||!findGemSetup(P.skillAssign[pref])){
      P.skillAssign[pref]=gem.uid;
      toast(gemDef(gem).name+" assigned to "+SKILLS[pref].key,"magic");
    }
  }
  refreshAfterGemChange();
}
function removeSocketedGem(ref){
  const item=gemItemRef(ref);
  if(!item)return;
  ensureSockets(item);
  const gem=item.sockets[ref.idx].gem;
  if(!gem)return;
  if(P.gems.length>=36){toast("Gem pouch full","normal");sfx("deny");return}
  item.sockets[ref.idx].gem=null;
  P.gems.push(gem);
  sfx("equip");
  toast("Removed "+gemDef(gem).name+" to your gem pouch","normal");
  refreshAfterGemChange();
}
function assignGemToSlot(gemUid,slotId){
  /* a gem can only sit on one bar slot */
  for(const k in P.skillAssign)if(P.skillAssign[k]===gemUid)delete P.skillAssign[k];
  P.skillAssign[slotId]=gemUid;
  sfx("equip");
  const setup=findGemSetup(gemUid);
  toast((setup?gemDef(setup.gem).name:"Skill")+" assigned to "+SKILLS[slotId].key,"magic");
  refreshAfterGemChange();
}
function craftSockets(ref,kind){
  const item=gemItemRef(ref);
  if(!item)return;
  ensureSockets(item);
  if(P.currency[kind]<=0){
    sfx("deny");
    toast("You need a "+CURRENCIES[kind].name+" — they drop from monsters","normal");
    return;
  }
  P.currency[kind]--;
  if(kind==="chromatic"){
    const bias=SLOT_COLOR_BIAS[item.slot]||["red","green","blue"];
    item.sockets.forEach(s=>{
      if(s.gem)return; /* socketed gems keep their colour */
      s.color=Math.random()<0.08?"white":bias[Math.floor(Math.random()*bias.length)];
    });
    toast("Socket colours reforged on "+item.name,"magic");
  }else if(kind==="jeweller"){
    const max=SLOT_MAX_SOCKETS[item.slot]||2;
    const sock=rollSockets(item.slot,item.rarity,item.ilvl);
    /* keep already-socketed gems if they still fit */
    const kept=item.sockets.filter(s=>s.gem).map(s=>s.gem);
    item.sockets=sock.sockets;item.links=sock.links;
    kept.forEach(gem=>{
      const target=item.sockets.find(s=>!s.gem&&canSocket(gem,s));
      if(target)target.gem=gem;else P.gems.push(gem);
    });
    toast(item.name+" now has "+socketSummary(item),"magic");
  }else if(kind==="fusing"){
    const chance=item.rarity==="unique"?0.8:item.rarity==="rare"?0.68:0.55;
    item.links=item.links.map(()=>Math.random()<chance);
    toast(item.name+" links reforged — "+socketSummary(item),"magic");
  }
  sfx("coin");
  refreshAfterGemChange();
}
function gemCardHTML(item,ref,equipped){
  ensureSockets(item);
  let h='<div class="gemItemCard '+(equipped?"b-"+item.rarity:"")+'">';
  h+='<div class="giHead"><span class="giName r-'+item.rarity+'">'+item.name+"</span>"+
    '<span class="giMeta">'+SLOT_INFO[item.slot].label+" · "+socketSummary(item)+
    (equipped?" · EQUIPPED":"")+"</span></div>";
  h+='<div class="bigSockets">';
  item.sockets.forEach((s,i)=>{
    if(i>0)h+=item.links[i-1]?'<span class="bigLink"></span>':'<span class="bigGap"></span>';
    const sel=G.gemUI.socket&&G.gemUI.socket.where===ref.where&&
      G.gemUI.socket.slot===ref.slot&&G.gemUI.socket.index===ref.index&&G.gemUI.socket.idx===i;
    let compat=false;
    if(G.gemUI.gemUid){
      const g=P.gems.find(x=>x.uid===G.gemUI.gemUid);
      compat=g&&canSocket(g,s);
    }
    h+='<button class="bigSocket '+s.color+(sel?" selected":"")+(compat?" compat":"")+
      '" data-socket="'+ref.where+":"+(ref.slot||ref.index)+":"+i+'"'+
      ' aria-label="'+GEM_COLORS[s.color].label+" socket"+(s.gem?" with "+gemDef(s.gem).name:" (empty)")+'">'+
      (s.gem?'<span class="gemIn" style="--gem:'+GEM_COLORS[gemDef(s.gem).color].css+'"><span>'+
        (s.gem.kind==="skill"?"S":"+")+"</span></span>":"")+"</button>";
  });
  h+="</div>";
  const names=item.sockets.map((s,i)=>{
    if(!s.gem)return null;
    const def=gemDef(s.gem);
    let extra="";
    if(s.gem.kind==="skill"){
      const sup=supportsFor(item,i);
      if(sup.active.length)extra=" ← "+sup.active.map(g=>SUPPORT_GEMS[g.defId].short).join(", ");
      if(sup.inactive.length)extra+=" (inactive: "+sup.inactive.map(g=>SUPPORT_GEMS[g.defId].short).join(", ")+")";
    }
    return "<b>"+def.name+"</b> "+(s.gem.kind==="skill"?"Skill":"Support")+" Lv"+s.gem.level+extra;
  }).filter(Boolean);
  if(names.length)h+='<div class="socketedNames">'+names.join("<br>")+"</div>";
  h+='<div class="craftRow">'+
    '<button class="btn small ghost" data-craft="chromatic:'+ref.where+":"+(ref.slot||ref.index)+'">Chromatic ×'+P.currency.chromatic+" (colours)</button>"+
    '<button class="btn small ghost" data-craft="jeweller:'+ref.where+":"+(ref.slot||ref.index)+'">Jeweller\'s ×'+P.currency.jeweller+" (sockets)</button>"+
    '<button class="btn small ghost" data-craft="fusing:'+ref.where+":"+(ref.slot||ref.index)+'">Fusing ×'+P.currency.fusing+" (links)</button></div>";
  h+="</div>";
  return h;
}
function renderGems(body){
  let h='<p class="panelNote" style="margin-top:0">Socket <b style="color:#8fc3ff">skill gems</b> into equipped gear to gain their skill, then assign them to your skill bar. <b style="color:#ffd873">Support gems</b> modify a skill gem in the same <b>linked</b> socket group (gold bars). Gem colour must match the socket — white sockets accept anything. Tap a gem, then a socket. Tap a socketed gem to remove or reassign it.</p>';
  /* skill bar assignment */
  h+='<h3 class="secHead">SKILL BAR</h3><div class="assignRow">';
  SKILL_ORDER.forEach(id=>{
    const sk=effectiveSkill(id);
    h+='<div class="assignCell'+(sk.isGem?" gemmed":"")+'"><div class="aKey">'+sk.key+"</div>"+
      '<div class="aName">'+sk.name+"</div>"+
      '<div class="aSrc">'+(sk.isGem?"Skill gem"+(sk.supports.length?" + "+sk.supports.length+" support"+(sk.supports.length>1?"s":""):""):"Class skill")+"</div></div>";
  });
  h+="</div>";
  /* selection info + actions */
  h+='<div id="gemInfo"></div><div class="gemActions" id="gemActions"></div>';
  /* equipped gear */
  h+='<h3 class="secHead">EQUIPPED GEAR — SOCKETS</h3>';
  let anyEquip=false;
  for(const slot in SLOT_INFO){
    const item=P.equipment[slot];
    if(!item)continue;
    anyEquip=true;
    h+=gemCardHTML(item,{where:"equip",slot},true);
  }
  if(!anyEquip)h+='<p class="panelNote">Nothing equipped. Equip gear from the Inventory tab first.</p>';
  /* inventory gear */
  const invWithSockets=P.inventory.map((it,i)=>({it,i}));
  if(invWithSockets.length){
    h+='<h3 class="secHead">INVENTORY GEAR — SOCKETS</h3>';
    invWithSockets.forEach(({it,i})=>{h+=gemCardHTML(it,{where:"inv",index:i},false)});
  }
  /* gem pouch */
  h+='<h3 class="secHead">GEM POUCH — '+P.gems.length+" / 36</h3>";
  if(P.gems.length===0)
    h+='<p class="panelNote">No loose gems. Gems drop from elites and bosses — bosses always drop a skill and a support gem.</p>';
  else{
    h+='<div id="gemGrid">';
    P.gems.forEach(gem=>{
      const def=gemDef(gem);
      h+='<button class="gemCell'+(G.gemUI.gemUid===gem.uid?" selected":"")+'" data-gem="'+gem.uid+'">'+
        '<span class="gemIcon" style="--gem:'+GEM_COLORS[def.color].css+'"><span>'+
        (gem.kind==="skill"?"S":"+")+"</span></span>"+
        '<span class="gemName">'+def.name+"</span>"+
        '<span class="gemMeta '+(gem.kind==="skill"?"gemKindSkill":"gemKindSupport")+'">'+
        (gem.kind==="skill"?"Skill":"Support")+" · "+GEM_COLORS[def.color].label+" · Lv"+gem.level+"</span></button>";
    });
    h+="</div>";
  }
  body.innerHTML=h;

  /* info + actions for current selection */
  const info=$("gemInfo"),actions=$("gemActions");
  const selGem=G.gemUI.gemUid?P.gems.find(g=>g.uid===G.gemUI.gemUid):null;
  const selRef=G.gemUI.socket;
  const selItem=selRef?gemItemRef(selRef):null;
  const selSocket=selItem?selItem.sockets[selRef.idx]:null;
  if(selGem){
    info.innerHTML="<b>"+gemDef(selGem).name+"</b> — "+gemDef(selGem).desc+
      "<br><span style='color:#8d7a52'>Now tap a glowing compatible socket to socket it (replacing any gem there).</span>";
    actions.innerHTML='<button class="btn small ghost" id="gemDiscard">Discard gem</button>';
    $("gemDiscard").addEventListener("click",()=>{
      P.gems=P.gems.filter(g=>g.uid!==selGem.uid);
      G.gemUI.gemUid=null;hideTooltip();renderPanel();
      toast("Discarded "+gemDef(selGem).name,"normal");
    });
  }else if(selSocket){
    if(selSocket.gem){
      const gem=selSocket.gem,def=gemDef(gem);
      let extra="";
      if(gem.kind==="skill"&&selRef.where==="equip"){
        const sk=effectiveSkill(SKILL_ORDER.find(id=>P.skillAssign[id]===gem.uid)||SKILL_GEMS[gem.defId].pref);
        const assigned=SKILL_ORDER.find(id=>P.skillAssign[id]===gem.uid);
        extra="<br>"+(assigned?"On your skill bar at <b>"+SKILLS[assigned].key+"</b>.":"Not on your skill bar yet — assign it below.")+
          (sk.isGem&&sk.source&&sk.source.gem.uid===gem.uid?"<br>"+skillStatsLines(sk).join(" · "):"");
      }else if(gem.kind==="skill"){
        extra="<br><span style='color:#8d7a52'>Equip this item to use the skill.</span>";
      }
      info.innerHTML="<b>"+def.name+"</b> ("+(gem.kind==="skill"?"Skill":"Support")+" Lv"+gem.level+") — "+def.desc+extra;
      let ah='<button class="btn small" id="gemRemove">Remove to pouch</button>';
      if(gem.kind==="skill"&&selRef.where==="equip"){
        SKILL_ORDER.forEach(id=>{
          ah+='<button class="btn small ghost" data-assign="'+id+'">Assign '+SKILLS[id].key+"</button>";
        });
        const assigned=SKILL_ORDER.find(id=>P.skillAssign[id]===gem.uid);
        if(assigned)ah+='<button class="btn small ghost" id="gemUnassign">Restore class skill</button>';
      }
      actions.innerHTML=ah;
      $("gemRemove").addEventListener("click",()=>removeSocketedGem(selRef));
      actions.querySelectorAll("[data-assign]").forEach(b=>
        b.addEventListener("click",()=>assignGemToSlot(gem.uid,b.dataset.assign)));
      const un=$("gemUnassign");
      if(un)un.addEventListener("click",()=>{
        for(const k in P.skillAssign)if(P.skillAssign[k]===gem.uid)delete P.skillAssign[k];
        sfx("equip");refreshAfterGemChange();
      });
    }else{
      info.innerHTML="<b>"+GEM_COLORS[selSocket.color].label+" socket</b> in "+selItem.name+
        " — empty.<br><span style='color:#8d7a52'>Tap a gem in your pouch below to socket it here.</span>";
      actions.innerHTML="";
    }
  }else{
    info.innerHTML="Your weapon starts with <b>Fireball</b> supported by <b>Increased Area of Effect</b> and <b>Greater Multiple Projectiles</b> — press <b>Q</b> to see three big fireballs. Try swapping in Fork, Chain, Slower Projectiles or Concentrated Effect from your pouch and watch the skill change.";
    actions.innerHTML="";
  }

  /* socket clicks */
  body.querySelectorAll("[data-socket]").forEach(el=>{
    el.addEventListener("click",()=>{
      const[where,key,idxStr]=el.dataset.socket.split(":");
      const ref=where==="equip"?{where,slot:key,idx:+idxStr}:{where,index:+key,idx:+idxStr};
      hideTooltip();
      if(G.gemUI.gemUid){trySocketGem(G.gemUI.gemUid,ref);return}
      const cur=G.gemUI.socket;
      if(cur&&cur.where===ref.where&&cur.slot===ref.slot&&cur.index===ref.index&&cur.idx===ref.idx)
        G.gemUI.socket=null;
      else G.gemUI.socket=ref;
      sfx("equip");renderPanel();
    });
    const[where,key,idxStr]=el.dataset.socket.split(":");
    const ref=where==="equip"?{where,slot:key,idx:+idxStr}:{where,index:+key,idx:+idxStr};
    const item=gemItemRef(ref);
    const sock=item&&item.sockets[ref.idx];
    if(sock&&sock.gem){
      el.addEventListener("mouseenter",ev=>showTooltip(gemTooltip(sock.gem,"Click to remove or reassign"),ev));
      el.addEventListener("mousemove",moveTooltip);
      el.addEventListener("mouseleave",hideTooltip);
    }
  });
  /* pouch gem clicks */
  body.querySelectorAll("[data-gem]").forEach(el=>{
    const uid=+el.dataset.gem;
    const gem=P.gems.find(g=>g.uid===uid);
    if(!gem)return;
    el.addEventListener("mouseenter",ev=>showTooltip(gemTooltip(gem,"Click to select, then tap a socket"),ev));
    el.addEventListener("mousemove",moveTooltip);
    el.addEventListener("mouseleave",hideTooltip);
    el.addEventListener("click",()=>{
      hideTooltip();
      if(G.gemUI.socket&&G.gemUI.gemUid!==uid){
        trySocketGem(uid,G.gemUI.socket);
        return;
      }
      G.gemUI.gemUid=G.gemUI.gemUid===uid?null:uid;
      if(G.gemUI.gemUid)G.gemUI.socket=null;
      sfx("equip");renderPanel();
    });
  });
  /* crafting orbs */
  body.querySelectorAll("[data-craft]").forEach(el=>{
    el.addEventListener("click",()=>{
      const[kind,where,key]=el.dataset.craft.split(":");
      const ref=where==="equip"?{where,slot:key}:{where,index:+key};
      craftSockets(ref,kind);
    });
  });
}
function renderTree(body){
  let h='<p class="panelNote" style="margin-top:0">Passive points available: <b style="color:#ffd873;font-size:16px">'+P.passivePoints+"</b>"+
    " · Allocated: "+(P.allocated.size-1)+" nodes. Click a glowing node adjacent to your path to allocate it. Keystones (diamonds) reshape your build.</p>";
  h+='<div id="treeWrap"><svg id="treeSvg" viewBox="0 0 100 100" preserveAspectRatio="none">';
  PASSIVES.forEach(n=>{
    if(!n.parent)return;
    const p=PASSIVE_BY_ID[n.parent];
    const lit=P.allocated.has(n.id)&&P.allocated.has(n.parent);
    h+='<line x1="'+p.x+'" y1="'+p.y+'" x2="'+n.x+'" y2="'+n.y+'" stroke="'+(lit?"#ffd873":"#4a3a1c")+'" stroke-width="'+(lit?0.9:0.55)+'"/>';
  });
  h+="</svg>";
  PASSIVES.forEach(n=>{
    const alloc=P.allocated.has(n.id);
    const avail=!alloc&&n.parent&&P.allocated.has(n.parent)&&P.passivePoints>0;
    h+='<button class="pnode'+(n.big?" big":"")+(alloc?" allocated":"")+(avail?" available":"")+
      '" data-node="'+n.id+'" style="left:'+n.x+"%;top:"+n.y+'%" aria-label="'+n.name+'"><span>'+n.icon+"</span></button>";
  });
  h+="</div>";
  h+='<div id="nodeInfo">Hover or tap a node to read it. Your path starts at <b>Exile\'s Resolve</b> in the centre — north for life and armour, east for fire and crits, west for mana and cast speed, south for lightning and speed.</div>';
  h+='<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">'+
    '<button class="btn small ghost" id="refundBtn">Refund all ('+P.currency.regret+' Orb of Regret)</button>'+
    '<span class="panelNote">Refunding returns every point.</span></div>';
  body.innerHTML=h;
  const info=$("nodeInfo");
  const describe=n=>{
    const alloc=P.allocated.has(n.id);
    const avail=!alloc&&n.parent&&P.allocated.has(n.parent);
    info.innerHTML="<b>"+n.name+"</b>"+(n.big?" · Keystone":"")+"<br>"+n.desc+
      "<br><span style='color:#8d7a52'>"+(alloc?"Allocated":avail?(P.passivePoints>0?"Click to allocate (1 point)":"No points available — level up!"):"Allocate a connected node first")+"</span>";
  };
  body.querySelectorAll("[data-node]").forEach(el=>{
    const n=PASSIVE_BY_ID[el.dataset.node];
    el.addEventListener("mouseenter",()=>describe(n));
    el.addEventListener("focus",()=>describe(n));
    el.addEventListener("click",()=>{
      describe(n);
      if(n.id==="root"||P.allocated.has(n.id))return;
      if(!P.allocated.has(n.parent)){sfx("deny");return}
      if(P.passivePoints<=0){sfx("deny");toast("No passive points — level up to earn more","normal");return}
      P.passivePoints--;P.allocated.add(n.id);
      recalc();sfx("level");updatePassiveBadge();updateHUD();
      renderTree(body);
      const info2=$("nodeInfo");
      if(info2)info2.innerHTML="<b>"+n.name+"</b> allocated.<br>"+n.desc;
    });
  });
  $("refundBtn").addEventListener("click",()=>{
    if(P.allocated.size<=1){toast("Nothing to refund","normal");return}
    if(P.currency.regret<=0){toast("You need an Orb of Regret — bosses drop currency","normal");sfx("deny");return}
    P.currency.regret--;
    P.passivePoints+=P.allocated.size-1;
    P.allocated=new Set(["root"]);
    recalc();sfx("portal");updatePassiveBadge();updateHUD();renderTree(body);
    toast("Passive tree refunded","magic");
  });
}
function renderCharacter(body){
  const c=CLASSES[P.cls];
  const basicSk=effectiveSkill("basic");
  const dps=skillDamage(basicSk.mult)*(basicSk.projCount||1)/effectiveCd(basicSk);
  const rows=[
    ["Class",c.name],["Level",P.level],["Experience",fmt(P.xp)+" / "+fmt(P.xpNext)],
    ["Life",fmt(Math.ceil(P.hp))+" / "+fmt(D.maxHp)],
    ["Mana",fmt(Math.floor(P.mana))+" / "+fmt(D.maxMana)],
    [basicSk.name+" damage","≈ "+fmt(skillDamage(basicSk.mult))+(basicSk.projCount>1?" × "+basicSk.projCount+" projectiles":" per hit")],
    ["Energy shield",fmt(Math.ceil(P.shield))],
    ["Estimated DPS","≈ "+fmt(dps)],
    ["Increased damage",D.incDamage+"%"],
    ["Critical strike chance",D.critChance+"%"],
    ["Critical strike multiplier",D.critMult+"%"],
    ["Armour",fmt(D.armor)+"  ("+Math.round(armorReduction()*100)+"% physical reduction)"],
    ["Fire resistance",D.fireRes+"%"],["Cold resistance",D.coldRes+"%"],["Lightning resistance",D.lightRes+"%"],
    ["Movement speed",fmt(D.speed)],
    ["Cast speed bonus",D.castSpeed+"%"],
    ["Life regeneration",D.regen.toFixed(1)+" /s"],
    ["Mana regeneration",D.manaRegen.toFixed(1)+" /s"]
  ];
  if(c.trait)rows.splice(1,0,["Class trait",c.trait]);
  let h='<h3 class="secHead">'+c.icon+" "+c.name.toUpperCase()+(c.epithet?" · "+c.epithet:"")+" — LEVEL "+P.level+"</h3>";
  h+='<table class="statTable">'+rows.map(r=>"<tr><td>"+r[0]+"</td><td>"+r[1]+"</td></tr>").join("")+"</table>";
  h+='<h3 class="secHead">THE RUN SO FAR</h3><table class="statTable">'+
    [["Zone reached",G.zone],["Zones cleared",G.zonesCleared],["Monsters slain",fmt(G.kills)],
     ["Items looted",G.lootFound],["Passive points unspent",P.passivePoints],
     ["Time survived",Math.floor(G.time/60)+":"+String(Math.floor(G.time%60)).padStart(2,"0")]]
     .map(r=>"<tr><td>"+r[0]+"</td><td>"+r[1]+"</td></tr>").join("")+"</table>";
  /* active gem skills + legendary effects */
  const gemSkills=SKILL_ORDER.map(id=>({id,sk:effectiveSkill(id)})).filter(x=>x.sk.isGem);
  if(gemSkills.length){
    h+='<h3 class="secHead">GEM SKILLS ON YOUR BAR</h3>';
    gemSkills.forEach(({id,sk})=>{
      h+='<p class="panelNote"><b style="color:#8fc3ff">'+sk.key+" · "+sk.name+"</b> (Lv"+(sk.gemLevel||1)+
        (sk.supports.length?", supported by "+sk.supports.map(g=>SUPPORT_GEMS[g.defId].name).join(", "):"")+
        ")<br>"+skillStatsLines(sk).join(" · ")+" · "+sk.mana+" mana · "+effectiveCd(sk).toFixed(2)+"s cooldown</p>";
    });
  }
  const legendaries=Object.values(P.equipment).filter(it=>it&&it.effectText);
  if(legendaries.length){
    h+='<h3 class="secHead">LEGENDARY EFFECTS</h3>';
    legendaries.forEach(it=>{
      h+='<p class="panelNote"><b style="color:#ff9a3c">'+it.name+"</b> — "+it.effectText+"</p>";
    });
  }
  h+='<p class="panelNote" style="margin-top:14px">Resistances cap at 75%. Armour softens physical hits but does nothing against elemental damage — stack the matching resistance before boss zones.</p>';
  body.innerHTML=h;
}

/* ============================== game flow ============================== */
function resetRun(cls){
  P.cls=cls;
  P.level=1;P.xp=0;P.xpNext=xpForLevel(1);
  P.passivePoints=1;P.allocated=new Set(["root"]);
  P.equipment={weapon:starterItem("weapon"),body:starterItem("body")};
  P.inventory=[genItem(1,0,"unique","wanderlust"),genItem(1,0)];
  /* starter gem kit: Fireball + two supports already socketed and on Q,
     plus a pouch of gems to swap in immediately */
  const fireballGem=makeGem("skill","fireball",1);
  P.equipment.weapon.sockets[0].gem=fireballGem;
  P.equipment.weapon.sockets[1].gem=makeGem("support","incAoe",1);
  P.equipment.weapon.sockets[2].gem=makeGem("support","gmp",1);
  P.skillAssign={fireball:fireballGem.uid};
  P.gems=[
    makeGem("skill","arc",1),makeGem("skill","frostNova",1),
    makeGem("skill","leapSlam",1),makeGem("skill","iceSpear",1),
    makeGem("support","fork",1),makeGem("support","chainSup",1),
    makeGem("support","fasterCasting",1),makeGem("support","concEffect",1),
    makeGem("support","slowerProj",1),makeGem("support","addedFire",1),
    makeGem("support","reducedMana",1),makeGem("support","secondWind",1)
  ];
  G.gemUI={gemUid:null,socket:null};
  P.currency={chaos:0,alchemy:0,transmute:0,regret:1,chromatic:3,jeweller:2,fusing:2};
  buildSkillBar();refreshControls();
  P.cds={};P.flasks={hp:{charges:3,max:3},mp:{charges:3,max:3}};
  P.invuln=0;P.leap=null;P.moveTarget=null;P.pendingLoot=null;P.dashCd=0;P.regenBuff=0;
  P.shield=0;P.shieldCd=0;P.counterCd=0;P.phantomCd=0;P.trapTimer=0;P.trailTimer=0;
  P.deathSaveUsed=false;P.killSpeedTimer=0;P.orbitAngle=0;
  G.trails=[];G.traps=[];G.phantoms=[];
  G.kills=0;G.lootFound=0;G.zonesCleared=0;G.time=0;G.dead=false;G.particles=[];G.floaters=[];
  recalc(false);
  P.hp=D.maxHp;P.mana=D.maxMana;
  cam.x=clamp(P.x-view.w/2,0,Math.max(0,WORLD.w-view.w));
  cam.y=WORLD.h-view.h;
  genZone(1);
  cam.x=clamp(P.x-view.w/2,0,Math.max(0,WORLD.w-view.w));
  cam.y=clamp(P.y-view.h/2,0,Math.max(0,WORLD.h-view.h));
  updatePassiveBadge();updateHUD();
}
function startGame(){
  initAudio();
  if(audioCtx&&audioCtx.state==="suspended")audioCtx.resume();
  G.started=true;
  resetRun(G.selectedClass);
  G.running=true;G.paused=false;
  $("startScreen").classList.add("hidden");
  $("deathScreen").classList.add("hidden");
  $("pauseScreen").classList.add("hidden");
  $("hud").classList.remove("hidden");
  document.body.classList.add("playing");
  closePanel();
  const isTouch=document.body.classList.contains("touch");
  toast(isTouch?"Thumbstick to move · hold ATK to attack":"WASD to move · hold Left Click to attack","normal");
  setTimeout(()=>{if(G.running)toast("Your weapon holds a supported Fireball gem — press Q. Open Gems (K) to swap supports","magic")},6800);
  setTimeout(()=>{if(G.running)toast("A legendary Wanderlust waits in your inventory (I) — dashing will leave fire","unique")},10200);
  setTimeout(()=>{if(G.running)toast(isTouch
    ?"Tap "+["fireball","frost","chain","leap"].map(id=>effectiveSkill(id).short).join(" / ")+" to cast"
    :"Q "+effectiveSkill("fireball").name+" · F "+effectiveSkill("frost").name+" · E "+effectiveSkill("chain").name+" · R "+effectiveSkill("leap").name,"normal")},3400);
}
function respawn(){
  G.dead=false;
  P.xp=Math.max(0,P.xp-Math.round(P.xpNext*0.1));
  P.hp=D.maxHp;P.mana=D.maxMana;
  P.flasks.hp.charges=P.flasks.hp.max;P.flasks.mp.charges=P.flasks.mp.max;
  P.shield=0;P.deathSaveUsed=false;
  P.invuln=2;
  $("deathScreen").classList.add("hidden");
  genZone(G.zone);
  G.running=true;
  updateHUD();
  announce("RESURRECTED","The zone resets. Your loot endures.");
}
function setPaused(v){
  if(!G.started||G.dead)return;
  G.paused=v;syncMenu();
  $("pauseScreen").classList.toggle("hidden",!v);
}
function setHelp(v){
  G.helpOpen=v;syncMenu();
  $("helpScreen").classList.toggle("hidden",!v);
}

/* ============================== input ============================== */
function controlsHTML(){
  const rows=[
    ["Move","W A S D / Arrows"],["Attack — "+effectiveSkill("basic").name+" (hold)","Left Click"],
    [effectiveSkill("fireball").name+(effectiveSkill("fireball").isGem?" (skill gem)":""),"Q / Right Click"],
    [effectiveSkill("frost").name,"F"],
    [effectiveSkill("chain").name,"E"],[effectiveSkill("leap").name,"R"],["Dash","Space"],
    ["Life / Mana flask","1 / 2"],["Pick up loot","Click label / G"],
    ["Inventory","I"],["Gems & sockets","K"],["Passive tree","P"],["Character","C"],["Pause","Esc"],["Sound","M"]
  ];
  return rows.map(c=>"<div><span>"+c[0]+"</span><kbd>"+c[1]+"</kbd></div>").join("");
}
function refreshControls(){
  $("controlsList").innerHTML=controlsHTML();
  $("helpControls").innerHTML=controlsHTML();
}
window.addEventListener("keydown",ev=>{
  const k=ev.key.toLowerCase();
  if([" ","arrowup","arrowdown","arrowleft","arrowright"].includes(k))ev.preventDefault();
  if(ev.repeat){keys[k]=true;return}
  keys[k]=true;
  initAudio();
  if(!G.started){
    if(k==="enter")startGame();
    return;
  }
  if(k==="escape"){
    if(G.helpOpen)setHelp(false);
    else if(G.panelOpen)closePanel();
    else setPaused(!G.paused);
    return;
  }
  if(G.paused||G.helpOpen)return;
  if(k==="i")togglePanel("inv");
  else if(k==="k")togglePanel("gems");
  else if(k==="p")togglePanel("tree");
  else if(k==="c")togglePanel("char");
  else if(k==="h")setHelp(true);
  else if(k==="m")toggleSound();
  else if(G.panelOpen)return;
  else if(k==="q")castSkill("fireball");
  else if(k==="e")castSkill("chain");
  else if(k==="r")castSkill("leap");
  else if(k==="f")castSkill("frost");
  else if(k==="g")pickupNearest();
  else if(k==="1")useFlask("hp");
  else if(k==="2")useFlask("mp");
  else if(k===" ")dash();
});
window.addEventListener("keyup",ev=>{keys[ev.key.toLowerCase()]=false});
window.addEventListener("blur",()=>{for(const k in keys)keys[k]=false;mouse.down=false;mouse.rdown=false});

canvas.addEventListener("pointermove",ev=>{
  mouse.x=ev.clientX;mouse.y=ev.clientY;mouse.seen=true;
});
canvas.addEventListener("pointerdown",ev=>{
  initAudio();
  if(audioCtx&&audioCtx.state==="suspended")audioCtx.resume();
  mouse.x=ev.clientX;mouse.y=ev.clientY;mouse.seen=true;
  if(!G.running||G.paused||G.panelOpen||G.helpOpen)return;
  if(ev.pointerType==="touch")return; /* touch uses joystick + buttons; taps handled below */
  if(ev.button===0){
    /* loot label click? */
    for(let i=G.loot.length-1;i>=0;i--){
      const l=G.loot[i];
      if(l._rect&&ev.clientX>=l._rect.x&&ev.clientX<=l._rect.x+l._rect.w&&
         ev.clientY>=l._rect.y&&ev.clientY<=l._rect.y+l._rect.h){
        if(dist2(P.x,P.y,l.x,l.y)<150*150)collectLoot(i);
        else{P.moveTarget={x:l.x,y:l.y};P.pendingLoot=l}
        return;
      }
    }
    mouse.down=true;
  }else if(ev.button===2){mouse.rdown=true;castSkill("fireball")}
  else if(ev.button===1){ev.preventDefault();castSkill("frost")}
});
window.addEventListener("pointerup",ev=>{
  if(ev.button===0)mouse.down=false;
  if(ev.button===2)mouse.rdown=false;
});
canvas.addEventListener("contextmenu",ev=>ev.preventDefault());
/* touch tap on loot labels / ground */
canvas.addEventListener("touchstart",ev=>{
  document.body.classList.add("touch");
  initAudio();
  const t=ev.changedTouches[0];
  if(!t||!G.running||G.paused||G.panelOpen)return;
  for(let i=G.loot.length-1;i>=0;i--){
    const l=G.loot[i];
    if(l._rect&&t.clientX>=l._rect.x-8&&t.clientX<=l._rect.x+l._rect.w+8&&
       t.clientY>=l._rect.y-10&&t.clientY<=l._rect.y+l._rect.h+10){
      if(dist2(P.x,P.y,l.x,l.y)<160*160)collectLoot(i);
      else{P.moveTarget={x:l.x,y:l.y};P.pendingLoot=l}
      return;
    }
  }
},{passive:true});
if(window.matchMedia("(pointer: coarse)").matches)document.body.classList.add("touch");

/* joystick */
(function(){
  const base=$("joyBase"),knob=$("joyKnob");
  let pid=null;
  function setKnob(dx,dy){knob.style.transform="translate("+dx*34+"px,"+dy*34+"px)"}
  base.addEventListener("pointerdown",ev=>{
    pid=ev.pointerId;base.setPointerCapture(pid);joy.active=true;move(ev);
  });
  base.addEventListener("pointermove",ev=>{if(ev.pointerId===pid)move(ev)});
  function end(ev){
    if(ev.pointerId!==pid)return;
    pid=null;joy.active=false;joy.dx=0;joy.dy=0;setKnob(0,0);
  }
  base.addEventListener("pointerup",end);
  base.addEventListener("pointercancel",end);
  function move(ev){
    const r=base.getBoundingClientRect();
    let dx=(ev.clientX-(r.left+r.width/2))/(r.width/2);
    let dy=(ev.clientY-(r.top+r.height/2))/(r.height/2);
    const m=Math.hypot(dx,dy);
    if(m>1){dx/=m;dy/=m}
    joy.dx=dx;joy.dy=dy;setKnob(dx,dy);
  }
})();
document.querySelectorAll("#touchBtns [data-skill]").forEach(b=>{
  b.addEventListener("pointerdown",ev=>{ev.preventDefault();initAudio();castSkill(b.dataset.skill)});
});
$("touchAtk").addEventListener("pointerdown",ev=>{ev.preventDefault();initAudio();touchAttack=true});
$("touchAtk").addEventListener("pointerup",()=>touchAttack=false);
$("touchAtk").addEventListener("pointerleave",()=>touchAttack=false);
$("touchAtk").addEventListener("pointercancel",()=>touchAttack=false);
$("touchFlask").addEventListener("pointerdown",ev=>{
  ev.preventDefault();initAudio();
  useFlask(P.hp<D.maxHp*0.75?"hp":"mp");
});

/* HUD buttons */
$("btnInv").addEventListener("click",()=>{initAudio();togglePanel("inv")});
$("btnTree").addEventListener("click",()=>{initAudio();togglePanel("tree")});
$("btnChar").addEventListener("click",()=>{initAudio();togglePanel("char")});
$("btnHelp").addEventListener("click",()=>setHelp(true));
$("panelClose").addEventListener("click",closePanel);
document.querySelectorAll(".tab").forEach(t=>t.addEventListener("click",()=>openPanel(t.dataset.tab)));
function toggleSound(){
  G.muted=!G.muted;
  $("btnSound").textContent=G.muted?"✕":"♪";
  toast(G.muted?"Sound off":"Sound on","normal");
}
$("btnSound").addEventListener("click",()=>{initAudio();toggleSound()});
$("beginBtn").addEventListener("click",startGame);
$("respawnBtn").addEventListener("click",respawn);
$("newExileBtn").addEventListener("click",()=>{
  $("deathScreen").classList.add("hidden");
  $("hud").classList.add("hidden");
  $("startScreen").classList.remove("hidden");
  G.started=false;G.running=false;G.dead=false;
  document.body.classList.remove("playing");
  previewWorld();
});
$("resumeBtn").addEventListener("click",()=>setPaused(false));
$("restartBtn").addEventListener("click",()=>{setPaused(false);startGame()});
$("quitBtn").addEventListener("click",()=>{
  setPaused(false);
  $("hud").classList.add("hidden");
  $("startScreen").classList.remove("hidden");
  G.started=false;G.running=false;
  document.body.classList.remove("playing");
  previewWorld();
});
$("helpClose").addEventListener("click",()=>setHelp(false));

/* class select */
function buildClassCards(){
  const row=$("classRow");row.innerHTML="";
  for(const key in CLASSES){
    const c=CLASSES[key];
    const b=document.createElement("button");
    b.className="classCard"+(key===G.selectedClass?" selected":"");
    b.style.setProperty("--accent",c.color);
    b.setAttribute("aria-label","Play as "+c.name+(c.epithet?" ("+c.epithet+")":""));
    b.innerHTML='<div class="cPortrait">'+
      (c.portrait?'<img src="'+c.portrait+'" alt="'+c.portraitAlt+'">':'<span class="cIcon">'+c.icon+"</span>")+
      (c.isNew?'<span class="newTag">NEW</span>':"")+"</div>"+
      "<h2>"+c.name+"</h2>"+(c.epithet?'<div class="epithet">'+c.epithet+"</div>":"")+
      "<p>"+c.desc+'</p><div class="cStats">'+c.stats+"</div>";
    b.addEventListener("click",()=>{
      G.selectedClass=key;initAudio();sfx("equip");
      row.querySelectorAll(".classCard").forEach(el=>el.classList.remove("selected"));
      b.classList.add("selected");
      P.cls=key;recalc(false);P.hp=D.maxHp;P.mana=D.maxMana;
      buildSkillBar();refreshControls();
    });
    row.appendChild(b);
  }
}

/* ============================== main loop ============================== */
let lastT=performance.now(),minimapTick=0;
function loop(now){
  requestAnimationFrame(loop);
  let dt=(now-lastT)/1000;lastT=now;
  dt=Math.min(dt,0.05);
  const active=G.running&&!G.paused&&!G.panelOpen&&!G.helpOpen&&!G.dead;
  if(active)update(dt);
  else{
    /* keep ambient fx alive behind overlays */
    G.time+=dt*0.35;
    for(let i=G.particles.length-1;i>=0;i--){
      const p=G.particles[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.life<=0)G.particles.splice(i,1);
    }
    if(G.portal&&Math.random()<0.4)
      G.particles.push({x:G.portal.x+rand(-34,34),y:G.portal.y+rand(-8,26),vx:rand(-14,14),vy:rand(-110,-55),
        life:rand(0.5,1),maxLife:1,color:"#8fd8ff",size:rand(2,4),grav:-40});
  }
  draw();
  if(G.started&&++minimapTick%4===0)drawMinimap();
}
function previewWorld(){
  /* scenic backdrop behind the start screen */
  P.cls=G.selectedClass;
  P.gems=[];P.skillAssign={};
  P.equipment={weapon:starterItem("weapon"),body:starterItem("body")};
  buildSkillBar();refreshControls();
  recalc(false);P.hp=D.maxHp;P.mana=D.maxMana;
  genZone(1);
  P.x=WORLD.w/2;P.y=WORLD.h/2+180;
  cam.x=clamp(P.x-view.w/2,0,Math.max(0,WORLD.w-view.w));
  cam.y=clamp(P.y-view.h/2,0,Math.max(0,WORLD.h-view.h));
  G.enemies.forEach(e=>{e.aggro=false});
}
buildClassCards();
previewWorld();
requestAnimationFrame(loop);
