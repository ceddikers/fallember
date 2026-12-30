'use strict';
// AREAS 1 TO 3, AGAIN: the Duskwing (area 1; docs/plan/90-areas-1-to-3-again.md). Loaded last.
// The wyvern as it was approved (js/wyvern.js): its bones, its wingbeat and the rhythm of its volleys stay. What was wrong: a wing that was one flat black lump, neon claw marks, a bat emblem and a star
// on whoever it hit, round puffs that burned white, a red mouth with teeth, and its head and wings out of the picture whenever it struck.
// Now: skin with folds in it that the low sun comes through, a warm line along its leading edge, a throat that glows before it strikes and no mouth.
// What it's made of: dusk. Where it strikes, the air tears like the skin of a tent: a dark lip that hangs down, an ember edge, the last light behind it. And the road's dust, pressed into the shape of its wings.
// Moment: Dive. It climbs out of the picture, the light goes, a speck comes straight out of the last of the sun, folds, and opens its wings over them.
const REDW_S = ['#0b0714', '#180f26', '#2a1b3e', '#44305c', '#6b5086', '#a088ba'], REDW_E = ['#38101c', '#7a2420', '#c84a1e', '#ff8e3c', '#ffd292'], REDW_IDS = ['rake', 'dive', 'flurry', 'dwSnap', 'dwGale', 'dwBlade', 'dwFeathers', 'dwStorm', 'dwMist'];

// ---------------------------------------------------------------- its body: the same bones, each wing on its own (wN, wF: turned further than the pair; sN, sF: that hand opened or closed)
const REDW_KIT = { tilt: 0.5, k: DUSK5.k, light: { eye: '#ff4a3a', glow: '#ff6a2a' }, pal: {
  hide: [['#0a0714', '#161024', '#251b3a', '#372a52', '#50406e', '#74628f', '#a392ba'], 'body', 3],
  belly: [['#100c16', '#211a28', '#372c3a', '#54434c', '#786058', '#a08470'], 'body', 3],
  wing: [['#0a0510', '#170b1e', '#2a132e', '#43203a', '#653040', '#8e4642', '#ba6444'], 'veil', 4],
  far: [['#08050f', '#110a1a', '#1d1229', '#2c1a37', '#412643', '#5c364e'], 'veil', 4],
  bone: [['#0c0914', '#1c1628', '#30273f', '#4a3d5a', '#6c5a7a', '#9a86a0'], 'bone', 6],
  horn: [['#0c090e', '#1f1a20', '#383034', '#5a4e4e', '#86766c', '#b8a792', '#e0d2b4'], 'iron', 6],
  claw: [['#0a080b', '#1b171b', '#343033', '#5c5450', '#908474', '#c4b697'], 'iron'],
} };
const REDW_HR = { hide: ['#161024', '#251b3a', '#372a52', '#50406e', '#74628f'].map(PK), warm: ['#6a2c2c', '#a84c30', '#e8803c', '#ffbe78'].map(PK), skin: ['#170b1e', '#2a132e', '#43203a', '#653040', '#8e4642'].map(PK), hot: ['#4a1620', '#9a3420', '#f07a2c', '#ffc070'].map(PK), scute: ['#241c2a', '#4a3a44'].map(PK), dark: PK('#0c0714'), raw: ['#4a1a22', '#8a3426'].map(PK), tip: PK('#d8caa8') };
const reDwJ0 = ART.duskwingGC3.joints3;
ART.duskwingGC3.joints3 = function (p, mem) {
  const J = reDwJ0.call(this, p, mem); for (const s of ['N', 'F']) if (p['w' + s] || p['s' + s]) J['wing' + s] = reDwJ0.call(this, Object.assign({}, p, { wing: p.wing + (p['w' + s] || 0), spread: (p.spread || 0) + (p['s' + s] || 0) }), mem)['wing' + s]; return J;
};
function reDwPaint(p, st, o = {}) {
  const S = 1.4, J = ART.duskwingGC3.joints3(p, st), { T, B, H } = J, h = hash2;
  scStart(st, REDW_KIT, [-150, -240, 150, 20], Math.floor((p.beat || 0) * 24), p.yaw || 0);
  const M = scM(), P = scPoint(T, 0.5), PH = scHead(T, 0.5, H(0, 0), p.hyaw || 0), dir = (a, b) => M.norm(M.sub(b, a)), mid = (a, b, k = 0.5) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), tips = [], after = [], heat = clamp(Math.max(p.roar || 0, (p.mouth || 0) * 0.45, p.heat || 0), 0, 1);
  // a wing: every panel hangs between two fingers in two halves, the one turned to the light and the one turned away, so the skin has folds; torn along its edge
  const wing = (W, d, far) => {
    const mat = far ? 'far' : 'wing', sd = far ? 40 : 10, D = k => d - k * 1.5, torn = (a, b, n, s) => { const out = []; for (let k = 1; k < n; k++) { const t = k / n; out.push(mid(mid(a, b, t), W.W, Math.sin(Math.PI * t) * 0.24 + (h(k, s, 3) < 0.4 ? 0.09 : 0) * (k % 2))); } return out; };
    [[W.f[0], W.f[1]], [W.f[1], W.f[2]], [W.f[2], W.f[3]]].forEach(([a, b], i) => {
      const rim = torn(a, b, 6, sd + i), m = rim[2], q = (c, k) => P(c, D(0.4 + i * 0.3) + k);
      M.poly([q(W.W, 0.8), q(a, -0.6), q(rim[0], -0.8), q(rim[1], -1), q(m, -1.3)], mat, { b: [0.05, 0.2, 0.3, 0.22, 0.02] }); M.poly([q(W.W, 0.8), q(m, -1.3), q(rim[3], -1.1), q(rim[4], -0.9), q(b, -0.6)], mat, { b: [-0.02, -0.1, 0.04, 0.1, 0.06] });
      after.push(() => { for (let k = 0; k < 9; k++) { const u = h(k, sd + i, 5), a1 = q(mid(W.W, mid(a, b, u), 0.24 + 0.5 * h(k, sd + i, 6)), 0), b1 = q(mid(a, b, u), -0.8); M.hair(a1, dir(a1, b1), Math.min((5 + 9 * h(k, sd + i, 7)) * 1.2, Math.hypot(b1.x - a1.x, b1.u - a1.u) * 0.72), REDW_HR.skin, (u < 0.5 ? 0.5 : 0.1) + 0.3 * h(k, 3, 8) - (far ? 0.25 : 0), 1, 0, 1.6); } [a, ...rim, b].forEach((c, k, L) => { if (k && h(k, sd + i, 21) < 0.7) M.line(q(L[k - 1], -0.7), q(c, -0.7), REDW_HR.raw[far || h(k, i, 22) < 0.55 ? 0 : 1], 1.8); }); });
    });
    const rim = torn(W.f[3], W.root, 6, sd + 7), q = (c, k) => P(c, D(1.4) + k), m = rim[2];
    M.poly([q(W.W, 0.8), q(W.f[3], -0.4), q(rim[0], -0.6), q(rim[1], -0.9), q(m, -1.2), q(W.E, 0.8)], mat, { b: [0.02, 0.12, 0.2, 0.14, 0, 0.04] }); M.poly([q(W.E, 0.8), q(m, -1.2), q(rim[3], -1), q(rim[4], -0.8), q(W.root, -0.4), q(W.flank, -0.4), q(W.S, 0.8)], mat, { b: [0, -0.1, 0, 0.05, -0.04, -0.06, 0] });
    after.push(() => { for (let k = 0; k < 12; k++) { const u = h(k, sd, 15), a1 = q(mid(mid(W.W, W.E, u), mid(W.f[3], W.root, u), 0.15 + 0.5 * h(k, sd, 16)), 0), b1 = q(mid(W.f[3], W.root, u), -0.6); M.hair(a1, dir(a1, b1), Math.min(6 + 10 * h(k, sd, 17), Math.hypot(b1.x - a1.x, b1.u - a1.u) * 0.7), REDW_HR.skin, 0.1 + 0.5 * h(k, 3, 18) - (far ? 0.2 : 0), 1, 0, 1.6); } });
    // the bones over it, and the light along the edge that goes first
    M.mass(P(W.S, d + 1), P(W.E, d + 1.5), 2.8 * S, 2 * S, 'bone'); M.mass(P(W.E, d + 1.5), P(W.W, d + 1), 2 * S, 1.45 * S, 'bone'); M.ball(P(W.E, d + 1.8), 2.1 * S, 'bone');
    W.f.forEach((c, i) => { M.mass(P(W.W, d + 1), P(W.kn[i], d + 0.6), 1.15 * S, 0.85 * S, 'bone'); M.mass(P(W.kn[i], d + 0.6), P(c, d), 0.85 * S, 0.45 * S, 'bone'); });
    tips.push(M.horn(P(W.W, d + 1.6), M.norm({ x: -Math.cos(W.fa) * 0.5 - 0.5, y: 0, u: 0.7 }), M.norm({ x: -1, y: 0, u: -0.4 }), 5.5 * S, 1 * S, 'claw', 3, 1.4));
    after.push(() => { const L = [W.S, W.E, W.W, W.kn[0], W.f[0]]; for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) { const c = mid(L[j], L[j + 1], k / 4), n = mid(L[j], L[j + 1], (k + 1) / 4); if (h(k + j * 4, sd, 31) < 0.12) continue; const a1 = P(c, d + 2), up = 1.5 * S * (1 - j * 0.2); a1.u += up; const b1 = P(n, d + 2); b1.u += up; M.line(a1, b1, REDW_HR.warm[clamp(Math.round((far ? 0.6 : 1.5) + 0.9 * h(k >> 1, j, 32) - (j === 0 ? 1 : 0)), 0, 3)], 3.4, true); } });
  };
  wing(J.wingF, -14, true);
  // the tail, and the barbed blade at its end
  const tl = J.tail, tw = k => (3 - k * 0.3) * S, tz = -2; for (let i = 0; i < tl.length - 1; i++) M.mass(P(tl[i], tz + i * 0.1), P(tl[i + 1], tz + i * 0.1), tw(i), tw(i + 1), 'hide');
  const te = tl[tl.length - 1], tb = tl[tl.length - 2], ta = Math.atan2(te.y - tb.y, te.x - tb.x), fw = { x: Math.cos(ta), y: Math.sin(ta) };
  for (const s of [1, -1]) { const n = { x: Math.cos(ta + s * 1.9), y: Math.sin(ta + s * 1.9) }; M.poly([te, { x: te.x + n.x * 5, y: te.y + n.y * 5 }, { x: te.x + fw.x * 9 + n.x * 1.4, y: te.y + fw.y * 9 + n.y * 1.4 }, { x: te.x + fw.x * 5, y: te.y + fw.y * 5 }].map(q => P(q, tz + 1)), 'horn', { b: s > 0 ? 0.24 : 0.02 }); }
  const leg = (hip, foot, d) => {
    const m = mid(hip, foot), L = Math.hypot(foot.x - hip.x, foot.y - hip.y) || 1, bend = Math.max(1.5, 6 - L * 0.25), knee = { x: m.x + (foot.y - hip.y) / L * bend, y: m.y - (foot.x - hip.x) / L * bend }, hock = { x: lerp(knee.x, foot.x, 0.55) - 2.2, y: lerp(knee.y, foot.y, 0.55) };
    M.mass(P(hip, d), P(knee, d), 3.4 * S, 2.3 * S, 'hide'); M.mass(P(knee, d), P(hock, d), 2 * S, 1.35 * S, 'hide'); M.mass(P(hock, d), P(foot, d), 1.35 * S, 1.1 * S, 'bone'); const f = dir(P(hock, d), P(foot, d)), curl = 1 - p.talon * 0.7;
    for (let i = 0; i < 3; i++) tips.push(M.horn(P(foot, d + (i - 1) * 1.6), M.norm({ x: f.x * 0.6 - 0.5, y: (i - 1) * 0.5, u: -0.3 - 0.4 * curl }), M.norm({ x: 0, y: 0, u: -1 }), (5.5 + (i === 1 ? 1.8 : 0)) * S, 1 * S, 'claw', 3, 1.5)); tips.push(M.horn(P(foot, d), M.norm({ x: 0.8, y: 0, u: -0.3 }), M.norm({ x: 0, y: 0, u: -1 }), 4 * S, 0.8 * S, 'claw', 2, 1.4));
    after.push(() => { for (let i = 0; i < 6; i++) { const q = P(mid(hip, knee, 0.1 + 0.8 * h(i, d, 41)), d + 2.4); q.x += (h(i, d, 42) - 0.5) * 5; M.hair(q, { x: 0.6, y: 0, u: -0.8 }, 3 + 2 * h(i, d, 43), REDW_HR.hide, 0.4 + 0.5 * h(i, d, 44), 1, 0, 3); } });
  };
  leg(J.hipF, J.footF, -4);
  // a deep chest, a belly of broad plates, the neck link by link
  const br = 1 + 0.05 * (p.breath || 0), nk = J.neck; M.mass(P(B(-6, 2)), P(B(5, -3)), 4.6 * S, 6.4 * S * br, 'hide'); M.ball(P(B(3, -5.4), 1), 4.6 * S * br, 'hide'); M.mass(P(B(-3, 4), 2.5), P(B(5, 0), 3), 3.4 * S, 4.4 * S * br, 'belly');
  for (let i = 0; i < 5; i++) { M.mass(P(nk[i]), P(nk[i + 1]), (3.5 - i * 0.3) * S, (3.2 - i * 0.3) * S, 'hide'); M.mass(P(nk[i], 1.6), P(nk[i + 1], 1.4), (2.3 - i * 0.2) * S, (2.1 - i * 0.2) * S, 'belly'); }
  // the head: one long closed wedge under a heavy brow, a hooked nose, two horns laid back
  M.mass(PH(H(-2, -0.4)), PH(H(3, -0.5)), 3.4 * S, 3 * S, 'hide'); M.mass(PH(H(3, -0.2)), PH(H(11, 1)), 2.7 * S, 1.15 * S, 'hide'); M.mass(PH(H(1, 1.6)), PH(H(8, 1.9)), 1.9 * S, 1 * S, 'belly'); M.mass(PH(H(0.4, -2.5), 0.8), PH(H(5.4, -1.7), 0.8), 1.5 * S, 0.9 * S, 'bone');
  tips.push(M.horn(PH(H(11.4, 0.6)), M.norm({ x: -0.8, y: 0, u: -0.4 }), M.norm({ x: 0.2, y: 0, u: -1 }), 3 * S, 0.9 * S, 'horn', 2, 1.4));
  const hA = (30 + p.look * 0.3 - p.lean * 0.3) * D2R; for (const [k, len, w, dd] of [[0, 18, 2, -1.2], [1, 14, 1.7, 1.2]]) { const a = hA + k * 0.18; tips.push(M.horn(PH(H(-1.5 + k * 1.2, -2.6), dd), M.norm({ x: Math.cos(a), y: 0, u: Math.sin(a) }), M.norm({ x: 1, y: 0, u: -0.25 }), len * S, w * S, 'horn', 4, 1.4)); }
  for (let i = 0; i < 3; i++) M.horn(PH(H(-2.5 + i * 1.6, 0.8 + i * 0.3), 2.4), M.norm({ x: 0.9, y: 0.2, u: -0.2 - i * 0.1 }), M.norm({ x: 1, y: 0, u: -0.3 }), (4.4 - i * 0.6) * S, 0.8 * S, 'horn', 2, 1.3);
  for (let i = 1; i < 5; i++) M.horn(P(nk[i], -0.4), M.norm({ x: 0.75, y: 0, u: 0.6 }), M.norm({ x: 1, y: 0, u: -0.2 }), (5.5 - i * 0.4) * S, 1 * S, 'horn', 2, 1.3);
  for (let i = 0; i < 5; i++) M.horn(P(B(4 - i * 2.6, -6.2 + i * 0.6), -0.4), M.norm({ x: 0.7, y: 0, u: 0.7 }), M.norm({ x: 1, y: 0, u: 0 }), (6 - i * 0.5) * S, 1.1 * S, 'horn', 2, 1.3);
  for (let i = 1; i < 7; i++) M.horn(P(tl[i], tz + 0.6), M.norm({ x: 0.6, y: 0, u: 0.8 }), M.norm({ x: 1, y: 0, u: 0 }), (4.2 - i * 0.45) * S, 0.9 * S, 'horn', 2, 1.3);
  leg(J.hipN, J.foot, 4); wing(J.wingN, 14, false); M.flush(); for (const f of after) f();
  // short strokes of scale, broken, along the way the skin lies; the plates of the belly, and what glows between them
  for (let i = 0; i < 34; i++) { const x = -8 + 14 * h(i, 1, 51), y = -7 + 9 * h(i, 2, 51), q = P(B(x, y), 6.5 * S * 0.8), r = P(B(x - 2, y + 0.4), 6.5 * S * 0.8); M.hair(q, dir(q, r), 3 + 3 * h(i, 3, 51), REDW_HR.hide, 0.3 + 0.65 * h(i, 4, 51) * (1 - (y + 7) / 14), 1, 0, 5); }
  for (let i = 0; i < 26; i++) { const k = h(i, 1, 52) * 4.6, j = Math.floor(k), c = mid(nk[j], nk[j + 1], k - j), a = Math.atan2(nk[j + 1].y - nk[j].y, nk[j + 1].x - nk[j].x), s = -0.4 - 2.2 * h(i, 2, 52), q = P({ x: c.x - Math.sin(a) * s * -1, y: c.y + Math.cos(a) * s }, 3), r = P({ x: c.x - Math.sin(a) * s * -1 - Math.cos(a), y: c.y + Math.cos(a) * s - Math.sin(a) }, 3); M.hair(q, dir(q, r), 2 + 3 * h(i, 3, 52), REDW_HR.hide, 0.35 + 0.6 * h(i, 4, 52), 1, 0, 4); }
  for (let i = 0; i < 8; i++) M.hair(P(mid(tl[i], tl[i + 1], h(i, 1, 53)), tz + 3), { x: 0.9, y: 0, u: 0.1 }, 4, REDW_HR.hide, 0.4 + 0.5 * h(i, 2, 53), 1, 0, 4);
  const plate = (c, a, w, i, n) => { if (i > 9 && i % 2) return; const q = s => P({ x: c.x - Math.sin(a) * s, y: c.y + Math.cos(a) * s }, 6), on = heat > 0.08 && i / n < heat * 1.3 + 0.12; M.line(q(i > 9 ? 1.8 : 1), q(w - 0.4 * (i % 2)), on ? REDW_HR.hot[clamp(Math.round(heat * 3.2 - 0.36 * i), 0, 3)] : REDW_HR.scute[i % 2], 7, true); };
  for (let i = 0; i < 10; i++) { const k = i * 0.47, j = Math.min(4, Math.floor(k)); plate(mid(nk[j], nk[j + 1], k - j), Math.atan2(nk[j + 1].y - nk[j].y, nk[j + 1].x - nk[j].x), 3.1 - i * 0.12, i, 10); } for (let i = 0; i < 6; i++) plate(B(6.4 - i * 1.9, 1 + i * 0.35), p.lean * D2R, 4.4, 10 + i, 10);
  M.eye(PH(H(3.4, -1.3), 3.2), { x: -0.2, y: 1, u: 0.1 }, 2, 2.4, p.blue > 0.2 || o.angry ? 0.85 : 0.6); M.dot(PH(H(10, 0.1), 2.4), REDW_HR.dark, 3); for (const q of tips) M.dot(q, REDW_HR.tip, 2);
  if (heat > 0.08) { const c = P(mid(nk[2], nk[3]), 3); M.glow(c, 8 + 7 * heat, 0.1 + 0.26 * heat, '#ff6a2a'); }
  sprKeep(st, true, p.blue > 0.02 ? { color: '#6ec8ff', a: 0.6 * p.blue } : o.tint, '#ffb070');
}
// (gone into the mist: the drawing as it is, dissolved from the top down, as js/foes/learn.js does it)
ART.duskwingGC3.draw = function (p, st, o) {
  const k = clamp(p.mist || 0, 0, 1); if (k <= 0.02 || typeof sgDissolve !== 'function') return reDwPaint(p, st, o); const keep = sprKeep;
  sprKeep = (s, line, tint, rim) => { sgDissolve(k, '#c4cce0', 57); for (const g of s.glow || []) g.a *= 1 - k; keep(s, false, tint, rim); }; try { reDwPaint(p, st, o); } finally { sprKeep = keep; }
};
for (const n of ['duskwingGC', 'duskwing']) Object.assign(ART[n], { noSwing: true, sheds: false });

