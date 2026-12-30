'use strict';
// SABLE again (2026-12-29, plan 90). Her ideas stay: she stops the second and walks over, you fall upward, she cuts the world in half. What lay on top of them is gone:
// white balls, thin rings, clock faces, purple stars and claws. What she fights with now is three things:
//   a cut in the world: the picture behind them slides apart along a line, black inside, one white edge (reSaCut). In her own void there is nothing left to cut but the
//     void, so there the world itself shows through
//   weight: dust that lies down flat, blocks of the night itself let down on you, stones that hang and drop, a floor that gives (reSaBlock, reSaDent, reSaFlat, reSaStones)
//   a second left behind: a gray, still copy of her in a pose, standing there until its time comes (reSaGhost)

const RESA = {
  grey: ['#24242e', '#383843', '#51515e', '#6f6f7d', '#8b8b99'], pics: {},
  // is there nothing behind them but her void?  (The Other Side once it has lifted, or World's Seam while it's open)
  void(V, t) { const a = V.F && V.F.act, S = saWorldOf(V); if (a && a.saSeam && saSeamOpen(a, t) > 0.45) return true; return !!(S && t >= S.W.lift + 0.15 && saWorldGone(V, S.u, t) < 0.5); },
};
SOUNDS.reSaShut = (S, t) => { S.burst(t, { dur: 0.06, f: 1900, f1: 700, q: 1.2, gain: 0.22 }); S.thump(t, { f0: 150, f1: 46, dur: 0.18, gain: 0.3 }); };
SOUNDS.reSaPart = (S, t) => { S.burst(t, { dur: 0.16, f: 3200, f1: 500, type: 'bandpass', q: 0.9, gain: 0.2 }); };

// ---------------------------------------------------------------- a cut in the world
// { x, y: its middle, ang: which way it runs (degrees, down is plus), len, s: how far the two sides slide, w: how wide it stands open, reach: how much of the place goes along,
//   hold: how long before it snaps shut, life }
FX_KINDS.reSaCut = (q, e, u, dt, t) => {
  if (e.vd == null) e.vd = RESA.void(View, t);
  const V = e.vd, hold = e.hold || 0.3, open = easeOut(clamp(dt / 0.05, 0, 1)), shut = clamp((dt - hold) / 0.06, 0, 1), ease = e.rest ? lerp(1, e.rest, smooth(clamp((dt - 0.18) / 0.4, 0, 1))) : 1, k = open * (1 - shut) * ease;
  const L = e.len / 2 * (0.35 + 0.65 * easeOut(clamp(dt / 0.045, 0, 1))), A = e.ang * D2R, ux = Math.cos(A), uy = Math.sin(A), nx = -uy, ny = ux, gap = (V ? (e.w || 4) * 1.5 + 2 : e.w || 4) * k, s = (e.s || 5) * k, R = e.reach || Math.min(46, e.len * 0.3);
  const prof = d => Math.max(0, 1 - Math.abs(d / L) ** 3.4), at = (d, n) => [e.x + ux * d + nx * n, e.y + uy * d + ny * n];
  if (k > 0.05) {
    const C = lcScene(e); if (C) {
      const g = C.g, M = 14, leaf = (n0, n1) => { g.beginPath(); for (let i = 0; i <= M; i++) { const d = lerp(-L, L, i / M), P = at(d, n0(prof(d))); if (i) g.lineTo(P[0], P[1]); else g.moveTo(P[0], P[1]); } for (let i = M; i >= 0; i--) { const d = lerp(-L, L, i / M), P = at(d, n1(prof(d))); g.lineTo(P[0], P[1]); } g.closePath(); };
      if (!V) for (const side of [-1, 1]) {          // the two sides, each gone its own way along the line, and a little apart
        const dx = Math.round(side * (ux * s + nx * gap * 0.5)), dy = Math.round(side * (uy * s + ny * gap * 0.5));
        g.save(); g.setTransform(C.S, 0, 0, C.S, C.P, C.P); leaf(() => 0, z => side * R * z); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(C.pad, dx * C.S, dy * C.S);
        g.restore();
      } else { g.save(); g.setTransform(C.S, 0, 0, C.S, C.P, C.P); leaf(z => -gap * 0.5 * z, z => gap * 0.5 * z); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(Stage.bg, -Stage.M, -Stage.M); g.restore(); }
    }
    for (let d = -L; d <= L; d += 0.5) {
      const w = gap * prof(d), h = w / 2; if (w < 0.5) { const P = at(d, 0); fxPx(q, Math.round(P[0]), Math.round(P[1]), '#d8d8e6'); continue; }
      if (V) { for (const n of [-h - 2, -h - 1, h + 1, h + 2]) { const P = at(d, n); fxPx(q, Math.round(P[0]), Math.round(P[1]), Math.abs(n) > h + 1.5 ? '#000000' : n < 0 ? '#ffffff' : '#a8a8bc'); } continue; }
      for (let n = -h; n <= h; n += 0.5) { const P = at(d, n); fxPx(q, Math.round(P[0]), Math.round(P[1]), n < -h + 1 ? '#f2f2fa' : n > h - 1 && w > 3 ? '#33265a' : '#020205'); }
      if (w > 3) for (let n = h + 0.5; n < h + 4; n++) { const P = at(d, n), x = Math.round(P[0]), y = Math.round(P[1]); if ((x + y) & 1 || n < h + 1.6) fxPx(q, x, y, '#07060e'); }          // (the side that slid away lies in the shade of the other)
    }
  }
  // the blade's own line, for as long as you can't see it move
  if (dt < 0.07) { const X = L * 1.25; for (let d = -X; d <= X; d += 0.6) { const P = at(d, -gap * 0.5 * prof(d)); fxPx(q, Math.round(P[0]), Math.round(P[1]), '#ffffff'); } }
  // shut: the line it was, and what was loose along it
  if (shut >= 1) { const f = clamp((dt - hold - 0.06) / Math.max(0.05, e.life - hold - 0.06), 0, 1); for (let d = -L; d <= L; d++) { const z = prof(d); if (hash2(Math.round(d) >> 1, e.seed || 3, 9) < f * 1.2 + (1 - z) * 0.3) continue; const P = at(d, 0); fxPx(q, Math.round(P[0]), Math.round(P[1]), hash2(Math.round(d), 4, 9) < 0.16 * (1 - f) ? '#c8c8d8' : '#0a0a12'); } }
};
// a cut on somebody at a time, through the middle of them
const reSaCutOn = (v, T, ang, len, o = {}) => { const hold = o.hold || 0.3; return Fx.kind('reSaCut', Object.assign({ x: Math.round(v.x + (o.dx || 0)), y: Math.round((v.u ? v.u.y : v.y) + (v.lift || 0) - 25 + (o.dy || 0)), ang, len, t0: T, life: hold + 0.4, floor: true, seed: Math.round(T * 61) % 97 }, o)); };

// ---------------------------------------------------------------- a second left behind
// the picture of her in one of her poses, or of anybody as they're drawn now: { c: in gray, col: in their colours, sil: all black, ox, oy, w, h }
function reSaShot(st) {
  const w = st.w, h = st.h; if (!st.c || w < 2) return null; const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, col = mk(), c = mk(), sil = mk();
  const g0 = col.getContext('2d'); g0.drawImage(st.c, 0, 0, w, h, 0, 0, w, h); const D = g0.getImageData(0, 0, w, h), E = new ImageData(w, h), B = new ImageData(w, h), G = RESA.grey.map(hexRGB);
  for (let i = 0; i < w * h; i++) { const o = i * 4; if (D.data[o + 3] < 40) continue; const l = D.data[o] * 0.35 + D.data[o + 1] * 0.45 + D.data[o + 2] * 0.2, T = G[l < 26 ? 0 : l < 70 ? 1 : l < 130 ? 2 : l < 200 ? 3 : 4]; E.data[o] = T[0]; E.data[o + 1] = T[1]; E.data[o + 2] = T[2]; E.data[o + 3] = 255; B.data[o] = 4; B.data[o + 1] = 4; B.data[o + 2] = 9; B.data[o + 3] = 255; }
  c.getContext('2d').putImageData(E, 0, 0); sil.getContext('2d').putImageData(B, 0, 0); return { c, col, sil, ox: st.ox, oy: st.oy, w, h };
}
const reSaPic = name => { if (RESA.pics[name]) return RESA.pics[name]; const p = Object.assign({}, CAST_BASE, SA_POSES[name]), st = {}; ART.sableGC.draw(p, st, {}); return RESA.pics[name] = reSaShot(st); };
// one of them, standing. o: { x, y, flip, P: [[time, pose or picture, true: in her own colours]...], end, out, twitch: when it stirs, to: { x, y } what its shadow points at, sh: false = no shadow }
function reSaGhost(V, o) {
  const F = V.F, out = o.out || 0.16, t0 = o.P[0][0]; if (o.y == null) o.y = FIGHT_Y;
  (V.props = V.props || []).push({ F, t0, t1: o.end + out, o, y: () => (o.at ? o.at.y : o.y) + (o.near || 0) - 0.3, draw(q, t) {
    let i = 0; while (i + 1 < o.P.length && t >= o.P[i + 1][0]) i++; const S = typeof o.P[i][1] === 'string' ? reSaPic(o.P[i][1]) : o.P[i][1], real = o.P[i][2]; if (!S) return;
    const k = clamp((t - o.end) / out, 0, 1), stir = o.twitch && t > o.twitch && !real ? (Math.floor(t * 30) & 1 ? 1 : -1) : 0, m = o.move ? o.move(t) : null, x = Math.round((o.at ? o.at.x : o.x) + (m ? m.x : 0)) + stir, y = Math.round((o.at ? o.at.y + (o.at.lift || 0) : o.y) + (m ? m.y : 0)), c = real ? S.col : S.c, sm = q.imageSmoothingEnabled; q.imageSmoothingEnabled = false;
    if (o.sh !== false) { const T = o.to, dx = T ? T.x - x : 14, dy = T ? T.y - y : 3, l = Math.hypot(dx, dy) || 1, far = Math.min(l, 34) / S.h; q.save(); q.globalAlpha = 0.5 * (1 - k); q.transform(o.flip ? -1 : 1, 0, -dx / l * far, -dy / l * far - 0.04, x, y); q.drawImage(S.sil, S.ox, S.oy); q.restore(); }
    q.save(); q.translate(x, y); if (o.flip) q.scale(-1, 1); q.globalAlpha = 1 - k * k;
    if (k <= 0) q.drawImage(c, S.ox, S.oy); else { const h = Math.round(S.h * 0.5), s = Math.round(9 * easeOut(k)); q.drawImage(c, 0, 0, S.w, h, S.ox + s, S.oy - Math.round(s * 0.4), S.w, h); q.drawImage(c, 0, h, S.w, S.h - h, S.ox - s, S.oy + h + Math.round(s * 0.2), S.w, S.h - h); }
    q.restore(); q.imageSmoothingEnabled = sm;
  } }); return o;
}

