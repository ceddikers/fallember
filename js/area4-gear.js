'use strict';
// AREA 4'S GEAR (docs/plan/75-area-4-enemies.md; 2026-12-24). What the drained sea leaves lying about, and what gets made of it.
//   Twelve materials, four to an act.
//   Five weapons the smith can make, one for each fighter (Legendary), with three armors and three charms.
//   Five weapons the act bosses give up, the first time each is beaten (Legendary relics): the Pilot's lantern for Celestia, the Host's
//   guest book for Sophie and his carving knife for Simon, the Harbour Master's boathook for Ash and her mooring bow for Tess.
//   Two Mythics: the Harbour Coat and the Ship's Bell.
// Every weapon is an outline of its own, never a recolour (js/weapons.js says how a look is made).

// ---------------------------------------------------------------- the materials
{
  const P = (name, rar, where, line) => ({ name, rar, kind: 'part', where, line });
  const A = ['driftglass', 'saltIron', 'wreckNail'], G = ['gullFeather', 'saltIron', 'wreckNail'], B = ['brassButton', 'candleEnd', 'roomKey'], L = ['goodLinen', 'candleEnd', 'roomKey'], C = ['tarRope', 'fogGlass', 'giantStone'], O = ['lampOil', 'fogGlass', 'giantStone'];
  const sea = 'Found on the dry sea floor.', town = 'Found in the harbour town.', pier = 'Found on the long pier.';
  Object.assign(ITEMS, {
    driftglass: P('Driftglass', 1, sea + ' Somebody\'s window, once.', A), gullFeather: P('Gull Feather', 1, sea + ' It smells of chips.', G), saltIron: P('Salt Iron', 2, sea + ' Salt flakes off along with the rust.', A), wreckNail: P('Wreck Nail', 3, sea + ' Long enough to pin two planks together.', A),
    brassButton: P('Brass Button', 1, town + ' Off a very smart jacket.', B), goodLinen: P('Good Linen', 1, town + ' Still warm from the iron.', L), candleEnd: P('Candle End', 2, town + ' There\'s an hour left in it.', B), roomKey: P('Room Key', 3, town + ' The number has been rubbed off.', B),
    tarRope: P('Tarred Rope', 1, pier + ' It gets on your hands and stays there.', C), lampOil: P('Lamp Oil', 1, pier + ' A full can. The wick is missing.', O), fogGlass: P('Fog Glass', 2, pier + ' It never quite wipes clean.', C), giantStone: P('Giant\'s Stone', 3, pier + ' A chip from the giant\'s knuckle.', C),
  });
}

// ---------------------------------------------------------------- the effects that are new
Object.assign(FIGHT_MODS, {
  holdFast: 0,        // Diver's Suit: a push takes this share less off its wearer's turn
  watchBell: 0,       // Ship's Bell: this much Focus as each of its wearer's turns starts
  lampLead: 0,        // the Pilot's Lantern: after a heal or a song of hers, whoever is next goes this share of a turn sooner
  signIn: 0,          // the Guest Book: the first hit of hers on an enemy signs it in; it deals this much less for the rest of the fight
  haulIn: 0,          // the Boathook: his counters pull the enemy's next turn this far back
  moorCrit: 0,        // the Mooring Bow: a critical hit of hers pushes the enemy's next turn this far back, once an attack
});

