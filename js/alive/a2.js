'use strict';
// THE DIRECTION OF THE SCENES (plan 104, js/alive.js): who looks up, who steps back, who catches whose eye, and when.
// Areas 2 and 3: the Yard, the steppe, the nest, the rival's three meetings, the vault.

// nobody moves: only their breath is left (the weight, the listening and the habits stop)
Alive.V.a2_still = { dur: 2, in: 0.5, out: 0.7, do: () => {} };
// so tired he sways where he stands
Alive.V.a2_sway = { dur: 3, in: 0.5, out: 0.35, do: (b, w, u) => { b.lean(4.2 * w * Math.sin(u * 2.7)); b.head(4 * w); } };
// Ash's neck hardly shows, so his back does it: bent over something, a nod you can see, up out of his crouch, his head coming up
Alive.V.a2_bend = { dur: 1.3, in: 0.3, out: 0.45, do: (b, w) => { b.raw({ stt: 4 * w, sth: -1.1 * w }); } };
Alive.V.a2_nod = { dur: 0.62, in: 0.1, out: 0.15, do: (b, w, u) => { b.raw({ stt: 3.2 * w * Math.max(0, Math.sin(u * 8.5)) }); } };
Alive.V.a2_stand = { dur: 1.6, in: 0.3, out: 0.5, do: (b, w) => { b.raw({ sth: 2.6 * w, stt: -1 * w }); } };
Alive.V.a2_rear = { dur: 1.2, in: 0.25, out: 0.4, do: (b, w) => { b.raw({ stt: -3 * w }); } };
// the drawn sword starts to come down
Alive.V.a2_lower = { dur: 1.9, in: 0.5, out: 0.35, do: (b, w) => { b.raw({ hRu: -8 * w, hRf: -2 * w, bPitch: -0.55 * w }); } };
// Ash's feet under a 'step' of 10 forward in 0.7 s: one foot, then the other, each down where it lands
Alive.V.a2_stride = { dur: 0.7, in: 0.01, out: 0.01, do: (b, w, u) => {
  const q = clamp(u / 0.7, 0, 1), D = 10 / GC.ART_S, go = smooth(q), foot = k => ({ f: D * (smooth(clamp(k, 0, 1)) - go), u: 3 * Math.sin(Math.PI * clamp(k, 0, 1)) }), R = foot(q * 2), L = foot(q * 2 - 1);
  b.raw({ sRf: R.f, sRu: R.u, sLf: L.f, sLu: L.u });
} };

// setting out: Simon and Sophie are still talking when he stops them, and Simon is out of line. Only Ash knows how to stand for this
Alive.direct('gateFive', [
  [-1, 'duelist', 'step', { dx: 9, dy: -5, dur: 0.01 }], [-1, 'mage', 'face', { at: 'duelist' }],
  ['<hold', 'mage', 'free', { lag: 0.35 }], ['Stand still', 'duelist', 'step', { dx: -9, dy: 5, dur: 0.6, lag: 0.2 }],
  ['Three', 'duelist', 'hair', { lag: 0.15 }], ['<forget', 'mage', 'scan', { lag: 0.45 }],
  ['<bag', 'mage', 'face', { at: 'duelist', lag: 0.3 }], ["I've got it", 'duelist', 'hip', { dur: 1 }],
  ['You have?', 'mage', 'bounce', { k: 0.7, dur: 0.7 }], ['go back for it', 'duelist', 'tall', { lag: 0.2 }],
  ['go back for it', 'hero', 'face', { at: 'mage', lag: 0.35, dur: 1.9 }],
  ['<no', 'mage', 'free', { lag: 0.2 }], ['all here', 'hero', 'nod', { lag: 0.2 }],
]);

// setting out again: they see him there and get in line for the count by themselves, and it doesn't come
Alive.direct('gateTop', [
  [-1, 'duelist', 'step', { dx: 9, dy: -5, dur: 0.01 }], [-1, 'archer', 'step', { dx: 8, dy: 5, dur: 0.01 }], [-1, 'mage', 'face', { at: 'duelist' }],
  ['<early', 'mage', 'free', { lag: -0.2 }], ['<sleep', 'duelist', 'step', { dx: -9, dy: 5, dur: 0.6, lag: -1.6 }], ['<sleep', 'archer', 'step', { dx: -8, dy: -5, dur: 0.6, lag: -1.1 }],
  ['<sleep', 'mage', 'tilt', { lag: 0.5 }],
  ['<before', 'hero', 'tall', { lag: 0.35, dur: 2.6 }], ['<before', 'mage', 'tall', { lag: 0.7, k: 0.75, dur: 2 }],
  ['<what', 'hero', 'lean', { lag: 0.1 }], ['>before', 'mage', 'a2_still', { dur: 3 }], ["when you're back", 'healer', 'tilt', { lag: 0.2 }], ['>keep', 'hero', 'down', { k: 0.6, lag: -0.3 }],
]);

