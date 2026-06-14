#!/usr/bin/env node
// Статический аудит графа сцен «Холодного неона».
// Без исполнения JS: регэкспом достаёт узлы N.<id> и ссылки go/forceGo/render,
// затем считает достижимость от n_start, битые ссылки и тупики.
//
// Мультифайловый режим (по умолчанию): узлы — js/nodes/*.js, помощники/движок
// (forceGo, render) — js/state.js + js/engine.js (глобальные seed'ы).
// Фоллбек: если js/nodes/ нет — старый монолит (один HTML, путь аргументом).
// Usage: node tools/check-graph.mjs [rootDir|monolith.html]

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const SPECIAL = new Set(['__restart', '__title']);
const START = 'n_start';
const strictRe = /(?:\bgo\s*:|\bforceGo\s*=|\brender\(\s*)\s*'([A-Za-z0-9_]+)'/g;
const litRe = /'([A-Za-z0-9_]+)'/g;
const defRe = /\bN\.([A-Za-z0-9_]+)\s*=\s*\{/g;

const lineAt = (text, idx) => text.slice(0, idx).split('\n').length;

// --- определяем источники: мультифайл vs монолит ---
const arg = process.argv[2] || '.';
const nodeDir = join(arg, 'js/nodes');
let nodeFiles, helperFiles, label;

if (existsSync(nodeDir)) {
  nodeFiles = readdirSync(nodeDir).filter(f => f.endsWith('.js')).sort().map(f => join(nodeDir, f));
  helperFiles = ['js/state.js', 'js/engine.js'].map(f => join(arg, f)).filter(existsSync);
  label = `${nodeFiles.length} файлов узлов + ${helperFiles.length} служебных`;
} else {
  // монолит: одна HTML/JS-простыня
  const mono = arg.endsWith('.html') || arg.endsWith('.js') ? arg : join(arg, 'holodny_neon.html');
  nodeFiles = [mono];
  helperFiles = [];
  label = mono;
}

// --- сбор узлов и рёбер ---
const fileData = nodeFiles.map(path => {
  const text = readFileSync(path, 'utf8');
  const defs = [];
  let m; defRe.lastIndex = 0;
  while ((m = defRe.exec(text))) defs.push({ id: m[1], start: m.index });
  return { path, text, defs };
});

const defined = new Set();
const defLoc = new Map();
for (const { path, text, defs } of fileData) {
  for (const d of defs) {
    defined.add(d.id);
    defLoc.set(d.id, `${path}:${lineAt(text, d.start)}`);
  }
}

const edges = new Map();
const endings = new Set();
const broken = new Set();

for (const { text, defs } of fileData) {
  for (let i = 0; i < defs.length; i++) {
    const { id, start } = defs[i];
    const end = i + 1 < defs.length ? defs[i + 1].start : text.length;
    const chunk = text.slice(start, end);
    if (/\bending\s*:\s*true\b/.test(chunk)) endings.add(id);

    let r;
    strictRe.lastIndex = 0;
    while ((r = strictRe.exec(chunk))) {
      if (!SPECIAL.has(r[1]) && !defined.has(r[1])) broken.add(r[1]);
    }
    const out = edges.get(id) || new Set();
    litRe.lastIndex = 0;
    while ((r = litRe.exec(chunk))) if (defined.has(r[1]) && r[1] !== id) out.add(r[1]);
    edges.set(id, out);
  }
}

// глобальные seed'ы: forceGo/render в служебных файлах (hp()→end_bleed, render('n_start'))
const globalSeeds = new Set();
for (const f of helperFiles) {
  const text = readFileSync(f, 'utf8');
  let r; strictRe.lastIndex = 0;
  while ((r = strictRe.exec(text))) if (defined.has(r[1])) globalSeeds.add(r[1]);
}

// --- достижимость BFS ---
const reachable = new Set();
const queue = [START, ...globalSeeds];
while (queue.length) {
  const cur = queue.shift();
  if (reachable.has(cur)) continue;
  reachable.add(cur);
  for (const t of (edges.get(cur) || [])) if (!reachable.has(t)) queue.push(t);
}

// --- находки ---
const brokenList = [...broken].sort();
const deadEnds = [...defined].filter(id => !endings.has(id) && (edges.get(id)?.size ?? 0) === 0).sort();
const unreachEndings = [...endings].filter(id => !reachable.has(id)).sort();
const unreachable = [...defined].filter(id => !reachable.has(id)).sort();

let fail = 0;
const report = (title, items, crit) => {
  if (!items.length) { console.log(`OK   ${title}: 0`); return; }
  if (crit) fail++;
  console.log(`${crit ? 'FAIL' : 'WARN'} ${title}: ${items.length}`);
  for (const id of items) console.log(`      - ${id}  (${defLoc.get(id) || '?'})`);
};

console.log(`Граф «Холодный неон» — ${defined.size} узлов, ${endings.size} концовок`);
console.log(`Источник: ${label}\n`);
report('Битые ссылки (go/forceGo/render → нет узла)', brokenList, true);
report('Тупики (не-ending без выходов)', deadEnds, true);
report('Недостижимые концовки', unreachEndings, true);
report('Недостижимые узлы (нет пути от n_start)', unreachable, false);

console.log(`\nДостижимо ${reachable.size}/${defined.size} узлов.`);
process.exit(fail ? 1 : 0);
