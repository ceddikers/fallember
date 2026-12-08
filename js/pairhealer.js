'use strict';
// DAWNBREAK (v0.70.0), the hero and the healer: their pair move, learned in their third bond talk (js/bonds.js). It
// plays as a scene in the Flower Field (js/pairfields2.js), through js/pairscene.js, with effects of its own here. The
// user picked it from plan 26's round-two ideas: "A field of white flowers at night. She sings (her rhythm keys). Every
// note makes the flowers glow in a spiral round him, and the sky gets lighter one step at a time, from night to grey
// to rose. The enemies' shadows stretch long across the field as the light comes. On her last note the sun comes up
// right behind him. His sword grows into a blade of light as long as the screen. One cut, shown as black shapes
// against the sun, and a storm of petals that heals the party."
//
//   the pose       her lantern raised, his sword up; DAWN in her gold, BREAK in his fire.
//   the song       three phrases of three notes (her keys, on the beat), each answered by one of his cuts; every note
//                  lights more flowers in the spiral round him, and each phrase lightens the sky a step.
//   the sunrise    her last four notes; he walks out to stand in front of where the sun will come up. It comes up
//                  behind him.
//   the cut        he holds his sword up into the sun while it grows into a blade of light (his hold: charge and let
//                  go); everyone goes to black shapes against the sun; one cut across the whole field.
//   the petals     a storm of petals off her lantern, through them, and back over the party: it heals them.

const DB = {
  pose: 4.1, notes: [[5.2, 5.5, 5.8], [7.3, 7.6, 7.9], [9.4, 9.7, 10.0]], cut: [6.5, 8.6, 10.7], fin: [11.5, 11.75, 12.0, 12.4],
  rise: 12.4, risen: 13.6, sil0: 13.75, cutT: 15.0, sil1: 15.6, storm: 16.1, petals: [16.3, 16.5, 16.7, 16.9, 17.1, 17.3], heal: 17.6, finish: 19.4,
};
const DB_KEYS = ['qwe', 'asd', 'wer', 'qwer'];
const DB_MIDI = [[74, 78, 81], [76, 79, 83], [78, 81, 86], [81, 83, 86, 90]];
const DB_GOLD = ['#5a3a10', '#b0741c', '#eca032', '#ffe08a', '#fffbe8'];
const DB_PETAL = ['#ffffff', '#f4eef8', '#e8c8dc', '#c890b0'];
const DB_LIGHT = ['#ffffff', '#fffbe8', '#ffe8a8', '#ffd070', '#e8a040'];          // the blade of light's colours, white to gold
const DB_SPARK = [DB_GOLD[4], DB_GOLD[3], DB_GOLD[2]];
const DB_SPOT = [300, 292];          // where he stands for the sunrise (FLF.sunX)

