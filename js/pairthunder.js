'use strict';
// THUNDERLINE (v0.73.0), the mage and the archer: their pair move (plan 28, third draft), led from the mage's side. It
// plays as a scene on the Storm Ridge (painted here), through js/pairscene.js, with effects of its own here, every one
// drawn for this move.
// The idea: every arrow the archer lands is a lightning rod, and the mage's storm finds them.
// The WOW moment: the archer shoots one arrow up into the storm. A bolt as wide as a tree comes down where it went,
// lands in the middle of them, and jumps from arrow to arrow through every one of them in a web of lightning.
//
//   the pose       she raises her book over her head and the clouds over her start to turn; the archer draws, rain
//                  running off her bow.
//   rods           five of the archer's keys: fast shots, one into them each key; each arrow stays in, sparks
//                  crawling up and down it.
//   first strikes  four of hers: a bolt cracks down out of the clouds onto one of the arrows and through it, the
//                  arrow white after. The rain lights up with each one.
//   up             the archer's key: she leans back and shoots up into the clouds. They pull together over where it
//                  went and glow from inside; every arrow in them hums; the grass stands up.
//   the bolt       her key: the great bolt. White, then black. It jumps arrow to arrow through all of them, a web of
//                  lightning across the field, crackling for a whole second.
//   in the storm   five keys in turns. The archer's: she runs and shoots a new arrow into them and the web jumps to it
//                  at once. Hers: she pulls a bolt sideways out of the web and whips it through all of them.
//   charge         the archer's key: she nocks her last arrow and holds it up; the web pulls into its head, blazing.
//   together       her key: the archer lets go. It goes through all of them as a straight line of lightning, the
//                  mage's last bolt coming down on the line behind it. Every arrow in them bursts. Black flash.
//                  Each one's next turn comes later (Shocked).
//   after          smoke off them, the rain going on, small sparks crawling over the grass and dying; the mage lowers
//                  her book, the archer's string still humming.

const TL = {
  pose: 4.1, rods: [4.55, 4.98, 5.41, 5.84, 6.27], fly: 0.09,
  strikes: [7.4, 8.05, 8.7, 9.35],
  up: 10.0, gather: 10.2, bolt: 11.0, webs: 6, webGap: 0.16,
  storm: [12.3, 12.85, 13.4, 13.95, 14.5],
  charge: 15.4, together: 15.8, line: 15.86, down: 15.98, pop: 16.14,
  after: 16.45, home: 17.6, finish: 18.9,
};
const TL_BOLT = ['#141c44', '#3a5ab0', '#8ab8ff', '#d8ecff', '#ffffff'];          // her storm: white, a pale blue edge
const TL_GREEN = ['#0e2408', '#2e6a1c', '#7ac84a', '#d8f8c0', '#ffffff'];          // the archer's
const TL_WIND = 5.5;          // the rain's slant: art px across for every 10 down (it blows from the left)

MOVES.thunderline = (function () {
  const B = [];
  // rods: the archer's key, her arrow into the k-th just after
  TL.rods.forEach((at, k) => {
    const i = B.length;
    B.push({ at, input: 'press', beat: true, wt: 0, wind: -0.12, sfx: 'draw', pairRune: k, tlRodKey: k, keys: [] });
    B.push({ at: +(at + TL.fly).toFixed(3), input: 'auto', partner: true, from: i, hop: k, wt: 2, str: 0.45, tlRod: k, keys: [] });
  });
  // first strikes: hers, a bolt down onto the k-th arrow
  TL.strikes.forEach((at, k) => B.push({ at, input: 'press', hop: k, wt: 3, mag: 0.75, el: 'storm', wind: -0.25, sfx: 'zap', tlStrike: k,
    keys: [[-0.26, 'stormUp', 0.08], [0, 'stormDown', 0.04, 'in'], [0.18, 'stormDownF', 0.1, 'out'], [0.42, 'hold', 0.15]] }));
  // up: the archer's key
  B.push({ at: TL.up, input: 'press', beat: true, wt: 0, wind: -0.2, sfx: 'draw', pairRune: 5, tlUp: true, keys: [] });
  // the bolt: her key, on all of them; then the web crackling arrow to arrow
  const bk = B.length;
  B.push({ at: TL.bolt, input: 'press', hop: 0, all: true, wt: 4, mag: 1.0, el: 'storm', wind: -0.3, sfx: 'zap', tlGreat: true,
    keys: [[TL.gather - TL.bolt, 'stormUp', 0.14], [-0.4, 'wishCall', 0.16], [0, 'stormDown', 0.04, 'in'], [0.25, 'stormDownF', 0.1, 'out'], [0.95, 'hold', 0.2]] });
  for (let j = 0; j < TL.webs; j++) B.push({ at: +(TL.bolt + 0.12 + j * TL.webGap).toFixed(3), input: 'auto', from: bk, hop: 0, all: true, wt: 1, mag: 0.22, el: 'storm', tlWeb: j, keys: [] });
  // in the storm: in turns, the archer's arrows (and the web jumping to each), her whips
  let n = 0;
  TL.storm.forEach((at, k) => {
    if (k % 2 === 0) {
      const i = B.length, h = 5 + n;
      B.push({ at, input: 'press', beat: true, wt: 0, wind: -0.12, sfx: 'draw', pairRune: 6 + n, tlRunKey: n, keys: [] });
      B.push({ at: +(at + TL.fly).toFixed(3), input: 'auto', partner: true, from: i, hop: h, wt: 2, str: 0.5, tlRun: n, keys: [] });
      B.push({ at: +(at + TL.fly + 0.07).toFixed(3), input: 'auto', from: i, hop: h, wt: 1, mag: 0.35, el: 'storm', tlJump: n, keys: [] });
      n++;
    } else B.push({ at, input: 'press', hop: 0, all: true, wt: 3, mag: 0.42, el: 'storm', wind: -0.2, sfx: 'zap', tlWhip: k,
      keys: [[-0.22, 'boltPull', 0.06], [0, 'boltC', 0.04, 'in'], [0.18, 'boltB', 0.08, 'out'], [0.42, 'hold', 0.15]] });
  });
  // charge: the archer's key, the web pulled into her arrowhead
  B.push({ at: TL.charge, input: 'press', beat: true, wt: 0, wind: -0.2, sfx: 'draw', pairRune: 9, tlCharge: true, keys: [] });
  // together: her key; the arrow through all of them, her last bolt down on its line, every arrow in them bursting
  const tk = B.length;
  B.push({ at: TL.together, input: 'press', beat: true, wt: 0, wind: -0.3, sfx: 'zap', tlTogether: true,
    keys: [[-0.38, 'stormUp', 0.1], [TL.down - TL.together - 0.04, 'stormDown', 0.04, 'in'], [TL.down - TL.together + 0.22, 'stormDownF', 0.1, 'out'],
      [TL.after - TL.together + 0.5, 'settle', 0.35], [TL.home - TL.together, 'ready', 0.2]] });
  B.push({ at: TL.line, input: 'auto', partner: true, from: tk, hop: 0, all: true, wt: 6, str: 1.3, tlLine: true, keys: [] });
  B.push({ at: TL.down, input: 'auto', from: tk, hop: 0, all: true, wt: 4, mag: 0.9, el: 'storm', tlDown: true, keys: [] });
  B.push({ at: TL.pop, input: 'auto', partner: true, from: tk, hop: 0, all: true, wt: 10, str: 0.9, reap: 1, pushAll: 0.4, tlPop: true, keys: [] });
  const presses = B.filter(b => b.input === 'press').length;
  return {
    name: 'Thunderline', who: 'mage', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: 'spell', charged: true, el: 'storm', hops: true,
    hint: "With the archer. Her arrows; your bolts onto them; her arrow up, then your great bolt; her arrows and your whips in turns; her last arrow, then your key.",
    note: "Once a fight. Takes the archer's turn too. Both must be in the front three. Pushes back every enemy's next turn.",
    qte: { groups: Array.from({ length: presses }, (_, i) => [i]) },
    lead: [[0.14, 'gather', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [TL.pose - 0.25, 'gather', 0.1], [TL.pose, 'stormUp', 0.05, 'in'], [TL.pose + 0.55, 'wishCall', 0.2], [TL.pose + 1.05, 'hold', 0.25]],
    blows: B,
    tail: [[TL.finish - TL.pop - 0.6, 'idle', 0.3]], end: 0.9,
    pair: { who: 'archer', area: 'stormridge', beatLand: true, portAt: 1.05, bannerOut: 1.0, finish: TL.finish,
      place: { actor: [234, 292], partner: [196, 282] },
      lines: [[2.5, 'archer', 'Mark them.', 0.8], [3.3, 'mage', 'Light them.', 0.7]],
      title: [TL.pose + 0.05, [['THUNDER', 'mage'], ['LINE', 'archer']], 1.0],
      slow: [[TL.bolt - 0.02, 0.45, 0.35], [TL.line - 0.04, 0.24, 0.35], [TL.pop - 0.02, 0.2, 0.3]],
      cutins: [[TL.up - 0.5, 'archer', 0.42, { y: 236, side: -1 }], [TL.bolt - 0.5, 'mage', 0.42, { y: 250, side: 1 }]],
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [TL.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
        [TL.pose + 0.4, 'wide', 1.15, 0.35, 0.02, { dx: -60, dy: -40 }],          // the clouds turning over her
        [TL.rods[0] - 0.15, 'wide', 1.2, 0.25, 0.02, { dx: 50 }],
        [TL.rods[3] - 0.1, 'foes', 1.5, 0.2, 0.03],
        [TL.strikes[0] - 0.25, 'wide', 1.08, 0.2, 0.02, { dx: 40, dy: -40 }],
        [TL.strikes[1] - 0.02, 'foes', 1.45, 0.15, 0.03, { dy: -20 }],
        [TL.strikes[3] - 0.14, 'actor', 2.2, 0.15, 0.03],
        [TL.up - 0.3, 'partnerUp', 2.3, 0.15, 0.03],
        [TL.up + 0.15, 'wide', 1.0, 0.35, 0.01, { dx: 40, dy: -70 }],          // up into the clouds, gathering
        [TL.bolt - 0.02, 'wide', 1.0, 0.05, 0.02, { dx: 50, dy: -40 }],
        [TL.bolt + 0.5, 'foes', 1.3, 0.3, 0.02],
        [TL.storm[0] - 0.3, 'partnerWide', 1.3, 0.2, 0.02],
        [TL.storm[1] - 0.15, 'actor', 1.9, 0.15, 0.03],
        [TL.storm[2] - 0.12, 'foes', 1.4, 0.2, 0.02],
        [TL.storm[3] - 0.12, 'wide', 1.12, 0.15, 0.02, { dx: 30 }],
        [TL.storm[4] - 0.12, 'partnerWide', 1.35, 0.2, 0.02],
        [TL.charge - 0.15, 'partnerUp', 2.4, 0.15, 0.03],
        [TL.line - 0.02, 'wide', 1.05, 0.06, 0.02, { dx: 50 }],
        [TL.pop + 0.3, 'foes', 1.3, 0.3, 0.02],
        [TL.after + 0.4, 'pair', 2.3, 0.6, 0.03],
        [TL.home - 0.1, 'pair', 1.8, 0.5],
      ],
      frames: [
        [TL.rods[4] + TL.fly, 'speed', 0.25, { at: 'foes', col: '#e0ffd0', a: 0.3 }],
        [TL.bolt + 0.06, 'impact', 0.07, { at: 'foes' }], [TL.bolt + 0.13, 'speed', 0.5, { at: 'foes', col: '#d8ecff' }],
        [TL.line, 'speed', 0.3, { at: 'partner', col: '#d8ecff', a: 0.4 }],
        [TL.pop, 'impact', 0.07, { at: 'foes' }], [TL.pop + 0.07, 'speed', 0.6, { at: 'foes', col: '#d8ecff' }],
      ],
      path(A) {
        const M = A.home.actor, P = A.home.partner;
        // the archer: still for the rods; in the storm she runs forward, shooting as she goes, then back to the mage's
        // side for the last arrow
        const ar = [[0, P[0], P[1], 'cut', 0, false]];
        const spots = [[P[0] + 44, P[1] - 8], [P[0] + 92, P[1] + 4], [P[0] + 58, P[1] + 12]];
        TL.storm.filter((T, k) => k % 2 === 0).forEach((T, j) => {
          const prev = j ? spots[j - 1] : P;
          ar.push([T - 0.3, prev[0], prev[1], 'cut', 0, false], [T - 0.06, spots[j][0], spots[j][1], 'out', 0, false]);
        });
        const last = spots[2];
        ar.push([TL.charge - 0.42, last[0], last[1], 'cut', 0, false], [TL.charge - 0.1, P[0] - 6, P[1] - 6, 'io', 0, false]);
        ar.push([TL.home, P[0] - 6, P[1] - 6, 'cut', 0, false], [TL.home + 0.4, P[0], P[1], 'io', 0, false]);
        return { actor: [[0, M[0], M[1], 'cut', 0, false]], partner: ar };
      },
      // the archer's own track
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [TL.pose - 0.2, 'nock', 0.1], [TL.pose - 0.05, 'draw', 0.1], [TL.pose + 0.15, 'full', 0.1, 'in'], [TL.pose + 0.95, 'ready', 0.2],
        // rods: fast, one per key
        ...TL.rods.flatMap(T => [[T - 0.2, 'nock', 0.04], [T - 0.13, 'draw', 0.05], [T - 0.06, 'full', 0.04], [T, 'loose', 0.03, 'in'], [T + 0.1, 'looseF', 0.06, 'out']]),
        [TL.rods[4] + 0.4, 'ready', 0.2],
        // up: leaning back, straight up into the clouds
        [TL.up - 0.32, 'shUp', 0.1], [TL.up - 0.12, 'shFull', 0.08], [TL.up, 'shLoose', 0.03, 'in'], [TL.up + 0.2, 'looseUpF', 0.15, 'out'], [TL.bolt - 0.2, 'ready', 0.2],
        [TL.bolt + 0.04, 'braced', 0.04, 'in'], [TL.bolt + 0.7, 'ready', 0.25],
        // in the storm: a running jump forward, drawing in the air, loosing as she lands
        ...TL.storm.filter((T, k) => k % 2 === 0).flatMap(T => [[T - 0.3, 'hop', 0.06], [T - 0.14, 'draw', 0.05], [T - 0.06, 'full', 0.04], [T, 'loose', 0.03, 'in'], [T + 0.12, 'looseF', 0.06, 'out'], [T + 0.32, 'ready', 0.12]]),
        // charge: the last arrow held up, the web pulling into it; down onto them, and loosed on her key
        [TL.charge - 0.42, 'hop', 0.08], [TL.charge - 0.12, 'shUp', 0.06], [TL.charge, 'shFull', 0.04, 'in'], [TL.together - 0.14, 'full', 0.06], [TL.line - 0.02, 'loose', 0.03, 'in'], [TL.line + 0.16, 'looseF', 0.1, 'out'],
        [TL.home - 0.1, 'ready', 0.2], [TL.finish - 0.5, 'idle', 0.3],
      ],
      fx: (V, a, t, due) => ThunderFx.act(V, a, t, due),
      land: (V, e) => ThunderFx.land(V, e),
    },
  };
})();
PAIR_MOVES['mage+archer'] = 'thunderline';

