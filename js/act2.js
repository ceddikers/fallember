'use strict';
// ACT 2 WITH PLACEHOLDERS (v0.51.0): the story plan's build order, step 5 (docs/plan/12-story.md, sections 3, 6, 8).
// "Act 2: the rival's first duel, the duelist joining, the white stag, the frozen bearer. Then the hunter."
// The user, 2026-12-06: "build what can be built with placeholders for now".
//
// PLACEHOLDERS. None of these has a body of its own yet. Each borrows one that exists, in new colours, so it can
// be fought and its rules tested. Each is named "(stand-in)" until its own is drawn and approved:
//   - (plan 18) the rival has his own body, moves and duel rules now: js/foes/rival.js and rival-moves.js;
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
  // (plan 18, rival: the rival has his own body now, js/foes/rival.js; the stand-in washed gold is gone)
})();

// ---------------------------------------------------------------- their moves: borrowed, renamed, retuned
// copy: a move with a new name (and changes to each blow)
function moveCopy(id, name, blow = {}, o = {}) {
  const m = JSON.parse(JSON.stringify(MOVES[id]));
  m.name = name; Object.assign(m, o);
  m.blows.forEach(b => Object.assign(b, typeof blow === 'function' ? blow(b) : blow));
  return m;
}
Object.assign(MOVES, {
  stGore: moveCopy('gore', 'Antler sweep'), stCharge: moveCopy('charge', 'Mist charge'), stFrenzy: moveCopy('frenzy', 'Stamping fury'),
  brSlam: moveCopy('slam', 'Ice-line cut', { str: 1 }), brSmash: moveCopy('smash', 'Two-handed fall'),
  brPound: moveCopy('pound', 'Cold ember', { inflict: { id: 'weak', n: 2 } }), brBarrage: moveCopy('barrage', 'Frozen string'),
  huRake: moveCopy('rake', 'Talons'), huDive: moveCopy('dive', 'Out of the storm', { str: 1.2 }), huFlurry: moveCopy('flurry', 'Storm flurry'),
});

