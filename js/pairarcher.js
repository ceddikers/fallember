'use strict';
// SUNFALL (v0.70.0), the hero and the archer: their pair move, learned in their third bond talk (js/bonds.js). It plays
// as a scene on the Cloud Sea (js/pairfields2.js), through js/pairscene.js, with effects of its own here. The user
// picked it from plan 26's round-two ideas: "Above the clouds at dawn, on a floating ledge of rock. She shoots one arrow
// straight up. He leaps after it and cuts it at the top: it catches his fire and bursts into a hundred burning arrows.
// The camera looks straight down from above the arrows, the enemies tiny below, as the rain falls. He drops through the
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
  split: 11.45, td0: 11.95, td1: 13.45, rain: [13.6, 13.8, 14.0, 14.2, 14.4, 14.6, 14.8, 15.0], bat: [13.7, 14.3, 14.9],
  land: 15.45, hop: 15.85, beside: 16.25, light: 16.75, last: 17.7, bird: 18.3, boom: 18.36, finish: 20.2,
};
const SU_GOLD = ['#5a2a10', '#c8601a', '#ffb040', '#ffe090', '#fffbe8'];
const SU_GREEN = ['#122010', '#25421a', '#46a42c', '#a8e070', '#f4ffd8'];
const SU_SPARK = [SU_GOLD[4], SU_GOLD[3], SU_GOLD[2]];
const SU_FIRE = typeof EMB !== 'undefined' ? [EMB[5], EMB[4], EMB[3]] : ['#fff4c0', '#ffc860', '#ff7a2a'];
const SU_BAT = [
  [[-0.12, 'gatherA', 0.06], [0, 'cutA', 0.04, 'in'], [0.14, 'followA', 0.1, 'out'], [0.34, 'ulHang', 0.14]],
  [[-0.14, 'gatherC', 0.05], [-0.06, 'coilC', 0.04], [0, 'cutC', 0.04, 'in'], [0.14, 'followC', 0.1, 'out'], [0.34, 'ulHang', 0.14]],
  [[-0.12, 'qsG', 0.06], [0, 'qsCut', 0.04, 'in'], [0.16, 'qsF', 0.1, 'out'], [0.42, 'ulLow', 0.08], [SU.land - 14.9, 'settle', 0.1, 'out']],
];

