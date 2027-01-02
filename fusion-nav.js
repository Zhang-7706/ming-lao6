// Shared navigation dropdown, zero-reload back button, and continuous parent audio bridge
export const FUSION_MODES = [
  { id: 'quantum',   url: 'quantum.html',   icon: '⚡', title: '01 · 量子建筑解构', sub: '实景切片 · 蓝图连线 · 6W 粒子坍缩' },
  { id: 'stardust',  url: 'stardust.html',  icon: '✨', title: '02 · 星尘造梦塑像', sub: '黑曜水晶玫瑰心 · 丝带引力作画' },
  { id: 'theater',   url: 'theater.html',   icon: '🎵', title: '03 · 音乐活体剧场', sub: '雪夜故宫浮空岛 · FFT 声波与极光' },
  { id: 'portal',    url: 'portal.html',    icon: '🌀', title: '04 · 时空穿越大门', sub: '双旋火焰星环 · 双世界实时视差' },
  { id: 'ecosystem', url: 'ecosystem.html', icon: '🦋', title: '05 · 生态灵境夜舞', sub: '太和飞檐光蝶 · 萤火与动态补光' },
  { id: 'galaxy',    url: 'galaxy.html',    icon: '🪐', title: '06 · 个人星系纪念馆', sub: '6W 旋臂银河 · 水晶星泡与拍立得' },
  { id: 'newyear',   url: 'newyear.html',   icon: '🎆', title: '07 · 2027 跨年烟花', sub: '北京倒计时 · 物理烟花与孔明灯' },
  { id: 'gift',      url: 'gift.html',      icon: '💌', title: '08 · 星尘盲盒祝福', sub: '专属加密链接 · 点击拆封表白礼' },
  { id: 'worldtour', url: 'worldtour.html', icon: '🌍', title: '09 · 环球地标巡游', sub: '点亮 52 座地标 · 自动飞行可录成片' },
];

export function isEmbeddedInShell() {
  try {
    return window.parent && window.parent !== window && !!window.parent.__lmShell;
  } catch (e) {
    return false;
  }
}

export function navigateFusion(url) {
  if (isEmbeddedInShell()) {
    window.parent.openFusionMode(url);
  } else {
    try { sessionStorage.setItem('lm_intro_done', '1'); } catch (e) {}
    window.location.href = url;
  }
}

export function goBackFusion() {
  if (isEmbeddedInShell()) {
    window.parent.lmGoBack();
  } else if (document.referrer && document.referrer.includes(location.host) && history.length > 1) {
    try { sessionStorage.setItem('lm_intro_done', '1'); } catch (e) {}
    history.back();
  } else {
    try { sessionStorage.setItem('lm_intro_done', '1'); } catch (e) {}
    window.location.href = 'index.html';
  }
}