// ---------------------------------------------------------------- (more moves, Rival and Hunter) moves of their own
// The user, 2026-12-06: "does every enemy in the game have at least 3 moves with differing speeds? bosses need more too".
// (plan 18, rival: the rival's moves are his own now, js/foes/rival-moves.js)
// The hunter: a dive from out of the sky above the stage, and a storm she calls down on him.
Object.assign(MOVES, {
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
});
// (plan 18, rival: his kit and test fight, FIGHTS.rival, are in js/foes/rival-moves.js)
// test fights for the checking pages (tools/film.html fight=hunter): the hunter alone with the hero
if (typeof FIGHTS !== 'undefined') Object.assign(FIGHTS, {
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
if (typeof CUTSCENE_NAMES !== 'undefined') { CUTSCENE_NAMES.rival = 'THE RIVAL'; }
if (typeof CUTSCENES !== 'undefined') Object.assign(CUTSCENES, {
  // the duelist, met in the mist (before the stop's choice)
  duelistMeet: [
    { pic: 'duelist-mist', desc: 'Mist between tall dark pines. A masked young fencer in a dark coat glides and spins on frozen ground between two Duskwings, his thin blade flashing. The swordsman and the girl mage arrive at the edge of the trees.',
      lines: [
        { who: 'duelist', mood: 'smirk', text: 'Stay back! I\'ve got these two.' },
        { who: 'mage', mood: 'worried', text: "There's one behind him. Does he know that?" },
        { who: 'hero', mood: 'determined', text: 'Nope.' },
      ] },
  ],
  // after: he walks with them
  duelistJoin: [
    { pic: 'duelist-join', desc: 'The mist thinning on a pine road. The masked fencer gives a small, showy half bow to the swordsman and the girl mage, his blade resting on his shoulder.',
      lines: [
        { who: 'duelist', mood: 'surprised', text: "Where'd that one come from? Thanks. I'd have lost an ear." },
        { who: 'duelist', mood: 'neutral', text: 'I\'m Simon. You guys are going up? Me too. Mind if I tag along?' },
        { who: 'mage', mood: 'happy', text: 'Sure! How far up have you been?' },
        { who: 'duelist', mood: 'smirk', friends: { mage: 'soft' }, text: 'Past the trees, once. I came back down a lot faster than I went up.' },
        { who: 'hero', mood: 'half', text: 'Stay close this time, will you?' },
      ] },
  ],
  // the rival, on the road
  rivalMeet: [
    { pic: 'rival-road', desc: 'A misty mountain road. A tall, grinning young swordsman in a long gold-trimmed coat stands in the middle of it, striking a pose, his blade raised and crackling with gold-white lightning. The swordsman, the mage and the masked fencer stop in front of him.',
      lines: [
        { who: 'rival', mood: 'grin', text: 'Hold it! Is that an ember blade? You\'ve got one too?' },
        { who: 'hero', mood: 'deadpan', text: 'Yeah. Can you move?' },
        { who: 'rival', mood: 'posing', text: 'What, and miss this? Best sword on the mountain, right here. Come on, Matchstick. You and me! Let\'s see how long you last.' },
        { who: 'duelist', mood: 'neutral', friends: { hero: 'lean' }, cueWord: 'feet', text: 'Careful. Look at his feet. He can get to you from there.' },
        { who: 'mage', mood: 'worried', friends: { duelist: 'tilt' }, cueWord: 'around', text: "We could just walk around him, couldn't we?" },
        { who: 'hero', mood: 'half', with: 'mage', friends: { mage: 'duck', duelist: 'soft' }, cueWord: 'fast', text: 'We could. I want to see how fast he is.' },
        { who: 'hero', mood: 'half', without: 'mage', text: 'All right. Show me what you can do.' },
      ] },
  ],
  rivalWon: [
    { pic: 'rival-after', desc: 'The rival sits on a rock on the misty road, laughing, his gold-fire blade across his knees. The white-haired swordsman stands breathing hard, still on guard.',
      lines: [
        { who: 'rival', mood: 'laughing', text: 'Ha! Okay! That\'s enough. I\'m calling it.' },
        { who: 'rival', mood: 'grin', friends: { duelist: 'tilt' }, cueWord: "me", text: "That's one to nothing, me." },
        { who: 'hero', mood: 'surprised', text: 'You just gave up.' },
        { who: 'rival', mood: 'grin', text: "Don't be ridiculous. I went easy on you. Mostly.", friends: { mage: 'shake' }, cueWord: 'Mostly' },
        { who: 'rival', mood: 'generous', friends: { mage: 'look', duelist: 'soft' }, cueWord: "rival", text: 'Here, take this. I haven\'t had that much fun in years. You\'re my rival now, Matchstick.' },
        { who: 'hero', mood: 'deadpan', friends: { duelist: 'laugh' }, cueWord: "ask", text: 'I didn\'t ask for a rival.' },
        { who: 'rival', mood: 'posing', text: 'You didn\'t have to! See you up the road!' },
      ] },
  ],
  rivalLost: [
    { pic: 'rival-after', desc: 'The rival sits on a rock on the misty road, laughing, his gold-fire blade across his knees. The white-haired swordsman is down on one knee.',
      lines: [
        { who: 'rival', mood: 'laughing', text: 'Ha! Not bad! You held on longer than most.' },
        { who: 'hero', mood: 'hurt', text: "You're not even out of breath." },
        { who: 'rival', mood: 'grin', text: "Nope! Just... give me a second.", friends: { mage: 'tilt' }, cueWord: 'second' },
        { who: 'rival', mood: 'generous', text: "Here, drink that. You look awful, and people are gonna think I was mean about it." },
        { who: 'rival', mood: 'posing', text: "One to nothing! Get some rest, Matchstick. I want a rematch." },
        { who: 'hero', mood: 'hurt', text: '...' },
        { who: 'duelist', mood: 'neutral', friends: { hero: 'soft' }, cueWord: "too", text: 'If it helps, he beat me too. I didn\'t last as long as you did.' },
        { who: 'hero', mood: 'hurt', with: 'duelist', text: "How long did you last?" },
        { who: 'duelist', mood: 'neutral', text: "He was still telling me the rules.", friends: { hero: 'soft' }, cueWord: 'rules' },
        { who: 'hero', mood: 'half', with: 'duelist', text: "Thanks, Simon." },
        { who: 'mage', mood: 'worried', without: 'duelist', text: "Are you okay? Here, let me help you up." },
        { who: 'hero', mood: 'hurt', with: 'mage', without: 'duelist', text: "Yeah. Give me your hand, would you?" },
      ] },
  ],
  // after the frozen bearer: the stranger takes the cold sword
  bearerAfter: [
    { pic: 'bearer-sword', desc: 'The frozen mere at night. The ice is cracked open where a frozen armoured knight has fallen. A dark, cold sword lies on the ice. The man in grey kneels beside it with his paper lantern, wrapping it in cloth. The swordsman, the mage and the masked fencer watch.',
      lines: [
        { who: 'mage', mood: 'surprised', text: "Wait, it's him! The guy with the lantern!" },
        { who: 'stranger', mood: 'thankful', text: 'I heard the ice break. So this is where he was. Thank you for finding him.' },
        { who: 'hero', mood: 'worried', text: "His sword's cold." },
        { who: 'stranger', mood: 'sad', friends: { hero: 'lean' }, cueWord: "out", text: "It is. The ember in it went out years ago. That can happen when a bearer doesn't come home." },
        { who: 'hero', mood: 'worried', friends: { duelist: 'bow' }, cueWord: "out", text: '...They can go out?' },
        { who: 'stranger', mood: 'asking', text: 'They can. May I take it somewhere safe?' },
        { who: 'duelist', mood: 'cold', alt: ['mage', 'hero'], text: 'Safe where?' },
        { who: 'stranger', mood: 'smile', friends: { mage: 'look' }, cueWord: "Abbey", text: 'The Abbey. We look after them there. Someone ought to.' },
        { who: 'hero', mood: 'neutral', text: 'Okay.' },
        { who: 'stranger', mood: 'lantern', text: 'Would you like to come and see them one day?' },
        { who: 'hero', mood: 'half', friends: { mage: 'bow' }, cueWord: "Maybe", text: '...Maybe.' },
        { who: 'stranger', mood: 'smile', text: 'Thank you. Mind the cracks on your way back, and do get some sleep.' },
      ] },
  ],
});

if (typeof CUTSCENES !== 'undefined') {
  for (const id of ['rivalMeet', 'rivalWon', 'rivalLost', 'bearerAfter']) CUTSCENES[id].partyOnly = true;
}

// the meeting in the mist plays its scene first, and the fight there ends with him walking with them
if (EVENTS.duelistMeet) {
EVENTS.duelistMeet.cut = 'duelistMeet';
EVENTS.duelistMeet.lines = ['The fencer is holding off two Duskwings at once.', 'A third drops out of the mist behind him.'];
// (plan 41) the animated meeting (js/scene-duelist.js) already has the joining talk and handshake, so the old
// joining pictures only play when that scene isn't there
const duelistJoinCut = () => (EVENTS.duelistMeet.scene && typeof ANIM_SCENES !== 'undefined' && ANIM_SCENES[EVENTS.duelistMeet.scene]) ? null : 'duelistJoin';
EVENTS.duelistMeet.choices = [
  { label: 'Take the one behind him', sub: 'Fight them together. He joins the party', act: s => { Run.join('duelist'); s.afterCut = duelistJoinCut(); Run.fight({ name: 'In the mist', kinds: ['duskwing', 'duskwing'] }, 'fight'); } },
  { label: 'Shout a warning', sub: 'He wins alone, with a cut to show for it. He joins the party', act: s => { Run.join('duelist'); const p = s.party.find(q => q.kind === 'duelist'); if (p) p.hp = Math.round(p.hpMax * 0.7); if (duelistJoinCut()) Cutscene.play('duelistJoin', () => RunUI.open('map')); else RunUI.open('map'); } },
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
    { label: 'Fight him alone', sub: 'One on one. Losing won\'t end the run', act: s => Run.duel({ name: 'The Rival', kinds: ['rival'] }) },
  ],
};
// (2026-12-10, the user: "in new runs you should add a 'him again..?' sort of event for rematches") after the first
// duel, win or lose, a later run's act 2 may meet him on the road again. Same rules as the first: the hero alone,
// losing doesn't end the run. The score goes on either way.
const rivalTally = () => { const S = Bank.story.rivalScore || {}; return { him: S.him || 0, you: S.you || 0 }; };
EVENTS.rivalAgain = {
  title: 'HIM AGAIN?',
  get lines() {
    const T = rivalTally();
    const score = T.you > T.him ? 'You lead ' + T.you + ' to ' + T.him + '. He says it’s ' + T.him + ' to ' + T.you + '.'
      : T.you < T.him ? 'He leads ' + T.him + ' to ' + T.you + ', and he says so twice.' : 'It’s ' + T.you + ' to ' + T.him + '. He says that’s close enough to winning.';
    return ['The gold coat again, sitting on a milestone like he owns it.', '"Matchstick! I was getting bored. Again?"', score];
  },
  choices: [
    { label: 'Fight him again', sub: 'One on one. Losing won’t end the run. Win: gold and a boon', act: s => { s.rematch = true; s.rivalAgain = 'fought'; Run.duel({ name: 'The Rival, again', kinds: ['rival'] }); } },
    { label: '"Not today."', sub: '+1 Potion each fight anyway', act: s => { s.rivalAgain = 'no'; if ((Bank.pouch.potion || 0) < POUCH_MAX) Bank.pouch.potion = (Bank.pouch.potion || 0) + 1; Bank.save(); RunUI.msg = null; RunUI.open('map'); } },
  ],
};
Run.duel = function (enc) {
  const s = this.s;
  s.duel = true;
  const def = withParty({ name: enc.name, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y, hp: s.hp, hpMax: s.hpMax, stats: this.stats(), od: s.od || 0 }], enemies: placeEnemies(enc.kinds) }, [], []);
  def.field = actField(s, 'fight');
  startRunFight(this.dress(def), (s.seed * 131 + s.n * 7919) >>> 0, this.mods(), 'fight');
};
// how a duel ends (from Run.afterFight)
function duelOver(F) {
  const s = Run.s, hero = F.units.find(u => u.side === 'hero'), won = F.over === 'won';
  s.duel = false;
  if (hero) s.od = hero.od || 0;          // (v0.62.0) the ultimate's gauge goes on
  Bank.story.rival1 = won ? 'won' : 'lost';
  Bank.story.rivalScore = { him: (Bank.story.rivalScore && Bank.story.rivalScore.him) || 0, you: (Bank.story.rivalScore && Bank.story.rivalScore.you) || 0 };
  if (won) Bank.story.rivalScore.you++; else Bank.story.rivalScore.him++;
  RunUI.stats = F.stats ? Object.assign({}, F.stats) : null;
  // A close win should never leave Ash with less HP than a loss. Apply any
  // earned post-fight healing on top, just once, before picking a new boon.
  const rematch = !!s.rematch, remaining = won && hero ? hero.hp : 0;
  if (rematch) s.rematch = false;
  s.hp = Math.max(1, Math.round(s.hpMax * 0.35), remaining);
  if (won) {
    // A duel returns before the usual victory tally in Run.afterFight.
    s.fights++;
    Run.healAfterWin();
    const g = Run.bonusGold(30 + Math.floor(s.r() * 9));
    s.gold += g;
    RunUI.reward = { gold: g, boons: Run.pick(true), title: rematch ? 'ONE MORE FOR YOU' : 'YOU LASTED',
      duelHeal: s.hp - remaining, stats: RunUI.stats, drops: [], embers: 0, bottles: [] };
    if (!rematch && typeof fuSimonOffer === 'function') fuSimonOffer(s, RunUI.reward);
    if (F.duelLevels) lvRunHp(F.duelLevels);
  } else if (!rematch && (Bank.pouch.potion || 0) < POUCH_MAX) {
    Bank.pouch.potion = (Bank.pouch.potion || 0) + 1;
  }
  Bank.save();
  const finish = () => {
    if (!won) RunUI.msg = null;
    RunUI.open(won ? 'reward' : 'map');
  };
  if (rematch) finish();
  else Cutscene.play(won ? 'rivalWon' : 'rivalLost', finish);
}

