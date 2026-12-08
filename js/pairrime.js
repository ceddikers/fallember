'use strict';
// RIME SPIRAL (v0.71.1), the mage and the duelist: their pair move (plan 28, third draft), led from her side. It plays
// as a scene on the Frozen Sea at night (painted here), through js/pairscene.js, with effects of its own here.
// The WOW moment: she raises a spiral ramp of ice that winds up round them as tall as the screen, her wind holding
// them up in the middle; he skates up it lap after lap, a violet streak, cutting all of them on every lap, and leaps
// off the top; she shatters the whole spiral under him.
//
//   the pose       she slams her book open, frost bursting out across the ice; he drops low on his skates.
//   freeze         three of her keys: a wave of frost along the ice to one of them, its feet frozen in, spikes round it.
//   open up        five of his keys: he skates in and cuts through a frozen one and out the far side, a Mark each.
//   the ramp       her key: both hands up; the spiral bursts up out of the ice round them, and her wind lifts them in.
//   up the spiral  four of his keys, one a lap: round and up at full speed, a ring of cuts through all of them each time.
//   the jump       off the top, straight up, spinning. Black flash.
//   shatter        her key: the book slammed shut; the spiral breaks into shards that hang in the air.
//   down through   five of his keys: a blink from shard to shard, down through one of them each time.
//   the heart      (v0.71.2, the user: "the explosion keyframe is a bit whatever ... with the mage actually doing
//                  something") her key: a pillar of ice bursts up under her and lifts her over the field, book high;
//                  every shard in the air swirls in over them and fuses into one great crystal. His key: he blinks
//                  onto its top. Her key: she pulls it down, him riding it; it smashes into the ice between them,
//                  spires of ice erupt out in a ring and close round each of them, every Mark goes off.
//   shut           her key: up on her pillar she snaps the book shut, and every spire, every tomb and her pillar
//                  shatter at once. Black flash. Frozen, all of them. She floats down to the ice.

const RS = {
  pose: 4.1, frz: [4.65, 5.3, 5.95], open: [6.75, 7.25, 7.75, 8.25, 8.75], ramp: 9.75, rise: 0.4,
  run: 10.3, lap: 0.86, laps: 4, top: 13.74, jump: 13.8, apex: 14.2, shat: 14.55,
  down: [14.95, 15.4, 15.85, 16.3, 16.75],
  call: 17.15, fuse: 17.78, ride: 17.85, drop: 18.1, impact: 18.32, burst: 18.95, land: 19.5, after: 19.6, home: 20.3, finish: 21.7,
};
const RS_HEART = { up: 150, w: 17, h: 44 };          // the great crystal: how high its middle hangs over the ice, its half width and half height
const RS_PILLAR = 96;          // how high her pillar lifts her
// where the crystal's middle is (art y), from the fuse to the impact: hanging over them, then pulled down into the ice
function rsHeartY(P, q) {
  const hang = P.G - RS_HEART.up + Math.round(Math.sin(q * 3) * 2);
  if (q < RS.drop) return hang;
  return lerp(hang, P.G - RS_HEART.h * 0.55, easeIn(clamp((q - RS.drop) / (RS.impact - RS.drop), 0, 1)));
}
RS.lapKey = Array.from({ length: RS.laps }, (_, n) => +(RS.run + RS.lap * (0.75 + n)).toFixed(3));          // each time he passes the front
const RS_FROST = ['#08222c', '#14606e', '#3cb8c0', '#a8f4ee', '#ffffff'];
const RS_DUEL = ['#1c0a4c', '#44209c', '#7a48e4', '#b88eff', '#ffffff'];
const RS_FSPARK = [RS_FROST[4], RS_FROST[3], RS_FROST[2]], RS_VSPARK = [RS_DUEL[4], RS_DUEL[3], RS_DUEL[2]];
const RS_ICE = { top: [236, 252, 255], lit: [168, 226, 240], mid: [90, 160, 196], deep: [36, 70, 112], dark: [16, 30, 58] };
const RS_LAPH = 52;          // how far the ramp climbs each lap (art pixels)
// the spiral round them: its middle, its width across, how deep it looks; s counts laps from its foot (left side)
function rsSpiral(A) {
  const [mx, my] = A.mid(), xs = [0, 1, 2].map(k => A.foe(k)[0]), w = Math.max(...xs) - Math.min(...xs);
  return { cx: (Math.max(...xs) + Math.min(...xs)) / 2, G: my + 2, R: Math.max(74, w / 2 + 46), ry: 16 };
}
// a point on it: art x, the floor y it stands over (nearer when in front), how high, which side
function rsAt(P, s) {
  const th = Math.PI + s * TAU, sn = Math.sin(th);
  return { x: P.cx + P.R * Math.cos(th), y: P.G + Math.round(8 * sn), up: s * RS_LAPH - P.ry * sn + 8 * sn, front: sn > 0, dir: -Math.sin(th) < 0 ? -1 : 1, sy: P.G - s * RS_LAPH + P.ry * sn };
}
// how high her wind holds the i-th of them: up as the ramp rises, a slow bob, slammed down with the crystal
const rsFoeUp = (q, i) => {
  if (q < RS.ramp + 0.05 || q > RS.impact + 0.3) return 0;
  const H = 44 + (i % 2) * 14, k = smooth(clamp((q - RS.ramp - 0.05) / RS.rise, 0, 1)), d = 1 - easeIn(clamp((q - RS.impact + 0.05) / 0.07, 0, 1));
  return (H + Math.sin(q * 2.4 + i * 1.7) * 3) * k * d;
};
// where the shards he blinks to hang: down the spiral's path, one beside each of them
const RS_DOWN_S = [3.45, 2.8, 2.15, 1.5, 0.85];

