// 手机检查：390×844 触屏，开屏截图 → 连点屏幕中间 6 次（每次等 1.8 秒）→ 截图；记录报错
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright-core');
import fs from 'fs'; import path from 'path';
const [file, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage(); const errs = [];
p.on('pageerror', e => errs.push(String(e.message))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(3000);
await p.screenshot({ path: out + '/m0.png' });
const ov = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight }));
for (let i = 0; i < 6; i++) { await p.touchscreen.tap(195, 430); await p.waitForTimeout(1800); if (i === 2) await p.screenshot({ path: out + '/m1.png' }); }
await p.screenshot({ path: out + '/m2.png' });
console.log(JSON.stringify({ file: path.basename(path.dirname(file)), overflow: ov, errs }));
await b.close();
