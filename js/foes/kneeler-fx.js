'use strict';
// THE KNEELING ONE (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its effects and sounds. Names of its own start with knl.
//
//   knlMirAt, knlMirDraw   the one in the water: which of its pictures it's in, and putting it there, a line at a time
//   knlCut, knlCutDraw     a place the sea's been cut open: black at the bottom, green down the far wall, white along both edges, boards where it goes through the boat, and foam standing up along it.
//                          It's painted beforehand, in pieces (knlWork: 3 ms a frame at most), while nothing's happening. Then it only has to be shown
//   knlGlass               the sea with nothing moving on it
//   knlFiveFx              FIVE
const KNL_W5 = ['#1c4c5c', '#4c94a0', '#98d4d0', '#dcf8f0', '#ffffff'], KNL_L5 = ['#1c3c5c', '#4c90a8', '#a0dcd8', '#e8fff8', '#ffffff'], KNL_WL = ['#02060c', '#04141c', '#082c34', '#105450', '#2c8c78', '#84d0a8', '#e8fff0', '#ffffff'].map(PK), KNL_BD = ['#0c0810', '#24161a', '#4c3028', '#7c5440', '#b08460'].map(PK);
const knlCalm = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced', knlR = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }, knlEdge = y => (typeof FLEET !== 'undefined' && /^fleet/.test(String(Stage.field)) && y > FLEET.base ? FLEET.edge(y) + 6 : -999), knlHz = () => (typeof FLEET !== 'undefined' && /^fleet/.test(String(Stage.field)) ? FLEET.hz : /^six/.test(String(Stage.field)) && typeof SIXO !== 'undefined' ? SIXO.hz : 150);
// ---------------------------------------------------------------- painting, a bit at a time
const KNL_Q = { L: [], F: null };
function knlWork(all) { if (!KNL_MIR.q) KNL_MIR.q = knlQueue(); const t0 = performance.now(), Q = [KNL_Q.L, KNL_MIR.q]; for (const L of Q) while (L.length && (all || performance.now() - t0 < 3)) L.shift()(); }
const knlNow = J => { for (const f of J.q) if (!f.done) { f(); } };          // (wanted before it's ready: finished there and then)
const knlJob = (J, f) => { const g = () => { if (g.done) return; g.done = true; f(); }; J.q.push(g); KNL_Q.L.push(g); };

// ---------------------------------------------------------------- where the sea's been cut open
// A: where it starts, near her. B: where it goes to, off the edge of the picture. w: how wide it is by then. o.n how many lumps of foam, o.h how high, o.sd
const KNL_KS = [0.26, 0.62, 1.14, 1];
function knlCut(A, B, w, o = {}) {
  const J = { A, B, w, o, q: [], W: [], S: [], x0: 0, y0: 0 }, sd = o.sd || 1, x0 = Math.max(-14, Math.min(A[0], B[0])), x1 = Math.max(A[0], B[0]), y0 = Math.floor(Math.min(A[1], B[1]) - w * 0.7 - 6), y1 = Math.ceil(Math.max(A[1], B[1]) + w * 0.7 + 6), bw = Math.ceil(x1 - x0) + 2, bh = Math.min(400, y1 - y0); J.x0 = Math.floor(x0); J.y0 = y0; J.mid = x => { const s = clamp((x - A[0]) / (B[0] - A[0]), 0, 1); return [lerp(A[1], B[1], s), s]; }; J.wd = s => w * Math.pow(s, 0.8) + 0.6;
  KNL_KS.forEach((K, n) => knlJob(J, () => {
    const c = document.createElement('canvas'); c.width = bw; c.height = bh; const g = c.getContext('2d'), im = g.createImageData(bw, bh), P = new Uint32Array(im.data.buffer);
    for (let i = 0; i < bw; i++) {
      const x = J.x0 + i, [m, s] = J.mid(x); if (s <= 0 || s >= 1) continue; const W0 = J.wd(s) * K, wet = x > knlEdge(m), jg = (wet ? 0.16 : 0.22) * (flbNoise(x / (wet ? 7 : 5), sd, 95) - 0.5) + (wet ? 0 : 0.1 * (hash2(x >> 1, sd, 95) - 0.5)), top = m - W0 * (0.5 - jg), W = W0, st = hash2(x / 1.6 | 0, sd, 97), bd = wet ? 0 : 2 + 5 * K * s + 2.4 * hash2(x >> 1, sd, 98);
      for (let j = 0; j < W; j++) { const y = Math.round(top + j) - y0; if (y < 0 || y >= bh) continue; const t = (j + 0.5) / W, X = x, Y = y + y0; let v; if (j < 1.2) v = PK('#ffffff'); else if (j > W - 1.3) v = PK(hash2(x >> 2, sd, 96) > 0.3 ? '#dcfff0' : '#60b0a0'); else if (!wet && j < bd) v = KNL_BD[clamp(Math.floor(3.9 - 3.4 * j / bd + (Math.floor(X / 11) % 2 ? 0.4 : 0) + bayer(X, Y) * 0.9), 0, 4)]; else { const wl = clamp(1 - (t - (wet ? 0 : bd / W)) * (1.45 + 0.7 * st), 0, 1); v = KNL_WL[clamp(Math.floor((wl > 0 ? 0.6 + 5 * Math.pow(wl, 0.9) + 1.5 * (st - 0.5) : 0.2) + bayer(X, Y) * 0.98), 0, 7)]; } P[y * bw + i] = v; }
    }
    g.putImageData(im, 0, 0); J.W[n] = c;
  }));
  // the foam: getting up (0 1 2), and standing there (3 4 5). Each lump of it keeps its shape, only how high it is changes
  const N = o.n || 14, H = o.h || 1, top = 74, fh = bh + top; for (let f = 0; f < (o.stay === false ? 3 : 6); f++) knlJob(J, () => {
    const c = document.createElement('canvas'); c.width = bw; c.height = fh; const g = c.getContext('2d'); g.translate(-J.x0, -(y0 - top)); const up = [0.8, 1.5, 1.26, 0.9, 0.9, 0.9][f], gone = [0.1, 0.16, 0.28, 0.36, 0.36, 0.36][f];
    for (let i = 1; i < N; i++) { const k = i / N + 0.05 * (hash2(i, sd, 98) - 0.5), x = lerp(A[0], B[0], k), y = lerp(A[1], B[1], k) - J.wd(k) * 0.5, z = f > 2 ? 1 + 0.16 * Math.sin(i * 2.1 + (f - 3) / 3 * TAU) : 1; if (x < -14) continue; hrSpray(g, [[x, (8 + 15 * k) * (0.8 + 0.3 * H), Math.min(top - 8, (7 + 23 * Math.pow(hash2(i, sd, 99), 1.4)) * (0.35 + 0.8 * k) * H * up * z), -6, gone]], y + 2, KNL_W5, { seed: i * 7 + sd }); }
    J.S[f] = c;
  });
  J.fy = y0 - top; return J;
}
// e: seconds since it opened (below 0: nothing). shut: seconds since it started to shut, or nothing. rn: how much of it has opened, from her end (0-1)
function knlCutDraw(q, J, e, shut, rn = 1) {
  if (e < 0) return; if (J.q.some(f => !f.done)) knlNow(J); const cl = shut == null ? null : shut; if (cl != null && cl > 0.3) return; const n = cl != null ? (cl < 0.1 ? 1 : 0) : e < 0.03 ? 0 : e < 0.07 ? 1 : e < 0.16 ? 2 : 3, c = J.W[n]; if (!c) return; const w = Math.round(c.width * (1 - rn)); q.imageSmoothingEnabled = false; if (cl != null && cl > 0.2) q.globalAlpha = 1 - (cl - 0.2) / 0.1; if (w < c.width) q.drawImage(c, w, 0, c.width - w, c.height, J.x0 + w, J.y0, c.width - w, c.height); q.globalAlpha = 1;
}
function knlFoamDraw(q, J, e, shut, t) {
  if (e < 0) return; const last = J.S.length - 1; let f = e < 0.06 ? 0 : e < 0.2 ? 1 : e < 0.42 ? 2 : last > 3 ? 3 + Math.floor(t * 5) % 3 : 2; const fd = shut != null ? clamp(shut / 0.4, 0, 1) : last < 3 ? clamp((e - 0.34) / 0.3, 0, 1) : 0; if (fd >= 1) return; const c = J.S[f]; if (!c) return; q.imageSmoothingEnabled = false;
  if (fd <= 0 && f > 2) { for (let x = 0; x < c.width; x += 12) q.drawImage(J.S[3 + (Math.floor(t * 5 + x * 0.043 + hash2(x, 4, 771) * 0.8) % 3)] || c, x, 0, 12, c.height, J.x0 + x, J.fy, 12, c.height); }          // (it runs along it: not all of it at once)
  else if (fd <= 0) q.drawImage(c, J.x0, J.fy); else for (let x = 0; x < c.width; x += 4) { const h = hash2(x >> 2, 3, 771); if (h < fd) continue; q.drawImage(c, x, 0, 4, c.height, J.x0 + x, J.fy + Math.round(26 * fd * fd), 4, c.height); }
}

