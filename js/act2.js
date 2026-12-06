'use strict';
// ACT 2 WITH PLACEHOLDERS (v0.51.0): the story plan's build order, step 5 (docs/plan/12-story.md, sections 3, 6, 8).
// "Act 2: the rival's first duel, the duelist joining, the white stag, the frozen bearer. Then the hunter."
// The user, 2026-12-06: "build what can be built with placeholders for now".
//
// PLACEHOLDERS. None of these has a body of its own yet. Each borrows one that exists, in new colours, so it can
// be fought and its rules tested. Each is named "(stand-in)" until its own is drawn and approved:
//   - the rival: the hero's own body, turned to face him and washed gold (his ember burns a different colour);
//   - the white stag (act 2's elite): a Tusker in pale mist colours. Its Evasion is huge until Marks wear it down;
//   - the frozen bearer (act 2's boss): the stone golem in ice colours, with plates (for the mage), a held guard
//     (Evasion, for the duelist) and frost that weakens the party's blows;
//   - the hunter: a Duskwing in storm colours, bigger in every number. From act 2 she can drop into one fight a
//     run, never on a first visit.
// The story scenes use the cutscene player's stand-in panels until the user makes the pictures
// (docs/look/cutscenes/prompts.txt).

// ---------------------------------------------------------------- a body in new colours
// base: an ART key; kit: the palette object its draw uses (TUSK3...); pal/light: the new colours
// extra: other colour lists the kit keeps (the Tusker's bristle and shag)
function artRecolor(base, kit, pal, light, extra = {}) {
  const B = ART[base], alt = Object.assign({ pal, packed: {}, light: light || kit.light }, extra);
  return Object.assign({}, B, {
    draw(p, st, o) {
      const keep = { pal: kit.pal, packed: kit.packed, light: kit.light };
      for (const k in extra) keep[k] = kit[k];
      Object.assign(kit, alt);
      try { return B.draw.call(this, p, st, o); } finally { alt.packed = kit.packed; Object.assign(kit, keep); }
    },
  });
}
// a ramp of tones from dark to light between two colours
function rampOf(dark, light, n) { const a = hexRGB(dark), b = hexRGB(light), out = []; for (let i = 0; i < n; i++) out.push(rgbHex(mixRGB(a, b, i / (n - 1)))); return out; }
// a palette like kit.pal, every ramp remade between dark and light (same sizes, shading and texture)
function palOf(kit, by) {
  const out = {};
  for (const n in kit.pal) { const [ramp, shade, tex] = kit.pal[n], c = by[n] || by._; out[n] = [c ? rampOf(c[0], c[1], ramp.length) : ramp, shade, tex]; }
  return out;
}

// the shapes the palettes live in (js/monsters-gc.js); found by name, since each is a const there
const ACT2_KITS = () => ({ tusk: typeof TUSK3 !== 'undefined' ? TUSK3 : null, golem: typeof GOLEM3 !== 'undefined' ? GOLEM3 : null, wing: typeof DUSK5 !== 'undefined' ? DUSK5 : null });

(function act2Bodies() {
  const K = ACT2_KITS();
  // the white stag: mist-pale hide, ice-blue shadows
  if (K.tusk && ART.tuskerGC) ART.stag = ART.stagGC = artRecolor('tuskerGC', K.tusk, palOf(K.tusk, { _: ['#2a3444', '#ffffff'], tusk: ['#5a6474', '#ffffff'], hoof: ['#0c1018', '#6a7488'], mouth: null }), { eye: '#bfe8ff', glow: '#8ad0ff' },
    { bristle: rampOf('#1a2230', '#f0f6ff', (K.tusk.bristle || []).length || 7).map(PK), shag: rampOf('#202a38', '#e8f0fa', (K.tusk.shag || []).length || 6).map(PK) });
  else ART.stag = ART.tusker;
  // the frozen bearer: blue-white ice over dark stone
  if (K.golem && ART.golemGC) ART.bearer = ART.bearerGC = artRecolor('golemGC', K.golem, palOf(K.golem, { _: ['#0a1220', '#d8f0ff'] }), { eye: '#9ae0ff', glow: '#4aa8ff' });
  else ART.bearer = ART.golem;
  // the hunter: storm violet, a hot gold eye
  // (the Duskwing is the wyvern, js/wyvern.js: its kit is DUSK5, and k is how big it is drawn)
  if (K.wing && ART.duskwingGC) ART.hunter = ART.hunterGC = artRecolor('duskwingGC', K.wing, palOf(K.wing, { _: ['#05070c', '#6a7c9c'], maw: null }), Object.assign({}, K.wing.light, { eye: '#ffd24a' }), { k: (K.wing.k || 1.45) * 1.3 });
  else ART.hunter = ART.duskwing;
  // the rival: the hero's body facing the other way, washed gold
  if (ART.heroGC) {
    const P = {};
    for (const k in ART.heroGC.poses) P[k] = Object.assign({}, ART.heroGC.poses[k], { fl: 1 });
    ART.rival = ART.rivalGC = Object.assign({}, ART.heroGC, { poses: P, draw(p, st, o = {}) { return ART.heroGC.draw.call(this, p, st, Object.assign({}, o, { tint: { color: '#e0a040', a: 0.28 } })); } });
  }
})();

