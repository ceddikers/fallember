'use strict';
// THE BOSSES YOU CAN CALL (docs/plan/86-arena.md 7.1): win a tournament for the first time and the new boss at the end of it becomes another ultimate for one of the five. It's played with that fighter's own way of pressing and it's about as strong as the one they've got, so you choose which one to bring (Skills, js/arts.js). Here are the moves and how you get them. What you see is in js/arena-call-*.js, played by js/arena-call-kit.js.
//
// A tournament's id: who gets it, the move, and what the last screen says about it (js/arena.js win). Nothing here for the ones that don't have one yet.
const ArenaCalls = {
  L: {
    stone: { who: 'hero', move: 'callMammoth', text: 'He taps the ground with his sword, and every time he does, one of its feet comes down.' },
    fire: { who: 'duelist', move: 'callLion', text: 'He holds the end of its braid. Short, short, long, and at the end he lets go of it.' },
    sky: { who: 'mage', move: 'callSpider', text: 'It hangs its hills round them and strings chains between them. She plays the chains.' },
    salt: { who: 'archer', move: 'callAmmonite', text: 'It lies down next to her like a second bow. Its lights go on while she draws, and when she lets go, it fires.' },
    glass: { who: 'healer', move: 'callPeacock', text: 'She rings five notes. Each note played back opens more of its eyes. Then they all fire.' },
    iron: { who: 'archer', move: 'callDragon', text: 'She draws, and the last dragon breathes in with her. When she lets go, it takes just as long to come out.' },
    light: { who: 'duelist', move: 'callLancet', text: 'Her window stands up behind them. Each time he thrusts, something comes out of it, and for the last one he goes through the middle himself.' },
  },
  has(id) { const c = this.L[id]; return !!(c && MOVES[c.move] && typeof Arena !== 'undefined' && typeof arT === 'function' && arT(id) && Arena.won(arT(id)) > 0); },
  give(T) { const c = this.L[T.id]; if (!c || !MOVES[c.move]) return null; if (typeof applyArts === 'function') applyArts(); return c; },
};

