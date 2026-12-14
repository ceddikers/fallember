'use strict';
// THE SECRET BOSS, FORM 3: THE BLACK METAL (plan 51, section 6): the thing itself, its five shapes, the cloth coming off it, and how he stands with it.
// Rules: nobody3-moves.js (u.mem.metal). Loads after nobody2-both.js.
//
// It is drawn on its own, among the fighters (View.props), never in his sprite: it is far too big for that. Every shape is a little function of a place on
// it (s: along it from its foot, w: across it) that says what is there, so it can be turned to any angle and stays sharp. The shine runs through all of them.
const NobMetal = (function () {
  const hex = c => { const n = parseInt(c.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
  // 0 the line round it, 1 black, 2 a bevel, 3 grey, 4 light, 5 white; 6..9 the old cloth, dark to light
  const C = ['#040408', '#0d0d16', '#1f202e', '#464a62', '#9aa0ba', '#f4f6ff', '#3a342f', '#746a5e', '#a89c8a', '#dcd2bf'].map(hex);
  const HUE = [['#0c2c30', '#1c6c66', '#56d8b4'], ['#0c2440', '#22609c', '#68c0f4'], ['#16184a', '#3c3c9c', '#8488ec'], ['#2a1446', '#6a3290', '#c07ce0'], ['#3c1238', '#963a74', '#f694c4'], ['#201238', '#46307c', '#8c7ce0']].map(h => h.map(hex));
  const cloth = (s, w, e) => { const z = ((s + w * 0.9) % 5 + 5) % 5; return z < 1.2 ? 6 : w < -e * 0.4 ? 9 : w > e * 0.5 ? 7 : 8; };          // (what is left of the cloth, round a grip)
  // a vein of it: how far w is from where the shine runs here. [hue, how bright 0..2]
  const vein = (s, w, o, r, f = 0.09) => { const c = o + r * 0.35 * Math.sin(s * f + 1), d = Math.abs(w - c), t = r * (0.6 + 0.4 * Math.sin(s * f * 1.5)); return d > t ? null : [s * 0.034 + w * 0.06, d < t * 0.34 ? 2 : d < t * 0.7 ? 1 : 0]; };
  // ---------------------------------------------------------------- the shapes. at(s, w): null, or [tone, shine]
  const SH = {
    // a sword longer than the stage is tall: he only ever sees the handle of it
    hero: { L: 372, W: 33, at(s, w) {
      if (s < 10) return Math.hypot(s - 5.5, w) < 7 ? [Math.hypot(s - 5.5, w) < 3 ? 2 : 1, Math.hypot(s - 5.5, w) < 2.4 ? [w * 0.1, 2] : null] : null;
      if (s < 50) return Math.abs(w) < 4.2 ? [cloth(s, w, 4.2)] : null;
      if (s < 63) { const g = s - 50, a = Math.abs(w), h = a < 10 ? 13 : 6 + a * 0.16, lo = a < 10 ? 0 : 3 + a * 0.12; return a < 31 && g >= lo && g < lo + h ? [a > 27 || g < lo + 2 ? 2 : 1, a < 9 ? vein(g * 3, w, 0, 4, 0.2) : null] : null; }
      const e = s < 76 ? 10 : s < 84 ? 10 + (s - 76) * 0.75 : 16 - (s - 84) * 0.008, up = s > 336 ? -e + (s - 336) * 0.82 : -e; if (w < up || w > e || s > 371) return null;
      const b = Math.min(w - up, e - w); return [b < 1.2 ? 3 : b < 4.5 ? 2 : 1, s > 80 && b > 5 ? vein(s, w, 0, 6.5, 0.05) : null]; } },
    // a book the size of a door, standing on its end
    mage: { L: 82, W: 32, at(s, w) {
      if (w < -29 || w > 29 || s < 0 || s > 81) return null; if (w > 25) return s < 4 || s > 77 ? [1] : [Math.floor(s) % 3 === 0 ? 3 : Math.floor(s) % 3 === 1 ? 5 : 4]; if (w < -24) return [Math.abs(((s + 4) % 18) - 9) < 2 ? 3 : w < -27 ? 2 : 1];
      const b = Math.min(w + 24, 25 - w, s, 81 - s), r = Math.hypot(s - 41, w); if (b < 1) return [3]; if (b < 12 && Math.min(w + 24, 25 - w) + Math.min(s, 81 - s) < 13) return [b < 3 ? 4 : 2]; if (b > 3.6 && b < 5) return [3];
      // (an eye on the cover, nearly shut)
      const l = 6 * (1 - (w / 17) ** 2); if (Math.abs(w) < 17 && Math.abs(s - 41) < l) return [1, Math.abs(w) < 2 ? null : [r * 0.1, r < 7 ? 2 : 1]]; if (Math.abs(w) < 19 && Math.abs(s - 41) < l + 2) return [4];
      return [r > 20 && r < 21.5 ? 3 : 1, b > 6 && r > 23 ? vein(s + 30, w, w > 0 ? 15 : -15, 3, 0.11) : null]; } },
    // a needle as long as a street: the point is in the road, and the hilt is up there somewhere
    duelist: { L: 250, W: 18, at(s, w) {
      const a = Math.abs(w); if (s < 6) return Math.hypot(s - 3, w) < 3.6 ? [2] : null; if (s > 5 && s < 24 && a < 2.2) return [cloth(s, w, 2.2)];
      if (s >= 22 && s < 32) { const c = 14 * Math.sqrt(Math.max(0, 1 - ((s - 22) / 10) ** 2)); if (a < c) return [a > c - 2 ? 3 : 1, a < c - 3 ? vein(s * 3, w, 0, 6, 0.2) : null]; }
      const r = Math.hypot(s - 14, w - 3); if (Math.abs(r - 12.5) < 1.1 && w > 0) return [3]; const q = Math.hypot((s - 25) * 0.8, w); if (Math.abs(q - 16.5) < 0.9 && s < 34 && s > 14) return [2];
      const e = 3.6 * (1 - (s - 30) / 224) + 0.7; return s > 30 && a < e ? [a > e - 1 ? 3 : 1, a < e - 0.8 ? [s * 0.03, a < 0.8 ? 2 : 1] : null] : null; } },
    // a bow you would have to lie down to draw
    archer: { L: 176, W: 34, at(s, w, cut) {
      const k = (s - 88) / 88, a = Math.abs(k), c = 14 - 34 * a * a + (a > 0.8 ? (a - 0.8) * 92 : 0), e = a < 0.16 ? 4 : lerp(5.6, 1.8, a); if (Math.abs(w - c) < e) return a < 0.14 ? [cloth(s, w - c, 4)] : [Math.abs(w - c) > e - 1.2 ? 3 : 1, a > 0.18 && Math.abs(w - c) < e - 1.4 ? [s * 0.04, Math.abs(w - c) < 1.2 ? 2 : 1] : null];
      if (a >= 0.14 && a < 0.19 && Math.abs(w - c) < 7) return [2]; const z = -11.5; return cut !== -1 && a < 0.93 && Math.abs(w - z) < 0.7 ? [4, [s * 0.05, 2]] : null; } },
    // her crook, as tall as a tree. What hangs off it is drawn by itself (lamp), so that it can swing
    healer: { L: 176, W: 44, at(s, w) {
      if (s < 6) return Math.abs(w) < 2 + s * 0.3 ? [3] : null; if (s < 132 && Math.abs(w) < 3.6) return s > 34 && s < 62 ? [cloth(s, w, 3.6)] : [Math.abs(w) > 2.4 ? 2 : 1, Math.abs(w) < 1.6 ? [s * 0.035, 1] : null];
      const X = w - 19, Y = s - 132, r = Math.hypot(X, Y), th = Math.atan2(Y, X); if (Y > -1 && Math.abs(r - 19) < 4.4) return [Math.abs(r - 19) > 3 ? 2 : 1, Math.abs(r - 19) < 2 ? [th * 1.4, 2] : null];
      if (Y <= 0 && X > 0) { const t = -Y / 18, c = 19 - 7 * t, e = 4.4 - 2.8 * t; return t < 1 && Math.abs(X - c) < e ? [2] : null; } if (Math.abs(Math.hypot(w - 4, s - 124) - 6) < 1 && w > 3) return [3]; return null; } },
    lamp: { L: 50, W: 21, at(s, w, cut) {
      const a = Math.abs(w); if (s > 46) return Math.abs(Math.hypot(s - 47, w) - 2.6) < 1 ? [3] : null; if (s > 34) return a < (46 - s) * 1.5 + 1.5 ? [a > (46 - s) * 1.5 - 1 ? 3 : 1] : null; if (s < 4 || s > 31) return a < 19 ? [s < 1.2 || s > 33 ? 3 : 1] : null;
      if (a > 17.5) return null; if (a > 15 || Math.abs(a - 5.2) < 1) return [a > 16.4 ? 3 : 1]; const r = Math.hypot((s - 16) * 0.9, w); if (cut === 0) return [Math.abs(r - 9) < 0.8 || Math.abs(w - s * 0.5 + 3) < 0.6 ? 3 : 0]; return [r < 4 ? 5 : 1, r < 4 ? null : [r * 0.13 + 0.4, r < 8 ? 2 : r < 12 ? 1 : 0]]; } },
    // what the bow shoots: a fence post, blunt at one end, and not much sharper at the other
    post: { L: 96, W: 10, at(s, w) { const a = Math.abs(w); if (s < 22) { const f = 4 + (22 - s) * 0.3; return a < 2.4 ? [1] : a < f && (s + a * 1.2) % 5 < 3 && s + a > 4 ? [3, [s * 0.06, 1]] : null; } if (s > 78) return a < 5 && s < 95.5 ? [s < 81 || s > 93 ? 3 : a > 3.8 ? 2 : 1, s > 83 && s < 91 ? [w * 0.12 + 0.3, a < 2 ? 2 : 1] : null] : null; return a < 3.1 ? [a > 2 ? 2 : 1, a < 1.3 ? [s * 0.035, a < 0.7 ? 2 : 1] : null] : null; } },
    // what it is when nobody has hit him: about as long as he is, and it doesn't look like anything
    bar: { L: 56, W: 5, at(s, w, cut = 99) { const a = Math.abs(w); if (s < cut) return a < 3.2 ? [cloth(s, w, 3.2)] : null; return a < 2.8 - (s > 53 ? 1 : 0) ? [a > 1.6 ? 3 : 1, a < 1.4 ? [s * 0.07, a < 0.7 ? 2 : 1] : null] : null; } },
  };
  // ---------------------------------------------------------------- one of them, turned: kept, and the shine put in fresh each time
  const KEEP = new Map(); let pad = null;
  function turned(k, an, cut, sq = 1, sc = 1) {          // (sq: how flat it is lying, 1 its whole face to us)
    an = Math.round(((an % 360) + 360) % 360); const key = k + an + '|' + (cut == null ? '' : cut) + '|' + sq + '|' + sc; let S = KEEP.get(key); if (S) return S; const Q = SH[k], c = Math.cos(an * D2R), n = Math.sin(an * D2R), L = Q.L * sc, W = Q.W * sc;
    const X = [0, L].flatMap(s => [-W, W].map(w => c * s - n * w)), Y = [0, L].flatMap(s => [-W, W].map(w => n * s + c * w)), x0 = Math.floor(Math.min(...X)) - 2, y0 = Math.floor(Math.min(...Y)) - 2, w = Math.ceil(Math.max(...X)) - x0 + 3, h = Math.ceil(Math.max(...Y)) - y0 + 3, px = new Uint32Array(w * h), I = [], P = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const a = x + x0 + 0.5, b = y + y0 + 0.5, s = c * a + n * b, v = (-n * a + c * b) / sq; if (s < -1 || s > L || v < -W || v > W) continue; const r = Q.at(s / sc, v / sc, cut); if (!r) continue; const i = y * w + x; px[i] = C[r[0]]; if (r[1]) { I.push(i); P.push(r[1][0], r[1][1]); } }
    // light from over the party's side: a white line along whatever faces up, a grey one down the left, and a dark line round the rest
    const full = px.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (full[i]) { if (!full[i - w] || !full[i - w - 1] && !full[i - 1]) { if (k !== 'bar' && px[i] !== C[6] && px[i] !== C[7] && px[i] !== C[8]) px[i] = C[5]; } else if (!full[i - 1]) px[i] = px[i] === C[8] ? C[9] : C[4]; } else if (full[i - 1] || full[i + 1] || full[i - w] || full[i + w]) px[i] = C[0]; }
    S = { x0, y0, w, h, px, I: Int32Array.from(I.filter(i => px[i] !== C[5] && px[i] !== C[4])), P: null }; { const J = new Set(S.I), q = []; I.forEach((i, j) => { if (J.has(i)) q.push(P[j * 2], P[j * 2 + 1]); }); S.P = Float32Array.from(q); } if (KEEP.size > 140) KEEP.clear(); KEEP.set(key, S); return S;
  }
  // at (X, Y) its foot, or whatever point of it `s` says. floor: nothing of it shows below that line. o.lit: 0 .. 1, how much of the shine is on
  function draw(q, k, X, Y, an, t, o = {}) {
    const S = turned(k, an, o.cut, o.sq ? Math.round(o.sq * 10) / 10 : 1, o.sc ? Math.round(o.sc * 10) / 10 : 1), w = S.w, h = S.h, s = (o.s || 0) * (o.sc || 1), a = Math.round(((an % 360) + 360) % 360) * D2R; if (!pad || pad.width < w || pad.height < h) { pad = document.createElement('canvas'); pad.width = Math.max(w, 420); pad.height = Math.max(h, 420); } const pg = pad.getContext('2d'), im = new ImageData(w, h), D = new Uint32Array(im.data.buffer); D.set(S.px);
    const go = t * 0.9, lit = o.lit == null ? 9 : o.lit; for (let j = 0; j < S.I.length; j++) { const u = S.P[j * 2] + go, z = S.P[j * 2 + 1]; if (lit < 9 && hash2(S.I[j], 3, 7) > lit) continue; D[S.I[j]] = o.flash ? C[5] : HUE[((Math.floor(u) % 6) + 6) % 6][z]; }
    pg.putImageData(im, 0, 0); const x = Math.round(X - Math.cos(a) * s) + S.x0, y = Math.round(Y - Math.sin(a) * s) + S.y0, H = o.floor == null ? h : clamp(Math.round(o.floor) - y, 0, h); if (H > 0) q.drawImage(pad, 0, 0, w, H, x, y, w, H);
  }
  const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, OIL = ['#58e8b4', '#f080c8', '#6a8cf8'], oil = i => OIL[((Math.floor(i) % 3) + 3) % 3];
  // the pool it comes up out of, and goes down into: black, with the colours sliding round its edge
  function pool(q, x, y, r, t) { if (r < 2) return; const ry = r * 0.28; for (let j = -Math.ceil(ry); j <= ry; j++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2)) + 1.4 * Math.sin(j * 1.3 + t * 7)); if (w > 0) R(q, '#06060b', x - w, y + j, w * 2, 1); } for (let i = 0; i < 70; i++) { const a = i / 70 * TAU; if ((i + Math.floor(t * 16)) % 12 > 7) continue; R(q, oil((i + t * 16) / 12), x + Math.cos(a) * (r - 1 + Math.sin(a * 3 + t * 5)), y + Math.sin(a) * (ry - 0.4), 2, 1); } }

  // ---------------------------------------------------------------- where it stands when he isn't using it (from his own spot; back: away from the party)
  const HOME = { hero: { back: 15, an: 0 }, mage: { back: 31, an: 0 }, duelist: { back: 14, an: 9, tip: true }, archer: { back: 17, an: 3 }, healer: { back: 13, an: 0 }, bar: { back: 15, an: 0 } };
  const foot = (u, k) => ({ x: u.x - View.dirOf(u) * HOME[k].back, y: u.y - 1 }), lean = (u, k) => -90 - View.dirOf(u) * HOME[k].an;
  const SINK = 0.24, GROW = 0.4;          // (changing: down into its own pool, and the new one up out of it)
  // how much of it is out of the ground, a seconds into growing
  const grown = a => { const k = clamp(a / GROW, 0, 1); return a <= 0 ? 0 : k < 1 ? 1.06 * easeOut(k) : 1 + 0.06 * Math.exp(-7 * (a - GROW)) * Math.cos((a - GROW) * 22); };
  // (her crook, with the hook of it on the party's side: that is where the lantern hangs)
  function crook(q, x, y, sink, t) { if (typeof N3 === 'undefined') return draw(q, 'healer', x, y + sink, -90, t, { floor: y }); q.save(); q.beginPath(); q.rect(-400, -400, 1600, Math.round(y) + 400); q.clip(); N3.stretch(q, 'healer', { x, y: y + sink }, { x, y: y + sink - 176 }, t, -1); q.restore(); }
  function standing(q, u, k, x, y, t, up) {
    if (up <= 0.01) return; const Q = SH[k], H = HOME[k], an = lean(u, k), sink = (1 - Math.min(1.04, up)) * Q.L, d = View.dirOf(u); if (H.tip) draw(q, k, x, y + sink, an + 180, t, { s: Q.L, floor: y }); else if (k === 'healer' && d < 0) crook(q, x, y, sink, t); else draw(q, k, x, y + sink, an, t, { floor: y });
    // (the lantern, on its chain. d: it hangs over him, on the party's side)
    if (k === 'healer') { const sw = 5 * Math.sin(t * 1.5) + 2 * Math.sin(t * 2.3), X = x + d * 37, Y = y + sink - 117, n = 11; for (let i = 0; i < n; i += 2) { const z = { x: X - Math.sin(sw * D2R) * i * d, y: Y + i }; if (z.y < y) { R(q, '#040408', z.x - 1, z.y - 1, 3, 3); R(q, '#9aa0ba', z.x, z.y - 1, 1, 1); } } draw(q, 'lamp', X - Math.sin(sw * D2R) * n * d, Y + n, -90 + sw * 0.6, t, { s: 49, floor: y }); }
  }
  // MOVES that have it in hand say so here: AT[move](a, seconds in, him) -> { k, x, y, an, s, floor, row } or { home: seconds since it started back }
  const AT = {};
  const boss = F => { const u = F && F.units && nobOf(F); return u && KITS[u.kind].form === 3 ? u : null; };
  function now(t) {
    const F = View.F, u = boss(F); if (!u || !F.nobBare || !u.mem.metal) return null; const a = F.act, f = a && a.actor === u && AT[a.id]; return { F, u, a: f ? a : null, o: f ? f(a, View.dispTime(a, t) - a.t0, u) : null, M: u.mem.metal };
  }
  const prop = F => ({ F, t0: -1, t1: 1e9, y(t) { const N = now(t); return !N ? -1e9 : N.o && N.o.row != null ? N.o.row : N.u.y - 1.5; }, draw(q, t) {
    const N = now(t); if (!N) return; const { u, o, M } = N, v = View.of(u); if (u.down && v && v.alpha <= 0) return; if (o && o.draw) return o.draw(q, t); if (o && o.k) return draw(q, o.k, o.x, o.y, o.an, t, o);
    // at home: standing there, or on its way
    if (KITS[u.kind].four) return;          // (nothing stands by him in form 4: his blades are in the air, nobody4-wing.js)
    const p = foot(u, M.k); let s = o && o.home != null ? o.home : Math.max(0, t - M.t), was = o && o.home != null ? null : M.was; const A = was ? SINK : 0; if (was && s < SINK) { const w = foot(u, was); pool(q, w.x, w.y, 16 * smooth(clamp(s / 0.1, 0, 1)), t); standing(q, u, was, w.x, w.y, t, 1 - (s / SINK) ** 2); return; }
    s -= A; const r = 20 * smooth(clamp((s + 0.1) / 0.12, 0, 1)) * (1 - smooth(clamp((s - GROW - 0.2) / 0.5, 0, 1))); pool(q, p.x, p.y, r, t); standing(q, u, M.k, p.x, p.y, t, grown(s)); if (s > 0 && s < GROW + 0.25) drips(q, p.x, p.y, s, t);
  } });
  // strings of it that let go as it comes up
  function drips(q, x, y, s, t) { for (let i = 0; i < 9; i++) { const h = k => hash2(i, 17, k), z = s - 0.16 * h(1); if (z < 0) continue; const X = x + (i - 4) * 4.4 + (h(2) - 0.5) * 40 * z, Y = y - 190 * h(3) * z + 420 * z * z - 4; if (Y > y) continue; R(q, '#06060b', X, Y, 2, 3 + (i % 3)); R(q, oil(i + t * 8), X, Y, 1, 1); } }
  return { C, HUE, SH, draw, pool, drips, standing, foot, lean, AT, HOME, prop, boss, now, grown, SINK, GROW, oil, R };
})();

