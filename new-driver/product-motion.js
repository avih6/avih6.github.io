/* New Driver: viewport-triggered 50-hour bar fill, driving-log cascade, and milestone choreography. */
(()=>{"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
if(!("IntersectionObserver" in window)||reduced.matches)return;

const prepList=(root,sel)=>{root.querySelectorAll(sel).forEach((el,i)=>el.style.setProperty("--nd-i",String(i)))};
const targets=[
  document.querySelector(".driver-features-page .nd-hours"),
  document.querySelector(".driver-features-page .nd-log-illustration"),
  document.querySelector(".driver-features-page .nd-milestones")
].filter(Boolean);

if(!targets.length)return;
targets.forEach(t=>{
  if(t.matches(".nd-hours"))prepList(t,".nd-hour-legend > div");
  if(t.matches(".nd-log-illustration"))prepList(t,".nd-log-field");
  if(t.matches(".nd-milestones"))prepList(t,".nd-milestone");
});

const seen=new WeakSet();
const animateFifty=node=>{
  const target=Number.parseInt(node.textContent.trim(),10);
  if(!Number.isFinite(target)||target<=0)return;
  const start=performance.now(),dur=620;
  const tick=now=>{
    const p=Math.min(1,(now-start)/dur);
    const eased=1-Math.pow(1-p,3);
    node.textContent=String(Math.round(eased*target));
    if(p<1&&!reduced.matches)requestAnimationFrame(tick);
    else node.textContent=String(target);
  };
  requestAnimationFrame(tick);
};

const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    const el=entry.target;
    if(seen.has(el)||!entry.isIntersecting||entry.intersectionRatio<.25||document.hidden||reduced.matches)continue;
    seen.add(el);
    el.classList.add("nd-in-view");
    if(el.matches(".nd-hours")){
      const bdi=el.querySelector(".nd-total bdi");
      if(bdi)animateFifty(bdi);
    }
    observer.unobserve(el);
  }
},{threshold:.25});

targets.forEach(t=>observer.observe(t));
reduced.addEventListener("change",()=>{if(reduced.matches){observer.disconnect();targets.forEach(t=>t.classList.remove("nd-in-view"))}});
})();
