// Master Cinema PBR Engine V3 — Procedural Albedo + Roughness + Tangent Normal Maps + Custom HDR-Style PMREM Skies
// Replaces flat RoomEnvironment white-box plastic reflections across all 6 fusion modes (0 KB downloads!)
import * as THREE from 'three';

function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function wrapTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Convert grayscale heightfield canvas into crisp tangent-space RGB normal map via Sobel filter!
function heightToNormalCanvas(heightCanvas, strength = 2.6) {
  const w = heightCanvas.width, h = heightCanvas.height;
  const hData = heightCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  const [nc, ntx] = mkCanvas(w, h);
  const out = ntx.createImageData(w, h);
  const sample = (x, y) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return hData[(wy * w + wx) * 4] / 255;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1), tc = sample(x, y - 1), tr = sample(x + 1, y - 1);
      const ml = sample(x - 1, y), mr = sample(x + 1, y);
      const bl = sample(x - 1, y + 1), bc = sample(x, y + 1), br = sample(x + 1, y + 1);
      const dx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * strength;
      const dy = (bl + 2 * bc + br - (tl + 2 * tc + tr)) * strength;
      let nx = -dx, ny = -dy, nz = 1.0;
      const inv = 1.0 / Math.hypot(nx, ny, nz);
      nx *= inv; ny *= inv; nz *= inv;
      const idx = (y * w + x) * 4;
      out.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      out.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      out.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      out.data[idx + 3] = 255;
    }
  }
  ntx.putImageData(out, 0, 0);
  return nc;
}

