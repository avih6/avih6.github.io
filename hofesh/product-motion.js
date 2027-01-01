(()=>{"use strict";
const preview=document.querySelector(".hofesh-product .hofesh-visual");
if(!preview)return;

// Inject crisp geometric vector sun matching the Hofesh! app icon (rounded pill rays + warm disc)
const card=preview.querySelector(".hf-countdown");
if(card&&!card.querySelector(".hf-sun-svg")){
  const ns="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(ns,"svg");
  svg.setAttribute("class","hf-sun-svg");
  svg.setAttribute("viewBox","0 0 64 64");
  svg.setAttribute("aria-hidden","true");
  svg.setAttribute("focusable","false");
  svg.innerHTML='<defs><radialGradient id="hf-sun-disc" cx="38%" cy="35%" r="65%"><stop offset="0%" stop-color="#fef9c3"/><stop offset="55%" stop-color="#facc15"/><stop offset="100%" stop-color="#f59e0b"/></radialGradient></defs><g class="hf-sun-rays" stroke="#fde047" stroke-width="4.2" stroke-linecap="round"><line x1="32" y1="5" x2="32" y2="12"/><line x1="32" y1="52" x2="32" y2="59"/><line x1="5" y1="32" x2="12" y2="32"/><line x1="52" y1="32" x2="59" y2="32"/><line x1="12.9" y1="12.9" x2="17.9" y2="17.9"/><line x1="46.1" y1="46.1" x2="51.1" y2="51.1"/><line x1="51.1" y1="12.9" x2="46.1" y2="17.9"/><line x1="17.9" y1="46.1" x2="12.9" y2="51.1"/></g><circle cx="32" cy="32" r="13.5" fill="url(#hf-sun-disc)"/>';
  card.append(svg);
}

if(!("IntersectionObserver" in window))return;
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
