// Does every blow LOOK like it lands when its damage lands? Measured on the picture, not on the data.
//
//   node tools/hitsync.js [OUT.json] [--group] [--only=id,id] [--chunk=60]
//
// Every move is played on the real engine and drawn by the real View, 60 frames a second. Around each blow the attacker with
// its effects is drawn on one layer and the body of the one it strikes on another, and the gap between them is measured in
// art pixels (0: touching). Sparks and bursts that only start as the hit is judged are left out, or they would hide a miss;
// their names are kept (x), since for some moves (a pillar out of the floor) they are the attack.
// --group: enemies against three of the party, the party against three enemies (a blow's timing can depend on who it is for).
// --late=0.06: blocks come that many seconds after the landing.
// --rhythm=1,0.3: from hit 1 on (the first is 0) an enemy's hits come 0.3 s later (js/foerhythm.js), to see whether its motion follows.
// --nopress: nobody blocks, to see what is on screen when the damage of a blow let through comes (enemies only).
// --shots=id.0,id.3: a strip of pictures of each of those blows (frames -6 -3 -1 0 1 3 7 from the landing), in OUT_shots/ (--wide: more of the stage).
// Per blow: s[] the gap to the attacker's body and weapon, f[] to its effects, os[] of[] how many pixels overlap, frame -18..+8
// about the landing; dmg, seconds from the landing to the damage. Read it with tools/hitsync-report.js.
const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os'), url = require('url');
const { auditContacts } = require('./contactfilm.js');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ROOT = path.resolve(__dirname, '..');