// ==================== CUSTOM CINEMA PMREM ENVIRONMENTS (ZERO PLASTIC WHITE BOX!) ====================
export function createCinemaEnvironment(renderer, mood = 'night_palace') {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const [c, ctx] = mkCanvas(512, 256);

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (mood === 'golden_sunset') {
    grad.addColorStop(0.00, '#0a1430');
    grad.addColorStop(0.32, '#283d6a');
    grad.addColorStop(0.49, '#c86a3a');
    grad.addColorStop(0.54, '#f5b868');
    grad.addColorStop(0.59, '#4c3228');
    grad.addColorStop(1.00, '#140e0c');
  } else if (mood === 'luxury_glass') {
    // Museum jewel photography tent: deep velvet dark with crisp thin studio softbox strips!
    grad.addColorStop(0.00, '#050711');
    grad.addColorStop(0.45, '#0e1428');
    grad.addColorStop(0.55, '#19142a');
    grad.addColorStop(1.00, '#04050b');
  } else if (mood === 'aurora_snow') {
    grad.addColorStop(0.00, '#040914');
    grad.addColorStop(0.30, '#0e2838');
    grad.addColorStop(0.48, '#266b64');
    grad.addColorStop(0.56, '#142030');
    grad.addColorStop(1.00, '#0a0f18');
  } else if (mood === 'day_sky') {
    grad.addColorStop(0.00, '#3665a8');
    grad.addColorStop(0.36, '#7baae0');
    grad.addColorStop(0.50, '#d8e4f0');
    grad.addColorStop(0.56, '#746c60');
    grad.addColorStop(1.00, '#2a2620');
  } else {
    // night_palace: deep starlit sapphire sky + subtle warm distant Beijing city horizon + dark stone ground
    grad.addColorStop(0.00, '#03060f');
    grad.addColorStop(0.36, '#0d1932');
    grad.addColorStop(0.50, '#2a3044');
    grad.addColorStop(0.56, '#3c2c24');
    grad.addColorStop(1.00, '#100c0a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  if (mood === 'luxury_glass') {
    // Razor-sharp curved studio softbox highlight strips for Baccarat crystal caustics!
    const drawStrip = (x, y, w, h, color, blur) => {
      ctx.save();
      ctx.filter = `blur(${blur}px)`;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    };
    drawStrip(70, 22, 16, 150, 'rgba(255, 224, 170, 0.92)', 3);
    drawStrip(260, 18, 12, 130, 'rgba(130, 224, 255, 0.85)', 3);
    drawStrip(410, 48, 22, 110, 'rgba(255, 165, 210, 0.78)', 4);
    drawStrip(135, 92, 140, 8, 'rgba(255, 240, 220, 0.55)', 2);
  } else if (mood === 'golden_sunset') {
    // Warm crisp sun disk near horizon
    const sg = ctx.createRadialGradient(340, 124, 2, 340, 124, 68);
    sg.addColorStop(0.0, 'rgba(255, 244, 204, 1.0)');
    sg.addColorStop(0.22, 'rgba(255, 186, 92, 0.75)');
    sg.addColorStop(1.0, 'rgba(255, 130, 50, 0.0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, 512, 256);
  } else if (mood === 'aurora_snow') {
    ctx.save(); ctx.filter = 'blur(12px)';
    ctx.fillStyle = 'rgba(72, 240, 198, 0.45)';
    ctx.fillRect(90, 50, 220, 42);
    ctx.fillStyle = 'rgba(255, 212, 120, 0.32)';
    ctx.fillRect(220, 68, 160, 28);
    ctx.restore();
  } else if (mood === 'day_sky') {
    const sg = ctx.createRadialGradient(260, 96, 4, 260, 96, 70);
    sg.addColorStop(0.0, 'rgba(255, 252, 238, 0.95)');
    sg.addColorStop(0.35, 'rgba(255, 238, 198, 0.42)');
    sg.addColorStop(1.0, 'rgba(255, 235, 200, 0.0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, 512, 256);
  } else {
    // Crisp cool moon specular pinpoint + warm distant lantern glow band
    const mg = ctx.createRadialGradient(130, 74, 1, 130, 74, 28);
    mg.addColorStop(0.0, 'rgba(218, 232, 255, 0.92)');
    mg.addColorStop(0.35, 'rgba(130, 170, 230, 0.32)');
    mg.addColorStop(1.0, 'rgba(80, 110, 180, 0.0)');
    ctx.fillStyle = mg; ctx.fillRect(0, 0, 512, 256);
  }

  const eqTex = new THREE.CanvasTexture(c);
  eqTex.mapping = THREE.EquirectangularReflectionMapping;
  eqTex.colorSpace = THREE.SRGBColorSpace;
  const rt = pmrem.fromEquirectangular(eqTex);
  eqTex.dispose();
  pmrem.dispose();
  return rt.texture;
}

// ==================== IMPERIAL GOLDEN GLAZED ROOF TILES (Albedo + Roughness + Normal!) ====================
export function createRoofTilePBR(repeatX = 10, repeatY = 5) {
  const rnd = seededRand(101);
  const [c, ctx] = mkCanvas(512, 512);
  const [h, htx] = mkCanvas(512, 512);
  const [r, rtx] = mkCanvas(512, 512);
  ctx.fillStyle = '#a87012'; ctx.fillRect(0, 0, 512, 512);
  htx.fillStyle = '#404040'; htx.fillRect(0, 0, 512, 512);
  rtx.fillStyle = '#888888'; rtx.fillRect(0, 0, 512, 512);

  const cols = 16, rows = 16, cw = 512 / cols, rh = 512 / rows;
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      const x = col * cw, y = row * rh;
      // Subtle kiln-fired hue & brightness variation per individual ceramic tile!
      const hueShift = Math.round((rnd() - 0.5) * 18);
      const lit = Math.round(46 + rnd() * 14);
      const g = ctx.createLinearGradient(x, y, x + cw, y);
      g.addColorStop(0.00, `hsl(${36 + hueShift}, 72%, ${Math.max(16, lit - 28)}%)`);
      g.addColorStop(0.24, `hsl(${41 + hueShift}, 82%, ${lit - 4}%)`);
      g.addColorStop(0.50, `hsl(${45 + hueShift}, 90%, ${lit + 14}%)`);
      g.addColorStop(0.76, `hsl(${40 + hueShift}, 80%, ${lit - 6}%)`);
      g.addColorStop(1.00, `hsl(${34 + hueShift}, 70%, ${Math.max(14, lit - 30)}%)`);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, cw, rh);

      // Aged soot/rain darkening near bottom overlap seam
      const ao = ctx.createLinearGradient(x, y, x, y + rh);
      ao.addColorStop(0.0, 'rgba(30, 18, 4, 0.38)');
      ao.addColorStop(0.18, 'rgba(30, 18, 4, 0.0)');
      ao.addColorStop(0.86, 'rgba(255, 226, 130, 0.14)');
      ao.addColorStop(1.0, 'rgba(22, 12, 2, 0.45)');
      ctx.fillStyle = ao;
      ctx.fillRect(x, y, cw, rh);

      // Heightfield cylinder rib + bamboo overlap lip
      const hg = htx.createLinearGradient(x, y, x + cw, y);
      hg.addColorStop(0.0, '#101010');
      hg.addColorStop(0.5, '#ffffff');
      hg.addColorStop(1.0, '#101010');
      htx.fillStyle = hg;
      htx.fillRect(x, y, cw, rh);
      htx.fillStyle = 'rgba(0,0,0,0.68)';
      htx.fillRect(x, y, cw, 3);

      // Roughness map: glossy ceramic crest (dark ~0.24), dusty matte valleys (bright ~0.72)
      const rv = Math.round(58 + rnd() * 34);
      const rg = rtx.createLinearGradient(x, y, x + cw, y);
      rg.addColorStop(0.0, '#b8b8b8');
      rg.addColorStop(0.5, `rgb(${rv},${rv},${rv})`);
      rg.addColorStop(1.0, '#b8b8b8');
      rtx.fillStyle = rg;
      rtx.fillRect(x, y, cw, rh);
      rtx.fillStyle = 'rgba(225,225,225,0.55)';
      rtx.fillRect(x, y, cw, 4);
    }
  }
  return {
    map: wrapTex(c, repeatX, repeatY, true),
    normalMap: wrapTex(heightToNormalCanvas(h, 3.2), repeatX, repeatY, false),
    roughnessMap: wrapTex(r, repeatX, repeatY, false),
  };
}