// ---------------------------------------------------------------- their moves: borrowed, renamed, retuned
// copy: a move with a new name (and changes to each blow)
function moveCopy(id, name, blow = {}, o = {}) {
  const m = JSON.parse(JSON.stringify(MOVES[id]));
  m.name = name; Object.assign(m, o);
  m.blows.forEach(b => Object.assign(b, typeof blow === 'function' ? blow(b) : blow));
  return m;
}
// the rival's: the hero's cuts as an enemy's, a beat slower to read, every one guarded
function rivalMove(id, name) {
  const m = moveCopy(id, name, b => ({ input: 'guard', at: b.at + 0.45, wt: b.wt * 1.2 }), { who: 'rival', kind: undefined, cost: undefined });
  m.lead = [[0.2, 'ready', 0.15], [0.55, 'ready', 0.3], [0.85, 'dash', 0.3, 'out']];
  delete m.hint; delete m.note; delete m.el;
  return m;
}
Object.assign(MOVES, {
  stGore: moveCopy('gore', 'Antler sweep'), stCharge: moveCopy('charge', 'Mist charge'), stFrenzy: moveCopy('frenzy', 'Stamping fury'),
  brSlam: moveCopy('slam', 'Ice-line cut', { str: 1 }), brSmash: moveCopy('smash', 'Two-handed fall'),
  brPound: moveCopy('pound', 'Cold ember', { inflict: { id: 'weak', n: 2 } }), brBarrage: moveCopy('barrage', 'Frozen string'),
  huRake: moveCopy('rake', 'Talons'), huDive: moveCopy('dive', 'Out of the storm', { str: 1.2 }), huFlurry: moveCopy('flurry', 'Storm flurry'),
  rvChain: rivalMove('heroChain', 'Three-Star Cut!'), rvQuick: rivalMove('quickSlash', 'Sunflash!'),
});