Object.assign(MOVES, {
  // The Old Mammoth. He leads and it follows: four times he drives his sword into the ground and a foot lands, and what runs through the floor from it hits everybody. Then he cuts upwards and it throws the ground they're standing on, and comes down on them with both front feet as he does. Each wave is as good as its tap.
  callMammoth: {
    name: 'The Old Mammoth', who: 'hero', ranged: true, cost: 6, delay: 1.4, power: 1.2, kind: 'ult', ult: true, noCut: true, all: true, el: 'earth', ultWord: 'TAP', ownClock: true, call: 'stone',
    hint: 'Call the Old Mammoth to hit all enemies 6 times. Press the key each time it steps.',
    note: 'Each tap powers its own hit. The last one is the strongest. Get every tap clean for one more hit.',
    qte: { groups: [[0, 1, 2, 3], [4], [5]] },
    lead: [[0.1, 'ready', 0.1], [0.36, 'sbLift', 0.2], [0.58, 'sbPlant', 0.06, 'in'], [0.72, 'sbPlantF', 0.12], [1.1, 'sbHold', 0.24], [3.2, 'sbCoil', 0.24], [3.46, 'sbTear', 0.1, 'in'], [3.62, 'sbTearF', 0.12, 'out']],
    blows: [
      { at: 4.3, input: 'press', beat: true, wt: 0, wind: -0.04, keys: [[-0.3, 'sbLift', 0.16], [0, 'sbPlant', 0.05, 'in'], [0.12, 'sbPlantF', 0.1]] },
      { at: 4.62, input: 'auto', from: 0, wt: 6, str: 0.62, quiet: true, body: true, keys: [] },
      { at: 5.05, input: 'press', beat: true, wt: 0, wind: -0.04, keys: [[-0.3, 'ag_furnace_6S', 0.14], [0, 'ag_furnace_7L', 0.05, 'in']] },
      { at: 5.37, input: 'auto', from: 2, wt: 6, str: 0.62, quiet: true, body: true, keys: [] },
      { at: 5.8, input: 'press', beat: true, wt: 0, wind: -0.04, keys: [[-0.3, 'ag_hearthguard_7S', 0.14], [0, 'ag_hearthguard_4S', 0.05, 'in'], [0.12, 'ag_hearthguard_4F', 0.1]] },
      { at: 6.12, input: 'auto', from: 4, wt: 7, str: 0.62, quiet: true, body: true, keys: [] },
      { at: 6.55, input: 'press', beat: true, wt: 0, wind: -0.04, keys: [[-0.3, 'ag_furnace_45S', 0.14], [0, 'ag_furnace_57L', 0.05, 'in']] },
      { at: 6.87, input: 'auto', from: 6, wt: 8, str: 0.62, quiet: true, body: true, keys: [] },
      { at: 8.9, input: 'press', wt: 10, str: 1.45, quiet: true, body: true, wind: -0.1, keys: [[-1.5, 'settle', 0.24], [-1.1, 'brandLow', 0.2], [-0.12, 'brandLow', 0.4], [0, 'brandRise', 0.05, 'in'], [0.12, 'brandHigh', 0.1, 'out']] },
      { at: 12.2, input: 'press', wt: 16, str: 3.9, quiet: true, body: true, wind: -0.1, burst: true, keys: [[-1.6, 'sbWatch', 0.3], [-0.5, 'ulLow', 0.1], [-0.34, 'ulUp', 0.13, 'out'], [-0.2, 'ulHang', 0.1], [-0.05, 'ulCoil', 0.13], [0, 'ulSlam', 0.05, 'in'], [0.2, 'ulSlamF', 0.1, 'out']] },
    ],
    tail: [[0.8, 'settle', 0.24], [1.5, 'cfWatch', 0.24], [2.2, 'cfWatch', 0.3], [2.5, 'home', 0.26]], end: 2.6,
  },
  // The Lion and the Man. He's got the end of its braid in his free hand, and how long he leaves it is what it does: short, short, long, twice over. He does with his sword what it does with its paws. For the last one he lets go of the braid altogether. The first six leave Marks on everybody and the last one spends them.
  callLion: {
    name: 'The Lion and the Man', who: 'duelist', ranged: true, cost: 6, delay: 1.6, power: 1.5, kind: 'ult', ult: true, noCut: true, all: true, el: 'fire', ultWord: 'KEY', ownClock: true, call: 'fire',
    hint: 'Call the lion to hit all enemies 7 times. Short, short, long.',
    note: 'Clean hits build Marks on every enemy. The last hit spends them all for +30% damage per Mark.',
    qte: { groups: [[0, 1, 2], [3, 4, 5], [6]] },
    lead: [[0.12, 'ready', 0.12], [0.44, 'maskB', 0.2], [0.84, 'mkSwing', 0.3], [1.0, 'clnWalk0', 0.12], [1.13, 'clnWalk1', 0.12], [1.26, 'clnWalk2', 0.12], [1.4, 'maskB', 0.1, 'in'], [2.0, 'maskB', 0.2], [2.9, 'mkSwing', 0.3], [3.7, 'mkHold', 0.2], [4.2, 'settle', 0.16]],
    blows: [
      { at: 4.7, input: 'press', wt: 6, str: 0.42, mark: 1, quiet: true, body: true, wind: -0.1, keys: [[-0.3, 'cutG', 0.14], [-0.1, 'cutG', 0.1], [0, 'cut', 0.045, 'in'], [0.1, 'cutF', 0.08, 'out']] },
      { at: 5.25, input: 'press', wt: 6, str: 0.42, mark: 1, quiet: true, body: true, wind: -0.1, keys: [[-0.24, 'upG', 0.14], [0, 'up', 0.045, 'in'], [0.1, 'upF', 0.08, 'out']] },
      { at: 6.45, input: 'press', wt: 9, str: 0.42, mark: 1, quiet: true, body: true, wind: -0.1, keys: [[-0.8, 'settle', 0.2], [-0.5, 'sjCr', 0.16], [-0.34, 'sjUp', 0.12, 'out'], [-0.18, 'sjAir', 0.12], [-0.06, 'sjDv', 0.1], [0, 'sjCut', 0.04, 'in'], [0.1, 'sjLand', 0.08]] },
      { at: 7.75, input: 'press', wt: 7, str: 0.42, mark: 1, quiet: true, body: true, wind: -0.1, keys: [[-0.6, 'settle', 0.2], [-0.24, 'spG', 0.16], [-0.08, 'spMid', 0.08, 'in'], [0, 'sp', 0.05, 'in'], [0.1, 'spF', 0.08, 'out']] },
      { at: 8.3, input: 'press', wt: 7, str: 0.42, mark: 1, quiet: true, body: true, wind: -0.1, keys: [[-0.2, 'riG', 0.14], [0, 'ri', 0.05, 'in'], [0.12, 'riF', 0.1, 'out'], [0.4, 'riLand', 0.14]] },
      { at: 10.1, input: 'press', wt: 10, str: 0.42, mark: 1, quiet: true, body: true, wind: -0.1, keys: [[-1.2, 'mkHold', 0.2], [-0.7, 'clnRide', 0.24], [-0.16, 'clnHand', 0.2], [0, 'clnPull', 0.05, 'in'], [0.14, 'clnPull', 0.1], [0.5, 'settle', 0.2]] },
      { at: 12.9, input: 'press', wt: 15, str: 1.4, reap: 0.3, quiet: true, body: true, burst: true, wind: -0.1, keys: [[-2.2, 'clnWalk0', 0.14], [-2.06, 'clnWalk1', 0.13], [-1.92, 'clnWalk2', 0.13], [-1.78, 'clnWalk3', 0.13], [-1.64, 'mkHold', 0.13], [-1.46, 'mkSwing', 0.1, 'out'], [-0.9, 'mkSwing', 0.3], [-0.62, 'ulBow', 0.22], [-0.24, 'ulBow', 0.2], [-0.1, 'cutG', 0.12, 'out'], [0, 'cut', 0.05, 'in'], [0.16, 'cutF', 0.12, 'out']] },
    ],
    tail: [[0.7, 'settle', 0.24], [1.3, 'idle', 0.26], [1.84, 'maskB', 0.16], [2.1, 'mkPull', 0.14], [2.36, 'home', 0.22]], end: 2.8,
  },
  // The Last Ammonite. It lies along the floor next to her like a second bow, and while she draws, the lights in its shell go on one by one, the last of them right on the notch. Three lights and it fires straight through everybody. Five, and it fires along the floor under them, and the floor comes up. Then all fourteen. What's left of the sea comes down on them after that one. Each draw is as good as its own hits.
  callAmmonite: {
    name: 'The Last Ammonite', who: 'archer', ranged: true, cost: 6, delay: 1.5, power: ULT_POWER.archer, kind: 'ult', ult: true, noCut: true, all: true, ultWord: 'DRAW', ownClock: true, call: 'salt',
    hint: 'Call the Last Ammonite to hit all enemies 5 times. Draw 3 times and let go at each bright notch.',
    note: 'Each draw powers its own hits. Make every draw Clean for one more hit.',
    prompt: () => '',
    lead: [[0.12, 'ready', 0.12], [0.42, 'bsStep', 0.16], [0.8, 'bsKneel', 0.1, 'in'], [1.1, 'bsListen', 0.2], [2.5, 'bsListen', 0.3], [2.9, 'bsRise', 0.24], [3.5, 'settle', 0.26], [4.0, 'braced', 0.06, 'in'], [4.3, 'settle', 0.2]],
    blows: [
      { at: 5.3, input: 'hold', wt: 8, str: 0.78, quiet: true, body: true, wind: -0.9, fly: 0.06, sfx: 'draw', notch: 0.56, keys: [[-0.86, 'draw', 0.2], [-0.45, 'full', 0.36], [-0.05, 'fullB', 0.38], [0, 'loose', 0.045, 'in'], [0.1, 'looseF', 0.08, 'out'], [0.7, 'settle', 0.22]] },
      { at: 7.7, input: 'hold', wt: 5, str: 0.26, quiet: true, body: true, wind: -1.2, fly: 0.06, sfx: 'draw', notch: 0.72, keys: [[-1.14, 'knDraw', 0.2], [-0.5, 'knFull', 0.5], [-0.05, 'knFullB', 0.42], [0, 'knLoose', 0.045, 'in'], [0.12, 'knLooseF', 0.08, 'out']] },
      { at: 8.12, input: 'auto', from: 1, wt: 11, str: 0.82, quiet: true, body: true, keys: [[0.7, 'settle', 0.24]] },
      { at: 12.6, input: 'hold', wt: 15, str: 1.75, mag: 0.7, quiet: true, body: true, wind: -2.7, fly: 0.06, sfx: 'draw', notch: 0.9, keys: [[-2.9, 'stoneDraw', 0.24], [-1.6, 'stoneFull', 1.2], [-0.05, 'stoneFull', 0.3], [0, 'stoneLoose', 0.04, 'in'], [0.12, 'stoneLooseF', 0.09, 'out']] },
      { at: 13.95, input: 'auto', from: 3, wt: 13, str: 0.58, quiet: true, body: true, burst: true, keys: [[-0.1, 'stoneLooseF', 0.2]] },
    ],
    tail: [[0.7, 'settle', 0.26], [1.5, 'idle', 0.24], [1.9, 'home', 0.24]], end: 2.3,
  },
  // What Caught the Hills. Five hills come down and hang in a ring round the enemies, and she plays its web like a harp. Her five keys come first, like for all her big spells, and with each one a leg of it draws a hot chain straight through the middle. She plucks them, one after the other, each from another side. Then the hills shut round everybody, and it comes down on that with the biggest one. Each pluck is as good as its key.
  callSpider: {
    name: 'What Caught the Hills', who: 'mage', ranged: true, cost: 6, delay: 1.4, power: ULT_POWER.mage, kind: 'ult', ult: true, noCut: true, all: true, keyed: 'spell', ultWord: 'KEY', ownClock: true, call: 'sky',
    hint: 'Call the spider to hit all enemies 7 times. Press 5 keys, and each one lays a chain.',
    note: 'Each key powers its own chain. The last two hits get stronger with every key pressed in time.',
    qte: { groups: [[0, 1, 2, 3, 4]], style: 'arc' },
    lead: [[0.1, 'ready', 0.1], [0.8, 'harpL', 0.2, 'in'], [1.6, 'harpL', 0.4], [2.5, 'harpA', 0.24]],
    blows: [
      ...[2.9, 3.4, 3.9, 4.4, 4.9].map((at, i) => ({ at, input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: i === 4 ? [[-0.16, 'harpC', 0.12], [0, 'harpCh', 0.06, 'in']] : i % 2 ? [[-0.16, 'harpB', 0.12], [0, 'harpBh', 0.06, 'in']] : [[-0.16, 'harpA', 0.12], [0, 'harpAh', 0.06, 'in']] })),
      ...[6.3, 6.95, 7.5, 7.95, 8.35].map((at, i) => ({ at, input: 'auto', from: i, wt: 4, mag: 0.35, el: 'fire', quiet: true, body: true, keys: i === 4 ? [[-0.36, 'harpC', 0.1], [-0.28, 'harpCh', 0.05, 'in']] : i % 2 ? [[-0.42, 'harpB', 0.12], [-0.28, 'harpBh', 0.05, 'in']] : [[-0.46, 'harpA', 0.14], [-0.28, 'harpAh', 0.05, 'in']] })),
      { at: 10.4, input: 'auto', wt: 11, mag: 0.75, el: 'earth', quiet: true, body: true, keys: [[-1.5, 'harpC', 0.24], [-0.8, 'harpW', 0.6], [-0.06, 'harpS', 0.06, 'in']] },
      { at: 12.6, input: 'auto', wt: 16, mag: 1.58, el: 'earth', quiet: true, body: true, burst: true, keys: [[-1.4, 'harpL', 0.3], [-0.5, 'harpU', 0.24, 'out'], [-0.02, 'harpD', 0.06, 'in'], [0.3, 'harpDF', 0.2]] },
    ],
    tail: [[0.9, 'settle', 0.26], [1.6, 'harpL', 0.3], [2.2, 'home', 0.26]], end: 2.7,
  },
  // The Black Peacock. Her bell gives the rhythm, the bird's eyes blink it, and you ring it back: each of the five answers opens one ring of its eyes, from the inside out. Then the rings go off one after the other in the rhythm she rang (each as good as its note), and last the big eye in the middle, three times and once more. It spends her Resonance.
  callPeacock: {
    name: 'The Black Peacock', who: 'healer', ranged: true, cost: 6, delay: 1.4, power: 2.1, kind: 'ult', ult: true, noCut: true, all: true, ultWord: 'SHOT', ownClock: true, call: 'glass',
    hint: 'Call the Black Peacock to hit all enemies 9 times. Spend all Resonance.',
    note: 'Listen to 5 notes, then play them back. Each note powers one of its volleys.',
    prompt: () => '',          // (what to do stands with the notes, in the black bar)
    song: { start: 2.45, rest: 0.6, callKeys: () => [], pats: [[0, 0.5, 0.75, 1.0, 1.5], [0, 0.25, 0.75, 1.0, 1.5], [0, 0.5, 1.0, 1.25, 1.5]], notes: [[74, 69, 74, 77, 81], [69, 74, 77, 74, 81], [74, 77, 81, 77, 86]] },
    // from the last answer on: the bell comes down, the volleys in her rhythm, and the big eye
    at: { v: 0.8, big: [4.15, 4.45, 4.75], last: 5.25 },
    prep(F, a) {
      const W = this.at, r = a.answer0, p = a.call.map(c => c.t - a.call[0].t), A = r + p[p.length - 1]; a.blows.forEach((b, i) => { if (i >= 5) b.L = A + (i < 10 ? W.v + p[i - 5] : i < 13 ? W.big[i - 10] : W.last); });
    },
    lead: [[0.12, 'ready', 0.12], [0.5, 'tollUp62', 0.26], [0.58, 'toll', 0.05, 'in'], [0.8, 'tollF', 0.16, 'out'], [1.5, 'swA', 0.4], [2.2, 'swB', 0.6], [3.1, 'swA', 0.7], [3.9, 'swB', 0.7]],
    blows: [
      ...[4.55, 5.05, 5.3, 5.55, 6.05].map(at => ({ at, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] })),
      ...[0, 0.5, 0.75, 1, 1.5].map((p, i) => ({ at: 6.85 + p, input: 'auto', from: i, wt: 3, mag: 0.26, quiet: true, body: true, keys: i ? [[0, i % 2 ? 'dkO62' : 'dkC62', 0.1]] : [[-0.62, 'vsRise', 0.14], [-0.5, 'dkUC62', 0.12, 'out'], [-0.24, 'dkO62', 0.1, 'in'], [-0.14, 'cmFollow', 0.08, 'out'], [0, 'dkO62', 0.1]] })),
      ...[10.2, 10.5, 10.8].map((at, i) => ({ at, input: 'auto', wt: 5, mag: 0.15, quiet: true, body: true, keys: i ? [] : [[-1.3, 'sanRaise', 0.4], [-0.5, 'sanRaiseHi62', 0.4], [-0.1, 'dkO62', 0.1, 'in']] })),
      { at: 11.3, input: 'auto', wt: 12, mag: 1.35, quiet: true, body: true, spendChime: true, keys: [[-0.12, 'sanRaise', 0.12], [0, 'cmFollow', 0.07, 'in'], [0.5, 'dkC62', 0.3]] },
    ],
    tail: [[1.0, 'settle', 0.2], [1.6, 'tollUp', 0.14], [1.7, 'toll', 0.05, 'in'], [2.0, 'tollF', 0.2], [2.45, 'idle', 0.3]], end: 2.56,
  },
  // The Last Dragon. It comes up out of the floor behind them and puts its head down next to her. While she draws, it breathes in, and when she lets go it takes just as long to come out again: a short one straight at them, a longer one low along the floor that throws them up, and then it stands all the way up and breathes in the light. Each draw is as good as the breath that comes after it.
  callDragon: {
    name: 'The Last Dragon', who: 'archer', ranged: true, cost: 6, delay: 1.5, power: ULT_POWER.archer, kind: 'ult', ult: true, noCut: true, all: true, ultWord: 'DRAW', ownClock: true, call: 'iron',
    hint: 'Call the last dragon to hit all enemies 4 times. Draw 3 times and let go at each bright notch.',
    note: 'Each draw powers its own hits. Make every draw Clean for one more hit.',
    prompt: () => '',
    lead: [[0.12, 'ready', 0.12], [0.42, 'bsStep', 0.16], [0.8, 'bsKneel', 0.1, 'in'], [1.1, 'bsListen', 0.2], [2.1, 'bsListen', 0.3], [2.6, 'bsRise', 0.24], [3.3, 'settle', 0.26], [4.2, 'settle', 0.2]],
    blows: [
      { at: 5.3, input: 'hold', beat: true, wt: 0, wind: -0.9, sfx: 'draw', notch: 0.56, keys: [[-0.86, 'draw', 0.2], [-0.45, 'full', 0.36], [-0.05, 'fullB', 0.38], [0, 'loose', 0.045, 'in'], [0.1, 'looseF', 0.08, 'out']] },
      { at: 6.2, input: 'auto', from: 0, wt: 9, str: 1.02, quiet: true, body: true, keys: [[0.7, 'settle', 0.22]] },
      { at: 8.6, input: 'hold', beat: true, wt: 0, wind: -1.2, sfx: 'draw', notch: 0.72, keys: [[-1.14, 'knDraw', 0.2], [-0.5, 'knFull', 0.5], [-0.05, 'knFullB', 0.42], [0, 'knLoose', 0.045, 'in'], [0.12, 'knLooseF', 0.08, 'out']] },
      { at: 9.8, input: 'auto', from: 2, wt: 12, str: 1.36, quiet: true, body: true, keys: [[0.8, 'settle', 0.24]] },
      { at: 13.6, input: 'hold', beat: true, wt: 0, wind: -2.4, sfx: 'draw', notch: 0.88, keys: [[-2.6, 'stoneDraw', 0.24], [-1.4, 'stoneFull', 1.1], [-0.05, 'stoneFull', 0.3], [0, 'stoneLoose', 0.04, 'in'], [0.12, 'stoneLooseF', 0.09, 'out']] },
      { at: 16.0, input: 'auto', from: 4, wt: 16, str: 2.22, mag: 0.9, quiet: true, body: true, burst: true, keys: [[-0.1, 'stoneLooseF', 0.2]] },
      { at: 17.05, input: 'auto', from: 4, wt: 10, str: 0.74, quiet: true, body: true, keys: [] },
    ],
    tail: [[0.7, 'settle', 0.26], [1.4, 'idle', 0.24], [1.8, 'home', 0.24]], end: 2.2,
  },
  // The Glass Angel. Her window comes up out of the floor behind them. A light goes from pane to pane till it's in the middle, something comes out, and he thrusts as it gets there: an eagle, the lion, the bull, another eagle, the serpent. Then every pane of it lights up, one after the other, the light picks them all up in front of it, and with the last one he goes straight through them into the middle. She comes out behind him, and all of it breaks. The first five leave Marks on everybody and the last one spends them.
  callLancet: {
    name: 'The Glass Angel', who: 'duelist', ranged: true, cost: 6, delay: 1.6, power: ULT_POWER.duelist, kind: 'ult', ult: true, noCut: true, all: true, ultWord: 'KEY', ownClock: true, call: 'light',
    hint: 'Call the glass angel to hit all enemies 7 times.',
    note: 'Clean hits build Marks on every enemy. The last thrust spends them all for +30% damage per Mark.',
    qte: { groups: [[0, 1], [2, 3], [4], [5]] },
    lead: [[0.12, 'ready', 0.12], [0.5, 'settle', 0.2], [0.86, 'lcOp', 0.26], [1.7, 'lcOp', 0.3], [2.4, 'settle', 0.24], [3.0, 'settle', 0.2]],
    blows: [
      { at: 4.6, input: 'press', wt: 6, str: 0.42, mark: 1, quiet: true, body: true, wind: -0.1, keys: [[-0.34, 'spG', 0.18], [-0.08, 'spMid', 0.08, 'in'], [0, 'sp', 0.05, 'in'], [0.1, 'spF', 0.08, 'out'], [0.46, 'settle', 0.18]] },
      { at: 5.6, input: 'press', wt: 9, str: 0.42, mark: 1, quiet: true, body: true, wind: -0.1, keys: [[-0.32, 'cutG', 0.16], [-0.1, 'cutG', 0.1], [0, 'cut', 0.045, 'in'], [0.1, 'cutF', 0.08, 'out'], [0.5, 'settle', 0.18]] },
      { at: 7.0, input: 'press', wt: 10, str: 0.42, mark: 1, quiet: true, body: true, wind: -0.1, keys: [[-0.3, 'riG', 0.18], [0, 'ri', 0.05, 'in'], [0.12, 'riF', 0.1, 'out'], [0.4, 'riLand', 0.14]] },
      { at: 8.0, input: 'press', wt: 7, str: 0.42, mark: 1, quiet: true, body: true, wind: -0.1, keys: [[-0.26, 'upG', 0.16], [0, 'up', 0.045, 'in'], [0.1, 'upF', 0.08, 'out'], [0.5, 'settle', 0.18]] },
      { at: 9.8, input: 'press', wt: 11, str: 0.42, mark: 1, quiet: true, body: true, wind: -0.1, keys: [[-0.9, 'mkHold', 0.22], [-0.3, 'clnHand', 0.2], [0, 'clnPull', 0.05, 'in'], [0.16, 'clnPull', 0.1], [0.6, 'settle', 0.22]] },
      { at: 13.6, input: 'press', wt: 16, str: 1, reap: 0.3, quiet: true, body: true, burst: true, wind: -0.1, keys: [[-2.7, 'psG', 0.4], [-0.4, 'psG', 0.4], [-0.16, 'psG', 0.1], [-0.05, 'ps', 0.09, 'in'], [0, 'ps', 0.05], [0.3, 'psF', 0.1], [0.5, 'sjLand', 0.1, 'in']] },
      { at: 14.0, input: 'auto', from: 5, wt: 10, str: 0.76, quiet: true, body: true, keys: [] },
    ],
    tail: [[0.5, 'sjLand', 0.2], [1.0, 'settle', 0.26], [1.6, 'lcOp', 0.26], [1.95, 'lcOp', 0.2], [2.3, 'home', 0.26]], end: 2.4,
  },
});

