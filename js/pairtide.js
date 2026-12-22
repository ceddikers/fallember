'use strict';
// TIDE HYMN (v0.76.0), the mage and the healer: their pair move (plan 28). It plays as a scene in the Sunken Temple, a
// drowned temple at night (painted here), through js/pairscene.js, with effects of its own here, every one drawn for
// this move.
// The idea: the mage's water and the healer's song together. The water fights; the song lights it.
// The WOW moments: on the healer's long note, columns of water burst up in a ring round the whole field, as tall as the
// sky, arches of water joining them at the top, and her light pours through them like stained glass. The cathedral
// pours down into a whirlpool round the enemies, which fires them up in a geyser; and a wave taller than the screen
// rises behind the two of them, the mage riding its crest and the healer singing it gold, and breaks over them.
// (v0.77.2, the user: "tide hymn is cool but still needs a cool moment"; they picked the maelstrom and the tsunami.)
//
//   the pose       back to back in the water. She lifts her lantern and the water round them lights gold; the mage opens
//                  her book and the water rises round her ankles in rings.
//   lashes         six whips of water up out of the shallows, cracking across them, quicker as they go; before every
//                  other one she sings a note, and that lash glows gold and rings.
//   the rise       the mage pulls: the water drains away from round them and piles up round the edge of the field.
//   the note       she sings one long note.
//   the cathedral  columns of water burst up all round the field, one after another, as tall as the sky; arches of
//                  water join them at the top, and her light pours through the water like stained glass, gold and blue
//                  and rose, over everything. The enemies are lifted up in the middle on a column of their own. Black
//                  flash as the last one rises.
//   the maelstrom  the arches crack, the mage pulls it all down, and the whole cathedral pours into the floor round the
//                  enemies and spins: a whirlpool, a turning wall of water round them carrying them round. The mage
//                  lashes them through the wall four times; twice the healer's note rings through it and turns it gold.
//   the geyser     the mage slams her book down and the whirlpool fires straight up, a geyser with them in it.
//   the tsunami    behind the two of them a wave rises, taller than the screen. The mage jumps onto it and rides its
//                  crest up; the healer sings a stream of gold light into it and it turns gold from the top down. It
//                  curls over and breaks on the enemies as they fall out of the geyser. Black flash.
//   the wash       the water floods out across the field, and where it reaches the party it's light, not water: it
//                  heals, and takes one bad effect off each. It settles back into the shallows.
//   after          drops falling from the broken pillars. She lowers her lantern; the mage shuts her book.

const TH = {
  pose: 4.1,
  lash: [4.6, 5.06, 5.48, 5.86, 6.2, 6.5], notes: [4.84, 5.66, 6.34],
  rise: 6.9, note: 7.3, col0: 7.55, colGap: 0.13, arch: 8.82, flash: 8.86,
  brk: 9.2, fall: 9.4, whirl: 9.75, pour: 9.85, spin: [10.08, 10.42, 10.74, 11.0], ring: [10.24, 10.88], slam: 11.3, geyser: 11.4,
  wave: 11.85, ride: 12.05, sing: 12.35, crest: 12.85, crash: 13.15,
  wash: 13.45, heal: 13.85, after: 14.75, home: 15.95, finish: 17.25,
};
const TH_W = ['#061426', '#0e3458', '#1f6a9e', '#58b4e0', '#c8f0ff'];          // water, dark to light
const TH_G = ['#3a2408', '#a0661a', '#e8b040', '#ffe6a0', '#ffffff'];          // her gold
const TH_GLASS = [[255, 200, 90], [90, 170, 255], [240, 110, 150], [120, 220, 170], [190, 140, 255]];          // stained glass
// the cathedral's columns: [x, base y, width, how far back (1 the back row)], in the order they rise
const TH_COLS = [[274, 246, 36, 1], [386, 246, 36, 1], [196, 246, 38, 1], [464, 246, 38, 1], [118, 246, 40, 1], [542, 246, 40, 1], [40, 246, 42, 1], [620, 246, 42, 1], [2, 338, 56, 0], [638, 338, 56, 0]];
const TH_BACK = [40, 118, 196, 274, 386, 464, 542, 620];          // the back row left to right: the arches go between them
const thColAt = k => TH.col0 + k * TH.colGap;
// a column's top at scene time q (it bursts up fast, then holds), the sky's edge at the top
const thColTop = (k, q) => { const c = TH_COLS[k], u = clamp((q - thColAt(k)) / 0.32, 0, 1); return u <= 0 ? null : lerp(c[1], -40, easeOut(u)); };

MOVES.tideHymn = (function () {
  const B = [];
  const T0 = TH.lash[0];
  const lashKeys = TH.lash.flatMap((l, k) => [[l - 0.16, 'thLashW', 0.06], [l, k % 2 ? 'thLash2' : 'thLash', 0.03, 'in'], [l + 0.14, 'thLashF', 0.08, 'out']]);
  const track = [
    ...lashKeys,
    // the rise: both hands up, pulling the water to the edges
    [TH.rise - 0.15, 'gather', 0.1], [TH.rise, 'thPull', 0.06, 'in'], [TH.rise + 0.4, 'thPullH', 0.2],
    [TH.note, 'stormUp', 0.2], [TH.flash, 'wishCall', 0.15],
    // the maelstrom: she pulls the cathedral down into the floor, then lashes them through its wall
    [TH.brk - 0.1, 'thPull', 0.06], [TH.brk, 'thPullH', 0.04, 'in'], [TH.fall + 0.1, 'stormDown', 0.05, 'in'], [TH.pour, 'stormDownF', 0.1],
    ...TH.spin.flatMap((s, k) => [[s - 0.14, 'thLashW', 0.05], [s, k % 2 ? 'thLash2' : 'thLash', 0.03, 'in'], [s + 0.12, 'thLashF', 0.08, 'out']]),
    // the geyser: the book slammed down
    [TH.slam - 0.22, 'stormUp', 0.08], [TH.slam, 'stormDown', 0.03, 'in'], [TH.slam + 0.22, 'stormDownF', 0.1, 'out'],
    // the tsunami: up onto the wave, riding it with both hands up, then bringing it down
    [TH.wave - 0.05, 'gather', 0.06], [TH.ride - 0.08, 'thPull', 0.06, 'out'], [TH.ride + 0.15, 'thPullH', 0.15],
    [TH.crest - 0.18, 'stormUp', 0.08], [TH.crash - 0.06, 'stormDown', 0.04, 'in'], [TH.crash + 0.25, 'stormDownF', 0.12, 'out'],
    [TH.wash + 0.3, 'hold', 0.2], [TH.after, 'rsShut', 0.08, 'in'], [TH.after + 0.3, 'rsShutF', 0.15], [TH.home - 0.1, 'ready', 0.25],
  ];
  B.push({ at: T0, input: 'auto', beat: true, wt: 0, thTrack: true, keys: track.map(k => [+(k[0] - T0).toFixed(3), ...k.slice(1)]) });
  // lashes: the gold ones (after her notes) ring and hit harder
  TH.lash.forEach((at, k) => B.push({ at: at + 0.1, input: 'auto', hop: k, wt: k % 2 ? 3 : 2, mag: k % 2 ? 0.55 : 0.4, el: 'water', thLash: k, keys: [] }));
  // the cathedral rising round them: the last column, everything inside struck
  B.push({ at: TH.flash, input: 'auto', hop: 0, all: true, wt: 5, mag: 0.7, el: 'water', thRise: true, keys: [] });
  // the maelstrom: her lashes through the wall, the healer's notes ringing it
  TH.spin.forEach((at, k) => B.push({ at: at + 0.06, input: 'auto', hop: 0, all: true, wt: 3, mag: 0.25, el: 'water', thSpin: k, keys: [] }));
  TH.ring.forEach((at, k) => B.push({ at: at + 0.04, input: 'auto', partner: true, hop: 0, all: true, wt: 3, mag: 0.45, el: 'light', thRing: k, keys: [] }));
  // the geyser
  B.push({ at: TH.geyser + 0.06, input: 'auto', hop: 0, all: true, wt: 6, mag: 0.7, el: 'water', thGeyser: true, keys: [] });
  // the tsunami breaking on them
  B.push({ at: TH.crash, input: 'auto', hop: 0, all: true, wt: 10, mag: 1.3, el: 'water', thCrash: true, keys: [] });
  // the wash: healing, one bad status off each
  B.push({ at: TH.heal, input: 'auto', partner: true, wt: 0, healParty: 0.8, cleanseOne: true, thHeal: true, keys: [] });
  // (in the order they land: the game takes them one after another, so a note listed after the lashes waited for the last of them)
  B.sort((p, q) => p.at - q.at);
  return {
    name: 'Tide Hymn', who: 'mage', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, charged: true, el: 'water', hops: true, ranged: true,
    hint: "With Celestia. Press the keys while you both charge up. A cathedral of water rises round the enemies, pours into a whirlpool, and shoots them up in a geyser. Then Sophie rides a huge wave down onto them.",
    note: "Needs both ultimate rings full, and empties them. Once a fight. Heals the party and takes one bad effect off each. Takes Celestia's turn too. Both must be in the front three.",
    lead: [[0.14, 'gather', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [TH.pose - 0.25, 'gather', 0.1], [TH.pose, 'hold', 0.08, 'in'], [TH.pose + 0.3, 'ready', 0.15]],
    blows: B,
    tail: [[TH.finish - TH.heal - 0.6, 'idle', 0.3]], end: 0.9,
    pair: { who: 'healer', area: 'sunkentemple', beatLand: true, portAt: 1.05, bannerOut: 1.0, finish: TH.finish,
      place: { actor: [246, 292], partner: [206, 290] },
      lines: [[2.5, 'healer', 'Sing with me.', 0.8], [3.3, 'mage', 'Loud as you want.', 0.7]],
      title: [TH.pose + 0.05, [['TIDE', 'mage'], ['HYMN', 'healer']], 1.0],
      slow: [[TH.flash - 0.02, 0.3, 0.3], [TH.geyser, 0.25, 0.3], [TH.crash - 0.04, 0.3, 0.25]],
      cutins: [[TH.note - 0.25, 'healer', 0.45, { y: 236, side: -1 }], [TH.slam - 0.45, 'mage', 0.4, { y: 46, side: 1 }]],
      // the enemies: lifted on the cathedral's column, carried round in the whirlpool, shot up in the geyser, and
      // brought down by the wave
      foeUp: (q, i) => {
        const u0 = clamp((q - (TH.col0 + 0.3)) / 0.6, 0, 1), d = clamp((q - TH.crest - 0.02) / (TH.crash - TH.crest + 0.04), 0, 1);
        if (u0 <= 0 || d >= 1) return 0;
        const g = clamp((q - TH.geyser) / 0.28, 0, 1), w = clamp((q - TH.pour + 0.25) / 0.4, 0, 1) * (1 - g);
        const an = (q - TH.whirl) * 4.2 + i * 2.1, R = 28 * w;
        let up = easeOut(u0) * 40 * (1 - 0.45 * w) + Math.sin(q * 2.4 + i) * 2 + 5 * w * Math.sin(an);
        up = lerp(up, 150 + i * 14 + Math.sin(q * 3 + i) * 5, easeOut(g));
        return { dx: Math.cos(an) * R, up: up * (1 - easeIn(d)) };
      },
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [TH.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
        [TH.lash[0] - 0.1, 'foes', 1.45, 0.25, 0.03, { dx: -30 }],
        [TH.lash[3] - 0.1, 'foes', 1.65, 0.2, 0.04],
        [TH.rise - 0.1, 'wide', 1.05, 0.3, 0.02],
        [TH.note - 0.1, 'partner', 2.2, 0.2, 0.03, { dy: -8 }],          // her long note
        [TH.col0, 'wide', 0.92, 0.6, 0.02, { dy: -60 }],          // low, looking up at the columns
        [TH.flash + 0.05, 'foes', 1.1, 0.4, 0.03, { dy: -50 }],
        [TH.brk - 0.05, 'wide', 0.95, 0.25, 0.02, { dy: -50 }],          // the cathedral cracking and pouring down
        [TH.whirl + 0.15, 'foes', 1.3, 0.35, 0.03, { dy: -6 }],          // the maelstrom
        [TH.ring[1] - 0.12, 'foes', 1.15, 0.3, 0.03, { dy: -14 }],
        [TH.slam - 0.3, 'actor', 2.1, 0.15, 0.03, { dy: -6 }],          // she slams the book
        [TH.geyser + 0.02, 'foes', 0.95, 0.18, 0.05, { dy: -95 }],          // up with the geyser
        [TH.wave - 0.05, 'wide', 1.0, 0.45, 0.02],          // the wave behind them
        [TH.ride + 0.05, 'actor', 1.25, 0.3, 0.02, { dy: 40 }],          // her on the crest
        [TH.sing - 0.05, 'wide', 1.0, 0.3, 0.02],          // the healer's song up into it
        [TH.crest - 0.15, 'wide', 1.0, 0.35, 0.03],          // it curls over them
        [TH.crash - 0.06, 'foes', 1.0, 0.12, 0.05, { dy: -40 }],
        [TH.wash + 0.1, 'wide', 1.05, 0.4, 0.02],
        [TH.after - 0.1, 'pair', 2.2, 0.4, 0.03],
        [TH.home - 0.1, 'pair', 1.8, 0.5],
      ],
      frames: [
        [TH.lash[5], 'speed', 0.25, { at: 'foes', col: '#c8f0ff', a: 0.35 }],
        [TH.flash, 'impact', 0.07, { at: 'foes' }], [TH.flash + 0.07, 'speed', 0.5, { at: 'foes', col: '#c8f0ff' }],
        [TH.geyser, 'speed', 0.4, { at: 'foes', col: '#c8f0ff', a: 0.5 }],
        [TH.crash, 'impact', 0.08, { at: 'foes' }], [TH.crash + 0.08, 'speed', 0.6, { at: 'foes', col: '#ffe6a0' }],
      ],
      path(A) {
        const H = A.home.actor, M = A.home.partner;
        // the pose: back to back by the mage, then out to her place
        const hr = [[0, M[0], M[1], 'cut', 0, false], [TH.pose - 0.35, M[0], M[1], 'cut', 0, false], [TH.pose - 0.1, H[0] - 15, H[1] - 1, 'io', 0, true],
          [TH.lash[0] - 0.2, H[0] - 15, H[1] - 1, 'cut', 0, true], [TH.lash[0] + 0.15, M[0], M[1], 'io', 0, false]];
        // the mage: up onto the wave's crest and along it as it rises and runs, then down off it as it breaks
        const C = A.mid ? A.mid() : [470, 292], ride = [[0, H[0], H[1], 'cut', 0, false], [TH.wave + 0.05, H[0], H[1], 'cut', 0, false]];
        for (let q = TH.ride; q <= TH.crash + 0.001; q += 0.1) { const W = thWaveAt(q, C[0]), on = thCrestAt(W); ride.push([+q.toFixed(2), Math.round(on.x), H[1], q === TH.ride ? 'out' : 'lin', Math.round(Math.max(0, H[1] - on.y)), false]); }
        ride.push([TH.crash + 0.3, C[0] - 140, H[1], 'in', 0, false], [TH.wash + 0.6, C[0] - 140, H[1], 'cut', 0, false], [TH.after - 0.2, H[0], H[1], 'io', 0, false]);
        return { actor: ride, partner: hr };
      },
      // her own track
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3],
        [TH.pose - 0.15, 'raiseUp', 0.1], [TH.pose, 'raise', 0.05, 'in'], [TH.lash[0] - 0.2, 'ready', 0.15],
        ...TH.notes.flatMap(n => [[n - 0.12, 'tollUp', 0.05], [n, 'toll', 0.03, 'in'], [n + 0.16, 'tollF', 0.08, 'out']]),
        [TH.note - 0.15, 'raiseUp', 0.1], [TH.note, 'raise', 0.06, 'in'], [TH.flash + 0.2, 'raiseF', 0.2],
        ...TH.ring.flatMap(r => [[r - 0.12, 'tollUp', 0.05], [r, 'toll', 0.03, 'in'], [r + 0.16, 'tollF', 0.08, 'out']]),
        [TH.geyser + 0.2, 'ready', 0.2],
        [TH.sing - 0.18, 'raiseUp', 0.1], [TH.sing, 'raise', 0.05, 'in'], [TH.crash + 0.1, 'raiseF', 0.2],
        [TH.heal - 0.1, 'raise', 0.08, 'in'], [TH.after + 0.1, 'raiseF', 0.2], [TH.after + 0.5, 'ready', 0.25], [TH.finish - 0.5, 'idle', 0.3],
      ],
      fx: (V, a, t, due) => TideFx.act(V, a, t, due),
      land: (V, e) => TideFx.land(V, e),
    },
  };
})();
PAIR_MOVES['mage+healer'] = 'tideHymn';

