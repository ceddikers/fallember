'use strict';
// THE DIRECTION OF THE SCENES (plan 104, js/alive.js): who looks up, who steps back, who catches whose eye, and when.

// the dinner nobody ordered: Simon is the only one who's glad of it, till the key turns
Alive.direct('a4Dinner', [
  ['coats', 'mage', 'hug', { dur: 1.2 }], ['coats', 'archer', 'back', { lag: 0.35 }],
  ['After dinner', 'healer', 'tilt', { lag: 0.3 }],
  ['<what', 'duelist', 'peer', { dur: 1.2 }], ['dinner?', 'sister', 'up', { lag: 0.3, k: 0.7 }],
  ['<sim', 'archer', 'lean', { dur: 0.7 }], ['<ask', 'duelist', 'face', { at: 'archer', dur: 1.5 }], ['<ask', 'duelist', 'shrug', { lag: 0.15 }],
  [['<lock', 2.0], 'healer archer mage', 'start', { gap: 0.09 }], [['<lock', 2.2], 'duelist', 'tall'],
  ['<did', 'mage', 'face', { at: 'healer', dur: 1.6 }], ['<did', 'mage', 'mouth', { lag: 0.7 }],
  ['please', 'hero', 'offer', { dur: 0.8 }],
  ['sixty places', 'sister', 'scan'], ['Sixty!', 'archer', 'back', { k: 0.7 }],
  ['SOUP', 'mage hero archer duelist', 'flinch', { gap: 0.07 }], ['SOUP', 'duelist', 'down', { lag: 1.1, k: 0.6 }],
  ['<think', 'sister', 'lean'], ['>think', 'hero', 'face', { at: 'sister', dur: 0.8 }], ['>think', 'hero', 'breath', { lag: 0.8 }],
  ['<cold', 'sister', 'a4_tilt', { lag: 0.9, dur: 1.6 }],
  ['<key', 'hero', 'offer', { dur: 1.3 }], ['<key', 'duelist', 'brace', { lag: 0.5 }],
  ['only rule', 'mage', 'chest'],
]);

// ---------------------------------------------------------------- moves only these scenes need
{
  const V = Alive.V, raw = o => (b, w) => { const q = {}; for (const k in o) q[k] = o[k] * w; b.raw(q); };
  // Rin standing easy is drawn with her arms at her sides whatever her hands are told, so a hand of hers begins with standing up properly
  const hand = (f, s, u, x) => (b, w) => { const I = SIS_POSES.idle, T = Object.assign({}, SIS_POSES.up, { hLf: f, hLs: s, hLu: u }, x), q = {}; for (const k in T) if (k !== 'hd' && typeof T[k] === 'number' && typeof I[k] === 'number') q[k] = (T[k] - I[k]) * w; b.raw(q); };
  // Rin on her feet: her head, her back, and her whole self turned round to look into the picture (a door, a hill, the sea)
  V.a4_down = { dur: 1.3, in: 0.35, out: 0.5, do: raw({ nodd: 2, leanF: 0.12 }) };
  V.a4_up = { dur: 1.2, in: 0.25, out: 0.4, do: raw({ nodd: -1.4, leanF: -0.08 }) };
  V.a4_lean = { dur: 1.1, in: 0.25, out: 0.4, do: raw({ leanF: 0.25 }) };
  V.a4_tilt = { dur: 1.2, in: 0.25, out: 0.4, do: raw({ tilt: 1, nodd: 1 }) };
  V.a4_in = { dur: 1.2, in: 0.35, out: 0.4, do: raw({ hd: -1.6 }) };
  V.a4_laugh = { dur: 0.9, in: 0.1, out: 0.3, do: (b, w, u) => { b.raw({ leanF: -0.12 * w, nodd: 1.6 * w * Math.max(0, Math.sin(u * 17)) }); } };
  V.a4_point = { dur: 1.1, in: 0.18, out: 0.32, do: hand(46, 3, 70) };
  // and sat by the fire
  V.a4_sitHair = { dur: 1.1, in: 0.22, out: 0.35, do: raw({ hLf: 18, hLs: 16, hLu: 66 }) };
  // Ash: his neck hardly shows, so it's his back that looks down and up; and he comes up out of his crouch when it's over
  V.a4_bend = { dur: 1.3, in: 0.3, out: 0.45, do: raw({ stt: 4, sth: -1 }) };
  V.a4_rear = { dur: 1.2, in: 0.28, out: 0.45, do: raw({ stt: -3 }) };
  V.a4_ease = { dur: 1.6, in: 0.4, out: 0.6, do: raw({ sth: 2.6 }) };
  V.a4_nod = { dur: 0.62, in: 0.1, out: 0.15, do: (b, w, u) => { b.raw({ stt: 3.2 * w * Math.max(0, Math.sin(u * 8.5)) }); } };
  // looking round behind him without getting up
  V.a4_round = { dur: 1.2, in: 0.25, out: 0.35, do: raw({ twist: 0.8, stt: -2 }) };
  // Ash, a tree: one crooked branch in front, one behind, and not a word about it
  V.a4_tree = { dur: 5, in: 0.5, out: 0.7, do: (b, w, u) => { b.raw({ hRf: -60 * w, hRu: (50 + 1.5 * Math.sin(u * 1.7)) * w, hLf: 70 * w, hLu: (62 + 1.5 * Math.sin(u * 1.7 + 1)) * w, stt: -2 * w }); } };
  // a hand held up in front of her, and a good look at it: how many fingers was that
  V.a4_hand = { dur: 1.6, in: 0.25, out: 0.4, arm: true, do: (b, w, u) => { b.arms(w, 'guard', 0.7 * Math.sin(u * 7)); b.head(7 * w); b.lean(0.6 * w); } };
}

