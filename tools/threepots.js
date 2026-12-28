'use strict';
// THREE POTS, a beta to try the rules (2026-12-21): the Dealer's card game. This file is the rules, the cards, the people you play and how they
// think. The screens are tools/threepots-ui.js. Not wired into the game; tools/threepots.html runs it.
//
// The rules: three pots, and mana. Each turn you have a little more of it. Play as many cards as you can pay for (three of yours fit in each pot), move Leaves, fold a pot, then end your turn.
// T2. Free attacks trade current power. A full row may replace a cheap card once without adding a placement chip.
// Fold now or double and settle after the responder's next turn. Most chips wins unless life reaches zero.
// To measure the opponents: TP.sim(400, 'dealer') in the console plays the same brain in your seat.
const TP = (() => {
  // ---------------------------------------------------------------- the cards
  const SUIT = {
    blade: { name: 'Blade', text: "When played: cut your opponent's highest card here by 2.", col: '#c8401c', dark: '#6a1c10', ink: '#f4e6cc',
      px: ['......##', '.....###', '....###.', '#..###..', '.####...', '.###....', '#.##....', '##..#...'] },
    cup: { name: 'Cup', text: 'When played: give your other cards here +1.', col: '#ffc062', dark: '#8a5a10', ink: '#120d0e',
      px: ['########', '########', '.######.', '..####..', '...##...', '...##...', '..####..', '.######.'] },
    leaf: { name: 'Leaf', text: 'Can move to another pot once. Moving costs 1 mana.', col: '#3c9060', dark: '#16402a', ink: '#f4e6cc',
      px: ['....####', '..######', '.######.', '.#####..', '#####...', '####....', '.#......', '#.......'] },
    stone: { name: 'Stone', text: "Can't be cut.", col: '#8a7c78', dark: '#45383a', ink: '#f4e6cc',
      px: ['..####..', '.######.', '########', '########', '########', '########', '.######.', '..####..'] },
  };
  const DEFS = {};
  const def = (id, suit, val, name, o = {}) => (DEFS[id] = Object.assign({ id, suit, val, name }, o));
  def('b1', 'blade', 1, 'Duskwing'); def('b2', 'blade', 2, 'Ash Jackal'); def('b3', 'blade', 3, 'Ashwalker'); def('b4', 'blade', 4, 'Mire Stalker');
  def('c1', 'cup', 1, 'Lantern Moth'); def('c2', 'cup', 3, 'Gleaner'); def('c3', 'cup', 3, 'White Stag'); def('c4', 'cup', 4, 'Millstone Man');
  def('l2', 'leaf', 2, 'Storm Kite'); def('l3', 'leaf', 3, 'Tusker'); def('l4', 'leaf', 4, 'Fogfang'); def('l5', 'leaf', 5, 'Ember Whelp');
  def('s3', 'stone', 3, 'Cinder Beetle'); def('s4', 'stone', 4, 'Road Ogre'); def('s5', 'stone', 5, 'Sparring Golem'); def('s6', 'stone', 6, 'Rockjaw');
  // (2026-12-22, the user: "maybe add more plain cards and a way to increase deck limit? idk it feels like deck building is a bit disjointed". Measured: a deck
  // built round one suit won no more than the mixed one you start with, and one of Leaves far less. So each suit has two more, both from the road: one that is
  // worth more the more of that suit you play, and one that ties the suit to something the other three do.)
  def('bCold', 'blade', 2, 'Cold Blades'); def('bPick', 'blade', 3, 'Cinder Picker'); def('cLamp', 'cup', 2, 'Lamp-tail'); def('cFire', 'cup', 3, 'Brazier Bearer');
  def('lToad', 'leaf', 2, 'Coal Toad'); def('lRam', 'leaf', 3, 'Thunder Ram'); def('sCairn', 'stone', 2, 'Cairn'); def('sMail', 'stone', 3, 'Hollow Mail');
  // (2026-12-24, with the deck you draw from. The user: "maybe we can make some have effects like draw cards/reshuffle cards into your deck on new cards or old cards without effects? variations are good
  // too!" One more plain card to a suit, all four from the first road. Mire Stalker was the only old card with nothing written on it, and draws now. Eight special ones are further down)
  def('bCrawl', 'blade', 3, 'Mine Crawler'); def('cOwl', 'cup', 2, 'Hush Owl'); def('lSwarm', 'leaf', 2, 'The Swarm'); def('sShell', 'stone', 2, 'Shellback');
  // the cards you win. Each keeps its suit's rule and adds one thing (FX below).
  // from: whose card it is, by the name the game gives them. (The rule of each was written from the name and the plan's drafts, not from
  // every fight's own file: the builder should read the foe's file and say where a rule misses what the fight is about.)
  // How rare each one is (2026-12-23, the user: "id love if special cards had their own special play animation and hovering/holding animation like hearthstone legendaries do (maybe we can
  // reclassify cards as legendary etc)"): the elites are RARE, the bosses are LEGENDARY and keep the dragon on their frame. Every one of them has its own way of coming down and of being held
  // (tools/threepots-legend.js).
  // And TWO SUITS (the same message: "maybe we can even add some cross class cards like blade leaf? i think we have a leaf that behaves like a blade too, those would be super special cards").
  // One for each pair, six in all. It does what both its suits do and counts as both, for every card that asks. Each was a card that half did the other suit's work already.
  const SP = (id, suit, val, name, from) => def(id, suit, val, name, { sig: true, tier: 'legend', who: from }), RARE = (...a) => Object.assign(SP(...a), { tier: 'rare' }), TWO = (id, suit, suit2, ...a) => Object.assign(SP(id, suit, ...a), { tier: 'two', suit2 });
  SP('xDealer', 'cup', 4, 'The Old Hand', 'The Dealer'); SP('xMason', 'stone', 4, 'Keystone', 'Shell Beast'); SP('xGrinder', 'blade', 3, 'Whet Edge', 'The Ember Smith');
  SP('xBearer', 'stone', 5, 'Frozen Bearer', 'The Frozen Bearer'); SP('xSun', 'blade', 4, 'Black Sun', 'The Black Sun'); SP('xHands', 'stone', 4, "Giant's Hands", "The Giant's Hands"); SP('xHunter', 'leaf', 4, 'Hunter', 'The Hunter'); SP('xStranger', 'stone', 5, 'Stranger', 'The Stranger');
  SP('xInk', 'blade', 3, 'Ink Master', 'The Ink Master'); SP('xSable', 'blade', 3, 'Sable', 'Sable'); SP('xSix', 'blade', 2, 'Six-Shot', 'Six-Shot'); SP('xShroud', 'blade', 4, 'Shrouded Man', 'The Shrouded Man');
  SP('xCollector', 'stone', 4, 'Collector', 'The Collector'); SP('xSaint', 'cup', 3, 'Saint', 'The Saint'); TWO('xNobody', 'leaf', 'stone', 4, 'Nobody', 'Nobody'); TWO('xAsOne', 'blade', 'cup', 2, 'Two As One', 'The Two As One');
  RARE('xAshMother', 'cup', 4, 'Ash Mother', 'The Ash Mother'); RARE('xPainter', 'blade', 2, 'Ash Painter', 'The Ash Painter'); RARE('xDancer', 'leaf', 3, 'Storm Dancer', 'The Storm Dancer'); RARE('xDiver', 'stone', 3, 'Diver', 'The Diver');
  RARE('xEel', 'leaf', 4, 'Cloud Eel', 'The Cloud Eel'); RARE('xGlutton', 'cup', 4, 'Glutton', 'The Glutton'); RARE('xHoard', 'stone', 4, 'Hoard Keeper', 'The Hoard Keeper'); RARE('xLancer', 'blade', 4, 'Scaled Lancer', 'The Scaled Lancer');
  RARE('xFell', 'leaf', 3, 'One Who Fell', 'The One Who Fell'); RARE('xPilgrim', 'cup', 3, 'Ash Pilgrim', 'The Ash Pilgrim'); RARE('xRoped', 'stone', 4, 'Roped Man', 'The Roped Man'); TWO('xSkiff', 'cup', 'leaf', 3, 'Skiff Man', 'The Skiff Man');
  RARE('xSleeper', 'stone', 3, 'Sleeper', 'The Sleeper'); RARE('xSurveyor', 'leaf', 3, 'Surveyor', 'The Surveyor'); RARE('xSweeper', 'blade', 3, 'Sweeper', 'The Sweeper'); TWO('xDrake', 'blade', 'leaf', 4, 'Drake', 'The Drake');
  RARE('xTamer', 'cup', 3, 'Brood Tamer', 'The Brood Tamer'); TWO('xKnight', 'blade', 'stone', 4, 'Thunder Knight', 'The Thunder Knight'); TWO('xTwo', 'cup', 'stone', 3, 'Two Who Stayed', 'The Two Who Stayed');
  // (2026-12-23, the user: "neither the Climber nor the Juggler has a card yet ... can we get these cards made too". The secret bosses that came after the first sixty)
  SP('xReaper', 'blade', 3, 'Moon Reaper', 'The Moon Reaper'); SP('xDrummer', 'leaf', 4, 'Storm Drummer', 'The Storm Drummer'); SP('xOutrider', 'leaf', 3, 'Outrider', 'The Outrider');
  SP('xMagistrate', 'stone', 4, 'Magistrate', 'The Magistrate'); SP('xClimber', 'cup', 3, 'Climber', 'The Climber'); SP('xJuggler', 'cup', 1, 'Juggler', 'The Juggler');
  // (2026-12-24, area 4: nine elites, three bosses and the Tailor. The user: "make the cards for the card game in turn". Each rule is the one the fight is about: docs/plan/68-three-pots.md, "Area 4's cards")
  RARE('xFigure', 'leaf', 4, 'Figurehead', 'The Figurehead'); RARE('xCaptain', 'blade', 3, 'Captain', 'The Captain'); RARE('xHeron', 'blade', 3, 'Heron', 'The Heron');
  RARE('xClerk', 'stone', 3, 'Night Clerk', 'The Night Clerk'); RARE('xBath', 'blade', 3, 'Bath Attendant', 'The Bath Attendant'); RARE('xBand', 'cup', 3, 'House Band', 'The House Band');
  RARE('xSignal', 'cup', 3, 'Signalman', 'The Signalman'); RARE('xSteve', 'stone', 4, 'Stevedore', 'The Stevedore'); RARE('xSwim', 'leaf', 4, 'Swimmer', 'The Swimmer');
  SP('xPilot', 'leaf', 3, 'Pilot', 'The Pilot'); SP('xHost', 'cup', 4, 'Host', 'The Host'); SP('xHarbour', 'stone', 4, 'Harbour Master', 'The Harbour Master'); SP('xTailor', 'blade', 3, 'Tailor', 'The Tailor');
  // (2026-12-24, area 5: nine elites, three bosses and the three secret bosses. Each rule is the thing you remember about the fight: docs/plan/76-area-5.md, 9.7)
  RARE('xOcto', 'stone', 1, 'Octopus', 'The Octopus'); RARE('xRocket', 'blade', 2, 'Rocketeer', 'The Rocketeer'); RARE('xEight', 'cup', 2, 'The Eight', 'The Eight');
  RARE('xChief', 'blade', 3, 'Fire Chief', 'The Fire Chief'); RARE('xWright', 'stone', 2, 'Shipwright', 'The Shipwright'); RARE('xKite', 'leaf', 5, 'Kite Fighter', 'The Kite Fighter');
  RARE('xPost', 'leaf', 4, 'Night Postman', 'The Night Postman'); RARE('xShadow', 'leaf', 2, 'Shadow Player', 'The Shadow Player'); RARE('xGlass', 'cup', 4, 'Glassblower', 'The Glassblower');
  SP('xWhaler', 'blade', 3, 'Whaler', 'The Whaler'); SP('xAdmirals', 'stone', 4, 'Two Admirals', 'The Two Admirals'); SP('xKeeper', 'cup', 4, 'Keeper', 'The Keeper');
  SP('xWeather', 'leaf', 6, 'Fair and Foul', 'Fair and Foul'); SP('xModel', 'stone', 3, 'Model Maker', 'The Model Maker'); SP('xLodger', 'leaf', 1, 'Lodger', 'The Lodger');
  // (2026-12-24, the Dealer's shop: four that nobody carries, one to a suit. shop: in the game they are only ever bought from him. On the card game's own page, where there is no money, they are
  // won like the rest. All four are people of the first area, so nothing further on is given away. Docs: plan 68, "The Dealer's shop")
  for (const a of [['xOx', 'stone', 4, 'Quarry Ox'], ['xSawyers', 'leaf', 3, 'Sawyers'], ['xSack', 'blade', 3, 'Sackhead'], ['xLamp', 'cup', 3, 'Lamplighter']]) { RARE(...a, 'The Dealer'); DEFS[a[0]].shop = true; }
  // (the same day, the user: "lets add some cards to the shop! like shop only cards, can be some normal enemies?" Twelve more, three to a suit, from all four areas. foe: whose card it is, by the
  // kind js/ knows them as: in the game he has it once you have met that enemy. Each does something no card did before, taken from what its fight is about)
  for (const [foe, ...a] of [['kegrunner', 'xKeg', 'leaf', 3, 'Keg Runner'], ['netter', 'xNetter', 'leaf', 4, 'Eel-Netter'], ['roof', 'xRoof', 'stone', 2, 'Thing on the Roof'], ['rodbearer', 'xRod', 'cup', 4, 'Rod Bearer'],
    ['stiltwalker', 'xStilt', 'leaf', 6, 'Stilt Walker'], ['swordplanter', 'xPlanter', 'blade', 3, 'Sword Planter'], ['ringwalker', 'xRing', 'blade', 3, 'Ring Walker'], ['anchorman', 'xAnchor', 'stone', 7, 'Anchor Man'],
    ['quiet', 'xQuiet', 'stone', 3, 'The Quiet'], ['barber', 'xBarber', 'blade', 3, 'Barber'], ['cook', 'xCook', 'cup', 2, 'Cook'], ['bellboy', 'xBell', 'cup', 3, 'Bell Boy'],
    // (and seven that work with your deck, or with theirs. The eighth is Lord Haru's, below)
    ['quickscale', 'xQuick', 'leaf', 3, 'Quickscale'], ['beadcounter', 'xBead', 'stone', 1, 'Bead Counter'], ['chaingang', 'xChain', 'stone', 4, 'Chain Gang'], ['ticketman', 'xTicket', 'blade', 5, 'Ticket Man'],
    ['porter', 'xPorter', 'cup', 3, 'Porter'], ['gull', 'xGull', 'leaf', 4, 'Gull'], ['laundress', 'xWash', 'cup', 3, 'Laundress']]) { RARE(...a, 'The Dealer'); Object.assign(DEFS[a[0]], { shop: true, foe }); }
  SP('xHaru', 'blade', 4, 'Lord Haru', 'Lord Haru');          // (the last secret boss without a card. He draws his sword, and you draw a card)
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
  const START = ['b1', 'b2', 'b3', 'b4', 'c1', 'c2', 'c3', 'c4', 'l2', 'l3', 'l4', 'l5', 's3', 's4', 's5', 's6', 'bCold', 'bPick', 'cLamp', 'cFire', 'lToad', 'lRam', 'sCairn', 'sMail', 'bCrawl', 'cOwl', 'lSwarm', 'sShell'];
  const START_DECK = ['b2', 'b3', 'b4', 'c1', 'c2', 'c3', 'l2', 'l3', 'l4', 's3', 's5', 's6'];
  // (is this card a Leaf? A card of two suits is a yes to both)
  const is = (id, suit) => DEFS[id].suit === suit || DEFS[id].suit2 === suit, suitsOf = id => (DEFS[id].suit2 ? [DEFS[id].suit, DEFS[id].suit2] : [DEFS[id].suit]);
  const DECK_N = 12, SLOTS = 3, ANTE = 2;
  // DRAWING (2026-12-24, the user: "please add drawing, start with 5 and draw?"). hand: what you are dealt. turn: how many you draw as each of your turns begins, the first one too. So you see all of
  // your 12 by turn seven without extra draws. An empty deck gives nothing. Play continues while either side can still act.
  const DRAW = { hand: 5, turn: 1 };
  // (Any twelve of your cards make a deck. From 2026-12-22 to 2026-12-24 every card had a cost and a deck a limit. The user: "slowly replacing your cards with better ones you get is nice too, no?
  // even if the whole deck is different. maybe i dont want the costs at all anymore!" So a card you win has to be better than one you have: the special cards that measured weak got a bigger number that day)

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
    sealed: { name: 'SEALED POT', text: 'Middle cards stay face down until paid. No attacks or life damage from this pot.' },
  };
  const RICH = 5, houseIs = (S, id) => !!S.house && S.house.id === id, slotsOf = S => (houseIs(S, 'four') ? 4 : SLOTS);
  // the rule for one game: the lucky suit is drawn afresh, and so is the Dealer's choice (never the one he picked last)
  // (HISRULES: the three his deck does best with. Measured 2026-12-24, with mana: it wins 54 in 100 under these and 45 under the other four)
  const HISRULES = ['nofold', 'forge', 'four'];
  let choseLast = null;
  const houseGame = id => (!id ? null : id === 'choice' ? (() => { const L = HISRULES.filter(k => k !== choseLast); choseLast = L[Math.floor(Math.random() * L.length)]; return Object.assign(houseGame(choseLast), { choice: true }); })() : id === 'lucky' ? { id, suit: ['blade', 'cup', 'leaf', 'stone'][Math.floor(Math.random() * 4)] } : { id });
  const CHOICE = { name: "DEALER'S CHOICE", text: 'He picks a rule that suits his deck. A new one each game.' };
  const many = s => (s === 'leaf' ? 'Leaves' : SUIT[s].name + 's');
  const houseName = h => (!h ? '' : h.id === 'choice' ? CHOICE.name : h.id === 'lucky' && h.suit ? `LUCKY ${many(h.suit).toUpperCase()}` : HOUSE[h.id].name);
  const houseText = h => (!h ? '' : h.id === 'choice' ? CHOICE.text : h.id === 'lucky' && h.suit ? `${many(h.suit)} are lucky this game. They all get +1.` : HOUSE[h.id].text);

  // ---------------------------------------------------------------- who you play
  // (Nobody's hand is ever shown: the user, 2026-12-22, "i dont think we should ever see the opponents hand". The Dealer's used to be.)
  // How they think is in tools/threepots-brain.js. mind: think (how many times they play the game on in their head for one move), rash (how often they don't, and play what looks best
  // this moment), slip (how near the best a move must look to be played now and then), fold (how much they like to fold; false: never), roam (the same for moving a Leaf). easy: the
  // Dealer's first game with you. The numbers were set by playing (threepots-lab.js town): each is a little harder than the one before, with the deck you would have by then.
  // (2026-12-24, the user: "lets make the opponents harder too? better AI? better deck builds?". New decks from what works together, and far less rash. It is rash that makes someone easy, not think)
  // fold and noise beside the name are for the quick brain (choose), which plays the cup's other tables
  // (2026-12-21, the user: "give npcs that duel their own unique decks too". These are the town's own people (js/town.js, js/keepers.js), each
  // with a deck built round the cards of the fights that suit them. Each stakes one card; the cup pays the rest. `trait` is a note for the
  // player on the list, not something anyone says: a line any of them speaks is dialogue and is written under DIALOGUE.md.)
  const FOES = [
    { id: 'dealer', lvl: 1, name: 'THE DEALER', trait: 'Plays a bit of everything. A good first game.', fold: 0, noise: 1.6, prize: 'xDealer', easy: { rash: 1, noise: 1.6 }, house: 'rich', mind: { think: 100, slip: 0.05, rash: 0.5, scare: 0.02 },
      deck: ['xDealer', 'lSwarm', 'xSweeper', 'c3', 'lRam', 'xDancer', 'xCollector', 's4', 'b4', 'l5', 'c4', 's6'] },
    { id: 'gate', lvl: 2, name: 'THE GATEKEEPER', trait: 'Plays lots of Stones, and you can\'t cut those. Never folds.', open: false, fold: -99, noise: 0.8, prize: 'xRoped', need: 'dealer', house: 'nofold', mind: { think: 150, slip: 0.04, rash: 0.5, fold: false },
      deck: ['xRoped', 'xMason', 's5', 'xHands', 'xHoard', 's4', 'xSleeper', 'xChain', 's3', 'xAshMother', 's6', 'sShell'] },
    { id: 'smith', lvl: 2, name: 'THE SMITH', trait: 'Plays lots of Blades. Folds early, then plays the same cards again.', open: false, fold: 0.8, noise: 0.6, prize: 'xGrinder', need: 'dealer', house: 'forge', mind: { think: 200, slip: 0.03, rash: 0.4, fold: 0.05, scare: 0.08 },
      deck: ['xGrinder', 'xInk', 'bCrawl', 'xHeron', 'xShroud', 'b4', 'xSable', 'xReaper', 'xDrake', 'xKnight', 'xTicket', 'xAsOne'] },
    { id: 'scholar', lvl: 3, name: 'THE SCHOLAR', trait: 'Plays small Cups that make each other bigger.', open: false, fold: 0.2, noise: 0.5, prize: 'xPilgrim', need: 'gate', house: 'four', mind: { think: 250, slip: 0.03, rash: 0.25 },
      deck: ['xPilgrim', 'xJuggler', 'xGlutton', 'xTwo', 'xSkiff', 'xSaint', 'c4', 'c3', 'xPorter', 'xClimber', 'xHost', 'cOwl'] },
    { id: 'spar', lvl: 3, name: 'THE SPARRING MASTER', trait: 'Plays Leaves that keep moving. Watch where they can go next.', open: false, fold: 0.3, noise: 0.5, prize: 'xFell', need: 'smith', house: 'feet', hard: 1, mind: { think: 500, slip: 0.01, rash: 0.05, roam: 0.03, scare: -0.04, bluff: 0.05 },
      deck: ['xFell', 'xEel', 'xSurveyor', 'xNobody', 'xDrake', 'xGull', 'xDancer', 'lRam', 'xSwim', 'l5', 'xAsOne', 'xQuick'] },
    { id: 'charm', lvl: 4, name: 'THE CHARM-MAKER', trait: 'Plays strange cards with strange rules. Read each one. Likes to bluff.', open: false, fold: 0.2, noise: 0.5, prize: 'xTamer', need: 'scholar', house: 'lucky', hard: 1, mind: { think: 600, slip: 0.01, rash: 0.04, bluff: 0.12 },
      deck: ['xTamer', 'xEel', 'xNobody', 'xTwo', 'xGlutton', 'xSkiff', 'xGull', 'xBead', 'xWash', 'xHeron', 'xSix', 'xStranger'] },
    { id: 'judge', lvl: 4, name: 'THE MAGISTRATE', trait: 'Plays cards from the big boss fights, and thinks far ahead. The hardest table in town.', open: false, fold: 0.1, noise: 0.7, prize: 'xSun', need: 'charm', house: 'sealed', hard: 2, mind: { think: 900, rash: 0.04 },
      deck: ['xSun', 'xMagistrate', 'xStranger', 'xBearer', 'xMason', 'xHands', 'xSix', 'xShroud', 'xHarbour', 'xHaru', 'xHost', 'xHoard'] },
  ];
  // The Dealer's second game (2026-12-22, the user: "then the dealer's second game". Plan 68, 2.3): the last table, and the card game's own secret boss. It opens once you have beaten all
  // seven. He stops going easy: his deck has five of the cards the town lost to you, All In and the six that go best with them (all seven until mana came: two of them held it back), he thinks further ahead than the
  // Magistrate and never plays without thinking, and he picks the rule. It is won for All In and the back of his cards. He is not in FOES: the cup and the long night are about the town's seven.
  const BOSS = { id: 'boss', lvl: 5, name: 'THE DEALER', row: 'THE DEALER, FOR REAL', trait: 'No more going easy. His deck has the best cards you won in town.', house: 'choice', prize: 'xAllIn', fold: 0.1, noise: 0.5, hard: 2, mind: { think: 1400, bluff: 0.03 },
    deck: ['xDealer', 'xRoped', 'xPilgrim', 'xFell', 'xSun', 'xAllIn', 'xTwo', 'xAsOne', 'xSleeper', 'xHoard', 'xNobody', 'xMagistrate'] };
  const foeAt = i => FOES[i] || BOSS, bossOpen = () => FOES.every(f => SAVE.won[f.id]);

  // ---------------------------------------------------------------- no card before its time
  // (2026-12-24, the user: "as a way to not spoil future cards you haven't gotten, can we have different levels of decks the enemies can use based on the progression of the player".)
  // The decks above are what everyone plays in the end. A card you should not have seen yet is left out of them, and one of its suit that is about as good is played in its place.
  //   in the game        you may see a card once you have met whoever is on it, or once it is yours. So their decks fill up as you get further along the road
  //   on its own page    there is no road, so it goes by who you have beaten (lvl beside each name): the first table plays cards of the first area, the later ones cards of the later areas
  // The same goes for the prizes, the Long Night's offers and the tricks. A prize you may not see yet lies face down until it is won.
  const AREA = {}; [
    'xDealer xAllIn xRival xMason xBearer xHunter xStranger xInk xSable xOx xSawyers xSack xLamp xKeg xNetter xRoof xQuick',
    'xGrinder xSun xSix xShroud xCollector xSaint xNobody xAsOne xAshMother xPainter xDancer xEel xHoard xLancer xPilgrim xDrake xTamer xKnight xReaper xDrummer xOutrider xRod xStilt',
    'xHands xDiver xGlutton xFell xRoped xSkiff xSleeper xSurveyor xSweeper xTwo xMagistrate xPlanter xRing xAnchor xQuiet xBead xChain',
    'xClimber xJuggler xFigure xCaptain xHeron xClerk xBath xBand xSignal xSteve xSwim xPilot xHost xHarbour xTailor xBarber xCook xBell xTicket xPorter xGull xWash xHaru',
    'xOcto xRocket xEight xChief xWright xKite xPost xShadow xGlass xWhaler xAdmirals xKeeper xWeather xModel xLodger',
  ].forEach((s, i) => s.split(' ').forEach(id => { AREA[id] = i + 1; }));
  const stage = () => (HOST ? 5 : bossOpen() ? 5 : Math.max(1, ...FOES.filter(f => SAVE.won[f.id]).map(f => f.lvl))), lvlOf = F => Math.max(F.lvl || 5, stage());
  const known = (id, lvl = stage()) => { const D = DEFS[id]; return !D.sig || SAVE.coll.includes(id) || id === 'xDealer' || id === 'xAllIn' || (HOST ? (D.shop && !D.foe) || HOST.met.includes(id) : (AREA[id] || 1) <= lvl); };
  // the deck they sit down with today. away: in the cup or the long night, where you meet people from further on
  function foeDeck(F, away) {
    const lvl = away ? stage() : lvlOf(F), out = F.deck.map(id => (known(id, lvl) ? id : null)), free = Object.keys(DEFS).filter(id => !DEFS[id].from && !DEFS[id].only && known(id, lvl) && !out.includes(id));
    F.deck.forEach((id, i) => { if (out[i]) return; const like = free.filter(q => suitsOf(q).some(s => is(id, s))), off = q => Math.abs(worthOf(q) - worthOf(id)), q = (like.length ? like : free).reduce((a, b) => (off(b) < off(a) ? b : a)); free.splice(free.indexOf(q), 1); out[i] = q; }); return out;
  }
  // may you see what they play for? And a picture for their row in the list: their prize, or the first of their cards of that suit. (Somebody you can't sit down with yet shows neither, unless you know the card)
  const shut = F => !!(F.need && !SAVE.won[F.need]), stakeSeen = F => known(F.prize, shut(F) ? stage() : lvlOf(F)), faceOf = F => (stakeSeen(F) ? F.prize : shut(F) ? null : foeDeck(F).find(id => suitsOf(F.prize).some(s => is(id, s))) || F.deck[0]);
  const tricksNow = () => TRICKS.filter(z => z.hand.concat(...z.pots.map(q => q.you.concat(q.them))).every(s => known(s.split(':')[0])));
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
  //   sig          they have just played their own card                  last    your last turn has just begun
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
      sig: "The Old Hand. It's been with me longer than this table.", last: "Your last turn. Don't leave any mana behind.",
      win: "That's the game. You played it well.", lose: "That's the game. The cards went my way this time.", draw: "Even, to the chip. I'll shuffle." },
    gate: { sit: 'Sit there, where I can still see the road.', again: 'Back again? The road is quiet. Deal.',
      cut: "Hm. Found one that wasn't stone.", fold: "I'll take those. I've never folded a pot in my life.",
      raise: "That pot's worth more to me. Raised.", stay: "I'm not going anywhere.",
      sig: "Rope's on. It all comes to that pot now.", last: "Last turn. You're not through the Gate yet.",
      win: "You got past me. That doesn't happen at the Gate.", lose: 'Turned back at the Gate. Come round again tomorrow.', draw: 'Neither of us gave an inch.' },
    smith: { sit: 'Let me wipe my hands. Right. Deal.', again: 'The forge can wait. Sit.',
      cut: 'Ha. That edge was sharper than mine.', hurt: 'Took a bit off that one.', fold: 'Pulling it out of the fire? Fair.',
      raise: "Let's get some heat under that one.", stay: "No. I'm keeping my hands on that one.",
      tfold: "Too hot. I'll take these back.", sig: 'There. Sharpened that one myself.', last: 'Last turn. Hit it hard.',
      win: 'Good work. Clean edges, all of it.', lose: "That's mine. Back to the anvil.", draw: "Even. I'll take that." },
    scholar: { sit: "Mind the book, it's open at the Cinder Beetles.", again: "Sit, sit. I've been reading up since last time.",
      cut: "Oh! I hadn't counted on that.", hurt: 'Sorry. I did count it twice.', fold: 'Interesting. You gave that one up early.',
      raise: "I've counted that one. I'd like to raise it.", stay: 'Let me see... No, I still like it. I\'ll stay.',
      sig: "The Ash Pilgrim. I've got two whole pages on him.", last: "That's your last turn. I've been keeping count.",
      win: 'Well played. I want to go back over that one.', lose: 'My game. I had it counted out three turns ago.', draw: 'Exactly even. I checked twice.' },
    spar: { sit: 'Sit up straight.', again: 'Again.',
      cut: 'Good. You were watching.', hurt: 'You left it open.', fold: 'You let that one go fast.', tfold: 'Take it.', raise: 'Raised. Well?', stay: "I'm still here.", last: 'Last turn. Look first.',
      win: 'Better.', lose: 'You looked at my Leaves too late.', draw: "Even. Go on, you're losing the evening." },
    charm: { sit: "Sit. I'll read your hand. Your cards, I mean.", again: 'Back for another reading?',
      cut: 'Rude! That one was lucky.', hurt: 'Bad luck. You should buy a charm.', fold: 'Superstitious? I like that.',
      raise: "Raised! Have I got it, or haven't I?", stay: 'Oh, I don\'t scare that easily.',
      sig: 'There. My Leaves always come when that one calls.', last: "Last turn! Cross your fingers. I've crossed mine.",
      win: 'Well! The cards like you.', lose: "The cards like me tonight. Come back when the moon's changed.", draw: "Even. That's an omen, that is." },
    judge: { sit: 'Seated, {time}.', again: 'Seated again, {time}. A fresh page, then.',
      cut: 'Cut, against the bench. Noted.', hurt: 'Cut, as the rules allow.', fold: 'Folded, the {pot} pot. So noted.',
      raise: 'I raise the {pot} pot. How do you answer?', stay: 'The bench will stay in.',
      sig: 'The Black Sun cuts my cards as well. Nobody is above it.', last: 'Your last turn, {time}. Take what time you need.',
      win: 'Judgment for you, {time}.', lose: 'Judgment for the bench, {time}.', draw: "No judgment. I'll hold it over." },
    // (his second game. The same man, just as fair, but he wants to win this one: he tells you what All In is about to do, and he says so when he was hoping you would stay in)
    boss: { sit: 'I went easy on you the first time. You knew that, didn\'t you?', again: "Back again? Good. I've picked us a new rule.",
      cut: 'I was counting on that one.', hurt: 'Not so easy this time.', fold: 'Good fold. I was hoping you\'d stay.',
      raise: "Let's play that one for more.", stay: "Raising me, at my own table? I'll stay.",
      tfold: 'Take that one. I can do without it.', sig: "You'll want to keep an eye on that card.", last: "Last turn. Come on, what have you been holding?",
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
  const RULES = { knacks: true, firstExtra: 0, raise: 1, stuck: true, life: 5, damageRound: 2 };
  // MANA (2026-12-24, the user: "should we have a mana system? can we balance it around that?", "like start at 3, go up each turn", then "build the mana system"). Plan 80.
  //   start, up   what you have on your first turn, and how much more on each turn after it. What is left at the end of a turn is gone
  //   max         the refill cap. A match can run for as many turns as the table needs.
  //   chips       first-player compensation for balance tests. Standard games start tied at zero.
  //   move        what it costs to move a Leaf
  // A card's price is measured by the lab, like its strength (threepots-costs.js). Folding is free, but a card that comes back has to be paid for again.
  const MANA = { start: 1, up: 1, max: 7, chips: 0, move: 1 };
  const manaAt = n => Math.min(MANA.max, MANA.start + MANA.up * (n - 1));
  const canBoost = (S, pl) => S.extra === pl && S.turn === pl && !S.ask && !S.opening && !S.over && !S.pass && !S.stood[pl] && S.mana[pl] < MANA.max;
  function boost(S, pl) {
    if (!canBoost(S, pl)) return false;
    S.extra = null;
    S.mana[pl]++;
    return true;
  }
  const priceOf = id => { const n = TPCosts.cost[DEFS[id].from || id]; return n == null ? Math.max(1, DEFS[id].val - 1) : n; };
  // a new table's mana: whoever goes first is on their first turn. (tn: which turn each side is on. pass: the turn is being ended. mana is null in a table trick: there you count moves)
  const manaOn = S => { S.hp = [RULES.life, RULES.life]; S.ko = 0; S.mana = [0, 0]; S.tn = [0, 0]; S.pass = S.acted = S.passed = false; S.tn[S.first] = 1; S.mana[S.first] = manaAt(1); S.extra = 1 - S.first; S.won[S.first] += MANA.chips; return S; };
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
    b1: { k: 'swoop', text: "When played: +2 if no enemy is here. If just 1 is here, cut it by 3 instead." },
    b2: { k: 'pack', text: "When played: +1 for each other Blade you have here." },
    b3: { k: 'burn', text: "When played: remove 1 chip here instead of adding 1." },
    b4: { k: 'draw', text: "When played: draw a card." },          // (a heron: one stab, and something is in its beak)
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
    // (with the deck you draw from)
    bCrawl: { k: 'drop', text: "When played: if you drew this card this turn, cut by 4 instead." },          // (it comes down off the ceiling before you knew it was there)
    cOwl: { k: 'roost', text: "When played: also give all cards in your deck +1." },          // (it keeps an eye on the ones you can't see)
    lSwarm: { k: 'flock', text: "Once per original: shuffle a +3 copy into your deck. Copies cannot copy." },
    sShell: { k: 'molt', text: "Each time you draw a card: +1." },          // (its plates grow back)
    // the Dealer and the two the beta began with
    xDealer: { k: 'chips', text: "When played: add 3 chips here instead of 1." },
    xMason: { k: 'plates', text: "Each time you play another Stone here: +1." },          // (its plates lap like roof tiles)
    xGrinder: { k: 'heat', text: "When played: cut by 1 more for each other Blade you have on the table." },
    // area bosses
    xBearer: { k: 'pin', text: "When played: freeze your opponent's highest card here. It can't move or go up." },
    xSun: { k: 'eclipse', text: "When played: cut all other cards here by 1 instead, even yours." },
    xHands: { k: 'cover', text: "Your other cards here can't be cut." },
    xHunter: { k: 'snatch', text: "Once per card, on move: return the lowest enemy card there to their hand." },          // (she carries one of you off)
    xStranger: { k: 'keep', text: "If you lose this pot at the count, keep 2 of its chips." },
    // the ones off the road
    xInk: { k: 'seal', text: "No cut when played. At this pot's count, cut all your opponent's cards here by 1." },
    xSable: { k: 'rift', text: "When played: cut your opponent's highest card on the table by 2 instead." },          // (Rift Fang: the blade comes out by the target)
    xSix: { k: 'six', text: "When played: shoot 6 times. Each cuts your opponent's highest card here by 1." },
    xShroud: { k: 'shut', text: "No cut when played. Each time your opponent plays here: cut their highest by 1." },
    xCollector: { k: 'suits', text: "When played: +1 for each other suit you have here." },
    xSaint: { k: 'saint', text: "When played: give your other cards here and your lowest card in each other pot +1." },
    xNobody: { k: 'mine', text: "If your opponent cuts one of your cards here, cut the card that did it instead." },
    xAsOne: { k: 'twice', text: "When played: cut twice, and give +2 instead of +1." },
    xReaper: { k: 'reap', text: "When played: cut your opponent's lowest card here to 0 instead." },          // (a field is cut from the bottom)
    xDrummer: { k: 'beat', text: "Each time you move a Leaf: add 1 more chip to that pot." },
    xOutrider: { k: 'race', text: "Can move 3 times. Each time: cut your opponent's highest card there by 1, 2, then 3." },          // (walk, canter, gallop)
    xMagistrate: { k: 'lock', text: "Lock enemy plays and moves here next turn. A raise cancels the lock." },
    xOx: { k: 'load', text: "When played: add 2 chips here instead of 1." },          // (he has carried stone all his life)
    xSawyers: { k: 'trade', text: "When this moves: send your highest card there to the old pot." },          // (one saw, two ends: one of them is always where the other was)
    xSack: { k: 'yoyo', text: "When played: cut by 1 instead. The first time, this comes back to your hand." },          // (his millstone is on a rope)
    xLamp: { k: 'wicks', text: "When played: give your lowest card in each other pot +1 instead." },          // (he lights them down the road, not here)
    // (the twelve from the road's own monsters)
    xKeg: { k: 'boom', text: "When this moves: cut all other cards there by 2, even yours." },          // (the keg is lit before he sets off)
    xNetter: { k: 'drag', text: "When this moves: bring your opponent's lowest card from the old pot." },          // (whatever is in the net comes along)
    xRoof: { k: 'hang', text: "You can have 3 other cards here." },          // (it hangs from the roof, so it takes nobody's place)
    xRod: { k: 'rod', text: "If this would be cut: +1 instead." },          // (he lives on what hits him)
    xStilt: { k: 'stilts', text: "If this would be cut: cut it to 1 instead." },          // (without the stilts, that's all there is)
    xPlanter: { k: 'plant', text: "Your other cards here cut by 1 more." },          // (every sword he plants adds a blow to his neighbours' moves)
    xRing: { k: 'bench', text: "When played: cut the highest card in your opponent's hand by 2 instead." },          // (the only one that reaches the bench)
    xAnchor: { k: 'anchor', text: "You can't fold this pot." },
    xQuiet: { k: 'hush', text: "Cards do nothing when played here, even yours." },
    xBarber: { k: 'trim', text: "When played: cut your opponent's highest card here to match their lowest instead." },
    xCook: { k: 'feed', text: "When played: also give the lowest card in your hand +2." },          // (he feeds his own side)
    xBell: { k: 'again', text: "When played: +2 mana this turn." },          // (he rings, and somebody goes straight away)
    // (the ones that work with a deck)
    xQuick: { k: 'bolt', text: "On move, if your deck has cards: shuffle this in, then draw 2 with +1 each." },          // (you never get to keep it, only what it drops)
    xBead: { k: 'beads', text: "When played: +1 for each card in your deck." },          // (she has counted them)
    xChain: { k: 'link', text: "When played: draw a Stone." },          // (pull one, and the next one comes too)
    xTicket: { k: 'ticket', text: "Once per card, on play: shuffle the highest enemy card here into their deck instead." },          // (no ticket, no seat)
    xPorter: { k: 'fetch', text: "When played: draw the highest card in your deck." },          // (he goes and gets the big one)
    xGull: { k: 'steal', text: "When this moves: draw the highest card in your opponent's deck." },          // (it was looking at your chips the whole time)
    xWash: { k: 'wash', text: "When played: shuffle your hand into your deck, then draw that many cards with +1 each." },
    xHaru: { k: 'iai', text: "When played: draw a card, then cut by its number instead." },          // (the sword and the card come out together)
    xClimber: { k: 'climb', text: "If you fold this pot, this comes back to your hand with +3." },
    xJuggler: { k: 'juggle', text: "+1 for each card in your hand." },
    xRival: { k: 'duel', text: "If you and your opponent each have only 1 card here, you win this pot." },
    // area 4's bosses, and the Tailor
    xPilot: { k: 'guide', text: "Your other cards here can move to another pot once." },          // (follow the light)
    xHost: { k: 'bill', text: "When played: give all other cards here +1. At this pot's count, cut your opponent's by 3." },          // (it was never free)
    xHarbour: { k: 'moor', text: "Your opponent can't fold this pot." },          // (nobody leaves without her say)
    xTailor: { k: 'sew', text: "When played: give what this cuts to your lowest other card here." },
    // area 5's bosses, and its three secret ones
    xWhaler: { k: 'hook', text: "Cut by 1 instead. Each time you play or move another card: cut the same card by 1 again." },          // (the harpoon is on a rope, and he has nowhere to be)
    xAdmirals: { k: 'agree', text: "When played: your lowest other card on the table gets the same number as this." },          // (two sisters, one rank)
    xKeeper: { k: 'beam', text: "Each time you play or move another card: add 1 chip to the left pot, then the middle, then the right." },          // (the light goes round)
    xWeather: { k: 'weather', text: "Each time you play or move another card: -4. The next time: +4." },          // (rain, then sun)
    xModel: { k: 'bottle', text: "When played: all cards here now can't be cut, moved or raised again." },          // (it's in the bottle)
    xLodger: { k: 'pawn', text: "Can move 2 times. The second time: +7." },          // (a pawn that gets to the other side)
    // area 5's elites
    xOcto: { k: 'arms', text: "When played: +1 for each other card you have on the table." },
    xRocket: { k: 'fuse', text: "No cut when played. After you play or move 2 more cards: cut all your opponent's cards here by 3." },
    xEight: { k: 'crew', text: "The first time you have 3 cards here: give all 3 cards here +2." },
    xChief: { k: 'douse', text: "When played: undo every + on your opponent's cards here." },          // (he puts it out)
    xWright: { k: 'season', text: "Each time you play or move a card with this in your hand: +1, up to +4." },          // (good oak wants time)
    xKite: { k: 'string', text: "Can move up to 5 times. Each time: -1." },
    xPost: { k: 'post', text: "When played: send your opponent's lowest card here to the pot with the fewest chips." },          // (it wasn't for you)
    xShadow: { k: 'shade', text: "When played: get the same number as the last card your opponent played." },
    xGlass: { k: 'shard', text: "If this is cut: it goes to 0 and cuts all your opponent's cards here by 2." },          // (it's only glass)
    // elites
    xFigure: { k: 'ram', text: "When this moves: send your opponent's lowest card there to the old pot." },          // (she can't stop, and they are in front of her)
    xCaptain: { k: 'broad', text: "The first time you have 3 cards here: cut all your opponent's cards here by 1." },          // (the brass spoke is at the top)
    xHeron: { k: 'wait', text: "No cut when played. At this pot's count, cut your opponent's highest card here by 4." },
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
    xGlutton: { k: 'eat', text: "When played: eat your weakest other card here. Gain its power plus 2." },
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
  // (what a card does is asked dozens of times for every move they try in their heads. So a card remembers the answer (kk), and for which card it was (ki): they get through about a tenth more)
  const kindOf = id => { const F = FX[id]; return F !== undefined && (RULES.knacks || !!DEFS[id].sig) ? F.k : ''; };
  const has = (c, k) => { if (c.ki !== c.id) { c.kk = kindOf(c.id); c.ki = c.id; } return c.kk === k; };
  const textOf = D => { const F = fxOf(D.id); return F ? F.text : SUIT[D.suit].text; };
  // How good a card is, in points: one more on a blank card's number is worth 1. It is measured, not chosen: tools/threepots-lab.js plays the game many thousands of times and writes
  // tools/threepots-costs.js. No screen shows it. BUILD FOR ME, the long night's offers and the opponents' guesses go by it. (A card the lab has not seen yet counts as its number)
  const worthOf = id => { const w = TPCosts.worth[DEFS[id].from || id]; return w == null ? DEFS[id].val : w; };
  const baseOf = id => (RULES.knacks && id === 'l5' ? 3 : DEFS[id].val);          // (the number a card enters at)
  let UID = 1;
  const inst = id => ({ id, v: baseOf(id), uid: UID++ });
  // up: what a house rule has added to a card for good (a lucky suit; each time it went back in the fire). It comes back to a hand with it
  const instIn = (S, id, up = 0) => { const c = inst(id), n = up || (houseIs(S, 'lucky') && is(id, S.house.suit) ? 1 : 0); if (n) { c.up = n; c.v += n; } return c; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const total = (P, pl) => { let s = 0; for (const c of P.sides[pl]) s += c.v; return s; };
  // A copy of the table, to try a move on. (By hand and not with JSON: the people in town play whole games in their heads, and this is four times as fast. A new field on a
  // card or a pot must be added here; tools/threepots-lab.js check plays the same games both ways. quiet: nobody reads what happens on a copy, so it is not put in words)
  const cc = c => ({ sleep: c.sleep, id: c.id, v: c.v, uid: c.uid, cut: c.cut, moved: c.moved, pin: c.pin, woke: c.woke, ash: c.ash, full: c.full, up: c.up, jug: c.jug, thrown: c.thrown, sent: c.sent, hook: c.hook, fuse: c.fuse, foul: c.foul, beam: c.beam, age: c.age, glass: c.glass, got: c.got, mix: c.mix, ki: c.ki, kk: c.kk });
  const clone = S => ({ hp: S.hp && S.hp.slice(), ko: S.ko, pots: S.pots.map(P => ({ reply: P.reply, swapped: P.swapped, chips: P.chips, open: P.open, winner: P.winner, folded: P.folded, took: P.took, kept: P.kept, sealed: P.sealed, raised: P.raised, locked: [P.locked[0], P.locked[1]], sides: [P.sides[0].map(cc), P.sides[1].map(cc)], beacon: [P.beacon[0], P.beacon[1]] })), hands: [S.hands[0].map(cc), S.hands[1].map(cc)], won: [S.won[0], S.won[1]], stood: [S.stood[0], S.stood[1]], turn: S.turn, first: S.first, raise: [S.raise[0], S.raise[1]], ask: S.ask && { p: S.ask.p, by: S.ask.by }, next: S.next, house: S.house, over: S.over, hits: [], did: [], last: S.last, lastV: S.lastV && [S.lastV[0], S.lastV[1]], note: '', quiet: true, mana: S.mana && [S.mana[0], S.mana[1]], tn: S.tn && [S.tn[0], S.tn[1]], pass: S.pass, acted: S.acted, passed: S.passed, extra: S.extra, opening: S.opening, decks: S.decks && [S.decks[0], S.decks[1]] });          // (decks: a deck is never changed in place, only put in another's stead, so a copy can hold the same one)
  // (whoever plays first held one card more: with even hands the first player won 34 games in 100, with the extra card 53. The rules have
  // changed since, and on 2026-12-22 the extra card had the first player winning 59 in 100 and even hands 46, so hands are even again.)
  // the empty table: three pots, by this house's rule
  const potsFor = house => [0, 1, 2].map(p => { const P = { chips: house && house.id === 'rich' && p === 1 ? RICH : ANTE, open: true, winner: null, folded: null, raised: false, sides: [[], []], beacon: [0, 0], locked: [0, 0] }; if (house && house.id === 'sealed' && p === 1) P.sealed = true; return P; });
  function newGame(deck0, deck1, first, house = null, opening = false) {
    const n = pl => DRAW.hand + (pl === first ? RULES.firstExtra : 0), D = [deck0, deck1].map(L => shuffle(L).map(id => instIn({ house }, id)));
    const S = manaOn({ pots: potsFor(house), house, decks: D.map((L, w) => L.slice(n(w))),
      hands: D.map((L, w) => L.slice(0, n(w))), won: [0, 0], stood: [false, false], turn: first, first, raise: [RULES.raise, RULES.raise], ask: null, next: null, over: false, hits: [], last: 0 });
    if (opening) S.opening = true;
    else dawn(S, first);
    return S;
  }
  // Set aside the unwanted cards until all replacements have been dealt. This is still the deal,
  // so a replacement doesn't trigger draw effects or count as drawn this turn.
  function redraw(S, indices) {
    if (!S.opening || indices.length > 2 || new Set(indices).size !== indices.length ||
        indices.length > S.decks[0].length || indices.some(i => !Number.isInteger(i) || !S.hands[0][i])) return false;
    const hand = S.hands[0], deck = S.decks[0].slice(), back = indices.map(i => hand[i]);
    for (const i of indices) hand[i] = deck.pop();
    if (back.length) S.decks[0] = shuffle(deck.concat(back));
    delete S.opening;
    dawn(S, S.first);
    return true;
  }
  // ---------------------------------------------------------------- your deck, and drawing from it
  // Nobody knows the order of a deck, not even whose it is, so which end is the top does not matter: it is the last one. A deck is never changed in place (see clone).
  // S.drew, S.sunk: what was drawn and what was shuffled in, for the screen. drew: { w, uid, from (whose deck), turn (it was a turn beginning, not a card) }. sunk: { w (into whose deck), uid, id, p, side, hand (it lay in a hand, not on the table), copy (it is a new card) }
  // o: from (whose deck), suit (only a card of that suit), best (the highest one), turn. Gives back the card, or null if there was none
  function drawCard(S, w, o = {}) {
    const f = o.from == null ? w : o.from, D = S.decks && S.decks[f]; if (!D || !D.length) return null; let i = D.length - 1;
    if (o.suit) while (i >= 0 && !is(D[i].id, o.suit)) i--; if (o.best) for (let j = i - 1; j >= 0; j--) if (D[j].v > D[i].v) i = j; if (i < 0) return null;
    const c = cc(D[i]); S.decks[f] = D.slice(0, i).concat(D.slice(i + 1)); c.got = S.tn ? S.tn[w] : 0; S.hands[w].push(c); if (!S.quiet) (S.drew = S.drew || []).push({ w, uid: c.uid, from: f, turn: !!o.turn });
    for (const P of S.pots) if (P.open && !P.sealed) for (const x of P.sides[w]) if (has(x, 'molt')) lift(x, 1); return c;
  }
  // a card goes into a deck, anywhere in it, and is as it was dealt again. (mix: from now on nobody knows if it is in the deck or in the hand)
  function sink(S, w, c, was = {}) { if (!S.quiet) (S.sunk = S.sunk || []).push(Object.assign({ w, uid: c.uid, id: c.id, v: c.v }, was)); wipe(c); c.got = 0; c.mix = true; const D = S.decks[w], i = Math.floor(Math.random() * (D.length + 1)); S.decks[w] = D.slice(0, i).concat(c, D.slice(i)); }
  // a turn begins: that many cards
  const dawn = (S, w) => { for (let k = 0; k < DRAW.turn; k++) drawCard(S, w, { turn: true }); juggle(S); };
  const fresh1 = (S, pl, c) => !!S.tn && !!c.got && c.got === S.tn[pl];          // (was it drawn this turn?)
  const isLeaf = c => is(c.id, 'leaf'), isStone = c => is(c.id, 'stone');
  const led = (c, S) => { for (const P of S.pots) if (P.open && !P.sealed) for (const side of P.sides) if (side.includes(c)) return side.some(x => x !== c && has(x, 'guide')); return false; };          // (does it lie beside the Pilot?)
  const movesLeft = (c, S) => (c.pin || !(isLeaf(c) || (S && (houseIs(S, 'feet') || led(c, S)))) ? 0 : (has(c, 'string') ? 5 : has(c, 'gust') || has(c, 'pawn') ? 2 : has(c, 'race') ? 3 : 1) - (c.moved || 0));
  const blocked = (S, pl, p, ignoreLock = false) => !S.pots[p].sealed && ((!ignoreLock && S.pots[p].locked[pl] > 0) || S.pots[p].sides[1 - pl].some(x => has(x, 'block')));          // (a Block card of theirs holds this pot's Leaves where they are. locked: for how many more of each side's turns the Magistrate keeps them out. It was the whole game for both sides at first, and the lab put a fair cost at 9: play it last on a pot you lead, and the pot is yours)
  // (the Night Clerk has two rooms for them; the Harbour Master won't let them fold)
  // (the Thing on the Roof hangs over the pot and takes no place in it, so its side holds one more. In a face-down pot it is a card like any other)
  const capOf = (S, pl, p) => slotsOf(S) + (S.pots[p].sealed ? 0 : S.pots[p].sides[pl].filter(x => has(x, 'hang')).length);
  const spaces = (S, pl, p) => {
    const P = S.pots[p], cap = capOf(S, pl, p);
    const limit = !P.sealed && P.sides[1 - pl].some(x => has(x, 'vacancy')) ? Math.min(cap, 2) : cap;
    return Math.max(0, limit - P.sides[pl].length);
  };
  const roomFor = (S, pl, p) => spaces(S, pl, p) > 0;
  // (why a side can't fold a pot: 'moor', the Harbour Master across from them. 'anchor', their own Anchor Man)
  const moored = (S, pl, p) => { const P = S.pots[p]; return P.sealed ? null : P.sides[1 - pl].some(x => has(x, 'moor')) ? 'moor' : P.sides[pl].some(x => has(x, 'anchor')) ? 'anchor' : null; };
  const hushed = (P, c) => !P.sealed && P.sides.some(L => L.some(x => x !== c && has(x, 'hush')));          // (the Quiet is in this pot: what is played into it does nothing)
  // RAISE (2026-12-23). Once a game, in your turn, you may raise a pot where you both have a card. Your opponent answers at once: they fold it, and you get its chips as they are, or they stay, and its
  // chips are doubled. Then your turn goes on: a raise is not a turn, and neither is the answer. (Backgammon's doubling cube works like this, and so does the snap in Marvel Snap. It is only worth
  // staying in if you would win that pot more often than about 1 time in 4.) Each pot can be raised once, and nobody can be raised after they have stood. S.raise: how many each side has left.
  // S.ask: { p, by }, a raise still to be answered. S.next: whose turn it is after the answer. Where nobody can fold (the Gatekeeper's table) there is nothing to answer, so the chips double at once
  // Not once both sides of it are full (2026-12-23, the user: "what about like we have 3 cards both sides on it and i use 2x?"). By then it is as good as decided: they folded 3 times in 4, so it gained
  // nothing, and where nobody can fold it was 8 chips for nothing (the raiser took 40 of 41 such pots). While one side has room there is still something to lose by raising
  const brim = (S, p) => S.pots[p].sides.every((L, w) => L.length >= capOf(S, w, p));
  const canRaise = (S, pl, p) => { const P = S.pots[p]; return S.raise[pl] > 0 && !S.ask && !S.stood[1 - pl] && P.open && !P.raised && P.sides[0].length > 0 && P.sides[1].length > 0 && !brim(S, p); };
  // every move a player may make now. { t: 'play', i, p } · { t: 'move', p, i, to } · { t: 'fold', p } · { t: 'raise', p } · { t: 'end' }, and to answer a raise only { t: 'fold', p } and { t: 'stay', p }
  // Search can spend the bonus as part of a move. Mark those moves so the UI can
  // keep them separate until the player actually presses the button.
  // A replacement uses a physical slot, even where a card effect limits entry.
  function replaceable(S, w, p, future = false) {
    const P = S.pots[p];
    if (!S.mana || !P.open || (!future && P.locked[w]) || (P.swapped & (1 << w)) || P.sides[w].length !== capOf(S, w, p)) return [];
    return P.sides[w].map((c, i) => priceOf(c.id) <= 2 ? i : -1).filter(i => i >= 0);
  }
  function legal(S, pl) {
    if (S.over) return [];
    if (S.ask) { const p = S.ask.p; return pl === S.ask.by ? [] : [{ t: 'fold', p }, { t: 'stay', p }]; }
    const mana = S.mana ? S.mana[pl] : Infinity, budget = mana + (canBoost(S, pl) ? 1 : 0);
    const L = [], noFold = houseIs(S, 'nofold'), room = p => S.pots[p].open && !S.pots[p].locked[pl] && roomFor(S, pl, p);
    S.hands[pl].forEach((c, i) => { const cost = priceOf(c.id); if (cost > budget) return;
      for (let p = 0; p < 3; p++) if (room(p)) L.push(cost > mana ? { t: 'play', i, p, extra: true } : { t: 'play', i, p }); });
    S.pots.forEach((P, p) => { if (!P.open) return;
      for (const swap of replaceable(S, pl, p)) S.hands[pl].forEach((c, i) => {
        const cost = priceOf(c.id);
        if (cost <= budget) L.push({ t: 'play', i, p, swap, extra: cost > mana });
      });
      if (S.mana && !P.sealed) P.sides[pl].forEach((c, i) => {
        if (c.sleep !== S.tn[pl]) P.sides[1 - pl].forEach((_, j) => L.push({ t: 'attack', p, i, j }));
      });
      if (!P.sealed) P.sides[pl].forEach((c, i) => { if (movesLeft(c, S) > 0 && MANA.move <= budget && !blocked(S, pl, p)) for (let to = 0; to < 3; to++) if (to !== p && room(to) && !blocked(S, pl, to)) L.push(MANA.move > mana ? { t: 'move', p, i, to, extra: true } : { t: 'move', p, i, to }); });
      if (P.sides[pl].length && !noFold && !(RULES.stuck && P.raised) && !moored(S, pl, p)) L.push({ t: 'fold', p }); if (canRaise(S, pl, p)) L.push({ t: 'raise', p }); });
    L.push({ t: 'end' });
    return L;
  }
  const POTNAME = ['left', 'middle', 'right'];
  // which of one side's cards in a pot a Blade may cut: not Stone, not already at 0, and not the strongest, if a Guard card is with it
  // (a face-down pot: nothing in it does anything, and nothing is done to it. Here and in every loop below that looks at other pots)
  function cuttable(P, owner) {
    if (P.sealed) return []; const side = P.sides[owner]; let safe = null;
    if (side.some(x => has(x, 'cover'))) return side.filter(x => has(x, 'cover') && !isStone(x) && x.v > 0);
    const g = side.find(x => has(x, 'guard')); if (g) { const rest = side.filter(x => !isStone(x) && x !== g); if (rest.length) safe = rest.reduce((a, b) => (b.v > a.v ? b : a)); }
    return side.filter(x => !isStone(x) && !x.glass && x.v > 0 && x !== safe && !(has(x, 'decoy') && side.length > 1) && !(has(x, 'under') && !x.moved));
  }
  // by: whose card is doing it (the Black Sun cuts its own side too)
  function cutCard(S, P, owner, x, n, by = 1 - owner) {
    const c = S.cutter;
    const back = c && by !== owner && P.sides[owner].find(g => has(g, 'mine')); if (back) {          // (Nobody: the cut goes back to the card it came from, in whichever pot that lies)
      S.cutter = null; S.back = back.uid; for (const Q of S.pots) for (const w of [0, 1]) if (Q.sides[w].includes(c) && !isStone(c)) cutCard(S, Q, w, c, n, owner); S.back = null; S.cutter = c; return; }
    if (c) for (const Q of S.pots) for (const L of Q.sides) if (L.includes(c)) for (const g of L) if (g !== c && has(g, 'plant')) n++;          // (the Sword Planter stands beside the one who cuts)
    if (has(x, 'rod') && n > 0) { lift(x, 1); (S.fed = S.fed || []).push([x.id, x.uid, 0, S.back || (c && c.uid)]); return; }
    if (has(x, 'stilts')) n = x.v - 1; if (has(x, 'shard')) n = x.v;
    n = Math.min(n, x.v); if (n <= 0) return; x.v -= n; x.cut = (x.cut || 0) + n; S.hits.push(x.uid); (S.did = S.did || []).push([x.id, x.uid, n, S.back || (c && c.uid)]);          // (the last: which card did it, for threepots-deeds.js)
    if (by !== owner) for (const g of P.sides[owner]) if (g !== x && has(g, 'spar')) lift(g, 1);
    if (has(x, 'shard')) { const was = S.cutter; S.cutter = x; for (const y of cuttable(P, 1 - owner)) cutCard(S, P, 1 - owner, y, 2, owner); S.cutter = was; }          // (what is left of it flies about)
  }
  const lift = (x, n) => { if (!x.pin) x.v += n; };          // (a frozen card's number can't go up)
  const strongest = L => L.reduce((a, b) => (b.v > a.v ? b : a)), weakest = L => L.reduce((a, b) => (b.v < a.v ? b : a));
  // Replaying a card resets its movement, but not one-use returns (sent, thrown).
  // Otherwise two Ticket Men or Hunters can send each other back forever.
  const wipe = c => { c.id = DEFS[c.id].from || c.id; c.v = baseOf(c.id) + (c.up || 0); c.moved = 0; c.cut = 0; c.pin = false; c.woke = false; c.ash = 0; c.full = false; c.jug = 0; c.hook = null; c.fuse = 0; c.foul = false; c.beam = 0; c.age = 0; c.glass = false; };          // (back in a hand, a card is as it was dealt)
  const onTable = (S, pl, suit, but) => S.pots.reduce((n, Q) => n + (Q.open && !Q.sealed ? Q.sides[pl].filter(x => x !== but && is(x.id, suit)).length : 0), 0);
  // (after a card has come into a pot, by hand or by a move: is there a Hollow Mail whose side is now full?)
  const filled = (S, pl) => { for (const Q of S.pots) if (Q.open && !Q.sealed && Q.sides[pl].length >= SLOTS) for (const x of Q.sides[pl]) { if (has(x, 'fill') && !x.full) { x.full = true; lift(x, 2); } if (has(x, 'broad') && !x.full) { x.full = true; const was = S.cutter; S.cutter = x; for (const y of cuttable(Q, 1 - pl)) cutCard(S, Q, 1 - pl, y, 1); S.cutter = was; } if (has(x, 'crew') && !x.full) { x.full = true; for (const y of Q.sides[pl]) lift(y, 2); } } };
  // (a card that has come into a pot from another one: is a Signalman of its own side waving it in?)
  const waved = (P, pl, c) => { for (const x of P.sides[pl]) if (x !== c && has(x, 'wave')) lift(c, 2); };
  const ashes = (S, pl, P) => { for (const Q of S.pots) if (Q !== P && Q.open && !Q.sealed) for (const x of Q.sides[pl]) if (has(x, 'ash') && (x.ash || 0) < 3) { x.ash = (x.ash || 0) + 1; lift(x, 1); } };
  // (the Juggler: what she has in the air is your hand, so her number goes up and down with it. jug: how many cards that was when it was last looked at)
  const juggle = S => { for (const P of S.pots) if (P.open && !P.sealed) for (const w of [0, 1]) for (const x of P.sides[w]) if (has(x, 'juggle')) { const n = S.hands[w].length, d = n - (x.jug || 0); x.jug = n; if (d > 0) lift(x, d); else if (d) x.v = Math.max(0, x.v + d); } };
  // A green badge means the condition is met. Gold describes a future or fixed
  // effect, and red warns about a cost or a counter. Never sample a draw to find out.
  const bonus = label => ({ label, tone: 'bonus' }), note = label => ({ label, tone: 'note' }), risk = label => ({ label, tone: 'risk' });
  const plus = n => n > 0 ? bonus('+' + n) : null;
  const cutBy = (T, c, side) => T.did.reduce((sum, [, uid, n, by]) =>
    sum + (by === c.uid && side.some(x => x.uid === uid) ? n : 0), 0);
  const cutLabel = n => n > 0 ? bonus('CUT ' + n) : null;

  // Preserve public counts but remove hidden identities, even from the temporary
  // state. With no decks, make() cannot draw, shuffle, or allocate a new card.
  function visibleTable(S) {
    const pots = S.pots.map(P => P.sealed ? { ...P, sides: P.sides.map(L => L.map(() => ({}))) } : P);
    return clone({ ...S, pots, hands: [S.hands[0], []], decks: null });
  }

  function countedWinner(S, p) {
    const end = clone(S);
    settle(end);
    return end.pots[p].winner;
  }
  // Effects of cards already on the table. Also used after a proposed play, so
  // protection, ties and the Rival use the new positions, including the new card.
  function tableEffect(S, p, w, c) {
    const P = S.pots[p], mine = P.sides[w], foe = P.sides[1 - w], k = kindOf(c.id);
    if (!P.open || P.sealed) return null;
    const ally = mine.filter(x => x !== c);
    switch (k) {
      case 'duel': return duels(P) === w ? bonus('DUEL') : null;
      case 'weight': {
        const end = clone(S); settle(end);
        const Q = end.pots[p];
        return total(Q, w) === total(Q, 1 - w) && Q.winner === w ? bonus('TIE WIN') : null;
      }
      case 'glean': return countedWinner(S, p) === w ? bonus('+1 CHIP') : null;
      case 'keep': return countedWinner(S, p) === 1 - w && P.chips ? bonus('KEEP ' + Math.min(P.chips, 2)) : null;
      case 'climb': return !houseIs(S, 'nofold') && !(RULES.stuck && P.raised) && !moored(S, w, p) ? note('FOLD +3') : null;
      case 'guard': case 'cover': {
        const bare = { ...P, sides: P.sides.map((L, i) => i === w ? ally : L) };
        return cuttable(bare, w).some(x => !cuttable(P, w).includes(x)) ? bonus('GUARD') : null;
      }
      case 'decoy': return ally.length ? bonus('SAFE') : null;
      case 'under': return !c.moved ? note('SAFE') : null;
      case 'guide': return ally.some(x => !isLeaf(x) && !houseIs(S, 'feet') && movesLeft(x, S) > 0 && !blocked(S, w, p)) ? bonus('GUIDE') : null;
      case 'block': return foe.some(x => movesLeft(x, S) > 0) ? bonus('BLOCK') : null;
      case 'plant': return ally.some(x => is(x.id, 'blade')) ? note('CUT +1') : null;
      case 'hang': return mine.length >= slotsOf(S) ? bonus('+1 SLOT') : null;
      case 'vacancy': return foe.length === 2 ? bonus('FULL') : null;
      case 'seal': case 'wait': case 'bill':
        return cuttable(P, 1 - w).length ? note('END -' + (k === 'seal' ? 1 : k === 'wait' ? 4 : 3)) : null;
      case 'fill': case 'crew': case 'broad':
        return !c.full && mine.length < SLOTS && !(mine.length === 2 && foe.some(x => has(x, 'vacancy'))) ? note((SLOTS - mine.length) + ' MORE') : null;
      case 'fuse': return c.fuse > 0 ? note('IN ' + c.fuse) : null;
      case 'pawn': return c.moved === 1 && !c.pin ? note('NEXT +7') : null;
      case 'hook': return c.hook != null && S.pots.some(Q => Q.open && cuttable(Q, 1 - w).some(x => x.uid === c.hook)) ? note('HOOK -1') : null;
      case 'weather': return c.pin ? null : c.foul ? note('NEXT +4') : risk('NEXT -4');
      case 'beam': {
        for (let n = 0; n < 3; n++) {
          const to = ((c.beam || 0) + n) % 3;
          if (S.pots[to].open) return note(['LEFT', 'MID', 'RIGHT'][to] + ' +1');
        }
        return null;
      }
      case 'ash': return !c.pin && (c.ash || 0) < 3 ? note((c.ash || 0) + '/3') : null;
      case 'wake': return !c.woke && !c.pin ? note('WAKE +3') : null;
      case 'beacon': return P.beacon[w] ? note('NEXT +2') : null;
      case 'lock': return P.locked[1 - w] && !P.raised ? note('LOCK') : null;
      case 'juggle': return c.jug ? note('HAND ' + c.jug) : null;
      case 'bottle': return c.glass ? note('GLASS') : null;
      case 'anchor': return risk('NO FOLD');
      case 'moor': return foe.length && !houseIs(S, 'nofold') ? note('NO FOLD') : null;
      case 'hush': return note('QUIET');
      case 'rod': return !c.pin ? note('CUT +1') : null;
      case 'stilts': return c.v > 1 ? risk('TO 1') : null;
      case 'shard': return c.v ? note('SHATTER') : null;
      case 'mine': return cuttable(P, w).length ? note('REFLECT') : null;
      case 'spar': return !c.pin && cuttable(P, w).some(x => x !== c) ? note('CUT +1') : null;
      case 'shut': return note('PLAY -1');
      case 'fallin': return cuttable(P, 1 - w).length ? note('BLADE -2') : null;
      case 'plates': return !c.pin ? note('STONE +1') : null;
      case 'herd': return !c.pin ? note('MOVE +2') : null;
      case 'beat': return note('CHIP +1');
      case 'wave': return roomFor(S, w, p) ? note('MOVE +2') : null;
      case 'molt': return !c.pin ? note('DRAW +1') : null;
    }
    return null;
  }
  function statusAt(S, p, w, i) {
    if (!S.pots[p]?.open || S.pots[p].sealed || S.over) return null;
    const T = visibleTable(S), c = T.pots[p].sides[w][i];
    return c ? tableEffect(T, p, w, c) : null;
  }
  function playEffect(S, T, p, c, k, mine, foe) {
    const P = T.pots[p], deck = S.decks?.[0], n = deck?.length || 0;
    const targets = P.sides[1], friends = mine.filter(x => !x.pin);
    const cut = cutBy(T, c, foe), all = T.pots.filter(Q => Q.open && !Q.sealed);
    const others = all.filter(Q => Q !== P).flatMap(Q => Q.sides[0]);
    const base = S.hands[0].find(x => x.uid === c.uid).v + (S.pots[p].beacon[0] ? 2 : 0);
    switch (k) {
      case 'swoop': return T.gain ? plus(T.gain) : T.bonus && cut ? cutLabel(cut) : null;
      case 'cold': case 'giant': case 'heat': case 'drop':
        if (T.bonus && cut) return cutLabel(cut);
        return k === 'drop' && fresh1(S, 0, c) && !foe.length ? note('FRESH') : null;
      case 'twin': return T.bonus && (friends.length ? bonus(T.bonus) : bonus('+2'));
      case 'pick': case 'echo': case 'plunge': case 'tune': return T.bonus && bonus(T.bonus);
      case 'pack': case 'lamps': case 'stack': case 'suits': case 'arms': case 'measure': case 'hoard':
        return plus(T.gain);
      case 'juggle': return plus(c.jug);
      case 'beads': return plus(n);
      case 'mend': return friends.some(x => x.cut) ? bonus('MEND') : null;
      case 'warm': return friends.some(x => x.v <= 3) ? bonus('LOW +2') : null;
      case 'tame': return friends.some(isLeaf) ? bonus('LEAF +2') : null;
      case 'saint': case 'wicks': return others.some(x => !x.pin) ? bonus('AWAY +1') : null;
      case 'feed': return T.hands[0].length && !weakest(T.hands[0]).pin ? bonus('HAND +2') : null;
      case 'eat': return mine.length && weakest(mine).v ? bonus('EAT +' + (weakest(mine).v + 2)) : null;
      case 'sew': return cut && mine.length && !weakest(mine).pin ? bonus('GIVE ' + cut) : null;
      case 'pin': return foe.length && !strongest(foe).pin ? bonus('FREEZE') : null;
      case 'haul': return P.sides[0].length > mine.length + 1 ? bonus('PULL') : null;
      case 'post': return targets.length < foe.length ? bonus('SEND') : null;
      case 'ticket': return c.sent ? note('USED') : foe.length && S.decks ? bonus('RETURN') : null;
      case 'reel': {
        const taken = P.chips - S.pots[p].chips - 1;
        return taken > 0 ? bonus('PULL ' + taken) : null;
      }
      case 'agree': return S.pots.some(Q => Q.open && !Q.sealed && Q.sides[0].some(x => !x.pin && x.v < base)) ? bonus('MATCH ' + base) : null;
      case 'wind': return S.pots.some(Q => Q.open && !Q.sealed && Q.sides[0].some(x => isLeaf(x) && x.moved)) ? bonus('RESET') : null;
      case 'shade': return S.lastV?.[1] == null ? null : (S.lastV[1] < base ? risk : bonus)('COPY ' + S.lastV[1]);
      case 'trim': case 'sweep': case 'reap': case 'six': case 'douse': return cutLabel(cut);
      case 'rift': return cutLabel(cutBy(T, c, all.flatMap(Q => Q.sides[1])));
      case 'eclipse': return cutBy(T, c, mine) ? risk('BOTH -1') : cutLabel(cut);
      case 'line': return cutBy(T, c, all.filter(Q => Q !== P).flatMap(Q => Q.sides[1])) ? bonus('AWAY -1') : null;
      case 'skewer': return T.did.filter(q => q[3] === c.uid).length > 1 ? bonus('2 CUTS') : null;
      case 'twice': return T.did.filter(q => q[3] === c.uid).length > 1 ? bonus('2 CUTS') : friends.length ? bonus('TEAM +2') : null;
      case 'yoyo': return T.home === c.uid ? bonus('RETURNS') : null;
      case 'bottle': return foe.some(x => !x.glass) || mine.some(x => !x.glass) ? note('FREEZE') : null;
      case 'draw': return n ? bonus('DRAW 1') : null;
      case 'roost': return n ? bonus('DECK +1') : null;
      case 'fetch': return n ? bonus('BEST') : null;
      case 'link': return deck?.some(isStone) ? bonus('STONE') : null;
      case 'wash': return deck && T.hands[0].length ? bonus('WASH ' + T.hands[0].length) : null;
      case 'iai': return n ? note('DRAW + ?') : null;
      case 'bench': return S.hands[1].length ? note('HAND ?') : null;
      case 'flock': return deck && !c.sent ? note('COPY +3') : null;
      case 'season': return c.age ? note('+' + c.age + '/4') : null;
      case 'again': return S.mana ? note('MANA +2') : null;
      case 'burn': return S.pots[p].chips ? risk('CHIP -1') : null;
      case 'chips': return note('+3 CHIPS');
      case 'load': return note('+2 CHIPS');
      case 'miser': return note('NO CHIP');
    }
    return tableEffect(T, p, 0, c);
  }

  function moveEffect(S, T, a, c, k, mine, foe) {
    const P = T.pots[a.to], Q = S.pots[a.p], cut = cutBy(T, c, foe);
    switch (k) {
      case 'pawn': return c.moved === 2 ? bonus('+7') : note('1/2');
      case 'charged': return plus(mine.length + foe.length);
      case 'hatch': return bonus('GROW');
      case 'gust': return bonus('+2');
      case 'carry': return Q.chips ? bonus('+1 CHIP') : null;
      case 'snatch': return P.sides[1].length < foe.length ? bonus('RETURN') : c.sent ? note('USED') : null;
      case 'drag': return P.sides[1].length > foe.length ? bonus('PULL') : null;
      case 'ram': return P.sides[1].length < foe.length ? bonus('PUSH') : null;
      case 'trade': return P.sides[0].length < mine.length + 1 ? bonus('SWAP') : null;
      case 'ferry': return P.sides[0].length > mine.length + 1 ? bonus('RIDE +2') : null;
      case 'splash': return mine.some(x => !x.pin) ? bonus('TEAM +2') : null;
      case 'race': case 'charge': case 'breath': return cutLabel(cut);
      case 'boom': return cutBy(T, c, mine) ? risk('BOTH -2') : cutLabel(cut);
      case 'string': return risk('-1');
      case 'allin': return bonus('CHIPS X2');
      case 'bolt': return S.decks && S.decks[0].length ? bonus('DRAW 2') : null;
      case 'steal': return S.decks?.[1].length ? bonus('STEAL') : null;
    }
    return tableEffect(T, a.to, 0, c);
  }
  // Other cards can trigger when this one lands, even when the incoming card
  // has no effect of its own. Show those interactions at the destination.
  function reactions(S, T, a, c, p, mine, foe) {
    const moving = a.t === 'move', result = [], P = T.pots[p];
    const board = T.pots.filter(Q => Q.open && !Q.sealed);
    const linked = label => result.push({ ...bonus(label), linked: true });
    for (const Q of board) for (const x of Q.sides[0]) {
      if (x === c) continue;
      if (!moving && is(c.id, 'blade') && has(x, 'fallin')) {
        const n = cutBy(T, x, Q.sides[1]);
        if (n) linked('BLADE -' + n);
      }
      if (moving && isLeaf(c) && has(x, 'herd') && !x.pin) linked('HERD +2');
      if (moving && isLeaf(c) && has(x, 'beat')) linked('+1 CHIP');
      if (!moving && Q !== P && has(x, 'ash') && !x.pin) {
        const was = S.pots[T.pots.indexOf(Q)].sides[0].find(y => y.uid === x.uid);
        if (was && x.ash > (was.ash || 0)) linked('ASH +1');
      }
      if (has(x, 'fuse') && x.fuse === 1 && cuttable(Q, 1).length) linked('FUSE');
    }
    if (T.hands[0].some(x => has(x, 'season') && (x.age || 0) < 4)) linked('OAK +1');
    if (!moving && S.pots[p].beacon[0]) result.push(bonus('NEXT +2'));
    if (moving && mine.some(x => kindOf(x.id) === 'wave')) result.push(bonus('WAVE +2'));
    if (!moving && isStone(c) && mine.some(x => !x.pin && kindOf(x.id) === 'plates')) result.push(bonus('STONE +1'));
    if (!moving && foe.some(x => kindOf(x.id) === 'wake' && !x.woke && !x.pin)) result.push(risk('FOE +3'));
    if (!moving && foe.some(x => kindOf(x.id) === 'shut') && T.did.some(q => foe.some(x => x.uid === q[3]))) result.push(risk('TRAP'));
    for (const x of P.sides[0]) {
      if (!x.full || mine.some(y => y.uid === x.uid && y.full)) continue;
      if (has(x, 'fill') && !x.pin) result.push({ ...bonus('MAIL +2'), direct: x === c });
      if (has(x, 'crew') && P.sides[0].some(y => !y.pin)) result.push({ ...bonus('TEAM +2'), direct: x === c });
      if (has(x, 'broad')) {
        const n = cutBy(T, x, foe);
        if (n) result.push({ ...cutLabel(n), direct: x === c });
      }
    }
    return result;
  }

  // One calculation per legal destination, shared by the hand and the drag labels.
  function effectsAt(S, a) {
    const moving = a.t === 'move', p = moving ? a.to : a.p, P = S.pots[p];
    if (S.turn || S.over || S.ask || S.opening || !P?.open || P.sealed || P.locked[0] || (!moving && a.t !== 'play')) return [];
    const T = visibleTable(S), src = T.pots[a.p];
    const c = moving ? src?.sides[0][a.i] : T.hands[0][a.i];
    if (!c || (a.swap == null ? !roomFor(T, 0, p) : !replaceable(T, 0, p).includes(a.swap)) || (T.mana && (moving ? MANA.move : priceOf(c.id)) > T.mana[0])) return [];
    if (moving && (p === a.p || !src.open || src.sealed || movesLeft(c, T) <= 0 || blocked(T, 0, p) || blocked(T, 0, a.p))) return [];
    if (!moving && hushed(T.pots[p], c)) return [risk('QUIET')];
    const [mine, foe] = P.sides, k = kindOf(c.id);
    T.checkBonus = true;
    make(T, 0, a);
    const main = moving ? moveEffect(S, T, a, c, k, mine, foe) : playEffect(S, T, p, c, k, mine, foe);
    const list = reactions(S, T, a, c, p, mine, foe);
    // A bonus supplied by a pot belongs on that pot, not on every card in hand.
    if (main) list.unshift({ ...main, direct: true });
    if (moving && houseIs(S, 'nofold')) list.push(risk('MOVE -2'));
    if (T.fed.some(q => q[3] === c.uid)) list.push(risk('FED'));
    const countered = k => T.did.some(q => T.pots.some(Q => Q.open && !Q.sealed &&
      Q.sides[1].some(x => x.uid === q[3] && has(x, k))));
    if (countered('mine')) list.push(risk('REFLECT'));
    if (countered('shard')) list.push(risk('SHARDS'));
    return list.sort((a, b) => Number(!!a.linked) - Number(!!b.linked));
  }
  function bonusAt(S, i, p, from = null) {
    const a = from == null ? { t: 'play', i, p } : { t: 'move', p: from, i, to: p };
    return effectsAt(S, a).find(q => q.tone === 'bonus')?.label || '';
  }
  function gainOnPlay(S, c, amount) {
    c.v += amount;
    if (S.checkBonus) S.gain = amount;
  }
  // what a card does as it is played into a pot. Order: a Beacon waiting for it, its suit's work, its keywords, what it alone does
  function enter(S, pl, P, c) {
    const D = DEFS[c.id], o = 1 - pl, foe = P.sides[o], mine = P.sides[pl].filter(x => x !== c), mute = hushed(P, c), does = mute ? () => false : has; let hit = null;          // (does: what this card does as it comes in. Nothing, beside the Quiet)
    for (const x of foe) if (has(x, 'wake') && !x.woke) { x.woke = true; lift(x, 3); }
    if (P.beacon[pl]) { c.v += 2; P.beacon[pl] = 0; }
    if (isStone(c)) for (const x of mine) if (has(x, 'plates')) lift(x, 1);
    ashes(S, pl, P); if (has(c, 'juggle')) juggle(S);
    if (does(c, 'pick') && foe.some(x => x.cut > 0)) { c.v += 2; if (S.checkBonus) S.bonus = '+2'; }          // (before its own cut, or it would always be true)
    S.cutter = c;
    if (!mute && is(c.id, 'blade') && !does(c, 'seal') && !does(c, 'shut') && !does(c, 'wait') && !does(c, 'fuse')) {
      const can = cuttable(P, o), out = does(c, 'iai') ? drawCard(S, pl) : null;          // (out: the card Lord Haru drew with his sword. With an empty deck he cuts like anyone else)
      if (out && !S.quiet && !pl) S.note += ` You draw ${DEFS[out.id].name}, a ${out.v}.`;
      // (the Ring Walker reaches past the table, to the hand)
      if (does(c, 'bench')) { const L = S.hands[o].filter(x => !isStone(x) && x.v > 0); if (L.length) { const x = strongest(L), n = Math.min(x.v, 2 + mine.filter(g => has(g, 'plant')).length), was = x.v; if (has(x, 'rod')) lift(x, 1); else { x.v = has(x, 'stilts') ? 1 : x.v - n; if (x.v < was) x.cut = (x.cut || 0) + was - x.v; } S.bench = { uid: x.uid, n: was - x.v }; if (was > x.v) { S.hits.push(x.uid); (S.did = S.did || []).push([x.id, x.uid, was - x.v, c.uid]); } S.note += ` Reaches into ${pl ? 'your' : "your opponent's"} hand.`; } }
      else if (does(c, 'ticket')) { if (!c.sent && foe.length && S.decks) { c.sent = true; const x = strongest(foe); S.note += ` ${DEFS[x.id].name} is shuffled into ${pl ? 'your' : "your opponent's"} deck.`; const i = foe.indexOf(x); foe.splice(i, 1); sink(S, o, x, { p: S.pots.indexOf(P), side: o, i }); } }
      else if (does(c, 'trim')) { if (can.length) { const x = strongest(can), n = x.v - weakest(foe).v; if (n > 0) cutCard(S, P, o, x, n); } }
      else if (does(c, 'rift')) { let at = null; for (const Q of S.pots) if (Q.open) { const cq = cuttable(Q, o); if (cq.length) { const x = strongest(cq); if (!at || x.v > at[1].v) at = [Q, x]; } } if (at) cutCard(S, at[0], o, at[1], 2); }
      else if (does(c, 'eclipse')) { for (const x of can) cutCard(S, P, o, x, 1); for (const x of cuttable(P, pl)) if (x !== c) cutCard(S, P, pl, x, 1, pl); }
      else if (does(c, 'reap')) { if (can.length) { const x = weakest(can); cutCard(S, P, o, x, x.v); } }
      else if (does(c, 'sweep')) for (const x of can) cutCard(S, P, o, x, 1);
      else if (does(c, 'six')) { for (let k = 0; k < 6; k++) { const now = cuttable(P, o); if (!now.length) break; cutCard(S, P, o, strongest(now), 1); } }
      else if (can.length) { hit = strongest(can); const heat = does(c, 'heat') ? onTable(S, pl, 'blade', c) : 0, was = hit.v;
        const cut = does(c, 'cold') && hit.cut > 0 ? 4 : does(c, 'drop') && fresh1(S, pl, c) ? 4 : out ? out.v : ((does(c, 'swoop') && foe.length === 1) || (does(c, 'giant') && hit.v >= 5) ? 3 : does(c, 'yoyo') || does(c, 'hook') ? 1 : 2) + heat;
        if (S.checkBonus && cut > 2) S.bonus = 'CUT ' + cut;
        cutCard(S, P, o, hit, cut); if (does(c, 'hook')) c.hook = hit.uid;
        if (does(c, 'sew') && mine.length && was > hit.v) lift(weakest(mine), was - hit.v);          // (what comes off one goes onto the other)
        if (does(c, 'twice')) { const again = cuttable(P, o); if (again.length) cutCard(S, P, o, strongest(again), 2); }
        if (does(c, 'skewer')) { const rest = cuttable(P, o).filter(x => x !== hit); if (rest.length) cutCard(S, P, o, strongest(rest), 1); } }
      if (does(c, 'line')) for (const Q of S.pots) if (Q !== P && Q.open) { const cq = cuttable(Q, o); if (cq.length) cutCard(S, Q, o, strongest(cq), 1); }
    }
    if (!mute && is(c.id, 'cup')) {
      // Glutton consumes its target before the Cup bonus.
      if (does(c, 'eat') && mine.length) { const x = weakest(mine); P.sides[pl].splice(P.sides[pl].indexOf(x), 1); mine.splice(mine.indexOf(x), 1); c.v += x.v + 2; S.note += ` It eats ${DEFS[x.id].name}.`; }
      if (does(c, 'mend')) for (const x of mine) if (x.cut) { lift(x, x.cut); x.cut = 0; }
      if (does(c, 'saint') || does(c, 'wicks')) {
        if (does(c, 'saint')) for (const x of mine) lift(x, 1);
        for (const Q of S.pots) if (Q !== P && Q.open && !Q.sealed) {
          const targets = Q.sides[pl].filter(x => !x.pin);
          if (targets.length) lift(weakest(targets), 1);
        }
      }
      else for (const x of mine) lift(x, does(c, 'twice') || (does(c, 'tame') && isLeaf(x)) || (does(c, 'warm') && x.v <= 3) ? 2 : 1);
      if (does(c, 'bill')) for (const x of foe) lift(x, 1);
      if (does(c, 'chips')) P.chips += 2;
      if (does(c, 'beacon')) P.beacon[pl] = 1;
      if (does(c, 'feed') && S.hands[pl].length) { const x = weakest(S.hands[pl]); lift(x, 2); S.note += pl ? '' : ` ${DEFS[x.id].name} in your hand gets +2.`; }
    }
    if (does(c, 'swoop') && !foe.length) gainOnPlay(S, c, 2);
    if (does(c, 'load')) P.chips++;
    if (does(c, 'pack')) gainOnPlay(S, c, mine.filter(x => is(x.id, D.suit)).length);
    if (does(c, 'lamps') || does(c, 'stack')) gainOnPlay(S, c, onTable(S, pl, D.suit, c));
    if (does(c, 'lock') && !P.raised) P.locked[1 - pl] = 1;
    if (does(c, 'pin') && foe.length) { const x = strongest(foe); x.pin = true; S.note += ` ${DEFS[x.id].name} is frozen.`; }
    if (does(c, 'haul') && roomFor(S, pl, S.pots.indexOf(P))) {          // (a card held in place stays there: frozen, behind the Magistrate's bars, or a Leaf the Road Ogre won't let by)
      const no = Q => Q !== P && blocked(S, pl, S.pots.indexOf(Q)), here = blocked(S, pl, S.pots.indexOf(P)); let at = null;
      for (const Q of S.pots) if (Q !== P && Q.open && !Q.sealed && !no(Q)) for (const x of Q.sides[pl]) if (!x.pin && !(here && isLeaf(x)) && (!at || x.v > at[1].v)) at = [Q, x];
      if (at) { const [Q, x] = at; Q.sides[pl].splice(Q.sides[pl].indexOf(x), 1); P.sides[pl].push(x); if (!has(x, 'miser')) P.chips++; waved(P, pl, x); S.note += ` ${DEFS[x.id].name} is carried here.`; } }
    if (does(c, 'tune')) { const L = S.pots.filter(Q => Q.open).map(Q => Q.sides[pl].length); if (L.every(n => n === L[0])) { c.v += 3; if (S.checkBonus) S.bonus = '+3'; } }
    if (does(c, 'suits')) gainOnPlay(S, c, new Set(mine.flatMap(x => suitsOf(x.id)).filter(s => s !== D.suit)).size);
    if (does(c, 'plunge') && total(P, o) > total(P, pl) - c.v) { c.v += 2; if (S.checkBonus) S.bonus = '+2'; }
    if (does(c, 'hoard')) gainOnPlay(S, c, Math.floor(P.chips / 3));
    if (does(c, 'reel')) for (const Q of S.pots) if (Q !== P && Q.open && Q.chips > 0) { Q.chips--; P.chips++; }
    if (does(c, 'measure')) gainOnPlay(S, c, Math.max(0, capOf(S, o, S.pots.indexOf(P)) - foe.length));
    if (does(c, 'twin') && mine.length === 1) { c.v += 2; lift(mine[0], 2); if (S.checkBonus) S.bonus = 'BOTH +2'; }
    if (does(c, 'echo') && foe.length && strongest(foe).v > c.v) { c.v = strongest(foe).v; if (S.checkBonus) S.bonus = 'COPY ' + c.v; }
    if (does(c, 'wind')) for (const Q of S.pots) if (Q.open && !Q.sealed) for (const x of Q.sides[pl]) if (x !== c && isLeaf(x) && x.moved) { x.moved--; lift(x, 2); }
    if (does(c, 'again') && S.mana) S.mana[pl] += 2;
    if (does(c, 'fuse')) c.fuse = 2;
    if (does(c, 'arms')) gainOnPlay(S, c, S.pots.reduce((n, Q) => n + (Q.open ? Q.sides[pl].filter(x => x !== c).length : 0), 0));
    if (does(c, 'shade') && S.lastV && S.lastV[o] != null) c.v = S.lastV[o];
    if (does(c, 'agree')) { let at = null; for (const Q of S.pots) if (Q.open && !Q.sealed) for (const x of Q.sides[pl]) if (x !== c && !x.pin && (!at || x.v < at.v)) at = x; if (at && at.v < c.v) lift(at, c.v - at.v); }
    if (does(c, 'douse')) for (const x of foe) { const n = x.v - baseOf(x.id); if (n > 0 && !x.glass) { x.v -= n; S.hits.push(x.uid); (S.did = S.did || []).push([x.id, x.uid, n, c.uid]); } }
    if (does(c, 'post')) { const p0 = S.pots.indexOf(P), L = foe.filter(x => !x.pin); let to = -1; S.pots.forEach((Q, q) => { if (q !== p0 && Q.open && !Q.sealed && roomFor(S, o, q) && (to < 0 || Q.chips < S.pots[to].chips)) to = q; });
      if (L.length && to >= 0) { const x = weakest(L), Q = S.pots[to]; P.sides[o].splice(P.sides[o].indexOf(x), 1); Q.sides[o].push(x); if (!has(x, 'miser')) Q.chips++; S.note += ` ${DEFS[x.id].name} is sent to the ${POTNAME[to]} pot.`; filled(S, o); } }
    // (the ones that work with a deck. What they find is only said to whoever drew it)
    if (S.decks) {
      if (does(c, 'beads')) c.v += S.decks[pl].length;
      if (does(c, 'roost')) S.decks[pl] = S.decks[pl].map(x => { const y = cc(x); y.up = (y.up || 0) + 1; y.v++; return y; });
      // sent survives moves, returns, folds, shuffles and simulation clones.
      if (does(c, 'flock') && !c.sent) { const y = inst(c.id); c.sent = y.sent = true; y.up = (c.up || 0) + 3; y.v += y.up; sink(S, pl, y, { copy: true, p: S.pots.indexOf(P), side: pl, of: c.uid }); }
      if (does(c, 'wash')) { const H = S.hands[pl], n = H.length; for (const x of H.splice(0, n)) sink(S, pl, x, { hand: true }); for (let k = 0; k < n; k++) { const x = drawCard(S, pl); if (x) { x.up = (x.up || 0) + 1; x.v++; } } }
      const d = does(c, 'draw') ? drawCard(S, pl) : does(c, 'link') ? drawCard(S, pl, { suit: 'stone' }) : does(c, 'fetch') ? drawCard(S, pl, { best: true }) : null; if (d && !S.quiet) S.note += pl ? ' It draws a card.' : ` You draw ${DEFS[d.id].name}.`;
    }
    if (does(c, 'bottle')) for (const L of P.sides) for (const x of L) { x.pin = true; x.glass = true; }
    if (is(c.id, 'blade')) for (const Q of S.pots) if (Q.open && !Q.sealed) for (const x of Q.sides[pl]) if (x !== c && has(x, 'fallin')) { const can = cuttable(Q, o); if (can.length) { S.cutter = x; cutCard(S, Q, o, strongest(can), 2); } }
    filled(S, pl);
    for (const x of foe) if (has(x, 'shut')) { const can = cuttable(P, pl); if (can.length) { S.cutter = x; cutCard(S, P, pl, strongest(can), 1); } }
    S.cutter = null;
  }
  const gleans = (P, pl) => (P.sealed ? 0 : P.sides[pl].filter(x => has(x, 'glean')).length);
  // what was cut, for the log: 'Cuts Tusker by 2.'
  function cutsSaid(S) {
    if (S.quiet) return ''; const T = {}; for (const [id, uid, n] of S.did || []) if (!S.bench || uid !== S.bench.uid) (T[uid] = T[uid] || { name: DEFS[id].name, n: 0 }).n += n; const L = Object.values(T);
    return !L.length ? '' : L.length > 2 ? ` ${L.length} cards are cut.` : ' Cuts ' + L.map(q => `${q.name} by ${q.n}`).join(' and ') + '.';
  }
  // (the Quickscale goes the same way, but into the deck, and leaves two cards behind: S.off)
  // (the Sackhead: thrown, and pulled back. He lies there until everything his coming did is done, and then he goes home. hold: the screen holds him on the table until it has been seen. Returns who went, and from where)
  function goHome(S) { const u = S.home; if (u == null) return null; S.home = null; for (let p = 0; p < 3; p++) for (const w of [0, 1]) { const L = S.pots[p].sides[w], i = L.findIndex(c => c.uid === u); if (i >= 0) { const c = L.splice(i, 1)[0], as = Object.assign({}, c), off = S.off; S.off = false; if (off) { sink(S, w, c, { p, side: w, i }); for (let k = 0; k < 2; k++) { const x = drawCard(S, w); if (x) { x.up = (x.up || 0) + 1; x.v++; } } } else { wipe(c); S.hands[w].push(c); } return { p, w, i, uid: u, as, off }; } } return null; }
  // make a move; returns what happened, in words
  function clearOut(S) {
    if (!S.mana) return;
    for (const P of S.pots) if (P.open) for (const row of P.sides)
      for (let i = row.length - 1; i >= 0; i--) if (row[i].v <= 0) {
        if (S.home === row[i].uid) { S.home = null; S.off = false; }
        row.splice(i, 1);
      }
  }
  function apply(S, pl, a) { if (a.extra && !boost(S, pl)) return; if (S.mana) S.mana[pl] -= a.t === 'play' ? priceOf(S.hands[pl][a.i].id) : a.t === 'move' ? MANA.move : 0; const said = make(S, pl, a) + after(S, pl, a); clearOut(S); if (!S.hold) goHome(S); juggle(S); clearOut(S); return said; }
  // what waits for its owner to play or move: the Whaler's rope, the Rocketeer's fuse, the weather, the Keeper's light, and the oak in the Shipwright's hand. (Not for a fold, and not for standing: the weather
  // would turn just as you were happy with it)
  function after(S, pl, a) {
    if (a.t !== 'play' && a.t !== 'move') return ''; const o = 1 - pl, me = S.last; let out = '';
    for (const c of S.hands[pl]) if (has(c, 'season') && (c.age || 0) < 4) { c.age = (c.age || 0) + 1; c.v++; }
    for (const P of S.pots) if (P.open && !P.sealed) for (const c of P.sides[pl].slice()) { if (c.uid === me) continue;
      if (has(c, 'hook') && c.hook != null) { let at = null; for (const Q of S.pots) if (Q.open && !Q.sealed) for (const x of Q.sides[o]) if (x.uid === c.hook) at = [Q, x]; if (!at) c.hook = null; else if (cuttable(at[0], o).includes(at[1])) { S.cutter = c; cutCard(S, at[0], o, at[1], 1); S.cutter = null; } }
      if (has(c, 'fuse') && c.fuse > 0 && !--c.fuse) { S.cutter = c; for (const x of cuttable(P, o)) cutCard(S, P, o, x, 3); S.cutter = null; if (!S.quiet) out += ' The rocket goes off.'; }
      if (has(c, 'weather') && !c.pin) { c.foul = !c.foul; if (c.foul) c.v = Math.max(0, c.v - 4); else c.v += 4; }
      if (has(c, 'beam')) for (let k = 0; k < 3; k++) { const Q = S.pots[c.beam || 0]; c.beam = ((c.beam || 0) + 1) % 3; if (Q.open) { Q.chips++; break; } } }
    return out;
  }
  function make(S, pl, a) {
    if (S.mana && a.t !== 'end') { S.acted = true; S.passed = false; }
    const o = 1 - pl; S.hits = []; S.did = []; S.drew = []; S.sunk = []; S.note = ''; S.bench = null; S.fed = [];          // (fed: a cut that only made its card stronger. bench: a card cut in a hand. Both are for the screen)
    if (a.t === 'attack') {
      const P = S.pots[a.p], x = P.sides[pl][a.i], y = P.sides[o][a.j], power = x.v;
      x.sleep = S.tn[pl];
      x.v = Math.max(0, power - y.v);
      y.v = Math.max(0, y.v - power);
      const state = c => DEFS[c.id].name + (c.v ? ' has ' + c.v + ' left' : ' is out');
      return state(x) + '. ' + state(y) + '.';
    }
    if (a.t === 'raise') { const P = S.pots[a.p]; if (S.mana) { P.reply = o; P.locked[o] = 0; } S.raise[pl]--; if (houseIs(S, 'nofold') || moored(S, o, a.p)) { P.chips *= 2; P.raised = true; S.next = pl; return `Raises the ${POTNAME[a.p]} pot. ${houseIs(S, 'nofold') ? 'Nobody' : pl ? 'You' : 'Your opponent'} can${houseIs(S, 'nofold') ? '' : "'t"} fold here, so it has ${P.chips} chips now.`; } S.ask = { p: a.p, by: pl }; return `Raises the ${POTNAME[a.p]} pot from ${P.chips} chips to ${P.chips * 2}.`; }
    if (S.ask) { S.next = S.ask.by; S.ask = null; } if (a.t === 'stay') { const P = S.pots[a.p]; P.chips *= 2; P.raised = true; return `Stays in the ${POTNAME[a.p]} pot. It has ${P.chips} chips now.`; }
    if (a.t === 'play') { const c = S.hands[pl].splice(a.i, 1)[0], P = S.pots[a.p]; c.mix = false;
      if (S.mana) c.sleep = S.tn[pl];
      if (a.swap != null) { P.sides[pl].splice(a.swap, 1); P.swapped = (P.swapped || 0) | (1 << pl); }
      P.sides[pl].push(c);
      if (P.sealed) { if (a.swap == null) P.chips++; ashes(S, pl, P); S.last = c.uid; return `${pl ? 'A card' : DEFS[c.id].name} goes face down into the ${POTNAME[a.p]} pot.`; }
      const mute = hushed(P, c); if (has(c, 'burn') && !mute) P.chips = Math.max(0, P.chips - 1); else if (a.swap == null && !has(c, 'miser')) P.chips++;
      const v0 = c.v; enter(S, pl, P, c); (S.lastV = S.lastV || [null, null])[pl] = c.v; if (has(c, 'yoyo') && !c.thrown && !mute) { c.thrown = true; S.home = c.uid; } S.last = c.uid; return `${DEFS[c.id].name} (${SUIT[DEFS[c.id].suit].name} ${v0}) goes into the ${POTNAME[a.p]} pot.${c.v > v0 ? ` It is now ${c.v}.` : ''}${S.note}${cutsSaid(S)}${S.home === c.uid ? ` It goes back to ${pl ? 'their' : 'your'} hand.` : ''}`; }
    if (a.t === 'move') { const Q = S.pots[a.p], c = Q.sides[pl].splice(a.i, 1)[0], P = S.pots[a.to], was = DEFS[c.id].name; P.sides[pl].push(c); c.moved = (c.moved || 0) + 1; S.last = c.uid; const tired = x => { if (houseIs(S, 'nofold')) x.v = Math.max(0, x.v - 2); }; tired(c);
      const herd = m => { if (isLeaf(m)) for (const R of S.pots) if (!R.sealed) for (const x of R.sides[pl]) { if (x !== m && has(x, 'herd')) lift(x, 2); if (R.open && has(x, 'beat')) P.chips++; } };
      if (P.sealed) { P.chips++; herd(c); return `${was} moves from the ${POTNAME[a.p]} pot to the ${POTNAME[a.to]} pot, face down.`; }
      if (!has(c, 'miser')) P.chips++;
      if (has(c, 'carry') && Q.chips > 0) { Q.chips--; P.chips++; }
      if (has(c, 'allin')) P.chips *= 2;
      if (has(c, 'gust')) lift(c, 2);
      if (has(c, 'string')) c.v = Math.max(0, c.v - 1);
      if (has(c, 'pawn') && c.moved === 2) lift(c, 7);
      waved(P, pl, c);
      if (has(c, 'ram')) { const L = P.sides[o].filter(x => !x.pin); if (L.length && Q.open && !Q.sealed && roomFor(S, o, a.p)) { const x = weakest(L); P.sides[o].splice(P.sides[o].indexOf(x), 1); Q.sides[o].push(x); if (!has(x, 'miser')) Q.chips++; S.note += ` ${DEFS[x.id].name} is pushed to the ${POTNAME[a.p]} pot.`; filled(S, o); } }
      if (has(c, 'drag') && Q.open && !Q.sealed) { const L = Q.sides[o].filter(x => !x.pin); if (L.length && roomFor(S, o, a.to)) { const x = weakest(L); Q.sides[o].splice(Q.sides[o].indexOf(x), 1); P.sides[o].push(x); if (!has(x, 'miser')) P.chips++; S.note += ` ${DEFS[x.id].name} is pulled along.`; filled(S, o); } }
      if (has(c, 'trade') && Q.open && !Q.sealed && !Q.locked[pl] && roomFor(S, pl, a.p)) { const L = P.sides[pl].filter(x => x !== c && !x.pin); if (L.length) { const x = strongest(L); P.sides[pl].splice(P.sides[pl].indexOf(x), 1); Q.sides[pl].push(x); tired(x); waved(Q, pl, x); if (!has(x, 'miser')) Q.chips++; if (isLeaf(x)) herd(x); S.note += ` ${DEFS[x.id].name} goes to the ${POTNAME[a.p]} pot.`; } }
      if (has(c, 'charged')) lift(c, P.sides[0].length + P.sides[1].length - 1);
      if (has(c, 'snatch') && !c.sent && P.sides[o].length) { c.sent = true; const x = weakest(P.sides[o]); P.sides[o].splice(P.sides[o].indexOf(x), 1); S.note += ` ${DEFS[x.id].name} goes back to ${pl ? 'your' : "your opponent's"} hand.`; wipe(x); S.hands[o].push(x); }
      const ride = has(c, 'ferry') ? Q.sides[pl].filter(x => !x.pin) : [];          // (a frozen card can't move, not even by boat)
      if (ride.length && roomFor(S, pl, a.to)) { const x = weakest(ride); Q.sides[pl].splice(Q.sides[pl].indexOf(x), 1); P.sides[pl].push(x); tired(x); lift(x, 2); waved(P, pl, x); if (!has(x, 'miser')) P.chips++; S.note += ` ${DEFS[x.id].name} goes with it.`; }
      herd(c); if (ride.length && isLeaf(P.sides[pl][P.sides[pl].length - 1]) && P.sides[pl][P.sides[pl].length - 1] !== c) herd(P.sides[pl][P.sides[pl].length - 1]);
      if (has(c, 'splash')) for (const x of P.sides[pl]) if (x !== c) lift(x, 2);
      filled(S, pl);
      S.cutter = c; if (has(c, 'charge')) { const can = cuttable(P, o); if (can.length) cutCard(S, P, o, strongest(can), 2); }
      if (has(c, 'race')) { const can = cuttable(P, o); if (can.length) cutCard(S, P, o, strongest(can), Math.min(3, c.moved)); }
      if (has(c, 'breath')) for (const x of cuttable(P, o)) cutCard(S, P, o, x, 1);
      if (has(c, 'boom')) { for (const x of cuttable(P, o)) cutCard(S, P, o, x, 2); for (const x of cuttable(P, pl)) if (x !== c) cutCard(S, P, pl, x, 2, pl); }
      if (has(c, 'hatch')) { const into = FX[c.id].into; c.v += DEFS[into].val - baseOf(c.id); c.id = into; }          // (the same card, grown: what was done to it stays done)
      if (S.decks) { if (has(c, 'steal')) { const d = drawCard(S, pl, { from: o, best: true }); if (d && !S.quiet) S.note += pl ? ' It takes a card from your deck.' : ` You take ${DEFS[d.id].name}.`; } if (has(c, 'bolt') && S.decks[pl].length) { S.home = c.uid; S.off = true; if (!S.quiet) S.note += ` It runs back into ${pl ? 'their' : 'your'} deck, and draws 2 cards.`; } }
      return `${was} moves from the ${POTNAME[a.p]} pot to the ${POTNAME[a.to]} pot${DEFS[c.id].from ? ' and grows into ' + DEFS[c.id].name : ''}.${houseIs(S, 'nofold') ? ` It is now ${c.v}.` : ''}${S.note}${cutsSaid(S)}`; }
    if (a.t === 'fold') { const P = S.pots[a.p], n = P.sides[pl].length, take = P.chips + gleans(P, o); for (const c of P.sides[pl]) { if (houseIs(S, 'forge')) c.up = (c.up || 0) + 1; if (!P.sealed && has(c, 'climb')) c.up = (c.up || 0) + 3; wipe(c); S.hands[pl].push(c); } P.sides[pl] = []; S.won[o] += take; P.open = false; P.winner = o; P.folded = pl; P.took = take; return `Folds the ${POTNAME[a.p]} pot: ${n} card${n > 1 ? 's go' : ' goes'} back to ${pl ? 'their' : 'your'} hand, and ${pl ? 'you get' : 'your opponent gets'} ${take} chip${take === 1 ? '' : 's'}.`; }
    S.pass = true; return 'Ends the turn.';
  }
  // who a pot would go to if it were counted now: 0, 1, or -1 for a split. A Millstone Man takes a tie, unless both sides have one
  // (the Rival: one against one is his, whatever the numbers say)
  const duels = P => { if (P.sealed || P.sides[0].length !== 1 || P.sides[1].length !== 1) return -1; const a = has(P.sides[0][0], 'duel'), b = has(P.sides[1][0], 'duel'); return a === b ? -1 : a ? 0 : 1; };
  function leader(P) {
    const q = duels(P); if (q >= 0) return q; const a = total(P, 0), b = total(P, 1); if (a !== b) return a > b ? 0 : 1; if (P.sealed) return -1;
    const w0 = P.sides[0].some(x => has(x, 'weight')), w1 = P.sides[1].some(x => has(x, 'weight')); return w0 === w1 ? -1 : w0 ? 0 : 1;
  }
  // when both have stood (or every pot is shut): what waits for the count happens, then the higher total takes each pot; a tie splits it
  function settle(S, pots = S.pots) {
    for (const P of pots) if (P.open && !P.sealed) for (const pl of [0, 1]) for (const c of P.sides[pl]) {
      if (has(c, 'seal')) { S.cutter = c; for (const x of cuttable(P, 1 - pl)) cutCard(S, P, 1 - pl, x, 1); S.cutter = null; }
      if (has(c, 'wait')) { const can = cuttable(P, 1 - pl); if (can.length) { S.cutter = c; cutCard(S, P, 1 - pl, strongest(can), 4); S.cutter = null; } }
      if (has(c, 'bill')) { S.cutter = c; for (const x of cuttable(P, 1 - pl)) cutCard(S, P, 1 - pl, x, 3); S.cutter = null; } }
    clearOut(S);
    for (const P of pots) if (P.open) { const w = leader(P); P.open = false; P.winner = w;
      if (w < 0) { const h = Math.floor(P.chips / 2); S.won[0] += h; S.won[1] += h; P.took = h; } else { const kept = !P.sealed && P.sides[1 - w].some(x => has(x, 'keep')) ? Math.min(2, P.chips) : 0; P.kept = kept; P.took = P.chips - kept + gleans(P, w); S.won[w] += P.took; S.won[1 - w] += kept; } }
    S.over = !S.pots.some(P => P.open);
  }
  // A knockout has a fixed signed value for the AI. Never add it to the actual chips.
  const result = S => S.ko ? S.ko * 12 : S.won[0] - S.won[1];
  // An open sealed pot still counts as a pot, but can never deal damage.
  function lastPot(S) {
    let only = null;
    for (const P of S.pots) if (P.open) {
      if (only || P.sealed) return null;
      only = P;
    }
    return only;
  }
  function loseLife(S, side, amount, last) {
    S.hp[side] = Math.max(0, S.hp[side] - amount);
    if (S.seen) S.lastPotHit = last;
    if (S.hp[side]) return false;
    S.ko = side ? 1 : -1;
    S.over = true;
    return true;
  }
  function pressure(S) {
    const leads = [0, 0];
    for (const P of S.pots) if (P.open && !P.sealed) {
      const w = leader(P);
      if (w >= 0) leads[w]++;
    }
    return leads.map(n => Math.max(0, n - 1));
  }
  // A refill, a draw or an expiring lock can make a move legal again. Only
  // permanent blockers count here. A raise or a fold alone can't keep play alive.
  const hasFutureMove = (S, w) => futurePlacement(S, w) ||
    S.pots.some(P => P.open && !P.sealed && P.sides.every(row => row.length));
  function futurePlacement(S, w) {
    const cards = S.hands[w].length || (S.decks && S.decks[w].length);
    for (let to = 0; to < S.pots.length; to++) {
      if (cards && replaceable(S, w, to, true).length) return true;
      if (!S.pots[to].open || !roomFor(S, w, to)) continue;
      if (cards) return true; // every card costs at most the mana cap
      if (blocked(S, w, to, true)) continue;
      for (let p = 0; p < S.pots.length; p++) {
        const P = S.pots[p];
        if (p !== to && P.open && !P.sealed && !blocked(S, w, p, true) && P.sides[w].some(c => movesLeft(c, S) > 0)) return true;
      }
    }
    return false;
  }
  // Passing after making a move isn't declining a whole turn. Neither is
  // waiting for more mana, a card, or a locked pot to open.
  const quietPass = (S, w) => !S.acted && manaAt(S.tn[w]) === MANA.max &&
    (!(S.decks && S.decks[w].length) || !futurePlacement(S, w)) && !S.pots.some(P => P.open && P.locked[w]);
  const countsOnPass = S => !!(S.mana && S.passed && quietPass(S, S.turn));
  // Run the same pass as the table, including automatic passes, payouts and an early chip count.
  // The match caches this alongside its projected chips, never in the AI's search.
  function afterPass(S) {
    if (!S.hp || S.over || S.ask || S.opening) return null;
    const T = clone(S);
    T.seen = S.seen;
    apply(T, T.turn, { t: 'end' });
    advance(T);
    return { loss: S.hp.map((h, i) => h - T.hp[i]), ko: T.ko, last: !!T.lastPotHit };
  }
  function advance(S) {
    const notes = [];
    while (!S.over) {
      if (S.ask) { S.turn = 1 - S.ask.by; break; }
      if (S.next != null) { S.turn = S.next; S.next = null; }
      const w = S.turn, nx = 1 - w;
      // Table tricks still use their own move budget and one long turn.
      const future = S.mana && hasFutureMove(S, w);
      if (S.mana ? !future && !hasFutureMove(S, nx) : S.pots.every(P => !P.open)) {
        S.stood = [true, true]; settle(S); break;
      }
      if (!S.pass) {
        if ((future || S.acted || !S.mana) && (legal(S, w).length > 1 || (S.seen && S.hands[w].length))) break;
        notes.push(w);
      }
      S.pass = false;
      if (!S.mana || countsOnPass(S)) { S.stood = [true, true]; settle(S); break; }
      // Answering Stay doesn't end a turn. Only the responder's actual turn
      // (including an automatic pass) pays a called pot, after round damage.
      if (w !== S.first && S.tn[w] >= RULES.damageRound && S.hp) {
        const dmg = pressure(S);
        if ((dmg[0] && loseLife(S, 1, dmg[0], false)) || (dmg[1] && loseLife(S, 0, dmg[1], false))) break;
      }
      const due = S.pots.filter(P => P.open && P.raised && P.reply === w);
      if (due.length) { settle(S, due); if (S.over) break; }
      S.passed = !future || quietPass(S, w);
      S.acted = false;
      for (const P of S.pots) if (P.locked[w]) P.locked[w]--;
      S.turn = nx; S.tn[nx]++; S.mana[nx] = manaAt(S.tn[nx]);
      // A4. Only a real turn start counts, after any raised pots pay and before drawing.
      const last = S.hp && S.tn[nx] >= RULES.damageRound && lastPot(S);
      if (last && leader(last) === nx && loseLife(S, w, 1, true)) break;
      dawn(S, nx);
    }
    return notes;
  }

  // ---------------------------------------------------------------- how they think
  // One move ahead. A pot is worth its chips times how safe the lead looks; a card in hand is worth a play later.
  const cardWorth = c => 0.6 + 0.12 * c.v, HELD = 0.8;          // (HELD: what a raise has to gain, in chips, before it is used up. Without it they would raise the first pot they lead)
  function judge(S, pl) {
    // (a raise not answered yet is worth what it will be after the answer that suits the other side best)
    if (S.ask) { const r = 1 - S.ask.by; let b = -1e9, out = 0; for (const a of legal(S, r)) { const T = clone(S); make(T, r, a); const e = judge(T, r) - (a.t === 'fold' ? 0.3 : 0); if (e > b) { b = e; out = pl === r ? e : judge(T, pl); } } return out; }
    const o = 1 - pl; let s = S.won[pl] - S.won[o];
    if (S.hp && S.tn[pl] >= RULES.damageRound - 1) {
      const last = lastPot(S), dmg = pressure(S), urgent = last ? S.tn[o] + 1 >= RULES.damageRound : pl !== S.first && S.tn[pl] >= RULES.damageRound;
      if (last) {
        const ahead = leader(last);
        if (ahead >= 0) dmg[ahead] = 1;
      }
      const danger = w => dmg[1-w] >= S.hp[w] ? (urgent ? 32 : 5) : dmg[1-w] * (S.hp[w] <= 3 ? 2.1 : 0.75);
      s += danger(o) - danger(pl);
    }
    for (const P of S.pots) if (P.open) { if (!P.sides[0].length && !P.sides[1].length) continue;
      let d = total(P, pl) - total(P, o); if (!d) { const w = leader(P); d = w < 0 ? 0 : w === pl ? 0.6 : -0.6; } const q = duels(P); if (q >= 0) d = q === pl ? Math.max(d, 2.5) : Math.min(d, -2.5);
      if (!S.stood[pl] && !S.stood[o]) { d += 0.6 * (P.beacon[pl] - P.beacon[o]); for (const side of [pl, o]) for (const c of P.sides[side]) if (has(c, 'hatch') && !c.moved) d += side === pl ? 0.7 : -0.7; }
      s += (P.chips + (d > 0 ? gleans(P, pl) : d < 0 ? gleans(P, o) : 0)) * (S.stood[o] ? Math.sign(d) : Math.tanh(d / 3)); }
    // Room limits how many of the cards in hand can still be played.
    const room = [0, 0];
    S.pots.forEach((P, p) => {
      if (P.open) for (const w of [0, 1]) room[w] += spaces(S, w, p);
    });
    const part = w => Math.min(1, room[w] / Math.max(1, S.hands[w].length));
    if (!S.stood[pl]) s += S.hands[pl].reduce((t, c) => t + cardWorth(c), 0) * part(pl);
    // (their hand is face down: the brain knows how many cards they hold, not which, so each counts as an average card. 2026-12-22)
    if (!S.stood[o]) s -= S.hands[o].length * cardWorth({ v: 3.4 }) * part(o);
    // (what is still to come out of a deck: only how much stronger its cards have become, since both sides draw as many)
    if (S.decks) for (const w of [pl, o]) if (!S.stood[w] && S.decks[w].length) { let u = 0; for (const x of S.decks[w]) u += x.up || 0; if (u) s += (w === pl ? 1 : -1) * 0.2 * u / S.decks[w].length * Math.min(S.decks[w].length, room[w]); }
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
    const theirs = foeDeck(F); for (let k = 0; k < n; k++) { const S = newGame(deck, theirs, k % 2); let guard = 0;
      while (!S.over && guard++ < 200) { const pl = S.turn, a = choose(S, pl, pl ? F : ME_AI); if (a.t === 'fold') r.folds[pl]++; apply(S, pl, a); advance(S); r.turns++; }
      if (!S.over) throw new Error('a game did not end');
      r[result(S) > 0 ? 'win' : result(S) < 0 ? 'lose' : 'draw']++; r.chips[0] += S.won[0]; r.chips[1] += S.won[1]; }
    r.turns = +(r.turns / n).toFixed(1); r.chips = r.chips.map(c => +(c / n).toFixed(1)); return r;
  }

  // ---------------------------------------------------------------- TABLE TRICKS (2026-12-21)
  // The user: "continue developing this mode a bit to make it more fun and user friendly ... study other minigame card games like witcher 3 gwent,
  // hearthstone, queens blood". Queen's Blood's set challenges teach its rules by doing; these are that, for this game. They have stood; you have a few
  // moves to win the table. Each was checked with a solver (every line of play tried): one or two lines win, standing at once loses, and from the
  // third on the game's own brain does not find the way. line: a winning line, for the hint.
  const TRICKS = [
    { name: 'THE CUT', moves: 1, hand: ['b3'], pots: [{ chips: 4, them: ['l4'], you: ['s3'] }, { chips: 3, them: ['s5'], you: ['cLamp'] }, { chips: 2, them: ['cLamp'], you: ['l3'] }],
      teach: "A Blade cuts your opponent's highest card in its pot by 2. Stones can't be cut.", why: "Play it in the left pot. Your opponent's Leaf 4 drops to 2, and your 6 wins. In the middle there is only a Stone, so there is nothing to cut.",
      line: [{ t: 'play', i: 0, p: 0 }] },
    { name: 'LIFT THEM ALL', moves: 1, hand: ['c2'], pots: [{ chips: 5, them: ['s5', 's4'], you: ['b4', 'l3'] }, { chips: 4, them: ['l4'], you: ['s3'] }, { chips: 2, them: ['c3'], you: ['b3'] }],
      teach: 'A Cup gives +1 to your other cards in its pot.', why: 'Gleaner adds 3 of its own and gives each of your other two cards +1. You win the biggest pot 12 to 9 and earn an extra chip.',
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
      teach: 'Three special cards. Read each one first.', why: 'Two As One goes in the left pot. Then play the Saint in the right pot: its +1 reaches the left one too, and makes it a tie. Two Who Stayed joins the Saint, and that is 11 against 6.',
      line: [{ t: 'play', i: 2, p: 0 }, { t: 'play', i: 1, p: 2 }, { t: 'play', i: 0, p: 2 }] },
  ];
  function trickGame(z) {
    const mk = s => { const [id, v] = s.split(':'), c = inst(id); if (v != null) { c.cut = c.v - +v; c.v = +v; } return c; };
    return { pots: z.pots.map(q => ({ chips: q.chips, open: true, winner: null, folded: null, sides: [q.you.map(mk), q.them.map(mk)], beacon: [0, 0], locked: [0, 0] })),
      hands: [z.hand.map(mk), []], won: [0, 0], stood: [false, true], mana: null, tn: null, pass: false, turn: 0, first: 1, raise: [0, 0], ask: null, next: null, over: false, hits: [], last: 0 };
  }
  // ---------------------------------------------------------------- THE LONG NIGHT (2026-12-21): a draft, from Hearthstone's Arena
  // Pick one card of three, twelve times, from every card in the game (yours or not), then sit at each of the seven town tables in turn with that deck. Three
  // losses end the night. The further you get, the more cards you keep (cards you do not have yet).
  const NIGHT_LOSS = 3, NIGHT_PAY = [0, 0, 1, 1, 2, 2, 3, 4];
  // The three are about as good as each other, so it is never simply the best card of three: it is which of them suits the deck you have so far. NIGHT_MIX: how often they are
  // from the weakest third of the cards, the middle and the best. (Only cards you have not picked: a deck holds one of each)
  const NIGHT_MIX = [0.3, 0.45, 0.25];
  function nightOffer(picks = []) {
    const free = Object.keys(DEFS).filter(id => !DEFS[id].from && !((DEFS[id].only || (HOST && DEFS[id].shop)) && !SAVE.coll.includes(id)) && known(id) && !picks.includes(id)).sort((a, b) => worthOf(a) - worthOf(b)), n = free.length;
    let r = Math.random(), k = 0; while (k < 2 && (r -= NIGHT_MIX[k]) >= 0) k++;
    // (fourteen neighbours in the order of how good they are, and three of those: at three prices, if there are that many)
    const at = Math.max(0, Math.min(n - 14, Math.floor((k + Math.random()) / 3 * n) - 7)), L = shuffle(free.slice(at, at + 14)), O = []; for (const id of L) if (O.length < 3 && !O.some(o => priceOf(o) === priceOf(id))) O.push(id); for (const id of L) if (O.length < 3 && !O.includes(id)) O.push(id); return O;
  }
  // a move, said plainly (for the hint)
  function sayMove(S, a) {
    const nm = c => `${DEFS[c.id].name} (${SUIT[DEFS[c.id].suit].name} ${c.v})`;
    if (a.t === 'attack') return 'attack ' + nm(S.pots[a.p].sides[1][a.j]) + ' with ' + nm(S.pots[a.p].sides[0][a.i]) + ' on the ' + POTNAME[a.p] + '.';
    if (a.swap != null) return 'replace ' + nm(S.pots[a.p].sides[0][a.swap]) + ' with ' + nm(S.hands[0][a.i]) + ' on the ' + POTNAME[a.p] + '.';
    return a.t === 'play' ? `play ${nm(S.hands[0][a.i])} in the ${POTNAME[a.p]} pot.` : a.t === 'move' ? `move ${nm(S.pots[a.p].sides[0][a.i])} to the ${POTNAME[a.to]} pot.`
      : a.t === 'fold' ? `fold the ${POTNAME[a.p]} pot.` : a.t === 'raise' ? `raise the ${POTNAME[a.p]} pot.` : a.t === 'stay' ? `stay in the ${POTNAME[a.p]} pot.` : 'end your turn.';
  }

  // ---------------------------------------------------------------- your cards, and a match played off the table
  const deckOk = () => SAVE.deck.length === DECK_N;
  const duel = (A, B) => { const S = newGame(A.deck, B.deck, Math.random() < 0.5 ? 0 : 1); let n = 0; while (!S.over && n++ < 300) { const pl = S.turn; apply(S, pl, choose(S, pl, pl ? B : A)); advance(S); } return !result(S) ? (Math.random() < 0.5 ? 0 : 1) : result(S) > 0 ? 0 : 1; };
  // which of them you win: a rare one is likelier than a legendary one, and a card of two suits is the rarest
  const prizeFrom = L => { const w = L.map(id => ({ rare: 3, legend: 2, two: 1 })[DEFS[id].tier] || 3); let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) if ((r -= w[i]) < 0) return L[i]; return L[L.length - 1]; };
  const unowned = () => Object.keys(DEFS).filter(id => DEFS[id].sig && !DEFS[id].only && !(HOST && DEFS[id].shop) && !SAVE.coll.includes(id) && (HOST ? HOST.met.includes(id) : known(id)));          // (in the game a card is won from its own foe first, so a cup only pays those you have met)
  // (2026-12-22: the screens moved to tools/threepots-ui.js when they were made again. This file is the rules, the cards, who you play and how they think.)
  const reset = () => { for (const k in SAVE) delete SAVE[k]; Object.assign(SAVE, fresh()); keep(); };
  // how loud, and how fast they play (the options, threepots-menus.js). sound, music: 0 to 10, 8 is how loud it was made. speed: 0 slow, 1 as it was, 2 fast
  const opt = () => SAVE.opt || (SAVE.opt = { sound: 8, music: 8, on: true, speed: 1 }), loud = n => (HOST ? n / 10 : Math.pow(n / 8, 1.6)), flipMusic = () => { const O = opt(); O.on = !O.on; if (O.on && !O.music) O.music = 8; keep(); };
  if (HOST) Object.assign(opt(), HOST.opt);          // (as loud as the game is set. Changed here, it changes there)
  return { host: HOST, sim, RULES, KNACK, FX, TRICKS, FOES, BOSS, DEFS, save: SAVE, reset, opt, loud, flipMusic, get music() { return opt().on && opt().music > 0; }, song: 'cards', HOUSE, core: { lastPot, afterPass, pressure, result, replaceable, manaOn, countsOnPass, canBoost, boost, newGame, redraw, trickGame, potsFor, apply, advance, inst, instIn, total, leader, cuttable, movesLeft, legal, canRaise, brim, settle, clone, drawCard, sink, dawn },
    parts: { capOf, hushed, home: S => { S.hold = false; const r = goHome(S); juggle(S); clearOut(S); return r; }, moored, roomFor, SUIT, NICK, START, START_DECK, DECK_N, SLOTS, TALK, TALK_END, TALK_OPEN, clockWords, POTNAME, NIGHT_LOSS, NIGHT_PAY, foeAt, bossOpen, AREA, stage, known, foeDeck, stakeSeen, faceOf, tricksNow, houseIs, slotsOf, houseGame, houseName, houseText, nightOffer, sayMove, HELD, choose, is, suitsOf, prizeFrom, blocked, gleans, textOf, knackOf, worthOf, MANA, DRAW, fresh1, bonusAt, effectsAt, statusAt, manaAt, priceOf, baseOf, duels, hush: v => { hush = !!v; }, judge, shuffle, keep, deckOk, duel, unowned, seated } };
})();