// ---------------------------------------------------------------- the one in the water
// which picture: [name, number] and how far that one is to the other thing it can be, her on her knees (kn 0-1)
const knlRun = (L, s) => { let r = L[0]; for (const e of L) if (s >= e[0]) r = e; const [t0, n, d] = r, m = knlLen(n); return [n, clamp(Math.floor((s - t0) / Math.max(0.001, d) * m), 0, m - 1)]; };
function knlMirAt(v, F, t) {
  const u = v.u, M = v.knlM && v.knlM.F === F ? v.knlM : (v.knlM = { F, m: 'rest', t0: -9, kn: u.knlUp || F.arrive && F.arrive[u.id] != null && t < F.arrive[u.id] + 1.1 ? 1 : 0, t }), a = F.act && F.act.actor === u && F.act.sf ? F.act : null, S = a && a.sf, s = a ? jgClock(v, a, t).s : 0, dt = clamp(t - M.t, 0, 0.06); M.t = t;
  // on her feet, or out of it: that one's down
  const ar = F.arrive && F.arrive[u.id], low = ar != null && t < ar + 1.15 ? true : S && S.k === 'fv' ? s > 0.2 && s < S.kn + 0.1 : S && S.k === 'up' ? s > 0.45 : u.knlUp || (u.broken && !a); M.kn = clamp(M.kn + (low ? dt : -dt) / 0.42, 0, 1);
  if (S && S.k === 'an') {
    const [A, B] = S.T, L = [[-9, 'up', 0.01]]; if (M.m !== 'up') L[0] = [0.02, 'up', 0.22]; L.push([A - 0.26, 'pull', 0.14], [A - 0.09, 'cut', 0.075], [A + 0.14, 'foll', 0.14]); if (B != null) L.push([Math.max(A + 0.3, B - 0.36), 'over', 0.2], [B - 0.09, 'chop', 0.075], [B + 0.12, 'low', 0.12], [B + 0.42, 'back', 0.5]); else L.push([A + 0.46, 'home', 0.5]); M.an = a; return [knlRun(L, s), M];
  }
  if (M.an) { M.an = null; M.m = 'rest'; }
  if (M.m === 'up') { const e = t - M.t0; return [e < 0.24 ? ['up', clamp(Math.floor(e / 0.24 * 5), 0, 4)] : ['pull', Math.floor(e * 3) % 2 ? 0 : 1], M]; } if (M.m === 'sink') { const e = t - M.t0; if (e < 0.4) return [['sink', clamp(Math.floor(e / 0.4 * 5), 0, 4)], M]; M.m = 'rest'; }
  return [['rest', 0], M];
}
// down from her feet, a line or two at a time. It wavers more the deeper it is. gone: how much of it has gone
const KNL_DP = 0.82;
function knlMirDraw(q, c, x, y, t, o = {}) {
  if (!c) return; const a = o.a == null ? 1 : o.a, sd = o.sd || 0, k = KNL_DP, wb = o.wob || 0; q.imageSmoothingEnabled = false; for (let j = Math.max(0, -c.oy); j < c.h; j += 2) {
    const d = c.oy + j, h = hash2(j >> 1, 5, 7 + sd); if (o.gone && h < o.gone) continue; if (o.not && h >= o.not) continue; if (hash2(j >> 1, Math.floor(t * 2.4 + j * 0.05), 9) > 0.955) continue; q.globalAlpha = a * (1 - 0.34 * d / 110); q.drawImage(c.c, 0, j, c.w, Math.min(2, c.h - j), Math.round(x + c.ox + Math.sin(d * 0.24 + t * 1.7) * (0.3 + d / 74 + wb * (0.4 + d / 40))), Math.round(y + d * k), c.w, 2);
  } q.globalAlpha = 1;
}
// (on dry land, the Yard's: she's brought some of it with her)
const knlSea = () => /^(fleet|six)/.test(String(Stage.field)); let KNL_PL = null;
function knlPool(q, x, y, a) {
  if (!KNL_PL) { const c = document.createElement('canvas'); c.width = 210; c.height = 112; const g = c.getContext('2d'); for (let j = 0; j < 112; j++) for (let i = 0; i < 210; i++) { const e = Math.hypot((i - 105) / 104, (j - 48) / (j < 48 ? 22 : 60)) + 0.16 * (flbNoise(i / 13, j / 5, 797) - 0.5); if (e > 1 || j < 22 && e > 0.96) continue; g.fillStyle = e > 0.975 ? '#7c8cc0' : e > 0.93 ? '#2c3868' : ['#080c20', '#0c1430', '#141e44'][clamp(Math.floor(1.2 + 2.4 * (flbNoise(i / 26, j / 3, 798) - 0.5) + bayer(i, j) - 0.2), 0, 2)]; g.fillRect(i, j, 1, 1); } KNL_PL = c; }
  q.globalAlpha = a; q.drawImage(KNL_PL, Math.round(x - 110), Math.round(y - 32)); q.globalAlpha = 1;
}
function knlMirror(q, v, F, t) {
  const A = F.act, u = v.u; if (v.wkeCov === t) return; if (A && A.sf && A.sf.k === 'ov' && typeof hglIs === 'function' && hglIs(A.actor) && hglHow(A.sf, hglZ(A, t)) !== 'n') return; if (knlEdge(v.y) > v.x - 20) return; const [[n, i], M] = knlMirAt(v, F, t), arr = F.arrive && F.arrive[u.id], X = v.x + 4, Y = v.u.y + 1; let gone = 0; if (u.down) { const f = v.fallT == null ? 0 : t - Math.max(v.fallT, v.fallShownT || 0); gone = clamp((f - 2.3) / 1.0, 0, 1); if (gone >= 1) return; } const a = arr != null ? smooth(clamp((t - arr - 0.1) / 0.7, 0, 1)) : 1, wob = M.wk != null ? 1.8 * Math.exp(-(t - M.wk) * 5) : 0;
  if (!knlSea() && a * (1 - gone) > 0.02) knlPool(q, X - 4, Y, a * (1 - gone));
  const c = knlFrame(n, i) || knlFrame('rest', 0), kn = smooth(M.kn); if (kn < 1) knlMirDraw(q, c, X, Y, t, { a: 0.94 * a, gone: Math.max(gone, kn), wob }); if (kn > 0) knlMirDraw(q, KNL_MIR.kn, X - 4, Y, t, { a: 0.8 * a, not: kn, gone, wob });
  // the line of the water, and her hem on it
  const up = clamp(1 - Math.max(0, -(v.lift || 0)) / 14, 0, 1); if (up > 0.3 && !(u.down && gone > 0.4)) for (let j = 0; j < 9; j++) { const h = z => hash2(j, z, 773), w = (6 + 20 * h(1)) * (0.7 + 0.3 * Math.sin(t * 0.9 + j)); knlR(q, X - 56 + 104 * h(2) - w / 2 + 3 * Math.sin(t * 0.6 + j * 2), Y + 3 * h(3), w, 1, h(4) > 0.5 ? '#c8d4f0' : '#5c6ca0'); }
}
// a ring on the water, in broken pieces
function knlRing(x, y, t0, R, o = {}) { sfkStand(t0, o.life || 1.3, -1.4e5, (q, s) => { const u = s / (o.life || 1.3), r = 6 + R * Math.pow(u, 0.7); for (let i = 0; i < r * 1.6; i++) { const an = i / (r * 1.6) * TAU; if (hash2(i >> 1, Math.round(R), 775) < 0.34 + 0.7 * u) continue; const X = x + Math.cos(an) * r, Y = y + Math.sin(an) * r * 0.27; if (Y < 156 || X < knlEdge(Y) + 6) continue; knlR(q, X, Y, 2, 1, u < 0.35 ? '#e8f0ff' : u < 0.7 ? '#8ca0d0' : '#3c4c80'); } }); }