// ---------------------------------------------------------------- area 4, act 2
// a made bed for every one of them, and how well somebody knows them: Sophie's is the one that frightens, Rin's is the one that hurts
Alive.direct('a4Doors', [
  ['<who', 'duelist', 'up', { lag: 0.5 }], ['Oh.', 'mage', 'start', { k: 0.6 }],
  ['<me', 'sister', 'face', { at: 'mage' }], ['Two candles', 'sister', 'a4_up', { lag: 0.4 }], ['like the dark', 'mage', 'hug', { dur: 1.2 }],
  ['<lots', 'hero', 'shrug', { k: 0.8, lag: 0.2 }], ['by my boots', 'hero', 'a4_bend', { k: 0.8 }],
  ['over here', 'mage', 'offer', { dur: 1.3 }], ['<other', 'hero', 'peer'], ['<boots', 'sister', 'a4_lean', { lag: 0.3 }],
  ['>boots', 'mage', 'back', { dur: 0.9 }], ['>please', 'mage', 'sigh', { lag: 0.2 }], ['>please', 'sister', 'free'],
  ['<sm2', 'mage', 'nod', { k: 0.8 }], ['back of my head', 'duelist', 'hair'],
  ['<nolook', 'hero', 'a4_rear', { k: 0.8 }],
  ['warmed the', 'healer', 'chest'], ['sheets', 'archer', 'tall', { lag: 0.25, dur: 0.5 }], ['Come out', 'archer', 'offer', { dur: 1.3 }],
  ['one foot', 'healer', 'tap', { dur: 0.9 }], ['the hair', 'mage', 'giggle', { lag: 0.4, k: 0.8 }],
  ["Here's me", 'sister', 'a4_in', { dur: 1.1 }], ['light on', 'hero', 'a4_rear', { k: 0.8 }], ['<waited', 'hero', 'peer', { lag: 0.2 }],
  ['on for me', 'sister', 'a4_down'], ['>go', 'sister', 'a4_in', { dur: 0.7, lag: -0.2 }],
]);

// he sits down for the first time in his life, and everybody who was just fighting him finds out they're hungry
Alive.direct('a4Chairs', [
  ["they're like", 'mage', 'tilt', { lag: 0.3 }], ['had a minute', 'hero', 'a4_ease', { lag: 0.2 }],
  ['really good', 'mage', 'lean', { lag: 0.3 }], ['stepped in it', 'hero', 'a4_bend', { dur: 1.1 }],
  ['Catch!', 'mage', 'up', { lag: 0.25, dur: 0.8 }],
  ['<pier', 'hero', 'a4_bend', { lag: 0.2, k: 0.7 }], ['soup first', 'sister', 'face', { at: 'hero', dur: 1.6 }], ['soup first', 'duelist', 'tall', { lag: 0.3 }],
  ['<door', 'hero', 'shrug'], ['pull up a chair', 'sister', 'hop', { k: 0.7, lag: 0.2 }],
  ['sign the book', 'mage', 'tall', { lag: 0.2 }], ['ever gone out', 'sister', 'a4_down', { lag: 0.3 }],
  ['<put', 'mage', 'chin', { dur: 1.1 }], ['<wrote', 'sister', 'a4_lean', { lag: 0.4 }],
]);

