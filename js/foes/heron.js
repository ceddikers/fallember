'use strict';
// THE HERON, drawn (plan 75). A real heron, half as tall again as Ash: long wet legs, a neck like a spring, a bill like a dagger, a black plume that lies down its
// back, and chest feathers hanging like weed. It stands in a sheet of still water that comes with it. Its moves: heron-moves.js.
const HRN_R = {
  pri: WNDR(['#0a0d16', '#1a2030', '#323c50', '#7c90a4']), sec: WNDR(['#141a28', '#2c384c', '#4e6076', '#a0b6c4']), cov: WNDR(['#26303f', '#4c5c70', '#8094a6', '#d4e4ea']), arm: WNDR(['#303a4a', '#64768a', '#a4b6c2', '#eef8f8']), priF: WNDR(['#080a12', '#121724', '#222a3a', '#4c5c70']), secF: WNDR(['#0c111c', '#1c2534', '#364456', '#66788a']), covF: WNDR(['#161d2a', '#303c4e', '#54667a', '#8ca0ae']),
  leg: WNDR(['#1c1810', '#4a4028', '#86784c', '#d8d098']), legF: WNDR(['#100e0c', '#2c281c', '#544c34', '#8c8460']), bill: WNDR(['#3c1c08', '#9c5c14', '#e8a834', '#fff0a8']), horn: WNDR(['#141018', '#3c3438', '#6c5c50', '#b4a070']), blk: WNDR(['#05060c', '#10131e', '#262c3e', '#586480']), pale: WNDR(['#5c6c78', '#9cb0b8', '#d8e6e6', '#ffffff']),
};
const HRN_T = ['#10151f', '#1c2433', '#2c3849', '#42526a', '#5c6e84', '#7c90a2', '#a4b6c0', '#d0e0e2'].map(PK), HRN_NT = ['#56646e', '#788a94', '#9cb0b8', '#c0d2d6', '#dcebea', '#f8ffff'].map(PK), HRN_EYE = [PK('#ffe45c'), PK('#0a0810'), PK('#ffffff')];
// bx: how far its body is over its feet, by: how high its hips are, ba: which way its chest points; hx hy: where its head is (from its feet), nb ne: which way its neck
// leaves its body and gets to its head, ha: where the bill points; nx ny fx fy: its feet (near, far); w1 w2 w3 wp ws: the wings (arm, forearm, hand, last quill, first
// quill), wl: how long the quills are; cn: the tent; ruf: feathers up
const HRN_B = Object.assign({}, EDG_STAND, { bx: -3, by: 46, ba: -30, hx: 13, hy: -86, nb: -34, ne: 6, ha: 6, nx: -2, ny: 0, fx: 6, fy: 0, w1: 168, w2: 14, w3: 158, wp: 160, ws: 150, wl: 1, cn: 0, ruf: 0, pl: 0, cp: 0, drop: 0, lean: 0, tip: 0, eg: 0, fw: 0 });
const hrnP = (o, m) => { const r = Object.assign({}, HRN_B, m, o); for (const c of ['w1', 'w3', 'wp', 'ws']) if (r[c] < -20) r[c] += 360; return r; }, HRN_POSES = {};          // (a wing opens backwards and up, never through its own front)
{
  const P = HRN_POSES, W = (n, o, m) => { P[n] = hrnP(o, m && P[m]); };
  // standing: one foot up in its feathers, its neck a loose S
  W('idle', { fx: 5, fy: 21 }); W('guard', { fx: 11, by: 44, hx: 9, hy: -80, nb: -20, ha: 12, ba: -24, eg: 1 }); W('daze', { by: 38, ba: -8, hx: 22, hy: -52, nb: -50, ne: 60, ha: 66, w1: 140, w2: 60, w3: 110, wp: 112, ws: 120, fx: 14 });
  // walking (the legs are done by the stride)
  W('wkA', { by: 47, ba: -26, hx: 20, hy: -88, nb: -40, ne: 4, ha: 4, fx: 2 });
  // Still: A it arrives, B it has sunk lower and lower, C the neck folds down, D drawn right back, E gone through, F stuck out there
  W('stA', { by: 45, ba: -24, hx: 20, hy: -85, nb: -44, ha: 8, nx: -8, fx: 13, fy: 0 }); W('stB', { by: 38, ba: -14, hx: 25, hy: -76, nb: -52, ha: 12, nx: -10, fx: 15, eg: 1 }, 'stA');
  W('stC', { by: 35, ba: -8, bx: -9, hx: 7, hy: -58, nb: -6, ne: 14, ha: 15, eg: 1 }, 'stB'); W('stD', { by: 34, bx: -14, hx: 0, hy: -56, ha: 14, w1: 175 }, 'stC');
  W('stE', { by: 33, bx: 14, ba: 16, hx: 74, hy: -30, nb: 12, ne: 8, ha: 9, nx: -20, fx: 24, w1: 190, w2: 158, w3: 176, wp: 178, ws: 160, eg: 1 }); W('stF', { hx: 68, hy: -27, bx: 10, by: 32 }, 'stE');
  // the second one: from up on its toes, and down on them
  W('suA', { by: 50, ba: -36, hx: 14, hy: -96, nb: -60, ha: 18, nx: -5, fx: 8 }); W('suB', { by: 53, ba: -38, hx: 17, hy: -103, nb: -70, ha: 32, eg: 1 }, 'suA'); W('suC', { by: 50, ba: -30, hx: 1, hy: -80, nb: -14, ha: 34, bx: -8, eg: 1 }, 'suB'); W('suD', { hx: -4, hy: -80, bx: -12 }, 'suC');
  W('suE', { by: 42, bx: 13, ba: 6, hx: 65, hy: -48, nb: -8, ne: 28, ha: 34, nx: -18, fx: 22, w1: 200, w2: 150, w3: 178, wp: 180, ws: 160, eg: 1 }); W('suF', { hx: 62, hy: -43, by: 38, ha: 36 }, 'suE');
  // back over its own shoulder, at the one it has just gone past
  W('bkA', { by: 47, ba: -30, hx: 17, hy: -88, nb: -50, nx: 0, fx: 16, fy: 22 }); W('bkB', { hx: 14, hy: -90, ha: -6, nb: -62, eg: 1 }, 'bkA'); W('bkC', { by: 41, ba: -34, hx: 13, hy: -68, nb: 10, ne: -10, ha: -8, fx: 12, fy: 16, eg: 1 }, 'bkB'); W('bkD', { hx: 9, hy: -66, by: 40 }, 'bkC');
  W('bkE', { by: 43, bx: -7, ba: -52, hx: -60, hy: -38, nb: -156, ne: 168, ha: 164, nx: -6, fx: 20, fy: 9, w1: 60, w2: -20, w3: 40, wp: 40, ws: 88, eg: 1 }); W('bkF', { hx: -56, hy: -34, by: 41, fy: 0 }, 'bkE');
  // Wing Shade: the wings go up, out, and round
  W('shR', { by: 50, ba: -48, hx: 14, hy: -96, w1: -130, w2: -84, w3: -104, wp: -108, ws: 178, wl: 1.15, nx: -4, fx: 5 }); W('shU', { by: 52, w1: -118, w2: -70, w3: -76, wp: -72, ws: -150, hx: 18, hy: -102 }, 'shR');
  W('shO', { cn: 1, by: 47, ba: -60, bx: -8, hx: 19, hy: -92, nb: -84, ne: 62, ha: 72, nx: -8, fx: 2, eg: 1, w1: 175, w2: 20 }); W('shO2', { cn: 0.94 }, 'shO'); W('shB', { hy: -84, hx: 23, ha: 80, ne: 74, cn: 1 }, 'shO'); W('shS', { cn: 0.86, hy: -98, ha: 50 }, 'shO'); W('shC', { hx: 10, hy: -92, nb: -88, ne: 74, ha: 84 }, 'shB'); W('shD', { hx: 8, hy: -95 }, 'shC');
  W('shE', { hx: 16, hy: -60, nb: -52, ne: 84, ha: 88, by: 45, bx: -6 }, 'shB'); W('shF', { hy: -57 }, 'shE');
  // in the air: wings up, wings down, gliding, and folded into a dart
  const FL = { by: 52, ba: -36, hx: 30, hy: -92, nb: -40, ne: 10, ha: 10, nx: -30, ny: 14, fx: -34, fy: 18, wl: 1.25 };
  W('toD', { by: 30, ba: -6, hx: 18, hy: -60, nb: -30, ha: 0, nx: -8, fx: 10, w1: 150, w2: 40, w3: 120, wp: 130, ws: 150 }); W('flU', Object.assign({}, FL, { w1: -112, w2: -72, w3: -88, wp: -96, ws: 176 })); W('flU2', { w1: -122, w2: -84, w3: -106, wp: -118, ws: 170 }, 'flU');
  W('flD', Object.assign({}, FL, { ba: -28, hy: -86, w1: 76, w2: 34, w3: 58, wp: 66, ws: 140, nx: -26, fx: -30, ny: 20, fy: 24 })); W('flD2', { w1: 96, w2: 52, w3: 84, wp: 96, ws: 150 }, 'flD');
  W('flG', Object.assign({}, FL, { ba: -14, hx: 34, hy: -74, nb: -10, w1: -160, w2: -28, w3: -140, wp: -160, ws: 172, nx: -34, ny: 26, fx: -40, fy: 30 }));
  W('dvA', Object.assign({}, FL, { ba: 40, hx: 34, hy: -34, nb: 40, ne: 74, ha: 80, w1: -150, w2: -96, w3: -132, wp: -120, ws: -164, nx: -26, ny: 66, fx: -30, fy: 72, by: 62, eg: 1 })); W('dvB', { ba: 72, hx: 22, hy: -12, nb: 82, ne: 88, ha: 88, w1: -120, w2: -88, w3: -98, wp: -94, ws: -110, nx: -14, ny: 98, fx: -18, fy: 104, by: 74, bx: 2 }, 'dvA');
  W('dvE', { ba: 66, by: 58, bx: 4, hx: 20, hy: -17, nb: 70, ne: 88, ha: 90, w1: -118, w2: -80, w3: -92, wp: -90, ws: -106, nx: -10, ny: 82, fx: -18, fy: 88, eg: 1 }); W('dvF', { by: 54, ba: 56, nx: -20, ny: 60, fx: -8, fy: 70, w1: -140, w2: -60, w3: -100, wp: -100, ws: -140 }, 'dvE');
  W('dvG', { by: 44, ba: 40, hx: 20, hy: -14, nb: 40, ne: 84, ha: 90, nx: -14, fx: -2, w1: -160, w2: -30, w3: -120, wp: -140, ws: 170 }); W('dvH', { by: 48, ba: -36, hx: 10, hy: -98, nb: -80, ne: -8, ha: -14, nx: -8, fx: 6, w1: -150, w2: -20, w3: -130, wp: -150, ws: 160 });
  // startled; and upset, every feather up
  W('scA', { by: 52, ba: -46, bx: -8, hx: 4, hy: -98, nb: -80, ha: -4, nx: -8, fx: 8, fy: 12, w1: -156, w2: -40, w3: -130, wp: -140, ws: 164, eg: 1, fw: -40 }); W('ruf', { by: 45, ba: -34, hx: 4, hy: -78, nb: -8, ha: 2, nx: -7, fx: 9, w1: -142, w2: -58, w3: -112, wp: -130, ws: 168, wl: 1.12, ruf: 1, eg: 1, fw: -58 });
  // Low Water: the wings up and beaten down once; it sinks, looks at itself, and goes in
  W('lwR', { by: 48, ba: -40, hx: 14, hy: -94, w1: -132, w2: -80, w3: -100, wp: -112, ws: 178, wl: 1.3, nx: -6, fx: 7 }); W('lwU', { by: 54, w1: -112, w2: -74, w3: -84, wp: -88, ws: -168, hy: -104, ba: -48 }, 'lwR'); W('lwD', { by: 33, ba: -8, hx: 26, hy: -62, nb: -10, w1: 70, w2: 24, w3: 44, wp: 48, ws: 140, wl: 1.3, nx: -10, fx: 14 });
  W('lwS', { by: 47, ba: -26, hx: 16, hy: -90, nb: -44, ha: 10, fx: 8, fy: 0, nx: -4 }); W('lwS2', { by: 42, ba: -12, hx: 34, hy: -62, nb: -30, ne: 60, ha: 70, eg: 1 }, 'lwS'); W('lwN', { by: 50, ba: -30, hx: 16, hy: -96, nb: -60, ne: 60, ha: 76, w1: -140, w2: -60, w3: -120, wp: -120, ws: 170 }, 'lwS'); W('lwG', { by: 20, ba: 76, bx: 6, hx: 22, hy: 30, nb: 80, ne: 88, ha: 90, nx: -10, ny: 60, fx: -16, fy: 66, w1: -110, w2: -86, w3: -94, wp: -92, ws: -106 });
  W('lwT', { by: 47, ba: -34, hx: 8, hy: -92, nb: -70, ne: 20, ha: 26, nx: -5, fx: 7 });
  // falling
  W('hurt', { by: 47, ba: -46, bx: -10, hx: -2, hy: -91, nb: -60, ne: -20, ha: -18, nx: -8, fx: 10, w1: -168, w2: 6, w3: 172, wp: 176, ws: 160 });
  W('fa1', { by: 44, ba: -50, hx: -8, hy: -98, nb: -96, ne: -30, ha: -40, nx: -8, fx: 12, w1: -150, w2: -60, w3: -120, wp: -130, ws: 170 }); W('fa2', { by: 36, ba: -12, hx: 34, hy: -56, nb: -40, ne: 50, ha: 60, nx: -10, fx: 18, w1: 150, w2: 50, w3: 120, wp: 122, ws: 130 }); W('fa3', { by: 14, ba: 2, hx: 48, hy: -20, nb: -30, ne: 30, ha: 36, nx: -22, fx: 24, w1: -172, w2: -14, w3: -160, wp: -172, ws: 172, wl: 1.15 });
  W('fa4', { by: 9, ba: 4, hx: 60, hy: -5, nb: -8, ne: 10, ha: 6, nx: -24, fx: 26, w1: 178, w2: 4, w3: 176, wp: 178, ws: 170, wl: 1.35 }, 'fa3'); W('fa5', { drop: 34 }, 'fa4');
}
const HRN_NECK = 62;
// the neck: always the same length. When its head comes in close the rest of it has to go somewhere, and that's the S
function hrnNeck(B, H, nb, ne) {
  let dx = H.x - B.x, dy = H.y - B.y, D = Math.hypot(dx, dy); if (D > HRN_NECK) { const k = HRN_NECK / D; H = { x: B.x + dx * k, y: B.y + dy * k }; D = HRN_NECK; } const u = castAt(B, nb), w = castAt(H, ne + 180), at = d => { const P = [], a = u(d), b = w(d * 0.92); for (let i = 0; i <= 14; i++) { const t = i / 14, s = 1 - t; P.push({ x: s * s * s * B.x + 3 * s * s * t * a.x + 3 * s * t * t * b.x + t * t * t * H.x, y: s * s * s * B.y + 3 * s * s * t * a.y + 3 * s * t * t * b.y + t * t * t * H.y }); } return P; }, len = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y); return s; };
  let lo = 0, hi = 90; if (D < HRN_NECK - 0.5) for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (len(at(m)) < HRN_NECK) lo = m; else hi = m; } return { P: at(lo), H };
}
const hrnBody = p => { const c = { x: p.bx + p.lean * 0.5, y: -p.by + p.drop }, u = castAt(c, p.ba + p.tip * 0.3); return { c, u, neck: u(13, -2), sh: u(7, -5), hip: u(-5, 4) }; };
const hrnHead = p => { const G = hrnBody(p), N = hrnNeck(G.neck, { x: p.hx + p.lean, y: p.hy + p.drop - p.tip * 0.2 }, p.nb, p.ne); return { G, N, H: N.H, tip: castAt(N.H, p.ha + p.tip)(34) }; };
function hrnFeet(p) { const k = p.wg, f = ph => { const z = ((ph % 1) + 1) % 1; return z < 0.6 ? { x: lerp(17, -17, z / 0.6), up: 0 } : { x: lerp(-17, 17, smooth((z - 0.6) / 0.4)), up: 22 * Math.sin(Math.PI * (z - 0.6) / 0.4) }; }, a = f(p.wk), b = f(p.wk + 0.5); return { n: { x: lerp(p.nx, a.x, k), y: -lerp(p.ny, a.up, k) }, f: { x: lerp(p.fx, b.x, k), y: -lerp(p.fy, b.up, k) } }; }
function hrnLeg(hip, f, R, far) {
  const D = Math.hypot(f.x - hip.x, f.y - hip.y), A = clbBend(hip, f, 24, 27, 1), up = f.y < -2;          // (its knee is up inside its feathers: this is its ankle, and it bends back)
  prPart(); prCap(clbMix(hip, A, 0.25), clbMix(hip, A, 0.62), 4.6, 2, far ? HRN_R.covF : HRN_R.arm); wndStrokes(far ? HRN_R.covF : HRN_R.arm, Math.atan2(A.y - hip.y, A.x - hip.x), { len: 6, wid: 0.9, seed: 9 });
  prPart(); prCap(clbMix(hip, A, 0.5), A, 1.5, 1.2, R); prCap(A, f, 1.4, 1.1, R); prPart(); prEll(A, 2, 1.8, R); for (let i = 1; i < 6; i++) prDot(clbMix(A, f, i / 6), R.d); void D;
  if (up) { const u = castAt(f, 72 + Math.atan2(f.y - A.y, f.x - A.x) / D2R * 0.12); for (const [d, l] of [[-16, 9], [2, 11], [20, 9]]) { const e = castAt(f, 78 + d); prPart(); prCap(f, e(l * 0.6), 0.9, 0.8, R); prCap(e(l * 0.6), clbOff(e(l), -1.5, 0), 0.8, 0.5, R); } void u; } else { for (const [x, y] of [[13, 0.4], [10, -1.2], [8, 1.6], [-7, 0.2]]) { prPart(); prCap({ x: f.x, y: -1.2 }, { x: f.x + x, y: -0.8 + y * 0.5 }, 1, 0.6, R); } }
}
function hrnTent(p, G) {          // (its wings all the way round somebody, seen from in front: the far side of it, dark, and the top)
  const k = clamp(p.cn, 0, 1.1), T = { x: 15, y: -134 }, R = 55 * k, hem = -34 - 34 * (1 - k), n = 17, at = (i, y) => { const a = lerp(-1, 1, i / n), sag = Math.sin(Math.acos(clamp(a, -1, 1))); return { x: T.x + a * R * Math.pow(clamp((y - T.y) / (hem - T.y), 0, 1.1), 0.42), y: y + sag * 5 * (y > hem - 2 ? 1 : 0) }; };
  const shell = (R1, r0, r1, dark) => { for (let j = 0; j < n; j++) { const i = dark ? j : (j % 2 ? n - 1 - (j >> 1) : j >> 1), y0 = lerp(T.y, hem, r0), y1 = lerp(T.y, hem, r1) + 7 * hash2(i, 3, 5) * (dark ? 1 : 0.6); const A = at(i, y0), B = at(i + 1, y0), C = at(i + 1, y1), D = at(i, y1), ym = lerp(y0, y1, 0.5); prPart(); prNoRim(); prPoly([A, B, at(i + 1.1, ym), C, { x: (C.x + D.x) / 2, y: Math.max(C.y, D.y) + 5 }, D, at(i - 0.1, ym)], R1(i), 0.7); prLine({ x: (A.x + B.x) / 2, y: y0 }, { x: (C.x + D.x) / 2, y: y1 + 2 }, R1(i).d, true); } };
  shell(i => (Math.abs(i - 8) < 6 ? HRN_R.blk : HRN_R.priF), 0, 1, true); return () => { shell(i => HRN_R.pri, 0, 0.24); shell(i => (i % 3 ? HRN_R.sec : HRN_R.pri), 0, 0.17); shell(() => HRN_R.cov, 0, 0.1); for (let i = 0; i < 9; i++) { const a = -200 + i * 27.5; sfkFeather({ x: T.x + (i - 4) * 1.2, y: T.y + 4 }, a < -90 ? 180 - (i * 16) + 0 : (8 - i) * 16, 12, 2.4, i % 2 ? HRN_R.arm : HRN_R.cov, 0, 0.6); } void G; };
}
function hrnDraw(p, st) {
  const { G, N } = hrnHead(p), F = hrnFeet(p), K = HRN_R, tent = p.cn > 0.25; prBegin(-190, -200, 190, 40); let top = null; if (tent) top = hrnTent(p, G);
  const bob = p.wg * 1.5 * Math.sin(p.wk * TAU * 2), hip = clbOff(G.hip, 0, bob); hrnLeg(clbOff(hip, 1, -1), F.f, K.legF, true);
  const folded = Math.abs(((p.w2 - 14 + 540) % 360) - 180) < 24 && p.w1 > 120, fw = far => (far ? p.fw : 0), W = (S, far) => sfkWing(S, { a1: p.w1 + fw(far), a2: p.w2 + fw(far), a3: p.w3 + fw(far), pri: p.wp + fw(far), sec: p.ws + fw(far), l1: 13, l2: 19, l3: 13, fp: (folded ? 25 : 37) * p.wl, fs: (folded ? 21 : 26) * p.wl, wp: folded ? 2.2 : 3, curl: p.sw * 1.4, mid: 0.5, n1: folded ? 6 : 9, n2: 8 }, far ? { pri: K.priF, sec: K.secF, cov: K.covF, arm: K.covF } : { pri: K.pri, sec: K.sec, cov: K.cov, arm: K.arm });
  if (!tent && !folded) W(clbOff(G.sh, 3, -2), true);
  // tail, then the body: one long egg, its thighs, and the feathers lying back along it
  const u = G.u; for (let i = 4; i >= 0; i--) sfkFeather(u(-15, -2 + i * 1.1), p.ba + 172 + i * 4 - p.sw * 0.6, 19, 2.4, i % 2 ? K.sec : K.pri, 0, 0.9);
  const m = (a, b, c, d, r, q, z) => { const A = u(a, b), B = u(c, d); return [A.x, A.y, B.x, B.y, r, q, z]; }; wndSculpt([{ m: [m(-14, -1, 2, 0, 4.5, 9.6, 0), m(0, 0, 11, -1, 9.8, 7.4, 0.5), m(9, -1, 14, -3, 6.5, 5, 1)], k: 0.5, fur: (p.ba + 176) * D2R, len: 7, tuft: 1 + Math.round(p.ruf * 5) }], HRN_T, { ax: G.c.x, ay: G.c.y, step: 2.6 });
  hrnLeg(hip, F.n, K.leg, false); { const c = u(8, -6); prPart(); prNoRim(); prEll(c, 5, 3.4, K.blk); for (const d of [0, 4, 8]) sfkFeather(u(4 - d, -6), p.ba + 166 - d + p.sw, 14, 1.6, K.pale, 0, 0.3); }
  if (!tent && folded) W(G.sh, false);
  // the long feathers on its chest: weed hanging in a current that isn't there
  for (const [i, L0] of [[7, 9], [6, 14], [0, 12], [5, 19], [1, 18], [4, 24], [2, 23], [3, 29]]) { const a = u(14 - i * 1.9, 2 + i * 0.5), s = p.cp + p.sw * 0.8, P = []; for (let j = 0; j <= 6; j++) { const k = j / 6; P.push({ x: a.x + (3 - i) * 0.55 * Math.sin(k * Math.PI) + s * k * k * (L0 / 13) + Math.sin(k * 4 + i * 2) * 0.7, y: a.y + L0 * k * (1 - Math.min(0.3, Math.abs(s) * 0.03) * k) }); } prPart(); prNoRim(); prChain(P, [2, 2, 1.7, 1.4, 1, 0.7, 0.4], i % 3 === 1 ? K.cov : K.pale); }
  // the neck
  const C = N.P, nn = C.length; clbLimb(C, C.map((_, i) => lerp(5, 2.9, Math.min(1, i / 6)) + p.ruf * 1.6 * Math.sin(Math.PI * i / nn)), (x, y, l) => HRN_NT[clamp(Math.round(l * 5.4 + (hash2(Math.floor(x / 2), Math.floor(y / 3), 6) - 0.5) * 0.9), 0, 5)]);
  for (let i = 1; i < nn - 2; i++) { const a = C[i], b = C[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L, sd = 1; for (const [d, c] of [[1.6, HRN_T[0]], [2.4, HRN_T[1]]]) if (i % 3 || d < 2) prDot({ x: a.x + nx * d * sd, y: a.y + ny * d * sd }, c); prDot({ x: (a.x + b.x) / 2 + nx * 1.6, y: (a.y + b.y) / 2 + ny * 1.6 }, HRN_T[0]); }
  if (p.ruf > 0.3) for (let i = 2; i < nn - 1; i++) { const a = C[i], b = C[i + 1] || C[i], an = Math.atan2(b.y - a.y, b.x - a.x) / D2R; prPart(); prNoRim(); prCap(a, castAt(a, an - 128)(4 + 6 * p.ruf), 1.2, 0.5, K.pale); }
  // the head: white, a black band over the eye that runs off the back of it into two long plumes; the bill
  const h = castAt(N.H, p.ha + p.tip), q = N.H; for (const [s, L, w] of [[-2.6, 32, 1.5], [-1.4, 26, 1.2]]) { const a = h(-4, s), P = []; for (let j = 0; j <= 6; j++) { const k = j / 6, an = (p.ha + p.tip + 180 - 14 - p.ruf * 36 + p.pl * k * (s < -2 ? 1 : 0.7)) * D2R; P.push({ x: a.x + Math.cos(an) * L * k, y: a.y + Math.sin(an) * L * k + 7 * k * k * (1 - p.ruf) }); } prPart(); prNoRim(); prChain(P, [w, w, w * 0.9, w * 0.8, w * 0.7, 0.6, 0.5], K.blk); }
  prPart(); prCap(h(-3, -0.4), h(4, 0.4), 4.4, 3.3, K.pale); prPart(); prPoly([h(4, -2.6), h(18, -1.5), h(33, 0.3), h(18, 1.4), h(4, 2.8)], K.bill, 0.7); prLine(h(5, -2), h(24, -0.7), K.horn.m, true); prLine(h(5, -1.2), h(16, -0.8), K.horn.l, true); prLine(h(6, 1.8), h(26, 0.7), K.bill.m, true);
  prPart(); prNoRim(); prPoly([h(-7, -3.4), h(1, -4.4), h(4.5, -2.4), h(1, -1.6), h(-6, -1.4)], K.blk, 0.6); clbSpeck(h(2.2, -0.6), HRN_EYE[0], 0, true); clbSpeck(h(3.2, -0.6), HRN_EYE[0], 0, true); clbSpeck(h(2.4, 0.4), HRN_EYE[0], 0, true); clbSpeck(h(3, 0.2), HRN_EYE[1], 0, true); if (p.eg > 0.5) clbSpeck(h(2, -1.4), HRN_EYE[2], 0, true); void q;
  if (tent) top(); else if (!folded) W(G.sh, false); a4Lit('shore');
}
sfkArt('heron', HRN_POSES, hrnDraw, { rim: '#d8fff0', piv: 46, hitY: 48, stride: 68, smooth: { hold: { by: 0.4, hy: 0.6 } },
  wants: v => v.u.hrnRuf, wantPose: () => 'ruf',
  live(p, q, k, v, t, M) {
    // it breathes, and now and then looks at the water with one eye, then the other. Its neck goes a little to one side and back, all in one piece, and its head stays
    p.by += 0.6 * Math.sin(q * 1.2); p.cp += 1.2 * Math.sin(q * 0.9); p.pl += 3 * Math.sin(q * 0.7); const c = q % 9; if (c > 3 && c < 6.4) { const z = smooth(clamp((c - 3) / 0.7, 0, 1)) * (1 - smooth(clamp((c - 5.6) / 0.7, 0, 1))) * k; p.hx += 9 * z; p.hy += 13 * z; p.ha += 46 * z; p.ne += 40 * z; p.ba += 8 * z; } else if (c > 7.2) { const z = Math.sin((c - 7.2) / 1.8 * TAU) * k; p.bx += 3 * z; } void M;
    if (v && v.u.hrnRuf) { p.w1 += 5 * Math.sin(t * 9); p.wp += 6 * Math.sin(t * 9 - 0.6); p.hy += 1.6 * Math.sin(t * 9); }
  },
  state(v, p, t, a) {
    hrnPool(v); const G = hrnHead(p), S = v.hrS || (v.hrS = { x: v.x, y: 0, a: 0, da: 0, t }), n = Math.min(12, Math.round((t - S.t) * 60)); S.t = t; const m = p.fl > 0.5 ? -1 : 1, hx = v.x + m * G.H.x, hy = G.H.y + (v.lift || 0), dx = clamp(hx - (S.hx ?? hx), -40, 40), dy = clamp(hy - (S.hy ?? hy), -40, 40); S.hx = hx; S.hy = hy;
    for (let i = 0; i < n; i++) { S.da += -0.06 * S.a - 0.2 * S.da - (dx * m * 0.5 + dy * 0.9) / Math.max(1, n) * 0.5; S.a = clamp(S.a + S.da, -70, 70); } p.pl += S.a; p.cp = clamp(p.cp + p.sw * 0.6, -9, 9); void a;
    v.hrTip = jgWorld(v, p, G.tip); v.hrHd = jgWorld(v, p, G.H); if (a && a.actor === v.u) clbTrail(v, t, v.hrHd, v.hrTip);
  },
  art: { tall: 104, wide: 56, front: 12, mass: 1, face: { x: 14, y: -88 }, hitX: 2, hurt: (h, p) => ({ ba: p.ba - 16, bx: p.bx - 7, hx: p.hx - 15, hy: p.hy - 5, ha: p.ha - 24, w1: -168, w2: 6, w3: 172, wp: 176, ws: 160 }) } });