// ---------------------------------------------------------------- the sea, with nothing moving on it
function knlGlass(q, k) {
  const D = Stage.cache[Stage.field]; if (!D || k <= 0) return; const M = Stage.M, hz = knlHz(), g = q; g.save(); g.beginPath(); g.moveTo(-16, hz); g.lineTo(660, hz); g.lineTo(660, 378); for (let y = 376; y >= 206; y -= 6) g.lineTo(Math.max(-16, knlEdge(y) === -999 ? -16 : knlEdge(y) + 1), y); g.lineTo(-16, 200); g.closePath(); g.clip(); g.imageSmoothingEnabled = false;
  for (let y = hz + 2; y < 372; y += 2) { const d = y - hz, sy = clamp(Math.round(hz - 1 - d * 0.6), 0, hz); g.globalAlpha = k * smooth(clamp(d / 14, 0, 1)); g.drawImage(D.bg, 0, sy + M, D.bg.width, 1, -M + (hash2(1, y, 93) > 0.8 ? 1 : 0), y, D.bg.width, 2); } g.globalAlpha = 0.34 * k; g.fillStyle = '#060a20'; g.fillRect(-16, hz + 4, 680, 220); g.globalAlpha = 0.3 * k; for (let y = hz + 8; y < 366; y += 5) for (let j = 0; j < 3; j++) { const h = z => hash2(j * 9 + z, y, 779); if (h(1) < 0.62) continue; knlR(g, h(2) * 640, y, 10 + 60 * h(3), 1, '#8ca0d0'); } g.restore();
  const F = typeof FIELDS !== 'undefined' && FIELDS[Stage.field]; if (F && F.boat) { q.globalAlpha = k; q.drawImage(F.boat, -M, -M); q.globalAlpha = 1; }
}

