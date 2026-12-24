'use strict';
// THE NET MENDER (area 5 act 2, plan 77 number 10), his effects and sounds: his nets, in the air and on somebody, the line back to his hands, the thread, and what the menu says to whoever's in there.
Object.assign(SOUNDS, {
  // a quarter of a mile of string being picked up
  nmdRustle(S, t, o = {}) { const L = o.L || 0.3, g = o.g || 1; for (let i = 0; i < L * 34; i++) S.noise(t + i / 34, 0.04, { filter: 'bandpass', f0: 900 + 500 * ((i * 7) % 5), f1: 700 + 300 * ((i * 3) % 4), q: 1.6, gain: 0.13 * g * (0.5 + 0.5 * ((i * 5) % 3)), attack: 0.008 }); },
  nmdWhirl(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.4 / k, f0: 160 * k, fp: 620 * k, f1: 200 * k, q: 0.9, gain: 0.42 * (o.g || 1), peak: 0.5 }); S.noise(t + 0.06, 0.24, { filter: 'bandpass', f0: 1500, f1: 1000, q: 1, gain: 0.1, attack: 0.1 }); },
  // and it opens
  nmdOpen(S, t) { S.swish(t, { dur: 0.36, f0: 240, fp: 1200, f1: 380, q: 0.7, gain: 0.5, peak: 0.3 }); S.thump(t + 0.1, { f0: 130, f1: 60, dur: 0.16, gain: 0.35 }); for (let i = 0; i < 8; i++) S.burst(t + 0.05 + i * 0.03, { dur: 0.008, f: 1500 + 240 * ((i * 3) % 5), q: 5, gain: 0.12 }); },
  nmdCorks(S, t, o = {}) { const n = o.n || 6, g = o.g || 1; for (let i = 0; i < n; i++) { const d = 0.026 * i + 0.01 * ((i * 7) % 3); S.pluck(t + d, { f: 420 + 90 * ((i * 5) % 4), gain: 0.26 * g, dur: 0.06 }); S.burst(t + d, { dur: 0.01, f: 1200 + 200 * (i % 3), q: 2, gain: 0.22 * g }); } S.noise(t, 0.16, { filter: 'lowpass', f0: 1800, f1: 400, gain: 0.3 * g, attack: 0.002 }); },
  nmdCreak(S, t, o = {}) { const k = o.k || 1; for (let i = 0; i < 7; i++) S.noise(t + i * 0.024, 0.028, { filter: 'bandpass', f0: (430 + i * 26) * k, f1: (400 + i * 26) * k, q: 12, gain: 0.5, attack: 0.004 }); S.tone(t, 0.16, { type: 'triangle', f0: 96 * k, f1: 128 * k, gain: 0.16, attack: 0.01 }); },
  // hup. No words in it
  nmdHup(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.tone(t, 0.16, { type: 'sawtooth', f0: 118 * k, f1: 92 * k, gain: 0.07 * g, attack: 0.01 }); for (const f of [420, 980]) S.noise(t, 0.15, { filter: 'bandpass', f0: f * k, f1: f * 0.8 * k, q: 6, gain: 0.3 * g, attack: 0.01 }); },
  nmdBoot(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.03, f: 460, q: 0.6, gain: 0.8 * g }); S.thump(t, { f0: 210, f1: 46, dur: 0.26, gain: 0.9 * g }); S.noise(t, 0.09, { filter: 'lowpass', f0: 2200, f1: 500, gain: 0.4 * g, attack: 0.001 }); S.pluck(t + 0.01, { f: 104, gain: 0.3 * g, dur: 0.16 }); },
  nmdPrick(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.014, f: 2100 * k, q: 1.4, gain: 0.5 }); S.pluck(t, { f: 320 * k, gain: 0.36, dur: 0.08 }); S.thump(t, { f0: 260 * k, f1: 110, dur: 0.08, gain: 0.42 }); },
  // the thread, going through
  nmdZip(S, t, o = {}) { const L = o.L || 0.2, k = o.k || 1; for (let i = 0; i < L * 60; i++) S.noise(t + i / 60, 0.02, { filter: 'bandpass', f0: (1300 + 1500 * i / (L * 60)) * k, f1: (1400 + 1500 * i / (L * 60)) * k, q: 5, gain: 0.2 * (o.g || 1), attack: 0.004 }); },
  nmdTwang(S, t, o = {}) { const k = o.k || 1; S.pluck(t, { f: 196 * k, gain: 0.5, dur: 0.34 }); S.pluck(t + 0.006, { f: 294 * k, gain: 0.24, dur: 0.24 }); S.burst(t, { dur: 0.016, f: 1500, q: 0.9, gain: 0.5 }); S.thump(t, { f0: 180, f1: 60, dur: 0.16, gain: 0.5 }); },
  nmdTear(S, t, o = {}) { const g = o.g || 1; for (let i = 0; i < 9; i++) S.burst(t + i * 0.017 + 0.004 * (i % 3), { dur: 0.012, f: 2600 - 170 * i, q: 1.6, gain: 0.34 * g * (1 - i / 13) }); S.noise(t, 0.2, { filter: 'bandpass', f0: 3000, f1: 1100, q: 0.9, gain: 0.3 * g, attack: 0.004 }); },
  nmdTick(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.008, f: 1900 * k, q: 3, gain: 0.24 }); S.pluck(t, { f: 520 * k, gain: 0.14, dur: 0.05 }); },
  nmdPlonk(S, t, o = {}) { const k = o.k || 1; for (const d of [0, 0.03, 0.05]) S.pluck(t + d, { f: (200 - d * 900) * k, gain: 0.34, dur: 0.1 }); S.burst(t, { dur: 0.02, f: 760 * k, q: 1, gain: 0.44 }); S.thump(t, { f0: 180 * k, f1: 70, dur: 0.12, gain: 0.44 }); },
});

