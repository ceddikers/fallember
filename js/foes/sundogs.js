'use strict';
// THE SUN DOGS (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its body: poses, paint, how it comes in and how it falls. Names of its own start with sdg.
//
// Coursing hounds, as they are (a deep narrow chest, the belly drawn right up, a long neck and a longer head) and as nobody wants to meet them: heads down, ears flat, lips off their teeth, nothing in their eyes but white, and the light tearing off their backs. Bones and joints with the muscles run together over them (a6Sculpt). Drawn facing right.
//   h hp   how high its chest and its hips are · ln how far apart · ar its back arched · nk its neck, up from level · hd its head, nose down · jw its jaw · ea its ears back · ey its eyes · lb looking back over its shoulder
//   f1 f2 b1 b2 + x y a   its feet (near front, far front, near hind, far hind): from its chest or its hips, off the ground, and its wrist (0 flat, more: hanging, less: reaching) · t0 t1 t2 its tail · rn running (its feet look after themselves) · fm how much of it's on fire · bx all of it, forward
const SDG_CT = ['#12060c', '#36100f', '#6c2810', '#ac5012', '#e08a1e', '#ffc44c', '#fff2b4'].map(PK), SDG_GL = ['#8a3a10', '#c4641a', '#ee982c', '#ffc24c', '#ffe28c', '#fff8d0', '#ffffff'].map(PK);
const sdgLess = T => [T[0], T[0], T[1], T[2], T[3], T[4], T[5]], sdgMore = T => [T[1], T[2], T[3], T[4], T[5], T[6], T[6]], SDG_GG = ['#4a1a10', '#8c3c12', '#c87420', '#f0a43c', '#ffd070', '#ffeeb4', '#ffffff'].map(PK), SDG_T = { real: [SDG_CT, sdgLess(SDG_CT), sdgMore(SDG_CT)], light: [SDG_GL, sdgLess(SDG_GL), sdgMore(SDG_GL)], big: [SDG_GG, sdgLess(SDG_GG), sdgMore(SDG_GG)] };
const SDG_L = { ua: 19, fa: 21, th: 20.5, sh: 21.5 }, SDG_HS = 1.2;
const sdgTurn = (x, y, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return { x: x * c - y * s, y: x * s + y * c }; };
function sdgBend(A, B, l1, l2, sg) { const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.01, D = clamp(d, Math.abs(l1 - l2) + 1, (l1 + l2) * 0.997), ux = dx / d, uy = dy / d, a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * sg; return { J: { x: A.x + ux * a - uy * h, y: A.y + uy * a + ux * h }, B: { x: A.x + ux * D, y: A.y + uy * D } }; }

