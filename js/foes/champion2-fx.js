'use strict';
// THE CHAMPION (area 6 act 2, secret boss; docs/plan/81 section 7.2, 84 and 85). The day running backward as she gets younger, and all of it again in NINETY-ONE. Names of its own start with chm.
//
//   chmPour(L, t0, id, o)   the cut that changes her doesn't close. The two halves of the day go off either way, and the next one's behind them
//   chmFolk                 the ones waiting to go up, sat along the foot of the dunes. For NINETY-ONE they get to their feet
//   chmAll9                 the last of it: every line she's cut goes at once

// ================================================================ ANOTHER TIME OF DAY
// a field as it'll look once it's the one we're in: its own light, its moving parts, and whoever's sitting there
const CHM_LM = {}, CHM_HERE = new Set(CHM_DAY.concat(['lastbeachlate', 'lastbeachnight']));
function chmLitOf(id) {
  if (CHM_LM[id]) return CHM_LM[id]; const F = FIELDS[id], c = document.createElement('canvas'), Q = 4, k = APX / Q; c.width = Math.ceil(Lens.W / Q); c.height = Math.ceil(Lens.H / Q); const q = c.getContext('2d'); q.fillStyle = `rgb(${F.amb.map(v => Math.round(v * 255)).join()})`; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'lighter'; q.setTransform(k, 0, 0, k, LPAD / Q, LPAD / Q);
  for (const l of [{ x: F.sun.x, y: F.sun.y, r: 240, col: F.sunCol, a: 0.3 }].concat(F.lights || [], [{ x: 320, y: FIGHT_Y - 4, r: 290, ry: 0.4, col: [255, 226, 200], a: 0.5 }])) { const ry = l.ry || 1; q.globalAlpha = l.a; q.drawImage(Light.grad(l.col), l.x - l.r, l.y - l.r * ry, l.r * 2, l.r * 2 * ry); } return (CHM_LM[id] = c);
}
function chmDayPx(C, id, t) { const g = a6On(C); if (!a6Field(C, id)) return false; const an = typeof FIELD_ANIM !== 'undefined' && FIELD_ANIM[id]; if (an && an.back) { g.save(); an.back(g, App.wall); g.restore(); a6On(C); } const m = chmLitOf(id); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(m, 0, 0, m.width * 4, m.height * 4); g.restore(); a6On(C); chmFolk(g, id, t); chmScars(C, t, id); return true; }
// how dark the edges of the picture are: every time of day has its own, and it goes over from one to the next along with the light
const chmVigOf = id => (FIELDS[id] && FIELDS[id].vig) ?? 1, chmVig = (F, t) => (F.chmV ? lerp(F.chmV.a, F.chmV.b, smooth(clamp((t - F.chmV.t0) / F.chmV.D, 0, 1))) : chmVigOf(Stage.field)), chmVigTo = (F, t0, D, id) => { F.chmV = { a: chmVig(F, t0), b: chmVigOf(id), t0, D, id0: Stage.field, id }; };
if (typeof Lens !== 'undefined' && Lens.end) { const e0 = Lens.end; Lens.end = function () { const F = typeof App !== 'undefined' && App.screen === 'fight' && View.F, f = F && F.chm && F.chmV && FIELDS[Stage.field]; if (!f) return e0.apply(this, arguments); const has = 'vig' in f, v = f.vig; f.vig = chmVig(F, F.t); try { return e0.apply(this, arguments); } finally { if (has) f.vig = v; else delete f.vig; } }; }
// and the glow round the sun, which isn't in the same place any more
if (typeof Light !== 'undefined' && Light.glow) { const g0 = Light.glow; Light.glow = function (g) { const F = typeof App !== 'undefined' && App.screen === 'fight' && View.F, q = F && F.chm && F.chmV; if (!q || F.t > q.t0 + q.D + 0.05) return g0.apply(this, arguments); const s0 = Stage.sun, k = smooth(clamp((F.t - q.t0) / q.D, 0, 1)); Stage.sun = { x: -900, y: -900 }; try { g0.apply(this, arguments); } finally { Stage.sun = s0; } g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; for (const [id, w] of [[q.id0, 1 - k], [q.id, k]]) { const f = FIELDS[id]; if (!f || !f.sun || w <= 0) continue; g.globalAlpha = 0.16 * w; g.drawImage(this.grad(f.sunCol || [255, 180, 120]), f.sun.x - 60, f.sun.y - 60, 120, 120); } g.restore(); }; }
const chmPut = (g, C, p, a = 1) => { g.save(); g.globalAlpha = a; g.drawImage(p, -C.P / C.S, -C.P / C.S, C.W / C.S, C.H / C.S); g.restore(); };
// L: the line (chmLineOf). o: n whose colors, of the blow, D how long it takes, go how long the line's there first
function chmPour(L, t0, id, o = {}) {
  const F = View.F, T = CHM_TT[o.n || 0], D = o.D || 0.6, go = o.go ?? 0.07, still = chmStill(); let done = false; chmVigTo(F, t0 + go, D, id); F.chmTo = id;
  a6Pic(t0, go + D + 0.2, 'back', (C, s, t) => {
    if (done || s < go) return; const off = o.of && rfeOut(o.of) && L.E2, E = off ? L.E2 : L.E, N = off ? L.N2 : L.N, k = clamp((s - go) / D, 0, 1); if (k >= 1) { chmDayPx(C, id, t); if (Stage.field !== id) Stage.use(id); done = true; return; }
    const p = a6Pad(C, 'dy'), g = C.g; if (!chmDayPx(C, id, t)) return; if (still) { chmPut(g, C, p, 1 - k); return; } const M = 1500, m = E.length - 1, l = Math.hypot(E[m][0] - E[m - 1][0], E[m][1] - E[m - 1][1]) || 1, ux = (E[m][0] - E[m - 1][0]) / l, uy = (E[m][1] - E[m - 1][1]) / l, d = 9 * Math.min(1, k * 9) + 720 * Math.pow(k, 2.3);
    for (const z of [1, -1]) {
      const far = E.concat(E.slice().reverse().map(q => [q[0] + N[0] * M * z, q[1] + N[1] * M * z])), X = Math.round((N[0] * d + ux * d * 0.3) * z * 2) / 2, Y = Math.round((N[1] * d + uy * d * 0.3) * z * 2) / 2; g.save(); g.translate(X, Y); a6In(C, far, h => chmPut(h, C, p)); g.restore();
      for (let i = 1; i < E.length; i++) { const A = E[i - 1], B = E[i], q = j => [X - N[0] * z * j, Y - N[1] * z * j], [x1, y1] = q(1), [x2, y2] = q(3); g.globalAlpha = 0.4; chmLn(g, A[0] + x2, A[1] + y2, B[0] + x2, B[1] + y2, 0, 1, 3, T[0]); g.globalAlpha = 1; chmLn(g, A[0] + x1, A[1] + y1, B[0] + x1, B[1] + y1, 0, 1, 1, T[2]); chmLn(g, A[0] + X, A[1] + Y, B[0] + X, B[1] + Y, 0, 1, 2, T[3]); }
    }
  }, { z: 1 });
  // the line itself, over everything, while there's still only a line
  chmSlice(L.E, L.N, Object.assign({}, L, { t0, go: go + 0.1, n: 0, d: 0, op: 0.01, hd: 0.01, sh: 0.01, w: o.w || 2, run: 0.05, T, of: o.of, sd: 5 })); return go + D;
}
// no cut: it goes by itself, slowly
function chmFade(t0, D, id) { const F = View.F; let done = false; chmVigTo(F, t0, D, id); F.chmTo = id; a6Pic(t0, D + 0.2, 'back', (C, s, t) => { if (done) return; const k = smooth(clamp(s / D, 0, 1)); if (k >= 1) { chmDayPx(C, id, t); if (Stage.field !== id) Stage.use(id); done = true; return; } const p = a6Pad(C, 'dy'); if (chmDayPx(C, id, t)) chmPut(C.g, C, p, 1 - k); }, { z: 1 }); }

