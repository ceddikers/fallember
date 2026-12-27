'use strict';
// LORD HARU, "One of You, Please", in the rest of the game (docs/plan/87, 3.3): the line under each new move's name, the shape that's left where a hit lands and what it sounds like, Tess's note. His old moves
// have theirs already (js/foetells.js, haru-moves.js to haru5-moves.js), and nothing of those changes here. Loads after ar-haru-up.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.arHaru = 'He';
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('arHaru');
// a flowering branch across somebody: the wood along its middle, flowers all the way down both sides of it, and it throws them off the way it was going
FX_KINDS.chySpray = function (q, e, u, dt) {
  const g = easeOut(clamp(dt / 0.08, 0, 1)), a = e.a || 0, co = Math.cos(a) * e.dir, si = Math.sin(a), L = e.R * 1.2, go = Math.max(0, dt - 0.1), k0 = 1 - Math.exp(-go * 4), al = clamp((1 - u) * 2.4, 0, 1); q.imageSmoothingEnabled = false;
  const at = k => { const c = (2 * k - 1) * L, b = -e.R * 0.42 * (1 - (2 * k - 1) ** 2); return [e.x + co * c - si * b * e.dir, e.y + si * c + Math.cos(a) * b]; }, n = Math.ceil(L * 2);
  q.globalAlpha = al * (1 - 0.7 * k0); for (let s = 0; s <= n; s++) { const k = s / n; if (k > g) break; const [x, y] = at(k), w = 4 * Math.pow(1 - k, 0.7) + 1; q.fillStyle = '#2a1430'; q.fillRect(Math.round(x), Math.round(y - w / 2), 2, Math.ceil(w)); q.fillStyle = s % 7 < 4 ? '#a05a50' : '#6a3044'; q.fillRect(Math.round(x), Math.round(y - w / 2), 2, 1); }
  for (let i = 0; i < 17; i++) { const h = c => hash2(i, c, e.seed), k = 0.1 + 0.9 * (i + h(1)) / 17; if (k > g) continue; const [x, y] = at(k), d = (h(2) - 0.5) * 15, f = (50 + 90 * h(3)) * k0 / 2.2; q.globalAlpha = al; chyBlossom(q, x - si * d * e.dir + co * f + 10 * (h(4) - 0.5) * k0, y + Math.cos(a) * d + si * f + 34 * go * go, i + Math.floor(dt * 9), h(5) > 0.45 ? 1 : 0); }
  for (let i = 0; i < 26; i++) { const h = c => hash2(i, c, e.seed + 3), k = h(1); if (k > g) continue; const [x, y] = at(k), f = (60 + 190 * h(2)) * k0 / 2, w = (h(3) - 0.5) * 60 * k0; q.globalAlpha = al * 0.95; chyPet(q, x + co * f - si * w * e.dir, y + si * f + Math.cos(a) * w + 30 * go * go, i * 3 + dt * 14, h(4) > 0.6 ? 2 : 1); } q.globalAlpha = 1;
};
// a sword made of petals going through somebody: a long leaf of them, out on the other side, that opens down its middle and blows off in two halves
FX_KINDS.chyPress = function (q, e, u, dt) {
  const a = e.a || 0, co = Math.cos(a) * e.dir, si = Math.sin(a), nx = -si * e.dir, ny = Math.cos(a), L = e.R * 1.95, n = Math.ceil(L / 2), g = easeOut(clamp(dt / 0.06, 0, 1)), go = Math.max(0, dt - 0.09), o = 1 - Math.exp(-go * 4.5), al = clamp((1 - u) * 2.2, 0, 1), C = ['#fff6f4', '#ffd8e2', '#ff9cc0', '#d0487c', '#7e2458']; q.imageSmoothingEnabled = false; q.globalAlpha = 1;
  for (let s = 0; s < n; s++) { const k = s / n; if (k > g) break; const w = e.R * 0.3 * Math.sin(Math.PI * Math.pow(k, 1.35)) * (0.78 + 0.22 * Math.abs(Math.sin(k * 21))), c = (k - 0.42) * L + 30 * o * (0.5 + k), off = o * (5 + 26 * k), gone = clamp(go / 0.3 - 0.35 * k, 0, 1); for (const sd of [-1, 1]) { const X = e.x + co * c + nx * sd * off, Y = e.y + si * c + ny * sd * off; for (let j = 0; j <= w; j++) { if (gone && hash2(s, j * sd, e.seed) < gone) continue; const z = j / Math.max(1, w); q.fillStyle = C[j < 1 && !go ? 0 : z < 0.3 ? 1 : z < 0.62 ? 2 : z < 0.88 ? 3 : 4]; q.fillRect(Math.round(X + nx * sd * j), Math.round(Y + ny * sd * j), 2, 1); } } }
  for (let i = 0; i < 26; i++) { const h = c => hash2(i, c, e.seed + 5), k = h(1); if (k > g) continue; const sd = i % 2 ? 1 : -1, c = (k - 0.42) * L + (50 + 150 * h(2)) * o, d = sd * (e.R * 0.26 * h(3) + (14 + 46 * h(4)) * o); q.globalAlpha = al; chyPet(q, e.x + co * c + nx * d, e.y + si * c + ny * d + 46 * go * go, i * 3 + dt * 14, h(5) > 0.55 ? 2 : 1); } q.globalAlpha = 1;
};
if (typeof sfkHook === 'function') {
  const cut = (R, a, more) => ['enCut', Object.assign({ R, a }, more)], put = (o, S) => { if (S) o.put(S[0], S[1]); };
  // (what a hit in "And You, Too" looks and sounds like is up to the attack it's part of)
  const part = (a, b) => (a && a.hr && a.hr.subs ? a.hr.subs.find(q => q.blows.includes(b)) : null), shapeOf = (V, o, id) => { const S = FOE_SHAPES[id]; if (typeof S === 'function') S(V, o); else if (S) put(o, Array.isArray(S[0]) ? S[Math.min(o.i, S.length - 1)] : S); };
  sfkHook('arHaru', {
    tones: ['#280818', '#6a1840', '#b83c70', '#ec7ca4', '#ffe8f0'], drops: [], note: "I pressed when I heard the tick. It's his foot you have to watch.",
    tells: { chySeven: 'He cuts from the other side at every step', chyBranch: 'The branch first, then the sword, twice', chyRow: 'The swords hit as far apart as they hang', chyHalf: 'From the right, from the left, then both', chyTwo: 'He goes for {T}, then for somebody else', chyOne: 'He does all ten cuts to {T}' },
    shapes: {
      chySeven: (V, o) => { const d = o.b.def.hr; put(o, d === 'draw' ? cut(54, -0.06) : cut(38, { hi: 0.75, lo: -0.7, rt: 0.12, lf: -0.25 }[d] || 0)); },
      chyBranch: (V, o) => { const d = o.b.def.hr; if (d === 'br') o.put('chySpray', { R: 50, a: 0.62, life: 0.75 }); else if (d === 'bv') o.put('chySpray', { R: 50, a: -0.55, life: 0.75 }); else put(o, d === 'bg' ? cut(50, 0.5) : cut(38, -0.7)); },
      chyRow: (V, o) => o.put('chyPress', { R: o.last ? 60 : 48, a: [0.06, -0.1, 0.12, -0.04, 0][o.i] || 0, life: 0.65 }),
      chyHalf: (V, o) => shapeOf(V, o, 'hrBloom'), chyTwo: (V, o) => { const q = part(o.a, o.b); if (q) shapeOf(V, o, q.id); },
      chyOne: (V, o) => { const i = o.a.blows.indexOf(o.b), D = i === 3 || i > 5; put(o, i === 9 ? cut(80, 0, { w: 0.28, life: 0.85 }) : cut(D ? 52 : 40, CHY_LEAN[i])); },
    },
    snd: { chyBranch: ['chyTwigHit', 'fhBlade', 'chyTwigHit', 'fhBlade'], chyRow: 'chyPierceS' }, hits: { chySeven: 8, chyBranch: 4, chyRow: 5, chyHalf: 3, chyTwo: '3-10', chyOne: 10 }, rhythm: {},
  });
  // (and the sounds of the second attack in it: whichever it is)
  if (typeof FOE_HIT_SND !== 'undefined') Object.defineProperty(FOE_HIT_SND, 'chyTwo', { configurable: true, enumerable: true, set() {}, get() { const F = typeof View !== 'undefined' && View.F, a = F && F.act; return a && a.id === 'chyTwo' && a.hr && a.hr.subs ? a.blows.map(b => { const q = part(a, b), M = q && q.id !== 'chyTwo' ? FOE_HIT_SND[q.id] : null; return !M ? '' : typeof M === 'string' ? M : M[Math.min(q.blows.indexOf(b), M.length - 1)]; }) : ''; } });
}
Object.assign(SOUNDS, {
  // (his thumb on the guard. The tick he has is a very small one, and here you have to hear it over everything else, so this goes on top of it)
  chyTick(S, t) { S.burst(t, { dur: 0.03, f: 3100, q: 1.6, gain: 1.15 }); S.burst(t + 0.016, { dur: 0.05, f: 1500, q: 2, gain: 0.95 }); S.ring(t, { f: 2637, dur: 0.34, gain: 0.15, parts: [1, 2.3] }); },
  chyTwigHit(S, t, k = 1) { k = typeof k === 'number' ? k : 1; S.burst(t, { dur: 0.04, f: 1150 * k, q: 3, gain: 0.42 }); S.burst(t + 0.014, { dur: 0.06, f: 620 * k, q: 2.4, gain: 0.3 }); S.noise(t, 0.34, { filter: 'bandpass', f0: 3600 * k, f1: 1600, q: 0.7, gain: 0.26, attack: 0.004 }); S.thump(t, { f0: 170 * k, f1: 64, dur: 0.16, gain: 0.36 }); },
  chyPierceS(S, t, k = 1) { k = typeof k === 'number' ? k : 1; S.burst(t, { dur: 0.05, f: 4600 * k, f1: 2200, type: 'highpass', gain: 0.17 }); S.noise(t, 0.3, { filter: 'bandpass', f0: 3000 * k, f1: 1300, q: 0.7, gain: 0.26, attack: 0.004 }); S.thump(t, { f0: 190 * k, f1: 66, dur: 0.17, gain: 0.38 }); S.ring(t, { f: 1568 * k, dur: 0.4, gain: 0.022, parts: [1, 2.01] }); },
});
// (the old tick itself stays what it is in the main game: the louder one only joins in when it's him, up here)
for (const k of ['hrTick']) if (SOUNDS[k]) { const tick = SOUNDS[k]; SOUNDS[k] = function (S, t) { const r = tick.apply(this, arguments); if (chyUnit(typeof View !== 'undefined' && View.F)) SOUNDS.chyTick(S, t); return r; }; }
if (typeof a6Need === 'function') a6Need('arHaru', ['archerry', 'archerryup']);
