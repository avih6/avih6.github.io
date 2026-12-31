/* Decorative one-shot map illustration, never a network lookup. */
(()=>{'use strict';
 const art=document.querySelector('.ip-microsite .ip-location-art'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(!art||!('IntersectionObserver' in window)||motion.matches)return;
 let seen=false;
 const watcher=new IntersectionObserver(entries=>{for(const e of entries){
   if(!seen&&e.isIntersecting&&e.intersectionRatio>=.45&&!document.hidden&&!motion.matches){
     seen=true;art.classList.add('ip-location-seen');
     art.querySelector('.ip-map-marker')?.addEventListener('animationend',()=>watcher.disconnect(),{once:true});
   }else if(seen&&(!e.isIntersecting||e.intersectionRatio<.45)){
     art.classList.remove('ip-location-seen');watcher.disconnect();
   }
 }},{threshold:[0,.45]});
 watcher.observe(art);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!seen){watcher.unobserve(art);watcher.observe(art)}});
 motion.addEventListener('change',()=>{if(motion.matches){art.classList.remove('ip-location-seen');watcher.disconnect()}});
})();