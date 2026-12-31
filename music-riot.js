/*! music-riot.js v1 — Hell-Tier 8-Mode Audio-Reactive Particle Chaos Engine (Zero side-effects when OFF) */
(function () {
  if (window.__lmMusicRiot && window.__lmMusicRiot.version === 1) return;

  var MODES = [
    { id: 'hell_combo',   icon: '🔥', label: '地狱混响', color: '#ff4d2e', desc: '全频核爆·震荡·撕裂·旋涡·变色叠满' },
    { id: 'bass_quake',   icon: '🌋', label: '重低音震荡', color: '#ff6a1a', desc: '鼓点地震·Z轴炮击·强光冲击波' },
    { id: 'aurora_wave',  icon: '🌊', label: '声浪骇浪', color: '#00e5ff', desc: '64段实时频谱3D海啸巨浪' },
    { id: 'cyber_glitch', icon: '⚡', label: '赛博撕裂', color: '#c84bff', desc: '切片瞬移·高频闪频·故障错位' },
    { id: 'supernova',    icon: '💥', label: '超新星核爆', color: '#ffd04d', desc: '重拍全粒子炸裂·磁力瞬回成画' },
    { id: 'vortex_rave',  icon: '🌀', label: '涡轮风暴', color: '#38ffa8', desc: '低音龙卷风·急旋反转·隧道吸聚' },
    { id: 'dj_eq_wall',   icon: '📊', label: '频谱狂柱', color: '#3da9ff', desc: '3D夜店实时跳动柱状频谱矩阵' },
    { id: 'heart_strobe', icon: '💓', label: '心跳电音', color: '#ff3b8d', desc: '双拍骤缩骤爆·全彩霓虹波浪' }
  ];

  var state = {
    enabled: false,
    mode: 'hell_combo',
    intensity: 1.25,
    // Audio telemetry
    subBass: 0,
    bass: 0,
    mid: 0,
    high: 0,
    overall: 0,
    kick: 0,
    snare: 0,
    drop: 0,
    demoActive: false,
    phase: 0,
    spinAccum: 0,
    glitchSeed: 0,
    glitchTimer: 0,
    hueShift: 0,
    // History for adaptive kick detection
    hist: new Float32Array(45),
    histIdx: 0,
    histSum: 0,
    lastKickMs: 0,
    lastSnareMs: 0,
    snareHist: new Float32Array(30),
    snareIdx: 0,
    snareSum: 0,
    bins64: new Float32Array(64)
  };

  // Scratch buffers for zero-drift save/restore per frame
  var _bak = {
    pos: null, col: null, len: 0,
    geo: null, mat: null, mMat: null,
    camX: 0, camY: 0, camZ: 0, camRZ: 0, cam: null,
    pSize: 0, pOp: 0,
    mCell: 0, mSpec: 0, mSpark: 0, mOp: 0,
    rotZ: 0, rotX: 0, rotY: 0,
    scX: 1, scY: 1, scZ: 1,
    obj: null
  };

  var _ui = null;
  var _vignette = null;

  function getModeMeta(id) {
    for (var i = 0; i < MODES.length; i++) if (MODES[i].id === id) return MODES[i];
    return MODES[0];
  }

  function fastHash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function hslToRgbAdd(h, s, l) {
    h = h - Math.floor(h);
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs(((h * 6) % 2) - 1));
    var m = l - c * 0.5;
    var hp = h * 6;
    if (hp < 1) return [c + m, x + m, m];
    if (hp < 2) return [x + m, c + m, m];
    if (hp < 3) return [m, c + m, x + m];
    if (hp < 4) return [m, x + m, c + m];
    if (hp < 5) return [x + m, m, c + m];
    return [c + m, m, x + m];
  }

  function updateAudioFeatures(freqData, musicPlaying, hasRealFft, dt, now) {
    var k = state.intensity;
    if (!state.enabled) {
      state.kick *= 0.8; state.snare *= 0.8; state.drop *= 0.8;
      return;
    }

    var sub = 0, bs = 0, md = 0, hi = 0;
    var realActive = false;

    if (hasRealFft && freqData && freqData.length >= 64) {
      for (var i = 0; i < 4; i++) sub += freqData[i];
      for (var j = 4; j < 14; j++) bs += freqData[j];
      for (var m = 14; m < 40; m++) md += freqData[m];
      for (var h = 40; h < Math.min(96, freqData.length); h++) hi += freqData[h];
      sub = sub / (4 * 255);
      bs = bs / (10 * 255);
      md = md / (26 * 255);
      hi = hi / (Math.max(1, Math.min(96, freqData.length) - 40) * 255);
      var maxBin = Math.max(sub, bs, md, hi);
      if (maxBin > 0.012) {
        realActive = true;
        for (var b = 0; b < 64; b++) {
          var src = freqData[Math.min(freqData.length - 1, Math.floor((b / 64) * Math.min(88, freqData.length)))] / 255;
          state.bins64[b] = state.bins64[b] * 0.42 + src * 0.58;
        }
      }
    }

    state.demoActive = !realActive;
    if (!realActive) {
      // High-energy 130 BPM synth beat preview so users ALWAYS feel the riot even before unmuting/playing
      var bpm = 130;
      var beatPos = ((now * 0.001) * (bpm / 60)) % 1;
      var barPos = ((now * 0.001) * (bpm / 60) * 0.25) % 1;
      var synthKick = Math.pow(Math.max(0, 1 - beatPos * 4.2), 2.1);
      var synthSnare = (beatPos > 0.48 && beatPos < 0.72) ? Math.pow(1 - (beatPos - 0.48) / 0.24, 2.2) : 0;
      var barWave = 0.55 + 0.45 * Math.sin(barPos * Math.PI * 2);
      sub = (0.28 + 0.68 * synthKick) * (0.75 + 0.25 * barWave);
      bs  = (0.24 + 0.62 * synthKick) * (0.70 + 0.30 * barWave);
      md  = 0.20 + 0.46 * synthSnare + 0.16 * Math.sin(now * 0.007);
      hi  = 0.18 + 0.52 * Math.pow(0.5 + 0.5 * Math.sin(now * 0.021), 2);
      for (var d = 0; d < 64; d++) {
        var f = d / 64;
        var val = (1 - f) * (0.3 + 0.65 * synthKick) * Math.abs(Math.sin(now * 0.008 + d * 0.28))
                + f * (0.25 + 0.55 * hi) * Math.abs(Math.cos(now * 0.015 + d * 0.5));
        state.bins64[d] = state.bins64[d] * 0.45 + Math.min(1, val) * 0.55;
      }
      if (synthKick > 0.88 && now - state.lastKickMs > 280) {
        state.kick = 1.0; state.lastKickMs = now;
      }
      if (synthSnare > 0.75 && now - state.lastSnareMs > 300) {
        state.snare = 0.92; state.lastSnareMs = now;
        state.glitchSeed = Math.floor(now * 0.07);
      }
      state.drop = barPos > 0.82 ? Math.min(1, (barPos - 0.82) / 0.18) * synthKick : Math.max(0, state.drop * 0.90);
    } else {
      // Adaptive rolling-energy kick & snare detector
      var kickSig = sub * 0.62 + bs * 0.38;
      var oldH = state.hist[state.histIdx];
      state.hist[state.histIdx] = kickSig;
      state.histSum += kickSig - oldH;
      state.histIdx = (state.histIdx + 1) % state.hist.length;
      var avgKick = state.histSum / state.hist.length;
      if (kickSig > avgKick * 1.24 && kickSig > 0.24 && now - state.lastKickMs > 135) {
        state.kick = Math.min(1.25, 0.72 + (kickSig - avgKick) * 2.4);
        state.lastKickMs = now;
      }

      var oldS = state.snareHist[state.snareIdx];
      state.snareHist[state.snareIdx] = md * 0.6 + hi * 0.4;
      state.snareSum += (md * 0.6 + hi * 0.4) - oldS;
      state.snareIdx = (state.snareIdx + 1) % state.snareHist.length;
      var avgSn = state.snareSum / state.snareHist.length;
      if ((md * 0.6 + hi * 0.4) > avgSn * 1.32 && md > 0.20 && now - state.lastSnareMs > 160) {
        state.snare = Math.min(1.15, 0.65 + (md - avgSn) * 2.2);
        state.lastSnareMs = now;
        state.glitchSeed = Math.floor(now * 0.11);
      }

      var dropTarget = (kickSig > avgKick * 1.48 && kickSig > 0.42) ? 1.0 : 0.0;
      state.drop = Math.max(dropTarget, state.drop * 0.91);
    }

    // Smooth response envelopes
    state.subBass = state.subBass * 0.38 + sub * 0.62;
    state.bass    = state.bass * 0.40 + bs * 0.60;
    state.mid     = state.mid * 0.44 + md * 0.56;
    state.high    = state.high * 0.40 + hi * 0.60;
    state.overall = Math.min(1.3, (state.subBass * 0.36 + state.bass * 0.28 + state.mid * 0.22 + state.high * 0.14));
    state.kick    = Math.max(0, state.kick * Math.pow(0.06, dt));
    state.snare   = Math.max(0, state.snare * Math.pow(0.05, dt));
    state.phase  += dt * (1.2 + state.bass * 4.5 * k + state.kick * 6.0);
    state.spinAccum += dt * (state.bass * 1.2 + state.kick * 3.8) * k;
    state.hueShift  += dt * (0.28 + state.high * 1.6 * k + state.kick * 2.2);
    state.glitchTimer -= dt;
    if (state.glitchTimer <= 0 && (state.snare > 0.45 || state.kick > 0.65)) {
      state.glitchSeed = Math.floor(Math.random() * 9999);
      state.glitchTimer = 0.06 + Math.random() * 0.08;
    }

    // Update compact live UI meter & pulsing vignette
    updateLiveUI(k);
  }

  function updateLiveUI(k) {
    if (_ui) {
      var bars = _ui.meterBars;
      if (bars) {
        for (var i = 0; i < bars.length; i++) {
          var v = Math.min(1, state.bins64[i * 7] * (0.85 + 0.45 * k));
          bars[i].style.height = Math.max(3, Math.round(v * 14)) + 'px';
        }
      }
      if (_ui.led) {
        var meta = getModeMeta(state.mode);
        _ui.led.style.background = state.kick > 0.45 ? '#fff' : meta.color;
        _ui.led.style.boxShadow = '0 0 ' + Math.round(6 + state.kick * 14) + 'px ' + meta.color;
        _ui.led.style.transform = 'scale(' + (1 + state.kick * 0.42).toFixed(2) + ')';
      }
      if (_ui.srcTag) {
        _ui.srcTag.textContent = state.demoActive ? '试听脉冲' : 'LIVE FFT';
        _ui.srcTag.style.color = state.demoActive ? '#ffd580' : '#72ffbe';
      }
      if (_ui.toggleBtn) {
        var m = getModeMeta(state.mode);
        _ui.toggleBtn.style.boxShadow = state.enabled
          ? ('0 0 ' + Math.round(10 + state.kick * 20) + 'px ' + m.color + '88')
          : '';
      }
    }
    if (_vignette) {
      if (!state.enabled) {
        _vignette.style.opacity = '0';
      } else {
        var mm = getModeMeta(state.mode);
        var e = Math.min(1, (state.kick * 0.72 + state.drop * 0.45 + state.subBass * 0.25) * Math.min(1.4, k * 0.78));
        _vignette.style.boxShadow = 'inset 0 0 ' + Math.round(90 + e * 140) + 'px ' + Math.round(8 + e * 22) + 'px ' + mm.color;
        _vignette.style.opacity = (0.06 + e * 0.48).toFixed(3);
      }
    }
  }

  /**
   * Non-destructive pre-render chaos pass. Every buffer/uniform/transform touched here
   * is cleanly restored in restorePostRender() right after renderer.render()!
   */
  function applyPreRender(ctx) {
    if (!state.enabled || !ctx || !ctx.obj || !ctx.obj.geometry || !ctx.camera) return false;
    var geo = ctx.obj.geometry;
    var posAttr = geo.attributes && geo.attributes.position;
    var colAttr = geo.attributes && geo.attributes.color;
    if (!posAttr || !colAttr) return false;

    var pos = posAttr.array;
    var col = colAttr.array;
    var n = Math.min(posAttr.count, colAttr.count);
    var len = n * 3;
    if (!_bak.pos || _bak.pos.length < len) {
      _bak.pos = new Float32Array(len);
      _bak.col = new Float32Array(len);
    }
    _bak.pos.set(pos.subarray(0, len));
    _bak.col.set(col.subarray(0, len));
    _bak.len = len;
    _bak.geo = geo;
    _bak.obj = ctx.obj;
    _bak.cam = ctx.camera;
    _bak.mat = ctx.material || null;
    _bak.mMat = ctx.mosaicMat || null;

    _bak.camX = ctx.camera.position.x;
    _bak.camY = ctx.camera.position.y;
    _bak.camZ = ctx.camera.position.z;
    _bak.camRZ = ctx.camera.rotation.z;
    _bak.rotX = ctx.obj.rotation.x;
    _bak.rotY = ctx.obj.rotation.y;
    _bak.rotZ = ctx.obj.rotation.z;
    _bak.scX = ctx.obj.scale.x;
    _bak.scY = ctx.obj.scale.y;
    _bak.scZ = ctx.obj.scale.z;

    if (_bak.mat) { _bak.pSize = _bak.mat.size; _bak.pOp = _bak.mat.opacity; }
    if (_bak.mMat && _bak.mMat.uniforms) {
      _bak.mCell = _bak.mMat.uniforms.uCellWorld.value;
      _bak.mSpec = _bak.mMat.uniforms.uSpecBoost.value;
      _bak.mSpark = _bak.mMat.uniforms.uSparkle.value;
      _bak.mOp = _bak.mMat.uniforms.uOpacity.value;
    }

    var k = state.intensity;
    var kick = state.kick;
    var snare = state.snare;
    var drop = state.drop;
    var sub = state.subBass;
    var bass = state.bass;
    var mid = state.mid;
    var high = state.high;
    var ph = state.phase;
    var mode = state.mode;
    var bins = state.bins64;
    var gSeed = state.glitchSeed;
    var hShift = state.hueShift;

    // Flags for hell_combo vs focused modes
    var doQuake  = (mode === 'bass_quake'   || mode === 'hell_combo');
    var doWave   = (mode === 'aurora_wave'  || mode === 'hell_combo');
    var doGlitch = (mode === 'cyber_glitch' || mode === 'hell_combo');
    var doNova   = (mode === 'supernova'    || mode === 'hell_combo');
    var doVortex = (mode === 'vortex_rave'  || mode === 'hell_combo');
    var doEqWall = (mode === 'dj_eq_wall');
    var doHeart  = (mode === 'heart_strobe' || mode === 'hell_combo');

    var comboAtten = (mode === 'hell_combo') ? 0.62 : 1.0;

    // 1. Transform / Camera punch
    var sPump = 1.0;
    var camShake = 0, camZoom = 0, camRoll = 0;
    if (doQuake) {
      sPump += (kick * 0.28 + sub * 0.16) * k * comboAtten;
      camShake += (kick * 22 + sub * 8) * k * comboAtten;
      camZoom -= (kick * 78 + drop * 62) * k * comboAtten;
      camRoll += Math.sin(ph * 1.9) * (kick * 0.06 + drop * 0.04) * k * comboAtten;
    }
    if (doHeart) {
      var lub = (Math.sin(ph * 2.4) > 0.72 ? 0.16 : 0) + kick * 0.24;
      sPump += lub * k * comboAtten;
      camZoom -= lub * 110 * k * comboAtten;
    }
    if (doVortex) {
      ctx.obj.rotation.z += Math.sin(state.spinAccum * 0.7) * (0.28 + kick * 0.42) * k * comboAtten;
      ctx.obj.rotation.y += (kick * 0.24 + drop * 0.35) * Math.sin(ph * 0.8) * k * comboAtten;
    }
    if (doGlitch && (snare > 0.32 || kick > 0.55)) {
      camShake += (snare * 18 + kick * 12) * k * comboAtten;
      camRoll += ((fastHash(gSeed) - 0.5) * 0.11 * snare) * k * comboAtten;
    }
    ctx.obj.scale.set(_bak.scX * sPump, _bak.scY * sPump, _bak.scZ * sPump);

    if (camShake > 0.1) {
      ctx.camera.position.x += (fastHash(gSeed + 1.3) - 0.5) * camShake * 2;
      ctx.camera.position.y += (fastHash(gSeed + 7.1) - 0.5) * camShake * 2;
    }
    ctx.camera.position.z = Math.max(210, _bak.camZ + camZoom);
    ctx.camera.rotation.z += camRoll;

    // 2. Material / Shader boost (sizes jump + blinding specular fire on drops!)
    var sizePulse = 1.0 + (kick * 0.36 + sub * 0.18 + high * 0.12) * k * (mode === 'hell_combo' ? 0.85 : 1.0);
    if (_bak.mat) {
      _bak.mat.size = Math.min(72, _bak.pSize * sizePulse);
      _bak.mat.opacity = Math.min(1.0, _bak.pOp + kick * 0.12 * k);
    }
    if (_bak.mMat && _bak.mMat.uniforms) {
      var capBoost = n >= 20000 ? 0.42 : 1.0;
      _bak.mMat.uniforms.uCellWorld.value = _bak.mCell * (1.0 + (sizePulse - 1.0) * 0.85 * capBoost);
      _bak.mMat.uniforms.uSpecBoost.value = _bak.mSpec + (kick * 0.95 + high * 0.45) * k;
      _bak.mMat.uniforms.uSparkle.value   = _bak.mSpark + (kick * 1.15 + high * 0.85) * k;
      _bak.mMat.uniforms.uOpacity.value   = Math.min(1.0, _bak.mOp + kick * 0.15);
    }

    // 3. Per-vertex Hell-Tier displacement & neon rave color waves
    var glitchActive = doGlitch && (snare > 0.25 || kick > 0.45 || drop > 0.3);
    var glitchSliceY1 = (fastHash(gSeed + 2.1) - 0.5) * 440;
    var glitchSliceY2 = (fastHash(gSeed + 5.7) - 0.5) * 440;
    var glitchAmt = (snare * 135 + kick * 95) * k * comboAtten;
    var novaForce = (kick * kick * 240 + drop * 190 + sub * 45) * k * comboAtten;
    var quakeZ = (kick * 115 + sub * 55) * k * comboAtten;
    var waveAmp = (85 + bass * 135 + kick * 105) * k * comboAtten;
    var twistAmp = (0.0022 + mid * 0.0038 + kick * 0.0052) * k * comboAtten;
    var hueMix = (mode === 'heart_strobe' ? (0.35 + kick * 0.48) : (mode === 'hell_combo' ? (0.28 + drop * 0.44 + kick * 0.22) : (kick * 0.32))) * Math.min(1.2, k * 0.85);
    var flash = Math.min(0.65, (kick * 0.34 + drop * 0.28 + (doGlitch && snare > 0.5 ? 0.22 : 0)) * Math.min(1.3, k));

    var neoR = 0, neoG = 0, neoB = 0;
    var doNeonWave = doHeart || doWave || doEqWall || (mode === 'hell_combo');
    var fastStride = n > 28000 ? 1 : 1; // keep every particle alive in 60K too!

    for (var i = 0; i < n; i += fastStride) {
      var i3 = i * 3;
      var x = pos[i3], y = pos[i3 + 1], z = pos[i3 + 2];
      var r = col[i3], g = col[i3 + 1], b = col[i3 + 2];
      var dist = Math.sqrt(x * x + y * y) + 0.001;
      var binIdx = Math.min(63, Math.max(0, Math.floor(((x + 256) / 512) * 64)));
      var bv = bins[binIdx];

      if (doQuake) {
        var ring = Math.sin(dist * 0.042 - ph * 5.2);
        z += ring * quakeZ + (bv - 0.15) * 68 * k * comboAtten;
        var radKick = (kick * 28 + sub * 12) * k * comboAtten * (dist / 260);
        x += (x / dist) * radKick;
        y += (y / dist) * radKick;
      }

      if (doWave) {
        var wZ = Math.sin(x * 0.018 + ph * 3.1) * Math.cos(y * 0.016 - ph * 2.4) * (bv * 1.4 + 0.25) * waveAmp;
        var rWave = Math.sin(dist * 0.032 - ph * 4.4) * (kick * 88 + bass * 52) * k * comboAtten;
        z += wZ + rWave;
        y += (bv - 0.2) * 58 * k * comboAtten * Math.sin(x * 0.02 + ph);
      }

      if (doEqWall) {
        var eqH = (bv * 280 + kick * 65) * k;
        var band = Math.floor(((y + 256) / 512) * 16) / 16;
        if (band < bv * 1.15) {
          z += eqH * 0.85;
          y += (eqH * 0.28) * (y >= 0 ? 1 : -1);
          r = Math.min(1, r * 0.55 + bv * 0.85);
          g = Math.min(1, g * 0.55 + (1 - binIdx / 64) * 0.72 + bv * 0.35);
          b = Math.min(1, b * 0.55 + (binIdx / 64) * 0.95);
        } else {
          r *= 0.32; g *= 0.32; b *= 0.38;
          z -= 60 * k;
        }
      }

      if (doVortex) {
        var ang = twistAmp * dist * Math.sin(ph * 1.15) + (kick * 0.45 * (1 - Math.min(1, dist / 360)) * k * comboAtten);
        var ca = Math.cos(ang), sa = Math.sin(ang);
        var nx = x * ca - y * sa;
        var ny = x * sa + y * ca;
        x = nx; y = ny;
        z += Math.sin(dist * 0.04 - ph * 5.0) * (bass * 95 + kick * 110) * k * comboAtten;
      }

      if (doNova) {
        var h1 = ((i * 2654435761) & 1023) / 1023 - 0.5;
        var h2 = (((i + 17) * 1597334677) & 1023) / 1023 - 0.5;
        var blast = novaForce * (0.28 + Math.abs(h1) * 1.15);
        var d3 = Math.sqrt(x * x + y * y + z * z) + 1.0;
        x += (x / d3 + h1 * 0.45) * blast;
        y += (y / d3 + h2 * 0.45) * blast;
        z += (z / d3 + (h1 - h2) * 0.65) * blast;
      }

      if (glitchActive) {
        var inBand = (Math.abs(y - glitchSliceY1) < 38) || (Math.abs(y - glitchSliceY2) < 28);
        if (inBand) {
          var rowHash = fastHash(Math.floor((y + 300) / 18) + gSeed) - 0.5;
          x += rowHash * glitchAmt * 2.2;
          z += Math.abs(rowHash) * 110 * k * comboAtten;
          // Cyber RGB split flash
          if (rowHash > 0) { r = Math.min(1, r + 0.55); b = Math.min(1, b + 0.45); }
          else             { g = Math.min(1, g + 0.62); b = Math.min(1, b + 0.58); }
        }
      }

      if (doNeonWave && !doEqWall) {
        var hue = hShift + dist * 0.0022 + (x / 512) * 0.45;
        var waveRgb = hslToRgbAdd(hue, 0.92, 0.62);
        neoR = waveRgb[0]; neoG = waveRgb[1]; neoB = waveRgb[2];
        var hm = Math.min(0.85, hueMix * (0.35 + bv * 0.85));
        r = r * (1 - hm) + neoR * hm;
        g = g * (1 - hm) + neoG * hm;
        b = b * (1 - hm) + neoB * hm;
      }

      if (flash > 0.01) {
        var fl = flash * (0.35 + bv * 0.65);
        r = Math.min(1, r + fl);
        g = Math.min(1, g + fl * 0.94);
        b = Math.min(1, b + fl * 1.05);
      }

      pos[i3] = x; pos[i3 + 1] = y; pos[i3 + 2] = z;
      col[i3] = r; col[i3 + 1] = g; col[i3 + 2] = b;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    return true;
  }

  function restorePostRender() {
    if (!_bak.geo || !_bak.len) return;
    var posAttr = _bak.geo.attributes.position;
    var colAttr = _bak.geo.attributes.color;
    posAttr.array.set(_bak.pos.subarray(0, _bak.len));
    colAttr.array.set(_bak.col.subarray(0, _bak.len));
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;

    if (_bak.obj) {
      _bak.obj.rotation.set(_bak.rotX, _bak.rotY, _bak.rotZ);
      _bak.obj.scale.set(_bak.scX, _bak.scY, _bak.scZ);
    }
    if (_bak.cam) {
      _bak.cam.position.set(_bak.camX, _bak.camY, _bak.camZ);
      _bak.cam.rotation.z = _bak.camRZ;
    }
    if (_bak.mat) {
      _bak.mat.size = _bak.pSize;
      _bak.mat.opacity = _bak.pOp;
    }
    if (_bak.mMat && _bak.mMat.uniforms) {
      _bak.mMat.uniforms.uCellWorld.value = _bak.mCell;
      _bak.mMat.uniforms.uSpecBoost.value = _bak.mSpec;
      _bak.mMat.uniforms.uSparkle.value = _bak.mSpark;
      _bak.mMat.uniforms.uOpacity.value = _bak.mOp;
    }
    _bak.geo = null; _bak.len = 0;
  }

  function injectStyles() {
    if (document.getElementById('lmRiotStyle')) return;
    var s = document.createElement('style');
    s.id = 'lmRiotStyle';
    s.textContent = [
      '#lmRiotVignette{position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity 0.08s linear;}',
      '#lmRiotToggleBtn.active{background:linear-gradient(135deg,rgba(255,66,110,0.45),rgba(255,168,42,0.42))!important;border-color:rgba(255,214,120,0.92)!important;color:#fff!important;}',
      '#lmRiotRow{display:none;align-items:center;justify-content:center;gap:6px;padding:4px 9px;margin:2px auto 1px;border-radius:14px;border:1px solid rgba(255,130,90,0.34);background:rgba(12,8,20,0.82);backdrop-filter:blur(10px);flex-wrap:wrap;max-width:96vw;pointer-events:auto;position:relative;z-index:6;}',
      '#lmRiotRow.open{display:flex;}',
      '.lmr-modes{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;}',
      '.lmr-chip{display:inline-flex;align-items:center;gap:2px;padding:3px 8px;border-radius:999px;border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.06);color:#e9f1ff;font-size:10.5px;cursor:pointer;white-space:nowrap;transition:all 0.14s;pointer-events:auto;}',
      '.lmr-chip:hover{border-color:rgba(255,200,120,0.6);background:rgba(255,150,90,0.18);}',
      '.lmr-chip.active{color:#fff;font-weight:600;border-color:var(--rc,#ff6a1a);background:rgba(255,110,60,0.28);box-shadow:0 0 10px var(--rc,#ff6a1a);}',
      '.lmr-ctrl{display:inline-flex;align-items:center;gap:5px;padding-left:4px;font-size:10.5px;color:#ffe6bf;white-space:nowrap;}',
      '.lmr-meter{display:inline-flex;align-items:flex-end;gap:2px;height:14px;padding:0 2px;}',
      '.lmr-meter i{width:2.5px;height:4px;border-radius:2px;background:linear-gradient(to top,#ff4d2e,#ffd04d);display:block;transition:height 0.05s linear;}',
      '.lmr-led{width:7px;height:7px;border-radius:50%;background:#ff4d2e;display:inline-block;transition:transform 0.05s linear;}',
      '.lmr-src{font-size:9.5px;font-weight:700;letter-spacing:0.3px;padding:1px 5px;border-radius:999px;background:rgba(255,255,255,0.09);}',
      '@media(max-width:600px){#lmRiotRow{gap:4px;padding:4px 6px;}.lmr-chip{padding:2.5px 6.5px;font-size:10px;}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function mount(opts) {
    injectStyles();
    opts = opts || {};
    var shapeBar = document.getElementById('lmShapeBar');
    var tuneRow = document.getElementById('lmFxTuningRow');
    var host = (tuneRow && tuneRow.parentNode) || (shapeBar && shapeBar.parentNode) || document.querySelector('#ui .bottom-console');
    if (!host) return;

    if (!_vignette) {
      _vignette = document.createElement('div');
      _vignette.id = 'lmRiotVignette';
      document.body.appendChild(_vignette);
    }

    if (document.getElementById('lmRiotToggleBtn')) return;

    var toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.id = 'lmRiotToggleBtn';
    toggleBtn.className = 'lmfx-btn';
    toggleBtn.title = '开启后全部粒子跟着音乐鼓点狂飙（支持 8 种地狱级模式）';
    toggleBtn.innerHTML = '🎵 音乐躁动';
    if (shapeBar) shapeBar.appendChild(toggleBtn);
    else host.appendChild(toggleBtn);

    var row = document.createElement('div');
    row.id = 'lmRiotRow';
    row.innerHTML =
      '<div class="lmr-modes">' +
      MODES.map(function (m) {
        return '<button type="button" class="lmr-chip' + (m.id === state.mode ? ' active' : '') + '" data-rmode="' + m.id + '" style="--rc:' + m.color + '" title="' + m.desc + '">' + m.icon + ' ' + m.label + '</button>';
      }).join('') +
      '</div>' +
      '<div class="lmr-ctrl">' +
        '<span class="lmr-led" id="lmRiotLed"></span>' +
        '<span class="lmr-meter" id="lmRiotMeter">' + '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>' + '</span>' +
        '<span class="lmr-src" id="lmRiotSrc">LIVE FFT</span>' +
        '<span>狂暴</span>' +
        '<input type="range" class="lmfx-rng" id="lmRiotPower" min="0.4" max="2.5" step="0.05" value="' + state.intensity.toFixed(2) + '" style="width:68px;">' +
        '<span id="lmRiotPowerVal" style="min-width:30px;color:#ffd98e;font-weight:600;">' + state.intensity.toFixed(1) + 'x</span>' +
      '</div>';

    if (tuneRow) host.insertBefore(row, tuneRow);
    else host.appendChild(row);

    var led = row.querySelector('#lmRiotLed');
    var srcTag = row.querySelector('#lmRiotSrc');
    var meterBars = Array.from(row.querySelectorAll('#lmRiotMeter i'));
    var pwrSlider = row.querySelector('#lmRiotPower');
    var pwrVal = row.querySelector('#lmRiotPowerVal');

    _ui = { toggleBtn: toggleBtn, row: row, led: led, srcTag: srcTag, meterBars: meterBars };

    toggleBtn.addEventListener('click', function () {
      state.enabled = !state.enabled;
      toggleBtn.classList.toggle('active', state.enabled);
      row.classList.toggle('open', state.enabled);
      toggleBtn.innerHTML = state.enabled ? '🔥 躁动中' : '🎵 音乐躁动';
      if (!state.enabled && _vignette) _vignette.style.opacity = '0';
      if (state.enabled && opts.onEnable) opts.onEnable();
      if (opts.notify) {
        var meta = getModeMeta(state.mode);
        opts.notify(state.enabled
          ? (meta.icon + ' 音乐躁动已开启：' + meta.label + '（可切换 8 种地狱级模式）')
          : '🎵 音乐躁动已关闭，已恢复原始静止/特效状态');
      }
    });

    row.querySelectorAll('[data-rmode]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        state.mode = chip.getAttribute('data-rmode');
        row.querySelectorAll('[data-rmode]').forEach(function (x) { x.classList.toggle('active', x === chip); });
        var meta = getModeMeta(state.mode);
        state.kick = Math.max(state.kick, 0.9); // immediate punch preview!
        if (opts.notify) opts.notify(meta.icon + ' 已切换音乐躁动：' + meta.label + ' — ' + meta.desc);
      });
    });

    pwrSlider.addEventListener('input', function () {
      state.intensity = parseFloat(pwrSlider.value) || 1.25;
      pwrVal.textContent = state.intensity.toFixed(1) + 'x';
    });
  }

  window.__lmMusicRiot = {
    version: 1,
    modes: MODES,
    get enabled() { return state.enabled; },
    get mode() { return state.mode; },
    get bass() { return state.bass; },
    get high() { return state.high; },
    get kick() { return state.kick; },
    get intensity() { return state.intensity; },
    mount: mount,
    updateAudioFeatures: updateAudioFeatures,
    applyPreRender: applyPreRender,
    restorePostRender: restorePostRender
  };
})();
