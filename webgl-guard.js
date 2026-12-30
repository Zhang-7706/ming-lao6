/*! webgl-guard.js — Lightweight WebGL context-loss guard across all Three.js pages */
(function () {
  if (window.__lmWebGLGuardInstalled) return;
  window.__lmWebGLGuardInstalled = true;

  var toastEl = null;
  function ensureToast() {
    if (toastEl) return toastEl;
    var d = document.createElement('div');
    d.id = 'lmWebglToast';
    d.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:99999',
      'display:none', 'align-items:center', 'justify-content:center',
      'background:rgba(4,6,14,0.82)', 'backdrop-filter:blur(16px)',
      '-webkit-backdrop-filter:blur(16px)',
      'color:#f3f7ff', 'text-align:center', 'padding:24px',
      'font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif'
    ].join(';');
    d.innerHTML =
      '<div style="max-width:340px;padding:24px 22px;border-radius:20px;' +
      'background:rgba(16,20,34,0.92);border:1px solid rgba(150,210,255,0.34);' +
      'box-shadow:0 18px 48px rgba(0,0,0,0.68);">' +
      '<div style="font-size:28px;margin-bottom:8px;">✨</div>' +
      '<div style="font-size:15px;font-weight:600;margin-bottom:6px;">画面渲染上下文已临时暂停</div>' +
      '<div style="font-size:12px;color:rgba(210,224,244,0.78);line-height:1.55;margin-bottom:14px;">' +
      '切后台或显存回收会触发系统暂停，音乐不受影响。等待自动恢复，或点击下方立即重载当前画面。</div>' +
      '<button id="lmWebglReloadBtn" style="padding:9px 20px;border-radius:999px;' +
      'border:1px solid rgba(142,226,255,0.72);background:rgba(56,168,255,0.28);' +
      'color:#fff;font-size:13px;font-weight:600;cursor:pointer;">立即恢复画面</button></div>';
    document.body.appendChild(d);
    var btn = d.querySelector('#lmWebglReloadBtn');
    if (btn) btn.addEventListener('click', function () { window.location.reload(); });
    toastEl = d;
    return d;
  }

  function bindCanvas(cv) {
    if (!cv || cv.__lmGuardBound) return;
    cv.__lmGuardBound = true;
    cv.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      var el = ensureToast();
      if (el) el.style.display = 'flex';
    }, false);
    cv.addEventListener('webglcontextrestored', function () {
      if (toastEl) toastEl.style.display = 'none';
    }, false);
  }

  function scanAll() {
    var list = document.querySelectorAll('canvas');
    for (var i = 0; i < list.length; i++) bindCanvas(list[i]);
  }

  var origGetCtx = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type) {
    var ctx = origGetCtx.apply(this, arguments);
    if (ctx && typeof type === 'string' && type.indexOf('webgl') !== -1) {
      bindCanvas(this);
    }
    return ctx;
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scanAll);
  } else {
    scanAll();
  }
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(scanAll).observe(document.documentElement, { childList: true, subtree: true });
  }
})();
