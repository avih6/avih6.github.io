/* Decorative network-trace hero cascade + blue map radar ping (no live network requests). */
(()=>{'use strict';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(!('IntersectionObserver' in window)||motion.matches)return;

 const hero=document.querySelector('.ip-microsite .ip-hero-display');
 if(hero){
   hero.querySelectorAll('.ip-hero-fields > div').forEach((el,i)=>el.style.setProperty('--ip-slot',String(i)));
   let heroStarted=false;
   const heroObs=new IntersectionObserver(entries=>{
     for(const e of entries){
       const inView=e.isIntersecting&&e.intersectionRatio>=.25;
       if(inView&&!heroStarted&&!document.hidden){heroStarted=true;hero.classList.add('ip-trace-active');hero.classList.remove('ip-trace-paused')}
       else if(heroStarted){hero.classList.toggle('ip-trace-paused',!inView||document.hidden)}
     }
   },{threshold:[0,.25]});
   heroObs.observe(hero);
   document.addEventListener('visibilitychange',()=>{if(heroStarted)hero.classList.toggle('ip-trace-paused',document.hidden)});
   motion.addEventListener('change',()=>{if(motion.matches){hero.classList.remove('ip-trace-active','ip-trace-paused');heroObs.disconnect()}});
 }

 const art=document.querySelector('.ip-microsite .ip-location-art');
 if(art){
   let seen=false;
   const watcher=new IntersectionObserver(entries=>{
     for(const e of entries){
       const inView=e.isIntersecting&&e.intersectionRatio>=.3;
       if(!seen&&inView&&!document.hidden){seen=true;art.classList.add('ip-location-seen');art.classList.remove('ip-location-paused')}
       else if(seen){art.classList.toggle('ip-location-paused',!inView||document.hidden)}
     }
   },{threshold:[0,.3]});
   watcher.observe(art);
   document.addEventListener('visibilitychange',()=>{if(seen)art.classList.toggle('ip-location-paused',document.hidden)});
   motion.addEventListener('change',()=>{if(motion.matches){art.classList.remove('ip-location-seen','ip-location-paused');watcher.disconnect()}});
 }
})();