function install(group, only, nopress, shots) {
  const W = 220, H = 180, K0 = -18, K1 = 8, FAR = 99;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); };
  const LW = VW / APX + 2 * LPAD / APX, LH = VH / APX + 2 * LPAD / APX, off = LPAD / APX;
  const gS = mk(LW, LH), gF = mk(LW, LH), gT = mk(LW, LH), gA = mk(LW, LH); let gOut = gF;
  const KS = [-6, -3, -1, 0, 1, 3, 7], WIDE = shots && shots.wide, SW = WIDE ? 240 : 120, SH = WIDE ? 150 : 84, SC = WIDE ? 1 : 2, strips = {};
  Lens.begin(); { const c = Lens.low; Lens.low = document.createElement('canvas'); Lens.low.width = c.width; Lens.low.height = c.height; Lens.lg = Lens.low.getContext('2d', { willReadFrequently: true }); }
  // away from any blow the view still steps (where everyone is, effects being placed), but nothing is painted: far
  let far = false; const tiny = mk(1, 1), drawn = new Set();
  Lens.chunky = function (fn, op, alpha = 1) {
    if (far) { tiny.save(); fn(tiny); tiny.restore(); return; }
    const q = this.lg; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, LW, LH);
    q.setTransform(1, 0, 0, 1, off, off); fn(q);
    gOut.setTransform(1, 0, 0, 1, 0, 0); gOut.globalAlpha = alpha; gOut.globalCompositeOperation = 'source-over'; gOut.drawImage(this.low, 0, 0); gOut.globalAlpha = 1;
  };
  const spr0 = sprDraw; let hide = null;          // hide: the side whose bodies are not drawn
  sprDraw = function (g, st, x, y, o) { if (far) return; if (hide && View.vis.some(v => v.u.side === hide && (v.st === st || (v.gst && v.gst.includes(st))))) return; return spr0(g, st, x, y, o); };
  sprShadow = floatShadow = function () {}; lookFx = function () {};
  const recs = [], cur = new Map(), NOT = new Set(['mark', 'dust', 'feather']);
  const dist = new Uint8Array(W * H);
  function transform(img, hero, cx, fy) {          // the distance from every pixel to the target's body (chamfer)
    let n = 0; dist.fill(FAR);
    for (let i = 0, k = 3; i < W * H; i++, k += 4) if (img[k] > 90) { if (hero) { const x = i % W, y = (i / W) | 0; if (Math.abs(x - cx) > 12 || y > fy || y < fy - 52) continue; } dist[i] = 0; n++; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let d = dist[i]; if (x) d = Math.min(d, dist[i - 1] + 1); if (y) d = Math.min(d, dist[i - W] + 1); dist[i] = d; }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; let d = dist[i]; if (x < W - 1) d = Math.min(d, dist[i + 1] + 1); if (y < H - 1) d = Math.min(d, dist[i + W] + 1); dist[i] = d; }
    return n;
  }
  function gap(img) { let d = FAR, n = 0; for (let i = 0, k = 3; i < W * H; i++, k += 4) if (img[k] > 70) { const q = dist[i]; if (q < d) d = q; if (!q) n++; } return [d, n]; }
  window.HitSync = {
    group, recs, nopress, strips,
    // the party's presses land on the beat itself (the test player is a little off, as a person is)
    setup(f) {
      for (const u of f.living('enemy')) u.hp = u.hpMax = 1000000;
      const press = f.press; f.press = (k, at) => { const a = f.act; let b = null; if (a) for (const q of a.blows) if (q.input !== 'auto' && q.input !== 'string' && (!b || Math.abs(q.L - at) < Math.abs(b.L - at))) b = q; return press.call(f, k, b && (b.input !== 'hold' || k === 'release') && Math.abs(b.L - at) <= 0.11 ? b.L : at); };
    },
    sample(f, a) {
      const t = f.t; App.wall = t;
      if (a.hs === undefined) {
        a.hs = 1;
        for (const u of f.units) if (u.side === 'hero') u.hp = u.hpMax = 1000000;
      }
      View.update(t);
      for (const b of a.blows) if ((b.input === 'guard' || b.def.str || b.def.mag) && !b.hs) {
        b.hs = { id: a.id, i: b.i, L: +(b.L - a.t0).toFixed(3), who: a.actor.kind, inp: b.input, wt: b.def.wt, r: a.move.ranged ? 1 : 0, s: [], f: [], os: [], of: [], x: [], k0: null };
        recs.push(b.hs);
      }
      const near = a.blows.filter(b => b.hs).map(b => [b, Math.round((t - b.L) * 60)]).filter(([, k]) => k >= K0 && k <= K1);
      const wasFar = far; far = !near.length;
      for (const v of View.vis) { const A = v && v.art; if (A && !drawn.has(A)) { drawn.add(A); const d0 = A.draw; A.draw = function (p, st, o) { if (far && st && st.w) return; return d0.call(this, p, st, o); }; } if (v && wasFar && !far) { v.key = ''; if (v.gst) for (const g of v.gst) if (g) g.key = null; } }
      hide = a.actor.side === 'hero' ? 'enemy' : 'hero';
      const all = Fx.list, isFb = e => NOT.has(e.type) || a.blows.some(q => t >= q.L - 0.03 && Math.abs((e.t0 || 0) - q.L) < 0.02);
      const fb = near.length ? all.filter(isFb) : [];
      if (near.length) {
        Fx.list = all.filter(e => !isFb(e));
        for (const [b, k] of near) if (k >= 0 && k <= 2) for (const e of fb) if (!NOT.has(e.type) && Math.abs(e.t0 - b.L) < 0.02 && !b.hs.x.includes(e.type)) b.hs.x.push(e.type);
      }
      for (const g of [gS, gF]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, LW, LH); }
      gS.setTransform(1, 0, 0, 1, off, off);
      Lens.chunky(q => Fx.drawFloor(q, t));
      View.draw(gS, t);
      Lens.chunky(q => { Fx.draw(q, t); View.drawFx(q, t); });
      if (near.length) Fx.list = Fx.list.concat(fb.filter(e => t < e.t0 + e.life));
      hide = null;
      let last = null, res = null;
      for (const [b, k] of near) {
        const u = b.struckU || b.tgt || a.target, v = View.of(u); if (!v || !v.st || !v.st.w) continue;
        if (u !== last) {
          last = u; const x0 = clamp(Math.round(v.x + off - W / 2), 0, LW - W), y0 = clamp(Math.round(v.y + (v.lift || 0) + off - 26 - H / 2), 0, LH - H);
          gT.setTransform(1, 0, 0, 1, 0, 0); gT.clearRect(0, 0, LW, LH); gT.setTransform(1, 0, 0, 1, off, off);
          spr0(gT, v.st, v.x, v.y + (v.lift || 0), { flip: v.flip, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv });
          const n = transform(gT.getImageData(x0, y0, W, H).data, u.side === 'hero', v.x + off - x0, v.y + (v.lift || 0) + off - y0);
          res = n ? [gap(gS.getImageData(x0, y0, W, H).data), gap(gF.getImageData(x0, y0, W, H).data)] : null;
        }
        const h = b.hs; if (!res) { h.none = 1; continue; }
        if (h.k0 === null) { h.k0 = k; h.tx = Math.round(v.x - a.actor.x); h.tk = u.kind; }
        h.s.push(res[0][0]); h.f.push(res[1][0]); h.os.push(res[0][1]); h.of.push(res[1][1]);
      }
      // the whole picture, for the blows asked for
      for (const [b, k] of near) if (shots && shots.list.includes(a.id + '.' + b.i) && KS.includes(k)) {
        const id = a.id + '.' + b.i, c = strips[id] = strips[id] || mk(SW * SC * KS.length, SH * SC + 12), n = KS.indexOf(k), u = b.struckU || b.tgt || a.target, v = View.of(u);
        gOut = gA; gA.setTransform(1, 0, 0, 1, 0, 0); gA.fillStyle = '#343045'; gA.fillRect(0, 0, LW, LH); gA.setTransform(1, 0, 0, 1, off, off); HeroFx.drawBack(gA, t); View.drawSlowBack(gA, t);
        Lens.chunky(q => Fx.drawFloor(q, t)); gA.setTransform(1, 0, 0, 1, off, off); View.draw(gA, t); Lens.chunky(q => { Fx.draw(q, t); View.drawFx(q, t); }); gOut = gF;
        const side = a.actor.x < u.x ? 1 : -1, x0 = clamp(Math.round(v.x + off - SW / 2 - side * (WIDE ? 70 : 26)), 0, LW - SW), y0 = clamp(Math.round(v.y + (v.lift || 0) + off - SH + (WIDE ? 30 : 14)), 0, LH - SH);
        c.imageSmoothingEnabled = false; c.drawImage(gA.canvas, x0, y0, SW, SH, n * SW * SC, 12, SW * SC - 2, SH * SC);
        c.fillStyle = k ? '#ddd' : '#ff6'; c.font = '11px monospace'; c.fillText((n ? '' : id + '  ') + Math.round(k * 16.7) + ' ms' + (b.grade ? ' ' + b.grade : ''), n * SW * SC + 2, 10);
      }
      for (const b of a.blows) if (b.hs && b.hs.dmg === undefined && (b.grade && a.bi > b.i)) { b.hs.dmg = +(t - b.L).toFixed(3); b.hs.g = b.grade; }
    },
  };
  if (only) for (const k of Object.keys(MOVES)) if (!only.includes(k)) delete MOVES[k];
}

