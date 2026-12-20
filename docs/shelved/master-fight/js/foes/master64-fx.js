'use strict';
// THE MASTER, plan 64: his effects, sounds, words and paths (the fight: master64-moves.js; his body and poses: master.js).
// Every effect is a function of time and hashed noise (hash2), never Math.random, and fades in steps. Each stance has its own:
//   Low   pale wood-grain smears off the sword and dust off the boards;
//   Hip   a glint up the wood before every cut, and thin white cut lines that hang a moment and then open;
//   High  the ash-pale flame on the wood (masterFlame), and fire that runs back along each cut (skBlaze, one body).
// The flashes (First Cut, Long Draw, One Lesson): his young self, steel sword and black hair, makes the move a few frames
// ahead of him and a step in front, while the yard dims.

// (tool pages only) &m64st=hip|high: he starts the fight in that stance, to film its moves
if (typeof location !== 'undefined' && /\/tools\//.test(location.pathname)) { const st = new URLSearchParams(location.search).get('m64st'); if (st === 'young' || st === 'scene') M64.startY = st; else if (st) M64.start = st; }          // (plan 65: young, the young him from the start; scene, his scene first)
const M64C = {
  wood: ['#fff6e0', '#ecd4a4', '#c4a070', '#8a6440'], white: ['#ffffff', '#f2f0ff', '#c4c2dc', '#7a7896'],
  dust: ['#b0a290', '#82766a', '#564c44'], chip: ['#e8c890', '#a87c50', '#5e4228'], gold: ['#fffbe8', '#ffe08a', '#ffb83a', '#c8701a'],
  spark: ['#ffffff', '#fff0c8', '#ffc870'], ash: ['#ffffff', '#e6e4ee', '#a8a4b8', '#5e5a6c'],
};
const M64_EDGE = '#1c1428';          // the dark under his trails
const m64Px = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
const m64Stp = (k, n = 4) => Math.ceil(clamp(k, 0, 1) * n) / n;          // a fade in steps
// which way he faces on the stage (-1 left) from the view's flip. Drawn unflipped he faces right (sprDraw mirrors him to
// face the party); until 2026-12-18 every effect here had this the other way round, so they all came off the wrong side of him
const m64Dir = flip => (flip ? -1 : 1);
// where his sword is on the stage, for the pose p drawn at (x, y), facing d (-1 left)
function m64Blade(p, x, y, d) { const s = masterSwordAt(p); return { hx: x + d * s.hx, hy: y + s.hy, tx: x + d * s.tx, ty: y + s.ty }; }
// his pose and place at fight time s in action a (what the view would draw then)
function m64PoseAt(V, a, s) {
  const v = V.of(a.actor); if (!v) return null;
  const K = actionKeys(a), p = poseAt(K, v.art.poses, v.art.rest, V.dispTime(a, s)), st = V.strikeAt(a);
  // (as view.js places him: the strike spot, the pass through (bk), the hips; or his own path)
  let x = Math.round(lerp(a.actor.x, st.x, p.adv || 0) + V.pastOf(a, p) + V.hipsOf(v, p)), y = Math.round(lerp(a.actor.y, st.y, p.adv || 0)), flip = (p.fl || 0) > 0.5;
  const o = m64Path(V, v, s, true); if (o) { x = o.x + V.hipsAlong(v, p, o); y = o.y; if (o.flip != null) flip = o.flip; }
  return { p, x, y, d: m64Dir(flip) };
}
// the blade's samples from fight time s0 to s1 (every 1/60 s), as the view will draw them
function m64Swept(V, a, s0, s1) { const B = []; for (let s = s0; s <= s1 + 1e-6; s += 1 / 60) { const Y = m64PoseAt(V, a, s); if (Y) B.push(m64Blade(Y.p, Y.x, Y.y, Y.d)); } return B; }
// a point k of the way out along the blade B (0 the hand, 1 the point)
const m64On = (B, k = 0.8) => ({ x: Math.round(lerp(B.hx, B.tx, k)), y: Math.round(lerp(B.hy, B.ty, k)) });
// the line a cut leaves: where the outer part of the blade went from s0 to s1, stretched a little past both ends
function m64CutLine(V, a, s0, s1, k = 0.8, ext = 4) {
  const B = m64Swept(V, a, s0, s1); if (B.length < 2) return null;
  const A = m64On(B[0], k), Z = m64On(B[B.length - 1], k), L = Math.max(1, Math.hypot(Z.x - A.x, Z.y - A.y)), ux = (Z.x - A.x) / L, uy = (Z.y - A.y) / L;
  return { x0: A.x - ux * ext, y0: A.y - uy * ext, x1: Z.x + ux * ext, y1: Z.y + uy * ext, mid: m64On(B[Math.floor(B.length / 2)], k), B };
}

// ---------------------------------------------------------------- effects
// a smear of pale wood grain where the outer half of the sword went: samples of the blade, the oldest eaten away first
FX_KINDS.m64Smear = (q, e, u) => {
  const S = e.pts, n = S.length; if (n < 2) return;
  const cut = Math.floor(n * m64Stp(u * 1.25 - 0.1, 6));
  // a dark edge under it first, so it reads on the lit boards (white on the near-white yard was lost)
  for (let i = Math.max(1, cut); i < n; i++) for (const k of [0.43, 1.03]) {
    const A = S[i - 1], B = S[i], x0 = lerp(A.hx, A.tx, k), y0 = lerp(A.hy, A.ty, k), x1 = lerp(B.hx, B.tx, k), y1 = lerp(B.hy, B.ty, k), L = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let j = 0; j <= L; j++) m64Px(q, lerp(x0, x1, j / L), lerp(y0, y1, j / L), M64_EDGE);
  }
  for (let i = Math.max(1, cut); i < n; i++) {
    const A = S[i - 1], B = S[i], age = (n - i) / n;
    for (let k = 0.45; k <= 1.001; k += 0.05) {
      const x0 = lerp(A.hx, A.tx, k), y0 = lerp(A.hy, A.ty, k), x1 = lerp(B.hx, B.tx, k), y1 = lerp(B.hy, B.ty, k), L = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      const grain = hash2(Math.round(k * 20), e.seed, 5) < 0.3 ? 2 : hash2(Math.round(k * 20), e.seed, 6) < 0.5 ? 1 : 0;
      const T = e.tones || M64C.wood, c = T[Math.min(T.length - 1, grain + (k > 0.92 ? 0 : 1) + (age > 0.6 ? 1 : 0))];
      for (let j = 0; j <= L; j++) m64Px(q, lerp(x0, x1, j / L), lerp(y0, y1, j / L), c);
    }
  }
};
// a thin white line that hangs in the air where the cut went, then opens: it parts into two edges and flakes off. e.open: the
// moment it opens (fight time); before it, it hangs, a faint halo round it
FX_KINDS.m64Line = (q, e, u, dt, t) => {
  const L = Math.max(1, Math.ceil(Math.hypot(e.x1 - e.x0, e.y1 - e.y0))), o = t - e.open, T = e.tones || M64C.white;
  const grow = clamp(dt / (e.draw || 0.06), 0, 1);
  if (o < 0) {
    for (let j = 0; j <= L * grow; j++) { const k = j / L, w = Math.sin(Math.PI * k); if (w > 0.2) { m64Px(q, lerp(e.x0, e.x1, k), lerp(e.y0, e.y1, k) - 1, M64_EDGE); m64Px(q, lerp(e.x0, e.x1, k), lerp(e.y0, e.y1, k) + 2, M64_EDGE); } }
    for (let j = 0; j <= L * grow; j++) {
      const k = j / L, x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k), w = Math.sin(Math.PI * k);
      if (w > 0.15 && hash2(j, Math.floor(t * 15), e.seed) < 0.18) continue;          // (it shivers)
      m64Px(q, x, y, w > 0.6 ? T[0] : T[1]); if (w > 0.4) m64Px(q, x, y + 1, T[2]);
    }
    return;
  }
  const f = clamp(o / (e.life - (e.open - e.t0)), 0, 1), gap = Math.min(3, 1 + o * 14), fade = m64Stp(1 - f, 4);
  if (fade <= 0) return;
  q.globalAlpha = fade;
  for (let j = 0; j <= L; j++) {
    const k = j / L, x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k), w = Math.sin(Math.PI * k);
    if (hash2(j, e.seed, 3) < f * 0.9) continue;
    m64Px(q, x, y - gap * w, T[1]); m64Px(q, x, y + gap * w, T[2]);
    if (o < 0.08 && w > 0.5) m64Px(q, x, y, T[0]);
  }
  for (let i = 0; i < 10; i++) {          // flakes off the edges
    const k = hash2(i, e.seed, 7), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k), s = (hash2(i, e.seed, 8) - 0.5) * 2;
    m64Px(q, x + s * o * 30, y + (hash2(i, e.seed, 9) - 0.7) * o * 40 + o * o * 90, T[i % 2 ? 1 : 3]);
  }
  q.globalAlpha = 1;
};
// a glint running up the wood from his hand to the point, then a small star off the point
FX_KINDS.m64Glint = (q, e, u) => {
  const v = View.of(e.who); if (!v || !v.p) return;
  const B = m64Blade(v.p, v.x, v.y + v.lift, m64Dir(v.flip)), k = Math.min(1, u * 1.35);
  for (let j = -3; j <= 1; j++) {
    const kk = clamp(k + j * 0.05, 0, 1), x = lerp(B.hx, B.tx, kk), y = lerp(B.hy, B.ty, kk);
    m64Px(q, x, y, j === 0 ? '#ffffff' : j > -2 ? '#fff4d8' : '#e8d4b0');
  }
  if (u > 0.72) { const s = Math.round(4 * (1 - (u - 0.72) / 0.28)); for (let i = -s; i <= s; i++) { m64Px(q, B.tx + i, B.ty, i ? '#fff4d8' : '#ffffff'); m64Px(q, B.tx, B.ty + i, i ? '#fff4d8' : '#ffffff'); } }
};
// the clash cue: a ring closing on the lock, meeting it at the moment to press (e.L). Dotted pixels, cream, flaring as it meets
FX_KINDS.m64Ring = (q, e, u, dt, t) => {
  const left = e.L - t, R = 3 + 34 * Math.max(0, left) / (e.L - e.t0);
  if (left < -0.12) return;
  const n = Math.ceil(R * 5), c = left < 0.035 ? '#ffffff' : '#ffe8b8';
  for (let i = 0; i < n; i++) { const a = i / n * TAU; if ((i & 1) && left > 0.1) continue; m64Px(q, e.x + Math.cos(a) * R, e.y + Math.sin(a) * R * 0.86, c); }
  if (left < 0.05) for (let i = -5; i <= 5; i++) { m64Px(q, e.x + i, e.y, '#ffffff'); m64Px(q, e.x, e.y + i, '#ffffff'); }
};
// fire running along a cut: one body of heat (skBlaze), revealed from one end to the other, then burning down
FX_KINDS.m64Fire = (q, e, u, dt, t) => {
  const ax = e.x0, ay = e.y0, dx = e.x1 - ax, dy = e.y1 - ay, L2 = dx * dx + dy * dy || 1, run = clamp(dt / (e.run || 0.12), 0, 1), heat = 1 - m64Stp(Math.max(0, u - 0.35) / 0.65, 5);
  if (heat <= 0) return;
  const len = e.len || 18, x0 = Math.floor(Math.min(ax, e.x1)) - 8, y0 = Math.floor(Math.min(ay, e.y1)) - len - 12, x1 = Math.ceil(Math.max(ax, e.x1)) + 8, y1 = Math.ceil(Math.max(ay, e.y1)) + 4;
  skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, y) => {
    const k = ((x - ax) * dx + (y - ay) * dy) / L2; if (k < 0 || k > 1 || k > run) return 0;
    const d = Math.hypot(x - ax - dx * k, y - ay - dy * k); return d < (e.w || 2.4) ? heat : 0;
  }, { len: len * (0.5 + 0.5 * heat), wind: e.wind || 0.05, seed: e.seed, t, pal: e.gold ? MASTER_GOLD : MASTER_ASH, wisp: 0.5, minCool: 0.05 });
};
// chips of wood and dust off the boards, thrown and falling
FX_KINDS.m64Chips = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const a = (hash2(i, e.seed, 1) - 0.5) * 2.6 + (e.ang || -1.57), sp = 40 + hash2(i, e.seed, 2) * (e.speed || 90), x = e.x + Math.cos(a) * sp * dt, y = e.y + Math.sin(a) * sp * dt + 160 * dt * dt;
    if (y > e.floor) continue;
    const T = e.tones || M64C.chip; m64Px(q, x, y, T[Math.min(T.length - 1, Math.floor(u * T.length + hash2(i, e.seed, 3)))], hash2(i, e.seed, 4) < 0.3 ? 2 : 1, 1);
  }
};
// the yard under him pressed flat: a few dark cracks across the boards from his feet (stepped out)
FX_KINDS.m64Crack = (q, e, u) => {
  const f = m64Stp(1 - u, 3); if (f <= 0) return; q.globalAlpha = f;
  for (let k = 0; k < e.n; k++) { let x = e.x, y = e.y; const d = k % 2 ? 1 : -1; for (let j = 0; j < e.len; j++) { x += d; if (hash2(j, k, e.seed) < 0.3) y += hash2(j, k, e.seed + 1) < 0.5 ? 1 : -1; m64Px(q, x, y, j < 3 ? '#1a1418' : '#2a2228'); } }
  q.globalAlpha = 1;
};
FX_FLOOR.add('m64Crack');
// a bench fighter stepping in for One Lesson: their own body, from the side of the stage to their spot and back out after
FX_KINDS.m64Bench = (q, e, u, dt, t) => {
  const A = ART[artOf(e.kind)]; if (!A || !A.poses) return;
  const s = t - e.t0, inT = 0.45, at = e.cut - e.t0, outT = e.life - 0.5;
  const k = s < inT ? smooth(s / inT) : s > outT ? 1 - smooth((s - outT) / 0.5) : 1, x = lerp(e.fx, e.x, k);
  const g = e.grade(), ok = g === 'clean' || g === 'good', P = A.poses;
  let p = P.idle || P[A.rest] || Object.values(P)[0];
  if (s > at - 0.08 && s < at + 0.4) p = (ok ? P.braced || P.guard : P.hurt) || p;
  const st = e.st || (e.st = {}); A.draw(Object.assign({}, p), st, {});
  sprDraw(q, st, Math.round(x + (s > at && s < at + 0.3 && !ok ? -4 * (1 - (s - at) / 0.3) : 0)), e.y, { flip: false, alpha: m64Stp(k, 4) });
};
// the guard knocked wide: a burst of white and wood off the sword, and the word
FX_KINDS.m64Snap = (q, e, u) => {
  const r = 3 + 16 * Math.sqrt(u), f = m64Stp(1 - u, 4);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + hash2(i, e.seed, 1) * 0.3, L = r * (0.6 + 0.6 * hash2(i, e.seed, 2)); for (let j = Math.floor(L * 0.45); j < L; j++) if (f > 0) m64Px(q, e.x + Math.cos(a) * j, e.y + Math.sin(a) * j * 0.8, j > L * 0.8 ? M64C.wood[2] : f > 0.5 ? '#ffffff' : M64C.wood[0]); }
};