// ================================================================ THE ONES WAITING
// F.chmUp: when they get up. F.chmHey: when they throw their arms up
const CHM_FC = [['#24305c', '#48609c'], ['#5c2c2c', '#a85c4c'], ['#5c5044', '#b09c7c'], ['#2c4438', '#5c8468'], ['#40305c', '#7c64a0'], ['#30384c', '#6c7890']], CHM_FH = ['#2c1c28', '#5c3c2c', '#a89c94', '#d8d0cc', '#7c4c30'], CHM_FL = { lastbeachnight: '#5c84b8', lastbeachmorn: '#fff4dc', lastbeachnoon: '#ffffff', lastbeachgold: '#ffe8a4', lastbeachlate: '#ffe4b8', lastbeach: '#ffd4ac' }, CHM_FM = { lastbeach: [0.62, 0.54, 0.74], lastbeachlate: [0.72, 0.6, 0.72] };
const chmFT = {}, chmFolkCol = (id, h) => { const K = chmFT[id] || (chmFT[id] = {}); if (K[h]) return K[h]; const m = CHM_FM[id]; return (K[h] = m ? '#' + hexRGB(h).map((v, i) => Math.round(v * m[i]).toString(16).padStart(2, '0')).join('') : lbTint(LB_DAY[id])(h)); };
let CHM_FPL = null; const chmFP = () => CHM_FPL || (CHM_FPL = Array.from({ length: 23 }, (_, i) => { const h = k => hash2(i, k, 9811), x = 348 + 288 * (i + 0.7 * h(1)) / 23; return { x: Math.round(x), y: Math.round(LBEACH.hz + 3 - LBEACH.top(x) * (0.1 + 0.42 * h(2))), at: 1.1 * (i / 23) + 0.35 * h(3), kid: h(4) < 0.2, hat: h(5) > 0.7, stick: h(6) > 0.82, col: CHM_FC[Math.floor(h(7) * 6)], hair: CHM_FH[Math.floor(h(9) * 5)], w: h(8) }; }).sort((a, b) => a.y - b.y));          // (worked out when it's wanted: the beach's own file can load after this one)
function chmFolk(g, id, t) {
  const F = View.F, LT = CHM_FL[id]; if (!F || !LT) return; const left = id === 'lastbeachmorn' || id === 'lastbeachnight', c = h => chmFolkCol(id, h), dk = c('#1c1830'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  for (const f of chmFP()) {
    const k = F.chmUp == null ? 0 : clamp((t - F.chmUp - f.at) / 0.42, 0, 1), H = F.chmHey != null && t > F.chmHey + f.at * 0.3 ? t - F.chmHey - f.at * 0.3 : -1, arm = H >= 0 && H < 2.6, hop = arm ? Math.max(0, Math.round(1.6 * Math.sin(H * 11 + f.w * 6))) : 0, up = k > 0.66 ? 2 : k > 0.2 ? 1 : 0, x = f.x, y = f.y - hop, leg = f.kid ? [1, 2, 3][up] : [1, 3, 5][up], bo = f.kid ? 4 : 5, w = f.kid ? 3 : 4, hx = x + (w > 3 ? 1 : 0) - (up < 1 && Math.sin(t * 0.9 + f.w * 9) > 0.86 ? 1 : 0), hw = f.kid ? 2 : 3, A = c(f.col[0]), B = c(f.col[1]);
    g.globalAlpha = 0.36; R(x - 3, f.y, w + 6, 1, dk); g.globalAlpha = 1; if (up < 1) { R(x - 3, y - 2, w + 2, 1, B); R(x - 3, y - 1, w + 2, 1, A); R(x - 4, y - 2, 1, 2, c('#c8947c')); } else { R(x, y - leg, 1, leg, dk); R(x + w - 1, y - leg, 1, leg, dk); if (up === 1) R(x - 1, y - leg, w + 1, 1, A); }
    const b = y - leg - bo; R(x, b, w, bo, A); R(left ? x : x + 1, b, w - 1, bo - 1, B); R(left ? x : x + w - 1, b, 1, bo - 2, LT); R(hx, b - 3, hw, 3, c(f.hair)); R(hx, b - 2, hw - 1, 2, c('#c8947c')); R(left ? hx : hx + hw - 1, b - 3, 1, 2, LT); if (f.hat) { R(hx - 1, b - 3, 5, 1, c('#5c4c44')); R(hx, b - 4, 3, 1, c('#8c7860')); } if (f.stick && up > 0) R(x - 2, b + 2, 1, bo + leg - 2, c('#5c4434'));
    if (arm) { const z = Math.sin(H * 9 + f.w * 5) > 0 ? 1 : 0; R(x - 1 - z, b - 4, 1, 5, B); R(x + w + z, b - 4, 1, 5, LT); }
  }
}
{ const rs0 = View.reset; View.reset = function (F) { const r = rs0.apply(this, arguments); if (F && F.chm && F.chmF0) a6Pic(-9, 1e9, 'back', (C, s, t) => { if (CHM_HERE.has(Stage.field)) { chmFolk(C.g, Stage.field, t); chmScars(C, t); } }, { z: -5 }); return r; }; for (const k in rs0) View.reset[k] = rs0[k]; }

// ================================================================ NINETY-ONE
// a life in one day: it's before light when she starts, and the sun's gone again by the end. And how each line lies
const CHM_9D = ['lastbeachmorn', null, 'lastbeachnoon', null, 'lastbeachgold', null, 'lastbeachlate', 'lastbeach'], CHM_9A = [-6, 14, -24, 9, -2, 28, -17, 5];
// what's left of them, in the air behind everybody. Hardly there
function chmScars(C, t, id = Stage.field) { const F = View.F, L = F.ch9; if (!L || F.ch9G != null && t > F.ch9G) return; const g = C.g, T = CHM_TT[Math.max(0, CHM_DAY.indexOf(id))]; for (const e of L) { const a = clamp((t - e.t - 0.3) / 0.4, 0, 1); if (a <= 0) continue; g.globalAlpha = 0.62 * a; chmLn(g, e.E[0][0], e.E[0][1], e.E[2][0], e.E[2][1], 0, 1, 1, T[3], 0.42, e.i + 11); } g.globalAlpha = 1; }
function chmNine(V, a, b, X, i, t) {
  const F = V.F, J = a.sf.kd, C = J.cuts[i], g = b.tgt, s = C.s, n = clamp(Math.round(b.def.chA), 0, 3), T = CHM_TT[n], out = rfeOut(b), all = C.all, x = g.x + s * 3, y = g.y - 27, dg = CHM_9A[i] * s, L = chmLineOf(x, y, dg, s), first = b.i === 0 || a.blows[b.i - 1].def.chC !== b.def.chC, day = chmDays(F) && first && CHM_9D[i], w = [1, 1, 1, 2, 3, 2, 2, 1][i];
  if (first) { (F.ch9 = F.ch9 || []).push({ E: L.E, t, i }); X.play('chmLine', t, { g: 1, k: [1.19, 1.12, 1.06, 1, 0.75, 0.84, 0.9, 0.94][i], L: 0.8 }); X.play('chmPart', t + 0.05, { g: [0.5, 0.5, 0.6, 0.8, 1.4, 1, 0.8, 0.6][i], k: [1.5, 1.4, 1.2, 1, 0.55, 0.8, 0.9, 1.1][i], L: 0.3 }); X.shake(t, [6, 6, 7, 9, 18, 11, 8, 6][i] * (out ? 0.7 : 1), [0.18, 0.18, 0.2, 0.24, 0.5, 0.32, 0.26, 0.2][i]); V.punch = { t0: t, amp: [0.04, 0.04, 0.045, 0.05, 0.09, 0.06, 0.05, 0.04][i], x, y }; }
  if (day) { chmPour(L, t, day, { n, of: b, w, D: [0.36, 0, 0.4, 0, 0.72, 0, 0.7, 0.8][i], go: [0.05, 0, 0.05, 0, 0.12, 0, 0.12, 0.16][i] }); X.play('chmDayIn', t + 0.03, { g: [0.5, 0, 0.6, 0, 1, 0, 0.7, 0.5][i], k: [1, 0, 1.12, 0, 0.75, 0, 0.84, 0.67][i], L: all ? 1.2 : 0.7 }); } else chmSlice(L.E, L.N, Object.assign({}, L, { t0: t, T, id: chmDays(F) ? chmGapOf(n) : null, of: b, sd: i + 3, w, n: [4, 5, 5, 9, 12, 9, 6, 4][i], d: [9, 10, 10, 15, 18, 14, 10, 7][i], go: [0.04, 0.04, 0.05, 0.06, 0.08, 0.1, 0.14, 0.2][i], op: [0.05, 0.05, 0.06, 0.07, 0.08, 0.1, 0.14, 0.2][i], hd: 0.08, sh: [0.2, 0.2, 0.24, 0.3, 0.4, 0.4, 0.44, 0.5][i], run: 0.04 }));
  if (first) X.light(x, y, all ? 120 : 100, t, 0.45, 0.26, CHM_LT[n]); chmMark(x - s * 6, y, dg, t - 0.005, { of: b, T, R: [56, 56, 60, 68, 96, 74, 62, 52][i], w: [7, 7, 8, 10, 16, 12, 8, 5][i], life: 0.24 + 0.02 * i });
  const gy = g.y + 3; chmGroove(g.x + s * 50, g.x - s * (all ? 420 : 130), gy, gy, t, all ? 4 : 3, all ? 4 : w, n, all ? 0.22 : 0.12); if (i < 7) { chmWall(g.x + s * 26, g.x - s * (all ? 330 : 100), gy, gy, t, [20, 20, 26, 36, 50, 40, 24][i], n, { seed: 5 + i + b.i, run: all ? 0.3 : 0.14, w: all ? 1.7 : 1, life: all ? 0.8 : 0.44, grow: true }); X.play('chmSand', t, { g: all ? 1.2 : 0.6, L: all ? 0.9 : 0.4 }); } if (all && first) X.play('chmThud', t, { g: 1.2 });
}

// everything, cut along every one of them at once, each piece with some other hour of the day behind it
const chmHalf = (L, A, B) => { const O = [], nx = B[1] - A[1], ny = A[0] - B[0], f = p => (p[0] - A[0]) * nx + (p[1] - A[1]) * ny; for (const P of L) { const U = [], W = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], u = f(a), v = f(b); if (u >= 0) U.push(a); if (u <= 0) W.push(a); if ((u > 0 && v < 0) || (u < 0 && v > 0)) { const k = u / (u - v), q = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; U.push(q); W.push(q); } } for (const Q of [U, W]) if (Q.length > 2) { let r = 0; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; r += a[0] * b[1] - b[0] * a[1]; } if (Math.abs(r) > 60) O.push(Q); } } return O; };
function chmAll9(V, t0, LN, p0, m) {
  const F = V.F, z = LPAD / APX + 2; let P = [[[-z, -z], [AW + z, -z], [AW + z, AH + z], [-z, AH + z]]]; for (const E of LN) P = chmHalf(P, E[0], E[E.length - 1]); const IDS = ['lastbeachnoon', 'lastbeachgold', 'lastbeachmorn', 'lastbeachnight'].filter(id => Stage.cache[id]), T = CHM_TT[0];
  const L = P.map((Q, i) => { const cx = Q.reduce((s, q) => s + q[0], 0) / Q.length, cy = Q.reduce((s, q) => s + q[1], 0) / Q.length, dx = cx - p0[0], dy = cy - p0[1], l = Math.hypot(dx, dy) || 1, h = k => hash2(i, k, 9823); return { Q, cx, cy, dx: dx / l, dy: dy / l, a: (9 + 15 * h(1)) * m * (0.7 + 0.5 * Math.min(1, l / 260)), r: (h(2) - 0.5) * 9 * m, d: 0.12 * Math.min(1, l / 420) + 0.03 * h(3), id: IDS[Math.floor(h(4) * IDS.length)] }; }), still = chmStill(), end = 1.5;
  a6Pic(t0, end + 0.4, 'all', (C, s) => {
    const g = C.g; if (still) { const a = 1 - clamp((s - 0.2) / 0.5, 0, 1); if (a > 0) for (const E of LN) chmLn(g, E[0][0], E[0][1], E[E.length - 1][0], E[E.length - 1][1], 0, 1, 1, T[3], 1 - a, 3); return; } if (s > end) return; const at = e => { const q = s - e.d; return q <= 0 ? 0 : q < 0.1 ? 1 - Math.pow(1 - q / 0.1, 3) : q < 0.46 ? 1 + 0.16 * (q - 0.1) / 0.36 : 1.16 * (1 - smooth(clamp((q - 0.46) / 0.86, 0, 1))); }, p = a6Pad(C, 'n9');
    if (IDS.length) for (const e of L) if (at(e) > 0.01) a6In(C, e.Q, () => a6Field(C, e.id)); else void 0; const on = Math.max(...L.map(at)); if (on <= 0.004) return; for (const e of L) { const k = at(e); g.save(); g.translate(e.cx + e.dx * e.a * k, e.cy + e.dy * e.a * k); g.rotate(e.r * k * D2R); g.translate(-e.cx, -e.cy); a6In(C, e.Q, h => { chmPut(h, C, p); h.lineJoin = 'round'; h.beginPath(); e.Q.forEach((q, i) => (i ? h.lineTo(q[0], q[1]) : h.moveTo(q[0], q[1]))); h.closePath(); h.globalAlpha = Math.min(1, k * 1.7); if (k > 0.3) { h.strokeStyle = T[2]; h.lineWidth = 4 * k; h.stroke(); } h.strokeStyle = T[3]; h.lineWidth = lerp(0.6, 2.4, Math.min(1, k)); h.stroke(); h.globalAlpha = 1; }); g.restore(); }
  }, { z: 6 });
}

