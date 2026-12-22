'use strict';
// THE ARCHER'S LORE, ROUND THREE: the steppe's three (plan 27 step 14; built 2026-12-13). Her own take on a trick she
// has watched, each with poses and effects of its own, and each doing something none of her other shots do:
//   Vent Shot   (the Cinder Beetle's Blowout)        uses up the Burn on an enemy, for a lot of damage at once
//   Rod Arrow   (the Rod Bearer's Plant)             a copper arrow in the floor beside an enemy: storm moves hit it harder
//   Snatch      (the Gleaner's Snatch the Stray)     takes a good effect off an enemy and keeps it
// Data first (MOVES, LORE, the rules), then the page: poses, effects.

const VENT_PER = 0.95;          // Vent Shot: STR scaling of the blast for each Burn it uses (0.35 of that with none)
const ROD_TURNS = 3, ROD_MORE = 0.3;          // Rod Arrow: how many of the enemy's turns it stands, and what storm moves gain
const NAB_GOOD = ['shell', 'protect', 'regen', 'revive'];          // Snatch: what it can take, after Haste

Object.assign(MOVES, {
  // ---------------------------------------------------------------- 1. Vent Shot
  // The Beetle splits its shell and lets the fire out. Hers: down on one knee, the arrowhead dragged along the floor till
  // it glows, and a low draw. The arrow sticks in the target and drinks its fire: every flame on it is pulled in to the
  // shaft, which goes white. She turns her face away behind her arm, and it all goes out of its back in one blast.
  ventShot: {
    name: 'Vent Shot', who: 'archer', lore: 'beetle', ranged: true, cost: 3, delay: 1.2, kind: 'hold', noCut: true, vs: true,
    hint: 'The arrow pulls in all the Burn on the targeted enemy, then it blows out of its back.',
    note: 'Uses up all the Burn on it. The more Burn, the harder it hits.',
    lead: [[0.14, 'vsKneel', 0.14], [0.4, 'vsScrape', 0.22, 'in']],
    blows: [
      { at: 1.3, input: 'hold', wt: 5, str: 0.9, shaft: true, vs: 1, fly: 0.06, wind: -0.72, sfx: 'draw', notch: 0.56,
        keys: [[-0.68, 'vsDraw', 0.2], [-0.05, 'vsFull', 0.5], [0, 'vsLoose', 0.04, 'in'], [0.1, 'vsLooseF', 0.1, 'out'], [0.36, 'vsWatch', 0.2]] },
      { at: 2.2, input: 'auto', from: 0, wt: 14, str: VENT_PER, el: 'fire', shaft: true, noEvade: true, vs: 2, vent: true, tones: ['#fffbe8', '#ffe08a', '#ff9a3a', '#d8481a'],
        keys: [[-0.1, 'vsShield', 0.12, 'in'], [0.1, 'vsBlown', 0.08, 'out'], [0.36, 'vsShield', 0.2]] },
    ],
    tail: [[0.6, 'vsRise', 0.18], [0.84, 'idle', 0.22]], end: 0.9,
  },

  // ---------------------------------------------------------------- 2. Rod Arrow
  // The Rod Bearer plants a copper rod and the lightning comes to it. Hers is an arrow: wound in copper wire, lobbed high.
  // She puts a hand over her eyes to follow it up, then points at the floor where it will be, and it is.
  rodArrow: {
    name: 'Rod Arrow', who: 'archer', lore: 'rodbearer', ranged: true, cost: 2, delay: 0.9, kind: 'hold', noCut: true, el: 'storm', ra: true,
    hint: 'A copper arrow, shot high. It comes down in the floor beside the targeted enemy and draws lightning.',
    note: 'For 3 of its turns, storm moves hit that enemy 30% harder.',
    lead: [[0.16, 'raPick', 0.16], [0.36, 'raWind', 0.14]],
    blows: [
      { at: 1.15, input: 'hold', beat: true, wt: 0, ra: 1, wind: -0.66, sfx: 'draw', notch: 0.54,
        keys: [[-0.62, 'raDraw', 0.18], [-0.05, 'raFull', 0.46], [0, 'raLoose', 0.04, 'in'], [0.12, 'raLooseF', 0.1, 'out'], [0.36, 'raShade', 0.18]] },
      { at: 1.95, input: 'auto', from: 0, wt: 6, str: 0.6, mag: 0.6, shaft: true, noEvade: true, ra: 2, rod: ROD_TURNS, tones: ['#ffffff', '#b8ccff', '#5a7ae0', '#e89a4a'],
        keys: [[-0.12, 'raPoint', 0.1, 'in'], [0.26, 'raPointF', 0.2]] },
    ],
    tail: [[0.46, 'idle', 0.22]], end: 0.52,
  },

  // ---------------------------------------------------------------- 3. Snatch
  // The Gleaner clamps its tongs on your fire and wrenches it loose. Hers: a hooked arrow on a cord, shot from the hip. It
  // bites; she stands her bow in the floor, takes a turn of the cord round it, puts her boot to it and hauls, once, twice,
  // and it rips free. Whatever was on them comes back down the cord, and she catches it overhead.
  snatch: {
    name: 'Snatch', who: 'archer', lore: 'gleaner', ranged: true, cost: 2, delay: 1, kind: 'hold', noCut: true, nb: true,
    hint: 'A hooked arrow on a cord. She pulls a good effect off the targeted enemy and keeps it.',
    note: 'Takes Haste, Protect, Shell, Regen or Revive. If it has none, she gains 2 Focus.',
    lead: [[0.14, 'nbHook', 0.14]],
    blows: [
      { at: 0.95, input: 'hold', wt: 5, str: 1.0, shaft: true, nb: 1, fly: 0.07, wind: -0.64, sfx: 'draw', notch: 0.5,
        keys: [[-0.6, 'nbDraw', 0.16], [-0.05, 'nbFull', 0.46], [0, 'nbLoose', 0.04, 'in'], [0.1, 'nbLooseF', 0.08, 'out'], [0.26, 'nbPlant', 0.12, 'in'], [0.42, 'nbBoot', 0.12, 'out']] },
      { at: 1.9, input: 'auto', from: 0, wt: 8, str: 1.3, shaft: true, noEvade: true, nb: 2, nab: true,
        keys: [[-0.42, 'nbHaul', 0.1, 'in'], [-0.28, 'nbBoot', 0.12], [-0.06, 'nbHaul2', 0.14, 'in'], [0.04, 'nbRip', 0.07, 'out'], [0.2, 'nbHop', 0.14], [0.34, 'nbCatch', 0.1, 'out']] },
    ],
    tail: [[0.66, 'nbKeep', 0.18], [0.94, 'idle', 0.24]], end: 1.0,
  },
});
LORE.beetle = { name: 'Cinder Beetle', from: 'cbBlowout', move: 'ventShot', says: 'Let it all out. Away from us.' };
LORE.rodbearer = { name: 'Rod Bearer', from: 'rbPlant', move: 'rodArrow', says: 'So the lightning goes where you tell it.' };
LORE.gleaner = { name: 'Gleaner', from: 'glSnatch', move: 'snatch', says: 'You take things. So can I.' };
for (const id of ['ventShot', 'rodArrow', 'snatch']) MOVES[id].prompt = MOVES.thunderhead.prompt;

// ---------------------------------------------------------------- their rules
// what Snatch would take off u now: { id, n } or null
function nabFind(u) {
  if (!u || u.down) return null;
  if (u.haste > 0) return { id: 'haste', n: u.haste };
  for (const id of NAB_GOOD) if (u.fx && u.fx[id]) return { id, n: u.fx[id].n || 1 };
  return null;
}
{
  let vent = null;          // the Vent Shot blast being worked out now, and how much Burn it has
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (vent && d && d.vent && to === vent.on) mul *= vent.k ? vent.k : 0.35;
    if (to && to.side === 'enemy' && to.rodArrow && from && from.side === 'hero' && m && !(d && d.rod) && ((d && d.el) || m.el) === 'storm') mul *= 1 + ROD_MORE;
    return fd0(from, to, d, m, mul, K);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const T = a.target, hero = a.actor.side === 'hero', d = b.def;
    if (hero && d.vent && T) { const B = T.fx && T.fx.burn; if (a.ventK == null) a.ventK = B ? B.k || 1 : 0; vent = { on: T, k: a.ventK }; }
    const rods = hero && !d.beat && !d.rod && (d.el || a.move.el) === 'storm' ? F.units.filter(u => u.side === 'enemy' && u.rodArrow && !u.down) : [], hp = rods.map(u => u.hp);
    let r; try { r = fr0(F, a, b); } finally { vent = null; }
    if (!hero) return r;
    const inTime = b.grade === 'clean' || b.grade === 'good';
    rods.forEach((u, i) => { if (u.hp < hp[i]) fightEmit(F, 'rodDraw', { unit: u }); });
    if (d.vent && a.ventK && T.fx && T.fx.burn) { delete T.fx.burn; fightEmit(F, 'vented', { unit: T, k: a.ventK }); }
    if (d.rod && inTime && !T.down) { T.rodArrow = d.rod; fightEmit(F, 'rodSet', { unit: T }); }
    if (d.nab && inTime) {
      const got = T.side === 'enemy' ? nabFind(T) : null, u = a.actor; a.nabbed = got || { id: 'focus', n: 2 };
      if (!got) fightGain(u, 2);
      else if (got.id === 'haste') { T.haste = 0; u.haste = Math.max(u.haste || 0, Math.min(3, got.n)); u.slow = 0; a.hasted = true; }
      else { if (T.fx) delete T.fx[got.id]; fightAfflict(F, u, got.id, { n: Math.min(4, got.n + 1), by: u }); }
      fightEmit(F, 'nabbed', { unit: u, from: T, id: a.nabbed.id, act: a });
    }
    return r;
  };
  // (auto-battle counts the Burn too: js/auto.js reads the rest)
  if (typeof autoDamage === 'function') {
    const ad0 = autoDamage;
    autoDamage = function (F, u, m, e) { if (!m || m.vs !== true) return ad0(F, u, m, e); const B = e.fx && e.fx.burn; vent = { on: e, k: B ? B.k || 1 : 0 }; try { return ad0(F, u, m, e); } finally { vent = null; } };
  }
  // the rod stands for that many of the enemy's turns
  const ft0 = fxTurnStart;
  fxTurnStart = function (F, u) { if (u.side === 'enemy' && u.rodArrow && --u.rodArrow <= 0) { u.rodArrow = 0; fightEmit(F, 'rodGone', { unit: u }); } return ft0(F, u); };
}

