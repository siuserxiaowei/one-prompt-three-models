// 面团：三张页面用同一套鼠标动作（面团位置从开局截图里找，几团读页面自带计数）
//  ① 捏扁：在面团中心按住不动 1.2 秒（题目原话「按住能捏扁」），松手看 1.5 秒
//  ② 拉长：按住面团左缘往左慢拉 520px（2.2 秒），停 1 秒，松手
//  ③ 甩：按住最大那团，90ms 内往右上甩 320px 松手
//  ④ 揉回：如果分成了两团以上，把第二大那团拖到最大那团上
import { blobs, counter } from './blobs.mjs';
// 参考色取样点 [x, y, 色差阈值, 最小面积]；按页面目录名匹配，'opus-run1' 要排在 'opus' 前面
// opus = 重跑版（深色木桌）；opus-run1 = 第 1 次被额度打断的版本（墙也是米色，阈值收紧）
const START = { astra: [640, 395, 50], neon: [637, 355, 50], 'opus-run1': [640, 505, 30], opus: [640, 360, 50, 1200] };
export default async (page, h) => {
  const who = Object.keys(START).find(k => h.url && process.argv[2].includes(k)); const [cx, cy, th, minA] = START[who];
  const R = { who, steps: [] }; let ref = null;
  const log = async k => { const b = await blobs(page, ref, cx, cy, th, minA); ref = b.ref; const c = await counter(page); R.steps.push({ k, count: c, n: b.blobs.length, b: b.blobs.slice(0, 3) }); return b.blobs; };
  await h.wait(2500); let bl = await log('start'); await h.shot('d0'); let B = bl[0];
  h.mark('squash'); await h.glide(h.W * .85, h.H * .8, B.x, B.y, 700); await page.mouse.down(); await h.wait(1200); await log('squash_hold'); await h.shot('d1_squash'); await page.mouse.up(); await h.wait(1500); await log('squash_after'); await h.shot('d2_rebound');
  bl = await log('pre_stretch'); B = bl[0];
  h.mark('stretch'); await h.glide(B.x, B.y + 150, B.x - B.w * .38, B.y, 600); await page.mouse.down();
  for (let i = 1; i <= 66; i++) { await page.mouse.move(B.x - B.w * .38 - 520 * i / 66, B.y); await h.wait(33); }
  await h.wait(1000); await log('stretch_hold'); await h.shot('d3_stretch'); await page.mouse.up(); await h.wait(1500); bl = await log('stretch_after'); await h.shot('d4_after_stretch');
  B = bl[0]; h.mark('fling'); await h.glide(B.x + 150, B.y + 120, B.x, B.y, 500); await page.mouse.down(); await h.wait(150);
  for (let i = 1; i <= 6; i++) { await page.mouse.move(B.x + 320 * i / 6, B.y - 60 * i / 6); await h.wait(15); }
  await page.mouse.up(); await h.wait(1800); bl = await log('fling_after'); await h.shot('d5_fling');
  const cnt = R.steps.at(-1).count;
  if ((cnt ?? bl.length) < 2) R.noSplit = true;
  for (let k = 0; k < 3 && ((R.steps.at(-1).count ?? bl.length) >= 2) && bl.length >= 2; k++) { const [big, small] = bl; h.mark('merge' + k);
    await h.glide(big.x, big.y + 150, small.x, small.y, 600); await h.wait(200); await page.mouse.down(); await h.wait(150);
    const N = Math.max(50, Math.round(Math.hypot(big.x - small.x, big.y - small.y) / 6));   // 慢慢拖：每帧约 6px，别变成「甩」
    for (let i = 1; i <= N; i++) { await page.mouse.move(small.x + (big.x - small.x) * i / N, small.y + (big.y - small.y) * i / N); await h.wait(30); }
    await h.wait(600); await page.mouse.up(); await h.wait(2200); bl = await log('merge_after' + k); await h.shot('d6_merge' + k); }
  await h.wait(600); return R;
};
