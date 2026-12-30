'use strict';
// AREAS 1 TO 3, AGAIN: the Hollow Mail (area 2, act 6; docs/plan/90-areas-1-to-3-again.md). Loaded last.
// Somebody's armor, worn by smoke. The smoke has the will and the iron only has the weight: every move comes in two parts, the smoke goes first and softly, and the
// plates come after it, swing past, and stop with a clank. What it hits with is smoke too: blue-grey, with one lit upper edge, the only cold color in this act.
// Its moment is the Last Order: the man who wore it stands up behind the armor, taller than it, gives one cut, and is pulled apart by it.
FOE_SHAPES.hmailHelm = () => {};
const REHM_S = ['#12101c', '#232133', '#393850', '#575a78', '#8488a8'], REHM_L = ['#0c0a14', '#1a1828', '#2b2a40', '#41435e', '#63688a'];

// ---------------------------------------------------------------- smoke as one body: limbs along lines of points, torn at the edge, lit along the top
// S [[points [[x, y]...], radii [...]]...]; o { k: how much of it is left (1 all), seed, flow: how its grain runs { x, y } so far, T, lit }
const reHmDraw = (() => {
  let D = null; return (q, S, o = {}) => {
    const k = o.k == null ? 1 : o.k; if (k <= 0.03) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [P, r] of S) P.forEach((p, i) => { x0 = Math.min(x0, p[0] - r[i]); x1 = Math.max(x1, p[0] + r[i]); y0 = Math.min(y0, p[1] - r[i]); y1 = Math.max(y1, p[1] + r[i]); });
    x0 = Math.max(-60, Math.floor(x0) - 2); y0 = Math.max(-60, Math.floor(y0) - 2); x1 = Math.min(720, Math.ceil(x1) + 2); y1 = Math.min(420, Math.ceil(y1) + 2); const W = x1 - x0 + 1, H = y1 - y0 + 1; if (W < 2 || H < 2) return; if (!D || D.length < W * H) D = new Float32Array(W * H + 9000); D.fill(-9, 0, W * H);
    for (const [P, r] of S) for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], ra = Math.max(0.5, r[i]), rb = Math.max(0.5, r[i + 1]), m = Math.max(ra, rb) + 1, dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, c0 = Math.max(x0, Math.floor(Math.min(a[0], b[0]) - m)), c1 = Math.min(x1, Math.ceil(Math.max(a[0], b[0]) + m)), d0 = Math.max(y0, Math.floor(Math.min(a[1], b[1]) - m)), d1 = Math.min(y1, Math.ceil(Math.max(a[1], b[1]) + m));
      for (let y = d0; y <= d1; y++) for (let x = c0; x <= c1; x++) { const X = x - a[0], Y = y - a[1], t = clamp((X * dx + Y * dy) / L, 0, 1), d = 1 - Math.hypot(X - dx * t, Y - dy * t) / lerp(ra, rb, t), j = (y - y0) * W + x - x0; if (d > D[j]) D[j] = d; } }
    const T = o.T || REHM_S, sd = (o.seed || 1) + 261, fx = (o.flow && o.flow.x) || 0, fy = (o.flow && o.flow.y) || 0, sx = o.sx || 0.13, sy = o.sy || 0.17;
    // (lit like a cloud: every lobe of it has a light top and a dark underside, and so has the whole of it; not spots)
    const nz = (x, y) => A2FX.vn((x - fx) * sx, (y - fy) * sy, sd); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const j = (y - y0) * W + x - x0, d = D[j]; if (d < 0) continue; const n = nz(x, y), g = A2FX.vn((x - fx) * sx * 2.4, (y - fy) * sy * 2.4, sd + 5); if (d < (n - 0.3) * 0.7 + (g - 0.5) * 0.26 + (1 - k) * 1.25 * (0.55 + 0.6 * n)) continue;
      const ab = y - 3 < y0 ? -0.4 : Math.max(-0.4, D[j - 3 * W]), be = y + 3 > y1 ? -0.4 : Math.max(-0.4, D[j + 3 * W]), l = 1.35 + clamp((be - ab) * 1.7, -1.1, 1.15) + (nz(x, y + 2.5) - nz(x, y - 2.5)) * 3.4 + (o.lit || 0) + ((x + y) & 1 ? 0.12 : -0.12); fxPx(q, x, y, T[l > 3 ? 4 : l > 2.1 ? 3 : l > 1.2 ? 2 : l > 0.4 ? 1 : 0]); }
  };
})();
// a tongue of it from (x, y): a [how far along, how far up or down it bends, how thick, when it starts]; f: how much of it is out, c: how much of its near end has let go
function reHmTong(x, y, ux, uy, [L, bend, w], f, c, tm, sd) { const P = [], r = [], n = 12; for (let i = 0; i <= n; i++) { const k = lerp(c * 0.8, f, i / n), s = k * L, v = bend * k * k + 3.2 * Math.sin(k * 7 - tm * 9 + sd) * k; P.push([x + ux * s - uy * v, y + uy * s + ux * v]); r.push(w * (0.12 + 1.15 * Math.sin(Math.PI * clamp(0.2 + (i / n) * 0.8, 0, 1))) * (1 - 0.5 * i / n) * (1 + 0.16 * Math.sin(i * 2.1 + sd * 3 - tm * 11)) * (1 - 0.35 * c)); } return [P, r]; }
// what's in it comes out on the far side of whoever it hits      { x, y, ux, uy: which way, L: [[length, bend, thick, later]...], life }
FX_KINDS.reHmOut = EnPaint.wrap((q, e, u, dt) => { const S = [], off = clamp((u - 0.3) / 0.7, 0, 1); for (const [i, a] of e.L.entries()) { const s = dt - (a[3] || 0); if (s < 0) continue; S.push(reHmTong(e.x, e.y - 7 * off * off, e.ux, e.uy, a, easeOut(clamp((s + 0.015) / 0.13, 0, 1)), off * off, dt, i * 2 + e.seed)); } if (S.length) reHmDraw(q, S, { T: e.T, k: 1 - 0.95 * off, seed: e.seed, flow: { x: e.ux * dt * 60, y: e.uy * dt * 60 - dt * 12 } }); });
// a sheet of it pressed out low along the ground from under something heavy; it curls over at its front      { x, y, A, B: how far to the left, to the right, h, life }
FX_KINDS.reHmLow = EnPaint.wrap((q, e, u, dt) => { const S = [], g = easeOut(clamp((dt + 0.02) / 0.2, 0, 1)), off = clamp((u - 0.3) / 0.7, 0, 1); for (const [s, R] of [[-1, e.A], [1, e.B]]) { const F = R * g, P = [], r = [], n = 10, h = e.h * (0.6 + 0.4 * R / Math.max(e.A, e.B)); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(off * 0.55, 1, k) * F, w = h * (0.22 + 0.62 * Math.pow(k, 2.4)) * (0.72 + 0.45 * Math.sin(k * 13 + e.seed * 2 + s - dt * 5)); P.push([e.x + s * x, e.y - w * 0.72 - 5 * off]); r.push(w * (1 - 0.3 * off)); } S.push([P, r]); const X = e.x + s * (F - h * 0.6); S.push([[[e.x + s * F, e.y - h * 0.9 - 5 * off], [X, e.y - h * 1.75 - 6 * off], [X - s * h * 1.1, e.y - h * 1.5 - 7 * off]], [h * 0.62, h * 0.42, 1.2]]); } reHmDraw(q, S, { T: e.T, k: 0.86 - 0.82 * off, seed: e.seed, flow: { x: 0, y: -dt * 22 }, sx: 0.075, sy: 0.26 }); });
// one cut: the air opened along a slightly bent line, dark inside, a cold edge along the top of it, and closing again from both its ends      { x, y, an, L, W, B: how bent, life }
FX_KINDS.reHmCut = EnPaint.wrap((q, e, u, dt) => {
  const g = clamp((dt + 0.012) / 0.05, 0, 1), sh = clamp((u - 0.42) / 0.58, 0, 1), c = Math.cos(e.an), n = Math.sin(e.an), f0 = 0.46 * sh * sh, f1 = Math.min(g, 1 - 0.4 * sh * sh), sd = (e.seed || 1) + 271, s = c < 0 ? -1 : 1;
  for (let i = Math.floor(f0 * e.L); i < f1 * e.L; i++) { const f = i / e.L, w = e.W * Math.pow(Math.sin(Math.PI * clamp((f - f0) / Math.max(0.01, 1 - 0.4 * sh * sh - f0), 0, 1)), 0.75) * (1 - 0.5 * sh) * (0.86 + 0.28 * A2FX.vn(i * 0.1, 1, sd)), b = e.B * 4 * f * (1 - f), r = i - e.L / 2; if (w < 0.6) continue;
    for (let j = -w / 2; j <= w / 2; j++) { const J = (j - b) * s, X = Math.round(e.x + c * r - n * J), Y = Math.round(e.y + n * r + c * J); fxPx(q, X, Y, j <= -w / 2 + 1 ? (f > 0.12 && f < 0.92 && sh < 0.7 ? '#dfe4f4' : '#8488a8') : j <= -w / 2 + 2.2 ? '#575a78' : j > w / 2 - 1.2 ? '#2b2a40' : A2FX.vn(i * 0.06, j * 0.3 + dt * 3, sd) > 0.62 ? '#1a1828' : '#08070e'); } }
});
// smoke lying in a groove, with its own light on the top of it      { P: [[time, x, y]...], life }
FX_KINDS.reHmLie = EnPaint.wrap((q, e, u, dt, t) => { const P = [], r = [], off = clamp((u - 0.35) / 0.65, 0, 1); for (const [T, x, y] of e.P) if (t >= T) { P.push([x, y - 2 - 9 * off * (0.6 + 0.4 * Math.sin(x)) + Math.sin(x * 0.09 + t * 3)]); r.push(2.6 + 1.4 * Math.sin(x * 0.13) + 3 * off); } if (P.length > 1) reHmDraw(q, [[P, r]], { k: 1 - 0.9 * off, seed: e.seed, flow: { x: dt * 14, y: 0 }, T: REHM_L, lit: 0.4 }); });
// what's left of the man, for a moment more: his shape as it was, drawn out along the way the blow went and up      { S: his limbs, dx, dy, life }
FX_KINDS.reHmGone = EnPaint.wrap((q, e, u, dt) => { const k = easeOut(u), S = e.S.map(([P, r], i) => [P.map(([x, y], j) => { const h = clamp((e.y - y + 60) / 130, 0, 1), a = hash2(i, j, 7) - 0.5; return [x + e.dx * k * (0.3 + 1.1 * h) + 16 * a * k, y + e.dy * k * (0.4 + 0.9 * h) + 10 * a * k]; }), r.map(w => w * (1 + 0.25 * k))]); reHmDraw(q, S, { k: 1 - clamp((u - 0.12) / 0.88, 0, 1), seed: e.seed, flow: { x: e.dx * k, y: e.dy * k }, T: REHM_L, lit: 0.35 }); });
// the print of an iron boot      { x, y, dir }
FX_KINDS.reHmBoot = (q, e, u) => { const T = e.T || (e.T = RE_G()), X = Math.round(e.x), Y = Math.round(e.y), d = e.dir; if (hash2(X, 3, 5) < bxFade(u, 0.75)) return; for (const [a, w] of [[-4, 3], [1, 7]]) { const x = d > 0 ? X + a : X - a - w; q.fillStyle = T[0]; q.fillRect(x, Y - 1, w, 2); q.fillStyle = '#0a0709'; q.fillRect(x + 1, Y - 1, Math.max(1, w - 2), 1); q.fillStyle = T[3]; q.fillRect(x, Y + 1, w, 1); } };
FX_FLOOR.add('reHmBoot');
// the shadow of that arm on the ground, from it to them, for as long as it's out      { v, a, i: whose row it ends on }
FX_KINDS.reHmArmSh = (q, e, u) => { const v = e.v, G = v.hmlG; if (!G || !v.hmlP || v.hmlP.lost === 'arm') return; const A = hmlAt(v, G.J), n = 26; q.fillStyle = '#090609'; q.globalAlpha = 0.5 * clamp(u * 8, 0, 1) * clamp((1 - u) * 6, 0, 1); let l = null; for (let i = 0; i <= n; i++) { const k = i / n, x = Math.round(hmlAt(v, G.arm(k)).x), y = Math.round(lerp(v.u.y + 1, e.y, clamp((x - v.u.x) / ((e.x - v.u.x) || 1), 0, 1))), w = k > 0.75 ? 3 : 2; if (l != null && Math.abs(x - l) >= 1) q.fillRect(Math.min(x, l), y - (w >> 1), Math.abs(x - l), w); l = x; } q.globalAlpha = 1; };
FX_FLOOR.add('reHmArmSh');

