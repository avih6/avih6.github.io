(()=>{"use strict";
document.querySelectorAll(".review-year").forEach(e=>e.textContent=String(new Date().getFullYear()));
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
if(!("IntersectionObserver" in window)||reduced.matches)return;

const visual=document.querySelector(".gr-product-page .gr-visual");
if(visual){
  visual.querySelectorAll(".gr-visual-labels span").forEach((s,i)=>s.style.setProperty("--gr-i",String(i)));
  let started=false;
  const obs=new IntersectionObserver(entries=>{
    for(const e of entries){
      const inView=e.isIntersecting&&e.intersectionRatio>=.25;
      if(inView&&!started&&!document.hidden){started=true;visual.classList.add("gr-in-view");visual.classList.remove("gr-paused")}
      else if(started){visual.classList.toggle("gr-paused",!inView||document.hidden)}
    }
  },{threshold:[0,.25]});
  obs.observe(visual);
  document.addEventListener("visibilitychange",()=>{if(started)visual.classList.toggle("gr-paused",document.hidden)});
  reduced.addEventListener("change",()=>{if(reduced.matches){visual.classList.remove("gr-in-view","gr-paused");obs.disconnect()}});
}

const steps=document.querySelector(".gr-product-page .gr-steps");
if(steps){
  steps.querySelectorAll("li").forEach((li,i)=>li.style.setProperty("--gr-i",String(i)));
  const obs2=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting&&e.intersectionRatio>=.2&&!document.hidden&&!reduced.matches){
        steps.classList.add("gr-in-view");obs2.disconnect();
      }
    }
  },{threshold:.2});
  obs2.observe(steps);
}
})();
