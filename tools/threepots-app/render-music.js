'use strict';
// THREE POTS for phones: its songs as finished recordings (2026-12-23). The real page plays them live from about 27 MB of instruments, too much for a phone.
// Here each song is played once into a file by the same engine (js/score.js), and tools/threepots-app/score.js plays the files.
//   node tools/threepots-app/render-music.js <page address> <out folder> [part ...]        parts: cards cards-duel cards-allin turns
// Every file starts with LEAD seconds: a short click at CLICK, then silence, then the music. Phones cut different amounts off the front of a sound file, so
// the player finds the click and counts from there. A song goes on WRAP seconds into its loop, so the loop point is in the middle of ringing notes.
const tidy = require('../tidy');          // (a temp folder of its own, gone when it ends)
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [, , page, out, ...parts] = process.argv, LEAD = 0.5, CLICK = 0.1, WRAP = 5, TAIL = 3.5, RATE = 44100, port = 9850 + Math.max(0, ['cards', 'cards-duel', 'cards-allin', 'turns'].indexOf(parts[0])), sleep = ms => new Promise(r => setTimeout(r, ms));
const JOBS = { cards: ['cards'], 'cards-duel': ['cards-duel'], 'cards-allin': ['cards-allin'], turns: ['cards>cards-duel', 'cards>cards-allin', 'cards-duel>cards', 'cards-allin>cards'] };
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-music-')), ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', ...tidy.flags, `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  let L; for (let i = 0; i < 60; i++) { try { L = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (L.some(q => q.type === 'page')) break; } catch (e) {} await sleep(150); }
  const ws = new WebSocket(L.find(q => q.type === 'page').webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; }); let n = 0; const wait = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  const send = (method, params = {}) => new Promise(r => { wait[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); }), ev = async s => { const r = await send('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails.exception)); return r.result.result.value; };
  await send('Page.enable'); await send('Page.navigate', { url: page }); for (let i = 0; i < 200; i++) { await sleep(150); try { if (await ev("typeof SONGS !== 'undefined' && typeof SCORE !== 'undefined' && SCORE.packs === '../music/packs/' && !!SONGS['cards-duel']")) break; } catch (e) {} }
  const info = {};
  try {
    for (const job of (parts.length ? parts : Object.keys(JOBS)).flatMap(p => JOBS[p])) {
      const t0 = Date.now(), turn = job.includes('>'), [from, id] = turn ? job.split('>') : [null, job];
      const r = await ev(`(async () => {
        const id = ${JSON.stringify(id)}, from = ${JSON.stringify(from)}, S = SONGS[id]; await Score.need(id); const C = Score.compiled(id, from ? 'turn:' + from : 'song'), sx = 60 / S.bpm / 4, end = C.total * sx, more = from ? ${TAIL} : ${WRAP};
        const ac = new OfflineAudioContext(2, Math.ceil(${RATE} * (${LEAD} + end + more)), ${RATE}), H = Score.makeHall(ac, ac.destination), P = Score.makeBus(H, S.gain || 1, S.muffle || 0, S.big), lay = (e, t) => Score.note(P, e, Math.max(0, ${LEAD} + t + Score.human()), sx, S.mix[e.inst] ?? 0.3);
        for (const e of C.ev) lay(e, e.t * sx); if (!from) for (const e of C.ev) if (e.t >= C.loopAt && (e.t - C.loopAt) * sx < ${WRAP}) lay(e, end + (e.t - C.loopAt) * sx);
        const b = await ac.startRendering(), n = b.length, A = b.getChannelData(0), B = b.getChannelData(1), z = Math.floor(${LEAD - 0.02} * ${RATE}); A.fill(0, 0, z); B.fill(0, 0, z); const k = Math.floor(${CLICK} * ${RATE}); for (let i = 0; i < 60; i++) A[k + i] = B[k + i] = 0.9 * (Math.floor(i / 10) % 2 ? -1 : 1);
        const d = new Int16Array(n * 2); let peak = 0; for (let i = 0; i < n; i++) { if (i > k + 100) peak = Math.max(peak, Math.abs(A[i]), Math.abs(B[i])); d[i * 2] = Math.max(-1, Math.min(1, A[i])) * 32767; d[i * 2 + 1] = Math.max(-1, Math.min(1, B[i])) * 32767; } window.PCM = new Uint8Array(d.buffer);
        return { bytes: PCM.length, peak, total: end, loopAt: C.loopAt * sx, starts: C.starts.map(x => x * sx), halves: C.halves.map(x => x * sx), in: S.in || 1.2, to: from ? [].concat(S.turn[from].to ?? 0) : undefined }; })()`);
      const file = turn ? `${from}-to-${id}` : id, raw = path.join(dir, file + '.raw'), fd = fs.openSync(raw, 'w'), STEP = 6e6;
      for (let a = 0; a < r.bytes; a += STEP) fs.writeSync(fd, Buffer.from(await ev(`(() => { const u = PCM.subarray(${a}, ${a + STEP}); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); })()`), 'base64')); fs.closeSync(fd);
      fs.mkdirSync(out, { recursive: true }); execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 's16le', '-ar', RATE, '-ac', 2, '-i', raw, '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', path.join(out, file + '.m4a')]);
      console.log(file, r.total.toFixed(1) + ' s', 'peak ' + r.peak.toFixed(2), Math.round(fs.statSync(path.join(out, file + '.m4a')).size / 1024) + ' KB', 'in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
      const r3 = x => Math.round(x * 1e5) / 1e5; info[job] = turn ? { file, total: r3(r.total), to: r.to } : { file, total: r3(r.total), loopAt: r3(r.loopAt), starts: r.starts.map(r3), halves: r.halves.map(r3), in: r.in };
    }
    fs.writeFileSync(path.join(out, `part-${(parts.join('_') || 'all')}.json`), JSON.stringify(info));
  } finally { try { await send('Browser.close'); } catch (e) {} await sleep(500); ch.kill(); await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }
})().catch(e => { console.error(e); process.exit(1); });
