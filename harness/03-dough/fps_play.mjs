// 帧率：不录屏，跑同一套 play 动作，数 requestAnimationFrame（平均 / 最差 1 秒）；另做手机触屏拖一下看面团动没动
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright-core');
import path from 'path'; import { blobs } from './blobs.mjs';
const [file, playFile] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const W = 1280, H = 720, p = await b.newPage({ viewport: { width: W, height: H } }); const errs = [];
p.on('pageerror', e => errs.push(String(e.message))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.addInitScript(() => { window.__f = []; const loop = t => { window.__f.push(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(500);
const h = { W, H, url: file, page: p, mark() {}, shot: async () => {}, wait: ms => p.waitForTimeout(ms), audio: async () => null,
  glide: async (x0, y0, x1, y1, ms = 800, down = false) => { const n = Math.max(2, Math.round(ms / 16)); await p.mouse.move(x0, y0); if (down) await p.mouse.down(); for (let i = 1; i <= n; i++) { const k = i / n; await p.mouse.move(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); await p.waitForTimeout(ms / n); } if (down) await p.mouse.up(); } };
await (await import(path.resolve(playFile))).default(p, h);
const r = await p.evaluate(() => { const f = window.__f.filter(t => t > 2500); const secs = {}; f.forEach(t => { const s = Math.floor((t - f[0]) / 1000); secs[s] = (secs[s] || 0) + 1; });
  const v = Object.values(secs).slice(0, -1); return { avg: +(f.length / ((f[f.length - 1] - f[0]) / 1000)).toFixed(1), min1s: Math.min(...v) }; });
await b.close();
// 手机：390×844 触屏，从面团中心往右下拖 120px
const b2 = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const ctx = await b2.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const m = await ctx.newPage();
const merr = []; m.on('pageerror', e => merr.push(String(e.message)));
await m.goto('file://' + path.resolve(file)); await m.waitForTimeout(2500);
const before = (await blobs(m)).blobs[0]; let after = null, during = null;
if (before) { const cdp = await ctx.newCDPSession(m); const tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await tp('touchStart', before.x / 2, before.y / 2); for (let i = 1; i <= 20; i++) { await tp('touchMove', before.x / 2 + 6 * i, before.y / 2 + 6 * i); await m.waitForTimeout(25); }
  await m.waitForTimeout(300); during = (await blobs(m)).blobs[0]; await tp('touchEnd'); await m.waitForTimeout(400); after = (await blobs(m)).blobs[0];
  await m.screenshot({ path: path.join(path.dirname(path.resolve(file)), 'mobile_drag.png') }); }
await b2.close();
console.log(JSON.stringify({ file: path.basename(path.dirname(file)), ...r, errs: errs.slice(0, 5), mobile: { before, during, after, errs: merr.slice(0, 3) } }));