// ---------------------------------------------------------------- how it moves
{
  const Q = o => Object.assign({}, WYV_BASE, { flap: 0 }, o), D = o => Q(Object.assign({ adv: 1 }, o)), L = {
    // over the road so low that its feet nearly touch; then thrown back on its wings to stop
    reDwDip: Q({ adv: 0.02, hov: 7, lean: 20, wing: 74, wF: 14, neck: -0.7, tailA: 0.5, talon: 0.1, yaw: 12 }), reDwSkim: Q({ adv: 0.62, hov: 10, lean: 20, wing: -18, wF: 12, spread: 0.6, neck: 0.5, tailA: 0.12, trail: 1, yaw: 4 }), reDwSkim2: Q({ adv: 0.86, hov: 13, lean: 14, wing: 62, wF: 20, spread: 0.3, neck: 0.3, tailA: 0.1, trail: 0.8, yaw: 2 }),
    reDwBrake: Q({ adv: 0.97, hov: 20, lean: -40, wing: 40, wN: 96, wF: -26, spread: 1, talon: 0.35, neck: -0.6, tailA: 0.5, bx: 3, yaw: 12, heat: 0.2 }),
    // Rake: hung on its open wings over them with one foot drawn up, the foot comes down through; then its own downstroke pikes it and the tail goes through underneath
    reDwRear: D({ adv: 0.98, hov: 30, lean: -44, wing: 88, wN: 42, wF: -34, spread: 1, talon: 0.2, swipe: 0.4, neck: -1, look: -18, tailA: 0.5, tailCurl: 0.3, bx: -4, yaw: 12, heat: 0.5 }), reDwHang: D({ adv: 0.98, hov: 38, lean: -54, wing: 96, wN: 40, wF: -40, spread: 1, talon: 0.5, swipe: 0.75, neck: -1.15, look: -28, tailA: 0.6, tailCurl: 0.4, bx: -9, yaw: 6, heat: 0.8 }),
    reDwTop: D({ adv: 0.98, hov: 41, lean: -58, wing: 104, wN: 36, wF: -42, spread: 1, talon: 0.6, swipe: 0.9, neck: -1.2, look: -32, tailA: 0.65, tailCurl: 0.5, bx: -11, yaw: 4, heat: 1 }), reDwRake: D({ hov: 13, lean: -14, wing: 84, wN: 26, wF: -36, spread: 1, talon: 0.5, swipe: 0.6, neck: -0.7, look: -26, tailA: 0.8, tailCurl: -0.1, bx: 16, heat: 1 }),
    reDwRakeS: D({ hov: 9, lean: -6, wing: 74, wN: 26, wF: -36, spread: 1, talon: 0.45, swipe: 0.8, neck: -0.5, look: -22, tailA: 0.9, tailCurl: -0.2, bx: 14, heat: 0.7 }), reDwPike: D({ adv: 0.99, hov: 30, lean: 30, wing: -26, wN: 0, wF: 26, spread: 1, talon: 0.2, neck: -0.3, look: 14, tailA: 0.95, tailCurl: 0.2, bx: -8, yaw: 6, heat: 0.4 }),
    reDwPike2: D({ adv: 0.99, hov: 35, lean: 36, wing: -10, wN: 0, wF: 30, spread: 1, talon: 0.25, neck: -0.5, look: 18, tailA: 1.15, tailCurl: 0.3, bx: -11, yaw: 4, heat: 0.6 }), reDwUnder: D({ hov: 28, lean: -66, wing: 104, wN: 34, wF: -34, spread: 1, talon: 0.3, neck: -0.7, look: -34, tailA: -2.1, tailCurl: 0, bx: 10, heat: 0.8 }),
    reDwUnderF: D({ hov: 36, lean: -78, wing: 112, wN: 34, wF: -34, spread: 1, talon: 0.35, neck: -0.8, look: -38, tailA: -2.7, tailCurl: -0.3, bx: 8, heat: 0.4 }), reDwOff: Q({ adv: 0.7, hov: 34, lean: -34, wing: 20, wF: 30, spread: 0.8, talon: 0.3, neck: -0.4, look: -14, tailA: -0.7, bx: 0, yaw: 8 }),
    // Flurry: past them on one foot, over their head, back at them with the other; over again with its back to them, and the tail comes round with all of it
    reDwHigh1: D({ adv: 0.94, hov: 46, lean: -24, wing: 100, wN: 30, wF: -30, spread: 0.9, talon: 0.4, swipe: 0.7, neck: -0.7, look: -20, tailA: 0.4, bx: -10, yaw: 8, heat: 0.7 }), reDwHigh2: D({ adv: 0.95, hov: 49, lean: -30, wing: 112, wN: 30, wF: -34, spread: 1, talon: 0.55, swipe: 0.9, neck: -0.9, look: -26, tailA: 0.5, bx: -14, yaw: 6, heat: 1 }),
    reDwFl1: D({ hov: 15, lean: -20, wing: 84, wN: 16, wF: -30, spread: 0.9, talon: 0.5, swipe: 0.4, neck: -0.9, look: -34, tailA: 0.7, tailCurl: -0.1, bx: 21, heat: 0.8 }), reDwFl1S: D({ hov: 18, lean: -8, wing: 30, wN: 10, wF: -20, spread: 1, talon: 0.45, swipe: 0.6, neck: -0.7, look: -24, tailA: 0.85, bx: 16, heat: 0.5 }),
    reDwOver: D({ hov: 60, lean: 12, wing: -30, wF: 20, spread: 1, talon: 0.3, neck: 0, look: 6, tailA: -0.2, bk: 0.5, yaw: 86, heat: 0.3 }), reDwOverB: D({ hov: 60, lean: 12, wing: -30, wF: 20, spread: 1, talon: 0.3, neck: 0, look: 6, tailA: -0.2, bk: 0.5, fl: 1, yaw: 86, heat: 0.3 }),
    reDwFar: D({ hov: 34, lean: -34, wing: 104, wN: 26, wF: -30, spread: 0.9, talon: 0.4, swipe: -0.6, neck: -0.8, look: -22, tailA: 0.4, bk: 1, fl: 1, yaw: 16, bx: -4, heat: 0.8 }), reDwFl2: D({ hov: 15.5, lean: -22, wing: 76, wN: 14, wF: -28, spread: 0.8, talon: 0.5, swipe: -0.4, neck: -1, look: -32, tailA: 0.6, bx: 22, bk: 1, fl: 1, heat: 0.8 }), reDwFl2S: D({ hov: 17, lean: -4, wing: 6, wF: -14, spread: 1, talon: 0.45, swipe: -0.6, neck: -0.6, look: -22, tailA: 0.85, bx: 14, bk: 1, fl: 1, heat: 0.4 }),
    reDwBack: D({ hov: 64, lean: 4, wing: -34, wF: 20, spread: 1, talon: 0.3, neck: -0.2, tailA: 0.2, bk: 0.5, fl: 1, yaw: 94, heat: 0.3 }), reDwBackB: D({ hov: 64, lean: 4, wing: -34, wF: 20, spread: 1, talon: 0.3, neck: -0.2, tailA: 0.2, bk: 0.5, yaw: 94, heat: 0.3 }),
    reDwLand: D({ adv: 0.98, hov: 26, lean: -14, wing: 96, wN: 24, wF: -24, spread: 0.9, talon: 0.3, neck: -0.5, look: -14, tailA: 0.9, tailCurl: 0.5, yaw: 150, bx: 14, heat: 0.4 }), reDwCoil: D({ adv: 0.97, hov: 20, lean: -22, wing: 40, wN: 20, wF: -20, spread: 0.8, talon: 0.25, neck: -0.7, look: -20, tailA: 1.15, tailCurl: 0.8, yaw: 170, bx: 12, heat: 0.7 }), reDwCoil2: D({ adv: 0.96, hov: 18, lean: -28, wing: 28, wN: 20, wF: -20, spread: 0.8, talon: 0.25, neck: -0.8, look: -24, tailA: 1.3, tailCurl: 1, yaw: 164, bx: 10, heat: 1 }),
    reDwLash: D({ hov: 11.5, lean: 22, wing: 92, wN: 24, wF: -30, spread: 0.8, talon: 0.3, neck: -0.6, look: -20, tailA: -0.56, yaw: 180, bx: 26, heat: 0.7 }), reDwLashF: D({ hov: 12, lean: 28, wing: 40, wN: 20, wF: -20, spread: 0.7, talon: 0.3, neck: -0.5, look: -16, tailA: -0.8, tailCurl: -0.4, yaw: 214, bx: 24, heat: 0.3 }), reDwLashO: Q({ adv: 0.96, hov: 24, lean: 4, wing: 74, wF: -14, spread: 0.6, talon: 0.2, neck: -0.3, tailA: -0.2, tailCurl: -0.2, yaw: 290, bx: 14 }), reDwLashO2: Q({ adv: 0.7, hov: 34, lean: -16, wing: 30, wF: 16, spread: 0.6, talon: 0.2, neck: -0.2, tailA: 0.1, yaw: 352, bx: 4 }), reDwLashO3: Q({ adv: 0.7, hov: 34, lean: -16, wing: 30, wF: 16, spread: 0.6, talon: 0.2, neck: -0.2, tailA: 0.1, yaw: -8, bx: 4 }),
    // Dive: one kick off the road and it's gone. Folded into a drop; opened, all of it, just over the road
    reDwCrouch: Q({ adv: 0.01, hov: 3, lean: -16, wing: 128, wN: 10, wF: -30, spread: 1, neck: -1, look: -24, tailA: 0.2, talon: 0, yaw: 14, heat: 0.4 }), reDwLeap: Q({ adv: 0.04, hov: 40, lean: -58, wing: -34, wF: 20, spread: 1, neck: 0.6, look: -10, tailA: -0.9, trail: 0.9, yaw: 8 }), reDwGone: Q({ adv: 0.3, hov: 262, lean: -66, wing: 10, wF: 20, spread: 0.8, neck: 0.8, tailA: -1, trail: 1 }), reDwGone2: D({ hov: 262, lean: 78, wing: -40, fold: 0.62, neck: 1, tailA: 0.2, trail: 1 }),
    reDwDrop: D({ hov: 92, lean: 82, wing: -40, fold: 0.66, neck: 1.1, tailA: 0.1, trail: 1, bx: 2, heat: 0.7 }), reDwDrop2: D({ hov: 44, lean: 62, wing: -30, fold: 0.5, neck: 0.9, tailA: 0.3, trail: 0.7, bx: -2, heat: 1 }), reDwOpen: D({ hov: 26, lean: 4, wing: 96, wN: 34, wF: -46, spread: 1, talon: 0.9, neck: -0.7, look: -24, tailA: 0.9, tailCurl: 0.2, bx: -16, heat: 1 }), reDwGrab: D({ hov: 12.2, lean: -4, wing: 96, wN: 46, wF: -52, spread: 1, talon: 1, neck: -0.9, look: -26, tailA: 1, bx: -14, heat: 1 }), reDwGrabS: D({ hov: 8, lean: -8, wing: 98, wN: 80, wF: -80, spread: 1, talon: 1, neck: -1, look: -30, tailA: 1.1, bx: -14, heat: 1 }),
    reDwGrabF: D({ hov: 17, lean: -18, wing: -14, wF: 18, spread: 1, talon: 0.7, neck: -0.5, look: -22, tailA: 0.6, bx: -12, heat: 0.4 }),
    // Snap: it lands and stands there, a heron in shallow water, its neck laid back between its wings; then nothing moves but the neck
    reDwLight: Q({ adv: 0.98, hov: 10, lean: -34, wing: 70, wN: 44, wF: -30, spread: 1, talon: 0.3, neck: -0.7, look: -12, tailA: 0.5, bx: -2, yaw: 10 }), reDwStand: D({ hov: 3.4, lean: -8, wing: 88, wN: 34, wF: -26, spread: 0.7, neck: -1.2, look: -6, tailA: 0.16, tailCurl: 0.3, bx: -6, yaw: 6, heat: 0.3 }), reDwStand2: D({ hov: 2.6, lean: -14, wing: 92, wN: 38, wF: -30, spread: 0.8, neck: -1.45, look: -2, tailA: 0.2, tailCurl: 0.5, bx: -8, yaw: 4, heat: 1 }),
    reDwPeck: D({ hov: 3, lean: 22, wing: 90, wN: 36, wF: -28, spread: 0.8, trail: 0.15, neck: 1.25, look: 6, tailA: 0.4, tailCurl: 0, bx: -4, heat: 1 }), reDwPeckS: D({ hov: 2.4, lean: 25, wing: 84, wN: 36, wF: -28, spread: 0.8, trail: 0.15, neck: 1.3, look: 2, tailA: 0.5, bx: -3, heat: 0.6 }), reDwPeckF: D({ hov: 4, lean: 2, wing: 76, wN: 24, wF: -20, spread: 0.6, neck: -0.6, look: -14, tailA: 0.2, bx: -6, heat: 0.2 }), reDwPush: Q({ adv: 0.9, hov: 3, lean: -14, wing: 124, wF: -16, spread: 1, neck: -0.7, tailA: 0.3, yaw: 10 }),
    // Wing Blade: hung on the far wing, the near one shut and stood up behind its shoulder; then all of it turns and the wing comes over like a felled mast
    reDwBank: Q({ adv: 0.95, hov: 24, lean: -20, wing: 84, wN: -4, sN: -2.6, wF: 40, spread: 1, neck: -0.5, look: -12, tailA: 0.4, yaw: -10 }), reDwDraw: D({ adv: 0.98, hov: 26, lean: -26, wing: 90, wN: -8, sN: -3.3, wF: 52, spread: 1, neck: -0.9, look: -20, tailA: 0.8, tailCurl: 0.4, yaw: -24, bx: -4, heat: 0.6 }), reDwDraw2: D({ adv: 0.98, hov: 30, lean: -34, wing: 90, wN: -20, sN: -3.3, wF: 62, spread: 1, neck: -1.1, look: -26, tailA: 1, tailCurl: 0.5, yaw: -32, bx: -8, heat: 1 }),
    reDwTurn: D({ hov: 22, lean: -4, wing: 90, wN: 34, sN: -3.2, wF: -10, spread: 1, neck: -0.5, look: -18, tailA: 0.5, yaw: -12, bx: 2, heat: 1 }), reDwCut: D({ hov: 9, lean: 24, wing: 90, wN: 122, sN: -3.2, wF: -44, spread: 1, neck: 0.1, look: -14, tailA: 0.5, talon: 0.2, yaw: 12, bx: 3, heat: 1 }), reDwCutS: D({ hov: 7, lean: 28, wing: 90, wN: 130, sN: -3, wF: -52, spread: 1, neck: 0.2, look: -12, tailA: 0.6, talon: 0.2, yaw: 18, bx: 3, heat: 0.7 }), reDwPull: D({ adv: 0.98, hov: 16, lean: 2, wing: 80, wN: 60, sN: -2, wF: -30, spread: 1, neck: -0.4, look: -14, tailA: 0.4, talon: 0.1, yaw: 24, bx: 0, heat: 0.2 }),
    // Gale: hung in the air with both wings behind it; every stroke throws them right down in front
    reDwGa0: Q({ hov: 42, lean: -40, wing: 108, wN: 14, wF: -30, spread: 1, neck: -1, look: -18, tailA: 0.5, tailCurl: 0.3, talon: 0.25, bx: -4, yaw: 10, heat: 0.6 }), reDwGa1: Q({ hov: 42, lean: -50, wing: 96, wN: 8, wF: -34, spread: 1, neck: -1.1, look: -22, tailA: 0.6, tailCurl: 0.3, talon: 0.3, bx: -8, yaw: 4, heat: 0.9 }), reDwGaS1: Q({ hov: 50, lean: -14, wing: 204, wN: 6, wF: -26, spread: 0.9, neck: -0.3, look: -10, tailA: 0.8, talon: 0.35, bx: 4, yaw: 2, heat: 0.5 }), reDwGaR: Q({ hov: 45, lean: -36, wing: 110, wN: 10, wF: -30, spread: 0.7, neck: -0.8, tailA: 0.5, talon: 0.3, bx: -2, yaw: 2, heat: 0.7 }),
    reDwGa3: Q({ hov: 48, lean: -60, wing: 84, wN: 0, wF: -34, spread: 1, neck: -1.25, look: -28, tailA: 0.5, tailCurl: 0.5, talon: 0.4, bx: -12, yaw: 2, heat: 1 }), reDwGaS3: Q({ hov: 56, lean: 6, wing: 216, wN: 6, wF: -22, spread: 1, neck: 0.1, look: -4, tailA: 1.1, talon: 0.5, bx: 12, heat: 0.8 }), reDwGaF: Q({ hov: 50, lean: -4, wing: 226, wN: 4, wF: -18, spread: 0.7, neck: 0, tailA: 0.8, talon: 0.4, bx: 10, heat: 0.3 }), reDwGaE: Q({ hov: 34, lean: -14, wing: 110, wF: -16, spread: 0.6, neck: -0.3, tailA: 0.3, bx: 3 }),
  };
  // every pose it has, in both of its drawings' lists, with nothing left out of any
  const WP = WYV_POSES, OP = ART.duskwing.poses; Object.assign(WP, L); const N = new Set(); for (const k in WP) for (const c in WP[k]) N.add(c); for (const c of ['wN', 'wF', 'sN', 'sF', 'heat', 'mist', 'bk', 'fl']) N.add(c);
  for (const k in WP) for (const c of N) if (WP[k][c] === undefined) WP[k][c] = 0; for (const k in WP) if (!OP[k]) OP[k] = Object.assign({}, WP[k]); for (const k in OP) for (const c of N) if (OP[k][c] === undefined) OP[k][c] = 0;
  for (const c of ['wN', 'wF', 'sN', 'sF', 'heat']) WYV_BASE[c] = 0;
  const home = [[0.34, 'reDwOff', 0.2, 'out'], [0.68, 'home', 0.34]];
  reKeys('rake', { lead: [[0.14, 'reDwDip', 0.14, 'out'], [0.36, 'reDwSkim', 0.22, 'in'], [0.5, 'reDwSkim2', 0.14, 'lin'], [0.66, 'reDwBrake', 0.16, 'out']], blows: [
    [[-0.32, 'reDwRear', 0.2, 'out'], [-0.2, 'reDwHang', 0.12], [-0.1, 'reDwTop', 0.1], [0, 'reDwRake', 0.1, 'in'], [0.1, 'reDwRakeS', 0.1, 'out']], [[-0.2, 'reDwPike', 0.12, 'out'], [-0.1, 'reDwPike2', 0.1], [0, 'reDwUnder', 0.1, 'in'], [0.14, 'reDwUnderF', 0.14, 'out']]], tail: home });
  reKeys('flurry', { lead: [[0.12, 'reDwDip', 0.12, 'out'], [0.34, 'reDwSkim', 0.22, 'in'], [0.52, 'reDwSkim2', 0.18, 'lin'], [0.76, 'reDwHigh1', 0.24, 'out']], blows: [
    [[-0.1, 'reDwHigh2', 0.3], [0, 'reDwFl1', 0.1, 'in'], [0.08, 'reDwFl1S', 0.08, 'out']], [[-0.2, 'reDwOver', 0.12, 'out'], [-0.19, 'reDwOverB', 0.01], [-0.09, 'reDwFar', 0.1, 'lin'], [0, 'reDwFl2', 0.09, 'in'], [0.09, 'reDwFl2S', 0.09, 'out']],
    [[-0.6, 'reDwBack', 0.17, 'out'], [-0.59, 'reDwBackB', 0.01], [-0.42, 'reDwLand', 0.17, 'in'], [-0.24, 'reDwCoil', 0.18, 'out'], [-0.1, 'reDwCoil2', 0.14], [0, 'reDwLash', 0.1, 'in'], [0.14, 'reDwLashF', 0.14, 'out']]], tail: [[0.34, 'reDwLashO', 0.2], [0.58, 'reDwLashO2', 0.24], [0.59, 'reDwLashO3', 0.01], [0.84, 'flyOut', 0.25], [1.12, 'home', 0.28, 'out']] });
  reKeys('dive', { lead: [[0.14, 'reDwCrouch', 0.14, 'out'], [0.24, 'reDwLeap', 0.1, 'in'], [0.5, 'reDwGone', 0.26, 'in'], [0.6, 'reDwGone2', 0.1]], blows: [[[-0.18, 'reDwGone2', 0.4], [-0.17, 'reDwDrop', 0.01], [-0.1, 'reDwDrop2', 0.07, 'lin'], [-0.05, 'reDwOpen', 0.05, 'lin'], [0, 'reDwGrab', 0.05, 'in'], [0.16, 'reDwGrabS', 0.16, 'out']]], tail: [[0.34, 'reDwGrabF', 0.18, 'in'], [0.54, 'flyOut', 0.2, 'out'], [0.76, 'home', 0.22]] });
  reKeys('dwSnap', { lead: [[0.12, 'reDwDip', 0.12, 'out'], [0.36, 'reDwSkim', 0.24, 'in'], [0.52, 'reDwLight', 0.16, 'out']], blows: [[[-0.4, 'reDwStand', 0.14, 'in'], [-0.1, 'reDwStand2', 0.3], [0, 'reDwPeck', 0.1, 'in'], [0.14, 'reDwPeckS', 0.14, 'out']]], tail: [[0.34, 'reDwPeckF', 0.2], [0.46, 'reDwPush', 0.12, 'out'], [0.6, 'flyOut', 0.14, 'in'], [0.7, 'home', 0.1]] });
  reKeys('dwBlade', { lead: [[0.14, 'reDwDip', 0.14, 'out'], [0.4, 'reDwSkim', 0.26, 'in'], [0.54, 'reDwSkim2', 0.14, 'lin'], [0.76, 'reDwBank', 0.22, 'out']], blows: [[[-0.36, 'reDwDraw', 0.28, 'out'], [-0.12, 'reDwDraw2', 0.24], [-0.06, 'reDwTurn', 0.06, 'in'], [0, 'reDwCut', 0.06, 'lin'], [0.18, 'reDwCutS', 0.18, 'out']]], tail: [[0.44, 'reDwPull', 0.26], [0.7, 'reDwPush', 0.2, 'out'], [0.88, 'flyOut', 0.18], [1.14, 'home', 0.26]] });
  reKeys('dwGale', { lead: [[0.24, 'gaLift', 0.24], [0.62, 'reDwGa0', 0.38, 'out'], [0.92, 'gaBeat0', 0.26, 'in'], [1.3, 'reDwGaR', 0.38]], blows: [
    [[-0.66, 'reDwGa1', 0.34], [-0.3, 'reDwGaS1', 0.2, 'in'], [-0.16, 'reDwGaR', 0.14, 'out'], [0.02, 'reDwGaS1', 0.18, 'in']], [[-0.08, 'reDwGaF', 0.22, 'out'], [0.12, 'reDwGaR', 0.2]], [[-0.46, 'reDwGa3', 0.22, 'out'], [-0.35, 'reDwGa3', 0.11], [-0.24, 'reDwGaS3', 0.11, 'in'], [0.02, 'reDwGaF', 0.26, 'out']]], tail: [[0.4, 'reDwGaE', 0.34], [0.9, 'home', 0.5]] });
}
for (const [k, h] of [['rake', 236], ['flurry', 240], ['dive', 240], ['dwBlade', 236], ['dwSnap', 200], ['dwMist', 240]]) MOVES[k].camTall = h;