// ---------------------------------------------------------------- his body: the flame, the young him, the hit turned aside
ART.master.ghosts = true; ART.master.ghostTint = '#1c1428';
// the stance he's in, from his own memory (for the fx; the fight keeps it in u.mem)
const m64Stance = u => (u && u.mem && u.mem.m64 ? u.mem.stance : null);
// is a flash on (and how strongly): the moves that end a stance, while the cut is made; One Lesson the whole way
function m64FlashK(a, t) {
  if (!a || !a.move.flash || a.actor.kind !== 'master') return 0;
  const m = a.move, T0 = a.t0;
  if (m.lesson) { const end = (a.m64CutT ? Math.max(...a.m64CutT) : T0 + 8) + 0.7; return t < T0 + 0.6 ? smooth((t - T0) / 0.6) : t > end ? 1 - smooth((t - end) / 0.5) : 1; }
  const at = T0 + (m.cutAt || m.drawAt || 2.4), s = t - at;
  return s < -0.9 ? 0 : s < -0.6 ? smooth((s + 0.9) / 0.3) : s < 0.7 ? 1 : s < 1.1 ? 1 - smooth((s - 0.7) / 0.4) : 0;
}
// the flame: in High (and while Kindling, taller); gold in One Lesson. Drawn behind him
ART.master.drawBack = function (q, v, t) {
  m64Young(q, v, t);
  const u = v.u, F = View.F; if (!v.p || u.down && !u.yielded) return;
  const a = F && F.act && F.act.actor === u ? F.act : null, st = m64Stance(u);
  const lesson = a && a.move.lesson, high = st === 'high' || lesson;
  if (!high || (u.broken && !lesson)) return;
  if (u.yielded && !lesson) return;
  const kin = (u.mem.kindle && !u.mem.kindle.out) || (a && a.move.kindle), gold = lesson && t > a.t0 + 1.0;
  masterFlame(q, v.x, v.y + v.lift, v.p, { d: m64Dir(v.flip), t, seed: 3, len: kin ? 30 + Math.min(10, (t - (a ? a.t0 : 0)) * 6) : gold ? 28 : 22, gold });
};
// the young him over the old one, in the flashes: the same move a few frames ahead, a step in front, steel and black hair
const M64DBG = typeof location !== 'undefined' && /m64dbg=1/.test(location.search);
// (tool pages, &m64dbg=1) his blade as drawn (red) and as the effects work it out (cyan), to check they agree
function m64Dbg(q, v, t) {
  const F = View.F, a = F && F.act && F.act.actor === v.u ? F.act : null, line = (B, c) => { const L = Math.ceil(Math.hypot(B.tx - B.hx, B.ty - B.hy)); for (let j = 0; j <= L; j++) m64Px(q, lerp(B.hx, B.tx, j / L) - 0.5, lerp(B.hy, B.ty, j / L) - 0.5, c, 2, 2); };
  if (v.p) line(m64Blade(v.p, v.x, v.y + v.lift, m64Dir(v.flip)), '#ff2040');
  if (a) { const Y = m64PoseAt(View, a, t); if (Y) { const P = m64Blade(Y.p, Y.x, Y.y, Y.d); line(P, '#20e0ff');
    if (v.p) { const R = m64Blade(v.p, v.x, v.y + v.lift, m64Dir(v.flip)); if (Math.hypot(R.tx - P.tx, R.ty - P.ty) > 3) { q.fillStyle = '#ff00ff'; q.fillRect(v.x - 30, v.y - 70, 8, 8); } } } }          // (magenta: they differ)
}
ART.master.drawOver = function (q, v, t) { if (M64DBG) m64Dbg(q, v, t); };
// the young him, drawn behind the old one: a step back from him, the same move a few frames ahead. (He stood a step in front
// until 2026-12-18, which put him on top of whoever was being cut: three bodies in one place, none of them readable.)
function m64Young(q, v, t) {
  const F = View.F, a = F && F.act && F.act.actor === v.u ? F.act : null, k = m64FlashK(a, t); if (k <= 0) return;
  const lead = 0.1, Y = m64PoseAt(View, a, t + lead); if (!Y) return;
  const p = Object.assign({}, Y.p, { yg: 3, sw: 2 }), st = m64Young.st || (m64Young.st = {});
  ART.master.draw(p, st, {});
  const x = Y.x - 20 * Y.d, y = Y.y + v.lift - 2;
  if (a.move.lesson && t > a.t0 + 1.0) masterFlame(q, x, y, p, { d: Y.d, t, seed: 5, len: 26, gold: true });
  q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.35 * k;
  const gl = q.createRadialGradient(x, y - 24, 2, x, y - 24, 40); gl.addColorStop(0, 'rgba(255,226,170,0.9)'); gl.addColorStop(1, 'rgba(255,210,150,0)'); q.fillStyle = gl; q.fillRect(x - 44, y - 68, 88, 88); q.restore();
  sprDraw(q, st, x, y, { flip: Y.d < 0, alpha: m64Stp(k, 4), rimL: 0.6, rimR: 0.25 });
  ART.master.draw(v.p, {}, {});          // (back to his own age for the next drawing of him: the body keeps one head at a time)
}
// hit while his Guard stands: no flinch, the flat of the sword across in front of him; broken, the old hurt
{
  const hurt0 = ART.master.hurt, T = MASTER_POSES.m64Turn;
  ART.master.hurt = function (h, p) {
    const u = m64Of(View.F); if (!u || !u.mem || !u.mem.m64 || u.broken || u.mem.young) return hurt0(h, p);          // (plan 65: the young him has no Guard)
    return { rEf: T.rEf, rEs: T.rEs, rEu: T.rEu, rHf: T.rHf, rHs: T.rHs, rHu: T.rHu, pa: T.pa, dip: p.dip };
  };
}
// His Guard broken: the knock-back starts where he is. The cut he was in still had keys ahead (through, spent), and the
// game plays keys in order, so the knock-back waited for them and then went by in a hundredth of a second. Those keys
// are dropped once the break's keys begin.
ART.master.keysOf = function (a, K) {
  const T = a.move.cutTail; if (!(a.cut && a.done) || a.move.who !== 'master' || !T || K.length < T.length) return K;
  const i0 = K.length - T.length, s0 = K[i0].t - K[i0].in;
  return K.filter((k, i) => i >= i0 || k.t <= s0);
};
// when he stands in a stance, his waiting pose is the tell for what comes (u.stance: the engine holds it between turns)
ART.master.idle = function (p, t) { p.dip += Math.floor(t * 10) % 40 < 20 ? 0 : -0.5; };