// ---------------------------------------------------------------- (more moves, Rival and Hunter) moves of their own
// The user, 2026-12-06: "does every enemy in the game have at least 3 moves with differing speeds? bosses need more too".
// The rival: a quick show-off cut and a slow, heavy one, in the hero's sword style (his cuts, his poses, mirrored).
// The hunter: a dive from out of the sky above the stage, and a storm she calls down on him.
if (ART.rival) {
  const P = ART.rival.poses, R = (from, o) => Object.assign({}, P[from], { fl: 1 }, o);
  Object.assign(P, {
    // showing off in front of him: the blade raised high over his head to the crowd (Last Ember's call, kept close)
    rvShow: R('ulCall', { adv: 1 }),
    // the charge for Sunfall: the blade up over his head, sunk into his knees, then higher as it fills
    // Sunfall's fall: Last Ember's, carried less far (his dives over a bigger enemy; this one lands in front of the hero)
    rvHang: R('ulHang', { adv: 1.04 }), rvCoil: R('ulCoil', { adv: 1.06 }), rvSlam: R('ulSlam', { adv: 1.08 }), rvSlamF: R('ulSlamF', { adv: 1.08 }),
    rvCharge: R('ulCall2', { adv: 0, crouch: P.ulCall2.crouch + 2.5, hRu: P.ulCall2.hRu + 4, hLu: P.ulCall2.hLu + 4 }),
  });
}
Object.assign(MOVES, {
  // Starflash (quick): a short burst in and one fast cut down through him, a rising backhand off it, and he stays
  // right there in front of him with the blade up over his head, grinning (the hero's Quick Slash and cut 2)
  rvFlash: {
    name: 'Starflash!', who: 'rival', reach: 58, delay: 0.8,
    lead: [[0.06, 'ready', 0.06], [0.3, 'dash', 0.2, 'out']],
    blows: [
      { at: 0.72, input: 'guard', wt: 4, str: 0.55, wind: -0.2, sfx: 'rvGlint',
        keys: [[-0.18, 'qsG', 0.1], [0, 'qsCut', 0.045, 'in'], [0.11, 'qsF', 0.06, 'out']],
        slash: { a0: 100, a1: -30, r: 44, w: 7 } },
      { at: 1.08, input: 'guard', wt: 5, str: 0.6, wind: -0.18, sfx: 'windB',
        keys: [[-0.12, 'gatherB', 0.07], [0, 'cutB', 0.045, 'in'], [0.11, 'followB', 0.06, 'out']],
        slash: { a0: -160, a1: 92, r: 44, w: 8 } },
    ],
    tail: [[0.36, 'rvShow', 0.24], [0.62, 'rvShow', 0.2], [1.0, 'home', 0.34]], end: 1.04,
  },
  // Sunfall (slow, heavy): at home he raises the blade over his head and lets it fill with gold, long enough to read;
  // then he dashes in, an uppercut lifts him off the floor, and he comes down through him with the whole blade
  // (Rising Ember's uppercut, and Last Ember's fall)
  rvSun: {
    name: 'Sunfall!', who: 'rival', reach: 56, delay: 1.4,
    lead: [[0.24, 'ulCall', 0.24], [0.72, 'ulCall2', 0.4], [1.3, 'rvCharge', 0.5], [1.6, 'ready', 0.16], [1.86, 'dash', 0.24, 'out']],
    blows: [
      { at: 2.32, input: 'guard', wt: 8, str: 0.8, wind: -0.22, sfx: 'windB',
        keys: [[-0.22, 'reLow', 0.12], [0, 'reRise', 0.045, 'in'], [0.14, 'reUp', 0.12, 'out']],
        slash: { a0: -150, a1: 80, r: 44, w: 9 } },
      { at: 2.92, input: 'guard', wt: 16, str: 1.9, wind: -0.3, sfx: 'rvDrop',
        keys: [[-0.28, 'rvHang', 0.14], [-0.05, 'rvCoil', 0.2], [0, 'rvSlam', 0.05, 'in'], [0.18, 'rvSlamF', 0.1, 'out']],
        slash: { a0: 160, a1: -70, r: 46, w: 13 } },
    ],
    tail: [[0.5, 'settle', 0.18], [0.84, 'home', 0.26]], end: 0.88,
    cutTail: [[0.3, 'settle', 0.14], [0.6, 'home', 0.24]], cutEnd: 0.64,
  },
  // Storm Call (quick): she rears at home, wings high, and slams them down with a roar: lightning out of the cloud
  // she has drawn over him. One, a pause, then two close together, the last one leaving him slowed.
  huStorm: {
    name: 'Storm Call', who: 'hunter', ranged: true, delay: 1,
    lead: [],
    blows: [
      { at: 0.78, input: 'guard', wt: 5, str: 0.45, wind: -0.5, sfx: 'huCry', body: true,
        keys: [[-0.56, 'huRear', 0.22], [0, 'huCall', 0.1, 'in'], [0.14, 'huCallF', 0.16, 'out']] },
      { at: 1.44, input: 'guard', wt: 5, str: 0.45, wind: -0.3, sfx: 'dFlap', body: true,
        keys: [[-0.34, 'huRear2', 0.2], [0, 'huCall', 0.1, 'in'], [0.14, 'huCallF', 0.12, 'out']] },
      { at: 1.8, input: 'guard', wt: 6, str: 0.6, slow: 1, wind: -0.12, sfx: 'dFlap', body: true,
        keys: [[-0.1, 'huRear3', 0.08], [0, 'huCall2', 0.08, 'in'], [0.16, 'huCallF', 0.16, 'out']] },
    ],
    tail: [[0.4, 'home', 0.34]], end: 0.6,
  },
  // Skyfall (slow, heavy): she climbs on hard beats right up out of the top of the stage and is gone; only her shadow
  // slides over to him. A cry from up there; then she drops out of the sky on him feet first, wings thrown open.
  huSky: {
    name: 'Skyfall', who: 'hunter', reach: 18, delay: 1.4,
    lead: [[0.1, 'launch', 0.1], [0.42, 'climb', 0.32, 'out'], [0.86, 'huRise', 0.4, 'in'], [1.3, 'huGone', 0.4, 'out']],
    blows: [
      { at: 2.5, input: 'guard', wt: 12, str: 1.35, wind: -0.62, sfx: 'huGale', body: true,
        keys: [[-0.66, 'huTip', 0.24], [-0.07, 'huDrop', 0.4, 'in'], [0, 'grab', 0.07, 'lin'], [0.2, 'grabF', 0.18, 'out']] },
    ],
    tail: [[0.44, 'flyOut', 0.22], [0.76, 'home', 0.3]], end: 0.8,
  },
});
// the hunter's own poses: a copy of the Duskwing's (it reads through to them, the ones js/foes/learn.js adds later
// included), so the approved Duskwing is untouched
if (ART.hunter && ART.duskwingGC && ART.hunter.poses === ART.duskwingGC.poses && typeof wyvPose === 'function') {
  const h = o => wyvPose(Object.assign({ mist: 0, bk: 0, fl: 0 }, o));
  ART.hunter = ART.hunterGC = Object.assign(ART.hunter, { poses: Object.assign(Object.create(ART.duskwingGC.poses), {
    // Storm Call: reared tall at home, wings right up and back, jaws wide; the downstroke slams the wings down and
    // throws the head forward (the bolt comes with it); and up again
    huRear: h({ hov: 30, lean: -44, wing: 118, flap: 0, spread: 0.9, talon: 0.15, mouth: 1, roar: 0.8, neck: -1.0, look: -18, tailA: 0.45, tailCurl: 0.3, bx: -4, yaw: 16 }),
    huRear2: h({ hov: 34, lean: -40, wing: 110, flap: 0, spread: 1, talon: 0.2, mouth: 0.9, roar: 0.7, neck: -1.05, look: -20, tailA: 0.5, tailCurl: 0.35, bx: -5, yaw: 14 }),
    huRear3: h({ hov: 30, lean: -30, wing: 86, flap: 0, spread: 0.9, talon: 0.2, mouth: 0.9, roar: 0.6, neck: -0.9, look: -16, tailA: 0.55, bx: -2, yaw: 14 }),
    huCall: h({ hov: 20, lean: -6, wing: 2, flap: 0, spread: 1, talon: 0.3, mouth: 1, roar: 1, neck: -0.15, look: -6, tailA: 0.85, tailCurl: -0.1, bx: 7, yaw: 18 }),
    huCall2: h({ hov: 19, lean: -2, wing: -6, flap: 0, spread: 1, talon: 0.3, mouth: 1, roar: 1, neck: 0, look: -4, tailA: 0.9, tailCurl: -0.15, bx: 9, yaw: 18 }),
    huCallF: h({ hov: 26, lean: -18, wing: 48, flap: 0, spread: 0.8, talon: 0.2, mouth: 0.6, roar: 0.4, neck: -0.5, look: -12, tailA: 0.6, bx: 3, yaw: 20 }),
    // Skyfall: on up past the Dive's stall and out of the top of the stage; tipped over and folded up there; falling
    huRise: h({ adv: 0.55, hov: 150, lean: -30, wing: 62, flap: 1, neck: -0.3, tailA: -0.45, spread: 0.4, talon: 0.2 }),
    huGone: h({ adv: 1, hov: 250, lean: -22, wing: 50, flap: 1, neck: -0.2, tailA: -0.4, spread: 0.3, talon: 0.2 }),
    huTip: h({ adv: 1, hov: 230, lean: 54, wing: -40, flap: 0, fold: 0.62, mouth: 0.8, neck: 0.8, tailA: 0.2, trail: 1 }),
    huDrop: h({ adv: 1, hov: 26, lean: 46, wing: -40, flap: 0, fold: 0.55, talon: 0.5, mouth: 1, neck: 0.9, tailA: 0.3, trail: 0.4 }),
  }) });
}

