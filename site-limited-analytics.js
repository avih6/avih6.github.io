(function () {
  'use strict';

  // Only this new website property is used, and only after an explicit choice.
  // The legacy avih6.analyticsConsent.v1 value is intentionally never read.
  const ID = 'G-323P5L1FTW';
  const DISABLE = 'ga-disable-' + ID;
  const KEY = 'avih6.limitedWebsiteMeasurement.v1';
  const LAYER = 'avih6LimitedWebsiteLayer';
  const ORIGIN = 'https://avih6.github.io';
  const ROUTES = Object.freeze({
  "/": "/",
  "/en/": "/",
  "/he/": "/",
  "/ru/": "/",
  "/company-check/": "/company-check/",
  "/company-check/en/": "/company-check/",
  "/company-check/he/": "/company-check/",
  "/company-check/ru/": "/company-check/",
  "/real-or-scam/": "/real-or-scam/",
  "/real-or-scam/en/": "/real-or-scam/",
  "/real-or-scam/he/": "/real-or-scam/",
  "/real-or-scam/ru/": "/real-or-scam/",
  "/vehicle-check/": "/vehicle-check/",
  "/vehicle-check/en/": "/vehicle-check/",
  "/vehicle-check/he/": "/vehicle-check/",
  "/vehicle-check/ru/": "/vehicle-check/",
  "/disabled-permit/": "/disabled-permit/",
  "/disabled-permit/en/": "/disabled-permit/",
  "/disabled-permit/he/": "/disabled-permit/",
  "/disabled-permit/ru/": "/disabled-permit/",
  "/photoseek/": "/photoseek/",
  "/photoseek/en/": "/photoseek/",
  "/photoseek/he/": "/photoseek/",
  "/photoseek/ru/": "/photoseek/",
  "/which-city/": "/which-city/",
  "/which-city/en/": "/which-city/",
  "/which-city/he/": "/which-city/",
  "/which-city/ru/": "/which-city/",
  "/my-list/": "/my-list/",
  "/my-list/en/": "/my-list/",
  "/my-list/he/": "/my-list/",
  "/my-list/ru/": "/my-list/",
  "/admatai/": "/admatai/",
  "/admatai/en/": "/admatai/",
  "/admatai/he/": "/admatai/",
  "/admatai/ru/": "/admatai/",
  "/new-driver/": "/new-driver/",
  "/new-driver/en/": "/new-driver/",
  "/new-driver/he/": "/new-driver/",
  "/new-driver/ru/": "/new-driver/",
  "/qr-generator/": "/qr-generator/",
  "/qr-generator/en/": "/qr-generator/",
  "/qr-generator/he/": "/qr-generator/",
  "/qr-generator/ru/": "/qr-generator/",
  "/electricity-calculator/": "/electricity-calculator/",
  "/electricity-calculator/en/": "/electricity-calculator/",
  "/electricity-calculator/he/": "/electricity-calculator/",
  "/electricity-calculator/ru/": "/electricity-calculator/",
  "/hofesh/": "/hofesh/",
  "/hofesh/en/": "/hofesh/",
  "/hofesh/he/": "/hofesh/",
  "/hofesh/ru/": "/hofesh/",
  "/wavetune-radio/": "/wavetune-radio/",
  "/wavetune-radio/en/": "/wavetune-radio/",
  "/wavetune-radio/he/": "/wavetune-radio/",
  "/wavetune-radio/ru/": "/wavetune-radio/",
  "/flashlight/": "/flashlight/",
  "/flashlight/en/": "/flashlight/",
  "/flashlight/he/": "/flashlight/",
  "/flashlight/ru/": "/flashlight/",
  "/percentage-calculator/": "/percentage-calculator/",
  "/percentage-calculator/en/": "/percentage-calculator/",
  "/percentage-calculator/he/": "/percentage-calculator/",
  "/percentage-calculator/ru/": "/percentage-calculator/",
  "/lies-detector/": "/lies-detector/",
  "/lies-detector/en/": "/lies-detector/",
  "/lies-detector/he/": "/lies-detector/",
  "/lies-detector/ru/": "/lies-detector/",
  "/ips-lookup/": "/ips-lookup/",
  "/ips-lookup/en/": "/ips-lookup/",
  "/ips-lookup/he/": "/ips-lookup/",
  "/ips-lookup/ru/": "/ips-lookup/"
});
  const DENIED = Object.freeze({
    analytics_storage: 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
    functionality_storage: 'denied', personalization_storage: 'denied',
    security_storage: 'denied'
  });

  // Duplicate script execution must not initialize a second tag.
  if (window.__avih6LimitedMeasurementInitialized) return;
  window.__avih6LimitedMeasurementInitialized = true;
  window[DISABLE] = true;

  function siteUrl(raw) {
    try {
      const u = new URL(raw);
      return u.origin === ORIGIN && !u.username && !u.password ? u : null;
    } catch (_) { return null; }
  }
  function cleanRoute(raw) {
    const u = siteUrl(raw);
    if (!u || u.href.includes('?') || u.href.includes('#')) return null;
    const path = u.pathname.endsWith('/') ? u.pathname : u.pathname + '/';
    return Object.prototype.hasOwnProperty.call(ROUTES, path) ? ROUTES[path] : null;
  }
  function privacySignal() {
    return navigator.globalPrivacyControl === true ||
      navigator.doNotTrack === '1' || window.doNotTrack === '1';
  }
  function readChoice() {
    try { return localStorage.getItem(KEY); }
    catch (_) { return null; }
  }
  function optedIn() { return !privacySignal() && readChoice() === 'enabled'; }
  function eligible() {
    try {
      if (window.top !== window.self || document.prerendering ||
          (document.visibilityState && document.visibilityState !== 'visible')) return null;
      const group = cleanRoute(location.href);
      if (!group || !optedIn()) return null;
      // The vendor's initial denied-storage ping can precede explicit page
      // configuration. Fail closed on any document referrer.
      if (document.referrer) return null;
      return group;
    } catch (_) { return null; }
  }

  let tag = null;
  let loaded = false;
  let layer = null;
  let activeGroup = null;
  function stop() {
    // Documented provider opt-out flag. No consent update/ping is queued here.
    window[DISABLE] = true;
    activeGroup = null;
    if (!loaded) {
      if (tag && tag.parentNode) tag.parentNode.removeChild(tag);
      if (layer) layer.length = 0;
    }
  }
  function stopIfChanged() {
    if (activeGroup && eligible() !== activeGroup) stop();
  }

  window.addEventListener('storage', function (event) {
    if (event.key === KEY || event.key === null) {
      if (!optedIn()) stop();
      // Opting in never starts measurement in an already-open landing tab.
      // A fresh eligible page load is required.
      refreshPolicyStatus();
    }
  });
  window.addEventListener('hashchange', stop);
  window.addEventListener('popstate', stopIfChanged);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', stopIfChanged);
  window.addEventListener('focus', stopIfChanged);
  document.addEventListener('visibilitychange', stopIfChanged);

  // The optional control exists only in the website Privacy Policy. It
  // never initializes a Google tag or requests external resources.
  let enableButton = null;
  let disableButton = null;
  let status = null;
  function refreshPolicyStatus(message) {
    if (!status || !enableButton || !disableButton) return;
    const preference = readChoice();
    enableButton.disabled = privacySignal() || preference === 'enabled';
    disableButton.disabled = false;
    if (message) status.textContent = message;
    else if (privacySignal()) status.textContent = 'Measurement is blocked by your browser privacy preference.';
    else if (preference === 'enabled') status.textContent = 'Optional limited measurement is enabled for future eligible pages.';
    else status.textContent = 'Optional limited measurement is off.';
  }
  function choose(event, value) {
    // Only an intentional browser button interaction may save a preference.
    if (!event || !event.isTrusted || (value === 'enabled' && privacySignal())) return;
    if (value === 'disabled') stop();
    try {
      localStorage.setItem(KEY, value);
      if (localStorage.getItem(KEY) !== value) throw new Error('preference-not-saved');
      refreshPolicyStatus();
    } catch (_) {
      if (value === 'disabled') {
        try { localStorage.removeItem(KEY); } catch (_) {}
      }
      refreshPolicyStatus('The browser did not confirm that the preference was saved. Check or clear site data to ensure measurement stays off.');
    }
  }
  const u = siteUrl(location.href);
  if (!u) return;
  if (u.pathname === '/privacy-policy/' || u.pathname === '/privacy-policy') {
    try { if (window.top !== window.self) return; } catch (_) { return; }
    enableButton = document.getElementById('limited-measurement-enable');
    disableButton = document.getElementById('limited-measurement-disable');
    status = document.getElementById('limited-measurement-status');
    if (enableButton && disableButton && status) {
      enableButton.addEventListener('click', function (e) { choose(e, 'enabled'); });
      disableButton.addEventListener('click', function (e) { choose(e, 'disabled'); });
      refreshPolicyStatus();
    }
    return;
  }

  const group = eligible();
  if (!group || Object.prototype.hasOwnProperty.call(window, LAYER)) return;
  activeGroup = group;
  // Dedicated data layer avoids activating old no-op gtag/click handlers.
  layer = [];
  window[LAYER] = layer;
  function queue() { layer.push(arguments); }
  const pageLocation = ORIGIN + group;
  const pageTitle = group === '/' ? 'avih6 website' : 'avih6 ' + group.slice(1, -1);
  const safePage = {
    page_location: pageLocation, page_title: pageTitle,
    page_referrer: '', ignore_referrer: true
  };

  // Set consent BEFORE configuration and before loading Google. There is
  // deliberately no later consent grant; even opted-in users keep every
  // Google storage/advertising consent type denied.
  queue('consent', 'default', DENIED);
  queue('set', 'ads_data_redaction', true);
  queue('set', 'url_passthrough', false);
  queue('set', 'allow_google_signals', false);
  queue('set', 'allow_ad_personalization_signals', false);
  queue('js', new Date());
  queue('config', ID, Object.assign({}, safePage, {
    send_page_view: false, allow_google_signals: false,
    allow_ad_personalization_signals: false
  }));
  // Let GA4's initial denied-storage page event stand alone; do not duplicate it.

  // Check again immediately before any external resource is allowed.
  if (eligible() !== group) { stop(); return; }
  tag = document.createElement('script');
  tag.async = true;
  tag.referrerPolicy = 'no-referrer';
  // Anonymous CORS omits credentials on the script request. If this host
  // does not serve compatible CORS headers, load failure remains closed.
  tag.crossOrigin = 'anonymous';
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID + '&l=' + LAYER;
  tag.addEventListener('load', function () { loaded = true; stopIfChanged(); });
  tag.addEventListener('error', stop);
  window[DISABLE] = false;
  document.head.appendChild(tag);
})();