// ---------------------------------------------------------------- the gear
const A4_MADE = {
  // ---- what the smith makes: a weapon each
  wreckblade: { name: 'Wreckblade', slot: 'weapon', rar: 4, stat: { str: 38, def: 10 },
    fx: { breakEvery: 5 }, text: "Every 5th CLEAN hit fills 25% of the enemy's stagger bar.", fx5: { breakEvery: 4 }, text5: "Every 4th CLEAN hit fills 25% of the enemy's stagger bar.",
    needs: [['driftglass', 5], ['saltIron', 4], ['wreckNail', 2]], embers: 420 },
  shipsLog: { name: "Ship's Log", slot: 'weapon', who: 'mage', rar: 4, stat: { mag: 40, res: 8 },
    fx: { thirdSpell: 4 }, text: "Every 4th paid attack spell hits twice. Free and refunded spells do not count.", fx5: { thirdSpell: 3 }, text5: "Every 3rd paid attack spell hits twice. Free and refunded spells do not count.",
    needs: [['goodLinen', 5], ['lampOil', 4], ['wreckNail', 1]], embers: 420 },
  fishbone: { name: 'Fishbone', slot: 'weapon', who: 'duelist', rar: 4, stat: { str: 37, crit: 6, spd: 2 },
    fx: { grandFinish: 0.3 }, text: "Time every press CLEAN and Simon adds a hit for 30% of the attack's total damage.", fx5: { grandFinish: 0.45 }, text5: "Time every press CLEAN and Simon adds a hit for 45% of the attack's total damage.",
    needs: [['gullFeather', 5], ['saltIron', 3], ['roomKey', 1]], embers: 420 },
  driftBow: { name: 'Driftwood Bow', slot: 'weapon', who: 'archer', rar: 4, stat: { str: 38, crit: 5 },
    fx: { quiver: 5 }, text: "Every 5th single-target shot Tess fires hits all enemies.", fx5: { quiver: 4 }, text5: "Every 4th single-target shot Tess fires hits all enemies.",
    needs: [['driftglass', 5], ['tarRope', 4], ['fogGlass', 2]], embers: 420 },
  glassFloat: { name: 'Glass Float', slot: 'weapon', who: 'healer', rar: 4, stat: { mag: 36, hp: 110 },
    fx: { songFocus: 1 }, text: "If Celestia plays every note CLEAN, the whole party gains 1 Focus.", fx5: { songFocus: 2 }, text5: "If Celestia plays every note CLEAN, the whole party gains 2 Focus.",
    needs: [['tarRope', 5], ['fogGlass', 3], ['driftglass', 3]], embers: 420 },
  // ---- for anyone
  oilskin: { name: 'Oilskin', slot: 'armor', rar: 4, stat: { hp: 250, def: 20, res: 26 },
    fx: { tagHeal: 0.2 }, text: "Swapping out restores 20% of the wearer's max HP.", fx5: { tagHeal: 0.35 }, text5: "Swapping out restores 35% of the wearer's max HP.",
    needs: [['lampOil', 6], ['goodLinen', 4], ['saltIron', 2]], embers: 400 },
  diverSuit: { name: "Diver's Suit", slot: 'armor', rar: 4, stat: { hp: 320, def: 32, spd: -2 },
    fx: { holdFast: 0.5 }, text: "Pushes delay the wearer's turn half as much.", fx5: { holdFast: 1 }, text5: "Pushes cannot delay the wearer's turn.",
    needs: [['tarRope', 5], ['saltIron', 4], ['wreckNail', 2]], embers: 420 },
  stewardJacket: { name: "Steward's Jacket", slot: 'armor', rar: 4, stat: { hp: 210, def: 18, res: 18, spd: 4 },
    fx: { glare: 2 }, text: 'When the wearer swaps in, the nearest enemy gets Weak for 2 turns, or 1 on a boss.', fx5: { glare: 3 }, text5: 'When the wearer swaps in, the nearest enemy gets Weak for 3 turns, or 2 on a boss.',
    needs: [['brassButton', 6], ['goodLinen', 4], ['candleEnd', 2]], embers: 400 },
  gullCharm: { name: 'Lucky Feather', slot: 'charm', rar: 4, stat: { spd: 6, crit: 4 },
    fx: { wakeFocus: 3 }, text: "The first time the wearer takes damage each fight, they gain 3 Focus.", fx5: { wakeFocus: 5 }, text5: "The first time the wearer takes damage each fight, they gain 5 Focus.",
    needs: [['gullFeather', 6], ['driftglass', 3], ['candleEnd', 1]], embers: 380 },
  nightCandle: { name: 'Night Candle', slot: 'charm', rar: 4, stat: { str: 14, mag: 14 },
    fx: { fxLonger: 1 }, text: "Bad effects the wearer inflicts last 1 extra turn.", fx5: { fxLonger: 2 }, text5: "Bad effects the wearer inflicts last 2 extra turns.",
    needs: [['candleEnd', 4], ['lampOil', 4], ['brassButton', 2]], embers: 380 },
  spyglass: { name: 'Fogged Spyglass', slot: 'charm', rar: 4, stat: { crit: 9, cdmg: 14 },
    fx: { critHeal: 0.05 }, text: "The first critical hit of each attack restores 5% of the wearer's max HP.", fx5: { critHeal: 0.08 }, text5: "The first critical hit of each attack restores 8% of the wearer's max HP.",
    needs: [['fogGlass', 4], ['brassButton', 4], ['roomKey', 1]], embers: 380 },
  // ---- the two Mythics
  harbourCoat: { name: 'Harbour Coat', slot: 'armor', rar: 5, stat: { hp: 340, def: 38, res: 34 },
    fx: { ultHeal: 0.25, startWard: 0.2 }, text: "Start each fight with a ward worth 20% of max HP. The wearer's ultimate restores 25% of each ally's max HP.", fx5: { ultHeal: 0.4, startWard: 0.35 }, text5: "Start each fight with a ward worth 35% of max HP. The wearer's ultimate restores 40% of each ally's max HP.",
    needs: [['tarRope', 6], ['roomKey', 2], ['giantStone', 2], ['heartstone', 1]], embers: 950 },
  shipsBell: { name: "Ship's Bell", slot: 'charm', rar: 5, stat: { str: 20, mag: 20, spd: 4 },
    fx: { watchBell: 1 }, text: "Each turn the wearer gains 1 Focus. If full, it goes to the ally with the least Focus.", fx5: { watchBell: 1, startFocus: 3 }, text5: "Start with 3 extra Focus. Each turn the wearer gains 1 Focus. If full, it goes to the ally with the least Focus.",
    needs: [['saltIron', 5], ['wreckNail', 2], ['giantStone', 2], ['heartstone', 1]], embers: 950 },
};
// ---- what the act bosses give, once each. of: whose it was
const A4_GIVEN = {
  pilotLamp: { of: 'pilot', name: "The Pilot's Lantern", slot: 'weapon', who: 'healer', rar: 4, relic: true, own: 'THE PILOT', stat: { mag: 44, res: 14, hp: 90 },
    fx: { lampLead: 0.3 }, text: "After Celestia heals or sings, the next ally acts 30% of a turn sooner.", fx5: { lampLead: 0.45 }, text5: "After Celestia heals or sings, the next ally acts 45% of a turn sooner.", embers: 320 },
  guestBook: { of: 'host', name: 'The Guest Book', slot: 'weapon', who: 'mage', rar: 4, relic: true, own: 'THE HOST', stat: { mag: 46, res: 10 },
    fx: { signIn: 0.1 }, text: "Sophie writes down the name of each enemy she hits. They deal 10% less damage for the rest of the fight.", fx5: { signIn: 0.16 }, text5: "Sophie writes down the name of each enemy she hits. They deal 16% less damage for the rest of the fight.", embers: 320 },
  carvingKnife: { of: 'host', name: 'The Carving Knife', slot: 'weapon', who: 'duelist', rar: 4, relic: true, own: 'THE HOST', stat: { str: 42, crit: 9 },
    fx: { lowFoeMul: 0.35 }, text: "Simon deals 35% more damage to enemies below 25% HP.", fx5: { lowFoeMul: 0.55 }, text5: "Simon deals 55% more damage to enemies below 25% HP.", embers: 320 },
  boathook: { of: 'harbourmaster', name: 'The Boathook', slot: 'weapon', rar: 4, relic: true, own: 'THE HARBOUR MASTER', stat: { str: 44, def: 14 },
    fx: { haulIn: 0.25 }, text: "A counter pushes the attacker back 25% of a turn.", fx5: { haulIn: 0.4 }, text5: "A counter pushes the attacker back 40% of a turn.", embers: 320 },
  mooringBow: { of: 'harbourmaster', name: 'The Mooring Bow', slot: 'weapon', who: 'archer', rar: 4, relic: true, own: 'THE HARBOUR MASTER', stat: { str: 43, crit: 8 },
    fx: { moorCrit: 0.12 }, text: "Tess's first critical hit each attack pushes the target back 12% of a turn.", fx5: { moorCrit: 0.2 }, text5: "Tess's first critical hit each attack pushes the target back 20% of a turn.", embers: 320 },
};
Object.assign(GEAR, A4_MADE, A4_GIVEN);
if (typeof NEW_WEAPONS !== 'undefined') for (const id in A4_GIVEN) NEW_WEAPONS[id] = A4_GIVEN[id];
for (const id in A4_MADE) ITEMS['bp_' + id] = { name: 'Blueprint: ' + A4_MADE[id].name, rar: A4_MADE[id].rar, kind: 'print', gear: id };
for (const id in A4_GIVEN) ITEMS['relic_' + id] = { name: 'Relic: ' + A4_GIVEN[id].name, rar: A4_GIVEN[id].rar, kind: 'relic', gear: id };