// ---------------------------------------------------------------- paths (View.posHook): the ones that leave the usual line
// Down the Row (one walk through them), Crossing (he and one of them run past each other), Long Draw (across the stage and
// back), Come Here (the other two step back), One Lesson (to each of them in turn). Returns { x, y, up, flip } or null.
function m64Lerp(P, s) {          // P: [[t, x, y, flip], ...] in order; a walk between points, eased in steps of a stride
  if (s <= P[0][0]) return { x: P[0][1], y: P[0][2], flip: P[0][3] };
  for (let i = 1; i < P.length; i++) if (s <= P[i][0]) {
    const A = P[i - 1], B = P[i], k = (s - A[0]) / Math.max(1e-6, B[0] - A[0]), e = B[4] === 'lin' ? k : B[4] === 'dash' ? easeOut(k) : smooth(k);
    return { x: Math.round(lerp(A[1], B[1], e)), y: Math.round(lerp(A[2], B[2], e)), flip: B[3] };
  }
  const Z = P[P.length - 1]; return { x: Z[1], y: Z[2], flip: Z[3] };
}
function m64PathOf(V, a) {
  if (a.m64P) return a.m64P;
  const u = a.actor, m = a.move, T0 = a.t0, hx = u.x, hy = u.y, front = h => (V.artOf(h).front || 0), P = { me: null, others: {} };
  const bl = a.blows, endT = (s) => s;
  if (m.m64Path === 'row') {
    const pts = [[T0 + 0.7, hx, hy, true]];
    bl.forEach(b => pts.push([b.L, b.tgt.x + 31 + front(b.tgt), b.tgt.y, true, 'lin']));
    const Lz = bl[bl.length - 1], past = [Lz.L + 0.5, Lz.tgt.x + 4, Lz.tgt.y, true, 'out'];
    pts.push(past, [Lz.L + 0.9, past[1], past[2], false], [Lz.L + 2.3, hx, hy, false, 'lin'], [Lz.L + 2.5, hx, hy, true]);
    P.me = pts;
  } else if (m.m64Path === 'ash') {
    // to each of them in turn: a walk to the first, a quick step to the next after each cut; he stands at the last while
    // the lines burn, then walks home
    const W = bl.filter(b => !b.def.fire), at = b => [b.tgt.x + 35 + front(b.tgt), b.tgt.y], pts = [[T0 + 0.6, hx, hy, true]];
    W.forEach((b, i) => { const [x, y] = at(b); if (i) { const [px, py] = at(W[i - 1]); pts.push([W[i - 1].L + 0.16, px, py, true]); } pts.push([b.L - (i ? 0.24 : 0.7), x, y, true, i ? null : 'lin']); });
    const Lz = bl[bl.length - 1].L, [zx, zy] = at(W[W.length - 1]);
    pts.push([Lz + 0.9, zx, zy, true], [Lz + 1.0, zx, zy, false], [Lz + 2.4, hx, hy, false, 'lin'], [Lz + 2.6, hx, hy, true]);
    P.me = pts;
  } else if (m.m64Path === 'cross') {
    const h = a.target, mx = Math.round((hx + h.x) / 2), L = bl[0].L, R = T0 + m.runAt, Pa = T0 + m.passAt, S = T0 + m.stopAt;
    P.me = [[R, hx, hy, true], [Pa, mx - 6, Math.round((hy + h.y) / 2), true, 'lin'], [S, h.x - 40, h.y, true, 'dash'], [L + 1.0, h.x - 40, h.y, false], [L + 2.6, hx, hy, false, 'lin'], [L + 2.8, hx, hy, true]];
    P.others[h.id] = [[R, h.x, h.y, false], [Pa, mx + 6, h.y, false, 'lin'], [S, hx - 30, h.y, false, 'dash'], [L + 0.7, hx - 30, h.y, true], [L + 1.7, h.x, h.y, true, 'lin'], [L + 1.8, h.x, h.y, false]];
    P.runHero = { u: h, t0: R, t1: S };
  } else if (m.m64Path === 'long') {
    const hs = (View.F ? View.F.living('hero') : []), far = Math.min(...hs.map(q => q.x)) - 46, fy = Math.round(hs.reduce((n, q) => n + q.y, 0) / Math.max(1, hs.length)), D = T0 + m.drawAt, last = bl[bl.length - 1].L;
    P.me = [[D - 0.08, hx, hy, true], [D + 0.08, far, fy, true, 'dash'], [last + 2.2, far, fy, false], [last + 4.0, hx, hy, false, 'lin'], [last + 4.2, hx, hy, true]];
  } else if (m.m64Path === 'call') {
    const L0 = bl[0].L, Lz = bl[bl.length - 1].L;
    for (const h of (View.F ? View.F.living('hero') : [])) if (h !== a.target) P.others[h.id] = [[T0 + 1.0, h.x, h.y, false], [T0 + 1.6, h.x - 22, h.y + (h.y < a.target.y ? -4 : 4), false], [Lz + 1.3, h.x - 22, h.y + (h.y < a.target.y ? -4 : 4), false], [Lz + 2.0, h.x, h.y, false]];
    P.me = null; void L0;
  } else if (m.m64Path === 'lesson') {
    // to each of them in the order of the cuts: a dash in, the cut, the next. The bench stand in a row in front of the party
    const order = a.m64Order || [], hs = View.F ? View.F.living('hero') : [], fy = Math.max(...hs.map(q => q.y)) + 18, cx = Math.round(hs.reduce((n, q) => n + q.x, 0) / Math.max(1, hs.length));
    a.m64Spot = {};
    (a.m64Bench || []).forEach((h, k) => { a.m64Spot[h.id + ':' + h.kind] = { x: cx - 26 + k * 44, y: fy + (k % 2) * 6 }; });
    const pts = [[T0 + 5.8, hx, hy, true]];
    order.forEach((h, j) => {
      const i = a.m64All.indexOf(h), T = a.m64CutT[i], sp = a.m64Spot[h.id + ':' + h.kind] || { x: h.x, y: h.y };
      pts.push([T - 0.18, sp.x + 35, sp.y, true, 'dash'], [T + 0.45, sp.x + 35, sp.y, true]);
    });
    P.me = pts;
  }
  void endT;
  return (a.m64P = P);
}
// the break (a.cut) in a move on a path of its own: from where he was, the walk home
function m64Path(V, v, t, quiet) {
  const F = V.F; if (!F) return null;
  const L = F.lastAct, a = F.act && F.act.move.m64Path ? F.act : L && L.move.m64Path && L.actor && !L.actor.down && t < L.endT + 0.2 ? L : null;
  if (!a || !a.move.m64Path || a.actor.kind !== 'master') return null;
  const s = V.dispTime(a, t), P = m64PathOf(V, a);
  if (v.u === a.actor) {
    if (!P.me) return null;
    if (a.cut && a.done) {          // broken partway: home from where the break caught him
      const at = a.lastL, here = m64Lerp(P.me, at);
      const o = m64Lerp([[at + 0.4, here.x, here.y, true], [at + 2.2, a.actor.x, a.actor.y, false, 'lin'], [at + 2.4, a.actor.x, a.actor.y, true]], s);
      return Object.assign(o, { up: 0, flip: !!o.flip });
    }
    const o = m64Lerp(P.me, s); return Object.assign(o, { up: 0, flip: !!o.flip });          // (his paths are written true = facing the party; drawn, he faces left unflipped)
  }
  const O = P.others[v.u.id]; if (!O || v.u.down) return null;
  if (s < O[0][0] - 0.01 || s > O[O.length - 1][0] + 0.01) return null;
  return Object.assign(m64Lerp(O, s), { up: 0 });
}
{
  const hook = () => {
    if (View.posHook && View.posHook.m64) return; const h0 = View.posHook;
    const h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || m64Path(this, v, t); };
    if (h0) for (const k in h0) h[k] = h0[k]; h.m64 = true; View.posHook = h;
  };
  const rs0 = View.reset; View.reset = function (F) { hook(); m64UiHook(); if (F) for (const u of F.units) if (u.kind === 'master' && KITS.master.m64) m64M(u); return rs0.call(this, F); };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', hook);
}
// the fighter of Crossing runs (their dodge's hop for the stride), and the ones who step back for Come Here walk (a guard pose)
REACT.m64Run = { life: 0.75, keys: [[0, 'guard'], [0.08, 'hop'], [0.6, 'hop'], [0.75, 'guard']] };
REACT.m64Back = { life: 0.6, keys: [[0, 'idle'], [0.1, 'guard'], [0.5, 'guard'], [0.6, 'idle']] };
REACT.m64Lock = { life: 1.0, keys: [[0, 'braced'], [0.9, 'braced'], [1.0, 'guard']], dx: (u, r) => -(r.slide || 6) * smooth(Math.min(1, u * 1.1)) };

