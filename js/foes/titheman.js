'use strict';
// THE TITHE MAN, drawn: his body, effects, sounds, entrance and fall (moves: titheman-moves.js). The look picked 2026-12-19 (C, the Balance:
// docs/look/foes/area3act2/6-tithe-man.png): a tall red hood, a gold mask, and the scales across his shoulders. What he has taken burns in the pans.
//
// Pose channels over cast.js's (x+ toward the party):
//   bt how the beam tips (plus: the near pan low)   bw half its length (less than nothing: turned right round)   bd how far the pans hang
//   by the beam over his shoulders   pn pf  the near and the far pan's share: 0 it's gone out on its cords

const TTHK = clbPerson({ cloth: ['#1c0810', '#541424', '#8c2838', '#cc6460'], red: ['#4e3208', '#a0701c', '#e8b83c', '#fff0a8'], skin: CLB_PALE, dims: { hip: 23, sh: 12.4, thigh: 10.4, shin: 11, headUp: 30, arm: 11, step: 13, lift: 5 }, pal: { k: '#1c0810', K: '#541424', L: '#8c2838', M: '#cc6460', o: '#08040a' }, ramps: EDG_R });
TTHK.head = clbHead(['............M...........', '..........kLMk..........', '.........kKLMLk.........', '........kKLLMLLk........', '.......kKLLMLLLLk.......', '......kKLLMLLLLLLk......', '......kKLLkkkkkkkk......', '.....kKLLkrRRQQRRRr.....', '.....kKLLkRRRQQQRRRr....', '.....kKLLkRooRRRooRr....', '.....kKLLkRRooRooRRr....', '.....kKLLkrRRRQRRRRr....', '.....kKLLkrRRRQRRRr.....', '.....kKLLLkrRRRRRRr.....', '......kKLLkrrRRRRr......', '......kKLLLkkrrrk.......', '.......kKLLLLkk.........']);
TTHK.torso = clbTorso(CLB_TM);
const TTH_POSES = (function () {
  const b = edgPoser(Object.assign({}, CAST_BASE, EDG_STAND, { ff: 5, fb: -5, rHx: -15, rHy: -38, lHx: 16, lHy: -39, bt: 5, bw: 33, bd: 24, by: -3 })), P = { idle: b({}) }; P.home = P.idle;
  P.ttPoint = b({ ff: 9, lean: 4, tip: 6, rHx: 24, rHy: -38, lHx: 14, lHy: -34, bt: 9 });
  P.ttLoad = b({ ff: 8, fb: -10, drop: 3, lean: -6, tip: -2, rHx: -10, rHy: -34, lHx: 17, lHy: -42, bt: -14 });
  P.ttFlick = b({ ff: 14, fb: -10, drop: 5, lean: 8, tip: 8, rHx: 22, rHy: -32, lHx: 18, lHy: -32, bt: 22 });
  P.ttLoadB = b({ rHy: -40, lHy: -46, bt: -20, lean: -4 }, P.ttLoad); P.ttFlickB = b({ rHx: 25, rHy: -38, bt: 26, drop: 6, tip: 12 }, P.ttFlick);
  P.ttCount = b({ lean: 2, tip: 26, rHx: 6, rHy: -24, lHx: 20, lHy: -26, bt: 14 });
  P.ttLow = b({ adv: 0.4, ff: 12, fb: -11, drop: 6, lean: 8, tip: 4, rHx: -13, rHy: -34, lHx: 17, lHy: -32, bt: 10, bd: 20 });
  P.ttWind = b({ adv: 0.94, ff: 9, fb: -13, drop: 7, lean: -9, tip: 2, rHx: -17, rHy: -26, lHx: 10, lHy: -38, bt: -16, bd: 15, bw: 30 });
  P.ttRound = b({ adv: 1, ff: 15, fb: -11, drop: 7, lean: 8, tip: 6, rHx: -10, rHy: -34, lHx: 23, lHy: -32, bt: -4, bd: 9, bw: 46 });
  P.ttRoundF = b({ lean: 11, bt: 4, bd: 12, bw: 42 }, P.ttRound);
  P.ttTurn = b({ adv: 1, ff: 6, fb: -7, drop: 5, lean: 2, tip: 0, rHx: 8, rHy: -38, lHx: -8, lHy: -38, bt: 0, bd: 12, bw: 4 });
  P.ttRoundB = b({ adv: 1, ff: 16, fb: -12, drop: 9, lean: 10, tip: 10, rHx: 22, rHy: -30, lHx: -10, lHy: -36, bt: 3, bd: 8, bw: -47 });
  P.ttRoundBF = b({ lean: 12, drop: 10, bt: -4, bd: 14, bw: -42 }, P.ttRoundB);
  P.ttBack = b({ adv: 0.2, ff: 8, lean: -2, drop: 3, bt: 0, bw: 33 });
  P.ttTip = b({ ff: 10, lean: 2, tip: 10, rHx: 15, rHy: -33, lHx: 19, lHy: -36, bt: 12 });
  P.ttTipB = b({ rHx: 18, rHy: -36, tip: 4, bt: 4 }, P.ttTip);
  P.ttThumb = b({ ff: 13, drop: 3, lean: 7, tip: 2, rHx: 25, rHy: -46, lHx: 18, lHy: -34, bt: -6 }); P.ttThumbB = b({ rHy: -40, lean: 9, bt: -10 }, P.ttThumb);
  P.ttShrug = b({ lean: -4, tip: -10, rHx: -18, rHy: -44, lHx: 19, lHy: -45, bt: 0, drop: 1 });
  P.ttHigh = b({ adv: 0.96, ff: 8, fb: -10, drop: 1, lean: -10, tip: -10, rHx: -8, rHy: -52, lHx: 6, lHy: -55, bt: -58, by: -8, bd: 14, bw: 36 });
  P.ttHighB = b({ lean: -14, bt: -70, drop: 4 }, P.ttHigh);
  P.ttStamp = b({ adv: 1, ff: 17, fb: -13, drop: 10, lean: 14, tip: 14, rHx: 14, rHy: -30, lHx: 22, lHy: -30, bt: 6, by: -2, bd: 5, bw: 40 });
  P.guard = b({ ff: 6, fb: -9, drop: 4, lean: -6, tip: 2, rHx: 8, rHy: -40, lHx: 14, lHy: -38, bt: -6 });
  P.daze = b({ ff: 8, fb: -9, drop: 8, lean: 9, tip: 30, rHx: 4, rHy: -16, lHx: 12, lHy: -18, bt: 24, by: 2 });
  P.arWalk = b({ ff: 9, fb: -9, lean: 3, bt: 2 }); P.arWalk2 = b({ ff: -7, fb: 8, lean: 3, bt: -2, drop: 2 }, P.arWalk);
  P.flHit = b({ lean: -14, tip: -22, rHx: -18, rHy: -46, lHx: 14, lHy: -50, bt: -28, drop: 1 });
  P.flKnee = b({ drop: 17, ff: 10, fb: -14, lean: 6, tip: 18, rHx: 10, rHy: -14, lHx: 15, lHy: -14, bt: 12, by: 8 });
  P.flBow = b({ drop: 19, ff: 10, fb: -15, lean: 26, tip: 52, rHx: 20, rHy: -5, lHx: 24, lHy: -5, bt: 20, by: 16, bd: 8 });
  return P;
})();
const tthBeam = (p, G) => ({ x: 1 + G.lean, y: G.sR.y + p.by });
edgArt('titheman', TTH_POSES, (p, st, d) => {
  const ch = castRamps(TTHK), R = TTHK.R, G = clbRig(TTHK, p), n = d.n || 0, h = tthBeam(p, G); prBegin(-66, -118, 70, 16); const sc = p.bw < 0 ? -1 : 1, L = [n >> 1, p.tthOut ? -1 : n - (n >> 1)];
  const scales = () => edgScale(h, p.bt, p.bw || 1, p.bd, R, sc > 0 ? L : [L[1], L[0]], p.sw, 9);
  clbBody(TTHK, p, R, G, ch, { arm: 'cloth', armF: 'clothF', hand: 'chalk', handF: 'chalk', leg: 'cloth', legF: 'clothF', boot: 'iron', sleeve: 1, back() { if (p.drop < 8.5 || p.lean < 9) scales(); },
    mid() { const b = { x: 0, y: G.hipY }; prPart(); prPoly([clbOff(b, -7, -3), clbOff(b, 6, -3), { x: G.front.F.x + 5 + p.sw * 0.4, y: -1 }, { x: G.back.F.x - 6 + p.sw * 0.6, y: -1 }], R.cloth, 0.95); for (const [a, c, t] of [[-3, -5, 'd'], [0, 1, 'l'], [3, 5, 'd']]) edgFold(clbOff(b, a, 0), { x: c + (c > 0 ? G.front.F.x : G.back.F.x) * 0.4 + p.sw * 0.4, y: -2 }, R.cloth[t]); prPart(); prPoly([clbOff(b, -2 + G.lean * 0.5, -20), clbOff(b, 3 + G.lean * 0.5, -20), clbOff(b, 4.6, 12), clbOff(b, 1, 16), clbOff(b, -3, 12)], R.gild, 0.8); for (let k = -17; k < 12; k += 5) prLine(clbOff(b, -2, k), clbOff(b, 4, k), R.gild.d, true); },
    front() { if (!(p.drop < 8.5 || p.lean < 9)) scales(); } });
}, {
  hitY: 34, rim: '#ffe8b0', art: { tall: 86, hitY: 34, hitX: 8, face: { x: 2, y: -54 } },
  // He's always weighing: a little more on one side, then on the other, and the mask follows whichever pan is lower. Now and then he leans in to count
  live(p, q, still) { const s = Math.sin(q * 1.1); p.bt += 8 * s; p.tip += 4 * Math.sin(q * 1.1 - 0.5); p.rHy += 2.4 * s; p.lHy -= 2.4 * s; p.drop += 0.6 + 0.6 * Math.sin(q * 2.2); const k = castBump(q % 8, 4.2, 6.8, 0.5, 0.5) * still; p.tip += 18 * k; p.lean += 4 * k; p.lHx = lerp(p.lHx, 24 + 2 * Math.sin(q * 9), k); p.lHy = lerp(p.lHy, -24, k); p.bt += 6 * k; },
  state(v, p, t, a, w) { const G = clbRig(TTHK, p), h = tthBeam(p, G), u = castAt(h, p.bt), e = u(Math.abs(p.bw)); v.tthPan = w({ x: e.x, y: e.y + p.bd }); const f = u(-Math.abs(p.bw)); v.tthPanF = w({ x: f.x, y: f.y + p.bd }); v.tthEnd = w(e); p.tthOut = t < (v.tthOutT || 0) && t > v.tthOutT - 0.46 ? 1 : 0; clbTrail(v, t, w({ x: e.x, y: e.y + p.bd - 7 }), w({ x: e.x, y: e.y + p.bd + 3 })); },
});

