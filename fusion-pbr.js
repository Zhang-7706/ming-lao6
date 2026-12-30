// Procedural museum-grade PBR texture sets for Ming/Qing Forbidden City architecture (0 KB downloads!)
import * as THREE from 'three';

function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function wrapTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function createRoofTilePBR(repeatX = 12, repeatY = 6) {
  const [c, ctx] = mkCanvas(512, 512);
  const [b, btx] = mkCanvas(512, 512);
  ctx.fillStyle = '#c88c1e'; ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#707070'; btx.fillRect(0, 0, 512, 512);

  const cols = 16, cw = 512 / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * cw;
    const g = ctx.createLinearGradient(x, 0, x + cw, 0);
    g.addColorStop(0.0, '#7c4c0a');
    g.addColorStop(0.25, '#cf8f1c');
    g.addColorStop(0.50, '#f4c64f');
    g.addColorStop(0.75, '#c48316');
    g.addColorStop(1.0, '#6a3f07');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, cw, 512);

    const gb = btx.createLinearGradient(x, 0, x + cw, 0);
    gb.addColorStop(0.0, '#181818');
    gb.addColorStop(0.5, '#ffffff');
    gb.addColorStop(1.0, '#181818');
    btx.fillStyle = gb;
    btx.fillRect(x, 0, cw, 512);
  }
  // Bamboo-joint horizontal tile overlaps
  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = 'rgba(58, 34, 4, 0.42)';
    ctx.fillRect(0, y, 512, 3);
    ctx.fillStyle = 'rgba(255, 228, 128, 0.28)';
    ctx.fillRect(0, y + 3, 512, 2);
    btx.fillStyle = 'rgba(0,0,0,0.6)';
    btx.fillRect(0, y, 512, 3);
  }
  return { map: wrapTex(c, repeatX, repeatY, true), bumpMap: wrapTex(b, repeatX, repeatY, false) };
}

export function createPaintedEaveTex(repeatX = 6, repeatY = 1) {
  const [c, ctx] = mkCanvas(512, 128);
  ctx.fillStyle = '#0e4a52'; ctx.fillRect(0, 0, 512, 128);
  // Royal blue & emerald Hexi painted frieze bands + gold lotus medallions
  ctx.fillStyle = '#183868'; ctx.fillRect(0, 12, 512, 104);
  ctx.fillStyle = '#0d6352'; ctx.fillRect(0, 26, 512, 76);
  ctx.fillStyle = '#e5b84b'; ctx.fillRect(0, 6, 512, 6); ctx.fillRect(0, 116, 512, 6);
  for (let x = 0; x < 512; x += 64) {
    ctx.strokeStyle = '#f2cc62'; ctx.lineWidth = 3;
    ctx.strokeRect(x + 4, 20, 56, 88);
    ctx.fillStyle = '#e9b842';
    ctx.beginPath(); ctx.arc(x + 32, 64, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e5c8e';
    ctx.beginPath(); ctx.arc(x + 32, 64, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd974';
    ctx.beginPath(); ctx.arc(x + 32, 64, 4, 0, Math.PI * 2); ctx.fill();
  }
  return wrapTex(c, repeatX, repeatY, true);
}

export function createVermilionWoodPBR(repeatX = 3, repeatY = 3) {
  const [c, ctx] = mkCanvas(256, 256);
  const [b, btx] = mkCanvas(256, 256);
  ctx.fillStyle = '#8b1b16'; ctx.fillRect(0, 0, 256, 256);
  btx.fillStyle = '#808080'; btx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * 256;
    const w = 1 + Math.random() * 2.5;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(168,38,26,0.18)' : 'rgba(62,8,6,0.22)';
    ctx.fillRect(x, 0, w, 256);
    btx.fillStyle = Math.random() > 0.5 ? 'rgba(200,200,200,0.16)' : 'rgba(40,40,40,0.16)';
    btx.fillRect(x, 0, w, 256);
  }
  return { map: wrapTex(c, repeatX, repeatY, true), bumpMap: wrapTex(b, repeatX, repeatY, false) };
}

export function createMarblePBR(repeatX = 4, repeatY = 4) {
  const [c, ctx] = mkCanvas(512, 512);
  const [b, btx] = mkCanvas(512, 512);
  ctx.fillStyle = '#c4c2bd'; ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#888888'; btx.fillRect(0, 0, 512, 512);
  // Subtle natural marble veins
  for (let i = 0; i < 36; i++) {
    ctx.strokeStyle = `rgba(110, 108, 104, ${0.06 + Math.random() * 0.14})`;
    ctx.lineWidth = 1 + Math.random() * 3.5;
    ctx.beginPath();
    let x = Math.random() * 512, y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += (Math.random() - 0.5) * 140; y += (Math.random() - 0.5) * 90; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // Crisp ashlar stone block joints
  ctx.strokeStyle = 'rgba(72, 70, 68, 0.36)'; ctx.lineWidth = 2;
  btx.strokeStyle = 'rgba(20, 20, 20, 0.65)'; btx.lineWidth = 3;
  for (let y = 0; y < 512; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    btx.beginPath(); btx.moveTo(0, y); btx.lineTo(512, y); btx.stroke();
    const off = ((y / 64) % 2) * 64;
    for (let x = off; x < 512; x += 128) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke();
      btx.beginPath(); btx.moveTo(x, y); btx.lineTo(x, y + 64); btx.stroke();
    }
  }
  return { map: wrapTex(c, repeatX, repeatY, true), bumpMap: wrapTex(b, repeatX, repeatY, false) };
}

export function enhancePalaceMaterial(mat, pbr) {
  if (!mat || !mat.isMeshStandardMaterial) return;
  const nm = (mat.name || '').toLowerCase();
  if (nm.includes('glazedtile') || nm.includes('goldroof')) {
    mat.color.setHex(0xffffff);
    mat.map = pbr.roof.map; mat.bumpMap = pbr.roof.bumpMap; mat.bumpScale = 0.22;
    mat.roughness = 0.42; mat.metalness = 0.18;
    mat.needsUpdate = true;
  } else if (nm.includes('painted_eave')) {
    mat.color.setHex(0xffffff);
    mat.map = pbr.eave; mat.roughness = 0.58; mat.needsUpdate = true;
  } else if (nm.includes('vermilion') || nm.includes('red_palace')) {
    mat.color.setHex(0xffffff);
    mat.map = pbr.wood.map; mat.bumpMap = pbr.wood.bumpMap; mat.bumpScale = 0.08;
    mat.roughness = 0.48; mat.metalness = 0.05;
    mat.needsUpdate = true;
  } else if (nm.includes('white_marble')) {
    mat.color.setHex(0xeae7e0);
    mat.map = pbr.marble.map; mat.bumpMap = pbr.marble.bumpMap; mat.bumpScale = 0.12;
    mat.roughness = 0.72;
    mat.needsUpdate = true;
  }
}

export function createPalacePBRSet() {
  return {
    roof: createRoofTilePBR(10, 6),
    eave: createPaintedEaveTex(6, 1),
    wood: createVermilionWoodPBR(3, 3),
    marble: createMarblePBR(5, 5),
  };
}
