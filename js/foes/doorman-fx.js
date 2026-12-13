'use strict';
// THE DOORMAN'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: doorman-moves.js; body: doorman.js).
//
// What's his own: oak, which splinters and lies about afterwards; a slab of firelight on the ash in the shape of the doorway; the air a
// door shoves out in front of it, door-shaped; and the mark its bottom edge scrapes when it swings.

const DMF_OAK = ['#b07a4c', '#8a5c38', '#54341f', '#2d1a10'], DMF_HOT = ['#fff0b8', '#ffc050', '#ff7a1c', '#a82c08'], DMF_BRASS = ['#fff6cc', '#ffc94a', '#b87a18', '#5a3408'], DMF_ASH = ['#86685e', '#5c423c', '#382622'], DMF_SMK = ['#5c5054', '#3c3438', '#241e22'];

// ---------------------------------------------------------------- where things are
const dmnAt = (v, q) => ({ x: v.x + View.dirOf(v.u) * q.x, y: v.y + (v.lift || 0) + q.y }), dmnPt = (v, pick) => (v.dmnG ? dmnAt(v, pick(v.dmnG)) : { x: v.x, y: v.y - 45 });

// ---------------------------------------------------------------- the pieces
// splinters of it: thrown, down on the ash, and there a while
FX_KINDS.dmnSplint = (q, e, u, dt) => {
  const end = clamp((u - 0.8) / 0.2, 0, 1); for (let i = 0; i < e.n; i++) {
    if (hash2(i, 9, e.seed) < end) continue; const H = j => hash2(i, j, e.seed), vx = e.dx * e.sp * (0.35 + 0.9 * H(1)) + (H(2) - 0.5) * e.sp * 0.8, vy = -e.sp * (0.35 + 0.75 * H(3)), fy = e.fy + 8 * (H(4) - 0.5), G = 520, T = (-vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, fy - e.y))) / G, s = Math.min(dt, T), x = e.x + vx * s, y = Math.min(fy, e.y + vy * s + G * s * s / 2), L = (2.5 + 6 * H(5)) * (e.big || 1), an = dt < T ? H(6) * 360 + s * 900 * (H(7) - 0.5) : 8 * (H(6) - 0.5), c = Math.cos(an * D2R), n = Math.sin(an * D2R);
    for (let j = -L; j <= L; j++) { const w = L > 5 && Math.abs(j) < L * 0.6 ? 2 : 1; q.fillStyle = DMF_OAK[j > L * 0.3 ? 0 : (i & 3) === 0 ? 2 : 1]; q.fillRect(Math.round(x + c * j), Math.round(y + n * j), 1, w); if (w > 1) { q.fillStyle = DMF_OAK[3]; q.fillRect(Math.round(x + c * j), Math.round(y + n * j) + w, 1, 1); } }
  }
};
// the shape of the door, shoved out through the air in front of it: e.Q its four corners when it landed
FX_KINDS.dmnGust = (q, e, u, dt, t) => {
  const k = easeOut(u), C = { x: (e.Q[0].x + e.Q[2].x) / 2, y: (e.Q[0].y + e.Q[2].y) / 2 }, P = e.Q.map(p => ({ x: C.x + (p.x - C.x) * (1 + 0.45 * k) + e.dx * k, y: Math.min(e.fy, C.y + (p.y - C.y) * (1 + 0.2 * k)) })), f = smooth(clamp(u * 1.35 - 0.2, 0, 1));
  for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], n = i & 1 ? 8 : 5; for (let j = 0; j < n; j++) { const z = (j + 0.5) / n; krCloud(q, lerp(a.x, b.x, z), lerp(a.y, b.y, z), 7 + 3 * k + 2 * hash2(i, j, 4), f, DMF_ASH, i * 5 + j, t); } }
};
// light out of the doorway, lying on the ash in the shape of it; it goes as wide as the door is open
FX_KINDS.dmnSpill = (q, e) => {
  const v = e.v, G = v.dmnG, p = v.dmnP; if (!G || !p || v.u.down && p.th < 0.2 && p.gl < 0.05) return; const o = clamp((Math.abs(p.op) - 4) / 70, 0, 1) * clamp(p.gl * 1.4, 0, 1) * (v.alpha == null ? 1 : v.alpha); if (o < 0.03) return;
  const A = dmnAt(v, G.at(0, 1)), B = dmnAt(v, G.at(1, 1)), d = View.dirOf(v.u), L = 96, T = hmlTile()[1]; for (let j = 0; j < L; j++) {
    const k = j / L, x = lerp(A.x, B.x, 0.5) + d * (j + 4), w = 8 + 13 * k, y = lerp(A.y, B.y, 0.5) + 2 + 6 * k, al = o * 0.52 * Math.pow(1 - k, 1.3); if (al < 0.02) continue; q.globalAlpha = al; q.fillStyle = k < 0.3 ? '#ffb050' : k < 0.65 ? '#f07a20' : '#c04810'; for (let i = -w; i <= w; i++) { if (Math.abs(i) > w - 3 && T[((i + 960 | 0) % 96) * 96 + (Math.round(x) + 960) % 96] > 0.5) continue; q.fillRect(Math.round(x + i * 0.35 * d), Math.round(y + i * 0.5), 1, 1); } } q.globalAlpha = 1;
};
// the breath of fire: one long body of it out of the doorway, hottest in the middle, torn along its top; it goes out from the door's end
FX_KINDS.dmnBreath = (q, e, u, dt) => {
  const [N1, N2] = hmlTile(), v = e.v, d = e.d, O = dmnPt(v, G => G.at(0.2, 0.5)), top = dmnPt(v, G => G.at(0.4, 0.05)).y, bot = dmnPt(v, G => G.at(0.4, 0.97)).y, L = Math.max(60, (e.x1 - O.x) * d + 54), F = L * easeOut(clamp(dt / 0.16, 0, 1)), B = L * 1.1 * Math.pow(clamp((dt - 0.36) / 0.34, 0, 1), 1.5), my = (top + bot) / 2, hh = (bot - top) / 2, z1 = dt * 620, z2 = dt * 380;
  for (let j = 0; j < F + 10; j++) {
    const k = j / L, X = Math.round(O.x + d * j), m = lerp(my, e.y1 - 30, smooth(k)) - 5 * Math.sin(k * 5 + dt * 14) * k, h = hh * (0.94 + 0.2 * Math.sin(k * 6.4 + 0.4 - dt * 22) + 0.1 * k), fr = clamp((F - j) / 26, -0.4, 1), ba = clamp((j - B) / 34, -0.6, 1); let run = -1, y0 = 0;
    for (let y = Math.round(m - h - 14); y <= Math.min(e.fy, m + h + 4) + 1; y++) {
      let c = -1; if (y <= Math.min(e.fy, m + h + 4)) { const w = (y - m) / h, n = N1[(((y * 0.8 + 960) | 0) % 96) * 96 + (((j * 0.38 - z1 * 0.5) | 0) % 96 + 96) % 96], g = N2[(((y * 1.4 + 960) | 0) % 96) * 96 + (((j * 0.7 - z2) | 0) % 96 + 96) % 96], s = 1.3 - Math.abs(w) * (w < 0 ? 0.86 : 1.02) - k * 0.3 + (n - 0.5) * (0.5 + 0.5 * Math.abs(w) + 0.4 * k) + (g - 0.5) * 0.16 - (1 - fr) * 0.75 - (1 - ba) * 0.95; c = s > 0.94 ? 4 : s > 0.68 ? 3 : s > 0.47 ? 2 : s > 0.32 ? 1 : s > 0.2 ? 0 : -1; }
      if (c !== run) { if (run >= 0) { q.fillStyle = DMF_FIRE[run]; q.fillRect(X, y0, 1, y - y0); } run = c; y0 = y; }
    }
  }
};
const DMF_FIRE = ['#5a1004', '#922806', '#b4460a', '#c45c10', '#d0802c'];
// what it leaves on the ground: one long burnt tongue, hot at its edges while it cools
FX_KINDS.dmnScorch = (q, e, u, dt) => {
  const T = hmlTile()[0], g = easeOut(clamp(dt / 0.18, 0, 1)), hot = 1 - clamp(dt / 1.6, 0, 1), end = clamp(u * 2.5 - 1.5, 0, 1), L = Math.abs(e.x1 - e.x), d = Math.sign(e.x1 - e.x); for (let j = 0; j < L * g; j++) { const k = j / L, w = (5 + 6 * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.1))) * (1 - 0.5 * k * k), y = lerp(e.y, e.y1, k); for (let i = -w; i <= w; i++) { const X = Math.round(e.x + d * j), Y = Math.round(y + i), n = T[((Y * 3 + 960) % 96) * 96 + (X + 960) % 96], r = 1 - Math.abs(i) / w + (n - 0.5) * 0.8 - end; if (r < 0.1) continue; if (r < 0.3 && hot > 0.05) { q.globalAlpha = hot; q.fillStyle = hot > 0.6 ? '#ff8a24' : '#c23a08'; } else { q.globalAlpha = 0.55 * (1 - end); q.fillStyle = '#140a0a'; } q.fillRect(X, Y, 1, 1); } } q.globalAlpha = 1;
};
// his knuckles on it: short brass strokes going out from the knocker, the way you'd draw a sound
FX_KINDS.dmnKnock = (q, e, u) => { const k = easeOut(u); for (let i = 0; i < 3; i++) { const r = 9 + i * 7 + 15 * k, s = 30 - 5 * i; for (let a = -s; a <= s; a += 2.2) { const w = (1 - u) * (i === 1 ? 2.4 : 1.6) * Math.cos(a / s * Math.PI / 2); if (w < 0.4) continue; const b = (e.d > 0 ? 0 : 180) + a, x = e.x + Math.cos(b * D2R) * r, y = e.y + Math.sin(b * D2R) * r * 1.15; q.fillStyle = DMF_BRASS[w > 1.5 ? 0 : u < 0.5 ? 1 : 2]; q.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(w)); } } };
// the mark the bottom of the door leaves as it swings, or the whole door as it slides: e.P(t) [points], while there are any
FX_KINDS.dmnScrape = (q, e, u, dt, t) => {
  const H = e.H || (e.H = []), p = t <= e.s1 ? e.P(t) : null; if (p) { const l = H[H.length - 1]; if (!l || Math.hypot(p[0].x - l.p[0].x, p[0].y - l.p[0].y) > 1.4) H.push({ p, t, cut: !l || t - l.t > 0.12 }); } const end = clamp(u * 2 - 1, 0, 1);
  for (let i = 1; i < H.length; i++) { if (H[i].cut) continue; const A = H[i - 1], B = H[i], hot = e.hot ? 1 - clamp((t - B.t) / 0.9, 0, 1) : 0; for (let m = 0; m < B.p.length; m++) { const a = A.p[m], b = B.p[m], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y))); for (let j = 0; j < n; j++) { if (hash2(i, j, m) < 0.18 + end) continue; const x = Math.round(lerp(a.x, b.x, j / n)), y = Math.round(lerp(a.y, b.y, j / n)); q.globalAlpha = 0.6 * (1 - end); q.fillStyle = '#1c100e'; q.fillRect(x, y, 2, 1); q.globalAlpha = 0.4 * (1 - end); q.fillStyle = '#d0a894'; q.fillRect(x, y + 1, 1, 1); if (hot > 0.05 && hash2(i, j, m + 4) < hot) { q.globalAlpha = hot; q.fillStyle = hot > 0.6 ? '#ffc050' : '#e0500c'; q.fillRect(x, y, 2, 1); } } } } q.globalAlpha = 1;
};
// the ash a sliding door throws up: a wave at its front, and one long cloud behind that rolls and settles
FX_KINDS.dmnPlume = (q, e, u, dt, t) => {
  const H = e.H || (e.H = []), p = t <= e.s1 ? e.P(t) : null; if (p) { const l = H[H.length - 1], n = l ? Math.floor(Math.hypot(p.x - l.x, p.y - l.y) / 6) : 1; for (let i = 1; i <= n; i++) H.push(l ? { x: lerp(l.x, p.x, i / n), y: lerp(l.y, p.y, i / n), t: lerp(l.t, t, i / n), v: p.v } : { x: p.x, y: p.y, t, v: p.v }); } while (H.length && t - H[0].t > 0.95) H.shift();
  H.forEach(h => { const k = (t - h.t) / 0.95, s = Math.round(h.x / 6) & 15, r = (5 + 10 * easeOut(k) + (s % 5)) * clamp(h.v, 0.2, 1); krCloud(q, h.x + ((s * 7) % 9) - 4, h.y - 3 - (12 + s) * easeOut(k) * clamp(h.v, 0, 1), r, smooth(clamp(k * 1.25 - 0.12, 0, 1)), DMF_ASH, s + 2, t); });
  if (p && p.v > 0.25) for (let i = 0; i < 12; i++) { const z = (t * 5.5 + i * 0.618) % 1, o = hash2(i, 1, 7), x = p.fx + p.d * (4 + 22 * z * (0.5 + o)), y = p.y + (o - 0.5) * 16 - 24 * z * (1 - z * 0.75) * (0.6 + o) * p.v, w = z < 0.4 ? 3 : 2; q.fillStyle = DMF_ASH[z < 0.35 ? 0 : z < 0.7 ? 1 : 2]; q.fillRect(Math.round(x - p.d * 3), Math.round(y), w + 2, w); q.fillRect(Math.round(x), Math.round(y - 1), w, w); }
};
FX_KINDS.dmnPuff = (q, e, u, dt) => { const k = easeOut(u); krCloud(q, e.x + (e.dx || 0) * k, e.y + (e.dy || 0) * k, e.r * (0.55 + 0.75 * k), smooth(clamp(u * 1.3 - 0.3, 0, 1)) * 0.98, e.T || DMF_ASH, e.seed, dt); };
const dmnPuffs = (x, y, T, n, r, o = {}) => { for (let i = 0; i < n; i++) { const H = j => hash2(i, j, 3 + (Math.round(x) & 31)), w = n > 1 ? i / (n - 1) * 2 - 1 : 0; Fx.kind('dmnPuff', { x: x + w * r * 0.5, y: y - r * 0.3 * H(1), dx: w * r * (o.wide || 1.3) + (o.dx || 0), dy: (o.dy == null ? -r * 0.7 : o.dy) * (0.5 + H(2)), r: r * (0.42 + 0.25 * H(3)), t0: T + 0.02 * H(4), life: (o.life || 0.7) * (0.8 + 0.4 * H(5)), seed: i + 5, T: o.T, floor: !!o.floor }); } };
// behind whoever it hits, so they are seen taking it
FX_FLOOR.add('dmnGust'); FX_FLOOR.add('dmnBreath');
const dmnQuad = v => [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => dmnPt(v, G => G.at(a, b)));

