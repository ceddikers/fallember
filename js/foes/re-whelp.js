'use strict';
// AREAS 1 TO 3, AGAIN: the Ember Whelp (area 2, act 3; docs/plan/90-areas-1-to-3-again.md). Loaded last.
// A young dragon that's already strong and can manage neither its body nor its fire. It jumps too far, brakes with all four feet, and when it breathes it's pushed backwards. The
// fire doesn't come as a stream, it comes in gulps: wet lumps with black smoke on them, and black tar where they land. That isn't funny, it's dangerous: it doesn't know when to stop.
// Where its fire is can be read off its body: the glow starts in the belly, climbs through the chest into the neck, and only then does it come out. At rest the seams are dark.
// Moment: Ember Fall. It hangs over the field, small and round, its belly brighter and brighter, shuts its wings and drops.
const REWH_F = ['#170b0a', '#451209', '#90290d', '#de5d17', '#ffa535', '#ffe08a'], REWH_S = ['#0d0909', '#1d1615', '#322725', '#4c3d39', '#6b5952'], REWH_A = ['#1c1312', '#392825', '#5e4640', '#8a6c62', '#b8998b'];
const reWhMix = (T, v) => T[clamp(Math.round(v), 0, T.length - 1)];
for (const k of ['ewBite', 'ewClaw', 'ewFan', 'ewBreath', 'ewFall', 'ebBrand']) FOE_SHAPES[k] = () => {};

