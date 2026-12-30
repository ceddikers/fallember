'use strict';
// THE DIRECTION OF THE SCENES (plan 104, js/alive.js): who looks up, who steps back, who catches whose eye, and when.

// ---------------------------------------------------------------- moves only these scenes need
{
  const V = Alive.V, raw = o => (b, w) => { const q = {}; for (const k in o) q[k] = o[k] * w; b.raw(q); };
  // Rin standing easy keeps her arms at her sides whatever her hands are told, so a hand of hers begins with standing up properly
  const hand = x => (b, w) => { const I = SIS_POSES.idle, T = Object.assign({}, SIS_POSES.up, x), q = {}; for (const k in T) if (k !== 'hd' && typeof T[k] === 'number' && typeof I[k] === 'number') q[k] = (T[k] - I[k]) * w; b.raw(q); };
  // Rin: her head and her back
  V.a5b_down = { dur: 1.3, in: 0.35, out: 0.5, do: raw({ nodd: 2, leanF: 0.12 }) };
  V.a5b_up = { dur: 1.2, in: 0.25, out: 0.4, do: raw({ nodd: -1.4, leanF: -0.08 }) };
  V.a5b_lean = { dur: 1.1, in: 0.25, out: 0.4, do: raw({ leanF: 0.25 }) };
  V.a5b_back = { dur: 0.9, in: 0.14, out: 0.5, do: raw({ leanF: -0.24, nodd: -0.5 }) };
  V.a5b_tilt = { dur: 1.2, in: 0.25, out: 0.4, do: raw({ tilt: 1, nodd: 1 }) };
  // her hands: one out across the table, one held out to somebody, one waved beside her head, and both on her hips
  V.a5b_reach = { dur: 1.2, in: 0.3, out: 0.3, do: hand({ hLf: 50, hLs: -4, hLu: 74, leanF: 0.3, nodd: 1 }) };
  V.a5b_give = { dur: 1.6, in: 0.4, out: 0.5, do: hand({ hLf: 47, hLs: -3, hLu: 80, leanF: 0.08 }) };
  V.a5b_wave = { dur: 1.2, in: 0.18, out: 0.3, do: (b, w, u) => hand({ hRf: 7 + 6 * Math.sin(u * 13), hRs: 29, hRu: 107 })(b, w) };
  V.a5b_hips = { dur: 1.6, in: 0.18, out: 0.4, do: hand({ hRf: -2, hRs: 26, hRu: 62, hLf: -2, hLs: -26, hLu: 62, nodd: -0.8 }) };
  // Ash: his neck hardly shows, so it's his back that looks down and up, and nods
  V.a5b_bend = { dur: 1.3, in: 0.3, out: 0.45, do: raw({ stt: 4, sth: -1 }) };
  V.a5b_rear = { dur: 1.2, in: 0.28, out: 0.45, do: raw({ stt: -3 }) };
  V.a5b_nod = { dur: 0.62, in: 0.1, out: 0.15, do: (b, w, u) => { b.raw({ stt: 3.2 * w * Math.max(0, Math.sin(u * 8.5)) }); } };
  // Simon asleep sitting up: his chin on his chest, going up and down as slowly as somebody who's really gone
  // (his head and back only: a pixel lower and the sword behind him goes through the floor and jumps round to his front)
  V.a5b_doze = { dur: 18, in: 0.6, out: 0.35, do: (b, w, u) => { b.head((18 + 3 * Math.sin(u * 1.5)) * w); b.lean((1.8 + 0.4 * Math.sin(u * 1.5)) * w); } };
  // the visitors: what shows on them is the chest and the head, each as far as they're big
  const SIZE = { nell: 0.6, cabinboy: 0.5, admiralred: 1.3 };
  const guest = (tip, cx, cy) => (b, w, u, s, kind) => { const z = SIZE[kind] || 1; b.raw({ tip: tip * w, cx: cx * z * w, cy: cy * z * w }); };
  V.a5b_gDown = { dur: 1.5, in: 0.4, out: 0.55, do: guest(20, 3, 3) };
  V.a5b_gUp = { dur: 1.3, in: 0.3, out: 0.5, do: guest(-18, -3, -1) };
  V.a5b_gLean = { dur: 1.3, in: 0.35, out: 0.5, do: guest(8, 7, 2.5) };
  V.a5b_gBack = { dur: 0.9, in: 0.12, out: 0.55, do: guest(-10, -7, 1.5) };
  V.a5b_gNod = { dur: 0.7, in: 0.12, out: 0.2, do: (b, w, u, s, kind) => guest(18, 1.5, 1.5)(b, w * Math.max(0, Math.sin(u * 7)), u, s, kind) };
  // Simon shows how it's done: chin up, one arm out for the whole harbour
  V.a5b_show = { dur: 1.7, in: 0.2, out: 0.4, arm: true, do: (b, w) => { b.arms(w, 'sky'); b.raw({ lHx: 7 * w, lHy: 3 * w, lEx: 3 * w, ff: 3.5 * w }); b.rise(1 * w); b.head(-9 * w); b.lean(-2.6 * w); } };
}