// ---------------------------------------------------------------- the page
if (typeof document !== 'undefined' && typeof ARCH_POSES !== 'undefined') {
  const P = ARCH_POSES, cp = o => castPose(o), T = PFX.archer;
  const N0 = { pull: 0, wk: 0, glow: 0 };

  // --- Vent Shot. Down on one knee, the arrow out of the quiver and its head put to the floor behind her; dragged forward
  // along it, sparks flying, her whole arm swinging through
  P.vsKneel = cp(Object.assign({ ff: 9, fb: -9, drop: 9, lean: 2, tip: 6, lEx: 5, lEy: -16, lHx: 9, lHy: -13, wa: 26, rEx: -9, rEy: -14, rHx: -13, rHy: -7, ha: 1, haA: 150 }, N0));
  P.vsScrape = cp(Object.assign({ ff: 11, fb: -8, drop: 10, lean: 6, tip: 10, lEx: 7, lEy: -17, lHx: 12, lHy: -17, wa: 10, rEx: 1, rEy: -11, rHx: 7, rHy: -6, ha: 1, haA: 20 }, N0));
  // the draw, still on the knee, aimed a little up into the chest of it
  P.vsDraw = cp(archAim(11, -18, -6, 0.5, { ff: 11, fb: -9, drop: 9, lean: 2, tip: 6 }));
  P.vsFull = cp(archAim(12, -18, -7, 1, { ff: 12, fb: -10, drop: 10, lean: 0, tip: 8 }));
  P.vsLoose = cp({ ff: 12, fb: -10, drop: 10, lean: -1, tip: 4, lEx: 9, lEy: -19, lHx: 15, lHy: -19, wa: -5, pull: 0, wk: 0, rEx: -8, rEy: -18, rHx: -13, rHy: -19, glow: 0.4 });
  P.vsLooseF = cp(Object.assign({}, P.vsLoose, { glow: 0, rHx: -11, rHy: -15 }));
  // watching it drink, leaning in; then the face turned away behind her forearm; rocked back by the blast
  P.vsWatch = cp(Object.assign({ ff: 11, fb: -9, drop: 8, lean: 5, tip: 2, lEx: 6, lEy: -17, lHx: 9, lHy: -12, wa: 34, rEx: -5, rEy: -17, rHx: 1, rHy: -13 }, N0));
  P.vsShield = cp(Object.assign({ ff: 10, fb: -10, drop: 10, lean: -4, tip: 20, lEx: 3, lEy: -15, lHx: 3, lHy: -10, wa: 48, rEx: 6, rEy: -24, rHx: 7, rHy: -33 }, N0));
  P.vsBlown = cp(Object.assign({}, P.vsShield, { ff: 12, lean: -9, tip: 26, rEx: 4, rHx: 4, rHy: -34 }));
  P.vsRise = cp(Object.assign({ ff: 7, fb: -6, drop: 4, lean: 1, tip: 0, lEx: 5, lEy: -18, lHx: 8, lHy: -14, wa: 22, rEx: -5, rEy: -20, rHx: 2, rHy: -22 }, N0));

  // --- Rod Arrow. The copper arrow held up to the light; its wire pulled tight; a long draw up at the sky, her weight on
  // the back foot; a hand over her eyes to follow it; the arm thrown down at the spot
  P.raPick = cp(Object.assign({ ff: 4, fb: -4, drop: 0, lean: -1, tip: -8, lEx: 4, lEy: -18, lHx: 6, lHy: -13, wa: 20, rEx: 1, rEy: -27, rHx: 7, rHy: -33, ha: 1, haA: 80 }, N0));
  P.raWind = cp(Object.assign({ ff: 5, fb: -4, drop: 1, lean: 1, tip: 8, lEx: 5, lEy: -18, lHx: 7, lHy: -15, wa: 20, rEx: -4, rEy: -18, rHx: 3, rHy: -20, ha: 1, haA: 20 }, N0));
  P.raDraw = cp(archAim(8, -27, -58, 0.5, { ff: 7, fb: -9, drop: 3, lean: -3, tip: -12 }));
  P.raFull = cp(archAim(9, -28, -60, 1, { ff: 7, fb: -11, drop: 5, lean: -6, tip: -16 }));
  P.raLoose = cp({ ff: 7, fb: -11, drop: 5, lean: -6, tip: -16, lEx: 8, lEy: -28, lHx: 12, lHy: -33, wa: -58, pull: 0, wk: 0, rEx: -8, rEy: -17, rHx: -12, rHy: -12, glow: 0.4 });
  P.raLooseF = cp(Object.assign({}, P.raLoose, { wa: -44, glow: 0 }));
  P.raShade = cp(Object.assign({ ff: 6, fb: -6, drop: 1, lean: -3, tip: -12, lEx: 5, lEy: -17, lHx: 7, lHy: -12, wa: 22, rEx: 2, rEy: -31, rHx: 8, rHy: -37 }, N0));
  P.raPoint = cp(Object.assign({ ff: 10, fb: -8, drop: 4, lean: 5, tip: 8, lEx: 3, lEy: -17, lHx: 4, lHy: -11, wa: 26, rEx: 7, rEy: -20, rHx: 15, rHy: -13 }, N0));
  P.raPointF = cp(Object.assign({}, P.raPoint, { lean: 3, tip: 2, rHx: 14, rHy: -12 }));

  // --- Snatch. The hook looked over; a short hip shot, low and level; then the bow stood on the floor in front of her and
  // the cord round it, her boot up on it; two heaves, the second all of her; it gives, she goes back on one foot, and her
  // free hand goes up to catch what comes
  P.nbHook = cp(Object.assign({ ff: 5, fb: -4, drop: 2, lean: 2, tip: 10, lEx: 5, lEy: -18, lHx: 7, lHy: -14, wa: 18, rEx: -3, rEy: -18, rHx: 4, rHy: -19, ha: 1, haA: 10 }, N0));
  P.nbDraw = cp(archAim(11, -15, 0, 0.5, { ff: 10, fb: -7, drop: 6, lean: 5, tip: 6 }));
  P.nbFull = cp(archAim(12, -15, 0, 1, { ff: 11, fb: -8, drop: 7, lean: 6, tip: 6 }));
  P.nbLoose = cp({ ff: 12, fb: -8, drop: 7, lean: 8, tip: 4, lEx: 9, lEy: -17, lHx: 16, lHy: -16, wa: 2, pull: 0, wk: 0, rEx: -6, rEy: -14, rHx: -11, rHy: -12, glow: 0.4 });
  P.nbLooseF = cp(Object.assign({}, P.nbLoose, { glow: 0, rHx: -3, rHy: -14 }));
  P.nbPlant = cp(Object.assign({ ff: 5, fb: -6, drop: 2, lean: 2, tip: 2, lEx: 7, lEy: -20, lHx: 13, lHy: -13, wa: 0, rEx: 1, rEy: -17, rHx: 8, rHy: -16 }, N0));
  P.nbBoot = cp(Object.assign({ ff: 13, ffy: 9, fb: -7, drop: 4, lean: -4, tip: 0, lEx: 6, lEy: -20, lHx: 13, lHy: -14, wa: 0, rEx: -4, rEy: -18, rHx: 3, rHy: -17 }, N0));
  P.nbHaul = cp(Object.assign({ ff: 14, ffy: 9, fb: -9, drop: 6, lean: -8, tip: -6, lEx: 5, lEy: -19, lHx: 13, lHy: -14, wa: -4, rEx: -9, rEy: -20, rHx: -6, rHy: -18 }, N0));
  P.nbHaul2 = cp(Object.assign({ ff: 15, ffy: 9, fb: -10, drop: 8, lean: -13, tip: -12, lEx: 4, lEy: -18, lHx: 13, lHy: -14, wa: -8, rEx: -13, rEy: -19, rHx: -14, rHy: -19 }, N0));
  P.nbRip = cp(Object.assign({ ff: 12, ffy: 13, fb: -12, drop: 3, lean: -12, tip: -16, lEx: 4, lEy: -21, lHx: 9, lHy: -21, wa: -22, rEx: -13, rEy: -27, rHx: -18, rHy: -31 }, N0));
  P.nbHop = cp(Object.assign({ jy: 4, ff: 6, ffy: 8, fb: -9, drop: 0, lean: -4, tip: -12, lEx: 4, lEy: -18, lHx: 7, lHy: -14, wa: 24, rEx: -4, rEy: -29, rHx: -2, rHy: -36 }, N0));
  P.nbCatch = cp(Object.assign({ ff: 6, fb: -8, drop: 3, lean: -1, tip: -14, lEx: 4, lEy: -17, lHx: 6, lHy: -12, wa: 28, rEx: 1, rEy: -32, rHx: 4, rHy: -42 }, N0));
  P.nbKeep = cp(Object.assign({ ff: 4, fb: -5, drop: 1, lean: 0, tip: 8, lEx: 5, lEy: -18, lHx: 8, lHy: -14, wa: 18, rEx: -2, rEy: -19, rHx: 4, rHy: -21 }, N0));

  const ADD = { roll: 0, piv: 20, jy: 0, ha: 0, haA: 0 };
  for (const k in P) for (const c in ADD) if (P[k][c] === undefined) P[k][c] = ADD[c];

  // --- small things they share (as in js/plus/archer-lore.js)
  const px = fxPx, rnd = Math.round;
  const handAt = v => { const G = archRig(v.p); return { x: v.x + G.hand.x, y: v.y + v.lift + G.hand.y }; };
  const bodyAt = (V, u, dir, dy = 0) => { const A = V.artOf(u); return { x: u.x - dir * (A.hitX || 5), y: u.y - (A.hitY || 25) + dy }; };
  const drawing = b => b.input === 'hold' && b.holdT !== null && b.pressT == null && !b.grade;
  const gone = b => b.pressT != null || b.over != null;
  const goAt = (b, lead) => (b.over != null ? b.over : b.pressT != null && b.pressT > b.L - lead ? b.pressT : b.L - lead);
  const landed = b => b.grade === 'clean' || b.grade === 'good';
  const vnoise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), h = (i, j) => hash2(i, j, s); return lerp(lerp(h(xi, yi), h(xi + 1, yi), fx), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), fx), smooth(y - yi)); };
  const disc = (q, x, y, r, f) => { const R = Math.ceil(r); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = i * i + j * j; if (d <= r * r) { const c = f(d / (r * r || 1), i, j); if (c) px(q, rnd(x) + i, rnd(y) + j, c); } } };
  // an arrow, its head at (x, y): C = [head, shaft, every third pixel of it, fletching]
  const shaftPx = (q, x, y, nx, ny, len, C) => {
    const ox = rnd(-ny), oy = rnd(nx);
    for (let s = 0; s < len; s++) {
      const X = rnd(x - nx * s), Y = rnd(y - ny * s);
      px(q, X - ox, Y - oy + 1, '#1a1210'); px(q, X, Y, s < 2 ? C[0] : s < len - 3 ? (s % 3 ? C[1] : C[2]) : C[3]);
      if (s >= len - 3) { px(q, X + ox, Y + oy, C[3]); px(q, X - ox, Y - oy, C[3]); }
    }
  };
  const FIRE = ['#3a0c06', '#8a1e0a', '#d8481a', '#ff9a3a', '#ffe08a', '#fffbe8'], STEAM = ['#3a3640', '#6a6472', '#a49ea8', '#dcd8dc', '#ffffff', '#ffffff'];
  const COPPER = ['#fff0d0', '#e89a4a', '#a85a20', '#7a3a14'], BOLT = ['#22306a', '#5a7ae0', '#b8ccff', '#ffffff'];
  const HEMP = ['#1e140c', '#6a5230', '#b0925c', '#e6d2a0'];

  // ================================================================ Vent Shot
  const VS_FLY = 0.06;
  function vsAct(V, a, t, due, dir) {
    const [b0, b1] = a.blows, burnOf = () => (a.target.fx && a.target.fx.burn ? a.target.fx.burn.k || 1 : 0), R = a.vs = a.vs || { n: burnOf() };
    // the head dragged along the floor
    if (due('vsDrag', a.t0 + 0.18)) { Fx.kind('vsDrag', { x: a.actor.x, y: a.actor.y, dir, t0: a.t0 + 0.18, life: 0.6, seed: 3 }); Sfx.play('pcRip', a.t0 + 0.18 - t); }
    if (!R.s1 && !drawing(b0) && (gone(b0) || t >= b0.L - VS_FLY)) {
      R.s1 = goAt(b0, VS_FLY); R.dir = dir; R.from = V.bladeAt(V.of(a.actor)); R.to = bodyAt(V, a.target, dir); R.weak = b0.over != null; R.n = burnOf();
      Sfx.play('twang', R.s1 - t); Sfx.play('whoosh', R.s1 + 0.01 - t);
      Fx.kind('vsArrow', { a, t0: R.s1, life: b1.L - R.s1 + 0.02 });
    }
    if (!R.s1 || !landed(b0)) return;
    if (due('vsDrink', b0.L + 0.14)) { Fx.kind('vsDrink', { a, t0: b0.L + 0.14, life: b1.L - b0.L - 0.14, seed: 5 }); Sfx.play(R.n ? 'ignite' : 'frost', 0); }
    if (due('vsHush', b1.L - 0.16)) V.lights.push({ x: R.to.x, y: R.to.y, r: 30 + R.n * 10, col: R.n ? [255, 190, 110] : [210, 210, 220], a: 0.3, t0: b1.L - 0.16, life: 0.18 });
  }
  function vsLand(V, e) {
    const a = e.act, t = e.t, R = a.vs; if (!R || !(e.grade === 'clean' || e.grade === 'good')) return;
    const c = R.to;
    if (e.blow.def.vs === 1) { V.shake = { t0: t, amp: 1.5, dir: R.dir, len: 0.12 }; Fx.kind('vsStick', { x: c.x, y: c.y, dir: R.dir, t0: t, life: 0.22 }); return; }
    const n = Math.min(5, R.n);
    Fx.kind('vsJet', { x: a.target.x, y: c.y, dir: R.dir, n, seed: 9, t0: t, life: 0.5 + n * 0.12 });
    Fx.kind('vsAsh', { x: a.target.x, y: c.y, fy: a.target.y, dir: R.dir, n, seed: 4, t0: t + 0.34, life: 1.1 });
    Sfx.play(n ? 'flare' : 'frost', 0); if (n) Sfx.play('crack', 0.02); if (n > 1) Sfx.play('cbRoar', 0.03);
    V.lights.push({ x: a.target.x + R.dir * 26, y: c.y - 16, r: 40 + 20 * n, col: n ? [255, 160, 70] : [200, 200, 215], a: Math.min(0.6, 0.3 + 0.1 * n), t0: t, life: 0.45 });
    V.punch = { t0: t, amp: Math.min(0.1, 0.03 + 0.025 * n), x: c.x, y: c.y }; V.shake = { t0: t, amp: Math.min(5.5, 1.5 + 1.3 * n), dir: R.dir, len: 0.3 };
  }
  // the arrowhead on the stone: a red line that cools behind it, and a fan of sparks off the point
  FX_KINDS.vsDrag = (q, e, u, dt) => {
    const at = s => lerp(e.x - e.dir * 14, e.x + e.dir * 9, s * s), x0 = at(0), x1 = at(clamp(dt / 0.24, 0, 1));
    for (let i = 0; i <= Math.abs(x1 - x0); i++) { if (u > 0.5 && hash2(i, 1, e.seed) < (u - 0.5) * 2.2) continue; const age = u - i / 60; px(q, rnd(x0 + e.dir * i), e.y + 1, age > 0.4 ? FIRE[1] : age > 0.2 ? FIRE[2] : FIRE[4]); }
    for (let i = 0; i < 18; i++) {
      const b = i / 18, s = dt - b * 0.24; if (s < 0 || s > 0.4) continue;
      const y = e.y - (40 + hash2(i, 3, e.seed) * 70) * s + 260 * s * s; if (y > e.y + 1) continue;
      px(q, rnd(at(b) - e.dir * (20 + hash2(i, 2, e.seed) * 50) * s), rnd(y), s < 0.12 ? FIRE[5] : s < 0.25 ? FIRE[4] : FIRE[3]);
    }
  };
  // the arrow: across, then standing in it, its shaft going from red to white as it drinks
  FX_KINDS.vsArrow = (q, e, u, dt, t) => {
    const a = e.a, R = a.vs, [b0, b1] = a.blows; if (!R) return;
    const k = clamp(dt / VS_FLY, 0, 1), dx = R.to.x - R.from.x, dy = R.to.y - R.from.y, L = Math.hypot(dx, dy) || 1, nx = dx / L, ny = dy / L;
    if (R.weak || (b0.grade && !landed(b0))) { const x = R.from.x + nx * dt * 700, y = R.from.y + ny * dt * 700 + dt * dt * 500; if (y < a.actor.y) shaftPx(q, x, y, nx, ny, 12, [FIRE[4], '#efe6cc', '#efe6cc', T[3]]); return; }
    if (k < 1) {
      const x = lerp(R.from.x, R.to.x, k), y = lerp(R.from.y, R.to.y, k); shaftPx(q, x, y, nx, ny, 14, [FIRE[5], '#efe6cc', '#efe6cc', T[3]]);
      for (let s = 14; s < 46; s++) if (hash2(s, Math.floor(dt * 90), 2) > s / 56) px(q, rnd(x - nx * s), rnd(y - ny * s), s < 26 ? FIRE[4] : FIRE[3]);
      return;
    }
    const c = bodyAt(View, a.target, R.dir), full = clamp((t - b0.L - 0.2) / (b1.L - b0.L - 0.3), 0, 1), tr = full > 0.6 && Math.floor(t * 50) % 2 ? 1 : 0;
    const C = !R.n ? [STEAM[3], '#efe6cc', STEAM[2], T[3]] : full > 0.75 ? ['#ffffff', '#ffffff', FIRE[5], FIRE[4]] : full > 0.35 ? [FIRE[5], FIRE[4], FIRE[3], FIRE[3]] : [FIRE[4], '#efe6cc', FIRE[3], T[3]];
    shaftPx(q, c.x + R.dir * 3, c.y + tr, nx, ny, 13, C);
  };
  FX_KINDS.vsStick = (q, e, u) => { const L = rnd(9 * (1 - u)); for (const an of [2.5, 3.14, 3.8]) for (let s = 2; s < 2 + L; s++) px(q, rnd(e.x + e.dir * Math.cos(an) * s), rnd(e.y + Math.sin(an) * s), s < 4 ? '#ffffff' : T[3]); };
  // drinking: the fire on it runs in to the shaft along curling lines, from all over its body, faster as it goes
  FX_KINDS.vsDrink = (q, e, u, dt) => {
    const a = e.a, R = a.vs, A = View.artOf(a.target), c = bodyAt(View, a.target, R.dir), n = Math.min(5, R.n), N = n ? 10 + n * 5 : 5, w = (A.w || 44) * 0.55, h = (A.tall || 48) * 0.5, C = n ? FIRE : STEAM;
    for (let i = 0; i < N; i++) {
      // (the phase is the integral of a speed that grows, so nothing jumps as it quickens)
      const g = dt * 2.1 + dt * dt * 1.6 + hash2(i, 1, e.seed), ph = g % 1, cyc = Math.floor(g), an = hash2(i, cyc, e.seed + 2) * TAU, r0 = 0.75 + hash2(i, cyc, e.seed + 3) * 0.5, len = n ? 12 : 6;
      for (let s = 0; s < len; s++) {
        const k = ph - s * 0.02; if (k < 0) break;
        const kk = k * k, r = (1 - kk) * r0, th = an + kk * 2.4, x = rnd(c.x + Math.cos(th) * r * w), y = rnd(c.y + Math.sin(th) * r * h), hot = clamp(rnd(1 + (k + 0.25 - s * 0.05) * 4), 1, 5);
        px(q, x, y, C[hot]); if (s < 5 && n) px(q, x, y + 1, C[Math.max(1, hot - 1)]);
      }
    }
    // the gathered heat at the shaft
    disc(q, c.x, c.y, (n ? 2.5 + n * 0.8 : 1) * u * 1.6 + 1, d => (d < 0.4 ? '#ffffff' : C[4]));
  };
  // the blast: one body of fire out of its back, up and away, narrow where it leaves it and opening as it goes, white along the middle,
  // its edge curling and its end breaking up into tongues that let go and fade (steam, and short, with no Burn)
  FX_KINDS.vsJet = (q, e, u, dt) => {
    const n = e.n, C = n ? FIRE : STEAM, Lm = n ? 50 + 11 * n : 32, W = n ? 11 + 3.6 * n : 8, L = Lm * (1 - Math.pow(1 - clamp(dt / 0.09, 0, 1), 2)) * (1 + 0.1 * u), die = clamp((u - 0.35) / 0.65, 0, 1), x0 = 4 + die * die * Lm * 0.55;
    for (let x = Math.floor(x0); x < L + 8; x++) {
      const s = x / Lm, w = W * (0.28 + 1.05 * Math.pow(clamp(s * 1.15, 0, 1), 0.75)) * (s > 0.7 ? Math.max(0, 1 - Math.pow((s - 0.7) / 0.42, 2)) : 1) * (1 - 0.45 * die);
      if (w < 0.6) continue;
      const rise = -x * 0.62 - s * s * 10 * u, H = Math.ceil(w * 1.4);
      for (let y = -H; y <= H; y++) {
        const fl = vnoise(x * 0.075 - dt * 13, y * 0.13 + 7, e.seed) * 0.65 + vnoise(x * 0.17 - dt * 20, y * 0.26 + 3, e.seed + 5) * 0.35;
        const v = 1.12 - Math.abs(y) / w - (fl - 0.42) * (0.9 + s * 1.1 + die * 1.5) - die * 0.75 - Math.max(0, x - L) / 8;
        if (v < 0.1) continue;
        const i = v > 0.86 - die * 0.1 ? 5 : v > 0.64 ? 4 : v > 0.42 ? 3 : v > 0.24 ? 2 : 1, X = rnd(e.x + e.dir * x), Y = rnd(e.y + y + rise);
        if (i === 1 && bayer(X, Y + 64) > v * 4) continue;
        px(q, X, Y, C[i]);
      }
    }
  };
  // after it: the smoke it leaves, rolling away low, and the last sparks coming down
  FX_KINDS.vsAsh = (q, e, u, dt) => {
    for (let i = 0; i < 5 + e.n * 2; i++) {
      const x = e.x + e.dir * (14 + i * 7 + (24 + hash2(i, 1, e.seed) * 60) * dt), y = e.y - 12 - i * 4 - dt * (10 + hash2(i, 2, e.seed) * 14) + (hash2(i, 3, e.seed) - 0.5) * 14, r = 3 + dt * 7 + hash2(i, 4, e.seed) * 3;
      disc(q, x, y, r, (d, ix, iy) => (bayer(rnd(x) + ix, rnd(y) + iy + 64) > 0.55 * (1 - u) * (1 - d * 0.5) ? null : iy < -r * 0.3 ? STEAM[1] : STEAM[0]));
    }
    for (let i = 0; i < 8 * e.n; i++) { if (hash2(i, 7, e.seed) < u) continue; const x = e.x + e.dir * (20 + (40 + hash2(i, 5, e.seed) * 130) * dt), y = Math.min(e.fy + 1, e.y - 14 - (30 + hash2(i, 6, e.seed) * 80) * dt + 190 * dt * dt); px(q, rnd(x), rnd(y), u < 0.3 ? FIRE[4] : u < 0.6 ? FIRE[3] : FIRE[2]); }
  };

  // ================================================================ Rod Arrow
  const rodSpot = (V, u, dir) => ({ x: rnd(u.x - dir * ((V.artOf(u).w || 44) * 0.36 + 9)), y: u.y + 3 });
  function raAct(V, a, t, due, dir) {
    const [b0, b1] = a.blows, R = a.ra = a.ra || {};
    if (due('raWire', a.t0 + 0.14)) { Fx.kind('raGlint', { u: a.actor, dir, t0: a.t0 + 0.14, life: 0.34 }); Sfx.play('ffSnap', a.t0 + 0.14 - t); }
    if (!R.s1 && !drawing(b0) && (gone(b0) || t >= b0.L - 0.01)) {
      R.s1 = goAt(b0, 0.01); R.dir = dir; R.from = V.bladeAt(V.of(a.actor)); R.to = rodSpot(V, a.target, dir); R.tB = b1.L; R.weak = b0.over != null;
      Sfx.play('twang', R.s1 - t); Sfx.play('whoosh', R.s1 + 0.01 - t); Sfx.play('whoosh', R.tB - 0.16 - t);
      Fx.kind('raArc', { a, t0: R.s1, life: Math.max(0.1, R.tB - R.s1) });
    }
  }
  // (along the whole lob; fast off the bow, slow over the top, fast down)
  const raPos = (R, s) => { const k = s + 0.11 * Math.sin(TAU * s); return { x: lerp(R.from.x, R.to.x, k), y: lerp(R.from.y, R.to.y, k) - 4 * k * (1 - k) * 74 }; };
  FX_KINDS.raArc = (q, e, u, dt) => {
    const R = e.a.ra; if (!R) return;
    const s = clamp(dt / (R.tB - R.s1), 0, 1), s1 = Math.min(1, s + 0.01), p = raPos(R, s), A = raPos(R, s1 - 0.01), B = raPos(R, s1), L = Math.hypot(B.x - A.x, B.y - A.y) || 1;
    for (let i = 1; i < 30; i++) {
      const w = raPos(R, s - i * 0.009); if (s - i * 0.009 < 0) break; if (hash2(i, Math.floor(dt * 40), 6) < i / 34) continue;
      px(q, rnd(w.x), rnd(w.y), i < 12 ? COPPER[0] : i < 22 ? COPPER[1] : COPPER[2]);
      if (i % 5 === Math.floor(dt * 24) % 5) px(q, rnd(w.x + (hash2(i, 4, 2) - 0.5) * 6), rnd(w.y + (hash2(i, 5, 2) - 0.5) * 6), BOLT[2]);
    }
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.floor(dt * 16) % 2 || !i) px(q, rnd(p.x) + i * 2, rnd(p.y) + j * 2, COPPER[0]);
    shaftPx(q, p.x, p.y, (B.x - A.x) / L, (B.y - A.y) / L, 15, COPPER);
  };
  FX_KINDS.raGlint = (q, e, u) => { const v = View.of(e.u); if (!v || !v.p) return; const h = handAt(v), L = rnd(5 * Math.sin(u * Math.PI)); for (let s = 0; s <= L; s++) for (const [x, y] of [[s, 0], [-s, 0], [0, s], [0, -s]]) px(q, rnd(h.x + e.dir * 2 + x), rnd(h.y - 10 + y), s < 3 ? '#ffffff' : COPPER[0]); };
  // a small jagged bolt from A to B
  const zig = (q, A, B, seed, thick) => {
    const D = Math.hypot(B.x - A.x, B.y - A.y) || 1, N = Math.max(3, rnd(D / 8)), ox = -(B.y - A.y) / D, oy = (B.x - A.x) / D; let p = A;
    for (let i = 1; i <= N; i++) {
      const o = i === N ? 0 : (hash2(i, seed, 1) - 0.5) * Math.min(13, D * 0.28), c = { x: lerp(A.x, B.x, i / N) + ox * o, y: lerp(A.y, B.y, i / N) + oy * o }, m = Math.max(1, Math.ceil(Math.hypot(c.x - p.x, c.y - p.y)));
      for (let j = 0; j <= m; j++) { const x = rnd(lerp(p.x, c.x, j / m)), y = rnd(lerp(p.y, c.y, j / m)); if (thick) { px(q, x - 1, y, BOLT[1]); px(q, x + 1, y, BOLT[1]); } px(q, x, y, thick ? BOLT[3] : BOLT[2]); }
      p = c;
    }
  };
  function raLand(V, e) {
    const a = e.act, t = e.t, R = a.ra; if (!R || e.blow.def.ra !== 2 || !(e.grade === 'clean' || e.grade === 'good')) return;
    const c = bodyAt(V, a.target, R.dir);
    Fx.kind('raStab', { x: R.to.x, y: R.to.y, cx: c.x, cy: c.y, t0: t, life: 0.55, seed: 8 });
    Sfx.play('pcPin', 0); Sfx.play('crack', 0.03); V.shake = { t0: t, amp: 2.2, dir: 0, len: 0.18 };
    V.lights.push({ x: R.to.x, y: R.to.y - 10, r: 44, col: [170, 195, 255], a: 0.4, t0: t, life: 0.3 });
  }
  // into the floor: a cracked ring, copper chips up, three quick arcs off the shaft into the enemy
  FX_KINDS.raStab = (q, e, u, dt) => {
    const r = 3 + dt * 60; if (u < 0.5) for (let i = 0; i < 22; i++) { if (i % 4 === 3) continue; const an = i / 22 * TAU; px(q, rnd(e.x + Math.cos(an) * r), rnd(e.y + Math.sin(an) * r * 0.28), i % 2 ? COPPER[1] : COPPER[0]); }
    for (let i = 0; i < 12; i++) { const an = -Math.PI / 2 + (hash2(i, 1, e.seed) - 0.5) * 2, sp = 50 + hash2(i, 2, e.seed) * 80, y = e.y + Math.sin(an) * sp * dt + 250 * dt * dt; if (y > e.y + 1) continue; px(q, rnd(e.x + Math.cos(an) * sp * dt), rnd(y), i % 3 ? COPPER[1] : COPPER[0]); }
    const f = Math.floor(dt / 0.07); if (f < 3 && dt % 0.07 < 0.05) zig(q, { x: e.x, y: e.y - 14 }, { x: e.cx, y: e.cy + (f - 1) * 8 }, e.seed + f, f === 0);
  };
  // standing there for as long as it lasts: the shaft, its wire, its green fletching, a crackle now and then; it falls
  // over when its time is up
  FX_KINDS.raRod = (q, e, u, dt, t) => {
    const w = e.u, F = View.F; if (!F || !F.units.includes(w)) return;
    if (e.off == null && (w.down || !w.rodArrow)) e.off = t;
    const k = e.off == null ? 0 : (t - e.off) / 0.45; if (k >= 1) return;
    const lean = 0.16 + k * k * 1.35;          // (leaning back the way it came)
    for (let i = -4; i <= 4; i++) px(q, e.x + i, e.y + 1, Math.abs(i) < 3 ? '#0c0a0e' : '#1a161c');
    for (let s = 0; s < 18; s++) {
      if (k > 0.6 && s % 2) continue;
      const x = rnd(e.x - e.dir * Math.sin(lean) * s), y = rnd(e.y - Math.cos(lean) * s), f = s > 13;
      px(q, x - 1, y, f ? T[2] : '#1a1210'); if (f) px(q, x + 1, y, T[2]); px(q, x, y, f ? T[3] : COPPER[s % 3]);
    }
    if (k) return;
    const b = Math.floor(t * 12); if (hash2(b, 3, 7) < 0.3) { const y0 = e.y - 2 - hash2(b, 4, 7) * 8; zig(q, { x: e.x - 3, y: y0 }, { x: e.x + 3, y: y0 - 7 }, b, false); }
  };
  // a storm move landing: the bolt goes to the arrow, and off it into them
  FX_KINDS.raRelay = (q, e, u, dt) => { const f = Math.floor(dt / 0.05); if (f > 3 || dt % 0.05 > 0.036) return; zig(q, { x: e.x, y: e.y - 90 }, { x: e.x, y: e.y - 15 }, e.seed + f, f < 2); zig(q, { x: e.x, y: e.y - 12 }, { x: e.cx, y: e.cy + (hash2(f, 2, e.seed) - 0.5) * 18 }, e.seed + 9 + f, f < 2); };

  // ================================================================ Snatch
  const NB_FLY = 0.07;
  const NAB_TONES = { haste: ['#a87a1c', '#ffd860', '#ffffff'], protect: ['#3a5ab0', '#8ab8ff', '#ffffff'], shell: ['#7a3ab0', '#d09aff', '#ffffff'], regen: ['#2a7a3a', '#90f0a0', '#ffffff'], revive: ['#b05a1c', '#ffc880', '#ffffff'], focus: ['#a8601c', '#ffb85a', '#fff4d8'] };
  function nbAct(V, a, t, due, dir) {
    const [b0, b1] = a.blows, R = a.nb = a.nb || {};
    if (!R.s1 && !drawing(b0) && (gone(b0) || t >= b0.L - NB_FLY)) {
      R.s1 = goAt(b0, NB_FLY); R.dir = dir; R.from = V.bladeAt(V.of(a.actor)); R.to = bodyAt(V, a.target, dir); R.weak = b0.over != null; R.tR = b1.L;
      Sfx.play('twang', R.s1 - t); Sfx.play('whoosh', R.s1 + 0.02 - t);
      Fx.kind('nbCord', { a, t0: R.s1, life: R.tR - R.s1 + 0.6 });
    }
    if (!R.s1 || !landed(b0)) return;
    for (const [i, at] of [[0, -0.36], [1, -0.04]]) if (due('nbTug' + i, R.tR + at)) { Sfx.play('draw', 0); V.shake = { t0: R.tR + at, amp: 1.2 + i, dir: -dir, len: 0.12 }; Fx.kind('nbDust', { x: a.actor.x - dir * 9, y: a.actor.y, dir: -dir, seed: i, t0: R.tR + at, life: 0.4 }); }
  }
  function nbLand(V, e) {
    const a = e.act, t = e.t, R = a.nb; if (!R || !(e.grade === 'clean' || e.grade === 'good')) return;
    if (e.blow.def.nb === 1) { Fx.kind('vsStick', { x: R.to.x, y: R.to.y, dir: R.dir, t0: t, life: 0.22 }); V.shake = { t0: t, amp: 1.6, dir: R.dir, len: 0.12 }; Sfx.play('pcPin', 0); return; }
    // (what was taken is settled in the same step, so its colour is read as it is drawn)
    Fx.kind('nbTear', { a, x: R.to.x, y: R.to.y, dir: -R.dir, seed: 6, t0: t, life: 0.5 });
    Fx.kind('nbOrb', { a, t0: t, life: 0.95 });
    Sfx.play('pcRip', 0); Sfx.play('ffSnap', 0.34); Sfx.play('mend', 0.38);
    V.punch = { t0: t, amp: 0.06, x: R.to.x, y: R.to.y }; V.shake = { t0: t, amp: 3.2, dir: -R.dir, len: 0.26 };
  }
  const tones = a => NAB_TONES[(a.nabbed || {}).id] || NAB_TONES.focus;
  const cordLine = (q, A, B, sag, phase, hum) => {
    const n = Math.max(2, Math.ceil(Math.hypot(B.x - A.x, B.y - A.y)));
    for (let i = 0; i <= n; i++) { const k = i / n, x = rnd(lerp(A.x, B.x, k)), y = rnd(lerp(A.y, B.y, k) + Math.sin(k * Math.PI) * sag + Math.sin(k * 30 + phase) * hum); px(q, x, y + 1, HEMP[0]); px(q, x, y, i % 4 === 0 ? HEMP[1] : i % 4 === 2 ? HEMP[3] : HEMP[2]); }
  };
  const HOOK = [[-3, -3, 2], [-3, 3, 2], [-3, 0, 2], [-2, -3, 1], [-2, 3, 1], [-2, 0, 0], [-1, -2, 0], [-1, 2, 1], [-1, 0, 0], [0, -1, 0], [0, 1, 1], [0, 0, 0]], STEEL = ['#eef2f8', '#a0a6b2', '#5a5e68'];
  const hookPx = (q, x, y, dir) => { for (const [dx, dy, c] of HOOK) px(q, rnd(x) + dir * dx, rnd(y) + dy, STEEL[c]); };
  // the cord: from her hand, round the bow she has stood in the floor, to the hook
  FX_KINDS.nbCord = (q, e, u, dt, t) => {
    const a = e.a, R = a.nb, b0 = a.blows[0], v = View.of(a.actor); if (!R || !v || !v.p) return;
    const h = handAt(v), dir = R.dir, k = clamp(dt / NB_FLY, 0, 1);
    if (R.weak || (b0.grade && !landed(b0))) {          // wide: out, down, and wound back in
      const back = smooth(clamp((dt - 0.35) / 0.35, 0, 1)); if (back >= 1) return; const f = clamp(dt / 0.2, 0, 1), x = lerp(lerp(R.from.x, R.to.x, f), h.x, back), y = lerp(lerp(R.from.y, a.actor.y, f * f), h.y, back);
      cordLine(q, h, { x, y }, 8 * f * (1 - back), 0, 0); hookPx(q, x, y, dir); return;
    }
    if (t < R.tR) {
      const c = k < 1 ? { x: lerp(R.from.x, R.to.x, k), y: lerp(R.from.y, R.to.y, k) } : bodyAt(View, a.target, dir), bow = { x: v.x + v.p.lHx + dir, y: v.y + v.lift + v.p.lHy - 2 };
      const on = smooth(clamp((t - b0.L - 0.2) / 0.12, 0, 1)), near = s => Math.max(0, 1 - Math.abs(t - R.tR - s) / 0.12), tug = Math.max(near(-0.32), clamp((t - R.tR + 0.16) / 0.12, 0, 1));
      // (the turn round the bow is taken up as she plants it: the cord bends to it, then rests on it)
      const w = { x: lerp(lerp(h.x, c.x, 0.2), bow.x, on), y: lerp(lerp(h.y, c.y, 0.2), bow.y, on) };
      cordLine(q, h, w, 1, 0, 0); cordLine(q, w, c, k < 1 ? 0 : 5 * (1 - tug), t * 60, tug > 0.4 ? 0.9 : 0);
      if (on > 0.9) for (let i = -1; i <= 1; i++) { px(q, rnd(bow.x) - 1, rnd(bow.y) + i, HEMP[3 - (i + 1) % 2]); px(q, rnd(bow.x) + 1, rnd(bow.y) + i, HEMP[1]); }
      hookPx(q, c.x + dir * 2, c.y, dir); return;
    }
    // torn loose: the hook comes flying home, the cord coiling up behind it
    const b = clamp((t - R.tR) / 0.3, 0, 1); if (b >= 1) return;
    const x = lerp(R.to.x, h.x, b * b), y = lerp(R.to.y, h.y, b) - Math.sin(b * Math.PI) * 26, n = Math.max(20, rnd(Math.hypot(x - h.x, y - h.y)));
    for (let i = 0; i <= n; i++) { const s = i / n; px(q, rnd(lerp(h.x, x, s)), rnd(lerp(h.y, y, s) + Math.sin(s * 14 + t * 30) * 5 * Math.sin(s * Math.PI) * Math.min(1, b * 3)), i % 3 ? HEMP[2] : HEMP[3]); }
    hookPx(q, x, y, -dir);
  };
  FX_KINDS.nbDust = (q, e, u, dt) => { for (let i = 0; i < 7; i++) { const x = e.x + e.dir * (3 + i * 2 + dt * (20 + hash2(i, 1, e.seed) * 30)), y = e.y - dt * 14 * hash2(i, 2, e.seed); disc(q, x, y, 2.8 * (1 - u), (d, ix, iy) => (iy > 0 || bayer(rnd(x) + ix, rnd(y) + iy + 64) > 0.75 - u * 0.5 ? null : iy < -1 ? '#8a7a68' : '#5a4e44')); } };
  // where it came off: a ragged tear of its colour pulled out toward her, thread by thread
  FX_KINDS.nbTear = (q, e, u) => { const C = tones(e.a); for (let i = 0; i < 11; i++) { const an = (i - 5) * 0.19 + (hash2(i, 1, e.seed) - 0.5) * 0.15, L = (16 + hash2(i, 2, e.seed) * 26) * easeOut(clamp(u * 2.4, 0, 1)), s0 = L * clamp((u - 0.25) / 0.75, 0, 1); for (let s = s0; s < L; s++) px(q, rnd(e.x + e.dir * Math.cos(an) * s), rnd(e.y + Math.sin(an) * s - Math.sin(s * 0.16 + i) * 2), s > L - 4 ? C[2] : s > L * 0.5 ? C[1] : C[0]); } };
  // what she took: a light on the end of the cord, a ribbon of it trailing; into her raised hand, held there, closed in
  // her fist and pulled in to her chest, where it spreads over her
  FX_KINDS.nbOrb = (q, e, u, dt) => {
    const a = e.a, R = a.nb, v = View.of(a.actor), C = tones(a); if (!v || !v.p) return;
    const h = handAt(v), pos = s => { const b = smooth(clamp(s / 0.34, 0, 1)); return { x: lerp(R.to.x, h.x, b), y: lerp(R.to.y, h.y - 2, b) - Math.sin(b * Math.PI) * 40 }; }, p = pos(dt), got = dt > 0.34;
    for (let i = 1; i < 34; i++) { const s = dt - i * 0.006; if (s < 0 || dt > 0.54) break; const w = pos(s), y = w.y + Math.sin(i * 0.4 - dt * 20) * (i / 12) * (got ? 0 : 1); px(q, rnd(w.x), rnd(y), i < 8 ? C[2] : i < 20 ? C[1] : C[0]); if (i < 22) px(q, rnd(w.x), rnd(y) + 1, C[i < 12 ? 1 : 0]); }
    const r = got ? 4 * (1 - clamp((dt - 0.62) / 0.2, 0, 1)) + Math.max(0, 2 - (dt - 0.34) * 16) : 3.4;
    if (r > 0.5) disc(q, p.x, p.y, r, d => (d < 0.35 ? C[2] : C[1]));
    if (got && dt < 0.6) { const k = (dt - 0.34) / 0.26, L = rnd(5 + 11 * easeOut(k)); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + 0.2; for (let s = rnd(L * k * 0.9) + 5; s < L + 3; s++) px(q, rnd(p.x + Math.cos(an) * s), rnd(p.y + Math.sin(an) * s), i % 2 ? C[1] : C[2]); } }
    if (dt > 0.66) { const k = (dt - 0.66) / 0.29; for (let i = 0; i < 20; i++) { if (hash2(i, 3, 5) < k) continue; px(q, rnd(a.actor.x + Math.cos(i / 20 * TAU + k) * 12), rnd(a.actor.y - 2 - ((i * 7) % 34) - k * 10), i % 2 ? C[1] : C[2]); } }
  };

  // ---------------------------------------------------------------- hooked into her effects
  const KIT = { vs: { act: vsAct, land: vsLand }, ra: { act: raAct, land: raLand }, nb: { act: nbAct, land: nbLand } };
  const act0 = PartyFx.act, land0 = PartyFx.land, key0 = HeroFx.chargeKey;
  PartyFx.act = function (V, a, t, due, dir, strike) { act0.call(this, V, a, t, due, dir, strike); for (const k in KIT) if (a.move[k] === true) KIT[k].act(V, a, t, due, dir); };
  // (the blast is all its own: none of her stock green burst on top of it)
  PartyFx.land = function (V, e) { if (!(e.act.move.vs === true && e.blow.def.vs === 2)) land0.call(this, V, e); for (const k in KIT) if (e.act.move[k] === true && e.blow.def[k]) { KIT[k].act(V, e.act, e.t, () => false, V.dirOf(e.act.actor)); KIT[k].land(V, e); } };
  // (Rod Arrow's draw lands nothing itself, so it has none of the stock flare)
  HeroFx.chargeKey = function (V, e) { if (e.act.move.ra === true && e.act.actor.kind === 'archer') { raAct(V, e.act, e.t, () => false, V.dirOf(e.act.actor)); return; } return key0.call(this, V, e); };
  const on0 = View.on;
  View.on = function (e) {
    if (e.type === 'rodSet') {
      const u = e.unit, dir = this.F.units.some(h => h.side === 'hero' && h.x > u.x) ? -1 : 1, s = rodSpot(this, u, dir), old = u.rodFx;
      if (!old || old.off != null) u.rodFx = Fx.kind('raRod', { u, x: s.x, y: s.y, dir, t0: e.t, life: 9999 });
      return;
    }
    if (e.type === 'rodDraw') {
      const u = e.unit, R = u.rodFx, A = this.artOf(u); if (!R) return;
      Fx.kind('raRelay', { x: R.x, y: R.y, cx: u.x, cy: u.y - (A.hitY || 25), seed: rnd(e.t * 60) & 255, t0: e.t, life: 0.24 });
      this.lights.push({ x: R.x, y: R.y - 12, r: 36, col: [170, 195, 255], a: 0.35, t0: e.t, life: 0.2 }); return;
    }
    if (e.type === 'rodGone' || e.type === 'vented') return;
    if (e.type === 'nabbed') { this.num(e.unit, null, 0, e.id === 'focus' ? '+2 FOCUS' : e.id.toUpperCase() + ' TAKEN', 'haste', e.t + 0.42); return; }
    return on0.apply(this, arguments);
  };
}

