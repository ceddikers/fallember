'use strict';
// THE SAINT OPENS HER EYES (plan 49; remade 2026-12-13: "the blindfold coming off and flying away should show it the whole time, make the
// transformation much cooler"). The band is on the screen from her hands on the knot until it goes out over the top of the sky:
//
//   SEY.knot    both hands behind her head; the blade wanes to a line, and breaks
//   SEY.pull    the knot gives. One hand draws the band off her, out in front, and up; the wind takes the rest of it
//   SEY.go      she opens her fingers. It comes back across her face
//   SEY.face    ..and it is a close-up (saint-face.js): the band across her eyes, then off them. Shut. Open. There are moons in them, and they fill,
//               new to full, one bell each. Then into one of them
//   SEY.wide    and that moon is the moon: behind her, as wide as the stage, and the band a black thread going up across it
//   SEY.five    the five of them come out round her, thin to full, and stay
const SEY = { knot: 0.4, gone: 1.0, tug: 1.3, pull: 1.4, free: 2.05, go: 2.75, face: 3.2, slide: 3.45, open: 4.75, wax: 5.0, zoom: 5.95, wide: 6.6, five: 7.5, end: 9.7 };
Object.assign(SAI_POSES, (() => {
  const A = (...o) => Object.assign({}, SAI_BASE, ...o), off = { mn: 0 }, bare = { ey: 1, es: 1, mn: 0 }, P = {};
  P.eyA = A({ mt: 0.03, mq: 0.998, lHx: 1, lHy: -71, la: 200, lf: 0.5, rHx: -9, rHy: -70, ra: -20, rf: 0.5, el: 1, tip: 18, lean: 1, drop: 1 }); P.eyB = A(P.eyA, bare); P.eyT = A(P.eyB, { lHx: -2, rHx: -13, tip: 10, lean: -1, cl: 2 });
  P.eyM = A(bare, { lHx: 13, lHy: -70, la: -60, lf: 0.9, rHx: -13, rHy: -40, ra: 115, tip: 2, lean: 0, cl: 3 }); P.eyO = A(bare, { lHx: 25, lHy: -74, la: -44, lf: 0.9, rHx: -14, rHy: -40, ra: 120, tip: -12, lean: -2, cl: 6 }); P.eyR = A(P.eyO, { lf: 0, la: -62, lHy: -77, lHx: 24, cl: 8, tip: -14 });
  P.eyW0 = A(off, { ey: 1, jy: 12, lHx: 14, lHy: -44, la: 40, rHx: -15, rHy: -42, ra: 130, tip: 8, cl: 12, ff: 4, fb: -3, ffy: -3, fby: 3 }); P.eyW = A({ ey: 1, jy: 20, lHx: 27, lHy: -58, la: -20, lf: 0, rHx: -30, rHy: -56, ra: 200, rf: 0, tip: -8, lean: -3, ff: 4, fb: -3, ffy: -4, fby: 4, cl: 14, mt: 0.03, mq: 0.998 }); P.eyX = A(P.eyW, { mt: 0.26, mq: 0.96, cl: 9, gl: 1 }); return P;
})());
MOVES.saiEyes.lead = [[SEY.knot + 0.5, 'eyA', 0.82], [SEY.gone, 'eyA', 0], [SEY.gone + 0.01, 'eyB', 0.01], [SEY.tug - 0.04, 'eyB', 0], [SEY.tug + 0.06, 'eyT', 0.1, 'out'], [SEY.pull + 0.1, 'eyT', 0], [1.82, 'eyM', 0.3], [2.3, 'eyO', 0.44, 'out'], [SEY.go - 0.02, 'eyO', 0], [SEY.go + 0.12, 'eyR', 0.14, 'out'], [SEY.wide - 0.3, 'eyR', 0], [SEY.wide - 0.29, 'eyW0', 0.01], [SEY.wide + 0.05, 'eyW0', 0], [SEY.wide + 0.8, 'eyW', 0.72, 'out'], [SEY.five, 'eyW', 0], [SEY.five + 0.7, 'eyX', 0.66], [SEY.end - 1, 'eyX', 0], [SEY.end - 0.1, 'idle', 0.86]]; MOVES.saiEyes.end = SEY.end;