// ---------------------------------------------------------------- where they come from
// Area 4's blueprints come up only here, and first; its Mythics only from a boss. What area 3 still owes comes after them.
const A4_PRINTS = Object.keys(A4_MADE), A4_GIVES = {};
for (const id in A4_GIVEN) (A4_GIVES[A4_GIVEN[id].of] = A4_GIVES[A4_GIVEN[id].of] || []).push('relic_' + id);
{
  const area = () => (typeof Run !== 'undefined' && Run.s && typeof areaOf === 'function' ? areaOf(Run.s) : 1);
  const can = id => !GEAR[id].who || typeof rosterOpen !== 'function' || rosterOpen(GEAR[id].who);
  const pp0 = printPool, df0 = dropsFor;
  printPool = function (tier, have = {}) {
    const L = pp0(tier, have).filter(id => !A4_PRINTS.includes(id));
    if (area() !== 4 || tier === 'normal') return L;
    const own = A4_PRINTS.filter(id => !have[id] && can(id) && (GEAR[id].rar < 5 || tier === 'boss')), easy = own.filter(id => GEAR[id].rar < 5);
    if (easy.length) return easy; if (own.length) return own;
    const far = typeof FAR_PRINTS !== 'undefined' ? FAR_PRINTS.filter(id => !have[id]) : [];
    return far.length ? far : L;
  };
  // the boss of an act leaves theirs the first time (for whoever has joined); two Heartstones when there is nothing left to give
  dropsFor = function (r, units, kind, untouched, have = {}) {
    const D = df0(r, units, kind, untouched, have); if (kind !== 'boss') return D;
    const gives = units.length && A4_GIVES[units[0].kind]; if (!gives) return D;
    const pile = Object.fromEntries(D.items), left = gives.filter(i => !have[ITEMS[i].gear] && can(ITEMS[i].gear));
    if (left.length) for (const i of left) { pile[i] = 1; have[ITEMS[i].gear] = true; } else pile.heartstone = (pile.heartstone || 0) + 1;
    D.items = itemList(pile); return D;
  };
}

