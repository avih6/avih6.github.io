/* AdMatai Flagship Live Pazam App-Authentic Simulator + Clickable 100-Day Table + Grid Drift Control. */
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
    viewRemain:"נותר לשחרור",
    viewElapsed:"פז״ם שנצבר",
    draftDateLbl:"תאריך גיוס",
    badgeDraft:"לקראת הגיוס",
    badgeHalf:"חצי שירות (פזמולדת)",
    badgeTable:"טבלת המאה!",
    badgeQuarter:"רבע שירות",
    badgeService:"פז״ם חי",
    daysLeft:"ימים לשחרור",
    daysDone:"ימים שנצברו",
    daysToDraft:"ימים לגיוס",
    donePrefix:"בוצעו",
    ofWord:"מתוך",
    daysWord:"יום",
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
    viewRemain:"Remaining",
    viewElapsed:"Elapsed Pazam",
    draftDateLbl:"Draft date",
    badgeDraft:"Pre-enlistment",
    badgeHalf:"Halfway milestone",
    badgeTable:"Final 100 days!",
    badgeQuarter:"Quarter served",
    badgeService:"Live Pazam",
    daysLeft:"days to release",
    daysDone:"days completed",
    daysToDraft:"days to draft",
    donePrefix:"Completed",
    ofWord:"of",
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
    viewRemain:"До дембеля",
    viewElapsed:"Пройдено",
    draftDateLbl:"Дата призыва",
    badgeDraft:"До призыва",
    badgeHalf:"Экватор службы",
    badgeTable:"Стодневка!",
    badgeQuarter:"Четверть службы",
    badgeService:"Служба онлайн",
    daysLeft:"дней до дембеля",
    daysDone:"дней пройдено",
    daysToDraft:"дней до призыва",
    donePrefix:"Пройдено",
    ofWord:"из",
    daysWord:"дн.",
    released:"Дембель!",
    enlisted:"День призыва!",
    units:["Дни","Часы","Мин","Сек"],
    tableCounter:(n)=>`Отмечено ${n} / 100 - нажмите на клетку`
  }
};
const t=i18n[lang]||i18n.he;

