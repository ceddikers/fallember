'use strict';
// GREAT BELL (v0.75.0), the duelist and the healer: their pair move (plan 28). It plays as a scene in the Bell Yard,
// a frozen courtyard inside old abbey walls at night (painted here), through js/pairscene.js, with effects of its own
// here, every one drawn for this move.
// The idea: she rings, he skates. Every note she rings, he goes faster, until her last note brings a bell of light down
// out of the sky.
// The WOW moment: a bell of gold light as big as a house drops out of the empty bell tower over them and slams down,
// trapping them. He skates circles round it cutting it, every cut ringing it. Then he drives his rapier into it from
// above with everything, and the toll blasts out across the whole field.
//
//   the pose       she rings her hand bell once, a ring of gold out across the ice. He pushes off backwards and spins.
//   on the beat    four times: she rings, a gold ring of sound out across the ice, and he skates through one of them
//                  on it, a long cut, a different one each time, each pair quicker than the last.
//   up             she lifts her bell high. Up in the empty bell tower, a bell of gold light forms.
//   the bell       it drops, and slams down over them with a sound that shakes everything, the ice cracking out
//                  from it in a star. Black flash.
//   round it       he skates round the bell in a tight circle, faster and faster, six cuts across it; each one rings
//                  it, a gold shock that goes through everything inside. Her bell answers every other one.
//   the last ring  she rings once, loudest. The great bell glows white.
//   together       he leaps over it, turning, and drives his rapier down into its crown with everything. It tolls: a
//                  huge ring of gold across the whole field, the ice shattering, and the bell breaks into light.
//                  Black flash.
//   the echo       three more rings go out, quieter each time. Gold snow falls.
//   after          he comes down and slides to a stop beside her, a spray of ice. She lowers her bell. It heals the
//                  party a little; every enemy it hit has lost its good effects.

const GB = {
  pose: 4.1,
  ring: [4.6, 5.32, 5.94, 6.48], cutAt: 0.2,
  up: 7.0, form: 7.2, drop: 7.95, slam: 8.15,
  circ: 8.45, cuts: [8.72, 9.02, 9.3, 9.56, 9.8, 10.02],
  last: 10.4, leap: 10.62, drive: 11.12, shatter: 11.24,
  echo: [11.7, 12.15, 12.6], stop: 12.95, after: 13.3, heal: 13.5, home: 14.9, finish: 16.1,
};
GB.cut = GB.ring.map(r => +(r + GB.cutAt).toFixed(3));
const GB_GOLD = ['#3a2408', '#a0661a', '#e8b040', '#ffe6a0', '#ffffff'];          // her bell's
const GB_DUEL = ['#1c0a4c', '#44209c', '#7a48e4', '#b88eff', '#ffffff'];          // his violet
const GB_ICE = ['#1a2a44', '#3c5a80', '#7aa0c8', '#c8e0f4', '#ffffff'];
const GB_BELL = { w: 118, h: 112 };          // the great bell's size (at least; wider for a wide pack)
// the bell's outline at height f (0 the crown .. 1 the lip): its half width as a share of the lip's
const gbProfile = f => f < 0.24 ? 0.12 + 0.46 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - f / 0.24, 2))) : f < 0.7 ? 0.58 + 0.05 * ((f - 0.24) / 0.46) - 0.03 * Math.sin((f - 0.24) / 0.46 * Math.PI) : 0.63 + 0.37 * Math.pow((f - 0.7) / 0.3, 1.6);
// the bell's wall in plates (gbShatter): rows down it, columns round it (and a few faint ones from the back)
function gbPlates(P, seed) {
  const out = [], F = [0.03, 0.15, 0.29, 0.44, 0.59, 0.74, 0.88, 1], R = F.length - 1;
  for (const back of [true, false]) {
    const N = back ? 5 : 9, at = (r, c) => {
      const f = clamp(F[r] + (r && r < R ? (hash2(r, c, seed + back) - 0.5) * 0.1 : 0), 0, 1), th = Math.PI * clamp((c + (c && c < N ? (hash2(c, r, seed + 5) - 0.5) * 0.6 : 0)) / N, 0, 1);
      return [P.cx - Math.cos(th) * gbProfile(f) * P.w / 2, P.G - P.h + f * P.h];
    };
    for (let r = 0; r < R; r += back ? 2 : 1) for (let c = 0; c < N; c++) {
      const K = [at(r, c), at(r, c + 1), at(r + 1, c + 1), at(r + 1, c)], x = K.reduce((n, k) => n + k[0], 0) / 4, y = K.reduce((n, k) => n + k[1], 0) / 4, h = i => hash2(r * 9 + c, i, seed + (back ? 50 : 0));
      out.push({ x, y, back, r: h(1), q: K.map(k => [k[0] - x, k[1] - y]), vx: (x - P.cx) * (1.7 + 1.9 * h(2)) + (h(3) - 0.5) * 50, vy: -(30 + 95 * h(4)) - (R - r) * 11, gy: P.G + (back ? -14 + 12 * h(5) : 26 * h(5) - 2), tw: 5 + 9 * h(6), ro: (h(7) - 0.5) * 9 });
    }
  }
  return out;
}
// one plate in whole pixels, see-through like the bell was: its body, a dark lower edge, a lit upper edge, a glint across (P: edge, body, light); gone: coming apart
function gbPlate(q, K, P, gone, seed) {
  const ys = K.map(k => k[1]), y0 = Math.round(Math.min(...ys)), y1 = Math.round(Math.max(...ys));
  for (let y = y0; y <= y1; y++) {
    let a = 1e9, b = -1e9;
    for (let i = 0; i < K.length; i++) {
      const A = K[i], B = K[(i + 1) % K.length], lo = Math.min(A[1], B[1]), hi = Math.max(A[1], B[1]), yy = clamp(y, Math.min(...ys), Math.max(...ys));
      if (yy < lo || yy > hi) continue;
      const x = hi - lo < 0.01 ? A[0] : A[0] + (B[0] - A[0]) * (yy - A[1]) / (B[1] - A[1]); a = Math.min(a, x); b = Math.max(b, x); if (hi - lo < 0.01) { a = Math.min(a, B[0]); b = Math.max(b, B[0]); }
    }
    if (b < a) continue;
    a = Math.round(a); b = Math.round(b);
    if (gone > 0) { for (let x = a; x <= b; x++) if (hash2(x - a, y - y0, seed) > gone) { const ed = x === a || y === y0; q.globalAlpha = ed ? 1 : 0.5; q.fillStyle = ed ? P[2] : x === b || y === y1 ? P[0] : P[1]; q.fillRect(x, y, 1, 1); } q.globalAlpha = 1; continue; }
    const rim = y === y0 || y === y1, g0 = a + ((y1 - y) * 0.7 + seed % 9) % Math.max(9, b - a + 4);
    q.globalAlpha = rim ? 1 : 0.5; q.fillStyle = y === y0 ? P[2] : y === y1 ? P[0] : P[1]; q.fillRect(a, y, b - a + 1, 1);
    q.globalAlpha = 0.75; q.fillStyle = P[2]; if (!rim && g0 < b - 2) q.fillRect(Math.round(g0), y, 2, 1);
    q.globalAlpha = 1; q.fillRect(a, y, 1, 1); q.fillStyle = P[0]; q.fillRect(b, y, 1, 1);
  }
}
// where it comes down: over the middle of them, wide enough for all of them
function gbBellAt(A) {
  const xs = [0, 1, 2].map(k => A.foe(k)[0]), [, my] = A.mid();
  const w = Math.max(GB_BELL.w, Math.max(...xs) - Math.min(...xs) + 96);
  return { cx: (Math.max(...xs) + Math.min(...xs)) / 2 - 6, G: my + 2, w, h: clamp(w * 0.9, GB_BELL.h, 196) };
}
// his circle round it: a point at angle an (0 in front, going round to his right)
const gbRound = (P, an) => ({ x: P.cx + Math.sin(an) * (P.w / 2 + 26), y: P.G + Math.round(Math.cos(an) * 12), front: Math.cos(an) > 0 });
// how far round he has gone at scene time q: faster and faster
const gbAng = q => { const d = q - GB.circ; return d * 7 + d * d * 4.2; };

