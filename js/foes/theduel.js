'use strict';
// THE DUEL (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). The two of them: how they stand, how they're painted, and what hangs off them. Names of its own start with tdu.
//
// The enemy itself draws nothing. Both of them are things that stand among everybody else (View.props), each in its own place: tduEach, once a picture. What they're doing comes out of the plan of the move (theduel-moves.js), or out of how they come and how they go (theduel-fx.js).
// They're the same height the other way round: one's tall, straight and careful, in a white coat with black inside. The other one's broad and loose, in a black coat with white inside. One set of poses for both, and a few that are only his.
// Hair, coats and sashes aren't posed. They're strings of points with weight (tduRope) in the wind of this hill, which blows to the left, and they drag behind whoever's running.
const TDU_RIG = { w: { sw: 7.6, sy: -10, ua: 17.4, fa: 17, th: 25, ca: 24.6, hw: 3, nk: -13.4, hd: -8.4 }, b: { sw: 9.6, sy: -10, ua: 17, fa: 16.6, th: 23.4, ca: 23.4, hw: 3.4, nk: -13, hd: -8 } };
// how far up the hilt the blade starts, and how long it is
const TDU_BLADE = { w: [10.6, 78], b: [11, 82] };
const TDU_WH = { coat: a5R(['#343c74', '#5c68a0', '#8c9ccc', '#bccbe8', '#e8f0ff', '#ffffff']), coatF: a5R(['#20285c', '#3c467c', '#6474a8', '#8c9cc8', '#b8c8e8']), lin: a5R(['#010208', '#060816', '#0e1224', '#1c2238', '#343c58']), leg: a5R(['#2c346c', '#505c94', '#7c8cc0', '#acbce0', '#dce6fc']), hair: a5R(['#3c4680', '#6c78b0', '#a4b0dc', '#dce4fa', '#ffffff']), skin: a5R(['#4c4468', '#8c7c98', '#c4b0bc', '#ecdcd8', '#fffaf0']), boot: a5R(['#1c2454', '#3c4880', '#6c7cb0', '#a4b4dc', '#dce8ff']), hilt: a5R(['#020308', '#0a0c18', '#1c2038', '#40486c']), gd: a5R(['#5c5c84', '#9c9cbc', '#dcdcec', '#ffffff']), face: a5Pal({ a: '#584c74', s: '#948aac', S: '#d4c4cc', T: '#fff4ec', b: '#5c64a0', k: '#10122c', i: '#8cc0ff', w: '#ffffff', q: '#b8a0b4' }) };
const TDU_BL = { coat: a5R(['#010106', '#05060e', '#0c0e1a', '#181b2c', '#2c3046', '#565c78']), coatF: a5R(['#010105', '#04050b', '#090b14', '#121522', '#202436']), lin: a5R(['#7c84a4', '#b0b8cc', '#dce2ee', '#ffffff', '#ffffff']), hair: a5R(['#010105', '#05060c', '#0c0e18', '#181c2a', '#30364a']), skin: a5R(['#2c1a1c', '#6c4840', '#a87c68', '#dcb49c', '#fff0dc']), boot: a5R(['#010105', '#06070e', '#10131e', '#22273a', '#4c546c']), gd: a5R(['#2c2c3c', '#5c5c74', '#a4a4b8', '#f0f0f8']), face: a5Pal({ a: '#6c4844', s: '#8c625a', S: '#bc9080', T: '#f4d4c0', b: '#100a0e', k: '#301c20', i: '#14121c', w: '#ffffff', q: '#a07068' }) };

