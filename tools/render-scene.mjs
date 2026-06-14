#!/usr/bin/env node
// Рендер одной сцены SVG→PNG через headless Chrome — чтобы видеть арт и править его.
// Собирает standalone-HTML с css/styles.css + палитрой .sc-<key> + SVG сцены из js/art.js.
// Usage: node tools/render-scene.mjs <sceneKey> [outPng]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const key = process.argv[2] || 'office';
const out = process.argv[3] || `/tmp/scene-${key}.png`;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const css = readFileSync('css/styles.css', 'utf8');
const art = readFileSync('js/art.js', 'utf8');
(0, eval)(art + ';globalThis.SCENES=SCENES;');
const body = globalThis.SCENES[key];
if (!body) { console.error('нет сцены', key); process.exit(1); }

const W = 720, H = 480; // 2× от viewBox 360×240
const svg = `<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" style="width:${W}px;height:${H}px;display:block">${body}</svg>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head>
<body class="sc-${key}" style="margin:0;overflow:hidden">
<div class="scene-wrap" style="width:${W}px;height:${H}px;position:relative">${svg}</div>
</body></html>`;

const htmlPath = `/tmp/scene-${key}.html`;
writeFileSync(htmlPath, html);
execFileSync(CHROME, [
  '--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  `--window-size=${W},${H}`, `--screenshot=${out}`, `file://${htmlPath}`
], { stdio: 'pipe' });
console.log('rendered', out, 'for scene:', key);
