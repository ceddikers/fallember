'use strict';
// THE DIRECTION OF THE SCENES (plan 104, js/alive.js): who looks up, who steps back, who catches whose eye, and when.
// Area 5, the crossing: the whale, the town of boats, the rocks and the lighthouse.

// ---------------------------------------------------------------- moves only these scenes need
{
  const V = Alive.V, raw = o => (b, w) => { const q = {}; for (const k in o) q[k] = o[k] * w; b.raw(q); };
  V.a5a_down = { dur: 1.3, in: 0.35, out: 0.5, do: raw({ nodd: 2, leanF: 0.12 }) };
  V.a5a_up = { dur: 1.2, in: 0.25, out: 0.4, do: raw({ nodd: -1.4, leanF: -0.08 }) };
  V.a5a_lean = { dur: 1.1, in: 0.25, out: 0.4, do: raw({ leanF: 0.25 }) };
  V.a5a_tilt = { dur: 1.2, in: 0.25, out: 0.4, do: raw({ tilt: 1, nodd: 1 }) };
  V.a5a_yes = { dur: 0.62, in: 0.1, out: 0.15, do: (b, w, u) => { b.raw({ nodd: 2.2 * w * Math.max(0, Math.sin(u * 8.5)) }); } };
  V.a5a_laugh = { dur: 0.9, in: 0.1, out: 0.3, do: (b, w, u) => { b.raw({ leanF: -0.12 * w, nodd: 1.6 * w * Math.max(0, Math.sin(u * 17)) }); } };
  // Ash: his neck hardly shows, so it's his back that looks down and up
  V.a5a_bend = { dur: 1.3, in: 0.3, out: 0.45, do: raw({ stt: 4, sth: -1 }) };
  V.a5a_rear = { dur: 1.2, in: 0.28, out: 0.45, do: raw({ stt: -3 }) };
  V.a5a_nod = { dur: 0.62, in: 0.1, out: 0.15, do: (b, w, u) => { b.raw({ stt: 3.2 * w * Math.max(0, Math.sin(u * 8.5)) }); } };
  // still counting under his breath: a small beat of the head, dead even
  V.a5a_count = { dur: 1.6, in: 0.2, out: 0.25, do: (b, w, u) => { b.raw({ stt: (1 + 1.8 * Math.max(0, Math.sin(u * 11))) * w, sth: -0.5 * w * Math.max(0, Math.sin(u * 11)) }); } };
  // down onto the deck, quick, wherever they are
  V.a5a_sit = { dur: 1.9, in: 0.24, out: 0.4, do: (b, w, u, s, k) => {
    if (k === 'mage') b.raw({ sit: w > 0.5 ? 1 : 0, drop: w > 0.5 ? -3 : 3 * w }); else if (k === 'hero') b.raw({ sth: -6 * w, stt: 1.5 * w }); else b.raw({ drop: 6 * w, ff: 5 * w, fb: 7 * w, lean: -1.5 * w, tip: 4 * w });
  } };
  // one foot held out for somebody to wipe, and then the other, and what to do with your arms meanwhile
  V.a5a_foot = { dur: 1.7, in: 0.22, out: 0.3, do: (b, w, u) => { b.raw({ ffy: 4 * w, ff: 2.5 * w }); b.lean((-2.4 + 0.6 * Math.sin(u * 9)) * w); b.head(9 * w); b.arms(w, 'low'); } };
  V.a5a_other = { dur: 1.7, in: 0.22, out: 0.3, do: (b, w, u) => { b.raw({ fby: 4 * w, fb: 5 * w }); b.lean((-1.8 + 0.7 * Math.sin(u * 9)) * w); b.head(6 * w); b.arms(w, 'open'); } };
  // her hand goes up to the top button of her own coat
  V.a5a_collar = { dur: 1.8, in: 0.35, out: 0.6, arm: true, do: (b, w) => { b.arms(w, 'mouth', 2); b.head(6 * w); b.lean(-0.6 * w); } };
  // this high, no higher
  Alive.SPOT.a5a_knee = [14, -9, 8, -14]; V.a5a_knee = { dur: 1.2, in: 0.18, out: 0.4, arm: true, do: (b, w) => { b.arms(w, 'a5a_knee'); b.lean(1.6 * w); b.head(3 * w); } };
  // wiping his own, before the old man gets to him
  V.a5a_wipe = { dur: 1.5, in: 0.2, out: 0.3, do: (b, w, u) => { b.raw({ stt: 2.4 * w, sRf: (2 + 6 * Math.sin(u * 10)) * w, sRu: 1.2 * w }); } };
}

