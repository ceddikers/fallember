'use strict';
// DAWNBREAK (v0.70.0, redone v0.70.1), the hero and the healer: their pair move, learned in their third bond talk
// (js/bonds.js). It plays as a scene in the Flower Field (js/pairfields2.js), through js/pairscene.js, with effects of
// its own here. v0.70.1 from the user's notes: "have him be hitting the enemy and meanwhile, she does her songs, and
// each song makes his blade infused with more and more light energy (along with his fire) so its a fire light blade and
// then when its fully charged he comes back and does the charge with the sun, while that's happening, the healer calls
// the flower petals to encircle the light beam emanating from the sword in a swirling pattern around it, and then he
// unleashes an excalibur beam when he swings downward ... and then he dashes after it and begins pummeling the enemies
// with a smaller but strong light fire blade"
//
//   the pose       her lantern raised, his sword up; DAWN in her gold, BREAK in his fire.
//   the songs      he runs in and fights them the whole time (his cuts between her songs, more swings while she
//                  sings); she sings three songs of three notes (her keys). Each song ends in a ribbon of light from
//                  her lantern into his sword: fire, then fire and light, then a full fire-light blade. The flowers
//                  light in a spiral round where he will stand; the sky lightens a step with each song.
//   the sun        full, he comes back to her and holds the sword up; her last four notes bring the sun up behind him
//                  and a beam of light goes up off his sword into the sky. She calls the petals up round the beam,
//                  swirling. His hold: everyone goes to black shapes against the sun.
//   the beam       he swings down: the beam comes down with the sword and goes out across the field as one huge
//                  wave of light (Excalibur), the petals spinning round it.
//   the chase      he runs after it and lays into them with a shorter, hotter blade of fire and light: four cuts.
//   the petals     they come down over the two of them: it heals the party.

const DB = {
  pose: 4.1, dash: 4.95, songs: [[5.5, 5.8, 6.1], [7.5, 7.8, 8.1], [9.5, 9.8, 10.1]], infuse: [6.35, 8.35, 10.35], cut: [6.85, 8.85, 10.85],
  back: 11.2, spot: 11.7, fin: [12.0, 12.25, 12.5, 12.9], raise: 12.1, rise: 12.9, risen: 14.1, swirl: 13.2, sil0: 14.2,
  cutT: 15.6, sil1: 15.72, dash2: 16.05, in0: 16.25, pum: [16.7, 17.15, 17.6, 18.1], in1: 18.4, beamEnd: 18.4, heal: 19.2, finish: 20.8,
};
const DB_MIDI = [[74, 78, 81], [76, 79, 83], [78, 81, 86], [81, 83, 86, 90]];
const DB_GOLD = ['#5a3a10', '#b0741c', '#eca032', '#ffe08a', '#fffbe8'];
const DB_PETAL = ['#ffffff', '#f4eef8', '#e8c8dc', '#c890b0'];
const DB_LIGHT = ['#ffffff', '#fffbe8', '#ffe8a8', '#ffd070', '#e8a040'];          // light: white to gold
const DB_FL = ['#ffffff', '#fff4c0', '#ffd060', '#ff9a30', '#c8401c'];          // fire and light together: white heart, gold, then flame
const DB_FLB = typeof blazePal === 'function' ? blazePal([[0.86, '#ffffff', 1], [0.68, '#fff4c0', 1], [0.5, '#ffd060', 1], [0.34, '#ff9a30', 0.95], [0.2, '#e0501c', 0.8], [0.11, '#7a1a10', 0.5]]) : null;
const DB_SPARK = [DB_GOLD[4], DB_GOLD[3], DB_GOLD[2]];
const DB_SPOT = [300, 292];          // where he stands for the sunrise (FLF.sunX)
const DB_SWING = [
  [[-0.1, 'gatherA', 0.05], [0, 'cutA', 0.04, 'in'], [0.12, 'followA', 0.08, 'out']],
  [[-0.1, 'gatherB', 0.05], [0, 'cutB', 0.04, 'in'], [0.12, 'followB', 0.08, 'out']],
  [[-0.1, 'qsG', 0.05], [0, 'qsCut', 0.04, 'in'], [0.12, 'qsF', 0.08, 'out']],
];
const DB_PUM = [
  [[-0.07, 'flG', 0.04], [0, 'fl1', 0.03, 'in'], [0.1, 'fl1h', 0.08, 'out']],
  [[-0.07, 'flG', 0.04], [0, 'fl2', 0.03, 'in'], [0.1, 'fl2h', 0.08, 'out']],
  [[-0.07, 'flG', 0.04], [0, 'fl3', 0.03, 'in'], [0.1, 'fl3h', 0.08, 'out']],
  [[-0.16, 'fl5G', 0.08], [-0.05, 'fl5C', 0.04], [0, 'fl5', 0.03, 'in'], [0.16, 'fl5h', 0.1, 'out'], [0.8, 'settle', 0.2]],
];

// inside the wave: his own cuts between his four keys, quicker and quicker, and where each comes from
const DB_INSIDE = (() => { const o = []; for (let t = DB.in0 + 0.12; t < DB.pum[3] - 0.08; t += 0.11) if (DB.pum.every(p => Math.abs(p - t) > 0.07)) o.push(+t.toFixed(3)); return o; })();
const DB_FLURRY = [
  [[-0.05, 'flG', 0.03], [0, 'fl1', 0.03, 'in'], [0.07, 'fl1h', 0.04, 'out']], [[-0.05, 'flG', 0.03], [0, 'fl3', 0.03, 'in'], [0.07, 'fl3h', 0.04, 'out']],
  [[-0.05, 'gatherB', 0.03], [0, 'cutB', 0.03, 'in'], [0.07, 'followB', 0.04, 'out']], [[-0.05, 'flG', 0.03], [0, 'fl2', 0.03, 'in'], [0.07, 'fl2h', 0.04, 'out']],
  [[-0.05, 'qsG', 0.03], [0, 'qsCut', 0.03, 'in'], [0.07, 'qsF', 0.04, 'out']], [[-0.05, 'flG', 0.03], [0, 'fl4', 0.03, 'in'], [0.07, 'fl4h', 0.04, 'out']],
];
const DB_SIDE = [-1, 1, -1, 1, 1, -1, 1, -1, -1, 1, -1, 1];
const DB_UP = [0, 30, 0, 48, 12, 0, 36, 0, 24, 54, 6, 0];