// ---------------------------------------------------------------- the band, small: a real one. It lies over her eyes, a hand pulls its end, the rest comes after
const SEB = { n: 26, seg: 2.5 };
function saiBandStep(e, v, T, t) {
  const p = v.p, s = v.flip ? -1 : 1, G = saiRig(p), W = q => ({ x: v.x + s * q.x, y: v.y + (v.lift || 0) + q.y }), hd = (a, b) => W(saiOnHead(G, p.tip, a, b)), F = k => hd(lerp(13.4, 0.6, k), 8.7 + 0.5 * k), H = W({ x: G.handL.x + 1.5 * Math.cos(p.la * D2R), y: G.handL.y + 1.5 * Math.sin(p.la * D2R) }), T0 = e.a.t0, n = SEB.n;
  const D = 52 * Math.pow(saiU(T, T0 + SEY.pull, T0 + SEY.free + 0.2), 1.5), B = e.B || (e.B = Array.from({ length: n }, (_, i) => { const z = i / 10, q = z <= 1 ? F(z) : null, b = F(1); return q ? { x: q.x, y: q.y, ox: q.x, oy: q.y } : { x: b.x - s * (i - 10) * 0.8, y: b.y + (i - 10) * 1.5, ox: b.x, oy: b.y + (i - 10) * 1.4 }; })); if (e.T == null) { e.T = T; e.H = H; }
  const N = clamp(Math.round((T - e.T) * 120), 0, 40), dt = 1 / 120, seg = lerp(1.35, SEB.seg, saiS(T, T0 + SEY.tug, T0 + SEY.free)); for (let m = 1; m <= N; m++) {
    const k = m / N, Z = e.T + (T - e.T) * k, h = { x: lerp(e.H.x, H.x, k), y: lerp(e.H.y, H.y, k) }, held = Z > T0 + SEY.pull && Z < T0 + SEY.go, on = Z < T0 + SEY.free, wind = Z < T0 + SEY.pull ? 60 : Z < T0 + SEY.go ? 330 : 520;
    for (let i = 0; i < n; i++) { const b = B[i], vx = (b.x - b.ox) * 0.975, vy = (b.y - b.oy) * 0.975, g = Math.sin(Z * 9 - i * 0.55) * 170 + Math.sin(Z * 4.1 - i * 0.21) * 90; b.ox = b.x; b.oy = b.y; b.x += vx - s * wind * dt * dt; b.y += vy + ((Z < T0 + SEY.pull ? 300 : Z < T0 + SEY.go ? 20 : -60) + g * (wind / 330)) * dt * dt; }
    for (let r = 0; r < 7; r++) {
      if (held) { B[0].x = h.x; B[0].y = h.y; } for (let i = 1; i < n; i++) { const a = B[i - 1], b = B[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, o = (d - seg) / d * 0.5; a.x += dx * o; a.y += dy * o; b.x -= dx * o; b.y -= dy * o; }
      if (on) for (let i = 0; i < n; i++) { const c = (i * seg - D) / (10 * 1.35); if (c >= 0 && c <= 1) { const q = F(c); B[i].x = q.x; B[i].y = q.y; } }          // (the part of it still over her eyes)
      if (held) { B[0].x = h.x; B[0].y = h.y; }
    }
  } e.T = T; e.H = H; return B;
}
// a ribbon through these points: gold along its edges, black, and wine where it turns over
function saiRibbon(q, B, t, w = 3, o = {}) { let D = 0; for (let i = 1; i < B.length; i++) { const a = B[i - 1], b = B[i], d = Math.hypot(b.x - a.x, b.y - a.y), m = Math.max(1, Math.ceil(d * 1.3)), nx = -(b.y - a.y) / (d || 1), ny = (b.x - a.x) / (d || 1); for (let j = 0; j < m; j++) { const x = lerp(a.x, b.x, j / m), y = lerp(a.y, b.y, j / m), tw = o.flat ? 1 : Math.cos(D * 0.11 - t * 6), h = Math.max(1, Math.round(w * (0.35 + 0.65 * Math.abs(tw)))); D += d / m; if (o.sil) { for (let k = 0; k < h; k++) saiPx(q, x + nx * (k - h / 2), y + ny * (k - h / 2), o.sil, 1, 1); continue; } for (let k = 0; k < h; k++) saiPx(q, x + nx * (k - h / 2), y + ny * (k - h / 2), tw < 0 ? '#8e2f4c' : '#191a28', 1, 1); saiPx(q, x - nx * h / 2, y - ny * h / 2, '#e0b46c'); if (h > 2) saiPx(q, x + nx * h / 2, y + ny * h / 2, '#96683e'); } } }
FX_KINDS.saiBandS = (q, e, u, dt, t) => { const v = View.of(e.a.actor), T = e.t0 + dt; if (!v || !v.p || T > e.a.t0 + SEY.face) return; saiRibbon(q, saiBandStep(e, v, T, t), t, 4); };
// and far off: up from beside her, round once in front of the moon, and out over the top of the sky
const saiFarBand = k => { const P = [[404, 236], [350, 196], [372, 120], [452, 78], [500, 118], [446, 158], [388, 112], [420, 40], [500, -20], [560, -60]], z = clamp(k, 0, 1) * (P.length - 1); return saiPt(P.map(([x, y]) => ({ x, y })), z / (P.length - 1)); };
FX_KINDS.saiBandF = (q, e, u, dt, t) => { const k = dt / e.life, n = 22, B = []; for (let i = 0; i < n; i++) { const z = 1.16 * Math.pow(k, 0.9) - i * 0.0085; if (z < 0) break; const p = saiFarBand(z); if (z > 1) { p.y -= 60 * (z - 1) * 10; } B.push({ x: p.x + 3 * Math.sin(t * 8 - i * 0.6), y: p.y + 4 * Math.sin(t * 6.4 - i * 0.5) }); } if (B.length > 1) saiRibbon(q, B, t, lerp(6, 3, k)); };

// ---------------------------------------------------------------- the close-up, over everything. Its last part goes into her right eye till that moon is the moon
function saiFaceShot(T, a) {
  const s = T - a.t0; if (s < SEY.face || s >= SEY.wide + 0.22) return null; const c = s - SEY.slide, k = Math.pow(clamp(c / 0.95, 0, 1), 2.1), st = Math.floor(clamp((s - SEY.wax) / 0.15, 0, 4)), o = s < SEY.open ? 0.1 * Math.sin(Math.PI * saiU(s, SEY.open - 0.42, SEY.open - 0.16)) : 1.02 * easeOut(saiU(s, SEY.open, SEY.open + 0.2)) - 0.2 * saiS(s, SEY.open + 0.25, SEY.open + 0.6);
  const dr = saiS(s, SEY.slide + 0.95, SEY.zoom); return { s, o, ph: s < SEY.wax ? 0 : [0, 0.25, 0.5, 0.75, 1][st] + 0.0 , gx: lerp(-7, -1, saiS(s, SEY.open + 0.1, SEY.open + 0.3)), gy: lerp(3, 0, saiS(s, SEY.open + 0.1, SEY.open + 0.3)), band: -110 + 590 * k + 70 * dr + (k >= 1 ? 8 * Math.sin(s * 5) : 0) + 300 * saiS(s, SEY.zoom, SEY.wide), amp: 0.14 + 0.86 * saiU(c, 0, 0.5), lit: saiS(s, SEY.wax, SEY.wax + 0.7), z: Math.pow(saiU(s, SEY.zoom - 0.1, SEY.wide), 2.2), out: saiU(s, SEY.wide, SEY.wide + 0.2) };
}
FX_KINDS.saiFaceFx = (q, e, u, dt, t) => {
  const S = saiFaceShot(e.t0 + dt, e.a); if (!S) return; if (typeof Stage !== 'undefined') Stage.shrOff = true; const c = saiFaceFx.c || (saiFaceFx.c = saiCanvas(760, 440)), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 60, 40); g.clearRect(-60, -40, 760, 440);
  const pu = 1 + 0.035 * saiS(S.s, SEY.face, SEY.zoom), E = SFC.R, r0 = E.h * 0.86 * 0.7, z = S.z > 0 ? Math.pow(SAI_SKY.r / r0 / 1.0, S.z) * pu : pu, ex = E.x + S.gx * E.w / 50, ey = E.y - E.h * 0.12 + S.gy, w = saiS(S.z, 0, 1), X = lerp(320 + (ex - 320) * pu, SAI_SKY.x, w), Y = lerp(180 + (ey - 180) * pu, SAI_SKY.y, w); saiFaceDraw(g, S, t); q.imageSmoothingEnabled = false; q.globalAlpha = 1 - S.out;
  q.fillStyle = '#080612'; q.fillRect(-100, -100, 840, 560); q.drawImage(c, X - (ex + 60) * z, Y - (ey + 40) * z, 760 * z, 440 * z);
  if (S.z > 0.25) { const R = r0 * z, k = saiU(S.z, 0.25, 0.6), im = saiMoonImg(SAI_SKY.r, 1, 1.1); q.save(); q.globalAlpha = (1 - S.out) * k; q.fillStyle = '#0a0612'; q.beginPath(); q.arc(X, Y, R * 1.08, 0, TAU); q.fill(); q.drawImage(im, X - R, Y - R, 2 * R, 2 * R); q.restore(); }
  q.globalAlpha = 1; const bar = Math.round(26 * saiS(S.s, SEY.face, SEY.face + 0.12) * (1 - S.z)); q.fillStyle = '#04030a'; q.fillRect(-100, -100, 840, 100 + bar); q.fillRect(-100, 360 - bar, 840, 100 + bar);
};
const saiFaceFx = { c: null };

