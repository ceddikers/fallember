'use strict';
// THE SECRET BOSS (plan 51, section 5): THE SECOND HEAL, as it is shown. Rules: nobody2-moves.js (F.nobGrab, F.nobFake with two: true). Loads after nobody2-more.js.
//
// No fall this time, and no song. Your last hit lands, and it has stopped: it is between two of his fingers, and he isn't looking. Everything it had goes past
// him: the road is torn open on both sides of where he stands, off the edge of the stage. He looks at you. His bar drops in, runs out, and stays out, for long
// enough to believe it. He squeezes, and all of it is back. Then he lets you have your weapon, and you slide all the way home with it.
// He looks at that hand. He looks at the other pocket. "Both, then." It comes out slowly, and the stones come up off the road. The hands touch, and come apart
// with the black strung between them, and it snaps. BOTH HANDS.
//
// While it runs the fight stands still. G = F.nobFake: { t0, a: the move he stopped (null after an ultimate), b: its last blow, hp, by: whoever it was }.
// Times are seconds after the catch.
const NobBoth = (function () {
  const T = { look: 0.62, bar: 0.8, run: 1.2, gone: 1.5, sq: 2.1, full: 2.34, let: 2.85, home: 3.6, see: 3.8, pk: 4.45, say: 4.65, out: 5.4, free: 6.05, join: 6.65, pull: 7.05, wide: 7.75, snap: 8.15, title: 8.3, end: 10.05 };
  const D = { x: 13, y: -32 }, OIL = ['#58e8b4', '#f080c8', '#6a8cf8'], oil = i => OIL[((i % 3) + 3) % 3], R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  { const P = NOB_POSES, H = { pk: 0, gl: 1, pl: 1 }, A = (...o) => Object.assign({}, NOB_BASE, H, ...o), B = (...o) => A({ pl: 0 }, ...o);
    P.ctHit = A({ rHx: D.x, rHy: D.y, fk: 0.75, ey: 1, tip: 6, rt: -3, ff: 6, fb: -6, cl: 1.5 }); P.ctHold = A(P.ctHit, { cl: 0.35, tip: 8 }); P.ctSee = A(P.ctHold, { ey: 2, tip: 2, cl: 0.2 }); P.ctSq = A(P.ctSee, { tip: 10, rt: 0, cl: 0.75 });
    P.ctWd = A(P.ctSee, { rt: -8, tip: 6, hx: -2, cl: 0.3, fk: 0.75 }); P.ctFl = A({ rHx: 21, rHy: -34, fk: 1, rt: 12, hx: 3, ff: 10, fb: -7, drop: 2, tip: -4, ey: 2, cl: 1.4 });
    P.bhSee = A({ rHx: 11, rHy: -37, fk: 0.2, tip: 10, rt: 2, cl: 0.15 }); P.bhSeeB = A(P.bhSee, { rHx: 12, rHy: -36, fk: 0.8, tip: 12 });
    P.bhPk = A({ rHx: -8, rHy: -21, tip: 24, rt: 6, lean: 1, cl: 0.1, co: 0.4 }); P.bhGo = A(P.bhPk, { pl: 0.8, lHx: 8, lHy: -24, sh: -1.5, cl: 0.3 });
    P.bhOut = B({ rHx: -9, rHy: -20, lHx: 12, lHy: -24, tip: 16, rt: 2, cl: 0.55 }); P.bhUp = B({ rHx: -9, rHy: -20, lHx: 13, lHy: -40, tip: 0, rt: -3, cl: 0.7 }); P.bhUpB = B(P.bhUp, { lHx: 15, lHy: -37, tip: 6 });
    P.bhJn = B({ rHx: 12, rHy: -30, lHx: 15, lHy: -33, rt: 10, tip: 12, drop: 3, ff: 8, fb: -7, ey: 1, cl: 0.5 }); P.bhPl = B({ rHx: 11, rHy: -18, lHx: 15, lHy: -43, rt: -4, tip: 0, drop: 1, ff: 9, fb: -8, ey: 1, cl: 0.9 }); P.bhWd = B(P.bhPl, { rHx: 10, rHy: -14, lHx: 16, lHy: -48, rt: -8, tip: -8, ey: 0, cl: 1.1 });
    P.bhSn = B({ rHx: -17, rHy: -21, lHx: 19, lHy: -22, rt: 6, tip: 0, drop: 4, ff: 11, fb: -11, ey: 2, cl: 1.6 }); P.bhSt = B({ rHx: -9, rHy: -20, lHx: 11, lHy: -21, tip: 4, ey: 2, cl: 0.35, ff: 6, fb: -6 }); }
  const K = [[0, 'ctHit', 0], [0.16, 'ctHit', 0], [0.6, 'ctHold', 0.44, 'out'], [T.look, 'ctHold', 0], [T.look + 0.14, 'ctSee', 0.14], [T.sq - 0.12, 'ctSee', 0], [T.sq, 'ctSq', 0.1, 'in'], [T.full + 0.1, 'ctSq', 0], [T.let - 0.1, 'ctWd', 0.28], [T.let, 'ctFl', 0.09, 'in'], [T.let + 0.3, 'ctFl', 0], [T.see + 0.1, 'bhSee', 0.4], [T.see + 0.3, 'bhSeeB', 0.14], [T.see + 0.48, 'bhSee', 0.14], [T.pk - 0.08, 'bhSee', 0], [T.pk + 0.2, 'bhPk', 0.28], [T.out - 0.1, 'bhPk', 0],
    [T.out + 0.2, 'bhGo', 0.3], [T.free - 0.12, 'bhOut', 0.34], [T.free + 0.14, 'bhUp', 0.24], [T.free + 0.28, 'bhUpB', 0.12], [T.free + 0.42, 'bhUp', 0.12], [T.join, 'bhJn', 0.2, 'in'], [T.pull, 'bhJn', 0], [T.wide, 'bhPl', 0.7], [T.snap - 0.05, 'bhWd', 0.35], [T.snap + 0.02, 'bhSn', 0.07, 'in'], [T.snap + 0.6, 'bhSn', 0], [T.snap + 1.1, 'bhSt', 0.5], [T.end, 'bhSt', 0]].map(k => ({ t: k[0], pose: k[1], in: k[2] || 0, ease: k[3] }));
  const CUES = [[0, 'nbTick'], [0.03, 'nbPast'], [T.bar + 0.16, 'nobBarIn'], [T.run, 'nbRun'], [T.sq, 'nobGrab'], [T.sq + 0.02, 'nbBack'], [T.let, 'nobFlickS'], [T.let + 0.06, 'nobSkid'], [T.out, 'nobCloth'], [T.out + 0.1, 'nobRise'], [T.free - 0.1, 'nobWet'], [T.free + 0.14, 'nobCloth'], [T.free + 0.3, 'nobCloth'], [T.join, 'nobCatch'], [T.pull + 0.05, 'nbString'], [T.snap, 'nbSnap'], [T.snap + 0.02, 'nobQuake'], [T.title, 'nobTitle']];
  const live = () => { const F = typeof View !== 'undefined' && View.F; return F && F.nobFake && F.nobFake.two ? F.nobFake : null; }, boss = v => v.u.side === 'enemy' && v.art === ART.nobody;

  // ------------------------------------------------ one step of it (called for fightUpdate)
  function step(F, G) {
    const u = nobOf(F), v = View.of(u), s = F.t - G.t0; if (!v) { nobLetGo(F); nobForm3(F); return; } const d = View.dirOf(u);
    if (G.c == null) {
      G.c = G.n = 0; G.hv = View.of(G.by); G.held = null; G.mode = G.a && grips(G) ? 'blade' : 'shot'; if (G.mode === 'shot' && G.a && G.by.kind === 'archer') G.arrow = true;
      for (const road of [1, 0]) Fx.kind('nbWake', { x: u.x, y: u.y, d: -d, road, t0: F.t + 0.02, life: road ? 5.5 : 0.75 }); View.shake = { t0: F.t + 0.03, amp: 5, dir: -d, len: 0.3 }; v.nobPt = v.nobDg = v.hit = null;
      for (let i = 0; i < 5; i++) for (const q of [1, -1]) Fx.dust({ x: u.x - d * (14 + 30 * i), y: u.y + q * (4 + 5 * i), dir: -d, n: 5, t0: F.t + 0.03 + 0.025 * i });
      if (!G.a) for (const q of [1, -1]) for (let i = 0; i < 3; i++) Fx.dust({ x: u.x + q * 9 * i, y: u.y, dir: q, n: 9, t0: F.t + 0.03 * i });
      Fx.kind('nbHeld', { G, v, t0: F.t, life: 4 }); Fx.kind('nbStones', { G, u, t0: F.t + T.out, life: 4.2 }); Fx.kind('nbStrings', { G, v, t0: F.t + T.join, life: 2.2 });
    }
    while (G.c < CUES.length && s >= CUES[G.c][0]) Sfx.play(CUES[G.c++][1]);
    const puff = (x, y, q, n) => Fx.dust({ x, y, dir: q, n, t0: F.t });
    if (s >= T.let && G.n < 1) {
      G.n = 1; if (G.mode === 'blade') { const w = G.hv; G.from = { p: Object.assign({}, w.p), x: w.x, y: w.y, up: -(w.lift || 0) }; nobLetGo(F); for (let i = 0; i < 6; i++) Fx.dust({ x: lerp(w.x, w.u.x, i / 6), y: w.u.y, dir: -d, n: 4, t0: F.t + 0.1 + 0.05 * i }); View.shake = { t0: F.t, amp: 4, dir: d, len: 0.2 }; }
    }
    if (s >= T.home && G.n < 2) { G.n = 2; nobLetGo(F); }
    if (s >= T.snap && G.n < 3) { G.n = 3; View.shake = { t0: F.t, amp: 10, down: true, len: 0.45 }; Fx.kind('nbGust', { x: u.x, y: u.y, t0: F.t, life: 0.8 }); Fx.kind('nobCrack', { x: u.x, y: u.y + 1, r: 74, n: 7, seed: 12, t0: F.t, life: 2.2 }); for (let j = 0; j < 6; j++) for (const q of [1, -1]) puff(u.x + q * (8 + 24 * j), u.y + 4 * Math.sin(j * 2), q, 6); }
    u.hp = Math.max(1, Math.round(u.hpMax * fill(G, s))); v.hpLag = u.hp; if (s >= T.end) { u.hp = u.hpMax; nobForm3(F); }
  }
  const bit = G => Math.max(0.06, G.hp / nobOf(View.F).hpMax), fill = (G, s) => (s < T.run ? bit(G) : s < T.sq ? bit(G) * (1 - smooth(clamp((s - T.run) / (T.gone - T.run), 0, 1))) : easeOut(clamp((s - T.sq) / (T.full - T.sq), 0, 1)));

  // ------------------------------------------------ what he has hold of
  // However the last swing got there, it ends as the same picture: the blade straight out at him, stopped, the point of it in his fingers (HELD: which of their
  // own poses that is). It is drawn in under the light of the swing, so nobody sees it change
  const HELD = { hero: 'counter', duelist: 'thHi' }, heldPose = v => v.art.poses[HELD[v.u.kind]];
  const grips = G => { const v = G.hv; return !!(v && G.b && HELD[v.u.kind] && heldPose(v) && v.art.edge && !G.a.move.ranged && (poseAt(actionKeys(G.a), v.art.poses, v.art.rest, G.b.L).adv || 0) > 0.5); };
  // where along it, from him: the fingers at his reach, and whoever holds the other end as far back as it is long
  function hold(G) { if (G.held) return G.held; const b = nobOf(View.F), e = G.hv.art.edge(heldPose(G.hv)), q = e.reduce((m, n) => (n.x > m.x ? n : m)), o = e.reduce((m, n) => (n.x < m.x ? n : m)), z = saiMix(q, o, 0.14); return (G.held = { x: Math.round(b.x + View.dirOf(b) * (D.x + 3 + z.x)), y: b.y, hx: D.x, hy: clamp(z.y + 1, -44, -17) }); }
  // they try to have it back: twice, and it doesn't move
  const tug = s => castBump(s, 1.0, 1.22, 0.07, 0.07) + castBump(s, 1.62, 1.98, 0.08, 0.1);
  const handAt = (v, far) => { const p = v.p, G = nobRig(p), h = far ? G.handL : G.hand, f = v.flip ? -1 : 1; return { x: v.x + f * h.x, y: v.y + (v.lift || 0) + h.y }; };

  // ------------------------------------------------ where everybody is, and in what pose
  function where(v, t) {
    const G = live(); if (!G || G.c == null) return null; const s = t - G.t0;
    if (v === G.hv && G.mode === 'blade') {
      if (!G.from) { const H = hold(G), k = easeOut(clamp(s / 0.09, 0, 1)), c = tug(s); return { x: Math.round(lerp(v.x, H.x, k) + View.dirOf(nobOf(View.F)) * c * 1.4 + (c > 0.5 ? Math.floor(t * 30) % 2 : 0)), y: Math.round(lerp(v.y, H.y, k)), up: Math.round(-(v.lift || 0) * (1 - k)), flip: false }; }
      const k = clamp((s - T.let) / (T.home - T.let + 0.2), 0, 1), e = 1 - Math.pow(1 - k, 2.4), F = G.from; if (k < 1) return { x: Math.round(lerp(F.x, v.u.x, e)), y: Math.round(lerp(F.y, v.u.y, e)), up: Math.round(F.up * (1 - Math.min(1, k * 3) ** 2)) };
    }
    const z = s - T.snap; return z > 0 && z < 1.5 && v.u.side === 'hero' && !v.u.down ? { x: v.x + Math.round(View.dirOf(nobOf(View.F)) * 15 * easeOut(clamp(z / 0.2, 0, 1)) * (1 - smooth(clamp((z - 0.6) / 0.8, 0, 1)))), y: v.y, up: 0 } : null;
  }
  function body(v, p, t) {
    const G = live(); if (!G || G.c == null) return; const s = t - G.t0, P = poseAt(K, NOB_POSES, 'ctHit', s), H = G.held; if (!G.p0) G.p0 = Object.assign({}, p); for (const c in P) if (c in p) p[c] = P[c]; p.fl = NOB_BASE.fl; p.adv = 0; p.ya = p.du = 0; p.roll = 0; v.ord = { t, y: v.u.y + 1 };
    if (H && s < T.let - 0.07) { p.rHx = H.hx; p.rHy = H.hy; } p.hx += 0; if (s > T.out && s < T.snap) p.cl += 0.15 * Math.sin(t * 17) * clamp((s - T.out) / 1.5, 0, 1); if (s < 0.5) { p.hx -= 2 * Math.exp(-9 * s) * Math.cos(s * 46); }
  }

  // ------------------------------------------------ his bar: in, out, and back
  const BW = 260, BX = AW / 2 - BW / 2, BY = 44;
  function bar(g, G, s, N, t) {
    const q = s - T.bar; if (q < 0 || s > T.see + 0.6) return; const away = clamp((s - T.see - 0.2) / 0.35, 0, 1), y = Math.round(BY + (q < 0.16 ? lerp(-74, 0, (q / 0.16) ** 2) : -7 * Math.exp(-9 * (q - 0.16)) * Math.abs(Math.sin((q - 0.16) * 18))) - 80 * away * away), j = s > T.full && s < T.full + 0.3 ? Math.round(5 * Math.exp(-12 * (s - T.full)) * Math.cos((s - T.full) * 60)) : 0, x = BX + j, f = fill(G, s), w = Math.round(BW * f);
    slab(g, x - 16, y - 15, BW + 34, 32, 9, 'rgba(14,10,11,0.94)'); R(g, HY.hot[3], x - 7, y - 15, BW + 22, 1); uiText('???', x, y - 6, { color: CREAM, edge: 'line', track: 1 }); NobRise.eyes(g, x + BW - 63, y - 8, N, t); R(g, '#0a0607', x - 1, y - 1, BW + 2, 9); R(g, '#1a1214', x, y, BW, 7); R(g, '#2a1e20', x, y, BW, 1);
    if (s < T.sq) { R(g, '#d24a38', x, y, w, 7); R(g, '#f09a78', x, y, w, 1); return; }
    for (let i = 0; i < w; i++) { const e = w - i + 6 * Math.sin(i * 0.3 + t * 8), wet = s < T.full + 0.75 && i > BW * smooth(clamp((s - T.full - 0.15) / 0.6, 0, 1)) + 5 * Math.sin(i * 0.4) - 6; if (wet) { R(g, '#0d0d14', x + i, y, 1, 7); R(g, oil(Math.floor((i * 0.5 - t * 40) / 9)), x + i, y + 3 + 2 * Math.sin(i * 0.22 - t * 12), 1, 2); R(g, oil(Math.floor((i * 0.5 - t * 40) / 9) + 1), x + i, y, 1, 1); if (e < 4 && s < T.full) R(g, '#ffffff', x + i, y, 1, 7); } else { R(g, '#d24a38', x + i, y, 1, 7); R(g, '#f09a78', x + i, y, 1, 1); R(g, '#82241c', x + i, y + 6, 1, 1); } }
  }
  // out of what he is squeezing, up, and into the end of the bar
  function stream(g, G, s, v) {
    const k = (s - T.sq) / 0.3; if (k < 0 || k > 1.5 || !v.p) return; const h = handAt(v), A = View.toUI(h.x, h.y), B = { x: BX + 2, y: BY + 4 }, C = { x: lerp(A.x, B.x, 0.75), y: A.y - 4 }, at = z => ({ x: (1 - z) * (1 - z) * A.x + 2 * z * (1 - z) * C.x + z * z * B.x, y: (1 - z) * (1 - z) * A.y + 2 * z * (1 - z) * C.y + z * z * B.y });
    const a = clamp((k - 0.5) / 0.9, 0, 1), b = clamp(k / 0.45, 0, 1); for (let z = a; z < b; z += 0.004) { const p = at(z), w = 1.6 + 1.6 * Math.sin(z * 9 - s * 40) * 0.5 + 1.4 * (1 - z); R(g, '#0a0a12', p.x - w, p.y - w, Math.round(w * 2), Math.round(w * 2)); } for (let z = a; z < b; z += 0.006) { const p = at(z); R(g, oil(Math.floor((z * 26 - s * 30))), p.x - 1, p.y - 1 + Math.sin(z * 30 - s * 50), 2, 1); }
  }
  function say(g, s, v) { const q = s - T.say, n = Math.floor(q / 0.06), o = 1 - clamp((s - T.free - 0.35) / 0.25, 0, 1), W = 'Both, then.'; if (q < 0 || o <= 0) return; const p = View.toUI(v.x, v.y - 62), w = uiTextW(W, { font: 'M' }); g.save(); g.globalAlpha = o; uiText(W.slice(0, n), Math.round(p.x - w / 2), p.y, { font: 'M', n: 1, color: '#f4f2f6', edge: 'line' }); g.restore(); }
  function draw(t) { const G = live(); if (!G || G.c == null) return; const g = UI.g, s = t - G.t0, v = View.of(nobOf(View.F)); if (!v) return; stream(g, G, s, v); bar(g, G, s, View.F.nob, t); say(g, s, v); NobRise.drawTitle(g, s - T.title, 'BOTH HANDS'); }

  const NB_EL = { frost: ['#ffffff', '#b8f0f4', '#3fb0c8'], water: ['#ffffff', '#a8d8ff', '#3a78d8'], earth: ['#f4e8c8', '#c8a878', '#6a5038'], wind: ['#ffffff', '#d8f4dc', '#78c09a'], storm: ['#ffffff', '#f4e8ff', '#a878f0'], fire: ['#ffffff', '#ffd890', '#e86a28'], light: ['#ffffff', '#fff0b8', '#e8b040'] };
  Object.assign(FX_KINDS, {
    // everything the blow had, gone by him on both sides: two tears in the road that open away from each other, and the air over them
    nbWake(q, e, u, dt) {
      const L = e.d > 0 ? AW - e.x + 30 : e.x + 30, g = easeOut(clamp(dt / 0.22, 0, 1)), o = clamp((e.life - dt) / 1.2, 0, 1);
      if (e.road) { for (const side of [1, -1]) for (let x = 12; x < L * g; x += 2) { const h = hash2(Math.floor(x / 6), side + 2, 5); if (hash2(Math.floor(x / 4), side, 8) > o * 1.4) continue; const y = e.y + side * (3 + x * 0.16) + Math.round(3 * h - 1.5), w = Math.max(1, Math.round((2 + 4 * h) * Math.min(1, x / 60))), X = Math.round(e.x + e.d * x); R(q, '#7d68a2', X, y - 1, 2, 1); R(q, '#0e0918', X, y, 2, w); R(q, '#4c3d68', X, y + w, 2, 1); if (hash2(x, side, 3) > 0.9) { R(q, '#14101c', X - 1, y - 4 - 3 * h, 4, 4); R(q, '#a09aac', X, y - 3 - 3 * h, 2, 2); } } return; }
      const C = ['#ffffff', '#d8d4e0', '#a8a4b8', '#5e5a72']; for (let i = 0; i < 20; i++) { const side = i % 2 ? 1 : -1, r = hash2(i, 6, 2), h = 4 + 62 * hash2(i, 2, 9), b = L * easeOut(clamp(dt / (0.2 + 0.12 * r), 0, 1)) * (0.8 + 0.4 * r), a = L * clamp((dt - 0.06 - 0.15 * r) / 0.45, 0, 1) * 1.2; for (let x = 10 + a; x < b; x += 5) { if (hash2(Math.floor(x / 14), i, 4) < 0.3 + 0.5 * u) continue; const lane = side * (3 + x * 0.16), y = e.y + lane - h * (0.35 + x / L * 0.8) + (side < 0 ? -8 : 4); R(q, i % 9 === 4 ? oil(i) : C[Math.min(3, Math.floor(r * 2 + x / L * 1.5 + u))], e.x + e.d * x - (e.d < 0 ? 5 : 0), y, 5, r > 0.7 && u < 0.5 ? 2 : 1); } }
    },
    // what is between the two fingers: the end of your blade (a glint where he has it), your arrow, or the last of whatever you threw
    nbHeld(q, e, u, dt) {
      const G = e.G, v = e.v; if (live() !== G) { e.life = 0; return; } const s = View.F.t - G.t0; if (!v.p) return; const h = handAt(v), f = v.flip ? -1 : 1, X = h.x + f * 4, Y = h.y - 1;
      if (s < 0.1) for (const [a, b] of [[7, 1], [1, 7]]) R(q, '#ffffff', X - a, Y - b, a * 2 + 1, b * 2 + 1 > 3 ? b * 2 + 1 : 1);
      if (G.mode === 'blade') { if (s < T.let) { R(q, '#f8dcc4', X - f, Y - 2, 2, 1); R(q, '#dcae94', X - f, Y + 1, 2, 1); if (s > T.sq) for (let i = 0; i < 6; i++) { const z = ((s - T.sq) * 3 + i / 6) % 1; R(q, oil(i), X + f * z * 26, Y + 2 * Math.sin(i * 2 + z * 5), 2, 1); } } return; }
      if (G.arrow) { const dn = s - T.sq - 0.06; if (dn < 0) { const j = s < 0.3 ? Math.sin(s * 120) * 3 * (1 - s / 0.3) : 0; for (let i = -2; i < 27; i++) R(q, '#c8a878', X + f * i, Y + Math.round(j * Math.max(0, i) / 24), 1, 1); for (const [i, w] of [[-5, 1], [-4, 1], [-3, 3]]) R(q, '#e8e4f0', X + f * i, Y - (w >> 1), 1, w); for (const [i, w] of [[21, 3], [22, 5], [24, 5], [26, 5]]) R(q, i === 24 ? '#8fc06a' : '#d8e8c8', X + f * i, Y - (w >> 1) + Math.round(j), 1, w); } else for (const [k, a, b, m] of [[0, -5, 9, 1], [1, 10, 26, -1]]) { const z = dn, fl = v.u.y - 1, y = Math.min(fl, Y - 40 * z + 330 * z * z), an = y >= fl ? 0 : m * z * 11, o = clamp((2.2 - z) / 0.4, 0, 1); if (o <= 0) continue; q.globalAlpha = o; for (let i = 0; i < b - a; i++) R(q, i < 2 && !k ? '#e8e4f0' : '#c8a878', X + f * (a + m * -10 * z * (y >= fl ? 0.6 : 1)) + Math.cos(an) * f * i, y + Math.sin(an) * i, 1, 1); q.globalAlpha = 1; } return; }
      // a pinch of light, in the colour of whoever threw it; and then two threads of smoke
      const m = G.a && G.a.move, el = m && (m.el || G.b && G.b.def.el) || '', C = NB_EL[el] || { mage: ['#ffffff', '#ffd0e4', '#e878a8'], healer: ['#ffffff', '#fff0b8', '#e8b040'], duelist: ['#ffffff', '#d8c8ff', '#8a68e0'], hero: ['#ffffff', '#ffd890', '#e86a28'], archer: ['#ffffff', '#d8f0c0', '#6ab050'] }[G.by.kind] || ['#ffffff', '#e0dce8', '#a09ab0'], r = s < T.sq ? 5.5 - 1.5 * clamp(s / 0.4, 0, 1) + 0.7 * Math.sin(s * 23) : 4 * (1 - clamp((s - T.sq) / 0.12, 0, 1)), x = X + f * 2;
      // (ice, stone: the point of it, and it cracks to bits)
      if (el === 'frost' || el === 'earth') {
        const z = s - T.sq - 0.05; if (z < 0) { for (let i = -2; i < 17; i++) { const w = i < 3 ? (i + 3) * 1.1 : 5.5 * (1 - (i - 3) / 15) + (i % 4 === 0 ? 1.6 : 0), h = Math.max(1, Math.round(w)); R(q, C[2], x + f * (i - 3), Y - h, 1, h * 2 + 1); R(q, C[1], x + f * (i - 3), Y - h + 1, 1, h); if (i > 0 && i < 13) R(q, C[0], x + f * (i - 3), Y - Math.round(h * 0.4), 1, 1); } return; }
        if (z < 0.9) for (let i = 0; i < 14; i++) { const h = k => hash2(i, 3, k), y = Math.min(v.u.y + 3 * h(5), Y - 50 * h(1) * z + 360 * z * z); if (z > 0.6 + 0.3 * h(2)) continue; R(q, C[i % 3], x + f * ((i - 3) * 1.2 + (30 * h(4) - 10) * z), y, 1 + (i % 2), 2); } return;
      }
      if (r > 0.6) for (const [k, c] of [[1.5, C[2]], [1, C[1]], [0.5, C[0]]]) { const z = r * k; for (let y = -Math.round(z * 1.5); y <= Math.round(z); y++) { const w = y < 0 ? z * Math.sqrt(Math.max(0, 1 - (y / (z * 1.5)) ** 2)) * (1 + y / (z * 2.4)) : Math.sqrt(Math.max(0, z * z - y * y)); if (w > 0.4) R(q, c, x - w + (y < 0 ? Math.sin(s * 19 + y) * 0.8 : 0), Y + y, Math.max(1, Math.round(w * 2)), 1); } }
      const z = s - T.sq - 0.08; if (z > 0 && z < 1.3) for (const m of [0, 1]) for (let i = 0; i < 26; i++) { if (i > z * 60 || hash2(i, m, 2) < z * 0.8) continue; R(q, i < 8 ? '#c8c4d0' : '#8a8698', x + m * 2 + (1 + i * 0.22) * Math.sin(i * 0.33 + s * 5 + m * 2), Y - i - z * 12, 1, 1); }
    },
    // the road's stones, off it as the other hand comes out; and down, all of them at once, when the black snaps
    nbStones(q, e, u, dt) {
      const G = e.G, s = View.F.t - G.t0, up = T.snap; for (let i = 0; i < 20; i++) { const h = k => hash2(i, 14, k), x = e.u.x + (i - 9.5) * 20 + 12 * h(1), y = e.u.y - 14 + 36 * ((i * 7) % 20) / 19, w = 0.35 * Math.abs(i - 9.5) / 10 + 0.3 * h(3), r = smooth(clamp((s - T.out - w) / 2.1, 0, 1)) * (12 + 44 * h(4)) + 1.6 * Math.sin(s * 3.2 + i * 2), z = s - up, f = z > 0 ? z * z * 950 : 0, Y = Math.max(0, r - f); if (s - T.out < w) continue; const o = clamp((e.life - dt) / 0.4, 0, 1); q.globalAlpha = o; R(q, 'rgba(8,4,16,0.35)', x - 2, y, 4, 1); nobRock(q, x, y - 2 - Y, z > 0 ? i & 3 : Math.floor(s * 2 + i) & 3, i % 3 ? 1 : 0); q.globalAlpha = 1; }
    },
    // the black, strung between his hands
    nbStrings(q, e, u, dt) {
      const G = e.G, v = e.v, s = View.F.t - G.t0; if (live() !== G || !v.p) return; const A = handAt(v), B = handAt(v, true), gap = Math.hypot(B.x - A.x, B.y - A.y), z = s - T.snap, f = v.flip ? -1 : 1, N0 = { x: Math.abs(B.y - A.y) / (gap || 1) * f, y: Math.abs(B.x - A.x) / (gap || 1) };
      for (let i = 0; i < 6; i++) {
        const r = hash2(i, 5, 3), sag = (1 + 2 * i) * clamp(gap / 22, 0.1, 1) * (1 - 0.3 * clamp((s - T.pull) / 1, 0, 1)) + 1.4 * Math.sin(s * 21 + i * 2) * clamp(gap / 30, 0, 1) * 0.7, th = Math.max(1, (4.4 - 0.5 * i) * clamp(14 / (gap + 4), 0.25, 1)), n = Math.max(2, Math.ceil(gap)), bk = 0.35 + 0.3 * r;
        for (let j = 0; j <= n; j++) {
          const k = j / n; const o = sag * 4 * k * (1 - k) - 3 * (1 - Math.abs(2 * k - 1)); let x = lerp(A.x, B.x, k) + N0.x * o, y = lerp(A.y, B.y, k) + N0.y * o;
          if (z > 0) { if (z > 0.3) continue; const l = k < bk, at = l ? A : B, kk = l ? k / bk : (1 - k) / (1 - bk), len = 1 - clamp(z / 0.3, 0, 1); if (kk > len) continue; const an = (l ? 1 : -1) * Math.sin(kk * 7 - z * 40 + i) * 7 * kk; x = at.x + (x - at.x) * len; y = at.y + (y - at.y) * len + an; }
          const w = Math.max(1, Math.round(th * (1 - 0.62 * 4 * k * (1 - k)) + (j < 3 || j > n - 3 ? 1 : 0))); R(q, '#07070c', x - (w >> 1), y - (w >> 1), Math.max(1, w), Math.max(1, w)); if (i % 2 === 0 || (j + i * 5 + Math.floor(s * 30)) % 11 < 4) R(q, z > -0.06 ? '#ffffff' : oil(i + Math.floor((j + s * 30) / 9)), x + (N0.x ? f * (w >> 1) : 0), y - (N0.y > 0.5 ? w >> 1 : 0), 1, 1);
        }
      }
      for (const h of [A, B]) if (z < 0.3) { R(q, '#07070c', h.x - 2, h.y - 2, 5, 4); R(q, oil(Math.floor(s * 9)), h.x - 1, h.y - 2, 3, 1); }
    },
    // when it snaps: the air goes flat out along the road, both ways, low and fast
    nbGust(q, e, u, dt) { const C = ['#ffffff', '#c8c4d4', '#7a7690']; for (const d of [1, -1]) for (let i = 0; i < 22; i++) { const r = hash2(i, d + 3, 6), y = e.y + 12 - 62 * hash2(i, d + 1, 4) ** 1.6, v = 900 + 700 * r, b = v * Math.max(0, dt - 0.06 * r), a = Math.max(6, b - (70 + 130 * r) * (1 - u * 0.5)); for (let x = a; x < b; x += 4) { if (hash2(Math.floor(x / 11), i, d + 5) < 0.2 + 0.6 * u) continue; R(q, i % 8 === 3 ? oil(i) : C[Math.min(2, Math.floor(r * 2 + u * 2))], e.x + d * x - (d < 0 ? 4 : 0), y, 4, r > 0.75 && u < 0.4 ? 2 : 1); } } },
  });
  for (const k of ['nbWake', 'nbStones']) FX_FLOOR.add(k);

  if (typeof View !== 'undefined') {
    const s0 = ART.nobody.state; ART.nobody.state = function (v, p, t, a) { s0.call(this, v, p, t, a); body(v, p, t); };
    const dt0 = View.dispTime; View.dispTime = function (a, t) { const G = live(); return G && G.a === a && G.mode === 'blade' && a ? a.blows[Math.max(0, a.bi - 1)].L : dt0.call(this, a, t); };
    const c0 = View.camTarget; View.camTarget = function (t) {
      const G = live(), c = c0.call(this, t); if (!G || G.c == null || Settings.motion === 'reduced') return c; const s = t - G.t0, u = nobOf(View.F), d = View.dirOf(u), near = G.mode === 'blade' ? 26 : 14; if (s < T.let - 0.1) return { x: u.x + d * near, y: u.y - 46, z: 2.5 }; if (s < T.see - 0.1) return { x: (u.x + G.by.x) / 2, y: u.y - 34, z: 1.35 }; if (s < T.snap - 0.03) return { x: u.x + d * 4, y: u.y - 44, z: 2.3 }; return { x: AW / 2, y: AH / 2, z: 1 };
    };
    const p0 = View.poseOf; View.poseOf = function (v, t) {
      const r = p0.apply(this, arguments), G = live(); if (!G || G.c == null || v !== G.hv || G.mode !== 'blade') return r;
      const num = (Q, f) => { for (const c in Q) if (typeof Q[c] === 'number' && c !== 'adv' && c !== 'bk') Q[c] = f(c, Q[c]); return Q; };
      if (!G.from) { const P = heldPose(v), k = smooth(clamp((t - G.t0) / 0.09, 0, 1)); r.p = num(Object.assign({}, r.p), (c, q) => { if (c === 'roll') return lerp(((q + 180) % 360 + 360) % 360 - 180, 0, k); const z = typeof P[c] === 'number' ? P[c] : q; return lerp(q, z, k); }); r.dx = r.dy = r.dz = 0; r.smear = null; return r; }
      const s = t - G.t0 - T.let, H = v.art.poses.hurt, k = smooth(clamp(s / 0.1, 0, 1)), w = smooth(clamp((s - 0.42) / 0.4, 0, 1)); if (w >= 1) return r;
      const Q = Object.assign({}, r.p); for (const c in Q) if (typeof Q[c] === 'number' && typeof G.from.p[c] === 'number' && c !== 'adv') { const h = H && typeof H[c] === 'number' ? lerp(Q[c], H[c], 0.75) : Q[c]; Q[c] = lerp(lerp(G.from.p[c], h, k), Q[c], w); } r.p = Q; r.smear = null; return r;
    };
    const hook = () => { if (View.posHook && View.posHook.nb2) return; const h0 = View.posHook, h = function (v, t) { return (live() ? where(v, t) : null) || (h0 ? h0.call(this, v, t) : null); }; if (h0) for (const k in h0) h[k] = h0[k]; h.nb2 = true; View.posHook = h; };
    const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
    const on0 = View.on; View.on = function (e) { if (e.type === 'land' && e.nobCaught) return; return on0.call(this, e); };
    const d0 = HeroFx.drawUI; HeroFx.drawUI = function (t) { const r = d0.apply(this, arguments); draw(t); return r; };
  }
  Object.assign(SOUNDS, {
    // two fingers on steel: one small dry tick, with nothing after it. Then what it had in it goes by
    nbTick(S, t) { S.burst(t, { dur: 0.025, f: 3400, q: 6, gain: 0.3 }); S.tone(t, 0.5, { type: 'sine', f0: 2640, f1: 2610, gain: 0.05, attack: 0.001 }); S.thump(t, { f0: 150, f1: 90, dur: 0.06, gain: 0.25 }); },
    nbPast(S, t) { S.swish(t, { dur: 0.75, f0: 1800, fp: 700, f1: 120, q: 0.6, gain: 0.34, peak: 0.12, pan: 0.5 }); S.thump(t + 0.02, { f0: 100, f1: 30, dur: 0.6, gain: 0.45 }); for (let i = 0; i < 7; i++) S.burst(t + 0.05 + i * 0.05, { dur: 0.06, f: 500 + 240 * ((i * 3) % 4), q: 1.2, gain: 0.2 * (1 - i / 9) }); },
    nbRun(S, t) { S.tone(t, 0.3, { type: 'triangle', f0: 620, f1: 120, gain: 0.1, attack: 0.005 }); S.thump(t + 0.3, { f0: 90, f1: 50, dur: 0.2, gain: 0.3 }); },
    nbBack(S, t) { S.swish(t, { dur: 0.28, f0: 200, fp: 1500, f1: 2600, q: 1.4, gain: 0.26, peak: 0.85, pan: -0.2 }); S.tone(t, 0.24, { type: 'sawtooth', f0: 90, f1: 720, gain: 0.06, attack: 0.02 }); S.thump(t + 0.24, { f0: 170, f1: 60, dur: 0.18, gain: 0.45 }); S.burst(t + 0.24, { dur: 0.05, f: 1500, q: 2, gain: 0.3 }); },
    nbString(S, t) { S.tone(t, 1.05, { type: 'sawtooth', f0: 62, f1: 196, gain: 0.05, attack: 0.1 }); S.tone(t, 1.05, { type: 'triangle', f0: 124, f1: 415, gain: 0.06, attack: 0.2 }); S.swish(t, { dur: 1.05, f0: 300, fp: 900, f1: 1400, q: 3, gain: 0.08, peak: 0.9, pan: 0 }); },
    nbSnap(S, t) { for (let i = 0; i < 4; i++) S.burst(t + i * 0.012, { dur: 0.04, f: 2200 - 350 * i, q: 1.6, gain: 0.35 }); S.swish(t, { dur: 0.6, f0: 900, fp: 2600, f1: 200, q: 0.6, gain: 0.35, peak: 0.1, pan: -0.2 }); },
  });
  return { step, T };
})();