// ---------------------------------------------------------------- what it looks like
// lightning, as a jagged path: from x0, y0 to x1, y1, split in halves 5 times, each middle pushed out to the side
// (rough: how far, as a share of the half's length); the same seed draws the same bolt
function tlPath(x0, y0, x1, y1, seed, rough = 0.22, depth = 5) {
  let P = [[x0, y0], [x1, y1]];
  for (let d = 0; d < depth; d++) {
    const N = [P[0]];
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.hypot(bx - ax, by - ay), o = (hash2(d * 64 + i, seed, 2301) - 0.5) * 2 * rough * L;
      N.push([(ax + bx) / 2 - (by - ay) / (L || 1) * o, (ay + by) / 2 + (bx - ax) / (L || 1) * o], P[i]);
    }
    P = N;
  }
  return P;
}
// a path drawn in pixels: an edge in pale blue, a core in white (w: the core's width), up to share k of its length
function tlStroke(q, P, w, k = 1, cols = TL_BOLT, alpha = 1) {
  const n = Math.max(1, Math.round((P.length - 1) * k));
  const run = (wd, col, al) => {
    q.globalAlpha = alpha * al; q.fillStyle = col;
    for (let i = 1; i <= n; i++) {
      const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let s = 0; s < L; s++) { const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L; q.fillRect(Math.round(x - wd / 2), Math.round(y - wd / 2), wd, wd); }
    }
  };
  if (w > 1) run(w + 2, cols[2], 0.55);
  run(w + (w > 1 ? 0 : 1), cols[3], w > 1 ? 1 : 0.7);
  if (w > 1) run(Math.max(1, w - 1), cols[4], 1);
  else run(1, cols[4], 1);
  q.globalAlpha = 1;
}
// a bolt with branches off it (fresh each 1/30 s)
function tlForked(q, x0, y0, x1, y1, seed, t, o = {}) {
  const s = seed + Math.floor(t * 30) * 7, P = tlPath(x0, y0, x1, y1, s, o.rough || 0.2);
  tlStroke(q, P, o.w || 2, o.k == null ? 1 : o.k, o.cols || TL_BOLT, o.a == null ? 1 : o.a);
  const nb = o.branches == null ? 4 : o.branches;
  for (let b = 0; b < nb; b++) {
    const i = 3 + Math.floor(hash2(b, s, 2302) * (P.length - 6)); if (o.k != null && i > (P.length - 1) * o.k) continue;
    const [bx, by] = P[i], L = Math.hypot(x1 - x0, y1 - y0) * (0.12 + 0.18 * hash2(b, s, 2303)), an = Math.atan2(y1 - y0, x1 - x0) + (hash2(b, s, 2304) < 0.5 ? -1 : 1) * (0.4 + 0.6 * hash2(b, s, 2305));
    tlStroke(q, tlPath(bx, by, bx + Math.cos(an) * L, by + Math.sin(an) * L, s + b * 13, 0.3, 3), 1, 1, o.cols || TL_BOLT, (o.a == null ? 1 : o.a) * 0.8);
  }
  return P;
}
// a bolt's flicker: full on, a dip, on again, then gone (d: seconds since it struck)
const tlFlick = (d, life) => d < 0 || d > life ? 0 : d < 0.05 ? 1 : d < 0.08 ? 0.25 : d < 0.13 ? 1 : Math.max(0, 1 - (d - 0.13) / (life - 0.13));
// a soft added glow
function tlGlow(q, x, y, r, col, a) {
  if (a <= 0.01) return;
  q.save(); q.globalCompositeOperation = 'lighter';
  for (let s = 0; s < 4; s++) { q.globalAlpha = a * 0.08; q.fillStyle = s === 3 ? '#ffffff' : col; q.beginPath(); q.arc(Math.round(x), Math.round(y), r * (1 - s * 0.22), 0, TAU); q.fill(); }
  q.restore();
}