// ==================== AGED VERMILION LACQUER WOOD ====================
export function createVermilionWoodPBR(repeatX = 3, repeatY = 3) {
  const rnd = seededRand(202);
  const [c, ctx] = mkCanvas(512, 512);
  const [h, htx] = mkCanvas(512, 512);
  const [r, rtx] = mkCanvas(512, 512);
  ctx.fillStyle = '#6c1612'; ctx.fillRect(0, 0, 512, 512);
  htx.fillStyle = '#808080'; htx.fillRect(0, 0, 512, 512);
  rtx.fillStyle = '#828282'; rtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 280; i++) {
    const x = rnd() * 512, w = 1 + rnd() * 3.2;
    ctx.fillStyle = rnd() > 0.45 ? `rgba(148, 30, 22, ${0.10 + rnd() * 0.14})` : `rgba(42, 6, 4, ${0.16 + rnd() * 0.16})`;
    ctx.fillRect(x, 0, w, 512);
    htx.fillStyle = rnd() > 0.5 ? 'rgba(185,185,185,0.18)' : 'rgba(65,65,65,0.18)';
    htx.fillRect(x, 0, w, 512);
    const rv = Math.round(92 + rnd() * 72);
    rtx.fillStyle = `rgba(${rv},${rv},${rv},0.28)`;
    rtx.fillRect(x, 0, w * 2, 512);
  }
  // Subtle patina gradient near top & bottom edges
  const patina = ctx.createLinearGradient(0, 0, 0, 512);
  patina.addColorStop(0.0, 'rgba(24, 6, 4, 0.34)');
  patina.addColorStop(0.2, 'rgba(24, 6, 4, 0.0)');
  patina.addColorStop(0.82, 'rgba(24, 6, 4, 0.0)');
  patina.addColorStop(1.0, 'rgba(28, 12, 8, 0.38)');
  ctx.fillStyle = patina; ctx.fillRect(0, 0, 512, 512);

  return {
    map: wrapTex(c, repeatX, repeatY, true),
    normalMap: wrapTex(heightToNormalCanvas(h, 1.4), repeatX, repeatY, false),
    roughnessMap: wrapTex(r, repeatX, repeatY, false),
  };
}