// ---------------------------------------------------------------- the Copper Arrow as a status (the Glossary, its icon, the row)
// and what the fight shows of these. (This file loads after view.js and the glossary, beside gear-ash.js.)
if (typeof GLOSSARY !== 'undefined') {
  const e = { id: 'rodArrow', name: 'Copper Arrow', icon: 'rodArrow', unit: 'turn', short: 'Storm moves hit it 30% harder.', full: "Tess's Rod Arrow is standing in the floor beside it. Storm moves from anyone in the party hit it 30% harder. It lasts for 3 of the enemy's turns." };
  GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e;
}
if (typeof STATUS_ART !== 'undefined') STATUS_ART.rodArrow = { pal: { a: '#ffffff', b: '#ffd8a0', c: '#e08a3a', d: '#7a3a14', e: '#a8c8ff' }, rows: ['.....bbd', '.e...cbb', 'ee..ccdb', '.ee.cd..', '..eccd..', '..cde...', 'dcd.ee..', 'dd...e..'] };
if (typeof unitStatuses === 'function') {
  const us0 = unitStatuses;
  unitStatuses = function (F, u) { const L = us0(F, u); if (u.rodArrow && !u.down) { const G = GLOSS.rodArrow; glossMet('rodArrow'); L.push({ id: 'rodArrow', icon: G.icon, n: u.rodArrow, name: G.name, desc: G.short, unit: G.unit }); } return L; };
}

