'use strict';
// Load after the area and trophy catalogs. These traits work from base onward.
// Keep the existing item ids, recipes, stat growth and +5 specializations.
{
  const signatures = {
    // Epic: reward using the fighter's tools.
    runebreaker: ['breakHeat', 2, 'Breaking an enemy adds 1 ember of Heat.'],
    runeWarbow: ['breakAim', 2, 'Breaking an enemy adds 2 Steady.'],
    crestGrimoire: ['crestWard', 0.12, 'The first attack spell with every key CLEAN grants a 12% HP ward.'],
    tideTome: ['tideWard', 0.06, 'At full HP after a crit, gain a 6% HP ward once per action.'],
    brineLantern: ['brineMend', 0.08, 'A knockout also heals the weakest ally for 8% HP.'],
    ivoryColiche: ['ivoryMark', 1, 'Spend Marks on a target below 25% HP to leave 1 Mark.'],
    emberLocket: ['locketBlock', 1, 'The first CLEAN block each fight gives 1 extra Focus.'],
    // Legendary: connect two systems or share the payoff with the party.
    heartbrand: ['critHeat', 2, 'The first crit each action also adds 1 ember of Heat.'],
    heartstring: ['critAim', 1, 'The first crit each action also grants 1 Steady.'],
    heartsting: ['firstGold', 1, 'The first crit on each enemy adds a golden Mark.'],
    heartGrimoire: ['heartChorus', 2, 'The ultimate grants all other active allies 2 Focus.'],
    kingsMantle: ['royalWard', 0.12, 'Brace also wards the weakest ally for 12% HP.'],
    glassFloat: ['songWard', 0.06, 'That song also wards the party for 6% HP.'],
    carvingKnife: ['carve', 1, 'A finisher kill moves all Marks to the weakest remaining enemy.'],
    wreckblade: ['wreckRally', 1, 'Breaking an enemy gives other active allies 1 Focus.'],
    spyglass: ['glassMend', 0.05, 'The first crit each action also heals the weakest ally for 5% HP.'],
    // Mythic: change how the character spends resources, breaks, heals or defends.
    emberfall: ['emberBreak', 2, 'Breaking an enemy applies 2 Burn.'],
    starCanticle: ['starBreak', 1, 'Break an enemy with a paid spell to cast the next spell free.'],
    lastLight: ['lastGold', 1, 'Spending Marks on a broken enemy leaves a golden Mark.'],
    dawnpiercer: ['dawnShare', 1, 'Spend full Steady to give other active allies 1 Focus once per action.'],
    ashAtlas: ['atlas', 1, 'Time every key CLEAN to cast the next spell of that element free too.'],
    hearthLantern: ['hearthWard', 0.1, 'Healing a target with Regen also grants a 10% HP ward.'],
    daybreakMail: ['dawnGuard', 0.15, 'Once per fight, a CLEAN block without a ward grants a 15% HP ward.'],
    harbourCoat: ['harbour', 0.15, 'Excess ultimate healing becomes wards up to 15% HP.'],
    morningStar: ['morningGift', 1, 'That free skill gives other active allies 1 Focus.'],
  };
  for (const [id, [key, n, label]] of Object.entries(signatures)) {
    FIGHT_MODS[key] = 0;
    const G = GEAR[id];
    if (!G) continue; // Some preview pages load only the first area's catalog.
    G.fx = { ...G.fx, [key]: n };
    G.fx5 = { ...(G.fx5 || G.fx), [key]: n };
    G.text5 = (G.text5 || G.text) + ' ' + label;
    G.text += ' ' + label;
  }
  // Daystar's glow multiplier belongs only to this lantern. Other sources of
  // glowMore enable the ordinary Resonance heal.
  FIGHT_MODS.dayGlow = 0;
  if (GEAR.daystar) {
    const D = GEAR.daystar;
    D.fx.dayGlow = D.fx.glowMore;
    D.fx5.dayGlow = D.fx5.glowMore;
    D.text = 'Resonance heals the 2 weakest allies for 90% more HP each turn. CLEAN on every note gives the party 1 Focus.';
    D.text5 = 'Resonance heals the 2 weakest allies for 120% more HP each turn. CLEAN on every note gives the party 2 Focus.';
  }
}

