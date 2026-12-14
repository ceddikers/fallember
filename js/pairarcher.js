'use strict';
// SUNFALL (v0.70.0), the hero and the archer: their pair move, learned in their third bond talk (js/bonds.js). It plays
// as a scene on the Cloud Sea (js/pairfields2.js), through js/pairscene.js, with effects of its own here. The user
// picked it from plan 26's round-two ideas: "Above the clouds at dawn, on a floating ledge of rock. She shoots one arrow
// straight up. He leaps after it and cuts it at the top: it catches his fire and bursts into a hundred burning arrows.
// The camera looks straight down from above the arrows, the enemies tiny below, as the rain falls (v0.70.10: he hops
// down from arrow to arrow in that shot, smaller each time). He drops through the
// rain, knocking burning arrows into the enemies with his sword as they pass him. She draws her last arrow and he lays
// his blade along it. It catches his fire, she lets go, and it flies as a firebird as big as the screen."
//
//   the pose       her bow up over her head, his sword up; SUN in her green, FALL in his fire.
//   her moment     two shots, each held and let go (her charge to perfect): one standing, one from a knee. Each pins an
//                  enemy with a gold arrow.
//   his moment     three cuts through the pinned ones; each cut lights her arrow in it and it bursts.
//   together       she shoots straight up; he leaps after it and cuts it at the top: a hundred burning arrows. The
//                  camera goes over the top of them, looking straight down (m.pair.overlay), as they fall. Back at the
//                  side: he drops through the rain, three cuts knocking arrows into them; lands.
//   the firebird   he hops back to her; his press lays his burning blade along her drawn arrow; her last release, and
//                  it flies as a firebird through all of them.

const SU = {
  pose: 4.1, shot: [5.6, 6.7], pin: 0.16, cut: [7.75, 8.35, 8.95], launch: 9.95, up: 10.35, leap: 10.55, top: 11.35,
  split: 11.45, turn: 12.1, td0: 12.3, td1: 13.8, rain: [13.95, 14.15, 14.35, 14.55, 14.75, 14.95, 15.15, 15.35], fall: [13.95, 14.1, 14.25, 14.4, 14.55, 14.7, 14.85, 15.0, 15.15, 15.3, 15.45],
  land: 15.8, far: 16.05, dash: 16.18, ret: 16.42, beside: 16.75, light: 17.1, last: 18.05, go: 18.4, off: 18.64, bird: 18.76, boom: 19.08, finish: 21.2,
};
const SU_GOLD = ['#5a2a10', '#c8601a', '#ffb040', '#ffe090', '#fffbe8'];
const SU_GREEN = ['#122010', '#25421a', '#46a42c', '#a8e070', '#f4ffd8'];
const SU_SPARK = [SU_GOLD[4], SU_GOLD[3], SU_GOLD[2]];
const SU_FIRE = typeof EMB !== 'undefined' ? [EMB[5], EMB[4], EMB[3]] : ['#fff4c0', '#ffc860', '#ff7a2a'];
// his cuts as he comes down through the rain, one off each arrow he lands on, round and round
const SU_HOP = [
  [[-0.06, 'flG', 0.03], [0, 'fl1', 0.03, 'in'], [0.08, 'fl1h', 0.05, 'out']],
  [[-0.06, 'flG', 0.03], [0, 'fl2', 0.03, 'in'], [0.08, 'fl2h', 0.05, 'out']],
  [[-0.06, 'flG', 0.03], [0, 'fl3', 0.03, 'in'], [0.08, 'fl3h', 0.05, 'out']],
  [[-0.06, 'flG', 0.03], [0, 'fl4', 0.03, 'in'], [0.08, 'fl4h', 0.05, 'out']],
];

// (v0.70.11, the user: "make him look like hes jumping with an animation") his key poses in the shot from above, as
// seen from over his back: the dive (sword out ahead, legs streaming back), the crouch on an arrow (knees out, sword low
// to the side, a hand down), the tuck in mid-air (knees pulled in, sword cocked back, coat flared) and the reach for the
// next arrow (legs coming down under him, arms out for balance). Blended between, never snapped (SunFx.hopPose).
const SU_DIVE = {
  stretch: { bBx: 10, bBy: -19, bTx: 17, bTy: -47, sEx: 8, sEy: -12.5, sHx: 9.5, sHy: -16.5, fEx: -12, fEy: -4.5, fHx: -16.5, fHy: -7.5, lKx: -4.1, lKy: 12.5, lFx: -6, lFy: 23, rKx: 7.4, rKy: 13, rFx: 8, rFy: 18.4, tl: 1, ts: 1, sc: 1, hb: 0, sq: 1.06 },
  crouch: { bBx: 12.5, bBy: 0.5, bTx: 31, bTy: 8, sEx: 9, sEy: -4, sHx: 11, sHy: 0, fEx: -9, fEy: -2, fHx: -9.5, fHy: 4, lKx: -8.5, lKy: 1.5, lFx: -6.5, lFy: 8, rKx: 8.5, rKy: 1.5, rFx: 6.5, rFy: 8, tl: 0.5, ts: 1.35, sc: 0.55, hb: 1, sq: 1 },
  // the wind-up: bent right forward over his knees, head and shoulders out ahead, both arms swung back behind him
  wind: { bBx: 10, bBy: 7, bTx: 19, bTy: 27, sEx: 8.5, sEy: -1, sHx: 9.5, sHy: 5, fEx: -8.5, fEy: 0, fHx: -8, fHy: 6.5, lKx: -9.5, lKy: 0, lFx: -7, lFy: 7.5, rKx: 9.5, rKy: 0, rFx: 7, rFy: 7.5, tl: 0.42, ts: 1.45, sc: 0.45, hb: 5, sq: 0.9 },
  // the landing: knees giving, wider, the body dropping over them
  absorb: { bBx: 14, bBy: 2.5, bTx: 32, bTy: 12, sEx: 9.5, sEy: -2.5, sHx: 12, sHy: 2, fEx: -10, fEy: -1, fHx: -11, fHy: 5, lKx: -10, lKy: 2.5, lFx: -7, lFy: 8.5, rKx: 10, rKy: 2.5, rFx: 7, rFy: 8.5, tl: 0.48, ts: 1.5, sc: 0.5, hb: 3, sq: 0.92 },
  tuck: { bBx: 13, bBy: -11.5, bTx: 25, bTy: -33, sEx: 8.5, sEy: -6, sHx: 12, sHy: -10, fEx: -11, fEy: -9, fHx: -15, fHy: -13, lKx: -3.5, lKy: 3, lFx: -4, lFy: 7, rKx: 3.5, rKy: 3, rFx: 4, rFy: 7, tl: 1.15, ts: 1.5, sc: 1.1, hb: -1, sq: 0.98 },
  reach: { bBx: 16.5, bBy: -6, bTx: 35, bTy: -13, sEx: 10, sEy: -7, sHx: 14.5, sHy: -5.5, fEx: -11, fEy: -6, fHx: -16, fHy: -3, lKx: -5.5, lKy: 9, lFx: -5.5, lFy: 14, rKx: 5.5, rKy: 9, rFx: 5.5, rFy: 14, tl: 0.85, ts: 1.25, sc: 0.8, hb: 0, sq: 1 },
};
const SU_RIDE = 0.2;          // (v0.70.12) how long he is on each arrow in the shot from above
const suBlend = (a, b, m) => { const o = {}, k = m * m * (3 - 2 * m); for (const n in a) o[n] = a[n] + (b[n] - a[n]) * k; return o; };