// ---------------------------------------------------------------- everything she does
const knlOn = (a, b) => { const g = b.tgt || a.target; return { x: g.x, y: g.y, u: g }; };
// from A through (gx, gy) and off the left of the picture
const knlThru = (A, gx, gy, end = -16) => { const k = (A[0] - end) / Math.max(20, A[0] - gx); return [end, A[1] + (gy - A[1]) * k]; };
ART.kneeler.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), S = a.sf, v = X.av, B = a.blows, T0 = X.T0, u = X.u; if (!S || !v) return; if (due('rdy', T0)) while (KNL_MIR.q && KNL_MIR.q.length) KNL_MIR.q.shift()();
  if (S.k === 'an') { if (due('on', T0)) knlAnswerFx(X, a); B.forEach((b, i) => X.hit(i, (h, x, y, out, tv) => { X.shake(h.L, knlCalm() ? 0 : out ? 2 : 6, 0.18); if (!out) X.play('knlWet', h.L + 0.02, { g: 0.8, k: 1 + 0.1 * i }); X.light(tv.x, h.tgt ? h.tgt.y - 30 : y, 70, h.L - 0.03, 0.3, 0.24, [220, 255, 248]); a6Toss(tv.x + 8, tv.u.y - 2, h.L, 26, KNL_W5, { a: -96, fan: 70, sp: 210, g: 520, w: 16, len: 6, life: 0.6, seed: 4 + i }); })); }
  if (S.k === 'fv') { if (due('on', T0)) knlFiveFx(X, a); B.forEach((b, i) => X.hit(i, (h, x, y, out, tv) => { X.shake(h.L, knlCalm() ? 0 : i === 4 ? 13 : out ? 4 : 8, i === 4 ? 0.42 : 0.24); X.light(tv.x, tv.u.y - 26, i === 4 ? 130 : 84, h.L - 0.03, 0.34, 0.3, [220, 255, 248]); })); }
  if (S.k === 'no' && due('on', T0)) { X.play('knlDrop', T0 + 0.5); knlRing(u.x - 26, u.y + 2, T0 + 0.5, 54); }
  if (S.k === 'up' && due('on', T0)) { X.play('knlCloth', T0 + 0.06); X.play('knlCloth', T0 + 0.7, { k: 0.8 }); X.play('knlStir', T0 + 0.4, { dn: 1 }); knlRing(u.x - 4, u.y + 2, T0 + 0.16, 70); knlRing(u.x - 4, u.y + 2, T0 + 1.2, 110, { life: 1.6 }); X.light(u.x - 20, u.y - 50, 90, T0 + 1.1, 0.16, 0.7, [200, 214, 255]); }
};
// ANSWER: a cut out of the water. It runs along the sea to them from the end of the other one's sword, and up through them
function knlAnswerFx(X, a) {
  const S = a.sf, B = a.blows, T0 = X.T0, v = X.av, u = X.u; S.J = B.map((b, i) => { const g = knlOn(a, b), A = [u.x - 92 + 10 * i, u.y + 22 + 10 * i]; return knlCut(A, knlThru(A, g.x, g.y + 1, g.x - 26), 10, { n: 8, h: 0.8, sd: 3 + i * 5, stay: false }); });
  B.forEach((b, i) => {
    const L = b.L, J = S.J[i], F0 = X.av && View.F, run = 0.1, gone = () => View.F !== F0 || (a.done && i >= a.bi && !b.grade); X.play(i ? 'knlThumb' : 'knlThumb', L - 0.2, { g: 0.7 }); X.play('knlSlit', L - run, { k: i ? 1.12 : 1 });
    // the glint at her thumb, and on her sword in the water
    sfkStand(L - 0.05, 0.22, 4.6e5, (q, s) => { if (gone()) return; const g = v.knlGd; if (g) knlGlint(q, g.x, g.y, 9 * Math.sin(Math.PI * Math.min(1, 0.2 + s / 0.22 * 0.8))); });
    sfkStand(L - run, run + 0.62, -1.2e5, (q, s, t) => { if (gone()) return; const e = t - L + run, rn = clamp(e / run, 0, 1); knlCutDraw(q, J, e * 0.8, e > 0.42 ? (e - 0.42) * 1.6 : null, rn); });
    sfkStand(L - run + 0.03, 0.9, () => J.B[1] - 4, (q, s, t) => { if (gone()) return; knlFoamDraw(q, J, t - L + 0.02, t > L + 0.3 ? (t - L - 0.3) * 1.2 : null, t); });
    // the sword's own line, flat along the water, then up through them
    sfkStand(L - run, run + 0.3, 5e5, (q, s, t) => { if (gone()) return; const g = knlOn(a, b), e = t - L + run, k = clamp(e / run, 0, 1), k0 = clamp((e - 0.07) / 0.16, 0, 1), P = [], fd = clamp((t - L - 0.04) / 0.26, 0, 1), n = 12; for (let j = 0; j <= n; j++) { const z = lerp(k0, k, j / n); P.push([lerp(J.A[0], g.x + 14, z), lerp(J.A[1], g.y - 2, z), 0.6 + 2.4 * Math.sin(Math.PI * j / n)]); } if (k0 < 1) hrStroke(q, P, KNL_L5, fd * 0.7, 5 + i, 1);
      const r = clamp((t - L + 0.045) / 0.075, 0, 1); if (r > 0) { const R = [], m = 16, sl = i ? -1 : 1, r0 = clamp((t - L - 0.08) / 0.2, 0, 1); for (let j = 0; j <= m; j++) { const z = lerp(r0, r, j / m), w = Math.sin(Math.PI * clamp(0.06 + 0.9 * j / m, 0, 1)); R.push([g.x + 16 * sl - sl * (34 * z + 13 * Math.sin(Math.PI * z)), g.y + 4 - 74 * z, 0.8 + 9 * w]); } hrBlade(q, R, KNL_L5, fd, 11 + i, { side: sl, bits: 8 }); } });
  });
}
// a point of light with four thin arms
function knlGlint(q, x, y, r) { if (r < 1) return; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 0; i < r * (dx ? 1.5 : 1); i++) fxPx(q, Math.round(x + dx * i), Math.round(y + dy * i), i < r * 0.5 ? '#ffffff' : i < r ? '#c8e4ff' : '#6c84c0'); for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) fxPx(q, Math.round(x + dx), Math.round(y + dy), '#ffffff'); }

