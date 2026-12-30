'use strict';
// THE DIRECTION OF THE SCENES (plan 104, js/alive.js): who looks up, who steps back, who catches whose eye, and when.

// after the shrine: his feet are frozen, so all he has is his head, his back and his hands
Alive.direct('shrineAfter', [
  ['@shade', 'mage', 'up', { lag: 0.4, dur: 0.45 }], [['@hit', -0.45], 'mage', 'duck', { dur: 1.75, k: 0.9 }], ['@sheathe', 'mage', 'up', { lag: 0.3, dur: 0.5 }],          // (the Hunter comes down right in front of her door)
  ['<eye', 'hero', 'flinch', { k: 0.6 }], ['huge one', 'hero', 'look'], ['just flew off', 'hero', 'up', { k: 0.7 }],
  ['<thanks', 'hero', 'neck', { lag: 0.9, k: 0.8 }], ['headed', 'mage', 'tilt'],
  ['Can I come', 'mage', 'rock'], ['weeks', 'hero', 'down', { k: 0.5 }], ['clouds', 'mage', 'down', { k: 0.6 }],
  ['your own', 'hero', 'lean'], ['do magic', 'mage', 'tall'],
  ['<way', 'mage', 'point', { dur: 1.6 }],
  ['<hit', 'mage', 'lean'], ['stuck', 'hero', 'down', { dur: 0.9 }], [['<free', 0.15], 'hero', 'brace', { k: 0.6 }],
  ['>free', 'hero', 'tap', { lag: 0.7 }], ['<boot', 'mage', 'a1_still', { dur: 2 }], ['<name', 'mage', 'chest', { lag: 0.1, dur: 1.9 }], ['<come', 'hero', 'offer', { lag: 0.5, dur: 0.7 }],
]);


// ---------------------------------------------------------------- moves only these scenes need
// the backhand he still can't do, tried on the empty air: his hand from across his hip, up and out
Alive.V.a1_backhand = { dur: 1.5, in: 0.25, out: 0.45, do: (b, w, u) => { const k = smooth(clamp((u - 0.5) / 0.22, 0, 1)); b.arms(w, 'hilt'); b.arms(w * k, 'out'); b.turn(w * (1.5 * k - 0.6)); b.lean(w * (1.6 - 1.2 * k)); b.drop(1.2 * w); } };
// a step of his own: one foot, then the other, under a 'step' of 10 forward in 0.7 s
Alive.V.a1_stride = { dur: 0.7, in: 0.01, out: 0.01, do: (b, w, u) => {
  const q = clamp(u / 0.7, 0, 1), D = 10 / GC.ART_S, go = smooth(q), foot = k => ({ f: D * (smooth(clamp(k, 0, 1)) - go), u: 3 * Math.sin(Math.PI * clamp(k, 0, 1)) }), R = foot(q * 2), L = foot(q * 2 - 1);
  b.raw({ sRf: R.f, sRu: R.u, sLf: L.f, sLu: L.u });
} };
// "See?": her sore arm up to show how fine it is, and straight back down when it isn't
Alive.V.a1_see = { dur: 0.5, in: 0.16, out: 0.12, do: (b, w) => { b.arms(w, 'high'); b.head(-5 * w); b.rise(0.8 * w); } };

// nothing to say to that: no weight, no habits, only the breath
Alive.V.a1_still = { dur: 2, in: 0.4, out: 0.6, do: () => {} };

// ---------------------------------------------------------------- area 1
// the roof, the hole in the sky, the first sword: he can't stop looking at where the others went
Alive.direct('intro', [
  ['lean way out', 'hero', 'peer', { dur: 1.6, k: 1.2 }], ['never saw', 'hero', 'slump', { dur: 0.8, k: 0.8 }],
  ['live ember', 'hero', 'peer', { k: 0.7, dur: 1.4 }], ['<again', 'hero', 'start', { k: 0.6 }], ['As many times', 'hero', 'nod'],
  ['@wake', 'hero', 'face', { at: 'right', lag: 0.55 }],
]);

// the first time anybody asks him for help: she has two of them to look at, he has one word for it
Alive.direct('shrineMeet', [
  ['both of you', 'mage', 'face', { at: 'left', dur: 0.75 }], ['<wall', 'mage', 'a1_still', { dur: 3 }], [['@arrive', -1.95], 'mage', 'peer', { dur: 0.9 }],
  ['one of these', 'mage', 'up', { dur: 0.8, k: 1.2 }],
  ['@rise', 'hero', 'up', { lag: 0.35 }], ['@rise', 'mage', 'up', { lag: 0.2 }], ['@turn', 'mage', 'back'], ['@turn', 'hero', 'brace', { lag: 0.15, k: 0.7 }],
]);

