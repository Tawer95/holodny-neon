#!/usr/bin/env node
// Контакт-лист: все сцены в одну PNG-сетку — для быстрого QA арта.
// Usage: node tools/render-all.mjs [outPng]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const out = process.argv[2] || '/tmp/scenes-all.png';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const css = readFileSync('css/styles.css', 'utf8');
const art = readFileSync('js/art.js', 'utf8');
(0, eval)(art + ';globalThis.SCENES=SCENES;');

const keys = Object.keys(globalThis.SCENES);
const W = 360, H = 240, COLS = 2;
const cell = k => `
<div style="position:relative">
  <div class="sc-${k}" style="width:${W}px;height:${H}px">
    <div class="scene-wrap" style="width:${W}px;height:${H}px;position:relative">
      <svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" style="width:${W}px;height:${H}px;display:block">${globalThis.SCENES[k]}</svg>
    </div>
  </div>
  <div style="position:absolute;top:4px;left:6px;font:bold 12px monospace;color:#fff;text-shadow:0 0 4px #000">${k}</div>
</div>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
body{margin:0;background:#000;display:grid;grid-template-columns:repeat(${COLS},${W}px);gap:2px;width:${COLS * W + 2}px}</style></head>
<body>${keys.map(cell).join('')}</body></html>`;

const htmlPath = '/tmp/scenes-all.html';
writeFileSync(htmlPath, html);
const rows = Math.ceil(keys.length / COLS);
execFileSync(CHROME, [
  '--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  `--window-size=${COLS * W + 2},${rows * H + 2}`, `--screenshot=${out}`, `file://${htmlPath}`
], { stdio: 'pipe' });
console.log('contact sheet:', out, '—', keys.length, 'scenes');
