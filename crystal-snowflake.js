/*! crystal-snowflake.js — Global Unified Blender 5.3.1 + Three.js Hexagonal Ice-Blue Crystal Snowflake System */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const CRYSTAL_SNOW_GLB = './assets/crystal_snowflake.glb?v=20261231a';
export const CRYSTAL_SNOW_PNG = './assets/crystal_snowflake.png?v=20261231a';

let _cachedTex = null;
let _cachedGeo = null;
let _geoPromise = null;

export function loadCrystalSnowTexture() {
  if (_cachedTex) return _cachedTex;
  const loader = new THREE.TextureLoader();
  _cachedTex = loader.load(CRYSTAL_SNOW_PNG);
  _cachedTex.colorSpace = THREE.SRGBColorSpace;
  _cachedTex.anisotropy = 4;
  return _cachedTex;
}

export function loadCrystalSnowGeometry() {
  if (_cachedGeo) return Promise.resolve(_cachedGeo);
  if (_geoPromise) return _geoPromise;
  _geoPromise = new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.load(CRYSTAL_SNOW_GLB, gltf => {
      let found = null;
      gltf.scene.traverse(o => { if (!found && o.isMesh && o.geometry) found = o.geometry; });
      if (found) {
        _cachedGeo = found;
        resolve(found);
      } else {
        reject(new Error('No mesh in crystal_snowflake.glb'));
      }
    }, undefined, reject);
  });
  return _geoPromise;
}

/**
 * Spinning hexagonal ice-blue crystal Points ShaderMaterial (uses exact Blender-rendered crystal_snowflake.png!)
 * Expects geometry attributes: position, optional aSpin (vec2: phase, speed), optional aScale (float).
 */
export function ensureSnowSpinAttributes(geo, count) {
  if (!geo.attributes.aSpin) {
    const sp = new Float32Array(count * 2);
    const sc = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      sp[i * 2] = Math.random() * Math.PI * 2;
      sp[i * 2 + 1] = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 1.15);
      sc[i] = 0.65 + Math.random() * 0.85;
    }
    geo.setAttribute('aSpin', new THREE.BufferAttribute(sp, 2));
    geo.setAttribute('aScale', new THREE.BufferAttribute(sc, 1));
  }
}

