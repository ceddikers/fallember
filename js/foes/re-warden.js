'use strict';
// AREAS 1 TO 3, AGAIN: THE BELL WARDENS (docs/plan/90-areas-1-to-3-again.md). Loaded last.
//
// Two old people who have kept the Abbey's bells all their lives. HE is slow and tall, and the great bell weighs more than he does: it stands on the floor until he has to lift it, and every
// swing of it pulls him along. SHE is small, quick and exact: two hand bells at the ends of straight arms, a skirt that goes round after her, and each stroke damped on her shoulder.
//   His bell moves the FLOOR: the hall's own tiles stand up and lie down again.   Hers moves DUST and the WINDOWS: a pleated sheet of dust, long pieces of leaded glass, a folding screen of windows.
// Names in here start with reWd and RWD. Their rules are in js/foes/warden2-moves.js and haven't changed. Their first bodies and effects (warden.js, warden2-fx.js) still play the kits nobody uses any more.

// ================================================================ colors
const RWD_H = a5R(['#0a0a11', '#161823', '#242736', '#373b4e', '#535a71', '#7d86a0', '#b8c0d6']), RWD_HF = a5R(['#08080d', '#10121a', '#191c27', '#262937', '#373b4c', '#4e5468']);
const RWD_W = a5R(['#454156', '#76728a', '#a4a0b6', '#cac7d8', '#e6e3ee', '#f6f4fa']), RWD_G = a5R(['#4a2c0c', '#8a5a18', '#c08a2c', '#e8b84a', '#ffe49a']), RWD_S = a5R(['#4e2c24', '#7a4c3c', '#a87058', '#cc987c', '#ecc4a6']), RWD_SH = a5R(['#5e3a30', '#946652', '#c08c74', '#e6b89c', '#fcdcc6']);
const RWD_B = a5R(['#08070a', '#17131a', '#2b232a', '#463c3e', '#6e605c']), RWD_IR = ['#0c0e14', '#343a48', '#7c8698', '#d4dce8'].map(PK);
// bronze that has been rubbed bright where hands and weather get at it, and is green in the shade
const RWD_BZ = ['#0b1210', '#182a23', '#2a4638', '#4d6a4c', '#8b9658', '#d4be72', '#fff2c2'], RWD_BP = RWD_BZ.map(PK), RWD_HBZ = ['#22150c', '#4a3018', '#80592a', '#b88c42', '#e2c072', '#ffecb0', '#fffbe6'], RWD_HB = RWD_HBZ.map(PK);
const RWD_ROSE = ['#1c0812', '#4c1830', '#862c4c', '#cc5c78', '#ffb4c0'], RWD_GOLD = ['#1e1206', '#503410', '#90621c', '#d49c3c', '#ffe094'], RWD_BLUE = ['#080e24', '#182a5e', '#2c4c96', '#5c88d0', '#bcdcff'], RWD_GLASS = [RWD_ROSE, RWD_GOLD, RWD_BLUE], RWD_LEAD = '#08080e';

// ================================================================ a bell
// its shape from the crown down, both in its own lengths; the lip flares
const RWD_PROF = [[0, 0.3], [0.05, 0.43], [0.12, 0.5], [0.25, 0.545], [0.45, 0.6], [0.65, 0.7], [0.8, 0.83], [0.92, 0.97], [1, 1]];
const reWdProf = k => { for (let i = 1; i < RWD_PROF.length; i++) if (k <= RWD_PROF[i][0]) { const [a, p] = RWD_PROF[i - 1], [b, q] = RWD_PROF[i]; return p + (q - p) * (k - a) / (b - a); } return 1; };
// what is at k (0 the crown, 1 the lip) and s (-1..1 across) of a bell: a tone 0-6, or -1. hang: how far the front of the lip bows down; mo: how far its mouth is turned to us; la, lb: where the light is, across it and along it
function reWdBellAt(k, s, hang, mo, la, lb) {
  if (mo > 0.02 && k > 1 - mo) { const z = (k - 1) / mo, e = z * z + s * s; if (e <= 1) return e > 0.74 ? (s * la - z * 0.4 > 0.1 ? 6 : z < 0 ? 4 : 5) : e > 0.6 ? 0 : z * -0.6 + s * -la > 0.15 ? 2 : z > -0.1 ? 1 : 0; }
  if (k < 0) return -1; const w = reWdProf(Math.min(k, 1)), r = s / w; if (r < -1 || r > 1 || k > 1 + hang * Math.sqrt(Math.max(0, 1 - s * s))) return -1;
  const nz = Math.sqrt(1 - r * r), fl = k > 0.72 ? (k - 0.72) * 2.2 : k < 0.12 ? 0.8 : 0.1, l = r * la - fl * lb * 0.55 + nz * 0.5; let t = 0.7 + 4.6 * Math.max(0, l);
  if (k > 0.88 && k < 0.915) t -= 2.4; else if (k >= 0.915) t += k > 0.97 ? -0.6 : 0.9; if (k > 0.14 && k < 0.17 || k > 0.245 && k < 0.275) t -= 1.5; else if (k >= 0.17 && k <= 0.2) t += 0.7;
  if (k > 0.5 && k < 0.6) t += Math.sin(r * 15) > 0.25 ? -1.3 : 0.2;          // (the writing round it)
  if (r > 0.94 || r < -0.94) t -= 0.9; return clamp(Math.floor(t), 0, 6);
}
// painted into the body: c its crown, u the way it hangs, L long, W half as wide
function reWdBell(c, u, L, W, T, o = {}) {
  const n = { x: -u.y, y: u.x }, mo = o.mo || 0, hang = o.hang == null ? 0.1 * clamp(u.y, 0, 1) : o.hang, m = L * (1 + Math.max(mo, hang)) + 2, xs = [c.x, c.x + u.x * m], ys = [c.y, c.y + u.y * m], up = o.up || 0;
  const [x0, y0, x1, y1] = prBox(Math.min(...xs) - W - 2, Math.min(...ys) - W - 2, Math.max(...xs) + W + 2, Math.max(...ys) + W + 2), la = n.x * 0.66 + n.y * -0.6, lb = u.x * 0.66 + u.y * -0.6 > 0 ? -1 : 1, SW = PR.SW, dk = T[0]; prPart(); const id = PR.cur, H = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = x + PR.ox + 0.5 - c.x, dy = y + PR.oy + 0.5 - c.y, t = reWdBellAt((dx * u.x + dy * u.y) / L, (dx * n.x + dy * n.y) / W, hang, mo, la, lb); if (t < 0) continue; const i = y * SW + x; H.push(i); PR.col[i] = T[Math.min(6, t + (t > 1 ? up : 0))]; PR.id[i] = id; }
  for (const i of H) for (const j of [i - 1, i + 1, i - SW, i + SW]) if (PR.id[j] && PR.id[j] !== id) PR.col[j] = dk;
}
// a chain with links you can count, hanging by g between its ends
function reWdChain(a, b, g = 0) {
  const D = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.round((D + g * 0.8) / 2.7)); prPart(); prNoRim();
  for (let i = 0; i <= n; i++) { const f = i / n, x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f) + g * 4 * f * (1 - f); if (i & 1) { prDot({ x, y }, RWD_IR[2]); prDot({ x, y: y + 1 }, RWD_IR[1]); } else { for (const [i2, j2, c] of [[-1, 0, 2], [0, -1, 3], [1, 0, 1], [0, 1, 1], [0, 0, 0], [-1, 1, 0], [1, 1, 0]]) prDot({ x: x + i2, y: y + j2 }, RWD_IR[c]); } }
}

// ================================================================ how they are put together. A pose says where the hips are over the feet (hp, drop), how far the back leans (lean: 4.2 degrees each), and where the hands are
const RWD_X = { hp: 0, bfl: 0, bup: 0, bgx: 23, bmo: 0, one: 0, sk: 0, dz: 0, jy: 0 };
for (const P of [BWT_POSES, BWQ_POSES]) for (const k in P) for (const c in RWD_X) if (P[k][c] === undefined) P[k][c] = RWD_X[c];
const RWT = { hip: 27, th: 13, ca: 12.6, sh: 15.5, sw: 3.8, ua: 10.8, fa: 10.8, st: 8 }, RWQ = { hip: 20.5, th: 9.6, ca: 9.4, sh: 11.6, sw: 2.9, ua: 8.4, fa: 8.6, st: 7 };
function reWdRig(C, p) {
  const go = clamp(p.go || 0, 0, 1), G = { p }; let ff = p.ff, fb = p.fb, fu = p.ffy || 0, bu = p.fby || 0, dr = p.drop;
  if (go > 0) { const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph); ff = lerp(ff, 1.5 + C.st * s, go); fb = lerp(fb, -1.5 - C.st * s, go); fu += go * Math.max(0, Math.cos(ph)) * 3.4; bu += go * Math.max(0, -Math.cos(ph)) * 3.4; dr += go * (1 - Math.abs(Math.cos(ph))) * 1.2; }
  const H = G.H = { x: p.hp || 0, y: -C.hip + dr }, A = p.lean * 4.2 * D2R, sn = Math.sin(A), cs = Math.cos(A), B = G.B = (f, u) => ({ x: H.x + sn * u + cs * f, y: H.y - cs * u + sn * f });
  const leg = (dx, fx, up) => { const h = { x: H.x + dx, y: H.y }, f = { x: fx, y: -3 - up }, vx = f.x - h.x, vy = f.y - h.y, D = Math.min(Math.hypot(vx, vy), C.th + C.ca - 0.1), a = Math.atan2(vy, vx), k = Math.acos(clamp((C.th * C.th + D * D - C.ca * C.ca) / (2 * C.th * D), -1, 1)), K = { x: h.x + Math.cos(a - k) * C.th, y: h.y + Math.sin(a - k) * C.th }, L = Math.hypot(f.x - K.x, f.y - K.y) || 1, m = Math.min(L, C.ca) / L; return { h, K, F: { x: K.x + (f.x - K.x) * m, y: K.y + (f.y - K.y) * m } }; };
  G.F = leg(1.6, ff, fu); G.K = leg(-1.6, fb, bu); G.sR = B(-C.sw, C.sh); G.sL = B(C.sw, C.sh + 0.6);
  const hand = (s, x, y) => { let h = { x: x + p.lean * 0.6 + H.x, y: y + p.drop }; const D = Math.hypot(h.x - s.x, h.y - s.y), M = C.ua + C.fa - 0.3; if (D > M) h = { x: s.x + (h.x - s.x) * M / D, y: s.y + (h.y - s.y) * M / D }; return h; };
  G.hR = hand(G.sR, p.rHx, p.rHy); G.hL = hand(G.sL, p.lHx, p.lHy); G.eR = bwElbow(G.sR, G.hR, C.ua, C.fa); G.eL = bwElbow(G.sL, G.hL, C.ua, C.fa, p.elo ? -1 : 1); G.tr = clamp(((p.hs == null ? p.lean : p.hs) - p.lean) * 1.7, -7, 7); return G;
}
const RWD_BL = 21, RWD_BW = 11.8;
function reWdTRig(p) {
  const G = reWdRig(RWT, p), one = p.one || 0; G.piv = { x: lerp(lerp(G.hR.x, G.hL.x, 0.3), G.hL.x, one), y: lerp(lerp(G.hR.y, G.hL.y, 0.3), G.hL.y, one) };
  const lag = clamp((p.bsw == null ? p.ba : p.bsw) - p.ba, -26, 26) * clamp(p.lw == null ? 1 : p.lw, 0, 1), fl = clamp(p.bfl || 0, 0, 1), a = lerp(p.ba + lag, 90 + lag * 0.3, fl) * D2R, u = G.u = { x: Math.cos(a), y: Math.sin(a) }; G.lag = lag; G.BL = RWD_BL * (1 - 0.55 * Math.abs(p.bmo || 0));
  let L = p.bl; const low = G.piv.y + u.y * (L + G.BL) + Math.abs(u.x) * RWD_BW; if (low > -0.5 && u.y > 0.05) L = Math.max(1, L - (low + 0.5) / u.y);
  const c = { x: G.piv.x + u.x * L, y: G.piv.y + u.y * L }, f = { x: p.bgx || 23, y: -RWD_BL - 2 - (p.bup || 0) }; G.crown = { x: lerp(c.x, f.x, fl), y: lerp(c.y, f.y, fl) };
  G.bell = { x: G.crown.x + u.x * G.BL * 0.55, y: G.crown.y + u.y * G.BL * 0.55 }; G.mouth = { x: G.crown.x + u.x * G.BL, y: G.crown.y + u.y * G.BL }; G.lipA = { x: G.mouth.x - u.y * RWD_BW, y: G.mouth.y + u.x * RWD_BW }; G.lipB = { x: G.mouth.x + u.y * RWD_BW, y: G.mouth.y - u.x * RWD_BW }; return G;
}
const RWD_HH = 5.4, RWD_HL = 11.6, RWD_HW = 6.2;
function reWdQRig(p) {
  const G = reWdRig(RWQ, p), b = (h, an) => { const a = an * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, top = { x: h.x + u.x * RWD_HH, y: h.y + u.y * RWD_HH }; return { h, u, top, mid: { x: top.x + u.x * 6, y: top.y + u.y * 6 }, mouth: { x: top.x + u.x * RWD_HL, y: top.y + u.y * RWD_HL } }; };
  G.bN = b(G.hR, p.wa); G.bF = b(G.hL, p.wb); return G;
}

// ================================================================ their heads, three quarters on
const RWD_PT = a5Pal({ 1: '#1c1c24', 2: '#3a3a44', 3: '#666672', 4: '#9c9ca8', 5: '#d6d6de', a: '#5e382c', s: '#a06a52', S: '#cc967a', T: '#ecc6a8', b: '#4c4c58', k: '#140e10', i: '#b4dcec', n: '#7e4e3c' });
const RWD_HT = ['....23333....', '..2344554433.', '.234455555444', '1234455544SSS', '123444433STTT', '12344433SSTTS', '1234433SbbSbb', '123431aSkiSki', '.12331asSSnTS', '..1221asSSTnT', '...2333445443', '...12334554443', '....1234454432', '.....12334443.', '......122332..'];
const RWD_PQ = a5Pal({ r: '#0d0d14', R: '#1e212e', t: '#343849', T: '#565d74', U: '#8c95ae', o: '#8a5a18', O: '#e8b84a', 1: '#121018', 2: '#262230', 3: '#443f52', 4: '#8d899c', a: '#8a5a48', s: '#c28e74', S: '#e8baa0', D: '#fcdcc8', k: '#140e10', i: '#7cc4a0', b: '#3c323e' });
const RWD_HQ = ['....RtTUU....', '..rRttTTTUU..', '.rRRttttTTTO.', '.rRRtttTTO433', 'rRRtttTO3322S', 'rRRttTO33sSSD', 'rRRttO32sbSSb', 'rRRttO3sSkiSk', 'rRRttTOsSSSSD', '.rRRttOOsSSS.', '.rrRRttTOss..', '...rRRttTOO..'];

const reWdPart = (a, b, r0, r1, R, o) => a5Mass([['c', a, b, r0, r1]], R, Object.assign({ grain: 0.08, soft: 0, amb: 0.26 }, o || {}));
function reWdBoot(L, R, s) { const F = L.F, up = clbMix(L.K, F, 0.35); a5Mass([['c', up, F, 2.5 * s, 2.3 * s], ['c', { x: F.x - 0.9 * s, y: F.y + 1 }, { x: F.x + 4.4 * s, y: F.y + 1.5 }, 2.1 * s, 1.6 * s]], R, { dir: 1.4, len: 5, wid: 1.2, grain: 0.16, amb: 0.14 }); }
// a wide sleeve that hangs from the forearm, a gold edge to it, and the hand that comes out
function reWdSleeve(s, e, h, r, R, S, gold, k = 0.74) {
  const w = clbMix(e, h, k), d = { x: w.x - (h.x - e.x) * 0.1, y: w.y + r * 1.15 }; reWdPart(clbMix(e, h, 0.5), h, r * 0.5, r * 0.5, S);
  a5Mass([['c', s, e, r * 1.08, r * 0.95], ['c', e, w, r * 0.95, r * 1.16], ['c', clbMix(e, w, 0.6), d, r * 0.8, r * 0.7]], R, { dir: Math.atan2(e.y - s.y, e.x - s.x), len: 7, wid: 1.6, grain: 0.15, amb: 0.16, at: s, folds: [{ p: [clbOff(e, -r, -r * 0.6), clbOff(e, r * 0.8, r * 0.5)], w: 2.6, d: 0.34, sp: false }, { p: [clbMix(s, e, 0.35), clbMix(e, w, 0.8)], w: 2.4, d: 0.2, sp: false }] });
  if (gold) { const u = castAt(w, Math.atan2(h.y - e.y, h.x - e.x) / D2R); a5Mass([['c', u(0.8, -r * 1.02), u(0.4, r * 1.15), 0.9, 0.9]], gold, { grain: 0, soft: 0, amb: 0.3 }); }
  reWdPart(clbOff(h, -0.6, 0), clbOff(h, 0.7, 0.4), r * 0.6, r * 0.58, S, { amb: 0.34 }); a5Dot(h.x + 1, h.y - 0.4, S.t[0]); a5Dot(h.x + 1, h.y + 1.2, S.t[1]);
}
// a skirt to the floor: hem behind the body as it moves, the knee pushing it out, three deep folds
function reWdSkirt(G, C, R, o) {
  const { H, B } = G, wa = o.wa, sk = G.p.sk || 0, hy = Math.min(o.hem, H.y + o.len) - sk * 3.4, xb = Math.min(G.K.F.x, H.x - o.w) - o.out - G.tr - sk * o.fl, xf = Math.max(G.F.F.x + 1, H.x + o.w) + o.out - G.tr * 0.6 + sk * o.fl, kx = Math.max(G.F.K.x + o.kn, lerp(H.x + wa, xf, 0.45)), ky = lerp(H.y, hy, 0.45), at = f => lerp(xb, xf, f), hm = f => hy + 1.8 * Math.sin(Math.PI * f) - sk * 1.6 * Math.sin(f * 9 + (G.p.gait || 0) * 3);
  a5Mass([['p', a5Sp([B(-wa * 0.86, 2.4), [H.x - wa * 1.12, H.y + 3], [lerp(H.x - wa * 1.2, xb, 0.55), lerp(H.y, hy, 0.55)], [xb, hy, 1], [at(0.3), hm(0.3)], [at(0.7), hm(0.7)], [xf, hy, 1], [kx, ky], [H.x + wa * 1.1, H.y + 2.4], B(wa * 0.86, 2.4)]), o.r || 5, 0.85]], R, { dir: 1.5, len: 13, wid: 1.9, grain: 0.13, amb: 0.1, at: H, folds: [[-0.55, 0.16, 0.42], [-0.1, 0.4, 0.38], [0.42, 0.64, 0.3], [0.8, 0.86, 0.26]].map(([a, f, d]) => ({ p: [[H.x + wa * a, H.y + 1], [lerp(H.x + wa * a, at(f), 0.5) + (a > 0.3 ? 1.6 : 0), lerp(H.y, hy, 0.5)], [at(f), hm(f) - 0.5]], w: o.fw || 3.2, d })) });
  a5Ln([[xb + 1.4, hy - 1.4], [at(0.3), hm(0.3) - 1.5], [at(0.7), hm(0.7) - 1.5], [xf - 1.4, hy - 1.4]], RWD_G.t[1]); for (let i = 0; i <= 10; i++) if (i % 2) a5Dot(lerp(xb + 1.4, xf - 1.4, i / 10), hm(i / 10) - 1.6, RWD_G.t[3]); return { xb, xf, hy, at, hm };
}
const reWdCl = (A, p, o) => { const m = (p.fl || 0) > 0.5, spec = A.cloth(p, 0), C = o.cloth || clothRest(spec), out = {}; for (const k in spec) { const c = C[k] || clothRest({ [k]: spec[k] })[k]; out[k] = m ? bwBack(c) : c.map(q => ({ x: q.x, y: q.y })); } return out; };
const reWdMir = (p, L) => { const out = {}, m = (p.fl || 0) > 0.5; for (const k in L) out[k] = m ? bwMir(L[k]) : Object.assign({}, L[k], { front: 999 }); return out; };