// ================================================================ HOW THEY STAND
// hx hy hips, cx cy cl chest and its lean, ff ffu fb fbu the feet, rx ry the middle of the hilt, sa which way the blade points (degrees, 0 ahead, 90 down), two both hands on it (or the far one's at lx ly), zb it's behind them, via which way round the blade goes to get here (1 down past the front, -1 up),
// rn legs that run (off how far they've come), eye 0 calm 1 hard 2 shut 3 wide, bk looking back over the shoulder
const TDU_PO = { w: {}, b: {} };
{
  const Z = { ffu: 0, fbu: 0, tip: 0, lx: 0, ly: 0, er: 1, el: 1, two: 1, zb: 0, via: 0, rn: 0, eye: 1, bk: 0, tf: 0, tb: 8, wl: 0 }, W = (n, o, base) => { TDU_PO.w[n] = Object.assign({}, Z, base ? TDU_PO.w[base] : null, base ? { via: 0 } : null, o); };
  W('id', { hx: -2, hy: -48.5, cx: 0, cy: -70.5, cl: 3, ff: 15, fb: -16, tip: -1, rx: 20, ry: -59, sa: -22 }); W('i2', { hx: -3, hy: -45, cx: 1, cy: -66.5, cl: 9, ff: 18, fb: -20, tip: -3, rx: 17, ry: -46, sa: 20 }); W('gd', { hx: -5, hy: -46, cx: -4, cy: -68, cl: -2, ff: 16, fb: -19, tip: 0, rx: 13, ry: -66, sa: -58 });
  W('rd', { hx: -8, hy: -35, cx: 5, cy: -53, cl: 32, ff: 24, fb: -36, tip: -12, rx: -8, ry: -42, sa: 172, two: 0, lx: 27, ly: -44 }); W('rA', { hx: -4, hy: -40, cx: 9, cy: -58, cl: 36, ff: 24, fb: -26, tip: -16, rx: -13, ry: -47, sa: 176, two: 0, lx: 28, ly: -56, rn: 1 }); W('rB', { rx: -8, ry: -45, sa: 170, lx: 14, ly: -46 }, 'rA');
  W('cr', { hx: -4, hy: -30, cx: 8, cy: -47, cl: 40, ff: 13, fb: -17, tip: -14, rx: -9, ry: -33, sa: 166, two: 0, lx: 21, ly: -34 }); W('jA', { hx: 0, hy: -52, cx: 7, cy: -73, cl: 20, ff: 9, ffu: 22, fb: -20, fbu: 4, tip: -8, rx: -8, ry: -56, sa: 150, two: 0, lx: 27, ly: -86, tf: 30, tb: 70 }); W('jB', { hx: -4, hy: -48, cx: 0, cy: -69, cl: -10, ff: 14, ffu: 27, fb: -13, fbu: 25, tip: 4, rx: 1, ry: -101, sa: -128, tf: 34, tb: 60 });
  W('jC', { hx: -15, hy: -60, cx: 6, cy: -66, cl: 56, ff: 3, ffu: 31, fb: -56, fbu: 44, tip: 10, rx: 32, ry: -56, sa: 51, via: 1, el: -1, tf: 50, tb: 108 }); W('jD', { hx: -6, hy: -49, cx: -3, cy: -69, cl: -20, ff: 17, ffu: 31, fb: -11, fbu: 31, tip: 10, rx: -7, ry: -99, sa: -158, tf: 34, tb: 60 }); W('ld', { hx: -10, hy: -28, cx: 8, cy: -43, cl: 50, ff: 18, fb: -34, tip: -6, rx: 31, ry: -30, sa: 33, via: 1 });
  W('ln', { hx: -4, hy: -30, cx: 4, cy: -48.5, cl: 26, ff: 17, fb: -21, tip: -10, rx: 16, ry: -36, sa: 14, two: 0, lx: -20, ly: -56 }); W('s0', { hx: -6, hy: -30, cx: -4, cy: -48, cl: 4, ff: 22, fb: -27, tip: -2, rx: -15, ry: -38, sa: 188 }); W('s1', { hx: 3, hy: -27, cx: 10, cy: -43, cl: 40, ff: 31, fb: -34, tip: -16, rx: 34, ry: -29, sa: 3, via: -1 }); W('s2', { hx: 3, hy: -31, cx: 6, cy: -49, cl: 10, ff: 31, fb: -33, tip: -4, rx: 20, ry: -60, sa: -72, via: -1 });
  W('cL', { hx: -5, hy: -38, cx: 0, cy: -57, cl: 18, ff: 22, fb: -27, tip: -8, rx: -8, ry: -42, sa: 162 }); W('cU', { hx: 2, hy: -38, cx: 9, cy: -56, cl: 34, ff: 27, fb: -31, tip: -12, rx: 33, ry: -45, sa: 11, via: -1 }); W('cV', { hx: 0, hy: -46, cx: 0, cy: -68, cl: -6, ff: 24, fb: -25, tip: 2, rx: 6, ry: -100, sa: -122, via: -1 }); W('cD', { hx: 4, hy: -37, cx: 12, cy: -55, cl: 38, ff: 30, fb: -31, tip: -12, rx: 37, ry: -44, sa: 20, via: 1 }); W('pU', { hx: -5, hy: -40, cx: -3, cy: -61, cl: -4, ff: 22, fb: -29, tip: -14, rx: 15, ry: -92, sa: -10 }); W('cE', { hx: 3, hy: -33, cx: 11, cy: -50, cl: 44, ff: 30, fb: -33, tip: -14, rx: 30, ry: -31, sa: 19, via: 0 });
  W('fA', { hx: 4, hy: -32, cx: 16, cy: -45, cl: 50, ff: 38, fb: -43, fbu: 4, tip: -26, rx: 43, ry: -34, sa: 6, via: -1, tb: 40 }); W('fB', { hx: 5, hy: -32, cx: 14, cy: -47, cl: 38, ff: 35, fb: -42, tip: -14, rx: -8, ry: -50, sa: 188, two: 0, lx: 32, ly: -42, via: 1, tb: 30 }); W('zn', { hx: -3, hy: -26, cx: 7, cy: -42, cl: 40, ff: 28, fb: -42, tip: -18, rx: -14, ry: -47, sa: 201, two: 0, lx: 27, ly: -12, via: 1, tb: 20 }); W('fk', { hx: -1, hy: -46, cx: 0, cy: -68, cl: 3, ff: 14, fb: -16, tip: 0, rx: 21, ry: -47, sa: 29, two: 0, lx: -15, ly: -52 });
  W('lA', { hx: -9, hy: -42, cx: -3, cy: -63, cl: 12, ff: 13, fb: -37, tip: -8, rx: 19, ry: -73, sa: -27, via: 0 }); W('lB', { hx: -4, hy: -35, cx: 5, cy: -55, cl: 28, ff: 18, fb: -43, tip: -8, rx: 25, ry: -62, sa: -10 }); W('lC', { hx: 1, hy: -31, cx: 11, cy: -49, cl: 44, ff: 22, fb: -41, tip: -8, rx: 36, ry: -44, sa: 24, via: 1 }); W('lD', { hx: 1, hy: -31, cx: 10, cy: -48, cl: 44, ff: 22, fb: -41, tip: -10, rx: 29, ry: -29, sa: 17, via: 1 });
  W('rc', { hx: -6, hy: -44, cx: -13, cy: -64, cl: -24, ff: 18, fb: -25, tip: -14, rx: -25, ry: -88, sa: -154, two: 0, lx: 14, ly: -84, eye: 3 }); W('hu', { hx: -4, hy: -40, cx: 2, cy: -58, cl: 40, ff: 16, fb: -21, tip: 16, rx: 16, ry: -36, sa: 23, two: 0, lx: 6, ly: -44, eye: 2 }); W('kn', { hx: -7, hy: -24, cx: 4, cy: -43.5, cl: 26, ff: 17, fb: -41, tip: 18, rx: 14, ry: -52, sa: 35, eye: 2, tb: 60 });
  W('lo', { hx: 0, hy: -50, cx: 0, cy: -73, cl: 0, ff: 6, fb: -7, tip: 0, rx: -9, ry: -46, sa: 149, two: 0, lx: 8, ly: -46, eye: 0 }); W('bw', { hx: -7, hy: -49, cx: 8, cy: -65, cl: 48, ff: 5, fb: -7, tip: 26, rx: -6, ry: -43, sa: 151, two: 0, lx: 15, ly: -38, eye: 2 }); W('lb', { hx: 0, hy: -48, cx: -1, cy: -71, cl: -4, ff: 13, fb: -13, tip: -4, rx: -11, ry: -47, sa: 151, bk: 1 }, 'lo'); TDU_PO.w.lb.eye = 1; W('wk', { cx: 2, cl: 6, ff: 8, fb: -8, tip: 0, wl: 1, rn: 1 }, 'lo'); W('sl', { hx: 3, hy: -17, cx: -13, cy: -28, cl: -58, ff: 38, fb: -30, tip: 14, rx: 10, ry: -40, sa: -5, tb: 60 });
  // the black one's the same, lower and wider. These are his own: he hides the blade behind him, and he carries it on his shoulder
  for (const n in TDU_PO.w) { const w = TDU_PO.w[n]; TDU_PO.b[n] = Object.assign({}, w, { hy: w.hy + 2.4, cy: w.cy + 3, ry: w.ry + 3, ly: w.ly + 3, ff: w.ff * 1.1, fb: w.fb * 1.1, rx: w.rx * 0.97 }); }
  const B = (n, o) => Object.assign(TDU_PO.b[n], o);
  B('id', { hx: -3, hy: -41, cx: 2, cy: -61.5, cl: 7, ff: 22, fb: -23, tip: -5, rx: 1, ry: -44, sa: 157, eye: 3 }); B('i2', { hx: -3, hy: -43, cx: -1, cy: -64, cl: 2, ff: 21, fb: -21, tip: 0, rx: 9, ry: -57, sa: -136, zb: 1, eye: 3 }); B('gd', { hx: -4, hy: -42, cx: -2, cy: -63, cl: 1, ff: 21, fb: -23, tip: -2, rx: 10, ry: -55, sa: -140, zb: 1, eye: 3 });
  B('jC', { hx: -15, hy: -60, cx: 6, cy: -65, cl: 58, ff: 3, ffu: 31, fb: -60, fbu: 46, tip: 12, rx: 37, ry: -55, sa: 54, eye: 3 }); B('jB', { eye: 3 }); B('jD', { eye: 3 }); B('ld', { eye: 3 }); B('lo', { eye: 0 }); B('cL', { rx: -5 }); B('lo', { rx: -9, ry: -44, lx: 9, ly: -44 }); B('bw', { rx: -5, ry: -42, lx: 14, ly: -38 }); B('lb', { rx: -9, ry: -44 }); B('hu', { rx: 14, ry: -36 }); B('sl', { rx: 7, ry: -40 }); B('kn', { rx: 12, ry: -50 }); for (const n in TDU_PO.b) { const q = TDU_PO.b[n]; q.fb = Math.max(q.fb, -47); }
}
// one of them on the way to another. Angles go whichever way round the pose says
const tduTurn = (a, b, via) => { let d = ((b - a) % 360 + 540) % 360 - 180; if (via > 0 && d < -8) d += 360; if (via < 0 && d > 8) d -= 360; return a + d; };
const tduFar = p => (p.two > 0.5 ? [p.rx + Math.cos(p.sa * D2R) * 4.6, p.ry + Math.sin(p.sa * D2R) * 4.6] : [p.lx, p.ly]);
function tduMix(A, B, k) {
  if (k <= 0) return A; if (k >= 1) return B; const P = {}; for (const q in A) P[q] = q === 'two' || q === 'zb' || q === 'eye' || q === 'bk' || q === 'via' || q === 'wl' ? (k > 0.5 ? B[q] : A[q]) : A[q] + (B[q] - A[q]) * k; P.sa = A.sa + (tduTurn(A.sa, B.sa, B.via) - A.sa) * k; const a = tduFar(A), b = tduFar(B); if (A.two < 0.5 || B.two < 0.5) { P.two = 0; P.lx = lerp(a[0], b[0], k); P.ly = lerp(a[1], b[1], k); } return P;
}
// in how a pose is reached: in is a blow, and most of it's at the end
const tduHow = (k, h) => (h === 'in' ? Math.pow(k, 2.3) : h === 'out' ? 1 - Math.pow(1 - k, 2.6) : h === 'lin' ? k : smooth(k));
function tduPose(who, K, s) { const L = TDU_PO[who]; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= s) i++; const A = L[K[i][1]] || L.id, n = K[i + 1]; if (!n || !n[2] || s < K[0][0]) return A; const d = Math.min(n[2], n[0] - K[i][0]), k = d > 0 ? clamp((s - n[0] + d) / d, 0, 1) : 0; return k <= 0 ? A : tduMix(A, L[n[1]] || L.id, tduHow(k, n[3])); }
// legs, off how far they've come: so a foot that's down stays where it is
function tduLegs(p, d) { const k = p.rn, wl = p.wl > 0.5, A = wl ? 14 : 31, U = wl ? 6 : 23, f = d / (wl ? 58 : 118), F = z => { const q = (z % 1 + 1) % 1; return [A * Math.cos(q * TAU), Math.max(0, -Math.sin(q * TAU)) * U, -Math.sin(q * TAU)]; }, a = F(f), b = F(f + 0.5), up = (wl ? 1 : 2.6) * Math.abs(Math.sin(f * TAU)), e = wl ? 0.4 : 1; return Object.assign({}, p, { ff: lerp(p.ff, p.hx + (wl ? 2 : 6) + a[0], k), ffu: lerp(p.ffu, a[1], k), fb: lerp(p.fb, p.hx + b[0], k), fbu: lerp(p.fbu, b[1], k), tf: lerp(p.tf, a[2] > 0 ? 44 * e * a[2] : 0, k), tb: lerp(p.tb, b[2] > 0 ? 60 * e * b[2] : 4, k), hy: p.hy - up * k, cy: p.cy - up * k, ry: p.ry - up * k, ly: p.ly - up * k }); }

