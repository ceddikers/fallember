'use strict';
// (v0.53 plan 17; round 2, v0.54) The archer: her charge to perfect, and her three new moves. Data first (MOVES, ARTS,
// LEARN, the notch on each of her shots), then poses, effects, sounds and her tension bar (page only).
// The design is in docs/plan/done/17-new-moves.md, "Round 2". The user, 2026-12-06: "the archer needs a different charge up
// method, like charge until a perfect point maybe? instead of just filling a gauge, cause its a bit easy"; "ricochet too
// similar to electric train"; "hawk dive is a bit like.. why would an archer run up to an enemy?"
//
// The charge to perfect: every hold of hers carries notch (0-1), where the perfect point sits on her tension bar. The bar
// fills slowly at first and faster and faster as the bow bends (notch x (time drawn / draw time)^2: it reaches the notch
// as the blow lands). Let go on the notch: clean; close: good (both windows TAUT_K of the usual, js/engine.js); hold past
// the late window and she overdraws: the bow shakes, the bar flashes red and slides back, and it is a miss.
//   Piercing Shot (level 7, replaces Ricochet): one long charge; the arrow goes straight through every enemy in line, a
//     hit on each, and pins into the ground behind the last.
//   Hawk Dive (level 9): she never leaves her place. A backflip up off her own spot, the hang at the top upside down while
//     she draws (the charge, in slow motion), the shot down across onto it, and the landing where she took off.
//   Quickdraw (level 11): five charges in a row, each shorter, each notch somewhere new; the last loosed as she spins.

Object.assign(MOVES, {
  piercingShot: {
    name: 'Piercing Shot', who: 'archer', ranged: true, cost: 2, delay: 1, kind: 'hold', all: true, noCut: true, pc: true,
    hint: 'One long draw. The arrow flies through every enemy in its line.',
    note: 'Hits every enemy once.',
    lead: [[0.12, 'nock', 0.1]],
    blows: [
      { at: 1.32, input: 'hold', wt: 9, str: 1.82, wind: -1.0, sfx: 'draw', notch: 0.74, pc: true,
        keys: [[-0.98, 'pcDraw', 0.22], [-0.05, 'pcFull', 0.85], [0, 'pcLoose', 0.045, 'in'], [0.12, 'pcLooseF', 0.08, 'out'], [0.44, 'pcWatch', 0.26]] },
    ],
    tail: [[0.74, 'settle', 0.24], [1.02, 'idle', 0.24]], end: 1.06,
  },
  // (ranged: she stays on her own spot, and springs straight up from it)
  hawkDive: {
    name: 'Hawk Dive', who: 'archer', ranged: true, cost: 2, delay: 1, kind: 'hold', noCut: true, hd: true,
    hint: 'She backflips straight up and shoots the targeted enemy upside down from the top.',
    note: 'A clean shot from above is always a critical hit.',
    lead: [[0.16, 'hdSet', 0.14]],
    blows: [
      { at: 1.76, input: 'hold', wt: 8, str: 2.76, sureCrit: true, wind: -0.64, sfx: 'draw', notch: 0.6, hd: true,
        keys: [[-1.38, 'hdCrouch', 0.2], [-1.24, 'hdCrouchB', 0.12], [-1.12, 'hdSpring', 0.08, 'out'], [-0.88, 'hdTuck', 0.24, 'out'],
          [-0.64, 'hdOpen', 0.24, 'out'], [-0.05, 'hdFull', 0.59], [0, 'hdLoose', 0.045, 'in'], [0.14, 'hdLooseF', 0.14, 'out'], [0.24, 'hdLooseH', 0.1],
          [0.38, 'hdTuck2', 0.14, 'in'], [0.52, 'hdLand', 0.13, 'in'], [0.521, 'hdLand0', 0.001], [0.68, 'hdAbsorb', 0.14, 'out']] },
    ],
    tail: [[0.96, 'hdRise', 0.26], [1.3, 'idle', 0.3]], end: 1.34,
  },
  quickdraw: {
    name: 'Quickdraw', who: 'archer', ranged: true, cost: 3, delay: 1.4, kind: 'hold', noCut: true, qd: true,
    hint: 'Five arrows at the targeted enemy, each drawn faster than the last.',
    note: 'Each clean arrow builds Steady.',
    lead: [[0.12, 'nock', 0.1]],
    blows: [
      { at: 1.0, input: 'hold', qd: 1, wt: 3, str: 0.69, wind: -0.72, sfx: 'draw', arrow: 1, notch: 0.72,
        keys: [[-0.72, 'qdNock1', 0.16], [-0.7, 'qdSet1', 0.02], [-0.36, 'qdDraw1', 0.34], [-0.05, 'qdFull1', 0.31], [0, 'qdLoose1', 0.045, 'in'], [0.1, 'qdLooseF1', 0.06, 'out']] },
      { at: 1.8, input: 'hold', qd: 2, wt: 3, str: 0.69, wind: -0.5, sfx: 'draw', arrow: 1, notch: 0.46,
        keys: [[-0.5, 'qdGrab2', 0.14], [-0.36, 'qdNock2', 0.12], [-0.34, 'qdSet2', 0.02], [-0.04, 'qdFull2', 0.3], [0, 'qdLoose2', 0.04, 'in'], [0.09, 'qdLooseF2', 0.05, 'out']] },
      { at: 2.48, input: 'hold', qd: 3, wt: 3, str: 0.69, wind: -0.4, sfx: 'draw', arrow: 1, notch: 0.8,
        keys: [[-0.4, 'qdGrab3', 0.12], [-0.28, 'qdNock3', 0.1], [-0.26, 'qdSet3', 0.02], [-0.04, 'qdFull3', 0.22], [0, 'qdLoose3', 0.035, 'in'], [0.08, 'qdLooseF3', 0.05, 'out']] },
      { at: 3.06, input: 'hold', qd: 4, wt: 3, str: 0.69, wind: -0.32, sfx: 'draw', arrow: 1, notch: 0.38,
        keys: [[-0.32, 'qdGrab4', 0.1], [-0.22, 'qdNock4', 0.08], [-0.2, 'qdSet4', 0.02], [-0.03, 'qdFull4', 0.17], [0, 'qdLoose4', 0.03, 'in'], [0.08, 'qdLooseF4', 0.05, 'out']] },
      // the last as she spins round: turned away (the far hand takes an arrow), round, the arrow on the string as she
      // comes back to face it, and loosed straight off the turn
      { at: 3.58, input: 'hold', qd: 5, wt: 6, str: 1.44, wind: -0.3, sfx: 'draw', arrow: 2, notch: 0.62,
        keys: [[-0.27, 'qdSpA', 0.09], [-0.19, 'qdSpB', 0.08], [-0.11, 'qdSpC', 0.08], [-0.1, 'qdSpSet', 0.01], [-0.02, 'qdFull5', 0.08], [0, 'qdLoose5', 0.02, 'in'], [0.16, 'qdLooseF5', 0.14, 'out']] },
    ],
    tail: [[0.5, 'settle', 0.22], [0.78, 'idle', 0.24]], end: 0.82,
  },
});
ARTS.archer.skills.push('piercingShot', 'hawkDive', 'quickdraw');
Object.assign(LEARN.archer, { piercingShot: { lv: 7 }, hawkDive: { lv: 9 }, quickdraw: { lv: 11 } });

