'use strict';
// THE DIRECTION OF THE SCENES (plan 104, js/alive.js): who looks up, who steps back, who catches whose eye, and when.
// The end of area 3, the walks up to three bosses, the start of area 4.

// Ash hears about his elbow, and in it goes: the sword hand back and close to him, the way she always wanted it
Alive.V.a3_tuck = { dur: 1.5, in: 0.22, out: 0.6, do: (b, w) => { b.raw({ hRf: -7 * w, hRs: -5 * w, hRu: 4 * w }); b.rise(1.2 * w); } };
// Ash's neck hardly shows, so his whole back does it: bent over to look at something low, and a nod you can see
Alive.V.a3_bend = { dur: 1.3, in: 0.3, out: 0.45, do: (b, w) => { b.raw({ stt: 4 * w, sth: -1.1 * w }); } };
Alive.V.a3_nod = { dur: 0.62, in: 0.1, out: 0.15, do: (b, w, u) => { b.raw({ stt: 3.2 * w * Math.max(0, Math.sin(u * 8.5)) }); } };
// his back straightens; he comes all the way up out of his crouch; and a good lean in at something, for him or Tess
Alive.V.a3_rear = { dur: 1.2, in: 0.25, out: 0.4, do: (b, w) => { b.raw({ stt: -3 * w }); } };
Alive.V.a3_stand = { dur: 1.6, in: 0.3, out: 0.5, do: (b, w) => { b.raw({ sth: 2.6 * w, stt: -1 * w }); } };
// (an arm out at something tall: high enough to clear the talk box where she stands low in the picture)
Alive.V.a3_there = { dur: 1, in: 0.18, out: 0.35, arm: true, do: (b, w) => { b.arms(w, 'out', -6); b.head(-5 * w); b.lean(1.2 * w); } };
Alive.V.a3_see = { dur: 1.3, in: 0.28, out: 0.4, do: (b, w) => { b.head(12 * w); b.lean(3.5 * w); } };
// Rin standing easy has her arms at her sides whatever they're told, so a hand of hers starts with standing up on her own two legs
{
  const V = Alive.V, on = x => { const I = SIS_POSES.idle, T = Object.assign({}, SIS_POSES.up, x), q = {}; for (const k in T) if (k !== 'hd' && typeof T[k] === 'number' && typeof I[k] === 'number') q[k] = T[k] - I[k]; return q; };
  const add = (b, w, o) => { const q = {}; for (const k in o) q[k] = o[k] * w; b.raw(q); }, raw = o => (b, w) => add(b, w, o);
  V.a3_sWave = { dur: 1.2, in: 0.16, out: 0.3, do: (b, w, u) => add(b, w, on({ hRf: 5 + 6 * Math.sin(u * 13), hRs: 28, hRu: 110 })) };
  V.a3_sMe = { dur: 1.0, in: 0.18, out: 0.35, do: (b, w) => add(b, w, on({ hLf: 16, hLs: 5, hLu: 62 })) };
  V.a3_sHair = { dur: 1.1, in: 0.2, out: 0.35, do: raw({ hRf: 14, hRs: 9, hRu: 72 }) };          // (from the pose she bounces in)
  V.a3_sDown = { dur: 1.3, in: 0.35, out: 0.5, do: raw({ nodd: 2, leanF: 0.12 }) };
  V.a3_sUp = { dur: 1.2, in: 0.25, out: 0.4, do: raw({ nodd: -1.4, leanF: -0.08 }) };
  V.a3_sLean = { dur: 1.2, in: 0.25, out: 0.4, do: raw({ leanF: 0.25, nodd: 0.6 }) };
  V.a3_sRound = { dur: 1.2, in: 0.35, out: 0.4, do: raw({ hd: -1.6 }) };          // (round, to look into the picture)
  V.a3_sLaugh = { dur: 0.9, in: 0.1, out: 0.3, do: (b, w, u) => b.raw({ leanF: -0.12 * w, nodd: 1.6 * w * Math.max(0, Math.sin(u * 17)) }) };
  // one foot wiped on the sand, and a good look at it while it happens
  V.a3_sWipe = { dur: 1.6, in: 0.2, out: 0.3, do: (b, w, u) => add(b, w, on({ sRf: 3 + 8 * Math.sin(u * 10), sRu: 1.2, nodd: 2, leanF: 0.18 })) };
  V.a3_wipe = { dur: 1.4, in: 0.2, out: 0.3, do: (b, w, u) => { b.head(9 * w); b.lean(0.8 * w); b.raw({ ff: (1.5 + 3.2 * Math.sin(u * 10)) * w, ffy: 0.8 * w }); } };
}