MOVES.greatBell = (function () {
  const B = [];
  // his whole track rides on the first blow (times from its moment); hers is the pair's keys
  const T0 = GB.cut[0];
  const cuts = [
    [['cutG', 'cut', 'cutF']], [['thG', 'th', 'thF']], [['upG', 'up', 'upF']], [['spTk', 'spCut', 'spCutF']],
  ];
  const track = [
    // the pose: off backwards, a spin
    [GB.pose - 0.05, 'glG', 0.08], [GB.pose + 0.2, 'spA', 0.05], [GB.pose + 0.3, 'spB', 0.05], [GB.pose + 0.4, 'spA', 0.05], [GB.pose + 0.55, 'gl', 0.12],
    // on the beat: gliding in, the cut through, gliding on
    ...GB.cut.flatMap((c, k) => { const [g, s, f] = cuts[k][0]; return [[c - 0.24, 'gl', 0.08], [c - 0.07, g, 0.04], [c, s, 0.03, 'in'], [c + 0.14, f, 0.08, 'out'], [c + 0.3, 'gl', 0.12]]; }),
    // up: back by her, low and ready, watching it form
    [GB.up - 0.1, 'glG', 0.15], [GB.slam - 0.05, 'braced', 0.04, 'in'], [GB.slam + 0.2, 'glG', 0.12],
    // round it: the lean of the tight circle, a cut across it each time
    ...GB.cuts.flatMap((c, k) => [[c - 0.12, 'gl', 0.05], [c - 0.05, k % 2 ? 'cutG' : 'swG', 0.03], [c, k % 2 ? 'cut' : 'sw', 0.03, 'in'], [c + 0.09, k % 2 ? 'cutF' : 'swF', 0.05, 'out']]),
    [GB.last - 0.15, 'gl', 0.1],
    // together: up, turning in the air over it; down onto its crown point first
    [GB.leap - 0.1, 'axCr', 0.06], ...[0, 1, 2, 3, 4, 5].map(i => [GB.leap + 0.05 + i * 0.065, i % 2 ? 'axB' : 'axA', 0.03]),
    [GB.drive - 0.12, 'fxG', 0.05], [GB.drive, 'fxDv', 0.03, 'in'], [GB.shatter + 0.1, 'fxDv', 0.1],
    // the fall and the slide to a stop
    [GB.shatter + 0.28, 'hop', 0.08], [GB.shatter + 0.46, 'axL', 0.04, 'in'], [GB.shatter + 0.62, 'axF', 0.1, 'out'], [GB.shatter + 0.85, 'gl', 0.15],
    [GB.stop - 0.06, 'rsSkid0', 0.05], [GB.stop + 0.08, 'rsSkid', 0.06, 'in'], [GB.after, 'glG', 0.15], [GB.after + 0.4, 'salute', 0.2],
    [GB.home - 0.1, 'ready', 0.2],
  ];
  B.push({ at: T0, input: 'auto', beat: true, wt: 0, gbTrack: true, keys: track.map(k => [+(k[0] - T0).toFixed(3), ...k.slice(1)]) });
  // on the beat: through one of them on each of her rings
  GB.cut.forEach((at, k) => B.push({ at, input: 'auto', hop: k, wt: 3, str: 0.55, mark: 1, gbBeat: k, keys: [] }));
  // the bell slamming down on them
  B.push({ at: GB.slam, input: 'auto', partner: true, hop: 0, all: true, wt: 6, mag: 0.7, str: 0.4, el: 'light', gbSlam: true, keys: [] });
  // round it: each cut rings it through all of them
  GB.cuts.forEach((at, k) => B.push({ at: at + 0.03, input: 'auto', hop: 0, all: true, wt: 2, str: 0.3, mark: k % 2, gbRound: k, keys: [] }));
  // the toll; the bell breaking; the echoes
  B.push({ at: GB.drive + 0.02, input: 'auto', hop: 0, all: true, wt: 9, str: 1.2, mark: 1, gbToll: true, keys: [] });
  B.push({ at: GB.shatter + 0.04, input: 'auto', partner: true, hop: 0, all: true, wt: 4, mag: 0.6, str: 0.3, el: 'light', dispel: true, gbShatter: true, keys: [] });
  GB.echo.forEach((at, k) => B.push(Object.assign({ at, input: 'auto', partner: k % 2 === 0, hop: 0, all: true, wt: 2, mag: 0.3 - k * 0.06, str: 0.25 - k * 0.05, el: 'light', gbEcho: k, keys: [] },
    k === GB.echo.length - 1 ? { reap: 1 } : {})));
  // and a little healing for the party
  B.push({ at: GB.heal, input: 'auto', partner: true, wt: 0, healParty: 0.45, gbHeal: true, keys: [] });
  return {
    name: 'Great Bell', who: 'duelist', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, charged: true, hops: true,
    hint: "With the healer. Press the keys while you both charge up. She rings and you skate through them; her bell of light comes down over them, you cut it ringing, then drive your blade into it.",
    note: "Needs both ultimate rings full, and empties them. Once a fight. Heals the party a little and strips the enemies' good effects. Takes the healer's turn too. Both must be in the front three.",
    lead: [[0.14, 'salute', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [GB.pose - 0.2, 'ready', 0.1]],
    blows: B,
    tail: [[GB.finish - GB.heal - 0.6, 'idle', 0.3]], end: 0.9,
    pair: { who: 'healer', area: 'bellyard', beatLand: true, portAt: 1.05, bannerOut: 1.0, finish: GB.finish,
      place: { actor: [250, 292], partner: [204, 286] },
      lines: [[2.5, 'healer', 'Keep time.', 0.8], [3.3, 'duelist', 'Set it.', 0.6]],
      title: [GB.pose + 0.05, [['GREAT', 'duelist'], ['BELL', 'healer']], 1.0],
      slow: [[GB.slam - 0.02, 0.3, 0.3], [GB.last - 0.02, 0.2, 0.4], [GB.drive - 0.02, 0.3, 0.25]],
      cutins: [[GB.up - 0.2, 'healer', 0.45, { y: 236, side: -1 }], [GB.leap - 0.25, 'duelist', 0.45, { y: 46, side: 1 }]],
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [GB.pose - 0.1, 'pair', 2.3, 0.15, 0.03],
        [GB.ring[0] - 0.15, 'wide', 1.3, 0.25, 0.02, { dx: 20 }],          // the rings out across the ice
        [GB.cut[1] - 0.12, 'foes', 1.55, 0.2, 0.03],
        [GB.cut[3] - 0.1, 'foes', 1.7, 0.15, 0.04],
        [GB.up - 0.1, 'partner', 2.0, 0.25, 0.03, { dy: -10 }],          // her bell lifted
        [GB.form, 'foes', 1.05, 0.4, 0.02, { dy: -80 }],          // up at the tower: the bell forming
        [GB.drop + 0.02, 'foes', 1.1, 0.12, 0.03, { dy: -40 }],          // down with it
        [GB.slam + 0.1, 'foes', 1.05, 0.25, 0.04, { dy: -60 }],
        [GB.circ + 0.4, 'foes', 1.2, 0.4, 0.03, { dy: -50 }],          // round and round it
        [GB.last - 0.1, 'partner', 2.2, 0.15, 0.03],          // her loudest
        [GB.leap - 0.02, 'foes', 1.2, 0.25, 0.03, { dy: -70 }],          // up over it with him
        [GB.drive + 0.05, 'wide', 1.0, 0.1, 0.02, { dy: -20 }],          // the toll across everything
        [GB.echo[1], 'foes', 1.2, 0.5, 0.02, { dy: -20 }],
        [GB.after - 0.2, 'pair', 2.3, 0.4, 0.03],
        [GB.home - 0.1, 'pair', 1.8, 0.5],
      ],
      frames: [
        [GB.cut[3], 'speed', 0.25, { at: 'foes', col: '#eadcff', a: 0.35 }],
        [GB.slam, 'impact', 0.07, { at: 'foes' }], [GB.slam + 0.07, 'speed', 0.45, { at: 'foes', col: '#ffe6a0' }],
        [GB.cuts[5], 'speed', 0.25, { at: 'foes', col: '#ffe6a0', a: 0.35 }],
        [GB.drive, 'impact', 0.08, { at: 'foes' }], [GB.drive + 0.08, 'speed', 0.7, { at: 'foes', col: '#ffe6a0' }],
      ],
      path(A) {
        const H = A.home.actor, M = A.home.partner, P = gbBellAt(A), dv = [[0, H[0], H[1], 'cut', 0, false]];
        // the pose: pushed off backwards, a spin on the spot
        dv.push([GB.pose, H[0], H[1], 'cut', 0, false], [GB.pose + 0.45, H[0] - 18, H[1] + 2, 'out', 0, false]);
        let x = H[0] - 18, y = H[1] + 2;
        // on the beat: a long glide in to each and straight through, carrying on past; turned when he goes back left
        GB.cut.forEach((c, k) => {
          const [fx, fy] = A.foe(k), from = x < fx ? -1 : 1, fl = from > 0;
          dv.push([c - 0.24, x, y, 'cut', 0, fl], [c - 0.03, fx + from * 34, fy + 2, 'io', 0, fl], [c + 0.2, fx - from * 40, fy + 2, 'out', 0, fl]);
          x = fx - from * 40; y = fy + 2;
        });
        // back in front of the healer while the bell forms; out to its front as it lands
        dv.push([GB.up - 0.05, x, y, 'cut', 0, x > H[0]], [GB.form + 0.3, H[0] + 6, H[1] + 2, 'io', 0, false]);
        const r0 = gbRound(P, 0);
        dv.push([GB.circ - 0.1, H[0] + 6, H[1] + 2, 'cut', 0, false], [GB.circ, r0.x, r0.y, 'in', 0, false]);
        // round it: points every few hundredths, turned the way he is going (left as he crosses the back)
        for (let q = GB.circ + 0.04; q <= GB.leap + 0.001; q += 0.04) { const p = gbRound(P, gbAng(q)); dv.push([+q.toFixed(3), p.x, p.y, 'lin', 0, !p.front]); }
        // together: up over it turning, over its crown, down into it; the fall off the far side; the slide back to her
        const pl = gbRound(P, gbAng(GB.leap));
        dv.push([GB.drive - 0.15, P.cx - 6, P.G - 2, 'out', P.h + 40, false], [GB.drive, P.cx, P.G - 2, 'in', P.h + 4, false]);
        dv.push([GB.shatter + 0.15, P.cx, P.G - 2, 'cut', P.h - 6, false], [GB.shatter + 0.48, P.cx + 14, P.G + 2, 'in', 0, false]);
        // back across the ice to her through the echoes, a long glide, and a skid to a stop
        dv.push([GB.shatter + 0.7, P.cx + 4, P.G + 2, 'out', 0, true], [GB.stop - 0.05, M[0] + 64, M[1] + 4, 'io', 0, true], [GB.after, M[0] + 30, M[1] + 4, 'out', 0, true], [GB.after + 0.35, M[0] + 30, M[1] + 4, 'cut', 0, false]);
        dv.push([GB.home, M[0] + 30, M[1] + 4, 'cut', 0, false], [GB.home + 0.45, H[0], H[1], 'io', 0, false]);
        void pl;
        return { actor: dv, partner: [[0, M[0], M[1], 'cut', 0, false]] };
      },
      // her own track
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3],
        [GB.pose - 0.15, 'tollUp', 0.1], [GB.pose, 'toll', 0.04, 'in'], [GB.pose + 0.2, 'tollF', 0.1, 'out'],
        ...GB.ring.flatMap(r => [[r - 0.14, 'tollUp', 0.06], [r, 'toll', 0.03, 'in'], [r + 0.16, 'tollF', 0.08, 'out']]),
        [GB.up - 0.15, 'raiseUp', 0.1], [GB.up, 'raise', 0.05, 'in'], [GB.slam + 0.1, 'raiseF', 0.15],
        ...GB.cuts.filter((c, k) => k % 2).flatMap(c => [[c - 0.1, 'tollUp', 0.05], [c + 0.02, 'toll', 0.03, 'in'], [c + 0.14, 'tollF', 0.06, 'out']]),
        [GB.last - 0.2, 'tollUp', 0.12], [GB.last, 'toll', 0.03, 'in'], [GB.last + 0.25, 'tollF', 0.12, 'out'],
        [GB.echo[0] - 0.1, 'raiseUp', 0.12], [GB.heal - 0.1, 'raise', 0.08, 'in'], [GB.heal + 0.4, 'ready', 0.25], [GB.finish - 0.5, 'idle', 0.3],
      ],
      fx: (V, a, t, due) => BellFx.act(V, a, t, due),
      land: (V, e) => BellFx.land(V, e),
    },
  };
})();
PAIR_MOVES['duelist+healer'] = 'greatBell';

