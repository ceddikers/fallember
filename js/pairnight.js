'use strict';
// NIGHT HUNT (v0.72.0), the archer and the healer: their pair move (plan 28, third draft). It plays as a scene in the
// Nightwood (painted here), through js/pairscene.js, with effects of its own here, every one drawn for this move.
// The field goes black. Her lantern is the only light, and wherever its light lands, the archer shoots.
// The WOW moment: the healer throws her light high over the field. For one second it is noon, and the archer is right
// there in the air over them, upside down, bow drawn; everything slows, and she fires a dozen arrows before it comes
// back down.
//
//   the pose       the healer lifts her lantern; the archer steps back out of its light and is gone.
//   dark           everything goes black but the lantern's light, and the wound's red through the branches.
//   the hunt       six keys in turns: hers, the lantern swung at one of them and its light landing on it (a sear);
//                  the archer's, an arrow out of the dark into it, lit only as it crosses the light. Faster each time:
//                  one arrow, then two, then three.
//   moving         three of the archer's keys, each arrow from somewhere new in the dark (high in a tree on the
//                  left, low on the far right, up in the trees in the middle), the light swinging to each; on the
//                  last a flash shows her crouched on the branch.
//   up             her key: she thrusts the staff up and the light leaves the lantern, straight up.
//   daylight       it bursts high over the field: noon. The archer is in the air right over them, upside down, bow
//                  drawn. Her key: a dozen arrows, one after another, turning as she shoots, each into a different one
//                  of them. Black flash on the first.
//   the marks      the light comes back down and the dark with it. Every arrow left in them glows amber. Her key: she
//                  catches the light and every arrow flares. The archer's key: she lands behind her and nocks.
//   together       her key: the lantern held out, its light thrown wide at them. The archer's key: she shoots
//                  through it and the arrow comes out burning, through every one of them, and every arrow in them
//                  bursts into light. Black flash. Blinded, all of them.
//   after          the light comes back to the forest slowly, the mist glowing; back to back, the lantern held up
//                  between them.

const NH = {
  pose: 4.1, dark: 4.45,
  hunt: [4.85, 5.95, 6.9], shot: 0.38,
  move: [8.05, 8.6, 9.15],
  up: 9.85, burst: 10.15, volley: 10.45, v0: 10.52, vgap: 0.085,
  down: 11.75, catch: 12.3, land: 12.75, hold: 13.3, shoot: 13.7, pop: 14.02,
  after: 14.4, light: 14.6, home: 16.6, finish: 17.8,
};
NH.arrows = NH.hunt.map(T => +(T + NH.shot).toFixed(3));          // the archer's keys in the hunt
NH.extra = [[], [0.2], [0.16, 0.32]];          // after each, more arrows of their own: faster each time
NH.vol = Array.from({ length: 12 }, (_, j) => +(NH.v0 + j * NH.vgap).toFixed(3));
NH.day1 = NH.down;          // when the noon starts to go
const NH_GREEN = ['#0e2414', '#1f5a26', '#3fae3a', '#9ae878', '#f0ffe0'];          // hers
const NH_AMBER = ['#3a1a06', '#c06a10', '#f0a830', '#ffe9a8', '#ffffff'];          // the lantern's
// where the archer shoots from as she moves (art x, how high): up in a tree on the left, low on the far right, up in
// the trees in the middle
const NH_SPOTS = [[62, 118, false], [628, 0, true], [322, 150, false]];