MOVES.sunfall = (function () {
  const B = [];
  // her two shots: each held and let go (the hold is hers: its key comes up over her), the arrow landing on its own
  SU.shot.forEach((at, k) => {
    B.push({ at, input: 'hold', beat: true, wt: 0, wind: k ? -0.6 : -0.7, sfx: 'draw', pairRune: k, pairHold: true, sfShot: k, keys: [] });
    B.push({ at: at + SU.pin, input: 'auto', partner: true, from: B.length - 1, hop: k, wt: 3, str: 0.7, sfPin: k, keys: [] });
  });
  // his three cuts through them
  SU.cut.forEach((at, k) => B.push({ at, input: 'press', hop: k, wt: 5, str: 0.75, mag: 0.2, wind: -0.14, sfx: 'windA', sfCut: k, keys: CF_CUT[k].slice(k ? 0 : 0) }));
  // the arrow straight up, and his cut at the top of his leap that splits it into a hundred
  const up = B.length;
  B.push({ at: SU.up, input: 'hold', beat: true, wt: 0, wind: -0.75, sfx: 'draw', pairRune: 2, pairHold: true, sfUp: true, keys: [] });
  const split = B.length;
  B.push({ at: SU.split, input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'windB', sfSplit: true,
    keys: [[SU.launch - 0.4 - SU.split, 'dash', 0.08], [SU.leap - 0.06 - SU.split, 'ulLow', 0.06], [SU.leap - SU.split, 'ulUp', 0.1, 'out'], [-0.3, 'ulHang', 0.12],
      [-0.1, 'gatherB', 0.06], [0, 'cutB', 0.04, 'in'], [0.14, 'followB', 0.12, 'out'], [0.45, 'ulHang', 0.2]] });
  // the rain, on her stats and as good as the arrow it came from (as good as his split, too: the worse of them), and
  // his three cuts as he falls through it, each knocking a burning arrow into one of them
  const ev = [...SU.rain.map((at, i) => ({ at, r: i })), ...SU.bat.map((at, i) => ({ at, b: i }))].sort((p, q) => p.at - q.at);
  for (const e of ev) {
    if (e.r != null) B.push({ at: e.at, input: 'auto', partner: true, from: up, hop: e.r, wt: 1.5, str: 0.3, el: 'fire', sfRain: e.r, keys: [] });
    else B.push({ at: e.at, input: 'press', hop: e.b, wt: 4, str: 0.6, mag: 0.2, wind: -0.12, sfx: 'windA', sfBat: e.b, keys: SU_BAT[e.b] });
  }
  // the firebird: his blade laid along her arrow (his press), her last release; it goes through all of them, and his
  // fire goes off on each as it passes
  const light = B.length;
  B.push({ at: SU.light, input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'ignite', sfLight: true,
    keys: [[SU.hop - SU.light, 'hop', 0.08], [SU.beside - SU.light, 'settle', 0.08, 'in'], [-0.3, 'ready', 0.15], [-0.1, 'gatherC', 0.06], [0, 'ready', 0.05, 'in']] });
  const last = B.length;
  B.push({ at: SU.last, input: 'hold', beat: true, wt: 0, wind: -0.85, sfx: 'draw', pairRune: 3, pairHold: true, sfLast: true, keys: [] });
  B.push({ at: SU.bird, input: 'auto', partner: true, from: last, hop: 0, all: true, wt: 18, str: 3.0, el: 'fire', sfBird: true, keys: [] });
  B.push({ at: SU.boom, input: 'auto', from: light, hop: 0, all: true, wt: 8, str: 1.6, mag: 0.6, el: 'fire', sfBoom: true, keys: [[0, 'ulCall', 0.08, 'out'], [0.9, 'settle', 0.2]] });
  return {
    name: 'Sunfall', who: 'hero', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: true, charged: true, el: 'fire', hops: true,
    hint: "With the archer. Hold and let go for her shots; your cuts; her shot up, your cut at the top; your cuts as you fall; light her last arrow, and her release.",
    note: "Once a fight. Takes the archer's turn too. Both must be in the front three.",
    qte: { groups: [[0], [1], [2, 3, 4], [5], [6], [7], [8], [9], [10], [11]] },
    lead: [[0.14, 'ulCall', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [SU.pose, 'ulCall', 0.16, 'out'], [SU.pose + 0.9, 'ready', 0.3]],
    blows: B,
    tail: [[0.75, 'settle', 0.2], [1.05, 'idle', 0.12]], end: 0.9,
    pair: { who: 'archer', area: 'cloudsea', portAt: 1.05, bannerOut: 1.0, finish: SU.finish,
      place: { actor: [252, 292], partner: [188, 282] },
      lines: [[2.5, 'archer', 'One arrow. You light it.', 1.0], [3.4, 'hero', 'Just one?', 0.6], [SU.split + 0.3, 'archer', 'Now it\'s a hundred.', 0.9]],
      title: [SU.pose + 0.05, [['SUN', 'archer'], ['FALL', 'hero']], 1.0],
      slow: [[SU.split - 0.04, 0.5, 0.35], [SU.last - 0.03, 0.4, 0.4], [SU.bird - 0.03, 0.12, 0.45]],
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
        [SU.td1, 'foes', 1.3, 0, 0.04],                     // back at the side for the rain
        [SU.bat[1] - 0.1, 'actorUp', 1.8, 0.3, 0.04],
        [SU.land - 0.1, 'foes', 1.4, 0.2],
        [SU.beside - 0.1, 'pair', 2.3, 0.3, 0.03],
        [SU.last - 0.5, 'partner', 2.8, 0.2, 0.06],          // the blade along her arrow
        [SU.last + 0.05, 'wide', 1.15, 0.1, 0.02],          // the firebird across everything
        [SU.bird + 0.9, 'wide', 1.12, 0.5],
      ],
      frames: [
        [SU.shot[0], 'speed', 0.25, { at: 'partner', col: '#ffe090', a: 0.35 }],
        [SU.shot[1], 'speed', 0.25, { at: 'partner', col: '#ffe090', a: 0.35 }],
        [SU.cut[2], 'speed', 0.3, { at: 'foes', col: '#ffd890', a: 0.4 }],
        [SU.leap, 'speed', 0.4, { at: 'actor', col: '#fff0d0', a: 0.4 }],
        [SU.split, 'impact', 0.03, { at: 'actor' }], [SU.split + 0.03, 'speed', 0.5, { at: 'actor', col: '#ffe090' }],
        [SU.land, 'speed', 0.3, { at: 'foes', col: '#ffd890', a: 0.4 }],
        [SU.last, 'speed', 0.5, { at: 'partner', col: '#ffe090', a: 0.5 }],
        [SU.bird, 'impact', 0.035, { at: 'foes' }], [SU.bird + 0.035, 'speed', 0.6, { at: 'foes', col: '#fff0d0' }],
      ],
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
        hv.push([SU.leap, LX, LY, 'cut', 0, false], [SU.top, mx - 70, my, 'out', 168, false], [SU.split + 0.2, mx - 64, my, 'lin', 176, false], [SU.td0, mx - 60, my, 'lin', 200, false]);
        // down through the rain past each of them, and the landing among them
        const f = [0, 1, 2].map(k => A.foe(k));
        hv.push([SU.td1 + 0.04, f[0][0] - 46, my, 'cut', 150, false], [SU.bat[0], f[0][0] - 30, my, 'lin', 112, false], [SU.bat[1], f[1][0] - 30, my, 'lin', 70, false], [SU.bat[2], f[2][0] - 30, my, 'lin', 28, false], [SU.land, mx + 4, my + 2, 'in', 0, false]);
        // the hop back to her side, turned to face them
        const BX = M[0] + 26, BY = M[1] + 7;
        hv.push([SU.hop, mx + 4, my + 2, 'cut', 0, true], [SU.hop + 0.2, (mx + BX) / 2, (my + BY) / 2, 'out', 46, true], [SU.beside, BX, BY, 'in', 0, false]);
        hv.push([SU.bird + 0.9, BX, BY, 'cut', 0, false], [SU.bird + 1.25, (BX + H[0]) / 2, (BY + H[1]) / 2, 'out', 20, false], [SU.bird + 1.5, H[0], H[1], 'in', 0, false]);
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
        [SU.bird + 0.7, 'settle', 0.2], [SU.bird + 1.4, 'idle', 0.26],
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
  act(V, a, t, due) {
    const T0 = a.t0, p = a.partner, hv = V.of(a.actor), av = V.of(p), S = this.scene();
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi), blow = f => a.blows.find(b => b.def[f] != null && b.def[f] !== false);
    const es = this.foes(V, S), A = S ? PairScene.api(S) : null, mid = A ? A.mid() : [a.target.x, a.target.y];
    a.suStuck = a.suStuck || new Map();
    // ---- the pose: her bow up over her head, a gold glint at its tip; his sword up, an ember flare
    if (due('su-pose', T0 + SU.pose)) {
      const T = T0 + SU.pose, b = V.bladeAt(hv), h = V.bladeAt(av);
      Sfx.play('rvGlint', T - t); Sfx.play('ignite', T - t + 0.06);
      Fx.kind('flare', { x: h.x, y: h.y, r: 16, ang: 45, life: 0.26, t0: T + 0.08 });
      Fx.kind('flare', { x: b.x, y: b.y - 12, r: 16, ang: 90, life: 0.24, t0: T + 0.05 });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.06, r0: 8, r1: 80, life: 0.6, tones: SU_SPARK });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.14, r0: 6, r1: 60, life: 0.5, tones: [SU_GREEN[4], SU_GREEN[3], SU_GREEN[2]] });
      Fx.sparks({ x: h.x, y: h.y, dx: 0, dy: -1, n: 14, speed: 110, t0: T + 0.05, tones: SU_SPARK });
      HeroFx.flashes.push({ t0: T + 0.04, life: 0.05, col: '#fff4d0', a: 0.14 });
    }
    // ---- her draws: light gathering on the arrowhead while she holds, quicker as the moment nears
    a.blows.forEach(b => {
      const d = b.def; if (!d.pairHold || !live(b)) return;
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
      const pts = pfSwingPath(V, a, b.L - 0.05, b.L, b.L + 0.14, 20, d.sfCut === 2 || d.sfBat === 1 ? 1.5 : 1.35), until = Math.min(T + 1.6, a.t0 + SU.bird);
      (a.suSw = a.suSw || {})[b.i] = Fx.kind('pfSwing', { pts, sw: 0.12, wide: d.sfCut === 2 || d.sfBat === 1 ? 1.3 : 1, until, t0: T, life: until - T + 0.1, seed: 940 + b.i });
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
      Fx.kind('suBloom', { x, y, t0: T + 0.01, life: SU.td0 - SU.split + 0.1, seed: 5 });
      Fx.kind('flare', { x, y, r: 40, ang: 30, life: 0.3, t0: T });
      Fx.ring({ x, y, t0: T, r0: 4, r1: 90, ry: 1, life: 0.45, tones: SU_SPARK });
      Fx.ring({ x, y, t0: T + 0.06, r0: 4, r1: 60, ry: 1, life: 0.4, tones: SU_FIRE });
      Fx.sparks({ x, y, dx: 0, dy: -1, n: 30, speed: 220, t0: T, tones: SU_FIRE });
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#fff4d0', a: 0.22 });
      V.shake = { t0: T, amp: 3 };
      V.lights.push({ x, y, r: 160, col: [255, 190, 110], a: 0.6, t0: T, life: 0.6 });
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
    // ---- the firebird: from her bow, across everything, through all of them
    if (live(last) && due('su-bird', last.L)) {
      const T = last.L, h = V.bladeAt(av), g = last.grade, k = g === 'clean' ? 1 : g === 'good' ? 0.85 : 0.6, bird = a.blows.find(q => q.def.sfBird);
      Sfx.play('ultBoom', T - t); Sfx.play('ignite', T - t); Sfx.play('windC', T - t + 0.05);
      Fx.kind('suBird', { x0: h.x + 10, y0: h.y, x1: (bird ? mid[0] : mid[0]), y1: mid[1] - 36, hitT: (bird ? bird.L : T0 + SU.bird) - T, t0: T, life: (bird ? bird.L : T0 + SU.bird) - T + 0.55, k, seed: 3 });
      Fx.ring({ x: p.x, y: p.y, t0: T, r0: 6, r1: 90, ry: 0.3, life: 0.5, tones: SU_FIRE });
      Fx.sparks({ x: h.x, y: h.y, dx: 1, dy: -0.2, n: 30, speed: 220, t0: T, tones: SU_FIRE });
      V.lights.push({ x: h.x + 40, y: h.y, r: 90, col: [255, 150, 80], a: 0.3, t0: T, life: 0.4 });
    }
    const bird = blow('sfBird'), boom = blow('sfBoom');
    if (bird && live(bird) && due('su-hit', bird.L - 0.02)) {
      const T = bird.L - 0.02, k = 0.45 + 0.55 * HeroFx.heat(a), cx = mid[0], fy = mid[1];
      Sfx.play('ultBoom', T - t + 0.02); Sfx.play('ignite', T - t);
      Fx.kind('fsBlast', { x: cx, y: fy, R: 124, t0: T + 0.02, life: 1.4, seed: 11 });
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
      V.lights.push({ x: cx, y: fy - 40, r: 220, col: [255, 170, 80], a: 0.6 * k, t0: T, life: 1.0 });
    }
    if (boom && live(boom) && due('su-boom', boom.L - 0.02)) {
      const T = boom.L - 0.02;
      Sfx.play('flare', T - t);
      es.forEach((u, i) => { const c = this.hitOf(V, u); Fx.kind('flameArc', { x: u.x, y: c.y + 4, r: 22, a0: 200, a1: -20, dir: 1, w: 7, h: 22, life: 0.6, sweep: 0.12, t0: T + 0.1 + i * 0.06, seed: 70 + i }); Fx.kind('flare', { x: c.x, y: c.y, r: 24, ang: 45, life: 0.24, t0: T + 0.1 + i * 0.06 }); });
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, c = this.hitOf(V, u);
    a.suStuck = a.suStuck || new Map();
    if (d.pairRune != null) {
      // a release of hers: a rune over her in her green (a hold, so it says how the release went)
      const av = V.of(a.partner), at = { x: av.x + 2, y: av.y + (av.lift || 0) - 50 };
      // (a hold has no key to show: a gold burst over her, bigger the cleaner the release)
      if (hit) { Fx.ring({ x: at.x, y: at.y, t0: T, r0: 2, r1: g === 'clean' ? 18 : 12, ry: 1, life: 0.25, tones: SU_SPARK }); Fx.sparks({ x: at.x, y: at.y, dx: 0, dy: -1, n: g === 'clean' ? 10 : 5, speed: 90, t0: T, tones: SU_SPARK }); }
      else Fx.sparks({ x: at.x, y: at.y, dx: 0, dy: 1, n: 4, speed: 40, t0: T, tones: ASH.slice(2) });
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
    // him, falling head first among them: dark coat, white hair, his scarf flicking, the blade below him burning
    const hx = Math.round(cx - 10), hy = Math.round(cy - 22 + 6 * u);
    for (let j = 0; j < 16; j++) { g.fillStyle = j < 3 ? '#fff4c0' : j < 8 ? '#ffb040' : '#e0481c'; g.fillRect(hx + 4 + Math.round(Math.sin(s * 40 + j) * 0.6), hy - 4 - j, j < 6 ? 2 : 1, 1); }
    g.fillStyle = '#a8a4b8'; g.fillRect(hx + 4, hy - 4, 1, 10);
    g.fillStyle = '#1c1420'; g.fillRect(hx - 2, hy - 3, 5, 7);
    g.fillStyle = '#7a1e22'; g.fillRect(hx - 4 + (f % 2), hy - 4, 2, 4);
    g.fillStyle = '#e8e4f0'; g.fillRect(hx - 1, hy + 4, 3, 3); g.fillStyle = '#ffffff'; g.fillRect(hx, hy + 4, 1, 1);
    const U = UI.g; U.save(); U.imageSmoothingEnabled = false; U.drawImage(C.c, 0, 0, W, H, 0, 0, AW, AH); U.restore();
    PairScene.speed((s * 2) % 1, AW / 2, AH / 2, '#ffffff', 0.3);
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
  // the hundred, bursting out from his cut: burning streaks flung out all round, slowing, turning to point down
  suBloom(q, e, u, dt, t) {
    for (let i = 0; i < 100; i++) {
      const an = hash2(i, 1, e.seed) * TAU, sp = 60 + hash2(i, 2, e.seed) * 140, k = 1 - Math.exp(-dt * 4), r = sp * k / 4 * 4;
      const x = e.x + Math.cos(an) * r, y = e.y + Math.sin(an) * r * 0.8 + dt * dt * 40, dir = Math.atan2(Math.sin(an) * 0.8 * (1 - k) + k * 1.2, Math.cos(an) * (1 - k));
      const c = Math.cos(dir), s = Math.sin(dir);
      for (let j = 0; j < 7; j++) { q.fillStyle = j < 2 ? SU_FIRE[0] : j < 4 ? SU_FIRE[1] : SU_FIRE[2]; q.fillRect(Math.round(x - c * j), Math.round(y - s * j), 1, 1); }
    }
    if (dt < 0.1) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(e.x) - 3, Math.round(e.y) - 3, 7, 7); }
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
  suBird(q, e, u, dt, t) {
    const hk = clamp(dt / e.hitT, 0, 1);
    if (dt > e.hitT + 0.1) return;
    const x = lerp(e.x0, e.x1 + 30, hk), y = lerp(e.y0, e.y1, hk) - Math.sin(hk * Math.PI) * 20, S = (0.8 + 0.7 * Math.min(1, dt / 0.25)) * (0.8 + 0.2 * e.k);
    const K = 12;
    // its shape, in its own pixels: body, head, beak, three tail streamers, and two wings raised in a V, each a curved
    // band from the shoulder up and back to its tip, the near one bigger, the far one a beat behind; notches cut into
    // their back edges for feathers. Gives how hot each point is (0: outside)
    const wings = [[1, 0, -1], [0.8, 0.7, 1]].map(([sz, lag, sw]) => {
      const a = 0.45 + 0.6 * (0.5 + 0.5 * Math.sin(dt * 12 - lag)), pts = [];
      // the near wing sweeps up and back, the far one up and forward: a V over its back
      for (let i = 0; i <= K; i++) { const s2 = i / K; pts.push([(sw < 0 ? 0 : 8) + (sw < 0 ? -(22 * s2 + 30 * s2 * s2) : 26 * s2 - 22 * s2 * s2) * sz, -(110 * s2 - 12 * s2 * s2) * a * sz - 3, (13 * (1 - s2) + 3) * sz]); }
      return pts;
    });
    const shape = (lx, ly) => {
      const body = Math.hypot((lx + 4) / 24, ly / 8);
      if (body < 1) return 1.0 - body * 0.15;
      if (Math.hypot((lx - 24) / 8, (ly + 6) / 6.5) < 1) return 1.0;
      if (lx > 30 && lx < 40 && Math.abs(ly + 6 - (lx - 30) * 0.2) < 2 - (lx - 30) * 0.18) return 0.9;
      if (lx < -20 && lx > -120) { const m = (-20 - lx) / 100; for (let k = -1; k <= 1; k++) { const cy = k * 11 * m + Math.sin(lx * 0.08 + dt * 11 + k * 2) * 5 * m + m * 6; if (Math.abs(ly - cy) < 3.2 * (1 - m) + 0.8) return 0.8 - m * 0.35; } }
      let best = 0;
      for (const W of wings) for (let i = 0; i < K; i++) {
        const [ax, ay, aw] = W[i], [bx, by] = W[i + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, m = clamp(((lx - ax) * dx + (ly - ay) * dy) / L2, 0, 1);
        const ox = lx - ax - dx * m, oy = ly - ay - dy * m, d = Math.hypot(ox, oy), s2 = (i + m) / K;
        const back = ox * -dy + oy * dx < 0, notch = back && Math.sin(s2 * 26) > 0.2 ? 0.5 : 1;
        if (d < aw * notch) best = Math.max(best, 0.88 - s2 * 0.42);
      }
      return best;
    };
    const L = Math.round(x - 128 * S), T = Math.round(y - 124 * S), W = Math.round(176 * S), H = Math.round(150 * S);
    const G = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) G[j * W + i] = shape((L + i - x) / S, (T + j - y) / S);
    // the fire licking up off it (behind it), then the bird itself over that: hot at its heart, gold to red out along its
    // wings and tail, a dark red edge round it so it reads against the bright sky
    skBlaze(q, L, T - 20, W, H + 20, (px, py) => { const i = px - L, j = py - T; return i >= 0 && j >= 0 && i < W && j < H ? G[j * W + i] * 0.6 : 0; }, { len: 16, seed: e.seed, t, wind: -0.7, wisp: 0.85 });
    const f = Math.floor(dt * 15);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const h = G[j * W + i]; if (h <= 0) continue;
      const edge = !(i > 0 && G[j * W + i - 1] > 0 && i < W - 1 && G[j * W + i + 1] > 0 && j > 0 && G[(j - 1) * W + i] > 0 && j < H - 1 && G[(j + 1) * W + i] > 0);
      const fl = hash2(i >> 1, (j >> 1) + f, e.seed) * 0.08;
      q.fillStyle = edge ? '#6a1010' : h + fl > 0.92 ? '#fff4cc' : h + fl > 0.78 ? '#ffc050' : h + fl > 0.64 ? '#ff8a2e' : h + fl > 0.52 ? '#e0481c' : '#a82418';
      q.fillRect(L + i, T + j, 1, 1);
    }
    q.fillStyle = '#ffffff'; q.fillRect(Math.round(x + 25 * S), Math.round(y - 8 * S), 2, 1);          // its eye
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
