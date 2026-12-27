'use strict';
// SUPER ??? (plan 88, the last tournament, round 4): how he stands and what he carries. Loads after ar-nobody-moves.js, nobody4-*.js and ar-knight-*.js (the knight's own paint).
//   ANB.sword(q, x, y, phi, e, o)  the long half of the knight's sword. (x, y) its handle on the stage. phi round him (0 in front of him, 90 toward us, 180 behind), e up. o.f 1 he faces right, -1 left
//   ANB.SW[move](a, s, H)          where it is during a move: { x, y, phi, e } (x, y only when it isn't in his hand)
//   ANB.now(F, t)                  where it is now, whoever's turn it is
//   ANB.key(K, s, v)               a value by its keys [when it's there, value, how long it took, ease]
//   the three swords in the ground (F.anbSw: when each went in), and the knight, kneeling (F.anbHand: what's in his claw)
const ANB = (() => {
  const E = { in: k => k * k, in3: k => k * k * k, out: k => 1 - (1 - k) * (1 - k), lin: k => k }, U = (s, a, b) => clamp((s - a) / (b - a), 0, 1);
  function key(K, s, v) { for (const [t, x, d = 0.2, e] of K) { if (s >= t) { v = x; continue; } if (s > t - d) return lerp(v, x, (E[e] || smooth)((s - t + d) / d)); break; } return v; }
  const L = 147, SC = 1.75, HOME = { x: 484, y: 283 }, STICK = [[494, 238], [516, 233], [538, 238]], ST = { x: 580, y: 252, sc: 1.12 };          // L: from his hand to the point of it. SC: how many times the size it was in the knight's hand it's drawn
  // (its pictures, one for each way it points, on big sheets: a canvas for each of them made everything else on the stage slower to draw)
  const POOL = new Map(), SHEET = [], AT = { n: 0, x: 0, y: 0, h: 0 }; let BB = null;
  function room(w, h) { if (AT.x + w > 2048) { AT.x = 0; AT.y += AT.h; AT.h = 0; } if (AT.y + h > 2048) { AT.n++; AT.x = AT.y = AT.h = 0; if (AT.n > 1) { AT.n = 0; POOL.clear(); for (const c of SHEET) c.getContext('2d').clearRect(0, 0, 2048, 2048); } } if (!SHEET[AT.n]) { const c = SHEET[AT.n] = document.createElement('canvas'); c.width = c.height = 2048; } const o = { cv: SHEET[AT.n], sx: AT.x, sy: AT.y, width: w, height: h }; AT.x += w + 1; AT.h = Math.max(AT.h, h + 1); return o; }
  function pic(sa, se, sr) {
    const id = sa * 1000000 + (se + 400) * 1000 + sr; let c = POOL.get(id); if (c) return c; const B = BB || (BB = arBuf(460, 460)), G = AKN_G, keep = [G.y0, G.k, G.flash, G.v, G.hot, G.warm], h = 300; B.begin(-230, -230 - Math.round(h * AKN_KY)); G.y0 = 0; G.k = SC; G.flash = 0; G.v = 0.6; G.hot = 0; G.warm = 0.6; aknSword(B, { c: [0, h, 0], d: aknDir(sa, se), r: sr }, 1, AKN_N0, {}); aknInk(B, 1); B.end(); [G.y0, G.k, G.flash, G.v, G.hot, G.warm] = keep;
    const w = B.x1 - B.x0, H = B.y1 - B.y0; if (w < 1) return null; c = room(w, H); c.cv.getContext('2d').drawImage(B.c, B.x0, B.y0, w, H, c.sx, c.sy, w, H); c.ox = B.ox + B.x0; c.oy = B.oy + B.y0 + Math.round(h * AKN_KY); POOL.set(id, c); return c;
  }
  const norm = a => ((a % 360) + 360) % 360, snap = (a, n) => norm(Math.round(a / n) * n), way = (phi, f) => (f > 0 ? phi : 180 - phi);
  // which way it points on the stage, and how much of its length you see
  function dir(phi, e, f) { const d = aknDir(way(phi, f), e), x = d[0], y = -d[1] * AKN_KY + d[2] * AKN_KZ; return { x, y, a: Math.atan2(y, x) / D2R, s: Math.hypot(x, y) }; }
  function sword(q, x, y, phi, e, o = {}) {
    const c = pic(snap(way(phi, o.f || -1), 9), snap(e, 3), snap(o.r || 0, 30)); if (!c) return; const X = Math.round(x) + c.ox, Y = Math.round(y) + c.oy; const h = o.floor == null ? c.height : Math.min(c.height, Math.round(o.floor) - Y); if (h > 0) q.drawImage(c.cv, c.sx, c.sy, c.width, h, X, Y, c.width, h);
  }
  // ---- the knight, down on one knee where he was left. ash all over him
  const KN = {}; let KB = null;
  function knight(hand) {
    if (KN[hand]) return KN[hand]; const B = KB || (KB = arBuf(860, 520)), P = Object.assign({}, AKN_REST, AKN_KN1, hand ? {} : { gx: -40, gh: 78, gz: 24 }, { x: 0, y: 0, sc: ST.sc }); P.path = P.pin = P.pin2 = null; B.begin(-430, -340); aknMan(B, aknBones(P), { hot: 0, v: 0.5, part: 1, n: AKN_N0, no: hand ? null : { sword: true }, warm: 0.5, rim: 1 }); aknAshed(B, 1, 0, 0); B.end(); const w = B.x1 - B.x0, h = B.y1 - B.y0, c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); if (w > 0) c.getContext('2d').drawImage(B.c, B.x0, B.y0, w, h, 0, 0, w, h); c.ox = B.ox + B.x0; c.oy = B.oy + B.y0; return (KN[hand] = c);
  }
  // his claw, where the handle is: he puts his hand here
  const CLAW = { x: ST.x - 40, y: ST.y - 74 }, SHOULDER = { x: ST.x - 6, y: ST.y - 126 };
  const SW = {}, own = F => { const a = F && F.act; return a && anbIs(a.actor) && a.nb ? a : null; };
  // in his hand at s: from the pose he's in
  const inHand = (a, s, phi, e, o) => { const H = N4.hands(a, s); return Object.assign({ x: H.h[0].x, y: H.h[0].y, f: H.f, phi, e, on: true }, o); };
  const stand = (o) => Object.assign({ x: HOME.x, y: HOME.y - 118, phi: 0, e: -90, f: -1, floor: HOME.y + 1, still: true }, o);
  function now(F, t) {
    const u = anbOf(F), a = own(F); if (!u) return null; if (a && SW[a.id]) { const s = N3.now(a), h = N3.how(a), e = a.lastL - a.t0; if (h && h !== 'end' && a.blows.length) { const p = SW[a.id](a, e), z = s - e, D = 0.72, k = U(z, 0, D); if (k >= 1) return stand({ hit: z - D }); const T = stand(), sp = lerp(p.e, -90 - 720, k); return { x: lerp(p.x, T.x, k), y: lerp(p.y, T.y, k) - 4 * 120 * k * (1 - k), phi: lerp(p.phi % 360, 0, U(k, 0, 0.4)), e: sp, f: -1, fly: true, floor: HOME.y + 1 }; } return SW[a.id](a, s); }
    return u.kind === 'arNobodyB' ? stand() : null;
  }
  // the air it has been through. r0, r1: which part of it. span: how long ago
  function trail(q, a, t, o = {}) { const T = View.F.t; void T; N4.smear(q, z => { const p = SW[a.id](a, z); if (!p || p.x == null) return null; const d = dir(p.phi, p.e, p.f || -1); return { x: p.x, y: p.y, a: d.a, s: d.s }; }, t, o.r0 ?? 46, o.r1 ?? L, o.span ?? 0.12, { hue: o.hue || 0, floor: o.floor }); }
  // the ground here, broken off: the road's stones, in this place's colours
  const HX3 = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), RK = { F: ['#f6deb6', '#e2be92', '#ba8a64'].map(HX3), U: ['#885c46', '#5e3a34', '#5e3a34'].map(HX3), E: HX3('#3a2224'), L: HX3('#20121a') }, RS = { c: null, on: new Uint8Array(288) };
  // (which of three sizes, which of four shapes, how far it has turned over: 24 to a turn. All on one sheet)
  function rock(k, sd, n) {
    const id = k * 96 + sd * 24 + n, X0 = n * 40, Y0 = (k * 4 + sd) * 40; if (!RS.c) { RS.c = document.createElement('canvas'); RS.c.width = 960; RS.c.height = 480; } if (RS.on[id]) return [X0, Y0]; RS.on[id] = 1;
    const h = i => hash2(i, sd, 17 + k), R = [5, 9, 14][k], th = [2, 4, 6][k], m = 5 + (sd & 1), V = []; for (let i = 0; i < m; i++) { const a = (i + 0.7 * (h(i) - 0.5)) / m * TAU, r = R * (0.72 + 0.4 * h(i + 9)); V.push([Math.cos(a) * r, Math.sin(a) * r * 0.8]); }
    const f = n / 24 * TAU + sd, cf = Math.cos(f), sp = sd * 1.3 + 0.5 * Math.sin(f), cs = Math.cos(sp), ss = Math.sin(sp), P = V.map(([x, y]) => [x * cs - y * ss, (x * ss + y * cs) * cf]), off = th * Math.abs(Math.sin(f)) + 1, inn = (X, Y) => { let o = false; for (let i = 0, j = m - 1; i < m; j = i++) { const A = P[i], B = P[j]; if (A[1] > Y !== B[1] > Y && X < (B[0] - A[0]) * (Y - A[1]) / (B[1] - A[1]) + A[0]) o = !o; } return o; }, Z = new Int8Array(1600);
    for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { const X = x - 19.5, Y = y - 19.5; if (inn(X, Y + off / 2)) { Z[y * 40 + x] = 2; continue; } for (let z = 0; z <= off; z++) if (inn(X, Y + off / 2 - z)) { Z[y * 40 + x] = 1; break; } }
    const I = new ImageData(40, 40), T = cf > 0 ? RK.F : RK.U; for (let y = 1; y < 39; y++) for (let x = 1; x < 39; x++) { const i = y * 40 + x, z = Z[i], q = hash2(x >> 1, y >> 1, sd + 3); let c; if (!z) { if (!(Z[i - 1] || Z[i + 1] || Z[i - 40] || Z[i + 40])) continue; c = RK.L; } else c = z === 1 ? (q > 0.72 ? T[2] : RK.E) : Z[i - 40] !== 2 ? T[0] : q > 0.8 || (x + y) & 1 && y > 20 ? T[2] : T[1]; I.data.set([c[0], c[1], c[2], 255], i * 4); }
    RS.c.getContext('2d').putImageData(I, X0, Y0); return [X0, Y0];
  }
  const slab = rock;
  N4.anbSlab = slab;
  FX_KINDS.anbRocks = function (q, e, u, dt) { for (let i = 0; i < e.n; i++) { const h = k => hash2(i, e.sd || 1, k), vx = ((h(1) - 0.5) * 1.3 + (e.d || 0)) * e.v, vy = -e.v * (0.8 + 1.1 * h(2)), x = e.x + (h(3) - 0.5) * (e.w || 20) + vx * dt, y = e.y + vy * dt + 330 * dt * dt; if (y > e.y + 4 + 8 * h(4) && vy + 660 * dt > 0) continue; const n = Math.floor(h(6) * 24 + dt * (16 + 20 * h(7)) * (vx < 0 ? -1 : 1)), [X, Y] = rock(Math.min(2, Math.floor(h(5) * 2.2 + (e.big ? 0.7 : 0))), i % 4, ((n % 24) + 24) % 24); q.drawImage(RS.c, X, Y, 40, 40, Math.round(x) - 20, Math.round(y) - 20, 40, 40); } };
  return { E, U, key, L, SC, HOME, STICK, ST, CLAW, SHOULDER, pic, dir, sword, knight, SW, own, inHand, stand, now, trail, norm };
})();
{
  const P = NOB_POSES, B = (...o) => Object.assign({}, NOB_BASE, { pk: 1, pl: 1, gl: 0, bo: 1 }, ...o, { adv: 0 }), W = (w0, w1, wr, wx) => ({ wd: 1, w0, w1, wr, wx: wx || 1.5 });
  // one hand on it, the other one where it always is
  const S = (rHx, rHy, o, w) => B({ pk: 0, rHx, rHy, fk: 0.06 }, o, w), K = (n, rHx, rHy, o, w) => { P[n] = S(rHx, rHy, o, w); };
  K('anbGrip', -13, -28, { rt: -4, tip: 8, ff: 5, fb: -6, cl: 0.2 }); K('anbHeft', 9, -31, { rt: -6, tip: 10, ff: 8, fb: -6, drop: 2, cl: 0.2 }); K('anbHeftD', 10, -24, { rt: 3, tip: 0, ff: 8, fb: -7, drop: 5, cl: 0.4 });
  K('anbSwW', -12, -37, { rt: -17, hx: -3, ff: 11, fb: -8, drop: 4, tip: 14, ey: 2, cl: 0.5 }); K('anbSwM', 2, -22, { rt: 4, hx: 2, ff: 15, fb: -10, drop: 7, ey: 2, cl: 1 }); K('anbSw', 16, -25, { rt: 14, hx: 5, ff: 18, fb: -13, drop: 6, tip: -4, ey: 2, cl: 1.4 }); K('anbSwF', 9, -21, { rt: 21, hx: 6, ff: 18, fb: -14, drop: 9, tip: -8, cl: 1.6 });
  K('anbRtW', 7, -22, { rt: 23, hx: 3, ff: 13, fb: -12, drop: 9, tip: -8, ey: 2, cl: 0.8 }); K('anbRtM', 13, -23, { rt: 10, hx: 4, ff: 16, fb: -12, drop: 7, ey: 2, cl: 1.2 }); K('anbRt', 17, -27, { rt: -2, hx: 3, ff: 17, fb: -12, drop: 5, tip: 4, ey: 2, cl: 1.4 }); K('anbRtF', -6, -29, { rt: -15, hx: 0, ff: 15, fb: -10, drop: 4, tip: 14, cl: 1.4 });
  K('anbOvW', -6, -49, { rt: -23, hx: -4, ff: 14, ffy: 7, fb: -7, drop: 2, tip: 18, ey: 2, cl: 0.6 }); K('anbOvM', 8, -47, { rt: 0, hx: 2, ff: 17, fb: -10, drop: 4, ey: 2, cl: 1.1 }); K('anbOv', 15, -19, { rt: 27, hx: 6, ff: 20, fb: -15, drop: 11, tip: -10, ey: 2, cl: 1.9 });
  K('anbPlantW', 3, -45, { rt: -6, tip: 8, ff: 5, fb: -5, cl: 0.3 }); K('anbPlant', 5, -24, { rt: 13, hx: 1, drop: 6, ff: 8, fb: -7, tip: -4, cl: 0.9 }); K('anbLeap', -9, -27, { rt: 10, ff: 9, ffy: 9, fb: -4, fby: 5, tip: -2, cl: 1.1 });
  P.anbShoul = Object.assign({}, P.n3Walk, { pk: 0, rHx: 4, rHy: -28, fk: 0.06 }); P.anbDrag = Object.assign({}, P.n3Walk, { pk: 0, rHx: -12, rHy: -17, fk: 0.06, rt: 8, tip: 0 });
  K('anbKnW', -13, -20, { ff: -5, ffy: 5, fb: 0, drop: 3, rt: -6, hx: -3, tip: 8, ey: 2, cl: 0.3 }); K('anbKn', -13, -19, { ff: 11, ffy: 19, fb: -2, hx: 8, air: 5, rt: 4, tip: -6, ey: 2, cl: 1.3 }, W(95, -32, 18, 6)); K('anbDuck', -13, -14, { ff: 9, fb: -10, drop: 13, rt: 31, hx: 0, tip: -6, cl: 0.7 }); K('anbHaulW', -14, -24, { ff: 12, fb: -10, drop: 13, rt: 11, hx: -2, tip: 2, ey: 2, cl: 0.5 }); K('anbHaul', 14, -25, { ff: 18, fb: -13, drop: 9, rt: 28, hx: 5, tip: -8, ey: 2, cl: 1.9 });
  K('anbTossW', 3, -15, { ff: 8, fb: -8, drop: 9, rt: 17, tip: -4, cl: 0.4 }); K('anbTossU', 6, -52, { ff: 5, fb: -5, fby: 3, rt: -10, tip: -16, cl: 0.2 }); P.anbLookU = B({ rt: -8, tip: -26, ff: 4, fb: -5, cl: 0.2 }); P.anbStand = B({ ff: 8, fb: -6, drop: 4, rt: 6, tip: 6, cl: 1.3 }); P.anbRideD = B({ ff: 11, fb: -10, drop: 11, rt: 19, tip: -6, ey: 2, cl: 1.9 });
  K('anbWhW', 14, -24, { ff: 9, fb: -9, drop: 7, rt: -14, hx: -3, tip: 10, ey: 2, cl: 0.5 }); K('anbWh', 15, -27, { rt: -25, hx: -4, ff: 10, fb: -3, fby: 2, drop: 5, tip: 16, cl: 1.6 }); K('anbWhU', 13, -32, { rt: -16, ff: 8, ffy: 10, fb: -2, fby: 14, tip: 8, cl: 1.8 }); K('anbWhH', -4, -48, { rt: -30, ff: 10, ffy: 14, fb: 0, fby: 10, tip: 16, ey: 2, cl: 1.4 });
  // nothing in either of them
  const F = (n, r, l, o, w) => { P[n] = B({ pk: 0, pl: 0, rHx: r[0], rHy: r[1], lHx: l[0], lHy: l[1], fk: 0.06 }, o, w); }, DN = { pk: 0, pl: 0, rHx: -6, rHy: -17, lHx: 8, lHy: -17, fk: 0.06 };
  P.anbIdle = Object.assign({}, P.idle, { bo: 1 }, DN); P.anbWalk = Object.assign({}, P.n3Walk, DN, { rHx: -8, rHy: -18, lHx: 9, lHy: -19 });
  F('anbAim', [-8, -26], [17, -31], { rt: -4, ff: 13, fb: -9, drop: 4, tip: 4, ey: 2, cl: 0.3 }); F('anbDraw', [-13, -28], [14, -30], { rt: -16, hx: -4, ff: 15, fb: -11, drop: 7, tip: 13, ey: 2, cl: 0.5 }); F('anbDraw2', [-17, -39], [14, -27], { rt: -29, hx: -6, ff: 16, fb: -12, drop: 9, tip: 21, ey: 2, cl: 0.4 }); F('anbHit', [22, -31], [-8, -23], { rt: 20, hx: 8, ff: 22, fb: -16, drop: 8, tip: -10, ey: 2, cl: 2 });
  F('anbCrouch', [2, -20], [10, -22], { rt: 23, drop: 11, ff: 8, fb: -11, tip: -6, ey: 2, cl: 0.4 }); F('anbDash', [-12, -20], [-6, -18], { rt: 31, hx: 3, drop: 8, ff: 14, fb: -15, fby: 4, tip: -16, ey: 2, cl: 1.9 }); F('anbJabW', [-6, -27], [-3, -26], { rt: -9, ff: 13, fb: -9, drop: 6, tip: 6, ey: 2, cl: 0.6 }); F('anbJab', [-9, -26], [22, -31], { rt: 13, hx: 6, ff: 18, fb: -12, drop: 6, tip: -5, ey: 2, cl: 1.4 });
  F('anbHookW', [-15, -30], [10, -28], { rt: -8, hx: -1, ff: 15, fb: -11, drop: 7, tip: 6, ey: 2, cl: 0.6 }); F('anbHook', [19, -34], [-5, -24], { rt: 25, hx: 7, ff: 17, fb: -15, drop: 8, tip: -14, ey: 2, cl: 1.8 }); F('anbBob', [3, -20], [12, -19], { rt: 35, drop: 14, ff: 14, fb: -12, tip: -14, ey: 2, cl: 0.8 }); F('anbUpW', [0, -24], [2, -13], { rt: 27, drop: 15, ff: 15, fb: -11, tip: -8, ey: 2, cl: 0.5 }); F('anbUp', [-11, -22], [14, -53], { rt: -11, hx: 5, ff: 13, fb: -10, fby: 5, tip: 16, ey: 2, cl: 1.7 });
  F('anbElbW', [8, -28], [-6, -22], { rt: -4, ff: 10, fb: -9, drop: 5, ey: 2, cl: 0.6 }); F('anbElb', [5, -35], [-10, -20], { rt: 27, hx: 9, ff: 18, fb: -15, drop: 7, tip: -12, ey: 2, cl: 1.7 }); F('anbBkW', [9, -24], [-6, -20], { rt: 18, hx: 2, ff: 11, fb: -10, drop: 6, tip: -6, cl: 0.7 }); F('anbBk', [20, -35], [-8, -19], { rt: -6, hx: 4, ff: 15, fb: -12, drop: 4, tip: 10, cl: 1.6 }); F('anbPmW', [-8, -20], [-4, -23], { rt: -8, ff: 11, fb: -9, drop: 5, ey: 2, cl: 0.6 }); F('anbPm', [-11, -20], [22, -27], { rt: 17, hx: 7, ff: 18, fb: -14, drop: 7, tip: -6, ey: 2, cl: 1.6 });
  // one goes back in. The kick is from that side
  const N = { pk: 1, pl: 0, lHx: 9, lHy: -18 }, O = { pk: 0, pl: 1, rHx: -7, rHy: -17, fk: 0.06 }; P.anbPkN = B(N, { rt: -3, tip: 10, ff: 6, fb: -6, drop: 1, ey: 2, cl: 0.2 }); P.anbPkF = B(O, { rt: -3, tip: 10, ff: 6, fb: -6, drop: 1, ey: 2, cl: 0.2 }); P.anbSlN = B(N, { rt: -15, ff: 14, fb: -8, drop: 7, tip: 12, ey: 2, cl: 1.3 }); P.anbSlF = B(O, { rt: -15, ff: 14, fb: -8, drop: 7, tip: 12, ey: 2, cl: 1.3 });
  P.anbKkW = B(N, { ff: -6, ffy: 9, fb: 1, rt: 12, hx: -1, drop: 4, tip: 0, ey: 2, cl: 0.4 }); P.anbKk = B(N, { ff: 26, ffy: 21, fb: -3, rt: -27, hx: -2, drop: 1, tip: 16, ey: 2, cl: 1.7 }, W(120, -4, 29)); P.anbSpW = B(O, { ff: 4, ffy: 20, fb: -1, rt: 16, hx: -2, drop: 5, tn: 0.45, tip: 4, ey: 2, cl: 0.6 }); P.anbSp = B(O, { ff: 25, ffy: 29, fb: -5, rt: -35, hx: -4, drop: 1, tip: 20, ey: 2, cl: 2 }, W(-128, 14, 31));
  F('anbBackS', [-2, -19], [11, -20], { rt: -12, ff: 15, ffy: 2, fb: -6, drop: 5, tip: 9, ey: 2, cl: 0.9 });
  // his turn, and yours
  P.anbNk0 = B({ pl: 0, lHx: 7, lHy: -41, rt: -2, tip: 6, ey: 1, cl: 0.2 }); P.anbNk1 = B({ pl: 0, lHx: 7, lHy: -41, rt: -4, tip: 26, ey: 1, cl: 0.4 }); P.anbNk2 = B({ pl: 0, lHx: 7, lHy: -41, rt: 3, tip: -22, ey: 1, cl: 0.4 }); F('anbCtA', [3, -37], [7, -36], { rt: 2, tip: 2, cl: 0.2 }); F('anbCtB', [-14, -30], [-9, -25], { rt: 11, hx: 1, tip: -8, ff: 7, fb: -6, cl: 0.5 }); F('anbCtC', [-17, -36], [8, -18], { rt: -5, tip: 10, ff: 6, fb: -5, cl: 0.2 }); F('anbNod', [-6, -17], [8, -17], { rt: 7, tip: -20, ey: 1, cl: 0.1 });
  F('anbReady', [1, -25], [12, -29], { rt: 5, ff: 12, fb: -10, drop: 5, tip: 0, ey: 2, cl: 0.4 }); F('anbTkA', [-5, -24], [11, -43], { rt: -10, hx: -3, ff: 11, fb: -13, drop: 6, tip: 8, ey: 2, cl: 0.9 }); F('anbTkB', [-13, -20], [4, -18], { rt: -25, hx: -6, ff: 14, fb: -8, drop: 5, tip: 28, ey: 1, cl: 1 }); F('anbTkC', [-9, -18], [9, -20], { rt: -12, hx: -4, ff: 12, fb: -10, drop: 5, tip: -32, ey: 1, cl: 1 }); F('anbDuck3', [0, -16], [11, -17], { rt: 33, drop: 16, ff: 12, fb: -13, tip: -8, ey: 2, cl: 0.6 });
  F('anbCatch', [-5, -24], [13, -34], { rt: -3, ff: 10, fb: -9, drop: 3, tip: 4, ey: 2, cl: 0.3 });
  // between the forms
  P.anbShrug = B({ sh: -3, rt: -5, tip: 12, cl: 0.8 }); K('anbHold', 15, -37, { rt: 4, tip: -8, ff: 8, fb: -5, cl: 0.1 }); K('anbHoldL', 13, -31, { rt: -13, hx: -2, tip: 4, ff: 11, fb: -8, drop: 4, cl: 0.3 }); K('anbLift', 7, -51, { rt: -9, tip: -14, ff: 8, fb: -6, cl: 0.5 }); F('anbFing', [15, -35], [17, -31], { rt: 10, tip: 2, ff: 8, fb: -6, cl: 0.1 }); F('anbOutA', [-4, -22], [9, -22], { rt: 5, tip: -14, drop: 1, cl: 0.1 }); F('anbOutB', [-10, -16], [13, -16], { rt: -5, tip: 9, ff: 7, fb: -7, drop: 2, ey: 2, cl: 1.5 });
}
{
  // ---- his third form stands with his hands out. The same body, and the same poses but for the one he rests in
  // (pictures it'll need: the rocks first, then the angles of the sword)
  ANB.warm = i => { if (i < 288) { N4.anbSlab(Math.floor(i / 96), Math.floor(i / 24) % 4, i % 24); return true; } i -= 288; if (i < 121) ANB.pic(180, ((i * 3) % 360 + 360) % 360, 0); else if (i < 142) ANB.pic((i - 121) * 9 % 360, 0, 0); return i < 142; };
  const poses = Object.create(NOB_POSES); poses.idle = NOB_POSES.anbIdle; const BARE = ART.anbBare = Object.create(ART.nobody); BARE.poses = poses; ART.anbNobody = ART.nobody;
  // ---- without the coat: no cloth, and a pale shirt with its collar up. p.nc is put there by his state
  let noCloth = false; const cl0 = saiCloth; saiCloth = function () { if (noCloth) return; return cl0.apply(this, arguments); };
  let SH = null; const shirt = () => { if (SH) return SH; const r = L => { const [d, m, l, h] = L.map(PK); return { d, m, l, h, sep: d, rgb: hexRGB(L[1]) }; }, C = r(['#3e3630', '#8a7f70', '#beb3a0', '#ece4d4']), F = r(['#2e2824', '#665c50', '#968b7a', '#bdb29e']); return (SH = { R: Object.assign({}, NOB.R, { coat: C, coatF: F }), ch: Object.assign({}, NOB.ch, { c: C.d, C: C.m, d: C.l, D: C.h, k: C.m, K: C.l }) }); };
  const d0 = ART.nobody.draw; ART.nobody.draw = function (p) { if (!p || !p.nc) return d0.apply(this, arguments); castRamps(NOB); const keep = [NOB.R, NOB.ch], s = shirt(); NOB.R = s.R; NOB.ch = s.ch; noCloth = true; try { return d0.apply(this, arguments); } finally { noCloth = false; [NOB.R, NOB.ch] = keep; } };
  const st0 = ART.nobody.state; ART.nobody.state = function (v, p, t, a) { st0.call(this, v, p, t, a); const F = View.F; if (F && F.anb && anbIs(v.u)) p.bo = 1; if (F && F.anb && anbIs(v.u) && F.anbCoat != null && (F.act ? View.dispTime(F.act, t) : t) >= F.anbCoat) p.nc = 1; };
  const up0 = View.update; View.update = function (t) {
    const F = this.F, u = F && F.anb && anbOf(F), v = u && this.of(u); if (v) {
      const want = u.kind === 'arNobodyC' && !(F.act && F.act.id === 'anbBack' && F.act.actor === u && N3.now(F.act) < ANB_GIVEB.out - 0.05) ? ART.anbBare : ART.nobody; if (v.art !== want) v.art = want;
      if (u.kind !== 'arNobody' && u.wing != null) { u.wing = null; v.nw = null; }
      if (!F.anbProp) { F.anbProp = true; anbProps(this, F); }
      // (one that isn't there right now isn't drawn at all: every one of them costs a whole layer)
      for (const o of this.props || []) if (o.F === F && !o.anbT) { o.anbT = 1; const from = o.t0, y = o.y; Object.defineProperty(o, 't0', { get: () => (View.F && y(View.F.t) < -1e8 ? 1e9 : from), configurable: true }); }
      // (the angles it'll need, one a frame while nothing much is going on, so the first swing doesn't stutter)
      if (F.anbWarm !== true && (F.phase === 'menu' || F.arrive && F.t < 7)) { const i = F.anbWarm || 0; F.anbWarm = ANB.warm(i) && (i % 2 || i >= 288 || ANB.warm(i + 1)) ? (i < 288 ? i + 2 : i + 1) : true; }
    } return up0.apply(this, arguments);
  };
}
// what stands on the stage with him: his three swords once they're in the ground, the knight, and the big one
function anbProps(V, F) {
  V.props = V.props || []; const add = (y, draw) => V.props.push({ F, t0: -1, t1: 1e9, y, draw }), ST = ANB.ST, u = anbOf(F);
  if (F.anbSw == null && u.kind !== 'arNobody') F.anbSw = [-9, -9, -9]; if (F.anbHand == null) F.anbHand = u.kind === 'arNobodyB' ? 0 : 1;
  const stuck = i => (q, t) => { if (!F.anbSw || t < F.anbSw[i]) return; const [x, y] = ANB.STICK[i], z = t - F.anbSw[i], w = z < 0.6 ? 7 * Math.exp(-z * 8) * Math.sin(z * 60) : 0; q.fillStyle = 'rgba(30,20,26,0.4)'; q.fillRect(x - 9, y - 1, 20, 2); NobWing.blade(q, i, x, y - 36, 90 + [5, -3, 4][i] + w, t, y + 1, 1, 0, 1.24); q.fillStyle = '#8c695a'; q.fillRect(x - 5, y, 10, 1); q.fillStyle = '#e2bf9c'; q.fillRect(x - 3, y - 1, 3, 1); }, SW3 = [0, 1, 2].map(stuck);
  add(() => ST.y, (q, t) => { if (F.anbSw) for (const f of SW3) f(q, t); const c = ANB.knight(F.anbHand ? 1 : 0), j = F.anbJolt != null && t - F.anbJolt < 0.3 && t >= F.anbJolt ? (Math.floor(t * 40) % 2 ? 1 : 0) : 0; q.fillStyle = 'rgba(26,18,26,0.42)'; for (let k = -5; k <= 6; k++) { const w = 74 * Math.sqrt(1 - (k / 7) ** 2); q.fillRect(Math.round(ST.x - w - 6), ST.y + k, Math.round(2 * w), 1); } q.drawImage(c, ST.x + c.ox + j, ST.y + c.oy); });
  add(t => { const p = ANB.now(F, t); if (!p) return -1e9; if (p.row != null) return p.row; const v = View.of(anbOf(F)); return p.still ? ANB.HOME.y : (v ? v.y : 288) + (Math.sin((p.phi || 0) * D2R) > 0.2 ? 1 : p.fly ? 1 : -0.5); }, (q, t) => {
    const p = ANB.now(F, t); if (!p) return; const v = View.of(anbOf(F)); if (p.on && v) { p.x += 0; } if (p.still) { q.fillStyle = 'rgba(30,20,26,0.4)'; q.fillRect(p.x - 14, ANB.HOME.y, 32, 3); }
    const w = p.hit != null && p.hit < 0.5 ? 3 * Math.exp(-p.hit * 9) * Math.sin(p.hit * 60) : 0; ANB.sword(q, p.x, p.y, p.phi, p.e + w, p); if (p.still) { q.fillStyle = '#6b4f4c'; q.fillRect(p.x - 9, ANB.HOME.y, 18, 1); q.fillStyle = '#e2bf9c'; q.fillRect(p.x - 6, ANB.HOME.y - 1, 5, 1); }
  });
}