// ---------------------------------------------------------------- the other way round: the Small Hours
// she's after Simon's fish when a bell rings, and a minute later she's the only light in the town, and everybody turns round and sees it
// (without Simon the slow one sits on her other side, so she turns round and goes that way)
const a5bFish = dx => ({ dur: 0.55, get dx() { const s = Run.s || {}; return (s.party || []).concat(s.bench || []).some(p => (p.kind || p) === 'duelist') ? dx : -dx; } });
Alive.direct('hrDark', [
  ['Can I have', 'sister', 'face', { at: 'left', dur: 6.6 }], ['Can I have', 'sister', 'face', { at: 'duelist', dur: 6.6 }],
  ['Can I have', 'sister', 'step', a5bFish(11)], ['Can I have', 'sister', 'a5b_reach', { dur: 1.3 }], ['>eat', 'sister', 'step', a5bFish(-11)], ["I'm eating", 'duelist', 'back', { lag: 0.1 }], ['>slow', 'mage', 'giggle', { k: 0.8, lag: -0.2 }],
  [['<what', -2.2], 'archer', 'up', { dur: 1.6 }], [['<what', -1.7], 'duelist', 'up', { dur: 1.4 }],
  ['LAMPS', 'mage', 'start', { lag: 0.25 }], ['LAMPS', 'hero', 'brace', { lag: 0.45 }],
  ['the theater', 'duelist', 'back', { lag: 0.3, k: 0.8 }],
  ["you're still lit", 'hero', 'face', { at: 'sister', dur: 6 }], ["you're still lit", 'mage healer', 'face', { at: 'sister', dur: 6, lag: 0.5, gap: 0.35 }], ['still lit up', 'sister', 'a5b_down', { lag: 0.9 }],
  ['my coat', 'hero', 'offer'],
  ['buttonholes', 'duelist', 'peer', { lag: 0.4 }], ['buttonholes', 'sister', 'a5b_down', { lag: 0.8 }],
  ['sit over there', 'sister', 'face', { at: 'left', dur: 1.8 }], ['<stay', 'mage', 'shake', { k: 0.9 }],
  ['still see me', 'sister', 'a5b_lean'], ['lot of backs', 'duelist', 'tall', { lag: 0.2 }],
]);