// ---------------------------------------------------------------- the man himself: his limbs, from where the armor's own are, a head taller and behind it
const reHmMan = (v, G, big) => { const o = v.u, d = View.dirOf(o), at = q => { const z = hmlAt(v, q); return [v.x + (z.x - v.x) * (1 + (big - 1) * 0.6) - d * 7, o.y + (z.y - o.y) * big]; }, m = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], belt = at(G.belt), N = at(G.N), H = at(G.helm), JL = at(G.JL), J = at(G.J), hl = at(G.handL), h = at(G.hand), el = at(G.elL), ar = at(G.arm(0.5)), tip = at(G.tip), A = at(G.A.up), B = at(G.B.up), fA = at(G.A.at), fB = at(G.B.at), up = [H[0], H[1] - 5];
  return [[[belt, m(belt, N, 0.5), N], [15, 16, 14]], [[m(N, J, 0.9), N, m(N, JL, 1)], [11, 12, 10]], [[N, up], [7, 8]], [[up, [up[0] + d * 2, up[1] - 5]], [10, 8.5]], [[JL, el, hl], [8, 7, 5]], [[J, ar, h], [9, 7.5, 5.5]], [[m(h, tip, -0.18), m(h, tip, 0.5), tip], [2.6, 3.4, 1.6]], [[belt, m(belt, A, 0.6), A, fA], [12, 9.5, 7.5, 5]], [[belt, m(belt, B, 0.6), B, fB], [11, 8.5, 7, 5]]]; };
