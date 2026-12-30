'use strict';
// THE DIRECTION OF THE SCENES (plan 104, js/alive.js): who looks up, who steps back, who catches whose eye, and when.

// ---------------------------------------------------------------- moves only these scenes need
{
  const V = Alive.V;
  // held for a painter: nothing of their own at all, not even a shift of weight
  V.road1_hold = { dur: 20, in: 0.3, out: 0.3, do: () => {} };
  // a bow from the waist, for somebody who has forgotten how it goes
  V.road1_bow = { dur: 1.0, in: 0.3, out: 0.4, do: (b, w) => { b.lean(4.5 * w); b.head(16 * w); b.drop(1 * w); } };
  // Ash, where he stands on his drawn legs (the painter, the toll, the three nights): only his back shows there, so he leans in, nods and hangs his head with that
  const back = n => (b, w) => { b.raw({ leanF: n * w }); };
  V.road1_in = { dur: 1.3, in: 0.3, out: 0.4, do: back(0.26) };
  V.road1_low = { dur: 1.6, in: 0.35, out: 0.5, do: back(0.38) };
  V.road1_up = { dur: 1.4, in: 0.2, out: 0.4, do: back(-0.2) };
  // one foot up, and a look at what it was standing on
  V.road1_foot = { dur: 1.5, in: 0.25, out: 0.35, do: (b, w) => { b.toe(3.2 * w); b.head(13 * w); b.lean(0.6 * w); } };
  // Sophie's hand up beside her head, not in front of her face: waving, and held up high
  V.road1_wave = { dur: 1.1, in: 0.18, out: 0.28, arm: true, do: (b, w, u) => { b.arms(w, 'high', 0.5 + 2.5 * Math.sin(u * 13)); b.head(-3 * w); } };
  V.road1_high = { dur: 1.2, in: 0.16, out: 0.35, arm: true, do: (b, w) => { b.arms(w, 'high', 1); b.head(-6 * w); } };
  // catching something that isn't there, and throwing it back
  V.road1_catch = { dur: 2.4, in: 0.25, out: 0.35, arm: true, do: (b, w, u) => { const c = clamp((u - 0.75) / 0.12, 0, 1) * (1 - clamp((u - 1.35) / 0.12, 0, 1)); b.arms(w, 'low'); b.arms(w * c, 'chest'); b.drop(1.6 * c * w); b.head((u < 0.75 ? -8 : 4 * c) * w); b.lean((c ? -1 : 1.2) * w); } };
}

// she's bored of trees and they've got faces. Holding still is easy till she says to hold still; then somebody's nose itches
Alive.direct('road.painter', [
  ['the needles', 'mage', 'peer', { lag: 0.2 }],
  ['pot of ink', 'mage', 'down', { lag: 0.3 }],
  ['stand there', 'duelist', 'hair', { lag: 0.3 }], ['all of you', 'archer', 'back', { lag: 0.3 }],
  ['take along', 'mage', 'bounce', { k: 0.7, lag: 0.1 }], ['take my sword', 'duelist', 'offer'], ['fiddling', 'healer', 'laugh', { k: 0.6, lag: 0.3 }],
  // stood for her
  ['the swords away', 'duelist', 'down', { k: 0.8 }], ['No, the other', 'archer', 'laugh', { k: 0.5, lag: 0.5, dur: 0.7 }],
  ['Hold that', 'hero archer healer duelist mage', 'road1_hold', { dur: 25, gap: 0.08 }],
  ['doing his hair', 'hero', 'road1_up', { lag: 0.4, dur: 1.8 }],
  ['<Done. The small', 'duelist', 'stretch', { lag: 0.4 }], ['<Done. The small', 'healer', 'sigh', { lag: 0.9 }], ['<Done. The small', 'hero', 'road1_low', { lag: 1.4, dur: 0.8 }],
  ['sticks up', 'duelist', 'laugh', { lag: 0.5, k: 0.7 }], ['Let me see', 'hero', 'road1_in'], ['making that up', 'mage', 'shake'],
  // asked her for a fight
  ['before you start', 'duelist', 'tap', { lag: 0.1 }],
  // walked off
  ['stay here any longer', 'mage', 'sigh', { lag: 0.3 }], ['Just our legs', 'duelist', 'down'], ['start with the legs', 'archer', 'down', { lag: 0.2, k: 0.8 }],
]);