MOVES.rimeSpiral = (function () {
  const B = [];
  // her three keys: frost to the k-th of them
  RS.frz.forEach((at, k) => B.push({ at, input: 'press', hop: k, wt: 3, mag: 0.7, el: 'frost', wind: -0.15, sfx: 'lance', rsFrz: k,
    keys: [[-0.2, 'boltDraw', 0.08], [0, 'release', 0.03, 'in'], [0.14, 'releaseF', 0.08, 'out'], [0.4, 'ready', 0.15]] }));
  // his five: a key over him, his cut through the k-th just after
  RS.open.forEach((at, k) => {
    const i = B.length;
    B.push({ at, input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'rune', pairRune: k, rsOpenKey: k, keys: [] });
    B.push({ at: at + 0.04, input: 'auto', partner: true, from: i, hop: k, wt: 3, str: 0.55, mark: 1, rsOpen: k, keys: [] });
  });
  // the ramp: both her hands up
  B.push({ at: RS.ramp, input: 'press', beat: true, wt: 0, wind: -0.35, sfx: 'lance', rsRamp: true,
    keys: [[-0.35, 'gather', 0.12], [0, 'wishCall', 0.04, 'in'], [0.3, 'wishHold', 0.3], [RS.shat - RS.ramp - 0.25, 'stormUp', 0.12, 'out']] });
  // his laps: a key each as he comes past the front, his cut through all of them
  RS.lapKey.forEach((at, n) => {
    const i = B.length;
    B.push({ at, input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'rune', pairRune: 5 + n, rsLapKey: n, keys: [] });
    B.push({ at: at + 0.04, input: 'auto', partner: true, from: i, hop: 0, all: true, wt: 3, str: 0.45, mark: 1, rsLap: n, keys: [] });
  });
  // the shatter: the book slammed shut
  B.push({ at: RS.shat, input: 'press', hop: 0, all: true, wt: 3, mag: 0.6, el: 'frost', wind: -0.2, sfx: 'lance', rsShat: true,
    keys: [[0, 'stormDown', 0.04, 'in'], [0.18, 'stormDownF', 0.1, 'out'], [0.6, 'ready', 0.2]] });
  // down through: a key, a blink to a shard and a cut through the k-th
  RS.down.forEach((at, k) => {
    const i = B.length;
    B.push({ at, input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'rune', pairRune: 9 + k, rsDownKey: k, keys: [] });
    B.push({ at: at + 0.06, input: 'auto', partner: true, from: i, hop: k, wt: 3, str: 0.6, mark: 1, rsDown: k, keys: [] });
  });
  // the heart: her key, up on her pillar with the book high, the shards fusing over them
  B.push({ at: RS.call, input: 'press', beat: true, wt: 0, wind: -0.25, sfx: 'lance', rsCall: true,
    keys: [[-0.25, 'gather', 0.08], [0, 'wishCall', 0.04, 'in'], [0.3, 'wishHold', 0.25], [RS.drop - RS.call - 0.28, 'wishPull', 0.14]] });
  // his key: onto its top
  const k2 = B.length;
  B.push({ at: RS.ride, input: 'press', beat: true, wt: 0, wind: -0.15, sfx: 'rune', pairRune: 14, rsRideKey: true, keys: [] });
  // her key: both arms down, and the crystal with them; it smashes in, he drives his rapier down through its top,
  // the spires erupt and every Mark goes off
  const k3 = B.length;
  B.push({ at: RS.drop, input: 'press', beat: true, wt: 0, wind: -0.2, sfx: 'lance', rsDrop: true,
    keys: [[0, 'wishDown', 0.04, 'in'], [0.16, 'wishDownF', 0.1, 'out'], [RS.burst - RS.drop - 0.35, 'stormUp', 0.16]] });
  B.push({ at: RS.impact, input: 'auto', partner: true, from: k2, hop: 0, all: true, wt: 10, str: 1.2, reap: 1, rsImpact: true, keys: [] });
  B.push({ at: RS.impact + 0.06, input: 'auto', from: k3, hop: 0, all: true, wt: 6, mag: 1.1, el: 'frost', rsSpire: true, keys: [] });
  // shut: the book snapped shut; everything of ice shatters
  B.push({ at: RS.burst, input: 'press', hop: 0, all: true, wt: 12, mag: 1.8, el: 'frost', wind: -0.3, sfx: 'lance', inflict: { id: 'frozen', n: 1 }, rsBurst: true,
    keys: [[0, 'rsShut', 0.03, 'in'], [0.18, 'rsShutF', 0.1, 'out'], [0.3, 'hop', 0.15], [RS.land - RS.burst - 0.04, 'braced', 0.05, 'in'], [RS.land - RS.burst + 0.2, 'settle', 0.2]] });
  return {
    name: 'Rime Spiral', who: 'mage', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: 'spell', charged: true, el: 'frost', hops: true,
    hint: 'With the duelist. Your keys freeze them; his keys cut; your ramp; his laps; your shatter; his blinks; then both of you.',
    note: "Once a fight. Takes the duelist's turn too. Both must be in the front three.",
    qte: { groups: Array.from({ length: 23 }, (_, i) => [i]) },
    lead: [[0.14, 'gather', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [RS.pose - 0.25, 'stormUp', 0.14, 'out'], [RS.pose, 'stormDown', 0.04, 'in'], [RS.pose + 0.2, 'stormDownF', 0.1, 'out'], [RS.pose + 0.9, 'ready', 0.3]],
    blows: B,
    tail: [[RS.home - RS.burst + 0.4, 'idle', 0.3]], end: 0.9,
    pair: { who: 'duelist', area: 'frozensea', beatLand: true, portAt: 1.05, bannerOut: 1.0, finish: RS.finish,
      place: { actor: [188, 282], partner: [252, 292] },
      lines: [[2.5, 'mage', 'Ready?', 0.8], [3.3, 'duelist', 'Build it.', 0.7]],
      title: [RS.pose + 0.05, [['RIME', 'mage'], ['SPIRAL', 'duelist']], 1.0],
      foeUp: rsFoeUp,
      slow: [[RS.ramp - 0.02, 0.3, 0.45], [RS.apex - 0.08, 0.22, 0.25], [RS.call + 0.08, RS.fuse - RS.call - 0.06, 0.45], [RS.impact - 0.02, 0.16, 0.3], [RS.burst - 0.02, 0.22, 0.28]],
      cutins: [[RS.ramp - 0.5, 'mage', 0.5, { y: 236, side: -1 }], [RS.jump - 0.25, 'duelist', 0.5, { y: 46, side: 1 }]],
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [RS.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
        [RS.frz[0] - 0.3, 'wide', 1.35, 0.2, 0.02],
        [RS.open[0] - 0.2, 'foes', 1.6, 0.2, 0.03],
        [RS.open[3] - 0.2, 'foes', 1.8, 0.15, 0.04],
        [RS.ramp - 0.4, 'actor', 2.2, 0.2, 0.04],          // her hands going up
        [RS.ramp + 0.06, 'foes', 1.0, 0.45, 0.01, { dy: -90 }],          // out to see the whole spiral against the sky
        [RS.lapKey[1], 'foes', 1.08, 0.8, 0.02, { dy: -100 }],
        [RS.lapKey[3] - 0.1, 'foes', 1.15, 0.4, 0.02, { dy: -130 }],
        [RS.jump - 0.05, 'partnerUp', 1.9, 0.2, 0.04],
        [RS.shat - 0.05, 'foes', 1.05, 0.15, 0.02, { dy: -100 }],
        [RS.down[0] - 0.15, 'foes', 1.3, 0.3, 0.03, { dy: -60 }],
        [RS.down[3], 'foes', 1.5, 0.3, 0.03, { dy: -40 }],
        [RS.call - 0.12, 'actor', 2.1, 0.15, 0.02],          // her pillar bursting up under her
        [RS.call + 0.3, 'wide', 1.02, 0.35, 0.01, { dx: 30, dy: -95 }],          // her up on it, the crystal forming over them
        [RS.ride - 0.04, 'partnerUp', 2.0, 0.1, 0.03],          // him onto its top
        [RS.drop - 0.03, 'foes', 1.12, 0.12, 0.02, { dy: -70 }],          // down it comes
        [RS.impact + 0.02, 'foes', 1.3, 0.06, 0.02, { dy: -20 }],
        [RS.burst - 0.32, 'actor', 2.3, 0.2, 0.03],          // her, up on the pillar, the book snapped shut
        [RS.burst + 0.03, 'wide', 1.04, 0.07, 0.02, { dx: 20, dy: -40 }],
        [RS.land - 0.1, 'actor', 1.9, 0.4, 0.02],
        [RS.after + 0.2, 'pair', 2.2, 0.5, 0.03],
      ],
      frames: [
        [RS.frz[0], 'speed', 0.25, { at: 'actor', col: '#d8faff', a: 0.3 }],
        [RS.open[0], 'speed', 0.25, { at: 'foes', col: '#eadcff', a: 0.35 }],
        [RS.ramp, 'speed', 0.45, { at: 'foes', col: '#d8faff', a: 0.45 }],
        [RS.lapKey[3], 'speed', 0.35, { at: 'foes', col: '#eadcff', a: 0.4 }],
        [RS.apex, 'impact', 0.06, { at: 'partner' }], [RS.apex + 0.06, 'speed', 0.4, { at: 'partner', col: '#eadcff' }],
        [RS.shat, 'speed', 0.4, { at: 'foes', col: '#d8faff', a: 0.4 }],
        [RS.call, 'speed', 0.35, { at: 'actor', col: '#d8faff', a: 0.4 }],
        [RS.impact, 'speed', 0.5, { at: 'foes', col: '#eadcff', a: 0.5 }],
        [RS.burst, 'impact', 0.07, { at: 'foes' }], [RS.burst + 0.07, 'speed', 0.6, { at: 'foes', col: '#d8faff' }],
      ],
      path(A) {
        const H = A.home.partner, M = A.home.actor, P = rsSpiral(A), dv = [[0, H[0], H[1], 'cut', 0, false]];
        let x = H[0], y = H[1], up = 0;
        // open up: skating in, through the k-th and out the far side, the sides taking turns
        RS.open.forEach((T, k) => {
          const [fx, fy] = A.foe(k), s = k % 2 ? -1 : 1;
          dv.push([T - 0.24, x, y, k ? 'cut' : 'cut', 0, s < 0], [T - 0.2, fx - s * 50, fy + 3, k ? 'cut' : 'io', 0, s < 0], [T + 0.04, fx - s * 4, fy + 3, 'lin', 0, s < 0], [T + 0.24, fx + s * 34, fy + 3, 'out', 0, s < 0]);
          x = fx + s * 34; y = fy + 3;
        });
        // to the foot of the ramp, and up it: round and round, a key point every 0.04 s
        const f0 = rsAt(P, 0);
        dv.push([RS.run - 0.3, x, y, 'cut', 0, false], [RS.run - 0.26, f0.x - 40, P.G + 4, 'cut', 0, false], [RS.run, f0.x, f0.y, 'lin', 0, false]);
        for (let q = RS.run + 0.04; q <= RS.top + 0.001; q += 0.04) { const p = rsAt(P, (q - RS.run) / RS.lap); dv.push([q, p.x, p.y, 'lin', p.up, p.dir < 0]); }
        // off the top: straight up, spinning, and hanging over it as it shatters
        const pt = rsAt(P, RS.laps);
        dv.push([RS.jump, pt.x, pt.y, 'lin', pt.up, false], [RS.apex, pt.x + 20, P.G, 'out', pt.up + 64, false], [RS.shat + 0.2, pt.x + 26, P.G, 'lin', pt.up + 58, false]);
        x = pt.x + 26; y = P.G; up = pt.up + 58;
        // down through: a blink to a shard beside each of them, a cut down through it and out
        RS.down.forEach((T, k) => {
          const sp = rsAt(P, RS_DOWN_S[k]), [fx, fy] = A.foe(k), fu = rsFoeUp(T + 0.06, k % A.n), s = sp.x < fx ? 1 : -1;
          dv.push([T - 0.1, x, y, 'cut', up, s < 0], [T - 0.07, sp.x, fy + 1, 'cut', sp.up, s < 0], [T + 0.06, fx, fy + 1, 'in', fu, s < 0], [T + 0.2, fx + s * 30, fy + 1, 'out', Math.max(0, fu - 16), s < 0]);
          x = fx + s * 30; y = fy + 1; up = Math.max(0, fu - 16);
        });
        // the heart: a blink onto the crystal's top, riding it down into the ice
        const cx = Math.round(P.cx), top = q => P.G - rsHeartY(P, q) + RS_HEART.h + 1;
        dv.push([RS.ride - 0.03, x, y, 'cut', up, false], [RS.ride, cx, P.G, 'cut', top(RS.ride), false]);
        for (let q = RS.ride + 0.1; q < RS.impact; q += 0.05) dv.push([q, cx, P.G, 'lin', top(q), false]);
        dv.push([RS.impact, cx, P.G, 'lin', top(RS.impact), false], [RS.impact + 0.07, cx, P.G + 1, 'in', 0, false]);
        dv.push([RS.home, cx, P.G + 1, 'cut', 0, true], [RS.home + 0.28, (cx + H[0]) / 2, (P.G + H[1]) / 2, 'out', 30, true], [RS.home + 0.55, H[0], H[1], 'in', 0, false]);
        // her: up on her pillar, and floating down when it shatters
        const mg = [[0, M[0], M[1], 'cut', 0, false], [RS.call - 0.02, M[0], M[1], 'cut', 0, false], [RS.call + 0.26, M[0], M[1], 'out', RS_PILLAR, false],
          [RS.burst, M[0], M[1], 'lin', RS_PILLAR + 4, false], [RS.burst + 0.3, M[0], M[1], 'out', RS_PILLAR + 12, false], [RS.land, M[0], M[1], 'in', 0, false]];
        return { actor: mg, partner: dv };
      },
      // his own track
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [RS.pose - 0.05, 'baG', 0.14, 'out'], [RS.pose + 0.9, 'glG', 0.3],
        ...RS.open.flatMap((T, k) => [[T - 0.2, 'gl', 0.06], [T - 0.07, k % 2 ? 'swG' : 'spMid', 0.04], [T + 0.02, k % 2 ? 'sw' : 'sp', 0.03, 'in'], [T + 0.14, k % 2 ? 'swF' : 'spF', 0.08, 'out'], [T + 0.32, 'glF', 0.1]]),
        [RS.run - 0.3, 'glG', 0.06],
        // the laps: low in the glide, leaning into the curve, a flat cut as he comes past the front
        ...RS.lapKey.flatMap((T, n) => [[T - 0.5, n % 2 ? 'gl' : 'glF', 0.1], [T - 0.08, 'spMid', 0.04], [T + 0.02, 'sp', 0.03, 'in'], [T + 0.14, 'spF', 0.06, 'out'], [T + 0.3, 'gl', 0.1]]),
        // the jump: a crouch at the top, then up turning
        [RS.jump - 0.06, 'axCr', 0.04], ...Array.from({ length: 10 }, (_, i) => [RS.jump + 0.04 + i * 0.07, i % 2 ? 'axB' : 'axA2', 0.03]), [RS.shat - 0.05, 'fxRise', 0.08, 'out'],
        // down through the shards
        ...RS.down.flatMap((T, k) => [[T - 0.07, 'fxG', 0.03], [T, 'fxDv', 0.03, 'in'], [T + 0.06, ['fxT', 'fxLo', 'fxTb', 'fxLoB', 'fxT'][k], 0.03, 'in'], [T + 0.2, 'fxRise', 0.06, 'out']]),
        // onto the crystal, crouched with the rapier reversed; riding it down; the rapier through its top into the ice
        [RS.ride - 0.03, 'fxG', 0.03], [RS.ride + 0.02, 'rsPerch', 0.06, 'out'], [RS.drop - 0.04, 'rsRide', 0.06], [RS.impact - 0.03, 'lp', 0.03, 'in'], [RS.impact + 0.12, 'kneel', 0.08, 'out'],
        [RS.burst + 0.1, 'kneel', 0.01], [RS.after + 0.1, 'settle', 0.2], [RS.after + 0.45, 'coupFlG', 0.12], [RS.after + 0.62, 'coupFl', 0.05, 'in'], [RS.home - 0.1, 'ready', 0.2], [RS.home + 0.7, 'idle', 0.26],
      ],
      fx: (V, a, t, due) => RimeFx.act(V, a, t, due),
      land: (V, e) => RimeFx.land(V, e),
    },
  };
})();
PAIR_MOVES['mage+duelist'] = 'rimeSpiral';
// (v0.71.2) her book snapped shut, thrust down and out at them, and held after
// his, on the crystal's top: crouched with the rapier raised point down (the plunge's wind-up without its leap), and
// lower as it falls
if (typeof ART !== 'undefined' && ART.duelist) {
  const DP = ART.duelist.poses;
  DP.rsPerch = Object.assign({}, DP.lpG, { air: 0, drop: 7, lean: 2, tip: 6, ff: 6, fb: -6 });
  DP.rsRide = Object.assign({}, DP.lpG, { air: 0, drop: 9, lean: 4, tip: 10, ff: 7, fb: -7, rHy: -30 });
}
if (typeof MAGE_POSES !== 'undefined') {
  MAGE_POSES.rsShut = mp({ bo: 0, glow: 1, br: 30, lean: 5, drop: 4 }, MAGE_POSES.stormDown);
  MAGE_POSES.rsShutF = mp({ bo: 0, glow: 0.6, br: 18, lean: 3, drop: 3 }, MAGE_POSES.stormDown);
}