// All charges live on fight units. Never write to the bank, the gear definition
// or a shared move while an action is resolving.
const GearPassives = {
  weakest(F, except) {
    return F.living('hero').filter(h => h !== except && !h.off)
      .sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax || a.id - b.id)[0];
  },
  mend(F, h, share) {
    if (!h || h.down) return false;
    const heal = Math.min(h.hpMax - h.hp, Math.ceil(h.hpMax * share));
    if (!heal) return false;
    h.hp += heal;
    fightEmit(F, 'heal', { unit: h, heal });
    return true;
  },
  // Don't shorten a stronger ward, strip its ice property or stack small
  // repeating rewards into a permanent wall.
  ward(F, u, h, share) {
    if (!h || h.down || share <= 0) return false;
    const n = Math.ceil(h.hpMax * share * modsOf(F, u).wardMul);
    if (h.ward && h.ward.n >= n) return false;
    h.ward = { ...h.ward, n, max: n, by: -9 };
    return true;
  },
  share(F, u, n) {
    let paid = false;
    for (const h of F.living('hero')) if (h !== u && !h.off && h.focus < FOCUS_MAX) {
      fightGain(h, n); paid = true;
    }
    return paid;
  },
  mark(t, u, n, gold) {
    if (!t || t.down || !u.markMax || u.bare && !(u.mods && u.mods.upFaces)) return false;
    const m = t.marks || 0, g = t.gold || 0;
    t.marks = Math.min(u.markMax, m + n);
    t.gold = Math.min(t.marks, g + gold);
    return m !== t.marks || g !== t.gold;
  },
  broke(F, foe, u) {
    if (!u || u.side !== 'hero' || u.down || foe.side !== 'enemy') return;
    const M = modsOf(F, u);
    if (M.breakHeat && u.heat < u.heatMax) {
      u.heat = Math.min(u.heatMax, u.heat + M.breakHeat); fightBoon(F, u, 'breakHeat');
    }
    if (M.breakAim && u.steady < u.steadyMax) {
      u.steady = Math.min(u.steadyMax, u.steady + M.breakAim); fightBoon(F, u, 'breakAim');
    }
    if (M.wreckRally && this.share(F, u, M.wreckRally)) fightBoon(F, u, 'wreckRally');
    if (M.emberBreak && !foe.down) {
      for (let i = 0; i < M.emberBreak; i++) fightAfflict(F, foe, 'burn', { by: u });
      fightBoon(F, u, 'emberBreak');
    }
    if (M.starBreak && !u.starFree && F.act?.actor === u && F.act.move.kind === 'cast' && F.act.focusSpent > 0) { u.starFree = true; fightBoon(F, u, 'starBreak'); }
  },
  // Called only for a landed blow, after ordinary crit healing, Heat and Steady.
  land(F, a, b, attacking, reaped, hpBefore, wasDown, noMiss, spentAim) {
    const t = b.struckU, u = attacking ? a.actor : t;
    if (!u || u.side !== 'hero' || u.down) return;
    const M = modsOf(F, u), say = k => fightBoonOnce(F, a, u, k);
    if (!attacking) {
      if (b.grade !== 'clean' || b.key !== 'act') return;
      if (M.locketBlock && !u.locketUsed) {
        u.locketUsed = true; fightGain(u, M.locketBlock); say('locketBlock');
      }
      if (M.dawnGuard && !u.dawnUsed && !u.ward && this.ward(F, u, u, M.dawnGuard)) {
        u.dawnUsed = true; say('dawnGuard');
      }
      return;
    }
    if (M.songWard && a.move.song && b.i === a.blows.length - 1 && a.blows.every(q => !q.def.answer || q.grade === 'clean')) {
      for (const h of F.living('hero')) if (this.ward(F, u, h, M.songWard)) say('songWard');
    }
    if (!t || t.side !== 'enemy' || b.dmg <= 0 || wasDown) return;
    if (M.crestWard && !u.crestUsed && a.move.kind === 'cast' && !a.move.ally && !a.move.ult) {
      const presses = fightPresses(a);
      if (presses.length && presses.every(q => q.grade === 'clean')) {
        u.crestUsed = true;
        if (this.ward(F, u, u, M.crestWard)) say('crestWard');
      }
    }
    if (b.crit && !a.gearCrit) {
      a.gearCrit = true;
      if (M.critHeat && u.heat < u.heatMax) { u.heat = Math.min(u.heatMax, u.heat + M.critHeat); say('critHeat'); }
      if (M.critAim && u.steady < u.steadyMax) { u.steady = Math.min(u.steadyMax, u.steady + M.critAim); say('critAim'); }
      if (M.glassMend && this.mend(F, this.weakest(F, u), M.glassMend)) say('glassMend');
    }
    if (b.crit && M.tideWard && !a.tideUsed && u.hp === u.hpMax && this.ward(F, u, u, M.tideWard)) {
      a.tideUsed = true; say('tideWard');
    }
    if (b.crit && M.firstGold && !t.heartstung && this.mark(t, u, 1, 1)) { t.heartstung = true; say('firstGold'); }
    if (M.dawnShare && spentAim && !a.dawnShared) {
      a.dawnShared = true;
      this.share(F, u, M.dawnShare); say('dawnShare');
    }
    if (reaped && noMiss) {
      if (M.ivoryMark && hpBefore < t.hpMax / 4 && this.mark(t, u, 1, 0)) say('ivoryMark');
      if (M.lastGold && t.broken && this.mark(t, u, 1, 1)) say('lastGold');
    }
    if (t.down) {
      if (M.brineMend && this.mend(F, this.weakest(F, u), M.brineMend)) say('brineMend');
      // Coup's setup cuts can kill before the blow that spends the Marks.
      if (M.carve && upFinisher(a.move) && !a.carved && noMiss && (a.spent || t.marks)) {
        const next = F.living('enemy').filter(o => !o.off).sort((x, y) => x.hp - y.hp || x.id - y.id)[0];
        const marks = a.spent || { n: t.marks, gold: t.gold || 0 };
        if (this.mark(next, u, marks.n, marks.gold)) { a.carved = true; say('carve'); }
      }
    }
  },
};