// her poses for it: a lash (the free hand thrown back over her head, then whipped down and forward), and the pull
// (both hands up, the book high, drawing the water up and out)
if (typeof MAGE_POSES !== 'undefined') {
  const P = MAGE_POSES, bk = { rEx: 1, rEy: -14, rHx: 8, rHy: -15, bx: 11, by: -17, bo: 1, br: -2 };
  P.thLashW = mp(Object.assign({}, bk, { lEx: -3, lEy: -25, lHx: -8, lHy: -32, lean: -3, drop: 2, glow: 0.9, palm: 1, tip: -4 }));
  P.thLash = mp(Object.assign({}, bk, { lEx: 10, lEy: -20, lHx: 19, lHy: -15, lean: 4, drop: 3, glow: 1, palm: 1, look: 1 }));
  P.thLash2 = mp(Object.assign({}, bk, { lEx: 10, lEy: -23, lHx: 19, lHy: -27, lean: 3, drop: 2, glow: 1, palm: 1, look: 1 }));
  P.thLashF = mp(Object.assign({}, bk, { lEx: 9, lEy: -15, lHx: 15, lHy: -9, lean: 3, drop: 3, glow: 0.7, palm: 0.6 }));
  P.thPull = mp({ rEx: -9, rEy: -20, rHx: -10, rHy: -27, lEx: 10, lEy: -22, lHx: 15, lHy: -29, bx: 4, by: -38, bo: 1, br: -10, drop: 4, lean: -2, glow: 1, palm: 1, tip: -6, look: 1 });
  P.thPullH = mp(P.thPull, P.thPull); Object.assign(P.thPullH, { rHx: -13, rHy: -31, lHx: 18, lHy: -33, by: -40, drop: 2, lean: -3 });
}

