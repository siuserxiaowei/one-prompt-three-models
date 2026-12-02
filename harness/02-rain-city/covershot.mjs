// 封面用干净截图：960×1080，点「自动漫游」后第 N 秒，藏掉页面上所有 UI（只留画布）
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright-core');
import path from 'path';
const [file, out, sec = '8'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 960, height: 1080 }, deviceScaleFactor: 1 });
await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(3000);
await p.getByRole('button', { name: /自动漫游|漫游/ }).first().click();
await p.waitForTimeout(+sec * 1000 - 300);
await p.evaluate(() => { const c = document.querySelector('canvas'); let n = c;
  while (n && n !== document.body) { for (const s of n.parentElement.children) if (s !== n) s.style.visibility = 'hidden'; n = n.parentElement; } });
await p.waitForTimeout(300); await p.screenshot({ path: out }); await b.close();