// ---------------------------------------------------------------- a net, open: a flower of cord round one place, or a tent with somebody in it
// x y its middle, R how wide, H how far its edge hangs under its middle, k how flat it lies to us (1: face on), rot, op 0..1 how far the petals are out, half: -1 the back of it, 1 the front, 0 both. only: -1 or 1, one side of it (it's been cut)
const nmdCorkPic = () => rftPic('nmdck', [-5, -5, 6, 5], () => nmdCork(0, 0, 2.6));
function nmdWeb(q, o) {
  const { x, y, R, H } = o, n = 11, k = o.k, rot = o.rot || 0, op = o.op ?? 1, pt = (r, a) => { const pe = 1 - (1 - op) * 0.55 * Math.abs(Math.sin(a * 4 - rot * 4)), s = R * Math.sin(r * Math.PI / 2) * (1 - (1 - pe) * r * r); return [x + s * Math.cos(a), y + H * Math.pow(r, 1.7) + s * k * Math.sin(a), Math.sin(a)]; };
  const m = Math.max(5, Math.ceil((R + Math.abs(H)) / 3)), dots = [], ok = (X, z) => !(o.half && (z > 0 ? 1 : -1) !== o.half) && !(o.only && (X > x ? 1 : -1) !== o.only), rows = new Map(), row = (X, Y) => { const w = rows.get(Y); if (!w) rows.set(Y, [X, X]); else { if (X < w[0]) w[0] = X; if (X > w[1]) w[1] = X; } };
  for (const d of [-1, 1]) for (let i = 0; i < n; i++) { let p = null; for (let j = 1; j <= m; j++) { const r = j / m, [X, Y, z] = pt(r, rot + i / n * TAU + d * 1.5 * r), kn = Math.abs(((1.5 * r * n / Math.PI) % 1 + 1) % 1 - 0.5) > 0.4, c = [Math.round(X), Math.round(Y), z, kn]; if (p) { const l = Math.max(Math.abs(c[0] - p[0]), Math.abs(c[1] - p[1]), 1); for (let k = 1; k <= l; k++) { const a = Math.round(lerp(p[0], c[0], k / l)), b = Math.round(lerp(p[1], c[1], k / l)); if (ok(a, z)) { dots.push([a, b, z, k === l && kn]); row(a, b); } } } p = c; } }
  // (it's a dark green net: the space between the cords is a little darker than what's behind it, and there's a dark edge under each cord, or it's lost on the boards)
  if (o.half !== 1) { q.fillStyle = `rgba(10,44,46,${o.dk ?? 0.34})`; for (const [Y, [a, b]] of rows) q.fillRect(a, Y, b - a + 1, 1); }
  q.fillStyle = 'rgba(12,24,28,0.62)'; for (const [X, Y] of dots) q.fillRect(X, Y + 1, 1, 1); for (const [X, Y, z, kn] of dots) { q.fillStyle = z < -0.1 ? (kn ? '#a89868' : '#6c6444') : kn ? '#fff4c8' : '#c8b078'; q.fillRect(X, Y, kn && z > 0 ? 2 : 1, 1); }
  const N = Math.max(14, Math.ceil(R * 2.6)); for (let i = 0; i < N; i++) { const [X, Y, z] = pt(1, rot + i / N * TAU); if (o.half && (z > 0 ? 1 : -1) !== o.half || o.only && (X > x ? 1 : -1) !== o.only) continue; se5Px(q, X, Y + 1, '#3c3420', 2, 1); se5Px(q, X, Y, z < 0 ? '#8c8458' : '#ffe8a4', 2, 1); }
  for (let i = 0; i < 8; i++) { const [X, Y, z] = pt(1, rot + (i + 0.5) / 8 * TAU); if (o.half && (z > 0 ? 1 : -1) !== o.half || o.only && (X > x ? 1 : -1) !== o.only) continue; rftPut(q, nmdCorkPic(), X, Y); }
}
// a line from A to B, and how much of it is lying about: 0 as tight as it goes, 1 along the deck
function nmdLine(q, A, B, sl, fy, t, wob = 0) {
  const n = Math.max(6, Math.ceil(Math.hypot(B.x - A.x, B.y - A.y) / 1.6)); let px = null; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(A.x, B.x, u); let y = lerp(A.y, B.y, u) + 4 * u * (1 - u) * (14 + 30 * sl) * (sl > 0 ? 1 : 0) + wob * Math.sin(u * Math.PI * 3) * Math.sin(t * 60); if (sl > 0) { const f = fy + 2.4 * Math.sin(u * 9); if (y > f) y = f; } const X = Math.round(x), Y = Math.round(y); if (px && Math.abs(Y - px[1]) > 1) { const s = Y > px[1] ? 1 : -1; for (let v = px[1] + s; v !== Y; v += s) se5Px(q, X, v, '#c8b078'); } se5Px(q, X, Y + 1, 'rgba(20,20,28,0.6)', 2, 1); se5Px(q, X, Y, (i >> 1) & 1 ? '#fff4c8' : '#c8b078', 2, 1); px = [X, Y]; }
}
const nmdHead = v => Math.min(54, ((v.art && v.art.tall) || 44) + 8);