// ---------------------------------------------------------------- her old effects without what is gone, and the new ones on top
const RESA_DROP = new Set(['saFlare', 'saTear', 'saCrack', 'saClock', 'saFallout', 'saWarp', 'saCircle', 'saPillar', 'saRay', 'saGlitch', 'saDebris', 'saPress', 'saHangF']);
const reSaAdd = (ids, own, fn) => { for (const id of ids) { const f0 = SA_FX[id]; SA_FX[id] = function (V, a, t, due, dir) {
  reOld(f0, this, arguments, V, (k, e) => { if (own) { const r = own(k, e, a, t); if (r !== undefined) return r; } return RESA_DROP.has(k) ? null : undefined; }, { lamp: 0.24, sparks: true });
  const K = reDo(V, a, t, due, dir), v = V.of(a.actor); if (v) fn(K, { V, a, t, dir, v, u: a.actor, B: a.blows, id, tv: a.target ? V.of(a.target) : null, ply: (n, T) => { try { Sfx.play(n, Math.max(0, T - t)); } catch (er) { /* no sound */ } } });
}; } };
// a skip: she's there. What she was is still standing where she left (key, at: as before; out: it's the way home)
saSkipFx = function (V, a, t, due, key, at, out) {
  if (!due(key, at)) return; const st = V.strikeAt(a), rb = a.move.reSaBehind && a.target; Sfx.play('saSkip', at - t);
  if (!out) { reSaGhost(V, { x: a.actor.x, y: a.actor.y, flip: true, P: [[at, 'ready']], end: at + 0.42 }); if (rb) reSaGhost(V, { x: st.x, y: st.y, flip: true, P: [[at, 'n1G']], end: at + 0.62 }); }
  else reSaGhost(V, { x: rb ? a.target.x * 2 - st.x : st.x, y: st.y, flip: !rb, P: [[at, 'settle']], end: at + 0.2 });
};

// ---- Twin Fang: two cuts through the same spot, the picture in four pieces, and then it all snaps together
reSaAdd(['saFang', 'saFang2'], null, (K, X) => {
  const A = X.id === 'saFang' ? [-56, 27] : [-24, 62], B = X.B, last = B[1] ? B[1].L + 0.3 : 0;
  K.hit(0, (b, x, y, out, v) => { reSaCutOn(v, b.L, A[0], 118, { s: 8, w: 8, hold: last - b.L, dx: out ? K.dir * -8 : 0 }); X.ply('reSaPart', b.L); });
  K.hit(1, (b, x, y, out, v) => { reSaCutOn(v, b.L, A[1], 132, { s: 10, w: 9, hold: 0.3, dx: out ? K.dir * -8 : 0 }); X.ply('reSaPart', b.L); });
  if (B[1]) K.once('shut', last, () => { X.ply('reSaShut', last); K.jolt('sj', last, 2.5, { len: 0.12 }); });
});
// the other way round she isn't in front of them at all: she's behind, and what stands in front is only the second she left there
const reSaBehind = id => { const m = MOVES[id], P = SA_POSES; m.reSaBehind = true; const re = L => (L || []).forEach(k => { const p = P[k[1]]; if (!p || !p.adv || /RB$/.test(k[1])) return; const n = k[1] + 'RB'; if (!P[n]) P[n] = Object.assign({}, p, { bk: 1, fl: 0 }); k[1] = n; }); re(m.lead); m.blows = m.blows.map(b => Object.assign({}, b, { keys: b.keys.map(k => k.slice()) })); m.blows.forEach(b => re(b.keys)); re(m.tail); };
{ const m = MOVES.saFang2; m.lead = m.lead.map(k => k.slice()); m.tail = m.tail.map(k => k.slice()); reSaBehind('saFang2'); }