{ const A = ART.titheman, d0 = A.draw, s0 = A.state; A.state = function (v, p) { p.tthN = Math.min(10, (v.u.tthC || 0) + 0); return s0.apply(this, arguments); }; A.draw = (p, st, d) => d0(p, st, Object.assign({}, d, { n: p.tthN || 0 })); }
NUM_STYLE.titheman = { slant: 0, line: '#1c0810', drop: '#4e3208', fill: ['#ffffff', '#fff0a8', '#e8b83c', '#a0701c', '#4e3208'] };

// ---------------------------------------------------------------- effects
const TTH_G = ['#ffffff', '#fff0a8', '#e8b83c', '#a0701c', '#4e3208'], TTH_E = ['#fff2b8', '#ffc450', '#f07818', '#a83408'];
const tthPan = (q, st, x, y, r, ember) => clbStamp(q, st, 'p' + r + (ember ? 1 : 0), [-r - 4, -12, r + 4, r + 4], () => { if (ember) clbEmber({ x: 0, y: -3 }, 3); prPart(); prPoly([{ x: -r - 1, y: -0.5 }, { x: r + 1, y: -0.5 }, { x: r * 0.5, y: r * 0.6 }, { x: -r * 0.5, y: r * 0.6 }], EDG_RAMP.gild, 0.95); prLine({ x: -r, y: -0.5 }, { x: r, y: -0.5 }, EDG_RAMP.gild.h, true); }, x, y, { rim: '#ffe8b0' });
// an ember on its way from A to wherever `to` says (a function)
FX_KINDS.tthCoin = (q, e, u) => { const P = k => { const B = e.to(), s = smooth(k); return { x: lerp(e.A.x, B.x, s), y: lerp(e.A.y, B.y, s) - (e.h || 26) * Math.sin(Math.PI * k) }; }; for (let i = 9; i >= 0; i--) { const k = u - i * 0.03; if (k < 0) continue; const p = P(k), r = Math.max(0, 3 - i * 0.36); for (let j = -r; j <= r; j++) { const c = Math.sqrt(Math.max(0, r * r - j * j)); A1FX.ln(q, p.x - c, p.y + j, p.x + c, p.y + j, TTH_E[i > 5 ? 3 : i > 2 ? 2 : Math.abs(j) < 1 && !i ? 0 : 1], 1, 1); } } };
ART.titheman.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, at } = X; if (!av) return; const id = a.id, B = a.blows;
  if (id === 'tthPay') { at('p', T0 + 0.2, T => play('tthTick', T)); B.forEach((b, i) => X.pre(i, 0.18, 'o', (q0, T, v) => { const st = {}, s1 = {}, G = b.L; av.tthOutT = G + 0.2; play('edgSwish', T, { k: 1.4 + i * 0.1, dur: 0.16 }); play('tthTick', T, { k: 1 + i * 0.12 }); edgDo(T, G - T + 0.2, (q, uu, dt, tt) => { const E = av.tthEnd; if (!E || !v) return; const k = tt < G ? easeIn(clamp((tt - T) / (G - T), 0, 1)) : 1 - smooth(clamp((tt - G - 0.07) / 0.13, 0, 1)), F = { x: v.u.x + dir * -2, y: v.u.y - 24 }, p = { x: lerp(E.x, F.x, k), y: lerp(E.y + 24, F.y, k) + 12 * Math.sin(k * Math.PI) * (i % 2 ? -1 : 1) }, c = 6 * (1 - k); for (const s of [-5, 0, 5]) A1FX.ln(q, E.x, E.y, p.x + s, p.y, TTH_G[s ? 3 : 2], 1, 1); if (tt < G) for (let j = 1; j < 7; j++) { const z = Math.max(0, k - j * 0.05), x = lerp(E.x, F.x, z), y = lerp(E.y + 24, F.y, z) + 12 * Math.sin(z * Math.PI) * (i % 2 ? -1 : 1); A1FX.ln(q, x - 7, y, x + 7, y, TTH_G[j < 3 ? 1 : 2], 1 - j * 0.13, 2); } tthPan(q, b.grade && b.grade !== 'clean' && b.grade !== 'good' && tt > G ? s1 : st, p.x, p.y + c * 0, 8, b.grade && b.grade !== 'clean' && b.grade !== 'good' && tt > G); }); })); B.forEach((b, i) => edgLand(X, i, { snd: 'tthDing', snO: { k: 1 + i * 0.12 }, amp: 1.6, spray: TTH_G })); }
  if (id === 'tthWeigh') { at('w', T0 + 0.5, T => play('edgChain', T, { n: 5, k: 1.3 })); B.forEach((b, i) => { X.pre(i, 0.2, 's', (q, T) => play('edgSwish', T, { k: 0.8 })); edgStreak(X, i, 0.18, 0.34, TTH_G, { wide: 1 }); edgLand(X, i, { snd: 'tthClang', snO: { k: 1 - i * 0.14 }, spray: TTH_G, amp: 3 + i + 0.3 * (u.tthC || 0) }); }); }
  if (id === 'tthShort') B.forEach((b, i) => { X.pre(i, 0.3, 'c', (q, T, v) => { const A = av.tthPan; if (!A || !v) return; play('tthFlip', T, { k: 1 + i * 0.1 }); const C = { x: v.u.x, y: v.u.y - 26 }; Fx.kind('tthCoin', { A: { x: A.x, y: A.y - 4 }, to: () => C, h: 46, t0: T, life: 0.3 }); }); edgLand(X, i, { snd: 'tthBurst', amp: 2.6, spray: TTH_E, then: (b, x, y, v) => Fx.kind('tthPop', { x: v.u.x, y: v.u.y - 24, fy: v.u.y, t0: b.L, life: 0.55, seed: i + 3 }) }); });
  if (id === 'tthReceipt') { at('u', T0 + 0.5, T => { play('edgChain', T, { n: 5, k: 1.2 }); play('edgWind', T, { dur: 0.4 }); }); edgStreak(X, 0, 0.13, 0.3, TTH_G, { wide: 1 }); X.pre(0, 0.14, 's', (b, T) => play('edgSwish', T, { k: 0.7, dur: 0.16 })); edgLand(X, 0, { snd: 'tthStamp', amp: 5, spray: TTH_G, then: (b, x, y, v) => Fx.kind('tthSeal', { x: v.u.x, y: v.u.y, t0: b.L, life: 1.1, floor: true }) }); }
};
// the ember goes off: a short ball of fire that breaks into flakes
FX_KINDS.tthPop = (q, e, u, dt) => { if (u < 0.5) { const k = u / 0.5, r = 5 + 13 * easeOut(k); for (let y = -r; y <= r; y++) { const c = Math.sqrt(r * r - y * y); for (let x = -c; x <= c; x += 2) { const d = Math.hypot(x, y) / r, n = hash2(Math.round(x), Math.round(y), e.seed); if (d < k * 1.1 - n * 0.3) continue; q.fillStyle = TTH_E[d + n * 0.4 + k * 0.5 > 1.1 ? 3 : d + n * 0.3 + k * 0.4 > 0.8 ? 2 : d > 0.4 ? 1 : 0]; q.fillRect(Math.round(e.x + x), Math.round(e.y + y), 2, 1); } } } for (let i = 0; i < 16; i++) { const H = j => hash2(i, j, e.seed), f = A1FX.fly(e.x, e.y, (H(1) - 0.5) * 220, 20 + 120 * H(2), 380, dt, e.fy); if (u > 0.5 + 0.5 * H(3)) continue; A1FX.px(q, f.x, f.y, TTH_E[H(4) > 0.5 ? 1 : 2]); A1FX.px(q, f.x + 1, f.y, TTH_E[2]); } };
// his mark, stamped on the floor: two pans and a beam in a ring
FX_KINDS.tthSeal = (q, e, u) => { const o = clamp((u - 0.6) / 0.4, 0, 1), r = 30, f = 0.36, d = (x0, y0, x1, y1, c) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); if (hash2(Math.round(x), Math.round(y), 3) < o) continue; q.fillStyle = c; q.fillRect(Math.round(e.x + x), Math.round(e.y + y * f), 2, 1); } }; const c = TTH_G[u < 0.12 ? 0 : u < 0.3 ? 1 : 3]; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, b = (i + 1) / 40 * TAU; d(Math.cos(a) * r, Math.sin(a) * r, Math.cos(b) * r, Math.sin(b) * r, c); } d(-18, -10, 18, -6, c); d(0, -14, 0, 16, c); for (const s of [-18, 18]) { d(s, -8, s - 6, 6, c); d(s, -8, s + 6, 6, c); d(s - 7, 6, s + 7, 6, c); } };
{ const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments), v = e.unit && this.of(e.unit); if (!v) return r;
  if (e.type === 'tthTook') { const h = this.of(e.hero); Sfx.play('tthTake'); if (h) Fx.kind('tthCoin', { A: { x: h.u.x, y: h.u.y - 26 }, to: () => v.tthPan || { x: v.u.x, y: v.u.y - 30 }, h: 18, t0: e.t, life: 0.4 }); }
  if (e.type === 'tthBack') { let i = 0; Sfx.play('tthSpill'); for (const { hero, n } of e.to) for (let k = 0; k < n; k++) { const h = this.of(hero); if (!h || !this.vis.includes(h)) continue; const j = i++; Fx.kind('tthCoin', { A: v.tthPan ? { x: v.tthPan.x - 6 * (j % 3), y: v.tthPan.y } : { x: v.u.x, y: v.u.y - 30 }, to: () => ({ x: h.u.x, y: h.u.y - 26 }), h: 30 + 12 * (j % 3), t0: e.t + 0.1 + j * 0.07, life: 0.5 }); Sfx.play('tthTick', 0.5 + j * 0.07, { k: 1.2 + j * 0.08 }); } } return r; }; }
