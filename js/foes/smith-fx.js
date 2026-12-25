'use strict';
// THE EMBER SMITH's effects and sounds (plan 25 section 2.1): the iron's heat in every spark, the shoes and rivets
// that fly, the spark fountain, the flame along the floor, the casting, the blade's line and seam, the slag wave,
// Masterwork's camera, dark and slow motion, the crack of white iron under water or frost, and the door kicked open
// at half health. Pixel effects in the sprite library's way: whole pixels, short hand-picked ramps, see-through only in
// quarter steps, noise from hashes (never Math.random), and fire as one body (skBlaze).
const esPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
const esQ = (q, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; };
const ES_TONE = [['#f2f2f6', '#a0a0ac', '#6c6c78', '#2a2a32'], ['#fff0d8', '#ffc078', '#f05a1c', '#901e08'], ['#ffffff', '#fff8ec', '#ffe6ae', '#ffae48']];
const ES_HOT = ['#ffffff', '#fff0c0', '#ffd070', '#f47a1c', '#b83208', '#4a1004'];
const ES_LIGHT = [[200, 200, 220], [255, 120, 50], [255, 232, 190]];
const esTone = h => ES_TONE[clamp(h | 0, 0, 2)];
// where a point of him (pick(G, p) in his body frame) is on the stage at fight time T of his action
function esAt(a, T, pick) {
  const u = a.actor, td = View.dispTime ? View.dispTime(a, T) : T, p = Object.assign({}, poseAt(actionKeys(a), ES_POSES, 'idle', td));
  const st = View.strikeAt(a), dir = View.dirOf(u), x = Math.round(lerp(u.x, st.x, p.adv || 0)), y = Math.round(lerp(u.y, st.y, p.adv || 0));
  if (p.awo >= 0.5) p.ax = (lerp(u.x + dir * p.ax, st.x + dir * p.axs, clamp(p.aw, 0, 1)) - x) / dir;
  const G = esRig(p), s = p.fl > 0.5 ? -1 : 1, q = pick(G, p);
  return { x: x + s * q.x, y: y + q.y };
}
const esHitAt = (tv, u, dir, up) => ({ x: tv.x - dir * 4, y: u.y - (up == null ? 24 : up) });

