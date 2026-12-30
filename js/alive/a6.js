'use strict';
// THE DIRECTION OF THE SCENES (plan 104, js/alive.js): who looks up, who steps back, who catches whose eye, and when.

// ---------------------------------------------------------------- moves only these scenes need
{
  const V = Alive.V, raw = o => (b, w) => { const q = {}; for (const k in o) q[k] = o[k] * w; b.raw(q); };
  // Ash: his neck hardly shows, so it's his back that looks down and up; and he comes up out of his crouch when it's over
  V.a6_bend = { dur: 1.4, in: 0.35, out: 0.5, do: raw({ stt: 4, sth: -1 }) };
  V.a6_rear = { dur: 1.2, in: 0.28, out: 0.45, do: raw({ stt: -3 }) };
  V.a6_ease = { dur: 1.8, in: 0.45, out: 0.6, do: raw({ sth: 2.6, stt: -1 }) };
  // Rin: her head and her back
  V.a6_down = { dur: 1.4, in: 0.35, out: 0.5, do: raw({ nodd: 2, leanF: 0.12 }) };
  V.a6_up = { dur: 1.3, in: 0.28, out: 0.45, do: raw({ nodd: -1.4, leanF: -0.08 }) };
  V.a6_lean = { dur: 1.1, in: 0.25, out: 0.4, do: raw({ leanF: 0.25 }) };
  V.a6_laugh = { dur: 0.9, in: 0.1, out: 0.3, do: (b, w, u) => { b.raw({ leanF: -0.12 * w, nodd: 1.6 * w * Math.max(0, Math.sin(u * 17)) }); } };
  // the visitors: what shows on them is the chest and the head. The Harbour Master has a neck of his own kind
  const guest = (tip, cx, cy) => (b, w) => { b.raw({ tip: tip * w, cx: cx * w, cy: cy * w }); };
  V.a6_gDown = { dur: 1.5, in: 0.4, out: 0.55, do: guest(20, 3, 3) };
  V.a6_gLean = { dur: 1.3, in: 0.35, out: 0.5, do: guest(8, 7, 2.5) };
  V.a6_gUp = { dur: 1.4, in: 0.35, out: 0.5, do: guest(-18, -3, -1) };
  V.a6_gNod = { dur: 0.7, in: 0.12, out: 0.2, do: (b, w, u) => guest(18, 1.5, 1.5)(b, w * Math.max(0, Math.sin(u * 7))) };
  // Ash shouts something up at somebody very big, a hand at his mouth
  V.a6_shout = { dur: 1.6, in: 0.2, out: 0.4, arm: true, do: (b, w) => { b.arms(w, 'mouth'); b.raw({ stt: -3 * w, sth: 1.6 * w }); } };
  // a hand held right out to somebody (Celestia's other hand never leaves her staff, and a small move of this one is lost in her robe)
  Alive.SPOT.a6_out = [20, -29, 10, -23];
  V.a6_reach = { dur: 1.4, in: 0.35, out: 0.5, arm: true, do: (b, w) => { b.arms(w, 'a6_out'); b.lean(1.6 * w); } };
  // Tess holds her bag out behind her without looking round
  Alive.SPOT.a6_behind = [-13, -18, -6, -15];
  V.a6_bag = { dur: 1.7, in: 0.25, out: 0.35, arm: true, do: (b, w) => { b.arms(w, 'a6_behind'); b.lean(0.8 * w); } };
}

// ---------------------------------------------------------------- the last night and the last hill
// a joke over a drawing, till he asks what he's waited nine years to ask. Tess knows before he does what the answer to the end will be
Alive.direct('a6Camp', [
  ['>company', 'duelist', 'tall', { lag: 0.2, dur: 1.1 }], ["it's just you", 'sister', 'a6_lean', { lag: 0.1 }],
  ['next place', 'archer', 'up', { dur: 1.3 }], ["I'd like that", 'sister', 'a6_up', { lag: 0.1 }], ["I'd like that", 'hero', 'a6_bend', { lag: 0.9, k: 0.7 }],
  ['at the bottom', 'mage', 'down', { lag: 0.1, dur: 0.7 }],
  ["didn't come home", 'sister', 'a6_down', { lag: 0.2, dur: 1.8 }], ['us to go', 'archer', 'lean', { lag: 0.2, dur: 1.6 }],
  ['for supper', 'mage', 'hug', { lag: 0.4 }], ['ledge broke', 'mage', 'mouth', { lag: 0.5, dur: 1.4 }],
  ['>little', 'sister', 'a6_laugh', { lag: -0.6 }],
  ['with me tomorrow', 'hero', 'a6_bend', { lag: 0.3, k: 0.8 }],
  ['<over', 'sister', 'face', { at: 'right', lag: -0.6, dur: 2.2 }], ['<yes', 'archer', 'nod', { lag: 0.4 }], ['<okay', 'hero', 'a6_ease', { lag: 0.2 }],
  ['<me', 'mage', 'chest', { lag: -0.2, dur: 0.4 }], ['>closer', 'hero', 'a6_rear', { lag: -1.1 }],
]);

