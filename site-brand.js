(()=>{'use strict';const doc=document.documentElement;const modes=['light','dark'];let theme;try{theme=localStorage.getItem('theme')}catch{}let explicit=modes.includes(theme);const systemTheme=matchMedia('(prefers-color-scheme: dark)');if(!explicit)theme=systemTheme.matches?'dark':'light';const apply=()=>{doc.dataset.theme=theme;const b=document.getElementById('theme-btn');if(b){const label=b.dataset[theme==='dark'?'light':'dark'];b.setAttribute('aria-label',label);b.title=label;}const m=document.querySelector('meta[name=theme-color]');if(m)m.content=theme==='dark'?'#0d1523':'#f4f7fb'};apply();
  const themeButton=document.getElementById('theme-btn');
  const themeMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let themeTransition=null, iconAnimation=null;
  const stopIconAnimation=()=>{if(iconAnimation){iconAnimation.cancel();iconAnimation=null;}};
  const animateThemeIcon=()=>{
    stopIconAnimation();
    if(themeMotion.matches||document.visibilityState!=='visible')return;
    const icon=themeButton?.querySelector(theme==='dark'?'.sun':'.moon');
    if(!icon||typeof icon.animate!=='function')return;
    const angle=theme==='dark'?64:-64;
    const animation=icon.animate([
      {opacity:.25,transform:'rotate('+angle+'deg) scale(.78)'},
      {opacity:1,transform:'rotate(0deg) scale(1)'}
    ],{duration:200,easing:'cubic-bezier(.2,.7,.35,1)'});
    iconAnimation=animation;
    animation.finished.catch(()=>{}).finally(()=>{if(iconAnimation===animation)iconAnimation=null;});
  };
  const finishThemeWipe=()=>{
    delete doc.dataset.themeWipe;
    for(const property of ['--theme-wipe-x','--theme-wipe-y','--theme-wipe-radius','--theme-icon-angle','--theme-icon-exit-angle'])doc.style.removeProperty(property);
  };
  const stopThemeWipe=()=>{
    if(themeTransition){themeTransition.skipTransition();themeTransition=null;}
    finishThemeWipe();
  };
  // Overscan keeps the last visible corner away from the animation's easing tail.
  // Cover both layout and current visual viewport; round outward before the final hold.
  const themeWipeRadius=(x,y)=>{
    const vv=window.visualViewport;
    const left=Math.min(0,vv?.offsetLeft||0),top=Math.min(0,vv?.offsetTop||0);
    const right=Math.max(innerWidth,doc.clientWidth,(vv?.offsetLeft||0)+(vv?.width||0));
    const bottom=Math.max(innerHeight,doc.clientHeight,(vv?.offsetTop||0)+(vv?.height||0));
    const far=Math.hypot(Math.max(Math.abs(x-left),Math.abs(right-x)),Math.max(Math.abs(y-top),Math.abs(bottom-y)));
    return Math.ceil(far+Math.max(72,far*.14));
  };
  themeButton?.addEventListener('click',()=>{
    stopIconAnimation();
    explicit=true;
    theme=theme==='dark'?'light':'dark';
    try{localStorage.setItem('theme',theme)}catch{}
    // A second activation must never queue a transition or delay the selected theme.
    if(themeTransition||themeMotion.matches||document.visibilityState!=='visible'||(window.visualViewport?.scale||1)>1.05||
      typeof document.startViewTransition!=='function'||
      !CSS.supports('selector(::view-transition-new(root))')||
      !CSS.supports('clip-path','circle(0px at 0px 0px)')||
      getComputedStyle(doc).getPropertyValue('--theme-wipe-supported').trim()!=='1'){
      stopThemeWipe();apply();animateThemeIcon();return;
    }
    const bounds=themeButton.getBoundingClientRect();
    const x=bounds.left+bounds.width/2,y=bounds.top+bounds.height/2;
    const radius=themeWipeRadius(x,y);
    doc.style.setProperty('--theme-wipe-x',x+'px');
    doc.style.setProperty('--theme-wipe-y',y+'px');
    doc.style.setProperty('--theme-wipe-radius',radius+'px');
    doc.style.setProperty('--theme-icon-angle',theme==='dark'?'64deg':'-64deg');
    doc.style.setProperty('--theme-icon-exit-angle',theme==='dark'?'-64deg':'64deg');
    doc.dataset.themeWipe='';
    try{
      const transition=document.startViewTransition(apply);
      themeTransition=transition;
      transition.ready.catch(()=>{});
      transition.finished.catch(()=>{if(themeTransition===transition)apply()}).finally(()=>{
        if(themeTransition===transition){themeTransition=null;finishThemeWipe();}
      });
    }catch{stopThemeWipe();apply();animateThemeIcon();}
  });
  themeMotion.addEventListener('change',()=>{if(themeMotion.matches){stopIconAnimation();if(themeTransition){stopThemeWipe();apply();}}});
  systemTheme.addEventListener('change',()=>{if(!explicit){stopIconAnimation();stopThemeWipe();theme=systemTheme.matches?'dark':'light';apply()}});
  window.addEventListener('storage',e=>{if(e.key==='theme'||e.key===null){stopIconAnimation();stopThemeWipe();let value;try{value=localStorage.getItem('theme')}catch{}explicit=modes.includes(value);theme=explicit?value:(systemTheme.matches?'dark':'light');apply()}});
  document.getElementById('page-language')?.addEventListener('change',e=>{const v=e.target.value;if(['en','he','ru'].includes(v)){const dest=e.target.dataset.base+v+'/';location.assign(dest)}});
  // Animate visible avih6 text with a crisp initial sweep, then a slow continuous official-blue drift while visible.
  if('IntersectionObserver' in window){
    const brandMotion=matchMedia('(prefers-reduced-motion: reduce)');
    const marks=[...document.querySelectorAll('.studio-page .brand-home-hero h1 bdi,.studio-page .brand-mark > span[dir="ltr"]')],seen=new WeakSet(),visibleMarks=new Set();
    const stopAll=()=>{for(const m of marks){m.removeAttribute('data-brand-sweep');m.removeAttribute('data-brand-ambient')}};
    const syncAmbient=()=>{
      const hidden=document.visibilityState!=='visible'||brandMotion.matches;
      for(const m of marks){
        if(!m.hasAttribute('data-brand-ambient'))continue;
        m.setAttribute('data-brand-ambient',(!hidden&&visibleMarks.has(m))?'running':'paused');
      }
    };
    const startAmbient=mark=>{
      mark.removeAttribute('data-brand-sweep');
      if(brandMotion.matches)return;
      mark.setAttribute('data-brand-ambient',(document.visibilityState==='visible'&&visibleMarks.has(mark))?'running':'paused');
    };
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){
      const mark=entry.target;
      const inView=entry.isIntersecting&&entry.intersectionRatio>=.2;
      if(inView)visibleMarks.add(mark); else visibleMarks.delete(mark);
      if(brandMotion.matches)continue;
      if(!inView){
        if(mark.hasAttribute('data-brand-sweep'))startAmbient(mark);
        else if(mark.hasAttribute('data-brand-ambient'))mark.setAttribute('data-brand-ambient','paused');
        continue;
      }
      if(!seen.has(mark)){
        if(document.visibilityState!=='visible')continue;
        seen.add(mark);
        mark.setAttribute('data-brand-sweep','');
        mark.addEventListener('animationend',event=>{if(event.animationName==='avih6-brand-sweep')startAmbient(mark)},{once:true});
      }else if(mark.hasAttribute('data-brand-ambient')){
        mark.setAttribute('data-brand-ambient',document.visibilityState==='visible'?'running':'paused');
      }
    }},{threshold:[0,.2]});
    if(!brandMotion.matches)marks.forEach(mark=>observer.observe(mark));
    brandMotion.addEventListener('change',()=>{if(brandMotion.matches){stopAll();observer.disconnect()}});
    document.addEventListener('visibilitychange',syncAmbient);
  }
  // Each real gallery image reveals once when its own clipped viewport intersection begins.
  if('IntersectionObserver' in window && Element.prototype.animate){
    const motion=matchMedia('(prefers-reduced-motion: reduce)'),active=new Map(),seen=new WeakSet(),pending=new WeakSet(),visible=new WeakSet();
    const shots=[...document.querySelectorAll('.studio-screenshot-rail .shot img')];
    const finish=(img)=>{img.removeAttribute('data-gallery-reveal');observer.unobserve(img)};
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){
      if(entry.isIntersecting&&entry.intersectionRatio>=.01){visible.add(entry.target);reveal(entry.target)}
      else {visible.delete(entry.target);const animation=active.get(entry.target);if(animation){animation.cancel();finish(entry.target)}}
    }},{threshold:[0,.01]});
    async function reveal(img){
      if(seen.has(img)||pending.has(img)||!visible.has(img)||document.hidden||!img.complete||!img.naturalWidth)return;
      if(motion.matches){seen.add(img);finish(img);return}
      pending.add(img);
      try{await img.decode()}catch{seen.add(img);finish(img);return}finally{pending.delete(img)}
      if(motion.matches||document.hidden||!img.isConnected||!visible.has(img))return;
      seen.add(img);
      // The pre-state is translucent rather than blank, and exists only with enhancement active.
      // This prevents a fully visible frame flashing before a decoded image starts the fade.
      const animation=img.animate([{opacity:.34,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.72,.3,1)'});
      img.removeAttribute('data-gallery-reveal');active.set(img,animation);
      const done=()=>{active.delete(img);finish(img)};
      animation.finished.then(done,done);
    }
    if(!motion.matches)for(const img of shots){
      img.setAttribute('data-gallery-reveal','waiting');
      img.addEventListener('load',()=>reveal(img),{once:true});
      img.addEventListener('error',()=>{seen.add(img);finish(img)},{once:true});
      observer.observe(img);
    }
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)for(const img of shots)if(visible.has(img))reveal(img)});
    motion.addEventListener('change',()=>{if(motion.matches){observer.disconnect();shots.forEach(img=>img.removeAttribute('data-gallery-reveal'));for(const animation of active.values())animation.cancel()}});
  }
  // FAQ answer motion uses native details transitions when the browser supports them.
  // Older browsers retain native summary activation and animate measured content height as a fallback.
  if(document.body.matches('.studio-page.studio-product') && Element.prototype.animate){
    const nativeDetails=typeof CSS!=='undefined'&&CSS.supports('selector(details::details-content)')&&CSS.supports('interpolate-size:allow-keywords')&&CSS.supports('transition-behavior:allow-discrete');
    if(!nativeDetails){
      const reduced=matchMedia('(prefers-reduced-motion: reduce)'),running=new Map();
      const px=(style,key)=>Number.parseFloat(style[key])||0;
      function clear(state){
        const {el}=state;state.generation++;
        for(const a of state.animations)a.cancel();state.animations=[];
        el.style.height=state.originalHeight;el.style.overflow=state.originalOverflow;
        el.removeAttribute('data-faq-closing');running.delete(el);
      }
      function settle(state){state.el.open=state.target;clear(state)}
      for(const el of document.querySelectorAll('main details')){
        const summary=el.querySelector(':scope > summary');if(!summary)continue;
        summary.addEventListener('click',event=>{
          if(event.defaultPrevented||event.target.closest('a,button,input,select,textarea,[contenteditable]'))return;
          if(reduced.matches)return;
          event.preventDefault();
          const start=el.getBoundingClientRect().height;
          let state=running.get(el);
          if(state){state.generation++;for(const a of state.animations)a.cancel();state.animations=[];state.target=!state.target}
          else{state={el,target:!el.open,originalHeight:el.style.height,originalOverflow:el.style.overflow,animations:[],generation:0};running.set(el,state)}
          const token=++state.generation,style=getComputedStyle(el);
          const offset=style.boxSizing==='border-box'?0:px(style,'paddingTop')+px(style,'paddingBottom')+px(style,'borderTopWidth')+px(style,'borderBottomWidth');
          const height=h=>Math.max(0,h-offset)+'px';
          // Measure the actual natural final size at current responsive width, not a guessed max-height.
          el.style.height='auto';el.open=state.target;const end=el.getBoundingClientRect().height;
          if(!state.target){el.open=true;el.setAttribute('data-faq-closing','')}else el.removeAttribute('data-faq-closing');
          el.style.height=height(start);el.style.overflow='hidden';
          if(Math.abs(end-start)<1){settle(state);return}
          const duration=240,easing='cubic-bezier(.22,.72,.28,1)';
          const animation=el.animate([{height:height(start)},{height:height(end)}],{duration,easing,fill:'both'});
          state.animations.push(animation);
          for(const child of el.children)if(child!==summary){
            state.animations.push(child.animate(state.target?[{transform:'translateY(-5px)',opacity:.55},{transform:'none',opacity:1}]:[{transform:'none',opacity:1},{transform:'translateY(-5px)',opacity:.55}],{duration:200,easing:'ease-out',fill:'both'}));
          }
          animation.finished.then(()=>{if(running.get(el)===state&&state.generation===token)settle(state)},()=>{});
        });
      }
      reduced.addEventListener('change',()=>{if(reduced.matches)for(const state of [...running.values()])settle(state)});
      document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const state of [...running.values()])settle(state)});
    }
  }
  // Product screenshot viewer: normal tap/click opens a native dialog; original links remain the fallback.
  if(document.body.matches('.studio-page.studio-product') && typeof HTMLDialogElement!=='undefined' && typeof HTMLDialogElement.prototype.showModal==='function'){
    const labels={
      en:{title:'Screenshots',close:'Close',previous:'Previous screenshot',next:'Next screenshot',scroll:'Scrollable image',enlarge:'Enlarge screenshot',error:'This screenshot could not be loaded.',original:'Open original image'},
      he:{title:'צילומי מסך',close:'סגירה',previous:'צילום מסך קודם',next:'צילום מסך הבא',scroll:'תמונה ניתנת לגלילה',enlarge:'הגדלת צילום מסך',error:'לא ניתן לטעון את צילום המסך.',original:'פתיחת התמונה המקורית'},
      ru:{title:'Скриншоты',close:'Закрыть',previous:'Предыдущий скриншот',next:'Следующий скриншот',scroll:'Прокручиваемое изображение',enlarge:'Увеличить скриншот',error:'Не удалось загрузить скриншот.',original:'Открыть оригинал'}
    }[doc.lang]||{title:'Screenshots',close:'Close',previous:'Previous screenshot',next:'Next screenshot',scroll:'Scrollable image',enlarge:'Enlarge screenshot',error:'This screenshot could not be loaded.',original:'Open original image'};
    const rtl=doc.dir==='rtl',nf=new Intl.NumberFormat(doc.lang),svgNS='http://www.w3.org/2000/svg';
    const galleries=[...document.querySelectorAll('.studio-screenshot-rail')];
    let viewer=null;
    function control(name,kind){
      const btn=document.createElement('button');btn.type='button';btn.className='avih6-lightbox-control';btn.dataset.kind=kind;btn.setAttribute('aria-label',name);btn.title=name;
      const svg=document.createElementNS(svgNS,'svg'),path=document.createElementNS(svgNS,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','24');svg.setAttribute('height','24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','2.3');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
      path.setAttribute('d',kind==='close'?'M6 6 18 18M18 6 6 18':kind==='previous'?'m15 5-7 7 7 7':'m9 5 7 7-7 7');svg.append(path);btn.append(svg);return btn;
    }
    function galleryItems(rail){
      return [...rail.querySelectorAll('.shot a[href]')].flatMap(link=>{
        const img=link.querySelector('img');if(!img)return [];
        try{const url=new URL(link.getAttribute('href'),location.href);if(url.origin!==location.origin||!/(?:\.png|\.webp|\.jpe?g|\.avif)$/i.test(url.pathname))return [];return [{link,src:url.href,alt:img.alt||link.closest('.shot')?.querySelector('figcaption')?.textContent?.trim()||labels.title}]}catch{return []}
      });
    }
    function openGallery(items,start,opener){
      if(viewer?.open)return false;
      const dialog=document.createElement('dialog');dialog.className='avih6-lightbox';dialog.setAttribute('aria-labelledby','avih6-lightbox-title');
      const header=document.createElement('header');header.className='avih6-lightbox-header';const title=document.createElement('h2');title.id='avih6-lightbox-title';title.textContent=labels.title;
      const closeBtn=control(labels.close,'close');header.append(title,closeBtn);
      const stage=document.createElement('div');stage.className='avih6-lightbox-stage';
      const scroller=document.createElement('div');scroller.className='avih6-lightbox-scroll';scroller.tabIndex=0;scroller.setAttribute('role','region');scroller.setAttribute('aria-label',labels.scroll);
      let image=document.createElement('img');image.className='avih6-lightbox-image';image.decoding='async';
      const error=document.createElement('div');error.className='avih6-lightbox-error';error.hidden=true;const errorText=document.createElement('p');errorText.textContent=labels.error;const original=document.createElement('a');original.textContent=labels.original;original.target='_blank';original.rel='noopener noreferrer';error.append(errorText,original);
      scroller.append(image,error);stage.append(scroller);
      const footer=document.createElement('footer');footer.className='avih6-lightbox-footer';const prev=control(labels.previous,'previous'),next=control(labels.next,'next');const caption=document.createElement('div');caption.className='avih6-lightbox-caption';caption.setAttribute('aria-live','polite');caption.setAttribute('aria-atomic','true');const name=document.createElement('span'),position=document.createElement('bdi');position.className='avih6-lightbox-position';caption.append(name,position);footer.append(prev,caption,next);dialog.append(header,stage,footer);
      let index=start,gesture=null,busy=false,closed=false,generation=0,slide=null;
      const contacts=new Set(),preloads=new Map(),motion=matchMedia('(prefers-reduced-motion: reduce)');
      const updateControls=()=>{prev.setAttribute('aria-disabled',String(busy||index===0));next.setAttribute('aria-disabled',String(busy||index===items.length-1));scroller.setAttribute('aria-busy',String(busy))};
      function prepare(i){
        if(i<0||i>=items.length)return Promise.resolve(null);
        if(preloads.has(i))return preloads.get(i);
        const candidate=new Image();candidate.decoding='async';
        const promise=new Promise(resolve=>{
          let settled=false,timer;
          const finish=value=>{if(settled)return;settled=true;clearTimeout(timer);candidate.onload=null;candidate.onerror=null;resolve(value)};
          const loaded=()=>{if(!candidate.naturalWidth){finish(null);return}if(typeof candidate.decode==='function')candidate.decode().then(()=>finish(candidate),()=>finish(candidate));else finish(candidate)};
          timer=setTimeout(()=>finish(null),8000);
          candidate.onload=loaded;candidate.onerror=()=>finish(null);candidate.src=items[i].src;
          if(candidate.complete&&candidate.naturalWidth)loaded();
        });
        preloads.set(i,promise);promise.then(value=>{if(!value&&preloads.get(i)===promise)preloads.delete(i)});
        return promise;
      }
      function prime(){
        for(const key of preloads.keys())if(Math.abs(key-index)>1||key===index)preloads.delete(key);
        prepare(index-1);prepare(index+1);
      }
      function setCaption(i){
        index=i;const item=items[index];original.href=item.src;name.textContent=item.alt;position.textContent=nf.format(index+1)+' / '+nf.format(items.length);updateControls();
      }
      function bindImage(current){
        current.addEventListener('error',()=>{if(image===current){current.hidden=true;error.hidden=false}});
        current.addEventListener('load',()=>{if(image===current){current.hidden=false;error.hidden=true}});
      }
      function initialRender(i){
        setCaption(i);image.hidden=false;error.hidden=true;image.alt=items[i].alt;bindImage(image);image.src=items[i].src;scroller.scrollTop=0;scroller.scrollLeft=0;prime();
      }
      function finishSlide(){
        if(!slide)return;
        const old=slide.old,animations=slide.animations;slide=null;
        for(const animation of animations)animation.cancel();
        old.remove();scroller.removeAttribute('data-slide-active');busy=false;updateControls();
      }
      function replaceImage(i,ready,direction){
        const old=image,oldRect=old.getBoundingClientRect(),stageRect=stage.getBoundingClientRect();
        const distance=stage.clientWidth,canAnimate=!!ready&&!old.hidden&&old.complete&&old.naturalWidth>0&&distance>0&&!motion.matches&&!document.hidden&&!zoomed()&&typeof old.animate==='function';
        // Move the already-painted outgoing image into a clipped layer, preserving its visible scroll offset.
        if(canAnimate){
          old.className='avih6-lightbox-image avih6-lightbox-outgoing';old.setAttribute('aria-hidden','true');old.alt='';
          old.style.left=(oldRect.left-stageRect.left)+'px';old.style.top=(oldRect.top-stageRect.top)+'px';old.style.width=oldRect.width+'px';old.style.height=oldRect.height+'px';stage.append(old);
        }else old.remove();
        image=ready||document.createElement('img');image.className='avih6-lightbox-image';image.decoding='async';image.alt=items[i].alt;image.hidden=!ready;error.hidden=!!ready;
        bindImage(image);scroller.insertBefore(image,error);setCaption(i);scroller.scrollTop=0;scroller.scrollLeft=0;prime();
        if(!canAnimate){busy=false;updateControls();return}
        scroller.setAttribute('data-slide-active','');
        const from=direction*distance,duration=250,easing='cubic-bezier(.22,.72,.28,1)';
        const animations=[];const current={old,animations};slide=current;
        try{
          animations.push(old.animate([{transform:'translateX(0)'},{transform:'translateX('+(-from)+'px)'}],{duration,easing,fill:'both'}));
          animations.push(image.animate([{transform:'translateX('+from+'px)'},{transform:'translateX(0)'}],{duration,easing,fill:'both'}));
        }catch{for(const a of animations)a.finished.catch(()=>{});finishSlide();return}
        Promise.allSettled(animations.map(a=>a.finished)).then(()=>{if(slide===current)finishSlide()});
      }
      async function step(delta){
        const target=index+delta;if(busy||closed||target<0||target>=items.length)return;
        busy=true;updateControls();const token=++generation;
        const ready=await prepare(target);if(closed||token!==generation||!dialog.open)return;
        preloads.delete(target);const direction=(delta>0?1:-1)*(rtl?-1:1);
        replaceImage(target,ready,direction);
      }
      const onReduced=()=>{if(motion.matches)finishSlide()};
      const onVisibility=()=>{if(document.hidden)finishSlide()};
      motion.addEventListener('change',onReduced);document.addEventListener('visibilitychange',onVisibility);
      function cleanup(){closed=true;generation++;finishSlide();preloads.clear();motion.removeEventListener('change',onReduced);document.removeEventListener('visibilitychange',onVisibility);if(viewer===dialog)viewer=null;doc.classList.remove('avih6-lightbox-open');dialog.remove();if(opener.isConnected)opener.focus({preventScroll:true})}
      closeBtn.addEventListener('click',()=>dialog.close());
      dialog.addEventListener('close',cleanup,{once:true});
      dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close()});
      dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
      prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
      dialog.addEventListener('keydown',e=>{
        if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step((e.key==='ArrowRight')!==rtl?1:-1)}
      });
      const zoomed=()=>window.visualViewport&&window.visualViewport.scale>1.05;
      scroller.addEventListener('pointerdown',e=>{
        if(e.pointerType!=='touch')return;
        contacts.add(e.pointerId);
        if(busy||contacts.size!==1||zoomed()||!e.isPrimary){gesture=null;return}
        gesture={id:e.pointerId,x:e.clientX,y:e.clientY,scroll:scroller.scrollTop,vertical:false}
      },{passive:true});
      scroller.addEventListener('pointermove',e=>{
        if(!gesture||gesture.id!==e.pointerId)return;
        const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
        if(Math.abs(dy)>13&&Math.abs(dy)>Math.abs(dx)*1.05)gesture.vertical=true;
      },{passive:true});
      function cancelGesture(e){contacts.delete(e.pointerId);if(gesture?.id===e.pointerId)gesture=null}
      scroller.addEventListener('pointercancel',cancelGesture,{passive:true});
      scroller.addEventListener('pointerup',e=>{
        contacts.delete(e.pointerId);if(!gesture||gesture.id!==e.pointerId){gesture=null;return}
        const g=gesture;gesture=null;const dx=e.clientX-g.x,dy=e.clientY-g.y;
        if(g.vertical||contacts.size||zoomed()||Math.abs(scroller.scrollTop-g.scroll)>8||Math.abs(dx)<54||Math.abs(dx)<Math.abs(dy)*1.5)return;
        step((dx<0)!==rtl?1:-1)
      },{passive:true});
      document.body.append(dialog);
      try{dialog.showModal()}catch{dialog.remove();return false}
      viewer=dialog;doc.classList.add('avih6-lightbox-open');if(items.length<2){prev.hidden=true;next.hidden=true}
      initialRender(start);closeBtn.focus({preventScroll:true});return true;
    }
    for(const rail of galleries){const items=galleryItems(rail);items.forEach((item,index)=>{
      item.link.setAttribute('aria-haspopup','dialog');item.link.setAttribute('aria-label',labels.enlarge+': '+item.alt);
      item.link.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;if(openGallery(items,index,item.link))e.preventDefault()});
    })}
  }
    // Brand footer only: annual year follows the developer's Israel calendar, never policy dates.
  const updateCopyrightYear=()=>{
    let year;
    try{year=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Jerusalem',year:'numeric'}).format(new Date())}catch{year=String(new Date().getFullYear())}
    document.querySelectorAll('.brand-footer .wrap > span, .brand-footer .footer-copy').forEach(span=>{
      if(span.querySelector('.footer-copy'))return;
      if(!/^©\s*\d{4}(?:-\d{4})?\s+avih6$/.test(span.textContent.trim()))return;
      const years=Number(year)>2025?'2025-'+year:'2025';
      const yearNode=span.querySelector('.review-year');
      if(yearNode){if(yearNode.textContent!==years)yearNode.textContent=years}
      else if(span.textContent!==('© '+years+' avih6'))span.textContent='© '+years+' avih6';
    });
  };
  updateCopyrightYear();
  window.addEventListener('pageshow',updateCopyrightYear);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateCopyrightYear()});
  setInterval(()=>{if(!document.hidden)updateCopyrightYear()},60000);
  // One-shot entrance only after the actual animated element enters the viewport.
  // Without IntersectionObserver or with reduced motion, the final static state is already displayed.
  const entranceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  if('IntersectionObserver' in window && !entranceMotion.matches){
    const watchSelector=[
      '.studio-page .icon-mosaic img','.studio-page .app-card',
      '.studio-product .feature-card','.studio-product .am-highlight',
      '.studio-product :is(.avih6-faq,.calc-faq,.nd-faq) details',
      'body.studio-demo-page .brand-hero .studio-function-demo:not(.demo-shopping)',
      'body.studio-demo-page .brand-hero .static-editorial-art',
      'body.studio-demo-page .brand-hero .demo-photo .demo-swatch',
      'body.studio-demo-page .brand-hero :is(.editorial-radio,.editorial-lie) svg>g',
      'body.studio-demo-page .brand-hero .editorial-flash svg path[fill="url(#f-beam)"]',
      '.studio-demo-page .demo-service .pazam-progress','.calculator-preview-page .brand-hero .demo-discount',
      '.calculator-preview-page .brand-hero .demo-calc-result','.studio-product .studio-product-copy>h1',
      '.studio-product .studio-product-copy>p:not(.eyebrow)','.mylist-product .demo-shopping-row'
    ].join(',');
    const targets=[...document.querySelectorAll(watchSelector)],started=new WeakSet();
    const entranceObserver=new IntersectionObserver(entries=>{
      let batchSlot=0;
      for(const entry of entries){
        const el=entry.target;
        if(entry.isIntersecting && entry.intersectionRatio>=.18 && !document.hidden && !entranceMotion.matches){
          if(started.has(el))continue;
          started.add(el);
          if(!el.matches('.icon-mosaic img'))el.style.setProperty('--stagger-slot',String(Math.min(batchSlot++,7)));
          el.setAttribute('data-motion-entered','');
          el.addEventListener('animationend',()=>entranceObserver.unobserve(el),{once:true});
        }else if(started.has(el)){
          el.removeAttribute('data-motion-entered');entranceObserver.unobserve(el);
        }
      }
    },{threshold:[0,.18]});
    targets.forEach(el=>entranceObserver.observe(el));
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)return;
      for(const el of targets)if(!started.has(el)){entranceObserver.unobserve(el);entranceObserver.observe(el)}
    });
    entranceMotion.addEventListener('change',()=>{if(entranceMotion.matches){
      entranceObserver.disconnect();targets.forEach(el=>el.removeAttribute('data-motion-entered'));
    }});
  }
  const grid = document.querySelector('.app-grid');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.app-card')];
  const compact = matchMedia('(max-width:680px), (hover:none), (pointer:coarse)');
  const desktopHover=matchMedia('(hover:hover) and (pointer:fine)');
  const canPreview=()=>desktopHover.matches&&!compact.matches;
  let current = null, closeTimer = 0, openTimer = 0, frame = 0;
  let blockedPointer=null, lastPointer=null, pendingCard=null;
  const cancelClose = () => { clearTimeout(closeTimer); closeTimer = 0; };
  const cancelOpen = () => { clearTimeout(openTimer); openTimer = 0; pendingCard=null; };
  const close = ({focus=false,dismiss=false}={}) => {
    cancelClose(); cancelOpen();
    if (!current) return;
    const {card, button, panel, slot, popup, modal,heading,caption,originalCaption,originalLabel,originalTitle} = current;
    if(dismiss&&lastPointer)blockedPointer={...lastPointer};
    const carousel=current.carousel;
    current = null;
    carousel?.dispose();
    if(heading)panel.querySelector('.preview-copy')?.prepend(heading);
    if(caption){caption.textContent=originalCaption;const link=caption.closest('a');link?.setAttribute('aria-label',originalLabel);if(originalTitle===null)link?.removeAttribute('title');else link?.setAttribute('title',originalTitle);}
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
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const setupCarousel=state=>{
    const {panel,popup}=state,link=panel.querySelector('.preview-image-link[data-carousel]'),img=link?.querySelector('img');
    if(!img)return null;
    let shots;try{shots=JSON.parse(link.dataset.carousel)}catch{return null}
    if(shots.length<2)return null;
    const names={en:['Screenshots','Previous screenshot','Next screenshot'],he:['צילומי מסך','צילום מסך קודם','צילום מסך הבא'],ru:['Скриншоты','Предыдущий скриншот','Следующий скриншот']}[doc.lang]||['Screenshots','Previous screenshot','Next screenshot'];
    const controller=new AbortController(),signal=controller.signal;
    const stage=document.createElement('span');stage.className='preview-stage';link.insertBefore(stage,img);stage.append(img);
    const controls=document.createElement('div');controls.className='preview-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label',names[0]);
    const prev=document.createElement('button'),next=document.createElement('button'),counter=document.createElement('span');
    for(const [btn,label,points] of [[prev,names[1],'15.25,5.5 8.75,12 15.25,18.5'],[next,names[2],'8.75,5.5 15.25,12 8.75,18.5']]){btn.type='button';btn.className='preview-step';btn.setAttribute('aria-label',label);const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),chevron=document.createElementNS('http://www.w3.org/2000/svg','polyline');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','20');svg.setAttribute('height','20');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');chevron.setAttribute('points',points);chevron.setAttribute('fill','none');chevron.setAttribute('stroke','currentColor');chevron.setAttribute('stroke-width','2.4');chevron.setAttribute('stroke-linecap','round');chevron.setAttribute('stroke-linejoin','round');svg.append(chevron);btn.append(svg);}
    counter.className='preview-counter';counter.setAttribute('aria-hidden','true');controls.append(prev,counter,next);const shell=document.createElement('div');shell.className='preview-carousel-shell';link.before(shell);shell.append(link,controls);
    const status=document.createElement('span');status.className='preview-announcement';status.setAttribute('role','status');controls.append(status);
    let index=0,timer=0,generation=0,disposed=false,overlay=null;
    const updateCounter=()=>{
      const position=new Intl.NumberFormat(doc.lang).format(index+1)+' / '+new Intl.NumberFormat(doc.lang).format(shots.length);
      counter.dataset.position=position;counter.title=position;
      counter.replaceChildren(...shots.map((_,i)=>{const dot=document.createElement('span');dot.className='preview-dot';dot.dataset.active=String(i===index);return dot}));
    };
    const stop=()=>{clearTimeout(timer);timer=0;generation++};
    const canRun=()=>!disposed&&current===state&&!state.pinned&&!state.modal&&!reducedMotion.matches&&!document.hidden&&!popup.matches(':hover')&&!popup.contains(document.activeElement);
    const schedule=()=>{clearTimeout(timer);if(canRun())timer=setTimeout(()=>show(index+1,false),3500)};
    const clearOverlay=()=>{overlay?.remove();overlay=null};
    const show=async(nextIndex,manual)=>{
      stop();const token=generation, target=(nextIndex+shots.length)%shots.length,shot=shots[target];
      const loaded=new Image();loaded.src=shot.src;try{await loaded.decode()}catch{schedule();return}
      if(disposed||current!==state||token!==generation||(!manual&&!canRun()))return;
      clearOverlay();
      if(!reducedMotion.matches){overlay=img.cloneNode();overlay.alt='';overlay.setAttribute('aria-hidden','true');overlay.classList.add('preview-outgoing');stage.append(overlay);const old=overlay;old.animate([{opacity:1},{opacity:0}],{duration:220,easing:'ease-out',fill:'forwards'}).finished.then(()=>{old.remove();if(overlay===old)overlay=null}).catch(()=>{});}
      img.src=shot.src;img.alt=shot.alt;link.href=shot.src;index=target;updateCounter();setPreviewCaption(state,shot.alt);
      if(manual)status.textContent=shot.alt+' ('+counter.dataset.position+')';
      schedule();
    };
    prev.addEventListener('click',()=>show(index-1,true),{signal});next.addEventListener('click',()=>show(index+1,true),{signal});
    popup.addEventListener('pointerenter',stop,{signal});popup.addEventListener('pointerleave',schedule,{signal});
    popup.addEventListener('focusin',stop,{signal});popup.addEventListener('focusout',()=>queueMicrotask(schedule),{signal});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else schedule()},{signal});
    reducedMotion.addEventListener('change',()=>{stop();if(reducedMotion.matches)clearOverlay();schedule()},{signal});
    // Reset every open; do not leave timers, listeners, or offscreen copies.
    img.src=shots[0].src;img.alt=shots[0].alt;link.href=shots[0].src;updateCounter();setPreviewCaption(state,shots[0].alt);schedule();
    return {pause:stop,dispose:()=>{disposed=true;stop();controller.abort();clearOverlay();stage.before(img);stage.remove();shell.before(link);shell.remove();img.src=shots[0].src;img.alt=shots[0].alt;link.href=shots[0].src;}};
  };
  const setPreviewCaption=(state,alt)=>{
    if(!state.caption||!alt)return;
    state.caption.textContent=alt;
    const link=state.caption.closest('a');
    link?.setAttribute('aria-label',state.originalLabel+' - '+alt);
    link?.setAttribute('title',state.originalCaption+' - '+alt);
  };
  const open=(card,pinned=false,forceModal=false)=>{
    cancelClose(); cancelOpen();
    if(!canPreview())return;
    if (current?.card===card) {
      if(pinned) { current.pinned=true; current.carousel?.pause(); current.popup.dataset.pinned='true'; position(); }
      return;
    }
    close();
    const button=card.querySelector('.details-toggle'), panel=card.querySelector('.card-preview'),
      slot=card.querySelector('.preview-slot');
    if(!button || !panel || !slot) return;
    const modal=forceModal && canPreview();
    if(modal&&!pinned)return;
    const popup=document.createElement(modal?'dialog':'div');
    popup.className='catalog-popover'+(modal?' catalog-popover-modal':'');
    popup.setAttribute('aria-label',button.dataset.appName);
    popup.dataset.hasImage=panel.querySelector('img')?'true':'false';
    popup.dataset.pinned=pinned?'true':'false';
    if(!modal) popup.style.visibility='hidden';
    const heading=panel.querySelector('.preview-heading'),caption=panel.querySelector('.preview-enlarge'),link=caption?.closest('a');
    current={card,button,panel,slot,popup,modal,pinned,heading,caption,originalCaption:caption?.textContent,originalLabel:link?.getAttribute('aria-label'),originalTitle:link?.getAttribute('title')};
    if(heading)panel.prepend(heading);
    card.dataset.previewActive='true';
    button.setAttribute('aria-expanded','true');
    panel.hidden=false;
    popup.append(panel);
    document.body.append(popup);
    const img=panel.querySelector('img[data-src]');
    if(img){img.src=img.dataset.src;img.removeAttribute('data-src')}
    const activeImg=panel.querySelector('.preview-image-link img');if(activeImg)setPreviewCaption(current,activeImg.alt);
    current.carousel=setupCarousel(current);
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
    if(!canPreview()||blockedPointer||current?.pinned||document.hidden)return;
    cancelClose();cancelOpen();
    if(current?.card===card)return;
    if(current){if(inTransferGap())return;close()}
    pendingCard=card;
    openTimer=setTimeout(()=>{
      openTimer=0;pendingCard=null;
      const r=card.getBoundingClientRect(),p=lastPointer;
      if(canPreview()&&!document.hidden&&!blockedPointer&&!card.hidden&&card.matches(':hover')&&p&&p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom)open(card);
    },2000);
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
      if(e.pointerType==='mouse'){lastPointer={x:e.clientX,y:e.clientY};queueHover(card)}
    });
    card.addEventListener('pointerleave',()=>{
      if(pendingCard===card)cancelOpen();
      if(current?.card===card)armClose();
    });
    button.addEventListener('click',e=>{
      if(!canPreview()||e.pointerType==='touch'||e.pointerType==='pen')return;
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
    if(e.pointerType==='touch'||e.pointerType==='pen'){cancelOpen();if(current)close()}
    if(current&&!current.modal&&!current.popup.contains(e.target)&&!current.card.contains(e.target))close({dismiss:true});
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){cancelOpen();if(current){e.preventDefault();close({focus:current.pinned||current.popup.contains(document.activeElement),dismiss:true})}}
  });
  const filters = document.querySelector('.catalog-filters');
  if (filters) {
    const options = [...filters.querySelectorAll('button[data-category]')];
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let filterAnimations = [];
    filters.hidden = false;
    filters.addEventListener('click', e => {
      const option = e.target.closest('button[data-category]');
      if (!option || !options.includes(option) || option.getAttribute('aria-pressed') === 'true') return;
      cancelOpen();
      close({dismiss:true});
      const chosen = option.dataset.category;
      options.forEach(b => b.setAttribute('aria-pressed', String(b === option)));
      grid.classList.add('has-filtered');
      let visible = 0;
      cards.forEach(card => {card.hidden = chosen !== 'all' && card.dataset.category !== chosen;if (!card.hidden) visible++;});
      grid.classList.toggle('is-filtered', chosen !== 'all');
      filterAnimations.forEach(animation => animation.cancel());
      filterAnimations = [];
      if (!reduceMotion.matches && typeof Element.prototype.animate === 'function') {
        filterAnimations = cards.filter(card => !card.hidden).map((card, i) =>
          card.animate([{opacity:0,transform:'translateY(8px) scale(.97)'},{opacity:1,transform:'none'}], {duration:240,delay:Math.min(i,7)*26,easing:'cubic-bezier(.22,.78,.28,1)',fill:'backwards'}));
      }
      const counter = document.getElementById('catalog-count');
      if (counter) counter.textContent = filters.dataset.countTemplate.replace('{n}', new Intl.NumberFormat(document.documentElement.lang).format(visible));
    });
    reduceMotion.addEventListener('change', () => { if (reduceMotion.matches) {filterAnimations.forEach(animation => animation.cancel());filterAnimations = [];} });
  }
  window.addEventListener('scroll',()=>{if(pendingCard&&!pendingCard.matches(':hover'))cancelOpen();schedulePosition()},{passive:true});
  window.addEventListener('resize',schedulePosition,{passive:true});
  const updatePreviewMode=()=>{cancelOpen();if(current)close();for(const card of cards){const b=card.querySelector('.details-toggle');if(b)b.hidden=!canPreview()}};
  compact.addEventListener('change',updatePreviewMode);
  desktopHover.addEventListener('change',updatePreviewMode);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelOpen();close()}});
  window.addEventListener('blur',()=>{cancelOpen();close()});
  updatePreviewMode();
})();