// ---------------------------------------------------------------- weight
// a block of the night, let down on somebody: it hangs over them, trembles, and drops      { x, y: the floor, w: half its foot, h, hit, life }
FX_KINDS.reSaBlock = (q, e, u, dt, t) => {
  const s = t - e.hit, H = e.h || 112, fall = 0.1, out = clamp((s - 0.2) / 0.4, 0, 1), hang = lerp(H + 40, 74, easeOut(clamp(dt / Math.max(0.1, e.hit - fall - e.t0), 0, 1))), foot = Math.round(e.y + 3 - (s < -fall ? hang : s < 0 ? hang * (1 - ((s + fall) / fall) ** 2) : 0)), jig = s < -fall ? Math.round((hash2(Math.floor(t * 24), 3, 7) - 0.5) * 2 * clamp(dt * 2, 0, 1)) : s < 0.16 ? Math.round(Math.sin(s * 70) * 1.6 * (1 - s / 0.16)) : 0, X = Math.round(e.x) + jig, sd = e.seed || 2;
  // its shade on the floor, harder the nearer it is
  const near = clamp(1 - (e.y - foot) / 120, 0.25, 1) * (1 - out); q.fillStyle = '#04040a'; q.globalAlpha = Math.round(near * 6) / 8; for (let j = -5; j <= 5; j++) { const w = (e.w + 7) * Math.sqrt(1 - (j / 5.6) ** 2); q.fillRect(X - Math.round(w), Math.round(e.y) + j, Math.round(w * 2), 1); } q.globalAlpha = 1;
  for (let j = 0; j < H; j++) { const y = foot - j; if (y < -14) break; const z = j / H, w = j < 7 ? e.w - (7 - j) * 0.45 : lerp(e.w, 1.5, ((j - 7) / (H - 7)) ** 1.5); if (hash2(j >> 1, sd, 3) < 0) continue; for (let i = -Math.ceil(w); i <= w; i++) { if (Math.abs(i) > w || out && hash2((X + i) >> 1, y >> 1, sd) < out * 1.15 - z * 0.3 + 0.15 * (hash2(X + i, y, 4) - 0.5)) continue; const n = w - Math.abs(i);
    fxPx(q, X + i, y, j < 1 || i < 0 && n < 1.6 ? '#f4f4fc' : j < 2 || i < 0 && n < 2.8 ? '#8f8fa4' : i > 0 && n < 1.4 ? '#33265a' : j > 6 && j < 8 ? '#26243a' : Math.abs(i + w * 0.36) < 0.6 ? '#1c1a2a' : hash2(i, j, 31 + sd) < 0.009 ? '#6a6a84' : i < -w * 0.36 ? '#12111c' : '#030307'); } }
};
// the floor gives: a piece of it sunk a hand deep, its broken edge lit      { x, y, R, d: how deep, life }: comes up again at the end
FX_KINDS.reSaDent = (q, e, u, dt) => {
  const back = 1 - smooth(clamp((u - 0.72) / 0.28, 0, 1)), k = easeOut(clamp(dt / 0.06, 0, 1)) * back, d = Math.round((e.d || 5) * k), R = e.R, ry = R * (e.ry || 0.3), sd = e.seed || 1, N = Math.round(R * 0.62), P = e.P || (e.P = Array.from({ length: N }, (_, i) => { const a = i / N * TAU, m = 0.86 + 0.09 * Math.sin(a * 3 + sd) + 0.06 * Math.sin(a * 5 - sd * 2) + (hash2(i, sd, 8) - 0.5) * 0.15; return [e.x + Math.cos(a) * R * m, e.y + Math.sin(a) * ry * m]; })), T = RE_G(); if (d < 1) return;
  const C = lcScene(e), path = (g, o) => { g.beginPath(); P.forEach((p, i) => { if (i) g.lineTo(p[0], p[1] + o); else g.moveTo(p[0], p[1] + o); }); g.closePath(); };
  if (C) { const g = C.g; g.save(); g.setTransform(C.S, 0, 0, C.S, C.P, C.P); path(g, 0); g.clip(); g.fillStyle = '#09080e'; g.fillRect(e.x - R * 1.3, e.y - ry * 1.4, R * 2.6, ry * 2.8); path(g, d); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(C.pad, 0, d * C.S); g.globalAlpha = 0.34; g.fillStyle = '#06060e'; g.fillRect(0, 0, C.W, C.H); g.restore(); }
  // the rim behind it stands up in the light, the one in front only shows its edge
  for (let i = 0; i < N; i++) { const A = P[i], B = P[(i + 1) % N], n = Math.ceil(Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]))) || 1; for (let j = 0; j < n; j++) { const x = Math.round(lerp(A[0], B[0], j / n)), y = Math.round(lerp(A[1], B[1], j / n)), far = y < e.y; if (far) { fxPx(q, x, y - 1, T[4]); for (let z = 0; z < d; z++) fxPx(q, x, y + z, z < 1 ? T[1] : z < d * 0.5 ? '#17141a' : '#0b0a10'); } else { fxPx(q, x, y, '#0c0b11'); if (hash2(x >> 2, i, sd) < 0.6) fxPx(q, x, y + 1, T[2]); } } }
};
// dust that isn't thrown up but pressed flat: low, heavy lumps of it run out along the floor, sink into each other and lie there      { x, y, R, dir: 0 both ways, life }
FX_KINDS.reSaFlat = (q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), sd = (e.seed || 1) + 70, g = 1 - Math.exp(-dt * 8), n = Math.round(clamp(e.R / 1.7, 24, 74)), gone = bxFade(u, 0.35), sink = smooth(clamp(dt / 0.5, 0, 1)); if (!e.L) e.L = Array.from({ length: n }, (_, i) => { const h = j => hash2(i, j, sd), s = e.dir ? (h(1) < 0.8 ? e.dir : -e.dir) : i % 2 ? 1 : -1, f = 0.3 + 0.7 * Math.sqrt(h(2)); return { s, f: f * (e.dir && s !== e.dir ? 0.45 : 1), z: h(3) * 2 - 1, r: (2.6 + 4.6 * h(4) ** 1.6) * Math.min(1.3, 0.6 + e.R / 130), k: h(5) * 9, i }; }).sort((a, b) => a.z - b.z);
  for (const b of e.L) {
    const x = e.x + b.s * e.R * b.f * g, y = e.y + b.z * e.R * 0.13 * (0.35 + 0.65 * g) * Math.sqrt(1 - b.f * b.f * 0.6), rx = b.r * (0.85 + 0.45 * g), ry = b.r * lerp(0.95, 0.42, sink), X0 = Math.round(x), Y0 = Math.round(y); if (ry < 1.2) continue;
    for (let j = -Math.ceil(ry); j <= 1; j++) for (let i = -Math.ceil(rx); i <= rx; i++) {
      const a = i / rx, v = j / ry, d = a * a + v * v; if (d > 1 || hash2(X0 + i, Y0 + j, b.i) < gone * 1.15 + Math.max(0, d - 0.62) * 1.1) continue;
      const lit = -v * 0.7 + a * b.s * 0.3 + (hash2(X0 + i, Y0 + j, 5) - 0.5) * 0.35 + 0.16 * (b.k / 9 - 0.5); fxPx(q, X0 + i, Y0 + j, j >= 1 ? T[1] : lit > 0.6 ? T[3] : lit > 0.12 ? T[2] : T[1]); }
  }
};
// stones that come up off the floor and hang there about their hips, turning over, until they are let go     { x, y, w, h, n, up: when they're up, drop: when they come down, r, life }
FX_KINDS.reSaStones = (q, e, u, dt, t) => {
  const T = RE_G(), sd = (e.seed || 1) + 90, gone = bxFade(u, 0.75); for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, sd), late = 0.16 * h(1), up = smooth(clamp((dt - late) / Math.max(0.1, e.up - e.t0 - late), 0, 1)), H = e.h * (0.45 + 0.75 * h(2)), a = (i + 0.5) / e.n * TAU + h(3), x = e.x + Math.cos(a) * e.w * (0.62 + 0.4 * h(4)), z0 = e.y + Math.sin(a) * e.w * 0.24, r = (e.r || 3.4) * (0.6 + 0.7 * h(5)); if (h(9) < gone) continue;
    let y = z0 - H * up + 1.3 * Math.sin(t * 2.2 + i * 2) * up, rot = h(6) * 3 + t * (0.5 + h(7)) * up; const s = t - e.drop - 0.02 * h(8); if (s > 0) { const D = Math.sqrt(H / 900); y = s < D ? z0 - H + 900 * s * s : z0 - 5 * Math.max(0, Math.sin(clamp((s - D) / 0.16, 0, 1) * Math.PI)); rot = h(6) * 3 + e.drop; }
    q.globalAlpha = 0.45; q.fillStyle = '#05050b'; q.fillRect(Math.round(x - r), Math.round(z0), Math.round(r * 2), 1); q.globalAlpha = 1; enRock(q, x, y - r * 0.5, r, rot, T, 0, sd + i);
  }
};
// a strip of the floor torn loose and dragged to her with them on it: behind them it leaves a trench, at her feet it heaps up      { x0: her, x1: past them, y, far: how far it goes, on: when it starts, rev: when it all goes back, life }
FX_KINDS.reSaCrease = (q, e, u, dt, t) => {
  const C = lcScene(e); if (!C) return; const D = e.x0 > e.x1 ? 1 : -1, W = Math.abs(e.x0 - e.x1), g = C.g, k = clamp((t - e.on) / (e.rev0 - e.on), 0, 1), r = e.rev && t > e.rev ? t - e.rev : 0, shake = t < e.on ? Math.round((hash2(Math.floor(t * 30), 2, 5) - 0.5) * 2) : 0, m = r ? (r < 0.09 ? 1 - (r / 0.09) ** 1.5 : -0.12 * Math.exp(-(r - 0.09) * 12) * Math.cos((r - 0.09) * 30)) : k * k, dx = Math.round(e.far * m) + shake, up = r > 0.12 ? 0 : 2, T = RE_G(), end = i => (i < 18 ? (18 - i) * 0.62 : 0), jt = i => Math.round((hash2(Math.floor(i / 9), 1, 41) - 0.5) * 7 + end(i)), jb = i => Math.round((hash2(Math.floor(i / 11), 2, 41) - 0.5) * 6 - end(i)), y0 = e.y - 18, y1 = e.y + 10, X = i => e.x1 + D * i; if (r > 0.6) return;
  const path = (d, o) => { g.beginPath(); for (let i = 0; i <= W; i += 3) g.lineTo(X(i + d), y0 + jt(i) + o); for (let i = W; i >= 0; i -= 3) g.lineTo(X(i + d), y1 + jb(i) + o); g.closePath(); };
  g.save(); g.setTransform(C.S, 0, 0, C.S, C.P, C.P); path(0, 0); g.clip(); if (dx > 0) { g.fillStyle = '#08070d'; g.fillRect(Math.min(X(0), X(W)), y0 - 6, W, y1 - y0 + 12); } g.restore();
  g.save(); g.setTransform(C.S, 0, 0, C.S, C.P, C.P); g.beginPath(); g.rect(Math.min(X(-20), X(W)), y0 - 12, W + 20, y1 - y0 + 24); g.clip(); path(dx, -up); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(C.pad, D * dx * C.S, -up * C.S); g.restore();
  // the trench it left: its far wall stands in the light
  for (let i = 0; i < dx + 1; i++) { const x = X(i), y = y0 + jt(i); fxPx(q, x, y - 1, T[4]); for (let z = 0; z < 6; z++) fxPx(q, x, y + z, z < 1 ? T[1] : z < 3 ? '#19161c' : '#0c0b11'); fxPx(q, x, y1 + jb(i) + 1, T[3]); }
  // the strip's own edges
  for (let i = Math.max(0, 0); i < W - dx; i++) { const x = X(i + dx), b = y1 + jb(i) - up; fxPx(q, x, b, T[3]); fxPx(q, x, b + 1, '#0c0b11'); if (up) fxPx(q, x, b + 2, '#0c0b11'); const a = y0 + jt(i) - up; if (hash2(i >> 2, 6, 3) < 0.7) fxPx(q, x, a, '#0f0d14'); }
  for (let y = y0 + jt(0); y <= y1 + jb(0); y++) if (dx > 1) { fxPx(q, X(dx) + D * jt(y), y - up, T[3]); fxPx(q, X(dx) + D * (jt(y) - 1), y - up, '#0c0b11'); }
  // what heaps up in front of her, and what runs along on top
  const heap = Math.max(0, m); for (let i = 0; i < 11; i++) { const h = j => hash2(i, j, 47), s = (4 + 5 * h(1)) * smooth(clamp(heap * 1.6 - 0.5 * h(2), 0, 1)); if (s < 1.4) continue; enRock(q, X(W - 6 - 22 * h(3) * heap), y0 + 4 + (y1 - y0) * h(4) - s * 0.5, s, h(5) * 3 + D * heap * 1.5, T, 0, i + 5); }
  for (let i = 0; i < 16; i++) { const h = j => hash2(i, j, 25), p = Math.min(W - 6, h(1) * W + dx * (0.8 + h(2))), hop = Math.abs(Math.sin(t * 16 + i * 2)) * 4 * clamp(dt * 3, 0, 1) * (r > 0.3 ? 0 : 1), x = Math.round(X(p)), y = Math.round(e.y - 14 + 22 * h(3) - hop), z = h(4) > 0.6 ? 2 : 1; fxPx(q, x, y + 1, '#0c0b11'); q.fillStyle = T[3]; q.fillRect(x, y - z, z + 1, z + 1); }
};
// a hole. Not a ball: black, dented, with one lit edge on the side of the lamp      (x, y, rx, ry, t, seed, o: { rim, eat: 0..1 dissolving })
function reSaHole(q, x, y, rx, ry, t, sd = 1, o = {}) {
  const R0 = Math.ceil(ry * 1.25), R1 = Math.ceil(rx * 1.3), edge = o.rim == null ? 1 : o.rim; for (let j = -R0; j <= R0; j++) for (let i = -R1; i <= R1; i++) {
    const a = Math.atan2(j / ry, i / rx), d = Math.hypot(i / rx, j / ry), r = 1 + 0.1 * Math.sin(a * 3 + t * 1.3 + sd) + 0.07 * Math.sin(a * 5 - t * 2.1 + sd * 2) + 0.05 * Math.sin(a * 9 + t * 3), z = (r - d) * Math.min(rx, ry); if (z < 0) continue;
    const lit = -Math.sin(a) * 0.8 - Math.cos(a) * 0.5, X = Math.round(x + i), Y = Math.round(y + j); fxPx(q, X, Y, edge && z < 1.1 && lit > 0.05 ? (lit > 0.55 ? '#f0f0fa' : '#9c9cb0') : edge && z < 2.2 && lit > 0.5 ? '#54546a' : z < 1.6 && lit < -0.35 ? '#2a1f4a' : '#020205'); }
}
// the colours of the place itself, off its painting
function reSaCol(x, y) { const M = Stage.M, id = Stage.field || '-'; if (RESA.bgOf !== id) { RESA.bgOf = id; RESA.bg = null; try { const c = Stage.bg; RESA.bg = c.getContext('2d').getImageData(0, 0, c.width, c.height); } catch (e) { /* no picture to read */ } } const B = RESA.bg; if (!B) return '#3a3644'; const i = (clamp(Math.round(y) + M, 0, B.height - 1) * B.width + clamp(Math.round(x) + M, 0, B.width - 1)) * 4, f = v => clamp(Math.round((v * 1.15 + 26) / 12) * 12, 0, 255); return `rgb(${f(B.data[i])},${f(B.data[i + 1])},${f(B.data[i + 2])})`; }
// the place drawn into a point in long streaks, each in the colour of where it began      { x, y, R, sq: how flat, n, k(t): how hard, life }
FX_KINDS.reSaDrain = (q, e, u, dt, t) => {
  const sd = e.seed || 1, k = e.k ? e.k(t) : 1, sq = e.sq || 0.6; if (k <= 0) return; for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, sd), per = 0.55 + 0.5 * h(1), ph = (dt / per + h(2)) % 1, a0 = h(3) * TAU, R = e.R * (0.55 + 0.55 * h(4)), at = z => { const r = R * (1 - z * z * 0.93), a = a0 + 0.9 * z * z; return [e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * sq]; }, P0 = at(0), len = 0.08 + 0.2 * ph * k; if (h(5) > k) continue;
    if (!e.C) e.C = []; const c = e.C[i] || (e.C[i] = reSaCol(P0[0], P0[1])); q.fillStyle = c; const N = 14; for (let s = 0; s <= N; s++) { const z = ph - len * s / N; if (z < 0) break; const P = at(z), w = ph > 0.55 && s < N * 0.5 ? 2 : 1; q.fillRect(Math.round(P[0]), Math.round(P[1]), w, 1); }
  }
};

// ---------------------------------------------------------------- the moves
// where the light gathers before a hit, for those that come from somewhere else now: her copies
{ const old = saAnticipate; saAnticipate = function (V, a, t, v, p) {
  if (!a.reSaFrom) return old(V, a, t, v, p); const i = a.blows.findIndex(b => b.L > t && !(b.tgt && b.tgt.down)), b = a.blows[i], G = b && a.reSaFrom[i]; if (!G) return old(V, a, t, v, p);
  const left = b.L - t, lead = Math.min(b.def.shock ? 0.46 : 0.36, i ? (b.L - a.blows[i - 1].L) * 0.86 : 9); if (left < lead) Fx.kind('saReadyF', { x: G.x, y: G.y, k: 1 - left / lead, hit: b.L, t0: t, life: 1 / 60 });
}; }
// where her raised blade ends, for a copy of her at (x, y), looking left or right
const reSaTip = (name, x, y, left, far) => { const T = ART.sableGC.edge(Object.assign({}, CAST_BASE, SA_POSES[name]), far ? 'far' : undefined)[1]; return { x: left ? x - T.x : x + T.x, y: y + T.y }; };

