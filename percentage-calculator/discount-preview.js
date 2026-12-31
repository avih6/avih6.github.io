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
  const fields = [price, rate];
  let observer, timer, watchdog;
  let stopped = false;
  let introActive = false;
  const readonlyBefore = fields.map(field => field.readOnly);
  const stopTyping = () => {
    stopped = true;
    if (observer) observer.disconnect();
    if (timer !== undefined) clearTimeout(timer);
    if (watchdog !== undefined) clearTimeout(watchdog);
    demo.classList.remove('calc-input-typing');
    if (introActive) fields.forEach((field, i) => { field.readOnly = readonlyBefore[i]; });
    introActive = false;
  };
  const cancelBeforeIntro = () => { if (!introActive) stopTyping(); };
  demo.addEventListener('focusin', cancelBeforeIntro, { once: true });
  demo.addEventListener('pointerdown', cancelBeforeIntro, { once: true, passive: true });
  demo.addEventListener('input', stopTyping, { once: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopTyping(); });
  window.addEventListener('pagehide', stopTyping, { once: true });
  const progress = demo.querySelector('.calc-demo-progress>span');
  const chips = Array.from(demo.querySelectorAll('.calc-chip'));
  const resultShell = result.parentElement;
  const roller = resultShell.querySelector('.calc-result-roller');
  const oldDigit = roller?.querySelector('.calc-roll-old');
  const newDigit = roller?.querySelector('.calc-roll-new');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastNumber = null;
  let runningRoll = [];
  let rollToken = 0;
  const stopRoll = () => {
    rollToken += 1;
    runningRoll.forEach(a => a.cancel());
    runningRoll = [];
    resultShell.classList.remove('is-rolling');
  };
  const setResult = (number, text) => {
    const previousText = result.textContent;
    const previousNumber = lastNumber;
    stopRoll();
    result.textContent = text;
    lastNumber = number;
    if (number === null || previousNumber === null || number === previousNumber ||
        text === previousText || motion.matches || !oldDigit?.animate || !newDigit ||
        previousText.length > 14 || text.length > 14) return;
    const direction = number > previousNumber ? 1 : -1;
    const token = rollToken;
    oldDigit.textContent = previousText;
    newDigit.textContent = text;
    resultShell.classList.add('is-rolling');
    const timing = { duration: 190, easing: 'cubic-bezier(.22,.78,.25,1)', fill: 'both' };
    const outgoing = oldDigit.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(' + (-direction * 105) + '%)' }], timing);
    const incoming = newDigit.animate([{ transform: 'translateY(' + (direction * 105) + '%)' }, { transform: 'translateY(0)' }], timing);
    runningRoll = [outgoing, incoming];
    incoming.onfinish = () => { if (token === rollToken) stopRoll(); };
  };
  if (motion.addEventListener) motion.addEventListener('change', stopRoll);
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
    const finalPrice = ok ? p * (1 - d / 100) : null;
    setResult(finalPrice, ok ? formatter.format(finalPrice) : '-');
    base.textContent = ok ? formatter.format(p) : '-';
    saved.textContent = ok ? formatter.format(p * d / 100) : '-';
    progress.style.setProperty('--calc-progress', ok ? (100 - d) + '%' : '0%');
  };
  price.addEventListener('input', update);
  rate.addEventListener('input', update);
  chips.forEach(chip => chip.addEventListener('click', () => { stopTyping(); rate.value = chip.dataset.rate; update(); }));
  update();
  if ('IntersectionObserver' in window && !motion.matches) {
    const overlays = fields.map(field => field.parentElement.querySelector('.calc-input-preview'));
    if (overlays.every(Boolean)) {
      const begin = () => {
        if (stopped || motion.matches || document.hidden || price.value !== '200' || rate.value !== '15') return;
        const values = fields.map(field => Array.from(field.value));
        const length = Math.max(...values.map(value => value.length));
        introActive = true;
        fields.forEach(field => { field.readOnly = true; });
        watchdog = setTimeout(stopTyping, 850);
        let n = 1;
        const draw = () => {
          try {
            if (stopped || motion.matches || document.hidden) { stopTyping(); return; }
            overlays.forEach((overlay, i) => { overlay.textContent = values[i].slice(0, n).join(''); });
            if (n >= length) { stopTyping(); return; }
            n += 1;
            timer = setTimeout(draw, 150);
          } catch (_) { stopTyping(); }
        };
        demo.classList.add('calc-input-typing');
        draw();
      };
      observer = new IntersectionObserver(entries => {
        if (!stopped && entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.6)) {
          observer.disconnect();
          begin();
        }
      }, { threshold: 0.6 });
      observer.observe(demo.querySelector('.calc-demo-fields'));
      if (motion.addEventListener) motion.addEventListener('change', stopTyping, { once: true });
    }
  }
})();