MOVES.dawnbreak = (function () {
  const B = [];
  let rune = 0;
  const notes = (ts, ph) => ts.forEach((at, i) => B.push({ at, input: DB_KEYS[ph][i], beat: true, wt: 0, wind: -0.04, sfx: 'rune', pairRune: rune++, dbNote: ph * 10 + i, dbMidi: DB_MIDI[ph][i], dbLast: ph === 3 && i === 3, keys: [] }));
  for (let k = 0; k < 3; k++) {
    notes(DB.notes[k], k);
    B.push({ at: DB.cut[k], input: 'press', hop: k, wt: 5, str: 0.8, mag: 0.2, wind: -0.14, sfx: 'windA', dbCut: k, keys: CF_CUT[k].slice() });
  }
  notes(DB.fin, 3);
  const lastNote = B.length - 1;
  // the cut: his hold, the sword up into the sun until it is a blade of light, let go across all of them
  B.push({ at: DB.cutT, input: 'hold', wt: 18, str: 3.2, mag: 0.8, wind: -1.2, sfx: 'charge', all: true, hop: 0, dbSun: true, push: { clean: 0.3, good: 0.15 },
    keys: [[-1.35, 'ulCall', 0.2, 'out'], [-0.4, 'gatherC', 0.25], [-0.1, 'coilC', 0.08], [0, 'cutC', 0.05, 'in'], [0.22, 'followC', 0.16, 'out'], [1.0, 'settle', 0.3]] });
  // the petals, on her stats and as good as her last note; then they come back over the party and heal it
  DB.petals.forEach((at, i) => B.push({ at, input: 'auto', partner: true, from: lastNote, hop: i, wt: 1.5, mag: 0.35, dbPetal: i, keys: [] }));
  B.push({ at: DB.heal, input: 'auto', partner: true, from: lastNote, wt: 0, healParty: 1.0, dbHeal: true, keys: [] });
  return {
    name: 'Dawnbreak', who: 'hero', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: true, charged: true, el: 'fire', hops: true,
    hint: 'With the healer. Her notes on the beat, each phrase answered by your cut; her last four; then hold your sword up into the sun and let go.',
    note: "Once a fight. Heals the party too. Takes the healer's turn as well. Both must be in the front three.",
    qte: { groups: [[0, 1, 2], [3], [4, 5, 6], [7], [8, 9, 10], [11], [12, 13, 14, 15], [16]] },
    lead: [[0.14, 'ulCall', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [DB.pose, 'ulCall', 0.16, 'out'], [DB.pose + 0.9, 'ready', 0.3]],
    blows: B,
    tail: [[0.75, 'settle', 0.2], [1.05, 'idle', 0.12]], end: 0.9,
    pair: { who: 'healer', area: 'flowerfield', portAt: 1.05, bannerOut: 1.0, finish: DB.finish,
      place: { actor: [252, 292], partner: [186, 282] },
      lines: [[2.5, 'healer', 'Stand right there. Don\'t move.', 1.1], [3.5, 'hero', 'How long?', 0.6], [DB.rise + 0.1, 'healer', 'Now. Go.', 0.7]],
      title: [DB.pose + 0.05, [['DAWN', 'healer'], ['BREAK', 'hero']], 1.0],
      slow: [[DB.cutT - 0.03, 0.6, 0.3]],
      cutins: [[DB.fin[3] - 0.2, 'healer', 0.7, { y: 44, side: -1 }], [DB.cutT - 0.6, 'hero', 0.55, { y: 40, side: 1 }]],
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [DB.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
        [DB.notes[0][0] - 0.3, 'partner', 2.3, 0.3, 0.03],          // her first notes, close
        [DB.cut[0] - 0.3, 'foes', 1.6, 0.2],
        [DB.notes[1][0] - 0.25, 'pair', 1.8, 0.3, 0.02],
        [DB.cut[1] - 0.3, 'foes', 1.7, 0.2],
        [DB.notes[2][0] - 0.25, 'wide', 1.3, 0.3, 0.02],             // the spiral glowing round him, the shadows long
        [DB.cut[2] - 0.3, 'foes', 1.8, 0.2],
        [DB.fin[0] - 0.25, 'partner', 2.6, 0.3, 0.05],             // her last notes, close
        [DB.rise + 0.05, 'actor', 1.3, 0.4, 0.02, { dy: -46 }],     // the sun coming up behind him
        [DB.sil0, 'actorUp', 1.7, 0.25, 0.03, { dy: -30 }],         // black against the sun, the blade growing
        [DB.cutT - 0.15, 'wide', 1.2, 0.1],                          // the cut across the field
        [DB.sil1, 'foes', 1.5, 0.3],
        [DB.storm, 'wide', 1.15, 0.3, 0.02],
        [DB.heal - 0.2, 'pair', 1.8, 0.3],
        [DB.heal + 0.8, 'wide', 1.12, 0.5],
      ],
      frames: [
        [DB.cut[0], 'speed', 0.25, { at: 'foes', col: '#ffe8b0', a: 0.35 }],
        [DB.cut[2], 'speed', 0.3, { at: 'foes', col: '#ffe8b0', a: 0.4 }],
        [DB.rise, 'speed', 0.5, { at: 'actor', col: '#fff0c0', a: 0.35 }],
        [DB.cutT, 'impact', 0.03, { at: 'actor' }], [DB.cutT + 0.03, 'speed', 0.6, { at: 'foes', col: '#fff4d0' }],
        [DB.storm, 'speed', 0.4, { at: 'partner', col: '#f4eef8', a: 0.4 }],
      ],
      path(A) {
        const H = A.home.actor, M = A.home.partner, hv = [[0, H[0], H[1], 'cut', 0, false]];
        let hx = H[0], hy = H[1];
        DB.cut.forEach((T, k) => {
          const [fx, fy] = A.foe(k), back = k < 2 ? [H[0], H[1]] : DB_SPOT;
          hv.push([T - 0.3, hx, hy, 'cut', 0, false], [T - 0.03, fx - 40, fy + 2, 'in', 0, false], [T + 0.2, fx - 32, fy + 2, 'out', 0, false]);
          hv.push([T + 0.45, fx - 32, fy + 2, 'cut', 0, true], [T + 0.8, (fx - 32 + back[0]) / 2, (fy + back[1]) / 2, 'out', 26, true], [T + 1.0, back[0], back[1], 'in', 0, true], [T + 1.08, back[0], back[1], 'cut', 0, false]);
          hx = back[0]; hy = back[1];
        });
        hv.push([DB.heal + 1.0, hx, hy, 'cut', 0, false], [DB.heal + 1.4, H[0], H[1], 'io', 0, false]);
        return { actor: hv, partner: [[0, M[0], M[1], 'cut', 0, false]] };
      },
      // her own track: a toll of the staff for every note, the lantern raised for the sunrise, thrust out for the petals
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [DB.pose - 0.1, 'raise', 0.14, 'out'], [DB.pose + 0.9, 'ready', 0.3],
        ...[...DB.notes, DB.fin].flatMap((ts, ph) => [...ts.flatMap(n => [[n - 0.06, 'tollUp', 0.04], [n, 'toll', 0.03, 'in'], [n + 0.12, 'tollF', 0.08, 'out']]), ...(ph < 3 ? [[ts[ts.length - 1] + 0.4, 'ready', 0.2]] : [])]),
        [DB.rise + 0.1, 'raiseUp', 0.15], [DB.rise + 0.3, 'raise', 0.2, 'out'],
        [DB.sil1 - 0.2, 'ready', 0.2], [DB.storm - 0.15, 'flareOut', 0.08, 'in'], [DB.storm + 0.6, 'flareOutF', 0.15, 'out'],
        [DB.heal - 0.2, 'raiseUp', 0.12], [DB.heal, 'raise', 0.05, 'in'], [DB.heal + 0.25, 'raiseF', 0.12, 'out'], [DB.heal + 1.0, 'settle', 0.2], [DB.heal + 1.6, 'idle', 0.26],
      ],
      fx: (V, a, t, due) => DawnFx.act(V, a, t, due),
      land: (V, e) => DawnFx.land(V, e),
    },
  };
})();
PAIR_MOVES['hero+healer'] = 'dawnbreak';
if (typeof SOUNDS !== 'undefined') SOUNDS.dbNote = (S, t, m = 76) => {
  // a sung note: a soft bell with a breath of air under it, at the given pitch
  const f = 440 * Math.pow(2, (m - 69) / 12);
  S.ring(t, { f, dur: 1.0, gain: 0.06, parts: [1, 2.01, 3], vary: 0.002, air: 0.85 });
  S.tone(t, 0.6, { type: 'sine', f0: f / 2, f1: f / 2, gain: 0.025, attack: 0.04, air: 0.8 });
};