// ---- Void Return: not a ball but a hole. It eats the light along its way, goes past them, stops, and comes back to her hand through them
FX_KINDS.saReturnShot = (q, e, u, dt, t) => {
  const arc = Settings.motion === 'reduced' ? 0 : 12, at = k => [lerp(e.x0, e.x1, k), lerp(e.y0, e.y1, k) - 4 * arc * k * (1 - k)]; reSaLane(q, at, Math.max(0, u - 0.5), u, 6); const P = at(u); reSaHole(q, P[0], P[1], 8, 6.5, t, 3);
};
// the lane it leaves: dark, with the last of the light along its upper side
function reSaLane(q, at, a, b, r) { const A = at(a), B = at(b), n = Math.max(2, Math.round(Math.abs(B[0] - A[0]))); for (let i = 0; i <= n; i++) { const z = i / n, P = at(lerp(a, b, z)), w = Math.max(1, Math.round(r * Math.sqrt(z) * 0.9)), x = Math.round(P[0]), y = Math.round(P[1]); q.globalAlpha = Math.round(z * 6) / 8; q.fillStyle = '#030308'; q.fillRect(x, y - w, 1, w * 2); q.globalAlpha = z > 0.5 ? 1 : 0.5; if (hash2(x, 1, 5) < z) { q.fillStyle = '#8c8ca2'; q.fillRect(x, y - w - 1, 1, 1); } } q.globalAlpha = 1; }
FX_KINDS.reSaBack = (q, e, u, dt, t) => {
  const D = Math.sign(e.x1 - e.x0) || -1, X = e.x1 + D * 34, k1 = easeOut(clamp(dt / 0.1, 0, 1)), k2 = clamp((dt - 0.24) / 0.24, 0, 1) ** 1.6, x = k2 > 0 ? lerp(X, e.x0, k2) : lerp(e.x1, X, k1), y = k2 > 0 ? lerp(e.y1, e.y0, k2) : e.y1, s = 1 - 0.55 * k2; if (dt > 0.48) return;
  if (k2 > 0) reSaLane(q, k => [lerp(X, e.x0, k), lerp(e.y1, e.y0, k)], Math.max(0, k2 - 0.35), k2, 5 * s); else reSaLane(q, k => [lerp(e.x1 - D * 30, X, k), e.y1], k1 * 0.4, k1, 6); reSaHole(q, x, y, 8 * s, 6.5 * s, t, 3);
};
reSaAdd(['saReturn'], (k, e) => (k === 'saFlare' ? null : undefined), (K, X) => { const x0 = X.u.x + K.dir * 15, y0 = X.u.y - 29; X.B.forEach((b, i) => K.hit(i, (h, x, y, out, v) => { const quick = X.B[i + 1] && X.B[i + 1].L - b.L < 0.4; if (!quick) Fx.kind('reSaBack', { x0, y0, x1: v.x, y1: v.u.y - 24, t0: b.L, life: 0.5 }); reSaCutOn(v, b.L, 4 - 3 * (i % 3), quick ? 60 : 92, { s: 6, w: quick ? 5 : 7, hold: quick ? 0.14 : 0.24 }); })); });

// (a blade of hers on its own, coming out of a slot: as broad as the ones in her hands, one white edge, a gray back, and a point)
saBladeFx = function (q, x, y, ang, len, a = 1) {
  const A = ang * D2R, c = Math.cos(A), s = Math.sin(A), sg = c < -0.01 ? -1 : 1, px = (d, n, k) => fxPx(q, Math.round(x + c * d - s * n * sg), Math.round(y + s * d + c * n * sg), k), P = Math.min(22, len * 0.45); q.globalAlpha = saQ(a);
  for (let d = 0; d <= len; d += 0.5) { const z = len - d, w = z < P ? 2.7 * Math.sqrt(z / P) : 2.7; for (let n = -w; n <= w; n += 0.5) px(d, n, n > w - 1 ? '#ffffff' : n < -w + 0.9 ? '#74748a' : n < 0.4 && n > -0.6 ? '#2b2a3a' : '#0b0b12'); }
  q.globalAlpha = 1;
};
// (a slot in the floor)
FX_KINDS.reSaSlot = (q, e, u, dt, t) => {
  const o = easeOut(clamp(dt / 0.1, 0, 1)) * (1 - smooth(clamp((dt - e.life + 0.16) / 0.16, 0, 1))), L = e.len, sd = e.seed || 3; if (o <= 0) return;
  for (let i = -L; i <= L; i++) { const z = 1 - Math.abs(i / L) ** 1.8, h = e.wid * o * z * (0.86 + 0.28 * hash2((i + 200) >> 1, sd, 4)), x = Math.round(e.x + i), y0 = Math.round(e.y - h), y1 = Math.round(e.y + h * 0.8); if (h < 0.6) { fxPx(q, x, e.y, '#c2c2d2'); continue; } for (let y = y0; y <= y1; y++) fxPx(q, x, y, y === y0 ? '#f2f2fa' : y === y0 + 1 && h > 2 ? '#33265a' : y === y1 ? '#5a5a70' : '#020205'); }
  for (const S of e.stabs || []) { if (t < S.at - 0.09 || t > S.at + 0.16) continue; const k = t < S.at ? (t - S.at + 0.09) / 0.09 : 1 - ((t - S.at) / 0.16) ** 2; saBladeFx(q, e.x, e.y, S.ang, S.len * easeOut(k)); }
};
// ---- Rift Fang: two short slots by them with a blade out of each; the third is one long slot behind them, floor to over their heads, and both blades come out of it crossed
{ const at0 = saRiftAt; saRiftAt = (d, cx, cy, dir) => (d.saRift === 'big' ? { x: cx + dir * 7, y: cy - 12, ang: 86, len: 96, wid: 8 } : at0(d, cx, cy, dir)); }
FX_KINDS.reSaScar = (q, e, u) => { const A = e.ang * D2R, c = Math.cos(A), s = Math.sin(A); for (let d = -e.len / 2; d <= e.len / 2; d++) { if (hash2(Math.round(d) >> 1, e.seed || 2, 6) < bxFade(u, 0.7) || Math.abs(d) > e.len / 2 - 3 && Math.round(d) & 1) continue; const x = Math.round(e.x + c * d), y = Math.round(e.y + s * d); fxPx(q, x + 1, y + 1, '#08080e'); fxPx(q, x, y, '#b4b4c6'); } };
reSaAdd(['saRift'], (k, e, a) => { if (k !== 'saRift' || e.len !== 96) return undefined; const v = View.of(a.target), D = View.dirOf(a.actor); e.hitBehind = a.target; e.stabs = [[D < 0 ? 24 : 156, 58], [D < 0 ? -30 : 210, 58]].map(([ang, len]) => ({ at: e.stabs[0].at, ang, len })); void v; return undefined; }, (K, X) => {
  X.B.forEach((b, i) => { const big = b.def.saRift === 'big'; K.hit(i, (h, x, y, out, v) => { if (big) { reSaCutOn(v, b.L, 86, 168, { s: 10, w: 13, hold: 0.42, dx: K.dir * 7, dy: -10, reach: 60 }); Fx.kind('reSaFlat', { x: v.x, y: v.u.y, R: 62, t0: b.L, life: 1.1 }); X.ply('reSaShut', b.L + 0.42); } else reSaCutOn(v, b.L, b.def.saRift === 'low' ? 32 : -48, 86, { s: 6, w: 6, hold: 0.24 }); });
    K.once('scar' + i, b.L + 0.3, () => { const v = reSaV(X, b), R = saRiftAt(b.def, v.x, v.u.y - 26, K.dir), end = X.B[X.B.length - 1].L + 0.7; if (!big) Fx.kind('reSaScar', { x: R.x, y: R.y, ang: R.ang, len: R.len + 6, t0: b.L + 0.3, life: Math.max(0.5, end - b.L), seed: i + 2, hitBehind: v.u }); }); });
});
function reSaV(X, b) { return X.V.of(b.tgt || X.a.target); }

// ---- Undertow: the floor creases toward her and everything on it runs; they slide onto her blade. Then the palm, and it all goes back at once
FX_KINDS.saPalmF = (q, e, u, dt, t) => { if (e.r < 0.5) return; reSaHole(q, e.x, e.y, e.r + 1.5, e.r + 1, t, 4); };
reSaAdd(['saPull'], null, (K, X) => {
  const b1 = X.B[0], b2 = X.B[1], tx = X.a.target.x, ty = X.a.target.y, front = saPullFront(X.V, X.a), D = K.dir; if (!b1) return;
  K.once('cr', X.a.t0 + 0.4, () => { Fx.kind('reSaCrease', { x0: X.v.x + D * 40, x1: tx + D * 40, y: ty, far: 74, on: X.a.t0 + 0.7, rev0: b1.L, rev: b2 ? b2.L : b1.L + 0.5, t0: X.a.t0 + 0.4, life: (b2 ? b2.L : b1.L) - X.a.t0 + 0.3, floor: true, seed: 4 }); Fx.kind('reSaDrain', { x: X.v.x + D * 16, y: ty - 26, R: 170, sq: 0.36, n: 34, k: t => clamp((t - X.a.t0 - 0.4) / 0.4, 0, 1) * (t > b1.L ? clamp(1 - (t - b1.L) / 0.2, 0, 1) : 1), t0: X.a.t0 + 0.4, life: b1.L - X.a.t0 - 0.1, hitBehind: X.u }); });
  K.hit(0, (b, x, y, out, v) => { reSaCutOn({ x: front, y: ty, u: v.u, lift: 0 }, b.L, -8, 92, { s: 7, w: 6, hold: 0.26 }); });
  K.hit(1, (b, x, y, out, v) => { Fx.kind('reSaFlat', { x: front, y: ty, R: 92, dir: D, t0: b.L, life: 1.1, n: 60 }); Fx.kind('reSaCut', { x: front + D * 34, y: ty - 26, ang: 2, len: 150, s: 11, w: 10, t0: b.L, hold: 0.3, life: 0.7, floor: true }); X.ply('reSaShut', b.L + 0.3); });
  if (b2) K.once('ld', b2.L + 0.54, () => Fx.kind('reSaFlat', { x: tx, y: ty, R: 44, t0: b2.L + 0.54, life: 0.9 }));
});

// (the spear itself: a long narrow head that comes to a point, its lower half in shadow, and the shaft behind it)
FX_KINDS.saSpearF = (q, e, u, dt, t) => {
  const A = e.ang * D2R, c = Math.cos(A), s = Math.sin(A), L = e.len, sg = c < 0 ? -1 : 1, H = Math.min(34, L * 0.62); if (L < 2) return; const px = (d, n, col) => fxPx(q, Math.round(e.x + c * d - s * n * sg), Math.round(e.y + s * d + c * n * sg), col), F = L / 2;
  for (let d = -F; d <= F; d += 0.5) { const z = F - d, w = z < H ? (z < H * 0.72 ? 4.6 * (z / (H * 0.72)) ** 0.8 : lerp(4.6, 1, (z - H * 0.72) / (H * 0.28))) : z < H + 5 ? 2.2 : 1.1; for (let n = -w - 0.6; n <= w + 0.6; n += 0.5) px(d, n, n < -w ? '#f4f4fc' : n > w ? '#4a4666' : z < H && Math.abs(n) < 0.4 ? '#8e8ea6' : n < 0 ? '#1b1a26' : '#050509'); }
  for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, 51), ph = (t * 2.6 + h(1)) % 1, d = -F - ph * 26, n = (h(2) - 0.5) * 7 * (1 - ph * 0.6); for (let k = 0; k < 5; k++) if (ph < 0.85) px(d - k, n, k ? '#1c1b27' : '#6a6a80'); }
};
// ---- Void Spear: straight through, and the lane it went stays open; then what's left of it rakes back, low, middle, high
reSaAdd(['saSpear'], null, (K, X) => {
  K.hit(0, (b, x, y, out, v) => { Fx.kind('reSaCut', { x: v.x + K.dir * -14, y: v.u.y - 28, ang: K.dir < 0 ? -4 : 4, len: 236, s: 12, w: 11, hold: 0.42, t0: b.L, life: 0.85, floor: true, reach: 50 }); Fx.kind('reSaFlat', { x: v.x, y: v.u.y, R: 76, dir: K.dir, t0: b.L, life: 1.1 }); X.ply('reSaPart', b.L); X.ply('reSaShut', b.L + 0.42); });
  [[-34, 9], [5, 0], [38, -9]].forEach(([ang, dy], i) => K.hit(i + 1, (b, x, y, out, v) => reSaCutOn(v, b.L, ang * -K.dir, 74, { s: 5, w: 6, hold: 0.16, dy })));
});

