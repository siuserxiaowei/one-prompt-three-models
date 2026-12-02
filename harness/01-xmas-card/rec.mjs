// 录一张贺卡的真实操作：node rec.mjs <page dir> <play.mjs> <outdir> [WxH]
// - 静态服务页面目录，CDP screencast 实时抓帧（带时间戳）→ frames/ + frames.txt（ffmpeg concat）
// - 钩住 AudioContext：统计连到 destination 的节点，并把贺卡自己的声音录成 webm（存 audio.webm）
// - 记录控制台报错 / 页面异常 / 请求失败 → log.json
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
import http from 'http'; import fs from 'fs'; import path from 'path';
const [dir, playFile, out, size = '1280x800'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'frames'), { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const srv = http.createServer((q, r) => { let p = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(b); } }); });
await new Promise(r => srv.listen(0, r)); const url = `http://127.0.0.1:${srv.address().port}/`;
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--force-color-profile=srgb'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const log = { console: [], pageerror: [], requestfailed: [], requests: [] };
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') log.console.push(`[${m.type()}] ${m.text()}`.slice(0, 400)); });
page.on('pageerror', e => log.pageerror.push(String(e.message || e).slice(0, 400)));
page.on('requestfailed', r => log.requestfailed.push(r.url() + ' ' + (r.failure()?.errorText || '')));
page.on('request', r => { if (!r.url().startsWith(url)) log.requests.push(r.url()); });
await page.addInitScript(() => {
  window.__audio = { contexts: 0, destConnects: 0, started: 0, media: 0 };
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const conn = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dst, ...rest) {
    try { if (dst instanceof AudioDestinationNode) { window.__audio.destConnects++; const c = this.context;
      if (!c.__tap) { c.__tap = c.createMediaStreamDestination(); const rec = new MediaRecorder(c.__tap.stream, { mimeType: 'audio/webm' }); c.__chunks = []; rec.ondataavailable = e => c.__chunks.push(e.data); rec.start(250); c.__rec = rec; (window.__recs ||= []).push(c); window.__audio.recT0 = performance.now(); }
      conn.call(this, c.__tap); } } catch (e) {}
    return conn.call(this, dst, ...rest);
  };
  const Wrap = function (...a) { const c = new AC(...a); window.__audio.contexts++; return c; }; Wrap.prototype = AC.prototype;
  window.AudioContext = Wrap; window.webkitAudioContext = Wrap;
  const st = AudioScheduledSourceNode.prototype.start; AudioScheduledSourceNode.prototype.start = function (...a) { window.__audio.started++; return st.apply(this, a); };
  const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__audio.media++; return pl.call(this); };
});
const cdp = await ctx.newCDPSession(page);
const frames = []; let rec = false, t00 = null;
cdp.on('Page.screencastFrame', async f => {
  cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  if (!rec) return; const ts = f.metadata.timestamp; if (t00 === null) t00 = ts;
  const n = `f${String(frames.length).padStart(5, '0')}.jpg`; fs.writeFileSync(path.join(out, 'frames', n), Buffer.from(f.data, 'base64')); frames.push([n, ts - t00]);
});
const marks = [];
const h = {
  W, H, url, page, mark: (name) => { marks.push([name, t00 === null ? 0 : (Date.now() / 1000 - wall0)]); },
  shot: (name) => page.screenshot({ path: path.join(out, name + '.png') }),
  glide: async (x0, y0, x1, y1, ms = 800, down = false) => { const n = Math.max(2, Math.round(ms / 16)); await page.mouse.move(x0, y0); if (down) await page.mouse.down();
    for (let i = 1; i <= n; i++) { const k = i / n, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; await page.mouse.move(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e); await page.waitForTimeout(ms / n); }
    if (down) await page.mouse.up(); },
  wait: ms => page.waitForTimeout(ms),
  audio: () => page.evaluate(() => window.__audio),
};
let wall0 = 0;
await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(400);
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
rec = true; wall0 = Date.now() / 1000; log.perfAtRec = await page.evaluate(() => performance.now());
const play = (await import(path.resolve(playFile))).default;
let result = {}; try { result = (await play(page, h)) || {}; } catch (e) { log.playError = String(e.stack || e); }
await page.waitForTimeout(300); rec = false; await cdp.send('Page.stopScreencast');
log.audio = await page.evaluate(() => window.__audio).catch(() => null);
// 导出贺卡声音
const audioB64 = await page.evaluate(async () => { const c = (window.__recs || [])[0]; if (!c) return null; await new Promise(r => { c.__rec.onstop = r; c.__rec.stop(); });
  const b = new Blob(c.__chunks, { type: 'audio/webm' }); const buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return { b64: btoa(s), offset: (window.__audio.recT0 || 0) }; }).catch(e => ({ err: String(e) }));
if (audioB64?.b64) { fs.writeFileSync(path.join(out, 'audio.webm'), Buffer.from(audioB64.b64, 'base64')); log.audioOffsetPerf = audioB64.offset; }
log.audioStartInVideo = log.audioOffsetPerf ? (log.audioOffsetPerf - log.perfAtRec) / 1000 : null;
log.result = result; log.marks = marks; log.frames = frames.length; log.dur = frames.length ? frames[frames.length - 1][1] : 0;
// concat 列表：每帧持续到下一帧
const lines = frames.map(([n, t], i) => `file 'frames/${n}'\nduration ${((frames[i + 1]?.[1] ?? t + 1 / 30) - t).toFixed(4)}`);
if (frames.length) lines.push(`file 'frames/${frames[frames.length - 1][0]}'`);
fs.writeFileSync(path.join(out, 'frames.txt'), lines.join('\n'));
fs.writeFileSync(path.join(out, 'log.json'), JSON.stringify(log, null, 1));
await browser.close(); srv.close();
console.log(`frames=${frames.length} dur=${log.dur.toFixed(1)}s fps≈${(frames.length / Math.max(log.dur, .1)).toFixed(1)} errors=${log.console.filter(x => x.startsWith('[error')).length}+${log.pageerror.length} audio=${JSON.stringify(log.audio)}`);
