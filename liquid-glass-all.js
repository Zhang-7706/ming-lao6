import { glass } from './vendor/liquid-glass/index.js?v=20270102b';

const SELECTOR = 'button, label.ui-btn, .ui-btn';
const supported = !!(window.WebGL2RenderingContext && window.OffscreenCanvas && window.CSS && CSS.supports('color', 'light-dark(#000, #fff)'));
const mounted = new WeakMap();
let scanQueued = false;

function isControl(el) {
  return el instanceof HTMLElement && el.matches(SELECTOR) && !el.hasAttribute('data-lg-skip') && !el.closest('[data-lg-ignore]');
}

function controlsIn(root) {
  const list = [];
  if (!(root instanceof HTMLElement) && root !== document) return list;
  if (root instanceof HTMLElement && isControl(root)) list.push(root);
  root.querySelectorAll?.(SELECTOR).forEach((el) => {
    if (isControl(el)) list.push(el);
  });
  return list;
}

function shown(el) {
  const style = getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') return false;
  const rect = el.getBoundingClientRect();
  return rect.width >= 8 && rect.height >= 8;
}

function radiusOf(el) {
  const style = getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  const raw = style.borderTopLeftRadius || '0px';
  const px = parseFloat(raw);
  if (!Number.isFinite(px) || px <= 0 || raw.endsWith('%') || px >= rect.height / 2 - 1) return 'capsule';
  return Math.round(px);
}

function selected(el) {
  return el.classList.contains('active') || el.classList.contains('active-toggle') || el.getAttribute('aria-pressed') === 'true';
}

function optionsFor(el) {
  const options = {
    radius: radiusOf(el),
    interactive: true,
    appearance: 'dark',
    material: 'regular'
  };
  if (selected(el)) options.tint = 'rgba(54, 120, 192, 0.72)';
  return options;
}

function mount(el) {
  if (!supported || mounted.has(el) || !shown(el)) return;
  el.classList.add('lg-glass');
  try {
    mounted.set(el, glass(el, optionsFor(el)));
  } catch (err) {
    el.classList.remove('lg-glass');
    el.setAttribute('data-lg-skip', '');
    console.warn('liquid glass skipped', el.id || el.className, err);
  }
}

function refresh(el) {
  const handle = mounted.get(el);
  if (!handle) {
    mount(el);
    return;
  }
  handle.update(optionsFor(el));
}

function unmountTree(root) {
  for (const el of controlsIn(root)) {
    const handle = mounted.get(el);
    if (!handle) continue;
    handle.remove();
    mounted.delete(el);
    el.classList.remove('lg-glass');
  }
}

function scan(root = document) {
  for (const el of controlsIn(root)) refresh(el);
}

function queueScan() {
  if (scanQueued) return;
  scanQueued = true;
  requestAnimationFrame(() => {
    scanQueued = false;
    scan(document);
  });
}

async function ensureCss() {
  if (document.getElementById('lg-all-style')) return;
  const css = await fetch(new URL('./liquid-glass-all.css?v=20270102b', import.meta.url)).then((res) => res.text());
  const style = document.createElement('style');
  style.id = 'lg-all-style';
  style.textContent = css;
  document.head.append(style);
}

async function start() {
  if (!supported) return;
  try { await ensureCss(); } catch (err) { console.warn('liquid glass css skipped', err); }
  scan(document);
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'childList') {
        record.removedNodes.forEach((node) => {
          if (node instanceof HTMLElement) unmountTree(node);
        });
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) queueScan();
        });
      } else if (record.target instanceof HTMLElement) {
        queueScan();
      }
    }
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style', 'hidden', 'aria-pressed']
  });
  window.addEventListener('resize', () => queueScan());
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