// ==================== BEIJING HANBAIYU CARVED WHITE MARBLE ====================
export function createMarblePBR(repeatX = 5, repeatY = 5) {
  const rnd = seededRand(303);
  const [c, ctx] = mkCanvas(512, 512);
  const [h, htx] = mkCanvas(512, 512);
  const [r, rtx] = mkCanvas(512, 512);
  ctx.fillStyle = '#bfbbb2'; ctx.fillRect(0, 0, 512, 512);
  htx.fillStyle = '#909090'; htx.fillRect(0, 0, 512, 512);
  rtx.fillStyle = '#b4b4b4'; rtx.fillRect(0, 0, 512, 512);

  // Mineral crystalline grain & subtle aged weathering mottling
  for (let i = 0; i < 650; i++) {
    const x = rnd() * 512, y = rnd() * 512, rad = 4 + rnd() * 24;
    const warm = rnd() > 0.5 ? 'rgba(218, 212, 198, 0.10)' : 'rgba(128, 124, 118, 0.09)';
    ctx.fillStyle = warm;
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
    const rv = Math.round(132 + rnd() * 78);
    rtx.fillStyle = `rgba(${rv},${rv},${rv},0.16)`;
    rtx.beginPath(); rtx.arc(x, y, rad * 1.1, 0, Math.PI * 2); rtx.fill();
  }
  // Natural grey mineral veins
  for (let i = 0; i < 42; i++) {
    ctx.strokeStyle = `rgba(92, 90, 86, ${0.08 + rnd() * 0.14})`;
    ctx.lineWidth = 0.8 + rnd() * 2.8;
    ctx.beginPath();
    let x = rnd() * 512, y = rnd() * 512; ctx.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += (rnd() - 0.5) * 120; y += (rnd() - 0.5) * 80; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // Ashlar stone slab joints + subtle rain streak grime
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = 'rgba(64, 60, 56, 0.44)'; ctx.fillRect(0, y, 512, 2);
    htx.fillStyle = '#1c1c1c'; htx.fillRect(0, y, 512, 3);
    rtx.fillStyle = '#e8e8e8'; rtx.fillRect(0, y, 512, 5);
    const off = ((y / 64) % 2) * 64;
    for (let x = off; x < 512; x += 128) {
      ctx.fillStyle = 'rgba(64, 60, 56, 0.36)'; ctx.fillRect(x, y, 2, 64);
      htx.fillStyle = '#242424'; htx.fillRect(x, y, 3, 64);
      // subtle rainwater streak below vertical joint
      ctx.fillStyle = 'rgba(80, 76, 70, 0.08)'; ctx.fillRect(x - 4, y + 2, 10, 26 + rnd() * 28);
    }
  }
  return {
    map: wrapTex(c, repeatX, repeatY, true),
    normalMap: wrapTex(heightToNormalCanvas(h, 2.2), repeatX, repeatY, false),
    roughnessMap: wrapTex(r, repeatX, repeatY, false),
  };
}