// ---------------------------------------------------------------- the kinds
// ---- (v0.89.1, plan 43) the forge's own shapes, after the user's sheets C13 (ash and embers) and C16 (hits): solid
// streaks, sheets and billows with a dark rim, never loose dots
// tones rim to core for streaks and jets of iron this hot; the same for the sheet of air behind a swing; a burst's six
const ES_JET = [['#3a3a46', '#74747f', '#c4c4d0'], ['#8a1c0c', '#f0641c', '#ffe6ae'], ['#b83208', '#ffa028', '#fffbe8']];
const ES_SWP = [['#34343e', '#5c5c68', '#8c8c9a', '#c4c4d0'], ['#7a180a', '#c83c16', '#f08030', '#ffd8a0'], ['#b84410', '#f08a20', '#ffc050', '#fff0c8']];
const ES_BST = [['#ffffff', '#f0f0f6', '#b4b4c2', '#74747f', '#4a4a56', '#2a2a32'], ['#ffffff', '#ffe6ae', '#ffae48', '#f05a1c', '#b83208', '#5a1208'], ['#ffffff', '#fff6d8', '#ffd878', '#ff9c28', '#da481a', '#7a180a']];
const ES_ASH = ['#a08c78', '#6e5c56', '#483a3e', '#2a2026'], ES_STM = ['#f0eadc', '#c8c0b4', '#948c88', '#625c62'], ES_DIRT = ['#9a7a64', '#5c443c', '#241a1e'];
const esGlow = h => (h > 0.85 ? '#fff0c0' : h > 0.65 ? '#ffc050' : h > 0.45 ? '#f47a1c' : h > 0.25 ? '#b83208' : h > 0.1 ? '#5a1a10' : '#1e1518');
// the sheet of air behind his hammer or his blade, only while the blow is falling (e.t0 to e.t1) and gone just after.
// out, inn: the two points of him it lies between
FX_KINDS.esSwipe = (q, e, u, dt, t) => {
  const N = 26;
  if (!e.S) {
    // (the two ends of the way it goes and the furthest it swings out between them; one round curve through those)
    const way = pick => {
      const P = []; for (let i = 0; i <= 16; i++) P.push(esAt(e.act, lerp(e.t0, e.t1, i / 16), pick));
      const A = P[0], Z = P[16], L = Math.hypot(Z.x - A.x, Z.y - A.y) || 1; let M = P[8], far = 0;
      for (const p of P) { const d = Math.abs((p.x - A.x) * (Z.y - A.y) - (p.y - A.y) * (Z.x - A.x)) / L; if (d > far) { far = d; M = p; } }
      const c = { x: 2 * M.x - (A.x + Z.x) / 2, y: 2 * M.y - (A.y + Z.y) / 2 };
      return k => ({ x: (1 - k) * (1 - k) * A.x + 2 * k * (1 - k) * c.x + k * k * Z.x, y: (1 - k) * (1 - k) * A.y + 2 * k * (1 - k) * c.y + k * k * Z.y });
    };
    const O = way(e.out), I = way(e.inn); e.S = [];
    for (let i = 0; i <= N; i++) e.S.push([O(i / N), I(i / N)]);
  }
  const out = clamp((t - e.t1) / Math.max(0.01, e.t0 + e.life - e.t1), 0, 1), to = Math.round(N * clamp((t - e.t0) / (e.t1 - e.t0), 0, 1)), from = Math.round(N * 0.7 * out);
  if (to - from < 3) return;
  const S = e.S.slice(from, to + 1);
  efBlade(q, S.map(p => p[0]), S.map(p => p[1]), e.tones, e.seed || 3, { out, w: e.w || 1 });
};
// solid streaks thrown off a point for as long as e.t0 .. e.t1 lasts (from(T): where it is then), each on its own arc
FX_KINDS.esSpew = (q, e, u, dt, t) => {
  const sl = e.sl || 0.34, g = e.g || 600;
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), born = lerp(e.t0, e.t1, (i + h(1)) / e.n), age = t - born, L = sl * (0.6 + 0.6 * h(2)); if (age < 0 || age > L) continue;
    const p = e.from(born), a = (e.ang + (h(3) - 0.5) * 2 * e.spread) * D2R, v = e.v * (0.55 + 0.55 * h(4)), vx = Math.cos(a) * v, vy = -Math.sin(a) * v, pts = [];
    for (let k = 0; k <= 5; k++) { const T = Math.max(0, age - (e.tail || 0.07) * (1 - k / 5)), y = p.y + vy * T + g * T * T / 2; if (e.gy == null || y <= e.gy) pts.push({ x: p.x + vx * T, y }); }
    if (pts.length > 1) efStreak(q, pts, k => (e.w || 1.8) * (0.6 + 0.6 * h(5)) * k * (1 - 0.6 * age / L), e.tones);
  }
};
// hot metal thrown off one blow: solid jets falling back
FX_KINDS.esJets = (q, e, u, dt) => efJets(q, e.x, e.y, dt, e.tones, e.seed, e);
// smoke, dust or ash, one billow; drawn behind the fighters, so it never hides anyone
FX_KINDS.esPuff = (q, e, u, dt) => efSmoke(q, e, e.x, e.y, e.w, e.h, u, dt, e.tones || ES_ASH, e.seed, e);
FX_FLOOR.add('esPuff');
// embers: chips that rise on the heat, cool from gold to red to gray ash, and sink
FX_KINDS.esEmbers = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), T = dt - h(1) * (e.late || 0.3), L = e.life * (0.5 + 0.35 * h(2)), k = T / L; if (k < 0 || k > 1) continue;
    const up = e.h * (0.4 + 0.6 * h(3)) * (1 - (1 - k) * (1 - k)) - Math.max(0, k - 0.6) * 30, x = e.x + (h(4) - 0.5) * 2 * e.w * (0.4 + 0.6 * k) + Math.sin(T * 4 + h(5) * 6) * 4, y = e.y - up;
    q.fillStyle = k < 0.25 ? '#ffd070' : k < 0.5 ? '#f47a1c' : k < 0.7 ? '#b83208' : '#8a7c70';
    const X = Math.round(x), Y = Math.round(y); q.globalAlpha = k > 0.85 ? 0.5 : 1; q.fillRect(X, Y, 1, 2); if (h(6) < 0.55) q.fillRect(X + 1, Y - 1, 1, 2);
  }
  q.globalAlpha = 1;
};
// lumps broken off something (crust, iron, the ground): thrown, a bounce, lying where they stop, the hot ones cooling
FX_KINDS.esChunks = (q, e, u, dt) => {
  const G = 620;
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), side = (i + 0.5) / e.n * 2 - 1, vx = (side * (e.wide || 0.8) + (e.dir || 0)) * e.v * (0.5 + 0.6 * h(1)), vy = e.v * (0.6 + 0.6 * h(2)), t1 = 2 * vy / G, t2 = t1 * 0.45;
    const T = Math.min(dt, t1 + t2), b = T > t1, TT = b ? T - t1 : T, y = e.y + 3 * (h(3) - 0.3) - (b ? vy * 0.45 * TT - G * TT * TT / 2 : vy * TT - G * TT * TT / 2), x = e.x + vx * (b ? t1 + TT * 0.6 : TT);
    const R = h(4) < 0.35 ? 2 : h(4) < 0.75 ? 1.5 : 1, hot = (e.hot || 0) * (1 - dt / (0.5 + 0.7 * h(5))), C = hot > 0.1 ? [esGlow(hot + 0.2), esGlow(hot - 0.1), '#3a1410'] : e.tones || ['#a0a0ac', '#5c5c68', '#26262e'];
    const X = Math.round(x), Y = Math.round(y), w = Math.round(R * 2), hh = Math.max(2, Math.round(R * 1.5)) + (T < t1 && Math.floor(dt * 14 + i) % 2 ? 1 : 0);
    q.globalAlpha = Math.round(clamp((1 - u) * 4, 0, 1) * 4) / 4;
    q.fillStyle = C[2]; q.fillRect(X - (w >> 1), Y - hh, w + 1, hh + 1); q.fillStyle = C[1]; q.fillRect(X - (w >> 1), Y - hh, w, hh); q.fillStyle = C[0]; q.fillRect(X - (w >> 1) + (i & 1), Y - hh, Math.max(1, w - 1), 1);
  }
  q.globalAlpha = 1;
};
// where a great weight came down: a dent and cracks running out from it, molten in the bottom, going dark
FX_KINDS.esScar = (q, e, u, dt) => {
  const hot = (e.hot == null ? 1 : e.hot) * (1 - smooth(clamp(dt / (e.cool || 1.5), 0, 1))), open = easeOut(clamp(dt / 0.08, 0, 1)), n = e.n || 8, rx = e.r * 0.36, ry = rx * 0.34;
  q.globalAlpha = Math.round(clamp((1 - u) * 3, 0, 1) * 4) / 4;
  for (let y = -Math.ceil(ry * 1.3); y <= ry * 1.3; y++) for (let x = -Math.ceil(rx * 1.3); x <= rx * 1.3; x++) {
    const d = Math.sqrt(x * x / (rx * rx) + y * y / (ry * ry)) + (efNoise((e.x + x) * 0.22, y * 0.4, e.seed) - 0.5) * 0.7; if (d > open) continue;
    esPx(q, e.x + x, e.y + y, d > 0.75 ? (y > 0 ? '#6a4a3c' : '#1a1014') : esGlow(hot * (1.15 - d)));
  }
  for (let i = 0; i < n; i++) {
    let a = (i + 0.2 + 0.6 * hash2(i, 1, e.seed)) / n * TAU, x = e.x + Math.cos(a) * rx * 0.8, y = e.y + Math.sin(a) * ry * 0.8; const L = e.r * (0.55 + 0.6 * hash2(i, 2, e.seed)) * open;
    for (let s = 0; s < L; s++) {
      if (s % 5 === 0) a += (hash2(i, 5 + s, e.seed) - 0.5) * 0.9 * (s % 2 ? 1 : -1);
      x += Math.cos(a); y += Math.sin(a) * 0.34; const k = s / L, c = esGlow(hot * (1 - k * 0.8));
      esPx(q, x, y, c); if (k < 0.55) { esPx(q, x, y + 1, k < 0.3 ? c : '#1e1518'); esPx(q, x, y - 1, '#1e1518'); }
    }
  }
  q.globalAlpha = 1;
};
FX_FLOOR.add('esScar');
// a fire standing on the floor, one body with an uneven foot, that flares and burns out
FX_KINDS.esFire = (q, e, u, dt, t) => {
  const W = Math.round(e.w * 2 + 36 + Math.abs(e.wind || 0) * e.h * 2.4), H = Math.round(e.h * 1.7 + 16), big = Math.sin(Math.PI * Math.pow(u, 0.45)), x0 = Math.round(e.x - W / 2), y0 = Math.round(e.y - H + 4);
  if (big > 0.05) skBlaze(q, x0, y0, W, H, (x, y) => {
    const foot = e.y + 3 - 6 * efNoise(x * 0.16, t * 3, e.seed); if (y > foot) return 0;
    const dx = (x - e.x) / (e.w * (0.5 + 0.5 * big)), up = (foot - y) / (e.h * 0.35 * big + 2); return up > 1 ? 0 : Math.max(0, 1.35 - dx * dx * 1.3 - up * 0.5) * (0.35 + 0.65 * big);
  }, { len: e.h * big + 4, seed: e.seed, t, wind: e.wind || 0, minCool: 0.35 });
};
// (v0.89.1, plan 43) the one the next blow is for: the ground under them smoulders. It says who and never when, so it
// neither tightens nor counts down
FX_KINDS.esMark = (q, e, u, dt) => {
  const on = Math.min(1, dt / 0.18, (e.life - dt) / 0.15), f = Math.floor(dt * 7);
  for (let y = -4; y <= 4; y++) for (let x = -15; x <= 15; x++) {
    const d = x * x / 225 + y * y / 16, n = efNoise((e.x + x) * 0.2, y * 0.45 + f * 0.13, e.seed); if (d > 0.35 + 0.75 * n) continue;
    esQ(q, on); esPx(q, e.x + x, e.y + y, n > 0.72 ? '#ffae48' : n > 0.6 ? '#da481a' : n > 0.46 ? '#7a180a' : '#2a1416');
  }
  esQ(q, 1);
};
FX_FLOOR.add('esMark');
// a groove scored in the ground: torn lips, glowing where the iron (or the flame) just was, going dark behind it.
// path: [x, the time it got there, (y)]; w: how wide
FX_KINDS.esGroove = (q, e, u, dt) => {
  const w = e.w || 2, fade = clamp((1 - u) * 3, 0, 1);
  esQ(q, fade);
  for (let i = 0; i < e.path.length; i++) {
    const [x, tt, yy] = e.path[i], age = e.t0 + dt - tt, y = (yy == null ? e.y : yy) + (efNoise(x * 0.09, 3, e.seed || 5) - 0.5) * 5 + (hash2(x >> 1, 9, 5) - 0.5) * 1.6; if (age < 0) continue;
    const ww = w * (0.3 + 1.2 * efNoise(x * 0.14, 1, e.seed || 5)) * (1 - 0.5 * clamp(age / 2 - 0.3, 0, 1)), hot = (e.hot == null ? 1 : e.hot) * (1 - age / (e.cool || 0.9) - 0.4 * efNoise(x * 0.2, 7, e.seed || 5));
    for (let o = -Math.ceil(ww); o <= Math.ceil(ww); o++) { const d = Math.abs(o) / (ww + 0.4); if (d > 1.15) continue; esPx(q, x, y + o * 0.6, d > 0.8 ? (o > 0 ? '#6a4a3c' : '#1a1014') : esGlow(hot * (1.2 - d * 0.7))); }
    if (hash2(x | 0, 3, 5) < 0.1) esPx(q, x, y - ww - 1, '#4a3630');
  }
  esQ(q, 1);
};
FX_FLOOR.add('esGroove');
// a horseshoe in flight: path(T) is where it is; a thick glowing shoe turning over, its heat trailing behind it; flat
// and white once batted. It lies by them after, cooling
FX_KINDS.esShoe = (q, e, u, dt) => {
  const T = e.t0 + dt;
  const shoe = (x, y, a0, sy, C, open) => { for (let r = 3; r <= 6; r += 0.5) for (let i = 0; i <= 26; i++) { const a = a0 + Math.PI * ((0.2 - open) + (1.6 + 2 * open) * i / 26); esPx(q, x + Math.cos(a) * r, y + Math.sin(a) * r * sy, r > 5.4 || r < 3.6 ? C[2] : i % 6 === 3 && r > 4 && r < 5 ? C[2] : r > 4.4 ? C[1] : C[0]); } };
  if (T > e.t1) {
    if (!e.land) return;
    const k = clamp((T - e.t1) / (e.life - (e.t1 - e.t0)), 0, 1), hop = Math.max(0, Math.sin(Math.min(1, (T - e.t1) / 0.3) * Math.PI)) * 12, g = 0.8 - k * 1.1;
    esQ(q, clamp((1 - k) * 4, 0, 1)); shoe(e.land.x, e.land.y - hop, 0.6 + hop * 0.1, 0.45, [esGlow(g + 0.15), esGlow(g), k > 0.6 ? '#2a2a32' : '#5a1a10'], e.bent ? 0.14 : 0);
    esQ(q, 1); return;
  }
  const pts = []; for (let k = 0; k <= 8; k++) { const tj = T - 0.1 * (1 - k / 8); if (tj >= e.t0) pts.push(e.path(tj)); }
  const flat = e.flatT != null && T >= e.flatT, C = flat ? ['#ffffff', '#ffe6ae', '#ff9c28'] : [e.tones[0], e.tones[1], '#b83208'], p = e.path(T);
  if (pts.length > 1) efStreak(q, pts, k => (flat ? 5 : 3.6) * k * k, flat ? ['#b83208', '#ff9c28', '#ffe6ae'] : ['#7a180a', '#d8441a', '#ff9838']);
  if (flat) { for (let r = 0; r <= 2; r++) for (let x = -7 + r; x <= 7 - r; x++) { esPx(q, p.x + x, p.y - r, C[r > 1 ? 1 : 0]); esPx(q, p.x + x, p.y + r, C[r > 1 ? 2 : r]); } }
  else shoe(p.x, p.y, (T - e.t0) * (e.spin || 18), 1, C, 0);
};
// a rivet: a white-hot bolt with its head, tapering away to red behind
FX_KINDS.esRivet = (q, e, u, dt) => {
  const T = e.t0 + dt; if (T > e.t1 + 0.07) return;
  const k = clamp((T - e.t0) / (e.t1 - e.t0), 0, 1), b = Math.max(0, k - 0.42) + clamp((T - e.t1) / 0.07, 0, 1) * 0.42, P = f => ({ x: lerp(e.x0, e.x1, f), y: lerp(e.y0, e.y1, f) });
  if (k - b > 0.02) efStreak(q, [P(b), P((b + k) / 2), P(k)], f => (e.w || 2.6) * f, ['#b83208', '#ff9c28', '#ffe6ae', '#ffffff']);
  if (k < 1) { const p = P(k); q.fillStyle = '#ffffff'; q.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3, 3); }
};
// the spark shower: what went up comes down on each of them in turn (e.falls: [{ x, y, L, fy }]), in heavy drops of
// burning iron that burst on the ground round their feet
FX_KINDS.esFountain = (q, e, u, dt) => {
  const T = e.t0 + dt, top = { x: e.x + (e.dir || -1) * 16, y: e.y - e.h - 14 };
  e.falls.forEach((f, fi) => {
    for (let i = 0; i < 15; i++) {
      const h = j => hash2(i, j + fi * 7, e.seed + 3), L = f.L + (h(1) - 0.5) * 0.22, s = (T - (L - 0.4)) / 0.4; if (s < 0 || s > 1) continue;
      const ex = f.x + (h(2) - 0.5) * 46, ey = f.fy + (h(3) - 0.4) * 8, at = z => ({ x: lerp(top.x + (h(4) - 0.5) * 40, ex, Math.pow(z, 0.8)), y: lerp(top.y + (h(5) - 0.5) * 24, ey, z * z) }), pts = [];
      for (let k = 0; k <= 4; k++) pts.push(at(Math.max(0, s - 0.13 * (1 - k / 4))));
      efStreak(q, pts, k => (1.6 + 1.4 * h(6)) * k, ES_JET[h(7) < 0.5 ? 2 : 1]);
    }
    for (let i = 0; i < 6; i++) { const h = j => hash2(i, j + fi * 9, e.seed + 8), dd = T - (f.L + (h(1) - 0.5) * 0.2); if (dd > 0 && dd < 0.3) efJets(q, f.x + (h(2) - 0.5) * 44, f.fy + (h(3) - 0.4) * 7, dd, ES_JET[1], e.seed + i + fi * 10, { n: 3, v: 85, w: 1.8, g: 560, r0: 1 }); }
  });
};
// flame out of the forge door and along the floor, one body: down to the ground, then on to each of them in turn
// (e.pts: [{ x, y, L }], the door first, then the foot of it, then them). spout: only the part out of the door, drawn
// over him; the rest runs under their feet, so it hides nobody
FX_KINDS.esFloorFire = (q, e, u, dt, t) => {
  const T = e.t0 + dt, P = e.pts, fade = T > e.t1 ? clamp(1 - (T - e.t1) / 0.45, 0, 1) : 1; if (fade <= 0) return;
  const S = []; let len = 0;
  for (let i = 1; i < P.length; i++) {
    const A = P[i - 1], B = P[i], k = clamp((T - A.L) / (B.L - A.L), 0, 1); if (k <= 0 || (e.spout && i > 2)) break;
    const x = lerp(A.x, B.x, k), y = lerp(A.y, B.y, k), l = Math.hypot(x - A.x, y - A.y); if (l < 1) break;
    S.push({ ax: A.x, ay: A.y, ux: (x - A.x) / l, uy: (y - A.y) / l, l, at: len, i }); len += l;
  }
  if (!S.length) return;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const s of S) for (const k of [0, s.l]) { const x = s.ax + s.ux * k, y = s.ay + s.uy * k; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.round(x0 - 14); y0 = Math.round(y0 - (e.spout ? 18 : 34)); const W = Math.round(x1 + 14 - x0), H = Math.round(y1 + 5 - y0), dir = S[0].ux < 0 ? -1 : 1;
  skBlaze(q, x0, y0, W, H, (x, y) => {
    let best = 0;
    for (const s of S) {
      if (!e.spout && s.i < 3) continue;
      const px = x - s.ax, py = y - s.ay, al = clamp(px * s.ux + py * s.uy, 0, s.l), dx = px - s.ux * al, dy = (py - s.uy * al) * (s.i > 2 ? 1.5 : 1), d = Math.sqrt(dx * dx + dy * dy), w = s.at + al; if (d > 11) continue;
      const n = efNoise(w * 0.07 - T * 5, 2 + s.i, e.seed), th = (s.i > 2 ? 6 : 5) * (0.55 + 0.8 * n) * clamp((len - w) / 18 + 0.35, 0, 1), k = d / th; if (k > 1) continue;
      if (dy > 0 && s.i > 2 && dy > 5 * efNoise(x * 0.17, T * 3, e.seed + 4)) continue;          // (its foot is uneven)
      const f = clamp(fade * 1.9 - 0.9 * efNoise(w * 0.06, 9, e.seed), 0, 1);                                // (it goes out in patches, not all at once)
      best = Math.max(best, (1.3 - k * 0.6) * (0.65 + 0.5 * n) * f);
    }
    return best;
  }, { len: (18 + 12 * Math.min(1, dt * 2)) * fade + 4, seed: e.seed, t, wind: -dir * 0.3 });
};
// a pool of molten iron round their feet: a thick bright skin with a lip, slopping out, crusting over from its edge in;
// at e.tb it is broken
FX_KINDS.esPool = (q, e, u, dt) => {
  const T = e.t0 + dt, grow = easeOut(clamp(dt / 0.28, 0, 1)), cool = clamp((T - e.t0 - 0.3) / 0.9, 0, 1);
  if (T > e.tb) return;
  const rx = Math.max(1, e.rx * grow), ry = rx * 0.34, f = dt * 1.6 * (1 - cool);
  for (let y = -Math.ceil(ry * 1.3); y <= ry * 1.3; y++) for (let x = -Math.ceil(rx * 1.3); x <= rx * 1.3; x++) {
    const n = efNoise((e.x + x) * 0.13, y * 0.3 + f, e.seed), d = Math.sqrt(x * x / (rx * rx) + y * y / (ry * ry)) + (n - 0.5) * 0.45; if (d > 1) continue;
    const g = efNoise((e.x + x) * 0.24, y * 0.5 - f * 2, e.seed + 4), v = 1.25 - cool * 1.35 - d * 0.35 + (g - 0.5) * 0.5;
    esPx(q, e.x + x, e.y + y, d > 0.88 ? (y > 0 ? '#2a1416' : '#8a3a1a') : v < 0.16 ? (g > 0.6 ? '#6c6c78' : '#3c3a44') : esGlow(v));
  }
  // set: the crust has climbed their feet
  if (cool > 0.35) for (let x = -8; x <= 8; x++) { const hh = Math.round(5 * (1 - Math.abs(x) / 9) * clamp((cool - 0.35) * 3, 0, 1) * (0.7 + 0.6 * hash2(x >> 1, 1, e.seed))); for (let y = 1; y <= hh; y++) esPx(q, e.x + x, e.y - y, y === hh ? '#8a8a98' : hash2(x, y, e.seed) < 0.12 * (1 - cool) ? '#da481a' : '#4c4c5a'); }
};
FX_FLOOR.add('esPool');
// the stream poured from the ladle: a thick rope of iron from the lip to the ground, splashing where it lands
FX_KINDS.esStream = (q, e, u, dt) => {
  const T = e.t0 + dt; if (T > e.t1 + 0.12) return;
  const a = e.from(Math.min(T, e.t1)), hd = easeIn(clamp(dt / 0.14, 0, 1)), tl = clamp((T - e.t1) / 0.12, 0, 1), pts = [];
  for (let i = 0; i <= 10; i++) { const k = lerp(tl, hd, i / 10); pts.push({ x: lerp(a.x, e.x, 1 - (1 - k) * (1 - k) * (1 - 0.4 * k)) + Math.sin(k * 5 + dt * 22) * 0.8 * k, y: lerp(a.y, e.y, k * k * 0.75 + k * 0.25) }); }
  if (hd - tl > 0.05) efStreak(q, pts, k => 2.4 + 0.9 * Math.sin(k * 9 - dt * 30) + k, ['#b83208', '#ffa028', '#ffe6ae', '#ffffff']);
  for (let i = 0; i < 4; i++) { const dd = dt - 0.14 - i * 0.07; if (dd > 0 && dd < 0.34) efJets(q, e.x, e.y, dd, ES_JET[2], 31 + i, { n: 4, v: 110, w: 2, g: 620, r0: 5, wide: 1.1 }); }
};
// steam: one billow that rolls up, curls and wears away (the hammer quenched, the iron cracked)
FX_KINDS.esSteam = (q, e, u, dt) => efSmoke(q, e, e.x, e.y, e.w || 20, e.h || 30, u, dt, ES_STM, e.seed, { n: 8 });
// their weapon too hot to hold: a red glow at the hand and thin smoke curling off it
FX_KINDS.esHot = (q, e, u, dt) => {
  const v = View.of(e.unit); if (!v || e.unit.down) return;
  const k = clamp(dt / e.life, 0, 1), x = v.x + 7, y = e.unit.y - 22;
  esQ(q, (1 - k) * 0.75);
  for (let i = 0; i < 5; i++) esPx(q, x + (i % 3) - 1, y - (i >> 1), k < 0.4 ? '#ffae48' : '#da481a');
  for (let i = 0; i < 10; i++) { const h = j => hash2(i, j, e.seed), s = (dt * 0.8 + h(1)) % 1, sx = x + Math.sin(s * 6 + h(2) * 6) * 2 * s; esQ(q, (1 - s) * 0.5 * (1 - k)); esPx(q, sx, y - 2 - s * 18, s < 0.3 ? '#8a8690' : '#4a4652'); }
  esQ(q, 1);
};
// a molten seam along the ground from x0 to x1, glowing, then bursting upward as one body at e.tb at x1
FX_KINDS.esSeam = (q, e, u, dt, t) => {
  const T = e.t0 + dt, run = clamp(dt / 0.3, 0, 1), dir = Math.sign(e.x1 - e.x0) || -1, n = Math.abs(e.x1 - e.x0);
  const k = T > e.tb ? clamp((T - e.tb) / 0.9, 0, 1) : 0, open = clamp(dt / 0.5, 0, 1);
  // the split: a jagged crack in the floor, its lips dark, molten inside, widening toward them
  for (let i = 0; i <= n * run; i++) {
    const x = e.x0 + dir * i, f = i / Math.max(1, n), jag = Math.round((hash2(i >> 2, 1, e.seed) - 0.5) * 3), w = Math.round((1 + 2 * f) * open);
    const flick = hash2(i, Math.floor(dt * 12), e.seed);
    for (let y = -w; y <= w; y++) {
      const d = Math.abs(y) / Math.max(1, w), c = d >= 0.99 && w > 0 ? '#1a0e0c' : d < 0.4 ? (flick < 0.3 ? '#ffffff' : '#ffe6ae') : d < 0.75 ? '#ffae48' : '#da481a';
      esQ(q, 1 - k * 0.75); esPx(q, x, e.y + jag + y * 0.5, c);
    }
    if (hash2(i, 2, e.seed) < 0.08 && open > 0.5) { esQ(q, (1 - k) * 0.75); esPx(q, x, e.y + jag - w - 1, '#3a2620'); }          // (thrown-up grit on the lips)
  }
  esQ(q, 1);
  // the burst: one tall body of fire up out of the end of the seam, through them
  if (T >= e.tb && T < e.tb + 0.9) {
    const W = 64, H = 104, kk = (T - e.tb) / 0.9, rise = easeOut(Math.min(1, kk * 3.5));
    skBlaze(q, Math.round(e.x1 - W / 2), Math.round(e.y - H), W, H + 3, (x, y) => {
      // (v0.89.1, plan 43: its foot is torn, not a line across the floor)
      const up = (e.y + 2 - 9 * efNoise(x * 0.15, kk * 5, e.seed) - y) / (H * (0.35 + 0.65 * rise)); if (up < 0 || up > 1) return 0;
      const dx = (x - e.x1) / ((11 + 8 * kk) * (1 - 0.55 * up) + 2), wisp = Math.sin(y * 0.21 + kk * 9) * 0.25 * up;
      return Math.max(0, (1.3 - (dx + wisp) * (dx + wisp)) * Math.pow(1 - up, 0.7) * 1.25) * (1 - kk * kk);
    }, { len: 22, seed: e.seed, t, wind: 0 });
  }
};
// the slag wave: a slow heavy roll of molten slag; its crest bright, the body behind cooling to black crust with cracks
// of red. front(T) is where the crest is; it rolls from x0.
FX_KINDS.esSlag = (q, e, u, dt) => {
  // (the coordinator's pass) a real mass, drawn as a height field over the floor: each row of floor from the farthest of
  // them to the nearest gets its surface (one pixel, lit by how it slopes) and, on the nearest row, its face down to the
  // floor. The crest is a rolling hump, bowed (the middle leads), bright on its face; behind it the body dulls to
  // orange, then black crust with red cracks, which cools further once the wave has passed. front(T): the crest's x.
  const T = e.t0 + dt, xf = e.front(T), dir = e.dir, at = e.rows.map(h => [h.y, (h.front(T) - e.x0) * dir]), settle = T > e.t1 ? clamp((T - e.t1) / 1.0, 0, 1) : 0;
  const fade = clamp((e.life - dt) / 0.8, 0, 1), n = Math.round(Math.max(...at.map(r => r[1])));
  if (n <= 0 || fade <= 0) return;
  const yA = Math.round(e.yA), yB = Math.round(e.yB), mid = (yA + yB) / 2, half = Math.max(4, (yB - yA) / 2);
  // this row's front: it comes on in lobes, and the lobe on each of them gets there as its own hit lands
  const nfs = [], nfOf = yy => {
    if (nfs[yy - yA] != null) return nfs[yy - yA]; let j = 0; while (j < at.length - 1 && at[j + 1][0] <= yy) j++; const a = at[j], b = at[Math.min(j + 1, at.length - 1)], f = b[0] > a[0] ? lerp(a[1], b[1], smooth(clamp((yy - a[0]) / (b[0] - a[0]), 0, 1))) : a[1];
    return (nfs[yy - yA] = Math.round(f - Math.pow(Math.abs(yy - mid) / half, 2) * 8 - 20 * (efNoise(yy * 0.13, xf * 0.012, e.seed) - 0.5)));
  };
  const ht = (i, yy) => {
    const nf = nfOf(yy);
    const back = nf - i; if (back < 0) return 0;
    const ck = (back < 4 ? 0.6 + 0.4 * back / 4 : clamp(1 - (back - 4) / 22, 0, 1)) * (1 - settle);
    const lump = efNoise(i * 0.13, yy * 0.3, e.seed) * 3.4;
    return 1.5 + lump + 15 * Math.pow(ck, 1.4) + Math.sin(i * 0.3 - dt * 6 + yy * 0.5) * 1.2 * ck;
  };
  for (let yy = yA; yy <= yB; yy++) {
    for (let i = 0; i <= n; i++) {
      const sp = smooth(clamp(i / 95, 0, 1)), lo = lerp(e.y0 - 5, yA, sp) + (efNoise(i * 0.08, 2, e.seed) - 0.3) * 13 * sp, hi = lerp(e.y0 + 4, yB, sp) - (efNoise(i * 0.08, 40, e.seed) - 0.3) * 13 * sp;
      if (yy < lo || yy > hi) continue;
      const h = ht(i, yy); if (h <= 0) continue;
      const x = e.x0 + dir * i, hn = i < n ? ht(i + 1, yy) : 0, edge = yy >= hi - 1, back = nfOf(yy) - i;
      const slope = h - hn, top = Math.round(yy - h), bot = edge ? yy : Math.round(yy - Math.min(h, Math.max(hn, h - 2)));
      // (v0.89.1, plan 43: it cools in patches, plates of crust riding on it, so there is no line where hot meets black)
      const warm = 1.3 - back / 85 + (efNoise((e.x0 + dir * i) * 0.09, yy * 0.22, e.seed + 8) - 0.5) * 1.1;
      const hot = h > 8 && warm > 0.55, hs = hash2(i, yy, e.seed), plate = efNoise(i * 0.1 + 30, yy * 0.26, e.seed + 2), cool = settle > efNoise(i * 0.07, yy * 0.2, e.seed + 6) * 0.95;
      for (let y = top; y <= bot; y++) {
        const f = (y - top) / Math.max(1, yy - top);          // (0 at the top of the face, 1 at the floor)
        let c;
        if (y === top) c = hot && !cool ? (slope > 0.6 && h > 13 ? '#ffffff' : slope > 0 ? '#fff0c0' : hs < 0.5 ? '#ffae48' : '#f47a1c')
          : warm > 0.5 && !cool ? (warm > 0.95 ? '#ffae48' : warm > 0.78 ? '#f47a1c' : warm > 0.62 ? '#b83208' : '#5a2418')
            : (Math.abs(plate - 0.5) < 0.035 * (1 - settle * 0.7) ? (warm > 0.2 && settle < 0.6 ? '#da481a' : '#6a1a0c') : plate > 0.62 ? '#463a3c' : plate > 0.5 ? '#332a2f' : '#221c22');
        else if (hot && !cool) c = f < 0.25 ? '#ffe6ae' : f < 0.55 ? '#ffae48' : f < 0.8 ? '#da481a' : '#5a2418';
        else c = warm > 0.5 && !cool ? (f < 0.5 ? '#901e08' : '#3a1410') : '#16121a';
        esQ(q, fade); esPx(q, x, y, c);
      }
      if (hot && slope > 0.6 && !cool && hash2(i, yy, Math.floor(dt * 10)) < 0.05) { esQ(q, fade * 0.75); esPx(q, x + dir * 2, top - 2 - hs * 6, '#ffe6ae'); }   // (spatter)
    }
  }
  esQ(q, 1);
};
// Masterwork's cut: one wide sheet of heat swept round him through the row. Each of them has their own stroke of it,
// each wider than the last, falling on their beat (pts[j].L) and torn away behind the edge; on the floor below, the
// line it burned stays red (esGroove)
// Masterwork's overlapping ribbons can cover the same pixel many times.
// Batch the opaque strokes in art coordinates and composite once per frame.
function esCutLayer(e) {
  const r = Math.ceil(Math.max(...e.pts.map(p => p.r)) * 1.15) + 2;
  const x = Math.floor(e.cx - r), y = Math.floor(e.cy - r * e.ry) - 16;
  const c = document.createElement('canvas'), w = c.width = 2 * r + 2;
  c.height = Math.ceil(2 * r * e.ry) + 28;
  const g = c.getContext('2d'), im = g.createImageData(w, c.height);
  const px = new Uint32Array(im.data.buffer);
  const palettes = ES_SWP.map(row => row.map(col => packRGB(...hexRGB(col))));
  return { x, y, c, g, im, px, palettes, fillStyle: 0,
    fillRect(X, Y) { px[(Y - y) * w + X - x] = this.fillStyle; } };
}
FX_KINDS.esCut = (q, e, u, dt) => {
  const layer = e.layer || (e.layer = esCutLayer(e));
  layer.px.fill(0);
  let painted = false;
  const T = e.t0 + dt, P = e.pts;
  for (let j = 1; j < P.length; j++) {
    const B = P[j], g = clamp((T - (B.L - 0.09)) / 0.11, 0, 1), out = clamp((T - B.L - 0.06) / 0.3, 0, 1); if (g <= 0 || out >= 1) continue;
    const a0 = B.th - e.sg * (1.0 + 0.1 * j), a1 = B.th + e.sg * (0.45 + 0.08 * j), n = 34, O = [], I = [], r0 = B.r;
    const from = Math.round(n * 0.6 * out), to = Math.round(n * easeOut(g));
    for (let i = from; i <= to; i++) { const f = i / n, th = lerp(a0, a1, f), r = lerp(r0 * 0.94, r0 * 1.14, f), c = Math.cos(th), s = Math.sin(th) * e.ry, w = 0.27 + 0.035 * j; O.push({ x: e.cx + c * r, y: e.cy + s * r + 8 }); I.push({ x: e.cx + c * r * (1 - w), y: e.cy + s * r * (1 - w) - 14 }); }
    if (O.length > 3) {
      efBlade(layer, O, I, layer.palettes[T < B.L + 0.05 ? 2 : 1], e.seed + j, { out });
      painted = true;
    }
  }
  if (painted) {
    layer.g.putImageData(layer.im, 0, 0);
    q.drawImage(layer.c, layer.x, layer.y);
  }
};
// what Masterwork draws in before the cut: heat off the anvil and the ground, long curling strands sucked into the blade
FX_KINDS.esDrawIn = (q, e, u, dt, t) => {
  const end = e.t0 + e.life;
  for (let i = 0; i < 30; i++) {
    const h = j => hash2(i, j, e.seed), L = 0.34, born = lerp(e.t0, end - L, (i + h(1)) / 30), s = (t - born) / L; if (s < 0 || s > 1) continue;
    const to = esAt(e.act, t, G => G.at(G.p.gL * (0.25 + 0.7 * h(2)))), a = h(3) * TAU, r = 60 + 50 * h(4), pts = [];
    for (let k = 0; k <= 7; k++) { const z = Math.max(0, s - 0.32 * (1 - k / 7)), zz = 1 - easeIn(z), an = a + (1 - zz) * 1.5; pts.push({ x: to.x + Math.cos(an) * r * zz, y: to.y + Math.sin(an) * r * 0.7 * zz }); }
    efStreak(q, pts, k => (1.2 + 1.4 * h(5)) * k * (1 - 0.5 * s), ES_JET[h(6) < 0.4 ? 2 : 1]);
  }
};
// Masterwork's ring: the blow runs out along the ground from the anvil to them, a running crest of fire
FX_KINDS.esBand = (q, e, u, dt, t) => {
  const T = e.t0 + dt, k = clamp((T - e.t0) / (e.t1 - e.t0), 0, 1), x = lerp(e.x0, e.x1, easeIn(k)), dir = Math.sign(e.x1 - e.x0) || -1, gy = px => lerp(e.y0, e.y, clamp((px - e.x0) / (e.x1 - e.x0 || 1), 0, 1)), off = T > e.t1 ? clamp(1 - (T - e.t1) / 0.22, 0, 1) : 1;
  if (off <= 0) return;
  const W = 84, H = 44, x0 = Math.round(x - W / 2 - dir * 20), y0 = Math.round(gy(x) - H + 14);
  skBlaze(q, x0, y0, W, H, (px, py) => {
    const b = (x - px) * dir; if (b < -5 || b > 56 || (px - e.x0) * dir < 0) return 0;
    const hh = (b < 0 ? 12 * (1 + b / 5) : 12 * (1 - b / 56)) * (0.6 + 0.7 * efNoise(px * 0.14, T * 6, e.seed)), up = gy(px) + 2 - 4 * efNoise(px * 0.2, 4, e.seed) - py;
    return up < 0 || up > hh ? 0 : (1.3 - b / 60 - 0.4 * up / hh) * off;
  }, { len: 18, seed: e.seed, t, wind: -dir * 0.5 });
};
FX_FLOOR.add('esSlag');          // (under them: they stand in it as it rolls through)
// ash coming down over the stage after Masterwork: slow flakes that rock as they sink
FX_KINDS.esAshFall = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), s = dt - h(1) * 1.2; if (s < 0) continue;
    const y = e.y0 + h(7) * 50 + s * (16 + 14 * h(2)), x = e.x0 + h(3) * e.w + Math.sin(s * 2.4 + h(4) * 6) * 6, X = Math.round(x), Y = Math.round(Math.min(y, e.floor - 4 + 8 * h(8)));
    esQ(q, clamp((e.life - dt) / 0.8, 0, 1)); q.fillStyle = h(5) < 0.12 && s < 1 ? '#f47a1c' : h(5) < 0.4 ? '#b8a890' : '#6e635c';
    q.fillRect(X, Y, h(6) < 0.5 ? 2 : 1, 1); if (h(6) < 0.25) q.fillRect(X + 1, Y - 1, 1, 1);
  }
  esQ(q, 1);
};
// a spoiled blade or the forge's pipe, thrown off: a heavy bar turning over on an arc, a bounce, then lying there, cooling
FX_KINDS.esThrown = (q, e, u, dt) => {
  const k = clamp(dt / e.fly, 0, 1), after = dt - e.fly, hop = after > 0 && after < 0.22 ? Math.sin(after / 0.22 * Math.PI) * 5 : 0, x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) - Math.sin(k * Math.PI) * e.arc - hop;
  const ang = k < 1 ? dt * e.spin : e.rest + hop * 0.02, L = e.len, w = e.wide || 2, c = Math.cos(ang), s = Math.sin(ang), g = 0.75 - dt / 1.1;
  esQ(q, clamp((e.life - dt) / 0.4, 0, 1));
  for (let a = -L / 2; a <= L / 2; a += 0.5) {
    const bend = a > L * 0.1 ? (a - L * 0.1) * 0.25 : 0, tip = e.tip && a > L / 2 - 8 ? (L / 2 - a) / 8 : 1;
    for (let o = -w; o <= w; o += 0.5) { if (Math.abs(o) > w * tip) continue; const oo = o + bend; esPx(q, x + c * a - s * oo, y + s * a + c * oo, Math.abs(o) > w - 0.6 ? '#1c181e' : g > 0.2 && a > 0 ? esGlow(g - 0.2 * Math.abs(o)) : o < 0 ? '#a0a0ac' : '#5c5c68'); }
  }
  esQ(q, 1);
};
// a blade crumbling: flakes falling from along it
FX_KINDS.esCrumble = (q, e, u, dt) => {
  for (let i = 0; i < 60; i++) {
    const h = j => hash2(i, j, e.seed), f = h(1), s = dt - f * 0.4; if (s < 0) continue;
    const x = lerp(e.x0, e.x1, f) + (h(2) - 0.5) * 3 + s * (h(3) - 0.5) * 20, y = lerp(e.y0, e.y1, f) + s * s * 90;
    if (y > e.floor) continue;
    esQ(q, clamp(1 - s, 0, 1)); esPx(q, x, y, h(4) < 0.3 ? '#a0a0ac' : h(4) < 0.7 ? '#6c6c78' : '#3e3e48');
  }
  esQ(q, 1);
};

