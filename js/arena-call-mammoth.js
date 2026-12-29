'use strict';
// THE OLD MAMMOTH, CALLED BY ASH (docs/plan/86-arena.md 7.1): what you see. Its painted parts are js/fields-arena-called-mammoth.js, the move is js/arena-calls.js, the player js/arena-call-kit.js.
// Ash leads and it follows. He strikes the ground with his sword and one of its feet lands, he cuts upwards and it throws the ground they're standing on, he comes down on them and so do both its front feet. It never touches anybody of the party: it walks over them.
//
// ---------------------------------------------------------------- the animal, put together. All of it in stage px
const CMM_B = [], cmmBuf = i => CMM_B[i] || (CMM_B[i] = arBuf(760, 470)), cmmP = () => (typeof ArCallKit !== 'undefined' && ArCallKit.parts('arcmammoth')) || FIELDS.arcmammoth.parts;
// a dark, cold copy of a picture: the legs on its far side
const CMM_FAR = new Map(), cmmFar = (c, a = 0.55) => { let p = CMM_FAR.get(c); if (!p) { p = document.createElement('canvas'); p.width = c.width; p.height = c.height; const g = p.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = '#0c1524'; g.fillRect(0, 0, p.width, p.height); CMM_FAR.set(c, p); } return p; };
// a leg: (x, y) the middle of its sole when it stands there, up: how far it's lifted (0 to 1, more is higher), far: on its other side, lean: how much further along its top is than its foot, for each px up
function cmmLeg(q, x, y, up = 0, far = false, lean = 0) {
  const P = cmmP(), k = up < 0.18 ? 0 : up < 0.62 ? 1 : 2, c = far ? cmmFar(P.legs[k]) : P.legs[k], Q = MMC.LEG, dy = k === 0 ? -up * 60 : k === 1 ? -(up - 0.4) * 70 : -(up - 0.8) * 80 - Math.max(0, up - 1) * 100, X = Math.round(x), Y = Math.round(y + dy); if (Y < -90 || X < -140 || X > AW + 140) return; q.save(); q.imageSmoothingEnabled = false; lean = clamp(Math.round(lean * 40) / 40, -0.5, 0.5); q.transform(1, 0, -lean, 1, X, Y); q.drawImage(c, -Q.x, -Q.y); q.restore();
}
const CMM_TUSK = [[172, 40, 17], [194, 104, 17.5], [250, 164, 16.5], [328, 178, 14.5], [394, 136, 11], [414, 70, 6.5], [400, 28, 2]], CMM_STUB = [[168, 34, 15], [196, 86, 15.5], [238, 116, 14.5], [272, 116, 13]];
const cmmSpine = (L, o, n) => arSpine(L.map(([x, y, r]) => { const [X, Y] = MMC.turn([x, y], o.a); return { x: o.x + X, y: o.y + Y, r, z: 0 }; }), n);
// its head: o { x, y where the neck starts, a how it's turned (down is more than 0), eye 0 to 1, look, tr the way the trunk hangs (a name in CMM_TR, or ten numbers: five steps from its root), sway, body draw the shoulders behind it too }
const CMM_TR = { hang: [20, 48, 6, 58, -12, 50, 10, 36, 18, 6], up: [44, 14, 54, -20, 30, -48, -6, -44, -24, -16], low: [18, 32, 14, 30, -4, 22, -20, 8, -18, -8], fwd: [40, 26, 52, 8, 50, -10, 36, -20, 14, -22] };
function cmmHead(q, o, t = 0) {
  const P = cmmP(), K = mmKit(), A = MMC.A, Q = MMC.HEAD; let i = 0; for (let k = 1; k < A.length; k++) if (Math.abs(A[k] - o.a) < Math.abs(A[i] - o.a)) i = k; const rest = o.a - A[i], hx = Math.round(o.x), hy = Math.round(o.y), T = p => { const [X, Y] = MMC.turn(p, o.a); return [o.x + X, o.y + Y]; }; q.save(); q.imageSmoothingEnabled = false;
  const horn = (L, n, end, B) => arTube(B, cmmSpine(L, o, n), K.horn, { skin: K.hornS, cold: K.hornC, sky: 4.4, dusk: 0.12, key: MM_LAMP, end0: true, end, endV: 1.6 });
  let B = cmmBuf(0); B.begin(-60, -50); horn(CMM_STUB, 24, true, B); B.end(q);
  if (o.body !== false) q.drawImage(P.back, hx - MMC.BACK.x - 30, hy - MMC.BACK.y);
  if (Math.abs(rest) < 0.012) q.drawImage(P.heads[i], hx - Q.x, hy - Q.y); else { q.translate(hx, hy); q.rotate(rest); q.drawImage(P.heads[i], -Q.x, -Q.y); q.setTransform(q.getTransform()); q.rotate(-rest); q.translate(-hx, -hy); }
  // the trunk and the near tusk
  B = cmmBuf(1); B.begin(-60, -50); const r0 = T(MMC.P.trunk), TR = Array.isArray(o.tr) ? o.tr : CMM_TR[o.tr || 'hang'], R = [27, 23, 18.5, 14.5, 10.5, 8], L = [{ x: r0[0] - 10, y: r0[1] - 10, r: 30, z: -8 }, { x: r0[0], y: r0[1], r: R[0], z: -6 }]; let x = r0[0], y = r0[1]; for (let j = 0; j < 5; j++) { x += TR[j * 2] + (o.sway || 0) * Math.sin(t * 2.1 - j * 0.7) * (j + 1) * 1.6; y += TR[j * 2 + 1]; L.push({ x, y, r: R[j + 1], z: -6 }); }
  arTube(B, arSpine(L, 34), K.skin, { skin: K.trunkS, cold: K.skinC, sky: 4, dusk: 0.1, key: MM_LAMP, end0: true }); horn(CMM_TUSK, 44, false, B); B.end(q);
  // the eye
  const E = T(MMC.P.eye), ex = Math.round(E[0]), ey = Math.round(E[1]), e = clamp(o.eye ?? 1, 0, 1), lx = Math.round(o.look ?? 2), top = -5 + Math.round(9 * (1 - e)); for (let j = -5; j <= 5; j++) for (let u = -8; u <= 8; u++) { const r = Math.hypot(u / 8.4, j / 5.4); if (r > 1) continue; let c; if (j < top) c = j === top - 1 ? '#0c090c' : j < -3 ? '#1c181e' : '#383038'; else { const ir = Math.hypot((u - lx) / 4.6, j / 4.9), pu = Math.hypot((u - lx) / 1.6, j / 3.6); c = r > 0.86 ? '#120a08' : pu < 1 ? '#0a0406' : ir < 0.62 ? '#ffce54' : ir < 0.84 ? '#e08a24' : ir < 1.05 ? '#8c4210' : '#2c1c18'; if (j === top && e < 0.98) c = '#1a0e0a'; } q.fillStyle = c; q.fillRect(ex + u, ey + j, 1, 1); } if (e > 0.4) { q.fillStyle = '#fffbe6'; q.fillRect(ex + lx - 2, ey - 2, 1, 1); }
  q.restore();
}
// ---------------------------------------------------------------- the clock. Everything is counted from his six taps (S.mem.p): four feet, the throw, the stamp
// numbers over time: [[T, { what changes }, ease], …], each reached at its T
const cmmList = L => { let o = {}; return L.map(([T, q, e]) => [T, o = Object.assign({}, o, q), e]); };
const cmmMix = (a, b, e) => (Array.isArray(b) ? b.map((v, i) => lerp(a[i], v, e)) : lerp(a, b, e));
function cmmAt(L, T) { let i = 0; while (i + 1 < L.length && L[i + 1][0] <= T) i++; const a = L[i], b = L[i + 1]; if (!b || T <= a[0]) return a[1]; const e = (AR_EASE[b[2]] || smooth)(clamp((T - a[0]) / (b[0] - a[0]), 0, 1)), o = {}; for (const k in b[1]) o[k] = cmmMix(a[1][k], b[1][k], e); return o; }
// how good tap i was: 1 clean, 0.8 good, 0 missed, null not pressed yet
const CMM = { land: 0.32 }, CMM_BL = [0, 2, 4, 6, 8, 9], cmmGot = (S, i) => { const b = S.a.blows[CMM_BL[i]], g = b && b.grade; return g ? (g === 'clean' ? 1 : g === 'good' ? 0.8 : 0) : S.mem.hit[i] == null ? null : S.mem.hit[i]; };
// a foot: it swings over quickly and comes straight down, fastest at the very end. M: [[from, to, x, x after, how high], …]
function cmmFoot(M, T) { let x = M[0][2], up = 0; for (const [a, b, x0, x1, hi] of M) { if (T < a) break; const u = clamp((T - a) / (b - a), 0, 1); x = lerp(x0, x1, smooth(Math.min(1, u / 0.82))); up = hi * (u >= 1 ? 0 : u < 0.6 ? smooth(u / 0.6) : 1 - Math.pow((u - 0.6) / 0.4, 2.4)); } return { x, up }; }
// the piece of ground it throws lies between Ash and the edge of the picture (S.mem.sl)
const cmmWhere = S => { const l = clamp(Math.max(290, ...S.F.living('hero').map(u => u.x + 42)), 290, 372), r = 634; return { x: Math.round((l + r) / 2), y: 284, rx: Math.round((r - l) / 2), ry: 52 }; };
// how far that's off the ground: two jerks while it strains, and then it goes
function cmmLift(S, T) { const s = T - S.mem.p[4], k = (d, h) => h * AR_EASE.over(clamp((s + d) / 0.12, 0, 1)); if (s < -1.15) return 0; if (s < 0) return k(1.15, 3) + k(0.74, 6) + k(0.36, 8) + (s > -0.8 ? 0.8 * Math.sin(T * 70) : 0); return 17 + 900 * s + 5200 * s * s; }
// what the enemies go through. It's worked out again after each tap, by how good it was
function cmmPlan(S) {
  const J = S.J, M = S.mem, p = M.p, E = p[5], n = J.n; J.each((i, L) => {
    L.seg.length = 1; if (L.own) return; const ox = (i - (n - 1) / 2);
    for (let k = 0; k < 4; k++) { const g = cmmGot(S, k), q = g == null ? 1 : g; J.up(i, S.L[CMM_BL[k] + 1], { t: 0.2 + 0.03 * k, h: q ? (26 + 15 * k) * (0.7 + 0.3 * q) : 9, spin: q && k > 1 ? (i % 2 ? -1 : 1) * 60 * (k - 1) : 0, dx: k % 2 ? 6 : -4 }); }
    J.home(i, p[4] - 1.5, 0.3); const Ta = p[4] + 1.35, Tf = p[4] + 2.2, lie = L.w < 0.7 ? 0 : J.lieTo(L, 170 * (i % 2 ? -1 : 1)), X = clamp(L.x, S.mem.sl.x - 110, S.mem.sl.x + 110);
    J.carry(i, p[4] - 1.15, T => {
      if (T < p[4] + 0.36) { const s = Math.max(0, T - p[4]); return { x: X, y: L.y, up: cmmLift(S, T) * 1 + 500 * s * s, roll: (i % 2 ? -1 : 1) * (T < p[4] ? 2 * Math.sin(T * 9 + i) : 120 * s), air: s > 0, hurt: s > 0 ? 1 : 0.35 }; }
      if (T < E - 0.6) { const u = (T - Ta) / 0.95, f = Math.max(0, T - Tf), y = 222 + (i % 2 ? -16 : 6) + (u < 0 ? 330 * Math.pow(-u, 2.6) : 0) + 1100 * f * f; return { x: 384 + ox * (n > 3 ? 56 : 86), y: L.y, up: L.y - y, roll: (i % 2 ? -1 : 1) * (40 + 100 * smooth(clamp((T - Ta + 0.9) / 2, 0, 1))) + 6 * Math.sin(T * 2 + i), hurt: 1 }; }
      const w = clamp((T - E + 0.6) / 0.51, 0, 1); return { x: S.mem.sl.x + ox * (n > 3 ? 30 : 44), y: L.y, up: 440 * (1 - w * w), roll: lie, air: w < 1, hurt: 1 };
    });
    J.go(i, E + 0.06, { x: 528 + ox * 30, y: L.y, up: 84 + (i % 2 ? 22 : 0), t: 0.2, ease: 'out', then: 'fall', spin: 170 }); if (!M.more) J.home(i, E + 1.72, 0.5); else { J.home(i, E + 1.24, 0.42); J.up(i, E + CMM_HOOK + 0.02 * i, { t: 0.36, h: 168 + 14 * (i % 2), spin: (i % 2 ? -1 : 1) * 260, dx: 14 }); J.home(i, E + CMM_HOOK + 1.3, 0.45); }
  });
}
// ---------------------------------------------------------------- the ground
// the floor's own blocks, in rows, each as wide as it likes
const CMM_CELLS = (() => { const L = []; for (let r = 0; r < 8; r++) { const y = 230 + 16 * r; let x = -8 - 30 * hash2(r, 1, 31); for (let i = 0; x < AW + 8; i++) { const w = 26 + Math.round(24 * hash2(r, i, 32)); L.push({ x: Math.round(x), y, w, r, h: hash2(i, r, 33), c: x + w / 2 }); x += w; } } return L; })();
// one of them, h px up out of its bed. dim: how dark it is there
function cmmBlock(q, bg, s, h, tl, dim) {
  const X = Math.max(-8, s.x), W = Math.min(AW + 8, s.x + s.w) - X - 1, Y = s.y; if (W < 4) return; const th = Math.round(Math.min(11, 3 + h * 0.5)); q.fillStyle = '#05070c'; q.fillRect(X, Y + 1, W, 16);
  for (let i = 0; i < W; i += 4) { const n = Math.min(4, W - i), dy = Math.round(-h + tl * (i / W - 0.5)), b = Y + 16 + dy; q.fillStyle = '#4c5262'; q.fillRect(X + i, b, n, 2); q.fillStyle = '#272c3a'; q.fillRect(X + i, b + 2, n, th); if (hash2(i, s.r, 3) > 0.45) { q.fillStyle = '#12151f'; q.fillRect(X + i + 1, b + th, 2, 2 + Math.round(3 * hash2(X + i, 4, 3))); } q.drawImage(bg, X + i + 8, Y + 8, n, 16, X + i, Y + dy, n, 16); q.fillStyle = 'rgba(8,12,22,' + dim + ')'; q.fillRect(X + i, Y + dy, n, 16); q.fillStyle = 'rgba(214,226,240,0.5)'; q.fillRect(X + i, Y + dy, n, 1); }
}
// what each foot sends through it: out from under the foot, a ripple past the party, and as high as it gets under the enemies
function cmmWaves(q, T, S) {
  const M = S.mem, p = M.p, bg = Stage.bg, dim = 0.62 * ArCallKit.key(S.dark, T, 1); if (!bg) return; const H = new Map(), put = (s, h, tl) => { if (h > 0.8 && h > ((H.get(s) || {}).h || 0)) H.set(s, { h, tl }); };
  for (let i = 0; i < 4; i++) { const s = T - p[i]; if (s < 0 || s > 1.1) continue; const f = M.feet[i], g = cmmGot(S, i), A = (g == null ? 0.45 : g ? 0.75 + 0.25 * g : 0.16) * [15, 19, 25, 33][i], v = (M.mid - f.x) / 0.3; for (const c of CMM_CELLS) { const dx = c.c - f.x, dy = (c.y + 8 - 286) / 60, ax = Math.abs(dx); if (dx < 0 && ax > 170) continue; const far = dx > 0 ? (c.c < 300 ? 0.26 : lerp(0.26, 1, clamp((c.c - 300) / 90, 0, 1))) * (1 - clamp((c.c - M.mid - 70) / 110, 0, 1)) : 0.3 * (1 - ax / 170), k = (s - ax / v - 0.05 * Math.abs(dy)) / (0.3 + 0.03 * i); if (k <= 0 || k >= 1) continue; put(c, A * far * (1 - 0.35 * Math.min(1, Math.abs(dy))) * (0.75 + 0.5 * c.h) * 4 * k * (1 - k), (dx > 0 ? 1 : -1) * (0.5 - k) * 9 * far); } }
  { const s = T - p[5]; if (s > 0 && s < 1.5) { const g = cmmGot(S, 5), A = g === 0 ? 12 : 30; for (const c of CMM_CELLS) { const dx = c.c - S.mem.sl.x, d = Math.hypot(dx, (c.y + 8 - 290) * 2.6), k = (s - Math.max(0, d - 200) / 1000) / 0.42; if (d < 190 || k <= 0 || k >= 1) continue; put(c, A * (1 - clamp((d - 190) / 420, 0, 0.86)) * (0.6 + 0.8 * c.h) * 4 * k * (1 - k), Math.sign(dx) * (0.5 - k) * 10); } } }
  if (M.more) { const s = T - p[5] - CMM_HOOK; if (s > -0.06 && s < 1) for (const c of CMM_CELLS) { const k = (s + 0.05 - Math.max(0, c.c - 360) / 1500) / (0.36 + 0.12 * c.h), d = Math.abs(c.c - 480) / 150; if (k <= 0 || k >= 1 || d > 1) continue; put(c, 34 * (1 - d * d) * (0.6 + 0.8 * c.h) * 4 * k * (1 - k), (0.5 - k) * 12); } }          // (its tusks come up through the floor)
  for (const c of CMM_CELLS) { const e = H.get(c); if (e) cmmBlock(q, bg, c, e.h, e.tl, dim); }
}
// how far the floor's up under somebody at x
function cmmRide(S, x, T) {
  const M = S.mem, p = M.p; let h = 0; for (let i = 0; i < 4; i++) { const f = M.feet[i], d = Math.abs(x - f.x), k = (T - p[i] - d / ((M.mid - f.x) / 0.3)) / 0.24; if (k > 0 && k < 1) h = Math.max(h, (3 + i) * 4 * k * (1 - k)); } const k = (T - p[5] - Math.max(0, Math.abs(x - S.mem.sl.x) - 200) / 1000) / 0.36; if (k > 0 && k < 1) h = Math.max(h, 11 * 4 * k * (1 - k)); return h;
}
// the piece it throws, cut out of the floor it lies in, with its broken front under it
function cmmCut(S) {
  const P = cmmP(), c = document.createElement('canvas'); c.width = 360; c.height = 176; const g = c.getContext('2d'), bg = Stage.bg, rough = x => 1 + 0.12 * (hash2(Math.floor(x / 9), 1, 41) - 0.5) + 0.07 * (hash2(Math.floor(x / 3), 2, 41) - 0.5); g.imageSmoothingEnabled = false; if (!bg) return c;
  for (let x = -S.mem.sl.rx; x < S.mem.sl.rx; x++) { const e = Math.sqrt(1 - (x / S.mem.sl.rx) ** 2), a = Math.round(S.mem.sl.ry * e * rough(x + 400)), b = Math.round(S.mem.sl.ry * e * rough(x)); g.drawImage(P.rim, 180 + x, 0, 1, 86, 180 + x, 56 + b - 7, 1, 86); g.drawImage(bg, S.mem.sl.x + x + 8, S.mem.sl.y - a + 8, 1, a + b, 180 + x, 56 - a, 1, a + b); g.fillStyle = 'rgba(8,12,22,0.36)'; g.fillRect(180 + x, 56 - a, 1, a + b); g.fillStyle = 'rgba(214,226,240,0.55)'; g.fillRect(180 + x, 56 + b - 1, 1, 1); g.fillStyle = 'rgba(5,7,12,0.6)'; g.fillRect(180 + x, 56 - a, 1, 1); } return c;
}
// f: 0 the way it lay .. 1 upside down, turning towards us. tilt: along the picture
function cmmSlab(q, S, x, y, f = 0, tilt = 0) { const c = Math.cos(f * Math.PI), P = cmmP(); q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); if (tilt) q.rotate(Math.round(tilt * 30) / 30); if (c > 0) { q.scale(1, Math.max(0.3, c)); q.drawImage(S.mem.slab, -180, -56); } else { q.scale(S.mem.sl.rx / 172, Math.max(0.34, -c)); q.drawImage(P.clod, -200, -100); } q.restore(); }
// what the stamp drives up out of the ground all round it: [x, y, lean, which, how late]. They stand a moment, and then they go down with the dust
const CMM_UP = [[-206, 268, -0.56, 2, 0.05], [-142, 254, -0.36, 1, 0.025], [-74, 246, -0.16, 0, 0.01], [8, 243, 0.02, 1, 0], [84, 247, 0.18, 0, 0.01], [148, 255, 0.38, 3, 0.03], [206, 268, 0.58, 2, 0.05]], CMM_UPF = [[-226, 322, -0.7, 3, 0.03], [214, 326, 0.72, 3, 0.04]];
function cmmCrown(q, T, S, L) { const E = S.mem.p[5], P = cmmP(); for (const [x, y, a, i, d] of L) { const s = T - E - d; if (s < 0 || s > 1.5) continue; const c = P.spikes[i], h = c.height, k = AR_EASE.over(clamp(s / 0.1, 0, 1)) * (1 - AR_EASE.in2(clamp((s - 0.86 - d * 3) / 0.46, 0, 1))); if (k <= 0.02) continue; q.save(); q.imageSmoothingEnabled = false; q.beginPath(); q.rect(-8, -8, AW + 16, y + 10); q.clip(); q.translate(Math.round(S.mem.sl.x + x * S.mem.sl.rx / 218), y); q.rotate(a); q.drawImage(c, -(c.width >> 1), Math.round(-(h - 12) + h * (1 - k))); q.restore(); } }
// its pieces, flying. [when, x, y, vx, vy, which, turns]
function cmmRocks(q, T, L) { const P = cmmP(); for (const [t0, x, y, vx, vy, i, w, fl] of L) { const s = T - t0; if (s < 0 || s > 2) continue; const Y = y + vy * s + 460 * s * s, X = x + vx * s; if (Y > (fl || 1e9) || Y < -60) continue; const c = P.rocks[i], a = Math.round(w * s * 8) / 8 * Math.PI / 2; q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(X), Math.round(Y)); q.rotate(a); q.drawImage(c, -c.width / 2 | 0, -c.height / 2 | 0); q.restore(); } }
// ---------------------------------------------------------------- the mist it lives in
let CMM_VEIL = null; function cmmVeil() { if (CMM_VEIL) return CMM_VEIL; const c = document.createElement('canvas'); c.width = AW + 16; c.height = 240; const g = c.getContext('2d'), R = ['#0a0f1a', '#0d1420', '#111b29', '#162232', '#1c2b3d']; for (let y = 0; y < 240; y++) for (let x = 0; x < c.width; x++) { const Y = y - 8, k = Y < 188 ? 1 : 1 - (Y - 188) / 40, b = bayer(x, y); if (b > k) continue; g.fillStyle = R[clamp(Math.floor(clamp(Y / 200, 0, 1) * 4.4 + b - 0.4 + 0.5 * Math.sin(x / 70 + y / 30)), 0, 4)]; g.fillRect(x, y, 1, 1); } return CMM_VEIL = c; }
// ONE MORE, when every tap was clean (HERO_FIN.callMammoth, js/herofin.js). It has already looked back out of the mist at him: it hooks its tusks under all of them and throws them up. CMM_X: how much later it goes for it
const CMM_X = 1.62, CMM_HOOK = 2.1, cmmEnd = (S, T) => { const e = S.mem.p[5] + 1.55; return S.mem.more && T > e ? Math.max(e, T - CMM_X) : T; };
function cmmMore(S) {
  const M = S.mem, E = M.p[5], c = E + 1.55, H = E + CMM_HOOK, T = CMM_TR, late = (L, X) => L.filter(e => e[0] < c).concat(X, L.filter(e => e[0] >= c).map(e => [e[0] + CMM_X, ...e.slice(1)])), more = (k, X) => { S[k] = S[k].map(e => (e[0] >= c ? [e[0] + CMM_X, ...e.slice(1)] : e)).concat(X); }; M.more = true; S.len += CMM_X;
  const last = M.head.filter(e => e[0] < c), end = M.head.filter(e => e[0] >= c), at = last[last.length - 1][1], H1 = cmmList([[c, at], [E + 1.86, { x: 14, y: 92, a: 0.5, tr: T.low, sway: 0, look: 4 }, 'io'], [H - 0.07, { x: 2, y: 88, a: 0.55 }], [H, { x: 104, y: 98, a: 0.4 }, 'in'], [H + 0.13, { x: 168, y: 78, a: -0.32, tr: T.up }, 'out'], [H + 0.56, { x: 176, y: 72, a: -0.38 }], [H + 0.98, { x: 70, y: 102, a: 0.16, tr: T.hang, sway: 1, look: 2 }, 'io']]); M.head = last.concat(H1, end.map(e => [e[0] + CMM_X, e[1], e[2]]));
  S.cam = late(S.cam.filter(e => e[0] < c || e[0] > E + 2.2), [[c, 240, 193, 1.28], [E + 1.92, 326, 192, 1.12], [H - 0.05, 336, 196, 1.2], [H + 0.1, 356, 160, 1.04], [H + 0.7, 340, 172, 1.02], [H + 1.1, 320, 180, 1.02]]); S.cam[S.cam.length - 1] = [S.len, 320, 180, 1]; S.dark = late(S.dark, []);
  more('snd', [[E + 1.6, 'mmHeave', { L: 0.44, g: 0.9 }], [H - 0.16, 'mmWhoom', { L: 0.26, g: 1.3 }], [H, 'mmHead'], [H, 'mmTusk', { k: 0.8, g: 1.4 }], [H + 0.01, 'mmStomp', { g: 1, k: 1.1 }], [H + 0.02, 'muCrack', { L: 0.5, g: 0.9 }], [H + 0.1, 'mmCall', { g: 0.8, k: 1.1 }], [H + 0.8, 'mmClack', { g: 0.8 }]]); more('shakes', [[H, 14, 0.6]]); more('lights', [[H, 470, 240, 220, [255, 224, 176], 0.45, 0.35]]); more('stops', [[H, 0.16]]); more('neg', [[H, 0.03]]);
  for (let k = 0; k < 14; k++) { const Q = j => hash2(k, j, 64); M.rocks.push([H + 0.01, 388 + 190 * Q(1), 318, 30 + 170 * (Q(2) - 0.3), -300 - 330 * Q(3), k % 4, 2 + 4 * Q(4), 340]); } cmmPlan(S);
}
// where its tusks have just been
const CMM_SMEAR = ['#3a3440', '#6a5c60', '#a08c80', '#d8c4a4', '#fff0d0'];
function cmmSmear(q, T, S) {
  const H = S.mem.p[5] + CMM_HOOK, d = T - H; if (!S.mem.more || d < -0.05 || d > 0.34) return; const at = t => { const o = cmmAt(S.mem.head, t); return [[250, 164], [328, 178], [394, 136], [414, 70], [400, 28]].map(p => { const [x, y] = MMC.turn(p, o.a); return [o.x + x, o.y + y]; }); }, n = 26, w = 0.15, t1 = Math.min(T, H + 0.13), gone = clamp((T - H - 0.1) / 0.24, 0, 1);
  for (let i = 0; i < n; i++) { const u = i / (n - 1); if (u < gone) continue; const A = at(t1 - w * (1 - u)), B = at(t1 - w * (1 - (i + 1) / (n - 1))), k = Math.min(4, Math.floor((u - gone) / (1 - gone) * 5)); for (let j = 1; j < 4; j++) { const f = (j + 1) / 5; if (f < 1 - (u - gone) * 1.4) continue; q.fillStyle = CMM_SMEAR[Math.max(0, k - (4 - j > 1 ? 1 : 0))]; q.beginPath(); q.moveTo(A[j][0], A[j][1]); q.lineTo(A[j + 1][0], A[j + 1][1]); q.lineTo(B[j + 1][0], B[j + 1][1]); q.lineTo(B[j][0], B[j][1]); q.fill(); } }
}
const cmmMist = (S, T) => { const E = S.mem.p[5]; T = cmmEnd(S, T); return smooth(clamp((T - 0.5) / 1.3, 0, 1)) * (1 - smooth(clamp((T - E - 1.86) / 0.5, 0, 1))); };
function cmmBank(q, S, T, i, x, y, a = 1) { const P = cmmP(), E = S.mem.p[5], o = clamp((cmmEnd(S, T) - E - 1.7) / 0.7, 0, 1), m = cmmMist(S, T) * a; if (m <= 0) return; q.save(); q.globalAlpha *= m; q.drawImage(P.bank[i], Math.round(x + 420 * o * o), Math.round(y)); q.restore(); }
// (all of it a little darker than in its own fight: it comes and goes, and it mustn't blind anybody)
const CMM_TINT = new Map(), cmmTint = (c, k = '#a4b6d4') => { let L = CMM_TINT.get(c); if (!L) CMM_TINT.set(c, L = {}); if (!L[k]) { const p = L[k] = document.createElement('canvas'); p.width = c.width; p.height = c.height; const g = p.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = k; g.fillRect(0, 0, p.width, p.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(c, 0, 0); } return L[k]; };
// ---------------------------------------------------------------- up in the sun: the clouds rush down past it, it turns over, slowly, and it all falls back through them
function cmmSky(q, T, S) {
  const U = ArCallKit.parts('arroadup'), P = cmmP(), p4 = S.mem.p[4], E = S.mem.p[5]; if (!U || !U.sky) return; const a = clamp((T - p4 - 0.1) / 0.46, 0, 1), b = clamp((T - E + 0.98) / 0.42, 0, 1); if (a <= 0 || b >= 1) return;
  const y = Math.round(b > 0 ? lerp(AH + 60, -520, b) : lerp(-470, AH + 60, a)), Ta = p4 + 1.35, Tf = p4 + 2.2, f = Math.max(0, T - Tf), rise = Math.pow(clamp((Ta - T) / 0.95, 0, 1), 2.2);
  q.save(); q.imageSmoothingEnabled = false; q.beginPath(); q.rect(-8, -8, AW + 16, y + 218); q.clip(); q.drawImage(cmmTint(U.sky), -8, -8); const dn = Math.round(105 * rise - 140 * f * f); q.drawImage(cmmTint(U.far), 0, Math.round(40 - dn * 0.4));
  // it's still standing down there, as big as a hill, looking up
  q.save(); q.translate(170, Math.round(136 - dn * 0.6)); q.scale(-1, 1); q.drawImage(P.whole, -94, -8); q.restore(); q.drawImage(cmmTint(U.near), 0, Math.round(26 - dn * 0.8));
  // the piece of ground: it goes on up past them and turns over as it does
  const u = (T - Ta) / 0.95, k = smooth(clamp((T - Ta + 0.62) / 1.3, 0, 1)), g = Math.max(0, f - 0.05), sy = lerp(262, 92, k) + (u < 0 ? 330 * Math.pow(-u, 2.6) : 0) + 1000 * g * g; cmmSlab(q, S, 384 + 8 * Math.sin(T), sy, 0.06 + 0.94 * smooth(clamp((T - Ta + 0.8) / 1.6, 0, 1)), 0.1 * Math.sin(T * 1.3));
  cmmRocks(q, T, S.mem.bits.map(([d, x, y0, vx, vy, i, w]) => { const s = T - Ta; return [T, x + vx * s, y0 + vy * s + (u < 0 ? 330 * Math.pow(-u, 2.4) : 0) + 1000 * f * f, 0, 0, i, 0]; }));
  S.J.each((i, L) => { const v = L.v; if (L.own || !v.st || v.alpha <= 0) return; sprDraw(q, v.st, v.x, v.y + v.lift, { flip: v.flip, alpha: v.alpha, shade: 0.1, rimL: 0.55, rimR: 0, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv }); });
  // wisps going past close by
  for (const [x, y0, i, v] of [[40, 120, 0, 1.5], [430, 330, 1, 2.1], [250, 520, 2, 1.8]]) { const Y = Math.round(y0 - 200 + (T - Ta) * 60 * v - 460 * rise * v * -1 * 0.6 - 700 * f * f * v); if (Y > -110 && Y < AH + 20) q.drawImage(cmmTint(U.puffs[i]), x, Y); }
  q.restore(); if ((a > 0 && a < 1) || b > 0) { q.drawImage(cmmTint(U.bank), 0, 0, 656, 396, -8, y, 656, 396); for (let k = 0; k < 11; k++) q.drawImage(cmmTint(U.puffs[k % 3], k < 6 ? '#8497ba' : '#5a6a8c'), -70 + (k < 6 ? k * 124 : (k - 6) * 132 + 34), y + (k < 6 ? 322 + 14 * (k % 2) : 372 + 12 * (k % 2))); for (const [x, h] of [[-60, 372], [-90, 430]]) q.drawImage(P.bank[1], x, y + h); }
}
// ---------------------------------------------------------------- the animal, wherever it is by now
function cmmBody(q, T, S) {
  const M = S.mem, p = M.p, E = p[5]; const veil = T < E ? smooth(clamp((p[0] - 0.3 - T) / 0.5, 0, 1)) : smooth(clamp((T - E - 0.62) / 0.42, 0, 1)); if (T > p[4] + 0.6 && T < E + 0.7) return; if (T < 1.9 || cmmEnd(S, T) > E + 2.14) return cmmBank(q, S, T, 1, -90 - 8 * T, 96, veil); const o = cmmAt(M.head, T), walk = T > p[0] - 0.95 && T < p[4] + 0.6; let bob = 0; for (let i = 0; i < 4; i++) { const s = T - p[i]; if (s > 0 && s < 1) bob += 9 * Math.exp(-s * 6) * Math.cos(s * 9); }
  const h = Object.assign({}, o, { y: o.y + bob + 1.6 * Math.sin(T * 1.7) }), sx = h.x - 60, cl = T > p[4] - 1.3 && T < p[4] + 0.09 ? 300 - cmmLift(S, T) : walk ? 1e9 : lerp(236, 330, 1 - veil);
  if (walk) { const f = cmmFoot(M.far, T); cmmLeg(q, f.x, 231 + (f.up > 0 ? 0 : 0), f.up, true, clamp((sx + 34 - f.x) / 330, -0.2, 0.2)); }
  q.save(); if (cl < AH) { q.beginPath(); q.rect(-8, -8, AW + 16, cl + 8); q.clip(); } cmmHead(q, h, T); q.restore();
  if (walk) q.drawImage(cmmP().belly, Math.round(sx + 84 - 810), Math.round(h.y - 14)); if (veil > 0) cmmBank(q, S, T, 1, -90 - 8 * T, 96, veil);
}
// the piece of ground, as long as you can see it from down here
function cmmPiece(q, T, S) { const s = T - S.mem.p[4]; if (s < -1.15 || s > 0.4) return; const y = S.mem.sl.y - cmmLift(S, T); if (y > -90) cmmSlab(q, S, S.mem.sl.x + (s > 0 ? 40 * s : 0), y, s > 0 ? 0.1 * s : 0, s > 0 ? -0.5 * s : 0); }
// both its front feet, coming down on all of it
function cmmStamp(q, T, S) {
  const E = S.mem.p[5], s = T - E; if (s < -0.72 || s > 1.05) return; const hi = 2.3, up = s < -0.17 ? hi : s < 0 ? hi * (1 - Math.pow((s + 0.17) / 0.17, 2)) : s < 0.5 ? 0 : hi * 1.1 * AR_EASE.in2(clamp((s - 0.5) / 0.42, 0, 1)), in0 = smooth(clamp((s + 0.72) / 0.2, 0, 1)), sink = s > 0 ? 9 : 0, dx = s > 0.5 ? -70 * AR_EASE.in2((s - 0.5) / 0.5) : 0, tr = s > -0.5 && s < -0.17 ? Math.sin(T * 60) * 1.2 : 0;
  // the ground, upside down on top of them
  if (s < 0.02) { const w = clamp((s + 0.56) / 0.515, 0, 1); if (s > -0.56) cmmSlab(q, S, S.mem.sl.x, 258 - 620 * (1 - w * w), 1, 0.05 * (1 - w)); }
  if (in0 <= 0) return; const y0 = -70 * (1 - in0); cmmLeg(q, S.mem.sl.x - 50 + dx, 300 + sink + y0, up + tr * 0.02, true, 0.02); q.drawImage(cmmP().belly, S.mem.sl.x - 692 + Math.round(dx), Math.round(-96 - 26 * Math.min(2, up) + y0)); cmmLeg(q, S.mem.sl.x + 50 + dx, 326 + sink + y0, up, false, -0.03);
}
// ---------------------------------------------------------------- when he hits a key
function cmmPress(S, i, ok) {
  const h = S.hero, t = View.F.t, x = Math.round(h.x + 26), y = Math.round(h.y + 2); if (!ok) return Sfx.play('hitMiss'); Sfx.play('mmTusk', 0, { k: [1.5, 1.6, 1.7, 1.8, 2.1, 1.3][i], g: ok < 1 ? 0.5 : 0.8 });
  a6Toss(x, y, t, ok < 1 ? 8 : 15, SFK_GOLD, { a: i === 4 ? -70 : -90, fan: i === 4 ? 60 : 130, sp: i === 4 ? 300 : 210, g: 560, w: 8, life: 0.5, hot: 4.8, len: 7, seed: 30 + i }); View.lights.push({ x, y: y - 8, r: 58, col: [255, 214, 140], a: ok < 1 ? 0.4 : 0.6, t0: t, life: 0.24 });
}
const CMM_DST = ['#1c1c24', '#33333d', '#4e4c54', '#706c6c', '#9a9488'], SFK_GOLD = ['#5a2a10', '#c06a20', '#ffb040', '#ffe6a0', '#ffffff'];
ArCallKit.add('callMammoth', {
  who: 'hero', need: ['arcmammoth', 'arroadup'], exit: 1.9, bars: 0.7, count: 'TAP',
  start(S) {
    const M = S.mem, p = M.p = CMM_BL.map(i => S.L[i]), E = p[5], T = CMM_TR; M.hit = []; M.sl = cmmWhere(S); M.slab = cmmCut(S); M.mid = clamp(S.J.mid(0)[0], 430, 490);
    const lx = Math.min(...S.F.living('hero').map(u => u.x)), n0 = lx - 196, n1 = lx - 104; M.feet = [{ x: n0, y: 337 }, { x: 190, y: 231 }, { x: n1, y: 337 }, { x: 384, y: 231 }];
    M.near = [[p[0] - 0.56, p[0], n0 - 170, n0, 1.05], [p[2] - 0.6, p[2], n0, n1, 1.3]]; M.far = [[p[1] - 0.52, p[1], -110, 190, 0.9], [p[3] - 0.55, p[3], 190, 384, 0.95], [p[3] + 0.4, p[4] - 1.24, 384, 236, 0.7]];
    M.head = cmmList([[0, { x: -190, y: 104, a: 0.2, eye: 0, look: 2, tr: T.hang, sway: 1 }], [1.95, {}], [2.78, { x: 56 }, 'out'], [2.9, {}], [3.06, { eye: 1 }], [p[0] - 0.95, { y: 109, look: 3 }], [p[0] - 0.12, { x: 50, y: -62, a: 0.06 }], [p[1], { x: 120 }], [p[2], { x: 205 }], [p[3], { x: 268, y: -58 }], [p[3] + 0.38, { x: 250, y: -76, a: -0.12 }, 'out'], [p[4] - 1.15, { x: 205, y: 108, a: 0.34, tr: T.low, sway: 0 }, 'in'], [p[4] - 0.6, { y: 111, a: 0.355 }], [p[4] - 0.14, { y: 117, a: 0.4, eye: 0.7 }], [p[4] + 0.13, { x: 226, y: 34, a: -0.6, tr: T.up, eye: 1 }, 'snap'], [p[4] + 0.62, { y: -10 }],
      [E + 0.7, { x: -190, y: 26, a: 0.1, tr: T.hang, sway: 1, look: 2 }], [E + 1.16, { x: 54, y: 104, a: 0.2 }, 'out'], [E + 1.22, {}], [E + 1.31, { eye: 0 }], [E + 1.42, { eye: 1 }], [E + 1.62, { a: 0.12 }, 'out'], [E + 2.04, { x: -500, eye: 0.6 }, 'in2']]);
    const R = M.rocks = []; for (let k = 0; k < 9; k++) { const H = j => hash2(k, j, 61); R.push([p[4] + 0.01, M.sl.x + 1.7 * M.sl.rx * (H(1) - 0.5), 316, (H(2) - 0.5) * 130, -330 - 330 * H(3), k % 4, 2 + 3 * H(4), 1e9]); } for (let k = 0; k < 16; k++) { const H = j => hash2(k, j, 62), d = k % 4 ? 1 : -1; R.push([E + 0.01, M.sl.x + d * (20 + (M.sl.rx - 50) * H(1)), 316, d * (d > 0 ? 40 + 230 * H(2) : 20 + 60 * H(2)), -200 - 330 * H(3), d > 0 ? k % 4 : 2 + (k >> 2) % 2, 2 + 4 * H(4), 340]); }
    // every big picture is drawn once, tiny, while the title's up: the first time costs the most
    { const P = cmmP(), U = ArCallKit.parts('arroadup'); M.warm = [cmmVeil, ...[...P.heads, ...P.legs, P.belly, P.back, P.hole, P.clod, ...P.bank, ...P.spikes, ...P.rocks, P.whole].map(c => () => c), ...[U.sky, U.far, U.near, U.bank].map(c => () => cmmTint(c)), ...U.puffs.slice(0, 3).flatMap(c => [() => cmmTint(c, '#8497ba'), () => cmmTint(c, '#5a6a8c')])]; }
    M.bits = Array.from({ length: 8 }, (_, k) => { const H = j => hash2(k, j, 63); return [0, 250 + 280 * H(1), 110 + 190 * H(2), (H(3) - 0.5) * 30, (H(4) - 0.6) * 40, 1 + k % 3, 0]; });
  },
  foes(S) { cmmPlan(S); },
  tick(S, T) { const M = S.mem; if (S.a.fin && !M.more) cmmMore(S); CMM_BL.forEach((b, i) => { const B = S.a.blows[b]; if (M.hit[i] != null || (B.pressT === null && !B.grade)) return; const g = B.grade || fightGrade(S.F, B.pressT - B.L); M.hit[i] = g === 'clean' ? 1 : g === 'good' ? 0.8 : 0; cmmPress(S, i, M.hit[i]); });
    // dust out from under a foot, low along the floor
    const p = M.p, E = p[5], sk = (k, at, x, y, R) => { if (T >= at && !S.done.has('d' + k)) { S.done.add('d' + k); if (T < at + 0.3) Fx.kind('gaSkirt', { x, y: y + 3, R, seed: 5 + k, T: CMM_DST, dir: 0, t0: S.t0 + at, life: 0.9 }); } }; M.feet.forEach((f, i) => sk(i, p[i], f.x, f.y, 84 + 6 * i)); const c = M.sl; sk(4, p[4] - 1.15, 356, 304, 52); sk(5, p[4], c.x - c.rx * 0.7, 326, 70); sk(6, p[4], c.x + c.rx * 0.7, 326, 70); sk(7, E, c.x - c.rx * 0.9, 338, 74); sk(8, E, c.x + c.rx * 0.95, 338, 90); sk(9, E + 0.94, c.x, 332, 120); if (M.more) { sk(10, E + CMM_HOOK, 420, 334, 90); sk(11, E + CMM_HOOK + 0.05, 520, 334, 90); }
  },
  land(S, e) { cmmPlan(S); const k = CMM_BL.indexOf(e.blow.i - 1), t = View.F.t; if (k >= 0 && k < 4 && e.blow.def.input === 'auto' && cmmGot(S, k)) { const L = S.J.L.find(q => q.u === e.target); if (L) a6Toss(L.u.x, L.u.y + 4, t, 8 + 3 * k, MM_ROCK, { a: -90, fan: 80, sp: 190 + 30 * k, g: 560, w: 30, floor: L.u.y + 9, life: 0.7, hot: 3.6, seed: 70 + k }); } },
  pos(v, T, S) { const h = Math.round(cmmRide(S, v.u.x, T)); return h > 0 ? { x: Math.round(v.u.x), y: Math.round(v.u.y), up: h, flip: null } : null; },
  cam(S) { const h = S.hero, p = S.mem.p, E = p[5]; return [[0, 320, 180, 1], [0.46, h.x + 24, h.y - 34, 1.85], [1.75, h.x + 14, h.y - 44, 1.7], [2.55, 250, 194, 1.2], [p[0] - 1.0, 240, 193, 1.26], [p[0] - 0.2, 320, 180, 1], [p[2] - 0.5, 320, 180, 1], [p[2], 330, 184, 1.05], [p[3], 344, 184, 1.07], [p[3] + 0.4, 330, 180, 1], [p[4] - 1.1, 404, 194, 1.2], [p[4] - 0.08, 418, 204, 1.34], [p[4] + 0.1, 380, 160, 1.04], [p[4] + 0.34, 320, 180, 1], [p[4] + 0.9, 330, 180, 1.04], [p[4] + 2.1, 362, 176, 1.16], [E - 0.66, 330, 180, 1], [E - 0.18, 392, 192, 1.12], [E + 0.03, 330, 180, 1], [E + 0.6, 330, 180, 1.03], [E + 1.2, 246, 194, 1.24], [E + 1.8, 240, 193, 1.28], [S.len, 320, 180, 1]]; },
  dark(S) { const E = S.mem.p[5]; return [[0, 0], [0.5, 0.3], [1.7, 0.6], [E + 1.84, 0.6], [E + 2.34, 0]]; },
  lit(T, x, S) { const E = S.mem.p[5], on = smooth(clamp((T - 0.4) / 1, 0, 1)) * (1 - smooth(clamp((cmmEnd(S, T) - E - 1.84) / 0.5, 0, 1))); return on > 0 ? { shade: 0.36 * on, rimL: 0.08, rimR: 0.36 * on } : null; },
  back(q, T, S) { const m = cmmMist(S, T); if (m <= 0) return; const E = S.mem.p[5], x = Math.round(lerp(-AW - 20, 0, smooth(clamp((T - 0.4) / 1.2, 0, 1)))); q.save(); q.globalAlpha *= m; q.drawImage(cmmVeil(), -8, -8); q.restore(); cmmBank(q, S, T, 0, x - 60 - 5 * T, 24); if (x < -4) return; void E; },
  floor(q, T, S) { const p = S.mem.p, E = p[5], P = cmmP(); q.save(); q.imageSmoothingEnabled = false; if (T > p[4] - 0.02 && T < E) q.drawImage(P.hole, S.mem.sl.x - Math.round(1.16 * S.mem.sl.rx), S.mem.sl.y - 62, Math.round(2.32 * S.mem.sl.rx), 122); else if (T >= E && cmmEnd(S, T) < E + 2.3) { q.globalAlpha *= 1 - smooth(clamp((cmmEnd(S, T) - E - 1.84) / 0.42, 0, 1)); q.drawImage(P.hole, S.mem.sl.x - Math.round(1.34 * S.mem.sl.rx), S.mem.sl.y - 64, Math.round(2.68 * S.mem.sl.rx), 134); } q.restore(); cmmWaves(q, T, S); if (T > E - 0.6 && T < E) { const k = clamp((T - E + 0.6) / 0.6, 0, 1); mmShade(q, S.mem.sl.x, S.mem.sl.y + 6, 60 + 130 * k, 18 + 34 * k, 0.6 * k); } for (const [M, y] of [[S.mem.near, 338], [S.mem.far, 232]]) { if (T < p[0] - 0.5 || T > p[4] + 0.5) break; const f = cmmFoot(M, T); mmShade(q, f.x, y, 66 - 14 * f.up, 11 - 3 * f.up, 0.55 - 0.2 * f.up); } },
  mid: [
    { y: () => 235, draw(q, T, S) { if (T < S.mem.p[4] + 0.03) cmmPiece(q, T, S); } },
    { y: () => 236, draw: cmmBody },
    { y: () => 237, draw(q, T, S) { cmmCrown(q, T, S, CMM_UP); if (T >= S.mem.p[4] + 0.03) cmmPiece(q, T, S); } },
    { y: () => 338, draw(q, T, S) { const p = S.mem.p; if (T < p[0] - 0.6 || T > p[4] + 0.6) return; const f = cmmFoot(S.mem.near, T), o = cmmAt(S.mem.head, T); cmmLeg(q, f.x, 337, f.up, false, clamp((o.x - 60 - f.x) / 330, -0.14, 0.14)); } },
    { y: () => 341, draw: cmmStamp },
  ],
  front(q, T, S) { cmmCrown(q, T, S, CMM_UPF); cmmRocks(q, T, S.mem.rocks); cmmSmear(q, T, S); },
  over(q, T, S) { const w = S.mem.warm; if (w.length && T > 0.05) { const c = w.shift()(); if (c && c.width) { q.save(); q.globalAlpha = 0.01; q.drawImage(c, 0, 0, c.width, c.height, 0, 0, 3, 3); q.restore(); } } cmmSky(q, T, S); },
  snd(S) {
    const p = S.mem.p, E = p[5], L = [[0.3, 'whoosh'], [0.58, 'mmTusk', { k: 1.4, g: 0.9 }], [0.6, 'mmClack', { g: 0.8 }], [0.7, 'muWind', { L: 1.7, g: 0.4 }], [1.3, 'mmStomp', { g: 0.32, k: 1.2 }], [1.95, 'mmStomp', { g: 0.48, k: 1.1 }], [2.0, 'mmHeave', { L: 0.8, g: 0.7 }], [2.7, 'mmBreath', { L: 1 }], [p[0] - 0.95, 'mmHeave', { L: 0.7, g: 0.8 }]];
    for (let i = 0; i < 4; i++) L.push([p[i] - 0.28, 'mmWhoom', { L: 0.28, g: 0.6 }], [p[i], 'mmStomp', { g: 0.94 + 0.08 * i, k: 1.02 - 0.06 * i }], [p[i] + 0.09, s => { const g = cmmGot(s, i); if (g !== 0) [0, 0.07, 0.14].forEach((d, j) => Sfx.play('mmClack', d, { g: 0.55 + 0.1 * j, k: 0.9 + 0.12 * j })); }], [p[i] + CMM.land, s => { if (cmmGot(s, i)) Sfx.play('mmSlap', 0, { g: 0.7 + 0.08 * i, k: 1 - 0.05 * i }); }]);
    L.push([p[3] + 0.34, 'mmHeave', { L: 0.6 }], [p[4] - 1.15, 'mmTusk', { k: 0.7, g: 1.3 }], [p[4] - 1.15, 'mmStomp', { g: 0.7, k: 1.2 }], [p[4] - 1.12, 'muCrack', { L: 0.4, g: 0.8 }], [p[4] - 1.0, 'muLift', { L: 1, g: 0.8 }], [p[4] - 0.74, 'muCrack', { L: 0.26, g: 0.8 }], [p[4] - 0.36, 'muCrack', { L: 0.3 }]);
    L.push([p[4], 'mmStomp', { g: 1, k: 1.25 }], [p[4], 'mmWhoom', { L: 0.5, g: 1.1 }], [p[4] + 0.05, 'mmCall', { g: 0.8, k: 1.06 }], [p[4] + 0.1, 'muWind', { L: 0.9, g: 0.8 }], [p[4] + 2.2, 'muWind', { L: 0.9, g: 0.9, down: true }], [E - 0.56, 'mmHeave', { L: 0.4 }], [E - 0.2, 'mmWhoom', { L: 0.2, g: 1.2 }]);
    L.push([E, 'mmHead'], [E, 'mmStomp', { g: 1.15, k: 0.8 }], [E + 0.02, 'muCrack', { L: 0.7, g: 1 }], [E + 0.12, 'muSlide', { L: 1.5, g: 0.6 }], [E + 1.0, 'mmBreath', { L: 0.7, g: 0.8 }], [E + 1.62, 'mmBreath', { L: 0.8, g: 1.5 }], [E + 1.66, 'muWind', { L: 0.8, g: 0.6 }], [0.3, () => { if (typeof sfkHush === 'function') { sfkHush(S.F, S.t0 + p[4] + 0.5, S.t0 + p[4] + 2.2, 0.12); } }]); return L;
  },
  shakes(S) { const p = S.mem.p, E = p[5]; return [[0.6, 2.4, 0.16], [1.3, 1.4, 0.3], [1.95, 2.2, 0.32], ...[0, 1, 2, 3].map(i => [p[i], 5.4 + 1.1 * i, 0.32]), [p[4] - 1.15, 4.4, 0.24], [p[4] - 0.74, 3, 0.2], [p[4] - 0.36, 3.8, 0.24], [p[4], 9, 0.4], [E, 16, 0.8]]; },
  lights(S) { const E = S.mem.p[5]; return [[E, S.mem.sl.x, 290, 250, [255, 224, 176], 0.5, 0.4]]; },
  stops(S) { const p = S.mem.p; return [[p[2], 0.04], [p[3], 0.05], [p[4], 0.07], [p[5], 0.14]]; },
  neg(S) { const p = S.mem.p; return [[p[4], 0.03], [p[5], 0.04]]; },
});
