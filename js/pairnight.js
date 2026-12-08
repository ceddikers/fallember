'use strict';
// NIGHT HUNT (v0.72.0; remade v0.74.0), the archer and the healer: their pair move (plan 28). It plays as a scene in the
// Nightwood (painted here), through js/pairscene.js, with effects of its own here, every one drawn for this move.
// v0.74.0, the user: "it needs to be more than just shooting arrows ... the archer's bow getting charged up with light
// energy and shooting a giant beam of light". The dark stays (the user: "the idea of the darkness is pretty cool").
// The idea: the healer's lantern is the only light in the forest, and she gives all of it to the archer's bow.
// The WOW moment: the light poured into her bow grows it into a bow of light taller than the trees; she draws it on
// one knee and lets go a beam as wide as a door that burns a road through the dark and through every one of them.
//
//   the pose       the healer lifts her lantern; the archer steps back out of its light and is gone.
//   dark           everything goes black but the lantern's light, and the wound's red through the branches.
//   marks          the healer sweeps her light over them; out of the dark the archer's one arrow splits into a thread
//                  of green for each of them, and leaves a mark of light glowing on each.
//   the gift       the archer walks into the light and kneels in front of her, bow up. The healer holds out the
//                  lantern and its light pours into the bow in a twisting stream; the bow's limbs grow out of light,
//                  longer and longer, a ring of runes turning under her. The healer lifts the lantern and pours again,
//                  brighter, as the archer draws: the string comes back and an arrow of light grows along it. The
//                  whole forest's light pulls in toward its head. A breath where everything goes still.
//   the beam       she lets go. White, then black. A beam of light out of the bow, across the whole field, through
//                  every one of them, the dark burned off along it, the ground under it lit; it pours for a second and
//                  pushes her back on her knee, the healer bracing behind her. Every mark on them bursts.
//   the rain       the beam breaks into a field of light hanging over them. The healer rings her bell and each mote
//                  turns into an arrow pointing down; the archer shoots one arrow up into the middle of it, and it all
//                  falls on them. Blinded, all of them.
//   after          the light comes back to the forest slowly, the mist glowing; back to back, the lantern lit again.

const NH = {
  pose: 4.1, dark: 4.45,
  sweep: 4.7, mark: 5.2, split: 5.36, marks: 5.56,
  walk: 6.0, kneel: 6.5, pour: 6.6, grow: 6.9, surge: 7.75, draw: 7.9, full: 8.6, hush: 8.95,
  loose: 9.25, rays: [9.3, 9.5, 9.7, 9.9, 10.1, 10.3], thin: 10.3, break: 10.55,
  toll: 11.15, up: 11.45, burst: 11.62, rain0: 11.72, rainGap: 0.07, rainN: 8,
  pop: 12.42, after: 12.85, light: 13.0, home: 14.6, finish: 15.8,
};
NH.rain = Array.from({ length: NH.rainN }, (_, j) => +(NH.rain0 + j * NH.rainGap).toFixed(3));
const NH_GREEN = ['#0e2414', '#1f5a26', '#3fae3a', '#9ae878', '#f0ffe0'];          // hers
const NH_AMBER = ['#3a1a06', '#c06a10', '#f0a830', '#ffe9a8', '#ffffff'];          // the lantern's
const NH_KNEEL = [262, 288];          // where the archer kneels to take the light (the healer behind her)
const NH_BACK = [130, 286];           // where she shoots from in the dark