// ---------------------------------------------------------------- act 1: the whale
// something green goes by under them, it's an eye, it likes them; and the man whose whale it is
Alive.direct('a5Eye', [
  ['meant to be green', 'hero', 'a5a_bend', { lag: 0.4, k: 0.8 }], ['a minute ago', 'duelist', 'back', { lag: 0.15 }],
  [['>eye', 0.55], 'mage', 'recoil'], [['>eye', 0.85], 'healer', 'peer'],
  ['at my sword', 'archer', 'peer', { lag: 0.6, k: 0.7 }],
  ['it likes it', 'hero', 'face', { at: 'sister', dur: 3.1 }], ['coming up to', 'archer', 'brace', { lag: 0.25 }],
  // (each one who sits down tips the boat for the next)
  ['<down', 'duelist', 'a5a_sit', { lag: 0.45 }], ['<down', 'archer', 'a5a_sit', { lag: 0.95, dur: 1.5 }], ['<down', 'mage', 'a5a_sit', { lag: 1.4, dur: 1.2 }], ['<down', 'hero', 'a5a_sit', { lag: 1.85, dur: 0.9 }],
  ['not holding it', 'hero', 'shrug', { k: 1.2 }], ['not holding it', 'sister', 'a5a_down', { lag: 0.4 }],
  ['Nine! And', 'mage', 'flinch', { k: 0.8 }], ['a light on', 'hero', 'a5a_bend', { lag: 0.2, k: 0.8 }], ['say hello', 'sister', 'a5a_lean', { lag: 0.3 }],
  ['It is NOT', 'sister', 'back', { k: 0.8, lag: 0.1 }],
  ['<line', 'archer', 'face', { at: 'left', dur: 2 }], ['<line', 'archer', 'point', { lag: 0.3 }], ['pulling us', 'archer', 'brace', { lag: 0.1 }], ['pulling us', 'duelist', 'brace', { lag: 0.35 }],
  ["I'm cutting it", 'hero', 'weapon', { hands: true }],
]);

// it never keeps it: everybody sees it before he does, and nobody says so twice
Alive.direct('a5Stubborn', [
  [['<done', -0.88], 'hero', 'flinch'], [['<done', -0.8], 'mage', 'start', { k: 0.7 }], ['done it again', 'archer', 'tilt', { lag: 0.2 }],
  ['your harpoon back', 'sister', 'a5a_lean'], ['it brings it back', 'healer', 'up', { lag: 0.35, k: 0.7 }], ['<fetch', 'archer', 'face', { at: 'healer', dur: 1.7, lag: 0.3 }],
  ['stubborn animal', 'sister', 'face', { at: 'hero', dur: 1.5, lag: 0.3 }], ['stubborn animal', 'hero', 'down', { lag: 0.8, k: 0.7 }],
  ['light went out', 'sister', 'a5a_down', { lag: 0.3 }], ['you been anywhere', 'whaler', 'down', { lag: 0.7, k: 0.8 }],
  [['<rope', -0.75], 'archer', 'brace'], [['<rope', -0.6], 'mage', 'brace', { k: 0.8 }], [['<rope', -0.35], 'rival', 'slump', { dur: 1 }],
  ['shown ME', 'sister', 'a5a_laugh', { lag: 0.3 }],
  ["That's the light", 'archer', 'up', { lag: 0.2, k: 1.2 }], ["That's the light", 'duelist', 'tall', { lag: 0.5 }],
]);

// ---------------------------------------------------------------- act 2: the town that is waiting for the light
// all those people so glad to see them, and somebody has to say it's only a deck lamp
Alive.direct('a5Lamps', [
  ['I saw it!', 'mage', 'wave', { lag: 0.1 }], ['coming this way', 'duelist', 'face', { at: 'left', dur: 1.5, lag: 0.2 }], ['coming this way', 'hero', 'face', { at: 'left', dur: 1.2, lag: 0.55 }],
  ['<us', 'hero', 'face', { at: 'rival', dur: 2.2, lag: 0.4 }], ['the light.', 'sister', 'a5a_down', { lag: 0.5 }],
  ['got to tell them', 'sister', 'face', { at: 'hero', dur: 1.6, lag: 0.3 }], ['>tell', 'hero', 'breath', { lag: 0.4 }],
  ['Tess?', 'archer', 'up', { lag: 0.2, dur: 0.8 }], ['Go on, I', 'archer', 'nod'],
  ['<seven', 'archer', 'face', { at: 'left', dur: 1.2, lag: 0.1 }], ['you eaten', 'duelist', 'sigh', { lag: 0.75 }], ['you eaten', 'archer', 'up', { lag: 0.6, k: 0.6 }],
]);