// only as much of the picture as they fill
const reWdBox = (P, m) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of P) { if (q.x < a) a = q.x; if (q.x > c) c = q.x; if (q.y < b) b = q.y; if (q.y > d) d = q.y; } prBegin(Math.max(-100, a - m), Math.max(-120, b - m), Math.min(110, c + m), Math.min(16, d + m)); };
// ---------------------------------------------------------------- him
function reWdTall(p, st, o = {}) {
  const G = reWdTRig(p), { B, H } = G, CL = reWdCl(ART.bwtall, p, o), qk = 8 + (p.sk || 0) * 6; reWdBox([B(0, 33), { x: H.x - 9 - qk, y: 3 }, { x: H.x + 9 + qk, y: 3 }, { x: G.F.F.x + 7, y: 3 }, { x: G.K.F.x - 9 - qk, y: 3 }, G.hR, G.hL, G.eR, G.eL, G.crown, G.lipA, G.lipB, { x: G.mouth.x + G.u.x * 7, y: G.mouth.y + G.u.y * 7 }, ...CL.tail], 7);
  const bell = () => {
    const m = p.bmo || 0, mo = m > 0 ? 0.5 * m + 0.1 : m < 0 ? 0 : G.u.y < 0.96 && !(p.bfl > 0.5) ? 0.17 * smooth(clamp((0.97 - G.u.y) / 0.45, 0, 1)) : 0, ca = Math.atan2(G.u.y, G.u.x) + clamp(G.lag * 1.1, -30, 30) * D2R, cl = { x: G.crown.x + Math.cos(ca) * G.BL * 1.02, y: G.crown.y + Math.sin(ca) * G.BL * 1.02 };
    // its loops, its tongue (late, always), itself
    reWdPart({ x: G.crown.x - G.u.x * 2.6, y: G.crown.y - G.u.y * 2.6 }, G.crown, 2.1, 3, a5R(RWD_BZ.slice(0, 6))); if (!(p.bfl > 0.6) && !mo) reWdPart(clbMix(G.crown, cl, 0.9), cl, 1.6, 2.3, RWD_B);
    reWdBell(G.crown, G.u, G.BL, RWD_BW, RWD_BP, { mo, up: p.ring > 0.4 ? 1 : 0 }); if (mo > 0.05) reWdPart(clbMix(G.crown, cl, 0.8), cl, 1.3, 2.4, RWD_B, { amb: 0.4 });
  };
  prPart(); a5Ribbon(CL.tail, 3, RWD_HF, { W: u => 1 - 0.35 * u });
  reWdSleeve(G.sL, G.eL, G.hL, 3.3, RWD_HF, RWD_S, null); if (p.bz < 0.5) { bell(); }
  reWdBoot(G.K, RWD_B, 1.05); reWdBoot(G.F, RWD_B, 1.05);
  const S = reWdSkirt(G, RWT, RWD_H, { wa: 6.6, w: 5, len: 23.6, hem: -2.8, out: 3.6, fl: 6, kn: 3.4 });
  // the white stole, both ends of it down his front
  const ex = f => S.at(f) - 0.5, ey = S.hy - 5; a5Ribbon([B(4.6, 14.5), B(5.8, 7), B(5.0, 0), [lerp(H.x + 5, ex(0.84), 0.55), lerp(H.y, ey, 0.55)], [ex(0.84), ey - 1]], 1.5, RWD_W);
  a5Mass([['c', B(0, 0.4), B(0.2, 8.5), 6.2, 7.4], ['c', B(-3.4, 13.4), B(3.2, 13.6), 5.2, 4.6]], RWD_H, { dir: 1.6 + p.lean * 0.07, len: 9, wid: 1.8, grain: 0.13, amb: 0.14, at: H, folds: [{ p: [B(-5, 14), B(-2.4, 7), B(-3.4, 1)], w: 3, d: 0.34 }, { p: [B(5.4, 12), B(3.8, 6), B(4.4, 1)], w: 2.6, d: 0.26 }] });
  a5Ribbon([B(-1.6, 18), B(0.8, 11), B(1.2, 1), [lerp(H.x + 1, ex(0.6), 0.55), lerp(H.y, ey, 0.55)], [ex(0.6), ey]], 1.9, RWD_W); const E = clbMix([lerp(H.x + 1, ex(0.6), 0.55), lerp(H.y, ey, 0.55)].reduce((a, v, i) => (i ? { x: a.x, y: v } : { x: v, y: 0 }), {}), { x: ex(0.6), y: ey }, 0.8); a5Ribbon([[E.x, E.y - 0.4], [ex(0.6), ey - 0.2]], 2.1, RWD_G);
  a5Rope([B(-6.8, 1.4), B(-1, 0.2), B(6.6, 1.6)], 1, RWD_G); a5Rope(CL.rope, 0.8, RWD_G);
  // the cowl thrown back on his shoulders, then his head
  a5Mass([['c', B(-4.6, 16.4), B(3.6, 16.6), 3.2, 2.6]], RWD_H, { dir: 0.2, grain: 0.12, amb: 0.2, folds: [{ p: [B(-5, 17.4), B(-1, 15.2), B(4, 16.6)], w: 2, d: 0.4 }] });
  const n = B(0.9, 17.4), tip = p.tip + p.lean * 1.6; a5Map(RWD_HT, RWD_PT, n.x, n.y, 6, 12.6, tip); G.nk = n;
  if (p.bz >= 0.5) bell();
  // the chain: from the hand to the bell, slack while the bell stands on the floor, its loose end below his far hand
  const cr = { x: G.crown.x - G.u.x * 4, y: G.crown.y - G.u.y * 4 }; reWdChain(G.piv, cr, (p.bfl || 0) * (5 - Math.min(5, (p.bup || 0)))); reWdChain(G.hL, { x: G.hL.x - 1.5 - G.tr * 0.4, y: G.hL.y + 8 }, 0);
  reWdSleeve(G.sR, G.eR, G.hR, 3.7, RWD_H, RWD_S, RWD_G); a5Light({ k: 0.8 }); sprKeep(st, true, o.tint, '#d8e0f4');
}
// ---------------------------------------------------------------- her
function reWdQuick(p, st, o = {}) {
  const G = reWdQRig(p), { B, H } = G, CL = reWdCl(ART.bwquick, p, o), qk = 7 + (p.sk || 0) * 10; reWdBox([B(0, 26), { x: H.x - 6 - qk, y: 3 }, { x: H.x + 6 + qk, y: 3 }, { x: G.F.F.x + 6, y: 3 }, { x: G.K.F.x - 6 - qk, y: 3 }, G.eR, G.eL, G.hR, G.hL, G.bN.mouth, G.bF.mouth, ...CL.hood, ...CL.ribN, ...CL.ribF, ...CL.sash], 8);
  const hb = (b, T) => { reWdPart(clbMix(b.h, b.top, -0.35), b.top, 1.1, 1.0, A5EWD); const mo = b.u.y < 0.9 ? 0.2 * smooth(clamp((0.95 - b.u.y) / 0.5, 0, 1)) : 0; reWdBell(b.top, b.u, RWD_HL, RWD_HW, T, { mo, up: p.ring > 0.4 ? 1 : 0 }); if (mo > 0.08) { prPart(); prNoRim(); prDot({ x: b.mouth.x, y: b.mouth.y }, RWD_IR[2]); prDot({ x: b.mouth.x - 1, y: b.mouth.y }, RWD_IR[1]); } };
  a5Ribbon(CL.hood, 2.5, RWD_HF, { W: u => 1 - 0.6 * u }); a5Ribbon(CL.ribF, 0.9, RWD_W, { twist: 5, ph: 1 }); hb(G.bF, RWD_HB); reWdSleeve(G.sL, G.eL, G.hL, 2.3, RWD_HF, RWD_SH, null);
  reWdBoot(G.K, RWD_B, 0.72); reWdBoot(G.F, RWD_B, 0.72);
  reWdSkirt(G, RWQ, RWD_H, { wa: 4.3, w: 3.6, len: 15.6, hem: -2.6, out: 4, fl: 6.4, kn: 3, fw: 2.6, r: 4 });
  a5Mass([['c', B(0, 0.4), B(0.2, 6), 3.9, 4.8], ['c', B(-2.4, 9.8), B(2.4, 10), 3.4, 3.1]], RWD_H, { dir: 1.6, len: 7, wid: 1.5, grain: 0.12, amb: 0.14, at: H });
  a5Ribbon(CL.sash, 1.5, RWD_W, { W: u => 0.7 + 0.5 * u }); a5Ribbon([B(-4.4, 1.6), B(0, 0.8), B(4.4, 1.9)], 1.5, RWD_W);
  // a short cape, gold along its edge
  a5Mass([['p', a5Sp([B(-6.6, 5.6), B(-5.8, 11), B(-1, 13.6), B(4.4, 12.6), B(6.4, 7.2), B(1.4, 4.2)]), 3.4, 0.9]], RWD_H, { dir: 1.3, len: 6, wid: 1.6, grain: 0.14, amb: 0.2, folds: [{ p: [B(-2.4, 12.6), B(-1.6, 5.4)], w: 2.4, d: 0.34, sp: false }, { p: [B(3, 12), B(3.6, 6)], w: 2, d: 0.24, sp: false }] }); a5Ln([B(-6.2, 6), B(1.4, 4.9), B(6, 7.6)], RWD_G.t[3]);
  const n = B(0.7, 12.4); a5Map(RWD_HQ, RWD_PQ, n.x, n.y, 6, 11, p.tip + p.lean * 1.4);
  hb(G.bN, RWD_HB); a5Ribbon(CL.ribN, 1, RWD_W, { twist: 5 }); reWdSleeve(G.sR, G.eR, G.hR, 2.5, RWD_H, RWD_SH, RWD_G); a5Light({ k: 0.8 }); sprKeep(st, true, o.tint, '#d8e0f4');
}
{
  const T = ART.bwtall, Q = ART.bwquick; T.draw = function (p, st, o) { reWdTall(p, st, o); return st; }; Q.draw = function (p, st, o) { reWdQuick(p, st, o); return st; };
  T.shoulder = p => { const G = reWdTRig(p); return G.bell; }; Q.shoulder = p => reWdQRig(p).bN.mid;
  T.cloth = p => { const G = reWdTRig(p), f = clamp(p.lean / 6, -1, 1); return reWdMir(p, { tail: { at: G.B(-6, 13), dir: 96 - 8 * f, n: 6, seg: 5, droop: 1, K: 15, Z: 0.6, bend: 26, wave: 1 + 2 * Math.abs(f), wf: 2 }, rope: { at: G.B(-2.6, 0), dir: 92, n: 4, seg: 3, droop: 1, K: 11, Z: 0.45, wave: 0.8, wf: 2.4 } }); };
  Q.cloth = p => { const G = reWdQRig(p), f = clamp(p.lean / 6, -1, 1), rb = b => ({ at: b.top, dir: 92, n: 6, seg: 2.7, droop: 1, K: 9, Z: 0.4, bend: 60, wave: 2, wf: 3.4 }); return reWdMir(p, { hood: { at: G.B(-3.6, 14), dir: 122 - 18 * f, n: 7, seg: 3.1, droop: 0.8, K: 9, Z: 0.5, wave: 1.4 + 1.6 * Math.abs(f), wf: 2.6 }, sash: { at: G.B(-3.6, 1), dir: 108 + 16 * f, n: 5, seg: 2.8, droop: 0.8, K: 9, Z: 0.45, wave: 1.6, wf: 3 }, ribN: rb(G.bN), ribF: rb(G.bF) }); };
}

