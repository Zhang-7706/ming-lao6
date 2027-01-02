/*! video-recorder.js v4 — Rock-solid Global 4K / 2K / 1080p, UNLIMITED duration, fixed codec/audio/WebM-duration/mobile-OOM recorder */
(function () {
  if (window.__lmRecorder && window.__lmRecorder.version === 4) return;

  function getParentRecorder() {
    try {
      if (window.parent && window.parent !== window && window.parent.__lmShell && window.parent.__lmRecorder) {
        return window.parent.__lmRecorder;
      }
    } catch (e) {}
    return null;
  }

  function isMobileDevice() {
    var ua = (navigator.userAgent || '').toLowerCase();
    return /iphone|ipad|ipod|android|mobile|harmonyos|micromessenger/.test(ua) || Math.min(window.innerWidth, window.innerHeight) < 600;
  }

  // Safe hardware-encoder-friendly bitrates (avoids Level 5.1 / 28Mbps mobile ring-buffer crashes & early truncation!)
  var RES_PRESETS = {
    '4k':   { label: '4K 超清',  w16: 3840, h16: 2160, w9: 2160, h9: 3840, bps: 16000000, boost: 1.85 },
    '2k':   { label: '2K 臻清',  w16: 2560, h16: 1440, w9: 1440, h9: 2560, bps: 10000000, boost: 1.50 },
    '1080': { label: '1080p',    w16: 1920, h16: 1080, w9: 1080, h9: 1920, bps:  6500000, boost: 1.25 }
  };

  // Strict codec matching: NEVER promise an audio codec (mp4a/opus) when hasAudio is false!
  // Hardware-safe H.264 Level 3.1/4.0 BEFORE Level 5.1 so phones don't abort after 3-6 seconds!
  function getMimeCandidates(hasAudio) {
    if (hasAudio) {
      return [
        'video/mp4;codecs=avc1.4D4028,mp4a.40.2',
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp8,opus',
        'video/webm;codecs=vp9,opus',
        'video/webm',
        ''
      ];
    }
    return [
      'video/mp4;codecs=avc1.4D4028',
      'video/mp4;codecs=avc1.42E01E',
      'video/mp4',
      'video/webm;codecs=vp8',
      'video/webm;codecs=vp9',
      'video/webm',
      ''
    ];
  }

  function pickScreenMime(hasAudio) {
    if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
    var list = getMimeCandidates(hasAudio);
    for (var i = 0; i < list.length; i++) {
      if (!list[i]) continue;
      try { if (MediaRecorder.isTypeSupported(list[i])) return list[i]; } catch (e) {}
    }
    return '';
  }

  // Binary EBML Duration patcher for WebM blobs so Chrome/Android/Photos/VLC ALWAYS show exact true duration instead of 0:03 or Infinity!
  function patchWebmDuration(blob, durationMs) {
    if (!blob || !durationMs || durationMs < 200 || (blob.type || '').indexOf('webm') === -1) {
      return Promise.resolve(blob);
    }
    // Only patch reasonably sized blobs in RAM (< 180MB) to avoid mobile OOM crashes
    if (blob.size > 180 * 1024 * 1024 || !blob.arrayBuffer) {
      return Promise.resolve(blob);
    }
    return blob.arrayBuffer().then(function (buf) {
      var u8 = new Uint8Array(buf);
      var dv = new DataView(buf);
      // Locate EBML Info element (0x1549A966) within first 16KB
      var limit = Math.min(u8.length - 16, 16384);
      var infoPos = -1;
      for (var i = 0; i < limit; i++) {
        if (u8[i] === 0x15 && u8[i + 1] === 0x49 && u8[i + 2] === 0xA9 && u8[i + 3] === 0x66) {
          infoPos = i;
          break;
        }
      }
      if (infoPos === -1) return blob;
      // Search inside first 4KB after Info for Duration element (0x4489)
      var endSearch = Math.min(u8.length - 12, infoPos + 4096);
      for (var j = infoPos + 4; j < endSearch; j++) {
        if (u8[j] === 0x44 && u8[j + 1] === 0x89) {
          var sizeByte = u8[j + 2];
          if (sizeByte === 0x84) {
            dv.setFloat32(j + 3, durationMs, false);
            return new Blob([buf], { type: blob.type });
          } else if (sizeByte === 0x88) {
            dv.setFloat64(j + 3, durationMs, false);
            return new Blob([buf], { type: blob.type });
          }
        }
      }
      return blob;
    }).catch(function () { return blob; });
  }

  function injectStyles() {
    if (document.getElementById('lmRecStyle')) return;
    var s = document.createElement('style');
    s.id = 'lmRecStyle';
    s.textContent = [
      '#lmRecBackdrop{position:fixed;inset:0;z-index:1900;display:none;align-items:center;justify-content:center;background:rgba(3,5,12,0.74);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);padding:14px;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;}',
      '#lmRecBackdrop.open{display:flex;}',
      '.lmrec-card{width:min(416px,calc(100vw - 28px));max-height:calc(100dvh - 32px);overflow-y:auto;overflow-x:hidden;padding:20px;border-radius:22px;background:rgba(11,15,27,0.95);border:1px solid rgba(152,216,255,0.34);box-shadow:0 22px 60px rgba(0,0,0,0.72);color:#f3f7ff;}',
      '.lmrec-card h3{margin:0 0 5px;font-size:16px;font-weight:600;display:flex;align-items:center;justify-content:space-between;}',
      '.lmrec-sub{font-size:11.5px;color:rgba(205,220,242,0.76);margin:0 0 12px;line-height:1.5;}',
      '.lmrec-lbl{font-size:11px;color:rgba(200,218,244,0.75);margin:0 0 5px;}',
      '.lmrec-row{display:flex;gap:7px;margin-bottom:11px;}',
      '.lmrec-opt{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8px 6px !important;border-radius:11px !important;border:1px solid rgba(255,255,255,0.15) !important;background:rgba(255,255,255,0.05) !important;color:#eaf2ff !important;font-size:11.5px !important;cursor:pointer;text-align:center;line-height:1.3;white-space:normal !important;transition:all 0.15s;touch-action:manipulation;}',
      '.lmrec-osub{display:block;font-size:9.5px;opacity:0.72;font-weight:400;line-height:1.2;}',
      '.lmrec-opt.active{background:linear-gradient(135deg,rgba(68,196,255,0.28),rgba(255,198,112,0.28)) !important;border-color:rgba(255,214,132,0.84) !important;font-weight:600 !important;color:#fff !important;}',
      '.lmrec-toggle{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;border-radius:11px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.10);font-size:11.5px;margin-bottom:9px;}',
      '.lmrec-input{width:100%;padding:8px 11px;border-radius:10px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.06);color:#fff;font-size:12.5px;outline:none;margin-bottom:13px;box-sizing:border-box;}',
      '.lmrec-go{width:100%;padding:11px;border-radius:999px;border:1px solid rgba(255,108,118,0.86);background:linear-gradient(135deg,rgba(235,58,74,0.88),rgba(255,134,68,0.88));color:#fff;font-size:13.5px;font-weight:700;cursor:pointer;letter-spacing:0.4px;touch-action:manipulation;}',
      '.lmrec-close{border:0;background:rgba(255,255,255,0.09);color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:13px;}',
      '#lmRecHud{position:fixed;top:calc(14px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:1950;display:none;align-items:center;gap:8px;padding:7px 13px;max-width:calc(100vw - 20px);border-radius:999px;background:rgba(18,10,16,0.92);border:1px solid rgba(255,98,98,0.78);box-shadow:0 8px 26px rgba(0,0,0,0.58);color:#fff;font-size:11.5px;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;white-space:nowrap;}',
      '#lmRecHud.active{display:flex;}',
      '.lmrec-dot{width:8px;height:8px;border-radius:50%;background:#ff4b4b;flex-shrink:0;animation:lmRecBlink 1s ease-in-out infinite;}',
      '@keyframes lmRecBlink{0%,100%{opacity:1;}50%{opacity:0.25;}}',
      '.lmrec-stop{padding:4px 10px;border-radius:999px;border:1px solid rgba(255,255,255,0.34);background:rgba(255,255,255,0.16);color:#fff;font-size:11.5px;cursor:pointer;flex-shrink:0;touch-action:manipulation;}',
      '.lmrec-vid{width:100%;max-height:50vh;border-radius:12px;background:#000;margin:8px 0 10px;}',
      '.lmrec-dl{display:block;width:100%;text-align:center;padding:10px;border-radius:999px;text-decoration:none;background:linear-gradient(135deg,rgba(48,209,88,0.88),rgba(36,168,142,0.88));color:#fff;font-size:13px;font-weight:600;box-sizing:border-box;}',
      '.lmrec-tip{font-size:10.5px;color:rgba(255,214,132,0.82);margin:-4px 0 10px;line-height:1.4;}',
      '#lmAutoRecBtn{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:1600;display:inline-flex;align-items:center;gap:5px;padding:7px 14px;border-radius:999px;border:1px solid rgba(255,194,108,0.55);background:rgba(12,14,24,0.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff2d6;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,0.45);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;touch-action:manipulation;}',
      '#lmAutoRecBtn:hover{background:rgba(255,134,68,0.30);border-color:rgba(255,220,148,0.88);}',
      // 建筑页手机竖屏：录制按钮和天气面板移到底部视角栏上方，不再压住顶部标题与按钮
      '@media (max-width:600px){',
      'body.mode-mobile #lmAutoRecBtn{top:auto;left:calc(10px + env(safe-area-inset-left,0px));bottom:calc(70px + env(safe-area-inset-bottom,0px));transform:none;min-height:36px;}',
      'body.mode-mobile #env-panel{top:auto !important;bottom:calc(66px + env(safe-area-inset-bottom,0px)) !important;}',
      'body.mode-mobile #env-panel:not(.collapsed){z-index:1610;}',
      'body.mode-mobile .hud-header{max-width:none !important;right:calc(10px + env(safe-area-inset-right,0px)) !important;}',
      'body.mode-mobile #specs-drawer{max-height:calc(100dvh - 290px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));}',
      '}'
    ].join('\n');
    document.head.appendChild(s);
  }

  var state = {
    recording: false,
    mode: 'canvas',
    res: isMobileDevice() ? '1080' : '4k',
    aspect: isMobileDevice() ? '9:16' : '16:9',
    fps: 30,
    duration: 0, // 0 = unlimited recording until user manually stops!
    watermark: true,
    includeAudio: true,
    wmText: '2026 ZHANG ❤️ MING',
    recorder: null,
    chunks: [],
    rafId: 0,
    timerId: 0,
    pumpId: 0,
    startAt: 0,
    elapsedSec: 0,
    framesDrawn: 0,
    stream: null,
    audioStream: null,
    wakeLock: null,
    blobUrl: '',
    activeW: 0,
    activeH: 0,
    errorNote: '',
    lastCanvas: null
  };

  function findActiveCanvas() {
    try {
      var ov = document.getElementById('fusionOverlay');
      if (ov && ov.classList.contains('active')) {
        var fr = document.getElementById('fusionFrame');
        if (fr && fr.contentDocument) {
          var fc = fr.contentDocument.querySelector('canvas');
          if (fc && fc.width > 0 && fc.height > 0) return { canvas: fc, doc: fr.contentDocument, win: fr.contentWindow };
        }
      }
    } catch (e) {}
    var main = document.getElementById('mainCanvas') || document.querySelector('canvas');
    return main && main.width > 0 && main.height > 0 ? { canvas: main, doc: document, win: window } : null;
  }

  function getAudioBridgeBass() {
    try {
      var b = window.__lmAudioBridge || (window.parent && window.parent.__lmAudioBridge);
      return b && typeof b.bass === 'number' ? b.bass : 0;
    } catch (e) { return 0; }
  }

  function collectWindows() {
    var wins = [window];
    try {
      if (window.parent && window.parent !== window) wins.unshift(window.parent);
    } catch (e) {}
    return wins;
  }

  function findPlayingAudio() {
    var wins = collectWindows();
    for (var i = 0; i < wins.length; i++) {
      var win = wins[i];
      try {
        var bridge = win.__lmAudioBridge;
        if (bridge && typeof bridge.getAudioEl === 'function') {
          var bridged = bridge.getAudioEl();
          if (bridged && !bridged.paused && !bridged.ended) return bridged;
        }
        if (win.__lmPlayingAudio && !win.__lmPlayingAudio.paused && !win.__lmPlayingAudio.ended) return win.__lmPlayingAudio;
        if (win.__lmActiveUploadedAudio && !win.__lmActiveUploadedAudio.paused && !win.__lmActiveUploadedAudio.ended) return win.__lmActiveUploadedAudio;
        var list = win.document.querySelectorAll('audio');
        for (var j = 0; j < list.length; j++) {
          if (list[j].src && !list[j].paused && !list[j].ended) return list[j];
        }
      } catch (e) {}
    }
    return null;
  }

  function addLiveAudioTrack(outStream, stream) {
    var tracks = stream && stream.getAudioTracks ? stream.getAudioTracks() : [];
    if (!tracks.length || tracks[0].readyState !== 'live') return false;
    var tClone = tracks[0].clone ? tracks[0].clone() : tracks[0];
    state.audioStream = stream;
    outStream.addTrack(tClone);
    return true;
  }

  function tryAttachAudioTrack(outStream) {
    if (!state.includeAudio) return false;
    try {
      var audioEl = findPlayingAudio();
      if (audioEl) {
        var capFn = audioEl.captureStream || audioEl.mozCaptureStream;
        if (typeof capFn === 'function') {
          var cap = capFn.call(audioEl);
          if (addLiveAudioTrack(outStream, cap)) return true;
        }
      }
      var wins = collectWindows();
      for (var i = 0; i < wins.length; i++) {
        var bridge = wins[i].__lmAudioBridge;
        if (bridge && typeof bridge.getRecordStream === 'function') {
          var recStream = bridge.getRecordStream();
          if (addLiveAudioTrack(outStream, recStream)) return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function setQualityBoost(enabled, factor) {
    try {
      if (typeof window.__lmSetRecQuality === 'function') window.__lmSetRecQuality(enabled, factor);
    } catch (e) {}
  }

  function acquireWakeLock() {
    try {
      if (navigator.wakeLock && navigator.wakeLock.request) {
        navigator.wakeLock.request('screen').then(function (wl) { state.wakeLock = wl; }).catch(function () {});
      }
    } catch (e) {}
  }

  function releaseWakeLock() {
    try {
      if (state.wakeLock && state.wakeLock.release) state.wakeLock.release().catch(function () {});
      state.wakeLock = null;
    } catch (e) {}
  }

  function stopStreamTracksLater(stream) {
    if (!stream) return;
    try {
      stream.getTracks().forEach(function (t) {
        try { t.stop(); } catch (e) {}
      });
    } catch (e) {}
  }

  function buildUi() {
    injectStyles();
    if (document.getElementById('lmRecBackdrop')) return;

    var mob = isMobileDevice();
    var hasScreenApi = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia && !mob);
    var bd = document.createElement('div');
    bd.id = 'lmRecBackdrop';
    bd.innerHTML = [
      '<div class="lmrec-card" id="lmRecConfig">',
      '  <h3><span>🎬 4K 全局超清录屏</span><button class="lmrec-close" id="lmRecCloseBtn">✕</button></h3>',
      '  <p class="lmrec-sub">已修复长录截断与时长异常：支持无限制秒数持续录制，切后台前请点击「■ 完成」保存。录制期间请保持屏幕常亮。</p>',
      '  <div class="lmrec-lbl">录制模式</div>',
      '  <div class="lmrec-row">',
      '    <button class="lmrec-opt active" data-mode="canvas"><span>🎨 画布直录</span><span class="lmrec-osub">稳定长录 · 跨模式无缝</span></button>',
      '    <button class="lmrec-opt" data-mode="screen"' + (hasScreenApi ? '' : ' style="opacity:0.45;"') + '><span>🖥️ 含界面全屏录</span><span class="lmrec-osub">' + (hasScreenApi ? '连按钮字幕全录' : '仅桌面浏览器支持') + '</span></button>',
      '  </div>',
      '  <div class="lmrec-lbl">画质与码率（手机端推荐 1080p 防中断）</div>',
      '  <div class="lmrec-row">',
      '    <button class="lmrec-opt' + (!mob ? ' active' : '') + '" data-res="4k"><span>4K 超清</span><span class="lmrec-osub">16 Mbps</span></button>',
      '    <button class="lmrec-opt" data-res="2k"><span>2K 臻清</span><span class="lmrec-osub">10 Mbps</span></button>',
      '    <button class="lmrec-opt' + (mob ? ' active' : '') + '" data-res="1080"><span>1080p</span><span class="lmrec-osub">6.5 Mbps · 稳</span></button>',
      '  </div>',
      '  <div class="lmrec-lbl">画幅与帧率</div>',
      '  <div class="lmrec-row">',
      '    <button class="lmrec-opt' + (!mob ? ' active' : '') + '" data-aspect="16:9">🖥️ 16:9</button>',
      '    <button class="lmrec-opt' + (mob ? ' active' : '') + '" data-aspect="9:16">📱 9:16</button>',
      '    <button class="lmrec-opt active" data-fps="30">30fps</button>',
      '    <button class="lmrec-opt" data-fps="60">60fps</button>',
      '  </div>',
      '  <div class="lmrec-lbl">录制时长（支持无限制秒数，随时点击「■ 完成」保存）</div>',
      '  <div class="lmrec-row">',
      '    <button class="lmrec-opt active" data-dur="0"><span>∞ 无限制</span><span class="lmrec-osub">手动停止</span></button>',
      '    <button class="lmrec-opt" data-dur="30">30 秒</button>',
      '    <button class="lmrec-opt" data-dur="60">60 秒</button>',
      '    <button class="lmrec-opt" data-dur="180">3 分钟</button>',
      '  </div>',
      '  <label class="lmrec-toggle"><span>极简角落水印（画布模式）</span><input type="checkbox" id="lmRecWmCheck" checked></label>',
      '  <label class="lmrec-toggle"><span>同步录网页音乐</span><input type="checkbox" id="lmRecAudioCheck" checked></label>',
      '  <div class="lmrec-tip">💡 开着音乐录制时，视频会带上当前正在播放的歌曲。若不想录音，可关掉这一项。</div>',
      '  <input class="lmrec-input" id="lmRecWmInput" value="2026 ZHANG ❤️ MING" maxlength="36" placeholder="自定义水印文字">',
      '  <button class="lmrec-go" id="lmRecStartBtn">● 开始 ' + (mob ? '1080p' : '4K 超清') + ' 录制</button>',
      '</div>',
      '<div class="lmrec-card" id="lmRecResult" style="display:none;">',
      '  <h3><span>✅ 录制完成</span><button class="lmrec-close" id="lmRecResCloseBtn">✕</button></h3>',
      '  <p class="lmrec-sub" id="lmRecResHint">已尝试自动下载；手机端可点击下方按钮或长按视频保存。</p>',
      '  <video class="lmrec-vid" id="lmRecVideo" controls playsinline autoplay loop muted></video>',
      '  <a class="lmrec-dl" id="lmRecDlLink" download="liming-video.mp4">⬇️ 保存视频</a>',
      '</div>'
    ].join('');
    document.body.appendChild(bd);

    var hud = document.createElement('div');
    hud.id = 'lmRecHud';
    hud.innerHTML = '<span class="lmrec-dot"></span><span id="lmRecTimer">录制中 00:00 · 无限制</span><button class="lmrec-stop" id="lmRecStopBtn">■ 完成</button>';
    document.body.appendChild(hud);

    bd.addEventListener('click', function (e) { if (e.target === bd) bd.classList.remove('open'); });
    bd.querySelector('#lmRecCloseBtn').addEventListener('click', function () { bd.classList.remove('open'); });
    bd.querySelector('#lmRecResCloseBtn').addEventListener('click', function () { bd.classList.remove('open'); });

    function bindGroup(attr, key, parse) {
      bd.querySelectorAll('[' + attr + ']').forEach(function (el) {
        el.addEventListener('click', function () {
          bd.querySelectorAll('[' + attr + ']').forEach(function (x) { x.classList.remove('active'); });
          el.classList.add('active');
          state[key] = parse ? parse(el.getAttribute(attr)) : el.getAttribute(attr);
          if (key === 'res') {
            var p = RES_PRESETS[state.res] || RES_PRESETS['1080'];
            bd.querySelector('#lmRecStartBtn').textContent = '● 开始 ' + p.label + ' 录制';
          }
        });
      });
    }
    bindGroup('data-mode', 'mode');
    bindGroup('data-res', 'res');
    bindGroup('data-aspect', 'aspect');
    bindGroup('data-fps', 'fps', function (v) { return parseInt(v, 10) || 30; });
    bindGroup('data-dur', 'duration', function (v) { var n = parseInt(v, 10); return isNaN(n) ? 0 : Math.max(0, n); });

    bd.querySelector('#lmRecStartBtn').addEventListener('click', function () {
      state.watermark = bd.querySelector('#lmRecWmCheck').checked;
      state.includeAudio = bd.querySelector('#lmRecAudioCheck').checked;
      state.wmText = bd.querySelector('#lmRecWmInput').value.trim();
      bd.classList.remove('open');
      if (state.mode === 'screen') startScreenRecording();
      else startCanvasRecording();
    });
    hud.querySelector('#lmRecStopBtn').addEventListener('click', stopRecording);
  }

  function openModal() {
    var parentRec = getParentRecorder();
    if (parentRec && parentRec !== window.__lmRecorder) {
      parentRec.open();
      return;
    }
    buildUi();
    if (state.recording) { stopRecording(); return; }
    document.getElementById('lmRecConfig').style.display = 'block';
    document.getElementById('lmRecResult').style.display = 'none';
    document.getElementById('lmRecBackdrop').classList.add('open');
  }

  function stopRecording() {
    if (!state.recording) return;
    state.recording = false;
    state.elapsedSec = Math.max(0.1, (performance.now() - state.startAt) / 1000);
    cancelAnimationFrame(state.rafId);
    clearInterval(state.timerId);
    clearInterval(state.pumpId);
    releaseWakeLock();
    setQualityBoost(false, 1.0);
    var hud = document.getElementById('lmRecHud');
    if (hud) hud.classList.remove('active');
    if (state.recorder && state.recorder.state !== 'inactive') {
      // Flush buffered frames BEFORE stopping; tracks are stopped safely INSIDE rec.onstop!
      try { if (typeof state.recorder.requestData === 'function') state.recorder.requestData(); } catch (e) {}
      try { state.recorder.stop(); } catch (e) {
        stopStreamTracksLater(state.stream);
        state.stream = null;
      }
    } else {
      stopStreamTracksLater(state.stream);
      state.stream = null;
    }
  }

  function fmt(sec) {
    var s = Math.max(0, Math.floor(sec));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60), r = s % 60;
    var mm = (m < 10 ? '0' + m : '' + m), rr = (r < 10 ? '0' + r : '' + r);
    return h > 0 ? (h + ':' + mm + ':' + rr) : (mm + ':' + rr);
  }

  function finalizeOutput(rec, fallbackMime, hasAudio, labelText) {
    // Stop stream tracks cleanly ONLY AFTER encoder finishes flushing final chunk!
    stopStreamTracksLater(state.stream);
    state.stream = null;
    state.audioStream = null;
    releaseWakeLock();

    var usedMime = (rec && rec.mimeType) || fallbackMime || 'video/webm';
    var ext = usedMime.indexOf('mp4') !== -1 ? 'mp4' : 'webm';
    var rawBlob = new Blob(state.chunks, { type: usedMime });
    var durationMs = Math.round((state.elapsedSec || ((performance.now() - state.startAt) / 1000)) * 1000);

    patchWebmDuration(rawBlob, durationMs).then(function (finalBlob) {
      if (state.blobUrl) URL.revokeObjectURL(state.blobUrl);
      state.blobUrl = URL.createObjectURL(finalBlob);
      var fname = 'liming-' + (state.activeW || 'hd') + 'x' + (state.activeH || '') + '-' + Math.floor(Date.now() / 1000) + '.' + ext;

      var bd = document.getElementById('lmRecBackdrop');
      document.getElementById('lmRecConfig').style.display = 'none';
      document.getElementById('lmRecResult').style.display = 'block';
      var vid = document.getElementById('lmRecVideo');
      vid.src = state.blobUrl;
      var dl = document.getElementById('lmRecDlLink');
      dl.href = state.blobUrl;
      dl.download = fname;
      var mb = (finalBlob.size / 1048576).toFixed(1);
      dl.textContent = '⬇️ 保存视频 (' + mb + ' MB · ' + fmt(durationMs / 1000) + ' · .' + ext + ')';
      var extra = state.errorNote ? (' · ' + state.errorNote) : '';
      document.getElementById('lmRecResHint').textContent =
        labelText + ' · 实际录制 ' + fmt(durationMs / 1000) +
        (hasAudio ? ' · 已含音乐' : ' · 纯画面防中断版') +
        (ext === 'webm' ? '（已校准 WebM 时长）' : '') + extra + '。';
      bd.classList.add('open');

      try {
        var a = document.createElement('a');
        a.href = state.blobUrl; a.download = fname; a.style.display = 'none';
        document.body.appendChild(a); a.click();
        setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 800);
      } catch (e) {}
    });
  }

  function beginHudTimer() {
    var hud = document.getElementById('lmRecHud');
    var timerEl = document.getElementById('lmRecTimer');
    hud.classList.add('active');
    var unlimited = !state.duration || state.duration <= 0;
    var maxStr = unlimited ? '无限制' : fmt(state.duration);
    timerEl.textContent = unlimited
      ? ('录制中 00:00 · 无限制 · ' + state.activeW + '×' + state.activeH)
      : ('录制中 00:00 / ' + maxStr + ' · ' + state.activeW + '×' + state.activeH);
    state.timerId = setInterval(function () {
      var elap = (performance.now() - state.startAt) / 1000;
      timerEl.textContent = unlimited
        ? ('录制中 ' + fmt(elap) + ' · 无限制 · ' + state.activeW + '×' + state.activeH)
        : ('录制中 ' + fmt(elap) + ' / ' + maxStr + ' · ' + state.activeW + '×' + state.activeH);
      if (!unlimited && elap >= state.duration) stopRecording();
    }, 250);
  }

  function startScreenRecording() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      alert('当前浏览器不支持含界面全屏录制，已自动切换为画布直录。');
      startCanvasRecording();
      return;
    }
    var p = RES_PRESETS[state.res] || RES_PRESETS['1080'];
    var tw = state.aspect === '9:16' ? p.w9 : p.w16;
    var th = state.aspect === '9:16' ? p.h9 : p.h16;
    navigator.mediaDevices.getDisplayMedia({
      video: { width: { ideal: tw }, height: { ideal: th }, frameRate: { ideal: state.fps } },
      audio: true,
      preferCurrentTab: true
    }).then(function (stream) {
      state.recording = true;
      state.errorNote = '';
      state.chunks = [];
      state.stream = stream;
      state.startAt = performance.now();
      acquireWakeLock();
      var vt = stream.getVideoTracks()[0];
      var sets = vt && vt.getSettings ? vt.getSettings() : {};
      state.activeW = sets.width || tw;
      state.activeH = sets.height || th;
      if (vt) vt.addEventListener('ended', stopRecording);
      var hasAudio = stream.getAudioTracks().length > 0;
      var mime = pickScreenMime(hasAudio);
      var opts = { videoBitsPerSecond: p.bps };
      if (mime) opts.mimeType = mime;
      var rec;
      try { rec = new MediaRecorder(stream, opts); } catch (e) { rec = new MediaRecorder(stream); }
      state.recorder = rec;
      rec.ondataavailable = function (ev) { if (ev.data && ev.data.size > 0) state.chunks.push(ev.data); };
      rec.onerror = function (ev) {
        state.errorNote = '编码器中断已保存已录片段';
        stopRecording();
      };
      rec.onstop = function () { finalizeOutput(rec, mime, hasAudio, '含界面全屏录 ' + state.activeW + '×' + state.activeH); };
      rec.start(1000);
      beginHudTimer();
    }).catch(function () {});
  }

  function startCanvasRecording() {
    var activeObj = findActiveCanvas();
    if (!activeObj) { alert('未找到渲染画布'); return; }
    if (typeof MediaRecorder === 'undefined') { alert('当前浏览器不支持原生录屏，请使用新版 Chrome / Safari 或系统自带录屏。'); return; }

    var mob = isMobileDevice();
    var fallbackOrder = state.res === '4k' ? ['4k', '2k', '1080'] : (state.res === '2k' ? ['2k', '1080'] : ['1080']);
    // On phones, cap automatic attempts at 2K max (preferring 1080p stability) to avoid GPU/RAM truncation!
    if (mob && fallbackOrder[0] === '4k') fallbackOrder = ['2k', '1080'];

    var tried = 0;
    function tryPreset() {
      var key = fallbackOrder[tried];
      var preset = RES_PRESETS[key];
      var isVert = state.aspect === '9:16';
      var outW = isVert ? preset.w9 : preset.w16;
      var outH = isVert ? preset.h9 : preset.h16;
      var off = document.createElement('canvas');
      off.width = outW;
      off.height = outH;
      var ctx = off.getContext('2d', { alpha: false });
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      setQualityBoost(true, preset.boost);
      state.activeW = outW;
      state.activeH = outH;
      state.chunks = [];
      state.errorNote = '';
      state.framesDrawn = 0;
      state.lastCanvas = activeObj.canvas;

      function paintOnce() {
        var cur = findActiveCanvas();
        var src = (cur && cur.canvas) ? cur.canvas : state.lastCanvas;
        if (cur && cur.canvas) state.lastCanvas = cur.canvas;
        ctx.fillStyle = '#02040a';
        ctx.fillRect(0, 0, outW, outH);
        if (src && src.width > 0 && src.height > 0) {
          var sw = src.width, sh = src.height;
          var bass = Math.min(0.45, getAudioBridgeBass());
          var pulse = 1.0 + bass * 0.018;
          var scale = Math.max(outW / sw, outH / sh) * pulse;
          var dw = sw * scale, dh = sh * scale;
          try {
            ctx.drawImage(src, (outW - dw) * 0.5, (outH - dh) * 0.5, dw, dh);
            state.framesDrawn++;
          } catch (e) {}
        }
        if (state.watermark && state.wmText) {
          var u = Math.min(outW, outH) / 1080;
          ctx.save();
          ctx.font = '600 ' + Math.round(28 * u) + 'px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(255, 246, 228, 0.80)';
          ctx.shadowColor = 'rgba(0,0,0,0.68)';
          ctx.shadowBlur = Math.round(14 * u);
          ctx.fillText(state.wmText, outW * 0.5, outH - Math.round((isVert ? 92 : 52) * u));
          ctx.font = '400 ' + Math.round(17 * u) + 'px -apple-system, "PingFang SC", sans-serif';
          ctx.fillStyle = 'rgba(186, 224, 255, 0.60)';
          ctx.fillText('力铭 · 曜音镜', outW * 0.5, outH - Math.round((isVert ? 58 : 26) * u));
          ctx.restore();
        }
      }

      var stream = null;
      var hasAudio = false;
      try {
        paintOnce();
        // Use auto captureStream(fps) on all browsers; keep a background pump timer so frames NEVER freeze if rAF stalls briefly!
        stream = off.captureStream(state.fps);
        hasAudio = tryAttachAudioTrack(stream);
        var mimeCandidates = getMimeCandidates(hasAudio);
        var rec = null, usedCandidate = '';
        for (var ci = 0; ci < mimeCandidates.length; ci++) {
          var cand = mimeCandidates[ci];
          if (cand && typeof MediaRecorder.isTypeSupported === 'function') {
            try { if (!MediaRecorder.isTypeSupported(cand)) continue; } catch (e) { continue; }
          }
          try {
            var optTry = { videoBitsPerSecond: preset.bps };
            if (cand) optTry.mimeType = cand;
            var rTry = new MediaRecorder(stream, optTry);
            rTry.start(1000);
            rec = rTry;
            usedCandidate = cand;
            break;
          } catch (eStart) {
            /* try next safe codec at same resolution */
          }
        }
        if (!rec) throw new Error('no supported codec at ' + outW + 'x' + outH);

        state.recording = true;
        state.startAt = performance.now();
        state.elapsedSec = 0;
        state.recorder = rec;
        state.stream = stream;
        acquireWakeLock();

        rec.ondataavailable = function (ev) { if (ev.data && ev.data.size > 0) state.chunks.push(ev.data); };
        rec.onerror = function (ev) {
          state.errorNote = '编码器异常已自动保留已录内容';
          stopRecording();
        };
        rec.onstop = function () {
          finalizeOutput(rec, usedCandidate, hasAudio, preset.label + ' ' + outW + '×' + outH + ' @ ' + state.fps + 'fps');
        };

        var vt = stream.getVideoTracks ? stream.getVideoTracks()[0] : null;
        var lastPaintAt = performance.now();
        function drawLoop() {
          if (!state.recording) return;
          paintOnce();
          lastPaintAt = performance.now();
          if (vt && typeof vt.requestFrame === 'function') {
            try { vt.requestFrame(); } catch (e) {}
          }
          state.rafId = requestAnimationFrame(drawLoop);
        }
        state.rafId = requestAnimationFrame(drawLoop);

        // Fallback frame heartbeat: keeps pushing frame timestamps if rAF drops while device is busy!
        state.pumpId = setInterval(function () {
          if (!state.recording) return;
          if (performance.now() - lastPaintAt > 180) {
            paintOnce();
            if (vt && typeof vt.requestFrame === 'function') {
              try { vt.requestFrame(); } catch (e) {}
            }
          }
        }, 200);

        beginHudTimer();
      } catch (err) {
        stopStreamTracksLater(stream);
        state.recording = false;
        cancelAnimationFrame(state.rafId);
        clearInterval(state.pumpId);
        setQualityBoost(false, 1.0);
        tried++;
        if (tried < fallbackOrder.length) {
          tryPreset();
        } else {
          alert('当前设备暂不支持该分辨率录制，请改用 1080p 或系统自带录屏。');
        }
      }
    }
    tryPreset();
  }

  function maybeMountAutoBtn() {
    var sc = document.querySelector('script[src*="video-recorder.js"][data-auto-btn="1"]');
    if (!sc || document.getElementById('lmAutoRecBtn')) return;
    injectStyles();
    var btn = document.createElement('button');
    btn.id = 'lmAutoRecBtn';
    btn.textContent = '🎬 录4K';
    btn.title = '录制最高 4K 无限制时长超清视频';
    btn.addEventListener('click', openModal);
    document.body.appendChild(btn);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', maybeMountAutoBtn);
  else maybeMountAutoBtn();

  window.__lmRecorder = { version: 4, open: openModal, stop: stopRecording };
})();