// ---------------------------------------------------------------- what it looks like
const TideFx = {
  scene() { const S = typeof PairScene !== 'undefined' ? PairScene.S : null; return S && S.ported ? S : null; },
  foes(V, S) { return (S ? S.foes : V.F.living('enemy')).filter(u => !u.down && !(typeof PairScene !== 'undefined' && PairScene.hides(u))); },
  foeOf(S, a, k) { return S && S.foes.length ? S.foes[((k % S.foes.length) + S.foes.length) % S.foes.length] : a.target; },
  hitOf(V, u) { const A = V.artOf(u), v = V.of(u); return { x: u.x - (A.hitX || 5), y: u.y - (A.hitY || 25) + ((v && v.lift) || 0) }; },
  mid(S) { if (!S) return { x: 450, y: 292 }; const [x, y] = PairScene.api(S).mid(); return { x, y }; },
  hand(V, u) { const v = V.of(u); return v ? { x: v.x + (v.flip ? -18 : 18), y: v.y - 22 } : { x: 250, y: 270 }; },
  act(V, a, t, due) {
    const T0 = a.t0, S = this.scene(), hv = V.of(a.partner), mv = V.of(a.actor), at = k => T0 + TH[k], C = this.mid(S);
    // ---- the pose: gold round them, rings round her ankles
    if (due('th-pose', at('pose'))) {
      const T = at('pose');
      Sfx.play('mend', T - t); Sfx.play('rtRise', T - t + 0.1, 0); Sfx.play('bellHit', T - t + 0.05, 2);
      Fx.kind('thPool', { a, t0: T, life: TH.lash[0] - TH.pose + 0.4, seed: 500 });
      V.lights.push({ follow: hv, r: 110, col: [255, 214, 140], a: 0.35, t0: T, life: 0.7 });
    }
    // the cathedral itself, from the first column to the crash (and the water round the edge before it)
    if (due('th-temple', at('rise'))) {
      a.thTemple = Fx.kind('thTemple', { T0, C, rings: [], floor: true, t0: at('rise'), life: TH.pour - TH.rise + 0.3, seed: 510 });          // under the fighters
      a.thFront = Fx.kind('thTemple', { T0, C, rings: [], front: true, t0: at('rise'), life: TH.pour - TH.rise + 0.3, seed: 511 });          // the two in front
    }
    // ---- lashes, her notes before every other one
    TH.notes.forEach((n, k) => {
      if (!due('th-n' + k, T0 + n)) return;
      const T = T0 + n; Sfx.play('bellHit', T - t, 2 + k); Sfx.play('rune', T - t + 0.02);
      Fx.kind('thNote', { u: a.partner, t0: T, life: 0.6, seed: 520 + k });
      V.lights.push({ follow: hv, r: 70, col: [255, 214, 140], a: 0.3, t0: T, life: 0.35 });
    });
    TH.lash.forEach((l, k) => {
      if (!due('th-l' + k, T0 + l - 0.04)) return;
      const T = T0 + l - 0.04, u = this.foeOf(S, a, k), c = this.hitOf(V, u), h = this.hand(V, a.actor), gold = k % 2 === 1;
      Sfx.play('rtRise', T - t, k % 3); Sfx.play('splash', T - t + 0.12); if (gold) Sfx.play('bellHit', T - t + 0.14, 3);
      Fx.kind('thLash', { x0: h.x, y0: h.y + 24, x1: c.x, y1: c.y, gold, k, t0: T, life: 0.5, seed: 530 + k });
    });
    // ---- the rise: the water pulled out to the edges
    if (due('th-rise', at('rise'))) { const T = at('rise'); Sfx.play('rtSwell', T - t); Sfx.play('rtRush', T - t + 0.2); Fx.kind('thDrain', { C, floor: true, t0: T, life: TH.col0 - TH.rise + 0.35, seed: 540 }); }
    // ---- the note: hers, long
    if (due('th-note', at('note'))) {
      const T = at('note');
      Sfx.play('bellHit', T - t, 1); Sfx.play('bellHit', T - t + 0.3, 4); Sfx.play('mend', T - t + 0.1);
      Fx.kind('thSong', { u: a.partner, t0: T, life: TH.flash - TH.note + 0.3, seed: 550 });
      V.lights.push({ follow: hv, r: 150, col: [255, 214, 140], a: 0.4, t0: T, life: 1.2 });
    }
    // ---- the cathedral: each column bursting up; the arches; the black flash
    TH_COLS.forEach((c, k) => {
      if (!due('th-c' + k, T0 + thColAt(k))) return;
      const T = T0 + thColAt(k); Sfx.play(k % 2 ? 'rtRise' : 'splash', T - t, k % 3); if (k % 3 === 0) Sfx.play('rtRush', T - t + 0.05);
      V.lights.push({ x: c[0], y: c[1] - 60, r: 90, col: [120, 200, 255], a: 0.3, t0: T, life: 0.5 });
      V.shake = { t0: T, amp: 2 + k * 0.3 };
    });
    if (due('th-arch', at('arch'))) { const T = at('arch'); Sfx.play('rtCrash', T - t); Sfx.play('bellHit', T - t + 0.04, 1); Sfx.play('ultBoom', T - t + 0.04); V.shake = { t0: T, amp: 9 }; }
    if (due('th-glass', at('arch'))) {
      const T = at('arch');
      Fx.kind('thGlass', { C, t0: T, life: TH.pour - TH.arch + 0.2, seed: 560 });
      V.lights.push({ x: 320, y: 160, r: 420, col: [255, 214, 160], a: 0.18, t0: T, life: TH.pour - TH.arch });
      V.lights.push({ x: C.x, y: C.y - 20, r: 200, col: [120, 190, 255], a: 0.35, t0: T, life: TH.pour - TH.arch });
    }
    // ---- the maelstrom: the arches crack, she pulls it all down, and it pours into the floor and spins
    if (due('th-brk', at('brk'))) { const T = at('brk'); Sfx.play('crack', T - t); Sfx.play('hbShatter', T - t + 0.04); Sfx.play('crack', T - t + 0.12); V.shake = { t0: T, amp: 5 }; }
    if (due('th-fall', at('fall'))) { const T = at('fall'); Sfx.play('rtSwell', T - t); Sfx.play('rtRush', T - t + 0.1); Sfx.play('rtCrash', T - t + 0.4); V.shake = { t0: T + 0.4, amp: 8 }; }
    if (due('th-whirl', at('whirl') - 0.2)) {
      const T = at('whirl') - 0.2;
      a.thWhirlB = Fx.kind('thWhirl', { T0, C, rings: [], floor: true, t0: T, life: TH.geyser - TH.whirl + 0.6, seed: 640 });
      a.thWhirlF = Fx.kind('thWhirl', { T0, C, rings: [], t0: T, life: TH.geyser - TH.whirl + 0.6, seed: 641 });
      Sfx.play('gWind', T - t); Sfx.play('rtSwell', T - t + 0.1); Sfx.play('gust', T - t + 0.5); Sfx.play('rtRush', T - t + 0.8);
      V.lights.push({ x: C.x, y: C.y - 10, r: 220, col: [110, 180, 255], a: 0.22, t0: T, life: TH.geyser - TH.whirl + 0.3 });
    }
    TH.spin.forEach((s, k) => {
      if (!due('th-s' + k, T0 + s - 0.04)) return;
      const T = T0 + s - 0.04, u = this.foeOf(S, a, k), c = this.hitOf(V, u), h = this.hand(V, a.actor);
      Sfx.play('rtRise', T - t, k % 3); Sfx.play('splash', T - t + 0.1);
      Fx.kind('thLash', { x0: h.x, y0: h.y + 24, x1: c.x, y1: c.y, gold: false, k: k + 2, t0: T, life: 0.45, seed: 650 + k });
    });
    TH.ring.forEach((r, k) => {
      if (!due('th-r' + k, T0 + r)) return;
      const T = T0 + r; Sfx.play('bellHit', T - t, 0); Sfx.play('bellHit', T - t + 0.06, 3); Sfx.play('ting', T - t + 0.08);
      for (const x of [a.thWhirlB, a.thWhirlF]) if (x && x.rings) x.rings.push(T);
      Fx.kind('thNote', { u: a.partner, t0: T, life: 0.6, seed: 580 + k });
    });
    // ---- the geyser: the book slammed down, and it all goes straight up with them in it
    if (due('th-slam', at('slam'))) { const T = at('slam'); Sfx.play('rtCrash', T - t); Sfx.play('rune', T - t); V.shake = { t0: T, amp: 6 }; V.lights.push({ follow: mv, r: 90, col: [140, 210, 255], a: 0.5, t0: T, life: 0.3 }); }
    if (due('th-geyser', at('geyser'))) {
      const T = at('geyser');
      a.thGeyB = Fx.kind('thGeyser', { T0, C, floor: true, t0: T, life: TH.crash - TH.geyser + 0.5, seed: 660 });
      Fx.kind('thGeyser', { T0, C, t0: T, life: TH.crash - TH.geyser + 0.5, seed: 661 });
      Sfx.play('rtRush', T - t); Sfx.play('ultBoom', T - t + 0.02); Sfx.play('rtCrash', T - t + 0.05); Sfx.play('splash', T - t + 0.2);
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#e8f8ff', a: 0.18 });
      V.lights.push({ x: C.x, y: C.y - 120, r: 260, col: [150, 210, 255], a: 0.45, t0: T, life: TH.crash - TH.geyser });
      V.shake = { t0: T, amp: 11 };
    }
    // ---- the tsunami: it rises behind them, she rides it, the healer sings it gold, it breaks on them
    if (due('th-wave', at('wave'))) {
      const T = at('wave');
      Fx.kind('thWave', { T0, C, floor: true, t0: T, life: TH.crash - TH.wave + 0.35, seed: 670 });
      Sfx.play('rtSwell', T - t); Sfx.play('rtRush', T - t + 0.2); Sfx.play('rtSwell', T - t + 0.5); Sfx.play('gWind', T - t + 0.3);
      V.shake = { t0: T + 0.3, amp: 5 };
    }
    if (due('th-ride', at('ride'))) { const T = at('ride'); Sfx.play('skate', T - t); Sfx.play('splash', T - t + 0.05); Fx.kind('thSplash', { x: (mv ? mv.x : 200), y: (mv ? mv.y : 292) - 10, t0: T - 0.15, life: 0.5, seed: 675 }); }
    if (due('th-sing', at('sing'))) {
      const T = at('sing');
      Sfx.play('bellHit', T - t, 1); Sfx.play('bellHit', T - t + 0.25, 4); Sfx.play('mend', T - t + 0.1); Sfx.play('ignite', T - t + 0.3);
      Fx.kind('thNote', { u: a.partner, big: true, t0: T, life: 0.9, seed: 590 });
      Fx.kind('thBeam', { a, t0: T, life: TH.crash - TH.sing + 0.15, seed: 680 });
      V.lights.push({ follow: hv, r: 160, col: [255, 230, 160], a: 0.5, t0: T, life: TH.crash - TH.sing });
    }
    if (due('th-crest', at('crest'))) { const T = at('crest'); Sfx.play('rtSwell', T - t); Sfx.play('rtRush', T - t + 0.1); }
    if (due('th-crash', at('crash') - 0.02)) {
      const T = at('crash') - 0.02;
      Sfx.play('rtCrash', T - t); Sfx.play('ultBoom', T - t + 0.01); Sfx.play('splash', T - t + 0.1); Sfx.play('rtCrash', T - t + 0.18);
      Fx.kind('thBreak', { C, t0: T, life: 1.4, seed: 600 });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.06, col: '#fff0c8', a: 0.22 });
      V.lights.push({ x: C.x, y: C.y - 30, r: 400, col: [255, 225, 170], a: 0.35, t0: T, life: 0.8 });
      V.shake = { t0: T, amp: 13 };
    }
    // ---- the wash: the flood out across the field, light where it reaches the party
    if (due('th-wash', at('wash'))) {
      const T = at('wash');
      Sfx.play('rtRush', T - t); Sfx.play('mend', at('heal') - t);
      Fx.kind('thWash', { C, t0: T, life: 1.5, seed: 610 });
      for (const h of V.F.living('hero')) Fx.kind('thBless', { u: h, t0: at('heal') + (h.id % 3) * 0.06, life: 1.0, seed: 620 + h.id });
    }
    if (due('th-drops', at('wash') + 0.6)) Fx.kind('thDrops', { t0: at('wash') + 0.6, life: TH.finish - TH.wash - 0.6, seed: 630 });
    void mv;
  },
  land(V, e) {
    const d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t;
    if (!hit) return;
    const all = [e.act.target, ...(e.splash || []).map(s => s.unit)].filter(Boolean);
    for (const w of all) {
      const c = this.hitOf(V, w);
      if (d.thLash != null) Fx.kind('thSplash', { x: c.x, y: c.y, gold: d.thLash % 2 === 1, t0: T, life: 0.5, seed: 700 + w.id });
      else if (d.thRing != null) Fx.kind('thSplash', { x: c.x, y: c.y, gold: true, small: true, t0: T + (w.id % 3) * 0.03, life: 0.4, seed: 710 + w.id });
      else if (d.thSpin != null) Fx.kind('thSplash', { x: c.x, y: c.y, small: true, t0: T + (w.id % 3) * 0.03, life: 0.4, seed: 730 + w.id });
      else if (d.thGeyser || d.thRise || d.thCrash) Fx.kind('thSplash', { x: c.x, y: c.y, big: !!d.thCrash, t0: T + (w.id % 3) * 0.02, life: 0.6, seed: 720 + w.id });
    }
  },
};