// ---- Stopped Second: her three cuts hang in the still air as three thin lines, with whatever was in the air. Then time starts and each line opens in its turn
const RESA_HANG = d => { const h = SA_HANG[d], r = 26, P = a => [Math.cos(a * D2R) * r, -Math.sin(a * D2R) * r * 0.92]; if (h.line) return { ang: 6, len: 168 }; const A = P(h.a0), B = P(h.a1); return { ang: Math.atan2(B[1] - A[1], B[0] - A[0]) / D2R, len: d ? 128 : 116 }; };
FX_KINDS.reSaHang = (q, e, u, dt, t) => { const A = e.ang * D2R, c = Math.cos(A), s = Math.sin(A), L = e.len / 2 * easeOut(clamp(dt / 0.07, 0, 1)), go = e.go && t > e.go ? 1 : 0, g = ((dt * 0.6) % 1.6) * e.len - e.len / 2; for (let d = -L; d <= L; d += 0.6) { const j = go ? Math.round((hash2(Math.round(d), Math.floor(t * 30), 4) - 0.5) * 1.6) : 0, x = Math.round(e.x + c * d - s * j), y = Math.round(e.y + s * d + c * j); fxPx(q, x, y + 1, '#05050a'); fxPx(q, x, y, Math.abs(d - g) < 5 || dt < 0.1 ? '#ffffff' : '#c2c2d2'); } };
FX_KINDS.reSaStill = (q, e, u, dt, t) => { const T = RE_G(), gone = bxFade(u, 0.86); for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, 77), k = clamp((dt - 0.2 * h(5)) / 0.05, 0, 1), x = e.x + (h(1) - 0.5) * e.w, fl = e.y + (h(2) - 0.35) * 26, H = 8 + 74 * h(3), s = t - e.go - 0.03 * h(6), D = Math.sqrt(H / 420), y = s < 0 ? fl - H : s < D ? fl - H + 420 * s * s : fl - 4 * Math.max(0, Math.sin(clamp((s - D) / 0.14, 0, 1) * Math.PI)), r = h(4) > 0.75 ? 2 : 1; if (!k || h(9) < gone) continue; const X = Math.round(x), Y = Math.round(y); q.fillStyle = h(7) < 0.3 ? '#a4a4b6' : T[3]; q.fillRect(X, Y - r, r, r); q.fillStyle = T[0]; q.fillRect(X, Y, r, 1); if (s > 0 && s < D) q.fillRect(X, Y - r - 4, 1, 4); } };
reSaAdd(['saStop'], null, (K, X) => {
  const W = saStopWin(X.a), B = X.B; if (!W || !B[2]) return; const tx = X.a.target.x, ty = X.a.target.y, all = B[2].L + 0.34;
  K.once('still', W.S0, () => Fx.kind('reSaStill', { x: tx + 40, y: ty, w: 300, n: 74, go: B[2].L, t0: W.S0, life: B[2].L - W.S0 + 1.4, hitBehind: X.a.target }));
  B.forEach((b, i) => { const d = b.def.saHang; if (d == null) return; const H = RESA_HANG(d), at = B[0].L + SA_HANG[d].at; K.once('hg' + d, at, () => { if (b.L > at) Fx.kind('reSaHang', { x: tx, y: ty - 26, ang: H.ang, len: H.len * 0.86, go: W.S1, t0: at, life: b.L - at }); });
    K.hit(i, (h, x, y, out, v) => { reSaCutOn(v, b.L, H.ang, H.len, { s: d === 2 ? 12 : 8, w: d === 2 ? 11 : 8, hold: all - b.L, reach: d === 2 ? 60 : 40 }); X.ply('reSaPart', b.L); }); });
  K.once('shut', all, () => { X.ply('reSaShut', all); K.jolt('sj', all, 3, { len: 0.16 }); Fx.kind('reSaFlat', { x: tx, y: ty, R: 60, t0: all, life: 1 }); });
});

// ---- Second Hand: the same cut again and again, each longer and turned a little; and each leaves her standing there. The last goes through with all of them
reSaAdd(['saRewind'], null, (K, X) => {
  const B = X.B, W = saRewWin(X.a), st = X.V.strikeAt(X.a), L3 = B[3] && B[3].L, D = K.dir; if (!W || !L3) return;
  B.forEach((b, i) => { K.hit(i, (h, x, y, out, v) => { reSaCutOn(v, b.L, -58 + i * 11, [84, 100, 118, 172][i], { s: 6 + i * 2, w: 6 + i * 2, hold: i === 3 ? 0.36 : i ? 0.2 : 0.3, reach: i === 3 ? 58 : 34 }); if (i === 3) { X.ply('reSaPart', b.L); X.ply('reSaShut', b.L + 0.36); Fx.kind('reSaFlat', { x: v.x, y: v.u.y, R: 58, t0: b.L, life: 1 }); } });
    const at = i ? b.L + 0.14 : W.R1; if (i < 3 && B[i + 1]) K.once('cp' + i, at, () => reSaGhost(X.V, { x: st.x - D * (21 + i * 20), y: st.y - 4 - i * 4, flip: D < 0, sh: false, P: [[at, i === 2 ? 'f1G' : 'n1G'], [L3 - 0.03, i === 2 ? 'f1' : 'n1', true], [L3 + 0.13, i === 2 ? 'f1F' : 'n1F']], end: L3 + 0.24 })); });
});

// ---- Inversion: they and the stones fall upward; a blade out of a slot in the floor; then her hand turns and the floor gives under them
reSaAdd(['saInvert'], (k, e) => { if (k !== 'saRift') return undefined; Fx.kind('reSaSlot', { x: e.x, y: e.y, len: e.len * 0.9, wid: e.wid * 1.2, stabs: e.stabs, t0: e.t0, life: e.life, hitBehind: e.stabs ? null : e.hitBehind }); return null; }, (K, X) => {
  const b0 = X.B[0], b1 = X.B[1], tx = X.a.target.x, ty = X.a.target.y; if (!b1) return;
  K.once('st', X.a.t0 + 0.66, () => Fx.kind('reSaStones', { x: tx, y: ty, w: 40, h: 58, n: 10, r: 4, up: X.a.t0 + 1.25, drop: b1.L - 0.06, t0: X.a.t0 + 0.66, life: b1.L - X.a.t0 + 0.5, seed: 5, hitBehind: X.a.target }));
  K.hit(0, (b, x, y, out, v) => Fx.kind('reSaCut', { x: v.x, y: v.u.y - 42, ang: 88, len: 150, s: 8, w: 8, hold: 0.26, t0: b.L, life: 0.65, floor: true, reach: 36 }));
  K.hit(1, (b, x, y, out, v) => { Fx.kind('reSaDent', { x: v.x, y: v.u.y + 1, R: 46, d: 7, t0: b.L, life: 1.9, floor: true, seed: 7 }); Fx.kind('reSaFlat', { x: v.x, y: v.u.y + 2, R: 88, n: 74, t0: b.L, life: 1.3, floor: true }); });
  K.once('bl', b1.L - 0.5, () => Fx.kind('reSaBlock', { x: tx, y: ty + 1, w: 27, h: 124, hit: b1.L, t0: b1.L - 0.5, life: 1.15, floor: true, seed: 3 }));
});

// ---- Crushing Weight: nothing falls on them. The stones go up; a shade comes down on each, and the floor sinks under them
reSaAdd(['saCrush'], null, (K, X) => {
  const T0 = X.a.t0; X.B.forEach((b, i) => { const u = b.tgt; if (!u) return;
    K.once('st' + i, T0 + 0.5, () => { Fx.kind('reSaStones', { x: u.x, y: u.y, w: 32, h: 30, n: 7, r: 4.2, up: T0 + 1.3, drop: b.L - 0.05, t0: T0 + 0.5, life: b.L - T0 + 0.5, seed: 11 + i * 3, hitBehind: u }); Fx.kind('reSaBlock', { x: u.x, y: u.y + 1, w: 21, hit: b.L, t0: T0 + 0.9 + i * 0.01, life: b.L - T0 - 0.9 + 0.65, seed: 13 + i, floor: true }); });
    K.hit(i, (h, x, y, out, v) => { Fx.kind('reSaDent', { x: v.u.x, y: v.u.y + 1, R: 35, d: 6, t0: b.L, life: 1.5, floor: true, seed: 17 + i }); Fx.kind('reSaFlat', { x: v.u.x, y: v.u.y + 2, R: 54, t0: b.L, life: 1, floor: true, seed: i + 2 }); }); });
});

// ---- Hour Lock: two gray pictures of them close in, tick by tick, and shut on them. Caught, they stand there gray, and every cut only leaves its line until time comes back
reSaAdd(['saLock'], null, (K, X) => {
  const { a, B, V, tv } = X, lock = B.find(b => b.def.saLock), erupt = B.find(b => b.def.saErupt), sn = a.t0 + 1.0, tx = a.target.x, ty = a.target.y; if (!lock || !erupt || !tv) return; const F0 = () => a.saFrozen, shotAt = T => reSaShot(tv.st);
  K.once('halves', sn, () => { const S = shotAt(sn), step = (lock.L - sn) / 4, off = [34, 24, 14, 6, 0]; for (const sd of [-1, 1]) reSaGhost(V, { x: tx, y: ty, flip: tv.flip, near: -1, sh: false, P: [[sn, S]], end: lock.L, out: 0.03, move: t => { const k = clamp((t - sn) / step, 0, 3.999), i = Math.floor(k), f = easeOut(clamp((k - i) * step / 0.05, 0, 1)); return { x: sd * Math.round(lerp(i ? off[i] : 44, off[i + 1] || (i ? 0 : off[1]), 0) * (1 - f) + (i ? off[i + 1] : off[1]) * f), y: 0 }; } }); });
  K.once('shutL', lock.L + 0.07, () => { const S = shotAt(lock.L); if (F0()) reSaGhost(V, { at: tv, flip: tv.flip, near: 1.2, sh: false, P: [[lock.L + 0.07, S]], end: erupt.L - 0.01, out: 0.14 }); else reSaGhost(V, { x: tx + K.dir * 16, y: ty, near: -2, flip: tv.flip, P: [[lock.L + 0.07, S]], end: lock.L + 0.3, out: 0.22 }); });
  const L = [[-10, 150], [-34, 78], [18, 78], [52, 78], [-62, 78]]; let n = 0; B.forEach((b, i) => { if (b === lock || b === erupt) return; const [ang, len] = L[n++ % 5], big = b.def.saPass; K.hit(i, (h, x, y, out, v) => { if (F0()) { Fx.kind('reSaHang', { x: tx, y: ty - 26, ang, len: len * 0.8, go: erupt.L - 0.25, t0: b.L, life: erupt.L - b.L }); K.once('op' + i, erupt.L, () => 0); } else reSaCutOn(v, b.L, ang, len, { s: big ? 8 : 5, w: big ? 8 : 6, hold: 0.2 }); }); if (F0()) K.once('late' + i, erupt.L, () => reSaCutOn(tv, erupt.L, ang, len + 26, { s: 7, w: 7, hold: 0.36 })); });
  K.hit(B.indexOf(erupt), (b, x, y, out, v) => { reSaCutOn(v, b.L, 87, 216, { s: 13, w: 14, hold: 0.44, dy: -24, reach: 60 }); Fx.kind('reSaDent', { x: v.u.x, y: v.u.y + 1, R: 40, d: 6, t0: b.L, life: 1.6, floor: true, seed: 9 }); Fx.kind('reSaFlat', { x: v.u.x, y: v.u.y + 2, R: 72, t0: b.L, life: 1.1, floor: true }); X.ply('reSaShut', b.L + 0.44); });
});