// ---------------------------------------------------------------- what it looks like
const RimeFx = {
  scene() { const S = typeof PairScene !== 'undefined' ? PairScene.S : null; return S && S.ported ? S : null; },
  at(u, T) { return (typeof PairScene !== 'undefined' && PairScene.posAt(u, T)) || { x: u.x, y: u.y, up: 0 }; },
  foes(V, S) { return (S ? S.foes : V.F.living('enemy')).filter(u => !u.down && !(typeof PairScene !== 'undefined' && PairScene.hides(u))); },
  // where it is hit, lifted with it
  hitOf(V, u) { const A = V.artOf(u), v = V.of(u); return { x: u.x - (A.hitX || 5), y: u.y - (A.hitY || 25) + ((v && v.lift) || 0) }; },
  foeOf(S, a, k) { return S && S.foes.length ? S.foes[k % S.foes.length] : a.target; },
  act(V, a, t, due) {
    const T0 = a.t0, p = a.partner, mv = V.of(a.actor), dv = V.of(p), S = this.scene(), A = S ? PairScene.api(S) : null;
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi), blow = f => a.blows.find(b => b.def[f] != null && b.def[f] !== false);
    const mid = A ? A.mid() : [a.target.x, a.target.y], P = A ? rsSpiral(A) : { cx: a.target.x, G: a.target.y + 2, R: 74, ry: 16 };
    // ---- the pose: the book slammed open, frost out across the ice; his rapier back, a violet glint
    if (due('rs-pose', T0 + RS.pose)) {
      const T = T0 + RS.pose, c = V.bladeAt(mv);
      Sfx.play('lance', T - t); Sfx.play('rvGlint', T - t + 0.12);
      Fx.kind('rsFrost', { x0: a.actor.x + 8, x1: a.actor.x + 150, y: a.actor.y + 1, t0: T, life: 0.9, spikes: 0, seed: 11 });
      Fx.ring({ x: a.actor.x, y: a.actor.y + 1, t0: T + 0.02, r0: 8, r1: 90, life: 0.6, tones: RS_FSPARK });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.14, r0: 6, r1: 60, life: 0.5, tones: RS_VSPARK });
      Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: -1, n: 16, speed: 120, t0: T, tones: RS_FSPARK });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#e8fcff', a: 0.14 });
      V.shake = { t0: T, amp: 2 };
      Fx.kind('rsMarks', { t0: T, life: RS.impact + 0.3 - RS.pose });
    }
    // ---- freeze: frost along the ice to the k-th, its feet frozen in, spikes round it
    a.blows.forEach(b => {
      const d = b.def; if (d.rsFrz == null || !live(b) || !due('rs-f' + b.i, b.L - 0.02)) return;
      const T = b.L - 0.02, u = this.foeOf(S, a, d.rsFrz);
      Fx.kind('rsFrost', { x0: a.actor.x + 10, x1: u.x, y: u.y + 1, t0: T, life: 0.5, spikes: 1, seed: 20 + b.i });
      Fx.kind('rsCuff', { u, t0: T + 0.12, until: T0 + RS.ramp + 0.05, life: RS.ramp + 0.1 - (T - T0), seed: 30 + b.i });
    });
    // ---- open up: his trail on the ice behind him, from the first cut to the ramp
    if (due('rs-trail', T0 + RS.open[0] - 0.22)) Fx.kind('rsTrail', { floor: true, v: dv, t0: T0 + RS.open[0] - 0.22, life: RS.run - RS.open[0] + 0.6, seed: 41 });
    a.blows.forEach(b => {
      const d = b.def; if (d.rsOpenKey == null || !live(b) || !due('rs-o' + b.i, b.L - 0.2)) return;
      Sfx.play('windA', b.L - 0.2 - t);
    });
    // ---- the ramp: bursting up out of the ice round them, from the bottom; her wind round them in the middle
    const ramp = blow('rsRamp');
    if (live(ramp) && due('rs-ramp', ramp.L)) {
      const T = ramp.L;
      Sfx.play('lance', T - t); Sfx.play('rock', T - t + 0.05); Sfx.play('gust', T - t + 0.15);
      a.rsRampB = Fx.kind('rsRamp', { floor: true, P, t0: T, build: RS.rise, shat: T0 + RS.shat, life: RS.shat - RS.ramp + 0.05, back: true, seed: 50 });
      a.rsRampF = Fx.kind('rsRamp', { P, t0: T, build: RS.rise, shat: T0 + RS.shat, life: RS.shat - RS.ramp + 0.05, back: false, seed: 50 });
      Fx.kind('rsLift', { P, t0: T + 0.05, life: RS.impact - RS.ramp + 0.05, seed: 52 });
      Fx.ring({ x: P.cx, y: P.G, t0: T, r0: 10, r1: P.R + 40, life: 0.5, tones: RS_FSPARK });
      Fx.sparks({ x: P.cx, y: P.G - 4, dx: 0, dy: -1, n: 30, speed: 220, t0: T, tones: RS_FSPARK });
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#e8fcff', a: 0.16 });
      V.shake = { t0: T, amp: 4 };
      V.lights.push({ x: P.cx, y: P.G - 100, r: 200, col: [150, 230, 255], a: 0.35, t0: T, life: RS.shat - RS.ramp });
    }
    // ---- up the spiral: ice spray off his skates all the way, a violet streak behind him
    if (live(ramp) && due('rs-run', T0 + RS.run)) {
      Fx.kind('rsStreak', { v: dv, t0: T0 + RS.run, life: RS.top - RS.run + 0.05, seed: 60 });
      Sfx.play('windB', RS.run - t + T0);
    }
    for (let k = 0; k < 16; k++) {
      const T = T0 + RS.run + 0.1 + k * 0.215; if (T > T0 + RS.top) break;
      if (due('rs-sp' + k, T)) { const o = this.at(p, T); Fx.sparks({ x: o.x, y: o.y - o.up, dx: -1, dy: -0.5, n: 6, speed: 90, t0: T, tones: RS_FSPARK }); if (k % 3 === 0) Sfx.play('windA', T - t); }
    }
    // ---- the jump off the top: frost bursting off the end of the ramp
    if (live(ramp) && due('rs-jump', T0 + RS.jump)) {
      const T = T0 + RS.jump, o = this.at(p, T);
      Sfx.play('windC', T - t); Sfx.play('rvGlint', T0 + RS.apex - t);
      Fx.ring({ x: o.x, y: o.y - o.up, t0: T, r0: 4, r1: 40, ry: 0.5, life: 0.4, tones: RS_FSPARK });
      Fx.sparks({ x: o.x, y: o.y - o.up, dx: 0, dy: 1, n: 20, speed: 150, t0: T, tones: RS_FSPARK });
      Fx.kind('rsSpinRing', { v: dv, t0: T + 0.05, life: RS.shat - RS.jump + 0.1, seed: 62 });
    }
    // ---- the shatter: every bit of the spiral breaks into shards that hang there; turned to point at them; down
    const shat = blow('rsShat');
    if (live(shat) && due('rs-shat', shat.L - 0.02)) {
      const T = shat.L - 0.02, es = this.foes(V, S);
      Sfx.play('crack', T - t); Sfx.play('lance', T - t + 0.04); Sfx.play('ultBoom', T - t + 0.06);
      const tg = es.length ? es : [a.target];
      a.rsShards = Fx.kind('rsShards', { P, T0, t0: T, call: T0 + RS.call, fuse: T0 + RS.fuse, tg, life: RS.fuse - RS.shat + 0.1, seed: 70 });
      Fx.sparks({ x: P.cx, y: P.G - 100, dx: 0, dy: -1, n: 40, speed: 260, t0: T, tones: RS_FSPARK });
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#ffffff', a: 0.18 });
      V.shake = { t0: T, amp: 5 };
    }
    // ---- down through: a blink to the shard and the cut through
    a.blows.forEach(b => {
      const d = b.def; if (d.rsDown == null || !live(b) || !due('rs-d' + b.i, b.L - 0.14)) return;
      const T = b.L - 0.14, f = this.at(p, T - 0.02), to = this.at(p, T + 0.02);
      Sfx.play('brBlink', T - t);
      if (FX_KINDS.cfStreak) Fx.kind('cfStreak', { x0: f.x, y0: f.y - f.up - 20, x1: to.x, y1: to.y - to.up - 20, t0: T, life: 0.3, seed: 80 + b.i });
      Fx.ring({ x: to.x, y: to.y - to.up - 10, t0: T + 0.02, r0: 2, r1: 16, ry: 1, life: 0.22, tones: RS_FSPARK });
    });
    // ---- the heart: her pillar bursting up under her; the shards swirling in over them and fusing into one crystal
    const call = blow('rsCall');
    if (live(call) && due('rs-call', call.L - 0.02)) {
      const T = call.L - 0.02;
      Sfx.play('rock', T - t); Sfx.play('lance', T - t + 0.03); Sfx.play('gust', T - t + 0.1); Sfx.play('csLock', T0 + RS.fuse - t);
      Fx.kind('rsPillar', { v: mv, x: Math.round(a.actor.x), G: a.actor.y + 1, t0: T, burst: T0 + RS.burst, life: RS.burst - RS.call + 0.05, seed: 120 });
      Fx.kind('rsHeart', { P, T0, t0: T, fuse: T0 + RS.fuse, drop: T0 + RS.drop, life: RS.impact - RS.call + 0.01, seed: 130 });
      V.shake = { t0: T, amp: 3 };
      V.lights.push({ follow: mv, r: 60, col: [160, 230, 255], a: 0.16, t0: T, life: RS.burst - RS.call });
      V.lights.push({ x: P.cx, y: P.G - RS_HEART.up, r: 120, col: [150, 220, 255], a: 0.3, t0: T + 0.2, life: RS.impact - RS.call - 0.2, grow: true });
    }
    // his key: a blink up onto its top
    const ride = blow('rsRideKey');
    if (live(ride) && due('rs-ride', ride.L - 0.03)) {
      const T = ride.L - 0.03, f = this.at(p, T - 0.01), to = this.at(p, T + 0.04);
      Sfx.play('brBlink', T - t);
      Fx.kind('rsBlink', { x0: f.x, y0: f.y - f.up - 20, x1: to.x, y1: to.y - to.up - 20, t0: T, life: 0.35, seed: 140 });
    }
    const drop = blow('rsDrop');
    if (live(drop) && due('rs-drop', drop.L)) Sfx.play('windC', drop.L - t);
    // ---- it smashes in: a ridge of ice shoved out along the floor, a beam of light up out of the hole, spires erupting
    // in a ring out to them and a tomb of ice closing round each one
    const imp = blow('rsImpact');
    if (live(imp) && due('rs-imp', imp.L - 0.02)) {
      const T = imp.L - 0.02, es = this.foes(V, S);
      Sfx.play('crack', T - t); Sfx.play('ultBoom', T - t + 0.01); Sfx.play('rock', T - t + 0.04); Sfx.play('lance', T - t + 0.08);
      Fx.kind('rsQuake', { floor: true, x: P.cx, y: P.G, R: P.R + 90, t0: T, life: 0.9, seed: 150 });
      Fx.kind('rsBeam', { x: Math.round(P.cx), y: P.G, t0: T, life: 0.5 });
      Fx.kind('rsSpires', { floor: true, P, back: true, t0: T + 0.03, burst: T0 + RS.burst, life: RS.burst - RS.impact + 0.05, seed: 160 });
      Fx.kind('rsSpires', { P, back: false, t0: T + 0.03, burst: T0 + RS.burst, life: RS.burst - RS.impact + 0.05, seed: 160 });
      es.forEach((u, i) => { const dd = Math.abs(u.x - P.cx) / (P.R + 90); Fx.kind('rsTomb', { u, t0: T + 0.05 + dd * 0.25, burst: T0 + RS.burst, life: RS.burst - RS.impact + 0.05, seed: 170 + i }); });
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#ffffff', a: 0.14 });
      V.shake = { t0: T, amp: 8 };
      V.lights.push({ x: P.cx, y: P.G - 40, r: 200, col: [170, 220, 255], a: 0.3, t0: T, life: 0.5 });
    }
    // ---- shut: a snowflake of frost off her book as it snaps shut; every spire, tomb and her pillar breaks at once
    const bu = blow('rsBurst');
    if (live(bu) && due('rs-burst', bu.L - 0.02)) {
      const T = bu.L - 0.02, es = this.foes(V, S), src = [];
      Sfx.play('csLock', T - t); Sfx.play('crack', T - t + 0.02); Sfx.play('ultBoom', T - t + 0.03); Sfx.play('lance', T - t + 0.06);
      Fx.kind('rsSnap', { v: mv, t0: T, life: 0.7, seed: 180 });
      es.forEach(u => { const A = V.artOf(u); src.push({ x: u.x, y: u.y - (A.tall || 40) / 2, w: Math.min(60, (A.w || 40) * 0.8 + 16), h: (A.tall || 40) + 8, n: 60 }); });
      src.push({ x: P.cx, y: P.G - 24, w: (P.R + 60) * 2, h: 44, n: 110 });          // the spires
      src.push({ x: a.actor.x, y: a.actor.y - RS_PILLAR / 2, w: 18, h: RS_PILLAR, n: 50 });          // her pillar
      Fx.kind('rsShatter', { src, t0: T, life: 1.4, seed: 190 });
      Fx.kind('rsGlitter', { x: P.cx - 60, y: P.G, w: 520, t0: T + 0.3, life: 2.6, seed: 195 });
      HeroFx.flashes.push({ t0: T + 0.08, life: 0.05, col: '#ffffff', a: 0.12 });
      V.shake = { t0: T, amp: 7 };
      V.lights.push({ x: P.cx, y: P.G - 60, r: 220, col: [190, 240, 255], a: 0.3, t0: T + 0.06, life: 0.6 });
    }
    // ---- after: frost flicked off his blade
    if (due('rs-flick', T0 + RS.after + 0.62)) { const T = T0 + RS.after + 0.62, c = V.bladeAt(dv); Sfx.play('rvGlint', T - t); Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: 0.4, n: 12, speed: 120, t0: T, tones: RS_FSPARK }); }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, c = this.hitOf(V, u);
    if (d.pairRune != null) {
      // a key of his: its rune over him in his violet
      const pv = V.of(a.partner), at = { x: pv.x + 2, y: pv.y + (pv.lift || 0) - 50 };
      Fx.kind('rune', { x: at.x, y: at.y, key: b.input, g, t0: T, life: 0.5, tones: RS_DUEL, seed: b.i });
      if (hit) Fx.ring({ x: at.x, y: at.y, t0: T, r0: 2, r1: 14, ry: 1, life: 0.25, tones: RS_VSPARK });
      return;
    }
    if (d.beat) {
      // a key of hers with nothing landing (the ramp, the turn of the shards): its rune off her book in frost
      const at = V.bladeAt(V.of(a.actor));
      Fx.kind('rune', { x: at.x, y: at.y - 8, key: b.input, g, t0: T, life: 0.5, tones: RS_FROST, seed: b.i });
      if (hit) Fx.ring({ x: at.x, y: at.y - 8, t0: T, r0: 2, r1: 16, ry: 1, life: 0.25, tones: RS_FSPARK });
      return;
    }
    const miss = () => Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: 1, n: 4, speed: 50, t0: T, tones: ASH.slice(2) });
    if (d.rsFrz != null) {
      if (!hit) { miss(); return; }
      Fx.kind('rsSpikes', { x: u.x, y: u.y + 1, n: 5, h: 18, t0: T, life: 0.9, seed: 100 + b.i });
      Fx.sparks({ x: c.x, y: c.y + 10, dx: 0, dy: -1, n: 12, speed: 150, t0: T, tones: RS_FSPARK });
      Fx.ring({ x: u.x, y: u.y, t0: T, r0: 4, r1: 30, life: 0.3, tones: RS_FSPARK });
      return;
    }
    if (d.rsOpen != null || d.rsDown != null) {
      if (!hit) { miss(); return; }
      const k = d.rsOpen != null ? d.rsOpen : d.rsDown, down = d.rsDown != null;
      if (FX_KINDS.cfSlash) Fx.kind('cfSlash', { x: c.x, y: c.y, len: 50, ang: down ? [62, -58, 70, -64, 56][k] : [6, -12, 18, -4, 10][k], t0: T, life: 0.35, seed: 860 + b.i });
      Fx.sparks({ x: c.x, y: c.y, dx: k % 2 ? -1 : 1, dy: -0.3, n: 12, speed: 180, t0: T, tones: RS_VSPARK });
      Fx.sparks({ x: c.x, y: c.y + 6, dx: 0, dy: -1, n: 8, speed: 140, t0: T, tones: RS_FSPARK });
      if (!down) Fx.kind('crack', { x: u.x, y: u.y + 1, r: 22, n: 5, life: 1.4, t0: T, cols: ['#08142c', '#14305a', '#3c78b0', '#a8e4f4', '#ffffff', '#ffffff'] });
      V.shake = { t0: T, amp: 2 };
      return;
    }
    if (d.rsLap != null) {
      // every lap a ring of cuts round them at his height, hanging until the shatter
      if (!hit) return;
      const S = this.scene(), A = S ? PairScene.api(S) : null, P = A ? rsSpiral(A) : { cx: u.x, G: u.y + 2, R: 74, ry: 16 }, o = this.at(a.partner, T);
      if (!a.rsRing) a.rsRing = {};
      if (!a.rsRing[d.rsLap]) { a.rsRing[d.rsLap] = true; Fx.kind('rsRing', { P, y: o.y - o.up - 18, t0: T, until: a.t0 + RS.shat, life: RS.shat - (T - a.t0) + 0.1, n: d.rsLap, seed: 110 + d.rsLap }); Sfx.play('csLock', 0.02); }
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.2, n: 8, speed: 170, t0: T, tones: RS_VSPARK });
      return;
    }
    if (d.rsShat && hit) { Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: -1, n: 8, speed: 150, t0: T, tones: RS_FSPARK }); return; }
  },
};

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // the frost wave: along the ice from x0 to x1, a white front with frost feathering behind it; spikes: ice spikes up
  // round where it ends
  rsFrost(q, e, u, dt) {
    const k = easeOut(clamp(dt / 0.22, 0, 1)), X = lerp(e.x0, e.x1, k), dir = e.x1 > e.x0 ? 1 : -1, fade = clamp((dt - 0.25) / (e.life - 0.25), 0, 1);
    for (let x = e.x0; dir > 0 ? x <= X : x >= X; x += dir) {
      const s = Math.abs(x - e.x0) / Math.max(1, Math.abs(e.x1 - e.x0)), head = Math.abs(X - x) < 4;
      if (hash2(x, 1, e.seed) < fade) continue;
      const w = 2 + Math.round(4 * Math.sin(s * Math.PI) * hash2(x >> 2, 2, e.seed));
      for (let j = -w; j <= w; j++) { if (Math.abs(j) > 1 && hash2(x, j, e.seed) < 0.5) continue; q.fillStyle = head ? '#ffffff' : Math.abs(j) < 2 ? RS_FROST[3] : RS_FROST[2]; q.fillRect(x, Math.round(e.y + j * 0.4), 1, 1); }
      // feathers of frost up off it
      if (hash2(x, 3, e.seed) < 0.12) for (let h = 0; h < 2 + hash2(x, 4, e.seed) * 5; h++) { q.fillStyle = RS_FROST[3]; q.fillRect(x + (h % 2), Math.round(e.y - h), 1, 1); }
    }
  },
  // its feet frozen in: a block of ice round the bottom of it, lit on top, until the ramp breaks it
  rsCuff(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v || e.u.down || t > e.until) return;
    const A = View.artOf(e.u), w = Math.round(Math.min(22, (A.w || 30) * 0.35 + 6)), grow = easeOut(clamp(dt / 0.12, 0, 1)), x0 = Math.round(v.x), y0 = Math.round(v.y + (v.lift || 0) + 1);
    // crystals of ice up round its feet: each column its own height, tallest at the middle, a lit left face
    for (let x = -w; x <= w; x++) {
      const k = 1 - Math.abs(x) / (w + 1), H = Math.round((4 + 9 * k * (0.5 + 0.5 * hash2(x >> 1, 1, e.seed))) * grow);
      for (let h = 0; h < H; h++) {
        const facet = ((x + 64) >> 1) % 3;
        q.globalAlpha = h > H - 2 ? 0.95 : 0.7;
        q.fillStyle = h > H - 2 ? '#ffffff' : facet === 0 ? '#d8f4ff' : facet === 1 ? '#7cc8e0' : '#3e88b0';
        q.fillRect(x0 + x, y0 - h, 1, 1);
      }
    }
    q.globalAlpha = 1;
  },
  // his trail on the ice: where he has been the last half second, violet, the newest bright; frost thrown off it
  rsTrail(q, e, u, dt, t) {
    const v = e.v; if (!v) return;
    e.pts = e.pts || [];
    if (!e.pts.length || e.pts[e.pts.length - 1].t < t - 0.005) { if (!(v.lift < -2)) e.pts.push({ x: v.x, y: v.y + 1, t }); }
    e.pts = e.pts.filter(p => t - p.t < 0.6);
    for (let i = 1; i < e.pts.length; i++) {
      const A = e.pts[i - 1], B = e.pts[i], age = (t - B.t) / 0.6, n = Math.max(1, Math.round(Math.abs(B.x - A.x)));
      if (Math.abs(B.x - A.x) > 60) continue;          // a blink: no trail across
      for (let s = 0; s <= n; s++) { const x = Math.round(lerp(A.x, B.x, s / n)), y = Math.round(lerp(A.y, B.y, s / n)); q.fillStyle = age < 0.2 ? RS_DUEL[4] : age < 0.5 ? RS_DUEL[3] : RS_DUEL[2]; q.fillRect(x, y, 1, 1); if (age < 0.4) { q.fillStyle = RS_DUEL[2]; q.fillRect(x, y + 1, 1, 1); } }
    }
  },
  // the spiral of ice: a ribbon wound round them, built up from its foot over `build` seconds; its top lit almost
  // white, its face pale blue, its underside deep; icicles and frost smoke hanging off its edge. back: the half behind
  // them (drawn under the fighters), else the half in front. At the shatter it's gone (the shards take over)
  rsRamp(q, e, u, dt, t) {
    const T = e.t0 + dt; if (T >= e.shat) return;
    const P = e.P, smax = (RS.laps + 0.12) * easeOut(clamp(dt / e.build, 0, 1)), step = 1 / (P.R * TAU * 1.3);
    for (let s = 0; s <= smax; s += step) {
      const p = rsAt(P, s); if (p.front === e.back) continue;
      const x = Math.round(p.x), y = Math.round(p.sy), side = Math.abs(Math.cos(Math.PI + s * TAU)), edge = side > 0.92;
      const head = smax - s < 0.04 && smax < RS.laps, th = 6;
      // its top face (seen from a little above), then its front face, then the underside
      q.fillStyle = head ? '#ffffff' : edge ? '#ffffff' : '#e4faff'; q.fillRect(x, y - 2, 1, 2);
      q.fillStyle = p.front ? '#a8e2f0' : '#7cb4d0'; q.fillRect(x, y, 1, 2);
      q.fillStyle = p.front ? '#5aa0c4' : '#3e6e9a'; q.fillRect(x, y + 2, 1, 2);
      q.fillStyle = '#24466e'; q.fillRect(x, y + 4, 1, th - 4);
      // cracks and glints along it
      if (hash2(Math.round(s * 400), 1, e.seed) < 0.05) { q.fillStyle = '#ffffff'; q.fillRect(x, y - 2 + Math.floor(t * 3 + s * 9) % 3, 1, 1); }
      // icicles under it
      if (hash2(Math.round(s * 300), 2, e.seed) < 0.06) { const L = 2 + Math.round(hash2(Math.round(s * 300), 3, e.seed) * 6); for (let j = 0; j < L; j++) { q.fillStyle = j < L - 1 ? '#7cb4d0' : '#e4faff'; q.fillRect(x, y + th + j, 1, 1); } }
      // frost smoke falling off the edge
      if (hash2(Math.round(s * 200), 4, e.seed) < 0.03) { const ph = (t * 0.6 + hash2(Math.round(s * 200), 5, e.seed)) % 1; q.globalAlpha = 0.5 * (1 - ph); q.fillStyle = '#d8f4ff'; q.fillRect(x + Math.round(ph * 4), y + th + Math.round(ph * 22), 1, 1); q.globalAlpha = 1; }
    }
  },
  // her wind round them in the middle: snow carried round and round in loose rings, rising
  rsLift(q, e, u, dt, t) {
    const P = e.P, k = Math.min(1, dt / 0.3) * (u > 0.9 ? (1 - u) * 10 : 1);
    for (let i = 0; i < 46; i++) {
      const r = (0.35 + 0.5 * hash2(i, 1, e.seed)) * P.R, sp = 2 + hash2(i, 2, e.seed) * 2, an = t * sp + hash2(i, 3, e.seed) * TAU, h = (hash2(i, 4, e.seed) * 140 + t * 30) % 140;
      if (hash2(i, 5, e.seed) > k) continue;
      const x = P.cx + Math.cos(an) * r, y = P.G - 10 - h + Math.sin(an) * P.ry * 0.8;
      q.globalAlpha = 0.7; q.fillStyle = i % 4 ? '#e8f8ff' : RS_FROST[3]; q.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (i % 3 === 0) q.fillRect(Math.round(x - Math.sin(an) * 2), Math.round(y), 1, 1);
    }
    q.globalAlpha = 1;
  },
  // him going up the spiral: a violet streak behind him along where he has just been
  rsStreak(q, e, u, dt, t) {
    const v = e.v; if (!v) return;
    e.pts = e.pts || [];
    e.pts.push({ x: v.x, y: v.y + (v.lift || 0) - 14, t });
    e.pts = e.pts.filter(p => t - p.t < 0.22);
    for (let i = 1; i < e.pts.length; i++) {
      const A = e.pts[i - 1], B = e.pts[i], age = (t - B.t) / 0.22, n = Math.max(1, Math.round(Math.hypot(B.x - A.x, B.y - A.y)));
      if (n > 50) continue;
      const w = Math.round(4 * (1 - age));
      for (let s = 0; s <= n; s++) { const x = Math.round(lerp(A.x, B.x, s / n)), y = Math.round(lerp(A.y, B.y, s / n)); for (let j = -w; j <= w; j++) { q.fillStyle = Math.abs(j) < 1 && age < 0.4 ? '#ffffff' : Math.abs(j) < w * 0.6 ? RS_DUEL[3] : RS_DUEL[2]; q.fillRect(x, y + j, 1, 1); } }
    }
  },
  // a lap's ring of cuts round them at that height: short violet slashes on an ellipse, white at their middles, shimmering
  rsRing(q, e, u, dt, t) {
    if (t > e.until) return;
    const P = e.P, grow = clamp(dt / 0.15, 0, 1), f = Math.floor(t * 14);
    for (let i = 0; i < 18; i++) {
      const an = i / 18 * TAU + e.n * 0.4; if (i / 18 > grow) continue;
      const cx = P.cx + Math.cos(an) * P.R * 0.72, cy = e.y + Math.sin(an) * P.ry * 0.9, ang = (i % 2 ? 30 : -30) * D2R, L = 9;
      for (let j = -L; j <= L; j++) { const x = Math.round(cx + Math.cos(ang) * j), y = Math.round(cy + Math.sin(ang) * j); q.fillStyle = Math.abs(j) < 3 && (f + i) % 4 ? '#ffffff' : Math.abs(j) < 6 ? RS_DUEL[3] : RS_DUEL[2]; q.fillRect(x, y, 1, 1); }
    }
  },
  // his spin at the top: a ring of violet round him, tilted, turning
  rsSpinRing(q, e, u, dt, t) {
    const v = e.v; if (!v) return;
    const cx = v.x, cy = v.y + (v.lift || 0) - ((v.p && v.p.air) || 0) - 18, R = 22 * easeOut(clamp(dt / 0.1, 0, 1)), rot = dt * 24;
    for (let i = 0; i < 90; i++) {
      const an = i / 90 * TAU, tail = (((an - rot) % TAU) + TAU) % TAU / TAU; if (tail > 0.7) continue;
      q.fillStyle = tail < 0.08 ? '#ffffff' : tail < 0.35 ? RS_DUEL[3] : RS_DUEL[2]; q.fillRect(Math.round(cx + Math.cos(an) * R), Math.round(cy + Math.sin(an) * R * 0.4), 1, 1);
    }
  },
  // the shattered spiral: a shard for every bit of it, hanging, turning slowly, drifting out; at aim they all turn to
  // point at the nearest of them; at fall they all come down on them, faster and faster, and burst
  rsShards(q, e, u, dt, t) {
    const P = e.P, T = e.t0 + dt, N = 110;
    for (let i = 0; i < N; i++) {
      const s = (i + hash2(i, 1, e.seed) * 0.6) / N * RS.laps, p = rsAt(P, s), h0 = hash2(i, 2, e.seed), sz = 2 + Math.round(h0 * 4);
      const out = Math.min(1, dt / 0.4) * (6 + 10 * hash2(i, 3, e.seed)), th = Math.PI + s * TAU;
      let x = p.x + Math.cos(th) * out, y = p.sy + Math.sin(th) * out * 0.3 - Math.min(1, dt / 0.4) * 4 * h0, ang = h0 * TAU + dt * (1 + h0 * 2);
      // (v0.71.2) her call: each swirls in to the crystal over them, round and in, and is gone into it
      let pull = 0;
      if (T >= e.call) {
        const st = e.call + (e.fuse - e.call) * 0.7 * hash2(i, 5, e.seed), k = easeIn(clamp((T - st) / ((e.fuse - e.call) * 0.3), 0, 1));
        if (k >= 1) continue;
        const hy = rsHeartY(P, T - e.T0), rr = Math.hypot(x - P.cx, y - hy) * (1 - k), a0 = Math.atan2(y - hy, x - P.cx) + k * 2.6;
        x = P.cx + Math.cos(a0) * rr; y = hy + Math.sin(a0) * rr; ang = a0 + Math.PI / 2; pull = k;
      }
      const cx = Math.cos(ang), cy = Math.sin(ang), glint = (Math.floor(t * 8) + i) % 9 === 0;
      for (let j = -sz; j <= sz; j++) { const w = Math.round((sz - Math.abs(j)) * 0.5); for (let m = -w; m <= w; m++) { q.fillStyle = glint || (m === 0 && j > 0) ? '#ffffff' : m < 0 ? '#a8e2f0' : '#5aa0c4'; q.fillRect(Math.round(x + cx * j - cy * m), Math.round(y + cy * j + cx * m), 1, 1); } }
      if (pull > 0.05) for (let m = 2; m < 2 + 8 * pull; m++) { q.fillStyle = m < 4 ? RS_FROST[3] : RS_FROST[2]; q.fillRect(Math.round(x - cx * (sz + m)), Math.round(y - cy * (sz + m)), 1, 1); }
    }
  },
  // ice spikes bursting up round its feet, leaning out, then breaking off
  rsSpikes(q, e, u, dt) {
    const grow = easeOut(clamp(dt / 0.08, 0, 1)), gone = clamp((u - 0.6) / 0.4, 0, 1);
    for (let i = 0; i < e.n; i++) {
      const off = (i - (e.n - 1) / 2) * 7 + (hash2(i, 1, e.seed) - 0.5) * 4, lean = off * 0.04, H = e.h * (0.6 + 0.4 * hash2(i, 2, e.seed)) * grow * (1 - gone), base = 3;
      for (let h = 0; h < H; h++) { const w = Math.round(base * (1 - h / H)); for (let m = -w; m <= w; m++) { q.fillStyle = h > H - 2 ? '#ffffff' : m < 0 ? '#a8e2f0' : m > 0 ? '#3e6e9a' : '#d8f4ff'; q.fillRect(Math.round(e.x + off + lean * h + m), Math.round(e.y - h), 1, 1); } }
    }
  },
  // ice dust settling after: pale motes drifting down and out
  rsDust(q, e, u, dt) {
    for (let i = 0; i < 40; i++) {
      const x = e.x + (hash2(i, 1, e.seed) - 0.5) * 220 + Math.sin(dt * 2 + i) * 3, y = e.y - 120 * hash2(i, 2, e.seed) + dt * 26;
      if (y > e.y + 4 || hash2(i, 3, e.seed) < u) continue;
      q.globalAlpha = 0.6; q.fillStyle = i % 3 ? '#e8f8ff' : RS_FROST[3]; q.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    q.globalAlpha = 1;
  },
  // ---- (v0.71.2) the heart and the shut, all their own
  // her pillar: a column of ice under her feet as tall as she is lifted, wider at the foot, crystals jutting out of
  // it, frost smoking off its foot; a spray of ice as it bursts up. Gone when the book shuts (rsShatter breaks it).
  rsPillar(q, e, u, dt, t) {
    const v = e.v, T = e.t0 + dt, x0 = e.x, G = e.G;
    if (T >= e.burst) return;
    if (dt < 0.3) for (let i = 0; i < 18; i++) {
      const an = -Math.PI * hash2(i, 5, e.seed), sp = 60 + 90 * hash2(i, 6, e.seed), x = x0 + Math.cos(an) * sp * dt, y = G + Math.sin(an) * sp * dt + 200 * dt * dt;
      q.fillStyle = i % 3 ? '#a8e2f0' : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 2, 1);
    }
    const H = Math.round(Math.max(0, v ? -(v.lift || 0) : 0));
    if (H < 2) return;
    for (let h = 0; h <= H; h++) {
      const w = Math.round(5 + 4 * (1 - h / H) + (hash2(h >> 2, 1, e.seed) > 0.7 ? 1 : 0)), y = G - h;
      for (let m = -w; m <= w; m++) {
        const f = (m + w) / (2 * w), band = ((h + (m > 0 ? 3 : 0)) >> 3) % 2;
        q.fillStyle = m === -w ? '#ffffff' : m === w ? '#1e3e66' : f < 0.3 ? '#d8f4ff' : f < 0.55 ? (band ? '#a8e2f0' : '#bfeaf6') : f < 0.8 ? '#6cb0d4' : '#3e6e9a';
        q.fillRect(x0 + m, y, 1, 1);
      }
      if ((h + Math.floor(t * 20)) % 11 === 0) { q.fillStyle = '#ffffff'; q.fillRect(x0 - 2, y, 2, 1); }
    }
    for (let i = 0; i < 6; i++) {
      const at = Math.round(H * (0.12 + 0.7 * hash2(i, 2, e.seed))), s = i % 2 ? 1 : -1, L = 6 + Math.round(8 * hash2(i, 3, e.seed)), bx = x0 + s * 5, by = G - at;
      for (let j = 0; j < L; j++) { const w2 = Math.round(2 * (1 - j / L)); for (let m = -w2; m <= w2; m++) { q.fillStyle = j > L - 2 ? '#ffffff' : m < 0 ? '#d8f4ff' : '#5aa0c4'; q.fillRect(Math.round(bx + s * j * 0.8), Math.round(by - j * 0.7 + m), 1, 1); } }
    }
    q.fillStyle = '#ffffff'; q.fillRect(x0 - 5, G - H, 11, 1);
    for (let i = 0; i < 14; i++) { const a2 = hash2(i, 4, e.seed), x = x0 + (a2 - 0.5) * 40 + Math.sin(dt * 2 + i) * 3, rise = (dt * 14 + a2 * 10) % 10; q.globalAlpha = 0.45 * (1 - rise / 10); q.fillStyle = '#e8f8ff'; q.fillRect(Math.round(x), Math.round(G - rise), 2, 1); }
    q.globalAlpha = 1;
  },
  // the great crystal: long, pointed at both ends, three faces seen, a cold light at its heart; growing as the shards
  // reach it, rings of her wind turning in round it; frost streaming up off it as it falls
  rsHeart(q, e, u, dt, t) {
    const T = e.t0 + dt, P = e.P, cx = Math.round(P.cx), cy = Math.round(rsHeartY(P, T - e.T0));
    const grow = smooth(clamp((dt - 0.1) / (e.fuse - e.t0 - 0.1), 0, 1)); if (grow <= 0) return;
    const s = 0.15 + 0.85 * grow, W = RS_HEART.w * s, Hh = RS_HEART.h * s, mid = 0.38, f = Math.floor(t * 12);
    if (T < e.drop) for (let i = 0; i < 3; i++) {
      const r = (1 - ((dt * 1.4 + i / 3) % 1)) * 80 + Hh * 0.5;
      for (let k = 0; k < 48; k++) { if (hash2(k, i, e.seed) < 0.45) continue; const an = k / 48 * TAU + dt * (3 + i); q.globalAlpha = 0.55; q.fillStyle = i ? '#a8f4ee' : '#ffffff'; q.fillRect(Math.round(cx + Math.cos(an) * r), Math.round(cy + Math.sin(an) * r * 0.42), 1, 1); }
    }
    if (T > e.drop) for (let i = 0; i < 9; i++) {
      const x = cx + Math.round((i - 4) * W / 4), L = 22 + 16 * hash2(i, 2, e.seed), y0 = cy - Hh * 0.6 - hash2(i, 3, e.seed) * 10;
      for (let j = 0; j < L; j++) { q.globalAlpha = 0.7 * (1 - j / L); q.fillStyle = i % 2 ? '#a8e2f0' : '#ffffff'; q.fillRect(x, Math.round(y0 - j), 1, 1); }
    }
    q.globalAlpha = 1;
    for (let y = -Math.ceil(Hh); y <= Math.ceil(Hh); y++) {
      const ay = Math.abs(y) / Hh, wy = ay < mid ? W : W * (1 - ay) / (1 - mid);
      if (wy < 0.5) continue;
      for (let x = -Math.floor(wy); x <= Math.floor(wy); x++) {
        const fx = x / wy, edge = Math.abs(x) >= Math.floor(wy), ridge = Math.abs(fx + 0.25) < 0.07 || Math.abs(fx - 0.35) < 0.07, core = Math.hypot(x / W, y / Hh * 1.7) < 0.3;
        let c = fx < -0.25 ? '#d8f4ff' : fx < 0.35 ? '#8ccbe6' : '#3e6e9a';
        if (ay > mid) c = y < 0 ? (fx < 0.1 ? '#eefaff' : '#6cb0d4') : (fx > -0.1 ? '#2e5a86' : '#a8e2f0');
        if (core) c = (f + Math.round(y / 3)) % 4 ? '#e8fcff' : '#ffffff';
        if (ridge && !core) c = ay > mid && y > 0 ? '#a8e2f0' : '#ffffff';
        if (edge) c = x < 0 ? '#ffffff' : '#14305a';
        q.fillStyle = c; q.fillRect(cx + x, cy + y, 1, 1);
      }
    }
    const gy = Math.round(-Hh * mid + ((dt * 60) % (2 * Hh * mid))); q.fillStyle = '#ffffff'; q.fillRect(cx - Math.round(W) + 1, cy + gy, 2, 1);
  },
  // his blink onto it: a jagged violet line with a white one wound through it, frost stars along it, breaking up
  rsBlink(q, e, u, dt) {
    const n = Math.ceil(Math.hypot(e.x1 - e.x0, e.y1 - e.y0) / 2);
    for (let i = 0; i <= n; i++) {
      if (hash2(i, 1, e.seed) < u * 0.85) continue;
      const k = i / n, x = Math.round(lerp(e.x0, e.x1, k)), y = Math.round(lerp(e.y0, e.y1, k)), j = Math.round((hash2(i >> 2, Math.floor(dt * 20), e.seed) - 0.5) * 5);
      q.fillStyle = RS_DUEL[3]; q.fillRect(x + j, y, 1, 1); q.fillStyle = '#ffffff'; q.fillRect(x - j, y, 1, 1);
      if (i % 9 === 0) { const r = Math.round(3 * (1 - u)); q.fillStyle = '#a8f4ee'; q.fillRect(x - r, y, 2 * r + 1, 1); q.fillRect(x, y - r, 1, 2 * r + 1); }
    }
  },
  // where it went in: a ridge of broken ice shoved out along the floor, chunks thrown up off it, a dark ring behind it,
  // and cracks of light out of the hole
  rsQuake(q, e, u, dt) {
    const r = e.R * easeOut(clamp(dt / 0.35, 0, 1)), fade = clamp((dt - 0.3) / (e.life - 0.3), 0, 1);
    for (let k = 0; k < 170; k++) {
      if (hash2(k, 1, e.seed) < fade) continue;
      const an = k / 170 * TAU, cs = Math.cos(an), sn = Math.sin(an), x = Math.round(e.x + cs * r), y = Math.round(e.y + sn * r * 0.28), hg = Math.round((2 + 4 * hash2(k, 2, e.seed)) * (1 - fade));
      for (let h = 0; h < hg; h++) { q.fillStyle = h === hg - 1 ? '#ffffff' : h ? '#a8e2f0' : '#3e6e9a'; q.fillRect(x, y - h, 1, 1); }
      q.fillStyle = '#14305a'; q.fillRect(Math.round(e.x + cs * r * 0.75), Math.round(e.y + sn * r * 0.21), 1, 1);
      if (k % 5 === 0 && dt < 0.6) { const hop = dt * 140 * hash2(k, 3, e.seed) - 280 * dt * dt; if (hop > 0) { q.fillStyle = k % 10 ? '#d8f4ff' : '#ffffff'; q.fillRect(x, Math.round(y - hop), 2, 2); } }
    }
    for (let k = 0; k < 10; k++) {
      const an = k / 10 * TAU + hash2(k, 4, e.seed), L = (30 + 50 * hash2(k, 5, e.seed)) * Math.min(1, dt / 0.15); let x = e.x, y = e.y;
      q.globalAlpha = 1 - fade;
      for (let j = 0; j < L; j++) { x += Math.cos(an + Math.sin(j * 0.4 + k) * 0.5); y += Math.sin(an) * 0.28; q.fillStyle = j < L * 0.3 ? '#ffffff' : '#7ac8f0'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // a beam of white light straight up out of the hole, narrowing as it goes
  rsBeam(q, e, u) {
    const w = 9 * (1 - easeIn(u)), H = 280;
    for (let y = 0; y < H; y++) {
      const k = y / H, ww = Math.round(w * (1 - k * 0.7)), wc = Math.round(ww * 0.3);
      for (let m = -ww; m <= ww; m++) { const c = Math.abs(m) <= wc; q.globalAlpha = (1 - u) * (1 - k) * (c ? 0.9 : 0.3); q.fillStyle = c ? '#ffffff' : '#a8f4ee'; q.fillRect(e.x + m, e.y - y, 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // spires of ice erupting in a ring out from it as the ridge passes, leaning outward, tallest near the middle (back
  // half under them, front half over)
  rsSpires(q, e, u, dt, t) {
    const P = e.P; if (e.t0 + dt >= e.burst) return;
    for (let i = 0; i < 46; i++) {
      const an = (i + hash2(i, 1, e.seed) * 0.7) / 46 * TAU, sn = Math.sin(an);
      if ((sn < 0) !== e.back) continue;
      const rr = (P.R + 20) * (0.35 + 0.75 * hash2(i, 2, e.seed)), x0 = P.cx + Math.cos(an) * rr, y0 = P.G + sn * rr * 0.28;
      const g = easeOut(clamp((dt - rr / (P.R + 90) * 0.3) / 0.07, 0, 1)); if (g <= 0) continue;
      const H = (26 + 48 * hash2(i, 3, e.seed)) * (1 - 0.35 * rr / (P.R + 110)) * g, lean = Math.cos(an) * 0.35, base = 3 + Math.round(3 * hash2(i, 4, e.seed));
      for (let h = 0; h < H; h++) {
        const w = Math.round(base * Math.pow(1 - h / H, 0.8));
        for (let m = -w; m <= w; m++) { q.fillStyle = h > H - 2 || m === -w ? '#ffffff' : m < 0 ? '#d8f4ff' : m === 0 ? '#a8e2f0' : m === w ? '#14305a' : '#4a86b4'; q.fillRect(Math.round(x0 + lean * h + m), Math.round(y0 - h), 1, 1); }
      }
      if ((Math.floor(t * 10) + i) % 13 === 0) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x0 + lean * H * 0.7) - 1, Math.round(y0 - H * 0.7), 3, 1); }
    }
  },
  // a tomb of clear ice closing round it from the floor up: faces, a bright edge, frost thick at the foot, glints;
  // just before it breaks, cracks of light run all through it
  rsTomb(q, e, u, dt) {
    const v = View.of(e.u), T = e.t0 + dt; if (!v || e.u.down || T >= e.burst) return;
    const A = View.artOf(e.u), w = Math.round(Math.min(36, (A.w || 40) * 0.42 + 8)), H = Math.round((A.tall || 40) + 10), x0 = Math.round(v.x - (A.hitX || 5) * 0.5), y0 = Math.round(v.y + (v.lift || 0) + 2);
    const top = Math.round(H * easeOut(clamp(dt / 0.12, 0, 1)));
    for (let h = 0; h < top; h++) {
      const ww = w - Math.max(0, h - (H - 8));
      for (let m = -ww; m <= ww; m++) {
        const fx = (m + ww) / (2 * ww), edge = Math.abs(m) === ww || h === top - 1;
        q.globalAlpha = edge ? 0.9 : h < 5 ? 0.75 : 0.3;
        q.fillStyle = edge ? (m <= 0 ? '#ffffff' : '#a8e2f0') : fx < 0.3 ? '#d8f4ff' : fx < 0.7 ? '#7cc8e0' : '#3e6e9a';
        q.fillRect(x0 + m, y0 - h, 1, 1);
      }
    }
    q.globalAlpha = 0.85; q.fillStyle = '#ffffff';
    const gl = (dt * 70 + e.seed * 7) % (H + 30);
    for (let h = 0; h < top; h++) { if (Math.abs(h - gl) < 3) q.fillRect(x0 - Math.round(w * 0.45), y0 - h, 1, 1); if (h > 4 && h < top - 4 && h % 2 === 0) q.fillRect(x0 + Math.round(w * 0.3) + ((h >> 3) % 2), y0 - h, 1, 1); }
    q.globalAlpha = 1;
    const pre = e.burst - T;
    if (pre < 0.14) {
      const k = 1 - pre / 0.14;
      for (let c = 0; c < 7; c++) { let x = x0 + (hash2(c, 1, e.seed) - 0.5) * w, y = y0 - hash2(c, 2, e.seed) * top; for (let j = 0; j < 16 * k; j++) { x += (hash2(c, j, e.seed) - 0.5) * 4; y -= (hash2(j, c, e.seed) - 0.4) * 3; q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 1); } }
    }
  },
  // the book snapped shut: a snowflake of frost thrown out from it, turning, branches off its six arms, and the ring
  // it leaves, breaking up
  rsSnap(q, e, u, dt) {
    const b = View.bladeAt(e.v), r = 6 + 46 * easeOut(u), rot = dt * 1.5, fade = 1 - u;
    q.globalAlpha = fade;
    for (let arm = 0; arm < 6; arm++) {
      const an = rot + arm * TAU / 6, cs = Math.cos(an), sn = Math.sin(an), step = Math.max(3, Math.round(r / 4));
      for (let j = 0; j < r; j++) {
        if (hash2(arm, j, e.seed) < u * 0.7) continue;
        q.fillStyle = j < 3 ? '#ffffff' : j % 2 ? '#d8f4ff' : '#a8f4ee'; q.fillRect(Math.round(b.x + cs * j), Math.round(b.y + sn * j), 1, 1);
        if (j > 4 && j % step === 0) { const L = Math.round((r - j) * 0.35); for (const sd of [-1, 1]) { const a2 = an + sd * 0.9; for (let m = 1; m <= L; m++) q.fillRect(Math.round(b.x + cs * j + Math.cos(a2) * m), Math.round(b.y + sn * j + Math.sin(a2) * m), 1, 1); } }
      }
    }
    q.globalAlpha = fade * 0.8; q.fillStyle = '#ffffff';
    for (let k = 0; k < 70; k++) { if (hash2(k, 3, e.seed) < u) continue; const an = k / 70 * TAU; q.fillRect(Math.round(b.x + Math.cos(an) * r * 1.2), Math.round(b.y + Math.sin(an) * r * 1.2), 1, 1); }
    q.globalAlpha = 1;
  },
  // everything of ice breaking at once: from each (the tombs, the ring of spires, her pillar) a burst of glassy shards
  // flung out and up, turning, glinting, falling
  rsShatter(q, e, u, dt, t) {
    e.src.forEach((S, s) => {
      for (let i = 0; i < S.n; i++) {
        const h1 = hash2(i, s, e.seed), h2 = hash2(s, i, e.seed + 1), h3 = hash2(i + 7, s, e.seed + 2), life = 0.6 + 0.8 * h2;
        if (dt > life) continue;
        const x0 = S.x + (h1 - 0.5) * S.w, y0 = S.y + (h2 - 0.5) * S.h, dx = x0 - S.x, dy = y0 - S.y - S.h * 0.25, d = Math.hypot(dx, dy) || 1, sp = 60 + 160 * h3;
        const x = x0 + dx / d * sp * dt, y = y0 + (dy / d * sp * 0.7 - 90 * h1) * dt + 260 * dt * dt;
        const sz = 1 + Math.round(2.5 * h3 * (1 - dt / life)), ang = h1 * TAU + dt * (4 + 8 * h2), cs = Math.cos(ang), sn = Math.sin(ang), gl = (Math.floor(t * 14) + i) % 6 === 0;
        q.globalAlpha = 1 - clamp((dt - life * 0.6) / (life * 0.4), 0, 1);
        for (let j = -sz; j <= sz; j++) { const w = Math.round((sz - Math.abs(j)) * 0.6); for (let m = -w; m <= w; m++) { q.fillStyle = gl ? '#ffffff' : m < 0 || j < 0 ? '#d8f4ff' : '#5aa0c4'; q.fillRect(Math.round(x + cs * j - sn * m), Math.round(y + sn * j + cs * m), 1, 1); } }
      }
    });
    q.globalAlpha = 1;
  },
  // after: diamond dust drifting down over the whole field, each mote twinkling into a little cross now and then
  rsGlitter(q, e, u, dt, t) {
    for (let i = 0; i < 80; i++) {
      const x = e.x + (hash2(i, 1, e.seed) - 0.3) * e.w * 0.8 + Math.sin(dt * 1.5 + i) * 4, y = e.y - 180 * hash2(i, 2, e.seed) + dt * (14 + 10 * hash2(i, 4, e.seed));
      if (y > e.y + 6 || hash2(i, 3, e.seed) < u * 0.9) continue;
      const tw = Math.sin(t * 7 + i * 2.3); q.globalAlpha = 0.45 + 0.55 * Math.max(0, tw);
      q.fillStyle = i % 4 ? '#e8f8ff' : '#a8f4ee'; q.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (tw > 0.85) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); q.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); }
    }
    q.globalAlpha = 1;
  },
  // the Marks over each of them, from their real count, lifted with them
  rsMarks(q, e, u, dt, t) {
    const S = typeof PairScene !== 'undefined' ? PairScene.S : null, foes = S ? S.foes : View.F.living('enemy'), f = Math.floor(t * 15);
    for (const w of foes) {
      if (w.down || (typeof PairScene !== 'undefined' && PairScene.hides(w)) || !w.marks) continue;
      const vv = View.of(w); if (!vv) continue;
      const n = Math.min(8, w.marks), A = View.artOf(w), y = Math.round(vv.y + (vv.lift || 0) - (A.tall || 40) - 10), x0 = Math.round(vv.x - (n - 1) * 3.5);
      for (let i = 0; i < n; i++) { const x = x0 + i * 7, hot = (f + i) % 5 === 0; q.fillStyle = RS_DUEL[1]; q.fillRect(x - 2, y, 5, 1); q.fillRect(x, y - 2, 1, 5); q.fillStyle = hot ? RS_DUEL[4] : RS_DUEL[3]; q.fillRect(x - 1, y, 3, 1); q.fillRect(x, y - 1, 1, 3); }
    }
  },
});