// ---------------------------------------------------------------- the air, torn like the skin of a tent: an ember edge, the last of the light behind it, and on the other side the skin itself, hanging down
// path: k (0..1) -> [x, y]; o: { n: how many steps, w: half as wide as it opens, fl: how far the skin hangs, tongues: torn into so many, prof, run: how long it takes to run along it, shut: from which part of its life it closes }
function reDwGash(q, e, u, dt, path, o) {
  const n = Math.ceil(o.n), sd = (e.seed || 1) + (o.sd || 0), shut = easeIn(bxFade(u, o.shut == null ? 0.52 : o.shut)), run = o.run == null ? 0.05 : o.run, vn = A2FX.vn, a = path(0.46), b = path(0.54), side = b[0] < a[0] ? -1 : 1;
  for (let i = 0; i <= n; i++) {
    const k = i / n, age = dt - run * k; if (age <= 0) break; const [x, y] = path(k), P0 = path(Math.max(0, k - 0.012)), P1 = path(Math.min(1, k + 0.012)), L = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) || 1, nx = -(P1[1] - P0[1]) / L * side, ny = (P1[0] - P0[0]) / L * side;
    const pf = o.prof ? o.prof(k) : Math.pow(Math.sin(Math.PI * Math.pow(k, 0.85)), 0.75), W = o.w * pf * (0.7 + 0.6 * vn(k * 15, 3, sd)) * bxPop(age, 0.06) * (1 - shut) * (hash2(Math.floor(i / 3), 8, sd) < 0.24 ? 0.62 : 1), cr = vn(k * 30, 9, sd);
    const F = o.fl * pf * (o.tongues ? 0.24 + 0.96 * Math.pow(Math.abs(Math.sin(Math.PI * (o.tongues * k + 0.06))), 0.7) : 0.7 + 0.6 * vn(k * 7, 5, sd)) * (0.3 + 0.7 * smooth(clamp(age / 0.2, 0, 1))) * (1 - shut) * (0.8 + 0.34 * hash2(Math.floor(i / 7), 4, sd));
    if (W < 0.6) { if (pf > 0.12 && shut < 0.92) fxPx(q, Math.round(x), Math.round(y), REDW_E[2]); continue; }
    for (let s = -W; s <= W + F; s += 0.55) {
      let Y = y + ny * s, c;
      if (s > W) { const z = (s - W) / F; Y += (s - W) * 0.32; c = F * (1 - z) < 0.8 ? REDW_E[hash2(i >> 1, 6, sd) > 0.4 ? 2 : 1] : REDW_S[z < 0.15 ? 5 : z < 0.34 ? 4 : z < 0.64 ? (cr > 0.62 ? 2 : 3) : cr > 0.55 ? 1 : 2]; }
      else { const v = (s + W) / (2 * W); c = s < -W + 1.05 ? REDW_E[age < 0.07 ? 4 : hash2(i, 7, sd) > 0.22 ? 3 : 2] : v < 0.2 ? REDW_E[1] : v < 0.44 ? REDW_E[0] : cr > 0.64 ? REDW_S[1] : REDW_S[0]; }
      fxPx(q, Math.round(x + nx * s), Math.round(Y), c);
    }
  }
}
Object.assign(FX_KINDS, {
  // Rake: a flap of it ripped down by three claws, so it hangs in three tongues
  reDwFlap: EnPaint.wrap((q, e, u, dt) => { const R = e.R, D = e.dir; reDwGash(q, e, u, dt, k => [e.x + D * R * (-0.6 + 1.24 * k + 0.16 * Math.sin(Math.PI * k)), e.fy - R * (1.78 - 1.5 * k)], { n: R * 3.6, w: R * 0.17, fl: R * 0.42, tongues: 3 }); }),
  // the tail from below: a long low hook that starts at the road and comes up past them
  reDwHook: EnPaint.wrap((q, e, u, dt) => { const R = e.R, D = e.dir; reDwGash(q, e, u, dt, k => [e.x + D * R * (-1.2 + 2.6 * k), e.fy - 4 - R * 1.3 * Math.pow(k, 3.4)], { n: R * 5.4, w: R * 0.14, fl: R * 0.27, tongues: 5, run: 0.07, prof: k => Math.pow(k, 0.8) * Math.pow(clamp((1 - k) / 0.1, 0, 1), 0.6) }); }),
  // Flurry: a short low one from each side, across each other
  reDwCross: EnPaint.wrap((q, e, u, dt) => { const R = e.R, D = e.dir; reDwGash(q, e, u, dt, k => [e.x + D * R * (-0.98 + 1.96 * k), e.fy - R * (1.36 - 1.12 * k) - R * 0.1 * Math.sin(Math.PI * k)], { n: R * 4, w: R * 0.12, fl: R * 0.2, shut: 0.62 }); }),
  // and the tail right round behind them: a strap of it, thin where it starts, wide where it ends, open toward you
  reDwLoop: EnPaint.wrap((q, e, u, dt) => { const R = e.R, D = e.dir; reDwGash(q, e, u, dt, k => { const a = -0.05 + 3.3 * k; return [e.x - D * Math.cos(a) * R * (1.02 + 0.5 * k * k), e.fy - R * 0.42 - Math.sin(a) * R * (0.5 + 0.12 * k) + R * 0.16 * k * k]; }, { n: R * 5.6, w: R * 0.17, fl: R * 0.3, tongues: 5, run: 0.09, prof: k => (0.1 + 0.9 * Math.pow(k, 1.1)) * Math.pow(clamp((1 - k) / 0.1, 0, 1), 0.6) }); }),
  // Wing Blade: one long one from over their heads down into the road
  reDwFell: EnPaint.wrap((q, e, u, dt) => { const R = e.R, D = e.dir; reDwGash(q, e, u, dt, k => [e.x + D * R * (-0.2 + 0.52 * k + 0.3 * Math.sin(Math.PI * k * 0.9)), e.fy + 2 - R * 2.5 * (1 - k)], { n: R * 4.4, w: R * 0.19, fl: R * 0.34, run: 0.06, prof: k => Math.pow(Math.sin(Math.PI * Math.pow(k, 1.25) * 0.94), 0.7) }); }),
  // a barb: only a splinter of it, the way the barb went
  reDwSplit: EnPaint.wrap((q, e, u, dt) => { const R = e.R, c = Math.cos(e.a), s = Math.sin(e.a); reDwGash(q, e, u, dt, k => [e.x + c * R * (k * 2 - 1), e.fy - Math.max(20, R * s + 1) + s * R * (k * 2 - 1)], { n: R * 3.4, w: R * 0.12, fl: R * 0.26, tongues: 2, run: 0.04, shut: 0.45 }); }),
  // Snap: a slit pulled shut from both ends, gathered into pleats like a sack that's been tied
  reDwSeam: EnPaint.wrap((q, e, u, dt) => {
    const R = e.R, D = e.dir, sd = e.seed || 1, sh = smooth(clamp((dt - 0.05) / 0.2, 0, 1)), gone = bxFade(u, 0.66), L = R * 1.45, at = k => [e.x + D * L * (k * 2 - 1), e.fy - 20 - 5 * Math.sin(Math.PI * k) * D * (k - 0.3)], nf = 9, m = Math.ceil(L * 2.4);
    for (let i = 0; i <= m; i++) { const k = i / m, md = Math.pow(Math.sin(Math.PI * k), 0.7), [x, y] = at(k), gap = R * 0.17 * md * (1 - 0.86 * sh) * (1 - gone); for (const s of [-1, 1]) { const ph0 = k * nf + (s > 0 ? 0.4 : 0) + 0.5 * A2FX.vn(k * 5, 2 + s, sd), h = (3 + 9 * sh) * md * (0.62 + 0.38 * Math.pow(Math.abs(Math.sin(Math.PI * ph0)), 0.6)) * clamp(dt / 0.05, 0, 1) * (1 - gone); for (let j = 0; j < h; j += 0.7) { const ph = ph0 - (k - 0.5) * 0.09 * j, p = ph - Math.floor(ph), c = h - j < 1 ? 1 : p < 0.2 ? 5 : p < 0.42 ? 4 : p < 0.66 ? 3 : p < 0.86 ? 1 : 0; if (j > 3 && hash2(i, Math.round(j), sd) < 0.5 * j / 14) continue; fxPx(q, Math.round(x), Math.round(y + s * (gap + 1 + j)), REDW_S[s > 0 ? Math.max(0, c - 1) : c]); } } }
    const n = Math.ceil(L * 2.6); for (let i = 0; i <= n; i++) { const k = i / n, [x, y] = at(k), md = Math.pow(Math.sin(Math.PI * k), 0.8), w = R * 0.17 * md * clamp(dt / 0.04, 0, 1) * (1 - 0.86 * sh) * (1 - gone); if (hash2(i >> 1, 5, sd) < gone) continue; for (let s = -w; s <= w; s += 0.6) fxPx(q, Math.round(x), Math.round(y + s), s < -w + 1 ? REDW_E[dt < 0.09 ? 4 : 3] : s < -w * 0.2 ? REDW_E[0] : REDW_S[0]); if (w < 0.7 && md > 0.2) fxPx(q, Math.round(x), Math.round(y), REDW_E[2]); }
  }),
  // ------- the road's dust, and what its wings do with it
  // a front of it rolling along the road, with the ribs of the wing that pushed it and its edge scalloped the same way: { x0, x1, y: the floor, H, W, dir, arr: when it gets there, hold, fall, lip: how far it hangs over, fold: it goes right over, n: ribs }
  reDwFront: EnPaint.wrap((q, e, u, dt) => {
    const T = e.T || (e.T = RE_G()), D = e.dir, sd = (e.seed || 1) % 50 + 9, k = clamp(dt / e.arr, 0, 1), s = Math.max(0, dt - e.arr), die = clamp((s - e.hold) / e.fall, 0, 1), cx = (dt < e.arr ? lerp(e.x0, e.x1, lerp(k, k * k, 0.35)) : e.x1 + D * (e.past || 26) * (1 - Math.exp(-s * 4))), H = e.H * (0.34 + 0.66 * smooth(k)) * (1 - 0.7 * easeIn(die)), W = e.W * (0.5 + 0.5 * k) * (1 + 0.3 * die), over = e.fold ? smooth(clamp((s + 0.05) / 0.22, 0, 1)) : 0, per = W / (e.n || 4), fr = z => z - Math.floor(z), vn = A2FX.vn, cv = y => 0.5 * y + 0.012 * y * y;
    const lip = (e.lip || 0.34) * e.H * smooth(clamp((dt - e.arr * 0.35) / (e.arr * 0.65), 0, 1)) * (1 + 0.45 * over), dr = 0.46 + 0.3 * over;
    for (let i = -Math.ceil(W); i <= lip; i++) {
      const f = clamp((i + W) / W, 0, 1), z = i > 0 ? i / Math.max(1, lip) : 0, rag = Math.pow(Math.abs(Math.sin(i * 0.42 + 2.2 * vn(i * 0.1, 7, sd))), 0.7), top = i <= 0 ? (b => b * (1 - 0.22 * Math.sin(Math.PI * fr((-i + cv(b)) / per + 0.12)) * (1 - f * f * 0.8)) + (vn(i * 0.13 + 50, dt * 7, sd) - 0.5) * 0.12 * H * f)(H * (e.fold ? lerp(Math.pow(f, 1.35), smooth(clamp(f * 1.04, 0, 1)), 0.85) : Math.pow(f, 1.2))) : H * (1 - dr * (e.fold ? Math.pow(z, 2.6) : z * z)), bot = i > 0 ? Math.max(0, H * (0.74 - dr * 0.72 * (e.fold ? Math.pow(z, 2.6) : z * z) - (0.1 + 0.2 * Math.min(1, z * 2.4)) * rag - over * (0.1 + 0.5 * rag) * smooth(clamp((s - 0.02) / 0.16, 0, 1))) * (1 - 0.12 * z)) : 0, X = Math.round(cx + D * i);
      for (let y = Math.floor(bot); y <= top; y++) {
        const fc = -0.3 * H * Math.sin(Math.PI * clamp(y / (H * 0.8), 0, 1)) * (0.3 + 0.7 * k); if (i <= 0 && i > fc) { if (e.H > 16 && y > 2 && i < fc + 7 - 3 * hash2(y, 4, sd) && die < 0.4) fxPx(q, X, Math.round(e.y - y), T[0]); continue; } if (i > 0 && over && y < H * (0.6 - dr * 0.72 * z * z) && vn(i * 0.55, y * 0.03 + s * 5, sd + 5) < 0.36 + 0.7 * s + 0.6 * (1 - z) * (1 - z)) continue; const Y = Math.round(e.y - y), h = hash2(X, Y, sd); if (h * 0.6 + 0.4 * vn(X * 0.2, Y * 0.2, sd) < die * 1.05 || (f < 0.34 && h > f * 3) || (y < 3 && h < 0.4)) continue;
        const ph = fr((-i + cv(y)) / per + 0.12), gr = vn(-i * 0.2 + cv(y) * 0.2 + 60, y * 0.09 - dt * 11, sd + 2), l = (i > 0 ? 2.5 - 1.6 * (top - y) / Math.max(4, top - bot) - 0.5 * z : i > -10 && e.fold ? lerp(3.5 - 2.8 * ph, 2.5 - 1.6 * (top - y) / Math.max(4, H * 0.26), (i + 10) / 10) : 3.5 - 2.8 * ph) + (gr - 0.5) * 1.9 + (h - 0.5) * 0.8 - (y < 6 ? 0.6 : 0);
        const c = top - y < 1.4 ? (h < 0.3 + 0.5 * f ? 4 : 3) : i <= 0 && y < H * (e.fold ? 0.6 : 0.8) && i > fc - 2.2 ? 0 : i <= 0 && y < H * (e.fold ? 0.66 : 0.8) && i > fc - 5 ? 1 : i > 0 && y - bot < 2 ? 0 : l > 3.7 ? 4 : l > 2.6 ? 3 : l > 1.5 ? 2 : l > 0.5 ? 1 : 0; fxPx(q, X, Y, T[e.H > 16 ? c : Math.max(1, Math.min(3, c + (c < 2 ? 1 : 0)))]);
      }
    }
    // the top of it is always being blown off
    for (let i = 0; i < 16; i++) { const h = m => hash2(i, m, sd), a = (dt * 2.2 + h(1)) % 0.4, y = H * (0.66 + 0.4 * h(2)) + a * 34 - 210 * a * a, x = cx + D * (-W * 0.4 * h(6) + a * (110 + 120 * h(3))), n = 3 + Math.round(5 * h(5)); if (y < 0 || die > h(4) || k < 0.25) continue; for (let b = 0; b < n; b++) fxPx(q, Math.round(x - D * b), Math.round(e.y - y - b * 0.12), b < 1 ? T[4] : b < n * 0.5 ? T[3] : T[2]); }
  }),
  // where it came down with its wings open: the dust pressed out to both sides in two fans, the ribs left clean in them, a rim round the outside     { x, y, R, life, floor: true }
  reDwPress: EnPaint.wrap((q, e, u, dt) => {
    const T = e.T || (e.T = RE_G()), R = e.R, ry = 0.34, open = 1 - Math.pow(1 - clamp(dt / 0.16, 0, 1), 2), gone = bxFade(u, 0.6), sd = e.seed || 5, RB = [-1.12, -0.62, -0.1, 0.44, 0.98];
    for (let j = -Math.ceil(R * ry); j <= R * ry; j++) for (let i = -Math.ceil(R); i <= R; i++) {
      if (e.side && i * e.side < 0) continue; const nx = Math.abs(i) / R, ny = j / (R * ry), d = Math.hypot(nx, ny), a = Math.atan2(ny, nx); if (d > open || a < RB[0] - 0.05 || a > RB[4] + 0.05 || d < 0.2) continue; const h = hash2(i, j, sd); if (hash2(i >> 1, j, sd + 1) < gone) continue; let m = 0; while (m < 3 && a > RB[m + 1]) m++; const f = clamp((a - RB[m]) / (RB[m + 1] - RB[m]), 0, 1), edge = 0.99 - 0.2 * Math.sin(Math.PI * f), rib = Math.min(f, 1 - f) * (RB[m + 1] - RB[m]) * d; if (d > edge) continue;
      const X = Math.round(e.x + i), Y = Math.round(e.y + j), br = hash2(Math.floor(a * 14), nx > 0 && i < 0 ? 3 : 4, sd); if (d > edge - 0.05) { if (br > 0.14) fxPx(q, X, Y, T[j < 0 ? (d > edge - 0.022 ? 2 : 1) : d > edge - 0.022 ? 3 : 2]); continue; } if (rib < 0.02 && d > 0.3 + 0.2 * br) { fxPx(q, X, Y, T[f < 0.5 ? 2 : 0]); continue; } if (h < 0.3 + 0.62 * smooth(clamp((d - 0.24) / 0.6, 0, 1))) fxPx(q, X, Y, T[h < 0.05 ? 2 : d > edge - 0.12 ? 0 : 1]);
    }
  }),
  // its shadow: over the road and over them, wide and thin while it's high; then small and dark, and it stays on one of them     { x0, x1, y, L: until it lands, life, floor: true }
  reDwShade: (q, e, u, dt) => {
    const L = e.L, k = clamp(dt / L, 0, 1), a = clamp(k / 0.5, 0, 1), b = smooth(clamp((k - 0.5) / 0.34, 0, 1)), op = clamp((dt - L + 0.08) / 0.08, 0, 1), far = e.x1 + Math.sign(e.x1 - e.x0) * 70, X = lerp(lerp(e.x0, far, smooth(a)), e.x1, b), sz = lerp(lerp(3, 2.3, a), 0.5, b) + 0.7 * op, fd = b * (1 - op), al = lerp(0.14, 0.3, a) + 0.3 * b, R = 46 * sz; if (dt > L + 0.02) return;
    q.fillStyle = `rgba(8,4,14,${(al * clamp(dt / 0.1, 0, 1)).toFixed(3)})`; const w = 1 - 0.74 * fd; for (let j = -Math.ceil(R * 0.26); j <= R * 0.34; j++) { const v = j / (R * 0.3), y = Math.round(e.y + j); let x = v < -0.8 ? 0 : v < -0.1 ? w * (0.3 + 0.7 * clamp((v + 0.8) / 0.5, 0, 1)) : w * (1 - 0.62 * clamp((v + 0.1) / 0.6, 0, 1)) * (0.8 + 0.2 * Math.abs(Math.sin(v * 9))); if (v > 0.5) x = 0.13 * (1 - (v - 0.5) / 0.62); if (x <= 0) continue; const h = Math.round(R * x); q.fillRect(Math.round(X) - h, y, h * 2 + 1, 1); }
  },
  // a barb standing in the road, still shaking      { x, y, a: which way it points, len, life }
  reDwStuck: (q, e, u, dt) => { const a = e.a + 0.2 * Math.sin(dt * 58) * Math.exp(-dt * 8), up = u > 0.8 ? Math.round((u - 0.8) * 5 * e.len) : 0; q.fillStyle = 'rgba(8,4,14,0.45)'; q.fillRect(Math.round(e.x - 5), Math.round(e.y), 11, 2); reDwBarb(q, e.x + Math.cos(a) * 2, e.y + Math.sin(a) * 2, a, e.len, clamp(1 - dt / 0.3, 0, 1) * 0.8, 3, up); q.fillStyle = REDW_S[0]; q.fillRect(Math.round(e.x - 2), Math.round(e.y), 5, 1); },
});
// a barb of its hide as long as a forearm: x, y the point of it. hot: how much of it glows; skip: this much of the point is in the ground; cut: this much of the other end is gone
function reDwBarb(q, x, y, a, len, hot = 0, skip = 0, cut = 0) {
  const c = Math.cos(a), s = Math.sin(a), fl = c < 0 ? -1 : 1; for (let i = len - cut - 1; i >= skip; i -= 0.5) { const f = i / len, up = 0.4 + 3.1 * Math.pow(Math.sin(Math.PI * Math.min(1, f * 0.94 + 0.04)), 0.8), dn = f < 0.3 ? 0.5 + 7 * f : (1 - Math.max(0, (f - 0.7) / 0.3) * 0.7) * (1.6 + 4 * (1 - ((f - 0.3) * 4.6 % 1))), bend = 7 * (f - 0.35) * (f - 0.35); for (let b = -up; b <= dn; b += 0.6) { const X = x - c * i - s * (b + bend) * fl, Y = y - s * i + c * (b + bend) * fl; q.fillStyle = b < -up + 0.7 ? (hot > 0.15 + f * 0.9 ? REDW_E[hot > 0.7 && f < 0.35 ? 4 : 3] : f < 0.3 ? REDW_E[2] : REDW_S[5]) : b > dn - 0.8 ? REDW_S[0] : b < -up * 0.3 ? REDW_S[3] : b < 0.6 ? REDW_S[2] : REDW_S[1]; q.fillRect(Math.round(X), Math.round(Y), 1, 1); } }
}
// far off and coming: it, seen from the front, as small as it has to be. s: 1 is about as tall as it is; fold: its wings go back until it's a drop
function reDwFarOff(q, x, y, s, fold, fl) {
  const w = 1 - 0.8 * fold, P = [[0, -5], [7, -9 - fl * 5], [17, -12 - fl * 9], [31, -2 + fl * 6], [23, 1 + fl * 2], [17, -1], [12, 5], [7, 3], [3, 9], [1.4, 24]], pt = (p, d) => [x + d * p[0] * w * s, y + (p[1] - fold * p[0] * 0.55) * s]; rePoly(q, [...P.map(p => pt(p, 1)), ...P.slice(1).reverse().map(p => pt(p, -1))], REDW_S[0]);
  if (s > 0.16) for (const d of [1, -1]) for (let i = 0; i < 3; i++) { const A = pt(P[i], d), B = pt(P[i + 1], d), n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]))); for (let j = 0; j <= n; j++) { if (hash2(j, i, 5) < 0.2) continue; q.fillStyle = REDW_E[d > 0 ? 3 : 2]; q.fillRect(Math.round(lerp(A[0], B[0], j / n)), Math.round(lerp(A[1], B[1], j / n)), 1, 1); } }
  if (s > 0.4) { q.fillStyle = '#ff5a3a'; q.fillRect(Math.round(x - 1), Math.round(y - 5 * s), 1, 1); q.fillRect(Math.round(x + 1), Math.round(y - 5 * s), 1, 1); }
}
// the air it presses down when it beats low over the road: dust out to both sides, flat
const reDwDown = (T, x, y, s = 1) => { for (const d of [1, -1]) Fx.kind('reDwFront', { floor: true, x, x0: x + d * 5, x1: x + d * 24 * s, y, H: 9.5 * s, W: 20 * s, dir: d, arr: 0.16, hold: 0.02, fall: 0.34, lip: 0.5, past: 14 * s, n: 2, t0: T, life: 0.52 }); };