ARRIVE.titheman = { len: 2.3, keys: [[0, 'arWalk', 0], ...Array.from({ length: 6 }, (_, i) => [(i + 1) * 0.22, i % 2 ? 'arWalk' : 'arWalk2', 0.22, 'lin']), [1.6, 'ttCount', 0.24], [1.9, 'ttCount', 0], [2.26, 'idle', 0.34]], at(v, s) { return { dx: Math.round(-View.dirOf(v.u) * 210 * (1 - clamp(s / 1.34, 0, 1))), dy: 0 }; }, cues: [...[0.2, 0.42, 0.64, 0.86, 1.08, 1.3].map((s, i) => [s, () => { Sfx.play('edgStep'); if (i % 2) Sfx.play('tthTick', 0.04, { k: 0.8 }); }]), [1.6, () => Sfx.play('tthDing')]] };
FALL.titheman = { len: 2.9, lie: 0.2, keys: [[0, 'flHit', 0.1, 'out'], [0.36, 'flHit', 0], [0.74, 'flKnee', 0.34, 'in'], [1.3, 'flKnee', 0], [1.66, 'flBow', 0.32, 'in'], [2.9, 'flBow', 0]], cues: [[0.72, (V, v, t) => { Sfx.play('edgHeavy', 0, { k: 1.2 }); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 8, y: v.u.y, dir: s, n: 6, t0: t }); }], [1.62, (V, v, t) => { Sfx.play('tthSpill'); Sfx.play('tthClang'); Fx.kind('edgLumps', { x: v.u.x + 16 * View.dirOf(v.u), y: v.u.y, n: 12, t0: t, life: 0.9, seed: 4, T: TTH_G }); }]] };
Object.assign(SOUNDS, {
  tthTick(S, t, o = {}) { const k = o.k || 1; S.ring(t, { f: 1480 * k, dur: 0.22, gain: 0.07, parts: [1, 2.7] }); S.burst(t, { dur: 0.008, f: 4200, q: 3, gain: 0.1 }); },
  tthDing(S, t, o = {}) { const k = o.k || 1; S.ring(t, { f: 988 * k, dur: 0.6, gain: 0.12, parts: [1, 2.76, 5.4] }); S.burst(t, { dur: 0.014, f: 2600, q: 1.2, gain: 0.24 }); S.thump(t, { f0: 220, f1: 90, dur: 0.08, gain: 0.2 }); },
  tthTake(S, t) { for (const [i, f] of [880, 740, 587].entries()) S.ring(t + i * 0.06, { f, dur: 0.3, gain: 0.08, parts: [1, 2.01] }); S.noise(t, 0.2, { filter: 'bandpass', f0: 1800, f1: 700, q: 1.2, gain: 0.1, attack: 0.02 }); },
  tthFlip(S, t, o = {}) { const k = o.k || 1; S.ring(t, { f: 1760 * k, dur: 0.4, gain: 0.08, parts: [1, 2.7] }); S.swish(t, { dur: 0.28, f0: 700, fp: 2000, f1: 900, q: 1, gain: 0.12, peak: 0.5 }); },
  tthBurst(S, t) { S.thump(t, { f0: 190, f1: 48, dur: 0.18, gain: 0.46 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 2600, f1: 400, q: 0.6, gain: 0.3, attack: 0.003 }); for (let i = 0; i < 4; i++) S.burst(t + 0.05 + i * 0.04, { dur: 0.01, f: 2400, q: 3, gain: 0.07 }); },
  tthClang(S, t, o = {}) { const k = o.k || 1; S.ring(t, { f: 524 * k, dur: 0.9, gain: 0.17, parts: [1, 2.76, 5.4, 8.9] }); S.burst(t, { dur: 0.02, f: 2200, q: 0.9, gain: 0.34 }); S.thump(t, { f0: 180, f1: 54, dur: 0.14, gain: 0.4 }); },
  tthStamp(S, t) { S.thump(t, { f0: 150, f1: 38, dur: 0.24, gain: 0.6 }); S.ring(t, { f: 392, dur: 1, gain: 0.16, parts: [1, 2.76, 5.4] }); S.noise(t, 0.14, { filter: 'lowpass', f0: 2000, f1: 400, q: 0.6, gain: 0.28, attack: 0.003 }); },
  tthSpill(S, t) { for (let i = 0; i < 10; i++) S.ring(t + i * 0.045 * (1 + 0.3 * Math.random()), { f: 1200 + 1100 * Math.random(), dur: 0.2, gain: 0.05, parts: [1, 2.7] }); },
});
clbIcons(A => { A.tthHas = { pal: { a: '#fff0a8', b: '#e8b83c', c: '#a0701c', d: '#f07818' }, rows: ['...b...', 'aabbbba', 'c.....c', 'c.d...c', 'bddbccc', '.bb..c.', '.......'] }; });
