'use strict';
// Trophy gear (polish, 2026-12-23). Eleven sets of materials had no recipe at all: every elite of area 2 and one of its common
// enemies dropped parts nothing could be made from (tools/audit/economy.js). Area 3 had no gear of its own either. Now:
//  - each of those elites has one piece made from its own parts, with an effect after how it fights. Beating it teaches the
//    smith the piece, so the blueprint and the first parts come home together. Two or three wins make one.
//  - area 3's enemies also drop three materials of its own (floating stone, cold embers, a piece of the sky), and its
//    blueprints come up first there: two armors, two charms, then the only Mythic armor and charm.
// Armor and charms only: they were the thin shelves (weapons had seventy pieces, armor twelve, charms fourteen), and anyone can
// equip them. Most effects are a general boon's (js/boons-any.js), so each works for its wearer the same way; two are new here.

Object.assign(FIGHT_MODS, {
  blockBurn: 0,       // Furnace Shell: a clean block by its wearer puts this much Burn on the attacker
  blockPaid: 0,       // Smith's Apron: after a clean block its wearer's next attack deals this much more
});
Object.assign(ITEMS, {
  floatStone: { name: 'Floating Stone', rar: 1, kind: 'part', where: 'Found all over area 3. It drifts up if you let go of it.' },
  coldEmber:  { name: 'Cold Ember', rar: 2, kind: 'part', where: 'Found in area 3, mostly on elites and bosses. It went out a long time ago.' },
  skyPiece:   { name: 'Piece of the Sky', rar: 3, kind: 'part', where: 'Found in area 3, mostly on elites and bosses. It fell out of the wound.' },
});
for (const id of ['floatStone', 'coldEmber', 'skyPiece']) ITEMS[id].line = ['floatStone', 'coldEmber', 'skyPiece'];          // (trading up, js/items.js)
const TROPHY_GEAR = {
  // ---- area 2's elites, one each. of: whoever teaches it when beaten
  smithApron:  { of: ['smith', 'smithHalf', 'smithWhite'], name: "Smith's Apron", slot: 'armor', rar: 3, stat: { hp: 140, str: 6, def: 14 },
    fx: { blockPaid: 0.3 }, text: "After a clean block, the wearer's next attack deals 30% more.", fx5: { blockPaid: 0.5 }, text5: "After a clean block, the wearer's next attack deals 50% more.",
    needs: [['scorchedLeather', 2]], embers: 140 },
  motherPelt:  { of: ['ashmother'], name: "Ash Mother's Pelt", slot: 'armor', rar: 3, stat: { hp: 170, def: 12, res: 12 },
    fx: { phoenix: 0.3 }, text: 'Once per fight, when someone else would be knocked out, they get back up with 30% HP.', fx5: { phoenix: 0.6 }, text5: 'Once per fight, when someone else would be knocked out, they get back up with 60% HP.',
    needs: [['ashPelt', 2]], embers: 140 },
  painterBag:  { of: ['ashpainter'], name: "Painter's Satchel", slot: 'charm', rar: 3, stat: { mag: 10, res: 6 },
    fx: { thrifty: 3 }, text: 'Every 3rd skill the wearer uses gives back the Focus it cost.', fx5: { thrifty: 2 }, text5: 'Every 2nd skill the wearer uses gives back the Focus it cost.',
    needs: [['paintRag', 2]], embers: 140 },
  dancerBells: { of: ['stormdancer', 'stormdancerHalf'], name: "Dancer's Bells", slot: 'charm', rar: 3, stat: { spd: 4, crit: 4 },
    fx: { copyStep: 1 }, text: 'A clean dodge leaves a copy of the wearer behind. It takes the next hit for them. One copy per enemy attack.',
    fx5: { copyStep: 1, dodgeFocus: 1 }, text5: 'A clean dodge leaves a copy of the wearer behind. It takes the next hit for them. One copy per enemy attack. A dodge in time gives 1 Focus.',
    needs: [['ribbonSilk', 2]], embers: 140 },
  eelCoat:     { of: ['cloudeel'], name: 'Eelskin Coat', slot: 'armor', rar: 3, stat: { hp: 130, def: 10, res: 16, spd: 2 },
    fx: { jumpSpark: 4 }, text: 'Every 4th hit the wearer lands, a spark jumps to another enemy for half the damage. A lone enemy takes it itself.', fx5: { jumpSpark: 3 }, text5: 'Every 3rd hit the wearer lands, a spark jumps to another enemy for half the damage. A lone enemy takes it itself.',
    needs: [['eelSkin', 2]], embers: 140 },
  knightPlate: { of: ['thknight'], name: "Knight's Breastplate", slot: 'armor', rar: 3, stat: { hp: 170, def: 24 },
    fx: { shieldEvery: 3 }, text: 'Every 3rd clean block gives the wearer a ward worth 15% of their max HP.', fx5: { shieldEvery: 2 }, text5: 'Every 2nd clean block gives the wearer a ward worth 15% of their max HP.',
    needs: [['rustPlate', 2]], embers: 140 },
  pilgrimRope: { of: ['pilgrim'], name: "Pilgrim's Rope", slot: 'charm', rar: 3, stat: { hp: 60, str: 6, mag: 6 },
    fx: { payback: 0.4 }, text: 'After an enemy hurts the wearer, their next attack deals 40% more.', fx5: { payback: 0.7 }, text5: 'After an enemy hurts the wearer, their next attack deals 70% more.',
    needs: [['burntRope', 2]], embers: 140 },
  tamerHarness: { of: ['tamer', 'drake'], name: "Tamer's Harness", slot: 'armor', rar: 3, stat: { hp: 150, def: 14, res: 10 },
    fx: { oneMore: 1 }, text: 'When the wearer breaks an enemy, they take another turn right away.', fx5: { oneMore: 1, breakFocus: 2 }, text5: 'When the wearer breaks an enemy, they get 2 Focus and take another turn right away.',
    needs: [['chainLink', 2]], embers: 140 },
  hoardCoin:   { of: ['hoard'], name: 'Coin from the Hoard', slot: 'charm', rar: 3, stat: { crit: 7, cdmg: 10 },
    fx: { overGold: 1 }, text: 'When the wearer knocks out an enemy, the damage past its last HP turns into gold: 1 for every 25, up to 25 a fight.',
    fx5: { overGold: 1, killFocus: 1 }, text5: 'When the wearer knocks out an enemy, they get 1 Focus, and the damage past its last HP turns into gold: 1 for every 25, up to 25 a fight.',
    needs: [['oldCoin', 2]], embers: 140 },
  lancerVial:  { of: ['lancer'], name: "Lancer's Vial", slot: 'charm', rar: 3, stat: { str: 7, mag: 7, crit: 3 },
    fx: { poisonClean: 2 }, text: "The wearer's clean hits poison the enemy for 2 turns, if it isn't poisoned already.", fx5: { poisonClean: 3 }, text5: "The wearer's clean hits poison the enemy for 3 turns, if it isn't poisoned already.",
    needs: [['shedScale', 2]], embers: 140 },
  furnaceShell: { name: 'Furnace Shell', slot: 'armor', rar: 3, stat: { hp: 150, def: 20, res: 8 },
    fx: { blockBurn: 1 }, text: 'When the wearer blocks a hit clean, the attacker gets Burn.', fx5: { blockBurn: 2 }, text5: 'When the wearer blocks a hit clean, the attacker gets 2 Burn.',
    needs: [['stovePlate', 4], ['slagPearl', 1]], embers: 180 },
  // ---- area 3
  climberMail: { far: true, name: "Climber's Mail", slot: 'armor', rar: 4, stat: { hp: 220, def: 26, res: 14 },
    fx: { tightSpot: 2 }, text: 'The first time the wearer drops below half HP in a fight, they get Protect and Shell for 2 turns.', fx5: { tightSpot: 4 }, text5: 'The first time the wearer drops below half HP in a fight, they get Protect and Shell for 4 turns.',
    needs: [['floatStone', 8], ['coldEmber', 3]], embers: 300 },
  cloudCoat:   { far: true, name: 'Cloud Coat', slot: 'armor', rar: 4, stat: { hp: 160, def: 14, res: 18, spd: 3 },
    fx: { calmMul: 0.08 }, text: 'Each turn in a row the wearer takes no damage, their hits deal 8% more, up to 32%. Getting hurt starts it over.', fx5: { calmMul: 0.12 }, text5: 'Each turn in a row the wearer takes no damage, their hits deal 12% more, up to 48%. Getting hurt starts it over.',
    needs: [['floatStone', 6], ['coldEmber', 2], ['skyPiece', 1]], embers: 320 },
  skyBottle:   { far: true, name: 'Bottled Sky', slot: 'charm', rar: 4, stat: { spd: 5, crit: 5 },
    fx: { firstSoon: 0.5 }, text: "The wearer's first turn in each fight comes half a turn sooner.", fx5: { firstSoon: 1 }, text5: "The wearer's first turn in each fight comes a whole turn sooner.",
    needs: [['floatStone', 5], ['skyPiece', 1]], embers: 300 },
  coldRing:    { far: true, name: 'Cold Ember Ring', slot: 'charm', rar: 4, stat: { str: 12, mag: 12 },
    fx: { fuseTurn: 4 }, text: "On the wearer's 4th turn in each fight, their attack deals double damage.", fx5: { fuseTurn: 3 }, text5: "On the wearer's 3rd turn in each fight, their attack deals double damage.",
    needs: [['coldEmber', 4], ['floatStone', 4]], embers: 300 },
  daybreakMail: { far: true, name: 'Daybreak Mail', slot: 'armor', rar: 5, stat: { hp: 270, def: 30, res: 26 },
    fx: { startWard: 0.25, blockHeal: 0.03 }, text: 'The wearer starts each fight with a ward worth 25% of their max HP. A clean block heals them for 3% of their max HP.',
    fx5: { startWard: 0.4, blockHeal: 0.05 }, text5: 'The wearer starts each fight with a ward worth 40% of their max HP. A clean block heals them for 5% of their max HP.',
    needs: [['coldEmber', 5], ['skyPiece', 3], ['heartstone', 1]], embers: 800 },
  morningStar: { far: true, name: 'Morning Star', slot: 'charm', rar: 5, stat: { str: 16, mag: 16, crit: 8 },
    fx: { startFocus: 2, freeSkill: 1 }, text: "The wearer starts each fight with 2 more Focus, and their first skill in it costs none.",
    fx5: { startFocus: 4, freeSkill: 1 }, text5: "The wearer starts each fight with 4 more Focus, and their first skill in it costs none.",
    needs: [['coldEmber', 5], ['skyPiece', 3], ['heartstone', 1]], embers: 800 },
};
Object.assign(GEAR, TROPHY_GEAR);
// One win over the elite pays for its piece. Its two better parts (no recipe used them) are what the last two temper steps take: temperCost, js/gear.js
for (const id in TROPHY_GEAR) if (TROPHY_GEAR[id].of) TROPHY_GEAR[id].last = DROPS_OF[TROPHY_GEAR[id].of[0]].slice(1);
for (const id in TROPHY_GEAR) ITEMS['bp_' + id] = { name: 'Blueprint: ' + TROPHY_GEAR[id].name, rar: TROPHY_GEAR[id].rar, kind: 'print', gear: id };
// (an Eelskin Coat with a Jumping Spark, or a satchel with a Penny Pincher: MOD_COUNTS, js/engine.js, says how two counts add up)
const FAR_PRINTS = Object.keys(TROPHY_GEAR).filter(id => TROPHY_GEAR[id].far), TAUGHT_PRINTS = Object.keys(TROPHY_GEAR).filter(id => TROPHY_GEAR[id].of);