// ---------------------------------------------------------------- what the new effects do
{
  // (the Diver's Suit: anything that calls it a push)
  const fp0 = fightPush; fightPush = function (F, u, p, kind) { const k = u && u.side === 'hero' && u.mods ? u.mods.holdFast || 0 : 0; if (k && p > 0) { p *= Math.max(0, 1 - k); fightBoon(F, u, 'holdFast'); } return fp0(F, u, p, kind); };
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const n0 = F.stats.turns, out = nt0.apply(this, arguments), u = F.turn;          // (a turn that goes on isn't another turn)
    if (F.stats.turns !== n0 && u && u.side === 'hero' && !u.down && u.mods && u.mods.watchBell) {
      const to = u.focus < FOCUS_MAX ? u : F.living('hero').filter(h => !h.off && h.focus < FOCUS_MAX)
        .sort((a, b) => a.focus - b.focus || a.id - b.id)[0];
      if (to) { fightGain(to, u.mods.watchBell); fightBoon(F, u, 'watchBell'); }
    }
    return out;
  };
  // the Pilot's Lantern: as her heal or song ends, the next of the others is brought nearer
  const ae0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, m = a && a.move, k = u && u.side === 'hero' && u.mods && m && (m.ally || m.song) ? u.mods.lampLead || 0 : 0, out = ae0.apply(this, arguments);
    if (k && !a.lampLed && !F.over) { a.lampLed = true; const q = F.living('hero').filter(h => h !== u && !h.off).sort((p, r) => p.next - r.next || p.id - r.id)[0]; if (q && q.next > F.now) { q.next = Math.max(F.now, q.next - (100 / q.spd) * k); fightEmit(F, 'a4Led', { unit: q, from: u }); fightBoon(F, u, 'lampLead'); } }
    return out;
  };
  // The Guest Book reduces each signed enemy's blow after guard timing and before wards.
  const cg0 = cqGuarded; cqGuarded = function (F, a, b, dmg, g) {
    const u = a.actor;
    if (dmg > 0 && u.side === 'enemy' && u.a4Signed && a.target && a.target.side === 'hero') {
      dmg = Math.max(1, Math.round(dmg * (1 - u.a4Signed)));
    }
    return cg0.call(this, F, a, b, dmg, g);
  };
  // the Boathook: his counter, or his part in one they all strike together
  const sa0 = sigAfter; sigAfter = function (F, a, b, c) {
    const r = sa0.apply(this, arguments), u = a.actor, T = a.target;
    if (!c.attacking && c.counter > 0 && T && T.side === 'hero' && T.mods && T.mods.haulIn && u && u.side === 'enemy' && !u.down && !a.hauled) { a.hauled = true; const q = fightPush(F, u, T.mods.haulIn); if (q.n > 0) { fightEmit(F, 'a4Push', { tempo: q, unit: u, from: T }); fightBoon(F, T, 'haulIn'); } }
    return r;
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const r = fr0.apply(this, arguments), u = a.actor, T = b.struckU || a.target;
    if (!u || u.side !== 'hero' || !u.mods) return r;
    // upHit includes enemies damaged by splash, even if the main target fell.
    if (u.mods.signIn && a.upHit) for (const foe of a.upHit) {
      if (foe.down || foe.a4Signed) continue;
      foe.a4Signed = u.mods.signIn;
      fightEmit(F, 'a4Signed', { unit: foe, from: u });
      fightBoonOnce(F, a, u, 'signIn');
    }
    if (!T || T.side !== 'enemy' || !(b.dmg > 0)) return r;
    if (u.mods.moorCrit && b.crit && !a.moored && !T.down) { a.moored = true; const q = fightPush(F, T, u.mods.moorCrit); if (q.n > 0) { fightEmit(F, 'a4Push', { tempo: q, unit: T, from: u }); fightBoon(F, u, 'moorCrit'); } }
    return r;
  };
}
if (typeof View !== 'undefined' && View.on) {
  const ev0 = View.on; View.on = function (e) {
    const out = ev0.apply(this, arguments);
    if (e.type === 'a4Push' && e.tempo) this.tempo(e.tempo, e.t);
    return out;
  };
}