const ThunderFx = {
  rods: [], flashes: [], fl: 0, flT: -9, stand: 0,
  scene() { const S = typeof PairScene !== 'undefined' ? PairScene.S : null; return S && S.ported ? S : null; },
  at(u, T) { return (typeof PairScene !== 'undefined' && PairScene.posAt(u, T)) || { x: u.x, y: u.y, up: 0 }; },
  foes(V, S) { return (S ? S.foes : V.F.living('enemy')).filter(u => !u.down && !(typeof PairScene !== 'undefined' && PairScene.hides(u))); },
  foeOf(S, a, k) { return S && S.foes.length ? S.foes[((k % S.foes.length) + S.foes.length) % S.foes.length] : a.target; },
  hitOf(V, u) { const A = V.artOf(u), v = V.of(u); return { x: u.x - (A.hitX || 5), y: u.y - (A.hitY || 25) + ((v && v.lift) || 0) }; },
  // where the i-th arrow goes in (spread over the body, so many in one read as many)
  spot(V, u, i) { const c = this.hitOf(V, u), A = V.artOf(u), w = Math.min(30, (A.w || 30) * 0.5), h = Math.min(34, (A.tall || 40) * 0.5); return { ox: c.x - u.x + (hash2(i, 3, 2310) - 0.5) * w, oy: c.y - u.y + (hash2(i, 4, 2310) - 0.5) * h }; },
  rodAt(V, r) { const v = V.of(r.u); return { x: r.u.x + r.ox, y: r.u.y + r.oy + ((v && v.lift) || 0) }; },
  live() { return this.rods.filter(r => !r.u.down || r.popT); },
  bowOf(V, a) { const v = V.of(a.partner); return v ? V.bladeAt(v) : { x: a.partner.x + 10, y: a.partner.y - 24 }; },
  bookOf(V, a) { const v = V.of(a.actor); return v ? V.bladeAt(v) : { x: a.actor.x + 10, y: a.actor.y - 30 }; },
  // the whole field lit for a frame (the rain too)
  strike(T, a = 1) { this.flashes.push({ T, a }); },
  act(V, a, t, due) {
    const T0 = a.t0, S = this.scene(), A = S ? PairScene.api(S) : null;
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi), blow = f => a.blows.find(b => b.def[f] != null && b.def[f] !== false);
    const [mx, my] = A ? A.mid() : [a.target.x, a.target.y];
    // ---- the pose: the sky over her turning; rain off the archer's bow
    if (due('tl-pose', T0 + TL.pose)) {
      const T = T0 + TL.pose; this.rods = []; this.flashes = [];
      Sfx.play('storm', T - t); Sfx.play('gust', T - t + 0.1); Sfx.play('csLock', T - t + 0.05);
      Fx.kind('tlSky', { a, T0, t0: T, life: TL.finish - TL.pose + 0.5, gx: mx - 30, seed: 3 });
      Fx.kind('tlRods', { a, T0, t0: T, life: TL.finish - TL.pose + 0.5, seed: 4 });
      Fx.kind('tlWeb', { a, T0, t0: T0 + TL.bolt, life: TL.together - TL.bolt + 0.1, gx: mx, gy: my, seed: 5 });
      Fx.kind('tlDrip', { a, t0: T, life: 1.1, seed: 6 });
      const bk = this.bookOf(V, a);
      Fx.kind('tlSpark', { x: bk.x, y: bk.y, t0: T, life: 0.5, R: 22, seed: 7 });
      this.strike(T + 0.35, 0.5);
    }
    // ---- rods: her arrows out of the rain, into them
    a.blows.forEach(b => {
      const d = b.def; if ((d.tlRod == null && d.tlRun == null) || !live(b) || !due('tl-a' + b.i, b.L - TL.fly)) return;
      const T = b.L - TL.fly, u = this.foeOf(S, a, d.hop), bw = this.bowOf(V, a), sp = this.spot(V, u, b.i);
      Sfx.play('twang', T - t);
      Fx.kind('tlArrow', { x0: bw.x, y0: bw.y, u, ox: sp.ox, oy: sp.oy, t0: T, fly: TL.fly, life: TL.fly + 0.18, seed: 20 + b.i });
      Fx.kind('tlSpark', { x: bw.x, y: bw.y, t0: T, life: 0.2, R: 10, cols: TL_GREEN, seed: 30 + b.i });
    });
    // ---- first strikes: a bolt out of the clouds onto the k-th arrow, through it to the ground
    a.blows.forEach(b => {
      const d = b.def; if (d.tlStrike == null || !live(b) || !due('tl-s' + b.i, b.L - 0.04)) return;
      const T = b.L - 0.04, k = d.tlStrike, r = this.rods[k % Math.max(1, this.rods.length)], u = r ? r.u : this.foeOf(S, a, k);
      const p = r ? this.rodAt(V, r) : this.hitOf(V, u);
      Sfx.play('rvThunder', T - t); Sfx.play('crack', T - t + 0.02);
      Fx.kind('tlStrike', { x0: p.x + (hash2(k, 1, 2320) - 0.5) * 80, y0: -30, x1: p.x, y1: p.y, gy: u.y, t0: T, life: 0.42, seed: 40 + k });
      V.lights.push({ x: p.x, y: p.y, r: 220, col: [190, 210, 255], a: 0.5, t0: T, life: 0.25 });
      this.strike(T, 0.8);
      V.shake = { t0: T, amp: 3 };
    });
    // ---- up: her arrow into the clouds; they pull together over it and glow; the grass stands up
    const up = blow('tlUp');
    if (live(up) && due('tl-up', up.L - 0.02)) {
      const T = up.L - 0.02, bw = this.bowOf(V, a);
      Sfx.play('twang', T - t); Sfx.play('windC', T - t + 0.04); Sfx.play('storm', T0 + TL.gather - t); Sfx.play('gRumble', T0 + TL.gather - t + 0.2);
      Fx.kind('tlUp', { x0: bw.x, y0: bw.y, x1: mx - 30, y1: -40, t0: T, fly: 0.22, life: TL.bolt - TL.up + 0.06, seed: 60 });
      Fx.kind('tlSpark', { x: bw.x, y: bw.y, t0: T, life: 0.25, R: 14, cols: TL_GREEN, seed: 61 });
    }
    // ---- the bolt
    const gb = blow('tlGreat');
    if (live(gb) && due('tl-great', gb.L - 0.03)) {
      const T = gb.L - 0.03;
      Sfx.play('ultBoom', T - t); Sfx.play('rvThunder', T - t); Sfx.play('crack', T - t + 0.03); Sfx.play('huThunder', T - t + 0.08);
      Fx.kind('tlGreat', { x: mx - 30, top: -60, gx: mx, gy: my, t0: T, life: 1.0, seed: 70 });
      Fx.kind('tlScorch', { x: mx, y: my + 2, t0: T, life: TL.finish - TL.bolt + 0.3, seed: 71 });
      HeroFx.flashes.push({ t0: T, life: 0.07, col: '#ffffff', a: 0.55 });
      V.lights.push({ x: mx, y: my - 40, r: 420, col: [210, 225, 255], a: 0.7, t0: T, life: 0.5 });
      this.strike(T, 1); this.strike(T + 0.3, 0.6); this.strike(T + 0.62, 0.45);
      V.shake = { t0: T + 0.02, amp: 8 };
    }
    // ---- in the storm: the web jumping to each new arrow; her whips
    a.blows.forEach(b => {
      const d = b.def; if (d.tlJump == null || !live(b) || !due('tl-j' + b.i, b.L - 0.05)) return;
      const T = b.L - 0.05, nw = this.rods[this.rods.length - 1];
      if (!nw) return;
      const p = this.rodAt(V, nw), others = this.rods.filter(r => r !== nw && !r.u.down);
      const near = others.sort((x, y) => Math.hypot(this.rodAt(V, x).x - p.x, this.rodAt(V, x).y - p.y) - Math.hypot(this.rodAt(V, y).x - p.x, this.rodAt(V, y).y - p.y))[0];
      const f = near ? this.rodAt(V, near) : { x: p.x, y: -30 };
      Sfx.play('rvZap', T - t);
      Fx.kind('tlBolt', { x0: f.x, y0: f.y, x1: p.x, y1: p.y, t0: T, life: 0.3, w: 2, seed: 80 + b.i });
      this.strike(T, 0.4);
    });
    a.blows.forEach(b => {
      const d = b.def; if (d.tlWhip == null || !live(b) || !due('tl-w' + b.i, b.L - 0.04)) return;
      const T = b.L - 0.04, bk = this.bookOf(V, a), es = this.foes(V, S), ty = es.length ? es.reduce((s, u) => s + this.hitOf(V, u).y, 0) / es.length : my - 30;
      Sfx.play('rvShock', T - t); Sfx.play('windC', T - t);
      Fx.kind('tlWhip', { x0: bk.x, y0: bk.y, x1: AW + 50, y1: ty + (d.tlWhip === 1 ? -8 : 8), dip: d.tlWhip === 1 ? 1 : -1, t0: T, go: 0.12, life: 0.42, seed: 90 + b.i });
      Fx.kind('tlSpark', { x: bk.x, y: bk.y, t0: T, life: 0.3, R: 18, seed: 91 + b.i });
      V.lights.push({ x: (bk.x + AW) / 2, y: ty, r: 240, col: [190, 210, 255], a: 0.45, t0: T, life: 0.25 });
      this.strike(T + 0.04, 0.6);
      V.shake = { t0: T + 0.05, amp: 4 };
    });
    // ---- charge: the web pulled into her arrowhead
    const ch = blow('tlCharge');
    if (live(ch) && due('tl-charge', ch.L - 0.02)) {
      const T = ch.L - 0.02;
      Sfx.play('csBolt', T - t); Sfx.play('charge', T - t + 0.05);
      Fx.kind('tlCharge', { a, t0: T, life: TL.line - TL.charge + 0.02, seed: 100 });
    }
    // ---- together: the line, her bolt down on it behind
    const ln = blow('tlLine');
    if (live(ln) && due('tl-line', ln.L - 0.05)) {
      const T = ln.L - 0.05, bw = this.bowOf(V, a), es = this.foes(V, S), ty = es.length ? es.reduce((s, u) => s + this.hitOf(V, u).y, 0) / es.length : my - 30;
      Sfx.play('twang', T - t); Sfx.play('ultBoom', T - t + 0.03); Sfx.play('rvThunder', T - t + 0.1); Sfx.play('huThunder', T0 + TL.down - t);
      Fx.kind('tlLine', { x0: bw.x, y0: bw.y, x1: AW + 70, y1: ty, t0: T, go: 0.12, life: 0.75, seed: 110 });
      Fx.kind('tlCurtain', { x0: bw.x + 40, x1: Math.min(AW + 30, Math.max(...es.map(u => u.x), bw.x + 200) + 40), y0: bw.y, y1: ty, t0: T0 + TL.down - 0.1, life: 0.6, seed: 111 });
      V.lights.push({ x: (bw.x + AW) / 2, y: ty, r: 360, col: [210, 225, 255], a: 0.6, t0: T, life: 0.6 });
      this.strike(T + 0.02, 0.8); this.strike(T0 + TL.down - 0.05, 1);
      V.shake = { t0: T + 0.05, amp: 6 };
    }
    // every arrow in them bursting (tlRods does it); smoke after; sparks crawling over the grass
    const pp = blow('tlPop');
    if (live(pp) && due('tl-pop', pp.L - 0.02)) {
      const T = pp.L - 0.02, es = this.foes(V, S);
      Sfx.play('crack', T - t); Sfx.play('ultBoom', T - t + 0.02); Sfx.play('rvZap', T - t + 0.04);
      a.tlPopT = T;
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#e8f0ff', a: 0.16 });
      V.shake = { t0: T, amp: 7 };
      this.strike(T, 0.7);
      for (const u of es) Fx.kind('tlSmoke', { u, t0: T + 0.25, life: 2.2, seed: 120 + u.id });
      Fx.kind('tlCrawl', { x: mx, y: my, t0: T + 0.15, life: 2.0, seed: 130 });
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, c = this.hitOf(V, u);
    if (d.pairRune != null) {
      const o = this.at(a.partner, T);
      Fx.kind('rune', { x: o.x + 2, y: o.y - o.up - 52, key: b.input, g, t0: T, life: 0.5, tones: TL_GREEN, seed: b.i });
      return;
    }
    if (b.input === 'press') {
      const av = V.of(a.actor);
      Fx.kind('rune', { x: av.x + 2, y: av.y + (av.lift || 0) - 54, key: b.input, g, t0: T, life: 0.5, tones: TL_BOLT, seed: b.i });
      if (d.tlTogether) return;
    }
    if (!hit) return;
    // an arrow in: it stays, a lightning rod
    if (d.tlRod != null || d.tlRun != null) {
      const sp = this.spot(V, u, b.i), ang = a.partner.x > u.x ? 180 + (hash2(b.i, 2, 2311) - 0.5) * 24 : (hash2(b.i, 2, 2311) - 0.5) * 24;
      this.rods.push({ u, ox: sp.ox, oy: sp.oy, ang: ang + 180, t: T });
      Fx.kind('tlZap', { x: u.x + sp.ox, y: u.y + sp.oy + ((V.of(u) && V.of(u).lift) || 0), t0: T, life: 0.22, cols: TL_GREEN, R: 10, seed: 140 + b.i });
      V.shake = { t0: T, amp: 2 };
      return;
    }
    // a bolt onto an arrow: the arrow struck white
    if (d.tlStrike != null) {
      const r = this.rods[d.tlStrike % Math.max(1, this.rods.length)]; if (r) r.white = T;
      const p = r ? this.rodAt(V, r) : c;
      Fx.kind('tlZap', { x: p.x, y: p.y, t0: T, life: 0.3, R: 22, big: true, seed: 150 + b.i });
      return;
    }
    if (d.tlGreat) { for (const r of this.rods) r.white = r.white || T + 0.1; Fx.kind('tlZap', { x: c.x, y: c.y, t0: T, life: 0.3, R: 24, big: true, seed: 160 + u.id }); return; }
    if (d.tlWeb != null || d.tlDown) { Fx.kind('tlZap', { x: c.x + (hash2(b.i, u.id, 2312) - 0.5) * 16, y: c.y + (hash2(u.id, b.i, 2312) - 0.5) * 16, t0: T, life: 0.18, R: d.tlDown ? 22 : 12, big: d.tlDown, seed: 170 + b.i + u.id }); return; }
    if (d.tlJump != null) { const r = this.rods[this.rods.length - 1]; if (r) r.white = T; return; }
    if (d.tlWhip != null) { Fx.kind('tlZap', { x: c.x, y: c.y, t0: T, life: 0.22, R: 16, seed: 180 + b.i + u.id }); return; }
    if (d.tlLine) { Fx.kind('tlZap', { x: c.x, y: c.y, t0: T, life: 0.3, R: 26, big: true, seed: 190 + u.id }); return; }
  },
};

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // ---- (v0.73.0) Thunderline's own
  // the storm over the whole scene: each strike lights everything for a frame (and the rain, through ThunderFx.fl);
  // the clouds over her turning as she lifts the book, then pulling together over the archer's arrow, glowing from
  // inside; the grass standing up under it
  tlSky(q, e, u, dt, t) {
    const T = e.t0 + dt, F = ThunderFx;
    let fl = 0;
    for (const f of F.flashes) fl = Math.max(fl, f.a * tlFlick(T - f.T, 0.32));
    F.fl = fl; F.flT = t;
    F.stand = smooth(clamp((T - (e.T0 + TL.gather)) / 0.45, 0, 1)) * (1 - smooth(clamp((T - (e.T0 + TL.bolt + 0.4)) / 0.5, 0, 1)));
    // the turning clouds: small over her at the pose, great over the arrow at the gather
    const hv = View.of(e.a.actor), p0 = smooth(clamp(dt / 0.4, 0, 1)) * (1 - smooth(clamp((dt - 1.4) / 0.6, 0, 1)));
    const gs = smooth(clamp((T - (e.T0 + TL.up + 0.15)) / 0.7, 0, 1)) * (1 - smooth(clamp((T - (e.T0 + TL.bolt + 0.1)) / 0.7, 0, 1)));
    const glow = smooth(clamp((T - (e.T0 + TL.gather)) / 0.8, 0, 1)) * (T < e.T0 + TL.bolt ? 1 : 0);
    const swirl = (cx, cy, R, k, spin, gl) => {
      if (k <= 0.01) return;
      for (let i = 0; i < 48; i++) {
        const f = i / 48, an = f * TAU * 2.2 + spin + hash2(i, 1, e.seed) * 0.5, r = R * (0.15 + 0.85 * f) * k, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * 0.34, rr = (4 + 9 * f) * (0.6 + 0.4 * k);
        q.globalAlpha = 0.8 * k; q.fillStyle = i % 3 ? '#0c0e18' : '#151826'; q.beginPath(); q.ellipse(Math.round(x), Math.round(y), rr * 1.4, rr * 0.7, 0, 0, TAU); q.fill();
      }
      // the arms of it: lit streaks of cloud winding in to the middle, pale, blue as it glows from inside
      for (let arm = 0; arm < 3; arm++) for (let j = 0; j < 140; j++) {
        const f = 0.12 + 0.88 * j / 140, an = spin + arm * TAU / 3 + f * 5.2, r = R * f * k, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * 0.34;
        if (hash2(j, arm, e.seed) < 0.25) continue;
        q.globalAlpha = k * (0.35 + 0.5 * (1 - f)); q.fillStyle = gl > 0.3 && j % 3 === 0 ? '#8ab8ff' : f < 0.5 ? '#5a6488' : '#3a4060';
        q.fillRect(Math.round(x), Math.round(y), 2, 1);
      }
      q.globalAlpha = 1;
      if (gl > 0) {
        // glowing from inside, flickering
        for (let i = 0; i < 7; i++) { const an = i * 1.7 + t * 0.5, r = R * 0.5 * k * hash2(i, 3, e.seed), on = Math.sin(t * 23 + i * 5) > 0.2 ? 1 : 0.4; tlGlow(q, cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.34, 16 + 10 * gl, '#6a8ad8', gl * on); }
        tlGlow(q, cx, cy, 30 * gl + 10, '#8ab8ff', gl * (0.8 + 0.2 * Math.sin(t * 31)));
      }
    };
    if (hv) swirl(hv.x + 10, 52, 80, p0, -t * 2.2, 0);
    swirl(e.gx, 58, 190, gs, -t * 3.2 - (T - e.T0) * 1.5, glow);
    // the field lit by the strike: everything washed pale for a frame
    if (fl > 0.02) {
      q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.2 * fl; q.fillStyle = '#b8ccff';
      q.fillRect(-LPAD - 40, -LPAD - 40, AW + LPAD * 2 + 80, AH + LPAD * 2 + 80); q.restore();
    }
  },
  // every arrow in them: shaft and fletching, a spark crawling up and down it; white once struck; humming in the web;
  // bursting at the end
  tlRods(q, e, u, dt, t) {
    const T = e.t0 + dt, a = e.a, V = View, pop = a.tlPopT && T >= a.tlPopT ? T - a.tlPopT : -1;
    const hum = T >= e.T0 + TL.bolt && T < e.T0 + TL.line ? 1 : 0;
    ThunderFx.rods.forEach((r, i) => {
      const v = V.of(r.u); if (!v || (r.u.down && pop < 0)) return;
      const p = ThunderFx.rodAt(V, r), an = r.ang * D2R, cs = Math.cos(an), sn = Math.sin(an);
      if (pop >= 0) {
        const d = pop - (i % 6) * 0.025; if (d < 0 || d > 0.45) return;
        const k = d / 0.45;
        if (k < 0.5) tlGlow(q, p.x, p.y, 24 * (1 - k), '#8ab8ff', 1 - k * 2);
        for (let m = 0; m < 6; m++) { const a2 = m / 6 * TAU + i, L = 6 + 20 * easeOut(k); tlStroke(q, tlPath(p.x, p.y, p.x + Math.cos(a2) * L, p.y + Math.sin(a2) * L, i * 9 + m + Math.floor(t * 30), 0.35, 3), 1, 1, TL_BOLT, 1 - k); }
        const rr = Math.round(9 * (1 - k)); q.fillStyle = '#ffffff'; for (let j = -rr; j <= rr; j++) { q.fillRect(Math.round(p.x + j), Math.round(p.y), 1, 1); q.fillRect(Math.round(p.x), Math.round(p.y + j), 1, 1); }
        return;
      }
      const wh = r.white != null && T >= r.white ? 1 : 0, fresh = r.white != null ? clamp(1 - (T - r.white) / 0.5, 0, 1) : 0;
      // the shaft out of them, back the way it came, and its fletching
      for (let j = 0; j < 11; j++) { q.fillStyle = j > 8 ? (wh ? TL_BOLT[3] : TL_GREEN[3]) : wh ? (j % 2 ? '#e8f0ff' : TL_BOLT[3]) : '#8a6038'; q.fillRect(Math.round(p.x + cs * j), Math.round(p.y + sn * j), 1, 1); }
      q.fillStyle = wh ? '#ffffff' : TL_GREEN[3]; q.fillRect(Math.round(p.x + cs * 10 - sn * 2), Math.round(p.y + sn * 10 + cs * 2), 1, 1); q.fillRect(Math.round(p.x + cs * 10 + sn * 2), Math.round(p.y + sn * 10 - cs * 2), 1, 1);
      // a spark crawling up and down it
      const s = Math.abs(((t * 22 + i * 3.1) % 20) - 10), jx = Math.round(p.x + cs * s), jy = Math.round(p.y + sn * s);
      q.fillStyle = '#ffffff'; q.fillRect(jx, jy, 1, 1); q.fillStyle = TL_BOLT[2]; q.fillRect(jx + (hash2(i, Math.floor(t * 30), 2330) < 0.5 ? 1 : -1), jy - 1, 1, 1);
      if (wh || hum) {
        tlGlow(q, p.x + cs * 4, p.y + sn * 4, 7 + 8 * fresh + 3 * hum, '#8ab8ff', 0.6 * Math.max(fresh, 0.35 * wh, hum * (0.6 + 0.4 * Math.sin(t * 40 + i))));
        if (hum && Math.sin(t * 27 + i * 2) > 0) tlStroke(q, tlPath(p.x, p.y, p.x + (hash2(i, Math.floor(t * 30), 2331) - 0.5) * 16, p.y - 6 - hash2(Math.floor(t * 30), i, 2331) * 8, i + Math.floor(t * 30), 0.4, 3), 1, 1, TL_BOLT, 0.9);
      }
    });
  },
  // the web: lightning from arrow to arrow through all of them, redrawn every frame; thick and loud for its first
  // second, then humming; pulled away into her arrowhead at the charge
  tlWeb(q, e, u, dt, t) {
    const T = e.t0 + dt, V = View, F = ThunderFx, R = F.rods.filter(r => !r.u.down).map(r => Object.assign({ r }, F.rodAt(V, r)));
    if (R.length < 1) return;
    const big = 1 - smooth(clamp((dt - 1.0) / 0.3, 0, 1)), ch = e.a ? smooth(clamp((T - (e.T0 + TL.charge)) / 0.3, 0, 1)) : 0, k = Math.min(1, dt / 0.25);
    const al = (big * 1 + (1 - big) * (Math.sin(t * 31) > -0.3 ? 0.65 : 0.25)) * (1 - ch);
    if (al <= 0.02) return;
    R.sort((x, y) => x.x - y.x);
    const fr = Math.floor(t * 30);
    // from where the bolt landed out to the arrows nearest it, while it is big
    if (big > 0.1) {
      const L = R.slice().sort((x, y) => Math.abs(x.x - e.gx) - Math.abs(y.x - e.gx)).slice(0, 2);
      for (const p of L) tlStroke(q, tlPath(e.gx, e.gy, p.x, p.y, fr + p.r.t * 7, 0.28, 4), 2, k, TL_BOLT, big);
    }
    for (let i = 1; i < R.length; i++) {
      const A = R[i - 1], B = R[i], same = A.r.u === B.r.u;
      if (same) {
        // round the one they are in: out in an arc and back
        const hv = V.of(A.r.u), c = F.hitOf(V, A.r.u), mxx = (A.x + B.x) / 2, myy = (A.y + B.y) / 2, ox = mxx - c.x, oy = myy - c.y, L = Math.hypot(ox, oy) || 1, bx = mxx + ox / L * 16, by = myy + oy / L * 16 - 4;
        tlStroke(q, tlPath(A.x, A.y, bx, by, fr * 3 + i, 0.3, 3).concat(tlPath(bx, by, B.x, B.y, fr * 5 + i, 0.3, 3)), big > 0.5 ? 2 : 1, k, TL_BOLT, al);
      } else tlStroke(q, tlPath(A.x, A.y, B.x, B.y, fr * 3 + i, 0.25, 4), big > 0.5 ? 2 : 1, k, TL_BOLT, al);
    }
    // with one arrow left alone, arcs round it
    if (R.length === 1) { const p = R[0]; tlStroke(q, tlPath(p.x - 14, p.y - 8, p.x + 14, p.y + 6, fr, 0.4, 4), 1, 1, TL_BOLT, al); }
    // the glow along it
    if (big > 0.1) for (const p of R) tlGlow(q, p.x, p.y, 20, '#6a8ad8', big * 0.8);
  },
  // rain running off her bow as she draws
  tlDrip(q, e, u, dt, t) {
    const v = View.of(e.a.partner); if (!v) return;
    const bw = View.bladeAt(v);
    for (let i = 0; i < 10; i++) {
      const ph = ((dt * 1.6 + hash2(i, 1, e.seed)) % 1), x = bw.x - 6 + hash2(i, 2, e.seed) * 10, y = bw.y + 4 + ph * 30;
      q.globalAlpha = (1 - ph) * (1 - u * 0.5); q.fillStyle = i % 3 ? '#a8c0e8' : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 2);
    }
    q.globalAlpha = 1;
  },
  // a spark of light thrown out (her book, the archer's bow): a ring of little bolts
  tlSpark(q, e, u) {
    const C = e.cols || TL_BOLT, R = e.R * easeOut(u);
    if (u < 0.4) tlGlow(q, e.x, e.y, e.R * 0.6, C[2], (0.4 - u) * 2);
    for (let i = 0; i < 6; i++) {
      const an = i / 6 * TAU + e.seed, r0 = R * 0.35;
      tlStroke(q, tlPath(e.x + Math.cos(an) * r0, e.y + Math.sin(an) * r0, e.x + Math.cos(an) * R, e.y + Math.sin(an) * R, e.seed * 7 + i + Math.floor(u * 8), 0.35, 2), 1, 1, C, 1 - u);
    }
  },
  // her arrow: a green streak with a spark riding it, into where it goes in
  tlArrow(q, e, u, dt, t) {
    const v = View.of(e.u), k = clamp(dt / e.fly, 0, 1);
    const x1 = e.u.x + e.ox, y1 = e.u.y + e.oy + ((v && v.lift) || 0), hx = lerp(e.x0, x1, k), hy = lerp(e.y0, y1, k), dx = x1 - e.x0, dy = y1 - e.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const tr = Math.min(80, k * L), fade = k >= 1 ? 1 - (dt - e.fly) / (e.life - e.fly) : 1;
    for (let s = 0; s < tr; s++) { q.globalAlpha = fade * (1 - s / tr); q.fillStyle = s < 6 ? TL_GREEN[4] : s % 3 ? TL_GREEN[3] : TL_GREEN[2]; q.fillRect(Math.round(hx - ux * s), Math.round(hy - uy * s), 1, 1); }
    // the spark riding it, jumping off the trail
    if (k < 1) for (let j = 0; j < 3; j++) { const s = hash2(j, Math.floor(t * 40), e.seed) * tr; q.globalAlpha = 0.9; q.fillStyle = TL_BOLT[3]; q.fillRect(Math.round(hx - ux * s - uy * (2 - j)), Math.round(hy - uy * s + ux * (2 - j)), 1, 1); }
    q.globalAlpha = 1;
    if (k >= 1) return;
    for (let s = 0; s < 11; s++) { q.fillStyle = s < 2 ? '#ffffff' : s > 8 ? TL_GREEN[3] : '#c8a070'; q.fillRect(Math.round(hx - ux * s), Math.round(hy - uy * s), 1, 1); }
  },
  // a bolt out of the clouds onto an arrow and on down through them to the ground: forked, white, the ground lit
  // where it lands
  tlStrike(q, e, u, dt, t) {
    const f = tlFlick(dt, e.life); if (f <= 0) return;
    const k = Math.min(1, dt / 0.04);
    tlGlow(q, e.x1, e.y1, 30, '#8ab8ff', f);
    tlForked(q, e.x0, e.y0, e.x1, e.y1, e.seed, t, { w: 3, k, a: f, branches: 5 });
    if (k >= 1) {
      tlForked(q, e.x1, e.y1, e.x1 + (hash2(1, e.seed, 2340) - 0.5) * 12, e.gy, e.seed + 1, t, { w: 2, a: f, branches: 1, rough: 0.3 });
      // splash on the ground: a flat ring of sparks
      const R = 8 + 26 * easeOut(clamp(dt / 0.3, 0, 1));
      for (let i = 0; i < 30; i++) { if (hash2(i, 1, e.seed) < dt / e.life) continue; const an = i / 30 * TAU; q.fillStyle = i % 3 ? TL_BOLT[3] : '#ffffff'; q.fillRect(Math.round(e.x1 + Math.cos(an) * R), Math.round(e.gy + Math.sin(an) * R * 0.25), 1, 1); }
    }
  },
  // a short bolt from one place to another (the web jumping to a new arrow)
  tlBolt(q, e, u, dt, t) {
    const f = tlFlick(dt, e.life); if (f <= 0) return;
    tlGlow(q, e.x1, e.y1, 18, '#8ab8ff', f * 0.8);
    tlForked(q, e.x0, e.y0, e.x1, e.y1, e.seed, t, { w: e.w || 2, k: Math.min(1, dt / 0.05), a: f, branches: 2, rough: 0.28 });
  },
  // the archer's arrow up into the storm: a green streak climbing out of sight, the line it leaves hanging in the rain,
  // sparks crawling up it, until the bolt comes down
  tlUp(q, e, u, dt, t) {
    const k = clamp(dt / e.fly, 0, 1), dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, hx = e.x0 + dx * easeOut(k), hy = e.y0 + dy * easeOut(k);
    const len = Math.hypot(hx - e.x0, hy - e.y0), end = dt > e.life - 0.08 ? (e.life - dt) / 0.08 : 1;
    for (let s = 0; s < len; s += 1) {
      const fresh = clamp(1 - (len - s) / 60, 0, 1), al = (0.25 + 0.75 * fresh * (k < 1 ? 1 : 0.3)) * end;
      q.globalAlpha = al; q.fillStyle = fresh > 0.85 && k < 1 ? '#ffffff' : s % 3 ? TL_GREEN[3] : TL_GREEN[2]; q.fillRect(Math.round(e.x0 + ux * s), Math.round(e.y0 + uy * s), 1, 1);
    }
    // sparks crawling up it
    if (k >= 1) for (let j = 0; j < 6; j++) { const s = ((t * 140 + j * L / 6) % L), x = e.x0 + ux * s, y = e.y0 + uy * s; q.globalAlpha = 0.9 * end; q.fillStyle = j % 2 ? TL_BOLT[3] : '#ffffff'; q.fillRect(Math.round(x - uy * (hash2(j, Math.floor(t * 30), 2350) < 0.5 ? 1 : -1)), Math.round(y), 1, 2); }
    q.globalAlpha = 1;
  },
  // the great bolt: as wide as a tree, straight down out of the clouds where her arrow went into the middle of them,
  // flickering, its core white; it thins and is gone; at its foot a burst of light along the ground
  tlGreat(q, e, u, dt, t) {
    const T = dt, open = T < 0.5 ? 1 : 1 - smooth((T - 0.5) / 0.4), f = T < 0.05 ? 1 : T < 0.08 ? 0.5 : 1;
    if (open <= 0.01) return;
    const W = 26 * (0.25 + 0.75 * open), top = e.top, gy = e.gy, fr = Math.floor(t * 30);
    const P = tlPath(e.x, top, e.gx, gy, e.seed + fr * 3, 0.06, 5), cxAt = y => { for (let i = 1; i < P.length; i++) if (P[i][1] >= y) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; return ax + (bx - ax) * (y - ay) / Math.max(0.01, by - ay); } return e.gx; };
    // glow round it
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { q.globalAlpha = 0.06 * open * f; q.fillStyle = '#6a8ad8'; for (let y = top; y < gy; y += 6) { const cx = cxAt(y), w = W * (1.8 + s * 0.8); q.fillRect(Math.round(cx - w), y, Math.round(w * 2), 6); } }
    q.restore();
    // the body, row by row: pale blue edge, white core, ragged sides
    for (let y = Math.round(top); y < gy; y++) {
      const cx = cxAt(y), wob = 0.8 + 0.3 * flbNoise(y * 0.08 - t * 20, fr, e.seed), hw = W / 2 * wob * (y > gy - 20 ? 1 + (y - gy + 20) / 20 * 0.5 : 1);
      q.globalAlpha = f; q.fillStyle = TL_BOLT[2]; q.fillRect(Math.round(cx - hw), y, Math.round(hw * 2), 1);
      q.fillStyle = TL_BOLT[3]; q.fillRect(Math.round(cx - hw * 0.72), y, Math.round(hw * 1.44), 1);
      q.fillStyle = '#ffffff'; q.fillRect(Math.round(cx - hw * 0.42), y, Math.max(1, Math.round(hw * 0.84)), 1);
    }
    q.globalAlpha = 1;
    // branches off it
    for (let b = 0; b < 7; b++) {
      const y = top + (gy - top) * (0.15 + 0.7 * hash2(b, fr, e.seed)), cx = cxAt(y), s = hash2(b, fr + 1, e.seed) < 0.5 ? -1 : 1, L = 30 + 60 * hash2(b, fr + 2, e.seed);
      tlStroke(q, tlPath(cx + s * W / 2, y, cx + s * (W / 2 + L), y + L * 0.6, fr * 11 + b, 0.3, 4), 1, 1, TL_BOLT, open * f);
    }
    // its foot: a burst of light along the ground, a ring out, sparks thrown up
    const k = clamp(T / 0.5, 0, 1), R = 20 + 110 * easeOut(k);
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { q.globalAlpha = 0.18 * (1 - k); q.fillStyle = s ? '#8ab8ff' : '#ffffff'; q.beginPath(); q.ellipse(Math.round(e.gx), Math.round(gy), R * (1 - s * 0.3), R * 0.22 * (1 - s * 0.3), 0, 0, TAU); q.fill(); }
    q.restore();
    for (let i = 0; i < 80; i++) { if (hash2(i, 1, e.seed) < k) continue; const an = i / 80 * TAU; q.fillStyle = i % 3 ? TL_BOLT[3] : '#ffffff'; q.fillRect(Math.round(e.gx + Math.cos(an) * R), Math.round(gy + Math.sin(an) * R * 0.22), 1, 1); }
    for (let i = 0; i < 26; i++) {
      const an = -Math.PI / 2 + (hash2(i, 2, e.seed) - 0.5) * 2.6, sp = 60 + 140 * hash2(i, 3, e.seed), x = e.gx + Math.cos(an) * sp * T, y = gy + Math.sin(an) * sp * T + 180 * T * T;
      if (y > gy + 4 || T > 0.8) continue;
      q.globalAlpha = 1 - T / 0.8; q.fillStyle = i % 2 ? '#ffffff' : TL_BOLT[3]; q.fillRect(Math.round(x), Math.round(y), 1, 2);
    }
    q.globalAlpha = 1;
  },
  // where it landed: the grass burnt black in a ring, embers of blue light in it, slowly gone
  tlScorch(q, e, u, dt, t) {
    const k = smooth(clamp(dt / 0.2, 0, 1)) * (1 - smooth(clamp((u - 0.7) / 0.3, 0, 1)));
    for (let i = 0; i < 140; i++) {
      const an = hash2(i, 1, e.seed) * TAU, r = Math.sqrt(hash2(i, 2, e.seed)) * 46, x = e.x + Math.cos(an) * r, y = e.y + Math.sin(an) * r * 0.22;
      q.globalAlpha = 0.6 * k * (1 - r / 52); q.fillStyle = '#06070c'; q.fillRect(Math.round(x), Math.round(y), 2, 1);
    }
    for (let i = 0; i < 12; i++) { if (Math.sin(t * 9 + i * 2.3) < 0.3) continue; const an = hash2(i, 3, e.seed) * TAU, r = hash2(i, 4, e.seed) * 36; q.globalAlpha = k * (1 - u); q.fillStyle = i % 2 ? TL_BOLT[3] : TL_BOLT[2]; q.fillRect(Math.round(e.x + Math.cos(an) * r), Math.round(e.y + Math.sin(an) * r * 0.22), 1, 1); }
    q.globalAlpha = 1;
  },
  // her whip: a bolt pulled sideways out of the book, cracking through all of them in a wave, off the field
  tlWhip(q, e, u, dt, t) {
    const k = clamp(dt / e.go, 0, 1), f = dt < e.go ? 1 : tlFlick(dt - e.go + 0.13, e.life - e.go + 0.13); if (f <= 0) return;
    const fr = Math.floor(t * 30), n = 6, P = [];
    // a wave: dips under the line and over it as it goes
    for (let i = 0; i <= n; i++) { const s = i / n, x = lerp(e.x0, e.x1, s), y = lerp(e.y0, e.y1, Math.min(1, s * 2.5)) + Math.sin(s * Math.PI * 2) * 14 * e.dip * (1 - s * 0.5); P.push([x, y]); }
    let pts = [];
    for (let i = 1; i <= n; i++) pts = pts.concat(tlPath(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], fr * 7 + i + e.seed, 0.25, 3).slice(i > 1 ? 1 : 0));
    tlStroke(q, pts, 3, easeOut(k), TL_BOLT, f);
    const hx = pts[Math.min(pts.length - 1, Math.round((pts.length - 1) * easeOut(k)))];
    if (k < 1) tlGlow(q, hx[0], hx[1], 22, '#8ab8ff', 1);
    // a second, thinner strand round it
    tlStroke(q, tlPath(e.x0, e.y0, lerp(e.x0, e.x1, easeOut(k)), lerp(e.y0, e.y1, Math.min(1, easeOut(k) * 2.5)), fr * 13 + e.seed, 0.12, 5), 1, 1, TL_BOLT, f * 0.7);
  },
  // the web pulled into her arrowhead: a bolt from every arrow in them to it, thinner and brighter as it comes; the
  // head blazing white, rays turning off it
  tlCharge(q, e, u, dt, t) {
    const pv = View.of(e.a.partner); if (!pv) return;
    const bw = View.bladeAt(pv), F = ThunderFx, k = smooth(clamp(dt / 0.3, 0, 1)), fr = Math.floor(t * 30);
    for (const r of F.rods) {
      if (r.u.down) continue;
      const p = F.rodAt(View, r), on = hash2(fr, r.t * 100, 2360) < 0.75 ? 1 : 0.3;
      tlStroke(q, tlPath(p.x, p.y, bw.x, bw.y, fr * 5 + Math.round(r.t * 100), 0.18, 4), k > 0.6 ? 1 : 2, 1, TL_BOLT, on * (0.5 + 0.5 * (1 - k * 0.4)));
      // motes running along it into her
      for (let j = 0; j < 3; j++) { const s = ((dt * 2.5 + j / 3) % 1), x = lerp(p.x, bw.x, s), y = lerp(p.y, bw.y, s); q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 2, 1); }
    }
    tlGlow(q, bw.x, bw.y, 8 + 22 * k, '#8ab8ff', 1);
    const n = 8, L = 6 + 22 * k;
    for (let i = 0; i < n; i++) { const an = i / n * TAU + t * 3, Li = L * (i % 2 ? 0.55 : 1); for (let r = 3; r < Li; r++) { q.globalAlpha = 1 - r / Li; q.fillStyle = r < Li * 0.4 ? '#ffffff' : TL_BOLT[3]; q.fillRect(Math.round(bw.x + Math.cos(an) * r), Math.round(bw.y + Math.sin(an) * r), 1, 1); } }
    q.globalAlpha = 1;
    q.fillStyle = '#ffffff'; q.fillRect(Math.round(bw.x) - 1, Math.round(bw.y) - 1, 3, 3);
  },
  // her last arrow as a straight line of lightning: a white-hot head racing out, a beam straight behind it, strands of
  // lightning twisting round the beam; it holds and thins
  tlLine(q, e, u, dt, t) {
    const k = clamp(dt / e.go, 0, 1), hold = dt < e.go + 0.2 ? 1 : 1 - smooth(clamp((dt - e.go - 0.2) / (e.life - e.go - 0.2), 0, 1));
    if (hold <= 0.01) return;
    const hx = lerp(e.x0, e.x1, easeIn(k) * 0.2 + k * 0.8), hy = lerp(e.y0, e.y1, easeIn(k) * 0.2 + k * 0.8), fr = Math.floor(t * 30), w = Math.max(1, Math.round(5 * hold));
    const dx = hx - e.x0, dy = hy - e.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { q.globalAlpha = 0.08 * hold; q.strokeStyle = s ? '#6a8ad8' : '#d8ecff'; q.lineWidth = w * (1.6 + s * 1.6); q.beginPath(); q.moveTo(e.x0, e.y0); q.lineTo(hx, hy); q.stroke(); }
    q.restore();
    for (let s = 0; s < L; s++) {
      const x = e.x0 + dx * s / L, y = e.y0 + dy * s / L;
      q.fillStyle = TL_BOLT[3]; q.fillRect(Math.round(x), Math.round(y - w / 2 - 1), 1, w + 2);
      q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y - w / 2 + (w > 2 ? 1 : 0)), 1, Math.max(1, w - (w > 2 ? 2 : 0)));
    }
    // strands twisting round it
    for (let j = 0; j < 3; j++) {
      const P = []; for (let s = 0; s <= 24; s++) { const f = s / 24, o = Math.sin(f * 14 + t * 30 + j * 2.1) * (5 + 3 * j) * hold; P.push([e.x0 + dx * f + nx * o, e.y0 + dy * f + ny * o]); }
      tlStroke(q, P, 1, 1, TL_BOLT, hold * (Math.sin(t * 40 + j) > -0.5 ? 1 : 0.3));
    }
    // the head, and the green of her arrow in it
    if (k < 1) {
      tlGlow(q, hx, hy, 26, '#8ab8ff', 1);
      for (let s = 0; s < 14; s++) { q.fillStyle = s < 4 ? '#ffffff' : TL_GREEN[3]; q.fillRect(Math.round(hx - dx / L * s), Math.round(hy - dy / L * s), 1, 1); }
    }
  },
  // her last bolt, coming down onto the line behind the arrow: bolt after bolt along it, left to right
  tlCurtain(q, e, u, dt, t) {
    const n = 9;
    for (let i = 0; i < n; i++) {
      const s = i / (n - 1), d = dt - i * 0.028, f = tlFlick(d, 0.3); if (f <= 0) continue;
      const x = lerp(e.x0, e.x1, s), y = lerp(e.y0, e.y1, (x - e.x0) / Math.max(1, e.x1 - e.x0 + 40) + 0.3);
      tlGlow(q, x, y, 18, '#8ab8ff', f);
      tlForked(q, x + (hash2(i, 1, e.seed) - 0.5) * 60, -40, x, y, e.seed + i * 17, t, { w: i % 3 ? 2 : 3, k: Math.min(1, d / 0.04), a: f, branches: 2 });
    }
  },
  // a hit: a cross of white, little bolts thrown out from it
  tlZap(q, e, u, dt, t) {
    const C = e.cols || TL_BOLT, r = e.R * (1 - easeIn(u)), fr = Math.floor(t * 30);
    if (e.big) tlGlow(q, e.x, e.y, e.R, C[2], 1 - u);
    for (let j = -Math.round(r); j <= Math.round(r); j++) { const f = 1 - Math.abs(j) / Math.max(1, r); q.fillStyle = f > 0.6 ? '#ffffff' : f > 0.3 ? C[3] : C[2]; q.fillRect(Math.round(e.x + j), Math.round(e.y), 1, 1); q.fillRect(Math.round(e.x), Math.round(e.y + j * 0.8), 1, 1); }
    const nb = e.big ? 6 : 4;
    for (let i = 0; i < nb; i++) { const an = hash2(i, fr, e.seed) * TAU, L = e.R * (0.6 + 0.8 * hash2(i, fr + 1, e.seed)) * (0.4 + u); tlStroke(q, tlPath(e.x, e.y, e.x + Math.cos(an) * L, e.y + Math.sin(an) * L, fr * 7 + i + e.seed, 0.4, 3), 1, 1, C, 1 - u); }
  },
  // smoke off them after, blown along by the wind, the rain through it
  tlSmoke(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const c = ThunderFx.hitOf(View, e.u);
    for (let i = 0; i < 16; i++) {
      const ph = ((dt * 0.55 + hash2(i, 1, e.seed)) % 1), x = c.x + (hash2(i, 2, e.seed) - 0.5) * 18 + ph * 34, y = c.y + 6 - ph * 46, r = 2 + ph * 7;
      q.globalAlpha = 0.35 * Math.sin(ph * Math.PI) * (1 - smooth(clamp((u - 0.6) / 0.4, 0, 1))); q.fillStyle = i % 3 ? '#4a4c58' : '#6a6c78';
      q.beginPath(); q.arc(Math.round(x), Math.round(y), r, 0, TAU); q.fill();
    }
    q.globalAlpha = 1;
  },
  // small sparks crawling over the wet grass round them, dying one by one
  tlCrawl(q, e, u, dt, t) {
    for (let i = 0; i < 14; i++) {
      const die = 0.25 + 0.75 * hash2(i, 1, e.seed); if (u > die) continue;
      const x0 = e.x + (hash2(i, 2, e.seed) - 0.5) * 220, y0 = e.y + (hash2(i, 3, e.seed) - 0.5) * 30, x = x0 + Math.sin(t * 3 + i) * 8, fr = Math.floor(t * 20);
      if (hash2(i, fr, e.seed) < 0.35) continue;
      tlStroke(q, tlPath(x, y0, x + 5 + 4 * hash2(i, fr, 2370), y0 - 1 + 2 * hash2(fr, i, 2370), fr + i, 0.5, 2), 1, 1, TL_BOLT, 1 - u / die);
    }
  },
});