// ================================================================ poses. A hand is given where it is over the ground (x toward the party)
const reWdP = (o, near, far) => { const P = Object.assign({}, BW_BASE, RWD_X, { ff: 6, fb: -6 }, o), k = P.lean * 0.6 + P.hp; P.rHx = near[0] - k; P.rHy = near[1] - P.drop; P.lHx = far[0] - k; P.lHy = far[1] - P.drop; if (o.bsw === undefined) P.bsw = P.ba; P.hs = P.lean; return P; };
const reWdT = (x, y, ba, bl, o = {}) => { const f = o.far; o = Object.assign({ ba, bl }, o); delete o.far; return reWdP(o, [x, y], f || [x - 1.4, y - 3.6]); };          // him: both hands on the chain, which way the bell hangs, how much chain
const reWdQ = (n, wa, f, wb, o = {}) => reWdP(Object.assign({ wa, wb }, o), n, f);          // her: a hand and the way its bell points, twice
const RWD_IDLE = reWdT(9, -26, 90, 4, { bfl: 1, bgx: 22, lean: 0.2, ff: 5, fb: -5 });
Object.assign(BWT_POSES, {
  idle: RWD_IDLE, home: RWD_IDLE,
  // the bell comes off the floor: he leans away from it, and it still pulls him down
  rtGrip: reWdT(12, -23, 90, 4, { bfl: 1, bgx: 21, lean: 1.6, drop: 3, ff: 8, fb: -6, tip: 8 }),
  rtLift: reWdT(11, -27, 86, 3, { lean: -2.6, hp: -1.5, drop: 3, ff: 8, fb: -8, tip: 4 }),
  rtWalk: reWdT(11, -29, 98, 3, { adv: 0.55, go: 1, run: 1, lean: -2.2, hp: -1 }), rtWalk2: reWdT(11, -29, 94, 3, { adv: 1, go: 1, run: 1, lean: -1.6, hp: -1 }),
  rtBackA: reWdT(11, -28, 82, 3, { adv: 0.5, go: 1, run: 1, lean: -2.4, hp: -1 }), rtHome: reWdT(12, -27, 90, 3, { lean: -1.2, drop: 1 }), rtDown: reWdT(12, -23, 90, 4, { bfl: 1, bgx: 21, lean: 1.8, drop: 3, ff: 8, fb: -6, tip: 6 }),
  // ---- Great Toll: swung back past his own knee, forward, back again and deeper, then up onto his toes, over, and he sits down under it
  rtSet: reWdT(9, -26, 88, 4, { adv: 1, drop: 4, ff: 11, fb: -8, lean: 0.4 }),
  rtP1: reWdT(-3, -23, 152, 5, { adv: 1, drop: 5, ff: 11, fb: -8, lean: 2.6, hp: 1.5, tip: -4 }), rtP1f: reWdT(13, -32, 26, 6, { adv: 1, drop: 2, ff: 11, fb: -8, lean: -2.6, hp: -1.5, tip: 4 }),
  rtP2: reWdT(-6, -24, 166, 6, { adv: 1, drop: 8, ff: 12, fb: -8, lean: 4, hp: 2.5, tip: -10 }), rtUp: reWdT(4, -60, -74, 6, { adv: 1, drop: -2, ff: 10, fb: -7, ffy: 1, fby: 2, lean: -0.6, hp: 2, tip: -16, bz: 0 }),
  rtTop: reWdT(-5, -58, -112, 6, { adv: 1, drop: 0, ff: 11, fb: -8, ffy: 2, lean: -3, hp: 3, tip: -12, bz: 0 }), rtTop2: reWdT(-9, -54, -134, 6, { adv: 1, drop: 1, ff: 11, fb: -8, ffy: 3, lean: -4, hp: 2, tip: -8, bz: 0 }),
  rtToll: reWdT(15, -26, 44, 5, { adv: 1, drop: 11, ff: 15, fb: -9, lean: 5.2, hp: 2, tip: 12, ring: 1 }), rtTollQ: reWdT(14.4, -26.6, 49, 5, { adv: 1, drop: 11.5, ff: 15, fb: -9, lean: 4.9, hp: 2, tip: 14, ring: 1 }), rtTollF: reWdT(16, -24, 76, 4, { adv: 1, drop: 10, ff: 15, fb: -9, lean: 5, hp: 2, tip: 8, ring: 0.6 }),
  rtHaul: reWdT(8, -25, 58, 7, { adv: 1, drop: 6, ff: 12, fb: -11, lean: -5.4, hp: -4, tip: 6 }),
  // ---- Pendulum: the whole chain out, and he hangs off the other end of it
  rtPdS: reWdT(11, -36, 84, 7, { adv: 1, drop: 2, ff: 10, fb: -8, lean: -2, hp: -1 }), rtPdB: reWdT(-6, -31, 158, 14, { adv: 1, drop: 4, ff: 12, fb: -8, lean: 3.4, hp: 2, tip: -10 }), rtPdB0: reWdT(-3, -30, 142, 11, { adv: 1, drop: 4, ff: 11, fb: -8, lean: 2.4, hp: 1.5, tip: -6 }),
  rtPdF: reWdT(12, -34, 38, 9, { adv: 1, drop: 4, ff: 14, fb: -9, lean: -4.4, hp: -2, tip: 4 }), rtPdF2: reWdT(9, -40, 2, 13, { adv: 1, drop: 3, ff: 13, fb: -9, ffy: 2, lean: -6.6, hp: -4, tip: -4 }),
  rtPdR: reWdT(9, -31, 46, 12, { adv: 1, drop: 6, ff: 15, fb: -8, lean: -7.6, hp: -5, tip: 8, elo: 1 }), rtPdR2: reWdT(-9, -30, 160, 14, { adv: 1, drop: 5, ff: 12, fb: -9, lean: -1.4, hp: 0, tip: -16 }),
  rtPdG: reWdT(6, -33, 34, 15, { adv: 1, drop: 7, ff: 16, fb: -8, lean: -9, hp: -6, tip: 10 }), rtPdG2: reWdT(3, -40, -8, 15, { adv: 1, drop: 5, ff: 15, fb: -8, ffy: 3, lean: -10, hp: -7, tip: 0 }),
  rtPdL: reWdT(15, -34, 100, 8, { adv: 1, drop: 4, ff: 13, fb: -6, lean: 3, hp: 3, tip: 10 }), rtPdL2: reWdT(11, -28, 82, 4, { adv: 1, drop: 3, ff: 9, fb: -8, lean: -2 }),
  // ---- Full Peal: two turns with the bell going out and up, the last one over everything; then down, on one knee, and again
  rtTnW: reWdT(-4, -28, 150, 6, { drop: 5, lean: 2.4, hp: 1, ff: 10, fb: -8 }),
  rtTnF: reWdT(15, -35, 14, 8, { drop: 3, lean: -4.6, hp: -3, ff: 8, fb: -5, sk: 0.4 }), rtTnC: reWdT(4, -33, 74, 5, { drop: 2, lean: -0.6, ff: 2, fb: -2, bmo: 0.85, sk: 0.4 }), rtTnC0: reWdT(4, -33, 74, 5, { fl: 0, drop: 2, lean: -0.6, ff: 2, fb: -2, bmo: 0.85, sk: 0.4 }),
  rtTnB: reWdT(15, -37, 8, 8, { fl: 0, drop: 3, lean: -4.6, hp: -3, ff: 8, fb: -5, sk: 0.6 }), rtTnD: reWdT(2, -37, 60, 5, { fl: 0, drop: 1, lean: -0.6, ff: 2, fb: -2, bmo: -0.8, bz: 0, sk: 0.6 }), rtTnD1: reWdT(2, -37, 60, 5, { drop: 1, lean: -0.6, ff: 2, fb: -2, bmo: -0.8, bz: 0, sk: 0.6 }),
  rtTnG: reWdT(15, -44, -8, 9, { drop: 1, lean: -5.4, hp: -3, ff: 8, fb: -5, sk: 0.8 }), rtTnE: reWdT(5, -44, 50, 6, { drop: 1, lean: -0.8, ff: 2, fb: -2, bmo: 0.85, sk: 0.8 }), rtTnE0: reWdT(5, -44, 50, 6, { fl: 0, drop: 1, lean: -0.8, ff: 2, fb: -2, bmo: 0.85, sk: 0.8 }),
  rtTnH: reWdT(14, -52, -26, 9, { fl: 0, drop: 0, lean: -5, hp: -3, ff: 8, fb: -5, sk: 0.9 }), rtTnI: reWdT(3, -56, -50, 6, { fl: 0, drop: -1, lean: -1, ff: 2, fb: -2, bmo: -0.8, bz: 0, sk: 0.8 }), rtTnI1: reWdT(3, -56, -50, 6, { drop: -1, lean: -1, ff: 2, fb: -2, bmo: -0.8, bz: 0, sk: 0.8 }),
  rtHang: reWdT(14, -45, 92, 1, { drop: 5, lean: -5.4, hp: 2, ff: 15, fb: -8, tip: -4, far: [11, -47] }), rtHangA: reWdT(14, -44, 114, 1, { drop: 6, lean: -6, hp: 1.6, ff: 15, fb: -8, tip: 0, ring: 1, far: [11, -46] }), rtHangB: reWdT(14, -44, 122, 1, { drop: 7, lean: -6.6, hp: 1, ff: 15, fb: -9, tip: 2, ring: 1, far: [11, -46] }),
  rtOver: reWdT(-4, -58, -108, 6, { drop: -2, ff: 9, fb: -7, ffy: 1, fby: 2, lean: -3.2, hp: 3, tip: -12, bz: 0 }), rtOver2: reWdT(-8, -55, -128, 6, { drop: 0, ff: 10, fb: -8, ffy: 2, lean: -4.4, hp: 2, tip: -8, bz: 0 }),
  rtKneel: reWdT(20, -25, 86, 2, { drop: 15, lean: 5.4, hp: 0, ff: 13, fb: -14, tip: 14, ring: 1 }), rtKneelQ: reWdT(19.6, -25.6, 82, 2, { drop: 15, lean: 5, hp: 0, ff: 13, fb: -14, tip: 16, ring: 1 }), rtKneelF: reWdT(18, -26, 88, 2, { drop: 14, lean: 3.4, hp: -1, ff: 13, fb: -14, tip: 6, ring: 0.5 }),
  rtWrench: reWdT(12, -34, 58, 3, { drop: 8, lean: -5, hp: -4, ff: 14, fb: -12, tip: 0 }), rtWrench2: reWdT(10, -38, 44, 4, { drop: 6, lean: -6.4, hp: -5, ff: 14, fb: -11, ffy: 2, tip: -4 }),
  rtRise: reWdT(14, -27, 88, 3, { drop: 9, lean: 2, hp: -1, ff: 12, fb: -11, tip: 8 }),
  // ---- Shelter: he steps over her and becomes the roof
  rtShW: reWdT(10, -31, 100, 3, { go: 1, run: 1, lean: -2.2, hp: -1 }), rtShU: reWdT(6, -59, 70, 3, { drop: -1, lean: -2, hp: -3, ff: 8, fb: -9, tip: -12, far: [4, -61] }),
  rtShR: reWdT(15, -50, 90, 2, { drop: 2, lean: 4.6, hp: -8, ff: 12, fb: -13, tip: 8, far: [17, -51], one: 1 }), rtShA: reWdT(-13, -46, 90, 2, { drop: 2, lean: 3.6, hp: -8, ff: 12, fb: -13, tip: -10, far: [17, -51], one: 1 }), rtShK: reWdT(5, -37, 78, 2, { drop: 3, lean: 5.4, hp: -7, ff: 12, fb: -13, tip: 12, far: [17, -51], one: 1, ring: 1 }),
  // ---- hurt, falling, coming in
  rhT1: reWdT(15, -33, 62, 5, { drop: 4, lean: -6, hp: -5, ff: 9, fb: -11, ffy: 3, tip: -26 }), rhT2: reWdT(15, -26, 104, 5, { drop: 5, lean: 3.4, hp: 2, ff: 10, fb: -6, tip: 14 }),
  rfT1: reWdT(15, -34, 40, 6, { drop: 5, lean: -7, hp: -6, ff: 10, fb: -13, ffy: 4, tip: -24 }), rfT2: reWdT(17, -27, 88, 3, { drop: 15, lean: 3.6, hp: 0, ff: 12, fb: -14, tip: 10 }), rfT3: reWdT(19, -24, 90, 3, { bfl: 1, bgx: 23, drop: 16.5, lean: 8, hp: -1, ff: 12, fb: -15, tip: 20 }),
  raT1: reWdT(12, -29, 102, 3, { go: 1, run: 1, lean: -1.8, hp: -1 }), raT2: reWdT(10, -31, 62, 5, { drop: 3, lean: -4, hp: -2, ff: 11, fb: -7, tip: 2 }),
});
const RWD_QI = reWdQ([-9.5, -17, ], 98, [10, -27], -70, { ff: 5, fb: -4, hp: 0.6, lean: 0.2 });
Object.assign(BWQ_POSES, {
  qidle: RWD_QI, qhome: RWD_QI,
  rqSet: reWdQ([-12, -20], 158, [-8, -25], 176, { drop: 4.5, lean: 3.2, hp: 1, ff: 7, fb: -7, tip: -6 }),
  rqRun: reWdQ([-13, -24], 172, [-9, -29], 188, { adv: 0.7, go: 1, run: 1, lean: 4.6, hp: 1.5, tip: -6 }), rqBackA: reWdQ([-3, -24], -112, [9, -25], -60, { adv: 0.45, go: 1, run: 1, lean: -1.4 }), rqBackB: reWdQ([-6, -21], -150, [10, -26], -66, { adv: 0.08, go: 1, run: 1, lean: -1 }),
  // ---- Ring Out: from the front; from behind, over her own shoulder; the whole way round with both arms out
  rqR1A: reWdQ([-15, -24], 172, [5, -33], -76, { adv: 1, drop: 3, lean: -2.4, hp: -3, ff: 9, ffy: 2, fb: -7, tip: 2 }), rqR1: reWdQ([15, -24], 2, [-11, -31], -148, { adv: 1, drop: 4, lean: 3.6, hp: 4, ff: 13, fb: -9, tip: 4, ring: 1 }), rqR1F: reWdQ([16, -28], -24, [-10, -29], -164, { adv: 1, drop: 3.4, lean: 3, hp: 4, ff: 13, fb: -9, ring: 0.6 }),
  rqDamp: reWdQ([5, -25], -96, [8, -23], -76, { adv: 1, drop: 2, lean: 0.6, hp: 1, ff: 8, fb: -6, tip: 6 }),
  rqC1: reWdQ([-13, -26], 178, [-8, -30], 196, { adv: 1, bk: 0.42, dz: 12, go: 1, run: 1, lean: 5, hp: 1 }), rqC2: reWdQ([-12, -24], 166, [-9, -28], 184, { adv: 1, bk: 0.9, dz: 8, go: 1, run: 1, lean: 4.4, hp: 1 }),
  rqR2A: reWdQ([11, -18], 62, [13, -15], 78, { adv: 1, bk: 1, drop: 5, lean: 4.8, hp: 2, ff: 7, fb: -7, tip: 6 }), rqR2: reWdQ([-16, -36], 162, [-13, -41], 190, { adv: 1, bk: 1, drop: 2, lean: -5.6, hp: 3, ff: 7, fb: -5, fby: 2, tip: -18, ring: 1 }), rqR2F: reWdQ([-15, -33], 150, [-13, -38], 176, { adv: 1, bk: 1, drop: 2.6, lean: -4.8, hp: 3, ff: 7, fb: -5, tip: -14, ring: 0.6 }),
  rqC3: reWdQ([-3, -23], -100, [4, -22], -80, { adv: 1, bk: 0.86, dz: -6, drop: 2, lean: 1, ff: 2, fb: -2 }), rqC30: reWdQ([-3, -23], -100, [4, -22], -80, { fl: 0, adv: 1, bk: 0.84, dz: -6, drop: 2, lean: 1, ff: 2, fb: -2 }), rqC4: reWdQ([-12, -24], 170, [-9, -28], 188, { fl: 0, adv: 1, bk: 0.2, dz: -10, go: 1, run: 1, lean: 5, hp: 1 }),
  rqR3A: reWdQ([9, -24], 24, [12, -28], 8, { fl: 0, adv: 1, bk: 0, dz: -4, drop: 5, lean: 2, hp: 2, ff: 8, fb: -5, tip: -20, sk: 0.2 }), rqR3B: reWdQ([4, -25], -20, [5, -28], 200, { fl: 0, adv: 1, drop: 2, lean: 0, ff: 1.5, fb: -1.5, sk: 0.6 }), rqR3C: reWdQ([4, -25], -20, [5, -28], 200, { adv: 1, drop: 2, lean: 0, ff: 1.5, fb: -1.5, sk: 0.62 }),
  rqR3: reWdQ([17, -29], 2, [-14, -32], 184, { adv: 1, drop: 3, lean: 1.4, hp: 2, ff: 12, fb: -10, tip: 6, sk: 0.62, ring: 1 }), rqR3F: reWdQ([15, -26], 34, [-13, -27], 152, { adv: 1, drop: 5, lean: 1.8, hp: 2, ff: 12, fb: -10, tip: 8, sk: 0.3, ring: 0.6 }),
  // ---- Bell Patter: two short ones from the hip, a spin on one heel, two up, and both at once
  rqP1A: reWdQ([-12, -18], 138, [-1, -19], 72, { adv: 1, drop: 7, lean: -0.6, hp: -3, ff: 9, fb: -9, tip: 6 }), rqP1: reWdQ([15, -20], -4, [-6, -18], 44, { adv: 1, drop: 7, lean: 3.4, hp: 3, ff: 13, fb: -10, tip: 4, ring: 1 }),
  rqP2A: reWdQ([4, -20], 12, [-7, -17], 20, { adv: 1, drop: 7, lean: 1.4, hp: 1, ff: 12, fb: -9, tip: 6 }), rqP2: reWdQ([-8, -17], 40, [18, -24], -8, { adv: 1, drop: 6, lean: 4, hp: 4, ff: 13, fb: -10, tip: 2, ring: 1 }), rqP2F: reWdQ([-8, -18], 60, [17, -27], -30, { adv: 1, drop: 5, lean: 3, hp: 3.4, ff: 13, fb: -10, ring: 0.5 }),
  rqSpA: reWdQ([12, -26], 160, [12, -20], 170, { adv: 1, drop: 5, lean: -1, hp: -1, ff: 6, fb: -6, tip: -18 }), rqSpN: reWdQ([2, -26], -86, [3, -29], -94, { adv: 0.95, drop: 0, lean: 0, ff: 1, fb: -1, fby: 5, sk: 0.45 }), rqSpN0: reWdQ([2, -26], -86, [3, -29], -94, { fl: 0, adv: 0.95, drop: 0, lean: 0, ff: 1, fb: -1, fby: 5, sk: 0.45 }),
  rqSpO: reWdQ([9, -33], -50, [-13, -30], 170, { fl: 0, adv: 0.94, drop: 0, lean: 0, ff: 1, fb: -4, fby: 7, sk: 0.75 }), rqSpM0: reWdQ([2, -24], 60, [3, -27], 120, { fl: 0, adv: 0.95, drop: 3, lean: 0, ff: 1, fb: -1, sk: 0.6 }), rqSpM: reWdQ([2, -24], 60, [3, -27], 120, { adv: 0.95, drop: 3, lean: 0, ff: 1, fb: -1, sk: 0.6 }),
  rqP3A: reWdQ([-9, -14], 96, [-4, -16], 120, { adv: 0.97, drop: 7, lean: 3, hp: 0, ff: 8, fb: -8, sk: 0.5 }), rqP3: reWdQ([14, -36], -46, [-10, -20], 150, { adv: 1, drop: 0, lean: -1.6, hp: 4, ff: 11, fb: -9, fby: 3, tip: -10, ring: 1 }),
  rqP4A: reWdQ([4, -33], -80, [-6, -15], 118, { adv: 1, drop: 4, lean: 2, hp: 2, ff: 10, fb: -8 }), rqP4: reWdQ([-10, -22], 160, [14, -41], -56, { adv: 1, drop: -1.4, lean: -2.6, hp: 5, ff: 10, fb: -9, ffy: 1, fby: 4, tip: -14, ring: 1 }), rqP4F: reWdQ([-9, -21], 140, [12, -42], -74, { adv: 1, drop: 0, lean: -2.6, hp: 4, ff: 10, fb: -9, fby: 3, tip: -12, ring: 0.5 }),
  rqJ0: reWdQ([-12, -15], 150, [-9, -19], 166, { adv: 1, drop: 9, lean: 4.6, hp: 0, ff: 6, fb: -6, tip: -10 }), rqJ1: reWdQ([-14, -38], -158, [-10, -42], -146, { adv: 1, jy: 13, drop: -1, lean: -3.6, hp: 2, ff: 6, ffy: 5, fb: -7, fby: 8, tip: -4, sk: 0.25 }), rqJ2: reWdQ([-15, -35], -172, [-11, -40], -160, { adv: 1, jy: 12, drop: -1, lean: -4.6, hp: 2, ff: 7, ffy: 6, fb: -6, fby: 8, tip: 0, sk: 0.28 }),
  rqClap: reWdQ([12, -15], -44, [14, -38], 46, { adv: 1, jy: 3, drop: 2, lean: 4, hp: 2, ff: 9, fb: -10, fby: 3, tip: 6, ring: 1 }), rqClapF: reWdQ([13, -14], -46, [14, -36], 48, { adv: 1, drop: 7, lean: 4.4, hp: 2, ff: 11, fb: -9, tip: 10, ring: 0.6 }),
  // ---- Wrong Note: mouth to mouth, and ground round
  rqW0: reWdQ([-4, -14], -30, [13, -33], 150, { drop: 0, lean: 0.4 }), rqW1: reWdQ([-3, -17], -44, [17, -38], 134, { drop: 1, lean: 1.4, tip: 6, ff: 6, fb: -6 }), rqWa: reWdQ([-5, -31], 14, [16, -20], 192, { drop: 0, lean: 1, tip: 2, ff: 6, fb: -6 }),
  rqW2: reWdQ([-3, -19], -42, [18, -36], 138, { drop: 4, lean: -2.6, hp: -2, ff: 7, fb: -6, tip: -24, ring: 1 }), rqWb: reWdQ([-3, -17], -44, [17, -38], 134, { drop: 1, lean: 0.4, tip: -4, ff: 6, fb: -6 }), rqW3: reWdQ([-11, -21], 2, [15, -19], 187, { drop: 5, lean: 2.6, hp: 1.6, ff: 6, fb: -7, tip: 24, ring: 1 }),
  rqWe: reWdQ([-9, -14], 100, [9, -14], 84, { drop: 3, lean: 2.4, tip: 14 }),
  // ---- Last Peal: from behind her knees to as high as she goes, every one of them taking more of her
  rqL0: reWdQ([-11, -20], 122, [11, -22], 60, { drop: -1.6, lean: -2, tip: -16, ffy: 1, fby: 2, ff: 4, fb: -4 }), rqLd: reWdQ([-12, -10], 152, [-9, -13], 164, { drop: 10, lean: 6, hp: -1, ff: 6, fb: -6, tip: 6 }), rqLd2: reWdQ([-13, -11], 160, [-10, -14], 172, { drop: 11, lean: 6.4, hp: -1.4, ff: 6, fb: -6, tip: 10 }),
  rqU1: reWdQ([-6, -46], -104, [10, -46], -74, { drop: -2.6, lean: -0.6, ffy: 2, fby: 3, ff: 4, fb: -4, tip: -16, sk: 0.4, ring: 1 }), rqU2: reWdQ([-12, -44], -126, [4, -48], -96, { drop: -2.4, lean: -3.2, hp: 2, ffy: 2, fby: 3, ff: 6, fb: -4, tip: -20, sk: 0.5, ring: 1 }), rqU3: reWdQ([-17, -39], -152, [-3, -47], -118, { drop: -1.6, lean: -6, hp: 4, ffy: 1, fby: 3, ff: 8, fb: -4, tip: -26, sk: 0.7, ring: 1 }),
  rqLs: reWdQ([12, -20], 62, [14, -25], 48, { drop: 4, lean: 3.4, hp: 1, ff: 6, fb: -6, tip: 14 }), rqLe: reWdQ([7, -16], 88, [13, -16], 86, { drop: 10, lean: 9, hp: -3, ff: 7, fb: -7, tip: 16 }), rqLp: reWdQ([7, -16.6], 88, [13, -16.6], 86, { drop: 8.6, lean: 8, hp: -3, ff: 7, fb: -7, tip: 8 }),
  // ---- with him: watching, up off his knee at the bell, holding her own two still while the hall answers
  rqWt: reWdQ([-9, -20], 110, [9, -24], -80, { fl: 0, drop: 2, lean: 0.4, ff: 6, fb: -5 }), rqWc: reWdQ([-12, -15], 156, [-9, -19], 170, { fl: 0, drop: 7, lean: 4.4, ff: 7, fb: -7, tip: -10 }), rqWr: reWdQ([-13, -24], 172, [-9, -29], 188, { fl: 0, go: 1, run: 1, lean: 5, pk: 0.75 }),
  rqWj: reWdQ([-13, -36], -164, [-9, -41], -150, { fl: 0, pk: 1, jy: 20, drop: -1, lean: -3.4, hp: 2, ff: 7, ffy: 7, fb: -6, fby: 4, tip: -8, sk: 0.25 }), rqWs: reWdQ([10, -27], 36, [-11, -34], 200, { fl: 0, pk: 1, jy: 20, drop: 0, lean: 2.6, hp: 2, ff: 6, ffy: 6, fb: -8, fby: 9, ring: 1, sk: 0.3 }), rqWm: reWdQ([4, -24], 60, [-10, -38], -150, { fl: 0, pk: 1, jy: 21, drop: 0, lean: -1, ff: 5, ffy: 7, fb: -6, fby: 7, sk: 0.45 }), rqWu: reWdQ([-10, -30], 176, [11, -30], 26, { fl: 0, pk: 1, jy: 16, drop: 0, lean: 3, hp: 2, ff: 7, ffy: 3, fb: -8, fby: 8, ring: 1, sk: 0.3 }),
  rqWl: reWdQ([-9, -22], 160, [-6, -25], 176, { fl: 0, pk: 0.72, drop: 7, lean: 3, ff: 8, fb: -8 }), rqHd: reWdQ([6, -22], -104, [9, -20], -78, { fl: 1, pk: 0.45, drop: 6, lean: 2.6, ff: 8, fb: -7, tip: 8 }), rqHe: reWdQ([6, -21], -108, [9, -19], -74, { fl: 1, pk: 0.45, drop: 8.5, lean: 3.8, ff: 9, fb: -8, tip: 14 }), rqHb: reWdQ([-3, -23], -110, [9, -24], -62, { fl: 1, pk: 0, go: 1, run: 1, lean: -1 }),
  // ---- under him
  rqUn: reWdQ([6, -17], -100, [9, -16], -80, { drop: 10, lean: 3.4, ff: 6, fb: -7, tip: 6 }),
  // ---- hurt, falling, coming in
  rhQ1: reWdQ([10, -36], -34, [13, -31], 6, { drop: 2, lean: -6.4, hp: -5, ff: 8, ffy: 4, fb: -9, tip: -26, sk: 0.4 }), rhQ2: reWdQ([-8, -18], 120, [11, -20], 60, { drop: 5, lean: 4, hp: 2, ff: 9, fb: -5, tip: 16 }),
  rfQ1: reWdQ([9, -40], -60, [14, -34], -16, { drop: 2, lean: -7.4, hp: -6, ff: 8, ffy: 5, fb: -10, tip: -28, sk: 0.5 }), rfQ2: reWdQ([-9, -14], 108, [12, -13], 70, { drop: 11.5, lean: 1.4, hp: 0, ff: 7, fb: -9, tip: 8 }), rfQ3: reWdQ([10, -6], 12, [14, -7], 6, { drop: 12.5, lean: 10, hp: -3, ff: 7, fb: -10, tip: 18 }),
  raQ1: reWdQ([-13, -24], 172, [-9, -29], 188, { go: 1, run: 1, lean: 5, hp: 1 }), raQ2: reWdQ([-12, -30], -166, [12, -26], -20, { drop: 5, lean: -3.6, hp: -2, ff: 11, fb: -7, tip: 2, sk: 0.4 }), raQ3: reWdQ([9, -15], -46, [12, -37], 48, { drop: 1, lean: 1.6, hp: 1, ring: 1 }),
});
for (const P of [BWT_POSES, BWQ_POSES]) for (const k in P) if (P[k].elo === undefined) P[k].elo = 0;

// ================================================================ keys. Every hit is where it was
reKeys('bwToll', { lead: [[0.28, 'rtGrip', 0.28], [0.52, 'rtLift', 0.24, 'out'], [0.92, 'rtWalk', 0.4], [1.3, 'rtWalk2', 0.38, 'lin'], [1.44, 'rtSet', 0.14, 'out'], [1.7, 'rtP1', 0.26], [1.94, 'rtP1f', 0.24], [2.22, 'rtP2', 0.28], [2.54, 'rtUp', 0.32, 'in'], [2.7, 'rtTop', 0.16, 'out']],
  blows: [[[-0.12, 'rtTop2', 0.18, 'out'], [0, 'rtToll', 0.12, 'in'], [0.05, 'rtTollQ', 0.05, 'lin'], [0.1, 'rtToll', 0.05, 'lin'], [0.15, 'rtTollQ', 0.05, 'lin'], [0.4, 'rtTollF', 0.25]]], tail: [[0.62, 'rtTollF', 0.2], [0.9, 'rtHaul', 0.28, 'in'], [1.28, 'rtBackA', 0.38], [1.56, 'rtHome', 0.28, 'lin'], [1.72, 'rtDown', 0.16]], end: 1.72 });
{ const f = [['rtPdB', 'rtPdF', 'rtPdF2'], ['rtPdF2', 'rtPdR', 'rtPdR2'], ['rtPdB', 'rtPdG', 'rtPdG2'], ['rtPdG2', 'rtPdR', 'rtPdR2']];
  reKeys('bw2Pend', { lead: [[0.24, 'rtGrip', 0.24], [0.46, 'rtLift', 0.22, 'out'], [0.84, 'rtWalk', 0.38], [1.2, 'rtWalk2', 0.36, 'lin'], [1.4, 'rtPdS', 0.2, 'out'], [1.66, 'rtPdB0', 0.26], [1.94, 'rtP1f', 0.28]],
    blows: f.map(([a, b, c]) => [[-0.16, a, 0.3], [0, b, 0.13, 'in'], [0.07, b, 0.07], [0.26, c, 0.19, 'out']]), tail: [[0.56, 'rtPdL', 0.3], [0.86, 'rtPdL2', 0.3], [1.3, 'rtBackA', 0.44], [1.56, 'rtHome', 0.26, 'lin'], [1.72, 'rtDown', 0.16]], end: 1.72 }); }
{ const sl = [[-0.14, 'rtKneelQ', 0.06, 'lin'], [-0.08, 'rtKneel', 0.06, 'lin'], [0, 'rtKneelQ', 0.08, 'lin'], [0.22, 'rtKneelF', 0.22]], L = MOVES.bwPeal && MOVES.bwPeal.blows || [];
  reKeys('bwPeal', { lead: [[0.2, 'rtGrip', 0.2], [0.4, 'rtLift', 0.2, 'out'], [0.62, 'rtTnW', 0.22], [0.78, 'rtTnF', 0.16, 'in'], [0.9, 'rtTnC', 0.12, 'lin'], [0.91, 'rtTnC0', 0.01], [1.03, 'rtTnB', 0.12, 'lin'], [1.15, 'rtTnD', 0.12, 'lin'], [1.16, 'rtTnD1', 0.01], [1.28, 'rtTnG', 0.12, 'lin'], [1.4, 'rtTnE', 0.12, 'lin'], [1.41, 'rtTnE0', 0.01], [1.53, 'rtTnH', 0.12, 'lin'], [1.66, 'rtTnI', 0.13, 'lin'], [1.67, 'rtTnI1', 0.01], [1.98, 'rtHang', 0.3, 'out']],
    blows: L.map((b, i) => i === 0 ? [[-0.17, 'rtHang', 0.2], [-0.09, 'rtHangA', 0.07, 'out'], [0.12, 'rtHang', 0.2]] : i === 1 ? [[-0.17, 'rtHang', 0.08], [-0.08, 'rtHangB', 0.08, 'out'], [0.18, 'rtHang', 0.24]] : i === 2 ? [[-0.47, 'rtOver', 0.18], [-0.31, 'rtOver2', 0.16, 'out'], [-0.2, 'rtKneel', 0.11, 'in'], ...sl] : [[-0.47, 'rtWrench', 0.16, 'in'], [-0.32, 'rtWrench2', 0.15, 'out'], [-0.2, 'rtKneel', 0.12, 'in'], ...sl]),
    tail: [[0.5, 'rtKneelF', 0.3], [0.8, 'rtRise', 0.3], [1.0, 'rtLift', 0.2], [1.34, 'rtHome', 0.34], [1.52, 'rtDown', 0.18]], end: 1.52 });
  if (MOVES.bwPeal) MOVES.bwPeal.partner = [[0.3, 'rqWt', 0.3], [1.5, 'rqWt', 1.2], [1.86, 'rqWc', 0.3], [2.14, 'rqWr', 0.2, 'in'], [2.33, 'rqWj', 0.19, 'out'], [2.37, 'rqWj', 0.04], [2.47, 'rqWs', 0.1, 'in'], [2.55, 'rqWs', 0.08], [2.75, 'rqWm', 0.2], [2.87, 'rqWu', 0.12, 'in'], [2.96, 'rqWu', 0.08], [3.2, 'rqWl', 0.22, 'in'], [3.62, 'rqHd', 0.3], [3.8, 'rqHd', 0.18], [3.9, 'rqHe', 0.1, 'out'], [4.3, 'rqHd', 0.4], [4.6, 'rqHd', 0.3], [4.7, 'rqHe', 0.1, 'out'], [5.1, 'rqHd', 0.4], [5.4, 'rqHd', 0.3], [5.5, 'rqHe', 0.1, 'out'], [5.9, 'rqHd', 0.4], [6.2, 'rqHd', 0.3], [6.3, 'rqHe', 0.1, 'out'], [6.7, 'rqHd', 0.4]]; }