// FIVE. The sea stops. Her thumb. A line. Nothing. And then the places it went come open, one at a time, and stay open
function knlFiveFx(X, a) {
  const V = View, F = V.F, S = a.sf, B = a.blows, T0 = X.T0, v = X.av, u = X.u, at = s => T0 + s, Z = at(S.T[4]), SH = Z + S.shut, F0 = F, ok = () => View.F === F0, LN = at(S.line), calm = knlCalm(), ends = [0, 0, 0, 0, 0];
  // where each of them goes: from a place of its own near her, through whoever it's for
  S.J = B.map((b, i) => { const g = knlOn(a, b), A = [u.x - 66 - 5 * i, u.y - 20 + [0, 26, 9, 38, 17][i]]; return knlCut(A, knlThru(A, g.x, g.y - 3 + 5 * hash2(i, 3, 781)), [32, 34, 36, 38, 54][i], { n: i === 4 ? 26 : 22, h: i === 4 ? 1.7 : 1.2, sd: 11 + i * 7 }); });
  X.play('knlStill', at(0.1), { d: S.flat }); X.play('knlCloth', at(S.th - 0.32), { g: 0.6 }); X.play('knlThumb', at(S.th)); X.play('knlLine', LN); sfkHush(F, at(S.flat - 0.3), at(S.T[0]), 0.02); X.play('knlDrop', LN + 0.62, { g: 0.6 }); X.play('knlClick', at(S.sh)); X.play('knlCloth', at(S.kn), { g: 0.6, k: 0.8 });
  // flat. It stays flat until it's cut, and then it's never quite flat again
  sfkStand(at(0.15), S.T[4] + S.shut + 0.6, -3e5, (q, s, t) => { if (ok()) knlGlass(q, smooth(clamp((s - 0.05) / (S.flat - 0.1), 0, 1)) * (1 - smooth(clamp((t - SH - 0.1) / 0.6, 0, 1)))); }); knlRing(u.x, u.y + 2, at(0.1), 330, { life: 1.5 });
  // her thumb
  sfkStand(at(S.th - 0.02), 0.34, 4.6e5, (q, s) => { const g = v.knlGd; if (ok() && g) knlGlint(q, g.x, g.y, 16 * Math.sin(Math.PI * Math.min(1, 0.25 + s / 0.34 * 0.75))); }); X.light(u.x - 20, u.y - 58, 80, at(S.th), 0.3, 0.3, [230, 240, 255]);
  // the line: from her hand, both ways, off both sides. It's there, it's thinner, it isn't there
  const ly = x => u.y - 60 + (u.x - 20 - x) * 0.055; S.ly = ly; sfkStand(LN - 0.03, 0.5, 5.2e5, (q, s) => { if (!ok()) return; const k = clamp(s / 0.06, 0, 1), th = s < 0.12 ? 3 : s < 0.2 ? 2 : 1, x0 = lerp(u.x - 20, -20, k), x1 = lerp(u.x - 20, 660, k), g = clamp((s - 0.2) / 0.28, 0, 1); for (let x = x0; x < x1; x += 4) { if (hash2(x >> 3, 4, 783) < g) continue; const y = Math.round(ly(x)); q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), y - (th >> 1), 4, th); if (s < 0.14) { q.fillStyle = '#8cb4f0'; q.fillRect(Math.round(x), y - (th >> 1) - 1, 4, 1); q.fillRect(Math.round(x), y + (th + 1 >> 1), 4, 1); } } }); if (!calm) a6Pic(LN - 0.01, 0.16, 'back', (C, s) => a6Tone(C, '#04060f', 0.55 * (1 - s / 0.16)));
  // and there they are
  B.forEach((b, i) => {
    const L = b.L, J = S.J[i], big = i === 4, run = 0.09, live = () => ok() && !(a.done && i >= a.bi && !b.grade); X.play('knlSlit', L - run, { k: 1 + 0.05 * i, g: big ? 1.3 : 1 }); X.play('knlOpen', L - 0.01, { k: [1, 1.12, 0.94, 1.06, 0.76][i], g: big ? 1.35 : 0.9, d: big ? 1.5 : 0.8 });
    sfkStand(L - run, SH - L + run + 0.5, -2.2e5 + i * 1000, (q, s, t) => { if (live()) knlCutDraw(q, J, t - L + run, t > SH + 0.05 * i ? t - SH - 0.05 * i : null, clamp((t - L + run) / (run + 0.05), 0, 1)); });
    sfkStand(L - 0.05, SH - L + 0.6, -2.0e5 + i * 1000, (q, s, t) => { if (live()) knlFoamDraw(q, J, t - L, t > SH + 0.05 * i ? t - SH - 0.05 * i : null, t); });
    // the edge of it, going past them
    sfkStand(L - run, run + 0.34, 5e5, (q, s, t) => { if (!live()) return; const k = clamp((t - L + run) / (run + 0.045), 0, 1), k0 = clamp((t - L) / 0.13, 0, 1), fd = clamp((t - L - 0.06) / 0.26, 0, 1), P = []; if (k0 >= 1) return; for (let j = 0; j <= 16; j++) { const z = lerp(k0, k, j / 16), x = lerp(J.A[0], J.B[0], z); P.push([x, J.mid(x)[0] - 12 * Math.sin(Math.PI * z), (big ? 1.8 : 1) * (0.8 + 4.6 * Math.sin(Math.PI * clamp(j / 16, 0.03, 0.97)))]); } hrStroke(q, P, KNL_L5, fd, 21 + i, 1); });
    // what it throws up as it opens, all along
    sfkStand(L, 0.95, 4.2e5, (q, s) => { if (!live()) return; const n = big ? 120 : 62; for (let j = 0; j < n; j++) { const h = z => hash2(j, z, 785 + i), l = 0.45 + 0.5 * h(1); if (s > l) continue; const k = 0.12 + 0.88 * h(2), x0 = lerp(J.A[0], J.B[0], k), y0 = lerp(J.A[1], J.B[1], k) - J.wd(k) * 0.4, vy = -(90 + 230 * h(3)) * (0.4 + 0.7 * k) * (big ? 1.3 : 1), x = x0 + (h(4) - 0.62) * 80 * s, y = y0 + vy * s + 300 * s * s; if (y > y0 + 8) continue; const c = s < l * 0.4 ? '#ffffff' : h(5) > 0.5 ? '#dcf8f0' : '#7cc0c4'; knlR(q, x, y, h(6) > 0.8 ? 2 : 1, 1 + 4 * h(7) * (1 - s / l), c); } });
  });
  // the first one goes up the sky as well
  { const L = B[0].L, J = S.J[0], hz = knlHz(), x0 = clamp(J.A[0] - 36, 120, 420), sx = y => x0 - 26 * (1 - y / hz) + 2.4 * (flbNoise(y / 5, 2, 94) - 0.5); sfkStand(L + 0.02, SH - L + 0.5, -2.4e5, (q, s, t) => {
    if (!ok()) return; const up = clamp(s / 0.1, 0, 1), off = t > SH ? clamp((t - SH) / 0.45, 0, 1) : 0, pop = 1 + 0.9 * Math.exp(-s * 7) + (t > Z ? 1.4 * Math.exp(-(t - Z) * 3) : 0); for (let y = hz; y > hz * (1 - up) - 12; y -= 1) { const k = 1 - y / hz, w = (0.6 + 3 * k + 1.3 * (flbNoise(y / 3, 7, 94) - 0.5)) * pop * (1 - off), cx = sx(y); if (w < 0.4 || hash2(y, 6, 787) < off) continue; knlR(q, cx - w, y, w * 2, 1, '#b8ccf8'); knlR(q, cx - w * 0.5, y, Math.max(1, w), 1, '#ffffff'); if (hash2(2, y >> 1, 94) > 0.35) knlR(q, cx - w - 1 - 4 * hash2(3, y, 94) * k, y, 1 + 3 * k, 1, '#4c64a8'); if (hash2(4, y >> 1, 94) > 0.35) knlR(q, cx + w, y, 1 + 5 * hash2(5, y, 94) * k, 1, '#6478b8'); }
    // and it comes down the sea to where the first one starts
    const y1 = J.A[1] + 1, e = clamp((s - 0.02) / 0.08, 0, 1); for (let y = hz; y < hz + (y1 - hz) * e; y++) { const k = (y - hz) / (y1 - hz), x = lerp(x0, J.A[0] + 3, Math.pow(k, 1.25)) + (6 * (1 - k) + 2) * (flbNoise(y / 6, 3, 94) - 0.5) + 3 * (hash2(y >> 2, 9, 787) - 0.5) * (1 - k), w = (1 + 2.6 * k + 1.6 * (hash2(y >> 1, 8, 787) - 0.5)) * Math.min(1.7, pop) * (1 - off); if (w < 0.5 || hash2(y, 8, 787) < off) continue; knlR(q, x - w - 1, y, 2, 1, '#7ca8d8'); knlR(q, x - w, y, w * 2, 1, k > 0.45 && w > 1.8 ? '#0c2c3c' : '#ffffff'); if (k > 0.45 && w > 1.8) { knlR(q, x - w, y, 1, 1, '#ffffff'); knlR(q, x + w - 1, y, 1, 1, '#dcfff0'); } if (hash2(y >> 1, 10, 787) > 0.5) knlR(q, x + w, y, 1 + 4 * hash2(y, 11, 787) * k, 1, '#5c8cb0'); } }); }
  // the last: the whole picture's been cut along the water, between her and the other one, and it slips
  const wy = x => u.y + 1 + (u.x - x) * 0.055;
  let near = false; if (!calm) a6Pic(Z + 0.02, 0.95, 'all', (C, s) => { if (V.camNow && V.camNow.z > 1.55) near = true; if (near) return;          // (they've all blocked it and they're on their way back at her: that's theirs)
    const d = 15 * smooth(clamp(s / 0.09, 0, 1)) * (1 - smooth(clamp((s - 0.22) / 0.7, 0, 1))); if (d > 0.4) a6Slide(C, { x: 320, y: wy(320), a: -3.15, side: -1 }, { d: -d, n: Math.min(2, d * 0.2), gap: g => { g.fillStyle = '#ffffff'; g.fillRect(-20, 0, 700, 360); }, lit: '#ffffff', sd: 4 }); });
  // it all falls shut
  X.play('knlShut', SH, { g: 1.1 }); X.play('knlShut', SH + 0.12, { k: 0.8, g: 0.7 }); X.shake(SH + 0.06, calm ? 0 : 8, 0.4); sfkStand(SH + 0.02, 1.15, -1.8e5, (q, s) => { if (!ok()) return; S.J.forEach((J, i) => { const e = (s - 0.05 * i) / 0.85; if (e <= 0 || e >= 1) return; const up = Math.sin(Math.PI * Math.pow(e, 0.45)); for (let j = 1; j < 8; j++) { const k = j / 8 + 0.06 * (hash2(j, i, 789) - 0.5), x = lerp(J.A[0], J.B[0], k), y = lerp(J.A[1], J.B[1], k); hrSpray(q, [[x, 10 + 16 * k, (14 + 32 * hash2(j, i, 790)) * (0.5 + 0.7 * k) * up, 4, 0.2 + 0.78 * e]], y + 2, KNL_W5, { seed: j + i * 9 }); } }); });
  for (let i = 0; i < 3; i++) knlRing(150 + 130 * i, 250 + 36 * (i & 1), SH + 0.3 + 0.12 * i, 120, { life: 1.4 }); void ends;
}

