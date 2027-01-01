/* Electricity Calculator: animated meter entrance + live interactive kWh difference calculator. */
(()=>{"use strict";
const visual=document.querySelector("[data-energy-visual]");
if(!visual)return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const nf=new Intl.NumberFormat(document.documentElement.lang||"en");

const readings=[...visual.querySelectorAll(".ec-meter-readings > div")];
const totalBdi=visual.querySelector(".ec-total strong bdi");
const bolt=visual.querySelector(".ec-bolt");

let prevInput=null,currInput=null,displayed=12,rafId=0;
const parseNum=s=>Math.max(0,Number.parseInt(String(s||"").replace(/[^\d]/g,""),10)||0);

const animateTotal=target=>{
  if(!totalBdi)return;
  cancelAnimationFrame(rafId);
  if(reduced.matches){displayed=target;totalBdi.textContent=nf.format(target);return}
  const from=displayed,start=performance.now(),dur=360;
  const tick=now=>{
    const p=Math.min(1,(now-start)/dur);
    const eased=1-Math.pow(1-p,3);
    const cur=Math.round(from+(target-from)*eased);
    displayed=cur;
    totalBdi.textContent=nf.format(cur);
    if(p<1)rafId=requestAnimationFrame(tick);
    else{displayed=target;totalBdi.textContent=nf.format(target)}
  };
  rafId=requestAnimationFrame(tick);
  if(bolt){bolt.classList.remove("ec-bolt-flash");void bolt.offsetWidth;bolt.classList.add("ec-bolt-flash")}
};

if(readings.length>=2&&totalBdi){
  const makeInput=(wrap,id)=>{
    const span=wrap.querySelector("span"),bdi=wrap.querySelector("bdi");
    if(!bdi)return null;
    const initVal=parseNum(bdi.textContent);
    const inp=document.createElement("input");
    inp.type="text";
    inp.inputMode="numeric";
    inp.className="ec-meter-input";
    inp.id=id;
    inp.maxLength=7;
    inp.dir="ltr";
    inp.value=String(initVal);
    inp.setAttribute("aria-label",span?span.textContent.trim():id);
    if(span){
      const lbl=document.createElement("label");
      lbl.htmlFor=id;
      lbl.className="ec-meter-lbl";
      lbl.textContent=span.textContent;
      span.replaceWith(lbl);
    }
    bdi.replaceWith(inp);
    return inp;
  };
  prevInput=makeInput(readings[0],"ec-prev-reading");
  currInput=makeInput(readings[1],"ec-curr-reading");

  const recalc=()=>{
    const p=parseNum(prevInput?.value),c=parseNum(currInput?.value);
    animateTotal(Math.max(0,c-p));
  };
  prevInput?.addEventListener("input",recalc);
  currInput?.addEventListener("input",recalc);
}

if(reduced.matches||!("IntersectionObserver" in window)){
  visual.classList.add("ec-enter");
  return;
}

if(totalBdi){displayed=0;totalBdi.textContent=nf.format(0)}
const observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.25)){
    visual.classList.add("ec-enter");
    const target=Math.max(0,parseNum(currInput?.value)-parseNum(prevInput?.value));
    setTimeout(()=>animateTotal(target||12),240);
    observer.disconnect();
  }
},{threshold:.25});
observer.observe(visual);
})();