// ================================================================ HOW IT STANDS
const SDG_B = { bx: 0, h: 45, hp: 47, ln: 44, ar: 4, nk: -4, hd: 14, jw: 0.3, ea: 1, ey: 1, lb: 0, f1x: 8, f1y: 0, f1a: 0, f2x: -6, f2y: 0, f2a: 0, b1x: -13, b1y: 0, b1a: 0, b2x: 1, b2y: 0, b2a: 0, t0: -44, t1: 12, t2: 24, rn: 0, fm: 1, sq: 0 }, SDG_PO = {};
{
  const W = (n, o, m) => { SDG_PO[n] = Object.assign({}, m ? SDG_PO[m] : SDG_B, o); };
  W('id', {}); W('i2', { h: 47, nk: 26, hd: 12, jw: 0.12, ea: 0.55, f1x: 4, f2x: -2, b1x: -10, b2x: 4, t0: -52, t2: 30 }); W('i3', { h: 43, hp: 47, nk: -16, hd: 26, jw: 0.2, f1x: 12, f2x: -10 });
  // it's being looked at: down in front, its back up, all its teeth
  W('gd', { h: 36, hp: 46, ar: 7, nk: -14, hd: 4, jw: 0.85, f1x: 15, f2x: 5, b1x: -14, b2x: 0, t0: -24, t1: 6, t2: 10, fm: 1.25 }); W('lo', { h: 40, hp: 44, nk: -8, hd: 8, jw: 0.6, f1x: 12, f2x: -2, b1x: -10, b2x: 4 });
  W('cr', { h: 34, hp: 36, ln: 40, ar: 9, nk: -6, hd: 8, jw: 0.5, f1x: 17, f2x: 9, b1x: 8, b1a: 14, b2x: 14, b2a: 16, t0: -16, t1: 4, t2: 4 }); W('run', { h: 45, hp: 46, nk: -8, hd: 16, jw: 0.55, rn: 1, t0: -2, t1: 8, t2: 12, fm: 1.15 });
  // through the air with its mouth open, and down
  W('lp', { h: 53, hp: 57, ln: 46, ar: 0, nk: -20, hd: 4, jw: 1, f1x: 43, f1y: 15, f1a: -48, f2x: 51, f2y: 25, f2a: -54, b1x: -45, b1y: 32, b1a: 78, b2x: -37, b2y: 41, b2a: 82, t0: 4, t1: 8, t2: 10, fm: 1.35 });
  W('ld', { h: 35, hp: 55, ln: 41, ar: 9, nk: -6, hd: 22, jw: 0.45, f1x: 27, f1a: -8, f2x: 19, b1x: -12, b1y: 24, b1a: 62, b2x: -2, b2y: 30, b2a: 62, t0: 16, t1: 4, t2: 8, fm: 1.2 });
  W('sk', { h: 33, hp: 34, ln: 40, ar: 9, bx: -6, nk: 12, hd: 4, jw: 0.6, f1x: 29, f1a: -20, f2x: 22, f2a: -20, b1x: 15, b1a: -8, b2x: 23, b2a: -8, t0: -6, t1: 10, t2: 16, fm: 1.1 });
  // with something in its teeth
  W('gp', { h: 40, hp: 42, ar: 2, nk: 2, hd: -14, jw: 1.1, f1x: 24, f1y: 6, f1a: -24, f2x: 15, b1x: -14, b2x: -2, t0: -4 }); W('bt', { h: 31, hp: 41, ar: 6, nk: -30, hd: -6, jw: 0.42, f1x: 19, f2x: 10, b1x: -12, b2x: 2, t0: -14, t1: 8, t2: 12, fm: 1.2 });
  W('sL', { bx: -5, h: 32, nk: -20, hd: 18, f1x: 22, f2x: 13, b1x: -8, t0: 8, t2: -14 }, 'bt'); W('sR', { bx: 4, h: 31, nk: -34, hd: -22, f1x: 16, f2x: 7, t0: -34, t2: 28 }, 'bt'); W('sU', { bx: -5, h: 42, hp: 38, nk: 0, hd: -24, f1x: 22, f1y: 9, f1a: 20, f2x: 12 }, 'bt'); W('sD', { bx: -1, h: 25, hp: 45, nk: -24, hd: 24, f1x: 21, f2x: 13, t0: 14 }, 'bt');
  W('sT', { bx: -8, h: 45, hp: 37, ar: 4, nk: 34, hd: -26, jw: 0.95, f1x: 20, f1y: 8, f1a: 24, f2x: 8, t0: -30, fm: 1.4 }, 'bt'); W('bk', { h: 49, hp: 43, nk: 8, hd: 8, jw: 0.8, f1x: 20, f1y: 14, f1a: -24, f2x: 12, f2y: 19, f2a: -10, b1x: 4, b1y: 7, b1a: 36, b2x: 12, b2y: 11, b2a: 40, t0: 10, t1: 10, t2: 10 });
  // sitting, looking at you
  W('sit', { bx: 4, h: 47, hp: 15, ln: 29, ar: 6, nk: 38, hd: 12, jw: 0, ea: 0.35, f1x: 6, f2x: -1, b1x: 17, b1a: -70, b2x: 23, b2a: -70, t0: -4, t1: 2, t2: 6, fm: 0.8 }); W('si2', { h: 49, nk: 50, hd: -2, jw: 0.55, ea: 1, fm: 1.45 }, 'sit');
  // hit, and worn out
  W('hu', { h: 48, hp: 37, ar: 7, bx: -4, nk: 46, hd: -28, jw: 0.95, f1x: 18, f1y: 15, f1a: 34, f2x: 4, b1x: 6, b1a: 8, b2x: 14, b2a: 8, t0: -20, t2: -16 }); W('kn', { h: 17, hp: 18, ln: 45, ar: 5, nk: -4, hd: 20, jw: 0.5, ea: 0.7, ey: 0.5, f1x: 25, f1a: -66, f2x: 17, f2a: -66, b1x: 16, b1a: -76, b2x: 22, b2a: -76, t0: -4, t1: 2, t2: 2, fm: 0.4 });
  // a dog, that's all
  W('up', { h: 47, hp: 47, ar: 3, nk: 40, hd: 12, jw: 0, ea: 0.2, ey: 0, f1x: 3, f2x: -3, b1x: -9, b2x: 3, t0: -58, t1: 10, t2: 22, fm: 0 }); W('lk', { nk: 58, hd: 6, lb: 1 }, 'up'); W('tr', { rn: 1, nk: 14, hd: 14, jw: 0, ea: 0.4, ey: 0, fm: 0, t0: -30 }, 'run'); W('s1', { h: 43, bx: 3, nk: 4, hd: 34, ea: 0, t0: 10, t1: 30, t2: 30, sq: 1 }, 'up'); W('s2', { h: 45, bx: -3, nk: 16, hd: 8, ea: 1, t0: -60, t1: -30, t2: -30, sq: -1 }, 'up'); W('ho', { h: 48, hp: 43, nk: 64, hd: -54, jw: 0.7, ea: 1, f1x: 5, f2x: -3, fm: 1.5 });
}
const sdgHow = (k, h) => (h === 'in' ? Math.pow(k, 2.3) : h === 'out' ? 1 - Math.pow(1 - k, 2.6) : h === 'lin' ? k : smooth(k));
function sdgMixP(A, B, k) { if (k <= 0) return A; if (k >= 1) return B; const P = {}; for (const q in A) P[q] = q === 'lb' ? (k > 0.5 ? B[q] : A[q]) : A[q] + (B[q] - A[q]) * k; return P; }
function sdgPose(K, s) { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= s) i++; const A = SDG_PO[K[i][1]] || SDG_PO.id, n = K[i + 1]; if (!n || !n[2] || s < K[0][0]) return A; const d = Math.min(n[2], n[0] - K[i][0]), k = d > 0 ? clamp((s - n[0] + d) / d, 0, 1) : 0; return k <= 0 ? A : sdgMixP(A, SDG_PO[n[1]] || SDG_PO.id, sdgHow(k, n[3])); }
// a stride at full run, off how far it's come: gathered, its hind feet down, stretched right out in the air, its front feet down
const SDG_RL = 186;
function sdgRunFoot(q, hind) {
  q -= Math.floor(q); const S = hind ? [0.06, 0.3, 30, -42] : [0.55, 0.8, 43, -28], n = S[1] - S[0]; if (q >= S[0] && q < S[1]) { const k = (q - S[0]) / n; return { x: lerp(S[2], S[3], k), y: 0, a: k > 0.66 ? 62 * (k - 0.66) / 0.34 : -18 * (1 - k) }; }
  let k = (q - S[1]) / (1 - n); if (k < 0) k += 1 / (1 - n); const e = k < 0.22 ? -0.1 * Math.sin(Math.PI * k / 0.22) : smooth((k - 0.22) / 0.78); return { x: lerp(S[3], S[2], e), y: (hind ? 17 : 19) * Math.pow(Math.sin(Math.PI * Math.min(1, k * 1.02)), 0.8), a: k < 0.4 ? 62 + 34 * Math.sin(Math.PI * k / 0.4) : lerp(62, -34, (k - 0.4) / 0.6) };
}
function sdgGait(p, d) {
  if (!(p.rn > 0.01)) return p; const o = Object.assign({}, p), k = p.rn, f = d / SDG_RL, q = f - Math.floor(f), w = Math.cos(q * TAU), mix = (n, F) => { o[n + 'x'] = lerp(o[n + 'x'], F.x, k); o[n + 'y'] = lerp(o[n + 'y'], F.y, k); o[n + 'a'] = lerp(o[n + 'a'], F.a, k); }; mix('b1', sdgRunFoot(f, 1)); mix('b2', sdgRunFoot(f + 0.07, 1)); mix('f1', sdgRunFoot(f, 0)); mix('f2', sdgRunFoot(f + 0.09, 0));
  o.ln = lerp(o.ln, 43.5 - 6.5 * w, k); o.ar = lerp(o.ar, 6 + 6.5 * w, k); const a = Math.sin((q - 0.1) * TAU); o.h += 6.5 * a * k; o.hp -= 5.5 * Math.sin((q - 0.02) * TAU) * k; o.nk -= 8 * a * k; o.hd += 7 * a * k; o.t0 += 13 * Math.sin((q + 0.2) * TAU) * k; o.t2 += 15 * Math.sin((q + 0.02) * TAU) * k; return o;
}