// the kind man from the ice is Celestia's old teacher. It's a reunion for as long as nobody mentions the doors
Alive.direct('strangerAbbey', [
  ['You made it', 'healer', 'tall', { lag: 0.35 }], ['the ice', 'mage', 'peer', { lag: 0.4 }],
  ['<you', 'healer', 'face', { at: 'mage', dur: 1.7 }], ['your seat', 'healer', 'tilt', { lag: 0.4, dur: 1.4 }], ['By the window', 'duelist', 'up', { lag: 0.4 }],
  ['<faces', 'hero', 'face', { at: 'archer', lag: 0.5 }], ['learned to sing', 'mage', 'bounce', { dur: 0.7 }], ['<songs', 'hero', 'free', { lag: 0.3 }], ['every song', 'stranger', 'nod', { lag: 0.4 }], ['upper doors', 'hero', 'free'],
  ['<road', 'archer', 'step', { dx: 9, dy: 2, dur: 0.5 }], ['to the embers', 'hero', 'lean', { dur: 1.2 }], ['<out', 'healer', 'down', { lag: 0.9, k: 0.8 }],
  ['singing in here', 'mage', 'scan', { k: 0.7, lag: 0.3 }], ['Somebody sang', 'mage', 'hug', { lag: 0.6 }],
  ['<come', 'healer', 'face', { at: 'hero', lag: 0.25, dur: 2 }],
  ['<sorry', 'mage', 'mouth', { lag: 0.35 }], ['@ready', 'hero archer duelist', 'brace', { gap: 0.25, lag: 0.2, dur: 1.4 }],
]);

// worn out, and he only steps aside. What's left is between him and Celestia
Alive.direct('strangerThanks', [
  ['stronger than', 'duelist', 'hair', { lag: 0.3 }], ['just letting us go', 'hero', 'face', { at: 'mage', lag: 0.3, dur: 1.5 }],
  ['@aside', 'archer', 'brace', { k: 0.7, dur: 0.8 }], ['say no to you', 'mage', 'down', { k: 0.6, lag: 0.7 }],
  ['still want to close it', 'mage', 'tall', { lag: 0.3 }], ['your way again', 'hero', 'a3_nod', { lag: 0.4 }],
]);

// she walks into his back with her nose in the book; he wants the book, and neither of them wants the water
Alive.direct('shellBeastApproach', [
  [['<sorry', -0.2], 'hero', 'lean', { dur: 0.2 }], ['<sorry', 'mage', 'brow', { lag: 0.1, dur: 1 }], ["That's twice", 'mage', 'down', { k: 0.7, lag: 0.4 }],
  ['carry that book', 'hero', 'offer', { dur: 1.4, k: 1.2, hands: true }], ['carry that book', 'mage', 'hug', { lag: 0.7, dur: 1.4 }], ['See them', 'mage', 'bounce', { dur: 0.6 }],
  ['see the bottom', 'hero', 'a3_bend', { dur: 1.2 }], ['<ice', 'hero', 'face', { at: 'mage', lag: 0.3, dur: 1.4 }], ['by the steps?', 'hero', 'point', { dur: 0.8 }],
  ['>which', 'hero', 'flinch', { lag: 0.25 }], ['>which', 'mage', 'back', { lag: 0.45 }], [['<move', 0.9], 'hero', 'brace', { dur: 1 }],
]);

// somebody's in there. Ash wants him out, Sophie does the sums, and Simon is the one who watches the hand
Alive.direct('frozenBearerApproach', [
  ['<see', 'mage', 'a3_there', { lag: 1.15, dur: 0.9 }], ['<call', 'hero', 'wave', { lag: 0.1 }], ['hear me', 'duelist', 'peer', { lag: 0.4 }],
  ['<out', 'hero', 'face', { at: 'mage', lag: 0.1 }], ['my boot', 'hero', 'a3_bend', { k: 0.8, dur: 0.9 }],
  ['take the sword', 'hero', 'free'], ['take the sword', 'hero', 'offer', { lag: 0.25, dur: 1.2 }], ['ember bearer', 'hero', 'a3_see', { k: 0.8, dur: 1.4 }],
  ['>blade', 'duelist', 'start', { lag: -0.3 }], ['step away', 'hero', 'face', { at: 'duelist', lag: 0.35 }],
  ['heard you', 'hero', 'free', { lag: -0.1 }], ['his grip', 'duelist', 'brace'],
]);

