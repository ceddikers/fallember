'use strict';
// (v0.27.1) A small picture for every boon (the user: "design a small little icon for each too fitting to the
// game artstyle"). Drawn like the map's stop icons (runmap.js): 15 x 15 pixels from a warm palette, each
// pixel a letter, and a dark ink line put round the shape when it is built. Each sits on a charcoal slab
// whose cut edge is gold for a boon and ember for a rare one (boonIconDraw).

// (v0.27.2) The user: "could they be lined up a bit better/evenly? the boons look a bit sloppy - please make
// sure they are as cared about as the character art". So they are drawn the way the characters are
// (sprite-library GUIDE): each letter is a material and a tone on a short hand-picked ramp whose shadows lean
// to plum and lights to cream; one light from the upper left gives every flat part a lit rim on its upper-left
// edge and a shaded one on its lower-right; the outline is the material's own darkest tone, a little lighter
// on the lit side, never black; fire is its own light and is left as drawn. Each picture is centred on its
// slab by its own bounds and casts a small shadow down and to the right.
const BOON_RAMPS = {
  steel: ['#221a30', '#4a4658', '#86848f', '#c6c3c8', '#f6f1e6'],
  gold:  ['#3a1a14', '#7a4418', '#c27c26', '#eeb642', '#fff0aa'],
  fire:  ['#4a0e08', '#a82810', '#f06a1c', '#ffb440', '#fff4c4'],
  red:   ['#2c0a1c', '#6c1428', '#b42c36', '#e8584a', '#ffb4a2'],
  wood:  ['#22100e', '#4a2818', '#7c4a26', '#ac7238', '#dcac6a'],
  bone:  ['#34262c', '#6c5a58', '#a89686', '#dccfba', '#fff8e6'],
  violet:['#1a0a32', '#3e1e6a', '#6c42b4', '#a47ce4', '#e4d0ff'],
  moss:  ['#0e1e10', '#22401c', '#3e6c2a', '#6c9c42', '#bce282'],
  amber: ['#381406', '#7a3810', '#c26c18', '#f2aa3a', '#fff0b2'],
  water: ['#0a1230', '#1a3268', '#3a6ab2', '#76b0e2', '#dcf6ff'],
  stone: ['#1a1218', '#382e30', '#5e5450', '#887e76', '#b2aa9e'],
};
// each letter: [material, tone]; ink (k) is a plain dark line
const BOON_LETTER = {
  w: ['steel', 4], s: ['steel', 3], S: ['steel', 2], d: ['steel', 1],
  y: ['gold', 4], g: ['gold', 3], G: ['gold', 1],
  f: ['fire', 3], F: ['fire', 2], e: ['fire', 1], E: ['fire', 0],
  p: ['red', 4], r: ['red', 3], R: ['red', 1],
  c: ['wood', 4], b: ['wood', 3], B: ['wood', 1],
  n: ['bone', 3], N: ['bone', 1],
  v: ['violet', 3], V: ['violet', 2], X: ['violet', 1],
  m: ['moss', 3], M: ['moss', 1],
  a: ['amber', 3], A: ['amber', 1],
  i: ['water', 4], I: ['water', 2], J: ['water', 1],
  o: ['stone', 2], O: ['stone', 1],
};
// the tones the light reshapes (a letter drawn as a highlight or a shadow stays as drawn)
const BOON_MID = 'sgrbnvmaoI';

