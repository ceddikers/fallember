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
// embers, always up
FX_KINDS.sisMotes = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const H = j => hash2(i, j, e.seed), s = (dt - H(1) * (e.lag || 0.12)) / (0.45 + 0.6 * H(2)); if (s < 0 || s > 1) continue; const x = e.x + (H(3) - 0.5) * e.r * 2 + Math.sin(s * 6 + i) * 3, y = e.y - (e.up || 60) * easeOut(s) * (0.4 + H(4)) - H(5) * (e.h || 6); q.globalAlpha = 1 - s * s; sfxPx(q, x, y, H(6) < 0.3 ? 2 : 1, H(6) < 0.3 ? 2 : 1, s < 0.3 ? SFX_C.hot : s < 0.6 ? SFX_C.gold : SFX_C.rose); } q.globalAlpha = 1; };
// a four pointed glint
FX_KINDS.sisGlint = (q, e, u) => { const r = Math.round(e.r * Math.sin(Math.PI * Math.min(1, u * 1.05))), P = e.at ? e.at() : e; if (!P || r < 1) return; sfxGlow(q, P.x, P.y, r * 2, SFX_G, 0.35); for (let i = -r; i <= r; i++) { const k = 1 - Math.abs(i) / r, w = k > 0.7 ? 2 : 1; sfxPx(q, P.x + i, P.y - w / 2, 1, w, k > 0.4 ? '#ffffff' : SFX_C.gold); sfxPx(q, P.x - w / 2, P.y + i, w, 1, k > 0.4 ? '#ffffff' : SFX_C.gold); } };
// dust behind her feet, warm at its edge
FX_KINDS.sisDust = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const H = j => hash2(i, j, e.seed), k = easeOut(u), R = e.r * (0.4 + 0.5 * H(1)) * (1 - u), x = e.x + (e.d || 0) * k * e.r * (1 + 2.4 * H(2)) + (H(3) - 0.5) * e.r * 1.4, y = e.y - k * e.r * 0.9 * H(4); if (R < 1) continue; q.globalAlpha = 0.75 * (1 - u); for (let j = -R; j <= R; j++) { const w = Math.sqrt(Math.max(0, R * R - j * j)); sfxPx(q, x - w, y + j * 0.7, Math.round(w * 2), 1, j < -R * 0.3 ? '#ffd8b0' : '#b88aa8'); } } q.globalAlpha = 1; };

// ---------------------------------------------------------------- the shapes, one a move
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
FX_KINDS.sisDay = (q, e, u, dt) => { const k = smooth(clamp(dt / 0.7, 0, 1)) * sfxOut(dt, e.life, 1.3);
  for (let i = 0; i < 60; i++) { const H = j => hash2(i, j, 21), s = (dt * (0.16 + 0.14 * H(1)) + H(2)) % 1; q.globalAlpha = k * Math.sin(s * Math.PI); sfxPx(q, H(3) * 660 - 10 + Math.sin(s * 7 + i) * 6, 350 - s * 260, H(4) < 0.25 ? 2 : 1, H(4) < 0.25 ? 2 : 1, H(5) < 0.5 ? SFX_C.gold : '#ffb8a0'); } q.globalAlpha = 1; };

// ---------------------------------------------------------------- where they are
{
  const moved = (v, t) => {
    const F = View.F, a = F && F.act; if (!a || !a.move || !a.move.sis || t < a.t0) return null;
    if (v.u === a.actor) {
      return SIS_PATH[a.move.sis] ? sisPathAt(a, View.dispTime(a, t)) : null;          // (sister-light.js, sister-suns.js)
    }
    // Up: whoever she takes with her. First Light: all of them, while they fall
    { const up = sisUpOf(a, v.u, t); if (up > 0.2) return { x: v.u.x, y: v.u.y, up }; }
    return null;
  };
  const hook = () => { if (View.posHook && View.posHook.sis) return; const h0 = View.posHook, h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || moved(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.sis = true; View.posHook = h; };
  const rs0 = View.reset; View.reset = function (F) { hook(); return rs0.call(this, F); }; hook(); if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', hook);
  // hits land where the one in the air is
  const ca = View.contactAt; View.contactAt = function (a) { const c = ca.call(this, a); const up = a.move && this.F && a.target ? sisUpOf(a, a.target, this.F.t) : 0; return up ? { x: c.x, y: c.y - up } : c; };
  const ad = Fx.add; Fx.add = function (o) { const F = View.F, a = F && F.act; if (a && a.move && (a.move.sis === 'up' || a.move.sis === 'light') && !o.sis && o.y != null && o.t0 != null && a.target && Math.abs(o.x - a.target.x) < 60) { const up = sisUpOf(a, a.target, o.t0); if (up > 1 && (o.place || o.y > a.target.y - up + 5)) { o.y -= up; if (o.place) { const pl = o.place; o.place = () => { const r = pl(); if (r && r.y != null && r.y > a.target.y - up + 5) r.y -= up; return r; }; } } } return ad.call(this, o); };
}
const sisUpOf = (a, u, t) => (a.move.sis === 'up' ? (a.target === u && !u.down ? sisLift(a, t) : 0) : a.move.sis === 'light' && u.side === 'hero' && typeof dnLift === 'function' ? dnLift(a, u, t) : 0);          // (how far off the floor she has somebody)
function sisLift(a, t) {          // (up with the first, higher with the second, and down with the third)
  const B = a.blows, L = B.map(b => b.L), n = a.done ? a.bi : B.length, off = n > 2 ? L[2] : a.done ? a.lastL + 0.1 : 1e9; if (t < L[0] || (a.done && a.bi < 1)) return 0; const s = t - L[0], h = t < off ? t : off, up = 58 * easeOut(clamp((h - L[0]) / 0.34, 0, 1)) + (n > 1 && B[1] ? 52 * easeOut(clamp((h - L[1]) / 0.36, 0, 1)) : 0) + 3 * Math.sin(Math.max(0, s - 0.34) * 3); return t < off ? up : Math.max(0, up * (1 - Math.pow(clamp((t - off - 0.03) / 0.17, 0, 1), 1.7)));
}

// ---------------------------------------------------------------- the camera. rows: [when, who (h her, t the one hit, m between), dx, dy, zoom, how much of it is ours]
{
  ART.sister.cineCam = function (V, a, t, c) {
    const f = a.move && SIS_CAM[a.move.sis]; if (!f || Settings.motion === 'reduced' || !a.blows[0]) return null; if (a.done && a.bi < a.blows.length) return null;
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
    if (SIS_ACT[k]) return SIS_ACT[k]({ V, a, t, v, tv, g, B, n, T0, S, on, K, dust, cue, shake, late, lit: (x, y, r, al, T, life) => lit(V, x, y, r, al, T, life) });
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
      if (a.done && slWhole(a)) { if (cue('wh', late + 0.6)) S('sisLeap', late + 0.6); if (cue('ln', late + 1.16)) { S('sisLand', late + 1.16); dust(a.actor.x, a.actor.y, late + 1.16, 0, 8, 9); }
        if (cue('pf', late + 1.86)) { S('sisPuff', late + 1.86); const e = slNow(v, a, V.dispTime(a, t)), k = 1 / SL_LONG; K('sisPuff', { x: e.b.x + (e.e.x - e.b.x) * k, y: e.b.y + (e.e.y - e.b.y) * k - 4, t0: late + 1.86, life: 1.1 }); } }
    }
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