// ---------------------------------------------------------------- the camera and the dark (flashes, One Lesson)
ART.master.cineDark = function (V, a, t) { return a && a.actor.kind === 'master' ? m64FlashK(a, t) * (a.move.lesson ? 0.55 : 0.34) : 0; };
ART.master.cineCam = function (V, a, t, c) {
  if (!a.move.lesson) return null;
  const v = V.of(a.actor); if (!v) return null;
  // in on him while the keys are pressed; back out for the cuts (they go across the whole party)
  const T0 = a.t0, s = t - T0, inK = s < 0.4 ? 0 : s < 1.4 ? smooth((s - 0.4) / 1.0) : s < 5.6 ? 1 : s < 6.2 ? 1 - smooth((s - 5.6) / 0.6) : 0;
  if (inK <= 0) return null;
  return { z: lerp(c.z, Math.max(c.z, 2.0), inK), x: lerp(c.x, v.x - 30, inK), y: lerp(c.y, v.y - 34, inK) };
};

// ---------------------------------------------------------------- his moves, as they play
ART.master.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v) return;
  const u = a.actor, m = a.move, T0 = a.t0, play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), st = m64Stance(u);
  const tv = b => V.of(b.tgt || a.target), hitAt = h => ({ x: h.x, y: h.y - 22 });
  // the moment he decides: the yard goes quiet, and a low note
  if (due('m64Go', T0 + 0.1)) { play('m64Intent', T0 + 0.1); if (m.banner) V.lights.push({ follow: v, r: 40, col: [240, 232, 220], a: 0.16, t0: T0 + 0.1, life: 0.6 }); }
  // his footsteps on the boards (the walk keys: every key whose pose is a step)
  actionKeys(a).forEach((k, i) => { if (!/^m64(Low|Hip|High|Open)[AB]_/.test(k.pose) || !due('st' + i, k.t)) return; play('m64Step', k.t); if (i % 2 === 0) Fx.dust({ x: v.x, y: v.y, dir: -dir, n: 2, t0: k.t, tones: M64C.dust }); });
  // ---- every blow
  a.blows.forEach((b, i) => {
    if (a.done && i >= a.bi) return;
    const D = b.def, L = b.L, h = tv(b); if (!h) return;
    // Hip: the glint runs up the wood before each cut (not the second of a lock)
    if ((D.cut === 'draw' || D.cut === 'back' || D.cut === 'cross' || D.cut === 'long' || D.cut === 'lock' && D.lockAt) && !D.fire && due(i + 'gl', L + (D.lockAt || 0) - 0.55)) { Fx.kind('m64Glint', { who: u, t0: L + (D.lockAt || 0) - 0.55, life: 0.32 }); play('m64Glint', L + (D.lockAt || 0) - 0.55); }
    // the clash: the lock, sparks pouring off it, and the ring closing on it
    if (D.clash) {
      const lk = L + (D.lockAt != null ? D.lockAt : -0.75), B0 = m64Swept(V, a, D.cross ? L : lk + 0.02, D.cross ? L : lk + 0.02)[0];
      const at = B0 ? m64On(B0, D.cross ? 0.6 : 0.85) : { x: Math.round(lerp(h.x, v.x, D.cross ? 0.5 : 0.45)), y: h.y - 24 };          // (on his blade, where the two meet)
      if (due(i + 'lk', lk)) {
        Fx.kind('m64Ring', { x: at.x, y: at.y, L, t0: lk, life: L - lk + 0.14 });
        if (!D.cross) { const hv = V.of(b.tgt || a.target); if (hv) hv.react = { kind: 'm64Lock', t0: lk, slide: 7 }; play('m64Lock', lk); V.shake = { t0: lk, amp: 1.6, dir, len: 0.14 }; }
        else { play('m64Beat', lk); Fx.star({ x: at.x, y: at.y, t0: lk, size: 4 }); }
      }
      // Crossing: the second beat of the count, halfway (beat, beat, press)
      if (D.cross && due(i + 'bt2', (lk + L) / 2)) { play('m64Beat', (lk + L) / 2); Fx.star({ x: at.x, y: at.y, t0: (lk + L) / 2, size: 5 }); }
      for (let k = 0; lk + k * 0.09 < L - 0.04; k++) if (!D.cross && due(i + 'sp' + k, lk + k * 0.09)) Fx.sparks({ x: at.x, y: at.y + 2, dx: hash2(k, i, 4) < 0.5 ? -0.4 : 0.4, dy: -0.8, n: 4, speed: 70, life: 0.3, t0: lk + k * 0.09, tones: M64C.spark });
    }
    // the cut's own trail: wood grain (Low), a hanging line (Hip), the cut and then the fire (High)
    if (!D.fire && !D.m64Key && D.m64Cut == null && due(i + 'sm', L - 0.08)) {
      const pts = m64Swept(V, a, L - 0.12, L + 0.085);          // (from the top to the through: the whole stroke the eye follows)
      const hip = st === 'hip' || /draw|back|cross|long|lock/.test(D.cut || '');
      if (!D.clash && D.cut !== 'first' && D.cut !== 'long') Fx.kind('m64Smear', { pts, t0: L - 0.04, life: 0.26, seed: i * 7 + 3, tones: hip ? M64C.white : st === 'high' ? M64C.ash : M64C.wood });
    }
    if (due(i + 'hit', L)) {
      const ar = D.cut === 'ashFire', at = ar ? null : m64Swept(V, a, L, L)[0], c = at ? m64On(at, 0.8) : hitAt(h);          // (where the blade is on them, not a set spot)
      if (ar) { /* (Ash Row: its own, below) */ }
      else if (D.fire) { const B = m64CutLine(V, a, L - 0.13, L + 0.085, 0.75, 6) || { x0: c.x + dir * 18, y0: c.y - 16, x1: c.x - dir * 10, y1: c.y + 10 }; Fx.kind('m64Fire', Object.assign(B, { t0: L - 0.12, life: 0.7, run: 0.12, seed: 20 + i, len: 16 })); V.lights.push({ x: c.x, y: c.y, r: 46, col: [230, 226, 240], a: 0.3, t0: L, life: 0.3 }); }
      else if (/draw|back/.test(D.cut || '')) { const C = m64CutLine(V, a, L - 0.06, L + 0.085); if (C) Fx.kind('m64Line', { x0: C.x0, y0: C.y0, x1: C.x1, y1: C.y1, t0: L - 0.02, open: L + 0.16, life: 0.6, seed: 30 + i }); }
      else if (!D.clash && D.cut !== 'first' && D.cut !== 'long' && D.m64Cut == null && !D.m64Key) Fx.dust({ x: h.x + dir * 4, y: h.y, dir, n: 4, t0: L, tones: M64C.dust });
      if (!D.m64Key) V.lights.push({ x: c.x, y: c.y, r: 30, col: [255, 244, 220], a: 0.2, t0: L, life: 0.12 });
    }
    // the fire's line is there before it lands: the cut it follows hangs, faintly hot
    if (D.fire && D.cut !== 'ashFire' && due(i + 'fl', L - 0.42)) { const c = hitAt(h), C = m64CutLine(V, a, L - 0.13, L + 0.085, 0.75, 6) || { x0: c.x + dir * 18, y0: c.y - 16, x1: c.x - dir * 10, y1: c.y + 10 }; Fx.kind('m64Line', { x0: C.x0, y0: C.y0, x1: C.x1, y1: C.y1, t0: L - 0.42, open: L - 0.04, life: 0.5, seed: 40 + i, tones: M64C.ash }); }
  });
  // ---- First Cut: the long step, the line across the whole row, opening on each in turn
  if (m === MOVES.m64First) {
    const C = T0 + m.cutAt, hs = a.blows.map(b => b.tgt).filter(Boolean);
    if (due('fcStep', C - 0.08)) {
      play('m64Lunge', C - 0.08); Fx.dust({ x: v.x, y: v.y, dir: -dir, n: 8, t0: C - 0.06, tones: M64C.dust });
      Fx.kind('m64Crack', { x: Math.round(V.strikeAt(a).x), y: v.y + 1, n: 4, len: 14, t0: C, life: 1.6, seed: 9, floor: true });
      V.shake = { t0: C, amp: 2.4, dir, len: 0.24 };
    }
    if (due('fcLine', C)) {
      // from his blade, where the cut is, through the middle of them and on past the last
      const xs = hs.map(h => h.x), my = Math.round(hs.reduce((n, h) => n + h.y, 0) / hs.length) - 22, B = m64Swept(V, a, C, C)[0];
      const P0 = B ? m64On(B, 0.8) : { x: V.strikeAt(a).x + dir * 6, y: my - 10 }, far = dir < 0 ? Math.min(...xs) - 34 : Math.max(...xs) + 34;
      const x0 = far, x1 = P0.x, y0 = P0.y, y1 = my;
      Fx.kind('m64Line', { x0: x1, y0, x1: x0, y1, t0: C, open: a.blows[a.blows.length - 1].L + 0.1, life: a.blows[a.blows.length - 1].L - C + 0.7, draw: 0.08, seed: 51, tones: M64C.wood });
      play('m64Cut', C); V.lights.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, r: 120, col: [255, 236, 200], a: 0.35, t0: C, life: 0.3 });
    }
    a.blows.forEach((b, i) => { if (due('fcOpen' + i, b.L)) { const c = hitAt(b.tgt), K = m64CutLine(V, a, C - 0.06, C + 0.085), dx = K ? K.x1 - K.x0 : -28, dy = K ? K.y1 - K.y0 : 20, n = Math.hypot(dx, dy) || 1, ux = dx / n * 14, uy = dy / n * 14;          // (each the angle of his cut)
      Fx.kind('m64Line', { x0: c.x - ux, y0: c.y - uy, x1: c.x + ux, y1: c.y + uy, t0: b.L - 0.02, open: b.L, life: 0.45, seed: 60 + i, tones: M64C.wood }); } });
  }
  // ---- Long Draw: the stillness, the crossing, a line where each of them stands
  if (m === MOVES.m64Long) {
    const D = T0 + m.drawAt;
    if (due('ldHush', T0 + 0.6)) play('m64Hush', T0 + 0.6);
    if (due('ldGo', D - 0.06)) {
      play('m64Draw', D); play('m64Cut', D + 0.06);
      const hs = a.blows.map(b => b.tgt).filter(Boolean), far = Math.min(...hs.map(q => q.x)) - 46;
      Fx.add({ type: 'streak', x0: far, x1: v.x, y: v.y - 22, t0: D, life: 0.3, tones: ['#ffffff', '#eef0ff', '#b8bcd8', '#5a5878'] });
      Fx.dust({ x: v.x, y: v.y, dir, n: 10, t0: D, tones: M64C.dust });
      // (2026-12-18) the boards split along the line he crossed, and dust rolls off it both ways
      { const mx = Math.round((v.x + far) / 2), hl = Math.round(Math.abs(v.x - far) / 2); Fx.kind('m64Crack', { x: mx, y: v.y + 1, n: 6, len: hl, t0: D + 0.05, life: 4.5, seed: 77, floor: true });
        for (let k = 0; k < 5; k++) Fx.dust({ x: lerp(v.x, far, (k + 0.5) / 5), y: v.y, dir: k % 2 ? 1 : -1, n: 4, t0: D + 0.05 + k * 0.02, tones: M64C.dust }); }
      const K = m64CutLine(V, a, D - 0.04, D + 0.1), kx = K ? K.x1 - K.x0 : -26, ky = K ? K.y1 - K.y0 : 16, kn = Math.hypot(kx, ky) || 1;          // (his draw's angle, on each of them)
      a.blows.forEach((b, i) => { const c = hitAt(b.tgt), ux = kx / kn * 13, uy = ky / kn * 13 + (i % 2 ? 3 : -3); Fx.kind('m64Line', { x0: c.x - ux, y0: c.y - uy, x1: c.x + ux, y1: c.y + uy, t0: D + 0.06 + i * 0.04, open: b.L, life: b.L - D + 0.5, seed: 70 + i }); });
      V.shake = { t0: D + 0.06, amp: 2, dir, len: 0.2 };
    }
  }
  // ---- Ash Row (2026-12-18): he cuts each of them where they stand; each cut leaves a line of ash hanging across them,
  // and the lines catch in the same order once the last is cut
  if (m === MOVES.m64Ash) {
    const W = a.blows.filter(b => !b.def.fire && b.tgt), X = a.blows.filter(b => b.def.fire && b.tgt);
    // the line a cut leaves: across the one it cut, at the angle the blade went (it used to hang where the blade had been, off to one side of them)
    const lineOf = b => { const c = hitAt(b.tgt), K = m64CutLine(V, a, b.L - 0.1, b.L + 0.085, 0.75, 0), dx = K ? K.x1 - K.x0 : -dir * 30, dy = K ? K.y1 - K.y0 : 4, n = Math.hypot(dx, dy) || 1, ux = dx / n * 17, uy = dy / n * 17; return { x0: c.x - ux, y0: c.y - uy, x1: c.x + ux, y1: c.y + uy }; };
    W.forEach((b, i) => {
      const f = X[i] ? X[i].L : b.L + 0.8;
      if (due('arSw' + i, b.L - 0.1)) play('m64Sweep', b.L - 0.1);
      // the quick step to the next of them
      if (i && due('arStep' + i, W[i - 1].L + 0.18)) { play('m64Step', W[i - 1].L + 0.18); Fx.dust({ x: v.x, y: v.y, dir: -dir, n: 4, t0: W[i - 1].L + 0.18, tones: M64C.dust }); }
      if (due('arLine' + i, b.L)) { const C = lineOf(b); Fx.kind('m64Line', { x0: C.x0, y0: C.y0, x1: C.x1, y1: C.y1, t0: b.L, open: f, life: f - b.L + 0.5, draw: 0.05, seed: 40 + i, tones: M64C.ash });
        Fx.kind('m64Chips', { x: (C.x0 + C.x1) / 2, y: (C.y0 + C.y1) / 2, n: 8, t0: b.L, life: 0.9, seed: 45 + i, floor: b.tgt.y + 1, speed: 40, tones: M64C.ash }); }
      if (X[i] && due('arFire' + i, f - 0.1)) { const C = lineOf(b); Fx.kind('m64Fire', { x0: C.x0, y0: C.y0, x1: C.x1, y1: C.y1, t0: f - 0.1, life: 0.75, run: 0.1, seed: 20 + i, len: 18 }); V.lights.push({ x: (C.x0 + C.x1) / 2, y: (C.y0 + C.y1) / 2, r: 46, col: [230, 226, 240], a: 0.3, t0: f, life: 0.3 }); }
    });
  }
  // ---- Crossing: the pass
  if (m === MOVES.m64Cross) {
    const Pa = T0 + m.passAt, h = a.target;
    if (due('crRun', T0 + m.runAt)) { play('m64Run', T0 + m.runAt); const hv = V.of(h); if (hv) hv.react = { kind: 'm64Run', t0: T0 + m.runAt }; Fx.dust({ x: v.x, y: v.y, dir: -dir, n: 6, t0: T0 + m.runAt, tones: M64C.dust }); }
    if (due('crPass', Pa)) {
      play('m64Draw', Pa); const mx = Math.round((u.x + h.x) / 2), C = m64CutLine(V, a, Pa - 0.05, Pa + 0.085);
      Fx.add({ type: 'streak', x0: mx - 40, x1: mx + 40, y: h.y - 24, t0: Pa, life: 0.22, tones: ['#ffffff', '#eef0ff', '#b8bcd8', '#5a5878'] });
      V.lights.push({ x: C ? C.mid.x : mx, y: C ? C.mid.y : h.y - 24, r: 50, col: [240, 240, 255], a: 0.3, t0: Pa, life: 0.16 });
      if (C) { Fx.kind('m64Smear', { pts: C.B, t0: Pa, life: 0.24, seed: 81, tones: M64C.white }); Fx.kind('m64Line', { x0: C.x0, y0: C.y0, x1: C.x1, y1: C.y1, t0: Pa, open: a.blows[0].L, life: a.blows[0].L - Pa + 0.5, seed: 80 }); }
    }
  }
  // ---- Kindling: the flame climbs (drawBack); a breath of hot air off it
  if (m.kindle && due('kd', T0 + 0.6)) { play('m64Kindle', T0 + 0.6); V.lights.push({ follow: v, r: 50, col: [230, 226, 240], a: 0.3, t0: T0 + 0.6, life: 1.6, grow: true }); }
  // ---- Come Here: what he says, said over him
  if (a.m64Lines) a.m64Lines.forEach(([s, text], i) => { if (due('say' + i, T0 + s)) m64Say(V, u, text, T0 + s, i ? 1.5 : 1.8); });
  // ---- One Lesson: the keys, the gold, the bench stepping in
  if (m.lesson) {
    if (due('olGo', T0 + 0.6)) { play('m64Lesson', T0 + 0.6); }
    if (due('olGold', T0 + 1.0)) play('m64Kindle', T0 + 1.0);
    (a.m64Bench || []).forEach((h, k) => {
      const i = a.m64All.indexOf(h), T = a.m64CutT[i], P = m64PathOf(V, a), sp = a.m64Spot && a.m64Spot[h.id + ':' + h.kind]; if (!sp) return;
      if (due('ob' + k, T - 1.0)) Fx.kind('m64Bench', { kind: h.kind, x: sp.x, y: sp.y, fx: -30, cut: T, t0: T - 1.0, life: Math.max(...a.m64CutT) - T + 2.4, grade: () => a.m64Keys[i] });
      if (due('obHit' + k, T)) { const g = a.m64Keys[i], ok = g === 'clean' || g === 'good'; play(ok ? 'm64Clash' : 'm64Wood', T); Fx.sparks({ x: sp.x + 8, y: sp.y - 24, dx: -1, dy: -0.6, n: ok ? 14 : 6, speed: ok ? 160 : 90, t0: T, tones: ok ? M64C.spark : ['#ffe0d0', '#ff7a5a', '#b8283a'] }); if (ok) V.lights.push({ x: sp.x + 8, y: sp.y - 24, r: 40, col: [255, 236, 190], a: 0.3, t0: T, life: 0.16 }); }
      void P;
    });
    a.m64CutT && a.m64CutT.forEach((T, i) => { if (due('olSl' + i, T - 0.04)) Fx.kind('m64Smear', { pts: m64Swept(V, a, T - 0.12, T + 0.085), t0: T - 0.03, life: 0.26, seed: 90 + i, tones: ['#fffbe8', '#ffe08a', '#ffb83a', '#c8701a'] }); });
  }
};

