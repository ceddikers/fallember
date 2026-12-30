'use strict';
// AREAS 1 TO 3, AGAIN: Six-Shot (docs/plan/90-areas-1-to-3-again.md; notes: 90-notes/secret-bosses.md). Loaded last.
// A showman whose shots now have a crack, a light and something that breaks. What is his: the light of a shot, which for two drawings
// lights him and his fence hard from one side and throws his shadow; powder smoke that comes out flat, hangs in strips, and is torn
// open by the next bullet; and the ground, which jumps up behind whoever the bullet went past. The sabre is steel, the coat is red.
const RESX = {
  smk: ['#2c2832', '#46424c', '#64606a', '#85818b', '#a5a1a9'], sm: ['#2b2430', '#45394a', '#635466', '#837182', '#a28f9a', '#bfaeb0'], hot: ['#6a2410', '#8c4a24', '#b8763c', '#dca458', '#f0c684', '#ffe2a8'], noon: ['#5a4024', '#785a34', '#967648', '#b4925e', '#ccae7a', '#dec692'], fire: ['#6a2410', '#c05a1c', '#f0a840', '#ffedc0'],
  line: ['#8a5a26', '#d09a44', '#f6e6bc'], steel: ['#1e222c', '#46505f', '#8290a2', '#d2dce6'], wine: ['#2c0610', '#5c1020', '#8e2432', '#c4504c'], coat: ['#0d0a10', '#1c1622', '#302538', '#54445e'],
};
// a picture of an effect made fifteen or twenty times a second and shown in between: smoke doesn't need more, and it costs far less
function reSxBuf(q, e, W, H, key, X0, Y0, fn) {
  const c = e.cv || (e.cv = document.createElement('canvas')); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; e.ck = null; }
  if (e.ck !== key) { e.ck = key; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.translate(-X0, -Y0); e.cx = X0; e.cy = Y0; fn(g); }
  q.globalAlpha = 1; q.drawImage(c, e.cx, e.cy);
}