// ---------------------------------------------------------------- his place: the stool, the heap behind and the heap in front
const nmdStoolDn = () => rftPic('nmdsd', [-20, -16, 20, 8], () => { const f = clbFrame({ x: 6, y: -6 }, -84), u = (x, y) => f(x + 8, y + 7); for (const [a, b] of [[[-14, -14], [-18, 0]], [[-8, -14], [-8, 0]], [[-2, -14], [2, 0]]]) a5Mass([['c', u(...a), u(...b), 1.8, 1.4]], A5EWD, { grain: 0.2, amb: 0.1 }); a5Mass([['c', u(-15, -14), u(-1, -14), 2.4, 2.4]], A5EWD, { grain: 0.3, dir: 1.5, len: 8, amb: 0.24 }); });
// (the pictures are painted turned to the right, as bodies are; he's on the other side)
const nmdPut2 = (() => { const M = new Map(); return (q, st, x, y) => { let m = M.get(st); if (!m) { const c = document.createElement('canvas'); c.width = st.w; c.height = st.h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(st.w, 0); g.scale(-1, 1); g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); m = { c, w: st.w, h: st.h, ox: -st.ox - st.w, oy: st.oy }; M.set(st, m); } rftPut(q, m, x, y); }; })();
function nmdPile(v) {
  const F0 = View.F, cam = () => (View.F.act && View.F.act.actor.side === 'hero'), S = t => { const u = v.u, a = View.F.act || null, ar = v.nmdAr != null ? t - v.nmdAr : 9, mine = a && a.actor === u ? a : null; return { u, ar: ar >= 0 && ar < 2.6 ? ar : 9, mine, s: mine ? t - a.t0 : 0, A: u.down ? v.alpha : 1 }; };
  const sh = (q, x, y, w) => { q.fillStyle = 'rgba(8,8,24,0.3)'; q.fillRect(Math.round(x - w / 2), Math.round(y), w, 2); };
  sfkProp(v, 'nmdBk', () => v.u.y - 1.2, (q, t) => {
    const { u, ar, mine, s, A } = S(t); if (A <= 0) return; const g0 = q.globalAlpha; q.globalAlpha = g0 * A; const x = u.x, y = u.y;
    if (ar < 1.34) { const X = v.x + 2, b = Math.abs(Math.sin(ar * 13)) * 1.4; sh(q, X + 38, y, 44); nmdPut2(q, nmdBack(), X + 30, y - b); nmdLine(q, { x: X + 6, y: y - 30 }, { x: X + 42, y: y - 12 }, 0, y, t); } else { sh(q, x + 28, y, 42); nmdPut2(q, nmdBack(), x, y); }
    const over = mine && mine.sf && mine.sf.over != null ? s - mine.sf.over : u.down && v.nmdFl != null ? v.nmdFl - 0.3 : -1;
    if (ar < 1.28) nmdPut2(q, nmdStool(), v.x - 10, y - 13); else if (over > 0.16 && (over < 1.52 || u.down)) { const k = clamp((over - 0.16) / 0.2, 0, 1); rftPut(q, nmdStoolDn(), x - 10 * k, y + 3 - 12 * k * (1 - k)); } else { sh(q, x + 8, y, 22); nmdPut2(q, nmdStool(), x, y); } q.globalAlpha = g0;
  });
  sfkProp(v, 'nmdFr', () => v.u.y + (cam() ? -0.9 : 1.2), (q, t) => {
    const { u, ar, mine, s, A } = S(t); if (A <= 0) return; if (ar < 1.42) return; const g0 = q.globalAlpha; q.globalAlpha = g0 * A; const id = mine && mine.id, away = v.nmdOut || F0.units.some(h => h.nmdNet && h.nmdNet.by === u.id), sit = !v.nmdUp && id !== 'nmdHaul' && !u.down && !v.p.nb;
    const want = id === 'nmdCast' && s > 0.44 ? 2 : away ? (sit ? 1.6 : 2) : sit ? 0 : 1, dt = clamp(t - (v.nmdPt ?? t), 0, 0.1); v.nmdPt = t; v.nmdPk = v.nmdPk == null ? want : v.nmdPk + clamp(want - v.nmdPk, -dt * 7, dt * 7);
    let x = u.x, y = u.y, h = 0; if (ar < 1.62) { const k = (ar - 1.42) / 0.2; x += 40 * (1 - k); h = 26 * 4 * k * (1 - k) * 0.6; } const bp = v.nmdBump != null ? t - v.nmdBump : 9; if (bp > 0 && bp < 0.4) h += 4 * Math.sin(bp / 0.4 * Math.PI); sh(q, x - 29, y + 2, 46); nmdPut2(q, nmdFront(v.nmdPk), x, y + 1 - h); q.globalAlpha = g0;
  });
}

// ---------------------------------------------------------------- Cast: from his hands, open, over them, and down
function nmdFly(V, a) {
  const S = a.sf, T0 = a.t0, b = a.blows[0], tv = V.of(b.tgt || a.target), av = V.of(a.actor), hold = S.T - NMD_DROP; let A = null, end = 0; if (!tv) return; av.nmdOut = true;
  const at = s => { const z = clamp((s - S.tr) / NMD_FL, 0, 1), e = 1 - Math.pow(1 - z, 1.8), hx = tv.x - 1, hy = tv.y + (tv.lift || 0), g = clamp((s - S.tr - NMD_FL) / Math.max(0.05, S.hg), 0, 1), d = clamp((s - hold) / NMD_DROP, 0, 1), top = hy - 100 + 9 * g, c = clamp((s - S.T) / 0.07, 0, 1), dd = d * d; return { x: lerp(A.x, hx, e), y: lerp(lerp(A.y, top, e) - 26 * Math.sin(Math.PI * z) * (1 - z), hy - nmdHead(tv), dd), R: lerp(lerp(8, 56, Math.pow(z, 0.8)), 27, lerp(dd * 0.4, 1, c)), H: lerp(lerp(3, 7, z), lerp(34, nmdHead(tv) + 2, c), dd), k: lerp(lerp(0.95, 0.4, z), 0.34, dd), rot: -7.5 * (1 - Math.pow(1 - z, 1.6)) - 1.1 * Math.min(1, (s - S.tr) / 1.6), op: smooth(clamp((z - 0.12) / 0.6, 0, 1)) }; };
  const done = t => b.grade && t >= b.L, y = f => () => (b.grade || V.F.t > T0 + hold ? tv.u.y + f : Math.max(tv.u.y, av.u.y) + 1.8 + f * 0.1), line = (q, o, t) => { const h = av.nmdM; if (h) nmdLine(q, { x: h.x, y: h.y }, { x: o.x, y: o.y }, 0.55, av.u.y + 3, t); };
  // its shadow's there before it is
  sfkStand(T0 + S.tr + 0.2, 6, () => tv.u.y - 2.4, (q, z, t) => { if (done(t)) return; const w = Math.round(46 * smooth(clamp(z / 0.4, 0, 1))), h = Math.max(2, Math.round(w * 0.2)); q.fillStyle = 'rgba(8,8,24,0.34)'; for (let i = -h; i <= h; i++) { const l = Math.round(w * Math.sqrt(1 - (i / (h + 0.5)) ** 2)); q.fillRect(Math.round(tv.x) - l, Math.round(tv.u.y) + i, l * 2, 1); } });
  sfkStand(T0 + S.tr, 6, y(-0.7), (q, z, t) => { if (done(t)) return; if (!A) { const m = av.nmdM || av; A = { x: m.x - 8, y: m.y }; } const s = t - T0, o = at(Math.min(s, S.T + 0.07)); line(q, o, t); nmdWeb(q, Object.assign({ half: s > hold ? -1 : 0 }, o)); });
  sfkStand(T0 + S.tr, 6, y(0.7), (q, z, t) => { const s = t - T0; if (done(t)) { if (!end) { end = t; av.nmdOut = false; const g = b.key === 'dodge' ? 'dodge' : b.grade; if (g === 'clean') nmdHalves(tv, t, 1); else if (g === 'good' || g === 'dodge') nmdFlat(tv.x + (g === 'good' ? -24 : 2), tv.u.y + 1, tv.x, tv.y - (g === 'good' ? nmdHead(tv) * 0.8 : 20), t); } return; } if (A && s > hold) nmdWeb(q, Object.assign({ half: 1 }, at(Math.min(s, S.T + 0.07)))); });
}
// cut in two: each half goes over its own way, lies there, and is gone
function nmdHalves(v, t0, pw = 1) {
  const x = v.x, y = v.y + (v.lift || 0), fy = v.u.y, hd = nmdHead(v); for (const d of [-1, 1]) sfkStand(t0, 2.2, () => fy + (d < 0 ? -0.8 : 0.9), (q, s) => { if (s > 1.75 && Math.floor(s * 22) & 1) return; const k = clamp(s / 0.42, 0, 1), e = 1 - Math.pow(1 - k, 2.2); nmdWeb(q, { x: x + d * (8 + 26 * e * pw), y: lerp(y - hd - 6 * Math.sin(Math.PI * k), fy - 2, k * k), R: 26 - 4 * k, H: lerp(hd, 2, k * k), k: 0.34, rot: d * e * 0.9, only: d }); });
}
// off, whole, and lying on the deck
function nmdFlat(x, fy, x0, y0, t0) { sfkStand(t0, 2, () => fy - 1.4, (q, s) => { if (s > 1.6 && Math.floor(s * 22) & 1) return; const k = clamp(s / 0.3, 0, 1); nmdWeb(q, { x: lerp(x0, x, smooth(k)), y: lerp(y0, fy - 1, k * k), R: 30, H: lerp(30, 1, k), k: 0.34, rot: 0.6 * k }); }); }
// back to him in one piece, end over end
function nmdBackTo(v, w, t0) { const x = v.x, y = v.y - 30, X = w.u.x - 30, Y = w.u.y - 4; sfkStand(t0, 0.5, () => Math.max(v.u.y, w.u.y) + 1.5, (q, s) => { const k = clamp(s / 0.44, 0, 1); if (k >= 1) return; nmdWeb(q, { x: lerp(x, X, k), y: lerp(y, Y, k) - 46 * 4 * k * (1 - k), R: 24 - 8 * k, H: 14 * Math.cos(k * 7), k: 0.5, rot: k * 5 }); }); w.nmdBump = t0 + 0.4; }