// ---------------------------------------------------------------- words over him (main.js draws View.sayLines)
function m64Say(V, u, text, t0, life = 1.6) { V.sayLines = (V.sayLines || []).filter(s => s.t0 + s.life > t0 - 1 && s.t0 < t0 + 30); V.sayLines.push({ u, text, t0, life: Math.max(life, 0.9 + text.length * 0.045), color: '#efe6d6' }); }

// ---------------------------------------------------------------- the fight's events
{
  const on0 = View.on;
  View.on = function (e) {
    const T = e.t;
    // One Lesson's keys are presses, not blows: no flinch, no number. Each key's result shows on its fighter
    if (e.type === 'land' && e.act && e.act.actor.kind === 'master' && e.blow.def.m64Key != null) {
      const h = e.blow.def.m64Who, hv = h && this.of(h), ok = e.grade === 'clean' || e.grade === 'good';
      Sfx.play(ok ? 'm64KeyOk' : 'm64KeyMiss');
      if (hv) this.num(h, null, 0, e.grade === 'clean' ? 'CLEAN' : ok ? 'GOOD' : 'MISS', ok ? 'perfect' : 'taken', T);
      return;
    }
    const r = on0.call(this, e);
    // struck while his Guard holds: he turns it aside with the flat of the sword and gives no ground (a quarter of the shove)
    if (e.type === 'land' && e.act && e.act.actor.side === 'hero') { const m = m64Of(this.F), mv = m && this.of(m); if (mv && mv.hit && m.mem && m.mem.m64 && !m.broken && m.mem.guard > 0) mv.hit.amp *= 0.25; }
    if (!String(e.type).startsWith('m64')) return r;
    const u = e.unit, v = u && this.of(u);
    if (e.type === 'm64Guard' && v && e.n > 0 && e.why !== 'kindle') { Sfx.play('m64Wear', 0.02, { i: e.n }); }
    if (e.type === 'm64Guard' && v && e.n < 0 && e.why === 'bad') this.num(u, null, 0, 'GUARD UP', 'slow', T + 0.3);
    if (e.type === 'm64Break' && v) {
      const B = m64Blade(v.p || MASTER_POSES.m64Low, v.x, v.y + v.lift, m64Dir(v.flip));
      Fx.kind('m64Snap', { x: B.hx, y: B.hy - 4, t0: T, life: 0.36, seed: 7 });
      Fx.kind('m64Chips', { x: B.hx, y: B.hy, n: 14, t0: T, life: 0.8, seed: 13, floor: v.y + 1, speed: 110 });
      Fx.dust({ x: v.x, y: v.y, dir: 1, n: 6, t0: T + 0.1, tones: M64C.dust });
      this.lights.push({ x: B.hx, y: B.hy, r: 70, col: [255, 240, 210], a: 0.45, t0: T, life: 0.3 });
      this.shake = { t0: T, amp: 3.4, dir: 1, len: 0.3 };
      v.hit = { t0: T, amp: 5, dir: 1, hold: 0.08 };
      this.num(u, null, 0, 'GUARD BROKEN', 'perfect', T + 0.08).life = 1.5;
      Sfx.play('m64Break');
    }
    if (e.type === 'm64Set' && v) { Sfx.play('m64Set'); Fx.dust({ x: v.x - 8, y: v.y, dir: -1, n: 3, t0: T }); Fx.dust({ x: v.x + 8, y: v.y, dir: 1, n: 3, t0: T }); }
    if (e.type === 'm64Kindled' && v) { this.num(u, null, 0, 'GUARD FULL', 'slow', T + 0.2); Sfx.play('m64Kindle'); }
    if (e.type === 'm64KindleHit' && v) { this.num(u, null, 0, e.n + '/4', 'word', T + 0.25); }
    if (e.type === 'm64Snuff' && v) {
      const B = m64Blade(v.p || MASTER_POSES.m64High, v.x, v.y + v.lift, m64Dir(v.flip));
      Fx.kind('m64Chips', { x: B.tx, y: B.ty, n: 18, t0: T, life: 1.0, seed: 17, floor: v.y + 1, speed: 60, tones: M64C.ash, ang: -1.57 });
      Sfx.play('m64Snuff'); this.num(u, null, 0, 'FLAME OUT', 'perfect', T + 0.05);
    }
    // the answer: their weapon flashes when the window opens; pressed, they cut straight back
    if (e.type === 'm64AnsOpen' && v) {
      const at = this.bladeAt(v); Fx.star({ x: at.x, y: at.y, t0: e.t0, size: 6 }); this.lights.push({ x: at.x, y: at.y, r: 26, col: [255, 250, 230], a: 0.4, t0: e.t0, life: e.t1 - e.t0 });
      Sfx.play('m64Flash', Math.max(0, e.t0 - T));
    }
    if (e.type === 'm64Ans' && v) {
      const fv = this.of(e.foe), caster = v.art.caster || v.art.ranged, dist = fv && !caster ? Math.max(0, Math.abs(fv.x - v.x) - 34) : 0;
      v.react = { kind: 'riposte', t0: e.at, dist };
      const hitT = e.at + 0.33, c = fv ? { x: fv.x, y: fv.y + Math.min(0, fv.lift || 0) - 24 } : { x: e.foe.x + 4, y: e.foe.y - 24 };          // (where he is drawn, next to them, not his spot between turns)
      Fx.slash({ x: c.x, y: c.y, dir: -1, t0: hitT, a0: -40, a1: 60, r: 18, w: 4, life: 0.18, tones: (GUARD_TONES[u.kind] || GUARD_TONES.hero) });
      Fx.star({ x: c.x, y: c.y, t0: hitT, size: 6 });
      if (fv) fv.hit = { t0: hitT, amp: 2.6, dir: 1, hold: 0.04 };
      Sfx.play('m64Ans', Math.max(0, hitT - T));
      this.num(e.foe, null, 0, String(e.dmg), 'perfect', hitT, { by: u });
      // the word takes the place of CLEAN BLOCK over them (it used to stack on top of it: four lines with his damage and GUARD BROKEN)
      const P = this.perf;
      if (P && P.e && P.e.u === u && e.at < P.e.t0 + P.e.life) { P.e.text = 'ANSWER'; P.e.bumpT = e.at + 0.05; P.e.life = e.at + 0.05 - P.e.t0 + 0.9; }
      else this.num(u, null, 0, 'ANSWER', 'perfect', e.at + 0.05);
    }
    if (e.type === 'm64Clash') {
      const hv = this.of(e.tgt), mv = this.of(u); if (!hv || !mv) return r;
      const at = mv.p ? m64On(m64Blade(mv.p, mv.x, mv.y + mv.lift, m64Dir(mv.flip)), e.cross ? 0.6 : 0.85) : { x: Math.round(lerp(hv.x, mv.x, 0.45)), y: e.tgt.y - 24 };          // (on his blade, where the ring closed)
      if (e.won) {
        Fx.sparks({ x: at.x, y: at.y, dx: 1, dy: -0.7, n: 22, speed: 200, life: 0.5, t0: T, tones: M64C.spark });
        Fx.kind('m64Snap', { x: at.x, y: at.y, t0: T, life: 0.3, seed: 11 });
        if (!e.cross) mv.hit = { t0: T, amp: e.g === 'clean' ? 7 : 4, dir: 1, hold: 0.06 };
        this.num(e.tgt, null, 0, e.g === 'clean' ? 'CLASH WON' : 'HELD', 'perfect', T + 0.04);
        Sfx.play('m64ClashWon'); this.shake = { t0: T, amp: 2.6, dir: 1, len: 0.2 };
      } else { Sfx.play('m64ClashLost'); this.num(e.tgt, null, 0, 'THROWN', 'taken', T + 0.3); if (hv.react) hv.react.w = (hv.react.w || 0) + 1.4; }
    }
    if (e.type === 'm64Opens' && v) { const by = this.of(e.by); Fx.kind('m64Line', { x0: v.x + 14, y0: v.y - 34, x1: v.x - 12, y1: v.y - 16, t0: T, open: T + 0.08, life: 0.5, seed: 90 }); v.hit = { t0: T + 0.08, amp: 4, dir: 1, hold: 0.06 }; this.num(u, null, 0, String(e.dmg), 'perfect', T + 0.1, { by: e.by }); Sfx.play('m64Open', 0.08); void by; }
    if (e.type === 'm64Bump' && v) { v.react = { kind: 'hurt', t0: T + 0.12, w: 0.8, hold: 0.05 }; if (e.dmg) this.num(u, null, 0, e.dmg, 'taken', T + 0.14); Sfx.play('thud', 0.12); }
    if (e.type === 'm64ChEnd' && e.line) { m64Say(this, u, e.line, T + 0.4, 2.0); if (e.clean) { this.num(e.tgt, null, 0, 'FOCUS FULL', 'perfect', T + 0.6); Sfx.play('m64Good', 0.5); } }
    if (e.type === 'm64Done') { m64Say(this, u, e.all ? 'All five. ...Good enough.' : 'That\'s enough.', T + 0.6, 2.4); }
    return r;
  };
}

