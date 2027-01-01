/* Disabled Permit Check: viewport-gated camera viewfinder focus & plate scan sweep. */
(()=>{"use strict";
const stage=document.querySelector(".permit-stage");
if(!stage)return;
const vf=stage.querySelector(".permit-viewfinder");
if(vf&&!vf.querySelector(".permit-scan-bar")){
  const bar=document.createElement("span");
  bar.className="permit-scan-bar";
  bar.setAttribute("aria-hidden","true");
  vf.append(bar);
}
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
if(reduced.matches||!("IntersectionObserver" in window)){stage.classList.add("is-scan-entered");return}
let started=false;
const observer=new IntersectionObserver(entries=>{
  for(const e of entries){
    const inView=e.isIntersecting&&e.intersectionRatio>=.25;
    if(!started&&inView&&!document.hidden){
      started=true;stage.classList.add("is-scan-entered");stage.classList.remove("is-scan-paused");
    }else if(started){
      stage.classList.toggle("is-scan-paused",!inView||document.hidden);
    }
  }
},{threshold:[0,.25]});
observer.observe(stage);
document.addEventListener("visibilitychange",()=>{if(started)stage.classList.toggle("is-scan-paused",document.hidden)});
reduced.addEventListener("change",()=>{if(reduced.matches){observer.disconnect();stage.classList.remove("is-scan-paused")}});
})();