// ---- Twelve O'Clock: no dial. One more of her stands around them with each cut, until they're surrounded; then all of them step into her and she cuts straight down
const RESA_DIAL = [[45, -1], [-45, -3], [29, -15], [-29, -15], [66, -10], [-66, -11]];
SA_AFTER.saDial = () => {};
SA_PLACE.saDial = (V, a, t, v) => { const f = a.blows[a.blows.length - 1]; if (!f || f.def.saHour !== 12 || t < f.L - 0.3 || t > f.L + 0.44) return; v.x = a.target.x - V.dirOf(a.actor) * 42; v.y = a.target.y; };
reSaAdd(['saDial'], null, (K, X) => {
  const { a, B, V } = X, f = B[B.length - 1], tx = a.target.x, ty = a.target.y, D = K.dir, hx = tx - D * 42; if (f.def.saHour !== 12) return;
  if (!a.reSaFrom) a.reSaFrom = B.map((b, i) => { if (b === f) return null; const [dx, dy] = RESA_DIAL[i % 6], far = i % 2; return reSaTip(far ? 'f1G' : 'n1G', tx + dx, ty + dy, dx > 0, far); });
  B.forEach((b, i) => { if (b === f) return; const [dx, dy] = RESA_DIAL[i % 6], far = i % 2, at = b.L - Math.min(0.32, i ? 0.3 : 0.5), P = far ? ['f1G', 'f1', 'f1F'] : ['n1G', 'n1', 'n1F'], x0 = tx + dx, y0 = ty + dy; K.once('cp' + i, at, () => reSaGhost(V, { x: x0, y: y0, flip: dx > 0, to: { x: tx, y: ty }, P: [[at, P[0]], [b.L - 0.035, P[1], true], [b.L + 0.11, P[2]]], twitch: 0, end: f.L - 0.06, out: 0.02, move: t => { const k = clamp((t - f.L + 0.2) / 0.14, 0, 1) ** 2; return { x: (hx - x0) * k, y: (ty - y0) * k }; } }));
    K.hit(i, (h, x, y, out, v) => reSaCutOn(v, b.L, (dx > 0 ? -1 : 1) * (far ? -34 : 48), 82, { s: 6, w: 6, hold: 0.17 })); });
  K.once('go', f.L - 0.3, () => { X.ply('saSkip', f.L - 0.3); reSaGhost(V, { x: X.u.x, y: X.u.y, flip: true, P: [[f.L - 0.3, 'crossUp']], end: f.L + 0.3 }); });
  K.hit(B.length - 1, (b, x, y, out, v) => { reSaCutOn(v, b.L, 84, 206, { s: 13, w: 13, hold: 0.42, dy: -18, reach: 60 }); Fx.kind('reSaDent', { x: v.u.x, y: v.u.y + 1, R: 38, d: 6, t0: b.L, life: 1.5, floor: true, seed: 12 }); Fx.kind('reSaFlat', { x: v.u.x, y: v.u.y + 2, R: 80, n: 60, t0: b.L, life: 1.2, floor: true }); X.ply('reSaShut', b.L + 0.42); });
  K.once('home', f.L + 0.44, () => { X.ply('saSkip', f.L + 0.44); reSaGhost(V, { x: hx, y: ty, flip: D < 0, P: [[f.L + 0.44, 'n1F']], end: f.L + 0.62 }); });
});
{ const m = MOVES.saDial, L = m.blows.length - 1; m.blows = m.blows.slice(); m.blows[L] = Object.assign({}, m.blows[L], { keys: [[-0.3, 'n1G', 0.05], [-0.1, 'n1G', 0.1], [0, 'n1', 0.05, 'in'], [0.14, 'n1F', 0.12, 'out']] }); }

// ---- Orbit: the stones on the floor go round her with them; each pass is a bite out of the light
FX_KINDS.saOrbitF = (q, e, u, dt, t) => { const T = RE_G(), fl = e.y + 28; for (let i = 0; i < 22; i++) { const h = j => hash2(i, j, 55), a = -t * (4.4 + 2 * h(1)) + h(2) * TAU, r = 36 + 26 * h(3), x = Math.round(e.x + Math.cos(a) * r), y = Math.round(fl + Math.sin(a) * r * 0.26), z = h(4) > 0.6 ? 3 : 2; if (y < fl && Math.abs(x - e.x) < 12) continue; q.fillStyle = T[0]; q.fillRect(x, y + 1, z, 1); q.fillStyle = T[3]; q.fillRect(x, y - z + 1, z, z); q.fillStyle = T[1]; for (let k = 1; k < 7; k++) { const b = a + k * 0.07; q.fillRect(Math.round(e.x + Math.cos(b) * r), Math.round(fl + Math.sin(b) * r * 0.26), 1, 1); } } };
reSaAdd(['saOrbit'], null, (K, X) => {
  const { a, B } = X, D = K.dir, fx = X.u.x + D * 48, fy = a.target.y - 54, tx = a.target.x, ty = a.target.y; if (!B[3]) return;
  B.slice(0, 3).forEach((b, i) => K.hit(i, () => Fx.kind('reSaCut', { x: fx, y: fy, ang: i === 1 ? 46 : -50 + i * 8, len: 108 + i * 14, s: 7 + i, w: 7 + i, hold: 0.24, t0: b.L, life: 0.6, floor: true, reach: 36 })));
  K.hit(3, b => { Fx.kind('reSaCut', { x: fx + D * 30, y: fy + 4, ang: D < 0 ? -12 : 12, len: 190, s: 12, w: 11, hold: 0.34, t0: b.L, life: 0.75, floor: true, reach: 50 }); X.ply('reSaShut', b.L + 0.34); });
  K.once('ld', B[3].L + 0.6, () => { Fx.kind('reSaDent', { x: tx, y: ty + 1, R: 34, d: 5, t0: B[3].L + 0.6, life: 1.2, floor: true, seed: 6 }); Fx.kind('reSaFlat', { x: tx, y: ty + 2, R: 62, t0: B[3].L + 0.6, life: 1, floor: true }); });
});

// ---- Gravity Well: she throws it down and the floor sinks toward it like a sheet with a stone in it
saWellAt = a => { const L = a.blows.map(b => b.tgt).filter(Boolean), xs = L.map(u => u.x), ys = L.map(u => u.y); return { x: Math.round(xs.reduce((s, x) => s + x, 0) / Math.max(1, xs.length)), y: Math.round(ys.reduce((s, y) => s + y, 0) / Math.max(1, ys.length)) + 3 }; };
FX_KINDS.saSphereF = (q, e, u, dt, t) => { if (!e.well) reSaHole(q, e.x, e.y, e.r + 1, e.r, t, 2); };
// (the floor goes down round the hole in three broken steps, and what's loose slides after it)
const RESA_PIT = [[112, 5], [80, 7], [50, 8]];
FX_KINDS.reSaPit = (q, e, u, dt, t) => {
  const s = t - e.boom, k = easeOut(clamp(dt / 0.3, 0, 1)) * (s > 0 ? 1 - easeOut(clamp(s / 0.09, 0, 1)) : 1), beat = e.B.reduce((m, L) => Math.max(m, t >= L - 0.04 && t < L + 0.24 ? 1 - (t - L + 0.04) / 0.28 : 0), 0), T = RE_G(), C = lcScene(e); if (k <= 0 || !C) return; const g = C.g; let up = 0;
  if (!e.P) e.P = RESA_PIT.map(([R], n) => Array.from({ length: Math.round(R * 0.5) }, (_, i, a = i / Math.round(R * 0.5) * TAU) => { const m = 0.9 + 0.07 * Math.sin(a * 3 + n * 2) + 0.05 * Math.sin(a * 7 + n) + (hash2(i, n, 21) - 0.5) * 0.14; return [e.x + Math.cos(a) * R * m, e.y + Math.sin(a) * R * 0.3 * m]; }));
  RESA_PIT.forEach(([R, d0], n) => { const P = e.P[n], late = clamp(k * 1.5 - n * 0.22, 0, 1), d = Math.round(d0 * late * (1 + 0.35 * beat * (n + 1) / 3)); if (d < 1) return; const path = o => { g.beginPath(); P.forEach((p, i) => { if (i) g.lineTo(p[0], p[1] + o); else g.moveTo(p[0], p[1] + o); }); g.closePath(); };
    g.save(); g.setTransform(C.S, 0, 0, C.S, C.P, C.P); path(up); g.clip(); g.fillStyle = '#08070d'; g.fillRect(e.x - R * 1.2, e.y - R * 0.4 + up, R * 2.4, R * 0.8); path(up + d); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(C.pad, 0, (up + d) * C.S); g.globalAlpha = 0.2 + 0.16 * n; g.fillStyle = '#05050c'; g.fillRect(0, 0, C.W, C.H); g.restore();
    for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], m = Math.ceil(Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]))) || 1; for (let j = 0; j < m; j++) { const x = Math.round(lerp(A[0], B[0], j / m)), y = Math.round(lerp(A[1], B[1], j / m) + up); if (y < e.y + up) { fxPx(q, x, y - 1, T[4 - Math.min(1, n)]); for (let z = 0; z < d; z++) fxPx(q, x, y + z, z < 1 ? T[1] : z < d * 0.5 ? '#17141a' : '#0b0a10'); } else { fxPx(q, x, y, '#09080e'); if (hash2(x >> 2, i, n) < 0.5) fxPx(q, x, y + 1, T[2]); } } }
    up += d; });
  if (s < 0) reSaHole(q, e.x, e.y + up + 1, (30 + 8 * beat) * k, (9 + 3 * beat) * k, t, 5);
  if (s < 0) for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, 63), per = 0.7 + 0.7 * h(1), z = ((dt / per + h(2)) % 1) ** 1.6, a = h(3) * TAU + 0.8 * z, r = lerp(118 + 40 * h(4), 24, z), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r * 0.3 + up * clamp(1 - (r - 30) / 84, 0, 1); if (h(5) > k) continue; enRock(q, x, y, 1.6 + 2.2 * h(6), h(7) * 6 + dt * 5, T, 0, i + 3); }
};
reSaAdd(['saWell'], null, (K, X) => {
  const { a, B } = X, W = saWellAt(a), land = a.t0 + 1.65, crush = B.filter(b => b.def.saCrushIn), blast = B.filter(b => b.def.saBlast); if (!blast.length) return; const boom = blast[0].L - 0.06;
  K.once('pit', land, () => { Fx.kind('reSaPit', { x: W.x, y: W.y, R: 128, boom, B: crush.map(b => b.L), t0: land, life: boom - land + 0.6, floor: true }); Fx.kind('reSaDrain', { x: W.x, y: W.y + 6, R: 190, sq: 0.34, n: 64, k: t => clamp((t - land) / 0.3, 0, 1) * (t > boom - 0.05 ? 0 : 1), t0: land, life: boom - land, floor: true, seed: 6 }); });
  B.forEach((b, i) => { if (!b.tgt) return; const side = Math.sign(b.tgt.x - W.x) || (i % 2 ? 1 : -1), x = lerp(b.tgt.x, W.x, 0.45), bl = b.def.saBlast; K.hit(i, (h, X0, y, out, v) => { Fx.kind('reSaCut', { x, y: v.u.y - 24, ang: bl ? side * -24 : side * 58, len: bl ? 128 : 88, s: bl ? 9 : 6, w: bl ? 9 : 7, hold: bl ? 0.28 : 0.2, t0: b.L, life: 0.65, floor: true, reach: 38 }); }); });
  K.once('out', boom, () => { Fx.kind('reSaFlat', { x: W.x, y: W.y, R: 170, n: 120, t0: boom, life: 1.4, floor: true }); Fx.kind('reLoose', { x: W.x, y: W.y, w: 50, h: 54, n: 18, r: 3, T: RE_G().slice(1), t0: boom, life: 1.3, hang: 0.3 }); X.ply('reSaShut', boom); });
});

