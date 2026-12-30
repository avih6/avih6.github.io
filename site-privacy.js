(function () {
  'use strict';
  var script = document.currentScript;
  var id = script && script.dataset.measurementId;
  if (!/^G-[A-Z0-9]+$/.test(id || '')) return;
  var key = 'avih6.analyticsConsent.v1';
  var disabled = 'ga-disable-' + id;
  var started = false, tag = null, panel, change, status, allow, reject, heading, privacyLink, paragraph;
  var currentChoice = null;
  try { currentChoice = localStorage.getItem(key); } catch (_) {}
  if (currentChoice !== 'accepted' && currentChoice !== 'rejected') currentChoice = null;
  window[disabled] = true;
  var sensitive = /\/(?:join|group|archive)(?:\/|$)|\/fa\//i;
  function safeVisit() {
    if (sensitive.test(location.pathname) || location.hash) return false;
    var params = new URLSearchParams(location.search);
    var known = /^(?:admatai|company[-_]?check|disabled[-_]?permit|electricity[-_]?calculator|flashlight|hofesh|ips?[-_]?lookup|lies?[-_]?detector|my[-_]?list|new[-_]?driver|percentage[-_]?calculator|qr[-_]?generator|qr[-_]?scanner|real[-_]?or[-_]?scam|vehicle[-_]?check|wavetune[-_]?radio|which[-_]?city|photoseek|medsearch|meteor[-_]?velocity)$/;
    for (var pair of params) {
      var k=pair[0],v=pair[1];
      if (k === 'lang' && /^(en|he|ru)$/.test(v)) continue;
      if (k === 'utm_source' && known.test(v)) continue;
      if (k === 'utm_medium' && v === 'app') continue;
      if (k === 'utm_campaign' && /^(settings_pp|settings_tos|settings_website|app_website|website|privacy_policy|terms_of_service)$/.test(v)) continue;
      return false;
    }
    if (document.referrer) {
      try { var ref = new URL(document.referrer); if (sensitive.test(ref.pathname) || ref.search || ref.hash) return false; } catch (_) { return false; }
    }
    return true;
  }
  var permitted = safeVisit();
  var attribution = {};
  if (permitted && location.search) { var initial = new URLSearchParams(location.search);
    if(initial.has('utm_source')) attribution.campaign_source=initial.get('utm_source');
    if(initial.has('utm_medium')) attribution.campaign_medium=initial.get('utm_medium');
    if(initial.has('utm_campaign')) attribution.campaign_name=initial.get('utm_campaign');
  }
  var labels = {
    en:['Analytics preferences','Optional website analytics helps understand page use. No analytics tag runs until accepted.','Accept analytics','Reject analytics','Privacy Policy','Analytics accepted.','Analytics rejected.'],
    he:['העדפות ניתוח שימוש','ניתוח שימוש אופציונלי מסייע להבנת השימוש באתר. הוא מופעל רק לאחר אישור.','אישור ניתוח שימוש','דחייה','מדיניות פרטיות','ניתוח שימוש אושר.','ניתוח שימוש נדחה.'],
    ru:['Настройки аналитики','Необязательная аналитика помогает оценивать использование сайта. Она запускается только после согласия.','Разрешить аналитику','Отклонить','Политика конфиденциальности','Аналитика разрешена.','Аналитика отклонена.']
  };
  function locale() { return labels[(document.documentElement.lang || '').toLowerCase().split('-')[0]] || labels.en; }
  function clearCookies() {
    var cookies=''; try { cookies=document.cookie; } catch (_) { return; }
    cookies.split(';').forEach(function (entry) {
      var name=entry.split('=')[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) return;
      try { document.cookie=name+'=; Max-Age=0; path=/; SameSite=Lax';
        if (location.hostname.indexOf('.')!==-1) document.cookie=name+'=; Max-Age=0; path=/; domain='+location.hostname+'; SameSite=Lax'; } catch (_) {}
    });
  }
  function stop() {
    window[disabled]=true; window.avih6Track=null; clearCookies();
    if (tag) { tag.remove(); tag=null; }
  }
  function start() {
    if (!permitted || !safeVisit() || currentChoice !== 'accepted') return;
    window[disabled]=false;
    window.dataLayer=window.dataLayer||[];
    window.avih6Track=function () { if (currentChoice==='accepted' && !window[disabled] && arguments[0]==='event') window.dataLayer.push(arguments); };
    if (started) { if (!tag) location.reload(); return; }
    started=true;
    function queue() { window.dataLayer.push(arguments); }
    queue('js',new Date());
    var safePage=location.origin+location.pathname;
    var safeRef='';
    try { if(document.referrer) safeRef=new URL(document.referrer).origin; } catch (_) {}
    queue('config',id,Object.assign({send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:safePage,page_referrer:safeRef},attribution));
    queue('event','page_view',{page_location:safePage,page_referrer:safeRef});
    tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+id;tag.referrerPolicy='no-referrer';document.head.appendChild(tag);
  }
  function update() {
    var t=locale(); if (!panel) return;
    heading.textContent=t[0]; change.textContent=t[0]; paragraph.textContent=t[1]; allow.textContent=t[2]; reject.textContent=t[3]; privacyLink.textContent=t[4];
    status.textContent=currentChoice==='accepted'?t[5]:currentChoice==='rejected'?t[6]:'';
  }
  function choose(choice) {
    currentChoice=choice;
    try { localStorage.setItem(key,choice); } catch (_) {}
    if (choice==='accepted') start(); else stop();
    panel.hidden=true; change.setAttribute('aria-expanded','false');update();change.focus();
  }
  function mount() {
    if (!permitted) { stop(); return; }
    panel=document.createElement('section');panel.id='avih6-analytics-panel';panel.className='site-analytics-panel';panel.setAttribute('aria-labelledby','avih6-analytics-heading');
    heading=document.createElement('h2');heading.id='avih6-analytics-heading';
    paragraph=document.createElement('p'); privacyLink=document.createElement('a');privacyLink.href='/privacy-policy/';
    var actions=document.createElement('div');actions.className='site-analytics-actions';
    allow=document.createElement('button');allow.type='button';allow.addEventListener('click',function(){choose('accepted')});
    reject=document.createElement('button');reject.type='button';reject.addEventListener('click',function(){choose('rejected')});actions.append(allow,reject);
    panel.append(heading,paragraph,privacyLink,actions);
    var footer=document.querySelector('footer');
    var host=footer||document.body;
    if (footer) footer.before(panel); else document.body.append(panel);
    var controls=document.createElement('div');controls.className='site-analytics-controls';
    change=document.createElement('button');change.type='button';change.setAttribute('aria-controls',panel.id);change.setAttribute('aria-expanded',String(!currentChoice));
    change.addEventListener('click',function(){panel.hidden=!panel.hidden;change.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)allow.focus();});
    status=document.createElement('span'); status.className='site-analytics-status';status.setAttribute('aria-live','polite');controls.append(change,status);host.append(controls);
    panel.hidden=currentChoice==='accepted'||currentChoice==='rejected';update();
    new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    if (currentChoice==='accepted') start(); else stop();
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount();
  window.addEventListener('storage',function(e){
    if(e.key!==key) return;
    currentChoice=e.newValue==='accepted'||e.newValue==='rejected'?e.newValue:null;
    if(currentChoice==='accepted') start(); else stop();
    if(panel){panel.hidden=currentChoice==='accepted'||currentChoice==='rejected';change.setAttribute('aria-expanded',String(!panel.hidden));update();}
  });
})();