MOVES.nightHunt = (function () {
  const B = [];
  // the archer's whole track rides on the first blow (times from its moment)
  const track = [
    [4.85, 'nock', 0.1], [5.0, 'draw', 0.08], [5.12, 'full', 0.06], [NH.mark, 'loose', 0.03, 'in'], [NH.mark + 0.12, 'looseF', 0.1, 'out'], [5.75, 'ready', 0.2],
    [NH.kneel - 0.1, 'nhKnee', 0.25], [NH.draw, 'nhKnDraw', 0.5], [NH.full, 'nhKnFull', 0.3], [NH.loose, 'nhKnLoose', 0.03, 'in'], [NH.loose + 0.25, 'nhKnPush', 0.2],
    [NH.break, 'knLooseF', 0.25], [NH.toll - 0.25, 'ready', 0.2], [NH.up - 0.3, 'drawUp', 0.1], [NH.up - 0.14, 'fullUp', 0.1], [NH.up, 'looseUp', 0.03, 'in'], [NH.up + 0.14, 'looseUpF', 0.15, 'out'],
    [NH.after, 'nhB2B', 0.3], [NH.home - 0.1, 'ready', 0.2],
  ];
  B.push({ at: NH.mark, input: 'auto', beat: true, wt: 0, nhTrack: true, keys: track.map(k => [+(k[0] - NH.mark).toFixed(3), ...k.slice(1)]) });
  // marks: her one arrow, split, a thread into each of them
  B.push({ at: NH.marks, input: 'auto', hop: 0, all: true, wt: 3, str: 0.6, nhMark: true, keys: [] });
  // the beam: on all of them, again and again while it pours (the first the hardest)
  NH.rays.forEach((at, j) => B.push({ at, input: 'auto', hop: 0, all: true, wt: j ? 2 : 8, str: j ? 0.32 : 0.7, mag: j ? 0.28 : 0.6, el: 'light', nhRay: j, keys: [] }));
  // the rain: arrows of light, one after another, onto one of them each
  NH.rain.forEach((at, j) => B.push({ at, input: 'auto', partner: j % 2 === 1, hop: j, wt: 2, str: 0.3, mag: 0.25, el: 'light', nhRain: j, keys: [] }));
  // and all of it at once: blinded
  B.push({ at: NH.pop, input: 'auto', partner: true, hop: 0, all: true, wt: 10, mag: 1.1, str: 0.5, el: 'light', reap: 1, inflict: { id: 'blind', n: 1 }, nhPop: true, keys: [] });
  return {
    name: 'Night Hunt', who: 'archer', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, charged: true, hops: true,
    hint: "With the healer. Press the keys while you both charge up. Her light goes into your bow, and it fires a beam through all of them.",
    note: "Once a fight. Takes the healer's turn too. Both must be in the front three.",
    lead: [[0.14, 'ready', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [NH.pose - 0.1, 'nock', 0.12], [NH.pose + 0.45, 'ready', 0.2]],
    blows: B,
    tail: [[NH.finish - NH.pop - 0.6, 'idle', 0.3]], end: 0.9,
    pair: { who: 'healer', area: 'nightwood', beatLand: true, portAt: 1.05, bannerOut: 1.0, finish: NH.finish,
      place: { actor: [204, 284], partner: [240, 292] },
      lines: [[2.5, 'archer', 'Give me your light.', 0.8], [3.3, 'healer', 'All of it?', 0.7], [7.05, 'archer', 'All of it.', 0.75]],
      title: [NH.pose + 0.05, [['NIGHT', 'archer'], ['HUNT', 'healer']], 1.0],
      slow: [[NH.hush, 0.28, 0.45], [NH.loose - 0.02, 0.34, 0.35], [NH.up - 0.02, 0.2, 0.45], [NH.pop - 0.02, 0.22, 0.3]],
      cutins: [[NH.surge - 0.25, 'healer', 0.45, { y: 236, side: -1 }], [NH.full - 0.15, 'archer', 0.45, { y: 236, side: 1 }]],
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [NH.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
        [NH.pose + 0.35, 'partner', 1.8, 0.35, 0.02],          // her lantern as the dark comes down
        [NH.sweep - 0.1, 'wide', 1.2, 0.3, 0.02, { dx: 10 }],          // the light over them; the archer in the dark
        [NH.split - 0.04, 'foes', 1.45, 0.18, 0.03],          // the threads into them
        [NH.walk + 0.05, 'pair', 1.8, 0.45, 0.02, { dx: 20 }],          // into the light
        [NH.grow - 0.05, 'actor', 1.55, 0.4, 0.03, { dy: -18 }],          // the bow growing: all of it in the frame
        [NH.draw, 'actor', 2.1, 0.7, 0.05, { dx: -6, dy: -10 }],          // in on her as she draws
        [NH.hush, 'actor', 2.8, 0.12, 0.02, { dx: -4, dy: -4 }],          // the breath
        [NH.loose - 0.01, 'wide', 1.05, 0.05, 0.015, { dx: 40 }],          // the beam, all the way across
        [NH.rays[3], 'foes', 1.3, 0.45, 0.02],
        [NH.break + 0.05, 'wide', 1.0, 0.4, 0.01, { dx: 40, dy: -40 }],          // the light hanging over them
        [NH.toll - 0.15, 'partner', 2.0, 0.2, 0.03],          // her bell
        [NH.up - 0.3, 'actorUp', 1.8, 0.2, 0.03],          // the arrow up
        [NH.burst - 0.06, 'foes', 1.15, 0.25, 0.02, { dy: -50 }],          // it all coming down
        [NH.pop + 0.25, 'foes', 1.3, 0.3, 0.02],
        [NH.after + 0.4, 'pair', 2.4, 0.6, 0.03],
        [NH.home - 0.1, 'pair', 1.8, 0.5],
      ],
      frames: [
        [NH.split, 'speed', 0.25, { at: 'foes', col: '#e0ffd0', a: 0.3 }],
        [NH.loose, 'impact', 0.08, { at: 'foes' }], [NH.loose + 0.08, 'speed', 0.7, { at: 'foes', col: '#fff4d0', a: 0.5 }],
        [NH.burst, 'speed', 0.35, { at: 'foes', col: '#fff4d0', a: 0.4 }],
        [NH.pop, 'impact', 0.07, { at: 'foes' }], [NH.pop + 0.07, 'speed', 0.6, { at: 'foes', col: '#ffe0a0' }],
      ],
      path(A) {
        const H = A.home.actor, M = A.home.partner, K = NH_KNEEL, ar = [[0, H[0], H[1], 'cut', 0, false]];
        // she steps back out of the light, into the dark, and shoots from there
        ar.push([NH.dark - 0.05, H[0], H[1], 'cut', 0, false], [NH.dark + 0.5, NH_BACK[0], NH_BACK[1], 'out', 0, false]);
        // into the light, in front of the healer, and down on one knee
        ar.push([NH.walk, NH_BACK[0], NH_BACK[1], 'cut', 0, false], [NH.kneel, K[0], K[1], 'io', 0, false]);
        // the beam's kick: pushed back along the floor on her knee
        ar.push([NH.loose, K[0], K[1], 'cut', 0, false], [NH.loose + 0.35, K[0] - 16, K[1], 'out', 0, false]);
        // after: back to back with her, the lantern up between them; then home
        ar.push([NH.after, K[0] - 16, K[1], 'cut', 0, false], [NH.after + 0.3, 212, 290, 'out', 0, true]);
        ar.push([NH.home, 212, 290, 'cut', 0, true], [NH.home + 0.45, H[0], H[1], 'io', 0, false]);
        // the healer: a step back behind where the archer will kneel; braced against the beam with her; home
        const pr = [[0, M[0], M[1], 'cut', 0, false], [NH.walk + 0.1, M[0], M[1], 'cut', 0, false], [NH.kneel, 228, 294, 'io', 0, false],
          [NH.loose + 0.04, 228, 294, 'cut', 0, false], [NH.loose + 0.4, 218, 294, 'out', 0, false],
          [NH.after, 218, 294, 'cut', 0, false], [NH.after + 0.3, 230, 292, 'out', 0, false], [NH.home, 230, 292, 'cut', 0, false], [NH.home + 0.45, M[0], M[1], 'io', 0, false]];
        return { actor: ar, partner: pr };
      },
      // the healer's own track
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [NH.pose - 0.15, 'raiseUp', 0.12], [NH.pose, 'raise', 0.06, 'in'], [NH.pose + 0.5, 'raiseF', 0.2], [NH.dark + 0.25, 'ready', 0.25],
        [NH.sweep - 0.1, 'point', 0.12], [NH.marks + 0.1, 'pointF', 0.15],
        [NH.pour - 0.15, 'flareOut', 0.2], [NH.surge - 0.18, 'raiseUp', 0.1], [NH.surge, 'raise', 0.05, 'in'], [NH.surge + 0.3, 'flareOut', 0.2],
        [NH.loose + 0.02, 'braced', 0.05, 'in'], [NH.break, 'ready', 0.3],
        [NH.toll - 0.2, 'tollUp', 0.1], [NH.toll, 'toll', 0.04, 'in'], [NH.toll + 0.22, 'tollF', 0.12, 'out'],
        [NH.after + 0.2, 'raiseUp', 0.3], [NH.home - 0.1, 'ready', 0.2], [NH.finish - 0.5, 'idle', 0.3],
      ],
      fx: (V, a, t, due) => NightFx.act(V, a, t, due),
      land: (V, e) => NightFx.land(V, e),
    },
  };
})();
PAIR_MOVES['archer+healer'] = 'nightHunt';
// hers: on one knee with the bow straight up and no arrow (taking the light); drawing it; full and leaning back into
// it; the loose, flung back; held against the beam's push; back to back after, turned away
if (typeof ARCH_POSES !== 'undefined') {
  const P = ARCH_POSES;
  P.nhKnee = castPose(archAim(10, -22, -4, 0, { ff: 8, fb: -8, drop: 6, lean: 0, wk: 0, rEx: -6, rEy: -17, rHx: -3, rHy: -13, glow: 0.3 }));
  P.nhKnDraw = castPose(archAim(10, -21, 0, 0.55, { ff: 8, fb: -8, drop: 7, lean: -1, glow: 0.6 }));
  P.nhKnFull = castPose(archAim(11, -21, 0, 1, { ff: 9, fb: -9, drop: 7, lean: -3, tip: -5, glow: 1 }));
  P.nhKnLoose = castPose({ ff: 9, fb: -10, drop: 7, lean: -4, tip: -8, lEx: 7, lEy: -23, lHx: 12, lHy: -21, wa: 0, pull: 0, wk: 0, rEx: -9, rEy: -23, rHx: -13, rHy: -26, glow: 1 });
  P.nhKnPush = castPose(Object.assign({}, P.nhKnLoose, { lean: -2, tip: -5, rEx: -8, rEy: -21, rHx: -11, rHy: -23 }));
  P.nhB2B = castPose(Object.assign({}, P.ready, { lean: -1, drop: 1 }));
}