// six dead people talking about one live girl. Nobody waves an arm: they look down at what they've lost
Alive.direct('hrMeet', [
  ['my shoes', 'brack', 'a5b_gDown'], ['got her body back', 'brack', 'a5b_gUp', { lag: 0.2, dur: 1.8 }], ['got her body back', 'nell', 'a5b_gUp', { lag: 0.8 }],
  ['one of us home', 'otto', 'a5b_gUp', { lag: 0.2 }], ['one of us home', 'nell', 'a5b_gLean', { lag: 0.6, dur: 1.6 }],
  ['sleep on my feet', 'nell', 'a5b_gDown', { dur: 2.6 }],
  ['his boy went under', 'odile', 'a5b_gDown', { lag: 0.9, dur: 2.2 }],
  ['take her place', 'nell', 'a5b_gUp', { lag: 0.5, dur: 1.8 }], ['take her place', 'otto', 'a5b_gDown', { lag: 1.2, dur: 1.8 }],
  ['<soyou', 'brack', 'a5b_gDown', { dur: 2 }],
]);

// they shout about her over her own head, and a small boy carries it back and forth, till something comes that nobody can shout at
Alive.direct('hrTwo', [
  ['goes BELOW', 'sister', 'face', { at: 'left', dur: 3 }], ['goes BELOW', 'archer', 'back', { lag: 0.2 }],
  ['>below', 'rival', 'face', { at: 'right', lag: 0.3 }], ['under the beds', 'hero', 'face', { at: 'sister', dur: 1.7 }], ['up the mast.', 'sister', 'a5b_up', { lag: 0.2 }],
  ['Tell them both', 'sister', 'a5b_hips', { dur: 2 }], ["I'm tired", 'cabinboy', 'a5b_gDown'], ["I'm tired", 'sister', 'a5b_lean', { lag: 0.5 }],
  ['footsteps', 'mage', 'hug', { lag: 0.3, dur: 2 }], ['right here', 'hero', 'face', { at: 'sister', dur: 1.5 }],
  ["you'd know", 'hero', 'neck', { lag: 0.3 }],
  [['<c1', -1.4], 'archer', 'up', { dur: 1.6 }], [['<c2', -1.0], 'mage', 'hug', { dur: 2 }],
  ['Behind us', 'archer', 'tilt', { lag: 0.8 }],
  ['You can have mine', 'hero', 'offer', { lag: 0.3 }], ['any closer', 'cabinboy', 'a5b_gBack'],
  ['want to go home', 'duelist', 'down', { dur: 2 }], ['did it for her', 'archer', 'face', { at: 'sister', dur: 1.4, lag: 0.2 }],
  ['Give it here', 'duelist archer', 'brace', { gap: 0.25, lag: 0.3 }],
]);

// for once one of the admirals talks straight to the other, and the boy who's been running between them can go to bed
Alive.direct('hrCast', [
  [0, 'rival', 'face', { at: 'right' }],
  ['snoring', 'cabinboy', 'a5b_gLean', { lag: 0.6 }],
  ['hour they died', 'sister', 'a5b_down', { dur: 2 }],
  ['tell him', 'cabinboy', 'a5b_gDown', { dur: 1 }], ['In the blue', 'cabinboy', 'a5b_gUp', { lag: 0.2 }], ['take that end', 'mage', 'hug', { lag: 0.3 }], ['take that end', 'archer', 'tilt', { lag: 0.7 }],
  ['<yes', 'admiralred', 'a5b_gNod'], ['<yes2', 'admiralblue', 'a5b_gNod'],
  ['untie it', 'sister', 'a5b_lean'], ['>one', 'mage', 'bounce', { lag: 0.3 }],
]);