// the ground is letting go under them, and one ember falls the wrong way
Alive.direct('giantsHandsApproach', [
  ['Stay back', 'hero', 'face', { at: 'left', lag: 0.75, dur: 4.6 }], ['whole ledge', 'healer', 'down', { k: 0.8, lag: 0.1 }], ['coming loose', 'duelist', 'step', { dx: -8, dur: 0.4, lag: 0.3 }],
  ['stones are going up', 'healer', 'up', { lag: 0.4 }], ['that ember', 'archer', 'point', { dur: 0.9 }],
  ['I can reach it', 'duelist', 'peer', { lag: 0.3 }], ['<palm', 'mage', 'recoil', { lag: 0.3 }], ['<palm', 'duelist', 'flinch', { lag: 0.55 }],
  ["Where'd", 'hero', 'a3_bend', { k: 0.8, dur: 1.2 }], [['<pull', -0.4], 'healer', 'start'], [['<pull', 0.95], 'hero', 'brace', { dur: 1.2 }],
]);

// all those lights, and he asks for the sword. Ash stands where it happened; the question is his, and nobody touches the answer
Alive.direct('strangerSwords', [
  ['all embers', 'duelist', 'up', { lag: 0.3, dur: 1.3 }], ['touch one', 'mage', 'offer', { lag: 1.9, dur: 1.7 }],
  ["where you're standing", 'hero', 'a3_bend', { lag: 0.1 }], ['by my name', 'duelist', 'back', { lag: 0.4 }],
  ['thought about that', 'hero', 'a3_bend', { lag: 0.2 }], ['walk home', 'hero', 'a3_stand'], ['carrying you', 'hero', 'a3_rear', { lag: 0.4, k: 0.8 }],
  ['<dont', 'archer', 'face', { at: 'healer', lag: 0.5, dur: 1.6 }], ['The big what', 'duelist', 'face', { at: 'archer', dur: 0.9 }],
  ['@show', 'hero', 'a3_rear', { lag: 0.35, k: 1.2, dur: 1.8 }], ['@show', 'mage', 'recoil', { lag: 0.6 }], ['an eighth', 'mage', 'hug', { lag: 0.3 }], ['@draw', 'duelist', 'brace', { lag: 0.3, dur: 1.4 }],
]);

// what an ember is. After her first words the others keep still; they only come alive again when they have to grab on
Alive.direct('area3Truth', [
  ['in my sword', 'hero', 'a3_bend', { k: 0.7 }], ['carrying him', 'hero', 'face', { at: 'mage', lag: -0.3, dur: 2 }], ['Every one. Close', 'mage', 'mouth', { lag: 0.5, dur: 1.6 }],
  ['one in your sword', 'hero', 'a3_bend', { lag: 0.2, dur: 1.8 }],
  ['all going out', 'duelist', 'up', { lag: 0.2 }], ['got my sword', 'duelist', 'brace', { lag: 0.3 }],
  ['out again', 'hero', 'a3_tuck', { lag: 0.7 }],
  ['<promise', 'archer', 'face', { at: 'healer', lag: 0.5, dur: 4.4 }], ['>fault', 'healer', 'nod', { k: 0.7, lag: -0.1 }],
  ['still coming down', 'duelist', 'face', { at: 'archer', dur: 2.2 }], ['his ears', 'duelist', 'tilt', { lag: 0.3 }], ['all of us', 'hero', 'face', { at: 'mage', lag: 0.1, dur: 1.5 }],
  ['Not the scarf', 'mage', 'recoil', { k: 0.9, lag: 0.45 }],
  ['<you', 'healer', 'face', { at: 'stranger', lag: 0.4 }], ['Go home', 'healer', 'nod', { lag: 0.4 }], ['<hold', 'healer', 'free'],
]);