reKeys('bw2Shelt', { lead: [[0.2, 'rtGrip', 0.2], [0.38, 'rtLift', 0.18, 'out'], [0.8, 'rtShW', 0.42], [1.14, 'rtShU', 0.34], [1.4, 'rtShR', 0.26]], blows: [[[-0.44, 'rtShR', 0.16], [-0.24, 'rtShA', 0.2, 'out'], [-0.12, 'rtShK', 0.12, 'in'], [0.08, 'rtShK', 0.2]]], tail: [[0.34, 'rtShR', 0.22], [0.56, 'rtShW', 0.22], [0.8, 'rtHome', 0.24], [0.92, 'rtDown', 0.12]], end: 0.92 });

reKeys('bw2Ring', { lead: [[0.2, 'rqSet', 0.2, 'out'], [0.56, 'rqRun', 0.32, 'lin'], [0.7, 'rqRun', 0.14, 'lin']],
  blows: [[[-0.09, 'rqR1A', 0.2, 'out'], [0, 'rqR1', 0.09, 'in'], [0.09, 'rqR1', 0.09], [0.19, 'rqR1F', 0.1]], [[-0.3, 'rqC1', 0.16, 'lin'], [-0.18, 'rqC2', 0.12, 'lin'], [-0.1, 'rqR2A', 0.08, 'out'], [0, 'rqR2', 0.1, 'in'], [0.09, 'rqR2', 0.09], [0.18, 'rqR2F', 0.09]], [[-0.44, 'rqC3', 0.08], [-0.43, 'rqC30', 0.01], [-0.23, 'rqC4', 0.2, 'lin'], [-0.13, 'rqR3A', 0.1, 'out'], [-0.07, 'rqR3B', 0.06, 'in'], [-0.06, 'rqR3C', 0.01], [0, 'rqR3', 0.06, 'lin'], [0.12, 'rqR3', 0.12], [0.3, 'rqR3F', 0.18, 'out']]],
  tail: [[0.46, 'rqDamp', 0.16], [0.76, 'rqBackA', 0.3], [0.96, 'rqBackB', 0.2, 'lin'], [1.0, 'qidle', 0.12]], end: 1.0 });
reKeys('bwPatter', { lead: [[0.2, 'rqSet', 0.2, 'out'], [0.54, 'rqRun', 0.32, 'lin'], [0.68, 'rqRun', 0.14, 'lin']],
  blows: [[[-0.1, 'rqP1A', 0.16, 'out'], [0, 'rqP1', 0.08, 'in'], [0.06, 'rqP1', 0.06]], [[-0.08, 'rqP2A', 0.1, 'out'], [0, 'rqP2', 0.08, 'in'], [0.08, 'rqP2', 0.08], [0.18, 'rqP2F', 0.1]], [[-0.44, 'rqSpA', 0.08, 'out'], [-0.36, 'rqSpN', 0.08, 'in'], [-0.35, 'rqSpN0', 0.01], [-0.26, 'rqSpO', 0.09, 'lin'], [-0.18, 'rqSpM0', 0.08, 'lin'], [-0.17, 'rqSpM', 0.01], [-0.09, 'rqP3A', 0.08, 'out'], [0, 'rqP3', 0.09, 'in'], [0.06, 'rqP3', 0.06]], [[-0.08, 'rqP4A', 0.08, 'out'], [0, 'rqP4', 0.08, 'in'], [0.08, 'rqP4', 0.08], [0.2, 'rqP4F', 0.12]], [[-0.34, 'rqJ0', 0.14, 'out'], [-0.28, 'rqJ0', 0.06], [-0.12, 'rqJ1', 0.16, 'out'], [-0.07, 'rqJ2', 0.05], [0, 'rqClap', 0.07, 'in'], [0.08, 'rqClap', 0.08], [0.18, 'rqClapF', 0.1, 'in'], [0.36, 'rqClapF', 0.18]]],
  tail: [[0.5, 'rqDamp', 0.16], [0.78, 'rqBackA', 0.28], [0.96, 'rqBackB', 0.18, 'lin'], [1.0, 'qidle', 0.12]], end: 1.0 });
reKeys('bw2Wrong', { lead: [[0.34, 'rqW0', 0.34], [0.8, 'rqW1', 0.4], [1.2, 'rqW1', 0.4], [1.5, 'rqWb', 0.3]], blows: [0, 1, 2, 3, 4].map(i => [[-0.12, i % 2 ? 'rqWa' : 'rqWb', 0.24], [0, i % 2 ? 'rqW2' : 'rqW3', 0.12, 'in'], [0.14, i % 2 ? 'rqW2' : 'rqW3', 0.14]]), tail: [[0.4, 'rqW1', 0.26], [0.7, 'rqWe', 0.3, 'in'], [0.84, 'rqWe', 0.14], [1.02, 'qidle', 0.18]], end: 1.02 });
reKeys('bw2Last', { lead: [[0.36, 'rqL0', 0.36], [0.56, 'rqL0', 0.2], [0.98, 'rqLd', 0.42], [1.5, 'rqLd2', 0.5], [1.86, 'rqLd2', 0.36]], blows: [0, 1, 2, 3, 4].map(i => { const u = ['rqU1', 'rqU2', 'rqU3', 'rqU2', 'rqU3'][i]; return [[-0.13, i ? 'rqLd2' : 'rqLd2', 0.2], [0, u, 0.12, 'in'], [0.2, u, 0.2], [0.42, 'rqLs', 0.22, 'in']]; }), tail: [[0.62, 'rqLe', 0.2, 'out'], [0.86, 'rqLp', 0.24], [1.08, 'rqLe', 0.22], [1.3, 'rqLp', 0.22], [1.5, 'rqLe', 0.2], [1.72, 'rqDamp', 0.22], [1.9, 'qidle', 0.18]], end: 1.9 });
if (typeof smoothArt === 'function') { smoothArt(ART.bwtall, { lag: { bsw: 0.035, hs: 0.2 }, hold: { lean: 0.35, drop: 0.35, tip: 1.6 } }); smoothArt(ART.bwquick, { lag: { hs: 0.13 }, hold: { lean: 0.35, drop: 0.3, tip: 1.6 } }); }

