/* Local arithmetic only. Decorative visual slots never change or delay actual input/result values. */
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
  const progress = demo.querySelector('.calc-demo-progress>span');
  const chips = Array.from(demo.querySelectorAll('.calc-chip'));
  const resultShell = result.parentElement;
  const slots = resultShell.querySelector('.calc-result-slots');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const formatter = new Intl.NumberFormat(document.documentElement.lang || 'en', { maximumFractionDigits: 2 });
  let inputObserver, resultObserver, timer, watchdog, rollWatchdog;
  let introStopped = false, introActive = false, initialResultDone = false;
  let runningRoll = [], rollToken = 0, lastNumber = null;
  const readonlyBefore = fields.map(field => field.readOnly);
  const stopTyping = () => {
    introStopped = true;
    if (inputObserver) inputObserver.disconnect();
    if (timer !== undefined) clearTimeout(timer);
    if (watchdog !== undefined) clearTimeout(watchdog);
    demo.classList.remove('calc-input-typing');
    if (introActive) fields.forEach((field, i) => { field.readOnly = readonlyBefore[i]; });
    introActive = false;
  };
  const stopRoll = () => {
    rollToken += 1;
    if (rollWatchdog !== undefined) clearTimeout(rollWatchdog);
    runningRoll.forEach(animation => animation.cancel());
    runningRoll = [];
    resultShell.classList.remove('is-rolling');
    if (slots) slots.replaceChildren();
  };
  const cancelInitialResult = () => {
    initialResultDone = true;
    if (resultObserver) resultObserver.disconnect();
  };
  const cancelBeforeIntro = () => { if (!introActive) stopTyping(); };
  const stopForVisibility = () => { stopTyping(); cancelInitialResult(); stopRoll(); };
  demo.addEventListener('focusin', cancelBeforeIntro, { once: true });
  demo.addEventListener('pointerdown', cancelBeforeIntro, { once: true, passive: true });
  demo.addEventListener('input', stopTyping, { once: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopForVisibility(); });
  window.addEventListener('pagehide', stopForVisibility, { once: true });
  if (motion.addEventListener) motion.addEventListener('change', stopForVisibility);
  const digitPlaces = number => {
    const parts = formatter.formatToParts(number);
    const integerCount = parts.filter(p => p.type === 'integer').reduce((sum, p) => sum + Array.from(p.value).length, 0);
    let integerIndex = 0, fractionalIndex = 0;
    const chars = [];
    parts.forEach(part => {
      Array.from(part.value).forEach(char => {
        if (part.type === 'integer') {
          chars.push({ key: 'i:' + (integerCount - 1 - integerIndex++), char, digit: true });
        } else if (part.type === 'fraction') {
          chars.push({ key: 'f:' + fractionalIndex++, char, digit: true });
        } else {
          chars.push({ char, digit: false });
        }
      });
    });
    return chars;
  };
  const makeSpan = (className, text) => {
    const span = document.createElement('span');
    span.className = className;
    if (text !== undefined) span.textContent = text;
    return span;
  };
  const animateDigits = (number, previousNumber, initial = false) => {
    if (!slots || motion.matches || document.hidden || number === null || typeof Element.prototype.animate !== 'function') return;
    const current = digitPlaces(number);
    if (current.length > 14) return;
    const previous = previousNumber === null ? new Map() :
      new Map(digitPlaces(previousNumber).filter(x => x.digit).map(x => [x.key, x.char]));
    const changed = current.filter(item => item.digit && (initial || previous.get(item.key) !== item.char));
    if (!changed.length) return;
    const direction = initial || number > previousNumber ? 1 : -1;
    const token = rollToken;
    const timings = { duration: 200, easing: 'cubic-bezier(.22,.72,.25,1)', fill: 'both' };
    slots.replaceChildren();
    current.forEach(item => {
      const slot = makeSpan('calc-result-char' + (item.digit ? ' is-digit' : ''), item.char);
      if (item.digit && (initial || previous.get(item.key) !== item.char)) {
        slot.classList.add('is-changing');
        slot.textContent = '';
        const old = previous.get(item.key);
        if (old !== undefined && !initial) {
          const outgoing = makeSpan('calc-digit-out', old);
          slot.append(outgoing);
          runningRoll.push(outgoing.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(' + (-direction * 105) + '%)' }], timings));
        }
        const incoming = makeSpan('calc-digit-in', item.char);
        slot.append(incoming);
        runningRoll.push(incoming.animate([{ transform: 'translateY(' + (direction * 105) + '%)' }, { transform: 'translateY(0)' }], timings));
      }
      slots.append(slot);
    });
    resultShell.classList.add('is-rolling');
    const last = runningRoll[runningRoll.length - 1];
    if (last) last.onfinish = () => { if (token === rollToken) stopRoll(); };
    rollWatchdog = setTimeout(() => { if (token === rollToken) stopRoll(); }, 320);
  };
  const setResult = (number, text, userChange) => {
    const previousText = result.textContent;
    const previousNumber = lastNumber;
    stopRoll();
    result.textContent = text;
    lastNumber = number;
    if (!userChange || number === null || previousNumber === null || previousText === text ||
        previousText.length > 14 || text.length > 14) return;
    try { animateDigits(number, previousNumber); } catch (_) { stopRoll(); }
  };
  const toNumber = v => {
    const clean = v.trim().replace(',', '.');
    if (!/^\d+(?:\.\d+)?$/.test(clean)) return null;
    const n = Number(clean);
    return Number.isFinite(n) ? n : null;
  };
  const update = (userChange = false) => {
    if (userChange) cancelInitialResult();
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
    setResult(finalPrice, ok ? formatter.format(finalPrice) : '-', userChange);
    base.textContent = ok ? formatter.format(p) : '-';
    saved.textContent = ok ? formatter.format(p * d / 100) : '-';
    progress.style.setProperty('--calc-progress', ok ? (100 - d) + '%' : '0%');
  };
  price.addEventListener('input', () => update(true));
  rate.addEventListener('input', () => update(true));
  chips.forEach(chip => chip.addEventListener('click', () => { stopTyping(); rate.value = chip.dataset.rate; update(true); }));
  update();
  if ('IntersectionObserver' in window && !motion.matches) {
    const overlays = fields.map(field => field.parentElement.querySelector('.calc-input-preview'));
    if (overlays.every(Boolean)) {
      const begin = () => {
        if (introStopped || motion.matches || document.hidden || price.value !== '200' || rate.value !== '15') return;
        const values = fields.map(field => Array.from(field.value));
        const length = Math.max(...values.map(value => value.length));
        introActive = true;
        fields.forEach(field => { field.readOnly = true; });
        watchdog = setTimeout(stopTyping, 900);
        overlays.forEach(overlay => overlay.replaceChildren());
        let index = 0;
        const draw = () => {
          try {
            if (introStopped || motion.matches || document.hidden) { stopTyping(); return; }
            if (index >= length) { timer = setTimeout(stopTyping, 180); return; }
            overlays.forEach((overlay, i) => {
              const char = values[i][index];
              if (char !== undefined) overlay.append(makeSpan('calc-input-letter', char));
            });
            index += 1;
            timer = setTimeout(draw, 105);
          } catch (_) { stopTyping(); }
        };
        demo.classList.add('calc-input-typing');
        draw();
      };
      inputObserver = new IntersectionObserver(entries => {
        if (!introStopped && entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.6)) {
          inputObserver.disconnect();
          begin();
        }
      }, { threshold: 0.6 });
      inputObserver.observe(demo.querySelector('.calc-demo-fields'));
    }
    if (slots) {
      resultObserver = new IntersectionObserver(entries => {
        if (!initialResultDone && entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.6)) {
          cancelInitialResult();
          try { animateDigits(lastNumber, null, true); } catch (_) { stopRoll(); }
        }
      }, { threshold: 0.6 });
      resultObserver.observe(resultShell);
    }
  }
})();