// ---------------------------------------------------------------- somebody in it. Every fighter's own view has one, and it's there while they are
function nmdOn(v) {
  const o = (t, half) => { const n = v.u.nmdNet, s = t - n.t0, a = View.F.act, wr = Math.exp(-s * 5) * Math.sin(s * 26) * 3, dr = n.trade ? clamp(s / 0.2, 0, 1) : 1, st = Settings.motion === 'reduced' ? 0 : Math.sin(t * 2.1 + v.u.id) > 0.86 ? 1.4 * Math.sin(t * 30) : 0; void a; return { x: v.x - 1 + st, y: v.y + (v.lift || 0) - nmdHead(v) - 44 * (1 - dr * dr), R: 27 + wr, H: nmdHead(v) + 2, k: 0.32, rot: 0.05 * st - 8.6, half }; }, on = () => v.u.nmdNet && v.alpha > 0 && !v.u.down;
  const ln = (q, t) => { const w = View.vis.find(p => p.u.id === v.u.nmdNet.by); if (!w || w.u.down) return; const a = View.F.act, S = a && a.id === 'nmdHaul' && a.sf, s = S ? t - a.t0 : 0, hand = S && s > 0.24 || a && a.id === 'nmdCast' && a.actor === w.u, h = hand && w.nmdM ? w.nmdM : { x: w.u.x - 34, y: w.u.y - 9 }; let sl = 0.8, wob = 0; if (S && s > 0.24) { const D = S.D.find(d => s >= d[0] && s < d[1]); sl = D ? 0 : s > S.T ? 0.5 : 0.24; wob = D ? 1.6 * Math.exp(-(s - D[0]) * 14) : 0; } nmdLine(q, h, { x: v.x, y: v.y + (v.lift || 0) - nmdHead(v) }, sl, Math.max(v.u.y, w.u.y) + 2, t, wob); };
  sfkProp(v, 'nmdA', () => v.u.y - 0.7, (q, t) => { if (!on()) return; ln(q, t); nmdWeb(q, o(t, -1)); }); sfkProp(v, 'nmdB', () => v.u.y + 0.7, (q, t) => { if (on()) nmdWeb(q, o(t, 1)); });
}

