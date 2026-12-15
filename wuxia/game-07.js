/* ================= 繪製 ================= */
const cv=$("#cv"),ctx=cv.getContext("2d");
let DPR=1;
function resize(){
  DPR=Math.min(2,devicePixelRatio||1);
  cv.width=innerWidth*DPR;cv.height=innerHeight*DPR;
}
addEventListener("resize",resize);resize();

function drawWeaponShape(def,len){
  ctx.strokeStyle="#5a4632";ctx.lineWidth=3.4;ctx.lineCap="round";
  const id=def.id;
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len*.72,0);ctx.stroke();
  ctx.fillStyle=def.color;ctx.strokeStyle=def.color;
  const tip=len;
  switch(id){
    case "qiang":case "shuo":case "cha":
      ctx.beginPath();ctx.moveTo(len*.7,-4);ctx.lineTo(tip,0);ctx.lineTo(len*.7,4);ctx.closePath();ctx.fill();
      if(id==="cha"){ctx.beginPath();ctx.moveTo(len*.78,-8);ctx.lineTo(tip-4,-8);ctx.moveTo(len*.78,8);ctx.lineTo(tip-4,8);ctx.lineWidth=2.6;ctx.stroke();}
      ctx.fillStyle="#b3392b";ctx.beginPath();ctx.arc(len*.68,0,4,0,6.29);ctx.fill();break;
    case "dao":case "yue":
      ctx.beginPath();ctx.moveTo(len*.55,0);ctx.quadraticCurveTo(len*.85,-11,tip,-3);
      ctx.quadraticCurveTo(len*.82,4,len*.58,4);ctx.closePath();ctx.fill();break;
    case "jian":case "jian2":
      ctx.beginPath();ctx.moveTo(len*.5,-3);ctx.lineTo(tip,0);ctx.lineTo(len*.5,3);ctx.closePath();ctx.fill();
      ctx.fillStyle="#a87c2f";ctx.fillRect(len*.46,-6,4,12);break;
    case "ji":
      ctx.beginPath();ctx.moveTo(len*.72,-4);ctx.lineTo(tip,0);ctx.lineTo(len*.72,4);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.arc(len*.7,-9,9,-.4,2.4);ctx.lineWidth=3.4;ctx.stroke();break;
    case "fu":
      ctx.beginPath();ctx.moveTo(len*.62,-13);ctx.quadraticCurveTo(tip,-6,tip,4);
      ctx.quadraticCurveTo(len*.8,10,len*.62,8);ctx.closePath();ctx.fill();break;
    case "gou":
      ctx.beginPath();ctx.arc(len*.82,-5,10,2.6,6.6);ctx.lineWidth=3.4;ctx.stroke();
      ctx.beginPath();ctx.moveTo(len*.55,6);ctx.lineTo(len*.72,12);ctx.stroke();break;
    case "tang":
      ctx.beginPath();ctx.moveTo(len*.6,-12);ctx.lineTo(tip,0);ctx.lineTo(len*.6,12);
      ctx.lineTo(len*.72,0);ctx.closePath();ctx.fill();break;
    case "gun":case "bang":
      ctx.strokeStyle="#8a683c";ctx.lineWidth=id==="gun"?5:6;
      ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(tip,0);ctx.stroke();break;
    case "bian":
      ctx.strokeStyle="#9aa4ac";ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(0,0);
      for(let i=1;i<=6;i++)ctx.lineTo(len*i/6,Math.sin(i*1.7+G.time*14)*5);
      ctx.stroke();ctx.fillStyle="#cfd6da";ctx.beginPath();ctx.arc(tip,Math.sin(10.2+G.time*14)*5,4,0,6.29);ctx.fill();break;
    case "chui":
      ctx.beginPath();ctx.arc(len*.82,0,12,0,6.29);ctx.fill();
      ctx.fillStyle="#8c2a20";ctx.beginPath();ctx.arc(len*.82,0,5,0,6.29);ctx.fill();break;
    case "zhua":
      for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(len*.68,0);
        ctx.quadraticCurveTo(len*.9,i*10,tip,i*13);ctx.lineWidth=2.8;ctx.stroke();}break;
    case "guai":
      ctx.strokeStyle="#8a683c";ctx.lineWidth=4.6;
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(tip*.8,0);ctx.moveTo(len*.3,-11);ctx.lineTo(len*.3,11);ctx.stroke();break;
    case "liuxing":
      ctx.strokeStyle="#9aa4ac";ctx.lineWidth=2.2;ctx.setLineDash([4,4]);
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(tip*.86,0);ctx.stroke();ctx.setLineDash([]);
      ctx.beginPath();ctx.arc(tip*.92,0,9,0,6.29);ctx.fill();break;
    default:
      ctx.beginPath();ctx.moveTo(len*.6,-3);ctx.lineTo(tip,0);ctx.lineTo(len*.6,3);ctx.closePath();ctx.fill();
  }
}
function drawPerson(x,y,r,robe,trim,face,weaponDef,swingT,swingDir,opts){
  opts=opts||{};
  const bob=opts.walkT?Math.sin(opts.walkT)*2.2:Math.sin(G.time*2.4+(opts.ph||0))*1.1;
  const z=opts.z||0;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle="rgba(0,0,0,.34)";
  ctx.beginPath();ctx.ellipse(0,r*.95,r*.95,r*.34,0,0,6.29);ctx.fill();
  ctx.translate(0,-z+bob*.4);
  if(opts.ghost)ctx.globalAlpha=.45;
  const flip=Math.cos(face)<0?-1:1;
  /* 長袍 */
  const sway=Math.sin(G.time*3+(opts.ph||0))*2;
  ctx.fillStyle=opts.flash>0?"#f5ead0":robe;
  ctx.beginPath();
  ctx.moveTo(-r*.62,-r*.55);ctx.quadraticCurveTo(0,-r*.85,r*.62,-r*.55);
  ctx.quadraticCurveTo(r*.86+sway,r*.55,r*.7,r*1.02);
  ctx.lineTo(-r*.7,r*1.02);ctx.quadraticCurveTo(-r*.86+sway,r*.55,-r*.62,-r*.55);
  ctx.closePath();ctx.fill();
  ctx.strokeStyle="rgba(0,0,0,.35)";ctx.lineWidth=1.4;ctx.stroke();
  /* 交領與腰帶 */
  ctx.strokeStyle=trim;ctx.lineWidth=2.2;
  ctx.beginPath();ctx.moveTo(-r*.3,-r*.62);ctx.lineTo(0,-r*.12);ctx.lineTo(r*.3,-r*.62);ctx.stroke();
  ctx.fillStyle=trim;ctx.fillRect(-r*.58,r*.08,r*1.16,4);
  /* 頭與髮髻/斗笠 */
  ctx.fillStyle="#e8c39a";ctx.beginPath();ctx.arc(0,-r*.92,r*.42,0,6.29);ctx.fill();
  if(opts.hat){ctx.fillStyle="#c9b18c";ctx.beginPath();ctx.ellipse(0,-r*1.12,r*.78,r*.24,0,0,6.29);ctx.fill();}
  else{ctx.fillStyle="#1c1c1c";ctx.beginPath();ctx.arc(0,-r*1.08,r*.4,Math.PI,0);ctx.fill();
    ctx.beginPath();ctx.arc(0,-r*1.42,r*.17,0,6.29);ctx.fill();
    ctx.strokeStyle="#1c1c1c";ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(0,-r*1.42);ctx.quadraticCurveTo(flip*r*.5,-r*1.2,flip*r*.42,-r*.72);ctx.stroke();}
  /* 武器 */
  if(weaponDef){
    let wa=face+.55;
    if(swingT>0){const prog=1-swingT/.22;wa=swingDir-1.15+prog*2.3;}
    const hx=Math.cos(face)*r*.45,hy=-r*.28;
    ctx.save();ctx.translate(hx,hy);ctx.rotate(wa);
    drawWeaponShape(weaponDef,34+weaponDef.range*.22);
    ctx.restore();
    /* 揮擊弧光 */
    if(swingT>0&&opts.swingArc){
      ctx.save();ctx.globalAlpha=swingT/.22*.34;
      ctx.fillStyle=opts.swingColor||"#f5ead0";
      ctx.beginPath();ctx.moveTo(0,-r*.2);
      ctx.arc(0,-r*.2,opts.swingArc,swingDir-1.05,swingDir+.75);
      ctx.closePath();ctx.fill();ctx.restore();
    }
  }
  ctx.restore();
}
function render(){
  if(!G)return;
  const vw=innerWidth,vh=innerHeight,p=G.player,area=AREAS[G.areaIdx];
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.fillStyle=area.ground;ctx.fillRect(0,0,vw,vh);
  const shx=G.shake?rand(-G.shake,G.shake):0,shy=G.shake?rand(-G.shake,G.shake):0;
  ctx.save();
  ctx.translate(vw/2-G.cam.x+shx,vh/2-G.cam.y+shy);
  /* 地面紋理 */
  ctx.fillStyle=area.ground2;
  G.decor.forEach((d,i)=>{if(i%3===0){ctx.beginPath();
    ctx.ellipse(d.x,d.y,120*d.s,54*d.s,d.ph,0,6.29);ctx.globalAlpha=.5;ctx.fill();ctx.globalAlpha=1;}});
  ctx.strokeStyle="rgba(239,228,203,.16)";ctx.lineWidth=46;
  ctx.beginPath();ctx.moveTo(0,WORLD.h*.62);
  ctx.bezierCurveTo(WORLD.w*.3,WORLD.h*.48,WORLD.w*.65,WORLD.h*.72,WORLD.w,WORLD.h*.55);ctx.stroke();
  /* 邊界竹籬 */
  ctx.strokeStyle="rgba(20,24,20,.65)";ctx.lineWidth=5;
  ctx.strokeRect(26,26,WORLD.w-52,WORLD.h-52);
  ctx.strokeStyle=area.accent;ctx.lineWidth=1.6;ctx.setLineDash([14,10]);
  ctx.strokeRect(34,34,WORLD.w-68,WORLD.h-68);ctx.setLineDash([]);
  /* 秘境石碑 */
  G.shrines.forEach(s=>{if(s.done)return;
    const pulse=.6+Math.sin(G.time*3)*.25;
    ctx.fillStyle=`rgba(232,207,150,${.14*pulse})`;
    ctx.beginPath();ctx.arc(s.x,s.y,76,0,6.29);ctx.fill();
    ctx.fillStyle="#4c4a42";ctx.fillRect(s.x-17,s.y-44,34,58);
    ctx.strokeStyle="#e8cf96";ctx.lineWidth=1.6;ctx.strokeRect(s.x-17,s.y-44,34,58);
    ctx.fillStyle="#f5ead0";ctx.font="700 17px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.fillText("秘",s.x,s.y-16);ctx.font="12px 'Noto Serif TC'";
    ctx.fillText(s.kind==="xinfa"?"心法石碑":s.kind==="qishu"?"奇術石碑":"兵器塚",s.x,s.y+30);
    if(s.channel>0){ctx.strokeStyle="#e8cf96";ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(s.x,s.y-58,13,-Math.PI/2,-Math.PI/2+s.channel/2*6.29);ctx.stroke();}
  });
  /* 區域 */
  G.zones.forEach(z=>{
    ctx.fillStyle=z.kind==="poison"?"rgba(90,160,110,.30)":"rgba(232,207,150,.22)";
    ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,6.29);ctx.fill();
    ctx.strokeStyle=z.kind==="poison"?"#6fae8e":"#e8cf96";ctx.lineWidth=2;
    ctx.setLineDash([8,7]);ctx.beginPath();ctx.arc(z.x,z.y,z.r,G.time,G.time+6.29);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle="rgba(245,234,208,.8)";ctx.font="26px 'Ma Shan Zheng'";ctx.textAlign="center";
    ctx.fillText(z.kind==="poison"?"毒":"陣",z.x,z.y+9);
  });
  /* 掉落 */
  G.drops.forEach(d=>{
    const bobY=Math.sin(G.time*4+d.x)*3;
    ctx.save();ctx.translate(d.x,d.y+bobY);
    ctx.fillStyle="rgba(0,0,0,.3)";ctx.beginPath();ctx.ellipse(0,14,15,5,0,0,6.29);ctx.fill();
    if(d.kind==="weapon"){
      const def=WBY[d.data.wid];
      ctx.fillStyle="#20241f";ctx.fillRect(-16,-16,32,32);
      ctx.strokeStyle=["#9aa4ac","#5da87e","#5b84c9","#a86fd0","#e0654a"][d.data.rarity];ctx.lineWidth=2.4;
      ctx.strokeRect(-16,-16,32,32);
      ctx.fillStyle="#f5ead0";ctx.font="19px 'Ma Shan Zheng'";ctx.textAlign="center";
      ctx.fillText(def.name,0,7);
    }else if(d.kind==="gem"){
      ctx.fillStyle="#7a3fa0";ctx.save();ctx.rotate(Math.PI/4);ctx.fillRect(-10,-10,20,20);ctx.restore();
      ctx.strokeStyle="#e8c8f7";ctx.lineWidth=2;ctx.strokeRect(-11,-11,22,22);
      ctx.fillStyle="#f7ecfc";ctx.font="14px 'Ma Shan Zheng'";ctx.textAlign="center";ctx.fillText("寶",0,5);
    }else if(d.kind==="potion"){
      ctx.fillStyle="#2e6e4e";ctx.beginPath();ctx.arc(0,0,13,0,6.29);ctx.fill();
      ctx.fillStyle="#eaf5ec";ctx.font="15px 'Ma Shan Zheng'";ctx.textAlign="center";ctx.fillText("藥",0,5);
    }else{
      ctx.fillStyle="#a87c2f";ctx.beginPath();ctx.arc(0,0,13,0,6.29);ctx.fill();
      ctx.fillStyle="#fff4d6";ctx.font="15px 'Ma Shan Zheng'";ctx.textAlign="center";ctx.fillText("裝",0,5);
    }
    ctx.restore();
  });
  /* 敵人預警 */
  G.enemies.forEach(e=>{
    if(e.windup<=0)return;
    const ranged=ENEMY_TYPES[e.type]&&ENEMY_TYPES[e.type].ranged;
    const col=e.windColor==="gold"?"255,199,64":e.windColor==="red"?"255,74,52":"245,234,208";
    ctx.fillStyle=`rgba(${col},${.16+Math.sin(G.time*18)*.06})`;
    ctx.strokeStyle=`rgba(${col},.85)`;ctx.lineWidth=2;
    if(ranged){
      ctx.beginPath();ctx.moveTo(e.x,e.y-10);
      ctx.lineTo(p.x,p.y-10);ctx.stroke();
    }else{
      ctx.beginPath();ctx.moveTo(e.x,e.y);
      ctx.arc(e.x,e.y,e.range+46,e.windDir-1.05,e.windDir+1.05);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    ctx.fillStyle=`rgb(${col})`;ctx.font="900 26px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.fillText(e.windColor==="gold"?"金":e.windColor==="red"?"紅":"!",e.x,e.y-e.r-40);
  });
  /* 實體（依 y 排序） */
  const entities=[];
  G.decor.forEach(d=>{if(d.t!=="grass")entities.push({y:d.y,kind:"decor",d});});
  G.decoys.forEach(d=>entities.push({y:d.y,kind:"decoy",d}));
  G.enemies.forEach(e=>entities.push({y:e.y,kind:"enemy",e}));
  entities.push({y:p.y,kind:"player"});
  entities.sort((a,b)=>a.y-b.y).forEach(en=>{
    if(en.kind==="decor")drawDecor(en.d,area);
    else if(en.kind==="decoy"){
      drawPerson(en.d.x,en.d.y,17,"#2c3550","#b9c6e4",p.face,WBY.zhua,0,0,{ghost:true});
      ctx.fillStyle="#b9c6e4";ctx.font="12px 'Noto Serif TC'";ctx.textAlign="center";
      ctx.fillText("影分身",en.d.x,en.d.y-46);
    }
    else if(en.kind==="enemy")drawEnemy(en.e);
    else drawPlayer();
  });
  /* 投射物 */
  G.projs.forEach(pr=>{
    ctx.save();ctx.translate(pr.x,pr.y);ctx.rotate(Math.atan2(pr.vy,pr.vx));
    if(pr.kind==="swordqi"){
      ctx.strokeStyle="#dfe9ec";ctx.lineWidth=4;ctx.beginPath();
      ctx.arc(0,0,17,-1.1,1.1);ctx.stroke();
      ctx.strokeStyle="rgba(168,216,200,.6)";ctx.lineWidth=8;ctx.beginPath();
      ctx.arc(-4,0,17,-1,1);ctx.stroke();
    }else if(pr.kind==="palm"){
      ctx.fillStyle="rgba(227,230,196,.55)";ctx.beginPath();ctx.arc(0,0,24,0,6.29);ctx.fill();
      ctx.fillStyle="#55603a";ctx.font="22px 'Ma Shan Zheng'";ctx.textAlign="center";ctx.fillText("龍",0,8);
    }else if(pr.kind==="poison"){
      ctx.fillStyle="#6fae8e";ctx.beginPath();ctx.arc(0,0,8,0,6.29);ctx.fill();
    }else{
      ctx.strokeStyle=pr.friendly?"#e8e2d2":"#d8c9a8";ctx.lineWidth=2.6;
      ctx.beginPath();ctx.moveTo(-11,0);ctx.lineTo(11,0);ctx.stroke();
      ctx.fillStyle=pr.color==="gold"?"#ffc740":pr.color==="red"?"#ff4a34":"#cfd6da";
      ctx.beginPath();ctx.moveTo(11,-3.4);ctx.lineTo(17,0);ctx.lineTo(11,3.4);ctx.closePath();ctx.fill();
    }
    ctx.restore();
  });
  /* 粒子 */
  G.particles.forEach(o=>{
    ctx.globalAlpha=clamp(o.t/o.max,0,1);
    if(o.sword){ctx.strokeStyle=o.color;ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(o.x,o.y-34);ctx.lineTo(o.x,o.y+8);ctx.stroke();
      ctx.fillStyle=o.color;ctx.beginPath();ctx.moveTo(o.x-4,o.y+6);ctx.lineTo(o.x+4,o.y+6);ctx.lineTo(o.x,o.y+16);ctx.closePath();ctx.fill();}
    else if(o.ghost){drawPerson(o.x,o.y,17,o.color,"#cfe3d8",p.face,curWeapon().def,0,0,{ghost:true});}
    else{ctx.fillStyle=o.color;ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,6.29);ctx.fill();}
    ctx.globalAlpha=1;
  });
  /* 飄字 */
  ctx.textAlign="center";
  G.floaters.forEach(o=>{
    ctx.globalAlpha=clamp(o.t,0,1);
    ctx.font=`900 ${o.size}px 'Noto Serif TC'`;
    ctx.strokeStyle="rgba(0,0,0,.65)";ctx.lineWidth=3;
    ctx.strokeText(o.txt,o.x,o.y);ctx.fillStyle=o.color;ctx.fillText(o.txt,o.x,o.y);
    ctx.globalAlpha=1;
  });
  ctx.restore();
  /* 暗角與受傷閃爍 */
  const grad=ctx.createRadialGradient(vw/2,vh/2,Math.min(vw,vh)*.42,vw/2,vh/2,Math.max(vw,vh)*.78);
  grad.addColorStop(0,"rgba(0,0,0,0)");grad.addColorStop(1,"rgba(8,10,8,.5)");
  ctx.fillStyle=grad;ctx.fillRect(0,0,vw,vh);
  if(p.hurtT>0){ctx.fillStyle=`rgba(179,57,43,${p.hurtT*.55})`;ctx.fillRect(0,0,vw,vh);}
  if(p.hp<maxHp()*.28&&!p.dead){ctx.fillStyle=`rgba(120,20,14,${.12+Math.sin(G.time*5)*.05})`;ctx.fillRect(0,0,vw,vh);}
}
function drawDecor(d,area){
  ctx.save();ctx.translate(d.x,d.y);ctx.globalAlpha=.72;ctx.scale(.82,.82);
  if(d.t==="bamboo"){
    for(let i=-1;i<=1;i++){
      const sway=Math.sin(G.time*1.4+d.ph+i)*3;
      ctx.strokeStyle="#2e4a38";ctx.lineWidth=5*d.s;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(i*11*d.s,0);
      ctx.quadraticCurveTo(i*11*d.s+sway,-52*d.s,i*13*d.s+sway*1.7,-96*d.s);ctx.stroke();
      ctx.strokeStyle=area.accent;ctx.lineWidth=2;
      for(let j=0;j<4;j++){const ly=-58*d.s-j*13*d.s;
        ctx.beginPath();ctx.moveTo(i*12*d.s+sway,ly);
        ctx.quadraticCurveTo(i*12*d.s+16*d.s,ly-7*d.s,i*12*d.s+27*d.s,ly+2*d.s);ctx.stroke();
        ctx.beginPath();ctx.moveTo(i*12*d.s+sway,ly-5*d.s);
        ctx.quadraticCurveTo(i*12*d.s-16*d.s,ly-12*d.s,i*12*d.s-26*d.s,ly-3*d.s);ctx.stroke();}
    }
  }else{
    ctx.fillStyle="#565a52";
    ctx.beginPath();ctx.moveTo(-24*d.s,4);ctx.lineTo(-12*d.s,-20*d.s);ctx.lineTo(8*d.s,-26*d.s);
    ctx.lineTo(25*d.s,-4);ctx.lineTo(18*d.s,5);ctx.closePath();ctx.fill();
    ctx.fillStyle="rgba(245,234,208,.18)";
    ctx.beginPath();ctx.moveTo(-12*d.s,-20*d.s);ctx.lineTo(8*d.s,-26*d.s);ctx.lineTo(12*d.s,-8*d.s);ctx.lineTo(-4*d.s,-6*d.s);ctx.closePath();ctx.fill();
  }
  ctx.restore();
}
function drawEnemy(e){
  if(e.elite&&!e.boss){
    ctx.strokeStyle=e.affix==="毒霧"?"rgba(111,174,142,.8)":"rgba(232,207,150,.85)";
    ctx.lineWidth=2.4;ctx.beginPath();
    ctx.ellipse(e.x,e.y+e.r*.9,e.r*1.25,e.r*.42,0,0,6.29);ctx.stroke();
  }
  if(e.exhausted>0){
    ctx.fillStyle="rgba(255,215,106,.22)";ctx.beginPath();ctx.arc(e.x,e.y,e.r+16,0,6.29);ctx.fill();
  }
  drawPerson(e.x,e.y,e.r,e.robe,"#c9b18c",e.face,WBY[e.weapon],e.swingT||0,e.windDir||e.face,
    {walkT:e.walkT,z:e.z,flash:e.flash,hat:e.type==="archer"||e.type==="bandit",ph:e.x*.01,
     swingArc:e.swingT>0?e.range+30:0,swingColor:"#e0654a"});
  /* 血條與架勢條 */
  const w=e.boss?86:46,x=e.x-w/2,y=e.y-e.r-30-(e.z||0);
  ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(x,y,w,6);
  ctx.fillStyle=e.boss?"#b3392b":e.elite?"#e0b95c":"#c94a38";
  ctx.fillRect(x,y,w*clamp(e.hp/e.maxHp,0,1),6);
  ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(x,y+7,w,4);
  ctx.fillStyle=e.exhausted>0?"#ff7a5c":"#ecd28a";
  ctx.fillRect(x,y+7,w*clamp(e.posture/e.maxPosture,0,1),4);
  ctx.fillStyle="#f5ead0";ctx.font="700 11.5px 'Noto Serif TC'";ctx.textAlign="center";
  const label=(e.elite&&!e.boss?e.affix+" · ":"")+e.name;
  ctx.strokeStyle="rgba(0,0,0,.6)";ctx.lineWidth=3;ctx.strokeText(label,e.x,y-4);
  ctx.fillText(label,e.x,y-4);
  const status=[e.exhausted>0?"氣竭":e.stun>0?"暈":e.root>0?"纏":e.poison>0?"毒":e.mark>0?"印":""].filter(Boolean).join("");
  if(status){ctx.fillStyle=e.exhausted>0?"#ffd76a":"#a8d8c8";ctx.font="900 14px 'Noto Serif TC'";
    ctx.fillText(status,e.x,y-19);}
}
function drawPlayer(){
  const p=G.player,def=curWeapon().def;
  if(G.buffs.stealth>0)ctx.globalAlpha=.55;
  if(p.invuln>0&&Math.floor(G.time*18)%2===0)ctx.globalAlpha*=.6;
  drawPerson(p.x,p.y,p.r,G.sect.robe,G.sect.trim,p.face,def,p.swingT,p.swingDir,
    {walkT:p.walkT,flash:p.hurtT>0?.1:0,swingArc:p.swingT>0?def.range:0,swingColor:PATHS[def.path].color});
  ctx.globalAlpha=1;
  /* 格擋/卸勢圈 */
  if(p.blocking||G.buffs.block>0){
    ctx.strokeStyle=p.deflectT>0?"#7fd8b8":"#ecd28a";ctx.lineWidth=p.deflectT>0?4:2.6;
    ctx.beginPath();ctx.arc(p.x,p.y-8,p.r+15,p.face-1.25,p.face+1.25);ctx.stroke();
  }
  if(G.buffs.jinzhong>0){ctx.strokeStyle="rgba(236,210,138,.85)";ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(p.x,p.y-8,p.r+22,0,6.29);ctx.stroke();}
  if(G.buffs.spin>0){ctx.strokeStyle="rgba(236,210,138,.6)";ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(p.x,p.y-6,118,G.time*16,G.time*16+4.4);ctx.stroke();}
  if(G.buffs.rage>0){ctx.strokeStyle="rgba(201,74,56,.75)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(p.x,p.y+p.r,p.r*1.3,p.r*.45,0,0,6.29);ctx.stroke();}
  /* 蓄力指示 */
  const chargeT=G.heavyCharge?G.heavyCharge.t/.9:G.charge?G.charge.t/1.15:0;
  if(chargeT>0){
    ctx.strokeStyle="#ffd76a";ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(p.x,p.y-10,p.r+20,-Math.PI/2,-Math.PI/2+clamp(chargeT,0,1)*6.29);ctx.stroke();
    ctx.fillStyle="rgba(255,215,106,.16)";
    ctx.beginPath();ctx.moveTo(p.x,p.y-8);
    ctx.arc(p.x,p.y-8,def.range*(1+chargeT*.4),p.face-1,p.face+1);ctx.closePath();ctx.fill();
  }
  /* 派生窗口提示 */
  if(G.deriveWindow>0||G.perceptWindow>0){
    ctx.fillStyle=G.perceptWindow>0?"#7fd8b8":"#ffd76a";
    ctx.font="900 15px 'Noto Serif TC'";ctx.textAlign="center";
    ctx.fillText(G.perceptWindow>0?"F 感知反制":"F 派生",p.x,p.y-p.r-34+Math.sin(G.time*8)*2);
  }
}

/* ================= 輸入綁定 ================= */
addEventListener("keydown",e=>{
  if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();
  if(e.repeat)return;
  input.keys[e.code]=true;
  if(!G||!document.body.classList.contains("playing"))return;
  if(modalOpen){if(e.code==="Escape"&&!G.dead)closeModal();return;}
  if(e.code.startsWith("Digit")){const n=+e.code.slice(5);if(n>=1&&n<=4)castSkill(n-1);else if(n>=5&&n<=7)castGemSkill(n-5);}
  else if(e.code==="Space")castSkill(4);
  else if(e.code==="KeyJ")input.atkHeld=true;
  else if(e.code==="KeyK")startHeavy();
  else if(e.code==="KeyE")castMartial();
  else if(e.code==="KeyR")swapWeapon();
  else if(e.code==="KeyF")doDerive();
  else if(e.code==="ShiftLeft"||e.code==="ShiftRight"||e.code==="KeyL")pressBlock();
  else if(e.code==="KeyQ")usePotion();
  else if(e.code==="KeyZ")castQishu(0);
  else if(e.code==="KeyX")castQishu(1);
  else if(e.code==="KeyB")openWeapons();
  else if(e.code==="KeyC")openCodex();
  else if(e.code==="KeyM")openMeridian();
  else if(e.code==="KeyP"||e.code==="Escape")openHelp();
});
addEventListener("keyup",e=>{
  input.keys[e.code]=false;
  if(e.code==="KeyJ")input.atkHeld=false;
  if(e.code==="KeyK")releaseHeavy();
  if(e.code==="ShiftLeft"||e.code==="ShiftRight"||e.code==="KeyL")releaseBlock();
});
cv.addEventListener("pointermove",e=>{input.mouseX=e.clientX;input.mouseY=e.clientY;
  if(e.pointerType==="mouse")input.mouseAimT=G?G.time:-9;});
cv.addEventListener("pointerdown",e=>{
  input.mouseX=e.clientX;input.mouseY=e.clientY;
  if(e.pointerType==="mouse"){input.mouseAimT=G?G.time:-9;if(e.button===0)input.atkHeld=true;}
});
addEventListener("pointerup",e=>{if(e.pointerType==="mouse")input.atkHeld=false;});
cv.addEventListener("contextmenu",e=>e.preventDefault());
/* 搖桿 */
(function(){
  const joy=$("#joy"),knob=$("#joyKnob");let pid=null;
  const setKnob=(dx,dy)=>{knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;};
  joy.addEventListener("pointerdown",e=>{pid=e.pointerId;joy.setPointerCapture(pid);move(e);});
  joy.addEventListener("pointermove",e=>{if(e.pointerId===pid)move(e);});
  const end=e=>{if(e.pointerId!==pid)return;pid=null;input.joyActive=false;input.joyX=input.joyY=0;setKnob(0,0);};
  joy.addEventListener("pointerup",end);joy.addEventListener("pointercancel",end);
  function move(e){
    const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy),max=42;
    if(d>max){dx=dx/d*max;dy=dy/d*max;}
    input.joyX=dx/max;input.joyY=dy/max;input.joyActive=Math.hypot(dx,dy)>7;
    setKnob(dx,dy);
  }
})();
/* 主迴圈 */
let lastT=performance.now();
function loop(now){
  requestAnimationFrame(loop);
  const rawDt=Math.min(.05,(now-lastT)/1000);lastT=now;
  if(G&&document.body.classList.contains("playing")){
    if(!G.paused)update(rawDt*(G.timeScale||1));
    render();
  }
}
requestAnimationFrame(loop);
renderSelect();