// ================================================================ what their bells do to the hall
const reWdDust = () => { const G = RE_G(); return [G[0], clbMixHex(G[1], '#44343a', 0.6), clbMixHex(G[2], '#745e58', 0.7), clbMixHex(G[3], '#a88c78', 0.75), clbMixHex(G[4], '#ecd6b4', 0.7)]; };
const reWdN = (a, b) => hash2(a, b, 41), reWdUp = (dt, d = 0.07) => dt <= 0 ? 0 : dt < d ? 1.12 * easeOut(dt / d) : 1 + 0.12 * Math.max(0, 1 - (dt - d) / 0.08);
// A CURTAIN OF DUST: the ring of a hand bell has gone through the dust on the floor and it stands up in deep folds, one sheet, joined all the way along, notched where the folds go back. It's blown over away from the bell, higher on that side, worn thin at the top, and drops where it stood
//   { R: half as wide, hi: how high for its width, T }
//   (every fold is as soft as dust: a wave of its own width, lit on the side toward the bell, combed upward the way it was thrown; the top of it is torn into tufts)
const reWdFold = (i, z, H, fw, D, sd) => { const w = i / fw + 0.9 * (A2FX.vn(i * 0.055 + 40, 2, sd) - 0.5) + z * 0.004 * D, a = w * TAU; return { o: 0.5 + 0.5 * Math.cos(a), n: Math.sin(a) * D, k: Math.floor(w), c: A2FX.vn(i * 0.3 + 60 - D * z * 0.05, z * 0.055 + 3, sd + 9) - 0.5 }; };
FX_KINDS.reWdPleat = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || reWdDust(), R = e.R, D = e.dir || 1, sd = (e.seed || 1) + 60, H = R * (e.hi || 1.5) * reWdUp(dt) * (1 - 0.8 * smooth(clamp((dt - 0.26) / 0.34, 0, 1))), gone = clamp((dt - 0.22) / 0.4, 0, 1), n = Math.round(R), fw = 17 * (0.8 + R / 200), Y0 = Math.round(e.fy - 1), out = 7 * easeOut(clamp(dt / 0.5, 0, 1)); if (H < 2) return;
  for (let i = -n; i <= n; i++) {
    const f = i / R, env = Math.pow(Math.max(0, 1 - f * f), 0.42) * lerp(0.62, 1.08, (f * D + 1) / 2), F0 = reWdFold(i, 0, H, fw, D, sd), h = H * env * (0.8 + 0.2 * F0.o + 0.34 * (A2FX.vn(i * 0.16 + 9, dt * 3 + 5, sd + 3) - 0.35)), yb = F0.o * 3.6 - 1.6 + 1.6 * f * f;
    for (let z = 0; z <= h; z++) { const g = z / H, tp = h - z, F = reWdFold(i, z, H, fw, D, sd); if (gone > 0 && A2FX.vn(i * 0.42 + 20, z * 0.3 + 9, sd + 5) < gone * (0.75 + 0.6 * g)) continue; if (tp < H * 0.16 && F.c < -0.1 && tp > 1) continue;
      const l = 2.35 + 1.15 * F.n - 0.7 * (1 - F.o) + 1.9 * F.c + 0.35 * g - (g < 0.16 ? (0.16 - g) * 6 : 0) + (((i + z) & 1) - 0.5) * 0.24; fxPx(q, Math.round(e.x + i + D * (0.34 * z * z / Math.max(H, 1) + out * g)), Math.round(Y0 + yb - z), T[tp < 1.5 && F.n > -0.2 ? 4 : clamp(Math.round(l), g < 0.06 ? 0 : 1, F.c > 0.2 ? 4 : 3)]); }
  }
});
// THE WRONG NOTE: the same curtain of dust, broken across in three places. Each piece of it has jumped to one side and shakes in a time of its own; the top goes first      { R: half as wide, hi, dir, T }
const RWD_BRK = [[0.26, 9, 61], [0.5, -9, 83], [0.74, 12, 70]];
FX_KINDS.reWdCross = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T, R = e.R, D = e.dir || 1, n = Math.round(R), H = R * (e.hi || 1.5) * reWdUp(dt, 0.06), sd = (e.seed || 1) + 80, Y0 = Math.round(e.fy - 1), fw = 16 * (0.8 + R / 200); if (H < 3) return;
  for (let b = 0; b < 4; b++) {
    const jmp = easeOut(clamp((dt - 0.015 * b) / 0.06, 0, 1)), tb = 0.2 + 0.045 * (3 - b), s = Math.max(0, dt - tb), off = b ? D * RWD_BRK[b - 1][1] * jmp * (1 + 2.2 * s) + Math.sin(dt * RWD_BRK[b - 1][2]) * Math.exp(-dt * 4) * 3 : 0, dn = b ? 200 * s * s : H * 1.6 * s * s * 5, gone = clamp((dt - tb) / 0.3, 0, 1), cut = (k, i) => k < 1 ? 0 : k > 3 ? 1e3 : H * RWD_BRK[k - 1][0] + (k & 1 ? 0.12 : -0.12) * i + 7 * (A2FX.vn(i * 0.17 + 30, k * 3, sd) - 0.5);
    for (let i = -n; i <= n; i++) {
      const f = i / R, F0 = reWdFold(i + b * 5, 0, H, fw, D, sd), env = Math.pow(Math.max(0, 1 - f * f), 0.36) * lerp(1.05, 0.66, (f * D + 1) / 2), h = H * env * (0.8 + 0.2 * F0.o + 0.34 * (A2FX.vn(i * 0.16 + 9, 5, sd + 3) - 0.35)), a = cut(b, i), z1 = Math.min(h, cut(b + 1, i));
      for (let z = Math.max(0, Math.round(a)); z <= z1; z++) { const y = z - dn; if (y < -1 || gone > 0 && A2FX.vn(i * 0.42 + 20, z * 0.3 + 9, sd + 5) < gone * 1.15) continue; const F = reWdFold(i + b * 5, z, H, fw, D, sd), g = z / H, l = 2.15 + 1.1 * F.n - 0.6 * (1 - F.o) + 1.8 * F.c + 0.3 * g + (((i + z) & 1) - 0.5) * 0.24; if (h - z < H * 0.16 && F.c < -0.1 && h - z > 1) continue; fxPx(q, Math.round(e.x + i + off + D * 0.3 * z * z / H), Y0 - Math.round(y), z > h - 1.3 && F.n > -0.2 ? T[4] : T[clamp(Math.round(l - (b && z < a + 3 ? 1.1 : 0)), z < 3 ? 0 : 1, F.c > 0.2 ? 4 : 3)]); }
    }
  }
});
// a pane of leaded glass, what color it is at (x, z): lozenges of rose, gold and blue between black lines. hue: which one it has most of
const reWdGl = (x, z, hue, lit) => { const a = (x + z * 0.8) / 11, b = (x - z * 0.8) / 11, fa = a - Math.floor(a), fb = b - Math.floor(b); if (fa < 0.12 || fb < 0.12) return RWD_LEAD; const c = (Math.floor(a) * 2 + Math.floor(b) + 60) % 5, G = RWD_GLASS[c < 3 ? hue : c === 3 ? (hue + 1) % 3 : (hue + 2) % 3]; return G[clamp((fa + (1 - fb) > 1.25 ? 3 : fa + (1 - fb) > 0.62 ? 2 : 1) + lit, 0, 4)]; };
// A LONG PIECE OF LEADED GLASS, along the way her bell went: it comes out of the stroke whole, and its panes go out one at a time        { R: half as long, an: which way, wd: how wide for its length, hue }
FX_KINDS.reWdShard = EnPaint.wrap((q, e, u, dt) => {
  const L = e.R * 2, W = L * (e.wd || 0.42), a = e.an * D2R, c = Math.cos(a), s = Math.sin(a), k = easeOut(clamp(dt / 0.07, 0, 1)), sl = -L * 0.02 + L * 0.28 * easeOut(clamp(dt / 0.3, 0, 1)), G = RWD_GLASS[e.hue], cx = e.x + c * sl, cy = e.y + s * sl, m = Math.ceil(L * 0.62), up = c > 0 ? -1 : 1;
  const top = f => f < -0.2 ? lerp(0.06, 0.5, (f + 0.5) / 0.3) : f < 0.22 ? lerp(0.5, 0.42, (f + 0.2) / 0.42) : lerp(0.42, 0, (f - 0.22) / 0.28), bot = f => f < -0.32 ? lerp(0.02, 0.3, (f + 0.5) / 0.18) : f < 0.34 ? lerp(0.3, 0.46, (f + 0.32) / 0.66) : lerp(0.46, 0, (f - 0.34) / 0.16);
  for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) {
    const f = (x * c + y * s) / L, v = (-x * s + y * c) / W * -up; if (f < -0.5 || f > -0.5 + k) continue; const t = top(f), b = -bot(f); if (v > t || v < b) continue; const p = f + v * 0.22 < -0.2 ? 0 : f - v * 0.3 < 0.1 ? (v > 0.04 ? 1 : 2) : f + v * 0.2 < 0.3 ? 3 : 4, out = clamp((u - 0.42 - 0.1 * ((p * 2 + e.seed) % 5)) / 0.16, 0, 1); if (out >= 1 || out > 0 && reWdN(x + 80, y + 80) < out) continue;
    const X = Math.round(cx + x), Y = Math.round(cy + y), e1 = (t - v) * W, e2 = (v - b) * W, ld = Math.min(Math.abs(f + v * 0.22 + 0.2), p < 1 || p > 2 ? 9 : 9, Math.abs(f - v * 0.3 - 0.1), Math.abs(f + v * 0.2 - 0.3)) * L, lm = (p === 1 || p === 2) ? Math.abs(v - 0.04) * W : 9;
    if (e1 < 1.2) { fxPx(q, X, Y, G[4]); continue; } if (e2 < 1.5 || ld < 0.9 || lm < 0.8) { fxPx(q, X, Y, RWD_LEAD); continue; } const g = p === 3 ? RWD_GLASS[(e.hue + 1) % 3] : G; fxPx(q, X, Y, g[e1 < 2.6 ? 3 : v > 0.16 ? (p & 1 ? 3 : 2) : v > -0.14 ? 2 : 1]);
  }
});
// A WINDOW, whole for a blink, and then six pieces of it going over the tiles to one side         { R: half as wide }
const reWdArch = (x, z, w, h) => { const zs = h * 0.56; if (z < 0 || z > h) return -1; const f = z < zs ? 1 : 1 - Math.pow((z - zs) / (h - zs), 1.9); return Math.min(w * f - Math.abs(x), z < 1.4 ? z + 0.4 : 9); };
const RWD_CUT = [[-0.5, 0.2, 0], [0.45, 0.14, 1], [-0.45, 0.52, 2], [0.4, 0.46, 3], [0.02, 0.8, 4], [0.05, 0.3, 5]];
FX_KINDS.reWdPane = EnPaint.wrap((q, e, u, dt) => {
  const w = e.R, h = e.R * 2.15, D = e.dir || 1, gl = (x, z, l) => { const d = reWdArch(x, z, w, h); if (d < 0) return null; if (d < 1.2) return x * -D > 0 || z > h * 0.7 ? '#e8dcc0' : '#6c6078'; if (d < 2.6) return '#1c1826'; const r = Math.hypot(x, (z - h * 0.6) * 0.95); if (r < w * 0.36) return r > w * 0.31 ? RWD_LEAD : r > w * 0.14 ? RWD_GOLD[((Math.atan2(z - h * 0.6, x) * 1.27 + 9) % 1) > 0.5 ? 3 : 2] : RWD_ROSE[3]; return reWdGl(x, z, x * D > 0 ? 2 : 0, l + (x * -D + z > h * 0.55 ? 1 : 0)); };
  if (dt < 0.09) { const k = 0.6 + 0.4 * easeOut(clamp(dt / 0.05, 0, 1)); for (let z = 0; z <= h; z++) for (let x = -Math.ceil(w); x <= w; x++) { const c = gl(x, z, 0); if (c) fxPx(q, Math.round(e.x + x), Math.round(e.fy - z * k), c); } return; }
  const s = dt - 0.09; for (const [px, pz, i] of RWD_CUT) {
    const cx = px * w, cz = pz * h, vx = D * (70 + 90 * reWdN(i, 3)) + px * 40, v0 = 40 + 70 * reWdN(i, 4), ga = 460, rest = 3 + 2 * (i % 3), tl = (v0 + Math.sqrt(v0 * v0 + 2 * ga * Math.max(1, cz - rest))) / ga, air = Math.min(s, tl), sk = s > tl ? (1 - Math.exp(-(s - tl) * 5)) / 5 : 0, X = e.x + cx + vx * (air + sk), Z = s < tl ? cz + v0 * s - ga * s * s / 2 : rest, an = (D * (2.2 + 3 * reWdN(i, 5)) * (air + sk * 0.7)), sq = s < tl ? 1 : lerp(1, 0.34, clamp((s - tl) / 0.07, 0, 1)), c = Math.cos(an), n = Math.sin(an), go = clamp((u - 0.62 - 0.05 * i) / 0.16, 0, 1), m = Math.ceil(w * 0.86); if (go >= 1) continue;
    for (let y = -Math.ceil(m * sq); y <= m * sq; y++) for (let x = -m; x <= m; x++) { const yy = y / sq, lx = x * c + yy * n, lz = -(-x * n + yy * c), gx = cx + lx, gz = cz + lz; if (Math.abs(lx) > m || Math.abs(lz) > m) continue; let b = 1e9, b2 = 1e9, bi = 0; for (const [ox, oz, j] of RWD_CUT) { const d = Math.hypot(gx - ox * w, gz - oz * h); if (d < b) { b2 = b; b = d; bi = j; } else if (d < b2) b2 = d; } if (bi !== i) continue; const col = gl(gx, gz, -Math.round(go * 2)); if (!col || go > 0 && reWdN(x + 60, y + 60 + i) < go) continue; fxPx(q, Math.round(X + x), Math.round(e.fy - Z + y), b2 - b < 1.5 ? (lz > lx * 0.4 ? '#f4ecd8' : '#241c30') : col); }
  }
});
// A FOLDING SCREEN OF WINDOWS: four tall lights hinged to each other, unfolded out of the floor behind them         { R: half as wide, hi: how high for its width }
FX_KINDS.reWdScreen = EnPaint.wrap((q, e, u, dt) => {
  const n = 4, k = 0.2 + 0.8 * easeOut(clamp(dt / 0.11, 0, 1)), H = e.R * (e.hi || 1.5), W = e.R * 2 / n * k, out = smooth(clamp((u - 0.66) / 0.3, 0, 1)), rise = H * (reWdUp(dt, 0.09) - 1) + H * (1 - out), hw = e.R / n, sh = dt < 0.34 ? Math.sin(dt * 60) * Math.exp(-dt * 8) * 1.2 : 0; if (rise < 2) return;
  for (let i = 0; i < n; i++) {
    const od = i & 1, x0 = (i - n / 2) * W, hue = [0, 1, 2, 1][(i + (e.seed || 0)) % 4], h = H * (i === 1 || i === 2 ? 1 : 0.84);
    for (let x = 0; x < Math.ceil(W); x++) {
      const f = x / W, yb = e.fy + (od ? 3 - 6 * f : -3 + 6 * f), lx = (f - 0.5) * hw * 2, tp = (od ? 1 - f : f) * 2.4 + sh * (od ? 1 : -1);
      for (let z = Math.max(0, h - rise); z <= h; z++) {
        const d = reWdArch(lx, z, hw - 0.1, h - 1); if (d < 0) continue; const Y = Math.round(yb - (z - (h - rise)) - tp * z / h), X = Math.round(e.x + x0 + x); if (out > 0 && reWdN(X, z) < out * 0.5) continue;
        fxPx(q, X, Y, d < 1.1 ? (od ? '#8c7a54' : '#f0dca0') : d < 2.1 ? '#171320' : reWdGl(lx + i * 7, z, hue, (od ? -1 : 0) + (z > h * 0.62 ? 1 : 0)));
      } } }
});
// what runs over the floor to somebody before it stands up behind them: a few low folds, or small panes, one after the other     { x0, y0, x, y, h, dur, glass, T }
FX_KINDS.reWdRun = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || RE_G(), D = Math.sign(e.x - e.x0) || 1, ox = e.x, oy = e.y; for (let j = 3; j >= 0; j--) {
    const s = dt - j * (e.glass ? 0.017 : 0.013), f = s / e.dur; if (s <= 0 || f >= 1) continue; const x = lerp(e.x0, ox, f), y = lerp(e.y0, oy, f), h = e.h * (1 - 0.2 * j) * Math.min(1, s / 0.05) * (0.8 + 0.4 * f), w = e.glass ? 4 : 9 - j;
    for (let i = -w; i <= w; i++) { const c = 1 - i * i / (w + 1) / (w + 1), hh = e.glass ? h * (1.5 - 0.9 * Math.abs(i) / w) : h * Math.pow(c, 0.6), up = ((i + 40) % 6) < 3; for (let z = 0; z <= hh; z++) { const X = Math.round(x + i + D * z * 0.35), Y = Math.round(y - z), top = hh - z < 1; fxPx(q, X, Y, e.glass ? (Math.abs(i) === w || top ? '#e8d49a' : Math.abs(i) === w - 1 || z < 1 ? '#171320' : RWD_GLASS[j % 3][i * D > 0 ? 3 : 1]) : top ? T[4] : z < 1 ? T[0] : T[up ? 3 : 1]); } }
  }
});
// its light on the floor in front of it, in the same colors, going out         { R, D }
FX_FLOOR.add('reWdCast'); FX_KINDS.reWdCast = (q, e, u, dt) => { const R = e.R, go = bxFade(u, 0.35), k = easeOut(clamp(dt / 0.12, 0, 1)); for (let y = 0; y < R * 0.62 * k; y++) { const f = y / (R * 0.62), w = R * (1 + 0.3 * f); for (let x = -Math.round(w); x <= w; x++) { const g = (x / w + 1) * 2, p = Math.floor(g), fr = g - p; if (p > 3 || fr < 0.08 || (y % 9) === 5 || reWdN(x + 90, y + 7) < 0.34 + 0.4 * f + go * 0.7) continue; fxPx(q, Math.round(e.x + x + y * 0.3 * (e.D || 1)), Math.round(e.y + 1 + y), RWD_GLASS[[0, 1, 2, 1][(p + (e.seed || 0)) % 4]][f < 0.3 ? 3 : 2]); } } };
// A GREAT BELL OF AIR: the toll keeps the shape of what made it, as big as a doorway, with them in its mouth. It rings itself to pieces from the crown down        { R: half as wide, tilt }
FX_KINDS.reWdGreat = EnPaint.wrap((q, e, u, dt) => {
  if (e.hb2 && dt > e.hbT) { e.hitBehind = e.hb2; e.hb2 = 0; } const T = e.T || RWD_BZ, k = dt < 0.06 ? 0.72 + 0.4 * easeOut(dt / 0.06) : 1 + 0.12 * Math.max(0, 1 - (dt - 0.06) / 0.08), W = e.R * k, L = e.R * 1.78 * k, D = e.dir || 1, a = (90 - D * (e.tilt == null ? 11 : e.tilt) + 2.6 * Math.sin(dt * 46) * Math.exp(-dt * 6)) * D2R, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, mx = e.x + D * 3, my = e.fy - e.R * 0.24, cx = mx - ux * L, cy = my - uy * L, go = bxFade(u, 0.46), la = -D * 0.7 * (nx < 0 ? -1 : 1) * -1, m = Math.ceil(W * 1.15), y0 = Math.floor(cy - 4), y1 = Math.ceil(e.fy + 2);
  for (let y = y0; y <= y1; y++) for (let x = Math.floor(mx - W * 1.35); x <= mx + W * 1.35; x++) {
    const dx = x - cx, dy = y - cy, z = (dx * ux + dy * uy) / L, s = (dx * nx + dy * ny) / W; if (z < -0.06) continue; if (z < 0) { if (Math.abs(s) < 0.16) fxPx(q, x, y, T[3]); continue; } const t = reWdBellAt(z, s, 0, 0.21, D * 0.72, 1); if (t < 0) continue; if (go > 0 && reWdN(x >> 1, y) < go * 1.7 - z * 0.7) continue;
    fxPx(q, x, y, T[Math.min(z > 0.79 ? 6 : 5, t)]); }
});
const reWdStone = () => { const G = RE_G(); return [clbMixHex(G[0], '#0a0812', 0.4), clbMixHex(G[1], '#2a2438', 0.45), clbMixHex(G[2], '#4c4460', 0.6), clbMixHex(G[2], '#776c98', 0.65), clbMixHex(G[3], '#ecd8c0', 0.6)]; };
// THE FLOOR OF THE HALL GETS UP. These are its own tiles: the grid the Abbey is painted on (flaFloor, 21 to a tile), every one in the color it really has there, lifted out of its place with the dark left under it
const RWD_T = 21, RWD_FA = 0.55, RWD_NE = 1.5, reWdFH = () => AH + Stage.M - FLOOR_TOP;
const reWdUV = (x, y) => { const H = reWdFH(), s = Math.max(0.35, RWD_FA + (RWD_NE - RWD_FA) * (y - FLOOR_TOP) / H); return [(x - 320) / s, Math.log(s / RWD_FA) / (RWD_NE - RWD_FA) * H]; }, reWdXY = (u, v) => { const H = reWdFH(), s = RWD_FA * Math.exp(v * (RWD_NE - RWD_FA) / H); return [320 + u * s, FLOOR_TOP + (s - RWD_FA) / (RWD_NE - RWD_FA) * H, s]; };
// its five tones: the dark under it, its side, its shaded face, its face, its lit edge
const reWdTone = (x, y) => {
  const K = reWdTone.got || (reWdTone.got = {}), id = Stage.field || '-', w = AW >> 2, h = (AH - FLOOR_TOP) >> 2; let P = K[id]; if (!P) { P = K[id] = { m: {} }; try { const z = document.createElement('canvas'), M = Stage.M; z.width = w; z.height = h; const g = z.getContext('2d', { willReadFrequently: true }); g.drawImage(Stage.bg, M, M + FLOOR_TOP, AW, AH - FLOOR_TOP, 0, 0, w, h); P.d = g.getImageData(0, 0, w, h).data; } catch (e) { P.d = null; } }
  const X = clamp(Math.round(x / 4), 1, w - 2), Y = clamp(Math.round((y - FLOOR_TOP) / 4), 1, h - 2), key = X + Y * w; if (P.m[key]) return P.m[key]; let c = [112, 98, 150]; if (P.d) { c = [0, 0, 0]; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (let k = 0; k < 3; k++) c[k] += P.d[((Y + j) * w + X + i) * 4 + k] / 9; }
  const l = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15, rug = c[0] > c[2] * 1.25 && l < 46, f = rug ? 1.25 : clamp(80 / Math.max(20, l), 0.7, 1.9), gy = rug ? 0 : 0.32 + clamp(f - 1.15, 0, 0.3), rd = c[0] > c[2] * 1.12 && f < 1.5 ? 0.35 : 1; c = c.map((v, i) => lerp(v, l * [0.98, 0.84, 1.52][i], gy * rd)); const T = (k, w2) => '#' + c.map((v, i) => Math.round(clamp(lerp(v * f * k, [255, 232, 206][i], w2), 0, 255)).toString(16).padStart(2, '0')).join(''); return (P.m[key] = [T(0.16, 0), T(0.42, 0), T(0.78, 0), T(1.1, 0.02), T(1.4, 0.36)]);
};
// one tile. P: its corners [far left, far right, near right, near left] as [x, y on the floor, how high]; th: how thick
function reWdSlab(q, P, th, T) {
  const S = P.map(p => [p[0], p[1] - p[2]]), U = S.map(p => [p[0], p[1] + th]), up = (S[1][0] - S[0][0]) * (S[3][1] - S[0][1]) - (S[1][1] - S[0][1]) * (S[3][0] - S[0][0]) > 0, ed = (i, j, c) => rePoly(q, [S[i], S[j], U[j], U[i]], c), ln = (i, j, c, dy = 0) => reWdLn(q, S[i][0], S[i][1] + dy, S[j][0], S[j][1] + dy, (x, y) => fxPx(q, x, y, c));
  if (!up) { rePoly(q, S, T[2]); ed(0, 1, T[1]); ed(1, 2, T[1]); ed(3, 0, T[1]); ed(2, 3, T[1]); rePoly(q, U, T[0]); ln(0, 1, T[4]); ln(0, 3, T[3]); return; }
  rePoly(q, U, T[0]); ed(0, 1, T[0]); ed(3, 0, T[0]); ed(1, 2, T[1]); ed(2, 3, T[1]); rePoly(q, S, T[3]); const m = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; rePoly(q, [m(S[1], S[0], 0.22), S[1], S[2], S[3], m(S[3], S[0], 0.2), m(S[2], S[0], 0.26)], T[2]);
  const hi = (P[0][2] + P[1][2]) - (P[2][2] + P[3][2]); if (hi > 1.5) ln(0, 1, T[4]); else ln(3, 2, T[4]); if (P[0][2] + P[3][2] > P[1][2] + P[2][2] + 1.5) ln(0, 3, T[4]); else if (P[1][2] + P[2][2] > P[0][2] + P[3][2] + 1.5) ln(1, 2, T[4]);
}
const reWdCell = (i, j, x) => { const c = reWdXY((i + 0.5) * RWD_T, (j + 0.5) * RWD_T), h = k => reWdN(i * 13 + j * 7, k); return Object.assign({ i, j, cu: (i + 0.5) * RWD_T, cv: (j + 0.5) * RWD_T, T: reWdTone(c[0], c[1]), r: [h(1), h(2), h(3), h(4), h(5)] }, x); };
// the hole it came out of, and itself: h how high in its middle, along (a, b) it leans by z from one end to the other, tw a crooked corner
const reWdHole = (q, c, k = 1) => { const A = RWD_T * 0.5, p = (a, b) => reWdXY(c.cu + a * A, c.cv + b * A); rePoly(q, [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], '#0b0714'); if (k > 0.3) { const a = p(-1, -1), b = p(1, -1); reWdLn(q, a[0], a[1] + 1, b[0], b[1] + 1, (x, y) => fxPx(q, x, y, c.T[1])); } };
const reWdLift = (q, c, h, a, b, z, tw, o = 0) => { const A = RWD_T * 0.46, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y], i) => { const p = reWdXY(c.cu + x * A + (c.r[3] - 0.5) * o, c.cv + y * A + (c.r[4] - 0.5) * o); p[2] = Math.max(0, h + z * (x * a + y * b) * 0.5 + (i === (c.i & 3) ? tw : 0)) * p[2]; return p; }); reWdSlab(q, C, 3, c.T); };
// A SWELL IN THE FLOOR: tiles ride up one row after another, lean the way it's going, stand open at the joints and clatter back. Some stay crooked a while
//   { x0, y0, x1, y1: from where to where on the floor (or x, fy, R, dir: past somebody), A: how high, hw: half as wide, in tiles, dur: how long it takes to get there, tr, tf: how fast one goes up and comes down, grow, rest: how many stay crooked }
FX_KINDS.reWdSwell = EnPaint.wrap((q, e, u, dt) => {
  if (e.hb2 && dt > e.hbT) { e.hitBehind = e.hb2; e.hb2 = 0; } const D = e.dir || 1, hw = e.hw || 1.4;
  if (!e.C) { const x0 = e.x0 == null ? e.x - D * e.R : e.x0, x1 = e.x1 == null ? e.x + D * e.R : e.x1, a = reWdUV(x0, e.y0 == null ? e.fy : e.y0), b = reWdUV(x1, e.y1 == null ? e.fy : e.y1), L = Math.max(4, Math.hypot(b[0] - a[0], b[1] - a[1])), du = (b[0] - a[0]) / L, dv = (b[1] - a[1]) / L, C = [], T = RWD_T, m = hw * T + T; e.L = L; e.du = du; e.dv = dv;
    for (let j = Math.floor((Math.min(a[1], b[1]) - m) / T); j <= (Math.max(a[1], b[1]) + m) / T; j++) for (let i = Math.floor((Math.min(a[0], b[0]) - m) / T); i <= (Math.max(a[0], b[0]) + m) / T; i++) { const cu = (i + 0.5) * T - a[0], cv = (j + 0.5) * T - a[1], s = cu * du + cv * dv, p = (cv * du - cu * dv) / T / hw; if (s < -3 || s > L + 6 || Math.abs(p) > 1 || cv + a[1] < 2) continue; C.push(reWdCell(i, j, { s, env: 0.14 + 0.86 * Math.sqrt(1 - p * p) })); } e.C = C; }
  const { C, L, du, dv } = e, dur = e.dur || 0.16, tr = e.tr || 0.06, tf = e.tf || 0.28, de = RWD_T / 2 / L * dur, z = s => s < -tr ? 0 : s < 0 ? smooth(1 + s / tr) : s < tf ? 1 - (s / tf) * (s / tf) : s < tf + 0.11 ? 0.12 * Math.sin(Math.PI * (s - tf) / 0.11) : 0, end = e.life - 0.5, N = [];
  for (const c of C) { const s = dt - c.s / L * dur - c.r[0] * 0.014, A = e.A * c.env * (e.grow ? 0.5 + 0.5 * clamp(c.s / L, 0, 1) : 1), k = z(s), rs = e.rest && c.r[1] < e.rest && s > 0 ? smooth(clamp((s - tf * 0.5) / 0.1, 0, 1)) * (1 - smooth(clamp((dt - end + c.r[2] * 0.9) / 0.22, 0, 1))) : 0; if (k < 0.03 && rs < 0.05) continue; N.push([c, k * A, (z(s - de) - z(s + de)) * A * 1.25, k, rs]); }
  for (const n of N) reWdHole(q, n[0], Math.max(n[3], n[4])); for (const [c, h, sl, k, rs] of N) reWdLift(q, c, h + 1.6 * rs, du, dv, sl + (c.r[2] - 0.5) * (7 * k + 6 * rs), (c.r[3] - 0.5) * 6 * k + 2 * rs, 5 * rs);
});
// A BREAKER OF FLOOR TILES: the same wave where it gets to somebody. It stands up behind them with the dark inside it, curls over their head, and comes apart from the crest: those tiles fall, the slope goes down like dominoes
//   { R: how high, dir, tl: how long a tile is on it, hold: when it starts to come apart }
const RWD_CURL = [[0, 12], [0.18, 40], [0.36, 66], [0.5, 54], [0.62, 8], [0.75, -36], [0.87, -80], [1, -124]];
FX_KINDS.reWdBreak = EnPaint.wrap((q, e, u, dt) => {
  const D = e.dir || 1, A = e.R, G = A * 2.42, n = e.n || (e.n = Math.max(5, Math.round(G / (e.tl || 17)))), l = G / n, dz = 15, lx = (320 - e.x) / Math.max(60, e.fy - 100), hold = e.hold || 0.22, up = reWdUp(dt, 0.08), sk = smooth(clamp((dt - hold - 0.08) / 0.36, 0, 1)), cu = smooth(clamp((dt - 0.01) / 0.13, 0, 1)), kb = Math.round(n * 0.5), y0 = e.fy - 1, sd = e.seed || 1, P = [[0, 0]], TH = [];
  const th = k => { for (let i = 1; i < RWD_CURL.length; i++) if (k <= RWD_CURL[i][0]) { const [a, p] = RWD_CURL[i - 1], [b, r] = RWD_CURL[i]; return p + (r - p) * (k - a) / (b - a); } return -124; }; for (let k = 0; k < n; k++) { let a = th((k + 0.5) / n); if (a < 0) a *= cu; a += (reWdN(k + sd, 21) - 0.5) * 9; TH.push(a * D2R); P.push([P[k][0] + Math.cos(a * D2R) * l, P[k][1] + Math.sin(a * D2R) * l]); }
  const cr = P[Math.min(n, Math.round(n * 0.62))], f0 = cr[0] + A * 0.04, hk = up * (1 - sk), X = f => e.x + D * (f - f0), T = e.T2 || (e.T2 = Array.from({ length: n * 2 }, (_, i) => reWdTone(clamp(e.x - D * (10 + ((i >> 1) % 7) * 21), 6, AW - 6), clamp(e.fy - 4 - (i & 1) * 20 - (i % 5) * 3, FLOOR_TOP + 8, AH - 12))));
  // inside it: dark, with the bed the tiles lay in along the top of the dark
  if (hk > 0.06) { const m = Math.min(n, Math.round(n * 0.7)), O = P.slice(0, m + 1).map(p => [X(p[0]), y0 - p[1] * hk]), c = O[m], base = [[c[0] - D * A * 0.16, lerp(c[1], y0, 0.2)], [c[0] - D * A * 0.36, lerp(c[1], y0, 0.52)], [c[0] - D * A * 0.3, lerp(c[1], y0, 0.84)], [c[0] - D * A * 0.12, y0 + 2]]; rePoly(q, [...O, ...base, [O[0][0], y0 + 2]], '#0c0816');
    const In = O.map((p, i) => { const a = TH[Math.min(i, n - 1)]; return [p[0] - D * -Math.sin(a) * 6.5, p[1] + Math.cos(a) * 6.5]; }); rePoly(q, [...O, ...In.reverse()], T[2][1]); for (let i = 0; i < 9; i++) { const h = k => reWdN(i + sd * 3, k), w = 2 + Math.round(3 * h(1)), x = Math.round(lerp(O[0][0], base[3][0], 0.12 + 0.86 * h(2))), y = Math.round(y0 - 1 - 4 * h(3)); q.fillStyle = T[i % n][1]; q.fillRect(x, y, w, 2); q.fillStyle = T[i % n][2]; q.fillRect(x, y, w, 1); } }
  const sl = (cx, cz, a, len, r, t2, fl) => { const c = Math.cos(a) * len * 0.47 * D, s = Math.sin(a) * len * 0.47, oy = -r * dz, ox = lx * r * dz, o2 = lx * dz * 0.94, d2 = dz * 0.94, p = [[cx - c + ox + o2, y0 + oy - d2, cz - s], [cx + c + ox + o2, y0 + oy - d2, cz + s], [cx + c + ox, y0 + oy, cz + s], [cx - c + ox, y0 + oy, cz - s]]; if (c < 0) { const w = p[0]; p[0] = p[1]; p[1] = w; const v = p[3]; p[3] = p[2]; p[2] = v; } reWdSlab(q, p.map(w => [w[0], w[1], Math.max(fl ? 0 : -1, w[2])]), fl ? 2 : 3, t2); };
  for (let r = 1; r >= 0; r--) {
    for (let k = 0; k < n; k++) { const h = v => reWdN(k * 3 + r * 11 + sd, v), tb = hold + (n - 1 - k) * 0.026 + 0.03 * h(5), t2 = T[k * 2 + r], cx = X((P[k][0] + P[k + 1][0]) / 2), z0 = (P[k][1] + P[k + 1][1]) / 2; if (k >= kb && dt > tb) continue; if (hk < 0.05) continue; sl(cx, z0 * hk, Math.atan2(Math.sin(TH[k]) * hk, Math.cos(TH[k])), l, r, t2); }
    for (let k = n - 1; k >= kb; k--) { const h = v => reWdN(k * 3 + r * 11 + sd, v), tb = hold + (n - 1 - k) * 0.026 + 0.03 * h(5), t2 = T[k * 2 + r]; if (dt <= tb) continue; const s = dt - tb, cx = X((P[k][0] + P[k + 1][0]) / 2), z0 = (P[k][1] + P[k + 1][1]) / 2, v0 = 20 + 46 * h(6), vx = D * (24 + 70 * h(7)), g = 430, tl = (v0 + Math.sqrt(v0 * v0 + 2 * g * z0)) / g, go = clamp((u - 0.8 - 0.1 * h(8)) / 0.1, 0, 1); if (go >= 1) continue; if (s < tl) sl(cx + vx * s, z0 + v0 * s - g * s * s / 2, TH[k] - (3 + 6 * h(9)) * s, l, r, t2); else { const b = s - tl, hop = b < 0.12 ? 4 * Math.sin(Math.PI * b / 0.12) : 0; sl(cx + vx * (tl + 0.12 * (1 - Math.exp(-b * 8))), hop, (h(10) - 0.5) * (hop ? 0.7 : 0.16), l * (1 - go), r, t2, 1); } }
  }
});
// THE WINDOWS' LIGHT, broken: every peal knocks more slivers of it out over the floor from under her feet, and shakes the ones that lie there. When it's over they go back to under their windows     { x, y, B: [peals], E: when they go home }
FX_FLOOR.add('reWdMosaic'); FX_KINDS.reWdMosaic = (q, e, u, dt, t) => {
  const B = e.B, n = B.length, N = 36 * Math.min(n, 3); if (!e.M) e.M = Array.from({ length: N }, (_, i) => { const h = k => reWdN(i + 3, k), b = Math.floor(i * n / N), a = (i * 0.618034 % 1 + 0.03 * h(1)) * TAU; return { b, hue: Math.floor(h(2) * 3), c: Math.cos(a), s: Math.sin(a), r: 20 + 26 * b + (46 + 22 * b) * h(3), L: 6 + 9 * h(4) + 2.5 * b, w: 2.6 + 3 * h(5), k: h(6) - 0.5, d: h(7), x: h(8) - 0.5, y: h(9) - 0.5 }; });
  for (const m of e.M) {
    const s = t - B[m.b]; if (s <= 0) continue; let r = m.r * easeOut(clamp(s / 0.34, 0, 1)), f = 0; for (let i = m.b; i < n; i++) { const w = t - B[i]; if (w <= 0) break; if (i > m.b) r += 9 * easeOut(clamp(w / 0.16, 0, 1)); f = Math.max(f, Math.exp(-w * 5)); }
    let X = e.x + m.c * r * 1.3, Y = e.y + 2 + m.s * r * 0.5, ax = Math.atan2(m.s, m.c * 1.3) + m.k * 0.6, L = m.L * clamp(s / 0.1, 0.3, 1); const g = smooth(clamp((t - e.E - 0.35 * m.d) / 0.75, 0, 1)); if (g >= 1) continue; if (g > 0) { if (Stage.field === 'abbey') { X = lerp(X, [168, 334, 508][m.hue] + m.x * 60, g); Y = lerp(Y, 238 + m.y * 26, g); } L *= 1 - 0.7 * g * g; } if (Y < FLOOR_TOP + 6 || Y > AH) continue;
    const G = RWD_GLASS[m.hue], c = Math.cos(ax), z = Math.sin(ax), W = m.w * (1 - 0.5 * g), p = (i, j) => [X + c * i - z * j, Y + (z * i + c * j) * 0.52], K = f > 0.45 ? 1 : 0, Q = m.d < 0.36 ? [p(-L, -W * 0.3), p(-L * 0.3, -W), p(L, W * 0.2), p(-L * 0.8, W)] : m.d < 0.7 ? [p(-L * 0.7, -W), p(L * 0.8, -W * 0.7), p(L, W * 0.1), p(-L * 0.4, W)] : [p(-L, 0), p(-L * 0.1, -W), p(L, 0), p(L * 0.2, W)]; rePoly(q, Q.map(v => [v[0], v[1] + 1.3]), G[0]); rePoly(q, Q, G[2 + K]); rePoly(q, [Q[0], Q[2], Q[3]], G[1 + K]); reWdLn(q, Q[1][0], Q[1][1], Q[2][0], Q[2][1], (x, y) => fxPx(q, x, y, G[4]));
  }
};
// bits of tile in the air        { x, y, n, w, up, sp, dir, s }
FX_KINDS.reWdChips = EnPaint.wrap((q, e, u, dt) => { const T = e.T || (e.T = reWdStone()), sd = e.seed || 1; for (let i = 0; i < e.n; i++) { const h = k => reWdN(i + sd * 9, k), vy = e.up * (0.4 + 0.8 * h(1)), vx = (e.dir || 0) * e.sp * (0.3 + h(2)) + (h(3) - 0.5) * e.sp, g = 340, tl = 2 * vy / g, s = Math.max(0, dt - 0.03 * h(4)), a = Math.min(s, tl), sk = s > tl ? (1 - Math.exp(-(s - tl) * 7)) / 9 : 0, x = Math.round(e.x + (h(5) - 0.5) * e.w + vx * (a + sk)), y = Math.round(e.y + (h(9) - 0.5) * 5 - Math.max(0, vy * a - g * a * a / 2)), W = Math.max(1, Math.round((e.s || 3) * (0.5 + 0.7 * h(6)) * (s < tl ? 0.4 + 0.6 * Math.abs(Math.cos(s * 14 + i)) : 1))), H = s < tl ? Math.max(1, Math.round((e.s || 3) * 0.7 * (0.4 + 0.6 * Math.abs(Math.sin(s * 11 + i))))) : 1; if (h(7) < bxFade(u, 0.62)) continue; const c = h(8); q.fillStyle = T[0]; q.fillRect(x, y + 1, W + 1, H); q.fillStyle = c > 0.8 ? '#8c2c38' : c > 0.4 ? T[3] : T[2]; q.fillRect(x, y - H + 1, W, H); if (H > 1) { q.fillStyle = c > 0.8 ? '#cc5c60' : T[4]; q.fillRect(x, y - H + 1, W, 1); } } });