// what a cut of hers leaves on them
FX_KINDS.knlSlit = (q, e, u, dt) => { const R = e.R, fd = bxFade(u, 0.3), o = bxPop(dt, 0.05), a = e.a || 0, c = Math.cos(a), s = Math.sin(a), P = (x, y) => [e.x + x * c - y * s, e.y + x * s + y * c]; for (const [g, w, T] of [[1, 1, e.T || KNL_L5], [-1, 0.5, KNL_W5]]) { const L = []; for (let i = 0; i <= 18; i++) { const v = i / 9 - 1, p = P(v * R * 1.15 * o, g * (1.5 + 12 * dt + 0.1 * R * (1 - v * v))); L.push([p[0], p[1], Math.max(0.6, R * 0.13 * w * Math.pow(1 - v * v, 0.8) * (1 - 0.5 * u))]); } hrStroke(q, L, T, fd, e.seed + g, 1); } };

// ================================================================ always there
function knlEach(v, F, t) {
  knlWork(); sfkProp(v, '!knlMir', () => v.u.y - 0.7, (q, tt) => { if (View.F === F) knlMirror(q, v, F, tt); });
  // now and then a drop off her sleeve
  if (KNL_Q.F !== F) { KNL_Q.F = F; KNL_Q.L = []; v.knlDr = t + 3; } if (!F.act && !v.u.down && t > (v.knlDr || 0)) { v.knlDr = t + 5.2; knlRing(v.u.x - 30, v.u.y + 2, t, 34); }
}
function knlEvent(V, e) {
  const v = V.of(e.unit), t = V.F.t; if (!v) return; const M = v.knlM || (v.knlM = { F: V.F, m: 'rest', t0: -9, kn: 0, t });
  if (e.type === 'knlWake') { M.m = 'up'; M.t0 = t + 0.04; M.wk = t; Sfx.play('knlStir', 0.04); knlRing(e.unit.x - 6, e.unit.y + 2, t, 80, { life: 0.9 }); }
  if (e.type === 'knlSleep' && M.m === 'up') { M.m = 'sink'; M.t0 = t; }
  if (e.type === 'knlDrop') { Sfx.play('knlCloth', 0, { k: 0.8 }); Sfx.play('knlClick', 0.18); knlRing(e.unit.x - 6, e.unit.y + 2, t + 0.1, 90); }
}
if (typeof View !== 'undefined' && View.on) { const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments); if (e && e.unit && /^knl/.test(e.type || '')) knlEvent(this, e); return r; }; for (const k in on0) View.on[k] = on0[k]; }