// ---------------------------------------------------------------- what it sounds like
Object.assign(SOUNDS, {
  reDwRip(S, t, o = {}) { const g = o.g || 1, k = o.k || 1, L = o.L || 0.2; S.noise(t, L, { filter: 'bandpass', f0: 900 * k, f1: 3000 * k, q: 1.1, gain: 0.36 * g, attack: 0.006 }); for (let i = 0; i < 8; i++) S.burst(t + L * i / 8 + 0.004 * (i % 3), { dur: 0.012, f: (1500 + 260 * i) * k, q: 2, gain: 0.17 * g }); S.thump(t, { f0: 160 * k, f1: 48, dur: 0.18, gain: 0.46 * g }); },
  reDwWhump(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.noise(t, 0.28 / k, { filter: 'lowpass', f0: 760 * k, f1: 130, q: 0.8, gain: 0.34 * g, attack: 0.06 }); S.thump(t + 0.05, { f0: 88 * k, f1: 34, dur: 0.22, gain: 0.34 * g }); S.scrape(t + 0.02, { dur: 0.14, f0: 430 * k, f1: 260, q: 3, gain: 0.06 * g, flutter: 34, peak: 0.5 }); },
  reDwBreath(S, t, o = {}) { const L = o.L || 0.34; S.noise(t, L, { filter: 'bandpass', f0: 210, f1: 560, q: 3, gain: 0.17, attack: L * 0.7 }); S.tone(t, L, { type: 'sawtooth', f0: 62, f1: 88, gain: 0.04, attack: L * 0.6 }); },
  reDwFall(S, t, o = {}) { const L = o.L || 0.4; S.swish(t, { dur: L, f0: 3400, fp: 2300, f1: 420, q: 2.4, gain: 0.2, peak: 0.8 }); S.tone(t, L, { type: 'sine', f0: 940, f1: 190, gain: 0.07, attack: L * 0.5 }); },
  reDwPound(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 130, f1: 28, dur: 0.42, gain: 0.8 * g }); S.noise(t, 0.4, { filter: 'lowpass', f0: 2200, f1: 110, q: 0.8, gain: 0.5 * g, attack: 0.002 }); S.noise(t + 0.08, 0.7, { filter: 'highpass', f0: 3200, f1: 1500, gain: 0.07 * g, attack: 0.08 }); S.burst(t, { dur: 0.02, f: 900, q: 0.9, gain: 0.3 * g }); },
  reDwCrack(S, t, o = {}) { S.burst(t, { dur: 0.014, f: 3600, q: 0.8, gain: 0.44 }); S.burst(t + 0.012, { dur: 0.02, f: 1700, q: 1, gain: 0.3 }); S.thump(t, { f0: 210, f1: 60, dur: 0.16, gain: 0.44 }); },
  reDwPeckS(S, t) { S.swish(t, { dur: 0.07, f0: 1800, fp: 5200, f1: 2600, q: 1.8, gain: 0.2, peak: 0.6 }); S.burst(t + 0.02, { dur: 0.014, f: 1250, q: 3, gain: 0.44 }); S.thump(t + 0.02, { f0: 240, f1: 90, dur: 0.09, gain: 0.36 }); S.noise(t + 0.06, 0.2, { filter: 'bandpass', f0: 3600, f1: 900, q: 2, gain: 0.16, attack: 0.02 }); },
  reDwTok(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.012, f: 1700 * k, q: 2, gain: 0.34 }); S.thump(t, { f0: 240 * k, f1: 100, dur: 0.07, gain: 0.32 }); S.tone(t + 0.01, 0.2, { type: 'triangle', f0: 250 * k, f1: 236 * k, gain: 0.05, attack: 0.002 }); },
  reDwShed(S, t, o = {}) { S.burst(t, { dur: 0.012, f: 2400, q: 1.4, gain: 0.14 }); S.swish(t, { dur: 0.13, f0: 700, fp: 2600, f1: 1500, q: 1.6, gain: 0.1, peak: 0.6 }); },
  reDwRoll(S, t, o = {}) { const L = o.L || 0.4, g = o.g || 1; S.noise(t, L + 0.4, { filter: 'lowpass', f0: 260, f1: 1100, q: 0.7, gain: 0.3 * g, attack: L * 0.9 }); S.thump(t + L, { f0: 100, f1: 34, dur: 0.26, gain: 0.44 * g }); S.noise(t + L, 0.5, { filter: 'bandpass', f0: 1500, f1: 500, q: 0.7, gain: 0.24 * g, attack: 0.01 }); },
});
reQuietSnd(...REDW_IDS);