Object.assign(KITS, {
  stag: { name: 'White Stag (stand-in)', art: 'stag', hp: 2600, stats: { str: 34, def: 18, res: 22, spd: 26, eva: 55 }, stagger: 34, weak: ['storm'], resist: ['frost'],
    moves: ['stGore', 'stCharge', 'stFrenzy'], ai: (F, u) => aiMix(F, u, ['stGore', 'stFrenzy', 'stCharge']) },
  bearer: { name: 'Frozen Bearer', art: 'bearer', hp: 4600, stats: { str: 46, def: 34, res: 22, spd: 19, eva: 25, plate: 30 }, stagger: 52, weak: ['fire'], resist: ['frost'],
    moves: ['brSlam', 'brSmash', 'brPound', 'brBarrage'], ai: (F, u) => aiMix(F, u, ['brSlam', 'brPound', 'brSmash', 'brBarrage']) },
  hunter: { name: 'The Hunter (stand-in)', art: 'hunter', hp: 1800, stats: { str: 36, def: 10, res: 20, spd: 30, eva: 20 }, stagger: 26, weak: ['storm'], resist: ['frost'],
    moves: ['huRake', 'huFlurry', 'huStorm', 'huSky'], ai: (F, u) => aiMix(F, u, ['huStorm', 'huRake', 'huSky', 'huFlurry']) },          // (more moves, Hunter: Skyfall takes the borrowed Dive's place)
  rival: { name: 'The Rival (stand-in)', art: 'rival', hp: 1700, stats: { str: 34, def: 20, res: 16, spd: 30, eva: 10 }, stagger: 30, weak: [], resist: ['fire'],
    moves: ['rvChain', 'rvQuick', 'rvFlash', 'rvSun'], ai: (F, u) => aiMix(F, u, ['rvFlash', 'rvChain', 'rvSun', 'rvQuick']) },
});
// test fights for the checking pages (tools/film.html fight=rival, fight=hunter): the duel is the hero alone
if (typeof FIGHTS !== 'undefined') Object.assign(FIGHTS, {
  rival: { name: 'The Rival (stand-in)', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'rival', x: 452, y: FIGHT_Y }] },
  hunter: { name: 'The Hunter (stand-in)', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'hunter', x: 452, y: FIGHT_Y - 6 }] },
});
// what they drop: what their borrowed bodies drop (js/items.js); the stag counts as an elite
if (typeof DROPS_OF !== 'undefined') Object.assign(DROPS_OF, { stag: DROPS_OF.tusker, bearer: DROPS_OF.golem, hunter: DROPS_OF.duskwing, rival: [] });
if (typeof ELITE_KIND !== 'undefined') Object.assign(ELITE_KIND, { stag: true, hunter: true });

// act 2's elite and boss are theirs now (js/acts.js)
// (the checking pages load this file without acts.js or the cutscene player: the story parts below wait for them)
if (typeof ACTS !== 'undefined') ACTS[2].enc.elite = [{ name: 'Elite: The White Stag (stand-in)', kinds: ['stag'] }];
if (typeof ACTS !== 'undefined') ACTS[2].enc.boss = [{ name: 'The Frozen Bearer', kinds: ['bearer'] }];          // (plan 16, Frozen Bearer: its own body and moves in js/foes/bearer*.js; the kit above is the fallback)

// ---------------------------------------------------------------- the story scenes (stand-in panels)
if (typeof CUTSCENE_NAMES !== 'undefined') { CUTSCENE_NAMES.duelist = 'THE DUELIST'; CUTSCENE_NAMES.rival = 'THE RIVAL'; }
if (typeof CUTSCENES !== 'undefined') Object.assign(CUTSCENES, {
  // the duelist, met in the mist (before the stop's choice)
  duelistMeet: [
    { pic: 'duelist-mist', desc: 'Mist between tall dark pines. A masked young fencer in a dark coat glides and spins on frozen ground between three Duskwings, his thin blade flashing. The swordsman and the girl mage arrive at the edge of the trees.',
      lines: [
        { who: 'duelist', mood: 'smirk', text: 'Hey! Don\'t mind me. I\'ve got this.' },
        { who: 'mage', mood: 'surprised', text: 'He doesn\'t have that. Does he have that?' },
        { who: 'hero', mood: 'deadpan', text: 'No.' },
      ] },
  ],
  // after: he walks with them
  duelistJoin: [
    { pic: 'duelist-join', desc: 'The mist thinning on a pine road. The masked fencer gives a small, showy half bow to the swordsman and the girl mage, his blade resting on his shoulder.',
      lines: [
        { who: 'duelist', mood: 'bow', text: 'Thanks. That one was mine and I missed it. Happens.' },
        { who: 'duelist', mood: 'smirk', text: 'I\'m going up too. Mind if I walk with you? I\'m good company. Ask anyone.' },
        { who: 'mage', mood: 'happy', text: 'We don\'t know anyone to ask.' },
        { who: 'duelist', mood: 'laughing', text: 'Perfect. Then I\'m great company.' },
        { who: 'hero', mood: 'neutral', text: 'Keep up.' },
      ] },
  ],
  // the rival, on the road
  rivalMeet: [
    { pic: 'rival-road', desc: 'A misty mountain road. A tall, grinning young swordsman in a long gold-trimmed coat stands in the middle of it, striking a pose, his own ember blade burning with a gold-white fire. The swordsman, the mage and the masked fencer stop in front of him.',
      lines: [
        { who: 'rival', mood: 'grin', text: 'Hold it! Is that an ember blade? On you? That\'s adorable.' },
        { who: 'hero', mood: 'deadpan', text: 'Move.' },
        { who: 'rival', mood: 'posing', text: 'Best sword on the mountain, right here. Here\'s the deal, Matchstick. You and me. Last as long as you can.' },
        { who: 'duelist', mood: 'sly', text: 'Oh, I like him. I hate that I like him.' },
        { who: 'mage', mood: 'worried', text: 'You don\'t have to fight him. Do you have to fight him?' },
        { who: 'hero', mood: 'determined', text: 'Yes.' },
      ] },
  ],
  rivalWon: [
    { pic: 'rival-after', desc: 'The rival sits on a rock on the misty road, laughing, his gold-fire blade across his knees. The white-haired swordsman stands breathing hard, still on guard.',
      lines: [
        { who: 'rival', mood: 'laughing', text: 'Ha! Okay! Okay, that\'s enough. I\'m calling it.' },
        { who: 'rival', mood: 'grin', text: 'One to nothing. Me. Don\'t argue, I was going easy. Mostly.' },
        { who: 'rival', mood: 'generous', text: 'Here. Something for lasting. Nobody lasts. You\'re my rival now, Matchstick.' },
        { who: 'hero', mood: 'deadpan', text: '...Who asked?' },
        { who: 'mage', mood: 'giggle', text: 'Nobody asked.' },
      ] },
  ],
  rivalLost: [
    { pic: 'rival-after', desc: 'The rival sits on a rock on the misty road, laughing, his gold-fire blade across his knees. The white-haired swordsman is down on one knee.',
      lines: [
        { who: 'rival', mood: 'laughing', text: 'Ha! Not bad. Not good, either. Bad, actually. But not bad.' },
        { who: 'rival', mood: 'generous', text: 'Drink that. I don\'t beat hungry people twice. It looks bad. One to nothing, Matchstick.' },
        { who: 'hero', mood: 'hurt', text: '...' },
        { who: 'duelist', mood: 'neutral', text: 'He\'s good. He knows it, too. Same as me, only louder.' },
      ] },
  ],
  // after the frozen bearer: the stranger takes the cold sword
  bearerAfter: [
    { pic: 'bearer-sword', desc: 'The frozen mere at night. The ice is cracked open where a frozen armoured knight has fallen. A dark, cold sword lies on the ice. The man in grey kneels beside it with his paper lantern, wrapping it in cloth. The swordsman, the mage and the masked fencer watch.',
      lines: [
        { who: 'mage', mood: 'surprised', text: 'It\'s him. The lantern man.' },
        { who: 'stranger', mood: 'thankful', text: 'You found him. Thank you. He has been standing in that ice for a very long time.' },
        { who: 'hero', mood: 'neutral', text: 'The sword\'s cold.' },
        { who: 'stranger', mood: 'sad', text: 'It is. When a bearer doesn\'t come home, sometimes the ember goes out. May I take it somewhere safe?' },
        { who: 'duelist', mood: 'cold', text: 'Safe where?' },
        { who: 'stranger', mood: 'smile', text: 'The Abbey. We look after them. Someone ought to. Would you like to see it one day?' },
        { who: 'hero', mood: 'half', text: '...Maybe.' },
        { who: 'stranger', mood: 'smile', text: 'Thank you, all three of you. Do get some sleep tonight.' },
      ] },
  ],
});