// ---------------------------------------------------------------- area 4, act 3
// the hill at the end of the ropes is somebody's back: first they're afraid of it, then they're sorry for it
Alive.direct('a4Back', [
  ['the rail', 'archer', 'brace', { lag: 0.2 }], ['<stop', 'hero', 'face', { at: 'sister', dur: 2 }], ['<stop', 'duelist', 'brush', { lag: 0.7 }],
  ['all the way out', 'sister', 'a4_in', { dur: 1.8 }], ['that hill', 'archer', 'peer', { lag: 0.2 }], ['<hill', 'mage', 'brow', { lag: -0.1, dur: 0.8 }],
  ['I counted', 'mage', 'a4_hand', { lag: 0.3 }],
  ['both arms', 'hero', 'face', { at: 'right', dur: 2 }], ['both arms', 'duelist', 'down', { lag: 0.9, k: 0.7 }],
  ['<long', 'sister', 'a4_in', { lag: 0.3, dur: 2 }], ['My arms', 'sister', 'a4_down', { lag: 0.3 }],
]);

// the list: nine years and one name crossed off it, and the one it belongs to is standing there
Alive.direct('a4List', [
  ['the Harbour Master', 'sister', 'a4_lean', { lag: 0.2 }], ['by yourselves', 'mage', 'nod', { lag: 0.5 }], ['your help', 'hero', 'offer'],
  ['how many names', 'hero', 'a4_bend', { k: 0.8 }], ['how many names', 'mage', 'lean', { lag: 0.5 }], ['still down there', 'sister', 'a4_down', { lag: 0.2 }],
  ['Yours, love', 'sister', 'start', { lag: 0.15 }], ['Yours, love', 'hero', 'face', { at: 'sister', lag: 0.3 }], ['<best', 'hero', 'free'],
  ['crush them', 'mage', 'hug', { lag: 0.3 }], ['kept asking.', 'sister', 'a4_down', { dur: 2 }],
  ['the boats out', 'sister', 'a4_up'],
  ["said he'd", 'hero', 'neck'], ['Get off', 'duelist', 'back', { lag: 0.25, dur: 0.8 }],
  ['let me talk', 'hero', 'offer', { dur: 1.4 }], ['put you off', 'archer duelist', 'brace', { gap: 0.3, lag: 0.2 }],
]);

// one finger, a hole that's closing, and then the sea: nobody has time to be anything but scared, till there's water
Alive.direct('a4Sea', [
  ['talk to him', 'hero', 'a4_rear'], ['talk to him', 'sister', 'a4_in', { lag: 0.4, dur: 1.5 }],
  ['<hand', 'hero', 'face', { at: 'archer', lag: 0.3, dur: 2.8 }], ['<hand', 'sister', 'face', { at: 'archer', lag: 0.8, dur: 2.2 }], ['his finger', 'archer', 'pointUp', { dur: 1.1 }],
  ['on the sand', 'archer', 'brow', { dur: 2.6 }], ['on the sand', 'duelist', 'scan', { lag: 0.7 }],
  ['by the boats', 'sister', 'a4_in', { lag: 0.4, dur: 1.8 }], ['HEY! I know', 'sister', 'start', { k: 0.8, lag: 0.2 }],
  [['<arms', -1.1], 'mage duelist healer', 'recoil', { gap: 0.16 }],
  [['<back', -2.7], 'hero mage duelist healer', 'flinch', { gap: 0.07 }],
  ['<stop', 'sister', 'a4_in', { lag: 0.7, dur: 1.4 }],
  ['Just there', 'sister', 'a4_point', { dur: 1.4 }], ['all of you', 'mage', 'mouth', { lag: 0.1 }], ['Listen', 'healer', 'tilt', { lag: 0.3 }],
  [['>water', -0.6], 'sister', 'a4_in', { dur: 2.4 }], [['>water', 0.2], 'mage', 'bounce'],
  ['The lighthouse', 'archer', 'brow', { lag: 0.2 }], ['get it lit', 'mage', 'nod', { lag: 0.3 }],
  ['any of you', 'archer', 'face', { at: 'left', dur: 1.7 }], ['any of you', 'mage', 'face', { at: 'left', dur: 1.5, lag: 0.35 }], ['any of you', 'healer', 'shake', { lag: 0.9 }],
  ['<do', 'duelist', 'hip', { lag: 0.3, dur: 1.5 }], ['<do', 'archer', 'palm', { lag: 0.6 }],
]);