const LATE = +(process.argv.find(a => a.startsWith('--late=')) || '').slice(7) || 0;
const RHY = (process.argv.find(a => a.startsWith('--rhythm=')) || '').slice(9).split(',').map(Number).length === 2 ? process.argv.find(a => a.startsWith('--rhythm=')).slice(9).split(',').map(Number) : null;
function run(query, group, only, nopress, shots) { return new Promise((ok, no) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hitsync-')), page = path.join(dir, 'page.html');
  const src = fs.readFileSync(path.join(ROOT, 'tools/film.html'), 'utf8')
    .replace("document.title = 'Film done';", '').replace('<head>', '<head><base href="' + url.pathToFileURL(path.join(ROOT, 'tools')) + '/"><script>window.onerror=m=>document.title=m' + (RHY ? ';window.RHYTHM_TEST={i:' + RHY[0] + ',d:' + RHY[1] + '}' : '') + '</script>')
    .replace('new URLSearchParams(location.search)', 'new URLSearchParams(' + JSON.stringify(query) + ')')
    .replace('for (const T of times) {', `(${install})(${group}, ${JSON.stringify(only)}, ${nopress}, ${JSON.stringify(shots)});
      const report = (${auditContacts})(${LATE}, []);
      const out = document.createElement('pre'); out.id = 'hitsync'; out.textContent = JSON.stringify({ skipped: report.skipped, index: report.index, recs: HitSync.recs, strips: Object.entries(HitSync.strips).map(([k, c]) => [k, c.canvas.toDataURL('image/png')]) }); document.body.appendChild(out); return;
      for (const T of times) {`);
  fs.writeFileSync(page, src);
  let so = ''; const ch = spawn(CHROME, ['--headless=new', ...tidy.flags, '--disable-gpu', '--disable-accelerated-2d-canvas', '--allow-file-access-from-files', '--window-size=1280,807', '--mute-audio', '--user-data-dir=' + path.join(dir, 'p'), '--virtual-time-budget=20000', '--dump-dom', url.pathToFileURL(page).href], { stdio: ['ignore', 'pipe', 'ignore'], timeout: 580000 });
  ch.stdout.setEncoding('utf8'); ch.stdout.on('data', d => so += d); ch.on('close', () => {
  try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) {}
  const m = /<pre id="hitsync">(.*?)<\/pre>/s.exec(so);
  if (!m) return no(Error('no result: ' + (so.match(/<title>[^<]*/) || [''])[0]));
  ok(JSON.parse(m[1].replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&')));
  }); }); }