// ---------------------------------------------------------------- its moves
const reDwOld = ART.duskwing.actFx;
ART.duskwing.actFx = function (V, a, t, due, dir) {
  const id = a.id, own = REDW_IDS.includes(id) && id !== 'dwMist'; if (!REDW_IDS.includes(id)) return reDwOld && reDwOld.apply(this, arguments);
  const K = reDo(V, a, t, due, dir), av = K.av, u = a.actor, T0 = a.t0, B = a.blows, tv = V.of(a.target); if (!av || !tv) return; const G = u.y + 1, L = i => B[i] ? B[i].L : T0 + 9, beat = (k, T, s = 1, kk = 1) => K.once('bt' + k, T, () => { K.play('reDwWhump', T, { g: 0.7 + 0.3 * s, k: kk }); reDwDown(T, av.x, (av.y || u.y) + 1, s); }), claws = (k, T, x, y, n = 3, l = 24, d = dir) => { for (let i = 0; i < n; i++) K.furrow(k + i, T, [[T, x - d * 8, y - 3 + i * 4, 1], [T + 0.05, x + d * l * 0.4, y - 2 + i * 4, 2.4], [T + 0.09, x + d * l * (0.8 + 0.2 * hash2(i, 3, 5)), y - 1 + i * 4, 0.8]]); };
  if (!own) reOld(reDwOld, this, arguments, V, () => undefined, { lamp: 0.2, dust: o => reDwDown(o.t0, o.x, o.y, 0.7) });
  if (id === 'dwMist') { K.hit(0, (b, x, y, d, v) => { K.play('reDwPound', b.L, { g: 0.7 }); K.jolt('m0', b.L, 4); Fx.kind('reDwPress', { x: v.u.x, y: v.u.y + 2, R: 50, t0: b.L, life: 3.6, floor: true }); }); K.hit(1, b => { K.play('reDwPeckS', b.L); K.jolt('m1', b.L, 3); }); K.hit(2, (b, x, y, d, v) => { K.play('reDwRip', b.L, { k: 1.2, g: 0.8 }); K.jolt('m2', b.L, 3); claws('m2', b.L, v.u.x, v.u.y + 2, 2, 18, -dir); }); K.hit(3, (b, x, y, d, v) => { K.play('reDwRip', b.L, { k: 0.95 }); K.jolt('m3', b.L, 4); claws('m3', b.L, v.u.x, v.u.y + 5, 3, 24, -dir); }); return; }
  if (id !== 'dwGale' && id !== 'dive' && !/^dw(F|St)/.test(id)) { beat('dip', T0 + 0.13, 0.9, 1.15); K.once('wk', T0 + 0.34, T => { reDwDown(T, av.x, (av.y || u.y) + 1, 0.7); K.play('reDwWhump', T, { g: 0.6, k: 1.4 }); }); }
  if (id === 'rake') {
    beat('brk', L(0) - 0.54, 1.1); K.once('br', L(0) - 0.36, T => K.play('reDwBreath', T, { L: 0.28 }));
    K.hit(0, (b, x, y, d, v) => { K.play('reDwRip', b.L); K.jolt('h0', b.L, 3.5); claws('h0', b.L, v.u.x, v.u.y + 2); });
    if (K.live(1)) { beat('pk', L(1) - 0.3, 0.8, 1.2); K.once('sw', L(1) - 0.1, T => K.play('gWhoosh', T)); }
    K.hit(1, (b, x, y, d, v) => { K.play('reDwRip', b.L, { k: 1.25, L: 0.26 }); K.play('reDwCrack', b.L); K.jolt('h1', b.L, 4.5); const X = v.u.x, Y = v.u.y + 4; K.furrow('tl', b.L - 0.05, [[b.L - 0.05, X - dir * 34, Y - 1, 1], [b.L, X - dir * 6, Y + 1, 3], [b.L + 0.05, X + dir * 26, Y, 2.4], [b.L + 0.08, X + dir * 38, Y - 1, 1]]); K.spray('ts', b.L, X + dir * 8, Y, { w: 12, h: 30, lean: 34, n: 24 }); });
  }
  if (id === 'flurry') {
    if (B[2] && t > L(2) - 0.6 && t < L(2) - 0.02) av.ord = { t, y: a.target.y - 1 };          // (its wing passes behind them as it comes round, not across their face)
    beat('hi', L(0) - 0.4, 1); K.once('br', L(0) - 0.34, T => K.play('reDwBreath', T, { L: 0.26 }));
    K.hit(0, (b, x, y, d, v) => { K.play('reDwRip', b.L, { k: 1.2, g: 0.8, L: 0.15 }); K.jolt('h0', b.L, 2.5); claws('h0', b.L, v.u.x, v.u.y + 1, 2, 18); });
    if (K.live(1)) K.once('ov', L(1) - 0.28, T => K.play('reDwWhump', T, { k: 1.2 }));
    K.hit(1, (b, x, y, d, v) => { K.play('reDwRip', b.L, { k: 1.35, g: 0.9, L: 0.15 }); K.jolt('h1', b.L, 3); claws('h1', b.L, v.u.x, v.u.y + 6, 2, 18, -dir); });
    if (K.live(2)) { K.once('ov2', L(2) - 0.72, T => K.play('reDwWhump', T)); beat('ld', L(2) - 0.42, 1.1); K.once('b2', L(2) - 0.36, T => K.play('reDwBreath', T, { L: 0.3 })); K.once('sw', L(2) - 0.1, T => K.play('gWhoosh', T)); }
    K.hit(2, (b, x, y, d, v) => { K.play('reDwCrack', b.L); K.play('reDwRip', b.L, { k: 0.9, g: 1.1, L: 0.3 }); K.jolt('h2', b.L, 5.5); const X = v.u.x, Y = v.u.y + 6, P = []; for (let i = 0; i <= 8; i++) { const A = 3 - 1.5 * i / 8; P.push([b.L + 0.02 + 0.012 * i, X - dir * Math.cos(A) * 52, Y - 6 + Math.sin(A) * 11, i % 8 ? 2.6 : 1]); } K.furrow('ar', b.L - 0.02, P); K.spray('ts', b.L + 0.02, X + dir * 48, Y - 4, { w: 12, h: 26, lean: 26, n: 20 }); });
  }
  if (id === 'dive') {
    const X = a.target.x, Y = a.target.y, l = L(0), sx = X - dir * 18, sy = Y - 122, up = T0 + 0.24;
    K.once('go', T0 + 0.2, T => { K.play('reDwPound', T, { g: 0.55 }); K.play('reDwWhump', T, { k: 0.8, g: 1.2 }); K.jolt('go', T, 3); reDwDown(T, u.x, G, 1.7); Fx.kind('reDwPress', { x: u.x, y: G, R: 40, t0: T, life: 3, floor: true }); });
    K.once('sky', T0 + 0.3, T => {
      Fx.kind('reDwShade', { x0: u.x, x1: X, y: Y + 1, L: l - T, t0: T, life: l - T + 0.1, floor: true }); if (typeof sfkHush === 'function') sfkHush(V.F, T + 0.2, l - 0.02, 0.25);
      // the light goes: the sky down to its last red, the road with it. And in the middle of what's left, something
      if (typeof sfkStand === 'function') sfkStand(T, l - T + 0.9, -1e5, (q, s) => {
        const end = l - T, k = smooth(clamp(s / 0.4, 0, 1)) * (1 - smooth(clamp((s - end - 0.12) / 0.7, 0, 1))); for (let y = -20; y < AH + 20; y += 4) { const f = clamp((y + 20) / 226, 0, 1), dn = clamp((y - 206) / 70, 0, 1), rd = Math.pow(f, 2.2) * (1 - 0.75 * smooth(dn)); q.fillStyle = `rgba(${Math.round(12 + 78 * rd)},${Math.round(5 + 14 * rd)},${Math.round(22 + 6 * rd)},${(k * (0.68 - 0.18 * f + 0.06 * dn)).toFixed(3)})`; q.fillRect(-20, y, AW + 40, 4); }
        for (let i = 0; i < 6; i++) { const h = m => hash2(i, m, 11), w = 26 + 46 * h(1), x0 = sx + (h(2) - 0.5) * 70, y0 = Math.round(sy - 14 + i * 7.5 + 3 * h(3)); for (let b = -w; b < w; b++) { const g = 1 - Math.abs(b) / w, X = Math.round(x0 + b); if (hash2(X >> 2, i, 4) > g * 1.6) continue; q.fillStyle = `rgba(${g > 0.55 ? '196,72,34' : '122,36,34'},${(k * (0.35 + 0.4 * g)).toFixed(3)})`; q.fillRect(X, y0 - (g > 0.7 ? 1 : 0), 1, g > 0.7 ? 2 : 1); } }
        const z = clamp((s - 0.2) / (end - 0.2 - 0.17), 0, 1); if (s > 0.2 && z < 1) reDwFarOff(q, sx + 26 * Math.sin(z * 2.4) * (1 - z), lerp(sy - 8, sy + 4, z), 0.12 + 0.78 * Math.pow(z, 1.9), smooth(clamp((z - 0.5) / 0.35, 0, 1)), Math.sin(s * 17));
      });
      K.light(sx, sy, 62, [255, 96, 40], 0.2, T + 0.25, l - T - 0.3);
    });
    K.once('fall', l - 0.46, T => K.play('reDwFall', T, { L: 0.42 })); K.once('open', l - 0.08, T => K.play('reDwWhump', T, { k: 0.75, g: 1.5 }));
    K.hit(0, (b, x, y, d, v) => { K.play('reDwPound', b.L); K.jolt('h0', b.L, 7, { len: 0.34 }); const X1 = v.u.x, Y1 = v.u.y + 2; Fx.kind('reDwPress', { x: X1, y: Y1 + 2, R: 92, t0: b.L, life: 5, floor: true }); for (const s of [1, -1]) Fx.kind('reDwFront', { hitBehind: v.u, x: X1, x0: X1 + s * 12, x1: X1 + s * 74, y: Y1 - 3, H: 34, W: 50, dir: s, arr: 0.2, hold: 0.06, fall: 0.44, lip: 0.5, past: 30, n: 3, seed: 5 + s, t0: b.L, life: 0.72 }); });
    beat('off', l + 0.32, 1.3);
  }
  if (id === 'dwSnap') {
    const l = L(0); beat('fl', l - 0.56, 0.9); K.once('st', l - 0.4, T => { K.play('thud', T); K.jolt('st', T, 1.5); Fx.kind('rePrints', { P: [[T, av.x + dir * -8, G + 1, 4], [T + 0.03, av.x + dir * -16, G - 3, 4]], t0: T, life: 4, floor: true }); }); K.once('br', l - 0.34, T => K.play('reDwBreath', T, { L: 0.26 }));
    K.hit(0, b => { K.play('reDwPeckS', b.L - 0.02); K.jolt('h0', b.L, 3); }); beat('off', l + 0.44, 1);
  }
  if (id === 'dwBlade') {
    const l = L(0); beat('bk', l - 0.6, 1.1); K.once('br', l - 0.36, T => K.play('reDwBreath', T, { L: 0.28 })); K.once('sw', l - 0.12, T => K.play('wbSwing', T));
    K.hit(0, (b, x, y, d, v) => { K.play('reDwRip', b.L, { k: 0.72, g: 1.2, L: 0.34 }); K.play('wbCut', b.L); K.jolt('h0', b.L, 5); const X = v.u.x + dir * 42, Y = v.u.y + 4; K.furrow('sc', b.L, [[b.L, X - dir * 22, Y - 3, 1], [b.L + 0.04, X, Y, 4], [b.L + 0.08, X + dir * 6, Y + 1, 3], [b.L + 0.3, X - dir * 8, Y + 5, 2.4], [b.L + 0.44, X - dir * 26, Y + 6, 1]]); K.spray('sp', b.L, X, Y, { w: 9, h: 34, lean: 18, n: 24 }); });
    beat('off', l + 0.6, 1);
  }
  if (id === 'dwGale') {
    beat('b0', T0 + 0.9, 1.2); K.once('br', T0 + 1.5, T => K.play('reDwBreath', T, { L: 0.4 })); K.once('scr', T0 + 0.5, T => K.play('dScreech', T));
    [[0.3, 26, 58, 0.42, 3], [0.3, 36, 76, 0.46, 4], [0.25, 60, 104, 0.6, 5]].forEach(([ar, H, W, lip, n], i) => { if (!B[i] || !K.live(i)) return; const l = L(i), v = K.tv(B[i]), big = i === 2; beat('g' + i, l - ar - 0.04, big ? 1.5 : 1.1, big ? 0.8 : 1);
      K.once('fr' + i, l - ar, T => { K.play('reDwRoll', T, { L: ar, g: big ? 1.1 : 0.75 }); Fx.kind('reDwFront', { hitBehind: v.u, x: (u.x + v.u.x) / 2, x0: u.x + dir * 40, x1: v.u.x + dir * 12, y: v.u.y + 1, H, W, dir, arr: ar, hold: big ? 0.09 : 0.06, fall: big ? 0.44 : 0.34, lip, past: big ? 26 : 40, fold: big, n, seed: 11 + i, t0: T, life: ar + (big ? 0.7 : 0.44) }); });
      K.once('fh' + i, l + 0.05, T => { K.jolt('g' + i, l, big ? 5.5 : 2.5); const X = v.u.x, Y = v.u.y + 2; if (big) Fx.kind('reDwPress', { x: X + dir * 6, y: Y, R: 66, side: dir, t0: T, life: 4.4, floor: true }); else for (let m = 0; m < 2; m++) K.furrow('fg' + i + m, T, [[T, X - dir * (26 - 8 * m), Y - 3 + 6 * m + 2 * i, 0.8], [T + 0.05, X + dir * (4 + 6 * m), Y - 2 + 6 * m + 2 * i, 2], [T + 0.1, X + dir * (30 + 8 * i - 6 * m), Y - 3 + 6 * m + 2 * i, 0.7]]); }); });
  }
  if (id === 'dwFeathers' || id === 'dwStorm') { beat('up', T0 + 0.3, 1); }
};
if (typeof FOE_SHAPES !== 'undefined') {
  const aim = o => { const i = o.a.blows.indexOf(o.b), d = View.dirOf(o.a.actor); try { const h = Volley.hangOf(View, o.a, i, d), p = Volley.aimOf(View, o.a, i, d); return Math.atan2(p.y - h.y, p.x - h.x); } catch (er) { return d < 0 ? 2.6 : 0.5; } }, P = (k, R, life, q) => (V, o) => o.put(k, Object.assign({ R, y: 'floor', life }, q));
  Object.assign(FOE_SHAPES, {
    rake: (V, o) => o.put(o.i ? 'reDwHook' : 'reDwFlap', { R: o.i ? 46 : 58, y: 'floor', life: o.i ? 0.56 : 0.44 }), flurry: (V, o) => o.put(o.last ? 'reDwLoop' : 'reDwCross', { R: o.last ? 48 : 46, y: 'floor', life: o.last ? 0.62 : 0.6 }), dive: () => {}, dwSnap: P('reDwSeam', 46, 0.5), dwBlade: P('reDwFell', 48, 0.62), dwGale: () => {},
    dwFeathers: (V, o) => o.put('reDwSplit', { R: o.last ? 52 : 43, y: 'floor', life: 0.4, a: aim(o) }), dwStorm: (V, o) => o.put('reDwSplit', { R: o.last ? 52 : 43, y: 'floor', life: 0.4, a: aim(o) }), dwMist: (V, o) => (o.i === 0 ? null : o.put(o.i === 1 ? 'reDwSeam' : 'reDwCross', { R: o.i === 1 ? 44 : o.last ? 50 : 46, y: 'floor', life: 0.54 })),
  });
}