// ================================================================ The Storm Ridge (mage + archer: Thunderline)
// A grass ridge high up, in a storm. One idea: the sky is hers (black clouds low and rolling, lit from inside, bolts
// far off) and the grass is the archer's (long, green, flattened by the wind, all of it leaning one way). The wound
// shows red through a tear in the clouds. Rain blows across everything from the left.
const SR = { wound: [146, 44], ground: 206 };
function srSky(x, y) {
  let c = mixRGB([12, 14, 24], [40, 44, 62], clamp(y / 210, 0, 1));
  // low cloud: rolls of it, lit pale underneath, darker above
  const n = flbNoise(x * 0.008 + y * 0.004, y * 0.035, 2401), m = flbNoise(x * 0.02, y * 0.06, 2402);
  const roll = Math.sin(y * 0.11 + n * 5), lit = clamp((roll - 0.5) * 2, 0, 1) * (0.6 + 0.4 * m);
  c = mixRGB(c, [62, 68, 92], lit * 0.6 * clamp(1 - y / 200, 0.3, 1));
  if (roll < -0.6) c = mixRGB(c, [6, 7, 12], 0.4);
  // the tear where the wound shows through
  const d = Math.hypot((x - SR.wound[0]) / 1.5, y - SR.wound[1]);
  if (d < 110) c = mixRGB(c, [110, 26, 40], 0.55 * Math.pow(1 - d / 110, 1.8));
  // a far-off bolt's glow in one cloud
  const g = Math.hypot((x - 520) / 2, y - 70);
  if (g < 60) c = mixRGB(c, [90, 100, 150], 0.3 * Math.pow(1 - g / 60, 2));
  return c;
}
// the ridge's crest line, and the far ridges'
const srCrest = x => SR.ground + 6 * Math.sin(x * 0.009 + 0.6) + 3 * (flbNoise(x * 0.03, 0, 2403) - 0.5) * 2;
const srFar = (x, k) => 150 + k * 26 + 18 * Math.sin(x * (0.006 + k * 0.004) + k * 2) + 10 * (flbNoise(x * 0.02, k, 2404) - 0.5) * 2;
FIELDS.stormridge = {
  name: 'The Storm Ridge', sun: { x: SR.wound[0], y: SR.wound[1] }, sunCol: [200, 210, 255], amb: [0.56, 0.6, 0.74], lanterns: [],
  lights: [
    { x: SR.wound[0], y: SR.wound[1] + 20, r: 220, col: [255, 90, 100], a: 0.08 },
    { x: 320, y: 120, r: 380, ry: 0.5, col: [150, 170, 230], a: 0.06 },
  ],
  pools: [], feet: [],
  paint(S) {
    const c = fieldCanvas(), G = SR.ground;
    for (let y = -c.M; y < G + 20; y++) for (let x = -c.M; x < AW + c.M; x++) pf2Px(c, x, y, srSky(x, y), 5);
    fieldWound(c, SR.wound[0], SR.wound[1], 0.8, '#5a1424');
    // far ridges, one behind the other, paler with distance; rain hanging over them in sheets
    for (let k = 0; k < 3; k++) {
      const col = mixRGB([46, 50, 72], [20, 24, 34], k / 2);
      for (let x = -c.M; x < AW + c.M; x++) for (let y = Math.round(srFar(x, k)); y < G + 20; y++) {
        let cc = col; if (y - srFar(x, k) < 1.5) cc = mixRGB(cc, [90, 96, 130], 0.5);
        if (flbNoise(x * 0.05 + y * 0.02, k, 2405) > 0.62) cc = mixRGB(cc, [60, 64, 90], 0.3);          // a sheet of rain over it
        pf2Px(c, x, y, cc, 4);
      }
    }
    // the ridge: long grass, all leaning right in the wind; darker toward the front; stones in it; a worn path
    for (let y = G - 10; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const cr = srCrest(x); if (y < cr) continue;
      const dep = clamp((y - cr) / (AH - G), 0, 1), blade = flbNoise((x - y * 0.6) * 0.25, y * 0.5, 2406), fine = hash2(x, y, 2407);
      let col = mixRGB([62, 88, 62], [16, 26, 22], Math.pow(dep, 0.6));
      if (blade > 0.6) col = mixRGB(col, [96, 128, 84], 0.35 * (1 - dep));          // a blade catching the light
      else if (blade < 0.3) col = mixRGB(col, [8, 12, 12], 0.4);
      const path = Math.max(0, 1 - Math.abs(y - 290) / 26) * (0.7 + 0.3 * flbNoise(x * 0.03, 1, 2408));
      col = mixRGB(col, [54, 60, 56], 0.45 * path);
      if (fine < 0.01) col = mixRGB(col, [150, 170, 200], 0.4);          // a raindrop on a blade
      if (y - cr < 1.5) col = [110, 130, 110];
      pf2Px(c, x, y, col, 6);
    }
    // stones in the grass, wet on top
    for (let i = 0; i < 18; i++) {
      const sx = Math.round(hash2(i, 1, 2409) * AW), sy = Math.round(G + 14 + hash2(i, 2, 2409) * (AH - G - 14)), r = 3 + Math.round(hash2(i, 3, 2409) * (sy > 300 ? 9 : 5));
      if (sy > 266 && sy < 308 && sx > 160 && sx < 600) continue;          // not where they stand
      for (let yy = -r; yy <= 0; yy++) for (let xx = -r * 1.4; xx <= r * 1.4; xx++) if ((xx / 1.4) ** 2 + yy * yy < r * r) pf2Px(c, sx + xx, sy + yy, yy < -r * 0.6 ? [120, 128, 150] : xx > r * 0.6 ? [30, 32, 40] : [64, 66, 80], 4);
    }
    // long grass tufts along the crest and the front, combed right by the wind
    for (let i = 0; i < 90; i++) {
      const fx = Math.round(hash2(i, 1, 2410) * (AW + 40) - 20), front = i < 50, fy = Math.round(front ? AH - 2 - hash2(i, 2, 2410) * 26 : srCrest(fx) + 2 + hash2(i, 2, 2410) * 6);
      for (let f = 0; f < 5; f++) {
        const L = (front ? 12 : 6) + 8 * hash2(i, f, 2411);
        for (let s = 0; s < L; s++) { const k = s / L, x = fx + f * 2 - 4 + s * 0.4 + k * k * L * 0.9, y = fy - s * 0.8 + k * k * 3; pf2Px(c, x, y, k > 0.75 ? [120, 150, 100] : front ? [24, 40, 28] : [70, 96, 66], 3); }
      }
    }
    S.bg = c.done(); S.front = pf2Empty(c);
  },
};
FIELD_ANIM.stormridge = {
  back(q, t) {
    // clouds rolling along, and bolts far off over the ridges now and then
    faSlide(q, faBand('srCloud', 900, 24, '#1a1c2c', 0.5, 61), 10, 9, t, 0.6);
    faSlide(q, faBand('srCloud2', 1000, 20, '#2a2e44', 0.35, 63), 50, 14, t, 0.5);
    const n = Math.floor(t / 1.9), ph = t - n * 1.9;
    if (ph < 0.22 && hash2(n, 1, 2420) < 0.8) {
      const x = 60 + hash2(n, 2, 2420) * 520, y1 = 150 + hash2(n, 3, 2420) * 30, f = tlFlick(ph, 0.22);
      tlGlow(q, x, 70, 50, '#4a5a98', f * 0.8);
      tlStroke(q, tlPath(x + (hash2(n, 4, 2420) - 0.5) * 40, 40, x, y1, n * 7, 0.25, 4), 1, 1, ['#141c44', '#3a5ab0', '#6a88c8', '#a8c0ee', '#d8e4ff'], f * 0.7);
    }
  },
  front(q, t) {
    const F = typeof ThunderFx !== 'undefined' ? ThunderFx : null, fl = F && Math.abs(t - F.flT) < 0.1 ? F.fl : 0, st = F && Math.abs(t - F.flT) < 0.1 ? F.stand : 0;
    // grass along the front, bent right by the wind, standing up as the storm gathers
    for (let i = 0; i < 60; i++) {
      const fx = hash2(i, 1, 2430) * (AW + 40) - 20, fy = AH + 2 - hash2(i, 2, 2430) * 8, L = 14 + 10 * hash2(i, 3, 2430), bend = (1 - st) * (0.9 + 0.25 * Math.sin(t * 4 + i)) + st * 0.08 * Math.sin(t * 9 + i);
      for (let s = 0; s < L; s++) { const k = s / L, x = fx + bend * k * k * L * 0.9, y = fy - s * (1 - bend * 0.35 * k); q.fillStyle = k > 0.7 ? (fl > 0.3 ? '#c8e0c0' : '#4a6a48') : '#142218'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    }
    // rain, blown across from the left; white with every strike
    q.globalAlpha = 0.32 + 0.5 * fl; q.fillStyle = fl > 0.3 ? '#e8f0ff' : '#8a9ac0';
    for (let i = 0; i < 170; i++) {
      const sp = 520 + 200 * hash2(i, 1, 2431), y = ((hash2(i, 2, 2431) * (AH + 60) + t * sp) % (AH + 60)) - 30, x = ((hash2(i, 3, 2431) * (AW + 200) + (y + 30) * TL_WIND / 10) % (AW + 200)) - 100;
      for (let s = 0; s < 7; s++) q.fillRect(Math.round(x - s * TL_WIND / 10), Math.round(y - s), 1, 1);
    }
    q.globalAlpha = 1;
  },
  glow(g, t) {
    faBlob(g, SR.wound[0], SR.wound[1], 80, [255, 90, 100], 0.1 + 0.03 * Math.sin(t * 0.9));
  },
};
