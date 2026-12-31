/* Decorative one-shot reveal only. No submitted plate, lookup, data or network request. */
(() => {
 const art=document.querySelector('[data-vehicle-motion]');
 if (!art || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting && entry.intersectionRatio>=.55)){
   art.classList.add('is-motion-active');observer.disconnect();
  }
 },{threshold:.55});
 observer.observe(art);
})();