// ---------------------------------------------------------------- the shapes of it
const NMD_TH = ['#4c3818', '#a07c30', '#e4d090', '#fffce0', '#ffffff'], NMD_BT2 = ['#1c1008', '#54381c', '#a87c44', '#f0d8a8', '#ffffff'];
// in and out: a row of stitches, first over the line and then under it
FX_KINDS.nmdStitch = (q, e, u, dt) => { const T = e.T || NMD_TH, f = bxFade(u, 0.4), n = 5, R = e.R, c = Math.cos(e.a || 0), s = Math.sin(e.a || 0); for (let i = 0; i < n; i++) { const o = bxPop(dt - i * 0.018, 0.04); if (o <= 0) continue; const m = (i - (n - 1) / 2) / (n - 1) * 2, x0 = m * R, y0 = (i & 1 ? 1 : -1) * R * 0.17, l = R * 0.3 * o, P = []; for (let j = 0; j <= 5; j++) { const k = j / 5 * 2 - 1, X = x0 + k * l, Y = y0 + (i & 1 ? -1 : 1) * R * 0.14 * k * k; P.push([e.x + X * c - Y * s, e.y + X * s + Y * c, Math.max(0.5, R * 0.085 * (1 - k * k * 0.9) * (1 - 0.5 * u) * (i === 2 ? 1.5 : 1))]); } bxStroke(q, P, T, f, e.seed + i, 1); } };
// pulled tight: a slip knot. The loop gets smaller, both ends get longer
FX_KINDS.nmdTug = (q, e, u, dt) => { const T = e.T || NMD_TH, f = bxFade(u, 0.4), g = 1 - Math.exp(-dt * 15), R = e.R, d = e.dir || 1, l = lerp(0.62, 0.3, g), P = [], n = 20, o = bxPop(dt, 0.05); for (let i = 0; i <= n; i++) { const k = i / n * 2 - 1, a = Math.abs(k), s = Math.sign(k) || 1; let x, y; if (a < 0.5) { const w = a / 0.5 * 2.5; x = -d * Math.cos(w) * l * R; y = s * Math.sin(w) * l * R * 0.66; } else { const w = (a - 0.5) / 0.5, c = 2.5; x = lerp(-d * Math.cos(c) * l * R, d * R * (0.95 + 0.5 * g), w * o); y = lerp(s * Math.sin(c) * l * R * 0.66, -s * R * lerp(0.34, 0.12, g) - 3, w * o); } P.push([e.x + x, e.y + y, Math.max(0.5, R * 0.07 * (1 - Math.pow(a, 3)) * (1 - 0.5 * u))]); } bxStroke(q, P, T, f, e.seed, 1); };
if (typeof EnPaint !== 'undefined') for (const k of ['nmdStitch', 'nmdTug']) FX_KINDS[k] = EnPaint.wrap(FX_KINDS[k]);