// ---------------------------------------------------------------- the moves
const ES_ANVIL = G => G.anvilFace, ES_HEAD = G => G.ham, ES_TONGS = G => G.tongs || G.handL;
ART.smith.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return;
  // (v0.89.1, plan 43: fy is the floor where he is working: at home, or by the one he walked up to)
  const U = a.actor, id = a.id, fy = a.move && a.move.stay ? U.y : V.strikeAt(a).y, heat = U.esNumHeat != null ? U.esNumHeat : esHeat(U), H = esTone(heat), light = o => { if (V.lights) V.lights.push(o); };
  const live = i => !(a.done && i >= a.bi), at = (T, f) => esAt(a, T, f), lightOf = h => ES_LIGHT[clamp(h, 0, 2)];
  // a blow of the hammer on the anvil: a clear ring, sparks of the iron's colour
  const tap = (T, key, big) => {
    if (!due(key, T)) return;
    const p = at(T, ES_ANVIL);
    Sfx.play(big ? 'esAnvilHit' : 'esTap', T - t, { heat });
    Fx.kind('esJets', { x: p.x, y: p.y, t0: T, life: big ? 0.4 : 0.28, seed: 4 + Math.round(T * 9), tones: ES_JET[big ? 2 : heat], n: big ? 9 : 5, v: big ? 190 : 110, w: big ? 2.4 : 1.7, g: 560, wide: 1.1, r0: 2, fall: 12 });
    Fx.star({ x: p.x, y: p.y - 1, t0: T, size: big ? 6 : 4 });
    light({ x: p.x, y: p.y - 3, r: big ? 34 : 20, col: lightOf(heat), a: big ? 0.3 : 0.2, t0: T, life: 0.12 });
  };
  const hitOn = (L, tv, tu, size, o = {}) => {
    const c = esHitAt(tv, tu, dir, o.up);
    const b = ES_BST[o.heat == null ? heat : o.heat];
    if (size > 5) Fx.burst({ x: c.x, y: c.y, t0: L, r: 5 + size, life: 0.3, tones: b }); else Fx.star({ x: c.x, y: c.y, t0: L, size });
    Fx.spray({ x: c.x, y: c.y, t0: L, ang: o.down ? 90 : dir < 0 ? 165 : 15, spread: o.down ? 1.3 : 0.7, n: 5 + size, speed: 150 + 14 * size, tones: [b[0], b[1], b[3], b[4]] });
    V.shake = { t0: L, amp: 1 + size * 0.45, dir: o.down ? 0 : dir, down: !!o.down, len: 0.1 + size * 0.02 };
    light({ x: c.x, y: c.y, r: 18 + 3 * size, col: lightOf(heat), a: 0.22, t0: L, life: 0.14 });
    Sfx.play(o.sfx || 'esHit', L - t, { big: size > 6, heat });
  };
  // (v0.89.1, plan 43) what a great blow leaves: a cracked dent, a billow of ash behind them, lumps and embers
  const ground = (L, x, y, r, o = {}) => {
    const sd = o.seed || 7, hot = o.hot == null ? 0.3 * heat : o.hot;
    Fx.kind('esScar', { x, y: y + 1, r, t0: L, life: o.lie || 2.4, seed: sd, hot: o.hot == null ? 0.4 + 0.3 * heat : o.hot });
    Fx.kind('esPuff', { x, y: y + 2, w: r * 0.9, h: o.h || r * 0.8, t0: L, life: 0.75 + r * 0.012, seed: sd + 1, low: o.low });
    Fx.kind('esChunks', { x, y, n: Math.round(r / 5) + 2, v: 90 + r * 2.4, t0: L, life: o.lie ? o.lie - 0.2 : 2.0, seed: sd + 2, hot, tones: o.tones || ES_DIRT });
    if (o.embers !== 0) Fx.kind('esEmbers', { x, y, w: r * 0.7, h: r * 1.5, n: o.embers || 12, t0: L + 0.05, life: 1.5, seed: sd + 3 });
  };
  // the sheet of air behind the hammer (or the blade) as it comes down
  const swipe = (t0, t1, o = {}) => Fx.kind('esSwipe', Object.assign({ act: a, t0, t1, life: t1 - t0 + 0.14, out: G => G.at(ES_HAM + 7), inn: G => G.at(ES_HAM - 26), tones: ES_SWP[heat], seed: 3 }, o));
  // the row's beats: the ground smoulders under the one each is for, with a sound
  const cue = (b, i, ahead) => {
    const tv = V.of(b.tgt || a.target); if (!tv) return;
    const c0 = b.L - ahead;
    if (due('cue' + i, c0)) { Fx.kind('esMark', { x: tv.x, y: (b.tgt || a.target).y + 1, r0: 24, t0: c0, life: ahead, heat: Math.max(1, heat), seed: 70 + i }); Sfx.play('esCue', c0 - t); }
  };
  const setDown = (T, f, fy0) => { if (!due('set', T)) return; const p = at(T, f || (G => G.anvil)); Sfx.play('esAnvilSet', T - t); Fx.kind('esPuff', { x: p.x, y: (fy0 || fy) + 2, w: f ? 34 : 20, h: f ? 24 : 14, low: true, n: 11, t0: T, life: 0.6, seed: 17 }); Fx.kind('esChunks', { x: p.x, y: (fy0 || fy), n: f ? 7 : 4, v: 80, t0: T, life: 1.2, seed: 18, tones: ES_DIRT }); V.shake = { t0: T, amp: 1.5, down: true, len: 0.12 }; };
  const doorGlow = (T, r = 44) => { if (!due('door', T)) return; const p = at(T, G => G.door); Sfx.play('esDoor', T - t); light({ x: p.x, y: p.y, r, col: [255, 150, 70], a: 0.4, t0: T, life: 0.5 }); };

  if (id === 'esRhythm') setDown(a.t0 + 0.68);
  if (id === 'esKick') {
    setDown(a.t0 + 0.6, null, U.y);
    const b = a.blows[0];
    if (b && due('skid', b.L - 0.45)) {
      // the skid: the anvil's path, a groove left behind it, sparks off its foot
      const T0 = b.L - 0.45, path = [];
      let px = null;
      for (let k = 0; k <= 24; k++) {
        const T = T0 + 0.45 * k / 24, x = Math.round(at(T, G => G.anvil).x);
        if (px == null) path.push([x, T, at(T, G => G.anvil).y]); else for (let j = 1; j <= Math.abs(x - px); j++) path.push([px + Math.sign(x - px) * j, T, at(T, G => G.anvil).y]);
        px = x;
      }
      Fx.kind('esGroove', { path, y: fy, w: 3, t0: T0, life: 2.6 });
      Sfx.play('esSkid', T0 - t);
      // (a rooster tail of sparks off its foot, and the dust it drags up)
      Fx.kind('esSpew', { from: T => { const p = at(T, G => G.anvil); return { x: p.x - dir * 8, y: p.y - 1 }; }, t0: T0, t1: b.L - 0.04, life: 0.9, n: 34, ang: dir < 0 ? 28 : 152, spread: 20, v: 210, g: 560, w: 2.2, sl: 0.3, tones: ES_JET[1], seed: 21 });
      const K = at(T0, G => G.anvil); Fx.kind('esPuff', { x: K.x - dir * 4, y: K.y + 2, w: 24, h: 20, low: true, n: 11, t0: T0, life: 0.7, seed: 22 });
      [0.12, 0.24, 0.36].forEach((z, k) => Fx.kind('esPuff', { x: at(T0 + z, G => G.anvil).x - dir * 12, y: at(T0 + z, G => G.anvil).y + 2, w: 28, h: 13, n: 11, t0: T0 + z, life: 0.55, seed: 23 + k }));
      Fx.star({ x: K.x - dir * 6, y: K.y - 8, t0: T0, size: 5 });
    }
  }
  if (id === 'esShoes') doorGlow(a.t0 + 0.2);
  if (id === 'esRivet') doorGlow(a.t0 + 0.2, 30);
  if (id === 'esSparks' && a.blows[0]) {
    const T0 = a.blows[0].L - 0.62;
    setDown(a.t0 + 0.34);
    if (due('spsw', T0 - 0.12)) { swipe(T0 - 0.11, T0 + 0.01, { tones: ES_SWP[Math.max(1, heat)] }); Sfx.play('esSwingBig', T0 - 0.12 - t); }
    if (due('strike', T0)) {
      const p = at(T0, ES_ANVIL), falls = a.blows.map(b => ({ x: V.of(b.tgt || a.target).x, fy: (b.tgt || a.target).y, L: b.L }));
      Sfx.play('esAnvilHit', T0 - t, { heat: 2 }); Sfx.play('esFountain', T0 + 0.05 - t);
      Fx.kind('esFountain', { x: p.x, y: p.y - 2, h: 96, dir, t0: T0, life: a.blows[a.blows.length - 1].L - T0 + 0.4, falls, seed: 91 });
      // the billet bursts: everything in it goes up at once, a solid sheet first, then strand after strand
      Fx.burst({ x: p.x, y: p.y, t0: T0, r: 20, life: 0.4, tones: ES_BST[2] });
      Fx.kind('esJets', { x: p.x, y: p.y, t0: T0, life: 0.7, seed: 92, tones: ES_JET[2], n: 9, v: 330, w: 2.8, g: 700, wide: 0.6, dir: dir * 0.1, r0: 3, fall: 12 });
      Fx.kind('esSpew', { from: () => p, t0: T0, t1: T0 + 0.42, life: 1.0, n: 80, ang: 90 - dir * 9, spread: 20, v: 460, g: 720, w: 2.4, tail: 0.1, sl: 0.5, tones: ES_JET[2], seed: 93 });
      ground(T0, p.x, fy, 34, { seed: 94, hot: 0.9 });
      V.shake = { t0: T0, amp: 4, down: true, len: 0.22 };
      light({ x: p.x, y: p.y - 40, r: 100, col: [255, 200, 130], a: 0.32, t0: T0, life: 0.9 });
    }
    a.blows.forEach((b, i) => cue(b, i, 0.8));
  }
  if (id === 'esBellows') {
    [0.45, 0.75, 1.05].forEach((T, k) => {
      if (!due('st' + k, a.t0 + T)) return;
      const p = at(a.t0 + T, G => ({ x: G.sx + G.fs * G.p.blx, y: -6 })), d = at(a.t0 + T, G => G.door);
      Sfx.play('esBellows', a.t0 + T - t, { k });
      // (each stamp: the ground jumps, and the forge coughs fire out of its pipe, higher every time)
      const pp = at(a.t0 + T, G => ({ x: G.forgeO.x - 4, y: G.forgeO.y - 72 }));
      Fx.kind('esPuff', { x: p.x, y: fy + 2, w: 15 + 5 * k, h: 10 + 4 * k, low: true, n: 11, t0: a.t0 + T, life: 0.5, seed: 24 + k });
      Fx.kind('esFire', { x: pp.x, y: pp.y + 4, w: 5 + 2 * k, h: 16 + 12 * k, t0: a.t0 + T, life: 0.4 + 0.08 * k, seed: 27 + k });
      Fx.kind('esEmbers', { x: pp.x, y: pp.y, w: 14, h: 26 + 10 * k, n: 5 + 4 * k, t0: a.t0 + T, life: 1.0, seed: 30 + k });
      V.shake = { t0: a.t0 + T, amp: 1 + k, down: true, len: 0.1 };
      light({ x: d.x, y: d.y, r: 40 + 10 * k, col: [255, 140, 60], a: 0.3 + 0.08 * k, t0: a.t0 + T, life: 0.2 });
    });
    const bl = a.blows[a.blows.length - 1];
    if (bl && due('flame', a.t0 + 1.5)) {
      const T0 = a.t0 + 1.5, door = at(T0, G => G.door), hits = a.blows.map(b => ({ x: V.of(b.tgt || a.target).x, y: (b.tgt || a.target).y + 1, L: b.L }));
      const pts = [{ x: door.x, y: door.y, L: T0 }, { x: door.x + dir * 15, y: lerp(door.y, fy, 0.34), L: T0 + 0.05 }, { x: door.x + dir * 27, y: fy, L: T0 + 0.11 }].concat(hits);
      for (const spout of [true, false]) Fx.kind('esFloorFire', { pts, spout, floor: !spout, t0: T0, t1: bl.L + 0.15, life: bl.L - T0 + 0.65, seed: 33 });
      Sfx.play('esRoar', T0 - t, { dur: bl.L - T0 + 0.4 });
      // the ground it ran over stays burnt; the light stays by the door, so none of it runs ahead of the flame
      const path = [];
      for (let k = 3; k < pts.length; k++) { const A = pts[k - 1], Z = pts[k], n = Math.ceil(Math.hypot(Z.x - A.x, Z.y - A.y)); for (let i = 0; i < n; i++) path.push([Math.round(lerp(A.x, Z.x, i / n)), lerp(A.L, Z.L, i / n), lerp(A.y, Z.y, i / n)]); }
      Fx.kind('esGroove', { path, w: 4, hot: 0.75, cool: 1.5, t0: T0, life: bl.L - T0 + 2.2, seed: 34 });
      light({ x: door.x, y: door.y, r: 60, col: [255, 140, 60], a: 0.35, t0: T0, life: 0.6 });
    }
    a.blows.forEach((b, i) => cue(b, i, 0.8));
  }
  if (id === 'esCast') {
    doorGlow(a.t0 + 0.6);
    const b = a.blows[0], b2 = a.blows[1];
    if (b && due('pour', b.L - 0.25)) {
      const tv = V.of(a.target), T0 = b.L - 0.25;
      Fx.kind('esStream', { from: T => at(T, G => (G.ladle ? castAt(G.ladle, G.p.la)(3) : G.handL)), x: tv.x, y: fy, t0: T0, t1: b.L + 0.05, life: 0.4 });
      Fx.kind('esPool', { x: tv.x, y: fy + 1, rx: 21, t0: b.L - 0.11, tb: b2 ? b2.L : b.L + 1, life: (b2 ? b2.L : b.L + 1) - b.L + 0.6, seed: 44 });
      Sfx.play('esPour', T0 - t);
      Fx.kind('esPuff', { x: tv.x, y: fy + 1, w: 24, h: 34, t0: b.L, life: 1.1, seed: 45, tones: ES_STM });
      Fx.kind('esEmbers', { x: tv.x, y: fy, w: 18, h: 30, n: 10, t0: b.L, life: 1.2, seed: 46 });
      light({ x: tv.x, y: fy - 4, r: 38, col: [255, 170, 90], a: 0.3, t0: b.L - 0.08, life: 0.7 });
    }
  }
  if (id === 'esTongs') {
    const b = a.blows[0];
    if (b && due('held', b.L + 0.6)) {
      const T = b.L + 0.6, p = at(T, G => G.door);
      Sfx.play('esFlare', T - t);
      // the forge roars over what the tongs hold: fire out of the door, iron spitting, and it smokes after
      Fx.kind('esFire', { x: p.x, y: p.y + 8, w: 12, h: 46, t0: T - 0.06, life: 0.7, seed: 57 });
      Fx.kind('esSpew', { from: () => p, t0: T, t1: T + 0.4, life: 0.8, n: 26, ang: 90 - dir * 30, spread: 45, v: 190, g: 560, w: 2.2, tones: ES_JET[2], seed: 58 });
      Fx.kind('esEmbers', { x: p.x, y: p.y, w: 22, h: 44, n: 18, t0: T, life: 1.3, seed: 59 });
      light({ x: p.x, y: p.y, r: 54, col: [255, 140, 60], a: 0.5, t0: T, life: 0.35 });
    }
  }
  if (id === 'esTemper') {
    if (due('dip', a.t0 + 0.7)) { const p = at(a.t0 + 0.7, ES_HEAD); Sfx.play('esQuench', a.t0 + 0.7 - t); Fx.kind('esSteam', { floor: true, x: p.x - dir * 6, y: p.y + 4, t0: a.t0 + 0.7, life: 1.5, h: 84, w: 44, seed: 61 }); Fx.kind('esSteam', { x: p.x + dir * 6, y: p.y + 3, t0: a.t0 + 0.72, life: 0.9, h: 26, w: 17, seed: 62 }); Fx.kind('esSpew', { from: () => p, t0: a.t0 + 0.7, t1: a.t0 + 0.95, life: 0.6, n: 16, ang: 90 - dir * 25, spread: 50, v: 150, g: 620, w: 1.8, tones: ['#4a5a6a', '#a8c0cc', '#f0f6f8'], seed: 63 }); }
    if (due('plate', a.t0 + 1.35)) {
      const T = a.t0 + 1.35, p = at(T, G => G.plate);
      Sfx.play('esPlate', T - t); Fx.burst({ x: p.x, y: p.y, t0: T, r: 13, life: 0.3, tones: ES_BST[0] });
      Fx.spray({ x: p.x, y: p.y, t0: T, ang: dir < 0 ? 160 : 20, spread: 1.2, n: 18, speed: 260 });
      Fx.ring({ x: p.x, y: p.y, r0: 6, r1: 46, ry: 1, t0: T + 0.02, life: 0.26, tones: ['#f4f4fa', '#b4b4c2', '#4a4a56'] });
      // (the ring of it goes down through him into the ground)
      Fx.kind('esPuff', { x: av.x, y: fy + 2, w: 42, h: 14, low: true, n: 11, t0: T + 0.05, life: 0.8, seed: 64 });
      V.shake = { t0: T, amp: 2.5, down: true, len: 0.16 };
    }
  }
  if (id === 'esBlade') {
    doorGlow(a.t0 + 1.0, 60);
    if (due('draw', a.t0 + 1.4)) { Sfx.play('esDraw', a.t0 + 1.4 - t); const p = at(a.t0 + 1.4, G => G.door); Fx.kind('esFire', { x: p.x, y: p.y + 8, w: 13, h: 40, t0: a.t0 + 1.36, life: 0.8, seed: 71 });
      // molten iron runs off the blade as it comes up out of the coals, all the way to the top of his reach
      Fx.kind('esSpew', { from: T => at(T, G => G.at(G.p.gL * (0.3 + 0.65 * hash2(Math.round(T * 60), 1, 3)))), t0: a.t0 + 1.5, t1: a.t0 + 2.5, life: 1.6, n: 46, ang: 270, spread: 60, v: 45, g: 430, w: 2, sl: 0.55, gy: fy + 1, tones: ES_JET[2], seed: 72 });
      Fx.kind('esEmbers', { x: p.x, y: p.y - 10, w: 34, h: 60, n: 22, late: 0.9, t0: a.t0 + 1.5, life: 1.8, seed: 73 });
      light({ x: p.x, y: p.y - 20, r: 76, col: [255, 200, 130], a: 0.36, t0: a.t0 + 1.4, life: 1.4 }); }
    const bl = a.blows[a.blows.length - 1];
    if (bl && due('throw', bl.L + 0.45)) { const T = bl.L + 0.45, h = at(T - 0.1, G => G.hand); Fx.kind('esThrown', { x0: h.x, y0: h.y - 10, x1: h.x - dir * 70, y1: fy - 1, arc: 44, fly: 0.55, spin: 11, rest: 0.05, len: 76, wide: 3, tip: true, t0: T, life: 2.0 }); Fx.kind('esPuff', { x: h.x - dir * 70, y: fy + 2, w: 30, h: 12, low: true, n: 11, t0: T + 0.55, life: 0.6, seed: 74 }); Sfx.play('esThrow', T - t); Sfx.play('esClang', T + 0.55 - t); }
  }
  if (id === 'esSlag') {
    if (due('lift', a.t0 + 0.6)) Sfx.play('esHeave', a.t0 + 0.6 - t);
    setDown(a.t0 + 1.1, G => G.forgeAt);
    const b0 = a.blows[0], bl = a.blows[a.blows.length - 1];
    if (b0 && due('kick', b0.L - 0.45)) {
      const T0 = b0.L - 0.45, mouth = at(T0 + 0.12, G => G.forgeTop || G.forgeAt), hits = a.blows.map(b => ({ x: V.of(b.tgt || a.target).x, y: (b.tgt || a.target).y, L: b.L }));
      const pipe = at(T0 - 0.02, G => ({ x: G.forgeAt.x, y: G.forgeAt.y - 70 }));
      Fx.kind('esThrown', { x0: pipe.x, y0: pipe.y, x1: pipe.x + dir * 46, y1: fy + 3, arc: 26, fly: 0.5, spin: 9, rest: 0.1, len: 40, wide: 3, t0: T0, life: bl.L - T0 + 1.4 }); Fx.star({ x: mouth.x - dir * 12, y: fy - 22, t0: T0, size: 6 });
      Fx.kind('esJets', { x: mouth.x, y: fy - 4, t0: T0 + 0.1, life: 0.7, seed: 85, tones: ES_JET[2], n: 10, v: 260, w: 3.8, g: 640, wide: 0.7, dir: dir * 0.8, r0: 7, fall: 6 });
      Fx.kind('esPuff', { x: mouth.x, y: fy + 2, w: 46, h: 50, t0: T0 + 0.12, life: 1.2, seed: 86 });
      Sfx.play('esClang', T0 + 0.5 - t);
      // (each of them has a lobe of it coming, on them as their hit lands: rows)
      const x0 = mouth.x, front = T => { if (T <= T0 + 0.12) return x0; let px = x0, pt = T0 + 0.12; for (const h of hits) { if (T <= h.L) return lerp(px, h.x, smooth((T - pt) / (h.L - pt))); px = h.x; pt = h.L; } return px + (T - pt) * dir * 30; };
      Sfx.play('esKickForge', T0 - t); Sfx.play('esSlag', T0 + 0.1 - t, { dur: bl.L - T0 + 0.6 });
      const ys = hits.map(h => h.y).concat([fy]);
      const seen = new Set(), rows = hits.filter(h => !seen.has(h.y) && seen.add(h.y)).map(h => ({ y: h.y, front: T => { const k = (T - T0 - 0.12) / (h.L - T0 - 0.12); return k <= 0 ? x0 : k < 1 ? lerp(x0, h.x + dir * 12, k * k) : h.x + dir * (12 + (T - h.L) * 30); } })).sort((a, b) => a.y - b.y);
      Fx.kind('esSlag', { x0, dir, rows, y0: fy, yA: Math.min(...ys) - 4, yB: Math.max(...ys) + 3, front, t0: T0 + 0.1, t1: bl.L + 0.4, life: bl.L - T0 + 2.0, seed: 81 });
      light({ x: lerp(x0, hits[hits.length - 1].x, 0.5), y: fy - 10, r: 110, col: [255, 120, 50], a: 0.28, t0: T0 + 0.1, life: bl.L - T0 + 0.6 });
      V.shake = { t0: T0, amp: 4, dir, len: 0.14 };
    }
    a.blows.forEach((b, i) => cue(b, i, 0.9));
  }
  if (id === 'esMaster') {
    setDown(a.t0 + 0.9);
    const cuts = a.blows.filter(b => b.def.esEach === 'mc');
    if (cuts.length) {
      const c0 = cuts[0], cl = cuts[cuts.length - 1];
      if (due('lift', c0.L - 1.4)) { Sfx.play('esDraw', c0.L - 1.4 - t); const p = at(c0.L - 1.4, ES_ANVIL); light({ x: p.x, y: p.y - 20, r: 90, col: [255, 236, 200], a: 0.5, t0: c0.L - 1.4, life: 1.6 }); }
      if (due('drawin', c0.L - 1.25)) { Fx.kind('esDrawIn', { act: a, t0: c0.L - 1.25, life: 1.12, seed: 96 }); Fx.kind('esSpew', { from: T => at(T, G => G.at(G.p.gL * (0.2 + 0.7 * hash2(Math.round(T * 90), 1, 3)))), t0: c0.L - 1.35, t1: c0.L - 0.5, life: 1.3, n: 34, ang: 270, spread: 60, v: 40, g: 400, w: 2, sl: 0.5, gy: fy + 1, tones: ES_JET[2], seed: 88 }); }
      if (due('cutsw', c0.L - 0.1)) swipe(c0.L - 0.08, c0.L + 0.03, { out: G => G.at(G.p.gL + 3), inn: G => G.at(G.p.gL * 0.4), tones: ES_SWP[2], life: 0.3, seed: 89 });
      if (due('turn', c0.L - 0.95)) Sfx.play('esTurnSlow', c0.L - 0.95 - t);
      // the held moment: high over his head, the blade flashes end to end and the heat blooms off it
      if (due('glint', c0.L - 0.62)) {
        const T = c0.L - 0.62, tip = at(T, G => G.at(G.p.gL)), mid = at(T, G => G.at(G.p.gL * 0.55));
        Fx.star({ x: tip.x, y: tip.y, t0: T, size: 10 });
        light({ x: mid.x, y: mid.y, r: 110, col: [255, 190, 110], a: 0.4, t0: T, life: 0.6 });
        Sfx.play('esFlare', T - t);
      }
      if (due('cutline', c0.L - 0.06)) {
        // the cut is level, swept round him: seen from here a flattened ring round his feet (ry: how flat), the
        // farthest back first, through each of them on their beat, and on past the last
        const T = c0.L - 0.06, C = { x: av.x, y: fy }, ry = 0.35, up = 26, pol = [];
        for (const b of cuts) { const u = b.tgt || a.target, tv = V.of(u); if (!tv) continue; const dx = tv.x - C.x, dy = (u.y - C.y) / ry; pol.push({ th: Math.atan2(dy, dx), r: Math.hypot(dx, dy), L: b.L }); }
        if (pol.length) {
          for (let k = 1; k < pol.length; k++) { while (pol[k].th - pol[k - 1].th > Math.PI) pol[k].th -= 2 * Math.PI; while (pol[k].th - pol[k - 1].th < -Math.PI) pol[k].th += 2 * Math.PI; }
          const sg = pol.length > 1 ? Math.sign(pol[pol.length - 1].th - pol[0].th) || 1 : (dir < 0 ? 1 : -1), z = pol[pol.length - 1];
          pol.unshift({ th: pol[0].th - sg * 0.45, r: pol[0].r * 0.8, L: T });
          pol.push({ th: z.th + sg * 0.4, r: z.r * 1.1, L: z.L + 0.1 });
          Sfx.play('esCutWide', T - t);
          Fx.kind('esCut', { cx: C.x, cy: C.y - up, ry, pts: pol, sg, t0: T, life: z.L + 0.6 - T, seed: 97 });
          // the line it burned along the ground under them, all the way round
          const path = [];
          for (let k = 1; k < pol.length; k++) { const A = pol[k - 1], Z = pol[k], n = Math.ceil(Math.abs(Z.th - A.th) * Math.max(A.r, Z.r)); for (let i = 0; i < n; i++) { const f = i / n, th = lerp(A.th, Z.th, f), r = lerp(A.r, Z.r, f); path.push([Math.round(C.x + Math.cos(th) * r), lerp(Z.L - 0.09, Z.L, f), C.y + Math.sin(th) * r * ry + 2]); } }
          Fx.kind('esGroove', { path, w: 3.5, cool: 2.2, t0: T, life: cl.L + 3.2 - T, seed: 98 });
        }
        V.shake = { t0: c0.L, amp: 2, dir, len: 0.12 };
      }
      if (due('ashfall', cl.L + 0.9)) Fx.kind('esAshFall', { x0: av.x + dir * 20 - 220, w: 260, y0: fy - 110, floor: fy + 8, n: 120, t0: cl.L + 0.9, life: 4.0, seed: 99 });
      if (due('crumble', cl.L + 1.85)) { const T = cl.L + 1.85, h = at(T - 0.05, G => G.hand), tip = at(T - 0.05, G => G.at(G.p.gL)); Sfx.play('esCrumble', T - t); Fx.kind('esCrumble', { x0: h.x, y0: h.y, x1: tip.x, y1: tip.y, floor: fy + 2, t0: T, life: 1.6, seed: 98 }); }
    }
    a.blows.forEach((b, i) => cue(b, i, b.def.esEach === 'mr' ? 0.8 : 0.7));
  }

  // ---- each blow
  a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tu = b.tgt || a.target, tv = V.of(tu), L = b.L, d = b.def;
    if (!tv) return;
    if (d.rhythm != null) {
      tap(L - 0.5, 'ta' + i); tap(L - 0.25, 'tb' + i);
      if (due('sw' + i, L - 0.1)) { Sfx.play('esSwing', L - 0.1 - t); swipe(L - 0.1, L + 0.01, { seed: 5 + i }); }
      if (due('h' + i, L)) {
        hitOn(L, tv, tu, 5 + d.rhythm, { down: true, dy: -0.6 });
        ground(L, tv.x - dir * 2, fy, 20 + 10 * d.rhythm, { seed: 10 + i * 5, low: d.rhythm < 2, embers: heat ? 6 + 5 * d.rhythm : 0 });
        if (d.rhythm === 2) V.shake = { t0: L, amp: 4.5, down: true, len: 0.22 };
      }
    }
    if (d.skid && due('sk' + i, L)) { hitOn(L, tv, tu, 6, { up: 6, heat: 1, sfx: 'esShin' }); Fx.kind('esPuff', { x: tv.x, y: fy + 2, w: 26, h: 20, low: true, n: 11, t0: L, life: 0.7, seed: 26 }); Fx.kind('esChunks', { x: tv.x, y: fy, n: 6, v: 130, dir: dir * 0.6, t0: L, life: 1.6, seed: 27, tones: ES_DIRT }); }
    if (d.anvilHit) {
      if (due('sw' + i, L - 0.1)) { Sfx.play('esSwing', L - 0.1 - t); swipe(L - 0.1, L + 0.01, { seed: 9 }); }
      if (due('ah' + i, L)) {
        const p = at(L, ES_ANVIL);
        Sfx.play('esAnvilHit', L - t, { heat }); Sfx.play('esBigRing', L - t);
        Fx.kind('esJets', { x: p.x, y: p.y, t0: L, life: 0.5, seed: 28, tones: ES_JET[Math.max(1, heat)], n: 10, v: 240, w: 2.8, g: 640, wide: 1.2, r0: 3, fall: 12 });
        // the shock goes through the anvil and bursts flat out of its far side into them
        Fx.kind('esJets', { x: p.x + dir * 9, y: p.y + 6, t0: L + 0.02, life: 0.4, seed: 29, tones: ES_JET[heat], n: 9, v: 250, w: 2.2, g: 520, wide: 0.5, dir: dir * 0.9, r0: 4, fall: 8 });
        ground(L, p.x + dir * 6, fy, 40, { seed: 30, embers: 14 });
        hitOn(L + 0.03, tv, tu, 8, { up: 14, dy: -0.5 });
        V.shake = { t0: L, amp: 4, down: true, len: 0.2 };
      }
    }
    if (d.shoe) {
      const tc = esHitAt(tv, tu, dir, 26), tones = heat > 1 ? ES_TONE[2] : ['#fff0c8', '#ffae48', '#da481a'];
      if (d.shoe < 3) {
        const Tr = d.shoe === 1 ? L - 0.3 : L - 0.17;
        if (due('sh' + i, Tr)) {
          const R = at(Tr, ES_TONGS), P = T => { const k = clamp((T - Tr) / (L - Tr), 0, 1); return { x: lerp(R.x, tc.x, k), y: lerp(R.y, tc.y, k) - Math.sin(k * Math.PI) * 22 }; };
          Fx.kind('esShoe', { path: P, t0: Tr, t1: L, life: L - Tr + 1.2, land: { x: tv.x + 6 + i * 3, y: fy - 1 }, tones, spin: 20, seed: 40 + i });
          Sfx.play('esToss', Tr - t);
        }
        if (due('shh' + i, L)) { hitOn(L, tv, tu, 6, { up: 26, heat: Math.max(1, heat) }); Fx.kind('esEmbers', { x: tv.x, y: tu.y - 14, w: 14, h: 24, n: 7, t0: L, life: 1.0, seed: 51 + i }); Sfx.play('esShoeRing', L + 0.25 - t); }
      } else {
        const Tu = L - 0.55, Tb = L - 0.2;
        if (due('sh' + i, Tu)) {
          const R = at(Tu, ES_TONGS), B = at(Tb, ES_HEAD), P = T => {
            if (T < Tb) { const k = clamp((T - Tu) / (Tb - Tu), 0, 1); return { x: lerp(R.x, B.x, k), y: lerp(R.y, B.y, k) - Math.sin(k * Math.PI) * 46 }; }
            const k = clamp((T - Tb) / (L - Tb), 0, 1); return { x: lerp(B.x, tc.x, k), y: lerp(B.y, tc.y, k) };
          };
          Fx.kind('esShoe', { path: P, t0: Tu, t1: L, flatT: Tb, life: L - Tu + 1.4, land: { x: tv.x + 10, y: fy - 1 }, bent: true, tones, spin: 14, seed: 49 });
          Sfx.play('esToss', Tu - t);
        }
        if (due('bat' + i, Tb)) { const B = at(Tb, ES_HEAD); Sfx.play('esBat', Tb - t); swipe(Tb - 0.09, Tb + 0.07, { seed: 12 }); Fx.burst({ x: B.x, y: B.y, t0: Tb, r: 12, life: 0.28, tones: ES_BST[2] }); Fx.spray({ x: B.x, y: B.y, t0: Tb, ang: dir < 0 ? 170 : 10, spread: 0.8, n: 16, speed: 280, tones: ['#ffffff', '#fff0c8', '#ff9c28', '#b83208'] }); V.shake = { t0: Tb, amp: 2.4, dir, len: 0.12 }; light({ x: B.x, y: B.y, r: 40, col: ES_LIGHT[2], a: 0.4, t0: Tb, life: 0.15 }); }
        if (due('shh' + i, L)) { hitOn(L, tv, tu, 8, { up: 26, heat: 2 }); Fx.kind('esEmbers', { x: tv.x, y: tu.y - 16, w: 20, h: 34, n: 14, t0: L, life: 1.2, seed: 53 }); Fx.kind('esPuff', { x: tv.x + dir * 6, y: tu.y + 2, w: 26, h: 18, low: true, n: 11, t0: L + 0.04, life: 0.7, seed: 52 }); Sfx.play('esShoeRing', L + 0.3 - t); }
      }
    }
    if (d.rivet != null) {
      const Th = L - 0.08, c = esHitAt(tv, tu, dir, 20 + d.rivet * 3);
      if (due('rv' + i, Th)) {
        const s = at(Th, G => (G.tongs ? castAt(G.tongs, G.p.ta)(2 + (3 - d.rivet) * 2.2, -1.6) : G.handL));
        Fx.kind('esRivet', { x0: s.x, y0: s.y, x1: c.x, y1: c.y, t0: Th, t1: L, life: 0.16, w: d.rivet === 3 ? 3.6 : 2.6 });
        Sfx.play('esRivetHit', Th - t, { k: d.rivet });
        Fx.star({ x: s.x, y: s.y, t0: Th, size: 4 }); Fx.spray({ x: s.x, y: s.y, t0: Th, ang: dir < 0 ? 160 : 20, spread: 0.9, n: 9, speed: 190, life: 0.26, tones: ['#ffffff', '#ffe6ae', '#ff9c28', '#b83208'] });
        swipe(Th - 0.05, Th + 0.03, { out: G => G.at(ES_HAM - (G.p.gsl || 0) + 6), inn: G => G.at(ES_HAM - (G.p.gsl || 0) - 14), life: 0.18, seed: 14 + i });
      }
      if (due('rvh' + i, L)) { Fx.burst({ x: c.x, y: c.y, t0: L, r: d.rivet === 3 ? 11 : 7, life: 0.24, tones: ES_BST[2] }); Fx.spray({ x: c.x, y: c.y, t0: L, ang: dir < 0 ? 25 : 155, spread: 0.8, n: 7, speed: 170, life: 0.26, tones: ['#ffffff', '#ffe6ae', '#ff9c28', '#b83208'] }); Fx.kind('esChunks', { x: c.x, y: tu.y, n: 2, v: 90, dir: -dir * 0.6, t0: L, life: 1.4, seed: 15 + i, hot: 1 }); if (d.rivet === 3) Fx.kind('esPuff', { x: tv.x, y: tu.y + 2, w: 24, h: 16, low: true, n: 11, t0: L, life: 0.7, seed: 19 }); V.shake = { t0: L, amp: d.rivet === 3 ? 2.4 : 1.2, dir, len: 0.06 }; Sfx.play('esTick', L - t); }
    }
    if (d.spark != null && due('sp' + i, L)) { const c = esHitAt(tv, tu, dir, 30); Fx.spray({ x: c.x, y: c.y, t0: L, ang: 90, spread: 1.6, n: 14, speed: 200, tones: ['#ffffff', '#ffe6ae', '#ff9c28', '#b83208'] }); Fx.kind('esPuff', { x: tv.x, y: tu.y + 2, w: 30, h: 22, low: true, n: 11, t0: L + 0.05, life: 0.8, seed: 31 + i }); Fx.kind('esEmbers', { x: tv.x, y: tu.y, w: 26, h: 34, n: 14, t0: L, life: 1.4, seed: 37 + i }); V.shake = { t0: L, amp: 1.6, down: true, len: 0.1 }; light({ x: c.x, y: c.y, r: 36, col: [255, 190, 110], a: 0.26, t0: L, life: 0.2 }); Sfx.play('esSparkRain', L - t); }
    if (d.flame != null && due('fl' + i, L)) {
      // it climbs them as it passes, for a moment, and leaves embers and smoke going up behind them
      Fx.kind('esFire', { floor: true, x: tv.x, y: tu.y, w: 13, h: 52, t0: L - 0.02, life: 0.42, seed: 36 + i, wind: dir * 0.25 });
      Fx.kind('esPuff', { x: tv.x, y: tu.y + 1, w: 24, h: 40, t0: L + 0.12, life: 1.0, seed: 46 + i }); Fx.kind('esEmbers', { x: tv.x, y: tu.y, w: 20, h: 56, n: 16, t0: L, life: 1.4, seed: 56 + i });
      V.shake = { t0: L, amp: 1.6, dir, len: 0.12 }; light({ x: tv.x, y: tu.y - 12, r: 40, col: [255, 140, 60], a: 0.3, t0: L, life: 0.25 }); Sfx.play('esFlameHit', L - t); }
    if (d.pour && due('po' + i, L)) { Sfx.play('esHiss', L - t); Fx.kind('esJets', { x: tv.x, y: fy, t0: L, life: 0.45, seed: 47, tones: ES_JET[2], n: 9, v: 170, w: 2.8, g: 640, wide: 1.2, r0: 10 }); }
    if (d.smash) {
      if (due('sw' + i, L - 0.1)) { Sfx.play('esSwing', L - 0.1 - t); swipe(L - 0.1, L + 0.01); }
      if (due('sm' + i, L)) {
        hitOn(L, tv, tu, 8, { up: 6, down: true, dy: -0.9, sfx: 'esShatter' });
        // the casting bursts: plates of set iron thrown both ways, what was still molten inside them flung up
        Fx.kind('esJets', { x: tv.x, y: fy, t0: L, life: 0.55, seed: 48, tones: ES_JET[1], n: 11, v: 230, w: 3, g: 640, wide: 1.1, r0: 9 });
        Fx.kind('esChunks', { x: tv.x, y: fy, n: 13, v: 210, wide: 1, t0: L, life: 2.2, seed: 49, hot: 0.7 });
        ground(L, tv.x, fy, 38, { seed: 50, hot: 0.8, tones: ['#a0a0ac', '#5c5c68', '#26262e'] });
        V.shake = { t0: L, amp: 4, down: true, len: 0.22 };
      }
    }
    if (d.tongs) {
      if (due('tg' + i, L)) { const c = esHitAt(tv, tu, dir, 22); Sfx.play('esClamp', L - t); Fx.star({ x: c.x, y: c.y, t0: L, size: 7 }); Fx.spray({ x: c.x, y: c.y, t0: L, ang: dir < 0 ? 35 : 145, spread: 1.1, n: 12, speed: 220 }); V.shake = { t0: L, amp: 2.2, dir: -dir, len: 0.14 }; Fx.kind('esPuff', { x: tv.x, y: tu.y + 2, w: 18, h: 11, low: true, n: 11, t0: L + 0.06, life: 0.6, seed: 54 }); }
      if (due('hot' + i, L + 0.6)) Fx.kind('esHot', { unit: tu, t0: L + 0.6, life: 3.0, seed: 55 });
    }
    if (d.blade) {
      if (due('sw' + i, L - 0.12)) { Sfx.play('esSwingBig', L - 0.12 - t); swipe(L - 0.11, L + 0.015, { out: G => G.at(G.p.gL + 3), inn: G => G.at(G.p.gL * 0.42), tones: ES_SWP[2], life: 0.31, seed: 75 }); }
      if (due('bl' + i, L)) {
        const c = esHitAt(tv, tu, dir, 22);
        hitOn(L, tv, tu, 9, { down: true, heat: 1, sfx: 'esBladeHit' });
        V.punch = { t0: L, amp: 0.12, x: c.x, y: c.y };
        const nb = a.blows[i + 1];
        Fx.kind('esSeam', { floor: true, x0: av.x + dir * 40, x1: tv.x, y: fy, t0: L + 0.04, tb: nb ? nb.L : L + 0.7, life: (nb ? nb.L : L + 0.7) - L + 0.8, seed: 77 });
        ground(L, tv.x + dir * 4, fy, 40, { seed: 76, hot: 1, h: 36 });
        Fx.kind('esJets', { x: tv.x, y: fy, t0: L, life: 0.55, seed: 78, tones: ES_JET[2], n: 10, v: 250, w: 3.2, g: 660, wide: 1, r0: 6 });
        light({ x: c.x, y: c.y, r: 60, col: [255, 190, 120], a: 0.28, t0: L, life: 0.2 });
      }
    }
    if (d.seam && due('se' + i, L)) { hitOn(L, tv, tu, 7, { up: 14, dy: -1, sfx: 'esBurst' }); Fx.kind('esJets', { x: tv.x, y: fy, t0: L, life: 0.7, seed: 79, tones: ES_JET[2], n: 12, v: 330, w: 3.4, g: 700, wide: 0.8, r0: 6 }); Fx.kind('esPuff', { x: tv.x, y: fy + 2, w: 40, h: 62, t0: L + 0.1, life: 1.3, seed: 80 }); Fx.kind('esChunks', { x: tv.x, y: fy, n: 11, v: 230, t0: L, life: 2.0, seed: 83, hot: 0.8 }); Fx.kind('esEmbers', { x: tv.x, y: fy, w: 34, h: 90, n: 26, t0: L, life: 1.9, seed: 84 }); light({ x: tv.x, y: fy - 30, r: 66, col: [255, 160, 80], a: 0.34, t0: L, life: 0.4 }); }
    if (d.slag != null && due('sgs' + i, L)) { Fx.kind('esFire', { floor: true, x: tv.x, y: tu.y + 2, w: 15, h: 40, t0: L, life: 0.5, seed: 82 + i, wind: dir * 0.3 }); Fx.kind('esPuff', { x: tv.x + dir * 4, y: tu.y + 2, w: 34, h: 46, t0: L + 0.1, life: 1.1, seed: 87 + i }); Fx.kind('esEmbers', { x: tv.x, y: tu.y, w: 26, h: 60, n: 18, t0: L, life: 1.5, seed: 90 + i }); }
    if (d.slag != null && due('sg' + i, L)) { const c = esHitAt(tv, tu, dir, 10); Fx.burst({ x: c.x, y: c.y, t0: L, r: 13, life: 0.3, tones: ES_BST[1] }); Fx.kind('esJets', { x: tv.x, y: tu.y, t0: L, life: 0.6, seed: 95 + i, tones: ES_JET[2], n: 9, v: 230, w: 3.4, g: 640, wide: 0.6, dir: dir * 0.7, r0: 7 }); V.shake = { t0: L, amp: 3, dir, len: 0.12 }; Sfx.play('esSlagHit', L - t); }
    if (d.ring != null) {
      tap(L - 0.65, 'ta' + i); tap(L - 0.4, 'tb' + i);
      if (due('rs' + i, L - 0.15)) {
        const T = L - 0.15, p = at(T, ES_ANVIL);
        tap(T, 'tc' + i, true);
        // each strike heavier than the last: more iron flies, the floor under the anvil cracks further
        Fx.burst({ x: p.x, y: p.y, t0: T, r: 11 + 4 * d.ring, life: 0.34, tones: ES_BST[2] });
        Fx.kind('esJets', { x: p.x, y: p.y, t0: T, life: 0.6, seed: 60 + i, tones: ES_JET[2], n: 7 + 3 * d.ring, v: 230 + 60 * d.ring, w: 2.8 + 0.6 * d.ring, g: 700, wide: 0.9, r0: 2, fall: 12 });
        ground(T, p.x, fy, 22 + 9 * d.ring, { seed: 62 + i * 5, hot: 0.9, lie: 3 });
        const path = [], n = Math.abs(Math.round(tv.x - p.x)); for (let k = 0; k < n; k++) path.push([Math.round(p.x + Math.sign(tv.x - p.x) * k), lerp(T, L, Math.sqrt(k / n)), lerp(fy, tu.y, k / n) + 1]);
        Fx.kind('esGroove', { path, w: 2.6, t0: T, life: 1.8, seed: 63 + i });
        Fx.kind('esBand', { x0: p.x, x1: tv.x, y0: fy + 1, y: tu.y + 1, t0: T, t1: L, life: 0.5, seed: 65 + i });
        V.shake = { t0: T, amp: 2 + d.ring, down: true, len: 0.16 };
      }
      if (due('rh' + i, L)) { hitOn(L, tv, tu, 5, { up: 6, dy: -1, sfx: 'esBandHit' }); Fx.kind('esFire', { floor: true, x: tv.x, y: tu.y + 2, w: 13, h: 34 + 8 * d.ring, t0: L - 0.03, life: 0.42, seed: 66 + i }); Fx.kind('esJets', { x: tv.x, y: tu.y, t0: L, life: 0.5, seed: 69 + i, tones: ES_JET[1], n: 7, v: 190, w: 2.6, g: 640, wide: 0.9, r0: 5 }); Fx.kind('esPuff', { x: tv.x, y: tu.y + 2, w: 26, h: 30, t0: L + 0.05, life: 0.9, seed: 72 + i }); }
    }
    if (d.cut != null && due('ct' + i, L)) {
      const c = esHitAt(tv, tu, dir, 24);
      hitOn(L, tv, tu, 8 + d.cut, { heat: 2, sfx: 'esBeat' });
      // the ground opens along the line after the edge has gone through: fire stands up in it, iron flies, ash rolls off
      ground(L + 0.03, tv.x, tu.y, 34 + 6 * d.cut, { seed: 110 + i * 6, hot: 1, lie: 3, embers: 22, h: 46 + 10 * d.cut });
      Fx.kind('esJets', { x: tv.x, y: tu.y, t0: L + 0.02, life: 0.65, seed: 130 + i, tones: ES_JET[2], n: 9 + 2 * d.cut, v: 270 + 40 * d.cut, w: 3.4, g: 680, wide: 0.8, dir: dir * 0.3, r0: 8 });
      Fx.kind('esFire', { x: tv.x - dir * 8, y: tu.y + 3, w: 20 + 3 * d.cut, h: 50 + 14 * d.cut, t0: L + 0.05, life: 0.6, seed: 133 + i, wind: dir * 0.3, floor: true });
      light({ x: c.x, y: c.y, r: 56, col: [255, 170, 90], a: 0.3, t0: L, life: 0.3 });
      V.punch = { t0: L, amp: 0.1 + 0.04 * d.cut, x: c.x, y: c.y };
    }
  });
};