// ---------------------------------------------------------------- a shot
// one hard line: there at once, dark along both sides so it cuts through sky and floor alike; then what it leaves is a broken thread of smoke      { x0 y0 x1 y1, fly, w: 1 or 2, keep: how long it stays lit, life }
FX_KINDS.reSxLine = (q, e, u, dt) => {
  const dx = e.x1 - e.x0, dy = e.y1 - e.y0, N = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))), go = clamp((dt + 0.014) / (e.fly || 0.04), 0, 1), keep = e.keep || 0.09, w = e.w || 1, st = Math.abs(dy) > Math.abs(dx), hot = dt < keep, o = clamp((dt - keep) / Math.max(0.05, e.life - keep), 0, 1), L = RESX.line, S = RESX.smk;
  const put = (x, y, c, d, n) => { q.fillStyle = c; if (st) q.fillRect(x + d, y, n, 1); else q.fillRect(x, y + d, 1, n); };
  for (let k = 0; k <= N * go; k++) {
    const x = Math.round(e.x0 + dx * k / N), y = Math.round(e.y0 + dy * k / N), near = k / Math.max(1, N * go);
    if (hot) { const young = dt < 0.075; put(x, y, young ? '#3a1e10' : '#2a1a14', -1 - (young ? w - 1 : 0), (young ? 2 * w : 2) + 1); if (young && w > 1) put(x, y, L[1], -1, 3); put(x, y, young ? (near > 0.25 || dt < 0.04 ? L[2] : L[1]) : dt < keep * 0.55 ? L[1] : L[0], 0, 1); }
    else if (hash2(k >> 2, 3, e.seed) > o * 1.15 && hash2(k >> 3, 5, e.seed) > 0.3) { q.fillStyle = S[o > 0.5 ? 1 : 2]; q.fillRect(x, Math.round(y - (dt - keep) * 9 * hash2(k >> 3, 7, e.seed)), 1, 1); }
  }
};
// the muzzle: a flat tongue of fire for three drawings, torn at its end, never a star
FX_KINDS.reSxFlash = (q, e, u, dt) => {
  const f = Math.floor(dt * 30 + 0.01), c = Math.cos(e.ang), s = Math.sin(e.ang), w = e.w || 1, F = RESX.fire; if (f > 2) return; const L = [27, 22, 14][f] * w, a = [0, 5, 13][f] * w, R = [4.4, 3.2, 1.6][f] * w;
  for (let k = a; k < a + L; k += 0.5) { const z = (k - a) / L, r = R * Math.pow(Math.sin(Math.PI * Math.pow(clamp(z, 0.02, 1), 0.55)), 0.8); for (let m = -r - 1; m <= r + 1; m += 0.5) { const n = A2FX.vn(k * 0.22 + 9 * f, m * 0.7 + 20, e.seed), h = r * (0.62 + 0.76 * n); if (Math.abs(m) > h) continue; q.fillStyle = f > 1 ? F[Math.abs(m) < h * 0.5 ? 1 : 0] : Math.abs(m) < h * 0.42 && z < 0.72 ? F[3] : Math.abs(m) < h * 0.74 ? F[2] : F[1]; q.fillRect(Math.round(e.x + c * k - s * m), Math.round(e.y + s * k + c * m), 1, 1); } }
};
// the same light on a body: a hard edge along the side it shines on (n: how wide), for two drawings
FX_KINDS.reSxLit = (q, e, u, dt) => {
  const v = e.v, st = e.st || (v && v.st); if (!st || !st.c || (v && v.alpha < 0.5)) return; const c = e.cv || (e.cv = document.createElement('canvas')); if (c.width !== st.w || c.height !== st.h) { c.width = st.w; c.height = st.h; } const g = c.getContext('2d'), n = dt < 0.036 ? e.n || 4 : Math.max(1, (e.n || 4) - 2);
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.drawImage(st.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = dt < 0.036 ? e.c || '#ffd894' : '#d88a3c'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-out'; g.drawImage(st.c, (e.from || 1) * -n, 0); g.globalCompositeOperation = 'source-over';
  q.save(); q.globalAlpha = 1; q.translate(Math.round(v ? v.x : e.x), Math.round(v ? v.y + (v.lift || 0) : e.y)); if (v ? v.flip : e.flip) q.scale(-1, 1); q.drawImage(c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore();
};
// and his shadow, thrown long over the floor away from the muzzle
FX_FLOOR.add('reSxShade'); FX_KINDS.reSxShade = (q, e, u, dt) => {
  const v = e.v, st = e.st || (v && v.st); if (!st || !st.c) return; const c = e.cv || (e.cv = document.createElement('canvas')); if (c.width !== st.w || c.height !== st.h) { c.width = st.w; c.height = st.h; } const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.drawImage(st.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0c070e'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over';
  q.save(); q.imageSmoothingEnabled = false; q.globalAlpha = dt < 0.05 ? 0.6 : 0.35; q.translate(Math.round(v ? v.x : e.x), Math.round(v ? v.y : e.y)); q.transform((v ? v.flip : e.flip) ? -1 : 1, 0, (e.to || 1) * -1.7, 0.2, 0, 0); q.drawImage(c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore(); q.globalAlpha = 1;
};
// powder smoke: it comes out as a flat tongue, runs on along the bullet's way and hangs there in strips, thinner and thinner; a later bullet leaves a clean lane through it (F.reSxCuts)      { x, y, dir, len, h, w, seed, life }
FX_KINDS.reSxTongue = EnPaint.wrap((q, e, u, dt, t) => {
  const s = Math.floor(dt * 20) / 20 + 0.03, D = e.dir, go = 1 - Math.exp(-s * 4.2), sd = e.seed || 3, L = e.len, n = Math.round(L / 7), B = [], o = smooth(clamp((u - 0.22) / 0.78, 0, 1)), w = e.w || 1, X0 = e.x - D * L * 0.45, hot = s < 0.1;
  for (let i = 0; i < n; i++) {
    const z = (i + 0.4) / n, h = j => hash2(i, j, sd); if (z > go * 1.12) break; const swell = Math.pow(z, 0.6) * (1 - 0.55 * Math.pow(z, 5)), r = (3 + (5.4 + 3.4 * h(1)) * swell) * w * (0.65 + 0.35 * Math.min(1, s * 4)) * (1 + 0.22 * u), x = X0 + D * (L * z * go + s * 5 + (h(2) - 0.5) * 5), y = e.y + Math.sin(z * 5 + sd) * 1.6 * z - s * (1.6 + 3 * h(3)) * z;
    B.push([x, y, r, i * 3 + 1, s * (2 + 2 * h(4)) * (h(5) > 0.5 ? 1 : -1) + i]);
    if (z > 0.3 && h(6) > 0.24) B.push([x - D * 3, y - r * (0.62 + 0.3 * h(7)), r * 0.68, i * 3 + 2, -s * 3 + i]); if (z > 0.45 && h(8) > 0.4) B.push([x + D * 2, y + r * 0.6, r * 0.6, i * 3, s * 3 + i]);
  }
  if (!B.length) return; const C = ((View.F && View.F.reSxCuts) || []).filter(c => t >= c.t && c.t > e.t0 + 0.06), P = hot ? RESX.hot : e.T || RESX.sm;
  zzLobes(q, B, P, (x, y, inn) => { for (const c of C) { const z = (x - c.x0) / ((c.x1 - c.x0) || 1); if (z < 0 || z > 1) continue; if (Math.abs(y - (c.y0 + (c.y1 - c.y0) * z)) < 2.6 + 6 * Math.min(1, (t - c.t) * 1.6) + 1.6 * A2FX.vn(x * 0.16 + 40, 3, sd)) return true; }
    return 0.65 * A2FX.vn(x * 0.045 + 60 - D * s * 0.4, y * 0.3 + 60 + s * 0.6, sd) + 0.35 * A2FX.vn(x * 0.13 + 60, y * 0.34 + 60 + s, sd + 1) < o * 1.1 - inn * 0.22 * (1 - o) || (inn < 0.42 && hash2(x, y, 3) < 0.55 + o * 0.3); });
});
// what the bullet did to the ground: one narrow jet of it, up in a blink and leaning the way the bullet went, dark, lit on the side of the shot; its foot goes first, and the clods come down after      { x, y, dir, lean, h, w, n: clods, T, seed, life }
// (it opens upward like a fan: thick and dark at the foot, and torn along its own way into streaks that end in clods)
FX_KINDS.reSxSpout = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), sd = (e.seed || 1) + 410, D = e.dir || 1, H = e.h, up = 1 - Math.pow(1 - clamp((dt + 0.012) / 0.1, 0, 1), 2.4), s = Math.max(0, dt - 0.12), W = e.w, eat = clamp((dt - 0.1) / 0.42, 0, 1), m = Math.ceil(W * 3 + Math.abs(e.lean) + 4), hot = dt < 0.045;
  if (eat < 1) for (let j = -2; j <= H * 1.1; j++) { const k = Math.max(0, j) / H, open = W * (0.42 + 1.75 * k) * (1 + 1.3 * s), c = D * e.lean * Math.pow(k, 1.25) * (1 + 1.2 * s), fall = 150 * s * s * (0.35 + k), y = Math.round(e.y - j + fall); if (y > e.y + 2) continue;
    for (let i = -Math.ceil(open); i <= open; i++) { const a = i / open, col = 0.62 * A2FX.vn(a * 2.7 + 40, 4 + k * 0.5 - s * 0.6, sd) + 0.38 * A2FX.vn(a * 6.5 + 40, 9 + k * 1.1, sd + 1), top = up * (0.34 + 0.78 * col) * (1 - 0.32 * a * a); if (k > top) continue; const z = k / Math.max(0.05, top), gr = A2FX.vn(a * 7 + 70, k * 7 - dt * 9 + 40, sd + 2);
      if (gr < Math.pow(z, 2.1) * 0.86 - 0.05 + Math.max(0, Math.abs(a) - 0.6) * 0.9 || gr * 0.6 + 0.4 * hash2(i, j, sd) < eat * 1.2 - 0.12 + eat * 0.5 * (1 - z)) continue; const lit = -a * D, l = 1.1 + lit * 0.9 + (gr - 0.5) * 2.6 + (z > 0.78 ? 0.8 : 0) - (k < 0.16 ? 0.7 : 0);
      fxPx(q, Math.round(e.x + c + i), y, hot && z > 0.3 && z < 0.8 && Math.abs(a) < 0.5 ? '#c8803c' : T[clamp(Math.round(l), 0, lit > 0.55 ? 4 : 3)]); } }
  for (let i = 0; i < (e.n || 8); i++) { const z = j => hash2(i, j, sd), s1 = dt - 0.02 * z(1), Tr = 0.13 + 0.12 * z(2); if (s1 <= 0) continue; const [px, pz] = reArc(s1, H * (0.5 + 0.75 * z(3)), D * e.lean * (0.5 + 1.6 * z(4)) + (z(5) - 0.5) * 4.4 * W, Tr); if (pz < -2) continue; const r = (1 + 2 * z(6) * z(6)) * (e.big || 1), [bx, bz] = reArc(Math.max(0, s1 - 0.035), H * (0.5 + 0.75 * z(3)), D * e.lean * (0.5 + 1.6 * z(4)) + (z(5) - 0.5) * 4.4 * W, Tr);
    if (s1 < Tr * 1.3) for (let g = 0; g < 6; g++) fxPx(q, Math.round(e.x + lerp(bx, px, g / 6)), Math.round(e.y - lerp(bz, pz, g / 6)), T[g < 3 ? 0 : 1]); enRock(q, e.x + px, e.y - pz, r, s1 * (z(7) - 0.5) * 26 + i, T, 0, sd + i); }
});
// a coin catches the light before he shoots it: one spot of it runs over the whole row
FX_FLOOR.add('reSxGleam'); FX_KINDS.reSxGleam = (q, e, u) => { const k = smooth(u), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k), n = Math.round(5 * Math.sin(Math.PI * clamp(u, 0, 1))); for (let j = -n; j <= n; j++) for (let i = -13; i <= 13; i++) { if (Math.abs(i) > 13 - Math.abs(j) * 0.8 || ((i + j) & 1 && Math.abs(i) > 7)) continue; q.fillStyle = Math.abs(j) < 2 && Math.abs(i) < 7 ? '#c08a68' : '#8e5e54'; q.fillRect(Math.round(x + i - j * 1.4), Math.round(y + j), 1, 1); } };
// splinters off the fence
FX_KINDS.reSxSplint = (q, e, u, dt) => { const R = ['#1c1416', '#4a3a34', '#7c6654', '#b09478']; for (let i = 0; i < (e.n || 7); i++) { const h = j => hash2(i, j, e.seed || 2), vx = -e.dir * (30 + 80 * h(1)), vy = -60 - 110 * h(2), y1 = e.fy + 3 * h(7), T1 = (-vy + Math.sqrt(vy * vy + 760 * (y1 - e.y))) / 380, s = Math.min(dt, T1), x = e.x + vx * s, y = e.y + vy * s + 190 * s * s, a = s * (8 + 14 * h(3)) * (i % 2 ? 1 : -1) + i, L = 2 + 4 * h(4); if (u > 0.7 && h(5) < (u - 0.7) * 3.4) continue; const c = Math.cos(a), z = Math.sin(a) * (dt > T1 ? 0.15 : 1); for (let k = -L; k <= L; k += 0.8) { q.fillStyle = R[k > L * 0.4 ? 3 : k > -L * 0.4 ? 2 : 1]; q.fillRect(Math.round(x + c * k), Math.round(y + z * k), 1, 1); } } };

