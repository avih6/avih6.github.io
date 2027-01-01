(()=>{"use strict";
const preview=document.querySelector(".hofesh-product .hofesh-visual");
if(!preview||!("IntersectionObserver" in window))return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
preview.querySelectorAll(".hf-calendar-grid i").forEach((cell,idx)=>cell.style.setProperty("--hf-cell",String(idx)));
let started=false;
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(reduced.matches)return;
    const inView=entry.isIntersecting&&entry.intersectionRatio>=.25;
    if(inView&&!started&&document.visibilityState==="visible"){
      started=true;
      preview.classList.add("is-hf-visible");
      preview.classList.remove("is-hf-paused");
    }else if(started){
      preview.classList.toggle("is-hf-paused",!inView||document.visibilityState!=="visible");
    }
  }
},{threshold:[0,.25]});
if(!reduced.matches)observer.observe(preview);
document.addEventListener("visibilitychange",()=>{if(started&&!reduced.matches)preview.classList.toggle("is-hf-paused",document.visibilityState!=="visible")});
reduced.addEventListener("change",()=>{if(reduced.matches){observer.disconnect();preview.classList.remove("is-hf-visible","is-hf-paused")}});
})();