// ================================================================ AS IT'S PLAYED
const CHM_FOUND = [null, "Ah. That's better.", null, "I've missed these knees."];
function chm2Play(V, a, t, X) {
  const F = V.F, J = a.sf.kd, B = a.blows, { T0, play, at, shake } = X, C = F.chmCh, v = V.of(a.actor), u = a.actor;
  if (J.turn) J.turn.forEach((q, i) => { at('dy' + i, T0 + q.T, T => { play('chmDayIn', T + 0.03, { g: 1, k: [0.75, 1, 1.12][q.from] }); if (q.from === 0 && C && C.t0 == null) { C.t0 = T + 0.3; play('chmWhir', T + 0.5, { L: 0.6, n: 2, g: 0.5 }); play('chmChairDown', T + 1.18); } }); if (CHM_FOUND[q.to]) at('fd' + i, T0 + q.T + 0.75, T => { if (typeof rv2Say === 'function' && !u.down) rv2Say(V, u, CHM_FOUND[q.to], T, 1.3, { color: '#ffe8b0' }); }); });
  if (J.miss) { const M = J.miss; at('mw', T0 + M.T - 0.2, T => { play('chmCut', T, { g: 0.8, k: 1 }); play('chmCut', T + 0.16, { g: 1.1, k: 1.3 }); }); at('ms', T0 + M.sit, T => { play('chmThud', T, { g: 0.5 }); play('chmSand', T, { g: 0.6, L: 0.4 }); shake(T, 4, 0.16); chmWall(v.x - 14, v.x + 22, v.y + 2, v.y + 2, T, 11, chmDayAt(F), { seed: 6, run: 0.04, w: 0.8, life: 0.36 }); }); }
  if (J.m !== 'ninety') return false;
  // a long way off. It gets dark, they all get up, and her hair comes down
  at('q0', T0 + 1.42, T => { if (chmDays(F)) chmFade(T, 1.5, 'lastbeachnight'); play('chmBreath', T + 0.3, { L: 1.3 }); }); at('q1', T0 + 1.8, T => { F.chmUp = T; for (let i = 0; i < 9; i++) play('chmStep', T + 0.14 * i + 0.05 * hash2(i, 1, 9), { g: 0.35, k: 0.8 + 0.5 * hash2(i, 2, 9) }); });
  at('q2', T0 + 2.9, T => play('chmBreath', T, { g: 0.7, L: 1.5 })); at('q3', T0 + 4.1, T => { play('chmTing', T + 0.12, { g: 0.6 }); Fx.kind('chmGlint', { x: v.x, y: v.y, t0: T, life: 0.42, F }); }); at('q4', T0 + 4.72, T => { play('chmSand', T, { g: 0.7, L: 0.4 }); chmWall(v.x - 8, v.x + 40, v.y + 3, v.y + 3, T, 24, 3, { seed: 8, run: 0.05, w: 0.9, life: 0.4 }); });
  B.forEach((b, i) => { const n = b.def.chC, c = J.cuts[n], f = !i || B[i - 1].def.chC !== n; if (n === 8) return; if (f) X.pre(i, (c.sw || 0.1) + 0.05, 'sw', (q, T) => play('chmCut', T, { g: [0.8, 0.8, 0.9, 1, 1.4, 1.1, 0.9, 0.7][n], k: [1.4, 1.35, 1.25, 1.1, 0.7, 0.8, 0.85, 0.85][n] })); if (X.live(i)) at('nn' + i, b.L, T => chmNine(V, a, b, X, n, T)); });
  // and the point of it, on him. It doesn't look like anything
  const z = B.length - 1, b = B[z]; if (b.def.chC === 8) {
    at('l0', b.L, T => { const g = b.tgt, y = g.y - 27, x = g.x + 4, h = 3, LN = (F.ch9 || []).map(e => e.E).concat([[[x + 1100, y + h * 6], [x, y], [x - 1100, y - h * 6]]]); play('chmTing', T, { g: 0.35 }); F.chmHush = [T, T + 0.5]; const go = T + 0.5; a6Pic(T, 0.52, 'all', (C2, s) => { const E = LN[LN.length - 1], r = Math.pow(clamp(s / 0.46, 0, 1), 1.7); chmHair(C2.g, E, r / 1.1 * 0.95, 1, CHM_TT[0], 0, 3); }, { z: 5 }); chmMark(x, y, 0.3, T, { of: b, R: 26, w: 3, life: 0.4 });
      F.chmGoT = go; F.ch9G = go; F.chmLN = LN; });
    at('l1', b.L + 0.5, T => { const g = b.tgt, m = rfeOut(b) ? 0.62 : 1; chmAll9(V, T, F.chmLN || [], [g.x + 4, g.y - 27], m); for (let i = 0; i < 9; i++) play('chmLine', T + 0.018 * i, { g: 0.8, k: [1, 0.94, 0.9, 0.84, 0.75, 1.12, 1.19, 1.26, 0.67][i], L: 1.6 }); play('chmPart', T, { g: 1.6, k: 0.6, L: 0.6 }); play('chmThud', T, { g: 1.3 }); play('chmDayIn', T + 0.05, { g: 0.9, k: 0.67, L: 1.6 }); play('chmPart', T + 0.6, { g: 0.7, k: 1.1, L: 0.6 }); play('chmShut', T + 1.34, { g: 1.6 }); shake(T, 20 * m, 0.6); shake(T + 1.34, 5, 0.14); V.punch = { t0: T, amp: 0.1 * m, x: g.x, y: g.y - 27 }; X.light(g.x, g.y - 27, 190, T, 0.5, 0.5, CHM_LT[0]); chmWall(g.x + 20, g.x - 190, g.y + 3, g.y + 3, T, 54 * m, 0, { seed: 21, run: 0.24, w: 1.4, life: 0.7 }); F.chmHey = T + 1.5; });
  }
  if (J.chairUp) at('cu', T0 + J.chairUp, T => { if (C && C.t0 != null) C.up = T; play('chmPull', T, { g: 0.4 }); play('chmWhir', T + 0.06, { L: 0.5, n: 2, g: 0.6 }); play('chmChairDown', T + CHM_CU, { g: 0.4 }); play('chmSit', T + 1.1, { g: 1 }); });
  return true;
}
// a glint, down the blade from the guard to the point
FX_KINDS.chmGlint = (q, e, u, dt) => { const F = View.F; if (F !== e.F) return; const S = chmSwordAt(F, F.t); if (!S) return; const k = smooth(clamp(dt / 0.3, 0, 1)), r = lerp(8, CHM_REACH, k), x = Math.round(S.x + Math.cos(S.a * D2R) * r), y = Math.round(S.y + Math.sin(S.a * D2R) * r), l = Math.round((k < 1 ? 5 : 11 * (1 - (dt - 0.3) / 0.12)) + 1); q.fillStyle = '#ffffff'; q.fillRect(x - l, y, l * 2 + 1, 1); q.fillRect(x, y - l, 1, l * 2 + 1); q.fillRect(x - 1, y - 1, 3, 3); };
function chm2On(V, F, e, t) {
  if (e.type === 'chmAge') { const id = CHM_DAY[e.age]; if (chmDays(F) && F.chmTo !== id && Stage.field !== id && !(F.chm.ninety && F.chmTo)) chmFade(t, 0.5, id); if (F.chm.ninety || e.age === 0) F.chmUn = 1; }
  if (e.type === 'chmOpen' && e.unit) V.num(e.unit, null, 0, 'WIDE OPEN', 'haste', t);
}
// the music gets out of the way
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = typeof View !== 'undefined' && View.F, k = d0.apply(this, arguments); if (!F || !F.chm || F.over) return k; const a = F.act; if (a && a.id === 'chmNinety' && a.sf) { const s = F.t - a.t0, T = a.sf.kd.Tt || [], Z = T[8] || 99; if ((s > 1.4 && s < 4.6) || (s > (T[7] || 98) + 0.5 && s < Z + 0.45)) return k * 0.14; } return k; }; }