// ---------------------------------------------------------------- Masterwork: the camera in, the stage dark, the turn slow
{
  const mwCut = a => a && a.id === 'esMaster' && a.blows.find(b => b.def.esEach === 'mc');
  ART.smith.cineCam = function (V, a, t, c) {
    const c0 = mwCut(a); if (!c0 || Settings.motion === 'reduced') return null;
    const sv = V.of(a.actor); if (!sv) return null;
    const q = t - a.t0, end = a.blows[a.blows.length - 1].L - a.t0;
    // in on him and the anvil as the forging starts, closer for the turn, out wide for the cut, back after
    const k = smooth(clamp((q - 0.6) / 1.0, 0, 1)) * (1 - smooth(clamp((t - (c0.L - 0.35)) / 0.3, 0, 1)));
    const turn = t >= c0.L - 1.0 && t < c0.L ? smooth(clamp((t - (c0.L - 1.0)) / 0.3, 0, 1)) * (1 - smooth(clamp((t - (c0.L - 0.35)) / 0.25, 0, 1))) : 0;
    const back = 1 - smooth(clamp((q - end - 0.6) / 0.8, 0, 1));
    if ((k <= 0 && turn <= 0) || back <= 0) return null;
    const close = V.holdIn({ x: sv.x - 24, y: a.actor.y - 50, z: Math.max(c.z, 1.9) }, [sv.x + 44].concat(V.hitXs(a))), m = Math.max(k, turn) * back;
    return { x: lerp(c.x, close.x, m), y: lerp(c.y, close.y, m), z: lerp(c.z, close.z * (1 + 0.2 * turn), m) };
  };
  ART.smith.cineDark = function (V, a, t) {
    if (!mwCut(a)) return 0;
    const q = t - a.t0, end = a.blows[a.blows.length - 1].L - a.t0;
    return 0.62 * smooth(clamp((q - 0.5) / 0.8, 0, 1)) * (1 - smooth(clamp((q - end - 0.4) / 0.8, 0, 1)));
  };
  if (typeof View !== 'undefined') {
    const r0 = View.rate0;
    View.rate0 = function (t) {
      const r = r0.call(this, t), c0 = mwCut(this.F && this.F.act);
      if (!c0 || Settings.motion === 'reduced') return r;
      const s0 = c0.L - 1.0, s1 = c0.L - 0.15;
      if (t < s0 || t >= s1 + 0.1) return r;
      return r * (t < s0 + 0.1 ? lerp(1, 0.28, (t - s0) / 0.1) : t < s1 ? 0.28 : lerp(0.28, 1, (t - s1) / 0.1));
    };
  }
}

