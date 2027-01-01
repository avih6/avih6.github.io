/* Biometric prank-scanner animation: ambient laser sweep while visible + playful click-to-simulate toggle. */
(()=>{'use strict';
 const art=document.querySelector('.lie-product .lie-scanner-art');
 if(!art)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let started=false,timer=0,toggle=true;

 const runDemoScan=()=>{
   clearTimeout(timer);
   art.classList.remove('lie-result-truth','lie-result-lie');
   if(motion.matches){
     art.classList.add(toggle?'lie-result-truth':'lie-result-lie');
     toggle=!toggle;
     return;
   }
   art.classList.add('lie-seen','lie-scanning');
   art.classList.remove('lie-paused');
   timer=setTimeout(()=>{
     art.classList.remove('lie-scanning');
     art.classList.add(toggle?'lie-result-truth':'lie-result-lie');
     toggle=!toggle;
   },950);
 };

 art.tabIndex=0;
 art.setAttribute('role','button');
 const lang=document.documentElement.lang||'en';
 art.setAttribute('aria-label',lang==='he'?'הפעלת סריקת אצבע מדומה להדגמה - תוצאת אמת או שקר':lang==='ru'?'Запустить имитацию сканирования отпечатка - правда или ложь':'Run simulated fingerprint scan demo - truth or lie');
 art.addEventListener('click',runDemoScan);
 art.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();runDemoScan()}});

 if(!('IntersectionObserver' in window)||motion.matches)return;
 const observer=new IntersectionObserver(entries=>{
   for(const e of entries){
     const inView=e.isIntersecting&&e.intersectionRatio>=.25;
     if(!started&&inView&&!document.hidden&&!motion.matches){
       started=true;art.classList.add('lie-seen');art.classList.remove('lie-paused');
     }else if(started){
       art.classList.toggle('lie-paused',!inView||document.hidden);
     }
   }
 },{threshold:[0,.25]});
 observer.observe(art);
 document.addEventListener('visibilitychange',()=>{if(started)art.classList.toggle('lie-paused',document.hidden)});
 motion.addEventListener('change',()=>{if(motion.matches){clearTimeout(timer);art.classList.remove('lie-seen','lie-scanning','lie-paused');observer.disconnect()}});
})();