// ---------------------------------------------------------------- what stays with her after: five small moons on the ring round her, and she does not stand on the floor
const SAI_ARC = [-164, -137, -110, -83, -56];
{
  const db = ART.saint.drawBack; ART.saint.drawBack = function (q, v, t) {
    if (db) db.apply(this, arguments); const u = v.u, p = v.p, a = View.F && View.F.act, me = a && a.actor === u ? a : null, T = me ? View.dispTime(a, t) : t, ey = me && me.id === 'saiEyes'; if (!p || p.mx == null || u.down || v.alpha < 0.5 || (!u.saiOpen && !ey)) return; const s = v.flip ? -1 : 1, hide = me && SAI_NOFIVE[me.id] ? SAI_NOFIVE[me.id](me, T) : 0, dark = saiDark(), sh = v.lit && v.lit.shade > 0.5;
    SAI_ARC.forEach((d, i) => { const k = ey ? saiU(T, me.t0 + SEY.five + i * 0.15, me.t0 + SEY.five + i * 0.15 + 0.3) : 1, al = clamp(k * 2, 0, 1) * (1 - hide); if (al <= 0.02) return; const A = saiWA(s, d + 5 * Math.sin(t * 0.5)) * D2R, R = 58 + 1.5 * Math.sin(t * 1.1 + i) + 14 * (1 - easeOut(k)), x = Math.round(v.x + s * p.mx + Math.cos(A) * R), y = Math.round(v.y + (v.lift || 0) + p.my + Math.sin(A) * R), im = saiMoonImg(6, i / 4, 0.9); q.globalAlpha = al * (dark ? 0.35 : 1); q.fillStyle = '#0b0918'; for (let j = -8; j <= 8; j++) { const w = Math.round(Math.sqrt(70 - j * j)); q.fillRect(x - w, y + j, 2 * w + 1, 1); } q.drawImage(im, x - 6, y - 6); if (!i) saiRimPx(q, { x, y, r: 6, open: 0, mt: 0.02, mq: 0.99, sx: 1, sy: 1 }, SAX[dark ? 4 : 2], 1); if (ey && k < 1) saiStar(q, x, y, 12 * Math.sin(Math.PI * k)); q.globalAlpha = 1; });
  };
  const id0 = ART.saint.idle; ART.saint.idle = function (p, t, id, ctx) { id0.apply(this, arguments); };
  const st0 = ART.saint.state; ART.saint.state = function (v, p, t, a) {          // (a little off the floor whenever she stands still)
    st0.apply(this, arguments); const u = v.u; if (!u.saiOpen || u.down) return; const me = a && a.actor === u ? a : null, k = me ? 0.4 : 1; if (p.jy < 8 && !(p.kn > 0.1) && !(p.drop > 9)) { const h = (6 + 1.6 * Math.sin(t * 1.4)) * k; v.lift -= Math.round(h); p.ffy = (p.ffy || 0) - 2 * k; p.fby = (p.fby || 0) + 2 * k; }
  };
}
// (when they are not round her, by move)
const SAI_NOFIVE = { saiFive: (a, T) => saiS(T, a.t0 + 0.4, a.t0 + 0.7) * (1 - saiS(T, a.t0 + (a.done ? a.lastL - a.t0 + (a.tailLate || 0) + 0.8 : 99), a.t0 + (a.done ? a.lastL - a.t0 + (a.tailLate || 0) + 1.3 : 100))) };