// ---- Delayed Hour: she cuts once, flickers round them with her blades up and goes home. Each of her that's left standing strikes when it's its turn
const RESA_WAIT = [[43, 0], [-43, -2], [31, -15], [-31, -15]], RESA_WP = [['n1G', 'n1', 'n1F'], ['f1G', 'f1', 'f1F'], ['n1G', 'n1', 'n1F'], ['crossUp', 'thr', 'throwF']];
SA_AFTER.saDelay = () => {};
const reSaWaits = a => a.reSaW || (a.reSaW = (() => { const o = [0, 1, 2], r = j => hash2(Math.round(a.t0 * 50), j, 19), x = o.splice(Math.floor(r(1) * 3), 1)[0], y = o.splice(Math.floor(r(2) * 2), 1)[0]; return [x, y, o[0], 3]; })());
const reSaSpot = (a, j, t0) => { const w = reSaWaits(a)[j], [dx, dy] = RESA_WAIT[w]; return { x: a.target.x + dx, y: a.target.y + dy, left: dx > 0, P: RESA_WP[j], at: t0 + 0.15 + 0.09 * j }; };
SA_PLACE.saDelay = (V, a, t, v, p) => { const b = a.blows[0]; if (!b) return; const j = Math.floor((t - b.L - 0.15) / 0.09); if (t < b.L + 0.15 || j < 0 || j > 3) return; const S = reSaSpot(a, j, b.L); v.x = S.x; v.y = S.y; Object.assign(p, SA_POSES[S.P[0]], { fl: S.left ? 1 : 0, adv: p.adv, bk: p.bk }); v.flip = S.left; };
reSaAdd(['saDelay'], null, (K, X) => {
  const { a, B, V } = X, b0 = B[0]; if (!B[4]) return; if (!a.reSaFrom) a.reSaFrom = B.map((b, i) => { if (!i) return null; const S = reSaSpot(a, i - 1, b0.L); return reSaTip(S.P[0], S.x, S.y, S.left, i === 2); });
  K.hit(0, (b, x, y, out, v) => reSaCutOn(v, b.L, -54, 96, { s: 6, w: 6, hold: 0.22 }));
  B.slice(1).forEach((b, i) => { const S = reSaSpot(a, i, b0.L), last = i === 3; K.once('wt' + i, S.at, () => { reSaGhost(V, { x: S.x, y: S.y, flip: S.left, to: { x: a.target.x, y: a.target.y }, P: [[S.at, S.P[0]], [b.L - 0.035, S.P[1], true], [b.L + 0.13, S.P[2]]], twitch: b.L - 0.32, end: b.L + (last ? 0.34 : 0.22) }); X.ply('saHang', S.at); });
    K.hit(i + 1, (h, x, y, out, v) => { reSaCutOn(v, b.L, last ? 86 : (S.left ? -1 : 1) * (i === 1 ? -36 : 50), last ? 200 : 108, { s: last ? 13 : 7, w: last ? 13 : 8, hold: last ? 0.42 : 0.22, dy: last ? -16 : 0, reach: last ? 60 : 40 }); if (last) { Fx.kind('reSaDent', { x: v.u.x, y: v.u.y + 1, R: 36, d: 6, t0: b.L, life: 1.5, floor: true, seed: 4 }); Fx.kind('reSaFlat', { x: v.u.x, y: v.u.y + 2, R: 74, t0: b.L, life: 1.1, floor: true }); X.ply('reSaShut', b.L + 0.42); } }); });
});

// ---- Pendulum: the heaviest thing she has. As tall as three of them, hung from beyond the sky, it goes past behind the row, and the place leans after it. The last time it stops
{ const tip0 = saPendTip; saPendTip = function (P, t) { const n = P.sw.length - 1, T = P.sw[n].t0 + SA_PEND_D / 2; if (t <= T) return tip0(P, t); const H = tip0(P, T), up = clamp((t - T - 0.75) / 0.6, 0, 1) ** 2; return { x: H.x + Math.round(Math.sin((t - T) * 46) * 2.4 * Math.exp(-(t - T) * 7)), y: H.y - up * 330 }; }; }
FX_KINDS.reSaPendF = (q, e, u, dt, t) => {
  const P = e.P, n = P.sw.length - 1, T = saPendTip(P, t), k0 = clamp(Math.floor((t - P.S0) / SA_PEND_D), 0, n), x = T.x, y = T.y + 32, vx = P.sw[k0].from > 0 ? -1 : 1, ang = clamp(Math.atan2(T.x - P.px, T.y - P.py), -0.5, 0.5), fl = P.sw[k0].u.y + 2, C = lcScene(e), c = Math.cos(ang), s = Math.sin(ang), H = 150;
  if (C && x > -60 && x < AW + 60) { const g = C.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const w = 6; for (let i = -12; i < 12; i++) { const X = Math.round(x) + i * w, d = Math.round(-Math.sign(i + 0.5) * 11 * Math.exp(-Math.abs(i + 0.5) / 4.4)), sx = Math.round(X * C.S + C.P), W = Math.round(w * C.S); g.drawImage(C.pad, sx, 0, W, C.H, sx + d * C.S, 0, W, C.H); } g.restore(); }
  // the dark it carries along on the floor
  q.fillStyle = '#04040a'; q.globalAlpha = 0.5; for (let j = -6; j <= 6; j++) { const w = 46 * Math.sqrt(1 - (j / 6.6) ** 2); q.fillRect(Math.round(x - w), Math.round(fl + j), Math.round(w * 2), 1); } q.globalAlpha = 1;
  const wid = d => (d < 26 ? 21 * Math.sqrt(d / 26) : d < 62 ? 21 + 3 * Math.sin((d - 26) / 36 * Math.PI) : lerp(21, 5, smooth((d - 62) / (H - 62)))), sg = vx < 0 ? -1 : 1;
  for (let j = Math.floor(y + 4); j > y - H - 12; j--) { const d = (y - j) / c; if (d < 0 || d > H) continue; const w = wid(d), mx = x - s * d; for (let i = -Math.ceil(w); i <= w; i++) { const X = Math.round(mx + i), n = i * sg, lead = w - n, back = w + n; fxPx(q, X, j, lead < 1.6 ? '#f4f4fc' : lead < 2.8 ? '#8f8fa4' : back < 1.4 ? '#33265a' : n > 1 && lead > 5 && n < 3 ? '#1c1a2a' : hash2(X - Math.round(mx), Math.round(d), 31) < 0.008 ? '#6a6a84' : n > 2 ? '#0c0b14' : '#030307'); } }
  // what it hangs on
  for (let d = H - 2; d < H + 420; d++) { const X = x - s * d, Y = y - c * d; if (Y < -14) break; const k = Math.floor(d / 6) % 2, w = k ? 1 : 3; for (let i = -w; i <= w; i++) if (k || Math.abs(i) > 1) fxPx(q, Math.round(X + i), Math.round(Y), i === -w ? '#a8a8bc' : '#0b0b12'); }
};
SA_AFTER.saPend = (V, a, t, v) => { const P = saPendAt(a); if (P && t >= P.S0 && t < P.end + 0.85) saCue(a, t, b => ({ x: b.tgt.x, y: b.tgt.y - 24 }), 0.5); };
reSaAdd(['saPend'], null, (K, X) => {
  const P = saPendAt(X.a); if (!P) return; K.once('pend', P.S0 - 0.05, () => Fx.kind('reSaPendF', { P, x: P.px, y: FIGHT_Y, t0: P.S0, life: P.end + 0.9 - P.S0, floor: true })); X.B.forEach((b, i) => { if (!b.tgt || !P.sw[i]) return; const s = -P.sw[i].from, last = i === X.B.length - 1; K.once('wind' + i, b.L - 0.12, () => Fx.kind('reSaFlat', { x: b.tgt.x - s * 40, y: b.tgt.y + 2, R: 74, dir: s, n: 46, t0: b.L - 0.12, life: 0.9, floor: true, seed: i + 3 })); K.hit(i, () => { Fx.kind('rePebbles', { B: [b.L], x: b.tgt.x, y: b.tgt.y + 4, w: 120, h: 22, n: 16, amp: last ? 11 : 7, t0: b.L, life: 1 }); if (last) { Fx.kind('reSaDent', { x: b.tgt.x, y: b.tgt.y + 1, R: 52, d: 7, t0: b.L, life: 1.7, floor: true, seed: 21 }); Fx.kind('reSaFlat', { x: b.tgt.x, y: b.tgt.y + 2, R: 100, n: 80, t0: b.L, life: 1.2, floor: true }); K.jolt('stop', b.L, 6, { down: true, len: 0.35 }); } }); });
});