// she picks the lot of them up. Six short scenes, one after each lost fight: every beat belongs to one of them
Alive.direct('a4Carry', [
  ['Knives', 'mage', 'flinch', { lag: 0.35 }],
  ["really can't", 'hero', 'shake', { lag: 0.3, k: 0.8 }],
  ['the skinny one', 'duelist', 'tall', { lag: 0.4, k: 1.3 }],
  ['back there', 'hero', 'a4_round', { dur: 1.3 }],
  ['learned to duck', 'hero', 'a4_bend', { lag: 0.4 }],
  ["I didn't say it", 'mage', 'giggle', { lag: 0.3 }],
]);

// ---------------------------------------------------------------- the three fires
// her first bread in years. Sophie asks the one question too many, and Ash forgets he has a mouth of his own
Alive.direct('a4Bread', [
  ['<mine', 'sister', 'face', { at: 'healer' }], ['<love', 'sister', 'free'],
  ['I love bread', 'duelist', 'laugh', { lag: 0.3, k: 0.6 }],
  ['ate at home', 'archer', 'look', { lag: 0.2 }], ['even sit down', 'hero', 'a4_bend', { lag: 0.2, dur: 1.8, k: 0.7 }],
  ['>butter', 'mage', 'face', { at: 'left', dur: 3, lag: -0.3 }], ['>butter', 'mage', 'sigh', { lag: 0.2 }],
  ['<take', 'hero', 'shake'], ['<not', 'sister', 'tilt'],
  ['really loud', 'sister', 'back', { lag: 0.1, dur: 0.6 }], ['really loud', 'healer', 'laugh', { lag: 0.5, k: 0.6 }], ['catch up on', 'hero', 'laugh', { k: 0.8 }],
]);

// "when we get home": a game about the show they'll put on, till she hears herself say it. Then Simon gives it to her tonight
Alive.direct('a4Laid', [
  ["I'm good", 'archer', 'shake'],
  ['All of us', 'archer', 'back', { lag: 0.3, k: 0.8 }], ['<part', 'sister', 'bounce', { k: 0.7 }],
  ['got the hair', 'sister', 'a4_sitHair', { lag: 0.4 }], ['be a tree', 'hero', 'face', { at: 'duelist', dur: 1.4 }], ['been a tree', 'hero', 'a4_tree', { dur: 6.8 }], ['>tree', 'mage', 'giggle', { lag: 0.2 }],
  ['>cost', 'sister', 'down', { lag: -0.3, dur: 2.2 }],
  ['>bunk', 'healer', 'sigh', { lag: 0.3 }], ['<here', 'sister', 'scan', { dur: 1.2 }],
  ['on a roof', 'mage', 'peer', { lag: 0.3 }], ['>small', 'mage', 'clap'], ['<again', 'healer', 'laugh', { lag: 0.6, k: 0.6 }],
  ['getting the fire', 'hero', 'tilt', { lag: 0.4 }], ['>did', 'archer', 'down', { lag: 0.2, k: 0.7 }], ['Want half', 'hero', 'offer', { lag: 0.5 }],
]);

// just the two of them, their feet over the side: he asks the one thing he's been walking slowly to put off
Alive.direct('a4Edge', [
  ['at a bucket', 'sister', 'laugh', { lag: 0.4, k: 0.6 }], ['<when', 'hero', 'breath', { lag: -0.8 }], ["aren't you", 'hero', 'a4_bend', { lag: 0.3, dur: 1.4, k: 0.5 }],
  ['<ok', 'hero', 'a4_nod', { k: 0.8 }], ['<no', 'hero', 'shake', { k: 0.8 }], ['<is', 'sister', 'up'], ['<idk', 'hero', 'shrug'], ['>idk', 'sister', 'laugh', { k: 0.6 }],
  ['>ex', 'hero sister', 'breath', { lag: 0.6, gap: 0.5 }],
]);