// the meeting in the mist plays its scene first, and the fight there ends with him walking with them
if (EVENTS.duelistMeet) {
EVENTS.duelistMeet.cut = 'duelistMeet';
EVENTS.duelistMeet.lines = ['The fencer is holding off three Duskwings at once.', 'One of them drops in behind him.'];
EVENTS.duelistMeet.choices = [
  { label: 'Take the one behind him', sub: 'Fight them together. He joins you.', act: s => { Run.join('duelist'); s.afterCut = 'duelistJoin'; Run.fight({ name: 'In the mist', kinds: ['duskwing', 'duskwing'] }, 'fight'); } },
  { label: 'Shout a warning', sub: 'He wins alone, with a cut to show for it. He joins you.', act: s => { Run.join('duelist'); const p = s.party.find(q => q.kind === 'duelist'); if (p) p.hp = Math.round(p.hpMax * 0.7); Cutscene.play('duelistJoin', () => RunUI.open('map')); } },
];
}

// ---------------------------------------------------------------- the rival's first duel
// The hero alone, no party and no swap. Losing doesn't end the run: he laughs and leaves a potion. Lasting to the
// end (beating his health down) wins a prize. Once ever; after it, he names the hero his rival either way.
EVENTS.rivalDuel = {
  title: 'SOMEONE ON THE ROAD',
  cut: 'rivalMeet',
  lines: ['He wants a duel. Just the two of you.', 'The others will have to watch.'],
  choices: [
    { label: 'Fight him alone', sub: 'One on one. Losing won\'t end the run.', act: s => Run.duel({ name: 'The Rival (stand-in)', kinds: ['rival'] }) },
  ],
};
Run.duel = function (enc) {
  const s = this.s;
  s.duel = true;
  const def = withParty({ name: enc.name, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y, hp: s.hp, hpMax: s.hpMax, stats: this.stats() }], enemies: placeEnemies(enc.kinds) }, [], []);
  def.field = actField(s, 'fight');
  startRunFight(def, (s.seed * 131 + s.n * 7919) >>> 0, this.mods(), 'fight');
};
// how a duel ends (from Run.afterFight)
function duelOver(F) {
  const s = Run.s, hero = F.units.find(u => u.side === 'hero'), won = F.over === 'won';
  s.duel = false;
  Bank.story.rival1 = won ? 'won' : 'lost';
  Bank.story.rivalScore = { him: (Bank.story.rivalScore && Bank.story.rivalScore.him) || 0, you: (Bank.story.rivalScore && Bank.story.rivalScore.you) || 0 };
  if (won) Bank.story.rivalScore.you++; else Bank.story.rivalScore.him++;
  RunUI.stats = F.stats ? Object.assign({}, F.stats) : null;
  if (won) {
    s.hp = hero ? Math.max(1, hero.hp) : 1;
    const g = 30 + Math.floor(s.r() * 9);
    s.gold += g;
    RunUI.reward = { gold: g, boons: Run.offer(3, true), title: 'YOU LASTED', stats: RunUI.stats, drops: [], embers: 0, bottles: [] };
    Bank.save();
    Cutscene.play('rivalWon', () => RunUI.open('reward'));
  } else {
    // he lets him up, and leaves a potion
    s.hp = Math.max(1, Math.round(s.hpMax * 0.35));
    if ((Bank.pouch.potion || 0) < POUCH_MAX) Bank.pouch.potion = (Bank.pouch.potion || 0) + 1;
    Bank.save();
    Cutscene.play('rivalLost', () => { RunUI.msg = null; RunUI.open('map'); });
  }
}

// ---------------------------------------------------------------- act 2's map: the duel on the third row, once
if (typeof actMap === 'function') {
  const act2BaseMap = actMap;
  actMap = function (s) {
    const M = act2BaseMap(s);
    if (s.act === 2 && !Bank.story.rival1) for (const n of Object.values(M.nodes)) if (n.row === 2) { n.type = 'event'; n.event = 'rivalDuel'; }
    return M;
  };
}