// ================================================================ WHAT HANGS OFF THEM
// [how many points, how far apart, how heavy, how much wind, how much it flaps, how fast, how much the air holds it]
const TDU_ROPE = { w: { hair: [7, 11, 462, 946, 572, 7.4, 7.48], ca: [6, 14, 660, 1144, 836, 6.2, 8.8], cb: [6, 12.6, 924, 924, 704, 6, 8.8], cc: [5, 12, 1144, 726, 572, 5.8, 8.8], sash: [5, 8.8, 726, 1012, 924, 9.4, 7.92] }, b: { hair: [6, 10.4, 660, 924, 572, 7, 7.48], ha2: [5, 9, 528, 946, 660, 7.8, 7.48], ca: [6, 14.4, 748, 1144, 836, 5.6, 8.8], cb: [6, 13, 1012, 924, 704, 5.4, 8.8], cc: [5, 12, 1232, 726, 572, 5.2, 8.8], sash: [5, 9, 792, 1012, 924, 8.8, 7.92] } };
const tduCalm = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced';
// wf: how much of the wind gets to it. (It's blowing from the right. If you're looking into it, your hair would be all over your face)
function tduRope(R, D, x, y, fy, t, dt, ph, wf = 1) {
  const [n, sg, g, wd, fl, fs, dr] = D; if (!R.P || Math.hypot(R.P[0][0] - x, R.P[0][1] - y) > 130 || !(dt >= 0)) { R.P = []; for (let i = 0; i < n; i++) R.P.push([x - i * sg * 0.75, Math.min(fy - 2, y + i * sg * 0.6), 0, 0]); for (let i = 0; i < 40; i++) tduRope(R, D, x, y, fy, t - 1 + i / 40, 1 / 40, ph, wf); return R.P; }
  const P = R.P, m = Math.max(1, Math.ceil(dt / 0.0125)), h = dt / m, x0 = P[0][0], y0 = P[0][1], q = tduCalm() ? 0.35 : 1; if (h <= 0) return P; const kd = Math.exp(-dr * h), fe = q * fl * (0.22 + 0.78 * Math.min(1, (Math.abs(wd * wf / dr) + Math.abs(x - x0) / Math.max(dt, 0.004)) / 280));
  for (let s = 1; s <= m; s++) {
    const T = t - dt + h * s, gu = 0.8 + 0.3 * Math.sin(T * 1.3 + ph) + 0.18 * Math.sin(T * 3.1 + ph * 2); P[0][0] = lerp(x0, x, s / m); P[0][1] = lerp(y0, y, s / m);
    for (let i = 1; i < n; i++) { const p = P[i]; p[4] = p[0] += (x - x0) / m * 0.3; p[5] = p[1] += (y - y0) / m * 0.74; p[2] = (p[2] - wd * wf * gu * h) * kd; p[3] = (p[3] + (g + fe * Math.sin(T * fs - i * 0.9 + ph)) * h) * kd; p[0] += p[2] * h; p[1] += p[3] * h; }
    for (let k = 0; k < 2; k++) for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, e = (d - sg) / d; if (i === 1) { b[0] -= dx * e; b[1] -= dy * e; } else { b[0] -= dx * e * 0.72; b[1] -= dy * e * 0.72; a[0] += dx * e * 0.28; a[1] += dy * e * 0.28; } if (b[1] > fy - 2) b[1] = fy - 2; }
    for (let i = 1; i < n; i++) { const p = P[i]; p[2] = clamp((p[0] - p[4]) / h, -900, 900); p[3] = clamp((p[1] - p[5]) / h, -900, 900); }
  } return P;
}

