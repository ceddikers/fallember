'use strict';
// THREE POTS, a beta to try the rules (2026-12-21): the Dealer's card game. Drawn with the interface kit (docs/ui-kit.md,
// tools/proto/kit.js) on the 640 x 360 sheet. Not wired into the game; tools/threepots.html runs it.
// Names and cards are stand-ins, and nobody speaks yet (DIALOGUE.md applies when they do).
//
// The rules: three pots. On your turn play one card into a pot (three of yours fit in each), move a Leaf, fold a pot, or stand.
// Every card that enters a pot adds a chip to it. A fold gives them the pot now and your cards there come back to your hand.
// When both have stood, the higher total takes each pot. Most chips wins. You hold 7 cards of your 12 and draw no more.
// To measure the opponents: TP.sim(400, 'dealer') in the console plays the same brain in your seat.
const TP = (() => {
  // ---------------------------------------------------------------- the cards
  const SUIT = {
    blade: { name: 'Blade', text: 'Cuts their strongest card in that pot by 2.', col: '#c8401c', dark: '#6a1c10', ink: '#f4e6cc',
      px: ['......##', '.....###', '....###.', '#..###..', '.####...', '.###....', '#.##....', '##..#...'] },
    cup: { name: 'Cup', text: 'Your other cards in that pot get +1.', col: '#ffc062', dark: '#8a5a10', ink: '#120d0e',
      px: ['########', '########', '.######.', '..####..', '...##...', '...##...', '..####..', '.######.'] },
    leaf: { name: 'Leaf', text: 'Once down, it can move to another pot as your turn, one time.', col: '#3c9060', dark: '#16402a', ink: '#f4e6cc',
      px: ['....####', '..######', '.######.', '.#####..', '#####...', '####....', '.#......', '#.......'] },
    stone: { name: 'Stone', text: "Can't be cut.", col: '#8a7c78', dark: '#45383a', ink: '#f4e6cc',
      px: ['..####..', '.######.', '########', '########', '########', '########', '.######.', '..####..'] },
  };
  const DEFS = {};
  const def = (id, suit, val, name, o = {}) => (DEFS[id] = Object.assign({ id, suit, val, name }, o));
  def('b1', 'blade', 1, 'Duskwing'); def('b2', 'blade', 2, 'Road Cutter'); def('b3', 'blade', 3, 'Ash Walker'); def('b4', 'blade', 4, 'Storm Dancer');
  def('c1', 'cup', 1, 'Bell Ringer'); def('c2', 'cup', 2, 'Bell Warden'); def('c3', 'cup', 3, 'White Stag'); def('c4', 'cup', 4, 'Hearth Keeper');
  def('l2', 'leaf', 2, 'Glowmaw'); def('l3', 'leaf', 3, 'Tusker'); def('l4', 'leaf', 4, 'Wyvern'); def('l5', 'leaf', 5, 'Outrider');
  def('s3', 'stone', 3, 'Shell Beast'); def('s4', 'stone', 4, 'Road Ogre'); def('s5', 'stone', 5, 'Golem'); def('s6', 'stone', 6, 'Frozen Bearer');
  // the cards you win. Each keeps its suit's rule and adds one thing (FX below). A special costs its number plus 1.
  // from: whose card it is, by the name the game gives them. (The rule of each was written from the name and the plan's drafts, not from
  // every fight's own file: the builder should read the foe's file and say where a rule misses what the fight is about.)
  const SP = (id, suit, val, name, from) => def(id, suit, val, name, { sig: true, who: from });
  SP('xDealer', 'cup', 3, 'The Old Hand', 'The Dealer'); SP('xMason', 'stone', 4, 'Keystone', 'Shell Beast'); SP('xGrinder', 'blade', 2, 'Whet Edge', 'The Ember Smith');
  SP('xBearer', 'stone', 5, 'Frozen Bearer', 'The Frozen Bearer'); SP('xSun', 'blade', 4, 'Black Sun', 'The Black Sun'); SP('xHands', 'stone', 4, "Giant's Hands", "The Giant's Hands"); SP('xHunter', 'leaf', 4, 'Hunter', 'The Hunter'); SP('xStranger', 'stone', 5, 'Stranger', 'The Stranger');
  SP('xInk', 'blade', 3, 'Ink Master', 'The Ink Master'); SP('xSable', 'blade', 4, 'Sable', 'Sable'); SP('xSix', 'blade', 2, 'Six-Shot', 'Six-Shot'); SP('xShroud', 'blade', 4, 'Shrouded Man', 'The Shrouded Man');
  SP('xCollector', 'stone', 4, 'Collector', 'The Collector'); SP('xSaint', 'cup', 2, 'Saint', 'The Saint'); SP('xNobody', 'leaf', 4, 'Nobody', 'Nobody'); SP('xAsOne', 'cup', 2, 'Two As One', 'The Two As One');
  SP('xAshMother', 'cup', 4, 'Ash Mother', 'The Ash Mother'); SP('xPainter', 'blade', 2, 'Ash Painter', 'The Ash Painter'); SP('xDancer', 'leaf', 3, 'Storm Dancer', 'The Storm Dancer'); SP('xDiver', 'stone', 3, 'Diver', 'The Diver');
  SP('xEel', 'leaf', 4, 'Cloud Eel', 'The Cloud Eel'); SP('xGlutton', 'cup', 4, 'Glutton', 'The Glutton'); SP('xHoard', 'stone', 4, 'Hoard Keeper', 'The Hoard Keeper'); SP('xLancer', 'blade', 4, 'Scaled Lancer', 'The Scaled Lancer');
  SP('xFell', 'leaf', 3, 'One Who Fell', 'The One Who Fell'); SP('xPilgrim', 'cup', 2, 'Ash Pilgrim', 'The Ash Pilgrim'); SP('xRoped', 'stone', 3, 'Roped Man', 'The Roped Man'); SP('xSkiff', 'leaf', 3, 'Skiff Man', 'The Skiff Man');
  SP('xSleeper', 'stone', 3, 'Sleeper', 'The Sleeper'); SP('xSurveyor', 'leaf', 3, 'Surveyor', 'The Surveyor'); SP('xSweeper', 'blade', 3, 'Sweeper', 'The Sweeper'); SP('xDrake', 'leaf', 5, 'Drake', 'The Drake');
  SP('xTamer', 'cup', 2, 'Brood Tamer', 'The Brood Tamer'); SP('xKnight', 'blade', 4, 'Thunder Knight', 'The Thunder Knight'); SP('xTwo', 'stone', 3, 'Two Who Stayed', 'The Two Who Stayed');
  // whose picture is on each card (js/view.js artOf, drawn by the monster's own file); the card takes the monster's name
  const KIND = { b1: 'duskwing', b2: 'jackal', b3: 'ashwalker', b4: 'stalker', c1: 'moth', c2: 'gleaner', c3: 'stag', c4: 'miller', l2: 'kite', l3: 'tusker', l4: 'fogfang', l5: 'whelp',
    s3: 'beetle', s4: 'ogre', s5: 'golem', s6: 'rockjaw', xDealer: 'dealer', xGrinder: 'smith' };          // (Keystone is the Shell Beast's now: no sprite of it on this page, so its face is a crop of its painting)
  for (const id in KIND) { const K = typeof KITS !== 'undefined' && KITS[KIND[id]]; if (K && K.name && !DEFS[id].sig) DEFS[id].name = K.name.replace(/^The /, ''); }
  // (a form a card grows into: never in a deck, it only ever appears on the table. It borrows the small sprite of the card it came from)
  def('l5x', 'leaf', 6, 'Ember Drake', { from: 'l5' }); KIND.l5x = KIND.l5;
  const NICK = { b3: 'Ash Walker' };          // (names too long for one line of a card)
  const START = ['b1', 'b2', 'b3', 'b4', 'c1', 'c2', 'c3', 'c4', 'l2', 'l3', 'l4', 'l5', 's3', 's4', 's5', 's6'];
  const START_DECK = ['b2', 'b3', 'b4', 'c1', 'c2', 'c3', 'l2', 'l3', 'l4', 's3', 's5', 's6'];
  const DECK_N = 12, DECK_PTS = 40, HAND_N = 7, SLOTS = 3, ANTE = 2;

  // ---------------------------------------------------------------- who you play
  // open: plays with their hand face up. fold: added to how good a fold looks to them. noise: how loosely they play
  // (2026-12-21, the user: "give npcs that duel their own unique decks too". These are the town's own people (js/town.js, js/keepers.js), each
  // with a deck built round the cards of the fights that suit them. Each stakes one card; the cup pays the rest. `trait` is a note for the
  // player on the list, not something anyone says: a line any of them speaks is dialogue and is written under DIALOGUE.md.)
  const FOES = [
    { id: 'dealer', name: 'THE DEALER', trait: 'Plays with his hand face up. A fair game to learn on.', open: true, fold: 0, noise: 1.6, prize: 'xDealer',
      deck: ['b2', 'b3', 'c2', 'c3', 'xDealer', 'l2', 'l3', 'l4', 's3', 's4', 's5', 's4'] },
    { id: 'gate', name: 'THE GATEKEEPER', trait: 'Stone after stone, and nothing moves past him. Never folds.', open: false, fold: -99, noise: 0.8, prize: 'xRoped', need: 'dealer',
      deck: ['s3', 's4', 's4', 's5', 's4', 's6', 'xMason', 'xRoped', 'c1', 'c2', 'c3', 'l3'] },
    { id: 'smith', name: 'THE SMITH', trait: 'All edges. Cuts wide, folds early and comes back.', open: false, fold: 0.8, noise: 0.6, prize: 'xGrinder', need: 'dealer',
      deck: ['b2', 'b3', 'b3', 'b4', 'b4', 'xGrinder', 'xSweeper', 'l3', 'l4', 'l3', 'c2', 's4'] },
    { id: 'scholar', name: 'THE SCHOLAR', trait: 'Small cards that lift each other. Counts every pot twice.', open: false, fold: 0.2, noise: 0.5, prize: 'xPilgrim', need: 'gate',
      deck: ['c1', 'c2', 'c3', 'c4', 'xPilgrim', 'xCollector', 'xSaint', 's3', 's5', 'l2', 'l4', 'b1'] },
    { id: 'spar', name: 'THE SPARRING MASTER', trait: 'Leaves that never stay where they land. Watch where they go, not where they are.', open: false, fold: 0.3, noise: 0.5, prize: 'xFell', need: 'smith',
      deck: ['l2', 'l3', 'l4', 'l5', 'xHunter', 'xEel', 'xFell', 'xSkiff', 'b2', 'b4', 'c2', 's4'] },
    { id: 'charm', name: 'THE CHARM-MAKER', trait: 'Odd cards with odd rules. Read each one as it lands.', open: false, fold: 0.2, noise: 0.5, prize: 'xTamer', need: 'scholar',
      deck: ['xNobody', 'xAsOne', 'xTamer', 'xSleeper', 'xSurveyor', 'xDiver', 'c1', 'c3', 'l2', 'l5', 's3', 'b1'] },
    { id: 'judge', name: 'THE MAGISTRATE', trait: 'The cards of the great fights, played tight. The hardest seat in town.', open: false, fold: 0.1, noise: 0.7, prize: 'xSun', need: 'charm',
      deck: ['xBearer', 'xSun', 'xStranger', 'xHands', 'xInk', 'xSix', 'xShroud', 'c3', 'c4', 'l4', 's5', 'b4'] },
  ];
  const ME_AI = { fold: 0, noise: 0.6 };          // (only for TP.sim)

  // ---------------------------------------------------------------- what is kept
  const KEY = 'threepots-beta-2', fresh = () => ({ coll: START.slice(), deck: START_DECK.slice(), won: {}, lost: {}, cup: null, cups: 0 });
  let SAVE = (() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } })() || fresh();
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };

  // ---------------------------------------------------------------- the rules
  // (2026-12-21, the user after 55,000 simulated duels: "construct a list of fixes/balances/fun improvements/qol/and make a plan then execute said
  // plan". What those duels showed, and what each switch below is for, is in docs/plan/68-three-pots.md, "Added 2026-12-21: what the duels showed".)
  // Every rule added then sits behind a switch, so TP.sim can play the game with and without it.
  const RULES = { knacks: true, firstExtra: 1, standFirst: 1 };
  // A knack: the one small thing a plain card does beyond its suit. Small cards get the strong ones; the biggest of a suit gets a drawback.
  // (2026-12-21, the user: "these should be keywords if we plan to have multiple cards use them", and "really take a minute and study the rules
  // of the game before you make these keywords to make sure that they make sense and fit what we have already established and add to the game
  // rather than make it more confusing". What that study settled:
  //   1. Things happen at three moments this game already has: when a card is played into a pot, when a Leaf moves, when a pot is counted.
  //      Every line below says which. Nothing happens "each turn".
  //   2. Only a Leaf can move, so a keyword that fires on a move (Hatch) belongs to Leaves alone.
  //   3. Nothing may break a suit's rule. Reach (a Blade that cut Stone) did, against "Stone can't be cut", and is gone: the Blade 4 is plain.
  //   4. A Blade cuts their STRONGEST card, so the Beetle shielding your weakest protected a card no Blade aims at. It shields the strongest now.
  //   5. A keyword is a word on the card only if more than one card carries it, or will (Hatch: any young Leaf monster). Anything one card
  //      alone does is written out on that card in full.)
  // (2026-12-21, the user: "make every optional boss/boss/elite have a unique card that makes the game more interesting". With thirty-odd more
  // cards, most of what one plain card did alone is now on a second card too, so by the user's own rule it is a keyword. What only one card does
  // is still written on that card. The five rules above all hold for every line here.)
  const KEYWORD = {
    hatch: { name: 'Hatch', text: 'When it moves to another pot, it grows into its next form.' },
    pack: { name: 'Pack', text: 'When played, +1 for each other card of its own suit you have in that pot.' },
    miser: { name: 'Miser', text: 'Adds no chip to the pot.' },
    swoop: { name: 'Swoop', text: 'Cuts by 3, not 2, if it is their only card in the pot.' },
    beacon: { name: 'Beacon', text: 'Your next card played into its pot gets +2.' },
    glean: { name: 'Glean', text: 'If you win its pot, take 1 chip more.' },
    gust: { name: 'Gust', text: 'Can move twice, and gets +1 each time it moves.' },
    charge: { name: 'Charge', text: 'When it moves, cuts their strongest card in the new pot by 2.' },
    carry: { name: 'Carry', text: 'When it moves, 1 chip goes with it to the new pot.' },
    guard: { name: 'Guard', text: "Blades can't cut your strongest other card in its pot." },
    block: { name: 'Block', text: "Their Leaves can't move into or out of its pot." },
  };
  // kw: its keywords. k: what the rules code calls what it alone does. text: that, written on the card.
  const FX = {
    b1: { kw: ['swoop'] }, b2: { kw: ['pack'] }, b3: { k: 'burn', text: 'When played, 2 chips burn out of the pot.' },
    c1: { kw: ['beacon'] }, c2: { kw: ['glean'] }, c3: { k: 'mend', text: 'When played, your cut cards in the pot get their numbers back.' }, c4: { k: 'weight', text: 'A tie in its pot goes to you.' },
    l2: { kw: ['gust'] }, l3: { kw: ['charge'] }, l4: { kw: ['carry'] }, l5: { kw: ['hatch'], into: 'l5x' },
    s3: { kw: ['guard'] }, s4: { kw: ['block'] }, s5: { k: 'spar', text: '+1 each time they cut a card of yours in its pot.' }, s6: { kw: ['miser'] },
    // the Dealer and the two the beta began with
    xDealer: { k: 'chips', text: 'When played, the pot gets 2 more chips.' }, xMason: { kw: ['pack'] }, xGrinder: { k: 'heat', text: 'Cuts by 1 more for each other Blade you have on the table.' },
    // area bosses
    xBearer: { k: 'pin', text: "When played, freezes their strongest card in the pot: it can't move or go up." }, xSun: { k: 'eclipse', text: 'Cuts every card in the pot by 1, yours too. Stones are spared.' },
    xHands: { k: 'cover', text: "Their Blades can't cut your other cards in its pot." }, xHunter: { kw: ['charge'] },
    xStranger: { k: 'keep', text: 'If you lose its pot at the count, you still take 2 of its chips.' },
    // the ones off the road
    xInk: { k: 'seal', text: 'No cut when played. At the count, cuts each card of theirs in the pot by 1.' }, xSable: { kw: ['swoop'] }, xSix: { k: 'six', text: 'Cuts by 1, six times: each time, their strongest card then.' },
    xShroud: { k: 'shut', text: 'No cut when played. Each time they play into its pot, cuts their strongest by 1.' },
    xCollector: { k: 'suits', text: 'When played, +1 for each other suit among your cards in the pot.' }, xSaint: { k: 'saint', text: 'Lifts your other cards in every pot, not only its own.' },
    xNobody: { kw: ['miser'], k: 'mine', text: 'When a Blade would cut it, that Blade is cut instead.' }, xAsOne: { k: 'both', text: 'Also cuts like a Blade: their strongest card in the pot, by 2.' },
    // elites
    xAshMother: { k: 'decoy', text: "Blades can't cut it while you have another card in its pot." }, xPainter: { k: 'line', text: 'Its cut also cuts their strongest card in each other pot by 1.' },
    xDancer: { k: 'wind', text: 'When played, each Leaf of yours that has moved can move once more.' }, xDiver: { k: 'plunge', text: 'When played into a pot they are winning, +2.' },
    xEel: { kw: ['gust'] }, xGlutton: { kw: ['glean'] }, xHoard: { kw: ['guard'] }, xLancer: { k: 'skewer', text: 'Also cuts their next strongest card by 1.' },
    xFell: { k: 'echo', text: 'When played, matches the number of their strongest card in the pot, if higher.' }, xPilgrim: { kw: ['beacon'] }, xRoped: { kw: ['block'] }, xSkiff: { kw: ['carry'] },
    xSleeper: { k: 'wake', text: '+3 the first time they play a card into its pot.' }, xSurveyor: { k: 'measure', text: 'When played, +1 for each empty place on their side of the pot.' },
    xSweeper: { k: 'sweep', text: 'Cuts every card of theirs in the pot by 1, in place of the one cut by 2.' }, xDrake: { k: 'breath', text: 'When it moves, cuts every card of theirs in the new pot by 1.' },
    xTamer: { k: 'tame', text: 'Your Leaves in the pot get +2 from it, not +1.' }, xKnight: { k: 'giant', text: 'Cuts by 3, not 2, if their strongest card is a 5 or more.' },
    xTwo: { k: 'twin', text: 'When played with exactly one other card of yours in the pot, both get +1.' },
  };
  // (2026-12-21, the user: "i think we dont need keywords except the suits". So no card shows a keyword's name any more: a rule two cards share
  // is written out in full on both, like any other. kw is kept only as the name the rules code checks.)
  for (const id in FX) { const F = FX[id]; if (F.kw) F.text = F.kw.map(k => KEYWORD[k].text).join(' ') + (F.text ? ' ' + F.text : ''); }
  const fxOf = id => ((RULES.knacks || DEFS[id].sig) && FX[id]) || null, knackOf = fxOf, KNACK = FX;
  const has = (c, k) => { const F = fxOf(c.id); return !!F && (F.k === k || !!(F.kw && F.kw.includes(k))); };
  const textOf = D => { const F = fxOf(D.id); return F ? F.text : SUIT[D.suit].text; };
  const costOf = id => DEFS[id].val + (DEFS[id].sig ? 1 : 0);
  const baseOf = id => (RULES.knacks && id === 'l5' ? 3 : DEFS[id].val);          // (the number a card enters at; only the Whelp's is not its cost)
  let UID = 1;
  const inst = id => ({ id, v: baseOf(id), uid: UID++ });
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const total = (P, pl) => P.sides[pl].reduce((s, c) => s + c.v, 0);
  const clone = S => JSON.parse(JSON.stringify(S));
  // (whoever plays first holds one card more: with even hands the first player won 34 games in 100, with the extra card 53)
  function newGame(deck0, deck1, first) {
    const n = pl => HAND_N + (pl === first ? RULES.firstExtra : 0);
    return { pots: [0, 1, 2].map(() => ({ chips: ANTE, open: true, winner: null, folded: null, sides: [[], []], beacon: [0, 0] })),
      hands: [shuffle(deck0).slice(0, n(0)).map(inst), shuffle(deck1).slice(0, n(1)).map(inst)], won: [0, 0], stood: [false, false], turn: first, first, firstStand: null, over: false, hits: [], last: 0 };
  }
  const isLeaf = c => DEFS[c.id].suit === 'leaf', isStone = c => DEFS[c.id].suit === 'stone';
  const movesLeft = c => (!isLeaf(c) || c.pin ? 0 : (has(c, 'gust') ? 2 : 1) - (c.moved || 0));
  const blocked = (S, pl, p) => S.pots[p].sides[1 - pl].some(x => has(x, 'block'));          // (a Block card of theirs holds this pot's Leaves where they are)
  // every move a player may make now. { t: 'play', i, p } · { t: 'move', p, i, to } · { t: 'fold', p } · { t: 'stand' }
  function legal(S, pl) {
    const L = [], room = p => S.pots[p].open && S.pots[p].sides[pl].length < SLOTS;
    S.hands[pl].forEach((c, i) => { for (let p = 0; p < 3; p++) if (room(p)) L.push({ t: 'play', i, p }); });
    S.pots.forEach((P, p) => { if (!P.open) return;
      P.sides[pl].forEach((c, i) => { if (movesLeft(c) > 0 && !blocked(S, pl, p)) for (let to = 0; to < 3; to++) if (to !== p && room(to) && !blocked(S, pl, to)) L.push({ t: 'move', p, i, to }); });
      if (P.sides[pl].length) L.push({ t: 'fold', p }); });
    L.push({ t: 'stand' });
    return L;
  }
  const POTNAME = ['left', 'middle', 'right'];
  // which of one side's cards in a pot a Blade may cut: not Stone, not already at 0, and not the strongest, if a Guard card is with it
  function cuttable(P, owner) {
    const side = P.sides[owner]; let safe = null;
    if (side.some(x => has(x, 'cover'))) return side.filter(x => has(x, 'cover') && !isStone(x) && x.v > 0);
    const g = side.find(x => has(x, 'guard')); if (g) { const rest = side.filter(x => !isStone(x) && x !== g); if (rest.length) safe = rest.reduce((a, b) => (b.v > a.v ? b : a)); }
    return side.filter(x => !isStone(x) && x.v > 0 && x !== safe && !(has(x, 'decoy') && side.length > 1));
  }
  function cutCard(S, P, owner, x, n) {
    if (has(x, 'mine') && S.cutter && S.cutter !== x && !isStone(S.cutter)) { const c = S.cutter; S.cutter = null; cutCard(S, P, 1 - owner, c, n); S.cutter = c; return; }
    n = Math.min(n, x.v); if (n <= 0) return; x.v -= n; x.cut = (x.cut || 0) + n; S.hits.push(x.uid);
    for (const g of P.sides[owner]) if (g !== x && has(g, 'spar')) lift(g, 1);
  }
  const lift = (x, n) => { if (!x.pin) x.v += n; };          // (a pinned card's number can't go up)
  const strongest = L => L.reduce((a, b) => (b.v > a.v ? b : a)), weakest = L => L.reduce((a, b) => (b.v < a.v ? b : a));
  const wipe = c => { c.id = DEFS[c.id].from || c.id; c.v = baseOf(c.id); c.moved = 0; c.cut = 0; c.pin = false; c.woke = false; };          // (back in a hand, a card is as it was dealt)
  // what a card does as it is played into a pot. Order: a Beacon waiting for it, its suit's work, its keywords, what it alone does
  function enter(S, pl, P, c) {
    const D = DEFS[c.id], o = 1 - pl, foe = P.sides[o], mine = P.sides[pl].filter(x => x !== c); let hit = null;
    for (const x of foe) if (has(x, 'wake') && !x.woke) { x.woke = true; lift(x, 3); }
    if (P.beacon[pl]) { c.v += 2; P.beacon[pl] = 0; }
    S.cutter = c;
    if ((D.suit === 'blade' || has(c, 'both')) && !has(c, 'seal') && !has(c, 'shut')) {
      const can = cuttable(P, o);
      if (has(c, 'eclipse')) { for (const x of can) cutCard(S, P, o, x, 1); for (const x of cuttable(P, pl)) if (x !== c) cutCard(S, P, pl, x, 1); }
      else if (has(c, 'sweep')) for (const x of can) cutCard(S, P, o, x, 1);
      else if (has(c, 'six')) { for (let k = 0; k < 6; k++) { const now = cuttable(P, o); if (!now.length) break; cutCard(S, P, o, strongest(now), 1); } }
      else if (can.length) { hit = strongest(can); const heat = has(c, 'heat') ? S.pots.reduce((n, Q) => n + (Q.open ? Q.sides[pl].filter(x => x !== c && DEFS[x.id].suit === 'blade').length : 0), 0) : 0;
        cutCard(S, P, o, hit, ((has(c, 'swoop') && foe.length === 1) || (has(c, 'giant') && hit.v >= 5) ? 3 : 2) + heat);
        if (has(c, 'line')) for (const Q of S.pots) if (Q !== P && Q.open) { const cq = cuttable(Q, o); if (cq.length) cutCard(S, Q, o, strongest(cq), 1); }
        if (has(c, 'skewer')) { const rest = cuttable(P, o).filter(x => x !== hit); if (rest.length) cutCard(S, P, o, strongest(rest), 1); } }
    }
    if (D.suit === 'cup') {
      if (has(c, 'mend')) for (const x of mine) if (x.cut) { lift(x, x.cut); x.cut = 0; }
      if (has(c, 'saint')) { for (const Q of S.pots) if (Q.open) for (const x of Q.sides[pl]) if (x !== c) lift(x, 1); }
      else for (const x of mine) lift(x, has(c, 'tame') && isLeaf(x) ? 2 : 1);
      if (has(c, 'chips')) P.chips += 2;
      if (has(c, 'beacon')) P.beacon[pl] = 1;
    }
    if (has(c, 'pack')) c.v += mine.filter(x => DEFS[x.id].suit === D.suit).length;
    if (has(c, 'pin') && foe.length) (hit || strongest(foe)).pin = true;
    if (has(c, 'suits')) c.v += new Set(mine.map(x => DEFS[x.id].suit).filter(s => s !== D.suit)).size;
    if (has(c, 'plunge') && total(P, o) > total(P, pl) - c.v) c.v += 2;
    if (has(c, 'measure')) c.v += SLOTS - foe.length;
    if (has(c, 'twin') && mine.length === 1) { c.v += 1; lift(mine[0], 1); }
    if (has(c, 'echo') && foe.length) c.v = Math.max(c.v, strongest(foe).v);
    if (has(c, 'wind')) for (const Q of S.pots) for (const x of Q.sides[pl]) if (x !== c && x.moved) x.moved--;
    for (const x of foe) if (has(x, 'shut')) { const can = cuttable(P, pl); if (can.length) { S.cutter = x; cutCard(S, P, pl, strongest(can), 1); } }
    S.cutter = null;
  }
  const gleans = (P, pl) => (P.sides[pl].some(x => has(x, 'glean')) ? 1 : 0);
  // make a move; returns what happened, in words
  function apply(S, pl, a) {
    const o = 1 - pl; S.hits = [];
    if (a.t === 'play') { const c = S.hands[pl].splice(a.i, 1)[0], P = S.pots[a.p]; P.sides[pl].push(c);
      if (!has(c, 'miser')) P.chips++; if (has(c, 'burn')) P.chips = Math.max(0, P.chips - 2);
      enter(S, pl, P, c); S.last = c.uid; return `${DEFS[c.id].name} (${SUIT[DEFS[c.id].suit].name} ${DEFS[c.id].val}) into the ${POTNAME[a.p]} pot.`; }
    if (a.t === 'move') { const Q = S.pots[a.p], c = Q.sides[pl].splice(a.i, 1)[0], P = S.pots[a.to], was = DEFS[c.id].name; P.sides[pl].push(c); c.moved = (c.moved || 0) + 1; S.last = c.uid;
      if (!has(c, 'miser')) P.chips++;
      if (has(c, 'carry') && Q.chips > 0) { Q.chips--; P.chips++; }
      if (has(c, 'gust')) lift(c, 1);
      S.cutter = c; if (has(c, 'charge')) { const can = cuttable(P, o); if (can.length) cutCard(S, P, o, strongest(can), 2); }
      if (has(c, 'breath')) for (const x of cuttable(P, o)) cutCard(S, P, o, x, 1);
      if (has(c, 'hatch')) { const into = FX[c.id].into; c.v += DEFS[into].val - baseOf(c.id); c.id = into; }          // (the same card, grown: what was done to it stays done)
      return `${was} moves from the ${POTNAME[a.p]} pot to the ${POTNAME[a.to]}${DEFS[c.id].from ? ', and is now ' + DEFS[c.id].name : ''}.`; }
    if (a.t === 'fold') { const P = S.pots[a.p], n = P.sides[pl].length, take = P.chips + gleans(P, o); for (const c of P.sides[pl]) { wipe(c); S.hands[pl].push(c); } P.sides[pl] = []; S.won[o] += take; P.open = false; P.winner = o; P.folded = pl; P.took = take; return `Folds the ${POTNAME[a.p]} pot. ${n} card${n > 1 ? 's' : ''} back in hand, ${take} chips across.`; }
    S.stood[pl] = true; if (S.firstStand == null) { S.firstStand = pl; S.won[pl] += RULES.standFirst; if (RULES.standFirst) return `Stands first, and takes ${RULES.standFirst} chip for it.`; } return 'Stands.';
  }
  // who a pot would go to if it were counted now: 0, 1, or -1 for a split. A Millstone Man takes a tie, unless both sides have one
  function leader(P) {
    const a = total(P, 0), b = total(P, 1); if (a !== b) return a > b ? 0 : 1;
    const w0 = P.sides[0].some(x => has(x, 'weight')), w1 = P.sides[1].some(x => has(x, 'weight')); return w0 === w1 ? -1 : w0 ? 0 : 1;
  }
  // when both have stood (or every pot is shut): what waits for the count happens, then the higher total takes each pot; a tie splits it
  function settle(S) {
    const before = S.won.slice();
    for (const P of S.pots) if (P.open) for (const pl of [0, 1]) for (const c of P.sides[pl]) {
      if (has(c, 'seal')) { S.cutter = c; for (const x of cuttable(P, 1 - pl)) cutCard(S, P, 1 - pl, x, 1); S.cutter = null; } }
    for (const P of S.pots) if (P.open) { const w = leader(P); P.open = false; P.winner = w;
      if (w < 0) { const h = Math.floor(P.chips / 2); S.won[0] += h; S.won[1] += h; P.took = h; } else { const kept = P.sides[1 - w].some(x => has(x, 'keep')) ? Math.min(2, P.chips) : 0; P.took = P.chips - kept + gleans(P, w); S.won[w] += P.took; S.won[1 - w] += kept; } }
    S.over = true;
  }
  // whose turn is next. Returns notes for the log (a player with nothing left to do stands)
  function advance(S) {
    const notes = [];
    for (;;) {
      if (S.pots.every(P => !P.open)) S.stood = [true, true];
      if (S.stood[0] && S.stood[1]) { settle(S); return notes; }
      const nx = S.stood[1 - S.turn] ? S.turn : 1 - S.turn; S.turn = nx;
      // (folding alone is no reason to wait: with no card to play and no Leaf to move, the side stands by itself)
      if (legal(S, nx).some(m => m.t === 'play' || m.t === 'move')) return notes;
      S.stood[nx] = true; notes.push([nx, 'No cards and no moves left. Stands.']);
    }
  }

  // ---------------------------------------------------------------- how they think
  // One move ahead. A pot is worth its chips times how safe the lead looks; a card in hand is worth a play later.
  const cardWorth = c => 0.6 + 0.12 * c.v;
  function judge(S, pl) {
    const o = 1 - pl; let s = S.won[pl] - S.won[o];
    for (const P of S.pots) if (P.open) { if (!P.sides[0].length && !P.sides[1].length) continue;
      let d = total(P, pl) - total(P, o); if (!d) { const w = leader(P); d = w < 0 ? 0 : w === pl ? 0.6 : -0.6; }
      if (!S.stood[pl] && !S.stood[o]) { d += 0.6 * (P.beacon[pl] - P.beacon[o]); for (const side of [pl, o]) for (const c of P.sides[side]) if (has(c, 'hatch') && !c.moved) d += side === pl ? 0.7 : -0.7; }
      s += (P.chips + (d > 0 ? gleans(P, pl) : d < 0 ? gleans(P, o) : 0)) * (S.stood[o] ? Math.sign(d) : Math.tanh(d / 3)); }
    if (!S.stood[pl] && !S.stood[o]) s += S.hands[pl].reduce((t, c) => t + cardWorth(c), 0);
    if (!S.stood[o]) s -= S.hands[o].reduce((t, c) => t + cardWorth(c), 0) * (S.stood[pl] ? 1.5 : 1);
    return s;
  }
  function choose(S, pl, who) {
    let best = null, bs = -1e9;
    for (const a of legal(S, pl)) {
      const T = clone(S); apply(T, pl, a);
      let e = judge(T, pl) + (Math.random() - 0.5) * who.noise;
      if (a.t === 'fold') e += who.fold - 0.3;
      if (a.t === 'move') e -= 0.25;          // (a move has to earn its turn)
      if (e > bs) { bs = e; best = a; }
    }
    return best;
  }
  function sim(n = 200, foe = 'dealer', deck = START_DECK) {
    const F = FOES.find(f => f.id === foe), r = { win: 0, lose: 0, draw: 0, folds: [0, 0], turns: 0, chips: [0, 0] };
    for (let k = 0; k < n; k++) { const S = newGame(deck, F.deck, k % 2); let guard = 0;
      while (!S.over && guard++ < 200) { const pl = S.turn, a = choose(S, pl, pl ? F : ME_AI); if (a.t === 'fold') r.folds[pl]++; apply(S, pl, a); advance(S); r.turns++; }
      if (!S.over) throw new Error('a game did not end');
      r[S.won[0] > S.won[1] ? 'win' : S.won[0] < S.won[1] ? 'lose' : 'draw']++; r.chips[0] += S.won[0]; r.chips[1] += S.won[1]; }
    r.turns = +(r.turns / n).toFixed(1); r.chips = r.chips.map(c => +(c / n).toFixed(1)); return r;
  }

  // ================================================================ the screens
  const FELT = ['#0a2418', '#123622', '#16402a', '#22643f', '#3c9060'], CW = 44, CH = 56;
  const [TC, TG] = mk(W, H);          // (the table's own layer: drawn flat, then tilted)
  const TILT = -0.025, PIV = 247, sy = x => Math.round((x - PIV) * TILT);
  const overT = (x, y, w, h) => mouseIn(x, y + sy(x + w / 2), w, h);          // (the mouse over something on the tilted table)
  let TIP = null;          // (what the mouse is on, in words, for the foot bar)
  let HOVER = null, HOVT = 0, HOVID = null;          // (the card the mouse is on, shown large: bigCard)
  const num = (g, s, x, y, n, col, o = {}) => txt(g, String(s), x, y, n, col, Object.assign({ outline: INK }, o));
  function icon(g, suit, x, y, n, col) { g.fillStyle = col; SUIT[suit].px.forEach((r, j) => { for (let i = 0; i < 8; i++) if (r[i] === '#') g.fillRect(x + i * n, y + j * n, n, n); }); }
  const cardTip = c => { const D = DEFS[c.id]; HOVER = c; const K = knackOf(c.id); return `${(NICK[c.id] || D.name).toUpperCase()}  ·  ${SUIT[D.suit].name} ${c.v == null ? baseOf(c.id) : c.v}${D.sig ? '  ·  from ' + D.who : ''}${c.pin ? '  ·  PINNED' : ''}`; };
  // a monster's head and shoulders, cut to fit a card (the Destination screen's own cut, js/destfoes.js; the Dealer is not a foe there yet)
  // Painting by the dot, for pictures made once and kept: colours go from one to the next through a fixed weave of dots, never a smooth blend.
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (cols, v, x, y) => { const f = Math.max(0, Math.min(0.999, v)) * (cols.length - 1), i = Math.floor(f); return cols[f - i > (BAYER[(x & 3) + (y & 3) * 4] + 0.5) / 16 ? i + 1 : i]; };
  function paint(w, h, fn) { const [c, g] = mk(w, h), im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = fn(x, y); if (q) { const o = (y * w + x) * 4; im.data[o] = q[0]; im.data[o + 1] = q[1]; im.data[o + 2] = q[2]; im.data[o + 3] = 255; } } g.putImageData(im, 0, 0); return [c, g]; }
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  // A card's monster: its own sprite (js/view.js artOf) at its own size, half or a third, whole where it fits. PW x PH is the picture's window.
  const busts = {}, PW = CW - 6, PH = CH - 6;
  function bust(id) {
    if (id in busts) return busts[id];
    let out = null;
    try {
      const kind = KIND[id], A = ART[typeof artOf === 'function' && KITS[kind] ? artOf(kind) : kind], st = {}; A.draw(Object.assign({}, A.poses[A.rest]), st, {});
      const w = st.w, h = st.h, d = st.c.getContext('2d').getImageData(0, 0, w, h).data, on = (x, y) => d[(y * w + x) * 4 + 3] > 40;
      let l = w, r = -1, top = h, bot = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { if (x < l) l = x; if (x > r) r = x; if (y < top) top = y; if (y > bot) bot = y; }
      const bw = r - l + 1, bh = bot - top + 1, k = bw <= PW + 6 ? 1 : bw <= PW * 2 + 12 ? 0.5 : 1 / 3, dw = Math.round(bw * k), dh = Math.round(bh * k), tall = dh > PH - 8;
      const [c, g] = mk(PW, PH); g.imageSmoothingEnabled = k < 1;
      // on the ground with a shadow under it; one too tall stands behind the bottom edge, head near the top
      if (!tall) { g.fillStyle = 'rgba(11,8,9,0.5)'; const sw = Math.min(PW - 4, Math.round(dw * 0.8)); g.fillRect(Math.round((PW - sw) / 2), PH - 8, sw, 3); g.fillRect(Math.round((PW - sw) / 2) + 2, PH - 9, sw - 4, 5); }
      g.drawImage(st.c, l, top, bw, bh, Math.round((PW - dw) / 2), tall ? 7 : PH - 6 - dh, dw, dh); out = c;
    } catch (e) { out = null; }
    return (busts[id] = out);
  }
  // A card's face, made once: a cream frame (gold on a special), its suit's sky going dark to the ground, the monster, a dark tab for the number,
  // its suit's mark in the other corner, and its suit's colour along the foot. Corners are cut.
  const faces = {};
  function face(id) {
    if (faces[id]) return faces[id];
    const D = DEFS[id], S = SUIT[D.suit], [c, g] = mk(CW, CH), col = rgb(S.col), dark = rgb(S.dark), ink = rgb(INK);
    g.fillStyle = INK; g.fillRect(1, 0, CW - 2, CH); g.fillRect(0, 1, CW, CH - 2);
    const fr = D.sig ? ['#fff2cc', '#ffc062', '#c8801c'] : ['#fffaf0', '#eadfc8', '#a89a84'];
    g.fillStyle = fr[1]; g.fillRect(1, 1, CW - 2, CH - 2); g.fillStyle = fr[0]; g.fillRect(1, 1, CW - 2, 1); g.fillRect(1, 1, 1, CH - 2); g.fillStyle = fr[2]; g.fillRect(2, CH - 2, CW - 3, 1); g.fillRect(CW - 2, 2, 1, CH - 3);
    g.fillStyle = INK; g.fillRect(2, 2, CW - 4, CH - 4);
    const sky = [mix(col, [255, 242, 204], 0.45), col, mix(col, dark, 0.6), dark, mix(dark, ink, 0.55)];
    const [bg] = paint(PW, PH, (x, y) => { const gy = PH - 9; if (y >= gy) return ramp([mix(dark, ink, 0.35), mix(dark, ink, 0.7)], (y - gy) / 9, x, y); const dx = (x - PW / 2) / PW, glow = Math.max(0, 0.22 - dx * dx * 1.4 - Math.abs(y - 16) / 90); return ramp(sky, y / gy * 0.86 - glow, x, y); });
    g.drawImage(bg, 3, 3); g.fillStyle = S.col; g.globalAlpha = 0.5; g.fillRect(3, 3 + PH - 9, PW, 1); g.globalAlpha = 1;
    const B = KIND[id] ? bust(id) : null; if (B) g.drawImage(B, 3, 3); else if (typeof CARDART !== 'undefined' && CARDART[id]) { const A = bigArt(id), sw = Math.round(AH * PW / PH); g.drawImage(A, (AW - sw) >> 1, 0, sw, AH, 3, 3, PW, PH); } else icon(g, D.suit, CW / 2 - 8, 22, 2, S.dark);
    // the number's tab, top left
    g.fillStyle = INK; g.fillRect(2, 2, 15, 17); g.fillStyle = '#231a1b'; g.fillRect(2, 2, 14, 14); g.fillStyle = '#3a2a2a'; g.fillRect(2, 2, 14, 1); g.fillStyle = S.col; g.fillRect(2, 16, 14, 2); g.fillStyle = S.dark; g.fillRect(2, 17, 14, 1);
    // its suit, top right
    g.fillStyle = INK; g.fillRect(CW - 15, 2, 13, 13); g.fillStyle = S.col; g.fillRect(CW - 14, 2, 12, 12); g.fillStyle = S.dark; g.fillRect(CW - 14, 13, 12, 1); icon(g, D.suit, CW - 12, 4, 1, S.ink);
    // its suit along the foot
    g.fillStyle = INK; g.fillRect(2, CH - 7, CW - 4, 1); g.fillStyle = S.col; g.fillRect(3, CH - 6, PW, 3); g.fillStyle = S.dark; g.fillRect(3, CH - 4, PW, 1);
    for (let i = 0; i < 3; i++) { g.fillStyle = S.ink; g.fillRect(CW / 2 - 5 + i * 4, CH - 6, 2, 2); }
    return (faces[id] = c);
  }
  let backPic = null;
  function cardBack() {
    if (backPic) return backPic;
    const [c, g] = mk(CW, CH); g.fillStyle = INK; g.fillRect(1, 0, CW - 2, CH); g.fillRect(0, 1, CW, CH - 2);
    g.fillStyle = '#5aa47a'; g.fillRect(1, 1, CW - 2, CH - 2); g.fillStyle = INK; g.fillRect(2, 2, CW - 4, CH - 4);
    const A = rgb('#174a30'), Bc = rgb('#2a7048'), [bg] = paint(CW - 6, CH - 6, (x, y) => (((x + y) >> 2) + ((x - y + 64) >> 2)) % 2 ? A : Bc); g.drawImage(bg, 3, 3);
    g.fillStyle = INK; g.fillRect(CW / 2 - 6, CH / 2 - 6, 12, 12); g.fillStyle = '#5aa47a'; g.fillRect(CW / 2 - 5, CH / 2 - 5, 10, 10); g.fillStyle = '#174a30'; g.fillRect(CW / 2 - 3, CH / 2 - 3, 6, 6); g.fillStyle = '#ffc062'; g.fillRect(CW / 2 - 1, CH / 2 - 1, 2, 2);
    return (backPic = c);
  }
  // a card, 44 x 56. o: back, sel, dim, lit
  function card(g, c, x, y, o = {}) {
    x = Math.round(x); y = Math.round(y);
    g.fillStyle = 'rgba(5,4,10,0.7)'; g.fillRect(x + 3, y + 4, CW - 2, CH - 1); g.fillRect(x + 2, y + 5, CW, CH - 3);
    if (o.back) { g.drawImage(cardBack(), x, y); return; }
    const D = DEFS[c.id], v = c.v == null ? baseOf(c.id) : c.v;
    if (o.sel) { g.fillStyle = HOT[0]; g.fillRect(x, y - 1, CW, CH + 2); g.fillRect(x - 1, y, CW + 2, CH); g.fillStyle = HOT[2]; g.fillRect(x, y + CH + 1, CW, 1); }
    g.drawImage(face(c.id), x, y);
    num(g, v, x + 5, y + 4, 1, c.v == null ? CREAM : v > baseOf(c.id) ? '#9af0b4' : v < baseOf(c.id) ? '#ff8a7a' : CREAM);
    if (D.sig && !o.dim) { const q = (Proto.t * 46 + (c.uid || 0) * 17) % 170 - 30; g.fillStyle = 'rgba(255,242,204,0.38)'; for (let j = 0; j < CH - 4; j++) { const px = Math.round(q - j / 2); if (px >= 0 && px < CW - 6) g.fillRect(x + 2 + px, y + 2 + j, 3, 1); } }
    if (D.sig) { const S = SUIT[D.suit], mx = x + (CW >> 1), R = ['#.......#', '.#.....#.', '.#######.', '..#o#o#..', '...###...'];
      for (const pass of [0, 1]) R.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch === '.') continue; const px = mx - 4 + i, py = y - 4 + j; if (!pass) { g.fillStyle = INK; g.fillRect(px - 1, py - 1, 3, 3); } else { g.fillStyle = ch === 'o' ? (o.dim ? '#8a5a1c' : '#fff2cc') : j < 2 ? '#fff2cc' : S.col; g.fillRect(px, py, 1, 1); } } }); }
    if (c.pin) { g.fillStyle = INK; g.fillRect(x + CW - 13, y + CH - 19, 11, 11); g.fillStyle = '#fff2cc'; g.fillRect(x + CW - 9, y + CH - 17, 3, 3); g.fillRect(x + CW - 8, y + CH - 14, 1, 4); g.fillStyle = '#c8401c'; g.fillRect(x + CW - 8, y + CH - 16, 1, 1); }          // (pinned: a pin through it)
    if (o.lit) { g.fillStyle = HOT[1]; g.fillRect(x + 2, y + CH - 3, CW - 4, 2); g.fillStyle = HOT[0]; g.fillRect(x + 2, y + CH - 3, CW - 4, 1); }
    if (o.dim) { g.fillStyle = 'rgba(11,8,9,0.6)'; g.fillRect(x + 1, y, CW - 2, CH); g.fillRect(x, y + 1, 1, CH - 2); g.fillRect(x + CW - 1, y + 1, 1, CH - 2); }
  }
  // ---------------------------------------------------------------- the card, large
  // What you see when you point at a card: 136 x 192, laid out like a card you could hold. A name bar with its number and suit, a painted
  // picture, a line saying what it is, and its rule written out. The picture is made once per card: a place in its suit's colours (a red dusk
  // over broken ridges, a gold dawn, a wood with light coming through, a quarry), the monster at twice its size where it fits, lit from behind.
  const BW = 136, BH = 192, AW = 124, AH = 94;
  const PLACE = { blade: { ridge: 'jag', sun: 0.74, sunY: 50, r: 13, rays: 0.05 }, cup: { ridge: 'soft', sun: 0.5, sunY: 44, r: 20, rays: 0.16 }, leaf: { ridge: 'trees', sun: 0.3, sunY: 26, r: 9, rays: 0.12 }, stone: { ridge: 'block', sun: 0.62, sunY: 30, r: 8, rays: 0.04 } };
  // On the large card each monster is caught in the middle of one of its own moves (a pose from its own file), not standing.
  const ACT = { b1: 'rake1', b2: 'plDive', b3: 'wmCut1', b4: 'lgStrike', c1: 'bf1', c2: 'pkThrow', c3: 'hdRear', c4: 'lvJab', l2: 'gDive', l3: 'rearHigh', l4: 'leapBite', l5: 'ewBr1',
    s3: 'buHigh', s4: 'ndHigh', s5: 'raised', s6: 'burst', xDealer: 'aFlat', xMason: 'spTop', xGrinder: 'rhUp' };
  const arts = {}, TP_POSE = {};          // (TP_POSE: a pose to try from the console, TP.pose(id, name))
  function bigArt(id) {
    if (arts[id]) return arts[id];
    if (typeof CARDART !== 'undefined' && CARDART[id] && !TP_POSE[id]) { try { return (arts[id] = CARDART[id]()); } catch (e) { console.warn('card art', id, e); } }          // (a picture drawn for the card: tools/cardart.js)
    if (!KIND[id]) { const [c0, g0] = mk(AW, AH); g0.fillStyle = SUIT[DEFS[id].suit].dark; g0.fillRect(0, 0, AW, AH); icon(g0, DEFS[id].suit, AW / 2 - 20, AH / 2 - 20, 5, SUIT[DEFS[id].suit].col); return (arts[id] = c0); }
    const D = DEFS[id], S = SUIT[D.suit], Q = PLACE[D.suit], col = rgb(S.col), dark = rgb(S.dark), ink = rgb(INK), cream = [255, 242, 204];
    let seed = 0; for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) % 997;
    const hy = 66, sx = Math.round(AW * (Q.sun + (hash2(seed, 1, 3) - 0.5) * 0.16)), suny = Q.sunY;
    const sky = [mix(dark, ink, 0.7), mix(dark, ink, 0.3), dark, mix(col, dark, 0.5), col, mix(col, cream, 0.45), mix(col, cream, 0.8)];
    const far = mix(mix(col, dark, 0.7), cream, 0.08), near = mix(dark, ink, 0.55), trunk = mix(dark, ink, 0.75);
    const wob = (x, k, amp) => Math.sin(x * 0.07 * k + seed) * amp + Math.sin(x * 0.19 * k + seed * 2.3) * amp * 0.5;
    const top1 = x => Q.ridge === 'jag' ? hy - 16 - wob(x, 1, 6) - Math.abs(((x + seed) % 22) - 11) * 1.1 : Q.ridge === 'block' ? hy - 14 - Math.floor(hash2((x + seed) >> 3, 2, 5) * 4) * 5 : hy - 10 - wob(x, 0.6, 5);
    const top2 = x => Q.ridge === 'jag' ? hy - 5 - wob(x + 40, 1.4, 4) - Math.abs(((x + seed * 3) % 14) - 7) * 0.8 : Q.ridge === 'block' ? hy - 4 - Math.floor(hash2((x + seed) >> 2, 6, 5) * 3) * 3 : hy - 3 - wob(x + 30, 1.1, 3);
    const [bg, g] = paint(AW, AH, (x, y) => {
      let q;
      if (y >= hy) {          // the ground: lit at the far edge, dark at your feet
        const u = (y - hy) / (AH - hy); q = ramp([mix(col, dark, 0.55), mix(dark, ink, 0.25), mix(dark, ink, 0.6), mix(dark, ink, 0.85)], u * 0.95 + (hash2(x >> 1, y, 4) - 0.5) * 0.18 + Math.abs(x - sx) / AW * 0.25, x, y);
      } else {
        const dx = x - sx, dy = y - suny, dist = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx);
        if (dist < Q.r) q = dist < Q.r - 2 ? cream : mix(col, cream, 0.8);
        else {
          const ray = Math.sin(ang * 9 + seed) > 0.35 ? Q.rays * Math.max(0, 1 - dist / 90) * 2 : 0;
          q = ramp(sky, 0.1 + 0.8 * (y / hy) + Math.max(0, 0.42 - dist / 70) + ray, x, y);
        }
        if (Q.ridge === 'trees') {          // a wood: trunks near and far, leaves across the top
          const fx = (x + seed) % 23, nx = (x + seed * 5) % 41;
          if (y < 9 + wob(x, 2, 4) + hash2(x >> 1, 3, 8) * 4) q = ramp([trunk, mix(dark, ink, 0.3)], hash2(x >> 1, y >> 1, 2), x, y);
          else if (fx < 3 && y > 6) q = ramp([far, mix(far, dark, 0.5)], fx / 3, x, y);
          if (nx < 6) q = nx === 0 && dx > 0 === false ? mix(trunk, col, 0.35) : trunk;
        } else {
          if (y > top1(x)) q = ramp([far, mix(far, col, 0.25)], (y - top1(x)) / 14, x, y);
          if (y > top2(x)) q = near;
          if (Q.ridge === 'block' && y < 5 + Math.floor(hash2((x + seed) >> 2, 9, 5) * 4) * 3) q = near;          // (a quarry's overhang)
        }
      }
      // dark toward the corners
      const vx = (x - AW / 2) / (AW / 2), vy = (y - AH / 2) / (AH / 2), vig = vx * vx * 0.55 + vy * vy * 0.45;
      return vig > 0.62 + (BAYER[(x & 3) + (y & 3) * 4] / 16) * 0.5 ? mix(q, ink, 0.55) : q;
    });
    g.fillStyle = S.col; g.globalAlpha = 0.55; g.fillRect(0, hy, AW, 1); g.globalAlpha = 1;
    // the monster: twice its size where that fits, lit from behind in its suit's light, a shadow under it
    try {
      const kind = KIND[id], A = ART[typeof artOf === 'function' && KITS[kind] ? artOf(kind) : kind], st = {}; A.draw(Object.assign({}, A.poses[(TP_POSE[id] || ACT[id]) in A.poses ? TP_POSE[id] || ACT[id] : A.rest]), st, {});
      const w = st.w, h = st.h, d = st.c.getContext('2d').getImageData(0, 0, w, h).data, on = (x, y) => d[(y * w + x) * 4 + 3] > 40;
      let l = w, r = -1, top = h, bot = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { if (x < l) l = x; if (x > r) r = x; if (y < top) top = y; if (y > bot) bot = y; }
      const bw = r - l + 1, bh = bot - top + 1, k = bw * 2 <= AW + 4 && bh * 2 <= AH - 8 ? 2 : bw <= AW - 2 && bh <= AH - 6 ? 1 : Math.max(0.5, Math.min((AW - 2) / bw, (AH - 6) / bh)), dw = Math.round(bw * k), dh = Math.round(bh * k), tall = dh > AH - 8;
      const [sp, sg] = mk(dw, dh); sg.imageSmoothingEnabled = k < 1; sg.drawImage(st.c, l, top, bw, bh, 0, 0, dw, dh);
      const [rim, rg] = mk(dw, dh); rg.drawImage(sp, 0, 0); rg.globalCompositeOperation = 'source-in'; rg.fillStyle = `rgb(${mix(col, cream, 0.6).join(',')})`; rg.fillRect(0, 0, dw, dh);
      const [shd, hg] = mk(dw, dh); hg.drawImage(sp, 0, 0); hg.globalCompositeOperation = 'source-in'; hg.fillStyle = INK; hg.fillRect(0, 0, dw, dh);
      const px = Math.round((AW - dw) / 2), py = tall ? 5 : AH - 9 - dh;
      if (!tall) { g.fillStyle = 'rgba(11,8,9,0.6)'; const sw = Math.min(AW - 8, Math.round(dw * 0.9)); g.fillRect(Math.round((AW - sw) / 2), AH - 12, sw, 4); g.fillRect(Math.round((AW - sw) / 2) + 4, AH - 13, sw - 8, 6); }
      for (const [ox, oy] of [[2, 2], [1, 2]]) g.drawImage(shd, px + ox, py + oy);
      const side = sx > AW / 2 ? 1 : -1; for (const [ox, oy] of [[side, 0], [side, -1], [0, -1]]) g.drawImage(rim, px + ox, py + oy);
      g.drawImage(sp, px, py);
    } catch (e) { icon(g, D.suit, AW / 2 - 16, 30, 4, S.dark); }
    // what grows or lies in front of it
    for (let x = 0; x < AW; x += 2) { const hgt = Math.floor(hash2(x, seed, 6) * (D.suit === 'leaf' ? 9 : 5)) - 1; if (hgt > 0) { g.fillStyle = `rgb(${mix(dark, ink, 0.8).join(',')})`; g.fillRect(x, AH - hgt, D.suit === 'stone' ? 3 : 1, hgt); } }
    return (arts[id] = bg);
  }
  let bigT = 0;
  // ---- the edge of a special card. Four tries, for the user to pick from (asked 2026-12-21: "a special border on them, kinda like hearthstone
  // legendary cards? maybe animated/ shiny"). FRAME picks one; 0 is the plain gold edge. ring() is the edge itself, over() is what stands off it.
  let FRAME = -1;          // (-1, the user's pick on 2026-12-21, "i like the dragon and thornwood the most": the Dealer's own card wears the dragon, every other special the briars)
  const FRAMES = ['PLAIN GOLD', 'RUNNING GOLD', 'LIVE EMBER', 'CROWNED', 'FOIL', 'THE GOLD WYRM', 'FORGED IN EMBER', 'HIGH STAKES', 'THE DRAGON', 'ROYAL', 'FORGE', 'THORNWOOD', 'TAROT', 'THE BRIAR DRAGON', 'THE QUIET DRAGON'];
  function ringPix(x, y, fn) {          // (every dot of the four-wide edge: its place, how deep it is, and how far round, 0..1 from the top-left going right)
    const per = 2 * (BW + BH);
    for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) {
      const d = Math.min(i, j, BW - 1 - i, BH - 1 - j); if (d > 3) { i = BW - 5; continue; }
      const cx = Math.min(i, BW - 1 - i), cy = Math.min(j, BH - 1 - j); if (cx + cy < 2) continue;
      const s = j === d && i >= d && i < BW - d ? i : i === BW - 1 - d ? BW + j : j === BH - 1 - d ? BW + BH + (BW - i) : BW + BH + BW + (BH - j);
      fn(x + i, y + j, d, s / per, i, j);
    }
  }
  const lerpC = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${Math.round(A[0] + (B[0] - A[0]) * k)},${Math.round(A[1] + (B[1] - A[1]) * k)},${Math.round(A[2] + (B[2] - A[2]) * k)})`; };
  function sigRing(g, x, y, t, st) {
    const GOLD = ['#fff2cc', '#ffc062', '#c8801c', '#8a5a1c'];
    if (st === 1) ringPix(x, y, (px, py, d, s) => {          // two lights chasing each other round a heavy gold edge
      const a = ((s - t * 0.22) % 1 + 1) % 1, b = ((s - t * 0.22 + 0.5) % 1 + 1) % 1, k = Math.max(0, 1 - Math.min(a, 1 - a) / 0.07, 1 - Math.min(b, 1 - b) / 0.07);
      g.fillStyle = k > 0.75 ? '#ffffff' : k > 0.4 ? '#fff2cc' : k > 0.1 ? GOLD[Math.max(0, d - 1)] : GOLD[d === 0 ? 1 : d === 3 ? 3 : 2 - ((px + py) % 2 && d === 1 ? 1 : 0)]; g.fillRect(px, py, 1, 1);
    });
    else if (st === 2) ringPix(x, y, (px, py, d, s, i, j) => {          // an edge that is still burning: coals, hotter low down, breathing
      const v = Math.sin(s * 90 + t * 2.4) * 0.25 + Math.sin(s * 37 - t * 1.7) * 0.25 + hash2(px, py, Math.floor(t * 6)) * 0.3 + j / BH * 0.35 + (d === 1 || d === 2 ? 0.2 : -0.1);
      g.fillStyle = v > 0.85 ? '#fff2cc' : v > 0.6 ? '#ffc062' : v > 0.38 ? '#ff7a2a' : v > 0.15 ? '#c8401c' : '#6a1c10'; g.fillRect(px, py, 1, 1);
    });
    else if (st === 3) ringPix(x, y, (px, py, d, s, i, j) => {          // worked gold: a cut pattern along it and one slow shine
      const sh = ((i + j) - t * 70) % 420, lit = sh > -14 && sh < 0, cut = d === 1 || d === 2 ? (Math.floor((i + j) / 3) % 2 === 0) : false;
      g.fillStyle = lit ? (d < 2 ? '#ffffff' : '#fff2cc') : d === 0 ? GOLD[0] : d === 3 ? GOLD[3] : cut ? GOLD[2] : GOLD[1]; g.fillRect(px, py, 1, 1);
    });
    else if (st === 4) ringPix(x, y, (px, py, d, s, i, j) => {          // foil: the colour slides along it as if the card were being tilted
      const F = ['#ffc062', '#fff2cc', '#ff9ab0', '#ffc062', '#c8e89a', '#fff2cc', '#ff7a2a'], u = ((i * 0.6 + j) * 0.035 + t * 0.9 + Math.sin(t * 0.7) * 0.6) % F.length, a = Math.floor(u), k = u - a;
      g.fillStyle = d === 3 ? '#8a5a1c' : lerpC(F[a], F[(a + 1) % F.length], Math.floor(k * 4) / 4); g.fillRect(px, py, 1, 1);
    });
  }
  function star4(g, x, y, n, c) { g.fillStyle = c; g.fillRect(x - n, y, n * 2 + 1, 1); g.fillRect(x, y - n, 1, n * 2 + 1); }
  function sigOver(g, x, y, t, st) {
    const per = 2 * (BW + BH), at = s => { s = ((s % 1) + 1) % 1 * per; return s < BW ? [x + s, y + 1] : s < BW + BH ? [x + BW - 2, y + s - BW] : s < 2 * BW + BH ? [x + BW - (s - BW - BH), y + BH - 2] : [x + 1, y + BH - (s - 2 * BW - BH)]; };
    if (st === 1) {          // a star rides the head of each light; a red stone at each corner
      for (const o of [0, 0.5]) { const [sx, sy] = at(t * 0.22 + o); star4(g, Math.round(sx), Math.round(sy), 3, '#fff2cc'); star4(g, Math.round(sx), Math.round(sy), 1, '#ffffff'); for (let k = 1; k < 5; k++) { const [tx, ty] = at(t * 0.22 + o - k * 0.012); g.fillStyle = k < 3 ? '#fff2cc' : '#ffc062'; g.fillRect(Math.round(tx) + (k % 2), Math.round(ty) - (k % 2), 1, 1); } }
      for (const [cx, cy] of [[x + BW - 3, y + 2], [x + 2, y + BH - 3], [x + BW - 3, y + BH - 3]]) { g.fillStyle = INK; g.fillRect(cx - 3, cy - 1, 7, 3); g.fillRect(cx - 1, cy - 3, 3, 7); g.fillRect(cx - 2, cy - 2, 5, 5); g.fillStyle = '#c8401c'; g.fillRect(cx - 1, cy - 2, 3, 5); g.fillRect(cx - 2, cy - 1, 5, 3); g.fillStyle = '#ff9a7a'; g.fillRect(cx - 1, cy - 1, 1, 1); }
    } else if (st === 2) {          // flame along the top and up the sides, sparks going up off it
      for (let i = 2; i < BW - 2; i++) { const h = Math.round(1 + (Math.sin(i * 0.5 + t * 7) * 0.5 + 0.5) * 2.5 + hash2(i, Math.floor(t * 9), 4) * 4 * (0.5 + 0.5 * Math.sin(i * 0.13 + t * 1.3))); for (let k = 1; k <= h; k++) { g.fillStyle = k < h * 0.4 ? '#ffc062' : k < h * 0.75 ? '#ff7a2a' : '#c8401c'; g.fillRect(x + i, y - k, 1, 1); } }
      for (const sx of [x - 1, x + BW]) for (let j = 4; j < BH - 4; j += 1) { const on = hash2(j + Math.floor(t * 10), sx, 6) < 0.3 + 0.3 * Math.sin(j * 0.2 - t * 5); if (on) { g.fillStyle = hash2(j, Math.floor(t * 10), 7) < 0.4 ? '#ffc062' : '#c8401c'; g.fillRect(sx, y + j, 1, 1); } }
      for (let i = 0; i < 14; i++) { const u = (t * (0.35 + hash2(i, 1, 21) * 0.4) + hash2(i, 2, 21)) % 1, px = x + hash2(i, 3, 21) * BW + Math.sin(t * 3 + i) * 3, py = y - u * 26; g.fillStyle = u < 0.4 ? '#fff2cc' : u < 0.75 ? '#ffc062' : '#c8401c'; g.fillRect(Math.round(px), Math.round(py), 1, 1); }
    } else if (st === 3) {          // corner pieces that stand off the card, and a crown piece on top with a stone that beats
      const G = ['#fff2cc', '#ffc062', '#c8801c'], L = (cx, cy, sx, sy) => { for (let k = 0; k < 13; k++) { const w = k < 2 ? 4 : k < 9 ? 3 : 2; g.fillStyle = INK; g.fillRect(cx + (sx > 0 ? k : -k) - 1, cy - 1 + (sy > 0 ? 0 : -w + 1), 3, w + 2); g.fillRect(cx - 1 + (sx > 0 ? 0 : -w + 1), cy + (sy > 0 ? k : -k) - 1, w + 2, 3); } for (let k = 0; k < 13; k++) { const w = k < 2 ? 4 : k < 9 ? 3 : 2; for (let q = 0; q < w; q++) { g.fillStyle = G[Math.min(2, q)]; g.fillRect(cx + (sx > 0 ? k : -k), cy + (sy > 0 ? q : -q), 1, 1); g.fillRect(cx + (sx > 0 ? q : -q), cy + (sy > 0 ? k : -k), 1, 1); } } };
      L(x + BW + 1, y - 2, -1, 1); L(x - 2, y + BH + 1, 1, -1); L(x + BW + 1, y + BH + 1, -1, -1);
      const mx = x + BW / 2, beat = 0.5 + 0.5 * Math.sin(t * 3);
      for (let k = 0; k < 9; k++) { g.fillStyle = INK; g.fillRect(mx - 15 + k - 1, y - 2 - k - 1, (15 - k) * 2 + 2, 3); }
      for (let k = 0; k < 9; k++) { g.fillStyle = k === 8 ? G[0] : k % 3 === 2 ? G[2] : G[1]; g.fillRect(mx - 15 + k, y - 2 - k, (15 - k) * 2, 1); }
      for (const o of [-22, 21]) { g.fillStyle = INK; g.fillRect(mx + o - 1, y - 6, 3, 6); g.fillStyle = G[1]; g.fillRect(mx + o, y - 5, 1, 5); g.fillStyle = G[0]; g.fillRect(mx + o, y - 5, 1, 1); }
      g.fillStyle = INK; g.fillRect(mx - 4, y - 9, 8, 7); g.fillStyle = beat > 0.6 ? '#ff7a2a' : '#c8401c'; g.fillRect(mx - 3, y - 8, 6, 5); g.fillStyle = beat > 0.6 ? '#fff2cc' : '#ff9a7a'; g.fillRect(mx - 2, y - 7, 2, 2);
      if (beat > 0.85) star4(g, Math.round(mx - 1), y - 6, 5, 'rgba(255,242,204,0.7)');
      g.fillStyle = INK; g.fillRect(mx - 4, y + BH - 1, 8, 4); g.fillStyle = G[1]; g.fillRect(mx - 3, y + BH, 6, 2); g.fillStyle = G[0]; g.fillRect(mx - 1, y + BH + 2, 2, 1);
    } else if (st === 4) {          // glitter: small stars coming and going along the edge
      for (let i = 0; i < 10; i++) { const ph = t * 1.4 + hash2(i, 1, 33) * 7, life = ph % 1, gen = Math.floor(ph), [sx, sy] = at(hash2(i, gen, 34)); if (life < 0.5) star4(g, Math.round(sx), Math.round(sy), life < 0.12 || life > 0.38 ? 1 : life < 0.2 || life > 0.3 ? 2 : 3, '#ffffff'); }
    }
  }
  // ---- second round (the user, on the first four: "something a bit cooler maybe"). These are not an edge any more: each is a thing built onto the card.
  //   5 a gold wyrm lying along the top and down one side, its eye lit, a light running down its scales, a breath of fire now and then
  //   6 black iron with fire moving in its cracks, spiked corners, the whole card standing in flame
  //   7 the card lit from behind: turning rays, a gold edge with lights running round it, stones on the corners
  const dith = (px, py) => BAYER[(px & 3) + (py & 3) * 4] / 16;
  function sigUnder(g, x, y, t, st) {
    if (st === 7) {          // rays turning behind it
      const cx = x + BW / 2, cy = y + BH / 2, R = 20;
      for (let j = -R; j < BH + R; j++) for (let i = -R; i < BW + R; i++) {
        if (i >= 2 && i < BW - 2 && j >= 2 && j < BH - 2) { i = BW - 3; continue; }
        const out = Math.max(-i, i - BW + 1, -j, j - BH + 1, 0), a = Math.atan2((y + j - cy) * 0.8, x + i - cx), ray = Math.sin(a * 9 + t * 0.7) * 0.6 + Math.sin(a * 5 - t * 0.45) * 0.4, k = (ray * 0.5 + 0.5) * (1 - out / R) * (0.85 + 0.15 * Math.sin(t * 3));
        if (k > dith(x + i, y + j) * 0.9 + 0.12) { g.fillStyle = k > 0.75 ? '#fff2cc' : k > 0.5 ? '#ffc062' : k > 0.3 ? '#c8801c' : '#6a3a14'; g.fillRect(x + i, y + j, 1, 1); }
      }
    } else if (st === 6) {          // the fire it stands in: tall behind the top, a glow all round
      for (let i = -4; i < BW + 4; i++) { const n = Math.sin(i * 0.31 + t * 5) * 0.5 + Math.sin(i * 0.13 - t * 3.1) * 0.5, h = Math.round(7 + n * 5 + hash2(i, Math.floor(t * 12), 4) * 5 + 6 * Math.max(0, Math.sin(i * 0.05 + t * 1.1)));
        for (let k = 0; k <= h; k++) { const u = k / h; if (u > 0.55 && hash2(i, k + Math.floor(t * 12), 9) < (u - 0.55) * 1.6) continue; g.fillStyle = u < 0.3 ? '#fff2cc' : u < 0.5 ? '#ffc062' : u < 0.75 ? '#ff7a2a' : '#c8401c'; g.fillRect(x + i, y + 2 - k, 1, 1); } }
      for (let j = 0; j < BH + 8; j++) for (const sd of [0, 1]) for (let o = 1; o <= 7; o++) { const px = sd ? x + BW - 1 + o : x - o, py = y + j, k = (1 - o / 8) * (0.55 + 0.45 * Math.sin(j * 0.21 - t * 4 + sd * 2)) * (1 - j / (BH + 8) * 0.5); if (k > dith(px, py) * 0.8 + 0.2) { g.fillStyle = k > 0.7 ? '#ff7a2a' : k > 0.45 ? '#c8401c' : '#6a1c10'; g.fillRect(px, py, 1, 1); } }
    }
  }
  function ring2(g, x, y, t, st) {
    const GOLD = ['#fff2cc', '#ffc062', '#c8801c', '#8a5a1c'];
    if (st === 5) ringPix(x, y, (px, py, d, s, i, j) => { const sh = ((i + j) - t * 60) % 520, lit = sh > -10 && sh < 0; g.fillStyle = lit ? '#fff2cc' : d === 0 ? GOLD[1] : d === 3 ? GOLD[3] : (Math.floor((i + j) / 2) % 3 === 0) ? GOLD[3] : GOLD[2]; g.fillRect(px, py, 1, 1); });
    else if (st === 6) ringPix(x, y, (px, py, d, s, i, j) => {          // iron, and what runs in its cracks
      const crack = Math.abs(Math.sin(s * 150 + Math.sin(s * 43) * 3 + d * 0.9)) < 0.22 || (d === 2 && hash2(px >> 1, py >> 1, 5) < 0.18), heat = 0.5 + 0.5 * Math.sin(s * 25 - t * 2.6) + 0.25 * Math.sin(t * 5 + s * 80);
      g.fillStyle = crack ? (heat > 1 ? '#fff2cc' : heat > 0.7 ? '#ffc062' : heat > 0.4 ? '#ff7a2a' : heat > 0.15 ? '#c8401c' : '#6a1c10') : d === 0 ? '#4a3e40' : d === 3 ? '#0a0708' : (px + py) % 2 ? '#241c1e' : '#1a1416'; g.fillRect(px, py, 1, 1);
    });
    else if (st === 7) sigRing(g, x, y, t, 1);
  }
  function wyrm(g, x, y, t) {
    // its line: the tail up the left side, round the corner, along the top, the neck lifting at the right. Dots are stamped along it, ink first.
    const P = []; const N = 150;
    for (let k = 0; k <= N; k++) { const u = k / N; let px, py, r;
      if (u < 0.42) { const v = u / 0.42; px = x - 3 + Math.sin(v * 8) * 2.2; py = y + 150 - v * 142; r = 1 + v * 4.6; }
      else if (u < 0.5) { const v = (u - 0.42) / 0.08, a = Math.PI + v * Math.PI / 2; px = x + 6 + Math.cos(a) * 9; py = y + 8 + Math.sin(a) * 11; r = 5.6; }
      else if (u < 0.9) { const v = (u - 0.5) / 0.4; px = x + 6 + v * (BW - 36); py = y - 3 + Math.sin(v * 8 + t * 1.2) * 1.4 - Math.sin(v * Math.PI) * 3; r = 6 - v * 0.6; }
      else { const v = (u - 0.9) / 0.1; px = x + BW - 30 + v * 16; py = y - 3 - Math.sin(v * Math.PI * 0.5) * 12; r = 5.4 - v * 0.4; }
      P.push([px, py, r, u]); }
    const hx = x + BW - 13, hy = y - 17 + Math.round(Math.sin(t * 1.6) * 1), run = (t * 0.28) % 1.3;
    const disc = (cx, cy, r, f) => { for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++) for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++) if ((i + 0.5 - cx) ** 2 + (j + 0.5 - cy) ** 2 <= r * r) { const c = f(i, j, (j + 0.5 - cy) / r, (i + 0.5 - cx) / r); if (c) { g.fillStyle = c; g.fillRect(i, j, 1, 1); } } };
    // the wing, half open behind its back: red skin between gold fingers, flexing a little
    { const fl = Math.sin(t * 1.4) * 2, R = [x + 70, y - 4], T = [[x + 14, y - 30 + fl], [x + 38, y - 42 + fl], [x + 66, y - 44 + fl * 0.6], [x + 92, y - 34]], M = [[x + 30, y - 27 + fl], [x + 54, y - 33 + fl], [x + 80, y - 30]];
      const pts = [R, T[0], M[0], T[1], M[1], T[2], M[2], T[3]];
      const fillP = (pts, f, grow) => { let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let py = Math.floor(y0) - 1; py <= y1 + 1; py++) { const xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= py + 0.5) !== (b[1] <= py + 0.5)) xs.push(a[0] + (py + 0.5 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let px = Math.round(xs[i]) - grow; px < Math.round(xs[i + 1]) + grow; px++) { g.fillStyle = f(px, py); g.fillRect(px, py - (grow ? 1 : 0), 1, grow ? 3 : 1); } } };
      fillP(pts, () => INK, 1);
      fillP(pts, (px, py) => { const k = (y - 4 - py) / 40 + dith(px, py) * 0.3; return k > 0.85 ? '#ff7a2a' : k > 0.55 ? '#c8401c' : k > 0.3 ? '#8a2a14' : '#4a1418'; }, 0);
      for (const tp of T) for (let k = 0; k <= 40; k++) { const v = k / 40, px = Math.round(R[0] + (tp[0] - R[0]) * v), py = Math.round(R[1] + (tp[1] - R[1]) * v); g.fillStyle = v > 0.85 ? '#fff2cc' : '#ffc062'; g.fillRect(px, py, v < 0.5 ? 2 : 1, 1); g.fillStyle = '#8a5a1c'; g.fillRect(px, py + 1, 1, 1); }
      for (const tp of T) { g.fillStyle = INK; g.fillRect(Math.round(tp[0]) - 1, Math.round(tp[1]) - 3, 3, 4); g.fillStyle = '#fff2cc'; g.fillRect(Math.round(tp[0]), Math.round(tp[1]) - 2, 1, 3); } }
    // back spines, then ink, then the body
    for (let k = 80; k < 146; k += 6) { const [px, py, r] = P[k]; g.fillStyle = INK; g.fillRect(Math.round(px) - 3, Math.round(py - r) - 6, 6, 7); g.fillStyle = '#c8801c'; g.fillRect(Math.round(px) - 2, Math.round(py - r) - 2, 4, 3); g.fillStyle = '#ffc062'; g.fillRect(Math.round(px) - 1, Math.round(py - r) - 4, 2, 2); g.fillStyle = '#fff2cc'; g.fillRect(Math.round(px), Math.round(py - r) - 5, 1, 1); }
    for (const [px, py, r] of P) disc(px, py, r + 1.2, () => INK);
    for (const [px, py, r, u] of P) { const lit = Math.abs(u - run) < 0.035, side = u < 0.46; disc(px, py, r, (i, j, v, w) => { const q = side ? w : v, sc = (i + j * 2 + Math.floor(u * 60)) % 4 === 0; return lit ? (q < 0 ? '#ffffff' : '#fff2cc') : q < -0.55 ? '#fff2cc' : q < 0 ? (sc ? '#c8801c' : '#ffc062') : q < 0.55 ? (sc ? '#8a5a1c' : '#c8801c') : '#6a3a14'; }); }
    // tail barb
    for (let k = 0; k < 11; k++) { const w = k < 4 ? 3 + k * 2 : 11 - (k - 4) * 1.6; g.fillStyle = INK; g.fillRect(Math.round(x - 3 - w / 2) - 1, y + 148 + k, Math.round(w) + 2, 2); } for (let k = 0; k < 10; k++) { const w = k < 4 ? 3 + k * 2 : 11 - (k - 4) * 1.8; g.fillStyle = k < 3 ? '#ffc062' : '#c8801c'; g.fillRect(Math.round(x - 3 - w / 2), y + 148 + k, Math.max(1, Math.round(w)), 1); }
    // claws over the edge
    for (const cx of [x + 36, x + 84]) for (let q = 0; q < 3; q++) { g.fillStyle = INK; g.fillRect(cx + q * 5 - 1, y + 1, 5, 11); g.fillStyle = '#ffc062'; g.fillRect(cx + q * 5, y + 2, 3, 5); g.fillStyle = '#c8801c'; g.fillRect(cx + q * 5 + 2, y + 2, 1, 5); g.fillStyle = '#fff2cc'; g.fillRect(cx + q * 5, y + 7, 2, 2); g.fillRect(cx + q * 5, y + 9, 1, 2); }
    // horns, head, snout: pointing down the right side of the card
    for (const [ox, oy] of [[-6, -4], [-1, -8]]) for (let k = 0; k < 15; k++) { g.fillStyle = INK; g.fillRect(hx + ox - k - 1, hy + oy - Math.round(k * 0.6) - 1, 5, 4); } for (const [ox, oy] of [[-6, -4], [-1, -8]]) for (let k = 0; k < 15; k++) { g.fillStyle = k > 11 ? '#fff2cc' : '#e8dcc0'; g.fillRect(hx + ox - k, hy + oy - Math.round(k * 0.6), 3, k > 9 ? 1 : 2); g.fillStyle = '#a89878'; if (k < 10) g.fillRect(hx + ox - k, hy + oy - Math.round(k * 0.6) + 1, 3, 1); }
    const head = [[hx, hy, 9], [hx + 5, hy + 7, 7.2], [hx + 9, hy + 14, 5.4], [hx + 11, hy + 20, 4], [hx - 6, hy + 5, 5]];
    for (const [cx, cy, r] of head) disc(cx, cy, r + 1.2, () => INK);
    for (const [cx, cy, r] of head) disc(cx, cy, r, (i, j, v, w) => { const q = (v - w) * 0.7; return q < -0.5 ? '#fff2cc' : q < 0 ? '#ffc062' : q < 0.5 ? '#c8801c' : '#8a5a1c'; });
    g.fillStyle = INK; for (let k = 0; k < 16; k++) g.fillRect(hx - 2 + Math.round(k * 0.75), hy + 9 + k, 1, 2);          // (the line of its mouth)
    g.fillStyle = '#fff2cc'; for (const k of [3, 7, 11, 14]) g.fillRect(hx - 3 + Math.round(k * 0.75), hy + 10 + k, 1, 3); g.fillStyle = INK; g.fillRect(hx + 12, hy + 19, 2, 1);
    const beat = 0.5 + 0.5 * Math.sin(t * 2.6); g.fillStyle = INK; g.fillRect(hx + 1, hy - 1, 7, 6); g.fillRect(hx - 1, hy - 3, 10, 2); g.fillStyle = beat > 0.5 ? '#ff7a2a' : '#c8401c'; g.fillRect(hx + 2, hy, 5, 4); g.fillStyle = INK; g.fillRect(hx + 4, hy, 1, 4); g.fillStyle = '#fff2cc'; g.fillRect(hx + 2, hy, 2, 1);
    if (beat > 0.8) star4(g, hx + 4, hy + 1, 5, 'rgba(255,200,120,0.8)');
    // a breath, every few seconds, down the side of the card
    const br = (t % 4.5) / 1.1; if (br < 1) for (let k = 0; k < 26 * Math.min(1, br * 2.5); k++) { const w = 2 + k * 0.22 * (1 - br * 0.3), px = hx + 13 + Math.sin(k * 0.6 + t * 9) * w * 0.6, py = hy + 25 + k * 1.5; if (hash2(k, Math.floor(t * 14), 3) < br - 0.2) continue; g.fillStyle = k < 5 ? '#fff2cc' : k < 12 ? '#ffc062' : k < 19 ? '#ff7a2a' : '#c8401c'; g.fillRect(Math.round(px - w / 2), Math.round(py), Math.max(1, Math.round(w)), 2); }
  }
  function over2(g, x, y, t, st) {
    if (st === 5) wyrm(g, x, y, t);
    else if (st === 6) {          // spiked iron corners with a hot core, sparks off the top
      for (const [cx, cy, sx, sy] of [[x + BW - 1, y, 1, -1], [x, y + BH - 1, -1, 1], [x + BW - 1, y + BH - 1, 1, 1]]) { for (let k = 0; k < 9; k++) { const w = 9 - k; g.fillStyle = INK; g.fillRect(cx + sx * (k - 3) - (sx < 0 ? w : 0) - 1, cy + sy * (k - 3) - 1, w + 2, 3); g.fillRect(cx + sx * (k - 3) - 1, cy + sy * (k - 3) - (sy < 0 ? w : 0) - 1, 3, w + 2); }
        for (let k = 0; k < 9; k++) { const w = 9 - k; g.fillStyle = k < 3 ? '#4a3e40' : '#241c1e'; g.fillRect(cx + sx * (k - 3) - (sx < 0 ? w - 1 : 0), cy + sy * (k - 3), w, 1); g.fillRect(cx + sx * (k - 3), cy + sy * (k - 3) - (sy < 0 ? w - 1 : 0), 1, w); }
        const b = 0.5 + 0.5 * Math.sin(t * 3 + cx); g.fillStyle = b > 0.6 ? '#fff2cc' : '#ff7a2a'; g.fillRect(cx - sx * 2 - 1, cy - sy * 2 - 1, 3, 3); g.fillStyle = '#c8401c'; g.fillRect(cx - sx * 2 - 2, cy - sy * 2, 1, 1); g.fillRect(cx - sx * 2 + 2, cy - sy * 2, 1, 1); }
      for (let i = 0; i < 22; i++) { const u = (t * (0.3 + hash2(i, 1, 41) * 0.5) + hash2(i, 2, 41)) % 1, px = x - 4 + hash2(i, 3, 41) * (BW + 8) + Math.sin(t * 2.4 + i) * 4, py = y + 6 - u * 44; g.fillStyle = u < 0.35 ? '#fff2cc' : u < 0.7 ? '#ffc062' : '#c8401c'; g.fillRect(Math.round(px), Math.round(py), u < 0.3 ? 2 : 1, 1); }
    } else if (st === 7) { sigOver(g, x, y, t, 1);
      for (let i = 0; i < 6; i++) { const a = t * 0.9 + i * Math.PI / 3, px = x + BW / 2 + Math.cos(a) * (BW / 2 + 9), py = y + BH / 2 + Math.sin(a) * (BH / 2 + 9); if (Math.sin(a + 0.6) > -0.2) star4(g, Math.round(px), Math.round(py), i % 2 ? 2 : 3, i % 2 ? '#ffc062' : '#fff2cc'); }
    }
  }
  // the note beside a card: a name on a bar of colour, a rule under it, a notch toward the card it belongs to
  const tipH = K => 19 + uiWrapLines(K.text, 106, {}).length * 10 + 5;
  function keyTip(g, K, x, y, age, side) {
    const w = 120, h = tipH(K), k = back(age - 0.12, 0.18, 1.4); if (age < 0.12) return;
    if (side === 'left') x = Math.round(x - (1 - k) * 8); else y = Math.round(y + (1 - k) * 6);
    g.fillStyle = 'rgba(5,4,10,0.7)'; g.fillRect(x + 3, y + 3, w, h); g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = K.dark; g.fillRect(x, y, w, h); g.fillStyle = '#231a1b'; g.fillRect(x + 1, y + 1, w - 2, h - 2);
    g.fillStyle = K.col; g.fillRect(x + 1, y + 1, w - 2, 14); g.fillStyle = K.dark; g.fillRect(x + 1, y + 14, w - 2, 1); g.fillStyle = 'rgba(255,242,204,0.4)'; g.fillRect(x + 1, y + 1, w - 2, 1);
    if (side === 'left') for (let i = 0; i < 5; i++) { g.fillStyle = INK; g.fillRect(x + w + i, y + 4 + i, 2, 9 - i * 2 + 2); g.fillStyle = K.col; if (i < 4) g.fillRect(x + w + i, y + 5 + i, 1, 9 - i * 2); }
    else if (side !== 'none') for (let i = 0; i < 5; i++) { g.fillStyle = INK; g.fillRect(x + 14 + i, y - 2 - i, 9 - i * 2 + 2, 2); g.fillStyle = K.col; if (i < 4) g.fillRect(x + 15 + i, y - 1 - i, 9 - i * 2, 1); }
    if (K.suit) icon(g, K.suit, x + 5, y + 4, 1, K.ink); else star4(g, x + 9, y + 8, 3, K.ink);
    uiText(K.name.toUpperCase(), x + 18, y + 11, { color: K.ink });
    uiWrap(K.text, x + 7, y + 26, w - 14, { color: CREAM }, 10);
  }
  const SPECIAL_NOTE = { name: 'Special', text: 'One of a kind. What it does is written on the card.', col: '#ffc062', dark: '#8a5a10', ink: '#120d0e' };
  function bigCard(c, x, y, o) {
    const g = UI.g, D = DEFS[c.id], S = SUIT[D.suit], v = c.v == null ? baseOf(c.id) : c.v, t = Proto.t;
    if (!(o && o.still) && HOVID !== c.id + ':' + (c.uid || 0)) { HOVID = c.id + ':' + (c.uid || 0); HOVT = t; }
    const st = !D.sig ? 0 : o && o.frame != null ? o.frame : FRAME < 0 ? 14 : FRAME;
    const k = o && o.still ? 1 : back(t - HOVT, 0.16, 1.6); x = Math.round(x + (1 - k) * 30); y = Math.round(y);
    if (st >= 8 && !(o && o.still)) { x = Math.min(x, 640 - 142); y = Math.max(y, o && o.minY != null ? o.minY : o && o.tip === 'left' ? 74 : 92); }          // (room for the dragon's head and wings)
    // its shadow, edge and frame
    if (st >= 8) {} else if (st > 4) sigUnder(g, x, y, t, st);
    g.fillStyle = 'rgba(5,4,10,0.75)'; g.fillRect(x + 5, y + 6, BW - 2, BH - 2);
    g.fillStyle = INK; g.fillRect(x + 2, y, BW - 4, BH); g.fillRect(x, y + 2, BW, BH - 4); g.fillRect(x + 1, y + 1, BW - 2, BH - 2);
    const fr = D.sig ? ['#fff2cc', '#ffc062', '#c8801c', '#8a5a1c'] : ['#fffaf0', '#eadfc8', '#b8ad98', '#8a7e6c'];
    g.fillStyle = fr[1]; g.fillRect(x + 2, y + 1, BW - 4, BH - 2); g.fillRect(x + 1, y + 2, BW - 2, BH - 4);
    g.fillStyle = fr[0]; g.fillRect(x + 2, y + 1, BW - 4, 1); g.fillRect(x + 1, y + 2, 1, BH - 4); g.fillStyle = fr[2]; g.fillRect(x + 2, y + BH - 2, BW - 4, 1); g.fillRect(x + BW - 2, y + 2, 1, BH - 4);
    g.fillStyle = fr[3]; g.fillRect(x + 4, y + 4, BW - 8, BH - 8); g.fillStyle = S.dark; g.fillRect(x + 5, y + 5, BW - 10, BH - 10);
    if (st >= 8) {} else if (st > 4) ring2(g, x, y, t, st); else if (st) sigRing(g, x, y, t, st);
    // the name bar
    g.fillStyle = INK; g.fillRect(x + 5, y + 5, BW - 10, 19); g.fillStyle = S.col; g.fillRect(x + 6, y + 6, BW - 12, 16); g.fillStyle = 'rgba(255,242,204,0.45)'; g.fillRect(x + 6, y + 6, BW - 12, 1); g.fillStyle = S.dark; g.fillRect(x + 6, y + 20, BW - 12, 2);
    uiText((NICK[c.id] || D.name).toUpperCase(), x + 32, y + 18, { color: S.ink });
    g.fillStyle = INK; g.fillRect(x + BW - 21, y + 7, 14, 13); g.fillStyle = S.dark; g.fillRect(x + BW - 20, y + 8, 12, 11); icon(g, D.suit, x + BW - 18, y + 10, 1, S.col);
    // the picture
    g.fillStyle = INK; g.fillRect(x + 5, y + 24, BW - 10, AH + 2); g.drawImage(bigArt(c.id), x + 6, y + 25);
    for (let i = 0; i < 7; i++) { const u = (t * (0.12 + hash2(i, 3, 9) * 0.1) + hash2(i, 5, 9)) % 1, mx = x + 6 + Math.round(hash2(i, 7, 9) * (AW - 2) + Math.sin(t * 1.5 + i) * 3), my = y + 25 + Math.round((1 - u) * (AH - 2)); g.fillStyle = u > 0.8 ? S.col : HOT[i % 2]; if (mx > x + 6 && mx < x + 4 + AW) g.fillRect(mx, my, 1, 1); }
    if (D.sig) { const q = (t * 60) % 260 - 40; g.fillStyle = 'rgba(255,242,204,0.3)'; for (let j = 0; j < AH; j++) { const px = Math.round(q - j / 2); if (px >= 0 && px < AW - 4) g.fillRect(x + 6 + px, y + 25 + j, 5, 1); } }
    g.fillStyle = 'rgba(255,242,204,0.25)'; g.fillRect(x + 6, y + 25, AW, 1); g.fillRect(x + 6, y + 25, 1, AH);
    // its number, hung on the corner
    g.fillStyle = INK; g.fillRect(x + 3, y + 3, 27, 29); g.fillRect(x + 5, y + 32, 23, 2); g.fillStyle = fr[1]; g.fillRect(x + 4, y + 4, 25, 27); g.fillStyle = '#231a1b'; g.fillRect(x + 6, y + 6, 21, 23); g.fillStyle = S.col; g.fillRect(x + 6, y + 27, 21, 2);
    num(g, v, x + 16, y + 8, 2, c.v == null ? CREAM : v > baseOf(c.id) ? '#9af0b4' : v < baseOf(c.id) ? '#ff8a7a' : CREAM, { align: 'center' });
    // what it is
    const ty = y + 25 + AH + 2;
    g.fillStyle = INK; g.fillRect(x + 5, ty - 1, BW - 10, 13); g.fillStyle = '#231a1b'; g.fillRect(x + 6, ty, BW - 12, 11); g.fillStyle = S.col; g.fillRect(x + 6, ty, 3, 11);
    small(g, `${S.name.toUpperCase()}${D.sig ? '  ·  SPECIAL' : ''}`, x + 13, ty + 8, { color: S.col === '#8a7c78' ? '#cbb9a6' : S.col });
    small(g, D.from ? 'GROWN FORM' : v !== baseOf(c.id) ? `NOW ${v}  ·  COST ${costOf(c.id)}` : `COST ${costOf(c.id)}`, x + BW - 9, ty + 8, { color: v > baseOf(c.id) ? '#9af0b4' : v < baseOf(c.id) ? '#ff8a7a' : HY.dim, align: 'right' });
    // its rule, written out
    const by = ty + 13, bh = y + BH - 6 - by;
    g.fillStyle = INK; g.fillRect(x + 5, by - 1, BW - 10, bh + 2); g.fillStyle = D.sig ? '#fff2cc' : '#f4eedc'; g.fillRect(x + 6, by, BW - 12, bh); g.fillStyle = 'rgba(138,126,108,0.5)'; g.fillRect(x + 6, by, BW - 12, 1); g.fillRect(x + 6, by, 1, bh);
    // (2026-12-21, the user: "idt we need to restate what each card does on the card itself. could just state its type like Stone ... and on a
    // side tooltip, like hearthstone, have the keyword effect show". So a plain card carries only its suit's name here, and the rule is on a
    // note beside the card. A special still carries its own rule, which is its alone and replaces the suit's.)
    const K = knackOf(c.id), KWS = [], KW = null;          // (no keywords: see FX)
    { const nm = S.name.toUpperCase();
      for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(138,126,108,0.28)'; g.fillRect(x + 8 + Math.floor(hash2(i, 1, D.val + 40) * (BW - 18)), by + 2 + Math.floor(hash2(i, 2, D.val + 40) * (bh - 4)), 1, 1); }          // (grain in the paper)
      icon(g, D.suit, x + BW - 54, by + 6, 5, 'rgba(138,126,108,0.2)');
      if (!K) { const w = nm.length * 12 + 22, ix = Math.round(x + BW / 2 - w / 2), iy = by + Math.round(bh / 2) - 9;          // (a plain card: the suit's name alone, large)
        icon(g, D.suit, ix, iy - 2, 2, S.dark); txt(g, nm, ix + 22, iy - 3, 1, S.dark);
        g.fillStyle = S.dark; g.fillRect(x + 26, by + bh - 13, BW - 52, 1); g.fillStyle = 'rgba(138,126,108,0.7)'; g.fillRect(x + 38, by + bh - 10, BW - 76, 1);
      } else {
        // the suit as one line; under it a keyword as one word (its meaning is on a note beside the card), or what this card alone does, in full
        const w = nm.length * 6 + 12, ix = Math.round(x + BW / 2 - w / 2);
        icon(g, D.suit, ix, by + 4, 1, S.dark); uiText(nm, ix + 12, by + 11, { color: S.dark });
        g.fillStyle = S.dark; g.fillRect(x + 12, by + 8, ix - x - 17, 1); g.fillRect(ix + w + 5, by + 8, x + BW - 12 - (ix + w + 5), 1);
        if (KWS.length === 1 && !K.text) { const kn = KW.name.toUpperCase(); txt(g, kn, Math.round(x + BW / 2 - kn.length * 6), by + 21, 1, S.dark); g.fillStyle = 'rgba(138,126,108,0.7)'; g.fillRect(x + 38, by + bh - 9, BW - 76, 1); }
        else { const pre = KWS.map(k => k.name + '.').join(' '); uiWrap((pre ? pre + ' ' : '') + (K.text || ''), x + 11, by + 24, BW - 22, { color: INK }, 10); if (pre) { uiText(pre, x + 11, by + 24, { color: S.dark }); uiText(pre, x + 12, by + 24, { color: S.dark }); } }
      } }
    g.fillStyle = fr[3]; for (let i = 0; i < 3; i++) g.fillRect(x + BW / 2 - 5 + i * 4, y + BH - 9, 2, 2);
    if (o && o.tip) {
      const left = o.tip === 'left', age = t - HOVT, N1 = Object.assign({ suit: D.suit }, S, K && K.into && age < 2 ? { text: S.text + ' Keep pointing to see what it grows into.' } : {});
      const x1 = left ? x - 130 : x + BW - 120, y1 = left ? y + BH - 58 : y + BH + (st >= 8 ? 22 : 9); let ny = y1, nx = x1;
      keyTip(g, N1, x1, y1, age, left ? 'left' : 'below');
      KWS.forEach((W, i) => { const N = { name: W.name, text: W.text + (K.into && W === KEYWORD.hatch && age < 2 ? ' Keep pointing to see it.' : ''), col: '#fff2cc', dark: S.dark, ink: INK };
        if (left) ny -= tipH(N) + 6; else nx -= 126; keyTip(g, N, nx, left ? ny : y1, age - 0.08 * (i + 1), left ? 'left' : 'none'); });
      if (K && K.into && age > 2) { const q = back(age - 2, 0.3, 1.5), ex = Math.round((left ? x1 - BW - 12 : x - BW - 14) - (1 - q) * 24), into = DEFS[K.into];
        g.globalAlpha = Math.min(1, (age - 2) * 5); bigCard({ id: K.into }, ex, y, { still: true });
        const ax = ex + BW + 1, ay = y + 30; g.fillStyle = INK; g.fillRect(ax - 1, ay - 5, 11, 11); g.fillStyle = '#fff2cc'; for (let i = 0; i < 5; i++) g.fillRect(ax + 1 + i, ay - i, 1, 1 + i * 2); g.fillRect(ax + 5, ay - 1, 4, 3);          // (an arrow from the card to what it becomes)
        slab(g, ex + 8, y - 13, BW - 16, 12, 4, INK); uiText('HATCHES INTO', ex + BW / 2, y - 4, { color: '#fff2cc', align: 'center' }); g.globalAlpha = 1; }
    }
    if (st >= 8) CardFrame.over(g, x, y, t, (o && o.tint) || D.suit, CardFrame.STYLES[st - 8]); else if (st > 4) over2(g, x, y, t, st); else if (st) sigOver(g, x, y, t, st);
  }
  // a small one, 18 x 24, for the hand across the table
  function mini(g, c, x, y, back) {
    g.fillStyle = '#05040a'; g.fillRect(x + 2, y + 2, 18, 24); g.fillStyle = INK; g.fillRect(x, y, 18, 24);
    if (back) { for (let j = 1; j < 23; j++) for (let i = 1; i < 17; i++) { g.fillStyle = ((i + j) >> 2) % 2 ? '#174a30' : '#2a7048'; g.fillRect(x + i, y + j, 1, 1); } return; }
    const D = DEFS[c.id], S = SUIT[D.suit];
    g.fillStyle = S.col; g.fillRect(x + 1, y + 1, 16, 22); if (D.sig) { g.fillStyle = HOT[0]; g.fillRect(x + 1, y + 21, 16, 2); }
    num(g, c.v, x + 3, y + 2, 1, CREAM); icon(g, D.suit, x + 5, y + 14, 1, S.ink === INK ? INK : '#f4e6cc');
  }
  // a small leaning button: coal, or steel when it is the hot choice
  function button(g, x, y, w, h, word, o = {}) {
    const over = o.over === undefined ? mouseIn(x, y, w, h) : o.over, on = !o.off && (over || o.hot);
    slab(g, x + 3, y + 3, w, h, 6, '#05040a');
    if (o.red) slab(g, x, y, w, h, 6, RED); else if (on) blade(g, x, y, w, h, 6, 0, steel); else { slab(g, x, y, w, h, 6, '#191213'); g.fillStyle = o.off ? '#3a2a26' : HOT[3]; g.fillRect(x + 8, y + 4, 2, h - 8); }
    const n = o.n || 1, T = bigText(word, n, o.off ? '#6a5a54' : on || o.red ? HOT[0] : '#cbb9a6', { outline: on ? HOT[4] : COAL[0] });
    drawT(g, T, x + Math.round((w - T.tw) / 2) + 3, y + Math.round((h - T.th) / 2));
  }
  // the Dealer's own body, large, for the title (js/foes/dealer.js draws him; here he is only enlarged and outlined)
  let dealerSt = null;
  const tinted = {};
  function dealerPic(tint) {
    if (dealerSt === null) { try { const A = ART.dealer, st = {}; A.draw(Object.assign({}, A.poses[A.rest]), st, {}); dealerSt = st.c ? st : false; } catch (e) { dealerSt = false; console.warn('the Dealer could not be drawn', e); } }
    if (!dealerSt) return null;
    const key = tint || 'plain'; if (tinted[key]) return tinted[key];
    const [c, g] = mk(dealerSt.w, dealerSt.h); g.drawImage(dealerSt.c, 0, 0, dealerSt.w, dealerSt.h, 0, 0, dealerSt.w, dealerSt.h);
    if (tint) { g.globalCompositeOperation = 'source-in'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); }
    return (tinted[key] = c);
  }
  function dealerPosed(g, x, y, n) {
    const put = (tint, dx, dy) => { const c = dealerPic(tint); if (!c) return; g.save(); g.translate(Math.round(x + dx) + c.width * n, Math.round(y + dy)); g.scale(-1, 1); g.drawImage(c, 0, 0, c.width * n, c.height * n); g.restore(); };
    if (!dealerPic()) return;
    put('#05040a', 12, 8); put('#0a2418', -8, 4);
    for (const [dx, dy] of [[-n, 0], [n, 0], [0, -n], [0, n]]) put(INK, dx, dy);
    put('#22643f', -n, 0); put('#5aa47a', -1, -1); put(null, 0, 0);
  }

  // ---------------------------------------------------------------- the title: who to play
  const TitleScr = {
    sel: 0, selT: -9, deny: -9,
    rows() { return FOES.map(f => ({ k: f.name, dim: !!(f.need && !SAVE.won[f.need]), tag: SAVE.won[f.id] ? 'WON ' + SAVE.won[f.id] : '' })).concat([{ k: 'THE EMBER CUP', dim: !SAVE.won.dealer, tag: SAVE.cups ? 'WON ' + SAVE.cups : '' }, { k: 'YOUR DECK' }, { k: 'HOW TO PLAY' }]); },
    enter() { this.selT = Proto.t; },
    key(code) {
      if (code === 'KeyF') { Proto.go('tpFrames', null, 'cut'); return; }
      const R = this.rows();
      if (code === 'ArrowUp' || code === 'ArrowDown') { this.sel = (this.sel + (code === 'ArrowUp' ? -1 : 1) + R.length) % R.length; this.selT = Proto.t; snd('uiMove'); }
      else if (code === 'Enter' || code === 'Space') {
        if (this.sel < FOES.length) { if (R[this.sel].dim) { this.deny = Proto.t; snd('deny'); return; } Proto.go('tpMatch', { foe: this.sel }, 'flash'); }
        else if (this.sel === FOES.length) { if (R[this.sel].dim) { this.deny = Proto.t; snd('deny'); return; } Proto.go('tpCup', null, 'cut'); }
        else if (this.sel === FOES.length + 1) Proto.go('tpDeck', null, 'cut'); else { RulesScr.from = 'tpTitle'; Proto.go('tpRules', null, 'cut'); }
      }
    },
    draw() {
      const g = UI.g, R = this.rows(), F = FOES[this.sel];
      backdrop(1, 'THREE POTS', Proto.age, 190, { wordN: 7 });
      titleSlab('THREE POTS', Proto.age, { n: 3 });
      // the Dealer, large, on the right; the stake leaning beside him
      const inK = back(Proto.age - 0.15, 0.3);
      dealerPosed(g, 446 + (1 - inK) * 220, 96, 4);
      cmdList(R, { x: 24, y: 58, step: 23, stag: 5, slope: -0.07, side: 1, minW: 196, get: () => this.sel }, this.sel, this.selT, Proto.age);
      // what the chosen row is
      const bx = 316, by = 44;
      slab(g, bx + 4, by + 4, 306, 44, 10, '#05040a'); blade(g, bx, by, 306, 44, 10, 0, steel);
      const locked = R[this.sel].dim, cup = this.sel === FOES.length, dk = this.sel === FOES.length + 1, why = F && F.need ? `Beat ${FOES.find(f => f.id === F.need).name} first.` : 'Beat the Dealer first.';
      const head = locked ? 'NOT YET' : F ? `STAKE: ${DEFS[F.prize].name.toUpperCase()}` : cup ? 'EIGHT SIT DOWN' : dk ? `${SAVE.coll.length} OF ${Object.keys(DEFS).filter(id => !DEFS[id].from).length} CARDS` : 'FIVE RULES';
      const say = locked ? why : F ? F.trait : cup ? 'Three rounds, one game each. Every round you win pays a card you do not have, and the cup pays two more.' : dk ? `Pick any ${DECK_N} of your cards, worth ${DECK_PTS} points or fewer.` : 'Three pots, four suits, and when to fold.';
      uiText(head, bx + 20, by + 14, { color: HOT[2] });
      uiWrap(say, bx + 20, by + 26, 270, { color: CREAM }, 10);
      if (F && !locked) {
        const k = back(Proto.t - this.selT, 0.3), cx = 330, cy = 112 + (1 - k) * 40;
        card(g, { id: F.prize }, cx, cy, { lit: SAVE.coll.includes(F.prize) });
        uiText(SAVE.coll.includes(F.prize) ? 'You hold this card.' : 'Win, and this card is yours.', cx, cy + CH + 14, { color: HY.dim });
        uiWrap(textOf(DEFS[F.prize]), cx, cy + CH + 26, 120, { color: CREAM }, 10);
        uiText(`Won ${SAVE.won[F.id] || 0}  ·  Lost ${SAVE.lost[F.id] || 0}`, cx, cy + CH + 62, { color: HY.dim });
      }
      footBar(locked ? why : F ? 'Sit down and play ' + F.name + '.' : say, 'ENTER Choose', { deny: Proto.t - this.deny < 0.4 ? this.deny : 0 });
    },
  };

  // ---------------------------------------------------------------- the rules, on one screen
  const RulesScr = {
    from: 'tpTitle',
    key(code) { if (code === 'Enter' || code === 'Escape' || code === 'Space') Proto.go(this.from, null, 'wipe'); },
    draw() {
      const g = UI.g;
      backdrop(-1, 'RULES', Proto.age, 300, { wordN: 8 });
      titleSlab('HOW TO PLAY', Proto.age, { n: 3 });
      const L = ['On your turn, play one card from your hand into any pot. Three of your cards fit in each pot.',
        'Every card that enters a pot adds 1 chip to it. The pots you fight over get bigger.',
        'FOLD a pot in place of playing: your cards there come back to your hand, and they take that pot\'s chips now.',
        'STAND when you are done. You take no more turns, and they can keep playing. The first to stand takes 1 chip.',
        'When both have stood, the higher total takes each pot\'s chips. Most chips wins.'];
      let y = 68;
      L.forEach((s, i) => { const k = back(Proto.age - 0.1 - i * 0.05, 0.3), x = 30 - (1 - k) * 300; num(g, i + 1, x, y - 9, 1, HOT[1]); y = uiWrap(s, x + 18, y, 330, { color: CREAM }, 11) + 7; });
      uiWrap('You hold 7 cards of your 12, or 8 if you play first, and draw no more. A fold is how you get cards back. Every plain card also has a knack of its own, written on the card.', 48, y + 2, 330, { color: HY.dim }, 11);
      ['blade', 'cup', 'leaf', 'stone'].forEach((s, i) => {
        const S = SUIT[s], k = back(Proto.age - 0.2 - i * 0.06, 0.3), x = 404 + (1 - k) * 260 - i * 4, yy = 60 + i * 62;
        slab(g, x + 4, yy + 4, 216, 52, 8, '#05040a'); slab(g, x, yy, 216, 52, 8, '#191213'); slab(g, x, yy, 40, 52, 8, S.col);
        icon(g, s, x + 14, yy + 18, 2, S.ink);
        txt(g, S.name.toUpperCase(), x + 50, yy + 6, 1, HOT[0], { outline: HOT[4] });
        uiWrap(S.text, x + 48, yy + 30, 160, { color: CREAM }, 10);
      });
      footBar('Come back to this page any time from the table.', 'ENTER Back');
    },
  };

  // ---------------------------------------------------------------- your deck: any 12 of your cards, 40 points or fewer
  const deckPts = d => d.reduce((s, id) => s + costOf(id), 0), deckOk = () => SAVE.deck.length === DECK_N && deckPts(SAVE.deck) <= DECK_PTS;
  const DeckScr = {
    deny: -9, flip: {},
    page: 0, pages() { return Math.max(1, Math.ceil(SAVE.coll.length / 24)); },
    turn(d) { const n = this.pages(); this.page = (this.page + d + n) % n; snd('uiMove'); },
    key(code) { if (code === 'ArrowRight') this.turn(1); if (code === 'ArrowLeft') this.turn(-1);
      if (code === 'KeyA') { for (const id in DEFS) if (!DEFS[id].from && !SAVE.coll.includes(id)) SAVE.coll.push(id); keep(); snd('ok'); }          // (for trying cards: every card at once)
      if (code === 'Enter' || code === 'Escape') { if (!deckOk()) { this.deny = Proto.t; snd('deny'); return; } keep(); Proto.go('tpTitle', null, 'wipe'); } },
    toggle(id) { const i = SAVE.deck.indexOf(id); if (i >= 0) SAVE.deck.splice(i, 1); else SAVE.deck.push(id); this.flip[id] = Proto.t; snd('dlSquare'); },
    draw() {
      const g = UI.g, d = SAVE.deck, pts = deckPts(d);
      backdrop(1, 'DECK', Proto.age, 260, { wordN: 8 });
      titleSlab('YOUR DECK', Proto.age, { n: 3 });
      TIP = null; HOVER = null;
      if (this.page >= this.pages()) this.page = 0;
      SAVE.coll.slice(this.page * 24, this.page * 24 + 24).forEach((id, i) => {
        const k = back(Proto.age - 0.08 - i * 0.02, 0.3), inD = d.includes(id), x = 26 + (i % 8) * 53, y0 = 66 + Math.floor(i / 8) * 80, pop = 1 - ease(Proto.t - (this.flip[id] || -9), 0.18);
        const y = y0 + (inD ? 0 : 8) - pop * 6 + (1 - k) * 200, ov = mouseIn(x, y0, CW, CH + 8);
        card(g, { id }, x, y, { dim: !inD, lit: inD, sel: ov });
        hit(x, y0, CW, CH + 8, () => {}, { click: () => this.toggle(id), id: 'dk' + id });
        if (ov) TIP = cardTip({ id }) + (inD ? '  ·  in your deck' : '  ·  left out');
      });
      if (HOVER) bigCard(HOVER, 484, 42, { tip: 'below', minY: 42 }); else { HOVID = null; uiWrap('Point at a card to read it.', 500, 150, 110, { color: HY.dim }, 10); }
      // the two counts, top right
      const bx = 252, by = 14, okN = d.length === DECK_N, okP = pts <= DECK_PTS;
      slab(g, bx + 4, by + 4, 196, 34, 10, '#05040a'); blade(g, bx, by, 196, 34, 10, 0, steel);
      uiText('CARDS', bx + 22, by + 13, { color: HOT[2] }); num(g, `${d.length}/${DECK_N}`, bx + 22, by + 16, 1, okN ? HOT[0] : '#ff8a7a');
      uiText('POINTS', bx + 104, by + 13, { color: HOT[2] }); num(g, `${pts}/${DECK_PTS}`, bx + 104, by + 16, 1, okP ? HOT[0] : '#ff8a7a');
      if (this.pages() > 1) { const px = 26, py = 306; button(g, px, py, 44, 16, 'BACK'); hit(px, py, 44, 16, () => {}, { click: () => this.turn(-1), id: 'pgL' }); button(g, px + 130, py, 44, 16, 'NEXT'); hit(px + 130, py, 44, 16, () => {}, { click: () => this.turn(1), id: 'pgR' }); uiText(`PAGE ${this.page + 1} OF ${this.pages()}`, px + 87, py + 11, { color: CREAM, align: 'center' }); }
      footBar(TIP || (deckOk() ? 'Click a card to take it out or put it in.' : `A deck is exactly ${DECK_N} cards, worth ${DECK_PTS} points or fewer.`), 'ARROWS Page   ENTER Done', { deny: Proto.t - this.deny < 0.4 ? this.deny : 0 });
    },
  };

  // ---------------------------------------------------------------- the table
  const POT_X = p => 14 + p * 158, POT_Y = 44, POT_W = 150, POT_H = 218;
  // The table, made once: a wooden rail with brass studs, and felt lit from over each pot and dark toward the rail. Each pot has a ring for its
  // chips and marked places for three cards a side; stitched lines part the pots.
  const TX = 6, TY = 36, TW = 484, TH = 234;
  let tablePic = null;
  function table() {
    if (tablePic) return tablePic;
    const WOOD = ['#1c120c', '#2a1a10', '#4a3222', '#6a4c32', '#8a6846'].map(rgb), FE = ['#071a11', '#0a2418', '#123622', '#16402a', '#1c5234', '#22643f', '#2c7a4c'].map(rgb), INKC = rgb(INK), BR = ['#fff2cc', '#ffc062', '#8a5a1c'].map(rgb), R = 9;
    const [c, g] = paint(TW, TH, (x, y) => {
      const dx = Math.min(x, TW - 1 - x), dy = Math.min(y, TH - 1 - y), d = Math.min(dx, dy);
      if (dx + dy < 3) return null; if (d === 0 || dx + dy === 3) return INKC;
      if (d < R) {
        const along = dy < dx, u = along ? x : y, grain = hash2(along ? x >> 4 : x, along ? y : y >> 4, 7), stud = u % 44, top = (along && y < R) || (!along && x < R);
        if (d >= 3 && d <= 5 && stud >= 21 && stud <= 23 && dx > 14 && dy > 14 || (d >= 3 && d <= 5 && dx >= 3 && dx <= 5 && dy >= 3 && dy <= 5)) return BR[d === 3 ? (stud === 21 ? 0 : 1) : d === 4 ? 1 : 2];
        if (d === R - 1) return WOOD[0]; if (d === 1) return WOOD[top ? 4 : 1];
        return ramp(WOOD, 0.5 + 0.3 * grain + (top ? 0.14 : 0) - (d - 2) * 0.035, x, y);
      }
      const ax = x + TX, ay = y + TY; let L = 0;
      for (let p = 0; p < 3; p++) { const ux = (ax - (POT_X(p) + 75)) / 92, uy = (ay - (POT_Y + 109)) / 128; L = Math.max(L, 1 - (ux * ux + uy * uy)); }
      let v = 0.2 + 0.62 * Math.max(0, L) - Math.max(0, 9 - (d - R)) * 0.035; if (hash2(x, y, 31) < 0.05) v += 0.14; if (hash2(x, y, 9) < 0.04) v -= 0.12;
      return ramp(FE, v, x, y);
    });
    const stitch = '#8a7a3a', mark = '#3c9060', lo = 'rgba(7,26,17,0.45)';
    for (const sx of [POT_X(1) - 4, POT_X(2) - 4]) for (let y = R + 6; y < TH - R - 6; y += 6) { g.fillStyle = stitch; g.fillRect(sx - TX, y, 1, 3); g.fillStyle = 'rgba(7,26,17,0.6)'; g.fillRect(sx - TX + 1, y + 1, 1, 3); }
    for (let p = 0; p < 3; p++) {
      const cx = POT_X(p) + 75 - TX, cy = POT_Y + 109 - TY;
      // the ring the chips sit in
      for (let a2 = 0; a2 < 360; a2 += 2) { const r2 = a2 * Math.PI / 180, px = Math.round(cx + Math.cos(r2) * 66), py = Math.round(cy + Math.sin(r2) * 36); g.fillStyle = a2 % 12 < 8 ? mark : 'rgba(0,0,0,0)'; g.fillRect(px, py, 1, 1); if (a2 % 12 < 8) { g.fillStyle = lo; g.fillRect(px, py + 1, 1, 1); } }
      for (const q of [0, 90, 180, 270]) { const r2 = q * Math.PI / 180, px = Math.round(cx + Math.cos(r2) * 66), py = Math.round(cy + Math.sin(r2) * 36); g.fillStyle = stitch; g.fillRect(px - 1, py - 1, 3, 3); g.fillStyle = '#ffc062'; g.fillRect(px, py, 1, 1); }
      // three places a side: sunk a little, with corner marks
      for (const pl of [1, 0]) for (let i = 0; i < SLOTS; i++) {
        const x = POT_X(p) + 7 + i * 46 - TX, y = POT_Y + (pl ? 7 : POT_H - CH - 7) - TY;
        g.fillStyle = lo; g.fillRect(x + 1, y + 1, CW - 2, CH - 2); g.fillStyle = mark;
        for (const [qx, qy, sx2, sy2] of [[x, y, 1, 1], [x + CW - 1, y, -1, 1], [x, y + CH - 1, 1, -1], [x + CW - 1, y + CH - 1, -1, -1]]) { g.fillRect(Math.min(qx, qx + sx2 * 5), qy, 6, 1); g.fillRect(qx, Math.min(qy, qy + sy2 * 5), 1, 6); }
      }
    }
    return (tablePic = c);
  }
  const felt = hot => (j, h) => (j === 0 ? FELT[4] : j === 1 ? FELT[3] : j >= h - 1 ? (hot ? HOT[1] : FELT[0]) : j >= h - 2 ? (hot ? HOT[2] : FELT[0]) : j >= h - 3 ? (hot ? HOT[3] : FELT[1]) : j < h / 2 ? FELT[2] : FELT[1]);
  // ---------------------------------------------------------------- the cup: eight at the table, three rounds, lose once and you are out
  // (2026-12-21, the user: "maybe even add a tournament for the card game". You and the seven who play in town. Each round you win pays a card
  // you do not have; taking the cup pays two more. The others' matches are played out by their own brains, off the table.)
  const duel = (A, B) => { const S = newGame(A.deck, B.deck, Math.random() < 0.5 ? 0 : 1); let n = 0; while (!S.over && n++ < 300) { const pl = S.turn; apply(S, pl, choose(S, pl, pl ? B : A)); advance(S); } return S.won[0] === S.won[1] ? (Math.random() < 0.5 ? 0 : 1) : S.won[0] > S.won[1] ? 0 : 1; };
  const unowned = () => Object.keys(DEFS).filter(id => DEFS[id].sig && !SAVE.coll.includes(id));
  const CupScr = {
    deny: -9, got: [], gotT: -9,
    fresh() { SAVE.cup = { rounds: [shuffle(['you'].concat(FOES.map(f => f.id)))], out: false, done: false, won: [] }; keep(); },
    name(id) { return id === 'you' ? 'YOU' : FOES.find(f => f.id === id).name.replace(/^THE /, ''); },
    mine() { const C = SAVE.cup, R = C.rounds[C.rounds.length - 1], i = R.indexOf('you'); return i < 0 ? null : R[i ^ 1]; },
    pay(n) { const got = []; for (let k = 0; k < n; k++) { const L = unowned(); if (!L.length) break; const id = L[Math.floor(Math.random() * L.length)]; SAVE.coll.push(id); SAVE.cup.won.push(id); got.push(id); } this.got = got; this.gotT = Proto.t; },
    // your match is over: play the rest of the round off the table, and set the next
    report(res) {
      const C = SAVE.cup, R = C.rounds[C.rounds.length - 1], next = [];
      for (let i = 0; i < R.length; i += 2) { const a = R[i], b = R[i + 1]; next.push(a === 'you' || b === 'you' ? (res === 'win' ? 'you' : a === 'you' ? b : a) : [a, b][duel(FOES.find(f => f.id === a), FOES.find(f => f.id === b))]); }
      if (res !== 'win') C.out = true;
      C.rounds.push(next);
      if (res === 'win') this.pay(next.length === 1 ? 3 : 1); else this.got = [];
      while (C.out && C.rounds[C.rounds.length - 1].length > 1) { const L = C.rounds[C.rounds.length - 1], nx = []; for (let i = 0; i < L.length; i += 2) nx.push([L[i], L[i + 1]][duel(FOES.find(f => f.id === L[i]), FOES.find(f => f.id === L[i + 1]))]); C.rounds.push(nx); }
      if (C.rounds[C.rounds.length - 1].length === 1) { C.done = true; if (res === 'win') SAVE.cups = (SAVE.cups || 0) + 1; }
      keep();
    },
    enter(a) { if (!SAVE.cup || (SAVE.cup.done && !(a && a.res))) this.fresh(); if (a && a.res) this.report(a.res); },
    key(code) {
      const C = SAVE.cup;
      if (code === 'Escape') { Proto.go('tpTitle', null, 'wipe'); return; }
      if (code === 'Enter' || code === 'Space') { if (C.done) { this.fresh(); this.got = []; snd('ok'); return; } if (!deckOk()) { this.deny = Proto.t; snd('deny'); return; } Proto.go('tpMatch', { foe: FOES.findIndex(f => f.id === this.mine()), cup: true }, 'flash'); }
    },
    draw() {
      const g = UI.g, C = SAVE.cup, age = Proto.age, t = Proto.t;
      backdrop(1, 'THE CUP', age, 250, { wordN: 7 });
      titleSlab('THE EMBER CUP', age, { n: 3 });
      const COLX = [24, 186, 348, 500], W0 = 132, H0 = 20, yOf = (r, i) => 76 + (i + 0.5) * (236 / (8 >> r)) - H0 / 2;
      for (let r = 0; r < 4; r++) { const n = 8 >> r, R = C.rounds[r];
        for (let i = 0; i < n; i++) {
          const id = R && R[i], k = back(age - 0.1 - r * 0.12 - i * 0.02, 0.3), x = COLX[r] + (1 - k) * 80, y = yOf(r, i), you = id === 'you', lost = id && C.rounds[r + 1] && !C.rounds[r + 1].includes(id), live = id && !lost && r === C.rounds.length - 1;
          if (r < 3) { g.fillStyle = id && !lost && C.rounds[r + 1] ? HOT[2] : '#3a2a2a'; const my = yOf(r + 1, i >> 1) + H0 / 2; g.fillRect(x + W0 - 6, y + H0 / 2, 18, 1); g.fillRect(x + W0 + 12, Math.min(y + H0 / 2, my), 1, Math.abs(my - y - H0 / 2) + 1); g.fillRect(x + W0 + 12, my, COLX[r + 1] - COLX[r] - W0 - 6, 1); }
          slab(g, x + 3, y + 3, W0, H0, 6, '#05040a'); slab(g, x, y, W0, H0, 6, !id ? '#191213' : you ? (lost ? '#3a1c10' : HOT[3]) : lost ? '#191213' : '#2c2022');
          if (live && you) { g.fillStyle = HOT[0]; g.fillRect(x + 4, y + H0 - 2, W0 - 12, 1); }
          if (id) uiText(this.name(id), x + 12, y + 13, { color: lost ? '#6a5a58' : you ? HOT[0] : CREAM });
          if (r === 3 && id) uiText(you ? 'THE CUP IS YOURS' : 'TAKES THE CUP', x + 4, y - 8, { color: you ? HOT[1] : HY.dim });
        } }
      ['ROUND ONE', 'ROUND TWO', 'THE LAST TABLE', ''].forEach((s, r) => small(g, s, COLX[r] + 4, 70, { color: HOT[2] }));
      // what the cup has paid you this time
      const foe = !C.done && this.mine();
      if (this.got.length) { const k = back(t - this.gotT - 0.2, 0.35); uiText(this.got.length > 1 ? 'THE CUP PAYS THREE CARDS' : 'A ROUND WON PAYS A CARD', 470, 232, { color: HOT[1] }); this.got.forEach((id, i) => { const x = 470 + i * 50, y = 238 + (1 - k) * 80; card(g, { id }, x, y, { lit: true }); if (mouseIn(x, y, CW, CH)) cardTip({ id }); }); }
      else if (C.out) uiWrap('Out. The cup starts again whenever you like.', 470, 240, 150, { color: HY.dim }, 10);
      if (HOVER) bigCard(HOVER, 330, 60, { tip: 'left' }); else HOVID = null; HOVER = null;
      footBar(C.done ? (C.out ? 'This cup is over.' : `You have taken the cup ${SAVE.cups} time${SAVE.cups > 1 ? 's' : ''}.`) : !deckOk() ? 'Your deck is not ready: fix it from the title first.' : `Your match: ${FOES.find(f => f.id === foe).name}. One game. Lose and you are out.`,
        C.done ? 'ENTER New cup   ESC Back' : 'ENTER Play   ESC Back', { deny: t - this.deny < 0.4 ? this.deny : 0 });
    },
  };

  const MatchScr = {
    G: null, foe: null, sel: null, foldAsk: -1, busy: false, log: [], token: 0, born: {}, struck: {}, chipT: [-9, -9, -9], endT: -1, turnT: 0, deny: -9,
    pos: {}, from: {}, pops: [], reveal: {}, seen: {}, late: [],
    enter(a) { if (a && a.foe != null) this.start(a.foe, a.cup); },
    start(i, cup) {
      this.cup = !!cup; this.leaveAsk = -9; this.foe = FOES[i]; this.fi = i; this.G = newGame(SAVE.deck, this.foe.deck, Math.random() < 0.5 ? 0 : 1); this.sel = null; this.foldAsk = -1; this.busy = false; this.log = []; this.token++; this.born = {}; this.struck = {}; this.endT = -1; this.turnT = Proto.t; this.prize = null; this.pos = {}; this.from = {}; this.pops = []; this.reveal = {}; this.seen = {}; this.countEnd = 0;
      this.say(-1, this.G.turn === 0 ? `You play first, so you hold ${HAND_N + RULES.firstExtra} cards.` : `${this.foe.name} plays first, and holds ${HAND_N + RULES.firstExtra} cards.`);
      if (this.G.turn === 1) this.theirs();
    },
    say(pl, text) { this.log.unshift([pl, text]); this.log.length = Math.min(this.log.length, 5); },
    mine() { return this.G && !this.G.over && this.G.turn === 0 && !this.busy; },
    act(pl, a) {
      const G = this.G, was = G.pots.map(P => P.chips), open0 = G.pots.map(P => P.open), turn0 = G.turn; this.sel = null; this.foldAsk = -1;
      const mover = a.t === 'play' ? G.hands[pl][a.i] : a.t === 'move' ? G.pots[a.p].sides[pl][a.i] : null, v0 = {};
      for (const P of G.pots) for (const side of P.sides) for (const c of side) v0[c.uid] = c.v;
      if (mover && this.pos[mover.uid]) this.from[mover.uid] = this.pos[mover.uid];
      this.say(pl, apply(G, pl, a));
      // numbers that rise off what changed: a cut, a lift, chips going in
      G.pots.forEach((P, p) => { P.sides.forEach((side, w) => side.forEach((c, i) => { const d = c.v - (v0[c.uid] == null ? c.v : v0[c.uid]); if (d && !(mover && c.uid === mover.uid)) { const q = this.slot(p, w, i); this.pops.push({ x: q[0] + CW / 2, y: q[1] + 18, s: (d > 0 ? '+' : '') + d, col: d > 0 ? '#9af0b4' : '#ff8a7a', t0: Proto.t + 0.22 }); } }));
        if (P.chips > was[p] && P.open) this.pops.push({ x: POT_X(p) + 100, y: POT_Y + 104 + sy(POT_X(p) + 100), s: '+' + (P.chips - was[p]), col: HOT[0], t0: Proto.t + 0.2 }); });
      if (G.last) this.born[G.last] = this.born[G.last] && a.t === 'stand' ? this.born[G.last] : Proto.t; if (a.t === 'stand' || a.t === 'fold') G.last = 0;
      for (const u of G.hits) this.struck[u] = Proto.t;
      G.pots.forEach((P, p) => { if (P.chips !== was[p]) this.chipT[p] = Proto.t; });
      snd(a.t === 'fold' ? 'uiBack' : a.t === 'stand' ? 'dlSquare' : 'dlLay'); if (a.t === 'play' || a.t === 'move') { snd('dlChips'); const p = a.t === 'move' ? a.to : a.p; Sparks.burst(POT_X(p) + 75, POT_Y + 108 + sy(POT_X(p) + 75), 8, pl ? -1 : 1); }
      for (const [who, tx] of advance(G)) this.say(who, tx);
      if (G.turn !== turn0) this.turnT = Proto.t;
      if (G.over) { let n = 0; G.pots.forEach((P, p) => { if (open0[p] && P.folded == null) this.reveal[p] = Proto.t + 0.7 + 0.65 * n++; }); this.countEnd = Proto.t + 0.7 + 0.65 * n; }
      if (G.over) { this.busy = true; this.finish(); } else if (G.turn === 1) this.theirs();
    },
    theirs() { this.busy = true; const k = this.token; Proto.after(0.95, () => { if (k !== this.token) return; this.busy = false; const G = this.G; if (G && !G.over && G.turn === 1) this.act(1, choose(G, 1, this.foe)); }); },
    finish() {
      const G = this.G, a = G.won[0], b = G.won[1], F = this.foe; this.res = a > b ? 'win' : a < b ? 'lose' : 'draw'; this.endT = (this.countEnd || Proto.t) + 0.9;
      if (this.res === 'win') { SAVE.won[F.id] = (SAVE.won[F.id] || 0) + 1; if (!SAVE.coll.includes(F.prize)) { SAVE.coll.push(F.prize); this.prize = F.prize; } }
      if (this.res === 'lose') SAVE.lost[F.id] = (SAVE.lost[F.id] || 0) + 1;
      keep(); const k = this.token; Proto.after(this.endT - Proto.t, () => { if (k === this.token) snd(this.res === 'lose' ? 'lose' : 'win'); });
    },
    // where a card's slot is on the sheet (the table is tilted)
    slot(p, pl, i) { const x = POT_X(p) + 7 + i * 46; return [x, POT_Y + (pl ? 7 : POT_H - CH - 7) + sy(x + CW / 2)]; },
    // a pot counted at the end shows as open until its turn comes
    shut(p) { return !this.G.pots[p].open && !(this.reveal[p] != null && Proto.t < this.reveal[p]); },
    // the score as the table shows it: chips from pots not yet counted are still on the felt
    shown(w) { const G = this.G; let s = G.won[w]; G.pots.forEach((P, p) => { if (!P.open && !this.shut(p)) s -= P.winner === w ? (P.took == null ? P.chips : P.took) : P.winner === -1 ? Math.floor(P.chips / 2) : 0; }); return s; },
    ended() { return this.G && this.G.over && this.endT >= 0 && Proto.t >= this.endT; },
    quit() { this.token++; if (this.cup) Proto.go('tpCup', { res: this.res && this.ended() ? this.res : 'lose' }, 'wipe'); else Proto.go('tpTitle', null, 'wipe'); },
    pick(s) { if (!this.mine()) return; this.foldAsk = -1; const same = this.sel && this.sel.t === s.t && this.sel.i === s.i && this.sel.p === s.p; this.sel = same ? null : s; snd('uiMove'); },
    actFor(p) { const S = this.sel, P = this.G.pots[p]; if (!this.mine() || !S || !P.open || P.sides[0].length >= SLOTS) return null; return S.t === 'hand' ? { t: 'play', i: S.i, p } : S.p !== p && !blocked(this.G, 0, p) ? { t: 'move', p: S.p, i: S.i, to: p } : null; },
    key(code) {
      if (this.ended()) { if (this.cup) { if (code === 'Enter' || code === 'Space' || code === 'Escape') this.quit(); } else if (code === 'Enter' || code === 'Space') this.start(this.fi); else if (code === 'Escape') this.quit(); return; }
      if (code === 'Escape') { if (this.sel || this.foldAsk >= 0) { this.sel = null; this.foldAsk = -1; snd('uiBack'); } else if (this.cup && Proto.t - (this.leaveAsk || -9) > 3) { this.leaveAsk = Proto.t; this.deny = Proto.t; snd('deny'); } else this.quit(); return; }
      if (code === 'KeyR') { RulesScr.from = 'tpMatch'; Proto.go('tpRules', null, 'cut'); return; }
      if (code === 'KeyM') { TP.music = !TP.music; return; }
      if (!this.mine()) return;
      const n = this.G.hands[0].length;
      if ((code === 'ArrowLeft' || code === 'ArrowRight') && n) { const i = this.sel && this.sel.t === 'hand' ? this.sel.i : code === 'ArrowRight' ? -1 : 0; this.sel = { t: 'hand', i: (i + (code === 'ArrowRight' ? 1 : -1) + n) % n }; this.foldAsk = -1; snd('uiMove'); }
      else if (/^Digit[123]$/.test(code)) { const a = this.actFor(+code.slice(5) - 1); if (a) this.act(0, a); else { this.deny = Proto.t; snd('deny'); } }
      else if (code === 'KeyS') this.act(0, { t: 'stand' });
    },
    clickFold(p) { if (!this.mine()) return; this.sel = null; if (this.foldAsk !== p) { this.foldAsk = p; snd('uiMove'); return; } this.act(0, { t: 'fold', p }); },
    drawPot(p) {
      const g = TG, G = this.G, P = G.pots[p], x = POT_X(p), y = POT_Y, t = Proto.t, mine = this.mine(), a = total(P, 0), b = total(P, 1), act = this.actFor(p), over = overT(x, y, POT_W, POT_H), shut = this.shut(p);
      const inK = back(Proto.age - 0.05, 0.3), yo = Math.round((1 - inK) * 260);
      if (act) { g.fillStyle = over ? 'rgba(255,192,98,0.16)' : 'rgba(90,164,122,0.14)'; g.fillRect(x - 2, y - 2 + yo, POT_W + 4, POT_H + 4); }
      if (act) { g.fillStyle = over ? HOT[0] : HOT[2]; const pulse = Math.sin(t * 6) > 0 ? 1 : 0; g.fillRect(x - 3 - pulse, y - 2 + yo, 1, POT_H + 4); g.fillRect(x + POT_W + 2 + pulse, y - 2 + yo, 1, POT_H + 4); g.fillRect(x - 3, y - 3 + yo - pulse, POT_W + 6, 1); g.fillRect(x - 3, y + POT_H + 2 + yo + pulse, POT_W + 6, 1); hit(x, y + sy(x + 75), POT_W, POT_H, () => {}, { click: () => this.act(0, act), id: 'pot' + p }); }
      // who leads this pot shows on their edge of the felt
      if (P.open && a !== b) { const k2 = 0.6 + 0.4 * Math.sin(t * 4 + p); g.globalAlpha = k2; g.fillStyle = a > b ? HOT[2] : '#e05a4a'; if (a > b) g.fillRect(x + 6, y + POT_H + yo, POT_W - 12, 2); else g.fillRect(x + 6, y - 2 + yo, POT_W - 12, 2); g.globalAlpha = 1; }
      // the two rows of three
      for (const pl of [1, 0]) for (let i = 0; i < SLOTS; i++) {
        const c = P.sides[pl][i], cx = x + 7 + i * 46, cy0 = y + (pl ? 7 : POT_H - CH - 7) + yo;
        if (!c) continue;
        const age = t - (this.born[c.uid] || -9), k = back(age, 0.28), hitA = t - (this.struck[c.uid] || -9), shake = hitA > 0.2 && hitA < 0.55 ? Math.round(Math.sin(hitA * 60) * 3 * (1 - (hitA - 0.2) / 0.35)) : 0;
        const leafgo = pl === 0 && mine && P.open && movesLeft(c) > 0 && !blocked(this.G, 0, p) && !(this.from[c.uid] && t - (this.born[c.uid] || -9) < 0.3), sel = leafgo && this.sel && this.sel.t === 'leaf' && this.sel.p === p && this.sel.i === i, ov = overT(cx, cy0, CW, CH);
        const cy = cy0 - (sel ? 6 : leafgo && ov ? 3 : 0), F = this.from[c.uid], dimmed = shut && P.folded == null && P.winner !== pl && P.winner !== -1;
        this.pos[c.uid] = [cx, cy0 + sy(cx + CW / 2)];
        // just played: it flies in from where it was (your hand, their hand, or the pot it left), over everything
        if (F && age < 0.3) { const u = ease(age, 0.3), to = this.pos[c.uid]; this.late.push(() => card(UI.g, c, F[0] + (to[0] - F[0]) * u, F[1] + (to[1] - F[1]) * u - Math.sin(u * Math.PI) * 16, { lit: true })); continue; }
        if (F && !this.seen['c' + c.uid + ':' + this.born[c.uid]]) { this.seen['c' + c.uid + ':' + this.born[c.uid]] = 1; Sparks.burst(cx + CW / 2, cy0 + CH - 4 + sy(cx + CW / 2), 7, pl ? -1 : 1); }
        const land = F ? age - 0.3 : 9, squash = land >= 0 && land < 0.12 ? 2 : 0;
        card(g, c, cx + shake, cy + squash, { sel, lit: leafgo, dim: dimmed });
        // cut: a white-hot slash across it
        if (hitA > 0.2 && hitA < 0.5) { const u = (hitA - 0.2) / 0.3; for (let i = 0; i < CW + 10; i++) { const q = i / (CW + 10); if (q > u * 1.6 || q < u * 1.6 - 0.8) continue; g.fillStyle = HOT[0]; g.fillRect(cx - 5 + i, Math.round(cy + CH - 6 - q * (CH - 12)), 1, 2); g.fillStyle = HOT[2]; g.fillRect(cx - 5 + i, Math.round(cy + CH - 4 - q * (CH - 12)), 1, 1); } }
        if (ov) TIP = cardTip(c) + (leafgo ? '  ·  Click to move it.' : '');
        if (leafgo) hit(cx, cy0 + sy(cx + CW / 2), CW, CH, () => {}, { click: () => this.pick({ t: 'leaf', p, i }), id: 'leaf' + c.uid });
      }
      // the middle: their total, the chips, yours
      const tot = (label, v, lead, yy, xx) => { slab(g, xx + 2, yy + 2, 64, 15, 4, '#05040a'); if (lead) blade(g, xx, yy, 64, 15, 4, 0, steel); else slab(g, xx, yy, 64, 15, 4, '#191213'); small(g, label, xx + 9, yy + 10, { color: lead ? HOT[1] : HY.dim }); num(g, v, xx + 58, yy + 2, 1, lead ? HOT[0] : '#cbb9a6', { align: 'right' }); };
      tot('THEM', b, b > a, y + 68 + yo, x + 44); tot('YOU', a, a > b, y + POT_H - 82 + yo, x + (mine && P.open && P.sides[0].length ? 14 : 44));
      const pop = 1 - ease(t - this.chipT[p], 0.2), n = Math.min(P.chips, 15), sx = x + 44, sb = y + 128 + yo;
      for (let i = 0; i < n; i++) { const col = [['#f0ece0', '#a8a296'], ['#c45050', '#6e1420'], ['#3c9060', '#16402a']][(i * 7 + p) % 3], cxx = sx + 3 - Math.floor(i / 5) * 12, cyy = sb - (i % 5) * 3 - (i === P.chips - 1 ? Math.round(pop * 5) : 0); g.fillStyle = INK; g.fillRect(cxx - 1, cyy - 1, 13, 4); g.fillStyle = col[0]; g.fillRect(cxx, cyy, 11, 2); g.fillStyle = col[1]; g.fillRect(cxx, cyy + 2, 11, 1); g.fillStyle = col[1]; g.fillRect(cxx + 2, cyy, 2, 2); g.fillRect(cxx + 7, cyy, 2, 2); }
      num(g, P.chips, x + 68, y + 100 - Math.round(pop * 6) + yo, 2, pop > 0.05 ? HOT[0] : CREAM); small(g, 'CHIPS', x + 68, y + 132 + yo, { color: HY.dim });
      // fold: beside your total, asked twice
      if (mine && P.open && P.sides[0].length) {
        const fx = x + 84, fy = y + POT_H - 83, ask = this.foldAsk === p, ov = overT(fx, fy, 56, 17);
        button(g, fx, fy, 56, 17, ask ? 'SURE?' : 'FOLD', { over: ov, red: ask });
        hit(fx, fy + sy(fx + 28), 56, 17, () => {}, { click: () => this.clickFold(p), id: 'fold' + p });
        if (ov || ask) TIP = `Fold the ${POTNAME[p]} pot: your ${P.sides[0].length} card${P.sides[0].length > 1 ? 's' : ''} there come back to your hand, and they take its ${P.chips} chips now.` + (ask ? ' Click again to fold.' : '');
      }
      // what the chosen card would leave here
      if (act && over) {
        const T = clone(G); apply(T, 0, act); const Q = T.pots[p], s = `${total(Q, 0)} V ${total(Q, 1)}`;
        slab(g, x + 30, y + 96, 96, 24, 8, '#05040a'); blade(g, x + 26, y + 92, 96, 24, 8, 8, steel); txt(g, s, x + 74, y + 97, 1, HOT[0], { outline: HOT[4], align: 'center' });
        TIP = `Play it here: you would have ${total(Q, 0)} against ${total(Q, 1)}, for ${Q.chips} chips.`;
      }
      // shut: whose it was
      if (shut) {
        const rv = this.reveal[p], ra = rv == null ? 9 : t - rv;
        if (rv != null && !this.seen[p]) { this.seen[p] = 1; snd(P.winner === 0 ? 'dlChips' : 'dlTable'); snd('cardIn'); Sparks.burst(x + 75, y + 108 + sy(x + 75), P.winner === 0 ? 22 : 8, P.winner === 1 ? -1 : 1); }
        for (let j = 0; j < POT_H + 4; j += 2) { g.fillStyle = 'rgba(11,8,9,0.5)'; g.fillRect(x - 2, y - 2 + j, POT_W + 4, 1); }
        const w = P.winner === -1 ? 'SPLIT' : P.winner === 0 ? 'YOURS' : 'THEIRS', T = bigText(w, 2, P.winner === 0 ? HOT[0] : P.winner === 1 ? '#ff8a7a' : CREAM, { outline: INK, ow: 2, shear: -0.12 });
        const drop = Math.round((1 - back(ra, 0.22, 2.2)) * -40);
        slab(g, x + 14, y + 92 + drop, POT_W - 28, 34, 8, '#05040a'); if (P.winner === 0) blade(g, x + 14, y + 123 + drop, POT_W - 28, 3, 0, 0, j => [HOT[3], HOT[2], HOT[1]][j]); drawT(g, T, x + 75 - T.tw / 2, y + 96 + drop);
        if (P.folded != null) small(g, P.folded === 0 ? 'YOU FOLDED' : 'THEY FOLDED', x + 75, y + 140, { color: HY.dim, align: 'center' });
      }
    },
    draw() {
      const g = UI.g, G = this.G, F = this.foe, t = Proto.t, mine = this.mine();
      if (!G) return;
      TIP = null; HOVER = null;
      backdrop(-1, 'THREE POTS', Proto.age, 60, { wordN: 7, foot: false });
      const tw = titleSlab(F.name, Proto.age, { n: 2 });
      // their hand, face up if they play that way
      G.hands[1].forEach((c, i) => { const x = tw + 6 + i * 20, y = 12; this.pos[c.uid] = [x - 12, y - 10]; mini(g, c, x, y, !F.open); if (F.open && mouseIn(x, y, 18, 24)) TIP = cardTip(c) + '  ·  in his hand'; });
      if (G.stood[1]) uiText('STOOD', tw + 10 + G.hands[1].length * 20, 28, { color: HOT[2] });
      // the score, top right
      const sc = (label, v, x, hot) => { slab(g, x + 3, 13, 96, 26, 8, '#05040a'); if (hot) blade(g, x, 10, 96, 26, 8, 0, steel); else slab(g, x, 10, 96, 26, 8, '#191213'); uiText(label, x + 18, 27, { color: hot ? HOT[1] : HY.dim }); num(g, v, x + 86, 12, 2, hot ? HOT[0] : '#cbb9a6', { align: 'right' }); };
      const s0 = this.shown(0), s1 = this.shown(1); sc('THEM', s1, 424, s1 > s0); sc('YOU', s0, 530, s0 > s1);
      { const pool = G.pots.reduce((n2, P2, p2) => n2 + (this.shut(p2) ? 0 : P2.chips), 0), all = Math.max(1, s0 + s1 + pool), bx = 430, bw = 196, by = 39, w1 = Math.round(bw * s1 / all), w0 = Math.round(bw * s0 / all);
        g.fillStyle = '#05040a'; g.fillRect(bx - 1, by - 1, bw + 2, 5); g.fillStyle = '#2a1e1c'; g.fillRect(bx, by, bw, 3); g.fillStyle = '#3c9060'; g.fillRect(bx, by, w1, 3); g.fillStyle = '#5aa47a'; g.fillRect(bx, by, w1, 1);
        g.fillStyle = HOT[2]; g.fillRect(bx + bw - w0, by, w0, 3); g.fillStyle = HOT[0]; g.fillRect(bx + bw - w0, by, w0, 1); g.fillStyle = CREAM; g.fillRect(bx + (bw >> 1), by - 2, 1, 7);
        if (mouseIn(bx, by - 4, bw, 12)) TIP = `Chips: they hold ${s1}, you hold ${s0}, and ${pool} are still on the table. Past the middle mark wins.`; }
      // the table, tilted
      TG.clearRect(0, 0, W, H); this.late = [];
      { const yo = Math.round((1 - back(Proto.age - 0.05, 0.3)) * 260); TG.fillStyle = 'rgba(5,4,10,0.6)'; TG.fillRect(TX + 5, TY + 7 + yo, TW, TH); TG.drawImage(table(), TX, TY + yo); }
      for (let p = 0; p < 3; p++) this.drawPot(p);
      shearBlit(TC, TILT, PIV, g, 0, 496);
      // the Dealer himself, by his table (the other players have no bodies yet)
      const body = F.id === 'dealer' && dealerPic();
      if (body) dealerPosed(g, 524 + (1 - back(Proto.age - 0.3, 0.3)) * 200, 150 + (Math.sin(t * 2.2) > 0.3 ? 1 : 0), 3);
      // whose turn, and what has happened
      const yours = G.turn === 0 && !G.over, k = back(t - this.turnT, 0.3), tx = 492 + (1 - k) * 160; if (G.over && !this.ended() && this.countEnd) TIP = TIP || 'Both have stood. The pots are counted, one at a time.';
      slab(g, tx + 4, 52, 150, 26, 10, '#05040a'); if (yours) blade(g, tx, 48, 150, 26, 10, 10, steel); else slab(g, tx, 48, 150, 26, 10, '#191213', 10);
      txt(g, G.over ? 'GAME OVER' : yours ? 'YOUR TURN' : 'THEIR TURN', tx + 18, 55, 1, yours ? HOT[0] : '#cbb9a6', { outline: yours ? HOT[4] : COAL[0] });
      if (!yours && !G.over) for (let i = 0; i < 3; i++) { g.fillStyle = Math.floor(t * 5) % 4 === i ? HOT[1] : '#5a4640'; g.fillRect(tx + 118 + i * 7, 60 - (Math.floor(t * 5) % 4 === i ? 2 : 0), 3, 3); }
      let ly = 96;
      this.log.slice(0, body ? 2 : 5).forEach(([pl, tx2], i) => {
        const who = pl === 0 ? 'YOU' : pl === 1 ? 'THEM' : '';
        g.fillStyle = pl === 0 ? HOT[2] : pl === 1 ? FELT[4] : '#3a2a26'; g.fillRect(492, ly - 8, 2, 8);
        if (who) uiText(who, 498, ly, { color: i ? HY.dim : pl === 0 ? HOT[1] : '#9af0b4' });
        ly = uiWrap(tx2, 498, ly + (who ? 10 : 0), 136, { color: i ? HY.dim : CREAM }, 10) + 6;
      });
      // stand, and the rules
      button(g, 496, 272, 136, 24, 'STAND', { n: 1, hot: mine, off: !mine }); if (mine) { hit(496, 272, 136, 24, () => {}, { click: () => this.act(0, { t: 'stand' }), id: 'stand' }); if (mouseIn(496, 272, 136, 24)) TIP = 'Stand: you take no more turns. They can keep playing, and then the pots are counted.'; }
      button(g, 496, 300, 136, 18, 'RULES'); hit(496, 300, 136, 18, () => {}, { click: () => this.key('KeyR'), id: 'rules' });
      // your hand, flat and level
      const hand = G.hands[0], step = Math.min(46, Math.floor(470 / Math.max(1, hand.length))), x0 = Math.round(PIV - (step * (hand.length - 1) + CW) / 2);
      hand.forEach((c, i) => {
        const x = x0 + i * step, sel = this.sel && this.sel.t === 'hand' && this.sel.i === i, ov = mouseIn(x, 264, step, 60), inK = back(Proto.age - 0.25 - i * 0.04, 0.3);
        this.pos[c.uid] = [x, 268];
        card(g, c, x, 268 - (sel ? 9 : ov && mine ? 4 : 0) + (1 - inK) * 90, { sel, dim: !mine && !G.over });
        if (mine) hit(x, 264, i === hand.length - 1 ? CW : step, 60, () => {}, { click: () => this.pick({ t: 'hand', i }), id: 'hand' + c.uid });
        if (ov) TIP = cardTip(c);
      });
      if (!hand.length) uiText('No cards in hand.', PIV, 296, { color: HY.dim, align: 'center' });
      const hint = G.over ? '' : !mine ? (G.stood[0] ? 'You have stood. They may keep playing.' : 'Wait for their move.') : this.sel ? 'Now click a lit pot. Point at one to see what it would leave.'
        : 'Click a card, then a pot. Or move a Leaf of yours, fold a pot, or stand.' + (G.stood[1] ? ' They have stood: nothing you play can be answered.' : '');
      { const big = HOVER || (this.sel && this.sel.t === 'hand' && G.hands[0][this.sel.i]); if (big && !this.ended()) bigCard(big, 496, 78, { tip: 'left' }); else HOVID = null; }
      for (const f of this.late) f();
      this.pops = this.pops.filter(q => t - q.t0 < 0.9);
      for (const q of this.pops) { const u = t - q.t0; if (u < 0 || (u > 0.7 && Math.floor(u * 30) % 2)) continue; const k = back(u, 0.18, 2.4); txt(g, q.s, q.x, q.y - Math.round(k * 10 + u * 12), u < 0.12 ? 2 : 1, q.col, { outline: INK, align: 'center' }); }
      if (Proto.age > 0.15 && Proto.age < 1.15 && !(Proto.age > 0.95 && Math.floor(Proto.age * 30) % 2)) { slab(g, 150, 122, 190, 52, 16, '#05040a'); blade(g, 146, 118, 190, 52, 16, 16, steel); popWord(g, 'DEAL', 176, 126, 3, Proto.age - 0.15, HOT[0], null, { outline: HOT[4] }); }
      footBar(this.cup && t - (this.leaveAsk || -9) < 3 ? 'Leaving now counts as a loss, and you are out of the cup. ESC again to leave.' : TIP || hint, `M Music ${TP.music ? 'on' : 'off'}   ESC ${this.cup ? 'Leave' : 'Quit'}`, { deny: t - this.deny < 0.4 ? this.deny : 0 });
      if (this.ended()) this.drawEnd();
    },
    drawEnd() {
      const g = UI.g, G = this.G, F = this.foe, age = Proto.t - this.endT, k = back(age, 0.3), res = this.res;
      g.fillStyle = `rgba(11,8,9,${0.78 * ease(age, 0.2)})`; g.fillRect(0, 0, W, H);
      const x = 100 - (1 - k) * 500, y = 62, w = 440, h = 226;
      slab(g, x + 6, y + 6, w, h, 16, '#05040a'); slab(g, x, y, w, h, 16, '#191213'); blade(g, x, y + h - 4, w - 0, 4, 0, 0, (j) => [HOT[3], HOT[2], HOT[1], HOT[0]][j]);
      popWord(g, res === 'win' ? 'THE POTS ARE YOURS' : res === 'lose' ? F.name + ' TAKES IT' : 'A SPLIT TABLE', x + 34, y + 14, 2, age - 0.1, res === 'lose' ? '#ff8a7a' : HOT[0], null, { outline: HOT[4] });
      uiText('YOU', x + 40, y + 62, { color: HOT[1] }); num(g, G.won[0], x + 40, y + 66, 4, HOT[0], { ow: 2 });
      uiText(F.name, x + 140, y + 62, { color: HY.dim }); num(g, G.won[1], x + 140, y + 66, 4, '#cbb9a6', { ow: 2 });
      G.pots.forEach((P, p) => uiText(`${POTNAME[p][0].toUpperCase() + POTNAME[p].slice(1)} pot, ${P.chips} chips: ${P.winner === -1 ? 'split' : P.winner === 0 ? 'yours' : 'theirs'}${P.folded != null ? ' (folded)' : ''}${P.winner >= 0 && P.took > P.chips ? ', +1 gleaned' : ''}`, x + 36, y + 130 + p * 11, { color: P.winner === 0 ? CREAM : HY.dim }));
      if (RULES.standFirst && G.firstStand != null) uiText(`First to stand, ${RULES.standFirst} chip: ${G.firstStand === 0 ? 'yours' : 'theirs'}`, x + 36, y + 163, { color: G.firstStand === 0 ? CREAM : HY.dim });
      if (this.prize) {
        const D = DEFS[this.prize], cx = x + 250, cy = y + 58 - (1 - back(age - 0.4, 0.3)) * 60; if (age > 0.4) { card(g, { id: this.prize }, cx, cy, { lit: true });
          uiText('YOU WON A CARD', cx + 54, cy + 10, { color: HOT[1] }); uiWrap(`${D.name}. ${textOf(D)} Put it in your deck from the title.`, cx + 54, cy + 22, 124, { color: CREAM }, 10); }
        if (F.id === 'dealer') uiWrap('The town will play you now, and the cup is open.', x + 250, y + 150, 176, { color: HY.dim }, 10);
      }
      const b1 = [x + 30, y + h - 44, 150, 26], b2 = [x + 196, y + h - 44, 110, 26];
      if (this.cup) { button(g, ...b1, res === 'win' ? 'ON TO THE NEXT' : 'BACK TO THE CUP', { hot: true }); hit(...b1, () => {}, { click: () => this.quit(), id: 'again' }); }
      else { button(g, ...b1, 'PLAY AGAIN', { hot: !mouseIn(...b2) }); hit(...b1, () => {}, { click: () => this.start(this.fi), id: 'again' });
      button(g, ...b2, 'BACK'); hit(...b2, () => {}, { click: () => this.quit(), id: 'endback' }); }
    },
  };

  // ---- the four edges side by side, to choose from. Open with ?frames on the page's address, or F on the title. 1-4 picks one and goes back.
  // The five drawn frames side by side (tools/cardframe.js). Five cards are wider than the game's sheet, so this one screen draws on a sheet of
  // its own, laid over the page. 1-5 picks a frame for the game, C turns the colour through the four suits, ENTER goes back.
  const FramesScr = {
    tint: 0, c: null,
    leave() { if (this.c) this.c.style.display = 'none'; Proto.go('tpTitle', null, 'wipe'); },
    key(code) {
      if (code === 'KeyC' || code === 'ArrowRight') { this.tint = (this.tint + 1) % 5; return; } if (code === 'ArrowLeft') { this.tint = (this.tint + 4) % 5; return; }
      const n = +code.replace('Digit', ''); if (/^Digit/.test(code) && n >= 1 && n <= 3) { FRAME = [8, 13, 14][n - 1]; snd('ok'); this.leave(); return; }
      if (code === 'Enter' || code === 'Escape') this.leave();
    },
    draw() {
      backdrop(-1, 'EDGE', Proto.age, 300, { wordN: 8 });
      if (!this.c) { const c = this.c = document.createElement('canvas'); c.width = 870; c.height = 330; c.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;object-fit:contain;image-rendering:pixelated;z-index:5;pointer-events:none;background:#0c080a'; document.body.appendChild(c); }
      const c = this.c, g = c.getContext('2d'), save = UI.g, suits = [null, 'cup', 'blade', 'leaf', 'stone'], ids = ['xDealer', 'xGrinder', 'xMason'];
      c.style.display = Proto.name === 'tpFrames' ? 'block' : 'none'; g.imageSmoothingEnabled = false; g.fillStyle = '#0c080a'; g.fillRect(0, 0, c.width, c.height);
      UI.g = g;
      try {
        small(g, 'THE TWO YOU PICKED, AND THE TWO MADE ONE', 20, 16, { color: HOT[1] });
        small(g, this.tint ? `ALL IN ${suits[this.tint].toUpperCase()}` : 'EACH IN ITS OWN SUIT', 850, 16, { color: CREAM, align: 'right' });
        [8, 13, 14, 14, 14].forEach((f, i) => { const x = 27 + i * 170, y = 70; bigCard({ id: ids[i < 3 ? 0 : i - 2] }, x, y, { frame: f, still: true, tint: suits[this.tint] }); if (i < 3) { num(g, i + 1, x + 2, y + BH + 22, 2, HOT[i === 2 ? 0 : 2]); small(g, FRAMES[f], x + 24, y + BH + 34, { color: CREAM }); } else small(g, 'THE SAME, ANOTHER SUIT', x + 2, y + BH + 34, { color: HY.dim }); });
        small(g, 'Press 1 to 3 to use that frame in the game.   C changes the colour.   ENTER goes back.', 20, 322, { color: HY.dim });
      } finally { UI.g = save; }
    },
  };
  Proto.add('tpFrames', FramesScr);
  Proto.add('tpTitle', TitleScr); Proto.add('tpRules', RulesScr); Proto.add('tpDeck', DeckScr); Proto.add('tpCup', CupScr); Proto.add('tpMatch', MatchScr);
  return { sim, RULES, KNACK, FX, KEYWORD, legal, choose, cup: CupScr, FOES, DEFS, get save() { return SAVE; }, reset() { SAVE = fresh(); keep(); }, match: MatchScr, bigCard, bigArt, pose(id, name) { TP_POSE[id] = name; delete arts[id]; return bigArt(id); }, ACT, music: true, song: 'cards' };
})();

// ---------------------------------------------------------------- start (the concept's own boot, tools/proto/boot.js, cut down)
if (typeof boot === 'function') window.removeEventListener('load', boot);
if (typeof Store !== 'undefined') Store.canWrite = false;
window.addEventListener('load', () => {
  try { Store.load(); Bank.load(); applyArts(); } catch (e) {}
  App.canvas = document.getElementById('game'); App.ctx = App.canvas.getContext('2d');
  view.s = 1; view.ox = 0; view.oy = 0; App.noHud = true; App.live = true; Proto.canvas = App.canvas;
  addEventListener('keydown', e => { try { Sfx.start(); } catch (x) {} if (e.repeat) return; if (/^(Arrow|Space|Enter|Escape|Tab|Key|Digit|Backspace)/.test(e.code)) e.preventDefault(); Proto.key(e.code); });
  addEventListener('mousedown', () => { try { Sfx.start(); } catch (x) {} });
  const toSheet = e => { const r = App.canvas.getBoundingClientRect(), s = Math.min(r.width / 1280, r.height / 720), ox = (r.width - 1280 * s) / 2, oy = (r.height - 720 * s) / 2; return [(e.clientX - r.left - ox) / s / 2, (e.clientY - r.top - oy) / s / 2]; };
  App.canvas.addEventListener('mousemove', e => { [Mouse.x, Mouse.y] = toSheet(e); const h = hitAt(Mouse.x, Mouse.y); if (h && h.id !== Mouse.hoverId && !Proto.trans) h.to(); Mouse.hoverId = h ? h.id : null; });
  App.canvas.addEventListener('mouseleave', () => { Mouse.x = Mouse.y = -99; Mouse.hoverId = null; });
  App.canvas.addEventListener('click', e => { [Mouse.x, Mouse.y] = toSheet(e); const h = hitAt(Mouse.x, Mouse.y); if (!h || Proto.trans) return; if (h.id !== Mouse.hoverId) h.to(); Mouse.hoverId = h.id; (h.click || (() => Proto.key('Enter')))(); });
  App.canvas.addEventListener('contextmenu', e => { e.preventDefault(); Proto.key('Escape'); });
  Proto.swap(/[?&]frames/.test(location.search) ? 'tpFrames' : 'tpTitle');
  let last = performance.now();
  SCORE.packs = '../music/packs/';
  const tune = () => { const ac = Sfx.ac; if (!ac) return; if (tune.ac !== ac) { tune.ac = ac; tune.out = ac.createGain(); tune.out.gain.value = 0.7; tune.out.connect(ac.destination); } Score.want(TP.music && !Score.failed && SONGS[TP.song] ? TP.song : null, ac, tune.out); Score.update(); };
  const loop = now => { Proto.step(Math.min(0.05, (now - last) / 1000)); last = now; Proto.draw(); try { tune(); } catch (e) { console.warn('music', e); TP.music = false; } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  App.canvas.focus();
});
