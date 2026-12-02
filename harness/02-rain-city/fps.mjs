// 帧率：不录屏，点「自动漫游」后数 30 秒 requestAnimationFrame；同时记报错、渲染器信息
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright-core');
import path from 'path';
const [file, size = '1280x720'] = process.argv.slice(2); const [W, H] = size.split('x').map(Number);
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: W, height: H } }); const errs = [];
p.on('pageerror', e => errs.push(String(e.message))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.addInitScript(() => { window.__f = []; const loop = t => { window.__f.push(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(3000);
const tour = p.getByRole('button', { name: /自动漫游|漫游/ }).first();
const hasTour = await tour.count(); if (hasTour) await tour.click();
await p.evaluate(() => { window.__f = []; }); await p.waitForTimeout(30000);
const r = await p.evaluate(() => { const f = window.__f; const secs = {}; f.forEach(t => { const s = Math.floor((t - f[0]) / 1000); secs[s] = (secs[s] || 0) + 1; });
  const v = Object.values(secs).slice(0, -1); return { avg: +(f.length / ((f[f.length - 1] - f[0]) / 1000)).toFixed(1), min1s: Math.min(...v), gpu: (() => { const c = document.createElement('canvas').getContext('webgl'); const e = c.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; })() }; });
console.log(JSON.stringify({ file: path.basename(path.dirname(file)), hasTour: !!hasTour, ...r, errs: errs.slice(0, 5) }));
await b.close();