MOVES.sunfall = (function () {
  const B = [];
  // her two shots: a key each, like every pair move's keys (v0.70.2, the user: "the same QTE ... QWERASDF ... instead
  // of holding"); its key comes up over her, the arrow landing on its own
  SU.shot.forEach((at, k) => {
    B.push({ at, input: 'press', beat: true, wt: 0, wind: k ? -0.6 : -0.7, sfx: 'draw', pairRune: k, sfDraw: true, sfShot: k, keys: [] });
    B.push({ at: at + SU.pin, input: 'auto', partner: true, from: B.length - 1, hop: k, wt: 3, str: 0.7, sfPin: k, keys: [] });
  });
  // his three cuts through them
  SU.cut.forEach((at, k) => B.push({ at, input: 'press', hop: k, wt: 5, str: 0.75, mag: 0.2, wind: -0.14, sfx: 'windA', sfCut: k, keys: CF_CUT[k].slice(k ? 0 : 0) }));
  // the arrow straight up, and his cut at the top of his leap that splits it into a hundred
  const up = B.length;
  B.push({ at: SU.up, input: 'press', beat: true, wt: 0, wind: -0.75, sfx: 'draw', pairRune: 2, sfDraw: true, sfUp: true, keys: [] });
  const split = B.length;
  B.push({ at: SU.split, input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'windB', sfSplit: true,
    keys: [[SU.launch - 0.4 - SU.split, 'dash', 0.08], [SU.leap - 0.06 - SU.split, 'ulLow', 0.06], [SU.leap - SU.split, 'ulUp', 0.1, 'out'], [-0.3, 'ulHang', 0.12],
      [-0.1, 'gatherB', 0.06], [0, 'cutB', 0.04, 'in'], [0.14, 'followB', 0.12, 'out'], [0.45, 'ulHang', 0.2]] });
  // the rain, on her stats and as good as the arrow it came from; and (v0.70.2, the user: "many more rapid slices that
  // don't need the presses ... hopping from arrow to arrow") him coming down through it on his own, a cut off every
  // burning arrow he lands on, each one knocked down into them, as good as his split
  const ev = [...SU.rain.map((at, i) => ({ at, r: i })), ...SU.fall.map((at, i) => ({ at, f: i }))].sort((p, q) => p.at - q.at);
  for (const e of ev) {
    if (e.r != null) B.push({ at: e.at, input: 'auto', partner: true, from: up, hop: e.r, wt: 1.5, str: 0.3, el: 'fire', sfRain: e.r, keys: [] });
    else B.push({ at: e.at, input: 'auto', from: split, hop: e.f, wt: 1.5, str: 0.35, el: 'fire', sfBat: e.f, keys: SU_HOP[e.f % SU_HOP.length].concat(e.f === SU.fall.length - 1 ? [[SU.land - e.at, 'settle', 0.1, 'out']] : []) });
  }
  // (v0.70.3, the user: "a slash from the furthest right enemy that brings him back to the archer") from the last arrow
  // he jumps past the far one, turns, and cuts back through all of them in one dash, right to her side; they burn a
  // beat after he stops
  B.push({ at: SU.ret, input: 'auto', from: split, hop: 0, all: true, wt: 4, str: 0.9, el: 'fire', sfRet: true,
    keys: [[SU.far - 0.18 - SU.ret, 'hop', 0.06], [SU.far - SU.ret, 'gatherB', 0.08, 'out'], [SU.dash - SU.ret, 'cutB', 0.03, 'in'], [SU.dash + 0.12 - SU.ret, 'followB', 0.08, 'out'], [SU.beside - SU.ret, 'settle', 0.12, 'in']] });
  // the firebird: his blade laid along her arrow (his press), her last release; it goes through all of them, and his
  // fire goes off on each as it passes
  const light = B.length;
  B.push({ at: SU.light, input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'ignite', sfLight: true,
    keys: [[SU.beside + 0.05 - SU.light, 'brDartB', 0.2, 'out']] });          // (v0.70.8) turned to her, his blade held level along her arrow, its tip at the arrowhead
  const last = B.length;
  // (v0.70.1, the user: "i want him to fly with the phoenix") as she lets go he jumps on its back and rides it up over
  // the field and down into them, leaps off just before it hits, and comes down through its fire with one cut
  B.push({ at: SU.last, input: 'press', beat: true, wt: 0, wind: -0.85, sfx: 'draw', pairRune: 3, sfDraw: true, sfLast: true,
    keys: [[0, 'ulLow', 0.04, 'in'], [0.07, 'ulUp', 0.07, 'out'], [0.2, 'fl5C', 0.1, 'out'], [SU.off - SU.last, 'ulHang', 0.08, 'out']] });
  B.push({ at: SU.bird, input: 'auto', partner: true, from: last, hop: 0, all: true, wt: 18, str: 3.0, el: 'fire', sfBird: true, keys: [[0, 'ulCoil', 0.1, 'out']] });
  B.push({ at: SU.boom, input: 'auto', from: light, hop: 0, all: true, wt: 8, str: 1.6, mag: 0.6, el: 'fire', sfBoom: true, keys: [[-0.05, 'ulSlam', 0.05, 'in'], [0.12, 'ulSlamF', 0.12, 'out'], [0.9, 'settle', 0.2]] });
  return {
    name: 'Sunfall', who: 'hero', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: 'spell', charged: true, el: 'fire', hops: true,
    hint: "With Tess. Her keys for her shots; your cuts; her shot up, your cut at the top; light her last arrow; her last key.",
    note: "Needs both ultimate rings full, and empties them. Once a fight. Takes Tess's turn too. Both must be in the front three.",
    qte: { groups: [[0], [1], [2, 3, 4], [5], [6], [7], [8]] },
    lead: [[0.14, 'ulCall', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [SU.pose, 'ulCall', 0.16, 'out'], [SU.pose + 0.9, 'ready', 0.3]],
    blows: B,
    tail: [[0.75, 'settle', 0.2], [1.05, 'idle', 0.12]], end: 0.9,
    pair: { who: 'archer', area: 'cloudsea', portAt: 1.05, bannerOut: 1.0, finish: SU.finish,
      place: { actor: [252, 292], partner: [188, 282] },
      lines: [[2.5, 'archer', 'One arrow. You light it.', 1.0], [3.4, 'hero', 'Just one?', 0.6], [SU.split + 0.3, 'archer', 'Now it\'s a hundred.', 0.9]],
      title: [SU.pose + 0.05, [['SUN', 'archer'], ['FALL', 'hero']], 1.0],
      slow: [[SU.split - 0.04, 0.8, 0.4], [SU.last - 0.03, 0.3, 0.45], [SU.bird - 0.03, 0.12, 0.45], [SU.boom - 0.03, 0.2, 0.3]],
      cutins: [[SU.split - 0.2, 'hero', 0.6, { y: 236, side: 1 }], [SU.last - 0.45, 'archer', 0.75, { y: 44, side: -1 }]],
      overlay: (t, q, S) => SunFx.topDown(t, q, S),
      // the stage dims as she draws her last arrow, so the firebird burns against it; back as it bursts
      dim: q => 0.55 * smooth(clamp((q - SU.last + 0.6) / 0.3, 0, 1)) * (1 - smooth(clamp((q - SU.bird) / 0.25, 0, 1))),
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [SU.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
        [SU.shot[0] - 0.8, 'partner', 2.2, 0.25, 0.04],          // her draw, close
        [SU.shot[0] + 0.05, 'wide', 1.35, 0.15],
        [SU.shot[1] - 0.6, 'partnerUp', 2.5, 0.2, 0.04],
        [SU.shot[1] + 0.08, 'foes', 1.6, 0.15],
        [SU.cut[0] - 0.25, 'foes', 1.6, 0.15, 0.03],
        [SU.cut[2] - 0.15, 'foes', 1.9, 0.1, 0.05],
        [SU.up - 0.6, 'partner', 2.3, 0.25, 0.04],          // her arrow up
        [SU.leap - 0.05, 'actorUp', 1.7, 0.2, 0.05],
        [SU.top - 0.3, 'actorUp', 2.4, 0.2, 0.08],          // the split, close
        [SU.split + 0.06, 'actorUp', 1.45, 0.3, 0.05, { dy: -34 }],     // out, for the sun of arrows round him
        [SU.td1, 'foes', 1.3, 0, 0.04],                     // back at the side for the rain
        [SU.fall[2], 'foes', 1.45, 0.45, 0.03, { dy: -40 }],     // him hopping down the arrows
        [SU.land - 0.1, 'foes', 1.4, 0.2],
        [SU.far - 0.05, 'wide', 1.2, 0.15, 0.02],            // the cut back through all of them to her
        [SU.beside - 0.05, 'pair', 2.3, 0.3, 0.03],
        [SU.last - 0.5, 'partner', 2.8, 0.2, 0.06],          // the blade along her arrow
        [SU.last + 0.04, 'wide', 1.15, 0.1, 0.02],          // the firebird leaving her bow
        [SU.last + 0.16, 'actorUp', 2.1, 0.15, 0.03],       // him on its back as it spreads its wings
        [SU.go - 0.02, 'wide', 1.15, 0.05, 0.05],           // (v0.70.3, the user: "a straight ... super fast shot forward")
        [SU.off - 0.04, 'foes', 1.45, 0.1, 0.05],            // into them
        [SU.boom + 0.9, 'wide', 1.12, 0.5],
      ],
      frames: [
        [SU.shot[0], 'speed', 0.25, { at: 'partner', col: '#ffe090', a: 0.35 }],
        [SU.shot[1], 'speed', 0.25, { at: 'partner', col: '#ffe090', a: 0.35 }],
        [SU.cut[2], 'speed', 0.3, { at: 'foes', col: '#ffd890', a: 0.4 }],
        [SU.leap, 'speed', 0.4, { at: 'actor', col: '#fff0d0', a: 0.4 }],
        [SU.split, 'impact', 0.03, { at: 'actor' }], [SU.split + 0.03, 'speed', 0.5, { at: 'actor', col: '#ffe090' }],
        [SU.land, 'speed', 0.3, { at: 'foes', col: '#ffd890', a: 0.4 }],
        [SU.dash, 'speed', 0.35, { at: 'foes', col: '#ffd890', a: 0.45 }],
        [SU.last, 'speed', 0.5, { at: 'partner', col: '#ffe090', a: 0.5 }],
        [SU.go, 'speed', 0.45, { at: 'actor', col: '#fff0d0', a: 0.55 }],
        [SU.bird, 'impact', 0.035, { at: 'foes' }], [SU.bird + 0.035, 'speed', 0.5, { at: 'foes', col: '#fff0d0' }],
        [SU.boom, 'impact', 0.04, { at: 'foes' }], [SU.boom + 0.04, 'speed', 0.5, { at: 'foes', col: '#ffd890' }],
      ],
      // where he perches for the k-th cut on the way down: on an arrow beside one of them, the sides taking turns, lower
      // each time (one enemy: round and round it)
      hopAt(A, k) {
        const [fx] = A.foe(k), side = k % 2 ? 1 : -1, n = SU.fall.length;
        return { x: fx + side * (26 + 10 * (k % 3)) - 4, up: Math.round(lerp(170, 30, k / (n - 1))), flip: side > 0 };
      },
      path(A) {
        const H = A.home.actor, M = A.home.partner, hv = [[0, H[0], H[1], 'cut', 0, false]];
        let hx = H[0], hy = H[1];
        SU.cut.forEach((T, k) => {
          const [fx, fy] = A.foe(k);
          hv.push([T - 0.3, hx, hy, 'cut', 0, false], [T - 0.03, fx - 40, fy + 2, 'in', 0, false], [T + 0.2, fx - 32, fy + 2, 'out', 0, false]);
          hx = fx - 32; hy = fy + 2;
        });
        // back out to take off, then up after her arrow; over the top while the camera looks down
        const [mx, my] = A.mid(), LX = 336, LY = 292;
        hv.push([SU.launch - 0.4, hx, hy, 'cut', 0, true], [SU.launch, LX, LY, 'io', 0, false]);
        hv.push([SU.leap, LX, LY, 'cut', 0, false], [SU.top, mx - 70, my, 'out', 168, false], [SU.split + 0.2, mx - 65, my, 'out', 172, false], [SU.td0, mx - 63, my, 'lin', 176, false]);
        // down through the rain past each of them, and the landing among them
        const f = [0, 1, 2].map(k => A.foe(k));
        // (v0.70.2) from arrow to arrow, round them and down: each hop to the next arrow, a cut off it, on to the next
        hv.push([SU.td1 + 0.04, f[0][0] - 46, my + 20, 'cut', 180, false]);
        SU.fall.forEach((T, k) => { const p = this.hopAt(A, k); hv.push([T - 0.08, p.x, my + 20, 'out', p.up, p.flip], [T + 0.05, p.x + (p.flip ? -4 : 4), my + 20, 'lin', p.up - 2, p.flip]); });
        hv.push([SU.land, mx + 4, my + 2, 'in', 0, false]);
        // (v0.70.3) over the far one, then the cut back through all of them to her side; (v0.70.8) he stays turned to her there, to lay his blade along her arrow
        const BX = M[0] + 35, BY = M[1] + 1, FR = Math.max(...[0, 1, 2].map(k => A.foe(k)[0])) + 38;
        hv.push([SU.far - 0.2, mx + 4, my + 2, 'cut', 0, false], [SU.far - 0.08, (mx + FR) / 2 + 10, my + 2, 'out', 52, false], [SU.far, FR, my + 2, 'in', 0, true]);
        hv.push([SU.dash, FR, my + 2, 'cut', 0, true], [SU.dash + 0.14, BX, BY, 'out', 0, true], [SU.beside, BX, BY, 'cut', 0, true]);          // (v0.70.8) still facing her
        // on the firebird's back from just after it leaves her bow, riding it up and down into them (SunFx.birdAt); off
        // its back just before it hits, up over the blast, and down through it with the cut
        const ride = SunFx.ride(A), GY = my + 2;
        hv.push([SU.last, BX, BY, 'cut', 0, true], [SU.last + 0.07, BX, BY, 'cut', 0, false]);          // (v0.70.8) round to the front as he jumps on
        for (let k = 0; k <= 12; k++) { const T = lerp(SU.last + 0.13, SU.off, k / 12), r = ride(T); hv.push([T, r.x, GY, k ? 'lin' : 'out', GY - r.y, false]); }
        const ro = ride(SU.off);
        hv.push([SU.bird + 0.1, ro.x + 18, GY, 'out', GY - ro.y + 34, false], [SU.boom, mx + 4, GY, 'in', 0, false]);
        hv.push([SU.boom + 1.0, mx + 4, GY, 'cut', 0, false], [SU.boom + 1.35, (mx + H[0]) / 2, (GY + H[1]) / 2, 'out', 30, false], [SU.boom + 1.65, H[0], H[1], 'in', 0, false]);
        return { actor: hv, partner: [[0, M[0], M[1], 'cut', 0, false]] };
      },
      // her own track
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [SU.pose - 0.1, 'shFull', 0.14, 'out'], [SU.pose + 0.9, 'ready', 0.3],
        [SU.shot[0] - 0.7, 'nock', 0.12], [SU.shot[0] - 0.55, 'draw', 0.15], [SU.shot[0] - 0.3, 'full', 0.2], [SU.shot[0], 'loose', 0.04, 'in'], [SU.shot[0] + 0.15, 'looseF', 0.1, 'out'],
        [SU.shot[1] - 0.6, 'nock', 0.1], [SU.shot[1] - 0.45, 'knDraw', 0.15], [SU.shot[1] - 0.25, 'knFull', 0.15], [SU.shot[1], 'knLoose', 0.04, 'in'], [SU.shot[1] + 0.15, 'knLooseF', 0.1, 'out'], [SU.shot[1] + 0.5, 'ready', 0.2],
        [SU.up - 0.75, 'nock', 0.12], [SU.up - 0.6, 'drawUp', 0.15], [SU.up - 0.35, 'fullUp', 0.2], [SU.up, 'looseUp', 0.04, 'in'], [SU.up + 0.15, 'looseUpF', 0.1, 'out'], [SU.up + 0.7, 'ready', 0.25],
        [SU.td1, 'settle', 0.2],
        [SU.last - 1.2, 'nock', 0.12], [SU.last - 1.0, 'knDraw', 0.2], [SU.last - 0.75, 'knFull', 0.25], [SU.last, 'knLoose', 0.04, 'in'], [SU.last + 0.15, 'knLooseF', 0.12, 'out'],
        [SU.bird + 0.4, 'settle', 0.2], [SU.boom + 1.2, 'idle', 0.26],
      ],
      fx: (V, a, t, due) => SunFx.act(V, a, t, due),
      land: (V, e) => SunFx.land(V, e),
    },
  };
})();
PAIR_MOVES['hero+archer'] = 'sunfall';