// ==================== HEXI PAINTED EAVE FRIEZE ====================
export function createPaintedEaveTex(repeatX = 6, repeatY = 1) {
  const [c, ctx] = mkCanvas(512, 128);
  ctx.fillStyle = '#0d3f48'; ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#173664'; ctx.fillRect(0, 12, 512, 104);
  ctx.fillStyle = '#0c594a'; ctx.fillRect(0, 28, 512, 72);
  ctx.fillStyle = '#d4a63a'; ctx.fillRect(0, 6, 512, 5); ctx.fillRect(0, 117, 512, 5);
  for (let x = 0; x < 512; x += 64) {
    ctx.strokeStyle = '#ecc258'; ctx.lineWidth = 2.5; ctx.strokeRect(x + 4, 20, 56, 88);
    ctx.fillStyle = '#dfae38'; ctx.beginPath(); ctx.arc(x + 32, 64, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#184b7a'; ctx.beginPath(); ctx.arc(x + 32, 64, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2cc64'; ctx.beginPath(); ctx.arc(x + 32, 64, 4, 0, Math.PI * 2); ctx.fill();
    // Fine pigment aging dots
    ctx.fillStyle = 'rgba(20, 16, 12, 0.16)'; ctx.fillRect(x, 0, 2, 128);
  }
  return wrapTex(c, repeatX, repeatY, true);
}

// ==================== MICRO-FACET WINTER SNOW & DARK BASALT CLIFF ====================
export function createSnowPBR(repeatX = 4, repeatY = 4) {
  const rnd = seededRand(404);
  const [c, ctx] = mkCanvas(256, 256);
  const [h, htx] = mkCanvas(256, 256);
  const [r, rtx] = mkCanvas(256, 256);
  ctx.fillStyle = '#c9d4e2'; ctx.fillRect(0, 0, 256, 256);
  htx.fillStyle = '#808080'; htx.fillRect(0, 0, 256, 256);
  rtx.fillStyle = '#c8c8c8'; rtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = rnd() * 256, y = rnd() * 256, rad = 3 + rnd() * 14;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(230, 238, 248, 0.25)' : 'rgba(150, 170, 198, 0.20)';
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
    const hv = Math.round(95 + rnd() * 90);
    htx.fillStyle = `rgba(${hv},${hv},${hv},0.28)`;
    htx.beginPath(); htx.arc(x, y, rad, 0, Math.PI * 2); htx.fill();
  }
  // Tiny ice crystal glint dots on roughness map
  for (let i = 0; i < 180; i++) {
    rtx.fillStyle = 'rgba(42,42,42,0.75)';
    rtx.fillRect(rnd() * 256, rnd() * 256, 2, 2);
  }
  return {
    map: wrapTex(c, repeatX, repeatY, true),
    normalMap: wrapTex(heightToNormalCanvas(h, 1.8), repeatX, repeatY, false),
    roughnessMap: wrapTex(r, repeatX, repeatY, false),
  };
}

export function createBasaltRockPBR(repeatX = 4, repeatY = 2) {
  const rnd = seededRand(505);
  const [c, ctx] = mkCanvas(256, 256);
  const [h, htx] = mkCanvas(256, 256);
  ctx.fillStyle = '#242730'; ctx.fillRect(0, 0, 256, 256);
  htx.fillStyle = '#606060'; htx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 12) {
    const shade = Math.round(26 + rnd() * 28);
    ctx.fillStyle = `rgb(${shade},${shade+2},${shade+7})`; ctx.fillRect(0, y, 256, 12);
    const hv = Math.round(45 + rnd() * 165);
    htx.fillStyle = `rgb(${hv},${hv},${hv})`; htx.fillRect(0, y, 256, 10);
  }
  return {
    map: wrapTex(c, repeatX, repeatY, true),
    normalMap: wrapTex(heightToNormalCanvas(h, 3.0), repeatX, repeatY, false),
  };
}

export function createPalacePBRSet() {
  return {
    roof: createRoofTilePBR(10, 6),
    eave: createPaintedEaveTex(6, 1),
    wood: createVermilionWoodPBR(3, 3),
    marble: createMarblePBR(5, 5),
    snow: createSnowPBR(4, 4),
    rock: createBasaltRockPBR(4, 2),
  };
}