// home, singed, and counted. She's the sixth. Then the others go in, and Ash has a question for the old man
Alive.direct('area3Home', [
  ['>let', 'archer', 'brush', { lag: 0.4, dur: 0.7 }], ['burning', 'mage', 'face', { at: 'duelist', lag: 0.5, dur: 3 }], ["That's you", 'mage', 'giggle', { lag: 0.9, dur: 0.8 }],
  ['One.', 'hero', 'a3_stand', { lag: 0.15, dur: 0.6, k: 0.8 }], ['Two.', 'archer', 'tall', { lag: 0.15, dur: 0.5, k: 0.8 }], ['Three.', 'mage', 'tall', { lag: 0.15, dur: 0.5, k: 0.9 }], ['Four.', 'duelist', 'tall', { lag: 0.15, dur: 0.6 }], ['Five.', 'healer', 'nod', { lag: 0.15, k: 0.8 }],
  ['in where?', 'duelist', 'tilt', { lag: 0.2 }], ['bright red', 'mage', 'point', { dur: 0.9 }], ['bright red', 'archer', 'a3_see', { k: 0.8, lag: 0.4 }],
  ['<in', 'mage', 'face', { at: 'healer', lag: 0.3, dur: 1.5 }], ['Of course I will', 'hero', 'a3_nod', { lag: 0.5 }],
  ['pointed at my sword', 'hero', 'lean', { k: 1.1 }], ["didn't you?", 'hero', 'lean', { k: 1.2 }], ['Still lit', 'hero', 'tilt', { lag: 0.3 }], ['gone anyway', 'hero', 'a3_bend', { lag: 0.4, k: 0.8 }],
  ['sorry, lad', 'hero', 'sigh', { lag: 0.7 }], ['What do you want', 'hero', 'a3_bend', { k: 0.7 }], ['with me tonight', 'hero', 'back', { k: 0.8 }], ['You got short', 'hero', 'a3_stand', { k: 0.8, lag: 0.7, dur: 1.2 }],
]);

// she wants to go through. Nobody likes the hand; Simon asks what he's been carrying about; then they all need somebody to hold on to
Alive.direct('a4Ask', [
  [['>here', -0.7], 'hero', 'a3_bend', { dur: 0.9 }], ['go through', 'mage', 'up', { lag: 0.4 }], ['go through', 'duelist', 'back', { lag: 0.9 }], ['<thru', 'hero', 'a3_nod'],
  ['up to my shoulder', 'duelist', 'shiver', { k: 0.8, lag: 0.3 }],
  ['my head off', 'duelist', 'neck', { lag: -0.1 }], ['<nice', 'hero', 'face', { at: 'duelist', lag: 0.2, dur: 2.6 }], ['all these people', 'mage', 'up', { lag: 0.2 }], ['a shout', 'healer', 'nod', { lag: 0.4 }],
  ['<roof', 'mage', 'face', { at: 'duelist', lag: 0.5 }], ['Burned', 'mage', 'mouth', { lag: 0.4 }], ['was somebody', 'hero', 'a3_bend', { lag: 0.4 }], ['put it out', 'healer', 'down', { lag: 0.4, k: 0.8 }],
  ['<falling', 'mage', 'free'], ['another one', 'mage', 'pointUp', { dur: 1.1 }], ['another one', 'archer', 'up', { lag: 0.6 }], ['another one', 'duelist', 'up', { lag: 0.9, k: 0.8 }],
  ['that tree', 'hero', 'a3_bend', { dur: 1.6 }], ['just me', 'mage', 'laugh', { k: 0.8, lag: 0.1, dur: 0.8 }],
  ['on to somebody', 'mage', 'bounce', { dur: 0.7 }], ['on to somebody', 'duelist', 'face', { at: 'archer', lag: 0.25, dur: 1.1 }], ['on to somebody', 'healer', 'scan', { lag: 0.6, dur: 1 }],
]);

