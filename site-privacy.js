(function () {
  'use strict';
  // Public website analytics is disabled. Older click handlers safely remain no-ops.
  var script = document.currentScript;
  var id = script && script.dataset.measurementId;
  if (/^G-[A-Z0-9]+$/.test(id || '')) window['ga-disable-' + id] = true;
  window.avih6Track = null;
  try { localStorage.removeItem('avih6.analyticsConsent.v1'); } catch (_) {}
  var cookies = '';
  try { cookies = document.cookie; } catch (_) {}
  cookies.split(';').forEach(function (entry) {
    var name = entry.split('=')[0].trim();
    if (!/^_ga(?:_|$)/.test(name)) return;
    try {
      document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax';
      if (location.hostname.indexOf('.') !== -1) document.cookie = name + '=; Max-Age=0; path=/; domain=' + location.hostname + '; SameSite=Lax';
    } catch (_) {}
  });
})();