// ---------------------------------------------------------------- how you get them: nobody knows one before that tournament's been won. There's nothing extra to save
for (const T in ArenaCalls.L) { const c = ArenaCalls.L[T]; if (!MOVES[c.move] || !ARTS[c.who] || ARTS[c.who].ults.includes(c.move)) continue; ARTS[c.who].ults.push(c.move); LEARN[c.who][c.move] = { call: T, says: 'Win the ' + (typeof arT === 'function' && arT(T) ? arT(T).name : T) + ' tournament' }; }
if (typeof Levels !== 'undefined') { const k0 = Levels.knows; Levels.knows = function (kind, id) { const R = (LEARN[kind] || {})[id]; return R && R.call ? ArenaCalls.has(R.call) : k0.apply(this, arguments); }; }
// its notes are eyes: shut till they ring, open when they do
if (typeof PRESS_ART !== 'undefined' && typeof SONG_LOOK !== 'undefined') {
  Object.assign(PRESS_COL, { b: '#8bdaff', B: '#2f97ff', D: '#0a2c86', z: '#33506e', Z: '#1c2c40' });
  PRESS_ART.pckEye = '...zzzzz.../.zzZBBBZzz./zZBbbkbbBZz/ZBbwbkbwbBZ/zZBbbkbbBZz/.zzZBBBZzz./...zzzzz...'; PRESS_ART.pckLid = '.........../...zzzzz.../.zzsssssZz./zsSSSSSSSsz/.zZsssssZz./...zzzzz.../...........';
  SONG_LOOK.callPeacock = ['pckEye', 'glow', 'pckLid'];
}