// ================================================================ THE CAMERA
function chm2Cam(V, a, t, c) {
  const J = a.sf && a.sf.kd; if (!J) return undefined; const F = V.F, s = ygtT(a, t), H = chmStage(F), v = V.of(a.actor); if (!H.length || !v) return undefined;
  // who's this, then: closer, to see her face
  if (J.turn) { const q = J.turn.find(q => s > q.T + 0.42 && s < q.T + 0.1 + 0.34 + CHM_FIND[q.to] - 0.3); if (q) return sfkFrame(V, a, t, c, v.x - 128, v.x + 92, { z: 2.1, y: v.y + 18, up: 66, ease: 4.4, from: 0.1 }); }
  // it's up in the air: room for it, and for her looking at you
  { const e = (a.sf.sw || []).find(e => e[1] === 'f' && e[2].h > 90 && s > e[0] - 0.34 && s < e[2].to + 0.16); if (e) return sfkFrame(V, a, t, c, Math.min(...H.map(h => h.x)) - 44, v.x + 74, { z: 1.32, y: 342, up: 150, ease: 5, stay: 9 }); }
  if (J.m !== 'ninety') return undefined; if (chmStill()) return null; const T = J.Tt, x0 = Math.min(...H.map(h => h.x)) - 70, y1 = chmFloor(H);
  if (s < 1.3) return sfkFrame(V, a, t, c, v.x - 260, v.x + 90, { z: 1.4, y: y1, up: 140, ease: 3, from: 0.1 });
  // all of the beach, while it gets dark and they get up. Then her
  if (s < 3.25) return sfkFrame(V, a, t, c, 222, 636, { z: 1.52, y: v.y + 20, up: 118, ease: 3 }); if (s < 4.5) { const k = smooth(clamp((s - 3.25) / 1.2, 0, 1)); return sfkFrame(V, a, t, c, v.x - lerp(130, 96, k), v.x + 100, { z: lerp(2.4, 2.9, k), y: v.y + 6, up: 58, ease: 3.6 }); }
  const L = J.last, far = s < T[0] ? Math.max(v.x + 60, 420) : s < T[4] ? 470 : s < T[7] ? 440 : 400, z = clamp(AW / (far - x0), 1, s < T[4] ? 1.3 : s < T[7] ? 1.45 : 1.8), wide = s > T[8] + 0.4; if (wide) return sfkFrame(V, a, t, c, 0, AW, { z: 1, y: 360, up: 180, ease: 7, stay: 3.4 }); void L; return sfkFrame(V, a, t, c, x0, far, { z, y: y1, up: 180 / z, ease: s < T[0] ? 7 : 3.4 });
}