// home from the dragon, asleep on their feet; Sophie starts the story and it runs out. Then Ash asks about the hand
Alive.direct('fiveBack', [
  ['<dragon', 'mage', 'hug', { dur: 1.3, lag: 0.2 }], ['want to hear it', 'archer', 'down', { lag: 0.6 }],
  ['<instead', 'mage', 'face', { at: 'duelist', lag: 0.3 }], ['<instead', 'hero', 'face', { at: 'mage', lag: 0.6 }], ['fell asleep', 'duelist', 'lean'],
  ['<awake', 'mage', 'neck', { lag: 0.1 }], ['<read', 'hero', 'free', { lag: 0.2 }], ['<read', 'mage', 'free', { lag: 0.35 }], ['<read', 'mage', 'tall', { lag: 0.6 }], ['at breakfast', 'mage', 'nod', { lag: 0.3 }],
  ['<bed', 'healer', 'yawn', { lag: 0.1, dur: 0.9 }], ['<bed', 'hero', 'face', { at: 'healer', lag: 0.5, dur: 2.6 }], ['fall asleep standing', 'archer', 'yawn', { lag: 0.3, dur: 0.8 }],
  ['<alone', 'hero', 'neck', { lag: 0.4 }], ['<rest', 'hero', 'down', { lag: 0.7, k: 0.8 }],
  [['<know', 0.7], 'hero', 'a2_sway', { dur: 3.7 }], ['swaying', 'hero', 'tall', { lag: 0.15 }],
]);

// the first step onto the ash: Sophie has a map of fields and sheep, Tess is looking for a real track
Alive.direct('ashFirst', [
  ['snow?', 'mage', 'offer', { dur: 0.9 }], ['your hair', 'duelist', 'duck', { k: 0.7, lag: 0.15 }], ['your hair', 'mage', 'hair', { lag: 1 }],
  ['How far', 'duelist', 'brow'], ['<map', 'hero', 'face', { at: 'mage', lag: 0.4 }], ['fields', 'archer', 'down', { dur: 1.8 }],
  ['little sheep', 'mage', 'point', { dur: 0.9 }], ['sheep', 'duelist', 'face', { at: 'mage', lag: 0.3 }], ['<really', 'mage', 'down', { lag: 0.2 }],
  ['>really', 'hero duelist', 'free', { lag: 0.5, gap: 0.5 }], ['down there', 'healer', 'peer'], ['<quiet', 'archer', 'face', { at: 'healer', lag: 0.5, dur: 2.8 }],
  ['<marks', 'archer', 'face', { at: 'mage', lag: 0.8 }], ['behind you', 'archer', 'point', { dur: 0.8 }], ['filling in', 'hero', 'face', { at: 'left', dur: 1.2 }],
  ['<hot', 'duelist', 'face', { at: 'hero', lag: 0.2 }], ['getting hot', 'duelist', 'back', { lag: 0.2 }],
  ['put it away', 'hero', 'a2_lower', { lag: 0.35 }],
  ['<away', 'archer', 'face', { at: 'right', lag: 0.1 }], ['<away', 'archer', 'tilt', { lag: 0.3, dur: 1 }], ['<dont', 'duelist', 'free', { lag: -0.1 }],
]);

// it only wants the sword. They watch it to the end with their backs to each other; then they go, and Sophie doesn't
Alive.direct('ashMask', [
  ['watching your hand', 'hero', 'a2_bend', { k: 0.7 }],
  ['mask comes off', 'duelist', 'back', { lag: 0.2, k: 0.8 }], ['@ash', 'healer', 'step', { dx: 13, dy: 8, dur: 0.7, lag: 0.6 }],
  ['@gone', 'duelist archer', 'face', { at: 'left', lag: 0.3, gap: 0.3 }],
  ["You're taking", 'duelist archer', 'free', { lag: 0.5, gap: 0.3 }], ['<some', 'duelist archer', 'free', { lag: 0.3, gap: 0.3 }], ['<inside', 'hero', 'step', { dx: 10, dur: 0.7 }], ['<inside', 'hero', 'a2_stride'], ['Look how small', 'mage', 'face', { at: 'hero' }],
  ['room in my pack', 'hero', 'offer', { dur: 0.9 }], ['room in my pack', 'mage', 'nod', { lag: 0.4 }],
]);