// he's knocking on the morning with a lamp he thinks is his wife. Ash carried somebody like that; Celestia was his pupil; it nearly works
Alive.direct('a6Knock', [
  ['my wife', 'hero', 'a6_bend', { lag: 0.2 }],
  ['humming', 'sister', 'a6_up', { lag: 0.2, dur: 1.8 }], ['humming', 'archer', 'tilt', { lag: 0.6 }], ['just like you', 'strangerlast', 'a6_gDown', { lag: -0.1, dur: 1.4 }],
  ['this button', 'strangerlast', 'a6_gLean', { lag: 0.4, dur: 2.2 }], ['the Keeper lost', 'strangerlast', 'a6_gDown', { lag: 0.3, dur: 1.8 }],
  ['in bed.', 'healer', 'down', { lag: 0.2, dur: 1.4 }], ['wanted to cry', 'strangerlast', 'a6_gDown', { lag: 0.3, dur: 2.4 }],
  ['listen to her', 'healer', 'a6_reach', { lag: -0.2 }], ['pick it right', 'hero', 'offer', { dur: 1.5 }],
  ['<no', 'archer', 'step', { dx: -13, dur: 0.6, lag: -0.2 }], ['keep away', 'archer', 'brace', { lag: 0.4, dur: 1.3 }],          // (Celestia backs into her)
]);

// her hand comes back for the lamp, and then he sees the boats. Everybody turns round to the sea; Celestia gives him something to do about it
Alive.direct('a6Cuff', [
  ['caught it', 'hero', 'a6_rear', { lag: 0.2, dur: 1.5 }], ['caught it', 'archer', 'brow', { lag: 0.5 }], ['ought to be', 'healer', 'a6_reach', { lag: -0.4, dur: 1.2 }],
  ['the boats', 'archer', 'face', { at: 'left', lag: 0.1, dur: 6 }], ['the boats', 'hero', 'face', { at: 'left', lag: 0.7, dur: 3 }], ['<wait', 'mage', 'face', { at: 'left', lag: 1, dur: 2 }],
  ['Nine years', 'strangerlast', 'a6_gDown', { lag: 0.7, dur: 2 }],
  ['Look, they', 'healer', 'face', { at: 'left', dur: 1.8 }], ['Look, they', 'healer', 'a6_reach', { lag: 0.1, dur: 1.2 }], ['all out there', 'strangerlast', 'a6_gUp', { lag: 0.2 }],
  ['keep my place', 'healer', 'nod', { lag: 0.5 }], ['Here you are', 'strangerlast', 'a6_gDown', { lag: 0.4, dur: 1 }],
  ['turn to go home', 'sister', 'a6_down', { lag: 0.3 }],
]);

// she does his scarf, takes the apple and goes. He stays where he is. The one thing that moves him is the core, when it rolls against his boot
Alive.direct('a6Apple', [
  ['<knot', 'hero', 'a6_rear', { lag: 0.1 }], ['<thanks', 'sister', 'a6_down', { lag: -0.1, dur: 0.9 }], ['<call', 'hero', 'a6_ease', { dur: 12.4 }],
  [['>good', 8.6], 'hero', 'a6_bend', { dur: 1.7, k: 1.3 }],
]);

// he hands the gatekeeper an apple core. Sophie sees what it is, and does the key for him
Alive.direct('a6Path', [
  ['next hill', 'archer', 'up', { lag: 0.4 }], ['opening your hand', 'gateyew', 'a6_gLean', { lag: -0.4 }], ['opening your hand', 'mage', 'peer', { lag: 0.6 }],
  ['<core', 'hero', 'a6_bend', { lag: -0.1 }], ['<mine', 'mage', 'offer', { lag: 0.55, dur: 1.1 }],
  ['<wait', 'mage', 'step', { dx: 7, dur: 0.6, lag: -0.3 }], ['wait a bit', 'archer', 'up', { lag: 0.3 }], ['>wait', 'hero', 'a6_ease', { lag: -1.4 }],
]);

