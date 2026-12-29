'use strict';
// THE ANCHOR MAN, drawn: his body, effects, sounds, entrance and fall (moves: anchorman-moves.js). The look picked 2026-12-19 (B, the Perch:
// docs/look/foes/area3act2/4-anchor-man.png): thin, a fisherman's yellow hat and coat, standing up on the arms of an anchor taller than he is.
//
// Pose channels over cast.js's (x+ toward the party):
//   jy off the floor (the whole of him)    ax ay the anchor's ring from his feet, at which angle aa (90: straight down)    as its size
//   on he has hold of it: 0 it's out on its chain (the effects draw it), 1 with him

const ANCK = clbPerson({ cloth: ['#0a1a20', '#18404c', '#2c6c78', '#68acb0'], red: ['#4a2408', '#a86010', '#f0a830', '#ffe890'], skin: CLB_PALE, dims: { hip: 20, sh: 11.8, thigh: 9.4, shin: 9.8, headUp: 29, arm: 11, step: 13, lift: 5 }, pal: { J: '#4c2c08', W: '#b87414', V: '#f0b038', X: '#ffe890', k: '#1c120c' }, ramps: EDG_R });
ANCK.head = clbHead(['.........JWWWJ..........', '.......JJWVVVWJJ........', '......JWVVXXVVWWJ.......', '.....JWVVXVVVVVWWJ......', '..JJWWVVVVVVVVVVVWWJJ...', '.JWWWWWWWWWWWWWWWWWWWJ..', '..JWVWJaaaaaaaaaaa......', '...JWVWaSSSSSSSSSS......', '....JWWaSekSSSSekS......', '.....JJaSSSSSSTTSSS.....', '.......aSSSSSSSTTS......', '.......sSJJJJJJJSs......', '.......JJJJJJJJJJJ......', '........JJJJJJJJJ.......', '.........JJJJJJ.........', '...........JJ...........']);
ANCK.torso = clbTorso({ 1: 'q', 2: 'r', 3: 'R', 4: 'Q', a: 'c', A: 'C', B: 'd' });
const ANC_POSES = (function () {
  const b = edgPoser(Object.assign({}, CAST_BASE, EDG_STAND, { jy: 14, ff: 9, fb: -8, lean: 0, tip: 6, rHx: -13, rHy: -45, lHx: 13, lHy: -20, ax: 1, ay: -46, aa: 90, as: 1.55, on: 1 })), P = { idle: b({}) }; P.home = P.idle;
  P.anSet = b({ jy: 8, drop: 8, lean: 4, tip: 2, rHx: 3, rHy: -40, lHx: 6, lHy: -34 });
  P.anVault = b({ adv: 0.5, jy: 54, drop: 5, lean: 8, tip: -8, ff: 10, fb: -4, ffy: 10, fby: 4, rHx: 6, rHy: -44, lHx: 10, lHy: -38, ax: 4, ay: -44, aa: 112 });
  P.anTop = b({ adv: 0.96, jy: 92, drop: 4, lean: -6, tip: -6, ff: 6, fb: -6, ffy: 12, fby: 12, rHx: 2, rHy: -50, lHx: 10, lHy: -46, ax: 2, ay: -50, aa: 128 });
  P.anOver = b({ adv: 1, jy: 96, lean: 2, tip: 8, aa: 92, ay: -46 }, P.anTop);
  P.anDown = b({ adv: 1, jy: 14, drop: 7, lean: 6, tip: 20, ff: 11, fb: -9, rHx: 5, rHy: -36, lHx: 12, lHy: -32, ax: 4, ay: -44, aa: 88 });
  P.anDownF = b({ jy: 12, drop: 10, lean: 8, tip: 24, rHy: -32, lHy: -29, aa: 84 }, P.anDown);
  P.anLean = b({ adv: 1, jy: 14, drop: 3, lean: -6, tip: -6, rHx: -10, rHy: -44, lHx: 10, lHy: -30 });
  P.anHome = b({ adv: 0.3, jy: 40, fl: 0, drop: 4, lean: 8, ffy: 8, fby: 10, rHx: 8, rHy: -40, lHx: 12, lHy: -34, aa: 74 });
  // ---- the chain
  P.anTake = b({ jy: 0, drop: 5, lean: 3, tip: 14, ff: 12, fb: -10, rHx: 11, rHy: -26, lHx: 6, lHy: -28, ax: -14, ay: -57, aa: 96 });
  P.anSwing = b({ drop: 3, lean: -5, tip: -10, rHx: -4, rHy: -56, lHx: 14, lHy: -34 }, P.anTake);
  P.anCast = b({ drop: 5, lean: 12, tip: -4, ff: 16, fb: -12, rHx: 24, rHy: -46, lHx: 8, lHy: -26 }, P.anTake);
  P.anCastF = b({ lean: 10, rHx: 22, rHy: -40 }, P.anCast);
  P.anGrip = b({ drop: 8, lean: 5, tip: 6, ff: 16, fb: -8, rHx: 18, rHy: -36, lHx: 11, lHy: -32 }, P.anTake);
  P.anHaul = b({ drop: 13, lean: -15, tip: -8, ff: 20, fb: -5, rHx: 2, rHy: -20, lHx: -4, lHy: -18 }, P.anTake);
  P.anHaulF = b({ drop: 14, lean: -13, tip: 2, rHy: -17, lHy: -15 }, P.anHaul);
  P.anWind = b({ jy: 0, drop: 6, lean: -8, tip: 0, ff: 13, fb: -11, rHx: -14, rHy: -30, lHx: -8, lHy: -24, on: 0 });
  P.anWindB = b({ drop: 9, lean: -12, tip: -4, rHx: -17, rHy: -22, lHx: -12, lHy: -18 }, P.anWind);
  P.anRound = b({ drop: 8, lean: 8, tip: 8, ff: 17, fb: -12, rHx: 20, rHy: -22, lHx: 15, lHy: -18, on: 0 });
  P.anRoundB = b({ lean: 12, rHx: 23, rHy: -24, lHx: 20, lHy: -20 }, P.anRound);
  P.anRoundC = b({ lean: 6, tip: -4, rHx: 10, rHy: -36, lHx: 16, lHy: -32 }, P.anRound);
  // ---- up on top of it, rocking
  P.anUp = b({ adv: 1, jy: 34, drop: 3, lean: 0, ff: 5, fb: -5, rHx: -15, rHy: -42, lHx: 15, lHy: -42, ax: 0, ay: -22, aa: 90 });
  P.anRock = b({ jy: 33, lean: 13, tip: 14, rHx: -14, rHy: -50, lHx: 18, lHy: -36, ax: 5, aa: 108, ff: 8, fb: -3 }, P.anUp);
  P.anRockB = b({ jy: 33, lean: -13, tip: -12, rHx: -18, rHy: -36, lHx: 12, lHy: -52, ax: -4, aa: 72, ff: 3, fb: -8 }, P.anUp);
  P.anFall = b({ adv: 1, jy: 10, drop: 8, lean: 14, tip: 16, ff: 13, fb: -9, rHx: 8, rHy: -32, lHx: 16, lHy: -28, ax: 14, ay: -46, aa: 102 });
  // ---- aimed at, dazed, coming in, falling
  P.guard = b({ drop: 6, lean: -4, tip: 2, rHx: 4, rHy: -36, lHx: 9, lHy: -30, ax: 10, ay: -46, aa: 92 });
  P.daze = b({ jy: 0, drop: 8, lean: 8, tip: 26, ff: 10, fb: -12, rHx: 6, rHy: -22, lHx: 10, lHy: -18, ax: -10, ay: -57, aa: 82 });
  P.arRide = b({ jy: 10, drop: 5, lean: -2, tip: 18, rHx: 3, rHy: -44, lHx: 9, lHy: -38 });
  P.flHit = b({ jy: 18, drop: 2, lean: -12, tip: -20, ffy: 6, rHx: -16, rHy: -44, lHx: 12, lHy: -46, aa: 70 });
  P.flKnee = b({ jy: 0, drop: 16, lean: 8, tip: 20, ff: 11, fb: -14, rHx: 8, rHy: -16, lHx: 12, lHy: -14, ax: -16, ay: -57, aa: 84 });
  P.flFloat = b({ jy: 60, drop: 2, lean: 16, tip: 30, ff: 2, fb: -14, ffy: 14, fby: 22, rHx: 10, rHy: -14, lHx: 16, lHy: -16, ax: -16, ay: 2, aa: 84 });
  return P;
})();
edgArt('anchorman', ANC_POSES, (p, st) => {
  const ch = castRamps(ANCK), R = ANCK.R, G = clbRig(ANCK, p); prBegin(-70, -112, 70, 26);
  clbBody(ANCK, p, R, G, ch, { arm: 'red', armF: 'red', hand: 'skin', handF: 'skin', leg: 'cloth', legF: 'clothF', boot: 'wood', thick: 1.15,
    back() { if (p.on > 0.5) { edgAnchor({ x: p.ax, y: p.ay }, p.aa, p.as, R); clbChain(clbSmooth(clbP([[p.ax, p.ay - 6], [p.ax - 13, p.ay - 8], [p.ax - 19, p.ay + 14], [p.ax - 18, p.ay + 36 + p.sw], [p.ax - 24, Math.min(p.jy - 2, p.ay + 45)]]), 7), R.chain, 0.75); } } });
}, {
  hitY: 34, rim: '#fff0c0', art: { tall: 82, hitY: 34, face: { x: 2, y: -58 }, mass: 1.2 },
  // He sways up there like somebody on a boat, shifting from one arm of it to the other; now and then he looks up at the sky and holds on to his hat
  live(p, q, still) { const s = Math.sin(q * 1.2); p.lean += 4 * s; p.aa += 2.4 * s; p.ax += 0.8 * s; p.rHy += 3 * Math.sin(q * 1.2 + 1); p.lHy += 3 * Math.sin(q * 1.2 + 2.4); p.tip += 3 * Math.sin(q * 0.7); p.drop += 0.8 + 0.8 * Math.sin(q * 2.4); const h = castBump(q % 9, 4.6, 7, 0.4, 0.4) * still; p.tip -= 26 * h; p.rHx = lerp(p.rHx, 1, h); p.rHy = lerp(p.rHy, -55, h); p.jy += 4 * h; },
  state(v, p, t, a, w) { const u = castAt({ x: p.ax, y: p.ay }, p.aa); v.ancRing = w({ x: p.ax, y: p.ay - 4 }); v.ancHand = w(clbRig(ANCK, p).hand); clbTrail(v, t, w(u(20 * p.as)), w(u(38 * p.as))); if (p.on < 0.5) v.clbTr.length = 0; },
});
NUM_STYLE.anchorman = { slant: 0.06, line: '#0a1a20', drop: '#4a2408', fill: ['#ffffff', '#ffe890', '#f0a830', '#a86010', '#4a2408'] };