FX_KINDS.reHmStand = EnPaint.wrap((q, e, u, dt, t) => reHmDraw(q, e.S, { k: e.k, seed: 5, flow: { x: 0, y: -t * 16 }, T: REHM_L, lit: 0.25 }));

// ---------------------------------------------------------------- how it moves
{
  const P = HML_POSES, set = (n, o) => { for (const k in P) if (k === n || (k.startsWith(n) && /^(F|Sag|In)?(6[23]|_)/.test(k.slice(n.length)))) Object.assign(P[k], o); };
  MOVES.hmailArm.camTall = 156; MOVES.hmailMarch.camTall = 144; MOVES.hmailHelm.camTall = 150; MOVES.hmailOrder.camTall = 160; ART.hmail.wide = 62;
  // March: a boot comes up, waits, looks for the place, and then it kicks
  const M = MOVES.hmailMarch.blows, n1 = M[0].keys[0][1], n2 = M[1].keys[0][1]; M[0].keys = [[-0.19, n1, 0.14, 'out'], [-0.09, n1, 0], [0, 'hlK1', 0.09, 'in'], [0.05, 'hlK1', 0], [0.17, 'hlK1b', 0.12]]; M[1].keys = [[-0.2, n2, 0.1, 'out'], [-0.1, n2, 0], [0, 'hlK2', 0.1, 'in'], [0.06, 'hlK2', 0], [0.24, 'hlFoot', 0.18, 'in']];
  set('hlK1u', { Ax: -13, Ay: 17, Ar: 46, Bx: 3, tor: 10 }); set('hlK1', { Ax: 30, Ay: 18, Ar: -40 }); set('hlK2u', { Bx: -19, By: 19, Br: 52, tor: 10 }); set('hlK2', { Bx: 32, By: 25, Br: -44 });
  // the drop: it comes down with everything it weighs, and goes right through its own knees
  set('hlDropS', { by: -22, tor: 42, rHy: 20, ha: 44, hy: 13 }); set('hlOver', { by: 76, tor: 2, lHy: -30, rHy: -34 });
  // Long Arm: turned further away before it, right over its own front foot after
  set('hlHigh', { tor: -24, bx: -11 }); set('hlHighB', { tor: -19, bx: -8, by: 3 }); set('hlHit', { tor: 25, bx: 12, by: -5, Ax: 19, Bx: -17, Br: 14 }); set('hlHitF', { tor: 29, bx: 13, by: -7, Ax: 19, Bx: -17, Br: 18 }); set('hlHitG', { tor: 29, bx: 13, by: -7, Ax: 19, Bx: -17, Br: 18 });
  // Last Order: the whole height of it behind the blade, and all of it bent over the blow
  set('hlCutUp', { tor: -20, bx: -9, by: 9, rHy: -46 }); set('hlCut', { tor: 27, bx: 12, by: -9, Ax: 31, Bx: -21, Br: 22 }); set('hlCutF', { tor: 33, bx: 13, by: -14, Ax: 31, Bx: -21, Br: 28 });
}