// ================================================================ WHERE EVERYTHING IS
function sdgRig(p) {
  const P = { x: p.bx - p.ln * 0.68, y: -p.hp }, C = { x: p.bx + p.ln * 0.32, y: -p.h }, at = (k, up) => ({ x: lerp(P.x, C.x, k), y: lerp(P.y, C.y, k) - up }), L = at(0.36, p.ar + 1), R = at(0.7, p.ar * 0.72 + 1), dn = Math.atan2(C.y - P.y, C.x - P.x), w = sdgTurn(5, -13, dn * 0.6 / D2R), Wt = { x: C.x + w.x, y: C.y + w.y }, a = -p.nk * D2R, N = { x: Wt.x + Math.cos(a) * 20.5, y: Wt.y + Math.sin(a) * 20.5 + 1 }, H = { x: N.x + Math.cos(a) * 7.6, y: N.y + Math.sin(a) * 7.6 };
  const foot = (x, y) => ({ x, y: Math.min(-2.4, -2.4 - y) });
  const fore = (n, S) => { const F = foot(C.x + p[n + 'x'], p[n + 'y']), g = p[n + 'a'], v = sdgTurn(3, 9.6, g), J = sdgBend(S, { x: F.x - v.x, y: F.y - v.y }, SDG_L.ua, SDG_L.fa, 1), f = { x: J.B.x + v.x, y: J.B.y + v.y }; J.J.y = Math.min(J.J.y, -5); return { S, E: J.J, W: J.B, F: f, a: g }; };
  const hind = (n, S) => { const F = foot(P.x + p[n + 'x'], p[n + 'y']), g = p[n + 'a'], v = sdgTurn(5.4, 16, g), J = sdgBend(S, { x: F.x - v.x, y: Math.min(-3, F.y - v.y) }, SDG_L.th, SDG_L.sh, -1), f = { x: J.B.x + v.x, y: Math.min(-2.4, J.B.y + v.y) }; J.J.y = Math.min(J.J.y, -7); return { S, E: J.J, W: J.B, F: f, a: g }; };
  const T = [{ x: P.x - 9, y: P.y - 3 }]; { let q = 180 + p.t0; for (let i = 0; i < 5; i++) { const l = [11, 12, 12, 11, 9][i]; T.push({ x: T[i].x + Math.cos(q * D2R) * l, y: Math.min(-2, T[i].y + Math.sin(q * D2R) * l) }); q += i < 2 ? p.t1 : p.t2; } }
  const m = p.lb > 0.5 ? -1 : 1, hc = Math.cos(p.hd * D2R) * SDG_HS, hs = Math.sin(p.hd * D2R) * SDG_HS, M = (u, v) => ({ x: H.x + m * (u * hc - v * hs), y: H.y + u * hs + v * hc }), jw = p.hd + 4 + 30 * p.jw, jc = Math.cos(jw * D2R) * SDG_HS, js = Math.sin(jw * D2R) * SDG_HS, Q = M(1, 6), J = (u, v) => ({ x: Q.x + m * (u * jc - v * js), y: Q.y + u * js + v * jc });
  return { P, C, L, R, W: Wt, N, H, M, J, T, F1: fore('f1', { x: C.x + 4, y: C.y + 3 }), F2: fore('f2', { x: C.x + 7.6, y: C.y + 2 }), B1: hind('b1', { x: P.x - 1, y: P.y + 2 }), B2: hind('b2', { x: P.x + 3, y: P.y + 2 }) };
}
// all of it, k times as big. who: 'real' or 'light'. what: { teeth }. Gives back where the fire starts from
function sdgBody(p, who, k, what = {}) {
  const T = SDG_T[who], real = who === 'real', G = sdgRig(p), { P, C, L, R, W, N, H, M, J } = G, z = L2 => L2.map(([a, b, r, s, d, u0, u1, v0, vk]) => [a.x * k, a.y * k, b.x * k, b.y * k, r * k, s * k, (d || 0) * k, u0 || 0, u1 == null ? 1 : u1, v0, vk]), mid = (a, b, q) => ({ x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q) }), ad = (a, x, y) => ({ x: a.x + x, y: a.y + y }), tip = [];
  const toes = (F, a, r) => [-24, 4, 30].map(o => { const t = sdgTurn(5.6, 0.8, a * 0.75 + o * 0.7 + 4), e = { x: F.x + t.x, y: Math.min(-1.8, F.y + t.y) }; tip.push([e, a * 0.75 + o * 0.6 + 8]); return [F, e, r, r * 0.74]; });
  const fore = (F, d, tone) => { const c = mid(F.E, F.W, 0.4); return { m: z([[F.S, F.E, 8.6, 5.8, 0, 0, 1], [F.E, c, 5.8, 4.9, 0, 1, 1.4], [c, F.W, 4.9, 2.5, 0, 1.4, 2], [F.W, ad(F.W, 0.1, 0.1), 3.1, 3.1, 0, 2, 2], [F.W, F.F, 2.6, 3, 0, 2, 3], ...toes(F.F, F.a, 2.2)]), z: d * k, tone, k: 4, hair: what.hair ? 10 : 0, len: 3, tuft: 1 }; };
  const hind = (F, d, tone) => { const c = mid(F.E, F.W, 0.5); return { m: z([[F.S, F.E, 11.4, 7.4, 0, 0, 1], [F.E, c, 7, 4.3, 0, 1, 1.5], [c, F.W, 4.2, 2.3, 0, 1.5, 2], [F.W, ad(F.W, 0.1, 0.1), 3, 3, 0, 2, 2], [F.W, F.F, 2.4, 2.8, 0, 2, 3], ...toes(F.F, F.a, 2.1)]), z: d * k, tone, k: 4, hair: what.hair ? 12 : 0, len: 3, tuft: 1 }; };
  const s = SDG_HS, up = 90 * p.ea, ear = sdgTurn(-9.4, 0, p.hd * (p.lb > 0.5 ? -1 : 1) + (p.lb > 0.5 ? 180 : 0) + (p.lb > 0.5 ? -1 : 1) * lerp(62, 18, p.ea)), e0 = M(-3.4, -4.6), e1 = ad(e0, ear.x * s, ear.y * s), e2 = ad(e1, ear.x * s * 0.95 + (1 - p.ea) * 2, ear.y * s * 0.8);
  const g = [hind(G.B2, -12, -0.15), fore(G.F2, -10, -0.12),
    { m: z(G.T.slice(1).map((b, i) => [G.T[i], b, 2.9 - i * 0.36, 2.6 - i * 0.36, 0, i, i + 1])), z: -4 * k, k: 3 },
    { m: z([[P, L, 10.6, 7.6, 0, 0, 1], [L, R, 7.6, 13.4, 0, 1, 2], [R, C, 13.6, 16, 0, 2, 3]]), z: 0, k: 6, hair: what.hair ? 46 : 0, len: 4, fur: -1, tuft: 1 },
    { m: z([[ad(C, -6, 7), ad(C, 9, 3), 12.4, 9.6]]), z: 2 * k, k: 5 },
    { m: z([[ad(W, 1, 6), N, 11, 7.8, 0, 0, 1], [N, ad(H, -1.4, 0), 7.8, 6.9, 0, 1, 1.4]]), z: 3 * k, k: 5, hair: what.hair ? 24 : 0, len: 5, fur: -1, tuft: 3 },
    { m: z([[ad(W, -3, 5), ad(G.F1.S, 1, 3), 6.4, 7.6]]), z: 7 * k, k: 4 },
    hind(G.B1, 5, 0), { m: z([[ad(P, 7, 3), mid(G.B1.S, G.B1.E, 0.86), 6.6, 5.4]]), z: 8 * k, k: 4, tone: 0.03 }, fore(G.F1, 8, 0),
    { m: z([[J(0, 0), J(10, 0.4), 3.3 * s, 2.4 * s], [J(10, 0.4), J(19, 0), 2.4 * s, 1.7 * s]]), z: 6 * k, tone: -0.1, k: 2 },
    { m: z([[M(-3, 0), M(5, -0.6), 7.2 * s, 6 * s], [M(0, 4.4), M(5, 5), 5 * s, 3.4 * s, 1], [M(6, 0.4), M(18, 1), 4.9 * s, 3.3 * s], [M(18, 1), M(25, 1.6), 3.2 * s, 2.5 * s]]), z: 10 * k, k: 2.4 },
    { m: z([[M(3, -5), M(11.4, -1.4), 2.3 * s, 1.5 * s]]), z: 16 * k, tone: 0.04, k: 2 },
    { m: z([[e0, e1, 3.3 * s, 2.5 * s], [e1, e2, 2.5 * s, 0.7 * s]]), z: 14 * k, tone: -0.1, k: 2 }];
  // its ribs, and the long muscles under a coat that's hardly there
  a6Sculpt(g, T[0], (u, v, id) => { let q = 0; if (id === 3) { if (u > 1.35 && v > -0.42) q = Math.sin((u * 15 + v * 6) * 1.5) * clamp((v + 0.42) * 2.4, 0, 1); else if (u < 1 && v > 0.1) q = 0.7 * Math.sin((u * 13 - v * 8) * 1.1); if (v > 0.72 && Math.abs(q) < 0.4) q = -0.6; } else if (id === 4) q = 0.6 * Math.sin((u * 9 + v * 10) * 0.9); else if (id === 5) q = 0.62 * Math.sin((v * 7 + u * 5) * 0.8) + 0.12 * Math.sin(u * 19); else if (id === 7 || id === 9) q = u < 1 ? 0.56 * Math.sin(v * 5.4 + u * 1.6 + 0.8) : 0; else if (id === 8) q = -0.3; return q > 0.5 ? T[2] : q < -0.5 ? T[1] : null; }, { floor: -7, amb: real ? 0.43 : who === 'big' ? 0.33 : 0.56 });
  const X = q => ({ x: Math.round(q.x * k), y: Math.round(q.y * k) }), dot = (q, c) => prDot(X(q), typeof c === 'number' ? c : PK(c)), st = 0.42 / k * 1.15, hot = real ? ['#1c0408', '#5c1410', '#b43c14', '#ff9830'] : ['#7c2c0c', '#c45418', '#ffa030', '#fff0a0'];
  if (p.jw > 0.06) {
    prPart(); prNoRim(); a5Mass([['p', [M(5.4, 4.8), M(15, 4.2), M(24.4, 3.6), J(19, -1), J(11, -1.4), J(3, -2)].map(q => [q.x * k, q.y * k, 1]), 1, 0.3]], a5R(hot), { grain: 0, amb: -0.1 }); prNoRim(); for (let i = 0; i < 22 * k; i++) dot(M(4 + 5 * hash2(i, 1, 3), 6 + 4 * p.jw * hash2(i, 2, 3)), hot[i > 9 ? 3 : 2]);
    const o = clamp(p.jw * 1.5, 0.25, 1), tooth = (f, u, v, len, w, d) => { len *= SDG_HS * o; const n = Math.ceil(len * 1.6 * k); for (let i = 0; i <= n; i++) { const q = i / n, hw = w * SDG_HS * (1 - q) + 0.2; for (let e = -hw; e <= hw; e += st) dot(f(u + e / SDG_HS - 0.9 * q * q * d, v + d * len * q / SDG_HS), q < 0.16 ? '#c89858' : e < -hw * 0.3 ? '#f0d8a0' : '#ffffff'); } };
    for (const [u, l, w] of [[8.6, 2.6, 1.1], [11.4, 3.4, 1.2], [14.2, 2.8, 1.1], [16.8, 2.2, 0.9], [20.4, 6.2, 1.25], [23.4, 2.4, 0.8], [25, 2, 0.7]]) tooth(M, u, 3.7, l, w, 1); for (const [u, l, w] of [[6.6, 2.4, 1], [9.4, 3, 1.1], [12.2, 2.4, 1], [16.4, 5.2, 1.1], [18.6, 1.8, 0.7]]) tooth(J, u, -0.9, l, w, -1);
  }
  // its lip, the skin of its nose gathered up, its nose
  prPart(); prNoRim(); for (let u = 6.4; u < 26; u += st) { dot(M(u, 3.4 - 0.4 * Math.sin(u * 1.9)), real ? '#1a0508' : '#8a3a10'); if (u > 8 && p.jw > 0.06) dot(M(u, 4.1 - 0.5 * Math.sin(u * 1.9)), real ? '#8c3020' : '#d07028'); } if (p.jw > 0.2) for (const [a, b, c, d] of [[10, -2.4, 12.6, 1.4], [12.6, -2, 15, 1.4], [15.2, -1.4, 17.2, 1.4], [18, -0.8, 19.4, 1.2]]) for (let i = 0; i <= 6; i++) { dot(M(lerp(a, c, i / 6), lerp(b, d, i / 6)), T[0][1]); dot(M(lerp(a, c, i / 6) - 0.9, lerp(b, d, i / 6)), T[0][4]); } for (const [u, v] of [[25.6, -0.6], [26.6, -0.2], [27.2, 0.6], [26, 0.6], [27, 1.4], [26.2, 1.6]]) dot(M(u, v), '#0c0408'); dot(M(26, -1), '#c88850');
  // its eye: white, and nothing in it. (Or a dog's.)
  if (p.ey > 0.25) { for (let u = 4.4; u < 12; u += st) { dot(M(u, -3.6 + (u - 4.4) * 0.42), real ? '#0c0408' : '#5c1c0c'); if (!real) dot(M(u, -4.5 + (u - 4.4) * 0.42), '#8a3a10'); dot(M(u, -0.6 + (u - 4.4) * 0.2), real ? '#1c080c' : '#5c1c0c'); if (!real) dot(M(u, 0.3 + (u - 4.4) * 0.2), '#a84c14'); } for (let u = 6; u < 11; u += st) { dot(M(u, -2.4 + (u - 6) * 0.34), p.ey > 0.7 ? '#ffffff' : '#ffd890'); if (u > 6.6 && u < 10.4 && p.ey > 0.7) dot(M(u, -1.5 + (u - 6) * 0.26), '#fffbe0'); } }
  else { for (let u = 6; u < 10.4; u += st) { dot(M(u, -2.7 + (u - 6) * 0.16), '#0c0408'); dot(M(u, -1.5 + (u - 6) * 0.1), '#1c0a08'); } dot(M(8.4, -2.2), '#f0c070'); }
  if (what.claws !== false) for (const [q, a] of tip) for (let i = 0, n = Math.ceil(7 * Math.max(1, k * 0.8)); i <= n; i++) { const e = i / n, r = sdgTurn(e * 4.6, e * e * 1.4 - 0.6, a), c = { x: q.x + r.x, y: Math.min(-0.8, q.y + r.y) }, col = e < 0.3 ? '#3c1810' : '#fff6d8'; dot(c, col); if (k > 2) for (let j = -1.1 * (1 - e); j <= 1.1 * (1 - e); j += st) dot({ x: c.x, y: Math.min(-0.5, c.y + j) }, e < 0.3 ? '#5c2810' : '#ffffff'); }
  const u = (q, d) => ({ x: q.x * k, y: (q.y - d) * k }); G.back = [u(M(-1, -6.6), 0), u(N, 7), u(W, 1), u(R, 12.6), u(L, 7), u(ad(P, -4, 0), 8.6), u(G.T[2], 1), u(G.T[4], 0)]; G.eye = u(M(8.4, -1.6), 0); G.mouth = u(M(20, 5), 0); G.k = k; return G;
}
// ================================================================ ONLY LIGHT: its edge brighter than the rest of it, and it's going, toward the back
function sdgSheer(t, sd) {
  const { SW, col, id, w, h, ox } = PR, W = PK('#fffce0'), n = Math.floor(t * 9); for (let y = 0; y < h; y++) for (let x = 0, i = y * SW; x < w; x++, i++) { if (!col[i]) continue; const X = x + ox, b = clamp((-X - 26) / 84, 0, 1), q = b > 0 ? flbNoise((x + n * 5) / 10 + sd, y / 2.1, sd + 3) : 1; if (q < b * 0.72 - 0.05) { col[i] = 0; id[i] = 0; continue; } }
  for (let y = 0; y < h; y++) for (let x = 0, i = y * SW; x < w; x++, i++) if (col[i] && (y === 0 || !col[i - SW] || x === w - 1 || !col[i + 1])) col[i] = W;
}
// one picture of one of them, into st. who: 0 the real one, 1 and 2 the others
function sdgMake(p, who, st, tint, t, o = {}) {
  const k = SDG_K * (o.k || 1), q = p, x0 = Math.min(-60, q.bx - q.ln * 0.68 - 60), x1 = 82, y0 = Math.min(-96, -q.h - 58), y1 = 8; prBegin(clamp(Math.floor(x0 * k), -219, -10), clamp(Math.floor(y0 * k), -214, -10), clamp(Math.ceil(x1 * k), 10, 219), 10); const G = sdgBody(q, who ? 'light' : 'real', k, { hair: !who, claws: true });
  if (who) sdgSheer(t || 0, who * 7); else a6Light(3, { sun: '#fff0a0', k: o.cold ? 0.7 : 1, dim: o.cold ? 0.22 : 0, to: '#2a0c1c', wash: o.cold ? 0.2 : 0.34, cool: o.cold ? '#6c88d8' : '#e07838' }); sprKeep(st, !who, tint || null, '#fff4c8'); st.G = G; return st;
}