// where his heels are: every shot of Fan the Hammer drives him back a little more
const reSxSlide = (a, t) => (a && a.id === 'sxFan' && a.shots ? 1 + a.shots.filter(s => t > s.fire).length / 5 : 1);
sixBang = function (V, a, s, t, dir) {
  const at = s.fire, big = s.round === 'big', bank = s.round === 'bank', w = big ? 1.6 : 1, T = s.aim || (bank ? sixCoinAt(V, s.tgt, a.id === 'sxCoins' ? 1 : 0) : sixHitAt(V, s.tgt)), v = V.of(a.actor), F = V.F, fan = a.id === 'sxFan', sd = (Math.round(at * 47) % 91) + s.j;
  Sfx.play(big ? 'sixShotBig' : 'sixShot', Math.max(0, at - t));
  // (the muzzle is read off his pose at the moment it goes off; with his back to them everything is the other way round)
  const p = Object.assign({}, poseAt(actionKeys(a), SIX_POSES, 'idle', at)), G = sixRig(p), m1 = p.fl > 0.5 ? dir : -dir, bx = a.actor.x + dir * (p.slx || 0) * reSxSlide(a, at), h = { x: bx + m1 * G.hand.x, y: a.actor.y + G.hand.y };
  if (p.am > 0 && p.fl > 0.5) p.wa = lerp(p.wa, Math.atan2(T.y - h.y + (s.aim || bank ? 0 : 2), (T.x - h.x) * dir) / D2R, Math.min(1, p.am));
  const m = sixMuzzle(p), x = bx + m1 * m.x, y = a.actor.y + m.y, ang = Math.atan2(T.y - y, T.x - x), fly = s.aim || bank || !(s.hit > at) ? 0.045 : Math.max(0.045, s.hit - at);
  Fx.kind('reSxLine', { x0: x, y0: y, x1: T.x, y1: T.y, w: big ? 2 : 1, fly, keep: fan ? 0.07 : 0.1, t0: at, life: 0.6, seed: sd });
  Fx.kind('reSxFlash', { x, y, ang, w, t0: at, life: 0.12, seed: sd });
  // (at the coins the smoke goes up with the shot only a little; it lies down flat like the rest)
  const len = s.aim || bank ? 66 : big ? 150 : 118, sg = Math.sign(T.x - x) || dir; if (!fan) Fx.kind('reSxTongue', { x: x + Math.cos(ang) * 4 + sg * len * 0.45, y: Math.round(y + Math.sin(ang) * 6), dir: sg, len, w: big ? 1.4 : 1, t0: at + 0.02, life: a.noon ? Math.max(0.3, Math.min(2.4, a.noon.brk - at - 0.02)) : big ? 3.4 : 2.8, T: a.noon && a.noon.on ? RESX.noon : null, seed: sd });
  if (v) { Fx.kind('reSxLit', { v, x: v.x, y: v.y, from: p.fl > 0.5 ? 1 : -1, n: big ? 5 : 4, t0: at, life: 0.075 }); Fx.kind('reSxShade', { v, x: v.x, y: v.y, to: p.fl > 0.5 ? 1 : -1, t0: at, life: big ? 0.12 : 0.09, floor: true });
    Fx.kind('reSxLit', { st: sixFenceArt(), flip: dir < 0, x: a.actor.x - dir * SIX_POST, y: a.actor.y + SIX_FY, n: 2, t0: at, life: 0.075, hitBehind: a.actor }); Fx.kind('reSxShade', { st: sixFenceArt(), flip: dir < 0, x: a.actor.x - dir * SIX_POST, y: a.actor.y + SIX_FY, t0: at, life: 0.08, floor: true }); }
  if (F) { const C = F.reSxCuts || (F.reSxCuts = []); C.push({ t: at, x0: x, y0: y, x1: T.x, y1: T.y }); if (C.length > 8) C.shift(); }
  V.lights.push({ x: x + dir * 12, y: y + 4, r: 52 * w, col: [255, 206, 130], a: 0.34 + 0.06 * w, t0: at, life: 0.1 });
  if (Settings.motion !== 'reduced') V.shake = { t0: at, amp: big ? 5 : 1.6, dir: -dir, len: big ? 0.3 : 0.14 };
  if (big) { Fx.kind('gaSkirt', { x: a.actor.x - dir * 10, y: a.actor.y + 1, R: 40, dir: -dir, T: RE_G(), t0: at + 0.05, life: 0.8, seed: sd }); Fx.kind('reFurrow', { x: a.actor.x, y: a.actor.y + 1, P: reTrack(at + 0.03, at + 0.24, a.actor.x + dir * 8, a.actor.x - dir * 22, a.actor.y + 1, 2.6, 6), t0: at + 0.03, life: 4, floor: true, seed: sd }); Fx.kind('reSxSplint', { x: a.actor.x - dir * SIX_POST, y: a.actor.y - 40, fy: a.actor.y - 4, dir, n: 9, t0: at + 0.06, life: 1.8, seed: sd, hitBehind: a.actor }); }
};
// where one of his bullets lands: past them into the ground, which jumps. from: a coin over them, or nothing (straight from him). Blocked it goes off over their shoulder; dodged it goes on
const reSxLand = (K, X, i, o = {}) => K.hit(i, (b, x, y, out, v) => {
  const V = X.V, T = b.L, u = v.u, d = X.dir, P = sixHitAt(V, u), sd = (Math.round(T * 53) % 89) + i, blk = !out && b.grade !== 'miss' && b.grade !== 'wrong', c = o.from, big = o.big, gy = u.y - 5, keep = o.keep || 0.12;
  if (blk) { if (!o.noLine) Fx.kind('reSxLine', { x0: P.x + d * 4, y0: P.y - 3, x1: P.x + d * (c ? 60 : 84), y1: P.y - (c ? 22 : 62), w: 1, fly: 0.05, keep: 0.08, t0: T, life: 0.5, seed: sd, hitBehind: u }); Fx.kind('gaSkirt', { x: u.x + d * 6, y: u.y + 1, R: big ? 34 : 20, dir: d, T: RE_G(), t0: T, life: 0.55, seed: sd }); return; }
  const gx = c ? P.x + clamp((P.x - c.x) / Math.max(10, P.y - c.y), -1.1, 1.1) * (gy - P.y) + (Math.abs(P.x - c.x) < 24 ? d * 12 : 0) : P.x + d * (out ? 74 : big ? 44 : 32), h = big ? 70 : c ? 54 : 48;
  if (!o.noLine) Fx.kind('reSxLine', { x0: P.x, y0: P.y, x1: gx, y1: gy, w: big ? 2 : 1, fly: 0.03, keep, t0: T, life: keep + 0.4, seed: sd, hitBehind: u });
  const at = T + 0.025; Fx.kind('reSxSpout', { x: gx, y: gy, dir: d, lean: big ? 34 : c ? 5 + 0.2 * Math.abs(P.x - c.x) : 20, h, w: big ? 13 : 9, n: big ? 16 : 10, big: big ? 1.6 : 1.15, t0: at, life: 0.95, seed: sd, hitBehind: u });
  Fx.kind('reBreak', { x: gx, y: gy + 1, R: big ? 30 : 12, t0: at, life: 3.2, floor: true, seed: sd }); if (big) { Fx.kind('gaSkirt', { x: gx, y: gy + 3, R: 48, dir: d, T: RE_G(), t0: at, life: 0.8, seed: sd, hitBehind: u }); K.jolt('big' + i, T, 6, { down: true, dir: d, len: 0.34 }); }
});

