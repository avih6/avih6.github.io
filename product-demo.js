/* My List interactive shopping demo choreography:
   1. Items appear one by one while non-interactive.
   2. Only after all items settle, the pre-selected checkbox ticks with checkmark draw + directional strikethrough line.
   3. Only after that completes, the interactive hint fades in and the user can toggle any item. */
(()=>{'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const nf=new Intl.NumberFormat(document.documentElement.lang||'en');

document.querySelectorAll('[data-shopping-demo]').forEach(demo=>{
  const rows=[...demo.querySelectorAll('.demo-shopping-row')];
  const boxes=[...demo.querySelectorAll('input[type=checkbox]')];
  const count=demo.querySelector('[data-demo-count]');
  const progress=demo.querySelector('[data-demo-progress]');
  const fmt=demo.dataset.countFormat;
  if(!count||!progress||!fmt||!rows.length)return;

  // Wrap item text inside an inline span so the ::after strikethrough line spans exact text width
  rows.forEach((row,i)=>{
    row.style.setProperty('--row-i',String(i));
    const item=row.querySelector('.demo-shopping-item');
    if(item&&!item.querySelector('.demo-item-text')){
      const inner=document.createElement('span');
      inner.className='demo-item-text';
      inner.textContent=item.textContent;
      item.textContent='';
      item.append(inner);
    }
  });

  const update=(popCount=false)=>{
    const checked=boxes.filter(b=>b.checked).length;
    progress.value=checked;
    count.textContent=fmt.replace('{done}',nf.format(checked)).replace('{total}',nf.format(boxes.length));
    if(popCount&&!reduced.matches){
      count.classList.remove('is-pop');
      void count.offsetWidth;
      count.classList.add('is-pop');
    }
  };

  boxes.forEach(b=>b.addEventListener('change',()=>update(true)));

  if(reduced.matches||!('IntersectionObserver' in window)){
    demo.dataset.demoPhase='ready';
    update(false);
    return;
  }

  // Record initially checked checkboxes, reset to 0 for the choreographed intro
  const initialTargets=boxes.filter(b=>b.checked);
  const autoTarget=initialTargets.length?initialTargets:[boxes[1]||boxes[0]];
  boxes.forEach(b=>{b.checked=false;b.disabled=true});
  demo.dataset.demoPhase='waiting';
  update(false);

  let started=false;
  const timers=[];
  const later=(fn,ms)=>{const id=setTimeout(fn,ms);timers.push(id)};
  const finishNow=()=>{
    timers.forEach(clearTimeout);
    timers.length=0;
    autoTarget.forEach(b=>{b.checked=true});
    boxes.forEach(b=>{b.disabled=false});
    demo.dataset.demoPhase='ready';
    update(false);
  };

  const startSequence=()=>{
    if(started)return;
    started=true;
    demo.dataset.demoPhase='intro';

    // Stage 1: stagger items in one by one
    const stepMs=145,enterDur=340;
    const itemsDoneAt=(rows.length-1)*stepMs+enterDur;

    // Stage 2: only after all items finish appearing, check the target item & draw strikethrough line
    later(()=>{
      if(reduced.matches){finishNow();return}
      autoTarget.forEach(b=>{b.checked=true});
      update(true);
    },itemsDoneAt+160);

    // Stage 3: only after check + strikethrough animation settles, reveal interactive cue & unlock
    later(()=>{
      boxes.forEach(b=>{b.disabled=false});
      demo.dataset.demoPhase='ready';
    },itemsDoneAt+720);
  };

  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting&&e.intersectionRatio>=.25&&!document.hidden){
        observer.disconnect();
        startSequence();
        break;
      }
    }
  },{threshold:.25});
  observer.observe(demo);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&!started){
      const rect=demo.getBoundingClientRect();
      if(rect.top<innerHeight&&rect.bottom>0){observer.disconnect();startSequence()}
    }
  });
  reduced.addEventListener('change',()=>{if(reduced.matches){observer.disconnect();finishNow()}});
});
})();