// ---------------------------------------------------------------- the moves
const nmdCross = (q, x, y, c = '#fff4c8') => { for (let i = -2; i <= 2; i++) { se5Px(q, x + i, y + i + 1, '#2c2418'); se5Px(q, x + i, y - i + 1, '#2c2418'); } for (let i = -2; i <= 2; i++) { se5Px(q, x + i, y + i, c); se5Px(q, x + i, y - i, c); } };
ART.netmender.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X, S = a.sf, B = a.blows, id = a.id; if (!av || !S) return;
  if (S.up != null) at('gu', T0 + 0.2, q => play('nmdHup', q, { g: 0.5, k: 1.1 })); if (S.sit != null && (a.done || !B.length)) at('st', T0 + S.sit, q => { play('nmdPlonk', q, { k: 0.8 }); play('nmdHup', q + 0.03, { g: 0.5, k: 0.8 }); });
  if (id === 'nmdCast') {
    at('ga', T0 + 0.28, q => play('nmdRustle', q, { L: 0.5 })); S.sw.forEach((z, i) => at('w' + i, T0 + z + 0.02, q => play('nmdWhirl', q, { k: 0.9 + 0.15 * i }))); at('wd', T0 + S.tr - 0.26, q => play('nmdWhirl', q, { k: 1.2, g: 1.1 })); at('hp', T0 + S.tr - 0.04, q => play('nmdHup', q, { k: 1.2 })); at('fl', T0 + S.gr, () => nmdFly(V, a)); at('op', T0 + S.tr + 0.16, q => play('nmdOpen', q)); at('dn', T0 + S.T - NMD_DROP - 0.02, q => play('nmdWhirl', q, { k: 1.8, g: 0.9 }));
    X.hit(0, (b, x, y, o) => { if (o) { play('nmdCorks', b.L, { n: 8 }); return; } if (b.grade === 'clean') { play('nmdTear', b.L); play('nmdCorks', b.L + 0.24, { n: 8, g: 0.7 }); shake(t, 4, 0.16); } else { play('nmdCorks', b.L, { n: 8 }); shake(t, 4, 0.16); Fx.dust({ x, y: b.tgt.y + 1, dir: 0, n: 5, t0: t }); } }, 26); return;
  }
  if (id === 'nmdHaul') {
    S.hv.slice(0, -1).concat(S.hv[S.hv.length - 1]).forEach((z, i) => at('h' + i, T0 + z + 0.02, q => { play('nmdHup', q, { k: 1 + 0.08 * i }); play('nmdCreak', q + 0.02, { k: 0.9 + 0.12 * i }); play('nmdRustle', q + 0.05, { L: 0.24, g: 0.8 }); shake(q, 3, 0.12); const h = V.of(B[0].tgt); if (h) Fx.dust({ x: h.x - 8, y: h.u.y + 1, dir: -1, n: 4, t0: q + 0.04 }); })); X.pre(0, 0.12, 'k', (b, q) => play('stlToss', q, { k: 0.6, g: 1.2 }));
    X.hit(0, (b, x, y, o) => { if (o) { play('stlToss', b.L, { k: 0.5 }); return; } play('nmdBoot', b.L); shake(t, b.grade === 'clean' ? 7 : 12, 0.28); const h = V.of(b.tgt); if (h) { V.punch = { t0: t, amp: 0.07, x: h.x, y: h.y - 24 }; light(h.x + 8, h.y - 24, 50, t, 0.2, 0.18, [255, 226, 180]); } }, 24);
    if (S.over != null) { at('o1', T0 + S.over + 0.12, q => play('nmdHup', q, { k: 1.4 })); at('o2', T0 + S.over + 0.36, q => { play('nmdPlonk', q, { k: 0.7 }); play('nmdCorks', q, { n: 9 }); shake(q, 8, 0.24); Fx.dust({ x: u.x + 26, y: u.y + 1, dir: 0, n: 7, t0: q }); av.nmdBump = q; }); at('o3', T0 + S.over + 1.52, q => { play('nmdPlonk', q); play('nmdHup', q + 0.2, { g: 0.5, k: 0.8 }); }); } return;
  }
  if (id === 'nmdNeedle') {
    const h = V.of(B[0].tgt); at('th', T0 + S.T1 - 0.3, () => nmdThread(V, a, av, h)); for (const i of [0, 1]) { X.pre(i, 0.1, 'w', (b, q) => play('stlToss', q, { k: 1.4 + 0.2 * i })); X.hit(i, (b, x, y, o) => { if (o) return; play('nmdPrick', b.L, { k: 1 + 0.14 * i }); play('nmdZip', b.L + 0.12, { k: 1 + 0.2 * i }); shake(t, 4 + i, 0.14); }, 27 - 3 * i); }
    X.pre(2, 0.26, 'z', (b, q) => play('nmdZip', q, { L: 0.24, k: 0.8 })); X.hit(2, (b, x, y, o) => { play('nmdTwang', b.L, { k: o ? 1.3 : 1 }); if (o) return; shake(t, 8, 0.2); V.punch = { t0: t, amp: 0.05, x, y }; }, 26); return;
  }
  if (id === 'nmdMend') {
    const q0 = S.mend != null && V.vis.find(p => p.u.id === S.mend); for (let i = 0; i < 3; i++) at('m' + i, T0 + S.t1 + 0.28 + i * 0.26, q => { play('nmdTick', q, { k: 1 + 0.16 * i }); play('nmdZip', q + 0.05, { L: 0.1, g: 0.6 }); if (q0) sfkStand(q, 2.4 - 0.26 * i, () => q0.u.y + 1.6, (g, s) => { if (s > 1.9 - 0.26 * i && Math.floor(s * 20) & 1) return; nmdCross(g, q0.x + (S.d > 0 ? 12 : -10) - 3 * i, q0.y + (q0.lift || 0) - 25 - 6 * i); }); }); at('mp', T0 + S.T + 0.16, q => { play('nmdPlonk', q, { k: 1.5 }); if (q0) Fx.dust({ x: q0.x, y: q0.u.y, dir: 0, n: 3, t0: q }); }); at('mq', T0 + S.T + 0.42, q => play('nmdPlonk', q, { k: 1.6 }));
  }
};
// the thread, from the end of his needle: through them, round, through them again, and then tight
function nmdThread(V, a, av, h) {
  const S = a.sf, B = a.blows, T0 = a.t0; if (!h) return; const c = () => ({ x: h.x, y: h.y + (h.lift || 0) }), E = [[5, -30], [-13, -27], [-9, -17], [8, -21], [13, -28], [-2, -34]];
  sfkStand(T0 + S.T1, S.T3 - S.T1 + 0.9, () => h.u.y + 1.3, (q, s, t) => {
    const tip = av.nmdT, o = c(), z = t - T0; if (!tip) return; const dead = z - S.T3 - 0.1, n = z < S.T2 ? 1 + 1.4 * clamp((z - S.T1) / 0.24, 0, 1) : 3.4 + 2.6 * clamp((z - S.T2) / 0.26, 0, 1), k = z > S.T3 - 0.12 ? 1 - 0.36 * clamp((z - S.T3 + 0.12) / 0.14, 0, 1) : 1, P = []; if (dead > 0.5) return;
    for (let i = 0; i < E.length && i < n; i++) { const f = Math.min(1, n - i), e = E[i], p0 = E[Math.max(0, i - 1)]; P.push([o.x + lerp(p0[0], e[0], f) * k, o.y + (lerp(p0[1], e[1], f) + 26) * k - 26]); } const pull = z > S.T3 - 0.3, H = z > S.T3 - 0.3 && av.nmdL ? av.nmdL : tip, L = P[0]; for (let i = 1; i < P.length; i++) nmdLine(q, { x: P[i - 1][0], y: P[i - 1][1] }, { x: P[i][0], y: P[i][1] }, 0, 0, t);
    if (dead <= 0) { nmdLine(q, H, { x: L[0], y: L[1] }, pull ? 0 : 0.2, h.u.y + 2, t, pull ? 0.8 : 0); if (pull) nmdLine(q, tip, H, 0, 0, t); } else for (const [A, d] of [[H, -1], [{ x: L[0], y: L[1] }, 1]]) nmdLine(q, A, { x: A.x + d * 20 * (1 - dead * 1.6), y: A.y + 26 * dead * dead * 4 + 8 * dead }, 0.1, h.u.y + 2, t);
  }); void B;
}
ART.netmender.cineCam = function (V, a, t, c) {
  const S = a.sf, v = V.of(a.actor), u = a.actor; if (!S || !v) return null; if (!a.blows.length) { const q = V.vis.find(p => p.u.id === S.mend); return se5Bare(V, a, t, c, Math.min(u.x, q ? q.u.x : u.x) - 150, 632, S.T + 0.4, { z: 1.4, up: 66 }); } const b = a.blows[a.done ? a.blows.length - 1 : Math.min(a.bi, a.blows.length - 1)], h = b.tgt || a.target, hv = V.of(h) || { x: h.x };
  if (a.id === 'nmdCast') return se5Frame(V, a, t, c, h.x - 76, u.x + 62, { z: 1.4, up: 92, y: h.y, ease: 4, stay: 0.6 }); if (a.id === 'nmdHaul') return se5Frame(V, a, t, c, Math.min(hv.x, t > b.L ? hv.x : 1e9) - 84, u.x + 66, { z: 1.7, up: 58, y: lerp(h.y, u.y, 0.5), ease: 4, stay: S.over != null ? 1.5 : 0.5 }); return se5Frame(V, a, t, c, h.x - 90, Math.max(h.x + 150, v.x + 56), { z: 1.6, up: 60, y: h.y - 4, ease: 5, stay: 0.7 });
};

