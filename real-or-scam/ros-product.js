/* Real or Scam: staggered scam-signal audit reveal choreography. */
(()=>{"use strict";
const stage=document.querySelector(".ros-stage");
if(!stage)return;
stage.querySelectorAll(".ros-reason").forEach((el,i)=>el.style.setProperty("--reason-index",String(i)));
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
if(reduced.matches||!("IntersectionObserver" in window)){stage.classList.add("is-revealed");return}
const obs=new IntersectionObserver(entries=>{
  for(const e of entries){
    if(e.isIntersecting&&e.intersectionRatio>=.25){
      stage.classList.add("is-revealed");
      obs.disconnect();
      break;
    }
  }
},{threshold:.25});
obs.observe(stage);
})();