// a whole show and nobody there. The one who's been on a stage knows what empty chairs are like, and Sophie can't bear it
Alive.direct('road.square', [
  ['talking to', 'mage', 'scan', { lag: 0.2 }], ['The chairs', 'duelist', 'point'],
  ["feel awful", 'mage', 'chest'], ["feel awful", 'hero', 'face', { at: 'mage', dur: 1.8, lag: 0.3 }], ['row of empty', 'healer', 'down', { k: 0.7 }],
  ['starting out', 'archer', 'face', { at: 'duelist', dur: 3.4, lag: 0.3 }], ['It helped', 'duelist', 'neck'], ['It helped', 'mage', 'tilt', { lag: 0.6 }],
  // sat down
  ['knives again', 'mage', 'bounce', { k: 0.8 }],
  ['<You bow', 'duelist', 'road1_bow', { lag: 0.2 }], ['needs people', 'archer', 'tilt', { lag: 0.2 }],
  ['I throw you everything', 'duelist', 'back', { lag: 1.5 }], ['sorry about that', 'healer', 'sigh', { lag: 0.2 }],
  ['a cannonball', 'mage', 'peer'], ['only one', 'duelist', 'back', { lag: 0.3 }], ['only one', 'archer', 'shake', { lag: 0.6, k: 0.8 }],
  // asked for a lesson
  ['Excuse me', 'mage', 'wave'], ['standing there', 'hero', 'neck', { lag: 0.2 }], ['with the scarf', 'hero', 'start', { k: 0.7, dur: 0.1 }], ['your hands out', 'mage', 'giggle'],
  ['you catch it', 'mage', 'road1_catch', { lag: -0.3 }], ['fall the same way', 'duelist', 'up', { lag: 0.1 }],
  ['she asked for', 'hero', 'face', { at: 'mage', dur: 2.2 }], ["nearest!", 'hero', 'sigh', { lag: 0.3 }], ["nearest!", 'duelist', 'laugh', { lag: 0.6, k: 0.7 }],
  // walked past
  ['AND NOW, LADIES AND GENTLEMEN, FROM', 'archer duelist mage', 'start', { k: 0.8, gap: 0.12 }],
  ["seen us", 'mage', 'mouth'], ["She hasn't", 'archer', 'shake', { k: 0.7 }], ['ALL OF YOU', 'hero', 'flinch'], ['ALL OF YOU', 'mage', 'wave', { lag: 0.4 }],
]);

// he doesn't want to sit down, he only wants to see the cards. Sophie sees him do it before he does
Alive.direct('road.table', [
  ['Yours again', 'hero', 'tilt', { lag: 0.2 }], ["stool's winning", 'mage', 'giggle', { lag: 0.4 }], ['Ooh', 'mage', 'bounce'],
  ['<Sophie, if we', 'hero', 'face', { at: 'mage', dur: 1.7 }], ['till dark', 'mage', 'slump', { k: 0.7, dur: 0.9, lag: 0.1 }], ['>Sophie, if we', 'hero', 'peer', { lag: -1.6, dur: 1.1 }],
  ['just sat down', 'mage', 'point'], ['a proper game', 'mage', 'bounce', { k: 0.6, lag: 0.2, dur: 0.6 }], ['who takes it', 'hero', 'chin', { lag: 0.2 }],
  // the long way
  ['Wait, how does', 'mage', 'hair'], ['pot hits you', 'mage', 'flinch', { k: 0.8, lag: 0.2 }], ['Stand back', 'mage hero', 'step', { dx: -9, gap: 0.3, lag: 0.3 }],
  // one hand for coins: the best advice there is, and it's a guess
  ['is the ace', 'mage', 'peer', { lag: 0.2 }], ['the middle one', 'mage', 'point', { dur: 1.3 }],
  ['You won! Do another', 'mage', 'clap'], ['Is a push good', 'mage', 'tilt'], ['So where was', 'hero', 'peer'], ["that's worse", 'mage', 'shake'],
  // cards
  ['borrow a deck', 'mage', 'clap', { lag: 0.2 }], ['something silly', 'mage', 'giggle', { lag: 0.3 }], ['I already do', 'mage', 'tall', { k: 1.2 }],
  ['You won! Do we', 'mage', 'bounce'], ['We can just have', 'hero', 'tilt'], ['where you went wrong', 'mage', 'tilt', { lag: 0.2 }],
  // walked on
  ['keep moving. Sorry', 'mage', 'slump', { k: 0.8, dur: 0.8 }], ["we'd played", 'mage', 'sigh', { lag: 0.2 }], ['by lunch', 'mage', 'giggle', { lag: 0.2, k: 0.8 }],
]);

