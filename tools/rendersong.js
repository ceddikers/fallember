// A song as an audio file, and what is loud in it (2026-12-22):   node tools/rendersong.js until            renders/until.mp3 (--wav: a .wav as well)
//   node tools/rendersong.js until --levels      no file: how loud every instrument is in every section, as ears weigh it (dB under the loudest)
//   node tools/rendersong.js title --out some/folder
//   node tools/rendersong.js until --only grand,grandf,piano,choir --raw      only the instruments whose names start so, before the compressor, as a
//                                                32-bit .wav at the game's own level: a stem to mix with another orchestra (tools/songmidi.js)
// Works for any song in js/songs, also one that index.html doesn't load. It starts one headless Chrome of its own and closes it again.
const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { spawn, execFileSync, spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), arg = process.argv.slice(2), id = arg.find(a => !a.startsWith('--')), levels = arg.includes('--levels'), WAV = arg.includes('--wav'), RAW = arg.includes('--raw'), ONLY = arg.includes('--only') ? arg[arg.indexOf('--only') + 1].split(',') : null;
const OUT = arg.includes('--out') ? path.resolve(arg[arg.indexOf('--out') + 1]) : path.join(ROOT, 'renders');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(f => fs.existsSync(f));
if (!id || !CHROME) { console.log(id ? 'no Chrome found' : 'which song? node tools/rendersong.js until'); process.exit(1); }
const FILES = [...fs.readFileSync(ROOT + '/index.html', 'utf8').matchAll(/src="(js\/songs\/[\w-]+\.js)/g)].map(m => m[1]), own = fs.readdirSync(ROOT + '/js/songs').map(f => 'js/songs/' + f).find(f => { const t = fs.readFileSync(ROOT + '/' + f, 'utf8'); return t.includes(`SONGS['${id}']`) || t.includes(`SONGS.${id} =`); });
if (own && !FILES.includes(own)) FILES.push(own);

async function page(id, levels, only, raw) {          // runs in Chrome
  const say = (what, body) => fetch('/' + what, { method: 'POST', body });
  try {
    SCORE.packs = '/music/packs/'; SCORE.level = 0.32;
    const S = SONGS[id]; if (!S) throw new Error('no song ' + id);
    await Score.need(id); const C = { ...Score.compiled(id) }; if (only) { C.ev = C.ev.filter(e => only.some(o => e.inst.startsWith(o))); C.insts = [...new Set(C.ev.map(e => e.inst))]; } const n = S.sections.length, sx = 15 / S.bpm, RATE = 44100, cores = Math.max(2, Math.min(8, (navigator.hardwareConcurrency || 4) - 2));
    const pool = jobs => Promise.all([...Array(cores)].map(async () => { while (jobs.length) await jobs.shift()(); })), names = S.sections.map(s => s.name);
    if (!levels) {
      // A few seconds of the song at a time, side by side (one graph with every note in it takes minutes), each with its own ring and hall. They are added up,
      // and the game's compressor and limiter go over the sum, as they do in the game.
      const total = C.total * sx + 6, sum = [new Float32Array(Math.ceil(total * RATE)), new Float32Array(Math.ceil(total * RATE))], W = 6, jobs = [];
      for (let w0 = 0; w0 < C.total * sx; w0 += W) {
        const ev = C.ev.filter(e => e.t * sx >= w0 && e.t * sx < w0 + W); if (!ev.length) continue;
        jobs.push(async () => {
          const end = Math.max(...ev.map(e => (e.t + e.len) * sx - w0 + Math.min(4, (e.o.release ?? 1.2) + 0.4))), ac = new OfflineAudioContext(2, Math.ceil(RATE * (end + 4.3)), RATE), H = Score.makeHall(ac, ac.destination);
          H.master.disconnect(); H.master.connect(ac.destination); const P = Score.makeBus(H, S.gain || 1, S.muffle || 0, S.big);
          for (const e of ev) Score.note(P, e, Math.max(0, 0.05 + e.t * sx - w0 + Score.human()), sx, S.mix[e.inst] ?? 0.3);
          const b = await ac.startRendering(), at = Math.round(w0 * RATE); for (const c of [0, 1]) { const d = b.getChannelData(c), o = sum[c]; for (let i = 0; i < d.length && at + i < o.length; i++) o[at + i] += d[i]; }
        });
      }
      await pool(jobs);
      const ac = new OfflineAudioContext(2, sum[0].length, RATE), H = Score.makeHall(ac, ac.destination), src = ac.createBufferSource(); src.buffer = ac.createBuffer(2, sum[0].length, RATE); for (const c of [0, 1]) src.buffer.copyToChannel(sum[c], c);
      H.master.gain.value = 1; src.connect(raw ? ac.destination : H.master); src.start(); const b = await ac.startRendering(), x = b.getChannelData(0), y = b.getChannelData(1), q = new Float32Array(x.length * 2);
      for (let i = 0; i < x.length; i++) { q[2 * i] = x[i]; q[2 * i + 1] = y[i]; }
      await say('meta', JSON.stringify({ starts: C.starts.map(t => t * sx), names, rate: RATE })); await say('pcm', q.buffer); return;
    }
    // every instrument on a channel of its own, a few seconds at a time, through the loudness meters' own filter: less bass, a little more over 1500 Hz
    const out = {}, jobs = [], R = 32000, W = 5;
    for (let i = 0; i < n; i++) {
      const a = C.starts[i] * sx, z = (C.starts[i + 1] ?? C.total) * sx, all = C.ev.filter(e => e.t * sx >= a - 1e-6 && e.t * sx < z - 1e-6), insts = [...new Set(all.map(e => e.inst))], size = Math.ceil(R * (z - a + 0.5)), sum = insts.map(() => new Float32Array(size)); let open = 0;
      for (let w0 = a; w0 < z; w0 += W) {
        const ev = all.filter(e => e.t * sx >= w0 - 1e-6 && e.t * sx < w0 + W - 1e-6); if (!ev.length) continue; open++;
        jobs.push(async () => {
          const end = Math.min(z - w0 + 0.5, Math.max(...ev.map(e => (e.t + e.len) * sx - w0 + 1.5))), ac = new OfflineAudioContext(insts.length, Math.ceil(R * end), R), mg = ac.createChannelMerger(insts.length), bus = {}, noise = ac.createBuffer(1, R, R); mg.connect(ac.destination);
          insts.forEach((inst, k) => { const g = ac.createGain(), pre = ac.createBiquadFilter(), hp = ac.createBiquadFilter(), wet = ac.createGain(); g.channelCount = 1; g.channelCountMode = 'explicit'; pre.type = 'highshelf'; pre.frequency.value = 1680; pre.gain.value = 4; hp.type = 'highpass'; hp.frequency.value = 38; hp.Q.value = -6; g.connect(pre); pre.connect(hp); hp.connect(mg, 0, k); bus[inst] = { ac, H: { ac }, dry: g, wet, seats: {}, noise }; });
          for (const e of ev) Score.note(bus[e.inst], e, 0.05 + e.t * sx - w0, sx, S.mix[e.inst] ?? 0.3);
          const b = await ac.startRendering(), at = Math.round((w0 - a) * R); insts.forEach((_, k) => { const d = b.getChannelData(k), o = sum[k]; for (let j = 0; j < d.length && at + j < size; j++) o[at + j] += d[j]; });
          if (--open) return;
          const w = Math.round(R * 0.4);          // 0.4 s at a time; the louder half of them, so rests don't count
          insts.forEach((inst, k) => { const d = sum[k], l = []; for (let j = 0; j + w <= d.length; j += w) { let p = 0; for (let m = j; m < j + w; m++) p += d[m] * d[m]; l.push(p / w); } l.sort((p, q) => q - p); const h = l.slice(0, Math.max(1, l.length >> 1)); (out[inst] = out[inst] || {})[i] = 10 * Math.log10(h.reduce((p, c) => p + c, 0) / h.length + 1e-12); });
        });
      }
    }
    await pool(jobs); await say('levels', JSON.stringify({ out, names }));
  } catch (e) { await say('fail', String(e && e.stack || e)); }
}

let meta = null, chrome = null; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rendersong-')), t0 = Date.now();
function done(code) {
  if (chrome) spawnSync('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' });
  server.close(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} process.exit(code); }, 400);
}
const server = http.createServer((q, r) => {
  if (q.method === 'POST') {
    const parts = []; q.on('data', d => parts.push(d)); q.on('end', () => { r.end('ok'); const b = Buffer.concat(parts), what = q.url.slice(1);
      if (what === 'meta') meta = JSON.parse(b);
      if (what === 'fail') { console.log(b.toString()); done(1); }
      if (what === 'pcm') { save(b); done(0); }
      if (what === 'levels') { table(JSON.parse(b)); done(0); } }); return;
  }
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/render') { r.setHeader('content-type', 'text/html'); r.end(`<!DOCTYPE html><meta charset="utf-8"><script src="/js/score.js"></script>${FILES.map(f => `<script src="/${f}"></script>`).join('')}<script>(${page})(${JSON.stringify(id)}, ${levels}, ${JSON.stringify(ONLY)}, ${RAW})</script>`); return; }
  const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.statusCode = 404; r.end(); return; }
  r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); fs.createReadStream(f).pipe(r);
});
function save(b) {
  fs.mkdirSync(OUT, { recursive: true });
  if (RAW) { const f = path.join(OUT, `${id}.${ONLY ? ONLY.join('-') : 'all'}.stem.wav`), h = path.join(dir, 'x.f32'); fs.writeFileSync(h, b); execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'f32le', '-ar', String(meta.rate), '-ac', '2', '-i', h, '-c:a', 'pcm_f32le', f]); console.log(`${f}: ${((Date.now() - t0) / 1000).toFixed(0)} s`); return; }
  const raw = path.join(dir, 'x.f32'), wav = path.join(OUT, id + '.wav'), mp3 = path.join(OUT, id + '.mp3'); fs.writeFileSync(raw, b);
  // turned up as far as its loudest moment allows, and nothing else done to it
  const x = new Float32Array(b.buffer, b.byteOffset, b.length >> 2); let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v));
  const g = 0.89 / pk, input = ['-y', '-v', 'error', '-f', 'f32le', '-ar', String(meta.rate), '-ac', '2', '-i', raw, '-af', `volume=${g}`];
  execFileSync('ffmpeg', [...input, '-c:a', 'libmp3lame', '-q:a', '1', mp3]); if (WAV) execFileSync('ffmpeg', [...input, '-c:a', 'pcm_s16le', wav]);
  console.log(`${path.relative(ROOT, mp3)}: ${(x.length / 2 / meta.rate).toFixed(1)} s, peak in the game ${pk.toFixed(2)}, made in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  meta.starts.forEach((s, i) => { const a = Math.round(s * meta.rate) * 2, z = i + 1 < meta.starts.length ? Math.round(meta.starts[i + 1] * meta.rate) * 2 : x.length; let q = 0, p = 0; for (let k = a; k < z; k++) { q += x[k] * x[k]; p = Math.max(p, Math.abs(x[k])); } console.log(`  ${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}  ${meta.names[i].padEnd(16)} average ${(10 * Math.log10(q / (z - a)) + 20 * Math.log10(g)).toFixed(1)} dB, peak ${(20 * Math.log10(p * g)).toFixed(1)} dB`); });
}
function table({ out, names }) {
  const top = names.map((_, i) => Math.max(...Object.values(out).map(o => o[i] ?? -200))), all = Math.max(...top);
  console.log('instrument'.padEnd(11) + names.map(n => n.slice(0, 11).padStart(12)).join('')); console.log('(loudest)'.padEnd(11) + top.map(v => (v - all).toFixed(1).padStart(12)).join(''));
  for (const k of Object.keys(out).sort((a, b) => Math.max(...Object.values(out[b])) - Math.max(...Object.values(out[a])))) console.log(k.padEnd(11) + names.map((_, i) => (out[k][i] == null ? '.' : (out[k][i] - top[i]).toFixed(1)).padStart(12)).join(''));
  console.log(`(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
server.listen(0, '127.0.0.1', () => { chrome = spawn(CHROME, ['--headless=new', ...tidy.flags, '--no-first-run', '--mute-audio', '--user-data-dir=' + dir, `http://127.0.0.1:${server.address().port}/render`], { stdio: 'ignore' }); });
setTimeout(() => { console.log('gave up after four minutes'); done(1); }, 240000).unref();
