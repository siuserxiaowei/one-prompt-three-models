// Opus 个性化：快速走到最后一页 → 点「也写一张送人」→ 改收信人/祝福/署名 → 预览一遍 → 新信封 → 打开看新祝福
export default async (page, h) => {
  await h.wait(1500);
  for (let i = 0; i < 7; i++) { await page.keyboard.press('Enter'); await h.wait(i < 3 ? 350 : 1500); }
  await h.wait(800); h.mark('make');
  const btn = page.locator('[data-act="make"]').first(); const b = await btn.boundingBox();
  await h.glide(900, 700, b.x + b.width / 2, b.y + b.height / 2, 700); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await h.wait(900); h.mark('type');
  await page.fill('#fTo', ''); await page.type('#fTo', '小满', { delay: 160 });
  await page.fill('#fMsg', ''); await page.type('#fMsg', '今年最开心的事，是认识了你。\n圣诞快乐，明年一起去看海！', { delay: 70 });
  await page.fill('#fFrom', ''); await page.type('#fFrom', '阿北', { delay: 160 });
  await h.wait(700); await h.shot('e_form');
  h.mark('preview'); await page.locator('[data-act="preview"]').first().click(); await h.wait(2600); await h.shot('e_env');
  for (let i = 0; i < 7; i++) { await page.keyboard.press('Enter'); await h.wait(i < 3 ? 350 : 1600); }
  await h.wait(1500); h.mark('msg'); await h.shot('e_msg'); await h.wait(1500);
  return {};
};
