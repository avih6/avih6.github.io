(function () {
  'use strict';
  if (/^\/company-check\/(?:privacy-policy|terms-of-service)\/$/.test(location.pathname)) {
    try {
      const url = new URL(location.href);
      if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
        url.pathname = url.pathname.slice(0, -1);
        history.replaceState(history.state, '', url.href);
      }
    } catch (_) {}
  }
  var doc = document.documentElement;
  var media = matchMedia('(prefers-color-scheme: dark)');
  var button = document.getElementById('theme-btn');
  if (!button) return;
  var icon = document.getElementById('theme-icon-container') || document.getElementById('theme-icon');
  var labels = { en: ['Switch to dark theme', 'Switch to light theme'], he: ['מעבר לערכת נושא כהה', 'מעבר לערכת נושא בהירה'], ru: ['Включить тёмную тему', 'Включить светлую тему'] };
  var moon = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.8 14.1A9 9 0 0 1 9.9 3.2 9.2 9.2 0 1 0 20.8 14.1Z"/></svg>';
  var sun = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>';
  var last = null;
  function preference() { try { return localStorage.getItem('theme'); } catch (_) { return null; } }
  function active() {
    if (doc.classList.contains('light-mode')) return 'light';
    if (doc.classList.contains('dark-mode')) return 'dark';
    if (doc.dataset.theme === 'light' || doc.dataset.theme === 'dark') return doc.dataset.theme;
    return media.matches ? 'dark' : 'light';
  }
  function sync() {
    var mode = active(), lang = (doc.lang || 'en').slice(0, 2);
    var label = (labels[lang] || labels.en)[mode === 'dark' ? 1 : 0];
    button.setAttribute('aria-label', label); button.title = label;
    if (icon) {
      if (last !== mode || !icon.querySelector('svg[focusable="false"]')) icon.innerHTML = mode === 'dark' ? sun : moon;
      icon.setAttribute('aria-hidden', 'true');
    }
    last = mode;
  }
  function systemOrStorage() {
    var saved = preference(), mode = saved === 'dark' || saved === 'light' ? saved : (media.matches ? 'dark' : 'light');
    if (doc.hasAttribute('data-theme')) doc.dataset.theme = mode;
    if (doc.classList.contains('dark-mode') || doc.classList.contains('light-mode')) {
      doc.classList.toggle('dark-mode', mode === 'dark');
      doc.classList.toggle('light-mode', mode === 'light');
    }
    sync();
  }
  new MutationObserver(sync).observe(doc, {attributes: true, attributeFilter: ['class', 'data-theme', 'lang']});
  button.addEventListener('click', function () { queueMicrotask(sync); });
  media.addEventListener('change', function () { if (!preference()) systemOrStorage(); else sync(); });
  window.addEventListener('storage', function (event) { if (event.key === 'theme' || event.key === null) systemOrStorage(); });
  document.addEventListener('DOMContentLoaded', function () { queueMicrotask(sync); });
  sync();
})();
