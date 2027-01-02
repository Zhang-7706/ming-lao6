/* Phone browsers keep a mobile user agent unless the user turns on desktop site.
   This sets the same 980px desktop layout Chrome uses, then scales it to the screen. */
(function () {
  var ua = navigator.userAgent || '';
  var phone = /iPhone|iPod|Windows Phone/i.test(ua)
    || (/Android/i.test(ua) && /Mobile/i.test(ua))
    || (/HarmonyOS/i.test(ua) && /Mobile|Phone/i.test(ua))
    || (/MicroMessenger/i.test(ua) && /Mobile|Android|iPhone|HarmonyOS/i.test(ua));
  if (!phone) return;

  window.__lmForceDesktop = true;
  document.documentElement.setAttribute('data-force-desktop', '1');

  var meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'viewport');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', 'width=980, viewport-fit=cover');
})();