// ---------------------------------------------------------------- what it looks like
const DawnFx = {
  scene() { const S = typeof PairScene !== 'undefined' ? PairScene.S : null; return S && S.ported ? S : null; },
  at(u, T) { return (typeof PairScene !== 'undefined' && PairScene.posAt(u, T)) || { x: u.x, y: u.y, up: 0 }; },
  foes(V, S) { return (S ? S.foes : V.F.living('enemy')).filter(u => !u.down && !(typeof PairScene !== 'undefined' && PairScene.hides(u))); },
  hitOf(V, u) { const A = V.artOf(u); return { x: u.x - (A.hitX || 5), y: u.y - (A.hitY || 25) }; },
  // the sky, step by step; the sun; the silhouette shot (read by the field, js/pairfields2.js)
  sky(q) {
    const ramp = (a, b) => smooth(clamp((q - a) / (b - a), 0, 1));
    DB_SKY.k = ramp(DB.notes[0][2], DB.notes[0][2] + 0.5) + ramp(DB.notes[1][2], DB.notes[1][2] + 0.5) + 0.5 * ramp(DB.notes[2][2], DB.notes[2][2] + 0.5) + 0.5 * ramp(DB.rise, DB.rise + 0.7);
    DB_SKY.sun = ramp(DB.rise, DB.risen);
    DB_SKY.sil = ramp(DB.sil0, DB.sil0 + 0.25) * (1 - ramp(DB.sil1, DB.sil1 + 0.4));
  },
  act(V, a, t, due) {
    const T0 = a.t0, p = a.partner, hv = V.of(a.actor), lv = V.of(p), S = this.scene();
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi), blow = f => a.blows.find(b => b.def[f] != null && b.def[f] !== false);
    const es = this.foes(V, S), A = S ? PairScene.api(S) : null, mid = A ? A.mid() : [a.target.x, a.target.y];
    if (S && S.P === a.move.pair) this.sky(t - T0); else { DB_SKY.k = 0; DB_SKY.sun = 0; DB_SKY.sil = 0; }
    a.dbLit = a.dbLit || 0;
    // ---- the pose: her lantern up, its light opening out; his sword up, an ember flare
    if (due('db-pose', T0 + DB.pose)) {
      const T = T0 + DB.pose, b = V.bladeAt(hv), l = V.bladeAt(lv);
      Sfx.play('bell', T - t); Sfx.play('ignite', T - t + 0.06);
      Fx.kind('flare', { x: l.x, y: l.y, r: 18, ang: 0, life: 0.3, t0: T + 0.06 });
      Fx.kind('flare', { x: b.x, y: b.y - 12, r: 16, ang: 90, life: 0.24, t0: T + 0.05 });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.06, r0: 8, r1: 80, life: 0.6, tones: DB_SPARK });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.14, r0: 6, r1: 60, life: 0.5, tones: DB_PETAL });
      HeroFx.flashes.push({ t0: T + 0.04, life: 0.05, col: '#fff4d0', a: 0.12 });
      // the spiral of flowers round where he will stand, and the enemies' shadows, for the whole scene
      Fx.kind('dbSpiral', { a, x: DB_SPOT[0], y: DB_SPOT[1] + 2, t0: T, life: DB.finish - DB.pose + 1 });
      Fx.kind('dbShadows', { a, t0: T, life: DB.finish - DB.pose + 1 });
      V.lights.push({ follow: lv, r: 70, col: [255, 210, 140], a: 0.35, t0: T, life: DB.finish - DB.pose });
    }
    // ---- his cuts in the song: the shape his blade sweeps, fire, petals thrown up off the field
    a.blows.forEach(b => {
      const d = b.def; if (d.dbCut == null) return;
      const T = b.L - 0.05;
      if (!live(b) || !due('db-sw' + b.i, T)) return;
      const pts = pfSwingPath(V, a, b.L - 0.05, b.L, b.L + 0.14, 20, d.dbCut === 2 ? 1.5 : 1.35);
      (a.dbSw = a.dbSw || {})[b.i] = Fx.kind('pfSwing', { pts, sw: 0.12, wide: d.dbCut === 2 ? 1.3 : 1, until: T + 1.0, t0: T, life: 1.1, seed: 960 + b.i });
    });
    // ---- the sunrise: the light on everything from behind him, warmer and warmer; the morning comes in a rush of air
    if (due('db-rise', T0 + DB.rise)) {
      const T = T0 + DB.rise;
      Sfx.play('hpDome', T - t); Sfx.play('windC', T - t + 0.3);
      V.lights.push({ x: FLF.sunX, y: 170, r: 420, col: [255, 190, 120], a: 0.35, t0: T, life: DB.finish - DB.rise, grow: true });
      Fx.kind('dbRays', { x: FLF.sunX, y: 160, t0: T, life: DB.sil1 - DB.rise + 0.6 });
    }
    // ---- the blade of light: from his sword up into the sun while he holds, then the one cut across all of them
    const sun = blow('dbSun');
    if (sun && live(sun) && due('db-blade', sun.L + sun.def.wind)) {
      const T = sun.L + sun.def.wind;
      Sfx.play('hpComet', T - t); Sfx.play('flare', T - t + 0.5);
      a.dbBlade = Fx.kind('dbBlade', { v: hv, t0: T, life: -sun.def.wind + 0.45, grow: -sun.def.wind - 0.1 });
    }
    if (sun && live(sun) && due('db-cut', sun.L - 0.04)) {
      const T = sun.L - 0.04, k = 0.45 + 0.55 * HeroFx.heat(a);
      const pts = pfSwingPath(V, a, sun.L - 0.06, sun.L, sun.L + 0.2, 26, 9);
      Fx.kind('pfSwing', { pts, sw: 0.14, wide: 3, until: T0 + DB.sil1 + 0.3, t0: T, life: DB.sil1 - DB.cutT + 0.5, pal: DB_LIGHT, noFire: true, seed: 990 });
      Sfx.play('ultBoom', T - t + 0.04); Sfx.play('ting', T - t + 0.02);
      Fx.kind('dbSlice', { y: mid[1] - 26, t0: T + 0.04, life: 0.7 });
      for (const u of es) { const c = this.hitOf(V, u); Fx.kind('flare', { x: c.x, y: c.y, r: 34, ang: 0, life: 0.3, t0: T + 0.08 }); Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.2, n: 24, speed: 240, t0: T + 0.08, tones: DB_SPARK }); }
      Fx.ring({ x: mid[0], y: mid[1], t0: T + 0.1, r0: 8, r1: 220, ry: 0.25, life: 0.7, tones: DB_SPARK });
      Fx.kind('dbBurst', { x: mid[0], y: mid[1] - 24, w: 300, n: 90, t0: T + 0.1, life: 1.6, seed: 31 });
      HeroFx.flashes.push({ t0: T + 0.05, life: 0.06, col: '#fffbe8', a: 0.3 * k });
      V.shake = { t0: T + 0.05, amp: 5 + 4 * k };
      V.lights.push({ x: mid[0], y: mid[1] - 40, r: 240, col: [255, 230, 170], a: 0.6 * k, t0: T + 0.05, life: 0.8 });
    }
    // ---- the petals: a storm off her lantern, through them, and back over the party
    if (due('db-storm', T0 + DB.storm)) {
      const T = T0 + DB.storm, l = V.bladeAt(lv);
      Sfx.play('windC', T - t); Sfx.play('hpLull', T - t + 0.6);
      Fx.kind('dbStorm', { x0: l.x, y0: l.y, cx: mid[0], cy: mid[1] - 30, hx: (a.actor.x + p.x) / 2, hy: Math.max(a.actor.y, p.y) - 24, t0: T, life: DB.heal - DB.storm + 1.2, back: DB.heal - DB.storm - 0.3, n: 140, seed: 37 });
      V.lights.push({ x: mid[0], y: mid[1] - 30, r: 160, col: [255, 230, 240], a: 0.3, t0: T, life: DB.heal - DB.storm });
    }
    const heal = blow('dbHeal');
    if (heal && live(heal) && due('db-heal', heal.L)) {
      const T = heal.L;
      Sfx.play('mend', T - t);
      for (const u of [a.actor, p]) { const v = V.of(u); if (!v) continue; Fx.kind('dbMend', { v, t0: T + (u === p ? 0.05 : 0), life: 1.2, seed: u === p ? 5 : 9 }); Fx.ring({ x: u.x, y: u.y, t0: T, r0: 4, r1: 34, ry: 0.3, life: 0.5, tones: DB_SPARK }); }
      HeroFx.flashes.push({ t0: T, life: 0.12, col: '#fff4d0', a: 0.1 });
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, c = this.hitOf(V, u);
    if (d.pairRune != null) {
      // a note of hers: its key over her in gold, a note rising off the lantern, sung; it lights more of the spiral
      const lv = V.of(a.partner), l = V.bladeAt(lv), at = { x: lv.x + 2, y: lv.y + (lv.lift || 0) - 50 };
      Fx.kind('rune', { x: at.x, y: at.y, key: b.input, g, t0: T, life: 0.5, tones: DB_GOLD, seed: b.i });
      if (hit) {
        Sfx.play('dbNote', 0.005, d.dbMidi);
        a.dbLit = (a.dbLit || 0) + (g === 'clean' ? 3 : 2);
        Fx.kind('dbNoteRise', { x: l.x, y: l.y - 6, t0: T, life: 1.1, seed: b.i, big: !!d.dbLast });
        Fx.ring({ x: l.x, y: l.y, t0: T, r0: 2, r1: d.dbLast ? 30 : 16, ry: 1, life: 0.3, tones: DB_SPARK });
        V.lights.push({ x: l.x, y: l.y, r: 40, col: [255, 220, 150], a: 0.3, t0: T, life: 0.2 });
        if (d.dbLast) { Fx.ring({ x: DB_SPOT[0], y: DB_SPOT[1], t0: T, r0: 10, r1: 160, ry: 0.3, life: 0.8, tones: DB_PETAL }); HeroFx.flashes.push({ t0: T, life: 0.08, col: '#fff0d0', a: 0.12 }); }
      } else Fx.sparks({ x: l.x, y: l.y, dx: 0, dy: 1, n: 4, speed: 40, t0: T, tones: ASH.slice(2) });
      return;
    }
    if (d.dbCut != null) {
      if (!hit) { const sw = a.dbSw && a.dbSw[b.i]; if (sw) sw.cold = true; Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.3, n: 3, speed: 60, t0: T, tones: ASH.slice(2) }); return; }
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.4, n: 12, speed: 180, t0: T, tones: [EMB[5], EMB[4], EMB[3]] });
      Fx.kind('dbBurst', { x: u.x, y: u.y - 6, w: 50, n: 22, t0: T, life: 1.0, seed: 40 + b.i, low: true });
      Fx.kind('flare', { x: c.x, y: c.y, r: 20, ang: 30 * d.dbCut, life: 0.2, t0: T });
      V.lights.push({ x: c.x, y: c.y, r: 46, col: [255, 180, 110], a: 0.35, t0: T, life: 0.15 });
      if (d.dbCut === 2) V.shake = { t0: T, amp: 3 };
      return;
    }
    if (d.dbPetal != null && hit) {
      Fx.sparks({ x: c.x, y: c.y, dx: (d.dbPetal % 2 ? -1 : 1), dy: -0.3, n: 8, speed: 140, t0: T, tones: DB_PETAL });
      V.shake = { t0: T, amp: 1 };
    }
  },
};

