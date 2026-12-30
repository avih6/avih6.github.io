(()=>{'use strict';const doc=document.documentElement;const modes=['light','dark'];let theme;try{theme=localStorage.getItem('theme')}catch{}if(!modes.includes(theme))theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';const apply=()=>{doc.dataset.theme=theme;const b=document.getElementById('theme-btn');if(b){const label=b.dataset[theme==='dark'?'light':'dark'];b.setAttribute('aria-label',label);b.title=label;}const m=document.querySelector('meta[name=theme-color]');if(m)m.content=theme==='dark'?'#0d1523':'#f4f7fb'};apply();document.getElementById('theme-btn')?.addEventListener('click',()=>{theme=theme==='dark'?'light':'dark';try{localStorage.setItem('theme',theme)}catch{}apply()});document.getElementById('page-language')?.addEventListener('change',e=>{const v=e.target.value;if(['en','he','ru'].includes(v)){const dest=e.target.dataset.base+v+'/';location.assign(dest)}});const grid = document.querySelector('.app-grid');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.app-card')];
  const compact = matchMedia('(max-width:680px), (hover:none), (pointer:coarse)');
  let current = null, closeTimer = 0, openTimer = 0, frame = 0;
  let blockedPointer=null, lastPointer=null;
  const cancelClose = () => { clearTimeout(closeTimer); closeTimer = 0; };
  const cancelOpen = () => { clearTimeout(openTimer); openTimer = 0; };
  const close = ({focus=false,dismiss=false}={}) => {
    cancelClose(); cancelOpen();
    if (!current) return;
    const {card, button, panel, slot, popup, modal} = current;
    if(dismiss&&lastPointer)blockedPointer={...lastPointer};
    current = null;
    if (modal && popup.open) popup.close();
    panel.hidden = true;
    slot.append(panel);
    delete card.dataset.previewActive;
    button.setAttribute('aria-expanded','false');
    popup.remove();
    if (focus) button.focus({preventScroll:true});
  };
  const position = () => {
    if (!current || current.modal) return;
    const {card, popup} = current;
    const anchor = card.getBoundingClientRect();
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    if (anchor.bottom < 0 || anchor.top > vh) { close(); return; }
    const gap=10, margin=12;
    // Fit beside the selected card when possible. Never cover its title or actions.
    popup.style.maxHeight = Math.max(120,vh-2*margin)+'px';
    const w = popup.offsetWidth, h=popup.offsetHeight;
    const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,Math.max(lo,hi)));
    const right=vw-anchor.right-gap-margin, left=anchor.left-gap-margin;
    const below=vh-anchor.bottom-gap-margin, above=anchor.top-gap-margin;
    let x, y;
    // Favor an outside column beside an edge card; otherwise use above/below.
    if (right>=w || left>=w) {
      const gridBounds=grid.getBoundingClientRect();
      const outsideLeft=anchor.left-gridBounds.left<4 && left>=w;
      const outsideRight=gridBounds.right-anchor.right<4 && right>=w;
      x=outsideLeft ? anchor.left-gap-w : outsideRight ? anchor.right+gap :
        (right>=w && right>=left) ? anchor.right+gap : anchor.left-gap-w;
      y=clamp(anchor.top+(anchor.height-h)/2,margin,vh-h-margin);
    } else if (below>=Math.min(h,above) && below>=100) {
      popup.style.maxHeight=Math.min(vh-2*margin,below)+'px';
      x=clamp(anchor.left+(anchor.width-w)/2,margin,vw-w-margin);
      y=anchor.bottom+gap;
    } else if (above>=100) {
      popup.style.maxHeight=Math.min(vh-2*margin,above)+'px';
      x=clamp(anchor.left+(anchor.width-w)/2,margin,vw-w-margin);
      y=anchor.top-gap-popup.offsetHeight;
    } else {
      // Narrow desktop at large type: use a dialog rather than overlapping the card.
      const active=current;
      close();
      if (active.pinned) open(active.card,true,true);
      return;
    }
    popup.style.left=Math.round(x)+'px';
    popup.style.top=Math.round(y)+'px';
    popup.style.visibility='visible';
  };
  const schedulePosition=()=>{
    if (!current || current.modal || frame) return;
    frame=requestAnimationFrame(()=>{frame=0;position()});
  };
  // Keep the narrow physical transfer gap between the anchor and its popup
  // hoverable, even for a slow pointer. Other departures still dismiss normally.
  const inTransferGap=()=>{
    if(!current||current.modal||current.pinned||!lastPointer)return false;
    const a=current.card.getBoundingClientRect(),b=current.popup.getBoundingClientRect();
    const {x,y}=lastPointer, pad=3;
    const withinY=y>=Math.min(a.top,b.top)-pad&&y<=Math.max(a.bottom,b.bottom)+pad;
    const withinX=x>=Math.min(a.left,b.left)-pad&&x<=Math.max(a.right,b.right)+pad;
    if(b.left>=a.right)return withinY&&x>=a.right-pad&&x<=b.left+pad;
    if(a.left>=b.right)return withinY&&x>=b.right-pad&&x<=a.left+pad;
    if(b.top>=a.bottom)return withinX&&y>=a.bottom-pad&&y<=b.top+pad;
    if(a.top>=b.bottom)return withinX&&y>=b.bottom-pad&&y<=a.top+pad;
    return false;
  };
  const armClose=()=>{
    cancelClose();
    if(inTransferGap())return;
    closeTimer=setTimeout(()=>{
      closeTimer=0;
      if (current && !current.pinned && !current.card.matches(':hover') &&
        !current.popup.matches(':hover') && !current.popup.contains(document.activeElement)&&!inTransferGap()) close();
    },330);
  };
  const open=(card,pinned=false,forceModal=false)=>{
    cancelClose(); cancelOpen();
    if (current?.card===card) {
      if(pinned) { current.pinned=true; current.popup.dataset.pinned='true'; position(); }
      return;
    }
    close();
    const button=card.querySelector('.details-toggle'), panel=card.querySelector('.card-preview'),
      slot=card.querySelector('.preview-slot');
    if(!button || !panel || !slot) return;
    const modal=forceModal || compact.matches;
    if(modal&&!pinned)return;
    const popup=document.createElement(modal?'dialog':'div');
    popup.className='catalog-popover'+(modal?' catalog-popover-modal':'');
    popup.setAttribute('aria-label',button.dataset.appName);
    popup.dataset.hasImage=panel.querySelector('img')?'true':'false';
    popup.dataset.pinned=pinned?'true':'false';
    if(!modal) popup.style.visibility='hidden';
    current={card,button,panel,slot,popup,modal,pinned};
    card.dataset.previewActive='true';
    button.setAttribute('aria-expanded','true');
    panel.hidden=false;
    popup.append(panel);
    document.body.append(popup);
    const img=panel.querySelector('img[data-src]');
    if(img){img.src=img.dataset.src;img.removeAttribute('data-src')}
    if(modal) {
      popup.addEventListener('cancel',e=>{e.preventDefault();close({focus:true})});
      popup.addEventListener('click',e=>{if(e.target===popup) {
        const r=popup.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close({focus:true});
      }});
      popup.showModal();
      popup.querySelector('.preview-close')?.focus({preventScroll:true});
    } else {
      popup.addEventListener('pointerenter',()=>{cancelOpen();cancelClose()});
      popup.addEventListener('pointerleave',armClose);
      popup.addEventListener('focusin',cancelClose);
      popup.addEventListener('focusout',e=>{if(!popup.contains(e.relatedTarget)&&!card.contains(e.relatedTarget)){if(current?.card===card)close()}});
      position();
      img?.addEventListener('load',schedulePosition,{once:true});
    }
  };
  const queueHover=card=>{
    if(compact.matches||blockedPointer||current?.pinned)return;
    cancelClose();cancelOpen();
    openTimer=setTimeout(()=>{if(!blockedPointer&&card.matches(':hover'))open(card)},120);
  };
  // Escape/click dismissal must not reopen a different card revealed below the
  // pointer. Only actual mouse movement can re-arm automatic hovering.
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    lastPointer={x:e.clientX,y:e.clientY};
    if(current&&!current.modal&&!current.pinned&&!current.card.matches(':hover')&&!current.popup.matches(':hover')){
      if(inTransferGap())cancelClose();
      else if(!closeTimer)armClose();
    }
    if(blockedPointer&&Math.hypot(lastPointer.x-blockedPointer.x,lastPointer.y-blockedPointer.y)>2){
      blockedPointer=null;
      const card=e.target.closest?.('.app-card');
      if(card&&grid.contains(card))queueHover(card);
    }
  },{passive:true});
  for(const card of cards) {
    const button=card.querySelector('.details-toggle');
    if(!button)continue;
    card.addEventListener('pointerenter',e=>{
      if(e.pointerType==='mouse')queueHover(card);
    });
    card.addEventListener('pointerleave',()=>{
      cancelOpen();
      if(current?.card===card)armClose();
    });
    button.addEventListener('click',e=>{
      if(current?.card===card && current.pinned){close({focus:true,dismiss:true});return}
      open(card,true);
      if(e.detail===0&&current&&!current.modal)current.popup.querySelector('.preview-close')?.focus({preventScroll:true});
    });
    card.addEventListener('focusout',e=>{
      if(current?.card===card&&!card.contains(e.relatedTarget)&&!current.popup.contains(e.relatedTarget)&&current.pinned)close()
    });
  }
  document.addEventListener('click',e=>{
    if(current&&e.target.closest('.preview-close')&&current.popup.contains(e.target))close({focus:true,dismiss:true});
  });
  document.addEventListener('pointerdown',e=>{
    if(current&&!current.modal&&!current.popup.contains(e.target)&&!current.card.contains(e.target))close({dismiss:true});
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&current){e.preventDefault();close({focus:current.pinned||current.popup.contains(document.activeElement),dismiss:true})}
  });
  window.addEventListener('scroll',schedulePosition,{passive:true});
  window.addEventListener('resize',schedulePosition,{passive:true});
  compact.addEventListener('change',()=>{close({focus:current?.pinned===true})});
})();
