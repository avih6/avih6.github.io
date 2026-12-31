/* On-device arithmetic only. No form submissions, network requests, storage or telemetry. */
(() => {
  const demo = document.querySelector('.demo-discount');
  if (!demo) return;
  const price = demo.querySelector('#demo-original-price');
  const rate = demo.querySelector('#demo-discount-rate');
  const error = demo.querySelector('#demo-calc-error');
  const result = demo.querySelector('#demo-final-price');
  const base = demo.querySelector('#demo-base-price');
  const saved = demo.querySelector('#demo-saved-price');
  const formula = demo.querySelector('#demo-formula');
  let motionStopped = false;
  let observer;
  const stopTyping = () => {
    motionStopped = true;
    demo.classList.remove('calc-typing-ready');
    if (observer) observer.disconnect();
  };
  demo.addEventListener('focusin', stopTyping, { once: true });
  demo.addEventListener('pointerdown', stopTyping, { once: true, passive: true });
  const progress = demo.querySelector('.calc-demo-progress>span');
  const chips = Array.from(demo.querySelectorAll('.calc-chip'));
  const formatter = new Intl.NumberFormat(document.documentElement.lang || 'en', { maximumFractionDigits: 2 });
  const toNumber = v => {
    const clean = v.trim().replace(',', '.');
    if (!/^\d+(?:\.\d+)?$/.test(clean)) return null;
    const n = Number(clean);
    return Number.isFinite(n) ? n : null;
  };
  const update = () => {
    const p = toNumber(price.value), d = toNumber(rate.value);
    const priceValid = p !== null && p >= 0 && p <= 1e12;
    const rateValid = d !== null && d >= 0 && d <= 100;
    price.setAttribute('aria-invalid', String(!priceValid));
    rate.setAttribute('aria-invalid', String(!rateValid));
    if (!priceValid) price.setAttribute('aria-describedby', error.id); else price.removeAttribute('aria-describedby');
    if (!rateValid) rate.setAttribute('aria-describedby', error.id); else rate.removeAttribute('aria-describedby');
    chips.forEach(chip => chip.setAttribute('aria-pressed', String(rateValid && Number(chip.dataset.rate) === d)));
    const ok = priceValid && rateValid;
    error.hidden = ok;
    error.textContent = ok ? '' : demo.dataset.error;
    result.textContent = ok ? formatter.format(p * (1 - d / 100)) : '-';
    base.textContent = ok ? formatter.format(p) : '-';
    saved.textContent = ok ? formatter.format(p * d / 100) : '-';
    if (formula) formula.textContent = ok ? formatter.format(p) + ' × (1 - ' + formatter.format(d) + '%) = ' + formatter.format(p * (1 - d / 100)) : '-';
    progress.style.setProperty('--calc-progress', ok ? (100 - d) + '%' : '0%');
  };
  price.addEventListener('input', update);
  rate.addEventListener('input', update);
  chips.forEach(chip => chip.addEventListener('click', () => { rate.value = chip.dataset.rate; update(); }));
  update();
  if (formula && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    observer = new IntersectionObserver(entries => {
      if (!motionStopped && entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.6)) {
        demo.classList.add('calc-typing-ready');
        observer.disconnect();
      }
    }, { threshold: 0.6 });
    observer.observe(formula);
  }
})();
