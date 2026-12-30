'use strict';
// THE DIRECTION OF THE SCENES (plan 104, js/alive.js): who looks up, who steps back, who catches whose eye, and when.

// ---------------------------------------------------------------- moves only these scenes need
{
  const V = Alive.V, raw = o => (b, w) => { const q = {}; for (const k in o) q[k] = o[k] * w; b.raw(q); };
  // Rin standing easy keeps her arms at her sides whatever her hands are told, so a hand of hers begins with standing up properly. (Her sword stays where it hung: standing up it goes behind her hair, and it looked gone)
  const hand = x => (b, w) => { const I = SIS_POSES.idle, T = Object.assign({}, SIS_POSES.up, { bYaw: 2.6, bPitch: -0.6 }, x), q = {}; for (const k in T) if (k !== 'hd' && typeof T[k] === 'number' && typeof I[k] === 'number') q[k] = (T[k] - I[k]) * (k[0] === 'b' ? 1 : w); b.raw(q); };
  // Rin: her head and her back; and coming up out of her crouch behind him
  V.road2_down = { dur: 1.3, in: 0.35, out: 0.5, do: raw({ nodd: 2, leanF: 0.12 }) };
  V.road2_up = { dur: 1.2, in: 0.25, out: 0.4, do: raw({ nodd: -1.4, leanF: -0.08 }) };
  V.road2_lean = { dur: 1.1, in: 0.25, out: 0.4, do: raw({ leanF: 0.25 }) };
  V.road2_back = { dur: 0.9, in: 0.14, out: 0.5, do: raw({ leanF: -0.24, nodd: -0.5 }) };
  V.road2_tilt = { dur: 1.2, in: 0.25, out: 0.4, do: raw({ tilt: 1, nodd: 1 }) };
  V.road2_yes = { dur: 0.7, in: 0.12, out: 0.2, do: (b, w, u) => { b.raw({ nodd: 2 * w * Math.max(0, Math.sin(u * 8)), leanF: 0.05 * w }); } };
  V.road2_tall = { dur: 1.6, in: 0.4, out: 0.6, do: raw({ sth: 3.4, leanF: -0.1, nodd: -0.6 }) };
  // her free hand: out in front of her, up beside her head, and on a bottle that isn't going anywhere
  V.road2_point = { dur: 1.1, in: 0.18, out: 0.32, do: hand({ hLf: 52, hLs: -14, hLu: 68 }) };
  V.road2_wave = { dur: 1.1, in: 0.18, out: 0.3, do: (b, w, u) => hand({ hLf: 52, hLs: -20, hLu: 77 + 7 * Math.sin(u * 13) })(b, w) };
  V.road2_keep = { dur: 2, in: 0.3, out: 0.5, do: hand({ hLf: 46, hLs: 2, hLu: 40, leanF: 0.14, nodd: 1 }) };
  // Ash: his neck hardly shows, so it's his back that looks down and up
  V.road2_bend = { dur: 1.3, in: 0.3, out: 0.45, do: raw({ stt: 4, sth: -1 }) };
  V.road2_rear = { dur: 1.2, in: 0.28, out: 0.45, do: raw({ stt: -3 }) };
  // Simon: a look at the foot that did it; feet that still know the steps; a hand that won't keep still; and a sneeze, on the way and here
  V.road2_foot = { dur: 1.5, in: 0.25, out: 0.35, do: (b, w) => { b.toe(3.2 * w); b.head(13 * w); b.lean(0.6 * w); } };
  V.road2_steps = { dur: 2, in: 0.3, out: 0.35, do: (b, w, u) => { const s = Math.sin(u * 7.5); b.head(12 * w); b.lean(0.8 * w); b.toe(2.4 * w * Math.max(0, s)); b.foot(1.6 * w * Math.max(0, s)); b.rise(0.8 * w * Math.max(0, -s)); } };
  V.road2_shake = { dur: 3, in: 0.4, out: 0.6, do: (b, w, u) => { const s = Math.sin(u * 40); b.raw({ lHx: 0.7 * w * s, lEx: 0.35 * w * s }); b.lean(0.22 * w * s); b.head(-9 * w); } };
  V.road2_ah = { dur: 0.9, in: 0.7, out: 0.06, arm: true, do: (b, w, u) => { b.head(-20 * w); b.lean(-3 * w); b.rise(1.6 * w); b.arms(w * clamp(u / 0.8, 0, 1), 'mouth', 1); } };
  V.road2_choo = { dur: 0.3, in: 0.05, out: 0.4, do: (b, w) => { b.head(26 * w); b.lean(6 * w); b.drop(3 * w); b.arms(w, 'mouth'); } };
  // caught by the sleeve: two good pulls away from it, and it doesn't come
  V.road2_tug = { dur: 1.7, in: 0.12, out: 0.35, do: (b, w, u) => { const s = Math.pow(Math.abs(Math.sin(u * 3.9)), 0.7); b.lean(-4.4 * w * s); b.head(-9 * w * s); b.drop(1.6 * w * s); } };
  // Fair: his hat down against his chest; his hat waved; a hand at his collar; a look along the beam; the hat clapped over his hair; the whole of him leaning in to hear
  V.road2_hatDown = { dur: 3, in: 0.7, out: 0.8, do: raw({ lx: -10, ly: 34, ha: 40, cl: 5, cx: 1, tip: 12 }) };
  V.road2_hatWave = { dur: 1.4, in: 0.2, out: 0.35, do: (b, w, u) => { const s = Math.sin(u * 9); b.raw({ lx: (5 + 6 * s) * w, ly: 3 * w, ha: (14 + 16 * s) * w, tip: -3 * w, cl: 3 * w }); } };
  V.road2_tie = { dur: 2, in: 0.35, out: 0.5, do: (b, w, u) => { b.raw({ rx: -10 * w, ry: (-11 + 1.4 * Math.sin(u * 9)) * w, tip: 14 * w }); } };
  V.road2_beam = { dur: 2, in: 0.6, out: 0.6, do: raw({ tip: 20, cl: 3 }) };
  V.road2_hatOn = { dur: 1.6, in: 0.14, out: 0.5, do: raw({ lx: -19, ly: 8, ha: 26, tip: 8, cl: 4 }) };
  V.road2_hear = { dur: 1.4, in: 0.35, out: 0.5, do: raw({ cx: 5, cy: 2, cl: 7, tip: 5 }) };
  // Foul: her head down over what's under her boots, and a hand held out for them to come
  V.road2_bits = { dur: 2.4, in: 0.5, out: 0.6, do: raw({ tip: 26, cl: 7 }) };
  V.road2_come = { dur: 1.6, in: 0.3, out: 0.45, do: (b, w, u) => { b.raw({ lx: (17 - 4 * Math.max(0, Math.sin(u * 8))) * w, ly: (-13 - 4 * Math.max(0, Math.sin(u * 8))) * w, tip: -5 * w }); } };
  // the Lodger's hand on the wall: the two strokes of her chalk (the scene draws them 0.4 s and 1.2 s in)
  V.road2_tally = { dur: 2.3, in: 0.36, out: 0.6, do: (b, w, u) => { const a = clamp((u - 0.4) / 0.64, 0, 1), up = clamp((u - 1.02) / 0.18, 0, 1), c = clamp((u - 1.2) / 0.64, 0, 1); b.raw({ lx: (28 - 3 * up) * w, ly: (9 * (a - up + c) - 6) * w, cx: 3 * w, cl: 5 * w, tip: 3 * w }); } };
  // Otto's head: down
  V.road2_gDown = { dur: 1.6, in: 0.45, out: 0.6, do: raw({ tip: 22, cl: 4, cx: 2, cy: 1 }) };
}

