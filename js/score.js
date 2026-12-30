'use strict';
// Gravecaller's score engine, brought over on 2026-12-05 ("can i get the music making tool from gravecaller put into
// this game too?"). Copied from Gravecaller's js/core/score.js; the only change is how samples load (see loadIndex).
// This game's songs are in js/songs/*.js, js/music.js picks one for each screen, and tools/music.html plays them all.
//
// The score on real instruments (2026-12-05). The user wanted PS2-era depth, so the music is composed note by note
// (js/songs/*.js) and played on recorded samples (music/samples: VSCO 2 CE and Fluid R3 GM, see CREDITS.txt) through
// a sampler with expression: swells and fades, darker when soft, long notes carried on by crossfaded copies, slightly
// human timing, an orchestra's seating left to right, a hall, and a limiter last so nothing clips.
//
// A song is data: SONGS[id] = { bpm, barLen, loop (the section it returns to), mix (each instrument's level),
// sections: [{ name, bars, build() → events }], and optionally gain, amb ('cave'), once (plays through one time),
// p2 (the id of its more dire second phase) and, on a phase 2 song, rise: { bars, build } (the transition into it,
// played at its own tempo while phase 1 fades, ending on phase 2's first downbeat) }.
// (2026-12-23) Two songs that turn into each other (the card table and a duel, js/songs/cards.js): turn: { <the song before>: { bars, bpm, slow, build,
// to } }, a bar or two played between them (see turnTo), `to` the section it comes in at, or a list to go round; next: songs to fetch while this one plays.
//
// Mu holds the helpers that write events (seq, arp, pads, drums, hit, and the epic rise and impact); a song file
// takes what it needs from it inside its own function scope, so nothing collides with the game's globals.
// js/music.js decides which song should play; Score loads what it needs, plays it, and moves between songs.

const SCORE = { packs: 'music/packs/', ahead: 0.9, aheadAway: 2.5, fade: 2.2, rate: 32000, level: 1, bust: '' };   // bust: appended to pack urls so a new build's samples aren't served from the cache
const SONGS = {};

