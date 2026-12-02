// 同样的操作：开屏后滚轮放大 6 格、在 4 个方向拖转，各截一张，找吊脚楼 / 台阶巷
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright-core');
import path from 'path'; import fs from 'fs';
const [file, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(3500);
await p.mouse.move(640, 380); for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, -240); await p.waitForTimeout(150); }
await p.waitForTimeout(1200); await p.screenshot({ path: out + '/z0.png' });
for (let k = 1; k <= 3; k++) { await p.mouse.move(640, 380); await p.mouse.down(); for (let i = 0; i <= 20; i++) { await p.mouse.move(640 + i * 12, 380 + (k === 2 ? i * 4 : 0)); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/z${k}.png` }); }
await b.close();