// ---------------------------------------------------------------- act 2's map: the duel on the third row, once
// On the first trip, either choice at Simon's meeting leads to the duel. Offer
// one evasive foe at the fork after it. Use the real scaled encounter so the
// preview, the fight and a resumed run agree, without spending the run's dice.
function mistFirstFork(M, duel) {
  const enc = ACTS[2].enc.early.find(e => e.kinds.length === 1 && e.kinds[0] === 'stalker');
  if (!enc) return;
  const paths = M.edges[duel.id], stops = paths.map(id => M.nodes[id]), row = duel.row + 1;
  let fight = stops.find(n => n.type === 'fight');
  // If the fork has room, share a neighbour's outer path to the treasure.
  // Keep the lanes in order, a single lane apart at most, with no crossings.
  if (!fight && stops.length < 4) {
    for (const n of stops) {
      for (const d of [-1, 1]) {
        const c = n.c + d, id = row + ',' + c, out = M.edges[n.id], to = out[d < 0 ? 0 : out.length - 1];
        if (c < 0 || c >= MAP_LANES || M.nodes[id] || Math.abs(M.nodes[to].c - c) > 1) continue;
        fight = M.nodes[id] = { id, row, c, type: 'fight' };
        M.edges[id] = [to]; paths.push(id); paths.sort((a, b) => M.nodes[a].c - M.nodes[b].c);
        break;
      }
      if (fight) break;
    }
  }
  // On a full fork trade places with a later fight. Leave elites, fixed
  // events and campfires where they are. A spare Unknown can be a fight too.
  if (!fight) {
    const later = Object.values(M.nodes).find(n => n.row > row && n.type === 'fight' && !n.enc);
    const unknown = stops.find(n => n.type === 'unknown');
    const swap = unknown || stops.find(n => n.type === 'shop' || n.type === 'smith' || (n.type === 'event' && n.road && !n.event));
    if (swap && later) {
      later.type = swap.type;
      if (swap.road) { later.road = true; delete swap.road; }
      fight = swap;
    } else fight = unknown || later;
  }
  if (fight) { fight.type = 'fight'; fight.enc = enc; }
}