// a lady with a cough. Celestia knows by the button; he tells her everything but the one thing she can't hear
Alive.direct('a5Cough', [
  ['sit here', 'healer', 'tilt', { k: 0.8 }],
  ['with a button', 'healer', 'a5a_collar', { lag: 0.1, hands: true }], ['get there', 'healer', 'lean', { k: 0.8 }], ['cough once', 'healer', 'breath', { lag: 0.2, dur: 1.2 }],
  ['blue coat', 'healer', 'a5a_collar', { dur: 1.6, hands: true }], ["Don't. Please", 'healer', 'shake', { k: 0.8 }],
  [['<ok', -0.5], 'oarsman', 'face', { at: 'left' }], ['for a bit', 'healer', 'sigh'], ["Nobody's going", 'oarsman', 'free', { lag: 0.4 }],
]);

// four presents, and not one of them any use; then a picture with everybody in it
Alive.direct('a5Trade', [
  ['Sophie. I', 'duelist', 'neck', { lag: 0.1 }], ["for Tess's", 'duelist', 'face', { at: 'archer', dur: 3 }],
  ['swapped the string', 'archer', 'down', { k: 0.8 }], ['swapped the string', 'mage', 'mouth', { lag: 0.5 }],
  ['Oh, Tess', 'healer', 'tilt'], ['swapped the gloves', 'archer', 'sigh', { lag: 0.2 }], ['swapped the gloves', 'duelist', 'palm', { lag: 0.7 }],
  ['out your hand', 'mage', 'offer', { dur: 1.7 }],
  ['IS my hairpin', 'healer', 'start', { lag: 0.4 }], ['IS my hairpin', 'sister', 'a5a_laugh', { lag: 1.4 }],
  ['<draw', 'healer', 'face', { at: 'charcoal', lag: 0.2 }], ['<all', 'healer', 'free', { lag: -0.6 }], ["I'll draw you", 'duelist', 'hair', { lag: 0.3 }],
  ['with the hair', 'rival', 'start', { lag: 0.3, k: 0.6 }], ['>noti', 'duelist', 'face', { at: 'rival', dur: 1.3, lag: 0.5 }],
  ['<can', 'duelist', 'face', { at: 'left', dur: 1.1, lag: 0.35 }],
]);

// she's waited years for somebody to do the other half of it with
Alive.direct('a5Dance', [
  ['broom handle', 'hero', 'tilt', { lag: 0.1 }], ['Left foot', 'hero', 'tap', { dur: 0.7 }],
  [['<sorry', -0.7], 'rival', 'recoil'], [['<sorry', -0.55], 'mage', 'start', { k: 0.8 }], ['<sorry', 'hero', 'face', { at: 'rival', dur: 2.6 }],
  // (while Ash talks his picture is in front of the two of them: it's on her line that one wipes the drink off his coat and the other laughs)
  ['<count', 'rival', 'brush', { lag: 0.1, dur: 1.4 }], ['<count', 'archer', 'laugh', { lag: 0.8, k: 0.7 }],
  ['>imnot', 'hero', 'a5a_count', { lag: -0.2, dur: 1.4 }], ['HEAR you counting', 'hero', 'start', { lag: 0.3, k: 0.5 }],
  [['>hear', 9.6], 'mage', 'cheer'], [['>hear', 10.1], 'duelist', 'clap', { dur: 1.1, hands: true }],
  ['>late', 'sister', 'a5a_tilt', { lag: -0.3 }], ['got it right', 'hero', 'neck', { lag: 0.3 }],
  ['I could do', 'duelist', 'tall'], ['going to ask me', 'duelist', 'start', { lag: 0.2, k: 0.8 }], ['<nope', 'rival', 'face', { at: 'left', lag: 0.5 }],
  ['Would you', 'duelist', 'chest', { dur: 0.9 }], ['me your hand', 'mage', 'mouth', { lag: 0.4 }], ['me your hand', 'rival', 'free', { lag: 0.9 }],
]);