// ---------------------------------------------------------------- effects
// the anchor on its own, painted once for each tenth of a turn
const ANC_ST = {};
function ancOut(q, x, y, an, s = 1) { const A = Math.round(an / 12) * 12; clbStamp(q, ANC_ST[A] || (ANC_ST[A] = {}), 'a' + A, [-44, -44, 44, 44], () => edgAnchor(castAt({ x: 0, y: 0 }, A)(-18), A, 1, EDG_RAMP), x, y, { rim: '#fff0c0' }); }
const EDG_RAMP = (() => { const o = {}; for (const k in EDG_R) o[k] = clbRamp(EDG_R[k]); o.wood = clbRamp(['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48']); return o; })();
const ancChain = (q, st, A, B, sag, n = 12) => clbLine(q, st, clbHang(A, B, sag, n), P => clbChain(P, CLB_CHAIN, 0.75), '#d8dcec');
ART.anchorman.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, at } = X; if (!av) return; const id = a.id, B = a.blows;
  if (id === 'ancDrop') { at('v', T0 + 0.34, T => { play('edgWind', T); play('edgChain', T, { n: 5 }); Fx.dust({ x: u.x, y: u.y, dir: -dir, n: 8, t0: T }); }); edgStreak(X, 0, 0.2, 0.34, EDG_IRON); X.pre(0, 0.22, 'f', (b, T) => play('edgWind', T, { dur: 0.24, k: 1.4 })); edgLand(X, 0, { snd: 'ancCrash', amp: 6.5, any: (b, x, y, o, v) => { Fx.kind('edgLumps', { x: v.u.x - dir * 6, y: v.u.y, n: 14, t0: b.L, life: 0.9, seed: 4 }); if (o) { play('ancCrash', b.L); shake(b.L, 5); } } }); }
  if (id === 'ancWeight') { at('u', T0 + 0.42, T => { play('edgTap', T); play('edgChain', T, { n: 4 }); }); for (const [s, k] of [[1.0, 0.8], [1.42, 0.65]]) at('r' + s, T0 + s, T => play('ancCreak', T, { k })); edgStreak(X, 0, 0.24, 0.3, EDG_IRON); edgLand(X, 0, { snd: 'ancCrash', amp: 6, any: (b, x, y, o, v) => { Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 12, t0: b.L, life: 0.85, seed: 6 }); if (o) play('ancCrash', b.L); } }); }
  if (id === 'ancHaul') {
    at('w', T0 + 0.36, T => { play('edgSwish', T, { k: 0.8 }); play('edgChain', T, { n: 5 }); });
    X.pre(0, 0.26, 'c', (b, T, v) => { const st = {}, L1 = B[1], h = v; edgDo(T, (L1 ? L1.L : b.L) - T + 0.5, (q, uu, dt, tt) => { const H = av.ancHand; if (!H || !h) return; const k = clamp((tt - T) / (b.L - T), 0, 1), F = { x: h.x, y: h.y + (h.lift || 0) - 6 }, E = { x: lerp(H.x, F.x, k), y: lerp(H.y, F.y, k) - 26 * Math.sin(k * Math.PI) }, cut = !a.blows[1] && tt > b.L, g = cut ? (tt - b.L) * 3 : 0; if (g > 1) return; if (cut) { E.x = lerp(E.x, H.x, g); E.y = lerp(E.y, u.y, g); } ancChain(q, st, H, E, k < 1 ? 8 : a.blows[1] && tt > a.blows[1].L - 0.16 ? -1 : 9 * (1 - clamp((tt - b.L) / 0.4, 0, 1)) + 1); if (k >= 1 && !cut) for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; A1FX.ln(q, F.x + Math.cos(an) * 9, F.y + Math.sin(an) * 3.4, F.x + Math.cos(an + 0.3) * 9, F.y + Math.sin(an + 0.3) * 3.4, EDG_IRON[1 + (i & 1)], 1, 2); } }); play('edgSwish', T, { k: 1.2 }); });
    X.hit(0, (b, x, y, o) => { if (!o) { play('edgChain', b.L, { n: 9, k: 1.2 }); shake(b.L, 1.6); } });
    X.pre(1, 0.16, 'h', (b, T) => play('edgChain', T, { n: 5, k: 0.8 })); edgLand(X, 1, { snd: 'ancCrash', amp: 6, any: (b, x, y, o, v) => { Fx.kind('edgLumps', { x: v.u.x, y: v.u.pulY || v.u.y, n: 13, t0: b.L + 0.05, life: 0.9, seed: 8 }); } });
  }
  if (id === 'ancSweep') {
    at('t', T0 + 0.5, T => { play('edgChain', T, { n: 9 }); play('edgTap', T, { k: 0.6 }); const st = {}, L1 = B[B.length - 1].L, F = b => { const h = b.tgt || a.target; return { x: h.x - dir * 2, y: h.y - 14 }; }, K = [[T, { x: u.x - dir * 34, y: u.y + 4 }]];
      // out to each one, up off them, back over his head, round behind him and out again
      B.forEach((b, i) => { const p = F(b), n = B[i + 1]; K.push([b.L, p]); if (n) { const d = n.L - b.L; K.push([b.L + d * 0.36, { x: lerp(p.x, u.x, 0.5), y: Math.min(p.y, u.y) - 92 }], [b.L + d * 0.66, { x: u.x - dir * 48, y: u.y - 44 }]); } }); { const p = F(B[B.length - 1]); K.push([L1 + 0.24, { x: lerp(p.x, u.x, 0.5), y: Math.min(p.y, u.y) - 70 }], [L1 + 0.46, { x: u.x - dir * 10, y: u.y }]); }
      const P = s => edgPath(K, s);
      edgDo(T, L1 + 0.46 - T, (q, uu, dt, tt) => { if (a.done && a.bi < B.length) return; const p = P(tt), H = av.ancHand || { x: u.x, y: u.y - 30 }, an = Math.atan2(p.y - H.y, p.x - H.x) / D2R, go = Math.hypot(p.x - P(tt - 0.02).x, p.y - P(tt - 0.02).y); if (go > 4) for (let i = 1; i < 10; i++) { const m = P(tt - i * 0.014), n = P(tt - (i + 1) * 0.014), k = 1 - i / 10; for (const s of [-9, 0, 9]) A1FX.ln(q, m.x, m.y + s, n.x, n.y + s, EDG_IRON[k > 0.6 ? 0 : k > 0.3 ? 1 : 2], k, s ? 1 : 2); } ancChain(q, st, H, p, tt > B[0].L - 0.4 ? 3 : 12, 18); ancOut(q, p.x, p.y, an); }); });
    B.forEach((b, i) => { X.pre(i, 0.3, 'g', (q, T) => { play('edgWind', T, { dur: 0.34, k: 1.2 }); play('edgChain', T, { n: 5, k: 0.9 + i * 0.1 }); }); edgLand(X, i, { snd: 'edgIron', snO: { k: 0.8 + i * 0.08 }, amp: 3.8, spray: EDG_IRON, up: -8 }); });
  }
};
{ const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments), v = e.unit && this.of(e.unit);
  if (e.type === 'ancPin' && v) { const h = this.of(e.hero), st = {}; Sfx.play('edgChain', 0.04, { n: 9 }); if (h) edgDo(e.t, 1.1, (q, u) => { const k = easeOut(clamp(u / 0.4, 0, 1)), o = clamp((u - 0.7) / 0.3, 0, 1); for (let s = 0; s < 2; s++) { const R = lerp(34, 13, k), y = h.u.pulY - 4 - s * 8 * k; for (let i = 0; i < 26; i++) { if (hash2(i, s, 4) < o) continue; const a = i / 26 * TAU + k * 4 * (s ? -1 : 1); const X = Math.round(h.x + Math.cos(a) * R), Y = Math.round(y + Math.sin(a) * R * 0.32), F = Math.sin(a) > 0, w = i % 2 ? 2 : 4; q.fillStyle = '#08080d'; q.fillRect(X - 1, Y - 1, w + 2, 5); q.fillStyle = F ? '#3c4152' : '#23262f'; q.fillRect(X, Y, w, 3); q.fillStyle = F ? '#7a8192' : '#3c4152'; q.fillRect(X, Y, w, 1); if (w > 2) { q.fillStyle = '#08080d'; q.fillRect(X + 1, Y + 1, 2, 1); } } } }); }
  if (e.type === 'ancMiss' && v) Sfx.play('edgChain', 0, { n: 6, k: 1.4 }); return r; }; }