// a gate with no wall, and a man who's more afraid of a letter than of five people with swords
Alive.direct('road.gate', [
  ["no wall", 'archer', 'scan', { dur: 1.4 }], ['Simon, wait', 'archer', 'face', { at: 'left', dur: 2.2 }], ['Simon, wait', 'hero', 'face', { at: 'left', dur: 1.7, lag: 0.4 }],
  ['<Sorry, I went', 'hero', 'face', { at: 'left', dur: 2.6 }], ['What did I miss', 'archer', 'shake', { lag: 0.2 }],
  ['shouted the name', 'duelist', 'laugh', { lag: 0.3, k: 0.7 }], ['very helpful', 'hero', 'palm', { lag: 0.3 }], ['it was a draw', 'hero', 'shake', { lag: 0.3 }],
  ['see this tree', 'mage', 'up', { lag: 0.2 }], ['see this tree', 'archer', 'up', { lag: 0.6, k: 0.7 }], ['she worries', 'healer', 'tilt', { lag: 0.3 }],
  ['working up to it', 'hero', 'nod', { lag: 0.4, k: 0.8 }],
  // a match
  ['finish this', 'duelist', 'tap', { lag: 1.0, dur: 1.8 }], ['did check', 'duelist', 'back', { lag: 0.2 }], ['mind the gravel', 'duelist', 'road1_foot', { lag: 0.2 }], ['mind the gravel', 'mage', 'down', { lag: 0.6 }],
  // the letter: his mother, read out loud by somebody else
  ['Oh, I like her', 'archer', 'laugh', { k: 0.7 }], ['<r4', 'archer', 'shake', { lag: 0.25 }], ['Come home when', 'hero', 'down', { lag: 0.4, dur: 2.6 }], ['wearing the hat', 'mage', 'up', { lag: 0.1 }],
  ['Your weapons have', 'duelist', 'down', { lag: 0.3 }], ["They're blunt", 'duelist', 'tall', { lag: 0.2 }],
  ['Be gentle with her', 'duelist', 'offer'], ['Mine is a book', 'mage', 'hug'], ['y- ow', 'mage', 'flinch', { lag: 0.2 }], ['May I see the arrows', 'archer', 'back', { lag: 0.2 }], ["a good stick", 'archer', 'shrug'], ['we said hi', 'mage', 'road1_wave'],
  // round it
  ['tree for a while', 'archer', 'nod', { lag: 0.2 }], ['tree for a while', 'mage', 'tilt'],
]);

// two spare beds, six bowls and four hundred and twelve tries: they've stumbled on somebody who's been waiting for company
Alive.direct('road.room', [
  ['Can anyone', 'duelist', 'up'], ['Can anyone', 'mage', 'up', { lag: 0.7 }], ['Mind the rope', 'hero', 'down', { lag: 0.2, k: 0.8 }],
  ['@trip', 'healer', 'start', { lag: 0.12, k: 0.8 }],
  ['Oh. One.', 'hero', 'neck', { lag: 0.5 }], ['We have!', 'mage', 'road1_high', { dur: 0.7 }], ['We have!', 'mage', 'hop', { k: 0.8 }], ['We have!', 'healer', 'laugh', { lag: 0.5, k: 0.6 }],
  ['they fight once', 'archer', 'back', { lag: 0.2, k: 0.8 }], ["the loser's boons", 'mage', 'hug', { lag: 0.2, dur: 1.2 }], ['Who made that up', 'healer', 'tilt'], ['good soup', 'mage', 'peer', { lag: 0.3 }],
  // the rule
  ['just want the soup', 'duelist', 'neck', { lag: 0.3 }], ['Was that rude', 'duelist', 'face', { at: 'mage', dur: 1.5 }], ['Was that rude', 'mage', 'shrug', { lag: 0.5 }],
  // the soup
  ['nobody else wants', 'hero', 'down', { lag: 0.2, dur: 0.9 }], ['sitting on some', 'healer', 'laugh', { lag: 0.4, k: 0.6 }], ['two beds', 'mage', 'tilt'], ['In case someone', 'mage', 'down', { lag: 1.2, dur: 1.6, k: 0.8 }],
  ['all behind you', 'archer', 'shake', { lag: 0.2, k: 0.8 }], ['you lot', 'mage', 'shake', { lag: 0.4, k: 0.8 }], ['you lot', 'duelist', 'back', { lag: 0.8 }],
  // walked on
  ['Good luck up', 'mage', 'road1_wave', { lag: 0.2 }], ['pack a tent', 'duelist', 'peer', { lag: 0.3 }],
]);

// he has kept a sword from everybody he ever beat, and Simon knew one of them. Sophie only has eyes for the one with nothing on it
Alive.direct('road.toll', [
  ['rock on both', 'archer', 'up'], ['a move I', 'duelist', 'tall', { lag: 0.3 }], ['any weapon', 'mage', 'peer', { lag: 0.2, dur: 1.8 }],
  ['who left those', 'hero', 'road1_in'], ['walked home', 'duelist', 'breath', { lag: 0.3 }], ["you aren't using", 'mage', 'hug', { lag: 0.2 }], ["you aren't using", 'archer', 'back', { lag: 0.6, k: 0.7 }],
  // paid
  ["We don't have", 'hero', 'face', { at: 'healer', dur: 1.2 }], ['using all of', 'mage', 'down', { lag: 0.2 }], ['what do we owe', 'mage', 'tilt'],
  // the wooden sword
  ['the wooden one', 'mage', 'point'], ['left it bare', 'duelist', 'nod', { lag: 0.4 }], ['my front foot', 'duelist', 'down', { lag: 0.2 }], ['my front foot', 'mage', 'nod', { lag: 0.8 }],
]);

