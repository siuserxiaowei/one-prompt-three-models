// Astra：点火漆 → 点信封打开 → 点抽出卡片 → 点翻页；中间移动鼠标看烫金
export default async (page, h) => {
  const box = async s => { const b = await page.locator(s).first().boundingBox(); return b && { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height }; };
  const r = { steps: [] };
  await h.wait(1500); await h.shot('s0_closed');
  const seal = await box('#seal'); r.seal = seal;
  await h.glide(h.W * .7, h.H * .8, seal.x, seal.y, 900);
  await h.wait(400); h.mark('seal'); await page.mouse.click(seal.x, seal.y); r.steps.push(['seal', await page.getAttribute('#app', 'data-step')]);
  await h.wait(1500); await h.shot('s1_seal');
  const obj = await box('#object');
  for (const [name, ms] of [['open', 1700], ['pull', 2000], ['flip', 2000]]) {
    await h.glide(seal.x, seal.y, obj.x, obj.y - obj.h * .15, 500); h.mark(name); await page.mouse.click(obj.x, obj.y - obj.h * .15);
    await h.wait(ms); r.steps.push([name, await page.getAttribute('#app', 'data-step')]); await h.shot('s_' + name);
  }
  h.mark('foil');
  await h.glide(obj.x - obj.w * .45, obj.y - obj.h * .4, obj.x + obj.w * .45, obj.y + obj.h * .3, 1800);
  await h.shot('foil_a');
  await h.glide(obj.x + obj.w * .45, obj.y + obj.h * .3, obj.x - obj.w * .4, obj.y + obj.h * .35, 1600);
  await h.shot('foil_b');
  await h.glide(obj.x - obj.w * .4, obj.y + obj.h * .35, obj.x + obj.w * .3, obj.y - obj.h * .35, 1500);
  await h.wait(800); r.audio = await h.audio(); return r;
};
