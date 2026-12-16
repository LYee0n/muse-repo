
/* 武學層面板重新綁定（覆寫版函數） */
(function(){
  const wb=$("#weaponsBtn");if(wb)wb.onclick=openWeapons;
  const bb=$("#buildBtn");if(bb)bb.onclick=()=>openBuild();
  const cb=$("#codexBtn");if(cb)cb.onclick=()=>openCodex();
  const pb=$("#pauseBtn");if(pb)pb.onclick=openHelp;
  const gb=$("#gemBtn");if(gb)gb.onclick=openGems;
  const mb=$("#moveBtn");if(mb)mb.addEventListener("click",()=>openMoveList());
  const cs=$("#codexBtnStart");if(cs)cs.addEventListener("click",()=>openCodex());
})();