// ---------------------------------------------------------------- the rule shown: heat, the crack, the cooling, the door
if (typeof View !== 'undefined') {
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    const v = e.unit && e.unit.side === 'enemy' && KITS[e.unit.kind] && KITS[e.unit.kind].art === 'smith' ? this.of(e.unit) : null;
    if (!v || !v.p) return r;
    const T = e.t, s = v.flip ? -1 : 1, G = esRig(v.p), ham = { x: v.x + s * G.ham.x, y: v.y + G.ham.y }, door = { x: v.x + s * G.door.x, y: v.y + G.door.y };
    if (e.type === 'esHeat' && e.why === 'heat' && e.to > e.from) {
      Sfx.play('esHeatUp', 0, { to: e.to });
      Fx.star({ x: ham.x, y: ham.y, t0: T, size: e.to > 1 ? 8 : 5 }); Fx.kind('esEmbers', { x: ham.x, y: ham.y, w: 12, h: 26, n: e.to > 1 ? 14 : 7, t0: T, life: 1.1, seed: 86 });
      this.lights.push({ x: ham.x, y: ham.y, r: e.to > 1 ? 60 : 36, col: ES_LIGHT[e.to], a: 0.45, t0: T, life: 0.3 });
      this.num(e.unit, null, 0, e.to > 1 ? 'WHITE HOT' : 'RED HOT', 'slow', T + 0.05);
    }
    if (e.type === 'esCrack') {
      Sfx.play('esCrack', 0);
      Fx.kind('esSteam', { x: ham.x, y: ham.y, t0: T, life: 1.4, h: 62, w: 34, seed: 81 });
      Fx.burst({ x: ham.x, y: ham.y, t0: T, r: 14, tones: ES_BST[0] }); Fx.spray({ x: ham.x, y: ham.y, t0: T, ang: 90, spread: 2.6, n: 22, speed: 260 });
      Fx.star({ x: ham.x, y: ham.y, t0: T, size: 8 });
      this.lights.push({ x: ham.x, y: ham.y, r: 50, col: [220, 230, 240], a: 0.4, t0: T, life: 0.3 });
      this.shake = { t0: T, amp: 2.5, dir: 0, len: 0.16 };
      this.num(e.unit, null, 0, 'IRON CRACKED', 'slow', T + 0.1);
    }
    if (e.type === 'esCool') {
      Sfx.play('esQuench', 0);
      Fx.kind('esSteam', { x: ham.x, y: ham.y, t0: T, life: 1.0, h: 34, w: 18, seed: 82 });
      this.num(e.unit, null, 0, 'IRON COOLED', 'slow', T + 0.1);
    }
    if (e.type === 'esHalf') {
      Sfx.play('esDoorKick', 0);
      Fx.kind('esFire', { x: door.x, y: door.y + 8, w: 15, h: 54, t0: T, life: 0.9, seed: 83 });
      Fx.kind('esSpew', { from: () => door, t0: T, t1: T + 0.45, life: 0.9, n: 30, ang: 90 + s * 25, spread: 60, v: 220, g: 560, w: 2.4, tones: ES_JET[2], seed: 84 }); Fx.kind('esEmbers', { x: door.x, y: door.y, w: 30, h: 60, n: 24, t0: T, life: 1.7, seed: 85 });
      this.lights.push({ x: door.x, y: door.y, r: 90, col: [255, 140, 60], a: 0.55, t0: T, life: 0.5 });
      this.shake = { t0: T, amp: 3, dir: 0, len: 0.2 };
      this.num(e.unit, null, 0, 'FORGE OPEN', 'slow', T + 0.2);
    }
    return r;
  };
  // his numbers stamped in the colour of the iron he swung (grey, red or white)
  const n0 = View.num;
  View.num = function (u, x, y, text, kind, t, o = {}) {
    const by = o && o.by, K = by && KITS[by.kind];
    if (K && K.art === 'smith' && NUM_STYLE.smith1) {
      const h = by.esNumHeat != null ? by.esNumHeat : esHeat(by);
      if (h > 0) { K.art = 'smith' + h; try { return n0.call(this, u, x, y, text, kind, t, o); } finally { K.art = 'smith'; } }
    }
    return n0.call(this, u, x, y, text, kind, t, o);
  };
}