// ---- World's Seam: the world is gone and there's only the dark. Every stroke of the great blade cuts it open again: the place they were in shows through, one slot after another, until it all slams shut
const RESA_CLEFT = d => { const S = SA_SWINGS[d]; return S.drop ? [87, 250, 15] : S.thrust ? [3, 210, 8] : [Math.atan2(-S.H[1], -S.H[0]) / D2R + 90, 156, 8]; };
reSaAdd(['saSeam'], null, (K, X) => {
  const W = X.a.saSeam; if (!W) return;
  X.B.forEach((b, i) => { const d = b.def.saCleave; K.hit(i, (h, x, y, out, v) => { if (d != null) { let [ang, len, w] = RESA_CLEFT(d); while (ang > 90) ang -= 180; const drop = SA_SWINGS[d].drop; reSaCutOn(v, b.L, ang, len, { w, s: 0, hold: Math.max(0.3, W.slam + 0.05 - b.L), rest: drop ? 0.7 : 0.42, dy: drop ? -30 : 0 }); X.ply('reSaPart', b.L); if (drop) K.jolt('dr', b.L, 7, { down: true, len: 0.4 }); } else if (b.def.saStitch) reSaCutOn(v, b.L, -36 + (i % 3) * 34, 58, { w: 4, s: 0, hold: 0.3 }); }); });
});
// (the great blade leaves no white fan, no beam from the sky and no speed lines: where it has gone the dark is torn, with one bright border where the edge went)
FX_KINDS.saSwordF = (q, e, u, dt, t) => {
  const D = D2R, c = Math.cos(e.ang * D), s = Math.sin(e.ang * D);
  if (e.beam != null && e.a > 0) { const w = 26 - 10 * e.beam; for (let y = -10; y < e.by + 32; y++) { const z = clamp(y / (e.by + 32), 0, 1); if ((y + Math.floor(t * 90)) % 7 < 2 + 3 * e.beam) { fxPx(q, Math.round(e.bx - w * (1.3 - 0.3 * z)), y, '#7c7c94'); fxPx(q, Math.round(e.bx + w * (1.3 - 0.3 * z)), y, '#4a4660'); } } for (let i = 0; i < 12; i++) { const h = j => hash2(i, j, 81), y = ((h(1) * 340 + t * (260 + 200 * h(2))) % 340) - 10, x = Math.round(e.bx + (h(3) * 2 - 1) * w); if (y > e.by + 20) continue; q.fillStyle = h(4) < 0.4 ? '#8a8aa2' : '#3c3a50'; q.fillRect(x, Math.round(y), 1, 6 + Math.round(12 * h(5) * e.beam)); } }
  if (e.swing && e.ang0 != null && e.len > 2) { const a0 = e.ang0 * D, a1 = e.ang * D, L = e.len + 5, n = Math.max(6, Math.round(Math.abs(a1 - a0) * L)); for (let i = 0; i <= n; i++) { const f = i / n, a = lerp(a0, a1, f), C = Math.cos(a), S = Math.sin(a), r0 = lerp(L - 2, L * 0.42, f ** 0.8); for (let d = r0; d <= L; d += 0.8) { const z = (d - r0) / Math.max(1, L - r0); if (z < 0.92 && hash2(Math.round(d) >> 1, i >> 2, 12) > 0.25 + f) continue; fxPx(q, Math.round(e.x + C * d), Math.round(e.y + S * d), d > L - 1.6 ? (f > 0.72 ? '#ffffff' : f > 0.4 ? '#8c8ca4' : '#3f3c52') : d > L - 3.4 && f > 0.6 ? '#6c6a84' : z > 0.55 ? '#23212f' : '#0c0b13'); } } }
  if (e.stab) for (let i = 0; i < 5; i++) { const off = (i - 2) * 6, L = (70 - 12 * Math.abs(i - 2)) * e.stab; for (let d = 0; d < L; d++) if (hash2(d >> 2, i, 4) > d / L * 0.8) fxPx(q, Math.round(e.x - c * (d + 30) - s * off), Math.round(e.y - s * (d + 30) + c * off), i === 2 ? '#c4c4d6' : '#4a4760'); }
  if (e.len < 2 || e.a <= 0) return;
  // the blade: the same broken slab, in dark steel. One side in the light, one in the shade, and only its edge white
  const L = e.len, x = e.x, y = e.y, px = (d, n, k) => { q.fillStyle = k; q.fillRect(Math.round(x + c * d - s * n), Math.round(y + s * d + c * n), 1, 1); }; q.globalAlpha = saQ(e.a);
  for (let d = -30; d < 3; d += 0.6) { const w = d < -26 ? 4 : d < -2 ? 2 : 19; for (let n = -w; n <= w; n += 0.6) px(d, n, Math.abs(n) > w - 1 || d < -29 || d > 2 ? '#0a0a10' : d < -26 ? '#8a8a9c' : d < -2 ? (Math.floor(-d / 3) % 2 ? '#24242e' : '#41414e') : Math.abs(n) < 3 ? '#d8d8e6' : n < 0 ? '#2b2b37' : '#3f3f4d'); }
  for (let d = 3; d <= L; d += 0.6) { const f = d / L, chip = hash2(Math.floor(d / 7), 3, 972) < 0.3 ? 2.5 * Math.sin(((d % 7) / 7) * Math.PI) : 0, wE = f > 0.93 ? 14 - (f - 0.93) / 0.07 * 9 : 14, wB = 14 - chip, cr = Math.sin(d * 0.11) * 6 + Math.sin(d * 0.37) * 2; for (let n = -wB; n <= wE; n += 0.6) { if (f > 0.975 && n > -5 && n < 1) continue;
    px(d, n, f > 0.985 || n < -wB + 1.2 ? '#0a0a10' : n > wE - 1.7 ? '#ffffff' : n > wE - 3.2 ? '#9a9ab0' : Math.abs(n - cr) < 0.6 ? '#08080c' : Math.abs(n - cr - 1) < 0.5 ? '#5e5e72' : n > 3 ? (hash2(Math.floor(d / 5), Math.floor(n / 3), 8) < 0.3 ? '#565667' : '#4a4a5a') : n > -5 ? '#34343f' : (hash2(Math.floor(d / 6), Math.floor(n / 3), 9) < 0.3 ? '#2a2a35' : '#22222b')); } }
  q.globalAlpha = 1;
};

// (from the moment it's in them the great blade stands behind the one it hit)
{ const after0 = SA_AFTER.saSeam; SA_AFTER.saSeam = function (V, a, t, v, p) {
  const b = a.blows.find(b => b.def.saCleave != null && b.tgt && t >= b.L && t < b.L + (SA_SWINGS[b.def.saCleave].drop ? 1.1 : 0.3)); if (!b) return after0.apply(this, arguments); const K0 = Fx.kind; Fx.kind = function (k, e) { return K0.call(Fx, k, k === 'saSwordF' ? Object.assign({ hitBehind: b.tgt }, e) : e); }; try { after0.apply(this, arguments); } finally { Fx.kind = K0; }
}; }

// ---- The Other Side: she cuts them three times after the world has gone; each cut is a long look at the one they were in
reSaAdd(['saWorld'], null, (K, X) => { const n = X.B.length, e = X.B[n - 1]; X.B.forEach((b, i) => K.hit(i, (h, x, y, out, v) => { reSaCutOn(v, b.L, [-58, 8, 42][i % 3], [176, 230, 200][i % 3], { w: 7 + i * 2, s: 0, hold: Math.max(0.3, e.L + 0.5 - b.L), rest: 0.75 }); X.ply('reSaPart', b.L); if (i === n - 1) X.ply('reSaShut', e.L + 0.5); })); });

// ---- Event Horizon (she hardly uses it any more): the burst of light at the end is a slot straight through all of it
reSaAdd(['saHorizon'], null, (K, X) => { X.B.forEach((b, i) => K.hit(i, (h, x, y, out, v) => reSaCutOn(v, b.L, -60 + (i * 47) % 120, i > 7 ? 150 : 76, { s: i > 7 ? 10 : 5, w: i > 7 ? 11 : 6, hold: i > 7 ? 0.4 : 0.2 }))); });

// ---------------------------------------------------------------- between her moves
// fewer tongues at rest, so you see her; and what shears through them every second is a straight cut, not a curve
SA_VOID.rate = 30;
{ const cut0 = saCut; saCut = (v, c) => Object.assign(cut0(v, c), { bow: 0.01 }); }
// hit: she's thrown open, and where she stood a gray one of her still stands for a moment; one of her orbs is knocked out of its ring and comes back
Object.assign(SA_POSES, {
  reSaHit: Object.assign({}, CAST_BASE, SA_POSES.hurt, { lean: -9, tip: -22, drop: 5, ff: 13, fb: -6, rEx: 9, rEy: -25, rHx: 15, rHy: -31, wa: -50, lEx: -9, lEy: -22, lHx: -15, lHy: -17, wb: 158 }),
  reSaSway: Object.assign({}, CAST_BASE, SA_POSES.hurt, { lean: 8, tip: 16, drop: 7, ff: 11, fb: -11, rEx: 5, rEy: -17, rHx: 11, rHy: -11, wa: 62, lEx: -3, lEy: -18, lHx: -9, lHy: -12, wb: 128 }),
});
reHurt('sable', SA_POSES, 'reSaHit', 'reSaSway', REHK.concat(['rEx', 'rEy', 'wa', 'lEx', 'lEy', 'wb']), { hold: 0.14, out: 0.4 });
{ const A = ART.sableGC, hf = A.hitFx, st = A.state;
  A.hitFx = function (v, t, dir, k, c) { hf.call(this, v, t, dir, k, c); if (v.st && v.st.c && !v.u.down && !(v.reSaLeft && t - v.reSaLeft < 0.25)) { v.reSaLeft = t; const S = reSaShot(v.st); if (S) reSaGhost(View, { x: v.x, y: v.y + (v.lift || 0), flip: v.flip, near: -1, sh: false, P: [[t, S]], end: t + 0.2, out: 0.22 }); } };
  A.state = function (v, p, t, a) { st.call(this, v, p, t, a); const h = v.reHit, q = h ? t - h.t : 9, Z = v.saVoid; if (!Z || Z.orbs || q < 0 || q > 0.85 || v.u.down) return; const n = Math.floor(h.t * 7) % SA_VOID.orbs, m = Math.sin(Math.min(1, q / 0.85) ** 0.55 * Math.PI), D = v.flip ? 1 : -1; Z.orbs = Array.from({ length: SA_VOID.orbs }, (_, i) => { const P = saRingPos(Z.back, i, t); return i === n ? { x: P.x + D * -30 * m, y: P.y - 12 * m } : P; }); }; }

// her entrance: no rings. The place itself runs to one point over the floor, opens in a slot her height, and shuts behind her
FX_KINDS.saArrWell = (q, e, u, dt, t) => FX_KINDS.reSaDrain(q, Object.assign(e, { R: 120, sq: 0.5, n: 46, seed: 5 }), u, dt, t);
FX_KINDS.saArrSeam = (q, e, u, dt, t) => { if (e.done) return; e.done = 1; Fx.kind('reSaCut', { x: e.x, y: e.y - 26, ang: 89, len: 104, s: 9, w: 13, hold: 0.24, t0: e.t0, life: 0.65, floor: true, reach: 40 }); };
FX_KINDS.saArrImplode = (q, e, u, dt) => { const T = RE_G(); for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, 703), k = clamp((dt - 0.12 * h(3)) / 0.26, 0, 1); if (k <= 0 || k >= 1) continue; const a = h(2) * TAU, d = (44 + 60 * h(1)) * (1 - k * k), x = e.x + Math.cos(a) * d, y = e.y - 18 + Math.sin(a) * d * 0.45; if (i % 3) { q.fillStyle = T[3]; const z = h(4) > 0.5 ? 2 : 1; q.fillRect(Math.round(x), Math.round(y), z, z); q.fillStyle = T[1]; for (let j = 1; j < 7; j++) q.fillRect(Math.round(x + Math.cos(a) * j * 1.6), Math.round(y + Math.sin(a) * j * 0.8), 1, 1); } else enRock(q, x, y, 2 + 2 * h(5), h(6) * 6 + dt * 9, T, 0, i + 2); } };
// her fall: the last cut goes through her and through the place behind her, and what's left of her goes into it
FX_KINDS.saShear = (q, e, u, dt, t) => { if (e.done) return; e.done = 1; Fx.kind('reSaCut', { x: e.x, y: e.y - 2, ang: e.ang, len: 230, s: 13, w: 13, hold: 0.7, t0: e.t0, life: 1.15, floor: true, reach: 60 }); };
for (const L of [ARRIVE.sable, FALL.sable]) L.cues = L.cues.map(([at, fn]) => [at, function (V, v, t) { const K0 = Fx.kind; Fx.kind = (k, e) => (k === 'saFlare' ? { t0: t } : k === 'saCrack' ? K0.call(Fx, 'reSaDent', { x: e.x, y: e.y, R: 13, d: 3, t0: e.t0, life: 1.8, floor: true, seed: e.seed % 9 }) : K0.call(Fx, k, e)); try { return fn.apply(this, arguments); } finally { Fx.kind = K0; } }]);

for (const id of KITS.sable.moves.concat('saHorizon', 'saWorld')) FOE_SHAPES[id] = () => {};