// leaving: he wants the old man to come, the old man wants him back tomorrow, and neither will say so
Alive.direct('lessonsDone', [
  ['your bag', 'hero', 'neck', { lag: 0.4 }],
  ['the ember will', 'hero', 'weapon', { dur: 1.2 }],
  ['that backhand', 'hero', 'a1_backhand', { lag: 0.45 }],
]);

// Simon, who had no idea anybody was watching, and the third Duskwing, which nobody forgets but him
Alive.direct('duelistMeet', [
  ['@fl', 'duelist', 'face', { at: 'hero', dur: 0.42 }], ['an audience', 'hero', 'face', { at: 'mage', lag: 0.5, dur: 1.1 }],
  ["It'll be back", 'hero', 'face', { at: 'left', lag: 0.5, dur: 1.2 }], ['go together', 'mage', 'bounce', { lag: 0.2 }],
  ['third one', 'mage', 'face', { at: 'left', lag: 0.35, dur: 1.0 }], ['<mask', 'mage', 'wave', { dur: 1.1, k: 0.9 }], ['of my eyes', 'mage', 'up', { lag: 0.2, dur: 0.8 }],
  ['Okay, didn', 'mage', 'step', { dx: 9, dur: 0.6 }],
]);

// the man with the lamp: Ash has his hand on his sword, Sophie has an arm she won't mention
Alive.direct('stranger', [
  ['@light', 'hero', 'weapon', { lag: 0.1, dur: 1.4 }], ['@light', 'mage', 'back', { lag: 0.35 }],
  ['Hi.', 'hero', 'nod', { lag: 0.5 }], ['welcome to stay', 'mage', 'face', { at: 'hero', dur: 1.1, lag: 0.3 }],
  ['that hole', 'stranger', 'up', { lag: 0.5, dur: 1.2, k: 0.6 }],
  ["haven't moved it", 'mage', 'back', { k: 0.8 }], ["haven't moved it", 'hero', 'peer', { lag: 0.4 }],
  ['<fine', 'mage', 'shake', { k: 0.7 }], ['See?', 'mage', 'a1_see'], ['Ow', 'mage', 'flinch', { k: 1.1 }],
  ['@glow', 'hero', 'lean', { dur: 1.4 }], ['Keep it warm', 'mage', 'nod'],
  ['@turn', 'mage', 'wave', { lag: 0.45, dur: 1.3 }],          // (she waves him off, and only then finds out which arm she's doing it with)
], { skip: ['stranger'] });

// ---------------------------------------------------------------- area 2
// the rival poses for whoever's looking; only Simon looks at his feet
Alive.direct('rivalMeet', [
  ['@walkD', 'duelist', 'sigh', { lag: 0.15 }], ['at his feet', 'rival', 'tap', { lag: 0.45, dur: 0.9 }],
  ['walk around him', 'rival', 'start', { k: 0.6, lag: 0.3 }],
  ['>kind', 'duelist', 'step', { dx: -9, lag: 0.15 }], ['>kind', 'mage', 'step', { dx: -7, lag: 0.45 }],
]);

// he won, and he'd like to go now
Alive.direct('rivalWon', [
  ['gave up', 'rival', 'back', { lag: 0.2 }],
  ['<ask', 'hero', 'face', { at: 'left', dur: 1.75, lag: -1.7 }], ['<ask', 'hero', 'step', { dx: -10, dur: 0.7, lag: -1.5 }], ['<ask', 'hero', 'a1_stride', { lag: -1.5 }],
  ['See you up', 'mage', 'wave', { lag: 0.5 }], ['>bye', 'hero', 'sigh', { lag: -1.0 }],
]);

// he lost; the only one who knows what to say about it is Simon
Alive.direct('rivalLost', [
  ['<breath', 'rival', 'tall', { lag: 0.3, dur: 2.4 }],
  ['<dots', 'hero', 'slump', { k: 0.7, dur: 1.4 }], ['<dots', 'mage', 'a1_still', { dur: 3, lag: -0.6 }],
  ['beat me too', 'hero', 'face', { at: 'duelist', lag: 0.25 }], ['Are you okay', 'hero', 'face', { at: 'left', lag: 0.25 }], ['>ask', 'duelist', 'up', { lag: -0.2, dur: 0.6 }], ['the rules', 'duelist', 'down', { lag: 0.2 }],
  ['@up', 'duelist', 'lean', { lag: 0.1, k: 0.8 }], ['@up', 'mage', 'breath', { lag: 0.8 }],
]);