// ---------------------------------------------------------------- what it looks like
const BellFx = {
  scene() { const S = typeof PairScene !== 'undefined' ? PairScene.S : null; return S && S.ported ? S : null; },
  at(u, T) { return (typeof PairScene !== 'undefined' && PairScene.posAt(u, T)) || { x: u.x, y: u.y, up: 0 }; },
  foes(V, S) { return (S ? S.foes : V.F.living('enemy')).filter(u => !u.down && !(typeof PairScene !== 'undefined' && PairScene.hides(u))); },
  foeOf(S, a, k) { return S && S.foes.length ? S.foes[((k % S.foes.length) + S.foes.length) % S.foes.length] : a.target; },
  hitOf(V, u) { const A = V.artOf(u), v = V.of(u); return { x: u.x - (A.hitX || 5), y: u.y - (A.hitY || 25) + ((v && v.lift) || 0) }; },
  bell(S) { return S ? gbBellAt(PairScene.api(S)) : { cx: 450, G: 290, w: GB_BELL.w, h: GB_BELL.h }; },
  act(V, a, t, due) {
    const T0 = a.t0, S = this.scene(), hv = V.of(a.partner), dv = V.of(a.actor), at = k => T0 + GB[k], es = this.foes(V, S), P = this.bell(S);
    // the ice spray off his blades, the whole scene
    if (due('gb-skate', at('pose'))) Fx.kind('gbSkate', { a, t0: at('pose'), life: GB.home - GB.pose + 0.5, seed: 300 });
    // ---- the pose: her bell rung once, a ring of gold out across the ice
    if (due('gb-pose', at('pose'))) {
      const T = at('pose');
      Sfx.play('bellHit', T - t, 3); Sfx.play('ting', T - t + 0.05); Sfx.play('windA', T - t + 0.2);
      Fx.kind('gbRing', { a, t0: T, life: 0.9, R: 360, seed: 301 });
      V.lights.push({ follow: hv, r: 100, col: [255, 220, 140], a: 0.3, t0: T, life: 0.5 });
    }
    // ---- on the beat: her ring; his cut through one of them on it
    GB.ring.forEach((r, k) => {
      if (due('gb-r' + k, T0 + r)) { const T = T0 + r; Sfx.play('bellHit', T - t, 2 + k); Fx.kind('gbRing', { a, t0: T, life: 0.7, R: 300, seed: 302 + k }); V.lights.push({ follow: hv, r: 80, col: [255, 220, 140], a: 0.25, t0: T, life: 0.3 }); }
      if (due('gb-c' + k, T0 + GB.cut[k] - 0.04)) {
        const T = T0 + GB.cut[k] - 0.04, u = this.foeOf(S, a, k), c = this.hitOf(V, u), o0 = this.at(a.actor, T - 0.2), o1 = this.at(a.actor, T + 0.2);
        Sfx.play(k % 2 ? 'dPush' : 'windB', T - t); Sfx.play('csLock', T - t + 0.04);
        Fx.kind('gbCut', { x0: o0.x, x1: o1.x, y: c.y, k, t0: T, life: 0.4, seed: 310 + k });
      }
    });
    // ---- up: her bell lifted; the great bell forming up in the empty tower
    if (due('gb-up', at('up'))) { const T = at('up'); Sfx.play('csLock', T - t); Sfx.play('gWind', T - t + 0.1); Sfx.play('ting', at('form') - t); }
    if (due('gb-bell', at('form'))) {
      const T = at('form');
      a.gbBell = Fx.kind('gbBell', { a, P, T0, hits: [], t0: T, life: GB.shatter - GB.form + 0.02, seed: 320 });
      Fx.kind('gbMotes', { a, P, T0, t0: T - 0.1, life: GB.drop - GB.form + 0.15, seed: 321 });
      V.lights.push({ x: BY.arch[0], y: BY.arch[1], r: 200, col: [255, 220, 140], a: 0.35, t0: T, life: GB.drop - GB.form });
    }
    // ---- the bell: dropped, slammed down over them; the ice cracking out in a star
    if (due('gb-drop', at('drop'))) { const T = at('drop'); Sfx.play('windC', T - t); Sfx.play('gust', T - t + 0.05); }
    if (due('gb-slam', at('slam') - 0.02)) {
      const T = at('slam') - 0.02;
      Sfx.play('ultBoom', T - t); Sfx.play('bellHit', T - t + 0.01, 0); Sfx.play('crack', T - t + 0.03); Sfx.play('bellHit', T - t + 0.08, 1);
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#fff0c8', a: 0.2 });
      V.lights.push({ x: P.cx, y: P.G - 40, r: 360, col: [255, 220, 150], a: 0.5, t0: T, life: 0.6 });
      V.shake = { t0: T, amp: 10 };
      Fx.kind('gbCrack', { x: P.cx, y: P.G, w: P.w, t0: T, life: GB.finish - GB.slam, seed: 322 });
      Fx.kind('gbRing', { x: P.cx, y: P.G, t0: T + 0.02, life: 0.6, R: 260, seed: 323 });
    }
    // ---- round it: each cut across it rings it, a gold shock through everything inside
    GB.cuts.forEach((c, k) => {
      if (!due('gb-k' + k, T0 + c - 0.02)) return;
      const T = T0 + c - 0.02, o = this.at(a.actor, T), side = o.x < P.cx ? -1 : 1;
      Sfx.play(k % 2 ? 'dPush' : 'windB', T - t); Sfx.play('bellHit', T - t + 0.02, (k * 2) % 6);
      Fx.kind('gbScrape', { x: P.cx + side * (P.w * 0.5 - 6), y: P.G - 20 - (k % 3) * 18, side, t0: T, life: 0.3, seed: 330 + k });
      Fx.kind('gbPulse', { P, t0: T + 0.02, life: 0.45, big: k === GB.cuts.length - 1, seed: 340 + k });
      V.lights.push({ x: P.cx, y: P.G - 50, r: 220, col: [255, 220, 150], a: 0.3, t0: T, life: 0.25 });
      if (a.gbBell && a.gbBell.hits) a.gbBell.hits.push(T);
      V.shake = { t0: T, amp: 2 + k * 0.6 };
    });
    // ---- the last ring: hers, loudest; the bell glowing white
    if (due('gb-last', at('last'))) {
      const T = at('last');
      Sfx.play('bellHit', T - t, 0); Sfx.play('bellHit', T - t + 0.04, 3); Sfx.play('ting', T - t + 0.08); Sfx.play('ignite', T - t + 0.1);
      Fx.kind('gbRing', { a, t0: T, life: 1.0, R: 420, big: true, seed: 350 });
      V.lights.push({ follow: hv, r: 140, col: [255, 230, 160], a: 0.45, t0: T, life: 0.5 });
    }
    // ---- together: his leap, the drive into its crown; the toll across everything; the bell breaking into light
    if (due('gb-leap', at('leap'))) { const T = at('leap'); Sfx.play('windB', T - t); Sfx.play('windA', T - t + 0.2); Fx.kind('gbAfter', { a, t0: T, life: GB.drive - GB.leap + 0.25, seed: 360 }); }
    if (due('gb-drive', at('drive') - 0.02)) {
      const T = at('drive') - 0.02;
      Sfx.play('crack', T - t); Sfx.play('ultBoom', T - t + 0.01); Sfx.play('bellHit', T - t + 0.02, 0); Sfx.play('bellHit', T - t + 0.12, 0); Sfx.play('gust', T - t + 0.1);
      Fx.kind('gbToll', { x: P.cx, y: P.G, P, t0: T + 0.02, life: 1.0, seed: 361 });
      HeroFx.flashes.push({ t0: T + 0.03, life: 0.06, col: '#fff0c8', a: 0.25 });
      V.lights.push({ x: P.cx, y: P.G - 40, r: 520, col: [255, 225, 160], a: 0.55, t0: T, life: 0.8 });
      V.shake = { t0: T, amp: 12 };
    }
    if (due('gb-shatter', at('shatter'))) {
      const T = at('shatter');
      Sfx.play('crack', T - t); Sfx.play('ting', T - t + 0.03); Sfx.play('lance', T - t + 0.05);
      Fx.kind('gbShatter', { P, t0: T, life: 2.0, seed: 362 });
      Fx.kind('gbSnow', { t0: T + 0.1, life: GB.finish - GB.shatter, seed: 363 });
    }
    GB.echo.forEach((e, k) => {
      if (!due('gb-e' + k, T0 + e)) return;
      const T = T0 + e; Sfx.play('bellHit', T - t, 2 + k * 2);
      Fx.kind('gbToll', { x: P.cx, y: P.G, P, echo: 1 - k * 0.3, t0: T, life: 0.8, seed: 370 + k });
      V.lights.push({ x: P.cx, y: P.G - 30, r: 300, col: [255, 220, 150], a: 0.3 - k * 0.07, t0: T, life: 0.4 });
    });
    // ---- after: the slide to a stop by her; the heal (gold coming down over the two of them)
    if (due('gb-stop', at('stop'))) { const T = at('stop'); Sfx.play('skate', T - t); Sfx.play('dStop', T - t + 0.02); }
    if (due('gb-slide', at('stop') + 0.05)) { const T = at('stop') + 0.05; Sfx.play('windB', T - t); Fx.kind('gbSpray', { a, t0: T, life: GB.after - GB.stop + 0.3, seed: 380 }); }
    if (due('gb-heal', at('heal'))) {
      const T = at('heal');
      Sfx.play('ting', T - t); Sfx.play('csLock', T - t + 0.1);
      for (const h of V.F.living('hero')) Fx.kind('gbBless', { u: h, t0: T + (h.id % 3) * 0.05, life: 0.9, seed: 390 + h.id });
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t;
    if (!hit) return;
    const all = [a.target, ...(e.splash || []).map(s => s.unit)].filter(Boolean);
    for (const w of all) {
      const c = this.hitOf(V, w);
      if (d.gbBeat != null) Fx.kind('gbHit', { x: c.x, y: c.y, big: false, violet: true, t0: T, life: 0.3, seed: 400 + w.id });
      else if (d.gbSlam || d.gbToll) Fx.kind('gbHit', { x: c.x, y: c.y, big: true, t0: T + (w.id % 3) * 0.02, life: 0.4, seed: 410 + w.id });
      else if (d.gbRound != null || d.gbEcho != null || d.gbShatter) Fx.kind('gbHit', { x: c.x + (hash2(w.id, e.blow.i, 4) - 0.5) * 12, y: c.y + (hash2(w.id, e.blow.i, 5) - 0.5) * 12, t0: T, life: 0.25, seed: 420 + w.id + e.blow.i });
    }
  },
};

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // ---- (v0.75.0) Great Bell's own
  // a ring of sound out across the ice: two thin gold rings flat on the floor, a glint running round each, notes of
  // light lifting off them as they go; from her feet (a) or from a point
  gbRing(q, e, u, dt, t) {
    let x = e.x, y = e.y;
    if (e.a) { const v = View.of(e.a.partner); if (!v) return; x = v.x; y = v.y + 2; }
    for (let r = 0; r < 2; r++) {
      const k = clamp(u * 1.15 - r * 0.12, 0, 1); if (k <= 0 || k >= 1) continue;
      const R = 10 + e.R * easeOut(k), al = (1 - k) * (e.big ? 1 : 0.8), n = Math.round(R * 1.4);
      for (let i = 0; i < n; i++) { const an = i / n * TAU; if (hash2(i, r, e.seed) < k * 0.5) continue; q.globalAlpha = al; q.fillStyle = (i + Math.floor(t * 40)) % 23 === 0 ? '#ffffff' : r ? GB_GOLD[2] : GB_GOLD[3]; q.fillRect(Math.round(x + Math.cos(an) * R), Math.round(y + Math.sin(an) * R * 0.2), 1, 1); }
      if (e.big) for (let i = 0; i < n; i += 3) { const an = i / n * TAU; q.globalAlpha = al * 0.5; q.fillStyle = GB_GOLD[4]; q.fillRect(Math.round(x + Math.cos(an) * (R - 2)), Math.round(y + Math.sin(an) * (R - 2) * 0.2), 1, 1); }
    }
    for (let i = 0; i < 10; i++) {
      const an = hash2(i, 1, e.seed) * TAU, R = 10 + e.R * easeOut(clamp(u * 1.15, 0, 1)) * (0.4 + 0.5 * hash2(i, 2, e.seed)), lift = u * (20 + 20 * hash2(i, 3, e.seed));
      const px = Math.round(x + Math.cos(an) * R), py = Math.round(y + Math.sin(an) * R * 0.2 - lift);
      q.globalAlpha = 1 - u; q.fillStyle = GB_GOLD[3]; q.fillRect(px, py, 1, 3); q.fillRect(px + 1, py, 2, 1); q.fillRect(px - 1, py + 2, 2, 2);
    }
    q.globalAlpha = 1;
  },
  // his blades on the ice the whole time: a spray of ice kicked up behind his feet when he is going fast, and two
  // thin scratches left glowing on the ice where he went
  gbSkate(q, e, u, dt, t) {
    const V = View, a = e.a, v = V.of(a.actor); if (!v) return;
    const T = e.t0 + dt, p0 = BellFx.at(a.actor, T - 0.05), p1 = BellFx.at(a.actor, T), sp = Math.hypot(p1.x - p0.x, p1.y - p0.y) / 0.05;
    e.pts = e.pts || [];
    if ((v.lift || 0) > -2 && sp > 60) e.pts.push({ x: p1.x, y: p1.y + 1, T });
    while (e.pts.length && T - e.pts[0].T > 0.9) e.pts.shift();
    for (const p of e.pts) { const k = (T - p.T) / 0.9; q.globalAlpha = 0.5 * (1 - k); q.fillStyle = GB_ICE[3]; q.fillRect(Math.round(p.x) - 2, Math.round(p.y), 1, 1); q.fillRect(Math.round(p.x) + 2, Math.round(p.y), 1, 1); }
    if ((v.lift || 0) > -2 && sp > 140) {
      const dir = p1.x > p0.x ? -1 : 1;
      for (let i = 0; i < 8; i++) { const ph = (t * 5 + hash2(i, 1, e.seed)) % 1, x = p1.x + dir * ph * (14 + 10 * hash2(i, 2, e.seed)), y = p1.y - ph * (8 + 8 * hash2(i, 3, e.seed)) + ph * ph * 10; q.globalAlpha = (1 - ph) * Math.min(1, sp / 300); q.fillStyle = i % 3 ? GB_ICE[3] : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // his cut through one of them on her ring: a long flat arc of violet along his line through them, the ice spraying
  // white off his heel, a gold glint where it crosses her ring
  gbCut(q, e, u, dt, t) {
    const x0 = Math.min(e.x0, e.x1), x1 = Math.max(e.x0, e.x1), L = x1 - x0, grow = easeOut(Math.min(1, dt / 0.1)), fade = 1 - easeIn(u), dir = e.x1 > e.x0 ? 1 : -1;
    const bend = [0, -1, 1, 0][e.k], tilt = [0, -0.5, 0.35, 0][e.k];
    for (let s = 0; s < L * grow; s++) {
      const f = s / L, xx = e.x1 > e.x0 ? x0 + s : x1 - s, sag = Math.sin(f * Math.PI) * 10 * (bend || 0.6), yy = e.y + sag * (bend ? bend : 1) + (f - 0.5) * 40 * tilt;
      const w = Math.max(1, Math.round(3.5 * Math.sin(f * Math.PI) * fade));
      for (let j = -w; j <= w; j++) { q.globalAlpha = fade * (1 - Math.abs(j) / (w + 1)); q.fillStyle = Math.abs(j) < 1 ? '#ffffff' : Math.abs(j) < w * 0.6 ? GB_DUEL[3] : GB_DUEL[2]; q.fillRect(Math.round(xx), Math.round(yy + j), 1, 1); }
    }
    if (e.k === 3) { const R = 14 + 10 * u; for (let i = 0; i < 40; i++) { const an = i / 40 * TAU + u * 6; q.globalAlpha = fade; q.fillStyle = i % 3 ? GB_DUEL[3] : '#ffffff'; q.fillRect(Math.round((e.x0 + e.x1) / 2 + Math.cos(an) * R), Math.round(e.y + Math.sin(an) * R * 0.5), 1, 1); } }
    const gx = (e.x0 + e.x1) / 2;
    if (dt < 0.2) { const r = Math.round(8 * (1 - dt / 0.2)); q.globalAlpha = 1; q.fillStyle = GB_GOLD[3]; for (let j = -r; j <= r; j++) { q.fillRect(Math.round(gx + j), Math.round(e.y), 1, 1); q.fillRect(Math.round(gx), Math.round(e.y + j), 1, 1); } }
    void dir;
    q.globalAlpha = 1;
  },
  // motes of gold light rising from all over the yard up into the empty tower as the bell forms
  gbMotes(q, e, u, dt, t) {
    const P = e.P, ty = BY.arch[1];
    for (let i = 0; i < 50; i++) {
      const st = hash2(i, 1, e.seed) * 0.5, k = clamp((dt - st) / 0.55, 0, 1); if (k <= 0 || k >= 1) continue;
      const x0 = hash2(i, 2, e.seed) * AW, y0 = 240 + hash2(i, 3, e.seed) * 80, s = easeIn(k), x = lerp(x0, BY.arch[0] + (hash2(i, 4, e.seed) - 0.5) * 16, s), y = lerp(y0, ty, s) + Math.sin(k * 6 + i) * 4;
      q.globalAlpha = Math.sin(k * Math.PI); q.fillStyle = i % 3 ? GB_GOLD[3] : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 2);
    }
    q.globalAlpha = 1;
  },
  // THE BELL: a bell of gold light, like glass: nearly clear in its middle, brighter toward its sides, a hard lit rim,
  // bands of light running down it. It forms small in the empty belfry, from the crown down; drops, growing to the
  // size of a house as it comes; slams down over them; each cut rings it brighter; at her last ring it glows white
  gbBell(q, e, u, dt, t) {
    const T = e.t0 + dt, P = e.P, T0 = e.T0, fr = Math.floor(t * 30);
    e.hits = e.hits || [];
    const form = smooth(clamp((T - (T0 + GB.form)) / 0.6, 0, 1)), fall = clamp((T - (T0 + GB.drop)) / (GB.slam - GB.drop), 0, 1), fe = easeIn(fall);
    // in the belfry it is small enough to hang in the arch; it grows as it falls
    const sc0 = 30 / P.w, sc = lerp(sc0, 1, fe), W = P.w * sc, H = P.h * sc;
    const hang = BY.arch[1] + 14 - H * 0.5 + Math.sin(T * 3) * 1.5, cx = lerp(BY.tower[0], P.cx, fe), topY = lerp(hang, P.G - P.h, fe) + (fall >= 1 ? 0 : 0);
    const wob = T > T0 + GB.slam ? Math.exp(-(T - T0 - GB.slam) * 6) * Math.sin((T - T0 - GB.slam) * 40) * 3 : 0;
    let ring = 0; for (const h of e.hits) if (T >= h) ring = Math.max(ring, 1 - (T - h) / 0.35);
    const white = smooth(clamp((T - (T0 + GB.last)) / 0.4, 0, 1)), A = form;
    const rows = Math.max(1, Math.round(H * (fall > 0 ? 1 : form))), hwOf = f => gbProfile(f) * W / 2 + (f > 0.85 ? wob : 0);
    // the body: clear in the middle, gold toward the sides, bands moving down
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let j = 0; j < rows; j++) {
      const f = j / H, hw = hwOf(f), y = Math.round(topY + j), band = Math.pow(0.5 + 0.5 * Math.sin(f * 22 - t * 7), 3);
      const base = (0.05 + 0.06 * band + 0.14 * ring + 0.16 * white) * A;
      q.globalAlpha = base * 0.5; q.fillStyle = white > 0.5 ? '#fff8e8' : GB_GOLD[2]; q.fillRect(Math.round(cx - hw), y, Math.max(1, Math.round(hw * 2)), 1);
      for (let s = 0; s < 3; s++) { const w0 = hw * (0.55 + s * 0.15); q.globalAlpha = base * (0.5 + s * 0.4); q.fillStyle = white > 0.5 ? '#fff8e8' : s ? GB_GOLD[3] : GB_GOLD[2]; q.fillRect(Math.round(cx - hw), y, Math.max(1, Math.round(hw - w0)), 1); q.fillRect(Math.round(cx + w0), y, Math.max(1, Math.round(hw - w0)), 1); }
    }
    q.restore();
    // the rim: lit edges down both sides, a second thinner line in from them, a glint running down
    for (let j = 0; j < rows; j++) {
      const f = j / H, hw = hwOf(f), y = Math.round(topY + j), gl = (j + fr * 2) % Math.max(8, Math.round(H)) < 3;
      q.globalAlpha = A; q.fillStyle = gl || white > 0.6 || ring > 0.5 ? '#ffffff' : GB_GOLD[3];
      q.fillRect(Math.round(cx - hw), y, 1, 1); q.fillRect(Math.round(cx + hw), y, 1, 1);
      if (W > 50 && j % 2 === 0) { q.globalAlpha = A * 0.45; q.fillStyle = GB_GOLD[3]; q.fillRect(Math.round(cx - hw * 0.82), y, 1, 1); q.fillRect(Math.round(cx + hw * 0.82), y, 1, 1); }
    }
    if (rows >= H - 1) {
      // the lip: a bright band, the thick ring above it, a band of raised lettering round its waist
      const ly = Math.round(topY + H), hw = hwOf(1);
      for (let x = Math.round(cx - hw); x <= cx + hw; x++) {
        q.globalAlpha = A; q.fillStyle = ring > 0.3 || white > 0.4 ? '#ffffff' : GB_GOLD[3]; q.fillRect(x, ly, 1, 1);
        if (W > 50) { q.globalAlpha = A * 0.7; q.fillStyle = GB_GOLD[3]; q.fillRect(x, ly - Math.round(H * 0.1), 1, 1); q.fillRect(x, ly - Math.round(H * 0.1) - 2, 1, 1); }
      }
      if (W > 50) { const wy = Math.round(topY + H * 0.42), ww = hwOf(0.42); for (let x = Math.round(cx - ww) + 4; x < cx + ww - 4; x += 3) { if (hash2(x - Math.round(cx), 1, e.seed) < 0.3) continue; q.globalAlpha = A * 0.65; q.fillStyle = GB_GOLD[3]; q.fillRect(x, wy, 2, hash2(x - Math.round(cx), 2, e.seed) < 0.5 ? 2 : 1); } }
    }
    // the crown: its loop on top
    const cr = Math.max(2, W * 0.045);
    for (let i = 0; i <= 20; i++) { const an = Math.PI + i / 20 * Math.PI; q.globalAlpha = A; q.fillStyle = GB_GOLD[3]; q.fillRect(Math.round(cx + Math.cos(an) * cr), Math.round(topY + Math.sin(an) * cr * 1.2), 1, 1); }
    // his blade in its crown (plan 43): cracks run down the wall from there, forking, until it lets go
    const ck = clamp((T - (T0 + GB.drive)) / (GB.shatter - GB.drive), 0, 1);
    if (ck > 0) for (let i = 0; i < 9; i++) {
      let th = (i + 0.5) / 9 * Math.PI + (hash2(i, 31, e.seed) - 0.5) * 0.3;
      const end = H * ck * (0.75 + 0.25 * hash2(i, 32, e.seed));
      for (let j = 0; j < end; j++) { if (j % 7 === 0) th += (hash2(i, j, e.seed + 9) - 0.5) * 0.3; const x = Math.round(cx + Math.cos(th) * hwOf(j / H)); q.globalAlpha = 1; q.fillStyle = GB_GOLD[0]; q.fillRect(x - 1, Math.round(topY + j), 3, 1); q.fillStyle = '#ffffff'; q.fillRect(x, Math.round(topY + j), j < end * 0.6 ? 2 : 1, 1); }
    }
    // rung: a gold shiver off its edges
    if (ring > 0) for (let i = 0; i < 34; i++) { const f = hash2(i, fr, e.seed), sd = i % 2 ? 1 : -1, y = topY + f * H, x = cx + sd * (hwOf(f) + 3 + 7 * hash2(i, fr + 1, e.seed)); q.globalAlpha = ring; q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 2, 1); }
    // white: light pouring off it
    if (white > 0) for (let i = 0; i < 40; i++) { const f = hash2(i, 1, e.seed), sd = i % 2 ? 1 : -1, ph = (t * 2 + hash2(i, 2, e.seed)) % 1, x = cx + sd * (hwOf(f) + ph * 20), y = topY + f * H - ph * 10; q.globalAlpha = white * (1 - ph); q.fillStyle = '#fff8e0'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    // falling: streaks of light up off it
    if (fall > 0 && fall < 1) for (let i = 0; i < 12; i++) { const x = cx + (hash2(i, 1, e.seed) - 0.5) * W, L = 14 + 40 * fall; for (let s = 0; s < L; s++) { q.globalAlpha = (1 - s / L) * 0.6; q.fillStyle = GB_GOLD[3]; q.fillRect(Math.round(x), Math.round(topY + H * 0.3 - s), 1, 1); } }
    q.globalAlpha = 1;
  },
  // the ice cracking out from the bell's lip in a star when it lands, white then settling to lit blue lines
  gbCrack(q, e, u, dt, t) {
    const grow = easeOut(Math.min(1, dt / 0.18)), fade = dt > e.life - 0.6 ? (e.life - dt) / 0.6 : 1, glow = Math.max(0, 1 - dt / 0.5);
    for (let i = 0; i < 14; i++) {
      const an = (i / 14) * TAU + hash2(i, 1, e.seed) * 0.3, L = (e.w * 0.5 + 30 + 80 * hash2(i, 2, e.seed)) * grow;
      let x = e.x + Math.cos(an) * e.w * 0.45, y = e.y + Math.sin(an) * 8;
      for (let s = 0; s < L; s += 1) {
        const k = s / L, j = (hash2(i, Math.floor(s / 5), e.seed) - 0.5) * 1.4;
        x += Math.cos(an + j * 0.6); y += Math.sin(an + j * 0.6) * 0.22;
        q.globalAlpha = fade * (0.8 - 0.5 * k); q.fillStyle = glow > 0.3 ? '#ffffff' : k < 0.3 ? GB_ICE[3] : GB_ICE[2]; q.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
    }
    q.globalAlpha = 1;
  },
  // his blade across the bell: a bright scrape of sparks off its side, flung back past him
  gbScrape(q, e, u, dt, t) {
    const L = 26 * easeOut(Math.min(1, dt / 0.06)), fade = 1 - easeIn(u);
    for (let s = 0; s < L; s++) { q.globalAlpha = fade * (1 - s / L * 0.5); q.fillStyle = s < 6 ? '#ffffff' : GB_DUEL[3]; q.fillRect(Math.round(e.x), Math.round(e.y - L / 2 + s), 1, 1); }
    for (let i = 0; i < 12; i++) { const an = (e.side > 0 ? 0 : Math.PI) + (hash2(i, 1, e.seed) - 0.5) * 1.4, d = u * (16 + 26 * hash2(i, 2, e.seed)); q.globalAlpha = fade; q.fillStyle = i % 2 ? GB_GOLD[3] : '#ffffff'; q.fillRect(Math.round(e.x + Math.cos(an) * d), Math.round(e.y + Math.sin(an) * d + u * u * 12), 1, 1); }
    q.globalAlpha = 1;
  },
  // the bell rung: a ring of gold going out from it at its waist, and its whole shape flashing inside
  gbPulse(q, e, u, dt, t) {
    const P = e.P, R = P.w * 0.55 + (e.big ? 90 : 50) * easeOut(u), y = P.G - P.h * 0.35;
    for (let i = 0; i < 70; i++) { const an = i / 70 * TAU; q.globalAlpha = 1 - u; q.fillStyle = i % 3 ? GB_GOLD[3] : '#ffffff'; q.fillRect(Math.round(P.cx + Math.cos(an) * R), Math.round(y + Math.sin(an) * R * 0.45), 1, 1); }
    q.globalAlpha = 1;
  },
  // after-images of him through the leap, violet, fading behind him
  gbAfter(q, e, u, dt, t) {
    const T = e.t0 + dt;
    for (let j = 1; j <= 5; j++) {
      const p = BellFx.at(e.a.actor, T - j * 0.045); if (!p) continue;
      const k = 1 - j / 6; q.globalAlpha = 0.35 * k; q.fillStyle = GB_DUEL[2];
      q.beginPath(); q.ellipse(Math.round(p.x), Math.round(p.y - p.up - 20), 6, 14, 0, 0, TAU); q.fill();
    }
    q.globalAlpha = 1;
  },
  // THE TOLL: a huge ring of gold across the whole field and a second right behind it, the ice lifting in shards as
  // it passes, a pillar of light up off the bell; quieter for an echo
  gbToll(q, e, u, dt, t) {
    const ech = e.echo || 1, big = !e.echo;
    for (let r = 0; r < (big ? 3 : 1); r++) {
      const k = clamp(u * 1.1 - r * 0.1, 0, 1); if (k <= 0 || k >= 1) continue;
      const R = 20 + (big ? 640 : 420) * easeOut(k), n = Math.round(R * 1.2), al = (1 - k) * ech;
      for (let i = 0; i < n; i++) { const an = i / n * TAU; q.globalAlpha = al; q.fillStyle = r === 0 ? '#ffffff' : GB_GOLD[3]; const x = e.x + Math.cos(an) * R, y = e.y + Math.sin(an) * R * 0.22; q.fillRect(Math.round(x), Math.round(y), 1, r === 0 && big ? 2 : 1); }
      if (big && r === 0) for (let i = 0; i < 40; i++) { const an = hash2(i, 1, e.seed) * TAU, x = e.x + Math.cos(an) * R, y = e.y + Math.sin(an) * R * 0.22, h = 6 + 10 * hash2(i, 2, e.seed); q.globalAlpha = al; q.fillStyle = GB_ICE[3]; q.fillRect(Math.round(x), Math.round(y - h), 1, Math.round(h)); q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y - h), 1, 1); }
    }
    if (big && dt < 0.5) {
      const k = dt / 0.5, w = 13 * (1 - k);
      q.save(); q.globalCompositeOperation = 'lighter';
      for (let s = 0; s < 3; s++) { q.globalAlpha = 0.18 * (1 - k); q.fillStyle = s === 2 ? '#ffffff' : GB_GOLD[3]; const ww = w * (1 - s * 0.3); q.fillRect(Math.round(e.x - ww), -40, Math.round(ww * 2), Math.round(e.y - e.P.h * 0.5 + 40)); }
      q.restore();
    }
    q.globalAlpha = 1;
  },
  // THE BELL BREAKING (plan 43): its wall comes apart in plates, cracked from the crown where his blade went in. For a
  // moment they hang in the bell's shape, lit white along the breaks; then they are thrown outward, turning over, each
  // catching the light as it comes flat; they come down, ring off the ice once, and go up as motes of light.
  gbShatter(q, e, u, dt, t) {
    if (!e.pcs) e.pcs = gbPlates(e.P, e.seed);
    const hang = 0.07, q0 = Math.max(0, dt - hang);
    for (const p of e.pcs) {
      let y = p.y + p.vy * q0 + 260 * q0 * q0, x = p.x + p.vx * q0, sp = q0, rest = 0;
      if (y > p.gy) {
        // down: one small bounce off the ice, then lying there
        const tl = (-p.vy + Math.sqrt(p.vy * p.vy + 1040 * Math.max(0, p.gy - p.y))) / 520, a = q0 - tl, vb = 95;
        y = p.gy - Math.max(0, vb * a - 260 * a * a); x = p.x + p.vx * (tl + 0.35 * Math.min(a, 0.4)); sp = tl + Math.min(a, 0.36) * 0.6; rest = a;
      }
      const gone = clamp((rest - 0.08 - 0.22 * p.r) / 0.3, 0, 1) || clamp((dt - e.life + 0.3) / 0.3, 0, 1);
      if (gone >= 1) continue;
      const tn = Math.cos(sp * p.tw), sq = rest > 0.3 ? 0.3 : 1, ro = sp * p.ro, c = Math.cos(ro), s = Math.sin(ro), edge = Math.abs(tn) < 0.25;
      const pts = p.q.map(([a, b]) => { const A = a * (Math.abs(tn) * 0.9 + 0.1); return [x + A * c - b * s, y + (A * s + b * c) * sq]; });
      const lit = dt < 0.04 || tn > 0.9 ? 2 : tn > 0.2 ? 1 : 0;
      gbPlate(q, pts, p.back ? [GB_GOLD[0], GB_GOLD[1], GB_GOLD[2]] : lit === 2 ? [GB_GOLD[1], GB_GOLD[3], '#ffffff'] : lit ? [GB_GOLD[0], GB_GOLD[1], GB_GOLD[3]] : [GB_GOLD[0], GB_GOLD[0], GB_GOLD[2]], gone, p.r * 997 | 0);
      if (edge) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); }
      if (gone > 0) for (let i = 0; i < 4; i++) { const g = clamp(gone * 1.4 - i * 0.1, 0, 1); if (g <= 0 || g >= 1) continue; mfxQuarter(q, 1 - g); q.fillStyle = i % 2 ? '#ffffff' : GB_GOLD[3]; q.fillRect(Math.round(x + (hash2(i, 7, p.r * 99 | 0) - 0.5) * 16), Math.round(y - 4 - g * 22), 1, 1); q.globalAlpha = 1; }
    }
    q.globalAlpha = 1;
  },
  // gold snow, after the toll: flakes drifting down over everything, turning, catching the light
  gbSnow(q, e, u, dt, t) {
    const fade = Math.min(1, dt / 0.4) * Math.min(1, (e.life - dt) / 0.8);
    for (let i = 0; i < 70; i++) {
      const x = (hash2(i, 1, e.seed) * (AW + 60) + Math.sin(t * 0.8 + i) * 12) % (AW + 60) - 30, y = ((hash2(i, 2, e.seed) * 360 + dt * (20 + 16 * hash2(i, 3, e.seed))) % 360) - 20;
      q.globalAlpha = fade * (0.5 + 0.5 * Math.sin(t * 4 + i)); q.fillStyle = i % 4 ? GB_GOLD[3] : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    q.globalAlpha = 1;
  },
  // his slide to a stop beside her: a curl of ice spray off his blades, settling
  gbSpray(q, e, u, dt, t) {
    const v = View.of(e.a.actor); if (!v) return;
    for (let i = 0; i < 26; i++) {
      const st = hash2(i, 1, e.seed) * 0.3, k = clamp((dt - st) / 0.5, 0, 1); if (k <= 0 || k >= 1) continue;
      const x = v.x + 10 + k * (20 + 20 * hash2(i, 2, e.seed)), y = v.y - k * (10 + 14 * hash2(i, 3, e.seed)) + k * k * 22;
      q.globalAlpha = 1 - k; q.fillStyle = i % 3 ? GB_ICE[3] : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    q.globalAlpha = 1;
  },
  // gold coming down over a party member: a soft column and motes settling, a small bell-shaped glint over them
  gbBless(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const x = v.x, y = v.y, fade = Math.sin(u * Math.PI);
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { q.globalAlpha = 0.06 * fade; q.fillStyle = GB_GOLD[3]; q.fillRect(Math.round(x - 10 + s * 3), Math.round(y - 60), Math.round(20 - s * 6), 60); }
    q.restore();
    for (let i = 0; i < 10; i++) { const k = (u * 1.4 + hash2(i, 1, e.seed)) % 1, px = x + (hash2(i, 2, e.seed) - 0.5) * 18, py = y - 60 + k * 58; q.globalAlpha = fade * (1 - k); q.fillStyle = i % 2 ? GB_GOLD[3] : '#ffffff'; q.fillRect(Math.round(px), Math.round(py), 1, 1); }
    q.globalAlpha = 1;
  },
  // a hit: violet for his cuts, gold for the bell's; a star and a ring
  gbHit(q, e, u) {
    const C = e.violet ? GB_DUEL : GB_GOLD, r = Math.round((e.big ? 18 : 11) * (1 - easeIn(u)));
    for (let j = -r; j <= r; j++) { const f = 1 - Math.abs(j) / (r + 1); q.globalAlpha = 1; q.fillStyle = f > 0.6 ? '#ffffff' : C[3]; q.fillRect(Math.round(e.x + j), Math.round(e.y), 1, 1); if (Math.abs(j) < r * 0.7) q.fillRect(Math.round(e.x), Math.round(e.y + j), 1, 1); }
    const R = 3 + (e.big ? 22 : 14) * easeOut(u);
    for (let i = 0; i < 24; i++) { const an = i / 24 * TAU; q.globalAlpha = 1 - u; q.fillStyle = i % 2 ? C[3] : C[2]; q.fillRect(Math.round(e.x + Math.cos(an) * R), Math.round(e.y + Math.sin(an) * R * 0.8), 1, 1); }
    q.globalAlpha = 1;
  },
});