// ---------------------------------------------------------------- his moves
ART.doorman.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v) return;
  const id = a.id, T0 = a.t0, u = a.actor, live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), shake = (t0, amp, len = 0.14, d = 0) => { V.shake = { t0, amp, dir: d, len }; }, light = (x, y, r, T, A, life, col = [255, 160, 80]) => V.lights.push({ x, y, r, col, a: A, t0: T, life });
  const tv = b => V.of(b.tgt || a.target), sd = i => (Math.floor(T0 * 17) + i) & 63, splint = (x, y, T, n, sp, o = {}) => Fx.kind('dmnSplint', Object.assign({ x, y, n, sp, dx: dir, fy: v.y + 3, t0: T, life: 3.2, seed: sd(n) }, o)), scrape = (t0, t1) => Fx.kind('dmnScrape', { P: () => [dmnPt(v, G => G.leaf(0.98, 1)), dmnPt(v, G => G.leaf(0.8, 1))], s1: t1, t0, life: 5, floor: true });

  if (id === 'dmanSlam') {
    const b = a.blows[0], L = b ? b.L : T0 + 2.85, h = b && tv(b); if (due('up', T0 + 0.16)) play('dmsLift', T0 + 0.16);
    if (due('pl', T0 + 1.46)) { const p = dmnPt(v, G => G.at(0, 1)); play('dmsSet', T0 + 1.46); dmnPuffs(p.x, p.y, T0 + 1.46, 5, 11, { dy: -5, wide: 2 }); shake(T0 + 1.46, 1.8); }
    if (due('op', T0 + 1.56)) { play('dmsCreak', T0 + 1.54, { d: 0.44 }); scrape(T0 + 1.56, L + 0.1); }
    if (due('af', T0 + 2.1)) play('dmsKeys', T0 + 2.1);
    if (due('sw', L - 0.14)) play('dmsSwing', L - 0.16);
    if (h && live(0) && due('h0', L)) {
      const x = h.u.x - dir * 8, y = h.u.y - 28; play('dmsSlam', L); Fx.kind('dmnGust', { Q: dmnQuad(v), dx: dir * 62, fy: v.y + 4, t0: L + 0.01, life: 0.5 }); Fx.star({ x, y, t0: L, size: 14, floor: true }); splint(x, y - 16, L, 16, 190, { floor: true }); dmnPuffs(x, h.u.y, L + 0.02, 8, 18, { wide: 2.6, dy: -9, life: 0.9, floor: true }); light(x, y, 90, L, 0.14, 0.2, [255, 226, 190]); shake(L, 6.5, 0.32, dir);
    }
    const F = a.dmFace; if (F != null && due('fc', F + 0.08)) { const p = dmnPt(v, G => G.H); play('dmsFace', F + 0.08); Fx.star({ x: p.x, y: p.y, t0: F + 0.08, size: 12 }); splint(p.x, p.y, F + 0.08, 11, 150, { dx: -dir }); Fx.sparks({ x: p.x, y: p.y, dx: -dir, dy: -0.8, n: 9, speed: 140, t0: F + 0.08, tones: DMF_BRASS }); shake(F + 0.08, 4, 0.22, -dir); }
  }
  if (id === 'dmanKnock') {
    const B = a.blows, K = () => dmnPt(v, G => G.leaf(0.49, 0.52)); if (due('up', T0 + 0.14)) play('dmsLift', T0 + 0.14); if (due('ln', T0 + 1.46)) { play('dmsSet', T0 + 1.44, { soft: 1 }); const p = dmnPt(v, G => G.at(0, 1)); dmnPuffs(p.x, p.y, T0 + 1.44, 3, 9, { dy: -4, wide: 1.8 }); }
    [0, 1].forEach(i => { const b = B[i], h = b && tv(b); if (h && live(i) && due('k' + i, b.L)) { const p = K(); play('dmsKnock', b.L, { i }); Fx.kind('dmnKnock', { x: p.x, y: p.y, d: dir, t0: b.L, life: 0.36 }); Fx.star({ x: h.u.x - dir * 5, y: h.u.y - 30, t0: b.L, size: 7 + i, floor: true }); Fx.sparks({ x: p.x, y: p.y, dx: dir, dy: -0.3, n: 7, speed: 110, t0: b.L, tones: DMF_BRASS }); shake(b.L, 2 + 0.5 * i, 0.13, dir); } });
    const c = B[2], h = c && tv(c); if (c) { const L = c.L; if (due('cl', L - 0.4)) play('dmsCloth', L - 0.4); if (due('kw', L - 0.12)) { play('dmsSwing', L - 0.12); scrape(L - 0.12, L + 0.6); }
      if (h && live(2) && due('h2', L)) { const x = h.u.x - dir * 6, y = h.u.y - 27, p = dmnPt(v, G => G.leaf(0.6, 0.6)); play('dmsKick', L); Fx.star({ x, y, t0: L, size: 14, floor: true }); splint(p.x, p.y, L, 22, 250, { big: 1.25, floor: true }); Fx.kind('dmnGust', { Q: dmnQuad(v), dx: dir * 46, fy: v.y + 4, t0: L, life: 0.38 }); dmnPuffs(p.x, v.y, L, 6, 15, { dx: dir * 26, dy: -6, floor: true }); light(x, y, 90, L, 0.15, 0.2, [255, 226, 190]); shake(L, 6.5, 0.3, dir); } }
  }
  if (id === 'dmanDraft') {
    const b = a.blows[0], L = b ? b.L : T0 + 2.35, h = b && tv(b), M = () => dmnPt(v, G => G.mid); if (due('in', T0 + 0.1)) play('dmsLatch', T0 + 0.16); if (due('ht', T0 + 0.42)) play('dmsHeat', T0 + 0.42, { d: L - T0 - 0.5 });
    // what's got in under the door: its light jumping about on the ash, and smoke from along the top
    for (let i = 0; i < 9; i++) { const T = T0 + 0.6 + i * 0.16; if (T < L - 0.1 && due('g' + i, T)) { const p = M(); light(p.x + dir * 12, p.y + 20, 46 + 5 * i, T, 0.1 + 0.03 * i, 0.3, i > 6 ? [255, 230, 180] : [255, 130, 50]); const q = dmnPt(v, G => G.at(hash2(i, 1, 5), -0.06)); Fx.kind('dmnPuff', { x: q.x, y: q.y, dx: -dir * 6, dy: -22, r: 4 + 0.5 * i, t0: T, life: 0.8, seed: i + 2, T: DMF_SMK }); if (i > 2) V.shake = { t0: T, amp: 0.3 + 0.12 * i, dir: 0, len: 0.14 }; } }
    if (due('hs', L - 0.3)) play('dmsDraw', L - 0.34);
    if (due('bl', L - 0.1)) { const E = h || { u: { x: u.x + dir * 200, y: u.y } }; play('dmsBlast', L - 0.1); Fx.kind('dmnBreath', { v, d: dir, x1: E.u.x, y1: E.u.y, fy: Math.max(u.y, E.u.y) + 2, t0: L - 0.1, life: 0.78 }); Fx.kind('dmnScorch', { x: u.x + dir * 44, y: u.y + 2, x1: E.u.x - dir * 24, y1: E.u.y + 2, t0: L - 0.04, life: 6, floor: true }); const p = M(); light(p.x + dir * 30, p.y, 170, L - 0.1, 0.2, 0.75, [255, 170, 80]); shake(L - 0.08, 4, 0.5); dmnPuffs(u.x - dir * 4, u.y, L - 0.04, 5, 14, { dx: -dir * 22, dy: -4 }); }
    if (h && live(0) && due('h0', L)) { const x = h.u.x - dir * 4, y = h.u.y - 28; play('dmsBurn', L); Fx.sparks({ x, y, dx: dir, dy: -0.5, n: 22, speed: 230, t0: L, tones: DMF_HOT, floor: true }); light(x, y, 100, L, 0.12, 0.5, [255, 170, 80]); shake(L, 6, 0.36, dir); dmnPuffs(x, y - 12, L + 0.3, 6, 16, { T: DMF_SMK, dy: -24, life: 1, floor: true }); }
    if (a.done && due('sh', a.lastL + 0.9)) { const T = a.lastL + 0.9, p = M(); play('dmsShut', T); dmnPuffs(p.x, u.y, T, 5, 11, { dy: -4, wide: 2 }); shake(T, 2.2); }
  }
  if (id === 'dmanRide' && a.blows.length) {
    const E = a.blows[a.blows.length - 1].L, R = dmnRide(v, a), end = Math.min(E + 1.55, R.end), pos = s => { const c = dmnRideAt(R, holdClock(a, s)), p = v.dmnP || {}; return { x: c.x + dir * 14, y: u && v.y + 1, fx: c.vx * dir >= 0 ? c.x + dir * 90 : c.x + dir * 6, v: clamp(Math.abs(c.vx) / 260, 0, 1), d: Math.sign(c.vx) || dir }; };
    if (due('tl', T0 + 0.3)) play('dmsCreak', T0 + 0.1, { d: 0.22 }); if (due('fl', T0 + 0.54)) { const T = T0 + 0.54; play('dmsFlat', T); dmnPuffs(u.x + dir * 50, u.y, T, 11, 17, { wide: 3.4, dy: -10, life: 0.9 }); shake(T, 4, 0.24); splint(u.x + dir * 50, u.y - 8, T, 5, 80); }
    if (due('hp', T0 + 1.26)) play('dmsCloth', T0 + 1.26); if (due('on', T0 + 1.56)) { play('dmsSet', T0 + 1.56); dmnPuffs(u.x + dir * 60, u.y, T0 + 1.56, 6, 12, { wide: 3 }); shake(T0 + 1.56, 2.6); }
    if (due('go', T0 + 1.5)) { play('dmsSlide', T0 + 1.52, { d: end - T0 - 1.5 }); Fx.kind('dmnPlume', { P: pos, s1: end - 0.08, t0: T0 + 1.5, life: end - T0 - 0.4 }); Fx.kind('dmnScrape', { P: s => { const p = pos(s); return p.v > 0.06 ? [{ x: p.x, y: v.y }, { x: p.x, y: v.y - 14 }] : null; }, s1: end, t0: T0 + 1.5, life: 6, floor: true, hot: 1 }); }
    a.blows.forEach((b, i) => { const h = tv(b); if (h && live(i) && due('h' + i, b.L)) { const x = h.u.x - dir * 6, y = h.u.y - 14; play('dmsShin', b.L, { i }); Fx.star({ x, y, t0: b.L, size: 10 + i, floor: true }); splint(x, y, b.L, 8, 170, { fy: h.u.y + 3, floor: true }); Fx.sparks({ x, y: y + 6, dx: dir, dy: -0.9, n: 10, speed: 170, t0: b.L, tones: DMF_HOT, floor: true }); dmnPuffs(x, h.u.y, b.L, 5, 14, { dx: dir * 20, dy: -14, floor: true }); light(x, y, 70, b.L, 0.14, 0.2); shake(b.L, 3.2 + 0.7 * i, 0.18, dir); } });
    if (a.done && due('of', a.lastL + 1.98)) { play('dmsSet', a.lastL + 1.98, { soft: 1 }); Fx.dust({ x: u.x, y: u.y, dir, n: 4, t0: a.lastL + 1.98 }); } if (a.done && due('pk', a.lastL + 2.1)) play('dmsLift', a.lastL + 2.1); if (a.done && due('st', a.lastL + 2.5)) play('dmsSet', a.lastL + 2.5, { soft: 1 });
  }
  if (id === 'dmanLet') {
    if (due('lt', T0 + 0.18)) play('dmsLatch', T0 + 0.2); if (due('op', T0 + 0.36)) { play('dmsCreak', T0 + 0.34, { d: 0.3 }); scrape(T0 + 0.34, T0 + 2.0); } if (due('wh', T0 + 0.56)) { play('dmsHeat', T0 + 0.5, { d: 0.9, soft: 1 }); const p = dmnPt(v, G => G.mid); light(p.x + dir * 10, p.y, 110, T0 + 0.5, 0.3, 1.2, [255, 140, 60]); }
    if (due('sh', T0 + 1.9)) { const p = dmnPt(v, G => G.mid); play('dmsShut', T0 + 1.9); dmnPuffs(p.x, u.y, T0 + 1.9, 5, 11, { dy: -4, wide: 2 }); shake(T0 + 1.9, 2.2); }
    V.F.units.filter(o => o.kind === 'jackal' && o.side === u.side && !o.down && !o.broken).forEach((o, i) => { const w = V.of(o); if (!w || !due('j' + i, T0 + 0.05)) return; w.dmnThru = { a, v, i, t0: T0 + 0.05 + 0.04 * i, out: T0 + DMAN_LET + 0.05 + 0.24 * i }; });
  }
};