// ---------------------------------------------------------------- what stays on the floor
const reWdFl = (k, f) => { FX_FLOOR.add(k); FX_KINDS[k] = f; }, reWdLn = (q, x0, y0, x1, y1, f) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) f(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), i / n); };
// tiles that didn't lie down straight again       { x, y, w, h, n }
reWdFl('reWdCrook', (q, e, u, dt) => {
  if (!e.C) { const a = reWdUV(e.x, e.y), C = [], T = RWD_T, m = Math.ceil(e.w / T); for (let j = Math.floor(a[1] / T) - 2; j <= a[1] / T + 2; j++) for (let i = Math.floor(a[0] / T) - m; i <= a[0] / T + m; i++) { const c = reWdXY((i + 0.5) * T, (j + 0.5) * T), dx = (c[0] - e.x) / (e.w / 2 + 6), dy = (c[1] - e.y) / (e.h + 6), d = Math.hypot(dx, dy); if (d < 1 && j >= 0) C.push(reWdCell(i, j, { d: d + reWdN(i + j * 5, 14) * 0.5 })); } C.sort((x, y) => x.d - y.d).length = Math.min(C.length, e.n); C.sort((x, y) => x.j - y.j || x.i - y.i); e.C = C; }
  for (const c of e.C) { const s = dt - 0.05 * c.r[0], k = s < 0 ? 0 : 1 - smooth(clamp((dt - e.life + 0.4 + c.r[2] * 0.9) / 0.22, 0, 1)); if (k < 0.05) continue; const h = 9 * Math.max(0, Math.sin(Math.PI * clamp(s / 0.22, 0, 1))); reWdHole(q, c, k); reWdLift(q, c, h + 1.4 * k, c.r[3] - 0.5, c.r[4] - 0.5, (9 + h) * k, 2 * k, 6 * k); }
});
// where the lip of the great bell went in: one curved cut, and what it pushed up along it      { x, y, R }
reWdFl('reWdBite', (q, e, u) => { const T = e.T || (e.T = reWdStone()), go = bxFade(u, 0.72); for (let i = 0; i <= 44; i++) { const a = (14 + i * 3.5) * D2R, x = Math.round(e.x + Math.cos(a) * e.R), y = Math.round(e.y + Math.sin(a) * e.R * 0.34), th = i > 8 && i < 36 ? 2 : 1; if (reWdN(i, 2) < go) continue; q.fillStyle = T[0]; q.fillRect(x, y - th + 1, 1, th + 1); q.fillStyle = reWdN(i >> 1, 5) > 0.3 ? T[4] : T[3]; q.fillRect(x, y + 2, 1, 1); if (i % 9 === 4) reWdLn(q, x, y + 1, x + Math.cos(a) * (6 + 5 * reWdN(i, 7)), y + 3 + 3 * reWdN(i, 8), (p, r) => fxPx(q, p, r, T[0])); } });
// three ripples left standing in the dust, on the side away from the bell. Open at both ends      { x, y, dir, R }
reWdFl('reWdRip', (q, e, u, dt) => { const T = e.T || (e.T = RE_G()), go = bxFade(u, 0.6), D = e.dir || 1, n = Math.max(3, Math.round(e.R / 4.5)), ln = clamp((320 - e.x) / 320, -1, 1) * 1.5; for (let i = 0; i < n; i++) { const h = k => reWdN(i + (e.seed || 1) * 3, k); if (dt < i * 0.02 || h(5) < go) continue; const f = i / (n - 1), x = e.x + D * (f * 1.5 - 0.5) * e.R + (h(1) - 0.5) * 3, L = 2.5 + 4.5 * Math.sin(Math.PI * (0.15 + 0.7 * f)) * (0.7 + 0.5 * h(2)), y = e.y + 2 + (h(3) - 0.5) * 3; for (let k = 0; k <= L; k++) { const X = Math.round(x + ln * k), Y = Math.round(y - k + L * 0.4); fxPx(q, X, Y, T[0]); fxPx(q, X + 1, Y, T[1]); if (k < L - 1) fxPx(q, X - 1, Y, T[3]); } } });
// where the pendulum went by, a finger off the floor: the dust gone from a long bent strip and the tiles rubbed bright      { x, y, w, dir, bow }
reWdFl('reWdPol', (q, e, u, dt) => { const T = e.T || (e.T = reWdStone()), k = clamp(dt / 0.14, 0, 1), go = bxFade(u, 0.55), D = e.dir || 1; for (let i = 0; i <= e.w; i++) { const f = i / e.w; if (f > k) break; const x = Math.round(e.x - D * e.w * 0.5 + D * i), y = e.y - (e.bow || 5) * 4 * (f - 0.5) * (f - 0.5) * 1, w = Math.round(4 * Math.sin(Math.PI * f) + 0.5); for (let j = 0; j <= w; j++) { if (reWdN(i, j) < 0.2 + go * 0.9) continue; fxPx(q, x, Math.round(y + j - w / 2), j === 0 ? T[1] : j === w ? T[4] : reWdN(i >> 2, j) > 0.55 ? T[3] : T[2]); } } });
// the lanterns on their strings, set swinging: the light of each goes short and long, none of them together      { B: [times], k }
reWdFl('reWdLamps', (q, e, u, dt, t) => { if (Stage.field !== 'abbey') return; const L = FIELDS.abbey.lamps || []; for (let i = 0; i < L.length; i += 2) { let k = 0; for (const b of e.B) { const s = t - b; if (s > 0) k = Math.max(k, Math.exp(-s * 2.2)); } if (k < 0.08) continue; const o = L[i], w = Math.sin(t * (9 + 5 * reWdN(i, 1)) + i), h = Math.round((1.5 + w) * k * 2 * (e.k || 1)); if (h > 0) { q.fillStyle = e.bad ? '#7c4a1c' : '#d08a30'; q.fillRect(Math.round(o.x + w * k * 1.5), o.y + 2, 1, h); } } });
// his bell in the air behind him: what a heavy thing leaves is dark, with one lit edge on the outside        { v, T, len }
FX_KINDS.reWdWake = EnPaint.wrap((q, e, u, dt, t) => {
  const v = e.v, a = e.a, A = v.art, P0 = v.p; if (!a || !P0 || View.F.act !== a) return; const K = actionKeys(a), td = View.dispTime(a, t), T = e.T, N = 10, st = (e.len || 0.1) / N, g = v.flip ? -1 : 1, R = [], out = clamp((e.life - dt) / 0.08, 0, 1);
  for (let i = 0; i <= N; i++) { const p = poseAt(K, A.poses, A.rest, td - i * st); if (((p.fl || 0) > 0.5) !== !!v.flip) break; let L; if (e.lip) { const b = reWdQRig(p)[e.lip], n = { x: -b.u.y * RWD_HW, y: b.u.x * RWD_HW }; L = [{ x: b.mouth.x + n.x, y: b.mouth.y + n.y }, { x: b.mouth.x - n.x, y: b.mouth.y - n.y }]; } else { const G = reWdTRig(p); L = [G.lipA, G.lipB]; } const y0 = v.y + (v.lift || 0) + (P0.jy || 0) - (p.jy || 0); R.push([v.x + g * L[0].x, y0 + L[0].y, v.x + g * L[1].x, y0 + L[1].y]); }
  // streaks off the rim: long ones at its two edges, short ones between, each darker the further back
  const S = e.lip ? [[0, 1, 1], [0.1, 0.7, 0], [0.28, 0.45, 0], [0.5, 0.8, 0], [0.7, 0.4, 0], [0.88, 0.75, 0], [1, 1, 1]] : Array.from({ length: 17 }, (_, i) => [i / 16, i % 16 ? 0.35 + 0.6 * reWdN(i, 5) : 0.9, i % 16 ? 0 : 1]);
  for (const [z, ln, ed] of S) for (let i = 0; i + 1 < R.length; i++) { const f = i / N / ln; if (f >= out) break; const B = R[i], C = R[i + 1], x0 = lerp(B[0], B[2], z), y0 = lerp(B[1], B[3], z), x1 = lerp(C[0], C[2], z), y1 = lerp(C[1], C[3], z), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); if (n < 1 || n > 40) continue; for (let m = 0; m < n; m++) { const x = Math.round(lerp(x0, x1, m / n)), y = Math.round(lerp(y0, y1, m / n)); if (f > (e.lip ? 0.5 : 0.22) && ((x + y) & 1)) continue; const c = clamp(Math.round((ed ? 4.2 : 3) - 3.4 * f), 1, T.length - 2); fxPx(q, x, y, T[c]); if (ed && f < 0.4) fxPx(q, x, y + 1, T[Math.max(0, c - 2)]); } }
});

// ---------------------------------------------------------------- their rule, on their bodies: no rings, no stars
FX_KINDS.bw2Air = () => {}; FX_KINDS.bw2Flash = () => {}; FX_KINDS.bw2Floor = () => {}; FX_KINDS.bw2Dome = () => {}; FX_KINDS.bw2Tune = () => {};
// a word undone, or a note gone sour: what was round them falls off as flakes
FX_KINDS.bwClose = FX_KINDS.bwUndo = (q, e, u, dt) => { const T = e.T || RWD_GOLD; for (let i = 0; i < 9; i++) { const h = k => reWdN(i + (e.seed || 1), k), s = dt - 0.05 * h(1); if (s < 0 || h(2) < bxFade(u, 0.5)) continue; const x = Math.round(e.x + (h(3) - 0.5) * 22 + Math.sin(s * 9 + i) * 2), y = Math.round(e.y - 10 + h(4) * 14 + s * (22 + 24 * h(5))); q.fillStyle = T[Math.min(T.length - 1, 2)]; q.fillRect(x, y, 2, 1); q.fillStyle = T[1]; q.fillRect(x, y + 1, 1, 1); } };
// the little bell over the one who's in tune
function reWdSign(q, x, y, t, k) { const w = Math.round(Math.sin(t * 6) * 1.4), T = RWD_GOLD, R = [[0, 1], [1, 2], [2, 2], [3, 3], [4, 3], [5, 4]]; q.globalAlpha = Math.round(k * 4) / 4; x = Math.round(x); y = Math.round(y); for (const [j, r] of R) { q.fillStyle = T[0]; q.fillRect(x - r - 1 + (j > 3 ? w * 0.5 | 0 : 0), y + j, r * 2 + 3, 1); q.fillStyle = T[2]; q.fillRect(x - r + (j > 3 ? w * 0.5 | 0 : 0), y + j, r * 2 + 1, 1); q.fillStyle = T[4]; q.fillRect(x - r + 1 + (j > 3 ? w * 0.5 | 0 : 0), y + j, Math.max(1, r), 1); } q.fillStyle = T[0]; q.fillRect(x - 1, y - 2, 3, 2); q.fillStyle = T[3]; q.fillRect(x, y - 2, 1, 1); q.fillRect(x + w, y + 7, 1, 1); q.globalAlpha = 1; }

// ================================================================ how they stand, how they're hit, where they go
const reWdTo = (p, P, k) => { for (const c in P) if (c !== 'fl' && c !== 'adv' && typeof P[c] === 'number' && typeof p[c] === 'number') p[c] = lerp(p[c], P[c], k); };
const reWdFor = (v, k, on, t, up, dn) => { const c = v.rwOn || (v.rwOn = {}), o = c[k] || (c[k] = { on: false, t: -9 }); if (o.on !== !!on) { o.on = !!on; o.t = t; } const f = clamp((t - o.t) / (on ? up : dn), 0, 1); return on ? f : 1 - f; };
const reWdMate = (V, kind) => { const u = V.F && V.F.units.find(q => q.side === 'enemy' && q.kind === kind && !q.down); return u ? V.of(u) : null; };
{
  const T = ART.bwtall, Q = ART.bwquick, sign = (v, t, on) => { v.rwK = reWdFor(v, 'k', on, t, 0.3, 0.3); };
  // HIM: the bell stands on the floor and he has a hand on its chain. He breathes; every so often he takes its weight, an inch, and lets it down again
  T.idle = (p, t, id, c) => {
    const q = Math.floor(t * 12) / 12 + id * 2.3, b = Math.sin(q * 1.5), W = (t + id * 3.3) % 12.4; p.lean += 0.16 * b; p.drop += b > 0.25 ? 0 : 0.7; p.rHy += b > 0.25 ? 0 : -0.5; p.tip += 2 * Math.sin(q * 0.5);
    if (W > 3 && W < 5.6) { const k = castBump(W, 3, 5.6, 0.7, 0.35); p.lean -= 2 * k; p.hp -= 1.4 * k; p.drop += 2 * k; p.bup += 3.4 * k; p.rHy -= 3 * k; p.lHy -= 3 * k; p.tip += 8 * k; p.bsw = p.ba + 20 * k * Math.sin((W - 3) * 5); } else if (W > 8 && W < 10.2) { const k = castBump(W, 8, 10.2, 0.4, 0.5); p.tip -= 16 * k; p.lean -= 0.8 * k; }
    if (c.aimed) { p.lean -= 1.2; p.hp -= 1.5; p.drop += 2.4; p.ff += 2; p.fb -= 2; p.tip += 6; }
  };
  T.hurt = (h, p) => ({ lean: p.lean - 1.6, tip: p.tip - 10, drop: p.drop + 1, hs: p.hs + 1.6 });
  // HER: one bell hangs, the other stands ready against her shoulder. Her weight goes from foot to foot, and one heel keeps the time
  Q.idle = (p, t, id, c) => {
    const q = Math.floor(t * 14) / 14 + id * 1.7, sh = Math.sin(q * 1.1), W = (t + id * 2.1) % 9.8, bt = Math.abs(Math.sin(q * 3.3)); p.hp += 1.1 * sh; p.lean -= 0.3 * sh; p.fby += bt > 0.8 ? 1.6 : 0; p.wa += 5 * Math.sin(q * 1.1 + 0.8); p.wb += 2 * sh; p.drop += Math.sin(q * 2.2) > 0.3 ? 0.6 : 0;
    if (W > 2 && W < 3.8) { const k = castBump(W, 2, 3.8, 0.25, 0.4), w = Math.sin((W - 2.2) * 7) * Math.exp(-(W - 2) * 0.9); p.rHx += 3 * k; p.rHy -= 6 * k; p.wa += 34 * w * k; p.tip += 12 * k; p.hp += k; } else if (W > 6 && W < 7.6) { const k = castBump(W, 6, 7.6, 0.2, 0.3); p.tip -= 20 * k; p.lean -= 0.8 * k; p.wb -= 10 * k; }
    if (c.aimed) { p.drop += 3; p.lean += 1.2; p.ff += 1.5; p.fb -= 2; p.rHy -= 4; p.wa -= 40; p.tip += 4; }
  };
  Q.hurt = (h, p) => ({ lean: p.lean - 1.8, tip: p.tip - 12, drop: p.drop + 1, wa: p.wa - 24, wb: p.wb + 24, hs: p.hs + 2 });
  for (const A of [T, Q]) A.hitFx = (v, t, dir, k, c) => { Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.4, n: 3, speed: 54, t0: t, tones: ['#c4bcd0', '#5c6078', '#22242e'] }); };
  T.state = (v, p, t, a) => {
    const V = View, u = v.u, mv = a && a.actor === u && !u.down ? a : null, s = mv ? V.dispTime(mv, t) : 0; sign(v, t, u.tune);
    if (mv && mv.id === 'bw2Pend' && mv.blows.length) {          // from one of them to the next, and he shuffles after the bell
      const B = mv.blows, dr = V.dirOf(u), at = b => { const g = b.tgt || mv.target; return [g.x - dr * (V.strikeReach(mv) - 8 + (V.artOf(g).front || 0)), g.y]; }; let O = at(B[0]), st = 0; for (let i = 1; i < B.length; i++) { const A = B[i - 1].L - mv.t0 + 0.12, Z = B[i].L - mv.t0 - 0.14, k = smooth(clamp((s - A) / (Z - A), 0, 1)), N = at(B[i]); O = [lerp(O[0], N[0], k), lerp(O[1], N[1], k)]; if (k > 0 && k < 1) st = k; }
      v.x = Math.round(lerp(u.x, O[0], p.adv || 0)); v.y = Math.round(lerp(u.y, O[1], p.adv || 0)); if (st) { p.ffy = (p.ffy || 0) + 3.4 * Math.max(0, Math.sin(st * TAU)); p.fby = (p.fby || 0) + 3.4 * Math.max(0, -Math.sin(st * TAU)); }
    }
    if (mv && mv.id === 'bwPeal' && mv.blows.length) { const E = mv.blows[mv.blows.length - 1].L - mv.t0, k = smooth(clamp((s - 0.55) / 1.1, 0, 1)) * (1 - smooth(clamp((s - E - 0.75) / 0.6, 0, 1))), X = Stage.field === 'abbey' ? clamp(502, u.x - 44, u.x + 10) : u.x - 18; v.x = Math.round(lerp(u.x, X, k)); if (s > E + 0.75) { p.go = Math.max(p.go || 0, 4 * k * (1 - k)); } }
    if (mv && mv.id === 'bw2Shelt') { const m = reWdMate(V, 'bwquick'), E = mv.blows[0] ? mv.blows[0].L - mv.t0 : 2, k = smooth(clamp((s - 0.36) / 0.62, 0, 1)) * (1 - smooth(clamp((s - E - 0.34) / 0.44, 0, 1))); if (m) { v.x = Math.round(lerp(u.x, m.u.x + 16, k)); v.y = Math.round(lerp(u.y, m.u.y + 1, k)); } }
    const G = reWdTRig(p); v.rwB = { x: v.x + (v.flip ? -1 : 1) * G.bell.x, y: v.y + (v.lift || 0) + G.bell.y };
  };
  Q.state = (v, p, t, a) => {
    const V = View, F = V.F, A = F && F.act, u = v.u; sign(v, t, u.tune); v.rwD = reWdFor(v, 'd', u.shelter, t, 0.4, 0.4);
    if (!a && A && !u.down && A.actor.kind === 'bwtall' && !(typeof fxHelpless === 'function' && fxHelpless(u))) { const s = V.dispTime(A, t), w = V.of(A.actor);
      if (A.move.pair === 'bwquick' && A.move.partner) { const K = A.move.partner.map(k => ({ t: k[0], pose: k[1], in: k[2], ease: k[3] })), B = A.blows, E = B.length ? B[B.length - 1].L - A.t0 : 4; Object.assign(p, poseAt(K, BWQ_POSES, 'qidle', Math.min(s, E + 0.3))); const bk = smooth(clamp((s - E - 0.45) / 0.8, 0, 1)); if (bk > 0) { reWdTo(p, BWQ_POSES.qidle, bk); p.fl = 1; if (bk < 1) { p.go = Math.sin(Math.PI * bk); p.gait = s * 6; } } const pk = (p.pk || 0) * (1 - bk); if (p.go && bk === 0) p.gait = s * 9; v.x = Math.round(lerp(u.x, w.x - 41, pk)); v.y = Math.round(lerp(u.y, w.y + 2, pk)); v.lift = -(p.jy || 0); v.flip = (p.fl || 0) > 0.5; }
      if (A.id === 'bw2Shelt') { const E = A.blows[0] ? A.blows[0].L - A.t0 : 2; reWdTo(p, BWQ_POSES.rqUn, smooth(clamp((s - 0.72) / 0.36, 0, 1)) * (1 - smooth(clamp((s - E - 0.5) / 0.4, 0, 1)))); } }
  };
  reHurt('bwtall', BWT_POSES, 'rhT1', 'rhT2', ['lean', 'hp', 'drop', 'tip', 'ff', 'fb', 'ffy', 'rHx', 'rHy', 'lHx', 'lHy'], { hold: 0.2, out: 0.4, also: (v, p, q, k) => { p.bup = (p.bup || 0) + 5 * castBump(q, 0.02, 0.4, 0.06, 0.2) * k; } });
  reHurt('bwquick', BWQ_POSES, 'rhQ1', 'rhQ2', ['lean', 'hp', 'drop', 'tip', 'ff', 'fb', 'ffy', 'rHx', 'rHy', 'lHx', 'lHy', 'wa', 'wb', 'sk'], { hold: 0.18, out: 0.34, also: (v, p, q, k) => { v.x -= Math.round(View.dirOf(v.u) * 7 * k * easeOut(clamp(q / 0.1, 0, 1)) * (1 - smooth(clamp((q - 0.3) / 0.5, 0, 1)))); } });
  const gl = h => (v, t, out) => { if ((v.rwK || 0) > 0.05 && !v.u.down) out.push({ x: v.x, y: v.y - h, r: 24, col: [255, 214, 140], a: 0.13 * v.rwK * (0.8 + 0.2 * Math.sin(t * 6)) }); }; T.glowOf = gl(62); Q.glowOf = gl(48);
  T.drawOver = (q, v, t) => { if ((v.rwK || 0) > 0.12 && !v.u.down && v.p) reWdSign(q, v.x - 1, v.y + (v.lift || 0) - 74, t, v.rwK); }; Q.drawOver = (q, v, t) => { if ((v.rwK || 0) > 0.12 && !v.u.down && v.p) reWdSign(q, v.x - 2, v.y + (v.lift || 0) - 61, t + 0.4, v.rwK); };
  // while his bell is over her: its shadow stands behind her, solid enough to be a wall, one edge of it lit
  Q.drawBack = (q, v, t) => { const A = v.rwD || 0; if (A < 0.05 || v.u.down) return; const W = 25, L = 50, x0 = Math.round(v.x), y0 = Math.round(v.y - L - 2); for (let y = 0; y <= L + 3; y++) for (let x = -W; x <= W; x++) { const c = reWdBellAt(y / L, x / W, 0.06, 0, -0.75, 1); if (c < 0) continue; const e = reWdBellAt(y / L, (x - 1.4) / W, 0.06, 0, -0.75, 1) < 0, r = reWdBellAt(y / L, (x + 1.4) / W, 0.06, 0, -0.75, 1) < 0, lip = y / L > 0.93; if (!e && !lip && ((x + y) & 1) && c > 0) continue; if (reWdN(x + 60, y) > A) continue; fxPx(q, x0 + x, y0 + y, e ? RWD_BZ[5] : r ? RWD_BZ[1] : lip ? RWD_BZ[x < -W * 0.2 ? 4 : 2] : RWD_BZ[c > 3 ? 2 : c > 1 ? 1 : 0]); } };
}
if (typeof View !== 'undefined') { const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments), v = e && e.unit && (e.type === 'bwShelter' || e.type === 'bwDetune') && this.of(e.unit); if (v) { if (e.type === 'bwShelter') { const w = e.by && this.of(e.by); Fx.kind('reWdSwell', { x: v.x, y: v.y, fy: v.y + 1, R: 26, A: 8, hw: 1.5, dur: 0.14, tf: 0.24, rest: 0.3, dir: this.dirOf(v.u), floor: true, t0: e.t, life: 3, seed: 3 }); if (w) Fx.kind('reWdPleat', { x: w.x, y: w.y, fy: w.y + 1, R: 22, hi: 1.4, dir: this.dirOf(v.u), T: RE_G(), t0: e.t + 0.06, life: 0.6, seed: 5, hitBehind: w.u }); } else Fx.kind('bwClose', { x: v.x, y: v.y - (v.u.kind === 'bwtall' ? 58 : 44), T: RWD_GOLD, t0: e.t, life: 0.7, seed: 7 }); } return r; }; }