// ---------------------------------------------------------------- Guard on the boss bar (main.js asks KITS[kind].bar2)
KITS.master.bar2 = function (bx, by, BW, u, v, t) {
  if (!u.mem || !u.mem.m64) return;
  const M = u.mem, w = Math.round(BW * 0.6), k = u.broken ? 0 : M.guard / M64.GUARD, blink = Math.floor(t * 8) % 2;
  const kin = M.kindle && !M.kindle.out;
  uiBox(bx - 1, by + 6, w + 2, 4, '#0a0607');
  uiBar(bx, by + 7, w, 2, u.broken ? 1 : k, u.broken ? (blink ? '#fff6dc' : '#ffc860') : kin ? (blink ? '#f4f2ff' : '#c4c0d8') : '#d8d2c4');
  uiText('GUARD', bx + w + 6, by + 10, { color: u.broken ? (blink ? '#ffe08c' : '#ffb060') : '#c8bfb0', edge: 'line' });
  if (typeof Tips !== 'undefined') Tips.add(bx - 1, by + 5, w + 2, 6, 'GUARD', 'While his Guard holds, your hits do less than half their damage. Clean blocks, answers and won clashes wear it down. When it empties he is open until his next turn.', 'm64guard');
};

// ---------------------------------------------------------------- One Lesson's keys (drawn in the screen's own space)
function m64Ui(t) {
  const F = App.F, a = F && F.act; if (!a || !a.move.lesson || !a.m64All || typeof cueKey !== 'function') return;
  a.blows.forEach(b => {
    const D = b.def; if (D.m64Key == null) return;
    const h = D.m64Who, bench = !F.units.includes(h), L = b.L, show = t > L - 1.1 && t < L + 0.5; if (!show) return;
    let p;
    if (bench) { const sp = a.m64Spot && a.m64Spot[h.id + ':' + h.kind]; p = View.toUI(sp ? sp.x : 40, (sp ? sp.y : FIGHT_Y) - 40); }
    else { const hv = View.of(h); if (!hv) return; p = View.toUI(hv.x, h.y - 52); }
    const S = 14, pd = b.pressT != null ? t - b.pressT : 9, off = Math.max(0, Math.round((L - t) * 40));
    if (!b.grade) cueBlades(p.x, p.y, S, off, { now: cueNow(a, b, t), next: true });
    cueKey(p.x, p.y, S, { letter: b.input, grade: b.grade, now: cueNow(a, b, t), next: !b.grade, pd });
    if (bench && typeof uiText === 'function') uiText(h.kind === 'hero' ? KITS.hero.name : h.name, p.x, p.y + 14, { color: '#e8dcc8', edge: 'line', align: 'center' });
  });
}
function m64UiHook() {
  if (typeof lowHpEdge !== 'function' || lowHpEdge.m64) return;
  const l0 = lowHpEdge; lowHpEdge = function (t) { const r = l0(t); try { m64Ui(t); } catch (err) { if (!m64Ui.err) { m64Ui.err = 1; console.error(err); } } return r; };
  lowHpEdge.m64 = true;
}