// (round 2) Falling Star, her first ultimate, pressed her way: two charges to perfect. The first draw looses a run of
// four arrows (the release is the first; three more follow by themselves, as good as it); the second, drawn long at the
// sky, brings the star down on it a moment after she lets go.
// (v0.89.1, plan 43) The four shots each from a stance of its own (standing, off a hop, from a slide on her knee, and one
// that kicks her off her feet), and each that lands leaves a star over them (pin, partyfx.js aPins); the arrow she sends up
// joins the four into one, and that is what falls. No time, key or number is changed.
Object.assign(MOVES.fallingStar, {
  hint: 'Two long draws. The first looses four arrows, the second brings a star down. Let go on each bright notch.',
  note: 'Hits the targeted enemy. Time both draws right for full power.',
  keyed: false, qte: undefined, ultWord: 'DRAW',
  blows: [
    { at: 1.2, input: 'hold', wt: 4, str: 0.8, wind: -0.9, sfx: 'draw', ult: 'cut', arrow: 1, pin: 1, body: true, notch: 0.56,
      keys: [[-0.86, 'draw', 0.2], [-0.45, 'full', 0.36], [-0.05, 'fullB', 0.38], [0, 'loose', 0.045, 'in'], [0.1, 'looseF', 0.06, 'out']] },
    { at: 1.62, input: 'auto', from: 0, wt: 4, str: 0.8, ult: 'cut', arrow: 1, pin: 2, body: true, keys: [[-0.2, 'fullLo', 0.06], [-0.08, 'fsHop', 0.12, 'out'], [0, 'fsHopL', 0.045, 'in'], [0.06, 'fsHopL', 0.04]] },
    { at: 1.9, input: 'auto', from: 0, wt: 4, str: 0.8, ult: 'cut', arrow: 1, pin: 3, body: true, keys: [[-0.1, 'fsSlide', 0.11, 'in'], [0, 'fsSlideL', 0.045, 'in'], [0.07, 'fsSlideL', 0.04]] },
    { at: 2.18, input: 'auto', from: 0, wt: 4, str: 0.8, ult: 'cut', arrow: 1, pin: 4, body: true, keys: [[-0.08, 'galeFull', 0.12, 'out'], [0, 'galeLoose', 0.045, 'in'], [0.17, 'galeLand', 0.1, 'in'], [0.34, 'settle', 0.14]] },
    { at: 3.5, input: 'hold', beat: true, wt: 0, wind: -0.95, sfx: 'charge', sky: true, notch: 0.84,
      keys: [[-0.9, 'drawUp', 0.22], [-0.05, 'fullUp', 0.75], [0, 'looseUp', 0.045, 'in'], [0.14, 'looseUpF', 0.08, 'out']] },
    { at: 3.96, input: 'auto', from: 4, wt: 14, str: 2.6, mag: 1.0, ult: 'fall', star: true, arrow: 1, rain: 1, body: true, keys: [[-0.14, 'rnUp', 0.16, 'out'], [0, 'rnDn', 0.07, 'in'], [0.14, 'rnDn2', 0.1, 'out']] },
  ],
});

// Where the perfect point sits on the bar for each shot of hers (set by the shot, never random), by blow
{
  const NOTCH = { bowShot: [0.62, 0.78], pinShot: [0.5], galeShot: [0.68], heartseeker: [0.86], arrowRain: [0.58], study: [0.66],
    goreShot: [0.8], wingbeat: [0.54], stoneskin: [0.45], shellWard: [0.6] };
  for (const id in NOTCH) { let k = 0; for (const b of MOVES[id].blows) if (b.input === 'hold') b.notch = NOTCH[id][k++]; }
  // and her words: let go on the notch, not as it flares
  for (const id in MOVES) {
    const m = MOVES[id];
    if (m.who !== 'archer' || !m.blows.some(b => b.notch != null)) continue;
    if (m.hint) m.hint = m.hint.replace(/([Ll])et go as (it|the arrowhead) flares/, (s, l) => l + 'et go on the bright notch');
    // (main.js asks a move for its prompt line; the ultimate's cutscene has none)
    if (!m.prompt) m.prompt = (a) => (a.move.ult || a.done ? '' : 'Hold Space or the left button to draw · let go as the shot meets its outline');
  }
}