MOVES.nightHunt = (function () {
  const B = [];
  const shoot = (k, fast) => fast
    ? [[-0.2, 'nock', 0.04], [-0.14, 'draw', 0.05], [-0.07, 'full', 0.05], [0, 'loose', 0.03, 'in'], [0.08, 'looseF', 0.06, 'out']]
    : [[-0.3, 'nock', 0.06], [-0.22, 'draw', 0.08], [-0.1, 'full', 0.08], [0, 'loose', 0.03, 'in'], [0.1, 'looseF', 0.08, 'out']];
  const kneel = [[-0.26, 'knDraw', 0.06], [-0.12, 'knFull', 0.08], [0, 'knLoose', 0.03, 'in'], [0.1, 'knLooseF', 0.08, 'out']];
  // the hunt: her key (the light onto the k-th, a sear), his... the archer's key and her arrow, and the more that follow
  NH.hunt.forEach((at, k) => {
    const her = B.length;
    B.push({ at, input: 'press', beat: true, wt: 0, wind: -0.18, sfx: 'rune', pairRune: k, nhSwing: k, keys: [] });
    B.push({ at: at + 0.12, input: 'auto', partner: true, from: her, hop: k, wt: 1, mag: 0.3, el: 'light', nhSear: k, keys: [] });
    const a = NH.arrows[k], me = B.length;
    B.push({ at: a, input: 'press', hop: k, wt: 3, str: 0.6, wind: -0.15, sfx: 'draw', inflict: { id: 'blind', n: 1 }, nhArrow: k, keys: shoot(k, false) });
    NH.extra[k].forEach((d, i) => B.push({ at: a + d, input: 'auto', from: me, hop: k, wt: 2, str: 0.4, nhArrow: k, nhMore: i, keys: shoot(k, true) }));
  });
  // moving: her keys from somewhere new each time
  NH.move.forEach((at, k) => B.push({ at, input: 'press', hop: k, wt: 3, str: 0.65, wind: -0.15, sfx: 'draw', nhMove: k, keys: k === 1 ? shoot(k, false) : kneel }));
  // up: the healer's key, the light thrown straight up
  B.push({ at: NH.up, input: 'press', beat: true, wt: 0, wind: -0.25, sfx: 'rune', pairRune: 3, nhUp: true, keys: [] });
  // daylight: the archer's key, and a dozen arrows, each into a different one of them
  const vk = B.length;
  B.push({ at: NH.volley, input: 'press', beat: true, wt: 0, wind: -0.2, sfx: 'draw', nhVolleyKey: true, keys: [] });
  NH.vol.forEach((at, j) => B.push({ at, input: 'auto', from: vk, hop: j, wt: 2, str: 0.38, nhVol: j, keys: [] }));
  // the marks: her catch (every arrow in them flares), the archer's landing behind her
  const ck = B.length;
  B.push({ at: NH.catch, input: 'press', beat: true, wt: 0, wind: -0.25, sfx: 'rune', pairRune: 4, nhCatch: true, keys: [] });
  B.push({ at: NH.catch + 0.1, input: 'auto', partner: true, from: ck, hop: 0, all: true, wt: 3, mag: 0.6, el: 'light', nhFlare: true, keys: [] });
  B.push({ at: NH.land, input: 'press', beat: true, wt: 0, wind: -0.15, sfx: 'draw', nhLand: true, keys: [] });
  // together: the lantern held out; the shot through it, burning; every arrow bursting
  B.push({ at: NH.hold, input: 'press', beat: true, wt: 0, wind: -0.2, sfx: 'rune', pairRune: 5, nhHold: true, keys: [] });
  const sk = B.length;
  B.push({ at: NH.shoot, input: 'press', hop: 0, all: true, wt: 10, str: 1.5, wind: -0.3, sfx: 'draw', nhShoot: true,
    keys: [[-0.45, 'nock', 0.1], [-0.32, 'draw', 0.12], [-0.15, 'full', 0.12], [0, 'loose', 0.03, 'in'], [0.14, 'looseF', 0.1, 'out'], [NH.after - NH.shoot + 0.1, 'nhB2B', 0.2], [NH.home - NH.shoot - 0.1, 'ready', 0.2]] });
  B.push({ at: NH.pop, input: 'auto', partner: true, from: sk, hop: 0, all: true, wt: 10, mag: 1.3, el: 'light', reap: 1, inflict: { id: 'blind', n: 1 }, nhPop: true, keys: [] });
  const presses = B.filter(b => b.input === 'press').length;
  return {
    name: 'Night Hunt', who: 'archer', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: 'spell', charged: true, hops: true,
    hint: "With the healer. Her light and your arrows in turns; your arrows from the dark; her light thrown up, then your key; her catch; your landing; her lantern held out, then your shot through it.",
    note: "Once a fight. Takes the healer's turn too. Both must be in the front three.",
    qte: { groups: Array.from({ length: presses }, (_, i) => [i]) },
    lead: [[0.14, 'ready', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [NH.pose - 0.1, 'nock', 0.12], [NH.pose + 0.45, 'ready', 0.2]],
    blows: B,
    tail: [[NH.finish - NH.pop - 0.6, 'idle', 0.3]], end: 0.9,
    pair: { who: 'healer', area: 'nightwood', beatLand: true, portAt: 1.05, bannerOut: 1.0, finish: NH.finish,
      place: { actor: [204, 284], partner: [240, 292] },
      lines: [[2.5, 'archer', 'Light it.', 0.8], [3.3, 'healer', 'Find them.', 0.7]],
      title: [NH.pose + 0.05, [['NIGHT', 'archer'], ['HUNT', 'healer']], 1.0],
      slow: [[NH.burst - 0.02, 0.3, 0.4], [NH.vol[0] - 0.04, NH.vol[11] - NH.vol[0] + 0.1, 0.32], [NH.shoot - 0.02, 0.26, 0.35], [NH.pop - 0.02, 0.2, 0.3]],
      cutins: [[NH.up - 0.5, 'healer', 0.45, { y: 236, side: -1 }], [NH.shoot - 0.55, 'archer', 0.45, { y: 46, side: 1 }]],
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [NH.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
        [NH.pose + 0.35, 'partner', 1.8, 0.35, 0.02],          // her lantern as the dark comes down
        [NH.hunt[0] - 0.2, 'wide', 1.25, 0.25, 0.02, { dx: 50 }],          // the light landing on one of them
        [NH.arrows[0] - 0.05, 'foes', 1.6, 0.15, 0.03],
        [NH.hunt[1] - 0.12, 'wide', 1.3, 0.2, 0.02, { dx: 60 }],
        [NH.arrows[1] + 0.05, 'foes', 1.8, 0.15, 0.04],
        [NH.hunt[2] - 0.1, 'foes', 1.45, 0.2, 0.03],
        [NH.move[0] - 0.25, 'wide', 1.08, 0.25, 0.01, { dx: 20, dy: -30 }],          // out wide: arrows from all round
        [NH.move[2] - 0.3, 'wide', 1.25, 0.2, 0.02, { dx: -10, dy: -60 }],          // up in the trees: the flash on her
        [NH.up - 0.28, 'partner', 2.2, 0.15, 0.03],          // the staff thrust up
        [NH.up + 0.1, 'wide', 1.04, 0.3, 0.01, { dx: 40, dy: -70 }],
        [NH.burst - 0.02, 'wide', 1.0, 0.06, 0.01, { dx: 50, dy: -50 }],          // noon
        [NH.vol[1], 'foes', 1.35, 0.5, 0.03, { dy: -70 }],          // her over them
        [NH.down + 0.05, 'wide', 1.05, 0.3, 0.01, { dy: -40 }],
        [NH.catch - 0.18, 'partner', 2.2, 0.15, 0.03],
        [NH.land - 0.12, 'pair', 2.3, 0.15, 0.03],
        [NH.hold - 0.1, 'pair', 2.5, 0.2, 0.03],
        [NH.shoot + 0.03, 'wide', 1.1, 0.06, 0.02, { dx: 60 }],
        [NH.pop + 0.3, 'foes', 1.3, 0.3, 0.02],
        [NH.after + 0.4, 'pair', 2.4, 0.6, 0.03],
        [NH.home - 0.1, 'pair', 1.8, 0.5],
      ],
      frames: [
        [NH.arrows[2], 'speed', 0.25, { at: 'foes', col: '#e0ffd0', a: 0.3 }],
        [NH.burst, 'speed', 0.4, { at: 'foes', col: '#fff4d0', a: 0.45 }],
        [NH.vol[0], 'impact', 0.07, { at: 'foes' }], [NH.vol[0] + 0.07, 'speed', 0.5, { at: 'foes', col: '#e0ffd0' }],
        [NH.shoot, 'speed', 0.3, { at: 'partner', col: '#ffe0a0', a: 0.4 }],
        [NH.pop, 'impact', 0.07, { at: 'foes' }], [NH.pop + 0.07, 'speed', 0.6, { at: 'foes', col: '#ffe0a0' }],
      ],
      path(A) {
        const H = A.home.actor, M = A.home.partner, [mx, my] = A.mid(), ar = [[0, H[0], H[1], 'cut', 0, false]];
        // she steps back out of the light, into the dark, and shoots from there
        ar.push([NH.dark - 0.05, H[0], H[1], 'cut', 0, false], [NH.dark + 0.5, 118, H[1] + 2, 'out', 0, false]);
        // moving: from one place in the dark to the next, there at once
        NH.move.forEach((T, k) => { const [x, up, fl] = NH_SPOTS[k]; ar.push([T - 0.3, x, H[1] + 4, 'cut', up, fl]); });
        // up: off the branch, over and onto them, hanging upside down over the middle; turning a little as she shoots
        const [sx, su] = NH_SPOTS[2];
        ar.push([NH.up + 0.1, sx, H[1] + 4, 'cut', su, false], [NH.burst, mx - 8, my, 'out', 128, false], [NH.down, mx + 16, my, 'lin', 138, false]);
        // down in the dark: over, back and behind the healer, landing as her key lands
        ar.push([NH.down + 0.45, Math.round((mx + M[0]) / 2), my, 'out', 170, false], [NH.land, M[0] - 26, M[1] - 2, 'in', 0, false]);
        // after: back to back with her, the lantern up between them; then home
        ar.push([NH.after, M[0] - 26, M[1] - 2, 'cut', 0, false], [NH.after + 0.25, M[0] - 13, M[1] - 2, 'out', 0, true]);
        ar.push([NH.home, M[0] - 13, M[1] - 2, 'cut', 0, true], [NH.home + 0.45, H[0], H[1], 'io', 0, false]);
        return { actor: ar, partner: [[0, M[0], M[1], 'cut', 0, false]] };
      },
      // the healer's own track
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [NH.pose - 0.15, 'raiseUp', 0.12], [NH.pose, 'raise', 0.06, 'in'], [NH.pose + 0.5, 'raiseF', 0.2], [NH.dark + 0.25, 'ready', 0.25],
        ...NH.hunt.flatMap(T => [[T - 0.18, 'tollUp', 0.08], [T, 'point', 0.05, 'in'], [T + 0.22, 'pointF', 0.12, 'out']]),
        ...NH.move.flatMap((T, k) => [[T - 0.3, k % 2 ? 'pointF' : 'point', 0.12]]),
        [NH.up - 0.22, 'raiseUp', 0.08], [NH.up, 'raise', 0.04, 'in'], [NH.up + 0.3, 'raiseF', 0.2],
        [NH.catch - 0.3, 'raiseUp', 0.12], [NH.catch, 'toll', 0.04, 'in'], [NH.catch + 0.2, 'tollF', 0.12, 'out'],
        [NH.hold - 0.16, 'pointF', 0.08], [NH.hold, 'flareOut', 0.04, 'in'], [NH.pop + 0.3, 'flareOutF', 0.2],
        [NH.after + 0.3, 'raiseUp', 0.3], [NH.home - 0.1, 'ready', 0.2], [NH.finish - 0.5, 'idle', 0.3],
      ],
      fx: (V, a, t, due) => NightFx.act(V, a, t, due),
      land: (V, e) => NightFx.land(V, e),
    },
  };
})();
// her air poses go on the volley key's track (times from the key)
(function () {
  const m = MOVES.nightHunt, vb = m.blows.find(b => b.nhVolleyKey);
  const air = [[NH.up + 0.12, 'nhSpring', 0.05, 'out'], [NH.up + 0.22, 'nhTuck', 0.08], [NH.burst - 0.02, 'nhOpen', 0.08, 'out']];
  NH.vol.forEach((T, j) => air.push([T - 0.045, 'nhVF' + j, 0.03], [T, 'nhVL' + j, 0.02, 'in']));
  air.push([NH.down - 0.1, 'nhVH', 0.12], [NH.down + 0.25, 'nhTuck2', 0.15], [NH.land - 0.06, 'nhLand', 0.05, 'in'], [NH.land, 'nhLand0', 0.01], [NH.land + 0.16, 'ready', 0.12]);
  vb.keys = air.map(k => [+(k[0] - NH.volley).toFixed(3), ...k.slice(1)]);
})();
PAIR_MOVES['archer+healer'] = 'nightHunt';
// hers: the Hawk Dive's turns without its own jump (the scene's path lifts her), hanging upside down drawing and
// loosing, a little further over with each arrow; back to back after, turned away
if (typeof ARCH_POSES !== 'undefined') {
  const P = ARCH_POSES, z = o => castPose(Object.assign({}, o, { jy: 0 }));
  if (P.hdSpring) {
    P.nhSpring = z(P.hdSpring); P.nhTuck = z(P.hdTuck); P.nhOpen = z(P.hdOpen); P.nhTuck2 = z(P.hdTuck2);
    for (let j = 0; j < 12; j++) {
      P['nhVF' + j] = z(Object.assign({}, P.hdFull, { roll: -200 - j * 6 }));
      P['nhVL' + j] = z(Object.assign({}, P.hdLoose, { roll: -206 - j * 6 }));
    }
    P.nhVH = z(Object.assign({}, P.hdLooseH, { roll: -280 }));
    P.nhLand = z(P.hdLand); P.nhLand0 = z(P.hdLand0);
  }
  P.nhB2B = castPose(Object.assign({}, P.ready, { lean: -1, drop: 1 }));
}