// ================================================================ what a hit leaves standing behind whoever it was for
{
  const reWdK = o => o.last || o.n < 2 || (o.b.def.wt || 0) > 9 ? 1 : 0.7, an = (o, d) => (o.dir > 0 ? d : 180 - d), SO = ['#100e10', '#352e26', '#655a40', '#988652', '#dccb8c'];
  FOE_SHAPES.bw2Ring = (V, o) => { const i = Math.min(2, o.i); o.put('reWdPleat', { R: [44, 50, 38][i], hi: [1.4, 1.6, 1.9][i], y: 'floor', life: 0.68, T: reWdDust() }); };
  FOE_SHAPES.bwPatter = (V, o) => { if (o.last) { o.put('reWdPane', { R: 25, y: 'floor', life: 1.15 }); return; } const i = o.i % 4; o.put('reWdShard', { R: [44, 47, 50, 54][i], an: an(o, [-7, 13, -50, -66][i]), hue: [0, 1, 2, 0][i], dy: [2, -2, -6, -10][i], life: 0.6 }); };
  FOE_SHAPES.bw2Wrong = (V, o) => o.put('reWdCross', { R: 31 / reWdK(o), hi: 2.1, y: 'floor', life: 0.64, T: ['#1b1618', '#40382f', '#6b6048', '#968660', '#cfc092'] });
  FOE_SHAPES.bw2Last = (V, o) => { const f = o.n > 1 ? o.i / (o.n - 1) : 1; o.put('reWdScreen', { R: (28 + 10 * f) / (o.last ? 1 : 0.7), hi: 1.45 + 0.35 * f, y: 'floor', life: 0.72 + 0.1 * f }); };
  FOE_SHAPES.bwToll = (V, o) => o.put('reWdGreat', { R: 37, y: 'floor', life: 0.82, T: RWD_BZ, hitBehind: o.a.actor, hb2: (o.b && o.b.tgt) || o.a.target, hbT: 0.6 });
  FOE_SHAPES.bw2Pend = (V, o) => { const w = o.i % 2 ? -1 : 1, i = Math.min(3, o.i), k = reWdK(o); o.put('reWdSwell', { R: [46, 50, 56, 60][i] / k, A: [19, 23, 27, 30][i], hw: 1.4, dur: 0.17, tf: 0.26, dir: V.dirOf(o.a.actor) * w, y: 'floor', life: 0.8, hitBehind: o.a.actor, hb2: (o.b && o.b.tgt) || o.a.target, hbT: 0.19 }); };
  FOE_SHAPES.bwPeal = (V, o) => { const k = o.b.def.pealBeat, l = reWdK(o); if (k == null) { o.put('reWdSwell', { R: 36, A: 11, hw: 1.3, dur: 0.12, tf: 0.24, y: 'floor', life: 0.7 }); return; } o.put('reWdBreak', { R: [43, 54, 66, 70][Math.min(3, k)] / l, hold: 0.22 + 0.04 * k, tl: 16 + k, y: 'floor', life: 1.05 + 0.08 * k }); };
  FOE_SHAPES.bw2Shelt = (V, o) => o.put('reWdBreak', { R: 25, tl: 13, hold: 0.16, y: 'floor', life: 0.85 });
}
reQuietSnd('bw2Ring', 'bwPatter', 'bw2Wrong', 'bw2Last', 'bwToll', 'bw2Pend', 'bwPeal', 'bw2Shelt');

// ================================================================ the moves
{
  const NEW = new Set(['bw2Ring', 'bwPatter', 'bw2Wrong', 'bw2Last', 'bwToll', 'bw2Pend', 'bwPeal', 'bw2Shelt']);
  const mine = old => function (V, a, t, due, dir) {
    if (!NEW.has(a.id) || a.move.fp) return old && old.call(this, V, a, t, due, dir); for (const b of a.blows) if (!b.tgt) b.tgt = a.target;
    const K = reDo(V, a, t, due, dir), { av, T0 } = K, B = a.blows, u = a.actor, id = a.id; if (!av || !B.length) return; const S = V.strikeAt(a), E = B[B.length - 1].L, STN = a.rwS || (a.rwS = reWdStone()), snd = (k, T, n, o) => K.once('s' + k, T, () => K.play(n, T, o)), fl = (k, T, kind, o) => K.once(k, T, () => Fx.kind(kind, Object.assign({ t0: T, life: 5, floor: true, seed: (Math.round(T * 61) % 89) + 2 }, o)));
    const wake = (k, T, len = 0.3, o = {}) => K.once('w' + k, T, () => Fx.kind('reWdWake', Object.assign({ v: av, a, x: av.x, y: av.y - 20, T: RWD_BZ, t0: T, life: len }, o))), lands = (i, amp, name, more, o) => K.hit(i, (b, x, y, out) => { K.play(name, b.L, out ? -1 : o == null ? i : o); if (out) return; K.jolt('j' + i, b.L, amp, { dir }); if (more) more(b, (b.tgt || a.target).x, (b.tgt || a.target).y); });
    const lean = B2 => { if (FX_KINDS.reSuLean && Stage.field === 'abbey') K.once('lean', T0 + 0.4, T => Fx.kind('reSuLean', { x: 320, y: 160, B: B2, t0: T, life: E - T + 0.5 })); }, lamps = (L, k, bad) => fl('lamps', T0 + 0.3, 'reWdLamps', { x: 320, y: 120, B: L, k, bad, life: E - T0 + 1.4 }), both = (k, T, len = 0.24) => { wake(k + 'n', T, len, { T: RWD_HBZ, len: 0.09, lip: 'bN' }); wake(k + 'f', T, len, { T: RWD_HBZ, len: 0.09, lip: 'bF' }); };

    const run = (i, b, h, glass) => K.once('ru' + i, b.L - 0.24, T => { const g = b.tgt || a.target; Fx.kind('reWdRun', { x0: u.x + dir * 20, y0: u.y + 1, x: g.x - dir * 6, y: g.y + 1, h, dur: 0.24, glass, T: glass ? null : ['#100e10', '#352e26', '#655a40', '#988652', '#dccb8c'], t0: T, life: 0.36, seed: i + 1 }); });
    if (id === 'bw2Ring') {
      snd('go', T0 + 0.16, 'reWdSkirtS', 0); K.dust('gd', T0 + 0.22, u.x, u.y, 12); lean(B.map(b => [b.L, S.x]));
      B.forEach((b, i) => { const X = a.target.x, Y = a.target.y, sd = i === 1 ? -dir : dir; snd('wh' + i, b.L - 0.1, 'reWdWhipS', i); both(i, b.L - 0.12); lands(i, 2 + 1.3 * i, 'reWdHandS', () => fl('rip' + i, b.L, 'reWdRip', { x: X, y: Y + 1, dir: sd, R: 27 + 6 * i, life: 4.4 })); snd('dm' + i, b.L + (i === 2 ? 0.46 : 0.2), 'reWdDampS'); });
      fl('pr', T0 + 0.6, 'rePrints', { P: Array.from({ length: 13 }, (_, i) => { const f = i / 12, w = -0.2 + f * TAU, L0 = B[0].L, T = L0 + 0.1 + f * ((B[2] || B[B.length - 1]).L - L0 - 0.2); return [T, a.target.x - dir * Math.cos(w) * (22 + 4), a.target.y - Math.sin(w) * 11, 2]; }), life: 5.5 }); snd('sk', B[0].L + 0.3, 'reWdSkirtS', 1); if (B[2]) { snd('sp', B[2].L - 0.2, 'reWdSkirtS', 2); K.dust('sd', B[2].L, S.x, S.y, 20); }
    }
    if (id === 'bwPatter') {
      snd('go', T0 + 0.16, 'reWdSkirtS', 0); K.dust('gd', T0 + 0.22, u.x, u.y, 12); B.forEach((b, i) => { const l = i === B.length - 1; snd('wh' + i, b.L - 0.09, 'reWdWhipS', l ? 3 : i); if (l || i !== 1 && i !== 3) wake(i + 'n', b.L - 0.12, 0.24, { T: RWD_HBZ, len: 0.09, lip: 'bN' }); if (l || i === 1 || i === 3) wake(i + 'f', b.L - 0.12, 0.24, { T: RWD_HBZ, len: 0.09, lip: 'bF' }); lands(i, l ? 6 : 1.6 + 0.6 * i, l ? 'reWdClapS' : 'reWdGlassS'); });
      if (B[2]) { snd('sp', B[2].L - 0.4, 'reWdSkirtS', 2); fl('hl', B[2].L - 0.36, 'reWdRip', { x: S.x, y: S.y + 1, dir: -dir, R: 13, life: 4 }); } const J = B[B.length - 1].L; if (B.length > 3) { K.dust('jd', J - 0.28, S.x, S.y, 16); snd('ju', J - 0.28, 'reWdSkirtS', 1); K.dust('ld', J + 0.17, S.x, S.y, 20); snd('la', J + 0.17, 'bwStep'); }
    }
    if (id === 'bw2Wrong') { snd('up', T0 + 0.5, 'reWdTouchS'); B.forEach((b, i) => { run(i, b, 7, 0); snd('gr' + i, b.L - 0.2, 'reWdGrindS', i); lands(i, 1.5, 'reWdSagS', (h, x, y) => fl('rp' + i, h.L, 'reWdRip', { x, y: y + 1, dir, R: 22, life: 3, T: ['#100e10', '#352e26', '#655a40', '#84744a', '#84744a'] })); }); lamps(B.map(b => b.L - 0.1), 1.4, 1); snd('pt', E + 0.7, 'reWdDampS'); }
    if (id === 'bw2Last') {
      snd('br', T0 + 0.14, 'reWdSkirtS', 0); snd('dn', T0 + 0.8, 'reWdSkirtS', 1); lean(B.map(b => [b.L, 640 - (b.tgt || a.target).x])); lamps(B.map(b => b.L), 1.6);
      B.forEach((b, i) => { run(i, b, 9 + i, 1); snd('wh' + i, b.L - 0.14, 'reWdWhipS', 2 + i * 0.5); both(i, b.L - 0.13, 0.3); K.once('pl' + i, b.L, T => K.play('reWdPealS', T, i)); lands(i, 3.4 + 1.6 * i, 'reWdScreenS', (h, x, y) => fl('cs' + i, h.L + 0.05, 'reWdCast', { x, y: y + 1, R: 30 + 5 * i, D: dir, life: 1.0, seed: i })); K.dust('ds' + i, b.L + 0.01, u.x, u.y, 14 + 4 * i); }); fl('mo', B[0].L, 'reWdMosaic', { x: u.x + dir * 2, y: u.y, B: B.map(b => b.L), E: E + 0.9, life: E - B[0].L + 2.2 }); snd('en', E + 0.6, 'reWdSetS', 1); K.dust('ed', E + 0.6, u.x + dir * 10, u.y, 16); snd('b1', E + 0.84, 'reWdBreathS'); snd('b2', E + 1.28, 'reWdBreathS');
    }
    if (id === 'bwToll') {
      const L = B[0].L, X = S.x + dir * 28; snd('ch', T0 + 0.18, 'reWdChainS'); snd('hv', T0 + 0.34, 'reWdHeaveS', 0); K.dust('ld', T0 + 0.5, u.x + dir * 20, u.y, 14); snd('p1', T0 + 1.5, 'reWdWhumS', 0); snd('p2', T0 + 1.76, 'reWdWhumS', 1); snd('p3', T0 + 2.02, 'reWdWhumS', 1); snd('up', T0 + 2.32, 'reWdHeaveS', 1); snd('p4', T0 + 2.3, 'reWdWhumS', 2); snd('dn', L - 0.14, 'reWdWhumS', 3); wake(0, T0 + 1.48, 0.5); wake(1, T0 + 2.1, 0.5); wake(2, L - 0.14, 0.24, { len: 0.13 });
      if (t > L - 0.14 && t < L + 0.75) av.ord = { t, y: a.target.y - 1 }; lean([[L, X]]); lamps([L], 1.3); lands(0, 9, 'reWdTollS'); K.once('bt', L, T => { if (Settings.motion !== 'reduced') V.shake = { t0: T, amp: 6, dir }; K.play('reWdBiteS', T); Fx.kind('reWdChips', { x: X, y: S.y + 2, n: 15, w: 26, up: 110, sp: 60, dir, s: 3, t0: T, life: 1.5, seed: 4 }); }); fl('bi', L, 'reWdBite', { x: X + dir * 2, y: S.y - 1, R: 14, life: 7 }); fl('ck', L, 'reWdCrook', { x: a.target.x + dir * 4, y: S.y + 1, w: 74, h: 13, n: 4, life: 7 }); fl('bw', L, 'reWdSwell', { x: X + dir * 20, y: S.y - 10, x0: X - dir * 14, y0: S.y, x1: X + dir * 58, y1: S.y, A: 15, hw: 1.5, dur: 0.13, tr: 0.04, tf: 0.3, rest: 0.2, dir, life: 5 }); K.dust('bd', L, X, S.y + 1, 18); snd('dr', L + 0.66, 'reWdDragS'); K.furrow('df', L + 0.66, reTrack(L + 0.66, L + 0.92, X, S.x + dir * 14, S.y + 2, 3, 5)); snd('st', L + 1.7, 'reWdSetS', 0); K.dust('sd', L + 1.7, u.x + dir * 21, u.y, 14);
    }
    if (id === 'bw2Pend') {
      snd('ch', T0 + 0.16, 'reWdChainS'); snd('hv', T0 + 0.3, 'reWdHeaveS', 0); snd('c2', T0 + 1.3, 'reWdChainS'); snd('p0', T0 + 1.5, 'reWdWhumS', 0); snd('p1', T0 + 1.76, 'reWdWhumS', 1); wake('0', T0 + 1.5, 0.5);
      B.forEach((b, i) => { const g = b.tgt || a.target, w = i % 2 ? -dir : dir; if (t > b.L - 0.3 && t < b.L + 0.3) av.ord = { t, y: g.y - 1 }; snd('w' + i, b.L - 0.15, 'reWdWhumS', 2 + i * 0.4); wake('b' + i, b.L - 0.16, 0.42, { len: 0.13 }); lands(i, 3 + 1.5 * i, 'reWdPendS'); fl('po' + i, b.L - 0.06, 'reWdPol', { x: g.x + dir * 2, y: g.y + 3, w: 78 + 8 * i, dir: w, bow: 5, life: 6 }); K.once('cp' + i, b.L, T => Fx.kind('reWdChips', { x: g.x, y: g.y + 2, n: 4 + 2 * i, w: 40, up: 46, sp: 60, dir: w, s: 2, t0: T, life: 1.1, seed: 6 + i })); if (i) snd('sh' + i, b.L - 0.45, 'bwStep'); }); snd('dr', E + 0.5, 'reWdChainS'); snd('st', E + 1.7, 'reWdSetS', 0); K.dust('sd', E + 1.7, u.x + dir * 21, u.y, 14);
    }
    if (id === 'bwPeal') {
      const P = B.filter(b => b.def.pealBeat != null), R = B.filter(b => b.def.pealBeat == null), sl = P.map(b => b.L - 0.2); snd('ch', T0 + 0.12, 'reWdChainS'); snd('hv', T0 + 0.26, 'reWdHeaveS', 0); [0.64, 0.98, 1.22, 1.46].forEach((s, i) => snd('w' + i, T0 + s, 'reWdWhumS', i * 0.6)); wake('t', T0 + 0.6, 1.4, { len: 0.12 }); snd('hu', T0 + 1.72, 'reWdHeaveS', 1); snd('hc', T0 + 1.98, 'reWdChainS'); snd('rn', T0 + 2.0, 'reWdSkirtS', 0); lean(P.map(b => [b.L, av.x])); lamps(R.map(b => b.L).concat(sl), 1.8);
      fl('tr', T0 + 1.0, 'reWdRip', { x: av.x, y: u.y + 1, dir, R: 17, life: 5 });
      R.forEach((b, i) => { K.once('rg' + i, b.L - 0.15, T => { K.play('reWdPealS', T, i); K.play('reWdStruckS', T, i); const g = b.tgt || a.target, X = av.x + dir * 10, D = Math.abs(X - g.x) - 22; Fx.sparks({ x: av.x + dir * 20, y: av.y - 38, dx: dir, dy: -0.5, n: 7, speed: 90, t0: T, tones: RWD_HBZ.slice(2, 6) }); if (D > 30) Fx.kind('reWdSwell', { x: (X + g.x) / 2, y: (u.y + g.y) / 2 - 10, x0: X + dir * 8, y0: u.y, x1: g.x - dir * 16, y1: g.y, A: 9 + 2 * i, hw: 1.15, dur: 0.15, tr: 0.04, tf: 0.2, rest: 0.25, dir, floor: true, t0: T, life: 4, seed: 21 + i }); }); snd('rs' + i, b.L - 0.24, 'reWdWhipS', 1 + i); lands(i, 2.5, 'reWdTilesS', null, 0); });
      P.forEach((b, i) => { const X = av.x + dir * 21, T = sl[i], g = b.tgt || a.target, D = Math.abs(X - g.x) - 26, last = i === P.length - 1; snd('hv' + i, b.L - 0.47, i ? 'reWdDragS' : 'reWdHeaveS', 1); snd('dw' + i, T - 0.12, 'reWdWhumS', 3); wake('d' + i, T - 0.13, 0.22, { len: 0.12 }); K.once('sl' + i, T, () => { if (Settings.motion !== 'reduced') V.shake = { t0: T, amp: 5 + 1.6 * i, dir, len: 0.5 }; K.play('reWdSlamS', T, i); Fx.kind('reWdChips', { x: X, y: u.y + 2, n: 12 + 3 * i, w: 30, up: 110 + 16 * i, sp: 70, dir, s: 3, t0: T, life: 1.5, seed: 5 + i }); if (D > 30) Fx.kind('reWdSwell', { x: (X + g.x) / 2, y: (u.y + g.y) / 2 - 10, x0: X - dir * 4, y0: u.y, x1: g.x + dir * 4, y1: g.y, A: 19 + 5 * i, hw: 1.95 + 0.35 * i, dur: 0.2, tr: 0.055, tf: 0.36, grow: 1, rest: 0.45, dir, floor: true, t0: T, life: 5.5 - i * 0.5, seed: 9 + i }); });
        fl('bi' + i, T, 'reWdBite', { x: X, y: u.y - 1, R: 13 + i, life: 7 }); K.dust('sd' + i, T, X, u.y + 1, 18 + 2 * i); lands(R.length + i, 4 + 1.5 * i, 'reWdTilesS', null, 1 + i); if (last) lamps; }); snd('ds', E + 0.9, 'reWdDragS'); snd('st', E + 1.5, 'reWdSetS', 0);
    }
    if (id === 'bw2Shelt') { const L = B[0].L, X = av.x + dir * 16; snd('ch', T0 + 0.1, 'reWdChainS'); snd('hv', T0 + 0.24, 'reWdHeaveS', 0); snd('up', T0 + 0.86, 'reWdHeaveS', 1); snd('hg', T0 + 1.36, 'reWdChainS'); snd('kn', L - 0.22, 'reWdWhipS', 0); K.once('kk', L - 0.12, T => { K.play('reWdKnockS', T); const g = B[0].tgt || a.target, D = Math.abs(X - g.x) - 24; if (D > 30) Fx.kind('reWdSwell', { x: (X + g.x) / 2, y: (av.y + g.y) / 2 - 10, x0: X, y0: av.y, x1: g.x - dir * 14, y1: g.y, A: 11, hw: 1.3, dur: 0.12, tr: 0.04, tf: 0.24, rest: 0.25, dir, floor: true, t0: T, life: 4, seed: 4 }); }); lands(0, 3, 'reWdTilesS', null, 0); snd('st', E + 0.9, 'reWdSetS', 0); }
  };
  for (const A of [ART.bwtall, ART.bwquick]) A.actFx = mine(A.actFx);
}
const reWdSpan = (V, a) => { const hs = V.F.units.filter(q => q.side === 'hero' && !q.down).map(q => q.x), v = V.of(a.actor); return [Math.min(v.x, ...hs), Math.max(v.x, ...hs)]; };
{
  const c0 = ART.bwtall.cineCam, c1 = ART.bwquick.cineCam;
  ART.bwtall.cineCam = function (V, a, t, c) { if (a.id === 'bwPeal') { const [lo, hi] = reWdSpan(V, a), q = a.blows.find(b => b.def.pealBeat === 0), up = q && t < q.L - 0.3; return sfkFrame(V, a, t, c, lo - 34, hi + 40, { from: 0.3, z: 1.6, up: up ? 66 : 50, y: FIGHT_Y, ease: 3, min: 1, stay: 0.7 }); } if (a.id === 'bwToll' || a.id === 'bw2Pend') { const [lo, hi] = reWdSpan(V, a); return sfkFrame(V, a, t, c, lo - 46, Math.max(hi + 34, a.target.x + 150), { from: 0.9, z: 1.75, up: a.id === 'bwToll' ? 54 : 44, y: FIGHT_Y, ease: 3, min: 1.1, stay: 0.5 }); } return NEWcam(c0, a) ? c0.call(this, V, a, t, c) : null; };
  function NEWcam(f, a) { return f && !/^bw2|^bwPatter|^bwPeal|^bwToll/.test(a.id); }
  ART.bwquick.cineCam = function (V, a, t, c) { if (a.id === 'bw2Last') { const [lo, hi] = reWdSpan(V, a); return sfkFrame(V, a, t, c, lo - 34, hi + 34, { from: 0.4, z: 1.6, up: 52, y: FIGHT_Y, ease: 3, min: 1, stay: 0.8 }); } return NEWcam(c1, a) ? c1.call(this, V, a, t, c) : null; };
  const dk = (id, A, h = 0.45) => (V, a, t) => { const L = a.blows[a.blows.length - 1]; return a.id === id && L ? A * smooth(clamp((t - a.t0 - 0.5) / 0.9, 0, 1)) * (1 - smooth(clamp((t - L.L - h) / 0.7, 0, 1))) : 0; }; ART.bwtall.cineDark = dk('bwPeal', 0.36); ART.bwquick.cineDark = dk('bw2Last', 0.54, 1.1);
  Object.assign(ART.bwtall, { wide: 50, camTall: 96 }); Object.assign(ART.bwquick, { wide: 38, camTall: 74 });
}