// ---------------------------------------------------------------- after the frozen bearer
function act2BossDown(s) {
  if (s.act === 2 && !Bank.story.bearerSword && CUTSCENES.bearerAfter) { Bank.story.bearerSword = true; Bank.save(); s.afterCut = 'bearerAfter'; }
}

// ---------------------------------------------------------------- the hunter drops in
// Once a run at most, from act 2, never on a first visit to the act: a fight may get her too.
const HUNTER_CHANCE = 0.25;
function hunterJoins(s, enc, kind) {
  if (kind !== 'fight' || (s.act || 1) < 2 || s.hunted || s.duel) return enc;
  if (!(Bank.story.beenAct && Bank.story.beenAct[s.act] > 1)) return enc;
  if (s.r() >= HUNTER_CHANCE) return enc;
  s.hunted = true;
  return { name: enc.name + ', and the Hunter', kinds: enc.kinds.slice(0, 2).concat('hunter'), hunter: true };
}
// how many runs have reached each act (for "never on a first visit")
function actVisited(act) {
  const B = Bank.story.beenAct = Bank.story.beenAct || {};
  B[act] = (B[act] || 0) + 1; Bank.save();
}

// ---------------------------------------------------------------- (more moves, Rival and Hunter) their effects and sounds
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // the rival: a bright glint off his blade as he flashes in; his fall from the air; the floor taking it
  rvGlint(S, t) {
    S.swish(t, { dur: 0.12, f0: 2400, fp: 6000, f1: 5000, q: 2.5, gain: 0.05, peak: 0.5, pan: 0.5 });
    S.ring(t + 0.04, { f: 3136, dur: 0.5, gain: 0.06, parts: [1, 1.5, 2.76], vary: 0.005 });
    S.burst(t + 0.04, { dur: 0.015, f: 7000, type: 'highpass', gain: 0.05, air: 0 });
  },
  rvDrop(S, t) {
    S.swish(t, { dur: 0.32, f0: 700, fp: 3400, f1: 3000, q: 1.6, gain: 0.08, peak: 0.9, pan: 0.3 });
    S.tone(t, 0.3, { type: 'triangle', f0: 392, f1: 1175, gain: 0.07, attack: 0.22 });
  },
  rvBoom(S, t) {
    S.burst(t, { dur: 0.03, f: 4500, type: 'highpass', gain: 0.24 });
    S.burst(t, { dur: 0.45, f: 1100, f1: 110, type: 'lowpass', gain: 0.34 });
    S.thump(t, { f0: 115, f1: 42, dur: 0.4, gain: 0.34 });
    S.ring(t + 0.005, { f: 1568, dur: 0.6, gain: 0.04, parts: [1, 2.41, 3.87], bend: 0.67 });
    S.debris(t + 0.03, 5, 0.25, 1000, 2600, 0.04);
  },
  // the hunter: her cry, lower and longer than a Duskwing's; thunder (a crack, then the roll); the gale of her fall
  huCry(S, t) {
    S.tone(t, 0.5, { type: 'sawtooth', f0: 900, f1: 520, gain: 0.065, attack: 0.04, air: 0.5 });
    S.noise(t, 0.5, { filter: 'bandpass', f0: 1800, f1: 1100, q: 4, gain: 0.11, attack: 0.04, air: 0.5 });
    S.scrape(t, { dur: 0.48, f0: 1500, f1: 900, q: 3, gain: 0.06, flutter: 70, peak: 0.2 });
  },
  huThunder(S, t) {
    S.burst(t, { dur: 0.06, f: 3000, type: 'highpass', gain: 0.32 });
    S.scrape(t, { dur: 0.22, f0: 4600, f1: 2000, q: 1.5, gain: 0.12, flutter: 110, peak: 0.05 });
    S.burst(t + 0.02, { dur: 1.2, f: 1200, f1: 70, type: 'lowpass', gain: 0.32 });
    S.thump(t + 0.02, { f0: 75, f1: 30, dur: 0.7, gain: 0.34 });
    for (let i = 0; i < 3; i++) S.burst(t + 0.2 + i * 0.18 + Math.random() * 0.05, { dur: 0.2, f: 500, f1: 120, type: 'lowpass', gain: 0.14 - i * 0.03 });
  },
  huGale(S, t) {
    S.swish(t, { dur: 0.62, f0: 300, fp: 2200, f1: 1800, q: 1.2, gain: 0.1, peak: 0.92, pan: 0.5 });
    S.burst(t + 0.6, { dur: 0.03, f: 3000, type: 'highpass', gain: 0.18 });
    S.burst(t + 0.6, { dur: 0.5, f: 900, f1: 100, type: 'lowpass', gain: 0.3 });
    S.thump(t + 0.6, { f0: 95, f1: 38, dur: 0.42, gain: 0.34 });
    S.debris(t + 0.63, 4, 0.25, 900, 2200, 0.04);
  },
});