// ---------------------------------------------------------------- whoever he's pulling in, and the thread's last tug
const nmdDragAt = (S, s) => { let k = 0; for (const [a, b, e] of S.D) { if (s <= a) return k; const z = clamp((s - a) / (b - a), 0, 1); k = lerp(k, e, e === 1 ? z : 1 - Math.pow(1 - z, 2.2)); if (s < b) return k; } return k; };
const nmdPos = (v, t, o) => {
  const F = View.F, a = F && (F.act || View.shownLast(t)); if (!a || !nmdIs(a.actor) || !a.sf || !a.blows.length) return null; const S = a.sf, s = t - a.t0, b = a.blows[a.blows.length - 1], P = (x, y, up) => ({ x, y, up: ((o && o.up) || 0) + up }), bx = v.u.x, by = v.u.y;
  if (a.id === 'nmdHaul' && S.id === v.u.id) { if (b.tgt !== v.u) return null; const Y = a.actor.y + 2, g = b.grade && t >= b.L ? (b.key === 'dodge' ? 'dodge' : b.grade) : null; if (!g) { const k = nmdDragAt(S, Math.min(s, S.T)); return k > 0 ? P(lerp(bx, S.X, k), lerp(by, Y, k), k > 0 && k < 1 ? 1.6 * Math.abs(Math.sin(s * 30)) : 0) : null; } const w = s - S.T, st = g === 'clean' ? 0.86 : g === 'dodge' ? 0.05 : 0.03, L = g === 'clean' ? 0.44 : 0.52, k = clamp((w - st) / L, 0, 1); if (k >= 1) return null; const e = g === 'clean' ? smooth(k) : 1 - Math.pow(1 - k, 1.7); return P(lerp(S.X, bx, e), lerp(Y, by, e), (g === 'clean' ? 16 : 26) * Math.sin(Math.PI * k)); }
  if (a.id === 'nmdNeedle' && b.tgt === v.u && b.grade && b.grade !== 'clean' && s > S.T3 && s < S.T3 + 0.5) { const w = s - S.T3; return { x: (o && o.x != null ? o.x : v.x) + 12 * Math.min(1, w / 0.05) * (1 - smooth(clamp((w - 0.1) / 0.36, 0, 1))), y: o && o.y != null ? o.y : v.y, up: (o && o.up) || 0 }; } return null;
};
SE5_POS.push(nmdPos);
// (and if the kick was the end of them they still fly home from it, instead of being there at once)
{
  const hook = () => { const h0 = View.posHook; if (h0 && h0.nmd) return; const h = function (v, t) { const o = h0 ? h0.call(this, v, t) : null; if (v.u.side !== 'hero' || !v.u.down) return o; const m = nmdPos(v, t, o); return m ? Object.assign({ x: v.x, y: v.y, up: 0, flip: null, roll: 0 }, o || {}, m) : o; }; if (h0) for (const k in h0) h[k] = h0[k]; h.nmd = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; };
}
{ const c0 = View.contactAt; View.contactAt = function (a) { const c = c0.apply(this, arguments), u = a && a.target; if (!c || !u || a.id !== 'nmdHaul' || !a.sf) return c; const v = this.of(u); return v ? Object.assign({}, c, { x: c.x + v.x - u.x, y: c.y + v.y - u.y }) : c; }; }

// ---------------------------------------------------------------- what the fight says has happened
{
  const s0 = ART.netmender.state; ART.netmender.state = function (v, p, t, a) {
    const s = v.nmdAr != null ? t - v.nmdAr : 9; if (s >= 0 && s < 1.3) { p.wg = s > 1.18 ? 1 - (s - 1.18) / 0.12 : 1; p.wk = s * 2.3; } const r = s0.call(this, v, p, t, a); nmdPile(v); if (!v.u.down) v.nmdFl = null; if (!a) v.nmdOut = false;
    if (a && a.id === 'nmdNeedle' && v.alpha > 0 && a.blows.some((b, i) => i < 2 && t > b.L - 0.12 && t < b.L + 0.08)) { const G = nmdHands(p); clbTrail(v, t, jgWorld(v, p, castAt(G.r, p.na)(12)), jgWorld(v, p, G.tip)); } else if (v.clbTr) v.clbTr.length = 0; return r;
  };
  const FREE = { cut: 'CUT FREE', brace: 'OUT OF THE NET', pull: 'OUT OF THE NET', hauled: '', trade: '', swap: '', end: 'OUT OF THE NET' }, on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments), T = e.type; if (!T || !e.unit) return r; const V = this, u = e.unit, v = V.of(u), t = e.t != null ? e.t : V.F.t; if (!v) return r;
    if (T === 'nmdNet') { nmdOn(v); u.nmdNet && (u.nmdNet.trade = !!e.trade); V.num(u, null, 0, 'NETTED', 'bad', t + 0.3); if (e.trade) Sfx.play('nmdCorks', 0.2); Sfx.play('nmdCreak', 0.12, { k: 1.2 }); }
    if (T === 'nmdFree') { const w = V.vis.find(q => q.u.id === e.was.by), y = e.why; if (FREE[y]) V.num(u, null, 0, FREE[y], 'heal', t + 0.1); if (y === 'cut' || y === 'pull' || y === 'brace') { nmdHalves(v, t, y === 'cut' ? 1.15 : 0.9); Sfx.play('nmdTear', 0, { g: y === 'brace' ? 0.6 : 1 }); Sfx.play('nmdCorks', 0.3, { n: 7, g: 0.6 }); if (y === 'cut') { Fx.kind('enCut', { x: v.x, y: v.y - 26, R: 40, dir: e.by && e.by.x > u.x ? -1 : 1, a: -0.9, seed: 3, T: ['#2c6460', '#8cb0a0', '#e8fff0', '#ffffff', '#ffffff'], t0: t, life: 0.5 }); V.num(u, null, 0, '+1 FOCUS', 'heal', t + 0.55); if (e.by) V.num(e.by, null, 0, '+1 FOCUS', 'heal', t + 0.45); } } else if (y === 'hauled' && w) { nmdBackTo(v, w, t); Sfx.play('nmdRustle', 0.05, { L: 0.3 }); Sfx.play('nmdCorks', 0.42, { n: 5, g: 0.6 }); } else if (y !== 'trade' && !u.down) nmdFlat(v.x, u.y + 1, v.x, v.y - 30, t); }
    if (T === 'nmdOver') { if (e.dmg > 0) V.num(u, null, 0, String(e.dmg), 'hit', t); }
    // something of hers has landed in it. He throws it back over
    if (T === 'stlCatch' && e.net) { const w = V.of(e.net), g = V.of(e.by); if (w && g) { w.nmdBump = t + 0.7; Sfx.play('nmdCorks', 0.7, { n: 4, g: 0.6 }); const k = e.k; sfkStand(t + 0.7, 1.2, () => Math.max(w.u.y, g.u.y) + 2, (q, s) => { const A = { x: w.u.x - 24, y: w.u.y - 14 }, E = { x: g.u.x - 30, y: g.u.y - 32 }; if (s < 0.44) { rftPut(q, stlThing(k, 20), A.x, A.y - 1); return; } const n = (s - 0.44) / 0.5; if (n >= 1) return; const o = stlArc(A, E, 34, n); rftPut(q, stlThing(k, 360 * n), o.x, o.y); }); Sfx.play('stlPlink', 1.64); } } return r;
  };
}
if (typeof clbIcons === 'function') clbIcons(A => { A.nmdNet = { pal: { a: '#fff4c8', b: '#c8b078', c: '#ff7c3c' }, rows: ['..aba..', '.a.b.a.', 'a.a.a.a', 'ba.b.ab', 'a.a.a.a', 'c.a.a.c', '.c.c.c.'] }; });