// ---------------------------------------------------------------- poses: how he stands with each of them, and the cloth coming off
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, pl: 0, gl: 0, bo: 1 }, ...o, { adv: 0 });
  // his back against it and his arms crossed; an elbow on top of the cover; an arm round it, one boot over the other; a hand on it, over his head; both hands on it, under the lantern
  P.stM_hero = A({ rt: -10, hx: -2, ff: 9, fb: -2, rHx: 4, rHy: -29, lHx: 2, lHy: -26, tip: 12, lean: -1, cl: 0.05 });
  P.stM_mage = A({ rt: -5, hx: -3, ff: 6, fb: 0, rHx: -17, rHy: -40, lHx: 9, lHy: -20, pl: 1, tip: 8, cl: 0.1 });
  P.stM_duelist = A({ rt: -6, hx: -2, ff: 4, fb: 8, rHx: -15, rHy: -36, lHx: 8, lHy: -20, tip: 4, cl: 0.25 });
  P.stM_archer = A({ rt: 0, hx: -1, ff: 6, fb: -5, rHx: -15, rHy: -43, lHx: 9, lHy: -20, pl: 1, tip: 0, cl: 0.2 });
  P.stM_healer = A({ rt: -4, hx: -2, ff: 7, fb: -4, rHx: -13, rHy: -40, lHx: -5, lHy: -26, tip: -8, cl: 0.15 });
  // (nobBare) over his shoulder for it; down on its end behind him; the loose end; and round, with all of it
  P.bcUp = A({ bo: 0, gr: 1, pl: 1, rt: 4, tip: 8, cl: 0.15, ba: 6 }); P.bcSw = A({ rHx: 4, rHy: -50, pl: 1, rt: -8, tip: -6, cl: 0.7, ff: 7, fb: -7 }); P.bcSwB = A(P.bcSw, { fl: 0 }); P.bcPl = A({ fl: 0, rHx: 13, rHy: -31, pl: 1, rt: 8, drop: 2, ff: 8, fb: -6, tip: 2, cl: 0.5 });
  P.bcTk = A({ fl: 0, rHx: 12, rHy: -30, lHx: 15, lHy: -40, rt: 4, ff: 6, fb: -5, tip: -4, cl: 0.1 }); P.bcYkB = A({ fl: 0, rHx: 8, rHy: -26, lHx: -4, lHy: -36, rt: -14, ff: 5, fb: -9, tip: 10, cl: 0.5 }); P.bcYk = A({ rHx: -8, rHy: -22, lHx: 12, lHy: -38, rt: 8, ff: 9, fb: -8, drop: 2, tip: 0, cl: 1 });
  P.bcFl = A({ rHx: -11, rHy: -22, lHx: 20, lHy: -38, rt: 14, hx: 3, ff: 12, fb: -9, drop: 4, tip: -6, cl: 1.3 });
  P.bcKw = A({ pl: 1, pk: 1, ff: 1, fb: 4, fby: 7, rt: 4, tip: 10, cl: 0.2 }); P.bcK = A({ pl: 1, pk: 1, ff: 1, fb: -14, fby: 8, rt: 10, tip: 8, cl: 0.6 }, { wd: 1, w0: 70, w1: 150, wr: 20, wx: -2 }); P.bcLk = A({ pl: 1, pk: 1, ff: 4, fb: -4, rt: -6, tip: -24, cl: 0.5 });
}
// the cloth, coming off it and gone: pulled out in one long strip from his fist, and then the wind has it
Object.assign(FX_KINDS, {
  nbCloth(q, e, u, dt) {
    const v = e.v, f = v.flip ? -1 : 1, z = dt - 0.42, C = ['#746a5e', '#a89c8a', '#dcd2bf', '#c8bda8']; let X, Y; if (z < 0 && v.p) { const h = nobRig(v.p).handL; e.p = { x: v.x + f * h.x, y: v.y + h.y }; } const p = e.p || { x: v.x, y: v.y - 36 }, d = e.d, g = Math.max(0, z); X = p.x + d * 560 * g * g; Y = p.y - 70 * g - 60 * g * g;
    const B = { x: e.x, y: e.y - 56 * (1 - clamp(dt / 0.34, 0, 1)) - 6 }, L = 150; let px = X, py = Y; for (let j = 0; j < L; j++) {
      const k = j / L, fly = { x: X - d * j * 0.86, y: Y + Math.sin(j * 0.075 + dt * 15) * (2 + j * 0.07) + j * 0.1 * (1 - clamp(g * 3, 0, 1)) }, on = smooth(clamp(dt / 0.34 * 1.25 - 0.25 - k * 0.1 + (1 - k) * 0.5, 0, 1)), c = { x: B.x + 6 * Math.cos(j * 0.5 + dt * 30), y: B.y - j * 0.3 * (1 - on) }, x = lerp(c.x, fly.x, on), y = lerp(c.y, fly.y, on), w = 3 + 3 * Math.abs(Math.sin(j * 0.075 + dt * 15 + 0.9)), sl = Math.cos(j * 0.075 + dt * 15);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x - px), Math.abs(y - py)))); for (let i = 1; i <= (j ? n : 1) && n < 14; i++) { const a = lerp(px, x, i / n), b = lerp(py, y, i / n), W = Math.round(w); NobMetal.R(q, '#2a2420', a, b - (W >> 1) - 1, 1, W + 2); NobMetal.R(q, C[sl > 0.4 ? 2 : sl > -0.3 ? 1 : 0], a, b - (W >> 1), 1, W); NobMetal.R(q, C[sl > 0 ? 2 : 3], a, b - (W >> 1), 1, 1); } px = x; py = y; }
  },
});
// where the bar is while that goes on (seconds into nobBare): off his back, over, down on its end; bare from the top; and then somebody's
NobMetal.AT.nobBare = function (a, t, u) {
  const N = NobMetal, d = View.dirOf(u), p = N.foot(u, 'bar'), GO = 2.6, k = u.mem.metal.k, v = View.of(u); if (t < 0.6) return { draw() {} };
  return { row: t < 0.8 ? u.y + 1 : null, draw(q, T) {
    if (t < GO) { const s = smooth(clamp((t - 0.6) / 0.24, 0, 1)), an = lerp(-90 - d * -24, -90 - d * 360, s), up = lerp(22, 0, s) + 30 * Math.sin(s * Math.PI), cut = t < 1.46 ? 99 : Math.round(56 * (1 - clamp((t - 1.46) / 0.26, 0, 1))), j = t > 0.84 && t < 1 ? Math.round(Math.sin(t * 90)) : t > 2.1 ? (Math.floor(t * 30) % 2) * clamp(t - 2.1, 0, 1) * 2 : 0; N.draw(q, 'bar', lerp(u.x - d * 6, p.x, s) + j, p.y - up, an, T, { cut: Math.max(0, cut), floor: p.y + 1 }); return; }
    const z = t - GO, w = N.foot(u, k), r = 22 * smooth(clamp(z / 0.12, 0, 1)) * (1 - smooth(clamp((z - 0.9) / 0.5, 0, 1))), X = lerp(p.x, w.x, smooth(clamp(z / 0.2, 0, 1))); N.pool(q, X, w.y, r, T); if (z < 0.16) { N.draw(q, 'bar', p.x, p.y + 56 * (z / 0.16) ** 2, -90, T, { cut: 0, floor: p.y }); return; } N.standing(q, u, k, w.x, w.y, T, N.grown((z - 0.16) * 0.8)); if (z < 0.9) N.drips(q, w.x, w.y, z - 0.16, T);
  } };
};

