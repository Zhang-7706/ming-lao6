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

  var DENSITIES = [
    { n: 18, label: '大颗' },
    { n: 26, label: '标准' },
    { n: 38, label: '细密' }
  ];

  function injectStyles() {
    if (document.getElementById('lmFxStyle')) return;
    var s = document.createElement('style');
    s.id = 'lmFxStyle';
    s.textContent = [
      '#lmShapeBar{display:flex;align-items:center;justify-content:center;gap:5px;padding:2px 4px 1px;flex-wrap:wrap;max-width:100%;pointer-events:auto;position:relative;z-index:5;}',
      '.lmfx-btn{display:inline-flex;align-items:center;gap:3px;padding:4px 9px;border-radius:999px;border:1px solid rgba(255,255,255,0.16);background:rgba(12,16,30,0.68);color:#edf4ff;font-size:11px;font-weight:500;cursor:pointer;white-space:nowrap;transition:all 0.16s;touch-action:manipulation;line-height:1.2;pointer-events:auto;}',
      '.lmfx-btn:hover{background:rgba(110,208,255,0.18);border-color:rgba(140,224,255,0.55);}',
      '.lmfx-btn.active{background:linear-gradient(135deg,rgba(110,220,255,0.28),rgba(255,168,214,0.28));border-color:rgba(255,220,152,0.82);color:#fff;box-shadow:0 0 12px rgba(150,218,255,0.28);}',
      '.lmfx-btn.palette{border-color:rgba(255,212,126,0.44);background:rgba(255,196,92,0.12);color:#ffeec6;}',
      '#lmMosaicDensity{display:inline-flex;align-items:center;gap:3px;padding:1px 3px;border-radius:999px;border:1px solid rgba(150,220,255,0.24);background:rgba(10,16,32,0.56);pointer-events:auto;}',
      '.lmfx-den{padding:2.5px 7px;border-radius:999px;border:none;background:transparent;color:rgba(220,235,255,0.78);font-size:10.5px;cursor:pointer;white-space:nowrap;transition:all 0.15s;pointer-events:auto;}',
      '.lmfx-den:hover{color:#fff;}',
      '.lmfx-den.active{background:rgba(120,210,255,0.28);color:#fff;font-weight:600;}',
      '.lmfx-swatches{display:inline-flex;align-items:center;gap:2px;margin-left:2px;}',
      '.lmfx-dot{width:8px;height:8px;border-radius:50%;border:1px solid rgba(255,255,255,0.55);display:inline-block;}',
      '.lmfx-sep{width:1px;height:14px;background:rgba(255,255,255,0.16);margin:0 1px;}',
      '@media(max-width:600px){#lmShapeBar{gap:4px;}.lmfx-btn{padding:3.5px 7.5px;font-size:10.5px;}.lmfx-den{padding:2px 6px;font-size:10px;}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function mountBar(containerEl, opts) {
    injectStyles();
    if (document.getElementById('lmShapeBar')) return;
    var initShape = opts.initial || 'dot';
    var initDensity = opts.initialDensity || 26;
    var bar = document.createElement('div');
    bar.id = 'lmShapeBar';
    bar.innerHTML = SHAPES.map(function (sh) {
      return '<button type="button" class="lmfx-btn' + (sh.id === initShape ? ' active' : '') + '" data-shape="' + sh.id + '">' + sh.icon + ' ' + sh.label + '</button>';
    }).join('') +
      '<span id="lmMosaicDensity" style="display:' + (initShape === 'dot' ? 'none' : 'inline-flex') + ';">' +
      DENSITIES.map(function (d) {
        return '<button type="button" class="lmfx-den' + (d.n === initDensity ? ' active' : '') + '" data-den="' + d.n + '">' + d.label + '</button>';
      }).join('') +
      '</span>' +
      '<span class="lmfx-sep"></span>' +
      '<button type="button" class="lmfx-btn palette" id="lmExtractPalBtn" title="从当前照片提取 3 种主色调染满整片星云">🎨 照片提色<span class="lmfx-swatches" id="lmPalSwatches"></span></button>' +
      '<button type="button" class="lmfx-btn" id="lmResetPalBtn" style="display:none;" title="还原照片原本色彩">↺ 原色</button>';

    var pb = containerEl.querySelector('.playback-controls');
    if (pb) containerEl.insertBefore(bar, pb);
    else containerEl.appendChild(bar);

    var denWrap = bar.querySelector('#lmMosaicDensity');

    bar.querySelectorAll('[data-shape]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-shape');
        bar.querySelectorAll('[data-shape]').forEach(function (x) { x.classList.toggle('active', x === btn); });
        if (denWrap) denWrap.style.display = id === 'dot' ? 'none' : 'inline-flex';
        if (opts.onShapeChange) opts.onShapeChange(id, getShapeMeta(id));
      });
    });

    bar.querySelectorAll('[data-den]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var n = parseInt(btn.getAttribute('data-den'), 10) || 26;
        bar.querySelectorAll('[data-den]').forEach(function (x) { x.classList.toggle('active', x === btn); });
        if (opts.onDensityChange) opts.onDensityChange(n, btn.textContent.trim());
      });
    });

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
    version: 1,
    shapes: SHAPES,
    getShapeMeta: getShapeMeta,
    getTextureForShape: getTextureForShape,
    extractPalette: extractPalette,
    mountBar: mountBar
  };
})();