export function enhancePalaceMaterial(mat, pbr) {
  if (!mat || !mat.isMeshStandardMaterial) return;
  const nm = (mat.name || '').toLowerCase();
  if (nm.includes('glazedtile') || nm.includes('goldroof')) {
    mat.color.setHex(0xffdf88);
    mat.map = pbr.roof.map;
    mat.normalMap = pbr.roof.normalMap;
    mat.normalScale = new THREE.Vector2(0.85, 0.85);
    mat.roughnessMap = pbr.roof.roughnessMap;
    mat.roughness = 0.78;
    mat.metalness = 0.12;
    mat.envMapIntensity = 0.52;
    mat.needsUpdate = true;
  } else if (nm.includes('painted_eave')) {
    mat.color.setHex(0xffffff);
    mat.map = pbr.eave;
    mat.roughness = 0.62;
    mat.metalness = 0.06;
    mat.envMapIntensity = 0.42;
    mat.needsUpdate = true;
  } else if (nm.includes('vermilion') || nm.includes('red_palace') || nm.includes('redwalls')) {
    mat.color.setHex(0xffe8e2);
    mat.map = pbr.wood.map;
    mat.normalMap = pbr.wood.normalMap;
    mat.normalScale = new THREE.Vector2(0.75, 0.75);
    mat.roughnessMap = pbr.wood.roughnessMap;
    mat.roughness = 0.84;
    mat.metalness = 0.03;
    mat.envMapIntensity = 0.36;
    mat.needsUpdate = true;
  } else if (nm.includes('white_marble') || nm.includes('palace_marble')) {
    mat.color.setHex(0xf0ece4);
    mat.map = pbr.marble.map;
    mat.normalMap = pbr.marble.normalMap;
    mat.normalScale = new THREE.Vector2(0.85, 0.85);
    mat.roughnessMap = pbr.marble.roughnessMap;
    mat.roughness = 0.88;
    mat.metalness = 0.0;
    mat.envMapIntensity = 0.38;
    mat.needsUpdate = true;
  } else if (nm.includes('snow')) {
    mat.color.setHex(0xdce6f2);
    mat.map = pbr.snow.map;
    mat.normalMap = pbr.snow.normalMap;
    mat.normalScale = new THREE.Vector2(0.65, 0.65);
    mat.roughnessMap = pbr.snow.roughnessMap;
    mat.roughness = 0.95;
    mat.envMapIntensity = 0.36;
    mat.needsUpdate = true;
  } else if (nm.includes('darkrock')) {
    mat.color.setHex(0xffffff);
    mat.map = pbr.rock.map;
    mat.normalMap = pbr.rock.normalMap;
    mat.normalScale = new THREE.Vector2(1.4, 1.4);
    mat.roughness = 0.92;
    mat.envMapIntensity = 0.25;
    mat.needsUpdate = true;
  }
}

// Subtle micro-grain normal map for untextured architectural materials on bespoke 1:1 landmarks
export function createMicroDetailNormalMap(repeat = 8, strength = 1.6) {
  const rnd = seededRand(777);
  const [h, htx] = mkCanvas(256, 256);
  const img = htx.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) {
    const v = Math.round(96 + rnd() * 64);
    const idx = i * 4;
    img.data[idx] = v; img.data[idx + 1] = v; img.data[idx + 2] = v; img.data[idx + 3] = 255;
  }
  htx.putImageData(img, 0, 0);
  // Soften macro variation with translucent stipple bands
  for (let k = 0; k < 240; k++) {
    const x = rnd() * 256, y = rnd() * 256, rad = 4 + rnd() * 14;
    const g = Math.round(70 + rnd() * 115);
    htx.fillStyle = `rgba(${g},${g},${g},0.20)`;
    htx.beginPath(); htx.arc(x, y, rad, 0, Math.PI * 2); htx.fill();
  }
  return wrapTex(heightToNormalCanvas(h, strength), repeat, repeat, false);
}

export function attachLandmarkMicroDetail(root, microNorm) {
  if (!root || !microNorm) return;
  root.traverse(obj => {
    if (!obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach(m => {
      if (!m || !m.isMeshStandardMaterial || m.normalMap || m.transparent || m.opacity < 0.9) return;
      if (m.metalness > 0.78 && m.roughness < 0.25) return; // keep mirrors/chrome silky
      m.normalMap = microNorm;
      m.normalScale = new THREE.Vector2(0.28, 0.28);
      if (m.roughness < 0.28 && m.metalness < 0.3) m.roughness = 0.44; // avoid plastic gloss on stone/wood
      m.needsUpdate = true;
    });
  });
}