const BOON_ICONS = {
  // (v0.84.0) the keepsakes: boons only events give (js/roadevents.js)
  kRoadStone: [
    '.......b.......', '......b.b......', '......b.b......', '.......b.......', '.....ooooo.....', '...ooooooooo...', '..ooooooooooo..', '..oooo...oooo..', '.oooo.....oooo.', '.oooo.....oooo.', '..oooo...oooo..', '..ooooooooooo..', '...ooooooooO...', '.....OOOOO.....', '...............'],
  kBottledEmber: [
    '......bbb......', '.....cbbbB.....', '.....iJJJi.....', '....iJJJJJi....', '...iJJJfJJJi...', '...iJJfFfJJi...', '...iJfFeFfJi...', '...iJfFEFfJi...', '...iJJfFfJJi...', '...iJJJeJJJi...', '...iJJJJJJJi...', '....iIIIIIi....', '...............'],
  kStormGlass: [
    '.......i.......', '......iIi......', '.....iIIJi.....', '.....iIyJi.....', '....iIIyJJi....', '....iIyJJJi....', '...iIIyyJJJi...', '...iIIIyJJJi...', '....iIIyJJi....', '....iIIIJJi....', '.....iIJJi.....', '.....iIJi......', '......iJi......', '.......i.......'],
  kWhelpScale: [
    '...............', '....RRRRRRR....', '...RrrrrrrrR...', '..RrpprrrrrrR..', '..RrprrrrrrrR..', '..RrrrrfrrrrR..', '..RrrrfFfrrrR..', '...RrrrfrrrR...', '...RrrrrrrrR...', '....RrrrrrR....', '.....RrrrR.....', '......RrR......', '.......R.......'],
  // a blade drawn across a whetstone, sparks flying
  whetstone: [
    '...........ws..', '..........wss..', '.........wss...', '........wss....', '..y....wss.....', '...y..wss...y..', '.....wss..y....',
    '..y.Gss........', '....gG.........', '...gGg.........', '..SSSSSSSSSSS..', '.Soooooooooooo.', '.ooooooooooooO.', '..OOOOOOOOOOO..', '...............'],
  // a blade's point with a gleam on it
  keenEdge: [
    '.............w.', '.......y...wsS.', '......ywy.wsS..', '.......y.wsS...', '........wsS....', '.......wsS.....', '...g..wsS......',
    '....gwsS.......', '.....gS........', '....bBg........', '...bB..G.......', '..bB...........', '.gg............', '.GG............', '...............',
  ],
  // a winged boot
  fleetFoot: [
    '...............', '...............', '.n...bbbb......', 'nnN..bccb......', '.nnN.bcbb......', '..nnNbcbb......', '.nnnNbcbb......',
    '..nnNbcbb......', '....bbcbb......', '....bbcbbb.....', '....bbbbbbbb...', '....bbbbbbbbbb.', '....BBBBBBBBBBB', '...............', '...............'],
  // coals banked in a heap, glowing
  bankedCoals: [
    '...............', '...............', '.......y.......', '......y........', '.......y.......', '...............', '.....OeOO......',
    '....OeFeOO.....', '...OOEeEOeO....', '..OeFOOOeFeO...', '..OEeEOeFFeO...', '.OOOOEeOEeOOO..', '.OeFeOOOOOeEO..', '.OOOOOOOOOOOO..', '...............'],
  // a round shield, its face whole
  steady: [
    '...............', '.....SSSSS.....', '...SSsssssSS...', '..SssGgggGssS..', '..SsGgggggGsS..', '.SsGggywyggGsS.', '.SsgggwwwgggsS.',
    '.SsgggywygggsS.', '.SsGgggggggGsS.', '..SsGgggggGsS..', '..SSsGggGGsSS..', '...SSssssSSS...', '.....SSSSS.....', '...............', '...............'],
  // kindling sticks and two embers rising from them
  kindling: [
    '..F.........F..', '.FyF.......FyF.', '..F.........F..', '.......f.......', '......fFf......', '.....fFyFf.....', '.....FeyeF.....',
    '.bb...FeF...bb.', '.Bbb.......bbB.', '..Bbbb...bbbB..', '....Bbbbbbb....', '......BbbB.....', '....bbbBBbbb...', '..bbbB...Bbbb..', '.bbB.......Bbb.',
  ],
  // a heart with an iron band round it
  ironLungs: [
    '...............', '..RRR.....RRR..', '.RrrpR...RrprR.', 'RrrprrR.RrrprrR', 'RrrrrrrRrrrrrrR', 'SsssssssssssssS', 'SdSdSdSdSdSdSdS',
    'SsssssssssssssS', '.RrrrrrrrrrrrR.', '..RrrrrrrrrrR..', '...RrrrrrrrR...', '....RrrrrrR....', '.....RrrrR.....', '......RrR......', '.......R.......'],
  // a feather, drifting
  lightStep: [
    '...............', '...........nn..', '.........nnnNn.', '........nnnNnn.', '.......nnnNnnN.', '......nnnNnnN..', '.....nnnNnnN...',
    '....nnnNnnN....', '...NnnNnnN.....', '...NNNnnN......', '..N.NNN........', '.N.N...........', 'N..............', '...............', '...............',
  ],
  // a roll of bandage, its end trailing with a mend on it
  dressing: [
    '...............', '....nnnnnn.....', '...nnNNNNnn....', '..nnNnnnnNnn...', '..nNnNNNNnNn...', '..nNnNnnNnNn...', '..nNnNnNNnNn...',
    '..nNnNnnnnNn...', '..nNnNNNNNNn...', '..nnNnnnnnnnnnn', '...nnNNNNnnnrnn', '....nnnnnnnrrrn', '..........nnrnn', '...............', '...............'],
  // a blade, and an arrow turning back the way the blow came
  riposte: [
    '.............w.', '...........wsS.', '..........wsS..', '.........wsS...', '........wsS....', '.......wsS.....', '...g..wsS......',
    '....gwsS...FF..', '.....gS.....FF.', '....bBg......e.', '...bB..G.....e.', '..bB....F...Fe.', '.gg....FFFFFe..', '.GG.....F......', '...............',
  ],
  // a stone split by a crack
  breaker: [
    '...............', '....ooooooo....', '...oSSSkSSSo...', '..oSSSSkSSSSo..', '..oSSSkSSSSOo..', '.oSSSSkkSSSOOo.', '.oSSSSSkSSSSOo.',
    '.oSSSSkSSSSSOo.', '.oSSSkkSSSSOOo.', '.oSSSkSSSSSOOo.', '..oSSkSSSSOOo..', '..oOOkOOOOOOo..', '...oooooooo....', '...............', '...............'],
  // a war hammer
  crushing: [
    '...............', '..ssssssssss...', '.sSSSSSSSSSSs..', '.sSddSSSSddSs..', '.sSSSSSSSSSSs..', '..ssssbbssss...', '......bc.......',
    '......bc.......', '......bc.......', '......bc.......', '......bc.......', '......bc.......', '.....GggG......', '......GG.......', '...............'],
  // a heart on fire
  emberHeart: [
    '.......y.......', '......yFy......', '..F..yFFy..F...', '.FyF.FeeF.FyF..', '.RRR.FeFF.RRR..', 'RrprR.FF.RrprR.', 'RrrrrRF.RrrrrrR',
    'RrrrrrRRrrrrrrR', '.RrrrrrrrrrrrR.', '..RrrrrrrrrrR..', '...RrrrrrrrR...', '....RrrrrrR....', '.....RrrrR.....', '......RrR......', '.......R.......'],
  // a cut, and a drop of blood falling from it
  deepCut: [
    '...............', '...............', '...............', '...........rrrr', '........ppprr..', '.......pprrr...', '......pprr.....',
    '.....pprRR.....', '.....prRR......', '....prrRr......', '....pr..R..r...', '...rrr....rpr..', '...rr.....rrR..', '...r.......R...', '...r...........',
  ],
  // a candle burnt low, its flame still bright
  lastLight: [
    '...............', '.......y.......', '......yfy......', '......yfF......', '.....yfFF......', '......FFe......', '.......k.......',
    '.....nnnnn.....', '.....nNnnn.....', '....nnnNnnn....', '....nnnnnNn....', '..GGGGGGGGGGG..', '.GgggggggggggG.', '..GGGGGGGGGGG..', '...............'],
  // a breath curling, with a mend in it
  deepBreath: [
    '...........nn..', '.....nnnnn.nN..', '...nnnnnnnn....', '..nnn.....n....', '..nn..rrr..nn..', '.nn...rpr...nn.', '.nn.rrrprrr.nn.',
    '.nn.rpppppr.nn.', '.nn.rrrprrr.nn.', '.nn...rpr...nn.', '..nn..rrr..nn..', '..nnn.....nnn..', '...nnnnnnnnn...', '.....nnnnn.....', '...............',
  ],
  // a mailed fist
  hammerWrist: [
    '...............', '....SSSSSSSS...', '...SsssSssSsS..', '...SsSsSsSsSsS.', '...SsSsSsSsSsS.', '...SSSSSSSSSSS.', '..SsssssssssS..',
    '..SsSSSSSSSsS..', '..SssssssssSS..', '...SSSSSSSSS...', '....dSdSdSd....', '....dSdSdSd....', '....ddddddd....', '...............', '...............',
  ],
  // an open book, a little flame of the fire's tale over it
  campTales: [
    '.......y.......', '......yfy......', '......fFf......', '.......e.......', '...............', '.nnnnnn.nnnnnn.', '.nNNNNn.nNNNNn.',
    '.nnnnnnbnnnnnn.', '.nNNNNnbnNNNNn.', '.nnnnnnbnnnnnn.', '.nNNNnnbnnNNNn.', '.nnnnnnbnnnnnn.', 'bbbbbbbBbbbbbbb', '.BBBBBBBBBBBBB.', '...............'],
  // a loaf, scored across its crust
  trailBread: [
    '...............', '...............', '...............', '...............', '....cccccc.....', '..ccbccbccbcc..', '.cbccbccbccbcc.',
    'cccbccbccbccccc', 'bccccccccccccbb', 'bbccccccccccbbb', 'bbbbbbbbbbbbbbB', '.BBBBBBBBBBBBB.', '...............', '...............', '...............',
  ],
  // a stretched hide
  thickHide: [
    '...............', '.b...........b.', '.bbb.......bbb.', '..bccbbbbbccb..', '..bcbbbbbbbcb..', '...bbBbbbBbb...', '...bbbbbbbbb...',
    '...bbBbbbBbb...', '...bbbbbbbbb...', '..bbbBbbbBbbb..', '..bbbbbbbbbbb..', '.bbb.bbbbb.bbb.', '.b....bbb....b.', '.......b.......', '...............'],
  // a marching drum, its sticks crossed over it
  marchSong: [
    '.b...........b.', '..b.........b..', '...b.......b...', '....c.....c....', '..nnnnnnnnnnn..', '.nNNNNNNNNNNNn.', '.gnnnnnnnnnnng.',
    '.RrgrrrgrrrgrR.', '.RrrgrgrgrgrrR.', '.RrrrgrrrgrrrR.', '.RrrrrrrrrrrrR.', '.gRRRRRRRRRRRg.', '..ggggggggggg..', '...............', '...............'],
  // a knight from a board game, the opening move
  gambit: [
    '...............', '......nnn......', '.....nnnnn.....', '....nnknnnn....', '...nnnnnnnn....', '..nnnnnnnnnn...', '..NNN.nnnnnn...',
    '......nnnnn....', '.....nnnnnn....', '.....nnnnnn....', '....NnnnnnnN...', '...NNNNNNNNNN..', '..nnnnnnnnnnnn.', '..NNNNNNNNNNNN.', '...............'],
  // a flame with a spark of Focus at its heart
  hotStreak: [
    '.......F.......', '......FF.......', '.....FFe...F...', '....FFee..FF...', '...FFeyeeFFe...', '...FeyyyeFee...', '..FFeywyyeFee..',
    '..FeyywwyyeFe..', '..FeyywwyyeFe..', '..FeeyyyyyeFe..', '...FeeyyyeeF...', '....FFeeeFF....', '.....FFFFF.....', '...............', '...............'],
  // a gust, and a dart riding it
  slipstream: [
    '...............', '...............', '...............', '..nnnnnnnn.....', '.nNNNNNNNNn....', '...........sSw.', '.nnnnnnnnnnSssw',
    '..NNNNNNNNNNsSw', '...........nn..', '...nnnnnnnn....', '....NNNNNNNNn..', '...............', '...............', '...............', '...............',
  ],
  // a shield of stone, a mend on its face
  stoneGuard: [
    '...............', '..ooooooooooo..', '..oSSSSSSSSSo..', '..oSSSSrSSSSo..', '..oSSSrprSSSo..', '..oSrrrprrrSo..', '..oSrpppppRSo..',
    '..oSrrrprrrSo..', '..oSSSrprSSSo..', '..oSSSSRSSSSo..', '...oSSSSSSSo...', '....oSSSSSo....', '.....oSSSo.....', '......ooo......', '...............'],
  // a rapier's point and a Mark beside it
  flourish: [
    '...............', '....v..........', '...vvv........w', '..vvVvv......w.', '.vvVwVVV....s..', '..vvVVV....sS..', '...vVV....sS...',
    '....V....sS....', '........sS.....', '.......sS......', '..ggG.sS.......', '.gG..sS........', '.g.bsS.........', '.Gb............', '.g.............',
  ],
  // three Marks over a thrust driving down
  executioner: [
    '...............', '..v....v....v..', '.vvv..vvv..vvv.', 'vvwVVvvwVVvvwVV', '.vVV..vgG..vVV.', '..V....bB...V..', '.......bB......',
    '.....gggggG....', '.......sS......', '.......sS......', '.......sS......', '.......sS......', '.......sS......', '.......w.......', '...............',
  ],
  // an arrow nocked and held on the string
  heldBreath: [
    '....bbn........', '...bbBn........', '..bbBn.........', '..bBn..........', '.bbBn..........', '.bBn...........', '.bB.wsssssssMmm',
    '.bBn.........mM', '.bBn...........', '.bbBn..........', '..bBn..........', '..bbBn.........', '...bbBn........', '....bbn........', '...............',
  ],
  // an arrow in flight, its trail straight behind it
  trueFlight: [
    '...............', '...............', '...............', '...............', '..........s....', '..........sS...', 'mm.Mm.sssssssw.',
    'mMMmmsssssssSsw', 'mm.Mm.sssssssw.', '..........sS...', '..........s....', '...............', '...............', '...............', '...............'],
  // a bell, a note ringing out of it
  evensong: [
    '..........a....', '..........aa...', '..........a.a..', '........AAa....', '.....g..AA.....', '....GgG........', '...GgggG.......',
    '...GgygG.......', '..GgyggG.......', '..GgyggGG......', '.GgygggggG.....', '.GGGGGGGGG.....', '.....gG........', '...............', '...............'],
  // a lantern, lit
  warmLantern: [
    '......GG.......', '.....G..G......', '......GG.......', '....GGGGGG.....', '....GaaaaG.....', '....GayyaG.....', '....GywwyG.....',
    '....GywwyG.....', '....GayyaG.....', '....GaaaaG.....', '....GGGGGG.....', '.....GGGG......', '......GG.......', '...............', '...............'],
  // beats rising: a streak of clean presses climbing
  rhythm: [
    '...............', '............y..', '...........yw..', '..........gyg..', '..........ggg..', '.......g..ggg..', '......gyg.ggg..',
    '......ggg.ggg..', '...g..ggg.ggg..', '..gyg.ggg.ggg..', '..ggg.ggg.ggg..', '..ggg.ggg.ggg..', '.GGGGGGGGGGGGG.', '...............', '...............'],
  // a cracked heart that still beats
  secondWind: [
    '...............', '..RRR.....RRR..', '.RrrpR...RrprR.', 'RrrprrR.RrrkrrR', 'RrrrrrrRrrkrrrR', 'RrrrrrrrrkrrrrR', 'RrrrrrrrrrkrrrR',
    '.RrrrrrrrkrrrR.', '..RrrrrrkrrrR..', '...RrrrrrkrR...', '....RrrrrkR....', '.....RrrkR.....', '......RrR......', '.......R.......', '...............'],
  // a shell of light over a shield
  shellWill: [
    '.....aaaaa.....', '...aa.....aa...', '..a.........a..', '.a...........a.', '.a...SSSSS...a.', 'a...SsGgGsS...a', 'a...SsgggsS...a',
    'a...SsGgGsS...a', 'a...SSsgsSS...a', '.a...SSsSS...a.', '.a....SSS....a.', '..aa.......aa..', '....aaaaaaa....', '...............', '...............'],
  // a blade with a charge rising behind it
  primer: [
    '.............w.', '...........wsS.', '..........wsS..', '.........wsS...', '........wsS....', '.......wsS..y..', '...g..wsS..yyy.',
    '....gwsS..yyyyy', '.....gS.....gG.', '....bBg.....gG.', '...bB..G....gG.', '..bB........gG.', '.gg.........gG.', '.GG.........gG.', '...............',
  ],
  // a blade of glass, a crack across it
  glassEdge: [
    '.............w.', '...........wkI.', '..........wiI..', '.........wkI...', '........wkI....', '.......wkI.....', '...g..wiI......',
    '....gwiI.......', '.....gI........', '....bBg........', '...bB..G.......', '..bB...........', '.gg............', '.GG............', '...............',
  ],
  // a burst of shards
  shatter: [
    '.......w.......', '......wsS......', '..s....S....s..', '...S.......S...', '.......w.......', '......wws......', '.w...wwwss...w.',
    'wsS.wwwwwSS.wsS', '.S...sswSS...S.', '......sSS......', '.......S.......', '...S.......S...', '..s....w....s..', '......wsS......', '.......S.......',
  ],
  // a bell rung for the first blow
  firstLight: [
    '...............', '..y.........y..', '...y...g...y...', '.......g.......', '......GgG......', '.....GgggG.....', 'yy..GggyggG..yy',
    '....GgyggggG...', '....GgygggG....', '...GgyggggggG..', '...GGGGGGGGGG..', '.......G.......', '......GGG......', '...............', '...............'],
  // a scythe
  reapersDue: [
    '...............', '...sssssss.....', '.sswwwwwwssS...', 'swwS.....SSsSS.', 'wS..........sSb', 'S............bB', '.............bB',
    '.............bB', '.............bB', '.............bB', '...........bBBB', '.............bB', '.............bB', '.............bB', '.............bB',
  ],
  // a wall at your back, a blade held before it
  wallBack: [
    '...............', 'ooooOoooooOoooo', 'ooooOoowooOoooo', 'ooooOowsSoOoooo', 'OOOOOOwsSOOOOOO', 'oOoooowsSooooOo', 'oOoooowsSooooOo',
    'OOOOOOwsSOOOOOO', 'ooooOogggGOoooo', 'ooooOoobooOoooo', 'OOOOOOOBOOOOOOO', 'oOooooogoooooOo', 'oOoooooOoooooOo', 'ooooooooooooooo', '...............',
  ],
  // two shields, one in front of the other
  coverCall: [
    '...............', '...............', '.SSSSSSS.......', '.SsgggsS.......', '.SsgGgsS.......', '.SsgggsSSSSSSS.', '..SsgsSSsgggsS.',
    '...SsS.SsgGgsS.', '....S..SsgggsS.', '.......SsgggsS.', '........SsgsS..', '.........SsS...', '..........S....', '...............', '...............',
  ],
  // a fire held in an iron bowl
  bankedFire: [
    '.......y.......', '......yf.......', '.....yfFf......', '....FfFFfF.....', '...FFeFFeFF....', '...FeeyyeeF....', '..FeeyyyyeeF...',
    '..SSSSSSSSSSS..', '...SsssssssS...', '....SSSSSSS....', '......SdS......', '......SdS......', '.....SSSSS.....', '...............', '...............'],
  // a violet target, a golden Mark at its heart (Gilded Edge)
  hedge: [
    '...............', '.....VVVVV.....', '...VVVVVVVVV...', '..VVVXXXXXVVV..', '..VVXX.y.XXVV..', '.VVXX.yyg.XXVV.', '.VVX.yyggg.XVV.',
    '.VVXyygwgGGXVV.', '.VVX.gggGG.XVV.', '.VVXX.gGG.XXVV.', '..VVXX.G.XXVV..', '..VVVXXXXXVVV..', '...VVVVVVVVV...', '.....VVVVV.....', '...............',
  ],
  // a golden Mark over two violet ones (Golden Hour)
  allIn: [
    '...............', '...............', '....v.....v....', '...vvV.y.vvV...', '..vvVVyygvVVV..', '.vvVVyygggVVXX.', '..VVyygygggXX..',
    '...yygyyyggg...', '..yygyywyygGG..', '...gggyyygGG...', '....gggygGG....', '.....gggGG.....', '......gGG......', '.......G.......', '...............',
  ],
  // a tuning fork, ringing
  pitch: [
    '...............', '...............', '.....gG..gG....', '..a..gg..gg..a.', '.a...gg..gg...a', '.a...gg..gg...a', '..a..gg..gg..a.',
    '.....gg..gg....', '.....gggggg....', '.....gggggg....', '.......gg......', '.......gg......', '.......gg......', '......GGGG.....', '......GGGG.....',
  ],
  // a drop of blood with a star of a crit in it
  bloodPrice: [
    '.......r.......', '.......r.......', '......rrr......', '......rpr......', '.....rrprr.....', '....rrpppr.....', '....rpppprr....',
    '...rrrpwprrr...', '...rrpwwwprr...', '...rrrpwprrR...', '...RrrrprrrR...', '....RrrrrrR....', '.....RRRRR.....', '...............', '...............'],
  // a shield ringing with the blow it turned
  rattle: [
    '...............', '.s...SSSSS...s.', 's...SsssssS...s', '.s.SsGgggGsS.s.', '...SsgggggsS...', 's..SsgggggsS..s', '.s.SsgggggsS.s.',
    '...SsGgggGsS...', '....SsgggsS....', '.....SsgsS.....', '......SsS......', '.......S.......', '...............', '...............', '...............'],
  // a tear of fire
  grief: [
    '.......F.......', '.......F.......', '......FeF......', '......FeF......', '.....FeyeF.....', '.....FeyeF.....', '....FeyyyeF....',
    '....FeywyeF....', '...FeeywyeeF...', '...FeyyyyyeF...', '...FeeyyyeeF...', '....FeeeeeF....', '.....FFFFF.....', '...............', '...............'],
  // a shield set with spikes
  barbs: [
    '.......s.......', '..s..SSSSS..s..', '...sSsssssSs...', '...SsGgggGsS...', 's.SsgggggggsS.s', '.sSsgggggggsSs.', '..SsgggggggsS..',
    '.sSsGgggggGsSs.', 's..SsgggggsS..s', '....SsGgGsS....', '...s.SsgsS.s...', '......SsS......', '.......S.......', '...............', '...............'],
  // an hourglass with wings
  tailwind: [
    '...............', '...............', '...GgggggggG...', '....nnnnnnn....', 'n...nyyyyyn...n', 'nn...nyyyn...nn', 'nnn...nyn...nnn',
    '.nn....y....nn.', '..n...n.n...n..', '.....n.y.n.....', '....n.yyy.n....', '....nyyyyyn....', '...GgggggggG...', '...............', '...............',
  ],
  // a dagger pointed down at a health bar near empty
  mercy: [
    '.......g.......', '......gGg......', '.....ggggG.....', '.......b.......', '.......B.......', '.......s.......', '.......s.......',
    '.......w.......', '...............', '...............', 'OOOOOOOOOOOOOOO', 'OproooooooooooO', 'OrroooooooooooO', 'OOOOOOOOOOOOOOO', '...............',
  ],
  // three wards, one over another
  layered: [
    '....aaaaaaa....', '..aa.......aa..', '.a...AAAAA...a.', 'a..AA.....AA..a', 'a.A...aaa...A.a', 'a.A..ayywa..A.a', 'a.A..aywya..A.a',
    'a.A..ayyya..A.a', '.a.A..aaa..A.a.', '..a.AA...AA.a..', '...a..AAA..a...', '....aa...aa....', '......aaa......', '...............', '...............'],
  // two dice, one landing
  loadedDice: [
    '...............', '.nnnnnn........', '.nRnnRnN.......', '.nnnnnnN.......', '.nRnnRnN.......', '.nnnnnnN.......', '.nRnnRnN.......',
    '.NNNNNNnnnnnnn.', '.......nnnnnnN.', '.......nnnRnnN.', '.......nnnnnnN.', '.......nRnnnRN.', '.......nnnnnnN.', '.......NNNNNNN.', '...............',
  ],
  // a blade waiting in its scabbard
  patience: [
    '.............g.', '...........cgG.', '..........cbB..', '.........cbB...', '........ygG....', '.......ygG.....', '...g..cbB......',
    '....gcbB.......', '.....gB........', '....bBg........', '...bB..G.......', '..bB...........', '.gg............', '.GG............', '...............',
  ],
  // gold, and an ember of the fire over it
  tithe: [
    '....F..........', '...FyF.........', '....e..........', '...............', '.yyggg.........', 'ygggggG........', '.GGGGG.........',
    'gggggGG..yyggg.', 'GGGGGGG.ygggggG', 'gggggGG..GGGGG.', 'GGGGGGG.gggggGG', 'gggggGG.GGGGGGG', 'GGGGGGG.gggggGG', '.GGGGG..GGGGGGG', '.........GGGGG.',
  ],
  // a price tag, a coin on its string
  purse: [
    '...............', '...............', '....cccccccccc.', '...ccccccccccc.', '..cccBccccccccc', '..ccBObbbbbbbbc', '..cccBccccccccc',
    '...ccccccccccc.', '....Nccccccccc.', '...N...........', '.ggg...........', 'gyggG..........', 'ggggG..........', '.GGG...........', '...............',
  ],
  // fire running wild, two flames leaping
  wildfire: [
    '..F.......F....', '..FF......FF...', '.FFe.....FFe...', '.Fee.F...Fee.F.', 'FFeyFF..FFeyFF.', 'FeyyeF..FeyyeF.', 'FeyweFFFFeyweF.',
    'FeyyeeFFeeyyeF.', '.FeeeFeyeFeeeF.', '..FFeFeweFeFF..', '...FFeyyeFF....', '....FFeeFF.....', '.....FFFF......', '...............', '...............'],
  // a spring welling up, a drop above it
  wellspring: [
    '.......i.......', '......iII......', '.....iIIIJ.....', '.....IIIIJ.....', '......JJJ......', '...............', '...............',
    '..i....i....i..', '...i...I...i...', '....iiIIIii....', '..iIIIIIIIIIi..', '.oIJJJJJJJJJIo.', '.ooooooooooooo.', '..OOOOOOOOOOO..', '...............',
  ],
  // a leaf drifting down
  calmBreath: [
    '...............', '..........mm...', '........mmmMm..', '.......mmmMmm..', '......mmmMmmm..', '.....mmmMmmm...', '....mmmMmmm....',
    '....mmMmmm.....', '...mmMmmm......', '...mMmm........', '..MMm..........', '.M.............', 'M..............', '...............', '...............'],
  // the duelist's half mask
  oldMask: [
    '...............', '...............', '...VVVVVVVVV...', '..VvvvvvvvvvV..', '.VvvvvvvvvvvvV.', '.VvXXvvvvXXvvV.', '.VvXkXvvXkXvvV.',
    '.VvvXvvvvXvvvV.', '.VvvvvvvvvvvvV.', '..Vvvvv.vvvvV..', '...VVV...VVV...', '...............', '...............', '...............', '...............'],
  // two notes joined, in tune
  harmony: [
    '...............', '....aaaaaaaaaa.', '....aaaaaaaaaa.', '....aAAAAAAAAa.', '....a........a.', '....a........a.', '....a........a.',
    '....a........a.', '....a.....aaaa.', '.aaaa....ayaaa.', 'ayaaa....aaaaa.', 'aaaaa....aaaaa.', 'aaaaa.....aaa..', '.aaa...........', '...............',
  ],
};

