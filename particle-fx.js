/*! particle-fx.js v1 — Real Blender 5.3.1 Particle Shapes (Diamond / Crystal Snowflake / Sakura / Pixel / Dot) + Photo Dominant 3-Color Palette Extractor */
(function () {
  if (window.__lmParticleFX && window.__lmParticleFX.version === 1) return;

  var SHAPES = [
    { id: 'dot',       icon: '✨', label: '光点', sizeMul: 1.0,  blend: 'add',    opacity: 0.94, url: null },
    { id: 'diamond',   icon: '💎', label: '碎钻', sizeMul: 1.28, blend: 'add',    opacity: 0.96, url: './assets/particle_diamond.png?v=20270101a' },
    { id: 'snowflake', icon: '❄️', label: '冰晶', sizeMul: 1.36, blend: 'normal', opacity: 0.92, url: './assets/crystal_snowflake.png?v=20261231a' },
    { id: 'sakura',    icon: '🌸', label: '樱花', sizeMul: 1.42, blend: 'normal', opacity: 0.95, url: './assets/particle_sakura.png?v=20270101a' },
    { id: 'pixel',     icon: '▣',  label: '像素', sizeMul: 1.18, blend: 'normal', opacity: 0.92, url: null }
  ];

  var _texCache = {};

  function buildPixelTexture(THREE) {
    var c = document.createElement('canvas'); c.width = 64; c.height = 64;
    var g = c.getContext('2d');
    var pad = 8, sz = 48, r = 9;
    g.clearRect(0, 0, 64, 64);
    // Crisp beveled glass cyber micro-cube
    g.beginPath();
    g.moveTo(pad + r, pad); g.lineTo(pad + sz - r, pad); g.quadraticCurveTo(pad + sz, pad, pad + sz, pad + r);
    g.lineTo(pad + sz, pad + sz - r); g.quadraticCurveTo(pad + sz, pad + sz, pad + sz - r, pad + sz);
    g.lineTo(pad + r, pad + sz); g.quadraticCurveTo(pad, pad + sz, pad, pad + sz - r);
    g.lineTo(pad, pad + r); g.quadraticCurveTo(pad, pad, pad + r, pad);
    g.closePath();
    var grad = g.createLinearGradient(pad, pad, pad + sz, pad + sz);
    grad.addColorStop(0.0, 'rgba(255,255,255,0.98)');
    grad.addColorStop(0.5, 'rgba(222,244,255,0.88)');
    grad.addColorStop(1.0, 'rgba(180,224,255,0.74)');
    g.fillStyle = grad; g.fill();
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.96)'; g.stroke();
    // Inner crisp highlight facet
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.fillRect(pad + 6, pad + 6, sz - 12, 10);
    return new THREE.CanvasTexture(c);
  }

  function getShapeMeta(id) {
    for (var i = 0; i < SHAPES.length; i++) if (SHAPES[i].id === id) return SHAPES[i];
    return SHAPES[0];
  }

  function getTextureForShape(THREE, shapeId, fallbackDotTex) {
    if (shapeId === 'dot') return fallbackDotTex;
    if (_texCache[shapeId]) return _texCache[shapeId];
    if (shapeId === 'pixel') {
      _texCache.pixel = buildPixelTexture(THREE);
      return _texCache.pixel;
    }
    var meta = getShapeMeta(shapeId);
    if (!meta.url) return fallbackDotTex;
    var tl = new THREE.TextureLoader();
    var tex = tl.load(meta.url);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    _texCache[shapeId] = tex;
    return tex;
  }

  function rgbToHex(r, g, b) {
    var h = function (v) { var s = Math.max(0, Math.min(255, Math.round(v))).toString(16); return s.length < 2 ? '0' + s : s; };
    return '#' + h(r) + h(g) + h(b);
  }

  function saturation(r, g, b) {
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    return mx === 0 ? 0 : (mx - mn) / mx;
  }

  function colorDist(a, b) {
    return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  }

  /**
   * Extract 3 harmonious vibrant dominant hex colors from an image/canvas/HTMLVideoElement/Texture!
   * Fast weighted K-means over a 64x64 sample (ignores pure black/white backgrounds).
   */
  function extractPalette(sourceImg) {
    if (!sourceImg) return null;
    try {
      var c = document.createElement('canvas'); c.width = 64; c.height = 64;
      var ctx = c.getContext('2d');
      ctx.drawImage(sourceImg, 0, 0, 64, 64);
      var data = ctx.getImageData(0, 0, 64, 64).data;
      var samples = [];
      for (var i = 0; i < data.length; i += 4) {
        var r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a < 128) continue;
        var lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum < 22 || lum > 242) continue;
        var sat = saturation(r, g, b);
        if (sat < 0.12 && (lum < 50 || lum > 210)) continue;
        samples.push([r, g, b, 1 + sat * 2.4]);
      }
      if (samples.length < 12) return ['#7fd8ff', '#ff9ecd', '#ffe294'];

      // Seed 6 candidates spread cleanly by luminance + pick top 3 well-separated vibrant clusters!
      var k = 6;
      var centroids = [];
      for (var ci = 0; ci < k; ci++) {
        var pick = samples[Math.floor((ci / k) * samples.length)];
        centroids.push([pick[0], pick[1], pick[2]]);
      }
      for (var iter = 0; iter < 6; iter++) {
        var sums = [], wts = [];
        for (var j = 0; j < k; j++) { sums.push([0, 0, 0]); wts.push(0); }
        for (var si = 0; si < samples.length; si++) {
          var s = samples[si], best = 0, bestD = 1e9;
          for (var cj = 0; cj < k; cj++) {
            var d = colorDist(s, centroids[cj]);
            if (d < bestD) { bestD = d; best = cj; }
          }
          var w = s[3];
          sums[best][0] += s[0] * w; sums[best][1] += s[1] * w; sums[best][2] += s[2] * w; wts[best] += w;
        }
        for (var j2 = 0; j2 < k; j2++) {
          if (wts[j2] > 0) {
            centroids[j2] = [sums[j2][0] / wts[j2], sums[j2][1] / wts[j2], sums[j2][2] / wts[j2]];
          }
        }
      }

      // Score clusters by weight * (0.4 + saturation), pick 3 visually distinct colors
      var ranked = centroids.map(function (col, idx) {
        var wt = 0;
        for (var si = 0; si < samples.length; si++) {
          if (colorDist(samples[si], col) < 62) wt += samples[si][3];
        }
        var sat = saturation(col[0], col[1], col[2]);
        // Lift dark extracted colors brightly so particles ALWAYS glow vividly against deep space!
        var peak = Math.max(col[0], col[1], col[2], 1);
        var lift = peak < 185 ? (195 / peak) : 1.08;
        var out = [Math.min(255, col[0] * lift), Math.min(255, col[1] * lift), Math.min(255, col[2] * lift)];
        return { rgb: out, score: wt * (0.35 + sat * 1.4) };
      }).sort(function (a, b) { return b.score - a.score; });

      var picked = [];
      for (var ri = 0; ri < ranked.length && picked.length < 3; ri++) {
        var cand = ranked[ri].rgb;
        var far = picked.every(function (p) { return colorDist(p, cand) >= 58; });
        if (far) picked.push(cand);
      }
      while (picked.length < 3 && ranked[picked.length]) picked.push(ranked[picked.length].rgb);
      while (picked.length < 3) picked.push([140, 210, 255]);
      return picked.map(function (rgb) { return rgbToHex(rgb[0], rgb[1], rgb[2]); });
    } catch (e) {
      return null;
    }
  }

  var DENSITIES_DOT = [
    { kind: 'cloud', idx: 0, n: 80,  label: '0.6W' },
    { kind: 'cloud', idx: 1, n: 100, label: '1.0W' },
    { kind: 'cloud', idx: 2, n: 128, label: '1.6W' },
    { kind: 'cloud', idx: 3, n: 150, label: '2.2W' },
    { kind: 'cloud', idx: 4, n: 180, label: '3.2W' },
    { kind: 'cloud', idx: 5, n: 225, label: '5.0W' },
    { kind: 'cloud', idx: 6, n: 245, label: '6.0W' }
  ];
  var DENSITIES_SHAPE = [
    { kind: 'mosaic', n: 18,  label: '大颗(324)' },
    { kind: 'mosaic', n: 26,  label: '标准(676)' },
    { kind: 'mosaic', n: 38,  label: '细密(1.4K)' },
    { kind: 'cloud', idx: 1, n: 100, label: '1.0W' },
    { kind: 'cloud', idx: 2, n: 128, label: '1.6W' },
    { kind: 'cloud', idx: 3, n: 150, label: '2.2W' },
    { kind: 'cloud', idx: 4, n: 180, label: '3.2W' },
    { kind: 'cloud', idx: 5, n: 225, label: '5.0W' },
    { kind: 'cloud', idx: 6, n: 245, label: '6.0W' }
  ];

  var _tuningRefs = null;

  function injectStyles() {
    if (document.getElementById('lmFxStyle')) return;
    var s = document.createElement('style');
    s.id = 'lmFxStyle';
    s.textContent = [
      '#lmShapeBar{display:flex;align-items:center;justify-content:center;gap:8px;padding:4px 12px 2px;flex-wrap:wrap;max-width:100%;pointer-events:auto;position:relative;z-index:5;}',
      '#lmShapeBar::-webkit-scrollbar{display:none;}',
      '#lmFxTuningRow{display:flex;align-items:center;justify-content:center;gap:14px;padding:6px 14px;margin:4px auto 2px;border-radius:999px;border:1px solid rgba(150,220,255,0.22);background:rgba(8,14,26,0.72);backdrop-filter:blur(8px);flex-wrap:wrap;max-width:96vw;pointer-events:auto;position:relative;z-index:5;}',
      '.lmfx-tune{display:inline-flex;align-items:center;gap:8px;font-size:12px;color:rgba(230,242,255,0.9);white-space:nowrap;pointer-events:auto;}',
      '.lmfx-tune-lbl{color:rgba(165,212,255,0.88);font-weight:500;}',
      '.lmfx-tune-val{min-width:56px;text-align:left;color:#ffe6a6;font-size:10.5px;font-variant-numeric:tabular-nums;font-weight:600;}',
      '.lmfx-tune-val.sz{min-width:26px;}',
      '.lmfx-rng{-webkit-appearance:none;appearance:none;width:108px;height:4px;border-radius:999px;background:rgba(255,255,255,0.22);outline:none;cursor:pointer;pointer-events:auto;}',
      '.lmfx-rng::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:12px;height:12px;border-radius:50%;background:linear-gradient(135deg,#8be4ff,#ffd38c);border:1px solid #fff;box-shadow:0 0 8px rgba(135,220,255,0.55);cursor:pointer;}',
      '.lmfx-rng::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:linear-gradient(135deg,#8be4ff,#ffd38c);border:1px solid #fff;cursor:pointer;}',
      '.lmfx-step{width:24px;height:24px;line-height:22px;text-align:center;border-radius:50%;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.08);color:#fff;font-size:13px;padding:0;cursor:pointer;pointer-events:auto;}',
      '.lmfx-step:hover{background:rgba(120,210,255,0.28);}',
      '.lmfx-btn{display:inline-flex;align-items:center;gap:4px;padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,0.16);background:rgba(12,16,30,0.68);color:#edf4ff;font-size:12px;font-weight:500;cursor:pointer;white-space:nowrap;transition:all 0.16s;touch-action:manipulation;line-height:1.2;pointer-events:auto;flex-shrink:0;}',
      '.lmfx-btn:hover{background:rgba(110,208,255,0.18);border-color:rgba(140,224,255,0.55);}',
      '.lmfx-btn.active{background:linear-gradient(135deg,rgba(110,220,255,0.28),rgba(255,168,214,0.28));border-color:rgba(255,220,152,0.82);color:#fff;box-shadow:0 0 12px rgba(150,218,255,0.28);}',
      '.lmfx-btn.palette{border-color:rgba(255,212,126,0.44);background:rgba(255,196,92,0.12);color:#ffeec6;}',
      '.lmfx-swatches{display:inline-flex;align-items:center;gap:2px;margin-left:2px;}',
      '.lmfx-dot{width:8px;height:8px;border-radius:50%;border:1px solid rgba(255,255,255,0.55);display:inline-block;}',
      '.lmfx-sep{width:1px;height:14px;background:rgba(255,255,255,0.16);margin:0 1px;}',
      '@media(max-width:600px){#lmShapeBar{gap:8px;padding:4px 12px 2px;}#lmFxTuningRow{gap:8px;padding:6px 10px;flex-wrap:nowrap;}.lmfx-rng{width:72px;}.lmfx-btn{padding:6px 11px;font-size:12px;}.lmfx-tune-val{min-width:42px;font-size:11px;}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function mountBar(containerEl, opts) {
    injectStyles();
    if (document.getElementById('lmShapeBar')) return;
    var curShape = opts.initial || 'dot';
    var bar = document.createElement('div');
    bar.id = 'lmShapeBar';
    bar.innerHTML = SHAPES.map(function (sh) {
      return '<button type="button" class="lmfx-btn' + (sh.id === curShape ? ' active' : '') + '" data-shape="' + sh.id + '">' + sh.icon + ' ' + sh.label + '</button>';
    }).join('') +
      '<span class="lmfx-sep"></span>' +
      '<button type="button" class="lmfx-btn palette" id="lmExtractPalBtn" title="从当前照片提取 3 种主色调染满整片星云">🎨 照片提色<span class="lmfx-swatches" id="lmPalSwatches"></span></button>' +
      '<button type="button" class="lmfx-btn" id="lmResetPalBtn" style="display:none;" title="还原照片原本色彩">↺ 原色</button>';

    var tuneRow = document.createElement('div');
    tuneRow.id = 'lmFxTuningRow';
    tuneRow.innerHTML =
      '<div class="lmfx-tune">' +
        '<span class="lmfx-tune-lbl">密度</span>' +
        '<button type="button" class="lmfx-step" id="lmDenDec" title="降低密度">−</button>' +
        '<input type="range" class="lmfx-rng" id="lmDenSlider" min="0" max="6" step="1" value="4">' +
        '<button type="button" class="lmfx-step" id="lmDenInc" title="提高密度">+</button>' +
        '<span class="lmfx-tune-val" id="lmDenVal">3.2W</span>' +
      '</div>' +
      '<span class="lmfx-sep"></span>' +
      '<div class="lmfx-tune">' +
        '<span class="lmfx-tune-lbl">大小</span>' +
        '<input type="range" class="lmfx-rng" id="lmSzSlider" min="0.6" max="5" step="0.1" value="0.9">' +
        '<span class="lmfx-tune-val sz" id="lmSzVal">0.9</span>' +
      '</div>';

    var pb = containerEl.querySelector('.playback-controls');
    if (pb) {
      containerEl.insertBefore(bar, pb);
      containerEl.insertBefore(tuneRow, pb);
    } else {
      containerEl.appendChild(bar);
      containerEl.appendChild(tuneRow);
    }

    var denSlider = tuneRow.querySelector('#lmDenSlider');
    var denVal = tuneRow.querySelector('#lmDenVal');
    var denDec = tuneRow.querySelector('#lmDenDec');
    var denInc = tuneRow.querySelector('#lmDenInc');
    var szSlider = tuneRow.querySelector('#lmSzSlider');
    var szVal = tuneRow.querySelector('#lmSzVal');

    function getList() { return curShape === 'dot' ? DENSITIES_DOT : DENSITIES_SHAPE; }

    function applyDensityStop(stopIdx, notify) {
      var list = getList();
      var idx = Math.max(0, Math.min(list.length - 1, stopIdx));
      var item = list[idx];
      denSlider.max = String(list.length - 1);
      denSlider.value = String(idx);
      denVal.textContent = item.label;
      if (notify && opts.onDensitySelect) opts.onDensitySelect(item);
      else if (notify && opts.onDensityChange) opts.onDensityChange(item.n, item.label);
    }

    function syncTuning(state) {
      if (!state) return;
      if (state.shape) {
        curShape = state.shape;
        bar.querySelectorAll('[data-shape]').forEach(function (x) {
          x.classList.toggle('active', x.getAttribute('data-shape') === curShape);
        });
      }
      var list = getList();
      denSlider.max = String(list.length - 1);
      var matchIdx = -1;
      if (curShape === 'dot') {
        for (var i = 0; i < list.length; i++) if (list[i].idx === state.densityIdx) { matchIdx = i; break; }
        if (matchIdx < 0) matchIdx = Math.min(list.length - 1, 4);
      } else {
        var gn = state.mosaicGridN || 26;
        for (var j = 0; j < list.length; j++) if (list[j].n === gn) { matchIdx = j; break; }
        if (matchIdx < 0) {
          for (var k = 0; k < list.length; k++) if (list[k].kind === 'cloud' && list[k].idx === state.densityIdx) { matchIdx = k; break; }
        }
        if (matchIdx < 0) matchIdx = 1;
      }
      denSlider.value = String(matchIdx);
      denVal.textContent = list[matchIdx].label;
      if (typeof state.size === 'number' && !isNaN(state.size)) {
        szSlider.value = String(state.size.toFixed(1));
        szVal.textContent = state.size.toFixed(1);
      }
    }
    _tuningRefs = { syncTuning: syncTuning };

    denSlider.addEventListener('input', function () {
      applyDensityStop(parseInt(denSlider.value, 10) || 0, true);
    });
    denDec.addEventListener('click', function () {
      applyDensityStop((parseInt(denSlider.value, 10) || 0) - 1, true);
    });
    denInc.addEventListener('click', function () {
      applyDensityStop((parseInt(denSlider.value, 10) || 0) + 1, true);
    });
    szSlider.addEventListener('input', function () {
      var v = parseFloat(szSlider.value) || 0.9;
      szVal.textContent = v.toFixed(1);
      if (opts.onSizeChange) opts.onSizeChange(v);
    });

    bar.querySelectorAll('[data-shape]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-shape');
        curShape = id;
        bar.querySelectorAll('[data-shape]').forEach(function (x) { x.classList.toggle('active', x === btn); });
        if (opts.onShapeChange) opts.onShapeChange(id, getShapeMeta(id));
        if (opts.getState) syncTuning(opts.getState());
      });
    });

    if (opts.getState) syncTuning(opts.getState());

    var extBtn = bar.querySelector('#lmExtractPalBtn');
    var rstBtn = bar.querySelector('#lmResetPalBtn');
    var swBox = bar.querySelector('#lmPalSwatches');

    function showSwatches(cols) {
      if (!swBox) return;
      if (!cols || !cols.length) { swBox.innerHTML = ''; return; }
      swBox.innerHTML = cols.map(function (hx) { return '<i class="lmfx-dot" style="background:' + hx + '"></i>'; }).join('');
    }

    extBtn.addEventListener('click', function () {
      var res = opts.onExtractPalette ? opts.onExtractPalette() : null;
      if (res && res.length) {
        showSwatches(res);
        rstBtn.style.display = '';
      }
    });
    rstBtn.addEventListener('click', function () {
      showSwatches(null);
      rstBtn.style.display = 'none';
      if (opts.onResetPalette) opts.onResetPalette();
    });
  }

  window.__lmParticleFX = {
    version: 2,
    shapes: SHAPES,
    getShapeMeta: getShapeMeta,
    getTextureForShape: getTextureForShape,
    extractPalette: extractPalette,
    mountBar: mountBar,
    syncTuning: function (st) { if (_tuningRefs) _tuningRefs.syncTuning(st); }
  };
})();
