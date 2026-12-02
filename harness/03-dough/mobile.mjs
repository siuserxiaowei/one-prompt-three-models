// 手机：390×844 触屏。开屏截图 → 从屏幕上找到的面团中心（参数传入）用手指往左拖 220px，拖住时截图 → 松手 1.5 秒截图
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright-core');
import path from 'path'; import fs from 'fs';
const [file, out, X, Y] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.message)));
await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(2500); await p.screenshot({ path: out + '/m0.png' });
if (X) { const cdp = await ctx.newCDPSession(p); const tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await tp('touchStart', +X, +Y); for (let i = 1; i <= 30; i++) { await tp('touchMove', +X - 7 * i, +Y); await p.waitForTimeout(30); }
  await p.waitForTimeout(300); await p.screenshot({ path: out + '/m1_drag.png' }); await tp('touchEnd'); await p.waitForTimeout(1500); await p.screenshot({ path: out + '/m2_after.png' }); }
console.log(JSON.stringify({ file: path.basename(path.dirname(file)), errs, overflow: await p.evaluate(() => document.documentElement.scrollWidth) }));
await b.close();