// ---------------------------------------------------------------- its body: the same animal, painted so that it can be read. A lit back of big plates, darker flanks, small scales on the legs, pale horns and claws
const REWH_KIT = { tilt: 0.5, light: { eye: '#ffc850', glow: '#ff7a24' }, pal: {
  back: [['#1b1211', '#33221d', '#533a30', '#785645', '#9f7760', '#c49b7f', '#e4c3a3'], 'body', 3],
  hide: [['#0c0808', '#191110', '#2b1d1a', '#422e28', '#5e443a', '#7f6050', '#a3816c'], 'body', 3],
  dark: [['#080606', '#110c0c', '#1d1413', '#2c1f1d', '#40302c', '#594541'], 'body', 3],
  belly: [['#1a110e', '#35241b', '#59402f', '#826147', '#ab8664', '#cfae88'], 'body', 3],
  horn: [['#352a22', '#655343', '#978064', '#c3aa84', '#e4d0a6', '#f8eccc'], 'bone', 6],
  claw: [['#2a221d', '#54473b', '#86735e', '#b8a285', '#dccaa8'], 'bone', 6],
  veil: [['#1f0809', '#3e100e', '#661b14', '#93301d', '#bf4c28', '#e27a3e'], 'veil', 1],
  hot: [['#90290d', '#de5d17', '#ffa535', '#ffd070', '#ffeeb0'], 'fire', 9],
} };
const REWH_P = ['#140d0c', '#281a17', '#46312a', '#6d4f41', '#9a745d', '#c69e80', '#e8caa9'].map(PK), REWH_E = REWH_F.map(PK);
// its plates: [x, y, half width, depth], rows from the back down, each lying over the next one behind it. In body units
const REWH_PL = (() => { const L = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const w = [2.9, 2.6, 2.2, 1.8][r]; L.push([9.6 - i * 4.1 - (r % 2) * 2, -22.6 + r * 3.05 + (hash2(i, r, 5) - 0.5) * 0.5, w, [3, 2.7, 2.3, 1.9][r], r, i]); } return L; })();
ART.whelp.draw = function (p, st, o = {}) {
  const R = ewRig(p, st), { S, T, B, H } = R; scStart(st, REWH_KIT, [-150, -240, 150, 18], Math.floor((p.beat || 0) * 12), p.yaw || 0); const M = scM(), P = scPoint(T, 0.5), PH = scHead(T, 0.5, R.N1, p.hyaw || 0), dir = (a, b) => M.norm(M.sub(b, a)), h = (i, j, s) => hash2(i, j, s);
  const heat = clamp(p.heat || 0, 0, 1.25), th = clamp(p.throat || 0, 0, 1), br = 1 + 0.035 * (p.breath || 0) + 0.1 * th, tick = Math.floor((p.beat || 0) * 8), pop = p.pop || 0;
  const claws = (L, d, n, m) => { const a = P(L.wr || L.hk, d), b = P(L.toe, d), f = dir(a, b); for (let i = 0; i < n; i++) GC.M.horn(M.add(P(L.toe, d + (i - (n - 1) / 2) * 1.4), f, -0.2), f, M.norm({ x: f.x, y: f.y, u: f.u - 0.8 }), 2.8 * S, 0.68 * S, m, 2, 1.4); };
  const fore = (L, d, far) => { const m = far ? 'dark' : 'hide'; M.mass(P(L.sc, d), P(L.sh, d), 5 * S, 4.3 * S, m); M.mass(P(L.sh, d), P(L.el, d), 3.9 * S, 2.9 * S, m); M.mass(P(L.el, d), P(L.wr, d), 2.9 * S, 2.3 * S, far ? 'dark' : 'back'); M.ball(P(L.wr, d), 2.4 * S, m); M.mass(P(L.wr, d), P(L.toe, d), 2.4 * S, 1.9 * S, m); claws(L, d, 3, far ? 'dark' : 'claw'); };
  const hind = (L, d, far) => { const m = far ? 'dark' : 'hide'; M.mass(P(L.hp, d), P(L.sf, d), 6.3 * S, 4 * S, m); M.mass(P(L.sf, d), P(L.hk, d), 3.2 * S, 2.3 * S, m); M.ball(P(L.hk, d), 2.2 * S, m); M.mass(P(L.hk, d), P(L.toe, d), 2.2 * S, 1.9 * S, m); claws(L, d, 3, far ? 'dark' : 'claw'); };
  hind(R.hF, -5, 1); fore(R.fF, -5.5, 1); hind(R.hN, 5); fore(R.fN, 5.5);
  // the barrel: a lit back laid over dark flanks, a paler belly
  M.ball(P(B(6, -16.6)), 7.1 * S * br, 'hide'); M.mass(P(B(4, -17)), P(B(-4, -17)), 6.6 * S * br, 6.1 * S, 'hide'); M.mass(P(B(-4, -17)), P(B(-10, -16.2)), 6.1 * S, 5.9 * S, 'hide'); M.ball(P(B(-10.5, -15.8)), 6.1 * S, 'hide');
  M.mass(P(B(9.5, -21.4), 0.6), P(B(0, -21.7), 0.6), 4.9 * S, 4.3 * S, 'back'); M.mass(P(B(0, -21.7), 0.6), P(B(-12, -19.6), 0.6), 4.3 * S, 3.9 * S, 'back'); M.mass(P(B(8, -12), 3), P(B(-7, -12), 3), 4 * S * br, 3.6 * S, 'belly');
  // the tail, thick at the root, and the spade at the end of it: a broad flat leaf, hot when it means to brand somebody
  const tl = R.tail, tR = [4.4, 3.9, 3.4, 2.9, 2.4, 1.9, 1.5, 1.25, 1.1]; for (let i = 0; i < tl.length - 1; i++) M.mass(P(tl[i], -0.5), P(tl[i + 1], -0.5), tR[i] * S, tR[i + 1] * S, i < 6 ? 'back' : 'hide');
  { const a = tl[7], b = tl[8], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, at = (f, w) => P({ x: b.x + ux * f - uy * w, y: b.y + uy * f + ux * w }, -0.5 + w * 0.3); M.poly([at(-1, 0), at(-0.6, 3), at(2, 3.4), at(6.8, 0), at(2, -3.4), at(-0.6, -3)], p.tipHot > 0.3 ? 'hot' : 'horn', { b: [0, 0.1, 0.14, 0.05, -0.08, -0.1], edge: 0.03 }); if (p.tipHot > 0.3) M.glow(at(2, 0), 12, 0.3 * p.tipHot, '#ff8a30'); }
  // the neck and the plated throat, the blunt head, brow and cheek; the jaw drops only when it's fire that comes
  M.mass(P(R.N0), P(R.N1), 4.8 * S, 4.4 * S, 'hide'); M.mass(P({ x: R.N0.x - 1.2, y: R.N0.y - 1.4 }, 0.6), P({ x: R.N1.x - 1.4, y: R.N1.y - 1.2 }, 0.6), 4 * S, 3.8 * S, 'back');
  M.mass(P(B(14, -15), 2.5), P({ x: lerp(R.N0.x, R.N1.x, 0.8) + 1.6, y: lerp(R.N0.y, R.N1.y, 0.8) + 2.6 }, 2.5), 3.9 * S * br, (3 + 1.1 * th) * S, 'belly');
  M.ball(PH(H(0.4, -1)), 6.9 * S, 'hide'); M.mass(PH(H(-1.6, -2.6), 0.4), PH(H(4, -2), 0.4), 5.3 * S, 4.2 * S, 'back'); M.mass(PH(H(3.4, 0.6)), PH(H(9.6, 1.5)), 4.7 * S, 3.4 * S, 'back'); M.ball(PH(H(10.2, 1.5)), 3.1 * S, 'back');
  for (const sd of [-1, 1]) M.mass(PH(H(-0.5, -5.4), sd * 2.8), PH(H(6.2, -3.5), sd * 2), 2.3 * S, 1.2 * S, 'back');
  const jo = clamp(((p.jaw || 0) - 0.12) * 1.15, 0, 1.25), ja = jo * 0.72, jaw = k => H(1.4 + Math.cos(ja) * 8.9 * k, 4.4 + Math.sin(ja) * 8.9 * k); M.mass(PH(jaw(0)), PH(jaw(0.55)), 2.9 * S, 2.1 * S, 'hide'); M.mass(PH(jaw(0.55)), PH(jaw(1)), 2.1 * S, 1.5 * S, 'hide');
  if (jo > 0.12) M.poly([H(3, 3.6), H(9.6, 3.8), jaw(0.95), jaw(0.15)].map(q => PH(q, -0.6)), th + heat > 0.9 ? 'hot' : 'dark', { self: true, b: [0.9, 0.5, 0.5, 0.9] });
  for (const sd of [-1, 1]) { const a = PH(H(-3, -5), sd * 3.4), b = PH(H(-8.5, -9), sd * 4.4), c = PH(H(-10.5, -3.5), sd * 4.4); GC.M.horn(a, dir(a, b), dir(a, c), 10.5 * S, 2.2 * S, sd < 0 ? 'claw' : 'horn', 4, 1.4); for (let i = 0; i < 3; i++) { const r0 = PH(H(-1.8 - i * 0.6, 1.4 + i * 1.4), sd * 4.4), r1 = PH(H(-5.6 - i * 0.6, 2 + i * 1.7), sd * 5); GC.M.horn(r0, dir(r0, r1), dir(r0, r1), (3 - i * 0.5) * S, 0.8 * S, 'claw', 2, 1.3); } }
  // blunt spines from the crown to the tail
  const upB = (x, y) => dir(P(B(x, y)), P(B(x, y - 1))), bk = (x, y) => dir(P(B(x, y)), P(B(x - 1, y)));
  for (let i = 0; i < 2; i++) { const q0 = { x: lerp(R.N0.x, R.N1.x, 0.3 + i * 0.4), y: lerp(R.N0.y, R.N1.y, 0.3 + i * 0.4) - 4.6 }; GC.M.horn(P(q0), M.norm({ x: 0.5, y: 0, u: 0.9 }), M.norm({ x: 1, y: 0, u: 0 }), 3 * S, 1.25 * S, 'horn', 2, 1.3); }
  for (let i = 0; i < 6; i++) { const x = 8 - i * 3.5, y = (x > 4 ? -25.4 : -24.8) + Math.abs(x + 2) * 0.06; GC.M.horn(P(B(x, y)), M.norm(M.add(upB(x, y), bk(x, y), 0.6)), bk(x, y), (3.2 - i * 0.2) * S, 1.25 * S, 'horn', 2, 1.3); }
  for (let i = 1; i < 7; i++) { const a = P(tl[i], -0.5), d = dir(a, P(tl[i + 1], -0.5)); GC.M.horn(M.add(a, { x: 0, y: 0, u: 1 }, tR[i] * S * 0.8), M.norm(M.add({ x: 0, y: 0, u: 1 }, d, 0.6)), d, (2.4 - i * 0.22) * S, 0.9 * S, 'horn', 2, 1.3); }
  // the wings: dark red skin, lighter where the light comes through it
  const wing = (W, side) => {
    const fo = clamp(p.fold || 0, 0, 1), d = side * lerp(12, 7.5, fo), dR = side * 5.5, mid = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), torn = (a, b, n, sd) => { const out = []; for (let k = 1; k < n; k++) { const t = k / n; out.push(mid(mid(a, b, t), W.W, Math.sin(Math.PI * t) * 0.2 + (h(k, sd, 3) < 0.35 ? 0.1 : 0))); } return out; }, lt = side < 0 ? -0.1 : 0;
    [[W.f[0], W.f[1]], [W.f[1], W.f[2]]].forEach(([a, b], i) => { const rim = torn(a, b, 4, side * 7 + i); M.poly([W.W, a, ...rim, b].map((q, k) => P(q, d + (k ? -0.6 : 0.6))), 'veil', { b: [-0.12 + lt, 0.12 + lt, ...rim.map((_, k) => (k % 2 ? 0.22 : 0.12) + lt), 0.1 + lt], edge: 0.02 }); });
    const rim = torn(W.f[2], W.root, 4, side * 7 + 5); M.poly([W.S, W.E, W.W, W.f[2], ...rim, W.root, W.flank].map((q, k) => P(q, k < 3 ? lerp(dR, d, k / 2) : k > 3 + rim.length ? dR : d - side * 1.2)), 'veil', { b: [-0.1 + lt, -0.08 + lt, -0.1 + lt, 0.1 + lt, ...rim.map((_, k) => (k % 2 ? 0.2 : 0.1) + lt), 0.02 + lt, -0.04 + lt], edge: 0.02 });
    M.mass(P(W.S, dR), P(W.E, lerp(dR, d, 0.5) + side), 2.4 * S, 1.8 * S, side < 0 ? 'hide' : 'back'); M.mass(P(W.E, lerp(dR, d, 0.5) + side), P(W.W, d + side), 1.8 * S, 1.3 * S, side < 0 ? 'hide' : 'back'); W.f.forEach(q => M.mass(P(W.W, d + side), P(q, d), 0.95 * S, 0.45 * S, 'claw')); GC.M.horn(P(W.W, d + side * 1.4), M.norm({ x: 0.3, y: 0, u: 0.9 }), M.norm({ x: 1, y: 0, u: 0 }), 2.8 * S, 0.8 * S, 'claw', 2, 1.4);
  };
  wing(R.wF, -1); wing(R.wN, 1); M.flush();
  // ---- the plates: each a dark lower edge with a lit one over it. Where its fire is, that edge is what glows: belly first, then the chest, then the neck
  for (const [x, y, w, dp, r, i] of REWH_PL) {
    const D = ewHide(x, y); if (D < 1.2) continue; const s = clamp((x + 14) / 26, 0, 1), hot = (heat - 0.4 - 0.34 * s) * 6.4 - (r === 0 ? 1.4 : 0) + (h(i, tick + r * 9, 83) - 0.5) * 0.9, E = [[-w, -dp * 0.15], [-w * 0.75, dp * 0.55], [-w * 0.2, dp * 0.98], [w * 0.45, dp * 0.8], [w * 0.9, dp * 0.1]], at = (a, b, k = 0.985) => { const X = x + a, Y = y + b; return P(B(X, Y), Math.max(0.5, ewHide(X, Y)) * S * k); };
    for (let k = 0; k < 4; k++) M.line(at(...E[k]), at(...E[k + 1]), hot > 0.6 ? REWH_E[clamp(Math.round(hot), 1, 5)] : REWH_P[r > 1 ? 0 : 1], 3, true);
    if (r < 3) for (let k = 0; k < 3; k++) M.line(at(E[k][0] * 0.7, E[k][1] * 0.72 - 0.75), at(E[k + 1][0] * 0.7, E[k + 1][1] * 0.72 - 0.75), REWH_P[(r ? 3 : 5) - (k === 2 ? 1 : 0)], 3, true);
    if (hot > 3 && (i + r) % 3 === 0) M.glow(at(0, dp * 0.6), 4 + 4 * heat, 0.1, '#ff7a2a');
  }
  // the neck's rings, the jaw's seam: the last places it gets to
  for (let i = 0; i < 4; i++) { const k = 0.05 + i * 0.27, q = (a, b) => P({ x: lerp(R.N0.x, R.N1.x, k) + a, y: lerp(R.N0.y, R.N1.y, k) + b }, 4.6 * S), bang = pop > 0 && pop < 1.9 ? clamp(1.4 - Math.abs(pop * 4 - i), 0, 1.4) * 4 : 0, v = Math.max((heat - 0.78 - 0.05 * i) * 7 + th * 3.2 - 0.4 * i + (h(i, tick, 85) - 0.5), bang); if (v > 0.6) { M.line(q(-2.4, -2.6), q(-0.4, 0.8), REWH_E[clamp(Math.round(v), 1, 5)], 4, true); M.line(q(-0.4, 0.8), q(2, 2.8), REWH_E[clamp(Math.round(v), 1, 5)], 4, true); if (bang > 2) M.glow(q(0, 0), 13, 0.3, '#ff9a40'); } else M.line(q(-2, -2), q(1.2, 2.2), REWH_P[1], 3, true); }
  { const v = Math.max(th * 4.4, (heat - 0.9) * 8); M.line(PH(H(3.2, 3.9), 4.3 * S), PH(H(10.6, 3.4), 2.8 * S), v > 0.8 && jo < 0.3 ? REWH_E[clamp(Math.round(v), 1, 5)] : REWH_P[0], 4, true); M.line(PH(H(-1.6, 1.6), 5.8 * S), PH(H(1.4, 4), 5 * S), v > 1.4 ? REWH_E[clamp(Math.round(v - 0.6), 1, 5)] : REWH_P[1], 4, true); }
  M.dot(PH(H(11.8, 0), 2 * S), REWH_P[0], 3); M.line(PH(H(-3, -4.6), 4.6 * S), PH(H(4.6, -5), 3 * S), REWH_P[5], 3, true); M.line(PH(H(4.6, -2.1), 3.7 * S), PH(H(10.4, -1.4), 2.6 * S), REWH_P[6], 3, true);
  // small scales on the near legs, few of them, each where the light catches
  for (const L of [R.fN, R.hN]) for (let i = 0; i < 5; i++) { const a = L.sh || L.hp, b = L.el || L.sf, k = 0.15 + i * 0.17, q = { x: lerp(a.x, b.x, k) + (h(i, 1, 9) - 0.4) * 2.6, y: lerp(a.y, b.y, k) }; M.line(P({ x: q.x - 0.8, y: q.y }, 8.4 * S), P({ x: q.x + 0.7, y: q.y + 0.6 }, 8.4 * S), REWH_P[i < 2 ? 4 : 3], 9, true); }
  // the eye: one clear yellow one under the brow, dark all round it
  M.line(PH(H(3, -1.9), 5.8 * S), PH(H(6.2, -1.3), 5 * S), REWH_P[0], 5, true); M.eye(PH(H(4.6, -1.7), 6.2), { x: -0.2, y: 1, u: 0.1 }, 2, 2.2 + heat, 0.26 + 0.3 * heat); M.eye(PH(H(4.6, -1.7), -5.4), { x: 0.2, y: -1, u: 0.1 }, 1, 1.6, 0.2);
  if (jo > 0.2 && th + heat > 0.9) M.glow(PH(H(7, 4), 1), 7 + 8 * th, 0.16 + 0.12 * th, '#ff8a3a'); if (th > 0.2) M.glow(P(B(13, -13), 3), 6 + 7 * th, 0.15 * th, '#ff6a20');
  sprKeep(st, true, o.tint, '#ffd8a8');
};