// ---------------------------------------------------------------- where they come from
// What area 3's enemies drop beside their own: [floating stones, chance of a cold ember, chance of a piece of the sky]
const FAR_DROPS = { normal: [0.4, 0.1, 0.02], elite: [1, 0.5, 0.2], boss: [2, 1, 0.6] };
const trophyArea = () => (typeof Run !== 'undefined' && Run.s && typeof areaOf === 'function' ? areaOf(Run.s) : 1);
{
  const pp0 = printPool, df0 = dropsFor;
  printPool = function (tier, have = {}) {
    const area = trophyArea(), L = pp0(tier, have).filter(id => !FAR_PRINTS.includes(id) && !TAUGHT_PRINTS.includes(id) && (id !== 'furnaceShell' || area > 1));
    if (area !== 3 || tier === 'normal') return L;
    // area 3's own first, its Mythics only from a boss; then the steppe's that are still missing
    const far = FAR_PRINTS.filter(id => !have[id] && (TROPHY_GEAR[id].rar < 5 || tier === 'boss')), easy = far.filter(id => TROPHY_GEAR[id].rar < 5);
    if (easy.length) return easy; if (far.length) return far;
    const ash = typeof ASH_PRINTS !== 'undefined' ? ASH_PRINTS.filter(id => !have[id]) : [];
    return ash.length ? ash : L;
  };
  dropsFor = function (r, units, kind, untouched, have = {}) {
    const D = df0(r, units, kind, untouched, have), pile = Object.fromEntries(D.items);
    // an elite beaten teaches its piece
    for (const u of units) for (const id of TAUGHT_PRINTS) if (TROPHY_GEAR[id].of.includes(u.kind) && !have[id] && !pile['bp_' + id]) pile['bp_' + id] = 1;
    if (trophyArea() === 3) units.forEach((u, i) => {
      const [n, c, s] = FAR_DROPS[kind === 'boss' && i === 0 ? 'boss' : kind === 'elite' && i === 0 ? 'elite' : 'normal'], add = (id, q) => { if (q) pile[id] = (pile[id] || 0) + q; };
      add('floatStone', n >= 1 ? n : r() < n ? 1 : 0); add('coldEmber', r() < c ? 1 : 0); add('skyPiece', r() < s ? 1 : 0);
    });
    D.items = itemList(pile); return D;
  };
}