// (the hat is drawn at her right hand: when she turns to show it to him, it turns with her)
{
  const hat = AshMaskScene.hatAt;
  AshMaskScene.hatAt = function (t) { const h = hat.call(this, t), M = this.P && this.P.mage; if (h && h.held && M && M.dir < 0) h.x = 2 * M.x - h.x; return h; };
}

// her nest, and nobody in it. Everybody watches the sky, except when Ash has to say it was him
Alive.direct('nestGround', [
  ['<swords', 'duelist', 'peer', { lag: 0.2 }], ['<eleven', 'archer', 'a2_still', { dur: 1.2, lag: -0.5 }], ['<count', 'hero', 'face', { at: 'healer', lag: 0.9 }], ['There are more', 'hero', 'free'], ['over there', 'hero', 'point', { dur: 0.9 }],
  ["where's", 'mage', 'scan'], ['right above', 'archer', 'pointUp', { dur: 1.1 }], ['above us', 'duelist', 'duck', { k: 0.6, lag: 0.3 }],
  ['across the eye', 'archer', 'brow', { dur: 0.8 }], ['across the eye', 'hero', 'a2_bend', { lag: 1.3, k: 0.8 }],
  ['<me', 'duelist', 'face', { at: 'hero', lag: 0.5 }], ['<shrine', 'hero', 'face', { at: 'mage', lag: 0.4 }], ['<regret', 'hero', 'a2_bend', { k: 0.7 }],
  ['<lower', 'duelist hero', 'free', { lag: 0.5, gap: 0.5 }], ['go round', 'mage', 'point', { dur: 0.8 }], ['path behind us', 'archer healer', 'face', { at: 'left', gap: 0.5, dur: 2.2 }],
  ['I move', 'duelist', 'step', { dx: 6, dur: 0.35 }], ['she moves', 'duelist', 'step', { dx: -6, dur: 0.35 }],
]);

// she's down, and she only wanted the embers for the eggs. Nobody reaches for them; Celestia puts the wing back
Alive.direct('nestEggs', [
  ['lays her head', 'hero', 'slump', { lag: 0.4 }], ['lays her head', 'mage', 'hug', { lag: 0.8 }], ['getting up', 'healer', 'peer', { lag: 0.1, dur: 0.6 }],
  ['<eggs', 'healer', 'down', { lag: 1.2, dur: 2.2, k: 0.7 }], ['little one', 'healer', 'down', { lag: 0.3, k: 0.8 }], ['tucks the edge', 'healer', 'breath', { lag: 0.9 }],
  ['<leave', 'duelist', 'peer', { lag: 0.9, dur: 1.2 }], ['little one too', 'duelist', 'settle', { lag: 0.3 }],
]);

// the ring, the first time: he has swept it three mornings running, and everybody looks at the floor before they look at him
Alive.direct('rivalScore', [
  ['<swept', 'hero', 'scan', { dur: 1.2 }], ['<swept', 'duelist', 'down', { lag: 0.7 }], ['three mornings', 'mage', 'mouth', { lag: 0.3 }], ['three mornings', 'archer', 'shake', { lag: 0.7, k: 0.7 }],
  ['<since', 'hero', 'neck', { lag: 0.8, dur: 0.8 }], ['outside the stones', 'duelist', 'hip', { lag: 0.2, dur: 1.2 }], ['<heal', 'duelist', 'sigh', { lag: -0.1, dur: 0.6 }],
  ['the hair', 'hero', 'a2_bend', { lag: 0.6, k: 0.7, dur: 0.9 }], ["that's one", 'archer', 'laugh', { lag: 0.4, k: 0.6 }], ['Even fight', 'hero', 'a2_nod'],
]);
// every time after that
Alive.direct('rivalAgain', [
  ['<hi', 'duelist', 'sigh', { lag: 0.6 }], ['want help', 'archer', 'shrug', { lag: 0.2 }],
]);

// all of them, onto the clean bit, on purpose
Alive.direct('rivalTogether', [
  ['for two people', 'duelist', 'shrug', { lag: 0.6 }], ['swept bits', 'mage', 'step', { dx: 9, dy: 3, dur: 0.5 }], ['swept bits', 'archer', 'step', { dx: 7, dy: -2, dur: 0.5, lag: 0.45 }], ['swept bits', 'healer', 'step', { dx: 8, dur: 0.6, lag: 0.85 }],
  ['swept bits', 'rival', 'sigh', { lag: 1.2 }], ['help you sweep', 'duelist', 'back', { lag: 0.4 }], ['holding you', 'hero', 'a2_nod', { lag: 0.4 }],
]);