// ---------------------------------------------------------------- its poses: the mouth stays shut but for fire and for the bite
const REWH_OPEN = /^(ewAir|ewLunge|ewBrPour|ewBr1|ewBr2|ewBr3|ewBurst|whNose|whSneeze$)/;
for (const n of ['whelp', 'whelpGC']) if (ART[n]) for (const k in ART[n].poses) { const P = ART[n].poses[k]; if (!REWH_OPEN.test(k)) P.jaw = 0; }
rePoses(['whelp', 'whelpGC'], EW_BASE, {
  // down on its elbows, rump up, tail straight up: it wriggles once, and goes
  reWhLow: { crouch: 3, lean: 17, bx: -4, neck: 14, head: 6, tail: 58, tailC: -0.4, fold: 0.95, wing: 40, heat: 0.5, yaw: 6 },
  reWhLow2: { crouch: 4, lean: 20, bx: -7, neck: 12, head: 2, hyaw: 8, tail: 66, tailC: -0.7, fold: 0.8, wing: 60, heat: 0.62, yaw: 2 },
  // all four feet dug in, it drags them a hand's width toward itself
  reWhDrag: { adv: 0.94, bx: -6, crouch: 4, lean: -8, neck: 4, head: 14, hyaw: -22, jaw: 0, tail: 26, fold: 0.4, wing: 74, spread: 0.3, heat: 0.8, push: 0 },
  // the last rake doesn't stop: it goes over them on its belly
  reWhSlide: { adv: 1, bx: 15, crouch: 8, lean: 4, neck: -16, head: -4, tail: 20, fold: 0.1, wing: 78, spread: 0.7, heat: 0.75, rear: 0 },
});
if (MOVES.ewBite) {
  // The run starts at 0.11 s. Keep the crouch before it and the guard beat at 0.62 s.
  const M = MOVES.ewBite, k = M.blows[0].keys;
  M.lead = [[0.05, 'reWhLow', 0.05, 'out'], [0.11, 'reWhLow2', 0.06]];
  // Keep the active recovery pose (the smoothing pass may have renamed it).
  const i = k.findIndex(q => q[0] > 0);
  if (i >= 0) {
    k[i][0] = 0.30; k[i][2] = 0.17;
    k.splice(i, 0, [0.13, 'reWhDrag', 0.13, 'out']);
  }
  const c = MOVES.ewClaw.blows[3].keys; for (const q of c) if (q[1] === 'ewRake4F') { q[1] = 'reWhSlide'; q[0] = 0.22; q[2] = 0.22; }
}
// each gulp pushes it back a little further, its feet dug in
for (const n of ['whelp', 'whelpGC']) if (ART[n]) for (const [re, adv, bx, cr] of [[/^ewBr1F/, -0.012, 0, 2.5], [/^ewBrPour2/, -0.012, -1, 2], [/^ewBr2F/, -0.034, -2, 3], [/^ewBrHeave/, -0.034, -4, 1], [/^ewBrPour3/, -0.034, -2, 2], [/^ewBr3F/, -0.075, -5, 4.5], [/^ewBrDone/, -0.075, -2, 2]]) for (const k in ART[n].poses) if (re.test(k)) Object.assign(ART[n].poses[k], { adv, bx, crouch: cr });
for (const n of ['whelp', 'whelpGC']) if (ART[n]) for (const k of ['whShake', 'whShake2', 'whBlink', 'whRing']) if (ART[n].poses[k]) ART[n].poses[k].heat = 0.06;          // (it's gone off: nothing glows any more)
MOVES.ewFall.camTall = 236; ART.whelp.wide = 74; if (ART.whelpGC) ART.whelpGC.wide = 74;