// ---------------------------------------------------------------- what it looks like
// the night: what the dark leaves lit this frame (filled by nhDark, read by everything drawn over it)
const NightFx = {
  k: 0, pools: [],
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
  // her bow as it is drawn this frame, on the stage: the grip, the nock, the arrowhead, which way it aims (u) and
  // which way its limbs run (n)
  bow(V, a) {
    const v = V.of(a.actor);
    if (!v || !v.p || typeof archRig !== 'function') return null;
    const G = archRig(v.p), B = G.bow, f = v.flip ? -1 : 1, W = p => ({ x: v.x + p.x * f, y: v.y + (v.lift || 0) + p.y });
    return { g: W(G.handL), nock: W(B.nockAt), head: W(B.head), u: { x: B.u.x * f, y: B.u.y }, n: { x: B.n.x * f, y: B.n.y }, pull: B.pull, v };
  },
  bowOf(V, a) { const v = V.of(a.actor); return v ? V.bladeAt(v) : { x: a.actor.x + 10, y: a.actor.y - 24 }; },
  lampOf(V, a) { const v = V.of(a.partner); return v ? V.bladeAt(v) : { x: a.partner.x + 12, y: a.partner.y - 30 }; },
  act(V, a, t, due) {
    const T0 = a.t0, S = this.scene(), A = S ? PairScene.api(S) : null, hv = V.of(a.partner);
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi), blow = f => a.blows.find(b => b.def[f] != null && b.def[f] !== false);
    const at = k => T0 + NH[k];
    // ---- the pose: the lantern lifted, a ring of its light out round her
    if (due('nh-pose', at('pose'))) {
      const T = at('pose');
      Sfx.play('rvGlint', T - t); Sfx.play('csLock', T - t + 0.1);
      Fx.kind('nhLampRing', { a, t0: T, life: 0.7, R: 70, seed: 3 });
      V.lights.push({ follow: hv, r: 90, col: [255, 200, 120], a: 0.3, t0: T, life: 0.8 });
    }
    // ---- dark: everything goes black but her light; her lamp's own glow over it all
    if (due('nh-dark', at('dark'))) {
      const T = at('dark');
      Sfx.play('gust', T - t); Sfx.play('gWind', T - t);
      a.nhDark = Fx.kind('nhDark', { over: true, a, T0, t0: T, life: NH.finish - NH.dark + 0.5, aims: [], flash: [], holds: [], seed: 5 });
      Fx.kind('nhLamp', { over: true, a, T0, t0: T, life: NH.finish - NH.dark + 0.5, seed: 6 });
      Fx.kind('nhMist', { over: true, t0: T, life: NH.finish - NH.dark, T0, seed: 8 });
    }
    const D = a.nhDark, es = this.foes(V, S);
    // ---- marks: her light swept over them, one after another
    if (D && due('nh-sweep', at('sweep'))) {
      const T = at('sweep'), n = Math.max(1, S ? S.foes.length : 1);
      for (let k = 0; k < n; k++) D.aims.push({ T: T + k * 0.16, u: this.foeOf(S, a, k) });
      D.aims.push({ T: at('marks') + 0.25, u: null });
      Sfx.play('windA', T - t);
    }
    // her arrow out of the dark, splitting into a thread for each of them
    if (due('nh-mark', at('mark') - 0.02)) {
      const T = at('mark') - 0.02, o = this.at(a.actor, T), x0 = o.x + 10, y0 = o.y - 22;
      Sfx.play('twang', T - t); Sfx.play('rvGlint', at('split') - t);
      Fx.kind('nhMuzzle', { over: true, x: x0, y: y0, t0: T, life: 0.25, dir: 1, seed: 30 });
      if (D) D.flash.push({ T, x: x0, y: y0 + 6, rx: 34, ry: 30, life: 0.3 });
      Fx.kind('nhSplit', { over: true, a, x0, y0, t0: T, sp: at('split') - T, hit: at('marks') - T, life: at('marks') - T + 0.2, seed: 31 });
    }
    // ---- the gift: the light poured out of the lantern into her bow; the bow of light; the runes under her
    if (due('nh-pour', at('pour'))) {
      const T = at('pour');
      Sfx.play('csLock', T - t); Sfx.play('gWind', T - t + 0.1); Sfx.play('rvGlint', at('grow') - t); Sfx.play('ignite', at('surge') - t);
      Fx.kind('nhPour', { over: true, a, T0, t0: T, life: NH.hush - NH.pour + 0.15, seed: 40 });
      Fx.kind('nhBigBow', { over: true, a, T0, t0: at('grow'), life: NH.break - NH.grow + 0.3, seed: 41 });
      Fx.kind('nhSigil', { a, T0, t0: at('grow') - 0.1, life: NH.loose - NH.grow + 0.6, seed: 42 });
      Fx.kind('nhPull', { over: true, a, T0, t0: at('draw'), life: NH.loose - NH.draw, seed: 43 });
      // the dark gives way round her as the bow fills
      if (D) D.holds.push(T2 => {
        if (T2 < at('grow') || T2 > at('loose') + 0.2) return null;
        const g = this.bow(V, a), k = smooth(clamp((T2 - at('grow')) / (NH.hush - NH.grow), 0, 1));
        return g ? { x: g.g.x, y: g.g.y, rx: 40 + 60 * k, ry: 40 + 50 * k, a: 0.7 + 0.3 * k, warm: 0.6 } : null;
      });
    }
    // the breath before: the sound drops away, one ring closing on the arrowhead
    if (due('nh-hush', at('hush'))) {
      const T = at('hush');
      Sfx.play('csLock', T - t); Sfx.play('lance', at('loose') - t - 0.06);
      Fx.kind('nhHush', { over: true, a, t0: T, life: NH.loose - NH.hush + 0.02, seed: 44 });
    }
    // ---- the beam
    if (due('nh-loose', at('loose') - 0.02)) {
      const T = at('loose') - 0.02;
      Sfx.play('ultBoom', T - t); Sfx.play('windC', T - t); Sfx.play('crack', T - t + 0.02); Sfx.play('gust', T - t + 0.1); Sfx.play('ultBoom', T0 + NH.rays[3] - t);
      a.nhRay = Fx.kind('nhRay', { over: true, a, T0, t0: T, life: NH.break - NH.loose + 0.25, seed: 50 });
      Fx.kind('nhRoad', { a, T0, t0: T, life: NH.after - NH.loose + 0.6, seed: 51 });
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#ffffff', a: 0.4 });
      V.lights.push({ x: AW / 2 + 60, y: 250, r: 420, col: [255, 244, 210], a: 0.4, t0: T, life: NH.break - NH.loose });
      V.shake = { t0: T, amp: 7 };
      // the dark burned off along it
      if (D) D.holds.push(T2 => {
        const R = a.nhRay; if (!R || !R.ax || T2 < T || T2 > at('break') + 0.6) return null;
        const k = T2 < at('thin') ? 1 : 1 - smooth(clamp((T2 - at('thin')) / 0.8, 0, 1));
        return { x: (R.ax + AW + 80) / 2, y: R.ay, rx: (AW + 80 - R.ax) / 2 + 40, ry: 34 + 26 * k, a: k, warm: 0.5 };
      });
    }
    a.blows.forEach(b => {
      const d = b.def; if (d.nhRay == null || d.nhRay === 0 || !live(b) || !due('nh-r' + b.i, b.L - 0.02)) return;
      V.shake = { t0: b.L, amp: 3 };
    });
    // ---- the rain: the light left hanging; her bell; the arrow up; all of it down
    if (due('nh-motes', at('break') - 0.05)) {
      const T = at('break') - 0.05, R = a.nhRay;
      a.nhField = Fx.kind('nhField', { over: true, a, T0, t0: T, life: NH.pop - NH.break + 0.2, y: R && R.ay ? R.ay : 250, x0: R && R.ax ? R.ax : 280, seed: 60 });
      if (D) D.holds.push(T2 => (T2 < T || T2 > at('pop') + 0.1 ? null : { x: 470, y: (R && R.ay ? R.ay : 250) - 40, rx: 220, ry: 60, a: 0.55, warm: 0.4 }));
    }
    if (due('nh-toll', at('toll'))) { const T = at('toll'); Sfx.play('bellHit', T - t, 3); Sfx.play('bellHit', T - t + 0.06, 5); Sfx.play('rvGlint', T - t + 0.1); Fx.kind('nhLampRing', { over: true, a, t0: T, life: 0.5, R: 80, seed: 61 }); }
    if (due('nh-up', at('up') - 0.02)) {
      const T = at('up') - 0.02, o = this.at(a.actor, T), F0 = a.nhField;
      Sfx.play('twang', T - t); Sfx.play('windB', T - t + 0.02); Sfx.play('crack', at('burst') - t); Sfx.play('gust', at('burst') - t + 0.05);
      Fx.kind('nhStreak', { over: true, x0: o.x + 4, y0: o.y - 34, x1: F0 ? F0.cx : 470, y1: F0 ? F0.cy : 170, t0: T, fly: at('burst') - T, life: at('burst') - T + 0.12, day: true, seed: 62 });
      Fx.kind('nhRing', { over: true, x: F0 ? F0.cx : 470, y: F0 ? F0.cy : 170, ry: 0.5, t0: at('burst'), life: 0.45, R: 90, col: NH_AMBER, seed: 63 });
      HeroFx.flashes.push({ t0: at('burst'), life: 0.05, col: '#fff4d0', a: 0.2 });
    }
    a.blows.forEach(b => {
      const d = b.def; if (d.nhRain == null || !live(b) || !due('nh-rn' + b.i, b.L - 0.12)) return;
      const T = b.L - 0.12, u = this.foeOf(S, a, d.nhRain), F0 = a.nhField;
      Sfx.play(d.nhRain % 2 ? 'windA' : 'windB', T - t);
      for (let m = 0; m < 3; m++) Fx.kind('nhDrop', { over: true, u, t0: T + m * 0.02, fly: 0.12, life: 0.14, ox: (m - 1) * 9 + (hash2(b.i, m, 64) - 0.5) * 6, y0: (F0 ? F0.cy : 170) + (hash2(b.i, m, 65) - 0.5) * 30, seed: 70 + b.i * 3 + m });
    });
    if (due('nh-pop', at('pop') - 0.02)) {
      const T = at('pop') - 0.02;
      Sfx.play('crack', T - t); Sfx.play('ultBoom', T - t + 0.02); Sfx.play('lance', T - t + 0.05);
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#fff2c8', a: 0.14 });
      V.shake = { t0: T, amp: 7 };
      for (const u of es) Fx.kind('nhStar', { over: true, u, t0: T + 0.02 + (u.id % 3) * 0.03, life: 0.6, seed: 80 + u.id });
      if (D) D.out = at('light');
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, c = this.hitOf(V, u), D = a.nhDark;
    if (!hit) return;
    // a thread in: a mark of light set on them (it glows until the beam bursts it)
    const all = [u, ...(e.splash || []).map(s => s.unit)].filter(Boolean);
    if (d.nhMark) {
      a.nhMarks = a.nhMarks || [];
      for (const w of all) { if (a.nhMarks.includes(w)) continue; a.nhMarks.push(w); const cw = this.hitOf(V, w); Fx.kind('nhMarkOn', { over: true, a, u: w, t0: T, life: NH.rays[0] - NH.marks + 0.5, seed: 90 + w.id }); if (D) D.flash.push({ T, x: cw.x, y: cw.y, rx: 30, ry: 30, life: 0.25 }); }
      return;
    }
    // the beam on them: a white burst, light streaming off them back along it; the first bursts their mark
    if (d.nhRay != null) { for (const w of all) Fx.kind('nhSear', { over: true, a, u: w, t0: T, life: 0.22, big: d.nhRay === 0, seed: 100 + b.i + w.id }); return; }
    if (d.nhRain != null) { Fx.kind('nhHit', { over: true, x: c.x + (hash2(b.i, 1, 3) - 0.5) * 14, y: c.y + (hash2(b.i, 2, 3) - 0.5) * 14, ang: 90, t0: T, life: 0.3, burn: true, seed: 110 + b.i }); if (D) D.flash.push({ T, x: c.x, y: c.y, rx: 34, ry: 34, life: 0.18 }); return; }
  },
};

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // ---- (v0.72.0) Night Hunt's own
  // the dark over everything: black, with what her light reaches cut out of it in soft steps (the lantern's pool and
  // the floor under it, the beam she swings onto one of them, the flash of each arrow, her held-out light), the wound's
  // red let through the branches; warm in what it lights. Slowly gone at the end.
  nhDark(q, e, u, dt, t) {
    const T = e.t0 + dt, V = View, a = e.a, hv = V.of(a.partner);
    let k = smooth(clamp(dt / 0.35, 0, 1));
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
    for (const h of e.holds || []) { const p = h(T); if (p && p.a > 0.01) pools.push(p); }          // (v0.74.0) the bow filling, the beam, what is left of it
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
  // ---- (v0.74.0) the remade Night Hunt's own
  // her one arrow out of the dark: it flies a little way, bursts into a small ring of green, and a thread of green
  // curves out of the burst into each of them, a white point at the head of each
  nhSplit(q, e, u, dt, t) {
    const S = NightFx.scene(), V = View, es = S ? S.foes.filter(w => !w.down) : [];
    if (!es.length) return;
    const cs = es.map(w => NightFx.hitOf(V, w)), mx = cs.reduce((s, c) => s + c.x, 0) / cs.length, my = cs.reduce((s, c) => s + c.y, 0) / cs.length;
    const sx = lerp(e.x0, mx, 0.42), sy = lerp(e.y0, my, 0.42) - 8;
    if (dt < e.sp) {
      const k = dt / e.sp, hx = lerp(e.x0, sx, k), hy = lerp(e.y0, sy, k), L = Math.hypot(sx - e.x0, sy - e.y0) || 1, ux = (sx - e.x0) / L, uy = (sy - e.y0) / L;
      for (let s = 0; s < Math.min(50, k * L); s++) { q.globalAlpha = 1 - s / 50; q.fillStyle = s < 3 ? '#ffffff' : s % 2 ? NH_GREEN[3] : NH_GREEN[2]; q.fillRect(Math.round(hx - ux * s), Math.round(hy - uy * s), 1, 1); }
      q.globalAlpha = 1; return;
    }
    const k = clamp((dt - e.sp) / (e.hit - e.sp), 0, 1), fade = dt > e.hit ? clamp(1 - (dt - e.hit) / (e.life - e.hit), 0, 1) : 1, b = dt - e.sp;
    // the burst where it splits
    if (b < 0.22) { const R = 3 + 16 * easeOut(b / 0.22); for (let i = 0; i < 30; i++) { const an = i / 30 * TAU; q.globalAlpha = 1 - b / 0.22; q.fillStyle = i % 3 ? NH_GREEN[3] : '#ffffff'; q.fillRect(Math.round(sx + Math.cos(an) * R), Math.round(sy + Math.sin(an) * R * 0.8), 1, 1); } }
    cs.forEach((c, i) => {
      const off = (i - (cs.length - 1) / 2) * 26, cx = (sx + c.x) / 2, cy = Math.min(sy, c.y) - 18 + off;
      const P = s => ({ x: (1 - s) * (1 - s) * sx + 2 * (1 - s) * s * cx + s * s * c.x, y: (1 - s) * (1 - s) * sy + 2 * (1 - s) * s * cy + s * s * c.y });
      const N = 40, end = Math.round(N * easeOut(k));
      for (let j = 0; j <= end; j++) {
        const p = P(j / N), near = end - j;
        q.globalAlpha = fade * (near < 6 ? 1 : 0.35 + 0.5 * (j / Math.max(1, end)));
        q.fillStyle = near < 2 ? '#ffffff' : near < 8 ? NH_GREEN[4] : j % 2 ? NH_GREEN[3] : NH_GREEN[2];
        q.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
      }
    });
    q.globalAlpha = 1;
  },
  // a mark of light left on one of them: a small green diamond turning over their middle, four ticks round it,
  // pulsing; the beam's first touch bursts it
  nhMarkOn(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v || (e.u.down && dt < 0.1)) return;
    const c = NightFx.hitOf(View, e.u), pop = NH.rays[0] - NH.marks, d = dt - pop;
    if (d >= 0) {
      if (d > 0.35) return;
      const k = d / 0.35, R = 4 + 26 * easeOut(k);
      for (let i = 0; i < 40; i++) { const an = i / 40 * TAU; q.globalAlpha = 1 - k; q.fillStyle = i % 2 ? NH_GREEN[4] : '#ffffff'; q.fillRect(Math.round(c.x + Math.cos(an) * R), Math.round(c.y + Math.sin(an) * R), 1, 1); }
      q.globalAlpha = 1; return;
    }
    const inn = easeOut(clamp(dt / 0.15, 0, 1)), p = 0.75 + 0.25 * Math.sin(t * 9 + e.seed), R = Math.round((4 + 2 * p) * inn), sp = t * 2.2 + e.seed;
    for (let s = -R; s <= R; s++) {
      const w = R - Math.abs(s);
      q.globalAlpha = 0.9; q.fillStyle = NH_GREEN[3];
      q.fillRect(Math.round(c.x + s), Math.round(c.y - w), 1, 1); q.fillRect(Math.round(c.x + s), Math.round(c.y + w), 1, 1);
    }
    q.fillStyle = '#ffffff'; q.fillRect(Math.round(c.x), Math.round(c.y), 1, 1);
    for (let j = 0; j < 4; j++) { const an = sp + j * TAU / 4, r = R + 4; q.globalAlpha = 0.8 * inn; q.fillStyle = NH_GREEN[4]; q.fillRect(Math.round(c.x + Math.cos(an) * r), Math.round(c.y + Math.sin(an) * r), 1, 1); q.fillRect(Math.round(c.x + Math.cos(an) * (r + 1)), Math.round(c.y + Math.sin(an) * (r + 1)), 1, 1); }
    q.globalAlpha = 1;
  },
  // the lantern's light poured into her bow: a stream from the lantern to the grip, two strands twisting round each
  // other, motes running along it; thicker and whiter once the healer lifts the lantern and pours again
  nhPour(q, e, u, dt, t) {
    const V = View, a = e.a, B = NightFx.bow(V, a), hv = V.of(a.partner); if (!B || !hv) return;
    const T = e.t0 + dt, lp = V.bladeAt(hv), g = B.g, surge = smooth(clamp((T - (e.T0 + NH.surge)) / 0.2, 0, 1));
    const k = smooth(clamp(dt / 0.3, 0, 1)) * (1 - smooth(clamp((T - (e.T0 + NH.hush)) / 0.12, 0, 1)));
    if (k <= 0) return;
    const cx = (lp.x + g.x) / 2, cy = Math.min(lp.y, g.y) - 16 - 6 * surge;
    const P = s => ({ x: (1 - s) * (1 - s) * lp.x + 2 * (1 - s) * s * cx + s * s * g.x, y: (1 - s) * (1 - s) * lp.y + 2 * (1 - s) * s * cy + s * s * g.y });
    // the soft body of it
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let w = 0; w < 2; w++) { q.globalAlpha = (0.08 + 0.06 * surge) * k; q.strokeStyle = w ? '#fff4d0' : '#f0a830'; q.lineWidth = (w ? 3 : 8) * (1 + surge * 0.6); q.beginPath(); for (let i = 0; i <= 24; i++) { const p = P(i / 24); i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y); } q.stroke(); }
    q.restore();
    // the two strands
    const amp = 3.5 + 2.5 * surge;
    for (let st = 0; st < 2; st++) for (let i = 0; i <= 60; i++) {
      const s = i / 60, p = P(s), p2 = P(Math.min(1, s + 0.02)), nx = -(p2.y - p.y), ny = p2.x - p.x, L = Math.hypot(nx, ny) || 1;
      const ph = s * TAU * 2.5 - t * 14 + st * Math.PI, o = Math.sin(ph) * amp * Math.sin(Math.PI * s), front = Math.cos(ph) > 0;
      q.globalAlpha = k * (front ? 1 : 0.45); q.fillStyle = front ? (st ? '#ffffff' : NH_AMBER[3]) : NH_AMBER[2];
      q.fillRect(Math.round(p.x + nx / L * o), Math.round(p.y + ny / L * o), 1, 1);
    }
    // motes running along it into the bow
    for (let i = 0; i < 14; i++) {
      const s = (t * (1.4 + surge) + hash2(i, 1, e.seed)) % 1, p = P(s), j = (hash2(i, 2, e.seed) - 0.5) * 6;
      q.globalAlpha = k * Math.sin(Math.PI * s); q.fillStyle = i % 3 ? '#fff4d0' : '#ffffff'; q.fillRect(Math.round(p.x), Math.round(p.y + j), 1, 1);
    }
    q.globalAlpha = 1;
  },
  // the bow of light: limbs of light growing out of her own bow, longer than she is tall, following her bow as she
  // draws; a string of white from its tips to her hand; an arrow of light growing along it as she pulls; after the
  // loose it flares and thins away
  nhBigBow(q, e, u, dt, t) {
    const V = View, a = e.a, B = NightFx.bow(V, a); if (!B) return;
    const T = e.t0 + dt, lo = e.T0 + NH.loose, g = easeOut(clamp(dt / 0.75, 0, 1));
    const gone = T > e.T0 + NH.break ? clamp((T - (e.T0 + NH.break)) / 0.3, 0, 1) : 0, fl = T >= lo ? Math.max(0, 1 - (T - lo) / 0.25) : 0;
    const A0 = (1 - gone) * (T >= lo ? 0.75 + 0.25 * fl : 1);
    if (A0 <= 0) return;
    const L = 12 + 50 * g, pull = T >= lo ? 0 : B.pull;
    const kOf = r => -(0.1 + 0.14 * pull) * L * Math.sin(Math.PI * r * 0.85) + 0.16 * (1 - pull * 0.6) * L * r * r * r;
    const at = s => { const r = Math.abs(s) / L, k = kOf(r); return { x: B.g.x + B.u.x * k + B.n.x * s, y: B.g.y + B.u.y * k + B.n.y * s }; };
    const limb = [];
    for (let s = -L; s <= L; s += 1) limb.push(at(s));
    // its glow
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let w = 0; w < 3; w++) { q.globalAlpha = (0.07 + 0.05 * fl) * A0; q.strokeStyle = w === 2 ? '#ffffff' : w ? '#ffe9a8' : '#9ae878'; q.lineWidth = [9, 5, 2.5][w]; q.beginPath(); limb.forEach((p, i) => (i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y))); q.stroke(); }
    q.restore();
    // the limbs: white at the core, gold, green at the very edge; brighter toward the grip
    limb.forEach((p, i) => {
      const r = Math.abs(i - L) / L;
      q.globalAlpha = A0; q.fillStyle = r < 0.15 ? '#ffffff' : '#fff4d0'; q.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
      q.fillStyle = r > 0.8 ? NH_GREEN[3] : NH_AMBER[3]; q.fillRect(Math.round(p.x - B.u.x), Math.round(p.y - B.u.y), 1, 1);
      if (r < 0.9 && i % 2) { q.globalAlpha = A0 * 0.5; q.fillStyle = NH_GREEN[3]; q.fillRect(Math.round(p.x + B.u.x), Math.round(p.y + B.u.y), 1, 1); }
    });
    // the tips: plumes of light trailing back off each, like feathers
    const tA = at(-L), tB = at(L);
    for (const [tp, sg] of [[tA, -1], [tB, 1]]) for (let f = 0; f < 5; f++) {
      const len = 6 + f * 3, an = Math.atan2(-B.u.y, -B.u.x) + sg * (0.5 + f * 0.18) + Math.sin(t * 6 + f) * 0.05;
      for (let s = 0; s < len; s++) { q.globalAlpha = A0 * (1 - s / len) * 0.8; q.fillStyle = s < 2 ? '#ffffff' : f % 2 ? NH_AMBER[3] : NH_GREEN[3]; q.fillRect(Math.round(tp.x + Math.cos(an) * s + B.n.x * sg * s * 0.4), Math.round(tp.y + Math.sin(an) * s + B.n.y * sg * s * 0.4), 1, 1); }
    }
    // light falling off the limbs
    for (let i = 0; i < 16; i++) {
      const s = (hash2(i, 1, e.seed) - 0.5) * 2 * L, p = at(s), f = (t * 0.8 + hash2(i, 2, e.seed)) % 1;
      q.globalAlpha = A0 * (1 - f); q.fillStyle = i % 2 ? '#ffe9a8' : NH_GREEN[3]; q.fillRect(Math.round(p.x - B.u.x * f * 8), Math.round(p.y + f * 14), 1, 1);
    }
    // the string, from each tip to her hand (to the grip once she has let go, shaking)
    const nk = T >= lo ? { x: B.g.x - B.u.x * (2 + 6 * fl * Math.sin((T - lo) * 90)), y: B.g.y - B.u.y * 2 } : B.nock;
    for (const tp of [tA, tB]) { const n = Math.ceil(Math.hypot(nk.x - tp.x, nk.y - tp.y)); for (let s = 0; s <= n; s++) { q.globalAlpha = A0 * 0.9; q.fillStyle = '#ffffff'; q.fillRect(Math.round(lerp(tp.x, nk.x, s / n)), Math.round(lerp(tp.y, nk.y, s / n)), 1, 1); } }
    // the arrow of light along it, growing as she pulls
    if (T < lo && pull > 0.15) {
      const La = 16 + 58 * Math.pow(pull, 1.4), w = pull > 0.8 ? 2 : 1;
      for (let s = 0; s < La; s++) {
        const x = nk.x + B.u.x * s, y = nk.y + B.u.y * s, head = s > La - 6;
        for (let m = -w + 1; m < w; m++) { q.globalAlpha = 1; q.fillStyle = head || m === 0 ? '#ffffff' : '#fff4d0'; q.fillRect(Math.round(x + B.n.x * m), Math.round(y + B.n.y * m), 1, 1); }
        if (s % 3 === 0) { q.globalAlpha = 0.6; q.fillStyle = NH_GREEN[3]; q.fillRect(Math.round(x + B.n.x * w), Math.round(y + B.n.y * w), 1, 1); q.fillRect(Math.round(x - B.n.x * w), Math.round(y - B.n.y * w), 1, 1); }
      }
      // its head: a star
      const hx = nk.x + B.u.x * La, hy = nk.y + B.u.y * La, r = Math.round(3 + 5 * pull + Math.sin(t * 20) * 1.2);
      q.globalAlpha = 1; q.fillStyle = '#ffffff';
      for (let j = -r; j <= r; j++) { q.fillRect(Math.round(hx + j), Math.round(hy), 1, 1); q.fillRect(Math.round(hx), Math.round(hy + j * 0.7), 1, 1); }
      q.save(); q.globalCompositeOperation = 'lighter';
      for (let s = 0; s < 4; s++) { q.globalAlpha = 0.04 + 0.03 * pull; q.fillStyle = s > 2 ? '#ffffff' : '#fff0c0'; q.beginPath(); q.arc(hx, hy, (6 + 9 * pull) * (1 - s * 0.22), 0, TAU); q.fill(); }
      q.restore();
    }
    q.globalAlpha = 1;
  },
  // the runes under her as the bow fills: two rings on the floor, turning opposite ways, gold and green, marks
  // between them lighting one by one; thrown out flat as a ring when she lets go
  nhSigil(q, e, u, dt, t) {
    const v = View.of(e.a.actor); if (!v) return;
    const T = e.t0 + dt, lo = e.T0 + NH.loose, g = easeOut(clamp(dt / 0.5, 0, 1)), x = v.x - 2, y = v.y + 1;
    if (T >= lo) {
      const k = clamp((T - lo) / 0.5, 0, 1), R = 34 + 120 * easeOut(k);
      for (let i = 0; i < 120; i++) { if (hash2(i, 1, e.seed) < k) continue; const an = i / 120 * TAU; q.fillStyle = i % 3 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(x + Math.cos(an) * R), Math.round(y + Math.sin(an) * R * 0.28), 1, 1); }
      return;
    }
    const lit = clamp((T - (e.T0 + NH.grow)) / (NH.hush - NH.grow), 0, 1);
    for (const [R, sp, C] of [[34 * g, 0.5, NH_AMBER], [25 * g, -0.8, NH_GREEN]]) for (let i = 0; i < 90; i++) {
      if (i % 2) continue;
      const an = i / 90 * TAU + t * sp; q.globalAlpha = 0.75; q.fillStyle = i % 6 ? C[3] : '#ffffff'; q.fillRect(Math.round(x + Math.cos(an) * R), Math.round(y + Math.sin(an) * R * 0.3), 1, 1);
    }
    for (let j = 0; j < 12; j++) {
      const an = j / 12 * TAU - t * 0.3, on = j / 12 < lit, r0 = 26 * g, r1 = 33 * g;
      for (let r = r0; r <= r1; r += 1) { q.globalAlpha = on ? 1 : 0.3; q.fillStyle = on ? (j % 2 ? '#ffffff' : NH_AMBER[3]) : NH_AMBER[1]; q.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r * 0.3), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // the whole forest's light pulled in toward her arrow as she draws: streaks and leaves drawn in from all round
  nhPull(q, e, u, dt, t) {
    const B = NightFx.bow(View, e.a); if (!B) return;
    const T = e.t0 + dt, k = clamp(dt / (e.life || 1), 0, 1), tx = B.g.x + B.u.x * 30, ty = B.g.y + B.u.y * 30;
    for (let i = 0; i < 40; i++) {
      const per = 0.45 + hash2(i, 1, e.seed) * 0.4, f = ((T * (1 + k) / per) + hash2(i, 2, e.seed)) % 1, an = hash2(i, 3, e.seed) * TAU, R = 160 * (1 - easeIn(f)) + 6;
      const x = tx + Math.cos(an) * R, y = ty + Math.sin(an) * R * 0.6, leaf = i % 5 === 0;
      const ux = Math.cos(an), uy = Math.sin(an) * 0.6, len = leaf ? 2 : 3 + Math.round(6 * f);
      for (let s = 0; s < len; s++) { q.globalAlpha = (0.3 + 0.6 * f) * (1 - s / len); q.fillStyle = leaf ? (s ? '#7a5a28' : '#c89a48') : s < 2 ? '#ffffff' : i % 2 ? NH_AMBER[3] : NH_GREEN[3]; q.fillRect(Math.round(x + ux * s), Math.round(y + uy * s), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // the breath before she lets go: one ring of light closing on the arrowhead, a hush of dark round it
  nhHush(q, e, u, dt, t) {
    const B = NightFx.bow(View, e.a); if (!B) return;
    const La = 16 + 58 * Math.pow(B.pull, 1.4), hx = B.nock.x + B.u.x * La, hy = B.nock.y + B.u.y * La, R = 70 * (1 - easeIn(u)) + 3;
    for (let i = 0; i < 80; i++) { const an = i / 80 * TAU; q.globalAlpha = 0.4 + 0.6 * u; q.fillStyle = i % 4 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(hx + Math.cos(an) * R), Math.round(hy + Math.sin(an) * R * 0.85), 1, 1); }
    // the star at the tip, longer as it closes
    const L = Math.round(6 + 26 * u);
    for (let j = -L; j <= L; j++) { q.globalAlpha = 1 - Math.abs(j) / (L + 1); q.fillStyle = '#ffffff'; q.fillRect(Math.round(hx + j), Math.round(hy), 1, 1); if (Math.abs(j) < L * 0.5) q.fillRect(Math.round(hx), Math.round(hy + j), 1, 1); }
    q.globalAlpha = 1;
  },
  // THE BEAM: out of her bow and across the whole field. A white core with a gold body and a green edge, its edges
  // boiling; two ribbons of light twisting along it; rings of light shooting down it; sparks streaming off it. It is
  // widest the moment it leaves, swells on every hit, and thins to a thread before it breaks.
  nhRay(q, e, u, dt, t) {
    const V = View, a = e.a, B = NightFx.bow(V, a); if (!B) return;
    const T = e.t0 + dt, x0 = B.g.x + B.u.x * 10, y0 = Math.round(B.g.y);
    e.ax = x0; e.ay = y0;
    const thin = smooth(clamp((T - (e.T0 + NH.thin)) / (NH.break - NH.thin), 0, 1)), endT = T - (e.T0 + NH.break);
    if (endT > 0.25) return;
    let W = 15 + 14 * Math.max(0, 1 - dt / 0.12);
    for (const r of NH.rays) { const d = T - (e.T0 + r); if (d >= 0 && d < 0.15) W += 5 * (1 - d / 0.15); }
    W *= 1 - 0.9 * thin;
    if (endT > 0) W *= 1 - endT / 0.25;
    const x1 = lerp(x0, AW + 90, easeOut(clamp(dt / 0.07, 0, 1)));
    // its glow
    q.save(); q.globalCompositeOperation = 'lighter';
    for (const [m, al, c] of [[3.4, 0.07, '#f0a830'], [2.2, 0.1, '#fff0c0'], [1.4, 0.12, '#ffffff']]) { q.globalAlpha = al; q.fillStyle = c; q.fillRect(x0, y0 - W * m, x1 - x0, W * m * 2); }
    q.restore();
    // the body, column by column
    for (let x = Math.floor(x0); x < x1; x++) {
      const s = x - x0, grow = Math.min(1, 0.45 + s / 24), h = W * grow * (1 + 0.16 * (flbNoise(x * 0.06 - t * 26, 0, e.seed) - 0.5) * 2);
      if (h < 0.5) { q.fillStyle = '#ffffff'; q.fillRect(x, y0, 1, 1); continue; }
      const H1 = Math.round(h), H2 = Math.round(h * 0.72), H3 = Math.round(h * 0.42);
      q.fillStyle = (x + Math.floor(t * 30)) % 7 ? NH_GREEN[3] : NH_GREEN[4]; q.fillRect(x, y0 - H1, 1, H1 * 2 + 1);
      q.fillStyle = NH_AMBER[3]; q.fillRect(x, y0 - H2, 1, H2 * 2 + 1);
      q.fillStyle = '#ffffff'; q.fillRect(x, y0 - H3, 1, H3 * 2 + 1);
    }
    // two ribbons twisting along it
    if (W > 2) for (let st = 0; st < 2; st++) for (let x = Math.floor(x0) + 6; x < x1; x++) {
      const ph = x * 0.07 - t * 38 + st * Math.PI, y = y0 + Math.sin(ph) * W * 1.25, front = Math.cos(ph) > 0;
      q.globalAlpha = front ? 0.95 : 0.4; q.fillStyle = st ? '#ffffff' : NH_GREEN[4]; q.fillRect(x, Math.round(y), 1, 1);
    }
    // rings shooting down it
    if (W > 3) for (let i = 0; i < 6; i++) {
      const rx = x0 + ((dt * 900 + i * 110) % (x1 - x0 + 1)), ry = W * 1.9;
      for (let j = 0; j < 24; j++) { const an = j / 24 * TAU; q.globalAlpha = 0.75; q.fillStyle = j % 3 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(rx + Math.cos(an) * 3), Math.round(y0 + Math.sin(an) * ry), 1, 1); }
    }
    // sparks streaming off its edges
    for (let i = 0; i < 40; i++) {
      const f = (dt * 3 + hash2(i, 1, e.seed)) % 1, x = x0 + f * (x1 - x0), sd = hash2(i, 2, e.seed) < 0.5 ? -1 : 1, y = y0 + sd * (W + 2 + f * 18 * hash2(i, 3, e.seed));
      q.globalAlpha = (1 - f) * Math.min(1, W / 6); q.fillStyle = i % 3 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 3, 1);
    }
    // the flare at the bow
    const fr = Math.round(W * 1.6 + 6);
    q.globalAlpha = 1; q.fillStyle = '#ffffff';
    for (let j = -fr; j <= fr; j++) q.fillRect(Math.round(x0), y0 + j, 1, 1);
    for (let j = -Math.round(fr * 1.6); j < 0; j++) { q.globalAlpha = 1 + j / (fr * 1.6); q.fillRect(Math.round(x0) + j, y0, 1, 1); }
    q.globalAlpha = 1;
  },
  // the floor under the beam: lit gold the length of the field while it pours, and a line of burning embers left in the
  // moss after it, going out slowly
  nhRoad(q, e, u, dt, t) {
    const R = e.a.nhRay; if (!R || !R.ax) return;
    const T = e.t0 + dt, gy = R.ay + 30, on = T < e.T0 + NH.break ? 1 : Math.max(0, 1 - (T - (e.T0 + NH.break)) / 0.3);
    if (on > 0) { q.save(); q.globalCompositeOperation = 'lighter'; for (let s = 0; s < 3; s++) { q.globalAlpha = 0.07 * on; q.fillStyle = s === 2 ? '#fff4d0' : '#f0a830'; q.beginPath(); q.ellipse((R.ax + AW) / 2 + 40, gy, (AW - R.ax) / 2 + 60 - s * 30, 18 - s * 5, 0, 0, TAU); q.fill(); } q.restore(); }
    const left = 1 - clamp((T - (e.T0 + NH.break)) / 1.6, 0, 1);
    for (let x = Math.round(R.ax) + 10; x < AW + 20; x += 2) {
      const n = flbNoise(x * 0.08, 3, e.seed); if (n < 0.45) continue;
      q.globalAlpha = left * (0.4 + 0.6 * Math.sin(t * 7 + x * 0.3) * 0.5 + 0.3); q.fillStyle = n > 0.7 ? '#ffe9a8' : '#f08a28'; q.fillRect(x, Math.round(gy + (n - 0.5) * 6), 1, 1);
    }
    q.globalAlpha = 1;
  },
  // what is left of the beam: a field of light hanging over them (motes rising off its line and holding), each turning
  // into an arrow pointing down at her bell; when the archer's arrow bursts in the middle, every one falls
  nhField(q, e, u, dt, t) {
    const T = e.t0 + dt, N = 90, x0 = e.x0 + 20, x1 = AW - 20, hy = e.y - 82;
    e.cx = (x0 + x1) / 2 + 30; e.cy = hy;
    const toll = T >= e.T0 + NH.toll, fall0 = e.T0 + NH.burst;
    for (let i = 0; i < N; i++) {
      const fx = lerp(x0, x1, hash2(i, 1, e.seed)), ty = hy + (hash2(i, 2, e.seed) - 0.5) * 50, rise = easeOut(clamp(dt / 0.5, 0, 1));
      let x = fx + Math.sin(t * 1.3 + i) * 2, y = lerp(e.y + (hash2(i, 3, e.seed) - 0.5) * 16, ty, rise) + Math.sin(t * 2 + i * 0.7) * 1.5;
      const fall = T - fall0 - hash2(i, 4, e.seed) * 0.45;
      if (fall > 0) { y += fall * fall * 2400 + fall * 300; if (y > 330) continue; }
      const sh = toll ? clamp((T - (e.T0 + NH.toll)) / 0.15, 0, 1) : 0, len = Math.round(1 + 6 * sh + (fall > 0 ? 8 : 0));
      for (let s = 0; s < len; s++) { q.globalAlpha = s === len - 1 ? 1 : 0.4 + 0.5 * (s / len); q.fillStyle = s === len - 1 ? '#ffffff' : i % 3 ? NH_AMBER[3] : NH_GREEN[3]; q.fillRect(Math.round(x), Math.round(y - len + 1 + s), 1, 1); }
      if (sh > 0 && fall <= 0) { q.globalAlpha = 0.8; q.fillStyle = '#ffffff'; q.fillRect(Math.round(x) - 1, Math.round(y) - 1, 1, 1); q.fillRect(Math.round(x) + 1, Math.round(y) - 1, 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // one of the arrows of light coming down onto them
  nhDrop(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const c = NightFx.hitOf(View, e.u), k = clamp(dt / e.fly, 0, 1), x = c.x + e.ox, y = lerp(e.y0, c.y, easeIn(k));
    if (k >= 1) return;
    for (let s = 0; s < 18; s++) { q.globalAlpha = 1 - s / 18; q.fillStyle = s < 2 ? '#ffffff' : s < 6 ? NH_AMBER[3] : NH_AMBER[2]; q.fillRect(Math.round(x), Math.round(y - s * 1.5), 1, 2); }
    q.globalAlpha = 1;
  },
  // the beam on one of them: a flash of white over them, and light streaming off them on along the beam
  nhSear(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const A = View.artOf(e.u), R = e.a && e.a.nhRay, c0 = NightFx.hitOf(View, e.u), h = Math.min(40, (A.tall || 40) * 0.5), w = Math.min(40, (A.w || 40) * 0.5) * (e.big ? 1.3 : 1);
    // (where the beam crosses them: their middle, kept to the beam's own height)
    const c = { x: c0.x, y: R && R.ay ? clamp(c0.y, R.ay - 24, R.ay + 24) : c0.y };
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 4; s++) { const f = 1 - s * 0.24; q.globalAlpha = (e.big ? 0.1 : 0.06) * (1 - u); q.fillStyle = s > 2 ? '#ffffff' : '#fff0c0'; q.beginPath(); q.ellipse(c.x, c.y, w * f, h * f, 0, 0, TAU); q.fill(); }
    q.restore();
    for (let i = 0; i < (e.big ? 16 : 8); i++) { const y = c.y + (hash2(i, 1, e.seed) - 0.5) * h * 1.6, x = c.x + u * (40 + 60 * hash2(i, 2, e.seed)), L = 6 + 10 * hash2(i, 3, e.seed); q.globalAlpha = 1 - u; q.fillStyle = i % 2 ? '#ffffff' : NH_AMBER[3]; q.fillRect(Math.round(x), Math.round(y), Math.round(L), 1); }
    q.globalAlpha = 1;
  },
  // the end: each of them bursting into light, a long star and a ring
  nhStar(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const c = NightFx.hitOf(View, e.u), L = Math.round(34 * (1 - easeIn(u))), R = 4 + 30 * easeOut(u);
    for (let j = -L; j <= L; j++) { const f = 1 - Math.abs(j) / (L + 1); q.globalAlpha = f; q.fillStyle = f > 0.6 ? '#ffffff' : NH_AMBER[3]; q.fillRect(Math.round(c.x + j), Math.round(c.y), 1, 1); if (Math.abs(j) < L * 0.6) q.fillRect(Math.round(c.x), Math.round(c.y + j), 1, 1); }
    for (let i = 0; i < 40; i++) { if (hash2(i, 1, e.seed) < u) continue; const an = i / 40 * TAU; q.globalAlpha = 1 - u; q.fillStyle = i % 2 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(c.x + Math.cos(an) * R), Math.round(c.y + Math.sin(an) * R * 0.8), 1, 1); }
    q.globalAlpha = 1;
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