// a sixth bowl: room for him before he asks. When he wants to know if the sword hears him, his spoon is the only thing that moves
Alive.direct('rivalBowl', [
  ['<host1', 'healer', 'face', { at: 'rival', lag: -0.1 }], ['<host1', 'archer', 'face', { at: 'rival', lag: 0.6 }], ['see the pot', 'mage', 'face', { at: 'rival', lag: 0.3 }], ['@sitArr', 'archer mage healer', 'free', { lag: 0.5, gap: 0.3 }],
  ['pot, Simon', 'archer', 'laugh', { lag: 0.5, k: 0.6 }], ['my own bowl', 'mage', 'free', { lag: 0.2 }], ['my own bowl', 'mage', 'step', { dx: -5, dur: 0.6, lag: 0.45 }], ['my own bowl', 'mage', 'rock', { lag: 0.45, dur: 0.6, k: 0.7 }], ['my own bowl', 'mage', 'face', { at: 'rival', lag: 1.35 }],
  ['Mine mostly', 'archer', 'tilt', { lag: 0.2 }], ['bird up there', 'archer', 'up', { lag: 0.3 }], ["wasn't running", 'archer', 'shake', { lag: 0.4, k: 0.8 }], ['It was downhill', 'duelist', 'nod', { lag: 0.3 }],
  ['Most days', 'healer', 'down', { lag: 0.6, dur: 1.6 }],
  [['>company', 0.7], 'mage duelist archer healer', 'a2_still', { dur: 5, gap: 0 }], ['This time', 'hero', 'a2_rear', { lag: 0.1 }],
  ['hear us', 'mage', 'lean', { lag: 0.2, dur: 1.6 }], ['any more soup', 'healer', 'nod', { lag: 0.4 }],
  ['sit with us', 'duelist', 'nod', { lag: 0.5 }], ['with a whetstone', 'hero', 'lean', { lag: 0.3, dur: 1.4 }], ['left by the fire', 'mage', 'down', { lag: 0.2, k: 0.7 }],
]);
// and after a later one
Alive.direct('rivalAfter', [["Don't get used", 'duelist', 'laugh', { k: 0.6, lag: 0.3 }], ['Same ring', 'healer', 'breath', { lag: 0.3 }]]);

// the last bridge. He keeps his back to them on purpose, he'd have to show his face; Ash is the one who comes closer
Alive.direct('rivalBridge', [
  ['<pose', 'duelist', 'hair', { lag: -0.35, dur: 0.45 }],
  ['All of you', 'mage', 'back', { k: 0.7, lag: 0.3 }], ['feel my legs', 'duelist', 'down', { lag: 0.3, dur: 1.6 }],
  ['feel my legs', 'hero', 'step', { dx: 10, dur: 0.7, lag: 1.3 }], ['feel my legs', 'hero', 'a2_stride', { lag: 1.3 }],
  ['goes out', 'hero', 'weapon', { dur: 1.5, lag: 0.2 }],
]);

// his sword: Tess wants to see it again, Celestia has to hold her back, and the sword is lent before anybody sees the scarf
Alive.direct('rivalRest', [
  ['nobody won', 'duelist', 'tilt', { lag: 0.2 }], ['People sit down', 'mage', 'giggle', { lag: 0.4, dur: 0.8 }],
  ['behind me', 'duelist', 'step', { dx: -7, dur: 0.45, lag: 0.3 }], ["won't you light", 'mage', 'duck', { lag: 0.3, k: 0.7 }],
  ['<what', 'mage', 'mouth', { lag: 0.3 }], ['in half', 'archer', 'step', { dx: 10, dy: -7, dur: 0.45, lag: 0.5 }],
  ['>dont', 'archer', 'step', { dx: -10, dy: 7, dur: 0.6, lag: 0.5 }], ['Look at it', 'hero', 'a2_bend', { lag: 0.3, k: 0.8 }],
  ['got to come back', 'hero', 'a2_stand', { lag: 0.9 }], ["scarf's on fire", 'mage', 'point', { lag: 0.6, dur: 1.2 }],
]);

// The vault: only him, and nobody of the cast, so a beat can't reach him. His hand goes out to put right an elbow that isn't there.
{
  const pose = VaultScene.himPose;
  VaultScene.himPose = function (t) {
    const p = pose.call(this, t), a = Alive.when(this, 'Elbow'), b = Alive.when(this, 'nearly'), e = Alive.when(this, '>boy'); if (!Number.isFinite(a + b + e)) return p;
    const out = this.ev(t, a + 0.1, e - 0.55, 0.55, 0.6), push = this.ev(t, b + 0.1, b + 0.5, 0.3, 0.45), to = (c, v) => { p[c] = lerp(p[c], v, out); };
    to('lEx', 11); to('lEy', -36); to('lHx', 25 - 3 * push); to('lHy', -33 + 5 * push); p.lean += 1.5 * out;
    return p;
  };
}