if (typeof actMap === 'function') {
  const act2BaseMap = actMap;
  actMap = function (s) {
    const M = act2BaseMap(s);
    if (s.act === 2 && !Bank.story.rival1) {
      const duel = mapGate(M, 2, { type: 'event', event: 'rivalDuel' });
      if (!Bank.story.metDuelist) mistFirstFork(M, duel);
    }
    // (2026-12-10) after the first duel he is on the road every run (the user: "guaranteed but randomly placed but by the
    // time you make it to the boss you 100% have it"): somewhere between the fourth stop and the eighth every road comes together on him
    // (2026-12-15: one stop, not a row of him). Of those rows, one of the two with the least on them to lose.
    if (s.act === 2 && Bank.story.rival1 && (!App.area || App.area === 1)) {
      const rr = makeRng((s.seed * 4111 + 17) >>> 0), nodes = Object.values(M.nodes), rows = [3, 4, 5, 6, 7].filter(r => nodes.some(n => n.row === r));
      const LOSE = { fight: 0, event: 1, unknown: 1, treasure: 9 }, worth = r => nodes.filter(n => n.row === r).reduce((a, n, i, L) => a + (LOSE[n.type] != null ? LOSE[n.type] : 2) / L.length, 0);
      const pool = rows.sort((a, b) => worth(a) - worth(b)).slice(0, 2), row = pool[Math.floor(rr() * pool.length)];
      if (row != null) mapGate(M, row, { type: 'event', event: 'rivalAgain' });
    }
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
  // (plan 18, rival: his sounds are in js/foes/rival.js)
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

// (plan 18, rival: his effects are in js/foes/rival.js)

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