{
  const A = ART.hmail, act0 = A.actFx, st0 = A.state, hf0 = A.hitFx, db0 = A.drawBack, cam0 = A.cineCam, dk0 = A.cineDark, PL = ['shN', 'up', 'arm', 'shF', 'helm', 'chest'], DROP = new Set(['hmlClang', 'hmlCrack', 'hmlCut', 'hmlGlint']);
  // the iron is a moment behind the smoke, always: each plate on a spring of its own. Struck, they jump off it, and drop back one after the other
  A.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a); const G = v.hmlG, u = v.u, dir = View.dirOf(u); if (!G || !p.dr) return; const M = v.reHmP || (v.reHmP = { t }), dt = t - M.t, fresh = dt < 0 || dt > 0.12 || !M.shN; M.t = t; const loose = (1 - clamp(p.fit || 0, 0, 1)) * (1 - clamp((p.fa || 0) * 3, 0, 1));
    for (const [i, k] of PL.entries()) { const g = k === 'up' ? G.up : k === 'arm' ? G.fore : k === 'helm' ? { at: G.helm } : G[k], X = v.x + dir * g.at.x, Y = v.y + (v.lift || 0) + g.at.y, s = M[k]; if (fresh || !s) { M[k] = { x: X, y: Y, vx: 0, vy: 0 }; continue; } let n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n; const K = [240, 300, 330, 260, 190, 420][i], c = [13, 15, 16, 14, 11, 22][i]; while (n--) { s.vx += ((X - s.x) * K - s.vx * c) * h; s.vy += ((Y - s.y) * K - s.vy * c) * h; s.x += s.vx * h; s.y += s.vy * h; }
      const m = k === 'chest' ? 3 : k === 'arm' ? 6 : 9, ox = clamp((s.x - X) * dir, -m, m) * loose, oy = clamp(s.y - Y, -m, m) * loose; if (k === 'helm' && (p.nh || p.hm > 0.02)) continue; if (p.dr[k]) { p.dr[k].x += ox * 0.8; p.dr[k].y += oy * 0.8; p.dr[k].a += (oy - ox * 0.6) * 1.3; } }
    const H = v.reHmH; if (H && t - H.t < 0.95 && !u.down) PL.forEach((k, i) => { const e = clamp((t - H.t - 0.012 * i) / (0.34 + 0.075 * i), 0, 1), z = Math.sin(Math.PI * e) * H.k, w = e >= 1 ? Math.exp(-(t - H.t - 0.34 - 0.087 * i) * 16) * Math.sin((t - H.t - 0.34 - 0.087 * i) * 60) : 0, f = [1, 0.9, 0.5, 0.8, 1, 0.35][i]; if (!p.dr[k]) return; p.dr[k].x -= (11 + 3 * (i % 3)) * z * f; p.dr[k].y -= (6 + 3 * ((i * 2) % 3)) * z * f - 1.4 * w; p.dr[k].a += ((i % 2 ? 34 : -28) * z + 7 * w) * f; });
    // the blow runs back up the arm, plate after plate
    if (a && a.actor === u && a.id === 'hmailArm' && a.blows[0]) { const s = t - a.blows[0].L; if (s > 0 && s < 0.6) ['arm', 'up', 'shN'].forEach((k, i) => { const z = s - 0.05 * i; if (z > 0) { const w = Math.exp(-z * 9) * Math.sin(z * 58); p.dr[k].a += 24 * w; p.dr[k].y -= 6 * Math.abs(w); } }); }
    v.hmlG = hmlRig(p);
  };
  A.hitFx = function (v, t, dir, k, c) { if (hf0) hf0.call(this, v, t, dir, k, c); v.reHmH = { t, k: clamp(0.5 + 0.6 * (k || 0), 0.5, 1.15) }; v.hmlSpin = null; Sfx.play('hmfSnap', 0.36, { soft: 1 }); Sfx.play('hmfSnap', 0.62, { soft: 1, hi: 1 }); Fx.kind('reHmOut', { x: v.x + dir * 6, y: v.y - 52, ux: dir * 0.93, uy: -0.36, L: [[30 + 14 * (k || 0), -9, 6], [20, 7, 4.5, 0.02]], t0: t, life: 0.5, seed: Math.floor(t * 23) & 31, hitBehind: v.u }); };
  // the man behind it, for the Last Order
  A.drawBack = function (q, v, t) {
    if (db0) db0.call(this, q, v, t); const F = View.F, a = F && F.act; if (!a || a.actor !== v.u || a.id !== 'hmailOrder' || !v.hmlG || !a.blows.length) return; const T0 = a.t0, L = a.blows[0].L, k = smooth(clamp((t - T0 - 1.24) / 0.75, 0, 1)); if (k <= 0 || t > L + 0.05) return; const big = lerp(1.02, 1.24, smooth(clamp((t - T0 - 1.46) / 0.6, 0, 1)));
    FX_KINDS.reHmStand(q, { x: v.x, y: v.u.y - 70, S: reHmMan(v, v.hmlG, big), k: 0.25 + 0.75 * k }, 0, 0.1, t);
  };
  A.actFx = function (V, a, t, due, dir) {
    const v = V.of(a.actor), id = a.id, B = a.blows || [], T0 = a.t0; if (!v || !v.p) return;
    reOld(act0, this, arguments, V, (k, o) => {
      if (DROP.has(k)) return null; if (k === 'hmlPuff') return o.r > 5 ? Fx.kind('reRag', { x: o.x, y: o.y, dx: o.dx, dy: o.dy, r: o.r * 0.95, T: REHM_S, t0: o.t0, life: o.life, seed: o.seed }) : null;
      if (k === 'hmlSweep') { o.T = ['#aab0cc', '#6c7090', '#3e4058', '#232133']; return undefined; } return undefined;
    }, { lamp: 0.24, sparks: true });
    const K = reDo(V, a, t, due, dir), out = (key, T, o) => K.once(key, T, () => Fx.kind('reHmOut', Object.assign({ t0: T, life: 0.6, seed: (Math.round(T * 61) % 89) }, o)));
    if (id === 'hmailArm' && B[0]) {
      const h = K.tv(B[0]), L = B[0].L; if (h) K.once('sh', T0 + 1.3, T => Fx.kind('reHmArmSh', { v, x: h.u.x, y: h.u.y + 2, t0: T, life: L - T + 0.84 }));
      K.hit(0, (b, x, y, o, w) => { const X = w.u.x + dir * 4, Y = w.u.y - 30; Fx.kind('reHmOut', { x: X, y: Y, ux: dir * 0.98, uy: 0.18, L: [[104, -34, 12], [82, 12, 10.5, 0.015], [58, -58, 8, 0.03]], t0: b.L - 0.015, life: 0.72, seed: 3, hitBehind: w.u }); K.furrow('ar', L - 0.05, [[L - 0.05, lerp(w.u.x, v.u.x, 0.32), lerp(w.u.y, v.u.y, 0.32) + 2, 1.4], [L, w.u.x - dir * 2, w.u.y + 3, 3], [L + 0.05, w.u.x + dir * 26, w.u.y + 4, 1.2]], { life: 4.4 }); K.spray('as', b.L, w.u.x + dir * 12, w.u.y + 4, { w: 11, h: 15, lean: 30, n: 12 }); K.jolt('aj', b.L, 4.2, { dir, len: 0.24 }); });
    }
    if (id === 'hmailMarch') {
      // its boots leave their prints, all the way there and back
      const p = v.hmlP, G = v.hmlG, F = v.reHmF || (v.reHmF = { A: 0, B: 0 }); if (G && p) for (const k of ['A', 'B']) { const h = k === 'A' ? p.Ay : p.By; if (F[k] > 3 && h <= 1) { F[k] = 0; const f = hmlAt(v, G[k].at); Fx.kind('reHmBoot', { x: f.x + dir * 3, y: f.y + 2, dir, t0: t, life: 7 }); } F[k] = Math.max(F[k], h); }
      [0, 1].forEach(i => K.hit(i, (b, x, y, o, w) => { const s = i ? -1 : 1; Fx.kind('reHmOut', { x: w.u.x - dir * 3, y: w.u.y - 15 - 9 * i, ux: dir * 0.94, uy: -0.3 * s - 0.08, L: i ? [[58, 20, 8.5], [34, -14, 6, 0.02]] : [[42, -12, 7.5]], t0: b.L - 0.01, life: 0.46, seed: 7 + i, hitBehind: w.u }); K.spray('kk' + i, b.L, w.u.x + dir * 4, w.u.y - 6, { w: 5, h: 9, lean: 24, n: 8 }); K.jolt('kj' + i, b.L, 1.8 + 0.8 * i, { dir, len: 0.13 }); }));
      K.hit(2, (b, x, y, o, w) => { const S = V.strikeAt(a) || v, X = lerp(S.x, w.u.x, 0.42), a1 = dir < 0 ? 96 : 52, b1 = dir < 0 ? 52 : 96; Fx.kind('reHmLow', { x: X, y: w.u.y + 3, A: a1, B: b1, h: 17, t0: b.L - 0.01, life: 0.85, seed: 5, hitBehind: w.u }); K.brk('mb', b.L, X, w.u.y + 3, 44, { life: 5 }); K.jolt('mj', b.L, 6.4, { down: true, len: 0.36 }); K.spray('ms', b.L, lerp(X, w.u.x, 0.6), w.u.y + 4, { w: 18, h: 24, lean: 26, n: 16 }); });
    }
    if (id === 'hmailHelm' && B.length) {
      reHmOpen = t > B[B.length - 1].L && t < B[B.length - 1].L + 0.7 ? v.u : null;
      B.forEach((b0, i) => K.hit(i, (b, x, y, o, w) => { const nx = B[i + 1] ? K.tv(B[i + 1]) : v, X = w.u.x - dir * 7, Y = w.u.y - 27, dx = nx ? nx.u.x - w.u.x : -dir, dy = nx ? nx.u.y - w.u.y : 0, last = i === B.length - 1; let ux = (nx && nx !== v ? dx : -dir * 60), uy = (nx && nx !== v ? dy : -46) - 14; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; if (Math.hypot(dx, dy) < 6) { ux = dir * 0.4; uy = -0.92; }
        // out of its open neck, on whoever it struck, against the way it goes on
        const L = last ? [[122, 40, 12.5], [74, -26, 8.5, 0.04]] : i ? [[70, 22, 9], [40, -12, 6, 0.02]] : [[48, -14, 8]]; Fx.kind('reHmOut', { x: X, y: Y, ux: last ? dir * 0.93 : -ux * 0.7 + dir * 0.5, uy: last ? -0.36 : -uy * 0.55 - 0.2, L, t0: b.L - 0.01, life: last ? 0.8 : 0.5, seed: 9 + i * 3, hitBehind: w.u }); K.jolt('hj' + i, b.L, 2.2 + i, { dir, len: 0.15 }); if (last) K.play('hmfVisor', b.L + 0.03); }));
    }
    if (id === 'hmailOrder' && B[0]) {
      const L = B[0].L, h = K.tv(B[0]); K.once('low', T0 + 0.42, T => Fx.kind('reHmLow', { x: v.u.x, y: v.u.y + 2, A: 40, B: 40, h: 9, t0: T, life: 1.1, seed: 11 }));
      K.once('gone', L + 0.05, T => { if (v.hmlG) Fx.kind('reHmGone', { x: v.x + dir * 20, y: v.u.y - 60, S: reHmMan(v, v.hmlG, 1.24), dx: dir * 58, dy: -34, t0: T, life: 1.25, seed: 5, hitBehind: v.u }); });
      if (h) K.hit(0, (b, x, y, o, w) => { const X = w.u.x + dir * 3, Y = w.u.y - 32; Fx.kind('reHmCut', { x: X, y: Y, an: dir > 0 ? 52 * D2R : 128 * D2R, L: 178, W: 11, B: 13, t0: b.L - 0.012, life: 0.66, seed: 4, hitBehind: w.u }); const x0 = w.u.x - dir * 30, x1 = w.u.x + dir * 74, P = Array.from({ length: 12 }, (_, i) => [b.L + 0.012 * i, lerp(x0, x1, i / 11), w.u.y + 4 + 3 * i / 11]); K.furrow('og', b.L, P.map(([T, X2, Y2], i) => [T, X2, Y2, i === 0 || i === 11 ? 1 : 3.2]), { life: 5 }); Fx.kind('reHmLie', { x: (x0 + x1) / 2, y: w.u.y, P, t0: b.L, life: 2.4, seed: 6 }); K.jolt('oj', b.L, 5.6, { down: true, len: 0.32 }); });
    }
  };
  A.cineDark = function (V, a, t) { const r = dk0 ? dk0.call(this, V, a, t) : 0; if (a.id !== 'hmailOrder' || !a.blows.length) return r; const s = t - a.t0, L = a.blows[0].L; return Math.max(r, 0.5 * smooth(clamp((s - 0.7) / 0.9, 0, 1)) * (1 - smooth(clamp((t - L - 0.25) / 0.6, 0, 1)))); };
  // it goes to fetch what's been knocked off it: that's what there is to see
  A.cineCam = function (V, a, t, c) { if (a.id !== 'hmailFetch' || Settings.motion === 'reduced') return cam0 ? cam0.call(this, V, a, t, c) : null; const v = V.of(a.actor), s = t - a.t0, k = smooth(clamp(s / 0.35, 0, 1)) * (1 - smooth(clamp((s - 1.4) / 0.3, 0, 1))); return !v || k <= 0 ? null : { x: lerp(c.x, clamp(v.u.x + V.dirOf(v.u) * 34, 150, 490), k), y: lerp(c.y, v.u.y - 44, k), z: lerp(c.z, 1.45, k) }; };
}
// the visor's up on the way back: there's nothing left in it
let reHmOpen = null; { const s0 = hmlStamp; hmlStamp = function (q, k, ...r) { return s0(q, k === 'helm' && reHmOpen && View.F && View.F.act && View.F.act.actor === reHmOpen ? 'helmE' : k, ...r); }; }
// a piece knocked off: smoke comes out where it was
{ const f0 = hmlFly; hmlFly = function (V, v, k, T) { reOld(f0, null, arguments, V, () => undefined, { sparks: true }); const g = v.hmlG, A = g ? hmlAt(v, k === 'arm' ? g.hand : k === 'leg' ? g.A.at : g.helm) : { x: v.x, y: v.y - 50 }, d = V.dirOf(v.u); Fx.kind('reHmOut', { x: A.x, y: A.y, ux: d * 0.5, uy: -0.86, L: [[44, 16, 8], [30, -14, 6, 0.03]], t0: T, life: 0.7, seed: 13 }); }; }
{ const on1 = View.on; View.on = function (e) { if (!String(e.type).startsWith('hmail')) return on1.call(this, e); const own = Object.prototype.hasOwnProperty.call(Fx, 'star'), s = Fx.star; Fx.star = () => null; try { return on1.call(this, e); } finally { if (own) Fx.star = s; else delete Fx.star; } }; }
