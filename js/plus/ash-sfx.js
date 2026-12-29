'use strict';
// THE SOUNDS OF ASH'S FIRE, AGAIN (2026-12-29, docs/plan/91-every-move-again-ash.md). The user: "the ash fire that ends sooner, i mean the sfx", and "make sure the sounds are
// varied and cooler". What was wrong: every finisher of his ended on the same three sounds (a 1.4 s roar, a ringing tone, a low hum half a second later), whatever the move was,
// and nearly every hit of his was the same two recordings (`fire` and `blast`) slowed down, so they also ran long. Now:
//   each recording starts at its punch, so the sound lands with the sword, and it's shaped (rec): it's told when it has to be gone, and its brightness moves while it plays
//   each move's fire is a different thing: a column going up, a whip, a wheel, hot iron, wings, a door blown open
//   the last hit of a move is one short knock (asEnd) and the move's own sound. No roar is left lying over his way home
// (The words of a sound, g r at len lp …, are in js/plus/rec.js.)
// ?ash=old, or ?ashsfx=old: as it was.
if (typeof SOUNDS !== 'undefined' && typeof Rec !== 'undefined' && !(typeof location !== 'undefined' && /[?&]ash(sfx)?=old/.test(location.search))) (function ashSfx() {
  const rec = Rec.play, snd = Rec.set, per = Rec.per;
  const knock = (S, t, f = 120, g = 0.5, d = 0.18) => { S.thump(t, { f0: f, f1: f * 0.3, dur: d, gain: g }); S.burst(t, { dur: 0.02, f: 5200, type: 'highpass', gain: 0.16 * g * 2 }); };

  // ---------------------------------------------------------------- the last hit of any move: one knock, gone in a quarter of a second
// (six of them: what the last hit is made of. Earth coming up, the iron of the sword, something breaking, a body, the ground going off, and steam)
  const ENDS = {
    earth: [[['impact', { g: 0.62, r: 0.86, len: 0.3, lp: 7000, lp2: 500, air: 0.5 }], ['stone', { g: 0.5, r: 0.8, len: 0.3 }], ['gravel', { g: 0.15, r: 1.05, at: 0.05, hold: 0.45, len: 0.5, lp: 3600, lp2: 900 }]], [104, 27, 0.3]],
    iron: [[['anvil', { g: 0.5, r: 0.62, len: 0.34, lp: 5200, lp2: 900 }], ['chop', { g: 0.7, r: 0.8, len: 0.24 }], ['clang', { g: 0.2, r: 0.8, at: 0.05, hold: 0.45, len: 0.55, lp: 4600, lp2: 1200 }]], [132, 34, 0.22]],
    crack: [[['timber', { g: 0.8, r: 0.9, len: 0.24 }], ['break', { g: 0.5, r: 0.9, len: 0.34, lp: 8000, lp2: 900 }], ['embers', { g: 0.2, r: 1.3, at: 0.05, hold: 0.45, len: 0.5 }]], [118, 30, 0.24]],
    body: [[['punch', { g: 0.8, r: 0.72, len: 0.34 }], ['splat', { g: 0.4, r: 0.7 }], ['blade', { g: 0.36, r: 0.9, len: 0.24 }], ['fire', { g: 0.16, r: 0.9, at: 0.05, hold: 0.45, len: 0.45, lp: 2200, lp2: 500 }]], [148, 32, 0.26]],
    blast: [[['blast', { g: 0.8, r: 0.86, len: 0.42, lp: 6000, lp2: 260, air: 0.5 }], ['drumskin', { g: 0.5, r: 0.5, len: 0.2 }], ['embers', { g: 0.24, r: 1.1, at: 0.05, hold: 0.45, len: 0.6, lp: 5000, lp2: 1200 }]], [92, 23, 0.36]],
    steam: [[['steamjet', { g: 0.8, r: 0.8, len: 0.3 }], ['impact', { g: 0.44, r: 1, len: 0.24, lp: 4000, lp2: 400 }], ['hiss', { g: 0.2, r: 1.1, at: 0.05, hold: 0.45, len: 0.5, lp: 8000, lp2: 2400 }]], [112, 29, 0.26]],
  }, END = { heroChain: 'iron', quickSlash: 'body', risingEmber: 'earth', heartfire: 'blast', cinderWheel: 'iron', searBrand: 'steam', blazingRush: 'crack', phoenixSpiral: 'body', sunbreaker: 'blast', backdraft: 'body', wildfire: 'crack', firebreak: 'earth', hearthguard: 'iron', runawayBlade: 'iron', ashfall: 'earth', splitSecond: 'steam' };
  SOUNDS.asEnd = (S, t) => { const [L, [f0, f1, dur]] = ENDS[END[Rec.act()] || 'earth']; S.thump(t, { f0, f1, dur, gain: 0.52 }); S.burst(t, { dur: 0.028, f: 4600, type: 'highpass', gain: 0.22 }); for (const [id, o] of L) rec(S, t, id, o); };
  // the breath before it, no longer the same fourteen times: air drawn along the blade (a), a hum climbing (b), sparks gathering (c), the fire going in backwards (d)
  const PULL = { heroChain: 'b', quickSlash: 'a', risingEmber: 'a', heartfire: 'b', cinderWheel: 'c', searBrand: 'c', blazingRush: 'a', phoenixSpiral: 'd', sunbreaker: 'b', backdraft: 'd', wildfire: 'd', firebreak: 'b', hearthguard: 'c' };
  SOUNDS.asPull = (S, t, a = {}) => { const d = clamp(a.d || 0.4, 0.12, 0.9), w = PULL[a.id] || 'b';
    if (w === 'a') { S.swell(t, d, { f0: 900, f1: 6400, gain: 0.17 }); S.scrape(t, { dur: d, f0: 1400, f1: 4600, q: 7, gain: 0.035, flutter: 48, peak: 0.95 }); }
    if (w === 'b') { S.swell(t, d, { f0: 160, f1: 1900, gain: 0.2 }); S.tone(t, d, { type: 'triangle', f0: 62, f1: 124, gain: 0.13, attack: d * 0.9 }); }
    if (w === 'c') { S.swell(t, d, { f0: 2600, f1: 8200, gain: 0.08 }); for (let i = 0; i < 9; i++) { const u = 1 - (1 - i / 9) ** 1.7; S.burst(t + d * u, { dur: 0.018, f: 2600 + 700 * ((i * 5) % 7), q: 2.4, gain: 0.05 + 0.012 * i, pan: i % 2 ? 0.4 : -0.4 }); } }
    if (w === 'd') { S.swell(t, d, { f0: 300, f1: 3400, gain: 0.2 }); S.swish(t, { dur: d, f0: 400, fp: 2600, f1: 3600, q: 0.8, gain: 0.12, peak: 0.95, pan: 0.5 }); } };

  // ---------------------------------------------------------------- his attack: steel, steel with a flame on it, the chop, and a column going up
  snd('aaSteel', [[['slice', 'slash'], { g: 0.5, r: 1.34, len: 0.16 }], ['ting', { g: 0.16, r: 1.6, len: 0.22 }]]);
  snd('aaSteel2', [[['slash', 'slice'], { g: 0.52, r: 1.08, len: 0.18 }], ['cape', { g: 0.4, r: 1.5, len: 0.2, hp: 500 }]]);
  snd('aaChop', [['chop', { g: 0.66, r: 0.8, len: 0.2 }], ['fire', { g: 0.44, r: 1.25, len: 0.24, lp: 6000, lp2: 700 }], ['body', { g: 0.5, r: 0.66, len: 0.2 }]]);
  snd('aaPillar', [['fire', { g: 0.7, r: 0.7, r2: 1.7, len: 0.42, lp: 900, lp2: 9000 }], ['blast', { g: 0.5, r: 0.94, len: 0.24, lp: 3000, lp2: 300 }], ['cape', { g: 0.4, r: 0.8, r2: 1.4, at: 0.05, len: 0.34 }]]);
  // Quickstep: a line as thin as a hair, and what's behind it coming out of the cut
  snd('aaLine', [['slice', { g: 0.6, r: 0.82, len: 0.18, hp: 900 }], ['ting', { g: 0.34, r: 0.92, len: 0.3 }]]);
  snd('aaOpen', [['slash', { g: 0.64, r: 0.62, len: 0.26, lp: 9000, lp2: 1400 }], ['ting', { g: 0.3, r: 0.6, len: 0.4 }], ['gust', { g: 0.36, r: 1.5, at: 0.03, len: 0.26, lp: 5000, lp2: 700 }]], (S, t) => knock(S, t, 130, 0.32));
  // Rising Ember: licks on the way up, a log split, and the whip
  snd('aaTongue', [['cape', { g: 0.62, r: 1.05, r2: 1.5, len: 0.26 }], ['fire', { g: 0.4, r: 1.3, len: 0.26, lp: 5000, lp2: 900 }]]);
  snd('aaSplit', [['timber', { g: 0.66, r: 0.9, len: 0.3 }], ['chop', { g: 0.6, r: 0.74, len: 0.2 }], ['fire', { g: 0.4, r: 1.3, at: 0.02, len: 0.24, lp: 4200, lp2: 600 }]], (S, t) => knock(S, t, 130, 0.42));
  snd('aaWhip', [['whip', { g: 0.95, r: 0.82, len: 0.24 }], ['snap', { g: 0.6, r: 0.8, len: 0.12 }], ['hiss', { g: 0.3, r: 1.3, at: 0.03, len: 0.26, hp: 1800 }]], (S, t) => { S.swish(t, { dur: 0.22, f0: 900, fp: 6200, f1: 2600, q: 1.2, gain: 0.16, peak: 0.25, pan: 0.6 }); });
  per('aaPillar', { risingEmber: [[['cape', { g: 0.7, r: 0.7, r2: 1.7, len: 0.36 }], ['fire', { g: 0.5, r: 1, r2: 1.7, len: 0.34, lp: 1800, lp2: 9000 }]], (S, t) => { S.swish(t, { dur: 0.3, f0: 500, fp: 2600, f1: 5200, q: 1, gain: 0.18, peak: 0.7, pan: 0.2 }); }] });
  // Cinder Wheel: a ring drawn on the floor, and a wheel of stone and coals rolling off to one side, each turn a knock
  snd('aaRing', [['fire', { g: 0.5, r: 1.1, len: 0.34, lp: 1200, lp2: 5000, pan: -0.6, pan2: 0.6, lick: 13 }], ['drag', { g: 0.3, r: 1.5, len: 0.3 }]]);
  snd('aaWheel', [['stone', { g: 0.6, r: 0.66, len: 0.3 }], ['gravel', { g: 0.5, r: 0.9, r2: 1.3, len: 0.5, pan: -0.2, pan2: 0.8, lick: 17, lick2: 10 }], ['fire', { g: 0.5, r: 0.9, len: 0.44, lp: 2400, lp2: 800, pan: -0.2, pan2: 0.8, lick: 17, lick2: 10 }]], (S, t) => { for (let i = 0; i < 4; i++) S.thump(t + 0.04 + i * 0.085, { f0: 120 - 12 * i, f1: 46, dur: 0.07, gain: 0.34 - 0.07 * i, pan: -0.2 + 0.3 * i }); });
  // Heartfire: the beat, and a chest full of fire let out in one breath
  SOUNDS.aaBeat = (S, t, k = 1) => { rec(S, t, 'drumskin', { g: 0.5 * k, r: 0.62, len: 0.2, lp: 900 }); S.thump(t, { f0: 84, f1: 34, dur: 0.17, gain: 0.6 * k }); S.thump(t + 0.13, { f0: 66, f1: 30, dur: 0.18, gain: 0.36 * k }); };
  snd('aaCone', [['blast', { g: 0.76, r: 0.78, len: 0.34, lp: 5200, lp2: 260 }], ['drumskin', { g: 0.8, r: 0.5, len: 0.34 }], ['fire', { g: 0.5, r: 0.8, len: 0.36, a: 0.05, lp: 3400, lp2: 500, pan: 0, pan2: 0.5 }]]);
  // Searing Brand: hot iron. It clinks, and it hisses, and the hiss closes
  snd('aaSear', [['hiss', { g: 0.55, r: 1.1, len: 0.28, lp: 9000, lp2: 2400 }], ['clack', { g: 0.4, r: 1.3, len: 0.1 }]]);
  snd('aaBrand', [['clang', { g: 0.5, r: 0.62, len: 0.3, lp: 4200, lp2: 700 }], ['steamjet', { g: 0.6, r: 0.9, len: 0.44, lp: 9000, lp2: 1100 }], ['hiss', { g: 0.44, r: 0.7, at: 0.03, len: 0.42, lp: 8000, lp2: 1500 }]], (S, t) => knock(S, t, 110, 0.4));

  // ---------------------------------------------------------------- Blazing Rush: across, back across, and the crossing goes off left and right
  snd('abCross', [[['slash', 'slice'], { g: 0.6, r: 0.94, len: 0.2, pan: -0.6, pan2: 0.7 }], ['gust', { g: 0.4, r: 1.6, len: 0.22, pan: -0.6, pan2: 0.7 }], ['fire', { g: 0.3, r: 1.5, at: 0.02, len: 0.2, hp: 700 }]]);
  snd('abLit', [['flint', { g: 0.7, r: 0.9, len: 0.2 }], ['fire', { g: 0.5, r: 1.1, at: 0.03, len: 0.28, lp: 900, lp2: 5200 }]]);
  snd('abBurst', [['slash', { g: 0.56, r: 0.7, len: 0.2, pan: -0.7, pan2: 0.3 }], ['slice', { g: 0.5, r: 0.76, at: 0.05, len: 0.2, pan: 0.7, pan2: -0.3 }], ['blast', { g: 0.6, r: 1.2, at: 0.05, len: 0.26, lp: 7000, lp2: 500 }]], (S, t) => knock(S, t + 0.05, 120, 0.4));
  // things coming down: a body (his own landing), the bird, slabs
  snd('abFall', [['chop', { g: 0.6, r: 0.66, len: 0.18 }], ['stone', { g: 0.44, r: 0.86, at: 0.02, len: 0.26 }]], (S, t) => { S.thump(t, { f0: 104, f1: 30, dur: 0.22, gain: 0.5 }); });
  per('abFall', { phoenixSpiral: [[['feathers', { g: 0.5, r: 0.8, len: 0.3 }], ['impact', { g: 0.6, r: 0.7, len: 0.26, lp: 5000, lp2: 300 }], ['gravel', { g: 0.3, r: 1.1, at: 0.04, len: 0.24 }]], (S, t) => knock(S, t, 112, 0.46)], wildfire: [[['timber', { g: 0.5, r: 0.76, len: 0.32 }], ['impact', { g: 0.5, r: 0.62, len: 0.28 }]], (S, t) => knock(S, t, 96, 0.4)] });
  // Phoenix Spiral: round and round and higher, then two wingbeats and the cry
  snd('abClimb', [['cape', { g: 0.5, r: 1.3, r2: 1.8, len: 0.22, pan: -0.4, pan2: 0.4 }], ['fire', { g: 0.4, r: 1.5, len: 0.2, hp: 500 }]]);
  snd('abBird', [['flap', { g: 0.8, r: 0.6, len: 0.26, lp: 5000 }], ['flap', { g: 0.6, r: 0.7, at: 0.2, len: 0.24, lp: 5000 }], ['fire', { g: 0.6, r: 0.8, r2: 1.5, len: 0.42, lp: 1500, lp2: 8000 }], ['impact', { g: 0.6, r: 0.8, len: 0.2 }]]);
  snd('abUp', [['gust', { g: 0.5, r: 0.9, r2: 1.6, len: 0.4, lp: 1500, lp2: 8000 }], ['cape', { g: 0.4, r: 0.9, r2: 1.4, len: 0.36 }]]);
  // Sunbreaker: a sun you can hear humming. It lands like a gong hit with a fist, and the gong is stopped by hand
  snd('abSun', [['drumskin', { g: 0.8, r: 0.56, len: 0.3 }], ['fire', { g: 0.5, r: 0.66, len: 0.36, lp: 1200, lp2: 400 }]], (S, t) => { S.thump(t, { f0: 84, f1: 28, dur: 0.32, gain: 0.5 }); });
  snd('abSunUp', [['bell', { g: 0.5, r: 0.4, len: 0.5, lp: 3000, lp2: 300 }], ['blast', { g: 0.8, r: 0.6, len: 0.44, lp: 6000, lp2: 200 }], ['drumskin', { g: 0.8, r: 0.42, len: 0.4 }], ['impact', { g: 0.5, r: 0.6, len: 0.24 }]], (S, t) => { S.thump(t, { f0: 76, f1: 23, dur: 0.46, gain: 0.6 }); });
  per('abCross', { backdraft: [[['slice', { g: 0.6, r: 0.8, len: 0.18, lp: 5000 }], ['drag', { g: 0.3, r: 1.7, len: 0.18 }]]] });
  // Backdraft: a door blown off. All of it in the first tenth, then nothing
  snd('abOut', [['blast', { g: 1, r: 0.72, len: 0.34, lp: 9000, lp2: 160 }], ['impact', { g: 0.8, r: 0.6, len: 0.22 }], ['timber', { g: 0.5, r: 0.7, at: 0.02, len: 0.26 }], ['gust', { g: 0.5, r: 1.1, at: 0.02, len: 0.32, lp: 6000, lp2: 300 }]], (S, t) => { S.thump(t, { f0: 92, f1: 22, dur: 0.38, gain: 0.7 }); });
  per('abOut', { firebreak: [[['stone', { g: 0.8, r: 0.6, len: 0.3 }], ['timber', { g: 0.6, r: 0.62, len: 0.34 }], ['blast', { g: 0.6, r: 0.8, len: 0.26, lp: 3000, lp2: 200 }]], (S, t) => { S.thump(t, { f0: 98, f1: 26, dur: 0.34, gain: 0.62 }); }] });
  // Wildfire: it runs along the ground, catching on one after another, left to right
  snd('abRun', [['embers', { g: 0.6, r: 1.6, len: 0.4, pan: -0.6, pan2: 0.6 }], ['gust', { g: 0.4, r: 1.7, len: 0.38, pan: -0.6, pan2: 0.6 }]]);
  snd('abFront', [['fire', { g: 0.8, r: 0.8, len: 0.46, lp: 7000, lp2: 500, pan: -0.5, pan2: 0.6 }], ['gust', { g: 0.5, r: 0.8, len: 0.44, lp: 4000, lp2: 400, pan: -0.5, pan2: 0.6 }]], (S, t) => { S.thump(t, { f0: 98, f1: 27, dur: 0.3, gain: 0.5 }); for (let i = 0; i < 7; i++) S.burst(t + 0.02 + i * 0.045, { dur: 0.03, f: 900 + 420 * ((i * 3) % 5), q: 1.1, gain: 0.2 - 0.018 * i, pan: -0.6 + 0.2 * i }); });
  per('abClimb', { wildfire: [[['fire', { g: 0.5, r: 1.2, len: 0.24, lp: 3400, lp2: 900 }], ['timber', { g: 0.4, r: 1.3, len: 0.18 }]]] });
  // Firebreak: the ground grinding open, fire standing up in it
  snd('abSeam', [['stone', { g: 0.6, r: 0.62, len: 0.34 }], ['drag', { g: 0.44, r: 0.8, len: 0.36 }], ['gravel', { g: 0.3, r: 0.8, at: 0.03, len: 0.3 }]]);
  per('abFront', { firebreak: [[['steamjet', { g: 0.6, r: 0.7, r2: 1.1, len: 0.44, lp: 6000, lp2: 900 }], ['fire', { g: 0.6, r: 0.9, r2: 1.4, len: 0.4, lp: 900, lp2: 5000 }]]] });
  // Hearthguard: a fire laid in a grate, a poker, an iron door
  snd('abHearth', [['timber', { g: 0.4, r: 1.1, len: 0.22 }], ['fire', { g: 0.44, r: 0.8, len: 0.44, lp: 1600, lp2: 600 }], ['embers', { g: 0.4, r: 1.1, len: 0.4 }]]);
  snd('abCrest', [['anvil', { g: 0.3, r: 0.7, len: 0.34, lp: 5000, lp2: 900 }], ['fire', { g: 0.5, r: 1, len: 0.32, lp: 900, lp2: 3600 }]], (S, t) => { S.tone(t, 0.3, { type: 'triangle', f0: 392, f1: 587, gain: 0.05, attack: 0.03 }); });
  snd('abWard', [['ting', { g: 0.26, r: 0.8, len: 0.26 }], ['cape', { g: 0.3, r: 1.4, len: 0.16 }]]);
  per('abBurst', { hearthguard: [[['anvil', { g: 0.44, r: 0.56, len: 0.34, lp: 4000, lp2: 500 }], ['blast', { g: 0.6, r: 0.9, len: 0.3, lp: 4000, lp2: 300 }]], (S, t) => knock(S, t, 104, 0.42)] });

  // ---------------------------------------------------------------- his ultimates: the big ones may ring, but not over the next thing
  snd('auGrow', [['fire', { g: 0.4, r: 1.1, r2: 1.6, len: 0.32, lp: 900, lp2: 6000 }], ['ting', { g: 0.24, r: 0.66, len: 0.34 }]]);
  snd('auFull', [['drumskin', { g: 0.5, r: 0.6, len: 0.26 }], ['ting', { g: 0.34, r: 0.44, len: 0.5 }], ['fire', { g: 0.44, r: 0.9, at: 0.02, len: 0.32, lp: 3000, lp2: 800 }]]);
  snd('auCut', [[['blade', 'chop'], { g: 0.6, r: 1.05, len: 0.24, pan: -0.5, pan2: 0.5 }], ['flap', { g: 0.34, r: 1.3, len: 0.2 }], ['metal', { g: 0.3, r: 0.8, len: 0.2 }]]);
  snd('auSlam', [['chop', { g: 0.8, r: 0.56, len: 0.26 }], ['stone', { g: 0.6, r: 0.64, at: 0.02, len: 0.34 }], ['blast', { g: 0.7, r: 0.7, len: 0.34, lp: 6000, lp2: 220 }]], (S, t) => { S.thump(t, { f0: 98, f1: 25, dur: 0.38, gain: 0.7 }); });
  snd('auOut', [['hiss', { g: 0.24, r: 0.8, len: 0.4, lp: 7000, lp2: 1600 }]]);
  snd('auStand', [['fire', { g: 0.6, r: 0.66, r2: 1.1, len: 0.5, lp: 700, lp2: 4200 }], ['gravel', { g: 0.34, r: 0.8, len: 0.3 }], ['cape', { g: 0.4, r: 0.6, at: 0.1, len: 0.4 }]]);
  snd('auLeap', [['cape', { g: 0.6, r: 0.9, len: 0.28 }], ['gust', { g: 0.5, r: 1.2, len: 0.32 }]]);
  snd('auPair', [['slash', { g: 0.56, r: 0.92, len: 0.2, pan: -0.7, pan2: 0.2 }], ['slice', { g: 0.54, r: 0.8, at: 0.045, len: 0.2, pan: 0.7, pan2: -0.2 }], ['cape', { g: 0.34, r: 1.3, at: 0.02, len: 0.2 }]]);
  snd('auWhorl', [['chop', { g: 0.76, r: 0.6, len: 0.24 }], ['gust', { g: 0.6, r: 0.8, len: 0.46, pan: -0.8, pan2: 0.8, lick: 9, lick2: 15 }], ['blast', { g: 0.8, r: 0.66, len: 0.4, lp: 7000, lp2: 240 }]], (S, t) => { S.thump(t, { f0: 94, f1: 24, dur: 0.42, gain: 0.7 }); });
  snd('auGone', [['wind', { g: 0.5, r: 0.8, len: 0.5, lp: 3000, lp2: 400 }], ['embers', { g: 0.4, r: 1, len: 0.42 }]]);
  // the one more hit of each: the sword of light, the giant's one cut, the furnace
  snd('afSpark', [['ting', { g: 0.3, r: 0.95, len: 0.3 }], ['flint', { g: 0.3, r: 1.3, len: 0.14 }]]);
  snd('afFlick', [['slice', { g: 0.36, r: 1.4, len: 0.12 }], ['ting', { g: 0.28, r: 1.3, len: 0.3 }]]);
  snd('afSword', [['blade', { g: 0.9, r: 0.56, len: 0.4 }], ['blast', { g: 0.95, r: 0.62, len: 0.5, lp: 9000, lp2: 240 }], ['ting', { g: 0.5, r: 0.5, len: 0.7 }], ['impact', { g: 0.7, r: 0.56, len: 0.3 }]], (S, t) => { S.thump(t, { f0: 112, f1: 24, dur: 0.5, gain: 0.8 }); });
  snd('afJoin', [['fire', { g: 0.7, r: 0.9, r2: 1.5, len: 0.36, lp: 1200, lp2: 8000 }], ['blade', { g: 0.4, r: 0.7, len: 0.4 }], ['drumskin', { g: 0.6, r: 0.6, len: 0.24 }]]);
  snd('afGiant', [['fire', { g: 0.7, r: 0.52, r2: 0.9, len: 0.7, lp: 500, lp2: 3600 }], ['wind', { g: 0.4, r: 0.55, len: 0.6 }], ['cape', { g: 0.5, r: 0.46, at: 0.12, len: 0.5 }]]);
  snd('afGiantCut', [['sweep', { g: 0.8, r: 0.6, len: 0.4, pan: -0.8, pan2: 0.8 }], ['chop', { g: 0.9, r: 0.44, len: 0.34 }], ['blast', { g: 0.9, r: 0.56, at: 0.01, len: 0.55, lp: 7000, lp2: 180 }], ['impact', { g: 0.7, r: 0.5, len: 0.3 }]], (S, t) => { S.thump(t, { f0: 96, f1: 22, dur: 0.56, gain: 0.8 }); });
  snd('fuBurst', [['blast', { g: 1, r: 0.52, len: 0.66, lp: 9000, lp2: 160 }], ['stone', { g: 0.9, r: 0.6, at: 0.02, len: 0.4 }], ['timber', { g: 0.6, r: 0.56, at: 0.03, len: 0.44 }], ['impact', { g: 0.8, r: 0.5, len: 0.34 }]], (S, t) => { S.thump(t, { f0: 100, f1: 20, dur: 0.66, gain: 0.9 }); S.debris(t + 0.08, 9, 0.5, 500, 2200, 0.06); });

  // ---------------------------------------------------------------- Last Ember going out, and Furnace Heart's walls: these were recordings played slowly to their end (three seconds of embers after the cut)
  snd('afSink', [['hiss', { g: 0.4, r: 0.8, len: 0.3, lp: 7000, lp2: 1400 }], ['body', { g: 0.5, r: 0.66, len: 0.2 }]], (S, t) => { S.thump(t, { f0: 96, f1: 42, dur: 0.18, gain: 0.3 }); });
  snd('afFall', [['embers', { g: 0.4, r: 1.2, a: 0.05, hold: 0.1, len: 0.6, lp: 5200, lp2: 900 }]]);
  snd('afPlant', [['chop', { g: 0.8, r: 0.66, len: 0.26 }], ['stone', { g: 0.6, r: 0.74, len: 0.3 }], ['blade', { g: 0.3, r: 0.8, at: 0.01, len: 0.3 }]], (S, t) => { S.thump(t, { f0: 112, f1: 36, dur: 0.24, gain: 0.56 }); });
  snd('afSlab', [[['stone', 'lid', 'knock'], { g: 0.7, r: 0.66, len: 0.24 }], ['gravel', { g: 0.4, r: 0.9, len: 0.24 }]], (S, t, k) => { S.thump(t, { f0: 92 * k, f1: 34, dur: 0.18, gain: 0.46 }); });
  snd('afShut', [['lid', { g: 1, r: 0.42, len: 0.4 }], ['stone', { g: 0.9, r: 0.52, len: 0.5 }], ['lock', { g: 0.6, r: 0.5, len: 0.3 }]], (S, t) => { S.thump(t, { f0: 86, f1: 22, dur: 0.5, gain: 0.9 }); });
  snd('afBeat', [['drumskin', { g: 0.8, r: 0.42, len: 0.3 }]], (S, t) => { S.thump(t, { f0: 64, f1: 30, dur: 0.26, gain: 0.8 }); });

  // ---------------------------------------------------------------- Furnace Heart: its four explosions were one roar four times, a second and a half long each. Now: the top of the mountain going off, the iron of
  // the great sword, the rock bursting from inside, and the melted wave coming down, which is heavy and wet
  snd('fzMouth', [['steamjet', { g: 0.5, r: 0.42, len: 0.7, lp: 2600, lp2: 500 }], ['fire', { g: 0.5, r: 0.5, len: 0.8, lp: 700, lp2: 1500, lick: 4 }]], (S, t) => { S.tone(t, 0.8, { type: 'triangle', f0: 46, f1: 58, gain: 0.2, attack: 0.2 }); });
  snd('fzBlow', [['thunder', { g: 0.9, r: 0.8, len: 0.6, lp: 6000, lp2: 300 }], ['blast', { g: 0.9, r: 0.56, len: 0.7, lp: 7000, lp2: 180 }], ['steamjet', { g: 0.8, r: 0.6, at: 0.04, len: 0.6 }], ['gravel', { g: 0.5, r: 0.7, r2: 1.2, at: 0.2, len: 0.6 }]], (S, t) => { S.thump(t, { f0: 92, f1: 20, dur: 0.8, gain: 0.9 }); });
  snd('fzBig', [['anvil', { g: 0.8, r: 0.42, len: 0.6 }], ['clang', { g: 0.6, r: 0.42, len: 0.8, lp: 3600, lp2: 500 }], ['stone', { g: 0.9, r: 0.54, len: 0.4 }], ['chop', { g: 0.8, r: 0.46, len: 0.3 }]], (S, t) => { S.thump(t, { f0: 108, f1: 22, dur: 0.6, gain: 0.85 }); S.ring(t + 0.02, { f: 147, dur: 1.1, gain: 0.08, parts: [1, 1.5, 2.4, 4.1] }); });
  snd('fzOut', [['timber', { g: 0.9, r: 0.5, len: 0.4 }], ['stone', { g: 0.9, r: 0.66, len: 0.34 }], ['break', { g: 0.8, r: 0.5, len: 0.5, lp: 5000, lp2: 700 }], ['blast', { g: 0.8, r: 0.74, len: 0.4, lp: 5000, lp2: 200 }]], (S, t) => { S.thump(t, { f0: 98, f1: 23, dur: 0.5, gain: 0.8 }); S.debris(t + 0.06, 9, 0.5, 500, 2400, 0.07); });
  snd('fzFlood', [['surf', { g: 0.8, r: 0.42, len: 1.1, lp: 1500, lp2: 260 }], ['pour', { g: 0.6, r: 0.4, len: 1.0, lp: 1400, lp2: 300 }]], (S, t) => { S.noise(t, 0.9, { filter: 'lowpass', f0: 320, f1: 110, gain: 0.3, attack: 0.1 }); });
  snd('fzCrash', [['surf', { g: 1, r: 0.36, len: 1.3, lp: 3600, lp2: 200 }], ['blast', { g: 1, r: 0.5, len: 0.8, lp: 6000, lp2: 140 }], ['splat', { g: 0.9, r: 0.34, len: 0.4 }], ['impact', { g: 0.9, r: 0.46, len: 0.4 }], ['hiss', { g: 0.4, r: 0.6, at: 0.2, len: 1, lp: 7000, lp2: 1200 }]], (S, t) => { S.thump(t, { f0: 88, f1: 18, dur: 1.0, gain: 1 }); });
})();