// a heap of people on the floor of a sea, and then there's one more of them, with feet
Alive.direct('a4Up', [
  ['<feet', 'archer', 'a3_see', { k: 0.8, lag: 0.4, dur: 1.8 }], ['<nobody', 'archer', 'face', { at: 'left', dur: 1.7 }], ['<nobody', 'duelist', 'slump', { k: 0.8, lag: 0.7, dur: 0.9 }],
  ['<all', 'hero', 'face', { at: 'left' }], ['>check', 'hero', 'free', { lag: 0.6 }],
  ['Where are you', 'hero', 'a3_stand', { dur: 1.8 }], ['Where are you', 'duelist', 'scan', { lag: 0.5 }],
  ['Down here', 'duelist', 'start', { lag: 0.25 }], ['got hands', 'mage', 'mouth', { lag: 0.5 }], ['my hair', 'sister', 'a3_sHair'],
  ['a FOOTPRINT', 'archer', 'a3_see', { lag: 0.2 }], ['a FOOTPRINT', 'duelist', 'down', { lag: 0.8 }],
  ['for months', 'duelist', 'recoil', { k: 0.7, lag: 0.3 }], ['<private', 'mage', 'start', { lag: 0.1 }], ['<private', 'hero', 'a3_rear', { lag: 0.35, k: 1.3 }], ['good night', 'hero', 'shrug', { lag: -0.2 }],
  ['"my sister', 'hero', 'neck', { lag: 0.4 }], ['You got so tall', 'hero', 'a3_stand', { lag: 0.7, dur: 2 }],
  ['doing it again', 'sister', 'a3_sLaugh', { lag: 0.4 }],
  ['Those are boats', 'archer', 'point', { dur: 1.1 }], ['bottom of the sea', 'duelist', 'up', { lag: 0.3 }], ["where's the sea", 'sister', 'a3_sRound'], ["That's a town", 'duelist', 'brow', { lag: 0.2, dur: 1.2 }],
  ['<she', 'hero', 'a3_bend', { lag: 0.5, k: 0.8 }],
]);

// the friendliest woman on the beach, until she holds the lamp to his face. Only one of them is allowed in, so they all go
Alive.direct('a4Early', [
  ['in the middle', 'mage', 'down', { lag: 0.1 }], ['in the middle', 'duelist', 'step', { dx: -7, dur: 0.4, lag: 0.35 }], ['Hi! Is', 'sister', 'a3_sWave'],
  ["soup on", 'duelist', 'tall', { lag: 0.2 }], ['where I step', 'mage', 'peer', { lag: 0.2 }],
  [['<for', 1.8], 'hero', 'back', { dur: 2.4 }], ['at your face', 'sister', 'a3_sLean', { lag: 0.1 }], ['breathing.', 'mage', 'chest', { lag: 0.7 }], ['Off the path', 'archer', 'back', { lag: 0.3 }],
  ['<me', 'sister', 'a3_sMe'], ['stay here', 'hero', 'a3_stand', { lag: 0.2 }], ['your families', 'archer', 'a3_see', { k: 0.9, lag: 0.4, dur: 1.6 }],
  ['that last time', 'sister', 'a3_sDown', { lag: 0.4 }], ['that last time', 'hero', 'step', { dx: -11, dy: -4, dur: 0.6, lag: 0.2 }], ['going with her', 'sister', 'a3_sUp', { lag: 0.4 }],
  ["I'm coming too", 'archer', 'step', { dx: 10, dy: 2, dur: 0.6, lag: 0.7 }], ["I'm coming too", 'duelist', 'step', { dx: 13, dy: 3, dur: 0.7, lag: 1.1 }], ["I'm coming too", 'healer', 'step', { dx: 10, dur: 0.6, lag: 1.3 }],
  ['past me first', 'hero duelist archer', 'brace', { gap: 0.2, lag: 0.2, dur: 1.3 }],
]);

// they've knocked down somebody's grandmother, and the giant they fought was only trying to help
Alive.direct('a4Lamp', [
  ['with the lamp', 'duelist', 'neck', { lag: 0.3 }], ['after me', 'mage', 'tilt', { lag: 0.3 }], ['Nine years', 'mage', 'mouth', { lag: 0.4 }], ['ran away', 'archer', 'scan', { lag: 0.2 }],
  ['<mistake', 'sister', 'face', { at: 'hero', lag: 0.3 }], ['reached for us', 'hero', 'a3_bend', { lag: 0.2, dur: 1.5 }], ['<knew', 'hero', 'a3_nod', { k: 0.8 }], ['<let', 'sister', 'free', { lag: 0.4 }],
  ['through town', 'archer', 'a3_see', { lag: 0.2 }], ["I'll shout", 'sister', 'a3_sLaugh', { lag: 0.3 }],
  ['wipe your feet', 'sister', 'a3_sWipe', { lag: 0.3 }], ['wipe your feet', 'duelist', 'a3_wipe', { lag: 1.1 }],
]);