// ---------------------------------------------------------------- sounds
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  esStep(S, t) { S.thump(t, { f0: 110, f1: 55, dur: 0.12, gain: 0.12 }); S.burst(t, { dur: 0.04, f: 700, q: 0.8, gain: 0.03 }); S.ring(t + 0.01, { f: 660, dur: 0.12, gain: 0.008, parts: [1, 2.7] }); },
  esAnvilSet(S, t) { S.thump(t, { f0: 90, f1: 40, dur: 0.22, gain: 0.3 }); S.ring(t, { f: 420, dur: 0.6, gain: 0.04, parts: [1, 2.2, 4.1] }); S.noise(t, 0.25, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.06 }); },
  esSpit(S, t) { S.burst(t, { dur: 0.03, f: 3200, q: 2, gain: 0.05 }); },
  esHiss(S, t) { S.noise(t, 0.5, { filter: 'highpass', f0: 3500, f1: 2000, gain: 0.08, attack: 0.01 }); },
  esGrunt(S, t) { S.tone(t, 0.18, { type: 'sawtooth', f0: 110, f1: 80, gain: 0.05, attack: 0.02 }); S.noise(t, 0.16, { filter: 'bandpass', f0: 400, f1: 300, q: 2, gain: 0.04 }); },
  esCoolDown(S, t) { S.noise(t, 1.2, { filter: 'lowpass', f0: 600, f1: 120, gain: 0.07, attack: 0.1 }); S.ring(t + 0.2, { f: 220, dur: 1.2, gain: 0.02, parts: [1, 2.5] }); },
  // two taps and a strike: a clear ring, brighter with the heat
  esTap(S, t, o = {}) { S.ring(t, { f: 1760 + 220 * (o.heat || 0), dur: 0.5, gain: 0.05, parts: [1, 2.76, 5.4] }); S.burst(t, { dur: 0.015, f: 6000, q: 2, gain: 0.05 }); },
  esAnvilHit(S, t, o = {}) { S.ring(t, { f: 1320 + 180 * (o.heat || 0), dur: 0.9, gain: 0.09, parts: [1, 2.76, 5.4, 8.9] }); S.thump(t, { f0: 160, f1: 60, dur: 0.16, gain: 0.25 }); S.burst(t, { dur: 0.03, f: 5000, q: 1.5, gain: 0.1 }); },
  esBigRing(S, t) { S.ring(t + 0.02, { f: 520, dur: 1.4, gain: 0.06, parts: [1, 2.4, 4.6] }); },
  esSwing(S, t) { S.swish(t, { dur: 0.22, f0: 200, fp: 700, f1: 300, q: 1, gain: 0.1, peak: 0.55 }); },
  esSwingBig(S, t) { S.swish(t, { dur: 0.3, f0: 180, fp: 900, f1: 260, q: 0.8, gain: 0.14, peak: 0.6 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1200, f1: 400, gain: 0.07, attack: 0.05 }); },
  esHit(S, t, o = {}) { S.thump(t, { f0: 150, f1: 55, dur: o.big ? 0.26 : 0.16, gain: o.big ? 0.34 : 0.24 }); S.burst(t, { dur: 0.05, f: 1800, q: 1.6, gain: o.big ? 0.16 : 0.1 }); if (o.heat > 1) S.noise(t, 0.3, { filter: 'highpass', f0: 3000, f1: 1600, gain: 0.05 }); },
  esShin(S, t) { S.thump(t, { f0: 130, f1: 60, dur: 0.14, gain: 0.25 }); S.ring(t, { f: 900, dur: 0.3, gain: 0.04, parts: [1, 2.6] }); },
  esSkid(S, t) { S.scrape(t, { dur: 0.45, f0: 900, f1: 1800, q: 3, gain: 0.1, flutter: 45, peak: 0.2 }); },
  esDoor(S, t) { S.scrape(t, { dur: 0.12, f0: 500, f1: 300, q: 4, gain: 0.05, flutter: 30 }); S.fire(t + 0.05, { dur: 0.5, f0: 200, fp: 900, f1: 200, gain: 0.07 }); },
  esToss(S, t) { S.swish(t, { dur: 0.16, f0: 500, fp: 1400, f1: 700, q: 1.6, gain: 0.05 }); },
  esShoeRing(S, t) { S.ring(t, { f: 2093, dur: 0.6, gain: 0.04, parts: [1, 2.3, 4.7] }); S.ring(t + 0.12, { f: 2093, dur: 0.3, gain: 0.02, parts: [1, 2.3] }); },
  esBat(S, t) { S.ring(t, { f: 980, dur: 0.7, gain: 0.08, parts: [1, 2.76, 5.4] }); S.thump(t, { f0: 200, f1: 80, dur: 0.1, gain: 0.2 }); },
  esRivetHit(S, t, o = {}) { S.ring(t, { f: 2400 + 200 * (o.k || 0), dur: 0.25, gain: 0.05, parts: [1, 2.76] }); S.burst(t, { dur: 0.015, f: 7000, q: 2, gain: 0.05 }); },
  esTick(S, t) { S.burst(t, { dur: 0.03, f: 2600, q: 2, gain: 0.08 }); S.thump(t, { f0: 200, f1: 100, dur: 0.05, gain: 0.08 }); },
  esFountain(S, t) { S.noise(t, 1.6, { filter: 'highpass', f0: 4000, f1: 2500, gain: 0.07, attack: 0.05 }); S.fire(t, { dur: 0.8, f0: 300, fp: 1600, f1: 300, gain: 0.1 }); },
  esSparkRain(S, t) { S.noise(t, 0.35, { filter: 'highpass', f0: 5000, f1: 3000, gain: 0.07, attack: 0.02 }); },
  esCue(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 2000, f1: 4000, q: 3, gain: 0.025, attack: 0.15 }); },
  esBellows(S, t, o = {}) { S.thump(t, { f0: 120, f1: 60, dur: 0.1, gain: 0.15 }); S.noise(t, 0.35, { filter: 'bandpass', f0: 400 + 150 * (o.k || 0), f1: 200, q: 0.8, gain: 0.1, attack: 0.01 }); S.fire(t + 0.05, { dur: 0.4, f0: 200, fp: 800 + 300 * (o.k || 0), f1: 200, gain: 0.06 }); },
  esRoar(S, t, o = {}) { S.fire(t, { dur: o.dur || 1.5, f0: 250, fp: 2200, f1: 300, gain: 0.2, hold: 0.7, lick: 5 }); },
  esFlameHit(S, t) { S.fire(t, { dur: 0.3, f0: 400, fp: 1800, f1: 400, gain: 0.08 }); },
  esPour(S, t) { S.fire(t, { dur: 0.5, f0: 300, fp: 900, f1: 300, gain: 0.08 }); S.noise(t + 0.2, 0.6, { filter: 'highpass', f0: 3000, f1: 1500, gain: 0.05 }); },
  esShatter(S, t) { S.thump(t, { f0: 140, f1: 50, dur: 0.3, gain: 0.32 }); S.debris(t, 10, 0.2, 1500, 5000, 0.05); S.ring(t, { f: 700, dur: 0.4, gain: 0.04, parts: [1, 2.3, 3.9] }); },
  esClamp(S, t) { S.burst(t, { dur: 0.03, f: 3000, q: 3, gain: 0.08 }); S.ring(t, { f: 1500, dur: 0.2, gain: 0.03, parts: [1, 2.4] }); },
  esFlare(S, t) { S.fire(t, { dur: 0.5, f0: 300, fp: 2000, f1: 400, gain: 0.12, attack: 0.02 }); S.noise(t + 0.25, 0.5, { filter: 'highpass', f0: 3000, f1: 1500, gain: 0.04 }); },
  esQuench(S, t) { S.noise(t, 0.9, { filter: 'highpass', f0: 2800, f1: 1200, gain: 0.16, attack: 0.01 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 700, f1: 300, q: 1.4, gain: 0.08, attack: 0.03 }); },
  esPlate(S, t) { S.ring(t, { f: 740, dur: 1.2, gain: 0.09, parts: [1, 2.76, 5.4, 8.9] }); S.thump(t, { f0: 180, f1: 70, dur: 0.12, gain: 0.2 }); },
  esDraw(S, t) { S.scrape(t, { dur: 0.6, f0: 600, f1: 2400, q: 3, gain: 0.08, flutter: 40, peak: 0.6 }); S.fire(t, { dur: 0.7, f0: 300, fp: 1500, f1: 400, gain: 0.08 }); },
  esBladeHit(S, t) { S.thump(t, { f0: 130, f1: 40, dur: 0.34, gain: 0.38 }); S.burst(t, { dur: 0.06, f: 1600, q: 1.2, gain: 0.18 }); S.noise(t, 0.5, { filter: 'highpass', f0: 3000, f1: 1500, gain: 0.07 }); },
  esBurst(S, t) { S.fire(t, { dur: 0.7, f0: 200, fp: 2400, f1: 300, gain: 0.22, attack: 0.01 }); S.thump(t, { f0: 100, f1: 40, dur: 0.3, gain: 0.3 }); },
  esThrow(S, t) { S.swish(t, { dur: 0.5, f0: 300, fp: 700, f1: 300, q: 1, gain: 0.06 }); },
  esClang(S, t) { S.ring(t, { f: 380, dur: 0.9, gain: 0.07, parts: [1, 2.3, 4.1, 6.2] }); S.thump(t, { f0: 160, f1: 70, dur: 0.1, gain: 0.15 }); },
  esHeave(S, t) { S.tone(t, 0.25, { type: 'sawtooth', f0: 95, f1: 120, gain: 0.04, attack: 0.05 }); S.scrape(t, { dur: 0.3, f0: 300, f1: 500, q: 2, gain: 0.04, flutter: 20 }); },
  esKickForge(S, t) { S.thump(t, { f0: 120, f1: 45, dur: 0.3, gain: 0.35 }); S.ring(t, { f: 300, dur: 1.0, gain: 0.06, parts: [1, 2.2, 3.7] }); },
  esSlag(S, t, o = {}) { S.fire(t, { dur: o.dur || 2, f0: 150, fp: 700, f1: 150, gain: 0.18, hold: 0.8, lick: 2.5 }); S.noise(t, o.dur || 2, { filter: 'lowpass', f0: 300, f1: 120, gain: 0.1, attack: 0.2 }); },
  esSlagHit(S, t) { S.thump(t, { f0: 90, f1: 40, dur: 0.3, gain: 0.25 }); S.noise(t, 0.4, { filter: 'highpass', f0: 2500, f1: 1200, gain: 0.06 }); },
  esTurnSlow(S, t) { S.swish(t, { dur: 0.9, f0: 120, fp: 400, f1: 150, q: 0.8, gain: 0.1, peak: 0.7 }); S.ring(t, { f: 196, dur: 1.2, gain: 0.04, parts: [1, 1.5, 2] }); },
  esCutWide(S, t) { S.swish(t, { dur: 0.35, f0: 300, fp: 2600, f1: 600, q: 0.8, gain: 0.18, peak: 0.3 }); S.ring(t + 0.05, { f: 1568, dur: 1.6, gain: 0.05, parts: [1, 2.76, 5.4] }); },
  esBeat(S, t) { S.thump(t, { f0: 160, f1: 50, dur: 0.3, gain: 0.32 }); S.burst(t, { dur: 0.05, f: 2600, q: 1.4, gain: 0.14 }); S.ring(t, { f: 1046, dur: 0.6, gain: 0.04, parts: [1, 2.76] }); },
  esBandHit(S, t) { S.fire(t, { dur: 0.3, f0: 300, fp: 1600, f1: 300, gain: 0.1 }); S.thump(t, { f0: 140, f1: 60, dur: 0.14, gain: 0.18 }); },
  esCrumble(S, t) { S.noise(t, 1.0, { filter: 'bandpass', f0: 1800, f1: 600, q: 0.8, gain: 0.06, attack: 0.05 }); S.debris(t, 14, 0.8, 800, 3000, 0.025); },
  esHeatUp(S, t, o = {}) { S.fire(t, { dur: 0.4, f0: 200, fp: o.to > 1 ? 2600 : 1400, f1: 300, gain: 0.08 }); if (o.to > 1) S.ring(t + 0.05, { f: 2637, dur: 0.6, gain: 0.03, parts: [1, 2.76] }); },
  esCrack(S, t) { S.burst(t, { dur: 0.04, f: 3500, q: 1.5, gain: 0.2 }); S.ring(t, { f: 1100, dur: 0.3, gain: 0.07, parts: [1, 1.7, 2.9] }); S.noise(t + 0.02, 1.0, { filter: 'highpass', f0: 3000, f1: 1200, gain: 0.18, attack: 0.01 }); },
  esDoorKick(S, t) { S.thump(t, { f0: 140, f1: 50, dur: 0.25, gain: 0.3 }); S.ring(t, { f: 420, dur: 0.8, gain: 0.06, parts: [1, 2.3, 4.2] }); S.fire(t + 0.05, { dur: 1.0, f0: 200, fp: 1800, f1: 300, gain: 0.14 }); },
});
