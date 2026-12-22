'use strict';
// ASH'S SISTER (plan 69): what her moves look like, where they take her, the camera and the sounds. Body: sister.js. Timing: sister-moves.js.
// Only the view: nothing here changes a hit.
//
// Everything is made of one sign, the crown of the sun she wears: a curve with short teeth, inked like a comic, gold at the edge, rose
// under it, violet where it dies. What comes off it always goes UP. One big shape to a move, behind whoever is hit.

const SFX_C = { ink: '#4a1a52', hot: '#ffe6a4', gold: '#eca83c', amber: '#d8702e', rose: '#c44468', plum: '#7a3690', deep: '#46267c' };
const sfxPx = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
const sfxLine = (q, a, b, w, c) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)))); for (let i = 0; i <= n; i++) sfxPx(q, lerp(a.x, b.x, i / n) - (w - 1) / 2, lerp(a.y, b.y, i / n) - (w - 1) / 2, w, w, c); };
const sfxOut = (dt, life, f) => 1 - smooth(clamp((dt - (life - f)) / f, 0, 1));
function sfxGlow(q, x, y, r, c, a) { if (a <= 0.01 || r < 1) return; q.save(); q.globalCompositeOperation = 'lighter'; const g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.5, `rgba(${c},${a * 0.3})`); g.addColorStop(1, `rgba(${c},0)`); q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); q.restore(); }
const SFX_G = '255,190,90', SFX_R = '255,110,120';
// a flat shape with an ink edge, drawn row by row so it stays in pixels
function sfxPoly(q, P, c, ink) {
  if (ink) { sfxPoly(q, P.map(p => ({ x: p.x - 1, y: p.y })), ink); sfxPoly(q, P.map(p => ({ x: p.x + 1, y: p.y })), ink); sfxPoly(q, P.map(p => ({ x: p.x, y: p.y - 1 })), ink); sfxPoly(q, P.map(p => ({ x: p.x, y: p.y + 1 })), ink); }
  let y0 = 1e9, y1 = -1e9; for (const p of P) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } q.fillStyle = c;
  for (let y = Math.floor(y0); y <= y1; y++) { const X = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a.y <= y + 0.5) !== (b.y <= y + 0.5)) X.push(a.x + (y + 0.5 - a.y) / (b.y - a.y) * (b.x - a.x)); } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) { const x = Math.round(X[i]), w = Math.round(X[i + 1]) - x; if (w > 0) q.fillRect(x, y, w, 1); } }
}
// a ribbon of dawn swept round c from a0 to a1 (degrees, down is +), teeth along its outside. W: how thick at its front
function sfxDawn(q, c, rx, ry, a0, a1, W, o = {}) {
  const n = Math.max(10, Math.ceil(Math.abs(a1 - a0) * D2R * rx * 1.15)), tail = o.tail || 0; q.globalAlpha = o.a == null ? 1 : o.a;
  const pt = (k, r) => { const A = lerp(a0, a1, k) * D2R; return { x: c.x + Math.cos(A) * rx * r, y: c.y + Math.sin(A) * ry * r }; };
  const N = Math.max(3, Math.round(Math.abs(a1 - a0) / 17)); if (o.teeth !== 0) for (let i = 0; i < N; i++) { const k = (i + 0.8) / N; if (k < tail) continue; const h = (o.teeth || 0.16) * (0.35 + 0.65 * k) * (i % 2 ? 0.65 : 1), d = 0.32 / N; sfxPoly(q, [pt(k - d, 0.99), pt(k + d * 0.4, 1 + h), pt(k + d, 0.99)], i % 2 ? SFX_C.amber : SFX_C.gold, SFX_C.ink); }
  for (let i = 0; i <= n; i++) {
    const k = i / n; if (k < tail) continue; const w = W * Math.pow(Math.sin(Math.PI * clamp((k - tail) / (1 - tail) * 0.86 + 0.06, 0, 1)), 0.9), A = lerp(a0, a1, k) * D2R, ca = Math.cos(A), sa = Math.sin(A); { const r = 1 + 1.2 / rx; sfxPx(q, c.x + ca * rx * r, c.y + sa * ry * r, 1, 1, SFX_C.ink); }
    for (let j = 0; j < w; j++) { const f = j / Math.max(1, W), g = f + (1 - k) * 0.55, r = 1 - j / rx; sfxPx(q, c.x + ca * rx * r, c.y + sa * ry * r, 1, 1, f < 0.12 && k > 0.35 ? SFX_C.hot : g < 0.42 ? SFX_C.gold : g < 0.66 ? SFX_C.amber : g < 0.95 ? SFX_C.rose : g < 1.2 ? SFX_C.plum : SFX_C.deep); }
  }
  q.globalAlpha = 1;
}
// embers, always up
FX_KINDS.sisMotes = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const H = j => hash2(i, j, e.seed), s = (dt - H(1) * (e.lag || 0.12)) / (0.45 + 0.6 * H(2)); if (s < 0 || s > 1) continue; const x = e.x + (H(3) - 0.5) * e.r * 2 + Math.sin(s * 6 + i) * 3, y = e.y - (e.up || 60) * easeOut(s) * (0.4 + H(4)) - H(5) * (e.h || 6); q.globalAlpha = 1 - s * s; sfxPx(q, x, y, H(6) < 0.3 ? 2 : 1, H(6) < 0.3 ? 2 : 1, s < 0.3 ? SFX_C.hot : s < 0.6 ? SFX_C.gold : SFX_C.rose); } q.globalAlpha = 1; };
// a four pointed glint
FX_KINDS.sisGlint = (q, e, u) => { const r = Math.round(e.r * Math.sin(Math.PI * Math.min(1, u * 1.05))), P = e.at ? e.at() : e; if (!P || r < 1) return; sfxGlow(q, P.x, P.y, r * 2, SFX_G, 0.35); for (let i = -r; i <= r; i++) { const k = 1 - Math.abs(i) / r, w = k > 0.7 ? 2 : 1; sfxPx(q, P.x + i, P.y - w / 2, 1, w, k > 0.4 ? '#ffffff' : SFX_C.gold); sfxPx(q, P.x - w / 2, P.y + i, w, 1, k > 0.4 ? '#ffffff' : SFX_C.gold); } };
// dust behind her feet, warm at its edge
FX_KINDS.sisDust = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const H = j => hash2(i, j, e.seed), k = easeOut(u), R = e.r * (0.4 + 0.5 * H(1)) * (1 - u), x = e.x + (e.d || 0) * k * e.r * (1 + 2.4 * H(2)) + (H(3) - 0.5) * e.r * 1.4, y = e.y - k * e.r * 0.9 * H(4); if (R < 1) continue; q.globalAlpha = 0.75 * (1 - u); for (let j = -R; j <= R; j++) { const w = Math.sqrt(Math.max(0, R * R - j * j)); sfxPx(q, x - w, y + j * 0.7, Math.round(w * 2), 1, j < -R * 0.3 ? '#ffd8b0' : '#b88aa8'); } } q.globalAlpha = 1; };