// a bearer who never came home: Ash's hand keeps going to his own sword, to feel that it's warm
Alive.direct('bearerAfter', [
  ['finding him', 'mage', 'down', { lag: 0.4, dur: 1.6 }],
  [['come home', 1.0], 'hero', 'weapon', { dur: 2.0 }], ['somewhere safe', 'stranger', 'look', { dur: 1.5 }],
  ['<where', 'duelist', 'step', { dx: 8, dur: 0.5 }], ['Someone ought', 'stranger', 'down', { k: 0.6, dur: 1.4 }],
  [['<see', 0.4], 'hero', 'weapon', { k: 0.6, dur: 1.3 }],
  ['Mind the cracks', 'mage', 'down', { lag: 0.35 }], ['Mind the cracks', 'duelist', 'down', { lag: 0.8, k: 0.6 }],
  [['@leave', 1.6], 'duelist', 'peer', { dur: 1.5 }],
], { skip: ['stranger', 'bearerFB'] });

// two people who have only ever had each other, and the four words that give one of them away: "I could hear you"
Alive.direct('pairMeet', [
  ["I'm here", 'healer', 'nod'], ['two people', 'healer', 'up', { lag: 0.45 }],
  ['in her way', 'hero', 'duck', { k: 0.7 }], ['the sword', 'hero', 'weapon', { lag: 0.2 }],
]);
{
  const both = [
    ['Thanks for coming', 'healer', 'nod', { lag: 0.6 }], ['<us', 'healer', 'chest', { dur: 0.4 }], ['and this is', 'healer', 'offer', { dur: 0.8 }],
    ['calling her', 'archer', 'down', { lag: 0.2, k: 0.7 }], ['<far', 'healer', 'back', { lag: 0.1 }],
    ['>heard', 'hero', 'face', { at: 'duelist', lag: 0.2, dur: 1.5 }], ['>home', 'healer', 'a1_still', { lag: -2.4, dur: 2.5 }], ['>sorry', 'healer', 'offer', { dur: 1.0, lag: 0.1 }],
    ['>sorry', 'duelist', 'face', { at: 'mage', dur: 1.5, lag: 0.3 }],
    ['<abbey', 'hero', 'face', { at: 'mage', dur: 2.2, lag: 0.3 }], ['<abbey', 'archer', 'face', { at: 'left', dur: 5.0, lag: 0.4 }],
    ['want to come', 'mage', 'bounce', { k: 0.8 }], ['want to come', 'healer', 'nod', { lag: 0.7 }],
  ];
  Alive.direct('pairClear', [
    ['<stop', 'hero', 'start'], ['your feet', 'duelist', 'down', { lag: 0.35 }],
    ['My arrow', 'archer', 'offer', { dur: 0.8 }], ['Sorry', 'hero', 'neck', { lag: 0.7 }], ...both,
  ]);
  Alive.direct('pairHeld', [
    ['nasty hit', 'hero', 'slump', { lag: 0.2, k: 0.7, dur: 0.8 }],
    ['<deep', 'hero', 'tall', { lag: 0.6 }], ['<move', 'mage', 'flinch', { lag: 0.2, k: 0.7 }],
    ['my back', 'archer', 'face', { at: 'right', dur: 0.8 }], ['>saved', 'hero', 'neck', { lag: 0.1 }], ...both,
  ]);
}

// one word out of the sword: he looks at it (the scene's own), and then where it means
Alive.direct('ember', [
  ['@wake', 'hero', 'tall', { lag: 0.35 }], [['@go', -0.75], 'hero', 'up', { dur: 0.5 }],
]);

// (Sophie's drawing at the shrine, js/scenes-a.js mageSprite, goes past the hook js/alive.js sits on, before the fight and after it:
// she's brought in here, till it doesn't)
for (const id of ['shrineMeet', 'shrineAfter']) {
  const S = ANIM_SCENES[id], pose = S.magePose, place = S.magePlace; if (/listeningPose/.test(String(S.mageSprite))) continue;
  const safe = (o, was, f) => { if (!o.S || o.aliveOff) return was; try { return f(); } catch (e) { o.aliveOff = true; console.warn('alive', id, 'mage', e); return was; } };
  S.magePlace = function (t) { const C = place.call(this, t); return safe(this, C, () => { const s = Alive.stand(this, 'mage', t, C); if (s.dir && !(C.on > 0.3)) C.dir = s.dir; return C; }); };
  S.magePose = function (t) { const p = pose.call(this, t), C = this.P && this.P.mage; return C ? safe(this, p, () => Alive.live(this, 'mage', p, t, C)) : p; };
}