{
  const traits = {
    kindle: [{ heatStart: 2 }, 'Start with 1 ember of Heat.'],
    bank: [{ heatKeep: 1 }, 'Lose half an ember less Heat when hit.'],
    opening: [{ firstMul: 0.18 }, 'Opening attack deals 18% more damage.'],
    riposte: [{ counterMul: 1.15 }, 'Counters deal 15% more damage.'],
    rattling: [{ counterStag: 1.3 }, 'Counters cause 30% more stagger.'],
    stagger: [{ stagMul: 1.12 }, 'Deal 12% more stagger.'],
    shatter: [{ critBroken: 1 }, 'CLEAN hits always crit on broken enemies.'],
    break: [{ breakFocus: 1 }, 'Gain 1 Focus on a break.'],
    keen: [{ openCrit: 1 }, 'The first CLEAN hit on each enemy always crits.'],
    aim: [{ steadyStart: 1 }, 'Start with 1 Steady.'],
    sight: [{ steadyMore: 0.04 }, 'Deal 4% more damage per Steady.'],
    steady: [{ steadyKeep: 1 }, 'A miss costs only half of Steady.'],
    pitch: [{ chimeStart: 1 }, 'Start with 1 Resonance.'],
    song: [{ songMore: 1 }, 'CLEAN on every note adds 1 Resonance.'],
    warm: [{ glowMore: 1 }, 'Resonance heals the weakest ally each turn.'],
    mark: [{ markMore: 1 }, 'CLEAN marking hits add 1 Mark.'],
    gold: [{ goldMark: 1 }, 'Each golden Mark counts as 1 extra Mark.'],
    finish: [{ lowFoeMul: 0.16 }, 'Deal 16% more damage to enemies below 25% HP.'],
    rebound: [{ killHeal: 0.06 }, 'A knockout restores 6% HP.'],
    harvest: [{ killFocus: 1 }, 'A knockout grants 1 Focus.'],
    focus: [{ startFocus: 1 }, 'Start with 1 extra Focus.'],
    quick: [{ dodgeHaste: 1 }, 'Dodging grants 1 turn of Haste.'],
    dodge: [{ dodgeFocus: 1 }, 'Dodging grants 1 Focus.'],
    guard: [{ blockHeal: 0.02 }, 'CLEAN blocks restore 2% HP.'],
    block: [{ blockStag: 1.3 }, 'CLEAN blocks deal 30% more stagger.'],
    prism: [{ wardMul: 1.18 }, 'Wards are 18% stronger.'],
    rest: [{ braceHeal: 0.06 }, 'Brace heals 6% HP.'],
    shelter: [{ braceWard: 0.09 }, 'Brace grants a 9% HP ward.'],
    ward: [{ startWard: 0.08 }, 'Start with an 8% HP ward.'],
    pain: [{ lowMul: 0.18 }, 'Deal 18% more damage below one third HP.'],
    charge: [{ odRate: 0.12 }, 'Ultimate ring fills 12% faster.'],
    drain: [{ critHeal: 0.03 }, 'A crit heals 3% HP once per action.'],
    spark: [{ critFocus: 1 }, 'A crit grants 1 Focus once per action.'],
    aid: [{ benchMend: 0.25 }, 'The weakest ally on the bench also receives 25% of the largest heal.'],
    return: [{ arrivalAim: 1 }, 'Gain 1 Steady on entry.'],
    flourish: [{ arrivalMarks: 1 }, 'Apply 1 Mark on entry.'],
    pass: [{ relayFocus: 1 }, 'The first swap in or out gives the incoming fighter 1 Focus.'],
    edge: [{ slipEdge: 0.15 }, 'After a CLEAN dodge, deal 15% more damage next action.'],
    cross: [{ mixEl: 1 }, 'Switch elements to save 1 Focus per spell, down to 1.'],
    cover: [{ thorn: 0.15 }, 'Successful blocks reflect 15% damage.'],
    heat: [{ heatStart: 4 }, 'Start with 2 embers of Heat.'],
    team: [{ ultHeal: 0.05 }, 'Using the ultimate restores 5% HP to the party.'],
  };
  // Common gear stays stat-only through tempering and ascension.
  const final = {
    // Ash
    tuskblade: 'break',
    talonRapier: 'dodge', ashenBlade: 'kindle', runebreaker: 'shatter', heartbrand: 'drain',
    emberfall: 'harvest', dawnsplitter: 'opening', rimefang: 'edge', tidecleaver: 'riposte',
    herdersEdge: 'bank', hollowbrand: 'heat', nobHero: 'pain', rivalSword: 'charge',
    thunderhead: 'break', ace: 'keen', gateSword: 'ward', crescentEdge: 'rattling',
    fivePiece: 'finish', wreckblade: 'rebound', boathook: 'riposte', whalebone: 'drain', cinderfang: 'heat',
    // Sophie
    runeGrimoire: 'cross',
    shellPsalter: 'ward', frostCodex: 'quick', stormFolio: 'break', crestGrimoire: 'opening',
    tideTome: 'spark', heartGrimoire: 'team', starCanticle: 'shatter', stormLens: 'stagger',
    glassFolio: 'cross', ashAtlas: 'ward', nobMage: 'harvest', longBrush: 'charge',
    shipsLog: 'keen', guestBook: 'shelter', deadReckoning: 'prism', theCrank: 'finish',
    theBrolly: 'guard', uncutBook: 'drain', prismCodex: 'cross',
    // Simon
    talonEstoc: 'gold',
    shellRapier: 'block', runeSmallsword: 'flourish', frostNeedle: 'riposte', crestSabre: 'mark',
    ivoryColiche: 'harvest', heartsting: 'gold', lastLight: 'break', seamcutter: 'ward',
    wyrmchain: 'stagger', wirepoint: 'riposte', coalNeedle: 'mark', nobDuelist: 'drain',
    longSabre: 'opening', hookFoil: 'gold', fishbone: 'flourish', carvingKnife: 'rebound',
    marlinspike: 'keen', telescope: 'charge', tweezers: 'focus', brittle: 'finish', curtainCall: 'gold',
    // Tess
    tuskRecurve: 'keen',
    talonLongbow: 'return', shellbackBow: 'ward', galeRecurve: 'stagger', runeWarbow: 'break',
    crestBow: 'rattling', heartstring: 'charge', dawnpiercer: 'steady', thornstring: 'finish',
    ramhornBow: 'shatter', pinionBow: 'aim', nobArcher: 'pass', sixer: 'drain',
    longThrow: 'opening', driftBow: 'spark', mooringBow: 'sight', ribBow: 'return',
    ninthHarpoon: 'steady', returningWind: 'sight',
    // Celestia
    runeLantern: 'pitch',
    shellLamp: 'shelter', frostLantern: 'ward', featherCenser: 'warm', ivoryBell: 'pitch',
    brineLantern: 'harvest', heartLantern: 'team', daystar: 'aid', mothGlass: 'quick',
    stormLamp: 'prism', hearthLantern: 'aid', nobHealer: 'charge', newMoon: 'rest',
    fairScales: 'pitch', ropeLantern: 'warm', nightLamp: 'pass', glassFloat: 'song',
    pilotLamp: 'ward', deckLamp: 'team', speakTrumpet: 'song', theCup: 'warm', hearthsong: 'pitch',
    // Shared armor
    bastionCoat: 'shelter', windrunner: 'pass', runeboundMail: 'block',
    mirrorMail: 'guard', kingsMantle: 'ward', cinderReliquary: 'pain', rallyCoat: 'pass',
    partingMantle: 'ward', windHem: 'quick', mirrorpane: 'focus', ashCoat: 'rebound',
    waxCoat: 'charge', scaleVest: 'cover', smithApron: 'riposte', motherPelt: 'guard',
    eelCoat: 'rattling', knightPlate: 'block', tamerHarness: 'shatter', furnaceShell: 'shelter',
    climberMail: 'rest', cloudCoat: 'ward', daybreakMail: 'team', oilskin: 'pass',
    diverSuit: 'shelter', stewardJacket: 'opening', harbourCoat: 'charge', patchCoat: 'dodge',
    medalJacket: 'harvest', corkVest: 'pain', firstWatch: 'opening', oldDoor: 'block', chequerCoat: 'edge',
  };
  for (const [id, key] of Object.entries(final)) {
    const G = GEAR[id];
    if (!G || G.rar < 2) continue;
    const [extra, label] = traits[key];
    G.fx5 = { ...(G.fx5 || G.fx), ...extra };
    G.text5 = (G.text5 || G.text) + ' ' + label;
  }
}