// ---------------------------------------------------------------- the body in this form, and what comes off it
{
  const form3 = u => u && u.side === 'enemy' && KITS[u.kind].form === 3 && KITS[u.kind].art === 'nobody', st0 = ART.nobody.state, I0 = NOB_POSES.idle, SKIP = new Set(['adv', 'fl', 'bk', 'air', 'ey', 'bo', 'ya', 'co']);
  ART.nobody.state = function (v, p, t, a) {
    const u = v.u, F = View.F; if (form3(u) && !F.nobFake) {
      const me = a && a.actor === u, off = me ? 0 : 1; if (F.nobBare && !(me && a.id === 'nobBare' && View.dispTime(a, t) - a.t0 < 0.58)) p.bo = 1;
      // (his own stance, laid over however he was standing: away from his spot, hit, or down, he isn't leaning on anything)
      const M = u.mem.metal; if (me) v.nmEnd = t; if (M && F.nobBare && !me && !u.down && !KITS[u.kind].four) { const g = v.nobDg, w = off * smooth(clamp((t - (v.nmEnd == null ? -9 : v.nmEnd)) / 0.35, 0, 1)) * (g && t < g.t0 + 1.1 && t >= g.t0 ? 0 : 1) * (M.was && t - M.t < 0.7 ? smooth(clamp((t - M.t - 0.4) / 0.3, 0, 1)) : 1), S = NOB_POSES['stM_' + M.k]; if (w > 0.01) for (const c in S) if (c in p && !SKIP.has(c)) p[c] += (S[c] - I0[c]) * w; }
    }
    st0.call(this, v, p, t, a);
  };
  const up0 = View.update; View.update = function (t) { const r = up0.call(this, t), F = this.F; if (NobMetal.boss(F) && F.nobProp !== true) { F.nobProp = true; (this.props = this.props || []).push(NobMetal.prop(F)); } return r; };
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), a = e.act; if (e.type === 'nobMetal') { Sfx.play('nobWet'); Sfx.play('nmGrow', 0.22); const p = NobMetal.foot(e.unit, e.k); for (const q of [1, -1]) Fx.dust({ x: p.x, y: p.y, dir: q, n: 5, t0: e.t + 0.3 }); }
    if (e.type === 'act' && a.id === 'nobBare') {
      const u = a.actor, d = this.dirOf(u), v = this.of(u), p = NobMetal.foot(u, 'bar'), T = a.t0; Sfx.play('nobGrip', 0.28); Sfx.play('nobCloth', 0.6); Sfx.play('nmThud', 0.85); Sfx.play('nmStrip', 1.48); Sfx.play('nobKick', 2.6); Sfx.play('nobWet', 2.62); Sfx.play('nmGrow', 2.78);
      for (const q of [1, -1]) { Fx.dust({ x: p.x, y: p.y, dir: q, n: 6, t0: T + 0.85 }); for (let i = 0; i < 3; i++) Fx.dust({ x: p.x + q * 12 * i, y: p.y, dir: q, n: 7, t0: T + 2.8 + 0.04 * i }); } Fx.kind('nbCloth', { v, d, x: p.x, y: p.y, t0: T + 1.5, life: 1.5 }); this.nobBoom = null; this.nmShake = [{ t: T + 0.85, amp: 2.5 }, { t: T + 2.85, amp: 5 }];
    }
    return r;
  };
  const up1 = View.update; View.update = function (t) { const r = up1.call(this, t); if (this.nmShake) { while (this.nmShake.length && t >= this.nmShake[0].t) { const s = this.nmShake.shift(); this.shake = { t0: t, amp: s.amp, down: true, len: 0.3 }; } if (!this.nmShake.length) this.nmShake = null; } return r; };
  const ui0 = HeroFx.drawUI; HeroFx.drawUI = function (t) {
    const r = ui0.apply(this, arguments), F = View.F, u = NobMetal.boss(F); if (!u || !F.nobBare || !u.mem.metal || App.noHud || F.over) return r; const p = NobMetal.foot(u, u.mem.metal.k), q = View.toUI(p.x, p.y), N = { hero: 'a sword', mage: 'a book', duelist: 'a needle', archer: 'a bow', healer: 'a staff' }[u.mem.metal.k];
    Tips.add(q.x - 14, q.y - 90, 28, 88, 'Black metal', 'It turns into the weapon of whoever hit him last. Right now it is ' + N + ', so that is what he attacks with next. Hit him with someone else to change it.'); return r;
  };
  const cam0 = ART.nobody.cineCam; ART.nobody.cineCam = function (V, a, t, c) {
    if (a.id !== 'nobBare') return cam0.call(this, V, a, t, c); if (Settings.motion === 'reduced') return null; const s = V.dispTime(a, t) - a.t0, u = a.actor, d = V.dirOf(u), k = smooth(clamp(s / 0.5, 0, 1)), o = smooth(clamp((s - 2.62) / 0.5, 0, 1)), z = lerp(1.9, 1.02, o); return { x: lerp(c.x, lerp(u.x + d * 6, AW / 2, o), k), y: lerp(c.y, lerp(u.y - 34, AH / 2 - 4, o), k), z: lerp(c.z, z, k) };
  };
}
Object.assign(SOUNDS, {
  nmThud(S, t) { S.thump(t, { f0: 130, f1: 44, dur: 0.26, gain: 0.5 }); S.burst(t, { dur: 0.06, f: 700, f1: 240, type: 'lowpass', gain: 0.25 }); S.tone(t, 0.9, { type: 'sine', f0: 174, f1: 172, gain: 0.07, attack: 0.002 }); S.tone(t, 0.6, { type: 'triangle', f0: 431, f1: 428, gain: 0.03, attack: 0.002 }); },
  nmStrip(S, t) { S.swish(t, { dur: 0.5, f0: 500, fp: 2400, f1: 700, q: 0.9, gain: 0.26, peak: 0.3, pan: -0.2 }); for (let i = 0; i < 6; i++) S.burst(t + i * 0.035, { dur: 0.03, f: 1500 + 200 * i, q: 1.4, gain: 0.12 }); },
  nmGrow(S, t) { S.tone(t, 0.6, { type: 'sawtooth', f0: 48, f1: 132, gain: 0.07, attack: 0.05 }); S.tone(t + 0.1, 0.5, { type: 'triangle', f0: 180, f1: 620, gain: 0.05, attack: 0.06 }); S.thump(t + 0.4, { f0: 110, f1: 36, dur: 0.4, gain: 0.45 }); S.tone(t + 0.4, 1.3, { type: 'sine', f0: 208, f1: 206, gain: 0.06, attack: 0.003 }); },
  nmRing(S, t) { for (const [f, g] of [[196, 0.1], [523, 0.06], [831, 0.04], [1290, 0.02]]) S.tone(t, 1.6, { type: 'sine', f0: f, f1: f * 0.995, gain: g, attack: 0.002 }); S.burst(t, { dur: 0.04, f: 2600, q: 2, gain: 0.3 }); S.thump(t, { f0: 150, f1: 60, dur: 0.2, gain: 0.4 }); },
});