// ---------------------------------------------------------------- its fire: wet lumps that run together and come apart, black where they've cooled
// B: [x, y, how wide, how high, how hot 0..1]
function reWhField(q, B, sd, dt) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const b of B) { x0 = Math.min(x0, b[0] - b[2] * 1.5); x1 = Math.max(x1, b[0] + b[2] * 1.5); y0 = Math.min(y0, b[1] - b[3] * 1.5); y1 = Math.max(y1, b[1] + b[3] * 1.5); }
  for (let y = Math.floor(y0); y <= y1; y++) { const N = B.filter(b => Math.abs(y - b[1]) < b[3] * 1.5); if (!N.length) continue; for (let x = Math.floor(x0); x <= x1; x++) {
    let f = 0, w = 0, up = 0; for (const b of N) { const X = (x - b[0]) / (b[2] * 1.5), Y = (y - b[1]) / (b[3] * 1.5), d = X * X + Y * Y; if (d >= 1) continue; const g = (1 - d) * (1 - d); f += g; w += g * b[4]; up += g * -Y; } if (f < 0.2) continue;
    const n = A2FX.vn(x * 0.21 + 40, y * 0.24 + dt * 5, sd), n2 = A2FX.vn(x * 0.5, y * 0.5 - dt * 3, sd + 3); if (f < 0.3 && n2 < 0.42) continue; const hot = w / f; up /= f;
    let v = (Math.min(f, 1.05) - 0.26) * 5.4 * (0.45 + 0.65 * hot) + (n - 0.5) * 2.2 - (1 - hot) * 2.2 - up * 1.5; if (f < 0.34) v = Math.min(v, 1); if (n > 0.66 && n2 > 0.4) v -= 2.4; fxPx(q, x, y, reWhMix(REWH_F, v));
  } }
}
// lumps of it thrown, falling, and lying there      { x, y, fy, L: [[vx, vy, r, when]...], g, life }
FX_KINDS.reWhSpit = EnPaint.wrap((q, e, u, dt) => {
  const B = []; e.L.forEach(([vx, vy, r, t0 = 0], i) => { const s = dt - t0; if (s < 0) return; const [tl, xl, yl] = e.D[i], k = Math.min(1, 0.45 + s / 0.07), cool = clamp(s / e.life, 0, 1); if (s < tl) { const D = reWhGo(e, vx, vy, s); B.push([D[0], D[1], r * k * (1 + Math.min(0.5, Math.abs(vx) / 700)), r * k * 0.86, 1 - cool * 0.7]); } else { const z = s - tl, fl = 1 - clamp((z - 0.1) / 0.45, 0, 1); if (fl > 0) B.push([xl, yl - r * 0.25 * fl, r * (1 + 0.5 * Math.min(1, z / 0.08)) * (0.4 + 0.6 * fl), r * (0.8 - 0.42 * Math.min(1, z / 0.08)) * fl + 0.6, 0.85 - z * 1.3]); } });
  for (let i = B.length - 1; i > 0; i--) { const a = B[i - 1], b = B[i], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < 6 || d > 62) continue; const n = Math.ceil(d / 11), w = 1 - d / 90; for (let k = 1; k < n; k++) { const f = k / n, z = 1 - 0.42 * Math.sin(f * Math.PI); B.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f) + 3 * Math.sin(f * Math.PI), Math.max(3.4, lerp(a[2], b[2], f) * z * w), Math.max(2.6, lerp(a[3], b[3], f) * z * w), Math.min(a[4], b[4]) - 0.08]); } }          // (wet: it hangs together in ropes till it tears)
  if (B.length) reWhField(q, B, (e.seed || 1) + 61, dt);
});
const reWhGo = (e, vx, vy, s) => { const c = 2.2, d = (1 - Math.exp(-s * c)) / c; return [e.x + vx * d, e.y + vy * d + (e.g || 430) * s * s / 2]; };
// throws them, and lays the tar where each comes down
function reWhThrow(o, tar = 1) { o.D = o.L.map(([vx, vy, r], i) => { const fy = o.fy + ((i * 5) % 7 - 3) * 0.9; let s = 0, p = [o.x, o.y]; while (s < 1.2) { p = reWhGo(o, vx, vy, s); if (p[1] >= fy - r * 0.3 && s > 0.02) break; s += 0.012; } return [s, p[0], fy]; }); o.life = o.life || 1.1; if (tar) Fx.kind('reWhTar', { P: o.L.map(([, , r, t0 = 0], i) => [o.t0 + t0 + o.D[i][0], o.D[i][1], o.D[i][2], r]), t0: o.t0, life: 4.6, floor: true, seed: o.seed || 1 }); return Fx.kind('reWhSpit', o); }
// black tar, its rim burning for a while      { P: [[time, x, y, r]...] }
FX_FLOOR.add('reWhTar');
FX_KINDS.reWhTar = (q, e, u, dt, t) => { const gone = bxFade(u, 0.7), sd = (e.seed || 1) + 71; e.P.forEach(([T, x, y, r], i) => { const s = t - T; if (s < 0) return; const W = r * 1.45 * Math.min(1, 0.5 + s / 0.1), Hh = Math.max(1.6, r * 0.44) * Math.min(1, 0.5 + s / 0.1), k = clamp(s / 1.7, 0, 1); for (let j = -Math.ceil(Hh); j <= Hh; j++) for (let c = -Math.ceil(W); c <= W; c++) { const a = Math.atan2(j / Hh, c / W), d = Math.hypot(c / W, j / Hh) / (0.78 + 0.24 * A2FX.vn(a * 1.6 + 9, i, sd)); if (d > 1) continue; const X = Math.round(x + c), Y = Math.round(y + j), z = hash2(X, Y, sd); if (z < gone) continue; const h = d > 0.62 ? (1 - k) * 4.6 - (d - 0.62) * 3 + (z - 0.5) * 1.4 : (1 - k * 2.4) * 3; q.fillStyle = h > 0.8 ? reWhMix(REWH_F, h) : j < -Hh * 0.25 && Math.abs(c) < W * 0.35 ? '#5a4943' : d > 0.8 ? '#2a1c1a' : '#120c0c'; q.fillRect(X, Y, 1, 1); } }); };
// one gulp of it on its way from the jaws to them: lumps one behind the other, sinking      { V, a, x1, y1, r, go: how long it takes }
FX_KINDS.reWhGulp = EnPaint.wrap((q, e, u, dt) => { const T = e.t0 + dt, B = [], n = 11; for (let i = 0; i < n; i++) { const out = e.t0 + i * 0.0115, s = (T - out) / e.go; if (s < 0 || s > 1.02) continue; const m = ewPointAt(e.V, e.a, out, WH_MOUTH, 1), k = s, x = lerp(m.x, e.x1, k), y = lerp(m.y, e.y1, k * k * 0.6 + k * 0.4) - Math.sin(k * Math.PI) * 5 + (A2FX.vn(i * 1.3, 2, e.seed) - 0.5) * 7 * k, f = i < 3 ? 0.75 + 0.14 * i : 1.12 - (i - 3) * 0.085; B.push([x, y, Math.max(12, e.r * f * (0.5 + 0.6 * k) * 1.45), e.r * f * (0.45 + 0.55 * k), 1 - 0.25 * k]); } if (B.length) reWhField(q, B, (e.seed || 1) + 63, dt); });
// a plate of the field's crust thrown up behind them by what lands in front: dark, cracked, thick at the edge, the fire under the ground showing round its foot      { x, y, w, h, dir, life }
FX_KINDS.reWhPlate = EnPaint.wrap((q, e, u, dt) => {
  const sd = (e.seed || 1) + 81, up = clamp((dt + 0.01) / 0.07, 0, 1), st = up * up * (3 - 2 * up), fall = easeIn(clamp((dt - (e.keep || 0.34)) / 0.28, 0, 1)), a = st * (1 + 0.1 * Math.sin(dt * 40) * Math.exp(-dt * 9)) * (1 - fall), W = e.w / 2, H = e.h * a, gone = clamp((u - 0.66) / 0.34, 0, 1), T = e.T || (e.T = RE_G()); if (H < 1.5) return; const C = ['#120c0c', '#241817', T[1], T[2], T[3]];
  const S = e.S || (e.S = Array.from({ length: 9 }, (_, i) => [(hash2(i, 1, sd) - 0.5) * 2.1, hash2(i, 2, sd)]));
  for (let j = 0; j <= H + 4; j++) for (let i = -W - 4; i <= W + 4; i++) {
    const v = (j - 4) / H, nx = i / W - (e.dir || -1) * 0.16 * Math.max(0, v), kk = Math.floor((nx + 1.2) * 3.2), top = 0.62 + 0.36 * hash2(kk, 7, sd) + ((nx + 1.2) * 3.2 - kk - 0.5) * (hash2(kk, 8, sd) - 0.5) * 0.36 - Math.max(0, Math.abs(nx) - 0.72) * 1.7, X = Math.round(e.x + i), Y = Math.round(e.y - j + 4); if (hash2(X, Y, sd) < gone * 1.1) continue;
    if (j < 4) { if (Math.abs(nx) > 1.02 - j * 0.03) continue; const g = (1 - clamp(dt / 0.8, 0, 1)) * 4.2 - Math.abs(nx) * 1.8 + hash2(X, 1, sd) * 1.2; if (g > 0.7) fxPx(q, X, Y, reWhMix(REWH_F, g)); else fxPx(q, X, Y, C[0]); continue; }
    if (Math.abs(nx) > 1 || v > top) continue; let b = 9, c = 9; for (const s of S) { const g = Math.hypot((nx - s[0]) * 1.5, v - s[1]); if (g < b) { c = b; b = g; } else if (g < c) c = g; } const crack = c - b < 0.055, edge = top - v; if (edge < 3.4 / H) { fxPx(q, X, Y, edge < 1.5 / H ? C[4] : C[3]); continue; }
    if (crack) { const g = (1 - clamp(dt / 0.6, 0, 1)) * 3.6 * (1.1 - v) + 0.2; fxPx(q, X, Y, g > 1 ? reWhMix(REWH_F, g) : C[0]); continue; } const l = 1.7 - nx * 0.9 + (v - 0.4) * 0.9 + (A2FX.vn(i * 0.3, j * 0.3, sd) - 0.5) * 1.5; fxPx(q, X, Y, C[clamp(Math.round(l), 1, 3)]);
  }
});
// four claws pulled through the ground, hot in the bottom of each for a second      { x, y, dir, len, gap, bow, life }
FX_FLOOR.add('reWhRakes');
FX_KINDS.reWhRakes = (q, e, u, dt) => { const go = easeOut(clamp(dt / 0.09, 0, 1)), gone = bxFade(u, 0.62), sd = (e.seed || 1) + 91, T = e.T || (e.T = RE_G()); for (let i = 0; i < 4; i++) { const L = e.len * (0.72 + 0.28 * Math.sin((i + 0.7) * 0.9)), x0 = e.x + (i - 1.5) * 3.4 * -e.dir - e.dir * L * 0.3, y0 = e.y + (i - 1.5) * (e.gap || 4); for (let k = 0; k < L * go; k++) { const f = k / L, w = f < 0.12 ? 1 : f > 0.8 ? 1 : 2, x = Math.round(x0 + e.dir * k), y = Math.round(y0 + (e.bow || 0) * Math.sin(f * Math.PI) + Math.sin(k * 0.5 + i) * 0.5); if (hash2(x, y, sd) < gone) continue; q.fillStyle = T[3]; q.fillRect(x, y - 1, 1, 1); q.fillStyle = '#140c0b'; q.fillRect(x, y, 1, w); const h = (1 - clamp((dt - f * 0.08) / (0.75 + 0.5 * hash2(i, k >> 2, sd)), 0, 1)) * 4.4 - (1 - Math.sin(f * Math.PI)) * 2; if (h > 0.8) { q.fillStyle = reWhMix(REWH_F, h); q.fillRect(x, y + w - 1, 1, 1); } } } };
// the mark of its tail: a spade burned into the ground, glowing at the rim; then the ground inside it gives way      { x, y, dir: which way it points, tC: when it goes, life }
FX_FLOOR.add('reWhBrand');
FX_KINDS.reWhBrand = (q, e, u, dt, t) => { const W = 30, Hh = 11, sd = (e.seed || 1) + 95, on = clamp(dt / 0.05, 0, 1), up = clamp(1 - (e.tC - t) / 0.6, 0, 1), s = t - e.tC, gone = bxFade(u, 0.78); for (let j = -Hh - 1; j <= Hh + 1; j++) for (let i = -W; i <= W; i++) { const n = i / W * e.dir, f = (n + 0.42) / 1.42, half = f < 0 ? 0.13 : 0.98 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(f, 0, 1), 0.6)), 0.85), d = half - Math.abs(j / Hh) + (hash2(i + 40, j + 20, sd) - 0.5) * 0.07; if (d < 0 || hash2(i, j, sd + 1) > on) continue; const X = Math.round(e.x + i), Y = Math.round(e.y + j); if (hash2(X, Y, sd + 2) < gone) continue; let v; if (s < 0) v = d < 0.2 || f < 0 ? 2.1 + 2.4 * up + hash2(i, Math.floor(t * 12), sd) * 0.8 - dt * 0.4 : (A2FX.vn(i * 0.35, j * 0.5, sd) > 0.62 - 0.3 * up ? 0.6 + 2.4 * up : 0); else v = (d < 0.16 ? 2.4 : 4.6 - d * 0.6) * (1 - clamp(s / 1.5, 0, 1)) + (A2FX.vn(i * 0.3 + s * 3, j * 0.5, sd) - 0.4) * 1.6 * (1 - clamp(s / 1.6, 0, 1)); q.fillStyle = v > 0.7 ? reWhMix(REWH_F, v) : d < 0.14 ? '#2a1a17' : '#0f0a0a'; q.fillRect(X, Y, 1, 1); } };
// what comes up out of it: one thick body of fire, broad at the foot, leaning away from the tail, its head torn, black where it cools. It lets go of the ground and climbs away      { x, y, dir, h, w, life }
FX_KINDS.reWhGush = EnPaint.wrap((q, e, u, dt) => {
  const sd = (e.seed || 1) + 97, up = 1 - Math.pow(1 - clamp((dt + 0.02) / 0.12, 0, 1), 2.4), off = clamp((dt - 0.2) / (e.life - 0.2), 0, 1), H = e.h * up * (1 + 0.2 * off), base = off * off * 0.85, W = e.w / 2;
  for (let j = 0; j < H; j++) { const g = j / H; if (g < base - 0.05) continue; const cx = e.x + e.dir * 34 * Math.pow(g, 1.35) + (A2FX.vn(g * 4 - dt * 6, 1, sd) - 0.5) * 12 * g, w = W * (0.98 * Math.pow(1 - g, 0.55) + 0.1) * (0.74 + 0.52 * A2FX.vn(g * 5 - dt * 7, 2, sd)) * (1 - off * 0.3);
    for (let i = -w * 1.1; i <= w * 1.1; i++) { const z = Math.abs(i) / w, n = A2FX.vn((cx + i - e.dir * 30 * g) * 0.14, j * 0.08 - dt * 8, sd + 1), n2 = A2FX.vn((cx + i) * 0.3, j * 0.16 - dt * 11, sd + 2), cut = z * 0.62 + clamp((g - 0.5) / 0.5, 0, 1) * 0.6 + off * 0.45 + (g < base + 0.12 ? (base + 0.12 - g) * 5 * off : 0); if (n * 0.7 + n2 * 0.3 + 0.5 < cut) continue; const v = (1 - z) * 4.6 + 1.1 - g * 2.7 + (n - 0.5) * 3 - off * 2.2 - (n > 0.68 ? 1.8 : 0); fxPx(q, Math.round(cx + i), Math.round(e.y - j), reWhMix(REWH_F, Math.max(z > 0.86 ? 0 : 1, v))); } }
});
// the ash its wings drive along the ground: one low roller, steep in front, sparks along its lower edge; it breaks at their knees and goes on over the shoulder      { x0, y0, x1, y1, h, hit, tgt, lip: only what comes in front of them }
FX_KINDS.reWhAsh = EnPaint.wrap((q, e, u, dt) => {
  const s = dt / (e.hit - e.t0), D = Math.abs(e.x1 - e.x0), dir = Math.sign(e.x1 - e.x0) || -1, past = clamp((dt - (e.hit - e.t0)) / 0.42, 0, 1), run = s <= 1 ? Math.pow(s, 0.8) * D : D + 46 * easeOut(past), X = e.x0 + dir * run, Y = lerp(e.y0, e.y1, Math.min(1, run / D)) + 3, grow = Math.min(1, 0.4 + s * 0.7), H = e.h * grow * (e.lip ? 0.42 : 1 + 0.55 * Math.sin(Math.min(1, past * 1.6) * Math.PI * 0.6)), L = 54 * grow + 26 * past, sd = (e.seed || 1) + 99; if (past >= 1) return;
  for (let k = -9; k < L; k++) { const f = k / L, x = X - dir * k, prof = k < 0 ? Math.pow(1 + k / 9.5, 0.6) * 0.86 : Math.pow(1 - f, 0.72) * (0.92 + 0.12 * Math.sin(f * 9 - dt * 22)), top = H * prof * (0.8 + 0.42 * A2FX.vn(k * 0.12 - dt * 9, 3, sd)); for (let j = 0; j < top; j++) { const g = j / Math.max(1, top), curl = dir * Math.max(0, j / H - 0.5) * 15 * clamp((20 - k) / 12, 0, 1), n = A2FX.vn(k * 0.13 - dt * 8, j * 0.17 + dt * 3, sd + 1), n2 = A2FX.vn(k * 0.33, j * 0.38 - dt * 5, sd + 2); if (n * 0.65 + n2 * 0.35 < past * 0.95 - 0.05 + (f > 0.55 ? (f - 0.55) * 1.1 : 0)) continue; const xx = Math.round(x + curl), y = Math.round(Y - j); if (j < 2 && past < 0.7) { const v = 3.6 - f * 3.2 + n2 * 1.4 - past * 3; if (v > 1.2) { fxPx(q, xx, y, reWhMix(REWH_F, v)); continue; } } const l = 1.1 + g * 1.7 + (n - 0.5) * 2.4 + (k < 4 ? 0.5 : 0) + (g > 0.9 ? 0.9 : 0); fxPx(q, xx, y, reWhMix(REWH_A, l)); } }
  for (let i = 0; i < 9; i++) { const a = hash2(i, 1, sd), k = a * L * 0.6, y = Y - 2 - Math.abs(Math.sin(dt * 9 + i * 1.7)) * H * 0.7; if (past < 0.6) fxPx(q, Math.round(X - dir * k), Math.round(y), i % 3 ? REWH_F[3] : REWH_F[4]); }
});
// where it went, the ash is off the ground      { x0, y0, x1, y1, hit, bow, life }
FX_FLOOR.add('reWhSwept');
FX_KINDS.reWhSwept = (q, e, u, dt) => { const T = e.T || (e.T = RE_G()), D = e.x1 - e.x0, N = Math.abs(D) + 40, go = clamp(dt / (e.hit - e.t0), 0, 1.35), gone = bxFade(u, 0.5), sd = (e.seed || 1) + 101; for (let k = 0; k < N * Math.min(1, go * 0.8); k++) { const f = k / N, x = Math.round(e.x0 + Math.sign(D) * k), y = lerp(e.y0, e.y1, Math.min(1, k / Math.abs(D))) + e.bow * Math.sin(f * Math.PI) + 2, w = 3 + 3.4 * Math.sin(Math.min(1, f * 1.2) * Math.PI * 0.85); for (let j = -w; j <= w; j++) { const z = Math.abs(j) / w, r = hash2(x, Math.round(y + j), sd); const n = A2FX.vn(k * 0.045, j * 0.75, sd); if (n < 0.24 + z * z * 0.42 + gone * 0.6 || r < gone) continue; q.fillStyle = z > 0.7 && n > 0.62 ? T[3] : r > 0.985 && u < 0.4 ? REWH_F[3] : T[n > 0.62 && r > 0.3 ? 0 : 1]; q.fillRect(x, Math.round(y + j), 1, 1); } } };
// a thread of smoke, no thicker than a finger      { x, y, h, life }
FX_KINDS.reWhThread = EnPaint.wrap((q, e, u, dt) => { const H = (e.h || 34) * easeOut(Math.min(1, u * 1.4)); for (let j = 0; j < H; j++) { const f = j / H, x = e.x + Math.sin(j * 0.17 + dt * 2.2) * 5 * f + (e.dir || 0) * 6 * f; if (hash2(j, Math.floor(dt * 8), 7) < f * 0.5 + Math.max(0, u - 0.5) * 1.4) continue; const X = Math.round(x), Y = Math.round(e.y - j); fxPx(q, X, Y, REWH_S[f < 0.4 ? 4 : 3]); if (j % 3 && f < 0.7) fxPx(q, X + 1, Y, REWH_S[3]); } });
FX_KINDS.whSmokeRing = (q, e, u, dt, t) => FX_KINDS.reWhThread(q, Object.assign(e, { h: 38 }), u, dt, t);
// black smoke: one torn cloud, not puffs. It's pulled along and up, and tears from the bottom      { x, y, L: [[dx, dy, r, when, how far it goes x, y]...], life }
FX_KINDS.reWhSmoke = EnPaint.wrap((q, e, u, dt) => {
  const B = []; for (const [dx, dy, r, t0 = 0, gx = 0, gy = -20] of e.L) { const s = dt - t0; if (s < 0) continue; const g = easeOut(clamp(s / e.life, 0, 1)); B.push([e.x + dx + gx * g, e.y + dy + gy * g, r * (1.05 + 0.75 * g) * Math.min(1, 0.4 + s / 0.08), r * (0.95 + 0.5 * g) * Math.min(1, 0.4 + s / 0.08)]); } if (!B.length) return;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const b of B) { x0 = Math.min(x0, b[0] - b[2] * 1.7); x1 = Math.max(x1, b[0] + b[2] * 1.7); y0 = Math.min(y0, b[1] - b[3] * 1.7); y1 = Math.max(y1, b[1] + b[3] * 1.7); } const sd = (e.seed || 1) + 105, die = clamp((u - 0.12) / 0.88, 0, 1);
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { let f = 0, up = 0; for (const b of B) { const X = (x - b[0]) / (b[2] * 1.7), Y = (y - b[1]) / (b[3] * 1.7), d = X * X + Y * Y; if (d < 1) { const g = (1 - d) * (1 - d); f += g; up += g * -Y; } } if (f < 0.12) continue; const n = A2FX.vn(x * 0.11 - dt * 3 * (e.dir || -1), y * 0.15 + dt * 7, sd), n2 = A2FX.vn(x * 0.3, y * 0.34 + dt * 9, sd + 1), a = Math.min(1, f * 1.3) * (0.55 + 0.9 * n) * (0.75 + 0.5 * n2); if (a < 0.24 + die * 0.62) continue; fxPx(q, x, y, REWH_S[clamp(Math.round(0.7 + (up / f) * 3.6 + (n2 - 0.5) * 2.6 + (n - 0.5) * 1.6 + (a < 0.32 + die * 0.62 ? 0.5 : 0)), 0, 4)]); }
});
const reWhSoot = (x, fy, t0, L, o = {}) => Fx.kind('reWhSmoke', Object.assign({ x, y: fy, L, t0, life: 0.85, seed: 4, dir: L[0][4] < 0 ? -1 : 1 }, o));
const reWhDust = o => Fx.kind('reSpray', { x: o.x, y: o.y + 1, dir: o.dir || 1, w: 9, h: 11, lean: 15, n: 6 + (o.n || 4), t0: o.t0, life: 0.5, seed: Math.round((o.t0 || 0) * 31) % 90 });