// ---------------------------------------------------------------- the two new effects
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b), T = b.struckU || a.target, u = a.actor;
    if (u && u.side === 'enemy' && T && T.side === 'hero' && !T.down && b.key === 'act' && b.grade === 'clean') {
      const M = modsOf(F, T);
      if (M.blockPaid && !((T.paid || 0) >= M.blockPaid)) { T.paid = M.blockPaid; fightBoon(F, T, 'blockPaid'); }
      if (M.blockBurn && !u.down && !u.off) { let on = false; for (let i = 0; i < M.blockBurn; i++) on = fightAfflict(F, u, 'burn', { by: T }) || on; if (on) fightBoonOnce(F, a, T, 'blockBurn'); }
    }
    return r;
  };
}

// ---------------------------------------------------------------- their pictures: the colours of the enemy each is made from
if (typeof IT_ART !== 'undefined') {
  Object.assign(IT_ART, {
    // a breastplate, a rivet at each shoulder and a ridge down the middle
    mail: '.CC.....CC./CccC...CccC/CwccCCCccDC/CwccwcDccDC/.CccwcDccC./.CccwcDccC./.CwcwcDcDC./..CcwcDcC../..CDDDDDC../..CccCccC../...CC.CC...',
    // an apron: a neck loop, a bib, ties at the waist, a pocket
    apron: '...oo.oo.../..o.....o../..CCCCCCC../..CwccccC../..CcccccC../ooCcccccCoo/.CCcccccCC./.CwcDDDcDC./.CwcDcDcDC./.CccDDDcDC./.CCCCCCCCC.',
    // a pelt worn over the shoulders, its ears up
    pelt: 'C.........C/CC.CCCCC.CC/CcCcccccCcC/CccwcccwccC/.CccccccccC/.CcDcccDccC/..CccDccC../..CcccccC../..CDcccDC../...CDcDC.../....C.C....',
    // a harness: two straps crossed, a ring where they meet
    harness: 'CC.......CC/CcC.....CcC/.CcC...CcC./..CcCCCcC../...CyyyC.../...Cy.yC.../...CyyyC.../..CcCCCcC../.CcC...CcC./CcC.....CcC/CCCCCCCCCCC',
    // a satchel, its flap down and a brush stuck out of it
    satchel: '.......oo../......oo.../..CCCboCC../.C..bb..CC./CCCCCCCCCCC/CwccccccccC/CcCccccccCC/CccCCCCCcDC/CcccyyycDDC/CccccDDDDDC/.CCCCCCCCC.',
    // two bells on a ribbon
    bells: '.CC.....CC./..CC...CC../...CCCCC.../....CcC..../...yC.Cy.../..yoy.yoy../.yowoyowoy./.yoooyoooy./yyyyyyyyyyy/..yy...yy../...........',
    // a corked bottle with a cloud in it
    bottle: '....bbb..../....bbb..../...sssss.../....sws..../...sccCs.../..sccccCs../.swwwcccCs./.swwwwwcCs./.scwwwccCs./.sCccccCCs./..sssssss..',
    // a ring with an ember set in it
    ring: '....CCC..../...CcwcC.../...CcccC.../..ssCCCss../.sl.....ls./sl.......ds/sl.......ds/sl.......ds/.sl.....ds./..sdddddds./...ssssss..',
    // a star with a long lower point
    star: '.....y...../.....y...../....yoy..../....ywy..../yyyyowoyyyy/.yoowwwooy./...yowoy.../....yoy..../....yoy..../.....y...../.....y.....',
  });
  Object.assign(IT_SPECIAL, { smithApron: 'apron', motherPelt: 'pelt', painterBag: 'satchel', dancerBells: 'bells', knightPlate: 'mail', pilgrimRope: 'coil', tamerHarness: 'harness', hoardCoin: 'coin', lancerVial: 'pot', furnaceShell: 'mail', climberMail: 'mail', skyBottle: 'bottle', coldRing: 'ring', daybreakMail: 'mail', morningStar: 'star' });
  const FROM = { smithApron: 'smith', motherPelt: 'ashmother', painterBag: 'ashpainter', dancerBells: 'stormdancer', eelCoat: 'cloudeel', knightPlate: 'thknight', pilgrimRope: 'pilgrim', tamerHarness: 'tamer', hoardCoin: 'hoard', lancerVial: 'lancer' };
  for (const id in FROM) IT_PAL[id] = IT_FROM[FROM[id]];
  Object.assign(IT_PAL, { furnaceShell: ['#5a3a30', '#d8703a', '#3a2420'], climberMail: ['#4a5a78', '#a8b8d4', '#34405a'], cloudCoat: ['#7a90b8', '#eef4ff', '#a4b4d8'], skyBottle: ['#3a6ab8', '#8ac0ff', '#24488a'], coldRing: ['#4a4a68', '#a8a8d0', '#30304a'], daybreakMail: ['#a86a1c', '#ffd87a', '#c88a30'] });
  Object.assign(IT_OWN, { floatStone: ['stone', '#4a5a78', '#a8b8d4', '#34405a'], coldEmber: ['flame', '#4a5a88', '#b0c4f0', '#30406a'], skyPiece: ['gem', '#3a6ab8', '#a8dcff', '#24488a'] });
}