// ================================================================ THEIR SWORDS
// o the guard, a which way, L how long, up dn how wide above and below its spine. cv: it curves. (The approved drawing's: tools/area6looks/duel.js)
function tduBlade(o, ang, L, a, b, T, q = {}) {
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), C = T, n = C.length - 1, cv = q.cv || 0, tp = q.tip ?? 0.16; prPart(); prNoRim(); const [x0, y0, x1, y1] = prBox(Math.min(o.x, o.x + c * L) - 14, Math.min(o.y, o.y + s * L) - 14, Math.max(o.x, o.x + c * L) + 14, Math.max(o.y, o.y + s * L) + 14);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 + PR.ox - o.x, dy = y + 0.5 + PR.oy - o.y, r = dx * c + dy * s, z = r / L; if (z < 0 || z > 1) continue; const v = -dx * s + dy * c - cv * z * z, k = z > 1 - tp ? Math.pow((1 - z) / tp, 0.7) : 1, up = a * k, dn = b * (q.belly ? 1 + q.belly * Math.sin(Math.PI * Math.min(1, z * 1.15)) : 1) * (q.oneEdge && z > 1 - tp ? Math.max(0.12, k) : k); if (v < -up || v > dn || y + PR.oy > tduBlade.gy + 2) continue;
    const i = y * PR.SW + x, h = hash2(Math.floor(r / 7), v < 0 ? 1 : 2, q.seed || 3) - 0.5; let t = v < 0 ? (q.hi ?? 0.72) : (q.lo ?? 0.34); t += h * 0.22; if (v > dn - 1.15) t = q.edge ?? 1; if (v < -up + 0.9) t = q.back ?? 0.86; if (Math.abs(v) < 0.55) t = q.mid ?? 0.5; PR.col[i] = C[clamp(Math.round(t * n), 0, n)]; PR.id[i] = PR.cur;
  }
}
tduBlade.gy = 1e9;
const TDU_WS = ['#1c2858', '#5468a8', '#a4b8e8', '#e4f0ff', '#ffffff'].map(PK), TDU_BS = ['#010106', '#070913', '#14182a', '#343c58', '#c4d0ec', '#ffffff'].map(PK);
// a face, or one turned to look back
function tduFace(c, pal, eye, tip, bk) { const E = ['calm', 'hard', 'shut', 'open'][eye] || 'hard'; if (!bk) return a5eFace(c, pal, E, tip); a5Map([...A5EF.top, ...A5EE[E], '..aaaaSSSSSTTSs', ...A5EF.low].map(r => [...r.padEnd(15, '.')].reverse().join('')), pal, c.x, c.y, 6, 6, tip); }

