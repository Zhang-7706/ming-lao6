/* Try to start the default song on open. WeChat and many phone browsers block
   sound until their bridge is ready or the page is touched, while Chrome often allows it. */
(function () {
  if (window.__lmBgmAutostart) return;
  window.__lmBgmAutostart = true;

  var started = false;
  var hint = null;

  function bgm() {
    return document.getElementById('defaultBgm');
  }

  function hideHint() {
    if (hint && hint.parentNode) hint.parentNode.removeChild(hint);
    hint = null;
  }

  function showHint() {
    var a = bgm();
    if (hint || started || !a || !a.paused) return;
    hint = document.createElement('button');
    hint.type = 'button';
    hint.id = 'lmBgmHint';
    hint.textContent = '轻触屏幕开启音乐';
    hint.setAttribute('style', [
      'position:fixed',
      'left:50%',
      'bottom:calc(18px + env(safe-area-inset-bottom, 0px))',
      'transform:translateX(-50%)',
      'z-index:1200',
      'padding:10px 16px',
      'border-radius:999px',
      'border:1px solid rgba(255,255,255,0.28)',
      'background:rgba(12,16,28,0.88)',
      'color:#fff',
      'font-size:14px',
      'letter-spacing:0.02em',
      'box-shadow:0 8px 24px rgba(0,0,0,0.35)'
    ].join(';'));
    hint.addEventListener('click', function (e) {
      e.preventDefault();
      tryPlay();
    });
    document.body.appendChild(hint);
  }

  function tryPlay() {
    var a = bgm();
    if (!a || started || window.__lmBgmUserPaused) return;
    if (!a.paused) {
      started = true;
      hideHint();
      return;
    }
    a.muted = false;
    var p = null;
    try { p = a.play(); } catch (err) { showHint(); return; }
    if (p && typeof p.then === 'function') {
      p.then(function () {
        started = true;
        hideHint();
      }).catch(function () {
        showHint();
      });
    }
  }

  function wechatKick() {
    try {
      if (window.WeixinJSBridge && typeof window.WeixinJSBridge.invoke === 'function') {
        window.WeixinJSBridge.invoke('getNetworkType', {}, function () { tryPlay(); });
        return;
      }
    } catch (err) {}
    tryPlay();
  }

  function onGesture() {
    if (started || window.__lmBgmUserPaused) return;
    tryPlay();
  }

  function boot() {
    var a = bgm();
    if (!a) return;
    a.setAttribute('playsinline', '');
    a.setAttribute('webkit-playsinline', 'true');
    a.loop = true;
    a.addEventListener('play', function () {
      started = true;
      hideHint();
    });
    tryPlay();
    if (/MicroMessenger/i.test(navigator.userAgent || '')) {
      if (window.WeixinJSBridge) wechatKick();
      else document.addEventListener('WeixinJSBridgeReady', wechatKick, false);
    }
    [350, 1000, 2200].forEach(function (ms) { setTimeout(tryPlay, ms); });
    window.addEventListener('pageshow', tryPlay);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) tryPlay();
    });
    ['touchend', 'pointerup', 'click'].forEach(function (ev) {
      document.addEventListener(ev, onGesture, true);
    });
    setTimeout(function () {
      if (!started && a.paused) showHint();
    }, 1400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