// ---------------------------------------------------------------- the clear screen and the lesson (js/coach.js)
if (typeof COACH !== 'undefined') COACH.m64Guard = { who: 'mage', face: 'worried', title: 'HIS GUARD', urgent: true, pages: [
  { say: 'Okay, so, hitting him barely does anything. See the GUARD bar under his health?', at: 'foe:master' },
  'Clean blocks wear it down. Right after a clean block, press Space again and we hit back. That wears it more.',
  'When our weapons lock, a ring closes in. Press as it closes. Empty his Guard and he\'s open until his next turn. That\'s when we hit him with everything.',
] };
if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('m64Guard');          // (the fight turns on it: it opens on its own, where it used to be a 6 s note that was easy to miss)
if (typeof Coach !== 'undefined' && !Coach.m64) {
  const up0 = Coach.update;
  Coach.update = function (F) {
    if (!this.on && F && !F.over && !App.auto && F.phase === 'menu' && F.turn && F.turn.side === 'hero' && typeof Menu !== 'undefined' && Menu.mode === 'main' && m64Of(F) && !(F.intro && F.t < F.intro.end + 0.6)
      && F.units.concat(F.bench || []).some(q => q.kind === 'mage') && (F.coached !== 'm64Guard') && this.tryF(F, 'm64Guard')) return;
    return up0.call(this, F);
  };
  Coach.m64 = true;
}

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  // wood meeting wood or cloth: a dry knock with no ring; the thrust is sharper; the draw has a hiss before its crack
  m64Wood(S, t) { S.thump(t, { f0: 240, f1: 100, dur: 0.1, gain: 0.55 }); S.burst(t, { dur: 0.02, f: 1250, q: 3, gain: 0.44 }); S.burst(t + 0.005, { dur: 0.035, f: 620, q: 4, gain: 0.3 }); S.noise(t, 0.08, { filter: 'bandpass', f0: 2600, f1: 1400, q: 1.1, gain: 0.12, attack: 0.002 }); },
  m64Thrust(S, t) { S.burst(t, { dur: 0.016, f: 1700, q: 3.4, gain: 0.4 }); S.thump(t, { f0: 200, f1: 80, dur: 0.12, gain: 0.55 }); },
  m64Draw(S, t) { S.noise(t - 0.12, 0.14, { filter: 'highpass', f0: 3200, f1: 5200, gain: 0.12, attack: 0.08 }); S.burst(t, { dur: 0.02, f: 2100, q: 2.6, gain: 0.36 }); S.thump(t, { f0: 210, f1: 90, dur: 0.09, gain: 0.4 }); },
  m64Clash(S, t) { S.burst(t, { dur: 0.03, f: 900, q: 2, gain: 0.5 }); S.burst(t + 0.01, { dur: 0.05, f: 520, q: 3, gain: 0.36 }); S.thump(t, { f0: 160, f1: 60, dur: 0.16, gain: 0.6 }); },
  m64Lock(S, t) { S.burst(t, { dur: 0.03, f: 760, q: 2.2, gain: 0.46 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 900, f1: 600, q: 2.4, gain: 0.08, attack: 0.05 }); },
  m64ClashWon(S, t) { S.burst(t, { dur: 0.04, f: 1500, q: 1.8, gain: 0.5 }); S.thump(t, { f0: 140, f1: 50, dur: 0.24, gain: 0.7 }); S.tone(t + 0.02, 0.3, { type: 'triangle', f0: 880, f1: 860, gain: 0.05, attack: 0.004 }); },
  m64ClashLost(S, t) { S.thump(t, { f0: 120, f1: 40, dur: 0.3, gain: 0.75 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1600, f1: 200, gain: 0.3, attack: 0.004 }); },
  m64Open(S, t) { S.noise(t, 0.18, { filter: 'highpass', f0: 2400, f1: 900, gain: 0.3, attack: 0.002 }); S.burst(t, { dur: 0.02, f: 1900, q: 2, gain: 0.34 }); S.thump(t, { f0: 180, f1: 70, dur: 0.12, gain: 0.45 }); },
  m64Cut(S, t) { S.swish(t, { dur: 0.22, f0: 700, fp: 2600, f1: 1200, q: 0.9, gain: 0.22, peak: 0.25 }); },
  m64Flame(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 500, f1: 1600, q: 0.8, gain: 0.3, attack: 0.02 }); S.thump(t, { f0: 110, f1: 50, dur: 0.22, gain: 0.5 }); },
  m64Sweep(S, t) { S.swish(t, { dur: 0.5, f0: 400, fp: 1500, f1: 600, q: 0.8, gain: 0.2, peak: 0.3 }); },
  m64Lunge(S, t) { S.thump(t + 0.06, { f0: 130, f1: 40, dur: 0.3, gain: 0.75 }); S.noise(t + 0.06, 0.35, { filter: 'lowpass', f0: 1400, f1: 200, gain: 0.26, attack: 0.004 }); },
  m64Run(S, t) { for (let k = 0; k < 3; k++) S.thump(t + k * 0.11, { f0: 150, f1: 60, dur: 0.07, gain: 0.35 }); },
  m64Step(S, t) { S.thump(t, { f0: 120, f1: 60, dur: 0.06, gain: 0.22 }); },
  m64Glint(S, t) { S.tone(t, 0.32, { type: 'sine', f0: 3150, f1: 3100, gain: 0.035, attack: 0.01 }); S.tone(t + 0.04, 0.24, { type: 'sine', f0: 4700, f1: 4650, gain: 0.018, attack: 0.01 }); },
  m64Beat(S, t) { S.tone(t, 0.2, { type: 'sine', f0: 70, f1: 66, gain: 0.12, attack: 0.02 }); },
  m64Intent(S, t) { S.tone(t, 0.7, { type: 'sine', f0: 62, f1: 58, gain: 0.1, attack: 0.2 }); },
  m64Hush(S, t) { S.noise(t, 1.6, { filter: 'bandpass', f0: 240, f1: 160, q: 1.4, gain: 0.07, attack: 0.6 }); },
  m64Kindle(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 300, f1: 900, q: 0.9, gain: 0.16, attack: 0.3 }); S.tone(t, 0.9, { type: 'sine', f0: 196, f1: 200, gain: 0.04, attack: 0.3 }); },
  m64Snuff(S, t) { S.noise(t, 0.4, { filter: 'highpass', f0: 1200, f1: 400, gain: 0.2, attack: 0.004 }); },
  m64Wear(S, t, o = {}) { S.tone(t, 0.06, { type: 'triangle', f0: 520 + Math.min(20, o.i || 0) * 18, f1: 500, gain: 0.035, attack: 0.002 }); },
  m64Break(S, t) { S.burst(t, { dur: 0.05, f: 700, q: 1.6, gain: 0.6 }); S.thump(t, { f0: 110, f1: 32, dur: 0.5, gain: 0.85 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 2600, f1: 200, gain: 0.32, attack: 0.003 }); S.tone(t + 0.04, 0.5, { type: 'triangle', f0: 660, f1: 640, gain: 0.05, attack: 0.004 }); },
  m64Set(S, t) { S.thump(t, { f0: 90, f1: 50, dur: 0.18, gain: 0.4 }); },
  m64Flash(S, t) { S.tone(t, 0.12, { type: 'sine', f0: 2640, f1: 2700, gain: 0.04, attack: 0.004 }); },
  m64Ans(S, t) { S.burst(t, { dur: 0.02, f: 1600, q: 2.4, gain: 0.4 }); S.thump(t, { f0: 200, f1: 80, dur: 0.1, gain: 0.45 }); },
  m64Good(S, t) { S.tone(t, 0.1, { type: 'triangle', f0: 392, f1: 392, gain: 0.05, attack: 0.004 }); S.tone(t + 0.1, 0.2, { type: 'triangle', f0: 587, f1: 587, gain: 0.05, attack: 0.004 }); },
  m64Lesson(S, t) { S.tone(t, 2.4, { type: 'sine', f0: 98, f1: 98, gain: 0.08, attack: 0.8 }); S.tone(t + 0.4, 2.0, { type: 'sine', f0: 147, f1: 147, gain: 0.05, attack: 0.8 }); },
  m64KeyOk(S, t) { S.burst(t, { dur: 0.02, f: 1800, q: 2.4, gain: 0.3 }); },
  m64KeyMiss(S, t) { S.thump(t, { f0: 120, f1: 60, dur: 0.08, gain: 0.3 }); },
});