// the hunter's storm: a cloud, rain out of it, and lightning that forks on its way down
const HU_BOLT = ['#2a1e58', '#6a58c8', '#a89cff', '#e2deff', '#ffffff'], HU_CLOUD = ['#0e0a1c', '#1a1430', '#2a2248', '#3e3466'];
if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add('huShadow');
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // a bolt from (x0, y0) down to (x1, y1): a jagged trunk, forks off it, thick and white at first, then thin and
  // flickering out (each fork its own hashed path; e.seed changes it)
  huBolt(q, e, u, dt) {
    const f = Math.floor(dt * 30);
    if (u > 0.4 && f % 2) return;
    const thick = u < 0.25, n = Math.max(6, Math.round(Math.hypot(e.x1 - e.x0, e.y1 - e.y0) / 7)), pts = [];
    for (let i = 0; i <= n; i++) { const k = i / n, j = i && i < n ? (hash2(e.seed, i, 3) - 0.5) * 12 : 0; pts.push([Math.round(lerp(e.x0, e.x1, k) + j), Math.round(lerp(e.y0, e.y1, k))]); }
    const seg = (a, b, w) => { if (w) { skLine(q, a[0] - 1, a[1], b[0] - 1, b[1], HU_BOLT[1]); skLine(q, a[0] + 1, a[1], b[0] + 1, b[1], HU_BOLT[2]); } skLine(q, a[0], a[1], b[0], b[1], w ? HU_BOLT[4] : HU_BOLT[3]); };
    // forks: from three points down the trunk, out to one side and down, each with a smaller fork of its own
    if (u < 0.7) for (let b = 0; b < 3; b++) {
      const i0 = 1 + Math.floor(hash2(e.seed, b, 5) * (n - 3)), s = hash2(e.seed, b, 6) < 0.5 ? -1 : 1, len = 3 + Math.floor(hash2(e.seed, b, 7) * 3);
      let p = pts[i0];
      for (let k = 1; k <= len; k++) {
        const np = [Math.round(p[0] + s * (4 + hash2(e.seed, b * 9 + k, 8) * 5)), Math.round(p[1] + 4 + hash2(e.seed, b * 9 + k, 9) * 5)];
        skLine(q, p[0], p[1], np[0], np[1], k < 2 ? HU_BOLT[3] : HU_BOLT[2]);
        if (k === 2 && hash2(e.seed, b, 10) < 0.7) skLine(q, np[0], np[1], np[0] - s * 4, np[1] + 6, HU_BOLT[1]);
        p = np;
      }
    }
    for (let i = 1; i <= n; i++) seg(pts[i - 1], pts[i], thick);
    // where it meets him: a white burst that shrinks
    if (u < 0.35) { const r = Math.round(4 * (1 - u / 0.35)) + 1; q.fillStyle = HU_BOLT[3]; q.fillRect(e.x1 - r, e.y1 - r, r * 2 + 1, r * 2 + 1); fxPx(q, e.x1, e.y1, HU_BOLT[4]); }
  },
  // her shadow on the floor while she is up out of sight: small and faint, sliding over to him, then growing and
  // darkening fast as she falls (e.x0 to e.x1 over the first half, on the floor)
  huShadow(q, e, u) {
    const k = clamp(u / 0.5, 0, 1), x = Math.round(lerp(e.x0, e.x1, smooth(k))), g = u < 0.6 ? 0 : easeIn((u - 0.6) / 0.4);
    const rx = Math.round(9 + 24 * g), ry = Math.max(2, Math.round(rx * 0.28));
    q.save(); q.globalAlpha = 0.45 + 0.35 * g; q.fillStyle = '#120a1e';
    for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2)); q.fillRect(x - w, e.y + j, w * 2 + 1, 1); }
    q.restore();
  },
  // a storm cloud: one dark mass of overlapping lobes that boils in and thins away; lit violet from inside for a
  // moment at each bolt (e.flash: the bolts' times)
  huCloud(q, e, u, dt, t) {
    const inK = smooth(clamp(dt / 0.35, 0, 1)), outK = 1 - smooth(clamp((u - 0.8) / 0.2, 0, 1)), k = inK * outK;
    if (k <= 0.01) return;
    const lit = (e.flash || []).some(f => t >= f - 0.02 && t < f + 0.1);
    q.save(); q.globalAlpha = 0.85 * k;
    for (let i = 0; i < 9; i++) {
      const ox = (hash2(e.seed, i, 1) - 0.5) * e.w * 1.6 + Math.sin(dt * 0.9 + i) * 2, oy = (hash2(e.seed, i, 2) - 0.5) * 10 + Math.cos(dt * 1.1 + i * 2) * 1.5;
      const rx = Math.round((10 + hash2(e.seed, i, 3) * 12) * (0.6 + 0.4 * inK)), ry = Math.round(rx * 0.5), cx = Math.round(e.x + ox), cy = Math.round(e.y + oy);
      for (let j = -ry; j <= ry; j++) {
        const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2));
        q.fillStyle = j > ry * 0.45 ? (lit ? HU_BOLT[1] : HU_CLOUD[2]) : j < -ry * 0.5 ? HU_CLOUD[0] : HU_CLOUD[1];
        q.fillRect(cx - w, cy + j, w * 2 + 1, 1);
      }
    }
    q.restore();
  },
  // rain out of the cloud: short slanted strokes falling fast, blown toward him by the wind of her wings
  huRain(q, e, u, dt) {
    const k = smooth(clamp(dt / 0.4, 0, 1)) * (1 - smooth(clamp((u - 0.8) / 0.2, 0, 1)));
    const n = Math.round(46 * k);
    for (let i = 0; i < n; i++) {
      const ph = (dt * (2.2 + hash2(i, e.seed, 2) * 0.6) + hash2(i, e.seed, 3)) % 1, y = Math.round(lerp(e.y0, e.y1, ph)), x = Math.round(e.x + (hash2(i, e.seed, 1) - 0.5) * e.w * 2 + ph * e.slant);
      skLine(q, x, y, x - Math.sign(e.slant || 1) * 2, y - 4, i % 3 ? '#4a4678' : '#6e6aa0');
    }
  },
});