// ---------------------------------------------------------------- what it looks like
// the night: what the dark leaves lit this frame (filled by nhDark, read by everything drawn over it)
const NightFx = {
  k: 0, pools: [], stuck: [],
  scene() { const S = typeof PairScene !== 'undefined' ? PairScene.S : null; return S && S.ported ? S : null; },
  at(u, T) { return (typeof PairScene !== 'undefined' && PairScene.posAt(u, T)) || { x: u.x, y: u.y, up: 0 }; },
  foes(V, S) { return (S ? S.foes : V.F.living('enemy')).filter(u => !u.down && !(typeof PairScene !== 'undefined' && PairScene.hides(u))); },
  foeOf(S, a, k) { return S && S.foes.length ? S.foes[((k % S.foes.length) + S.foes.length) % S.foes.length] : a.target; },
  hitOf(V, u) { const A = V.artOf(u), v = V.of(u); return { x: u.x - (A.hitX || 5), y: u.y - (A.hitY || 25) + ((v && v.lift) || 0) }; },
  // how lit a point is (0 dark .. 1 in the light)
  lit(x, y) {
    let f = 0;
    for (const p of this.pools) { const d = Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry); if (d < 1) f = Math.max(f, (1 - d) * 1.8 * (p.a || 1)); }
    return clamp(1 - this.k + this.k * f, 0, 1);
  },
  // where her bow is (the arrowhead), and her lantern
  bowOf(V, a) { const v = V.of(a.actor); return v ? V.bladeAt(v) : { x: a.actor.x + 10, y: a.actor.y - 24 }; },
  lampOf(V, a) { const v = V.of(a.partner); return v ? V.bladeAt(v) : { x: a.partner.x + 12, y: a.partner.y - 30 }; },
  act(V, a, t, due) {
    const T0 = a.t0, S = this.scene(), A = S ? PairScene.api(S) : null, hv = V.of(a.partner);
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi), blow = f => a.blows.find(b => b.def[f] != null && b.def[f] !== false);
    const [mx, my] = A ? A.mid() : [a.target.x, a.target.y];
    // ---- the pose: the lantern lifted, a ring of its light out round her
    if (due('nh-pose', T0 + NH.pose)) {
      const T = T0 + NH.pose; this.stuck = [];
      Sfx.play('rvGlint', T - t); Sfx.play('csLock', T - t + 0.1);
      Fx.kind('nhLampRing', { a, t0: T, life: 0.7, R: 70, seed: 3 });
      V.lights.push({ follow: hv, r: 90, col: [255, 200, 120], a: 0.3, t0: T, life: 0.8 });
    }
    // ---- dark: everything goes black but her light; her lamp's own glow over it all
    if (due('nh-dark', T0 + NH.dark)) {
      const T = T0 + NH.dark;
      Sfx.play('gust', T - t); Sfx.play('gWind', T - t);
      a.nhDark = Fx.kind('nhDark', { over: true, a, T0, t0: T, life: NH.finish - NH.dark + 0.5, aims: [], flash: [], seed: 5 });
      Fx.kind('nhLamp', { over: true, a, T0, t0: T, life: NH.finish - NH.dark + 0.5, seed: 6 });
      Fx.kind('nhGlow', { over: true, a, T0, t0: T, life: NH.finish - NH.dark, seed: 7 });
      Fx.kind('nhMist', { over: true, t0: T, life: NH.finish - NH.dark, T0, seed: 8 });
    }
    const D = a.nhDark;
    // ---- the hunt: the light swung onto the k-th (its beam reaching out to it)
    a.blows.forEach(b => {
      const d = b.def; if (d.nhSwing == null || !live(b) || !due('nh-sw' + b.i, b.L - 0.12)) return;
      const T = b.L - 0.12, u = this.foeOf(S, a, d.nhSwing);
      Sfx.play('windA', T - t);
      if (D) D.aims.push({ T, u });
    });
    // arrows out of the dark: the archer's, and the more after them; from wherever she is
    a.blows.forEach(b => {
      const d = b.def; if ((d.nhArrow == null && d.nhMove == null) || !live(b) || !due('nh-a' + b.i, b.L - 0.16)) return;
      const T = b.L - 0.16, k = d.nhArrow != null ? d.nhArrow : d.nhMove, u = this.foeOf(S, a, k), av = V.of(a.actor), o = this.at(a.actor, T);
      const x0 = o.x + (o.x > u.x ? -8 : 8), y0 = o.y - o.up - 20;
      Sfx.play('twang', T - t);
      Fx.kind('nhStreak', { over: true, x0, y0, u, t0: T, fly: 0.16, life: 0.4, seed: 20 + b.i });
      if (d.nhMove != null && D) {
        D.aims.push({ T: T - 0.14, u });
        // her loose lights her up for a moment where she is
        D.flash.push({ T, x: x0, y: y0 + 6, rx: d.nhMove === 2 ? 46 : 26, ry: d.nhMove === 2 ? 40 : 24, life: d.nhMove === 2 ? 0.45 : 0.16 });
        Fx.kind('nhMuzzle', { over: true, x: x0, y: y0, t0: T, life: 0.25, dir: o.x > u.x ? -1 : 1, seed: 30 + b.i });
      }
    });
    // ---- up: the light out of the lantern, straight up; bursting into noon
    const up = blow('nhUp');
    if (live(up) && due('nh-up', up.L - 0.02)) {
      const T = up.L - 0.02;
      Sfx.play('rvGlint', T - t); Sfx.play('windC', T - t + 0.05); Sfx.play('ultBoom', T0 + NH.burst - t); Sfx.play('csLock', T0 + NH.burst - t + 0.02);
      Fx.kind('nhOrb', { over: true, a, T0, t0: T, life: NH.catch - NH.up + 0.1, hx: mx, hy: 46, seed: 40 });
      if (D) D.aims.push({ T, u: null });
      Fx.kind('nhDay', { over: true, a, T0, t0: T0 + NH.burst - 0.02, life: NH.day1 - NH.burst + 0.5, hx: mx, hy: 46, seed: 41 });
      V.lights.push({ x: mx, y: 46, r: 400, col: [255, 244, 210], a: 0.35, t0: T0 + NH.burst, life: NH.day1 - NH.burst + 0.3 });
      HeroFx.flashes.push({ t0: T0 + NH.burst, life: 0.06, col: '#fffbe8', a: 0.14 });
      V.shake = { t0: T0 + NH.burst, amp: 3 };
    }
    // ---- daylight: a dozen arrows from her, upside down over them
    a.blows.forEach(b => {
      const d = b.def; if (d.nhVol == null || !live(b) || !due('nh-v' + b.i, b.L - 0.08)) return;
      const T = b.L - 0.08, u = this.foeOf(S, a, d.nhVol), o = this.at(a.actor, T);
      Sfx.play(d.nhVol % 2 ? 'windA' : 'windB', T - t);
      Fx.kind('nhStreak', { over: true, x0: o.x + 2, y0: o.y - o.up - 26, u, t0: T, fly: 0.08, life: 0.3, day: true, seed: 50 + b.i });
      if (d.nhVol === 0) Fx.kind('nhRing', { over: true, x: o.x, y: o.y - o.up - 24, t0: T, life: 0.4, R: 40, col: NH_GREEN, seed: 59 });
    });
    // ---- the marks: the light coming back down into the lantern (the orb does it); her catch, every arrow flaring
    const ck = blow('nhCatch');
    if (live(ck) && due('nh-catch', ck.L - 0.02)) {
      const T = ck.L - 0.02;
      Sfx.play('csLock', T - t); Sfx.play('rvGlint', T - t + 0.05); Sfx.play('lance', T - t + 0.08);
      Fx.kind('nhLampRing', { over: true, a, t0: T, life: 0.55, R: 90, seed: 61 });
      a.nhFlareT = T + 0.08;
      V.shake = { t0: T, amp: 3 };
    }
    // the archer landing behind her: a ring of green kicked up off the floor
    const ld = blow('nhLand');
    if (live(ld) && due('nh-land', ld.L - 0.02)) {
      const T = ld.L - 0.02, o = this.at(a.actor, T + 0.03);
      Sfx.play('step', T - t); Sfx.play('windA', T - t - 0.1);
      Fx.kind('nhRing', { over: true, x: o.x, y: o.y, ry: 0.3, t0: T, life: 0.45, R: 30, col: NH_GREEN, seed: 63 });
      if (D) D.flash.push({ T: T - 0.02, x: o.x, y: o.y - 16, rx: 30, ry: 30, life: 0.35 });
    }
    // ---- together: the lantern held out, its light thrown wide at them
    const hd = blow('nhHold');
    if (live(hd) && due('nh-hold', hd.L - 0.02)) {
      const T = hd.L - 0.02;
      Sfx.play('rvGlint', T - t); Sfx.play('gust', T - t + 0.05);
      if (D) D.cone = { T, end: T0 + NH.pop + 0.4 };
      Fx.kind('nhBeam', { over: true, a, t0: T, life: NH.pop - NH.hold + 0.4, seed: 70 });
    }
    // the shot through it: green to her lantern, burning amber out of it, through all of them
    const sh = blow('nhShoot');
    if (live(sh) && due('nh-shoot', sh.L - 0.05)) {
      const T = sh.L - 0.05, bw = this.bowOf(V, a), lp = this.lampOf(V, a), es = this.foes(V, S);
      Sfx.play('windC', T - t); Sfx.play('ignite', T - t + 0.06); Sfx.play('ultBoom', T - t + 0.1);
      Fx.kind('nhStreak', { over: true, x0: bw.x, y0: bw.y, x1: lp.x, y1: lp.y, t0: T, fly: 0.05, life: 0.12, day: true, seed: 71 });
      const ty = es.length ? es.reduce((s, u) => s + this.hitOf(V, u).y, 0) / es.length : lp.y;
      Fx.kind('nhBurn', { over: true, x0: lp.x, y0: lp.y, x1: AW + 60, y1: ty - 4, t0: T + 0.05, go: 0.3, life: 0.75, seed: 72 });
      V.lights.push({ x: lp.x, y: lp.y, r: 120, col: [255, 170, 80], a: 0.4, t0: T + 0.05, life: 0.4 });
      if (D) D.flash.push({ T: T + 0.05, x: (lp.x + AW) / 2, y: ty, rx: 260, ry: 40, life: 0.5 });
      V.shake = { t0: T + 0.08, amp: 5 };
    }
    // every arrow in them bursting (nhGlow does it); the light coming back to the forest
    const pp = blow('nhPop');
    if (live(pp) && due('nh-pop', pp.L - 0.02)) {
      const T = pp.L - 0.02;
      Sfx.play('crack', T - t); Sfx.play('ultBoom', T - t + 0.02); Sfx.play('lance', T - t + 0.05);
      a.nhPopT = T;
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#fff2c8', a: 0.12 });
      V.shake = { t0: T, amp: 7 };
      if (D) D.out = T0 + NH.light;
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, c = this.hitOf(V, u), D = a.nhDark;
    if (d.pairRune != null) {
      const hv = V.of(a.partner), at = { x: hv.x + 2, y: hv.y + (hv.lift || 0) - 52 };
      Fx.kind('rune', { over: true, x: at.x, y: at.y, key: b.input, g, t0: T, life: 0.5, tones: NH_AMBER, seed: b.i });
      return;
    }
    if (d.beat && b.input === 'press') {
      const av = V.of(a.actor), o = this.at(a.actor, T);
      Fx.kind('rune', { over: true, x: o.x, y: o.y - o.up - 52, key: b.input, g, t0: T, life: 0.5, tones: NH_GREEN, seed: b.i });
      return;
    }
    if (b.input === 'press' && (d.nhArrow != null || d.nhMove != null || d.nhShoot)) {
      const o = this.at(a.actor, T);
      Fx.kind('rune', { over: true, x: o.x, y: o.y - o.up - 52, key: b.input, g, t0: T, life: 0.5, tones: NH_GREEN, seed: b.i });
    }
    if (!hit) return;
    // the light's sear on the one it lands on
    if (d.nhSear != null) { Fx.kind('nhSear', { over: true, u, t0: T, life: 0.35, seed: 90 + b.i }); return; }
    // an arrow in: a star of green and amber, splinters, and it stays in them
    if (d.nhArrow != null || d.nhMove != null || d.nhVol != null) {
      const ang = d.nhVol != null ? 70 + (hash2(b.i, 1, 3) - 0.5) * 50 : (a.actor.x > u.x ? 180 : 0) + (hash2(b.i, 2, 3) - 0.5) * 30;
      const ox = c.x - u.x + (hash2(b.i, 3, 3) - 0.5) * 16, oy = c.y - u.y + (hash2(b.i, 4, 3) - 0.5) * 18;
      this.stuck.push({ u, ox, oy, ang, t: T });
      Fx.kind('nhHit', { over: true, x: u.x + ox, y: u.y + oy + ((V.of(u) && V.of(u).lift) || 0), ang, t0: T, life: 0.3, day: d.nhVol != null, seed: 100 + b.i });
      if (D) D.flash.push({ T, x: c.x, y: c.y, rx: 34, ry: 34, life: 0.18 });
      if (d.nhVol == null || d.nhVol % 3 === 0) V.shake = { t0: T, amp: 2 };
      return;
    }
    if (d.nhShoot) { Fx.kind('nhHit', { over: true, x: c.x, y: c.y, ang: 0, t0: T, life: 0.35, burn: true, seed: 140 + u.id }); return; }
  },
};

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // ---- (v0.72.0) Night Hunt's own
  // the dark over everything: black, with what her light reaches cut out of it in soft steps (the lantern's pool and
  // the floor under it, the beam she swings onto one of them, the flash of each arrow, her held-out light), the wound's
  // red let through the branches; warm in what it lights. Gone at noon; slowly gone at the end.
  nhDark(q, e, u, dt, t) {
    const T = e.t0 + dt, V = View, a = e.a, hv = V.of(a.partner);
    let k = smooth(clamp(dt / 0.35, 0, 1));
    const day = smooth(clamp((T - (e.T0 + NH.burst)) / 0.08, 0, 1)) * (1 - smooth(clamp((T - (e.T0 + NH.day1)) / 0.4, 0, 1)));
    k *= 1 - day;
    if (e.out) k *= 1 - smooth(clamp((T - e.out) / 1.4, 0, 1));
    NightFx.k = k;
    const pools = NightFx.pools = [];
    if (hv) {
      const lp = V.bladeAt(hv), fl = 1 + 0.04 * Math.sin(t * 13) * Math.sin(t * 7.3);
      pools.push({ x: lp.x, y: lp.y + 6, rx: 54 * fl, ry: 50 * fl, a: 1, warm: 1 });
      pools.push({ x: lp.x, y: hv.y + 1, rx: 64 * fl, ry: 16, a: 0.9, warm: 1 });
    }
    // the beam onto the one she aims at: eased from the last to the next
    const aims = e.aims.filter(m => m.T <= T);
    if (aims.length && hv) {
      const cur = aims[aims.length - 1], prv = aims.length > 1 ? aims[aims.length - 2] : null, sw = smooth(clamp((T - cur.T) / 0.16, 0, 1));
      const posOf = m => { if (!m || !m.u) return null; const c = NightFx.hitOf(V, m.u), A = V.artOf(m.u); return { x: c.x, y: c.y, rx: Math.min(60, (A.w || 40) * 0.6 + 16), ry: Math.min(64, (A.tall || 40) * 0.6 + 16), G: m.u.y }; };
      const P1 = posOf(cur), P0 = posOf(prv);
      let P = P1 && P0 ? { x: lerp(P0.x, P1.x, sw), y: lerp(P0.y, P1.y, sw), rx: lerp(P0.rx, P1.rx, sw), ry: lerp(P0.ry, P1.ry, sw), G: lerp(P0.G, P1.G, sw), a: 1 } : P1 ? Object.assign({ a: sw }, P1) : P0 ? Object.assign({ a: 1 - sw }, P0) : null;
      if (P && P.a > 0.02) {
        pools.push({ x: P.x, y: P.y, rx: P.rx, ry: P.ry, a: P.a, warm: 1 });
        pools.push({ x: P.x, y: P.G + 1, rx: P.rx * 1.1, ry: 14, a: P.a * 0.8, warm: 1 });
        e.beam = { x0: V.bladeAt(hv).x, y0: V.bladeAt(hv).y, x1: P.x, y1: P.y, w: P.ry * 0.7, a: P.a };
      } else e.beam = null;
    } else e.beam = null;
    for (const f of e.flash) if (T >= f.T && T < f.T + f.life) pools.push({ x: f.x, y: f.y, rx: f.rx, ry: f.ry, a: 1 - (T - f.T) / f.life, warm: 0.4 });
    if (e.cone && T >= e.cone.T && T < e.cone.end && hv) {
      const lp = V.bladeAt(hv), g = smooth(clamp((T - e.cone.T) / 0.15, 0, 1));
      e.beam = { x0: lp.x, y0: lp.y, x1: lp.x + 300 * g, y1: hv.y - 30, w: 70 * g, a: 1 };
      pools.push({ x: lp.x + 200 * g, y: hv.y - 24, rx: 170 * g + 1, ry: 60 * g + 1, a: 0.9, warm: 1 });
    }
    if (k <= 0.01) return;
    // the dark, in an art-sized canvas of its own, cut away where the light is
    const PAD = 80, W = AW + PAD * 2, H = AH + PAD * 2;
    if (!NightFx.cv || NightFx.cv.width !== W) { NightFx.cv = document.createElement('canvas'); NightFx.cv.width = W; NightFx.cv.height = H; }
    const c = NightFx.cv.getContext('2d');
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    c.fillStyle = '#04030a'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'destination-out';
    const ell = (x, y, rx, ry, al) => { c.globalAlpha = clamp(al, 0, 1); c.beginPath(); c.ellipse(Math.round(x + PAD), Math.round(y + PAD), Math.max(1, rx), Math.max(1, ry), 0, 0, TAU); c.fill(); };
    const steps = (p, n, al) => { for (let s = 0; s < n; s++) { const f = 1 - s / n * 0.62; ell(p.x, p.y, p.rx * f, p.ry * f, al * p.a); } };
    c.fillStyle = '#000';
    for (const p of pools) steps(p, 5, 0.32);
    // the beam: a wedge of her light out to them, faint
    if (e.beam && e.beam.a > 0.02) {
      const B = e.beam, ang = Math.atan2(B.y1 - B.y0, B.x1 - B.x0), nx = -Math.sin(ang), ny = Math.cos(ang);
      for (let s = 0; s < 3; s++) {
        const w = B.w * (1 - s * 0.3); c.globalAlpha = 0.16 * B.a; c.beginPath();
        c.moveTo(B.x0 + PAD, B.y0 + PAD); c.lineTo(B.x1 + nx * w + PAD, B.y1 + ny * w + PAD); c.lineTo(B.x1 - nx * w + PAD, B.y1 - ny * w + PAD); c.closePath(); c.fill();
      }
    }
    // the wound's red, through the branches
    ell(NW.wound[0], NW.wound[1], 120, 80, 0.22); ell(NW.wound[0], NW.wound[1], 70, 46, 0.25); ell(NW.wound[0], NW.wound[1], 34, 26, 0.3);
    q.save(); q.imageSmoothingEnabled = false; q.globalAlpha = 0.95 * k; q.drawImage(NightFx.cv, -PAD, -PAD); q.restore();
    // warm in the light: the lantern's amber over what it lights, in steps
    q.save(); q.globalCompositeOperation = 'lighter';
    for (const p of pools) {
      if (!p.warm) continue;
      for (let s = 0; s < 3; s++) { const f = 1 - s * 0.3; q.globalAlpha = 0.05 * p.a * p.warm * k; q.fillStyle = s === 2 ? '#ffd890' : '#c87830'; q.beginPath(); q.ellipse(Math.round(p.x), Math.round(p.y), p.rx * f, p.ry * f, 0, 0, TAU); q.fill(); }
    }
    q.restore();
  },
  // her lantern's own light over the dark: a soft halo in steps, flickering, a few motes of light turning round it
  nhLamp(q, e, u, dt, t) {
    const hv = View.of(e.a.partner); if (!hv) return;
    const lp = View.bladeAt(hv), k = Math.max(0.35, NightFx.k), fl = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 6.1);
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 4; s++) { q.globalAlpha = 0.07 * fl * k; q.fillStyle = s > 2 ? '#fff4d0' : '#f0a830'; q.beginPath(); q.arc(Math.round(lp.x), Math.round(lp.y), 4 + s * s * 2.2, 0, TAU); q.fill(); }
    q.restore();
    q.fillStyle = '#ffffff'; q.fillRect(Math.round(lp.x), Math.round(lp.y), 1, 1);
    for (let i = 0; i < 6; i++) { const an = t * 1.6 + i * TAU / 6, r = 9 + 3 * Math.sin(t * 2 + i); q.globalAlpha = 0.6 * k; q.fillStyle = i % 2 ? '#ffe9a8' : '#f0a830'; q.fillRect(Math.round(lp.x + Math.cos(an) * r), Math.round(lp.y + Math.sin(an) * r * 0.6), 1, 1); }
    q.globalAlpha = 1;
  },
  // a ring of her light thrown out from the lantern
  nhLampRing(q, e, u) {
    const hv = View.of(e.a.partner); if (!hv) return;
    const lp = View.bladeAt(hv), R = e.R * easeOut(u);
    for (let i = 0; i < 90; i++) { if (hash2(i, 1, e.seed) < u * 0.9) continue; const an = i / 90 * TAU; q.fillStyle = i % 3 ? '#ffe9a8' : '#ffffff'; q.fillRect(Math.round(lp.x + Math.cos(an) * R), Math.round(lp.y + Math.sin(an) * R * 0.55), 1, 1); }
    for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + 0.2, r0 = R * 0.4, r1 = R * 0.85; for (let r = r0; r < r1; r += 1.5) { q.globalAlpha = (1 - u) * 0.7; q.fillStyle = '#f0a830'; q.fillRect(Math.round(lp.x + Math.cos(an) * r), Math.round(lp.y + Math.sin(an) * r * 0.55), 1, 1); } }
    q.globalAlpha = 1;
  },
  // mist on the forest floor, lit where the light is (and glowing as the light comes back at the end)
  nhMist(q, e, u, dt, t) {
    const T = e.t0 + dt, glow = smooth(clamp((T - (e.T0 + NH.light)) / 1.2, 0, 1));
    for (let i = 0; i < 70; i++) {
      const x = ((hash2(i, 1, e.seed) * (AW + 80) + t * (6 + 6 * hash2(i, 2, e.seed))) % (AW + 80)) - 40, y = 262 + hash2(i, 3, e.seed) * 70, w = 14 + 22 * hash2(i, 4, e.seed);
      const l = Math.max(NightFx.lit(x, y), glow * 0.8);
      if (l < 0.05) continue;
      q.globalAlpha = (0.18 + 0.2 * glow) * l; q.fillStyle = glow > 0.3 ? '#ffe2b0' : '#c8d0e8';
      q.fillRect(Math.round(x - w / 2), Math.round(y), Math.round(w), 1); q.fillRect(Math.round(x - w / 3), Math.round(y - 1), Math.round(w * 0.66), 1);
    }
    q.globalAlpha = 1;
  },
  // an arrow out of the dark: lit only where it crosses the light (a faint green streak elsewhere); at noon, all of it.
  // Flies to the one it's for (u), or to x1, y1
  nhStreak(q, e, u, dt, t) {
    const k = clamp(dt / e.fly, 0, 1); if (k >= 1 && dt > e.fly + 0.12) return;
    let x1 = e.x1, y1 = e.y1;
    if (e.u) { const c = NightFx.hitOf(View, e.u); x1 = c.x; y1 = c.y; }
    const kk = Math.min(1, k), hx = lerp(e.x0, x1, kk), hy = lerp(e.y0, y1, kk) - Math.sin(kk * Math.PI) * (e.day ? 0 : 6), dx = x1 - e.x0, dy = y1 - e.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    // the trail: where it has been, green, lit where the light is
    const tr = Math.min(70, kk * L), fade = k >= 1 ? 1 - (dt - e.fly) / 0.12 : 1;
    for (let s = 0; s < tr; s++) {
      const x = hx - ux * s, y = hy - uy * s, l = e.day ? 1 : NightFx.lit(x, y);
      q.globalAlpha = fade * (0.25 + 0.75 * l) * (1 - s / tr); q.fillStyle = l > 0.5 && s < 8 ? NH_GREEN[4] : s % 2 ? NH_GREEN[3] : NH_GREEN[2];
      q.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    q.globalAlpha = 1;
    if (k >= 1) return;
    // the arrow itself, where it is lit
    const l = e.day ? 1 : NightFx.lit(hx, hy);
    if (l < 0.15) return;
    q.globalAlpha = l;
    for (let s = 0; s < 11; s++) { q.fillStyle = s < 2 ? '#ffffff' : s > 8 ? NH_GREEN[3] : '#c8a070'; q.fillRect(Math.round(hx - ux * s), Math.round(hy - uy * s), 1, 1); }
    q.fillStyle = NH_GREEN[3]; q.fillRect(Math.round(hx - ux * 10 - uy * 2), Math.round(hy - uy * 10 + ux * 2), 1, 1); q.fillRect(Math.round(hx - ux * 10 + uy * 2), Math.round(hy - uy * 10 - ux * 2), 1, 1);
    q.globalAlpha = 1;
  },
  // her loose in the dark: a flare of green off the bow, a half ring thrown forward
  nhMuzzle(q, e, u) {
    const R = 4 + 14 * easeOut(u);
    for (let i = 0; i < 24; i++) { if (hash2(i, 1, e.seed) < u) continue; const an = (i / 24 - 0.5) * Math.PI; q.fillStyle = i % 3 ? NH_GREEN[3] : '#ffffff'; q.fillRect(Math.round(e.x + Math.cos(an) * R * e.dir), Math.round(e.y + Math.sin(an) * R), 1, 1); }
    const r = Math.round(5 * (1 - u)); q.fillStyle = '#ffffff'; for (let j = -r; j <= r; j++) { q.fillRect(Math.round(e.x + j), Math.round(e.y), 1, 1); q.fillRect(Math.round(e.x), Math.round(e.y + j), 1, 1); }
  },
  // her light's sear on the one it lands on: a ring of amber closing on it, a flash of white across it
  nhSear(q, e, u) {
    const v = View.of(e.u); if (!v) return;
    const c = NightFx.hitOf(View, e.u), A = View.artOf(e.u), R = (Math.min(50, (A.w || 40) * 0.6) + 8) * (1 - easeOut(u) * 0.7);
    for (let i = 0; i < 60; i++) { const an = i / 60 * TAU + u * 2; q.globalAlpha = 1 - u; q.fillStyle = i % 4 ? '#f0a830' : '#ffe9a8'; q.fillRect(Math.round(c.x + Math.cos(an) * R), Math.round(c.y + Math.sin(an) * R * 0.9), 1, 1); }
    if (u < 0.3) { const w = Math.round(20 * (1 - u / 0.3)); q.globalAlpha = 0.8; q.fillStyle = '#fff4d0'; q.fillRect(Math.round(c.x - w), Math.round(c.y), w * 2 + 1, 1); }
    q.globalAlpha = 1;
  },
  // an arrow going in: a star of green needles with an amber heart, splinters flung back the way it came
  nhHit(q, e, u) {
    const r = (e.burn ? 20 : 12) * (1 - easeIn(u)), C = e.burn ? NH_AMBER : NH_GREEN, an = e.ang * D2R;
    for (let j = -Math.round(r); j <= Math.round(r); j++) {
      const f = 1 - Math.abs(j) / Math.max(1, r); q.fillStyle = f > 0.6 ? '#ffffff' : f > 0.3 ? C[3] : C[2];
      q.fillRect(Math.round(e.x + j), Math.round(e.y), 1, 1); q.fillRect(Math.round(e.x), Math.round(e.y + j), 1, 1);
    }
    q.fillStyle = '#ffe9a8'; q.fillRect(Math.round(e.x) - 1, Math.round(e.y) - 1, 3, 3);
    for (let i = 0; i < 7; i++) {
      const a2 = an + Math.PI + (hash2(i, 1, e.seed) - 0.5) * 1.6, d = 4 + u * (18 + 14 * hash2(i, 2, e.seed));
      q.globalAlpha = 1 - u; q.fillStyle = i % 2 ? '#c8a070' : C[3];
      q.fillRect(Math.round(e.x + Math.cos(a2) * d), Math.round(e.y + Math.sin(a2) * d + u * u * 20), 2, 1);
    }
    q.globalAlpha = 1;
  },
  // a ring thrown out (col: tones)
  nhRing(q, e, u) {
    const R = e.R * easeOut(u), ry = e.ry || 0.8;
    for (let i = 0; i < 70; i++) { if (hash2(i, 1, e.seed) < u * 0.9) continue; const an = i / 70 * TAU; q.fillStyle = i % 3 ? e.col[3] : '#ffffff'; q.fillRect(Math.round(e.x + Math.cos(an) * R), Math.round(e.y + Math.sin(an) * R * ry), 1, 1); }
  },
  // her light: out of the lantern and straight up, hanging high over them as noon (a sun of its own, rays turning off
  // it), then back down into the lantern
  nhOrb(q, e, u, dt, t) {
    const hv = View.of(e.a.partner); if (!hv) return;
    const T = e.t0 + dt, lp = View.bladeAt(hv), r1 = e.T0 + NH.burst, d0 = e.T0 + NH.down, d1 = e.T0 + NH.catch;
    let x, y, big;
    if (T < r1) { const k = easeOut(clamp((T - e.t0) / (r1 - e.t0), 0, 1)); x = lerp(lp.x, e.hx, k * k); y = lerp(lp.y, e.hy, k); big = 0; }
    else if (T < d0) { x = e.hx; y = e.hy + Math.sin(T * 2) * 1.5; big = 1 - smooth(clamp((T - d0 + 0.3) / 0.3, 0, 1)); }
    else { const k = smooth(clamp((T - d0) / (d1 - d0), 0, 1)); x = lerp(e.hx, lp.x, k); y = lerp(e.hy, lp.y, k) - Math.sin(k * Math.PI) * 20; big = 0; }
    if (T > d1) return;
    // the trail as it rises or falls
    if (!big) for (let s = 1; s < 14; s++) { q.globalAlpha = 0.6 * (1 - s / 14); q.fillStyle = s < 4 ? '#ffffff' : '#f0a830'; q.fillRect(Math.round(x), Math.round(y + (T < r1 ? s * 2 : -s * 2)), 1, 1); }
    q.globalAlpha = 1;
    q.save(); q.globalCompositeOperation = 'lighter';
    const R = 6 + big * 24;
    for (let s = 0; s < 5; s++) { q.globalAlpha = 0.12 + big * 0.06; q.fillStyle = s > 3 ? '#ffffff' : s > 1 ? '#ffe9a8' : '#f0a830'; q.beginPath(); q.arc(Math.round(x), Math.round(y), R * (1 + (4 - s) * 0.5), 0, TAU); q.fill(); }
    q.restore();
    q.fillStyle = '#ffffff'; q.beginPath(); q.arc(Math.round(x), Math.round(y), 2 + big * 4, 0, TAU); q.fill();
    // its rays, long at noon
    const n = 12, L = 10 + big * 60;
    for (let i = 0; i < n; i++) {
      const an = i / n * TAU + t * 0.6, Li = L * (i % 2 ? 0.6 : 1);
      for (let r = R * 0.6; r < Li; r++) { q.globalAlpha = (1 - r / Li) * 0.9; q.fillStyle = r < Li * 0.3 ? '#ffffff' : '#ffe9a8'; q.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // noon: the whole field washed warm white, light falling straight down from her sun in long shafts, motes hanging in
  // it (everything slowed)
  nhDay(q, e, u, dt, t) {
    const T = e.t0 + dt, k = smooth(clamp(dt / 0.08, 0, 1)) * (1 - smooth(clamp((T - (e.T0 + NH.day1)) / 0.4, 0, 1)));
    if (k <= 0) return;
    q.save(); q.globalCompositeOperation = 'lighter';
    q.globalAlpha = 0.16 * k; q.fillStyle = '#fff0c8'; q.fillRect(-LPAD - 40, -LPAD - 40, AW + LPAD * 2 + 80, AH + LPAD * 2 + 80);
    if (dt < 0.25) { q.globalAlpha = 0.5 * (1 - dt / 0.25); q.fillStyle = '#ffffff'; q.fillRect(-LPAD - 40, -LPAD - 40, AW + LPAD * 2 + 80, AH + LPAD * 2 + 80); }
    // shafts straight down, swaying a little
    for (let i = 0; i < 9; i++) {
      const x = e.hx + (i - 4) * 46 + Math.sin(t * 0.7 + i) * 4, w = 10 + 14 * hash2(i, 1, e.seed);
      for (let s = 0; s < 3; s++) { q.globalAlpha = 0.04 * k; q.fillStyle = '#fff4d0'; q.beginPath(); q.moveTo(e.hx + (x - e.hx) * 0.15, e.hy); q.lineTo(x - w * (1 - s * 0.3), AH + 20); q.lineTo(x + w * (1 - s * 0.3), AH + 20); q.closePath(); q.fill(); }
    }
    q.restore();
    for (let i = 0; i < 50; i++) { const x = hash2(i, 2, e.seed) * AW, y = 60 + hash2(i, 3, e.seed) * 250 + Math.sin(t + i) * 2; if (Math.sin(t * 3 + i * 1.7) < 0.2) continue; q.globalAlpha = 0.8 * k; q.fillStyle = i % 3 ? '#fff4d0' : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    q.globalAlpha = 1;
  },
  // every arrow left in them: unseen in the dark until the light falls back; then each glows amber where it is stuck
  // (shaft, glowing head, a soft halo); they flare at her catch, and burst into light at the end
  nhGlow(q, e, u, dt, t) {
    const T = e.t0 + dt, a = e.a, gl = smooth(clamp((T - (e.T0 + NH.day1 + 0.2)) / 0.3, 0, 1)), fl = a.nhFlareT && T >= a.nhFlareT ? clamp(1 - (T - a.nhFlareT) / 0.5, 0, 1) : 0, pop = a.nhPopT && T >= a.nhPopT ? T - a.nhPopT : -1;
    for (const [i, s] of NightFx.stuck.entries()) {
      const v = View.of(s.u); if (!v || s.u.down && pop < 0) continue;
      const x = s.u.x + s.ox, y = s.u.y + s.oy + (v.lift || 0), an = s.ang * D2R, cs = Math.cos(an), sn = Math.sin(an);
      if (pop >= 0) {
        const d = pop - (i % 6) * 0.02; if (d < 0 || d > 0.45) continue;
        const k = d / 0.45, r = 4 + 18 * easeOut(k);
        for (let m = 0; m < 16; m++) { const a2 = m / 16 * TAU + i; q.globalAlpha = 1 - k; q.fillStyle = m % 2 ? '#ffe9a8' : '#ffffff'; q.fillRect(Math.round(x + Math.cos(a2) * r), Math.round(y + Math.sin(a2) * r), 1, 1); }
        const rr = Math.round(8 * (1 - k)); q.fillStyle = '#ffffff'; for (let j = -rr; j <= rr; j++) { q.fillRect(Math.round(x + j), Math.round(y), 1, 1); q.fillRect(Math.round(x), Math.round(y + j), 1, 1); }
        q.globalAlpha = 1; continue;
      }
      const lit = Math.max(gl, NightFx.lit(x, y) > 0.6 ? 1 : 0); if (lit <= 0.05) continue;
      // the shaft, out of them back the way it came, and its fletching
      for (let j = 0; j < 9; j++) { q.globalAlpha = lit; q.fillStyle = j > 6 ? (gl ? '#ffe9a8' : NH_GREEN[3]) : '#7a5030'; q.fillRect(Math.round(x - cs * j), Math.round(y - sn * j), 1, 1); }
      if (gl > 0) {
        const p = 0.7 + 0.3 * Math.sin(t * 6 + i * 1.3) + fl * 0.6;
        q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = Math.min(0.14, 0.08 * gl * p); q.fillStyle = '#f0a830'; q.beginPath(); q.arc(Math.round(x), Math.round(y), 4 + fl * 4, 0, TAU); q.fill(); q.restore();
        q.globalAlpha = gl; q.fillStyle = '#ffe9a8'; q.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); q.fillRect(Math.round(x), Math.round(y) - 1, 1, 3);
        if (fl > 0) { const r = Math.round(4 + 10 * fl); q.fillStyle = '#ffffff'; for (let j = -r; j <= r; j++) { q.fillRect(Math.round(x + j), Math.round(y), 1, 1); q.fillRect(Math.round(x), Math.round(y + j), 1, 1); } }
      }
      q.globalAlpha = 1;
    }
  },
  // her light held out at them: a wide beam of amber out of the lantern, dust turning in it
  nhBeam(q, e, u, dt, t) {
    const hv = View.of(e.a.partner); if (!hv) return;
    const lp = View.bladeAt(hv), g = smooth(clamp(dt / 0.15, 0, 1)) * (u > 0.8 ? (1 - u) / 0.2 : 1);
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { const w = (30 + s * 22) * g; q.globalAlpha = 0.06 * g; q.fillStyle = s ? '#f0a830' : '#fff0c0'; q.beginPath(); q.moveTo(lp.x, lp.y); q.lineTo(lp.x + 320, hv.y - 30 - w); q.lineTo(lp.x + 320, hv.y - 30 + w); q.closePath(); q.fill(); }
    q.restore();
    for (let i = 0; i < 30; i++) { const f = hash2(i, 1, e.seed), x = lp.x + 20 + f * 280 + Math.sin(t + i) * 3, sp = (hash2(i, 2, e.seed) - 0.5) * 2, y = lerp(lp.y, hv.y - 30, f) + sp * (6 + f * 50) * g; if (Math.sin(t * 4 + i) < 0) continue; q.globalAlpha = 0.7 * g; q.fillStyle = '#ffe9a8'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    q.globalAlpha = 1;
  },
  // the shot out of her light: a burning arrow, one body of amber fire round a white-hot head, its flame streaming
  // back off it in a tapering tongue, wispy at its end, through all of them and off the field
  nhBurn(q, e, u, dt, t) {
    const k = clamp(dt / e.go, 0, 1), dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const hx = e.x0 + dx * easeIn(k) * 0.15 + dx * k * 0.85, hy = e.y0 + dy * k, fade = clamp((dt - e.go) / (e.life - e.go), 0, 1);
    // the light it leaves along its line, fading
    for (let s = 0; s < Math.hypot(hx - e.x0, hy - e.y0); s += 1) { if (hash2(Math.round(s), 1, e.seed) < fade) continue; q.globalAlpha = 0.5 * (1 - fade); q.fillStyle = '#f0a830'; q.fillRect(Math.round(e.x0 + ux * s), Math.round(e.y0 + uy * s), 1, 1); }
    q.globalAlpha = 1;
    if (k >= 1) return;
    const FL = 46, R = 7;
    for (let s = -R; s < FL; s++) {
      const along = Math.max(0, s) / FL, wob = (flbNoise(s * 0.12 - t * 14, 0, e.seed) - 0.5) * 3 * along, w = s < 0 ? Math.sqrt(Math.max(0, R * R - s * s)) * 0.9 : R * Math.pow(1 - along, 0.8) * (0.85 + 0.3 * flbNoise(s * 0.2 - t * 18, 1, e.seed));
      for (let m = -Math.ceil(w); m <= Math.ceil(w); m++) {
        const ad = Math.abs(m) / Math.max(0.5, w); if (ad > 1) continue;
        const heat = (1 - ad) * (1 - along * 0.9);
        const col = heat > 0.75 ? '#ffffff' : heat > 0.55 ? '#fff0b0' : heat > 0.35 ? '#ffc860' : heat > 0.18 ? '#f08a28' : '#b04818';
        if (along > 0.7 && ad > 0.6 && hash2(s, m, Math.floor(t * 30)) < 0.5) continue;          // wispy at its end
        q.fillStyle = col; q.fillRect(Math.round(hx - ux * s + nx * (m + wob)), Math.round(hy - uy * s + ny * (m + wob)), 1, 1);
      }
    }
    // the arrowhead in it
    for (let s = 0; s < 5; s++) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(hx + ux * (2 + s * 0.6)), Math.round(hy + uy * (2 + s * 0.6)), 1, 1); }
  },
});

// ================================================================ The Nightwood (archer + healer: Night Hunt)
// An old forest at night under the wound. One idea: everything is trunks and dark, and the light is the wound's red,
// coming down through a gap in the branches and catching one edge of every trunk. Black trunks near, grey-blue ones
// far back in the mist; branches meet overhead; the floor is moss and roots and fallen leaves, a path down the middle
// where they stand, mist lying along it.
const NW = { wound: [474, 50], ground: 214 };
function nwSky(x, y) {
  let c = mixRGB([6, 6, 16], [30, 14, 30], clamp(y / 210, 0, 1));
  const d = Math.hypot((x - NW.wound[0]) / 1.3, y - NW.wound[1]);
  if (d < 150) c = mixRGB(c, [120, 30, 44], 0.5 * Math.pow(1 - d / 150, 2));
  if (hash2(x, y, 1901) > 0.998 && y < 120) c = [200, 180, 200];
  return c;
}
// a tree: [x, width at its foot, how far back (0 near .. 1 far), lean]
const NW_TREES = [
  [12, 30, 0, -0.02], [612, 34, 0, 0.03],
  [62, 16, 0.35, 0.01], [150, 9, 0.7, 0], [196, 6, 0.9, 0.02], [345, 14, 0.45, -0.02], [394, 7, 0.85, 0], [452, 10, 0.65, 0.01], [532, 8, 0.8, -0.01], [578, 15, 0.4, 0.02], [276, 5, 1, 0], [100, 5, 0.95, 0],
];
FIELDS.nightwood = {
  name: 'The Nightwood', sun: { x: NW.wound[0], y: NW.wound[1] }, sunCol: [255, 110, 120], amb: [0.6, 0.52, 0.66], lanterns: [],
  lights: [
    { x: NW.wound[0], y: NW.wound[1] + 20, r: 260, col: [255, 90, 100], a: 0.1 },
    { x: 320, y: 300, r: 260, ry: 0.3, col: [150, 160, 210], a: 0.05 },
  ],
  pools: [], feet: [],
  paint(S) {
    const c = fieldCanvas(), G = NW.ground;
    for (let y = -c.M; y < G; y++) for (let x = -c.M; x < AW + c.M; x++) pf2Px(c, x, y, nwSky(x, y), 5);
    fieldWound(c, NW.wound[0], NW.wound[1], 0.9, '#5a1424');
    // the far wood: rows of thin grey trunks going back into the mist
    for (let i = 0; i < 46; i++) {
      const tx = hash2(i, 1, 1921) * (AW + 40) - 20, far = 0.75 + 0.25 * hash2(i, 2, 1921), w = 2 + Math.round((1 - far) * 10 * hash2(i, 3, 1921) + 1), foot = G + 2 + (1 - far) * 20;
      const col = mixRGB([30, 28, 48], [54, 50, 78], (far - 0.75) * 4);
      for (let y = -c.M; y < foot; y++) for (let x = Math.round(tx - w / 2); x <= Math.round(tx + w / 2); x++) {
        let cc = col; if (x === Math.round(tx + w / 2)) cc = mixRGB(cc, [110, 40, 60], 0.4);
        cc = mixRGB(cc, [62, 58, 86], 0.5 * clamp((y - (G - 70)) / 70, 0, 1));
        pf2Px(c, x, y, cc, 3);
      }
    }
    // mist lying among them, soft
    for (let y = G - 50; y < G + 10; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const k = Math.pow(Math.max(0, 1 - Math.abs(y - (G - 16)) / 34), 1.5) * (0.55 + 0.45 * flbNoise(x * 0.015, y * 0.05, 1922));
      if (k > 0.05) { const cc = mixRGB(nwSky(x, y), [72, 70, 100], k * 0.8); pf2Px(c, x, y, cc, 4); }
    }
    // the floor: leaf litter and moss, darker to the sides; a worn path down the middle where they stand; pebbles
    for (let y = G; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const dep = (y - G) / (AH - G), big = flbNoise(x * 0.012, y * 0.04, 1903), fine = hash2(x >> 1, y, 1904), path = Math.max(0, 1 - Math.abs(y - 288) / 30) * (0.8 + 0.2 * flbNoise(x * 0.03, 0, 1909));
      let col = mixRGB([44, 50, 46], [18, 22, 24], Math.pow(dep, 0.5));
      col = mixRGB(col, big > 0.55 ? [30, 48, 34] : [58, 42, 36], 0.35);          // moss here, old leaves there
      col = mixRGB(col, [70, 66, 62], 0.5 * path);
      if (fine < 0.08) col = mixRGB(col, [120, 70, 44], 0.35);          // a leaf
      else if (fine < 0.12) col = mixRGB(col, [16, 14, 18], 0.5);
      if (path > 0.3 && hash2(x, y, 1910) < 0.006) col = [96, 92, 96];
      const rd = Math.hypot((x - NW.wound[0]) / 3, y - 200); if (rd < 140) col = mixRGB(col, [120, 40, 50], 0.14 * (1 - rd / 140));
      if (y - G < 1.5) col = [60, 58, 80];
      pf2Px(c, x, y, col, 6);
    }
    // the trees, far ones first: grooved bark, their right edges lit red by the wound, moss at their feet, roots
    const order = NW_TREES.map((T, i) => i).sort((a, b) => NW_TREES[b][2] - NW_TREES[a][2]);
    for (const i of order) {
      const [tx, w, far, lean] = NW_TREES[i], foot = G + 4 + (1 - far) * 70, top = -c.M, base = mixRGB([22, 20, 30], [52, 52, 76], far), lit = mixRGB([170, 50, 64], [100, 64, 96], far);
      for (let y = top; y < foot; y++) {
        const cx = tx + lean * (foot - y), flare = y > foot - 14 ? (y - foot + 14) / 14 * 0.9 : 0, half = w / 2 * (1 + flare);
        for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
          const f = (x - (cx - half)) / (2 * half), groove = flbNoise((x - cx) * 0.45 + i * 7, y * 0.015, 1905 + i), knot = hash2(Math.floor((x - cx) / 3), Math.floor(y / 11), 1906 + i) < 0.02;
          let col = mixRGB(base, [6, 6, 12], 0.35 + 0.35 * f * 0.5);
          if (groove > 0.62) col = mixRGB(col, [4, 4, 8], 0.55);
          else if (groove < 0.3) col = mixRGB(col, mixRGB(base, [90, 86, 110], 0.4), 0.35);
          if (knot) col = mixRGB(col, [2, 2, 4], 0.7);
          if (f > 0.78) col = mixRGB(col, lit, (f - 0.78) / 0.22 * 0.85 * (groove > 0.62 ? 0.5 : 1));
          if (f < 0.12) col = mixRGB(col, [2, 2, 6], 0.6);
          if (y > foot - 10 && flbNoise(x * 0.3, y * 0.3, 1912) > 0.5) col = mixRGB(col, [40, 70, 44], 0.5);          // moss
          if (far > 0.6) col = mixRGB(col, [62, 58, 86], 0.35 * clamp((y - (G - 60)) / 60, 0, 1));
          pf2Px(c, x, y, col, 3);
        }
      }
      if (far < 0.7) for (const s of [-1, 1]) for (let r = 0; r < 2; r++) {
        const L = w * (0.8 + 0.4 * hash2(i, s + r * 3, 1913));
        for (let j = 0; j < L; j++) { const x = tx + s * (w / 2 + j), y = foot - 3 + j * (0.2 + r * 0.25) + Math.sin(j * 0.4) * 0.8; pf2Px(c, x, y, mixRGB(base, [4, 4, 8], 0.3), 3); pf2Px(c, x, y - 1, j < L * 0.6 && s > 0 ? mixRGB(base, lit, 0.4) : base, 3); }
      }
      // pale mushrooms at its foot, faintly glowing
      if (far < 0.7) for (let m = 0; m < 3; m++) { const mx = Math.round(tx + (hash2(i, m, 1914) - 0.5) * w * 1.6), my = Math.round(foot + 1 + hash2(m, i, 1914) * 3); pf2Px(c, mx, my, [150, 200, 210], 2); pf2Px(c, mx - 1, my - 1, [190, 240, 240], 2); pf2Px(c, mx, my - 1, [220, 255, 250], 2); pf2Px(c, mx + 1, my - 1, [160, 220, 225], 2); }
    }
    // ferns along the front and round the trees' feet
    for (let i = 0; i < 40; i++) {
      const fx = Math.round(hash2(i, 1, 1915) * (AW + 20) - 10), fy = Math.round(i < 26 ? AH - 4 - hash2(i, 2, 1915) * 30 : G + 10 + hash2(i, 2, 1915) * 30);
      if (fy > 262 && fy < 312 && fx > 150 && fx < 620) continue;          // not where they stand
      for (let f = 0; f < 5; f++) {
        const an = -Math.PI / 2 + (f - 2) * 0.45, L = 8 + 6 * hash2(i, f, 1916);
        for (let s = 0; s < L; s++) { const k = s / L, x = fx + Math.cos(an) * s + (f - 2) * k * k * 3, y = fy + Math.sin(an) * s + k * k * 4; pf2Px(c, x, y, k > 0.8 ? [40, 60, 40] : [22, 36, 26], 3); if (s % 2 && k < 0.9) { pf2Px(c, x - 1, y + 1, [26, 44, 30], 3); pf2Px(c, x + 1, y + 1, [30, 50, 34], 3); } }
      }
    }
    // branches overhead: from the trunks, reaching across, leaves in clumps; gaps let the wound through
    const branch = (x0, y0, x1, y1, w, col) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let s = 0; s <= n; s++) { const k = s / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * -6, ww = Math.max(1, w * (1 - k * 0.7)); for (let m = -ww; m <= ww; m++) pf2Px(c, x, y + m, m < -ww + 1 ? mixRGB(col, [140, 44, 58], 0.4) : col, 3); } };
    branch(20, 172, 118, 170, 3, [12, 12, 20]);          // her branch on the left (she stands on it)
    branch(345, 141, 296, 139, 2.5, [26, 26, 40]);          // and the one in the middle
    branch(345, 141, 380, 128, 2, [26, 26, 40]);
    for (const [x0, y0, x1, y1, w] of [[12, 40, 160, 10, 4], [12, 90, 120, 70, 3], [612, 30, 470, 6, 4], [612, 80, 520, 60, 3], [62, 60, 200, 30, 2], [578, 110, 500, 90, 2]]) branch(x0, y0, x1, y1, w, [8, 8, 14]);
    for (let i = 0; i < 300; i++) {
      const x = hash2(i, 1, 1907) * (AW + 40) - 20, y = hash2(i, 2, 1907) * 70 - 10, r = 3 + hash2(i, 3, 1907) * 7;
      if (Math.hypot(x - NW.wound[0], (y - NW.wound[1]) * 1.4) < 44) continue;          // the gap
      for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy < r * r && hash2(x + xx, y + yy, 1908) < 0.75) pf2Px(c, x + xx, y + yy, yy > r * 0.4 && Math.abs(x - NW.wound[0]) < 160 ? [60, 18, 28] : [6, 6, 12], 2);
    }
    S.bg = c.done(); S.front = pf2Empty(c);
  },
};
FIELD_ANIM.nightwood = {
  back(q, t) {
    // fireflies among the far trees
    for (let i = 0; i < 18; i++) {
      const x = hash2(i, 1, 1911) * AW + Math.sin(t * 0.5 + i) * 20, y = 170 + hash2(i, 2, 1911) * 60 + Math.sin(t * 0.8 + i * 2) * 8, on = Math.sin(t * 1.5 + i * 2.1);
      if (on < 0.3) continue; q.globalAlpha = on; q.fillStyle = i % 3 ? '#c8f080' : '#ffe9a8'; q.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    q.globalAlpha = 1;
  },
  front(q, t) {
    faSlide(q, faBand('nwMist', 1100, 10, '#9aa0c0', 0.25, 51), 270, 8, t, 0.3);
    faSlide(q, faBand('nwMist2', 1000, 8, '#6a6a90', 0.3, 53), 300, -6, t, 0.3);
    // (the night's dark, and what shows through it: js/fx.js Fx.drawOver)
    if (typeof Fx !== 'undefined' && Fx.drawOver) Fx.drawOver(q);
  },
  glow(g, t) {
    faBlob(g, NW.wound[0], NW.wound[1], 90, [255, 90, 100], 0.12 + 0.03 * Math.sin(t * 0.9));
  },
};