// ---------------------------------------------------------------- area 5, setting out
// everybody has brought something, nobody has brought a chart, and he's already on board
Alive.direct('a5Quay', [
  [['>pier2', 0.55], 'rival', 'brace'], [['>pier2', 0.6], 'sister', 'start', { k: 0.8 }], ["Wednesday's a pie", 'sister', 'a4_lean', { lag: 0.3 }], ['Wednesday today', 'hero', 'sigh', { lag: 0.3 }],
  ['You. You', 'archer', 'back', { k: 0.8 }], [['<blank', -0.7], 'archer', 'offer', { dur: 0.45 }], [['<blank', -1.12], 'sister', 'a4_down', { dur: 0.45, k: 1.2 }], ['every night', 'archer', 'tilt', { lag: 0.3 }], ['it was gone', 'sister', 'a4_down', { lag: 0.3 }],
  ['on your left', 'sister', 'face', { at: 'left', dur: 1.3, lag: 0.2 }], ['Do your best', 'sister', 'face', { at: 'hero', dur: 1.3, lag: 0.3 }],
  ['<why', 'sister', 'a4_in', { lag: 0.6, dur: 2 }],
  ['<company', 'rival', 'face', { at: 'right', dur: 2 }], ['>now', 'rival', 'brace', { k: 0.8 }], ['no name', 'hero', 'neck', { lag: 0.3 }],
]);

// one finger, very carefully: a small goodbye, and then the big one nobody had time for
Alive.direct('a5Push', [
  ['<go', 'mage', 'peer'], ['<rope', 'duelist', 'face', { at: 'mage', dur: 3.4 }],
  ['I untied it', 'duelist', 'neck', { lag: 0.3 }], ['still here', 'archer', 'shrug'], [['<look', -1.2], 'mage', 'start', { k: 0.7 }],
  ['see you off', 'sister', 'a4_lean', { lag: 0.3, k: 1.2 }], ['see you off', 'mage', 'wave', { lag: 0.7 }],
  ['Really, really', 'rival archer mage', 'brace', { gap: 0.22 }],
]);

// stars over them and under them; he loves boats, he's been holding the same rope since lunch, and Simon gives him his other sleeve
Alive.direct('a5Stars', [
  ['The sky!', 'mage', 'bounce', { dur: 0.7 }], ['Look over the side', 'rival', 'back', { lag: 0.3 }],
  [['<har', -0.4], 'archer', 'peer'], ['<cap', 'duelist', 'tall'], ['<cap', 'healer', 'laugh', { lag: 0.9, k: 0.6 }],
  ['<moved', 'healer', 'face', { at: 'rival' }], ['<moved', 'mage', 'face', { at: 'rival', lag: 0.4 }], ['lean on the rail', 'archer', 'tall', { lag: 0.3 }],
  ['<stop', 'rival', 'slump', { dur: 1.2 }], ['<far', 'healer', 'face', { at: 'right', dur: 1.9 }], ['a long way off and', 'healer', 'point'], ['look at that', 'rival', 'up', { lag: 0.2 }], ['It helps', 'healer', 'face', { at: 'rival' }],
  ['<all', 'rival', 'scan', { dur: 1.3 }], ['<port', 'healer', 'free'], ['sick on you', 'duelist', 'back', { lag: 0.3 }], ['good sleeve', 'archer', 'laugh', { lag: 0.4, k: 0.6 }],
  ['<side', 'rival', 'lean', { dur: 1.6 }],
  ['<shh', 'mage', 'free'],
  ['<bit', 'hero', 'a4_bend', { lag: 0.5, k: 0.7 }], ['<again', 'duelist', 'hair', { dur: 0.7 }], ['My apologies', 'duelist', 'chest', { dur: 1.3 }],
]);

// he's sailing in a circle so she can sleep, and she's been up there laughing at him since the second lap
Alive.direct('a5Star', [
  ['same star', 'archer', 'up', { dur: 1.3, k: 1.2 }], ['like a dog', 'sister', 'peer', { lag: 0.4 }],
  ['wake her', 'archer', 'face', { at: 'right', dur: 1.3 }], ['<notyet', 'hero', 'shake'], ['All right', 'archer', 'nod', { lag: 0.1 }],
  [['<budge', 0.15], 'hero', 'start'], ['<long', 'archer', 'face', { at: 'sister', dur: 2 }], ['<long', 'archer', 'laugh', { lag: 0.5, k: 0.6 }],
  ['see the sunrise?', 'hero', 'neck', { lag: 0.3 }], [['>ages', 1.0], 'archer hero', 'brace', { gap: 0.15, k: 0.8 }],
  ['if I wanted', 'sister', 'a4_tilt'], ['if I wanted', 'hero', 'a4_bend', { lag: 0.5, k: 0.6 }], ['>thirst', 'sister', 'a4_laugh', { lag: -0.2 }],
  ["didn't I", 'sister', 'a4_lean'], ['>four', 'hero', 'a4_nod', { lag: 0.3 }], [['>four', 1.3], 'sister', 'a4_in', { dur: 2.2 }], [['>four', 1.8], 'hero', 'a4_rear', { dur: 1.8 }],
]);