// ================================================================ THE FIRE ON THEM
// one body of it, from its head to its tail: locks that start on its back, melt together near it and come apart further off. It's painted as heat, and the heat has colors
//   dx, dy  which way it's carried, so far as its own body's concerned. L how far, n how much
const SDG_FW = 300, SDG_FH = 234, SDG_FX = 206, SDG_FY = 202, SDG_FR = ['#6a1c12', '#b8481a', '#f0902a', '#ffcc58', '#fff6cc'].map(PK), SDG_FL = ['#e48a2c', '#f8b044', '#ffd268', '#ffeca0', '#ffffe8'].map(PK), sdgHeat = { b: null };
const sdgFar = v => 50 + 0.21 * Math.min(480, v);          // how far it reaches, at that speed
function sdgFire(fp, G, t, sd, o) {
  const W = fp.W || SDG_FW, Q = fp.H || SDG_FH, FX = fp.X || SDG_FX, FY = fp.Y || SDG_FY; if (!fp.c) { fp.c = document.createElement('canvas'); fp.c.width = W; fp.c.height = Q; fp.g = fp.c.getContext('2d'); fp.I = fp.g.createImageData(W, Q); fp.U = new Uint32Array(fp.I.data.buffer); } fp.on = false; if (!(o.n > 0.02)) return; if (!sdgHeat.b || sdgHeat.b.length < W * Q) sdgHeat.b = new Float32Array(W * Q); const H = sdgHeat.b; H.fill(0, 0, W * Q); fp.U.fill(0);
  const B = a5Sp(G.back, 7, true), m = B.length - 1, N = Math.round(24 * Math.min(1.4, o.n)), wa = Math.atan2(o.dy, o.dx), h = (i, c) => hash2(i, c, sd); let x0 = W, x1 = 0, y0 = Q, y1 = 0;
  for (let i = 0; i < N; i++) {
    const u = clamp((i + 0.15 + 0.7 * h(i, 1)) / N, 0, 1), e = Math.min(m - 1, Math.floor(u * m)), P = B[e], R = B[e + 1], a0 = Math.atan2(R.y - P.y, R.x - P.x), ph = 6.3 * h(i, 7), be = 0.72 + 0.28 * Math.sin(t * (7 + 5 * h(i, 5)) + ph * 3), L = o.L * (0.34 + 0.95 * Math.pow(h(i, 2), 1.6)) * be * (u < 0.14 ? 0.62 : u > 0.82 ? 0.7 : 1), r0 = o.w * (4.2 + 5.6 * h(i, 3)) * (u > 0.82 ? 0.55 : u < 0.14 ? 0.7 : 1), am = 0.24 + 0.34 * h(i, 8), n = Math.max(6, Math.ceil(L / 3.2)); let x = P.x + FX, y = P.y + FY + 2, da = wa - a0; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
    for (let j = 0; j <= n; j++) {
      const s = j / n, r = r0 * Math.pow(1 - s, 0.72) * (s < 0.12 ? 0.8 + 1.7 * s : 1), hh = (1.06 - 0.9 * s) * Math.min(1, o.n * 1.1), X0 = Math.max(0, Math.floor(x - r)), X1 = Math.min(W - 1, Math.ceil(x + r)), Y0 = Math.max(0, Math.floor(y - r)), Y1 = Math.min(Q - 1, Math.ceil(y + r)), rr = Math.max(0.6, r * r); if (X0 < x0) x0 = X0; if (X1 > x1) x1 = X1; if (Y0 < y0) y0 = Y0; if (Y1 > y1) y1 = Y1;
      for (let yy = Y0; yy <= Y1; yy++) for (let xx = X0, k = yy * W + X0; xx <= X1; xx++, k++) { const d = ((xx - x) * (xx - x) + (yy - y) * (yy - y)) / rr; if (d >= 1) continue; const v = hh * (1 - 0.62 * d); H[k] = H[k] > v ? H[k] + v * 0.06 : v + H[k] * 0.06; }
      const a = a0 + da * smooth(clamp(s * 2.4, 0, 1)) + am * Math.sin(s * 5.2 - t * (12 + 4 * h(i, 9)) + ph) * (0.25 + s); x += Math.cos(a) * L / n; y += Math.sin(a) * L / n;
    }
  }
  // and single ones, thin and long, over the top of it
  for (let i = 0; i < Math.round(9 * Math.min(1.4, o.n)); i++) {
    const g = c => hash2(i, c, sd + 60), u = 0.08 + 0.86 * (i + g(1)) / 9, e = clamp(Math.floor(u * m), 0, m - 1), P = B[e], R = B[e + 1], a0 = Math.atan2(R.y - P.y, R.x - P.x), L = o.L * (0.9 + 0.7 * g(2)) * (0.8 + 0.2 * Math.sin(t * 9 + i * 2)), n = Math.ceil(L), ph = 6.3 * g(3); let x = P.x + FX, y = P.y + FY - 1, da = wa - a0; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
    for (let j = 0; j < n; j++) { const q = j / n, a = a0 + da * smooth(clamp(q * 2, 0, 1)) + (0.3 + 0.2 * g(4)) * Math.sin(q * 5 - t * (11 + 4 * g(5)) + ph) * (0.2 + q); x += Math.cos(a); y += Math.sin(a); const X = Math.round(x), Y = Math.round(y); if (X < 1 || Y < 1 || X >= W - 1 || Y >= Q - 1) break; if (q > 0.6 && hash2(j >> 1, i, 5) < (q - 0.6) * 1.6) continue; const v = (i & 1 ? 1.02 : 0.42) * (1 - 0.55 * q), k = Y * W + X; H[k] = v; if (q < 0.55) H[k + W] = v * 0.8; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y + 1 > y1) y1 = Y + 1; }
  }
  const C = o.light ? SDG_FL : SDG_FR; for (let y = y0; y <= y1; y++) for (let x = x0, k = y * W + x0; x <= x1; x++, k++) { const v = H[k]; if (v <= 0.1) continue; const c = v * 5.1 - 0.5 + (bayer(x, y) - 0.5) * 0.7; if (c < 0) continue; fp.U[k] = C[c > 4 ? 4 : c | 0]; } if (x1 >= x0) { fp.g.putImageData(fp.I, 0, 0); fp.on = true; }
}
// one of them by itself, for looking at (and for the small pictures)
function sdgStill(n, who = 0, o = {}) { const p = Object.assign({}, SDG_PO[n] || SDG_PO.id, o.p), st = sdgMake(sdgGait(p, o.d || 0), who, {}, null, 1, o), fp = {}; sdgFire(fp, st.G, 1.3, 11 + who * 9, { n: p.fm, L: sdgFar(o.sp || 0) * (o.k || 1), w: o.k || 1, dx: -(26 + 0.42 * (o.sp || 0)), dy: -62, light: !!who }); return { st, fp }; }