// two admirals who won't speak to each other, and one boy in the middle. The first time everybody turns to look; by the third nobody does
Alive.direct('a5Hats', [
  [0, 'rival', 'face', { at: 'right' }],
  ['Boy!', 'rival healer duelist mage hero', 'face', { at: 'left', gap: 0.14, dur: 2.7, lag: 0.45 }],
  ['<b1', 'rival', 'face', { at: 'right' }],
  ['new flagship', 'duelist', 'face', { at: 'left', dur: 1.2, lag: -0.5 }], ['MY new', 'cabinboy', 'a5b_gDown', { lag: 0.5 }],
  ['<yeah', 'hero', 'a5a_nod'], ['not telling them', 'sister', 'a5a_laugh', { lag: 0.3 }],
  ['to say it', 'sister', 'a5a_tilt', { lag: 0.1 }], ['light the lighthouse', 'cabinboy', 'a5b_gUp', { lag: 0.2, dur: 1.8 }],
  ['Nobody leaves the', 'rival', 'sigh', { lag: 0.6 }],
]);

// for once they ask each other. He starts to turn all the same: he always has
Alive.direct('a5Cast', [
  [0, 'rival', 'face', { at: 'right' }],
  ['going to try', 'archer', 'tall', { lag: 0.5 }],
  ['Boy, tell', 'cabinboy', 'face', { at: 'right', lag: 0.5, dur: 2 }], ['In the blue', 'cabinboy', 'a5b_gUp', { lag: 0.3, dur: 2.2 }],
  ['take that end', 'hero', 'a5a_rear', { lag: 0.3 }],
  ['>one', 'hero', 'a5a_nod', { lag: 0.3 }], [['>one', 2.2], 'mage', 'peer'], [['>one', 3.6], 'sister', 'a5a_lean'], [['>one', 5.2], 'archer', 'face', { at: 'hero', dur: 1.3 }],
]);

// ---------------------------------------------------------------- act 3: the lighthouse
// a yellow light dead ahead, and the only one who can tell something's wrong with it is the one who's seasick
Alive.direct('a5Rocks', [
  ["There's a light", 'sister', 'a5a_up', { lag: 0.7 }], ['<for', 'hero', 'a5a_rear', { lag: -0.25, dur: 0.4 }],
  // (she turns round to shout to him at the wheel, and back again to show him where)
  ["There's a light", 'archer', 'face', { at: 'left', dur: 3.65 }], ['>light', 'archer', 'face', { at: 'left', dur: 4.6 }],
  ['<gap', 'rival', 'point', { lag: -0.1, dur: 0.4 }], ['<wht', 'hero', 'a5a_lean', { lag: -0.35, dur: 0.4 }],
  ['been staring', 'rival', 'face', { at: 'left' }], ['been staring', 'archer', 'face', { at: 'rival', dur: 1.9, lag: 0.3 }], ['It MOVES', 'rival', 'free'], ['It MOVES', 'rival', 'point', { dur: 0.7 }], ["Lighthouses don't", 'rival', 'face', { at: 'left', dur: 1.8 }],
]);

// one, two, three, four, and a gap where Simon should be
Alive.direct('a5Ashore', [
  [['<one', -0.9], 'mage', 'shiver'], ['<one', 'healer', 'shiver', { lag: 0.2, k: 0.7 }],
  ['four...', 'hero', 'a5a_rear', { lag: 0.2 }], [['<ship', -0.6], 'mage', 'breath'],
  ['his KNEES', 'rival', 'a5a_knee', { hands: true }],
  ['lost you', 'duelist', 'down', { lag: 0.2 }],
  ['back in for me', 'rival', 'face', { at: 'right', lag: 0.5 }], [['<sleeve', -0.5], 'rival', 'free'],
  ['able to eat', 'duelist', 'laugh', { lag: 0.3, k: 0.7 }],
  ['left of her', 'sister', 'a5a_down', { lag: 0.1 }], ["They're fine", 'mage', 'peer', { lag: 0.3 }],
]);