// (plan 60, 2026-12-16) the rework (Ash's, then Simon's) for Tess. She is drawn 60 times a second. Her draws now go in
// order, each part on its own eased clock: her feet set, her hips settle, her shoulders turn, the bow comes up onto its
// mark, and only then does the string come back to her face (it all moved at once before). Letting go stays a snap
// (0.04 s: a string is fast), and the hand that let go flies back first. Her blows that aren't arrows (the slide, the
// yank, the call) get 0.09 s into the hit, as Simon's thrusts do. Her weight: she sits back into a full draw (42% of
// the way from her back foot to the front, a pixel lower), comes up as the string goes (50%), and follows the arrow
// forward (57%). Shots with a body move of their own (Gore Shot's kick back, the dive, the slide, the haul) keep theirs.
// ?kit=old shows the old version.
//
// (plan 61, 2026-12-16) the second pass, every move of hers held up against the rework's rules:
//  - The arrow goes onto the string by hand. Before, her string hand jumped 8-15 px in one drawing from her hip to the
//    string as the arrow appeared there. Now she takes the arrow from the quiver (it shows in her hand), brings it up and
//    nocks it on the bow wherever the bow is by then, and only then draws. Taking an arrow off the string without
//    shooting it goes the other way: she eases the string forward first, then lifts the arrow off.
//  - The draw ends in a settle: the string reaches her face at 80% of the draw, and her hips go on sinking into the
//    stance for the rest of it (the anchor, then the hold).
//  - Her feet step. A foot that moves more than a pixel or so on the floor is picked up and put down, one foot and then
//    the other (both used to slide across the floor together, up to 7 px). Slides and skids that are meant (Falling
//    Star's slide on her knee, Gale Shot's skid) still slide.
//  - The body moves get a real load and drive. Gore Shot sits back over her rear foot in the charging crouch (30%, was
//    44%), and after the arrow goes she lunges a step after it (64%, was 35%: before, the front foot stepped out but her
//    hips stayed, so her weight went back). Tether Shot rocks back and forth on the windings and sits right back into
//    the yank (from 46% to 12%). Snatch leans on the cord over her back foot, her boot on the planted bow (32% to 6%).
//    Falling Star slides forward on her knee (9 px, she didn't move before) and the last shot blows her back off it.
//  - Heavy releases no longer throw the whole body in one or two drawings (Gale Shot's head jumped 6 px and her string
//    hand 25 px in one drawing): the string snaps on the hit as before, and the body is thrown a moment after (Gale
//    Shot, Heartseeker, Gore Shot, Falling Star's last shot).
//  - Heartseeker is on one knee again. Knell (js/plus/archer-lore.js) reused the names of her kneeling poses, so the long
//    draw had been standing up, dropping onto the knee for the last inch and standing again as it went.
//  - Hawk Dive's spring off the floor takes 0.12 s (was 0.08 s with all its speed at the start: the bow moved 17 px in
//    one drawing).
//  - Items: she rocks back onto her rear foot to wind up and forward into the throw.
if (typeof ANIM59 !== 'undefined' && ANIM59) (() => {
  const P = ARCH_POSES, cl = x => smooth(clamp(x, 0, 1));
  const archDraw = (from, to, u) => {
    const p = poseMix(from, to, cl(u));
    const set = (keys, x) => { for (const k of keys) if (from[k] !== undefined && to[k] !== undefined) p[k] = lerp(from[k], to[k], x); };
    // (plan 61) the string comes to her face by 80% of the draw; her hips go on settling into it to the end
    set(['ff', 'ffy'], cl(u * 1.6)); set(['fb', 'fby'], cl(u * 1.35)); set(['drop', 'hx'], cl(u)); set(['lean', 'tip'], cl(u * 1.15));
    set(['lEx', 'lEy', 'lHx', 'lHy', 'wa'], cl((u - 0.05) / 0.7));
    set(['rEx', 'rEy', 'rHx', 'rHy', 'pull', 'glow'], cl((u - 0.2) / 0.6));
    const fh = from.hx || 0, th = to.hx || 0;
    if (fh || th) { p.ff = lerp(from.ff + fh, to.ff + th, cl(u * 1.6)) - p.hx; p.fb = lerp(from.fb + fh, to.fb + th, cl(u * 1.35)) - p.hx; }
    return p;
  };
  const FULL = /^full|Full/, LOOSE = /oose/, SKID = /^(fsSlide|galeLand)/;
  // where her fingers are on the string for a pose, as the near hand's channels (castRig's O, the other way round)
  const strAt = q => { const N = archRig(Object.assign({}, q, { wk: 1 })).bow.nockAt; return { x: N.x - Math.round(q.lean) * 0.6, y: N.y - Math.round(q.drop) + Math.round(q.air || 0) }; };
  // letting go: the string and the hand on it go at once, the rest follows after
  // (plan 61) the fingers leave the string on the first drawing and fly back from it over two (they used to sit on the
  // string for most of the snap and then jump 20 px in one)
  const archLoose = (from, to, u) => {
    const p = poseMix(from, to, u * u);
    for (const k of ['rEx', 'rEy', 'rHx', 'rHy', 'pull']) if (from[k] !== undefined && to[k] !== undefined) p[k] = lerp(from[k], to[k], cl(u * 2.2));
    if (from.wk > 0.5 && to.wk < 0.5 && u > 0) { const s = strAt(from), h = cl(u * 1.6); Object.assign(p, { wk: 0, pull: 0, rHx: lerp(s.x, to.rHx, h), rHy: lerp(s.y, to.rHy, h) }); }
    return p;
  };
  const stroke = (from, to, u, k) => k.ease === 'in' ? (LOOSE.test(k.pose) ? archLoose(from, to, u) : castStroke(from, to, u)) : FULL.test(k.pose) ? archDraw(from, to, u) : castFlow(from, to, u, k, { step: true, skip: true });
  const tess = (from, to, u, k) => {
    const shot = from.wk > 0.5 && to.wk < 0.5 && (from.pull || 0) >= 0.5 && (k.ease === 'in' || LOOSE.test(k.pose) || (to.glow || 0) >= 0.3);
    if (shot) return archLoose(from, to, u);
    const p = stroke(from, to, u, k);
    // an arrow onto the string: out of the quiver (or from where her hand is), up to the bow, nocked, then drawn
    if (from.wk < 0.5 && to.wk > 0.5) {
      const h = cl(u / 0.6);
      if (h < 1) {
        const s = strAt(Object.assign({}, p, { pull: 0 }));
        Object.assign(p, { wk: 0, pull: 0, ha: 1, haA: lerp(from.ha > 0.5 ? from.haA : 95, p.wa, h), rHx: lerp(from.rHx, s.x, h), rHy: lerp(from.rHy, s.y, h) - 2 * Math.sin(Math.PI * h),
          rEx: lerp(from.rEx, to.rEx, h), rEy: lerp(from.rEy, to.rEy, h), glow: lerp(from.glow || 0, 0.15, h) });
      } else Object.assign(p, { wk: 1, ha: 0, pull: lerp(0, to.pull, cl((u - 0.6) / 0.4)), glow: lerp(0.15, to.glow || 0, cl((u - 0.6) / 0.4)) });
    } else if (from.wk > 0.5 && to.wk < 0.5) {
      // an arrow taken off the string unshot: the draw eased forward first, then the arrow lifted off in her hand
      if (u < 0.3) Object.assign(p, { wk: 1, ha: 0, pull: lerp(from.pull || 0, 0, cl(u / 0.3)) });
      else {
        const h = cl((u - 0.3) / 0.7), s = strAt(Object.assign({}, p, { pull: 0 }));
        Object.assign(p, { wk: 0, pull: 0, ha: to.ha > 0.5 || h < 0.85 ? 1 : 0, haA: lerp(p.wa, to.ha > 0.5 ? to.haA : 95, h), rHx: lerp(s.x, to.rHx, h), rHy: lerp(s.y, to.rHy, h) });
      }
    } else if (from.wk < 0.5 && to.wk < 0.5 && (to.ha > 0.5) !== (from.ha > 0.5)) p.ha = to.ha > 0.5 ? (u > 0.6 ? 1 : 0) : (u < 0.85 ? 1 : 0);          // (an arrow shows once the hand is at the quiver)
    // her feet: a foot that moves on the floor is lifted on the way, one and then the other
    if (!from.air && !to.air && !from.bk && !to.bk && !from.jy && !to.jy && !SKID.test(k.pose)) {
      const fh = from.hx || 0, th = to.hx || 0, f0 = from.ff + fh, f1 = to.ff + th, b0 = from.fb + fh, b1 = to.fb + th, df = Math.abs(f1 - f0), db = Math.abs(b1 - b0);
      if (df > 0.8 || db > 0.8) {
        let sf, sb;
        if (k.ease === 'in') { sf = cl(u * 1.55); sb = cl(u * 1.26); }
        else if (df > 0.8 && db > 0.8) { const a = cl(u / 0.6), b = cl((u - 0.35) / 0.6); if (df >= db) { sf = a; sb = b; } else { sf = b; sb = a; } }
        else sf = sb = cl(u / 0.85);
        const lift = (d, s) => d > 0.8 ? Math.sin(Math.PI * s) * Math.min(3, 0.5 + 0.45 * d) : 0;
        p.ff = lerp(f0, f1, sf) - (p.hx || 0); p.fb = lerp(b0, b1, sb) - (p.hx || 0);
        p.ffy = lerp(from.ffy || 0, to.ffy || 0, sf) + lift(df, sf); p.fby = lerp(from.fby || 0, to.fby || 0, sb) + lift(db, sb);
      }
    }
    return p;
  };
  castLive(P, 'archer', ART.archer, tess);
  castRetime('archer', { want: (b, k) => LOOSE.test(k[1]) ? 0 : 0.09 });
  const own = /^(gore|wing|sh[A-Z]|stone|ra[A-Z]|nb|hd|fs|gale|ts|mv|bs|rm)/, names = Object.keys(P).filter(n => !own.test(n));
  castWeigh(P, ARCH, 0.42, names.filter(n => FULL.test(n)), 1);
  castWeigh(P, ARCH, 0.57, names.filter(n => /[lL]ooseF|[lL]oose(Lo|Up)F/.test(n)));
  castWeigh(P, ARCH, 0.5, names.filter(n => LOOSE.test(n) && !/[lL]ooseF|[lL]oose(Lo|Up)F/.test(n)));

  // ---------------------------------------------------------------- (plan 61) the second pass
  // weigh: hips w of the way from the back foot to the front, both feet kept where they are on the floor, a lifted one too
  // (the boot on the planted bow). bow: the far hand kept where it is as well (the bow stood in the floor).
  const weigh = (names, w, o = {}) => { for (const n of names) { const p = P[n], h0 = p.hx || 0, fW = p.ff + h0, bW = p.fb + h0, hx = bW + w * (fW - bW);
    if (o.bow) { p.lHx -= hx - h0; p.lEx -= hx - h0; }
    Object.assign(p, { ff: fW - hx, fb: bW - hx, hx, drop: p.drop + (o.sink || 0) }); } };
  const arms = q => ({ lEx: q.lEx, lEy: q.lEy, lHx: q.lHx, lHy: q.lHy, wa: q.wa, pull: q.pull, wk: q.wk, rEx: q.rEx, rEy: q.rEy, rHx: q.rHx, rHy: q.rHy, glow: q.glow });
  const keys = (id, i, K) => { const b = MOVES[id] && MOVES[id].blows[i]; if (b) b.keys = K; };
  P.nock.ha = 1; P.nock.haA = 100;          // (the arrow she has taken out of the quiver shows in her hand)
  castWeigh(P, ARCH, 0.36, ['tossW']); castWeigh(P, ARCH, 0.56, ['toss']); castWeigh(P, ARCH, 0.52, ['tossF']);

  // Gore Shot: sat back over her rear foot in the crouch, head down; the string goes on the hit, then she lunges a step after it
  castWeigh(P, ARCH, 0.3, ['goreCr']); castWeigh(P, ARCH, 0.28, ['goreFull'], 1);
  castWeigh(P, ARCH, 0.64, ['goreLoose']); castWeigh(P, ARCH, 0.58, ['goreLooseF']);
  P.goreLoose0 = Object.assign({}, P.goreFull, arms(P.goreLoose));
  keys('goreShot', 0, [[-1.1, 'goreCr', 0.1], [-0.05, 'goreFull', 1], [0, 'goreLoose0', 0.045, 'in'], [0.12, 'goreLoose', 0.11, 'out'], [0.3, 'goreLooseF', 0.16]]);
  if (MOVES.goreShot) MOVES.goreShot.tail = [[0.48, 'settle', 0.18], [0.66, 'idle', 0.18]];

  // Gale Shot: sat back into the heavy draw; the string goes on the hit, then the kick lifts her off her feet and she skids
  castWeigh(P, ARCH, 0.38, ['galeFull']); castWeigh(P, ARCH, 0.5, ['galeLand']);
  P.galeLoose0 = Object.assign({}, P.galeFull, arms(P.galeLoose));
  keys('galeShot', 0, [[-0.86, 'draw', 0.18], [-0.45, 'full', 0.34], [-0.05, 'galeFull', 0.38], [0, 'galeLoose0', 0.045, 'in'], [0.1, 'galeLoose', 0.1, 'out'], [0.22, 'galeLand', 0.12, 'in']]);
  if (MOVES.galeShot) MOVES.galeShot.tail = [[0.38, 'settle', 0.16], [0.54, 'idle', 0.16]];

  // Heartseeker: her own kneeling poses back (archer.js's, before Knell took their names), sat back for the last inch;
  // the string goes on the hit, and then the kick rocks her back on her knee
  P.hsDraw = castPose(archAim(10, -21, 0, 0.4, { ff: 8, fb: -8, drop: 6, lean: 0 }));
  P.hsFull = castPose(archAim(10, -21, 0, 1, { ff: 8, fb: -9, drop: 7, lean: -2, tip: -4 }));
  P.hsLooseF = castPose({ ff: 8, fb: -9, drop: 7, lean: 1, lEx: 6, lEy: -23, lHx: 11, lHy: -21, wa: 12, pull: 0, wk: 0, rEx: -9, rEy: -22, rHx: -12, rHy: -20, glow: 0 });
  castWeigh(P, ARCH, 0.46, ['hsDraw']); castWeigh(P, ARCH, 0.4, ['hsFull']); castWeigh(P, ARCH, 0.34, ['knFullB']);
  castWeigh(P, ARCH, 0.26, ['knKick']); castWeigh(P, ARCH, 0.5, ['hsLooseF']);
  P.hsLoose = Object.assign({}, P.knFullB, { lEx: 6, lEy: -23, lHx: 11, lHy: -21, wa: 2, pull: 0, wk: 0, rEx: -9, rEy: -22, rHx: -12, rHy: -24, glow: 0.5 });
  if (MOVES.heartseeker) {
    MOVES.heartseeker.lead = [[0.14, 'nock', 0.12], [0.36, 'hsDraw', 0.2]];
    keys('heartseeker', 0, [[-1.2, 'hsDraw', 0.1], [-0.6, 'hsFull', 0.55], [-0.05, 'knFullB', 0.5], [0, 'hsLoose', 0.045, 'in'], [0.1, 'knKick', 0.09, 'out'], [0.3, 'hsLooseF', 0.16]]);
    MOVES.heartseeker.tail = [[0.52, 'settle', 0.22], [0.68, 'idle', 0.16]];          // (up off her knee over 0.22 s: it was 0.04 s)
  }

  // Falling Star: she lands from the hop into a slide on her knee and slides on (9 px) as she shoots; rises where the slide
  // left her, and the last flat shot's kick blows her back off her feet to where she stood
  for (const [n, h] of [['fsSlide', 3], ['fsSlideL', 6]]) P[n].hx = (P[n].hx || 0) + h;
  P.fsSlideE = Object.assign({}, P.fsSlideL, { hx: (P.fsSlideL.hx || 0) + 3, lean: -3, tip: -2, rHx: -12, rHy: -21, glow: 0 });
  P.fsGaleFull = Object.assign({}, P.galeFull, { hx: (P.galeFull.hx || 0) + 9 });
  P.fsGaleLoose0 = Object.assign({}, P.galeLoose0, { hx: (P.galeLoose0.hx || 0) + 9 });
  keys('fallingStar', 2, [[-0.1, 'fsSlide', 0.11, 'in'], [0, 'fsSlideL', 0.09, 'in'], [0.07, 'fsSlideE', 0.07, 'out']]);
  keys('fallingStar', 3, [[-0.08, 'fsGaleFull', 0.12, 'out'], [0, 'fsGaleLoose0', 0.045, 'in'], [0.1, 'galeLoose', 0.1, 'out'], [0.22, 'galeLand', 0.12, 'in']]);          // (and from the skid straight into the shot at the sky)

  // Tether Shot: rocks forward and back on the windings, sits right back into the yank (her front foot comes up), and
  // steps in to catch the arrow
  for (const [n, w, s] of [['tsDraw', 0.44], ['tsFull', 0.4, 1], ['tsLoose', 0.5], ['tsLooseF', 0.55], ['tsGrab', 0.5], ['tsBrace', 0.4], ['tsWind', 0.46], ['tsWind2', 0.34],
    ['tsHaul', 0.3], ['tsYank', 0.12], ['tsYankF', 0.18], ['tsCatch', 0.55], ['tsTwirl', 0.5], ['tsStow', 0.48]]) castWeigh(P, ARCH, w, [n], s || 0);
  if (MOVES.tetherShot) keys('tetherShot', 1, MOVES.tetherShot.blows[1].keys.map(k => k[1] === 'tsCatch' ? [k[0], k[1], 0.14, k[3]] : k));          // (the step in to the catch has time for its 9 px)

  // Snatch: the bow stood in the floor and her boot against it; she hauls on the cord over her back foot, rocking in to the
  // bow between pulls
  castWeigh(P, ARCH, 0.55, ['nbPlant']); weigh(['nbBoot'], 0.32, { bow: true }); weigh(['nbHaul'], 0.1, { bow: true }); weigh(['nbHaul2'], 0.06, { bow: true }); weigh(['nbRip'], 0.1, { bow: true });
  castWeigh(P, ARCH, 0.5, ['nbCatch']); castWeigh(P, ARCH, 0.48, ['nbKeep']);
  if (MOVES.snatch) keys('snatch', 1, MOVES.snatch.blows[1].keys.map(k => k[1] === 'nbHaul2' ? [k[0], k[1], 0.2, k[3]] : k[1] === 'nbHop' ? [k[0], k[1], 0.16, k[3]] : k));          // (the big heave and the hop forward out of it have time for their 8 px)

  // Burrow Shot: down out of the little hop over 0.12 s (was 0.1 s)
  if (MOVES.burrowShot) keys('burrowShot', 0, MOVES.burrowShot.blows[0].keys.map(k => k[1] === 'bsLooseF' ? [0.12, k[1], 0.12, k[3]] : k));

  // Hawk Dive: the spring off the floor has time (0.12 s, evenly; it was 0.08 s with all its speed in the first drawings)
  if (MOVES.hawkDive) { const K = MOVES.hawkDive.blows[0].keys.slice(), i = K.findIndex(k => k[1] === 'hdSpring');
    if (i > 0) { K[i - 1] = [-1.26, 'hdCrouchB', 0.14]; K[i] = [K[i][0], 'hdSpring', 0.12]; keys('hawkDive', 0, K); } }
})();
