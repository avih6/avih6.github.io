/* AdMatai Flagship Motion & Live Interactive Pazam / Enlistment Simulator + Clickable 100-Day Table. */
(()=>{"use strict";
const body=document.querySelector(".admatai-product-page");
if(!body)return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const lang=document.documentElement.lang||"he";

const i18n={
  he:{
    tracks:[
      {id:"32m",label:"סדיר 32 חודשים",months:32,mode:"service"},
      {id:"24m",label:"סדיר 24 חודשים",months:24,mode:"service"},
      {id:"draft",label:"מלש״ב לגיוס",months:0,mode:"draft"}
    ],
    draftDateLbl:"תאריך גיוס",
    badgeService:"פז״ם חי",
    badgeDraft:"לקראת הגיוס",
    daysLeft:"ימים לשחרור",
    daysToDraft:"ימים לגיוס",
    completed:"מתוך",
    daysWord:"ימים",
    released:"משוחרר!",
    enlisted:"בהצלחה בגיוס!",
    units:["ימים","שעות","דקות","שניות"],
    tableCounter:(n)=>`${n} / 100 ימים סומנו - לחצו על משבצת לסימון`
  },
  en:{
    tracks:[
      {id:"32m",label:"32 months",months:32,mode:"service"},
      {id:"24m",label:"24 months",months:24,mode:"service"},
      {id:"draft",label:"Pre-enlistment",months:0,mode:"draft"}
    ],
    draftDateLbl:"Draft date",
    badgeService:"LIVE PAZAM",
    badgeDraft:"ENLISTMENT",
    daysLeft:"days to release",
    daysToDraft:"days to draft",
    completed:"of",
    daysWord:"days",
    released:"Discharged!",
    enlisted:"Draft day!",
    units:["Days","Hours","Min","Sec"],
    tableCounter:(n)=>`${n} / 100 days marked - click any tile`
  },
  ru:{
    tracks:[
      {id:"32m",label:"32 месяца",months:32,mode:"service"},
      {id:"24m",label:"24 месяца",months:24,mode:"service"},
      {id:"draft",label:"До призыва",months:0,mode:"draft"}
    ],
    draftDateLbl:"Дата призыва",
    badgeService:"СЛУЖБА",
    badgeDraft:"ДО ПРИЗЫВА",
    daysLeft:"дней до дембеля",
    daysToDraft:"дней до призыва",
    completed:"из",
    daysWord:"дн.",
    released:"Дембель!",
    enlisted:"День призыва!",
    units:["Дни","Часы","Мин","Сек"],
    tableCounter:(n)=>`Отмечено ${n} / 100 - нажмите на клетку`
  }
};
const t=i18n[lang]||i18n.he;

// --- 1. Live Interactive Pazam & Enlistment Simulator ---
const timeCard=body.querySelector(".am-highlight-time");
const demoRing=timeCard?.querySelector(".demo-service");
if(timeCard&&demoRing){
  const copyCol=timeCard.querySelector(":scope > div:first-child");
  const badgeEl=demoRing.querySelector(".pazam-badge");
  const numEl=demoRing.querySelector(".pazam-number");
  const labelEl=demoRing.querySelector(".pazam-center > strong");
  const pctEl=demoRing.querySelector(".pazam-percent");
  const fracEl=demoRing.querySelector(".pazam-fraction");
  const progressArcs=[...demoRing.querySelectorAll(".pazam-progress")];

  // Build interactive controls in left copy column
  const ctrl=document.createElement("div");
  ctrl.className="am-sim-controls";

  const pills=document.createElement("div");
  pills.className="am-sim-pills";
  pills.setAttribute("role","group");
  pills.setAttribute("aria-label",t.draftDateLbl);

  let activeTrack=t.tracks[0];
  const todayISO=(offsetDays)=>{
    const d=new Date(Date.now()+offsetDays*86400000);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  };

  const dateRow=document.createElement("div");
  dateRow.className="am-sim-date-row";
  const dateLbl=document.createElement("label");
  dateLbl.htmlFor="am-sim-date";
  dateLbl.textContent=t.draftDateLbl;
  const dateInput=document.createElement("input");
  dateInput.type="date";
  dateInput.id="am-sim-date";
  dateInput.className="am-sim-date";
  dateInput.value=todayISO(-585); // ~60% through 32-month service
  dateRow.append(dateLbl,dateInput);

  // Live D:H:M:S ticking strip
  const ticker=document.createElement("div");
  ticker.className="am-live-ticker";
  ticker.setAttribute("dir","ltr");
  const unitEls=t.units.map(u=>{
    const box=document.createElement("div");
    box.className="am-tick-unit";
    const val=document.createElement("bdi");
    val.textContent="00";
    const cap=document.createElement("span");
    cap.textContent=u;
    box.append(val,cap);
    ticker.append(box);
    return val;
  });

  const pillBtns=t.tracks.map((tr,idx)=>{
    const b=document.createElement("button");
    b.type="button";
    b.className="am-sim-pill"+(idx===0?" is-active":"");
    b.textContent=tr.label;
    b.setAttribute("aria-pressed",idx===0?"true":"false");
    b.addEventListener("click",()=>{
      activeTrack=tr;
      pillBtns.forEach(x=>{const on=x===b;x.classList.toggle("is-active",on);x.setAttribute("aria-pressed",on?"true":"false")});
      dateInput.value=tr.mode==="draft"?todayISO(132):(tr.months===24?todayISO(-430):todayISO(-585));
      updateSim();
    });
    pills.append(b);
    return b;
  });

  ctrl.append(pills,dateRow,ticker);
  if(copyCol)copyCol.append(ctrl);

  const setRingPct=pct=>{
    const clamped=Math.max(0,Math.min(100,pct));
    progressArcs.forEach(arc=>{arc.style.strokeDasharray=`${clamped.toFixed(1)} 100`});
  };

  const updateSim=()=>{
    const raw=dateInput.value;
    const parts=raw.split("-").map(Number);
    if(parts.length!==3||!parts[0])return;
    const start=new Date(parts[0],parts[1]-1,parts[2],8,0,0);
    const now=new Date();
    let end,totalMs,remainMs,elapsedMs;

    if(activeTrack.mode==="draft"){
      end=start;
      const preStart=new Date(end.getTime()-365*86400000);
      totalMs=end.getTime()-preStart.getTime();
      remainMs=Math.max(0,end.getTime()-now.getTime());
      elapsedMs=Math.max(0,totalMs-remainMs);
      if(badgeEl)badgeEl.textContent=t.badgeDraft;
      if(labelEl)labelEl.textContent=remainMs<=0?t.enlisted:t.daysToDraft;
    }else{
      end=new Date(start);
      end.setMonth(end.getMonth()+activeTrack.months);
      totalMs=Math.max(86400000,end.getTime()-start.getTime());
      remainMs=Math.max(0,end.getTime()-now.getTime());
      elapsedMs=Math.max(0,Math.min(totalMs,now.getTime()-start.getTime()));
      if(badgeEl)badgeEl.textContent=t.badgeService;
      if(labelEl)labelEl.textContent=remainMs<=0?t.released:t.daysLeft;
    }

    const totalSec=Math.floor(remainMs/1000);
    const days=Math.floor(totalSec/86400);
    const hours=Math.floor((totalSec%86400)/3600);
    const mins=Math.floor((totalSec%3600)/60);
    const secs=totalSec%60;
    const totalDays=Math.max(1,Math.round(totalMs/86400000));
    const doneDays=Math.max(0,Math.min(totalDays,Math.floor(elapsedMs/86400000)));
    const pct=(elapsedMs/totalMs)*100;

    if(numEl)numEl.textContent=String(days);
    if(pctEl)pctEl.textContent=`${pct.toFixed(1)}%`;
    if(fracEl)fracEl.textContent=`${doneDays} ${t.completed} ${totalDays} ${t.daysWord}`;
    setRingPct(pct);

    unitEls[0].textContent=String(days);
    unitEls[1].textContent=String(hours).padStart(2,"0");
    unitEls[2].textContent=String(mins).padStart(2,"0");
    unitEls[3].textContent=String(secs).padStart(2,"0");
  };

  dateInput.addEventListener("input",updateSim);
  dateInput.addEventListener("change",updateSim);
  updateSim();

  // Tick seconds only while visible & tab active
  let simVisible=false,tickId=0;
  const syncTick=()=>{
    clearInterval(tickId);tickId=0;
    if(simVisible&&!document.hidden&&!reduced.matches){
      updateSim();
      tickId=setInterval(updateSim,1000);
    }
  };
  if("IntersectionObserver" in window){
    new IntersectionObserver(entries=>{
      simVisible=entries[0].isIntersecting;
      syncTick();
    },{threshold:.1}).observe(timeCard);
  }
  document.addEventListener("visibilitychange",syncTick);
  reduced.addEventListener("change",syncTick);
}

// --- 2. Interactive Clickable 100-Day Table ---
const tableCard=body.querySelector(".am-highlight-table");
const grid=tableCard?.querySelector(".am-days-grid");
if(tableCard&&grid){
  const cells=[...grid.querySelectorAll("i")];
  const counter=document.createElement("p");
  counter.className="am-table-counter";
  const updateCount=()=>{
    const n=cells.filter(c=>c.classList.contains("is-marked")).length;
    counter.textContent=t.tableCounter(n);
  };
  cells.forEach((cell,i)=>{
    if(i<36)cell.classList.add("is-marked");
    cell.style.setProperty("--am-day-index",String(i));
    cell.setAttribute("role","button");
    cell.tabIndex=0;
    cell.setAttribute("aria-pressed",i<36?"true":"false");
    cell.setAttribute("aria-label",`${i+1}/100`);
    const toggle=()=>{
      const on=cell.classList.toggle("is-marked");
      cell.setAttribute("aria-pressed",on?"true":"false");
      updateCount();
    };
    cell.addEventListener("click",toggle);
    cell.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle()}});
  });
  tableCard.querySelector(":scope > div:first-child")?.append(counter);
  updateCount();
}