// ---------------------------------------------------------------- the road
// a man asleep in the way. Simon shouts at him, and he's got manners: he answers. Then they all look at Ash
Alive.direct('road.nobody', [
  ['Is he dead', 'mage', 'mouth'], ['tapping his foot', 'duelist', 'peer', { lag: 0.3 }],
  ['Get off the road', 'duelist', 'point'], ['dragons out here', 'archer', 'up', { lag: 0.2 }], ['>hey', 'duelist', 'peer', { lag: 0.1, dur: 0.8 }],
  ['if we leave him', 'archer', 'face', { at: 'hero', lag: 1.0, dur: 0.8 }],
  // woken up
  ['We want a fight', 'duelist', 'tap', { dur: 0.9 }], ['We want a fight', 'mage', 'back', { lag: 0.4 }], ['a proper fight', 'duelist archer mage', 'brace', { gap: 0.25 }],
  // a potion by his hand: Tess is ready in case the hand moves, and Simon knows that bottle
  [['@give', 1.4], 'archer', 'brace', { dur: 1.5, k: 0.8 }], [['@give', 2.0], 'duelist', 'peer'],
  // on their toes, till somebody isn't
  ['Shh. Walk', 'mage', 'hush', { dur: 0.9 }],
  ['@snap', 'duelist', 'start', { k: 0.8 }], ['@snap', 'hero', 'flinch', { lag: 0.2 }], ['@snap', 'archer', 'face', { at: 'duelist', dur: 3.4, lag: 0.6 }], ['stepped over it', 'duelist', 'road2_foot', { lag: -0.2 }],
  ['all of you are', 'archer', 'shake', { lag: 0.2 }],
  // met before
  ['the same guy', 'duelist', 'peer', { lag: 0.3 }], ['Tell me that counts', 'duelist', 'face', { at: 'hero', dur: 1.8 }], ['empty bottle', 'duelist', 'peer', { lag: 0.3 }], ["It's him again", 'duelist', 'neck', { lag: 0.4 }], ['up and he moves', 'archer', 'tilt'],
  // hands out of his pockets
  ['your pockets', 'duelist', 'face', { at: 'hero', dur: 1.3 }], ['@rise', 'archer', 'brace', { lag: 0.2, dur: 1.4 }],
]);