// ---------------------------------------------------------------- jackals through the door
// Off round the back of it, and out of the light at a run. Where one is s seconds after it set off
function dmnThruAt(w, t) {
  const S = w.dmnThru, u = w.u, v = S.v, d = View.dirOf(u), D = v.u.x + d * 30, y = v.u.y, s = t - S.t0, I = S.out - S.t0 - 0.14; if (s < 0) return { x: u.x, y: u.y, al: 1, sp: 0, f: 0 };
  if (t < S.out) { const k = clamp((s - 0.08) / (I - 0.08), 0, 1), e = smooth(k); return { x: lerp(u.x, D - d * 24, e), y: lerp(u.y, y - 9, smooth(clamp(k * 1.8, 0, 1))), al: 1 - clamp((s - I + 0.12) / 0.12, 0, 1), sp: smooth(clamp(s / 0.14, 0, 1)), f: s > 0.09 ? 1 : 0, yw: 40 * (1 - Math.abs(clamp(s / 0.18, 0, 1) * 2 - 1)) }; }
  const k = clamp((t - S.out) / 0.52, 0, 1), e = 1 - Math.pow(1 - k, 2.2); return { x: lerp(D, u.x, e), y: lerp(y + 1, u.y, smooth(k)), up: 15 * Math.sin(Math.PI * clamp(k / 0.5, 0, 1)), al: clamp((t - S.out) / 0.05, 0, 1), sp: 1 - smooth(clamp((k - 0.75) / 0.25, 0, 1)), f: 0, out: k };
}
{
  const st0 = ART.jackal.state;
  ART.jackal.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a); const S = v.dmnThru; if (!S) return; if (t > S.out + 0.55 || v.u.down || a && a.actor === v.u) { v.dmnThru = null; return; }
    const c = dmnThruAt(v, t), G = S.g || (S.g = { d: 0, x: v.x, y: v.y }); G.d += Math.abs(c.x - G.x); G.x = c.x; v.x = Math.round(c.x); v.y = Math.round(c.y); v.lift = -(c.up || 0); v.alpha *= c.al; p.run = Math.max(p.run || 0, c.sp); p.gal = Math.max(p.gal || 0, c.sp); if (c.yw) p.yaw = (p.yaw || 0) + c.yw; p.gait = Math.round(G.d / 15 * 8) / 8; p.lean = lerp(p.lean || 0, 4, c.sp); p.neck = lerp(p.neck || 0, -14, c.sp); p.tail = lerp(p.tail || 0, 26, c.sp); p.ear = lerp(p.ear || 0, 0.9, c.sp); if (c.f && 'fl' in p) { p.fl = 1; v.flip = true; } if (c.out != null) { p.fire = Math.max(p.fire || 0, 1 - smooth(c.out)); const l = smooth(clamp((c.up || 0) / 8, 0, 1)); p.reach = Math.max(p.reach || 0, 0.8 * l); p.push = Math.max(p.push || 0, 0.8 * l); }
    if (c.out != null && !S.did) { S.did = true; const d = View.dirOf(v.u); Sfx.play('dmsThrough', 0, { i: S.i }); Fx.sparks({ x: c.x, y: c.y - 24, dx: d, dy: -0.6, n: 16, speed: 190, t0: t, tones: DMF_HOT }); for (let i = 0; i < 5; i++) Fx.kind('dmnPuff', { x: c.x, y: c.y - 14 - 7 * i, dx: d * (26 - 4 * i), dy: -8, r: 9 - i, t0: t, life: 0.34, seed: i + 3, T: ['#ffc050', '#f07a1c', '#a82c08'] }); View.lights.push({ x: c.x, y: c.y - 20, r: 70, col: [255, 150, 60], a: 0.3, t0: t, life: 0.3 }); View.num(v.u, null, 0, 'RUNNING START', 'weak', t + 0.3); }
    if (c.sp > 0.5 && Math.floor(G.d / 24) !== S.st) { S.st = Math.floor(G.d / 24); Fx.dust({ x: v.x, y: v.y, dir: c.f ? View.dirOf(v.u) : -View.dirOf(v.u), n: 2, t0: t }); }
  };
}