// ---------------------------------------------------------------- smoke and steel
// the smoke he goes into: it rolls out low along the floor, then climbs in two uneven columns, and the wind pulls them into strips; once he is out (v.sxOut) it leans after him and tears
FX_KINDS.reSxCloud = (q, e, u, dt, t) => {
  const v = e.v, out = v.sxOut != null && v.sxOut > e.t0 ? clamp((t - v.sxOut) / 1.9, 0, 1) : clamp((dt - 4.4) / 1.4, 0, 1); if (out >= 1) return;
  if (v.sxOut == null && dt > 0.5 && v.st && v.st.c) { const D = v.st, c = e.sil || (e.sil = document.createElement('canvas')); if (c.width !== D.w || c.height !== D.h) { c.width = D.w; c.height = D.h; } const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.drawImage(D.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1c1722'; g.fillRect(0, 0, c.width, c.height); q.save(); q.globalAlpha = 1; q.translate(Math.round(v.x), Math.round(v.y + (v.lift || 0))); if (v.flip) q.scale(-1, 1); q.drawImage(c, 0, 0, D.w, D.h, D.ox, D.oy, D.w, D.h); q.restore(); }
  e.out = out; reSxCloudBody(q, e, u, dt);
};
const reSxCloudBody = EnPaint.wrap((q, e, u, dt) => {
  const out = e.out, d = View.dirOf(e.v.u), s = Math.floor(dt * 20) / 20 + 0.03, gr = 1 - Math.exp(-s * 6), cl = smooth(clamp((s - 0.06) / 0.8, 0, 1)), B = [], hot = s < 0.09, o = smooth(out), pull = y => d * (o * (14 + y * 0.95) + Math.pow(y / 74, 2) * 10);
  // the roll along the floor
  for (let i = 0; i < 13; i++) { const h = j => hash2(i, j, 31), z = i / 12 * 2 - 1, r = (7 + 5 * h(1)) * (0.4 + 0.6 * gr) * (1 - 0.35 * Math.abs(z)) * (1 + 0.25 * o), x = z * (10 + 50 * gr + 16 * o), y = r * 0.45 + 3 * h(2); B.push([e.x + x + pull(y) * 0.5, e.y - y, r, i * 3, s * 2.6 * (z < 0 ? -1 : 1) + i]); }
  // two columns out of it, one taller than the other, each lobe always climbing
  for (const [cx, H, w, n, sd] of [[-d * 5, 84, 15, 10, 33], [d * 11, 60, 13, 7, 37], [-d * 17, 34, 11, 4, 41]]) for (let i = 0; i < n; i++) { const h = j => hash2(i, j, sd), f = ((i + 0.5) / n + s * 0.1) % 1, y = 8 + f * H * cl, sw = Math.sin(Math.PI * Math.min(1, f * 1.12)), r = (w * (0.72 + 0.4 * h(1))) * (0.35 + 0.65 * cl) * (0.6 + 0.45 * sw) * (f > 0.86 ? (1 - f) / 0.14 : 1) * (1 + 0.3 * o); if (r < 2) continue; B.push([e.x + cx + pull(y) + 5 * Math.sin(f * 7 + sd + s * 0.8) + (h(2) - 0.5) * 6, e.y - y, r, i * 3 + 1, s * 2.4 * (h(3) > 0.5 ? 1 : -1) + i]); }
  zzLobes(q, B, hot ? RESX.hot : RESX.sm, (x, y, inn) => A2FX.vn(x * 0.055 + 60 - d * s * 0.5, y * 0.2 + 60 + s * 0.9, 31) < o * 1.2 - inn * 0.26 * (1 - o) || (inn < 0.42 && hash2(x, y, 3) < 0.55 + 0.3 * o), e.y + 3);
});
// a body of the smoke he brought with him, slit open along the blade's way and closing again behind      { x, y, a: the cut's angle, R, seed, life }
FX_KINDS.reSxSlit = EnPaint.wrap((q, e, u, dt) => {
  const c = Math.cos(e.a), s = Math.sin(e.a), sd = (e.seed || 1) + 60, o = clamp((u - 0.12) / 0.88, 0, 1), gap = 5 + 26 * (1 - Math.exp(-dt * 7)), B = []; for (const g of [-1, 1]) for (let i = 0; i < 12; i++) { const h = j => hash2(i, j, sd + g), z = (i + 0.5) / 12 * 2 - 1, r = (6 + 5 * h(1)) * (1 - 0.4 * z * z) * clamp((dt + 0.03) / 0.07, 0.3, 1) * (1 + 0.3 * u), a = z * e.R, b = g * (gap * (1 - 0.35 * z * z) + r * 0.4); B.push([e.x + a * c - b * s, e.y + a * s + b * c - 8 * u * h(2), r, i * 3 + g + 1, dt * 7 * g + i]); if (h(3) > 0.4) B.push([e.x + a * c - (b + g * r * 0.8) * s, e.y + a * s + (b + g * r * 0.8) * c, r * 0.7, i * 3 + g + 2, -dt * 6 * g + i]); }
  zzLobes(q, B, RESX.sm, (x, y, inn) => A2FX.vn(x * 0.13 + 90, y * 0.2 + 90 + dt * 5, sd) < o * 1.25 - inn * 0.3 * (1 - o) || (inn < 0.4 && hash2(x, y, 3) < 0.55));
});
// the sabre: a thin smear hanging on the blade itself, as wide as the blade where it is now and nothing where it was; it's gone as soon as the blade stands still
sixCutFx = function (V, a, T0, T1) {
  T1 -= 0.075; const K = actionKeys(a), n = 18, s = V.strikeAt(a), u = a.actor, S = []; for (let i = 0; i <= n; i++) { const p = poseAt(K, SIX_POSES, 'idle', lerp(T0, T1, i / n)), B = sixBladeAt(sixRig(p).handL, p.sba, p.sbl), x = lerp(u.x, s.x, p.adv), y = lerp(u.y, s.y, p.adv), m = p.fl > 0.5 ? -1 : 1, b = B(0.1), c = B(1); S.push({ bx: x + m * b.x, by: Math.min(y + 1, y + b.y), tx: x + m * c.x, ty: Math.min(y + 1, y + c.y) }); }
  Fx.kind('reSxCut', { S, T: T1 - T0, t0: T0, life: T1 - T0 + 0.11, seed: 4 });
};
FX_KINDS.reSxCut = (q, e, u, dt) => {
  const S = e.S, n = S.length - 1, head = clamp((dt + 0.012) / e.T, 0, 1) * n, off = clamp((dt - e.T) / 0.1, 0, 1), long = Math.min(head, n * 0.72) * (1 - off), seen = new Set(), C = RESX.steel; if (long < 0.05) return;
  for (let i = head; i >= head - long;) {
    const j = clamp(Math.floor(i), 0, n - 1), f = i - j, A = S[j], B = S[j + 1], age = (head - i) / long, r0 = lerp(0.42, 1.0, Math.pow(age, 0.55)), bx = lerp(A.bx, B.bx, f), by = lerp(A.by, B.by, f), tx = lerp(A.tx, B.tx, f), ty = lerp(A.ty, B.ty, f), Lb = Math.max(4, Math.hypot(tx - bx, ty - by));
    for (let r = 1; r >= r0 - 0.001; r -= 0.8 / Lb) { const x = Math.round(lerp(bx, tx, r)), y = Math.round(lerp(by, ty, r)), key = x * 4096 + y; if (seen.has(key)) continue; seen.add(key); const k = (r - r0) / Math.max(0.02, 1 - r0), st = hash2(Math.round(r * 13), 5, e.seed); if (age > 0.15 && r < 0.96 && st < age * 0.9) continue; if (off > 0 && hash2(x, y, 7) < off) continue; q.fillStyle = r > 0.965 ? C[age < 0.5 ? 3 : 2] : C[k > 0.6 ? 2 : k > 0.25 || st > 0.6 ? 1 : 0]; q.fillRect(x, y, 1, 1); }
    i -= Math.max(0.02, 0.55 / Math.max(0.6, Math.hypot(B.tx - A.tx, B.ty - A.ty)));
  }
};
// the coat thrown round: a band of it from his hip to the hem, night outside and red inside, the hem lit; its far half is behind him, its near half in front (far: which half this one is)      { v, dir, a0, a1: from where to where (degrees, 0 toward the party), T, R, span, h, far }
FX_KINDS.reSxHem = (q, e, u, dt) => {
  const v = e.v, X = v.x, Y = v.y + (v.lift || 0), k = clamp((dt + 0.01) / e.T, 0, 1), hd = lerp(e.a0, e.a1, 1 - Math.pow(1 - k, 1.7)), sg = Math.sign(e.a1 - e.a0), late = clamp((dt - e.T) / Math.max(0.05, e.life - e.T), 0, 1), span = e.span * Math.min(1, k * 2.4) * (1 - late), N = Math.max(3, Math.ceil(span / 5)), P = [], Wn = RESX.wine, Ct = RESX.coat; if (span < 6) return;
  for (let i = 0; i <= N; i++) { const z = i / N, th = (hd - sg * span * z) * D2R, c = Math.cos(th) * e.dir, s = Math.sin(th), R = e.R * (1 - 0.42 * z * z) * (0.75 + 0.25 * Math.min(1, k * 3)) + 2.2 * Math.sin(z * 9 + dt * 20), drop = (e.low || 0) + 7 * z + 2.4 * Math.sin(z * 7 + dt * 16); P.push({ s, c, tx: X + c * 6, ty: Y - 22 + s * 2, hx: X + c * R, hy: Y - 13 + s * R * 0.3 + drop, z }); }
  const Q = []; for (let i = 0; i < N; i++) { const A = P[i], B = P[i + 1], s = (A.s + B.s) / 2; if ((s < 0) !== !!e.far) continue; Q.push([s, A, B, i]); } Q.sort((a, b) => a[0] - b[0]);
  for (const [s, A, B, i] of Q) { const L = s < 0 ? Wn : Ct, c = (A.c + B.c) / 2 * e.dir, fold = Math.sin(i * 1.9 + e.seed), l = clamp(Math.round(1.3 + 0.8 * fold + 0.5 * c), s < 0 ? 1 : 0, s < 0 ? 2 : 3); rePoly(q, [[A.tx, A.ty], [B.tx, B.ty], [B.hx, B.hy], [A.hx, A.hy]], L[l]);
    // the lining turned out along the hem
    const m = 0.86; rePoly(q, [[lerp(A.tx, A.hx, m), lerp(A.ty, A.hy, m)], [lerp(B.tx, B.hx, m), lerp(B.ty, B.hy, m)], [B.hx, B.hy], [A.hx, A.hy]], s < 0 ? Ct[2] : Wn[2]); const n = Math.ceil(Math.hypot(B.hx - A.hx, B.hy - A.hy)); q.fillStyle = Wn[3]; for (let j = 0; j <= n; j++) q.fillRect(Math.round(lerp(A.hx, B.hx, j / n)), Math.round(lerp(A.hy, B.hy, j / n)), 1, 1); }
};
// a line of light run out along a blade, a coin or a bottle: it runs, it is brightest at the end, it is gone; no star
FX_KINDS.reSxGlint = (q, e, u) => { const k = clamp(u / 0.6, 0, 1), n = Math.ceil(Math.hypot(e.x1 - e.x0, e.y1 - e.y0)); for (let i = 0; i < 8; i++) { const j = k - i / Math.max(8, n); if (j < 0) break; q.fillStyle = i < 2 ? '#ffffff' : i < 5 ? '#cfdcec' : '#8494aa'; if (u > 0.75 && i > 3) break; q.fillRect(Math.round(lerp(e.x0, e.x1, j)), Math.round(lerp(e.y0, e.y1, j)), i < 2 ? 2 : 1, i < 2 ? 2 : 1); } };
// Fan the Hammer: his powder smoke lies along the floor in one bank and lights up from inside with every shot      { x, y, dir, S: [when each shot goes], t0, life }
FX_KINDS.reSxBank = EnPaint.wrap((q, e, u, dt, t) => {
  const s = Math.floor(dt * 20) / 20 + 0.03, go = 1 - Math.exp(-s * 2.2), D = e.dir, on = e.S.some(k => t >= k && t < k + 0.045), had = e.S.filter(k => t >= k).length / e.S.length, o = smooth(clamp((u - 0.4) / 0.6, 0, 1)), n = 19, W = 46 + 150 * go, A = [], H = []; if (!had) return;
  for (let i = 0; i < n; i++) { const z = (i + 0.5) / n, h = j => hash2(i, j, 5), x = e.mx + D * (z * W - 34), top = (6 + 15 * had) * Math.pow(Math.sin(Math.PI * clamp(z * 0.86 + 0.1, 0, 1)), 0.6) * (0.7 + 0.6 * h(1)) * (1 - 0.35 * o); for (let m = 0; m < (top > 9 ? 2 : 1); m++) { const r = (5.4 + 3.4 * h(2 + m)) * (0.6 + 0.4 * had) * (1 + 0.2 * u), b = [x + (h(4 + m) - 0.5) * 7 + D * s * 4, e.y - (m ? top * 0.85 : top * 0.28), r, i * 3 + m, s * (2 + 2 * h(6)) * (m ? -1 : 1) + i]; (on && Math.abs(b[0] - (e.mx + D * 14)) < 34 ? H : A).push(b); } }
  const cut = (x, y, inn) => A2FX.vn(x * 0.05 + 60 - D * s * 0.4, y * 0.28 + 60 + s * 0.7, 7) < o * 1.2 - inn * 0.25 * (1 - o) || (inn < 0.42 && hash2(x, y, 3) < 0.55 + 0.3 * o); if (A.length) zzLobes(q, A, RESX.sm, cut, e.y + 3); if (H.length) zzLobes(q, H, RESX.hot, cut, e.y + 3);
});
// High Noon's last: the burning coin goes into the floor behind them. The floor stands up round it, and what it threw up falls burning
FX_KINDS.reSxSun = EnPaint.wrap((q, e, u, dt) => { const G = ['#5a1e10', '#a8441a', '#ea9030', '#ffd070', '#fff0c0'], sd = (e.seed || 1) + 9; for (let i = 0; i < 34; i++) { const h = j => hash2(i, j, sd), s1 = dt - 0.03 * h(1); if (s1 <= 0) continue; const [px, pz] = reArc(s1, 26 + 78 * h(2), (h(3) - 0.5) * 150, 0.18 + 0.14 * h(4)); if (pz < 0) continue; const L = 2 + 4 * h(5), l = Math.max(0, 4 - Math.floor(u * 5 + h(6))); for (let k = 0; k < L; k++) fxPx(q, Math.round(e.x + px - px * 0.012 * k), Math.round(e.y - pz + k), G[Math.max(0, l - (k >> 1))]); } });

// ---------------------------------------------------------------- his body: new poses
{
  const P = SIX_POSES, A = (n, from, o) => { P[n] = Object.assign({}, P[from], o); }, S = SX_SHOTS;
  // the third shot: he turns his back on them, the far arm holds the coat up like a wing, and the pistol goes off under it, behind him
  A('reSxTurn', 'spC', { ff: 8, fb: -7, drop: 4, lean: 2, tip: 2, rEx: -9, rEy: -23, rHx: -2, rHy: -20, wa: 150, gs: -1, lEx: 9, lEy: -31, lHx: 9, lHy: -38, op: 1, cfl: 0.7, sp: 0.35, am: 0 });
  A('reSxUnder', 'reSxTurn', { ff: 11, fb: -9, drop: 6, lean: 4, tip: 8, rEx: -8, rEy: -24, rHx: -5, rHy: -21, wa: 180, lEx: 10, lEy: -32, lHx: 12, lHy: -41, cfl: 0.5, sp: 0.6 });
  A('reSxUnder2', 'reSxUnder', { drop: 7, lean: 5, tip: 12, rHx: -6, wa: 181 });
  A('reSxUnderK', 'reSxUnder', { ff: 13, drop: 5, lean: 7, tip: -4, rHx: 1, rHy: -23, wa: 196, lHx: 14, lHy: -43, cfl: 1, sp: 0.8 });
  S.lead[2].keys = [[0.14, 'spA', 0.14, 'in'], [0.17, 'spB', 0.03], [0.38, 'reSxTurn', 0.2, 'out'], [0.62, 'reSxUnder', 0.22], [1.02, 'reSxUnder2', 0.38], [1.07, 'reSxUnderK', 0.05, 'out'], [1.16, 'spC', 0.09, 'in'], [1.19, 'spD', 0.03], [1.29, 'ldBack', 0.1, 'out']];
  // narrower for the plain shot: side-on like a man in a duel, his other hand behind his back
  for (const n of ['ldSide', 'ldUp', 'ldUp2', 'ldAim', 'ldAim2', 'ldKick', 'ldBack']) Object.assign(P[n], { ff: 7, fb: -7, lEx: -7, lEy: -22, lHx: -9, lHy: -17 });
  Object.assign(P.ldAim2, { lean: 3, rHx: 14 }); Object.assign(P.ldKick, { lean: -4, tip: -10, rHx: 7, rHy: -39, wa: -58 });
  // the misfire's bang throws the arm far away from him and his head aside
  Object.assign(P.jmBang, { ff: 8, fb: -11, drop: 4, lean: -9, tip: -26, rEx: 3, rEy: -37, rHx: 6, rHy: -46, wa: -112, cfl: 1 });
  // the reload, to be read from the far end of the field: the pistol up at arm's length, its cylinder out, and six empty cases rained out of it one by one; then down on his knee to load
  A('reSxOut', 'rlOpen', { ff: 9, fb: -8, drop: 2, lean: -1, tip: 0, rEx: -2, rEy: -22, rHx: 9, rHy: -27, wa: -40, cy: 1, lEx: 9, lEy: -22, lHx: 11, lHy: -21, lf: 2, face: 4 });
  A('reSxHigh', 'rlTip', { ff: 9, fb: -7, drop: 0, lean: -3, tip: -16, rEx: 2, rEy: -36, rHx: 9, rHy: -45, wa: -84, cy: 1, lEx: 10, lEy: -23, lHx: 5, lHy: -18, op: 1, lf: 0, face: 0 });
  A('reSxHigh2', 'reSxHigh', { drop: 2, tip: -12, rHx: 9, rHy: -42, wa: -96 });
  const lo = MOVES.sxReload.lead, i0 = lo.findIndex(k => k[1] === 'rlBelt'), hi = [[0.26, 'reSxOut', 0.26, 'out'], [0.36, 'reSxOut', 0.1], [0.56, 'reSxHigh', 0.2, 'out'], [0.66, 'reSxHigh2', 0.08], [0.74, 'reSxHigh', 0.08], [0.82, 'reSxHigh2', 0.08], [0.88, 'reSxHigh', 0.06]].concat([[1.1, 'rlBelt', 0.22, 'in']], lo.slice(i0 + 1));
  const n0 = lo.length; MOVES.sxReload.lead = hi; const dr = MOVES.sxDrink.lead; MOVES.sxDrink.lead = dr.slice(0, dr.length - n0).concat(hi.map(k => [k[0] + 1.5, k[1], k[2], k[3]]));
  for (const n in P) for (const c in P.idle) if (P[n][c] === undefined) P[n][c] = typeof P.idle[c] === 'number' ? 0 : P.idle[c];
}
for (const id of KITS.sixshot.moves) FOE_SHAPES[id] = () => {};

// ---------------------------------------------------------------- what happens in each move
{
  const A = ART.sixshot, act0 = A.actFx; A.wide = 66;
  A.actFx = function (V, a, t, due, dir) {
    const v = V.of(a.actor), U = a.actor, id = a.id; if (!v || !/^sx/.test(id)) return act0.apply(this, arguments);
    const lastL = a.blows && a.blows.length ? a.blows[a.blows.length - 1].L : 0, own = (k, e) => {
      if (k === 'sixHit' || k === 'sixStomp') return null;
      if (k === 'sixFlash') return Fx.kind('reSxFlash', { x: e.x, y: e.y, ang: e.ang, w: e.w, t0: e.t0, life: 0.12, seed: 5 });
      if (k === 'sixTrace') { const keep = id === 'sxFan' ? Math.max(0.1, lastL - e.t0 + 0.12) : id === 'sxChange' ? Math.max(0.34, lastL - e.t0 + 0.1) : 0.12; return Fx.kind('reSxLine', { x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1, w: 1, fly: e.fly, keep, t0: e.t0, life: keep + 0.45, seed: 11 }); }
      if (k === 'sixCloud') return Fx.kind('reSxCloud', e);
      if (k === 'sixGlint') return Fx.kind('reSxGlint', e);
      if (k === 'sixGust') return Fx.kind('gaSkirt', { x: e.x, y: e.y, R: 26, dir: 0, T: RE_G(), t0: e.t0, life: 0.6, seed: 9 });
      if (k === 'sixSunHit') return Fx.kind('reSxSun', { x: e.x + dir * 14, y: e.fy - 4, t0: e.t0, life: 1.1, seed: 3 });
      if (k === 'sixBits' && (id === 'sxReload' || id === 'sxDrink')) Object.assign(e, { x: U.x + dir * 10, y: U.y - 42, vy: 14, sp: 34, vx: dir * 9, gap: 0.055, t0: e.t0 - 0.12, life: 26 });
      return undefined; };
    reOld(act0, this, arguments, V, own, { lamp: id === 'sxNoon' ? 1 : 0.32, dust: e => Fx.kind('gaSkirt', { x: e.x, y: e.y + 1, R: 14 + 3 * (e.n || 4), dir: e.dir || 0, T: RE_G(), t0: e.t0, life: 0.6, seed: (e.n || 4) + 3 }) });
    const K = reDo(V, a, t, due, dir), B = a.blows || [], X = { V, a, dir }, coin = s => sixCoinAt(V, s.tgt, 0);
    // before a coin is shot, it throws a spot of light over the row
    const gleam = (key, T) => K.once('gleam' + key, T, () => { const L = V.F.living('hero'); if (!L.length) return; const xs = L.map(h => h.x), ys = L.map(h => h.y); Fx.kind('reSxGleam', { x0: Math.max(...xs) + 46, y0: Math.min(...ys), x1: Math.min(...xs) - 34, y1: Math.max(...ys) + 4, x: Math.max(...xs), y: ys[0], t0: T, life: 0.34, floor: true }); });
    if (/^sx(One|Two|Three|Bow|Jam)$/.test(id) && a.shots) a.shots.forEach((s, j) => { if (s.round === 'bank') { gleam(j, s.fire - 0.36); reSxLand(K, X, j, { from: coin(s) }); } else reSxLand(K, X, j, { big: s.round === 'big' }); });
    if (id === 'sxCoins') { gleam(0, a.shots[0].fire - 0.4); reSxLand(K, X, 0, { from: coin(a.shots[0]) }); }
    if (id === 'sxChange') { a.coins.forEach((c, i) => reSxLand(K, X, i, { from: { x: c.x, y: c.y - c.h }, keep: Math.max(0.3, lastL - B[i].L + 0.1) })); const T = a.t0 + SX_CH.stamp; K.dust('st', T, U.x + dir * 12, U.y + 1, 46, { dir }); K.brk('st', T, U.x + dir * 13, U.y + 1, 24); K.once('peb', T, () => Fx.kind('rePebbles', { x: U.x - 60, y: U.y + 4, w: 300, h: 46, n: 26, amp: 11, B: [T], t0: T, life: 1.6 })); }
    if (id === 'sxFan') { gleam(0, a.t0 + SX_FAN.set + 0.1); a.coins.forEach((c, i) => reSxLand(K, X, i, { from: c, keep: Math.max(0.12, lastL - B[i].L + 0.12) }));
      const f = a.shots[0].fire; K.once('bank', f, () => Fx.kind('reSxBank', { x: U.x + 60 * dir, mx: U.x - 6 * dir, y: U.y + 2, dir, S: a.shots.map(s => s.fire), t0: f, life: 4.6 })); K.furrow('heel', f, reTrack(f, f + 0.42, U.x - dir * 4, U.x - dir * 22, U.y + 1, 2.4, 6)); }
    if (id === 'sxNoon') { reSxLand(K, X, 0, { big: true, noLine: true }); const i = B.length - 1; K.hit(i, (b, x, y, out, w) => { const u = w.u, T = b.L, gx = u.x + dir * 20; Fx.kind('reSxSpout', { x: gx, y: u.y - 5, dir, lean: 12, h: 66, w: 26, n: 22, big: 1.8, T: (G => [G[0], G[0], G[1], G[2], G[3]])(RE_G()), t0: T, life: 1.05, seed: 7, hitBehind: u }); Fx.kind('reBreak', { x: gx, y: u.y - 2, R: 46, t0: T, life: 4, floor: true, seed: 7 }); Fx.kind('reJoints', { P: [[T, gx, u.y, 120]], x: gx, y: u.y, cool: 1.5, t0: T, life: 1.8, floor: true }); Fx.kind('gaSkirt', { x: gx, y: u.y + 1, R: 84, dir: 0, T: RE_G(), t0: T, life: 1, seed: 6 }); }); }
    if (id === 'sxSmoke') { const T = a.t0 + a.move.fireAt; K.once('lit', T, () => { Fx.kind('reSxLit', { v, x: v.x, y: v.y, n: 5, t0: T, life: 0.075 }); Fx.kind('reSxShade', { v, x: v.x, y: v.y, t0: T, life: 0.1, floor: true }); }); K.brk('hole', T, U.x + dir * 15, U.y + 1, 16); }
    // the sabre: out of the smoke, twice through what he brought with him; and the pistol's butt, which has no edge at all
    if (id === 'sxShave') { for (const i of [0, 1]) K.hit(i, (b, x, y, out, w) => { const u = w.u, P = sixHitAt(V, u); Fx.kind('reSxSlit', { x: Math.round(P.x + dir * 10), y: Math.round(P.y - 2), a: i ? 0.06 : dir < 0 ? 1.05 : -1.05, R: i ? 30 : 34, t0: b.L, life: 0.7, seed: 3 + i, hitBehind: u }); if (out) return; K.dust('sh' + i, b.L, u.x + dir * 4, u.y + 1, 22, { dir }); });
      K.pre(1, 0.3, 'hem', (b, T) => { for (const far of [true, false]) Fx.kind('reSxHem', { v, x: v.x, y: v.y, dir, a0: 200, a1: 560, T: 0.32, R: 22, span: 130, far, t0: T, life: 0.5, seed: 2, ...(far ? { hitBehind: U } : {}) }); });
      K.hit(2, (b, x, y, out, w) => { const u = w.u, T = b.L; if (!out) { Fx.kind('reRag', { x: u.x + dir * 6, y: u.y - 20, dx: dir * 16, dy: 4, r: 9, T: RE_G(), sq: 0.7, t0: T, life: 0.5, seed: 4, hitBehind: u }); Fx.kind('reRag', { x: u.x + dir * 2, y: u.y - 30, dx: dir * 22, dy: -6, r: 6, T: RE_G(), sq: 0.7, t0: T + 0.02, life: 0.45, seed: 8, hitBehind: u }); } K.dust('butt', T, u.x + dir * 3, u.y + 1, 38, { dir }); K.brk('butt', T, u.x + dir * 3, u.y + 1, 18); }); }
    if (id === 'sxBlank') { K.pre(0, 0.12, 'hem', (b, T) => { for (const far of [true, false]) Fx.kind('reSxHem', { v, x: v.x, y: v.y, dir, a0: 170, a1: 372, T: 0.2, R: 27, span: 120, low: 2, far, t0: T, life: 0.42, seed: 5, ...(far ? { hitBehind: U } : {}) }); }); K.hit(0, (b, x, y, out, w) => { if (!out) K.dust('bl', b.L, w.u.x + dir * 4, w.u.y + 1, 26, { dir }); }); }
    // Coat Tail: high, the coat comes round first and the steel after it; low, the steel first and the coat after
    if (id === 'sxTail') {
      const hem = (T, a0, a1, L, R, o) => { for (const far of [true, false]) Fx.kind('reSxHem', { v, x: v.x, y: v.y, dir, a0, a1, T: L, R, span: 150, far, t0: T, life: L + 0.26, seed: 3, ...o, ...(far ? { hitBehind: U } : {}) }); };
      K.pre(0, 0.2, 'hem', (b, T) => hem(T, 190, 392, 0.2, 38, { low: -6 })); K.pre(1, -0.03, 'hem', (b, T) => hem(T, 180, 410, 0.26, 36, { low: 4 }));
      for (const i of [0, 1]) K.hit(i, (b, x, y, out, w) => { const u = w.u; K.dust('t' + i, b.L, u.x + dir * 2, u.y + 1, i ? 40 : 28, { dir }); if (i && !out) K.spray('t' + i, b.L, u.x + dir * 12, u.y - 1, { dir, h: 26, w: 13, lean: 26, n: 22, life: 0.6, hitBehind: u }); });
    }
    if (id === 'sxPinch') { K.hit(0, (b, x, y, out, w) => { const u = w.u, T = b.L; if (out) return; Fx.kind('reRag', { x: u.x - dir * 4, y: u.y - 22, dx: dir * 12, dy: 3, r: 7, T: RE_G(), sq: 0.7, t0: T, life: 0.42, seed: 6, hitBehind: u }); K.dust('pn', T, u.x, u.y + 1, 20, { dir }); }); }
  };
  // the coins fall together at the end of Loose Change; and he is driven back on his heels by Fan the Hammer
  const st0 = A.state;
  A.state = function (v, p, t, a) {
    if (a && a.id === 'sxFan' && p.slx) p.slx *= reSxSlide(a, t);
    // struck hard, the hat goes up a hand's breadth; he bends his knees under it and catches it on his head
    const h = v.hit; if (h && h !== v.reSxHit && !h.parry && (h.amp || 0) > 1.5 && !(p.ho > 0.5) && !(a && a.actor === v.u)) { v.reSxHit = h; if (v.reSxT == null || t - v.reSxT > 0.5) { v.reSxT = t + (h.hold || 0); Sfx.play('sixHat', h.hold || 0); } if (!v.sxK) v.sxHit = h; }
    const q = v.reSxT != null ? t - v.reSxT : 9, f = Math.floor(q * 30) / 30;
    if (q >= 0 && q < 0.8 && !v.u.down && !(a && a.actor === v.u)) { const L = 0.46, k = clamp(f / L, 0, 1), up = f < L ? 4 * k * (1 - k) : 0; p.hy = (p.hy || 0) - 17 * up; p.hx = (p.hx || 0) - 3 * up; p.ht = (p.ht || 0) + (f < L ? -34 * Math.sin(k * Math.PI * 1.5) : 9 * Math.exp(-(f - L) * 9) * Math.cos((f - L) * 34)); p.drop = (p.drop || 0) + 4.5 * castBump(q, 0.2, 0.68, 0.14, 0.2); p.tip = lerp(p.tip, -12, castBump(q, 0.1, 0.5, 0.12, 0.1) * 0.7); if (f >= L) p.fj = 0.9 * Math.exp(-(f - L) * 7) * Math.sin((f - L) * 40); if (f >= L - 0.02 && !v.reSxGot) { v.reSxGot = true; } } else v.reSxGot = false;
    return st0.apply(this, arguments);
  };
}

// ---------------------------------------------------------------- his colors: one lit edge on the hat's brim, the shoulder and the barrel, and the red lining to be seen from afar
Object.assign(SIX.pal, { 3: '#3e3048', 4: '#74607e', D: '#5c4a66', R: '#b03642', r: '#6a1424' });
Object.assign(SIX.ramps, { night: ['#08060b', '#17111c', '#2c2234', '#5e4c68'], wine: ['#34070f', '#6e1424', '#a02a38', '#d0584e'], iron: ['#0e1014', '#2a2e38', '#525a68', '#b6c2ce'], rail: ['#120d0f', '#30272a', '#574842', '#927d6c'], leg: ['#0e0c10', '#211c24', '#393240', '#5c5262'] });
delete SIX.ch; delete SIX.R; delete SIX_PROPS.f;
