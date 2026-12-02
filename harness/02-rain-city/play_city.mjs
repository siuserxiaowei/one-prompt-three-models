// 山城：开屏 3 秒 → 点「自动漫游」录 32 秒 → 晴 / 雪 / 雨 各切一次（每次 5 秒）
export default async (page, h) => {
  const btn = async re => { const l = page.getByRole('button', { name: re }).first(); if (await l.count()) return l; const t = page.getByText(re).first(); return (await t.count()) ? t : null; };
  const r = { found: {} };
  await h.wait(3000); await h.shot('c0_open');
  const tour = await btn(/自动漫游|漫游/); r.found.tour = !!tour;
  if (tour) { const b = await tour.boundingBox(); await h.glide(h.W / 2, h.H / 2, b.x + b.width / 2, b.y + b.height / 2, 700); h.mark('tour'); await tour.click(); }
  for (let i = 0; i < 8; i++) { await h.wait(4000); await h.shot(`tour_${(i + 1) * 4}`); }
  await h.wait(800);
  for (const [k, re] of [['sun', /^\s*(☀️?\s*)?晴/], ['snow', /^\s*(❄️?\s*)?雪/], ['rain', /^\s*(🌧️?\s*)?雨/]]) {
    let l = await btn(re); if (!l) l = await btn(new RegExp(k === 'sun' ? '晴' : k === 'snow' ? '雪' : '雨'));
    r.found[k] = !!l; if (!l) continue;
    const b = await l.boundingBox(); await h.glide(h.W * .5, h.H * .5, b.x + b.width / 2, b.y + b.height / 2, 500); h.mark(k); await l.click(); await h.wait(4500); await h.shot('w_' + k);
  }
  return r;
};