// the rain stops over their heads and nowhere else. They all go quiet for the man under the clear sky, and then Sophie calls out to him
Alive.direct('road.clearnight', [
  ['the rain just', 'mage', 'offer', { dur: 1.4 }], ['the rain just', 'duelist', 'scan', { lag: 0.6 }],
  ['I looked twice', 'duelist', 'peer'],
  ['Excuse me', 'mage', 'road1_wave'], ['Excuse me', 'archer', 'flinch', { lag: 0.4 }], ['Excuse me', 'hero', 'face', { at: 'mage', dur: 1.5, lag: 0.7 }],
  // through him
  ['how he does it', 'mage', 'nod', { lag: 0.3 }],
  // past him: Sophie hears how loud that was
  ['Nobody run', 'mage', 'nod', { lag: 0.3, k: 0.8 }], ["That's good, right", 'mage', 'mouth', { lag: 1.1 }],
  ['Is that a star', 'mage', 'peer', { dur: 1.6 }], ["Where'd he go", 'archer', 'scan'], ["Where'd he go", 'hero', 'face', { at: 'left', dur: 1.2, lag: 0.4 }],
  ['his hand move', 'duelist', 'down', { dur: 1.8 }], ['those two fingers', 'hero', 'road1_low'], ['those two fingers', 'mage', 'peer', { lag: 0.4 }], ["...He's gone", 'archer', 'scan'],
  // back
  ['Did he just', 'mage', 'mouth'], ['Did he just', 'duelist', 'nod', { lag: 0.7, k: 0.8 }],
]);

// everybody's tired, she's very kind, and there's room for all of them. It nearly works on Simon
Alive.direct('road.lightsout', [
  ['there I go', 'duelist', 'yawn'], ['there I go', 'archer', 'face', { at: 'duelist', dur: 1.6, lag: 0.5 }], ['the fires out', 'mage', 'scan', { lag: 0.4 }],
  ['somebody over there', 'hero', 'road1_in', { lag: 0.3 }], ["It's behind me", 'archer', 'peer', { lag: 0.2 }], ['Since the spring', 'mage', 'mouth', { lag: 0.2 }], ['He was so tired', 'healer', 'down', { k: 0.8 }],
  ['Sit down, there', 'duelist', 'slump', { lag: 0.2, dur: 1.5 }], ['Sit down, there', 'archer', 'face', { at: 'duelist', dur: 1.6, lag: 1.3 }], ['Sit down, there', 'duelist', 'start', { lag: 2.0, k: 0.8 }],
  // woken up
  ["Please don't shout", 'mage', 'mouth', { lag: 0.2 }], ['I feel bad', 'duelist', 'sigh'],
  // sat down for a minute: the one who wasn't asleep is the last one up
  ["wasn't asleep", 'mage', 'shake'], ['say my name', 'archer', 'laugh', { lag: 0.2, k: 0.6 }],
  ['here for hours', 'archer duelist', 'start', { gap: 0.15 }], ['supposed to stay', 'archer', 'face', { at: 'left', dur: 3 }], ['Me. I was', 'hero', 'road1_low'], ['lean on you', 'archer', 'shrug', { lag: 0.2 }],
  // kept walking
  ["It's bedtime", 'mage', 'start', { lag: 0.2 }], ['so grumpy later', 'mage', 'yawn'],
]);

// they've met both of these people before, one at a time. Now the two of them are finishing each other's sentences
Alive.direct('road.twonight', [
  ['stopped halfway', 'mage', 'road1_high', { dur: 1.4 }], ['stopped halfway', 'healer', 'up', { lag: 0.4 }], ['the man with the sword', 'archer', 'face', { at: 'duelist', dur: 1.7, lag: 0.3 }], ['fires are going', 'archer', 'scan', { lag: 0.2 }],
  ['trying it together', 'archer', 'face', { at: 'duelist', dur: 1.4, lag: 0.3 }],
  ['stop the morning', 'mage', 'mouth', { lag: 0.4 }], ['<ans', 'archer', 'back', { lag: 0.5 }],
  // stopped them
  ['<one.', 'archer', 'back', { lag: 0.1 }],
  // walked on, and turned round to say something nice about it
  ['Sorry! It looked', 'mage', 'road1_wave', { lag: 0.4 }],
]);