// ---------------------------------------------------------------- the shapes, one a move
// Three Cuts: a ribbon for each cut
FX_KINDS.sisCut = (q, e, u, dt) => { const g = easeOut(clamp(dt / e.in, 0, 1)), f = smooth(clamp((dt - e.in - 0.03) / (e.life - e.in - 0.03), 0, 1)); sfxDawn(q, { x: e.x, y: e.y }, e.rx, e.ry, e.a0, lerp(e.a0, e.a1, g), e.w * (1 - f * 0.7), { tail: f * 0.96, teeth: e.teeth, a: 1 - f * f * 0.6 }); };
// ... and One More: the sun comes up behind whoever she cuts. Out of the ground, a beat, and it goes up in embers
FX_KINDS.sisSun = (q, e, u, dt, t) => {
  const g = e.slow ? easeOut(clamp(dt / e.slow, 0, 1)) : dt < 0.13 ? easeOut(dt / 0.13) * 1.08 : lerp(1.08, 1, clamp((dt - 0.13) / 0.12, 0, 1)), f = clamp((dt - e.life + 0.42) / 0.42, 0, 1), R = e.r, cy = e.y + 2 + R * 0.9 * (1 - g) + R * 0.12, al = 1;
  sfxGlow(q, e.x, e.y - R * 0.4, R * 1.9, SFX_G, 0.12 * (1 - f)); q.save(); q.beginPath(); q.rect(e.x - 300, e.y - 400, 600, 402); q.clip(); q.globalAlpha = al;
  // the teeth of the crown, breathing
  const N = 11; for (let i = 0; i < N; i++) { const a = Math.PI * (1 - (i + 0.5) / N), h = (i % 2 ? 9 : 16) * (0.8 + 0.2 * Math.sin(t * 13 + i * 2)) * g * (1 - f), w = 0.1, p = (r, b) => ({ x: e.x + Math.cos(a + b) * r, y: cy - Math.sin(a + b) * r }); if (h < 1) continue; sfxPoly(q, [p(R + 2, -w), p(R + 3 + h, 0), p(R + 2, w)], i % 2 ? SFX_C.amber : SFX_C.gold, SFX_C.ink); }
  for (let y = -R - 1; y <= 0; y++) {
    const w = Math.sqrt(Math.max(0, (R + 1) * (R + 1) - y * y)), w1 = Math.sqrt(Math.max(0, R * R - y * y)), k = -y / R, H = hash2(Math.round(y), 3, e.seed);
    if (f > 0 && H < f * 1.15 - k * 0.1) continue;          // (it goes in strips, like a sun behind cloud)
    sfxPx(q, e.x - w, cy + y, Math.round(w * 2), 1, SFX_C.ink); if (w1 < 1) continue; sfxPx(q, e.x - w1, cy + y, Math.round(w1 * 2), 1, k > 0.72 ? SFX_C.gold : k > 0.5 ? SFX_C.amber : k > 0.24 ? SFX_C.rose : SFX_C.plum);
    const wi = Math.max(0, w1 - 3); if (k > 0.3) sfxPx(q, e.x - w1, cy + y, 2, 1, SFX_C.hot); if (k > 0.3) sfxPx(q, e.x + w1 - 2, cy + y, 2, 1, SFX_C.hot); if (k > 0.96) sfxPx(q, e.x - wi, cy + y, Math.round(wi * 2), 1, SFX_C.hot);
  }
  q.restore(); q.globalAlpha = 1;
};
// Elbow: a small comic crack where it lands, then one long cut level through the gap, teeth standing up off it
FX_KINDS.sisTap = (q, e, u, dt) => { const g = easeOut(clamp(dt / 0.06, 0, 1)), f = smooth(clamp((u - 0.4) / 0.6, 0, 1)); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.62, r0 = 7 + 16 * f, r1 = r0 + (i % 2 ? 8 : 14) * g * (1 - f), p = (r, b) => ({ x: e.x + Math.cos(a + b) * r, y: e.y + Math.sin(a + b) * r }); if (r1 - r0 > 1) sfxPoly(q, [p(r0, -0.13), p(r1, 0), p(r0, 0.13)], i % 2 ? SFX_C.gold : SFX_C.hot, SFX_C.ink); } };
FX_KINDS.sisGap = (q, e, u, dt) => {
  const g = easeOut(clamp(dt / 0.07, 0, 1)), f = smooth(clamp((dt - 0.12) / (e.life - 0.12), 0, 1)), x0 = e.x + 78, x1 = x0 - 176 * g, xs = lerp(x0, x1, f), o = 1 - f;
  for (let i = 0; i < 9; i++) { const k = (i + 0.6) / 9, x = x0 - 176 * k; if (x < x1 || x > xs) continue; const h = (i % 2 ? 9 : 18) * Math.sin(Math.PI * k) * o * clamp((x - x1) / 20, 0, 1) + 2; sfxPoly(q, [{ x: x + 4, y: e.y - 2 }, { x: x - 5, y: e.y - 3 - h }, { x: x - 3, y: e.y - 2 }], i % 2 ? SFX_C.amber : SFX_C.gold, SFX_C.ink); }
  for (let x = Math.ceil(x1); x < xs; x++) { const k = (x0 - x) / 176, w = 7 * Math.pow(Math.sin(Math.PI * clamp(k * 0.94 + 0.03, 0, 1)), 0.8) * (1 - f * 0.6); if (w < 0.6) continue; sfxPx(q, x, e.y - w * 0.4 - 1, 1, Math.ceil(w) + 2, SFX_C.ink); sfxPx(q, x, e.y - w * 0.4, 1, Math.ceil(w), k < 0.25 ? SFX_C.plum : SFX_C.rose); sfxPx(q, x, e.y - w * 0.4, 1, Math.ceil(w * 0.6), SFX_C.gold); if (k > 0.2) sfxPx(q, x, e.y - w * 0.4, 1, 1, SFX_C.hot); }
};
// Off the Roof: her shadow on the one below, drawn in as she comes; the sun she stands on, on its edge; the column when she lands
FX_KINDS.sisShade = (q, e, u, dt) => { const L = e.a.blows[0].L, k = clamp(1 - (L - e.t0 - dt) / 1.0, 0, 1), r = lerp(30, 13, k), P = e.tv; q.globalAlpha = 0.2 + 0.5 * k; for (let j = -Math.round(r * 0.32); j <= r * 0.32; j++) { const w = r * Math.sqrt(Math.max(0, 1 - (j / (r * 0.32)) ** 2)); sfxPx(q, P.u.x - w, P.u.y + 1 + j, Math.round(w * 2), 1, '#2a1040'); } q.globalAlpha = 1; };
FX_KINDS.sisStep = (q, e, u, dt, t) => {
  const g = easeOut(clamp(dt / 0.16, 0, 1)), f = clamp((dt - (e.kick - e.t0)) / 0.3, 0, 1), R = 24 * g * (1 + 0.7 * f), al = 1 - f; if (al <= 0) return; q.save(); q.translate(Math.round(e.x), Math.round(e.y)); q.rotate(e.an);
  q.globalAlpha = al; const sq = 0.3, P = (r, a) => ({ x: Math.cos(a) * r, y: Math.sin(a) * r * sq }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 1.2, h = i % 2 ? 5 : 10; sfxPoly(q, [P(R, a - 0.12), P(R + h, a), P(R, a + 0.12)], i % 2 ? SFX_C.amber : SFX_C.gold, SFX_C.ink); }
  for (let j = -Math.ceil(R * sq); j <= R * sq; j++) { const w = Math.sqrt(Math.max(0, R * R - (j / sq) ** 2)); sfxPx(q, -w - 1, j, Math.round(w * 2) + 2, 1, SFX_C.ink); sfxPx(q, -w, j, Math.round(w * 2), 1, j < 0 ? SFX_C.amber : SFX_C.gold); const w2 = Math.sqrt(Math.max(0, R * R * 0.5 - (j / sq) ** 2)); if (w2 > 0.5) sfxPx(q, -w2, j, Math.round(w2 * 2), 1, SFX_C.rose); }
  q.restore(); q.globalAlpha = 1;
};
FX_KINDS.sisBeam = (q, e, u, dt) => {
  const g = easeOut(clamp(dt / 0.06, 0, 1)), f = smooth(clamp((dt - 0.12) / (e.life - 0.12), 0, 1)), W = 23 * (1 - f) * (1 + 0.25 * (1 - g)), H = 330 * g; sfxGlow(q, e.x, e.y - 20, 80, SFX_G, 0.12 * (1 - f)); if (W >= 1) for (let y = 0; y < H; y++) { const w = W * (0.7 + 0.5 * y / 330), z = Math.round(Math.sin(y * 0.09 + 4) * 1.5); sfxPx(q, e.x - w + z - 1, e.y - y, Math.round(w * 2) + 2, 1, SFX_C.ink); sfxPx(q, e.x - w + z, e.y - y, Math.round(w * 2), 1, SFX_C.rose); sfxPx(q, e.x - w * 0.74 + z, e.y - y, Math.round(w * 1.48), 1, SFX_C.amber); if (y > 50) sfxPx(q, e.x - w * 0.4 + z, e.y - y, Math.round(w * 0.8), 1, SFX_C.gold); }
  for (let i = 0; i < 10; i++) { const s = i / 9 * 2 - 1, h = (i % 2 ? 16 : 28) * g * (1 - f) * (1 - 0.3 * Math.abs(s)), x = e.x + s * 44 * g; if (h > 1) sfxPoly(q, [{ x: x - 4, y: e.y + 2 }, { x: x + s * h * 0.8, y: e.y - h }, { x: x + 4, y: e.y + 2 }], i % 2 ? SFX_C.amber : SFX_C.gold, SFX_C.ink); }
};
// Made You Look: the scarf. Out of her hand, over their head; then in two, one half to her and one up in embers
const SFX_S = ['#5c0e26', '#9c2038', '#c03648', '#e06068'];
function sfxCloth(q, P, w, c = SFX_S) {          // a strip of it along P
  const L = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y))); for (let j = 0; j < n; j++) { const k = i + j / n; L.push({ x: lerp(a.x, b.x, j / n), y: lerp(a.y, b.y, j / n), w: w * (0.82 + 0.18 * Math.sin(k * 1.1)), f: Math.sin(k * 1.3) }); } }
  for (const p of L) sfxPx(q, p.x - 1, p.y - p.w / 2 - 1, 3, Math.round(p.w) + 2, c[0]); for (const p of L) { sfxPx(q, p.x, p.y - p.w / 2, 1, Math.round(p.w), p.f > 0.2 ? c[2] : c[1]); sfxPx(q, p.x, p.y - p.w / 2, 1, 1, p.f > 0 ? c[3] : c[2]); }
}
FX_KINDS.sisScarf = (q, e, u, dt, t) => {
  const T = e.t0 + dt, L = e.a.blows[0].L, tv = e.tv, hd = { x: tv.x, y: tv.y - 30 }, fly = clamp((T - e.t0) / 0.22, 0, 1);
  if (T < L) {
    if (fly < 1) { const P = []; for (let i = 0; i <= 8; i++) { const k = clamp(fly * 1.25 - i * 0.05, 0, 1), s = k * k * (3 - 2 * k); P.push({ x: lerp(e.x, hd.x, s), y: lerp(e.y, hd.y, s) - Math.sin(s * Math.PI) * 26 + Math.sin(t * 22 - i) * 3 * (1 - k) }); } sfxCloth(q, P, 8); return; }
    // over the head, and both ends kicking
    // a cloth hanging off the top of a head: a round crown, folds that run down from it, a hem that lifts where the wind has it, one long end
    const w = t * 7, st = easeOut(clamp((T - e.t0 - 0.22) / 0.14, 0, 1)), C = ['#5c0e26', '#8e1c36', '#b42e44', '#d8505c'], half = y => (y < 0 ? 9.4 * Math.sqrt(Math.max(0, 1 - (y / 11) ** 2)) : 9.4 + y * 0.2 * st + Math.sin(w - y * 0.35) * 0.05 * y);
    { const P = []; for (let i = 0; i <= 6; i++) P.push({ x: hd.x + 5 + i * 3.4, y: hd.y - 5 + i * 1.3 * (1.6 - st * 0.6) + Math.sin(w * 1.2 - i * 0.8) * (0.4 + i * 0.5) }); sfxCloth(q, P, 5, C); }
    for (let x = -14; x <= 14; x++) { const hem = 15 + Math.sin(x * 0.55 + w) * 1.5 + Math.sin(x * 0.23 - w * 0.6) * 1.5 - (1 - st) * 8 - (Math.abs(x) > 8 ? 2 : 0); for (let y = -11; y < hem; y++) { const W = half(y); if (Math.abs(x) > W + 1) continue; const edge = Math.abs(x) > W || y >= hem - 1 || y <= -11, f = Math.sin((x / Math.max(3, W)) * 7.5 + Math.sin(w * 0.5 + y * 0.12) * 0.7 + 1) - (x > 0 ? -0.25 : 0.1) - y * 0.015; sfxPx(q, hd.x + x, hd.y + y, 1, 1, edge ? C[0] : y < -7 && x > -3 && x < 5 ? C[3] : f > 0.72 ? C[3] : f > -0.1 ? C[2] : C[1]); } }
    return;
  }
  // (the half that goes to her: straight up out of the way, over, and into her hand)
  const s = T - L, back = clamp((s - 0.1) / (e.home - 0.1), 0, 1), hv = e.v, to = { x: hv.x - 7, y: hv.y + Math.min(0, hv.lift || 0) - 40 };
  for (const z of [0, 1]) { const P = [], k = z ? back : 0, ks = k * k * (3 - 2 * k), al = z ? 1 : clamp(1.3 - s * 1.4, 0, 1); if (al <= 0 || (z && k >= 1)) continue; const bx = z ? lerp(hd.x + 6, to.x, ks) : hd.x - 8 - 46 * easeOut(Math.min(1, s / 0.9)), by = z ? lerp(hd.y - 6, to.y, ks) - Math.sin(Math.min(1, k * 1.05) * Math.PI) * 46 - 14 * easeOut(Math.min(1, s / 0.2)) * (1 - ks) : hd.y - 34 * Math.sin(Math.min(1, s / 0.8) * Math.PI * 0.6) + 10 * s; q.globalAlpha = al; const a = s * (z ? 7 : -6) + z; for (let i = -2; i <= 2; i++) P.push({ x: bx + Math.cos(a) * i * 3.6, y: by + Math.sin(a) * i * 2.6 + Math.sin(t * 16 + i) * 1.6 }); sfxCloth(q, P, 6); q.globalAlpha = 1; }
};
// a tall cut, bottom to top across, for the scarf
FX_KINDS.sisSlit = (q, e, u, dt) => { const g = easeOut(clamp(dt / 0.06, 0, 1)), f = smooth(clamp((dt - 0.1) / (e.life - 0.1), 0, 1)); const N = 120; for (let i = 0; i < N; i++) { const k = i / N; if (k > g || k < f) continue; const x = e.x + 62 - 124 * k, y = e.y + 16 - 38 * k, w = 9 * Math.pow(Math.sin(Math.PI * clamp(k * 0.92 + 0.04, 0, 1)), 0.7) * (1 - 0.5 * f); sfxPx(q, x - 1, y - w / 2 - 1, 3, Math.ceil(w) + 2, SFX_C.ink); sfxPx(q, x, y - w / 2, 2, Math.ceil(w), k < 0.3 ? SFX_C.plum : SFX_C.rose); sfxPx(q, x, y - w / 2, 2, Math.ceil(w * 0.55), SFX_C.gold); if (k > 0.2) sfxPx(q, x, y - w / 2, 2, 1, SFX_C.hot); } for (let i = 0; i < 7; i++) { const k = (i + 0.7) / 7; if (k > g || k < f) continue; const x = e.x + 62 - 124 * k, y = e.y + 12 - 38 * k, h = (i % 2 ? 8 : 16) * Math.sin(Math.PI * k) * (1 - f); if (h > 1) sfxPoly(q, [{ x: x + 4, y }, { x: x + 1, y: y - h - 3 }, { x: x - 4, y }], i % 2 ? SFX_C.amber : SFX_C.gold, SFX_C.ink); } };
// Full Circle: fire standing up along the way she has been. part 0: what is behind them (drawn first), 1: what is in front, kept low
FX_KINDS.sisWall = (q, e, u, dt, t) => {
  const T = e.t0 + dt, a = e.a, S0 = a.t0 + SIS_LAP.start, close = a.t0 + SIS_LAP.end, fl = clamp((T - close) / 0.16, 0, 1), go = clamp((T - close - 0.3) / 0.55, 0, 1), L = sisLapPts(a), N = 78; if (go >= 1) return; const front = e.part === 1;
  if (!e.pts) { e.pts = []; for (let i = 0; i < N; i++) { const A = i / N * TAU * 0.985; let lo = S0, hi = close; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (sisLapAng(a, m) < A) lo = m; else hi = m; } e.pts.push({ x: L.cx + Math.cos(A) * L.rx, y: L.cy + Math.sin(A) * L.ry, t: hi, s: Math.sin(A) }); } }
  const P = e.pts.filter(p => (p.s > 0.12) === front && T > p.t).sort((p, r) => p.y - r.y);
  for (const p of P) sfxPx(q, p.x - 3, p.y, 7, 2, SFX_C.rose);
  for (const p of P) {
    const i = Math.round(p.x * 7 + p.y * 3), age = T - p.t, up = age < 0.14 ? easeOut(age / 0.14) * 1.25 : lerp(1.25, 1, clamp((age - 0.14) / 0.15, 0, 1)), n = 0.6 + 0.4 * Math.sin(t * 11 + i * 1.7) + 0.3 * Math.sin(t * 17 + i), h = (front ? 11 : 36) * up * (0.62 + 0.3 * n) * (1 + 1.1 * fl * (1 - go) * (front ? 0.5 : 1)) * (1 - go), lean = Math.sin(t * 7 + i) * 2; if (h < 1) continue;
    sfxPoly(q, [{ x: p.x - 5, y: p.y + 1 }, { x: p.x - 3, y: p.y - h * 0.5 }, { x: p.x + lean, y: p.y - h }, { x: p.x + 3, y: p.y - h * 0.45 }, { x: p.x + 5, y: p.y + 1 }], SFX_C.plum);
    sfxPoly(q, [{ x: p.x - 4, y: p.y + 1 }, { x: p.x - 2, y: p.y - h * 0.4 }, { x: p.x + lean * 0.8, y: p.y - h * 0.82 }, { x: p.x + 2, y: p.y - h * 0.35 }, { x: p.x + 4, y: p.y + 1 }], SFX_C.rose);
    sfxPoly(q, [{ x: p.x - 3, y: p.y + 1 }, { x: p.x + lean * 0.5, y: p.y - h * 0.56 }, { x: p.x + 3, y: p.y + 1 }], SFX_C.amber); sfxPx(q, p.x - 1, p.y - h * 0.2, 2, Math.ceil(h * 0.2), SFX_C.gold);
    if (hash2(i, Math.floor(t * 9), 5) < 0.16) sfxPx(q, p.x + lean, p.y - h - 4 - 12 * ((t * 9) % 1), 1, 2, SFX_C.gold);
  }
};
// Up: a fan of the crown standing up under them, and the way it took them left as a stem of light
FX_KINDS.sisUp = (q, e, u, dt) => { const g = easeOut(clamp(dt / 0.16, 0, 1)), f = smooth(clamp((dt - 0.24) / (e.life - 0.24), 0, 1)); for (let i = 0; i < 9; i++) { const s = (i - 4) / 4, h = (i % 2 ? 46 : 84) * (1 - 0.35 * s * s) * g, b = h * f, x = e.x + s * 17, dx = s * 0.55, w = (i % 2 ? 4 : 6) * (1 - f * 0.6); if (h - b < 2) continue; sfxPoly(q, [{ x: x + dx * b - w, y: e.y + 2 - b }, { x: x + dx * h, y: e.y - h }, { x: x + dx * b + w, y: e.y + 2 - b }], i % 2 ? SFX_C.rose : SFX_C.amber, SFX_C.ink); if (!(i % 2)) sfxPoly(q, [{ x: x + dx * b - w * 0.4, y: e.y + 1 - b }, { x: x + dx * h * 0.8, y: e.y - h * 0.8 }, { x: x + dx * b + w * 0.4, y: e.y + 1 - b }], SFX_C.gold); } };
// First Light. The colour goes out of everything; one line, floor to sky; she draws it across, and the colour comes back where it has been
// (the colour is taken out on the stage itself, after everyone is drawn and before the effects: View.draw below)
const sisEdge = (a, T) => { const L = a.blows[0].L, Z = a.blows[a.blows.length - 1].L; return { w: clamp((T - L + 0.05) / (Z - L + 0.45), 0, 1), x: lerp(500, -60, smooth(clamp((T - L + 0.05) / (Z - L + 0.45), 0, 1))) }; };
function sisGrey(g, a, T) {
  const k = smooth(clamp((T - a.t0 - 0.5) / 1.1, 0, 1)), E = sisEdge(a, T); if (k <= 0 || E.w >= 1) return;
  g.save(); if (E.w > 0) { g.beginPath(); g.moveTo(-400, -400); g.lineTo(E.x + 46, -400); g.lineTo(E.x - 30, 800); g.lineTo(-400, 800); g.closePath(); g.clip(); }
  g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.96 * k; g.fillStyle = '#808080'; g.fillRect(-400, -400, 1500, 1200); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.45 * k; g.fillStyle = '#54506c'; g.fillRect(-400, -400, 1500, 1200); g.restore();
}
FX_KINDS.sisGrey = (q, e, u, dt) => { const T = e.t0 + dt, E = sisEdge(e.a, T); if (E.w > 0 && E.w < 1) for (let y = -40; y < 380; y += 2) { const x = E.x + 46 - 76 * (y + 400) / 1200, n = 3 + 3 * Math.sin(y * 0.11 + T * 20); sfxPx(q, x - 1, y, 3 + n, 2, SFX_C.rose); sfxPx(q, x, y, 2 + n * 0.5, 2, SFX_C.gold); sfxPx(q, x, y, 1, 2, SFX_C.hot); } };
{ const d0 = View.draw; View.draw = function (g, t) { const r = d0.call(this, g, t), a = this.F && this.F.act; if (a && a.move && a.move.sis === 'light' && !(a.done && a.bi < a.blows.length)) sisGrey(g, a, t); if (a && a.move && a.move.sis === 'light' && a.done && a.bi >= a.blows.length) sisDay(g, t - a.blows[a.blows.length - 1].L - 0.25, 3.4); return r; }; }
FX_KINDS.sisLine = (q, e, u, dt, t) => {          // the light on her blade; then the same line stood on end, from the floor to the sky, both sides of her
  const T = e.t0 + dt, s = T - e.a.t0, L = e.a.blows[0].L - e.a.t0, v = e.v, B = v.p && v.art.edge ? v.art.edge(v.p) : null; if (!B || s > L) return; const d = v.p.fl > 0.5 ? -1 : 1, at = p => ({ x: v.x + p.x * d, y: v.y + p.y }), g = at(B[0]), z = at(B[B.length - 1]), r = smooth(clamp((s - 1.7) / 0.5, 0, 1)), m = { x: lerp(g.x, z.x, r), y: lerp(g.y, z.y, r) };
  void d; if (r > 0) { sfxGlow(q, m.x, m.y, 26, SFX_G, 0.4); sfxLine(q, g, m, 2, SFX_C.gold); sfxLine(q, g, m, 1, '#ffffff'); }
  const k = smooth(clamp((s - 2.6) / 0.7, 0, 1)), o = 1 - smooth(clamp((s - L + 0.2) / 0.2, 0, 1)); if (k > 0 && o > 0) { const x = z.x + 4; q.globalAlpha = o; for (const [y0, y1] of [[z.y, lerp(z.y, 340, k)], [z.y, lerp(z.y, -60, k)]]) { const a = Math.min(y0, y1), h = Math.abs(y1 - y0); sfxPx(q, x - 3, a, 7, h, 'rgba(240,144,60,0.28)'); sfxPx(q, x - 1, a, 3, h, SFX_C.gold); sfxPx(q, x, a, 1, h, '#ffffff'); } q.globalAlpha = 1; }
  for (let i = 0; i < 26; i++) { const H = j => hash2(i, j, 9), c = (s * 0.8 + H(1)) % 1; if (s < 0.9) break; const a = H(2) * TAU, R = (1 - c) * (40 + 60 * H(3)); q.globalAlpha = c * 0.9; sfxPx(q, m.x + Math.cos(a) * R, m.y + Math.sin(a) * R * 0.6, 1, 1, c > 0.6 ? SFX_C.hot : SFX_C.gold); } q.globalAlpha = 1;
};
FX_KINDS.sisFirst = (q, e, u, dt) => {          // the cut itself, the width of the stage: it opens, and what is behind it is morning
  const f = smooth(clamp((dt - e.hold) / (e.life - e.hold), 0, 1)), x0 = 500, x1 = sisEdge(e.a, e.t0 + dt).x + 24; for (let x = Math.max(-60, Math.round(x1)); x < x0; x += 1) { const k = (x0 - x) / 560, w = 15 * Math.pow(Math.sin(Math.PI * clamp(k, 0, 1)), 0.6) * clamp((x - x1) / 60, 0, 1) * (1 - f), y = e.y + 14 * (k - 0.5) * (k - 0.5) * 4; if (w < 0.7) continue; sfxPx(q, x, y - w / 2 - 1, 1, Math.ceil(w) + 2, SFX_C.ink); sfxPx(q, x, y - w / 2, 1, Math.ceil(w), SFX_C.rose); sfxPx(q, x, y - w / 2, 1, Math.ceil(w * 0.72), SFX_C.amber); sfxPx(q, x, y - w / 2, 1, Math.ceil(w * 0.4), SFX_C.gold); sfxPx(q, x, y - w / 2, 1, 1, SFX_C.hot); }
  for (let i = 0; i < 17; i++) { const k = (i + 0.5) / 17, x = x0 - 560 * k; if (x < x1) continue; const h = (i % 2 ? 12 : 24) * Math.sin(Math.PI * k) * (1 - f) * clamp((x - x1) / 50, 0, 1); if (h > 1.5) sfxPoly(q, [{ x: x + 5, y: e.y - 5 }, { x: x - 2, y: e.y - 6 - h }, { x: x - 5, y: e.y - 5 }], i % 2 ? SFX_C.amber : SFX_C.gold, SFX_C.ink); }
};
function sisDay(g, dt, life) {          // (warm light laid over the stage itself: the sky gets most of it)
  const k = smooth(clamp(dt / 0.7, 0, 1)) * sfxOut(dt, life, 1.3); if (k <= 0 || dt > life) return; g.save(); const G = g.createLinearGradient(0, -20, 0, 380); G.addColorStop(0, '#ff9a5a'); G.addColorStop(0.45, '#ffc890'); G.addColorStop(1, '#f0a0a0'); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.45 * k; g.fillStyle = G; g.fillRect(-400, -400, 1500, 1200); const Q = g.createLinearGradient(0, 60, 0, 330); Q.addColorStop(0, 'rgba(255,170,110,0.05)'); Q.addColorStop(0.45, 'rgba(255,176,110,0.3)'); Q.addColorStop(1, 'rgba(255,170,130,0)'); g.globalCompositeOperation = 'screen'; g.globalAlpha = k; g.fillStyle = Q; g.fillRect(-400, -400, 1500, 1200); g.restore();
}
FX_KINDS.sisDay = (q, e, u, dt) => { const k = smooth(clamp(dt / 0.7, 0, 1)) * sfxOut(dt, e.life, 1.3);
  for (let i = 0; i < 60; i++) { const H = j => hash2(i, j, 21), s = (dt * (0.16 + 0.14 * H(1)) + H(2)) % 1; q.globalAlpha = k * Math.sin(s * Math.PI); sfxPx(q, H(3) * 660 - 10 + Math.sin(s * 7 + i) * 6, 350 - s * 260, H(4) < 0.25 ? 2 : 1, H(4) < 0.25 ? 2 : 1, H(5) < 0.5 ? SFX_C.gold : '#ffb8a0'); } q.globalAlpha = 1; };