// the rival's effects: the gold filling his blade at home, the glint of his pose, his fall splitting the floor
if (ART.rival) ART.rival.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), t0 = a.t0, [b1, b2] = a.blows, GOLD = [255, 200, 90];
  const pose = (key, at) => {          // the show-off: a glint off the raised blade
    if (!due(key, at)) return;
    Sfx.play('ting', at - t);
    V.lights.push({ follow: av, r: 22, col: [255, 236, 170], a: 0.3, t0: at, life: 0.26 });
  };
  if (a.id === 'rvFlash') {
    if (b1 && due('h1', b1.L)) V.lights.push({ x: tv.x, y: tv.y - 20, r: 34, col: GOLD, a: 0.22, t0: b1.L, life: 0.12 });
    const bl = a.blows[a.blows.length - 1];
    if (bl) pose('pose', bl.L + 0.5);
  }
  if (a.id === 'rvSun') {
    pose('raise', t0 + 0.4);
    // the blade fills with gold over a second (a hum building), and flares as he sets off
    if (due('glow', t0 + 0.5)) { Sfx.play('charge', t0 + 0.5 - t); V.lights.push({ follow: av, r: 40, col: GOLD, a: 0.32, t0: t0 + 0.5, life: 1.2, grow: true }); }
    if (due('flare', t0 + 1.62)) { Sfx.play('flare', t0 + 1.62 - t); V.lights.push({ follow: av, r: 26, col: [255, 236, 170], a: 0.22, t0: t0 + 1.62, life: 0.2 }); }
    if (due('push', t0 + 1.7)) Fx.dust({ x: a.actor.x - dir * 4, y: a.actor.y, dir, n: 6, t0: t0 + 1.7 });
    if (b1 && due('up', b1.L)) { V.lights.push({ x: tv.x, y: tv.y - 22, r: 36, col: GOLD, a: 0.24, t0: b1.L, life: 0.14 }); Fx.dust({ x: tv.x + dir * 8, y: tv.y, dir, n: 4, t0: b1.L }); }
    if (b2 && due('fall', b2.L)) {
      const T = b2.L;
      Sfx.play('rvBoom', T - t);
      V.shake = { t0: T, amp: 4, down: true, len: 0.3 };
      V.lights.push({ x: tv.x, y: tv.y - 16, r: 56, col: GOLD, a: 0.26, t0: T, life: 0.24 });
      Fx.ring({ x: lerp(av.x, tv.x, 0.5), y: tv.y + 1, r0: 6, r1: 46, life: 0.42, t0: T, tones: ['#fff6d0', '#ffd27a', '#b8802a'] });
      Fx.dust({ x: tv.x - 12, y: tv.y, dir: -1, n: 7, t0: T }); Fx.dust({ x: tv.x + 12, y: tv.y, dir: 1, n: 7, t0: T });
    }
  }
};

// the hunter's effects
if (ART.hunter) ART.hunter.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), t0 = a.t0, STORM = [150, 130, 255];
  const gust = (key, at, n) => { if (due(key, at)) { Fx.dust({ x: av.x + dir * 20, y: a.actor.y, dir, n, t0: at }); Fx.dust({ x: lerp(av.x, tv.x, 0.5), y: a.actor.y, dir, n: n - 1, t0: at + 0.08 }); } };
  if (a.id === 'huStorm') {
    const cx = tv.x - dir * 6, cy = tv.y - 136, bl = a.blows[a.blows.length - 1], life = (bl ? bl.L : t0 + 1.8) + 0.5 - (t0 + 0.08);
    if (due('cloud', t0 + 0.08)) {
      Sfx.play('huGale', t0 + 0.08 - t);
      Fx.kind('huCloud', { x: cx, y: cy, w: 42, t0: t0 + 0.08, life, flash: a.blows.map(b => b.L - 0.04), seed: 11 });
      Fx.kind('huRain', { x: cx, y0: cy + 6, y1: tv.y + 2, w: 34, slant: -dir * 10, t0: t0 + 0.3, life: life - 0.2, seed: 5 });
    }
    a.blows.forEach((b, i) => {
      gust('g' + i, b.L - 0.06, 4);
      if (!due('bolt' + i, b.L - 0.04)) return;
      const T = b.L - 0.04;
      Sfx.play('huThunder', T - t);
      Fx.kind('huBolt', { x0: cx + (i - 1) * 9, y0: cy + 6, x1: tv.x, y1: tv.y - 20, t0: T, life: 0.26, seed: 31 + i * 17 });
      V.lights.push({ x: tv.x, y: tv.y - 60, r: 120, col: STORM, a: 0.36, t0: T, life: 0.16 });
      V.lights.push({ x: tv.x, y: tv.y - 10, r: 40, col: [230, 226, 255], a: 0.3, t0: T, life: 0.1 });
      V.shake = { t0: T, amp: i === 2 ? 3 : 2 };
      Fx.dust({ x: tv.x - 8, y: tv.y, dir: -1, n: 3, t0: T + 0.04 }); Fx.dust({ x: tv.x + 8, y: tv.y, dir: 1, n: 3, t0: T + 0.04 });
    });
  }
  if (a.id === 'huSky') {
    const b = a.blows[0];
    gust('off', t0 + 0.12, 5);
    if (due('f1', t0 + 0.5)) Sfx.play('dFlap', t0 + 0.5 - t);
    if (due('f2', t0 + 0.92)) Sfx.play('dFlap', t0 + 0.92 - t);
    if (!b) return;
    if (due('shadow', t0 + 1.2)) Fx.kind('huShadow', { x0: lerp(a.actor.x, tv.x, 0.55), x1: tv.x, y: tv.y + 1, t0: t0 + 1.2, life: b.L - (t0 + 1.2) });
    // gone: a cry from out of the sky, and the sky flickers once above him
    if (due('cry', b.L - 1.0)) { Sfx.play('huCry', b.L - 1.0 - t); V.lights.push({ x: tv.x, y: tv.y - 170, r: 110, col: STORM, a: 0.26, t0: b.L - 1.0, life: 0.18 }); }
    // the fall: her gale coming down on him, the floor's dust pushed out, and the landing
    if (due('in', b.L - 0.3)) Fx.dust({ x: tv.x, y: tv.y, dir: dir, n: 3, t0: b.L - 0.3 });
    if (due('land', b.L)) {
      V.shake = { t0: b.L, amp: 4, down: true, len: 0.3 };
      V.lights.push({ x: tv.x, y: tv.y - 24, r: 70, col: STORM, a: 0.3, t0: b.L, life: 0.2 });
      Fx.ring({ x: tv.x, y: tv.y + 1, r0: 8, r1: 54, life: 0.44, t0: b.L, tones: ['#e2deff', '#9a8ce8', '#4a3a8a'] });
      Fx.dust({ x: tv.x - 14, y: tv.y, dir: -1, n: 7, t0: b.L }); Fx.dust({ x: tv.x + 14, y: tv.y, dir: 1, n: 7, t0: b.L });
    }
  }
};