// a workshop with nothing round it, and somebody who takes whatever nobody's using. They only look up once, and it's at Rin
Alive.direct('road.thread', [
  ['No walls', 'archer', 'scan', { dur: 1.3 }], ['No walls', 'healer', 'up', { lag: 0.5 }],
  ['<touch', 'hero', 'start', { k: 0.7, lag: 0.6 }], ['<touch', 'sister', 'road2_back', { lag: 0.8 }],
  ['<me', 'hero', 'chest', { dur: 0.8 }], ['Left end', 'hero', 'road2_bend'], ['<has', 'mage', 'peer', { lag: 0.3 }],
  ['other things', 'archer', 'face', { at: 'left', dur: 1.4, lag: 0.3 }],
  ["don't like them", 'sister', 'shake'], ["don't like them", 'archer', 'brace', { lag: 0.7, dur: 1.4 }],
  // seen to: they come up very close, and Rin is standing right behind him
  ['@mW', 'sister', 'step', { dx: -10, lag: 0.5, dur: 0.38 }], ['@mW', 'mage', 'back', { lag: 0.8 }], ['<arms2', 'mage', 'giggle', { lag: 0.5 }],
  ['@mS', 'hero', 'road2_rear', { dur: 2.3 }], ['@mS', 'mage', 'peer', { dur: 1.9, lag: 0.3 }], ['@mE', 'duelist', 'back', { lag: -0.25, k: 0.8 }],
  ["won't do that", 'hero', 'road2_bend'], ['even see where', 'mage', 'peer'], ['Next time', 'sister', 'road2_back', { lag: 0.3 }], ['Next time', 'mage', 'hug', { lag: 0.7 }],
  // asked about the sky: they close up round her, and she stands up to answer for herself
  ['At the waist', 'mage', 'peer', { lag: 0.4 }],
  ['behind us', 'duelist', 'step', { dx: 13, dy: 3 }], ['behind us', 'archer', 'step', { dx: 12, lag: 0.3 }], ['behind us', 'mage', 'step', { dx: 9, lag: 0.45 }],
  ['<tell', 'sister', 'road2_tall', { dur: 2.4 }], ['stand very still', 'duelist archer mage healer', 'brace', { gap: 0.14 }],
  // went home, and it won't close behind them: his sleeve is in it
  ['do you close it', 'mage', 'peer', { lag: 0.2 }], ['my sleeve out', 'duelist', 'road2_tug', { lag: -0.6 }], ['come open again', 'mage', 'start', { lag: -0.3 }], ['Is there a button', 'duelist', 'up', { lag: 0.2 }], ['<none', 'mage', 'slump', { lag: 0.5 }],
  // met before
  ['cut very badly', 'hero', 'neck', { lag: 0.4 }], ['cut very badly', 'duelist', 'laugh', { k: 0.6, lag: 0.7 }],
  ['Who did the', 'archer duelist mage', 'face', { at: 'healer', dur: 1.9, gap: 0.22 }], ['Even. Very', 'healer', 'down', { lag: 0.6 }],
  ['round the chest', 'hero', 'road2_bend'], ['been eating', 'archer', 'laugh', { k: 0.6, lag: 0.3 }], ["can't close it", 'mage', 'giggle', { lag: 0.2 }], ['needs a button', 'hero', 'face', { at: 'duelist', dur: 1.3, lag: 0.3 }], ['third one down', 'hero', 'road2_bend'],
]);