{
  const A = ART.whelp, act0 = A.actFx, id0 = A.idle, DROP = { ewLick: 1, ewRakes: 1, ewJet: 1, ewRing: 1, ewBurst: 1, ebRing: 1, ebPillar: 1, ewWave: 1, ewGust: 1, a2Blast: 1, a2Bank: 1, crack: 1, ewCrust: 1, whSneezeFire: 0 };
  A.actFx = function (V, a, t, due, dir) {
    const k0 = Fx.kind, d0 = Fx.dust, nL = V.lights.length, id = a.id; Fx.dust = reWhDust;
    Fx.kind = function (k, o) { if (DROP[k]) return null; if (k === 'a2Burn' && id !== 'ewBreath') return null; return k0.call(Fx, k, o); };
    try { act0.call(this, V, a, t, due, dir); } finally { Fx.kind = k0; Fx.dust = d0; } for (let i = nL; i < V.lights.length; i++) V.lights[i].a = Math.min(V.lights[i].a, 0.2);
    const K = reDo(V, a, t, due, dir), B = a.blows, av = V.of(a.actor), T0 = a.t0; if (!av) return;
    if (id === 'ewBite') {
      // Kick up dust on takeoff. The blow already cues its growl through Sfx.wind.
      K.once('lw', T0 + MOVES.ewBite.lead[1][0], T => reWhDust({ x: av.x + 14, y: av.y, dir: 1, n: 3, t0: T }));
      K.hit(0, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y, m = ewPointAt(V, a, b.L, R => R.H(8, 4)), fx = -dir * 0;
        for (const [dx, dy] of [[13, -3], [19, 3], [44, -4], [50, 2]]) K.furrow('sk' + dx, b.L + 0.02, [[b.L + 0.02, X - dir * dx + fx, Y + dy, 0.6], [b.L + 0.08, X - dir * (dx + 6), Y + dy, 1.8], [b.L + 0.16, X - dir * (dx + 13), Y + dy + 1, 0.8]], { life: 3 });
        if (!out) reWhThrow({ x: (m.x + X) / 2 + dir * 5, y: Y - 17, fy: Y + 3, L: [[dir * 85, -46, 6.5], [dir * 130, -66, 8], [dir * 178, -62, 8.5, 0.01], [dir * 228, -52, 7.5, 0.015], [dir * 276, -36, 6, 0.02], [dir * 316, -16, 4.6, 0.03], [dir * 60, -20, 5, 0.03]], t0: b.L, seed: 3, hitBehind: v.u }); reWhSoot(X + dir * 34, Y - 12, b.L + 0.07, [[0, -8, 7, 0, dir * 16, -16], [dir * 13, -11, 8, 0.03, dir * 22, -20], [dir * 25, -7, 6, 0.05, dir * 26, -13]], { hitBehind: v.u, seed: 9 }); });
    }
    if (id === 'ewClaw') B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y;
      if (i < 2) { const d = i ? -dir : dir; Fx.kind('reWhRakes', { x: X + d * (i ? 8 : 2), y: Y + (i ? 2 : -1), dir: d, len: i ? 58 : 38, gap: 3.4, bow: i ? 4 : -3, t0: b.L - 0.02, life: 3, seed: i + 2 }); K.spray('cl' + i, b.L, X + d * 6, Y + 2, { dir: d, w: i ? 22 : 13, h: i ? 34 : 24, lean: i ? 40 : 26, n: i ? 30 : 20, T: REWH_A, life: 0.7 }); }
      if (i === 2) { Fx.kind('reWhPlate', { x: X + dir * 11, y: Y - 2, w: 72, h: 45, dir, keep: 0.3, t0: b.L, life: 0.95, seed: 5, hitBehind: v.u }); K.spray('cp', b.L, X, Y + 3, { dir: -dir, w: 30, h: 12, lean: 12, n: 20 }); K.jolt('cj', b.L, 3.4, { down: true, len: 0.2 }); K.play('ewSlam', b.L); }
      if (i === 3) { Fx.kind('reWhRakes', { x: X + dir * 16, y: Y + 1, dir, len: 104, gap: 4.6, bow: 3, t0: b.L - 0.02, life: 3.4, seed: 8 }); [0, 1, 2].forEach(j => K.spray('cs' + j, b.L + j * 0.035, X + dir * (4 + j * 19), Y + 3 - j, { w: 17, h: 28 - j * 5, lean: 58, n: 26 - j * 4, T: j ? REWH_A : undefined, life: 0.75 })); } }));
    if (id === 'ewBreath' && B.length) B.forEach((b0, i) => { const h = V.of(b0.tgt || a.target); if (!h) return; const r = [6.4, 8, 10.6][i] || 10, go = 0.13;
      if (K.live(i) && due('reG' + i, b0.L - go)) { Fx.kind('reWhGulp', { V, a, x1: h.u.x - dir * 5, y1: h.u.y - 20, r, go, t0: b0.L - go, life: go + 0.12, seed: i * 3 + 2 }); if (i) K.play('ewFire', b0.L - go, { lo: 1 }); reWhDust({ x: av.x + 22, y: av.y, dir: 1, n: 3 + i * 2, t0: b0.L - 0.02 }); K.furrow('rb' + i, b0.L, [[b0.L, av.x + 14, av.y - 3, 1], [b0.L + 0.14, av.x + 20 + i * 4, av.y - 3, 1.6]], { life: 3 }); }
      K.hit(i, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y, s = [0.8, 1, 1.3][i] || 1.2; if (!out) reWhThrow({ x: X + dir * 4, y: Y - 22, fy: Y + 3, L: [[dir * 40, -170 * s, 5 * s], [dir * 78, -150 * s, 6.4 * s], [dir * 118, -116 * s, 7.4 * s], [dir * 156, -76 * s, 7 * s, 0.01], [dir * 190, -34 * s, 6 * s, 0.015], [dir * 96, -30, 6 * s, 0.02], [-dir * 34, -60 * s, 4, 0.02]], t0: b.L, seed: i + 5, hitBehind: v.u }); reWhSoot(X + dir * 20, Y - 22, b.L + 0.06, [[0, -10 * s, 8 * s, 0, dir * 14, -22], [dir * 13, -18 * s, 9 * s, 0.03, dir * 22, -26], [dir * 28, -11 * s, 7 * s, 0.05, dir * 28, -18]], { hitBehind: v.u, seed: i * 2 + 11 }); K.light(X, Y - 20, 46, b.L, 0.2, 0.25, [255, 130, 50]); }); });
    if (id === 'ewFall') {
      for (const s of [0.12, 0.27]) K.once('st' + s, T0 + s, T => reWhDust({ x: av.x + 10, y: av.y, dir: 1, n: 3, t0: T })); K.once('gr', T0 + 1.5, T => K.play('ewInhale', T));
      K.hit(0, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; K.brk('fd', b.L, X, Y + 1, 60, { life: 3.6 }); Fx.kind('reWhPlate', { x: X + dir * 20, y: Y - 7, w: 96, h: 50, dir, keep: 0.62, t0: b.L, life: 1.35, seed: 11, hitBehind: v.u }); K.spray('fs', b.L, X - dir * 26, Y + 5, { dir: -dir, w: 26, h: 26, lean: 26, n: 26, T: REWH_A }); K.jolt('fj', b.L, 5.2, { down: true, len: 0.36 }); });
      K.once('hop', B[0] ? B[0].L : null, T => { const v = V.of(B[0].tgt || a.target); if (v) Fx.kind('rePebbles', { B: [T], x: v.u.x, y: v.u.y + 10, w: 260, h: 54, n: 36, amp: 11, t0: T, life: 1.6, seed: 5 }); });
      K.hit(1, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y, L = []; for (let i = 0; i < 10; i++) L.push([dir * (90 + i * 36), -30 - 34 * Math.sin(i * 0.5) - (i % 3) * 14, 9.5 - Math.abs(i - 3.5) * 0.55, i * 0.006]); reWhThrow({ x: X + dir * 8, y: Y - 7, fy: Y + 5, L, t0: b.L - 0.02, g: 380, life: 1.2, seed: 21, hitBehind: v.u }); reWhSoot(X + dir * 40, Y - 8, b.L + 0.05, [[0, -10, 10, 0, dir * 22, -20], [dir * 20, -15, 12, 0.03, dir * 34, -24], [dir * 42, -11, 10, 0.06, dir * 44, -18], [dir * 60, -7, 7, 0.09, dir * 46, -10]], { hitBehind: v.u, seed: 15 }); K.light(X + dir * 30, Y - 8, 60, b.L, 0.3, 0.24, [255, 130, 50]); });
    }
    if (id === 'ebBrand' && B.length > 1) { const v = V.of(B[0].tgt || a.target), L1 = B[0].L, L2 = B[1].L; if (!v) return; const X = v.u.x, Y = v.u.y;
      if (K.live(0) && due('reB', L1)) { Fx.kind('reWhBrand', { x: X + dir * 3, y: Y + 2, dir, tC: L2, t0: L1, life: L2 - L1 + 4.4, seed: 4 }); K.play('ewSnap', L1); K.jolt('bj', L1, 2, { dir, len: 0.14 }); }
      K.hit(0, (b, x, y, out) => { K.spray('bs', b.L, X + dir * 8, Y + 3, { w: 16, h: 17, lean: 32, n: 20, T: REWH_A }); if (!out) reWhThrow({ x: X, y: Y - 5, fy: Y + 4, L: [[dir * 120, -40, 4], [dir * 170, -52, 4.4], [dir * 215, -34, 3.6]], t0: b.L, seed: 2, hitBehind: v.u }); });
      if (K.live(1) && due('reU', L2)) { Fx.kind('reWhGush', { x: X, y: Y + 3, dir, h: 96, w: 50, t0: L2, life: 0.62, seed: 6, hitBehind: v.u }); K.light(X, Y - 26, 70, L2, 0.3, 0.26, [255, 130, 50]); reWhSoot(X + dir * 26, Y - 62, L2 + 0.1, [[0, -4, 9, 0, dir * 20, -28], [dir * 12, -12, 10, 0.04, dir * 26, -30], [dir * 24, -6, 8, 0.07, dir * 30, -24]], { hitBehind: v.u, seed: 19 }); reWhThrow({ x: X + dir * 6, y: Y - 8, fy: Y + 4, L: [[dir * 70, -150, 5], [dir * 120, -120, 5.6, 0.02], [-dir * 50, -110, 4.4, 0.03], [dir * 160, -70, 5, 0.03]], t0: L2, seed: 7, hitBehind: v.u }); } }
    if (id === 'ewFan') B.forEach((b, i) => { const v = V.of(b.tgt || a.target), n = b.def.fan || i + 1, t0 = b.L - 0.24; if (!v || !K.live(i)) return; const o = { x0: a.actor.x + dir * 20, y0: a.actor.y, x1: v.u.x, y1: v.u.y, hit: b.L, t0, seed: i * 5 + 3 };
      if (due('reA' + i, t0)) { Fx.kind('reWhSwept', Object.assign({ bow: [-7, 8, -3][i] || 4, life: 3.4 }, o)); Fx.kind('reWhAsh', Object.assign({ h: 26 + n * 6, life: 0.68, hitBehind: v.u }, o)); Fx.kind('reWhAsh', Object.assign({ h: 24 + n * 4, life: 0.68, lip: 1 }, o)); } K.hit(i, (b2, x, y, out, w) => K.spray('an' + i, b2.L, w.u.x + dir * 8, w.u.y - 2, { w: 12, h: 30 + n * 4, lean: 46, n: 16, T: REWH_A, life: 0.6, hitBehind: w.u })); });
    if (id === 'ewBackfire') { const T = T0 + WH_SNEEZE; [0, 1, 2, 3].forEach(i => K.once('sm' + i, T - 0.06 + i * 0.05, Z => { const p = ewPointAt(V, a, Z, R => ({ x: lerp(R.N0.x, R.N1.x, 0.05 + i * 0.3), y: lerp(R.N0.y, R.N1.y, 0.05 + i * 0.3) - 3 }), 3); reWhSoot(p.x, p.y + 6, Z, [[0, -5, 5, 0, -dir * 12, -24], [-dir * 7, -10, 7, 0.04, -dir * 20, -30], [dir * 6, -9, 5, 0.06, dir * 8, -28]], { life: 1.2, seed: i + 30 }); K.play('ewBurst', Z, { lo: 1 }); })); }
  };
  // standing by: no yawn. Now and then the glow comes up from its belly, gets as far as its jaw, and it swallows it again
  A.idle = function (p, t, id, c) {
    id0.call(this, p, t, id, c); const q = Math.floor(t * 30) / 30 + id * 1.7, r = (q + 3) % 9.3, up = smooth(clamp(r / 0.5, 0, 1)) * (1 - smooth(clamp((r - 1.1) / 0.35, 0, 1))); p.jaw = 0; if (up > 0) { p.head -= 20 * up; p.neck -= 6 * up; p.heat = Math.max(p.heat, 0.3 + 0.75 * up); p.throat = Math.max(p.throat || 0, 0.75 * up * smooth(clamp((r - 0.35) / 0.3, 0, 1))); p.crouch -= 0.8 * up; }
  };
  // struck: it's knocked sideways and its feet go on trying to hold the ground
  const hf0 = A.hitFx; A.hitFx = function (v, t, dir, k, c) { hf0.call(this, v, t, dir, k, c); v.reWh = { t, d: dir, k: 0.5 + 0.6 * k }; reWhDust({ x: v.x - dir * 12, y: v.y, dir, n: 5, t0: t }); };
  const st0 = A.state; A.state = function (v, p, t, a) {
    if (st0) st0.call(this, v, p, t, a); const h = v.reWh, s = h ? t - h.t : 9; if (h && s >= 0 && s < 0.6 && !v.u.down) { const go = easeOut(clamp(s / 0.16, 0, 1)) * (1 - smooth(clamp((s - 0.24) / 0.36, 0, 1))); v.x += h.d * 13 * h.k * go; p.run = 1; p.gal = 0.2; p.gait = (p.gait || 0) + s * 9; p.crouch = (p.crouch || 0) + 3 * go; p.yaw = (p.yaw || 0) - h.d * 16 * go; p.tail = (p.tail || 0) + Math.sin(s * 26) * 16 * go; }
    const mine = a && a.actor === v.u; p.tipHot = mine && a.id === 'ebBrand' && a.blows[0] ? clamp((t - a.t0 - 0.1) / 0.3, 0, 1) * (1 - clamp((t - a.blows[0].L - 0.05) / 0.25, 0, 1)) : 0; p.pop = mine && a.id === 'ewBackfire' ? clamp((t - a.t0 - WH_SNEEZE + 0.1) / 0.24, 0, 2) : 0;
  };
  for (const S of [ARRIVE.whelp, FALL.whelp]) if (S && S.cues) S.cues = S.cues.map(([s, f]) => [s, (V, v, t) => { const d = Fx.dust; Fx.dust = reWhDust; try { return f(V, v, t); } finally { Fx.dust = d; } }]);
  if (ART.whelpGC) for (const k of ['draw', 'actFx', 'idle', 'state', 'hitFx']) ART.whelpGC[k] = A[k];
}