// ================================================================ coming in, and going down
{
  const at = (v, dx, dy = 0) => ({ x: v.u.x + dx, y: v.u.y + dy }), dust = (x, y, R, t) => Fx.kind('gaSkirt', { x, y, R, t0: t, life: 0.75, T: RE_G(), seed: 5, dir: 0 });
  Object.assign(ARRIVE.bwtall, { keys: [[0, 'raT1', 0], [0.88, 'raT1', 0], [1.04, 'raT2', 0.16, 'out'], [1.3, 'rtHome', 0.26], [1.46, 'rtDown', 0.16, 'in'], [1.6, 'rtDown', 0.14], [1.85, 'idle', 0.25]], cues: [[0.02, () => Sfx.play('reWdChainS')], [0.96, () => Sfx.play('reWdWhumS', 0, 0)], [1.46, (V, v, t) => { const c = at(v, -21, 1); Sfx.play('reWdSetS', 0, 0); dust(c.x, c.y, 20, t); Fx.kind('reWdCrook', { x: c.x, y: c.y + 1, w: 34, h: 6, n: 3, t0: t, life: 5, floor: true, seed: 3 }); Fx.kind('reWdChips', { x: c.x, y: c.y, n: 6, w: 22, up: 60, sp: 40, dir: 0, s: 2, t0: t, life: 1, seed: 2 }); V.shake = { t0: t, amp: 2.5 }; }]] });
  Object.assign(ARRIVE.bwquick, { keys: [[0, 'raQ1', 0], [0.7, 'raQ1', 0], [0.84, 'raQ2', 0.14, 'out'], [0.96, 'raQ2', 0.12], [1.08, 'raQ3', 0.12, 'in'], [1.2, 'raQ3', 0.12], [1.55, 'qidle', 0.35]], cues: [[0.05, () => Sfx.play('reWdSkirtS', 0, 0)], [0.8, (V, v, t) => { Sfx.play('bwStep'); const c = at(v, 2, 1); dust(c.x, c.y, 16, t); }], [1.08, (V, v, t) => { Sfx.play('reWdHandS', 0, 1); }], [1.3, () => Sfx.play('reWdDampS')]] });
  Object.assign(FALL.bwtall, { keys: [[0, 'rfT1', 0], [0.26, 'rfT1', 0.26], [0.62, 'rfT2', 0.36, 'in'], [0.8, 'rfT2', 0.18], [1.4, 'rfT3', 0.6]], cues: [[0.62, (V, v, t) => { const c = at(v, -20, 1); Sfx.play('reWdSetS', 0, 0); dust(c.x, c.y, 24, t); Fx.kind('reWdCrook', { x: c.x, y: c.y + 1, w: 40, h: 7, n: 4, t0: t, life: 5, floor: true, seed: 6 }); V.shake = { t0: t, amp: 3 }; }], [1.0, () => Sfx.play('reWdChainS')]] });
  Object.assign(FALL.bwquick, { keys: [[0, 'rfQ1', 0], [0.2, 'rfQ1', 0.2], [0.56, 'rfQ2', 0.36, 'in'], [0.7, 'rfQ2', 0.14], [1.2, 'rfQ3', 0.5]], cues: [[0.56, (V, v, t) => { Sfx.play('thud'); const c = at(v, 0, 1); dust(c.x, c.y, 16, t); }], [1.1, () => Sfx.play('reWdSetS', 0, 1)]] });
}

// ================================================================ what they sound like. arg: which hit of the move; -1: it went past
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  reWdChainS(S, t) { [0, 0.045, 0.085, 0.15, 0.19].forEach((d, i) => { S.ring(t + d, { f: 1500 + 260 * ((i * 3) % 5), dur: 0.09, gain: 0.022, parts: [1, 1.9, 3.3], vary: 0.05 }); S.burst(t + d, { dur: 0.014, f: 3600, q: 3, gain: 0.05 }); }); },
  reWdHeaveS(S, t, k = 0) { S.scrape(t, { dur: 0.24, f0: 300, f1: 190, q: 1.2, gain: 0.09, flutter: 14, peak: 0.6 }); S.noise(t + 0.02, 0.3, { filter: 'lowpass', f0: 420, f1: 180, gain: 0.08 + 0.03 * k, attack: 0.1 }); S.tone(t, 0.3, { type: 'triangle', f0: 74 + 14 * k, f1: 96 + 20 * k, gain: 0.07, attack: 0.1 }); },
  reWdWhumS(S, t, k = 0) { const g = 0.6 + 0.16 * k; S.noise(t, 0.34, { filter: 'lowpass', f0: 260, f1: 620 + 120 * k, q: 0.8, gain: 0.17 * g, attack: 0.14 }); S.swish(t, { dur: 0.3, f0: 180, fp: 560 + 130 * k, f1: 200, q: 1.2, gain: 0.13 * g, peak: 0.6 }); S.tone(t + 0.02, 0.4, { type: 'sine', f0: 147, f1: 146, gain: 0.022 * g, attack: 0.12 }); },
  reWdSetS(S, t, k = 0) { if (k) { for (const d of [0, 0.05]) S.ring(t + d, { f: 1046 * (d ? 1.12 : 1), dur: 0.16, gain: 0.05, parts: [1, 2.4, 3.9] }); S.thump(t, { f0: 180, f1: 90, dur: 0.08, gain: 0.16 }); return; } S.thump(t, { f0: 92, f1: 40, dur: 0.24, gain: 0.36 }); S.burst(t, { dur: 0.05, f: 700, q: 1.2, gain: 0.2 }); S.ring(t, { f: 147, dur: 0.9, gain: 0.06, parts: [1, 2.0, 2.4, 3.0, 4.1] }); S.debris(t + 0.03, 4, 0.12, 900, 2600, 0.05); },
  reWdDragS(S, t) { S.scrape(t, { dur: 0.36, f0: 240, f1: 420, q: 1.5, gain: 0.14, flutter: 30, peak: 0.7 }); S.ring(t + 0.05, { f: 155, dur: 0.5, gain: 0.025, parts: [1, 2.4, 3.1] }); },
  // the great bell, into somebody and into the floor
  reWdTollS(S, t, k = 0) { if (k < 0) { S.ring(t, { f: 98, dur: 1.6, gain: 0.05, parts: [1, 2.0, 2.4, 3.0] }); return; } S.thump(t, { f0: 130, f1: 38, dur: 0.34, gain: 0.5 }); S.burst(t, { dur: 0.05, f: 1300, q: 0.9, gain: 0.3 }); S.ring(t, { f: 98, dur: 2.8, gain: 0.15, parts: [1, 2.0, 2.4, 3.0, 4.07, 5.4] }); S.tone(t, 2.2, { type: 'sine', f0: 49, f1: 48.6, gain: 0.12, attack: 0.004 }); S.ring(t + 0.01, { f: 588, dur: 0.6, gain: 0.03, parts: [1, 1.51, 2.3] }); },
  reWdBiteS(S, t) { S.burst(t, { dur: 0.09, f: 420, f1: 160, type: 'lowpass', gain: 0.34 }); S.debris(t + 0.02, 9, 0.3, 700, 2800, 0.09); S.scrape(t + 0.03, { dur: 0.2, f0: 500, f1: 260, q: 1.4, gain: 0.1, flutter: 26 }); },
  reWdPendS(S, t, k = 0) { if (k < 0) return S.ring(t, { f: 131, dur: 0.7, gain: 0.03, parts: [1, 2.4] }); S.thump(t, { f0: 150 - 10 * k, f1: 48, dur: 0.22, gain: 0.4 + 0.04 * k }); S.burst(t, { dur: 0.035, f: 900, q: 1, gain: 0.26 }); S.ring(t, { f: [131, 117, 98, 87][Math.min(3, k)], dur: 1.1 + 0.3 * k, gain: 0.1, parts: [1, 2.0, 2.4, 3.02, 4.1] }); S.debris(t + 0.05, 5, 0.24, 1000, 2600, 0.06); },
  reWdSlamS(S, t, k = 0) { S.thump(t, { f0: 96, f1: 30, dur: 0.4, gain: 0.48 }); S.burst(t, { dur: 0.08, f: 520, f1: 180, type: 'lowpass', gain: 0.3 }); S.ring(t, { f: [98, 87, 73, 65, 58][Math.min(4, k)], dur: 2.4 + 0.3 * k, gain: 0.13, parts: [1, 2.0, 2.4, 3.0, 4.07, 5.2] }); S.debris(t + 0.03, 12, 0.24, 600, 2400, 0.08); },
  reWdTilesS(S, t, k = 0) { if (k < 0) k = 0; const n = 7 + 3 * k; for (let i = 0; i < n; i++) { const d = i * 0.016 + Math.random() * 0.012; S.burst(t + d, { dur: 0.022, f: 900 + 1500 * Math.random(), q: 4, gain: 0.15 }); S.tone(t + d, 0.05, { type: 'triangle', f0: 420 + 300 * Math.random(), f1: 330, gain: 0.05, attack: 0.002 }); } S.thump(t, { f0: 140, f1: 52, dur: 0.18, gain: 0.3 + 0.05 * k }); S.debris(t + 0.5, 6 + 2 * k, 0.3, 700, 2200, 0.06); },
  reWdKnockS(S, t) { S.thump(t, { f0: 200, f1: 110, dur: 0.09, gain: 0.26 }); S.ring(t, { f: 196, dur: 1.5, gain: 0.12, parts: [1, 2.0, 2.41, 3.0, 4.2] }); },
  reWdStruckS(S, t, k = 0) { S.ring(t, { f: k ? 131 : 147, dur: 1.5, gain: 0.09, parts: [1, 2.0, 2.4, 3.0] }); S.burst(t, { dur: 0.02, f: 3000, q: 1.4, gain: 0.2 }); },
  // her two
  reWdSkirtS(S, t, k = 0) { S.swish(t, { dur: 0.2 + 0.05 * k, f0: 360, fp: 1100 + 200 * k, f1: 420, q: 0.9, gain: 0.09 + 0.02 * k, peak: 0.5 }); S.noise(t, 0.16, { filter: 'lowpass', f0: 700, f1: 300, gain: 0.05, attack: 0.03 }); },
  reWdWhipS(S, t, k = 0) { S.swish(t, { dur: 0.12, f0: 700, fp: 2500 + 260 * k, f1: 900, q: 1.7, gain: 0.16 + 0.02 * k, peak: 0.75 }); },
  reWdHandS(S, t, k = 0) { if (k < 0) return S.ring(t, { f: 1318, dur: 0.3, gain: 0.03, parts: [1, 2.4] }); const f = [784, 880, 659][k % 3]; S.thump(t, { f0: 210, f1: 80, dur: 0.12, gain: 0.3 }); S.burst(t, { dur: 0.018, f: 4200, q: 1.2, gain: 0.2 }); S.ring(t, { f, dur: k === 2 ? 0.8 : 0.34, gain: 0.11, parts: [1, 2.0, 2.41, 3.9, 5.4] }); S.ring(t, { f: f * 1.5, dur: 0.2, gain: 0.04, parts: [1, 2.4] }); S.noise(t + 0.01, 0.34, { filter: 'bandpass', f0: 1500, f1: 500, q: 0.7, gain: 0.12, attack: 0.02 }); },
  reWdDampS(S, t) { S.burst(t, { dur: 0.05, f: 380, q: 1, gain: 0.13 }); S.ring(t, { f: 740, dur: 0.05, gain: 0.03, parts: [1, 2.4] }); },
  reWdGlassS(S, t, k = 0) { if (k < 0) return S.ring(t, { f: 1760, dur: 0.24, gain: 0.03, parts: [1, 2.4] }); const f = [988, 1175, 1318, 1568][k % 4]; S.thump(t, { f0: 230, f1: 90, dur: 0.1, gain: 0.28 }); S.burst(t, { dur: 0.016, f: 5200, q: 1, gain: 0.2 }); S.ring(t, { f, dur: 0.34, gain: 0.09, parts: [1, 2.0, 2.41, 3.9] }); [0.02, 0.05, 0.09].forEach((d, i) => S.ring(t + d, { f: 2700 + 700 * i, dur: 0.14, gain: 0.02, parts: [1, 1.7, 2.9] })); },
  reWdClapS(S, t, k = 0) { if (k < 0) return S.ring(t, { f: 1175, dur: 0.5, gain: 0.05, parts: [1, 2.4] }); S.thump(t, { f0: 190, f1: 52, dur: 0.2, gain: 0.42 }); S.burst(t, { dur: 0.03, f: 3800, q: 0.8, gain: 0.32 }); for (const f of [784, 988]) S.ring(t, { f, dur: 0.9, gain: 0.085, parts: [1, 2.0, 2.41, 3.9] }); for (let i = 0; i < 12; i++) S.ring(t + 0.07 + 0.03 * i + 0.02 * Math.random(), { f: 2100 + 2600 * Math.random(), dur: 0.12, gain: 0.02, parts: [1, 1.6, 2.7] }); S.debris(t + 0.08, 9, 0.4, 3000, 7000, 0.07); },
  reWdTouchS(S, t) { S.ring(t, { f: 740, dur: 0.16, gain: 0.05, parts: [1, 2.41, 3.9] }); S.burst(t, { dur: 0.012, f: 4000, q: 2, gain: 0.1 }); },
  reWdGrindS(S, t, k = 0) { S.scrape(t, { dur: 0.3, f0: 1250 - 90 * k, f1: 760, q: 4, gain: 0.12, flutter: 38, peak: 0.5 }); const f = 622 * Math.pow(0.944, k); S.ring(t + 0.12, { f, dur: 0.8, gain: 0.06, parts: [1, 2.04, 2.55], bend: 0.94 }); S.ring(t + 0.12, { f: f * 1.067, dur: 0.8, gain: 0.06, parts: [1, 2.1, 2.62], bend: 0.92 }); },
  reWdSagS(S, t, k = 0) { if (k < 0) return; S.thump(t, { f0: 160, f1: 70, dur: 0.14, gain: 0.24 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 900, f1: 260, q: 0.8, gain: 0.13, attack: 0.02 }); },
  reWdPealS(S, t, k = 0) { const f = 523 * [1, 1.122, 1.26, 1.335, 1.498][Math.min(4, k)]; for (const [m, d] of [[1, 0], [1.5, 0.012]]) S.ring(t + d, { f: f * m, dur: 1.2 + 0.2 * k, gain: 0.075 + 0.006 * k, parts: [1, 2.0, 2.41, 3.0, 4.2] }); S.burst(t, { dur: 0.02, f: 4600, q: 1, gain: 0.18 }); },
  reWdScreenS(S, t, k = 0) { if (k < 0) return; S.thump(t, { f0: 170, f1: 50, dur: 0.22, gain: 0.34 + 0.03 * k }); S.burst(t, { dur: 0.03, f: 2400, q: 0.9, gain: 0.2 }); for (let i = 0; i < 4; i++) { S.ring(t + 0.028 * i, { f: 1300 + 330 * i + 90 * k, dur: 0.26, gain: 0.032, parts: [1, 1.7, 2.9] }); S.burst(t + 0.028 * i, { dur: 0.014, f: 1500, q: 3, gain: 0.1 }); } },
  reWdBreathS(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 900, f1: 600, q: 0.8, gain: 0.05, attack: 0.14 }); },
});