// ---------------------------------------------------------------- their looks
if (typeof WEAPON_LOOKS !== 'undefined') {
  const IRON = ['#10181e', '#34464e', '#7c969c', '#d8ece8'], NAVY = ['#0c1424', '#22304e', '#4a628a', '#a8c0e0'], BRASS = ['#4a2e0c', '#9a6a20', '#dca844', '#ffeaa8'], SEA = ['#0e4a48', '#2ea89a', '#9af0d8', '#f0fffa'], ROPE = ['#3a2a18', '#7a5c34', '#b8945a', '#ecd49a'], BONE = ['#5a5040', '#a89c80', '#e4dcc0', '#fffdf0'], DRIFT = ['#4a463e', '#8a8474', '#c8c2ae', '#f4f0e0'], WINE = ['#2a0814', '#6a1a2c', '#a83a48', '#e8909a'], SILVER = ['#2a2e3a', '#7a8494', '#c8d4e0', '#ffffff'];
  Object.assign(WEAPON_LOOKS, {
    // Wreckblade: a rib of a ship's hull ground to an edge: the back stepped where the planks sat, nails still standing in it
    wreckblade: { blade: { half: [[0, 1.2, 1.4], [0.06, 2.0, 2.2], [0.3, 2.2, 2.2], [0.31, 2.3, 1.4], [0.58, 2.6, 1.5], [0.59, 2.6, 0.8], [0.84, 2.6, 0.8], [0.94, 1.8, 0], [1, 0.3, -0.6]], core: [0.12, 0.6] },
      steel: IRON, guard: ['#2a1c12', '#5a4028', '#a07a4a'], grip: '#2a2018', soul: ['#1a7a70', '#4ad8c0', '#d8fff4'], x: ['a4nails', 'cord'] },
    // the Boathook: a long straight spike of dark steel with one great hook curling back off it, brass at its neck, a line made fast
    boathook: { blade: { half: [[0, 1.2], [0.05, 1.7], [0.52, 1.7], [0.58, 2.2], [0.68, 2.2], [0.74, 1.5], [0.94, 1.0], [1, 0.1]], core: [0.08, 0.5] },
      steel: NAVY, guard: BRASS.slice(0, 3), grip: '#1a1420', soul: ['#c08a20', '#ffd25a', '#fff4c8'], x: ['a4hook'] },
    // Ship's Log: tall, oilcloth, brass corners, a rope tied round it, an anchor stamped on the front
    shipsLog: { cover: ['#0e2430', '#1e4450', '#3a7078', '#80b8b4'], trim: BRASS, corners: 'caps', emblem: 'none', crystal: SEA, page: ['#8a7a58', '#c8b88c', '#efe4c0', '#ffffff'], shape: 'tall', w: 0.88, h: 1.2, x: ['a4rope', 'a4anchor'] },
    // the Guest Book: broad and flat, wine red, gilt edges, a ribbon and a pen, a little gold bell on the front
    guestBook: { cover: WINE, trim: ['#6a4a10', '#b8861c', '#f0c850', '#fff4c0'], corners: 'studs', emblem: 'none', crystal: ['#a86a10', '#ffc040', '#fff0b8', '#ffffff'], page: ['#b09468', '#e4d0a4', '#fff6dc', '#ffffff'], shape: 'rect', w: 1.18, h: 0.94, x: ['quill', 'a4bell', 'a4ribbon'], glow: '#ffcc6a' },
    // Fishbone: a backbone with its spines left on, the ribs short and slanting back toward his hand, a tail for a guard
    fishbone: { len: 28, w: 0.7, blade: 'needle', guard: 'a4tail', steel: BONE, guardC: BONE, core: SEA, x: ['a4ribs'] },
    // the Carving Knife: long, one straight back and one fat belly, a horn handle, and the fork that goes with it for a guard
    carvingKnife: { len: 29, w: 1.1, blade: 'none', guard: 'a4fork', steel: SILVER, guardC: ['#4a3414', '#a87a28', '#f0c860', '#fff6d0'], core: ['#8a5a10', '#ffd060', '#fff4c8', '#ffffff'], x: ['a4carve'] },
    // Driftwood Bow: a branch the sea has had for years, forked at one end, beads of glass tied down it
    driftBow: { wood: DRIFT, tips: DRIFT, grip: ROPE, len: 13, bend: 2.9, flex: 1.3, x: ['a4drift'] },
    // the Mooring Bow: black iron, each end an anchor's arm, a hawser wound at the grip
    mooringBow: { wood: NAVY, tips: ['#1a1e28', '#444e60', '#8a98ac', '#e0ecf8'], grip: ROPE, len: 14, bend: 2.1, glow: '#ffd88a', x: ['a4flukes'] },
    // Glass Float: a green glass ball in a net, hung off a plain bent stick
    glassFloat: { wood: DRIFT, brass: ROPE, lamp: SEA, cage: 'a4float', crook: 'hook', bells: 0, glow: '#7af0d8' },
    // the Pilot's Lantern: her long pole's lamp, a brass house with a red pane one side and a green pane the other
    pilotLamp: { wood: ['#1a1420', '#40304a', '#6a5474', '#a890b4'], brass: BRASS, lamp: ['#c07010', '#ffb83a', '#fff0b0', '#ffffff'], cage: 'a4pilot', crook: 'a4gaff', bells: 0, glow: '#ffc860', aura: 'motes' },
  });

  const seg = (H, T) => { const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }); return { L, at, q: k => 1.8 + Math.max(1.5, L - 1.8) * k }; };
  if (typeof lookSwordX === 'function') {
    const sx = lookSwordX; lookSwordX = function (H, T, P) {
      sx(H, T, P); const X = P.lookX; if (!X || !(X.includes('a4nails') || X.includes('a4hook'))) return; const { L, at, q } = seg(H, T); if (L <= 9) return;
      const K = P.lookR, S = K.s, G = K.g, B = Looks.ramp(BRASS), R = Looks.ramp(ROPE);
      if (X.includes('a4nails')) {          // three nails out of the back, bent toward the point, and the holes of those that have gone
        for (const [k, w] of [[0.18, 2.4], [0.44, 1.7], [0.72, 1.0]]) { prPart(); prCap(at(q(k), w), at(q(k) + 1.0, w + 2.4), 0.7, 0.35, B, 0.6); prDot(at(q(k) + 0.8, w + 2.4), B.h); }
        for (const k of [0.27, 0.52, 0.8]) prDot(at(q(k), -0.6), S.d);
      } else {          // the hook: off the back at two thirds, round and down toward the hand; brass at its neck, a line from the grip
        const c = [[0.62, 1.4], [0.68, 4.0], [0.6, 6.4], [0.46, 6.8], [0.36, 5.4]].map(([k, w]) => at(q(k), w));
        prPart(); for (let i = 0; i < c.length - 1; i++) prCap(c[i], c[i + 1], 1.6 - i * 0.3, 1.3 - i * 0.3, S, 0.6); prDot(c[4], S.h); prDot(c[2], S.h); prDot(c[1], S.l);
        prPart(); prCap(at(q(0.55), -2.2), at(q(0.55), 2.2), 1.0, 1.0, B, 0.6); prDot(at(q(0.55), -1.8), B.h);
        const e = at(-2.8, 0.8); prPart(); prChain([e, { x: e.x - 1.6, y: e.y + 3 }, { x: e.x - 0.6, y: e.y + 6 }], [0.7, 0.7, 0.5], R); prDot({ x: e.x - 0.6, y: e.y + 6.4 }, R.h);
      }
    };
  }
  if (typeof lookRapier === 'function') {
    const lr = lookRapier; lookRapier = function (at, L) {
      const X = L.x || []; if (!X.includes('a4ribs') && !X.includes('a4carve')) return lr(at, L);
      const S = Looks.ramp(L.steel), G = Looks.ramp(L.guardC), C = Looks.ramp(L.core), len = L.len, bend = k => Math.sin(k / len * Math.PI) * 0.9;
      if (X.includes('a4ribs')) {
        const P = []; for (let i = 0; i <= 12; i++) P.push(at(1 + (len - 1) * i / 12, bend((len - 1) * i / 12)));
        for (let k = 6; k < len - 4; k += 5) for (const s of [-1, 1]) { const r = 3.6 * (1 - k / len) + 1.4; prPart(); prCap(at(k, bend(k)), at(k - 2.4, bend(k) + s * r), 0.5, 0.25, S, 0.6); prDot(at(k - 2.4, bend(k) + s * r), S.h); }
        prPart(); prChain(P, P.map((_, i) => 1.05 - i * 0.065), S, 0.5); for (let k = 3; k < len - 2; k += 5) prDot(at(k + 1, bend(k + 1)), S.d); prDot(at(len - 0.5, bend(len)), S.h);
        // a tail to keep the hand behind, and one bead of glass
        prPart(); prPoly([at(1.6, 0), at(-0.2, -4.2), at(0.6, -1.2), at(0.6, 1.2), at(-0.2, 4.2)], S, 0.5); prDot(at(0.2, -3.4), S.h); prDot(at(0.2, 3.4), S.h); prPart(); prEll(at(0.6), 1.0, 1.0, C, 0.4); prDot(at(0.8, -0.2), C.h);
        prPart(); prCap(at(-1), at(-3.6), 0.8, 0.7, S, 0.6);
      } else {
        // the blade: its back straight, its belly deepest two thirds of the way out
        const B = [], F2 = []; for (let i = 0; i <= 12; i++) { const u = i / 12; B.push(at(1.8 + (len - 1.8) * u, -0.9 + 0.9 * Math.pow(u, 4))); F2.push(at(1.8 + (len - 1.8) * u, 0.9 + 1.7 * Math.sin(Math.PI * Math.min(1, Math.pow(u, 1.5) * 0.98)) * (u < 0.98 ? 1 : 0.2))); }
        prPart(); prPoly(B.concat(F2.reverse()), S, 0.4); F2.reverse(); for (let i = 1; i < 12; i++) prLine(F2[i], F2[i + 1], S.h, true); prLine(B[1], B[8], S.m, true); prDot(at(len * 0.36, 0), S.h);
        // the fork: two tines curling up either side of the blade
        prPart(); for (const s of [-1, 1]) prChain([at(0.4, 0), at(0.8, s * 2.6), at(3, s * 3.3), at(6.4, s * 2.8)], [0.8, 0.8, 0.7, 0.3], G, 0.6); prDot(at(6.2, -2.8), G.h); prDot(at(6.2, 2.8), G.h);
        prPart(); prEll(at(0.6), 1.3, 1.5, G, 0.5); prDot(at(0.8, -0.4), G.h); prPart(); prCap(at(-0.8), at(-4.2, -0.4), 1.0, 1.2, Looks.ramp(BONE), 0.6); prDot(at(-3.6, -0.6), G.h);
      }
    };
  }
  if (typeof lookBookX === 'function') {
    const bx = lookBookX; lookBookX = function (at, R, L, w, h, lit, open) {
      bx(at, R, L, w, h, lit, open); const X = L.x || [], T = R.gold, RP = Looks.ramp(ROPE), W = Looks.ramp(WINE);
      if (X.includes('a4rope')) { prPart(); prLine(at(-w, h * 0.42), at(w, h * 0.42), RP.m, true); prDot(at(w * 0.7, h * 0.42), RP.h); if (!open) { prPart(); prCap(at(w * 0.7, h * 0.42), at(w * 0.7 + 0.4, h + 2.2), 0.5, 0.4, RP); } }
      if (X.includes('a4anchor') && !open) { prLine(at(0, -h + 1), at(0, 0.8), T.l, true); prLine(at(-1.6, -0.2), at(0, 1), T.l, true); prLine(at(1.6, -0.2), at(0, 1), T.l, true); prDot(at(0, -h + 0.6), T.h); prLine(at(-0.9, -h + 1.8), at(0.9, -h + 1.8), T.m, true); }
      if (X.includes('a4bell') && !open) { prPart(); prPoly([at(-0.6, -1.6), at(0.6, -1.6), at(1.7, 0.9), at(-1.7, 0.9)], T, 0.4); prDot(at(0, 1.5), T.h); prDot(at(-0.4, -0.6), T.h); }
      if (X.includes('a4ribbon')) { prPart(); prCap(at(-w * 0.5, h - 0.4), at(-w * 0.5 - 0.5, h + 3.2), 0.6, 0.5, W, 0.6); prDot(at(-w * 0.5 - 0.5, h + 3.4), W.h); }
    };
  }
  if (typeof lookBow === 'function') {
    const lb = lookBow; lookBow = function (G, B, R, p) {
      const L = Looks.of('archer') || {}, X = L.x || [], add = (a, ...vs) => vs.reduce((o, [v, k]) => ({ x: o.x + v.x * k, y: o.y + v.y * k }), a), mid = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), u = B.u, g = G.handL;
      lb(G, B, R, p); if (!X.includes('a4drift') && !X.includes('a4flukes')) return;
      const W = Looks.ramp(L.wood), T = Looks.ramp(L.tips), S = Looks.ramp(SEA), RP = Looks.ramp(ROPE), limbs = [[B.midA, B.tipA, -1], [B.midB, B.tipB, 1]];
      if (X.includes('a4drift')) limbs.forEach(([m, tip, sd], i) => {
        const d = { x: B.n.x * sd, y: B.n.y * sd };
        prPart(); prCap(mid(m, tip, 0.35), add(mid(m, tip, 0.5), [d, 2.6], [u, 2.2 - i]), 0.9, 0.35, W, 0.6);          // a side twig, snapped off short
        if (!i) { prPart(); prCap(tip, add(tip, [d, 2.8], [u, 1.8]), 0.8, 0.3, W, 0.6); }                              // the fork at the top
        for (const k of [0.35, 0.75]) prDot(mid(g, m, k), W.d); prDot(mid(m, tip, 0.6), W.h);
        const b = add(mid(g, m, 0.8), [u, 1.4]); prPart(); prEll({ x: b.x, y: b.y + 1.4 }, 1.0, 1.1, S, 0.4); prDot({ x: b.x - 0.2, y: b.y + 1 }, S.h);
      });
      else limbs.forEach(([m, tip, sd]) => {
        const d = { x: B.n.x * sd, y: B.n.y * sd }, a1 = add(tip, [d, 0.8], [u, 2.6]), a2 = add(tip, [d, 0.8], [u, -2.6]);
        prPart(); prChain([a1, add(tip, [d, 1.4]), a2], [0.4, 1.3, 0.4], T, 0.6);                                        // an anchor's arm across each end, its two points
        prPart(); prPoly([add(a1, [u, 1.2], [d, -1.6]), a1, add(a1, [d, -1.8], [u, -0.8])], T, 0.5); prPart(); prPoly([add(a2, [u, -1.2], [d, -1.6]), a2, add(a2, [d, -1.8], [u, 0.8])], T, 0.5); prDot(add(tip, [d, 1.6]), T.h);
      });
      if (X.includes('a4flukes')) { prPart(); for (const k of [-1.8, -0.6, 0.6, 1.8]) prDot(add(g, [B.n, k], [u, 1.0]), k > 0 ? RP.l : RP.h); const e = add(g, [B.n, 2.4], [u, 0.6]); prChain([e, { x: e.x + 1.4, y: e.y + 2.6 }, { x: e.x + 0.6, y: e.y + 5 }], [0.6, 0.6, 0.4], RP); }
    };
  }
  if (typeof lookLantern === 'function') {
    const ll = lookLantern; lookLantern = function (G, R, p) {
      ll(G, R, p); const L = Looks.of('healer'); if (!L || (L.cage !== 'a4float' && L.cage !== 'a4pilot')) return;
      const B = Looks.ramp(L.brass), lit = Looks.ramp(L.lamp), W = Looks.ramp(L.wood), g = clamp(p.glow, 0, 1), LR = g > 0.25 ? lit : R.dim, Lp = G.lamp, top = G.top;
      if (L.cage === 'a4float') {
        prPart(); prEll({ x: Lp.x, y: Lp.y + 0.4 }, 3.6, 3.6, lit, 0.2);          // (green glass, whether it is lit or not)
        for (const [a, b, c, d] of [[-3.4, -0.6, 0.6, 3.4], [3.4, -0.6, -0.6, 3.4]]) prLine({ x: Lp.x + a, y: Lp.y + 0.4 + b }, { x: Lp.x + c, y: Lp.y + 0.4 + d }, B.m, true);          // the net round it
        prPart(); prCap({ x: Lp.x, y: Lp.y - 3 }, { x: Lp.x, y: Lp.y - 4.6 }, 0.9, 0.5, B, 0.6); for (const s of [-1, 1]) { prPart(); prCap({ x: Lp.x + s * 0.6, y: Lp.y + 3.8 }, { x: Lp.x + s * 1.4, y: Lp.y + 6 }, 0.5, 0.3, B); }
        for (const [a, b] of [[-1.6, -0.8], [-1.0, -1.6], [-0.2, -1.8]]) prDot({ x: Lp.x + a, y: Lp.y + b }, lit.h);
      } else {
        const RD = Looks.ramp(['#5a0c14', '#c82a34', '#ff7a6a', '#ffd8d0']), GR = Looks.ramp(['#0a4a30', '#1ea868', '#8af0b8', '#e8fff0']);
        prPart(); prPoly([{ x: Lp.x - 3, y: Lp.y - 2.6 }, { x: Lp.x, y: Lp.y - 5.4 }, { x: Lp.x + 3, y: Lp.y - 2.6 }], B, 0.5); prDot({ x: Lp.x, y: Lp.y - 5.6 }, B.h);
        prPart(); prPoly([{ x: Lp.x - 2.4, y: Lp.y - 2.6 }, { x: Lp.x + 2.4, y: Lp.y - 2.6 }, { x: Lp.x + 2.4, y: Lp.y + 2.8 }, { x: Lp.x - 2.4, y: Lp.y + 2.8 }], LR, 0.4);
        for (let i = -1; i <= 2; i++) { prDot({ x: Lp.x - 2.2, y: Lp.y + i }, g > 0.25 ? RD.l : RD.m); prDot({ x: Lp.x + 2.2, y: Lp.y + i }, g > 0.25 ? GR.l : GR.m); }
        prPart(); prCap({ x: Lp.x - 2.8, y: Lp.y + 3 }, { x: Lp.x + 2.8, y: Lp.y + 3 }, 0.8, 0.8, B, 0.6); prDot({ x: Lp.x - 2, y: Lp.y + 2.8 }, B.h); prDot({ x: Lp.x, y: Lp.y }, g > 0.7 ? LR.h : LR.l); prDot({ x: Lp.x, y: Lp.y - 0.8 }, LR.h);
        // the pole goes on past the lamp to a gaff's point, a scrap of signal flag on it
        prPart(); prCap(top, { x: top.x + 0.2, y: top.y - 5.6 }, 0.9, 0.4, W, 0.6); prDot({ x: top.x + 0.2, y: top.y - 6 }, B.h); prPart(); prPoly([{ x: top.x, y: top.y - 5 }, { x: top.x - 4.6, y: top.y - 3.8 + Math.sin((p.sway || 0) * 3) * 0.6 }, { x: top.x, y: top.y - 2.4 }], RD, 0.5); prDot({ x: top.x - 1, y: top.y - 4 }, RD.h);
        prPart(); prCap(top, G.hook, 0.7, 0.6, B, 0.6);
      }
    };
  }
}

