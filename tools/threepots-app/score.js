'use strict';
// THREE POTS for phones: the song player (2026-12-23). It stands in for js/score.js on the game's own page and is asked the same things: want(song, ac, out), update().
// The songs are finished recordings (render-music.js; SONG_FILES says how long each is and where it can be left and joined). About 5 MB instead of 27, and next to no work for
// the phone while it plays. What is kept from the real one is how they turn into each other: the old song goes on to its next half bar, a bar or two is played between them, and
// the new song lands on the end of it. (S.turn in js/songs/cards.js)
const SCORE = {}, SONGS = SONG_FILES.songs;
const Score = {
  LEAD: 0.5, CLICK: 0.1, failed: false, buf: {}, get: {}, cur: null, left: {}, ac: null,
  // decoded at 32,000 a second, which is what keeps the memory down: a song is about 35 MB while it is open. Tried again a few times: a phone's signal comes and goes
  load(file) {
    if (this.buf[file] || this.get[file]) return this.get[file]; let tries = 0;
    const one = () => fetch(`${SONG_FILES.dir}${file}.m4a?v=${SONG_FILES.v}`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const D = window.OfflineAudioContext || window.webkitOfflineAudioContext; const p = new D(2, 1, 32000).decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); })).then(b => {
      // (how much this phone cut off the front, or left there: the click says)
      const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * 0.3); let i = 0; while (i < n && Math.abs(d[i]) < 0.35) i++; const zero = (i < n ? i / b.sampleRate - this.CLICK : 0) + this.LEAD, S = SONGS[file];
      // (the end of the loop melts into what comes just before its start, over a twelfth of a second: no two rounds were played quite alike, and a cut from one to the other would click)
      if (S) { const r = b.sampleRate, z = Math.round((zero + S.total + this.IN) * r), a = Math.round((zero + S.loopAt + this.IN) * r), m = Math.round(r / 12); for (let c = 0; c < b.numberOfChannels; c++) { const q = b.getChannelData(c); for (let j = 1; j <= m; j++) { const w = 1 - (j - 1) / m; q[z - j] = q[z - j] * (1 - w) + q[a - j] * w; } } }
      this.buf[file] = { b, zero }; })
      .catch(e => { if (++tries < 5) return new Promise(r => setTimeout(r, 1500 * tries)).then(one); console.warn('song', file, e.message); delete this.get[file]; this.lost = performance.now(); });
    return (this.get[file] = one());
  },
  // the songs the one playing can turn into, and the bars between, so a duel never waits. The Dealer's second game's song only once it is asked for: most people are not there yet
  need(id, from) { const T = SONG_FILES.turns, L = [id]; if (from && T[from + '>' + id]) L.push(T[from + '>' + id].file); let ok = true; for (const f of L) if (!this.buf[f]) { ok = false; if (!this.lost || performance.now() - this.lost > 20000) this.load(f); } return ok; },
  src(file, at, off, loop) { const { ac } = this, B = this.buf[file], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = B.b; if (loop) { s.loop = true; s.loopStart = B.zero + loop[0]; s.loopEnd = B.zero + loop[1]; } s.connect(g); g.connect(this.out); s.start(at, B.zero + off); return { s, g }; },
  // (a song joins its own loop a little after the loop's start, where the notes before it are already ringing: WRAP in render-music.js)
  IN: 4, song(id, at, k) { const S = SONGS[id], P = this.src(S.file, at, S.starts[k], [S.loopAt + this.IN, S.total + this.IN]); return Object.assign(P, { id, at, off: S.starts[k] }); },
  // where a song is, in its own seconds
  pos(P, t) { const S = SONGS[P.id], p = P.off + t - P.at, end = S.total; return p < end ? p : S.loopAt + (p - S.loopAt) % (end - S.loopAt); },
  end(P, at, secs) { const g = P.g.gain; g.cancelScheduledValues(at); g.setValueAtTime(P.vol || 1, at); g.linearRampToValueAtTime(0, at + secs); try { P.s.stop(at + secs + 0.05); } catch (e) {} },
  want(id, ac, out) {
    if (!ac) return; if (this.ac !== ac) { this.ac = ac; this.cur = null; } this.out = out; const now = ac.currentTime, cur = this.cur;
    if (!id) { if (cur) { this.end(cur, now, 1.2); if (cur.turn) this.end(cur.turn, now, 0.4); this.cur = null; } return; }
    if (cur && cur.id === id) { if (id === 'cards') this.need('cards-duel', 'cards') && this.need('cards', 'cards-duel'); return; }
    if (ac.state !== 'running' || !this.need(id, cur && cur.id)) return;
    if (!cur) { const P = this.cur = this.song(id, now + 0.1, 0); P.g.gain.setValueAtTime(0, now); P.g.gain.linearRampToValueAtTime(1, now + 0.1 + (SONGS[id].in || 1)); return; }
    if (now < cur.at + 0.1) return;          // (still on its way in: it lands first, and then turns back)
    const T = SONG_FILES.turns[cur.id + '>' + id]; if (!T) { this.end(cur, now, 1.5); this.cur = null; return; }
    const S = SONGS[cur.id], p = this.pos(cur, now + 0.1), at = S.halves.find(h => h >= p - 1e-4) ?? S.total, t0 = now + 0.1 + at - p; let n = 0; while (n + 1 < S.starts.length && S.starts[n + 1] <= at - 1e-4) n++; this.left[cur.id] = n;
    this.end(cur, t0, 0.35); const turn = this.src(T.file, t0, 0), k = T.to.find(x => x > (this.left[id] ?? -1)) ?? T.to[0], P = this.song(id, t0 + T.total, k); P.g.gain.setValueAtTime(0, t0); P.g.gain.setValueAtTime(0, P.at - 0.03); P.g.gain.linearRampToValueAtTime(1, P.at); P.turn = turn; this.cur = P;
  },
  // Lets go of the big one when it is over (the Dealer's second game's song)
  update() { const c = this.cur; if (c && c.id === 'cards' && this.buf['cards-allin'] && this.ac.currentTime > c.at + 5) { delete this.buf['cards-allin']; delete this.get['cards-allin']; } },
};