// A boon's picture as pixels: { w, h, px } with px[y][x] a colour or null. Pure (no canvas), so tools can use it.
const BOON_ICON_W = 19;
function boonIconPixels(id) {
  const rows = BOON_ICONS[id]; if (!rows) return null;
  const H0 = rows.length, W0 = rows[0].length, at = (x, y) => (y >= 0 && y < H0 && x >= 0 && x < W0 && rows[y][x] !== '.' ? rows[y][x] : null);
  // its bounds, to centre it
  let x0 = W0, x1 = -1, y0 = H0, y1 = -1;
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) if (at(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const N = BOON_ICON_W - 1, ox = Math.floor((N - (x1 - x0 + 1)) / 2) - x0, oy = Math.floor((N - (y1 - y0 + 1)) / 2) - y0;
  const px = [...Array(BOON_ICON_W)].map(() => Array(BOON_ICON_W).fill(null));
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < BOON_ICON_W && y < BOON_ICON_W) px[y][x] = c; };
  const matOf = ch => (ch === 'k' ? null : BOON_LETTER[ch][0]);
  // the drop shadow first, under everything
  for (let y = -1; y <= H0; y++) for (let x = -1; x <= W0; x++) {
    const near = at(x - 1, y - 1) || at(x - 2, y - 1) || at(x - 1, y - 2) || at(x - 2, y) || at(x, y - 2);
    if (!at(x, y) && near) put(x + ox, y + oy, 'rgba(4,2,6,0.55)');
  }
  // the outline: each empty pixel beside the shape takes the darkest tone of what it borders, lighter where it
  // lies above or to the left of the shape (the lit side)
  for (let y = -1; y <= H0; y++) for (let x = -1; x <= W0; x++) {
    if (at(x, y)) continue;
    const below = at(x, y + 1), right = at(x + 1, y), above = at(x, y - 1), left = at(x - 1, y), n = below || right || above || left;
    if (!n) continue;
    const m = matOf(n);
    if (!m) { put(x + ox, y + oy, '#120810'); continue; }
    const R = BOON_RAMPS[m], lit = (below || right) && !(above || left);
    put(x + ox, y + oy, lit && m !== 'fire' ? mixHex(R[0], R[1], 0.55) : R[0]);
  }
  // the body
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
    const ch = at(x, y); if (!ch) continue;
    if (ch === 'k') { put(x + ox, y + oy, '#120810'); continue; }
    const [m, t0] = BOON_LETTER[ch];
    let t = t0;
    if (m !== 'fire' && BOON_MID.includes(ch)) {
      const litEdge = !at(x, y - 1) || !at(x - 1, y), darkEdge = !at(x, y + 1) || !at(x + 1, y);
      t += (litEdge ? 1 : 0) - (darkEdge ? 1 : 0);
    }
    put(x + ox, y + oy, BOON_RAMPS[m][Math.max(0, Math.min(4, t))]);
  }
  return { w: BOON_ICON_W, h: BOON_ICON_W, px };
}
function mixHex(a, b, k) {
  const A = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
}