export function mountFusionNav(activeId) {
  const style = document.createElement('style');
  style.textContent = `
    .fn-wrap { position: fixed; top: calc(10px + env(safe-area-inset-top, 0px)); left: calc(10px + env(safe-area-inset-left, 0px)); z-index: 60; display: flex; align-items: center; gap: 6px; padding: 5px 8px; border-radius: 999px; background: rgba(7, 10, 22, 0.78); border: 1px solid rgba(160, 210, 255, 0.28); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); box-shadow: 0 8px 28px rgba(0,0,0,0.48); font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; }
    .fn-btn { display: inline-flex; align-items: center; gap: 5px; padding: 6px 11px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.06); color: #f2f6ff; font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap; transition: background 0.18s, border-color 0.18s, transform 0.12s; touch-action: manipulation; }
    .fn-btn:hover { background: rgba(110, 205, 255, 0.18); border-color: rgba(130, 220, 255, 0.52); }
    .fn-btn:active { transform: scale(0.95); }
    .fn-btn.menu-trigger { background: linear-gradient(135deg, rgba(64,208,255,0.22), rgba(245,198,108,0.22)); border-color: rgba(168,224,255,0.52); }
    .fn-menu { position: fixed; top: calc(58px + env(safe-area-inset-top, 0px)); left: calc(10px + env(safe-area-inset-left, 0px)); z-index: 65; width: min(296px, calc(100vw - 20px)); padding: 8px; border-radius: 16px; background: rgba(8, 11, 24, 0.92); border: 1px solid rgba(160, 210, 255, 0.30); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); box-shadow: 0 18px 48px rgba(0,0,0,0.68); display: flex; flex-direction: column; gap: 4px; opacity: 0; visibility: hidden; transform: translateY(-8px) scale(0.98); transition: all 0.2s cubic-bezier(0.22,1,0.36,1); }
    .fn-menu.open { opacity: 1; visibility: visible; transform: translateY(0) scale(1); }
    .fn-item { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 11px; border: 1px solid transparent; background: transparent; color: #eff4ff; text-align: left; cursor: pointer; transition: background 0.15s, border-color 0.15s; width: 100%; }
    .fn-item:hover { background: rgba(120, 200, 255, 0.13); border-color: rgba(140, 215, 255, 0.28); }
    .fn-item.active { background: linear-gradient(135deg, rgba(64,208,255,0.22), rgba(245,198,108,0.20)); border-color: rgba(255,214,132,0.52); }
    .fn-ico { width: 30px; height: 30px; border-radius: 9px; display: inline-flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.08); font-size: 15px; flex-shrink: 0; }
    .fn-txt { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .fn-title { font-size: 12.5px; font-weight: 600; color: #fff; white-space: nowrap; }
    .fn-sub { font-size: 10px; color: rgba(202, 216, 238, 0.72); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .fn-sep { height: 1px; background: rgba(255,255,255,0.10); margin: 3px 6px; }
    .fn-txt-short { display: none; }
    @media (max-width: 720px) {
      .fn-wrap { padding: 4px 5px; gap: 3px; top: calc(10px + env(safe-area-inset-top, 0px)); left: calc(8px + env(safe-area-inset-left, 0px)); }
      .fn-btn { padding: 5px 8px; font-size: 11px; gap: 3px; }
      .fn-txt-long { display: none; }
      .fn-txt-short { display: inline; }
      .dock { width: calc(100vw - 16px) !important; max-width: calc(100vw - 16px) !important; box-sizing: border-box !important; overflow: hidden !important; padding: 7px 6px !important; }
      .dock-row { flex-wrap: wrap !important; justify-content: center !important; gap: 5px !important; max-width: 100% !important; }
      .dock-row > .btn, .dock-row > label.btn { padding: 5px 8px !important; font-size: 10.5px !important; flex-shrink: 0 !important; }
      .info-badge { top: calc(56px + env(safe-area-inset-top, 0px)) !important; max-width: calc(100vw - 16px) !important; }
    }
    /* Hide old cluttered left pill group inside top-bar when unified nav is mounted */
    .top-bar > .pill-group:first-child { visibility: hidden !important; pointer-events: none !important; width: 0 !important; padding: 0 !important; border: 0 !important; overflow: hidden !important; }
    body.hud-hidden .fn-wrap, body.hud-hidden .fn-menu { opacity: 0; visibility: hidden; pointer-events: none; }
  `;
  document.head.appendChild(style);

  const wrap = document.createElement('div');
  wrap.className = 'fn-wrap';
  wrap.innerHTML = `
    <button class="fn-btn" id="fnBackBtn"><span class="fn-txt-long">← 返回上一页</span><span class="fn-txt-short">← 返回</span></button>
    <button class="fn-btn menu-trigger" id="fnMenuBtn"><span class="fn-txt-long">✨ 融合工坊 ▾</span><span class="fn-txt-short">✨ 工坊 ▾</span></button>
    <button class="fn-btn" id="fnRecBtn" title="全局 4K / 无限制时长超清录制"><span class="fn-txt-long">🎬 录4K</span><span class="fn-txt-short">🎬 录</span></button>
  `;
  document.body.appendChild(wrap);

  const menu = document.createElement('div');
  menu.className = 'fn-menu';
  menu.innerHTML = `
    <button class="fn-item" data-nav="home">
      <span class="fn-ico">🏠</span>
      <span class="fn-txt"><span class="fn-title">返回主舞台（粒子 / 3D相册 / 建筑馆）</span><span class="fn-sub">音乐不断流 · 秒回刚才页面</span></span>
    </button>
    <div class="fn-sep"></div>
    ${FUSION_MODES.map(m => `
      <button class="fn-item ${m.id === activeId ? 'active' : ''}" data-url="${m.url}">
        <span class="fn-ico">${m.icon}</span>
        <span class="fn-txt"><span class="fn-title">${m.title}</span><span class="fn-sub">${m.sub}</span></span>
      </button>
    `).join('')}
  `;
  document.body.appendChild(menu);

  const backBtn = wrap.querySelector('#fnBackBtn');
  const menuBtn = wrap.querySelector('#fnMenuBtn');
  const recBtn = wrap.querySelector('#fnRecBtn');

  backBtn.addEventListener('click', () => {
    menu.classList.remove('open');
    goBackFusion();
  });
  menuBtn.addEventListener('click', e => {
    e.stopPropagation();
    menu.classList.toggle('open');
  });
  if (recBtn) {
    recBtn.addEventListener('click', () => {
      menu.classList.remove('open');
      if (isEmbeddedInShell() && window.parent.__lmRecorder) {
        window.parent.__lmRecorder.open();
      } else if (window.__lmRecorder) {
        window.__lmRecorder.open();
      }
    });
  }
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) && !wrap.contains(e.target)) menu.classList.remove('open');
  });
  menu.querySelector('[data-nav="home"]').addEventListener('click', () => {
    menu.classList.remove('open');
    if (isEmbeddedInShell()) window.parent.closeAllFusionModes();
    else { try { sessionStorage.setItem('lm_intro_done', '1'); } catch (e) {} window.location.href = 'index.html'; }
  });
  menu.querySelectorAll('[data-url]').forEach(btn => {
    btn.addEventListener('click', () => {
      menu.classList.remove('open');
      const u = btn.dataset.url;
      if (btn.classList.contains('active')) return;
      navigateFusion(u);
    });
  });

  // Expose live audio proxy so sub-pages never restart or duplicate music!
  if (isEmbeddedInShell()) {
    const localAudio = document.getElementById('defaultBgm');
    if (localAudio) {
      localAudio.autoplay = false;
      localAudio.pause();
      localAudio.removeAttribute('src');
      localAudio.load();
    }
    const bridge = window.parent.__lmAudioBridge;
    const musicBtn = document.getElementById('musicBtn');
    const musicName = document.getElementById('musicName');
    const musicIcon = document.getElementById('musicIcon');
    const audioUpload = document.getElementById('audioUpload');
    if (musicBtn && bridge) {
      const cloneBtn = musicBtn.cloneNode(true);
      musicBtn.replaceWith(cloneBtn);
      cloneBtn.addEventListener('click', () => bridge.toggle());
      const syncUi = () => {
        const iconEl = cloneBtn.querySelector('#musicIcon') || musicIcon;
        const nameEl = cloneBtn.querySelector('#musicName') || musicName;
        const eqIs = cloneBtn.querySelectorAll('#eq i');
        if (iconEl) iconEl.textContent = bridge.playing ? '⏸️' : '▶️';
        if (nameEl && bridge.title) nameEl.textContent = bridge.title;
        if (eqIs && eqIs.length) {
          eqIs.forEach((el, idx) => {
            const v = bridge.playing ? Math.max(3, Math.round((bridge.eq[idx] || 0.35) * 11)) : 3;
            el.style.height = `${v}px`;
          });
        }
      };
      setInterval(syncUi, 90);
      syncUi();
    }
    if (audioUpload && bridge) {
      const upLabel = document.querySelector('label[for="audioUpload"]');
      if (upLabel) {
        upLabel.addEventListener('click', e => {
          e.preventDefault();
          if (typeof bridge.openLibrary === 'function') bridge.openLibrary();
          else bridge.triggerUpload();
        });
      }
    }
  } else {
    // Standalone fusion page: lazy-load shared music-library.js so 📂 opens built-in KuGou tracks + local upload!
    const upLabel = document.querySelector('label[for="audioUpload"]');
    const localInput = document.getElementById('audioUpload');
    if (upLabel && localInput) {
      const openStandaloneLib = () => {
        const curAudio = document.getElementById('defaultBgm');
        window.__lmMusicLibrary.open({
          getCurrentId: () => window.__lmStandaloneTrackId || 'default',
          onUpload: () => localInput.click(),
          onSelect: track => {
            window.__lmStandaloneTrackId = track.id;
            if (typeof window.__lmPlayStandaloneTrack === 'function') {
              window.__lmPlayStandaloneTrack(track);
            } else if (curAudio) {
              // Pause every other <audio> element on page so switching tracks NEVER causes double playback!
              document.querySelectorAll('audio').forEach(a => { if (a !== curAudio) try { a.pause(); } catch (err) {} });
              try {
                if (window.__lmActiveUploadedAudio && window.__lmActiveUploadedAudio !== curAudio) {
                  window.__lmActiveUploadedAudio.pause();
                }
              } catch (err) {}
              curAudio.src = track.url;
              curAudio.loop = true;
              const nm = document.getElementById('musicName');
              if (nm) nm.textContent = `${track.title} · ${track.artist}`;
              const ic = document.getElementById('musicIcon');
              curAudio.play().then(() => { if (ic) ic.textContent = '⏸️'; }).catch(() => { if (ic) ic.textContent = '▶️'; });
            }
          }
        });
      };
      upLabel.addEventListener('click', e => {
        e.preventDefault();
        if (window.__lmMusicLibrary) { openStandaloneLib(); return; }
        const s = document.createElement('script');
        s.src = './music-library.js?v=20270102c';
        s.onload = openStandaloneLib;
        s.onerror = () => localInput.click();
        document.head.appendChild(s);
      });
    }
  }
}

export function readSharedAudioPulse(fallbackPulse = 0) {
  if (isEmbeddedInShell() && window.parent.__lmAudioBridge) {
    const b = window.parent.__lmAudioBridge;
    return { playing: !!b.playing, bass: b.bass || 0, mid: b.mid || 0, freq: b.freq || null };
  }
  return { playing: fallbackPulse > 0.01, bass: fallbackPulse, mid: fallbackPulse * 0.85, freq: null };
}