// ---------------------------------------------------------------- what happens outside his own moves
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), u = e.unit, T = e.t, v = u && this.of(u); if (!v || !String(e.type).startsWith('dman')) return r; const d = this.dirOf(u), P = (a, b) => dmnPt(v, G => G.leaf(a, b)), splint = (p, n, sp, dx, big = 1) => Fx.kind('dmnSplint', { x: p.x, y: p.y, n, sp, dx, fy: u.y + 3, t0: T, life: 1.9, seed: Math.floor(T * 13) & 63, big });
    if (e.type === 'dmanTake') {
      const p = P(0.55, 0.5); if (e.n < 2) { v.dmnKnock = { t: T, k: e.n ? 0.7 : 1 }; Sfx.play('dmsThunk', 0, { n: e.n }); splint(p, 3, 110, d); Fx.sparks({ x: p.x, y: p.y, dx: d, dy: -0.5, n: 5, speed: 90, t0: T, tones: DMF_BRASS }); }
      else if (!u.broken) { if (!v.dmnIn || T - v.dmnIn > 0.45) v.dmnIn = T; const c = { x: v.x, y: v.y - 50 }; Sfx.play('dmsGotIn', 0); splint(P(0.8, 0.4), 14, 210, -d, 1.2); Fx.star({ x: c.x, y: c.y, t0: T, size: 13 }); this.lights.push({ x: c.x, y: c.y, r: 100, col: [255, 220, 170], a: 0.4, t0: T, life: 0.3 }); }
    }
    if (e.type === 'dmanMove' && !u.down) { Sfx.play('dmsCreak', 0.05, { d: e.n > 1 ? 0.34 : 0.2, soft: 1 }); if (e.n > 1) this.num(u, null, 0, 'DOOR OPEN', 'weak', T + 0.1); Fx.kind('dmnScrape', { P: () => [P(0.98, 1)], s1: T + 0.9, t0: T, life: 3, floor: true }); }
    if (e.type === 'dmanShut') { Sfx.play('dmsShut', 0.12); const p = dmnPt(v, G => G.mid); dmnPuffs(p.x, u.y, T + 0.14, 6, 12, { dy: -5, wide: 2.2 }); this.shake = { t0: T + 0.13, amp: 2.6, dir: 0, len: 0.16 }; }
    if (e.type === 'dmanFace') { v.hit = { t0: T + 0.15, amp: 4, dir: -d, fl: 0.5, hold: 0.03 }; if (e.dmg) this.num(u, null, 0, e.dmg, 'counter', T + 0.17); this.num(u, null, 0, 'DOOR OPEN', 'weak', T + 0.55); }
    if (e.type === 'dmanLit') { const p = P(0.6, 0.4); Sfx.play('dmsLight', 0); Fx.sparks({ x: p.x, y: p.y, dx: 0, dy: -1, n: 16, speed: 150, t0: T, tones: DMF_HOT }); this.lights.push({ x: p.x, y: p.y, r: 90, col: [255, 150, 60], a: 0.4, t0: T, life: 0.5 }); this.num(u, null, 0, 'DOOR ON FIRE', 'weak', T + 0.1); }
    if (e.type === 'dmanOut') { const p = P(0.6, 0.4); if (!e.own) Sfx.play('dmsDouse', 0); dmnPuffs(p.x, p.y, T, 7, 15, { T: e.own ? DMF_SMK : ['#f0ecf4', '#c4bccc', '#8c8494'], dy: -26, life: 1 }); this.num(u, null, 0, 'FIRE OUT', 'weak', T + 0.05); }
    return r;
  };
  const up0 = View.update;
  View.update = function (t) {
    const r = up0.call(this, t); if (!this.F) return r;
    for (const u of this.F.units) {
      if (u.kind !== 'doorman') continue; const v = this.of(u); if (!v || !v.dmnG) continue; const p = v.dmnP, G = v.dmnG, d = this.dirOf(u); if (v.dmnSp !== this.F) { v.dmnSp = this.F; Fx.kind('dmnSpill', { v, t0: t, life: 1e6, floor: true }); }
      // every step of a man carrying his front door: a boot, a puff, and the keys
      const H = v.dmnFt || (v.dmnFt = { A: 0, B: 0 }); if (!u.down && p.go > 0.4) for (const k of ['A', 'B']) { const h = k === 'A' ? p.Ay : p.By; if (H[k] > 3 && h <= 1) { H[k] = 0; const f = dmnAt(v, k === 'A' ? G.n.F : G.b.F); Sfx.play('dmsStep', 0, { i: k === 'A' ? 0 : 1 }); Fx.dust({ x: f.x, y: v.y, dir: -d, n: 3, t0: t }); this.shake = { t0: t, amp: 0.7, dir: 0, len: 0.08 }; } H[k] = Math.max(H[k], h); } else H.A = H.B = 0;
      if (u.down) continue; const busy = this.F.act && this.F.act.actor === u;
      // on fire: smoke off the top, and its light on him
      if (v.dmnLit > 0.4 && t - (v.dmnSmk || 0) > 0.2) { v.dmnSmk = t; const q = dmnPt(v, g => g.leaf(0.3 + 0.6 * hash2(Math.floor(t * 5), 1, 3), 0)); Fx.kind('dmnPuff', { x: q.x, y: q.y - 14, dx: -d * 8, dy: -30, r: 6, t0: t, life: 0.9, seed: Math.floor(t * 5) & 31, T: DMF_SMK }); this.lights.push({ x: q.x, y: q.y + 30, r: 70, col: [255, 140, 50], a: 0.13 + 0.05 * hash2(Math.floor(t * 5), 2, 3), t0: t, life: 0.26 }); }
      const C = (t + u.id * 2.3) % 8.2, idle = !busy && !u.dmN && !u.dmLit && !u.broken; if (idle) for (const s of [4.5, 4.98, 5.46, 5.94, 6.42]) if (v.dmnC < s && C >= s) Sfx.play('dmsRub', 0); v.dmnC = C; const ai = !busy && v.dmnAim && v.dmnAim.k > 0.75; if (ai && !v.dmnEy) Sfx.play('dmsSlot', 0); v.dmnEy = ai;
    }
    return r;
  };
}