// ---------------------------------------------------------------- the page: poses, effects, sounds, the bar
if (typeof document !== 'undefined' && typeof ARCH_POSES !== 'undefined') {
  const P = ARCH_POSES, cp = o => castPose(o);
  // (the channels these moves add, on every pose of hers, so a move can ease into them from any pose)
  const ADD = { roll: 0, piv: 20, jy: 0, ha: 0, haA: 0 };

  // --- Piercing Shot: a wide braced stance, sunk low and leaning back into the longest level draw she has; the loose
  // throws the string hand far back and rocks her onto the front foot; then she holds the bow out after it
  P.pcDraw = cp(archAim(10, -21, 0, 0.45, { ff: 9, fb: -8, drop: 3, lean: -1, tip: -2 }));
  P.pcFull = cp(archAim(11, -21, 0, 1, { ff: 10, fb: -9, drop: 5, lean: -3, tip: -6 }));
  P.pcLoose = cp({ ff: 10, fb: -9, drop: 5, lean: 1, tip: -2, lEx: 7, lEy: -23, lHx: 12, lHy: -21, wa: 0, pull: 0, wk: 0, rEx: -9, rEy: -23, rHx: -13, rHy: -25, glow: 0.5 });
  P.pcLooseF = cp(Object.assign({}, P.pcLoose, { lean: 3, tip: 2, wa: 4, rHx: -13, rHy: -21, glow: 0 }));
  P.pcWatch = cp({ ff: 9, fb: -8, drop: 3, lean: 1, tip: 0, lEx: 7, lEy: -22, lHx: 12, lHy: -21, wa: 6, pull: 0, wk: 0, rEx: -7, rEy: -19, rHx: -5, rHy: -15, glow: 0 });

  // --- Hawk Dive: all on her own spot. jy: off the floor; roll: turned over (negative: head back, a backflip); piv: how
  // high above her feet she turns. At the top she hangs head down, legs split wide against the sky, and draws.
  P.hdSet = cp(archAim(8, -17, 20, 0, { ff: 6, fb: -6, drop: 3, lean: 1, tip: -10, glow: 0 }));
  // the gather: deep, hips back, both arms swung down behind her with the bow
  P.hdCrouch = cp({ ff: 5, fb: -4, drop: 8, lean: 3, tip: 6, lEx: 0, lEy: -14, lHx: -3, lHy: -10, wa: 70, pull: 0, wk: 1, rEx: -6, rEy: -14, glow: 0 });
  P.hdCrouchB = cp(Object.assign({}, P.hdCrouch, { drop: 10, lean: 4, tip: 8, lHx: -5, lHy: -9, wa: 76 }));
  // the spring: up on her toes, stretched long, arms thrown up over her head, already tipping back
  P.hdSpring = cp({ jy: 12, roll: -18, piv: 22, ff: 3, fb: -2, ffy: 3, fby: 4, drop: -1, lean: -2, tip: -12, lEx: 2, lEy: -32, lHx: 3, lHy: -38, wa: -84, pull: 0, wk: 1, rEx: -5, rEy: -30, glow: 0 });
  // tucked: knees to her chest, chin in, the bow drawn in; turning fast
  P.hdTuck = cp({ jy: 58, roll: -118, piv: 22, ff: 4, ffy: 9, fb: 1, fby: 8, drop: 3, lean: 3, tip: 16, lEx: 3, lEy: -20, lHx: 7, lHy: -22, wa: -30, pull: 0, wk: 1, rEx: -5, rEy: -20, glow: 0 });
  // opened out at the top, head down: legs split wide, the bow out over her head (aimed down across at it)
  const HANG = { piv: 22, ff: 7, ffy: 2, fb: -8, fby: 3, drop: 0, lEx: 3, lEy: -31, rEx: -5, rEy: -27 };
  P.hdOpen = cp(archAim(2, -36, -128, 0.15, Object.assign({}, HANG, { jy: 70, roll: -196, lean: -3, tip: -14, glow: 0.2 })));
  P.hdFull = cp(archAim(2, -37, -122, 1, Object.assign({}, HANG, { jy: 76, roll: -206, ff: 8, fb: -9, lean: -4, tip: -18 })));
  P.hdLoose = cp(Object.assign({}, HANG, { jy: 76, roll: -210, ff: 8, fb: -9, lean: -3, tip: -16, lHx: 3, lHy: -38, wa: -122, pull: 0, wk: 0, rEx: -6, rEy: -22, rHx: -9, rHy: -18, glow: 0.5 }));
  P.hdLooseF = cp(Object.assign({}, P.hdLoose, { jy: 70, roll: -232, lean: -2, tip: -8, wa: -96, ff: 6, fb: -6, glow: 0 }));
  //   (round 3) a short hang after the loose, the bow still out along the shot, before she tucks to come down
  P.hdLooseH = cp(Object.assign({}, P.hdLooseF, { jy: 66, roll: -238, tip: -6 }));
  P.hdTuck2 = cp(Object.assign({}, P.hdTuck, { jy: 30, roll: -318, wk: 0, lHx: 8, lHy: -20, wa: -10 }));
  // down where she started: the feet first, then the knees soak it up, arms out for balance
  P.hdLand = cp({ jy: 0, roll: -360, piv: 18, ff: 6, fb: -5, drop: 7, lean: 5, tip: 12, lEx: 6, lEy: -15, lHx: 11, lHy: -13, wa: 40, pull: 0, wk: 0, rEx: -7, rEy: -15, rHx: -11, rHy: -12, glow: 0 });
  P.hdLand0 = cp(Object.assign({}, P.hdLand, { roll: 0 }));
  P.hdAbsorb = cp(Object.assign({}, P.hdLand0, { drop: 9, lean: 6, tip: 14, lHy: -12, rHy: -11 }));
  P.hdRise = cp({ ff: 6, fb: -5, drop: 2, lean: 1, tip: 2, lEx: 5, lEy: -18, lHx: 9, lHy: -15, wa: 22, pull: 0, wk: 0, rEx: -6, rEy: -19, rHx: -3, rHy: -14, glow: 0 });

  // --- Quickdraw: each shot from its own stance, sinking lower as the tempo rises. For each: the hand to the quiver
  // (an arrow comes out in it: ha, at haA), up to the string with the arrow lined up where it will sit (so putting it on
  // the string, wk, changes nothing you can see), the draw, the release, the string hand flung back.
  const QS = [null,
    { bx: 10, by: -21, ff: 7, fb: -6, drop: 2, lean: -2, tip: -4 },
    { bx: 10, by: -21, ff: 8, fb: -6, drop: 3, lean: -1, tip: -2 },
    { bx: 11, by: -20, ff: 9, fb: -7, drop: 4, lean: 0, tip: 2 },
    { bx: 11, by: -19, ff: 9, fb: -8, drop: 5, lean: 1, tip: 4 },
    { bx: 11, by: -21, ff: 8, fb: -7, drop: 3, lean: 0, tip: 0 },
  ];
  for (let i = 1; i <= 5; i++) {
    const S = QS[i], st = { ff: S.ff, fb: S.fb, drop: S.drop, lean: S.lean, tip: S.tip }, bow = { lEx: S.bx - 4, lEy: S.by - 2, lHx: S.bx, lHy: S.by, wa: 0 };
    P['qdGrab' + i] = cp(Object.assign({}, st, bow, { lean: S.lean + 1, pull: 0, wk: 0, ha: 1, haA: 100, rEx: -8, rEy: -18, rHx: -7, rHy: -13, glow: 0 }));
    P['qdNock' + i] = cp(Object.assign({}, st, bow, { pull: 0, wk: 0, ha: 1, haA: 0, rEx: -4, rEy: S.by + 2, rHx: S.bx - 3, rHy: S.by, glow: 0 }));
    P['qdSet' + i] = cp(archAim(S.bx, S.by, 0, 0, Object.assign({}, st, { ha: 0, glow: 0.1 })));
    P['qdDraw' + i] = cp(archAim(S.bx, S.by, 0, 0.5, Object.assign({}, st)));
    P['qdFull' + i] = cp(archAim(S.bx, S.by, 0, 1, Object.assign({}, st, { drop: S.drop + 1, lean: S.lean - 1 })));
    P['qdLoose' + i] = cp(Object.assign({}, st, { drop: S.drop + 1, lEx: S.bx - 4, lEy: S.by - 2, lHx: S.bx + 1, lHy: S.by, wa: 2, pull: 0, wk: 0, rEx: -8, rEy: S.by - 1, rHx: -10, rHy: S.by - 3, glow: 0.4 }));
    P['qdLooseF' + i] = cp(Object.assign({}, P['qdLoose' + i], { lean: S.lean + 1, wa: 10, rHx: -11, rHy: S.by, glow: 0 }));
  }
  // the spin: wound up with an arrow snatched from the quiver, turned away (drawn facing home), round again with the
  // arrow at the string, and the follow-through held: arms flung wide, the cape still swinging
  P.qdSpA = cp({ ff: 5, fb: -4, drop: 4, lean: -2, tip: 4, lEx: 3, lEy: -19, lHx: 6, lHy: -18, wa: 40, pull: 0, wk: 0, ha: 1, haA: 100, rEx: -7, rEy: -18, rHx: -6, rHy: -14, glow: 0 });
  P.qdSpB = cp({ fl: 1, ff: 2, fb: -3, drop: 3, lean: 2, tip: 0, lEx: 5, lEy: -21, lHx: 8, lHy: -22, wa: -20, pull: 0, wk: 0, ha: 1, haA: 60, rEx: -5, rEy: -20, rHx: -2, rHy: -19, glow: 0 });
  P.qdSpC = cp(Object.assign({}, P.qdNock5, { fl: 0, ff: 7, fb: -6, lean: 1 }));
  P.qdSpSet = cp(Object.assign({}, P.qdSet5, { ff: 7, fb: -6, lean: 1 }));
  P.qdLooseF5 = cp(Object.assign({}, P.qdLoose5, { lean: 2, drop: 4, tip: 2, wa: 14, lHx: QS[5].bx + 2, rEx: -9, rEy: -24, rHx: -13, rHy: -26, glow: 0 }));

  for (const k in P) for (const c in ADD) if (P[k][c] === undefined) P[k][c] = ADD[c];

  // --- where her arrowhead is when she is turned over (roll) or turned away (fl): her own crystal(p) is the drawing's,
  // upright and unmirrored. Turned the way js/pix.js sprDraw turns her: about the point piv above her feet.
  const ART_A = ART.archer, crystal0 = ART_A.crystal.bind(ART_A), cloth0 = ART_A.cloth.bind(ART_A);
  const turned = (p, c) => {
    const s1 = (p.fl || 0) > 0.5 ? -1 : 1, r = (p.roll || 0) * D2R, pv = p.piv || 20;
    if (!r) return { x: s1 * c.x, y: c.y };
    const cs = Math.cos(r), sn = Math.sin(r);
    return { x: s1 * (cs * c.x - sn * (c.y + pv)), y: -pv + sn * c.x + cs * (c.y + pv) };
  };
  ART_A.crystal = p => turned(p, crystal0(p));
  // her cape and hair still fall toward the floor when she is upside down (their rest angle is in her own frame)
  ART_A.cloth = (p, t) => {
    const C = cloth0(p, t);
    if (p.roll) { C.cape = Object.assign({}, C.cape, { dir: C.cape.dir - p.roll }); C.tail = Object.assign({}, C.tail, { dir: C.tail.dir - p.roll }); }
    return C;
  };
  // overdrawn: the bow shakes in her hands, a fast small tremble that dies away (js/view.js asks the art for liftOf)
  const lift0 = ART_A.liftOf;
  ART_A.liftOf = (p, v, t, a) => {
    const L0 = lift0 ? lift0(p, v, t, a) : null;
    if (!a || a.actor !== v.u) return L0;
    const ob = a.blows.find(b => b.over != null && t >= b.over && t < b.over + 0.34);
    if (!ob) return L0;
    const k = 1 - (t - ob.over) / 0.34, s = Math.floor(t * 40) % 2 ? 1 : -1;
    return { x: (L0 ? L0.x : 0) + Math.round(s * 1.4 * k), y: (L0 ? L0.y : 0) };
  };

  const T = PFX.archer, ASH = PFX.ash, ring3 = C => [C[4], C[3], C[2]];
  // her pose, and where her feet are on the stage, at fight time tt of a move (to place what she kicks up)
  const posAt = (V, a, tt) => {
    const p = poseAt(actionKeys(a), ART_A.poses, ART_A.rest, tt), st = V.strikeAt(a), adv = p.adv || 0;
    return { p, x: lerp(a.actor.x, st.x, adv) + V.pastOf(a, p), y: lerp(a.actor.y, st.y, adv) };
  };
  const contactOf = (V, u, dir, dy = 0) => { const A = V.artOf(u); return { x: u.x - dir * (A.hitX || 5), y: u.y - (A.hitY || 25) + dy }; };
  const arrowFrom = (V, a, tt) => { const q = posAt(V, a, tt), h = ART_A.crystal(q.p); return { x: q.x + h.x, y: q.y - Math.round(q.p.jy || 0) + h.y }; };

  // ---------------------------------------------------------------- (round 3) the shot waits for the release
  // Her arrows used to leave the string at the notch's moment whether she had let go or not, so an overdraw (a miss)
  // still flew true. Now a shot still being drawn waits: let go late, it goes then; held too long, it slips off the
  // string as the bow shakes and goes wide: fluttering, dipping low, and skidding along the floor short of it.
  const stillDrawn = b => b.input === 'hold' && b.def.notch != null && b.holdT !== null && b.pressT == null && !b.grade;
  const shotAt = (b, fly) => (b.pressT != null && b.pressT > b.L - fly ? b.pressT : b.L - fly);
  function wideShot(V, a, b, dir, from) {
    const tg = a.target, c = contactOf(V, tg, dir), t0 = b.over;
    // (short of it, on the floor; from high up (Hawk Dive) it comes down steeply in front of it)
    const fx = lerp(from.x, c.x, from.y < tg.y - 70 ? 0.8 : 0.62), fy = tg.y + 2 + Math.round((hash2(b.i, 3, 7) - 0.5) * 6);
    Fx.kind('arWide', { x0: from.x, y0: from.y, x1: fx, y1: fy, dir, seed: b.i + 1, t0, life: 1.1 });
    Sfx.play('twang', 0); Sfx.play('whoosh', 0.04); Sfx.play('pcPin', 0.36);
    Fx.dust({ x: fx, y: fy, dir, n: 4, t0: t0 + 0.36 });
  }
  FX_KINDS.arWide = (q, e, u, dt) => {
    // flight 0.3 s in a sagging, wobbling line; then stuck in the floor at a low slant, quivering, and gone
    const FLY = 0.36, k = Math.min(1, dt / FLY), D = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) || 1;
    const pt = s => { const sag = Math.sin(Math.PI * s) * D * 0.06, wob = Math.sin(s * 15 + e.seed) * 6 * (1 - s * 0.5);
      const nx = -(e.y1 - e.y0) / D, ny = (e.x1 - e.x0) / D;
      return { x: lerp(e.x0, e.x1, s) + nx * wob, y: lerp(e.y0, e.y1, s * s * 0.4 + s * 0.6) + ny * wob - sag * 0.2 }; };
    const ASHC = ['#5a5248', '#8a8070', '#c8c0a8', '#efe6cc'];
    if (k < 1) {
      // a dim, broken trail (no bright streak: it was not a good shot)
      for (let i = 1; i <= 14; i++) { const s = k - i * 0.018; if (s <= 0) break; if (i > 5 && hash2(i, e.seed, Math.floor(dt * 30)) < 0.5) continue; const p = pt(s); fxPx(q, Math.round(p.x), Math.round(p.y), i < 5 ? ASHC[2] : ASHC[1]); }
      // the arrow, turned the way it is going, wagging as it flies
      const p = pt(k), p2 = pt(Math.max(0, k - 0.04)), ang = Math.atan2(p.y - p2.y, p.x - p2.x) + Math.sin(dt * 46 + e.seed) * 0.35;
      const ux = Math.cos(ang), uy = Math.sin(ang);
      // (a dark edge under the shaft so it reads against the pale floor, as the stuck arrows have)
      for (let s = 0; s < 13; s++) { const x = Math.round(p.x - ux * s), y = Math.round(p.y - uy * s); fxPx(q, x, y + 1, '#1a1210'); }
      for (let s = 0; s < 13; s++) { const x = Math.round(p.x - ux * s), y = Math.round(p.y - uy * s); fxPx(q, x, y, s < 2 ? '#fff4dc' : s < 10 ? ASHC[3] : '#7ac84a'); if (s >= 10) fxPx(q, x, y - 1, '#4e9a30'); }
      return;
    }
    const since = dt - FLY;
    if (since > 0.75 || (since > 0.55 && Math.floor(since * 30) % 2)) return;
    const wob = since < 0.35 ? Math.round(Math.sin(since * 60) * 2 * (1 - since / 0.35)) : 0, ux = e.dir * 0.9, uy = 0.42;
    for (let s = 0; s < 13; s++) {
      const bend = Math.round(wob * (s / 12)), x = Math.round(e.x1 - ux * s) - e.dir * bend, y = Math.round(e.y1 - uy * s);
      fxPx(q, x, y + 1, '#1a1210'); fxPx(q, x, y, s < 1 ? '#5a4a34' : s < 10 ? ASHC[3] : '#6a8a5a');
    }
  };
  // her basic arrows (js/partyfx.js lays them by the notch's moment): held back while she is still drawing; let go late,
  // laid as she lets go; overdrawn, the wide shot instead
  const plainArrow = d => d.arrow && !d.rain && !d.pc && !d.hd;
  function heldArrows(V, a, t, due, dir) {
    a.blows.forEach((b, i) => {
      const d = b.def;
      if (!plainArrow(d) || b.input !== 'hold' || d.notch == null || a.fired.has('arrow' + i)) return;
      if (t + 0.06 < b.L - ARROW_FLY) return;
      if (stillDrawn(b)) { a.fired.add('arrow' + i); b.arrowWait = true; return; }
    });
    a.blows.forEach((b, i) => {
      if (!b.arrowWait || b.arrowGone) return;
      if (stillDrawn(b)) return;
      b.arrowGone = true;
      if (b.over != null) { wideShot(V, a, b, dir, PartyFx.at(V, a.actor)); return; }
      if (b.grade !== 'clean' && b.grade !== 'good') return;
      const s0 = Math.max(t, b.pressT || t), from = PartyFx.at(V, a.actor), all = a.move.all ? V.F.living('enemy') : [a.target];
      Sfx.play('twang', 0);
      for (const u of all) { const tv = V.of(u), y1 = u.y - (tv.art.hitY || 25) + (b.def.low ? 12 : 0); Fx.kind('pArrow', { x0: from.x, y0: from.y, x1: u.x - dir * 5, y1, fly: ARROW_FLY, t0: s0 - ARROW_FLY * 0.6, life: ARROW_FLY + 0.03, T, big: !!(b.def.gale || b.def.star), seed: i }); }
    });
  }

  // ---------------------------------------------------------------- Piercing Shot
  // One straight line from the arrowhead, fitted through the middle of every enemy standing (nearest first); the arrow
  // runs along it through each, and past the last it drops and sticks in the ground. Missed: it falls short and skids
  // into the floor in front of the first.
  const PC_FLY = 0.035, PC_SPEED = 5200;
  function pcLine(V, a, dir) {
    const R = a.prc;
    const E = V.F.units.filter(u => u.side === 'enemy' && (!u.down || (R.hitSet && R.hitSet.includes(u)))).sort((p, q) => dir * (p.x - q.x));
    const c = E.map(u => ({ u, x: u.x, y: u.y - (V.artOf(u).hitY || 25) }));
    let sxy = 0, sxx = 0;
    for (const p of c) { const dx = p.x - R.from.x, dy = p.y - R.from.y; sxy += dx * dy; sxx += dx * dx; }
    const k = sxx ? sxy / sxx : 0;
    return { k, hits: c.map(p => ({ u: p.u, x: p.x, y: Math.round(R.from.y + k * (p.x - R.from.x)), d: Math.abs(p.x - R.from.x) })) };
  }
  function pcAct(V, a, t, due, dir) {
    const b = a.blows[0], L = b.L, R = a.prc = a.prc || { from: null };
    // (round 3) still drawing when it would go: it waits for her to let go (or to overdraw: then it goes wide)
    if (stillDrawn(b)) return;
    if (b.over != null) { if (due('pcGo', b.over)) wideShot(V, a, b, dir, arrowFrom(V, a, Math.min(t, b.over))); return; }
    const t0 = shotAt(b, PC_FLY);
    if (!R.from && t + 0.06 >= t0) { R.from = arrowFrom(V, a, t0); R.hitSet = V.F.living('enemy'); }
    if (R.from && due('pcGo', t0)) {
      Sfx.play('twang', t0 - t); Sfx.play('pcRip', t0 - t);
      const Ln = pcLine(V, a, dir), H = Ln.hits;
      const last = H[H.length - 1] || { x: R.from.x + dir * 200, y: R.from.y, u: a.target };
      // (the arrow reaches the first as the blow lands; it is that fast)
      const v = H.length ? H[0].d / PC_FLY : PC_SPEED;
      const lastU = last.u, A = V.artOf(lastU), back = Math.max(20, (A.w || 40) * 0.5 + 8);
      R.path = { x0: R.from.x, y0: R.from.y, k: Ln.k, dir, v, t0, hits: H, xEnd: last.x + dir * back, pin: { x: last.x + dir * (back + 12), y: lastU.y + 1 } };
      Fx.kind('pcArrow', { a, t0, life: 1.4 });
      Fx.ring({ x: R.from.x, y: R.from.y, t0, r0: 2, r1: 12, life: 0.2, ry: 0.9, tones: ring3(T) });
      V.lights.push({ x: R.from.x, y: R.from.y, r: 34, col: KITS[a.actor.kind].glow, a: 0.3, t0, life: 0.14 });
    }
    // where it strikes the ground: a puff and a thunk
    const Pp = R.path;
    if (Pp && Pp.tPin == null) Pp.tPin = Pp.t0 + Math.abs(Pp.xEnd - Pp.x0) / Pp.v + 0.05;
    if (Pp && due('pcPin', Pp.tPin)) {
      const g = b.grade, hit = g === 'clean' || g === 'good', pin = hit ? Pp.pin : Pp.short;
      if (pin) {
        Fx.dust({ x: pin.x, y: pin.y, dir: Pp.dir, n: 4, t0: Pp.tPin }); Fx.dust({ x: pin.x, y: pin.y, dir: -Pp.dir, n: 3, t0: Pp.tPin });
        Fx.ring({ x: pin.x, y: pin.y, t0: Pp.tPin, r0: 2, r1: 12, life: 0.26, ry: 0.3, tones: hit ? ring3(T) : [ASH[4], ASH[3], ASH[2]] });
        Sfx.play('pcPin', Pp.tPin - t);
      }
    }
    // the hang after the loose: a short slow-down as it goes through
    if (due('pcSlow', L - PC_SLOW.hit) && Settings.motion !== 'reduced' && b.grade !== 'miss') {
      const c = contactOf(V, a.target, dir);
      V.slowmo = { t0: L - PC_SLOW.hit, P: PC_SLOW, x: (a.actor.x + c.x) / 2 + dir * 20, y: Math.min(a.actor.y - 26, c.y) - 4, ex: c.x };
    }
  }
  const PC_SLOW = { rate: 0.5, inT: 0.08, prep: 0.16, hit: 0.22, stop: 0.08, stopT: 0.05, outT: 0.35, zoom: 1.45, punch: 1.7, dark: 0.22 };
  function pcLand(V, e) {
    const a = e.act, g = e.grade, hit = g === 'clean' || g === 'good', t = e.t, R = a.prc, Pp = R && R.path;
    if (!Pp) return;
    if (!hit) {
      // fallen short: it dips and skids into the floor before the first
      const f = Pp.hits[0] || { x: Pp.x0 + Pp.dir * 120, u: a.target };
      Pp.short = { x: f.x - Pp.dir * 30, y: f.u.y + 2 };
      Pp.xEnd = Pp.short.x - Pp.dir * 10; Pp.tPin = Pp.t0 + Math.abs(Pp.xEnd - Pp.x0) / Pp.v + 0.05;
      return;
    }
    Pp.hits.forEach((h, i) => {
      const th = Pp.t0 + h.d / Pp.v;
      // out of its back: a needle of light along the line, and chips thrown the way it flew
      Fx.kind('pNeedle', { x: h.x + Pp.dir * 2, y: h.y, dir: Pp.dir, len: g === 'clean' ? 34 : 24, w: 2, T, t0: th, life: 0.2 });
      Fx.kind('aStar', { x: h.x, y: h.y, r: g === 'clean' ? 13 : 9, n: g === 'clean' ? 12 : 8, T, seed: 3, t0: th, life: 0.26 });          // (v0.89.0: her star of blades, C08)
      Fx.sparks({ x: h.x + Pp.dir * 4, y: h.y, dx: Pp.dir, dy: Pp.k, n: 6, speed: 150, t0: th, tones: ['#ffffff', T[3], T[2]] });
      V.lights.push({ x: h.x, y: h.y, r: 30, col: KITS[a.actor.kind].glow, a: 0.28, t0: th, life: 0.14 });
      if (i) Sfx.play('pcHit', th - t, i);
    });
    const c = Pp.hits[0];
    if (c) V.punch = { t0: t, amp: g === 'clean' ? 0.07 : 0.045, x: c.x, y: c.y };
    V.shake = { t0: t, amp: g === 'clean' ? 3 : 2, dir: Pp.dir, len: 0.2 };
  }
  // the arrow and the line it cuts through the air: a white-hot core, green either side, left hanging straight and
  // thinning from its old end; then the arrow stuck in the ground at a slant, its tail quivering, and gone
  FX_KINDS.pcArrow = (q, e, u, dt, t) => {
    const a = e.a, Pp = a.prc && a.prc.path;
    if (!Pp) return;
    const g = a.blows[0].grade, miss = g === 'miss' || g === 'wrong', C = miss ? ASH : T;
    const yAt = x => Pp.y0 + Pp.k * (x - Pp.x0);
    const xNow = Pp.x0 + Pp.dir * Math.min(Math.abs(Pp.xEnd - Pp.x0), Pp.v * Math.max(0, t - Pp.t0));
    const flying = t < Pp.tPin - 0.05;
    // the line: from the bow to where the head is (or got to), fading over 0.5 s from the bow end
    const len = Math.abs(xNow - Pp.x0), fade = clamp((t - Pp.t0 - 0.04) / 0.5, 0, 1);
    const from = Pp.x0 + Pp.dir * len * fade;
    if (fade < 1) {
      const n = Math.abs(Math.round(xNow - from));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(from + Pp.dir * i), y = Math.round(yAt(x)), s = i / Math.max(1, n), age = (1 - s);
        if (age > 0.7 && hash2(x, 3, e.seed) < (age - 0.7) * 2.4) continue;          // (the old end breaks up)
        fxPx(q, x, y, age < 0.15 && flying ? C[4] : age < 0.5 ? C[3] : C[2]);
        if (!miss && age < 0.45 && fade < 0.6) { fxPx(q, x, y - 1, C[2]); fxPx(q, x, y + 1, C[2]); }
      }
    }
    const arrow = (hx, hy, ux, uy, n) => { for (let s = 0; s < n; s++) fxPx(q, Math.round(hx - ux * s), Math.round(hy - uy * s), s < 2 ? (miss ? '#c8c0a8' : T[4]) : s < n - 3 ? '#c8c0a8' : C[2]); };
    if (flying) { const D = Math.hypot(1, Pp.k); arrow(xNow, yAt(xNow), Pp.dir / D, Pp.dir * Pp.k / D, 10); return; }
    // stuck: from where it left the line down into the floor, head buried, the shaft at a slant
    const pin = miss ? Pp.short : Pp.pin;
    if (!pin) return;
    const since = t - Pp.tPin;
    if (since > 1.0 || (since > 0.8 && Math.floor(since * 30) % 2)) return;
    if (since < 0) {
      // the drop: from the line's end down to the pin
      const k = clamp(1 + since / 0.05, 0, 1), x0 = Pp.xEnd, y0 = yAt(Pp.xEnd), hx = lerp(x0, pin.x, k), hy = lerp(y0, pin.y, k * k), D = Math.hypot(pin.x - x0, pin.y - y0) || 1;
      arrow(hx, hy, (pin.x - x0) / D, (pin.y - y0) / D, 10); return;
    }
    const wob = since < 0.4 ? Math.round(Math.sin(since * 60) * 2 * (1 - since / 0.4)) : 0;
    // (a dark edge under the shaft so it reads against the floor; the fletching a little fan of her green)
    const ux = Pp.dir * 0.8, uy = 0.6;
    for (let s = 0; s < 16; s++) {
      const bend = Math.round(wob * (s / 15)), x = Math.round(pin.x - ux * s) - Pp.dir * bend, y = Math.round(pin.y - uy * s);
      fxPx(q, x, y + 1, '#1a1210');
      fxPx(q, x, y, s < 1 ? '#5a4a34' : s < 12 ? '#efe6cc' : C[3]);
      if (s >= 12) { fxPx(q, x, y - 1, C[3]); fxPx(q, x + Pp.dir, y - 2, C[2]); fxPx(q, x - Pp.dir, y + 1, C[2]); }
    }
  };

  // ---------------------------------------------------------------- Hawk Dive
  // The hang at the top is slow, the camera close on her: a pale disc of sky light behind her so she reads as one dark
  // shape, head down, legs split, the bow drawn. The clock comes back up for the shot.
  const HAWK_SLOW = { rate: 0.45, inT: 0.14, prep: 0.5, hit: 0.62, stop: 0.08, stopT: 0.05, outT: 0.45, zoom: 1.6, punch: 1.75, dark: 0.3 };
  function hdAct(V, a, t, due, dir) {
    const b = a.blows[0], L = b.L, hv = V.of(a.actor);
    // the spring: dust thrown both ways, a ring off her feet, the rush of the jump
    const up = L - 1.12;
    if (due('hdUp', up)) {
      Fx.dust({ x: a.actor.x, y: a.actor.y, dir: 1, n: 6, t0: up }); Fx.dust({ x: a.actor.x, y: a.actor.y, dir: -1, n: 6, t0: up });
      Fx.ring({ x: a.actor.x, y: a.actor.y, t0: up, r0: 4, r1: 22, life: 0.3, ry: 0.3, tones: ring3(T) });
      Sfx.play('hop', up - t); Sfx.play('whoosh', up + 0.1 - t);
      Fx.kind('arcShadow', { v: hv, floor: true, t0: up, life: 1.72 });
    }
    // the hang: slow motion in close on her, the disc of light behind her, a rising whistle
    if (due('hdSlow', L - HAWK_SLOW.hit)) {
      const top = arrowFrom(V, a, L - 0.3), c = contactOf(V, a.target, dir);
      if (Settings.motion !== 'reduced') V.slowmo = { t0: L - HAWK_SLOW.hit, P: HAWK_SLOW, x: lerp(a.actor.x, c.x, 0.38), y: (top.y + c.y) / 2 - 6, ex: lerp(a.actor.x, c.x, 0.5) };
      Sfx.play('hdHang', L - HAWK_SLOW.hit - t);
    }
    if (due('hdDisc', L - 0.7)) Fx.kind('hdDisc', { a, floor: true, t0: L - 0.7, life: 0.98 });
    // (round 3) the draw upside down, made big enough to read at play size: a wide bow drawn over hers, a bright string
    if (due('hdBow', L - 0.62)) Fx.kind('hdBow', { a, t0: L - 0.62, life: 1.0 });
    // the shot: from the arrowhead across and down onto it, one long streak and the line it leaves
    if (b.over != null && due('hdShot', b.over)) wideShot(V, a, b, dir, arrowFrom(V, a, L - ARROW_FLY));
    if (!stillDrawn(b) && b.over == null && due('hdShot', shotAt(b, ARROW_FLY))) {
      const s0 = shotAt(b, ARROW_FLY), from = arrowFrom(V, a, Math.min(s0, L - ARROW_FLY)), c = contactOf(V, a.target, dir);
      Sfx.play('twang', s0 - t); Sfx.play('hdDive', s0 - t);
      Fx.kind('pArrow', { x0: from.x, y0: from.y, x1: c.x, y1: c.y, fly: ARROW_FLY, t0: s0, life: ARROW_FLY + 0.03, T, big: true, seed: 3 });
      Fx.kind('hdTrail', { x0: from.x, y0: from.y, x1: c.x, y1: c.y, a, t0: s0 + 0.01, life: 0.5 });
      Fx.ring({ x: from.x, y: from.y, t0: s0, r0: 2, r1: 11, life: 0.2, ry: 0.9, tones: ring3(T) });
    }
    // down: the feet, then the knees take it
    if (due('hdDown', L + 0.52)) {
      Fx.dust({ x: a.actor.x, y: a.actor.y, dir: 1, n: 6, t0: L + 0.52 }); Fx.dust({ x: a.actor.x, y: a.actor.y, dir: -1, n: 6, t0: L + 0.52 });
      Sfx.play('step', L + 0.52 - t); Sfx.play('thud', L + 0.54 - t);
      V.shake = { t0: L + 0.52, amp: 1.5, dir: 0, down: true, len: 0.16 };
    }
  }
  function hdLand(V, e) {
    const a = e.act, g = e.grade, hit = g === 'clean' || g === 'good', t = e.t, dir = V.dirOf(a.actor), c = contactOf(V, a.target, dir), tg = a.target;
    if (!hit) return;
    Fx.kind('aStar', { x: c.x, y: c.y, r: g === 'clean' ? 20 : 13, n: g === 'clean' ? 14 : 10, T, seed: 5, t0: t, life: 0.32 });          // (v0.89.0: her star of blades and leaves after, C08)
    Fx.kind('aLeaves', { x: c.x, y: c.y, n: g === 'clean' ? 4 : 2, m: 4, T, seed: 7, t0: t + 0.06, life: 0.9 });
    Fx.ring({ x: tg.x, y: tg.y, t0: t + 0.02, r0: 6, r1: g === 'clean' ? 38 : 26, life: 0.4, ry: 0.3, tones: ring3(T) });
    Fx.dust({ x: tg.x, y: tg.y, dir: 1, n: 6, t0: t }); Fx.dust({ x: tg.x, y: tg.y, dir: -1, n: 6, t0: t });
    V.shake = { t0: t, amp: g === 'clean' ? 4.5 : 3, dir: 0, down: true, len: 0.3 };
    V.lights.push({ x: c.x, y: c.y, r: 50, col: KITS[a.actor.kind].glow, a: 0.32, t0: t, life: 0.2 });
  }
  // the disc of pale light behind her at the top of the jump (drawn under the fighters): it opens, holds, and fades
  FX_KINDS.hdDisc = (q, e, u, dt, t) => {
    const a = e.a, v = View.of(a.actor);
    if (!v || !v.p) return;
    // (a ring of light round her, wide enough that it never crosses her: drawn over her, a filled disc washed her out)
    const k = Math.min(1, dt / 0.16) * (u > 0.75 ? 1 - (u - 0.75) / 0.25 : 1), cx = Math.round(v.x), cy = Math.round(v.y + v.lift - 22), R = Math.round(36 * (0.75 + 0.25 * Math.min(1, dt / 0.16)));
    const ring = (r, c, a) => { mfxQuarter(q, a * k); q.fillStyle = c; for (let i = 0; i < 160; i++) { const an = i / 160 * TAU; q.fillRect(Math.round(cx + Math.cos(an) * r), Math.round(cy + Math.sin(an) * r), 1, 1); } };
    ring(R + 1, '#7ac84a', 0.5); ring(R, '#ffffff', 0.75); ring(R - 1, '#d8f8c0', 0.5);
    q.globalAlpha = 1;
  };
  // (round 3) Her bow at the top of the jump, drawn larger than the sprite's: a wide arc of wood across the line of the
  // shot, its tips bending back as the draw grows, a bright string from the tips to the nock, the arrow along it with a
  // glint at its head. Let go: the string snaps forward and quivers, and it fades.
  FX_KINDS.hdBow = (q, e, u, dt, t) => {
    const a = e.a, b = a.blows[0], V = View;
    if (!V.of(a.actor) || !V.of(a.target)) return;
    const rel = b.pressT != null ? Math.max(b.pressT, b.L - ARROW_FLY) : b.over != null ? b.over : null, after = rel != null ? t - rel : -1;
    if (after > 0.2) return;
    const dir = V.dirOf(a.actor), head = arrowFrom(V, a, Math.min(t, rel != null ? rel : t)), c = contactOf(V, a.target, dir);
    const D = Math.hypot(c.x - head.x, c.y - head.y) || 1, ux = (c.x - head.x) / D, uy = (c.y - head.y) / D, px = -uy, py = ux;
    const s0 = b.L + b.def.wind, drawK = after >= 0 ? 0 : clamp(Math.pow(Math.max(0, t - s0) / -b.def.wind, 1.5), 0.15, 1);
    const fade = after >= 0 ? 1 - after / 0.2 : Math.min(1, dt / 0.1);
    if (after >= 0 && Math.floor(after * 30) % 2) return;
    const R = 18, gx = head.x - ux * 3, gy = head.y - uy * 3, bend = 3 + 4 * drawK;
    const limb = s => ({ x: gx + px * s - ux * bend * (s / R) * (s / R), y: gy + py * s - uy * bend * (s / R) * (s / R) });
    mfxQuarter(q, fade);
    // the wood: a dark edge, then her bow's honey colour, lit along its outer side
    for (let s = -R; s <= R; s += 0.5) { const L = limb(s); fxPx(q, Math.round(L.x + ux), Math.round(L.y + uy), '#2a1a10'); }
    for (let s = -R; s <= R; s += 0.5) { const L = limb(s); fxPx(q, Math.round(L.x), Math.round(L.y), Math.abs(s) < 2 ? '#5a3a20' : '#c8904a'); if (Math.abs(s) > 3) fxPx(q, Math.round(L.x - ux), Math.round(L.y - uy), '#f0c878'); }
    // the string: tips to the nock, drawn back along the shot; after the loose, straight and quivering
    const T1 = limb(-R), T2 = limb(R), wob = after >= 0 ? Math.sin(after * 120) * 2 * (1 - after / 0.2) : 0;
    const nk = { x: gx - ux * (2 + 13 * drawK) + px * 0, y: gy - uy * (2 + 13 * drawK) };
    const mid = after >= 0 ? { x: (T1.x + T2.x) / 2 - ux * wob, y: (T1.y + T2.y) / 2 - uy * wob } : nk;
    const line = (A, B, col) => { const n = Math.ceil(Math.hypot(B.x - A.x, B.y - A.y) * 1.5); for (let i = 0; i <= n; i++) fxPx(q, Math.round(lerp(A.x, B.x, i / n)), Math.round(lerp(A.y, B.y, i / n)), col); };
    line(T1, mid, '#f4fff0'); line(mid, T2, '#f4fff0');
    // the arrow on the string while drawn, its head glinting brighter as the draw nears full
    if (after < 0) {
      line(nk, head, '#efe6cc');
      fxPx(q, Math.round(nk.x), Math.round(nk.y), T[3]); fxPx(q, Math.round(nk.x + px), Math.round(nk.y + py), T[3]); fxPx(q, Math.round(nk.x - px), Math.round(nk.y - py), T[3]);
      const hx = Math.round(head.x), hy = Math.round(head.y), gl = drawK > 0.7 ? T[4] : T[3];
      fxPx(q, hx, hy, '#ffffff'); fxPx(q, hx + 1, hy, gl); fxPx(q, hx - 1, hy, gl); fxPx(q, hx, hy + 1, gl); fxPx(q, hx, hy - 1, gl);
      if (drawK > 0.85 && Math.floor(t * 20) % 2) { fxPx(q, hx + 2, hy, T[4]); fxPx(q, hx - 2, hy, T[4]); fxPx(q, hx, hy + 2, T[4]); fxPx(q, hx, hy - 2, T[4]); }
    }
    q.globalAlpha = 1;
  };
  // the line the shot leaves in the air, white then green, thinning from her end
  FX_KINDS.hdTrail = (q, e, u) => {
    const n = Math.round(Math.hypot(e.x1 - e.x0, e.y1 - e.y0)), from = Math.round(n * u);
    for (let i = from; i <= n; i++) {
      const s = i / n, x = Math.round(lerp(e.x0, e.x1, s)), y = Math.round(lerp(e.y0, e.y1, s)), age = u + (1 - s) * 0.3;
      if (age > 0.55 && hash2(i, 7, 3) < (age - 0.55) * 2) continue;
      fxPx(q, x, y, age < 0.2 ? T[4] : age < 0.5 ? T[3] : T[2]);
    }
  };
  // a small shadow under her while she is off the floor (her own is drawn from her feet, and fades as she rises)
  FX_KINDS.arcShadow = (q, e, u, dt) => {
    const v = e.v, h = -(v.lift || 0);
    if (h < 4) return;
    const rx = Math.round(clamp(11 - h * 0.05, 6, 11)), ry = 2;
    mfxQuarter(q, 0.5);
    q.fillStyle = '#0a0612';
    for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2)); q.fillRect(Math.round(v.x) - w, Math.round(v.y) + j, w * 2 + 1, 1); }
    q.globalAlpha = 1;
  };

  // ---------------------------------------------------------------- Quickdraw
  const QD_SLOW = { rate: 0.45, inT: 0.06, prep: 0.2, hit: 0.26, stop: 0.06, stopT: 0.05, outT: 0.35, zoom: 1.8, punch: 2.05, dark: 0.28 };
  function qdAct(V, a, t, due, dir) {
    const B = a.blows, hv = V.of(a.actor);
    B.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      // each loose: a ring snapping off the bow, a little bigger each time (not the spun shot: it has its own ring at her
      // feet, and one at the bow would ring her face)
      if (i < 4 && due('qdR' + i, b.L - ARROW_FLY)) { const at = V.bladeAt(hv); Fx.ring({ x: at.x, y: at.y, t0: b.L - ARROW_FLY, r0: 2, r1: 6 + i * 2, life: 0.16, ry: 0.9, tones: ring3(T) }); }
    });
    const b5 = B[4];
    if (a.done && a.bi <= 4) return;
    if (due('qdSpin', b5.L - 0.27)) {
      Sfx.play('whoosh', b5.L - 0.27 - t);
      Fx.ring({ x: a.actor.x, y: a.actor.y, t0: b5.L - 0.27, r0: 6, r1: 22, life: 0.32, ry: 0.3, tones: ring3(T) });
      Fx.dust({ x: a.actor.x, y: a.actor.y, dir: 1, n: 3, t0: b5.L - 0.2 }); Fx.dust({ x: a.actor.x, y: a.actor.y, dir: -1, n: 3, t0: b5.L - 0.12 });
    }
    if (due('qdSlow', b5.L - QD_SLOW.hit) && Settings.motion !== 'reduced') {
      const c = contactOf(V, a.target, dir);
      V.slowmo = { t0: b5.L - QD_SLOW.hit, P: QD_SLOW, x: (a.actor.x + c.x) / 2 + 10, y: Math.min(a.actor.y - 26, c.y) - 4, ex: c.x };
    }
  }
  function qdLand(V, e) {
    const a = e.act, g = e.grade, t = e.t, dir = V.dirOf(a.actor), c = contactOf(V, a.target, dir);
    if (e.blow.def.qd !== 5 || !(g === 'clean' || g === 'good')) return;
    Fx.ring({ x: c.x, y: c.y, t0: t, r0: 4, r1: g === 'clean' ? 30 : 20, life: 0.34, ry: 0.9, tones: ring3(T) });
    V.punch = { t0: t, amp: 0.08, x: c.x, y: c.y };
    V.shake = { t0: t, amp: g === 'clean' ? 3.5 : 2.5, dir, len: 0.26 };
  }

  // ---------------------------------------------------------------- hooked into her effects (js/partyfx.js)
  const act0 = PartyFx.act, land0 = PartyFx.land, beat0 = PartyFx.beat;
  PartyFx.act = function (V, a, t, due, dir, strike) {
    if (a.actor.kind === 'archer') heldArrows(V, a, t, due, dir);
    act0.call(this, V, a, t, due, dir, strike);
    const m = a.move;
    if (m.pc) pcAct(V, a, t, due, dir); else if (m.hd) hdAct(V, a, t, due, dir); else if (m.qd) qdAct(V, a, t, due, dir);
    // every charge of hers: a creak as she overdraws
    for (const b of a.blows) if (b.over != null && due('over' + b.i, b.over)) Sfx.play('overdraw', b.over - t);
  };
  PartyFx.land = function (V, e) {
    land0.call(this, V, e);
    const d = e.blow.def;
    if (d.pc) pcLand(V, e); else if (d.hd) hdLand(V, e); else if (d.qd) qdLand(V, e);
  };

  // ---------------------------------------------------------------- the tension bar, over her head
  // An ink slab and a dark green bed, like the duelist's sweep bar. The fill grows from the left, slow then faster; the
  // bright notch is the perfect point, with the clean band (her green) and the good band (dim) round it as they really
  // are at the fill's speed there, and the overdraw past them in dark red. The key to the left goes down while it is held.
  // Let go: the fill stops there and a mark shows how it went (gold on the notch); overdrawn: it flashes red, shakes and
  // slides back.
  const BAR_A = 32;
  const fillOf = (b, tt) => { const D = -b.def.wind, s0 = b.L + b.def.wind; return clamp(b.def.notch * Math.pow(Math.max(0, tt - s0) / D, 2), 0, 1); };
  function barBlow(a, t) {
    // the hold being drawn now, or the one just judged (for a moment), while the next has not begun to show
    let show = null;
    for (const b of a.blows) {
      if (b.def.notch == null || b.input !== 'hold') continue;
      const s0 = b.L + b.def.wind;
      if (t < s0 - 0.15) break;
      const end = b.grade ? (b.over != null ? b.over + 0.5 : (b.pressT != null ? Math.max(b.pressT, b.L) : b.L) + 0.45) : Infinity;
      if (t < end) show = b;
    }
    return show;
  }
  const ui0 = PartyFx.drawUI;
  PartyFx.drawUI = function (t) {
    ui0.call(this, t);
    const F = App.F, a = F && F.act;
    if (!a || a.actor.kind !== 'archer' || a.actor.side !== 'hero') return;
    const b = barBlow(a, t);
    if (!b) return;
    const W = F.win, gk = F.mods.glassTight || 1, k = TAUT_K * gk, n = b.def.notch, s0 = b.L + b.def.wind;
    // (beside her head on the side she shoots toward, not over it: at the back of the party, with the camera in, over
    // her head is off the top of the screen; and clear of the line her arrows fly along)
    const v = View.of(a.actor), dir = View.dirOf(a.actor), an = View.toUI(a.actor.x + dir * 16, a.actor.y - (v.art.tall || 46) + 2);
    const top = a.move.ult ? { x: View.cueSpot().x, y: 136 } : View.cueSpot();          // (v0.86.1: it stands still, with every other press cue; 2026-12-13: an ultimate's under its name)
    const held = b.holdT !== null && t >= b.holdT, rel = b.pressT != null && t >= b.pressT ? b.pressT : null, over = b.over != null && t >= b.over ? b.over : null;
    const g = b.grade, ok = g === 'clean' || g === 'good';
    // (it fades in as the draw begins, and out after the judgement)
    const end = over != null ? over + 0.5 : rel != null ? Math.max(rel, b.L) + 0.45 : g ? b.L + 0.45 : Infinity;
    const alpha = clamp((t - (s0 - 0.15)) / 0.12, 0, 1) * clamp((end - t) / 0.15, 0, 1);
    if (alpha <= 0) return;
    let bx = Math.round(top.x), by = Math.round(top.y - 2);
    if (over != null && t - over < 0.3) bx += Math.round(Math.sin((t - over) * 90) * 2 * (1 - (t - over) / 0.3));          // (shakes)
    const x0 = bx - BAR_A, X = f => Math.round(x0 + f * 2 * BAR_A);
    UI.g.save(); UI.g.globalAlpha = alpha;
    // the slab, the bed, the track
    uiBox(x0 - 4, by - 6, 2 * BAR_A + 9, 13, '#0a0607');
    uiBox(x0 - 3, by - 5, 2 * BAR_A + 7, 11, '#0e1a0a');
    uiBox(x0 - 3, by - 5, 2 * BAR_A + 7, 1, '#22381a');
    // the windows, drawn where the fill really is at each edge of them: good (dim), clean (green); past them, red
    const fe = d => fillOf(b, b.L + d), gL = X(fe(-W.good * k)), gR = X(fe(W.late * k)), cL = X(fe(-W.clean * k)), cR = X(fe(W.clean * k));
    uiBox(gR + 1, by - 3, X(1) - gR, 7, '#3a1014');                                         // overdraw
    uiBox(gL, by - 3, gR - gL + 1, 7, '#2e4a22');                                           // good
    uiBox(cL, by - 4, cR - cL + 1, 9, T[1]); uiBox(cL, by - 3, cR - cL + 1, 7, '#4e9a30');  // clean
    // the fill: dull until she is drawing on the key, then her green, brightest at its head; frozen where it was let go;
    // overdrawn, red and sliding back
    let f = fillOf(b, rel != null ? rel : t), col = held ? shotLook(a).T[2] : '#5a6a54', head = held ? shotLook(a).T[4] : '#8a9a84';
    if (over != null) { const q = clamp((t - over) / 0.35, 0, 1); f = fillOf(b, over) * (1 - q * q); col = Math.floor(t * 16) % 2 ? '#ff7a5a' : '#c02a30'; head = '#ffd0c0'; }
    else if (!rel && !g && t > b.L + W.late * k) { f = fillOf(b, b.L + W.late * k); }
    const fx = X(f);
    if (fx > x0) { uiBox(x0, by - 2, fx - x0, 5, col); uiBox(x0, by - 2, fx - x0, 1, held || over != null ? '#ffffff' : '#6a7a64'); uiBox(fx - 1, by - 3, 2, 7, head); }
    // (2026-12-13) what she shoots rides the fill to its own outline over the notch; the drawn part of the bar is its stuff too
    const LK = shotLook(a), gy = by - 17;
    if (LK.track && held && over == null && fx > x0) shotTrack(LK.track, LK.T, x0, fx, by, rel != null ? rel : t);
    // the notch: bright, ticked above and below, pulsing as the fill nears it
    const nx = X(n), near = !g && held && f > n * 0.55 ? Math.floor(t * 14) % 2 : 0;
    uiBox(nx, by - 9, 1, 15, near ? '#ffffff' : '#fff4dc');
    uiBox(nx - 1, by + 8, 3, 2, near ? '#ffffff' : '#fff4dc'); uiBox(nx, by + 6, 1, 2, '#fff4dc');
    // let go: a mark where, gold on the notch, cream close, red off it; a flash on a clean one
    if (rel != null) {
      const mx = X(fillOf(b, rel)), c = g === 'clean' ? '#ffd27a' : g === 'good' ? '#f4ecdc' : '#e8503a', since = t - rel;
      uiBox(mx - 1, by - 8, 3, 1, c); uiBox(mx - 1, by + 8, 3, 1, c);
      if (g === 'clean' && since < 0.2) { uiBox(mx - 2, by - 6, 5, 13, '#fff4c8'); const r = Math.round(8 + since * 60); uiBox(mx - r, by - 1, 2 * r + 1, 1, since < 0.1 ? '#ffffff' : '#ffd27a'); }
    }
    shotRide(LK, rel != null ? X(fillOf(b, rel)) : fx, nx, gy, t, { f, n, x0, all: a.blows.filter(q => q.input === 'hold').every(q => q.grade === 'clean') && b === a.blows.filter(q => q.input === 'hold').pop() ? a.blows.filter(q => q.input === 'hold').length : 0, held, over: over != null, near: !g && held && f > n * 0.8, gone: over != null || rel != null || (!!g && t > b.L), d: over != null ? t - over : rel != null ? t - rel : t - b.L, ok, clean: g === 'clean' });
    // the key, at the far end of the bar: down while held
    const lbl = typeof keyLabel === 'function' ? keyLabel('act') : 'SPACE', kw = Math.max(15, uiTextW(lbl, { font: 'M', n: 1 }) + 8), kx = dir > 0 ? X(1) + 8 : x0 - 8 - kw, dn = held && rel == null && over == null ? 1 : 0;
    const face = over != null ? '#e8503a' : rel != null ? (g === 'clean' ? '#ffd27a' : ok ? '#f4ecdc' : '#e8503a') : held ? '#d8f8c0' : '#f4ecdc';
    uiBox(kx - 1, by - 9, kw + 2, 17, '#0a0607'); uiBox(kx, by - 8 + dn, kw, 15 - dn, face); uiBox(kx, by + 5, kw, 2, held ? T[1] : T[3]);
    if (!dn) uiBox(kx, by - 8, kw, 1, '#fffaf0');
    uiText(lbl, kx + kw / 2, by + 3 + dn, { font: 'M', n: 1, color: '#1a1018', align: 'center' });
    // a miss, said plainly
    const word = over != null ? 'TOO LONG' : g === 'miss' && rel != null ? 'TOO SOON' : '';
    if (word) uiText(word, bx, by - 28, { color: '#ff8a7a', edge: 'line', align: 'center', track: 1 });
    UI.g.restore();
    // a sound as it is let go on the notch
    if (rel != null && g === 'clean' && !b.notchHeard) { b.notchHeard = true; Sfx.play('ting', Math.max(0, rel - t)); }
  };

  // her own sounds: the long arrow ripping the air, each it goes through, the thunk as it sticks; the wind rising as she
  // hangs, the dive; the creak of a bow drawn too far
  // (v0.56.0) these sounds are in js/sfx.js now, with the rest of the party's (heard in tools/sfx-lab.html)
}
