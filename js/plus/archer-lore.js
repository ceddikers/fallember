'use strict';
// THE ARCHER'S LORE, ROUND TWO (plan 29, docs/plan/29-archer-lore.md). The user, 2026-12-09: lore from "elites bosses
// and normal enemies that have something unique they do", each with new animations ("dont reuse old animations and
// create new ones since you have a better idea of what i like"). Each move: her own take on the enemy's trick, drawn
// and let go on the notch like all her shots, with poses and effects of its own.
//
// Data first (MOVES, LORE), then the page: poses, effects, sounds.

// ---------------------------------------------------------------- 1. Tether Shot (the Sackhead's Yo-Yo Roll)
// The Sackhead bowls its millstone past you on a rope and yanks it back into you from behind. Hers: she knots a cord to
// an arrow and shoots it low through the target and into the ground behind it. The cord now runs through it. Her second
// draw is the haul: she winds the cord round her forearm, leaning back as it goes taut, and on the notch throws her whole
// weight back. The arrow rips out of the ground and tears back through it tail first, and she snatches it out of the air.
Object.assign(MOVES, {
  tetherShot: {
    name: 'Tether Shot', who: 'archer', lore: 'sackhead', ranged: true, cost: 2, delay: 1.1, kind: 'hold', noCut: true, ts: true,
    hint: 'A corded arrow through the targeted enemy into the ground. Then haul it back through.',
    note: 'Two hits. The haul back can\'t miss.',
    lead: [[0.2, 'tsKnot', 0.14], [0.42, 'tsKnot2', 0.1]],
    blows: [
      { at: 1.24, input: 'hold', wt: 8, str: 1.7, shaft: true, ts: 1, wind: -0.8, sfx: 'draw', notch: 0.62,
        keys: [[-0.78, 'tsDraw', 0.2], [-0.05, 'tsFull', 0.58], [0, 'tsLoose', 0.045, 'in'], [0.1, 'tsLooseF', 0.08, 'out'], [0.24, 'tsGrab', 0.12], [0.42, 'tsBrace', 0.16]] },
      { at: 2.5, input: 'hold', wt: 14, str: 2.6, shaft: true, ts: 2, noEvade: true, wind: -0.74, sfx: 'draw', notch: 0.48,
        keys: [[-0.72, 'tsWind', 0.14], [-0.5, 'tsWind2', 0.16], [-0.3, 'tsWind', 0.12], [-0.05, 'tsHaul', 0.24], [0, 'tsYank', 0.05, 'in'], [0.12, 'tsYankF', 0.1, 'out'], [0.26, 'tsCatch', 0.1, 'in'], [0.46, 'tsTwirl', 0.16]] },
    ],
    tail: [[0.72, 'tsStow', 0.18], [0.98, 'idle', 0.22]], end: 1.02,
  },
});

LORE.sackhead = { name: 'Sackhead', from: 'sqRoll', move: 'tetherShot', says: 'Rope it through, pull it back. Easy.' };

// (her prompt line, as on her other shots: js/plus/archer.js gives it to the moves loaded before this file)
for (const id of ['tetherShot']) if (!MOVES[id].prompt) MOVES[id].prompt = a => (a.done ? '' : 'Hold Space or the left button to draw · let go on the bright notch');