// ================================================================ how she comes, and how she goes
// she comes over the water on her feet, and the one under her's on her knees. Then she gets down, and that one gets up
ARRIVE.kneeler = { len: 2.5, there: false, cam: { z: 0.26, dx: -24, dy: -10 }, keys: [[0, 'wA', 0], [0.36, 'wB', 0.36], [0.72, 'wA', 0.36], [1.0, 'sA', 0.28], [1.1, 'sA', 0], [1.4, 'rB', 0.3], [1.68, 'rA', 0.28], [2.02, 'kA', 0.34], [2.5, 'idle', 0.48]], at: (v, s) => ({ dx: 104 * Math.pow(1 - clamp(s / 1.06, 0, 1), 1.35), dy: 0 }), cues: [
  ...[0.02, 0.38, 0.74].map(z => [z, (V, v, t) => { Sfx.play('knlDrop', 0, { g: 0.5 }); knlRing(v.x - 8, v.u.y + 2, t, 60); }]), [1.1, () => { Sfx.play('knlCloth', 0, { k: 0.8 }); Sfx.play('knlStir', 0.05); }], [1.9, (V, v, t) => { Sfx.play('knlDrop', 0); knlRing(v.u.x - 6, v.u.y + 2, t, 130, { life: 1.7 }); }]] };
// she bows, and goes on down into it. The other one's the last to go
FALL.kneeler = { len: 3.5, lie: 0, at: (v, s) => ({ dx: 0, dy: 96 * Math.pow(clamp((s - 1.05) / 1.4, 0, 1), 1.6) }), keys: [[0, 'hurt', 0.05, 'out'], [0.34, 'hurt', 0], [0.8, 'fA', 0.4], [1.0, 'fA', 0], [1.8, 'fB', 0.8], [3.5, 'fB', 0]], cues: [
  [0.36, () => { Sfx.play('knlClick', 0); Sfx.play('knlCloth', 0.1, { k: 0.8 }); }], [1.1, (V, v, t) => { Sfx.play('knlStill', 0, { d: 1.4 }); knlRing(v.u.x - 4, v.u.y + 2, t, 70); knlRing(v.u.x - 4, v.u.y + 2, t + 0.5, 100); knlRing(v.u.x - 4, v.u.y + 2, t + 1.0, 130, { life: 1.5 }); }], [2.9, () => Sfx.play('knlDrop', 0)]] };
