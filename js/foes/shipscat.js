'use strict';
// THE SHIP'S CAT (area 5 act 2, plan 77 number 13), drawn. What it does: shipscat-moves.js. The look is tools/area5looks/commons2.js's: a ginger tabby with white feet, on somebody's rope.
// A real one: a spine that bends, shoulders that sit under the skin, elbows that go back and knees that go forward, and a hock near enough to the floor that it could be taken for a heel.
// It walks one foot at a time, trots two and two, and gallops with its back.

const SHC = { fur: a5R(['#4c1c0c', '#8c3c10', '#d4701c', '#f8a840', '#ffd888', '#fff4cc']), far: a5R(['#381408', '#682c10', '#9c5018', '#c47c30', '#dc9c50']), stripe: a5R(['#34100c', '#642410', '#9c4414', '#cc6c20', '#e89040']), stripeF: a5R(['#280c0a', '#481a0c', '#703010', '#944c1c', '#a86428']), white: a5R(['#8c7c84', '#ccc0bc', '#fcf4e4', '#ffffff', '#ffffff']), whiteF: a5R(['#6c6070', '#988c98', '#c4b8b8', '#dcd4cc']), pink: a5R(['#a04848', '#e08480', '#ffb8ac']) }, SHC_K = 0.7;
// px py: its hips. cx cy: its chest. ar: how far its back goes up between them. mx my: its head; ht: tipped, + nose down; tn: which way it looks, 0 at us, 1 along, -1 back over its shoulder
// ax ay: the near front foot, ox oy the far one, jx jy the near back foot, qx qy the far one; jh: how upright the back feet are, 0 flat on the floor from toe to hock, 90 on its toes
// t1 t2 t3 t4: the tail, which way each quarter goes (0 forward, 90 down, 180 back, -90 up); tl how long a quarter is; tz: 1 it comes round in front; sh: which way the tip is going
// ea: ears back; ey: eyes shut; pu: how big the black of them is; fu: fur up; aw: toes spread; gp: how much it's a gallop
const SHC_B = Object.assign({}, EDG_STAND, { px: -11, py: -20, cx: 9, cy: -20, ar: 1, mx: 19, my: -30, ht: 0, tn: 0.5, ax: 11, ay: 0, ox: 8, oy: 0, jx: -13, jy: 0, qx: -9, qy: 0, jh: 68, t1: -150, t2: -118, t3: -92, t4: -50, tl: 8.4, tz: 0, sh: 0, ea: 0, ey: 0, pu: 0.4, fu: 0, aw: 0, gp: 0, lean: 0, tip: 0, drop: 0, nt: 1 });
const SHC_POSES = {};
{
  const P = SHC_POSES, W = (n, o, m) => { P[n] = Object.assign({}, SHC_B, m && P[m], o); };
  // on its rope, feet under, tail round
  W('idle', { px: -12, py: -9, cx: 7, cy: -10.4, ar: 2.4, mx: 13.4, my: -21, ht: 3, tn: 0.06, ax: 14.4, ay: 0, ox: 9, oy: 0, jx: -4, jy: 0, qx: -1, qy: 0, jh: 6, t1: 128, t2: 40, t3: 4, t4: -14, tl: 8, tz: 1 });
  W('guard', { my: -22, ea: 0.3, pu: 0.2 }, 'idle'); W('up', {}); W('walk', { mx: 20, my: -27, tn: 0.72, ht: 4 }); W('hurt', { py: -12, cy: -11, my: -17, mx: 15, ea: 1, fu: 1, t1: 170, t2: 178, t3: 184, t4: 178, jh: 30, pu: 1 });
  W('st', { px: -8, py: -8, cx: 2.6, cy: -18.4, ar: 1.6, mx: 6.4, my: -31.4, ht: 2, tn: 0.4, ax: 7.6, ay: 0, ox: 3.6, oy: 0, jx: 1.4, jy: 0, qx: 4, qy: 0, jh: 5, t1: 148, t2: 34, t3: 4, t4: -12, tl: 8.4, tz: 1 }); W('stL', { tn: -0.8, ht: -2, mx: 5.4, ea: 0.1, t4: -46 }, 'st');
  W('cr', { px: -10, py: -13, cx: 8, cy: -10.6, ar: 1.4, mx: 16.6, my: -18.6, ht: 4, tn: 0.6, ax: 13, ox: 9, jx: -7, qx: -4, jh: 26, t1: 166, t2: 172, t3: 180, t4: 196, pu: 0.8 });
  // the back end goes from side to side. The front end isn't in on it
  W('wgA', { px: -11, py: -14.4, cx: 6.4, cy: -8.4, mx: 15.6, my: -14.4, ht: -2, tn: 0.8, ax: 13, ox: 9, jx: -10, jy: 0, qx: -5, qy: -1.6, jh: 34, t1: 168, t2: 176, t3: 184, t4: 214, pu: 1, ea: 0.1 }, 'cr'); W('wgB', { px: -8.8, py: -13.4, jx: -8, jy: -1.6, qx: -7, qy: 0, t3: 172, t4: 150 }, 'wgA'); W('wgC', { px: -13, py: -10.6, cx: 4, cy: -8, mx: 13, my: -13.4, jx: -10, qx: -7, qy: 0, jh: 14, ar: 2.4 }, 'wgA');
  W('lpA', { px: -7, py: -19, cx: 11, cy: -28, ar: -1.6, mx: 20.6, my: -36, ht: -14, tn: 0.86, ax: 24, ay: -31, ox: 21, oy: -27, jx: -20, jy: -1, qx: -17, qy: 0, jh: 62, t1: 158, t2: 166, t3: 176, t4: 190, pu: 1, ea: 0.3 }); W('lpB', { px: -10, py: -25, cx: 9, cy: -21, ar: 2.6, mx: 18.4, my: -27, ht: 12, tn: 0.84, ax: 20, ay: -7, ox: 16.6, oy: -8.4, jx: -9, jy: -11, qx: -12, qy: -12, jh: 58, t1: -166, t2: -146, t3: -128, t4: -112, pu: 1, ea: 0.3 });
  W('ld', { px: -10, py: -18, cx: 7.4, cy: -12, ar: 2.8, mx: 16, my: -19, ht: 8, tn: 0.7, ax: 13, ox: 9.6, jx: -5, qx: -8, jh: 44, t1: -146, t2: -118, t3: -100, t4: -70, pu: 0.7 });
  W('knA', { px: -11, py: -16.4, cx: 6.6, cy: -15.4, ar: 2, mx: 13.6, my: -23, ht: 12, tn: 0.44, ax: 13, ay: 0, ox: 9.6, oy: -4.6, jx: -10, qx: -6, jh: 40, ey: 0.7, t1: -140, t2: -112, t3: -96, t4: -60 }); W('knB', { ax: 11.4, ay: -4.6, ox: 11.6, oy: 0, cy: -14.8, my: -22.4 }, 'knA');
  // a ball with ears
  W('curl', { px: -7, py: -7.8, cx: 5.4, cy: -7.6, ar: 3.2, mx: 9.4, my: -9.2, ht: 20, tn: 0.24, ax: 13, ay: -0.4, ox: 9, oy: 0, jx: 3, jy: 0, qx: 5, qy: 0, jh: 4, t1: 112, t2: 22, t3: -2, t4: -22, tl: 8, tz: 1, ey: 1 }); W('curT', { t4: -64, t3: -14, ea: 0.7, my: -9.8 }, 'curl'); W('wake', { mx: 11.4, my: -17.4, ht: 4, ey: 0.45, tn: 0.3, cy: -9 }, 'curl');
  // the paw. It takes its time about it, and then it doesn't
  W('pwA', { ax: 13.6, ay: -11, cx: 2, cy: -18.8, mx: 5.4, my: -31.8, ht: 4, tn: 0.6, ea: 0.2, t4: -40, aw: 0.2 }, 'st'); W('pwB', { ax: 11.4, ay: -25, cx: 0.4, cy: -19.4, mx: 2.6, my: -32.4, ht: 8, tn: 0.7, ea: 0.75, pu: 0.1, t3: -10, t4: -74, aw: 0.7 }, 'st'); W('pwC', { ax: 25, ay: -20.4, cx: 6, cy: -17.8, mx: 9.4, my: -29.6, ht: 10, tn: 0.8, ea: 1, pu: 0.1, t3: 14, t4: 24, aw: 1 }, 'st');
  W('wsA', { ax: 13.4, ay: -25, mx: 7.6, my: -29.4, ht: 16, tn: 0.4, ey: 1 }, 'st'); W('wsB', { ax: 12.4, ay: -33, mx: 7, my: -28.6, ht: 26, tn: 0.3, ey: 1, ea: 0.6 }, 'st');
  // for no reason
  W('wd', { px: -11, py: -15, cx: 7, cy: -12, mx: 15, my: -21.6, ht: -4, tn: 0.24, ax: 12, ox: 8, jx: -8, qx: -5, jh: 34, t1: -170, t2: -164, t3: -168, t4: -150, pu: 1, ea: 0.55, fu: 0.8 }); W('rn', { px: -11.6, py: -17, cx: 9.4, cy: -17, ar: 0.6, mx: 20.4, my: -23.4, ht: 4, tn: 0.92, ax: 14, ox: 11, jx: -12, qx: -9, jh: 54, t1: -172, t2: 176, t3: 170, t4: -176, pu: 1, ea: 0.8, fu: 0.8, gp: 1 }); W('sk', { px: -6, py: -9.6, cx: 8, cy: -15.6, ar: 1, mx: 15, my: -25, ht: -8, tn: 0.8, ax: 19.6, ox: 16, jx: 3.6, qx: 0.6, jh: 8, t1: -140, t2: -112, t3: -110, t4: -130, pu: 1, ea: 0.6, fu: 0.7 });
  // under the arms. It goes on longer than you'd think
  W('hg', { px: -1.6, py: -18, cx: 1, cy: -41, ar: 0, mx: 4.4, my: -51.6, ht: 4, tn: 0.16, ax: 11, ay: -46, ox: 8, oy: -43, jx: 6, jy: -1, qx: 2, qy: 0, jh: 72, t1: 104, t2: 92, t3: 82, t4: 50, ea: 0.5, pu: 0.1 });
  W('gz', { px: -11, py: -17.4, cx: 8, cy: -14.6, ar: 3.4, mx: 18.4, my: -20.4, ht: 2, tn: 0.94, ax: 13, ox: 8, jx: -13, qx: -8, jh: 56, t1: 172, t2: 150, t3: 158, t4: 200, pu: 0.6, ea: 0.45, fu: 0.8 });
  // a proper stretch: the front half, and then the back
  W('sbA', { px: -9, py: -21.4, cx: 9, cy: -8.4, ar: -2.6, mx: 17, my: -17, ht: -16, tn: 0.5, ax: 26, ox: 22.6, jx: -12, qx: -8, jh: 76, ey: 1, t1: -128, t2: -96, t3: -66, t4: -20 }); W('sbB', { px: -5, py: -17, cx: 14, cy: -20, ar: -1.4, mx: 23, my: -30, ht: -14, tn: 0.7, ax: 14, ox: 11, jx: -29, jy: -3, qx: -8, jh: 22, ey: 0.7, t1: 172, t2: 166, t3: 172, t4: -170 });
  W('daze', {}, 'curl');
}
const shcG = q => ({ x: q.x * SHC_K, y: q.y * SHC_K });
// where a foot is in its step. z 0..1. on: how much of the step it's on the floor, r: how far it reaches, up: how high it's lifted
const shcFoot = (z, on, r, up) => { z -= Math.floor(z); if (z < on) return { x: lerp(r, -r, z / on), y: 0, s: 0 }; const k = (z - on) / (1 - on); return { x: lerp(-r, r, smooth(k)), y: -up * Math.sin(Math.PI * k), s: Math.sin(Math.PI * k) }; };
function shcRig(p) {
  const w = (p.wg || 0) * (1 - p.gp), g = p.gp, ph = p.wk || 0, tr = p.trt || 0, dn = p.drop + p.lean * 0.05;
  let px = p.px, py = p.py + dn, cx = p.cx, cy = p.cy + dn, ar = p.ar, mx = p.mx, my = p.my + dn, ht = p.ht + p.tip * 0.5, A = { x: p.ax, y: p.ay }, O = { x: p.ox, y: p.oy }, J = { x: p.jx, y: p.jy }, Q = { x: p.qx, y: p.qy }, hj = p.jh, hq = p.jh;
  const mix = (P, f, ox, k) => { P.x = lerp(P.x, ox + f.x, k); P.y = lerp(P.y, f.y, k); };
  if (w > 0) {          // one, and one, and one, and one; or two and two if it's going anywhere
    const on = lerp(0.62, 0.5, tr), r = lerp(7, 9, tr), up = lerp(3.4, 5, tr), S = [0, lerp(0.25, 0.52, tr), 0.5, lerp(0.75, 0.02, tr)], f = S.map(s => shcFoot(ph + s, on, r, up)); mix(J, f[0], -12.4, w); mix(A, f[1], 10.6, w); mix(Q, f[2], -10, w); mix(O, f[3], 8.4, w); hj = lerp(hj, 66 - f[0].x * 2.2 + 10 * f[0].s, w); hq = lerp(hq, 66 - f[2].x * 2.2 + 10 * f[2].s, w);
    const b = Math.cos(ph * TAU * 2 + 0.6); py += w * 0.8 * b; cy += w * 0.8 * Math.cos(ph * TAU * 2 + 2.2); my += w * 0.35 * b; ar += w * 0.4 * Math.sin(ph * TAU);
  }
  if (g > 0.01) {          // the back does it: folded up with all four feet together, and then as long as it goes
    const z = p.gph || 0, f = [0.54, 0, 0.64, 0.12].map((s, i) => shcFoot(z + s, 0.3, i % 2 ? 14 : 13, i % 2 ? 8 : 6)); mix(J, f[0], -9, g); mix(A, f[1], 12, g); mix(Q, f[2], -6, g); mix(O, f[3], 9, g); hj = lerp(hj, 58 - f[0].x * 2, g); hq = lerp(hq, 58 - f[2].x * 2, g);
    const c = Math.cos((z + 0.08) * TAU); ar += g * (1.4 - 4.4 * c); px += g * -2.2 * c; cx += g * 2.2 * c; py += g * (-1.6 - 2.6 * Math.sin(z * TAU + 0.5)); cy += g * (-1.6 + 2.6 * Math.sin(z * TAU + 0.5)); mx += g * 1.8 * c; my += g * -1.4;
  }
  const H = { x: px, y: py }, C = { x: cx, y: cy }, a = Math.atan2(cy - py, cx - px), M = { x: (px + cx) / 2 + Math.sin(a) * ar, y: (py + cy) / 2 - Math.cos(a) * ar };
  const u = clbFrame(C, a / D2R), hu = clbFrame(H, a / D2R), leg = (P, h) => ({ hock: { x: P.x - Math.cos(h * D2R) * 6.6, y: P.y - 1.6 - Math.sin(h * D2R) * 6.6 }, paw: { x: P.x, y: P.y - 1.6 } });
  const tr0 = hu(-6, -2.4), T = [tr0], an = [p.t1, p.t2, p.t3, p.t4]; for (let i = 0; i < 4; i++) { const q = T[i], b = (an[i] + p.sh * (i - 0.5) * 9 + p.sw * 0.5 * i) * D2R; T.push({ x: q.x + Math.cos(b) * p.tl, y: Math.min(q.y + Math.sin(b) * p.tl, 1.4) }); }
  return { H, C, M, a: a / D2R, head: { x: mx, y: my }, ht, A: { x: A.x, y: A.y - 1.7 }, O: { x: O.x, y: O.y - 1.7 }, J: leg(J, hj), Q: leg(Q, hq), sN: u(1, 2), sF: u(3, 2), hN: hu(-1, 1), hF: hu(2, 1), T, back: hu(3, -6) };
}
const shcPaw = p => shcG(shcRig(p).A), shcNose = p => { const r = shcRig(p), h = clbFrame(r.head, r.ht); return shcG(h(4 + 4 * p.tn, 2)); };
function shcDraw(p) {
  prBegin(-46, -58, 46, 8); const R = SHC, K = SHC_K, r = shcRig(p), cap = (a, b, ra, rb) => ['c', shcG(a), shcG(b), ra * K, rb * K], mass = (T, M, o) => a5Mass(T, M, o), fu = p.fu, inv = f => (x, y) => f(x / K, y / K), recol = (M, f) => a5Recol(M, inv(f)), ln = (P, k) => a5Ln(P.map(q => shcG(a5P(q))), k, false);
  const tail = () => { const S = a5Sp(r.T.map(q => [q.x, q.y]), 8, true); a5cTube(r.T.map(shcG), u => (3 - 0.7 * u + fu * 2.2 * Math.sin(Math.PI * clamp(u * 0.9 + 0.08, 0, 1))) * K, R.fur, { dir: 1.2, len: 4, wid: 1.2, grain: 0.18 + 0.12 * fu, amb: p.tz > 0.5 ? 0.24 : 0.1 }); recol(R.fur, (x, y) => { const [u] = a5cSide(S, x, y); return u > 0.86 ? R.white : (u * 8.5) % 1 < 0.36 ? R.stripe : null; }); };
  const banded = (M, S, a, b) => recol(M, (x, y) => { const d = (x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y), n = Math.hypot(b.x - a.x, b.y - a.y) || 1; return ((d / n + 40) % 4.4) < 1.5 ? S : null; });
  const paw = (P, M, up, k) => { const t = up ? 0 : 1.5; mass([['c', shcG({ x: P.x - 0.4, y: P.y }), shcG({ x: P.x + t, y: P.y + 0.3 }), 2.6 * k * K, 2.3 * k * K]], M, { grain: 0, amb: 0.2 }); if (M === R.white) { const q = shcG({ x: P.x + 2.6, y: P.y + 0.6 }); a5Dot(q.x, q.y, M.t[1]); } };
  const hind = (h, L, M, S, W, amb, far) => { const k = clbBend(h, L.hock, 9.8, 9.4, -1); mass([cap(h, k, far ? 5.6 : 6.6, 3.6), cap(k, L.hock, 3.3, 2)], M, { dir: 1.1, len: 4, wid: 1.3, grain: 0.18, amb }); banded(M, S, h, k); mass([cap(L.hock, L.paw, 1.9, 2.1)], M, { grain: 0.06, amb }); recol(M, (x, y) => (Math.hypot(x - L.paw.x, y - L.paw.y) < 3.4 ? W : null)); paw(L.paw, W, false, 1); };
  const front = (h, P, M, S, W, amb, up) => { const k = clbBend(h, P, 8.8, 9.6, 1); if (h.y < 0) k.y = Math.min(k.y, Math.max(P.y - 0.6, -2.4)); mass([cap(h, k, 4.4, 2.9), cap(k, P, 2.8, 2.2)], M, { dir: 1.3, len: 4, wid: 1.3, grain: 0.16, amb }); banded(M, S, k, P); recol(M, (x, y) => (Math.hypot(x - P.x, y - P.y) < 5 ? W : null)); paw(P, W, up, 1 + 0.16 * p.aw * (up ? 1 : 0)); if (up && p.aw > 0.5) { const c = shcG(P); for (const [x, y] of [[2.6, -1.6], [3, 0], [2.6, 1.6]]) a5Dot(c.x + x * 1, c.y + y, PK('#ffffff')); } };
  if (p.tz < 0.5) tail();
  hind(r.hF, r.Q, R.far, R.stripeF, R.whiteF, 0.04, true); front(r.sF, r.O, R.far, R.stripeF, R.whiteF, 0.06, p.oy < -8);
  // the body: one long muscle from the hips to the shoulders
  { const u = r.a * D2R, S = a5Sp([[r.H.x, r.H.y], [r.M.x, r.M.y], [r.C.x, r.C.y]], 8, true), f = 1 + 0.08 * fu, bl = { x: r.M.x - Math.sin(u) * 1.4, y: r.M.y + Math.cos(u) * 1.6 }; mass([cap(r.H, r.M, 7 * f, 7 * f), cap(r.M, r.C, 7 * f, 7.4 * f), cap(r.H, bl, 6, 6.4), cap(bl, r.C, 6.4, 6.6)], R.fur, { dir: u + Math.PI, len: 5, wid: 1.4 + 0.5 * fu, grain: 0.2 + 0.14 * fu, amb: 0.12 });
    recol(R.fur, (x, y) => { const [v, d] = a5cSide(S, x, y); if (d > 3.4) return null; const z = (v * 6.4 + 0.12 * d + 0.3) % 1; return z < (d < -2 ? 0.36 : 0.26) ? R.stripe : null; }); }
  // white from the chin down
  mass([cap({ x: r.C.x + 3.6, y: r.C.y + 0.6 }, { x: r.C.x + 2.6, y: r.C.y + 4 }, 4.6, 3.6)], R.white, { dir: 1.2, len: 4, grain: 0.12, amb: 0.14 });
  hind(r.hN, r.J, R.fur, R.stripe, R.white, 0.2, false); if (p.tz > 0.5) tail(); const up = p.ay < -8; if (!up) front(r.sN, r.A, R.fur, R.stripe, R.white, 0.2, false);
  shcHead(p, r, mass, recol, ln); if (up) front(r.sN, r.A, R.fur, R.stripe, R.white, 0.26, true);
}
// round, with cheeks. tn moves the face across it: everything on the front of a head goes further than what's on the side
function shcHead(p, r, mass, recol, ln) {
  const R = SHC, K = SHC_K, H = clbFrame(r.head, r.ht), c = q => shcG(q), tn = p.tn, f = tn * 4.4, ab = Math.abs(tn), sg = tn < 0 ? -1 : 1, eb = p.ea, ln2 = (a, b, k) => ln([H(...a), H(...b)], k);
  // the neck goes into it
  mass([['c', c({ x: r.C.x + 1.4, y: r.C.y - 2.4 }), c(H(-1.4 * sg, 2)), 6 * K, 5.8 * K]], R.fur, { dir: 1.4, len: 4, wid: 1.3, grain: 0.16, amb: 0.16 });
  const ear = (s, far) => { const x = s * 5.2 - f * 0.34, w = lerp(4.6, 3.6, ab * (far ? 1 : 0.3)), tx = x + s * (1.8 + 3.4 * eb) - sg * eb * 1.4, ty = lerp(-14.6, -10, eb); mass([['p', [c(H(x - w, -3)), c(H(x - w * 0.5 + s, -9 + eb * 2)), c(H(tx, ty)), c(H(x + w * 0.5 + s, -9 + eb * 2)), c(H(x + w, -3))], 1.4 * K, 0.6]], far ? R.far : R.fur, { grain: 0, amb: far ? 0.1 : 0.2 }); if (eb < 0.7 && !(far && ab > 0.6)) mass([['p', [c(H(x - w * 0.42, -5)), c(H(tx - s * 0.2, ty + 3)), c(H(x + w * 0.5, -5))], 0.7 * K, 0.4]], R.pink, { grain: 0, soft: 0, amb: 0 }); };
  ear(sg, true); ear(-sg, false);
  mass([['c', c(H(-1.6, 0)), c(H(1.6, 0)), 8 * K, 7.8 * K], ['c', c(H(-4.6 + f * 0.6, 2.6)), c(H(4.6 + f * 0.6, 2.6)), 4.4 * K, 4.4 * K]], R.fur, { grain: 0.14, dir: 1.5, len: 4, wid: 1.2, amb: 0.22 });
  const st = (a, b) => { ln2(a, b, R.stripe.t[1]); ln2([a[0] + 1, a[1]], [b[0] + 1, b[1]], R.stripe.t[2]); }; for (const [a, b] of [[[0, -7.6], [0.4, -3.8]], [[-3.2, -7.4], [-2.2, -4.4]], [[3.4, -7.4], [2.8, -4.4]]]) st([a[0] + f * 0.6, a[1]], [b[0] + f * 0.7, b[1]]); const bx = -sg; for (const y of [0.6, 3.6]) st([bx * 9, y], [bx * 5.6 + f * 0.1, y + 0.4]);
  // the white of its nose and chin, and a pink end to it
  mass([['c', c(H(-2.2 + f * 1.1, 4.6)), c(H(-1.8 + f * 1.1, 4.8)), 3 * K, 3 * K], ['c', c(H(2.4 + f * 1.1, 4.6)), c(H(2.6 + f * 1.1, 4.8)), 3 * K, 3 * K], ['c', c(H(0.4 + f * 0.9, 1.6)), c(H(0.4 + f * 1.1, 6)), 1.9 * K, 2.4 * K]], R.white, { grain: 0, amb: 0.22 });
  { const n = c(H(0.5 + f * 1.36, 2)); prPart(); prNoRim(); for (const [x, y, k] of ab > 0.65 ? [[0, 0, '#f07c78'], [sg, 0, '#ff9c98'], [0, 1, '#c05454']] : [[-1, 0, '#ff9c98'], [0, 0, '#f07c78'], [1, 0, '#d86464'], [0, 1, '#c05454']]) prDot(clbOff(n, x, y), PK(k)); }
  for (const s of [-1, 1]) { if (ab > 0.55 && s === -sg) { } for (const [y, Y] of [[3.6, 2], [5.6, 6.8]]) a5cLine(c(H(f * 1.1 + s * 5, y)), c(H(f * 1.1 + s * (s === sg ? 11.6 - ab * 3 : 11.6), Y + eb * 2)), PK('#fff8e8')); }
  for (const s of [-1, 1]) { if (ab > 0.6 && s === sg) continue; const e = c(H(s * 4 * (1 - 0.2 * ab) + f * 0.92, -0.8)), D = (x, y, k) => prDot(clbOff(e, x, y), PK(k)); prPart(); prNoRim(); if (p.ey > 0.75) { D(-1, 0, '#1c0c08'); D(0, 1, '#1c0c08'); D(1, 0, '#1c0c08'); continue; } const half = p.ey > 0.35, b = p.pu > 0.7; for (let i = -1; i <= 1; i++) { D(i, -1, '#1c0c08'); if (!half) D(i, 0, i === 0 || b && i === sg ? '#0c1008' : '#d8f060'); } if (half) { D(-1, 0, '#a8c840'); D(0, 0, '#0c1008'); D(1, 0, '#a8c840'); } else { D(0, 1, b ? '#0c1008' : '#9cc038'); if (b) { D(-1, 1, '#9cc038'); D(1, -1, '#ffffff'); } } D(s * 2, -1, '#1c0c08'); }
}
a5Art('shipscat', SHC_POSES, shcDraw, { rim: '#ffe8c0', piv: 14, hitY: 14, stride: 22, smooth: { hold: { py: 0.3, cy: 0.3 } },
  live(p, q, k, v, t) {
    // breathing. An ear that hears something. The end of its tail, which has nothing to do with the rest of it. And now and then it looks at somebody, and lets them know with its eyes that it has
    const br = Math.sin(q * 1.7) * k; p.ar += 0.5 * br; p.cy -= 0.3 * br; p.my -= 0.35 * br; const tw = Math.sin(q * 2.3) * Math.max(0, Math.sin(q * 0.62)); p.sh += 0.9 * tw * k; const c = q % 7.4, lk = c > 2.2 && c < 4 ? smooth(clamp((c - 2.2) / 0.3, 0, 1)) * (1 - smooth(clamp((c - 3.7) / 0.3, 0, 1))) : 0; if (p.ey < 0.5) p.tn += (0.7 - p.tn) * lk * k; if (c > 4.8 && c < 5.8) p.ey = Math.max(p.ey, 1 - Math.abs(c - 5.3) / 0.5 * 0.6); if (c > 6.4 && c < 6.52 || c > 6.64 && c < 6.76) p.ea += 0.5 * k;
  },
  state(v, p, t, a) {
    const D = v.sfD, sp = D ? D.sp || 0 : 0, d = clamp(t - (v.shcT ?? t), 0, 0.1); v.shcT = t; v.shcTr = clamp((v.shcTr || 0) + (sp > 84 ? d : -d) / 0.16, 0, 1); p.trt = v.shcTr; p.gph = (D ? D.d : 0) / 84; v.shK = 1; if (v.alpha > 0) { v.shcP = jgWorld(v, p, shcPaw(p)); v.shcN = jgWorld(v, p, shcNose(p)); }
  },
  art: { tall: 42, wide: 46, front: 20, mass: 0.5, face: { x: 14, y: -24 }, hitX: 0, hurt: () => ({}) } });