const arg = process.argv.slice(2), opt = k => (arg.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1], out = arg.find(a => !a.startsWith('--')) || 'hitsync.json';
const group = arg.includes('--group'), shots = opt('shots') ? { list: opt('shots').split(','), wide: arg.includes('--wide') } : null, only = opt('only') ? opt('only').split(',') : shots ? [...new Set(shots.list.map(x => x.split('.')[0]))] : null, chunk = +(opt('chunk') || 30), jobs = +(opt('jobs') || Math.max(2, Math.floor(os.cpus().length / 4)));
// the moves are split into chunks, each in a Chrome of its own, a few at a time (they share nothing)
(async () => {
  const parts = [], t0 = Date.now(); let next = 0, total = Infinity, bad = 0;
  const work = async () => { while (next < total) {
    const at = next; next += chunk;
    for (let k = 0; ; k++) try { const r = await run('fight=golem&atlas=' + at + '&limit=' + chunk, group, only, arg.includes('--nopress'), shots); total = Math.min(total, r.index); parts[at / chunk] = r; if (shots) { const d = out.replace(/\.json$/, '') + '_shots'; fs.mkdirSync(d, { recursive: true }); for (const [k, u] of r.strips) fs.writeFileSync(path.join(d, k + '.png'), Buffer.from(u.split(',')[1], 'base64')); } console.log(at + chunk + '/' + total, Math.round((Date.now() - t0) / 1000) + ' s'); save(); break; }
      catch (e) { if (k === 1) { bad++; console.log('chunk', at, String(e)); if (total === Infinity && bad >= Math.max(jobs, 3)) { total = 0; process.exitCode = 1; console.log('STOPPED: nothing has worked yet'); } break; } }
  } };
  const save = () => fs.writeFileSync(out, JSON.stringify({ recs: parts.flatMap(p => p ? p.recs : []), skipped: parts.flatMap(p => p ? p.skipped : []) }));
  await Promise.all(Array.from({ length: jobs }, work));
  const all = { recs: parts.flatMap(p => p ? p.recs : []), skipped: parts.flatMap(p => p ? p.skipped : []) };
  fs.writeFileSync(out, JSON.stringify(all));
  console.log(total, 'moves', all.recs.length, 'blows', all.skipped.length, 'skipped', bad, 'chunks failed', Math.round((Date.now() - t0) / 1000) + ' s');
  if (all.skipped.length) console.log(all.skipped.map(s => s[0] + ': ' + String(s[1]).slice(0, 160)).join('\n'));
})();
