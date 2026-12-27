'use strict';
// THE FOUR LIGHTS: the machine itself (docs/plan/88-arena-salt-glass-last.md 6.5). Rules: ar-lights-moves.js. The hull's one long picture, painted ahead: js/fields-arena-beach.js. What it does on its legs: ar-lights-fx.js, with the sword: ar-lights-up.js, the big scenes: ar-lights-big.js
//
// It's only numbers (luxNow). The hull hangs along the top and slides (hx), sinks (hy) and leans (hs: how much lower the right end is, px per px). For each hip i:
//   xi where along the rail · di how far under it · oi its iris 0 shut 1 open · li is the lamp on · ei how far down its leg has come 0..1 · fi gi the place on the ground it's turned to
//   hip 0 far away behind you · 1 close by behind you · 2 in front, the one that hangs low on your turn (your swords get to it) · 3 far away in front
// Everything on the ground is in the row of its gi: who's nearer than that stands in front of it.
// A leg is hard thin lines with black between them (luxTex): a plain white column would burn out in the bloom.
const LUX_AT = [{ x: 44, d: 26, f: 34, g: 222 }, { x: 172, d: 33, f: 179, g: 345 }, { x: 470, d: 67, f: 463, g: 292 }, { x: 598, d: 16, f: 606, g: 252 }];
const luxV = () => { const F = typeof View !== 'undefined' ? View.F : null, u = F && luxOf(F); return u ? View.of(u) : null; };
// where a hip is at home: hip 0 has two (behind you, and after a step in front of you)
const luxHomeOf = (u, i) => (i === 0 && u.luxFwd ? { x: 350, d: 24, f: 343, g: 216 } : LUX_AT[i]);
function luxRest(t, v) {
  const u = v.u, low = u.luxLow && !u.luxSw ? 1 : 0, dz = !low && u.broken ? 1 : 0, P = { hx: 150 * (u.luxAt || 0) + 3 * Math.sin(t * 0.31), hy: 112 + 1.4 * Math.sin(t * 0.7) + 34 * low + 9 * dz, hs: 0.15 + 0.003 * Math.sin(t * 0.53) - 0.02 * low + 0.02 * dz, up: 1, r2: 21 };
  for (let i = 0; i < 4; i++) { const h = luxHomeOf(u, i), on = !(u.luxDk && u.luxDk[i]); P['x' + i] = h.x; P['z' + i] = 0; P['d' + i] = h.d + (on ? 0 : 5) + (i === 2 ? 0 : 1.2 * Math.sin(t * 0.9 + i * 1.7)); P['f' + i] = h.f; P['g' + i] = h.g; P['o' + i] = on ? 1 : 0; P['l' + i] = on ? 1 : 0; P['e' + i] = on ? 1 : 0; }
  // the arm (second half): the hand hx hy, the way the blade points (degrees, 0 to our right, 90 up), how long the blade is, how thick
  const lo = u.luxLow && u.luxSw ? 1 : 0; Object.assign(P, { ax: lerp(472, 452, lo) + 1.6 * Math.sin(t * 0.8), ay: lerp(233, 262, lo) + 2.4 * Math.sin(t * 0.62), an: lerp(117, 150, lo) + 1.5 * Math.sin(t * 0.5), bl: 1, tw: 1, eb: lerp(1, 0.3, lo), az: 0, cy: 999, sh: 92, lo: 0, lk: -1, arm: u.luxSw ? 1 : 0 }); for (let i = 0; i < 4; i++) P['s' + i] = u.luxSw && !lo && !(u.luxDk && u.luxDk[i]) ? 1 : 0; return P;
}
const LUX_KEYS = {}, LUX_ROCK = {}, LUX_N = i => ({ ['x' + i]: null, ['d' + i]: null, ['f' + i]: null, ['g' + i]: null });
AR_EASE.luxGrind = k => { const n = 6, q = k * n, i = Math.min(n - 1, Math.floor(q)), f = q - i; return (i + (f < 0.55 ? smooth(f / 0.55) : 1)) / n; };          // (iron on iron: it goes, it sticks, it goes)
AR_EASE.luxDown = k => 0.72 * k + 0.28 * k * k;
// which scene is on, and how far into it: an attack on its own clock (and after its last hit on the fight's, so a counter doesn't stop it), how it comes ('in'), how it falls ('out')
function luxScene(v, t) {
  const S = v.luxS || (v.luxS = {}); if (S.t === t) return S; const F = View.F, u = v.u, a = F.act && F.act.actor === u && F.act.sf && F.act.sf.lux ? F.act : null; S.t = t; S.id = null; S.a = null; S.M = null; S.s = 0;
  const f = u.down && v.fallT != null && v.fallShownT != null && v.fallFromT === v.fallT ? t - Math.max(v.fallT, v.fallShownT) : -1; if (f >= 0 || (u.down && !a && v.luxPitT != null && t - v.luxPitT < 1.2)) { S.id = 'out'; S.s = Math.max(0, f); return S; }
  if (a) { let s = arS(v, a, t); if (a.done && a.lastL != null && a.sf.lux.n) s = u.down ? t - a.t0 : Math.max(s, t - a.t0); S.id = a.sf.lux.id; S.a = a; S.M = a.sf.lux; S.s = s; return S; }
  const n = F.arrive && F.arrive[u.id], L = typeof ARRIVE !== 'undefined' && ARRIVE.arLights; if (n != null && L && t < n + L.len) { S.id = 'in'; S.s = Math.max(0, t - n); } return S;
}
// blow i of an attack: has it been judged, and did they stop it (a dodge doesn't: it goes by them)
const luxHeld = (a, i) => { const b = a && a.blows[i]; return !!(b && b.grade && b.grade !== 'miss' && b.grade !== 'wrong' && b.key !== 'dodge'); };
function luxNow(v, t) {
  const S = v.luxP || (v.luxP = {}); if (S.t === t && S.P) return S.P; const C = luxScene(v, t), R = luxRest(t, v), kf = C.id && LUX_KEYS[C.id], src = C.id ? (C.a || C.id) : 'rest'; let K = null;
  if (S.src !== src) { S.from = S.P && t - S.t < 0.5 ? Object.assign({}, S.P) : null; S.t0 = t; S.d = C.id ? 0.22 : 0.45; S.src = src; S.K = null; } if (kf) K = S.K || (S.K = kf(C.M, C.a, v).filter(Boolean).sort((p, q) => p[0] - q[0]));
  const P = {}, k = S.from ? smooth(clamp((t - S.t0) / S.d, 0, 1)) : 1; for (const c in R) { let q = K ? arAt(K, c, C.s, R[c]) : R[c]; if (k < 1 && S.from[c] != null && c !== 'arm' && c !== 'cy' && c !== 'lk' && c !== 'lo' && !/^[lesz]\d/.test(c)) q = lerp(S.from[c], q, k); P[c] = q; }
  // it rocks a moment after every step, and a little when it's been hit
  const rk = C.id && LUX_ROCK[C.id] ? LUX_ROCK[C.id](C.M, C.a) : null; if (rk) for (const [T, A, sd] of rk) { const z = C.s - T - 0.09; if (z > 0 && z < 2.4) { const w = A * Math.exp(-2.4 * z) * Math.sin(8.2 * z); P.hy += w; P.hs += (sd ?? 1) * w * 0.0052; } } const hz = v.hit ? t - v.hit.t0 : 9; if (hz >= 0 && hz < 0.9) { const w = Math.exp(-5 * hz) * Math.sin(19 * hz); P.hy += 3.2 * w; P.hs += 0.012 * w; P.ax += 4 * w; P.ay += 2 * w; }
  P.s = C.s; for (let i = 0; i < 4; i++) P['y' + i] = luxRail(P, P['x' + i]) + P['d' + i]; S.t = t; S.P = P; return P;
}
const luxRail = (P, x) => P.hy + P.hs * (x - 100);
// ---------------------------------------------------------------- the hull. lev(x): how much light it gets there, 0 to 4. k: how big (when it's still far away), then x0 is where its middle is and y the rail
function luxHull(q, P, lev, pics) {
  const K = pics || FIELDS.arbeach.parts; if (!K || !K.h0) return; const X = Math.round(-160 + P.hx), W = BCH.W; let run = null; const put = () => { if (run) q.drawImage(K['h' + run.l], run.x - X, 0, run.n, BCH.H, run.x, run.y - BCH.rail, run.n, BCH.H); };
  for (let x = -12; x < 652; x += 4) { const u = x - X; if (u < 0 || u + 4 > W) { put(); run = null; continue; } const y = Math.round(luxRail(P, x + 2)), l = lev ? lev(Math.floor(u / 16) * 16 + X + 8) : 0; if (run && run.y === y && run.l === l) run.n += 4; else { put(); run = { x, y, l, n: 4 }; } } put();
}
const luxFar = (q, x, rail, k, l) => { const K = FIELDS.arbeach.parts; if (K && K.h0) q.drawImage(K['h' + l], Math.round(x - BCH.W * k / 2), Math.round(rail - BCH.rail * k), Math.round(BCH.W * k), Math.round(BCH.H * k)); };
const luxLevOf = P => x => { let s = 0; for (let i = 0; i < 4; i++) if (P['l' + i] > 0.5) s += Math.max(0, 1.12 - Math.abs(x - P['x' + i]) / 190); return clamp(Math.round(s * 4 * (P.up ?? 1)), 0, 4); };
// ---------------------------------------------------------------- a hip: a ball of iron with an iris in it. r how big, ai which way it looks (steps of 6 degrees, 0 straight down, + to our right), oi 0 shut .. 4 open, lt 0 all dark 1 light from the others 2 its own lamp is on
const LUX_IR = arRamp(['#030305', '#07080c', '#0d1017', '#151a24', '#202735', '#2f394b', '#434f66', '#5f6f8a', '#8397b2', '#afc4db', '#e2eefa']), LUX_IRD = arRamp(['#0a080b', '#120e12', '#1b161b', '#262024', '#352b2c', '#4a3a36', '#6d5342', '#a87f55', '#e2bb72', '#fbe4a8']), LUX_HP = new Map();
function luxHipPic(r, ai, oi, lt, day) {
  const key = r * 1e6 + (ai + 40) * 1000 + oi * 100 + lt * 10 + (day ? 1 : 0); let c = LUX_HP.get(key); if (c) return c; const n = r + 9, w = n * 2, im = new ImageData(w, w), D = new Uint32Array(im.data.buffer), A = ai * 6 * D2R, kz = 0.46, cs = Math.sqrt(1 - kz * kz), dx = Math.sin(A) * cs, dy = Math.cos(A) * cs, ux = Math.cos(A), uy = -Math.sin(A), R = day ? LUX_IRD : LUX_IR, op = 0.6 * oi / 4, top = R.length - 1;
  for (let j = -n; j < n; j++) for (let i = -n; i < n; i++) {
    const x = i + 0.5, y = j + 0.5, d = Math.hypot(x, y), k = (j + n) * w + i + n; let v = -1;
    // the fork that holds it: from the neck down both sides, with a bolt in the middle of each
    { const a = Math.abs(x), fk = y < -r * 0.2 && y > -r - 8 && a < r * (y < -r * 0.86 ? 0.62 : 1.06) && d > r * 0.9, arm = a > r * 0.86 && a < r * 1.22 && y >= -r * 0.62 && y < r * 0.3; if (fk || arm) { v = 2.2 + (lt ? 1.3 * clamp(y / r + 0.7, 0, 1) * lt : 0) + (a > r * 1.12 || y < -r - 6.4 ? 1 : 0) + (Math.hypot(a - r * 1.04, y + 1) < 2.3 ? 2.4 : 0); if (day) v = 2 + (y < -r * 0.7 ? 2.4 : 0) + (x < -r ? 1.6 : 0) + (Math.hypot(a - r * 1.04, y + 1) < 2.3 ? 1.6 : 0); } }
    if (d < r) {
      const nx = x / r, ny = y / r, nz = Math.sqrt(1 - nx * nx - ny * ny), ct = clamp(nx * dx + ny * dy + nz * kz, -1, 1), an = Math.acos(ct), pu = nx * ux + ny * uy, vx = dy * 0 - kz * uy, vy = kz * ux, vz = dx * uy - dy * ux, pv = nx * vx + ny * vy + nz * vz, ph = Math.atan2(pv, pu), li = day ? 0.55 * Math.max(0, -ny) + 0.35 * Math.max(0, -nx) + 0.12 : 0.78 * Math.max(0, ny) + 0.3 * nz, gain = day ? 4.4 : [0.5, 4.6, 6.6][lt];
      if (an < op) { if (lt === 2) { const q = an / op; D[k] = PK(q < 0.52 ? '#ffffff' : q < 0.68 ? '#8fb4e6' : q < 0.84 ? '#e6f1ff' : '#5474b0'); } else D[k] = an < op * 0.72 ? R[0] : R[1]; continue; }
      if (an < 0.66) { const s = (((ph / (Math.PI * 2) * 7 + (an - op) * 1.25) % 1) + 1) % 1; v = 2.1 + 2.5 * s + gain * li * 0.72 + (s < 0.13 ? -2.6 : 0) + (lt === 2 && an < op + 0.1 ? 3.2 : 0); }
      else if (an < 0.9) { const b = ((ph / (Math.PI * 2) * 12 % 1) + 1) % 1, on = Math.abs(b - 0.5) < 0.19 && Math.abs(an - 0.78) < 0.07; v = 3 + gain * li + (on ? 2 : 0) + (an < 0.7 ? (lt === 2 ? 2.8 : 0.9) : an > 0.86 ? -1.8 : 0); }
      else { const l = ((ph / (Math.PI * 2) * 9 + (an > 1.4 ? 0.5 : 0)) % 1 + 1) % 1, seam = Math.abs(an - 1.4) < 0.05 || Math.abs(an - 1.95) < 0.05 || l < 0.05; v = 1.3 + gain * li * 0.86 + (seam ? -1.4 : 0) + 0.9 * (hash2(Math.round(an * 9), Math.round(ph * 7), 9701) - 0.5) + (hash2(i, j, 9702) > 0.94 ? 0.8 : 0); }
      if (d > r - 1.1) v += day ? (ny < -0.2 && nx < 0.5 ? 4.2 : -0.6) : ny > 0.1 && lt ? 1.2 : -0.7;
    }
    if (v < 0) continue; D[k] = arPick(R, clamp(v, 0.2, top - 0.2), i + 64, j + 64);
  }
  c = document.createElement('canvas'); c.width = c.height = w; c.getContext('2d').putImageData(im, 0, 0); if (LUX_HP.size > 700) LUX_HP.clear(); LUX_HP.set(key, c); return c;
}
function luxHip(q, x, y, r, aim, o, lt, day) { const c = luxHipPic(r, clamp(Math.round(aim / 6), -26, 26), clamp(Math.round(o * 4), 0, 4), lt, day), n = c.width / 2; q.drawImage(c, Math.round(x) - n, Math.round(y) - n); }
// what it hangs from: a piston and two cables, as long as they have to be
const LUX_NK = {}; function luxNeck(q, x, y0, y1, k, lt, day) {
  const h = Math.round(y1 - y0); if (h < 1) return; const key = (day ? 10 : 0) + lt, w = 25; let c = LUX_NK[key]; if (!c) { c = LUX_NK[key] = document.createElement('canvas'); c.width = w; c.height = 190; const g = c.getContext('2d'), im = g.createImageData(w, 190), D = new Uint32Array(im.data.buffer), R = day ? LUX_IRD : LUX_IR; for (let j = 0; j < 190; j++) for (let i = 0; i < w; i++) { const a = i - 12, b = Math.abs(a), up = clamp(j / 120, 0, 1); let v = -1; if (b < 5.5) v = 2.6 + 2.6 * Math.sqrt(1 - (a / 6) ** 2) + (j % 14 < 2 ? 1.6 : j % 14 < 3 ? -1.6 : 0) + 0.8 * lt * (1 - up * 0.5) - (a > 2 ? 1 : 0); else if (b === 8) v = 2.2 + 0.7 * lt + ((j + (a > 0 ? 3 : 0)) % 5 < 2 ? 0.9 : 0); else if (b === 11 && (j + (a > 0 ? 9 : 0)) % 40 < 31) v = 1.6 + 0.5 * lt; if (v >= 0) D[j * w + i] = arPick(R, clamp(v, 0.2, 9), i, j); } g.putImageData(im, 0, 0); }
  void k; q.drawImage(c, 0, 0, w, Math.min(190, h), Math.round(x) - 12, Math.round(y1) - h, w, Math.min(190, h));
}
// ---------------------------------------------------------------- a leg of light. hh: half as wide as it is. One picture per width, 256 long and without a seam: the light runs down it
const LUX_TX = new Map(), LUX_BANDS = [[0, 0.15, '#ffffff'], [0.24, 0.45, '#d5e6fb'], [0.54, 0.63, '#93b4e4'], [0.72, 0.81, '#5877b6'], [0.9, 1.01, '#33487f']], LUX_REDB = [[0, 0.15, '#ffffff'], [0.24, 0.45, '#ffe3cc'], [0.54, 0.63, '#ff9a5c'], [0.72, 0.81, '#c23a18'], [0.9, 1.01, '#6a1410']], LUX_DAYB = [[0, 0.15, '#ffffff'], [0.24, 0.45, '#dbe9fc'], [0.54, 0.65, '#8fb2e8'], [0.76, 0.86, '#8a1a12'], [0.92, 1.01, '#54100f']];
function luxTex(hh, red) {
  hh = clamp(Math.round(hh), 2, 60); red = red === undefined ? (Stage.field === 'arbeachday' ? 2 : 0) : +red; const key = hh * 4 + red; let c = LUX_TX.get(key); if (c) return c; c = document.createElement('canvas'); const w = hh * 2 + 1, H = 256; c.width = w; c.height = H; const g = c.getContext('2d'), im = g.createImageData(w, H), D = new Uint32Array(im.data.buffer), B = [LUX_BANDS, LUX_REDB, LUX_DAYB][red], GAP = PK(red ? '#140405' : '#04060d'), C = B.map(b => PK(b[2])), DIM = [PK(red === 1 ? '#ffe0c0' : '#e4effd'), PK(red === 1 ? '#e88a52' : '#9fbde8'), PK(red === 1 ? '#b04a24' : red ? '#8a1a12' : '#5f82bf'), PK(red ? '#54100f' : '#374f8a'), GAP];
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) { const a = Math.abs(x - hh) / hh, sd = x < hh ? 0 : 1; let q = -1; for (let i = 0; i < B.length; i++) if (a >= B[i][0] && a < B[i][1]) q = i; if (q < 0) { D[y * w + x] = GAP; continue; } const n = arN((y / 256) * (9 + q * 5) % (9 + q * 5), q * 2 + sd, 9710), z = hash2(y >> 3, q * 2 + sd, 9711); if (q === 4 && n < 0.42) continue; D[y * w + x] = q > 0 && (n < 0.24 || z > 0.95) ? DIM[q] : C[q]; }
  g.putImageData(im, 0, 0); LUX_TX.set(key, c); return c;
}
// from (x0, y0) down to (x1, y1), as far as k of the way (1 all of it). o.split { x, y }: somebody has stopped it there, and it goes down both sides of them. o.hh, o.pt how long its point is while it falls
function luxLeg(q, x0, y0, x1, y1, k, t, o = {}) {
  const dx = x1 - x0, dy = y1 - y0; if (dy < 2 || k <= 0) return; const sl = dx / dy, wd = Math.sqrt(1 + sl * sl), hh = Math.round((o.hh || 10) * Math.min(2.2, wd)), T = luxTex(hh, o.red), w = hh * 2 + 1, a = Math.round(y0), S = o.split, b = Math.round(y0 + dy * Math.min(1, k)), pt = o.pt ?? (k < 0.999 ? 20 : 0), off = Math.floor(t * 760) % 256, end = S ? Math.min(b, Math.round(S.y)) : b;
  for (let y = a; y < end;) { const X = Math.round(x0 + sl * (y - y0)); let n = 1; while (y + n < end && n < 40 && Math.round(x0 + sl * (y + n - y0)) === X && (y + n) < end - pt) n++; const s = (((y - off) % 256) + 256) % 256; n = Math.min(n, 256 - s); let h = hh; if (pt && !S && y >= b - pt) { h = Math.max(1, Math.round(hh * (b - y) / pt)); n = 1; } q.drawImage(T, hh - h, s, h * 2 + 1, n, X - h, y, h * 2 + 1, n); y += n; }
  if (!S) return; const yb = S.g, XS = x0 + sl * (S.y - y0); for (let y = end; y < yb; y++) { const z = y - end, e = 2 + (S.w || 19) * (1 - Math.exp(-z / 8)) + 0.16 * z, s = (((y - off) % 256) + 256) % 256; q.drawImage(T, 0, s, hh, 1, Math.round(XS - hh - e), y, hh, 1); q.drawImage(T, hh + 1, s, hh, 1, Math.round(XS + 1 + e), y, hh, 1); }
}
// where it stands: a dull red trench, burned black in the middle, and a few hard splinters of light lying on the ground
const LUX_FT = new Map(); function luxFootPic(hh, hot) { const key = hh * 4 + hot; let c = LUX_FT.get(key); if (c) return c; const rx = Math.round(hh * 2.5), ry = Math.round(hh * 0.72), w = rx * 2 + 5, h = ry * 2 + 5; c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), D = new Uint32Array(im.data.buffer), R = arRamp(['#0a0406', '#160709', '#2a0b0c', '#48110e', '#711c10', '#a32c12', '#d85018', '#ff9142']); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i - rx - 2, y = j - ry - 2, an = Math.atan2(y / ry, x / rx), e = Math.hypot(x / rx, y / ry) / (1 + 0.16 * (arN(an * 3 + 10, 1, 9712) - 0.5) + 0.2 * (hash2(Math.round(an * 9), 2, 9713) - 0.5)); if (e > 1) continue; const v = (e > 0.84 ? 1.4 + 2 * (y < 0 ? 1 : 0) : e > 0.56 ? (y < 0 ? 5.6 : 4.4) : 0.8) * [0.45, 0.75, 1][hot] + 0.7 * (hash2(i, j, 9714) - 0.5); D[j * w + i] = arPick(R, clamp(v, 0.2, 7), i, j); } g.putImageData(im, 0, 0); LUX_FT.set(key, c); return c; }
function luxTrench(q, x, y, hh, hot) { const c = luxFootPic(Math.round(hh), clamp(hot, 0, 2)); q.drawImage(c, Math.round(x) - (c.width >> 1), Math.round(y) - (c.height >> 1)); }
function luxSplinters(q, x, y, hh, t, sd = 0) { const T = Math.floor(t * 22); for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, L = hh * (0.9 + 1.9 * hash2(T, i, 9715 + sd)), a = hh * 0.8 + 3 * hash2(i, T, 9716), dy = Math.round((hash2(i, 3, 9717) - 0.55) * hh * 0.7); q.fillStyle = i < 4 ? '#eaf3ff' : i < 7 ? '#8fb0e4' : '#4a67a8'; q.fillRect(Math.round(s > 0 ? x + a : x - a - L), Math.round(y) + dy, Math.round(L), 1); } }
// the ground that a leg lights up: hard edges, two steps
function luxPool(q, x, y, rx, ry, sd = 0) { const L = FIELDS.arbeach.parts && FIELDS.arbeach.parts.lit; if (!L) return; for (const [k, a] of [[1, 0.4], [0.62, 1]]) { q.globalAlpha = a; const R = ry * k; for (let j = -Math.floor(R); j < R; j += 2) { const w = Math.round(rx * k * Math.sqrt(Math.max(0, 1 - (j / R) ** 2)) * (1 + 0.1 * (hash2(j >> 1, sd, 9718) - 0.5))), Y = Math.round(y) + j, X = Math.round(x) - w; if (Y < BCH.hz || w < 2) continue; const x0 = Math.max(-8, X), x1 = Math.min(AW + 8, X + 2 * w); if (x1 > x0) q.drawImage(L, x0 + 8, Y + 8, x1 - x0, 2, x0, Y, x1 - x0, 2); } } q.globalAlpha = 1; }
// ---------------------------------------------------------------- everything of it that's on its legs
const luxAim = (P, i) => Math.atan2(P['f' + i] - P['x' + i], Math.max(8, P['g' + i] - P['y' + i])) / D2R, luxHH = (P, i) => 8.6 * (0.66 + 0.34 * clamp((P['g' + i] - 200) / 100, 0, 1.4)), luxHr = i => (i === 1 || i === 2 ? 21 : 16);
// a light that's just going out, or just coming on: it stutters. 1 on, 0 off
const luxCalm = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced';
function luxBlink(v, i, t, on) { if (luxCalm()) return !!on; const z = t - (v.luxOutT ? v.luxOutT[i] ?? -9 : -9), y = t - (v.luxOnT ? v.luxOnT[i] ?? -9 : -9); if (!on) return z >= 0 && z < 0.5 && (z < 0.07 || (z > 0.12 && z < 0.19) || (z > 0.27 && z < 0.31) || (z > 0.44 && z < 0.46)); return !(y < 0 || (y > 0.05 && y < 0.1)); }
function luxBody(q, v, t) {
  const P = luxNow(v, t), C = luxScene(v, t); for (let i = 0; i < 4; i++) { const on = P['l' + i] > 0.5 && P['e' + i] > 0.96; if (on) luxPool(q, P['f' + i], P['g' + i], 104 * luxHH(P, i) / 8.6, 27 * luxHH(P, i) / 8.6, i); }
  luxHull(q, P, luxLevOf(P)); for (const i of [0, 3, 1, 2]) { if (P['z' + i]) continue; const r = luxHr(i), on = P['l' + i] > 0.5, any = P.l0 + P.l1 + P.l2 + P.l3 > 0.5; luxNeck(q, P['x' + i], luxRail(P, P['x' + i]) - 2, P['y' + i] - r - 4, 1, any ? 1 : 0); luxHip(q, P['x' + i], P['y' + i], r, luxAim(P, i), P['o' + i], on ? 2 : any ? 1 : 0); }
  luxCables(q, P, t); const f = v.hit ? clamp(1 - (t - v.hit.t0) / 0.13, 0, 1) : 0; if (f > 0) { const c = luxHipPic(21, clamp(Math.round(luxAim(P, 2) / 6), -26, 26), clamp(Math.round(P.o2 * 4), 0, 4), 2), n = c.width / 2; q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.75 * f; q.drawImage(c, Math.round(P.x2) - n, Math.round(P.y2) - n); q.restore(); }
  const o = arOpenK(v, t); if (o > 0.5 && !v.u.luxSw) arGlint(q, P.x2, P.y2 + 2, 60, t); void C;
}
// the cables that hang off the low one, onto the ground
function luxCables(q, P, t) { const x = P.x2, y = P.y2; if (y < 176 || x < 380) return; for (let i = 0; i < 5; i++) { const s = i - 2, x0 = x + s * 9, y0 = y + 12 - Math.abs(s) * 5, gy = 279 + 5 * hash2(i, 1, 9720), L = 17 + 13 * hash2(i, 2, 9720), dr = s < 0 || i === 2 ? -1 : 1; q.fillStyle = i % 2 ? '#2c3648' : '#46546c'; let py = y0; const n = Math.max(4, Math.round(gy - y0)); for (let j = 0; j <= n; j++) { const k = j / n, X = Math.round(x0 + s * 7 * k + 2.2 * Math.sin(k * 5 + t * 1.3 + i) * k); q.fillRect(X, Math.round(py), i % 2 ? 1 : 2, 1); py += (gy - y0) / n; } for (let j = 0; j < L; j++) q.fillRect(Math.round(x0 + s * 7 + dr * j), Math.round(gy + 1.6 * Math.sin(j * 0.5 + i)), 1, 1); } }
// the legs themselves, each in the row it stands in. LUX_STOP(C, i) says if somebody's holding one up: { x, y, g }
const LUX_STOP = [];
function luxLegDraw(q, v, t, i) {
  const P = luxNow(v, t), C = luxScene(v, t), on = P['l' + i] > 0.5, e = P['e' + i], bl = luxBlink(v, i, t, on); if (Stage.field === 'arbeachday') return; if (!bl || (on && e < 0.01)) return; const h = luxHomeOf(v.u, i), hh = luxHH(P, i), x0 = P['x' + i], y0 = P['y' + i] + 4, x1 = on ? P['f' + i] : C.id ? P['f' + i] : h.f, y1 = on ? P['g' + i] : C.id ? P['g' + i] : h.g; let S = null; for (const f of LUX_STOP) S = S || f(C, i, P);
  const full = !on || e > 0.96; if (full && !S) { luxTrench(q, x1, y1, hh, 2); } luxLeg(q, x0, y0, x1, y1, on ? e : 1, t, { hh, split: S }); if (full && !S) luxSplinters(q, x1, y1, hh, t, i); if (S) { luxSplinters(q, S.x - 24, S.g, hh * 0.7, t, i); luxSplinters(q, S.x + 24, S.g, hh * 0.7, t, i + 4); }
}
// ---------------------------------------------------------------- him, over there. He's part of the place: he doesn't help
const LUX_HIM = { st: {}, n: -1 }; function luxHim(q, v, t, day) {
  if (typeof ART === 'undefined' || !ART.nobody || typeof NOB_POSES === 'undefined' || v.luxAlone) return; const n = Math.floor(t * 8); if (LUX_HIM.n !== n) { LUX_HIM.n = n; const p = Object.assign({}, NOB_POSES.idle); p.drop += 0.5 + 0.5 * Math.sin(n / 8 * 1.3); p.tip += 1.6 * Math.sin(n / 8 * 0.45) - 5; ART.nobody.draw(p, LUX_HIM.st, { tint: null, live: null }); }
  const st = LUX_HIM.st; if (!st.w) return; const L = Light.at(620); sprDraw(q, st, 621, 321, { flip: false, alpha: 1, shade: day ? 0.34 : Math.max(0.5, L.shade), rimL: day ? 0.5 : L.rimL, rimR: 0 });
}
// ---------------------------------------------------------------- the light: there's only theirs. In the morning there's the sun, behind everything
const LUX_LAMP = [], LUX_LT = { t: -1, L: [], dk: 0 }; function luxLamps(v, t) { const Q = LUX_LT; if (Q.t === t) return Q; Q.t = t; Q.L.length = 0; const P = luxNow(v, t); for (let i = 0; i < 4; i++) if (P['l' + i] > 0.5 && P['e' + i] > 0.4) Q.L.push({ x: P['f' + i], g: P['g' + i], k: luxHH(P, i) / 8.6 }); for (const f of LUX_LAMP) f(Q.L, v, t); return Q; }
const LUX_FIELDS = ['arbeach', 'arbeachday'], luxOnIt = () => Stage.field === 'arbeach' || Stage.field === 'arbeachday';
if (typeof Light !== 'undefined') { const l0 = Light.at; Light.at = function (x) {
  const r = l0.apply(this, arguments); if (!luxOnIt()) return r; const v = luxV(); if (!v) return r; const t = View.F.t, dk = v.luxDark ?? 0; if (Stage.field === 'arbeachday') { r.shade = clamp(lerp(0.16, 0.97, dk), 0, 0.97); r.rimL = lerp(0.46, 0, dk); r.rimR = lerp(0.46, 0, dk); r.sx = clamp((x - BCH.sun[0]) / 260, -1, 1) * 0.6; r.sy = 0.42; r.sh = lerp(0.42, 0, dk); return r; }
  const Q = luxLamps(v, t); let L = 0, R = 0, V = 0, best = 0, bx = 0; for (const l of Q.L) { const d = l.x - x, n = l.k * clamp(1.15 - Math.abs(d) / 270, 0, 1); V += n; if (d < 0) L += n; else R += n; if (n > best) { best = n; bx = d; } } r.shade = clamp(0.54 - 0.4 * V, 0.06, 0.54) * (1 - dk) + 0.96 * dk; r.rimL = Math.min(0.85, 0.95 * L) * (1 - dk) + (v.luxRimR || 0); r.rimR = Math.min(0.85, 0.95 * R) * (1 - dk) + (v.luxRimR || 0); r.sx = clamp(-bx / 110, -1, 1); r.sy = 0.3; r.sh = clamp(0.62 * best, 0, 0.6) * (1 - dk); return r;
}; }
// ---------------------------------------------------------------- behind everybody
const LUX_BACK = [], LUX_OVER = [], LUX_GLOW = [];          // (LUX_GLOW: over the finished picture, under the interface)
function luxBackDraw(q) { const v = luxV(); if (!v || !FIELDS.arbeach.parts) return; const t = View.F.t, C = luxScene(v, t), P = luxNow(v, t), day = Stage.field === 'arbeachday'; for (const f of LUX_BACK) { const o = f(q, v, P, C, t, day); if (o) { if (o !== 2) luxHim(q, v, t, day); return; } } if (day && typeof luxDayBody === 'function') luxDayBody(q, v, t); else { luxMarks(q, v, t); luxBody(q, v, t); } luxHim(q, v, t, day); }
// marks on the ground that stay a while: where a leg stood { x, y, hh, t0 }, or where one went { P: [[x, y] ..], t0 }
function luxMarks(q, v, t) { const L = v.luxTr; if (!L) return; for (const m of L) { const z = t - m.t0; if (z < 0 || z > (m.life || 7)) continue; const h = z < 1.6 ? 2 : z < 3.6 ? 1 : 0; q.globalAlpha = clamp(((m.life || 7) - z) / 1.5, 0, 1); if (m.P) luxScar(q, m.P, z, m.w || 5); else if (m.pic) q.drawImage(m.pic, Math.round(m.x - m.pic.width / 2), Math.round(m.y - m.pic.height / 2)); else luxTrench(q, m.x, m.y, m.hh, h); q.globalAlpha = 1; } }
const LUX_SC = [['#0a0406', '#1c0809', '#2f0c0c'], ['#0d0406', '#3a0f0d', '#741c10'], ['#120506', '#7a1d10', '#e05a1c']]; // (each point [x, y, when]: it's there from then on, and it cools down from then on)
function luxScar(q, P, z, w) { for (const [c, k, dy] of [[1, 1, 0], [2, 0.62, -1], [0, 0.5, 0]]) for (let i = 0; i < P.length; i++) { const p = P[i], a = z - (p[2] || 0); if (a < 0) break; const r = w * k * (0.8 + 0.4 * hash2(i, 3, 9721)); q.fillStyle = LUX_SC[a < 0.5 || (p[3] && a > p[3] - 0.3 && a < p[3] + 0.4) ? 2 : a < 2 ? 1 : 0][c]; q.fillRect(Math.round(p[0] - r), Math.round(p[1] - r * 0.34) + dy, Math.max(1, Math.round(r * 2)), Math.max(1, Math.round(r * 0.68))); } }
const luxMark = (v, m) => { const L = v.luxTr || (v.luxTr = []); L.push(m); if (L.length > 16) L.shift(); };
if (typeof View !== 'undefined' && typeof a5Art === 'function') {
  const st = Object.assign({ lean: 0 }, EDG_STAND), Q = edgPoser(st), POSES = { idle: Q({}), guard: Q({}), hurt: Q({ lean: -4 }), daze: Q({}) };
  a5Art('arLights', POSES, p => { void p; prBegin(-1, -1, 1, 1); }, { dark: true, hitY: 50, hitX: 18, smooth: { hold: {} }, state: (v, p, t) => { v.shK = 0; if (View.F) { const N = luxNow(v, t), g = luxSpot(v, N); v.tag = { x: Math.min(468, g.x), y: Math.max(160, g.y - 34), t }; } }, art: { tall: 74, wide: 60, front: 30, mass: 6, camTall: 270, planted: true, blurK: () => 0, face: { x: 70, y: 100, size: 72 }, hurt: () => ({}) } });
  const rs = View.reset; View.reset = function () {
    const r = rs.apply(this, arguments), u = this.F && luxOf(this.F); if (!u) return r; const v = this.of(u); v.luxP = v.luxS = null; v.luxTr = []; v.luxOutT = {}; v.luxOnT = {}; v.luxDark = 0; v.luxAlone = false; LUX_LT.t = -1; for (let i = 0; i < 4; i++) sfkProp(v, '!luxL' + i, () => luxNow(v, this.F.t)['g' + i] - 0.5, (q, t) => luxLegDraw(q, v, t, i)); sfkProp(v, '!luxHp', () => (luxNow(v, this.F.t).z2 || 0) + 0.6, (q, t) => { const P = luxNow(v, t); if (!P.z2) return; const r = Math.round(P.r2 / 3) * 3; luxNeck(q, P.x2, luxRail(P, P.x2) - 2, P.y2 - r - 4, 1, 1); luxHip(q, P.x2, P.y2, r, luxAim(P, 2), P.o2, P.l2 > 0.5 ? 2 : 1); }); for (const f of LUX_OVER) f(this, v); return r;
  };
  const on = View.on; View.on = function (e) {
    if (e.type === 'luxOut') { const v = this.of(e.unit); if (v) { (v.luxOutT || (v.luxOutT = {}))[e.k] = this.F.t; Sfx.play('luxOut'); if (typeof luxOutFx === 'function') luxOutFx(this, v, e); } return; }
    if (e.type === 'luxLit') { const v = this.of(e.unit); if (v && e.why === 'up') { v.luxOnT = {}; for (let i = 0; i < 4; i++) v.luxOnT[i] = this.F.t + 0.12 + 0.17 * i; } return; }
    if (e.type === 'luxPlace') { const v = this.of(e.unit); if (v) { Stage.use(e.sw ? 'arbeachday' : 'arbeach'); v.luxP = v.luxS = null; } return; } return on.apply(this, arguments);
  };
  const c0 = View.contactAt; View.contactAt = function (a) { const u = a && a.target; if (!luxIs(u) || !luxOnIt()) return c0.apply(this, arguments); const v = this.of(u), g = luxSpot(v, luxNow(v, this.F.t)), w = this.F.act && this.F.act.actor === u ? { x: v.u.luxSw ? 468 : 470, y: 235 } : g; return { x: w.x - 13, y: w.y + 5 }; };          // (when you hit back it's on its way home: there, then)
  // which of the two places it is, for as far as the scene's got
  const up0 = View.update; View.update = function () { const r = up0.apply(this, arguments), v = this.F && luxOf(this.F) ? luxV() : null; if (v && luxOnIt()) { const n = luxDayOf(v, luxScene(v, this.F.t)) ? 'arbeachday' : 'arbeach'; if (Stage.field !== n && Stage.cache[n]) Stage.use(n); } return r; };
}
// where your blows go: the low hip, or in the second half its hand
const luxSpot = (v, P) => (v.u.luxSw ? { x: P.ax, y: P.ay } : { x: P.x2, y: P.y2 });
const LUX_DAY = {}, luxDayOf = (v, C) => (C.id && LUX_DAY[C.id] ? LUX_DAY[C.id](C.s, v) : v.u.down ? Stage.field === 'arbeachday' : !!v.u.luxSw);
if (typeof FIELD_ANIM !== 'undefined') for (const id of LUX_FIELDS) FIELD_ANIM[id] = { back: luxBackDraw, glow: (g, t) => { const v = luxV(); if (!v) return; const T = View.F.t, C = luxScene(v, T); for (const f of LUX_GLOW) f(g, v, C, T); void t; } };
if (typeof a6Need === 'function') a6Need('arLights', LUX_FIELDS);