// ---------------------------------------------------------------- the crossing
// two people on one beam who've never seen each other, and both of them want to know what the other one said
Alive.direct('road.fairfoul', [
  ['Good morning', 'fair', 'road2_hatWave'], ['the blue cup?', 'fair', 'road2_hear', { lag: -0.4 }], ['never seen her', 'fair', 'road2_hatDown', { dur: 4.4 }],
  ['on the bits', 'foul', 'road2_bits', { dur: 3 }], ['<love', 'foul', 'face', { at: 'right', dur: 1.7, lag: -0.3 }],
  ['Was she there', 'fair', 'road2_hear', { dur: 2.4 }], ['<lov2', 'fair', 'road2_hatDown', { dur: 6.4 }], ['<hit2', 'fair', 'road2_beam', { lag: -0.6, dur: 1.6 }], ['good tie on', 'fair', 'road2_tie', { lag: -0.2 }],
  // after the answer
  ['combed my hair', 'fair', 'road2_hatOn', { lag: -0.2 }], ["That's it!", 'fair', 'road2_hatWave'], ['Where did you find', 'fair', 'road2_hear'], ["isn't the one", 'foul', 'road2_bits', { dur: 1.2, lag: -0.4 }], ['Come here', 'foul', 'road2_come'],
  ['Do come back', 'fair', 'road2_hatWave', { dur: 2.2 }],
  // met before
  ["There's a dent", 'foul', 'road2_bits', { dur: 1 }], ['Hello again', 'fair', 'road2_hatWave'], ['Not yet', 'fair', 'road2_hatDown', { dur: 2.4 }], ['put the tie on', 'fair', 'road2_tie'],
]);

// she has put everybody she couldn't save somewhere safe, and one of the bottles has their name on it
Alive.direct('road.modeller', [
  ['<shh', 'sister', 'road2_up', { lag: 0.4 }],
  ['the little one', 'sister', 'road2_point'], ['a lamp on', 'duelist', 'peer', { lag: 0.2 }],
  ['They do.', 'sister', 'road2_back', { lag: 0.6 }], ['nobody was coming', 'sister', 'road2_down', { dur: 1.8 }],
  ['on it.', 'duelist', 'peer', { lag: 0.6 }], ['<saw', 'mage', 'mouth', { lag: -0.4, dur: 0.7 }],
  ['on a wooden deck', 'duelist', 'neck', { lag: 0.1 }], ['on a wooden deck', 'mage', 'down', { lag: 0.6 }],
  ["till the fire's", 'sister', 'road2_yes', { lag: 0.2 }],
  ['Hold it up', 'sister', 'face', { at: 'hero', dur: 6 }], ['Hold it up', 'sister', 'road2_keep', { lag: 0.4, dur: 4.5 }], ['room in there', 'hero', 'road2_rear'],
  // opened it
  ["please don't", 'sister', 'road2_back', { lag: 0.3 }],
  // had something mended
  ['With what', 'sister', 'face', { at: 'hero', dur: 3 }], ['With what', 'duelist', 'laugh', { k: 0.6, lag: 0.6 }], ['a good spoon', 'sister', 'road2_yes'],
  // on their toes past two hundred ships in glass: the ones in front of him see it coming
  ["Don't you dare", 'hero', 'face', { at: 'duelist', dur: 1.7, lag: 1.1 }], ["Don't you dare", 'sister', 'face', { at: 'duelist', dur: 1.4, lag: 1.4 }],
  [['>l2', 0.0], 'duelist', 'road2_ah'], [['>l2', 0.5], 'mage', 'mouth', { dur: 0.7 }], ['<l3', 'duelist', 'road2_choo'], ['<l3', 'hero sister', 'duck', { gap: 0.08, k: 0.7, lag: 0.1 }],
  // met before
  ['got some', 'sister', 'road2_point'], ["didn't know where", 'hero', 'road2_bend', { lag: 0.4 }],
]);