// ================================================================ The Bell Yard (duelist + healer: Great Bell)
// A frozen courtyard inside old abbey walls at night, snow falling. One idea: the empty bell tower. It stands over the
// far wall, its belfry an open arch at the top with no bell in it, the moon showing through it; everything leads the
// eye up to it. The abbey wall runs across behind, dark stone, tall pointed windows (a few still lit warm),
// buttresses, snow along every ledge; the floor is one sheet of ice, blue-black and polished, the tower in it.
const BY = { ground: 214, tower: [470, 26, 64], arch: [470, 70, 17] };          // tower: x, top, width; arch: x, centre y, half width
BY.moon = [BY.arch[0] + 3, BY.arch[1] - 2];
function bySky(x, y) {
  let c = mixRGB([12, 16, 44], [46, 58, 104], clamp((y + 20) / 230, 0, 1));
  const d = Math.hypot(x - BY.moon[0], y - BY.moon[1]);
  if (d < 140) c = mixRGB(c, [110, 130, 190], 0.6 * Math.pow(1 - d / 140, 2));
  if (hash2(x, y, 2101) > 0.996 && y < 160) c = mixRGB(c, [220, 228, 250], 0.8);
  return c;
}
// the far wall's top at x: a parapet with merlons, the buttresses' caps standing up through it
const byWallTop = x => { const b = ((x % 96) + 96) % 96; return 134 + (b < 10 ? -10 : 0) + ((((x + 6) % 12) + 12) % 12 < 6 ? -3 : 0); };
function byStone(x, y, base) {
  const row = Math.floor(y / 6), joint = y % 6 === 0 || ((x + (row % 2) * 7) % 14 + 14) % 14 === 0;
  let col = mixRGB(base, [base[0] + 10, base[1] + 10, base[2] + 14], flbNoise(x * 0.3, y * 0.3, 2107) * 0.6);
  if (joint) col = mixRGB(col, [6, 6, 14], 0.5);
  return col;
}
FIELDS.bellyard = {
  name: 'The Bell Yard', sun: { x: BY.moon[0], y: BY.moon[1] }, sunCol: [190, 210, 255], amb: [0.58, 0.62, 0.8], lanterns: [],
  lights: [
    { x: BY.moon[0], y: BY.moon[1], r: 180, col: [180, 200, 255], a: 0.14 },
    { x: 320, y: 300, r: 300, ry: 0.3, col: [140, 170, 230], a: 0.07 },
  ],
  pools: [], feet: [],
  paint(S) {
    const c = fieldCanvas(), G = BY.ground, [tx, tt, tw] = BY.tower, [ax, ay, aw] = BY.arch;
    for (let y = -c.M; y < G; y++) for (let x = -c.M; x < AW + c.M; x++) pf2Px(c, x, y, bySky(x, y), 5);
    fieldWound(c, 120, 40, 0.6, '#4a1a3a');
    // the moon, through the arch
    for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) { const d = Math.hypot(x, y); if (d < 11.5) pf2Px(c, BY.moon[0] + x, BY.moon[1] + y, mixRGB([236, 240, 255], [176, 188, 224], clamp((x + y + 16) / 32, 0, 1) + (flbNoise(x * 0.3, y * 0.3, 2102) - 0.5) * 0.3), 3); }
    // the abbey wall behind: dark stone, moonlit along its top, pointed windows, buttresses
    for (let x = -c.M; x < AW + c.M; x++) {
      const top = byWallTop(x), bx = ((x % 96) + 96) % 96;
      for (let y = top; y < G; y++) {
        let col = byStone(x, y, mixRGB([26, 26, 46], [14, 14, 28], (y - top) / (G - top)));
        // a buttress every 96: a lighter stone face, its left side lit
        if (bx < 10) { col = byStone(x, y, [30, 30, 52]); if (bx < 2) col = mixRGB(col, [90, 100, 150], 0.45); }
        // pointed windows between them
        const wx = bx - 48, wt = top + 26;
        if (Math.abs(wx) < 9 && y > wt && y < G - 26 && (y > wt + 9 || Math.hypot(Math.abs(wx) + 9, y - (wt + 9)) < 18)) {
          const lit = hash2(Math.floor(x / 96), 1, 2103) < 0.35;
          col = lit ? mixRGB([210, 150, 80], [120, 70, 40], (y - wt) / 70) : [8, 8, 18];
          if (Math.abs(wx) < 1 || (y - wt) % 16 === 0) col = mixRGB(col, [6, 6, 12], 0.8);          // the leading
          if (Math.abs(wx) > 7) col = mixRGB(col, [40, 40, 64], 0.6);
        }
        if (y - top < 2) col = mixRGB([210, 220, 244], [150, 160, 196], y - top);
        else if (y - top < 4) col = mixRGB(col, [90, 100, 140], 0.5);
        pf2Px(c, x, y, col, 4);
      }
    }
    // the bell tower: a tall square tower over the wall, its belfry an open arch at the top, empty, the moon in it;
    // a pointed roof with snow on it; its left edge moonlit
    for (let y = tt; y < G; y++) for (let x = tx - tw / 2; x <= tx + tw / 2; x++) {
      const f = (x - (tx - tw / 2)) / tw;
      let col = byStone(x, y, mixRGB([34, 34, 58], [16, 16, 32], f));
      const inArch = Math.abs(x - ax) < aw && y > ay - aw && y < ay + 30 && (y > ay - aw + aw || Math.hypot(x - ax, y - ay) < aw);
      if (inArch) col = bySky(x, y);
      else {
        if (Math.abs(x - ax) < aw + 3 && y > ay - aw - 3 && y < ay + 33 && (y > ay || Math.hypot(x - ax, y - ay) < aw + 3)) col = mixRGB(col, [70, 76, 116], 0.55);          // the arch's stone rim
        if (y === ay + 30 || y === ay + 31) col = [190, 200, 230];          // snow on the sill
        if (f < 0.08) col = mixRGB(col, [110, 120, 176], 0.45);
        if (y === ay + 52 || (y > ay + 52 && y < ay + 55)) col = mixRGB(col, [60, 64, 96], 0.6);          // a string course
      }
      pf2Px(c, x, y, col, 4);
    }
    // its roof: a steep pyramid, snow along its left slope
    for (let y = tt - 26; y < tt; y++) { const hw = (y - (tt - 26)) / 26 * (tw / 2 + 4); for (let x = Math.round(tx - hw); x <= tx + hw; x++) { let col = mixRGB([30, 30, 52], [14, 14, 28], (x - tx + hw) / (hw * 2 + 1)); if (x - (tx - hw) < 2) col = [200, 210, 236]; pf2Px(c, x, y, col, 3); } }
    for (let x = tx - tw / 2 - 4; x <= tx + tw / 2 + 4; x++) { pf2Px(c, x, tt, [200, 210, 236], 2); pf2Px(c, x, tt + 1, [120, 130, 170], 2); }
    // the ice: blue-black, polished, the tower and the moon in it, long streaks of sheen, snow drifted at the sides
    for (let y = G; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const dep = (y - G) / (AH - G), my = G - (y - G) * 1.4;
      let col = mixRGB([30, 42, 78], [10, 14, 32], Math.pow(clamp(dep, 0, 1), 0.6));
      col = mixRGB(col, bySky(x, my), 0.3 * (1 - dep));
      if (Math.abs(x - tx) < tw / 2 && my > tt && my < G) col = mixRGB(col, [14, 14, 30], 0.5 * (1 - dep));
      if (Math.abs(x - BY.moon[0]) < 7 + dep * 6 && Math.abs(my - BY.moon[1]) < 12 + dep * 40) col = mixRGB(col, [170, 186, 230], 0.45 * (1 - dep));
      const sheen = flbNoise(x * 0.01 + y * 0.03, y * 0.15, 2105); if (sheen > 0.64) col = mixRGB(col, [110, 140, 200], (sheen - 0.64) * 0.9);
      if (flbNoise(x * 0.05, y * 0.4, 2108) > 0.8) col = mixRGB(col, [150, 170, 220], 0.25);          // scratches
      const side = Math.min(x + 20, AW + 20 - x); if (side < 70) col = mixRGB(col, [196, 206, 234], clamp((70 - side) / 60 + (flbNoise(x * 0.05, y * 0.08, 2106) - 0.5), 0, 1) * 0.9);
      if (y - G < 1.5) col = [190, 200, 230];
      else if (y - G < 4) col = mixRGB(col, [150, 164, 210], 0.6);
      pf2Px(c, x, y, col, 5);
    }
    S.bg = c.done(); S.front = pf2Empty(c);
  },
};
FIELD_ANIM.bellyard = {
  back(q, t) {
    // snow far back, small and slow
    for (let i = 0; i < 40; i++) { const x = (hash2(i, 1, 2110) * AW + t * 6) % AW, y = (hash2(i, 2, 2110) * 220 + t * 12 * (0.5 + hash2(i, 3, 2110))) % 220; q.globalAlpha = 0.45; q.fillStyle = '#c8d4f0'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    q.globalAlpha = 1;
  },
  front(q, t) {
    // snow falling over everything, near flakes bigger and faster
    for (let i = 0; i < 60; i++) {
      const sp = 22 + 30 * hash2(i, 3, 2111), x = (hash2(i, 1, 2111) * (AW + 40) + Math.sin(t * 0.7 + i) * 10 + t * 8) % (AW + 40) - 20, y = (hash2(i, 2, 2111) * 380 + t * sp) % 380 - 20;
      q.globalAlpha = 0.75; q.fillStyle = '#e8eefc'; q.fillRect(Math.round(x), Math.round(y), i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
    }
    q.globalAlpha = 1;
    if (typeof Fx !== 'undefined' && Fx.drawOver) Fx.drawOver(q);
  },
  glow(g, t) {
    faBlob(g, BY.moon[0], BY.moon[1], 50, [180, 200, 255], 0.16 + 0.02 * Math.sin(t * 0.7));
    for (let i = 0; i < 7; i++) { const bx = i * 96 + 48; if (hash2(i, 1, 2103) < 0.35) faBlob(g, bx, 190, 22, [255, 170, 90], 0.1 + 0.02 * Math.sin(t * 2 + i)); }
  },
};
