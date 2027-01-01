(()=>{"use strict";
const stage=document.querySelector("[data-qr-stage]");
if(!stage||!("IntersectionObserver" in window))return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const frame=stage.querySelector(".qr-stage-frame");
if(frame&&!frame.querySelector(".qr-laser")){
  const laser=document.createElement("span");
  laser.className="qr-laser";
  laser.setAttribute("aria-hidden","true");
  frame.append(laser);
}
let started=false;
const sync=()=>{
  if(reduced.matches){stage.classList.remove("qr-enter","qr-paused");return}
  if(!started)return;
  stage.classList.toggle("qr-paused",document.visibilityState!=="visible");
};
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(reduced.matches)return;
    const inView=entry.isIntersecting&&entry.intersectionRatio>=.25;
    if(inView&&!started&&document.visibilityState==="visible"){
      started=true;
      stage.classList.add("qr-enter");
      stage.classList.remove("qr-paused");
    }else if(started){
      stage.classList.toggle("qr-paused",!inView||document.visibilityState!=="visible");
    }
  }
},{threshold:[0,.25]});
if(!reduced.matches)observer.observe(stage);
document.addEventListener("visibilitychange",sync);
reduced.addEventListener("change",()=>{if(reduced.matches){observer.disconnect();stage.classList.remove("qr-enter","qr-paused")}});
})();
