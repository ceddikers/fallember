'use strict';
// THREE POTS, a beta to try the rules (2026-12-21): the Dealer's card game. This file is the rules, the cards, the people you play and how they
// think. The screens are tools/threepots-ui.js. Not wired into the game; tools/threepots.html runs it.
//
// The rules: three pots. On your turn play one card into a pot (three of yours fit in each), move a Leaf, fold a pot, or stand.
// Every card that enters a pot adds a chip to it. A fold gives them the pot now and your cards there come back to your hand.
// When both have stood, the higher total takes each pot. Most chips wins. You hold 7 cards of your 12 and draw no more.
// To measure the opponents: TP.sim(400, 'dealer') in the console plays the same brain in your seat.
const TP = (() => {
  // ---------------------------------------------------------------- the cards
  const SUIT = {
    blade: { name: 'Blade', text: "When played: cut your opponent's highest card here by 2.", col: '#c8401c', dark: '#6a1c10', ink: '#f4e6cc',
      px: ['......##', '.....###', '....###.', '#..###..', '.####...', '.###....', '#.##....', '##..#...'] },
    cup: { name: 'Cup', text: 'When played: give your other cards here +1.', col: '#ffc062', dark: '#8a5a10', ink: '#120d0e',
      px: ['########', '########', '.######.', '..####..', '...##...', '...##...', '..####..', '.######.'] },
    leaf: { name: 'Leaf', text: 'Can move to another pot once. Moving uses your turn.', col: '#3c9060', dark: '#16402a', ink: '#f4e6cc',
      px: ['....####', '..######', '.######.', '.#####..', '#####...', '####....', '.#......', '#.......'] },
    stone: { name: 'Stone', text: "Can't be cut.", col: '#8a7c78', dark: '#45383a', ink: '#f4e6cc',
      px: ['..####..', '.######.', '########', '########', '########', '########', '.######.', '..####..'] },
  };
  const DEFS = {};
  const def = (id, suit, val, name, o = {}) => (DEFS[id] = Object.assign({ id, suit, val, name }, o));
  def('b1', 'blade', 1, 'Duskwing'); def('b2', 'blade', 2, 'Ash Jackal'); def('b3', 'blade', 3, 'Ashwalker'); def('b4', 'blade', 4, 'Mire Stalker');
  def('c1', 'cup', 1, 'Lantern Moth'); def('c2', 'cup', 2, 'Gleaner'); def('c3', 'cup', 3, 'White Stag'); def('c4', 'cup', 4, 'Millstone Man');
  def('l2', 'leaf', 2, 'Storm Kite'); def('l3', 'leaf', 3, 'Tusker'); def('l4', 'leaf', 4, 'Fogfang'); def('l5', 'leaf', 5, 'Ember Whelp');
  def('s3', 'stone', 3, 'Cinder Beetle'); def('s4', 'stone', 4, 'Road Ogre'); def('s5', 'stone', 5, 'Sparring Golem'); def('s6', 'stone', 6, 'Rockjaw');
  // (2026-12-22, the user: "maybe add more plain cards and a way to increase deck limit? idk it feels like deck building is a bit disjointed". Measured: a deck
  // built round one suit won no more than the mixed one you start with, and one of Leaves far less. So each suit has two more, both from the road: one that is
  // worth more the more of that suit you play, and one that ties the suit to something the other three do.)
  def('bCold', 'blade', 2, 'Cold Blades'); def('bPick', 'blade', 3, 'Cinder Picker'); def('cLamp', 'cup', 2, 'Lamp-tail'); def('cFire', 'cup', 3, 'Brazier Bearer');
  def('lToad', 'leaf', 2, 'Coal Toad'); def('lRam', 'leaf', 3, 'Thunder Ram'); def('sCairn', 'stone', 2, 'Cairn'); def('sMail', 'stone', 3, 'Hollow Mail');
  // the cards you win. Each keeps its suit's rule and adds one thing (FX below).
  // from: whose card it is, by the name the game gives them. (The rule of each was written from the name and the plan's drafts, not from
  // every fight's own file: the builder should read the foe's file and say where a rule misses what the fight is about.)
  // How rare each one is (2026-12-23, the user: "id love if special cards had their own special play animation and hovering/holding animation like hearthstone legendaries do (maybe we can
  // reclassify cards as legendary etc)"): the elites are RARE, the bosses are LEGENDARY and keep the dragon on their frame. Every one of them has its own way of coming down and of being held
  // (tools/threepots-legend.js).
  // And TWO SUITS (the same message: "maybe we can even add some cross class cards like blade leaf? i think we have a leaf that behaves like a blade too, those would be super special cards").
  // One for each pair, six in all. It does what both its suits do and counts as both, for every card that asks. Each was a card that half did the other suit's work already.
  const SP = (id, suit, val, name, from) => def(id, suit, val, name, { sig: true, tier: 'legend', who: from }), RARE = (...a) => Object.assign(SP(...a), { tier: 'rare' }), TWO = (id, suit, suit2, ...a) => Object.assign(SP(id, suit, ...a), { tier: 'two', suit2 });
  SP('xDealer', 'cup', 3, 'The Old Hand', 'The Dealer'); SP('xMason', 'stone', 4, 'Keystone', 'Shell Beast'); SP('xGrinder', 'blade', 2, 'Whet Edge', 'The Ember Smith');
  SP('xBearer', 'stone', 5, 'Frozen Bearer', 'The Frozen Bearer'); SP('xSun', 'blade', 4, 'Black Sun', 'The Black Sun'); SP('xHands', 'stone', 4, "Giant's Hands", "The Giant's Hands"); SP('xHunter', 'leaf', 4, 'Hunter', 'The Hunter'); SP('xStranger', 'stone', 5, 'Stranger', 'The Stranger');
  SP('xInk', 'blade', 3, 'Ink Master', 'The Ink Master'); SP('xSable', 'blade', 4, 'Sable', 'Sable'); SP('xSix', 'blade', 2, 'Six-Shot', 'Six-Shot'); SP('xShroud', 'blade', 4, 'Shrouded Man', 'The Shrouded Man');
  SP('xCollector', 'stone', 4, 'Collector', 'The Collector'); SP('xSaint', 'cup', 2, 'Saint', 'The Saint'); TWO('xNobody', 'leaf', 'stone', 4, 'Nobody', 'Nobody'); TWO('xAsOne', 'blade', 'cup', 2, 'Two As One', 'The Two As One');
  RARE('xAshMother', 'cup', 4, 'Ash Mother', 'The Ash Mother'); RARE('xPainter', 'blade', 2, 'Ash Painter', 'The Ash Painter'); RARE('xDancer', 'leaf', 3, 'Storm Dancer', 'The Storm Dancer'); RARE('xDiver', 'stone', 3, 'Diver', 'The Diver');
  RARE('xEel', 'leaf', 4, 'Cloud Eel', 'The Cloud Eel'); RARE('xGlutton', 'cup', 4, 'Glutton', 'The Glutton'); RARE('xHoard', 'stone', 4, 'Hoard Keeper', 'The Hoard Keeper'); RARE('xLancer', 'blade', 4, 'Scaled Lancer', 'The Scaled Lancer');
  RARE('xFell', 'leaf', 3, 'One Who Fell', 'The One Who Fell'); RARE('xPilgrim', 'cup', 2, 'Ash Pilgrim', 'The Ash Pilgrim'); RARE('xRoped', 'stone', 3, 'Roped Man', 'The Roped Man'); TWO('xSkiff', 'cup', 'leaf', 3, 'Skiff Man', 'The Skiff Man');
  RARE('xSleeper', 'stone', 3, 'Sleeper', 'The Sleeper'); RARE('xSurveyor', 'leaf', 3, 'Surveyor', 'The Surveyor'); RARE('xSweeper', 'blade', 3, 'Sweeper', 'The Sweeper'); TWO('xDrake', 'blade', 'leaf', 4, 'Drake', 'The Drake');
  RARE('xTamer', 'cup', 2, 'Brood Tamer', 'The Brood Tamer'); TWO('xKnight', 'blade', 'stone', 4, 'Thunder Knight', 'The Thunder Knight'); TWO('xTwo', 'cup', 'stone', 3, 'Two Who Stayed', 'The Two Who Stayed');
  // (2026-12-23, the user: "neither the Climber nor the Juggler has a card yet ... can we get these cards made too". The secret bosses that came after the first sixty)
  SP('xReaper', 'blade', 3, 'Moon Reaper', 'The Moon Reaper'); SP('xDrummer', 'leaf', 3, 'Storm Drummer', 'The Storm Drummer'); SP('xOutrider', 'leaf', 2, 'Outrider', 'The Outrider');
  SP('xMagistrate', 'stone', 3, 'Magistrate', 'The Magistrate'); SP('xClimber', 'cup', 3, 'Climber', 'The Climber'); SP('xJuggler', 'cup', 1, 'Juggler', 'The Juggler');
  // (2026-12-24, area 4: nine elites, three bosses and the Tailor. The user: "make the cards for the card game in turn". Each rule is the one the fight is about: docs/plan/68-three-pots.md, "Area 4's cards")
  RARE('xFigure', 'leaf', 3, 'Figurehead', 'The Figurehead'); RARE('xCaptain', 'blade', 3, 'Captain', 'The Captain'); RARE('xHeron', 'blade', 3, 'Heron', 'The Heron');
  RARE('xClerk', 'stone', 3, 'Night Clerk', 'The Night Clerk'); RARE('xBath', 'blade', 2, 'Bath Attendant', 'The Bath Attendant'); RARE('xBand', 'cup', 3, 'House Band', 'The House Band');
  RARE('xSignal', 'cup', 2, 'Signalman', 'The Signalman'); RARE('xSteve', 'stone', 4, 'Stevedore', 'The Stevedore'); RARE('xSwim', 'leaf', 4, 'Swimmer', 'The Swimmer');
  SP('xPilot', 'leaf', 3, 'Pilot', 'The Pilot'); SP('xHost', 'cup', 4, 'Host', 'The Host'); SP('xHarbour', 'stone', 4, 'Harbour Master', 'The Harbour Master'); SP('xTailor', 'blade', 3, 'Tailor', 'The Tailor');
  // (2026-12-24, the Dealer's shop: four that nobody carries, one to a suit. shop: in the game they are only ever bought from him. On the card game's own page, where there is no money, they are
  // won like the rest. All four are people of the first area, so nothing further on is given away. Docs: plan 68, "The Dealer's shop")
  for (const a of [['xOx', 'stone', 2, 'Quarry Ox'], ['xSawyers', 'leaf', 3, 'Sawyers'], ['xSack', 'blade', 2, 'Sackhead'], ['xLamp', 'cup', 3, 'Lamplighter']]) { RARE(...a, 'The Dealer'); DEFS[a[0]].shop = true; }
  // (only: won in one place and nowhere else, so no draft or lucky prize gives it. This one is the Dealer's, in his second game)
  SP('xAllIn', 'leaf', 4, 'All In', 'The Dealer'); DEFS.xAllIn.only = true;
  // The Rival, won with the first Ember Cup. (The user, 2026-12-23: "if the rival doesnt have a name, id love to have his name reveal be on his card, which is Steven lol", and then "but the
  // rival should never have his name on anything he says except that card". So the name is printed on this card, once it is yours, and nowhere else in the whole game. Until then it says THE RIVAL.)
  SP('xRival', 'blade', 4, 'The Rival', 'The Rival'); DEFS.xRival.only = true; let hush = false;
  Object.defineProperty(DEFS.xRival, 'name', { enumerable: true, get: () => (SAVE.coll.includes('xRival') && !hush ? 'Steven' : 'The Rival') });
  // (The sixteen plain cards are the road's own monsters, by the names js/ gives them in KITS. The names are written here so this page need not load the monsters.)
  // (a form a card grows into: never in a deck, it only ever appears on the table)
  def('l5x', 'leaf', 6, 'Ember Drake', { from: 'l5' });
  const NICK = { b3: 'Ash Walker' };          // (names too long for one line of a card)
  const START = ['b1', 'b2', 'b3', 'b4', 'c1', 'c2', 'c3', 'c4', 'l2', 'l3', 'l4', 'l5', 's3', 's4', 's5', 's6', 'bCold', 'bPick', 'cLamp', 'cFire', 'lToad', 'lRam', 'sCairn', 'sMail'];
  const START_DECK = ['b2', 'b3', 'b4', 'c1', 'c2', 'c3', 'l2', 'l3', 'l4', 's3', 's5', 's6'];
  // (is this card a Leaf? A card of two suits is a yes to both)
  const is = (id, suit) => DEFS[id].suit === suit || DEFS[id].suit2 === suit, suitsOf = id => (DEFS[id].suit2 ? [DEFS[id].suit, DEFS[id].suit2] : [DEFS[id].suit]);
  const DECK_N = 12, DECK_PTS = 42, HAND_N = 7, SLOTS = 3, ANTE = 2;
  // (2026-12-22, the user: "a way to increase deck limit". What a deck may cost goes up by 2 the first time you beat each person in town.
  // The cost and not the number of cards: you hold 7 and draw no more, so a bigger deck would only bury the cards it is built on. Since the costs are measured
  // (threepots-costs.js) the deck you start with costs 41, so the limit starts at 42 and ends at 56. The best twelve cards in the game cost about 61.)
  const PTS_STEP = 2;

  // ---------------------------------------------------------------- the house rules
  // (2026-12-22, the user: "yes build the house rules". docs/plan/68-three-pots.md, 2.2.) At each table in town one rule is different, for both sides, so the fifth person you play
  // feels different from the first without a single new card. The cup is played by the plain rules; the long night goes from table to table, so there they hold.
  // name, text: what the screens say. short: the same in the fewest words, for a phone. A game carries its rule with it (S.house: { id, suit }), and a face-down pot is marked (P.sealed).
  const HOUSE = {
    rich: { name: 'RICH MIDDLE', text: 'The middle pot starts with 5 chips instead of 2.' },
    nofold: { name: 'NO FOLDING', text: 'Nobody can fold. Each time a card moves, it gets -2.' },          // (the second half is measured: without it Leaf decks won 68 in 100 here, because moving was the only way to take back a mistake. 1 weaker: 64. 2 weaker: 57)
    forge: { name: 'BACK IN THE FIRE', text: 'When you fold a pot, your cards come back with +1 each.' },
    four: { name: 'FOUR A SIDE', text: 'Each player can have 4 cards in a pot.' },
    feet: { name: 'LIGHT FEET', text: 'Every card can move to another pot once, like a Leaf.' },
    lucky: { name: 'LUCKY SUIT', text: 'One suit is lucky, a new one each game. Its cards get +1.' },
    sealed: { name: 'SEALED POT', text: 'Cards in the middle pot stay face down until the end. Only their numbers count.' },
  };
  const RICH = 5, houseIs = (S, id) => !!S.house && S.house.id === id, slotsOf = S => (houseIs(S, 'four') ? 4 : SLOTS);
  // the rule for one game: the lucky suit is drawn afresh, and so is the Dealer's choice (never the one he picked last)
  let choseLast = null;
  const houseGame = id => (!id ? null : id === 'choice' ? (() => { const L = Object.keys(HOUSE).filter(k => k !== choseLast); choseLast = L[Math.floor(Math.random() * L.length)]; return Object.assign(houseGame(choseLast), { choice: true }); })() : id === 'lucky' ? { id, suit: ['blade', 'cup', 'leaf', 'stone'][Math.floor(Math.random() * 4)] } : { id });
  const CHOICE = { name: "DEALER'S CHOICE", text: 'He picks a rule from any table in town. A new one each game.' };
  const many = s => (s === 'leaf' ? 'Leaves' : SUIT[s].name + 's');
  const houseName = h => (!h ? '' : h.id === 'choice' ? CHOICE.name : h.id === 'lucky' && h.suit ? `LUCKY ${many(h.suit).toUpperCase()}` : HOUSE[h.id].name);
  const houseText = h => (!h ? '' : h.id === 'choice' ? CHOICE.text : h.id === 'lucky' && h.suit ? `${many(h.suit)} are lucky this game. They all get +1.` : HOUSE[h.id].text);

  // ---------------------------------------------------------------- who you play
  // (Nobody's hand is ever shown: the user, 2026-12-22, "i dont think we should ever see the opponents hand". The Dealer's used to be.)
  // How they think is in tools/threepots-brain.js. mind: think (how many times they play the game on in their head for one move), rash (how often they don't, and play what looks best
  // this moment), slip (how near the best a move must look to be played now and then), fold (how much they like to fold; false: never), roam (the same for moving a Leaf). easy: the
  // Dealer's first game with you. The numbers were set by playing (threepots-lab.js town): each is a little harder than the one before, with the deck you would have by then.
  // fold and noise beside the name are for the quick brain (choose), which plays the cup's other tables
  // (2026-12-21, the user: "give npcs that duel their own unique decks too". These are the town's own people (js/town.js, js/keepers.js), each
  // with a deck built round the cards of the fights that suit them. Each stakes one card; the cup pays the rest. `trait` is a note for the
  // player on the list, not something anyone says: a line any of them speaks is dialogue and is written under DIALOGUE.md.)
  const FOES = [
    { id: 'dealer', name: 'THE DEALER', trait: 'Plays a bit of everything. A good first game.', fold: 0, noise: 1.6, prize: 'xDealer', easy: { rash: 1, noise: 1.6 }, house: 'rich', mind: { think: 80, slip: 0.05, rash: 0.7, scare: 0.02 },
      deck: ['b2', 'b3', 'xSweeper', 'c2', 'cLamp', 'xDealer', 'l3', 'l4', 'xHunter', 's4', 'xRoped', 'xCollector'] },
    { id: 'gate', name: 'THE GATEKEEPER', trait: 'Plays lots of Stones, and you can\'t cut those. Never folds.', open: false, fold: -99, noise: 0.8, prize: 'xRoped', need: 'dealer', house: 'nofold', mind: { think: 80, slip: 0.05, rash: 0.9, fold: false },
      deck: ['s4', 's5', 's6', 'sCairn', 'xMason', 'xRoped', 'xHands', 'xSleeper', 'xHoard', 'xAshMother', 'c3', 'cLamp'] },
    { id: 'smith', name: 'THE SMITH', trait: 'Plays lots of Blades. Folds early, then plays the same cards again.', open: false, fold: 0.8, noise: 0.6, prize: 'xGrinder', need: 'dealer', house: 'forge', mind: { think: 100, slip: 0.04, rash: 0.58, fold: 0.07, scare: 0.12 },
      deck: ['b2', 'b3', 'b4', 'bCold', 'xGrinder', 'xSweeper', 'xReaper', 'xInk', 'xLancer', 'xClimber', 'l4', 's4'] },
    { id: 'scholar', name: 'THE SCHOLAR', trait: 'Plays small Cups that make each other bigger.', open: false, fold: 0.2, noise: 0.5, prize: 'xPilgrim', need: 'gate', house: 'four', mind: { think: 200, slip: 0.03, rash: 0.65 },
      deck: ['c1', 'c2', 'c3', 'cLamp', 'cFire', 'xPilgrim', 'xSaint', 'xCollector', 'xTwo', 'xJuggler', 'xDiver', 's3'] },
    { id: 'spar', name: 'THE SPARRING MASTER', trait: 'Plays Leaves that keep moving. Watch where they can go next.', open: false, fold: 0.3, noise: 0.5, prize: 'xFell', need: 'smith', house: 'feet', hard: 1, mind: { think: 300, slip: 0.02, rash: 0.25, roam: 0.04, scare: -0.04, bluff: 0.05 },
      deck: ['l2', 'l3', 'l5', 'lRam', 'xHunter', 'xEel', 'xFell', 'xSkiff', 'xOutrider', 'xDrake', 'xDancer', 'b2'] },
    { id: 'charm', name: 'THE CHARM-MAKER', trait: 'Plays strange cards with strange rules. Read each one. Likes to bluff.', open: false, fold: 0.2, noise: 0.5, prize: 'xTamer', need: 'scholar', house: 'lucky', hard: 1, mind: { think: 400, slip: 0.01, rash: 0.2, bluff: 0.18 },
      deck: ['xNobody', 'xAsOne', 'xTamer', 'xSleeper', 'xSurveyor', 'xDiver', 'xJuggler', 'xDrummer', 'xSkiff', 'xPainter', 'l5', 'l2'] },
    { id: 'judge', name: 'THE MAGISTRATE', trait: 'Plays cards from the big boss fights, and thinks far ahead. The hardest table in town.', open: false, fold: 0.1, noise: 0.7, prize: 'xSun', need: 'charm', house: 'sealed', hard: 2, mind: { think: 800, rash: 0.1 },
      deck: ['xBearer', 'xSun', 'xStranger', 'xHands', 'xInk', 'xSix', 'xShroud', 'xSable', 'xMagistrate', 'xAsOne', 'xHunter', 's5'] },
  ];
  // The Dealer's second game (2026-12-22, the user: "then the dealer's second game". Plan 68, 2.3): the last table, and the card game's own secret boss. It opens once you have beaten all
  // seven. He stops going easy: his deck has the card each of the seven lost to you, All In and four strong ones (tried stronger, all of 54: a thoughtful player won
  // 12 in 100. This one costs 45, and they win 23), he thinks twice as far ahead as the Magistrate, and he picks the rule. It is won for All In and the back of his cards. He is not in FOES: the cup, the long night and the deck's limit are about the town's seven.
  const BOSS = { id: 'boss', name: 'THE DEALER', row: 'THE DEALER, FOR REAL', trait: 'No more going easy. His deck has every card you won in town.', house: 'choice', prize: 'xAllIn', fold: 0.1, noise: 0.5, hard: 2, mind: { think: 1200, bluff: 0.06 },
    deck: ['xDealer', 'xRoped', 'xGrinder', 'xPilgrim', 'xFell', 'xTamer', 'xSun', 'xAllIn', 'xGlutton', 'xBearer', 'xTwo', 'xAsOne'] };
  const foeAt = i => FOES[i] || BOSS, bossOpen = () => FOES.every(f => SAVE.won[f.id]);
  // ---------------------------------------------------------------- table talk
  // (2026-12-22, the user, on Gwent's banter and Hearthstone's emotes: "yeah write the table talk for the town players".) Each town
  // player says a line as you sit down, at most two in the game, and one at the end. A line in the game always answers what has
  // just happened on the table, so nobody talks for the sake of it (DIALOGUE.md: "what did the last person say or do that made
  // this person speak now?"). Their own card gets its line whenever one of the two is still to be said; the rest
  // only now and then.
  //   sit, again   you sit down at their table: the first time, or any time after
  //   cut          your Blade has just cut one of their cards            hurt    their Blade has just cut one of yours
  //   fold         you have just folded a pot ({pot}: which one)          tfold   they have just folded one
  //   raise        they have just raised a pot                          stay    you raised a pot and they stay in
  //   sig          they have just played their own card                  stood   you have stood while they still hold cards
  //   win, lose, draw   the count is done: you won, they won, even
  //   first        the end of his second game, the first time you win it (the Dealer alone)
  // Voices: the Dealer as on the road (js/table.js, js/scene-table.js): calm, fair, pleased by good play, "That's the game".
  // The Magistrate as at the Hanging Court (js/scene-court.js): he writes everything down, with the time ({time}: the real clock).
  // The Sparring Master as in the Yard (js/area2-story.js): as few words as will do; he watches what you do, not what you meant.
  // The gatekeeper is still on watch, the smith still has the forge on his hands, the scholar is halfway through a page of the
  // Archive, the charm-maker never stops selling. No names: the hero's name can be changed, and nobody here needs to say it.
  const TALK = {
    dealer: { sit: "Pull up a chair. I'll deal slowly, the first time.", again: "The chair's still warm. Shall I deal?",
      cut: 'Oh, nicely done. I left that one wide open.', hurt: "Sorry. You'd have done the same.", fold: "Fair enough. I'd have folded that one too.",
      raise: "I'd like to raise that one. Take your time.", stay: "I'll stay in. I like my chances there.",
      sig: "The Old Hand. It's been with me longer than this table.", stood: "Standing? Then I'll play mine out.",
      win: "That's the game. You played it well.", lose: "That's the game. The cards went my way this time.", draw: "Even, to the chip. I'll shuffle." },
    gate: { sit: 'Sit there, where I can still see the road.', again: 'Back again? The road is quiet. Deal.',
      cut: "Hm. Found one that wasn't stone.", fold: "I'll take those. I've never folded a pot in my life.",
      raise: "That pot's worth more to me. Raised.", stay: "I'm not going anywhere.",
      sig: "Rope's on. It all comes to that pot now.", stood: "Standing down already? I'm on till morning.",
      win: "You got past me. That doesn't happen at the Gate.", lose: 'Turned back at the Gate. Come round again tomorrow.', draw: 'Neither of us gave an inch.' },
    smith: { sit: 'Let me wipe my hands. Right. Deal.', again: 'The forge can wait. Sit.',
      cut: 'Ha. That edge was sharper than mine.', hurt: 'Took a bit off that one.', fold: 'Pulling it out of the fire? Fair.',
      raise: "Let's get some heat under that one.", stay: "No. I'm keeping my hands on that one.",
      tfold: "Too hot. I'll take these back.", sig: 'There. Sharpened that one myself.', stood: "You're done? I'm not.",
      win: 'Good work. Clean edges, all of it.', lose: "That's mine. Back to the anvil.", draw: "Even. I'll take that." },
    scholar: { sit: "Mind the book, it's open at the Cinder Beetles.", again: "Sit, sit. I've been reading up since last time.",
      cut: "Oh! I hadn't counted on that.", hurt: 'Sorry. I did count it twice.', fold: 'Interesting. You gave that one up early.',
      raise: "I've counted that one. I'd like to raise it.", stay: 'Let me see... No, I still like it. I\'ll stay.',
      sig: "The Ash Pilgrim. I've got two whole pages on him.", stood: 'Already? Then I have time to think.',
      win: 'Well played. I want to go back over that one.', lose: 'My game. I had it counted out three turns ago.', draw: 'Exactly even. I checked twice.' },
    spar: { sit: 'Sit up straight.', again: 'Again.',
      cut: 'Good. You were watching.', hurt: 'You left it open.', fold: 'You let that one go fast.', tfold: 'Take it.', raise: 'Raised. Well?', stay: "I'm still here.", stood: "You're sure?",
      win: 'Better.', lose: 'You looked at my Leaves too late.', draw: "Even. Go on, you're losing the evening." },
    charm: { sit: "Sit. I'll read your hand. Your cards, I mean.", again: 'Back for another reading?',
      cut: 'Rude! That one was lucky.', hurt: 'Bad luck. You should buy a charm.', fold: 'Superstitious? I like that.',
      raise: "Raised! Have I got it, or haven't I?", stay: 'Oh, I don\'t scare that easily.',
      sig: 'There. My Leaves always come when that one calls.', stood: 'Leaving me alone with all these odd cards?',
      win: 'Well! The cards like you.', lose: "The cards like me tonight. Come back when the moon's changed.", draw: "Even. That's an omen, that is." },
    judge: { sit: 'Seated, {time}.', again: 'Seated again, {time}. A fresh page, then.',
      cut: 'Cut, against the bench. Noted.', hurt: 'Cut, as the rules allow.', fold: 'Folded, the {pot} pot. So noted.',
      raise: 'I raise the {pot} pot. How do you answer?', stay: 'The bench will stay in.',
      sig: 'The Black Sun cuts my cards as well. Nobody is above it.', stood: 'You have stood. Let the record show it.',
      win: 'Judgment for you, {time}.', lose: 'Judgment for the bench, {time}.', draw: "No judgment. I'll hold it over." },
    // (his second game. The same man, just as fair, but he wants to win this one: he tells you what All In is about to do, and he says so when he was hoping you would stay in)
    boss: { sit: 'I went easy on you the first time. You knew that, didn\'t you?', again: "Back again? Good. I've picked us a new rule.",
      cut: 'I was counting on that one.', hurt: 'Not so easy this time.', fold: 'Good fold. I was hoping you\'d stay.',
      raise: "Let's play that one for more.", stay: "Raising me, at my own table? I'll stay.",
      tfold: 'Take that one. I can do without it.', sig: "You'll want to keep an eye on that card.", stood: "Then you'll have to sit there and watch me.",
      first: "That was everything I had. Go on, take it. It's yours.", win: "You've got me again. And I really was trying.", lose: "That's the game. Have a think, and come back.", draw: "Even. I haven't had one of those in years." },
  };
  const TALK_END = ['win', 'first', 'lose', 'draw'], TALK_OPEN = ['sit', 'again'];
  // the clock in words, the way the Magistrate writes it ("Left the room, ten past four")
  const clockWords = (d = new Date()) => {
    const N = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'], M = { 5: 'five', 10: 'ten', 15: 'a quarter', 20: 'twenty', 25: 'twenty-five', 30: 'half' };
    let m = Math.round(d.getMinutes() / 5) * 5, h = d.getHours(); if (m === 60) { m = 0; h++; }
    return m === 0 ? N[h % 12] + " o'clock" : m <= 30 ? `${M[m]} past ${N[h % 12]}` : `${M[60 - m]} to ${N[(h + 1) % 12]}`;
  };
  const ME_AI = { fold: 0, noise: 0.6 };          // (only for TP.sim)

  // ---------------------------------------------------------------- what is kept
  const KEY = 'threepots-beta-2', fresh = () => ({ coll: START.slice(), deck: START_DECK.slice(), won: {}, lost: {}, cup: null, cups: 0, tricks: {}, night: null, nights: 0, best: 0, seen: {}, games: 0, own3: 1 });
  const HOST = typeof TPHost !== 'undefined' ? TPHost : null;          // (inside Fallember: your cards are in the game's save slot, threepots-host.js)
  const SAVE = (HOST ? HOST.save : (() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } })()) || fresh();
  if (!SAVE.tricks) Object.assign(SAVE, { tricks: {}, night: null, nights: 0, best: 0 });          // (a save from before the tricks and the night)
  if (!SAVE.seen) Object.assign(SAVE, { seen: {}, games: Object.values(SAVE.won).concat(Object.values(SAVE.lost)).reduce((a, b) => a + b, 0) });          // (seen: which first-game notes have been read. games: how many you have finished)
  for (const id of START) if (!SAVE.coll.includes(id)) SAVE.coll.push(id);          // (a save from before the last eight plain cards)
  // (2026-12-23, the user: "deck 2 and 3 should be empty to boot". They used to start as copies: once, in an old save, one that is still the same as another of your decks is emptied)
  if (!SAVE.own3) { const L = SAVE.decks || [], key = D => (D || []).slice().sort().join(), at = SAVE.slot || 0; SAVE.own3 = 1; if (at && L[0] && key(L[0]) === key(SAVE.deck)) { SAVE.slot = 0; L[at] = []; } const now = SAVE.slot || 0, of = k => key(k === now ? SAVE.deck : L[k]); for (const k of [2, 1]) if (k !== now && of(k) && [0, 1, 2].some(j => j !== k && of(j) === of(k))) L[k] = []; }
  const keep = () => { if (HOST) { HOST.keep(SAVE); return; } try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };
  // who is at the tables: everyone, on its own. In the game, whoever has come to town
  const seated = f => !HOST || HOST.here.includes(f.id);

  // ---------------------------------------------------------------- the rules
  // (2026-12-21, the user after 55,000 simulated duels: "construct a list of fixes/balances/fun improvements/qol/and make a plan then execute said
  // plan". What those duels showed, and what each switch below is for, is in docs/plan/68-three-pots.md, "Added 2026-12-21: what the duels showed".)
  // Every rule added then sits behind a switch, so TP.sim can play the game with and without it.
  // raise (2026-12-23, the user: "build raise first"): how many times a game each side may raise a pot. See `canRaise`.
  const RULES = { knacks: true, firstExtra: 0, standFirst: 1, raise: 1, stuck: true };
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
  // (2026-12-21, the user: "make every optional boss/boss/elite have a unique card that makes the game more interesting", and "i think we dont need
  // keywords except the suits": every rule is written on its own card, in full.)
  // (2026-12-22, the user: "make sure the effects make sense go through them all and make sure the language is easy and simple too". Every line was
  // read against what the code did, and the ones that did not match were put right, some in the words and some in the rule: docs/plan/68-three-pots.md,
  // "Added 2026-12-22: every effect, read again".
  // (2026-12-23, the user: "instead of 'their' i want it to be like 'your opponent's' etc. do an extensive study on hearthstone and marvel snap card effects to make sure these cards
  // are consistent too". The study, the rules below in full and every line before and after: docs/card-wording.md. node tools/cardwords.js checks every line against them.)
  //   your opponent    always named. "their" only right after it in the same sentence, for something a player owns (their hand, their turns)
  //   this, it         this: the card itself. it: the card just named
  //   cut, give, add   an order, as if the card were told what to do. Not cuts, gives, adds
  //   When played:     once, as it goes down       When this moves:  each time it moves       At the end:  when the pots are counted
  //   Each time X:     whenever X happens          no such word: true for as long as the card lies there
  //   here, there      the pot the card is in; the pot it moves to
  //   highest, lowest  by the number on the card. Not strongest and weakest
  //   +1               this card goes up by 1. give X +1: X does. cut X by 1: X goes down
  //   if X, Y          what must be true comes first       instead     in place of what every card of its suit does
  // k: what the rules code calls what the card does. text: what is written on it.
  const FX = {
    b1: { k: 'swoop', text: "When played: if your opponent has only 1 card here, cut it by 3 instead." },
    b2: { k: 'pack', text: "When played: +1 for each other Blade you have here." },
    b3: { k: 'burn', text: "When played: remove 1 chip here instead of adding 1." },
    c1: { k: 'beacon', text: "When played: give the next card you play here +2." },
    c2: { k: 'glean', text: "If you win this pot, you get 1 extra chip." },
    c3: { k: 'mend', text: "When played: undo all cuts on your other cards here." },
    c4: { k: 'weight', text: "You win ties here." },
    l2: { k: 'gust', text: "Can move twice. When this moves: +2." },
    l3: { k: 'charge', text: "When this moves: cut your opponent's highest card there by 2." },
    l4: { k: 'carry', text: "When this moves: bring 1 chip from the old pot." },
    l5: { k: 'hatch', into: 'l5x', text: "When this moves: grow into Ember Drake, a 6." },
    s3: { k: 'guard', text: "Your highest other card here can't be cut." },
    s4: { k: 'block', text: "Your opponent's Leaves can't move to or from this pot." },
    s5: { k: 'spar', text: "Each time your opponent cuts one of your cards here: +1." },
    s6: { k: 'miser', text: "Adds no chip to this pot." },
    bCold: { k: 'fallin', text: "Each time you play another Blade: cut your opponent's highest card here by 2." },          // (they fall in behind any blade you draw)
    bPick: { k: 'pick', text: "When played: if your opponent already has a cut card here, +2." },
    cLamp: { k: 'lamps', text: "When played: +1 for each other Cup you have on the table." },
    cFire: { k: 'warm', text: "When played: give cards that are 3 or less +2 instead of +1." },
    lToad: { k: 'splash', text: "When this moves: give your other cards there +2." },
    lRam: { k: 'herd', text: "Each time you move another Leaf: +2." },
    sCairn: { k: 'stack', text: "When played: +1 for each other Stone you have on the table." },
    sMail: { k: 'fill', text: "The first time you have 3 cards here: +2." },          // (an empty suit of armour, filled)
    // the Dealer and the two the beta began with
    xDealer: { k: 'chips', text: "When played: add 3 chips here instead of 1." },
    xMason: { k: 'plates', text: "Each time you play another Stone here: +1." },          // (its plates lap like roof tiles)
    xGrinder: { k: 'heat', text: "When played: cut by 1 more for each other Blade you have on the table." },
    // area bosses
    xBearer: { k: 'pin', text: "When played: freeze your opponent's highest card here. It can't move or go up." },
    xSun: { k: 'eclipse', text: "When played: cut all other cards here by 1 instead, even yours." },
    xHands: { k: 'cover', text: "Your other cards here can't be cut." },
    xHunter: { k: 'snatch', text: "When this moves: return your opponent's lowest card there to their hand." },          // (she carries one of you off)
    xStranger: { k: 'keep', text: "If you lose this pot at the end, you still get 2 of its chips." },
    // the ones off the road
    xInk: { k: 'seal', text: "No cut when played. At the end: cut all your opponent's cards here by 1." },
    xSable: { k: 'rift', text: "When played: cut your opponent's highest card on the table by 2 instead." },          // (Rift Fang: the blade comes out by the target)
    xSix: { k: 'six', text: "When played: shoot 6 times. Each cuts your opponent's highest card here by 1." },
    xShroud: { k: 'shut', text: "No cut when played. Each time your opponent plays here: cut their highest by 1." },
    xCollector: { k: 'suits', text: "When played: +1 for each other suit you have here." },
    xSaint: { k: 'saint', text: "When played: give your other cards in every pot +1 instead." },
    xNobody: { k: 'mine', text: "If your opponent cuts one of your cards here, cut the card that did it instead." },
    xAsOne: { k: 'twice', text: "When played: cut twice, and give +2 instead of +1." },
    xReaper: { k: 'reap', text: "When played: cut your opponent's lowest card here to 0 instead." },          // (a field is cut from the bottom)
    xDrummer: { k: 'beat', text: "Each time you move a Leaf: add 1 more chip to that pot." },
    xOutrider: { k: 'race', text: "Can move 3 times. Each time: cut your opponent's highest card there by 1, 2, then 3." },          // (walk, canter, gallop)
    xMagistrate: { k: 'lock', text: "When played: your opponent can't play or move cards here for their next 2 turns." },
    xOx: { k: 'load', text: "When played: add 2 chips here instead of 1." },          // (he has carried stone all his life)
    xSawyers: { k: 'trade', text: "When this moves: send your highest card there to the old pot." },          // (one saw, two ends: one of them is always where the other was)
    xSack: { k: 'yoyo', text: "When played: cut by 1 instead. The first time, this comes back to your hand." },          // (his millstone is on a rope)
    xLamp: { k: 'wicks', text: "When played: give your cards in the other pots +1 instead." },          // (he lights them down the road, not here)
    xClimber: { k: 'climb', text: "If you fold this pot, this comes back to your hand with +3." },
    xJuggler: { k: 'juggle', text: "+1 for each card in your hand." },
    xRival: { k: 'duel', text: "If you and your opponent each have only 1 card here, you win this pot." },
    // area 4's bosses, and the Tailor
    xPilot: { k: 'guide', text: "Your other cards here can move to another pot once." },          // (follow the light)
    xHost: { k: 'bill', text: "When played: give all other cards here +1. At the end: cut your opponent's by 3." },          // (it was never free)
    xHarbour: { k: 'moor', text: "Your opponent can't fold this pot." },          // (nobody leaves without her say)
    xTailor: { k: 'sew', text: "When played: give what this cuts to your lowest other card here." },
    // elites
    xFigure: { k: 'ram', text: "When this moves: send your opponent's lowest card there to the old pot." },          // (she can't stop, and they are in front of her)
    xCaptain: { k: 'broad', text: "The first time you have 3 cards here: cut all your opponent's cards here by 1." },          // (the brass spoke is at the top)
    xHeron: { k: 'wait', text: "No cut when played. At the end: cut your opponent's highest card here by 4." },
    xClerk: { k: 'vacancy', text: "Your opponent can't play or move a third card here." },
    xBath: { k: 'cold', text: "When played: if the card this cuts was already cut, cut it by 4 instead." },          // (hot, then cold)
    xBand: { k: 'tune', text: "When played: if you have the same number of cards in each open pot, +3." },
    xSignal: { k: 'wave', text: "Each time you move another card here: give it +2." },
    xSteve: { k: 'haul', text: "When played: bring your highest card in another pot here." },
    xSwim: { k: 'under', text: "Can't be cut until this moves." },
    xAshMother: { k: 'decoy', text: "Can't be cut while you have another card here." },
    xPainter: { k: 'line', text: "When played: also cut your opponent's highest card in each other pot by 1." },
    xDancer: { k: 'wind', text: "When played: give your Leaves that have moved +2. They can move again." },
    xDiver: { k: 'plunge', text: "When played: if your opponent is ahead here, +2." },
    xEel: { k: 'charged', text: "When this moves: +1 for each other card there, on both sides." },          // (the charge runs its length)
    xGlutton: { k: 'eat', text: "When played: eat your lowest other card here and gain its number." },
    xHoard: { k: 'hoard', text: "When played: +1 for every 3 chips here." },
    xLancer: { k: 'skewer', text: "When played: also cut your opponent's second highest card here by 1." },
    xFell: { k: 'echo', text: "When played: if your opponent's highest number here is higher, copy it." },
    xPilgrim: { k: 'ash', text: "Each time you play a card in another pot: +1, up to +3." },          // (Ash 0 to 3, one as each turn ends)
    xRoped: { k: 'reel', text: "When played: bring 1 chip here from each other pot." },          // (Take In Slack, hand over hand)
    xSkiff: { k: 'ferry', text: "When this moves: bring your lowest card from the old pot, and give it +2." },          // (Come Aboard)
    xSleeper: { k: 'wake', text: "The first time your opponent plays a card here: +3." },
    xSurveyor: { k: 'measure', text: "When played: +1 for each empty place your opponent has here." },
    xSweeper: { k: 'sweep', text: "When played: cut all your opponent's cards here by 1 instead." },
    xDrake: { k: 'breath', text: "When this moves: cut all your opponent's cards there by 1." },
    xTamer: { k: 'tame', text: "When played: give your Leaves here +2 instead of +1." },
    xKnight: { k: 'giant', text: "When played: if the card this cuts is 5 or more, cut it by 3 instead." },
    xAllIn: { k: 'allin', text: "When this moves: double the chips there." },          // (you see it lie there, and know what is coming)
    xTwo: { k: 'twin', text: "When played: if you have only 1 other card here, both get +2." },
  };
  const fxOf = id => ((RULES.knacks || DEFS[id].sig) && FX[id]) || null, knackOf = fxOf, KNACK = FX;
  const has = (c, k) => { const F = FX[c.id]; return F !== undefined && F.k === k && (RULES.knacks || !!DEFS[c.id].sig); };
  const textOf = D => { const F = fxOf(D.id); return F ? F.text : SUIT[D.suit].text; };
  // What a card costs in a deck is measured, not chosen (2026-12-22, the user: "the cards shouldn't have arbitrary costs associated with them but rather costs that
  // truly are determined by their effectiveness"). tools/threepots-lab.js plays the game many thousands of times and writes tools/threepots-costs.js. Before that a
  // card cost its number, and a special one more, so what was written on it was free. (A card the lab has not seen yet costs its number, until it is run again.)
  const costOf = id => TPCosts.cost[DEFS[id].from || id] || DEFS[id].val;
  const baseOf = id => (RULES.knacks && id === 'l5' ? 3 : DEFS[id].val);          // (the number a card enters at)
  let UID = 1;
  const inst = id => ({ id, v: baseOf(id), uid: UID++ });
  // up: what a house rule has added to a card for good (a lucky suit; each time it went back in the fire). It comes back to a hand with it
  const instIn = (S, id, up = 0) => { const c = inst(id), n = up || (houseIs(S, 'lucky') && is(id, S.house.suit) ? 1 : 0); if (n) { c.up = n; c.v += n; } return c; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const total = (P, pl) => { let s = 0; for (const c of P.sides[pl]) s += c.v; return s; };
  // A copy of the table, to try a move on. (By hand and not with JSON: the people in town play whole games in their heads, and this is four times as fast. A new field on a
  // card or a pot must be added here; tools/threepots-lab.js check plays the same games both ways. quiet: nobody reads what happens on a copy, so it is not put in words)
  const cc = c => ({ id: c.id, v: c.v, uid: c.uid, cut: c.cut, moved: c.moved, pin: c.pin, woke: c.woke, ash: c.ash, full: c.full, up: c.up, jug: c.jug, thrown: c.thrown });
  const clone = S => ({ pots: S.pots.map(P => ({ chips: P.chips, open: P.open, winner: P.winner, folded: P.folded, took: P.took, kept: P.kept, sealed: P.sealed, raised: P.raised, locked: [P.locked[0], P.locked[1]], sides: [P.sides[0].map(cc), P.sides[1].map(cc)], beacon: [P.beacon[0], P.beacon[1]] })), hands: [S.hands[0].map(cc), S.hands[1].map(cc)], won: [S.won[0], S.won[1]], stood: [S.stood[0], S.stood[1]], turn: S.turn, first: S.first, firstStand: S.firstStand, raise: [S.raise[0], S.raise[1]], ask: S.ask && { p: S.ask.p, by: S.ask.by }, next: S.next, house: S.house, over: S.over, hits: [], did: [], last: S.last, note: '', quiet: true });
  // (whoever plays first held one card more: with even hands the first player won 34 games in 100, with the extra card 53. The rules have
  // changed since, and on 2026-12-22 the extra card had the first player winning 59 in 100 and even hands 46, so hands are even again.)
  // the empty table: three pots, by this house's rule
  const potsFor = house => [0, 1, 2].map(p => { const P = { chips: house && house.id === 'rich' && p === 1 ? RICH : ANTE, open: true, winner: null, folded: null, raised: false, sides: [[], []], beacon: [0, 0], locked: [0, 0] }; if (house && house.id === 'sealed' && p === 1) P.sealed = true; return P; });
  function newGame(deck0, deck1, first, house = null) {
    const n = pl => HAND_N + (pl === first ? RULES.firstExtra : 0);
    return { pots: potsFor(house), house,
      hands: [deck0, deck1].map((D, w) => shuffle(D).slice(0, n(w)).map(id => instIn({ house }, id))), won: [0, 0], stood: [false, false], turn: first, first, firstStand: null, raise: [RULES.raise, RULES.raise], ask: null, next: null, over: false, hits: [], last: 0 };
  }
  const isLeaf = c => is(c.id, 'leaf'), isStone = c => is(c.id, 'stone');
  const led = (c, S) => { for (const P of S.pots) if (P.open && !P.sealed) for (const side of P.sides) if (side.includes(c)) return side.some(x => x !== c && has(x, 'guide')); return false; };          // (does it lie beside the Pilot?)
  const movesLeft = (c, S) => (c.pin || !(isLeaf(c) || (S && (houseIs(S, 'feet') || led(c, S)))) ? 0 : (has(c, 'gust') ? 2 : has(c, 'race') ? 3 : 1) - (c.moved || 0));
  const blocked = (S, pl, p) => !S.pots[p].sealed && (S.pots[p].locked[pl] > 0 || S.pots[p].sides[1 - pl].some(x => has(x, 'block')));          // (a Block card of theirs holds this pot's Leaves where they are. locked: for how many more of each side's turns the Magistrate keeps them out. It was the whole game for both sides at first, and the lab put a fair cost at 9: play it last on a pot you lead, and the pot is yours)
  // (the Night Clerk has two rooms for them; the Harbour Master won't let them fold)
  const roomFor = (S, pl, p) => { const P = S.pots[p], n = P.sides[pl].length; return n < slotsOf(S) && !(n >= 2 && !P.sealed && P.sides[1 - pl].some(x => has(x, 'vacancy'))); };
  const moored = (S, pl, p) => !S.pots[p].sealed && S.pots[p].sides[1 - pl].some(x => has(x, 'moor'));
  // RAISE (2026-12-23). Once a game, in your turn, you may raise a pot where you both have a card. Your opponent answers at once: they fold it, and you get its chips as they are, or they stay, and its
  // chips are doubled. Then your turn goes on: a raise is not a turn, and neither is the answer. (Backgammon's doubling cube works like this, and so does the snap in Marvel Snap. It is only worth
  // staying in if you would win that pot more often than about 1 time in 4.) Each pot can be raised once, and nobody can be raised after they have stood. S.raise: how many each side has left.
  // S.ask: { p, by }, a raise still to be answered. S.next: whose turn it is after the answer. Where nobody can fold (the Gatekeeper's table) there is nothing to answer, so the chips double at once
  // Not once both sides of it are full (2026-12-23, the user: "what about like we have 3 cards both sides on it and i use 2x?"). By then it is as good as decided: they folded 3 times in 4, so it gained
  // nothing, and where nobody can fold it was 8 chips for nothing (the raiser took 40 of 41 such pots). While one side has room there is still something to lose by raising
  const brim = (S, p) => S.pots[p].sides.every(L => L.length >= slotsOf(S));
  const canRaise = (S, pl, p) => { const P = S.pots[p]; return S.raise[pl] > 0 && !S.ask && !S.stood[1 - pl] && P.open && !P.raised && P.sides[0].length > 0 && P.sides[1].length > 0 && !brim(S, p); };
  // every move a player may make now. { t: 'play', i, p } · { t: 'move', p, i, to } · { t: 'fold', p } · { t: 'raise', p } · { t: 'stand' }, and to answer a raise only { t: 'fold', p } and { t: 'stay', p }
  function legal(S, pl) {
    if (S.ask) { const p = S.ask.p; return pl === S.ask.by ? [] : [{ t: 'fold', p }, { t: 'stay', p }]; }
    const L = [], noFold = houseIs(S, 'nofold'), room = p => S.pots[p].open && !S.pots[p].locked[pl] && roomFor(S, pl, p);
    S.hands[pl].forEach((c, i) => { for (let p = 0; p < 3; p++) if (room(p)) L.push({ t: 'play', i, p }); });
    S.pots.forEach((P, p) => { if (!P.open) return;
      if (!P.sealed) P.sides[pl].forEach((c, i) => { if (movesLeft(c, S) > 0 && !blocked(S, pl, p)) for (let to = 0; to < 3; to++) if (to !== p && room(to) && !blocked(S, pl, to)) L.push({ t: 'move', p, i, to }); });
      if (P.sides[pl].length && !noFold && !(RULES.stuck && P.raised) && !moored(S, pl, p)) L.push({ t: 'fold', p }); if (canRaise(S, pl, p)) L.push({ t: 'raise', p }); });
    L.push({ t: 'stand' });
    return L;
  }
  const POTNAME = ['left', 'middle', 'right'];
  // which of one side's cards in a pot a Blade may cut: not Stone, not already at 0, and not the strongest, if a Guard card is with it
  // (a face-down pot: nothing in it does anything, and nothing is done to it. Here and in every loop below that looks at other pots)
  function cuttable(P, owner) {
    if (P.sealed) return []; const side = P.sides[owner]; let safe = null;
    if (side.some(x => has(x, 'cover'))) return side.filter(x => has(x, 'cover') && !isStone(x) && x.v > 0);
    const g = side.find(x => has(x, 'guard')); if (g) { const rest = side.filter(x => !isStone(x) && x !== g); if (rest.length) safe = rest.reduce((a, b) => (b.v > a.v ? b : a)); }
    return side.filter(x => !isStone(x) && x.v > 0 && x !== safe && !(has(x, 'decoy') && side.length > 1) && !(has(x, 'under') && !x.moved));
  }
  // by: whose card is doing it (the Black Sun cuts its own side too)
  function cutCard(S, P, owner, x, n, by = 1 - owner) {
    const c = S.cutter;
    const back = c && by !== owner && P.sides[owner].find(g => has(g, 'mine')); if (back) {          // (Nobody: the cut goes back to the card it came from, in whichever pot that lies)
      S.cutter = null; S.back = back.uid; for (const Q of S.pots) for (const w of [0, 1]) if (Q.sides[w].includes(c) && !isStone(c)) cutCard(S, Q, w, c, n, owner); S.back = null; S.cutter = c; return; }
    n = Math.min(n, x.v); if (n <= 0) return; x.v -= n; x.cut = (x.cut || 0) + n; S.hits.push(x.uid); (S.did = S.did || []).push([x.id, x.uid, n, S.back || (c && c.uid)]);          // (the last: which card did it, for threepots-deeds.js)
    if (by !== owner) for (const g of P.sides[owner]) if (g !== x && has(g, 'spar')) lift(g, 1);
  }
  const lift = (x, n) => { if (!x.pin) x.v += n; };          // (a frozen card's number can't go up)
  const strongest = L => L.reduce((a, b) => (b.v > a.v ? b : a)), weakest = L => L.reduce((a, b) => (b.v < a.v ? b : a));
  const wipe = c => { c.id = DEFS[c.id].from || c.id; c.v = baseOf(c.id) + (c.up || 0); c.moved = 0; c.cut = 0; c.pin = false; c.woke = false; c.ash = 0; c.full = false; c.jug = 0; };          // (back in a hand, a card is as it was dealt)
  const onTable = (S, pl, suit, but) => S.pots.reduce((n, Q) => n + (Q.open && !Q.sealed ? Q.sides[pl].filter(x => x !== but && is(x.id, suit)).length : 0), 0);
  // (after a card has come into a pot, by hand or by a move: is there a Hollow Mail whose side is now full?)
  const filled = (S, pl) => { for (const Q of S.pots) if (Q.open && !Q.sealed && Q.sides[pl].length >= SLOTS) for (const x of Q.sides[pl]) { if (has(x, 'fill') && !x.full) { x.full = true; lift(x, 2); } if (has(x, 'broad') && !x.full) { x.full = true; const was = S.cutter; S.cutter = x; for (const y of cuttable(Q, 1 - pl)) cutCard(S, Q, 1 - pl, y, 1); S.cutter = was; } } };
  // (a card that has come into a pot from another one: is a Signalman of its own side waving it in?)
  const waved = (P, pl, c) => { for (const x of P.sides[pl]) if (x !== c && has(x, 'wave')) lift(c, 2); };
  const ashes = (S, pl, P) => { for (const Q of S.pots) if (Q !== P && Q.open && !Q.sealed) for (const x of Q.sides[pl]) if (has(x, 'ash') && (x.ash || 0) < 3) { x.ash = (x.ash || 0) + 1; lift(x, 1); } };
  // (the Juggler: what she has in the air is your hand, so her number goes up and down with it. jug: how many cards that was when it was last looked at)
  const juggle = S => { for (const P of S.pots) if (P.open && !P.sealed) for (const w of [0, 1]) for (const x of P.sides[w]) if (has(x, 'juggle')) { const n = S.hands[w].length, d = n - (x.jug || 0); x.jug = n; if (d > 0) lift(x, d); else if (d) x.v = Math.max(0, x.v + d); } };
  // what a card does as it is played into a pot. Order: a Beacon waiting for it, its suit's work, its keywords, what it alone does
  function enter(S, pl, P, c) {
    const D = DEFS[c.id], o = 1 - pl, foe = P.sides[o], mine = P.sides[pl].filter(x => x !== c); let hit = null;
    for (const x of foe) if (has(x, 'wake') && !x.woke) { x.woke = true; lift(x, 3); }
    if (P.beacon[pl]) { c.v += 2; P.beacon[pl] = 0; }
    if (isStone(c)) for (const x of mine) if (has(x, 'plates')) lift(x, 1);
    ashes(S, pl, P); if (has(c, 'juggle')) juggle(S);
    if (has(c, 'pick') && foe.some(x => x.cut > 0)) c.v += 2;          // (before its own cut, or it would always be true)
    S.cutter = c;
    if (is(c.id, 'blade') && !has(c, 'seal') && !has(c, 'shut') && !has(c, 'wait')) {
      const can = cuttable(P, o);
      if (has(c, 'rift')) { let at = null; for (const Q of S.pots) if (Q.open) { const cq = cuttable(Q, o); if (cq.length) { const x = strongest(cq); if (!at || x.v > at[1].v) at = [Q, x]; } } if (at) cutCard(S, at[0], o, at[1], 2); }
      else if (has(c, 'eclipse')) { for (const x of can) cutCard(S, P, o, x, 1); for (const x of cuttable(P, pl)) if (x !== c) cutCard(S, P, pl, x, 1, pl); }
      else if (has(c, 'reap')) { if (can.length) { const x = weakest(can); cutCard(S, P, o, x, x.v); } }
      else if (has(c, 'sweep')) for (const x of can) cutCard(S, P, o, x, 1);
      else if (has(c, 'six')) { for (let k = 0; k < 6; k++) { const now = cuttable(P, o); if (!now.length) break; cutCard(S, P, o, strongest(now), 1); } }
      else if (can.length) { hit = strongest(can); const heat = has(c, 'heat') ? onTable(S, pl, 'blade', c) : 0, was = hit.v;
        cutCard(S, P, o, hit, has(c, 'cold') && hit.cut > 0 ? 4 : ((has(c, 'swoop') && foe.length === 1) || (has(c, 'giant') && hit.v >= 5) ? 3 : has(c, 'yoyo') ? 1 : 2) + heat);
        if (has(c, 'sew') && mine.length && was > hit.v) lift(weakest(mine), was - hit.v);          // (what comes off one goes onto the other)
        if (has(c, 'twice')) { const again = cuttable(P, o); if (again.length) cutCard(S, P, o, strongest(again), 2); }
        if (has(c, 'skewer')) { const rest = cuttable(P, o).filter(x => x !== hit); if (rest.length) cutCard(S, P, o, strongest(rest), 1); } }
      if (has(c, 'line')) for (const Q of S.pots) if (Q !== P && Q.open) { const cq = cuttable(Q, o); if (cq.length) cutCard(S, Q, o, strongest(cq), 1); }
    }
    if (is(c.id, 'cup')) {
      // (the Glutton eats first, so what it gains is the number you saw on the card)
      if (has(c, 'eat') && mine.length) { const x = weakest(mine); P.sides[pl].splice(P.sides[pl].indexOf(x), 1); mine.splice(mine.indexOf(x), 1); c.v += x.v; S.note += ` It eats ${DEFS[x.id].name}.`; }
      if (has(c, 'mend')) for (const x of mine) if (x.cut) { lift(x, x.cut); x.cut = 0; }
      if (has(c, 'saint')) { for (const Q of S.pots) if (Q.open && !Q.sealed) for (const x of Q.sides[pl]) if (x !== c) lift(x, 1); }
      else if (has(c, 'wicks')) { for (const Q of S.pots) if (Q !== P && Q.open && !Q.sealed) for (const x of Q.sides[pl]) lift(x, 1); }
      else for (const x of mine) lift(x, has(c, 'twice') || (has(c, 'tame') && isLeaf(x)) || (has(c, 'warm') && x.v <= 3) ? 2 : 1);
      if (has(c, 'bill')) for (const x of foe) lift(x, 1);
      if (has(c, 'chips')) P.chips += 2;
      if (has(c, 'beacon')) P.beacon[pl] = 1;
    }
    if (has(c, 'load')) P.chips++;
    if (has(c, 'pack')) c.v += mine.filter(x => is(x.id, D.suit)).length;
    if (has(c, 'lamps') || has(c, 'stack')) c.v += onTable(S, pl, D.suit, c);
    if (has(c, 'lock')) P.locked[1 - pl] = 2;
    if (has(c, 'pin') && foe.length) { const x = strongest(foe); x.pin = true; S.note += ` ${DEFS[x.id].name} is frozen.`; }
    if (has(c, 'haul') && roomFor(S, pl, S.pots.indexOf(P))) {          // (a card held in place stays there: frozen, behind the Magistrate's bars, or a Leaf the Road Ogre won't let by)
      const no = Q => Q !== P && blocked(S, pl, S.pots.indexOf(Q)), here = blocked(S, pl, S.pots.indexOf(P)); let at = null;
      for (const Q of S.pots) if (Q !== P && Q.open && !Q.sealed && !no(Q)) for (const x of Q.sides[pl]) if (!x.pin && !(here && isLeaf(x)) && (!at || x.v > at[1].v)) at = [Q, x];
      if (at) { const [Q, x] = at; Q.sides[pl].splice(Q.sides[pl].indexOf(x), 1); P.sides[pl].push(x); if (!has(x, 'miser')) P.chips++; waved(P, pl, x); S.note += ` ${DEFS[x.id].name} is carried here.`; } }
    if (has(c, 'tune')) { const L = S.pots.filter(Q => Q.open).map(Q => Q.sides[pl].length); if (L.every(n => n === L[0])) c.v += 3; }
    if (has(c, 'suits')) c.v += new Set(mine.flatMap(x => suitsOf(x.id)).filter(s => s !== D.suit)).size;
    if (has(c, 'plunge') && total(P, o) > total(P, pl) - c.v) c.v += 2;
    if (has(c, 'hoard')) c.v += Math.floor(P.chips / 3);
    if (has(c, 'reel')) for (const Q of S.pots) if (Q !== P && Q.open && Q.chips > 0) { Q.chips--; P.chips++; }
    if (has(c, 'measure')) c.v += slotsOf(S) - foe.length;
    if (has(c, 'twin') && mine.length === 1) { c.v += 2; lift(mine[0], 2); }
    if (has(c, 'echo') && foe.length) c.v = Math.max(c.v, strongest(foe).v);
    if (has(c, 'wind')) for (const Q of S.pots) if (!Q.sealed) for (const x of Q.sides[pl]) if (x !== c && isLeaf(x) && x.moved) { x.moved--; lift(x, 2); }
    if (is(c.id, 'blade')) for (const Q of S.pots) if (Q.open && !Q.sealed) for (const x of Q.sides[pl]) if (x !== c && has(x, 'fallin')) { const can = cuttable(Q, o); if (can.length) { S.cutter = x; cutCard(S, Q, o, strongest(can), 2); } }
    filled(S, pl);
    for (const x of foe) if (has(x, 'shut')) { const can = cuttable(P, pl); if (can.length) { S.cutter = x; cutCard(S, P, pl, strongest(can), 1); } }
    S.cutter = null;
  }
  const gleans = (P, pl) => (P.sealed ? 0 : P.sides[pl].filter(x => has(x, 'glean')).length);
  // what was cut, for the log: 'Cuts Tusker by 2.'
  function cutsSaid(S) {
    if (S.quiet) return ''; const T = {}; for (const [id, uid, n] of S.did || []) (T[uid] = T[uid] || { name: DEFS[id].name, n: 0 }).n += n; const L = Object.values(T);
    return !L.length ? '' : L.length > 2 ? ` ${L.length} cards are cut.` : ' Cuts ' + L.map(q => `${q.name} by ${q.n}`).join(' and ') + '.';
  }
  // (the Sackhead: thrown, and pulled back. He lies there until everything his coming did is done, and then he goes home. hold: the screen holds him on the table until it has been seen. Returns who went, and from where)
  function goHome(S) { const u = S.home; if (u == null) return null; S.home = null; for (let p = 0; p < 3; p++) for (const w of [0, 1]) { const L = S.pots[p].sides[w], i = L.findIndex(c => c.uid === u); if (i >= 0) { const c = L.splice(i, 1)[0], as = Object.assign({}, c); wipe(c); S.hands[w].push(c); return { p, w, i, uid: u, as }; } } return null; }
  // make a move; returns what happened, in words
  // (a raise and its answer are not turns, so a locked pot stays locked as long)
  function apply(S, pl, a) { const free = a.t === 'raise' || !!S.ask, said = make(S, pl, a); if (!S.hold) goHome(S); juggle(S); if (!free) for (const P of S.pots) if (P.locked[pl]) P.locked[pl]--; return said; }
  function make(S, pl, a) {
    const o = 1 - pl; S.hits = []; S.did = []; S.note = '';
    if (a.t === 'raise') { const P = S.pots[a.p]; S.raise[pl]--; if (houseIs(S, 'nofold') || moored(S, o, a.p)) { P.chips *= 2; P.raised = true; S.next = pl; return `Raises the ${POTNAME[a.p]} pot. ${houseIs(S, 'nofold') ? 'Nobody' : pl ? 'You' : 'Your opponent'} can${houseIs(S, 'nofold') ? '' : "'t"} fold here, so it has ${P.chips} chips now.`; } S.ask = { p: a.p, by: pl }; return `Raises the ${POTNAME[a.p]} pot from ${P.chips} chips to ${P.chips * 2}.`; }
    if (S.ask) { S.next = S.ask.by; S.ask = null; } if (a.t === 'stay') { const P = S.pots[a.p]; P.chips *= 2; P.raised = true; return `Stays in the ${POTNAME[a.p]} pot. It has ${P.chips} chips now.`; }
    if (a.t === 'play') { const c = S.hands[pl].splice(a.i, 1)[0], P = S.pots[a.p]; P.sides[pl].push(c);
      if (P.sealed) { P.chips++; ashes(S, pl, P); S.last = c.uid; return `${pl ? 'A card' : DEFS[c.id].name} goes face down into the ${POTNAME[a.p]} pot.`; }
      if (has(c, 'burn')) P.chips = Math.max(0, P.chips - 1); else if (!has(c, 'miser')) P.chips++;
      const v0 = c.v; enter(S, pl, P, c); if (has(c, 'yoyo') && !c.thrown) { c.thrown = true; S.home = c.uid; } S.last = c.uid; return `${DEFS[c.id].name} (${SUIT[DEFS[c.id].suit].name} ${v0}) goes into the ${POTNAME[a.p]} pot.${c.v > v0 ? ` It is now ${c.v}.` : ''}${S.note}${cutsSaid(S)}${S.home === c.uid ? ` It goes back to ${pl ? 'their' : 'your'} hand.` : ''}`; }
    if (a.t === 'move') { const Q = S.pots[a.p], c = Q.sides[pl].splice(a.i, 1)[0], P = S.pots[a.to], was = DEFS[c.id].name; P.sides[pl].push(c); c.moved = (c.moved || 0) + 1; S.last = c.uid; const tired = x => { if (houseIs(S, 'nofold')) x.v = Math.max(0, x.v - 2); }; tired(c);
      const herd = m => { if (isLeaf(m)) for (const R of S.pots) if (!R.sealed) for (const x of R.sides[pl]) { if (x !== m && has(x, 'herd')) lift(x, 2); if (R.open && has(x, 'beat')) P.chips++; } };
      if (P.sealed) { P.chips++; herd(c); return `${was} moves from the ${POTNAME[a.p]} pot to the ${POTNAME[a.to]} pot, face down.`; }
      if (!has(c, 'miser')) P.chips++;
      if (has(c, 'carry') && Q.chips > 0) { Q.chips--; P.chips++; }
      if (has(c, 'allin')) P.chips *= 2;
      if (has(c, 'gust')) lift(c, 2);
      waved(P, pl, c);
      if (has(c, 'ram')) { const L = P.sides[o].filter(x => !x.pin); if (L.length && Q.open && !Q.sealed && roomFor(S, o, a.p)) { const x = weakest(L); P.sides[o].splice(P.sides[o].indexOf(x), 1); Q.sides[o].push(x); if (!has(x, 'miser')) Q.chips++; S.note += ` ${DEFS[x.id].name} is pushed to the ${POTNAME[a.p]} pot.`; filled(S, o); } }
      if (has(c, 'trade') && Q.open && !Q.sealed && !Q.locked[pl] && roomFor(S, pl, a.p)) { const L = P.sides[pl].filter(x => x !== c && !x.pin); if (L.length) { const x = strongest(L); P.sides[pl].splice(P.sides[pl].indexOf(x), 1); Q.sides[pl].push(x); tired(x); waved(Q, pl, x); if (!has(x, 'miser')) Q.chips++; if (isLeaf(x)) herd(x); S.note += ` ${DEFS[x.id].name} goes to the ${POTNAME[a.p]} pot.`; } }
      if (has(c, 'charged')) lift(c, P.sides[0].length + P.sides[1].length - 1);
      if (has(c, 'snatch') && P.sides[o].length) { const x = weakest(P.sides[o]); P.sides[o].splice(P.sides[o].indexOf(x), 1); S.note += ` ${DEFS[x.id].name} goes back to ${pl ? 'your' : "your opponent's"} hand.`; wipe(x); S.hands[o].push(x); }
      const ride = has(c, 'ferry') ? Q.sides[pl].filter(x => !x.pin) : [];          // (a frozen card can't move, not even by boat)
      if (ride.length && roomFor(S, pl, a.to)) { const x = weakest(ride); Q.sides[pl].splice(Q.sides[pl].indexOf(x), 1); P.sides[pl].push(x); tired(x); lift(x, 2); waved(P, pl, x); if (!has(x, 'miser')) P.chips++; S.note += ` ${DEFS[x.id].name} goes with it.`; }
      herd(c); if (ride.length && isLeaf(P.sides[pl][P.sides[pl].length - 1]) && P.sides[pl][P.sides[pl].length - 1] !== c) herd(P.sides[pl][P.sides[pl].length - 1]);
      if (has(c, 'splash')) for (const x of P.sides[pl]) if (x !== c) lift(x, 2);
      filled(S, pl);
      S.cutter = c; if (has(c, 'charge')) { const can = cuttable(P, o); if (can.length) cutCard(S, P, o, strongest(can), 2); }
      if (has(c, 'race')) { const can = cuttable(P, o); if (can.length) cutCard(S, P, o, strongest(can), Math.min(3, c.moved)); }
      if (has(c, 'breath')) for (const x of cuttable(P, o)) cutCard(S, P, o, x, 1);
      if (has(c, 'hatch')) { const into = FX[c.id].into; c.v += DEFS[into].val - baseOf(c.id); c.id = into; }          // (the same card, grown: what was done to it stays done)
      return `${was} moves from the ${POTNAME[a.p]} pot to the ${POTNAME[a.to]} pot${DEFS[c.id].from ? ' and grows into ' + DEFS[c.id].name : ''}.${houseIs(S, 'nofold') ? ` It is now ${c.v}.` : ''}${S.note}${cutsSaid(S)}`; }
    if (a.t === 'fold') { const P = S.pots[a.p], n = P.sides[pl].length, take = P.chips + gleans(P, o); for (const c of P.sides[pl]) { if (houseIs(S, 'forge')) c.up = (c.up || 0) + 1; if (!P.sealed && has(c, 'climb')) c.up = (c.up || 0) + 3; wipe(c); S.hands[pl].push(c); } P.sides[pl] = []; S.won[o] += take; P.open = false; P.winner = o; P.folded = pl; P.took = take; return `Folds the ${POTNAME[a.p]} pot: ${n} card${n > 1 ? 's go' : ' goes'} back to ${pl ? 'their' : 'your'} hand, and ${pl ? 'you get' : 'your opponent gets'} ${take} chip${take === 1 ? '' : 's'}.`; }
    S.stood[pl] = true; if (S.firstStand == null) { S.firstStand = pl; S.won[pl] += RULES.standFirst; if (RULES.standFirst) return `Stands first and gets ${RULES.standFirst} chip.`; } return 'Stands.';
  }
  // who a pot would go to if it were counted now: 0, 1, or -1 for a split. A Millstone Man takes a tie, unless both sides have one
  // (the Rival: one against one is his, whatever the numbers say)
  const duels = P => { if (P.sealed || P.sides[0].length !== 1 || P.sides[1].length !== 1) return -1; const a = has(P.sides[0][0], 'duel'), b = has(P.sides[1][0], 'duel'); return a === b ? -1 : a ? 0 : 1; };
  function leader(P) {
    const q = duels(P); if (q >= 0) return q; const a = total(P, 0), b = total(P, 1); if (a !== b) return a > b ? 0 : 1; if (P.sealed) return -1;
    const w0 = P.sides[0].some(x => has(x, 'weight')), w1 = P.sides[1].some(x => has(x, 'weight')); return w0 === w1 ? -1 : w0 ? 0 : 1;
  }
  // when both have stood (or every pot is shut): what waits for the count happens, then the higher total takes each pot; a tie splits it
  function settle(S) {
    const before = S.won.slice();
    for (const P of S.pots) if (P.open && !P.sealed) for (const pl of [0, 1]) for (const c of P.sides[pl]) {
      if (has(c, 'seal')) { S.cutter = c; for (const x of cuttable(P, 1 - pl)) cutCard(S, P, 1 - pl, x, 1); S.cutter = null; }
      if (has(c, 'wait')) { const can = cuttable(P, 1 - pl); if (can.length) { S.cutter = c; cutCard(S, P, 1 - pl, strongest(can), 4); S.cutter = null; } }
      if (has(c, 'bill')) { S.cutter = c; for (const x of cuttable(P, 1 - pl)) cutCard(S, P, 1 - pl, x, 3); S.cutter = null; } }
    for (const P of S.pots) if (P.open) { const w = leader(P); P.open = false; P.winner = w;
      if (w < 0) { const h = Math.floor(P.chips / 2); S.won[0] += h; S.won[1] += h; P.took = h; } else { const kept = !P.sealed && P.sides[1 - w].some(x => has(x, 'keep')) ? Math.min(2, P.chips) : 0; P.kept = kept; P.took = P.chips - kept + gleans(P, w); S.won[w] += P.took; S.won[1 - w] += kept; } }
    S.over = true;
  }
  // whose turn is next. Returns notes for the log (a player with nothing left to do stands)
  function advance(S) {
    const notes = [];
    for (;;) {
      if (S.pots.every(P => !P.open)) S.stood = [true, true];
      if (S.stood[0] && S.stood[1]) { settle(S); return notes; }
      if (S.ask) { S.turn = 1 - S.ask.by; return notes; }
      const nx = S.next != null ? S.next : S.stood[1 - S.turn] ? S.turn : 1 - S.turn; S.turn = nx; S.next = null;
      // (folding alone is no reason to wait: with no card to play and no Leaf to move, the side stands by itself)
      if (legal(S, nx).some(m => m.t === 'play' || m.t === 'move')) return notes;
      // (it is still a stand: the first to do it takes the chip. Until 2026-12-22 it did not, and in 1 game in 4 the chip went to whoever stood second)
      S.stood[nx] = true; const f = S.firstStand == null; if (f) { S.firstStand = nx; S.won[nx] += RULES.standFirst; }
      notes.push([nx, 'Nothing left to play. Stands' + (f && RULES.standFirst ? ` first and gets ${RULES.standFirst} chip.` : '.')]);
    }
  }

  // ---------------------------------------------------------------- how they think
  // One move ahead. A pot is worth its chips times how safe the lead looks; a card in hand is worth a play later.
  const cardWorth = c => 0.6 + 0.12 * c.v, HELD = 0.8;          // (HELD: what a raise has to gain, in chips, before it is used up. Without it they would raise the first pot they lead)
  function judge(S, pl) {
    // (a raise not answered yet is worth what it will be after the answer that suits the other side best)
    if (S.ask) { const r = 1 - S.ask.by; let b = -1e9, out = 0; for (const a of legal(S, r)) { const T = clone(S); make(T, r, a); const e = judge(T, r) - (a.t === 'fold' ? 0.3 : 0); if (e > b) { b = e; out = pl === r ? e : judge(T, pl); } } return out; }
    const o = 1 - pl; let s = S.won[pl] - S.won[o];
    for (const P of S.pots) if (P.open) { if (!P.sides[0].length && !P.sides[1].length) continue;
      let d = total(P, pl) - total(P, o); if (!d) { const w = leader(P); d = w < 0 ? 0 : w === pl ? 0.6 : -0.6; } const q = duels(P); if (q >= 0) d = q === pl ? Math.max(d, 2.5) : Math.min(d, -2.5);
      if (!S.stood[pl] && !S.stood[o]) { d += 0.6 * (P.beacon[pl] - P.beacon[o]); for (const side of [pl, o]) for (const c of P.sides[side]) if (has(c, 'hatch') && !c.moved) d += side === pl ? 0.7 : -0.7; }
      s += (P.chips + (d > 0 ? gleans(P, pl) : d < 0 ? gleans(P, o) : 0)) * (S.stood[o] || P.locked[o] > 1 ? Math.sign(d) : Math.tanh(d / 3)); }
    if (!S.stood[pl] && !S.stood[o]) s += S.hands[pl].reduce((t, c) => t + cardWorth(c), 0);
    // (their hand is face down: the brain knows how many cards they hold, not which, so each counts as an average card. 2026-12-22)
    if (!S.stood[o]) s -= S.hands[o].length * cardWorth({ v: 3.4 }) * (S.stood[pl] ? 1.5 : 1);
    return s;
  }
  function choose(S, pl, who) {
    let best = null, bs = -1e9;
    for (const a of legal(S, pl)) {
      const T = clone(S); apply(T, pl, a);
      let e = judge(T, pl) + (Math.random() - 0.5) * who.noise;
      if (a.t === 'fold') e += who.fold - 0.3 + (S.ask ? (who.scare || 0) * 8 : 0);
      if (a.t === 'move') e -= 0.25;          // (a move has to earn its turn)
      if (a.t === 'raise') e -= HELD;
      if (e > bs) { bs = e; best = a; }
    }
    return best;
  }
  function sim(n = 200, foe = 'dealer', deck = START_DECK) {
    const F = FOES.concat(BOSS).find(f => f.id === foe), r = { win: 0, lose: 0, draw: 0, folds: [0, 0], turns: 0, chips: [0, 0] };
    for (let k = 0; k < n; k++) { const S = newGame(deck, F.deck, k % 2); let guard = 0;
      while (!S.over && guard++ < 200) { const pl = S.turn, a = choose(S, pl, pl ? F : ME_AI); if (a.t === 'fold') r.folds[pl]++; apply(S, pl, a); advance(S); r.turns++; }
      if (!S.over) throw new Error('a game did not end');
      r[S.won[0] > S.won[1] ? 'win' : S.won[0] < S.won[1] ? 'lose' : 'draw']++; r.chips[0] += S.won[0]; r.chips[1] += S.won[1]; }
    r.turns = +(r.turns / n).toFixed(1); r.chips = r.chips.map(c => +(c / n).toFixed(1)); return r;
  }

  // ---------------------------------------------------------------- TABLE TRICKS (2026-12-21)
  // The user: "continue developing this mode a bit to make it more fun and user friendly ... study other minigame card games like witcher 3 gwent,
  // hearthstone, queens blood". Queen's Blood's set challenges teach its rules by doing; these are that, for this game. They have stood; you have a few
  // moves to win the table. Each was checked with a solver (every line of play tried): one or two lines win, standing at once loses, and from the
  // third on the game's own brain does not find the way. line: a winning line, for the hint.
  const TRICKS = [
    { name: 'THE CUT', moves: 1, hand: ['b3'], pots: [{ chips: 4, them: ['l4'], you: ['s3'] }, { chips: 3, them: ['s5'], you: ['c2'] }, { chips: 2, them: ['c2'], you: ['l3'] }],
      teach: "A Blade cuts your opponent's highest card in its pot by 2. Stones can't be cut.", why: "Play it in the left pot. Your opponent's Leaf 4 drops to 2, and your 6 wins. In the middle there is only a Stone, so there is nothing to cut.",
      line: [{ t: 'play', i: 0, p: 0 }] },
    { name: 'LIFT THEM ALL', moves: 1, hand: ['c2'], pots: [{ chips: 5, them: ['s5', 's4'], you: ['b4', 'l3'] }, { chips: 4, them: ['l4'], you: ['s3'] }, { chips: 2, them: ['c3'], you: ['b3'] }],
      teach: 'A Cup gives +1 to your other cards in its pot.', why: 'You have two cards in the left pot, so the Cup adds 4 there: 2 of its own, and 1 for each of them. That is 11 against 9, for the biggest pot.',
      line: [{ t: 'play', i: 0, p: 0 }] },
    { name: 'STONE ON STONE', moves: 2, hand: ['s5', 's3'], pots: [{ chips: 2, them: ['c4', 'c3'], you: [] }, { chips: 4, them: ['b4'], you: [] }, { chips: 5, them: ['c3'], you: [] }],
      teach: 'You have two Stones and two moves. Each card you play adds 1 chip to its pot.', why: 'The 5 beats the 4 in the middle. The 3 ties the right pot, so you get half of its 6 chips. The left pot was too small to fight for.',
      line: [{ t: 'play', i: 0, p: 1 }, { t: 'play', i: 0, p: 2 }] },
    { name: 'THE LEAF GOES', moves: 2, hand: ['l3'], pots: [{ chips: 3, them: ['l2', 'c1'], you: ['l4'] }, { chips: 4, them: ['s6'], you: [] }, { chips: 2, them: ['l2', 'c3'], you: [] }],
      teach: 'After you play a Leaf, you can move it to another pot once.', why: 'Play the 3 in the middle, then move your 4 there too. That is 7 against 6. You were losing the left pot anyway.',
      line: [{ t: 'play', i: 0, p: 1 }, { t: 'move', p: 0, i: 0, to: 1 }] },
    { name: 'TWO CUPS', moves: 2, hand: ['c1', 'c3'], pots: [{ chips: 4, them: ['s6'], you: [] }, { chips: 2, them: ['l4'], you: ['c2'] }, { chips: 2, them: ['s6', 'c1'], you: ['s5'] }],
      teach: 'Read each card before you play it. The order matters.', why: 'The Lantern Moth goes first, and gives the next card +2. Then the Stag gives the Moth +1. That is 2 and 5, so 7 against 6. The other way round you only get 5.',
      line: [{ t: 'play', i: 0, p: 0 }, { t: 'play', i: 0, p: 0 }] },
    { name: 'LET IT GO', moves: 3, fold: true, hand: ['b4', 'b3'], pots: [{ chips: 2, them: ['c4', 's5'], you: ['b1', 's3'] }, { chips: 3, them: ['c3'], you: [] }, { chips: 4, them: ['s4'], you: [] }],
      teach: 'If you fold a pot, you get your cards back.', why: 'You can\'t win the small left pot, so fold it. Now you have the Duskwing again. It cuts by 3 if your opponent has only 1 card, so the Cup 3 drops to 0.',
      line: [{ t: 'play', i: 0, p: 2 }, { t: 'fold', p: 0 }, { t: 'play', i: 1, p: 1 }] },
    { name: 'EVERY EDGE', moves: 2, hand: ['b2', 'b1'], pots: [{ chips: 4, them: ['b4', 'l2'], you: ['c3', 'c3'] }, { chips: 4, them: ['l3', 'b4'], you: [] }, { chips: 3, them: ['l4', 'l3'], you: [] }],
      teach: 'Two Blades, one pot. Which one goes first?', why: "The 1 goes first, and cuts the 4. Then the 2 gets +1 for the other Blade, and cuts the 3. Your opponent's 7 is now a 3.",
      line: [{ t: 'play', i: 1, p: 1 }, { t: 'play', i: 0, p: 1 }] },
    { name: 'THE GREAT FIGHTS', moves: 3, hand: ['xTwo', 'xSaint', 'xAsOne'], pots: [{ chips: 3, them: ['s3'], you: [] }, { chips: 2, them: ['c2', 's6'], you: [] }, { chips: 4, them: ['s6'], you: [] }],
      teach: 'Three special cards. Read each one first.', why: 'Two As One goes in the left pot. Then play the Saint in the right pot: its +1 reaches the left one too, and makes it a tie. Two Who Stayed joins the Saint, and that is 10 against 6.',
      line: [{ t: 'play', i: 2, p: 0 }, { t: 'play', i: 1, p: 2 }, { t: 'play', i: 0, p: 2 }] },
  ];
  function trickGame(z) {
    const mk = s => { const [id, v] = s.split(':'), c = inst(id); if (v != null) { c.cut = c.v - +v; c.v = +v; } return c; };
    return { pots: z.pots.map(q => ({ chips: q.chips, open: true, winner: null, folded: null, sides: [q.you.map(mk), q.them.map(mk)], beacon: [0, 0], locked: [0, 0] })),
      hands: [z.hand.map(mk), []], won: [0, RULES.standFirst], stood: [false, true], turn: 0, first: 1, firstStand: 1, raise: [0, 0], ask: null, next: null, over: false, hits: [], last: 0 };
  }
  // ---------------------------------------------------------------- THE LONG NIGHT (2026-12-21): a draft, from Hearthstone's Arena
  // Pick one card of three, twelve times, from every card in the game (yours or not), then sit at each of the seven town tables in turn with that deck. Three
  // losses end the night. The further you get, the more cards you keep (cards you do not have yet). The limit you start with still holds, so a dear pick now means cheap ones later.
  const NIGHT_LOSS = 3, NIGHT_PAY = [0, 0, 1, 1, 2, 2, 3, 4];
  // (The points limit does hold: without it, taking the biggest card every time cleared all seven tables in more than half of 400 simulated nights.
  // So each offer is only cards the deck can still afford, keeping enough for the picks still to come: enough for the third cheapest card each time and not the cheapest, so there are always three to choose from. And only cards you have
  // not picked: a deck holds one of each, and a card's cost was measured that way.)
  function nightOffer(picks = []) {
    const free = Object.keys(DEFS).filter(id => !DEFS[id].from && !((DEFS[id].only || (HOST && DEFS[id].shop)) && !SAVE.coll.includes(id)) && !picks.includes(id)).sort((a, b) => costOf(a) - costOf(b)), left = DECK_PTS - deckPts(picks), later = DECK_N - picks.length - 1;
    const ok = id => free.includes(id) && costOf(id) + deckPts(free.filter(x => x !== id).slice(2, 2 + later)) <= left;
    const plain = START.filter(ok), sig = free.filter(id => DEFS[id].sig && ok(id)), out = [];
    for (let k = 0; out.length < 3 && k < 200; k++) { const L = sig.length && Math.random() < 0.3 ? sig : plain; const id = L === sig ? prizeFrom(L) : L[Math.floor(Math.random() * L.length)]; if (id && !out.includes(id)) out.push(id); }
    return out;
  }
  // a move, said plainly (for the hint)
  function sayMove(S, a) {
    const nm = c => `${DEFS[c.id].name} (${SUIT[DEFS[c.id].suit].name} ${c.v})`;
    return a.t === 'play' ? `play ${nm(S.hands[0][a.i])} in the ${POTNAME[a.p]} pot.` : a.t === 'move' ? `move ${nm(S.pots[a.p].sides[0][a.i])} to the ${POTNAME[a.to]} pot.`
      : a.t === 'fold' ? `fold the ${POTNAME[a.p]} pot.` : a.t === 'raise' ? `raise the ${POTNAME[a.p]} pot.` : a.t === 'stay' ? `stay in the ${POTNAME[a.p]} pot.` : 'stand.' + (() => { if (S.pots.some(P => P.sealed && P.open)) return ''; const T = clone(S); settle(T); return T.won[0] > T.won[1] ? ' You are ahead.' : ''; })();          // (with a pot face down nobody knows who is ahead)
  }

  // ---------------------------------------------------------------- your cards, and a match played off the table
  const deckPts = d => d.reduce((s, id) => s + costOf(id), 0), deckMax = () => DECK_PTS + PTS_STEP * FOES.filter(f => SAVE.won[f.id]).length, deckOk = () => SAVE.deck.length === DECK_N && deckPts(SAVE.deck) <= deckMax();
  const duel = (A, B) => { const S = newGame(A.deck, B.deck, Math.random() < 0.5 ? 0 : 1); let n = 0; while (!S.over && n++ < 300) { const pl = S.turn; apply(S, pl, choose(S, pl, pl ? B : A)); advance(S); } return S.won[0] === S.won[1] ? (Math.random() < 0.5 ? 0 : 1) : S.won[0] > S.won[1] ? 0 : 1; };
  // which of them you win: a rare one is likelier than a legendary one, and a card of two suits is the rarest
  const prizeFrom = L => { const w = L.map(id => ({ rare: 3, legend: 2, two: 1 })[DEFS[id].tier] || 3); let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) if ((r -= w[i]) < 0) return L[i]; return L[L.length - 1]; };
  const unowned = () => Object.keys(DEFS).filter(id => DEFS[id].sig && !DEFS[id].only && !(HOST && DEFS[id].shop) && !SAVE.coll.includes(id) && (!HOST || HOST.met.includes(id)));          // (in the game a card is won from its own foe first, so a cup only pays those you have met)
  // (2026-12-22: the screens moved to tools/threepots-ui.js when they were made again. This file is the rules, the cards, who you play and how they think.)
  const reset = () => { for (const k in SAVE) delete SAVE[k]; Object.assign(SAVE, fresh()); keep(); };
  // how loud, and how fast they play (the options, threepots-menus.js). sound, music: 0 to 10, 8 is how loud it was made. speed: 0 slow, 1 as it was, 2 fast
  const opt = () => SAVE.opt || (SAVE.opt = { sound: 8, music: 8, on: true, speed: 1 }), loud = n => (HOST ? n / 10 : Math.pow(n / 8, 1.6)), flipMusic = () => { const O = opt(); O.on = !O.on; if (O.on && !O.music) O.music = 8; keep(); };
  if (HOST) Object.assign(opt(), HOST.opt);          // (as loud as the game is set. Changed here, it changes there)
  return { host: HOST, sim, RULES, KNACK, FX, TRICKS, FOES, BOSS, DEFS, save: SAVE, reset, opt, loud, flipMusic, get music() { return opt().on && opt().music > 0; }, song: 'cards', HOUSE, core: { newGame, trickGame, potsFor, apply, advance, inst, instIn, total, leader, cuttable, movesLeft, legal, canRaise, brim, settle, clone },
    parts: { home: S => { S.hold = false; const r = goHome(S); juggle(S); return r; }, moored, roomFor, SUIT, NICK, START, DECK_N, DECK_PTS, SLOTS, TALK, TALK_END, TALK_OPEN, clockWords, POTNAME, NIGHT_LOSS, NIGHT_PAY, foeAt, bossOpen, houseIs, slotsOf, houseGame, houseName, houseText, nightOffer, sayMove, HELD, choose, is, suitsOf, prizeFrom, blocked, gleans, textOf, knackOf, costOf, baseOf, duels, hush: v => { hush = !!v; }, judge, shuffle, keep, deckPts, deckMax, PTS_STEP, deckOk, duel, unowned, seated } };
})();