if (typeof clbIcons === 'function') clbIcons(A => { A.knlDown = { pal: { w: '#f0f4ff', g: '#98a0b4', d: '#4c5468', r: '#d83038' }, rows: ['...ww..', '..gww..', '..gg...', 'rrggrrr', '..ggg..', '.ggggg.', 'ddddddd'] }; A.knlUp = { pal: { w: '#ffffff', g: '#98a0b4', d: '#4c5468', r: '#d83038' }, rows: ['..ww..w', '..gw.w.', '.gggw..', '..rr...', '..gg...', '.g..g..', 'd....d.'] }; });

// ================================================================ what you hear
Object.assign(SOUNDS, {
  // her thumb: steel, an inch of it
  knlThumb(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.012, f: 3400, q: 2, gain: 0.4 * g }); S.ring(t + 0.004, { f: 2350, dur: 0.5, gain: 0.07 * g, parts: [1, 2.76, 5.4] }); S.swish(t + 0.004, { dur: 0.08, f0: 2600, fp: 5200, f1: 6400, q: 2.4, gain: 0.12 * g, peak: 0.6 }); },
  // and back in
  knlClick(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.01, f: 2100, q: 1.6, gain: 0.5 * g }); S.burst(t + 0.018, { dur: 0.02, f: 900, q: 1.2, gain: 0.4 * g }); S.thump(t + 0.016, { f0: 260, f1: 120, dur: 0.07, gain: 0.34 * g }); },
  // the line: hardly there
  knlLine(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.05, { filter: 'highpass', f0: 7000, f1: 9000, gain: 0.16 * g, attack: 0.002 }); for (const [f, a, d] of [[3136, 0.05, 1.7], [3143, 0.05, 1.6], [6290, 0.018, 0.9]]) S.tone(t, d, { type: 'sine', f0: f, f1: f * 0.998, gain: a * g, attack: 0.004 }); },
  // along the water and through it
  knlSlit(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.swish(t, { dur: 0.16, f0: 1700 * k, fp: 6400 * k, f1: 2300 * k, q: 1.5, gain: 0.4 * g, peak: 0.55 }); S.noise(t + 0.07, 0.12, { filter: 'highpass', f0: 4200, f1: 6800, gain: 0.12 * g, attack: 0.003 }); S.ring(t + 0.08, { f: 1760 * k, dur: 0.3, gain: 0.04 * g, parts: [1, 2.76] }); },
  knlWet(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.burst(t, { dur: 0.05, f: 1100 * k, q: 0.8, gain: 0.4 * g }); S.swish(t, { dur: 0.32, f0: 2600, fp: 1500 * k, f1: 420, q: 0.8, gain: 0.26 * g, peak: 0.16 }); for (let i = 0; i < 4; i++) S.drop(t + 0.1 + i * 0.05, 1300 - i * 160, 0.05); },
  // the sea coming open: a crack, and then a long way down
  knlOpen(S, t, o = {}) { const k = o.k || 1, g = o.g || 1, d = o.d || 0.8; S.burst(t, { dur: 0.04, f: 1800 * k, q: 0.7, gain: 0.5 * g }); S.thump(t, { f0: 150 * k, f1: 34, dur: 0.34 * d + 0.1, gain: 0.8 * g }); S.noise(t + 0.01, d, { filter: 'lowpass', f0: 3600 * k, f1: 260, q: 0.6, gain: 0.4 * g, attack: 0.012 }); S.noise(t + 0.04, d * 1.1, { filter: 'highpass', f0: 3000, f1: 4600, gain: 0.07 * g, attack: 0.05 }); S.tone(t, d, { type: 'sine', f0: 74 * k, f1: 41, gain: 0.3 * g, attack: 0.02 }); },
  knlShut(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.thump(t + 0.05, { f0: 120 * k, f1: 30, dur: 0.5, gain: 0.95 * g }); S.noise(t, 1.3, { filter: 'lowpass', f0: 1500 * k, f1: 180, q: 0.6, gain: 0.5 * g, attack: 0.05 }); S.burst(t + 0.05, { dur: 0.16, f: 460 * k, q: 0.6, gain: 0.5 * g }); for (let i = 0; i < 9; i++) S.drop(t + 0.4 + i * 0.09, 1500 - i * 90 + (i % 2) * 260, 0.045 * g); },
  // the other one, getting up. dn: it's going down
  knlStir(S, t, o = {}) { const g = o.g || 1, a = o.dn ? 210 : 82, b = o.dn ? 74 : 230; S.tone(t, 0.42, { type: 'triangle', f0: a, f1: b, gain: 0.2 * g, attack: 0.16 }); S.noise(t, 0.4, { filter: 'bandpass', f0: a * 4, f1: b * 5, q: 1.4, gain: 0.2 * g, attack: 0.22 }); },
  // everything going quiet, for d seconds
  knlStill(S, t, o = {}) { const d = o.d || 1; S.noise(t, d, { filter: 'lowpass', f0: 1200, f1: 70, q: 0.8, gain: 0.2, attack: 0.05 }); S.tone(t, d * 1.2, { type: 'sine', f0: 196, f1: 98, gain: 0.08, attack: d * 0.3 }); },
  knlDrop(S, t, o = {}) { const g = o.g || 1; S.drop(t, 1180, 0.16 * g); S.drop(t + 0.07, 1560, 0.08 * g); S.tone(t + 0.02, 0.7, { type: 'sine', f0: 588, f1: 584, gain: 0.05 * g, attack: 0.004 }); },
  knlCloth(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.swish(t, { dur: 0.4 / k, f0: 420 * k, fp: 1500 * k, f1: 500, q: 0.8, gain: 0.16 * g, peak: 0.4 }); S.noise(t + 0.04, 0.3, { filter: 'bandpass', f0: 2300 * k, f1: 1300, q: 0.7, gain: 0.05 * g, attack: 0.1 }); },
});
