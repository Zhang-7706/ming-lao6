/*! gesture-control.js v1 — Full-Power Air Gesture Control (Rules Modal Gate + Glowing 21-Keypoint HUD + 3D Cursor + 7 Single/Dual-Hand Gestures) */
(function () {
  if (window.__lmGesture && window.__lmGesture.version === 1) return;

  var HAND_CONNECTIONS = [
    [0,1],[1,2],[2,3],[3,4],
    [0,5],[5,6],[6,7],[7,8],
    [5,9],[9,10],[10,11],[11,12],
    [9,13],[13,14],[14,15],[15,16],
    [13,17],[17,18],[18,19],[19,20],
    [0,17]
  ];
  var FINGERTIPS = [4, 8, 12, 16, 20];

  var CDN_SOURCES = [
    { js: 'https://registry.npmmirror.com/@mediapipe/hands/0.4.1675469240/files/hands.js', base: 'https://registry.npmmirror.com/@mediapipe/hands/0.4.1675469240/files/' },
    { js: 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js', base: 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/' }
  ];

  var GESTURE_META = {
    none:  { icon: '👋', label: '等待手掌进入', col: '#7edcff', dwell: 0 },
    fist:  { icon: '✊', label: '握拳 · 全景聚合', col: '#6ce8ff', dwell: 380 },
    open:  { icon: '🖐', label: '五指张开 · 炸裂', col: '#ffae64', dwell: 380 },
    pinch: { icon: '🤏', label: '捏合 · 拖曳旋转', col: '#ffe074', dwell: 0 },
    point: { icon: '☝️', label: '食指 · 流体漩涡', col: '#7cffda', dwell: 450 },
    peace: { icon: '✌️', label: '比耶 · 立体织心', col: '#ff8cc6', dwell: 480 },
    dual:  { icon: '🤲', label: '双手 · 缩放倾转', col: '#b69cff', dwell: 0 },
  };

  function injectStyles() {
    if (document.getElementById('lmGestStyle')) return;
    var s = document.createElement('style');
    s.id = 'lmGestStyle';
    s.textContent = [
      /* Rules & Permission Gate Modal */
      '#lmGestBackdrop{position:fixed;inset:0;z-index:2050;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(3,5,14,0.78);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;}',
      '#lmGestBackdrop.open{display:flex;}',
      '.lmg-card{width:min(450px,calc(100vw - 26px));max-height:calc(100dvh - 30px);overflow-y:auto;padding:20px;border-radius:22px;background:rgba(10,15,29,0.95);border:1px solid rgba(110,220,255,0.38);box-shadow:0 24px 64px rgba(0,0,0,0.76);color:#f2f7ff;}',
      '.lmg-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px;}',
      '.lmg-head h3{margin:0;font-size:16.5px;font-weight:700;letter-spacing:0.3px;}',
      '.lmg-close{border:0;background:rgba(255,255,255,0.09);color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:13px;flex-shrink:0;}',
      '.lmg-sub{font-size:11.5px;color:rgba(205,222,246,0.78);line-height:1.5;margin:0 0 13px;}',
      '.lmg-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-bottom:13px;}',
      '.lmg-item{display:flex;align-items:center;gap:9px;padding:9px 10px;border-radius:13px;background:rgba(255,255,255,0.045);border:1px solid rgba(150,210,255,0.16);}',
      '.lmg-item.wide{grid-column:span 2;}',
      '.lmg-ico{width:32px;height:32px;border-radius:10px;background:rgba(92,208,255,0.14);border:1px solid rgba(126,220,255,0.28);display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0;}',
      '.lmg-txt{min-width:0;display:flex;flex-direction:column;gap:1px;}',
      '.lmg-name{font-size:12px;font-weight:650;color:#fff;line-height:1.25;}',
      '.lmg-desc{font-size:10.5px;color:rgba(198,218,244,0.76);line-height:1.3;}',
      '.lmg-tip{padding:8px 11px;border-radius:11px;background:rgba(255,212,118,0.10);border:1px solid rgba(255,214,126,0.28);font-size:10.8px;color:#ffe6ad;line-height:1.48;margin-bottom:14px;}',
      '.lmg-actions{display:flex;gap:8px;}',
      '.lmg-cancel{flex:0 0 auto;padding:10px 16px;border-radius:999px;border:1px solid rgba(255,255,255,0.20);background:rgba(255,255,255,0.07);color:#eef4ff;font-size:12.5px;cursor:pointer;touch-action:manipulation;}',
      '.lmg-go{flex:1 1 auto;padding:10px 16px;border-radius:999px;border:1px solid rgba(110,230,255,0.82);background:linear-gradient(135deg,rgba(26,158,255,0.86),rgba(66,224,200,0.82));color:#fff;font-size:13px;font-weight:700;cursor:pointer;letter-spacing:0.3px;box-shadow:0 6px 22px rgba(42,188,255,0.34);touch-action:manipulation;}',
      '.lmg-go:active,.lmg-cancel:active{transform:scale(0.97);}',
      '@media(max-width:440px){.lmg-grid{grid-template-columns:1fr;}.lmg-item.wide{grid-column:span 1;}.lmg-card{padding:16px;}}',
      /* Mini Glowing Skeleton HUD */
      '#lmGestHud{position:fixed;right:14px;bottom:calc(168px + env(safe-area-inset-bottom,0px));z-index:1750;width:196px;border-radius:16px;overflow:hidden;display:none;background:rgba(6,12,24,0.84);border:1px solid rgba(110,224,255,0.44);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 12px 34px rgba(0,0,0,0.58);color:#eaf6ff;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;touch-action:none;}',
      '#lmGestHud.active{display:block;}',
      '#lmGestHud.collapsed .lmg-body{display:none;}',
      '#lmGestHud.collapsed{width:auto;}',
      '.lmg-hud-top{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;background:rgba(12,24,44,0.82);border-bottom:1px solid rgba(110,224,255,0.20);cursor:move;font-size:10.5px;}',
      '.lmg-hud-title{display:flex;align-items:center;gap:4px;white-space:nowrap;font-weight:600;}',
      '.lmg-hud-dot{width:6px;height:6px;border-radius:50%;background:#3ef2ff;box-shadow:0 0 8px #3ef2ff;}',
      '.lmg-hud-btns{display:flex;align-items:center;gap:3px;}',
      '.lmg-hbtn{border:0;background:rgba(255,255,255,0.10);color:#eaf6ff;width:20px;height:20px;border-radius:6px;font-size:10.5px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;}',
      '.lmg-hbtn:hover{background:rgba(110,220,255,0.26);}',
      '.lmg-body{position:relative;width:100%;aspect-ratio:4/3;background:#040812;}',
      '#lmGestCanvas{width:100%;height:100%;display:block;}',
      '.lmg-badge{position:absolute;left:6px;right:6px;bottom:6px;padding:3px 7px;border-radius:999px;background:rgba(4,10,22,0.78);border:1px solid rgba(110,224,255,0.34);font-size:10px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#d6f4ff;}',
      '@media(max-width:720px){#lmGestHud{right:10px;bottom:calc(184px + env(safe-area-inset-bottom,0px));width:146px;}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  var ctx = null; // host bridge supplied by index.html mount()
  var state = {
    active: false,
    loading: false,
    detector: null,
    stream: null,
    cdnBase: CDN_SOURCES[0].base,
    sending: false,
    rafId: 0,
    lastDiscrete: 'none',
    dwellKey: 'none',
    dwellStart: 0,
    cooldownUntil: 0,
    pinching: false,
    lastPinchX: 0,
    lastPinchY: 0,
    lastDualDist: 0,
    lastDualAng: 0,
    swipeHist: [],
    lastSwipeAt: 0,
    cursorSprite: null,
    cursorMat: null,
    modalOpen: false,
    hudCollapsed: false,
  };

  function dist2(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function buildRulesModal() {
    injectStyles();
    if (document.getElementById('lmGestBackdrop')) return;
    var bd = document.createElement('div');
    bd.id = 'lmGestBackdrop';
    bd.innerHTML = [
      '<div class="lmg-card" role="dialog" aria-modal="true" aria-label="隔空手势控制规则">',
      '  <div class="lmg-head"><h3>👋 隔空手势控 · 使用规则</h3><button class="lmg-close" id="lmGestCloseBtn" type="button">✕</button></div>',
      '  <p class="lmg-sub">开启前置摄像头 AI 骨骼追踪（本地实时处理，绝不上传任何画面）。请先了解手势规则，点击下方「继续并开启」后再授权摄像头。</p>',
      '  <div class="lmg-grid">',
      '    <div class="lmg-item"><div class="lmg-ico">✊</div><div class="lmg-txt"><span class="lmg-name">握拳停留</span><span class="lmg-desc">全景聚合复原</span></div></div>',
      '    <div class="lmg-item"><div class="lmg-ico">🖐</div><div class="lmg-txt"><span class="lmg-name">五指张开</span><span class="lmg-desc">无损向心炸裂</span></div></div>',
      '    <div class="lmg-item"><div class="lmg-ico">🤏</div><div class="lmg-txt"><span class="lmg-name">拇指食指捏合</span><span class="lmg-desc">捏住粒子拖曳旋转</span></div></div>',
      '    <div class="lmg-item"><div class="lmg-ico">☝️</div><div class="lmg-txt"><span class="lmg-name">单伸食指</span><span class="lmg-desc">切换漩涡·星尘笔</span></div></div>',
      '    <div class="lmg-item"><div class="lmg-ico">✌️</div><div class="lmg-txt"><span class="lmg-name">比耶（V 字）</span><span class="lmg-desc">切换照片立体织心</span></div></div>',
      '    <div class="lmg-item"><div class="lmg-ico">👋</div><div class="lmg-txt"><span class="lmg-name">快速左右挥手</span><span class="lmg-desc">切换上一 / 下一特效</span></div></div>',
      '    <div class="lmg-item wide"><div class="lmg-ico">🤲</div><div class="lmg-txt"><span class="lmg-name">双手开合与倾转（支持双手机位）</span><span class="lmg-desc">双手拉开放大宇宙、合拢缩小，双手高低差可微倾旋转整个星海</span></div></div>',
      '  </div>',
      '  <div class="lmg-tip">💡 最佳实践：手掌距镜头约 <b>40–70 cm</b>、光线充足效果最佳；离散手势带<b>蓄力圆环与冷却防抖</b>，不怕手抖误触；开启后右下角将显示迷你发光骨骼小窗（可拖动/折叠/随时关闭）。</div>',
      '  <div class="lmg-actions">',
      '    <button class="lmg-cancel" id="lmGestCancelBtn" type="button">取消</button>',
      '    <button class="lmg-go" id="lmGestContinueBtn" type="button">▶ 继续并开启摄像头</button>',
      '  </div>',
      '</div>'
    ].join('');
    document.body.appendChild(bd);

    function closeModal() { bd.classList.remove('open'); state.modalOpen = false; }
    bd.addEventListener('click', function (e) { if (e.target === bd) closeModal(); });
    bd.querySelector('#lmGestCloseBtn').addEventListener('click', closeModal);
    bd.querySelector('#lmGestCancelBtn').addEventListener('click', closeModal);
    bd.querySelector('#lmGestContinueBtn').addEventListener('click', function () {
      closeModal();
      if (!state.active && !state.loading) startTracking();
    });
  }

  function buildHud() {
    injectStyles();
    if (document.getElementById('lmGestHud')) return;
    var hud = document.createElement('div');
    hud.id = 'lmGestHud';
    hud.innerHTML = [
      '<div class="lmg-hud-top" id="lmGestDragBar">',
      '  <span class="lmg-hud-title"><span class="lmg-hud-dot"></span>手势骨骼</span>',
      '  <span class="lmg-hud-btns">',
      '    <button class="lmg-hbtn" id="lmGestHelpBtn" type="button" title="查看手势规则">?</button>',
      '    <button class="lmg-hbtn" id="lmGestMinBtn" type="button" title="折叠/展开">—</button>',
      '    <button class="lmg-hbtn" id="lmGestStopHudBtn" type="button" title="关闭手势">✕</button>',
      '  </span>',
      '</div>',
      '<div class="lmg-body">',
      '  <canvas id="lmGestCanvas" width="240" height="180"></canvas>',
      '  <div class="lmg-badge" id="lmGestBadge">👋 等待手掌进入</div>',
      '</div>'
    ].join('');
    document.body.appendChild(hud);

    hud.querySelector('#lmGestHelpBtn').addEventListener('click', function (e) {
      e.stopPropagation();
      openRulesModal(true);
    });
    hud.querySelector('#lmGestMinBtn').addEventListener('click', function (e) {
      e.stopPropagation();
      state.hudCollapsed = !state.hudCollapsed;
      hud.classList.toggle('collapsed', state.hudCollapsed);
      e.currentTarget.textContent = state.hudCollapsed ? '□' : '—';
    });
    hud.querySelector('#lmGestStopHudBtn').addEventListener('click', function (e) {
      e.stopPropagation();
      stopTracking();
    });

    // Smooth draggable mini HUD window
    var bar = hud.querySelector('#lmGestDragBar');
    var dragging = false, sx = 0, sy = 0, startL = 0, startT = 0;
    bar.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      dragging = true;
      var r = hud.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; startL = r.left; startT = r.top;
      hud.style.right = 'auto'; hud.style.bottom = 'auto';
      hud.style.left = startL + 'px'; hud.style.top = startT + 'px';
      try { bar.setPointerCapture(e.pointerId); } catch (err) {}
    });
    bar.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var nx = Math.max(6, Math.min(window.innerWidth - hud.offsetWidth - 6, startL + (e.clientX - sx)));
      var ny = Math.max(6, Math.min(window.innerHeight - hud.offsetHeight - 6, startT + (e.clientY - sy)));
      hud.style.left = nx + 'px'; hud.style.top = ny + 'px';
    });
    bar.addEventListener('pointerup', function () { dragging = false; });
    bar.addEventListener('pointercancel', function () { dragging = false; });
  }

  function openRulesModal(readOnlyMode) {
    buildRulesModal();
    var goBtn = document.getElementById('lmGestContinueBtn');
    var cancelBtn = document.getElementById('lmGestCancelBtn');
    if (goBtn && cancelBtn) {
      if (readOnlyMode && state.active) {
        goBtn.textContent = '✓ 我知道了';
        goBtn.onclick = function () { document.getElementById('lmGestBackdrop').classList.remove('open'); state.modalOpen = false; };
        cancelBtn.style.display = 'none';
      } else {
        goBtn.textContent = '▶ 继续并开启摄像头';
        goBtn.onclick = null;
        cancelBtn.style.display = '';
      }
    }
    state.modalOpen = true;
    document.getElementById('lmGestBackdrop').classList.add('open');
  }

  function ensure3DCursor() {
    if (state.cursorSprite || !ctx || !ctx.THREE || !ctx.scene) return;
    var THREE = ctx.THREE;
    var c = document.createElement('canvas'); c.width = 96; c.height = 96;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(48, 48, 2, 48, 48, 46);
    rg.addColorStop(0.0, 'rgba(255,255,255,1.0)');
    rg.addColorStop(0.22, 'rgba(130,232,255,0.92)');
    rg.addColorStop(0.55, 'rgba(60,175,255,0.34)');
    rg.addColorStop(1.0, 'rgba(40,120,255,0.0)');
    g.fillStyle = rg; g.fillRect(0, 0, 96, 96);
    var tex = new THREE.CanvasTexture(c);
    state.cursorMat = new THREE.SpriteMaterial({
      map: tex, color: 0x7ee6ff, transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false
    });
    state.cursorSprite = new THREE.Sprite(state.cursorMat);
    state.cursorSprite.scale.set(38, 38, 1);
    state.cursorSprite.visible = false;
    state.cursorSprite.renderOrder = 999;
    ctx.scene.add(state.cursorSprite);
  }

  function update3DCursor(ndcX, ndcY, visible, hexColor, scaleMul) {
    if (!ctx || !ctx.camera || !ctx.THREE) return;
    ensure3DCursor();
    if (!state.cursorSprite) return;
    if (!visible) { state.cursorSprite.visible = false; return; }
    var THREE = ctx.THREE;
    var p = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(ctx.camera);
    var dir = p.sub(ctx.camera.position).normalize();
    var t = Math.abs(dir.z) > 0.001 ? (-ctx.camera.position.z / dir.z) : 400;
    if (t < 40 || t > 1800) t = 400;
    state.cursorSprite.position.copy(ctx.camera.position).addScaledVector(dir, t);
    state.cursorMat.color.setHex(hexColor || 0x7ee6ff);
    var s = 34 * (scaleMul || 1.0);
    state.cursorSprite.scale.set(s, s, 1);
    state.cursorSprite.visible = true;
  }

  function loadHandsScript(idx, onOk, onFail) {
    if (typeof window.Hands === 'function') { onOk(); return; }
    if (idx >= CDN_SOURCES.length) { onFail(); return; }
    var src = CDN_SOURCES[idx];
    var s = document.createElement('script');
    s.src = src.js;
    s.async = true;
    s.crossOrigin = 'anonymous';
    var done = false;
    var timer = setTimeout(function () {
      if (done) return; done = true; s.remove(); loadHandsScript(idx + 1, onOk, onFail);
    }, 9000);
    s.onload = function () {
      if (done) return; done = true; clearTimeout(timer);
      if (typeof window.Hands === 'function') {
        state.cdnBase = src.base;
        onOk();
      } else {
        loadHandsScript(idx + 1, onOk, onFail);
      }
    };
    s.onerror = function () {
      if (done) return; done = true; clearTimeout(timer); s.remove();
      loadHandsScript(idx + 1, onOk, onFail);
    };
    document.head.appendChild(s);
  }

  function setBtnUi(text, active) {
    var btn = document.getElementById('gestureToggleBtn');
    if (!btn) return;
    btn.innerText = text;
    btn.classList.toggle('active-toggle', !!active);
  }

  function stopTracking() {
    state.active = false;
    state.loading = false;
    state.sending = false;
    state.pinching = false;
    state.lastDualDist = 0;
    state.dwellKey = 'none';
    state.swipeHist = [];
    cancelAnimationFrame(state.rafId);
    if (ctx && ctx.params) ctx.params.isTouching = false;
    update3DCursor(0, 0, false);
    if (state.stream) {
      try { state.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      state.stream = null;
    }
    var videoEl = document.getElementById('webcam');
    if (videoEl) videoEl.srcObject = null;
    var hud = document.getElementById('lmGestHud');
    if (hud) hud.classList.remove('active');
    setBtnUi('👋 手势控', false);
    if (ctx && ctx.notify) ctx.notify('已关闭隔空手势追踪');
  }

  async function startTracking() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (ctx && ctx.notify) ctx.notify('当前环境未开放摄像头权限（需 HTTPS 或独立浏览器打开）');
      return;
    }
    state.loading = true;
    setBtnUi('⏳ 加载模型...', false);
    if (ctx && ctx.notify) ctx.notify('正在按需加载 AI 手势追踪模型（支持双源自动切换）...');

    loadHandsScript(0, async function () {
      try {
        var videoEl = document.getElementById('webcam');
        var mob = window.innerWidth < 768 || /android|iphone|ipad|mobile/i.test(navigator.userAgent || '');
        state.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: mob ? 360 : 480 }, height: { ideal: mob ? 270 : 360 } },
          audio: false
        });
        videoEl.srcObject = state.stream;
        await videoEl.play();

        if (!state.detector) {
          state.detector = new window.Hands({
            locateFile: function (file) { return state.cdnBase + file; }
          });
          state.detector.setOptions({
            maxNumHands: 2,
            modelComplexity: mob ? 0 : 1,
            minDetectionConfidence: 0.62,
            minTrackingConfidence: 0.58
          });
          state.detector.onResults(onResults);
        }

        buildHud();
        document.getElementById('lmGestHud').classList.add('active');
        state.active = true;
        state.loading = false;
        state.sending = false;
        state.pinching = false;
        state.lastDualDist = 0;
        state.dwellKey = 'none';
        setBtnUi('👋 手势开', true);
        if (ctx && ctx.notify) ctx.notify('✨ 隔空手势已就绪！可看右下角发光骨骼小窗');

        var pump = function () {
          if (!state.active) return;
          if (!state.sending && videoEl.readyState >= 2) {
            state.sending = true;
            Promise.resolve(state.detector.send({ image: videoEl }))
              .catch(function () {})
              .finally(function () { state.sending = false; });
          }
          state.rafId = requestAnimationFrame(pump);
        };
        state.rafId = requestAnimationFrame(pump);
      } catch (err) {
        state.loading = false;
        stopTracking();
        var msg = (err && err.name === 'NotAllowedError')
          ? '摄像头权限被拒绝，请在浏览器地址栏允许访问摄像头'
          : '无法开启摄像头（可能被其他程序占用或当前环境限制）';
        if (ctx && ctx.notify) ctx.notify(msg);
      }
    }, function () {
      state.loading = false;
      setBtnUi('👋 手势控', false);
      if (ctx && ctx.notify) ctx.notify('手势模型加载超时，请检查网络或直接使用触屏交互');
    });
  }

  function classifySingleHand(lm) {
    var wrist = lm[0];
    var palmSize = Math.max(0.06, dist2(wrist, lm[9]));
    function isExt(tip, pip) {
      return dist2(wrist, lm[tip]) > dist2(wrist, lm[pip]) * 1.14;
    }
    var idx = isExt(8, 6);
    var mid = isExt(12, 10);
    var ring = isExt(16, 14);
    var pinky = isExt(20, 18);
    var extCount = (idx ? 1 : 0) + (mid ? 1 : 0) + (ring ? 1 : 0) + (pinky ? 1 : 0);
    var pinchRatio = dist2(lm[4], lm[8]) / palmSize;

    // Hysteresis pinch detection
    if (pinchRatio < (state.pinching ? 0.50 : 0.35)) {
      return { key: 'pinch', pinchRatio: pinchRatio, palmSize: palmSize };
    }
    if (extCount === 0) return { key: 'fist', pinchRatio: pinchRatio, palmSize: palmSize };
    if (extCount >= 4) return { key: 'open', pinchRatio: pinchRatio, palmSize: palmSize };
    if (idx && !mid && !ring && !pinky) return { key: 'point', pinchRatio: pinchRatio, palmSize: palmSize };
    if (idx && mid && !ring && !pinky) return { key: 'peace', pinchRatio: pinchRatio, palmSize: palmSize };
    return { key: 'none', pinchRatio: pinchRatio, palmSize: palmSize };
  }

  function drawHud(results, badgeText, dwellProgress, accentCol) {
    var c = document.getElementById('lmGestCanvas');
    var b = document.getElementById('lmGestBadge');
    if (b) b.textContent = badgeText;
    if (!c) return;
    var g = c.getContext('2d');
    var w = c.width, h = c.height;
    var videoEl = document.getElementById('webcam');

    g.save();
    g.clearRect(0, 0, w, h);
    // Mirrored dimmed camera feed
    if (videoEl && videoEl.readyState >= 2) {
      g.translate(w, 0);
      g.scale(-1, 1);
      g.drawImage(videoEl, 0, 0, w, h);
      g.setTransform(1, 0, 0, 1, 0, 0);
    }
    g.fillStyle = 'rgba(6, 14, 28, 0.52)';
    g.fillRect(0, 0, w, h);

    var hands = results && results.multiHandLandmarks ? results.multiHandLandmarks : [];
    for (var hi = 0; hi < hands.length; hi++) {
      var lm = hands[hi];
      // Ice-blue glowing skeleton bones
      g.lineWidth = 2.0;
      g.strokeStyle = accentCol || '#6ee2ff';
      g.shadowColor = accentCol || '#6ee2ff';
      g.shadowBlur = 7;
      g.beginPath();
      for (var ci = 0; ci < HAND_CONNECTIONS.length; ci++) {
        var pair = HAND_CONNECTIONS[ci];
        var a = lm[pair[0]], e = lm[pair[1]];
        g.moveTo((1 - a.x) * w, a.y * h);
        g.lineTo((1 - e.x) * w, e.y * h);
      }
      g.stroke();

      // Glowing joints + fingertips
      g.shadowBlur = 9;
      for (var pi = 0; pi < lm.length; pi++) {
        var isTip = FINGERTIPS.indexOf(pi) !== -1;
        g.fillStyle = isTip ? '#ffffff' : (accentCol || '#8ce8ff');
        g.beginPath();
        g.arc((1 - lm[pi].x) * w, lm[pi].y * h, isTip ? 3.2 : 1.9, 0, Math.PI * 2);
        g.fill();
      }

      // Gold pinch halo ring when thumb+index pinch
      if (state.pinching && hi === 0) {
        var mx = (1 - (lm[4].x + lm[8].x) * 0.5) * w;
        var my = ((lm[4].y + lm[8].y) * 0.5) * h;
        g.strokeStyle = '#ffe074';
        g.lineWidth = 2.2;
        g.beginPath(); g.arc(mx, my, 12, 0, Math.PI * 2); g.stroke();
      }
    }

    // Circular dwell-to-trigger progress ring (top-right corner)
    if (dwellProgress > 0.02) {
      g.shadowBlur = 0;
      g.lineWidth = 3.0;
      g.strokeStyle = 'rgba(255,255,255,0.16)';
      g.beginPath(); g.arc(w - 18, 18, 10, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = accentCol || '#6ee2ff';
      g.beginPath();
      g.arc(w - 18, 18, 10, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * Math.min(1, dwellProgress));
      g.stroke();
    }
    g.restore();
  }

  function onResults(results) {
    if (!state.active || !ctx) return;
    // Pause particle gesture driving cleanly when viewing 3D Album, 1:1 Landmark, or Fusion Workshop overlay!
    if (window.__lmFusionActive || (ctx.params && (ctx.params.mode === 'album' || ctx.params.mode === 'landmark'))) {
      state.pinching = false;
      state.lastDualDist = 0;
      state.dwellKey = 'none';
      state.swipeHist = [];
      update3DCursor(0, 0, false);
      drawHud(results, '⏸ 切回粒子舞台恢复手势', 0, '#9cb8d8');
      return;
    }
    var now = performance.now();
    var hands = results && results.multiHandLandmarks ? results.multiHandLandmarks : [];

    if (hands.length === 0) {
      state.pinching = false;
      state.lastDualDist = 0;
      state.dwellKey = 'none';
      state.swipeHist = [];
      ctx.params.isTouching = false;
      update3DCursor(0, 0, false);
      drawHud(results, '👋 等待手掌进入', 0, '#7edcff');
      return;
    }

    // ===== Dual-Hand Zoom & Gentle Tilt =====
    if (hands.length >= 2) {
      state.pinching = false;
      state.dwellKey = 'none';
      state.swipeHist = [];
      var p0 = hands[0][9], p1 = hands[1][9];
      var d = dist2(p0, p1);
      var ang = Math.atan2(p1.y - p0.y, (1 - p1.x) - (1 - p0.x));
      if (state.lastDualDist > 0.02 && ctx.camera) {
        var dd = d - state.lastDualDist;
        ctx.camera.position.z = Math.max(240, Math.min(1350, ctx.camera.position.z - dd * 920));
        var pts = ctx.getParticles ? ctx.getParticles() : null;
        if (pts && Math.abs(ang - state.lastDualAng) < 0.35) {
          pts.rotation.z = Math.max(-0.45, Math.min(0.45, pts.rotation.z + (ang - state.lastDualAng) * 0.5));
        }
      }
      state.lastDualDist = d;
      state.lastDualAng = ang;
      var cx = (1 - (p0.x + p1.x) * 0.5) * 2 - 1;
      var cy = -(((p0.y + p1.y) * 0.5) * 2 - 1);
      ctx.params.touchNDCX = cx; ctx.params.touchNDCY = cy; ctx.params.isTouching = true;
      update3DCursor(cx, cy, true, 0xb69cff, 1.35);
      drawHud(results, '🤲 双手 · 缩放倾转', 0, '#b69cff');
      return;
    }

    // ===== Single-Hand Tracking =====
    state.lastDualDist = 0;
    var lm = hands[0];
    var cls = classifySingleHand(lm);
    var meta = GESTURE_META[cls.key] || GESTURE_META.none;

    // Cursor follows index tip when pointing, midpoint when pinching, palm center otherwise
    var trackPt = cls.key === 'point'
      ? lm[8]
      : (cls.key === 'pinch' ? { x: (lm[4].x + lm[8].x) * 0.5, y: (lm[4].y + lm[8].y) * 0.5 } : lm[9]);
    var ndcX = (1 - trackPt.x) * 2 - 1;
    var ndcY = -(trackPt.y * 2 - 1);
    ctx.params.touchNDCX = ndcX;
    ctx.params.touchNDCY = ndcY;
    ctx.params.isTouching = true;

    // Smooth 3D energy orb cursor color by gesture
    var orbHex = cls.key === 'pinch' ? 0xffe074 : (cls.key === 'peace' ? 0xff8cc6 : (cls.key === 'open' ? 0xffae64 : 0x7ee6ff));
    update3DCursor(ndcX, ndcY, true, orbHex, cls.key === 'pinch' ? 1.25 : 1.0);

    // Pinch drag -> smoothly rotate entire 3D particle sculpture!
    if (cls.key === 'pinch') {
      state.dwellKey = 'none';
      state.swipeHist = [];
      var mx = 1 - trackPt.x, my = trackPt.y;
      if (!state.pinching) {
        state.pinching = true;
        state.lastPinchX = mx;
        state.lastPinchY = my;
      } else {
        var ptsMesh = ctx.getParticles ? ctx.getParticles() : null;
        if (ptsMesh) {
          ptsMesh.rotation.y += (mx - state.lastPinchX) * 4.2;
          ptsMesh.rotation.x = Math.max(-1.1, Math.min(1.1, ptsMesh.rotation.x + (my - state.lastPinchY) * 2.6));
        }
        state.lastPinchX = mx;
        state.lastPinchY = my;
      }
      drawHud(results, meta.icon + ' ' + meta.label, 0, meta.col);
      return;
    }
    state.pinching = false;

    // Fast horizontal palm swipe -> prev / next particle module!
    var px = 1 - lm[9].x, py = lm[9].y;
    state.swipeHist.push({ t: now, x: px, y: py });
    while (state.swipeHist.length && now - state.swipeHist[0].t > 240) state.swipeHist.shift();
    if (now > state.lastSwipeAt + 880 && state.swipeHist.length >= 3) {
      var oldest = state.swipeHist[0];
      var sdx = px - oldest.x, sdy = py - oldest.y;
      if (Math.abs(sdx) > 0.17 && Math.abs(sdy) < 0.11) {
        state.lastSwipeAt = now;
        state.cooldownUntil = now + 700;
        state.swipeHist = [];
        state.dwellKey = 'none';
        if (sdx > 0) {
          if (ctx.nextModule) ctx.nextModule();
          drawHud(results, '👋 右挥 · 下一特效', 1, '#7cffda');
        } else {
          if (ctx.prevModule) ctx.prevModule();
          drawHud(results, '👋 左挥 · 上一特效', 1, '#7cffda');
        }
        return;
      }
    }

    // Discrete dwell-to-trigger state machine (zero jitter misfires!)
    var dwellProg = 0;
    if (meta.dwell > 0 && now >= state.cooldownUntil) {
      if (state.dwellKey !== cls.key) {
        state.dwellKey = cls.key;
        state.dwellStart = now;
      }
      dwellProg = (now - state.dwellStart) / meta.dwell;
      if (dwellProg >= 1.0 && state.lastDiscrete !== cls.key) {
        state.lastDiscrete = cls.key;
        state.cooldownUntil = now + 850;
        state.dwellKey = 'none';
        if (cls.key === 'fist' && ctx.switchModule) {
          ctx.switchModule('aggregate');
          if (ctx.notify) ctx.notify('✊ 手势：全景聚合复原！');
        } else if (cls.key === 'open' && ctx.switchModule) {
          ctx.switchModule('explode');
          if (ctx.notify) ctx.notify('🖐 手势：无损向心炸裂！');
        } else if (cls.key === 'point' && ctx.switchModule) {
          ctx.switchModule('vortex');
          if (ctx.notify) ctx.notify('☝️ 手势：流体漩涡 · 星尘引力笔！');
        } else if (cls.key === 'peace' && ctx.switchModule) {
          ctx.switchModule('heart');
          if (ctx.notify) ctx.notify('✌️ 手势：照片立体织心！');
        }
      } else if (dwellProg >= 1.0) {
        dwellProg = 1.0;
      }
    } else if (cls.key === 'none') {
      state.dwellKey = 'none';
    }

    drawHud(results, meta.icon + ' ' + meta.label, dwellProg, meta.col);
  }

  function handleToggleClick() {
    if (state.active || state.loading) {
      stopTracking();
    } else {
      openRulesModal(false);
    }
  }

  window.__lmGesture = {
    version: 1,
    mount: function (bridge) {
      ctx = bridge;
      buildRulesModal();
    },
    toggle: handleToggleClick,
    isActive: function () { return state.active; },
    stop: stopTracking,
  };
})();