// he wipes everybody's boots, he's got one cup, and he's been waiting nine years for her to move
Alive.direct('a5Dusting', [
  [0, 'rival', 'face', { at: 'right' }],
  ['wiping my boots', 'duelist', 'a5a_foot', { lag: -0.5 }], ['<oth', 'duelist', 'a5a_other', { lag: 0.2 }], ['Lovely.', 'hero', 'a5a_wipe', { lag: 0.1 }],
  ['line a night', 'archer', 'peer', { lag: 0.2 }], ['her move', 'archer', 'tilt', { lag: 0.6 }], ['likes to think', 'sister', 'a5a_tilt', { lag: 0.3 }],
  ['heard her voice', 'sister', 'a5a_yes', { lag: 0.5 }], ['heard her voice', 'mage', 'up', { lag: 0.3, k: 0.7 }],
  ['to the kettle', 'sister', 'a5a_down', { lag: 0.8, dur: 1.8 }], ['to the kettle', 'archer', 'down', { lag: 1.3, k: 0.7 }],
]);

// two notes. Celestia knows them before anybody has said what they are
Alive.direct('a5Hum', [
  [0, 'rival', 'face', { at: 'right' }],
  ['used to hum', 'healer', 'tall', { lag: 0.35 }], ['<down', 'archer', 'face', { at: 'healer', lag: 0.3, dur: 12 }],
  // (the old man gets up and has to see who hummed it; and later he asks her, not the fire)
  // (without Celestia it's Sophie who hums it, and without her Tess: the last of them who's there is the one he turns to)
  ...['archer', 'mage', 'healer'].flatMap(at => [['<how', 'keeper', 'face', { at, lag: -0.15, dur: 7.4 }], ['<dry', 'keeper', 'face', { at, lag: -0.2, dur: 7.8 }]]),
  ["Stranger's lantern", 'healer', 'chest', { lag: 0.7 }],
  ['fallen in', 'mage', 'mouth', { lag: 0.2 }], ['with a cold', 'archer', 'down', { lag: 0.5, k: 0.6 }],
  ['keep it dry', 'healer', 'nod', { lag: 0.6, k: 0.8 }], ['>good', 'hero', 'a5a_nod', { lag: 0.2, k: 0.6 }],
]);

// it's her size, and it's the best view in the world, till he asks her to stay
Alive.direct('a5Size', [
  [0, 'rival', 'face', { at: 'right' }],
  [['<fits', -0.8], 'hero', 'offer', { k: 1.1 }], [['<fits', -0.5], 'duelist', 'up', { dur: 0.9 }],
  ['Chin up', 'duelist', 'up', { dur: 0.7 }], ['something to look at', 'duelist', 'hair'],
  [['>again', 0.3], 'archer', 'brow', { dur: 2 }],
  ['down to the rocks', 'healer', 'point', { dur: 0.8 }],
  ['>bright', 'duelist', 'pointUp', { lag: -0.4, dur: 0.6 }],
  ['I know you can', 'hero', 'a5a_rear', { dur: 0.9 }], ['to go across', 'sister', 'a5a_down', { lag: 0.2 }], ['asked you, did', 'sister', 'a5a_tilt', { lag: 0.4 }],
  // (it's under her feet that it starts to turn, so she's the first to feel it)
  [['<wind', -0.35], 'sister', 'start', { k: 0.7 }], [['<wind', 0.75], 'hero', 'brace'],
]);

// one turn of the light, for everybody. Then her hand
Alive.direct('a5Turn', [
  [0, 'rival', 'face', { at: 'right' }], [['<way', -2], 'rival', 'free'],
  ['show them the way', 'hero', 'a5a_rear', { dur: 1.6 }], ['>watch', 'hero', 'a5a_nod', { lag: 0.6 }], [['>watch', 2.2], 'duelist', 'up', { dur: 1.8 }],
  // (nobody claps: Celestia has just told them how heavy it was)
  [['<huh', -3.2], 'archer', 'up'], ['through it', 'mage', 'mouth', { lag: 0.5, dur: 1.6 }],
  ['I took the lamp out', 'sister', 'face', { at: 'keeper', lag: 0.2 }], [['<way', -2], 'sister', 'free'],
  ["she'd fallen in", 'mage', 'hug', { lag: 0.3 }], ['lamp back', 'duelist', 'tall', { lag: 0.2 }], ['across myself', 'sister', 'a5a_lean', { lag: 0.2 }], ['across myself', 'hero', 'a5a_nod', { lag: 0.5 }],
  ['way, Captain', 'archer', 'brow', { dur: 0.7 }],
]);
