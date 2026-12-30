'use strict';
// RIME SPIRAL (v0.71.1; remade v0.71.3), the mage and the duelist: their pair move (plan 28, third draft), led from her
// side. It plays as a scene on the Frozen Sea at night (painted here), through js/pairscene.js, with effects of its own
// here, every one drawn for this move. The user on v0.71.1/2: "i think the entire rime spiral needs to be remade to be
// more flashy and exciting" and "i want NEW effects used, generate NEW effects".
// The WOW moment: she builds a spiral ramp of ice round them lap by lap, just ahead of him, while he races up it, a
// violet ribbon and a trail of after-images behind him, a blazing ring of cuts through all of them every lap; off the
// top he leaps into a spinning star, and she shatters the whole spiral under him.
//
//   the pose       she throws the book open: a great snowflake glyph spins out on the ice under both of them, the
//                  ice freezing white out from it. He drops into his skating stance, a violet ribbon off his blade.
//   lances         three of her keys: she hurls a lance of ice; it spears the ice at one of them and a flower of
//                  crystal petals bursts up round it, holding it.
//   skate          five of his keys: he skates round them in loops, carving glowing grooves in the ice, a great
//                  crescent of violet frost through one of them each key; the fifth, a spin in the middle of them, a
//                  twister of frost round him through all of them.
//   the spiral     her key: the first lap of the ramp bursts up out of the ice round them, her wind lifting them in.
//                  Then in turns: his key, a lap at full speed and a ring of light cut through all of them; hers, a
//                  beam from her book and the next lap freezing into place just ahead of him. Three laps.
//   the leap       off the top into a spinning star of violet. Black flash. Her key: the book slammed shut, the whole
//                  spiral breaks into shards that hang in the air.
//   down through   five of his keys: a blink from shard to shard, the shard bursting, a great X cut through one of them.
//   the diamond    (v0.71.4) her key: a pillar of ice bursts up under her and lifts her over the field, book high;
//                  every shard swirls in over them into one great diamond. Her key: she snaps the book shut and its
//                  faces lock, light racing round its edges.
//   the dash       his key: a backflip up and away from it, a trail of after-images behind him; he hangs there coiled,
//                  light gathering on his point. His key: he dashes straight through it. It bursts, and its shards
//                  fly through every one of them, many small cuts each, every Mark going off with the last. Frozen.
//                  Her pillar breaks and she floats down to the ice.

const RS = {
  pose: 4.1, lance: [4.6, 5.15, 5.7], skate: [6.25, 6.7, 7.15, 7.6, 8.1], ramp: 8.85, rise: 0.35,
  run: 9.3, lap: 0.95, laps: 3, jump: 12.2, apex: 12.6, shat: 12.95,
  down: [13.35, 13.8, 14.25, 14.7, 15.15],
  call: 15.55, fuse: 16.18, back: 16.5, perch: 16.92, dash: 17.2, cuts: 16, cut: 0.055, crum: 18.3, land: 18.8, after: 18.9, home: 19.55, finish: 20.9,
};
RS.top = +(RS.run + RS.lap * RS.laps).toFixed(3);
RS.lapKey = Array.from({ length: RS.laps }, (_, n) => +(RS.run + RS.lap * (0.75 + n)).toFixed(3));          // each time he passes the front
RS.build = [1, 2].map(n => +(RS.run + RS.lap * (n - 0.55)).toFixed(3));          // her keys: lap n freezes into place ahead of him
const RS_FROST = ['#08222c', '#14606e', '#3cb8c0', '#a8f4ee', '#ffffff'];
const RS_DUEL = ['#1c0a4c', '#44209c', '#7a48e4', '#b88eff', '#ffffff'];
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
// how much of the ramp stands at scene time q (in laps): the first lap with her ramp key, then a lap with each of
// her build keys, each bursting up from its foot
function rsBuilt(q) {
  let n = 0;
  if (q >= RS.ramp) n = Math.min(1, (q - RS.ramp) / RS.rise) * 1.06;
  RS.build.forEach((T, i) => { if (q >= T) n = Math.max(n, 1 + i + Math.min(1, (q - T) / 0.22) * (i === RS.build.length - 1 ? 1.12 : 1.06)); });
  return n;
}
// how high her wind holds the i-th of them: up as the ramp rises, a slow bob, let fall as she turns to the diamond
const rsFoeUp = (q, i) => {
  if (q < RS.ramp + 0.05 || q > RS.call + 0.4) return 0;
  const H = 44 + (i % 2) * 14, k = smooth(clamp((q - RS.ramp - 0.05) / RS.rise, 0, 1)), d = 1 - easeIn(clamp((q - RS.call - 0.1) / 0.18, 0, 1));
  return (H + Math.sin(q * 2.4 + i * 1.7) * 3) * k * d;
};
// where the shards he blinks to hang: down the spiral's path, one beside each of them
const RS_DOWN_S = [2.6, 2.1, 1.6, 1.1, 0.6];
const RS_HEART = { up: 115, w: 17, h: 44 };          // the great diamond: how high its middle hangs over the ice, its half width and half height
const RS_PILLAR = 96;          // how high her pillar lifts her
// where the diamond's middle is (art y): hanging over them, bobbing
function rsHeartY(P, q) { return P.G - RS_HEART.up + Math.round(Math.sin(q * 3) * 2); }
// his back-flip perch and where his dash ends, leaving room for the skid and frost flick: a straight line from
// one to the other through the diamond's heart
function rsDashLine(P) {
  const ex = Math.min(578,Math.round(P.cx + 136)), px = Math.round(P.cx - .88*(ex-P.cx));
  const pu = Math.round(RS_HEART.up * (ex - px) / (ex - P.cx));
  return { px, pu, ex };
}