// ---------------------------------------------------------------- his entrance and his fall
// A front door, shut, stood on the ash with no house round it. There's firelight in it. It opens, and he's crouched in there looking
// out. He shuts it. Then he stands up behind it, and comes round. (It never moves, and he never goes through it: plan 46, 2026-12-13.)
const dmnBase = (V, v, t, n, r, o) => { const p = dmnPt(v, G => G.at(0.5, 1)); dmnPuffs(p.x, p.y, t, n, r, Object.assign({ dy: -5, wide: 2 }, o)); }, dmnFoot = (i, x) => (V, v, t) => { Sfx.play('dmsStep', 0, { i }); Fx.dust({ x: v.u.x + V.dirOf(v.u) * x, y: v.u.y - (x > 0 ? 6 : 0), dir: -V.dirOf(v.u), n: 3, t0: t, floor: true }); };
ARRIVE.doorman = {
  len: 3.75, there: true, keys: [[0, 'enShut', 0], [0.3, 'enShut', 0], [0.64, 'enHot', 0.32], [1.0, 'enOpen', 0.32], [1.26, 'enPeer', 0.24], [1.44, 'enPeer', 0], [1.66, 'enPeerB', 0.2], [1.82, 'enPeerB', 0], [2.08, 'enIn', 0.24, 'in'], [2.26, 'enIn', 0], [2.66, 'enUp', 0.38], [2.84, 'enUp', 0], [3.08, 'enRound', 0.24], [3.36, 'idle', 0.28], [3.75, 'idle', 0]],
  cues: [[0.36, () => Sfx.play('dmsHeat', 0, { d: 0.7, soft: 1 })], [0.6, () => Sfx.play('dmsLatch')], [0.7, () => Sfx.play('dmsCreak', 0, { d: 0.32 })], [2.07, (V, v, t) => { Sfx.play('dmsShut'); V.shake = { t0: t, amp: 2, dir: 0, len: 0.14 }; dmnBase(V, v, t, 5, 11); }], [2.36, () => Sfx.play('dmsCloth')], [2.64, () => Sfx.play('dmsSet', 0, { soft: 1 })], [3.08, dmnFoot(0, 2)], [3.34, dmnFoot(1, -20)], [3.42, () => Sfx.play('dmsKeys', 0, { soft: 1 })]],
};
// Beaten, he looks at the door. He goes round behind it and gets down. The light comes up in it, and goes out. Then it falls over, and there's nobody there.
FALL.doorman = {
  len: 4.15, lie: 0.5, keys: [[0, 'dmStruck', 0.1, 'out'], [0.3, 'dmStruck', 0], [0.62, 'dmLook', 0.3], [0.9, 'dmLook', 0], [1.16, 'bhGo', 0.26], [1.42, 'bhUp', 0.26], [1.66, 'bhUp', 0], [1.98, 'bhLow', 0.3], [2.28, 'bhHot', 0.28], [2.5, 'bhHot', 0], [2.78, 'bhGone', 0.26], [3.02, 'bhGone', 0], [3.18, 'dmTip', 0.16], [3.56, 'dmLies', 0.38, 'in'], [4.15, 'dmLies', 0]],
  cues: [[0.0, (V, v, t) => { const p = dmnPt(v, G => G.leaf(0.7, 0.4)); Sfx.play('dmsGotIn'); Fx.kind('dmnSplint', { x: p.x, y: p.y, n: 14, sp: 190, dx: -V.dirOf(v.u), fy: v.u.y + 3, t0: t, life: 4, seed: 11 }); }], [0.6, () => Sfx.play('dmsShut')], [1.16, dmnFoot(0, 20)], [1.4, () => Sfx.play('dmsStep', 0, { i: 1 })], [1.74, () => Sfx.play('dmsCloth')], [2.0, () => Sfx.play('dmsHeat', 0, { d: 0.5, soft: 1 })],
    [2.12, (V, v, t) => { const p = dmnPt(v, G => G.mid); V.lights.push({ x: p.x, y: p.y, r: 100, col: [255, 160, 70], a: 0.3, t0: t, life: 0.75 }); }], [2.72, () => Sfx.play('dmsLatch')], [3.08, () => Sfx.play('dmsCreak', 0, { d: 0.4, soft: 1 })],
    [3.55, (V, v, t) => { const d = V.dirOf(v.u), p = dmnPt(v, G => G.mid); Sfx.play('dmsFlat'); dmnPuffs(p.x, p.y + 4, t, 12, 18, { wide: 3.2, dy: -11, life: 1, floor: true }); Fx.kind('dmnSplint', { x: p.x, y: p.y, n: 14, sp: 120, dx: d * 0.4, fy: v.u.y + 8, t0: t, life: 4, seed: 5 }); V.shake = { t0: t, amp: 5, dir: 0, len: 0.3 }; }], [3.9, () => Sfx.play('dmsKeys', 0, { soft: 1 })]],
};

