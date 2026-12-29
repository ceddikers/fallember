'use strict';
// Three Pots V2. A separate ruleset and collection. The card identities, art and mana prices come from Classic.
function createTPFields({ DEFS, parts }, {
  MAX = 10, SIZE = 20, legacy = false, original = legacy,
  freeFirstMove = !original, redesign = !original, balanced = !original,
  offering = balanced ? 2 : 0, shatter = balanced ? 2 : 0, cover = balanced && 'rescue',
  offerTiming = balanced ? 'arrival' : 'active', tuned = balanced, suitEffects = offerTiming==='arrival',
  // Older numerical experiments specify bladeDamage or cupSelf. Keep those
  // runs reproducible without installing the former effects on the table.
  bladeDamage, cupSelf, previousSuits = bladeDamage!=null || cupSelf!=null,
  suitTrial, previousForecast = previousSuits, stakes = 3,
  archived = previousForecast || original, scoutDraw = archived, barrierOther = false,
  scoutValue = 1.35, discoverValue = 3.2, exactMana = true, rememberScout = !archived,
  bonusTurns = archived?2:1, freshBlade = !archived && !previousSuits
} = {}) {
  const CAP = 7, ROW = 3;
  const STAKES = legacy ? 0 : stakes;
  const effects = {
    guard: 'Guard.',
    rush: 'Rush.',
    shield: 'Shield.',
    shot: 'Arrival: Deal 1 to the strongest enemy.',
    snipe: 'Arrival: Deal 2 to the strongest enemy.',
    rain: 'Arrival: Deal 1 to all enemies.',
    hunt: 'Arrival: Deal 2 to a random damaged enemy.',
    volley: 'Arrival: Deal 1 to a random enemy.',
    ravage: 'Ravage',
    duel: 'Slay: Heal 2 HP.',
    drain: 'Slay: Heal this pot for 1.',
    revenge: 'Farewell: Deal 1 to all enemies.',
    gift: 'Farewell: Heal allies for 2.',
    mend: 'Arrival: Heal an ally for 2.',
    tend: 'Arrival: Heal other allies for 2.',
    fortify: 'Arrival: Give an ally Shield.',
    inspire: 'Arrival: Inspire +1 ATK.',
    repair: 'Arrival: Heal this pot for 2.',
    bridge: 'Arrival: Bridge 2 HP.',
    route: 'Crossing: Heal 2 HP.',
    strike: 'Crossing: Deal 1 to the strongest enemy.',
    breeze: 'Moves are free.',
    double: 'Can move twice a turn.',
    courier: 'Crossing: +1 pot HP.',
    veil: 'Gain Shield on first move.',
    discover: 'Arrival: Discover a tactic.',
    deal: 'Arrival: Choose 1 of your top 3 cards to draw.',
    lucky: 'Arrival: +1 ATK or HP.',
    draw: 'Farewell: Draw 1.',
    hatch: 'Crossing: Become Ember Drake (+2/+2).',
    ambush: 'Dodge the first counter.',
    chain: 'Chain 1 damage.',
    endure: 'The first time this survives damage, gain +1 ATK.',
    restore: 'Gain Shield on first heal.',
    escort: 'Arrival: +1 ATK with Guard.',
    welcome: 'The first ally to move here gains +1 ATK.',
    flank: 'Crossing: +1 ATK this turn if a foe is damaged.',
    chase: 'Arrival: Gain Rush if an enemy is damaged.',
    offer: (offerTiming==='active'?'':'Arrival: ')+'Sacrifice for +'+offering+'/+1.',
    breakShield: 'Shatter: Deal '+shatter+'.',
    cover: 'Shield the first '+(['wounded','rescue'].includes(cover)?'damaged ':'')+'ally you leave behind.',
    relay: 'Arrival: Gain Rush if you played elsewhere this turn.',
    wake: 'Arrival: Draw 1 if an ally died here.',
    ferry: 'On your first move to a damaged ally, heal it for 2.',
    kiln: 'The first time this loses Shield, gain +2 ATK.'
  };
  // The lab can still reproduce the earlier manual and optional Sacrifice trials.
  const perPot = offerTiming==='arrival';
  const arrivalTraits = new Set(['shot','snipe','rain','hunt','volley','mend','tend','fortify','inspire',
    'repair','bridge','discover','deal','lucky','escort','chase','relay','wake']);
  if (offerTiming!=='active') arrivalTraits.add('offer');
  const farewells = new Set(['draw','gift','revenge']);
  // Read suits from the same definitions as the marks on the nameplate.
  const cards = {};
  const originals = {
    fKnife:{name:'Relay Knife',suit:'blade',cost:2},
    fScribe:{name:'Wake Scribe',suit:'cup',cost:2},
    fFerry:{name:'Lantern Ferry',suit:'leaf',cost:3},
    fCrab:{name:'Kiln Crab',suit:'stone',cost:3}
  };
  function add(ids, attack, hp, ...traits) {
    for (const id of ids.split(' ')) {
      const d = originals[id] || DEFS[id];
      if (!d || cards[id] || traits.some(t => !effects[t])) throw Error('Field card definition: ' + id);
      const suits = originals[id] ? [d.suit] : parts.suitsOf(id);
      cards[id] = { id, name: d.name, suit: d.suit, suits, leaf:suits.includes('leaf'),
        cost: originals[id]?.cost ?? parts.priceOf(id), attack, hp, traits };
    }
  }
  // Blades
  add('b1', 2, 1, 'rush');
  add('b2', 3, 2, 'ravage');
  add('b3', 4, 3, 'duel');
  add('b4', 4, 3, 'ambush');
  add('bCold', 2, 2, 'shield');
  add('bPick', 4, 4, 'hunt');
  add('bCrawl', 3, 3, 'revenge');
  add('xGrinder', 2, 2, 'shot');
  add('xSun', 3, 2, 'rain');
  add('xInk', 2, 2, 'discover');
  add('xSable', 5, 4, 'rush', 'ravage');
  add('xSix', 6, 5, 'rain', 'chain');
  add('xShroud', 4, 3, 'rush', 'draw');
  add('xAsOne', 5, 6, 'shield', 'tend');
  add('xPainter', 3, 2, 'volley');
  add('xLancer', 5, 4, 'rush', 'duel');
  add('xDrake', 4, 3, 'strike');
  add('xKnight', 6, 6, 'guard', 'rush');
  add('xReaper', 5, 4, 'drain', 'ravage');
  add('xCaptain', 4, 3, 'rain');
  add('xHeron', 3, 2, 'ambush');
  add('xBath', 2, 3, 'hunt');
  add('xTailor', 4, 4, 'snipe', 'ravage');
  add('xRocket', 1, 1, 'revenge');
  add('xChief', 4, 4, 'chain');
  add('xWhaler', 3, 3, 'ravage', 'volley');
  add('xSack', 3, 1, 'draw');
  add('xPlanter', 2, 2, 'inspire');
  add('xRing', 2, 2, 'rush');
  add('xBarber', 1, 2, 'volley');
  add('xTicket', 4, 4, 'discover', 'rush');
  add('xHaru', 5, 5, 'ambush', 'drain');
  add('xRival', 3, 4, 'snipe');
  // Cups
  add('c1', 1, 2, 'mend');
  add('c2', 2, 3, 'bridge');
  add('c3', 2, 4, 'tend');
  add('c4', 3, 6, 'guard', 'gift');
  add('cLamp', 1, 2, 'lucky');
  add('cFire', 2, 4, 'inspire');
  add('cOwl', 2, 3, 'deal');
  add('xDealer', 2, 3, 'discover');
  add('xSaint', 3, 6, 'shield', 'tend');
  add('xAshMother', 3, 5, 'gift');
  add('xGlutton', 5, 7, 'duel', 'lucky');
  add('xPilgrim', 3, 4, 'bridge', 'mend');
  add('xSkiff', 2, 3, 'bridge');
  add('xTamer', 2, 2, 'fortify');
  add('xTwo', 3, 7, 'guard', 'fortify');
  add('xJuggler', 5, 6, 'discover', 'chain');
  add('xClimber', 2, 3, 'lucky');
  add('xBand', 3, 4, 'tend', 'inspire');
  add('xSignal', 1, 3, 'deal');
  add('xHost', 4, 6, 'repair', 'gift');
  add('xEight', 4, 7, 'shield', 'bridge');
  add('xGlass', 3, 5, 'shield', 'fortify');
  add('xKeeper', 2, 4, 'repair');
  add('xLamp', 2, 5, 'discover');
  add('xRod', 4, 6, 'fortify', 'inspire');
  add('xCook', 1, 3, 'discover');
  add('xBell', 2, 3, 'mend');
  add('xPorter', 3, 3, 'bridge');
  add('xWash', 4, 5, 'tend', 'deal');
  add('xSweeper', 3, 3, 'rush');
  // Leaves
  add('l2', 1, 2, 'double');
  add('l3', 2, 1);
  add('l4', 3, 3, 'ravage');
  add('l5', 2, 3, 'hatch');
  add('l5x', 4, 5);
  add('lToad', 1, 2, 'breeze');
  add('lRam', 3, 3, 'strike');
  add('lSwarm', 1, 1, 'draw');
  add('xHunter', 2, 2, 'strike');
  add('xNobody', 3, 5, 'guard', 'route');
  add('xDancer', 2, 2, 'double', 'breeze');
  add('xEel', 3, 4, 'veil');
  add('xFell', 3, 3, 'lucky');
  add('xSurveyor', 2, 3, 'deal');
  add('xDrummer', 2, 2, 'courier');
  add('xOutrider', 2, 2, 'rush');
  add('xFigure', 1, 2, 'guard');
  add('xSwim', 2, 4, 'route');
  add('xPilot', 1, 2, 'courier');
  add('xKite', 3, 3, 'double', 'strike');
  add('xPost', 1, 2, 'strike');
  add('xShadow', 2, 2, 'veil');
  add('xWeather', 3, 2, 'discover');
  add('xLodger', 1, 1, 'lucky');
  add('xSawyers', 1, 2, 'ravage');
  add('xKeg', 2, 2, 'revenge');
  add('xNetter', 2, 1, 'route');
  add('xStilt', 3, 3, 'breeze');
  add('xQuick', 2, 2, 'breeze');
  add('xGull', 2, 3, 'draw');
  add('xAllIn', 2, 1, 'discover');
  // Stones
  add('s3', 1, 4, 'guard');
  add('s4', 2, 6, 'guard');
  add('s5', 4, 6, 'guard', 'duel');
  add('s6', 5, 8, 'guard');
  add('sCairn', 1, 3, 'guard');
  add('sMail', 2, 4, 'shield', 'guard');
  add('sShell', 2, 4, 'shield');
  add('xMason', 3, 5, 'guard', 'bridge');
  add('xBearer', 3, 6, 'guard', 'shield');
  add('xHands', 2, 5, 'guard');
  add('xStranger', 4, 6, 'guard', 'discover');
  add('xCollector', 2, 4, 'draw');
  add('xDiver', 3, 5, 'guard', 'drain');
  add('xHoard', 5, 7, 'guard', 'repair');
  add('xRoped', 2, 3, 'guard');
  add('xSleeper', 3, 5, 'lucky');
  add('xMagistrate', 3, 4, 'guard', 'shot');
  add('xClerk', 4, 6, 'guard', 'deal');
  add('xSteve', 2, 4, 'guard', 'inspire');
  add('xHarbour', 1, 4, 'bridge');
  add('xOcto', 2, 3, 'chain');
  add('xWright', 2, 4, 'repair', 'bridge');
  add('xAdmirals', 4, 7, 'guard', 'rain');
  add('xModel', 1, 3, 'shield');
  add('xOx', 2, 4);
  add('xRoof', 3, 5, 'revenge');
  add('xAnchor', 4, 8, 'guard', 'gift');
  add('xQuiet', 2, 3, 'gift');
  add('xBead', 3, 4, 'guard', 'draw');
  add('xChain', 3, 4, 'guard', 'chain');
  add('fKnife', 3, 2, 'relay');
  add('fScribe', 2, 2, 'wake');
  add('fFerry', 2, 3, 'ferry');
  add('fCrab', 2, 4, 'guard', 'kiln');

  // Fields-only balance. Keep the historical lab and Classic definitions independent.
  if (balanced) {
    for (const id of ['xInk','xCook','xDealer','xLamp','xRival','xSun']) cards[id].hp--;
    for (const id of ['b1','xSweeper','xLancer','xSable']) cards[id].attack--;
    for (const id of ['sShell','xBell','xKeeper','xPorter','xPilot']) cards[id].hp++;
  }
  // The cheap Shield + Leaf shell outperformed even without activated effects.
  if (tuned) {
    for (const id of ['xStilt','xTamer']) cards[id].hp--;
    for (const id of ['xKeg','xOx']) cards[id].cost++;
  }
  // Leave mana costs and keywords intact. Immediate value on a cheap
  // unit leaves less power on the board. Give defenders room to trade.
  if (tuned && !archived) {
    for (const id of ['xRing','xBarber','bCold','xPost','xPainter','xGrinder','xBath',
      'fScribe','cOwl','xSkiff','cLamp','xClimber']) cards[id].hp--;
    for (const id of ['xQuick','xClimber','xAllIn','xTamer','xNetter','xPainter',
      'cOwl','xBath','xSable']) cards[id].attack--;
    cards.xSack.attack=1;
    cards.xSignal.hp=1;
    for (const id of ['s3','xShadow','xKeeper','xGull','fFerry','xHarbour','xPilgrim','xDrummer',
      'xCook','xOx','sMail','xAshMother','xRoped','xSteve','xStilt','xSurveyor','xPorter',
      'xBand','xMagistrate','cFire','xTwo','c1','xWash','xHost','xLamp','c3']) cards[id].attack++;
    for (const id of ['fKnife','xOcto','fFerry','xSwim','xBead','xDiver','fCrab','xDancer',
      'xInk','xBell','xSaint','xPilot','c2','lToad']) cards[id].hp++;
  }
  // These effects work with cards from any suit or deck.
  if (redesign) {
    const groups = {
      endure:'xOx xSleeper xChain s4',
      restore:'xKeeper xPilgrim s5 xSwim',
      escort:'xHands xModel xSteve xCollector',
      welcome:'xDrummer xStilt xPorter cFire',
      flank:'xNetter l4 xQuick xSawyers',
      chase:'xHeron xChief xPlanter xPainter'
    };
    if (offering) groups.offer='xReaper xGlutton xAshMother xDiver xOcto'+(offerTiming==='entry'?'':' b3');
    if (shatter) groups.breakShield='sShell xGlass xModel xOx xRod'+(tuned?'':' bCold');
    if (cover) groups.cover=tuned?'xGull l2':cover==='limited'?'xGull xStilt xKeg l2':
      ['relay','rescue'].includes(cover)?'xGull xStilt xKeg l2 xLodger':'xGull xPilot xSkiff xStilt xKeg l2';
    for (const [trait,ids] of Object.entries(groups)) for (const id of ids.split(' ')) {
      cards[id].traits.push(trait);
    }
  }

  // Arrival opens the card. Ravage always gets its own line at the bottom.
  const order = k => arrivalTraits.has(k) ? -1 : k==='ravage' ? 1 : 0;
  for (const d of Object.values(cards)) {
    d.ruleKeys = d.traits.slice();
    d.ruleKeys.sort((a,b)=>order(a)-order(b));
    d.arrival = d.traits.some(k=>arrivalTraits.has(k)) ||
      suitEffects && (d.suits.includes('blade') || d.suits.includes('cup'));
    d.rules = d.ruleKeys.map(k=>effects[k]);
  }

  const rosters = {
    'Crossroads': 'b1 l2 sCairn xHunter xBell c2 xGrinder b3 lRam xMason xGlass xReaper lToad s3 xRival c3 xFigure xRing xKite xCaptain',
    'Wild leaves': 'lToad xPost xPilot xOutrider xDancer xDrummer xNetter xSkiff xKite l5 xDrake xNobody l3 xHunter xShadow xEel lSwarm xQuick lRam xWeather',
    'Steel rush': 'b1 xRocket xBarber b2 xRing xGrinder xTamer xSweeper b3 xCaptain xRival xSable l3 bCold xSun xWhaler xSack xOutrider b4 xLancer',
    'Stone circle': 'sCairn c1 s3 xRoped xHarbour xTamer sShell c3 xMason xDiver xBearer s6 xFigure xModel xHands s4 xRocket sMail xBead s5',
    'Second wind': 'cLamp xFigure xBell xCook c2 bCold xKeeper xSkiff xDrake xPilgrim xGlass xSaint c1 xTamer c3 xPorter lToad xClimber xBand xHost',
    'Lucky draw': 'xLodger xBarber xFigure xAllIn xInk xCook xOcto xDealer xWeather xWright xTicket xJuggler cLamp xClimber cOwl xLamp lSwarm xSignal xSurveyor xStranger'
  };
  if (!original) rosters['Wild leaves']='xGull xPost xPilot xOutrider xDancer xDrummer xSurveyor xSkiff xKite l5 xDrake xNobody xAllIn xHunter xShadow xEel lSwarm xFell lRam xWeather';
  for (const k of Object.keys(rosters)) rosters[k] = rosters[k].split(' ').slice(0,SIZE);
  // Keep the original six in the benchmark pool. This deck can be chosen in either seat.
  const featured = {'Last Call':'l2 xRocket lSwarm c1 xModel xOx xOcto fScribe b3 xGull fFerry fCrab fKnife xAshMother xGlass xReaper xGlutton xSack s6 xTamer'.split(' ')};
  const tactics = {
    rally: 'Give all allies here +1 Attack this turn.',
    bandage: 'Restore 2 HP to all allies here.',
    barrier: barrierOther?'Shield the lowest-HP other ally here without Shield.':'Give Shield to the lowest-HP ally here without it.',
    scout: scoutDraw?'Draw a card.':'Keep one of the top two on top. Put the other on the bottom.',
    spark: 'Deal 1 to the strongest enemy here.',
    training: 'Give your lowest-HP ally here +1 Attack.',
    stamina: 'Give your lowest-HP ally here +1 HP and +1 max HP.',
    mortar: 'Repair this pot by 1 HP.'
  };
  const has = (c, t) => cards[c.id].traits.includes(t);
  const arrives = (c,p) => cards[c.id].arrival && (perPot ? !(c.visited & (1<<p.i)) : !c.played);
  const canRush = c => c.chasing || has(c,'rush');
  const moveCost = (pl,c) => pl.freeMove || has(c,'breeze') ? 0 : 1;
  const power = c => c.atk + c.boost;
  const shuffle = (list, rng) => {
    const a = list.slice();
    for (let i = a.length - 1; i; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const valid = ids => Array.isArray(ids) && ids.length === SIZE && new Set(ids).size === SIZE &&
    ids.every(id => Object.hasOwn(cards, id) && !DEFS[id]?.from);
  function unit(id, key) {
    const d = cards[id];
    return { id, key, atk: d.attack, boost: 0, hp: d.hp, max: d.hp, shield: d.traits.includes('shield'),
      moved: 0, fresh: true, used: false, played: false, visited: 0, evaded: false };
  }
  const wins = (s, w) => s.pots.filter(p => p.owner === w).length;
  const note = (s, text) => { if (!s.quiet) s.log.unshift(text); };
  const who = w => w ? 'Opponent' : 'You';
  const title = c => cards[c.id].name;
  const total = row => row.reduce((v, c) => v + c.hp, 0);
  const highest = (row, stat) => row.reduce((a,b) => !a || stat(b) > stat(a) ? b : a, null);
  function heal(c,n) {
    if (!c || !c.hp || c.hp>=c.max || n<=0) return;
    c.hp = Math.min(c.max,c.hp+n);
    if (!c.restored && has(c,'restore')) c.shield=c.restored=true;
  }
  const repair = (p, w, n) => { p.hp[w] = Math.min(MAX, p.hp[w] + n); };
  const pick = (a, rng) => a[Math.floor(rng() * a.length)];
  const name = p => ['Left', 'Middle', 'Right'][p];
  function newGame(a, b, first = 0, rng = Math.random) {
    if (!valid(a) || !valid(b)) throw Error('Pick '+SIZE+' different field cards.');
    const players = [a,b].map((ids,w) => {
      const deck = shuffle(ids, rng).map((id,i) => unit(id, w * SIZE + i));
      return { hand: deck.splice(0,5), deck, mana: 0, turn: 0, coin: w !== first };
    });
    return { players, first, turn: first, opening: true, over: false, winner: null, choice: null, passed: false, acted: false,
      log: [], pots: [0,1,2].map(i => ({ i, owner: null, hp: [MAX,MAX], rows: [[],[]] })) };
  }
  function draw(pl) {
    if (!pl.deck.length) return;
    pl.hand.push(pl.deck.pop());
    if (pl.scouted) pl.scouted=null;
  }
  function startMana(s,w,turn) {
    return Math.min(CAP,turn + (!legacy && w!==s.first && turn>=1 && turn<=bonusTurns ? 1 : 0));
  }
  function dawn(s) {
    const w = s.turn, pl = s.players[w];
    pl.mana = startMana(s,w,++pl.turn);
    if (legacy || pl.turn>1 || w!==s.first) draw(pl);
    // Snapshot at dawn. Moving keeps this bonus, folding or ending the turn clears it.
    if (STAKES && pl.turn===CAP) note(s,'High Stakes · Cards already in play gain +'+STAKES+' ATK on their owner’s turn.');
    pl.freeMove=freeFirstMove;
    pl.playedPots=0;
    if (suitTrial?.reset) for (const p of s.pots) suitTrial.reset(p);
    for (const c of pl.hand) {
      c.used=c.flanked=false;
      c.moved=0;
    }
    for (const p of s.pots) for (const c of p.rows[w]) {
      c.fresh = c.used = c.flanked = false;
      c.moved = 0;
      if (pl.turn>=CAP) c.boost+=STAKES;
    }
    s.acted = false;
  }
  const redraw = pl => pl.hand.map((c,i) => i).filter(i => cards[pl.hand[i].id].cost > 3)
    .sort((i,j) => cards[pl.hand[j].id].cost - cards[pl.hand[i].id].cost).slice(0,2);
  function open(s, indices, rng = Math.random) {
    if (!s.opening || indices.length > 2 || indices.length !== new Set(indices).size ||
        indices.some(i => !Number.isInteger(i) || i < 0 || i >= 5)) return false;
    for (let w = 0; w < 2; w++) {
      const pl = s.players[w], list = w ? redraw(pl) : indices;
      const back = list.map(i => pl.hand[i]);
      for (const i of list) pl.hand[i] = pl.deck.pop();
      if (list.length) pl.deck = shuffle(pl.deck.concat(back),rng);
    }
    s.opening = false;
    dawn(s);
    return true;
  }
  function options(s) {
    if (s.over || s.opening) return [];
    if (s.choice) return s.choice.items.map((value,i) => ({ t: 'choose', i }));
    const w = s.turn, pl = s.players[w], actions = [];
    if (pl.coin && pl.mana < CAP) actions.push({t:'coin'});
    for (const p of s.pots) {
      const row = p.rows[w], foe = p.rows[1-w], free = p.owner === null;
      if (free) {
        actions.push({ t:'fold', p:p.i });
        if (row.length < ROW) pl.hand.forEach((c,i) => {
          if (c.id && cards[c.id].cost <= pl.mana) actions.push({t:'play', i, p:p.i});
        });
      }
      row.forEach((c,i) => {
        if (offerTiming==='active' && free && !c.used && !c.offered && has(c,'offer')) {
          row.forEach((ally,j)=>{if(i!==j) actions.push({t:'sacrifice',p:p.i,i,j});});
        }
        if (free && !c.used && (!c.fresh || canRush(c))) {
          const guarded = foe.some(e => has(e,'guard'));
          foe.forEach((e,j) => {
            if (guarded && !has(e,'guard')) return;
            actions.push({t:'attack', p:p.i, i, j});
            if (!c.fresh && c.shield && !c.shattered && has(c,'breakShield'))
              actions.push({t:'shatter',p:p.i,i,j});
          });
          if (!foe.length && !c.fresh) actions.push({t:'hit', p:p.i, i});
        }
        if (cards[c.id].leaf && c.moved < (has(c,'double') ? 2 : 1) && pl.mana>=moveCost(pl,c)) {
          for (const q of s.pots) if (q !== p && q.owner === null && q.rows[w].length < ROW)
            actions.push({t:'move',p:p.i,i,to:q.i});
        }
      });
    }
    actions.push({t:'end'});
    return actions;
  }
  function damage(s, c, n) {
    if (!c || n <= 0) return;
    if (c.shield) {
      c.shield = false;
      if (!c.fired && has(c,'kiln')) { c.fired=true; c.atk+=2; }
    }
    else {
      // Keep the excess of the lethal hit before HP is clamped. Damage to
      // an already fallen card and breaking Shield do not count.
      if (c.hp>0 && n>c.hp) {
        const observer=observers.get(s);
        if (observer) (observer.overkill??={})[c.key]=n-c.hp;
      }
      c.hp = Math.max(0,c.hp - n);
      if (c.hp && !c.endured && has(c,'endure')) { c.endured=true; c.atk++; }
    }
  }
  // Only the live table subscribes. Record the results of the actual rolls,
  // without attaching presentation state to saved positions or the AI's copies.
  const observers=new WeakMap();
  function observe(s,listener,action) {
    observers.set(s,{listener});
    try { return action(); }
    finally { observers.delete(s); }
  }
  function checkpoint(s,event,source,target) {
    const observer=observers.get(s);
    if (!observer) return;
    const excess=observer.overkill;
    observer.overkill=undefined;
    observer.listener(event,source,target,excess);
  }

  function casualties(s,p) {
    // Remove both sides' dead before resolving any Farewells.
    for (;;) {
      const fallen = p.rows.map(row => row.filter(c => !c.hp));
      if (!fallen[0].length && !fallen[1].length) return;
      p.rows = p.rows.map(row => row.filter(c => c.hp));
      checkpoint(s,'fall');
      // Simultaneous Farewells resolve on the active side first, then the
      // other side, left to right. A new wave starts only after both sides.
      [s.turn,1-s.turn].forEach(w => fallen[w].forEach(c => {
        p.losses=(p.losses || 0) | (1<<w);
        if (has(c,'revenge')) p.rows[1-w].forEach(x => damage(s,x,1));
        if (has(c,'gift')) p.rows[w].forEach(x => heal(x,2));
        if (has(c,'draw')) draw(s.players[w]);
        checkpoint(s,'farewell',c);
      }));
    }
  }
  const unshielded = allies => highest(allies.filter(c => !c.shield && c.hp>0), c => -c.hp);
  function protect(allies) { const c = unshielded(allies); if (c) c.shield = true; }
  function leftBehind(p,w,c) {
    if (p.owner!==null || !has(c,'cover') || c.covered) return null;
    return unshielded(p.rows[w].filter(x=>x!==c && (!['wounded','rescue'].includes(cover) || x.hp<x.max)));
  }
  const relayReady=(pl,p)=>!!(pl.playedPots & ~(1<<p.i));
  const wakeReady=(p,w)=>!!(p.losses & (1<<w));
  const ferryTarget=(row,c)=>highest(row.filter(x=>x!==c && x.hp<x.max),x=>x.max-x.hp);
  // Check health separately so a Stone only parries an otherwise valid cut.
  const bladeHealth=x=>x.hp>0 && (freshBlade ? x.hp===x.max : previousSuits || x.hp>=2);
  // Preview runs before insertion, enter runs after. Never let an incoming
  // wounded traveler (or a replay after a fold) select itself. highest keeps
  // the leftmost card on ties. Stone stops the suit hit only.
  function suitTargets(c,p,w) {
    if (!suitEffects || !arrives(c,p)) return null;
    const suits=cards[c.id].suits;
    const target=suits.includes('blade') && highest(p.rows[1-w].filter(x=>
      bladeHealth(x) && !cards[x.id].suits.includes('stone')),x=>x.hp);
    if (previousSuits) {
      const allies=suits.includes('cup') ? (cupSelf===false?p.rows[w].filter(x=>x!==c):p.rows[w]) : [];
      const base={target,allies,damage:bladeDamage??2};
      return suitTrial ? suitTrial.targets(cards,c,p,w,base) : base;
    }
    const ally=suits.includes('cup') && highest(p.rows[w].filter(x=>
      x!==c && x.hp>0 && x.hp<x.max),x=>-x.hp);
    return {target,allies:ally?[ally]:[],damage:1};
  }
  function applySuits(s,p,suit) {
    if (suit) suitTrial?.applied?.(p,suit);
    // The arriving card is already in its row. Raising both HP values preserves
    // missing health and does not count as a heal.
    if (suit?.allies.length) {
      for (const ally of suit.allies) { ally.atk++; ally.max++; ally.hp++; }
      note(s,'Cup gave '+suit.allies.map(title).join(' and ')+' +1/+1.');
      checkpoint(s,'cup');
    }
    if (suit?.target) {
      const target=suit.target;
      note(s,target.shield ? title(target)+' blocked Blade.' : 'Blade dealt '+suit.damage+' to '+title(target)+'.');
      damage(s,target,suit.damage);
      checkpoint(s,'blade',null,target);
      // A Farewell can change both rows. Settle it before selecting any allies.
      if (!target.hp) casualties(s,p);
    }
  }
  // Blade can enable a damaged-enemy bonus or leave fewer allies to sacrifice.
  // Only resolve that interaction on copies, with no draws or random rolls.
  function entryPreview(c,p,w) {
    const suit=suitTargets(c,p,w);
    if (!suit) return null;
    let row=p.rows[w], foe=p.rows[1-w];
    if (suit.target && (has(c,'offer') || has(c,'chase') || has(c,'hunt') || has(c,'volley'))) {
      const q={...p,rows:p.rows.map(r=>r.map(x=>({...x})))}, copy={...c};
      q.rows[w].push(copy);
      applySuits({quiet:true,turn:w,players:[{deck:[]},{deck:[]}]},q,suitTargets(copy,q,w));
      row=copy.hp ? q.rows[w].filter(x=>x!==copy) : [];
      foe=q.rows[1-w];
    }
    return {...suit, sacrifices:has(c,'offer') ? row : [], damaged:foe.some(x=>x.hp<x.max),
      randomTargets:has(c,'hunt') ? foe.filter(x=>x.hp<x.max).length : foe.length};
  }
  function enter(s,p,c,rng) {
    // A fold returns this same unit, including its visited pots and spent abilities.
    const trigger = arrives(c,p);
    const suit = trigger && suitTargets(c,p,s.turn);
    c.visited |= 1<<p.i;
    c.played = true;
    if (!trigger) return;
    const w = s.turn, me = s.players[w];
    applySuits(s,p,suit);
    if (!c.hp) return;
    const allies = p.rows[w].filter(x => x !== c), foe = p.rows[1-w];
    if (has(c,'relay') && relayReady(me,p)) {
      c.chasing=true;
      note(s,title(c)+' gained Rush from a play in another pot.');
    }
    if (has(c,'wake') && wakeReady(p,w) && me.deck.length) {
      draw(me);
      c.drew=true;
      note(s,title(c)+' drew a card in '+name(p.i)+'.');
    }
    if (has(c,'escort') && allies.some(x=>has(x,'guard'))) {
      c.atk++;
      note(s,title(c)+' gained 1 attack beside a Guard.');
    }
    if (has(c,'chase') && foe.some(x=>x.hp<x.max)) {
      c.chasing=true;
      note(s,title(c)+' gained Rush against a damaged enemy.');
    }
    if (has(c,'shot') || has(c,'snipe')) damage(s,highest(foe,power),has(c,'snipe') ? 2 : 1);
    if (has(c,'rain')) foe.forEach(x => damage(s,x,1));
    if (has(c,'volley') || has(c,'hunt')) {
      const target = pick(has(c,'hunt') ? foe.filter(e => e.hp < e.max) : foe,rng);
      if (target) { damage(s,target,has(c,'hunt') ? 2 : 1); note(s,title(c)+' hit '+title(target)+'.'); }
    }
    if (has(c,'lucky')) {
      if (rng() < .5) { c.max++; c.hp++; note(s,title(c)+' gained 1 HP.'); }
      else { c.atk++; note(s,title(c)+' gained 1 attack.'); }
    }
    if (has(c,'mend')) heal(highest(allies,x => x.max-x.hp),2);
    if (has(c,'tend')) allies.forEach(x => heal(x,2));
    if (has(c,'inspire')) allies.forEach(x => x.boost++);
    if (has(c,'fortify')) protect(allies);
    if (has(c,'repair')) repair(p,w,2);
    if (has(c,'offer') && allies.length) {
      checkpoint(s,'arrival',c);
      if (perPot && allies.length===1) sacrifice(s,p,c,allies[0]);
      else {
        const items=allies.map(x=>p.rows[w].indexOf(x));
        if (offerTiming==='entry') items.push(null);
        s.choice={type:'offer',p:p.i,source:p.rows[w].indexOf(c),items};
      }
    }
    if (has(c,'bridge')) {
      const items = [];
      for (const q of s.pots) if (q !== p && q.owner === null) {
        const max = Math.min(2,p.hp[w]-1,MAX-q.hp[w]);
        for (let n = max; n > 0; n--) items.push({to:q.i,n});
      }
      if (items.length) s.choice = { type:'bridge', p:p.i, items:items.concat(null) };
    }
    if (has(c,'deal') && me.deck.length) s.choice = { type:'deal', p:p.i, items:me.deck.slice(-3).map(x => x.id) };
    if (has(c,'discover')) {
      const pool = Object.keys(tactics).filter(t => {
        if (t === 'rally') return p.rows[w].some(x => !x.fresh && !x.used);
        if (t === 'scout') return me.deck.length;
        if (t === 'spark') return foe.length;
        if (t === 'mortar') return p.hp[w] < MAX;
        if (t === 'bandage') return allies.some(x => x.hp < x.max);
        return true;
      });

      // Skip ineligible tactics before taking three. Keep the same permutation
      // as the matched study, even when only one card remains in the deck.
      const items=shuffle(pool,rng).filter(t=>
        (t!=='scout'||scoutDraw||me.deck.length>=2) &&
        (t!=='barrier'||!barrierOther||unshielded(allies))).slice(0,3);
      s.choice = { type:'discover', p:p.i, items };
      if (barrierOther) s.choice.source=p.rows[w].indexOf(c);
    }
  }
  function sacrifice(s,p,c,ally) {
    s.sacrificed=ally.key;
    c.offered=true;
    ally.hp=0;
    checkpoint(s,'sacrifice',c,ally);
    c.atk+=offering; c.max++; c.hp++;
    note(s,title(ally)+' sacrificed in '+name(p.i)+'. '+title(c)+' gained +'+offering+'/+1.');
    checkpoint(s,'reward',c);
  }
  function choose(s,i) {
    const {type,p:idx,items,source} = s.choice, p = s.pots[idx], v = items[i], w = s.turn, pl = s.players[w];
    s.choice = null;
    if (type === 'offer') {
      if (v!==null) {
        sacrifice(s,p,p.rows[w][source],p.rows[w][v]);
      }
    } else if (type === 'bridge') {
      if (v) {
        p.hp[w] -= v.n; s.pots[v.to].hp[w] += v.n;
        note(s,who(w)+' sent '+v.n+' HP from '+name(idx)+' to '+name(v.to)+'.');
      }
    } else if (type === 'scout') {
      // Deck top is the last element. Preserve both physical cards, their keys
      // and all intervening order. Neither the hand nor the draw count changes.
      const pair=[pl.deck.pop(),pl.deck.pop()];
      pl.deck.unshift(pair[1-i]);
      pl.deck.push(pair[i]);
      if (rememberScout) pl.scouted=v;
      note(s,who(w)+' reordered the top two cards.');
    } else if (type === 'deal') {
      pl.hand.push(pl.deck.splice(pl.deck.findIndex(c => c.id === v),1)[0]);
      if (v===pl.scouted) pl.scouted=null;
      note(s,who(w)+' drew a chosen card.');
    } else {
      note(s,who(w)+' chose '+v+'.');
      const weak = highest(p.rows[w],x => -x.hp);
      if (v === 'training') weak.atk++;
      if (v === 'stamina') { weak.max++; weak.hp++; }
      if (v === 'rally') p.rows[w].forEach(c => c.boost++);
      if (v === 'barrier') protect(barrierOther?p.rows[w].filter((x,j)=>j!==source):p.rows[w]);
      if (v === 'scout') {
        if (scoutDraw) draw(pl);
        else s.choice={type:'scout',p:idx,items:pl.deck.slice(-2).reverse().map(x=>x.id)};
      }
      if (v === 'spark') damage(s,highest(p.rows[1-w],power),1);
      if (v === 'mortar') repair(p,w,1);
      if (v === 'bandage') p.rows[w].forEach(c => heal(c,2));
    }
    casualties(s,p);
  }

  function settle(s) {
    for (const p of s.pots) if (p.owner === null && p.hp[0] !== p.hp[1]) p.owner = p.hp[0] > p.hp[1] ? 0 : 1;
    s.over = true;
    s.winner = wins(s,0) === wins(s,1) ? null : +(wins(s,1) > wins(s,0));
    note(s,'Both sides passed with empty decks. Higher HP wins each remaining pot.');
  }
  function clash(c,e) {
    return {
      strike: power(c) + (has(c,'ravage') && e.hp < e.max ? 2 : 0),
      counter: !c.evaded && has(c,'ambush') ? 0 : power(e)
    };
  }
  function step(s,a,rng) {
    s.sacrificed=null;
    s.combat=null;
    const w = s.turn, pl = s.players[w], p = s.pots[a.p], row = p?.rows[w], foe = p?.rows[1-w];
    const c = row?.[a.i], label = who(w);
    if (a.t === 'end') {
      for (const pot of s.pots) for (const x of pot.rows[w]) x.boost = 0;
      const pass = !s.acted && s.players.every(x => !x.deck.length && x.turn >= CAP);
      if (pass && s.passed) return settle(s);
      s.passed = pass;
      s.turn = 1-w;
      dawn(s);
      return;
    }
    s.acted = true;
    switch (a.t) {
      case 'choose': choose(s,a.i); break;
      case 'coin':
        pl.mana++; pl.coin = false;
        note(s,label+' used the extra mana.');
        break;
      case 'play': {
        const x = pl.hand.splice(a.i,1)[0];
        pl.mana -= cards[x.id].cost;
        row.push(x);
        note(s,label+' played '+title(x)+' in '+name(a.p)+'.');
        pl.playedPots |= 1<<p.i;
        enter(s,p,x,rng);
        break;
      }
      case 'fold':
        p.owner = 1-w;
        for (const x of row.splice(0)) {
          x.fresh = true;
          x.boost = 0;
          pl.hand.push(x);
        }
        note(s,label+' folded '+name(a.p)+'.');
        break;
      case 'move': {
        const q = s.pots[a.to];
        const ally=leftBehind(p,w,c);
        if (ally) {
          c.covered=true;
          ally.shield=true;
          note(s,title(c)+' left a Shield on '+title(ally)+'.');
        }
        row.splice(a.i,1);
        q.rows[w].push(c);
        if (!has(c,'breeze')) {
          if (pl.freeMove) pl.freeMove=false;
          else pl.mana--;
        }
        c.moved++;
        note(s,title(c)+' moved from '+name(a.p)+' to '+name(a.to)+'.');
        checkpoint(s,'departure',c);
        enter(s,q,c,rng);
        if (!c.hp) break;
        checkpoint(s,'arrival',c);
        for (const host of q.rows[w]) if (host!==c && has(host,'welcome') && !host.welcomed) {
          host.welcomed=true; c.atk++;
          checkpoint(s,'welcome',host);
          note(s,title(host)+' gave '+title(c)+' 1 attack.');
        }
        if (has(c,'flank') && !c.flanked && q.rows[1-w].some(x=>x.hp<x.max)) {
          c.boost++; c.flanked=true;
          note(s,title(c)+' gained 1 attack this turn.');
        }
        if (has(c,'route')) heal(c,2);
        if (!c.ferried && has(c,'ferry')) {
          const passenger=ferryTarget(q.rows[w],c);
          if (passenger) {
            heal(passenger,2);
            c.ferried=true;
            note(s,title(c)+' healed '+title(passenger)+'.');
          }
        }
        if (has(c,'strike')) damage(s,highest(q.rows[1-w],power),1);
        if (has(c,'courier')) repair(q,w,1);
        if (has(c,'veil') && !c.veiled) c.shield = c.veiled = true;
        if (has(c,'hatch')) { c.id = 'l5x'; c.atk += 2; c.max += 2; c.hp += 2; }
        casualties(s,q);
        break;
      }
      case 'sacrifice':
        sacrifice(s,p,c,row[a.j]);
        break;
      case 'shatter': {
        const e=foe[a.j];
        c.shield=false;
        c.shattered=true;
        const blocked=e.shield;
        s.combat={strike:shatter,counter:0,blocked};
        damage(s,e,shatter);
        note(s,title(c)+' spent its Shield '+(blocked?'to break the Shield on ':'to deal '+shatter+' to ')+title(e)+'.');
        break;
      }
      case 'attack': {
        const e = foe[a.j], {strike,counter} = clash(c,e);
        const hit=s.combat={strike,counter,blocked:e.shield,ravage:strike-power(c)};
        c.used = true;
        damage(s,e,strike);
        if (!counter) c.evaded = true;
        damage(s,c,counter);
        if (has(c,'chain')) {
          const extra=pick(foe.filter(x => x !== e),rng);
          if (extra) {
            hit.chain=foe.indexOf(extra);
            damage(s,extra,1);
          }
        }
        if (c.hp && !e.hp) {
          if (has(c,'duel')) {
            const hp=c.hp;
            heal(c,2);
            hit.slay=c.hp-hp;
          }
          if (has(c,'drain')) {
            const hp=p.hp[w];
            repair(p,w,1);
            hit.slay=p.hp[w]-hp;
            hit.pot=true;
          }
        }
        note(s,title(c)+' attacked '+title(e)+' in '+name(a.p)+'.');
        break;
      }
      case 'hit':
        c.used = true;
        p.hp[1-w] = Math.max(0,p.hp[1-w]-power(c));
        note(s,title(c)+' struck '+name(a.p)+' for '+power(c)+'.');
        if (!p.hp[1-w]) p.owner = w;
        break;
    }
    if (p) casualties(s,p);
    for (const side of [0,1]) if (wins(s,side) >= 2) { s.over = true; s.winner = side; }
    if (p && p.owner !== null && a.t === 'hit') note(s,label+' took '+name(a.p)+'!');
  }
  function act(s,a,rng = Math.random) {
    const legal = options(s).find(b => Object.keys(b).every(k => a[k] === b[k]));
    if (!legal) return false;
    step(s,legal,rng);
    return true;
  }
  // Search only public information. Keep the sizes of hidden zones, with no card identities.
  const unknown = {id:''};
  function visible(s) {
    return {...s, quiet:true, log:[], players:s.players.map((pl,w) => {
      const deck = Array(pl.deck.length).fill(unknown);
      if (w === s.turn && s.choice?.type === 'deal') {
        const start=deck.length-s.choice.items.length;
        s.choice.items.forEach((id,i)=>{deck[start+i]=unit(id,-i-1);});
      } else if (w===s.turn && s.choice?.type==='scout') {
        s.choice.items.forEach((id,i)=>{if(id)deck[deck.length-1-i]=unit(id,-i-1);});
      } else if (w===s.turn && pl.scouted && deck.length) {
        deck[deck.length-1]=unit(pl.scouted,-1);
      }
      const masked={...pl, deck, hand:w === s.turn ? pl.hand : Array(pl.hand.length).fill(unknown)};
      if(w!==s.turn) delete masked.scouted;
      return masked;
    })};
  }
  function branch(s,a,roll=.5) {
    const players = s.players.map(pl=>({...pl,hand:pl.hand.slice(),deck:pl.deck.slice()}));
    if (a.t==='play') players[s.turn].hand[a.i] = {...players[s.turn].hand[a.i]};
    // A choice carries only an index. Its pot belongs to the pending prompt.
    // Isolate both rows so effects and Farewells cannot alter sibling evaluations.
    const origin=a.t==='choose' ? s.choice.p : a.p;
    const pots = s.pots.map(p=>({...p,hp:p.hp.slice(),
      rows:p.i===origin || p.i===a.to ? p.rows.map(row=>row.map(c=>({...c}))) : p.rows}));
    const next = {...s,players,pots};
    step(next,a,()=>roll);
    return next;
  }
  // Follow the real damage, Slay and Farewell order on disposable copies.
  // Chain is the only random combat roll. Show every possible bounce, never
  // the identity of a future draw or a randomly selected outcome.
  function combatPreview(s,a) {
    if (!a || !['attack','shatter'].includes(a.t) || !options(s).some(b=>
        b.t===a.t && b.p===a.p && b.i===a.i && b.j===a.j)) return null;
    const w=s.turn, p=s.pots[a.p], self=p.rows[w][a.i], enemy=p.rows[1-w][a.j];
    const count=a.t==='attack' && has(self,'chain') ? Math.max(1,p.rows[1-w].length-1) : 1;
    const state=visible(s), outcomes=Array.from({length:count},(_,i)=>branch(state,a,(i+.5)/count));
    const health=(side,c)=>{
      const cards=outcomes.map(o=>o.pots[p.i].rows[side].find(x=>x.key===c.key));
      const hp=cards.map(x=>x?.hp ?? 0);
      const gain=Math.min(...cards.map(x=>x ? power(x)-power(c) : 0));
      return {min:Math.min(...hp),max:Math.max(...hp),gain};
    };
    return {...outcomes[0].combat,chain:outcomes.map(o=>o.combat.chain).filter(i=>i!=null),
      attacker:health(w,self),defender:health(1-w,enemy)};
  }
  // No end-turn action on a shared branch. Dawn writes to every card it
  // readies, so build a detached board and mask the entire responding hand.
  function forecast(s) {
    const turn=1-s.turn;
    const next={...s,turn,choice:null,players:s.players.map(pl=>({...pl,hand:[],deck:[]})),
      pots:s.pots.map(p=>({...p,hp:p.hp.slice(),rows:p.rows.map(row=>row.map(c=>({...c,boost:0})))}))};
    dawn(next);
    return next;
  }
  const api={cards,observe,effects,arrivalTraits,arrives,bladeHealth,suitTargets,entryPreview,combatPreview,farewells,rosters,featured,tactics,wins,act,options,open,redraw,newGame,valid,name,power,has,canRush,moveCost,clash,startMana,leftBehind,relayReady,wakeReady,ferryTarget,offering,shatter,STAKES,MAX,CAP,ROW,SIZE};
  const node=typeof module!=='undefined' && module.exports;
  const search={branch,visible,settle,perPot,total,forecast,previousForecast,scoutValue,discoverValue,exactMana};
  api.cpu=(node?require('./threepots-fields-dealer'):createTPFieldDealer)(api,search);
  if (node) api.search=search;
  return api;
}
const TPFields = createTPFields(typeof module !== 'undefined' && module.exports ? require('./threepots-lab-core').TP : TP);
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TPFields;
  module.exports.lab = config => createTPFields(require('./threepots-lab-core').TP, config);
}