// --- 1. Authentic App-Style Live Pazam Simulator ---
const timeCard=body.querySelector(".am-highlight-time");
const demoRing=timeCard?.querySelector(".demo-service");
if(timeCard&&demoRing){
  const copyCol=timeCard.querySelector(":scope > div:first-child");
  const ringSvg=demoRing.querySelector(".demo-pazam-ring svg");
  const badgeEl=demoRing.querySelector(".pazam-badge");
  const numEl=demoRing.querySelector(".pazam-number");
  const labelEl=demoRing.querySelector(".pazam-center > strong");
  const pctEl=demoRing.querySelector(".pazam-percent");
  const fracEl=demoRing.querySelector(".pazam-fraction");
  const progressArcs=[...demoRing.querySelectorAll(".pazam-progress")];

  // Add glowing white handle dot on the ring tip (just like the real AdMatai app)
  let knob=null;
  if(ringSvg){
    knob=document.createElementNS("http://www.w3.org/2000/svg","circle");
    knob.setAttribute("class","pazam-knob");
    knob.setAttribute("cx","130");
    knob.setAttribute("cy","26");
    knob.setAttribute("r","7.5");
    ringSvg.append(knob);
  }

  // App-authentic top segmented toggle inside the live dashboard panel: "נותר לשחרור" | "פז״ם שנצבר"
  let viewMode="remain";
  const seg=document.createElement("div");
  seg.className="am-app-seg";
  seg.setAttribute("role","group");
  const btnRemain=document.createElement("button");
  btnRemain.type="button";btnRemain.className="am-seg-btn is-active";btnRemain.textContent=t.viewRemain;btnRemain.setAttribute("aria-pressed","true");
  const btnElapsed=document.createElement("button");
  btnElapsed.type="button";btnElapsed.className="am-seg-btn";btnElapsed.textContent=t.viewElapsed;btnElapsed.setAttribute("aria-pressed","false");
  seg.append(btnRemain,btnElapsed);
  demoRing.prepend(seg);

  // App-authentic 4 live-ticking boxes DIRECTLY BELOW the ring (Days | Hours | Minutes | Seconds)
  const ticker=document.createElement("div");
  ticker.className="am-live-ticker";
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
  demoRing.append(ticker);

  // Track presets + draft date picker in copy column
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
  dateInput.value=todayISO(-487); // Always ~50% (Pazamoledet) relative to today so it never hits 0
  dateRow.append(dateLbl,dateInput);

  const setView=m=>{
    viewMode=m;
    btnRemain.classList.toggle("is-active",m==="remain");
    btnRemain.setAttribute("aria-pressed",m==="remain"?"true":"false");
    btnElapsed.classList.toggle("is-active",m==="elapsed");
    btnElapsed.setAttribute("aria-pressed",m==="elapsed"?"true":"false");
    updateSim();
  };
  btnRemain.addEventListener("click",()=>setView("remain"));
  btnElapsed.addEventListener("click",()=>setView("elapsed"));

  const pillBtns=t.tracks.map((tr,idx)=>{
    const b=document.createElement("button");
    b.type="button";
    b.className="am-sim-pill"+(idx===0?" is-active":"");
    b.textContent=tr.label;
    b.setAttribute("aria-pressed",idx===0?"true":"false");
    b.addEventListener("click",()=>{
      activeTrack=tr;
      pillBtns.forEach(x=>{const on=x===b;x.classList.toggle("is-active",on);x.setAttribute("aria-pressed",on?"true":"false")});
      dateInput.value=tr.mode==="draft"?todayISO(132):(tr.months===24?todayISO(-365):todayISO(-487));
      seg.hidden=(tr.mode==="draft");
      if(tr.mode==="draft")setView("remain");
      else updateSim();
    });
    pills.append(b);
    return b;
  });

  ctrl.append(pills,dateRow);
  if(copyCol)copyCol.append(ctrl);

  const setRingPct=pct=>{
    const clamped=Math.max(0,Math.min(100,pct));
    progressArcs.forEach(arc=>{arc.style.strokeDasharray=`${clamped.toFixed(2)} 100`});
    if(knob){
      const angle=(-Math.PI/2)+(clamped/100)*Math.PI*2;
      knob.setAttribute("cx",(130+104*Math.cos(angle)).toFixed(1));
      knob.setAttribute("cy",(130+104*Math.sin(angle)).toFixed(1));
    }
  };

  let lastSec=-1;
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
      const pctVal=(elapsedMs/totalMs)*100;
      const remDays=Math.floor(remainMs/86400000);
      if(badgeEl){
        badgeEl.textContent=remDays<=100&&remDays>0?t.badgeTable:(pctVal>=48&&pctVal<=55?t.badgeHalf:(pctVal>=23&&pctVal<=28?t.badgeQuarter:t.badgeService));
      }
      if(labelEl){
        labelEl.textContent=viewMode==="elapsed"?t.daysDone:(remainMs<=0?t.released:t.daysLeft);
      }
    }

    const displayMs=(activeTrack.mode!=="draft"&&viewMode==="elapsed")?elapsedMs:remainMs;
    const totalSec=Math.floor(displayMs/1000);
    const days=Math.floor(totalSec/86400);
    const hours=Math.floor((totalSec%86400)/3600);
    const mins=Math.floor((totalSec%3600)/60);
    const secs=totalSec%60;
    const totalDays=Math.max(1,Math.round(totalMs/86400000));
    const doneDays=Math.max(0,Math.min(totalDays,Math.floor(elapsedMs/86400000)));
    const pct=(elapsedMs/totalMs)*100;

    if(numEl)numEl.textContent=String(days);
    if(pctEl)pctEl.textContent=`${pct.toFixed(1)}%`;
    if(fracEl)fracEl.textContent=`${t.donePrefix} ${doneDays} ${t.ofWord} ${totalDays} ${t.daysWord}`;
    setRingPct(pct);

    unitEls[0].textContent=String(days);
    unitEls[1].textContent=String(hours).padStart(2,"0");
    unitEls[2].textContent=String(mins).padStart(2,"0");
    unitEls[3].textContent=String(secs).padStart(2,"0");
    if(secs!==lastSec){
      lastSec=secs;
      unitEls[3].classList.remove("am-sec-tick");
      void unitEls[3].offsetWidth;
      unitEls[3].classList.add("am-sec-tick");
    }
  };

  dateInput.addEventListener("input",updateSim);
  dateInput.addEventListener("change",updateSim);
  updateSim();

  // Keep ticking live every second whenever tab is visible (pauses only when tab is hidden)
  let tickId=0;
  const syncTick=()=>{
    clearInterval(tickId);tickId=0;
    if(!document.hidden){
      updateSim();
      tickId=setInterval(updateSim,1000);
    }
  };
  document.addEventListener("visibilitychange",syncTick);
  syncTick();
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

// --- 3. Viewport entrance animations & tactical grid drift pause ---
if("IntersectionObserver" in window){
  const targets=[...body.querySelectorAll(".demo-service,.am-days-grid,.am-widget-art,.am-more .feature-card")];
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting&&e.intersectionRatio>=.2){
        observer.unobserve(e.target);
        if(!reduced.matches&&document.visibilityState==="visible"){
          e.target.classList.add(e.target.matches(".demo-service")?"is-ring-visible":"am-in-view");
        }
      }
    }
  },{threshold:.2});
  targets.forEach(e=>observer.observe(e));
  reduced.addEventListener("change",()=>{if(reduced.matches){observer.disconnect();targets.forEach(e=>e.classList.remove("is-ring-visible","am-in-view"))}});

  const hero=body.querySelector(".brand-hero");
  if(hero){
    let heroVisible=true;
    const syncGrid=()=>hero.classList.toggle("am-grid-paused",!heroVisible||document.hidden||reduced.matches);
    new IntersectionObserver(entries=>{heroVisible=entries[0].isIntersecting;syncGrid()},{threshold:.01}).observe(hero);
    document.addEventListener("visibilitychange",syncGrid);
    reduced.addEventListener("change",syncGrid);
    syncGrid();
  }
}
})();