export function createCrystalSnowMaterial({ size = 14.0, opacity = 0.80, color = 0x8fd6ff, sizeAttenuation = true } = {}) {
  const tex = loadCrystalSnowTexture();
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uTime: { value: 0 },
      uSize: { value: size },
      uOpacity: { value: opacity },
      uColor: { value: new THREE.Color(color) },
      uDpr: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uAtten: { value: sizeAttenuation ? 1.0 : 0.0 },
    },
    vertexShader: `
      attribute vec2 aSpin;
      attribute float aScale;
      uniform float uTime;
      uniform float uSize;
      uniform float uDpr;
      uniform float uAtten;
      varying float vRot;
      varying float vSpark;
      void main() {
        vRot = aSpin.x + uTime * aSpin.y;
        vSpark = 0.76 + 0.24 * sin(uTime * 2.4 + aSpin.x * 5.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float dist = max(1.0, -mv.z);
        float px = uAtten > 0.5 ? (uSize * aScale * uDpr * 180.0 / dist) : (uSize * aScale * uDpr);
        gl_PointSize = clamp(px, 4.0, 28.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform vec3 uColor;
      varying float vRot;
      varying float vSpark;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float c = cos(vRot), s = sin(vRot);
        uv = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c) + 0.5;
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) discard;
        vec4 tx = texture2D(uMap, uv);
        if (tx.a < 0.08) discard;
        // Normal-blended icy crystal blue — crisp facets, ZERO additive whiteout blowout!
        vec3 col = mix(uColor, vec3(0.90, 0.97, 1.0), clamp(tx.r * 0.65, 0.0, 0.68)) * (0.86 + 0.14 * vSpark);
        gl_FragColor = vec4(col, tx.a * uOpacity * (0.72 + 0.28 * vSpark));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
}

/**
 * Hero 3D tumbling InstancedMesh of real Blender crystal_snowflake.glb!
 */
export function createHeroCrystalSnow3D(parent, {
  count = 64,
  box = 220,
  height = 140,
  minY = 0,
  scaleMin = 1.6,
  scaleMax = 3.8,
  speedMin = 6,
  speedMax = 14,
  radial = false,
  radialMax = 7.5,
  opacity = 0.88,
} = {}) {
  const state = {
    mesh: null,
    visible: false,
    opacity,
    seeds: new Float32Array(count * 3),
    speeds: new Float32Array(count),
    rots: new Float32Array(count * 3),
    rotSpd: new Float32Array(count * 3),
    scales: new Float32Array(count),
    dummy: new THREE.Object3D(),
  };
  for (let i = 0; i < count; i++) {
    if (radial) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.6 + Math.random() * radialMax;
      state.seeds[i * 3] = Math.cos(a) * r;
      state.seeds[i * 3 + 2] = Math.sin(a) * r;
    } else {
      state.seeds[i * 3] = (Math.random() - 0.5) * box;
      state.seeds[i * 3 + 2] = (Math.random() - 0.5) * box;
    }
    state.seeds[i * 3 + 1] = minY + Math.random() * height;
    state.speeds[i] = speedMin + Math.random() * (speedMax - speedMin);
    state.rots[i * 3] = Math.random() * 6.283;
    state.rots[i * 3 + 1] = Math.random() * 6.283;
    state.rots[i * 3 + 2] = Math.random() * 6.283;
    state.rotSpd[i * 3] = (Math.random() - 0.5) * 1.1;
    state.rotSpd[i * 3 + 1] = (Math.random() - 0.5) * 1.4;
    state.rotSpd[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
    state.scales[i] = scaleMin + Math.random() * (scaleMax - scaleMin);
  }

  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x88d4ff),
    emissive: new THREE.Color(0x3a9ae8),
    emissiveIntensity: 0.34,
    roughness: 0.08,
    metalness: 0.22,
    ior: 1.31,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
  });

  loadCrystalSnowGeometry().then(geo => {
    const inst = new THREE.InstancedMesh(geo, mat, count);
    inst.frustumCulled = false;
    inst.visible = state.visible;
    state.mesh = inst;
    parent.add(inst);
    state.update(0, 0, 0, 1);
  }).catch(() => {});

  state.setVisible = (v) => {
    state.visible = v;
    if (state.mesh) state.mesh.visible = v;
  };
  state.setOpacity = (op) => {
    state.opacity = op;
    mat.opacity = op;
  };
  state.update = (dt, elapsed, windX = 0, speedMul = 1.0) => {
    if (!state.mesh || !state.visible) return;
    const d = state.dummy;
    const halfB = box * 0.5;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      state.seeds[ix + 1] -= state.speeds[i] * dt * speedMul;
      state.seeds[ix] += (Math.sin(elapsed * 0.8 + i) * (radial ? 0.18 : 4.5) + windX * 0.28) * dt;
      state.seeds[ix + 2] += Math.cos(elapsed * 0.65 + i * 1.3) * (radial ? 0.16 : 3.2) * dt;
      if (state.seeds[ix + 1] < minY) state.seeds[ix + 1] += height;
      if (!radial) {
        if (state.seeds[ix] > halfB) state.seeds[ix] -= box;
        if (state.seeds[ix] < -halfB) state.seeds[ix] += box;
        if (state.seeds[ix + 2] > halfB) state.seeds[ix + 2] -= box;
        if (state.seeds[ix + 2] < -halfB) state.seeds[ix + 2] += box;
      }
      state.rots[ix] += state.rotSpd[i * 3] * dt;
      state.rots[ix + 1] += state.rotSpd[i * 3 + 1] * dt;
      state.rots[ix + 2] += state.rotSpd[i * 3 + 2] * dt;
      d.position.set(state.seeds[ix], state.seeds[ix + 1], state.seeds[ix + 2]);
      d.rotation.set(state.rots[ix], state.rots[ix + 1], state.rots[ix + 2]);
      d.scale.setScalar(state.scales[i]);
      d.updateMatrix();
      state.mesh.setMatrixAt(i, d.matrix);
    }
    state.mesh.instanceMatrix.needsUpdate = true;
  };
  return state;
}