if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add('sisShade');

// ---------------------------------------------------------------- where they are
{
  const moved = (v, t) => {
    const F = View.F, a = F && F.act; if (!a || !a.move || !a.move.sis || t < a.t0) return null;
    if (v.u === a.actor) {
      const p = poseAt(actionKeys(a), SIS_POSES, 'idle', View.dispTime(a, t)), u = v.u;
      if (SIS_PATH[a.move.sis]) return sisPathAt(a, View.dispTime(a, t));          // (sister-light.js)
      if (a.move.sis === 'circle') { const T = View.dispTime(a, t), P = sisLapAt(a, T), k = 1 - Math.pow(1 - clamp((T - a.t0 - SIS_LAP.end + 0.06) / 0.75, 0, 1), 2.4); return { x: lerp(P.x, u.x, k), y: lerp(P.y, u.y, k), up: 0 }; }
      if (a.move.sis === 'light') { const H = a.blows.map(b => b.tgt), n = H.length || 1, cy = H.reduce((s, h) => s + h.y, 0) / n, x1 = Math.min(...H.map(h => h.x)) - 46, x0 = Math.max(...H.map(h => h.x)) + 60, T = View.dispTime(a, t), L = a.blows[0].L, Z = a.blows[a.blows.length - 1].L;          // one step: at them, slowly through them, and behind them
        const c = T < L ? lerp(u.x, x0, Math.pow(clamp((T - L + 0.4) / 0.4, 0, 1), 1.6)) : lerp(x0, x1, smooth(clamp((T - L) / (Z - L + 0.25), 0, 1))), hm = smooth(clamp((T - Z - 2.4) / 0.6, 0, 1)); return { x: lerp(c, u.x, hm), y: lerp(lerp(u.y, cy + 13, clamp((T - L + 0.5) / 0.5, 0, 1)), u.y, hm), up: 0 }; }
      const st = View.strikeAt(a); return { x: lerp(u.x, st.x, p.adv) + (p.hx || 0), y: lerp(u.y, st.y, p.adv), up: 0 };
    }
    // Up: whoever she takes with her
    if (a.move.sis === 'up' && a.target === v.u && !v.u.down) { const up = sisLift(a, t); if (up > 0.2) return { x: v.u.x, y: v.u.y, up }; }
    return null;
  };
  const hook = () => { if (View.posHook && View.posHook.sis) return; const h0 = View.posHook, h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || moved(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.sis = true; View.posHook = h; };
  const rs0 = View.reset; View.reset = function (F) { hook(); return rs0.call(this, F); }; hook(); if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', hook);
  // round them, she faces the way she goes; home again, she turns to look
  const po = View.poseOf; View.poseOf = function (v, t) {
    const p = po.call(this, v, t), a = this.F && this.F.act; if (!p || !a || a.actor !== v.u || !a.move.sis || a.move.sis !== 'circle' || t < a.t0) return p; const T = this.dispTime(a, t), P = sisLapAt(a, T), Q = sisLapAt(a, T + 0.03), D = Math.hypot(Q.x - P.x, Q.y - P.y); if (D < 0.3 && v.sisHd == null) return p;
    // (going right she is mirrored whole, legs and all. It turns over where she is seen from the front or the back, so nothing jumps)
    const dx = Q.x - P.x, dy = (Q.y - P.y) * 1.5, h = D > 0.3 ? Math.atan2(dy, Math.abs(dx)) : v.sisHd; v.sisHd = h; const e = clamp((T - a.t0 - SIS_LAP.end + 0.12) / 0.4, 0, 1), k = 1 - smooth(e);
    return Object.assign({}, p, { hd: (p.hd || 0) + h * k * smooth(clamp((T - a.t0 - 0.36) / 0.2, 0, 1)), fl: D > 0.3 && dx > 0 && e <= 0 ? 0 : 1 });
  };
  // hits land where the one in the air is
  const ca = View.contactAt; View.contactAt = function (a) { const c = ca.call(this, a); return a.move && a.move.sis === 'up' && this.F ? { x: c.x, y: c.y - sisLift(a, this.F.t) } : c; };
  const ad = Fx.add; Fx.add = function (o) { const F = View.F, a = F && F.act; if (a && a.move && a.move.sis === 'up' && !o.sis && o.y != null && o.t0 != null && a.target && Math.abs(o.x - a.target.x) < 60) { const up = sisLift(a, o.t0); if (up > 1 && (o.place || o.y > a.target.y - up + 5)) { o.y -= up; if (o.place) { const pl = o.place; o.place = () => { const r = pl(); if (r && r.y != null && r.y > a.target.y - up + 5) r.y -= up; return r; }; } } } return ad.call(this, o); };
}
function sisLift(a, t) {
  const B = a.blows, L0 = B[0].L, n = a.done ? a.bi : B.length, LZ = n > 2 ? B[2].L : a.done ? a.lastL + 0.1 : 1e9; if (t < L0 || (a.done && a.bi < 1)) return 0; const s = t - L0, up = 52 * easeOut(clamp(s / 0.34, 0, 1)) + 5 * Math.sin(Math.max(0, s - 0.34) * 3); return t < LZ ? up : Math.max(0, up * (1 - Math.pow(clamp((t - LZ - 0.05) / 0.17, 0, 1), 1.7)));
}

// ---------------------------------------------------------------- the camera. rows: [when, who (h her, t the one hit, m between), dx, dy, zoom, how much of it is ours]
{
  const end = a => a.blows[a.blows.length - 1].L, R = {
    three: a => { const L = a.blows.map(b => b.L), z = L[3], g = a.target, X = g.x, Y = g.y; return [[a.t0 + 0.34, 'h', -4, -26, 2.1, 1], [a.t0 + 0.86, 'h', -4, -26, 2.45, 1], [L[0] - 0.12, 'x', X + 12, Y - 28, 1.6, 1], [L[0] + 0.3, 'x', X - 8, Y - 30, 1.65, 1], [L[1] - 0.04, 'x', X - 2, Y - 38, 1.6, 1], [L[1] + 0.3, 'x', X + 8, Y - 58, 1.55, 1], [L[2] - 0.08, 'x', X + 8, Y - 52, 1.55, 1], [L[2] + 0.12, 'x', X + 6, Y - 32, 1.8, 1], [L[2] + 0.55, 'h', -14, -28, 2.0, 1], [Math.max(L[2] + 0.56, z - 0.42), 'h', -14, -28, 2.35, 1], [z - 0.06, 'x', X + 2, Y - 34, 1.5, 1], [z + 0.1, 'x', X, Y - 38, 1.42, 1], [z + 0.6, 'x', X, Y - 46, 1.5, 1], [z + 1.12, 'h', -10, -30, 1.7, 1], [z + 1.4, 'h', -10, -28, 2.4, 1], [z + 2.0, 'h', -12, -28, 2.6, 1], [z + 2.42, 'h', 0, -22, 1.2, 0]]; },
    elbow: a => { const L = a.blows.map(b => b.L), z = end(a); return [[a.t0 + 0.2, 'h', 0, -22, 1.6, 0.9], [a.t0 + 1.0, 'h', -12, -22, 1.9, 0.95], [L[0] - 0.1, 'm', 0, -24, 2.0, 1], [L[0] + 0.1, 'm', 0, -24, 2.3, 1], [Math.max(L[0] + 0.12, z - 0.35), 'm', 0, -24, 2.4, 1], [z - 0.1, 'm', 0, -24, 1.5, 1], [z + 0.35, 'm', 0, -24, 1.45, 1], [z + 0.8, 'h', -20, -24, 1.7, 0.9], [z + 1.5, 'h', 0, -24, 1.7, 0.7], [z + 1.8, 'h', 0, -24, 1.2, 0]]; },
    roof: a => { const z = end(a); return [[a.t0 + 0.3, 'h', 0, -22, 1.7, 0.9], [a.t0 + 0.48, 'h', 0, -14, 1.9, 1], [a.t0 + 0.78, 'x', 390, 120, 1.3, 1], [a.t0 + 1.0, 'x', 330, 168, 1.12, 1], [Math.max(a.t0 + 1.1, z - 0.8), 'x', 320, 172, 1.12, 1], [z - 0.42, 'h', -20, 20, 1.45, 0.9], [z - 0.2, 'h', -20, 30, 1.5, 0.9], [z - 0.02, 'm', 0, -36, 1.3, 1], [z + 0.45, 'm', 0, -36, 1.25, 1], [z + 1.2, 'h', 0, -20, 2.0, 1], [z + 1.6, 'h', 0, -20, 2.1, 1], [z + 1.95, 'h', 0, -20, 1.2, 0]]; },
    scarf: a => { const z = end(a); return [[a.t0 + 0.3, 'h', 0, -26, 1.8, 0.9], [a.t0 + 0.6, 'h', -20, -26, 1.7, 0.9], [a.t0 + 0.9, 't', 24, -26, 1.8, 1], [a.t0 + 1.3, 'm', 0, -24, 2.3, 1], [Math.max(a.t0 + 1.32, z - 0.45), 'm', 0, -24, 2.6, 1], [z - 0.12, 'm', 0, -26, 1.5, 1], [z + 0.4, 'm', 0, -30, 1.4, 1], [z + 1.05, 'h', 0, -30, 1.7, 1], [z + 1.75, 'h', 0, -26, 2.1, 1], [z + 2.1, 'h', 0, -26, 1.2, 0]]; },
    circle: a => { const L = sisLapPts(a), z = a.t0 + SIS_LAP.end; return [[a.t0 + 0.2, 'h', 0, -20, 1.5, 0.8], [a.t0 + 0.7, 'x', L.cx + 30, L.cy - 26, 1.3, 1], [z - 0.2, 'x', L.cx + 10, L.cy - 28, 1.4, 1], [z + 0.2, 'x', L.cx + 40, L.cy - 34, 1.2, 1], [z + 0.55, 'x', L.cx + 60, L.cy - 34, 1.2, 1], [z + 1.0, 'h', -6, -24, 2.0, 1], [z + 1.4, 'h', -4, -24, 2.1, 1], [z + 1.8, 'h', 0, -20, 1.2, 0]]; },
    up: a => { const L = a.blows.map(b => b.L), z = end(a); return [[a.t0 + 0.2, 'h', 0, -20, 1.5, 0.8], [L[0] - 0.4, 'm', 0, -20, 1.7, 0.9], [L[0], 'm', 0, -24, 1.7, 1], [L[0] + 0.3, 'm', 0, -66, 1.8, 1], [L[1], 'm', 0, -78, 1.9, 1], [L[1] + 0.3, 'm', 0, -84, 2.2, 1], [Math.max(L[1] + 0.32, z - 0.3), 'm', 0, -86, 2.4, 1], [z, 'm', 0, -64, 1.6, 1], [z + 0.2, 'm', 0, -30, 1.4, 1], [z + 0.75, 'h', 0, -24, 1.5, 0.9], [z + 1.0, 'h', 0, -24, 1.8, 0.9], [z + 1.35, 'h', 0, -24, 1.2, 0]]; },
    light: a => { const z = end(a), L = a.blows[0].L; return [[a.t0 + 0.2, 'x', 340, 200, 1.02, 0.9], [a.t0 + 0.9, 'h', -6, -26, 2.0, 1], [a.t0 + 2.2, 'h', -6, -26, 2.7, 1], [a.t0 + 2.6, 'h', -4, -26, 2.4, 1], [a.t0 + 3.2, 'x', 330, 186, 1.02, 1], [L + 0.1, 'x', 320, 186, 1.04, 1], [z + 0.3, 'x', 316, 186, 1.08, 1], [z + 0.7, 'x', 290, 190, 1.3, 1], [z + 2.3, 'x', 286, 186, 1.42, 1], [z + 3.0, 'x', 320, 180, 1.02, 0]]; },
  };
  ART.sister.cineCam = function (V, a, t, c) {
    const f = a.move && R[a.move.sis]; if (!f || Settings.motion === 'reduced' || !a.blows[0]) return null; if (a.done && a.bi < a.blows.length) return null;
    const L = f(a).sort((p, q) => p[0] - q[0]), v = V.of(a.actor), tv = V.of(a.target); if (!v || !tv) return null; const at = r => { const h = { x: v.x, y: v.y + Math.min(0, (v.lift || 0)) }, g = { x: tv.u.x, y: tv.u.y }; return r[1] === 'x' ? { x: r[2], y: r[3] } : r[1] === 'h' ? { x: h.x + r[2], y: h.y + r[3] } : r[1] === 't' ? { x: g.x + r[2], y: g.y + r[3] } : { x: (h.x + g.x) / 2 + r[2], y: g.y + r[3] }; };
    if (t < L[0][0]) { const k = smooth(clamp((t - a.t0) / (L[0][0] - a.t0), 0, 1)) * L[0][5], p = at(L[0]); return { x: lerp(c.x, p.x, k), y: lerp(c.y, p.y, k), z: lerp(c.z, L[0][4], k) }; }
    let i = 1; while (i < L.length - 1 && L[i][0] < t) i++; const A = L[i - 1], B = L[i], k = smooth(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]), 0, 1)), p = at(A), r = at(B), w = lerp(A[5], B[5], k); return w <= 0.001 ? null : { x: lerp(c.x, lerp(p.x, r.x, k), w), y: lerp(c.y, lerp(p.y, r.y, k), w), z: lerp(c.z, lerp(A[4], B[4], k), w) };
  };
  ART.sister.blurK = () => 0.2;
}