// the water's texture, made once: a strip 48 wide and 128 tall that repeats up and down, shaded round like a column
// (lit on its left by the moon, dark on its right), streaks of foam and light running through it; and a gold one
const TH_TILE = {};
function thTile(gold) {
  const k = gold ? 'g' : 'b';
  if (TH_TILE[k] || typeof document === 'undefined') return TH_TILE[k];
  const W = 48, H = 128, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), img = g.createImageData(W, H), P = img.data;
  const pal = gold ? [[40, 24, 6], [150, 96, 28], [232, 176, 64], [255, 230, 160], [255, 255, 240]] : [[6, 20, 38], [14, 52, 88], [31, 106, 158], [88, 180, 224], [220, 246, 255]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x + 0.5) / W * 2 - 1, cyl = Math.sqrt(Math.max(0, 1 - u * u)), ph = y / H * TAU;
    const streak = Math.pow(0.5 + 0.5 * Math.sin(ph * 3 + x * 0.55 + Math.sin(x * 0.23) * 3), 6) + Math.pow(0.5 + 0.5 * Math.sin(ph * 5 - x * 0.3 + 1.7), 10) * 0.8;
    let v = 0.12 + 0.55 * cyl - 0.25 * Math.max(0, u) + 0.4 * streak + (u < -0.78 ? 0.45 : 0);
    v = clamp(v + (bayer(x, y) - 0.5) * 0.12, 0, 1);
    const i = Math.min(3, Math.floor(v * 4)), f = v * 4 - i, c = mixRGB(pal[i], pal[i + 1], f);
    const o = (y * W + x) * 4; P[o] = c[0]; P[o + 1] = c[1]; P[o + 2] = c[2]; P[o + 3] = Math.round(255 * (Math.abs(u) > 0.9 ? 0.95 : 0.72 + 0.2 * streak));
  }
  g.putImageData(img, 0, 0);
  return (TH_TILE[k] = cv);
}
// one column of water from its foot up to top, w wide: the texture running up it, its edges wobbling; tilt (radians,
// toward the middle) for the fall; gold (0..1) when her note goes through it; foam round its foot
function thColumn(q, x, base, top, w, t, seed, gold, tilt, A) {
  const H = base - top; if (H <= 0) return;
  const tb = thTile(false), tg = gold > 0.05 ? thTile(true) : null; if (!tb) return;
  const scroll = (t * 240 + seed * 37) % 128, step = 3;
  for (let j = 0; j < H; j += step) {
    const y = base - j - step, off = Math.sin(y * 0.05 + t * 5 + seed) * 1.6 + Math.sin(tilt) * j, flare = j < 16 ? 1 + (16 - j) * 0.05 : 1;
    const ww = Math.round(w * (0.9 + 0.1 * Math.sin(y * 0.09 - t * 8 + seed)) * flare), sy = ((y + scroll) % 128 + 128) % 128;
    const h = Math.min(step, 128 - sy), xx = Math.round(x - ww / 2 + off), yy = Math.round(y);
    q.globalAlpha = A; q.drawImage(tb, 0, sy, 48, h, xx, yy, ww, h); if (h < step) q.drawImage(tb, 0, 0, 48, step - h, xx, yy + h, ww, step - h);
    if (tg) { q.globalAlpha = A * gold; q.drawImage(tg, 0, sy, 48, h, xx, yy, ww, h); if (h < step) q.drawImage(tg, 0, 0, 48, step - h, xx, yy + h, ww, step - h); }
  }
  // foam round its foot, churning
  for (let i = 0; i < 26; i++) { const ph = (t * 3 + hash2(i, 1, seed)) % 1, sx = x + (hash2(i, 2, seed) - 0.5) * w * 1.9 * (0.6 + ph), sy = base - ph * 18 * hash2(i, 3, seed) + 1; q.globalAlpha = A * (1 - ph); q.fillStyle = i % 3 ? TH_W[4] : '#ffffff'; q.fillRect(Math.round(sx), Math.round(sy), 2, 1); }
  for (let i = 0; i < 40; i++) { const an = i / 40 * TAU, R = w * 0.62 + Math.sin(t * 9 + i) * 1.5; q.globalAlpha = A * 0.8; q.fillStyle = TH_W[4]; q.fillRect(Math.round(x + Math.cos(an) * R), Math.round(base + Math.sin(an) * R * 0.22), 1, 1); }
  q.globalAlpha = 1;
}
const thMix = (a, b, k) => { const c = mixRGB(hexRGB(a), hexRGB(b), clamp(k, 0, 1)); return `rgb(${c.map(Math.round).join()})`; };
// (v0.77.2) the wave at scene time q: its crest's x (F), its height there (H), how far its lip has curled, its foot.
// It breaks with its lip's tip coming down on the middle of the enemies (Cx).
function thWaveAt(q, Cx) {
  const r = clamp((q - TH.wave) / 0.6, 0, 1), h2 = clamp((q - TH.wave - 0.6) / (TH.crest - TH.wave - 0.6), 0, 1), c = clamp((q - TH.crest) / (TH.crash - TH.crest), 0, 1);
  const H = easeOut(r) * 200 * (1 - 0.3 * easeIn(c)), F = lerp(10, 140, easeOut(r)) + 40 * h2;
  return { F: F + easeIn(c) * (Cx - 0.62 * 140 - F), H, curl: clamp((q - TH.crest + 0.3) / (TH.crash - TH.crest + 0.3), 0, 1), base: 304 };
}
// how far its face runs out ahead of the crest
const thFaceW = W => W.H * 0.42;
// its height at x: a long back rising to the crest, then the face falling away steep and hollow
const thWaveH = (W, x) => { if (x <= W.F) return W.H * Math.pow(clamp((x - (W.F - 380)) / 380, 0, 1), 1.5) * 0.92 + W.H * 0.08 * clamp((x - (W.F - 380)) / 60, 0, 1); const u = (x - W.F) / thFaceW(W); return u >= 1 ? 0 : W.H * Math.pow(1 - u, 2.2); };
// where the mage stands on it: just behind the crest, on top
function thCrestAt(W) { const x = W.F - 10; return { x, y: W.base - thWaveH(W, x) - 2 }; }
// one column of the water's texture, x wide, from y0 down to y1, scrolled (the texture repeats every 128)
function thStrip(q, tile, tx, x, y0, y1, scroll, w) {
  let y = Math.round(y0); const end = Math.round(y1);
  while (y < end) { const sy = ((Math.floor(y + scroll) % 128) + 128) % 128, h = Math.min(128 - sy, end - y); q.drawImage(tile, tx, sy, 1, h, Math.round(x), y, w, h); y += h; }
}

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // ---- (v0.76.0) Tide Hymn's own
  // the pose: gold light spreading on the water round her, rings of water round the mage's ankles
  thPool(q, e, u, dt, t) {
    const hv = View.of(e.a.partner), mv = View.of(e.a.actor); if (!hv || !mv) return;
    const fade = Math.min(1, dt / 0.3) * (1 - easeIn(u));
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { q.globalAlpha = 0.09 * fade; q.fillStyle = s ? TH_G[3] : TH_G[2]; q.beginPath(); q.ellipse(hv.x, hv.y + 1, (30 + s * 12) * Math.min(1, dt / 0.4 + 0.3), (6 + s * 2), 0, 0, TAU); q.fill(); }
    q.restore();
    for (let r = 0; r < 3; r++) { const k = ((dt * 0.9 + r / 3) % 1), R = 4 + k * 22; for (let i = 0; i < 40; i++) { const an = i / 40 * TAU; q.globalAlpha = fade * (1 - k); q.fillStyle = TH_W[4]; q.fillRect(Math.round(mv.x + Math.cos(an) * R), Math.round(mv.y + 1 + Math.sin(an) * R * 0.22), 1, 1); } }
    q.globalAlpha = 1;
  },
  // her note: two gold notes of light lifting off her lantern and a ring round her
  thNote(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const x = v.x + 6, y = v.y - 46, R = 6 + (e.big ? 40 : 22) * easeOut(u);
    for (let i = 0; i < 40; i++) { const an = i / 40 * TAU; q.globalAlpha = 1 - u; q.fillStyle = i % 4 ? TH_G[3] : '#ffffff'; q.fillRect(Math.round(x + Math.cos(an) * R), Math.round(y + Math.sin(an) * R * 0.6), 1, 1); }
    for (let i = 0; i < (e.big ? 5 : 2); i++) {
      const px = x - 6 + i * 7 + Math.sin(dt * 6 + i) * 3, py = y - 4 - dt * 40 - i * 3;
      q.globalAlpha = 1 - u; q.fillStyle = i % 2 ? TH_G[3] : '#ffffff';
      q.fillRect(Math.round(px), Math.round(py), 1, 5); q.fillRect(Math.round(px) + 1, Math.round(py), 2, 1); q.fillRect(Math.round(px) - 2, Math.round(py) + 4, 2, 2);
    }
    q.globalAlpha = 1;
  },
  // her long note: gold light round her, rising in a column, notes drifting up out of it
  thSong(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const fade = Math.min(1, dt / 0.2) * (1 - easeIn(u));
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { q.globalAlpha = 0.07 * fade; q.fillStyle = TH_G[3]; const w = 14 - s * 4; q.fillRect(Math.round(v.x - w), -40, w * 2, Math.round(v.y + 40)); }
    q.restore();
    for (let i = 0; i < 14; i++) { const ph = (dt * 0.6 + hash2(i, 1, e.seed)) % 1, x = v.x + (hash2(i, 2, e.seed) - 0.5) * 30 + Math.sin(ph * 8 + i) * 4, y = v.y - 40 - ph * 140; q.globalAlpha = fade * (1 - ph); q.fillStyle = i % 3 ? TH_G[3] : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 4); q.fillRect(Math.round(x) + 1, Math.round(y), 2, 1); }
    q.globalAlpha = 1;
  },
  // a lash: a whip of water up out of the shallows from below her hand, over in an arc and cracking down across them;
  // the rope of it thick at its root, thinner to its tip, a white crack and a burst of spray where it lands; gold
  // ones glow and leave a ring
  thLash(q, e, u, dt, t) {
    const L = 0.16, grow = easeOut(clamp(dt / L, 0, 1)), fade = dt < 0.22 ? 1 : 1 - easeIn(clamp((dt - 0.22) / 0.28, 0, 1));
    const x0 = e.x0, y0 = e.y0, x1 = e.x1, y1 = e.y1, apex = Math.min(y0, y1) - 60 - (e.k % 3) * 14, n = Math.round(Math.hypot(x1 - x0, y1 - y0) * 1.6 + 40);
    const pt = s => { const mx = lerp(x0, x1, 0.45), a1 = (1 - s) * (1 - s), b1 = 2 * (1 - s) * s, c1 = s * s; return { x: a1 * x0 + b1 * mx + c1 * x1, y: a1 * y0 + b1 * apex + c1 * y1 }; };
    const C = e.gold ? [TH_G[1], TH_G[2], TH_G[3], '#ffffff'] : [TH_W[1], TH_W[2], TH_W[3], TH_W[4]];
    for (let i = 0; i < n * grow; i++) {
      const s = i / n, p = pt(s), w = Math.max(1, Math.round((5.5 - s * 3.5) * fade)), wav = Math.sin(s * 14 - dt * 30) * 1.2 * (1 - s);
      for (let j = -w; j <= w; j++) { const f = Math.abs(j) / (w + 0.5); q.globalAlpha = fade * (f > 0.8 ? 0.5 : 0.95); q.fillStyle = f < 0.25 ? C[3] : f < 0.6 ? C[2] : C[1]; q.fillRect(Math.round(p.x), Math.round(p.y + j + wav), 1, 1); }
      if (i % 4 === 0 && hash2(i, 1, e.seed) < 0.5) { q.globalAlpha = fade * 0.8; q.fillStyle = C[3]; q.fillRect(Math.round(p.x + (hash2(i, 2, e.seed) - 0.5) * 10), Math.round(p.y - 4 - dt * 30 * hash2(i, 3, e.seed)), 1, 1); }
    }
    // the root: a spout out of the water
    for (let i = 0; i < 10; i++) { const ph = (dt * 4 + hash2(i, 5, e.seed)) % 1; q.globalAlpha = fade * (1 - ph); q.fillStyle = C[3]; q.fillRect(Math.round(x0 + (hash2(i, 6, e.seed) - 0.5) * 12), Math.round(y0 - ph * 10), 1, 2); }
    // the crack where it lands
    if (dt >= L - 0.02 && dt < L + 0.1) { const k = (dt - L + 0.02) / 0.12, r = Math.round(10 * (1 - k)); q.globalAlpha = 1; q.fillStyle = '#ffffff'; for (let j = -r; j <= r; j++) { q.fillRect(Math.round(x1 + j), Math.round(y1), 1, 1); q.fillRect(Math.round(x1 + j * 0.5), Math.round(y1 + j * 0.5), 1, 1); } }
    if (e.gold && dt > L) { const k = (dt - L) / (e.life - L), R = 4 + 30 * easeOut(k); for (let i = 0; i < 36; i++) { const an = i / 36 * TAU; q.globalAlpha = 1 - k; q.fillStyle = TH_G[3]; q.fillRect(Math.round(x1 + Math.cos(an) * R), Math.round(y1 + Math.sin(an) * R * 0.7), 1, 1); } }
    q.globalAlpha = 1;
  },
  // a hit: water bursting off them, drops flung out and falling; gold for her rings; big for the crash
  thSplash(q, e, u, dt, t) {
    const n = e.big ? 40 : e.small ? 14 : 24, C = e.gold ? TH_G : TH_W, sp = e.big ? 1.6 : e.small ? 0.7 : 1;
    for (let i = 0; i < n; i++) {
      const an = -Math.PI / 2 + (hash2(i, 1, e.seed) - 0.5) * 2.6, v = (60 + 90 * hash2(i, 2, e.seed)) * sp, x = e.x + Math.cos(an) * v * dt, y = e.y + Math.sin(an) * v * dt + 260 * dt * dt;
      q.globalAlpha = 1 - easeIn(u); q.fillStyle = i % 3 ? C[3] : C[4]; q.fillRect(Math.round(x), Math.round(y), 1, i % 4 ? 1 : 2);
    }
    if (dt < 0.12) { const r = Math.round((e.big ? 22 : 12) * (1 - dt / 0.12)); q.globalAlpha = 1; q.fillStyle = C[4]; for (let j = -r; j <= r; j++) { q.fillRect(Math.round(e.x + j), Math.round(e.y), 1, 1); if (Math.abs(j) < r * 0.6) q.fillRect(Math.round(e.x), Math.round(e.y + j), 1, 1); } }
    q.globalAlpha = 1;
  },
  // the rise: the water pulled away from the middle, streaks running out to both sides, a low wave piling up round
  // the edge of the field
  thDrain(q, e, u, dt, t) {
    const C = e.C;
    for (let i = 0; i < 60; i++) {
      const sd = i % 2 ? 1 : -1, k = clamp(dt / 0.6 - hash2(i, 1, e.seed) * 0.3, 0, 1); if (k <= 0 || k >= 1) continue;
      const y = C.y - 20 + hash2(i, 2, e.seed) * 50, x = C.x + sd * (10 + easeIn(k) * 320) - (sd > 0 ? 0 : 0), L = 6 + 14 * k;
      for (let s = 0; s < L; s++) { q.globalAlpha = (1 - k) * (1 - s / L) * 0.8; q.fillStyle = TH_W[3]; q.fillRect(Math.round(x - sd * s), Math.round(y), 1, 1); }
    }
    // the water piling up round the edge: a mound swelling at the foot of every column-to-be, foam churning on it
    const h = easeOut(clamp(dt / 0.6, 0, 1));
    for (let k = 0; k < TH_COLS.length; k++) {
      const [cx, base, w] = TH_COLS[k], mh = (6 + w * 0.25) * h * (0.8 + 0.2 * Math.sin(t * 7 + k));
      thColumn(q, cx, base, base - mh, w * 0.8, t, 800 + k, 0, 0, 0.9);
      for (let i = 0; i < 8; i++) { const ph = (t * 4 + hash2(i, k, e.seed)) % 1; q.globalAlpha = 1 - ph; q.fillStyle = '#ffffff'; q.fillRect(Math.round(cx + (hash2(i, k + 3, e.seed) - 0.5) * w), Math.round(base - mh - ph * 10), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // THE CATHEDRAL: every column, the arches between the back row's tops, the column lifting them in the middle;
  // at the break the arches crack; then it all falls in toward the middle and pours into the whirlpool
  thTemple(q, e, u, dt, t) {
    const T = e.t0 + dt, q0 = T - e.T0, C = e.C;
    e.rings = e.rings || [];
    let gold = 0; for (const r of e.rings) if (T >= r) gold = Math.max(gold, 1 - (T - r) / 0.45);
    const fall = clamp((q0 - TH.fall) / (TH.pour - TH.fall), 0, 1), fe = easeIn(fall), A = 1 - clamp((q0 - TH.pour) / 0.15, 0, 1);
    if (A <= 0) return;
    // the column under them, lifting them up
    const lu = clamp((q0 - (TH.col0 + 0.3)) / 0.6, 0, 1);
    const S0 = TideFx.scene();
    if (!e.front && lu > 0 && fall < 1 && S0) for (const f of TideFx.foes(View, S0)) { const v = View.of(f), w = Math.max(40, (View.artOf(f).w || 40) * 0.8); thColumn(q, f.x - 4, f.y + 4, f.y + 4 - easeOut(lu) * 42 * (1 - fe), w, t, 700 + f.id, gold, 0, A * 0.9); void v; }
    // the columns, back row first, then the two in front
    const tops = TH_COLS.map((c, k) => thColTop(k, q0));
    const draw = k => {
      const c = TH_COLS[k], top = tops[k]; if (top == null) return;
      const tilt = fe * 1.25 * (c[0] < C.x ? 1 : -1), base = c[1], drop = fe * (base - top) * 0.3;
      thColumn(q, c[0], base, top + drop, c[2], t, 540 + k, gold, tilt, A * (c[3] ? 0.92 : 0.7));
      // spray off its top as it bursts up
      const bu = q0 - thColAt(k);
      if (bu > 0 && bu < 0.5) for (let i = 0; i < 16; i++) { const an = -Math.PI / 2 + (hash2(i, k, e.seed) - 0.5) * 2, v = 80 + 80 * hash2(i, k + 9, e.seed); q.globalAlpha = 1 - bu / 0.5; q.fillStyle = TH_W[4]; q.fillRect(Math.round(c[0] + Math.cos(an) * v * bu), Math.round(Math.max(top, -30) + Math.sin(an) * v * bu * 0.5 + 200 * bu * bu), 1, 2); }
      if (bu > 0 && bu < 0.3) { const k2 = bu / 0.3; for (let i = 0; i < 30; i++) { const an = i / 30 * TAU, R = c[2] * 0.6 + 34 * k2; q.globalAlpha = 1 - k2; q.fillStyle = '#ffffff'; q.fillRect(Math.round(c[0] + Math.cos(an) * R), Math.round(base + Math.sin(an) * R * 0.25), 1, 1); } }
    };
    TH_COLS.forEach((c, k) => { if (!!c[3] === !e.front) draw(k); });
    // the arches: pointed, between neighbouring tops of the back row, water running along them
    const au = clamp((q0 - TH.arch + 0.25) / 0.3, 0, 1), crk = q0 >= TH.brk ? clamp((q0 - TH.brk) / 0.15, 0, 1) : 0;
    if (!e.front && au > 0 && fall < 0.5) for (let b = 0; b < TH_BACK.length - 1; b++) {
      const xa = TH_BACK[b], xb = TH_BACK[b + 1], sy = 76, ay = xb - xa > 100 ? 8 : 34, n = Math.round((xb - xa) * 1.2);
      const tb = thTile(false), tg = gold > 0.05 ? thTile(true) : null, scr = Math.floor(t * 200) % 128;
      for (let i = 0; i <= n * au; i++) {
        const s = i / n, x = lerp(xa, xb, s), y = sy - (sy - ay) * Math.pow(1 - Math.abs(s - 0.5) * 2, 0.6) + fe * 60, th = 9;
        const tx = Math.floor(s * 47), ty = (scr + i * 2) % (128 - th);
        q.globalAlpha = A * Math.max(0, 1 - fe * 2); if (tb) q.drawImage(tb, tx, ty, 1, th, Math.round(x), Math.round(y), 2, th);
        if (tg) { q.globalAlpha = A * gold * Math.max(0, 1 - fe * 2); q.drawImage(tg, tx, ty, 1, th, Math.round(x), Math.round(y), 2, th); }
        q.globalAlpha = A * Math.max(0, 1 - fe * 2); q.fillStyle = TH_W[4]; q.fillRect(Math.round(x), Math.round(y), 2, 1);
        if (crk > 0 && hash2(b, i, e.seed) < 0.06) { q.globalAlpha = A * crk; q.fillStyle = '#ffffff'; for (let s2 = 0; s2 < 10 * crk; s2++) q.fillRect(Math.round(x + s2 * (hash2(b, i, 3) - 0.5)), Math.round(y - 1 + s2), 1, 1); }
      }
      // drips off it once cracked
      if (crk > 0) for (let i = 0; i < 6; i++) { const ph = ((q0 - TH.brk) * 2 + hash2(b, i, e.seed)) % 1, x = lerp(xa, xb, hash2(b, i + 7, e.seed)); q.globalAlpha = A * (1 - ph); q.fillStyle = TH_W[4]; q.fillRect(Math.round(x), Math.round(60 + ph * 160), 1, 3); }
    }
    q.globalAlpha = 1;
  },
  // her light through the water like stained glass: windows of coloured light in every arch, shafts of it slanting
  // down, coloured patches drifting over the floor and everyone on it
  thGlass(q, e, u, dt, t) {
    const fade = Math.min(1, dt / 0.4) * (1 - easeIn(clamp((dt - (e.life - 0.3)) / 0.3, 0, 1)));
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let b = 0; b < TH_BACK.length - 1; b++) {
      const xa = TH_BACK[b] + 12, xb = TH_BACK[b + 1] - 12, cx = (xa + xb) / 2;
      // the window: diamonds of colour in rows under the arch, dark lead between them
      const wide = xb - xa > 80;
      for (let r = 0; r < 7; r++) for (let c = 0; c < (wide ? 8 : 3); c++) {
        const x = lerp(xa, xb, (c + 0.5 + (r % 2) * 0.5) / ((wide ? 8 : 3) + 0.5)), y = 70 + r * 12, col = TH_GLASS[(b + r + c) % TH_GLASS.length], tw = 0.7 + 0.3 * Math.sin(t * 2 + b + r * c);
        if (wide && Math.hypot(x - STP.rose[0], y - STP.rose[1]) < STP.rose[2] + 8) continue;
        q.globalAlpha = 0.3 * fade * tw; q.fillStyle = `rgb(${col.join()})`; q.beginPath(); q.moveTo(x, y - 5); q.lineTo(x + 5, y); q.lineTo(x, y + 5); q.lineTo(x - 5, y); q.closePath(); q.fill();
      }
      // the shaft: from the window down to the floor, slanting
      const col = TH_GLASS[b % TH_GLASS.length];
      q.globalAlpha = 0.06 * fade; q.fillStyle = `rgb(${col.join()})`; q.beginPath(); q.moveTo(xa + 4, 70); q.lineTo(xb - 4, 70); q.lineTo(xb + 30, 300); q.lineTo(xa + 20, 300); q.closePath(); q.fill();
    }
    // the rose window filled: wedges of every colour round a gold heart
    const [rx, ry, rr] = STP.rose;
    for (let w = 0; w < 12; w++) for (let ring = 0; ring < 3; ring++) {
      const a0 = w / 12 * TAU + t * 0.1, a1 = (w + 1) / 12 * TAU + t * 0.1, r0 = 10 + ring * 11, r1 = r0 + 10, col = TH_GLASS[(w + ring) % TH_GLASS.length];
      q.globalAlpha = 0.34 * fade * (0.75 + 0.25 * Math.sin(t * 3 + w)); q.fillStyle = `rgb(${col.join()})`;
      q.beginPath(); q.arc(rx, ry, r1, a0 + 0.04, a1 - 0.04); q.arc(rx, ry, r0, a1 - 0.04, a0 + 0.04, true); q.closePath(); q.fill();
    }
    q.globalAlpha = 0.5 * fade; q.fillStyle = TH_G[3]; q.beginPath(); q.arc(rx, ry, 8, 0, TAU); q.fill();
    q.globalAlpha = 0.07 * fade; q.fillStyle = '#ffe6a0'; q.beginPath(); q.moveTo(rx - rr, ry); q.lineTo(rx + rr, ry); q.lineTo(rx + 140, 320); q.lineTo(rx - 140, 320); q.closePath(); q.fill();
    // patches on the floor, drifting
    for (let i = 0; i < 26; i++) {
      const col = TH_GLASS[i % TH_GLASS.length], x = (hash2(i, 1, e.seed) * AW + Math.sin(t * 0.5 + i) * 20), y = 250 + hash2(i, 2, e.seed) * 80, s = 5 + 6 * hash2(i, 3, e.seed);
      q.globalAlpha = 0.22 * fade; q.fillStyle = `rgb(${col.join()})`; q.beginPath(); q.moveTo(x, y - s * 0.3); q.lineTo(x + s, y); q.lineTo(x, y + s * 0.3); q.lineTo(x - s, y); q.closePath(); q.fill();
    }
    q.restore(); q.globalAlpha = 1;
  },
  // (v0.77.2) THE MAELSTROM: the floor round them turned to a whirlpool, arms of foam spinning in to a dark middle; a
  // wall of water round them turning (its back half under them, its front half over them, see-through), carrying
  // them round; her notes flash it gold
  thWhirl(q, e, u, dt, t) {
    const T = e.t0 + dt, q0 = T - e.T0, C = e.C, tb = thTile(false); if (!tb) return;
    const on = easeOut(clamp((q0 - TH.whirl + 0.2) / 0.45, 0, 1)), off = clamp((q0 - TH.geyser) / 0.25, 0, 1), A = on * (1 - off); if (A <= 0) return;
    let gold = 0; for (const r of e.rings) if (T >= r) gold = Math.max(gold, 0.5 * (1 - (T - r) / 0.5));
    const Rx = 175 * (0.7 + 0.3 * on), Ry = 36 * (0.7 + 0.3 * on), spin = (q0 - TH.whirl) * 6.5, cy = C.y + 6, tg = gold > 0.05 ? thTile(true) : null;
    if (e.floor) {
      for (let s = 0; s < 6; s++) { const k = 1 - s / 6; q.globalAlpha = A * 0.3; q.fillStyle = s > 3 ? TH_W[0] : TH_W[1]; q.beginPath(); q.ellipse(C.x, cy, Rx * k, Ry * k, 0, 0, TAU); q.fill(); }
      for (let arm = 0; arm < 7; arm++) for (let i = 0; i < 110; i++) {
        const s = i / 110, an = arm / 7 * TAU + spin + s * 6, r = 1 - s * 0.92, x = C.x + Math.cos(an) * Rx * r, y = cy + Math.sin(an) * Ry * r;
        q.globalAlpha = A * (0.3 + 0.7 * (1 - s)); q.fillStyle = gold > 0.15 && i % 2 ? TH_G[3] : i % 4 ? TH_W[3] : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 2, 1);
      }
    }
    // the wall, strip by strip round the ellipse: the back half drawn with the floor, the front half over them
    const hW = 78 * on * (1 - easeIn(off)), n = 420;
    for (let i = 0; i < n; i++) {
      const an = i / n * TAU + spin * 0.25, front = Math.sin(an) > 0; if (front === !!e.floor) continue;
      const x = Math.round(C.x + Math.cos(an) * Rx * 0.94), yb = cy + Math.sin(an) * Ry, h = hW * (0.72 + 0.28 * Math.sin(an * 5 - spin * 2)), side = Math.abs(Math.cos(an));
      const tx = Math.round(4 + side * 40) % 48, scr = t * 180 + i * 2.5;
      q.globalAlpha = A * (front ? 0.42 + 0.3 * side : 0.9); thStrip(q, tb, tx, x - 2, yb - h, yb, scr, 4);
      if (tg) { q.globalAlpha = A * gold * (front ? 0.35 : 0.55); thStrip(q, tg, tx, x - 2, yb - h, yb, scr, 4); }
      q.globalAlpha = A * 0.6; q.fillStyle = '#ffffff'; q.fillRect(x - 2, Math.round(yb - h), 4, 1);
      if (hash2(i, Math.floor(t * 12), e.seed) < 0.06) { q.fillStyle = gold > 0.3 ? TH_G[3] : TH_W[4]; q.fillRect(x, Math.round(yb - h - 2 - hash2(i, 3, e.seed) * 8), 1, 2); }
    }
    q.globalAlpha = 1;
  },
  // THE GEYSER: the whirlpool fired straight up, a great column of water with them in it, a ring of spray out across
  // the floor at its foot; streaks of white rushing up its front (over them); it falls apart when the wave hits it
  thGeyser(q, e, u, dt, t) {
    const T = e.t0 + dt, q0 = T - e.T0, C = e.C;
    const up = easeOut(clamp((q0 - TH.geyser) / 0.2, 0, 1)), down = clamp((q0 - TH.crest) / (TH.crash - TH.crest + 0.1), 0, 1), A = 1 - down; if (up <= 0 || A <= 0) return;
    const base = C.y + 8, top = lerp(base, -80, up) + easeIn(down) * 260, w = 130 * (1 - 0.5 * easeIn(down)) * (0.85 + 0.15 * up);
    if (e.floor) {
      thColumn(q, C.x, base, top, w, t * 1.6, 900, 0, 0, A * 0.85);
      thColumn(q, C.x + 4, base, top + 20, w * 0.4, t * 2.2, 901, 0.3, 0, A * 0.55);
      // churn at its foot
      for (let i = 0; i < 60; i++) { const ph = (t * 2.5 + hash2(i, 1, e.seed)) % 1, sd = hash2(i, 2, e.seed) - 0.5, x = C.x + sd * w * 1.9 * (0.5 + ph), y = base - ph * 36 * hash2(i, 3, e.seed); q.globalAlpha = A * (1 - ph); q.fillStyle = i % 3 ? TH_W[4] : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 2, 2); }
    } else {
      for (let i = 0; i < 46; i++) { const ph = (t * 3.2 + hash2(i, 4, e.seed)) % 1, x = C.x + (hash2(i, 5, e.seed) - 0.5) * w * 0.95, y = lerp(base, Math.max(top, -80), ph); q.globalAlpha = A * 0.5 * (1 - ph * 0.4); q.fillStyle = i % 4 ? '#ffffff' : TH_W[4]; q.fillRect(Math.round(x), Math.round(y), 1, 9); }
      const bu = q0 - TH.geyser;
      if (bu > 0 && bu < 0.55) { const k = bu / 0.55, R = w * 0.5 + 220 * easeOut(k); for (let i = 0; i < 140; i++) { const an = i / 140 * TAU; q.globalAlpha = 1 - k; q.fillStyle = i % 3 ? TH_W[4] : '#ffffff'; q.fillRect(Math.round(C.x + Math.cos(an) * R), Math.round(base + Math.sin(an) * R * 0.22), 2, 1); } }
      if (bu > 0 && bu < 0.5) for (let i = 0; i < 50; i++) { const an = -Math.PI / 2 + (hash2(i, 6, e.seed) - 0.5) * 1.6, v = 200 + 220 * hash2(i, 7, e.seed); q.globalAlpha = 1 - bu / 0.5; q.fillStyle = '#ffffff'; q.fillRect(Math.round(C.x + Math.cos(an) * v * bu), Math.round(base - 20 + Math.sin(an) * v * bu + 300 * bu * bu), 2, 3); }
    }
    q.globalAlpha = 1;
  },
  // THE TSUNAMI: a wave rising behind them, taller than they can see over. Its back a long slope, darker the further
  // back; its face steep and hollowed, lit, foam running up it; a thick lip curling out from the crest and over, the
  // tube dark under it; spray blown back off the top. Once the healer sings into it, gold from the crest down.
  thWave(q, e, u, dt, t) {
    const T = e.t0 + dt, q0 = T - e.T0, W = thWaveAt(q0, e.C.x), A = 1 - clamp((q0 - TH.crash) / 0.2, 0, 1);
    const tb = thTile(false); if (!tb || W.H < 2 || A <= 0) return;
    const gold = clamp((q0 - TH.sing) / 0.6, 0, 1), base = W.base, fw = thFaceW(W), x0 = -44, x1 = Math.round(W.F + fw);
    const deep = ['#061426', '#0a2442', '#123a66', '#1f5a8e', '#3a86c0', '#78c4ec', '#d8f4ff'], gd = ['#3a2408', '#6a4210', '#a0661a', '#c88a2a', '#e8b040', '#ffe6a0', '#ffffff'];
    for (let x = x0; x <= x1; x += 3) {
      const h = thWaveH(W, x) * (0.985 + 0.015 * Math.sin(x * 0.13 + t * 7)); if (h < 1) continue;
      const top = base - h, face = x > W.F, lit = face ? 0.85 : clamp(0.25 + 0.6 * (x - (W.F - 300)) / 300, 0.1, 0.85);
      for (let y = Math.floor(top); y < base; y += 3) {
        const f = (y - top) / Math.max(1, h), v = clamp(lit * (1 - f * 0.8) + 0.12 * Math.sin(y * 0.09 - t * 9 + x * 0.05), 0, 0.99), i = Math.floor(v * 6);
        const g = gold * clamp(1.4 - f * 1.6, 0, 1);
        q.globalAlpha = A * 0.97; q.fillStyle = g > 0.02 ? thMix(deep[i], gd[i], g) : deep[i]; q.fillRect(x, y, 3, Math.min(3, base - y));
      }
      // its texture over it, faint; a white edge along the top
      q.globalAlpha = A * 0.3; thStrip(q, tb, face ? 8 : 30, x, top, base, -t * 240 + x * 0.3, 3);
      q.globalAlpha = A; q.fillStyle = '#ffffff'; q.fillRect(x, Math.round(top), 3, 1); q.fillStyle = gold > 0.4 ? TH_G[3] : TH_W[4]; q.fillRect(x, Math.round(top) + 1, 3, 2);
    }
    // foam running up the face, a churn along its foot
    for (let i = 0; i < 46; i++) {
      const ph = (t * 2 + hash2(i, 1, e.seed)) % 1, s = hash2(i, 2, e.seed), x = W.F + s * fw * 0.9, hx = thWaveH(W, x), y = base - hx * ph;
      q.globalAlpha = A * 0.75 * (1 - ph * 0.5); q.fillStyle = gold > 0.5 && i % 2 ? TH_G[4] : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 6);
    }
    for (let i = 0; i < 50; i++) { const ph = (t * 3 + hash2(i, 8, e.seed)) % 1, x = W.F - 20 + hash2(i, 9, e.seed) * (fw + 60) + ph * 20, y = base - ph * 16; q.globalAlpha = A * (1 - ph); q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 2, 2); }
    // spray off the top, blown back over the body
    for (let i = 0; i < 80; i++) { const ph = (t * 1.5 + hash2(i, 3, e.seed)) % 1, xs = W.F - hash2(i, 4, e.seed) * 240, ys = base - thWaveH(W, xs); q.globalAlpha = A * (1 - ph) * 0.9; q.fillStyle = gold > 0.3 && i % 3 === 0 ? TH_G[3] : i % 2 ? '#ffffff' : TH_W[4]; q.fillRect(Math.round(xs - ph * 60), Math.round(ys - ph * 30 + ph * ph * 24), 1, i % 5 ? 1 : 2); }
    // the lip: out from the crest, over and down; small at first (feathering), throwing out as it breaks; the hollow
    // dark under it
    const k = 0.18 + 0.82 * easeIn(W.curl), cT = base - W.H, th = W.H * 0.1;
    const p0 = { x: W.F - 4, y: cT + th * 0.4 }, p1 = { x: W.F + W.H * 0.45 * k, y: cT - th * 0.6 }, p2 = { x: W.F + W.H * 0.62 * k, y: cT + W.H * 0.55 * k };
    const pts = []; for (let i = 0; i <= 50; i++) { const s2 = i / 50, a1 = (1 - s2) * (1 - s2), b1 = 2 * (1 - s2) * s2, c1 = s2 * s2; pts.push({ x: a1 * p0.x + b1 * p1.x + c1 * p2.x, y: a1 * p0.y + b1 * p1.y + c1 * p2.y, s: s2 }); }
    q.globalAlpha = A * 0.7 * k; q.fillStyle = TH_W[0]; q.beginPath(); q.moveTo(W.F, cT + th); for (const p of pts) q.lineTo(p.x, p.y + th * 0.5); q.lineTo(p2.x - 6, base - thWaveH(W, p2.x - 6)); q.closePath(); q.fill();
    const lipC = [[TH_W[1], 1], [TH_W[2], 0.8], [TH_W[3], 0.58], [TH_W[4], 0.34], ['#ffffff', 0.14]];
    for (const [col, kk] of lipC) {
      q.globalAlpha = A * 0.97; q.fillStyle = gold > 0.2 ? thMix(col, kk > 0.7 ? TH_G[2] : kk > 0.3 ? TH_G[3] : '#ffffff', gold * 0.8) : col;
      for (const p of pts) { const r = th * Math.min(1, 0.45 + p.s * 3) * (1 - p.s * 0.55) * kk; if (r < 0.6) continue; q.beginPath(); q.arc(Math.round(p.x - kk * 3), Math.round(p.y - kk * 3), r, 0, TAU); q.fill(); }
    }
    for (let i = 0; i < pts.length; i++) { const p = pts[i], d2 = (t * 3 + hash2(i, 5, e.seed)) % 1, rr = th * (1 - p.s * 0.55); q.globalAlpha = A * (1 - d2); q.fillStyle = i % 3 ? '#ffffff' : TH_W[4]; q.fillRect(Math.round(p.x + 2 + d2 * 18), Math.round(p.y - rr - d2 * 12 + d2 * d2 * 30), 1, 2); }
    // streaks along it, the water running out to the tip
    for (let i = 0; i < 18; i++) { const s0 = (t * 1.8 + i / 18) % 1, p = pts[Math.floor(s0 * 50)], rr = th * (1 - s0 * 0.55) * 0.5; q.globalAlpha = A * 0.8; q.fillStyle = gold > 0.4 ? TH_G[4] : '#ffffff'; q.fillRect(Math.round(p.x - 3), Math.round(p.y - rr * (hash2(i, 6, e.seed) * 2 - 1) - 2), 4, 1); }
    q.globalAlpha = 1;
  },
  // her song into the wave: a stream of gold light from her lantern up to the mage on the crest, notes riding it
  thBeam(q, e, u, dt, t) {
    const hv = View.of(e.a.partner), mv = View.of(e.a.actor); if (!hv || !mv) return;
    const x0 = hv.x + 6, y0 = hv.y + (hv.lift || 0) - 46, x1 = mv.x - 2, y1 = mv.y + (mv.lift || 0) + 2, n = Math.max(10, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    const fade = Math.min(1, dt / 0.15) * (1 - easeIn(clamp((dt - (e.life - 0.2)) / 0.2, 0, 1))), grow = easeOut(clamp(dt / 0.3, 0, 1));
    const pt = s => ({ x: lerp(x0, x1, s) + Math.sin(s * 16 - t * 12) * 3 * Math.sin(s * Math.PI), y: lerp(y0, y1, s) - Math.sin(s * Math.PI) * 26 });
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n * grow; i++) { const p = pt(i / n), pulse = 0.8 + 0.2 * Math.sin(i * 0.3 - t * 20); for (let w = -7; w <= 7; w++) { const f = Math.abs(w) / 7; q.globalAlpha = fade * pulse * (f < 0.2 ? 1 : f < 0.45 ? 0.6 : 0.22 * (1 - f) + 0.04); q.fillStyle = f < 0.2 ? '#ffffff' : f < 0.45 ? TH_G[3] : TH_G[2]; q.fillRect(Math.round(p.x), Math.round(p.y + w), 1, 1); } }
    q.restore();
    for (let i = 0; i < 7; i++) {
      const s = (dt * 0.8 + i / 7) % 1; if (s > grow) continue;
      const p = pt(s); q.globalAlpha = fade * Math.sin(s * Math.PI); q.fillStyle = i % 2 ? TH_G[3] : '#ffffff';
      q.fillRect(Math.round(p.x), Math.round(p.y - 8), 1, 5); q.fillRect(Math.round(p.x) + 1, Math.round(p.y - 8), 2, 1); q.fillRect(Math.round(p.x) - 2, Math.round(p.y - 4), 2, 2);
    }
    // where it reaches her: gold spreading out along the crest
    if (grow >= 1) for (let i = 0; i < 24; i++) { const ph = (t * 2 + hash2(i, 1, e.seed)) % 1, x = x1 + (hash2(i, 2, e.seed) - 0.5) * 120 * ph, y = y1 + 2 - ph * 6; q.globalAlpha = fade * (1 - ph); q.fillStyle = TH_G[3]; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    q.globalAlpha = 1;
  },
  // THE BREAK: the wave's lip slams down on them: a sheet of water rolling out across the floor, a fan of water and
  // big drops thrown up and forward, a tower of white spray that stands and falls apart, gold light from inside it
  thBreak(q, e, u, dt, t) {
    const C = e.C, k = clamp(dt / e.life, 0, 1), y = C.y + 10;
    const X = C.x - 90 + 460 * easeOut(clamp(dt / 0.9, 0, 1)), H = 52 * (1 - easeIn(k));
    for (let x = Math.round(C.x - 150); x < X; x += 2) {
      const s = (X - x) / 520, hh = H * Math.max(0, 1 - s) * Math.min(1, (x - (C.x - 150)) / 110) * Math.sqrt(Math.min(1, (X - x) / 16)) * (0.85 + 0.15 * Math.sin(x * 0.2 + t * 10)); if (hh < 1) continue;
      q.globalAlpha = 0.85 * (1 - k); q.fillStyle = TH_W[2]; q.fillRect(x, Math.round(y - hh), 2, Math.round(hh));
      q.fillStyle = TH_W[3]; q.fillRect(x, Math.round(y - hh), 2, Math.round(hh * 0.4)); q.fillStyle = '#ffffff'; q.fillRect(x, Math.round(y - hh), 2, 1);
    }
    if (dt < 0.8) { const kk = dt / 0.8, Hs = 220 * easeOut(Math.min(1, dt / 0.22)); for (let j = 0; j < 90; j++) { const x = C.x + (hash2(j, 5, e.seed) - 0.5) * 160 * (0.6 + kk), yy = C.y - hash2(j, 6, e.seed) * Hs + kk * kk * 140; q.globalAlpha = 1 - kk; q.fillStyle = j % 3 ? '#ffffff' : j % 2 ? TH_W[4] : TH_G[3]; q.fillRect(Math.round(x), Math.round(yy), 2, 3); } }
    for (let i = 0; i < 160; i++) {
      const an = -Math.PI / 2 + (hash2(i, 1, e.seed) - 0.3) * 2.3, v = 140 + 280 * hash2(i, 2, e.seed), x = C.x + Math.cos(an) * v * dt, yy = C.y - 20 + Math.sin(an) * v * dt + 340 * dt * dt;
      q.globalAlpha = 1 - easeIn(k); q.fillStyle = i % 5 === 0 ? TH_G[3] : i % 2 ? TH_W[4] : '#ffffff'; const sz = i % 7 === 0 ? 3 : i % 3 ? 1 : 2; q.fillRect(Math.round(x), Math.round(yy), sz, sz + 1);
    }
    if (dt < 0.45) { q.save(); q.globalCompositeOperation = 'lighter'; for (let s = 0; s < 3; s++) { q.globalAlpha = 0.08 * (1 - dt / 0.45); q.fillStyle = s === 2 ? '#ffffff' : TH_G[3]; q.beginPath(); q.ellipse(C.x, C.y - 40, 160 * (1 - s * 0.25) * (1 + dt), 90 * (1 - s * 0.25) * (1 + dt), 0, 0, TAU); q.fill(); } q.restore(); }
    q.globalAlpha = 1;
  },
  // the wash: a wave of water across the floor from them out to the party and past, turning to gold light as it goes
  thWash(q, e, u, dt, t) {
    const C = e.C, R = 30 + 560 * easeOut(clamp(dt / 1.1, 0, 1)), fade = 1 - easeIn(u), n = Math.round(R * 2.4);
    // the wave front: a ring out across the floor, a band of water with a white crest, gold on the party's side
    for (let i = 0; i < n; i++) {
      const an = i / n * TAU, x = C.x + Math.cos(an) * R, y = C.y + 4 + Math.sin(an) * R * 0.2; if (x < -10 || x > AW + 10 || y < 244) continue;
      const gold = clamp((C.x - x - 60) / 140, 0, 1), hh = 5 + 3 * Math.sin(an * 9 + t * 12);
      for (let j = 0; j < hh; j++) { q.globalAlpha = fade * (j === Math.floor(hh) - 1 ? 1 : 0.75); q.fillStyle = j >= hh - 1.5 ? '#ffffff' : thMix(j > hh * 0.5 ? TH_W[3] : TH_W[2], j > hh * 0.5 ? TH_G[3] : TH_G[2], gold); q.fillRect(Math.round(x), Math.round(y - j), 1, 1); }
      if (i % 3 === 0) { q.globalAlpha = fade * 0.8; q.fillStyle = gold > 0.5 ? TH_G[3] : TH_W[4]; q.fillRect(Math.round(x + (hash2(i, 1, e.seed) - 0.5) * 4), Math.round(y - hh - 2 - hash2(i, 2, e.seed) * 6), 1, 1); }
    }
    // the sheen it leaves behind, fading
    q.save(); q.beginPath(); q.rect(-40, 244, AW + 80, 200); q.clip(); q.globalCompositeOperation = 'lighter';
    q.globalAlpha = 0.12 * fade; q.fillStyle = TH_W[3]; q.beginPath(); q.ellipse(C.x, C.y + 4, R, R * 0.2, 0, 0, TAU); q.fill();
    q.restore(); q.globalAlpha = 1;
  },
  // light, not water, where it reaches them: gold lifting off each, a soft column
  thBless(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const fade = Math.sin(u * Math.PI);
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { q.globalAlpha = 0.07 * fade; q.fillStyle = s ? TH_G[3] : TH_W[3]; q.fillRect(Math.round(v.x - 11 + s * 3), Math.round(v.y - 58), 22 - s * 6, 60); }
    q.restore();
    for (let i = 0; i < 14; i++) { const k = (u * 1.3 + hash2(i, 1, e.seed)) % 1, px = v.x + (hash2(i, 2, e.seed) - 0.5) * 22 + Math.sin(k * 7 + i) * 2, py = v.y - k * 56; q.globalAlpha = fade * (1 - k); q.fillStyle = i % 3 ? TH_G[3] : '#ffffff'; q.fillRect(Math.round(px), Math.round(py), 1, 2); }
    q.globalAlpha = 1;
  },
  // after: drops falling from above all over, a ring where each lands
  thDrops(q, e, u, dt, t) {
    const fade = Math.min(1, (e.life - dt) / 0.6);
    for (let i = 0; i < 30; i++) {
      const per = 0.9 + hash2(i, 1, e.seed) * 0.8, ph = ((dt + hash2(i, 2, e.seed) * per) % per) / per, x = hash2(i, 3, e.seed) * AW, y1 = 250 + hash2(i, 4, e.seed) * 90;
      if (ph < 0.75) { const y = lerp(-10, y1, ph / 0.75); q.globalAlpha = fade * 0.8; q.fillStyle = TH_W[4]; q.fillRect(Math.round(x), Math.round(y), 1, 3); }
      else { const k = (ph - 0.75) / 0.25, R = 1 + 7 * k; for (let j = 0; j < 12; j++) { const an = j / 12 * TAU; q.globalAlpha = fade * (1 - k) * 0.8; q.fillStyle = TH_W[4]; q.fillRect(Math.round(x + Math.cos(an) * R), Math.round(y1 + Math.sin(an) * R * 0.25), 1, 1); } }
    }
    q.globalAlpha = 1;
  },
});

