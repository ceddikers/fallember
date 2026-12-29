'use strict';
// WHAT THE PARTY'S MOVES ARE MADE OF (2026-12-29): Simon's, Tess's and Celestia's sounds, the tag-outs' and the follow-ups' were all built out of tones and noise, and next to Ash's and Sophie's they sounded thin and a lot like each other.
// Here a recording of the real thing goes under each: ice under his ice, wood and stone under her arrows, cloth, glass and doors under Celestia's. The part that was there stays, over it. js/plus/rec.js does the cutting.
// under(name, [[id, o], …]): o as in Rec.play; r and g may be functions of k (which one of them it is, or how big). ?partysfx=old is without.
if (typeof SOUNDS !== 'undefined' && typeof Rec !== 'undefined' && !(typeof location !== 'undefined' && /[?&]partysfx=old\b/.test(location.search))) (() => {
  const num = a => (typeof a === 'number' ? a : a && typeof a.k === 'number' ? a.k : 0), val = (x, k) => (typeof x === 'function' ? x(k) : x);
  const under = M => { for (const n in M) { const old = SOUNDS[n]; if (!old) continue; SOUNDS[n] = (S, t, a) => { const k = num(a); old.call(SOUNDS, S, t, a); for (const [id, o] of M[n]) Rec.play(S, t, id, Object.assign({}, o, { r: val(o.r, k) || 1, g: val(o.g, k) })); }; } };

  // ---------------------------------------------------------------- Simon: a thin blade, ice, heavy cloth, and what breaks
  under({
    siLine: [[['slash', 'whip', 'slice'], { g: 0.34, r: k => 1.4 + 0.05 * (k % 4), hp: 1800, len: 0.16 }]],
    siShed: [['crystals', { g: 0.16, r: 1.6, len: 0.35 }]],
    siStar: [['ting', { g: 0.3, r: 1.15, len: 0.4 }]],
    siFlick: [['whip', { g: 0.36, r: 1.5, len: 0.12 }]],
    siThrough: [['blade', { g: 0.44, r: 1.25, len: 0.3 }], ['cape', { g: 0.34, r: 1.2 }]],
    siOpen: [['slash', { g: 0.5, r: 0.82 }], ['break', { g: 0.34, r: 1.45, len: 0.26 }]],
    siFan: [['blade', { g: 0.3, r: 1.6, len: 0.26 }], ['page', { g: 0.3, r: 1.35, len: 0.2 }]],
    siTight: [['bow', { g: 0.3, r: 1.7, len: 0.2 }], ['leather', { g: 0.34, r: 1.5 }]],
    siDrill: [['whip', { g: 0.3, r: 1.05, len: 0.1 }], ['whip', { g: 0.32, r: 1.3, at: 0.07, len: 0.1 }], ['whip', { g: 0.36, r: 1.6, at: 0.14, len: 0.1 }]],
    siTear: [['leather', { g: 0.46, r: 0.66 }], ['page', { g: 0.3, r: 0.8, len: 0.2 }]],
    siPin: [['stab', { g: 0.36, r: k => 1.4 + 0.06 * (k % 6), len: 0.16 }]],
    siPeel: [['page', { g: 0.36, r: 1, from: 0.4, len: 0.4 }]],
    siWhip: [['whip', { g: 0.5, r: 1.05 }]],
    siRibbon: [['cape', { g: 0.32, r: k => 1.1 + 0.08 * (k % 4) }]],
    siSham: [['clothsoft', { g: 0.3, r: 1.25 }]],
    siDraw: [['drag', { g: 0.2, r: 1.3, r2: 1.7, a: 0.12, len: 0.44 }]],
    siLong: [['blade', { g: 0.5, r: 0.95 }], ['gust', { g: 0.6, r: 0.85 }], ['slash', { g: 0.46, r: 0.66 }]],
    siWing: [['feathers', { g: 0.4, r: 0.9 }], ['flap', { g: 0.36, r: 1.25, len: 0.22 }]],
    siWingDown: [['flap', { g: 0.6, r: 0.8, len: 0.36 }], ['body', { g: 0.36, r: 0.8 }]],
    siWhirl: [['skid', { g: 0.3, r: 1.1, r2: 1.5, len: 0.5 }], ['wind', { g: 0.3, r: 1.3, lp: 1500, lp2: 5000, a: 0.1, len: 0.7 }]],
    siPoint: [['gust', { g: 0.46, r: 0.85 }], ['stab', { g: 0.5, r: 0.8, at: 0.3 }]],
    siSlide: [['drag', { g: 0.3, r: k => (k ? 1 : 1.35), r2: 1.5, len: 0.28 }]],
    siMeet: [['lock', { g: 0.5, r: 0.8 }], ['clang', { g: 0.34, r: 0.9, len: 0.5 }]],
    siCloth: [['cape', { g: 0.5, r: 0.66 }], ['clothsoft', { g: 0.3, r: 0.8, at: 0.06 }]],
    siRip: [['leather', { g: 0.5, r: 0.8 }], ['page', { g: 0.46, r: 0.7, len: 0.3 }]],
    siHigh: [['wind', { g: 0.3, r: 1, lp: 900, lp2: 1700, a: 0.3, len: 1.3 }]],
    siDive: [['gust', { g: 0.56, r: 0.95 }], ['cape', { g: 0.4, r: 1.3, at: 0.12 }]],
    siSlam: [['impact', { g: 0.6, r: 0.82, len: 0.46 }], ['stone', { g: 0.4, r: 0.9, len: 0.4 }]],
    siToe: [['ice', { g: 0.36, r: 1.35, len: 0.24 }]],
    siFreeze: [['freeze', { g: 0.42, r: 1.1, len: 0.8 }], ['ice', { g: 0.3, r: 1.1, at: 0.1, len: 0.7 }]],
    siEdge: [['skid', { g: 0.46, r: k => 1.15 + 0.12 * (k % 3), hp: 900, len: 0.36 }]],
    siWave: [['ice', { g: 0.56, r: 0.8, len: 0.4 }], ['freeze', { g: 0.44, r: 0.8, len: 0.9 }], ['surf', { g: 0.4, r: 0.8, hp: 800, len: 0.7 }]],
    siAnother: [['cape', { g: 0.26, r: k => 1.2 + 0.05 * (k % 8) }]],
    siAllDraw: [['blade', { g: 0.32, r: 1.15, len: 0.24 }], ['blade', { g: 0.26, r: 1.4, at: 0.05, len: 0.22 }]],
    siAllGo: [['cape', { g: 0.5, r: 0.72 }], ['gust', { g: 0.5, r: 0.9 }], ['slash', { g: 0.44, r: 0.8, at: 0.03 }]],
    siRule: [['flint', { g: 0.2, r: k => 1.3 + 0.06 * (k % 6), len: 0.16 }]],
    siFacet: [['crystals', { g: 0.3, r: k => 0.9 + 0.05 * (k % 8), len: 0.5 }]],
    siTap: [['ting', { g: 0.4, r: 1 }], ['tick', { g: 0.5, r: 1.2 }]],
    siCrack: [['ice', { g: 0.4, r: 0.9, len: 0.4 }], ['break', { g: 0.3, r: 1.6, len: 0.3 }]],
    siShatter: [['glass', { g: 0.7, r: 0.86 }], ['break', { g: 0.5, r: 0.9, len: 0.6 }], ['crystals', { g: 0.5, r: 0.8, len: 1.1 }]],
    siRain: [['crystals', { g: 0.26, r: 1.3 }], ['glass', { g: 0.16, r: 1.6, at: 0.5, len: 0.4 }]],
    siCatch: [['chink', { g: 0.5, r: 1.1 }], ['clothsoft', { g: 0.3, r: 1.2 }]],
    siBat: [['parry', { g: 0.5, r: 1.15, len: 0.5 }], ['glass', { g: 0.26, r: 1.4, len: 0.3 }]],
  });

  // ---------------------------------------------------------------- Tess: string and wood, roots and stone, wings
  under({
    teLoose: [['bow', { g: 0.4, r: k => 1.15 + 0.05 * (k % 4), len: 0.2 }], ['shot', { g: 0.26, r: k => 1 + 0.04 * (k % 5), len: 0.2 }]],
    teHeavy: [['bow', { g: 0.6, r: 0.7, len: 0.3 }], ['gust', { g: 0.5, r: 0.8 }], ['whip', { g: 0.3, r: 0.75 }]],
    teFlop: [['clothsoft', { g: 0.4, r: 1 }]],
    teThunk: [['stick', { g: 0.44, r: 0.9 }], ['knock', { g: 0.4, r: k => 1 - 0.25 * k }]],
    teSplit: [['timber', { g: 0.6, r: 1.25, len: 0.24 }], ['chop', { g: 0.4, r: 1.1 }]],
    teFlutter: [['feathers', { g: 0.3, r: 1.3 }], ['feathers', { g: 0.2, r: 1.5, at: 0.16 }]],
    teWingS: [['feathers', { g: 0.24, r: 1.7, len: 0.08 }], ['feathers', { g: 0.24, r: 1.8, at: 0.08, len: 0.08 }], ['feathers', { g: 0.22, r: 1.7, at: 0.16, len: 0.08 }]],
    tePeck: [['knick', { g: 0.5, r: 1.1 }]],
    teRoot: [['timber', { g: 0.4, r: 0.6, from: 0.3, len: 0.46 }], ['gravel', { g: 0.4, r: 0.8, len: 0.4 }]],
    teTight: [['leather', { g: 0.44, r: 0.8 }], ['bow', { g: 0.3, r: 1.35, len: 0.2 }]],
    teSlam: [['impact', { g: k => 0.4 + 0.3 * k, r: 0.7, len: 0.5 }], ['stone', { g: 0.46, r: 0.7, len: 0.4 }], ['gravel', { g: 0.4, r: 0.8, at: 0.05, len: 0.5 }]],
    teGust: [['gust', { g: k => 0.4 + 0.3 * k, r: 0.72 }], ['wind', { g: 0.2, r: 1.4, len: 0.6 }]],
    teGale: [['wind', { g: 0.5, r: 0.95, r2: 0.7, len: 0.8 }], ['cape', { g: 0.44, r: 0.6 }], ['body', { g: 0.4, r: 0.6 }]],
    teHeart: [['drumskin', { g: 0.4, r: 0.6 }], ['drumskin', { g: 0.28, r: 0.52, at: 0.15 }]],
    teBurst: [['break', { g: 0.6, r: 0.8, len: 0.5 }], ['impact', { g: 0.5, r: 0.8, len: 0.46 }], ['timber', { g: 0.4, r: 0.9, len: 0.24 }]],
    teUp: [['gust', { g: 0.44, r: 1.2 }], ['whip', { g: 0.3, r: 0.9 }]],
    teFall: [['shot', { g: 0.34, r: 1.05 }], ['shot', { g: 0.3, r: 1.2, at: 0.04 }], ['stick', { g: 0.3, r: 1.1, at: 0.09 }]],
    teWhistle: [['wind', { g: 0.2, r: 1.7, r2: 1, hp: 900, a: 0.1, len: 0.7 }]],
    teTing: [['ting', { g: 0.4, r: 0.95 }], ['anvil', { g: 0.2, r: 1.6, len: 0.2 }]],
    teCatch: [['snap', { g: 0.46, r: 0.9 }], ['clothsoft', { g: 0.36, r: 1 }]],
    teCry: [['shriek', { g: 0.2, r: 1.8, r2: 1.4, hp: 1300, len: 0.4 }]],
    teFlap: [['flap', { g: 0.5, r: 0.9, len: 0.3 }], ['feathers', { g: 0.3, r: 0.9 }]],
    teStoop: [['gust', { g: 0.5, r: 1.35 }], ['flap', { g: 0.34, r: 1.4, at: 0.13, len: 0.2 }], ['stab', { g: 0.34, r: 0.9, at: 0.18 }]],
    teCrack: [['stone', { g: 0.5, r: 0.9, len: 0.36 }], ['break', { g: 0.4, r: 0.8, len: 0.34 }]],
    teShell: [['pot', { g: 0.5, r: 0.46, len: 0.4 }], ['stone', { g: 0.5, r: 0.7, len: 0.46 }], ['break', { g: 0.5, r: 0.6, len: 0.5 }]],
    teStarUp: [['crystals', { g: 0.2, r: k => 1 + 0.07 * (k % 5), len: 0.44 }]],
    teStarFall: [['gust', { g: 0.5, r: 0.8 }], ['steamjet', { g: 0.4, r: 0.8 }]],
    teStarHit: [['impact', { g: 0.6, r: 0.82, len: 0.46 }], ['crystals', { g: 0.4, r: 0.8, len: 0.7 }]],
    teBeast: [['growl', { g: k => 0.2 + 0.2 * k, r: k => 1.2 - 0.4 * k, len: 0.36 }], ['impact', { g: 0.44, r: 0.8, len: 0.4 }]],
    // the board, the tree
    teRgrind: [['skid', { g: 0.4, r: 0.8, len: 0.4 }]], teRwind: [['wind', { g: 0.3, r: 1.3, a: 0.1, len: 0.7 }]], teRgo: [['bow', { g: 0.5, r: 0.66, len: 0.3 }], ['gust', { g: 0.6, r: 0.8 }]],
    teRfoot: [[['step1', 'step3', 'step4'], { g: 0.4, r: 1.1 }]], teRstomp: [['impact', { g: 0.5, r: 0.9, len: 0.4 }], ['timber', { g: 0.4, r: 1, len: 0.2 }]], teRnail: [['hammer', { g: 0.4, r: 0.9 }]],
    teRram: [['impact', { g: 0.6, r: 0.75, len: 0.46 }], ['timber', { g: 0.6, r: 0.8, len: 0.3 }], ['break', { g: 0.4, r: 0.9, len: 0.4 }]], teRgrow: [['timber', { g: 0.4, r: 0.55, from: 0.3, len: 0.5 }]], teRrear: [['gust', { g: 0.5, r: 0.7 }]],
    teRsnap: [['snap', { g: 0.6, r: 0.7 }], ['timber', { g: 0.5, r: 1.1, len: 0.2 }]], teRfall: [['cape', { g: 0.4, r: 0.7 }]],
    teBCrack: [['timber', { g: 0.8, r: 0.72, len: 0.34 }], ['chop', { g: 0.5, r: 0.7 }]], teBKnock: [['chop', { g: 0.6, r: 0.8 }], ['knock', { g: 0.6, r: 0.7 }]], teBCreak: [['timber', { g: 0.3, r: 0.4, from: 0.1, len: 0.9 }]],
    teBBoom: [['impact', { g: 0.8, r: 0.5, len: 0.8 }], ['timber', { g: 0.8, r: 0.6, len: 0.4 }], ['thunder', { g: 0.5, r: 0.6, lp: 2400, lp2: 200, len: 0.9 }], ['gravel', { g: 0.5, r: 0.6, at: 0.1, len: 0.8 }]],
    teBQuake: [['stone', { g: 0.6, r: 0.5, len: 0.9 }], ['gravel', { g: 0.4, r: 0.6, len: 0.8 }]], teBThud: [['body', { g: 0.6, r: 0.6 }], ['impact', { g: 0.4, r: 0.7, len: 0.4 }]], teBUp: [['stone', { g: 0.6, r: 0.6, len: 0.6 }], ['timber', { g: 0.5, r: 0.5, len: 0.4 }]],
    teBGrow: [['timber', { g: 0.44, r: 0.5, from: 0.2, len: 0.7 }], ['brush', { g: 0.4, r: 1, at: 0.1 }]], teBFall: [['wind', { g: 0.4, r: 0.8, r2: 1.3, a: 0.2, len: 0.7 }], ['brush', { g: 0.4, r: 0.7 }]], teBTip: [['timber', { g: 0.5, r: 0.5, from: 0.2, len: 0.7 }]],
    // the long shot: leaves under her feet, the wind going, and the boom that comes late
    lsHop: [['brush', { g: k => 0.16 + 0.3 * k, r: 1.2, len: 0.26 }]], lsHush: [['wind', { g: 0.24, r: 0.8, r2: 0.5, lp: 1800, lp2: 160, len: 2.1 }]], lsTick: [['knick', { g: 0.34, r: 1.5 }]], lsCome: [['wind', { g: 0.4, r: 1.2, r2: 1.9, lp: 700, lp2: 5000, a: 0.36, hold: 0.9, len: 0.52 }]],
    lsBoom: [['thunder', { g: 0.8, r: 0.72, lp: 7000, lp2: 260, len: 1.3 }], ['blast', { g: 0.8, r: 0.7, len: 0.7 }], ['shot', { g: 0.5, r: 0.6 }]],
    teBApple: [['knock', { g: 0.4, r: k => 1.5 + 0.1 * (k % 5) }]], teBPop: [['splat', { g: 0.4, r: 1.2 }]], teBAway: [['brush', { g: 0.5, r: 1.1 }]],
  });

  // ---------------------------------------------------------------- Celestia: glass, paper, cloth, brass, doors, the sea
  under({
    ceBead: [['chink', { g: 0.24, r: k => 1.2 + 0.08 * (k % 4) }]], ceClink: [['chink', { g: 0.44, r: k => 0.9 + 0.08 * (k % 4) }]], ceGlass: [['glass', { g: 0.5, r: 1.1, len: 0.6 }], ['bottle', { g: 0.3, r: 1.2 }]],
    ceOpen: [['feathers', { g: 0.32, r: 0.8 }], ['clothsoft', { g: 0.32, r: 0.8 }]], ceShut: [['clothsoft', { g: 0.5, r: 0.7 }], ['lid', { g: 0.3, r: 0.95 }]], ceSlip: [['page', { g: 0.34, r: 1.5, len: 0.2 }], ['whip', { g: 0.24, r: 1.3 }]],
    ceKnight: [['blade', { g: 0.26, r: 0.8, len: 0.44 }]], ceSwing: [['blade', { g: 0.46, r: 0.7, len: 0.5 }], ['gust', { g: 0.6, r: 0.66 }]],
    ceLit: [['flint', { g: 0.2, r: 1.2, len: 0.16 }], ['fire', { g: 0.26, r: 1.7, len: 0.2 }]], ceRise: [['embers', { g: 0.3, r: 1.3, a: 0.3, len: 1.1 }], ['page', { g: 0.24, r: 0.8, len: 0.3 }]], cePop: [['pot', { g: 0.3, r: k => 1.1 + 0.06 * (k % 5), len: 0.14 }], ['page', { g: 0.3, r: 1.5, len: 0.14 }]],
    ceClack: [['clack', { g: 0.46, r: k => 1 + 0.1 * (k % 3) }], ['lock', { g: 0.36, r: 1.1 }]], ceFlash: [['shot', { g: 0.4, r: 1.25 }], ['static', { g: 0.2, r: 1.2, len: 0.26 }]], ceShade: [['clothsoft', { g: 0.5, r: 0.5 }], ['wind', { g: 0.36, r: 0.6, lp: 700, len: 0.5 }]],
    ceBonk: [['knock', { g: 0.5, r: 1.15 }], ['pot', { g: 0.34, r: 0.8, len: 0.3 }]], cePane: [['fit', { g: 0.4, r: k => 0.95 + 0.06 * (k % 5) }], ['chink', { g: 0.3, r: 0.9 }]], ceRay: [['gust', { g: 0.5, r: 0.8 }], ['crystals', { g: 0.3, r: 1, len: 0.5 }]],
    ceChain: [['chain', { g: 1, r: 1.05, len: 0.4 }]], ceClang: [['clang', { g: 0.46, r: 0.7, len: 0.7 }], ['anvil', { g: 0.3, r: 0.8, len: 0.3 }]], ceCurtain: [['clothsoft', { g: 0.5, r: 0.5 }], ['cape', { g: 0.4, r: 0.5, at: 0.2 }]], ceShake: [['cape', { g: 0.6, r: 0.7 }], ['flap', { g: 0.36, r: 1.1, at: 0.08, len: 0.24 }]],
    ceMatch: [['flint', { g: 0.36, r: 0.9, len: 0.24 }], ['fire', { g: 0.3, r: 1.5, at: 0.08, len: 0.26 }]], ceBreath: [['gust', { g: 0.34, r: 0.7, lp: 2600 }]], ceDawn: [['impact', { g: 0.44, r: 0.55, len: 0.7 }], ['bell', { g: 0.4, r: 0.5, len: 0.9 }]], ceClear: [['impact', { g: 0.6, r: 0.6, len: 0.7 }], ['bell', { g: 0.44, r: 0.75, len: 0.8 }], ['gust', { g: 0.5, r: 0.6 }]],
    // the star, the door, the lighthouse, the organ
    ceStarBy: [['gust', { g: 0.44, r: k => 0.85 + 0.06 * (k % 4) }]], ceHook: [['clack', { g: 0.4, r: 1.1 }], ['chain', { g: 0.5, r: 1.2, len: 0.24 }]], ceWhee: [['gust', { g: 0.5, r: k => 0.7 + 0.08 * (k % 4) }], ['cape', { g: 0.3, r: 1 }]],
    ceKick: [['punch', { g: 0.6, r: k => 1 - 0.04 * (k % 5) }], ['body', { g: 0.4, r: 0.9 }]], ceStomp: [['impact', { g: 0.6, r: 0.8, len: 0.46 }], ['stone', { g: 0.5, r: 0.8, len: 0.44 }]], ceSnapT: [['snap', { g: 0.6, r: 1 }], ['whip', { g: 0.3, r: 1.2 }]], ceStarFall: [['steamjet', { g: 0.4, r: 1 }]],
    ceStarHit: [['impact', { g: 0.5, r: 0.8, len: 0.5 }], ['crystals', { g: 0.5, r: 0.9, len: 0.7 }], ['break', { g: 0.4, r: 0.9, len: 0.4 }]],
    ceDoorUp: [['timber', { g: 0.34, r: 0.45, from: 0.3, len: 0.7 }], ['stone', { g: 0.3, r: 0.5, len: 0.8 }]], ceKnock: [['knock', { g: 0.8, r: 0.6 }], ['timber', { g: 0.4, r: 0.85, len: 0.16 }]], ceTap: [['knock', { g: 0.5, r: k => 1.2 + 0.06 * (k % 3) }]], ceLatch: [['latch', { g: 0.7, r: 1 }]],
    ceDoor: [['lid', { g: 0.7, r: 0.5 }], ['timber', { g: 0.6, r: 0.5, len: 0.4 }], ['impact', { g: 0.5, r: 0.7, len: 0.46 }]], ceFlood: [['surf', { g: 0.5, r: 0.7, len: 0.6 }]], ceBack: [['gust', { g: 0.46, r: 0.66 }]], ceSlam: [['lid', { g: 0.9, r: 0.5 }], ['impact', { g: 0.7, r: 0.6, len: 0.5 }], ['timber', { g: 0.5, r: 0.7, len: 0.24 }]],
    ceTower: [['stone', { g: 0.5, r: 0.5, len: 0.8 }], ['gravel', { g: 0.4, r: 0.6, at: 0.1, len: 0.7 }]], ceSea: [['surf', { g: 0.5, r: 0.5, from: 0.3, a: 0.2, len: 1.1 }], ['surf', { g: 0.44, r: 0.44, from: 0.3, at: 1.2, a: 0.3, len: 1.2 }]], ceSweep: [['gust', { g: 0.4, r: k => 0.6 + 0.08 * (k % 4) }]], ceBurn: [['hiss', { g: 0.4, r: 1.1, len: 0.36 }]],
    ceHold: [['lock', { g: 0.6, r: 0.7 }], ['clack', { g: 0.4, r: 0.7 }]], ceBeamOn: [['lid', { g: 0.6, r: 0.6 }], ['impact', { g: 0.5, r: 0.7, len: 0.5 }], ['static', { g: 0.2, r: 0.8, len: 0.3 }]],
    ceHull: [['timber', { g: 0.7, r: 0.4, len: 0.6 }], ['surf', { g: 0.7, r: 0.6, len: 0.9 }], ['impact', { g: 0.7, r: 0.5, len: 0.7 }], ['drag', { g: 0.4, r: 0.6, len: 0.8 }]],
    cePip: [['click', { g: 0.4, r: 0.8 }]], ceFront: [['stone', { g: 0.5, r: 0.4, len: 1.2 }]], ceKeysUp: [['dice', { g: 0.3, r: 1.2 }]], ceShove: [['gust', { g: 0.44, r: k => 0.7 + 0.08 * (k % 4) }]], ceHush: [['gust', { g: 0.3, r: 0.5, lp: 2400 }]], ceDrop: [['wind', { g: 0.4, r: 0.9, r2: 1.4, a: 0.2, len: 0.8 }]],
    ceLowest: [['impact', { g: 0.6, r: 0.45, len: 0.8 }]], ceGreat: [['thunder', { g: 0.44, r: 0.8, lp: 4000, lp2: 300, len: 0.7 }], ['impact', { g: 0.4, r: 0.7, len: 0.5 }]], ceTip: [['click', { g: 0.46, r: 1.1 }]],
  });

  // ---------------------------------------------------------------- the tag-outs, and the follow-ups, which are short
  under({
    tgSlap: [['punch', { g: 0.4, r: 1.7, len: 0.14 }], ['snap', { g: 0.4, r: 1.1 }]], tgGhost: [['cape', { g: 0.4, r: k => 1.1 + 0.08 * (k % 5) }]], tgOpen: [['slash', { g: 0.6, r: 0.7 }], ['break', { g: 0.5, r: 1.1, len: 0.4 }], ['impact', { g: 0.4, r: 0.9, len: 0.4 }]],
    tgVine: [['bow', { g: 0.4, r: 0.5, len: 0.4 }], ['brush', { g: 0.4, r: 0.8 }]], tgYank: [['leather', { g: 0.5, r: 0.7 }], ['whip', { g: 0.44, r: 0.9, at: 0.07 }]], tgBolt: [['bow', { g: 0.6, r: 0.8, len: 0.26 }], ['shot', { g: 0.5, r: 0.8 }], ['gust', { g: 0.5, r: 1 }]],
    tgRoll: [['drumskin', { g: 0.24, r: 1.1 }]], tgBoing: [['drumskin', { g: 0.4, r: k => [1.2, 1.5, 0.9][k % 3] }]], tgSpike: [['punch', { g: 0.6, r: 1.1, len: 0.26 }], ['gust', { g: 0.4, r: 1.1 }]], tgDown: [['wind', { g: 0.3, r: 1.5, r2: 0.8, a: 0.1, len: 0.6 }]],
    tgBallHit: [['impact', { g: 0.6, r: 0.8, len: 0.46 }], ['surf', { g: 0.5, r: 0.9, len: 0.5 }], ['splat', { g: 0.5, r: 0.7 }]], tgRound: [['cape', { g: 0.36, r: k => 0.9 + 0.12 * k }]], tgTight: [['clothsoft', { g: 0.44, r: 1.2 }], ['leather', { g: 0.3, r: 1.2 }]], tgLamps: [['fire', { g: 0.4, r: 0.9, len: 0.36 }], ['crystals', { g: 0.34, r: 1, len: 0.8 }]],
    fkUp: [['gust', { g: 0.36, r: 1.3 }]], fkDrop: [['whip', { g: 0.4, r: 1 }]], fkSlit: [['slash', { g: 0.5, r: 0.9 }], ['stab', { g: 0.4, r: 1 }]], fkMark: [['chink', { g: 0.4, r: 1.2 }]], fkGone: [['cape', { g: 0.3, r: 1.4 }]], fkSheath: [['metal', { g: 0.4, r: 1.2, at: 0.19, len: 0.2 }]], fkRound: [['blade', { g: 0.44, r: 1.2, len: 0.26 }]],
    fkFan: [['flap', { g: 0.5, r: 1, len: 0.3 }], ['fire', { g: 0.5, r: 1.1, len: 0.36 }]], fkBend: [['bow', { g: 0.4, r: 1.3, len: 0.18 }], ['whip', { g: 0.26, r: 1.3 }]], fkFall: [['shot', { g: 0.4, r: 1.2 }]], fkSkim: [['skid', { g: 0.36, r: 1.2, len: 0.2 }], ['gravel', { g: 0.3, r: 1.2, len: 0.2 }]], fkThrough: [['stab', { g: 0.5, r: 1 }], ['punch', { g: 0.4, r: 0.9, len: 0.26 }]],
    fkKick: [['punch', { g: 0.5, r: 1.3, len: 0.22 }]], fkFrost: [['ice', { g: 0.5, r: 1.2, len: 0.3 }], ['crystals', { g: 0.34, r: 1.2, len: 0.4 }]], fkStorm: [['zap', { g: 0.5, r: 1.1, len: 0.3 }], ['thunder', { g: 0.4, r: 1.3, len: 0.34 }]], fkWater: [['surf', { g: 0.5, r: 1.2, len: 0.4 }], ['splat', { g: 0.5, r: 0.9 }]], fkEarth: [['stone', { g: 0.6, r: 0.9, len: 0.36 }], ['gravel', { g: 0.4, r: 0.9, len: 0.36 }]],
    fkWind: [['gust', { g: 0.6, r: 0.85 }], ['cape', { g: 0.3, r: 1, at: 0.1 }]], fkWisp: [['fire', { g: 0.3, r: 1.8, len: 0.2 }]], fkStars: [['crystals', { g: 0.24, r: 1.3, len: 0.4 }]], fkMeet: [['clang', { g: 0.3, r: 1, len: 0.4 }], ['drumskin', { g: 0.4, r: 0.7 }]],
  });
})();