// ---------------------------------------------------------------- the page
if (typeof document !== 'undefined' && typeof ARCH_POSES !== 'undefined') {
  const P = ARCH_POSES, cp = o => castPose(o), ART_A = ART.archer;
  const ADD = { roll: 0, piv: 20, jy: 0, ha: 0, haA: 0 };

  // --- Tether Shot. The knot: the bow tucked down along her leg, both hands up at her chest, the arrow across them
  P.tsKnot = cp({ ff: 4, fb: -3, drop: 1, lean: 1, tip: 6, lEx: 4, lEy: -17, lHx: 5, lHy: -14, wa: 16, pull: 0, wk: 0, rEx: -3, rEy: -18, rHx: 3, rHy: -22, ha: 1, haA: -8, glow: 0 });
  //   pulled tight: the hands thrown apart, elbows out, chin up
  P.tsKnot2 = cp({ ff: 5, fb: -4, drop: 1, lean: -1, tip: -2, lEx: 6, lEy: -18, lHx: 7, lHy: -15, wa: 16, pull: 0, wk: 0, rEx: -8, rEy: -22, rHx: -9, rHy: -25, ha: 1, haA: -30, glow: 0 });
  // the draw: the widest stance she has, sunk into a long lunge, aimed low through it
  P.tsDraw = cp(archAim(11, -18, 9, 0.5, { ff: 12, fb: -10, drop: 5, lean: 2, tip: 4 }));
  P.tsFull = cp(archAim(12, -17, 10, 1, { ff: 13, fb: -11, drop: 7, lean: 3, tip: 7 }));
  P.tsLoose = cp({ ff: 13, fb: -11, drop: 7, lean: 4, tip: 6, lEx: 8, lEy: -19, lHx: 14, lHy: -16, wa: 12, pull: 0, wk: 0, rEx: -8, rEy: -16, rHx: -13, rHy: -13, glow: 0.5 });
  //   the string hand comes straight back down the line to catch the cord running out
  P.tsLooseF = cp(Object.assign({}, P.tsLoose, { lean: 2, tip: 4, wa: 30, lHx: 12, lHy: -14, rEx: -2, rEy: -15, rHx: 4, rHy: -15, glow: 0 }));
  // the cord in her fist, the bow let drop along her leg; she stands up out of the lunge and plants
  P.tsGrab = cp({ ff: 10, fb: -8, drop: 4, lean: 0, tip: 2, lEx: 4, lEy: -17, lHx: 6, lHy: -13, wa: 16, pull: 0, wk: 0, rEx: -1, rEy: -17, rHx: 6, rHy: -17, glow: 0 });
  P.tsBrace = cp({ ff: 11, fb: -9, drop: 5, lean: -2, tip: 0, lEx: 4, lEy: -17, lHx: 5, lHy: -13, wa: 16, pull: 0, wk: 0, rEx: -2, rEy: -18, rHx: 4, rHy: -18, glow: 0 });
  // the haul: two turns of the cord round her forearm (the fist circling up and back, then down and back), sinking and
  // leaning further back each time; then all of her leaning back on it, chin up, the cord singing
  P.tsWind = cp({ ff: 11, fb: -9, drop: 5, lean: -3, tip: -2, lEx: 3, lEy: -17, lHx: 4, lHy: -13, wa: 18, pull: 0, wk: 0, rEx: -4, rEy: -25, rHx: 2, rHy: -27, glow: 0 });
  P.tsWind2 = cp({ ff: 12, fb: -9, drop: 6, lean: -5, tip: -4, lEx: 2, lEy: -17, lHx: 3, lHy: -13, wa: 20, pull: 0, wk: 0, rEx: -7, rEy: -17, rHx: -5, rHy: -15, glow: 0.2 });
  P.tsHaul = cp({ ff: 14, fb: -8, drop: 7, lean: -8, tip: -8, lEx: 1, lEy: -17, lHx: 1, lHy: -13, wa: 24, pull: 0, wk: 0, rEx: -6, rEy: -19, rHx: -9, rHy: -18, glow: 0.6 });
  // the yank: her whole weight thrown back, the fist flung up over her shoulder, the front foot kicked off the floor
  P.tsYank = cp({ ff: 12, ffy: 4, fb: -13, drop: 3, lean: -11, tip: -12, lEx: 2, lEy: -18, lHx: 2, lHy: -14, wa: 30, pull: 0, wk: 0, rEx: -12, rEy: -29, rHx: -17, rHy: -33, glow: 0.6 });
  P.tsYankF = cp(Object.assign({}, P.tsYank, { ffy: 2, lean: -7, tip: -8, drop: 4, rEx: -11, rEy: -27, rHx: -15, rHy: -30, glow: 0 }));
  // the catch: the same hand whipped forward and up to snatch the arrow coming home, tail first
  P.tsCatch = cp({ ff: 8, fb: -9, drop: 3, lean: 2, tip: -4, lEx: 4, lEy: -17, lHx: 5, lHy: -13, wa: 16, pull: 0, wk: 0, rEx: 1, rEy: -27, rHx: 8, rHy: -31, ha: 1, haA: 196, glow: 0 });
  // a flourish: spun once over her knuckles, and down to the quiver
  P.tsTwirl = cp({ ff: 7, fb: -7, drop: 2, lean: 1, tip: 2, lEx: 3, lEy: -18, lHx: 5, lHy: -14, wa: 60, pull: 0, wk: 0, rEx: -2, rEy: -24, rHx: 3, rHy: -26, ha: 1, haA: 330, glow: 0 });
  P.tsStow = cp({ ff: 5, fb: -5, drop: 1, lean: 0, tip: 2, lEx: 5, lEy: -18, lHx: 8, lHy: -15, wa: 20, pull: 0, wk: 0, rEx: -8, rEy: -18, rHx: -7, rHy: -12, ha: 1, haA: 100, glow: 0 });

  for (const k in P) for (const c in ADD) if (P[k][c] === undefined) P[k][c] = ADD[c];

  const T = PFX.archer;
  // the cord: a dark edge, two hemp tones, a pale glint; taut, it carries her green
  const HEMP = ['#1e140c', '#6a5230', '#b0925c', '#e6d2a0'];
  const SOIL = ['#140c08', '#3a2a1c', '#6a5034', '#9a7c58'];
  // where her string hand is on the stage now (the cord is in it)
  const handAt = v => { const G = archRig(v.p); return { x: v.x + G.hand.x, y: v.y + v.lift + G.hand.y }; };
  const contactOf = (V, u, dir, dy = 0) => { const A = V.artOf(u); return { x: u.x - dir * (A.hitX || 5), y: u.y - (A.hitY || 25) + dy }; };
  const stillDrawn = b => b.input === 'hold' && b.def.notch != null && b.holdT !== null && b.pressT == null && !b.grade;
  // when a shot leaves: on the notch's moment, or later if she let go late
  const goAt = (b, lead) => (b.pressT != null && b.pressT > b.L - lead ? b.pressT : b.L - lead);
  const line = (q, A, B, col, skip) => { const n = Math.ceil(Math.hypot(B.x - A.x, B.y - A.y)); for (let i = 0; i <= n; i++) { if (skip && skip(i, n)) continue; fxPx(q, Math.round(lerp(A.x, B.x, i / Math.max(1, n))), Math.round(lerp(A.y, B.y, i / Math.max(1, n))), col); } };

  // ---------------------------------------------------------------- Tether Shot
  // a.ts: the path, worked out once as the arrow leaves (from her bow, through the target's middle, down into the floor
  // behind it), and when each part happens. OUT: seconds from the bow to the target; then on to the pin. BACK: from the
  // pin to the target on the haul; then on home to her hand.
  const TS_OUT = 0.09, TS_PIN = 0.06, TS_BACK = 0.045, TS_HOME = 0.12;
  const TS_SLOW = { rate: 0.4, inT: 0.06, prep: 0.18, hit: 0.24, stop: 0.07, stopT: 0.05, outT: 0.4, zoom: 1.55, punch: 1.85, dark: 0.26 };
  function tsAct(V, a, t, due, dir) {
    const [b1, b2] = a.blows, R = a.ts = a.ts || {};
    // the loose (or a wide one: overdrawn, it still flies, low under it, so the cord still runs past it)
    if (!R.s1 && !stillDrawn(b1) && (b1.pressT != null || b1.over != null || t >= b1.L - TS_OUT)) {
      const v = V.of(a.actor), c = contactOf(V, a.target, dir), from = V.bladeAt(v), low = b1.over != null;
      R.s1 = b1.over != null ? b1.over : goAt(b1, TS_OUT); R.from = from; R.dir = dir; R.wide = low;
      R.thru = { x: c.x, y: low ? a.target.y - 4 : c.y + 4 };
      const back = Math.max(24, (V.artOf(a.target).w || 40) * 0.5 + 10);
      R.pin = { x: a.target.x + dir * back, y: a.target.y + 1 };
      R.tPin = R.s1 + TS_OUT + TS_PIN;
      Fx.kind('tsCord', { a, t0: R.s1, life: 4 });
      Sfx.play('twang', R.s1 - t); Sfx.play('whoosh', R.s1 + 0.02 - t);
      Fx.kind('tsSnapOff', { x: from.x, y: from.y, dir, t0: R.s1, life: 0.16 });
    }
    if (R.s1 && due('tsPin', R.tPin)) {
      Sfx.play('pcPin', R.tPin - t);
      Fx.kind('tsClods', { x: R.pin.x, y: R.pin.y, dir, n: 6, seed: 3, t0: R.tPin, life: 0.5 });
      V.shake = { t0: R.tPin, amp: 1.2, dir, len: 0.1 };
    }
    // the haul: as she winds, the cord rises off the floor and goes taut (tsCord reads it from b2's draw)
    if (R.s1 && !R.y0 && !stillDrawn(b2) && (b2.pressT != null || b2.over != null || t >= b2.L - TS_BACK)) {
      R.y0 = b2.over != null ? b2.over : goAt(b2, TS_BACK); R.weak = b2.over != null;
      R.tHome = R.y0 + TS_BACK + TS_HOME;
      Sfx.play('pcRip', R.y0 - t); Sfx.play('whoosh', R.y0 + 0.02 - t);
      Fx.kind('tsRip', { x: R.pin.x, y: R.pin.y, dir, seed: 5, t0: R.y0, life: 0.6 });
      Fx.kind('tsWhip', { a, t0: R.y0 - 0.06, life: 0.12 });
      if (!R.weak && Settings.motion !== 'reduced') {
        const c = contactOf(V, a.target, dir);
        V.slowmo = { t0: b2.L - TS_SLOW.hit, P: TS_SLOW, x: lerp(a.actor.x, c.x, 0.62), y: c.y - 4, ex: c.x };
      }
    }
    if (R.y0 && due('tsHome', R.tHome)) {
      const v = V.of(a.actor), h = handAt(v);
      Fx.kind('tsGlint', { x: h.x, y: h.y, t0: R.tHome, life: 0.22 });
      Sfx.play('step', R.tHome - t);
      Fx.kind('tsCoil', { x: a.actor.x + dir * 6, y: a.actor.y, dir, t0: R.tHome, life: 0.7 });
    }
  }
  function tsLand(V, e) {
    const a = e.act, g = e.grade, hit = g === 'clean' || g === 'good', t = e.t, d = e.blow.def, R = a.ts;
    if (!R) return;
    const dir = R.dir, c = contactOf(V, a.target, dir);
    if (d.ts === 1) {
      if (!hit) return;
      // through it: a seam of light where the cord went in, and hemp and her green thrown out of its back
      Fx.kind('tsThread', { x: c.x, y: R.thru.y, dir, big: g === 'clean', seed: 1, t0: t, life: 0.34 });
      V.lights.push({ x: c.x, y: R.thru.y, r: 28, col: KITS.archer.glow, a: 0.22, t0: t, life: 0.14 });
      V.shake = { t0: t, amp: 1.5, dir, len: 0.12 };
      return;
    }
    if (!hit) return;
    // back through it, tail first: the tear runs out of its front toward her; the camera kicks
    Fx.kind('tsTear', { x: c.x, y: c.y + 2, dir: -dir, big: g === 'clean', seed: 7, t0: t, life: 0.5 });
    HeroFx.flashes.push({ t0: t, life: 0.05, col: '#f4ffe8', a: g === 'clean' ? 0.1 : 0.06 });
    V.lights.push({ x: c.x, y: c.y, r: 30, col: KITS.archer.glow, a: 0.18, t0: t, life: 0.16 });
    V.punch = { t0: t, amp: g === 'clean' ? 0.08 : 0.05, x: c.x, y: c.y };
    V.shake = { t0: t, amp: g === 'clean' ? 3.5 : 2.5, dir: -dir, len: 0.24 };
  }

  // where the arrow is at time t, and which way its head points (ux): out along bow -> through -> pin; pinned; hauled
  // pin -> through -> her hand, tail first
  function tsArrow(a, t) {
    const R = a.ts, V = View;
    if (!R || !R.s1 || t < R.s1) return null;
    if (!R.y0 || t < R.y0) {
      if (t < R.s1 + TS_OUT) { const k = (t - R.s1) / TS_OUT; return { x: lerp(R.from.x, R.thru.x, k), y: lerp(R.from.y, R.thru.y, k), A: R.from, B: R.thru, fly: true }; }
      if (t < R.tPin) { const k = (t - R.s1 - TS_OUT) / TS_PIN; return { x: lerp(R.thru.x, R.pin.x, k), y: lerp(R.thru.y, R.pin.y, k * k), A: R.thru, B: R.pin, fly: true }; }
      return { x: R.pin.x, y: R.pin.y, A: R.thru, B: R.pin, pinned: true };
    }
    const v = V.of(a.actor), home = v ? handAt(v) : R.from;
    if (t < R.y0 + TS_BACK) { const k = (t - R.y0) / TS_BACK; return { x: lerp(R.pin.x, R.thru.x, k), y: lerp(R.pin.y, R.thru.y, Math.sqrt(k)), A: R.thru, B: R.pin, back: true }; }
    if (t < R.tHome) { const k = (t - R.y0 - TS_BACK) / TS_HOME; return { x: lerp(R.thru.x, home.x, k), y: lerp(R.thru.y, home.y, k) - Math.sin(Math.PI * k) * 6, A: home, B: R.thru, back: true }; }
    return null;
  }
  // The cord and the arrow on it. Paying out: a travelling wave behind the arrow. Pinned: slack, it sags to the floor
  // between them. Hauled in (b2 drawn): it rises and straightens, humming; at full tension a thread of her green runs
  // along it. Yanked: what's ahead of the arrow folds up in loops as it comes home. Then gone.
  FX_KINDS.tsCord = (q, e, u, dt, t) => {
    const a = e.a, R = a.ts, V = View, v = V.of(a.actor);
    if (!R || !v || !v.p) return;
    const ar = tsArrow(a, t);
    if (!ar && R.tHome && t > R.tHome) return;
    const h = handAt(v), b2 = a.blows[1];
    // the tension of the haul: 0 slack, 1 drawn to the notch (it grows with her draw)
    const s0 = b2.L + b2.def.wind, ten = R.y0 ? 1 : b2.holdT != null ? clamp((t - s0) / -b2.def.wind, 0, 1) : 0;
    const tail = ar ? { x: ar.x - (ar.back ? -1 : 1) * R.dir * 9, y: ar.y } : R.pin;
    const D = Math.hypot(tail.x - h.x, tail.y - h.y) || 1, N = Math.ceil(D * 1.2);
    const floor = Math.max(a.actor.y, a.target.y) - 1;
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      let x = lerp(h.x, tail.x, s), y = lerp(h.y, tail.y, s);
      if (ar && ar.fly) {
        // paying out: a wave running back along it from the arrow, shrinking toward her hand
        y += Math.sin(s * 9 - dt * 30) * 3 * s * (1 - s * 0.4);
      } else if (!R.y0) {
        // slack: a deep sag that the floor flattens, lifted as the tension grows; humming near full
        const sag = (1 - ten) * 34 * Math.sin(Math.PI * s);
        y = Math.min(floor, y + sag);
        if (ten > 0.8) y += Math.sin(s * 40 + t * 90) * (ten - 0.8) * 4;
      } else {
        // hauled: the run of cord between the arrow and her hand folds up as it comes in
        const k = clamp((t - R.y0) / (TS_BACK + TS_HOME), 0, 1);
        y += Math.sin(s * 26) * 5 * k * (1 - s * 0.2);
        x += Math.cos(s * 26) * 3 * k;
      }
      const taut = ten > 0.92 && !R.y0;
      fxPx(q, Math.round(x), Math.round(y) + 1, HEMP[0]);
      fxPx(q, Math.round(x), Math.round(y), taut && (i + Math.floor(t * 40)) % 7 < 2 ? T[4] : taut ? T[3] : (i % 5 === 0 ? HEMP[1] : HEMP[2]));
      if (ten > 0.5 && !R.y0 && i % 3 === 0) fxPx(q, Math.round(x), Math.round(y) - 1, HEMP[3]);
    }
    if (!ar) return;
    // the arrow: head out along its way; hauled back, it comes tail first (its head trails)
    const ux = (ar.B.x - ar.A.x), uy = (ar.B.y - ar.A.y), L = Math.hypot(ux, uy) || 1, nx = ux / L, ny = uy / L;
    const head = ar.back ? { x: ar.x - nx * 0, y: ar.y } : ar, hd = ar.back ? -1 : 1;
    const wob = ar.pinned ? Math.round(Math.sin((t - R.tPin) * 60) * 2 * Math.max(0, 1 - (t - R.tPin) / 0.4)) : 0;
    for (let s2 = 0; s2 < 14; s2++) {
      const bend = ar.pinned ? Math.round(wob * s2 / 13) : 0;
      const x = Math.round(head.x - nx * s2 * hd) - R.dir * bend, y = Math.round(head.y - ny * s2 * hd);
      fxPx(q, x, y + 1, '#1a1210');
      fxPx(q, x, y, s2 < 2 ? (ar.pinned ? '#5a4a34' : T[4]) : s2 < 11 ? '#efe6cc' : T[3]);
      if (s2 >= 11) { fxPx(q, x, y - 1, T[2]); fxPx(q, x, y + 1, T[2]); }
    }
    // a streak behind it in flight
    if (!ar.pinned) for (let s2 = 14; s2 < 30; s2++) { if (hash2(s2, Math.floor(t * 60), 4) < s2 / 40) continue; fxPx(q, Math.round(head.x - nx * s2 * hd), Math.round(head.y - ny * s2 * hd), s2 < 20 ? T[3] : T[2]); }
  };
  // the string snapping forward off the bow: a short bright fan, two frames
  FX_KINDS.tsSnapOff = (q, e, u) => {
    if (u > 0.5 && Math.floor(u * 8) % 2) return;
    for (let i = -3; i <= 3; i++) { const L = 5 - Math.abs(i); for (let s = 1; s <= L; s++) fxPx(q, Math.round(e.x + e.dir * s * (1 + u * 2)), Math.round(e.y + i * s * 0.5), s < 2 ? '#ffffff' : T[3]); }
  };
  // through the front: a stitch of light along the line it took, and hemp fibres and green flecks out of its back
  FX_KINDS.tsThread = (q, e, u, dt) => {
    const n = e.big ? 12 : 8;
    if (u < 0.4) { const L = Math.round(26 * (1 - u)); for (let s = -L; s <= L; s += 2) fxPx(q, Math.round(e.x + s * e.dir), e.y, Math.abs(s) < 4 ? '#ffffff' : T[3]); }
    for (let i = 0; i < n; i++) {
      const an = (hash2(i, e.seed, 1) - 0.5) * 1.6, sp = 40 + hash2(i, e.seed, 2) * 80, r = sp * dt, g = 60 * dt * dt;
      const x = Math.round(e.x + e.dir * (6 + Math.cos(an) * r)), y = Math.round(e.y + Math.sin(an) * r + g);
      if (u > 0.7 && hash2(i, e.seed, Math.floor(u * 20)) < 0.5) continue;
      fxPx(q, x, y, i % 3 ? HEMP[i % 2 ? 2 : 3] : T[3]);
      if (i % 3 === 0 && u < 0.5) fxPx(q, x - e.dir, y, T[2]);
    }
  };
  // clods thrown up where it goes into the floor, and their shadows; a short crack at the pin
  FX_KINDS.tsClods = (q, e, u, dt) => {
    for (let i = 0; i < e.n; i++) {
      const vx = (hash2(i, e.seed, 1) - 0.3) * 60 * e.dir, vy = -60 - hash2(i, e.seed, 2) * 70, x = e.x + vx * dt, y = Math.min(e.y, e.y + vy * dt + 260 * dt * dt);
      if (y >= e.y && dt > 0.1 && u > 0.6) continue;
      const sz = 1 + (i % 2);
      for (let j = 0; j < sz; j++) for (let k = 0; k < sz; k++) fxPx(q, Math.round(x) + j, Math.round(y) + k, k ? SOIL[1] : SOIL[3]);
    }
    if (u < 0.8) for (let s = 0; s < 7; s++) fxPx(q, e.x - e.dir * s, e.y + (s % 3 === 1 ? 1 : 0), SOIL[0]);
  };
  // ripped out of the floor: the ground bursts upward in a fan of soil chunks and grit, a split runs back along the line
  // it came out on, and a puff of dust hangs a moment
  FX_KINDS.tsRip = (q, e, u, dt) => {
    // the split in the floor: jagged, widening, then fading in quarters
    if (u < 0.85) { mfxQuarter(q, 1 - u); for (let s = 0; s < 22; s++) { const x = Math.round(e.x - e.dir * s), y = e.y + (hash2(s, e.seed, 3) < 0.4 ? 1 : 0); fxPx(q, x, y, SOIL[0]); if (s < 12 * Math.min(1, dt / 0.08) && s % 2) fxPx(q, x, y - 1, SOIL[1]); } q.globalAlpha = 1; }
    // the chunks: thrown up and back toward her (the arrow's way), each with a light top and a dark side
    for (let i = 0; i < 11; i++) {
      const vx = -e.dir * (30 + hash2(i, e.seed, 1) * 110), vy = -90 - hash2(i, e.seed, 2) * 110, x = e.x + vx * dt, y = e.y - 2 + vy * dt + 330 * dt * dt;
      if (y > e.y + 1) continue;
      const big = i < 4;
      fxPx(q, Math.round(x), Math.round(y), SOIL[3]); fxPx(q, Math.round(x), Math.round(y) + 1, SOIL[1]);
      if (big) { fxPx(q, Math.round(x) + 1, Math.round(y), SOIL[2]); fxPx(q, Math.round(x) + 1, Math.round(y) + 1, SOIL[0]); }
    }
    // grit: single pale pixels, faster
    for (let i = 0; i < 14; i++) { const an = -Math.PI / 2 - e.dir * (0.2 + hash2(i, e.seed, 5) * 1.0), sp = 120 + hash2(i, e.seed, 6) * 120, x = e.x + Math.cos(an) * sp * dt, y = e.y + Math.sin(an) * sp * dt + 200 * dt * dt; if (u > 0.5) continue; fxPx(q, Math.round(x), Math.round(y), u < 0.2 ? '#fff4dc' : SOIL[3]); }
    // the dust: a low flat cloud, stepped thinner
    const k = Math.min(1, dt / 0.12);
    mfxQuarter(q, 0.5 * (1 - u));
    q.fillStyle = SOIL[3];
    for (let j = 0; j < 4; j++) { const w = Math.round((10 + j * 3) * k); q.fillRect(Math.round(e.x - w), Math.round(e.y - 2 - j * 2 * k), w * 2, 2); }
    q.globalAlpha = 1;
  };
  // the crack of the cord going taut on the yank: a bright kink running from her fist to the pin in a blink
  FX_KINDS.tsWhip = (q, e, u, dt, t) => {
    const a = e.a, R = a.ts, v = View.of(a.actor);
    if (!R || !v || !v.p) return;
    const h = handAt(v), N = Math.ceil(Math.hypot(R.pin.x - h.x, R.pin.y - h.y)), at = Math.round(N * u);
    for (let i = Math.max(0, at - 10); i <= Math.min(N, at + 2); i++) {
      const s = i / N, x = Math.round(lerp(h.x, R.pin.x, s)), y = Math.round(lerp(h.y, R.pin.y, s)), kink = i === at ? -3 : i === at - 1 ? -2 : i === at + 1 ? 2 : 0;
      fxPx(q, x, y + kink, i >= at - 2 ? '#ffffff' : T[3]);
    }
  };
  // back through it, tail first: a long ragged tear of her green and white out of its front toward her, hemp and
  // splinters flung along it, and two hooked arcs bending away from the line (the cord whipping through)
  FX_KINDS.tsTear = (q, e, u, dt) => {
    const L = Math.round((e.big ? 46 : 32) * Math.min(1, dt / 0.06));
    if (u < 0.5) {
      for (let s = 0; s < L; s++) {
        const fade = s / L, w = Math.round((1 - fade) * (e.big ? 3 : 2) * (1 - u * 2)), x = Math.round(e.x + e.dir * s);
        if (fade > 0.6 && hash2(s, e.seed, Math.floor(dt * 40)) < fade - 0.4) continue;
        for (let j = -w; j <= w; j++) fxPx(q, x, e.y + j, Math.abs(j) === w && w > 0 ? T[2] : fade < 0.3 ? '#ffffff' : T[3]);
      }
    }
    // the hooks: two short arcs, above and below, curling back toward the target
    if (u < 0.6) for (const sg of [-1, 1]) for (let i = 0; i < 12; i++) {
      const an = i / 11 * 1.4, r = 10 + 14 * Math.min(1, dt / 0.1), x = Math.round(e.x + e.dir * (6 + Math.sin(an) * r)), y = Math.round(e.y + sg * (Math.cos(an) * r * 0.5 - r * 0.5) * -1);
      if (hash2(i, sg + 3, Math.floor(u * 30)) < u) continue;
      fxPx(q, x, y, i < 4 ? T[4] : T[3]);
    }
    // flung debris: hemp fibres (short dashes) and green flecks, along the tear and spreading
    for (let i = 0; i < (e.big ? 16 : 10); i++) {
      const an = (hash2(i, e.seed, 1) - 0.5) * 1.2, sp = 70 + hash2(i, e.seed, 2) * 140, r = sp * dt, x = e.x + e.dir * Math.cos(an) * r, y = e.y + Math.sin(an) * r + 90 * dt * dt;
      if (u > 0.75 && hash2(i, e.seed, Math.floor(u * 24)) < 0.5) continue;
      const c = i % 3 === 0 ? T[3] : HEMP[2 + (i % 2)];
      fxPx(q, Math.round(x), Math.round(y), c); if (i % 3) fxPx(q, Math.round(x - e.dir), Math.round(y), HEMP[1]);
    }
  };
  // the catch: a four-point glint in her fist, two frames, then gone
  FX_KINDS.tsGlint = (q, e, u) => {
    if (u > 0.6 && Math.floor(u * 10) % 2) return;
    const L = u < 0.3 ? 4 : 2;
    for (let s = 0; s <= L; s++) { const c = s < 2 ? '#ffffff' : T[3]; fxPx(q, e.x + s, e.y, c); fxPx(q, e.x - s, e.y, c); fxPx(q, e.x, e.y + s, c); fxPx(q, e.x, e.y - s, c); }
  };
  // the cord let fall at her feet: a few loose loops on the floor, gone in quarters
  FX_KINDS.tsCoil = (q, e, u) => {
    mfxQuarter(q, 1 - u);
    for (let l = 0; l < 3; l++) for (let i = 0; i < 18; i++) { const an = i / 18 * TAU, x = Math.round(e.x + e.dir * l * 3 + Math.cos(an) * (5 - l)), y = Math.round(e.y - 1 + Math.sin(an) * 1.6); fxPx(q, x, y, i % 4 ? HEMP[2] : HEMP[3]); }
    q.globalAlpha = 1;
  };

  // ---------------------------------------------------------------- hooked into her effects (js/partyfx.js)
  const act0 = PartyFx.act, land0 = PartyFx.land;
  PartyFx.act = function (V, a, t, due, dir, strike) {
    act0.call(this, V, a, t, due, dir, strike);
    if (a.move.ts) tsAct(V, a, t, due, dir);
  };
  PartyFx.land = function (V, e) {
    land0.call(this, V, e);
    if (e.blow.def.ts) tsLand(V, e);
  };
}
