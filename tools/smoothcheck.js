// Is it smooth to look at? Draws a fight for real, 60 pictures a second, and compares each picture with the one before it.
//
//   node tools/smoothcheck.js OUTDIR [--jobs=4] [--port=9700] [--hits] MOVE:FIGHT[:secs[:more=1;query=2]] ...        MOVE '-': no forced move, SECS of the fight as it goes
//
// For each it lists:
//   JUMP     a picture that changes far more than the ones round it (something appears, vanishes or snaps), away from a hit
//   FLICKER  one picture that isn't like the one before or the one after, though those two are alike
//   SLOW     how long the pictures took to draw (the middle one, the worst twentieth, the worst). Only compare runs made with the same --jobs
// and saves OUTDIR/MOVE.jpg: a row of five pictures for each of the worst (two before, itself, two after). --hits: OUTDIR/MOVE-hits.jpg as well, a row for each hit, close up
// on whoever it hits (0.12 s before, 0.03 before, on it, and 0.05, 0.12, 0.25, 0.5 s after). It uses tools/film.html, so its other settings (skill=0: nobody blocks) go in the query.
const tidy = require('./tidy');
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const A = process.argv.slice(2), opt = (k, d) => { const q = A.find(x => x.startsWith('--' + k)); return q ? q.split('=')[1] || true : d; }, [OUT, ...L] = A.filter(x => !x.startsWith('--'));
const JOBS = +opt('jobs', 4), PORT = +opt('port', 9700), HITS = !!opt('hits'), sleep = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
async function inPage(id, secs, hits) {
  const F = App.F, W = 160, H = 90, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
  const sm = [], T = [], ms = [], D = [], D2 = [], B9 = [], G = []; let started = null, end = null, act = null, blows = []; const per = 1 / 60, seen = new Set();
  const ring = Array.from({ length: 16 }, () => { const c = document.createElement('canvas'); c.width = 384; c.height = 216; return c; }), copy = c => { const o = document.createElement('canvas'); o.width = 384; o.height = 216; o.getContext('2d').drawImage(c, 0, 0); return o; }, th = [], HC = [];          // (only the pictures round something suspicious are kept)
  const px = []; let T0 = F.t, wall0 = performance.now();
  for (let i = 0; i < 60 * 60; i++) {
    const to = T0 + (i + 1) * per; while (F.t + 1e-9 < to) { if (B) botStep(B); for (let j = pend.length - 1; j >= 0; j--) if (pend[j][1] <= F.t + STEP) { View.press(pend[j][0], pend[j][1]); pend.splice(j, 1); } F.step(); App.wall = F.t; View.update(F.t); }
    const a = F.act; if (a && (id === '-' || a.id === id) && (id === '-' || !act || act === a)) { if (started === null) started = F.t; act = a; seen.add(a); }          // (one round of the move)
    const p0 = performance.now(); render(F.t); App.ctx.getImageData(0, 0, 1, 1); ms.push(performance.now() - p0); T.push(F.t);
    g.drawImage(App.canvas, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, q = new Uint8Array(W * H * 3); for (let k = 0, m = 0; k < d.length; k += 4) { q[m++] = d[k]; q[m++] = d[k + 1]; q[m++] = d[k + 2]; }
    const cmp = p => { let s = 0; const bl = new Float32Array(16 * 9); for (let y = 0, m = 0; y < H; y++) for (let x = 0; x < W; x++, m += 3) { const e = Math.abs(q[m] - p[m]) + Math.abs(q[m + 1] - p[m + 1]) + Math.abs(q[m + 2] - p[m + 2]); s += e; bl[Math.floor(y / 10) * 16 + Math.floor(x / 10)] += e; } let mx = 0; for (const b of bl) if (b > mx) mx = b; return [s / (W * H * 3), mx / 300]; };
    const n = px.length; const [da, ba] = n ? cmp(px[n - 1]) : [0, 0], [dc] = n > 1 ? cmp(px[n - 2]) : [0]; D.push(da); B9.push(ba); D2.push(dc); px.push(q); if (px.length > 3) px[px.length - 4] = null; { const z = D.length - 1; ring[z % 16].getContext('2d').drawImage(App.canvas, 0, 0, 384, 216); const c = z - 6; if (c > 2) { const nb = [1, 2, 3, 4, 5, 6].flatMap(j => [D[c - j] || 0, D[c + j]]).sort((x, y) => y - x), nq = [1, 2, 3, 4, 5, 6].flatMap(j => [B9[c - j] || 0, B9[c + j]]).sort((x, y) => y - x); if (D[c] > 1.1 && D[c] > nb[2] * 1.15 || B9[c] > 30 && B9[c] > nq[2] * 1.3 || Math.min(D[c], D[c + 1]) > 1.5 * D2[c + 1] && D[c] > 1.1) for (let k = -2; k <= 2; k++) if (!th[c + k]) th[c + k] = copy(ring[(c + k) % 16]); } }
    G.push((a ? a.id : F.phase) + (View.slowmo ? '~' : ''));
    if (hits) for (const x of seen) x.blows.forEach((b, j) => { if (b.L == null || !isFinite(b.L) || x.actor.side !== 'enemy') return; const key = x.t0.toFixed(2) + ':' + j, r = HC.find(z => z.key === key) || (HC.push({ key, id: x.id, j, L: b.L, c: [], g: '' }), HC[HC.length - 1]); r.L = b.L; r.g = b.grade || ''; const w = b.struckU || b.tgt || b.target || x.target, v = View.of(w); r.who = w.kind; r.rk = v && v.react ? v.react.kind : ''; const at = [-0.12, -0.03, 0, 0.05, 0.12, 0.25, 0.5];
      if (r.c.length < 7 && F.t + 1e-6 >= b.L + at[r.c.length]) { const C = View.camNow, k = App.canvas.width / AW, sx = v ? (AW / 2 + (v.x - C.x) * C.z) * k : 0, sy = v ? (AH / 2 + (v.y + (v.lift || 0) - 24 - C.y) * C.z) * k : 0, w2 = 150 * k, h2 = 110 * k, c = document.createElement('canvas'); c.width = 270; c.height = 198; const x0 = Math.min(Math.max(0, sx - w2 / 2 + 22 * k), App.canvas.width - w2), y0 = Math.min(Math.max(0, sy - h2 / 2 - 8 * k), App.canvas.height - h2); c.getContext('2d').drawImage(App.canvas, x0, y0, w2, h2, 0, 0, 270, 198); r.c.push(c); r.react = v && v.react && F.t >= v.react.t0 ? v.react.kind : r.react; r.x = r.x || []; r.x.push(v ? Math.round(v.x) : 0); } });
    for (const x of seen) x.blows.forEach((b, j) => { if (b.L != null && isFinite(b.L) && !blows.some(z => z.b === b)) blows.push({ b }); });
    if (id === '-') { if (F.t - T0 > secs || F.over && F.t - T0 > 3 && (window.OV = (window.OV || 0) + 1) > 90) break; } else { if (started !== null && F.act !== act) { if (end === null) end = F.t; if (F.t > end + 0.9) break; } if (F.t - T0 > 32) break; }
    if (performance.now() - wall0 > 85000) { G.push('CUT SHORT'); break; }
    if (i % 20 === 0) await new Promise(r => setTimeout(r, 0));
  }
  const Ls = blows.map(z => z.b.L), near = t => Ls.some(L => t > L - 0.02 && t < L + 0.2)          // (the marks, the freeze and the red edge of a missed block, which comes up to 0.15 s late)
   ;
  const med = a => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1] || 0; }, J = [], K = [];
  for (let i = 3; i < D.length - 3; i++) {
    const nb = [], nq = []; for (let j = Math.max(1, i - 6); j <= Math.min(D.length - 1, i + 6); j++) if (Math.abs(j - i) > 0) { nb.push(D[j]); nq.push(B9[j]); }
    const m = med(nb), mq = med(nq), tops = nb.slice().sort((x, y) => y - x)[1], score = Math.max((D[i] - Math.max(tops, 1.4 * m)) / (m + 0.6), (B9[i] - 1.6 * nq.slice().sort((x, y) => y - x)[2]) / (mq + 6));
    if (!near(T[i]) && score > 1 && (D[i] > 1.6 || B9[i] > 34)) J.push({ i, t: T[i], d: D[i], m, b: B9[i], s: score, g: G[i] });
    const f = Math.min(D[i], D[i + 1]) / (D2[i + 1] + 0.35); if (f > 2.2 && Math.min(D[i], D[i + 1]) > 1.2 && !near(T[i])) K.push({ i, t: T[i], d: D[i], m: D2[i + 1], b: B9[i], s: f, g: G[i] });
  }
  const pick = a => a.sort((x, y) => y.s - x.s).filter((q, n, z) => !z.slice(0, n).some(o => Math.abs(o.i - q.i) < 5)).slice(0, 9), JJ = pick(J), KK = pick(K), rows = [...KK.map(q => ['FLICKER', q]), ...JJ.map(q => ['JUMP', q])];
  let pic = null, hit = null;
  if (rows.length) { const c = document.createElement('canvas'), n = Math.min(12, rows.length); c.width = 5 * 384; c.height = n * 232; const h = c.getContext('2d'); h.font = '13px system-ui'; for (let r = 0; r < n; r++) { const [w, q] = rows[r]; for (let k = -2; k <= 2; k++) { const s = th[q.i + k]; if (s) h.drawImage(s, (k + 2) * 384, r * 232); h.fillStyle = k ? '#ccd' : '#ff8'; h.fillText(`${k ? '' : w + ' '}${T[q.i + k] ? (T[q.i + k] - T0).toFixed(3) : ''} change ${(D[q.i + k] || 0).toFixed(1)} ${k ? '' : q.g}`, (k + 2) * 384 + 4, r * 232 + 229); } } pic = c.toDataURL('image/jpeg', 0.82); }
  if (hits && HC.length) { const R = HC.filter(r => r.c.length).slice(0, 24), c = document.createElement('canvas'); c.width = 7 * 270; c.height = R.length * 214; const h = c.getContext('2d'); h.font = '13px system-ui'; R.forEach((r, y) => { r.c.forEach((q, x) => h.drawImage(q, x * 270, y * 214)); h.fillStyle = '#ff8'; h.fillText(`${r.id} hit ${r.j} at ${(r.L - T0).toFixed(2)} on ${r.who}: ${r.g}  reaction ${r.react || '-'}  x ${(r.x || []).join(' ')}`, 4, y * 214 + 211); }); hit = c.toDataURL('image/jpeg', 0.85); }
  const s = ms.slice(4).sort((x, y) => x - y), o = q => ({ t: +(q.t - T0).toFixed(3), change: +q.d.toFixed(1), round: +q.m.toFixed(1), block: Math.round(q.b), s: +q.s.toFixed(1), g: q.g });
  let wi = 4; for (let i = 5; i < ms.length; i++) if (ms[i] > ms[wi]) wi = i;
  return JSON.stringify({ n: T.length, secs: +(T[T.length - 1] - T0).toFixed(1), cut: G.includes('CUT SHORT'), jump: JJ.map(o), flick: KK.map(o), nj: J.length, nk: K.length, mid: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * 0.95)].toFixed(1), max: +s[s.length - 1].toFixed(1), maxAt: +(T[wi] - T0).toFixed(2), over: ms.slice(4).filter(q => q > 16.7).length, heavy: (() => { const O = []; for (let i = 0; i + 30 <= ms.length; i += 15) O.push([+(T[i] - T0).toFixed(2), +med(ms.slice(i, i + 30)).toFixed(1)]); return O.sort((x, y) => y[1] - x[1]).slice(0, 3); })(), pic, hit });
}
const tell = o => { if (o.fail) return console.log('==', o.name, 'FAILED', o.fail); console.log(`== ${o.name}  ${o.secs} s, ${o.n} pictures (${o.took} s to check)${o.cut ? '  CUT SHORT' : ''}  SLOW: ${o.mid} / ${o.p95} / ${o.max} ms (worst at ${o.maxAt}), heaviest half seconds ${o.heavy.map(h => h[1] + ' ms at ' + h[0]).join(', ')}`); if (o.errs) console.log('   ERRORS ' + o.errs.join(' | '));
  for (const [w, a] of [['FLICKER', o.flick], ['JUMP', o.jump]]) if (a.length) console.log(`   ${w} ` + a.map(q => `${q.t} (${q.change} against ${q.round}, spot ${q.block})`).join('; '));
};
const CH = new Set(), stop = () => { for (const c of CH) try { c.kill(); } catch (e) {} };          // (it ends its own browsers, whatever happens)
async function worker(n, Q, R) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sc-')), port = PORT + n, ch = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--mute-audio', '--allow-file-access-from-files', '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' }); CH.add(ch);
  let ws; for (let i = 0; i < 60 && !ws; i++) { await sleep(250); try { ws = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page').webSocketDebuggerUrl; } catch (e) {} }
  const S = new WebSocket(ws), w = {}, errs = []; let id = 0; S.onmessage = m => { const d = JSON.parse(m.data); if (w[d.id]) { w[d.id](d); delete w[d.id]; } else if (d.method === 'Runtime.exceptionThrown') errs.push(((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text).slice(0, 200)); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push(d.params.args.map(a => a.description || a.value || '').join(' ').slice(0, 200)); };
  await new Promise(r => S.onopen = r); const cmd = (method, params = {}) => new Promise(r => { const k = ++id; w[k] = r; S.send(JSON.stringify({ id: k, method, params })); }); await cmd('Runtime.enable'); await cmd('Page.enable');
  while (Q.length) {
    const s = Q.shift(), [m, f, sec, x] = s.split(':'), name = m === '-' ? f : m, T0 = Date.now(); errs.length = 0;
    await cmd('Page.navigate', { url: 'file:///' + path.resolve(__dirname, 'film.html').replace(/\\/g, '/').replace(/ /g, '%20') + `?fight=${f}${m === '-' ? '' : '&emove=' + m}&wait=all&tough=20&from=0.02&to=0.03&every=0.02&hud=0&crop=0,0,1280,720&scale=0.1${x ? '&' + x.replace(/;/g, '&') : ''}` });
    for (;;) { await sleep(200); const q = await cmd('Runtime.evaluate', { expression: "document.title.startsWith('Film done') || !!document.getElementById('log')", returnByValue: true }); if ((q.result && q.result.result.value) || Date.now() - T0 > 25000) break; }
    const q = await cmd('Runtime.evaluate', { expression: `(${inPage})(${JSON.stringify(m)}, ${+sec || 30}, ${HITS})`, awaitPromise: true, returnByValue: true }), r = q.result && q.result.result && q.result.result.value;
    if (!r) { tell(R[R.push({ name, fail: JSON.stringify(q.result && q.result.exceptionDetails && q.result.exceptionDetails.exception.description || q).slice(0, 300) }) - 1]); continue; }
    const o = Object.assign({ name }, JSON.parse(r)); if (o.pic) fs.writeFileSync(path.join(OUT, name + '.jpg'), Buffer.from(o.pic.split(',')[1], 'base64')); if (o.hit) fs.writeFileSync(path.join(OUT, name + '-hits.jpg'), Buffer.from(o.hit.split(',')[1], 'base64')); delete o.pic; delete o.hit; if (errs.length) o.errs = [...new Set(errs)].slice(0, 3); o.took = +((Date.now() - T0) / 1000).toFixed(1); R.push(o); tell(o);
  }
  ch.kill(); await sleep(500); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch (e) {}
}
(async () => {
  const Q = L.slice(), R = []; setTimeout(() => { console.log('RAN OUT OF TIME, still to do: ' + Q.join(' ')); stop(); process.exit(1); }, 1000 * +opt('limit', 105)); await Promise.all(Array.from({ length: Math.min(JOBS, L.length) }, (_, n) => worker(n, Q, R)));
  fs.writeFileSync(path.join(OUT, 'smooth-' + (L[0] || '').replace(/\W+/g, '_').slice(0, 30) + '.json'), JSON.stringify(R)); process.exit(0);
})();