// ================================================================ THEM
// R: what hangs off them, as points round their own feet
const tduSide = (P, i, d) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], x = b.x - a.x, y = b.y - a.y, l = Math.hypot(x, y) || 1; return { x: P[i].x - y / l * d, y: P[i].y + x / l * d }; };
const tduBeside = (P, f) => P.map((q, i) => tduSide(P, i, f(i / (P.length - 1), i))), tduCut = (P, k) => { const m = (P.length - 1) * k, n = Math.floor(m), O = P.slice(0, n + 1); if (m > n + 0.05) O.push(clbMix(P[n], P[n + 1], m - n)); return O; };
// a tail of a coat: between one string and the next, and the bottom of it in points. k: how many bites, bt how deep
function tduTail(A, B, k = 1, bt = 9) { const n = A.length - 1, m = B.length - 1, a = clbMix(A[n - 1], B[m - 1], 0.5), b = clbMix(A[n], B[m], 0.5), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, u = (b.x - a.x) / l, v = (b.y - a.y) / l, E = []; for (let j = 0; j <= 2 * k; j++) { const q = clbMix(A[n], B[m], j / (2 * k)), e = j & 1 ? -bt : [1, 5, -1, 4][j >> 1]; E.push(a5ePt({ x: q.x + u * e, y: q.y + v * e }, j & 1 ? 0 : 1)); } return [['p', a5Sp([...A.slice(0, -1).map(q => a5ePt(q)), ...E, ...B.slice(0, -1).reverse().map(q => a5ePt(q))], 4), 6, 0.7]]; }
function tduWhiteIt(p, R) {
  const Q0 = TDU_WH, G = a5eRig(p, TDU_RIG.w), { C, h, hd } = G, bk = p.bk > 0.5 ? -1 : 1, Q = (x, y) => ({ x: hd.x + x, y: hd.y + y }), F = (x, y) => ({ x: hd.x + x * bk, y: hd.y + y }), an = p.sa, U = castAt({ x: p.rx, y: p.ry }, an), H = R.hair, PT = a5ePt;
  const sword = () => { a5Mass([['c', U(-10), U(9), 1.5, 1.5]], Q0.hilt, { grain: 0.2, dir: 1.2, len: 3, amb: 0.2 }); a5Mass([['c', U(-10.6), U(-10), 2, 2]], Q0.gd, { grain: 0 }); a5Mass([['c', U(9.6, -4.6), U(9.6, 4.6), 1.3, 1.3]], Q0.gd, { grain: 0, amb: 0.4 }); tduBlade(U(TDU_BLADE.w[0]), an, TDU_BLADE.w[1], 2, 2, TDU_WS, { hi: 0.86, lo: 0.5, edge: 1, back: 1, mid: 0.4, tip: 0.13 }); };
  if (p.zb > 0.5) sword();
  // the hair: tied high, one long tail that comes apart toward the end
  a5Mass([...a5Lock(H, 4.8, 0.5, 4), ...a5Lock(tduBeside(tduCut(H, 0.94), u => 0.8 + 4.4 * Math.sin(Math.PI * Math.min(1, u * 0.96))), 3.6, 0.5, 4), ...a5Lock(tduBeside(tduCut(H, 0.8), u => -0.6 - 3.8 * Math.sin(Math.PI * Math.min(1, u * 0.9))), 3, 0.5, 4)], Q0.hair, { dir: Math.atan2(H[3].y - H[0].y, H[3].x - H[0].x), len: 13, wid: 1.05, grain: 0.4, amb: 0.1, folds: [{ p: [H[1], H[3], H[5]], w: 2.6, d: 0.3 }] });
  // the back of the coat: two long tails, black inside
  { const D = P => Math.atan2(P[3].y - P[1].y, P[3].x - P[1].x); a5Mass(tduTail(R.cb, R.cc, 1, 7), Q0.lin, { dir: D(R.cb), len: 12, grain: 0.24, amb: 0.02 }); const m = R.ca.map((q, i) => clbMix(q, R.cb[i], 0.34)), m2 = R.ca.map((q, i) => clbMix(q, R.cb[i], 0.72)); a5Mass(tduTail(R.ca, R.cb, 1, 10), Q0.coat, { dir: D(R.ca), len: 13, wid: 1.8, grain: 0.18, amb: 0.06, folds: [{ p: [m[0], m[2], m[5]], w: 4, d: 0.36 }, { p: [m2[1], m2[3], m2[5]], w: 3, d: 0.28 }] }); }
  a5eSleeve(G.sL, G.eL, G.hL, 4.5, Q0.coatF, { k: 0.8, m: { amb: 0.04 }, cuff: Q0.lin, cw: 1.5 }); a5Palm(G.hL, p.two > 0.5 ? an : 60, Q0.skin, 0.84);
  for (const [s, k, a, far] of [[3, G.kF, G.aF, 1], [-3, G.kB, G.aB, 0]]) { a5eTrouser(h(s, 0), k, a, far ? 5.8 : 6.4, far ? Q0.coatF : Q0.leg, { k: 0.86, r2: 0.58, m: { amb: far ? 0.02 : 0.1 } }); a5eBoot(a, Q0.boot, { s: 0.95, h: 16, t: far ? p.tf : p.tb, top: Q0.lin, sole: Q0.lin, m: { amb: far ? 0.06 : 0.12 } }); }
  // the front of the coat goes where the thigh goes. The body, and a black sash
  { const k = clbMix(h(3, 0), G.kF, 0.62), kb = clbMix(h(-3, 0), G.kB, 0.5); a5Mass([['p', a5Sp([PT(h(-3, -4)), PT(h(-9, 2)), PT(clbOff(kb, -7, 1)), PT(clbOff(kb, -8, 10), 1), PT(clbOff(kb, 0, 6)), PT(h(-2, 2))], 5), 4, 0.7]], Q0.coat, { dir: 2.2, len: 12, grain: 0.16, amb: 0.06, folds: [{ p: [h(-5, -2), kb], w: 2.4, d: 0.34 }] }); a5Mass([['p', a5Sp([PT(h(8, -5)), PT(h(12, 0)), PT(clbOff(k, 6, 2)), PT(clbOff(k, 5, 9), 1), PT(clbOff(k, -3, 6)), PT(h(-2, 6), 1), PT(h(-6, -2))], 5), 4, 0.7]], Q0.coat, { dir: 1.1, len: 9, grain: 0.14, amb: 0.1, folds: [{ p: [h(4, -4), k], w: 2.4, d: 0.32 }] }); }
  a5Mass([['p', a5Sp([PT(C(-2, -15)), PT(C(-8.6, -11)), PT(C(-8.4, -1)), PT(C(-5.8, 9)), PT(h(-7.6, 1)), PT(h(7.6, 0)), PT(C(6.4, 8)), PT(C(8.4, -2)), PT(C(7.4, -11)), PT(C(3, -15))], 6), 8, 0.9]], Q0.coat, { dir: 1.3, len: 12, wid: 1.9, grain: 0.12, amb: 0.08, folds: [{ p: [C(7, -8), C(1, 1), h(-6, -3)], w: 3, d: 0.36 }, { p: [C(8, -2), C(4, 5), h(1, -2)], w: 2.4, d: 0.28 }] }); for (const y of [-9, -4, 1]) { a5Dot(C(4.6, y).x, C(4.6, y).y, PK('#0c1020')); a5Dot(C(0.6, y).x, C(0.6, y).y, PK('#0c1020')); }
  a5Mass([['c', h(-7.6, -2), h(7.4, -3), 2.8, 2.8]], Q0.lin, { dir: 0, grain: 0.14, amb: 0.1 }); a5Mass([...a5Lock(R.sash, 2.2, 0.8, 4)], Q0.lin, { dir: 0.5, grain: 0.2, amb: 0.12 });
  // the head
  a5Mass([['c', F(-3.2, -2.8), F(0, -4.6), 7, 6.8]], Q0.hair, { dir: 2.6, len: 9, wid: 1.05, grain: 0.32, amb: 0.1 }); tduFace(hd, Q0.face, p.eye, p.tip * bk, bk < 0);
  a5Mass([...a5Lock([F(-1, -10), F(5, -10.6), F(8.6, -6), F(9.4, -1)], 2.6, 0.5), ...a5Lock([F(-2, -9.6), F(-6, -5), F(-7.4, 2), F(-5.8, 9)], 2.8, 0.6), ...a5Lock([F(0, -9.6), F(3.4, -7), F(3.2, -3)], 2, 0.5)], Q0.hair, { dir: 0.9, len: 9, wid: 1.05, grain: 0.3, amb: 0.2 }); a5Mass([['c', Q(-6.4, -7.4), Q(-5.6, -9.4), 1.9, 1.9]], Q0.lin, { grain: 0, amb: 0.2 });
  a5Mass([['p', a5Sp([PT(Q(6.4, 6)), PT(Q(1, 6.6)), PT(Q(-6, 3)), PT(C(-7.6, -12)), PT(C(0, -9.6)), PT(C(6.6, -10.4))], 5), 3.4, 0.9]], Q0.coat, { dir: 0.3, len: 9, grain: 0.1, amb: 0.14, folds: [{ p: [Q(6, 7.6), Q(-1, 9), C(-6, -11)], w: 1.8, d: 0.34 }] });
  // the sword, and the near arm over it
  if (p.zb < 0.5) sword(); if (p.two > 0.5) a5Grip(G.hL, an, Q0.skin, 0.84); a5eSleeve(G.sR, G.eR, G.hR, 5, Q0.coat, { k: 0.8, m: { amb: 0.14 }, cuff: Q0.lin, cw: 1.7 }); a5Palm(G.hR, an, Q0.skin, 0.94); a5Grip(G.hR, an, Q0.skin, 0.94);
}
function tduBlackIt(p, R) {
  const Q0 = TDU_BL, G = a5eRig(p, TDU_RIG.b), { C, h, hd } = G, bk = p.bk > 0.5 ? -1 : 1, Q = (x, y) => ({ x: hd.x + x, y: hd.y + y }), F = (x, y) => ({ x: hd.x + x * bk, y: hd.y + y }), an = p.sa, U = castAt({ x: p.rx, y: p.ry }, an), H = R.hair, H2 = R.ha2, PT = a5ePt;
  const sword = () => { a5Mass([['c', U(-12), U(9), 1.7, 1.7]], Q0.boot, { grain: 0.2, dir: 1.2, len: 3, amb: 0.26 }); a5Mass([['c', U(-12.6), U(-12), 2.2, 2.2]], Q0.gd, { grain: 0 }); a5Mass([['c', U(9.8, -4), U(9.8, 4.4), 1.7, 1.7]], Q0.gd, { grain: 0, amb: 0.2 }); tduBlade(U(TDU_BLADE.b[0]), an, TDU_BLADE.b[1], 2.6, 4, TDU_BS, { cv: 5, hi: 0.3, lo: 0.12, edge: 1, back: 0.5, mid: 0.0, tip: 0.2, oneEdge: 1, belly: 0.2 }); };
  if (p.zb > 0.5) sword();
  // the coat behind him, white inside, torn along the bottom
  { const D = P => Math.atan2(P[3].y - P[1].y, P[3].x - P[1].x), m = R.ca.map((q, i) => clbMix(q, R.cb[i], 0.34)), m2 = R.ca.map((q, i) => clbMix(q, R.cb[i], 0.74)), n = R.cb.map((q, i) => clbMix(q, R.cc[Math.min(i, R.cc.length - 1)], 0.5)); a5Mass(tduTail(R.cb, R.cc, 2, 8), Q0.lin, { dir: D(R.cb), len: 12, grain: 0.2, amb: 0.02, folds: [{ p: [n[0], n[2], n[4]], w: 3, d: 0.34 }] });
    { a5Mass(tduTail(R.ca, R.cb, 3, 11), Q0.coat, { dir: D(R.ca), len: 14, wid: 1.8, grain: 0.2, amb: 0.1, folds: [{ p: [m[0], m[2], m[5]], w: 4, d: 0.36 }, { p: [m2[1], m2[3], m2[5]], w: 3.4, d: 0.3 }] }); } }
  // hair, loose
  a5Mass([...a5Lock(H, 6, 0.5, 4), ...a5Lock(tduBeside(tduCut(H, 0.96), u => 2 + 9 * u), 5, 0.5, 4), ...a5Lock(H2, 4.6, 0.5, 4), ...a5Lock(tduBeside(tduCut(H2, 0.8), u => -1 - 8 * u), 3.6, 0.5, 4)], Q0.hair, { dir: Math.atan2(H[2].y - H[0].y, H[2].x - H[0].x), len: 14, wid: 1.05, grain: 0.42, amb: 0.12, folds: [{ p: [H[1], H[3], H[5]], w: 3, d: 0.3 }] });
  a5eSleeve(G.sL, G.eL, G.hL, 5, Q0.coatF, { k: 0.8, m: { amb: 0.04 }, cuff: Q0.lin, cw: 1.5 }); a5Palm(G.hL, p.two > 0.5 ? an : 60, Q0.skin, 0.9);
  for (const [s, k, a, far] of [[3.4, G.kF, G.aF, 1], [-3.4, G.kB, G.aB, 0]]) { a5eTrouser(h(s, 0), k, a, far ? 6.4 : 7, far ? Q0.coatF : Q0.coat, { k: 0.8, r2: 0.6, m: { amb: far ? 0.04 : 0.12 } }); a5eBoot(a, Q0.boot, { s: 1, h: 13, t: far ? p.tf : p.tb, m: { amb: 0.12 } }); }
  { const k = clbMix(h(3.4, 0), G.kF, 0.56); a5Mass([['p', a5Sp([PT(h(7, 0)), PT(h(11, 6)), PT(clbOff(k, 7, 2)), PT(clbOff(k, 6, 11), 1), PT(clbOff(k, 0, 7)), PT(clbOff(k, -5, 12), 1), PT(h(-5, 5))], 5), 4, 0.7]], Q0.coat, { dir: 1.1, len: 10, grain: 0.14, amb: 0.12, folds: [{ p: [h(4, 0), k], w: 2.6, d: 0.32 }] }); }
  a5Mass([['p', a5Sp([PT(C(-3, -15)), PT(C(-10.4, -11)), PT(C(-9.6, -1)), PT(C(-6, 9)), PT(h(-6, 6)), PT(h(5, 6.6)), PT(C(7, 8)), PT(C(10, -2)), PT(C(9.4, -11)), PT(C(3, -15))], 6), 9, 0.9]], Q0.coat, { dir: 2.4, len: 12, wid: 1.9, grain: 0.14, amb: 0.1, folds: [{ p: [C(8, -8), C(1, 1), h(-3, -2)], w: 3, d: 0.36 }, { p: [C(8, -1), C(4, 6), h(2, 3)], w: 2.4, d: 0.28 }] });
  a5Mass([['c', h(-7, 0), h(6, -3), 2.8, 2.8]], Q0.lin, { dir: 0, grain: 0.14, amb: 0.06 }); a5Mass([...a5Lock(R.sash, 2.2, 0.8, 4)], Q0.lin, { dir: 0.9, grain: 0.2, amb: 0.14 });
  a5Mass([['c', F(-3, -2.6), F(0.4, -4.4), 7.4, 7]], Q0.hair, { dir: 1.2, len: 9, wid: 1.05, grain: 0.3, amb: 0.12 }); tduFace(hd, Q0.face, p.eye, p.tip * bk, bk < 0);
  a5Mass([...a5Lock([F(7, -7), F(1, -11), F(-7, -12), F(-14, -10)], 3, 0.5), ...a5Lock([F(-1, -10), F(5, -10.4), F(8.4, -7), F(8.4, -3)], 2.2, 0.5), ...a5Lock([F(-3, -9), F(-7, -3), F(-9, 4), F(-8, 10)], 3, 0.5)], Q0.hair, { dir: 0.6, len: 9, wid: 1.05, grain: 0.32, amb: 0.2 });
  a5Mass([['p', a5Sp([PT(Q(5, 7.4)), PT(Q(-1, 6.4)), PT(Q(-7, 1.6)), PT(C(-9, -12)), PT(C(0, -9.6)), PT(C(8, -10.4))], 5), 3.6, 0.9]], Q0.coat, { dir: 0.3, len: 9, grain: 0.1, amb: 0.16, folds: [{ p: [Q(4, 9), Q(-3, 8), C(-7, -11)], w: 1.8, d: 0.34 }] });
  if (p.zb < 0.5) sword(); if (p.two > 0.5) a5Grip(G.hL, an, Q0.skin, 0.9); a5eSleeve(G.sR, G.eR, G.hR, 5.6, Q0.coat, { k: 0.8, m: { amb: 0.16 }, cuff: Q0.lin, cw: 1.7 }); a5Palm(G.hR, an, Q0.skin, 1); a5Grip(G.hR, an, Q0.skin, 1);
}
// at noon the light comes straight down: only what faces up has any
function tduFromTop() { const { SW, col, w, h, nr, id } = PR, N = SW * h; if (!tduFromTop.b || tduFromTop.b.length < N) tduFromTop.b = new Uint32Array(N); const src = tduFromTop.b; src.set(col.subarray ? col.subarray(0, N) : col.slice(0, N)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * SW + x, c = src[i]; if (!c || nr[id[i]]) continue; let k = 0; for (let j = 1; j <= 3; j++) if (y - j < 0 || !src[i - j * SW]) { k = j === 1 ? 0.72 : j === 2 ? 0.36 : 0.13; break; } if (k && hash2(x / 3 | 0, y / 3 | 0, 6) > 0.14) col[i] = tduLerpC(c, 0xffffffff, k); } }
const tduLerpC = (a, b, k) => { const f = s => Math.round(((a >>> s) & 255) + (((b >>> s) & 255) - ((a >>> s) & 255)) * k); return (0xff000000 | f(16) << 16 | f(8) << 8 | f(0)) >>> 0; };
// the points something hangs from, round their own feet
const tduRoots = (who, p) => { const G = a5eRig(p, TDU_RIG[who]), { h, hd } = G; return who === 'w' ? { hair: { x: hd.x - 6, y: hd.y - 8 }, ca: h(-1, -11), cb: h(-4, 4), cc: h(1, 9), sash: h(-7, -2) } : { hair: { x: hd.x - 4, y: hd.y - 3 }, ha2: { x: hd.x - 2, y: hd.y - 7 }, ca: h(-1, -10), cb: h(-5, 5), cc: h(1, 10), sash: h(-6, -1) }; };
// one picture of one of them, into st. R: tduRoots with the strings already hung on it
function tduMake(who, p, R, st, tint, z = 0) {
  if (p.two > 0.5) { const f = tduFar(p); p = Object.assign({}, p, { lx: f[0], ly: f[1] }); } tduBlade.gy = z;
  let a = Math.min(p.fb - 14, p.hx - 20, p.ff - 14), b = Math.max(p.ff + 16, p.hx + 20, p.fb + 14), c = Math.min(p.cy - 50, p.ry - 14), d = 12; const L = TDU_BLADE[who][0] + TDU_BLADE[who][1] + 8, sx = p.rx + Math.cos(p.sa * D2R) * L, sy = p.ry + Math.sin(p.sa * D2R) * L; a = Math.min(a, sx - 8, p.rx - 16); b = Math.max(b, sx + 8, p.rx + 16, p.lx + 14); a = Math.min(a, p.lx - 14); c = Math.min(c, sy - 8, p.ly - 14); d = Math.max(d, sy + 8, -p.ffu + 10); for (const k in R) for (const q of R[k]) { a = Math.min(a, q.x - 13); b = Math.max(b, q.x + 13); c = Math.min(c, q.y - 13); d = Math.max(d, q.y + 13); }
  a = clamp(Math.floor(a), -216, -20); b = clamp(Math.ceil(b), 20, 216); c = clamp(Math.floor(c), -214, -40); d = clamp(Math.ceil(d), 8, 120); prBegin(a, c, b, d); if (who === 'w') { tduWhiteIt(p, R); a6Light(3, { front: true, sun: '#fff8e4', cool: '#6c84e0', dim: 0.05, to: '#0a1240', wash: 0.4 }); } else { tduBlackIt(p, R); tduFromTop(); } sprKeep(st, true, tint || null, '#ffffff'); return st;
}