// ================================================================ ALL THREE OF THEM, once a picture
//   S.M[i]   one each, 0 the real one: x y on the ground, z how high, f which way it faces, sz how big, al how much of it there is, lk whether it's lit, p how it stands, st fp the picture of it and of its fire
//   S.trk S.s   the plan they're on and how far into it. S.FL S.TP   things to draw this once: on the ground under everybody, and over everybody
const sdgCalm = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced';
function sdgHere(v, F, t) {
  const S = { F, u: v.u, v, t, M: [], FL: [], TP: [], n: 0, dz: 0, gd: 0, tr: [] }; for (const i of [0, 1, 2]) S.M[i] = { i, st: {}, fp: {}, x: null, y: 0, z: 0, f: -1, sz: 1, al: 1, lk: 1, p: SDG_PO.id, pt: -9, d: 40 * i, sp: 0, wx: 0, wy: 0, ph: i * 2.1 + 0.4 };
  const put = (y, fn) => (View.props = View.props || []).push({ F, t0: -1e9, t1: 2e9, y, draw: (q, T) => { if (Math.abs(T - S.t) < 0.1) fn(q, T); } });
  put(() => -5.95e4, (q, T) => { if (typeof sdgGround === 'function') sdgGround(q, S, T); for (const fn of S.FL) fn(q, T); }); put(() => -5.9e4, (q, T) => { for (const M of S.M) sdgShade(q, S, M, T); }); for (const i of [2, 1, 0]) put(() => { const M = S.M[i]; return M.x == null || M.al <= 0 ? 1e6 : M.y + 0.2 * (3 - i) / 3; }, (q, T) => { if (S.M[i].al > 0 && S.M[i].x != null) sdgShow(q, S, S.M[i], T); }); put(() => 4.6e5, (q, T) => { for (const fn of S.TP) fn(q, T); }); return S;
}
const sdgSolid = (S, M) => M.i === 0 || !!(S.trk && S.trk.fin && S.s > S.trk.inn && S.s < S.trk.TL + 0.6);
function sdgShow(q, S, M, t) {
  const st = M.st; if (!st.w || M.lk <= 0.01) return; const so = sdgSolid(S, M), a = M.al * (so ? 1 : M.lk * (0.8 + 0.04 * Math.sin(t * 23 + M.ph) + 0.03 * Math.sin(t * 9.1 + M.ph * 3))), z = M.sz; q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(M.x), Math.round(M.y - M.z)); q.scale(M.f * z, z);
  if (M.fp.on) { q.globalAlpha = a * (so ? 1 : 0.86); q.drawImage(M.fp.c, -SDG_FX, -SDG_FY); } q.globalAlpha = a; q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore();
}
// the shadow of the one that's real: all of it, down the hill in front of it, because the sun's behind it
function sdgShade(q, S, M, t) {
  const st = M.st; if (!st.w || !sdgSolid(S, M) || M.x == null || M.al <= 0) return; const a = M.al * 0.66 * clamp((M.sz - 0.3) / 0.4, 0, 1) * (S.shade == null ? 1 : S.shade); if (a <= 0.01) return; const z = M.sz, L = S.long || 1; q.save(); q.imageSmoothingEnabled = false; q.globalAlpha = a; q.transform(M.f * z, 0, 0.62 * z * L, -0.36 * z * L, Math.round(M.x - M.z * 0.62), Math.round(M.y + M.z * 0.36) - 1); q.drawImage(st.c, st.w, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore();
}
// a point of its own, on the stage
const sdgWorld = (M, q) => ({ x: M.x + M.f * M.sz * q.x, y: M.y - M.z + M.sz * q.y });
// nobody's doing anything. It looks up, it looks along the ground, its tail goes, it breathes
function sdgIdle(S, M, t) {
  const c = (t + M.ph * 2.3) / 5.2, n = Math.floor(c), q = c - n, w = hash2(n, M.i, 21), L = SDG_PO, k = w > 0.24 ? smooth(clamp((q - 0.34) / 0.07, 0, 1)) * (1 - smooth(clamp((q - 0.72) / 0.09, 0, 1))) : 0, P = Object.assign({}, sdgMixP(L.id, w > 0.6 ? L.i2 : L.i3, k)), b = Math.sin(t * 3.1 + M.ph);
  P.h += 0.8 * b; P.hp += 0.4 * Math.sin(t * 3.1 + M.ph - 0.6); P.nk += 1.6 * Math.sin(t * 1.3 + M.ph); P.hd += 1.2 * Math.sin(t * 1.7 + M.ph * 2); P.t0 += 5 * Math.sin(t * 1.9 + M.ph); P.t2 += 9 * Math.sin(t * 2.6 + M.ph * 2); P.jw += 0.06 * b; const e = ((t + M.ph * 3) % 3.7) / 0.3; if (e < 1) P.ea = clamp(P.ea - 0.5 * Math.sin(Math.PI * e), 0, 1); return P;
}
// they run through each other, and each of them stops somewhere else
function sdgGo(M, x, y, t) { const d = Math.hypot(x - M.x, y - M.y); M.go = { t0: t + 0.05 * M.i, len: 0.46 + d * 0.0021, x0: M.x, y0: M.y, x1: x, y1: y, b: (M.i & 1 ? -1 : 1) * (16 + d * 0.12) }; }
function sdgEach(v, p0, F, t, a) {
  let S = v.sdg; if (!S || S.F !== F || t < S.t - 0.25) S = v.sdg = sdgHere(v, F, t); if (t <= S.t && S.M[0].x != null) return S; const dt = clamp(t - S.t, 0, 0.05), u = v.u; S.t = t; S.dt = dt; S.FL.length = 0; S.TP.length = 0; S.n++; S.shade = 1; S.long = 1;
  const ar = F.arrive && F.arrive[u.id], as = ar != null && typeof ARRIVE !== 'undefined' && ARRIVE.sundogs ? t - ar : 99, come = as < (typeof ARRIVE !== 'undefined' && ARRIVE.sundogs ? ARRIVE.sundogs.len : 0), fs = u.down && v.fallT != null && t >= v.fallT ? t - v.fallT : -1, act = a && a.actor === u && a.sf && a.sf.D ? a : null; S.come = come; S.as = as; S.fs = fs; S.act = act; S.trk = null; S.s = 0; S.w = -1; let D = null, sh = null;
  if (come && typeof sdgComing === 'function') { S.cm = S.cm || sdgComing(F, u); S.trk = S.cm; S.s = as; D = S.cm.D; } else if (fs >= 0 && typeof sdgGoing === 'function') { S.gn = S.gn || sdgGoing(F, u, S); S.trk = S.gn; S.s = fs; D = S.gn.D; } else if (act) { const C = jgClock(v, act, t); S.trk = act.sf; S.w = C.w; S.s = C.w >= 0 ? act.lastL - act.t0 + C.w : C.s; D = act.sf.D; sh = sdgShift(act, S.s); }
  const hurt = v.hurtT != null && t >= v.hurtT && t - v.hurtT < 0.6 ? t - v.hurtT : -1, near = (F.act && F.act.actor && F.act.actor.side === 'hero' && !F.act.done && F.act.target === u) || (F.choosing && p0 && p0.up > 0.5), to = (x, y, d) => (Math.abs(y - x) <= d ? y : x + Math.sign(y - x) * d); S.dz = to(S.dz, u.broken && !u.down ? 1 : 0, dt * 4); S.gd = to(S.gd, near || (p0 && p0.up > 0.5) ? 1 : 0, dt * 6); const out = act && act.sf.out;
  for (const M of S.M) {
    const i = M.i, x0 = M.x, y0 = M.y, z0 = M.z, sz0 = M.sz, L = D && D[i]; let P;
    if (i) { const on = S.trk && S.trk.fin ? 1 : out && out.i === i ? (t < out.t ? 1 : 0) : S.trk && S.trk.off && S.trk.off[i] != null ? (S.s < S.trk.off[i] ? 1 : 0) : sdgLit(u, i) ? 1 : 0; if (on < M.lk && M.lk === 1 && typeof sdgPuff === 'function' && M.x != null && M.al > 0) sdgPuff(S, M, t); M.lk = to(M.lk, on, dt / (on ? 0.3 : 0.22)); } else M.lk = 1;
    if (L) { const q = sdgAt(L.P, S.s); M.x = q.x; M.y = q.y; M.z = q.z; if (sh && (sh.x || sh.y) && (sh.i == null || sh.i === i || sh.i === -1)) { M.x += sh.x; M.y += sh.y; } { let j = 0; while (j < L.F.length - 1 && L.F[j + 1][0] <= S.s) j++; M.f = L.F[j][1]; } M.sz = sdgRowAt(L.Z, S.s); M.al = sdgRowAt(L.A, S.s); P = sdgPose(L.K, S.s); M.go = null; M.hk = null; }
    else {
      const H = sdgSpot(u, i); M.al = 1; M.sz = 1; if (M.x == null) { M.x = H.x; M.y = H.y; M.hk = H.x + ',' + H.y; } if (M.hk == null) M.hk = H.x + ',' + H.y; if (M.hk !== H.x + ',' + H.y) { M.hk = H.x + ',' + H.y; sdgGo(M, H.x, H.y, t); } P = sdgIdle(S, M, t); M.z = 0;
      if (M.go) { const G = M.go, k = clamp((t - G.t0) / G.len, 0, 1), e = k < 0.12 ? k * k * 4.2 : lerp(0.06, 1, 1 - Math.pow(1 - (k - 0.12) / 0.88, 1.35)), b = G.b * Math.sin(Math.PI * e); M.x = lerp(G.x0, G.x1, e) + b * 0.9 * Math.sign(G.y1 - G.y0 || 1); M.y = lerp(G.y0, G.y1, e) + b * 0.5; if (t > G.t0) { const r = smooth(clamp(k / 0.14, 0, 1)) * (1 - smooth(clamp((k - 0.86) / 0.14, 0, 1))); P = sdgMixP(P, SDG_PO.run, r); if (k > 0.84) P = sdgMixP(P, SDG_PO.sk, Math.sin(Math.PI * clamp((k - 0.84) / 0.16, 0, 1)) * 0.8); if (x0 != null && Math.abs(M.x - x0) > 0.4) M.f = Math.sign(M.x - x0); } if (k >= 1) { M.x = G.x1; M.y = G.y1; M.go = null; M.f = -1; } } else { M.x = H.x; M.y = H.y; M.f = -1; }
      if (S.gd > 0) P = sdgMixP(P, i ? SDG_PO.lo : SDG_PO.gd, smooth(S.gd)); if (S.dz > 0) { P = Object.assign({}, sdgMixP(P, SDG_PO.kn, smooth(S.dz))); P.h += 1.4 * Math.sin(t * 4 + M.ph) * S.dz; }
    }
    // hit: the one that's real. The other two flicker
    if (hurt >= 0 && fs < 0 && !come && i === 0) { const k = smooth(clamp(hurt / 0.05, 0, 1)) * (1 - smooth(clamp((hurt - 0.18) / 0.36, 0, 1))); if (k > 0) { P = sdgMixP(P, u.broken ? SDG_PO.kn : SDG_PO.hu, 0.94 * k); M.x -= M.f * 10 * k; } } else if (hurt >= 0 && i && hurt < 0.34) M.al *= hash2(Math.floor(t * 24), i, 5) > 0.45 ? 1 : 0.45;
    const mx = x0 == null ? 0 : M.x - x0, my = x0 == null ? 0 : M.y - M.z - y0 + z0, mv = x0 == null || Math.abs(mx) > 90 ? 0 : Math.hypot(mx, (M.y - y0) * 1.5) / Math.max(0.2, (M.sz + sz0) / 2); M.d += mv; if (dt > 0 && Math.abs(mx) < 90) { const k = 1 - Math.exp(-dt / 0.075); M.sp += (mv / dt - M.sp) * k; M.wx += (mx / dt / M.sz - M.wx) * k; M.wy += (my / dt / M.sz - M.wy) * k; } M.p = sdgGait(P, M.d); M.fm = (P.fm == null ? 1 : P.fm) * (S.trk && S.trk.fm && i === 0 ? S.trk.fm(S.s) : 1);
    M.hot = 0; if (D || M.go) M.hot = M.sp > 60 ? 1.5 : 0.8; if (act && i === 0) for (const b of act.blows) if (Math.abs(t - b.L) < 0.12) M.hot = 4; if (hurt >= 0 && hurt < 0.1 && i === 0) M.hot = 4; M.tn = i === 0 ? v.sdTn : null;
  }
  // one of them's painted again each time, whichever's waited longest. The real one's turn comes round sooner
  { const age = M => (t - M.pt) * (M.i ? 1 : 1.5) * (M.hot || 0.6), L = S.M.filter(M => M.x != null && M.al > 0 && M.lk > 0).sort((x, y) => age(y) - age(x)); L.forEach((M, i) => { if (M.pt > -5 && (M.hot < 3 || i > 1) && (i > 0 || age(M) < 0.03)) return; sdgPaintM(S, M, t); }); }
  if (typeof sdgAfter === 'function') sdgAfter(S, t); return S;
}
function sdgPaintM(S, M, t) {
  const so = sdgSolid(S, M); M.pt = t; sdgMake(M.p, so ? 0 : M.i, M.st, M.tn, t, { cold: M.fm < 0.2 }); const sp = Math.min(520, M.sp), k = clamp(sp / 200, 0, 1); sdgFire(M.fp, M.st.G, t, 11 + M.i * 9, { n: M.fm, L: sdgFar(sp), w: 1, dx: lerp(-24, -(26 + 0.42 * Math.abs(M.wx)), k), dy: -62 - 0.3 * clamp(M.wy, -300, 300) * k, light: !so });
}
if (typeof a6Art === 'function') {
  const U = { fl: 1, lean: 0, drop: 0, jy: 0, go: 0, gait: 0, tip: 0, wk: 0, wg: 0, hid: 0, roll: 0, piv: 30, up: 0, hu: 0, dz: 0, ht: 0 };
  a6Art('sundogs', 3, { idle: Object.assign({}, U), guard: Object.assign({}, U, { up: 1 }), hurt: Object.assign({}, U, { hu: 1 }), daze: Object.assign({}, U, { dz: 1 }) }, () => {}, { hitY: 46, hitX: -26, hz: 44, stride: 60, lit: null, smooth: { hold: {} }, wants: () => false,
    state(v, p, t, a) { v.shK = 0; sdgEach(v, p, View.F, t, a); },
    // none of the engine's own: each of them stands in a place of its own among everybody else (sdgHere)
    art: { draw(p, st, d = {}) { const v = st.a5V; if (v) v.sdTn = d.tint || null; else if (!st.c) { const f = sdgFaces(); st.c = f.c; st.w = f.w; st.h = f.h; st.ox = f.ox; st.oy = f.oy; st.drawn = 1; return st; } if (!st.c) { st.c = document.createElement('canvas'); st.c.width = st.c.height = 1; } st.w = st.h = 0; st.ox = st.oy = 0; st.drawn = 1; return st; }, tall: 82, wide: 120, front: 78, mass: 1, camTall: 118, face: { x: -66, y: -44, size: 50 }, hurt: () => ({ hu: 1 }) } });
}
// for the turn order and the book: the real one, looking at you, and another one behind it
const SDG_FCE = {}; function sdgFaces(W = 220, H = 150, card) {
  const id = card ? 1 : 0; if (SDG_FCE[id]) return SDG_FCE[id]; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; g.imageSmoothingEnabled = false; const one = (n, who, x, y, al) => { const s = sdgStill(n, who); g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(-1, 1); if (s.fp.on) g.drawImage(s.fp.c, -SDG_FX, -SDG_FY); g.drawImage(s.st.c, 0, 0, s.st.w, s.st.h, s.st.ox, s.st.oy, s.st.w, s.st.h); g.restore(); }; if (card) { one('i1', 1, W / 2 - 2, H - 46, 0.92); one('i2', 0, W / 2 + 14, H - 2, 1); } else { one('i2', 1, W / 2 + 34, H - 16, 0.85); one('gd', 0, W / 2 + 4, H - 4, 1); } return (SDG_FCE[id] = { c, w: W, h: H, ox: -W / 2, oy: -H + 6 });
}