// ================================================================ The Sunken Temple (mage + healer: Tide Hymn)
// A drowned temple at night. One idea: an empty rose window. The back wall stands with the great round window in its
// middle broken out, the moon behind it, and the move fills it with light. Broken pillars stand in black shallow water
// that mirrors everything; a shaft of moonlight comes down through the open roof onto the middle of the floor.
const STP = { ground: 218, moon: [330, 80], rose: [330, 92, 42] };          // rose: x, y, radius
function stpSky(x, y) {
  let c = mixRGB([6, 10, 28], [24, 40, 74], clamp((y + 20) / 240, 0, 1));
  const d = Math.hypot(x - STP.moon[0], y - STP.moon[1]);
  if (d < 130) c = mixRGB(c, [100, 130, 180], 0.55 * Math.pow(1 - d / 130, 2));
  if (hash2(x, y, 2201) > 0.996 && y < 160) c = mixRGB(c, [220, 230, 250], 0.8);
  return c;
}
// the pillars: [x, width, top (broken off there), how far back 0..1]
const STP_PILLARS = [[40, 26, 60, 0.2], [118, 18, 130, 0.6], [196, 20, 96, 0.5], [464, 20, 110, 0.5], [542, 18, 150, 0.6], [612, 26, 40, 0.2]];
function stpStone(x, y, base) {
  const row = Math.floor(y / 8), joint = y % 8 === 0 || ((x + (row % 2) * 9) % 18 + 18) % 18 === 0;
  let col = mixRGB(base, [base[0] + 12, base[1] + 14, base[2] + 16], flbNoise(x * 0.25, y * 0.25, 2207) * 0.6);
  if (joint) col = mixRGB(col, [4, 6, 12], 0.45);
  return col;
}
FIELDS.sunkentemple = {
  name: 'The Sunken Temple', sun: { x: STP.moon[0], y: STP.moon[1] }, sunCol: [170, 200, 255], amb: [0.5, 0.58, 0.76], lanterns: [],
  lights: [
    { x: STP.moon[0], y: STP.moon[1], r: 150, col: [170, 200, 255], a: 0.14 },
    { x: 330, y: 290, r: 160, ry: 0.35, col: [150, 190, 255], a: 0.12 },
  ],
  pools: [], feet: [],
  paint(S) {
    const c = fieldCanvas(), G = STP.ground, [rx, ry, rr] = STP.rose;
    for (let y = -c.M; y < G; y++) for (let x = -c.M; x < AW + c.M; x++) pf2Px(c, x, y, stpSky(x, y), 5);
    fieldWound(c, 560, 36, 0.5, '#3a1a3a');
    // the moon, behind the rose window
    for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) { const d = Math.hypot(x, y); if (d < 14) pf2Px(c, STP.moon[0] + x, STP.moon[1] + y, mixRGB([230, 238, 255], [170, 186, 220], clamp((x + y + 20) / 40, 0, 1) + (flbNoise(x * 0.3, y * 0.3, 2202) - 0.5) * 0.3), 3); }
    // the back wall: a high gable wall, the rose window broken out of its middle (its stone ring and spokes left),
    // tall arched niches either side, its top broken and ragged
    const wallTop = x => 60 + Math.abs(x - rx) * 0.22 + (flbNoise(x * 0.05, 1, 2203) - 0.5) * 18 + (x < 150 || x > 510 ? 30 : 0);
    for (let x = -c.M; x < AW + c.M; x++) {
      const top = Math.round(wallTop(x));
      for (let y = top; y < G; y++) {
        let col = stpStone(x, y, mixRGB([30, 36, 56], [14, 18, 32], (y - top) / (G - top)));
        const d = Math.hypot(x - rx, y - ry);
        if (d < rr) col = stpSky(x, y);
        else if (d < rr + 5) col = mixRGB([60, 70, 100], [36, 42, 64], (d - rr) / 5);
        // niches
        const nx = ((x - rx) % 72 + 72) % 72 - 36, ny0 = 130;
        if (Math.abs(x - rx) > rr + 20 && Math.abs(nx) < 9 && y > ny0 && y < G - 10 && (y > ny0 + 9 || Math.hypot(nx, y - (ny0 + 9)) < 9)) col = mixRGB([8, 10, 20], [16, 20, 36], (y - ny0) / 80);
        if (y - top < 2) col = mixRGB(col, [110, 124, 170], 0.5);
        pf2Px(c, x, y, col, 4);
      }
    }
    // the rose window's spokes and inner ring, what is left of its tracery
    for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; if (hash2(i, 1, 2204) < 0.35) continue; for (let r = 10; r < rr; r++) { const x = rx + Math.cos(an) * r, y = ry + Math.sin(an) * r; pf2Px(c, x, y, [44, 52, 80], 2); pf2Px(c, x + 1, y, [30, 36, 58], 2); } }
    for (let i = 0; i < 80; i++) { const an = i / 80 * TAU; pf2Px(c, rx + Math.cos(an) * 10, ry + Math.sin(an) * 10, [56, 64, 96], 2); }
    // the pillars: fluted drums, broken off at the top, moonlit on their right
    for (const [px, pw, ptop, far] of STP_PILLARS) {
      const foot = G + 6 - far * 4;
      for (let y = ptop; y < foot; y++) for (let x = px - pw / 2; x <= px + pw / 2; x++) {
        const f = (x - (px - pw / 2)) / pw, flute = Math.abs(Math.sin(f * Math.PI * 4)) < 0.3;
        let col = mixRGB([50, 58, 86], [18, 22, 38], 1 - f);
        if (flute) col = mixRGB(col, [10, 12, 22], 0.35);
        if ((y - ptop) % 30 === 0) col = mixRGB(col, [8, 10, 18], 0.6);
        col = mixRGB(col, stpSky(x, y), far * 0.35);
        // the broken top: ragged
        if (y - ptop < 4 && hash2(Math.round(x), 1, 2205) < (4 - (y - ptop)) * 0.25) continue;
        pf2Px(c, x, y, col, 4);
      }
      // its capital or base
      for (let x = px - pw / 2 - 3; x <= px + pw / 2 + 3; x++) for (let y = foot - 5; y < foot; y++) pf2Px(c, x, y, mixRGB([40, 46, 70], [20, 24, 40], (x - px + pw) / (pw * 2)), 3);
    }
    // the water: black and still, the wall and pillars and the moon in it, the shaft of moonlight on it in the middle
    for (let y = G; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const dep = (y - G) / (AH - G), my = G - (y - G) * 1.3 - flbNoise(x * 0.02, y * 0.3, 2206) * 3;
      let col = mixRGB([14, 22, 42], [4, 8, 18], Math.pow(clamp(dep, 0, 1), 0.6));
      const rf = my > -c.M ? stpSky(x, my) : [6, 10, 28];
      col = mixRGB(col, rf, 0.32 * (1 - dep));
      for (const [px, pw, ptop] of STP_PILLARS) if (Math.abs(x - px) < pw / 2 && my > ptop) col = mixRGB(col, [6, 8, 16], 0.55 * (1 - dep));
      if (Math.abs(x - STP.moon[0]) < 8 + dep * 6 && my > STP.moon[1] - 16 && my < STP.moon[1] + 16 && flbNoise(x * 0.3, y * 0.6, 2208) > 0.35) col = mixRGB(col, [180, 200, 240], 0.45 * (1 - dep));
      const pool = Math.hypot((x - 330) / 160, (y - 292) / 26); if (pool < 1) col = mixRGB(col, [70, 100, 150], 0.3 * (1 - pool));
      const rip = flbNoise(x * 0.04, y * 0.5, 2209); if (rip > 0.7) col = mixRGB(col, [90, 120, 170], (rip - 0.7) * 0.9);
      if (y - G < 1.5) col = [70, 90, 130];
      pf2Px(c, x, y, col, 5);
    }
    S.bg = c.done(); S.front = pf2Empty(c);
  },
};
FIELD_ANIM.sunkentemple = {
  back(q, t) {
    // the shaft of moonlight down through the open roof, dust turning in it
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { q.globalAlpha = 0.035; q.fillStyle = '#a8c0f0'; q.beginPath(); q.moveTo(300 - s * 8, -20); q.lineTo(360 + s * 8, -20); q.lineTo(420 + s * 14, 300); q.lineTo(250 - s * 14, 300); q.closePath(); q.fill(); }
    q.restore();
    for (let i = 0; i < 24; i++) { const ph = (t * 0.05 + hash2(i, 1, 2210)) % 1, x = 290 + hash2(i, 2, 2210) * 100 + Math.sin(t * 0.6 + i) * 8, y = ph * 290; q.globalAlpha = 0.5 * Math.sin(ph * Math.PI); q.fillStyle = '#d8e4ff'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    q.globalAlpha = 1;
  },
  front(q, t) {
    // rings spreading on the water where drops fall from the pillars
    for (let i = 0; i < 8; i++) {
      const per = 1.6 + hash2(i, 1, 2211), ph = ((t + hash2(i, 2, 2211) * per) % per) / per, x = hash2(i, 3, 2211) * AW, y = 230 + hash2(i, 4, 2211) * 110, R = 1 + ph * 16;
      for (let j = 0; j < 20; j++) { const an = j / 20 * TAU; q.globalAlpha = 0.45 * (1 - ph); q.fillStyle = '#9ab8e8'; q.fillRect(Math.round(x + Math.cos(an) * R), Math.round(y + Math.sin(an) * R * 0.22), 1, 1); }
    }
    q.globalAlpha = 1;
    if (typeof Fx !== 'undefined' && Fx.drawOver) Fx.drawOver(q);
  },
  glow(g, t) {
    faBlob(g, STP.moon[0], STP.moon[1], 60, [170, 200, 255], 0.16 + 0.02 * Math.sin(t * 0.7));
    faBlob(g, 330, 292, 70, [150, 190, 255], 0.06);
  },
};