// --- 3. Viewport entrance animations & subtle hero grid parallax ---
if("IntersectionObserver" in window){
  const targets=[...body.querySelectorAll(".demo-service,.am-clock-art,.am-days-grid,.am-widget-art,.am-more .feature-card")];
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting&&e.intersectionRatio>=.25){
        observer.unobserve(e.target);
        if(!reduced.matches&&document.visibilityState==="visible"){
          e.target.classList.add(e.target.matches(".demo-service")?"is-ring-visible":"am-in-view");
        }
      }
    }
  },{threshold:.25});
  targets.forEach(e=>observer.observe(e));
  reduced.addEventListener("change",()=>{if(reduced.matches){observer.disconnect();targets.forEach(e=>e.classList.remove("is-ring-visible","am-in-view"))}});

  const hero=body.querySelector(".brand-hero");
  if(hero){
    let visible=false,frame=0;
    const update=()=>{frame=0;if(!visible||reduced.matches||document.visibilityState!=="visible")return;const shift=Math.max(0,Math.min(18,-hero.getBoundingClientRect().top*.04));hero.style.setProperty("--am-grid-shift",shift.toFixed(2)+"px")};
    const schedule=()=>{if(visible&&!reduced.matches&&!frame)frame=requestAnimationFrame(update)};
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)schedule()},{threshold:.01}).observe(hero);
    addEventListener("scroll",schedule,{passive:true});
    reduced.addEventListener("change",()=>{if(reduced.matches){if(frame)cancelAnimationFrame(frame);frame=0;hero.style.removeProperty("--am-grid-shift")}else schedule()});
  }
}
})();
