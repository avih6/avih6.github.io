/* Vehicle Check: viewport-gated plate scan sweep + staggered record teaser cascade. */
(()=>{"use strict";
const art=document.querySelector("[data-vehicle-motion]");
if(!art)return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
art.querySelectorAll(".vc-records-teaser li").forEach((li,i)=>li.style.setProperty("--vc-i",String(i)));
if(!("IntersectionObserver" in window)||reduced.matches){art.classList.add("is-motion-active");return}
let started=false;
const observer=new IntersectionObserver(entries=>{
  for(const e of entries){
    const inView=e.isIntersecting&&e.intersectionRatio>=.25;
    if(!started&&inView&&!document.hidden){
      started=true;art.classList.add("is-motion-active");art.classList.remove("is-motion-paused");
    }else if(started){
      art.classList.toggle("is-motion-paused",!inView||document.hidden);
    }
  }
},{threshold:[0,.25]});
observer.observe(art);
document.addEventListener("visibilitychange",()=>{if(started)art.classList.toggle("is-motion-paused",document.hidden)});
reduced.addEventListener("change",()=>{if(reduced.matches){observer.disconnect();art.classList.remove("is-motion-paused")}});
})();
