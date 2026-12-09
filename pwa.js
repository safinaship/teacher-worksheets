/* زاد المعلم: تثبيت التطبيق على الشاشة الرئيسية. لا يحفظ شيئا خارج هذا الجهاز. */
(function () {
  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  if (standalone) return;
  var KEY = 'waraqa.pwa.dismiss';
  try { if (localStorage.getItem(KEY) === '1') return; } catch (e) {}
  var st = document.createElement('style');
  st.textContent = '.zpwa{position:fixed;inset-inline:12px;bottom:12px;z-index:2147483000;max-width:440px;margin-inline:auto;background:#0B2A4A;color:#fff;border-radius:16px;padding:12px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 8px 30px rgba(0,0,0,.28);font:700 14px/1.5 Cairo,system-ui,sans-serif;direction:rtl}.zpwa span{flex:1}.zpwa button{font:inherit;min-height:44px;border:0;border-radius:12px;padding:0 14px;cursor:pointer}.zpwa .go{background:#F97316;color:#fff}.zpwa .x{background:rgba(255,255,255,.14);color:#fff;min-width:44px;padding:0}@media print{.zpwa{display:none!important}}';
  document.head.appendChild(st);
  function show(text, withBtn, onGo) {
    if (document.querySelector('.zpwa')) return;
    var d = document.createElement('div'); d.className = 'zpwa'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'تثبيت التطبيق');
    var s = document.createElement('span'); s.textContent = text; d.appendChild(s);
    if (withBtn) { var g = document.createElement('button'); g.className = 'go'; g.type = 'button'; g.textContent = 'تثبيت'; g.onclick = function () { onGo(); d.remove(); }; d.appendChild(g); }
    var x = document.createElement('button'); x.className = 'x'; x.type = 'button'; x.setAttribute('aria-label', 'إغلاق'); x.textContent = '\u00D7';
    x.onclick = function () { try { localStorage.setItem(KEY, '1'); } catch (e) {} d.remove(); }; d.appendChild(x);
    document.body.appendChild(d);
  }
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    setTimeout(function () { show('ثبّت زاد المعلم كتطبيق على جهازك للوصول السريع.', true, function () { deferred.prompt(); deferred.userChoice.finally(function () { deferred = null; }); }); }, 4000);
  });
  window.addEventListener('appinstalled', function () { var d = document.querySelector('.zpwa'); if (d) d.remove(); });
  var ua = navigator.userAgent || '';
  var ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var safari = /safari/i.test(ua) && !/crios|fxios|edgios|chrome/i.test(ua);
  if (ios && safari) setTimeout(function () { show('لإضافة زاد المعلم للشاشة الرئيسية: اضغط زر المشاركة ثم اختر إضافة إلى الشاشة الرئيسية.', false); }, 5000);
})();
