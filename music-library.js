/*! music-library.js v1 — Built-in Default + KuGou MP3 Library & Local Music Upload Picker */
(function () {
  if (window.__lmMusicLibrary && window.__lmMusicLibrary.version === 1) return;

  var TRACKS = [
    { id: 'default',         title: 'Last Christmas',      artist: 'Ycccc',       tag: '默认背景音', size: '5.9 MB', url: './assets/bgm.mp3?v=20270102a' },
    { id: 'dehors',          title: 'Dehors',              artist: 'Jordann',     tag: '内嵌曲目',  size: '7.4 MB', url: './assets/music/dehors_jordann.mp3?v=20270102c' },
    { id: 'linyu',           title: '淋一场雨',            artist: '精选曲目',   tag: '内嵌曲目',  size: '7.7 MB', url: './assets/music/lin_yi_chang_yu.mp3?v=20270102f' },
    { id: 'yuanyuchou',      title: '愿与愁',              artist: '精选曲目',   tag: '内嵌曲目',  size: '8.8 MB', url: './assets/music/yuan_yu_chou.mp3?v=20270102f' },
    { id: 'yigeren',         title: '一个人想着一个人 (说唱版)', artist: '精选曲目', tag: '内嵌曲目', size: '7.2 MB', url: './assets/music/yi_ge_ren_rap.mp3?v=20270102f' },
    { id: 'zhanhuo',         title: '战火荣耀 (DJ版)',      artist: 'Dewen和拖鞋', tag: '酷狗曲库',  size: '2.4 MB', url: './assets/music/zhanhuo_rongyao_dj.mp3?v=20270101a' },
    { id: 'chuanqi',         title: '传奇 (弦乐版)',        artist: 'DJ串串香',   tag: '酷狗曲库',  size: '2.4 MB', url: './assets/music/chuanqi_strings.mp3?v=20270101a' },
    { id: 'wulack',          title: 'Wulack Sea (DJ版)',   artist: 'DJ锁链',     tag: '酷狗曲库',  size: '3.5 MB', url: './assets/music/wulack_sea_dj.mp3?v=20270101a' },
    { id: 'weilaishi',       title: '我的未来式 (十周年合唱版)', artist: '爱情公寓全体', tag: '酷狗曲库', size: '1.6 MB', url: './assets/music/wode_weilaishi.mp3?v=20270101a' },
    { id: 'qiji',            title: '奇迹再现 (DJ浪帝版)',  artist: '阿禾、浪帝', tag: '酷狗曲库',  size: '2.4 MB', url: './assets/music/qiji_zaixian_dj.mp3?v=20270101a' }
  ];

  var _opts = null;

  function injectStyles() {
    if (document.getElementById('lmMusicStyle')) return;
    var s = document.createElement('style');
    s.id = 'lmMusicStyle';
    s.textContent = [
      '#lmMusicBackdrop{position:fixed;inset:0;z-index:2060;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(3,5,14,0.78);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;}',
      '#lmMusicBackdrop.open{display:flex;}',
      '.lmm-card{width:min(420px,calc(100vw - 26px));max-height:calc(100dvh - 34px);overflow-y:auto;padding:20px;border-radius:22px;background:rgba(10,14,28,0.96);border:1px solid rgba(255,214,132,0.38);box-shadow:0 24px 64px rgba(0,0,0,0.78);color:#f4f7ff;}',
      '.lmm-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:5px;}',
      '.lmm-head h3{margin:0;font-size:16px;font-weight:700;}',
      '.lmm-close{border:0;background:rgba(255,255,255,0.09);color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:13px;flex-shrink:0;}',
      '.lmm-sub{font-size:11.5px;color:rgba(206,220,244,0.76);margin:0 0 12px;line-height:1.45;}',
      '.lmm-list{display:flex;flex-direction:column;gap:7px;margin-bottom:13px;}',
      '.lmm-track{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:13px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.045);color:#f3f7ff;text-align:left;cursor:pointer;transition:all 0.16s;touch-action:manipulation;}',
      '.lmm-track:hover{background:rgba(110,206,255,0.14);border-color:rgba(130,220,255,0.42);}',
      '.lmm-track.active{background:linear-gradient(135deg,rgba(255,208,118,0.24),rgba(78,210,255,0.20));border-color:rgba(255,220,136,0.82);box-shadow:0 0 18px rgba(255,204,112,0.18);}',
      '.lmm-left{display:flex;align-items:center;gap:10px;min-width:0;}',
      '.lmm-ico{width:32px;height:32px;border-radius:10px;background:rgba(255,255,255,0.08);display:inline-flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;}',
      '.lmm-track.active .lmm-ico{background:rgba(255,212,118,0.28);}',
      '.lmm-meta{display:flex;flex-direction:column;gap:1px;min-width:0;}',
      '.lmm-title{font-size:12.5px;font-weight:650;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.lmm-artist{font-size:10.5px;color:rgba(202,218,242,0.72);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.lmm-pill{flex-shrink:0;font-size:9.8px;padding:3px 8px;border-radius:999px;border:1px solid rgba(255,255,255,0.18);color:rgba(225,238,255,0.82);background:rgba(255,255,255,0.06);white-space:nowrap;}',
      '.lmm-track.active .lmm-pill{border-color:rgba(255,220,136,0.78);color:#ffe8ad;background:rgba(255,198,92,0.22);font-weight:600;}',
      '.lmm-sep{height:1px;background:rgba(255,255,255,0.10);margin:2px 0 12px;}',
      '.lmm-upload{width:100%;padding:11px 14px;border-radius:999px;border:1px solid rgba(255,214,132,0.72);background:linear-gradient(135deg,rgba(255,178,76,0.32),rgba(82,196,255,0.26));color:#fff7e4;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;touch-action:manipulation;}',
      '.lmm-upload:hover{background:linear-gradient(135deg,rgba(255,186,88,0.44),rgba(92,212,255,0.36));}',
      '.lmm-note{font-size:10px;color:rgba(195,210,235,0.62);margin:9px 0 0;line-height:1.4;text-align:center;}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function buildModal() {
    injectStyles();
    var bd = document.getElementById('lmMusicBackdrop');
    if (bd) return bd;
    bd = document.createElement('div');
    bd.id = 'lmMusicBackdrop';
    bd.innerHTML = [
      '<div class="lmm-card" role="dialog" aria-modal="true" aria-label="内置曲库与本地音乐">',
      '  <div class="lmm-head"><h3>🎵 音乐曲库 &amp; 本地上传</h3><button class="lmm-close" id="lmMusicCloseBtn" type="button">✕</button></div>',
      '  <p class="lmm-sub">默认打开自动播放 <b>Last Christmas</b>；也可切换已内嵌曲目，或继续上传你的本地音乐。</p>',
      '  <div class="lmm-list" id="lmMusicList"></div>',
      '  <div class="lmm-sep"></div>',
      '  <button class="lmm-upload" id="lmMusicLocalBtn" type="button">📂 从手机 / 电脑上传本地音乐</button>',
      '  <p class="lmm-note">支持 MP3 / WAV / M4A / AAC / OGG / FLAC · 切换模式音乐不断流</p>',
      '</div>'
    ].join('');
    document.body.appendChild(bd);

    function close() { bd.classList.remove('open'); }
    bd.addEventListener('click', function (e) { if (e.target === bd) close(); });
    bd.querySelector('#lmMusicCloseBtn').addEventListener('click', close);
    bd.querySelector('#lmMusicLocalBtn').addEventListener('click', function () {
      close();
      if (_opts && typeof _opts.onUpload === 'function') _opts.onUpload();
    });
    return bd;
  }

  function renderList(activeId) {
    var list = document.getElementById('lmMusicList');
    if (!list) return;
    list.innerHTML = TRACKS.map(function (t) {
      var isAct = t.id === activeId;
      return [
        '<button class="lmm-track' + (isAct ? ' active' : '') + '" data-tid="' + t.id + '" type="button">',
        '  <span class="lmm-left">',
        '    <span class="lmm-ico">' + (isAct ? '🎶' : '🎵') + '</span>',
        '    <span class="lmm-meta">',
        '      <span class="lmm-title">' + t.title + '</span>',
        '      <span class="lmm-artist">' + t.artist + ' · ' + t.size + '</span>',
        '    </span>',
        '  </span>',
        '  <span class="lmm-pill">' + (isAct ? '播放中' : t.tag) + '</span>',
        '</button>'
      ].join('');
    }).join('');
    list.querySelectorAll('[data-tid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tid = btn.getAttribute('data-tid');
        var track = TRACKS.find(function (x) { return x.id === tid; });
        if (!track) return;
        document.getElementById('lmMusicBackdrop').classList.remove('open');
        if (_opts && typeof _opts.onSelect === 'function') _opts.onSelect(track);
      });
    });
  }

  function open(opts) {
    _opts = opts || _opts || {};
    var bd = buildModal();
    var cur = (_opts && typeof _opts.getCurrentId === 'function') ? _opts.getCurrentId() : 'default';
    renderList(cur);
    bd.classList.add('open');
  }

  window.__lmMusicLibrary = {
    version: 1,
    tracks: TRACKS,
    open: open,
    close: function () {
      var bd = document.getElementById('lmMusicBackdrop');
      if (bd) bd.classList.remove('open');
    }
  };
})();