MOVES.rimeSpiral = (function () {
  const B = [];
  // her three lances: thrown just before the key, landing on it
  RS.lance.forEach((at, k) => B.push({ at, input: 'press', hop: k, wt: 3, mag: 0.8, el: 'frost', wind: -0.25, sfx: 'lance', rsLance: k,
    keys: [[-0.3, k % 2 ? 'csDraw' : 'boltDraw', 0.08], [-0.15, k % 2 ? 'csFling' : 'release', 0.03, 'in'], [0.02, k % 2 ? 'csFlingB' : 'releaseF', 0.1, 'out'], [0.35, 'ready', 0.15]] }));
  // his five: a key over him, his crescent through the k-th just after; the fifth a spin through all of them
  RS.skate.forEach((at, k) => {
    const i = B.length;
    B.push({ at, input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'rune', pairRune: k, rsSkateKey: k, keys: [] });
    B.push({ at: at + 0.04, input: 'auto', partner: true, from: i, hop: k, all: k === 4, wt: 3, str: k === 4 ? 0.5 : 0.6, mark: 1, rsSkate: k, keys: [] });
  });
  // the spiral: her key raises its first lap
  B.push({ at: RS.ramp, input: 'press', beat: true, wt: 0, wind: -0.35, sfx: 'lance', rsRamp: true,
    keys: [[-0.35, 'gather', 0.12], [0, 'wishCall', 0.04, 'in'], [0.3, 'wishHold', 0.25]] });
  // then in turns: his lap (a ring cut through all of them as he passes the front), her next lap ahead of him
  const order = [];
  RS.lapKey.forEach((at, n) => order.push({ at, lap: n }));
  RS.build.forEach((at, n) => order.push({ at, build: n + 1 }));
  order.sort((x, y) => x.at - y.at).forEach(o => {
    if (o.lap != null) {
      const i = B.length;
      B.push({ at: o.at, input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'rune', pairRune: 5 + o.lap, rsLapKey: o.lap, keys: [] });
      B.push({ at: o.at + 0.04, input: 'auto', partner: true, from: i, hop: 0, all: true, wt: 3, str: 0.5, mark: 1, rsLap: o.lap, keys: [] });
    } else B.push({ at: o.at, input: 'press', beat: true, wt: 0, wind: -0.2, sfx: 'lance', rsBuild: o.build,
      keys: [[-0.2, 'csDraw', 0.06], [0, 'csFling', 0.04, 'in'], [0.18, 'csFlingB', 0.1, 'out'], [0.4, 'wishHold', 0.2]] });
  });
  // the shatter: the book slammed shut
  B.push({ at: RS.shat, input: 'press', hop: 0, all: true, wt: 3, mag: 0.6, el: 'frost', wind: -0.2, sfx: 'lance', rsShat: true,
    keys: [[-0.3, 'stormUp', 0.12], [0, 'stormDown', 0.04, 'in'], [0.18, 'stormDownF', 0.1, 'out'], [0.6, 'ready', 0.2]] });
  // down through: a key, a blink to a shard and an X cut through the k-th
  RS.down.forEach((at, k) => {
    const i = B.length;
    B.push({ at, input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'rune', pairRune: 8 + k, rsDownKey: k, keys: [] });
    B.push({ at: at + 0.06, input: 'auto', partner: true, from: i, hop: k, wt: 3, str: 0.6, mark: 1, rsDown: k, keys: [] });
  });
  // the diamond: her key, up on her pillar with the book high, the shards swirling in over them
  B.push({ at: RS.call, input: 'press', beat: true, wt: 0, wind: -0.25, sfx: 'lance', rsCall: true,
    keys: [[-0.25, 'gather', 0.08], [0, 'wishCall', 0.04, 'in'], [0.3, 'wishHold', 0.25]] });
  // her key: the book snapped shut, the diamond locked whole; then her hand flung out at them as it bursts, sending the
  // shards, and held there
  B.push({ at: RS.fuse, input: 'press', beat: true, wt: 0, wind: -0.2, sfx: 'lance', rsSeal: true,
    keys: [[0, 'rsShut', 0.03, 'in'], [0.18, 'rsShutF', 0.1, 'out'], [0.6, 'wishHold', 0.25], [RS.dash - RS.fuse - 0.12, 'csDraw', 0.06], [RS.dash - RS.fuse + 0.02, 'csFling', 0.04, 'in'], [RS.dash - RS.fuse + 0.25, 'csFlingB', 0.12, 'out'],
      [RS.crum - RS.fuse + 0.1, 'hop', 0.15], [RS.land - RS.fuse - 0.04, 'braced', 0.05, 'in'], [RS.land - RS.fuse + 0.2, 'settle', 0.2]] });
  // his key: the backflip away from it; his key: the dash through it
  B.push({ at: RS.back, input: 'press', beat: true, wt: 0, wind: -0.15, sfx: 'rune', pairRune: 13, rsBackKey: true, keys: [] });
  const kd = B.length;
  B.push({ at: RS.dash, input: 'press', beat: true, wt: 0, wind: -0.15, sfx: 'rune', pairRune: 14, rsDashKey: true, keys: [] });
  // the shards: many small cuts through every one of them, every Mark going off with the last; frozen
  for (let n = 0; n < RS.cuts; n++) {
    const last = n === RS.cuts - 1;
    B.push(Object.assign({ at: +(RS.dash + 0.1 + n * RS.cut).toFixed(3), input: 'auto', partner: true, from: kd, hop: 0, all: true, wt: 1, str: last ? 0.5 : 0.24, rsCut: n, keys: [] },
      last ? { reap: 1, inflict: { id: 'frozen', n: 1 } } : {}));
  }
  const presses = B.filter(b => b.input === 'press').length;
  return {
    name: 'Rime Spiral', who: 'mage', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: 'spell', charged: true, el: 'frost', hops: true,
    hint: 'Build an ice ramp for Simon and hit all enemies. Enter at least half the keys in order to Freeze them for 1 turn, or every key to also add Marks.',
    note: 'The last hit then spends all Marks for +100% damage per Mark. Once per fight. Uses both turns and both full ultimate rings. Both must be in the front three.',
    qte: { groups: Array.from({ length: presses }, (_, i) => [i]) },
    lead: [[0.14, 'gather', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [RS.pose - 0.25, 'stormUp', 0.14, 'out'], [RS.pose, 'flOpen', 0.04, 'in'], [RS.pose + 0.25, 'flOpen', 0.1], [RS.pose + 0.7, 'ready', 0.25]],
    blows: B,
    tail: [[RS.home - RS.dash + 0.4, 'idle', 0.3]], end: 0.9,
    pair: { who: 'duelist', area: 'frozensea', beatLand: true, portAt: 1.05, bannerOut: 1.0, finish: RS.finish,
      place: { actor: [188, 282], partner: [252, 292] },
      lines: [[2.5, 'mage', 'Ready?', 0.8], [3.3, 'duelist', 'Build it.', 0.7]],
      title: [RS.pose + 0.05, [['RIME', 'mage'], ['SPIRAL', 'duelist']], 1.0],
      foeUp: rsFoeUp,
      slow: [[RS.skate[4] - 0.04, 0.22, 0.35], [RS.ramp - 0.02, 0.3, 0.45], [RS.apex - 0.12, 0.26, 0.25], [RS.call + 0.08, RS.fuse - RS.call - 0.06, 0.45], [RS.fuse - 0.02, 0.18, 0.35], [RS.back + 0.08, 0.28, 0.45], [RS.dash - 0.02, 0.24, 0.2], [RS.dash + 0.25, 0.5, 0.55]],
      cutins: [[RS.ramp - 0.5, 'mage', 0.45, { y: 236, side: -1 }], [RS.jump - 0.45, 'duelist', 0.45, { y: 236, side: 1 }]],
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [RS.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
        [RS.pose + 0.25, 'pair', 1.6, 0.3, 0.02, { dy: 10 }],          // the glyph spinning out under them
        [RS.lance[0] - 0.35, 'actor', 2.0, 0.2, 0.03],          // her throw, close
        [RS.lance[0] - 0.05, 'wide', 1.3, 0.15, 0.02, { dx: 40 }],          // the lance across to them
        [RS.lance[2] - 0.2, 'foes', 1.7, 0.2, 0.04],
        [RS.skate[0] - 0.2, 'foes', 1.9, 0.2, 0.03],          // in close on his skating
        [RS.skate[2] - 0.15, 'partner', 2.2, 0.2, 0.04],
        [RS.skate[4] - 0.25, 'partner', 2.4, 0.15, 0.03],          // the twister
        [RS.ramp - 0.35, 'actor', 2.2, 0.2, 0.04],          // her hands going up
        [RS.ramp + 0.06, 'wide', 1.0, 0.4, 0.01, { dx: 40, dy: -60 }],          // out to see her and the whole spiral
        [RS.lapKey[0] - 0.1, 'partner', 1.7, 0.35, 0.02],          // with him as he runs
        [RS.build[1] - 0.1, 'wide', 1.02, 0.25, 0.01, { dx: 40, dy: -90 }],
        [RS.lapKey[2] - 0.2, 'partner', 1.6, 0.3, 0.02],
        [RS.jump - 0.05, 'partnerUp', 2.0, 0.15, 0.04],          // the leap, on him
        [RS.shat - 0.05, 'foes', 1.05, 0.15, 0.02, { dy: -90 }],
        [RS.down[0] - 0.15, 'foes', 1.35, 0.3, 0.03, { dy: -50 }],
        [RS.down[3], 'foes', 1.55, 0.3, 0.03, { dy: -30 }],
        [RS.call - 0.12, 'actor', 2.1, 0.15, 0.02],          // her pillar bursting up under her
        [RS.call + 0.3, 'wide', 1.02, 0.35, 0.01, { dx: 30, dy: -70 }],          // her up on it, the diamond forming over them
        [RS.fuse - 0.12, 'actor', 2.3, 0.15, 0.03],          // the book snapped shut
        [RS.fuse + 0.1, 'foes', 1.7, 0.2, 0.02, { dy: -95 }],          // the diamond locking whole
        [RS.back - 0.06, 'partner', 2.0, 0.12, 0.03],          // his flip back
        [RS.back + 0.14, 'wide', 1.04, 0.3, 0.01, { dx: 10, dy: -90 }],
        [RS.dash - 0.24, 'partnerUp', 2.3, 0.15, 0.03],          // coiled, close
        [RS.dash + 0.01, 'wide', 1.0, 0.05, 0.015, { dx: 30, dy: -60 }],          // through it, and the shards
        [RS.dash + 0.55, 'foes', 1.3, 0.4, 0.02, { dy: -20 }],
        [RS.crum - 0.08, 'actor', 1.9, 0.4, 0.02],
        [RS.after + 0.2, 'pair', 2.2, 0.5, 0.03],
      ],
      frames: [
        [RS.pose, 'speed', 0.3, { at: 'actor', col: '#d8faff', a: 0.35 }],
        [RS.lance[0], 'speed', 0.2, { at: 'foes', col: '#d8faff', a: 0.3 }],
        [RS.skate[0], 'speed', 0.22, { at: 'partner', col: '#eadcff', a: 0.35 }],
        [RS.skate[4], 'speed', 0.4, { at: 'partner', col: '#eadcff', a: 0.45 }],
        [RS.ramp, 'speed', 0.45, { at: 'foes', col: '#d8faff', a: 0.45 }],
        [RS.lapKey[2], 'speed', 0.35, { at: 'partner', col: '#eadcff', a: 0.4 }],
        [RS.apex, 'impact', 0.06, { at: 'partner' }], [RS.apex + 0.06, 'speed', 0.4, { at: 'partner', col: '#eadcff' }],
        [RS.shat, 'speed', 0.4, { at: 'foes', col: '#d8faff', a: 0.4 }],
        [RS.call, 'speed', 0.35, { at: 'actor', col: '#d8faff', a: 0.4 }],
        [RS.fuse, 'speed', 0.3, { at: 'foes', col: '#d8faff', a: 0.4 }],
        [RS.back, 'speed', 0.3, { at: 'partner', col: '#eadcff', a: 0.35 }],
        [RS.dash, 'impact', 0.07, { at: 'foes' }], [RS.dash + 0.07, 'speed', 0.7, { at: 'foes', col: '#eadcff' }],
      ],
      path(A) {
        const H = A.home.partner, M = A.home.actor, P = rsSpiral(A), dv = [[0, H[0], H[1], 'cut', 0, false]];
        let x = H[0], y = H[1], up = 0;
        // skate: in a loop round the k-th: in wide from one side, through it, round out the far side and back up
        // the ice; the fifth, a spin in the middle of them
        RS.skate.forEach((T, k) => {
          if (k === 4) {
            const [mx, my] = A.mid();
            dv.push([T - 0.3, x, y, 'cut', 0, false], [T - 0.08, mx - 4, my + 4, 'io', 0, false], [T + 0.3, mx + 2, my + 4, 'lin', 0, false]);
            x = mx + 2; y = my + 4; return;
          }
          const [fx, fy] = A.foe(k), s = k % 2 ? -1 : 1;
          dv.push([T - 0.26, x, y, 'cut', 0, s < 0], [T - 0.14, fx - s * 54, fy + 10, 'io', 0, s < 0], [T + 0.04, fx - s * 2, fy + 4, 'lin', 0, s < 0], [T + 0.2, fx + s * 38, fy - 2, 'out', 0, s < 0]);
          x = fx + s * 38; y = fy - 2;
        });
        // to the foot of the ramp, and up it: round and round, a key point every 0.04 s
        const f0 = rsAt(P, 0);
        dv.push([RS.run - 0.3, x, y, 'cut', 0, false], [RS.run - 0.24, f0.x - 40, P.G + 4, 'cut', 0, false], [RS.run, f0.x, f0.y, 'lin', 0, false]);
        for (let q = RS.run + 0.04; q <= RS.top + 0.001; q += 0.04) { const p = rsAt(P, (q - RS.run) / RS.lap); dv.push([q, p.x, p.y, 'lin', p.up, p.dir < 0]); }
        // off the top: straight up, spinning, and hanging over it as it shatters
        const pt = rsAt(P, RS.laps);
        dv.push([RS.jump, pt.x, pt.y, 'lin', pt.up, false], [RS.apex, pt.x + 20, P.G, 'out', pt.up + 70, false], [RS.shat + 0.2, pt.x + 26, P.G, 'lin', pt.up + 62, false]);
        x = pt.x + 26; y = P.G; up = pt.up + 62;
        // down through: a blink to a shard beside each of them, a cut down through it and out
        RS.down.forEach((T, k) => {
          const sp = rsAt(P, RS_DOWN_S[k]), [fx, fy] = A.foe(k), fu = rsFoeUp(T + 0.06, k % A.n), s = sp.x < fx ? 1 : -1;
          dv.push([T - 0.1, x, y, 'cut', up, s < 0], [T - 0.07, sp.x, fy + 1, 'cut', sp.up, s < 0], [T + 0.06, fx, fy + 1, 'in', fu, s < 0], [T + 0.2, fx + s * 30, fy + 1, 'out', Math.max(0, fu - 16), s < 0]);
          x = fx + s * 30; y = fy + 1; up = Math.max(0, fu - 16);
        });
        // the flip back: up and away from the diamond, over and round, to hang coiled; the dash straight through its heart
        // to the ice on the far side, a skid, and home
        const L = rsDashLine(P);
        dv.push([RS.back - 0.02, x, y, 'cut', up, false], [RS.back + 0.2, (x + L.px) / 2, P.G, 'out', L.pu + 26, false], [RS.perch, L.px, P.G, 'in', L.pu, false],
          [RS.dash - 0.12, L.px - 3, P.G, 'out', L.pu + 4, false], [RS.dash, L.px, P.G, 'in', L.pu, false], [RS.dash + 0.08, L.ex, P.G + 2, 'lin', 0, false],
          [RS.dash + 0.4, L.ex + 22, P.G + 2, 'out', 0, false]);
        dv.push([RS.home, L.ex + 22, P.G + 2, 'cut', 0, true], [RS.home + 0.28, (L.ex + 22 + H[0]) / 2, (P.G + H[1]) / 2, 'out', 34, true], [RS.home + 0.6, H[0], H[1], 'in', 0, false]);
        // her: up on her pillar, and floating down when it breaks
        const mg = [[0, M[0], M[1], 'cut', 0, false], [RS.call - 0.02, M[0], M[1], 'cut', 0, false], [RS.call + 0.26, M[0], M[1], 'out', RS_PILLAR, false],
          [RS.crum, M[0], M[1], 'lin', RS_PILLAR + 4, false], [RS.crum + 0.3, M[0], M[1], 'out', RS_PILLAR + 12, false], [RS.land, M[0], M[1], 'in', 0, false]];
        return { actor: mg, partner: dv };
      },
      // his own track
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [RS.pose - 0.05, 'baG', 0.14, 'out'], [RS.pose + 0.9, 'glG', 0.3],
        // skate: low in the glide into each, a great sweep through, the follow-through; the fifth a spin
        ...RS.skate.slice(0, 4).flatMap((T, k) => [[T - 0.2, k % 2 ? 'glF' : 'gl', 0.06], [T - 0.06, k % 2 ? 'spMid' : 'swG', 0.04], [T + 0.03, k % 2 ? 'sp' : 'sw', 0.03, 'in'], [T + 0.14, k % 2 ? 'spF' : 'swF', 0.08, 'out'], [T + 0.24, 'glF', 0.06]]),
        [RS.skate[4] - 0.2, 'gl', 0.06], [RS.skate[4] - 0.08, 'rsAxA', 0.03], ...Array.from({ length: 6 }, (_, i) => [RS.skate[4] + i * 0.06, i % 2 ? 'rsAxB' : 'rsAxA', 0.02]), [RS.skate[4] + 0.38, 'axF', 0.06, 'out'],
        [RS.run - 0.3, 'glG', 0.06],
        // the laps: low in the glide, leaning into the curve, a flat cut as he comes past the front
        ...RS.lapKey.flatMap((T, n) => [[T - 0.5, n % 2 ? 'gl' : 'glF', 0.1], [T - 0.08, 'spMid', 0.04], [T + 0.02, 'sp', 0.03, 'in'], [T + 0.14, 'spF', 0.06, 'out'], [T + 0.3, 'gl', 0.1]]),
        // the leap: a crouch at the top, then up turning (spins without the art's own lift: the path lifts him)
        [RS.jump - 0.06, 'axCr', 0.04], ...Array.from({ length: 10 }, (_, i) => [RS.jump + 0.04 + i * 0.07, i % 2 ? 'rsAxB' : 'rsAxA', 0.03]), [RS.shat - 0.05, 'fxRise', 0.08, 'out'],
        // down through the shards
        ...RS.down.flatMap((T, k) => [[T - 0.07, 'fxG', 0.03], [T, 'fxDv', 0.03, 'in'], [T + 0.06, ['fxT', 'fxLo', 'fxT', 'fxLo', 'fxT'][k], 0.03, 'in'], [T + 0.2, 'fxRise', 0.06, 'out']]),
        // the flip back: a crouch, then over backwards, tucked; out of it coiled to dash, the point drawn back; through it
        // stretched long; the skid, turned to watch the shards
        [RS.back - 0.07, 'rsBfCr', 0.04], [RS.back + 0.02, 'rsBfA', 0.06, 'out'], [RS.back + 0.14, 'rsBfB', 0.08], [RS.back + 0.26, 'rsBfC', 0.08], [RS.perch - 0.04, 'rsCoil', 0.1, 'out'],
        [RS.dash - 0.03, 'rsCoil2', 0.03], [RS.dash, 'rsDash', 0.02, 'in'], [RS.dash + 0.09, 'rsSkid', 0.05, 'out'], [RS.dash + 0.45, 'rsSkid', 0.01], [RS.dash + 0.47, 'rsSkid0', 0.01],
        [RS.dash + 0.7, 'settle', 0.25], [RS.after + 0.45, 'coupFlG', 0.12], [RS.after + 0.62, 'coupFl', 0.05, 'in'], [RS.home - 0.1, 'ready', 0.2], [RS.home + 0.8, 'idle', 0.26],
      ],
      fx: (V, a, t, due) => RimeFx.act(V, a, t, due),
      land: (V, e) => RimeFx.land(V, e),
    },
  };
})();
PAIR_MOVES['mage+duelist'] = 'rimeSpiral';
// his: the flip back (roll: the whole body turned, negative head back, as the archer's Hawk Dive), coiled in the air
// to dash, stretched long through it, and the skid; his axel turns without the art's own lift (the scene's path lifts him)
if (typeof ART !== 'undefined' && ART.duelist) {
  const DP = ART.duelist.poses;
  for (const k in DP) { if (DP[k].roll === undefined) DP[k].roll = 0; if (DP[k].piv === undefined) DP[k].piv = 22; }
  const tuck = { air: 0, ffy: 10, fby: 9, ff: 5, fb: -3, drop: 4, lean: 4, tip: 10, piv: 20 };
  DP.rsBfCr = Object.assign({}, DP.lpCr, { air: 0, roll: 0 });
  DP.rsBfA = Object.assign({}, DP.lpCr, tuck, { roll: -110 });
  DP.rsBfB = Object.assign({}, DP.lpCr, tuck, { roll: -230 });
  DP.rsBfC = Object.assign({}, DP.lpCr, tuck, { ffy: 4, fby: 3, roll: -320 });
  DP.rsCoil = Object.assign({}, DP.fcLoad, { air: 0, roll: -360, ffy: 6, fby: 7, drop: 4, lean: -5, tip: -4 });
  DP.rsCoil2 = Object.assign({}, DP.rsCoil, { lean: -7, rHx: 0, rHy: -21, roll: -364 });
  DP.rsDash = Object.assign({}, DP.fcThru, { air: 0, roll: -336, ffy: 3, fby: 2 });
  DP.rsSkid = Object.assign({}, DP.dsSkid || DP.fcStop, { air: 0, roll: -360 });
  DP.rsSkid0 = Object.assign({}, DP.rsSkid, { roll: 0 });
  DP.rsAxA = Object.assign({}, DP.axA2, { air: 0 });
  DP.rsAxB = Object.assign({}, DP.axB, { air: 0 });
}
// hers: the book snapped shut, thrust down and out at them, and held after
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
    const P = A ? rsSpiral(A) : { cx: a.target.x, G: a.target.y + 2, R: 74, ry: 16 };
    // ---- the pose: the book thrown open, a great snowflake glyph spinning out on the ice under both of them; a violet
    // ribbon off his blade as he drops into his stance
    if (due('rs-pose', T0 + RS.pose)) {
      const T = T0 + RS.pose;
      Sfx.play('lance', T - t); Sfx.play('csLock', T - t + 0.05); Sfx.play('rvGlint', T - t + 0.12);
      Fx.kind('rsGlyph', { floor: true, x: Math.round((a.actor.x + p.x) / 2), y: Math.max(a.actor.y, p.y) + 2, R: 74, t0: T, life: 1.3, seed: 11 });
      Fx.kind('rsBladeRibbon', { v: dv, t0: T - 0.05, life: 1.0, w: 3 });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#e8fcff', a: 0.12 });
      V.shake = { t0: T, amp: 2 };
      V.lights.push({ x: (a.actor.x + p.x) / 2, y: a.actor.y - 10, r: 120, col: [160, 230, 255], a: 0.3, t0: T, life: 0.8 });
      Fx.kind('rsMarks', { t0: T, life: RS.dash + RS.cuts * RS.cut + 0.3 - RS.pose });
    }
    // ---- lances: thrown from her book, landing on the key
    a.blows.forEach(b => {
      const d = b.def; if (d.rsLance == null || !live(b) || !due('rs-l' + b.i, b.L - 0.17)) return;
      const T = b.L - 0.17, u = this.foeOf(S, a, d.rsLance), bk = V.bladeAt(mv);
      Sfx.play('windB', T - t);
      Fx.kind('rsLance', { x0: bk.x + 4, y0: bk.y, x1: u.x - 2, y1: u.y - 4, t0: T, fly: 0.17, life: 0.2, seed: 20 + b.i });
    });
    // ---- skate: the grooves he carves, all the way to the ramp; the ribbon off his blade; the fifth, the twister
    if (due('rs-groove', T0 + RS.skate[0] - 0.3)) {
      const T = T0 + RS.skate[0] - 0.3;
      Fx.kind('rsGroove', { floor: true, v: dv, t0: T, life: RS.run - RS.skate[0] + 1.6, until: T0 + RS.run, seed: 41 });
      Fx.kind('rsBladeRibbon', { v: dv, t0: T, life: RS.skate[4] - RS.skate[0] + 0.7, w: 3 });
    }
    a.blows.forEach(b => {
      const d = b.def; if (d.rsSkateKey == null || !live(b) || !due('rs-s' + b.i, b.L - 0.18)) return;
      Sfx.play(d.rsSkateKey === 4 ? 'windC' : 'windA', b.L - 0.18 - t);
      if (d.rsSkateKey === 4) { Fx.kind('rsTwister', { v: dv, t0: b.L - 0.1, life: 0.75, seed: 45 }); V.lights.push({ follow: dv, r: 70, col: [200, 170, 255], a: 0.12, t0: b.L - 0.1, life: 0.6 }); }
    });
    // ---- the spiral: its first lap bursting up out of the ice round them; her wind round them; then a lap with each
    // of her build keys, a beam from her book to where it rises
    const ramp = blow('rsRamp');
    if (live(ramp) && due('rs-ramp', ramp.L)) {
      const T = ramp.L;
      Sfx.play('lance', T - t); Sfx.play('rock', T - t + 0.05); Sfx.play('gust', T - t + 0.15);
      Fx.kind('rsRamp', { floor: true, P, T0, t0: T, shat: T0 + RS.shat, life: RS.shat - RS.ramp + 0.05, back: true, seed: 50 });
      Fx.kind('rsRamp', { P, T0, t0: T, shat: T0 + RS.shat, life: RS.shat - RS.ramp + 0.05, back: false, seed: 50 });
      Fx.kind('rsVortex', { P, t0: T + 0.05, life: RS.call - RS.ramp + 0.3, seed: 52 });
      Fx.kind('rsNova', { x: P.cx, y: P.G - 4, R: P.R + 50, ry: 0.3, t0: T, life: 0.5, seed: 53 });
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#e8fcff', a: 0.12 });
      V.shake = { t0: T, amp: 4 };
      V.lights.push({ x: P.cx, y: P.G - 80, r: 200, col: [150, 230, 255], a: 0.3, t0: T, life: RS.shat - RS.ramp });
    }
    a.blows.forEach(b => {
      const d = b.def; if (!d.rsBuild || !live(b) || !due('rs-b' + b.i, b.L)) return;
      const T = b.L, to = rsAt(P, d.rsBuild + 0.1);
      Sfx.play('lance', T - t); Sfx.play('rock', T - t + 0.04);
      Fx.kind('rsBeamTo', { v: mv, x1: to.x, y1: to.sy - 2, t0: T, life: 0.32, seed: 60 + b.i });
      V.lights.push({ x: to.x, y: to.sy, r: 60, col: [170, 240, 255], a: 0.35, t0: T, life: 0.3 });
    });
    // ---- up the spiral: a ribbon behind him the whole way round, and after-images of him
    if (live(ramp) && due('rs-run', T0 + RS.run)) {
      Fx.kind('rsRibbon', { v: dv, t0: T0 + RS.run, life: RS.top - RS.run + 0.7, until: T0 + RS.top + 0.05, keep: 0.7 });
      Fx.kind('rsEcho', { v: dv, t0: T0 + RS.run, life: RS.top - RS.run + 0.35, until: T0 + RS.top, every: 0.05, keep: 0.3 });
      Sfx.play('windB', RS.run - t + T0);
    }
    for (let k = 0; k < 14; k++) {
      const T = T0 + RS.run + 0.1 + k * 0.2; if (T > T0 + RS.top) break;
      if (due('rs-sp' + k, T) && k % 3 === 0) Sfx.play('windA', T - t);
    }
    // ---- the leap: a spinning star of violet round him
    if (live(ramp) && due('rs-jump', T0 + RS.jump)) {
      const T = T0 + RS.jump;
      Sfx.play('windC', T - t); Sfx.play('rvGlint', T0 + RS.apex - t);
      Fx.kind('rsStarSpin', { v: dv, t0: T + 0.04, life: RS.shat - RS.jump + 0.15, seed: 62 });
      V.lights.push({ follow: dv, r: 90, col: [200, 170, 255], a: 0.35, t0: T0 + RS.apex - 0.05, life: 0.5 });
    }
    // ---- the shatter: every bit of the spiral breaks into shards that hang there, a burst of light out of it
    const shat = blow('rsShat');
    if (live(shat) && due('rs-shat', shat.L - 0.02)) {
      const T = shat.L - 0.02;
      Sfx.play('crack', T - t); Sfx.play('lance', T - t + 0.04); Sfx.play('ultBoom', T - t + 0.06);
      a.rsShards = Fx.kind('rsShards', { P, T0, t0: T, call: T0 + RS.call, fuse: T0 + RS.fuse, life: RS.fuse - RS.shat + 0.1, seed: 70 });
      Fx.kind('rsNova', { x: P.cx, y: P.G - RS.laps * RS_LAPH / 2, R: P.R + 80, ry: 0.8, t0: T, life: 0.55, seed: 71 });
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#ffffff', a: 0.14 });
      V.shake = { t0: T, amp: 5 };
    }
    // ---- down through: a blink to the shard, the shard bursting
    a.blows.forEach(b => {
      const d = b.def; if (d.rsDown == null || !live(b) || !due('rs-d' + b.i, b.L - 0.14)) return;
      const T = b.L - 0.14, f = this.at(p, T - 0.02), to = this.at(p, T + 0.02);
      Sfx.play('brBlink', T - t);
      Fx.kind('rsBlink', { x0: f.x, y0: f.y - f.up - 20, x1: to.x, y1: to.y - to.up - 20, t0: T, life: 0.3, seed: 80 + b.i });
      Fx.kind('rsShatter', { src: [{ x: to.x, y: to.y - to.up - 16, w: 14, h: 14, n: 14 }], t0: T + 0.03, life: 0.7, seed: 85 + b.i });
    });
    // ---- the diamond: her pillar bursting up under her; the shards swirling in over them into one great diamond
    const call = blow('rsCall'), seal = blow('rsSeal'), bk = blow('rsBackKey'), dk = blow('rsDashKey');
    if (live(call) && due('rs-call', call.L - 0.02)) {
      const T = call.L - 0.02;
      Sfx.play('rock', T - t); Sfx.play('lance', T - t + 0.03); Sfx.play('gust', T - t + 0.1);
      Fx.kind('rsPillar', { v: mv, x: Math.round(a.actor.x), G: a.actor.y + 1, t0: T, burst: T0 + RS.crum, life: RS.crum - RS.call + 0.05, seed: 120 });
      a.rsHeart = Fx.kind('rsHeart', { P, T0, t0: T, fuse: T0 + RS.fuse, drop: 1e9, life: RS.dash - RS.call + 0.04, seed: 130 });
      V.shake = { t0: T, amp: 3 };
      V.lights.push({ follow: mv, r: 60, col: [160, 230, 255], a: 0.16, t0: T, life: RS.crum - RS.call });
      V.lights.push({ x: P.cx, y: P.G - RS_HEART.up, r: 110, col: [150, 220, 255], a: 0.26, t0: T + 0.2, life: RS.dash - RS.call - 0.2, grow: true });
    }
    // her book snapped shut: a snowflake of frost off it, and the diamond's faces lock, light racing round its edges
    if (live(seal) && due('rs-seal', seal.L - 0.02)) {
      const T = seal.L - 0.02;
      Sfx.play('csLock', T - t); Sfx.play('lance', T - t + 0.04); Sfx.play('rvGlint', T - t + 0.1);
      Fx.kind('rsSnap', { v: mv, t0: T, life: 0.6, seed: 180 });
      Fx.kind('rsFacet', { P, T0, t0: T + 0.03, life: RS.dash - RS.fuse, seed: 182 });
      HeroFx.flashes.push({ t0: T + 0.04, life: 0.05, col: '#e8fcff', a: 0.1 });
      V.shake = { t0: T, amp: 3 };
    }
    // his flip back: a trail of after-images over and round; light gathering on his point as he hangs there
    if (live(bk) && due('rs-back', bk.L - 0.08)) {
      const T = bk.L - 0.08;
      Sfx.play('windC', T - t); Sfx.play('windB', T - t + 0.2);
      Fx.kind('rsEcho', { v: dv, t0: T, life: RS.perch - RS.back + 0.45, until: T0 + RS.perch + 0.02, every: 0.028, keep: 0.38 });
      Fx.kind('rsCharge', { v: dv, t0: T0 + RS.perch - 0.05, life: RS.dash - RS.perch + 0.05, seed: 186 });
      V.lights.push({ follow: dv, r: 60, col: [200, 170, 255], a: 0.22, t0: T0 + RS.perch, life: RS.dash - RS.perch });
    }
    // ---- the dash: a streak of light through the diamond's heart; it bursts, its shards flying through every one of
    // them; her pillar breaking after
    if (live(dk) && due('rs-dash', dk.L - 0.01)) {
      const T = dk.L - 0.01, L = rsDashLine(P), es = this.foes(V, S), hy = rsHeartY(P, RS.dash);
      Sfx.play('brBlink', T - t); Sfx.play('crack', T - t + 0.04); Sfx.play('ultBoom', T - t + 0.05); Sfx.play('lance', T - t + 0.08);
      Fx.kind('rsDashLine', { x0: L.px, y0: P.G - L.pu - 18, x1: L.ex, y1: P.G - 16, t0: T, go: 0.08, life: 0.75, seed: 187 });
      Fx.kind('rsShatter', { src: [{ x: P.cx, y: hy, w: RS_HEART.w * 2, h: RS_HEART.h * 2, n: 70 }], t0: T + 0.045, life: 1.2, seed: 188 });
      Fx.kind('rsNova', { x: P.cx, y: hy, R: 120, ry: 0.85, t0: T + 0.045, life: 0.45, seed: 189 });
      Fx.kind('rsStorm', { P, us: es, hy, t0: T + 0.045, hit0: T0 + RS.dash + 0.1, gap: RS.cut, n: RS.cuts, life: RS.cuts * RS.cut + 0.5, seed: 190 });
      HeroFx.flashes.push({ t0: T + 0.05, life: 0.05, col: '#ffffff', a: 0.14 });
      V.shake = { t0: T + 0.05, amp: 8 };
      V.lights.push({ x: P.cx, y: hy, r: 200, col: [190, 220, 255], a: 0.32, t0: T + 0.05, life: 0.5 });
    }
    if (due('rs-crum', T0 + RS.crum)) {
      const T = T0 + RS.crum;
      if (live(dk)) {
        Sfx.play('crack', T - t); Sfx.play('lance', T - t + 0.04);
        Fx.kind('rsShatter', { src: [{ x: a.actor.x, y: a.actor.y - RS_PILLAR / 2, w: 18, h: RS_PILLAR, n: 50 }], t0: T, life: 1.2, seed: 191 });
        Fx.kind('rsGlitter', { x: P.cx - 60, y: P.G, w: 520, t0: T - 0.6, life: 2.6, seed: 195 });
      }
    }
    // ---- after: frost flicked off his blade, in a little ribbon
    if (due('rs-flick', T0 + RS.after + 0.55)) { const T = T0 + RS.after + 0.55; Sfx.play('rvGlint', T0 + RS.after + 0.62 - t); Fx.kind('rsBladeRibbon', { v: dv, t0: T, life: 0.4, w: 2 }); }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, c = this.hitOf(V, u);
    if (d.pairRune != null) {
      // a key of his: its rune over him in his violet
      const pv = V.of(a.partner), at = { x: pv.x + 2, y: pv.y + (pv.lift || 0) - 50 };
      Fx.kind('rune', { x: at.x, y: at.y, key: b.input, g, t0: T, life: 0.5, tones: RS_DUEL, seed: b.i });
      if (hit) Fx.kind('rsStar', { x: at.x, y: at.y, r: 10, col: RS_DUEL, t0: T, life: 0.25, seed: b.i });
      return;
    }
    if (d.beat) {
      // a key of hers with nothing landing: its rune off her book in frost
      const at = V.bladeAt(V.of(a.actor));
      Fx.kind('rune', { x: at.x, y: at.y - 8, key: b.input, g, t0: T, life: 0.5, tones: RS_FROST, seed: b.i });
      if (hit) Fx.kind('rsStar', { x: at.x, y: at.y - 8, r: 12, col: RS_FROST, t0: T, life: 0.25, seed: b.i });
      return;
    }
    if (!hit) return;
    if (d.rsLance != null) {
      // the lance spears the ice at its feet: a flower of crystal petals bursts up round it and holds it
      Fx.kind('rsBloom', { u, t0: T, until: a.t0 + RS.ramp + 0.05, life: RS.ramp + 0.3 - (T - a.t0), seed: 30 + b.i });
      Fx.kind('rsStar', { x: u.x, y: u.y - 6, r: 26, col: RS_FROST, t0: T, life: 0.3, seed: b.i });
      V.shake = { t0: T, amp: 2 };
      V.lights.push({ x: u.x, y: u.y - 10, r: 50, col: [170, 240, 255], a: 0.3, t0: T, life: 0.25 });
      return;
    }
    if (d.rsSkate != null) {
      // a great crescent of violet frost through it, its sides taking turns; the twister's, one through each of them
      const k = d.rsSkate, s = k % 2 ? -1 : 1;
      Fx.kind('rsCrescent', { x: c.x, y: c.y, R: k === 4 ? 26 : 34, dir: s, tilt: [-20, 25, -35, 15, 0][k] + (k === 4 ? (u.id % 3 - 1) * 40 : 0), t0: T, life: 0.45, seed: 90 + b.i + u.id });
      V.shake = { t0: T, amp: 2 };
      V.lights.push({ x: c.x, y: c.y, r: 44, col: [200, 170, 255], a: 0.25, t0: T, life: 0.18 });
      return;
    }
    if (d.rsLap != null) {
      // every lap, a ring of light cut through them all at his height (once), and a star on each
      const o = this.at(a.partner, T);
      if (!a.rsHalo) a.rsHalo = {};
      if (!a.rsHalo[d.rsLap]) {
        a.rsHalo[d.rsLap] = true;
        const S = this.scene(), A = S ? PairScene.api(S) : null, P = A ? rsSpiral(A) : { cx: u.x, G: u.y + 2, R: 74, ry: 16 };
        Fx.kind('rsHalo', { P, y: o.y - o.up - 16, t0: T, life: 0.6, n: d.rsLap, seed: 110 + d.rsLap });
        Sfx.play('csLock', 0.02);
      }
      Fx.kind('rsStar', { x: c.x, y: c.y, r: 16, col: RS_DUEL, t0: T + 0.02, life: 0.25, seed: b.i + u.id });
      return;
    }
    if (d.rsCut != null) {
      // a shard through it: a small cut at a new angle each time, a chip of ice off it
      Fx.kind('rsNick', { x: c.x + (hash2(d.rsCut, u.id, 3) - 0.5) * 22, y: c.y + (hash2(u.id, d.rsCut, 4) - 0.5) * 22, an: hash2(d.rsCut, u.id, 5) * 180, L: 14 + 9 * hash2(d.rsCut, u.id, 6), t0: T, life: 0.26, seed: d.rsCut * 7 + u.id });
      if (d.rsCut % 4 === 0) V.shake = { t0: T, amp: 2 };
      if (d.rsCut === RS.cuts - 1) { Fx.kind('rsStar', { x: c.x, y: c.y, r: 30, col: RS_FROST, t0: T, life: 0.35, seed: 9 }); V.shake = { t0: T, amp: 5 }; HeroFx.flashes.push({ t0: T, life: 0.05, col: '#e8fcff', a: 0.1 }); }
      return;
    }
    if (d.rsDown != null) {
      Fx.kind('rsXcut', { x: c.x, y: c.y, L: 46, t0: T, life: 0.5, seed: 100 + b.i });
      V.shake = { t0: T, amp: 2 };
      return;
    }
  },
};
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // ---- (v0.71.3) every effect here is this move's own
  // a key's spark: a four-point star of needles, motes flung out from it (col: the fighter's five tones)
  rsStar(q, e, u) {
    const r = e.r * (1 - easeIn(u)), C = e.col;
    for (let j = -Math.round(r); j <= Math.round(r); j++) {
      const k = 1 - Math.abs(j) / Math.max(1, r);
      q.fillStyle = k > 0.6 ? C[4] : k > 0.25 ? C[3] : C[2];
      q.fillRect(Math.round(e.x + j), Math.round(e.y), 1, 1); q.fillRect(Math.round(e.x), Math.round(e.y + j * 0.8), 1, 1);
      if (Math.abs(j) < r * 0.35) { q.fillRect(Math.round(e.x + j * 0.7), Math.round(e.y + j * 0.7), 1, 1); q.fillRect(Math.round(e.x + j * 0.7), Math.round(e.y - j * 0.7), 1, 1); }
    }
    for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + hash2(i, 1, e.seed), d = e.r * 1.4 * easeOut(u); q.fillStyle = C[i % 2 ? 3 : 4]; q.fillRect(Math.round(e.x + Math.cos(an) * d), Math.round(e.y + Math.sin(an) * d * 0.8), 1, 1); }
  },
  // the pose's glyph: a great snowflake laid flat on the ice, spinning out from under them: a ring, a hexagon, six
  // arms with branches; a white front of frost racing out past it
  rsGlyph(q, e, u, dt) {
    const R = e.R * easeOut(clamp(dt / 0.25, 0, 1)), rot = dt * 0.9, fade = clamp((u - 0.55) / 0.45, 0, 1), RY = 0.3;
    const pt = (r, an) => [e.x + Math.cos(an) * r, e.y + Math.sin(an) * r * RY];
    const dot = (x, y, c) => { if (hash2(Math.round(x), Math.round(y), e.seed) < fade) return; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
    const line = (r0, a0, r1, a1, c) => { const [x0, y0] = pt(r0, a0), [x1, y1] = pt(r1, a1), n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) dot(lerp(x0, x1, i / n), lerp(y0, y1, i / n), c); };
    for (let i = 0; i < 160; i++) { const an = i / 160 * TAU; const [x, y] = pt(R, an); dot(x, y, '#ffffff'); const [x2, y2] = pt(R - 2, an); dot(x2, y2, '#7ac8f0'); const [x3, y3] = pt(R * 0.55, an + rot); if (i % 2) dot(x3, y3, '#a8f4ee'); }
    for (let k = 0; k < 6; k++) {
      const an = rot + k * TAU / 6;
      line(R * 0.86, an, R * 0.86, an + TAU / 6, '#a8f4ee');
      line(R * 0.12, an, R * 0.98, an, '#ffffff');
      for (const [at, len] of [[0.45, 0.22], [0.7, 0.16]]) for (const s of [-1, 1]) { const [bx, by] = pt(R * at, an); const a2 = an + s * 0.7; const n = Math.round(R * len); for (let m = 0; m <= n; m++) dot(bx + Math.cos(a2) * m, by + Math.sin(a2) * m * RY, '#d8f4ff'); }
    }
    // the frost racing out past it: a dotted white front, ferns of frost behind it
    const F = R * (1 + 1.2 * easeOut(clamp(dt / 0.6, 0, 1)));
    for (let i = 0; i < 120; i++) {
      const an = i / 120 * TAU, [x, y] = pt(F, an);
      if (hash2(i, 2, e.seed) < 0.3 + fade) continue;
      dot(x, y, '#ffffff');
      const L = Math.round(3 * hash2(i, 3, e.seed)); for (let m = 1; m <= L; m++) { const [fx, fy] = pt(F - m * 2, an + (m % 2 ? 0.03 : -0.03)); dot(fx, fy, '#a8e2f0'); }
    }
  },
  // a ribbon of violet off the tip of his blade: where the tip has been in the last moment, thick and white where new
  rsBladeRibbon(q, e, u, dt, t) {
    const v = e.v; if (!v) return;
    e.pts = e.pts || [];
    if (u < 0.85) { const b = View.bladeAt(v); e.pts.push({ x: b.x, y: b.y, t }); }
    e.pts = e.pts.filter(p => t - p.t < 0.22);
    for (let i = 1; i < e.pts.length; i++) {
      const A = e.pts[i - 1], B = e.pts[i], age = (t - B.t) / 0.22, n = Math.max(1, Math.ceil(Math.hypot(B.x - A.x, B.y - A.y)));
      if (n > 70) continue;
      const w = Math.round(e.w * (1 - age));
      for (let s = 0; s <= n; s++) { const x = Math.round(lerp(A.x, B.x, s / n)), y = Math.round(lerp(A.y, B.y, s / n)); for (let j = -w; j <= w; j++) { q.fillStyle = j === 0 && age < 0.5 ? '#ffffff' : Math.abs(j) < w * 0.6 ? RS_DUEL[3] : RS_DUEL[2]; q.fillRect(x, y + j, 1, 1); } }
    }
  },
  // her lance: a long crystal javelin, white down its spine, a comet's tail of frost and a curl of snow round it
  rsLance(q, e, u, dt, t) {
    const k = clamp(dt / e.fly, 0, 1); if (k >= 1) return;
    const hx = lerp(e.x0, e.x1, k), hy = lerp(e.y0, e.y1, k) - Math.sin(k * Math.PI) * 10, an = Math.atan2(e.y1 - e.y0 - Math.cos(k * Math.PI) * 31, e.x1 - e.x0), cs = Math.cos(an), sn = Math.sin(an);
    for (let i = 0; i < 46; i++) {
      const b = i * 1.3 + hash2(i, Math.floor(t * 30), e.seed) * 4, sw = Math.sin(b * 0.3 + t * 30) * (2 + b * 0.08);
      q.globalAlpha = 0.8 * (1 - i / 46); q.fillStyle = i % 3 ? '#a8f4ee' : '#ffffff';
      q.fillRect(Math.round(hx - cs * (b + 10) - sn * sw), Math.round(hy - sn * (b + 10) + cs * sw), 1, 1);
    }
    q.globalAlpha = 1;
    const L = 13, W = 3;
    for (let j = -L; j <= L + 5; j++) {
      const w = j > L ? Math.round((L + 5 - j) / 5 * 1.5) : Math.round(W * (1 - Math.abs(j) / (L + 1)) + (j < 0 ? 0.5 : 0));
      for (let m = -w; m <= w; m++) { q.fillStyle = m === 0 ? '#ffffff' : m < 0 ? '#d8f4ff' : '#3e88b0'; q.fillRect(Math.round(hx - cs * (L - j) - sn * m), Math.round(hy - sn * (L - j) + cs * m), 1, 1); }
    }
  },
  // the flower of crystal it bursts into round the feet of the one it spears: great petals out and up, each lit on
  // one face, overshooting as they grow; it holds until her ramp, then cracks away
  rsBloom(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v || e.u.down) return;
    const T = e.t0 + dt, gone = clamp((T - e.until) / 0.25, 0, 1); if (gone >= 1) return;
    const g = dt < 0.14 ? easeOut(dt / 0.14) * 1.15 : 1.15 - 0.15 * clamp((dt - 0.14) / 0.08, 0, 1), x0 = Math.round(v.x), y0 = Math.round(v.y + (v.lift || 0) + 1);
    const A = View.artOf(e.u), sz = clamp((A.w || 40) / 40, 0.8, 1.6);
    for (let i = 0; i < 9; i++) {
      const an = (-172 + i * 20.5 + (hash2(i, 1, e.seed) - 0.5) * 8) * D2R, L = (14 + 14 * hash2(i, 2, e.seed) + (i === 4 ? 10 : 0)) * sz * g, W = 3 + Math.round(2 * hash2(i, 3, e.seed));
      const cs = Math.cos(an), sn = Math.sin(an) * 0.85;
      for (let j = 0; j < L; j++) {
        if (hash2(i, j, e.seed + 1) < gone) continue;
        const f = j / L, w = Math.round(W * (f < 0.3 ? f / 0.3 : (1 - f) / 0.7));
        for (let m = -w; m <= w; m++) { q.fillStyle = j > L - 2 || m === -w ? '#ffffff' : m < 0 ? '#d8f4ff' : m === 0 ? '#a8e2f0' : '#3e6e9a'; q.fillRect(Math.round(x0 + cs * j - sn * m * 0.9), Math.round(y0 + sn * j + cs * m * 0.4), 1, 1); }
      }
    }
    if ((Math.floor(t * 9) + e.seed) % 5 === 0) { q.fillStyle = '#ffffff'; q.fillRect(x0 - 3, y0 - Math.round(12 * sz), 3, 1); }
  },
  // the grooves his skates carve: a bright cut in the ice, dark under it, a violet glow along it while it's new, ice
  // spray kicked off where he is
  rsGroove(q, e, u, dt, t) {
    const v = e.v; if (!v) return;
    e.pts = e.pts || [];
    if (t < e.until && !(v.lift < -2) && (!e.pts.length || e.pts[e.pts.length - 1].t < t - 0.004)) e.pts.push({ x: v.x, y: v.y + 1, t });
    e.pts = e.pts.filter(p => t - p.t < 1.4);
    for (let i = 1; i < e.pts.length; i++) {
      const A = e.pts[i - 1], B = e.pts[i], age = (t - B.t) / 1.4, n = Math.max(1, Math.ceil(Math.hypot(B.x - A.x, B.y - A.y)));
      if (n > 40) continue;
      for (let s = 0; s <= n; s++) {
        const x = Math.round(lerp(A.x, B.x, s / n)), y = Math.round(lerp(A.y, B.y, s / n));
        if (hash2(x, y, e.seed) < age * 0.8) continue;
        q.fillStyle = age < 0.12 ? '#ffffff' : '#a8f4ee'; q.fillRect(x, y, 1, 1);
        q.fillStyle = '#14305a'; q.fillRect(x, y + 1, 1, 1);
        if (age < 0.35) { q.globalAlpha = 0.7 * (1 - age / 0.35); q.fillStyle = RS_DUEL[3]; q.fillRect(x, y - 1, 1, 1); q.globalAlpha = 1; }
      }
    }
    const L = e.pts[e.pts.length - 1];
    if (L && t - L.t < 0.05 && e.pts.length > 2) {
      const Pv = e.pts[e.pts.length - 3], dx = Math.sign(L.x - Pv.x) || 1;
      for (let i = 0; i < 8; i++) { const ph = (t * 7 + i / 8) % 1; q.globalAlpha = 1 - ph; q.fillStyle = i % 2 ? '#ffffff' : '#a8e2f0'; q.fillRect(Math.round(L.x - dx * ph * 16 + (hash2(i, 1, e.seed) - 0.5) * 6), Math.round(L.y - ph * 8 * hash2(i, 2, e.seed) - ph * 3), 1, 1); }
      q.globalAlpha = 1;
    }
  },
  // his crescent: a great arc of violet frost swept through it, white on its cutting edge, frost crystals growing off
  // its back as it fades, then breaking into specks
  rsCrescent(q, e, u, dt) {
    const sweep = clamp(dt / 0.07, 0, 1), fade = clamp((dt - 0.12) / (e.life - 0.12), 0, 1), tl = e.tilt * D2R, ct = Math.cos(tl), st = Math.sin(tl);
    const put = (lx, ly, c) => { const x = e.x + (lx * ct - ly * st), y = e.y + (lx * st + ly * ct); q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
    for (let i = 0; i <= 70; i++) {
      const f = i / 70; if (f > sweep) break;
      const ph = (-75 + 150 * f) * D2R, th = Math.round(7 * Math.sin(Math.PI * f) * (1 - fade * 0.7));
      for (let r = 0; r <= th; r++) {
        if (hash2(i, r, e.seed) < fade * 0.9) continue;
        const rr = e.R - r, c = r === 0 ? '#ffffff' : r < th * 0.4 ? RS_DUEL[3] : RS_DUEL[2];
        put(Math.cos(ph) * rr * e.dir, Math.sin(ph) * rr, c);
      }
      if (i % 7 === 3 && dt > 0.08) { const L = Math.round(5 * clamp((dt - 0.08) / 0.1, 0, 1) * (1 - fade)); for (let m = 1; m <= L; m++) put(Math.cos(ph) * (e.R + m) * e.dir, Math.sin(ph) * (e.R + m), m === L ? '#ffffff' : '#a8f4ee'); }
    }
    if (fade > 0.3) for (let i = 0; i < 14; i++) { const ph = (-75 + 150 * hash2(i, 1, e.seed)) * D2R, d = e.R + 14 * fade * hash2(i, 2, e.seed); q.globalAlpha = 1 - fade; put(Math.cos(ph) * d * e.dir, Math.sin(ph) * d + fade * 10, i % 2 ? RS_DUEL[3] : '#a8f4ee'); }
    q.globalAlpha = 1;
  },
  // his spin in the middle of them: a twister of frost round him, three strands winding up and out, snow flung off it
  rsTwister(q, e, u, dt, t) {
    const v = e.v; if (!v) return;
    const cx = v.x, by = v.y + (v.lift || 0) + 2, k = Math.min(1, dt / 0.12) * (u > 0.7 ? (1 - u) / 0.3 : 1), rot = dt * 26;
    for (let h = 0; h < 64; h += 2) {
      const r = 7 + h * 0.4, cols = [RS_DUEL[3], '#a8f4ee', RS_DUEL[2]];
      for (let s = 0; s < 3; s++) for (let m = 0; m < 10; m++) {
        const an = rot + s * TAU / 3 + h * 0.09 + m * 0.1, sn = Math.sin(an);
        if (hash2(h, m + s * 10, e.seed) > k) continue;
        q.globalAlpha = sn > 0 ? 0.9 : 0.35; q.fillStyle = sn > 0.85 && s === 0 ? '#ffffff' : cols[s]; q.fillRect(Math.round(cx + Math.cos(an) * r), Math.round(by - h + sn * r * 0.28), 1, 1);
      }
    }
    for (let i = 0; i < 20; i++) { const an = rot * 0.6 + i, r = 20 + ((dt * 90 + i * 7) % 50); q.globalAlpha = 0.7 * k; q.fillStyle = i % 2 ? '#e8f8ff' : RS_DUEL[3]; q.fillRect(Math.round(cx + Math.cos(an) * r), Math.round(by - 10 - (i * 3) % 50 + Math.sin(an) * r * 0.3), 1, 1); }
    q.globalAlpha = 1;
  },
  // the spiral of ice: a thick band wound round them, as much of it as stands (her keys raise it lap by lap); its top
  // lit almost white, a light running along it, its face pale blue, its underside deep, icicles and frost smoke under
  // it; where it is still rising, a burst of ice at its head. back: the half behind them (under the fighters), else
  // the half in front. At the shatter it's gone (the shards take over)
  rsRamp(q, e, u, dt, t) {
    const T = e.t0 + dt; if (T >= e.shat) return;
    const P = e.P, built = Math.min(RS.laps + 0.12, rsBuilt(T - e.T0)), step = 1 / (P.R * TAU * 1.3), rising = built < RS.laps + 0.1 && (built % 1) > 0.02 && (built % 1) < 0.99;
    const run = ((t * 1.6) % 1) * built;
    for (let s = 0; s <= built; s += step) {
      const p = rsAt(P, s); if (p.front === e.back) continue;
      const x = Math.round(p.x), y = Math.round(p.sy), side = Math.abs(Math.cos(Math.PI + s * TAU)), edge = side > 0.93, head = built - s < 0.03;
      const lit = Math.abs(s - run) < 0.03;
      q.fillStyle = head || edge || lit ? '#ffffff' : '#e4faff'; q.fillRect(x, y - 3, 1, 3);
      q.fillStyle = p.front ? '#a8e2f0' : '#7cb4d0'; q.fillRect(x, y, 1, 3);
      q.fillStyle = p.front ? '#5aa0c4' : '#3e6e9a'; q.fillRect(x, y + 3, 1, 3);
      q.fillStyle = '#1e3e66'; q.fillRect(x, y + 6, 1, 3);
      if (hash2(Math.round(s * 400), 1, e.seed) < 0.05) { q.fillStyle = '#ffffff'; q.fillRect(x, y - 3 + Math.floor(t * 3 + s * 9) % 3, 1, 1); }
      if (hash2(Math.round(s * 300), 2, e.seed) < 0.07) { const L = 2 + Math.round(hash2(Math.round(s * 300), 3, e.seed) * 7); for (let j = 0; j < L; j++) { q.fillStyle = j < L - 1 ? '#7cb4d0' : '#e4faff'; q.fillRect(x, y + 9 + j, 1, 1); } }
      if (hash2(Math.round(s * 200), 4, e.seed) < 0.03) { const ph = (t * 0.6 + hash2(Math.round(s * 200), 5, e.seed)) % 1; q.globalAlpha = 0.5 * (1 - ph); q.fillStyle = '#d8f4ff'; q.fillRect(x + Math.round(ph * 4), y + 9 + Math.round(ph * 22), 1, 1); q.globalAlpha = 1; }
    }
    if (rising || dt < RS.rise) {
      const h = rsAt(P, built); if (h.front !== e.back) {
        for (let i = 0; i < 16; i++) { const an = hash2(i, Math.floor(t * 20), e.seed) * TAU, r = 3 + 10 * hash2(i, 9, e.seed); q.fillStyle = i % 3 ? '#a8f4ee' : '#ffffff'; q.fillRect(Math.round(h.x + Math.cos(an) * r), Math.round(h.sy + Math.sin(an) * r - 3), 2, 1); }
        q.fillStyle = '#ffffff'; for (let j = -6; j <= 6; j++) { q.fillRect(Math.round(h.x + j), Math.round(h.sy - 2), 1, 1); q.fillRect(Math.round(h.x), Math.round(h.sy - 2 + j), 1, 1); }
      }
    }
  },
  // her wind holding them up: a funnel of snow streaming round and up in the middle, faint rings of it turning
  rsVortex(q, e, u, dt, t) {
    const P = e.P, k = Math.min(1, dt / 0.3) * (u > 0.92 ? (1 - u) / 0.08 : 1);
    for (let i = 0; i < 90; i++) {
      if (hash2(i, 5, e.seed) > k) continue;
      const h = (hash2(i, 4, e.seed) * 150 + t * 40) % 150, r = (0.25 + 0.35 * hash2(i, 1, e.seed)) * P.R + h * 0.2, an = t * (2.5 + 2 * hash2(i, 2, e.seed)) + hash2(i, 3, e.seed) * TAU, sn = Math.sin(an);
      q.globalAlpha = sn > 0 ? 0.8 : 0.35; q.fillStyle = i % 4 ? '#e8f8ff' : RS_FROST[3];
      const x = P.cx + Math.cos(an) * r, y = P.G - 8 - h + sn * P.ry * 0.8;
      q.fillRect(Math.round(x), Math.round(y), 1, 1); q.fillRect(Math.round(x - Math.sin(an) * 2), Math.round(y), 1, 1);
    }
    for (let j = 0; j < 3; j++) {
      const h = 30 + j * 40, r = P.R * 0.5 + h * 0.2;
      for (let m = 0; m < 40; m++) { const an = m / 40 * TAU + t * (3 - j), sn = Math.sin(an); if (m % 4 > 1) continue; q.globalAlpha = 0.3 * k * (sn > 0 ? 1 : 0.5); q.fillStyle = '#d8f4ff'; q.fillRect(Math.round(P.cx + Math.cos(an) * r), Math.round(P.G - 8 - h + sn * P.ry), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // a burst of light: rays out from the middle, white at their heads, and a broken ring at their reach
  rsNova(q, e, u) {
    const r1 = e.R * easeOut(u), r0 = e.R * 0.25 * u + 4, fade = 1 - u;
    for (let i = 0; i < 30; i++) {
      const an = i / 30 * TAU + hash2(i, 1, e.seed) * 0.15, L = r1 * (0.6 + 0.4 * hash2(i, 2, e.seed));
      for (let r = r0; r < L; r += 1) { if (hash2(i, Math.round(r), e.seed) < u * 0.8) continue; q.globalAlpha = fade; q.fillStyle = L - r < 4 ? '#ffffff' : r < L * 0.5 ? '#a8f4ee' : '#7ac8f0'; q.fillRect(Math.round(e.x + Math.cos(an) * r), Math.round(e.y + Math.sin(an) * r * e.ry), 1, 1); }
    }
    for (let i = 0; i < 90; i++) { if (hash2(i, 3, e.seed) < u) continue; const an = i / 90 * TAU; q.globalAlpha = fade; q.fillStyle = '#ffffff'; q.fillRect(Math.round(e.x + Math.cos(an) * r1), Math.round(e.y + Math.sin(an) * r1 * e.ry), 1, 1); }
    q.globalAlpha = 1;
  },
  // her beam to where the next lap rises: a jagged bolt of frost from her book, white in its core, crystals budding
  // along it
  rsBeamTo(q, e, u, dt, t) {
    const b = View.bladeAt(e.v), n = 9, j = Math.floor(t * 30), fade = 1 - easeIn(u), pts = [];
    for (let i = 0; i <= n; i++) { const k = i / n, w = i === 0 || i === n ? 0 : (hash2(i, j, e.seed) - 0.5) * 12; pts.push([lerp(b.x, e.x1, k), lerp(b.y, e.y1, k) + w]); }
    for (let i = 1; i <= n; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], m = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
      for (let s = 0; s <= m; s++) {
        const x = Math.round(lerp(x0, x1, s / m)), y = Math.round(lerp(y0, y1, s / m));
        q.globalAlpha = 0.5 * fade; q.fillStyle = '#7ac8f0'; q.fillRect(x - 1, y - 1, 3, 3);
        q.globalAlpha = fade; q.fillStyle = '#ffffff'; q.fillRect(x, y, 1, 1);
      }
      if (i % 2) { q.fillStyle = '#a8f4ee'; q.fillRect(Math.round(x1) - 2, Math.round(y1), 5, 1); q.fillRect(Math.round(x1), Math.round(y1) - 2, 1, 5); }
    }
    q.globalAlpha = 1;
  },
  // him going up the spiral: a broad ribbon behind him all the way round, white at its newest, glitter off it
  rsRibbon(q, e, u, dt, t) {
    const v = e.v; if (!v) return;
    e.pts = e.pts || [];
    if (t < e.until) e.pts.push({ x: v.x, y: v.y + (v.lift || 0) - 14, t });
    e.pts = e.pts.filter(p => t - p.t < e.keep);
    for (let i = 1; i < e.pts.length; i++) {
      const A = e.pts[i - 1], B = e.pts[i], age = (t - B.t) / e.keep, n = Math.max(1, Math.round(Math.hypot(B.x - A.x, B.y - A.y)));
      if (n > 60) continue;
      const w = Math.round(5 * (1 - age));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(lerp(A.x, B.x, s / n)), y = Math.round(lerp(A.y, B.y, s / n));
        for (let jj = -w; jj <= w; jj++) { q.fillStyle = Math.abs(jj) < 1 && age < 0.3 ? '#ffffff' : Math.abs(jj) < w * 0.5 ? RS_DUEL[3] : RS_DUEL[2]; q.fillRect(x, y + jj, 1, 1); }
        if (hash2(x, Math.floor(t * 12), 7) < 0.03) { q.fillStyle = '#ffffff'; q.fillRect(x, y - w - 2, 1, 1); }
      }
    }
  },
  // after-images of him up the spiral: his own art washed violet, a copy every few hundredths of a second, fading
  rsEcho(q, e, u, dt, t) {
    const v = e.v; if (!v || !v.p) return;
    e.c = e.c || [];
    if (t < e.until && (!e.c.length || t - e.c[e.c.length - 1].t >= e.every)) {
      const st = {}, P = Object.assign({}, v.p);
      ART.duelist.draw(P, st, { tint: { color: '#7a48e4', a: 0.6 } });
      e.c.push({ st, x: v.x, y: v.y + (v.lift || 0), flip: v.flip, t, roll: (v.p.roll || 0) * D2R, piv: v.p.piv });
    }
    e.c = e.c.filter(c => t - c.t < e.keep);
    for (const c of e.c) sprDraw(q, c.st, c.x, c.y, { alpha: 0.5 * (1 - (t - c.t) / e.keep), flip: c.flip, roll: c.roll, piv: c.piv });
  },
  // a lap's cut: a ring of light round all of them at his height, swept from the front, rays bursting off it
  rsHalo(q, e, u, dt) {
    const P = e.P, sw = clamp(dt / 0.1, 0, 1), fade = clamp((dt - 0.15) / (e.life - 0.15), 0, 1), R = P.R * 0.8, ry = P.ry * 1.2;
    for (let i = 0; i < 200; i++) {
      const f = i / 200; if (f > sw) break;
      const an = Math.PI / 2 + (e.n % 2 ? -1 : 1) * f * TAU, cs = Math.cos(an), sn = Math.sin(an);
      if (hash2(i, 1, e.seed) < fade) continue;
      for (let r = -1; r <= 1; r++) { q.fillStyle = r === 0 ? '#ffffff' : RS_DUEL[3]; q.fillRect(Math.round(P.cx + cs * (R + r)), Math.round(e.y + sn * (ry + r * 0.5)), 1, 1); }
      if (i % 12 === 0) { const L = Math.round(12 * (1 - fade)); for (let m = 2; m < L; m++) { q.fillStyle = m < 5 ? '#ffffff' : RS_DUEL[2]; q.fillRect(Math.round(P.cx + cs * (R + m)), Math.round(e.y + sn * (ry + m * 0.3)), 1, 1); } }
    }
  },
  // his spin over the top: a star of violet needles turning round him, a ring of glitter orbiting it
  rsStarSpin(q, e, u, dt, t) {
    const v = e.v; if (!v) return;
    const cx = v.x, cy = v.y + (v.lift || 0) - 18, rot = dt * 10, k = Math.min(1, dt / 0.08) * (u > 0.8 ? (1 - u) / 0.2 : 1);
    for (let n = 0; n < 8; n++) {
      const an = rot + n * TAU / 8, L = (n % 2 ? 14 : 30) * k, cs = Math.cos(an), sn = Math.sin(an);
      for (let r = 4; r < L; r++) { const f = r / L; q.fillStyle = f < 0.3 ? '#ffffff' : f < 0.7 ? RS_DUEL[3] : RS_DUEL[2]; q.fillRect(Math.round(cx + cs * r), Math.round(cy + sn * r), 1, 1); }
    }
    for (let i = 0; i < 16; i++) { const an = -rot * 0.7 + i / 16 * TAU; q.fillStyle = (i + Math.floor(t * 20)) % 3 ? RS_DUEL[3] : '#ffffff'; q.fillRect(Math.round(cx + Math.cos(an) * 22 * k), Math.round(cy + Math.sin(an) * 22 * k), 1, 1); }
  },
  // his X through one of them coming down: two long cuts, the second just after the first, frost crystals budding
  // on them, then breaking into specks
  rsXcut(q, e, u, dt) {
    const fade = clamp((dt - 0.15) / (e.life - 0.15), 0, 1);
    [[40, 0], [-40, 0.05]].forEach(([ang, d0], c) => {
      const g = clamp((dt - d0) / 0.05, 0, 1); if (g <= 0) return;
      const an = ang * D2R, cs = Math.cos(an), sn = Math.sin(an);
      for (let j = -e.L; j <= -e.L + 2 * e.L * g; j++) {
        if (hash2(j + 50, c, e.seed) < fade) continue;
        const k = 1 - Math.abs(j) / e.L, w = Math.round(2 * k * (1 - fade * 0.6));
        for (let m = -w; m <= w; m++) { q.fillStyle = m === 0 ? '#ffffff' : RS_DUEL[Math.abs(m) === w ? 2 : 3]; q.fillRect(Math.round(e.x + cs * j - sn * m), Math.round(e.y + sn * j + cs * m), 1, 1); }
        if ((j + 40) % 9 === 0 && dt > 0.08) { q.fillStyle = '#a8f4ee'; q.fillRect(Math.round(e.x + cs * j - sn * (w + 2)), Math.round(e.y + sn * j + cs * (w + 2)), 1, 1); q.fillRect(Math.round(e.x + cs * j + sn * (w + 2)), Math.round(e.y + sn * j - cs * (w + 2)), 1, 1); }
      }
    });
  },
  // ---- (v0.71.4) the diamond and the dash
  // her book shut and the diamond locked whole: light racing round its edges and down its ridges from the top, a star
  // at its heart, a ring thrown out round it; its edges stay lit, a glint running round them now and then
  rsFacet(q, e, u, dt, t) {
    const P = e.P, cx = Math.round(P.cx), cy = rsHeartY(P, e.t0 + dt - e.T0), W = RS_HEART.w, H = RS_HEART.h, m = 0.38;
    const V6 = [[0, -H], [W, -H * m], [W, H * m], [0, H], [-W, H * m], [-W, -H * m]];
    const paths = [[V6[0], V6[1], V6[2], V6[3]], [V6[0], V6[5], V6[4], V6[3]], [V6[0], [-0.25 * W, -H * m], [-0.25 * W, H * m], V6[3]], [V6[0], [0.35 * W, -H * m], [0.35 * W, H * m], V6[3]]];
    const run = clamp(dt / 0.22, 0, 1), glint = (dt * 0.9) % 1;
    paths.forEach((pp, pi) => {
      const seg = []; let tot = 0;
      for (let i = 1; i < pp.length; i++) { const l = Math.hypot(pp[i][0] - pp[i - 1][0], pp[i][1] - pp[i - 1][1]); seg.push(l); tot += l; }
      let acc = 0;
      for (let i = 1; i < pp.length; i++) {
        const n = Math.ceil(seg[i - 1]);
        for (let s = 0; s <= n; s++) {
          const f = (acc + s) / tot; if (f > run) break;
          const x = cx + lerp(pp[i - 1][0], pp[i][0], s / n), y = cy + lerp(pp[i - 1][1], pp[i][1], s / n);
          const head = run < 1 && run - f < 0.08, gl = pi < 2 && Math.abs(f - glint) < 0.05;
          q.globalAlpha = head || gl ? 1 : pi < 2 ? 0.85 : 0.5; q.fillStyle = head || gl || pi < 2 ? '#ffffff' : '#d8f4ff';
          q.fillRect(Math.round(x), Math.round(y), 1, 1);
          if (head) { q.fillStyle = '#a8f4ee'; q.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); q.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); }
        }
        acc += seg[i - 1];
      }
    });
    q.globalAlpha = 1;
    if (dt > 0.18 && dt < 0.6) {
      const k = (dt - 0.18) / 0.42, r = 4 + 26 * (1 - k);
      for (let j = -Math.round(r); j <= Math.round(r); j++) { const w = 1 - Math.abs(j) / r; q.globalAlpha = 1 - k; q.fillStyle = w > 0.5 ? '#ffffff' : '#a8f4ee'; q.fillRect(cx + j, Math.round(cy), 1, 1); q.fillRect(cx, Math.round(cy + j * 1.3), 1, 1); }
      const R = 20 + 70 * easeOut(k);
      for (let i = 0; i < 80; i++) { if (hash2(i, 1, e.seed) < k) continue; const an = i / 80 * TAU; q.fillStyle = i % 3 ? '#d8f4ff' : '#ffffff'; q.fillRect(Math.round(cx + Math.cos(an) * R), Math.round(cy + Math.sin(an) * R * 0.45), 1, 1); }
      q.globalAlpha = 1;
    }
  },
  // light gathering on his point as he hangs coiled: violet streaks drawn in to it from all round, a star at the tip
  // swelling and flickering, a ring closing on it
  rsCharge(q, e, u, dt, t) {
    const v = e.v; if (!v) return;
    const b = View.bladeAt(v), k = clamp(dt / (e.life * 0.9), 0, 1);
    for (let i = 0; i < 14; i++) {
      const an = hash2(i, 1, e.seed) * TAU, ph = (dt * 3.2 + hash2(i, 2, e.seed)) % 1, r0 = 46 * (1 - ph) + 4, L = 10 * (1 - ph) + 2;
      for (let s = 0; s < L; s++) { const r = r0 + s; q.globalAlpha = (1 - s / L) * (0.4 + 0.6 * ph); q.fillStyle = s < 2 ? '#ffffff' : i % 2 ? RS_DUEL[3] : RS_DUEL[2]; q.fillRect(Math.round(b.x + Math.cos(an) * r), Math.round(b.y + Math.sin(an) * r), 1, 1); }
    }
    q.globalAlpha = 1;
    const R = Math.round(2 + 7 * k + ((Math.floor(t * 24) % 2) ? 1 : 0));
    for (let j = -R; j <= R; j++) { const w = 1 - Math.abs(j) / (R + 1); q.fillStyle = w > 0.6 ? '#ffffff' : RS_DUEL[3]; q.fillRect(Math.round(b.x + j), Math.round(b.y), 1, 1); q.fillRect(Math.round(b.x), Math.round(b.y + j), 1, 1); }
    const rr = 30 * (1 - ((dt * 2.5) % 1));
    for (let i = 0; i < 36; i++) { if (i % 3 === 2) continue; const an = i / 36 * TAU + dt * 4; q.globalAlpha = 0.6; q.fillStyle = RS_DUEL[3]; q.fillRect(Math.round(b.x + Math.cos(an) * rr), Math.round(b.y + Math.sin(an) * rr), 1, 1); }
    q.globalAlpha = 1;
  },
  // the dash: a streak of light drawn straight through, its head where he is, white in its core, violet out from it;
  // frost stars bursting along it; then breaking up into dashes
  rsDashLine(q, e, u, dt) {
    const k = clamp(dt / e.go, 0, 1), dx = e.x1 - e.x0, dy = e.y1 - e.y0, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    const fade = clamp((dt - e.go - 0.1) / (e.life - e.go - 0.1), 0, 1), n = Math.ceil(len * k);
    for (let s = 0; s <= n; s++) {
      const f = s / len, x = e.x0 + dx * f, y = e.y0 + dy * f;
      if (hash2(s >> 3, 1, e.seed) < fade * 1.2 - 0.1) continue;
      const w = Math.round((5 - 3 * fade) * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, f / Math.max(k, 0.01)))));
      for (let m = -w; m <= w; m++) {
        const am = Math.abs(m); q.fillStyle = am === 0 ? '#ffffff' : am <= w * 0.45 ? RS_DUEL[3] : am < w ? RS_DUEL[2] : RS_DUEL[1];
        q.fillRect(Math.round(x + nx * m), Math.round(y + ny * m), 1, 1);
      }
    }
    if (dt > e.go * 0.5) for (let i = 0; i < 9; i++) {
      const f = (i + 0.5) / 9, x = e.x0 + dx * f, y = e.y0 + dy * f, a = clamp((dt - e.go * f) / 0.06, 0, 1) * (1 - fade), r = Math.round((4 + 4 * hash2(i, 2, e.seed)) * a);
      if (r < 1) continue;
      q.fillStyle = '#ffffff'; for (let j = -r; j <= r; j++) { q.fillRect(Math.round(x + j), Math.round(y), 1, 1); q.fillRect(Math.round(x), Math.round(y + j), 1, 1); }
      q.fillStyle = '#a8f4ee'; q.fillRect(Math.round(x - r * 0.6), Math.round(y - r * 0.6), 1, 1); q.fillRect(Math.round(x + r * 0.6), Math.round(y + r * 0.6), 1, 1);
    }
  },
  // the diamond's shards flying through them: thin blades of ice thrown from where it burst, each aimed through one of
  // them and on out past, a cold streak behind each; flowing out the whole time the cuts land
  rsStorm(q, e, u, dt, t) {
    const us = e.us.filter(x => x); if (!us.length) return;
    const N = 110, span = e.n * e.gap, P = e.P;
    for (let i = 0; i < N; i++) {
      const h1 = hash2(i, 1, e.seed), h2 = hash2(i, 2, e.seed), h3 = hash2(i, 3, e.seed);
      const ts = (i < 24 ? 0.02 * h1 : 0.05 + (i - 24) / (N - 24) * span) , age = dt - ts; if (age < 0) continue;
      const tu = us[i % us.length], tv = View.of(tu); if (!tv) continue;
      const A = View.artOf(tu), tx = tu.x - (A.hitX || 5) + (h2 - 0.5) * 28, ty = tu.y - (A.hitY || 25) + (tv.lift || 0) + (h3 - 0.5) * 30;
      const sx = P.cx + (h1 - 0.5) * RS_HEART.w * 2, sy = e.hy + (h2 - 0.5) * RS_HEART.h * 1.4;
      const ddx = tx - sx, ddy = ty - sy, D = Math.hypot(ddx, ddy) || 1, ux = ddx / D, uy = ddy / D, sp = 620 + 260 * h3, d = age * sp;
      if (d > D + 140) continue;
      const x = sx + ux * d, y = sy + uy * d, a = d > D ? 1 - (d - D) / 140 : 1, L = 10 + Math.round(9 * h2);
      for (let j = 0; j < 26; j++) { if (j * 1.6 > d) break; q.globalAlpha = 0.65 * a * (1 - j / 26); q.fillStyle = j % 2 ? '#a8e2f0' : '#d8f4ff'; q.fillRect(Math.round(x - ux * (L + j * 1.6)), Math.round(y - uy * (L + j * 1.6)), 1, 1); }
      q.globalAlpha = a;
      for (let j = 0; j <= L; j++) {
        const w = j < L * 0.6 ? 1 : 0, px = x - ux * j, py = y - uy * j;
        q.fillStyle = j < 2 ? '#ffffff' : '#d8f4ff'; q.fillRect(Math.round(px), Math.round(py), 1, 1);
        if (w) { q.fillStyle = '#5aa0c4'; q.fillRect(Math.round(px - uy), Math.round(py + ux), 1, 1); q.fillStyle = '#ffffff'; q.fillRect(Math.round(px + uy), Math.round(py - ux), 1, 1); }
      }
      if (Math.abs(d - D) < 10) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(tx) - 2, Math.round(ty), 5, 1); q.fillRect(Math.round(tx), Math.round(ty) - 2, 1, 5); }
    }
    q.globalAlpha = 1;
  },
  // a shard's cut through one of them: a short line at its own angle, white in its core, cold at its edges, opening
  // fast and gone, two chips of ice flung off
  rsNick(q, e, u, dt) {
    const an = e.an * D2R, cs = Math.cos(an), sn = Math.sin(an), g = clamp(dt / 0.04, 0, 1), f = clamp((dt - 0.06) / (e.life - 0.06), 0, 1);
    for (let j = -e.L; j <= -e.L + 2 * e.L * g; j++) {
      if (hash2(j + 40, 1, e.seed) < f) continue;
      const w = Math.abs(j) < e.L * 0.6 && f < 0.6 ? 1 : 0;
      for (let m = -w; m <= w; m++) { q.fillStyle = m === 0 ? '#ffffff' : m < 0 ? '#a8f4ee' : RS_DUEL[3]; q.fillRect(Math.round(e.x + cs * j - sn * m), Math.round(e.y + sn * j + cs * m), 1, 1); }
    }
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, d = 4 + dt * 70; q.globalAlpha = 1 - f; q.fillStyle = '#d8f4ff'; q.fillRect(Math.round(e.x - sn * s * d), Math.round(e.y + cs * s * d + dt * dt * 200), 2, 1); }
    q.globalAlpha = 1;
  },
  // ---- kept from v0.71.2: the shards, and the finale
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