// a game of poses, till the keeper asks her to stay up there; and then somebody comes up the stairs for Ash
Alive.direct('hrSize', [
  [0, 'rival', 'face', { at: 'right' }],
  ['Mind the glass', 'sister', 'a5b_down', { lag: 0.3, dur: 1.1 }],
  ['<fits', 'hero', 'a5b_rear', { lag: 0.2, dur: 2 }], ['Chin up', 'duelist', 'a5b_show', { dur: 2 }], ['>again', 'mage', 'clap', { lag: 0.5 }], ['>again', 'archer', 'palm', { lag: 1.2, dur: 1.4 }],
  ['They can see you', 'sister', 'a5b_wave', { dur: 2.6 }],
  ['tomorrow night', 'sister', 'a5b_down', { lag: 0.4 }], ['go across too', 'sister', 'face', { at: 'hero', dur: 2.6 }],
  ['sorry, love', 'sister', 'a5b_tilt'],
  [['<four', -3.8], 'archer', 'up', { dur: 1.4 }], [['<four', -3.0], 'sister', 'a5b_up', { dur: 1.6 }], [['<four', -2.4], 'mage', 'hug'], ['locked that door', 'hero', 'brace', { lag: 0.2, dur: 0.7 }],
  ['lot of stairs', 'sister', 'a5b_lean'], ["There's room", 'hero', 'face', { at: 'sister', dur: 1.4 }], ['he carried you', 'sister', 'a5b_back'],
  ['just a sword', 'hero', 'a5b_bend', { dur: 1.8 }], ['>too', 'mage', 'down', { lag: 0.2, k: 0.8 }],
  ['to her hands', 'sister', 'a5b_down'], ['put the sword down', 'hero', 'brace', { lag: 0.2, dur: 1.8 }],
]);

// one turn of the light, and what it cost her: a hand you can see through
Alive.direct('hrTurn', [
  [0, 'rival', 'face', { at: 'right' }], [['<way', -2.6], 'rival', 'free'],
  ['the pillow', 'mage', 'giggle', { lag: 0.2, k: 0.8 }], ['about your wall', 'duelist', 'neck', { lag: 0.3 }], ['smells like', 'mage', 'breath', { lag: 0.6 }],
  ["can't I", 'hero', 'a5b_rear', { dur: 1.8 }],
  ['right through it', 'mage', 'mouth', { lag: 0.9 }], ['right through it', 'duelist', 'down', { lag: 1.3 }],
  ['No more turns', 'sister', 'a5b_down', { lag: 0.6 }], ['with a cold', 'hero', 'a5b_bend', { lag: 0.4, dur: 1.6 }],
  ['my boat', 'sister', 'a5b_up', { lag: 0.2 }], ['Straight ahead', 'sister', 'a5b_up', { lag: 0.3 }],
]);

// ---------------------------------------------------------------- area 6, the crossing
// eleven hundred boats come after them, and one of them has a button in it
Alive.direct('a6Fleet', [
  ['still see him', 'archer', 'brow'], ['hear that', 'sister', 'a5b_tilt'],
  ['<all', 'mage', 'start', { lag: 0.3, k: 0.8 }], ['whole harbour', 'mage', 'bounce'], ['Eleven hundred', 'sister', 'a5b_wave', { dur: 1.5 }],
  ['not doing both', 'archer', 'laugh', { k: 0.6, lag: 0.3 }], ['at the Abbey', 'hero', 'a5b_rear', { lag: 0.3 }],
  ['find his wife', 'sister', 'a5b_down', { lag: 0.4 }], ["right where you're", 'healer', 'down', { lag: 0.2 }], ['with this', 'mage', 'peer', { lag: 0.3 }], ['Did she make it', 'hero', 'a5b_bend', { lag: 0.2 }],
  ['cough once', 'healer', 'breath', { lag: 0.2 }], ['could follow her', 'mage', 'hug', { lag: 0.4 }], ['going to tell him', 'sister', 'a5b_down', { lag: 0.3, dur: 2 }],
]);

