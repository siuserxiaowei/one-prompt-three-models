// Opus：在火漆上来回搓开 → 往上掀信封盖 → 往上抽卡片 → 点卡片翻两页；中间移动鼠标看烫金
export default async (page, h) => {
  const box = async s => { const b = await page.locator(s).first().boundingBox(); return b && { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height }; };
  const stage = () => page.evaluate(() => { try { return eval('stage'); } catch (e) { return 'n/a'; } });
  const r = { steps: [] };
  await h.wait(2200); await h.shot('s0_closed');
  const seal = await box('#seal'); r.seal = seal;
  await h.glide(h.W * .75, h.H * .85, seal.x, seal.y, 900); h.mark('seal');
  await page.mouse.down();
  // 来回搓：每一下 ±55px，跟提示「按住火漆用力拖动，把它掰开」一致
  for (let i = 0; i < 8; i++) { const dir = i % 2 ? -1 : 1;
    for (let k = 0; k <= 14; k++) { await page.mouse.move(seal.x + dir * (-55 + 110 * k / 14), seal.y + Math.sin(k / 2) * 10); await h.wait(18); } }
  await page.mouse.up(); r.steps.push(['seal', await stage()]);
  await h.wait(1600); await h.shot('s1_seal');
  const env = await box('#envelope');
  // 掀盖：从信封上半部往上拖
  h.mark('open'); await h.glide(env.x, env.y - env.h * .2, env.x, env.y - env.h * .2 - 260, 900, true);
  await h.wait(1500); r.steps.push(['open', await stage()]); await h.shot('s_open');
  // 抽卡：从露出的卡片往上拖
  const card = await box('#envCard');
  h.mark('pull'); await h.glide(card.x, card.y - card.h * .3, card.x, card.y - card.h * .3 - 320, 1100, true);
  await h.wait(2400); r.steps.push(['pull', await stage()]); await h.shot('s_pull');
  const book = await box('#book');
  h.mark('flip'); await page.mouse.click(book.x, book.y); await h.wait(1600); await h.shot('s_flip1');
  const bf = await box('#baseFace');
  await page.mouse.click(bf.x - bf.w * .4, bf.y + bf.h * .42); await h.wait(2000); await h.shot('s_flip2');
  r.steps.push(['flip', await page.evaluate(() => { try { return eval('page'); } catch (e) { return 'n/a'; } })]);
  h.mark('foil');
  await h.glide(h.W * .2, h.H * .2, h.W * .8, h.H * .7, 1800); await h.shot('foil_a');
  await h.glide(h.W * .8, h.H * .7, h.W * .25, h.H * .75, 1600); await h.shot('foil_b');
  await h.glide(h.W * .25, h.H * .75, h.W * .7, h.H * .25, 1500);
  await h.wait(800); r.audio = await h.audio(); return r;
};