// ================================================================ BOTH OF THEM, once a picture
//   S.M.w S.M.b   one each: x y z where, f which way they face, ro how far they're turned over, p how they stand, st the picture, R what hangs off them, hs how fast they're going
//   S.act S.s     the move that's going on and how far into it. S.trk: whatever they're both following now
//   S.FL S.TP     things to draw this once: on the ground under everybody, and over everybody
const TDU_PIV = 46;
function tduHere(v, F, t) {
  const S = { F, u: v.u, v, t, M: {}, FL: [], TP: [], dz: 0, gd: 0, k: 0 }; for (const who of ['w', 'b']) S.M[who] = { who, st: {}, R: {}, x: null, y: 0, z: 0, f: 1, ro: 0, p: TDU_PO[who].id, pt: -9, d: 0, hs: 0, al: 1, ph: who === 'w' ? 0.7 : 3.1 };
  const put = (y, fn) => (View.props = View.props || []).push({ F, t0: -1e9, t1: 2e9, y, draw: (q, T) => { if (Math.abs(T - S.t) < 0.1) fn(q, T); } });
  put(() => -5.9e4, (q, T) => { for (const fn of S.FL) fn(q, T); }); for (const who of ['w', 'b']) put(() => (S.M[who].x == null || S.M[who].al <= 0 ? 1e6 : S.M[who].y + (who === 'w' ? 0.41 : 0.43)), (q, T) => { if (S.M[who].al > 0) { tduShow(q, S.M[who]); if (typeof tduOver === 'function') tduOver(q, S, S.M[who], T); } }); put(() => 4.6e5, (q, T) => { for (const fn of S.TP) fn(q, T); }); return S;
}
function tduShow(q, M) {
  const st = M.st; if (!st.w) return; q.save(); q.imageSmoothingEnabled = false; q.globalAlpha = M.al; q.translate(Math.round(M.x), Math.round(M.y - M.z)); if (M.ro) { q.translate(0, -TDU_PIV); q.rotate(M.ro * D2R * M.f); q.translate(0, TDU_PIV); } if (M.f < 0) q.scale(-1, 1); q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore();
}
// a point round their own feet, on the stage. And the other way round
const tduWorld = (M, q) => { let x = q.x, y = q.y; if (M.ro) { const c = Math.cos(M.ro * D2R), s = Math.sin(M.ro * D2R), Y = y + TDU_PIV; y = x * s + Y * c - TDU_PIV; x = x * c - Y * s; } return { x: M.x + M.f * x, y: M.y - M.z + y }; };
const tduLocal = (M, X, Y) => { let x = (X - M.x) * M.f, y = Y - M.y + M.z; if (M.ro) { const c = Math.cos(M.ro * D2R), s = Math.sin(M.ro * D2R), Z = y + TDU_PIV; y = -x * s + Z * c - TDU_PIV; x = x * c + Z * s; } return { x, y }; };
// somewhere along the blade of one of them: k 0 at the guard, 1 at the point
const tduEdge = (M, k) => { const B = TDU_BLADE[M.who], L = B[0] + B[1] * k, a = M.p.sa * D2R; return tduWorld(M, { x: M.p.rx + Math.cos(a) * L, y: M.p.ry + Math.sin(a) * L }); };
// nobody's doing anything. One of them changes how they're standing, and a moment later so does the other one
function tduIdle(S, M, t) {
  const w = M.who === 'w', L = TDU_PO[M.who], c = (t + 2.2) / 6.6, n = Math.floor(c), q = c - n, on = hash2(n, 3, 11) > 0.2, first = hash2(n, 5, 11) > 0.5, a = first === w ? 0.3 : 0.4, k = on ? smooth(clamp((q - a) / 0.07, 0, 1)) * (1 - smooth(clamp((q - a - 0.35) / 0.08, 0, 1))) : 0, P = Object.assign({}, tduMix(L.id, L.i2, k)), b = Math.sin(t * 1.9 + M.ph), c2 = Math.sin(t * 0.83 + M.ph * 2);
  P.cy += 0.8 * b; P.ry += 1.1 * Math.sin(t * 1.9 + M.ph - 0.5); P.ly += 1.1 * Math.sin(t * 1.9 + M.ph - 0.5); P.hy += 0.4 * b; P.sa += 1.8 * c2; P.rx += 0.6 * c2; M.ix = 6 * k; return P;
}
function tduEach(v, p0, F, t, a) {
  let S = v.tdu; if (!S || S.F !== F || t < S.t - 0.25) S = v.tdu = tduHere(v, F, t); if (t <= S.t && S.M.w.x != null) return S; const dt = clamp(t - S.t, 0, 0.05), u = v.u; S.t = t; S.dt = dt; S.FL.length = 0; S.TP.length = 0; S.k++;
  const ar = F.arrive && F.arrive[u.id], as = ar != null && typeof ARRIVE !== 'undefined' && ARRIVE.theduel ? t - ar : 99, come = as < ARRIVE.theduel.len, fs = u.down && v.fallT != null && t >= v.fallT ? t - v.fallT : -1, act = a && a.actor === u && a.sf && a.sf.w ? a : null; S.come = come; S.as = as; S.fs = fs; S.act = act; S.trk = null; S.s = 0;
  if (come && typeof tduComing === 'function') { S.cm = S.cm || tduComing(F, u); S.trk = S.cm; S.s = as; } else if (fs >= 0 && typeof tduGoing === 'function') { S.go = S.go || tduGoing(F, u, S); S.trk = S.go; S.s = fs; } else if (act) { S.trk = act.sf; S.s = t - act.t0; }
  const hurt = v.hurtT != null && t >= v.hurtT && t - v.hurtT < 0.6 ? t - v.hurtT : -1, near = (F.act && F.act.actor && F.act.actor.side === 'hero' && !F.act.done && F.act.target === u) || (F.choosing && p0 && p0.up > 0.5), to = (x, y, d) => (Math.abs(y - x) <= d ? y : x + Math.sign(y - x) * d); S.dz = to(S.dz, u.broken && !u.down ? 1 : 0, dt * 4); S.gd = to(S.gd, near || (p0 && p0.up > 0.5) ? 1 : 0, dt * 5);
  for (const who of ['w', 'b']) {
    const M = S.M[who], L = S.trk && S.trk[who], sd = who === 'w' ? u.tdS || -1 : -(u.tdS || -1), x0 = M.x, y0 = M.y, z0 = M.z; let P;
    if (L) { const q = tduAt(L.P, S.s); M.x = q.x; M.y = q.y; M.z = q.z; { let i = 0; while (i < L.fl.length - 1 && L.fl[i + 1][0] <= S.s) i++; M.f = L.fl[i][1]; } { const R = L.R; let i = 0; while (i < R.length - 1 && R[i + 1][0] <= S.s) i++; const A = R[i], B = R[i + 1]; M.ro = tduCalm() ? 0 : B ? lerp(A[1], B[1], clamp((S.s - A[0]) / Math.max(0.001, B[0] - A[0]), 0, 1)) % 360 : A[1] % 360; } P = tduPose(who, L.K, S.s); M.hx = null; M.al = L.al ? L.al(S.s) : 1; }
    else {
      const H = tduHome(F, u, sd); if (M.hx == null) { M.hx = H.x; M.hy = H.y; } M.hx = to(M.hx, H.x, dt * 150); M.hy = to(M.hy, H.y, dt * 60); P = tduIdle(S, M, t); M.x = M.hx - sd * (M.ix || 0) + (sd > 0 ? clamp(v.x - u.x, -30, 40) : 0); M.y = M.hy; M.z = sd > 0 ? Math.max(0, -(v.lift || 0)) : 0; M.f = -sd; M.ro = 0; M.al = 1; if (sd > 0 && S.gd > 0) P = tduMix(P, TDU_PO[who].gd, smooth(S.gd));
      if (S.dz > 0) { P = Object.assign({}, tduMix(P, TDU_PO[who].kn, smooth(S.dz))); const k = tduCalm() ? 0 : Math.sin(t * 2.1 + M.ph) * S.dz; P.cx += 1.6 * k; P.cl += 3 * k; P.tip += 4 * k; }
    }
    // hit: whoever's across from you. Both of them, if it came from the line
    if (hurt >= 0 && fs < 0 && !come && (S.both > v.hurtT - 0.05 || (act ? who === act.sf.who : sd > 0))) { const k = smooth(clamp(hurt / 0.05, 0, 1)) * (1 - smooth(clamp((hurt - 0.16) / 0.34, 0, 1))); if (k > 0) { P = tduMix(P, TDU_PO[who].hu, 0.92 * k); M.x -= M.f * 9 * k; } }
    const mv = x0 == null ? 0 : Math.hypot(M.x - x0, (M.y - y0) * 1.5); M.d += mv; M.hs = dt > 0 ? mv / dt : 0; if (P.rn > 0.02) P = tduLegs(P, M.d); M.p = P; if (M.x == null) continue;
    // what hangs off them. (Coming toward you or going away from you isn't up and down)
    const Q = tduRoots(who, P), D = TDU_ROPE[who], jump = x0 != null && Math.hypot(M.x - x0, M.y - y0 - M.z + z0) > 70; for (const k in Q) { const R = M.R[k] || (M.R[k] = {}), q = tduWorld(M, Q[k]); if (jump && R.P) { const ox = q.x - R.P[0][0], oy = q.y - R.P[0][1]; for (const e of R.P) { e[0] += ox; e[1] += oy; } } else if (R.P && y0 != null) for (const e of R.P) e[1] += M.y - y0; tduRope(R, D[k], q.x, q.y, M.y, t, dt, M.ph + k.length, M.f > 0 ? 1 : k[0] === 'h' ? -0.1 : 0.4); }
    // painted again when it's this one's turn, or when they're hitting somebody
    M.hot = 0; if (S.trk) { M.hot = M.hs > 240 || M.z > 4 ? 1 : 0.5; if (act) for (const b of act.blows) { const w = b.def && b.def.tdW; if ((w === who || w === 'x') && Math.abs(t - b.L) < 0.13) M.hot = 3; } } if (hurt >= 0 && hurt < 0.1) M.hot = 3; M.tn = (S.both > (v.hurtT || -9) - 0.05 || sd > 0 || act) && (!act || act.sf.who === who) ? v.tduTn : null;
  }
  { const w = S.M.w, b = S.M.b, age = M => (t - M.pt) * (M.hot >= 3 ? 9 : M.hot >= 1 ? 1.6 : M.hot ? 1.2 : 0.62), L = [w, b].sort((x, y) => age(y) - age(x)); L.forEach((M, i) => { if (M.x == null || M.al <= 0) return; if (M.pt > -5 && (M.hot < 3 || i > 1) && (i > 0 || age(M) < 0.033)) return; tduPaint(M, t); }); }
  if (typeof tduAfter === 'function') tduAfter(S, t); return S;
}
function tduPaint(M, t) { const R = {}; for (const k in M.R) R[k] = M.R[k].P.map(q => tduLocal(M, q[0], q[1])); M.pt = t; tduMake(M.who, M.p, R, M.st, M.tn, M.z); }
if (typeof a6Art === 'function') {
  const U = { fl: 1, lean: 0, drop: 0, jy: 0, go: 0, gait: 0, tip: 0, wk: 0, wg: 0, hid: 0, roll: 0, piv: 40, up: 0, hu: 0, dz: 0, ht: 0 };
  a6Art('theduel', 3, { idle: Object.assign({}, U), guard: Object.assign({}, U, { up: 1 }), hurt: Object.assign({}, U, { hu: 1 }), daze: Object.assign({}, U, { dz: 1 }) }, () => {}, { hitY: 50, hitX: 0, hz: 60, stride: 60, lit: null, smooth: { hold: {} }, wants: () => false,
    state(v, p, t, a) { v.shK = 0; tduEach(v, p, View.F, t, a); },
    // none of the engine's own: each of them stands in a place of their own among everybody else (tduHere)
    art: { draw(p, st, d = {}) { const v = st.a5V; if (v) v.tduTn = d.tint || null; else if (!st.c) { const f = tduFaces(); st.c = f.c; st.w = f.w; st.h = f.h; st.ox = f.ox; st.oy = f.oy; st.drawn = 1; return st; } if (!st.c) { st.c = document.createElement('canvas'); st.c.width = st.c.height = 1; } st.w = st.h = 0; st.ox = st.oy = 0; st.drawn = 1; return st; }, tall: 104, wide: 70, front: 30, mass: 1, camTall: 130, face: { x: 0, y: -86 }, hurt: () => ({ hu: 1 }) } });
}
// one of them by itself, standing still, with everything that hangs off them hanging
function tduStill(who, pose, o = {}) { const p = Object.assign({}, TDU_PO[who][pose], o), Q = tduRoots(who, p), R = {}, st = {}; for (const k in Q) { const e = {}; tduRope(e, TDU_ROPE[who][k], Q[k].x, Q[k].y, 0, 5, 0.016, who === 'w' ? 1 : 2.4); R[k] = e.P.map(q => ({ x: q[0], y: q[1] })); } return tduMake(who, p, R, st, null); }
// for the turn order and the book: the two of them, looking at each other
let TDU_FC = null; function tduFaces() {
  if (TDU_FC) return TDU_FC; const W = 150, H = 130, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; g.imageSmoothingEnabled = false; const one = (who, x, f) => { const s = tduStill(who, 'lo'); g.save(); g.translate(x, H - 6); if (f < 0) g.scale(-1, 1); g.drawImage(s.c, 0, 0, s.w, s.h, s.ox, s.oy, s.w, s.h); g.restore(); }; one('b', W / 2 + 13, -1); one('w', W / 2 - 13, 1); return (TDU_FC = { c, w: W, h: H, ox: -W / 2, oy: -H + 6 });
}