// ---------------------------------------------------------------- the moments
{
  const lit = (V, x, y, r, a, t0, life, c) => V.lights && V.lights.push({ x, y, r, col: (c || SFX_G).split(',').map(Number), a, t0, life });
  ART.sister.actFx = function (V, a, t, due, dir) {
    const v = V.of(a.actor), k = a.move.sis; if (!v || !k) return; const B = a.blows, n = B.length, T0 = a.t0, S = (id, T, o) => Sfx.play(id, Math.max(0, T - t), o || {}), tv = V.of(a.target), g = { x: a.target.x, y: a.target.y }, on = i => B[i] && !(a.done && i >= a.bi), K = (n, o) => Fx.kind(n, Object.assign({ sis: true, v, a, tv, seed: 7 + a.t0 * 10 | 0 }, o)), dust = (x, y, T, d, n = 5, r = 7) => K('sisDust', { x, y: y + 1, d, n, r, t0: T, life: 0.5 }), cue = (id, T) => due(id, T);
    const shake = (T, amp, len = 0.2) => { V.shake = { t0: T, amp, len, dir: -1 }; }, late = a.lastL + (a.tailLate || 0);
    if (SIS_PATH[k]) for (const l of V.lights) if (!l.sisSoft && l.t0 >= T0) { l.sisSoft = true; if (l.a > 0.12) l.a *= 0.3; }          // (the game's own flash on a block burns her pale hair to white: less of it, in the dark)
    if (k === 'three') {
      const z = B[3].L, C = slCB(a), ray = (i, ang, R) => { if (on(i) && cue('r' + i, B[i].L - 0.06)) { S('sisCut', B[i].L - 0.08, { i }); S('sisRay', B[i].L, { i }); K('sisRay', { hitBehind: a.target, ang, R, seed: 3 + i, t0: B[i].L - 0.06, life: z - B[i].L + 0.5 }); shake(B[i].L, 2.6 + i * 0.5, 0.16); lit(V, C.x, C.y, 80, 0.1, B[i].L, 0.25); K('sisMotes', { x: C.x, y: C.y + 10, r: 34, n: 12, up: 50, h: 20, t0: B[i].L, life: 0.9 }); } };
      if (cue('li', T0 + 0.36)) S('sisLight', T0 + 0.36);
      if (cue('go', T0 + 1.02)) { S('sisGo', T0 + 1.02); dust(v.x + 8, v.y, T0 + 1.02, 1, 9, 11); K('sisWake', { floor: true, x0: a.actor.x, x1: g.x + 40, y: g.y + 1, t0: T0 + 1.06, life: 0.55 }); }
      ray(0, Math.PI, 96); ray(1, -Math.PI / 4, 104); ray(2, Math.PI / 2 + 0.001, 84);
      if (cue('w1', B[0].L)) K('sisWake', { floor: true, x0: g.x + 40, x1: g.x - 96, y: g.y, t0: B[0].L, life: 0.6 });
      if (cue('s1', B[0].L + 0.14)) S('sisSkid', B[0].L + 0.14, { short: 1 }); for (let i = 0; i < 4; i++) if (cue('sa' + i, B[0].L + 0.12 + i * 0.05)) dust(v.x - 6, v.y, B[0].L + 0.12 + i * 0.05, -1, 3, 7 - i);
      if (cue('k2', B[1].L - 0.13)) { S('sisLeap', B[1].L - 0.13); dust(v.x - 4, v.y, B[1].L - 0.13, -1, 7, 10); }
      if (cue('d3', B[2].L - 0.13)) S('sisDive', B[2].L - 0.13);
      if (cue('l3', B[2].L + 0.05)) { S('sisLand', B[2].L + 0.05, { big: 1 }); dust(g.x + 26, g.y, B[2].L + 0.05, 1, 7, 10); dust(g.x + 14, g.y, B[2].L + 0.05, -1, 5, 8); } if (cue('s3', B[2].L + 0.22)) S('sisSkid', B[2].L + 0.22); for (let i = 0; i < 5; i++) if (cue('sc' + i, B[2].L + 0.22 + i * 0.06)) dust(v.x + 4, v.y, B[2].L + 0.22 + i * 0.06, 1, 3, 8 - i);
      if (on(3)) { if (cue('hm', z - 0.6)) S('sisHm', z - 0.6); if (cue('sp', z - 0.24)) S('sisSpin', z - 0.24); if (cue('k4', z - 0.18)) dust(v.x + 6, v.y, z - 0.18, 1, 8, 11);
        if (cue('r3', z - 0.05)) { S('sisCut', z - 0.05, { i: 3, big: 1 }); S('sisRay', z, { i: 3 }); K('sisRay', { hitBehind: a.target, ang: -Math.PI * 3 / 4, R: 104, seed: 6, t0: z - 0.05, life: 0.4 }); }
        if (cue('sun', z)) { S('sisSun', z, { huge: 1 }); K('sisSunrise', { hitBehind: a.target, x: C.x, y: C.y, r: 36, t0: z + 0.02, life: 1.0 }); K('sisMotes', { x: C.x, y: C.y + 18, r: 80, n: 70, up: 130, h: 50, lag: 0.8, t0: z + 0.1, life: 2.0 }); shake(z, 7, 0.34); lit(V, C.x, C.y, 190, 0.1, z, 0.6); } }
      if (a.done && slWhole(a)) { if (cue('wh', late + 0.6)) S('sisLeap', late + 0.6); if (cue('ln', late + 1.16)) { S('sisLand', late + 1.16); dust(v.x, v.y, late + 1.16, 0, 8, 9); }
        if (cue('pf', late + 1.86)) { S('sisPuff', late + 1.86); const e = slNow(v, a, V.dispTime(a, t)), k = 1 / SL_LONG; K('sisPuff', { x: e.b.x + (e.e.x - e.b.x) * k, y: e.b.y + (e.e.y - e.b.y) * k - 4, t0: late + 1.86, life: 1.1 }); } }
    } else if (k === 'elbow') {
      for (const T of [0.42, 0.68, 0.94]) if (cue('w' + T, T0 + T)) S('sisStep', T0 + T);
      if (cue('t', B[0].L)) { S('sisBonk', B[0].L); K('sisTap', { hitBehind: a.actor, x: g.x + 8, y: g.y - 28, t0: B[0].L, life: 0.34 }); shake(B[0].L, 2, 0.12); }
      if (on(1) && cue('sp', B[1].L - 0.16)) S('sisSpin', B[1].L - 0.16);
      if (on(1) && cue('c', B[1].L - 0.03)) { S('sisCut', B[1].L - 0.03, { big: 1 }); K('sisGap', { hitBehind: a.target, x: g.x, y: g.y - 23, t0: B[1].L - 0.03, life: 0.6 }); K('sisMotes', { x: g.x, y: g.y - 20, r: 60, n: 22, up: 60, t0: B[1].L, life: 1.1 }); shake(B[1].L, 3.5); lit(V, g.x, g.y - 26, 110, 0.25, B[1].L, 0.5); }
      if (a.done) for (const T of [0.84, 1.12, 1.4]) if (cue('b' + T, late + T)) S('sisStep', late + T);
    } else if (k === 'roof') {
      if (cue('up', T0 + 0.5)) { S('sisLeap', T0 + 0.5); dust(v.x, v.y, T0 + 0.5, 0, 9, 11); K('sisUp', { x: v.x, y: v.y, t0: T0 + 0.5, life: 0.6 }); lit(V, v.x, v.y - 30, 90, 0.5, T0 + 0.5, 0.4); }
      const z = B[0]; if (cue('sh', z.L - 1.0)) K('sisShade', { floor: true, x: g.x, y: g.y, t0: z.L - 1.0, life: 1.02 });
      if (cue('st', z.L - 0.46)) { S('sisGlint', z.L - 0.46); const st = V.strikeAt(a), P = SIS_POSES.rfS; K('sisStep', { hitBehind: a.actor, x: lerp(a.actor.x, st.x, P.adv) + 21, y: lerp(a.actor.y, st.y, P.adv) - P.jy - 26, an: 1.02, kick: z.L - 0.18, t0: z.L - 0.46, life: 0.62 }); }
      if (cue('kk', z.L - 0.18)) S('sisDive', z.L - 0.18);
      if (cue('hit', z.L)) { S('sisSun', z.L, { low: 1 }); K('sisBeam', { hitBehind: a.target, x: g.x - 1, y: g.y + 1, t0: z.L, life: 0.75 }); K('sisMotes', { x: g.x, y: g.y, r: 46, n: 44, up: 150, h: 60, lag: 0.5, t0: z.L, life: 1.6 }); dust(g.x + 8, g.y, z.L, 1, 7, 12); dust(g.x - 8, g.y, z.L, -1, 7, 12); shake(z.L, 6, 0.3); lit(V, g.x, g.y - 30, 170, 0.4, z.L, 0.7); }
      if (a.done) for (const T of [1.3, 1.52]) if (cue('d' + T, late + T)) { S('sisPat', late + T); dust(v.x, v.y - 10, late + T, 0, 3, 3); }
    } else if (k === 'scarf') {
      if (cue('w', T0 + 0.42)) S('sisCloth', T0 + 0.42);
      if (cue('th', T0 + 0.66)) { S('sisCloth', T0 + 0.66, { big: 1 }); const st = V.strikeAt(a); void st; K('sisScarf', { x: v.x - 24, y: v.y - 40, home: 1.3, t0: T0 + 0.66, life: B[0].L - T0 - 0.66 + 1.3 }); }
      if (cue('rn', T0 + 0.86)) { S('sisGo', T0 + 0.86); dust(v.x + 6, v.y, T0 + 0.86, 1, 6, 8); }
      if (cue('hm', T0 + 1.3)) S('sisHm', T0 + 1.3); const z = B[0];
      if (cue('gl', z.L - 0.3)) S('sisGlint', z.L - 0.3);
      if (cue('c', z.L - 0.03)) { S('sisCut', z.L - 0.03, { big: 1 }); S('sisRip', z.L); K('sisSlit', { hitBehind: a.target, x: g.x, y: g.y - 26, t0: z.L - 0.03, life: 0.55 }); K('sisMotes', { x: g.x - 24, y: g.y - 40, r: 26, n: 26, up: 60, h: 12, lag: 0.7, t0: z.L + 0.25, life: 1.6 }); shake(z.L, 4); lit(V, g.x, g.y - 30, 120, 0.3, z.L, 0.5); }
      if (a.done && cue('ct', late + 1.3)) S('sisPat', late + 1.3);
    } else if (k === 'circle') {
      const E = T0 + SIS_LAP.end; if (cue('go', T0 + 0.24)) { S('sisGo', T0 + 0.24); S('sisLap', T0 + 0.5, { d: SIS_LAP.end - SIS_LAP.start }); dust(v.x + 6, v.y, T0 + 0.24, 1, 7, 9); for (const part of [0, 1]) K('sisWall', { part, floor: part === 0, t0: T0 + SIS_LAP.start, life: SIS_LAP.end - SIS_LAP.start + 1.2 }); }
      B.forEach((b, i) => { if (on(i) && cue('c' + i, b.L - 0.06)) { S('sisCut', b.L - 0.06, { i }); const q = b.tgt; K('sisTap', { hitBehind: q, x: q.x, y: q.y - 24, t0: b.L - 0.02, life: 0.34 }); lit(V, q.x, q.y - 24, 70, 0.5, b.L, 0.3); shake(b.L, 2.4, 0.14); } });
      if (cue('cl', E)) { const L = sisLapPts(a); S('sisSun', E); K('sisMotes', { x: L.cx, y: L.cy + 6, r: L.rx, n: 90, up: 130, h: 20, lag: 0.6, t0: E, life: 1.8 }); shake(E, 4.5, 0.26); lit(V, L.cx, L.cy - 20, 200, 0.4, E, 0.7); }
      if (cue('sk', E - 0.02)) { S('sisSkid', E - 0.02); } for (let i = 0; i < 7; i++) if (cue('sd' + i, E + i * 0.055)) dust(v.x - 4, v.y, E + i * 0.055, -1, 3, 7 - i * 0.6);
      if (cue('ck', E + 1.02)) { S('sisClick', E + 1.02); K('sisGlint', { x: v.x - 8, y: v.y - 26, r: 9, t0: E + 1.02, life: 0.3 }); }
    } else if (k === 'up') {
      if (cue('go', T0 + 0.24)) { S('sisGo', T0 + 0.24); dust(v.x + 6, v.y, T0 + 0.24, 1, 7, 9); }
      for (let i = 0; i < 6; i++) if (cue('sl' + i, T0 + 0.66 + i * 0.05)) dust(v.x + 2, v.y, T0 + 0.66 + i * 0.05, 1, 3, 6); if (cue('sk', T0 + 0.66)) S('sisSkid', T0 + 0.66, { short: 1 });
      if (on(0) && cue('u', B[0].L - 0.03)) { S('sisCut', B[0].L - 0.03, { i: 2 }); S('sisLeap', B[0].L); K('sisUp', { hitBehind: a.target, x: g.x, y: g.y, t0: B[0].L - 0.03, life: 0.95 }); shake(B[0].L, 3.5); lit(V, g.x, g.y - 40, 110, 0.55, B[0].L, 0.5); }
      if (on(1) && cue('m', B[1].L - 0.09)) { const T = B[1].L - 0.09; S('sisCut', T, { i: 1 }); K('sisCut', { hitBehind: a.target, x: g.x + 34, y: g.y - 80, rx: 46, ry: 18, a0: 60, a1: -178, w: 9, in: 0.1, t0: T, life: 0.42 }); shake(B[1].L, 2.4, 0.14); }
      const z = B[2]; if (z && on(2)) { if (cue('gl', z.L - 0.34)) { S('sisGlint', z.L - 0.34); K('sisGlint', { at: () => { const e = v.art.edge(v.p), p = e[e.length - 1]; return { x: v.x - p.x, y: v.y + p.y + Math.min(0, v.lift || 0) }; }, r: 10, t0: z.L - 0.34, life: 0.26 }); }
        if (cue('d', z.L - 0.09)) { S('sisCut', z.L - 0.09, { big: 1 }); K('sisCut', { hitBehind: a.target, x: g.x + 32, y: g.y - 78, rx: 46, ry: 50, a0: -70, a1: -230, w: 13, in: 0.1, t0: z.L - 0.09, life: 0.5 }); }
        if (cue('fl', z.L + 0.2)) { S('sisLand', z.L + 0.2, { big: 1 }); dust(g.x + 6, g.y, z.L + 0.2, 1, 7, 11); dust(g.x - 6, g.y, z.L + 0.2, -1, 7, 11); shake(z.L + 0.2, 5, 0.26); K('sisMotes', { x: g.x, y: g.y, r: 34, n: 26, up: 70, t0: z.L + 0.2, life: 1.2 }); } }
    } else if (k === 'light') {
      const L = B[0].L, Z = B[n - 1].L; if (cue('hu', T0 + 0.5)) { S('sisHush', T0 + 0.5); K('sisGrey', { t0: T0 + 0.5, life: Z - T0 + 0.6 }); K('sisLine', { t0: T0 + 0.5, life: L - T0 }); }
      if (cue('ln', T0 + 1.75)) S('sisGlint', T0 + 1.75, { long: 1 }); if (cue('br', T0 + 2.6)) S('sisBreath', T0 + 2.6, { d: L - T0 - 2.9 });
      if (cue('c', L - 0.06)) { S('sisSun', L - 0.06, { huge: 1 }); K('sisFirst', { hitBehind: B[0].tgt, x: 0, y: B.reduce((s, b) => s + b.tgt.y, 0) / n - 22, hold: Z - L + 0.25, t0: L - 0.06, life: Z - L + 1.0 }); shake(L, 6, 0.3); }
      B.forEach((b, i) => { if (i && on(i) && cue('c' + i, b.L - 0.03)) { S('sisCut', b.L - 0.03, { i, big: i === n - 1 }); shake(b.L, i === n - 1 ? 6 : 4, 0.24); } if (on(i) && cue('m' + i, b.L)) { K('sisMotes', { x: b.tgt.x, y: b.tgt.y, r: 20, n: 20, up: 110, h: 34, t0: b.L, life: 1.3 }); lit(V, b.tgt.x, b.tgt.y - 26, 110, 0.6, b.L, 0.5); } });
      if (cue('dy', Z + 0.25)) { S('sisDawn', Z + 0.25); K('sisDay', { t0: Z + 0.25, life: 3.4 }); K('sisSun', { floor: true, x: 307, y: 192, r: 104, slow: 0.9, t0: Z + 0.15, life: 3.3 }); }
    }
    // the ways home: up over backwards, and down
    if (a.done && /roof|scarf/.test(k)) { const f = k === 'roof' ? 0.66 : 0.58; if (cue('fh', late + f)) { S('sisHop', late + f, { i: 1 }); dust(v.x, v.y, late + f, -1, 5, 7); } if (cue('fd', late + f + 0.46)) { S('sisLand', late + f + 0.46); dust(v.x, v.y, late + f + 0.46, 0, 6, 7); } }
    if (a.done && k === 'up' && cue('fd', late + 0.78)) { S('sisLand', late + 0.78); dust(v.x, v.y, late + 0.78, 0, 6, 7); }
    void dir;
  };
}
// her sounds: small bright bells over steel, the notes of a major chord going up
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  sisHop(S, t, o = {}) { S.thump(t, { f0: 210, f1: 120, dur: 0.06, gain: 0.2 }); S.tone(t, 0.09, { type: 'triangle', f0: 620 + 160 * (o.i || 0), f1: 900 + 200 * (o.i || 0), gain: 0.03 }); },
  sisStep(S, t) { S.thump(t, { f0: 170, f1: 90, dur: 0.05, gain: 0.2 }); S.burst(t, { dur: 0.012, f: 1900, q: 1.5, gain: 0.07 }); },
  sisGo(S, t) { S.thump(t, { f0: 160, f1: 60, dur: 0.12, gain: 0.42 }); S.noise(t, 0.34, { filter: 'bandpass', f0: 700, f1: 3200, q: 1, gain: 0.2, attack: 0.08 }); },
  sisCut(S, t, o = {}) { const i = o.i || 0, f = [1, 1.125, 1.26, 1.5][i % 4], g = o.big ? 1.2 : 0.9; S.noise(t, 0.16, { filter: 'bandpass', f0: 1100 * f, f1: 5200 * f, q: 1.3, gain: 0.26 * g, attack: 0.07 }); S.burst(t + 0.08, { dur: 0.012, f: 5600, q: 1.2, gain: 0.3 * g }); for (const [m, a] of [[1, 0.035], [2, 0.022], [3.01, 0.01]]) S.tone(t + 0.08, o.big ? 0.9 : 0.45, { type: 'sine', f0: 1175 * f * m, f1: 1172 * f * m, gain: a * g, attack: 0.001 }); if (o.big) S.thump(t + 0.03, { f0: 180, f1: 44, dur: 0.3, gain: 0.6 }); },
  sisSpin(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 500, f1: 3600, q: 1.1, gain: 0.26, attack: 0.18 }); },
  sisHm(S, t) { S.tone(t, 0.12, { type: 'triangle', f0: 880, f1: 988, gain: 0.03 }); S.tone(t + 0.12, 0.2, { type: 'triangle', f0: 1175, f1: 1175, gain: 0.03 }); },
  sisGlint(S, t, o = {}) { [[0, 1760], [0.05, 2217], [0.1, 2637], [0.15, 3520]].forEach(([w, f]) => S.tone(t + w * (o.long ? 2.2 : 1), o.long ? 1.3 : 0.5, { type: 'sine', f0: f, f1: f, gain: 0.026, attack: 0.002 })); },
  sisSun(S, t, o = {}) { const k = o.low || o.huge ? 0.5 : 1; S.thump(t, { f0: 150, f1: 30, dur: o.huge ? 0.9 : 0.5, gain: 0.95 }); S.noise(t, o.huge ? 1 : 0.5, { filter: 'lowpass', f0: 2600, f1: 200, gain: 0.32, attack: 0.002 }); [587, 740, 880, 1175].forEach((f, i) => S.tone(t + i * 0.03, 1.2 + (o.huge ? 1 : 0), { type: 'sine', f0: f * k * (o.huge ? 2 : 1), f1: f * k * (o.huge ? 2 : 1), gain: 0.045, attack: 0.004 })); S.noise(t + 0.1, 0.9, { filter: 'bandpass', f0: 500, f1: 2400, q: 0.8, gain: 0.1, attack: 0.2 }); },
  sisBonk(S, t) { S.thump(t, { f0: 260, f1: 110, dur: 0.1, gain: 0.7 }); S.tone(t, 0.12, { type: 'triangle', f0: 520, f1: 310, gain: 0.07, attack: 0.001 }); S.burst(t, { dur: 0.02, f: 1500, q: 1.4, gain: 0.3 }); },
  sisLeap(S, t) { S.thump(t, { f0: 140, f1: 48, dur: 0.18, gain: 0.55 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 500, f1: 4600, q: 1, gain: 0.22, attack: 0.08 }); },
  sisDive(S, t) { S.thump(t, { f0: 200, f1: 90, dur: 0.1, gain: 0.5 }); S.noise(t, 0.2, { filter: 'bandpass', f0: 4200, f1: 700, q: 1.2, gain: 0.32, attack: 0.12 }); },
  sisPat(S, t) { for (const w of [0, 0.09]) S.noise(t + w, 0.05, { filter: 'lowpass', f0: 1500, f1: 500, gain: 0.14, attack: 0.003 }); },
  sisCloth(S, t, o = {}) { const d = o.big ? 0.28 : 0.16; S.noise(t, d, { filter: 'bandpass', f0: 500, f1: 1700, q: 0.8, gain: 0.22, attack: d * 0.3 }); S.burst(t + d * 0.7, { dur: 0.02, f: 1200, q: 0.9, gain: 0.16 }); },
  sisRip(S, t) { S.noise(t, 0.2, { filter: 'highpass', f0: 1600, f1: 4600, gain: 0.2, attack: 0.004 }); for (let i = 0; i < 8; i++) S.burst(t + i * 0.02, { dur: 0.008, f: 2200 + 300 * (i % 3), q: 2, gain: 0.13 }); },
  sisLap(S, t, o = {}) { const d = o.d || 2.4; S.noise(t, d, { filter: 'bandpass', f0: 380, f1: 1500, q: 0.8, gain: 0.24, attack: d * 0.7 }); for (let i = 0; i < d / 0.13; i++) S.thump(t + i * 0.13, { f0: 160, f1: 80, dur: 0.05, gain: 0.16 }); },
  sisSkid(S, t, o = {}) { const d = o.short ? 0.26 : 0.55; S.noise(t, d, { filter: 'bandpass', f0: 1900, f1: 500, q: 0.9, gain: 0.26, attack: 0.02 }); },
  sisClick(S, t) { S.burst(t, { dur: 0.012, f: 3400, q: 3, gain: 0.4 }); S.tone(t, 0.6, { type: 'sine', f0: 2349, f1: 2349, gain: 0.04, attack: 0.001 }); S.tone(t, 0.9, { type: 'sine', f0: 3520, f1: 3520, gain: 0.02, attack: 0.001 }); },
  sisLand(S, t, o = {}) { S.thump(t, { f0: o.big ? 140 : 190, f1: o.big ? 36 : 80, dur: o.big ? 0.3 : 0.08, gain: o.big ? 0.8 : 0.32 }); S.noise(t, o.big ? 0.24 : 0.08, { filter: 'lowpass', f0: 1200, f1: 260, gain: 0.16, attack: 0.003 }); },
  sisHush(S, t) { S.noise(t, 1.2, { filter: 'lowpass', f0: 1800, f1: 120, gain: 0.18, attack: 0.02 }); S.tone(t + 0.2, 3, { type: 'sine', f0: 294, f1: 294, gain: 0.03, attack: 1 }); },
  sisBreath(S, t, o = {}) { S.noise(t, 0.55, { filter: 'bandpass', f0: 900, f1: 2200, q: 1.2, gain: 0.1, attack: 0.4 }); [294, 440, 587].forEach(f => S.tone(t, (o.d || 1.2) + 0.2, { type: 'sine', f0: f, f1: f, gain: 0.03, attack: (o.d || 1.2) * 0.8 })); },
  sisDawn(S, t) { [294, 370, 440, 587, 740, 880].forEach((f, i) => S.tone(t + i * 0.14, 3, { type: 'sine', f0: f, f1: f, gain: 0.034, attack: 0.25 })); },
});
