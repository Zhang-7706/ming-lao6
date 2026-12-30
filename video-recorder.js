/*! video-recorder.js — Client-side 15s 9:16 / 16:9 beat-synced canvas + audio recorder */
(function () {
  if (window.__lmRecorder) return;

  function pickMime() {
    var list = [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];
    if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
    for (var i = 0; i < list.length; i++) {
      try { if (MediaRecorder.isTypeSupported(list[i])) return list[i]; } catch (e) {}
    }
    return '';
  }

  function injectStyles() {
    if (document.getElementById('lmRecStyle')) return;
    var s = document.createElement('style');
    s.id = 'lmRecStyle';
    s.textContent = [
      '#lmRecBackdrop{position:fixed;inset:0;z-index:1800;display:none;align-items:center;justify-content:center;background:rgba(3,5,12,0.72);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);padding:16px;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;}',
      '#lmRecBackdrop.open{display:flex;}',
      '.lmrec-card{width:min(360px,calc(100vw - 32px));padding:20px;border-radius:20px;background:rgba(12,16,28,0.94);border:1px solid rgba(152,216,255,0.34);box-shadow:0 20px 56px rgba(0,0,0,0.68);color:#f3f7ff;}',
      '.lmrec-card h3{margin:0 0 6px;font-size:16px;font-weight:600;display:flex;align-items:center;justify-content:space-between;}',
      '.lmrec-sub{font-size:11.5px;color:rgba(205,220,242,0.75);margin:0 0 14px;line-height:1.5;}',
      '.lmrec-row{display:flex;gap:8px;margin-bottom:12px;}',
      '.lmrec-opt{flex:1;padding:10px 8px;border-radius:12px;border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.05);color:#eaf2ff;font-size:12px;cursor:pointer;text-align:center;transition:all 0.16s;}',
      '.lmrec-opt.active{background:linear-gradient(135deg,rgba(68,196,255,0.28),rgba(255,198,112,0.26));border-color:rgba(255,214,132,0.82);font-weight:600;}',
      '.lmrec-toggle{display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.10);font-size:12px;margin-bottom:12px;}',
      '.lmrec-input{width:100%;padding:8px 11px;border-radius:10px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.06);color:#fff;font-size:12.5px;outline:none;margin-bottom:14px;box-sizing:border-box;}',
      '.lmrec-go{width:100%;padding:11px;border-radius:999px;border:1px solid rgba(255,108,118,0.82);background:linear-gradient(135deg,rgba(235,58,74,0.85),rgba(255,126,72,0.85));color:#fff;font-size:13.5px;font-weight:600;cursor:pointer;letter-spacing:0.5px;}',
      '.lmrec-close{border:0;background:rgba(255,255,255,0.09);color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:13px;}',
      '#lmRecHud{position:fixed;top:calc(16px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:1850;display:none;align-items:center;gap:10px;padding:7px 14px;border-radius:999px;background:rgba(16,10,16,0.88);border:1px solid rgba(255,98,98,0.72);box-shadow:0 8px 26px rgba(0,0,0,0.55);color:#fff;font-size:12.5px;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;}',
      '#lmRecHud.active{display:flex;}',
      '.lmrec-dot{width:8px;height:8px;border-radius:50%;background:#ff4b4b;animation:lmRecBlink 1s ease-in-out infinite;}',
      '@keyframes lmRecBlink{0%,100%{opacity:1;}50%{opacity:0.25;}}',
      '.lmrec-stop{padding:4px 10px;border-radius:999px;border:1px solid rgba(255,255,255,0.34);background:rgba(255,255,255,0.14);color:#fff;font-size:11.5px;cursor:pointer;}',
      '.lmrec-vid{width:100%;max-height:54vh;border-radius:12px;background:#000;margin:8px 0 12px;}',
      '.lmrec-dl{display:block;width:100%;text-align:center;padding:10px;border-radius:999px;text-decoration:none;background:linear-gradient(135deg,rgba(48,209,88,0.85),rgba(36,168,142,0.85));color:#fff;font-size:13px;font-weight:600;box-sizing:border-box;}'
    ].join('\n');
    document.head.appendChild(s);
  }

  var state = {
    recording: false,
    aspect: '9:16',
    duration: 15,
    watermark: true,
    wmText: '2026 ZHANG ❤️ MING',
    recorder: null,
    chunks: [],
    rafId: 0,
    timerId: 0,
    startAt: 0,
    stream: null,
    audioDest: null,
    blobUrl: ''
  };

  function findSourceCanvas() {
    var preferred = document.getElementById('mainCanvas') || document.querySelector('canvas');
    if (preferred) return preferred;
    return null;
  }

  function getAudioBridgeBass() {
    try {
      var b = window.__lmAudioBridge || (window.parent && window.parent.__lmAudioBridge);
      return b && typeof b.bass === 'number' ? b.bass : 0;
    } catch (e) { return 0; }
  }

  function tryAttachAudioTrack(outStream) {
    try {
      var win = (window.parent && window.parent !== window && window.parent.__lmShell) ? window.parent : window;
      var audioEl = win.document.querySelector('audio#defaultBgm') || win.document.querySelector('audio');
      if (!audioEl || typeof audioEl.captureStream !== 'function' && typeof audioEl.mozCaptureStream !== 'function') {
        return false;
      }
      var cap = audioEl.captureStream ? audioEl.captureStream() : audioEl.mozCaptureStream();
      var tracks = cap && cap.getAudioTracks ? cap.getAudioTracks() : [];
      if (tracks.length > 0 && tracks[0].readyState === 'live') {
        outStream.addTrack(tracks[0]);
        return true;
      }
    } catch (e) {}
    return false;
  }

  function buildUi() {
    injectStyles();
    if (document.getElementById('lmRecBackdrop')) return;

    var bd = document.createElement('div');
    bd.id = 'lmRecBackdrop';
    bd.innerHTML = [
      '<div class="lmrec-card" id="lmRecConfig">',
      '  <h3><span>🎬 15 秒电影感录屏</span><button class="lmrec-close" id="lmRecCloseBtn">✕</button></h3>',
      '  <p class="lmrec-sub">纯本地合成高清画幅 + 鼓点微距律动 + 可选水印，支持抖音 / 小红书 / 朋友圈直发。</p>',
      '  <div class="lmrec-row">',
      '    <button class="lmrec-opt active" data-aspect="9:16">📱 9:16 竖屏<br><span style="font-size:10px;opacity:0.7;">1080×1920 抖音</span></button>',
      '    <button class="lmrec-opt" data-aspect="16:9">🖥️ 16:9 横屏<br><span style="font-size:10px;opacity:0.7;">1280×720 电脑</span></button>',
      '  </div>',
      '  <div class="lmrec-row">',
      '    <button class="lmrec-opt active" data-dur="15">15 秒</button>',
      '    <button class="lmrec-opt" data-dur="10">10 秒</button>',
      '    <button class="lmrec-opt" data-dur="30">30 秒</button>',
      '  </div>',
      '  <label class="lmrec-toggle"><span>极简角落水印</span><input type="checkbox" id="lmRecWmCheck" checked></label>',
      '  <input class="lmrec-input" id="lmRecWmInput" value="2026 ZHANG ❤️ MING" maxlength="32" placeholder="自定义水印文字">',
      '  <button class="lmrec-go" id="lmRecStartBtn">● 开始录制</button>',
      '</div>',
      '<div class="lmrec-card" id="lmRecResult" style="display:none;">',
      '  <h3><span>✅ 录制完成</span><button class="lmrec-close" id="lmRecResCloseBtn">✕</button></h3>',
      '  <p class="lmrec-sub" id="lmRecResHint">已尝试自动下载；手机端可点击下方按钮或长按视频保存。</p>',
      '  <video class="lmrec-vid" id="lmRecVideo" controls playsinline autoplay loop muted></video>',
      '  <a class="lmrec-dl" id="lmRecDlLink" download="liming-clip.webm">⬇️ 保存视频</a>',
      '</div>'
    ].join('');
    document.body.appendChild(bd);

    var hud = document.createElement('div');
    hud.id = 'lmRecHud';
    hud.innerHTML = '<span class="lmrec-dot"></span><span id="lmRecTimer">录制中 00:00 / 00:15</span><button class="lmrec-stop" id="lmRecStopBtn">■ 完成</button>';
    document.body.appendChild(hud);

    bd.addEventListener('click', function (e) { if (e.target === bd) bd.classList.remove('open'); });
    bd.querySelector('#lmRecCloseBtn').addEventListener('click', function () { bd.classList.remove('open'); });
    bd.querySelector('#lmRecResCloseBtn').addEventListener('click', function () { bd.classList.remove('open'); });

    bd.querySelectorAll('[data-aspect]').forEach(function (el) {
      el.addEventListener('click', function () {
        bd.querySelectorAll('[data-aspect]').forEach(function (x) { x.classList.remove('active'); });
        el.classList.add('active');
        state.aspect = el.dataset.aspect;
      });
    });
    bd.querySelectorAll('[data-dur]').forEach(function (el) {
      el.addEventListener('click', function () {
        bd.querySelectorAll('[data-dur]').forEach(function (x) { x.classList.remove('active'); });
        el.classList.add('active');
        state.duration = parseInt(el.dataset.dur, 10) || 15;
      });
    });
    bd.querySelector('#lmRecStartBtn').addEventListener('click', function () {
      state.watermark = bd.querySelector('#lmRecWmCheck').checked;
      state.wmText = bd.querySelector('#lmRecWmInput').value.trim();
      bd.classList.remove('open');
      startRecording();
    });
    hud.querySelector('#lmRecStopBtn').addEventListener('click', stopRecording);
  }

  function openModal() {
    buildUi();
    if (state.recording) { stopRecording(); return; }
    var bd = document.getElementById('lmRecBackdrop');
    document.getElementById('lmRecConfig').style.display = 'block';
    document.getElementById('lmRecResult').style.display = 'none';
    bd.classList.add('open');
  }

  function stopRecording() {
    if (!state.recording) return;
    state.recording = false;
    cancelAnimationFrame(state.rafId);
    clearInterval(state.timerId);
    var hud = document.getElementById('lmRecHud');
    if (hud) hud.classList.remove('active');
    if (state.recorder && state.recorder.state !== 'inactive') {
      try { state.recorder.stop(); } catch (e) {}
    }
  }

  function startRecording() {
    var src = findSourceCanvas();
    if (!src) { alert('未找到渲染画布'); return; }
    if (typeof MediaRecorder === 'undefined') { alert('当前浏览器不支持原生录屏，请使用系统录屏或新版 Chrome / Safari。'); return; }

    var isVert = state.aspect === '9:16';
    var outW = isVert ? 720 : 1280;
    var outH = isVert ? 1280 : 720;
    var off = document.createElement('canvas');
    off.width = outW;
    off.height = outH;
    var ctx = off.getContext('2d');

    function drawFrame() {
      if (!state.recording) return;
      ctx.fillStyle = '#02040a';
      ctx.fillRect(0, 0, outW, outH);

      var sw = src.width || 1280, sh = src.height || 720;
      var bass = Math.min(0.6, getAudioBridgeBass());
      var pulse = 1.0 + bass * 0.045;
      var scale = Math.max(outW / sw, outH / sh) * pulse;
      var dw = sw * scale, dh = sh * scale;
      try {
        ctx.drawImage(src, (outW - dw) * 0.5, (outH - dh) * 0.5, dw, dh);
      } catch (e) {}

      // Subtle cinema edge vignette
      var vig = ctx.createRadialGradient(outW * 0.5, outH * 0.5, outW * 0.25, outW * 0.5, outH * 0.5, Math.max(outW, outH) * 0.68);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, outW, outH);

      if (state.watermark && state.wmText) {
        ctx.save();
        ctx.font = '600 ' + (isVert ? 24 : 18) + 'px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255, 244, 224, 0.78)';
        ctx.shadowColor = 'rgba(0,0,0,0.65)';
        ctx.shadowBlur = 10;
        ctx.fillText(state.wmText, outW * 0.5, outH - (isVert ? 68 : 34));
        ctx.font = '400 ' + (isVert ? 15 : 12) + 'px -apple-system, "PingFang SC", sans-serif';
        ctx.fillStyle = 'rgba(182, 224, 255, 0.58)';
        ctx.fillText('力铭 · 曜音镜', outW * 0.5, outH - (isVert ? 42 : 16));
        ctx.restore();
      }
      state.rafId = requestAnimationFrame(drawFrame);
    }

    state.recording = true;
    state.chunks = [];
    state.startAt = performance.now();
    drawFrame();

    var stream = off.captureStream(30);
    var hasAudio = tryAttachAudioTrack(stream);
    var mime = pickMime();
    var opts = { videoBitsPerSecond: isVert ? 4500000 : 5000000 };
    if (mime) opts.mimeType = mime;

    var rec;
    try { rec = new MediaRecorder(stream, opts); } catch (e) { rec = new MediaRecorder(stream); }
    state.recorder = rec;
    state.stream = stream;

    rec.ondataavailable = function (ev) { if (ev.data && ev.data.size > 0) state.chunks.push(ev.data); };
    rec.onstop = function () {
      try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      var usedMime = rec.mimeType || mime || 'video/webm';
      var ext = usedMime.indexOf('mp4') !== -1 ? 'mp4' : 'webm';
      var blob = new Blob(state.chunks, { type: usedMime });
      if (state.blobUrl) URL.revokeObjectURL(state.blobUrl);
      state.blobUrl = URL.createObjectURL(blob);
      var fname = 'liming-' + state.aspect.replace(':', 'x') + '-' + Math.floor(Date.now() / 1000) + '.' + ext;

      var bd = document.getElementById('lmRecBackdrop');
      document.getElementById('lmRecConfig').style.display = 'none';
      document.getElementById('lmRecResult').style.display = 'block';
      var vid = document.getElementById('lmRecVideo');
      vid.src = state.blobUrl;
      var dl = document.getElementById('lmRecDlLink');
      dl.href = state.blobUrl;
      dl.download = fname;
      dl.textContent = '⬇️ 保存视频 (' + (blob.size / 1048576).toFixed(1) + ' MB · .' + ext + ')';
      document.getElementById('lmRecResHint').textContent = hasAudio
        ? '已合成当前背景音乐与卡点画面；若未自动下载请点击下方保存。'
        : '已完成高清画面录制（当前环境限制网页音频直采，可发抖音时直接配乐）。';
      bd.classList.add('open');

      try {
        var a = document.createElement('a');
        a.href = state.blobUrl; a.download = fname; a.style.display = 'none';
        document.body.appendChild(a); a.click();
        setTimeout(function () { document.body.removeChild(a); }, 800);
      } catch (e) {}
    };

    var hud = document.getElementById('lmRecHud');
    var timerEl = document.getElementById('lmRecTimer');
    hud.classList.add('active');
    rec.start(250);

    function fmt(sec) {
      var s = Math.max(0, Math.floor(sec));
      return (s < 10 ? '00:0' : '00:') + s;
    }
    state.timerId = setInterval(function () {
      var elap = (performance.now() - state.startAt) / 1000;
      timerEl.textContent = '录制中 ' + fmt(elap) + ' / ' + fmt(state.duration);
      if (elap >= state.duration) stopRecording();
    }, 200);
  }

  window.__lmRecorder = { open: openModal, stop: stopRecording };
})();