// ---------------------------------------------------------------- the volleys: the same beats, notes and flight; what flies are barbs shed off the edge of its wings
if (typeof Volley !== 'undefined' && VL_LOOK.dwFeathers) {
  const mine = a => a && (a.id === 'dwFeathers' || a.id === 'dwStorm'), act0 = Volley.act, draw0 = Volley.draw, hang0 = Volley.hangOf;
  // off the last finger of the near wing
  for (const n of ['dwFeathers', 'dwStorm']) VL_LOOK[n].from = (av, dir) => { const p = av.p; if (!p) return { x: av.x + dir * 10, y: av.y + av.lift - 60 }; const J = ART.duskwingGC3.joints3(p), q = J.T(J.wingN.f[1]); return { x: Math.round(av.x + q.x * -dir), y: Math.round(av.y + av.lift + q.y) }; };
  // Storm: each hangs over whoever it's for, the next one a bit higher, in a line that slants up away from it
  Volley.hangOf = function (V, a, i, dir) { if (a.id !== 'dwStorm') return hang0.call(this, V, a, i, dir); const p = this.aimOf(V, a, i, dir), n = a.blows.length; return { x: Math.round(p.x - dir * (34 + 5 * (i % 2))), y: Math.round(p.y - 74 - 9 * (n > 1 ? i : 0)) + Math.round(Math.sin(V.F.t * 3.4 + i * 1.7) * 1.2) }; };
  Volley.act = function (V, a, t, due, dir) {
    if (!mine(a)) return act0.call(this, V, a, t, due, dir); const S = a.vol, end = a.blows[a.blows.length - 1].L;
    S.sets.forEach((ts, i) => { if (!due('vlSet' + i, ts)) return; Sfx.play('vlDing', ts - t, this.freq(a, i)); Sfx.play('reDwShed', ts - t); Sfx.play('reDwWhump', Math.max(0, ts - t - 0.05), { g: 0.6, k: 1.3 }); const h = this.hangOf(V, a, i, dir); V.lights.push({ x: h.x, y: h.y, r: 18, col: [255, 110, 60], a: 0.2, t0: ts + VL_POP * 0.8, life: 0.3 }); });
    S.fires.forEach((tf, i) => { const b = a.blows[i]; if (!b) return; if (due('vlFire' + i, tf)) Sfx.play('vlShoot', tf - t, a.id);
      if (due('vlLand' + i, b.L)) { const p = this.aimOf(V, a, i, dir), h = this.hangOf(V, a, i, dir), v = V.of(b.tgt || a.target), last = i === a.blows.length - 1, g = Math.atan2(p.y - h.y, p.x - h.x), an = dir < 0 ? Math.PI - clamp(Math.PI - g, 0.75, 1.25) : clamp(g, 0.75, 1.25); Sfx.play('vlDing', b.L - t, this.freq(a, i) * 0.5); Sfx.play('reDwTok', b.L + 0.03 - t, { k: last ? 0.75 : 1 }); Fx.kind('reDwStuck', { x: v.u.x + dir * (12 + 7 * (i % 3)), y: v.u.y - 3 + 3 * (i % 3), a: an, len: last ? 32 : 26, t0: b.L + 0.03, life: end - b.L + 1.5, hitBehind: v.u }); V.shake = { t0: b.L, amp: last ? 3 : 1.6 }; } });
  };
  Volley.draw = function (q, t, V) {
    const a = V.F.act; if (!mine(a)) return draw0.call(this, q, t, V); if (!a.vol) return; const dir = V.dirOf(a.actor);
    for (let i = 0; i < a.blows.length; i++) { const s = this.shotAt(V, a, i, t, dir); if (!s) continue; const len = i === a.blows.length - 1 ? 32 : 26, c = Math.cos(s.ang), n = Math.sin(s.ang);
      // in flight the air behind it is torn too: a thread of the same red
      if (s.fly !== undefined) for (let k = 0; k < 34 * Math.min(1, s.fly * 2.4); k++) { const d = len + k, w = k < 12 ? 1 : 0; q.fillStyle = k < 8 ? REDW_E[2] : k < 20 ? REDW_E[1] : REDW_S[2]; if (hash2(k, i, 3) < k / 44) continue; q.fillRect(Math.round(s.x - c * d), Math.round(s.y - n * d), 1 + w, 1); }
      const hot = s.fall ? 0 : Math.max(s.set !== undefined ? s.set * 0.7 : 0, s.glowK || 0, s.draw || 0, s.fly !== undefined ? 1 : 0, 0.22); reDwBarb(q, s.x + c * len * 0.5, s.y + n * len * 0.5, s.ang, len, hot); }
  };
}