// one blanket for seven, a plan that needs somebody awake, and Simon, who's asleep and runs it
Alive.direct('a6Blanket', [
  [0, 'duelist', 'a5b_doze', { dur: 20.6 }], [0, 'duelist', 'face', { at: 'right', dur: 21 }],          // (asleep, he doesn't turn round to whoever talks)
  ['lose the blanket', 'rival', 'down', { lag: 0.2, dur: 1 }], ['at the same time', 'archer', 'tilt', { lag: 0.3 }], ["I'll call it", 'rival', 'tall'], ['be asleep', 'mage', 'giggle', { lag: 0.4, k: 0.8 }], ['<think', 'rival', 'slump', { k: 0.8, lag: 0.3 }],
  ['>was', 'duelist', 'a5b_doze', { dur: 30, lag: 0.3 }], ['>was', 'duelist', 'face', { at: 'left' }],
  ['my feet', 'mage', 'peer', { lag: 0.3 }], ['tucked in', 'mage', 'hug', { lag: 0.5 }], ['lift your feet', 'rival', 'offer', { dur: 1.6 }],
], { skip: ['duelist'] });

// he's so tired he falls asleep standing up, holding a lamp he thinks is his wife. And then the lights go out
Alive.direct('a6Sandbar', [
  ['run aground', 'healer', 'peer', { lag: 0.2 }], ['drop her', 'mage', 'chest', { lag: 0.4 }], ['Lean on me', 'hero', 'offer', { lag: 0.3, dur: 1.8 }],
  ['about your wife', 'hero', 'a5b_bend', { lag: 0.2 }], ['<sleep', 'healer', 'sigh', { lag: 0.6 }],
  // (somebody's standing out there: Tess goes forward, Celestia back. Till then the two of them and Ash are on one spot)
  ['>dark', 'archer', 'step', { dx: 13, dur: 0.7, lag: 0.75 }], ['>dark', 'healer', 'step', { dx: -13, dy: 2, dur: 0.8, lag: 1.1 }],
  ['crawl back down', 'sister', 'a5b_up', { lag: 0.2 }], ['crawl back down', 'healer', 'down', { lag: 0.6 }],
  ['come with me', 'sister', 'a5b_give', { dur: 2.2 }], ['come with me', 'hester', 'a5b_gDown', { lag: 0.9 }], ["No, I can't", 'hester', 'a5b_gBack'],
  ['Get your hand', 'archer', 'brace', { lag: 0.3, dur: 1.4 }],
]);

// a very big man holds a wave still for eleven minutes, and there's a toy boat where the water was
Alive.direct('a6Still', [
  ["She's breathing", 'hero', 'breath', { lag: 0.3 }], ['going out', 'duelist', 'down', { lag: 0.3 }], ['in half', 'mage', 'recoil', { lag: 0.1, k: 0.7 }],
  // (the sky is in the water: they look down at it)
  ['whole sky', 'duelist', 'down', { lag: 0.2, dur: 2 }], ['whole sky', 'sister', 'a5b_down', { lag: 0.7, dur: 1.7 }],
  ['little boat', 'sister', 'a5b_lean', { lag: 0.2 }], ['painted it for me', 'duelist', 'down', { dur: 3 }], ['ran out of room', 'mage', 'hug', { lag: 0.3 }],
  ['keep it dry', 'archer', 'nod', { lag: 0.6 }], ['let go now', 'mage', 'breath', { lag: 0.4 }], ['Thank you', 'hero', 'a5b_nod', { lag: 0.3 }],
]);

// ---------------------------------------------------------------- the beach, and the gate
// a race to the sea with no shoes on, and then a coat with nobody under it
Alive.direct('a6Beach', [
  ['Shoes off', 'mage', 'bounce', { lag: 0.2 }], ['Shoes off', 'duelist', 'down', { lag: 0.5 }],
  ['<cold', 'hero', 'shiver'], ['still in there', 'sister', 'bounce'], ['are my shoes', 'archer', 'laugh', { k: 0.6, lag: 0.2 }],
  ['with mine', 'hero', 'face', { at: 'left', lag: 0.3, dur: 4 }], ['Under that coat', 'hero', 'point', { lag: 0.2 }],          // (the coat is behind him)
  ['his coat', 'rival', 'down', { lag: 0.4 }], ['something to eat', 'rival', 'slump'], ['something to eat', 'healer', 'shake', { lag: 0.6, k: 0.7 }],
  ['boot prints', 'rival healer', 'down', { gap: 0.4, lag: 0.2 }],
  ['right up to', 'sister', 'face', { at: 'right', dur: 6 }], ['to the gate', 'sister', 'a5b_up', { lag: 0.3 }],          // (the prints go right past her)
]);