// she's been sat there for nine years waiting for somebody who can play. Simon steps forward, and Tess was there the last time
Alive.direct('road.lodger', [
  ['the door, please', 'hero', 'face', { at: 'left', dur: 1.1, lag: 0.5 }], ["Somebody's down", 'sister', 'road2_up', { k: 0.8 }],
  ['Nine years ago', 'sister', 'face', { at: 'hero', dur: 1.4, lag: 0.7 }], ['>rain', 'hero', 'scan', { lag: -0.2, dur: 1.3 }], ['>rain', 'duelist', 'down', { lag: -0.1, dur: 0.7 }],
  ['any of you play', 'duelist', 'step', { dx: 9, dur: 0.6 }], ['never lost', 'duelist', 'hair'],
  ['Ask him what', 'duelist', 'face', { at: 'archer', dur: 2.2 }], ['Ask him what', 'duelist', 'shake', { lag: 0.7 }], ['to the board', 'mage', 'giggle', { lag: 0.2 }], ['to the board', 'sister', 'road2_tilt', { lag: 0.5 }],
  ['<dn', 'sister', 'road2_yes', { lag: -0.05 }],
  ['So do they', 'sister', 'road2_back', { lag: 0.5 }],
  // played her
  ['standing on it', 'sister', 'road2_down', { lag: 0.4 }], ['standing on it', 'mage', 'down', { lag: 0.7 }], ['standing on it', 'duelist', 'step', { dx: -8, lag: 0.9 }],
  // the lesson
  ['Sit down', 'sister', 'road2_point', { lag: 0.1 }], ['along than I', 'duelist', 'tall', { lag: 0.4 }],
  // went on. It's a draw, and it goes on the wall with the others
  ['<l2', 'lodger', 'road2_tally', { lag: 0.5 }],
  // met before, or Sophie has answered one of the bottles
  ['answered his bottle', 'mage', 'bounce', { lag: 0.2 }], ['The one who moved', 'duelist', 'face', { at: 'hero', dur: 1.3, lag: 0.4 }],
]);

// Simon has waited since he was nine to see this again, and he can't make one joke about it
Alive.direct('road.odile', [
  ['a theater', 'sister', 'bounce', { lag: 0.6, dur: 0.7 }], ['Where is everybody', 'hero', 'scan', { lag: 0.4 }],
  ['fallen over', 'sister', 'road2_lean'], ['got strings', 'sister', 'road2_up', { lag: 0.3, dur: 1.7 }], ["don't touch him", 'sister', 'road2_back', { lag: -0.2 }],
  ["That's Odile", 'duelist', 'up', { lag: -1.1, dur: 3.6, k: 0.9 }], ["That's Odile", 'hero', 'road2_rear', { lag: -0.85, dur: 1.5 }], ["That's Odile", 'sister', 'road2_up', { lag: -0.6, dur: 1.3 }],
  ['<sh', 'duelist', 'hush', { k: 0.8 }], [['<sm', -0.9], 'duelist', 'road2_shake', { dur: 3.8 }],
  ['sat there all', 'mage', 'step', { dx: -11, dy: 2, dur: 0.8 }], ['sat there all', 'mage', 'face', { at: 'duelist', dur: 2.4, lag: 0.9 }],
  ['The roof had', 'duelist', 'up', { dur: 3.6, lag: 0.3, k: 0.8 }], ['could see me', 'duelist', 'step', { dx: 9, dur: 0.8 }],
  ['Your feet', 'duelist', 'road2_steps', { lag: 0.6 }], ['she remembers', 'healer', 'nod', { lag: 0.5 }],
  ["isn't one", 'sister', 'shake'],
  // up on the stage
  ['<f1', 'duelist', 'tall', { lag: -0.15, dur: 1 }],
  // sat down for the show
  ['Yes please', 'sister', 'bounce', { dur: 0.8 }], [['>s3', 0.3], 'mage', 'clap', { dur: 1.6 }], [['<s4', -1.1], 'sister', 'road2_back'], [['<s4', -0.9], 'mage', 'mouth', { dur: 1.2 }],
  // went home, and Simon is the last to look round
  ['Not tonight', 'duelist', 'up', { dur: 0.8 }],
]);