// ---------------------------------------------------------------- what it looks like
const SunFx = {
  scene() { const S = typeof PairScene !== 'undefined' ? PairScene.S : null; return S && S.ported ? S : null; },
  at(u, T) { return (typeof PairScene !== 'undefined' && PairScene.posAt(u, T)) || { x: u.x, y: u.y, up: 0 }; },
  foes(V, S) { return (S ? S.foes : V.F.living('enemy')).filter(u => !u.down && !(typeof PairScene !== 'undefined' && PairScene.hides(u))); },
  hitOf(V, u) { const A = V.artOf(u); return { x: u.x - (A.hitX || 5), y: u.y - (A.hitY || 25) }; },
  // (v0.70.1) the firebird's flight, k 0..1 from her bow to them: up over the field in a long climb, then a dive,
  // quicker as it goes. Its centre, the way it is heading, and its size. One path for the bird and for him on it.
  birdAt(A, k) {
    // (v0.70.3, the user: "instead of an arc ... a straight up super fast shot forward") it hangs off her bow a moment,
    // wings beating, while he gets on; then it goes straight at them, flat and fast
    const M = A.home.partner, [mx, my] = A.mid(), kg = (SU.go - SU.last) / (SU.bird - SU.last), gx = M[0] + 44, gy = M[1] - 40;
    if (k < kg) { const s = k / kg; return { x: M[0] + 16 + (gx - M[0] - 16) * easeOut(s), y: M[1] - 30 + (gy - M[1] + 30) * easeOut(s), ang: -0.12 * (1 - s), S: 1.2 * (0.6 + 0.4 * Math.min(1, k / 0.12)) }; }
    const s = (k - kg) / (1 - kg), e = 0.75 * s + 0.25 * s * s;
    return { x: lerp(gx, mx + 10, e), y: lerp(gy, my - 34, e), ang: 0.06, S: 1.2 };
  },
  // where his feet go on its back at scene time T: on its shoulders, between the wings
  ride(A) {
    return T => {
      const b = this.birdAt(A, clamp((T - SU.last) / (SU.bird - SU.last), 0, 1)), c = Math.cos(b.ang), s = Math.sin(b.ang), lx = 9 * b.S, ly = -6.5 * b.S;
      return { x: b.x + lx * c - ly * s, y: b.y + lx * s + ly * c };
    };
  },
  act(V, a, t, due) {
    const T0 = a.t0, p = a.partner, hv = V.of(a.actor), av = V.of(p), S = this.scene();
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi), blow = f => a.blows.find(b => b.def[f] != null && b.def[f] !== false);
    const es = this.foes(V, S), A = S ? PairScene.api(S) : null, mid = A ? A.mid() : [a.target.x, a.target.y];
    a.suStuck = a.suStuck || new Map();
    // ---- the pose: her bow up over her head, a gold glint at its tip; his sword up, an ember flare
    if (due('su-pose', T0 + SU.pose)) {
      const T = T0 + SU.pose, b = V.bladeAt(hv), h = V.bladeAt(av);
      Sfx.play('rvGlint', T - t); Sfx.play('ignite', T - t + 0.06);
      Fx.kind('flare', { place: () => V.bladeAt(av), r: 16, ang: 45, life: 0.26, t0: T + 0.08 });
      Fx.kind('flare', { place: () => { const b = V.bladeAt(hv); return { x: b.x, y: b.y - 12 }; }, r: 16, ang: 90, life: 0.24, t0: T + 0.12 });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.06, r0: 8, r1: 80, life: 0.6, tones: SU_SPARK });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.14, r0: 6, r1: 60, life: 0.5, tones: [SU_GREEN[4], SU_GREEN[3], SU_GREEN[2]] });
      Fx.sparks({ place: () => V.bladeAt(av), dx: 0, dy: -1, n: 14, speed: 110, t0: T + 0.05, tones: SU_SPARK });
      HeroFx.flashes.push({ t0: T + 0.04, life: 0.05, col: '#fff4d0', a: 0.14 });
    }
    // ---- her draws: light gathering on the arrowhead while she holds, quicker as the moment nears
    a.blows.forEach(b => {
      const d = b.def; if (!d.sfDraw || !live(b)) return;
      if (due('su-g' + b.i, b.L + d.wind)) Fx.kind('suGather', { v: av, t0: b.L + d.wind, life: -d.wind, big: !!d.sfLast });
      if (due('su-fl' + b.i, b.L)) { const h = V.bladeAt(av); Sfx.play('twang', b.L - t); Fx.kind('flare', { x: h.x, y: h.y, r: d.sfLast ? 26 : 14, ang: 0, life: 0.18, t0: b.L }); V.lights.push({ x: h.x, y: h.y, r: 40, col: [255, 220, 150], a: 0.35, t0: b.L, life: 0.18 }); }
    });
    // ---- her two shots: a gold arrow from her bow to the one it pins
    a.blows.forEach(b => {
      const d = b.def; if (d.sfShot == null || !live(b) || !due('su-sh' + b.i, b.L)) return;
      const tb = a.blows.find(q => q.def.sfPin === d.sfShot), u = S ? S.foes[d.sfShot % S.foes.length] : a.target;
      if (!u) return;
      const h = V.bladeAt(av), c = this.hitOf(V, u);
      Fx.kind('suArrow', { x0: h.x, y0: h.y, x1: c.x, y1: c.y, t0: b.L, life: (tb ? tb.L : b.L + SU.pin) - b.L, seed: 40 + b.i });
      Fx.ring({ x: p.x, y: p.y, t0: b.L, r0: 4, r1: 30, ry: 0.3, life: 0.3, tones: SU_SPARK });
    });
    // ---- his cuts (and, as he falls, his three through the rain): the shape his blade really sweeps, hanging a while
    a.blows.forEach(b => {
      const d = b.def; if (d.sfCut == null && d.sfBat == null) return;
      const T = b.L - 0.05;
      if (!live(b) || !due('su-sw' + b.i, T)) return;
      const hop = d.sfBat != null, pts = pfSwingPath(V, a, b.L - 0.05, b.L, b.L + (hop ? 0.09 : 0.14), 20, d.sfCut === 2 ? 1.5 : hop ? 1.25 : 1.35), until = Math.min(T + (hop ? 0.45 : 1.6), a.t0 + SU.bird);
      (a.suSw = a.suSw || {})[b.i] = Fx.kind('pfSwing', { pts, sw: hop ? 0.08 : 0.12, wide: d.sfCut === 2 ? 1.3 : hop ? 0.85 : 1, until, t0: T, life: until - T + 0.1, seed: 940 + b.i });
      // the burning arrow he lands on for it, under his feet, and the kick off it
      if (hop) { const f = this.at(a.actor, b.L - 0.05); Fx.kind('suPerch', { x: f.x, y: f.y - f.up, t0: b.L - 0.09, life: 0.3, flip: f.flip, seed: 300 + b.i }); Sfx.play('whoosh', T - t); }
    });
    // ---- the arrow straight up: a gold streak off the top of the screen; then he goes up after it
    const up = blow('sfUp');
    if (live(up) && due('su-up', up.L)) {
      const T = up.L, h = V.bladeAt(av);
      Sfx.play('whoosh', T - t + 0.02);
      Fx.kind('suArrow', { x0: h.x, y0: h.y, x1: h.x + 40, y1: -LPAD - 80, t0: T, life: 0.3, seed: 77, up: true });
      Fx.ring({ x: p.x, y: p.y, t0: T, r0: 4, r1: 44, ry: 0.3, life: 0.4, tones: SU_SPARK });
      Fx.dust({ x: p.x, y: p.y, dir: -1, n: 5, t0: T });
      V.lights.push({ follow: av, r: 60, col: [255, 220, 150], a: 0.4, t0: T, life: 0.3 });
    }
    if (due('su-launch', T0 + SU.launch - 0.4)) { const T = T0 + SU.launch - 0.4, f = this.at(a.actor, T); Sfx.play('windA', T - t); Fx.dust({ x: f.x, y: f.y, dir: -1, n: 5, t0: T }); }
    if (due('su-leap', T0 + SU.leap)) {
      const T = T0 + SU.leap, f = this.at(a.actor, T);
      Sfx.play('windB', T - t); Sfx.play('ignite', T - t);
      Fx.dust({ x: f.x, y: f.y, dir: 1, n: 8, t0: T }); Fx.dust({ x: f.x, y: f.y, dir: -1, n: 8, t0: T });
      Fx.ring({ x: f.x, y: f.y, t0: T, r0: 6, r1: 50, life: 0.4, tones: SU_FIRE });
      Fx.kind('fsTrail', { v: hv, t0: T, life: SU.split - SU.leap + 0.1, seed: 22 });
      a.suFire = Fx.kind('fsBladeFire', { v: hv, t0: T, life: SU.td0 - SU.leap, k0: 0.4, k1: 1, ramp: SU.split - SU.leap, seed: 23 });
    }
    // the arrow coming back down to meet his blade at the top of the leap
    if (due('su-meet', T0 + SU.split - 0.22)) { const T = T0 + SU.split - 0.22, h = this.at(a.actor, T0 + SU.split); Fx.kind('suArrow', { x0: h.x + 60, y0: h.y - h.up - 140, x1: h.x + 12, y1: h.y - h.up - 36, t0: T, life: 0.22, seed: 79, down: true }); }
    // ---- the split: his cut through the arrow, and it bursts into a hundred, burning
    const split = blow('sfSplit');
    if (live(split) && due('su-split', split.L)) {
      const T = split.L, h = this.at(a.actor, T), x = h.x + 14, y = h.y - h.up - 36;
      Sfx.play('ultBoom', T - t); Sfx.play('ignite', T - t + 0.02); Sfx.play('rvGlint', T - t + 0.05);
      // (v0.70.1, the user: "the arrow splitting could be cooler") his cut hangs in the air; the arrow's two halves fly
      // apart, and out of the cut a sun of arrows opens round him, ring on ring, lighting in a sweep; it turns, every
      // arrow swings to point down, and they go
      const pts = pfSwingPath(V, a, T - 0.05, T, T + 0.16, 22, 1.7);
      Fx.kind('pfSwing', { pts, sw: 0.12, wide: 1.4, until: T0 + SU.td0, t0: T - 0.05, life: SU.td0 - SU.split + 0.1, seed: 951 });
      const cx = h.x + 4, cy = h.y - h.up - 58;          // (his chest: the hang pose holds him up off his path)
      Fx.kind('suSun', { x: cx, y: cy, t0: T, life: SU.td0 - SU.split + 0.05, turn: SU.turn - SU.split, floor: true, seed: 5 });
      Fx.kind('suWheel', { x: cx, y: cy, sx: x, sy: y, t0: T, life: SU.td0 - SU.split + 0.05, turn: SU.turn - SU.split, seed: 5 });
      for (let i = 0; i < 3; i++) Sfx.play('ignite', T - t + 0.18 + i * 0.09);
      Sfx.play('windC', T0 + SU.turn - t); Sfx.play('rvGlint', T0 + SU.turn - t + 0.02);
      HeroFx.flashes.push({ t0: T0 + SU.turn, life: 0.04, col: '#fff4d0', a: 0.14 }); Fx.ring({ x: cx, y: cy, t0: T0 + SU.turn, r0: 20, r1: 120, ry: 1, life: 0.35, tones: SU_FIRE });
      Fx.kind('flare', { x, y, r: 30, ang: 30, life: 0.2, t0: T });
      Fx.ring({ x, y, t0: T, r0: 4, r1: 90, ry: 1, life: 0.45, tones: SU_SPARK });
      Fx.ring({ x, y, t0: T + 0.06, r0: 4, r1: 60, ry: 1, life: 0.4, tones: SU_FIRE });
      Fx.sparks({ x, y, dx: 0, dy: -1, n: 30, speed: 220, t0: T, tones: SU_FIRE });
      HeroFx.flashes.push({ t0: T, life: 0.04, col: '#fff4d0', a: 0.14 });
      V.shake = { t0: T, amp: 3 };
      V.lights.push({ x, y, r: 130, col: [255, 190, 110], a: 0.4, t0: T, life: 0.7 });
    }
    // ---- the rain, at the side again: burning arrows coming down on them all, sticking and burning in the ground
    if (due('su-rain', T0 + SU.td1 - 0.05)) {
      const T = T0 + SU.td1 - 0.05, xs = es.map(u => u.x), lo = Math.min(...xs, mid[0]) - 60, hi = Math.max(...xs, mid[0]) + 60;
      Fx.kind('suRain', { x0: lo, x1: hi, fy: mid[1], t0: T, life: SU.land - SU.td1 + 1.4, fall: SU.land - SU.td1, n: 110, seed: 9 });
      V.lights.push({ x: mid[0], y: mid[1] - 40, r: 200, col: [255, 160, 90], a: 0.4, t0: T, life: SU.land - SU.td1 + 0.6 });
      for (let i = 0; i < 6; i++) Sfx.play('whoosh', T - t + i * 0.25);
    }
    // ---- the landing among them
    if (due('su-land', T0 + SU.land)) {
      const T = T0 + SU.land, f = this.at(a.actor, T);
      Sfx.play('thud', T - t);
      Fx.dust({ x: f.x, y: f.y, dir: 1, n: 8, t0: T }); Fx.dust({ x: f.x, y: f.y, dir: -1, n: 8, t0: T });
      Fx.ring({ x: f.x, y: f.y, t0: T, r0: 6, r1: 70, ry: 0.3, life: 0.45, tones: SU_FIRE });
      V.shake = { t0: T, amp: 3 };
    }
    // ---- (v0.70.3) the cut back to her: over the far one, then one dash through all of them to her side, a burning line
    // left along it; a beat after he stops they go up in fire one after another, the far one last
    const ret = blow('sfRet');
    if (live(ret) && due('su-far', T0 + SU.far)) { const T = T0 + SU.far, f = this.at(a.actor, T); Sfx.play('thud', T - t); Fx.dust({ x: f.x, y: f.y, dir: -1, n: 6, t0: T }); }
    if (live(ret) && due('su-dash', T0 + SU.dash)) {
      const T = T0 + SU.dash, f0 = this.at(a.actor, T), f1 = this.at(a.actor, T + 0.14), y = f0.y - 32;
      Sfx.play('windC', T - t); Sfx.play('rvGlint', T - t + 0.1);
      Fx.kind('suLine', { x0: f0.x, y0: y, x1: f1.x + 10, y1: f1.y - 32, grow: 0.14, w: 2, t0: T, life: 0.9, seed: 61 });
      Fx.kind('fsTrail', { v: hv, t0: T, life: 0.3, seed: 63 });
      Fx.dust({ x: f0.x, y: f0.y, dir: 1, n: 8, t0: T }); Fx.dust({ x: f1.x, y: f1.y, dir: -1, n: 8, t0: T + 0.14 });
      Fx.ring({ x: f1.x, y: f1.y, t0: T + 0.14, r0: 4, r1: 40, ry: 0.3, life: 0.3, tones: SU_FIRE });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.03, col: '#fff4d0', a: 0.12 });
      V.lights.push({ x: (f0.x + f1.x) / 2, y, r: 140, col: [255, 190, 110], a: 0.3, t0: T, life: 0.35 });
    }
    if (live(ret) && due('su-ret', ret.L - 0.02)) {
      const T = ret.L - 0.02, order = es.slice().sort((p1, p2) => p1.x - p2.x);
      Sfx.play('ultBoom', T - t + 0.02);
      order.forEach((u, i) => {
        const c = this.hitOf(V, u), Ti = T + i * 0.06;
        Sfx.play('ignite', Ti - t);
        Fx.kind('flare', { x: c.x, y: c.y, r: 30, ang: -10, life: 0.24, t0: Ti });
        Fx.ring({ x: c.x, y: c.y, t0: Ti, r0: 4, r1: 44, ry: 1, life: 0.35, tones: SU_SPARK });
        Fx.sparks({ x: c.x, y: c.y, dx: -1, dy: -0.3, n: 18, speed: 220, t0: Ti, tones: SU_FIRE });
        if (FX_KINDS.cbPyre) Fx.kind('cbPyre', { x: u.x, y: u.y, t0: Ti + 0.02, life: 0.7, dir: -1, seed: 70 + i * 3 });
      });
      V.shake = { t0: T, amp: 4 };
      HeroFx.flashes.push({ t0: T, life: 0.04, col: '#fff0d0', a: 0.14 });
      V.lights.push({ x: mid[0], y: mid[1] - 30, r: 170, col: [255, 160, 80], a: 0.35, t0: T, life: 0.5 });
    }
    // ---- his blade along her arrow: fire on it from the hop, flowing onto the arrowhead with his press; it burns there
    if (due('su-heat', T0 + SU.beside)) {
      const T = T0 + SU.beside;
      a.suFire2 = Fx.kind('fsBladeFire', { v: hv, t0: T, life: SU.last - SU.beside, k0: 0.3, k1: 0.9, ramp: SU.light - SU.beside, seed: 25 });
      V.lights.push({ follow: hv, r: 60, col: [255, 140, 70], a: 0.3, t0: T, life: SU.last - SU.beside });
    }
    const light = blow('sfLight'), last = blow('sfLast');
    if (live(light) && due('su-light', light.L)) {
      const T = light.L, END = (last ? last.L : T0 + SU.last);
      Sfx.play('ignite', T - t); Sfx.play('flare', T - t + 0.05);
      Fx.kind('suFeed', { hv, av, t0: T, life: 0.35 });
      a.suArrowFire = Fx.kind('suArrowFire', { v: av, t0: T + 0.12, life: END - T - 0.12, k: light.grade === 'clean' ? 1 : light.grade === 'good' ? 0.8 : 0.5, seed: 27 });
      V.lights.push({ follow: av, r: 70, col: [255, 160, 90], a: 0.45, t0: T + 0.1, life: END - T });
    }
    // ---- the firebird: from her bow, up over the field with him on its back, and down into them. Drawn in two
    // layers, both under him (floor effects) so he reads against it: its body, tail and far wing, then its near wing
    if (live(last) && due('su-bird', last.L)) {
      const T = last.L, h = V.bladeAt(av), g = last.grade, k = g === 'clean' ? 1 : g === 'good' ? 0.85 : 0.6, bird = a.blows.find(q => q.def.sfBird);
      const hitT = (bird ? bird.L : T0 + SU.bird) - T, path = A ? (q => this.birdAt(A, q)) : null, share = {};
      Sfx.play('ultBoom', T - t); Sfx.play('ignite', T - t); Sfx.play('windC', T - t + 0.05);
      Sfx.play('windC', T0 + SU.go - t); Sfx.play('ultBoom', T0 + SU.go - t + 0.02);
      const o = { x0: h.x + 10, y0: h.y, x1: mid[0], y1: mid[1] - 36, path, share, hitT, t0: T, life: hitT + 0.12, k, seed: 3 };
      // (once he is off its back, the last of the dive is drawn over everything, so it hits them in front of them)
      const cut = (SU.off - SU.last) / (SU.bird - SU.last);
      for (const part of ['back', 'near']) { Fx.kind('suBird', Object.assign({}, o, { part, floor: true, until: cut })); Fx.kind('suBird', Object.assign({}, o, { part, from: cut })); }
      Fx.ring({ x: p.x, y: p.y, t0: T, r0: 6, r1: 90, ry: 0.3, life: 0.5, tones: SU_FIRE });
      Fx.sparks({ x: h.x, y: h.y, dx: 1, dy: -0.2, n: 30, speed: 220, t0: T, tones: SU_FIRE });
      V.lights.push({ x: h.x + 40, y: h.y, r: 90, col: [255, 150, 80], a: 0.3, t0: T, life: 0.4 });
      // him on it: his blade burning the whole way, his trail behind him, its light on him
      Fx.kind('fsBladeFire', { v: hv, t0: T, life: T0 + SU.boom + 0.5 - T, k0: 0.7, k1: 1, ramp: 0.6, seed: 29 });
      Fx.kind('fsTrail', { v: hv, t0: T + 0.12, life: T0 + SU.boom - T - 0.1, seed: 31 });
      V.lights.push({ follow: hv, r: 70, col: [255, 160, 80], a: 0.15, t0: T + 0.1, life: hitT });
    }
    // (v0.70.3) the straight shot: a line of fire left behind it, burning out
    if (live(last) && A && due('su-go', T0 + SU.go)) {
      const T = T0 + SU.go, p0 = this.birdAt(A, (SU.go - SU.last) / (SU.bird - SU.last)), p1 = this.birdAt(A, 1);
      Fx.kind('suLine', { x0: p0.x - 30, y0: p0.y + 4, x1: p1.x, y1: p1.y + 4, grow: SU.bird - SU.go, w: 5, t0: T, life: 1.0, seed: 65, floor: true });
      Fx.ring({ x: p0.x, y: p0.y, t0: T, r0: 10, r1: 90, ry: 1, life: 0.35, tones: SU_FIRE });
      HeroFx.flashes.push({ t0: T, life: 0.03, col: '#fff4d0', a: 0.12 });
      V.shake = { t0: T, amp: 3 };
    }
    if (live(last) && due('su-jump', last.L + 0.06)) { const T = last.L + 0.06, f = this.at(a.actor, T); Sfx.play('windB', T - t); Fx.dust({ x: f.x, y: f.y, dir: 1, n: 6, t0: T }); }
    // off its back just before it hits
    if (live(last) && due('su-off', T0 + SU.off)) { const T = T0 + SU.off, f = this.at(a.actor, T); Sfx.play('windB', T - t); Fx.ring({ x: f.x, y: f.y - f.up, t0: T, r0: 4, r1: 40, ry: 0.4, life: 0.3, tones: SU_FIRE }); }
    const bird = blow('sfBird'), boom = blow('sfBoom');
    if (bird && live(bird) && due('su-hit', bird.L - 0.02)) {
      const T = bird.L - 0.02, k = 0.45 + 0.55 * HeroFx.heat(a), cx = mid[0], fy = mid[1];
      Sfx.play('ultBoom', T - t + 0.02); Sfx.play('ignite', T - t);
      Fx.kind('fsBlast', { x: cx, y: fy, R: 100, t0: T + 0.02, life: 0.9, seed: 11 });
      if (FX_KINDS.cbPyre) for (let i = 0; i < 4; i++) Fx.kind('cbPyre', { x: cx + (i - 1.5) * 36, y: fy + (i % 2) * 3, t0: T + 0.06 + i * 0.07, life: 0.9, dir: i % 2 ? 1 : -1, seed: 13 + i * 4 });
      Fx.kind('suFeathers', { x: cx, y: fy - 40, w: 260, t0: T + 0.1, life: 2.2, n: 34, seed: 15 });
      Fx.ring({ x: cx, y: fy, t0: T + 0.02, r0: 8, r1: 170, life: 0.7, tones: SU_FIRE });
      Fx.ring({ x: cx, y: fy, t0: T + 0.12, r0: 6, r1: 120, life: 0.6, tones: SU_SPARK });
      Fx.ring({ x: cx, y: fy, t0: T + 0.24, r0: 6, r1: 230, life: 0.8, tones: [SU_GOLD[3], SU_GOLD[2], SU_GOLD[1]] });
      Fx.sparks({ x: cx, y: fy - 6, dx: 0, dy: -1, n: 44, speed: 250, t0: T + 0.03, tones: SU_FIRE });
      Fx.kind('fsSmoke', { x: cx, y: fy, w: 150, t0: T + 0.35, life: 1.6, seed: 17 });
      Fx.kind('embers', { x: cx - 160, y: fy + 6, w: 320, h: 160, n: 46, life: 2.2, t0: T + 0.3 });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#ffffff', a: 0.2 * k }, { t0: T + 0.08, life: 0.5, col: '#ff8a3a', a: 0.12 * k });
      V.shake = { t0: T, amp: 6 + 4 * k };
      V.lights.push({ x: cx, y: fy - 40, r: 200, col: [255, 170, 80], a: 0.35 * k, t0: T, life: 0.8 });
    }
    // ---- his cut down through its fire: a burning crescent as tall as he fell, the ground split open, a pillar each
    if (boom && live(boom) && due('su-boom', boom.L - 0.04)) {
      const T = boom.L - 0.04, k = 0.45 + 0.55 * HeroFx.heat(a), cx = mid[0] + 4, fy = mid[1] + 2;
      Sfx.play('ultBoom', T - t + 0.04); Sfx.play('flare', T - t); Sfx.play('thud', T - t + 0.04);
      const pts = pfSwingPath(V, a, T - 0.04, T + 0.04, T + 0.2, 24, 2.2);
      Fx.kind('pfSwing', { pts, sw: 0.14, wide: 2, until: T + 1.0, t0: T, life: 1.1, seed: 959 });
            Fx.ring({ x: cx, y: fy, t0: T + 0.04, r0: 8, r1: 190, ry: 0.28, life: 0.6, tones: SU_FIRE });
      Fx.ring({ x: cx, y: fy, t0: T + 0.12, r0: 6, r1: 120, ry: 0.28, life: 0.5, tones: SU_SPARK });
      Fx.dust({ x: cx, y: fy, dir: 1, n: 10, t0: T + 0.04 }); Fx.dust({ x: cx, y: fy, dir: -1, n: 10, t0: T + 0.04 });
      Fx.sparks({ x: cx, y: fy - 10, dx: 0, dy: -1, n: 40, speed: 260, t0: T + 0.05, tones: SU_FIRE });
      es.forEach((u, i) => { const c = this.hitOf(V, u); if (FX_KINDS.cbPyre) Fx.kind('cbPyre', { x: u.x, y: u.y, t0: T + 0.1 + i * 0.05, life: 0.9, dir: i % 2 ? -1 : 1, seed: 80 + i * 3 }); Fx.kind('flare', { x: c.x, y: c.y, r: 26, ang: 45, life: 0.24, t0: T + 0.08 + i * 0.05 }); });
      HeroFx.flashes.push({ t0: T + 0.04, life: 0.05, col: '#ffffff', a: 0.2 * k });
      V.shake = { t0: T + 0.04, amp: 6 + 3 * k };
      V.lights.push({ x: cx, y: fy - 30, r: 150, col: [255, 160, 80], a: 0.3 * k, t0: T + 0.04, life: 0.6 });
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, c = this.hitOf(V, u);
    a.suStuck = a.suStuck || new Map();
    if (d.pairRune != null) {
      // a key of hers: its key over her, in gold and her green, and a glint off her bow
      const av = V.of(a.partner), at = { x: av.x + 2, y: av.y + (av.lift || 0) - 50 };
      Fx.kind('rune', { x: at.x, y: at.y, key: b.input, g, t0: T, life: 0.5, tones: [SU_GREEN[4], SU_GOLD[3], SU_GREEN[2], SU_GREEN[1], SU_GREEN[0]], seed: b.i });
      if (hit) { Fx.ring({ x: at.x, y: at.y + 18, t0: T, r0: 2, r1: g === 'clean' ? 18 : 12, ry: 1, life: 0.25, tones: SU_SPARK }); Fx.sparks({ x: at.x, y: at.y + 18, dx: 0, dy: -1, n: g === 'clean' ? 10 : 5, speed: 90, t0: T, tones: SU_SPARK }); }
      else Fx.sparks({ x: at.x, y: at.y + 18, dx: 0, dy: 1, n: 4, speed: 40, t0: T, tones: ASH.slice(2) });
      return;
    }
    if (d.sfPin != null) {
      // the arrow lands and stays in it, gold, until his cut
      if (!hit) { Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: 1, n: 4, speed: 50, t0: T, tones: ASH.slice(2) }); return; }
      Sfx.play('pcPin', 0.01);
      a.suStuck.set(u, Fx.kind('suStuck', { u, dx: c.x - u.x + 2, dy: c.y - u.y, t0: T, life: SU.bird - SU.shot[0] + 1, seed: 50 + b.i }));
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.3, n: 10, speed: 150, t0: T, tones: SU_SPARK });
      Fx.kind('flare', { x: c.x, y: c.y, r: 12, ang: 0, life: 0.16, t0: T });
      return;
    }
    if (d.sfCut != null || d.sfBat != null) {
      if (!hit) { const sw = a.suSw && a.suSw[b.i]; if (sw) sw.cold = true; Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.3, n: 3, speed: 60, t0: T, tones: ASH.slice(2) }); return; }
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.4, n: 14, speed: 190, t0: T, tones: SU_FIRE });
      V.lights.push({ x: c.x, y: c.y, r: 50, col: [255, 170, 100], a: 0.4, t0: T, life: 0.16 });
      // her arrow in it goes up in fire with his cut: a burst of gold and flame
      const st = a.suStuck.get(u);
      if (st && !st.lit) {
        st.lit = T;
        Sfx.play('ignite', 0.01);
        Fx.kind('flare', { x: c.x, y: c.y, r: 26, ang: 45, life: 0.24, t0: T + 0.02 });
        Fx.ring({ x: c.x, y: c.y, t0: T + 0.02, r0: 4, r1: 40, ry: 1, life: 0.35, tones: SU_SPARK });
        if (FX_KINDS.cbPyre) Fx.kind('cbPyre', { x: u.x, y: u.y, t0: T + 0.03, life: 0.7, dir: 1, seed: 30 + b.i });
        Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: -1, n: 18, speed: 210, t0: T + 0.02, tones: SU_SPARK });
      }
      if (d.sfBat != null) {
        // the burning arrow he knocks into it, from his blade
        const h = V.bladeAt(V.of(a.actor));
        Fx.kind('suArrow', { x0: h.x, y0: h.y, x1: c.x, y1: c.y, t0: T - 0.08, life: 0.08, fire: true, seed: 90 + b.i });
        Fx.kind('flare', { x: c.x, y: c.y, r: 22, ang: 20 * d.sfBat, life: 0.22, t0: T });
        Fx.ring({ x: u.x, y: u.y, t0: T, r0: 6, r1: 46, ry: 0.3, life: 0.35, tones: SU_FIRE });
      }
      if (d.sfCut === 2) { V.shake = { t0: T, amp: 3 }; HeroFx.flashes.push({ t0: T, life: 0.04, col: '#fff0d0', a: 0.14 }); }
      return;
    }
    if (d.sfRain != null && hit) {
      Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: -1, n: 8, speed: 140, t0: T, tones: SU_FIRE });
      Fx.kind('flare', { x: c.x + (hash2(d.sfRain, 1, 7) - 0.5) * 16, y: c.y + (hash2(d.sfRain, 2, 7) - 0.5) * 16, r: 12, ang: 70, life: 0.16, t0: T });
      V.shake = { t0: T, amp: 1 };
    }
  },

  // ---------------------------------------------------------------- the shot from above (m.pair.overlay)
  // The camera over the top of the hundred arrows, looking straight down: the ledge far below in the cloud, the
  // enemies tiny dots on it, clouds rushing up past the camera, and the burning arrows falling away from it, shrinking
  // toward where each will land; him in the middle of them, falling head first with his blade burning.
  // him from above, diving face down after the arrows: his back, the black coat with its red lining flapping open, the
  // scarf streaming, his spiked hair, one arm out for balance and the sword arm reaching ahead. Built from shaded parts
  // in a pixel buffer, outlined in each part's own dark, redrawn 15 times a second (sprite-library section 3)
  diverFrame(f, pz) {
    const W = 72, H = 84, OX = 34, OY = 48, col = new Uint32Array(W * H), part = new Int16Array(W * H).fill(-1), outs = [], trims = [], rims = [];
    const rgb = h => { const n = parseInt(h.slice(1), 16); return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
    let pid = -1;
    const begin = (out, trim, rim) => { pid++; outs.push(rgb(out)); trims.push(trim ? rgb(trim) : 0); rims.push(rim ? rgb(rim) : 0); return pid; };
    const put = (x, y, c) => { const i = x + OX, j = y + OY; if (i < 0 || j < 0 || i >= W || j >= H) return; col[j * W + i] = rgb(c); part[j * W + i] = pid; };
    const LX = -0.62, LY = -0.78;          // light from the upper left
    const pick = (ramp, l) => ramp[clamp(Math.floor((l + 1) * 0.5 * ramp.length), 0, ramp.length - 1)];
    const ell = (cx, cy, rx, ry, ramp, lift = 0) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny; if (d > 1) continue;
        put(x, y, pick(ramp, clamp((nx * LX + ny * LY) * 0.9 + (1 - d) * 0.35 + lift, -1, 1)));
      }
    };
    const limb = (ax, ay, bx, by, r0, r1, ramp, lift = 0) => {
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), nx = -dy / L, ny = dx / L, R = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const m = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1), ox = x - ax - dx * m, oy = y - ay - dy * m, r = lerp(r0, r1, m);
        if (ox * ox + oy * oy > r * r) continue;
        const across = (ox * nx + oy * ny) / r;
        put(x, y, pick(ramp, clamp(across * (nx * LX + ny * LY) * 1.1 + lift, -1, 1)));
      }
    };
    const poly = (pts, shade) => {
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside; }
        if (inside) put(x, y, shade(x, y));
      }
    };
    const P = typeof Fits !== 'undefined' && Fits.worn('hero') ? FIT_HERO.get() : GCH.pal, w1 = Math.sin(f * 1.3) * 2.2, w2 = Math.sin(f * 1.3 + 1.7) * 2.2, Z = pz || SU_DIVE.stretch;
    // (v0.70.11) the pose (SU_DIVE): where his sword, arms, legs and coat tails are, so the shot from above can show him
    // crouch on an arrow, push off, tuck in the air and reach for the next one
    const BB = [Z.bBx, Z.bBy], BT = [Z.bTx, Z.bTy], BL = Math.hypot(BT[0] - BB[0], BT[1] - BB[1]) || 1, bd = [(BT[0] - BB[0]) / BL, (BT[1] - BB[1]) / BL], bn = [-bd[1], bd[0]];
    // the sword (farthest from the camera): steel with its edge glowing, the guard across his fist
    begin(P.steel[0]);
    for (let s2 = 0; s2 <= 1.0001; s2 += 0.6 / BL) {
      const x = lerp(BB[0], BT[0], s2), y = lerp(BB[1], BT[1], s2), hw = s2 > 0.88 ? (1 - s2) / 0.12 * 1.6 : 1.6;
      for (let k = -2; k <= 2; k++) { if (Math.abs(k) > hw + 0.4) continue; put(Math.round(x + bn[0] * k), Math.round(y + bn[1] * k), k === -2 || (k === -1 && hw < 1.2) ? P.steel[2] : k === 2 ? P.edgeGlow : k === 1 ? P.steel[3] : P.steel[2]); }
    }
    { const gx = BB[0] - bd[0] * 0.5, gy = BB[1] - bd[1] * 0.5; begin(P.guard[0]); limb(gx - bn[0] * 3.8, gy - bn[1] * 3.8, gx + bn[0] * 3.8, gy + bn[1] * 3.8, 1.1, 1.1, P.guard); }
    // his sword arm
    const hy = -Z.hb;          // bent forward: head and shoulders out ahead of him
    begin(P.coat[0], 0, P.coat[3]); limb(5, -8 + hy * 0.7, Z.sEx, Z.sEy, 2.4, 2.1, P.coat.slice(1)); limb(Z.sEx, Z.sEy, Z.sHx, Z.sHy, 2.1, 1.8, P.coat.slice(1));
    begin(P.leather[0]); ell(lerp(Z.sHx, BB[0], 0.3), lerp(Z.sHy, BB[1], 0.3), 1.8, 1.8, [P.leather[0], P.leather[1], P.leather[1]]);
    // his head from above and behind: spiked hair breaking the outline, one light lock
    begin(P.hair[1], 0, P.hair[4]);
    const spikes = [[-1, -16, -2.5, -24], [2.2, -16, 5, -23], [-3.6, -15, -10, -19.5], [3.8, -14.5, 9.5, -18.5], [-4.4, -11.5, -10.5, -10], [4.4, -11, 9.5, -8], [-2, -9.5, -6, -6]];
    for (const [ax, ay0, bx, by0] of spikes) { const ay = ay0 + hy, by = by0 + hy; poly([[ax - 2.4, ay + 1], [bx, by], [ax + 2.4, ay + 1.4], [ax, ay + 3]], (x, y) => pick(P.hair.slice(1), clamp(((x - ax) * LX + (y - ay) * LY) * 0.22 - 0.1, -1, 1))); }
    ell(0, -12.8 + hy, 4.8, 5, P.hair.slice(1), -0.25);
    for (let i = 0; i < 4; i++) put(-2 + Math.round(i * 0.3), Math.round(-16 + i + hy), i < 2 ? P.streak[1] : P.streak[0]);
    // the coat's back, its high collar showing the red lining, the seam down the spine
    begin(P.coat[0], 0, P.coat[4]);
    poly([[-7.5, -9 + hy], [7.5, -9 + hy], [6.5, -3 + hy * 0.5], [5.2, 4.5], [-5.2, 4.5], [-6.5, -3 + hy * 0.5]], (x, y) => pick(P.coat.slice(1), clamp(-x / 9 * 0.9 - (y + 3) / 14 * 0.3 + (x === 0 ? -0.6 : 0), -1, 1)));
    begin(P.lining[0]); limb(-4, -9.2 + hy, 4, -9.2 + hy, 1.2, 1.2, [P.lining[0], P.lining[1], P.lining[1]]);
    begin(P.coat[0]); limb(-3.5, -8.4 + hy, 3.5, -8.4 + hy, 1.1, 1.1, P.coat.slice(1));
    // the other arm, for balance
    begin(P.coat[0], 0, P.coat[3]); limb(-6, -7 + hy * 0.7, Z.fEx, Z.fEy, 2.4, 2.1, P.coat.slice(1)); limb(Z.fEx, Z.fEy, Z.fHx, Z.fHy, 2.1, 1.8, P.coat.slice(1));
    { const cx = lerp(Z.fEx, Z.fHx, 0.85), cy = lerp(Z.fEy, Z.fHy, 0.85), L = Math.hypot(Z.fHx - Z.fEx, Z.fHy - Z.fEy) || 1;
      begin(P.trim[0]); limb(cx, cy, cx + 0.1, cy, 1.9, 1.9, P.trim);
      begin(P.leather[0]); ell(Z.fHx + (Z.fHx - Z.fEx) / L * 1.2, Z.fHy + (Z.fHy - Z.fEy) / L * 1.2, 1.8, 1.7, [P.leather[0], P.leather[1], P.leather[1]]); }
    // his legs and boots
    begin(P.legs[0], 0, P.legs[2]);
    limb(-2.6, 4, Z.lKx, Z.lKy, 2.4, 2.1, P.legs); limb(Z.lKx, Z.lKy, Z.lFx, Z.lFy - 1.5, 2.1, 1.9, P.legs);
    limb(2.6, 4, Z.rKx, Z.rKy, 2.4, 2.1, P.legs); limb(Z.rKx, Z.rKy, Z.rFx, Z.rFy - 1.5, 2.1, 1.9, P.legs);
    begin(P.boots[0], 0, P.boots[2]); ell(Z.lFx, Z.lFy, 2.1, 2.6, P.boots); ell(Z.rFx, Z.rFy, 2.1, 2.4, P.boots);
    // the coat tails over them, flapping, torn at the hem; the red lining where they fold open. Longer streaming back
    // when he dives, spread short round him when he crouches, flared when he tucks
    const T = ([x, y]) => y > 4.6 ? [x * Z.ts, 4 + (y - 4) * Z.tl] : [x, y];
    begin(P.lining[0]); poly([[-5.6, 4], [-0.5, 4], [-2 + w1, 19], [-6 + w1, 21.5], [-11 + w1, 17]].map(T), () => P.lining[1]);
    poly([[0.5, 4], [5.6, 4], [11 + w2, 15.5], [6.5 + w2, 20.5], [2 + w2, 18.5]].map(T), () => P.lining[1]);
    begin(P.coat[0], P.trim[1]);
    poly([[-5.2, 3.5], [-1, 3.5], [-3 + w1, 17.5], [-5 + w1, 19.5], [-6.8 + w1, 18], [-8.8 + w1, 18.8], [-10 + w1, 15.5]].map(T), (x, y) => pick(P.coat.slice(1), clamp(-0.1 - (x + 5) / 8 * 0.6 - (y - 4) / 30, -1, 1)));
    poly([[1, 3.5], [5.2, 3.5], [9.6 + w2, 14.5], [8.6 + w2, 16.5], [6.4 + w2, 17.5], [4.8 + w2, 19.4], [2.4 + w2, 17]].map(T), (x, y) => pick(P.coat.slice(1), clamp(-0.3 - (x - 1) / 9 * 0.5 - (y - 4) / 30, -1, 1)));
    // the scarf, nearest the camera, streaming back over his shoulder
    begin(P.scarf[0]);
    for (const [len0, ph, sx] of [[17, 0, 0], [11, 1.4, 1.5]]) {
      const len = Math.max(3, Math.round(len0 * Z.sc));
      let px = -1.5 + sx, py = -9.5 + hy;
      for (let i = 1; i <= len; i++) {
        const x = -1.5 + sx - i * 1.25 + Math.sin(f * 0.9 + ph - i * 0.55) * i * 0.2, y = -9.5 + hy + i * 1.45 + Math.cos(f * 0.9 + ph - i * 0.5) * i * 0.08;
        limb(px, py, x, y, lerp(1.7, 0.7, i / len), lerp(1.7, 0.7, i / len), P.scarf, i < 3 ? 0.2 : 0);
        px = x; py = y;
      }
    }
    // outlines in each part's own dark where it meets the air or a part under it; gold along the coat's torn hem
    const out = col.slice();
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i, me = part[k]; if (me < 0) continue;
      const nb = [i > 0 ? part[k - 1] : -1, i < W - 1 ? part[k + 1] : -1, j > 0 ? part[k - W] : -1, j < H - 1 ? part[k + W] : -1];
      if (trims[me] && nb[3] !== me && nb[3] < me) { out[k] = trims[me]; continue; }
      if (nb.some(n => n < me)) out[k] = rims[me] && (nb[0] < 0 || nb[2] < 0) && nb[1] >= 0 && nb[3] >= 0 ? rims[me] : outs[me];
    }
    return { W, H, OX, OY, px: out, bB: BB, bT: BT, bn };
  },
  diver(U, x, y, s, pz) {
    const f = Math.floor(s * 15), D = this.dv || (this.dv = { k: '', c: document.createElement('canvas') });
    const key = f + ':' + (pz ? Object.values(pz).map(v => Math.round(v * 2)).join(',') : '');
    if (D.k !== key) {
      const F = this.diverFrame(f, pz); D.c.width = F.W; D.c.height = F.H; D.OX = F.OX; D.OY = F.OY; D.F = F;
      const g = D.c.getContext('2d'), img = g.createImageData(F.W, F.H); new Uint32Array(img.data.buffer).set(F.px); g.putImageData(img, 0, 0); D.k = key;
    }
    // the fire on his blade first (one body of it, streaming back toward the camera), then him
    const F = D.F, bx0 = x + F.bB[0], by0 = y + F.bB[1], bx1 = x + F.bT[0], by1 = y + F.bT[1], dx = bx1 - bx0, dy = by1 - by0, L2 = dx * dx + dy * dy;
    const X0 = Math.min(bx0, bx1) - 14, Y0 = Math.min(by0, by1) - 22;
    skBlaze(U, Math.round(X0), Math.round(Y0), Math.round(Math.abs(dx) + 28), Math.round(Math.abs(dy) + 32), (px, py) => {
      const m = clamp(((px - bx0) * dx + (py - by0) * dy) / L2, 0, 1), d = Math.hypot(px - bx0 - dx * m, py - by0 - dy * m);
      return d < 4.5 ? 1.1 * (1 - d / 4.5) * (0.5 + 0.6 * m) : 0;
    }, { len: 18, seed: 61, t: s, wind: 0.25, wisp: 0.85 });
    U.save(); U.imageSmoothingEnabled = false; U.drawImage(D.c, x - D.OX, y - D.OY); U.restore();
    // the edge, hot, over the fire
    for (let k = 0; k <= 26; k++) { const m = k / 26; U.fillStyle = (k + f) % 4 ? '#ffd8a0' : '#fff4e0'; U.fillRect(Math.round(bx0 + dx * m + F.bn[0] * 2), Math.round(by0 + dy * m + F.bn[1] * 2), 1, 1); }
  },
  // (v0.70.10) his hops down the arrows in the shot from above, all in the half-size picture's pixels: five arrows,
  // each placed so that at the moment he lands it is at p[k], at depth d[k] (0 at the camera, 1 at the ground); he rides
  // each a moment, then leaps to the next, coming up toward the camera a little in the middle of each leap
  hops(s, D, cx, cy, toS) {
    // (v0.70.12) four hops, each long enough on the arrow to see him land, bend forward and spring
    const ON = [0.14, 0.5, 0.86, 1.22], RIDE = SU_RIDE, DEP = [0.14, 0.37, 0.58, 0.77], fall = D - 0.35;
    const P = [[-14, -6], [12, -12], [-8, 10], [10, 2]].map(([x, y]) => [cx + x, cy + y]);
    const arrows = DEP.map((d, k) => {
      const kd = Math.cbrt(d), start = ON[k] - kd * fall, [tx0, ty0] = toS(26 + (k % 3 - 1) * 14, k % 2 ? 8 : -6);
      const sx = (P[k][0] - d * tx0) / (1 - d), sy = (P[k][1] - d * ty0) / (1 - d);
      const at = q => { const e = easeIn((q - start) / fall), [tx, ty] = toS(26 + (k % 3 - 1) * 14, k % 2 ? 8 : -6); return { x: lerp(sx, tx, e), y: lerp(sy, ty, e), e, tx, ty }; };
      return Object.assign(at(s), { at, on: ON[k], off: ON[k] + RIDE, seed: k * 1.7 });
    });
    // where he is: on an arrow, or in the air between two (the first leap is from just under the camera)
    let x, y, depth, land = 1, flip = false, air = null, last = false;
    let on = -1; ON.forEach((T, i) => { if (s >= T) on = i; });
    if (on < 0) {
      const m = clamp(s / ON[0], 0, 1), p = arrows[0].at(ON[0]);
      x = lerp(cx - 4, p.x, easeOut(m)); y = lerp(cy + 14, p.y, easeOut(m)); depth = lerp(0, p.e, m);
      air = -1 - m;          // (v0.70.11) the first leap, from the dive: -1 to -2
    } else if (s < ON[on] + RIDE || on === ON.length - 1) {
      const p = arrows[on].at(s); x = p.x; y = p.y; depth = p.e; land = s - ON[on]; last = on === ON.length - 1;
      flip = on > 0 && arrows[on].at(ON[on]).x < arrows[on - 1].at(ON[on] - 0.01).x;
    } else {
      const A = arrows[on].at(ON[on] + RIDE), B = arrows[on + 1].at(ON[on + 1]), m = (s - ON[on] - RIDE) / (ON[on + 1] - ON[on] - RIDE);
      const sm = m * m * (3 - 2 * m); x = lerp(A.x, B.x, sm); y = lerp(A.y, B.y, sm) - Math.sin(m * Math.PI) * 6 * (1 - A.e);
      depth = lerp(A.e, B.e, m) - Math.sin(m * Math.PI) * 0.07; flip = B.x < A.x;
      air = m;
    }
    return { arrows, x, y, depth: clamp(depth, 0, 1), land, flip, air, last, pose: this.hopPose(air, land, last, s, D) };
  },
  // (v0.70.11) his pose through a hop: on the arrow he lands out of the reach into the crouch and holds it; off it he
  // springs out long, pulls into the tuck, then reaches for the next arrow under him. The first leap comes out of the dive.
  hopPose(air, land, last, s, D) {
    const P = SU_DIVE, seg = (m, a, b) => clamp((m - a) / (b - a), 0, 1), R = SU_RIDE;
    // the first leap, out of the dive
    if (air != null && air <= -1) { const m = -1 - air; return m < 0.5 ? suBlend(P.stretch, P.tuck, seg(m, 0, 0.5)) : suBlend(P.tuck, P.reach, seg(m, 0.5, 1)); }
    // in the air: out of the wind-up he springs out long, pulls into the tuck, then reaches down for the next arrow
    if (air != null) return air < 0.3 ? suBlend(P.wind, P.stretch, seg(air, 0, 0.3)) : air < 0.6 ? suBlend(P.stretch, P.tuck, seg(air, 0.3, 0.6)) : suBlend(P.tuck, P.reach, seg(air, 0.6, 1));
    // on an arrow: the landing (knees giving), up into the crouch, then bending right forward to wind up the next jump
    const W = last ? D - 0.3 - (s - land) : R;          // on the last arrow he winds up near the end of the shot
    if (land < 0.06) return suBlend(P.reach, P.absorb, land / 0.06);
    if (land < 0.11) return suBlend(P.absorb, P.crouch, seg(land, 0.06, 0.11));
    if (land < W - 0.07) return P.crouch;
    if (land < W) return suBlend(P.crouch, P.wind, seg(land, W - 0.07, W));
    // off the last arrow, springing out toward the ground
    return last ? suBlend(P.wind, P.stretch, seg(land, W, W + 0.1)) : P.wind;
  },
  topDown(t, q, S) {
    const s = q - SU.td0, D = SU.td1 - SU.td0;
    if (s < 0 || s > D) return;
    // drawn at half the art's size, a pixel at a time, then doubled: chunky, like everything far away in the game
    const W = AW >> 1, H = AH >> 1, cx = W >> 1, cy = (H >> 1) + 4, u = s / D, Z = lerp(0.62, 1.3, easeIn(u)), f = Math.floor(s * 12);
    const C = this.td || (this.td = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); return { c, g, img: g.createImageData(W, H) }; })());
    const P = new Uint32Array(C.img.data.buffer), col = (r, g2, b) => (255 << 24) | (b << 16) | (g2 << 8) | r;
    const LIT = col(255, 236, 226), PINK = col(214, 160, 190), MID = col(160, 112, 160), DEEP = col(84, 64, 116), SHAD = col(60, 44, 90);
    const G1 = col(58, 92, 50), G2 = col(84, 122, 58), G3 = col(124, 156, 70), RIM = col(208, 200, 120), ROCK = col(70, 52, 82), ROCK2 = col(46, 34, 60), WHITE = col(255, 250, 246);
    const isle = (wx, wy) => Math.hypot(wx / 64, wy / 38) + (flbNoise(wx * 0.07, wy * 0.07, 1811) - 0.5) * 0.32;
    const zn = Z * (2.4 + s * 5);          // the near cloud, rushing up past the camera
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const wx = (i - cx) / Z, wy = (j - cy) / Z, bz = bayer(i, j);
      let c;
      const d = isle(wx, wy);
      if (d < 1) {
        const n = flbNoise(wx * 0.18, wy * 0.18, 1812) + 0.25 * (wx / 64);
        c = d > 0.93 ? RIM : n + bz * 0.2 > 0.72 ? G3 : n + bz * 0.2 > 0.45 ? G2 : G1;
      } else if (isle(wx - 5, wy - 7) < 1) c = isle(wx - 3, wy - 4) < 1 ? ROCK : ROCK2;          // its rock, hanging below the grass
      else {
        const cl = flbNoise(wx * 0.022 + s * 0.3, wy * 0.04, 1813) * 0.62 + flbNoise(wx * 0.06, wy * 0.09, 1814) * 0.38;
        const sh = cl - (flbNoise((wx - 3) * 0.022 + s * 0.3, (wy - 3) * 0.04, 1813) * 0.62 + flbNoise((wx - 3) * 0.06, (wy - 3) * 0.09, 1814) * 0.38);
        const shadow = isle(wx - 16, wy - 22) < 1.05;          // the ledge's shadow, thrown on the cloud
        const v = cl + bz * 0.12;
        c = v < 0.38 ? DEEP : v < 0.5 ? MID : sh + bz * 0.03 > 0.012 ? LIT : PINK;
        if (shadow) c = v < 0.5 ? SHAD : DEEP;
      }
      // the near cloud: dithered white, thicker toward the edges as it rushes past
      const nx = (i - cx) / zn, ny = (j - cy) / zn, nd = flbNoise(nx * 0.09 + 40, ny * 0.12, 1815), edge = Math.hypot(i - cx, (j - cy) * 1.6) / W;
      if (nd * (0.6 + edge) > 0.58 + bz * 0.18) c = nd > 0.72 ? WHITE : LIT;
      P[j * W + i] = c;
    }
    const g = C.g; g.putImageData(C.img, 0, 0);
    const toS = (wx, wy) => [cx + wx * Z, cy + wy * Z];
    // them on it: dark shapes with a shadow; she, small and green, at its near end
    const n = Math.max(1, Math.min(4, S.foes.length)), spots = [];
    for (let i = 0; i < n; i++) { const wx = 14 + i * 12, wy = (i % 2 ? 9 : -7); spots.push([wx, wy]); const [x, y] = toS(wx, wy), r = Math.max(1, Math.round(2 * Z)); g.fillStyle = '#1e3a20'; g.fillRect(Math.round(x - r + 1), Math.round(y - r + 1), r * 2, r * 2); g.fillStyle = '#140c18'; g.fillRect(Math.round(x - r), Math.round(y - r), r * 2, r * 2); }
    { const [x, y] = toS(-40, 6); g.fillStyle = '#46a42c'; g.fillRect(Math.round(x), Math.round(y), 2, 2); g.fillStyle = '#f4ffd8'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    // the hundred: each falls from near the camera toward its spot, shrinking, burning; a spark where it lands
    for (let i = 0; i < 100; i++) {
      const sp = spots[i % n], [tx, ty] = toS(sp[0] + (hash2(i, 1, 1803) - 0.5) * 50, sp[1] + (hash2(i, 2, 1803) - 0.5) * 34);
      const an = hash2(i, 3, 1803) * TAU, sr = 80 + hash2(i, 4, 1803) * 130, sx = cx + Math.cos(an) * sr, sy = cy + Math.sin(an) * sr * 0.7;
      const k = clamp((s - hash2(i, 5, 1803) * 0.55) / (D - 0.35), 0, 1), e = easeIn(k);
      if (k <= 0) continue;
      if (k >= 1) { if ((f + i) % 3) { g.fillStyle = i % 2 ? '#ffd890' : '#ff8a2e'; g.fillRect(Math.round(tx), Math.round(ty), 1, 1); } continue; }
      const x = lerp(sx, tx, e), y = lerp(sy, ty, e), dx = tx - x, dy = ty - y, L = Math.hypot(dx, dy) || 1, sz = Math.max(1, Math.round(3 * (1 - e))), tl = 3 + 12 * (1 - e);
      for (let j = 0; j < tl; j++) { g.fillStyle = j < 1 ? '#fff4c0' : j < tl * 0.5 ? '#ffb040' : '#c83818'; const w = j < tl * 0.4 ? sz : Math.max(1, sz - 1); g.fillRect(Math.round(x - dx / L * j), Math.round(y - dy / L * j), w, w); }
    }
    // (v0.70.10, the user: "instead of falling, can it look like hes jumping from arrow to arrow steadily getting closer
    // to the ground ... so his body gets farther and farther from the camera") five of the hundred are his: each is
    // placed so it is where he lands at the moment he lands, a little deeper each time (SunFx.hops)
    const HP = this.hops(s, D, cx, cy, toS);
    for (const h of HP.arrows) {
      if (h.e <= 0 || h.e >= 1) continue;
      const dx = h.tx - h.x, dy = h.ty - h.y, L = Math.hypot(dx, dy) || 1, sz = Math.max(1, Math.round(4 * (1 - h.e))), tl = 4 + 14 * (1 - h.e);
      // his arrows burn brighter and longer once he has stood on them
      const hot = s >= h.on;
      for (let j = 0; j < tl * (hot ? 1.4 : 1); j++) { g.fillStyle = j < (hot ? 2 : 1) ? '#fffbe8' : j < tl * 0.5 ? (hot ? '#ffe090' : '#ffb040') : j < tl ? '#ff8a2e' : '#c83818'; const w = j < tl * 0.4 ? sz : Math.max(1, sz - 1); g.fillRect(Math.round(h.x - dx / L * j), Math.round(h.y - dy / L * j), w, w); }
      // the kick: a ring of sparks off the arrow as he lands on it and as he leaves it
      for (const T of [h.on, h.off]) {
        const k = (s - T) / 0.12; if (k < 0 || k > 1) continue;
        const r = (1 + 9 * k) * (1 - h.e * 0.6);
        for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + h.seed; if ((i + f) % 3 === 0) continue; g.fillStyle = k < 0.4 ? '#fff4c0' : '#ff8a2e'; g.fillRect(Math.round(h.x + Math.cos(an) * r), Math.round(h.y + Math.sin(an) * r * 0.8), 1, 1); }
      }
    }
    const U = UI.g; U.save(); U.imageSmoothingEnabled = false; U.drawImage(C.c, 0, 0, W, H, 0, 0, AW, AH); U.restore();
    PairScene.speed((s * 2) % 1, AW / 2, AH / 2, '#ffffff', 0.3);
    // (v0.70.1, the user: "can the model for the hero not just be some rectangles") him, close under the camera, at
    // full detail: diving after the arrows, his blade out ahead of him and burning
    // him, smaller the deeper he goes: drawn whole in a buffer, then scaled down (a squash as he lands)
    {
      const B = this.dvb || (this.dvb = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 140; return { c, g: c.getContext('2d') }; })());
      B.g.clearRect(0, 0, 128, 140); this.diver(B.g, 60, 84, s, HP.pose);
      const sq = HP.pose.sq, sc = lerp(1, 0.3, HP.depth) * sq, sx = sc * (2 - sq);
      U.save(); U.imageSmoothingEnabled = false; if (HP.flip) { U.translate(Math.round(HP.x * 2), 0); U.scale(-1, 1); U.translate(-Math.round(HP.x * 2), 0); }
      U.drawImage(B.c, Math.round(HP.x * 2 - 60 * sx), Math.round(HP.y * 2 - (84 + (HP.pose.lFy + HP.pose.rFy) / 2) * sc), Math.max(1, Math.round(128 * sx)), Math.max(1, Math.round(140 * sc)));
      U.restore();
    }
    if (s < 0.06) { U.globalAlpha = 0.8 * (1 - s / 0.06); U.fillStyle = '#fff4e0'; U.fillRect(0, 0, AW, AH); U.globalAlpha = 1; }
    if (s > D - 0.06) { U.globalAlpha = 0.8 * ((s - D + 0.06) / 0.06); U.fillStyle = '#fff4e0'; U.fillRect(0, 0, AW, AH); U.globalAlpha = 1; }
  },
};

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // light gathering on her arrowhead while she holds: gold motes drawn in, quicker and brighter toward the release
  suGather(q, e, u, dt, t) {
    const v = e.v; if (!v || !v.p) return;
    const c = View.bladeAt(v), n = e.big ? 22 : 14;
    for (let i = 0; i < n; i++) {
      const ph = ((t * (1.4 + u * 2) + hash2(i, 3, 5)) % 1), r = (1 - ph) * (e.big ? 26 : 16) * (1.1 - u * 0.4), a0 = hash2(i, 6, 5) * TAU + ph * 2.5;
      q.fillStyle = ph > 0.75 ? SU_GOLD[4] : u > 0.7 ? SU_GOLD[3] : SU_GREEN[3];
      q.fillRect(Math.round(c.x + Math.cos(a0) * r), Math.round(c.y + Math.sin(a0) * r * 0.7), 1, 1);
    }
    if (u > 0.6) { q.fillStyle = SU_GOLD[4]; q.fillRect(Math.round(c.x) - 1, Math.round(c.y), 3, 1); q.fillRect(Math.round(c.x), Math.round(c.y) - 1, 1, 3); }
  },
  // an arrow in flight: dark shaft, bright head, a gold streak behind it (fire: burning along its length); up/down:
  // the long shot into the sky and back
  suArrow(q, e, u, dt) {
    const k = clamp(dt / e.life, 0, 1), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k), dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    if (k >= 1) return;
    const tl = e.up || e.down ? 60 : 30;
    for (let j = 0; j < tl; j++) { const s = Math.max(0, k * L - j); if (s <= 0) break; q.fillStyle = j < 4 ? SU_GOLD[4] : j < tl * 0.5 ? (e.fire ? SU_FIRE[1] : SU_GOLD[3]) : (e.fire ? SU_FIRE[2] : SU_GOLD[2]); q.fillRect(Math.round(e.x0 + ux * s), Math.round(e.y0 + uy * s), 1, 1); }
    for (let j = 0; j < 12; j++) { q.fillStyle = j < 3 ? '#e8e4f0' : '#4a3020'; q.fillRect(Math.round(x - ux * j), Math.round(y - uy * j), 1, 1); }
    q.fillStyle = SU_GREEN[3]; q.fillRect(Math.round(x - ux * 11 - uy), Math.round(y - uy * 11 + ux), 1, 1); q.fillRect(Math.round(x - ux * 11 + uy), Math.round(y - uy * 11 - ux), 1, 1);
  },
  // her arrow stuck in one of them, at a slant, its gold fletching; once his cut lights it, it burns away
  suStuck(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v || !v.p || e.u.down || (e.lit && t > e.lit + 0.5)) return;
    const x = v.x + e.dx, y = v.y + (v.lift || 0) + e.dy;
    for (let j = 0; j < 9; j++) { q.fillStyle = j > 6 ? SU_GREEN[3] : '#4a3020'; q.fillRect(Math.round(x - j), Math.round(y - j * 0.35), 1, 1); }
    if (!e.lit && Math.floor(t * 6) % 3 === 0) { q.fillStyle = SU_GOLD[4]; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    if (e.lit) skBlaze(q, Math.round(x - 14), Math.round(y - 22), 18, 26, (px, py) => { const d = Math.hypot(px - (x - 4), py - y); return d < 4 ? 0.9 * (1 - d / 4) : 0; }, { len: 12, seed: e.seed, t, wisp: 0.8 });
  },
  // (v0.70.1) the sun behind him at the split: a white burst, then a disc of gold light with rays between the arrows,
  // turning with them; it shrinks away as they swing down (a floor effect, so he hangs in front of it)
  suSun(q, e, u, dt, t) {
    const out = dt > e.turn ? 1 - clamp((dt - e.turn) / 0.15, 0, 1) : 1, R = (22 * easeOut(Math.min(1, dt / 0.22)) + Math.sin(t * 9) * 1) * out, rot = dt * 0.35;
    if (dt < 0.08) { const r = 22 * (1 - dt / 0.08) + 4; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r || (d > r * 0.7 && bayer(x & 7, y & 7) > 0.5)) continue; q.fillStyle = '#ffffff'; q.fillRect(Math.round(e.x + x), Math.round(e.y + y), 1, 1); } }
    if (R < 1) return;
    // the rays, out between the rings of arrows
    for (let i = 0; i < 20; i++) {
      const an = i / 20 * TAU + rot + 0.08, L = (i % 2 ? 70 : 110) * out;
      for (let r = R + 2; r < L; r += 1) { if ((r + i) % 2 || hash2(i, r >> 2, 71) < 0.3) continue; q.globalAlpha = 0.5 * (1 - r / L); q.fillStyle = i % 2 ? SU_GOLD[3] : SU_GOLD[4]; q.fillRect(Math.round(e.x + Math.cos(an) * r), Math.round(e.y + Math.sin(an) * r), 1, 1); }
    }
    q.globalAlpha = 1;
    for (let y = -R - 6; y <= R + 6; y++) for (let x = -R - 6; x <= R + 6; x++) {
      const d = Math.hypot(x, y), bz = bayer((x + 64) & 7, (y + 64) & 7);
      let c = null;
      if (d < R * 0.55) c = '#fffbe8'; else if (d < R * 0.8) c = '#ffe090'; else if (d < R) c = bz < 0.5 ? '#ffb040' : '#ffe090';
      else if (d < R + 6 && bz < 0.55 * (1 - (d - R) / 6)) c = '#ff8a2e';
      if (c) { q.fillStyle = c; q.fillRect(Math.round(e.x + x), Math.round(e.y + y), 1, 1); }
    }
  },
  // the sun of arrows: the arrow's two halves flying apart, then a hundred copies opening round him ring on ring, gold,
  // lighting in a sweep round the wheel, turning; at turn each swings to point down and they start to fall
  suWheel(q, e, u, dt, t) {
    if (dt < 0.25) {
      const k = dt / 0.25, sp = easeOut(k) * 26;
      for (const sg of [-1, 1]) { const x = e.sx + sg * sp, y = e.sy + sg * sp * 0.5 - (sg < 0 ? 4 : -4) * k; for (let j = 0; j < 7; j++) { q.fillStyle = j < 2 ? '#ffffff' : SU_GOLD[3]; q.fillRect(Math.round(x + j * sg * 0.6), Math.round(y - j * 0.8 * sg), 1, 1); } }
    }
    if (dt < 0.06) { const L = 120 * (1 - dt / 0.06); for (let i = -L; i <= L; i++) { q.fillStyle = Math.abs(i) < L * 0.3 ? '#ffffff' : SU_GOLD[3]; q.fillRect(Math.round(e.sx + i), Math.round(e.sy), 1, 1); if (Math.abs(i) < L * 0.5) q.fillRect(Math.round(e.sx), Math.round(e.sy + i * 0.6), 1, 1); } }
    const rot = dt * 0.35, rings = [[16, 30], [32, 54], [52, 80]];
    rings.forEach(([n, R], r) => {
      for (let j = 0; j < n; j++) {
        const dl = 0.03 + r * 0.06 + hash2(j, r, e.seed) * 0.03, kk = clamp((dt - dl) / 0.28, 0, 1); if (kk <= 0) continue;
        const a0 = j / n * TAU + r * 0.13 + rot, rr = R * (1 - Math.pow(1 - kk, 3)) + Math.sin(kk * Math.PI) * 5;
        const tk = smooth(clamp((dt - e.turn + 0.05 - hash2(j, r + 5, e.seed) * 0.08) / 0.12, 0, 1)), fall = Math.max(0, dt - e.turn - 0.1);
        let da = Math.PI / 2 - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
        const dir = a0 + da * tk, c = Math.cos(dir), s2 = Math.sin(dir);
        const x = e.x + Math.cos(a0) * rr, y = e.y + Math.sin(a0) * rr + fall * fall * 2600;
        const lit = dt > 0.15 + (j / n) * 0.24 + r * 0.04, fk = Math.floor(t * 20 + j) % 3;
        // fire streaming off its tail (once lit), the dark shaft, the bright head, its fletching
        if (lit) for (let m = 6; m < 16 + fk * 2; m++) { q.fillStyle = m < 9 ? SU_FIRE[0] : m < 12 ? SU_FIRE[1] : SU_FIRE[2]; q.fillRect(Math.round(x - c * m + (m > 11 ? (hash2(j, m, fk) - 0.5) * 2 : 0)), Math.round(y - s2 * m), 1, 1); }
        for (let m = 0; m < 9; m++) { q.fillStyle = m < 2 ? (lit ? '#ffffff' : SU_GOLD[4]) : lit ? '#3a1a0c' : SU_GOLD[2]; q.fillRect(Math.round(x - c * m), Math.round(y - s2 * m), 1, 1); }
        if (!lit) { q.fillStyle = SU_GREEN[3]; q.fillRect(Math.round(x - c * 8 - s2), Math.round(y - s2 * 8 + c), 1, 1); }
      }
    });
  },
  // the rain at the side: burning arrows coming down on the slant over all of them; each sticks in the ground where it
  // lands and burns a moment
  suRain(q, e, u, dt, t) {
    for (let i = 0; i < e.n; i++) {
      const st = hash2(i, 1, e.seed) * e.fall, fly = 0.22, k = (dt - st) / fly, x1 = lerp(e.x0, e.x1, hash2(i, 2, e.seed)), y1 = e.fy - 10 + hash2(i, 3, e.seed) * 24;
      if (k < 0) continue;
      if (k < 1) {
        const x = x1 - 60 * (1 - k), y = y1 - 260 * (1 - k);
        // a dark shaft with the fire streaming off it (dark, so it reads against the bright sky)
        for (let j = 0; j < 26; j++) { const px = Math.round(x - j * 0.23), py = Math.round(y - j); q.fillStyle = '#2a120c'; q.fillRect(px + 1, py, 1, 1); q.fillStyle = j < 3 ? '#ffffff' : j < 6 ? SU_FIRE[0] : j < 14 ? SU_FIRE[1] : SU_FIRE[2]; q.fillRect(px, py, j < 10 ? 2 : 1, 1); }
      } else if (dt - st - fly < 0.9) {
        // stuck in the ground, burning down
        for (let j = 0; j < 6; j++) { q.fillStyle = '#4a3020'; q.fillRect(Math.round(x1 - j * 0.23), Math.round(y1 - j), 1, 1); }
        const b = 1 - (dt - st - fly) / 0.9;
        if (Math.floor(t * 12 + i) % 3) { q.fillStyle = b > 0.5 ? SU_FIRE[1] : SU_FIRE[2]; q.fillRect(Math.round(x1 - 1), Math.round(y1 - 6 - b * 3), 2, Math.round(1 + b * 3)); }
      }
    }
  },
  // (v0.70.2) a burning arrow from the rain that he lands on to cut off: slanting under his feet, then kicked away
  suPerch(q, e, u, dt, t) {
    const k = Math.min(1, dt / 0.08), go = Math.max(0, dt - 0.12), d = e.flip ? 1 : -1, x = e.x + d * go * 60, y = e.y + 2 + go * go * 300;
    for (let j = 0; j < 14; j++) { const px = Math.round(x - d * (j - 7) * 0.9), py = Math.round(y + (j - 7) * 0.45); q.fillStyle = j < 2 ? '#ffffff' : '#3a1a0c'; q.fillRect(px, py, 1, 1); if (j > 8 && k >= 1) { q.fillStyle = (j + Math.floor(t * 20)) % 3 ? SU_FIRE[1] : SU_FIRE[2]; q.fillRect(px, py - 1 - (j % 2), 1, 1); } }
    if (dt < 0.12) { q.fillStyle = SU_FIRE[0]; q.fillRect(Math.round(e.x) - 1, Math.round(e.y) + 1, 3, 1); }
  },
  // his fire flowing off his blade onto her arrowhead: a stream of embers from one to the other
  suFeed(q, e, u, dt) {
    const hv = e.hv, av = e.av; if (!hv || !av || !hv.p || !av.p) return;
    const a = View.bladeAt(hv), b = View.bladeAt(av);
    for (let i = 0; i < 18; i++) { const ph = (dt * 3 + hash2(i, 1, 9)) % 1, x = lerp(a.x, b.x, ph) + Math.sin(ph * 9 + i) * 2, y = lerp(a.y, b.y, ph) - Math.sin(ph * Math.PI) * 6; q.fillStyle = ph > 0.8 ? SU_FIRE[0] : SU_FIRE[1]; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
  },
  // her arrow burning while she holds it drawn: one body of fire along the shaft, licking up
  suArrowFire(q, e, u, dt, t) {
    const v = e.v; if (!v || !v.p) return;
    const A = v.art.aim ? v.art.aim(v.p) : null, c = View.bladeAt(v), ux = A ? A.u.x : 1, uy = A ? A.u.y : 0, k = e.k * Math.min(1, dt / 0.15);
    skBlaze(q, Math.round(c.x - 22), Math.round(c.y - 30), 32, 38, (x, y) => {
      const s = clamp((x - c.x) * -ux + (y - c.y) * -uy, -2, 14), d = Math.hypot(x - (c.x - ux * s), y - (c.y - uy * s));
      return d < 3 ? k * (1 - d / 3) * (1 - s / 18) : 0;
    }, { len: 14 + 8 * k, seed: e.seed, t, wisp: 0.85 });
  },
  // the firebird: one body of fire, a bird as wide as the screen, its wings beating as it flies from her bow through
  // all of them; its tail streaming behind; it bursts on them at hitT
  // (v0.70.3) a straight cut of fire: white at the head as it runs from x0 to x1 in grow seconds, gold behind it, then
  // catching along its length and burning out (one body of fire, skBlaze)
  suLine(q, e, u, dt, t) {
    const g = clamp(dt / e.grow, 0, 1), dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, k = 1 - u, w = e.w || 2;
    const lx = Math.min(e.x0, e.x1), hx = Math.max(e.x0, e.x1), ly = Math.min(e.y0, e.y1), hy = Math.max(e.y0, e.y1);
    skBlaze(q, Math.round(lx - 8), Math.round(ly - 30 - w * 3), Math.round(hx - lx + 16), Math.round(hy - ly + 36 + w * 4), (x, y) => {
      const s = clamp(((x - e.x0) * dx + (y - e.y0) * dy) / (L * L), 0, 1); if (s > g) return 0;
      const d = Math.hypot(x - (e.x0 + dx * s), y - (e.y0 + dy * s)), R = w + 1.5;
      return d < R ? k * 1.15 * (1 - d / R) * clamp((dt - s * e.grow) / 0.08, 0, 1) : 0;
    }, { len: 8 + (10 + w * 3) * k, seed: e.seed, t, wisp: 0.9 });
    const n = Math.round(L);
    for (let i = 0; i <= n; i++) {
      const s = i / n, age = dt - s * e.grow; if (s > g || age > 0.22) continue;
      const x = Math.round(e.x0 + dx * s), y = Math.round(e.y0 + dy * s), h = Math.max(1, Math.round(w * (1 - age / 0.22)));
      q.fillStyle = age < 0.05 ? '#ffffff' : age < 0.12 ? SU_GOLD[4] : SU_GOLD[3]; q.fillRect(x, y - (h >> 1), 1, h);
    }
  },
  suBird(q, e, u, dt, t) {
    const hk = clamp(dt / e.hitT, 0, 1);
    if (dt > e.hitT + 0.1 || (e.until != null && hk >= e.until) || (e.from != null && hk < e.from)) return;
    let x, y, ang = 0, S;
    if (e.path) { const b = e.path(hk); x = b.x; y = b.y; ang = b.ang; S = b.S * (0.85 + 0.15 * e.k); }
    else { x = lerp(e.x0, e.x1 + 30, hk); y = lerp(e.y0, e.y1, hk) - Math.sin(hk * Math.PI) * 20; S = (0.8 + 0.7 * Math.min(1, dt / 0.25)) * (0.8 + 0.2 * e.k); }
    const K = 12, sh = e.share || {};
    // its shape (once a frame for both layers), in its own pixels, turned the way it flies: body, head, beak, three tail
    // streamers, and two wings raised in a V, each a curved band from the shoulder up and back to its tip, the near one
    // bigger, the far one a beat behind; notches cut into their back edges for feathers. G: how hot each point is (0:
    // outside); N: the near wing (drawn over him)
    if (sh.t !== t) {
      const wings = [[1, 0, -1], [0.8, 0.7, 1]].map(([sz, lag, sw]) => {
        const a = 0.45 + 0.6 * (0.5 + 0.5 * Math.sin(dt * 12 - lag)), pts = [];
        for (let i = 0; i <= K; i++) { const s2 = i / K; pts.push([(sw < 0 ? -6 : 8) + (sw < 0 ? -(22 * s2 + 30 * s2 * s2) : 26 * s2 - 22 * s2 * s2) * sz, -(110 * s2 - 12 * s2 * s2) * a * sz - 3, (13 * (1 - s2) + 3) * sz]); }
        return pts;
      });
      const wing = (W, lx, ly) => {
        let best = 0;
        for (let i = 0; i < K; i++) {
          const [ax, ay, aw] = W[i], [bx, by] = W[i + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, m = clamp(((lx - ax) * dx + (ly - ay) * dy) / L2, 0, 1);
          const ox = lx - ax - dx * m, oy = ly - ay - dy * m, d = Math.hypot(ox, oy), s2 = (i + m) / K;
          const back = ox * -dy + oy * dx < 0, notch = back && Math.sin(s2 * 26) > 0.2 ? 0.5 : 1;
          if (d < aw * notch) best = Math.max(best, 0.88 - s2 * 0.42);
        }
        return best;
      };
      const rest = (lx, ly) => {
        const body = Math.hypot((lx + 4) / 24, ly / 8);
        if (body < 1) return 0.95 - body * 0.2;
        if (Math.hypot((lx - 24) / 8, (ly + 6) / 6.5) < 1) return 0.9;
        if (lx > 30 && lx < 40 && Math.abs(ly + 6 - (lx - 30) * 0.2) < 2 - (lx - 30) * 0.18) return 0.9;
        if (lx < -20 && lx > -120) { const m = (-20 - lx) / 100; for (let k = -1; k <= 1; k++) { const cy = k * 11 * m + Math.sin(lx * 0.08 + dt * 11 + k * 2) * 5 * m + m * 6; if (Math.abs(ly - cy) < 3.2 * (1 - m) + 0.8) return 0.8 - m * 0.35; } }
        return wing(wings[1], lx, ly);
      };
      const c = Math.cos(ang), s = Math.sin(ang), cx = [-128, 48, 48, -128], cy = [-124, -124, 26, 26];
      const xs = cx.map((v, i) => (v * c - cy[i] * s) * S), ys = cx.map((v, i) => (v * s + cy[i] * c) * S);
      const L = Math.round(x + Math.min(...xs)), T = Math.round(y + Math.min(...ys)), W = Math.round(Math.max(...xs) - Math.min(...xs)), H = Math.round(Math.max(...ys) - Math.min(...ys));
      const G = new Float32Array(W * H), N = new Uint8Array(W * H);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const wx = L + i - x, wy = T + j - y, lx = (wx * c + wy * s) / S, ly = (-wx * s + wy * c) / S;
        const n = wing(wings[0], lx, ly);
        if (n > 0) { G[j * W + i] = n; N[j * W + i] = 1; } else G[j * W + i] = rest(lx, ly);
      }
      Object.assign(sh, { t, L, T, W, H, G, N, c, s });
    }
    const { L, T, W, H, G, N } = sh, near = e.part === 'near';
    // the fire licking up off it (behind it, with the far layer), then the bird itself over that: hot at its heart, gold to
    // red out along its wings and tail, a dark red edge round it so it reads against the bright sky
    if (!near) skBlaze(q, L, T - 20, W, H + 20, (px, py) => { const i = px - L, j = py - T; return i >= 0 && j >= 0 && i < W && j < H ? G[j * W + i] * 0.6 : 0; }, { len: 16, seed: e.seed, t, wind: -0.7, wisp: 0.85 });
    const f = Math.floor(dt * 15), mine = k => G[k] > 0 && (near ? N[k] === 1 : N[k] === 0), on = k => near ? N[k] === 1 : G[k] > 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i; if (!mine(k)) continue;
      const h = G[k], edge = !(i > 0 && on(k - 1) && i < W - 1 && on(k + 1) && j > 0 && on(k - W) && j < H - 1 && on(k + W));
      const fl = hash2(i >> 1, (j >> 1) + f, e.seed) * 0.08;
      q.fillStyle = edge ? '#6a1010' : h + fl > 0.92 ? '#fff4cc' : h + fl > 0.78 ? '#ffc050' : h + fl > 0.64 ? '#ff8a2e' : h + fl > 0.52 ? '#e0481c' : '#a82418';
      q.fillRect(L + i, T + j, 1, 1);
    }
    if (!near) { const ex = 25 * S, ey = -8 * S; q.fillStyle = '#ffffff'; q.fillRect(Math.round(x + ex * sh.c - ey * sh.s), Math.round(y + ex * sh.s + ey * sh.c), 2, 1); }          // its eye
  },
  // burning feathers drifting down after it bursts: little fire-edged feathers rocking as they fall
  suFeathers(q, e, u, dt, t) {
    for (let i = 0; i < e.n; i++) {
      const st = hash2(i, 1, e.seed) * 0.4, k = dt - st; if (k < 0) continue;
      const x = e.x + (hash2(i, 2, e.seed) - 0.5) * e.w + Math.sin(k * 3 + i) * 10, y = e.y - 40 * (1 - Math.exp(-k * 3)) * hash2(i, 3, e.seed) + k * k * 14 + k * 12, rock = Math.sin(k * 5 + i) * 0.6;
      const life = 1 - k / (e.life - 0.3); if (life <= 0) continue;
      for (let j = -3; j <= 3; j++) { q.fillStyle = Math.abs(j) > 2 ? SU_FIRE[2] : life > 0.5 ? SU_FIRE[0] : SU_FIRE[1]; q.fillRect(Math.round(x + j * Math.cos(rock)), Math.round(y + j * Math.sin(rock)), 1, 1); }
      if (life > 0.4) { q.fillStyle = SU_FIRE[1]; q.fillRect(Math.round(x - Math.sin(rock)), Math.round(y + Math.cos(rock)), 1, 1); }
    }
  },
});
