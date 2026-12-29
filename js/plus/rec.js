'use strict';
// RECORDINGS, SHAPED (2026-12-29): the game's own recordings (js/effect-clips.js, js/accent-clips.js, decoded by js/combat-accents.js), each cut to what a move needs. Used by js/plus/ash-sfx.js, simon-sfx, tess-sfx, cel-sfx and the tag-outs.
//   Rec.play(S, t, id, o)   one of them; false if the page has none. id may be a list: they take turns
//   Rec.set(name, [[id, o], …], with, instead)   a sound made of several. with(S, t, k): a part made here, over them. instead: what plays on a page with no recordings (or else the sound of that name as it was)
//   Rec.per(name, { moveId: [layers, with], … })   the same name is a different sound in each of those moves
//   Rec.skip(id, b)   how much of the quiet start of something being struck to skip, for code with a player of its own
// o: g loud, r speed, r2 speed at its end, at seconds later, len gone by then, a swelling in, hold how much of len it stays up, lp/lp2 and hp/hp2 what's let through at the start and at the end, q, pan/pan2, air,
//    lick/lick2 a flutter (times a second), from how much of the quiet start of it to skip (1 all of it, so it lands on t; less when it's opening up)
const Rec = (() => {
  const buf = id => (typeof CombatAccents !== 'undefined' && CombatAccents.buffers ? CombatAccents.buffers.get(id) : null), turn = new Map();
  const next = L => { if (!Array.isArray(L)) return L; const k = L.join(), n = turn.get(k) || 0; turn.set(k, n + 1); return L[n % L.length]; };
  // where a recording's punch is: some start with half a second of nothing much (`blast` is loudest 0.43 s in, `timber` 0.44, `chop` 0.11), and played slowly that put the sound far behind the sword
  const onset = new WeakMap(), punch = b => { let x = onset.get(b); if (x != null) return x; const d = b.getChannelData(0), w = Math.round(b.sampleRate * 0.005), E = []; let top = 0; for (let i = 0; i + w <= d.length; i += w) { let e = 0; for (let j = 0; j < w; j++) e += d[i + j] * d[i + j]; E.push(e); top = Math.max(top, e); } x = Math.max(0, E.findIndex(e => e > top * 0.22) * 0.005 - 0.006); onset.set(b, x); return x; };
  function play(S, t, id, o = {}) {
    const b = buf(next(id)); if (!b) return false; const ac = S.ac, K = S.k || 1, r = (o.r || 1) * S.vary(0.025), r2 = o.r2 ? o.r2 * r / (o.r || 1) : r, T = t + (o.at || 0) * K, from = punch(b) * (o.from != null ? o.from : o.lp2 > (o.lp || 1e9) ? 0.35 : 1), whole = (b.duration - from) / ((r + r2) / 2), len = Math.min(o.len || whole, whole) * K, v = ac.createBufferSource(), g = ac.createGain(); let q = v;
    v.buffer = b; v.playbackRate.setValueAtTime(r, T); if (r2 !== r) v.playbackRate.linearRampToValueAtTime(r2, T + len);
    const filt = (type, f, f2, Q) => { if (!f) return; const e = ac.createBiquadFilter(); e.type = type; e.Q.value = Q; e.frequency.setValueAtTime(f, T); if (f2) e.frequency.exponentialRampToValueAtTime(f2, T + len); q.connect(e); q = e; };
    filt('lowpass', o.lp, o.lp2, o.q || 0.8); filt('highpass', o.hp, o.hp2, 0.7);
    const G = o.g == null ? 0.5 : o.g; g.gain.value = 0; if (o.a) { g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(G, T + o.a * K); } else g.gain.setValueAtTime(G, T);
    const h = T + Math.max((o.a || 0) * K, len * (o.hold == null ? 0.35 : o.hold)); g.gain.setValueAtTime(G, h); g.gain.exponentialRampToValueAtTime(Math.max(0.0001, G * 0.07), T + len * 0.9); g.gain.linearRampToValueAtTime(0, T + len);          // (straight down to nothing, half of its length couldn't be heard)
    q.connect(g); q = g; if (o.lick) { const m = ac.createGain(), l = ac.createOscillator(), d = ac.createGain(); m.gain.value = 0.6; d.gain.value = 0.4; l.frequency.setValueAtTime(o.lick, T); if (o.lick2) l.frequency.linearRampToValueAtTime(o.lick2, T + len); l.connect(d); d.connect(m.gain); q.connect(m); q = m; l.start(T); l.stop(T + len + 0.02); }
    if ((o.pan || o.pan2) && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.setValueAtTime(o.pan || 0, T); if (o.pan2 != null) p.pan.linearRampToValueAtTime(o.pan2, T + len); q.connect(p); q = p; }
    S._to(q, 0, o.air == null ? 0.25 : o.air); v.start(T, from); v.stop(T + len + 0.02); return true;
  }
  const STRUCK = new Set(['blast', 'chop', 'timber', 'impact', 'blade', 'slash', 'body', 'punch', 'fire', 'flap', 'cape', 'thunder', 'stone']);
  // a level that goes with the grade or the size of it: Sfx.play(name, delay, k) or {k}
  const size = arg => (arg && arg.k ? arg.k : typeof arg === 'number' ? arg : 1), act = () => (typeof View !== 'undefined' && View.F && View.F.act ? View.F.act.id : '');
  const make = (layers, w, old) => { const f = (S, t, arg) => { const k = size(arg), id0 = layers.length && layers[0][0]; if (id0 && !buf(Array.isArray(id0) ? id0[0] : id0)) return old && old.call(SOUNDS, S, t, arg); for (const [id, p] of layers) play(S, t, id, p); if (w) w(S, t, k, arg); }; return f; };
  const set = (n, layers, w, instead) => { SOUNDS[n] = make(layers, w, instead || SOUNDS[n]); };
  const per = (n, M) => { const base = SOUNDS[n], P = {}; for (const id in M) P[id] = make(M[id][0], M[id][1], base); SOUNDS[n] = (S, t, arg) => (P[act()] || base).call(SOUNDS, S, t, arg); };
  return { play, punch, set, per, act, has: id => !!buf(id), skip: (id, b) => (STRUCK.has(id) ? punch(b) : 0) };
})();