// ================================================================ The Frozen Sea (mage + duelist: Rime Spiral)
// Out on a frozen sea at night. One idea: the sky is alive (an aurora, green and violet, his and hers) and the sea
// is dead still (plates of ice, cracked, snow drifted against the ridges). Far off, icebergs against the horizon, lit
// on one side by the aurora. Snow blows sideways low over the ice.
const FSEA = {
  horizon: 176,
  sky: [[0, '#050818'], [0.4, '#0a1430'], [0.75, '#142a50'], [1, '#2a4a70']],
};
function fseaSky(x, y) {
  let c = pf2Grad(FSEA.sky, clamp(y / FSEA.horizon, 0, 1));
  // the aurora: curtains hanging across the sky, green at their foot, violet up top, folding
  const fold = Math.sin(x * 0.018 + Math.sin(x * 0.007) * 2.2) * 26 + Math.sin(x * 0.043 + 1) * 8, base = 112 + fold, top = base - 60 - 20 * flbNoise(x * 0.02, 0, 1801);
  if (y < base && y > top) {
    const k = (y - top) / (base - top), streak = 0.55 + 0.45 * flbNoise(x * 0.25, 0, 1802), a = Math.pow(k, 1.6) * streak * (0.6 + 0.4 * Math.sin(x * 0.05));
    c = mixRGB(c, k > 0.7 ? [110, 240, 170] : k > 0.4 ? [80, 190, 170] : [150, 100, 220], clamp(a, 0, 0.75));
  }
  if (y >= base && y < base + 3) c = mixRGB(c, [170, 255, 200], 0.4 * (1 - (y - base) / 3));
  if (hash2(x, y, 1803) > 0.9975 && y < 150) c = [220, 230, 255];          // stars
  return c;
}
FIELDS.frozensea = {
  name: 'The Frozen Sea', sun: { x: 320, y: 90 }, sunCol: [150, 230, 200], amb: [0.62, 0.7, 0.86], lanterns: [],
  lights: [
    { x: 320, y: 100, r: 360, col: [120, 230, 190], a: 0.1 },
    { x: 360, y: 280, r: 260, ry: 0.35, col: [150, 190, 255], a: 0.06 },
  ],
  pools: [], feet: [],
  paint(S) {
    const c = fieldCanvas(), H0 = FSEA.horizon;
    for (let y = -c.M; y < H0; y++) for (let x = -c.M; x < AW + c.M; x++) pf2Px(c, x, y, fseaSky(x, y), 5);
    // icebergs on the horizon, lit green-white on their left from the aurora
    for (const [bx, bw, bh] of [[60, 34, 22], [210, 18, 12], [470, 46, 30], [600, 22, 14]]) {
      for (let x = bx - bw; x <= bx + bw; x++) {
        const k = 1 - Math.abs(x - bx) / bw, top = Math.round(H0 - bh * Math.pow(k, 0.6) * (0.8 + 0.2 * flbNoise(x * 0.2, bx, 1804)));
        for (let y = top; y < H0 + 2; y++) pf2Px(c, x, y, x < bx - bw * 0.2 ? [120, 170, 170] : x < bx ? [70, 100, 130] : [34, 50, 84], 4);
        pf2Px(c, x, top, [190, 240, 220], 3);
      }
    }
    // the ice: plates, their edges cracked, snow lying in drifts against the ridges; the aurora's sheen down the middle
    for (let y = H0; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const dep = (y - H0) / (AH - H0), sx = x * (0.35 + 0.65 * (1 - dep)) / 1, cell = flbNoise(sx * 0.035, y * 0.08 / (0.4 + dep), 1805), crackL = Math.abs(cell - 0.5) < 0.012 + 0.01 * dep;
      let col = mixRGB([70, 110, 150], [24, 40, 70], Math.pow(dep, 0.7));
      col = mixRGB(col, [120, 200, 190], 0.22 * (1 - dep) * Math.max(0, 1 - Math.abs(x - 320) / 260));          // the sheen
      const snow = flbNoise(x * 0.02, y * 0.11, 1806);
      if (snow > 0.66) col = mixRGB(col, [200, 220, 240], 0.55 * (snow - 0.66) / 0.34 + 0.2);
      if (crackL) col = mixRGB(col, [10, 18, 40], 0.7);
      else if (Math.abs(cell - 0.5) < 0.03 + 0.015 * dep) col = mixRGB(col, [180, 230, 250], 0.25);
      if (hash2(x, y, 1807) < 0.003) col = [230, 245, 255];          // glints
      if (y - H0 < 1.5) col = [130, 190, 200];
      pf2Px(c, x, y, col, 6);
    }
    S.bg = c.done(); S.front = pf2Empty(c);
  },
};
FIELD_ANIM.frozensea = {
  back(q, t) {
    // the aurora moving: bright folds running along the curtains
    for (let i = 0; i < 70; i++) {
      const x = (hash2(i, 1, 1811) * AW + t * (6 + 4 * hash2(i, 2, 1811))) % AW, fold = Math.sin(x * 0.018 + Math.sin(x * 0.007) * 2.2) * 26 + Math.sin(x * 0.043 + 1) * 8, base = 112 + fold;
      const L = 10 + 30 * hash2(i, 3, 1811), a = 0.25 * (0.5 + 0.5 * Math.sin(t * 1.3 + i));
      for (let j = 0; j < L; j++) { q.globalAlpha = a * (1 - j / L); q.fillStyle = j < L * 0.4 ? '#a8ffd0' : '#b890ff'; q.fillRect(Math.round(x), Math.round(base - 3 - j), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  front(q, t) {
    faSlide(q, faBand('fsSnow', 1100, 10, '#e8f4ff', 0.35, 47), 300, 40, t, 0.4);
    faSlide(q, faBand('fsSnow2', 1000, 8, '#a8c8e8', 0.3, 49), 322, 28, t, 0.35);
    for (let i = 0; i < 40; i++) {
      const x = (hash2(i, 1, 1813) * AW + t * (60 + 40 * hash2(i, 2, 1813))) % AW, y = 150 + hash2(i, 3, 1813) * 200 + Math.sin(t * 2 + i) * 4;
      q.fillStyle = i % 3 ? '#e8f4ff' : '#a8c8e8'; q.fillRect(Math.round(x), Math.round(y), 1, 1); if (i % 2) q.fillRect(Math.round(x) - 1, Math.round(y), 1, 1);
    }
  },
  glow(g, t) {
    faBlob(g, 320, 100, 240, [120, 240, 190], 0.08 + 0.02 * Math.sin(t * 0.7));
    faBlob(g, 180, 80, 160, [170, 120, 255], 0.05);
  },
};
