/* AdMatai Flagship Live Pazam Simulator:
   - Smooth interpolated transitions between 32m / 24m / Pre-enlistment (ring arc + knob gliding along circle + rolling numbers + badge pop)
   - Custom AdMatai olive-and-gold calendar popover (replacing native browser date popup)
   - Interactive clickable 100-day table + viewport-gated tactical grid drift */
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
    weekdays:["א","ב","ג","ד","ה","ו","ש"],
    months:["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"],
    todayBtn:"היום",
    closeBtn:"סגירה",
    prevMonth:"חודש קודם",
    nextMonth:"חודש הבא",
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
    weekdays:["Su","Mo","Tu","We","Th","Fr","Sa"],
    months:["January","February","March","April","May","June","July","August","September","October","November","December"],
    todayBtn:"Today",
    closeBtn:"Close",
    prevMonth:"Previous month",
    nextMonth:"Next month",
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
    weekdays:["Вс","Пн","Вт","Ср","Чт","Пт","Сб"],
    months:["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"],
    todayBtn:"Сегодня",
    closeBtn:"Закрыть",
    prevMonth:"Предыдущий месяц",
    nextMonth:"Следующий месяц",
    tableCounter:(n)=>`Отмечено ${n} / 100 - нажмите на клетку`
  }
};
const t=i18n[lang]||i18n.he;

