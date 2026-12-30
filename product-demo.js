document.querySelectorAll('[data-shopping-demo]').forEach(demo=>{
 const boxes=[...demo.querySelectorAll('input[type=checkbox]')],count=demo.querySelector('[data-demo-count]'),progress=demo.querySelector('[data-demo-progress]'),fmt=demo.dataset.countFormat;
 if(!count||!progress||!fmt)return;
 const nf=new Intl.NumberFormat(document.documentElement.lang);
 const update=()=>{let checked=boxes.filter(b=>b.checked).length;progress.value=checked;count.textContent=fmt.replace('{done}',nf.format(checked)).replace('{total}',nf.format(boxes.length))};
 boxes.forEach(b=>b.addEventListener('change',update));update();
});