// ---------------------------------------------------------------- sounds: oak, iron and hinges
Object.assign(SOUNDS, {
  dmsStep(S, t, o = {}) { const k = o.i ? 0.9 : 1; S.thump(t, { f0: 120 * k, f1: 42, dur: 0.12, gain: 0.32 }); S.burst(t + 0.02, { dur: 0.03, f: 520 * k, q: 1.2, gain: 0.1 }); for (let i = 0; i < 3; i++) S.tone(t + 0.04 + i * 0.03, 0.05, { type: 'triangle', f0: 2300 + 340 * (i * 2 % 3), f1: 2250 + 340 * (i * 2 % 3), gain: 0.012, attack: 0.001 }); },
  dmsLift(S, t) { S.noise(t, 0.24, { filter: 'lowpass', f0: 500, f1: 1100, gain: 0.14, attack: 0.1 }); for (let i = 0; i < 3; i++) S.burst(t + 0.03 + i * 0.07, { dur: 0.02, f: 420 + 90 * i, q: 2.8, gain: 0.16 }); },
  dmsSet(S, t, o = {}) { const g = o.soft ? 0.55 : 1; S.thump(t, { f0: 130, f1: 38, dur: 0.22, gain: 0.5 * g }); S.burst(t, { dur: 0.035, f: 480, q: 1.3, gain: 0.34 * g }); S.burst(t + 0.07, { dur: 0.025, f: 760, q: 1.8, gain: 0.14 * g }); S.noise(t, 0.2, { filter: 'lowpass', f0: 800, f1: 200, gain: 0.12 * g, attack: 0.005 }); },
  dmsCreak(S, t, o = {}) { const d = o.d || 0.4, g = o.soft ? 0.6 : 1, n = Math.round(d * 34); for (let i = 0; i < n; i++) { const k = i / n; S.burst(t + d * Math.pow(k, 0.85), { dur: 0.018, f: 560 + 420 * Math.sin(k * 2.4) + 90 * (i % 3), q: 7, gain: (0.1 + 0.06 * Math.sin(Math.PI * k)) * g }); } S.tone(t, d, { type: 'sawtooth', f0: 210, f1: 330, gain: 0.018 * g, attack: d * 0.4 }); },
  dmsKeys(S, t, o = {}) { const g = o.soft ? 0.6 : 1; for (let i = 0; i < 6; i++) S.tone(t + [0, 0.05, 0.08, 0.15, 0.19, 0.28][i], 0.12, { type: 'triangle', f0: [2600, 3100, 2350, 2900, 3400, 2500][i], f1: [2580, 3080, 2330, 2880, 3380, 2480][i], gain: 0.03 * g, attack: 0.001 }); },
  dmsSwing(S, t) { S.swish(t, { dur: 0.22, f0: 160, fp: 820, f1: 240, q: 0.8, gain: 0.36, peak: 0.75 }); },
  dmsSlam(S, t) { S.thump(t, { f0: 170, f1: 26, dur: 0.5, gain: 0.76 }); S.burst(t, { dur: 0.05, f: 620, q: 0.6, gain: 0.5 }); S.burst(t + 0.03, { dur: 0.03, f: 1300, q: 1.2, gain: 0.24 }); for (const [s, f] of [[0.1, 900], [0.16, 700], [0.25, 980]]) S.burst(t + s, { dur: 0.02, f, q: 2.4, gain: 0.12 }); for (const f of [760, 1240]) S.tone(t + 0.01, 0.3, { type: 'triangle', f0: f, f1: f * 0.98, gain: 0.05, attack: 0.001 }); S.noise(t + 0.02, 0.4, { filter: 'lowpass', f0: 1100, f1: 160, gain: 0.26, attack: 0.01 }); },
  dmsShut(S, t) { S.thump(t, { f0: 150, f1: 36, dur: 0.26, gain: 0.5 }); S.burst(t, { dur: 0.035, f: 560, q: 0.9, gain: 0.38 }); S.burst(t + 0.05, { dur: 0.02, f: 1900, q: 2, gain: 0.14 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.14, attack: 0.005 }); },
  dmsFace(S, t) { S.thump(t, { f0: 210, f1: 60, dur: 0.22, gain: 0.56 }); S.burst(t, { dur: 0.04, f: 820, q: 0.8, gain: 0.44 }); S.tone(t, 0.5, { type: 'triangle', f0: 880, f1: 860, gain: 0.07, attack: 0.001 }); S.tone(t + 0.16, 0.22, { type: 'sawtooth', f0: 150, f1: 96, gain: 0.07, attack: 0.02 }); },
  dmsKnock(S, t, o = {}) { const k = o.i ? 1.09 : 1; S.thump(t, { f0: 240 * k, f1: 90, dur: 0.13, gain: 0.5 }); S.burst(t, { dur: 0.025, f: 900 * k, q: 1.1, gain: 0.4 }); S.tone(t, 0.2, { type: 'triangle', f0: 1180 * k, f1: 1160 * k, gain: 0.07, attack: 0.001 }); S.tone(t + 0.005, 0.12, { type: 'triangle', f0: 430 * k, f1: 400 * k, gain: 0.1, attack: 0.001 }); },
  dmsCloth(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 360, f1: 900, q: 0.8, gain: 0.14, attack: 0.12 }); },
  dmsKick(S, t) { S.thump(t, { f0: 200, f1: 28, dur: 0.42, gain: 0.74 }); S.burst(t, { dur: 0.05, f: 740, q: 0.5, gain: 0.52 }); for (let i = 0; i < 6; i++) S.burst(t + 0.03 + i * 0.035, { dur: 0.018, f: 1100 + 320 * (i * 3 % 5), q: 2.2, gain: 0.2 - 0.025 * i }); S.debris(t + 0.08, 8, 0.4, 500, 1700, 0.06); },
  dmsLatch(S, t) { S.burst(t, { dur: 0.018, f: 2100, q: 2.2, gain: 0.2 }); S.burst(t + 0.07, { dur: 0.022, f: 1300, q: 1.8, gain: 0.26 }); S.tone(t + 0.07, 0.1, { type: 'triangle', f0: 620, f1: 600, gain: 0.05, attack: 0.001 }); },
  dmsHeat(S, t, o = {}) { const d = o.d || 1.6, g = o.soft ? 0.6 : 1; S.noise(t, d, { filter: 'lowpass', f0: 160, f1: 900, gain: 0.26 * g, attack: d * 0.85 }); S.tone(t, d, { type: 'sawtooth', f0: 46, f1: 92, gain: 0.07 * g, attack: d * 0.8 }); for (let i = 0; i < d * 7; i++) S.burst(t + d * Math.sqrt((i + 1) / (d * 7 + 1)), { dur: 0.012, f: 1600 + 900 * (i * 5 % 7) / 7, q: 2, gain: 0.06 * g }); },
  dmsDraw(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 1800, f1: 400, q: 1, gain: 0.2, attack: 0.2 }); },
  dmsBlast(S, t) { S.thump(t, { f0: 130, f1: 22, dur: 0.6, gain: 0.7 }); S.burst(t, { dur: 0.05, f: 700, q: 0.6, gain: 0.34 }); S.noise(t, 0.8, { filter: 'lowpass', f0: 2600, f1: 260, gain: 0.48, attack: 0.03 }); S.noise(t + 0.02, 0.6, { filter: 'bandpass', f0: 500, f1: 1400, q: 0.7, gain: 0.22, attack: 0.06 }); S.tone(t, 0.7, { type: 'sawtooth', f0: 74, f1: 40, gain: 0.1, attack: 0.02 }); },
  dmsBurn(S, t) { S.thump(t, { f0: 150, f1: 34, dur: 0.3, gain: 0.5 }); S.noise(t, 0.5, { filter: 'highpass', f0: 2200, f1: 5200, gain: 0.12, attack: 0.01 }); },
  dmsFlat(S, t) { S.thump(t, { f0: 110, f1: 24, dur: 0.5, gain: 0.7 }); S.burst(t, { dur: 0.06, f: 420, q: 0.5, gain: 0.46 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 1000, f1: 140, gain: 0.3, attack: 0.02 }); S.burst(t + 0.09, { dur: 0.03, f: 640, q: 1.6, gain: 0.2 }); },
  dmsSlide(S, t, o = {}) { const d = o.d || 2.6; S.noise(t, d, { filter: 'bandpass', f0: 300, f1: 760, q: 0.7, gain: 0.26, attack: 0.3 }); S.noise(t, d * 0.6, { filter: 'lowpass', f0: 240, f1: 420, gain: 0.2, attack: 0.2 }); for (let i = 0; i < d * 9; i++) S.burst(t + i / 9 + 0.03 * (i % 3), { dur: 0.02, f: 480 + 150 * (i * 3 % 4), q: 2, gain: 0.06 }); },
  dmsShin(S, t, o = {}) { const k = 1 + 0.08 * (o.i || 0); S.thump(t, { f0: 210 * k, f1: 52, dur: 0.2, gain: 0.54 }); S.burst(t, { dur: 0.03, f: 780 * k, q: 0.9, gain: 0.4 }); S.burst(t + 0.05, { dur: 0.02, f: 1250 * k, q: 2, gain: 0.14 }); },
  dmsThunk(S, t, o = {}) { const k = o.n ? 1.14 : 1; S.thump(t, { f0: 190 * k, f1: 60, dur: 0.16, gain: 0.46 }); S.burst(t, { dur: 0.03, f: 640 * k, q: 1.2, gain: 0.34 }); S.burst(t + 0.06, { dur: 0.018, f: 1500, q: 2.6, gain: 0.08 }); },
  dmsGotIn(S, t) { S.burst(t, { dur: 0.04, f: 900, q: 0.6, gain: 0.42 }); S.thump(t, { f0: 180, f1: 40, dur: 0.26, gain: 0.5 }); S.thump(t + 0.1, { f0: 140, f1: 50, dur: 0.16, gain: 0.3 }); for (let i = 0; i < 4; i++) S.burst(t + 0.04 + i * 0.04, { dur: 0.016, f: 1300 + 300 * (i % 3), q: 2.4, gain: 0.13 }); },
  dmsThrough(S, t, o = {}) { const k = o.i ? 1.12 : 1; S.swish(t, { dur: 0.3, f0: 300, fp: 1300, f1: 420, q: 0.8, gain: 0.3, peak: 0.3 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1800, f1: 300, gain: 0.2, attack: 0.01 }); S.tone(t + 0.04, 0.13, { type: 'sawtooth', f0: 330 * k, f1: 210 * k, gain: 0.07, attack: 0.008 }); },
  dmsLight(S, t) { S.noise(t, 0.5, { filter: 'lowpass', f0: 500, f1: 2000, gain: 0.3, attack: 0.1 }); S.thump(t, { f0: 110, f1: 50, dur: 0.3, gain: 0.3 }); for (let i = 0; i < 6; i++) S.burst(t + 0.1 + i * 0.07, { dur: 0.012, f: 1900 + 300 * (i % 3), q: 2, gain: 0.09 }); },
  dmsDouse(S, t) { S.noise(t, 0.8, { filter: 'highpass', f0: 2600, f1: 6200, gain: 0.2, attack: 0.02 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 1200, f1: 260, gain: 0.2, attack: 0.02 }); },
  dmsWipe(S, t, o = {}) { S.noise(t - 0.0, 0.13, { filter: 'bandpass', f0: o.i & 1 ? 1500 : 1100, f1: o.i & 1 ? 900 : 1500, q: 0.9, gain: 0.2, attack: 0.04 }); },
  dmsRub(S, t) { S.noise(t, 0.16, { filter: 'bandpass', f0: 2600, f1: 3300, q: 2.4, gain: 0.025, attack: 0.07 }); },
  dmsSlot(S, t) { S.burst(t, { dur: 0.015, f: 2500, q: 2.6, gain: 0.12 }); S.tone(t, 0.12, { type: 'triangle', f0: 1500, f1: 1460, gain: 0.03, attack: 0.001 }); },
});