// the silhouette shot: while the sun stands behind him, everyone is drawn in their dark (the shade layer) with the
// sun's light on their edges (js/pix.js sprDraw: shade, rimL, rimR)
(function () {
  const lAt = Light.at;
  Light.at = function (x) {
    const L = lAt.call(this, x), k = DB_SKY.sil, S = typeof PairScene !== 'undefined' ? PairScene.S : null;
    if (!(k > 0) || !S || !S.ported || S.P.area !== 'flowerfield') return L;
    return Object.assign({}, L, { shade: Math.max(L.shade || 0, 0.95 * k), rimL: x > FLF.sunX ? Math.max(L.rimL || 0, k) : (L.rimL || 0) * (1 - k), rimR: x <= FLF.sunX ? Math.max(L.rimR || 0, k) : (L.rimR || 0) * (1 - k) });
  };
})();

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // the flowers round where he stands, lighting in a spiral as she sings: each lit one a white bloom with a gold heart
  // and a soft halo, twinkling; more of the spiral with every note in time
  dbSpiral(q, e, u, dt, t) {
    const a = e.a; if (!a) return;
    const n = Math.min(60, a.dbLit || 0), shown = e.shown = lerp(e.shown || 0, n, 0.12);
    for (let i = 0; i < Math.floor(shown); i++) {
      const an = i * 0.55, r = 10 + i * 2.6, x = e.x + Math.cos(an) * r, y = e.y + Math.sin(an) * r * 0.3, tw = Math.sin(t * 4 + i * 1.7);
      if (DB_SKY.sil > 0.5) continue;
      q.globalAlpha = 0.3; q.fillStyle = DB_GOLD[3]; q.fillRect(Math.round(x) - 3, Math.round(y) - 1, 7, 3); q.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 7); q.globalAlpha = 1;
      q.fillStyle = tw > 0.6 ? '#ffffff' : DB_GOLD[4];
      q.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); q.fillRect(Math.round(x), Math.round(y) - 1, 1, 3);
      q.fillStyle = DB_GOLD[3]; q.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (tw > 0.92) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y) - 3, 1, 1); }
    }
  },
  // the enemies' shadows stretching away from the light across the field, longer as it gets light
  dbShadows(q, e, u, dt) {
    const k = DB_SKY.k; if (k < 0.2) return;
    const S = typeof PairScene !== 'undefined' ? PairScene.S : null; if (!S || !S.foes) return;
    for (const f of S.foes) {
      const v = View.of(f); if (!v || f.down) continue;
      const L = 20 + 50 * k + (DB_SKY.sun > 0 ? 140 * DB_SKY.sun : 0), w = 7;
      for (let s = 4; s < L; s++) { const hw = Math.round(w * (1 - s / L * 0.5)); if ((s + Math.round(v.x)) % 2 && s > L * 0.7) continue; q.globalAlpha = 0.7 * (1 - s / L); q.fillStyle = '#06040c'; q.fillRect(Math.round(v.x + s), Math.round(v.y - hw * 0.3), 1, Math.max(1, Math.round(hw * 0.6))); }
      q.globalAlpha = 1;
    }
  },
  // a note rising off her lantern: a small gold note, swaying up and fading; big: the last, with sparkles
  dbNoteRise(q, e, u, dt) {
    const x = Math.round(e.x + Math.sin(dt * 5 + e.seed) * 4 + dt * 6), y = Math.round(e.y - dt * 34);
    if (u > 0.7 && Math.floor(dt * 20) % 2) return;
    const c = u < 0.3 ? DB_GOLD[4] : DB_GOLD[3];
    q.fillStyle = DB_GOLD[1]; q.fillRect(x - 1, y + 1, 3, 2);
    q.fillStyle = c; q.fillRect(x - 1, y, 3, 2); q.fillRect(x + 1, y - 6, 1, 6); q.fillRect(x + 2, y - 6, 2, 1); q.fillRect(x + 3, y - 5, 1, 1);
    if (e.big) for (let i = 0; i < 4; i++) { const an = dt * 4 + i * 1.57; q.fillStyle = '#ffffff'; q.fillRect(Math.round(x + Math.cos(an) * 7), Math.round(y - 3 + Math.sin(an) * 5), 1, 1); }
  },
  // the sun's rays sweeping out over the field as it comes up: long pale bands that turn slowly
  dbRays(q, e, u, dt) {
    const k = Math.min(1, dt / 0.6) * (u > 0.8 ? (1 - u) / 0.2 : 1);
    for (let i = 0; i < 9; i++) {
      const an = -Math.PI + 0.25 + i * 0.32 + Math.sin(dt * 0.4 + i) * 0.03;
      if (Math.sin(an) < -0.95) continue;
      for (let r = 50; r < 380; r += 2) { if (hash2(i, r >> 3, 41) < 0.25) continue; q.globalAlpha = 0.16 * k * (1 - r / 380); q.fillStyle = '#fff0c8'; q.fillRect(Math.round(e.x + Math.cos(an) * r), Math.round(e.y + Math.sin(an) * r * 0.5 + r * 0.25), 2, 1); }
    }
    q.globalAlpha = 1;
  },
  // the blade of light: his sword grows up into the sun while he holds, a white core and a gold glow as long as the
  // screen; it follows the sword through the cut and fades after
  dbBlade(q, e, u, dt, t) {
    const E = pfEdge(View, e.v); if (!E) return;
    const g = easeOut(clamp(dt / e.grow, 0, 1)), fade = dt > e.grow + 0.2 ? 1 - (dt - e.grow - 0.2) / 0.25 : 1;
    if (fade <= 0) return;
    const dx = E.x1 - E.x0, dy = E.y1 - E.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, len = L + 300 * g, f = Math.floor(dt * 20);
    for (let s = 0; s < len; s++) {
      const x = E.x0 + ux * s, y = E.y0 + uy * s, taper = s > len - 20 ? (len - s) / 20 : 1, w = Math.max(0, Math.round((2 + 3 * g) * taper * fade));
      for (let j = -w - 2; j <= w + 2; j++) {
        const a = Math.abs(j);
        if (a > w && (s + j + f) % 3) continue;
        q.fillStyle = a <= w * 0.35 ? '#ffffff' : a <= w ? DB_LIGHT[2] : DB_LIGHT[4];
        q.fillRect(Math.round(x + nx * j), Math.round(y + ny * j), 1, 1);
      }
    }
    // motes drawn up along it
    for (let i = 0; i < 16; i++) { const ph = (dt * 1.5 + hash2(i, 1, 43)) % 1, s = ph * len; q.fillStyle = DB_LIGHT[1]; q.fillRect(Math.round(E.x0 + ux * s + nx * (hash2(i, 2, 43) - 0.5) * 16), Math.round(E.y0 + uy * s + ny * (hash2(i, 2, 43) - 0.5) * 16), 1, 1); }
  },
  // the cut across the whole screen: a line of white light drawn edge to edge at their height, that opens and fades
  dbSlice(q, e, u, dt) {
    const grow = clamp(dt / 0.06, 0, 1), w = Math.round(4 * (1 - u)), x1 = -LPAD + (AW + 2 * LPAD) * grow;
    for (let x = -LPAD; x < x1; x++) for (let j = -w; j <= w; j++) { q.fillStyle = Math.abs(j) < w * 0.5 ? '#ffffff' : DB_LIGHT[2]; q.fillRect(x, Math.round(e.y + j + (x - AW / 2) * -0.06), 1, 1); }
  },
  // petals and light thrown up: a burst of white petals turning over as they rise and drift down; low: off the field
  // round one of them
  dbBurst(q, e, u, dt, t) {
    for (let i = 0; i < e.n; i++) {
      const an = hash2(i, 1, e.seed) * TAU, sp = 40 + hash2(i, 2, e.seed) * 120, k = 1 - Math.exp(-dt * 3);
      const x = e.x + Math.cos(an) * sp * k * (e.w / 200), y = e.y + Math.sin(an) * sp * k * (e.low ? 0.3 : 0.6) - (e.low ? 30 : 10) * k + dt * dt * 18;
      if (u > 0.75 && hash2(i, 3, e.seed) < (u - 0.75) * 4) continue;
      const f = Math.floor(t * 8 + i) % 3;
      q.fillStyle = i % 9 === 0 ? DB_GOLD[3] : DB_PETAL[f === 2 ? 2 : f];
      q.fillRect(Math.round(x), Math.round(y), f === 0 ? 2 : 1, 1);
    }
  },
  // the petal storm: off her lantern, a river of petals wound into a whirl round the enemies, then swept back over the
  // party (the heal)
  dbStorm(q, e, u, dt, t) {
    for (let i = 0; i < e.n; i++) {
      const st = hash2(i, 1, e.seed) * 0.5, k = dt - st; if (k < 0) continue;
      let x, y;
      const ph = hash2(i, 2, e.seed) * TAU, r = 30 + hash2(i, 3, e.seed) * 50;
      if (k < 0.35) { const m = easeOut(k / 0.35); x = lerp(e.x0, e.cx + Math.cos(ph) * r, m); y = lerp(e.y0, e.cy + Math.sin(ph) * r * 0.4, m) - Math.sin(m * Math.PI) * 30; }
      else if (dt < e.back) { const an = ph + (k - 0.35) * (4 + hash2(i, 4, e.seed) * 3); x = e.cx + Math.cos(an) * r; y = e.cy + Math.sin(an) * r * 0.4 + Math.sin(an * 2) * 6; }
      else { const b = clamp((dt - e.back) / 0.6, 0, 1), an = ph + (e.back - st - 0.35) * (4 + hash2(i, 4, e.seed) * 3); const sx = e.cx + Math.cos(an) * r, sy = e.cy + Math.sin(an) * r * 0.4; x = lerp(sx, e.hx + Math.cos(ph) * 30, smooth(b)); y = lerp(sy, e.hy + Math.sin(ph) * 14, smooth(b)) - Math.sin(b * Math.PI) * 40; if (b >= 1) y += (dt - e.back - 0.6) * 30; }
      if (u > 0.85 && hash2(i, 5, e.seed) < (u - 0.85) * 7) continue;
      const f = Math.floor(t * 10 + i) % 3;
      q.fillStyle = i % 11 === 0 ? DB_GOLD[3] : DB_PETAL[f === 2 ? 2 : f];
      q.fillRect(Math.round(x), Math.round(y), f === 0 ? 2 : 1, 1);
      if (i % 13 === 0 && f === 1) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y) - 2, 1, 1); }
    }
  },
  // her light healing one of them: gold motes rising round them, and petals settling
  dbMend(q, e, u, dt) {
    const v = e.v; if (!v || !v.p) return;
    for (let i = 0; i < 16; i++) {
      const ph = (dt * 0.9 + hash2(i, 1, e.seed)) % 1, an = hash2(i, 2, e.seed) * TAU + dt * 2, r = 8 + hash2(i, 3, e.seed) * 6;
      if (u > 0.8 && i % 2) continue;
      q.fillStyle = ph < 0.3 ? DB_GOLD[4] : DB_GOLD[3];
      q.fillRect(Math.round(v.x + Math.cos(an) * r), Math.round(v.y + (v.lift || 0) - 4 - ph * 44 + Math.sin(an) * r * 0.3), 1, ph < 0.5 ? 2 : 1);
    }
  },
});