// ---------------------------------------------------------------- their pictures in the bags
if (typeof IT_ART !== 'undefined') {
  Object.assign(IT_ART, {
    nail: '.........CC./........CcC/........CC./.......CcC./......CcC../.....CcD.../....CcD..../...CcD...../..CcD....../..CD......./..D........',
    button: '...CCCCC.../..CwwcccC../.CwcccccDC./CwccDcDccDC/CwcccccccDC/CcccDcDccDC/.CcccccDDC./..CccDDDC../...CCCCC...',
    linen: 'CCCCCCCCCC./CwwwwwwwwCC/CwccccccccC/CCCCCCCCCCC/CwwwwwwwwCC/CwccccccccC/CCCCCCCCCCC/CwwwwwwwwCC/CwDDDDDDDDC/CCCCCCCCCCC',
    candle: '.....y...../....yoy..../....yoy..../.....y...../.....D...../...CwwcC.../...CwccC.../...CwccDC../..CCwccDC../.CwwwwcccDC/.CCCCCCCCC.',
    key: '..CCCC...../.CcwwcC..../CcwCCcDC.../CcC..CDC.../CcwCCcDC.../.CccCCCCCC./..CCCCcwwcC/......CCDCC/.......CDC./.......CC..',
    flask: '....bbb..../....bbb..../...sssss.../...s...s.../..sCCCCCs../..sCcwcCs../..sCcccDs../..sCcccDs../..sCCDDCs../...sssss...',
    helm: '...CCCCC.../..CwwcccC../.CwyyyyycC./CCyoooooyCC/CcyoswooyDC/CcyosoooyDC/CCyoooooyCC/.CcyyyyyDC./CCCCCCCCCCC/CwcccccccDC/.CCCCCCCCC.',
    jacket: '..CC...CC../.CcCw.wCcC./CccCwwwCccC/CcCCcwcCCcC/CC.CywyC.CC/C..CcwcC..C/...CywyC.../...CcwcC.../..CcCyCcC../..CcC.CcC../..CC...CC..',
    glassTube: '.......CCC./......CwscC/.....yCsscC/....yoyCCC./...CoyC..../..CwcC...../.yCcC....../yoyC......./CyC......../.C.........',
    a4wreck: '........ww./.......wls./....y.wls../.....wls.../..y.wlss.../...wlss..../.o.wls...../.oolso...../..oo......./.C.oo....../C..........',
    a4hookp: '.........w./........wl./..ss...wl../.s..s.wl.../.s..syl..../.ss.yyy..../...lwy...../..ool....../..Coo....../.C.b......./C..b.......',
    a4fish: '.........w./........w../...w...w.../....w.w.w../..w..w.w.../...w.w.w.../....w.w..../.w.w.w...../..wwC....../.wCCw....../..w........',
    a4carve: '........ww./.......wls./......wlls./.....wlls../....wlls.../...wlls..../y..lls...../.y.yy....../..yyy.y..../.bb..y...../bb.........',
    a4float: '....oo...../...o..o..../.....o...../....CCC..../...CcwcCC../..CoccoccC./..CcococcC./..CccocccC./...CococC../....CCC..../....o.o....',
    a4lamp: '..rr.b...../.rrr.b...../...r.boo.../.....b.o.../.....b.o.../.....boyo../....byyyyy./....bCwwyG./....bCwyyG./....byyyyy./....b......',
    a4bow: '.CCsss...../..s.wCC..../..w...cC.../..w....C.../..w....bb../llllllllwww/..w....bb../..w....C.../..w...cC.../..s.wCC..../.CCsss.....',
  });
  Object.assign(IT_SPECIAL, { wreckblade: 'a4wreck', boathook: 'a4hookp', fishbone: 'a4fish', carvingKnife: 'a4carve', glassFloat: 'a4float', pilotLamp: 'a4lamp', mooringBow: 'a4bow', diverSuit: 'helm', stewardJacket: 'jacket', gullCharm: 'feather', nightCandle: 'candle', spyglass: 'glassTube', shipsBell: 'bell' });
  Object.assign(IT_PAL, { oilskin: ['#8a6a14', '#f0c83a', '#5a440c'], diverSuit: ['#7a4a1c', '#d8964a', '#50300f'], stewardJacket: ['#7a1c30', '#c84a5a', '#501020'], gullCharm: ['#6a7a88', '#f0f6fa', '#48545e'], nightCandle: ['#8a7a58', '#f4e8c8', '#5e523a'], spyglass: ['#7a5a1c', '#e0b04a', '#503a10'], harbourCoat: ['#1c2c50', '#5a7ab8', '#121c36'], shipsBell: ['#8a5e14', '#f0c04a', '#5a3c0a'], glassFloat: ['#1a7a6a', '#8af0d4', '#0e4a40'], pilotLamp: ['#a02430', '#ffd070', '#701420'], mooringBow: ['#2a3850', '#7a90b0', '#1a2436'], shipsLog: ['#1e4450', '#6aa8a8', '#0e2430'], guestBook: ['#6a1a2c', '#c84a58', '#3a0c18'] });
  Object.assign(IT_OWN, { driftglass: ['gem', '#1e8a7a', '#9af0d8', '#105a50'], gullFeather: ['feather', '#7a8894', '#f4f8fa', '#54606a'], saltIron: ['plate', '#4a4a50', '#9a8a84', '#6a3a24'], wreckNail: ['nail', '#3a4a50', '#9ab0b4', '#24302e'], brassButton: ['button', '#8a5e14', '#f0c04a', '#5a3c0a'], goodLinen: ['linen', '#a8a4b8', '#f0eef8', '#c8c4d8'], candleEnd: ['candle', '#a89468', '#f8ecc8', '#7a6a48'], roomKey: ['key', '#8a6a1c', '#f0cc5a', '#5a440c'],
    tarRope: ['coil', '#6a4c30', '#c0966a', '#38261a'], lampOil: ['flask', '#a86a10', '#ffc040', '#6a420a'], fogGlass: ['orb', '#6a7888', '#d4e0ea', '#4a5562'], giantStone: ['stone', '#566470', '#a4b4bc', '#3a464e'] });
}