const boonIconCache = {};
// a boon's picture on a canvas (null for one without a picture)
function boonIcon(id) {
  if (boonIconCache[id]) return boonIconCache[id];
  const P = boonIconPixels(id); if (!P) return null;
  const c = document.createElement('canvas'); c.width = P.w; c.height = P.h;
  const g = c.getContext('2d');
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) if (P.px[y][x]) { g.fillStyle = P.px[y][x]; g.fillRect(x, y, 1, 1); }
  return (boonIconCache[id] = c);
}
// a boon's picture on its slab (23 x 23 at x, y): charcoal, lit along its top and left, its lower edge cut in
// gold (a boon) or ember (rare)
const BOON_SLAB = 23;
function boonIconDraw(id, x, y, o = {}) {
  const B = BOONS[id], ic = boonIcon(id), rare = B && B.tier === 2, S = BOON_SLAB, g = UI.g;
  uiBox(x, y, S, S, '#0a0605');
  uiBox(x + 1, y + 1, S - 2, S - 2, o.on ? '#2c1c14' : '#1c130f');
  uiBox(x + 1, y + 1, S - 3, 1, o.on ? '#4a3020' : '#2e2018');
  uiBox(x + 1, y + 2, 1, S - 4, o.on ? '#3e281a' : '#261a14');
  uiBox(x + 1, y + S - 3, S - 2, 2, rare ? '#ff7a22' : '#c8962c');
  uiBox(x + 1, y + S - 2, S - 2, 1, rare ? '#8a3410' : '#6a4a18');
  if (ic) g.drawImage(ic, x + 2, y + 1);
}