// somebody has the light again, and it comes round
Alive.direct('a6Light', [
  ['got that right', 'keeper', 'a6_gNod', { lag: 0.4 }],
  // his light goes on behind him: he turns round to it and stays turned round. It passes over them once, and then once more, over Sophie
  ['<wait', 'keeper harbourmaster', 'face', { at: 'right', lag: -0.3, gap: 0.3, dur: 3.2 }], ['>wait', 'hero', 'a6_rear', { lag: 0.3, dur: 1.3 }],
  [['<twice', -0.7], 'duelist', 'brow', { dur: 0.9 }], ['>twice', 'mage', 'up', { lag: 1.4, dur: 1.2 }],
  ['the weekend', 'mage', 'giggle', { lag: 0.2, k: 0.8 }],
]);

// hand in hand and down. There's a small light that waits for the rival, and he gets to see it
Alive.direct('a6Jump', [
  ['holding it open', 'rival', 'up', { lag: 0.2 }], ['Look down there', 'mage', 'point', { lag: 0.1 }], ['down there', 'hero', 'a6_bend', { lag: 0.5 }], ['of his finger', 'healer', 'up', { lag: 0.3 }],
  ['<last', 'hero', 'a6_shout', { dur: 3.2 }], ['last time', 'hero', 'a6_bend', { lag: 0.3, dur: 1.8 }],
  [['>hold', 1.0], 'rival', 'up', { dur: 1.5 }], [['<up', -1.6], 'rival', 'peer', { dur: 1.3 }], ['<up', 'mage healer archer duelist', 'up', { gap: 0.12, dur: 1.4 }],
]);

// they're home, and one plate too many
Alive.direct('a6Home', [
  ['walking home', 'mage', 'tilt', { lag: 0.4 }], ['long walk', 'rival', 'down', { lag: 0.2, dur: 1 }], ['some eggs', 'duelist', 'offer', { dur: 0.9 }],
  ['How many eggs', 'archer', 'laugh', { lag: 0.6, k: 0.6, dur: 0.7 }],
  ['She had an apple', 'hero', 'a6_bend', { lag: 0.1 }], ['plant that', 'hero', 'a6_bend', { lag: 0.2, k: 0.8 }], ['by the gate', 'mage', 'point', { dur: 0.9 }],
  ['going to anyway', 'mage', 'hug', { lag: 0.1 }], ['going to anyway', 'hero', 'a6_ease', { lag: 0.8 }],
]);

// two old men and a board. (On the bench at the end, a6Bench, everybody is one painted picture with its own acting: nothing to add there.)
Alive.direct('a6Check', [
  ['<oh', 'keeper', 'a6_gLean', { lag: -0.5, dur: 1.6 }],
]);

// ---------------------------------------------------------------- four people on the road
// five of them behind one cart, and Simon can't keep his head down. Sable has her back to them the whole time on purpose: she only turns round for a fight
Alive.direct('road.crossroads', [
  ["she fighting", 'healer', 'peer', { lag: 0.4 }], ['Get back here', 'mage', 'duck', { lag: 0.3, k: 0.6 }],
  ['>check', 'healer', 'sigh', { lag: 0.5 }], ['went back up', 'mage', 'up', { lag: 0.1 }], ['went back up', 'duelist', 'up', { lag: 0.6 }],
  ['for a second', 'duelist', 'duck', { lag: 0.3, dur: 1.1, k: 0.6 }], ['I will.', 'duelist', 'nod', { lag: 0.1 }], ['have a go', 'healer', 'start', { lag: 0.2 }],
  ['Tess might not', 'archer', 'face', { at: 'duelist', lag: 0.4 }], ["here now", 'duelist', 'tall', { lag: 0.3 }],
  ['the other tunnel', 'healer', 'face', { at: 'left', lag: -0.2, dur: 1.4 }], ['the other tunnel', 'mage', 'face', { at: 'left', lag: 0.3, dur: 1 }], ['>the other tunnel', 'archer', 'free'],
  // confront her
  ['All of you', 'mage', 'back', { lag: 0.4 }], ['Me, mostly', 'duelist', 'tall', { dur: 1.3, k: 1.9 }], ['Watch the dust', 'hero', 'a6_bend', { lag: 0.2, dur: 1 }], ['>a shout anyway', 'hero archer mage healer', 'brace', { gap: 0.12, lag: 0.7, dur: 1.6 }],
  // go around
  ['behind one cart', 'duelist', 'palm', { lag: 0.2 }],
]);