ARRIVE.anchorman = { len: 2.5, keys: [[0, 'arRide', 0], [0.9, 'arRide', 0], [1.0, 'anDownF', 0.08, 'out'], [1.5, 'anDownF', 0], [1.9, 'anLean', 0.34], [2.46, 'idle', 0.4]], at(v, s) { const k = clamp(s / 0.92, 0, 1); return { dx: 0, dy: -Math.round(300 * (1 - k * k)) }; },
  cues: [[0.2, () => Sfx.play('edgWind', 0, { dur: 0.7, k: 1.4 })], [0.92, (V, v, t) => { Sfx.play('ancCrash'); V.shake = { t0: t, amp: 7, dir: 0, len: 0.34 }; Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 16, w: 50, sp: 240, t0: t, life: 1, seed: 3 }); Fx.kind('krFloorRing', { x: v.u.x, y: v.u.y, r: 38, t0: t, life: 0.5, floor: true, seed: 2 }); }], [1.6, () => Sfx.play('ancCreak')]] };
// his fall: he lets go of it, and there's nothing holding him down any more
FALL.anchorman = { len: 3.4, lie: 0, keys: [[0, 'flHit', 0.1, 'out'], [0.3, 'flHit', 0], [0.7, 'flKnee', 0.34, 'in'], [1.3, 'flKnee', 0], [2.2, 'flFloat', 0.9], [3.4, 'flFloat', 0]], at: null,
  cues: [[0.66, (V, v, t) => { Sfx.play('edgHeavy'); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 8, y: v.u.y, dir: s, n: 6, t0: t }); }], [1.3, () => Sfx.play('pulUp')], [1.4, (V, v, t) => Fx.kind('pulGo', { x: v.u.x, y: v.u.y, w: 26, t0: t, life: 1.2 })]] };
Object.assign(SOUNDS, {
  ancCrash(S, t) { S.ring(t, { f: 196, dur: 1.3, gain: 0.2, parts: [1, 2.76, 5.4] }); S.thump(t, { f0: 130, f1: 30, dur: 0.36, gain: 0.66 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 2200, f1: 260, q: 0.6, gain: 0.34, attack: 0.003 }); for (let i = 0; i < 7; i++) S.burst(t + 0.1 + i * 0.05 * Math.random() * 1.4, { dur: 0.014, f: 800 + 900 * Math.random(), q: 2, gain: 0.1 }); },
  ancCreak(S, t, o = {}) { const k = o.k || 1; for (let i = 0; i < 9; i++) S.burst(t + i * 0.028 * (1 + 0.08 * i), { dur: 0.016, f: (300 + i * 22) * k, q: 8, gain: 0.15 }); },
});
