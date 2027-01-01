/* New Driver:
   1. Hero Driving Log 3-stage choreography: trips appear one by one -> only then checkboxes tick with checkmark draw + animated line & live total count -> only then interactive cue appears and user can toggle trips.
   2. Viewport-triggered 50-hour bar fill, driving-log cascade, and milestone choreography. */
(()=>{"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)");

// --- Hero Driving Log interactive 3-stage choreography ---
const heroDemo=document.querySelector(".driver-features-page .demo-driver");
if(heroDemo){
  const logWrap=heroDemo.querySelector(".demo-log");
  const totalBdi=heroDemo.querySelector(".demo-result-neutral bdi");
  const noteEl=heroDemo.querySelector(".demo-note");
  const rawRows=logWrap?[...logWrap.querySelectorAll(":scope > div")]:[];

  if(logWrap&&totalBdi&&rawRows.length){
    const lang=document.documentElement.lang||"en";
    if(noteEl){
      noteEl.textContent=lang==="he"
        ?"אפשר לסמן או לבטל נסיעות להדגמה - לא נתוני נהיגה אישיים."
        :lang==="ru"
          ?"Отмечайте поездки для примера - это не личные данные."
          :"Toggle sample trips to preview - not personal driving records.";
    }

    const parseMin=str=>{
      const m=String(str||"").trim().match(/^(\d+):(\d{2})$/);
      return m?(Number(m[1])*60+Number(m[2])):0;
    };
    const fmtMin=mins=>`${Math.floor(mins/60)}:${String(mins%60).padStart(2,"0")}`;

    const boxes=[];
    rawRows.forEach((div,i)=>{
      const labelText=div.querySelector("span")?.textContent?.trim()||"";
      const durText=div.querySelector("bdi")?.textContent?.trim()||"0:00";
      const mins=parseMin(durText);

      const lbl=document.createElement("label");
      lbl.className="nd-trip-row";
      lbl.style.setProperty("--row-i",String(i));

      const input=document.createElement("input");
      input.type="checkbox";
      input.checked=true;
      input.dataset.minutes=String(mins);

      const box=document.createElement("span");
      box.className="nd-trip-box";
      box.setAttribute("aria-hidden","true");
      box.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      const nameWrap=document.createElement("span");
      nameWrap.className="nd-trip-name";
      const nameInner=document.createElement("span");
      nameInner.className="nd-trip-text";
      nameInner.textContent=labelText;
      nameWrap.append(nameInner);

      const dur=document.createElement("bdi");
      dur.className="nd-trip-dur";
      dur.textContent=durText;

      lbl.append(input,box,nameWrap,dur);
      div.replaceWith(lbl);
      boxes.push(input);
    });

    let displayedMin=0,rafId=0;
    const sumChecked=()=>boxes.reduce((acc,b)=>acc+(b.checked?Number(b.dataset.minutes||0):0),0);
    const animateTotal=target=>{
      cancelAnimationFrame(rafId);
      if(reduced.matches){displayedMin=target;totalBdi.textContent=fmtMin(target);return}
      const from=displayedMin,start=performance.now(),dur=320;
      const step=now=>{
        const p=Math.min(1,(now-start)/dur);
        const eased=1-Math.pow(1-p,3);
        const cur=Math.round(from+(target-from)*eased);
        displayedMin=cur;
        totalBdi.textContent=fmtMin(cur);
        if(p<1)rafId=requestAnimationFrame(step);
        else{displayedMin=target;totalBdi.textContent=fmtMin(target)}
      };
      rafId=requestAnimationFrame(step);
      totalBdi.classList.remove("is-pop");
      void totalBdi.offsetWidth;
      totalBdi.classList.add("is-pop");
    };

    boxes.forEach(b=>b.addEventListener("change",()=>animateTotal(sumChecked())));

    if(reduced.matches||!("IntersectionObserver" in window)){
      heroDemo.dataset.demoPhase="ready";
      displayedMin=sumChecked();
      totalBdi.textContent=fmtMin(displayedMin);
    }else{
      boxes.forEach(b=>{b.checked=false;b.disabled=true});
      displayedMin=0;
      totalBdi.textContent="0:00";
      heroDemo.dataset.demoPhase="waiting";

      let started=false;
      const timers=[];
      const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
      const finishNow=()=>{
        timers.forEach(clearTimeout);
        timers.length=0;
        boxes.forEach(b=>{b.checked=true;b.disabled=false});
        displayedMin=sumChecked();
        totalBdi.textContent=fmtMin(displayedMin);
        heroDemo.dataset.demoPhase="ready";
      };

      const startSequence=()=>{
        if(started)return;
        started=true;
        heroDemo.dataset.demoPhase="intro";
        const stepMs=165,enterDur=340;
        const itemsDoneAt=(boxes.length-1)*stepMs+enterDur;

        // Stage 2: only after items finish appearing, check trips one by one with checkmark + line + total count
        boxes.forEach((b,idx)=>{
          later(()=>{
            if(reduced.matches){finishNow();return}
            b.checked=true;
            animateTotal(sumChecked());
          },itemsDoneAt+180+idx*340);
        });

        // Stage 3: only after check + line animations settle, reveal interactive note & unlock
        later(()=>{
          boxes.forEach(b=>{b.disabled=false});
          heroDemo.dataset.demoPhase="ready";
        },itemsDoneAt+180+(boxes.length-1)*340+540);
      };

      const heroObs=new IntersectionObserver(entries=>{
        for(const e of entries){
          if(e.isIntersecting&&e.intersectionRatio>=.25&&!document.hidden){
            heroObs.disconnect();
            startSequence();
            break;
          }
        }
      },{threshold:.25});
      heroObs.observe(heroDemo);
      document.addEventListener("visibilitychange",()=>{
        if(!document.hidden&&!started){
          const rect=heroDemo.getBoundingClientRect();
          if(rect.top<innerHeight&&rect.bottom>0){heroObs.disconnect();startSequence()}
        }
      });
      reduced.addEventListener("change",()=>{if(reduced.matches){heroObs.disconnect();finishNow()}});
    }
  }
}

// --- Lower page section animations (50-hour bar, driving log fields, milestones) ---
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