// a very polite man on the water, and his brother under him. Rin sees the brother first
Alive.direct('road.otto', [
  [['>dry', 0], 'mage', 'offer', { dur: 1.2 }], ['And over there', 'sister', 'scan', { dur: 1.4 }],
  ['get my letter', 'hero', 'start', { k: 0.7, lag: -0.5 }], ['get my letter', 'duelist', 'back', { lag: 0.2 }],
  ['one of you get', 'hero', 'face', { at: 'left', dur: 1.5 }], ['sorry about it', 'otto', 'road2_gDown'],
  [['<who', -1.3], 'sister', 'road2_lean', { dur: 1.4 }], ["he's upside", 'sister', 'road2_tilt'],
  ['The ice broke', 'otto', 'road2_gDown', { dur: 2.4 }], ['of us got out', 'hero', 'step', { dx: 12, dur: 0.45, lag: 0.4 }],
  ['how you came', 'sister', 'face', { at: 'hero', dur: 1.8, lag: 0.4 }], [['<him', 0.1], 'sister', 'road2_back'], [['<him', 0.8], 'hero', 'brace', { dur: 1.2 }],
  // told him no: he bows, and she has stopped trusting it
  [['<f2', 1.5], 'sister', 'road2_back', { dur: 1.2 }],
  // posted it for him, and nobody watches him wait
  ["can't reach", 'otto', 'road2_gDown'], [['<p3', 1.7], 'hero', 'brace'], [['<p3', 1.9], 'mage', 'mouth', { dur: 1.4 }], ['Give him a', 'sister', 'face', { at: 'left', dur: 4 }],
  // went back up
  ['wanted upstairs', 'sister', 'road2_wave', { lag: -0.2, dur: 0.7 }],
  // met before
  ['He talks to', 'sister', 'road2_lean'], ['He knocks', 'hero', 'road2_bend', { lag: 0.4 }],
]);

// he's been up here counting how often she sat down, and he would rather fight than say so
Alive.direct('road.rival4', [
  ['>me', 'hero', 'neck', { lag: -0.2, dur: 0.7 }], ['nine people', 'rival', 'laugh', { k: 0.6, lag: 0.3 }], ['sat down twice', 'hero', 'tilt', { lag: 0.8 }],
  ['about the second', 'rival', 'step', { dx: -10, dur: 0.6 }], ['One pebble', 'rival', 'peer', { lag: 0.3 }], ['<fine', 'rival', 'sigh', { lag: 0.4 }],
  ['number ten', 'rival', 'neck', { lag: 0.3 }], ['<sw', 'rival', 'point', { k: 0.8 }], ['<sw', 'hero', 'road2_bend', { lag: 0.6 }],
  ['So I stopped', 'rival', 'shrug'],
  ["I'd like to know", 'rival', 'face', { at: 'right', dur: 2.6 }], ["Wouldn't you", 'rival', 'lean', { lag: 0.1 }],
  // put it out
  ['<f0', 'hero', 'weapon', { lag: 0.1, dur: 1.4 }], ['<f0', 'hero', 'road2_bend', { lag: 0.3 }], [['<f0', 1.2], 'rival', 'nod'], ['See the yellow', 'rival', 'face', { at: 'right', dur: 1.7 }], ['See the yellow', 'rival', 'point', { lag: 0.2, dur: 1.2 }],
  // raced him: he's gone before the end of the sentence
  [['<r1', 1.0], 'hero', 'start'],
  // sat down
  ['up nine ladders', 'hero', 'slump'], ['a rope on', 'rival', 'point', { dur: 1.2 }], [['<s3', 1.1], 'hero', 'palm', { dur: 1.4 }], [['<s3', 1.6], 'rival', 'laugh', { k: 0.8 }],
  // met before
  ['your left foot', 'hero', 'road2_bend'], ['too early', 'rival', 'tap', { dur: 0.8 }], ['I KNOW', 'rival', 'laugh', { k: 0.6, lag: 0.3 }], ['on the ladder', 'hero', 'neck'], ["thought you'd ask", 'hero', 'shrug'],
]);
