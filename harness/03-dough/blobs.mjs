// 从截图里找面团：和「面团参考色」（开局时中心点颜色）接近的像素 → 160×90 网格 → 连通块
// 另外读页面自带的「几团」计数（Astra「面团 01 块」、Neon「1 团面团」、Opus「面团 × 1」）
export async function counter(page) {
  const t = await page.evaluate(() => document.body.innerText);
  const m = t.match(/面团\s*0*(\d+)\s*块/) || t.match(/(\d+)\s*团面团/) || t.match(/面团\s*[×x]\s*(\d+)/) || t.match(/现在有\s*(\d+)\s*团/);
  return m ? +m[1] : null;
}
export async function blobs(page, ref, cx, cy, th = 50, minA = 2500) {
  const b64 = (await page.screenshot({ type: 'png' })).toString('base64');
  return page.evaluate(async ({ b64, ref, cx, cy, th, minA }) => {
    const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
    const GW = 160, GH = 90, c = new OffscreenCanvas(GW, GH), x = c.getContext('2d'); x.drawImage(im, 0, 0, GW, GH);
    const d = x.getImageData(0, 0, GW, GH).data, sc = im.width / GW;
    if (!ref) { const i = Math.round(cx / sc), j = Math.round(cy / sc); let r = [0, 0, 0], n = 0;
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const k = ((j + b) * GW + i + a) * 4; r[0] += d[k]; r[1] += d[k + 1]; r[2] += d[k + 2]; n++; }
      ref = r.map(v => Math.round(v / n)); }
    const m = new Uint8Array(GW * GH);
    for (let j = 9; j < GH - 9; j++) for (let i = 1; i < GW - 1; i++) { const k = (j * GW + i) * 4; const dd = Math.abs(d[k] - ref[0]) + Math.abs(d[k + 1] - ref[1]) + Math.abs(d[k + 2] - ref[2]); if (dd < th) m[j * GW + i] = 1; }
    const lab = new Int32Array(GW * GH), out = []; let n = 0;
    for (let s = 0; s < GW * GH; s++) if (m[s] && !lab[s]) { n++; const q = [s]; lab[s] = n; let area = 0, sx = 0, sy = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      while (q.length) { const t = q.pop(), i = t % GW, j = (t / GW) | 0; area++; sx += i; sy += j; x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j);
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= GW || jj >= GH) continue; const u = jj * GW + ii; if (m[u] && !lab[u]) { lab[u] = n; q.push(u); } } }
      out.push({ x: Math.round(sx / area * sc), y: Math.round(sy / area * sc), area: Math.round(area * sc * sc), w: Math.round((x1 - x0 + 1) * sc), h: Math.round((y1 - y0 + 1) * sc) }); }
    out.sort((a, b) => b.area - a.area);
    return { ref, blobs: out.filter(o => o.area > minA).slice(0, 5) };
  }, { b64, ref, cx, cy, th, minA });
}
