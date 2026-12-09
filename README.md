# ming-lao6

LIMING 3D music album + life-lines

一个用 HTML 做的 3D 粒子音乐相册 + 电影式人生时间线。打开就能在浏览器里跑，不用装任何东西。

A 3D particle music album + a cinematic life-lines timeline, built in plain HTML. Open it in a browser — nothing to install.

## Demo / 演示

- Music album / 音乐相册：`index.html`
- Life-lines timeline / 人生时间线：`life-lines.html`
- GitHub Pages demo link: _（开启 GitHub Pages 后把链接贴在这里 / add the link here after enabling GitHub Pages）_

## What it is / 这是什么

### 1. `index.html` — 3D particle music album / 3D 粒子音乐相册

- 3D particle visuals built with Three.js — about 16,000 particles, 30 effects
  3D 粒子画面（Three.js），约 1.6 万个粒子，30 种特效
- Upload your own photos and audio; the visuals react to the music
  可以上传自己的照片和音频，画面随音乐变化
- Gesture control (MediaPipe Hands), screenshot and recording
  手势控制（MediaPipe Hands），支持截图和录制

### 2. `life-lines.html` — 110-second cinematic life-lines timeline / 110 秒电影式人生时间线

- A 110-second cinematic timeline with 14 life lines / tracks
  110 秒电影式时间线，14 条人生轨迹
- Handwritten-style 3D projection
  手写风格的 3D 投影
- 4K export
  支持 4K 导出

## How to run / 怎么打开

1. Download or clone this repository / 下载或克隆这个仓库：
   ```
   git clone https://github.com/Zhang-7706/ming-lao6.git
   ```
2. Open `index.html` in a browser for the music album, or `life-lines.html` for the timeline.
   用浏览器打开 `index.html` 看音乐相册，打开 `life-lines.html` 看人生时间线。
3. Upload your own photos / audio on the page to replace the placeholders.
   在页面里上传自己的照片 / 音频，即可替换占位内容。

No build step, no server needed — just open the HTML files.
不用构建、不用起服务器，直接打开 HTML 文件就行。

## Tech stack / 技术栈

- Three.js — 3D particles / 3D 粒子
- Web Audio — music visualisation and sound / 音乐可视化与声音
- Canvas 2D — timeline rendering / 时间线渲染
- MediaPipe Hands — gesture control / 手势控制
- Plain HTML / CSS / JavaScript — no framework, no build step / 纯 HTML/CSS/JS，无框架、无构建

## Project structure / 文件结构

```
ming-lao6/
├── README.md          # this file / 本文件
├── index.html         # 3D particle music album / 3D 粒子音乐相册
└── life-lines.html    # 110-second life-lines timeline / 110 秒人生时间线
```

## Notes / 说明

- The repo ships with no real songs, photos or videos: it opens with synthesised audio and gradient placeholder cards until you upload your own media.
  仓库里没有自带真实歌曲、照片或视频：打开时是合成音和渐变占位卡，上传自己的素材后才会替换。
- Built with Codex.
  用 Codex 搭建。

## License / 许可

_All rights reserved unless stated otherwise. / 未声明时保留所有权利。_