// --- 1. Authentic App-Style Live Pazam Simulator + Custom Calendar Popover ---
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

  let knob=null;
  if(ringSvg){
    knob=document.createElementNS("http://www.w3.org/2000/svg","circle");
    knob.setAttribute("class","pazam-knob");
    knob.setAttribute("cx","130");
    knob.setAttribute("cy","26");
    knob.setAttribute("r","7.5");
    ringSvg.append(knob);
  }

  let viewMode="remain";
  const segWrap=document.createElement("div");
  segWrap.className="am-app-seg-wrap";
  const seg=document.createElement("div");
  seg.className="am-app-seg";
  seg.setAttribute("role","group");
  const btnRemain=document.createElement("button");
  btnRemain.type="button";btnRemain.className="am-seg-btn is-active";btnRemain.textContent=t.viewRemain;btnRemain.setAttribute("aria-pressed","true");
  const btnElapsed=document.createElement("button");
  btnElapsed.type="button";btnElapsed.className="am-seg-btn";btnElapsed.textContent=t.viewElapsed;btnElapsed.setAttribute("aria-pressed","false");
  seg.append(btnRemain,btnElapsed);
  segWrap.append(seg);
  demoRing.prepend(segWrap);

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

  // Track presets + custom styled date picker
  const ctrl=document.createElement("div");
  ctrl.className="am-sim-controls";
  const pills=document.createElement("div");
  pills.className="am-sim-pills";
  pills.setAttribute("role","group");
  pills.setAttribute("aria-label",t.draftDateLbl);

  let activeTrack=t.tracks[0];
  const makeDate=(offsetDays)=>{
    const d=new Date(Date.now()+offsetDays*86400000);
    return new Date(d.getFullYear(),d.getMonth(),d.getDate());
  };
  let selectedDate=makeDate(-487);
  const fmtDisplay=d=>`${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}/${d.getFullYear()}`;

  // Custom Date Trigger + Popover
  const dateRow=document.createElement("div");
  dateRow.className="am-sim-date-row";
  const dateLbl=document.createElement("span");
  dateLbl.className="am-date-lbl";
  dateLbl.id="am-sim-date-lbl";
  dateLbl.textContent=t.draftDateLbl;

  const pickerWrap=document.createElement("div");
  pickerWrap.className="am-picker-wrap";

  const dateBtn=document.createElement("button");
  dateBtn.type="button";
  dateBtn.className="am-date-trigger";
  dateBtn.setAttribute("aria-labelledby","am-sim-date-lbl");
  dateBtn.setAttribute("aria-haspopup","dialog");
  dateBtn.setAttribute("aria-expanded","false");
  dateBtn.innerHTML=`<bdi class="am-date-val">${fmtDisplay(selectedDate)}</bdi><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;
  const dateValEl=dateBtn.querySelector(".am-date-val");

  const pop=document.createElement("div");
  pop.className="am-cal-pop";
  pop.setAttribute("role","dialog");
  pop.setAttribute("aria-label",t.draftDateLbl);
  pop.hidden=true;

  let viewYear=selectedDate.getFullYear();
  let viewMonth=selectedDate.getMonth();

  const renderCalendar=()=>{
    const now=new Date();
    const firstDay=new Date(viewYear,viewMonth,1).getDay();
    const daysInMonth=new Date(viewYear,viewMonth+1,0).getDate();
    const prevMonthDays=new Date(viewYear,viewMonth,0).getDate();

    pop.innerHTML="";
    const head=document.createElement("div");
    head.className="am-cal-head";

    const nav=document.createElement("div");
    nav.className="am-cal-nav";
    const prevBtn=document.createElement("button");
    prevBtn.type="button";prevBtn.className="am-cal-arrow";prevBtn.setAttribute("aria-label",t.prevMonth);
    prevBtn.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';
    const nextBtn=document.createElement("button");
    nextBtn.type="button";nextBtn.className="am-cal-arrow";nextBtn.setAttribute("aria-label",t.nextMonth);
    nextBtn.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>';
    prevBtn.addEventListener("click",()=>{viewMonth--;if(viewMonth<0){viewMonth=11;viewYear--}renderCalendar()});
    nextBtn.addEventListener("click",()=>{viewMonth++;if(viewMonth>11){viewMonth=0;viewYear++}renderCalendar()});

    const titleWrap=document.createElement("div");
    titleWrap.className="am-cal-ym";
    const mSel=document.createElement("select");
    mSel.className="am-cal-select";mSel.setAttribute("aria-label",t.draftDateLbl);
    t.months.forEach((mn,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=mn;if(i===viewMonth)o.selected=true;mSel.append(o)});
    mSel.addEventListener("change",()=>{viewMonth=Number(mSel.value);renderCalendar()});

    const ySel=document.createElement("select");
    ySel.className="am-cal-select";ySel.setAttribute("aria-label","Year");
    const baseY=now.getFullYear();
    for(let y=baseY-6;y<=baseY+4;y++){const o=document.createElement("option");o.value=String(y);o.textContent=String(y);if(y===viewYear)o.selected=true;ySel.append(o)}
    ySel.addEventListener("change",()=>{viewYear=Number(ySel.value);renderCalendar()});

    titleWrap.append(mSel,ySel);
    nav.append(prevBtn,nextBtn);
    head.append(titleWrap,nav);

    const wk=document.createElement("div");
    wk.className="am-cal-weekdays";
    t.weekdays.forEach(w=>{const s=document.createElement("span");s.textContent=w;wk.append(s)});

    const daysGrid=document.createElement("div");
    daysGrid.className="am-cal-grid";
    for(let i=firstDay-1;i>=0;i--){
      const d=document.createElement("span");
      d.className="am-cal-day is-out";
      d.textContent=String(prevMonthDays-i);
      daysGrid.append(d);
    }
    for(let day=1;day<=daysInMonth;day++){
      const b=document.createElement("button");
      b.type="button";
      b.className="am-cal-day";
      b.textContent=String(day);
      const isSel=selectedDate.getFullYear()===viewYear&&selectedDate.getMonth()===viewMonth&&selectedDate.getDate()===day;
      const isToday=now.getFullYear()===viewYear&&now.getMonth()===viewMonth&&now.getDate()===day;
      if(isSel){b.classList.add("is-selected");b.setAttribute("aria-pressed","true")}
      if(isToday)b.classList.add("is-today");
      b.addEventListener("click",()=>{
        selectedDate=new Date(viewYear,viewMonth,day);
        dateValEl.textContent=fmtDisplay(selectedDate);
        closePop();
        transitionToState();
      });
      daysGrid.append(b);
    }

    const foot=document.createElement("div");
    foot.className="am-cal-foot";
    const todayB=document.createElement("button");
    todayB.type="button";todayB.className="am-cal-foot-btn";todayB.textContent=t.todayBtn;
    todayB.addEventListener("click",()=>{
      selectedDate=new Date(now.getFullYear(),now.getMonth(),now.getDate());
      viewYear=selectedDate.getFullYear();viewMonth=selectedDate.getMonth();
      dateValEl.textContent=fmtDisplay(selectedDate);
      closePop();
      transitionToState();
    });
    const closeB=document.createElement("button");
    closeB.type="button";closeB.className="am-cal-foot-btn";closeB.textContent=t.closeBtn;
    closeB.addEventListener("click",closePop);
    foot.append(todayB,closeB);

    pop.append(head,wk,daysGrid,foot);
  };

  const openPop=()=>{
    viewYear=selectedDate.getFullYear();
    viewMonth=selectedDate.getMonth();
    renderCalendar();
    pop.hidden=false;
    dateBtn.setAttribute("aria-expanded","true");
    requestAnimationFrame(()=>pop.classList.add("is-open"));
  };
  const closePop=()=>{
    pop.classList.remove("is-open");
    dateBtn.setAttribute("aria-expanded","false");
    pop.hidden=true;
  };
  dateBtn.addEventListener("click",()=>{if(pop.hidden)openPop();else closePop()});
  document.addEventListener("click",e=>{if(!pop.hidden&&!pickerWrap.contains(e.target))closePop()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!pop.hidden){closePop();dateBtn.focus()}});

  pickerWrap.append(dateBtn,pop);
  dateRow.append(dateLbl,pickerWrap);

  // Smooth ring & numeric interpolation state
  let curPct=50,curDays=487,animRaf=0,lastSec=-1,lastBadge="";

  const renderRingVisual=pct=>{
    const clamped=Math.max(0,Math.min(100,pct));
    progressArcs.forEach(arc=>{arc.style.strokeDasharray=`${clamped.toFixed(2)} 100`});
    if(knob){
      const angle=(-Math.PI/2)+(clamped/100)*Math.PI*2;
      knob.setAttribute("cx",(130+104*Math.cos(angle)).toFixed(1));
      knob.setAttribute("cy",(130+104*Math.sin(angle)).toFixed(1));
    }
  };

  const computeState=()=>{
    const start=new Date(selectedDate.getFullYear(),selectedDate.getMonth(),selectedDate.getDate(),8,0,0);
    const now=new Date();
    let end,totalMs,remainMs,elapsedMs,badge,label;

    if(activeTrack.mode==="draft"){
      end=start;
      const preStart=new Date(end.getTime()-365*86400000);
      totalMs=end.getTime()-preStart.getTime();
      remainMs=Math.max(0,end.getTime()-now.getTime());
      elapsedMs=Math.max(0,totalMs-remainMs);
      badge=t.badgeDraft;
      label=remainMs<=0?t.enlisted:t.daysToDraft;
    }else{
      end=new Date(start);
      end.setMonth(end.getMonth()+activeTrack.months);
      totalMs=Math.max(86400000,end.getTime()-start.getTime());
      remainMs=Math.max(0,end.getTime()-now.getTime());
      elapsedMs=Math.max(0,Math.min(totalMs,now.getTime()-start.getTime()));
      const pctVal=(elapsedMs/totalMs)*100;
      const remDays=Math.floor(remainMs/86400000);
      badge=remDays<=100&&remDays>0?t.badgeTable:(pctVal>=48&&pctVal<=55?t.badgeHalf:(pctVal>=23&&pctVal<=28?t.badgeQuarter:t.badgeService));
      label=viewMode==="elapsed"?t.daysDone:(remainMs<=0?t.released:t.daysLeft);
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
    return {days,hours,mins,secs,totalDays,doneDays,pct,badge,label};
  };

  const applyInstant=(s,pulseSec=false)=>{
    curPct=s.pct;curDays=s.days;
    if(badgeEl)badgeEl.textContent=s.badge;
    if(labelEl)labelEl.textContent=s.label;
    if(numEl)numEl.textContent=String(s.days);
    if(pctEl)pctEl.textContent=`${s.pct.toFixed(1)}%`;
    if(fracEl)fracEl.textContent=`${t.donePrefix} ${s.doneDays} ${t.ofWord} ${s.totalDays} ${t.daysWord}`;
    renderRingVisual(s.pct);
    unitEls[0].textContent=String(s.days);
    unitEls[1].textContent=String(s.hours).padStart(2,"0");
    unitEls[2].textContent=String(s.mins).padStart(2,"0");
    unitEls[3].textContent=String(s.secs).padStart(2,"0");
    if(pulseSec&&s.secs!==lastSec&&!reduced.matches){
      lastSec=s.secs;
      unitEls[3].classList.remove("am-sec-tick");
      void unitEls[3].offsetWidth;
      unitEls[3].classList.add("am-sec-tick");
    }
  };

  const transitionToState=()=>{
    const target=computeState();
    cancelAnimationFrame(animRaf);
    if(reduced.matches){applyInstant(target,false);return}

    const fromPct=curPct,fromDays=curDays;
    if(badgeEl){
      badgeEl.textContent=target.badge;
      if(target.badge!==lastBadge){
        lastBadge=target.badge;
        badgeEl.classList.remove("am-badge-swap");
        void badgeEl.offsetWidth;
        badgeEl.classList.add("am-badge-swap");
      }
    }
    if(labelEl)labelEl.textContent=target.label;
    if(fracEl)fracEl.textContent=`${t.donePrefix} ${target.doneDays} ${t.ofWord} ${target.totalDays} ${t.daysWord}`;
    unitEls[1].textContent=String(target.hours).padStart(2,"0");
    unitEls[2].textContent=String(target.mins).padStart(2,"0");
    unitEls[3].textContent=String(target.secs).padStart(2,"0");

    // Subtle card pulse
    demoRing.classList.remove("am-mode-shift");
    void demoRing.offsetWidth;
    demoRing.classList.add("am-mode-shift");

    const startTime=performance.now(),dur=480;
    const step=now=>{
      const p=Math.min(1,(now-startTime)/dur);
      const ease=1-Math.pow(1-p,3);
      const pVal=fromPct+(target.pct-fromPct)*ease;
      const dVal=Math.round(fromDays+(target.days-fromDays)*ease);
      curPct=pVal;curDays=dVal;
      renderRingVisual(pVal);
      if(numEl)numEl.textContent=String(dVal);
      if(pctEl)pctEl.textContent=`${pVal.toFixed(1)}%`;
      unitEls[0].textContent=String(dVal);
      if(p<1)animRaf=requestAnimationFrame(step);
      else applyInstant(computeState(),false);
    };
    animRaf=requestAnimationFrame(step);
  };

  const setView=m=>{
    if(viewMode===m)return;
    viewMode=m;
    btnRemain.classList.toggle("is-active",m==="remain");
    btnRemain.setAttribute("aria-pressed",m==="remain"?"true":"false");
    btnElapsed.classList.toggle("is-active",m==="elapsed");
    btnElapsed.setAttribute("aria-pressed",m==="elapsed"?"true":"false");
    transitionToState();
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
      if(activeTrack===tr)return;
      activeTrack=tr;
      pillBtns.forEach(x=>{const on=x===b;x.classList.toggle("is-active",on);x.setAttribute("aria-pressed",on?"true":"false")});
      selectedDate=tr.mode==="draft"?makeDate(132):(tr.months===24?makeDate(-365):makeDate(-487));
      dateValEl.textContent=fmtDisplay(selectedDate);
      segWrap.classList.toggle("is-collapsed",tr.mode==="draft");
      if(tr.mode==="draft"){
        viewMode="remain";
        btnRemain.classList.add("is-active");btnRemain.setAttribute("aria-pressed","true");
        btnElapsed.classList.remove("is-active");btnElapsed.setAttribute("aria-pressed","false");
      }
      transitionToState();
    });
    pills.append(b);
    return b;
  });

  ctrl.append(pills,dateRow);
  if(copyCol)copyCol.append(ctrl);

  applyInstant(computeState(),false);

  let tickId=0;
  const syncTick=()=>{
    clearInterval(tickId);tickId=0;
    if(!document.hidden){
      tickId=setInterval(()=>{if(!animRaf||curPct===computeState().pct)applyInstant(computeState(),true)},1000);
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