// a man shoots cups off a fence without looking. Tess wants to try it, and holds out her bag to whoever's there
Alive.direct('road.fence', [
  ['@shot', 'archer', 'brace', { lag: 0.05, dur: 0.6 }], ['@shot', 'duelist', 'duck', { lag: 0.1 }], ['@shot', 'healer hero', 'flinch', { lag: 0.12 }],
  ['on the fence', 'archer', 'point', { dur: 1.1 }], ['on the fence', 'mage', 'peer', { lag: 0.4 }],
  ['five of you', 'healer', 'nod', { lag: 0.3 }], ['sit down wins', 'mage', 'tilt', { lag: 0.2 }],
  ['Hold my bag', 'archer', 'a6_bag', { dur: 2 }], ['Hold my bag', 'mage', 'offer', { lag: 1.1, dur: 1.2 }],
  // shoot the cups
  ['going to watch', 'mage', 'peer', { lag: 0.5 }],
  // keep walking: they duck, and turn round to see who shot (he's got what he wanted). Ash looks down for his bottle first
  ['@bang', 'archer duelist mage healer', 'face', { at: 'sixshot', lag: 0.75, gap: 0.24 }], ['@bang', 'hero', 'a6_bend', { lag: 0.8, dur: 1.2 }], ['<hey', 'hero', 'face', { at: 'sixshot', lag: -0.3 }], ['look, you stopped', 'duelist', 'laugh', { lag: 0.2, k: 0.7 }], ['look, you stopped', 'hero', 'a6_bend', { lag: 0.4, k: 0.8 }],
  [['<going again', 0.7], 'hero archer mage duelist healer', 'free', { gap: 0.05 }],
]);

// somebody's been riding along beside them all morning, and it turns out she's been racing Tess
Alive.direct('road.flats', [
  ['she stops. Look', 'hero', 'point', { lag: 0.5, dur: 1.2 }], ['she stops. Look', 'mage', 'up', { lag: 1, dur: 1.2 }],
  [['@come', 2.75], 'archer', 'back', { dur: 0.8 }], [['@come', 2.9], 'duelist', 'recoil'], [['@come', 3.05], 'mage', 'back', { dur: 0.7 }],
  ['That was me', 'archer', 'chest', { dur: 0.9 }], ["could've warned", 'duelist', 'shrug', { lag: 0.1 }],
  ['his breath back', 'mage', 'tilt', { lag: 0.2 }], ['another go', 'archer', 'bounce', { lag: 0.2, k: 0.8 }],
  ['stone up ahead', 'archer', 'brow', { lag: 0.2 }], ['stop us', 'duelist', 'back', { lag: 0.3 }],
  // stand in the road
  ['stopping him', 'mage', 'hug', { lag: 0.3 }], ['how far back', 'archer', 'peer', { lag: 0.2 }], ['if you can!', 'hero archer duelist', 'brace', { gap: 0.2, dur: 1.4 }],
  // race her
  ['against him', 'duelist', 'tall', { lag: 0.2 }], ['Ready?', 'archer duelist hero mage healer', 'brace', { gap: 0.08, dur: 1 }],
  // step aside: Tess is so sorry for him that she forgets the bread
  ['brushed him', 'archer', 'tilt', { lag: 0.3 }], ['really sad', 'archer', 'lean', { lag: 0.4, dur: 2.2 }], ['>bread', 'mage', 'giggle', { lag: -0.8 }],
]);

// five people late for a hearing nobody told them about, in a room without a wall
Alive.direct('road.court', [
  ['your feet', 'mage', 'down', { lag: 0.2, dur: 1 }], ['Here, take', 'duelist', 'face', { at: 'left', dur: 2.2 }], ['take my arm', 'duelist', 'offer', { dur: 1.5 }],
  ["You're late", 'mage', 'start', { lag: 0.2, k: 0.8 }], ['Did any of you', 'archer', 'face', { at: 'left', lag: -0.3, dur: 6.5 }], ['about a hearing', 'duelist', 'shrug', { lag: 0.3 }], ['<did', 'mage', 'shake', { lag: -0.1 }],
  ['whole wall', 'healer', 'face', { at: 'left', lag: -0.2, dur: 1.3 }], ['whole wall', 'mage', 'face', { at: 'left', lag: 0.3, dur: 1 }], ['one that fell', 'archer', 'down', { lag: 0.4 }],
  // stand trial
  ['got the notice', 'mage', 'nod', { lag: 0.2 }], ['One moment', 'hero', 'a6_ease', { lag: 0.3 }],
  // pay the fine
  ['Simon?', 'duelist', 'sigh', { lag: 0.2 }], ['<allow', 'archer', 'offer', { lag: 0.1, dur: 1.4 }], ["Then it doesn't", 'duelist', 'down', { lag: 0.4, k: 0.8 }],
  // leave the room
  ['ten past four already', 'duelist', 'face', { at: 'archer', dur: 2 }], ['ten past four already', 'duelist', 'offer', { lag: 0.4, dur: 1.2 }], ['Came back to ask', 'duelist', 'palm', { lag: 1.2 }], ['stop helping', 'mage', 'offer', { dur: 1.2 }],
]);