// ---------------------------------------------------------------- when
{
  const af = ART.saint.actFx; ART.saint.actFx = function (V, a, t, due, dir) {
    af.apply(this, arguments); if (a.id !== 'saiEyes') return; const T0 = a.t0, u = a.actor, play = (n, T, o) => Sfx.play(n, T - t, o), at = s => T0 + s, sd = k => Math.floor(T0 * 31 + k * 13) & 127, light = (x, y, r, T, life, al) => V.lights.push({ x, y, r: r * 0.62, col: SAI_LT, a: al * 0.42, t0: T, life });
    if (due('dm', at(0.05))) { Fx.kind('saiDim', { k: 0.66, in: 0.9, out: at(SEY.wide - 0.1), off: 0.5, t0: at(0.05), life: SEY.wide + 0.6 }); play('saiHush', at(0.2), { dur: 3 }); } if (due('wn', at(SEY.knot))) play('saiStill', at(SEY.knot), { dur: 3 });
    if (due('bk', at(SEY.gone))) { Fx.kind('saiBreak', { x: u.x + dir * 2, y: u.y - 45, r: SAI_R, open: saiWA(dir, -24), t0: at(SEY.gone), life: 1.4 }); play('saiBell', at(SEY.gone), { i: 5, soft: true }); Fx.kind('saiBandS', { a, t0: at(SEY.gone), life: SEY.face - SEY.gone + 0.05 }); }
    if (due('tg', at(SEY.tug))) play('saiSilk', at(SEY.tug)); if (due('pl', at(SEY.pull + 0.1))) play('saiSilk', at(SEY.pull + 0.1), { long: true }); if (due('go', at(SEY.go))) play('saiGust', at(SEY.go - 0.1));
    for (let i = 0; i < 5; i++) if (due('wd' + i, at(1.5 + i * 0.35))) Fx.kind('saiMotes', { x: u.x + dir * 60, y: u.y - 50, w: 120, h: 110, n: 14, sp: 30, up: 10, t0: at(1.5 + i * 0.35), life: 1.2, seed: sd(i) });
    if (due('fc', at(SEY.face))) { Fx.kind('saiFaceFx', { a, t0: at(SEY.face), life: SEY.wide + 0.25 - SEY.face }); play('saiSilk', at(SEY.slide), { long: true }); } if (due('ey', at(SEY.open))) play('saiEyeS', at(SEY.open)); for (let i = 0; i < 5; i++) if (due('wx' + i, at(SEY.wax + i * 0.15))) play('saiBell', at(SEY.wax + i * 0.15), { i }); if (due('zm', at(SEY.zoom - 0.2))) play('saiRise', at(SEY.zoom - 0.3));
    if (due('wi', at(SEY.wide))) {
      Fx.kind('saiBandF', { t0: at(SEY.wide - 0.05), life: 2.5 }); play('saiMoonUp', at(SEY.wide)); V.shake = { t0: at(SEY.wide), amp: 7, dir, len: 1 }; Fx.kind('saiSpill', { x: u.x, y: u.y + 2, t0: at(SEY.wide + 0.04), life: 1.7 }); light(SAI_SKY.x, SAI_SKY.y, 260, at(SEY.wide), 0.7, 0.5);
      for (const d of [-1, 1]) for (let i = 0; i < 6; i++) Fx.dust({ x: u.x + d * i * 16, y: u.y, dir: d, n: 5, t0: at(SEY.wide + 0.05 + i * 0.04) }); for (let i = 0; i < 6; i++) Fx.kind('saiMotes', { x: SAI_SKY.x - 40, y: 230, w: 420, h: 60, n: 46, sp: 60, up: 150, t0: at(SEY.wide + i * 0.3), life: 1.9, seed: sd(i + 9) });
    }
    if (due('wb', at(SEY.five - 0.1))) play('saiWax', at(SEY.five - 0.1)); for (let i = 0; i < 5; i++) if (due('fv' + i, at(SEY.five + i * 0.15))) play('saiBell', at(SEY.five + i * 0.15), { i, soft: true });
  };
  const cc = ART.saint.cineCam; ART.saint.cineCam = function (V, a, t, c) {
    if (a.id !== 'saiEyes') return cc.apply(this, arguments); if (Settings.motion === 'reduced') return null; const s = t - a.t0, v = V.of(a.actor); if (!v) return null; if (s >= SEY.face && s < SEY.wide + 0.3) return { x: 320, y: 180, z: 1 }; const d = V.dirOf(a.actor);
    if (s < SEY.face) { const k = saiS(s, 0.1, 1), z = lerp(2, 3.3, saiS(s, 0.9, SEY.go + 0.4)); return { x: lerp(c.x, v.u.x + d * lerp(4, 12, saiS(s, SEY.pull, 2.3)), k), y: lerp(c.y, v.u.y - 64, k), z: lerp(c.z, z, k) }; } const k = 1 - saiS(s, SEY.end - 1.1, SEY.end), z = 1 + 0.12 * saiS(s, SEY.wide + 0.3, SEY.end - 1); return { x: lerp(c.x, lerp(320, 372, (z - 1) / 0.12), k), y: lerp(c.y, 176, k), z: lerp(c.z, z, k) };
  };
  const bk = ART.saint.blurK; ART.saint.blurK = function (v, t) { const a = View.F && View.F.act; if (a && a.actor === v.u && (a.id === 'saiEyes' || a.id === 'saiFull')) return 0.15; return bk ? bk.call(this, v, t) : 1; };
  // (the pictures it will need, painted a few rows at a time from the moment she is in a fight)
  const rs = View.reset; View.reset = function () { const r = rs.apply(this, arguments); if (this.F && this.F.units.some(saiIs)) { saiFacePic(); for (const [R, p, s] of SAI_PAINT) saiMoonSoon(R, p, s); } return r; };
  const sb = View.drawSlowBack; View.drawSlowBack = function () { if (saiJobs.Q.length) saiJobs.run(3); return sb.apply(this, arguments); };
}
const SAI_PAINT = [[112, 1, 1.1], [112, 1, 0.1], [26, 1, 2.1], [54, 1, 2.1], [6, 1, 2.1], ...[0, 0.25, 0.5, 0.75, 1].flatMap(p => [[6, p, 0.9], [21, p, 0.3]])];
Object.assign(SOUNDS, {
  saiSilk(S, t, o = {}) { const d = o.long ? 1 : 0.5; S.noise(t, d, { filter: 'bandpass', f0: 2600, f1: 900, q: 1.1, gain: 0.07, attack: 0.04 }); S.scrape(t, { dur: d * 0.5, f0: 3000, f1: 1400, q: 2, gain: 0.03, flutter: 30 }); if (o.long) S.swish(t + 0.1, { dur: 0.9, f0: 400, fp: 1600, f1: 700, q: 0.8, gain: 0.12, peak: 0.4 }); },
  saiGust(S, t) { S.noise(t, 1.1, { filter: 'bandpass', f0: 400, f1: 1300, q: 0.7, gain: 0.2, attack: 0.35 }); S.swish(t, { dur: 0.7, f0: 300, fp: 1800, f1: 500, q: 0.7, gain: 0.2, peak: 0.6 }); },
  saiMoonUp(S, t) { S.thump(t, { f0: 150, f1: 22, dur: 1.6, gain: 0.8 }); S.noise(t, 2.4, { filter: 'lowpass', f0: 1500, f1: 90, gain: 0.26, attack: 0.01 }); for (const [f, d] of [[65, 0], [98, 0], [131, 0.04], [196, 0.08], [262, 0.12], [392, 0.18], [523, 0.26]]) S.tone(t + d, 3.4, { type: 'triangle', f0: f, f1: f * 1.004, gain: 0.06, attack: 0.02 }); },
});
