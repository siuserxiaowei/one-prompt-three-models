// Neon：点火漆 → 往上拖开封盖 → 往上抽卡片 → 往左拖翻两页 → 点右页许愿星；中间移动鼠标看烫金
export default async (page, h) => {
  const st = () => page.evaluate(() => { try { return eval('state.stage'); } catch (e) { return 'n/a'; } });
  const r = { steps: [] }; const cx = 640, cy = 405;
  await h.wait(3000); await h.shot('s0_closed');
  await h.glide(960, 680, cx, cy, 900); await h.wait(300);
  h.mark('seal'); await page.mouse.click(cx, cy); await h.wait(1800); r.steps.push(['seal', await st()]); await h.shot('s1_seal');
  h.mark('open'); await h.glide(cx, 330, cx, 90, 1000, true); await h.wait(1800); r.steps.push(['open', await st()]); await h.shot('s_open');
  h.mark('pull'); await h.glide(cx, 360, cx, 80, 1100, true); await h.wait(2600); r.steps.push(['pull', await st()]); await h.shot('s_pull');
  h.mark('flip'); await h.glide(820, 420, 460, 430, 1000, true); await h.wait(2000); r.steps.push(['flip1', await st()]); await h.shot('s_flip1');
  await h.glide(900, 420, 520, 430, 1000, true); await h.wait(2200); r.steps.push(['flip2', await st()]); await h.shot('s_flip2');
  h.mark('foil');
  await h.glide(250, 160, 1030, 640, 1800); await h.shot('foil_a');
  await h.glide(1030, 640, 300, 650, 1600); await h.shot('foil_b');
  await h.glide(300, 650, 980, 180, 1500);
  h.mark('star'); await page.mouse.click(820, 400); await h.wait(1800); await h.shot('s_star');
  r.audio = await h.audio(); return r;
};