MOVES.dawnbreak = (function () {
  const ev = [];
  let rune = 0;
  // her songs, and his swings at them while she sings (as good as the note just before each)
  DB.songs.forEach((ts, ph) => ts.forEach((at, i) => {
    ev.push({ at, input: 'press', beat: true, wt: 0, wind: -0.04, sfx: 'rune', pairRune: rune++, dbNote: ph * 10 + i, dbMidi: DB_MIDI[ph][i], keys: ph === 0 && i === 0 ? [[DB.dash - at, 'dash', 0.08]] : [] });
    ev.push({ at: at + 0.15, input: 'auto', note: true, hop: ph, wt: 1.5, str: 0.35, el: 'fire', dbHit: ph * 10 + i, keys: DB_SWING[(ph + i) % 3] });
  }));
  // his own cuts, one after each song, with the light she just gave him
  DB.cut.forEach((at, k) => ev.push({ at, input: 'press', hop: k, wt: 5, str: 0.85 + 0.1 * k, mag: 0.2, wind: -0.14, sfx: 'windA', dbCut: k, keys: CF_CUT[k].slice() }));
  // her last four: he is back at her side by the first, sword up into the morning
  DB.fin.forEach((at, i) => ev.push({ at, input: 'press', beat: true, wt: 0, wind: -0.04, sfx: 'rune', pairRune: rune++, dbNote: 30 + i, dbMidi: DB_MIDI[3][i], dbLast: i === 3,
    keys: i === 0 ? [[DB.back - at, 'hop', 0.08], [DB.spot - at, 'settle', 0.08, 'in'], [DB.raise - at, 'ulCall2', 0.3, 'out']] : [] }));
  // the beam: his hold, the sword up into the sun, then down; and the chase, four cuts
  ev.push({ at: DB.cutT, input: 'press', wt: 18, str: 3.2, mag: 0.8, wind: -1.4, sfx: 'charge', all: true, hop: 0, dbSun: true, push: { clean: 0.3, good: 0.15 },
    keys: [[-0.14, 'reApex', 0.1, 'out'], [0, 'reSlam', 0.05, 'in'], [0.2, 'reSlamF', 0.15, 'out'], [DB.dash2 - DB.cutT - 0.1, 'fl5C', 0.08], [DB.dash2 - DB.cutT, 'dash', 0.06, 'out']] });
  // (v0.70.2, the user: "he can dash inside of the excalibur ... beating the shit out of them") inside the wave, a cut
  // off every flash between his four: blinking round them, on his own, as good as the key before
  DB_INSIDE.forEach((at, i) => ev.push({ at, input: 'auto', note2: true, hop: i, wt: 1.2, str: 0.3, el: 'fire', dbIn: i, keys: DB_FLURRY[i % DB_FLURRY.length] }));
  [0.12, 0.3, 0.48].forEach((d, i) => ev.push({ at: DB.cutT + d, input: 'auto', partner: true, petals: true, all: true, wt: 1.5, mag: 0.35, dbPetal: i, keys: [] }));
  DB.pum.forEach((at, k) => ev.push({ at, input: 'press', hop: k, wt: k === 3 ? 8 : 4, str: k === 3 ? 1.5 : 0.9, mag: 0.3, wind: -0.1, sfx: k === 3 ? 'windB' : 'windA', all: k === 3, dbPum: k, keys: DB_PUM[k] }));
  ev.push({ at: DB.heal, input: 'auto', partner: true, wt: 0, healParty: 1.0, dbHeal: true, keys: [] });
  ev.sort((p, q) => p.at - q.at);
  // autos take their grade from a press: his swings from her note before them, the petals and the heal from her last note
  const B = ev.map(e => Object.assign({}, e)), lastNote = B.findIndex(b => b.dbLast);
  // Inside the wave a new wind-up can start before the previous follow-through ends.
  // Keep the two contact poses and use the time between them for the next swing.
  const cuts = B.filter(b => b.dbIn != null || b.dbPum != null);
  for (let i = 1; i < cuts.length; i++) {
    const prev = cuts[i - 1], next = cuts[i];
    const start = next.at + next.keys[0][0] - prev.at;
    prev.keys = prev.keys.filter(k => k[0] <= 0 || k[0] < start - 0.015);
    if (start < 0) next.keys = next.keys.filter(k => k[0] >= 0);
  }
  B.forEach((b, i) => {
    if (b.note) { let j = i - 1; while (j >= 0 && B[j].pairRune == null) j--; b.from = j; delete b.note; }
    if (b.petals || b.dbHeal) { b.from = lastNote; delete b.petals; }
    if (b.note2) { let j = i - 1; while (j >= 0 && B[j].input === 'auto') j--; b.from = j; delete b.note2; }
  });
  return {
    name: 'Dawnbreak', who: 'hero', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: 'spell', charged: true, el: 'fire', hops: true,
    hint: 'With Celestia. Her notes, your cut after each song; her last four; your key to swing the beam down; then your four keys inside it.',
    note: "Needs both ultimate rings full, and empties them. Once a fight. Heals the party too. Takes Celestia's turn as well. Both must be in the front three.",
    qte: { groups: [[0, 1, 2], [3], [4, 5, 6], [7], [8, 9, 10], [11], [12, 13, 14, 15], [16], [17], [18], [19], [20]] },
    lead: [[0.14, 'ulCall', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [DB.pose, 'ulCall', 0.16, 'out'], [DB.pose + 0.9, 'ready', 0.3]],
    blows: B,
    tail: [[0.75, 'settle', 0.2], [1.05, 'idle', 0.12]], end: 0.9,
    pair: { who: 'healer', area: 'flowerfield', portAt: 1.05, bannerOut: 1.0, finish: DB.finish,
      place: { actor: [252, 292], partner: [186, 282] },
      lines: [[2.5, 'healer', 'Keep swinging. I\'ll keep singing.', 1.1], [3.5, 'hero', 'Deal.', 0.5], [DB.back + 0.1, 'healer', 'That\'s three. Come back.', 0.9]],
      title: [DB.pose + 0.05, [['DAWN', 'healer'], ['BREAK', 'hero']], 1.0],
      slow: [[DB.cutT - 0.03, 0.7, 0.3], [DB.pum[3] - 0.03, 0.2, 0.35]],
      cutins: [[DB.fin[3] - 0.25, 'healer', 0.7, { y: 44, side: -1 }], [DB.cutT - 0.7, 'hero', 0.55, { y: 44, side: 1 }]],
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [DB.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
        [DB.dash + 0.1, 'foes', 1.6, 0.3, 0.02],                     // he runs in and gets to work
        [DB.songs[0][0] - 0.2, 'partner', 2.2, 0.3, 0.03],          // her first song, close
        [DB.infuse[0] + 0.05, 'wide', 1.35, 0.25],                  // the light from her to him
        [DB.cut[0] - 0.25, 'foes', 1.8, 0.2],
        [DB.songs[1][0] - 0.2, 'actor', 1.9, 0.3, 0.02],            // him fighting while she sings
        [DB.infuse[1] + 0.05, 'wide', 1.3, 0.25],
        [DB.cut[1] - 0.25, 'foes', 1.8, 0.2],
        [DB.songs[2][0] - 0.2, 'wide', 1.3, 0.3, 0.02],             // the spiral round the empty spot, the shadows long
        [DB.infuse[2] - 0.05, 'actor', 2.2, 0.25, 0.04],            // the third: his blade all fire and light
        [DB.cut[2] - 0.15, 'foes', 1.8, 0.15],
        [DB.back + 0.1, 'pair', 1.6, 0.35],
        [DB.fin[0] - 0.1, 'partner', 2.4, 0.3, 0.04],               // her last notes, close
        [DB.rise + 0.05, 'actor', 1.15, 0.4, 0.01, { dy: -60 }],    // the sun coming up behind him, the beam going up
        [DB.swirl + 0.2, 'actorUp', 1.85, 0.4, 0.03, { dy: -46 }],   // the petals round the beam
        [DB.sil0, 'actor', 1.25, 0.3, 0.02, { dy: -40 }],
        [DB.cutT - 0.1, 'wide', 1.0, 0.1, 0.02, { dy: -50 }],     // the shockwave across the field, as tall as the sky
        [DB.dash2 - 0.05, 'actor', 2.4, 0.2, 0.2],                 // he goes after it, the camera rushing in with him
        [DB.in0, 'foes', 1.75, 0, 0.05],                            // inside it
        [DB.pum[3] - 0.1, 'foes', 2.0, 0.1, 0.05],
        [DB.in1, 'foes', 1.4, 0.3, 0.02],
        [DB.heal - 0.2, 'pair', 1.8, 0.3],
        [DB.heal + 0.8, 'wide', 1.12, 0.5],
      ],
      frames: [
        [DB.cut[0], 'speed', 0.25, { at: 'foes', col: '#ffe8b0', a: 0.35 }],
        [DB.cut[2], 'speed', 0.3, { at: 'foes', col: '#ffe8b0', a: 0.4 }],
        [DB.rise, 'speed', 0.5, { at: 'actor', col: '#fff0c0', a: 0.35 }],
        [DB.cutT, 'impact', 0.035, { at: 'actor' }], [DB.cutT + 0.035, 'speed', 0.7, { at: 'foes', col: '#fff4d0' }],
        [DB.dash2, 'speed', 0.25, { at: 'actor', col: '#ffe8b0', a: 0.5 }],
        [DB.in1, 'impact', 0.03, { at: 'foes' }],
        [DB.pum[3], 'impact', 0.03, { at: 'foes' }], [DB.pum[3] + 0.03, 'speed', 0.4, { at: 'foes', col: '#ffd890' }],
      ],
      path(A) {
        const H = A.home.actor, M = A.home.partner, hv = [[0, H[0], H[1], 'cut', 0, false]], [mx, my] = A.mid();
        const f = [0, 1, 2].map(k => A.foe(k));
        // in to the first of them, and fighting: a lunge for each swing while she sings, his own cut after each song,
        // then over to the next one
        hv.push([DB.dash, H[0], H[1], 'cut', 0, false], [DB.dash + 0.32, f[0][0] - 36, f[0][1] + 2, 'in', 0, false]);
        DB.songs.forEach((ts, k) => {
          const [fx, fy] = f[k];
          if (k) hv.push([DB.cut[k - 1] + 0.3, f[k - 1][0] - 32, f[k - 1][1] + 2, 'cut', 0, false], [ts[0] - 0.1, fx - 36, fy + 2, 'io', 0, false]);
          ts.forEach(at => { const T = at + 0.15; hv.push([T - 0.1, fx - 38, fy + 2, 'io', 0, false], [T, fx - 30, fy + 2, 'in', 0, false], [T + 0.14, fx - 35, fy + 2, 'out', 0, false]); });
          const T = DB.cut[k];
          hv.push([T - 0.3, fx - 36, fy + 2, 'cut', 0, false], [T - 0.03, fx - 42, fy + 2, 'in', 0, false], [T + 0.2, fx - 32, fy + 2, 'out', 0, false]);
        });
        // full: back to her, to the spot in front of where the sun will come up
        const [lx, ly] = f[2];
        hv.push([DB.back, lx - 32, ly + 2, 'cut', 0, true], [DB.back + 0.25, (lx - 32 + DB_SPOT[0]) / 2, (ly + DB_SPOT[1]) / 2, 'out', 34, true], [DB.spot, DB_SPOT[0], DB_SPOT[1], 'in', 0, true], [DB.spot + 0.06, DB_SPOT[0], DB_SPOT[1], 'cut', 0, false]);
        // after the beam: the chase, a cut on each of them, the last in the middle of them
        // into the wave after it, and inside: a blink to each cut, round them and over them, the sides taking turns
        hv.push([DB.dash2, DB_SPOT[0], DB_SPOT[1], 'cut', 0, false], [DB.in0 - 0.02, f[0][0] - 60, f[0][1] + 2, 'in', 0, false]);
        const hits = [...DB_INSIDE.map(T => [T, 0]), ...DB.pum.map((T, k) => [T, 1 + k])].sort((p, q) => p[0] - q[0]);
        hits.forEach(([T, pk], i) => {
          const last = pk === 4, [fx, fy] = last ? [mx, my] : f[i % 3], side = last ? -1 : DB_SIDE[i % DB_SIDE.length], up = last ? 0 : DB_UP[i % DB_UP.length];
          hv.push([T - 0.05, fx + side * 30, fy + 2, 'cut', up, side > 0], [T + 0.06, fx + side * 24, fy + 2, 'out', up, side > 0]);
        });
        hv.push([DB.in1, mx - 26, my + 2, 'in', 0, false]);
        hv.push([DB.heal - 0.5, mx - 26, my + 2, 'cut', 0, false], [DB.heal - 0.15, (mx + M[0]) / 2 + 10, (my + M[1]) / 2, 'out', 30, true], [DB.heal + 0.1, M[0] + 30, M[1] + 8, 'in', 0, false]);
        hv.push([DB.heal + 1.0, M[0] + 30, M[1] + 8, 'cut', 0, false], [DB.heal + 1.4, H[0], H[1], 'io', 0, false]);
        return { actor: hv, partner: [[0, M[0], M[1], 'cut', 0, false]] };
      },
      // her own track: a toll of the staff for every note, the lantern held out to him at the end of each song, raised for
      // the sunrise, swept round to call the petals, and raised again for the heal
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [DB.pose - 0.1, 'raise', 0.14, 'out'], [DB.pose + 0.9, 'ready', 0.3],
        ...DB.songs.flatMap((ts, k) => [...ts.flatMap(n => [[n - 0.06, 'tollUp', 0.04], [n, 'toll', 0.03, 'in'], [n + 0.12, 'tollF', 0.08, 'out']]), [DB.infuse[k] - 0.05, 'flareOut', 0.08, 'in'], [DB.infuse[k] + 0.45, 'ready', 0.2]]),
        ...DB.fin.flatMap(n => [[n - 0.06, 'tollUp', 0.04], [n, 'toll', 0.03, 'in'], [n + 0.12, 'tollF', 0.08, 'out']]),
        [DB.rise + 0.1, 'raiseUp', 0.15], [DB.rise + 0.3, 'raise', 0.2, 'out'],
        [DB.swirl - 0.15, 'flareOut', 0.08, 'in'], [DB.swirl + 0.5, 'flareOutF', 0.15, 'out'], [DB.cutT + 0.6, 'ready', 0.2], [DB.in1 + 0.3, 'idle', 0.2],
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
    DB_SKY.k = ramp(DB.infuse[0], DB.infuse[0] + 0.5) + ramp(DB.infuse[1], DB.infuse[1] + 0.5) + 0.5 * ramp(DB.infuse[2], DB.infuse[2] + 0.5) + 0.5 * ramp(DB.rise, DB.rise + 0.7);
    DB_SKY.sun = ramp(DB.rise, DB.risen);
    DB_SKY.sil = ramp(DB.sil0, DB.sil0 + 0.3) * (1 - ramp(DB.sil1, DB.sil1 + 0.3));
    DB_SKY.inside = ramp(DB.in0 - 0.04, DB.in0 + 0.06) * (1 - ramp(DB.in1, DB.in1 + 0.1));
  },
  // how much light is in his blade at scene time q: a step per song (as each ribbon reaches him), 0 to 3
  lvl(q) { return DB.infuse.reduce((n, T) => n + smooth(clamp((q - T - 0.35) / 0.2, 0, 1)), 0); },
  act(V, a, t, due) {
    const T0 = a.t0, p = a.partner, hv = V.of(a.actor), lv = V.of(p), S = this.scene();
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi), blow = f => a.blows.find(b => b.def[f] != null && b.def[f] !== false);
    const es = this.foes(V, S), A = S ? PairScene.api(S) : null, mid = A ? A.mid() : [a.target.x, a.target.y];
    if (S && S.P === a.move.pair) this.sky(t - T0); else { DB_SKY.k = 0; DB_SKY.sun = 0; DB_SKY.sil = 0; DB_SKY.inside = 0; }
    a.dbLit = a.dbLit || 0;
    // ---- the pose: her lantern up, its light opening out; his sword up, an ember flare
    if (due('db-pose', T0 + DB.pose)) {
      const T = T0 + DB.pose, b = V.bladeAt(hv), l = V.bladeAt(lv);
      Sfx.play('bell', T - t); Sfx.play('ignite', T - t + 0.06);
      Fx.kind('flare', { place: () => V.bladeAt(lv), r: 18, ang: 0, life: 0.3, t0: T + 0.06 });
      Fx.kind('flare', { place: () => { const b = V.bladeAt(hv); return { x: b.x, y: b.y - 12 }; }, r: 16, ang: 90, life: 0.24, t0: T + 0.12 });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.06, r0: 8, r1: 80, life: 0.6, tones: DB_SPARK });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.14, r0: 6, r1: 60, life: 0.5, tones: DB_PETAL });
      HeroFx.flashes.push({ t0: T + 0.04, life: 0.05, col: '#fff4d0', a: 0.12 });
      // the spiral of flowers round where he will stand, the enemies' shadows, and his blade's light, for the whole scene
      Fx.kind('dbSpiral', { a, x: DB_SPOT[0], y: DB_SPOT[1] + 2, t0: T, life: DB.finish - DB.pose + 1 });
      Fx.kind('dbShadows', { a, t0: T, life: DB.finish - DB.pose + 1 });
      Fx.kind('dbFireLight', { v: hv, T0, t0: T0 + DB.infuse[0] + 0.3, life: DB.in1 + 0.4 - DB.infuse[0] - 0.3, seed: 47 });
      V.lights.push({ follow: lv, r: 70, col: [255, 210, 140], a: 0.35, t0: T, life: DB.finish - DB.pose });
    }
    if (due('db-dash', T0 + DB.dash)) { const T = T0 + DB.dash; Sfx.play('windA', T - t); Fx.dust({ x: a.actor.x, y: a.actor.y, dir: -1, n: 6, t0: T }); }
    // ---- his swings and cuts at them: the shape his blade sweeps, in his fire (and, as the light grows, in it too)
    a.blows.forEach(b => {
      const d = b.def; if (d.dbCut == null && d.dbHit == null && d.dbPum == null && d.dbIn == null) return;
      const T = b.L - 0.05;
      if (!live(b) || !due('db-sw' + b.i, T)) return;
      const small = d.dbHit != null || d.dbIn != null, big = d.dbCut === 2 || d.dbPum === 3, reach = small ? 1.2 : big ? 1.7 : 1.4, lv2 = this.lvl(b.L - T0);
      const pts = pfSwingPath(V, a, b.L - 0.05, b.L, b.L + 0.14, 20, reach);
      const pal = d.dbPum != null || d.dbIn != null || lv2 > 2.5 ? DB_FL : lv2 > 0.5 ? ['#ffffff', '#fff4c0', EMB[5], EMB[4], EMB[3]] : null;
      (a.dbSw = a.dbSw || {})[b.i] = Fx.kind('pfSwing', { pts, sw: 0.12, wide: big ? 1.4 : small ? 0.85 : 1, until: T + (small ? 0.45 : 1.0), t0: T, life: small ? 0.55 : 1.1, pal, seed: 960 + b.i });
    });
    // ---- the end of each song: a ribbon of light from her lantern into his sword
    DB.infuse.forEach((at, k) => {
      if (!due('db-inf' + k, T0 + at)) return;
      const T = T0 + at;
      Sfx.play('hpLull', T - t); Sfx.play('rvGlint', T - t + 0.35); Sfx.play('ignite', T - t + 0.36);
      Fx.kind('dbInfuse', { lv, hv, t0: T, life: 0.6, k, seed: 50 + k });
      V.lights.push({ follow: hv, r: 60 + 20 * k, col: [255, 220, 150], a: 0.35, t0: T + 0.35, life: 0.4 });
      HeroFx.flashes.push({ t0: T + 0.36, life: 0.04, col: '#fff4d0', a: 0.06 + 0.03 * k });
    });
    DB.infuse.forEach((at, k) => {
      if (!due('db-arr' + k, T0 + at + 0.35)) return;
      const T = T0 + at + 0.35, b = V.bladeAt(hv);
      Fx.kind('flare', { x: b.x, y: b.y - 8, r: 18 + 6 * k, ang: 90, life: 0.26, t0: T });
      Fx.ring({ x: b.x, y: b.y - 8, t0: T, r0: 3, r1: 26 + 8 * k, ry: 1, life: 0.3, tones: [DB_FL[0], DB_FL[2], DB_FL[3]] });
      Fx.sparks({ x: b.x, y: b.y - 8, dx: 0, dy: -1, n: 10 + 4 * k, speed: 150, t0: T, tones: [DB_FL[0], DB_FL[1], DB_FL[2]] });
    });
    // ---- the sunrise: the light on everything from behind him, warmer and warmer; the morning comes in a rush of air
    if (due('db-rise', T0 + DB.rise)) {
      const T = T0 + DB.rise;
      Sfx.play('hpDome', T - t); Sfx.play('windC', T - t + 0.3);
      V.lights.push({ x: FLF.sunX, y: 170, r: 420, col: [255, 190, 120], a: 0.35, t0: T, life: DB.finish - DB.rise, grow: true });
      Fx.kind('dbRays', { x: FLF.sunX, y: 160, t0: T, life: DB.sil1 - DB.rise + 0.6 });
    }
    // ---- the beam: up off his sword into the sky from her last note, the petals called up round it, then down with his
    // swing and out across the field
    const sun = blow('dbSun');
    if (sun && live(sun) && due('db-beam', T0 + DB.fin[3])) {
      const T = T0 + DB.fin[3], cut = sun.L;
      Sfx.play('hpComet', T - t); Sfx.play('charge', T - t + 0.3); Sfx.play('flare', T - t + 0.8);
      a.dbBeam = Fx.kind('dbBeam', { v: hv, t0: T, life: T0 + DB.beamEnd - T + 0.3, cut: cut - T, end: T0 + DB.beamEnd - T, in0: T0 + DB.in0 - T, in1: T0 + DB.in1 - T, y: mid[1] - 26, gy: mid[1], seed: 53 });
      Fx.kind('dbHelix', { v: hv, beam: a.dbBeam, in0: DB.in0 - DB.swirl, in1: DB.in1 - DB.swirl, t0: T0 + DB.swirl, life: T0 + DB.beamEnd - T0 - DB.swirl + 1.4, cut: cut - T0 - DB.swirl, end: DB.beamEnd - DB.swirl, y: mid[1] - 26, lx: lv.x, ly: lv.y - 30, n: 140, seed: 57 });
      V.lights.push({ follow: hv, r: 120, col: [255, 230, 170], a: 0.4, t0: T, life: cut - T, grow: true });
    }
    if (due('db-call', T0 + DB.swirl)) { const T = T0 + DB.swirl; Sfx.play('windC', T - t); Sfx.play('bell', T - t + 0.05); }
    if (sun && live(sun) && due('db-cut', sun.L - 0.04)) {
      const T = sun.L - 0.04, k = 0.45 + 0.55 * HeroFx.heat(a);
      Sfx.play('ultBoom', T - t + 0.04); Sfx.play('hpComet', T - t + 0.02); Sfx.play('ting', T - t + 0.02);
      for (let i = 0; i < 5; i++) Sfx.play('whoosh', T - t + 0.1 + i * 0.16);
      Sfx.play('ultBoom', T - t + 0.5);
      for (const [i, u] of es.entries()) { const c = this.hitOf(V, u), d = 0.08 + i * 0.04; Fx.kind('flare', { x: c.x, y: c.y, r: 40, ang: 0, life: 0.3, t0: T + d }); Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.2, n: 26, speed: 260, t0: T + d, tones: DB_SPARK }); if (FX_KINDS.cbPyre) Fx.kind('cbPyre', { x: u.x, y: u.y, t0: T + 0.5 + i * 0.05, life: 0.8, dir: 1, seed: 60 + i }); }
      Fx.kind('dbBurst', { x: mid[0], y: mid[1] - 24, w: 300, n: 90, t0: T + 0.1, life: 1.8, seed: 31 });
      Fx.kind('embers', { x: DB_SPOT[0], y: mid[1] + 4, w: AW - DB_SPOT[0] + LPAD, h: 90, n: 50, life: 1.6, t0: T + 0.2 });
      HeroFx.flashes.push({ t0: T + 0.05, life: 0.05, col: '#fffbe8', a: 0.22 * k });
      V.shake = { t0: T + 0.05, amp: 5 + 3 * k };
      V.lights.push({ x: (DB_SPOT[0] + AW) / 2, y: mid[1] - 30, r: 260, col: [255, 230, 170], a: 0.5 * k, t0: T + 0.05, life: DB.in0 - DB.cutT });
    }
    // ---- into the wave after it: a rush of light, then inside it; out again with a burst as his last cut lands
    if (due('db-in', T0 + DB.in0 - 0.08)) {
      const T = T0 + DB.in0 - 0.08;
      Sfx.play('hpComet', T - t); Sfx.play('windC', T - t + 0.02);
      Fx.kind('dbInside', { t0: T, life: DB.in1 - DB.in0 + 0.1, cy: mid[1] - 60, floor: true, seed: 67 });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.08, col: '#fffbe8', a: 0.5 });
      Fx.kind('fsTrail', { v: hv, t0: T, life: DB.in1 - DB.in0 + 0.1, seed: 69 });
            for (let i = 0; i < 8; i++) Sfx.play('whoosh', T - t + 0.2 + i * 0.22);
    }
    if (due('db-out', T0 + DB.in1)) {
      const T = T0 + DB.in1, k = 0.45 + 0.55 * HeroFx.heat(a);
      Sfx.play('ultBoom', T - t); Sfx.play('flare', T - t + 0.03);
      HeroFx.flashes.push({ t0: T, life: 0.1, col: '#ffffff', a: 0.45 * k });
      for (const [i, u] of es.entries()) { const c = this.hitOf(V, u); Fx.kind('flare', { x: c.x, y: c.y, r: 34, ang: 30, life: 0.3, t0: T + 0.03 + i * 0.04 }); if (FX_KINDS.cbPyre) Fx.kind('cbPyre', { x: u.x, y: u.y, t0: T + 0.05 + i * 0.05, life: 0.9, dir: i % 2 ? -1 : 1, seed: 90 + i }); }
      Fx.ring({ x: mid[0], y: mid[1], t0: T, r0: 8, r1: 200, ry: 0.3, life: 0.6, tones: [DB_FL[0], DB_FL[2], DB_FL[3]] });
      Fx.kind('dbBurst', { x: mid[0], y: mid[1] - 30, w: 280, n: 80, t0: T, life: 1.6, seed: 71 });
      V.shake = { t0: T, amp: 6 };
    }
    if (due('db-chase', T0 + DB.dash2)) { const T = T0 + DB.dash2; Sfx.play('windB', T - t); Fx.dust({ x: DB_SPOT[0], y: DB_SPOT[1], dir: -1, n: 8, t0: T }); Fx.kind('fsTrail', { v: hv, t0: T, life: DB.pum[3] + 0.3 - DB.dash2, seed: 61 }); }
    // ---- the petals come down over the two of them: the heal
    const heal = blow('dbHeal');
    if (heal && live(heal) && due('db-heal', heal.L)) {
      const T = heal.L;
      Sfx.play('mend', T - t); Sfx.play('hpLull', T - t + 0.1);
      for (const u of [a.actor, p]) { const v = V.of(u); if (!v) continue; Fx.kind('dbMend', { v, t0: T + (u === p ? 0.05 : 0), life: 1.2, seed: u === p ? 5 : 9 }); Fx.ring({ x: u.x, y: u.y, t0: T, r0: 4, r1: 34, ry: 0.3, life: 0.5, tones: DB_SPARK }); }
      Fx.kind('dbShower', { x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y), w: 120, t0: T - 0.6, life: 2.2, n: 70, seed: 63 });
      HeroFx.flashes.push({ t0: T, life: 0.12, col: '#fff4d0', a: 0.1 });
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, c = this.hitOf(V, u), lv2 = this.lvl(T - a.t0);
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
    const tones = lv2 > 2.5 || d.dbPum != null ? [DB_FL[0], DB_FL[2], DB_FL[3]] : lv2 > 0.5 ? [DB_GOLD[4], EMB[4], EMB[3]] : [EMB[5], EMB[4], EMB[3]];
    if (d.dbHit != null || d.dbCut != null || d.dbPum != null || d.dbIn != null) {
      if (!hit) { const sw = a.dbSw && a.dbSw[b.i]; if (sw) sw.cold = true; Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.3, n: 3, speed: 60, t0: T, tones: ASH.slice(2) }); return; }
      const big = d.dbCut != null || d.dbPum != null;
      Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.4, n: big ? 14 : 7, speed: big ? 190 : 140, t0: T, tones });
      Fx.kind('flare', { x: c.x, y: c.y, r: big ? 22 : 12, ang: 30 * ((d.dbCut || 0) + (d.dbPum || 0) + 1), life: 0.2, t0: T });
      V.lights.push({ x: c.x, y: c.y, r: big ? 50 : 30, col: lv2 > 0.5 ? [255, 230, 170] : [255, 180, 110], a: big ? 0.4 : 0.25, t0: T, life: 0.15 });
      if (big) Fx.kind('dbBurst', { x: u.x, y: u.y - 6, w: 50, n: 22, t0: T, life: 1.0, seed: 40 + b.i, low: true });
      if (d.dbCut === 2 || d.dbPum != null) V.shake = { t0: T, amp: d.dbPum === 3 ? 5 : 2 };
      if (d.dbPum === 3) {
        for (const v of a.blows.length ? this.foes(V, this.scene()) : []) { const cc = this.hitOf(V, v); Fx.kind('flare', { x: cc.x, y: cc.y, r: 30, ang: 45, life: 0.26, t0: T + 0.03 }); if (FX_KINDS.cbPyre) Fx.kind('cbPyre', { x: v.x, y: v.y, t0: T + 0.05, life: 0.8, dir: -1, seed: 70 + b.i }); }
        Fx.ring({ x: u.x, y: u.y, t0: T, r0: 8, r1: 130, ry: 0.3, life: 0.5, tones: [DB_FL[0], DB_FL[2], DB_FL[3]] });
        HeroFx.flashes.push({ t0: T, life: 0.05, col: '#fff4d0', a: 0.16 });
      }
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
    if (!S || !S.ported || S.P.area !== 'flowerfield') return L;
    // (v0.70.2) inside the wave of light: dark shapes, lit all round the edge
    const n = DB_SKY.inside;
    if (n > 0) return Object.assign({}, L, { shade: Math.max(L.shade || 0, 0.62 * n), rimL: Math.max(L.rimL || 0, n), rimR: Math.max(L.rimR || 0, n) });
    if (!(k > 0)) return L;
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
  // (v0.70.1) his blade as her songs fill it: fire at first, then fire and light, then a full fire-light blade, longer
  // than the steel, a white heart down it and motes of light round it. Off while the beam is up; back, short and hot,
  // for the chase
  dbFireLight(q, e, u, dt, t) {
    const qs = t - e.T0;
    if (qs > DB.fin[3] && qs < DB.dash2) return;
    const E = pfEdge(View, e.v); if (!E) return;
    const chase = qs >= DB.dash2, L = chase ? 3 : DawnFx.lvl(qs), k = chase ? 1 : clamp(0.35 + 0.22 * L, 0, 1), f = Math.floor(t * 20);
    const dx = E.x1 - E.x0, dy = E.y1 - E.y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux, ext = chase ? 12 : 4 * L;
    const X1 = E.x1 + ux * ext, Y1 = E.y1 + uy * ext, ddx = X1 - E.x0, ddy = Y1 - E.y0, L2 = ddx * ddx + ddy * ddy || 1, r = 2.5 + 2.5 * k;
    const pad = 16, top = Math.round(16 + 30 * k);
    const x0 = Math.round(Math.min(E.x0, X1) - pad), x1 = Math.round(Math.max(E.x0, X1) + pad), y0 = Math.round(Math.min(E.y0, Y1) - top), y1 = Math.round(Math.max(E.y0, Y1) + 6);
    skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, y) => {
      const s = clamp(((x - E.x0) * ddx + (y - E.y0) * ddy) / L2, 0, 1), d = Math.hypot(x - (E.x0 + ddx * s), y - (E.y0 + ddy * s));
      return d < r ? k * 1.25 * (1 - d / r) * (0.65 + 0.5 * s) : 0;
    }, { len: 8 + 22 * k, seed: e.seed, t, wind: 0.04, wisp: 0.8, pal: L > 0.5 ? DB_FLB : undefined });
    if (L < 0.5) return;
    // the light: a white heart down the blade and past its tip, gold either side, brighter with each song
    const w = L > 2.5 ? 2 : L > 1.5 ? 1 : 0, Ln = Math.hypot(ddx, ddy);
    for (let s = 0; s < Ln; s++) {
      const x = E.x0 + ux * s, y = E.y0 + uy * s, taper = s > Ln - 6 ? (Ln - s) / 6 : 1;
      for (let j = -w - 1; j <= w + 1; j++) {
        const a = Math.abs(j); if (a > w * taper + 1) continue;
        if (a === w + 1 && (s + f) % 2) continue;
        q.fillStyle = a <= w * 0.5 * taper ? '#ffffff' : a <= w ? DB_LIGHT[1] : DB_LIGHT[3];
        q.fillRect(Math.round(x + nx * j), Math.round(y + ny * j), 1, 1);
      }
    }
    // motes of light drawn up round it
    const n = Math.round(4 + 6 * L);
    for (let i = 0; i < n; i++) { const ph = (t * 1.6 + hash2(i, 1, e.seed)) % 1, s = hash2(i, 2, e.seed) * Ln, o = (hash2(i, 3, e.seed) - 0.5) * 14; q.fillStyle = ph < 0.3 ? '#ffffff' : DB_LIGHT[2]; q.fillRect(Math.round(E.x0 + ux * s + nx * o), Math.round(E.y0 + uy * s + ny * o - ph * 14), 1, 1); }
  },
  // a song's end: a ribbon of light from her lantern to his sword, two strands wound round each other, gold and white,
  // shedding sparkles; it lands on the blade with a flash
  dbInfuse(q, e, u, dt, t) {
    const lv = e.lv, hv = e.hv; if (!lv || !hv || !lv.p || !hv.p) return;
    const a = View.bladeAt(lv), b = View.bladeAt(hv), cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - 50 - 10 * e.k;
    const head = clamp(dt / 0.35, 0, 1), tail = clamp((dt - 0.12) / 0.35, 0, 1), P = s => { const m = 1 - s; return [m * m * a.x + 2 * m * s * cx + s * s * b.x, m * m * a.y + 2 * m * s * cy + s * s * b.y]; };
    const N = 90;
    for (let i = 0; i <= N; i++) {
      const s = i / N; if (s > head || s < tail) continue;
      const [x, y] = P(s), [x2, y2] = P(Math.min(1, s + 0.01)), dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      // a soft band of light under the strands, then the two strands over it
      q.globalAlpha = 0.45; q.fillStyle = DB_LIGHT[2]; q.fillRect(Math.round(x + nx * -2), Math.round(y + ny * -2), 1, 1); q.fillRect(Math.round(x), Math.round(y), 1, 1); q.fillRect(Math.round(x + nx * 2), Math.round(y + ny * 2), 1, 1); q.globalAlpha = 1;
      for (const [ph, col] of [[0, '#ffffff'], [Math.PI, DB_GOLD[3]]]) { const o = Math.sin(s * 14 - dt * 20 + ph) * 5; q.fillStyle = col; q.fillRect(Math.round(x + nx * o), Math.round(y + ny * o), 2, 1); }
      if (hash2(i, Math.floor(t * 12), e.seed) < 0.06) { q.fillStyle = DB_PETAL[0]; q.fillRect(Math.round(x + (hash2(i, 3, e.seed) - 0.5) * 10), Math.round(y + 3 + (dt - 0.35 * s) * 20), 1, 1); }
    }
    if (head < 1) { const [x, y] = P(head); q.fillStyle = '#ffffff'; q.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); }
  },
  // the beam. Up off his sword into the sky while he holds (a column of light, a white heart, gold, a fringe of flame);
  // with his swing it comes down and goes out across the field as one huge wave of light, white at its heart, gold to
  // flame at its edges, streaks racing along it; then it thins to a line and is gone
  dbBeam(q, e, u, dt, t) {
    const E = pfEdge(View, e.v); if (!E) return;
    const f = Math.floor(t * 24);
    if (dt < e.cut + 0.06) {
      const g = smooth(clamp(dt / 1.2, 0, 1)), dx = E.x1 - E.x0, dy = E.y1 - E.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      const len = 30 + 420 * g, w = 2 + 10 * smooth(clamp(dt / e.cut, 0, 1));
      for (let s = 0; s < len; s++) {
        const x = E.x1 + ux * s, y = E.y1 + uy * s, wob = Math.sin(s * 0.15 - t * 30) * 0.8, ww = w + wob;
        for (let j = -Math.ceil(ww) - 3; j <= Math.ceil(ww) + 3; j++) {
          const a = Math.abs(j);
          let c;
          if (a <= ww * 0.35) c = '#ffffff'; else if (a <= ww * 0.7) c = DB_LIGHT[1]; else if (a <= ww) c = DB_LIGHT[3];
          else if (a <= ww + 3 && hash2(s >> 1, j + (f << 3), e.seed) < 0.5 * (1 - (a - ww) / 3)) c = (s + f) % 3 ? DB_FL[3] : DB_FL[4];
          else continue;
          q.fillStyle = c; q.fillRect(Math.round(x + nx * j), Math.round(y + ny * j), 1, 1);
        }
      }
      for (let i = 0; i < 20; i++) { const ph = (t * 2.4 + hash2(i, 1, e.seed)) % 1, s = ph * len, o = (hash2(i, 2, e.seed) - 0.5) * (w * 2 + 10); q.fillStyle = '#ffffff'; q.fillRect(Math.round(E.x1 + ux * s + nx * o), Math.round(E.y1 + uy * s + ny * o), 1, 2); }
      // the glow where it leaves the sword
      const R = 4 + w;
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y); if (d > R || (d > R * 0.6 && bayer((x + 32) & 7, (y + 32) & 7) > 0.5)) continue; q.fillStyle = d < R * 0.5 ? '#ffffff' : DB_LIGHT[2]; q.fillRect(Math.round(E.x1 + x), Math.round(E.y1 + y), 1, 1); }
      return;
    }
    // (v0.70.2, the user: "the excalibur should be a shockwave that extends much higher") the wave across the field: a
    // wall of light from the ground up past the top of the screen, a curved shock front leading it, streaks racing along
    // it; hidden while he is inside it (dbInside draws the inside)
    const s = dt - e.cut, run = e.end - e.cut, out = s > run - 0.3 ? clamp((run - s) / 0.3, 0, 1) : 1;
    if (e.X0 == null) { e.X0 = E.x1; e.Y0 = E.y1; }          // (where it left the sword: it stays there when he runs after it)
    const X0 = Math.round(e.X0), G = e.gy, XR = AW + LPAD, front = X0 + (XR - X0) * easeOut(clamp(s / 0.14, 0, 1));
    const Hm = (s < 0.18 ? lerp(30, 300, easeOut(s / 0.18)) : 300) * out;
    e.Hc = Hm; e.G = G;
    if (Hm < 2 || (dt > e.in0 && dt < e.in1)) return;
    const runs = [[0.3, '#ffffff'], [0.52, DB_LIGHT[1]], [0.72, DB_LIGHT[2]], [0.88, DB_LIGHT[3]], [1, DB_FL[3]]];
    for (let x = X0; x < front; x++) {
      const m = smooth(clamp((x - X0) / 70, 0, 1)), h = Hm * (0.12 + 0.88 * m) * (0.9 + 0.1 * Math.sin(x * 0.05 - s * 40));
      const lead = front - x < 34 ? Math.sqrt((front - x) / 34) : 1, hh = h / 2, cy = G + 4 - hh;
      // the bands, as runs top and bottom of the middle, narrowed toward the shock front
      for (let r = runs.length - 1; r >= 0; r--) {
        const w = Math.round(hh * runs[r][0] * lead); if (w < 1) continue;
        q.fillStyle = runs[r][1]; q.fillRect(x, Math.round(cy - w), 1, Math.min(2 * w, Math.round(G + 5 - (cy - w))));
      }
      // a ragged fringe of flame above it
      const top = Math.round(cy - hh * lead);
      for (let j = 1; j < 8; j++) if (hash2(x >> 1, j + Math.floor(t * 24) * 9, e.seed) < 0.5 * (1 - j / 8)) { q.fillStyle = (x + j) % 3 ? DB_FL[3] : DB_FL[4]; q.fillRect(x, top - j, 1, 1); }
    }
    // the shock front: a bright curved edge
    for (let j = -Math.round(Hm); j <= 4; j++) { const k = (j + Hm / 2) / (Hm / 2 + 1), x = Math.round(front - 30 * k * k); if (x < X0) continue; q.fillStyle = '#ffffff'; q.fillRect(x, Math.round(G + 4 + j - 0), 2, 1); }
    // streaks racing along it
    for (let i = 0; i < 40; i++) {
      const ph = (s * (2 + hash2(i, 1, e.seed) * 2) + hash2(i, 2, e.seed)) % 1, x = X0 + 40 + ph * (front - X0 - 40), y = G + 4 - hash2(i, 3, e.seed) * Hm * 0.95, ln = 10 + hash2(i, 4, e.seed) * 34;
      if (x > front) continue;
      q.fillStyle = hash2(i, 5, e.seed) < 0.5 ? DB_GOLD[3] : '#ffffff';
      q.fillRect(Math.round(x - ln), Math.round(y), Math.round(ln), 1);
    }
  },
  // (v0.70.2) inside the wave, where he goes after it: the whole stage gone to light, white at the heart and gold at
  // the edges, streaks of it racing past, petals blown through; everyone in it a dark shape with a burning edge
  // (the silhouette in Light.at, DB_SKY.inside). A floor effect: they are drawn over it
  dbInside(q, e, u, dt, t) {
    const k = clamp(dt / 0.1, 0, 1) * clamp((e.life - dt) / 0.12, 0, 1); if (k <= 0) return;
    const x0 = -LPAD - 40, x1 = AW + LPAD + 40, y0 = -200, y1 = AH + 120, f = Math.floor(t * 30);
    q.globalAlpha = k;
    const bands = [['#7a2c16', 0], ['#a8461e', 0.18], ['#d06a28', 0.34], ['#e89440', 0.44], ['#f6c070', 0.5]];          // warm, not white, so the shapes in it read
    for (let y = y0; y < y1; y += 2) {
      const m = Math.abs((y - e.cy) / 150), c = m > 1 ? bands[0][0] : m > 0.66 ? bands[1][0] : m > 0.4 ? bands[2][0] : m > 0.18 ? bands[3][0] : bands[4][0];
      q.fillStyle = c; q.fillRect(x0, y, x1 - x0, 2);
    }
    // streaks racing through it, left to right, fast
    for (let i = 0; i < 120; i++) {
      const sp = 900 + hash2(i, 1, e.seed) * 900, ph = (dt * sp / (x1 - x0) + hash2(i, 2, e.seed)) % 1, x = x0 + ph * (x1 - x0), y = e.cy + (hash2(i, 3, e.seed) - 0.5) * 380, ln = 20 + hash2(i, 4, e.seed) * 70;
      const m = Math.abs((y - e.cy) / 170);
      q.fillStyle = m < 0.4 ? '#fffbe8' : hash2(i, 5, e.seed) < 0.4 ? DB_LIGHT[3] : '#ffe8a8';
      q.fillRect(Math.round(x - ln), Math.round(y), Math.round(ln), hash2(i, 6, e.seed) < 0.2 ? 2 : 1);
    }
    // petals blown through
    for (let i = 0; i < 60; i++) {
      const ph = (dt * (0.8 + hash2(i, 1, e.seed + 3)) + hash2(i, 2, e.seed + 3)) % 1, x = x0 + ph * (x1 - x0), y = e.cy + (hash2(i, 3, e.seed + 3) - 0.5) * 300 + Math.sin(dt * 6 + i) * 10, fl = (f + i) % 3;
      q.fillStyle = DB_PETAL[3]; q.fillRect(Math.round(x), Math.round(y) + 1, 2, 1); q.fillStyle = fl ? DB_PETAL[0] : DB_PETAL[2]; q.fillRect(Math.round(x), Math.round(y), 2, 1);
    }
    q.globalAlpha = 1;
  },
  // the petals: called up off the field round the beam, wound round it and climbing while he holds; with his swing they
  // go out spinning round the wave; then they drift down
  dbHelix(q, e, u, dt, t) {
    const E = pfEdge(View, e.v); if (!E) return;
    const pos = (i, qs) => {
      const ph = (i % 3) * TAU / 3 + (hash2(i, 1, e.seed) - 0.5) * 0.35, s0 = (i / e.n + hash2(i, 2, e.seed) * 0.012) % 1, r = 22 + hash2(i, 3, e.seed) * 5, st = hash2(i, 4, e.seed) * 0.6;          // three strands, wound round it
      if (qs < e.cut + 0.05) {
        const along = ((s0 + qs * 0.2) % 1) * 150, th = ph + qs * 5 + along * 0.08, ax = E.x1, ay = E.y1;
        const hx = ax + Math.cos(th) * (r + along * 0.04), hy = ay - along + Math.sin(th) * 4, depth = Math.sin(th);
        const kin = clamp((qs - st) / 0.55, 0, 1);
        if (kin < 1) { const m = easeOut(kin); return [lerp(e.lx, hx, m), lerp(e.ly, hy, m) - Math.sin(m * Math.PI) * 30, 1, 1, true]; }
        return [hx, hy, depth, 1, false];
      }
      const X0 = e.beam && e.beam.X0 != null ? e.beam.X0 : E.x1, len = AW + LPAD - X0, sB = Math.min(qs, e.end) - e.cut - 0.05;
      const B = e.beam || {}, Hh = (B.Hc || 80) / 2, cyB = (B.G || e.y + 26) + 4 - Hh, x = X0 + ((s0 + sB * 1.4) % 1) * len, th = ph + x * 0.03 - sB * 14, y = cyB + Math.cos(th) * (Hh + 6 + r * 0.3);
      if (qs < e.end) return [x, y, Math.sin(th), 1, false];
      const sC = qs - e.end;
      return [x + Math.sin(sC * 2 + i) * 10 - sC * 10, y + sC * sC * 20 + sC * 16, 1, 1 - sC / 1.3, true];
    };
    if (dt > e.in0 && dt < e.in1) return;          // (he is inside it: dbInside has its own petals)
    const f = Math.floor(t * 10);
    // the back ones first (behind the beam's heart they are dim), with a short pink trail along the way each is going
    for (const back of [true, false]) for (let i = 0; i < e.n; i++) {
      const [x, y, depth, a, loose] = pos(i, dt); if (a <= 0 || (depth < -0.2) !== back) continue;
      if (a < 1 && hash2(i, 9, e.seed) > a) continue;
      if (!loose) for (let k = 1; k <= 3; k++) { const [px, py] = pos(i, dt - k * 0.018); q.fillStyle = back ? DB_PETAL[3] : k === 1 ? DB_PETAL[2] : DB_PETAL[3]; q.fillRect(Math.round(px), Math.round(py), 1, 1); }
      const fl = (f + i) % 3, X = Math.round(x), Y = Math.round(y);
      if (back) { q.fillStyle = DB_PETAL[3]; q.fillRect(X, Y, 2, 1); continue; }
      if (i % 9 === 0) { q.fillStyle = DB_GOLD[1]; q.fillRect(X, Y + 1, 2, 1); q.fillStyle = DB_GOLD[3]; q.fillRect(X, Y, 2, 1); continue; }
      if (fl === 0) { q.fillStyle = DB_PETAL[3]; q.fillRect(X, Y + 1, 2, 1); q.fillRect(X + 1, Y, 1, 1); q.fillStyle = '#ffffff'; q.fillRect(X, Y, 1, 1); q.fillStyle = DB_PETAL[1]; q.fillRect(X - 1, Y, 1, 1); }
      else if (fl === 1) { q.fillStyle = DB_PETAL[3]; q.fillRect(X - 1, Y + 1, 3, 1); q.fillStyle = DB_PETAL[0]; q.fillRect(X - 1, Y, 3, 1); }
      else { q.fillStyle = DB_PETAL[3]; q.fillRect(X + 1, Y, 1, 2); q.fillStyle = DB_PETAL[1]; q.fillRect(X, Y, 1, 2); }
    }
  },
  // petals coming down over the two of them as she heals them, turning as they fall, settling and fading
  dbShower(q, e, u, dt, t) {
    for (let i = 0; i < e.n; i++) {
      const st = hash2(i, 1, e.seed) * 0.8, k = dt - st; if (k < 0) continue;
      const x = e.x + (hash2(i, 2, e.seed) - 0.5) * e.w + Math.sin(k * 3 + i) * 6, y = Math.min(e.y + (hash2(i, 3, e.seed) - 0.5) * 6, e.y - 110 + k * 55);
      if (u > 0.8 && hash2(i, 4, e.seed) < (u - 0.8) * 5) continue;
      const fl = Math.floor(t * 8 + i) % 3;
      q.fillStyle = i % 10 === 0 ? DB_GOLD[3] : DB_PETAL[fl === 2 ? 2 : fl];
      q.fillRect(Math.round(x), Math.round(y), fl === 0 ? 2 : 1, 1);
    }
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