// a fight over the longest chip that neither of them wants to win
Alive.direct('a6Chips', [
  ['I had twelve', 'hero', 'neck'], ['next to mine', 'hero', 'back', { lag: 0.2 }], ['your thumb', 'mage', 'peer', { lag: 0.3 }],
  ['Whose side', 'duelist', 'shrug', { lag: 0.4 }], ['would I get', 'rival', 'lean', { lag: 0.3 }],
  ['got thirteen', 'hero', 'a5b_bend', { lag: 0.4 }], ['the crispy end', 'hero', 'offer', { lag: -0.3 }], ['<end', 'mage', 'giggle', { k: 0.8, lag: 0.6 }], ['change my mind', 'rival', 'breath', { lag: 0.4 }],
]);

// names all the way up a post, theirs too, and one of them could walk straight through
Alive.direct('a6Gate', [
  // (the post is behind Ash: he turns round to it for the names, and again for his own)
  ['straight through', 'rival', 'down', { dur: 1.3 }], ['All the way up', 'mage', 'up', { lag: 0.4, dur: 1.6 }],
  ['All the way up', 'hero', 'face', { at: 'right', lag: 0.5, dur: 4 }], ['All the way up', 'hero', 'a5b_rear', { lag: 0.8 }],
  // (Celestia stands on his knee to read it: he comes over to the post first, keeps still under her, and goes back when they're sent home)
  ['Nine years', 'rival', 'step', { dx: -30, dy: 27, dur: 1.2, lag: 0.1 }], ['<up', 'rival', 'face', { at: 'left', dur: 12.3, lag: -0.9 }], ['<today', 'rival', 'step', { dx: 30, dy: -27, dur: 1.1, lag: 0.7 }],
  ['<read', 'hero', 'offer', { lag: -0.7, dur: 2 }], ['wear away', 'mage', 'hug', { lag: 0.2 }],
  ["there's yours", 'hero', 'face', { at: 'right', lag: 0.4, dur: 3.4 }],
  ['the same date', 'mage', 'up', { lag: 0.2, dur: 1.6 }], ['the same date', 'hero', 'a5b_rear', { lag: 0.6 }], ['the same date', 'healer', 'up', { lag: 0.9 }],
  ['want me to look', 'duelist', 'shake', { lag: 0.5, dur: 1 }],
  ['young lady there', 'hero', 'face', { at: 'sister', dur: 2 }], ['young lady there', 'sister', 'a5b_back', { lag: 0.2 }],
  ['<okay', 'hero', 'offer', { lag: 0.4, dur: 1.6 }], ['for my brother', 'mage', 'nod', { lag: 0.5 }],
  ['got my key', 'duelist', 'laugh', { k: 0.6, lag: 0.3 }], ['Stop them', 'archer duelist mage', 'brace', { gap: 0.22 }],
]);

// where the grass stops: Sophie's got hold of his sleeve, and he finds he'd rather she kept it
Alive.direct('a6Pass', [
  ['grass stops', 'archer', 'brow'], ['Put both feet', 'duelist', 'step', { dx: -9 }], ['Put both feet', 'sister', 'a5b_down', { lag: 0.5 }],
  ['go of my sleeve', 'archer', 'look', { lag: 0.3 }], ['<already', 'mage', 'down', { dur: 1 }],
  ['with my key', 'hero', 'a5b_nod', { lag: 0.3 }],
  ['for your brother', 'sister', 'face', { at: 'hero', dur: 2 }], ['for your brother', 'hero', 'neck', { lag: 0.4 }], ["ever done that", 'rival', 'down', { lag: 0.3 }],
]);