// ---------------------------------------------------------------- how it comes, and how it falls: the dust goes out to the sides
if (typeof ARRIVE !== 'undefined' && ARRIVE.duskwing) {
  ARRIVE.duskwing.cues = ARRIVE.duskwing.cues.map(c => (c[0] === 0.6 ? [0.6, (V, v, t) => { Sfx.play('reDwWhump', 0, { k: 0.8, g: 1.2 }); const x = v.u.x, y = v.u.y; Fx.kind('reDwPress', { x, y: y + 2, R: 62, t0: t, life: 3.4, floor: true }); for (const s of [1, -1]) Fx.kind('reDwFront', { hitBehind: v.u, x, x0: x + s * 10, x1: x + s * 48, y: y - 2, H: 20, W: 36, dir: s, arr: 0.2, hold: 0.04, fall: 0.4, lip: 0.5, past: 24, n: 3, seed: 5 + s, t0: t, life: 0.66 }); LIFE.shake(V, t, 2, 0.2); }] : c));
  FALL.duskwing.cues = FALL.duskwing.cues.map(c => (c[0] === 0.58 ? [0.58, (V, v, t) => { Sfx.play('thud'); Sfx.play('reDwPound', 0, { g: 0.5 }); reDwDown(t, v.x, v.u.y, 1.4); LIFE.shake(V, t, 2.5, 0.2); }] : c[0] === 0.86 ? [0.86, (V, v, t) => { Sfx.play('thud'); reDwDown(t, v.x, v.u.y, 0.7); }] : c));
}

