/* Layout only. No navigation changes, storage, telemetry or network requests. */
(() => {
  const grid = document.querySelector('.studio-catalog .app-grid');
  const mosaic = document.querySelector('.studio-catalog .icon-mosaic');
  if (!grid || !mosaic) return;
  const splitRows = (count, max) => {
    if (!count) return [];
    const rows = Math.ceil(count / max);
    const small = Math.floor(count / rows);
    const extra = count % rows;
    return Array.from({length: rows}, (_, i) => small + (i < extra ? 1 : 0));
  };
  const apply = () => {
    const width = document.documentElement.clientWidth;
    const cards = Array.from(grid.querySelectorAll(':scope > .app-card'));
    const visible = cards.filter(card => !card.hidden);
    const maxCards = width >= 1050 ? 3 : width >= 681 ? 2 : 1;
    cards.forEach(card => card.style.removeProperty('--catalog-column'));
    if (maxCards > 1) {
      let index = 0;
      for (const size of splitRows(visible.length, maxCards)) {
        for (let k = 0; k < size; k++) {
          visible[index++].style.setProperty('--catalog-column', k === 0 ? `${maxCards - size + 1}/span 2` : 'span 2');
        }
      }
    }
    const iconCount = mosaic.querySelectorAll(':scope > .mosaic-app-link').length;
    const maxIcons = width >= 1050 || (width >= 520 && width <= 830) ? 9 : 6;
    const gap = width <= 349 ? 0 : 6;
    const available = mosaic.closest('.wrap')?.clientWidth || width;
    const fit = Math.max(1, Math.min(maxIcons, Math.floor((available + gap) / (48 + gap))));
    const columns = splitRows(iconCount, fit)[0] || 1;
    mosaic.style.setProperty('--mosaic-balanced-width', `${columns * 48 + (columns - 1) * gap}px`);
  };
  let frame = 0;
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; apply(); });
  };
  apply();
  window.addEventListener('resize', schedule, {passive: true});
  new MutationObserver(records => {
    if (records.some(r => r.type === 'childList' && (r.target === grid || r.target === mosaic) ||
                         r.type === 'attributes' && r.target.matches('.app-card'))) schedule();
  }).observe(grid, {subtree: true, childList: true, attributes: true, attributeFilter: ['hidden']});
  new MutationObserver(schedule).observe(mosaic, {childList: true});
})();