// ---------------------------------------------------------------- the aftershock (2026-12-18)
// The user's rule for him: calm, small swings that land like a quake. A blow of his that gets through breaks the yard under
// the one it hit: the boards press in (a shallow oval, dark on the near lip, lit on the far one), cracks run out from it, a
// ring of dust rolls along the floor with stones thrown up, and a beat later the ground settles with a second, smaller ring.
// A good block leaves a few short cracks; a clean block leaves the yard as it was. size: 1 a good block, 2 a hit, 3 a heavy one.
FX_KINDS.m64Quake = (q, e, u, dt) => {
  const s = e.size, R = 10 + 8 * s, ry = R * 0.36, grow = easeOut(clamp(dt / 0.14, 0, 1)), f = u < 0.7 ? 1 : m64Stp(1 - (u - 0.7) / 0.3, 6);
  if (f <= 0) return; q.globalAlpha = f;
  if (s >= 2) {
    // the pressed oval: a faint shade inside, the near lip dark, the far lip catching the light
    const r = R * (0.5 + 0.5 * grow);
    for (let j = -Math.round(r * 0.36); j <= Math.round(r * 0.36); j++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (j / (r * 0.36 + 0.5)) ** 2))); q.globalAlpha = f * 0.28; m64Px(q, e.x - w, e.y + j, '#1c1430', w * 2 + 1, 1); }
    q.globalAlpha = f;
    for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r * 0.36; if (hash2(i, e.seed, 9) < 0.22) continue; m64Px(q, x, y, Math.sin(a) > 0.15 ? '#241a3a' : Math.sin(a) < -0.3 ? '#f4ecff' : '#4a3c62', 2, Math.sin(a) > 0.15 ? 2 : 1); }
  }
  // the cracks: each a jagged walk outward, flattened onto the floor, forking once
  const n = s >= 3 ? 11 : s === 2 ? 8 : 4;
  for (let k = 0; k < n; k++) {
    const a = k / n * TAU + (hash2(k, e.seed, 1) - 0.5) * 0.7, len = Math.round((s >= 2 ? 16 + 14 * s : 12) * (0.55 + 0.6 * hash2(k, e.seed, 2)) * grow);
    let x = e.x + Math.cos(a) * (s >= 2 ? R * 0.8 : 1), y = e.y + Math.sin(a) * (s >= 2 ? ry * 0.8 : 0.4), dx = Math.cos(a), dy = Math.sin(a) * 0.36;
    for (let j = 0; j < len; j++) {
      x += dx; y += dy; if (hash2(j, k, e.seed + 3) < 0.28) { const t = hash2(j, k, e.seed + 4) < 0.5 ? 1 : -1; x += -dy * t * 2; y += dx * t * 0.7; }
      m64Px(q, x, y, j < len * 0.6 ? '#241a3a' : '#4a3c62', j < len * 0.5 && s >= 2 ? 2 : 1, j < len * 0.25 && s >= 2 ? 2 : 1); if (j < len * 0.4 && s >= 2) m64Px(q, x, y - 1, '#e8dcf8');
      if (j === Math.round(len * 0.5) && hash2(k, e.seed, 5) < 0.6) { let fx = x, fy = y; const fa = a + (hash2(k, e.seed, 6) < 0.5 ? 0.7 : -0.7); for (let i = 0; i < len * 0.4; i++) { fx += Math.cos(fa); fy += Math.sin(fa) * 0.36; m64Px(q, fx, fy, '#4a3c62'); } }
    }
  }
  q.globalAlpha = 1;
};
FX_FLOOR.add('m64Quake');
// the ring of dust along the floor: it rolls out fast and slows, lifting as it thins
FX_KINDS.m64Wave = (q, e, u) => {
  const k = easeOut(u), r = e.r0 + (e.r1 - e.r0) * k, f = 1 - u; if (f <= 0) return;
  const n = Math.round(60 + r * 1.4), T = e.tones || ['#ffffff', '#e8dcf8', '#a898c0', '#5a4e6c'];
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + hash2(i, e.seed, 1) * 0.3; if (hash2(i, e.seed, 2) > f * 1.3) continue;
    const rr = r * (0.92 + 0.14 * hash2(i, e.seed, 3)), x = e.x + Math.cos(a) * rr, y = e.y + Math.sin(a) * rr * 0.34 - k * (3 + 9 * hash2(i, e.seed, 4)) * (Math.sin(a) < 0 ? 0.5 : 1);
    q.globalAlpha = Math.min(1, f * 1.4); m64Px(q, x, y, T[Math.min(T.length - 1, Math.floor(u * T.length + hash2(i, e.seed, 5)))], hash2(i, e.seed, 6) < 0.6 ? 3 : 2, hash2(i, e.seed, 7) < 0.5 ? 2 : 1);
  }
  q.globalAlpha = 1;
};
function m64QuakeAt(V, x, y, T, size, dir, seed) {
  // one crater to a spot: a second blow on someone already standing in one deepens it (and it stays that much longer); it
  // doesn't lay another on top (the three cuts of Three Doors left a black knot of cracks under them)
  const Q = (V._m64Q = (V._m64Q || []).filter(o => Fx.list.includes(o) && T >= o.t0 && T - o.t0 < o.life * 0.7)), old = Q.find(o => Math.abs(o.x - Math.round(x)) < 16 && Math.abs(o.y - Math.round(y) - 1) < 8);
  if (old) { old.size = Math.max(old.size, size); old.life = (T - old.t0 + 3) / 0.7; }
  else Q.push(Fx.kind('m64Quake', { x: Math.round(x), y: Math.round(y) + 1, size, t0: T, life: size >= 2 ? 4.2 : 2.6, seed }));
  if (size < 2) { Fx.dust({ x, y, dir, n: 3, t0: T, tones: M64C.dust }); return; }
  const R = 10 + 8 * size;
  Fx.kind('m64Wave', { x: Math.round(x), y: Math.round(y), r0: R * 0.6, r1: R * 3.1, t0: T, life: 0.5, seed: seed + 1 });
  Fx.kind('m64Wave', { x: Math.round(x), y: Math.round(y), r0: R * 0.4, r1: R * 1.9, t0: T + 0.16, life: 0.42, seed: seed + 2 });          // (the ground settling)
  Fx.kind('m64Chips', { x, y: y - 1, n: 8 + 6 * size, t0: T, life: 0.8, seed: seed + 3, floor: y + 1, speed: 80 + 30 * size, tones: ['#cfc0e2', '#8a7c9c', '#4a4058'] });
  V.shake = { t0: T, amp: 1.6 + 1.2 * size, dir, len: 0.34 };
  if (size >= 3 && Settings.motion !== 'reduced') V.punch = { t0: T, amp: 0.05, x, y: y - 20 };
  Sfx.play('m64Quake', 0, { big: size >= 3 });
}
SOUNDS.m64Quake = function (S, t, o) { const g = o && o.big ? 1 : 0.75;
  S.thump(t, { f0: 86, f1: 26, dur: 0.5, gain: 0.85 * g }); S.noise(t, 0.55, { filter: 'lowpass', f0: 700, f1: 90, gain: 0.3 * g, attack: 0.004 });
  S.thump(t + 0.16, { f0: 60, f1: 24, dur: 0.4, gain: 0.45 * g }); S.noise(t + 0.05, 0.4, { filter: 'bandpass', f0: 2200, f1: 700, q: 0.7, gain: 0.08 * g, attack: 0.01 }); };
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type !== 'land' || !e.act || e.act.actor.kind !== 'master' || !e.blow || e.blow.def.m64Key != null || e.blow.def.fire) return r;
    const h = e.blow.tgt || e.act.target, hv = h && this.of(h), av = this.of(e.act.actor); if (!hv || !av || h.side !== 'hero') return r;
    const g = e.grade, D = e.blow.def, heavy = (D.wt || 0) >= 9 || e.act.move.signature;
    const size = g === 'clean' ? 0 : g === 'good' ? 1 : heavy ? 3 : 2;
    if (size) m64QuakeAt(this, hv.x, hv.y, e.t, D.cut === 'yWood' ? Math.min(size, 1) : size, m64Dir(av.flip), Math.round(e.t * 53) & 255);
    return r;
  };
}

// ---------------------------------------------------------------- how he comes on (2026-12-18)
// He was simply there. Now he is there as he is in town, both hands on the end of the grip and the point planted, and
// doesn't move for a while. Then he lifts the sword free, and sets the point down again in his low guard: one board
// cracks under it. Small, and the yard feels it.
ARRIVE.master = {
  len: 2.7, there: true,
  keys: [[0, 'lean', 0], [1.0, 'lean', 0], [1.62, 'ready', 0.6], [1.76, 'ready', 0], [2.06, 'm64Low', 0.3, 'in'], [2.7, 'm64Low', 0]],
  cues: [[1.04, () => Sfx.play('m64Hush')],
    [2.06, (V, v, t) => { const d = V.dirOf(v.u), x = Math.round(v.u.x + d * 19), y = v.u.y;
      Fx.kind('m64Crack', { x, y: y + 1, n: 4, len: 11, t0: t, life: 3.4, seed: 5, floor: true });
      Fx.kind('m64Wave', { x, y, r0: 4, r1: 30, t0: t, life: 0.4, seed: 6 });
      Fx.dust({ x, y, dir: d, n: 5, t0: t, tones: M64C.dust }); V.shake = { t0: t, amp: 1.8, dir: d, len: 0.22 }; Sfx.play('m64Quake'); }]],
};