// ---------------------------------------------------------------- the menu. In the net: Brace is the first thing on it and the rest say why not. With a friend in it: Attack can be aimed at them
{
  const go = () => {
    const M = Menu, me = () => { const F = App.F, u = F && F.turn; return u && u.nmdNet ? u : null; }, fr = () => { const F = App.F, u = F && F.turn; return u && u.side === 'hero' && !u.nmdNet ? F.living('hero').filter(h => nmdCan(u, h)) : []; };
    const rows0 = M.rows; M.rows = function () { const R = rows0.apply(this, arguments); return this.mode === 'main' && me() ? [{ id: 'brace', label: 'Brace', move: Object.assign({}, MOVES.brace, { hint: "Brace: take less damage, and you're out of the net by your next turn" }), col: 0, line: 0 }].concat(R) : R; };
    const can0 = M.can; M.can = function (c) { return me() && c && !['brace', 'more', 'analyze', 'auto', 'back'].includes(c.id) ? false : can0.apply(this, arguments); }; const why0 = M.whyNot; M.whyNot = function (c) { return me() && c && !this.can(c) ? 'In the net: Brace, or trade it to a friend. A friend can cut you out' : why0.apply(this, arguments); };
    const up0 = M.update; M.update = function () { const r = up0.apply(this, arguments), F = App.F, u = me(); if (u && this.mode === 'main' && this.nmdSaw !== F.stats.turns + ':' + u.id) { this.nmdSaw = F.stats.turns + ':' + u.id; this.row = 0; } return r; };
    const at = () => M.mode === 'target' && M.pick && !M.pick.item && M.pick.choice && M.pick.choice.cmd === 'attack', foes0 = M.foes; M.foes = function () { const L = foes0.apply(this, arguments); return at() ? L.concat(fr()) : L; };
    const cutAt = () => { const F = App.F; return at() ? fr().find(h => h.id === M.targetId()) : null; }, pr0 = M.prompt; M.prompt = function () { const h = cutAt(); return h ? 'Cut ' + h.name + ' out of the net. No damage, and you both gain 1 Focus' : pr0.apply(this, arguments); };
    // (the card beside the menu: what it does to them, in place of damage)
    const dt0 = M.drawTarget; M.drawTarget = function (u, m, t) { if (!u || u.side !== 'hero' || !u.nmdNet || m.ally) return dt0.apply(this, arguments); const f0 = typeof foreseeGift === 'function' ? foreseeGift : null; globalThis.foreseeGift = () => 'cuts them out'; try { return dt0.call(this, u, MOVES.nmdCut, t); } finally { if (f0) globalThis.foreseeGift = f0; } };
  };
  if (typeof Menu !== 'undefined') go(); else document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') go(); });
}

// ---------------------------------------------------------------- how he comes, and how he goes
ARRIVE.netmender = { len: 2.5, there: false, keys: [[0, 'dr', 0], [1.18, 'dr', 0], [1.34, 'st', 0.14, 'in'], [1.5, 'cW', 0.12], [1.62, 'cF', 0.1, 'in'], [1.78, 'gu', 0.16], [2.0, 'gu', 0], [2.24, 'idle', 0.2]],
  at: (v, s) => { const T = View.F ? View.F.t : 0; if (v.nmdAr == null || Math.abs(T - s - v.nmdAr) > 0.2) v.nmdAr = T - s; const k = clamp(s / 1.24, 0, 1); return { dx: 178 * (1 - k), dy: 0 }; },
  cues: [[0.04, () => Sfx.play('nmdRustle', 0, { L: 1.1 })], ...[0.3, 0.74].map(s => [s, () => Sfx.play('nmdHup', 0, { g: 0.6 })]), [1.3, (V, v, t) => { Sfx.play('nmdPlonk', 0); Fx.dust({ x: v.u.x + 8, y: v.u.y + 1, dir: 0, n: 4, t0: t }); }], [1.46, () => Sfx.play('nmdWhirl', 0)], [1.62, (V, v, t) => { Sfx.play('nmdCorks', 0, { n: 8 }); Fx.dust({ x: v.u.x - 30, y: v.u.y + 2, dir: 0, n: 5, t0: t }); }], [2.1, () => Sfx.play('nmdHup', 0, { g: 0.6, k: 0.8 })]] };
{ const s1 = ART.netmender.state; ART.netmender.state = function (v, p, t, a) { const s = v.nmdAr != null ? t - v.nmdAr : 9; if (s >= 0 && s < 1.7) p.nb = 0; return s1.call(this, v, p, t, a); }; }
// well, that's enough for one night
FALL.netmender = { len: 3, lie: 0.3, at: (v, s) => { v.nmdFl = s; return { dx: 0, dy: 0 }; }, keys: [[0, 'hurt', 0.05, 'out'], [0.3, 'hurt', 0], [0.46, 'ov1', 0.14], [0.64, 'ov2', 0.16, 'in'], [1.0, 'ov3', 0.24], [1.36, 'ly1', 0.24], [1.6, 'ly1', 0], [1.74, 'ly2', 0.12, 'in'], [3, 'ly2', 0]],
  cues: [[0.04, () => Sfx.play('nmdHup', 0, { k: 1.3 })], [0.64, (V, v, t) => { Sfx.play('nmdPlonk', 0, { k: 0.7 }); Sfx.play('nmdCorks', 0, { n: 9 }); V.shake = { t0: t, amp: 6, dir: 0, len: 0.2 }; Fx.dust({ x: v.u.x + 26, y: v.u.y + 1, dir: 0, n: 7, t0: t }); v.nmdBump = t; }], [1.4, () => Sfx.play('nmdHup', 0, { k: 0.8, g: 0.6 })], [1.7, () => Sfx.play('nmdRustle', 0, { L: 0.14 })]] };