// up there its wings stay sharp: the lens softens the top of the picture
if (typeof fnClearK === 'function') { const c0 = fnClearK; fnClearK = () => { const F = View.F, a = F && F.act, v = a && REDW_IDS.includes(a.id) && a.actor && a.actor.kind === 'duskwing' && View.of(a.actor); return Math.max(c0(), v ? smooth(clamp((F.t - a.t0) / 0.3, 0, 1)) * (a.done ? 1 - smooth(clamp((F.t - a.lastL - 0.6) / 0.4, 0, 1)) : 1) : 0); }; }

// shot out of the air: its wings stream up behind it as it drops, and it ends on its belly with one wing out flat along the road and the other propped behind it
{
  const lay = { lfDrop: { hov: 14, lean: 26, wing: 64, wN: 6, wF: 14, fold: 0.34, spread: 0.3, sN: 0, sF: 0, trail: 0.5, tailA: 0.5 }, lfCrash: { hov: -13, lean: 5, wing: 20, wN: -26, wF: 22, fold: 0.12, spread: 0.75, sN: 0, sF: 0, trail: 1, talon: 0.2, neck: 0.6, look: 20, tailA: -0.12, tailCurl: 0.1 }, down: { hov: -15, lean: 2, wing: 10, wN: -17, wF: 14, fold: 0.2, spread: 0.7, sN: 0, sF: 0, trail: 1, talon: 0.1, neck: 0.75, look: 26, tailA: -0.16, tailCurl: 0.1 } };
  for (const P of new Set([WYV_POSES, ART.duskwing.poses, ART.duskwingGC3.poses])) if (P) for (const n in lay) if (P[n]) P[n] = Object.assign({}, P[n], lay[n]);
}