const Mu = (() => {
  const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => {
    const m = /^([A-G])(#|b)?(-?\d)$/.exec(n); if (!m) throw new Error('bad note ' + n);
    return 12 * (+m[3] + 1) + NAMES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  };
  const DYN = { ppp: 0.22, pp: 0.32, p: 0.45, mp: 0.6, mf: 0.74, f: 0.88, ff: 1, fff: 1.12 };
  // A line: 'mp A4.4 C5.4 F5.4< | E5.8> D5.2 C5.2 r.4 D3+A3.12'. NOTE.LENGTH in sixteenths (0.5 is a 32nd); '+'
  // stacks a chord; dynamics hold until the next one; '|' is only for reading. After the length: '<' swells, '>'
  // fades, '^' accents, "'" short, '~' tied into the next note, '/' scooped up into from below, '_' falls off.
  // o: oct (octaves up or down), tr (semitones up or down), v (a level), barLen, and anything the sampler reads
  // (attack, release, vib, vibRate, breath).
  function seq(str, inst, bar, o = {}) {
    const out = []; let t = 0, v = DYN[o.dyn || 'mf'];
    for (const tok of str.trim().split(/\s+/)) {
      if (tok === '|' || !tok) continue;
      if (DYN[tok]) { v = DYN[tok]; continue; }
      const m = /^([^.]+)\.([\d.]+)([<>^'~/_]*)$/.exec(tok); if (!m) throw new Error('bad token ' + tok);
      const len = +m[2], fl = m[3];
      if (m[1] !== 'r') for (const n of m[1].split('+')) out.push({
        t: t + bar * (o.barLen || 16), inst, m: midi(n) + 12 * (o.oct || 0) + (o.tr || 0), len: fl.includes("'") ? len * 0.45 : len,
        v: v * (fl.includes('^') ? 1.2 : 1) * (o.v || 1), swell: fl.includes('<') ? 1 : fl.includes('>') ? -1 : 0,
        tie: fl.includes('~'), scoop: fl.includes('/'), fall: fl.includes('_'), o,
      });
      t += len;
    }
    return out;
  }
  // Broken chords: one chord a bar (null for none), notes picked by pat every `every` sixteenths (-1 rests; an
  // index past the chord's top goes up an octave); acc: a level for each step in turn.
  function arp(chords, pat, inst, bar, o = {}) {
    const out = [], bl = o.barLen || 16, every = o.every || 2, v = DYN[o.dyn || 'mp'] * (o.v || 1);
    chords.forEach((ch, b) => {
      if (!ch) return;
      const ns = ch.split(' ').map(midi);
      for (let s = 0, i = 0; s < bl; s += every, i++) {
        const k = pat[i % pat.length]; if (k < 0) continue;
        const acc = o.acc ? o.acc[i % o.acc.length] : o.accent && i === 0 ? 1.15 : 1;
        out.push({ t: (bar + b) * bl + s, inst, m: ns[k % ns.length] + 12 * Math.floor(k / ns.length) + 12 * (o.oct || 0) + (o.tr || 0), len: o.hold || every, v: v * acc, swell: 0, o });
      }
    });
    return out;
  }
  // Held chords, one a bar (or one every `per` bars), each note swelling (swell: 1), fading (-1) or held (0)
  function pads(chords, inst, bar, o = {}) {
    const bl = o.barLen || 16, per = o.per || 1, out = [];
    chords.forEach((ch, b) => { if (ch) for (const n of ch.split(' ')) out.push({ t: (bar + b * per) * bl, inst, m: midi(n) + 12 * (o.oct || 0) + (o.tr || 0), len: bl * per, v: DYN[o.dyn || 'p'] * (o.v || 1), swell: o.swell ?? 1, o }); });
    return out;
  }
  // A drum line: 16 characters a bar ('|' between bars, repeated to fill); '.' nothing, 1-9 how hard (x 6, X 9).
  // ks: which recording for soft..hard hits (sample numbers, see DRUMS); m: the note of a pitched drum.
  function drums(str, inst, bar, bars, o = {}) {
    const pats = str.split('|'), out = [], bl = o.barLen || 16, ks = o.ks || DRUMS[inst] || [0];
    for (let b = 0; b < bars; b++) {
      const p = pats[b % pats.length];
      for (let i = 0; i < p.length; i++) {
        const c = p[i]; if (c === '.' || c === ' ') continue;
        const lv = c === 'x' ? 6 : c === 'X' ? 9 : +c;
        out.push({ t: (bar + b) * bl + i, inst, m: o.m != null ? midi(o.m) : null, k: ks[Math.min(ks.length - 1, Math.floor((lv - 1) / 9 * ks.length))], len: 4, v: (0.35 + 0.65 * lv / 9) * (o.v || 1), swell: 0, o });
      }
    }
    return out;
  }
  // One hit of an unpitched recording, by its number: at a bar and a sixteenth
  const hit = (inst, k, bar, step, dyn = 'mf', o = {}) => ({ t: bar * (o.barLen || 16) + step, inst, k, m: null, len: 4, v: DYN[dyn], swell: 0, o });
  // Which recording each unpitched instrument uses for soft..hard (sample numbers from music/samples/index.json)
  const DRUMS = {
    odaiko: [3, 2, 0, 1], taiko: [3, 2, 0, 1], shime: [3, 2, 0, 1], bdrum: [1, 0], snare: [2, 0, 1], crash: [0, 1],
    wood: [3, 2], timp: [0, 1, 2, 3, 4], timproll: [0, 1], gong: [1, 0], cym: [2, 0], rin: [0, 1, 2, 3], chime: [0],
  };
  // The epic rise into a phase 2: `bars` bars on the root (a note name like 'A1' for the low end) that build from
  // almost nothing to everything, timpani and snare rolls, low brass and trembling cellos swelling a half step
  // apart, a cymbal swell, and the strings climbing. The last bar's end is phase 2's first downbeat.
  // o.barLen for a song not in 4/4 (12 for 3/4 or 6/8); o.light leaves out the low brass.
  function rise(root, bars = 2, o = {}) {
    const r = midi(root), n = x => { const names = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']; return names[x % 12] + (Math.floor(x / 12) - 1); };
    const bl = o.barLen || 16, len = bars * bl, ev = [], B = { barLen: bl };
    ev.push(...seq(`pp ${n(r)}+${n(r + 12)}.${len}<`, 'tuba', 0, { ...B, attack: 0.3 }));
    ev.push(...seq(`pp ${n(r + 12)}+${n(r + 19)}.${len}<`, 'tbn', 0, { ...B, attack: 0.3 }));
    ev.push(...seq(`p ${n(r + 24)}+${n(r + 25)}.${len}<`, 'vctrem', 0, { ...B, attack: 0.2 }));
    ev.push(...seq(`pp ${n(r + 36)}+${n(r + 37)}.${len}<`, 'vln', 0, { ...B, attack: 0.4 }));
    // the strings climb: an eighth each, up the scale of the root's minor, faster at the end
    const scale = [0, 2, 3, 5, 7, 8, 11, 12, 14, 15, 17, 19, 20, 23, 24];
    for (let i = 0; i < len / 2; i++) ev.push({ t: i * 2, inst: 'vlaspic', m: r + 24 + scale[Math.min(scale.length - 1, Math.floor(i * scale.length / (len / 2)))], len: 2, v: 0.4 + 0.6 * i / (len / 2), swell: 0, o: {} });
    ev.push(hit('timproll', 0, 0, 0, 'mf', B), hit('cym', 1, bars - 1, 0, 'mf', B));
    for (let i = 0; i < bl; i++) ev.push({ t: len - bl + i, inst: 'snare', k: i > bl - 4 ? 1 : 0, m: null, len: 1, v: 0.3 + 0.7 * i / (bl - 1), swell: 0, o: {} });
    // the giant drum: on the beats, then every eighth, then every sixteenth into the downbeat
    for (let b = 0; b < bars; b++) for (let i = 0; i < bl; i++) {
      const last = b === bars - 1, step = last ? (i >= bl / 2 ? 1 : 2) : bars > 1 && b === bars - 2 ? 4 : 8;
      if (i % step === 0) ev.push({ t: b * bl + i, inst: 'odaiko', k: last ? 1 : 0, m: null, len: 1, v: last ? 0.75 + 0.25 * i / bl : 0.7, swell: 0, o: {} });
    }
    return o.light ? ev.filter(e => !['tuba', 'tbn'].includes(e.inst)) : ev;
  }
  // The blow that lands on phase 2's first downbeat: gong, crash, bass drum, giant drum, timpani, and the low brass
  // and basses all on the root
  // o.barLen for a song not in 4/4; o.skip: instruments to leave out
  function impact(root, bar = 0, o = {}) {
    const r = midi(root), n = x => ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'][x % 12] + (Math.floor(x / 12) - 1), B = { barLen: o.barLen || 16 };
    return [
      hit('gong', 0, bar, 0, 'ff', B), hit('crash', 1, bar, 0, 'ff', B), hit('bdrum', 0, bar, 0, 'ff', B), hit('odaiko', 1, bar, 0, 'ff', B), hit('timp', 2, bar, 0, 'ff', B),
      ...seq(`ff ${n(r)}+${n(r + 12)}.8>`, 'tuba', bar, { ...B, release: 1.2 }), ...seq(`ff ${n(r + 12)}+${n(r + 19)}.8>`, 'tbn', bar, { ...B, release: 1.2 }),
      ...seq(`ff ${n(r)}.8>`, 'cb', bar, { ...B, release: 1 }), ...seq(`ff ${n(r + 12)}.8>`, 'vc', bar, { ...B, release: 1 }),
    ].filter(e => !(o.skip || []).includes(e.inst)).map(e => ({ ...e, v: e.v * (o.v || 1.5) }));  // the loudest moment of the fight
  }
  return { midi, DYN, seq, arp, pads, drums, hit, rise, impact, DRUMS };
})();

// Where each instrument sits, left to right, as an orchestra is seated, and how much of the hall it gets
const SEAT = {
  vln: [-0.45, 0.55], vla: [0.15, 0.55], vc: [0.4, 0.5], vctrem: [0.35, 0.5], vcpizz: [0.4, 0.5], cb: [0.55, 0.45],
  harp: [-0.6, 0.6], piano: [-0.05, 0.45], grand: [0, 0.34], grandf: [0, 0.34], svln: [-0.12, 0.5], flute: [-0.15, 0.6], oboe: [0.05, 0.55], clar: [0.2, 0.55], horn: [-0.3, 0.75],
  glock: [-0.35, 0.7], timp: [0.25, 0.6], timproll: [0.25, 0.65], gong: [0.1, 0.8], cym: [-0.2, 0.75],
  vlnspic: [-0.45, 0.45], vlaspic: [0.15, 0.45], vcspic: [0.4, 0.4], cbspic: [0.55, 0.35],
  tbn: [0.3, 0.6], tbnstac: [0.3, 0.55], hornstac: [-0.3, 0.65], tpt: [0.05, 0.55], tptstac: [0.05, 0.5], tuba: [0.45, 0.5], tubastac: [0.45, 0.45],
  snare: [0.1, 0.5], crash: [-0.25, 0.6], bdrum: [0, 0.5], shime: [0.35, 0.45], odaiko: [-0.1, 0.6], taiko: [0.2, 0.5],
  wood: [-0.2, 0.7], rin: [-0.4, 0.8], chime: [0.4, 0.8], shaku: [0.1, 0.6], sham: [0.35, 0.4],
  gmkoto: [-0.35, 0.55], gmsham: [0.35, 0.4], gmshaku: [0.1, 0.65], gmtaiko: [0, 0.55], gmwood: [-0.15, 0.7],
  organ: [0, 0.85], organped: [0, 0.8], marimba: [-0.3, 0.5], bassoon: [0.25, 0.5],
  // the choir stands behind the orchestra, deep in the hall
  choirwa: [-0.18, 0.7], choirwo: [-0.18, 0.75], choirwe: [-0.18, 0.7], choirma: [0.18, 0.65], choirmo: [0.18, 0.7], choirme: [0.18, 0.65],          // (2026-12-14) the recorded choir, women and men (tools/mkepicchoir.py)
  whistle: [0.18, 0.6],          // (plan 51) the secret boss (tools/mkwhistle.py)
  gmchoir: [0, 0.9], gmoohs: [0.1, 0.9], gmtubes: [-0.2, 0.8], gmharpsi: [-0.3, 0.45], gmtrem: [-0.4, 0.5], gmmbox: [0.3, 0.6],
};

const Score = {
  index: null, buf: {}, want_: {}, failed: false, comp: {},
  ac: null, hall: null, cur: null, old: [],

  // ---------------------------------------------------------------- loading
  // Samples are decoded at 32 kHz (the PS2's own rate), which keeps memory down; any context plays them.
  // hyuugame is played from a double-click (file://), where fetch is refused, so the recordings come in scripts made
  // by tools/mkmusicpacks.py: music/packs/index.js, then one script per instrument, loaded the first time a song
  // needs it. A recording's text is dropped once it is decoded; if it is wanted again its script loads again.
  // (2026-12-30) online, one that doesn't come is asked for again, up to four times: one lost file used to end the music for good
  script(src, n = 0) {
    return new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = src;
      s.onload = () => { s.remove(); ok(); }; s.onerror = () => { s.remove(); no(new Error('missing ' + src)); };
      document.head.appendChild(s);
    }).catch(e => { if (n >= 4 || !/^http/.test(location.protocol)) throw e; return new Promise(r => setTimeout(r, 400 * 2 ** n)).then(() => this.script(src, n + 1)); });
  },
  pack: {},
  async loadIndex() {
    if (this.index) return this.index;
    if (!window.SAMPLE_BUNDLE || !window.SAMPLE_BUNDLE['index.json']) await this.script(SCORE.packs + 'index.js' + SCORE.bust);
    return (this.index = window.SAMPLE_BUNDLE['index.json']);
  },
  async text(f) {
    const files = window.SAMPLE_BUNDLE.files, inst = f.split('/')[0];
    if (!files[f]) { if (!this.pack[inst]) this.pack[inst] = this.script(SCORE.packs + inst + '.js' + SCORE.bust).finally(() => { delete this.pack[inst]; }); await this.pack[inst]; }
    if (!files[f]) throw new Error('missing ' + f);
    return files[f];
  },
  async bytes(f) { const text = await this.text(f); delete window.SAMPLE_BUNDLE.files[f]; return this.unpack(text); },
  unpack(text) {
    // (2026-12-13) the browser's own reader where it has one: a letter at a time held up a frame for each recording
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text).buffer;
    const b = atob(text), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u.buffer;
  },
  // The compiled events of a song (or its rise), cached
  // (2026-12-30) composeIn(id): the same, a section at a time, so that a song made ready for later never holds up a picture
  compiled(id, part = 'song') {
    const k = id + ':' + part; if (this.comp[k]) return this.comp[k];
    const G = this.compose(id, part); let r; do r = G.next(); while (!r.done); return this.comp[k];
  },
  composing: {},
  composeIn(id) { return this.composing[id] || (this.composing[id] = this.composeAll(id).finally(() => { delete this.composing[id]; })); },
  async composeAll(id) {
    const S = SONGS[id]; if (!S) return;
    for (const part of S.rise ? ['song', 'rise'] : ['song']) if (!this.comp[id + ':' + part]) {
      const G = this.compose(id, part); while (!this.comp[id + ':' + part] && !G.next().done) if (!document.hidden) await new Promise(r => setTimeout(r, 4));          // (if it's needed meanwhile, compiled() makes it at once and this stops)
    }
    if (S.p2 && SONGS[S.p2]) await this.composeAll(S.p2);
    if (this.index && !this.played[id]) { const G = this.playing(id); do if (!document.hidden) await new Promise(r => setTimeout(r, 4)); while (!this.played[id] && !G.next().done); }
  },
  // (true: it is composed and all its recordings are in, found out without composing anything now)
  readyAhead(id) { const S = SONGS[id]; for (let q = S, n = id; q; n = q.p2, q = SONGS[n]) if (!this.comp[n + ':song'] || (q.rise && !this.comp[n + ':rise'])) return !!(SCORE.recordings?.[id] && this.recordings[id]); return this.ready(id); },
  * compose(id, part) {
    const k = id + ':' + part;
    const S = SONGS[id], secs = part === 'rise' ? [{ name: 'RISE', ...S.rise }] : part !== 'song' ? [{ name: 'TURN', ...S.turn[part.slice(5)] }] : S.sections, bl = S.barLen || 16;
    // (2026-12-14) A section may have its own speed (bpm), its own bar (barLen), and a place where it slows down or pushes on:
    // slow: [step, how many times slower by the end] (under 1 pushes on). Everything is kept in the song's own sixteenths.
    let at = 0; const ev = [], starts = [], halves = [];          // halves: where every half bar starts, for a song that is left on one
    for (const sec of secs) {
      const n = sec.bars * (sec.barLen || bl), k = S.bpm / (sec.bpm || S.bpm), [s0, f] = sec.slow || [n, 1], L = Math.max(1e-6, n - s0);
      const w = x => k * (x <= s0 ? x : x <= n ? s0 + L * ((x - s0) / L + (f - 1) * ((x - s0) / L) ** 2 / 2) : s0 + L * (f + 1) / 2 + (x - n));
      starts.push(at); for (let x = 0, h = (sec.barLen || bl) / 2; x < n - 1e-6; x += h) halves.push(at + w(x));
      for (const e of sec.build()) { const t = w(e.t); ev.push({ ...e, t: at + t, len: w(e.t + e.len) - t }); }
      at += w(n); yield;
    }
    if (this.comp[k]) return;
    ev.sort((a, b) => a.t - b.t);
    const insts = [...new Set(ev.map(e => e.inst))];
    this.comp[k] = { ev, starts, halves, total: at, loopAt: part !== 'song' ? 0 : starts[S.loop || 0], insts };
  },
  instsOf(id) {
    const S = SONGS[id]; if (!S) return [];
    const set = new Set(this.compiled(id).insts); if (S.rise) for (const i of this.compiled(id, 'rise').insts) set.add(i);
    if (S.p2 && SONGS[S.p2]) for (const i of this.instsOf(S.p2)) set.add(i);
    return [...set];
  },
  // (2026-12-30) The recordings a song plays, and how many seconds of each: Infinity for all of it. Unpacked, the orchestra was 300 to 450 MB, over a third
  // of everything the page held: an instrument came with all its notes, and a piano note rang for 8 seconds where the songs damp it after 2. Now only the notes
  // that are played are kept, and each as far as it is ever heard. It goes by the same rules as note() below: which of the
  // soft and loud ones, the second player's, how long a note rings. What is bowed, blown or sung is kept whole if a note of it is longer than the recording (it goes round in it).
  // S.whole: a song whose instruments are played by hand as well (js/chimes.js): all their notes.
  played: {},
  plays(id) { if (this.played[id]) return this.played[id]; const G = this.playing(id); let r; do r = G.next(); while (!r.done); return r.value; },
  // (a piece at a time, as compose above: composeAll)
  * playing(id) {
    const S = SONGS[id], use = new Map(), who = new Map(); if (!S) return use; const sx = 15 / S.bpm; let n = 0;
    const put = (f, secs) => { if (!(use.get(f) >= secs)) use.set(f, secs); };
    const ask = (e, info, lay, two) => {
      const key = e.inst + ' ' + e.m + ' ' + (e.m == null ? e.k || 0 : '') + ' ' + lay + ' ' + two, o = e.o; let L = who.get(key);
      if (!L) {
        const one = this.pick(e.inst, e.m, e.k, two, lay), d = Math.abs(one.m - e.m);
        who.set(key, L = e.m == null || two ? [one] : (lay != null ? this.layer(e.inst, lay) : info.notes).filter(s => Math.abs(s.m - e.m) === d));
      }
      const sus = info.kind === 'sus', long = (e.len * sx + (e.tie ? 0.18 : 0) + (o.join || 0) + (o.release ?? (sus ? 0.45 : 1.2)) + 0.2) * Math.pow(2, Math.abs(o.vib || 0) / 1200);
      for (const s of L) {
        const secs = long * (e.m == null ? o.rate || 1 : Math.pow(2, (e.m - s.m - s.tune / 100 + (two ? 0.07 : 0)) / 12));
        put(s.f, S.whole || sus && !(secs < s.len * 0.93) ? Infinity : secs + (o.leg != null || o.quick ? (s.on || 0) + 0.2 : 0));
      }
    };
    for (const part of ['song', ...(S.rise ? ['rise'] : []), ...Object.keys(S.turn || {}).map(k => 'turn:' + k)]) for (const e of this.compiled(id, part).ev) {
      if (++n % 700 === 0) yield; const info = this.index[e.inst], o = e.o; if (!info) continue; let L = [null];
      if (info.notes[0].lay != null) {
        const hi = e.v * (o.arc ? Math.max(...o.arc) : 1), held = e.len * sx; L = [o.lay ?? (hi >= 0.5 ? 1 : 0)];
        if (o.lay == null && info.kind === 'sus' && e.inst !== 'flute' && e.swell && hi >= 0.5 && held > 0.9) L = [0, 1]; else if (e.inst === 'flute' && held > 1.5 && !e.swell) L = [2];
      }
      for (const lay of L) { ask(e, info, lay, o.wide === 2); if (o.wide === 1 && e.m != null) ask(e, info, lay, true); }
    }
    if (S.whole) for (const inst of this.instsOf(id)) for (const s of (this.index[inst] || { notes: [] }).notes) put(s.f, Infinity);
    if (S.p2 && SONGS[S.p2]) for (const [f, secs] of this.plays(S.p2)) put(f, secs);
    return (this.played[id] = use);
  },
  part: {},          // the ones kept only so far: { file: seconds }
  far(f) { return this.buf[f] ? this.part[f] ?? Infinity : -1; },
  // (its text is only let go once the whole of it is here: another song may let it ring longer, and two may ask for it at once)
  async unpackNote(dec, f, secs) {
    if (this.far(f) >= secs) return;
    const b = await dec.decodeAudioData(this.unpack(await this.text(f))), n = Math.ceil(Math.ceil((secs + 0.1) / 0.75) * 0.75 * b.sampleRate); if (this.far(f) >= secs) return;
    if (!(n < b.length * 0.9)) { this.buf[f] = b; delete this.part[f]; delete window.SAMPLE_BUNDLE.files[f]; return; }
    const c = new AudioBuffer({ length: n, numberOfChannels: b.numberOfChannels, sampleRate: b.sampleRate }); for (let i = 0; i < b.numberOfChannels; i++) c.copyToChannel(b.getChannelData(i).subarray(0, n), i);
    this.buf[f] = c; this.part[f] = n / b.sampleRate;
  },
  // Only the game opts into finished mixes. Keep the original score available to the music tools.
  recordings: {}, decoding: {},
  async loadRecording(id) {
    try {
      const dec = new OfflineAudioContext(2, 1, 44100);
      const audio = await dec.decodeAudioData(await this.bytes(SCORE.recordings[id])); await this.composeIn(id);
      if (audio.duration < this.compiled(id).total * 15 / SONGS[id].bpm) throw new Error('incomplete recording');
      this.recordings[id] = audio;
    } catch (e) {
      console.warn('score: playing the original score for', id, e.message);
      this.recordings[id] = null;
    } finally { delete this.decoding[id]; }
  },
  // Loads every sample a song (and its phase 2) uses; six at a time. Resolves when they're all in.
  async need(ids, onp) {
    await this.loadIndex();
    ids = [].concat(ids);
    for (const id of ids) if (SCORE.recordings?.[id] && this.recordings[id] === undefined) {
      if (!this.decoding[id]) this.decoding[id] = this.loadRecording(id);
      await this.decoding[id];
    }
    for (const id of ids) if (!this.recordings[id]) await this.composeIn(id);
    const dec = new OfflineAudioContext(1, 1, SCORE.rate), jobs = [];
    for (const id of ids) if (!this.recordings[id]) {
      for (const inst of this.instsOf(id)) if (!this.index[inst]) console.warn('score: no instrument', inst, 'in', id);
      for (const [f, secs] of this.plays(id)) if (this.far(f) < secs && !(this.want_[f] >= secs)) { this.want_[f] = secs; jobs.push([f, secs]); }
    }
    let done = 0, next = 0;
    await Promise.all([...Array(6)].map(async () => {
      while (next < jobs.length) {
        const [f, secs] = jobs[next++];
        try { await this.unpackNote(dec, f, secs); } finally { delete this.want_[f]; }
        onp && onp(++done, jobs.length);
      }
    }));
  },
  isReady: {},          // (2026-12-13) the songs found ready: it is asked several times a frame, and looked through every recording each time
  ready(id) {
    if (!this.index || !SONGS[id]) return false;
    if (SCORE.recordings?.[id] && this.recordings[id] !== null) return !!this.recordings[id];
    if (this.isReady[id]) return true;
    for (const [f, secs] of this.plays(id)) if (this.far(f) < secs) return false;
    return (this.isReady[id] = true);
  },
  // Lets go of samples no song in `keep` uses
  release(keep) {
    if (!this.index) return;
    const kept = new Set(keep); for (const id of keep) for (let S = SONGS[id]; S && S.p2 && !kept.has(S.p2); S = SONGS[S.p2]) kept.add(S.p2);
    for (const id in this.recordings) if (this.recordings[id] && !kept.has(id)) delete this.recordings[id];
    // (one that was never worked out has none of its recordings here on purpose)
    const used = new Set(); for (const id of kept) if (!this.recordings[id] && this.comp[id + ':song']) for (const f of this.plays(id).keys()) used.add(f);
    for (const f in this.buf) if (!used.has(f)) { delete this.buf[f]; delete this.part[f]; }
    for (const k in this.comp) if (!kept.has(k.split(':')[0]) && !(this.cur && this.cur.C === this.comp[k])) { delete this.comp[k]; delete this.played[k.split(':')[0]]; }
    this.isReady = {}; for (const id in this.asked) if (!kept.has(id)) delete this.asked[id];
  },

  // ---------------------------------------------------------------- the hall
  makeHall(ac, dest) {
    const sr = ac.sampleRate, len = Math.ceil(sr * 4.2), ir = ac.createBuffer(2, len, sr), pre = Math.floor(sr * 0.03);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let lp = 0;
      for (const [ms, a] of [[0, 0.35], [13, 0.3], [23, 0.28], [37, 0.24], [52, 0.2], [71, 0.16], [94, 0.12]]) d[pre + Math.floor(sr * (ms + c * 4.1) / 1000)] += a * (c ? -1 : 1);
      for (let i = pre; i < len; i++) { const x = (i - pre) / (len - pre), k = 0.6 - 0.5 * x; lp += k * ((Math.random() * 2 - 1) - lp); d[i] += lp * Math.exp(-x * 5.5) * Math.min(1, (i - pre) / (sr * 0.08)) * 0.5; }
    }
    const master = ac.createGain(), comp = ac.createDynamicsCompressor(), dry = ac.createGain(), wet = ac.createGain(), rev = ac.createConvolver(), rg = ac.createGain();
    comp.threshold.value = -12; comp.ratio.value = 2.5; comp.attack.value = 0.02; comp.release.value = 0.3;
    // a limiter last, as a mastered track has, so the loudest moments never clip
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.12;
    rev.buffer = ir; rg.gain.value = 0.5; master.gain.value = 2.4 * SCORE.level;
    dry.connect(master); wet.connect(rev); rev.connect(rg); rg.connect(master); master.connect(comp); comp.connect(lim); lim.connect(dest);
    const noise = ac.createBuffer(1, sr * 2, sr), nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // Finished recordings already have their own room and dynamics. Keep the game's master volume and fades.
    const recorded = ac.createGain(); recorded.gain.value = SCORE.level; recorded.connect(dest);
    return { ac, master, dry, wet, noise, recorded };
  },
  // One song's own way into the hall, so two can cross-fade: its level, and a seat for each instrument
  // (2026-12-14) big (S.big, House.song sets it): as a mastered orchestra has, more below 80 Hz, more air over 5 kHz, and a wider picture: what
  // the two sides don't share is turned up by half.
  makeBus(H, gain = 1, muffle = 0, big = 0) {
    const { ac } = H, dry = ac.createGain(), wet = ac.createGain();
    dry.gain.value = wet.gain.value = gain;
    // (plan 22) S.muffle: a song heard through something (the Bearer's under the ice): everything through one low-pass
    if (muffle) for (const [g, to] of [[dry, H.dry], [wet, H.wet]]) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = muffle; f.Q.value = 0.9; g.connect(f); f.connect(to); }
    else if (big) for (const [g, to, low] of [[dry, H.dry, 5], [wet, H.wet, 2]]) {
      const lo = ac.createBiquadFilter(), hi = ac.createBiquadFilter(), sp = ac.createChannelSplitter(2), mg = ac.createChannelMerger(2);
      g.channelCount = 2; g.channelCountMode = 'explicit';
      lo.type = 'lowshelf'; lo.frequency.value = 80; lo.gain.value = low; hi.type = 'highshelf'; hi.frequency.value = 5000; hi.gain.value = 4;
      g.connect(lo); lo.connect(hi); hi.connect(sp); mg.connect(to);
      for (const [a, b, k] of [[0, 0, 1.25], [1, 1, 1.25], [0, 1, -0.25], [1, 0, -0.25]]) { const x = ac.createGain(); x.gain.value = k; sp.connect(x, a); x.connect(mg, 0, b); }
    }
    else { dry.connect(H.dry); wet.connect(H.wet); }
    return { ac, H, dry, wet, seats: {}, noise: H.noise, gain };
  },
  seat(P, inst, two) {
    const key = two ? inst + '2' : inst; if (P.seats[key]) return P.seats[key];
    const { ac } = P, [at, send] = SEAT[inst] || [0, 0.5], pan = two ? (Math.abs(at) < 0.15 ? at + 0.5 : -at * 0.7) : at, g = ac.createGain(), p = ac.createStereoPanner(), w = ac.createGain();
    p.pan.value = pan; w.gain.value = send; g.connect(p); p.connect(P.dry); p.connect(w); w.connect(P.wet);
    return (P.seats[key] = g);
  },
  // the shared filters of one song (ten steps from dark to bright)
  // (2026-12-14) an instrument marked clear in the index (1 the concert grand, about half for the strings and the horn) has its own soft and loud
  // recordings and is darkened less, or not at all: on the old
  // piano a quiet song sounded "like its underwater"
  shade(P, inst, two, v) {
    const clear = this.index[inst].clear || 0, w = Math.min(1, v), b = Math.max(1, Math.round((w + (1 - w) * clear) * 10)), key = inst + (two ? '2 ' : ' ') + b, F = P.shades || (P.shades = {}); if (F[key]) return F[key];
    const lp = P.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.5; lp.frequency.value = Math.min(18000, 1400 + 15000 * Math.pow(b / 10, 1.6)); lp.connect(this.seat(P, inst, two)); return (F[key] = lp);
  },
  // (2026-12-14) lay: 0 the soft recordings, 1 the loud ones, 2 the flute's long swelling ones (tools/mkvsco2.py)
  pick(inst, m, k, next, lay) {
    let ns = this.index[inst].notes; if (lay != null) ns = this.layer(inst, lay);
    if (m == null) return ns[(k || 0) % ns.length];
    let d = Infinity; for (const s of ns) d = Math.min(d, Math.abs(s.m - m));
    if (next) return ns.reduce((a, b) => { const x = Math.abs(b.m - m), y = a && Math.abs(a.m - m); return x > d && (!a || x < y) ? b : a; }, null) || ns[0];      // the recording next to the nearest
    const near = ns.filter(s => Math.abs(s.m - m) === d);
    return near[(Math.random() * near.length) | 0];
  },

  layers: {},
  layer(inst, lay) {
    const L = this.layers[inst] || (this.layers[inst] = [0, 1, 2].map(n => this.index[inst].notes.filter(s => s.lay === n)));
    return L[lay].length ? L[lay] : L[1].length ? L[1] : this.index[inst].notes;
  },

  // ---------------------------------------------------------------- one note
  // Soft notes are darker; a note longer than its sample is carried on by fresh copies of the sample's sustain,
  // crossfaded; plucked and struck notes ring on and are damped gently when they end.
  note(P, e, t, sx, level) {
    const { ac } = P, info = this.index[e.inst]; if (!info) return;
    // (2026-12-14) o.wide: a second player on the same line, so a tune sounds like a section and not one player. They use the recording next
    // to the first one's, come in a hair later, sit a little sharp, and sit on the other side of the hall.
    if (e.o.late) t = Math.max(P.ac.currentTime, t + e.o.late);      // singers who come in a hair early or late
    // (2026-12-14) which recording: soft under half, loud over it. A held note that swells or dies away through the middle is played on both, going from one
    // to the other, so it grows brighter and not only louder. A long flute note takes the one that swells.
    let lay = null; const many = info.notes[0].lay != null;
    if (many) {
      const arc = e.o.arc, hi = e.v * (arc ? Math.max(...arc) : 1), held = e.len * sx; lay = e.o.lay ?? (hi >= 0.5 ? 1 : 0);
      if (e.o.lay == null && info.kind === 'sus' && e.inst !== 'flute' && e.swell && hi >= 0.5 && held > 0.9) {
        const up = e.swell > 0;
        this.note(P, { ...e, o: { ...e.o, late: 0, lay: 0, turn: up ? [1, 0] : [0, 1] } }, t, sx, level); this.note(P, { ...e, o: { ...e.o, late: 0, lay: 1, turn: up ? [0, 1] : [1, 0] } }, t, sx, level); return;
      }
      if (e.inst === 'flute' && held > 1.5 && !e.swell) lay = 2;
    }
    const two = e.o.wide === 2, s = this.pick(e.inst, e.m, e.k, two, lay), buf = this.buf[s.f]; if (!buf) return;
    if (e.o.wide === 1 && e.m != null) this.note(P, { ...e, o: { ...e.o, wide: 2, late: 0 } }, t + (e.o.arc && e.o.slur ? 0.02 + Math.random() * 0.05 : 0.012 + Math.random() * 0.014), sx, level * 0.62);
    const rate = e.m == null ? (e.o.rate || 1) : Math.pow(2, (e.m - s.m - s.tune / 100 + (two ? 0.07 : 0)) / 12);
    // (2026-12-14) o.even: most of the difference in loudness between one recording and the next is taken out (s.db; tools/mkonsets.py)
    const even = e.o.even && s.db ? Math.pow(10, -Math.max(-12, Math.min(12, s.db * 0.8)) / 20) : 1;
    const v = level * even * (info.gain || 1) * e.v * (0.94 + Math.random() * 0.12), held = e.len * sx + (e.tie ? 0.18 : 0) + (e.o.join || 0);
    const sus = info.kind === 'sus', rel = e.o.release ?? (sus ? 0.45 : 1.2), leg = e.o.leg, atk = leg != null ? Math.min(e.o.slur || 0.07, held * 0.45) : e.o.attack ?? (sus ? 0.06 : 0.002);
    // (2026-12-14) o.leg: played or sung on the same bow or breath as the note before it: it fades in (o.slur, seconds) while that one fades out (o.join),
    // and a sung one starts past the recording's own start. o.arc: how loud it starts, grows to and ends, so a line swells and eases as a phrase
    // and no note just sits there ("like a robot switching pitches"). A sung note also opens up and darkens with it.
    // the darkness of a soft note is shared: notes of one instrument that are about as loud go through one filter (a filter of its own
    // for every note was more than a sound card's thread could keep up with in the biggest songs, and the sound broke up)
    const arc = e.o.arc, out = ac.createGain(); let lp; if (P.live) P.live.push([P.at, out]);
    if (arc && e.o.slur) {
      const hz = x => 700 + 7500 * Math.pow(Math.min(1.2, e.v * x), 1.8); lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.4; lp.connect(this.seat(P, e.inst, two));
      lp.frequency.setValueAtTime(hz(arc[0]), t); lp.frequency.linearRampToValueAtTime(hz(arc[1]), t + held * 0.5); lp.frequency.linearRampToValueAtTime(hz(arc[2]), t + held);
    } else lp = this.shade(P, e.inst, two, e.v);
    if (e.o.turn) { const x = ac.createGain(), [a, b] = e.o.turn; x.gain.setValueAtTime(a, t); x.gain.linearRampToValueAtTime(a * 0.4 + b * 0.4 + 0.3, t + held * 0.5); x.gain.linearRampToValueAtTime(b, t + held); out.connect(x); x.connect(lp); } else out.connect(lp);
    const g = out.gain, end = t + held;
    g.setValueAtTime(0, t);
    if (arc) { g.linearRampToValueAtTime(v * arc[0], t + atk); g.linearRampToValueAtTime(v * arc[1], t + Math.max(atk + 0.02, held * 0.5)); g.linearRampToValueAtTime(v * arc[2], Math.max(end, t + atk + 0.04)); }
    else if (e.swell > 0) { g.linearRampToValueAtTime(v * 0.35, t + atk + 0.05); g.linearRampToValueAtTime(v, t + Math.max(atk + 0.1, held * 0.7)); }
    else if (e.swell < 0) { g.linearRampToValueAtTime(v, t + atk); g.linearRampToValueAtTime(v * 0.3, end); }
    else g.linearRampToValueAtTime(v, t + atk);
    if (!arc && e.swell >= 0) g.setValueAtTime(v, end);
    g.setTargetAtTime(0, end, rel / 3);
    const stopAt = end + rel + 0.2, len = buf.duration / rate;
    // bends: scooped up into from below, or falling off at the end; a vibrato that comes in late, as a player's does
    const shape = src => {
      if (e.scoop) { src.detune.setValueAtTime(-160, t); src.detune.setTargetAtTime(0, t, 0.05); }
      if (e.fall) { src.detune.setValueAtTime(0, Math.max(t, end - 0.05)); src.detune.linearRampToValueAtTime(-260, end + rel); }
      // the vibrato is written into the note as a curve: an oscillator wired to each one cost a quarter of the whole song's work
      if (e.o.vib && !two && held > 0.45) {
        const a = t + 0.3, b = end - (e.fall ? 0.08 : 0) + (e.fall ? 0 : rel * 0.6), n = Math.max(2, Math.ceil((b - a) * 60)), w = new Float32Array(n + 1);
        for (let i = 0; i <= n; i++) { const x = (b - a) * i / n; w[i] = e.o.vib * Math.min(1, x / 0.6) * Math.sin(2 * Math.PI * (e.o.vibRate || 5.2) * x); }
        src.detune.setValueCurveAtTime(w, a, b - a);
      }
    };
    // a breath of air at the start of a blown note
    if (e.o.breath) {
      const n = ac.createBufferSource(), bp = ac.createBiquadFilter(), ng = ac.createGain(); n.buffer = P.noise;
      bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 1.2;
      ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(v * e.o.breath * (e.scoop ? 1.6 : 1), t + 0.03); ng.gain.setTargetAtTime(v * e.o.breath * 0.15, t + 0.08, 0.1); ng.gain.setTargetAtTime(0, end, rel / 3);
      n.connect(bp); bp.connect(ng); ng.connect(lp); n.start(t, Math.random()); n.stop(Math.min(stopAt, t + 1.9));
    }
    // (2026-12-14) o.quick: start where the recording has already spoken (s.on, seconds; tools/mkonsets.py), for tunes too fast for a slow bow
    const skipTo = leg != null && e.o.slur ? s.on + 0.18 : sus && e.o.quick && s.on > 0.03 && held < 1.1 ? s.on - 0.03 : 0;
    if (!sus || stopAt <= t + len) { const src = ac.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate; shape(src); src.connect(out); src.start(t, skipTo); src.stop(Math.min(stopAt, t + len)); return; }
    // carry a long note: each copy starts past the attack and overlaps the last by xf seconds
    const xf = Math.min(0.7, len * 0.25), skip = Math.min(1.2, len * 0.3);
    let at = t, off = leg != null && e.o.slur ? skipTo : 0, first = true;
    while (at < stopAt) {
      const src = ac.createBufferSource(), cg = ac.createGain(), piece = len - off;
      src.buffer = buf; src.playbackRate.value = rate; shape(src); src.connect(cg); cg.connect(out);
      cg.gain.setValueAtTime(first ? 1 : 0, at); if (!first) cg.gain.linearRampToValueAtTime(1, at + xf);
      const fadeAt = at + piece - xf - 0.1;
      if (fadeAt < stopAt) { cg.gain.setValueAtTime(1, fadeAt); cg.gain.linearRampToValueAtTime(0, fadeAt + xf); }
      src.start(at, off * rate); src.stop(Math.min(stopAt, at + piece));
      at = fadeAt; off = skip; first = false;
    }
  },

  // The sound of a place under the music: wind through stone, a low rumble, and water dripping somewhere
  ambience(P, kind, t0, t1) {
    const { ac } = P; if (kind !== 'cave') return;
    const wind = ac.createBufferSource(), bp = ac.createBiquadFilter(), wg = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
    wind.buffer = P.noise; wind.loop = true; bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 2.2;
    lfo.frequency.value = 0.07; lg.gain.value = 180; lfo.connect(lg); lg.connect(bp.frequency);
    wg.gain.setValueAtTime(0, t0); wg.gain.linearRampToValueAtTime(0.05, t0 + 4);
    wind.connect(bp); bp.connect(wg); wg.connect(P.dry); wg.connect(P.wet);
    const rum = ac.createBufferSource(), rl = ac.createBiquadFilter(), rgn = ac.createGain();
    rum.buffer = P.noise; rum.loop = true; rum.playbackRate.value = 0.25; rl.type = 'lowpass'; rl.frequency.value = 70; rgn.gain.value = 0.16;
    rum.connect(rl); rl.connect(rgn); rgn.connect(P.dry);
    for (const n of [wind, rum, lfo]) { n.start(t0); n.stop(t1); }
    for (let t = t0 + 1 + Math.random() * 2; t < t1; t += 1.2 + Math.random() * 3.5) {
      const o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner(), f = 900 + Math.random() * 1500;
      o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.05);
      const a = 0.012 + Math.random() * 0.02; g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      p.pan.value = Math.random() * 1.6 - 0.8; o.connect(g); g.connect(p); p.connect(P.wet); p.connect(P.dry);
      o.start(t); o.stop(t + 0.1);
    }
  },

  // ---------------------------------------------------------------- playing
  // A player runs one song (or one rise) from a time on: events are laid a little ahead, and it loops from `loop`.
  player(id, part, base, gain) {
    const S = SONGS[id], C = this.compiled(id, part);
    const bus = this.makeBus(this.hall, gain, S.muffle || 0, S.big); if (S.turn) bus.live = [];          // the notes already laid, so a turn can take back the ones after it
    if (part === 'song' && this.recordings[id]) {
      bus.dry.disconnect(); bus.dry.connect(this.hall.recorded);
      return { id, part, S, C, sx: 15 / S.bpm, base, bus, audio: this.recordings[id], sources: new Set(), nextAt: base };
    }
    return { id, part, S, C, sx: 60 / S.bpm / 4, base, i: 0, looped: false, done: false, bus, ambUntil: 0 };
  },
  human: () => (Math.random() - 0.5) * 0.024,
  run(P, until) {
    const now = this.ac.currentTime, S = P.S;
    if (P.audio) {
      // Let the last notes ring across the next downbeat. The file's tail is outside the loop.
      while (P.nextAt <= until) {
        const offset = P.started ? P.C.loopAt * P.sx : 0;
        P.base = P.nextAt; P.looped = !!P.started; P.started = true;
        P.nextAt += P.C.total * P.sx - offset;
        if (P.nextAt <= now) continue;
        const src = this.ac.createBufferSource();
        src.buffer = P.audio; src.connect(P.bus.dry);
        P.sources.add(src); src.onended = () => P.sources.delete(src);
        src.start(Math.max(now, P.base), offset + Math.max(0, now - P.base));
      }
      return;
    }
    if (S.amb && P.part === 'song' && P.ambUntil < until + 5) { const from = Math.max(P.ambUntil, now); this.ambience(P.bus, S.amb, from, from + 30); P.ambUntil = from + 30; }
    while (!P.done) {
      if (P.i >= P.C.ev.length) {
        if (P.part !== 'song' || S.once) { P.done = true; P.endAt = P.base + (P.C.total - (P.looped ? P.C.loopAt : 0)) * P.sx; break; }
        P.base += (P.looped ? P.C.total - P.C.loopAt : P.C.total) * P.sx; P.looped = true; P.i = P.C.ev.findIndex(e => e.t >= P.C.loopAt);
      }
      const e = P.C.ev[P.i], when = P.base + (e.t - (P.looped ? P.C.loopAt : 0)) * P.sx;
      if (when > until || when >= P.stopAt - 0.001) break;
      P.bus.at = when;
      this.note(P.bus, e, Math.max(now, when + this.human()), P.sx, S.mix[e.inst] ?? 0.3);
      P.i++;
    }
  },
  fadeOut(P, secs) {
    const now = this.ac.currentTime;
    for (const g of [P.bus.dry.gain, P.bus.wet.gain]) { g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + secs); }
    P.dieAt = now + secs; this.old.push(P);
  },
  // From one song into another without a break: the old one stops on its next half bar, S.turn's bar or two is played from there at the old one's speed,
  // getting faster or slower, and the new song comes in on its end, at one of the sections in `to` (the first one after the section it was last left in).
  // Notes are laid most of a second ahead, so the ones past the turn are taken back; what is still ringing is let go in a third of a second.
  left: {},
  turnTo(id, gain) {
    const P = this.cur, T = SONGS[id].turn[P.id], C = P.C, now = this.ac.currentTime;
    let s = (now + 0.1 - P.base) / P.sx + (P.looped ? C.loopAt : 0); if (P.looped && s < C.loopAt) s += C.total - C.loopAt;          // just before the loop: the base is already the next round's
    const before = P.looped && now + 0.1 < P.base, at = C.halves.find(h => h >= s - 1e-6) ?? C.total, t0 = before ? P.base - (C.total - at) * P.sx : P.base + (at - (P.looped ? C.loopAt : 0)) * P.sx;
    let n = 0; while (n + 1 < C.starts.length && C.starts[n + 1] <= at - 1e-6) n++; this.left[P.id] = n;
    for (const [w, g] of P.bus.live || []) if (w >= t0 - 0.02) g.disconnect();
    for (const g of [P.bus.dry.gain, P.bus.wet.gain]) { const v = g.value; g.cancelScheduledValues(now); g.setValueAtTime(v, now); g.setValueAtTime(v, t0); g.linearRampToValueAtTime(0, t0 + 0.35); }
    P.stopAt = t0; P.dieAt = t0 + 0.4; this.old.push(P);
    const R = this.player(id, 'turn:' + P.id, t0, gain), N = this.player(id, 'song', 0, gain), to = [].concat(T.to ?? 0), k = to.find(x => x > (this.left[id] ?? -1)) ?? to[0], from = N.C.starts[k];
    N.base = t0 + R.C.total * R.sx - from * N.sx; N.i = N.C.ev.findIndex(e => e.t >= from - 1e-6); N.rise = R; N.to = id; this.cur = N;
  },
  // Where the current song is, in sixteenths from its start (for the listening page's display)
  pos() { const P = this.cur; if (!P) return -1; const s = (this.ac.currentTime - P.base) / P.sx; return P.looped ? P.C.loopAt + s : s; },

  asked: {},          // the songs fetched ahead of time (S.next)
  // What the game (or the listening page) wants playing now: null for silence. Switching fades one out and the
  // next in; into a song's phase 2 the rise plays first, timed so phase 2 lands on its end.
  want(id, ac, out) {
    if (!ac) return;
    if (this.ac !== ac) { this.ac = ac; this.hall = this.makeHall(ac, out); this.cur = null; this.old = []; }
    const cur = this.cur, have = cur && (cur.rise ? cur.to : cur.id);
    if (have === id) {
      const next = !this.loading && SONGS[id] && (SONGS[id].next || []).find(n => SONGS[n] && !this.asked[n]);
      if (next) { this.asked[next] = true; this.loading = next; this.need(next).catch(e => console.warn('score:', e.message)).finally(() => { this.loading = null; }); }
      return;
    }
    if (!id) { if (cur) { this.fadeOut(cur, SCORE.fade); if (cur.rise) this.fadeOut(cur.rise, 0.5); } this.cur = null; return; }
    const S = SONGS[id]; if (!S) return;
    if (!this.ready(id)) { if (!this.loading) { this.loading = id; this.need(id).catch(e => { console.warn('score:', e.message); this.failed = true; }).finally(() => { this.loading = null; }); } return; }
    const now = ac.currentTime, gain = S.gain || 1;
    // (2026-12-22) a second song can have a third (the Stranger's second fight): once its own rise is over it is a song like any other
    if (cur && cur.rise && cur.rise.done && now >= cur.rise.endAt) cur.rise = null;
    if (cur && SONGS[cur.id] && SONGS[cur.id].p2 === id && S.rise && !cur.rise) {
      // into phase 2: start the rise on phase 1's next bar line (never mid-bar); phase 1 fades under it; phase 2
      // starts as it ends. A bar is at most a couple of seconds, so the game's phase scene still lines up.
      const beat = cur.sx * (SONGS[cur.id].barLen || 16), t0 = cur.base + Math.ceil((now + 0.08 - cur.base) / beat) * beat;
      const R = this.player(id, 'rise', t0, gain), riseLen = R.C.total * R.sx;
      const next = this.player(id, 'song', t0 + riseLen, gain);
      for (const g of [cur.bus.dry.gain, cur.bus.wet.gain]) { g.setValueAtTime(g.value, t0); g.linearRampToValueAtTime(0, t0 + riseLen * 0.85); }
      cur.dieAt = t0 + riseLen; this.old.push(cur);
      next.rise = R; next.to = id; this.cur = next; return;
    }
    if (cur && S.turn && S.turn[cur.id]) { if (!cur.rise) this.turnTo(id, gain); return; }          // (still on its way in: it lands first, and then turns back)
    // S.cut: the old song stops almost at once (a boss falls); a song's own 'out' is how slowly it leaves (a fight
    // ebbing back to the floor's hush); S.in is how slowly a song swells in
    const leave = S.cut ? 0.2 : (cur && SONGS[cur.id] && SONGS[cur.id].out) || SCORE.fade;
    if (cur) { this.fadeOut(cur, leave); if (cur.rise) this.fadeOut(cur.rise, Math.min(leave, 0.5)); }
    const P = this.player(id, 'song', now + (S.cut ? 0.05 : 0.15), gain);
    if (!S.hard) for (const g of [P.bus.dry.gain, P.bus.wet.gain]) { g.setValueAtTime(0, now); g.linearRampToValueAtTime(gain, now + (S.in || 1.2)); }
    this.cur = P;
  },
  // Lays the notes of the next moment; call it often (each frame in the game)
  update() {
    if (!this.ac) return;
    const until = this.ac.currentTime + (document.hidden ? SCORE.aheadAway : SCORE.ahead), now = this.ac.currentTime;
    if (this.cur) { const B = this.cur.bus; if (B.live && B.live.length > 400) B.live = B.live.filter(q => q[0] > now - 0.1); if (this.cur.rise) this.run(this.cur.rise, until); this.run(this.cur, until); }
    this.old = this.old.filter(P => {
      if (P.bus.live && P.bus.live.length > 200) P.bus.live = P.bus.live.filter(q => q[0] > now);
      if (now < P.dieAt) { if (P.part !== 'song' || now < P.dieAt - 0.5) this.run(P, Math.min(until, P.dieAt)); return true; }
      if (P.sources) for (const src of P.sources) src.stop();
      setTimeout(() => { try { P.bus.dry.disconnect(); P.bus.wet.disconnect(); } catch (e) {} }, 4000); return false;
    });
  },
  // A song that plays once (the fanfare) has finished
  finished(id) { const P = this.cur; return !!(P && P.id === id && P.done && this.ac.currentTime > P.endAt + 1); },

  // ---------------------------------------------------------------- checking
  // Renders sections [from, to) of a song offline (or its rise, part 'rise'); for the listening page's check
  async render(id, from = 0, to = null, tail = 3, part = 'song') {
    const S = SONGS[id], C = this.compiled(id, part), sx = 60 / S.bpm / 4, a = C.starts[from], b = to == null ? C.total : C.starts[to] ?? C.total;
    const secs = (b - a) * sx + tail, ac = new OfflineAudioContext(2, Math.ceil(44100 * secs), 44100), H = this.makeHall(ac, ac.destination), P = this.makeBus(H, S.gain || 1, S.muffle || 0, S.big);
    if (S.amb && part === 'song') this.ambience(P, S.amb, 0, secs);
    for (const e of C.ev) if (e.t >= a && e.t < b) this.note(P, e, Math.max(0, 0.05 + (e.t - a) * sx + this.human()), sx, S.mix[e.inst] ?? 0.3);
    return ac.startRendering();
  },
};
