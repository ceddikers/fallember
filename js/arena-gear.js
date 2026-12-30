'use strict';
// (docs/plan/86-arena.md, section 7) What the Arena gives: three pieces for each of the first five tournaments, a weapon each and one last card for The Last.
//  - They are relics. They come whole, take embers alone to temper, can't be made, and never drop on the road (own: 'THE ARENA', js/gear.js relicPick).
//  - Every effect belongs to whoever wears the piece, in the Arena and on the road alike, and shows itself when it goes off.
//  - Win a tournament and pick one of its three. Win it again and pick from what's left. With all of them, there are embers instead (ArenaGifts).
// To add a piece: a row in AG_GIFTS and its tournament's list in ArenaGifts.LIST, its mod in FIGHT_MODS, its rule in the first half, what it looks like in the second.
// Loaded after every other gear file, js/armory.js, js/foresee.js and js/followfx.js: it wraps what they wrap. The first half touches no page (tools/arena-gear-check.js).
Object.assign(FIGHT_MODS, {
  agStones: 0,        // Roadbreaker: what one stone fills of a stagger bar
  agFirst: 0,         // Quarry Mail: how much less an attack does the first time it's used on them
  agTwelve: 0,        // Twelve Strokes
  agTwelveMore: 0,    //   how much harder that turn hits (+5)
  agBraid: 0,         // Braided Bow: the share of what the ally before her did
  agNotch: 0,         // Notched Plate: what a clean block takes off that enemy
  agNotchMax: 0,      //   the most it can take off
  agCoin: 0,          // Shot Coin: what one coin adds to the ultimate
  agThread: 0,        // Iron Thread: how many sure critical hits
  agLine: 0,          // White Line Coat: how much sooner the next turn comes
  agLate: 0,          // Late Thunder: every this many clean blocks
  agLight: 0,         // One Light at a Time: what one light adds
  agSuit: 0,          // The Empty Suit: how many hits it takes
  agQuiet: 0,         // Quiet Feet. 1: a turn all clean. 2: a turn without a miss
  agEyes: 0,          // The Book of Eyes: how strong the three come back
  agHand: 0,          // Hand-Me-Down: what whoever goes next gets
  agShadow: 0,        // The Second Shadow: what the shadow does, as a share
  agHalf: 0,          // The Front Half: many cuts, then few, or the other way round
  agPage: 0,          // The Black Page: how strong the written spell comes back
  agEven: 0,          // Even Count
  agEvenMore: 0,      //   how much more the cuts do in all (+5)
  agFar: 0,           // Far Light: the shot after a clean defence, as a share of Loose
  agPillar: 0,        // Standing Light: how many hits a pillar halves
  agFavor: 0,         // One Favor: how hard his cut is, next to the party's best ultimate
});
const AG_STONES = 5, AG_STROKES = 12, AG_COINS = 5, AG_LIGHTS = 5, AG_BOOK = 3, AG_PAGE = 3, AG_MANY = 3;

const AG_GIFTS = {
  // ---- Stone (opens after area 1)
  roadbreaker: { name: 'Roadbreaker', slot: 'weapon', rar: 4, stat: { str: 26, crit: 8 }, embers: 200,
    fx: { agStones: 0.05 }, text: "A CLEAN block adds a stone to the blade, up to 5. The next damaging skill throws all stones. Each stone fills 5% of a stagger bar.",
    fx5: { agStones: 0.08 }, text5: "A CLEAN block adds a stone to the blade, up to 5. The next damaging skill throws all stones. Each stone fills 8% of a stagger bar." },
  quarryMail: { name: 'Quarry Mail', slot: 'armor', rar: 4, stat: { hp: 160, def: 18, res: 14 }, embers: 200,
    fx: { agFirst: 0.3 }, text: "Each enemy's first use of a move against the wearer deals 30% less damage.",
    fx5: { agFirst: 0.45 }, text5: "Each enemy's first use of a move against the wearer deals 45% less damage." },
  twelveStrokes: { name: 'Twelve Strokes', slot: 'charm', rar: 4, stat: { spd: 4, crit: 3 }, embers: 200,
    fx: { agTwelve: 1 }, text: "After 12 CLEAN presses or blocks, the bell rings and the wearer acts next. A miss resets the count.",
    fx5: { agTwelve: 1, agTwelveMore: 0.25 }, text5: "After 12 CLEAN presses or blocks, the bell rings and the wearer acts next. The wearer's next attack deals 25% more damage. A miss resets the count." },
  // ---- Fire (after area 2)
  braidedBow: { name: 'Braided Bow', slot: 'weapon', who: 'archer', rar: 4, stat: { str: 36, crit: 8 }, embers: 260,
    fx: { agBraid: 0.2 }, text: "Tess's first shot each turn adds 20% of the previous ally's damage.",
    fx5: { agBraid: 0.28 }, text5: "Tess's first shot each turn adds 28% of the previous ally's damage." },
  notchedPlate: { name: 'Notched Plate', slot: 'armor', rar: 4, stat: { hp: 170, def: 24 }, embers: 260,
    fx: { agNotch: 0.04, agNotchMax: 0.3 }, text: "Each CLEAN block reduces the attacker's damage to the wearer by 4%, up to 30%, until the fight ends.",
    fx5: { agNotch: 0.05, agNotchMax: 0.4 }, text5: "Each CLEAN block reduces the attacker's damage to the wearer by 5%, up to 40%, until the fight ends." },
  shotCoin: { name: 'Shot Coin', slot: 'charm', rar: 4, stat: { crit: 7, cdmg: 10 }, embers: 260,
    fx: { agCoin: 0.08 }, text: "Each critical hit tosses a coin in the air, up to 5. The wearer's ultimate spends all the coins for 8% more power per coin.",
    fx5: { agCoin: 0.11 }, text5: "Each critical hit tosses a coin in the air, up to 5. The wearer's ultimate spends all the coins for 11% more power per coin." },
  // ---- Sky (after area 3)
  ironThread: { name: 'Iron Thread', slot: 'weapon', who: 'duelist', rar: 4, stat: { str: 37, crit: 8 }, embers: 300,
    fx: { agThread: 1 }, text: "If the previous ally got all CLEAN presses, Simon's first hit is a critical hit.",
    fx5: { agThread: 2 }, text5: "If the previous ally got all CLEAN presses, Simon's first 2 hits are critical hits." },
  whiteLineCoat: { name: 'White Line Coat', slot: 'armor', rar: 4, stat: { hp: 220, def: 26, res: 14 }, embers: 300,
    fx: { agLine: 0.2 }, text: "Immune to Slow and pushback. Block every hit CLEAN to act 20% of a turn sooner.",
    fx5: { agLine: 0.3 }, text5: "Immune to Slow and pushback. Block every hit CLEAN to act 30% of a turn sooner." },
  lateThunder: { name: 'Late Thunder', slot: 'charm', rar: 4, stat: { str: 12, mag: 12 }, embers: 300,
    fx: { agLate: 4 }, text: "Every 4th CLEAN block calls down lightning on the attacker at the start of its next turn. The lightning hits as hard as a counter.",
    fx5: { agLate: 3 }, text5: "Every 3rd CLEAN block calls down lightning on the attacker at the start of its next turn. The lightning hits as hard as a counter." },
  // ---- Salt (after area 4)
  oneLight: { name: 'One Light at a Time', slot: 'weapon', who: 'healer', rar: 4, stat: { mag: 36, hp: 110 }, embers: 340,
    fx: { agLight: 0.06 }, text: "Gain a light each turn, up to 5. Each adds 6% to damage, healing and shields. Lose all lights on swap.",
    fx5: { agLight: 0.08 }, text5: "Gain a light each turn, up to 5. Each adds 8% to damage, healing and shields. Lose all lights on swap." },
  emptySuit: { name: 'The Empty Suit', slot: 'armor', rar: 4, stat: { hp: 320, def: 32 }, embers: 340,
    fx: { agSuit: 3 }, text: "When the wearer falls, the suit stays standing. The suit takes the next 3 hits for the party.",
    fx5: { agSuit: 5 }, text5: "When the wearer falls, the suit stays standing. The suit takes the next 5 hits for the party." },
  quietFeet: { name: 'Quiet Feet', slot: 'charm', rar: 4, stat: { str: 20, mag: 20 }, embers: 340,
    fx: { agQuiet: 1 }, text: "After a turn with every press CLEAN, attacks aimed at the wearer go to an ally instead until the wearer's next turn.",
    fx5: { agQuiet: 2 }, text5: "After a turn without a missed press, attacks aimed at the wearer go to an ally instead until the wearer's next turn." },
  // ---- Glass (after area 5)
  bookOfEyes: { name: 'The Book of Eyes', slot: 'weapon', who: 'mage', rar: 4, stat: { mag: 46, res: 14 }, embers: 380,
    fx: { agEyes: 0.25 }, text: "Every 4th spell repeats the previous 3 at 25% power. Wisp Bolts and ultimates do not count.",
    fx5: { agEyes: 0.35 }, text5: "Every 4th spell repeats the previous 3 at 35% power. Wisp Bolts and ultimates do not count." },
  handMeDown: { name: 'Hand-Me-Down', slot: 'armor', rar: 4, stat: { hp: 380, def: 30, res: 14 }, embers: 380,
    fx: { agHand: 0.2 }, text: "Block every hit of an attack CLEAN. The next ally to act gains 20% power for that turn.",
    fx5: { agHand: 0.3 }, text5: "Block every hit of an attack CLEAN. The next ally to act gains 30% power for that turn." },
  secondShadow: { name: 'The Second Shadow', slot: 'charm', rar: 4, stat: { str: 20, mag: 20, hp: 140 }, embers: 380,
    fx: { agShadow: 0.2 }, text: "Below half HP, the wearer's shadow repeats each attack at 20% power.",
    fx5: { agShadow: 0.3 }, text5: "Below half HP, the wearer's shadow repeats each attack at 30% power." },
  // ---- The Last (after area 6)
  frontHalf: { name: 'The Front Half', slot: 'weapon', rar: 5, stat: { str: 54, crit: 12 }, embers: 700,
    fx: { agHalf: 0.4 }, text: "Alternate skills that hit once or twice with skills that hit 3 or more times. Each switch adds 40% damage.",
    fx5: { agHalf: 0.55 }, text5: "Alternate skills that hit once or twice with skills that hit 3 or more times. Each switch adds 55% damage." },
  blackPage: { name: 'The Black Page', slot: 'weapon', who: 'mage', rar: 5, stat: { mag: 58, res: 22 }, embers: 700,
    fx: { agPage: 0.5 }, text: "Records the first spell Sophie spends Focus on. Repeats it for free every 3rd turn at 50% power. Brace to record a new spell.",
    fx5: { agPage: 0.7 }, text5: "Records the first spell Sophie spends Focus on. Repeats it for free every 3rd turn at 70% power. Brace to record a new spell." },
  evenCount: { name: 'Even Count', slot: 'weapon', who: 'duelist', rar: 5, stat: { str: 54, crit: 12 }, embers: 700,
    fx: { agEven: 1 }, text: "Block every hit CLEAN to counter with one cut and one Mark per hit. Together the cuts deal normal counter damage.",
    fx5: { agEven: 1, agEvenMore: 0.25 }, text5: "Block every hit CLEAN to counter with one cut and one Mark per hit. Together the cuts deal 125% of normal counter damage." },
  farLight: { name: 'Far Light', slot: 'weapon', who: 'archer', rar: 5, stat: { str: 55, crit: 10 }, embers: 700,
    fx: { agFar: 0.8 }, text: "If every block and dodge is CLEAN, Tess shoots back for 80% of Loose's damage, even from the bench.",
    fx5: { agFar: 1.1 }, text5: "If every block and dodge is CLEAN, Tess shoots back for 110% of Loose's damage, even from the bench." },
  standingLight: { name: 'Standing Light', slot: 'weapon', who: 'healer', rar: 5, stat: { mag: 56, hp: 160 }, embers: 700,
    fx: { agPillar: 1 }, text: "Songs give a pillar to the lowest-HP ally without one. It halves the damage from the next hit.",
    fx5: { agPillar: 2 }, text5: "Songs give a pillar to the lowest-HP ally without one. It halves the damage from the next 2 hits." },
  // the last one of all: it isn't offered until the other five are theirs (last)
  oneFavor: { name: 'One Favor', slot: 'charm', rar: 5, stat: { str: 24, mag: 24, hp: 170 }, embers: 700, last: true,
    fx: { agFavor: 1 }, text: "Once per run, call ??? on the wearer's turn. He hits all enemies as hard as the party's best ultimate. They all miss their next turn.",
    fx5: { agFavor: 1.4 }, text5: "Once per run, call ??? on the wearer's turn. He hits all enemies for 140% of the party's best ultimate damage and makes each miss its next turn." },
};
for (const id in AG_GIFTS) {
  const G = Object.assign(AG_GIFTS[id], { relic: true, own: 'THE ARENA' }); GEAR[id] = G;
  if (typeof NEW_WEAPONS !== 'undefined' && G.slot === 'weapon') NEW_WEAPONS[id] = G;
  if (typeof ITEMS !== 'undefined') ITEMS['relic_' + id] = { name: 'Relic: ' + G.name, rar: G.rar, kind: 'relic', gear: id };
}

// ---------------------------------------------------------------- who has what, and what a win brings
const ArenaGifts = {
  LIST: {
    stone: ['roadbreaker', 'quarryMail', 'twelveStrokes'], fire: ['braidedBow', 'notchedPlate', 'shotCoin'], sky: ['ironThread', 'whiteLineCoat', 'lateThunder'],
    salt: ['oneLight', 'emptySuit', 'quietFeet'], glass: ['bookOfEyes', 'handMeDown', 'secondShadow'], last: ['frontHalf', 'blackPage', 'evenCount', 'farLight', 'standingLight', 'oneFavor'],
  },
  EMBERS: { stone: 300, fire: 450, sky: 600, salt: 800, glass: 1000, last: 1500 },          // what a win brings once there is nothing left to pick
  tour: T => (T && T.id) || T,
  of(T) { return (ArenaGifts.LIST[ArenaGifts.tour(T)] || []).filter(id => GEAR[id]); },
  has(id) { return typeof Bank !== 'undefined' && !!Bank.gear && Bank.gear.some(p => p.id === id); },
  offer(T) { const L = ArenaGifts.of(T).filter(id => !ArenaGifts.has(id)); return L.filter(id => !GEAR[id].last || L.length === 1).slice(0, 3); },
  receipt(T, n) {
    const R = Bank.story.arenaClaim;
    return R && R.id === T.id && R.n === n ? R : null;
  },
  take(T, gift, n) {
    const P = ArenaBook.get().pendingPrize, R = this.receipt(T, n);
    if (!P || P.id !== T.id || P.n !== n || (R && R.gift !== gift)) return false;
    if (!R) {
      if (gift ? !P.gifts.includes(gift) || !this.of(T).includes(gift) || this.has(gift) : P.gifts.length || this.offer(T).length) return false;
      const key = 'relic_' + gift, old = Bank.story.arenaClaim, had = Bank.story.had?.[key];
      const uid = Bank.uid, count = Bank.gear.length, embers = Bank.embers;
      if (gift) Bank.add(key, 1); else Bank.embers += this.embers(T);
      Bank.story.arenaClaim = { id: T.id, n, gift };
      if (Bank.save() === false) {
        Bank.story.arenaClaim = old;
        Bank.uid = uid; Bank.gear.length = count; Bank.embers = embers;
        if (gift && !had && Bank.story.had) delete Bank.story.had[key];
        return false;
      }
    }
    return ArenaBook.put(d => {
      if (d.pendingPrize?.id !== T.id || d.pendingPrize.n !== n) return false;
      if (gift) d.gifts[gift] = T.id;
      delete d.pendingPrize;
    });
  },
  embers(T) { return ArenaGifts.of(T).length && !ArenaGifts.offer(T).length ? ArenaGifts.EMBERS[ArenaGifts.tour(T)] || 0 : 0; },
};

// ---------------------------------------------------------------- One Favor: ??? himself, for one cut
// Whoever wears it gives up their turn for him. Nothing they fight can dodge it or block it, and it is as hard as the best ultimate anybody in the party
// has, done clean: the number the menu shows for it (js/foresee.js). Then every enemy loses its next turn, whatever it can't be Stunned by (u.agLose; the
// status is there to be seen, and for the turn order). T: when his blade goes home, seconds after he is called, and how long until the next turn.
const ArenaFavor = {
  T: { hit: 5.7, end: 1.3 },
  run: F => (typeof App !== 'undefined' && App.runKind && typeof Run !== 'undefined' && Run.s && !(F.def && F.def.arena && F.def.arena.practice) ? Run.s : null),
  party: F => F.units.concat(F.bench || []).filter(u => u.side === 'hero'),
  foes: F => F.living('enemy').filter(e => !e.off),
  him: F => F.living('enemy').some(e => (KITS[e.kind] || {}).art === 'nobody' || /^nobody/.test(e.kind)),
  worn: F => !!(F && F.turn && F.turn.side === 'hero' && F.turn.mods && F.turn.mods.agFavor),
  spent(F) { const s = ArenaFavor.run(F); return !!(F.agFavored || s && s.agFavor); },
  can: F => ArenaFavor.worn(F) && F.phase === 'menu' && !F.over && !ArenaFavor.spent(F) && !ArenaFavor.him(F) && ArenaFavor.foes(F).length > 0,
  best(F, o) { let n = 0; for (const h of ArenaFavor.party(F)) { const m = KITS[h.kind].ult && MOVES[KITS[h.kind].ult]; if (m) n = Math.max(n, typeof foreseeDamage === 'function' ? foreseeDamage(F, h, o, m) : fightDamage(h, o, { str: 8 }, null, 1, F.K)); } return n; },
  dmg: (F, u, o) => Math.max(1, Math.round(ArenaFavor.best(F, o) * u.mods.agFavor)),
};
MOVES.oneFavor = { name: 'One Favor', who: 'hero', ranged: true, all: true, noCut: true, delay: 1, agFavor: true, hint: 'Let ??? take this turn. One cut hits all enemies and makes each miss its next turn. No timing needed. Once per run.', prompt: () => '', lead: [], blows: [{ at: ArenaFavor.T.hit, input: 'auto', beat: true, keys: [] }], tail: [], end: ArenaFavor.T.end };
if (typeof FX !== 'undefined') { FX.agFavor = { bad: true, n: 1, lose: true, noCure: true }; FX_BUSY.push('agFavor'); }
if (typeof FX_LOST_WORD !== 'undefined') FX_LOST_WORD.agFavor = 'LOST TURN';
{
  const mf0 = makeFight; makeFight = function () {
    const F = mf0.apply(this, arguments), ch0 = F.choose;
    F.choose = c => {
      if (!c || c.cmd !== 'favor') return ch0.call(F, c); if (!ArenaFavor.can(F)) return false;
      const u = F.turn, s = ArenaFavor.run(F), first = F.firstTry; F.agFavored = true; if (s) s.agFavor = 1; F.inputs.push([F.t, 'favor']);
      F.firstTry = null; try { fightStart(F, u, 'oneFavor', ArenaFavor.foes(F).reduce((b, q) => (Math.abs(q.x - u.x) < Math.abs(b.x - u.x) ? q : b))); } finally { F.firstTry = first; }          // (nothing to press, so no easier timing the first time)
      return true;
    };
    return F;
  };
}
// Auto-battle keeps him for a boss at the end of an act or a tournament, or for when somebody is about to go down
if (typeof autoOptions === 'function') {
  const late = F => { const A = F.def && F.def.arena, s = ArenaFavor.run(F); if (A) return A.practice || typeof arRounds !== 'function' || typeof arT !== 'function' || A.i >= arRounds(arT(A.T)).length - 1; return !s || !s.act || s.act % 3 === 0; };
  const ao0 = autoOptions; autoOptions = function (F) {
    const out = ao0.apply(this, arguments); if (!ArenaFavor.can(F)) return out;
    const E = ArenaFavor.foes(F), H = F.living('hero'), boss = E.some(e => KITS[e.kind].boss || e.bossy), low = H.some(h => h.hp < h.hpMax * 0.35) || F.units.some(h => h.side === 'hero' && h.down); if (!boss || !(late(F) || low)) return out;
    const est = E.reduce((n, e) => n + Math.min(e.hp, ArenaFavor.dmg(F, F.turn, e)), 0), left = E.reduce((n, e) => n + e.hp, 0); if (left < est * 0.5) return out;
    out.push({ cmd: 'favor', target: E[0].id, v: est + E.reduce((n, e) => n + autoHit(F, e, F.turn) * H.length * 0.5, 0) }); out.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0)); return out;
  };
}

// ---------------------------------------------------------------- the rules
FOLLOW.farLight = { hit: 0.14, wait: 0.34, len: 0.3 };          // (Far Light: a follow-up of hers, js/engine.js FOLLOW)
{
  const M = (u, k) => (u && u.side === 'hero' && u.mods && u.mods[k]) || 0, clean = b => b.grade === 'clean', missed = b => b.grade === 'miss' || b.grade === 'wrong';
  const hurts = d => !!(d.str || d.mag) && !d.beat, nHits = m => (m.blows || []).filter(hurts).length, isSkill = m => !!m.cost && !m.ult && !m.pair, isSpell = m => m.kind === 'cast' && !m.ult && !m.pair;
  const stand = (F, o) => (o && !o.down && !o.off ? o : F.living('enemy').find(e => !e.off && !e.passive) || F.living('enemy')[0] || null);
  const allOf = F => F.units.concat(F.bench || []).filter(u => u.side === 'hero');
  // the last enemy fell to something of ours outside a move of anybody's
  const won = F => { if (F.over || F.living('enemy').length) return; fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); };
  // the next turn waits until this has played out: s, seconds from now
  const hold = (F, s) => { F.agTill = Math.max(F.agTill || 0, F.t + s); };
  // a hit of a piece's own on an enemy
  const extra = (F, o, n) => { const r = sigHit(F, o, n); return { unit: o, dmg: r.dmg, killed: r.killed }; };
  // as hard as a counter of theirs after one blow (js/engine.js, fightResolve)
  const counterOf = (F, h, e) => { const K = KITS[h.kind], Q = modsOf(F, h); return fightDamage(h, e, K.counterMag ? { mag: K.counterMag } : { str: K.counter || 0 }, null, Q.counterMul * critMul(h) * (e.broken ? Q.breakMult : 1) * upTeam(F, h) * upOn(F, h, e), F.K); };
  // an enemy's stagger bar is full: all that a break of theirs does (js/engine.js, fightResolve)
  const breakIt = (F, o, by) => {
    const Q = modsOf(F, by); o.broken = true; o.skip = true; o.stance = null; inkBroken(F, o); upBroke(F, o, by); if (F.mods.starFall) (F.nmBroke = F.nmBroke || []).push({ u: o, by }); fightOdBreak(F, o, by);
    if (Q.breakFocus) { fightGain(by, Q.breakFocus); fightBoon(F, by, 'breakFocus'); } if (F.mods.brokeMore) o.skip = 1 + F.mods.brokeMore; if (Q.breakMarks && o.marks) o.marks = Math.min(F.units.reduce((n, q) => Math.max(n, q.markMax || 0), 0), o.marks * 2);
  };
  const barOpen = o => !!o && o.side === 'enemy' && !!o.stagMax && !o.broken && !o.down && !o.off;

  // What a fighter has on top of their own strength for now: her lights, what was handed down, the coins shot at the start of an ultimate. It goes into their
  // STR and MAG, so their heals, shields, counters and the numbers in the menu have it too
  const power = u => {
    const B = u.agAdd || (u.agAdd = { str: 0, mag: 0 }), s = u.st.str - B.str, m = u.st.mag - B.mag;
    const k = (1 + (u.agLit || 0) * M(u, 'agLight')) * (1 + (u.agLent || 0)) * (1 + (u.agShot || 0)) - 1;
    B.str = Math.round(s * k); B.mag = Math.round(m * k); u.st.str = s + B.str; u.st.mag = m + B.mag;
  };
  const coin = (F, u) => { if (!M(u, 'agCoin') || (u.agCoins || 0) >= AG_COINS) return; u.agCoins = (u.agCoins || 0) + 1; fightEmit(F, 'agCoin', { unit: u, n: u.agCoins }); if (u.agCoins >= AG_COINS) fightBoon(F, u, 'agCoin'); };

  // ---- a move starts
  const fs0 = fightStart; fightStart = function (F, u, id, t) {
    const m = MOVES[id];
    // Quiet Feet: picked before the wind-up, so the enemy walks up to the right one from the start. Not a move for everybody, or one made for one of them
    if (u.side === 'enemy' && t && t.side === 'hero' && t.agHush && !m.spread && !m.aimAt && !m.aimKind && !m.seal && nHits(m)) {
      let L = F.living('hero').filter(h => h !== t && !h.off && !h.agHush); if (F.reach) L = F.reach(u, id, L);
      if (L.length) { const was = t; t = L[Math.floor(makeRng((Math.imul(F.seed, 2654435761) ^ Math.imul(F.stats.turns + 13, 40503)) >>> 0)() * L.length)]; fightEmit(F, 'agPast', { unit: was, to: t, by: u }); fightBoon(F, was, 'agQuiet'); }
    }
    if (u.side === 'hero' && m && m.ult && u.agCoins) { u.agShot = M(u, 'agCoin') * u.agCoins; power(u); }          // (Shot Coin: before anything of the ultimate is worked out)
    const r = fs0.call(this, F, u, id, t), a = F.act; if (u.side !== 'hero' || !a || a.id !== id) return r;
    if (m.ult && u.agShot) { fightEmit(F, 'agShoot', { unit: u, n: u.agCoins, act: a }); fightBoon(F, u, 'agCoin'); u.agCoins = 0; }
    if (u.agRung && nHits(m)) { a.agMore = u.agRung; u.agRung = 0; }
    if (!m.ally && nHits(m)) {
      if (M(u, 'agThread') && F.agClean && F.agClean.ok && F.agClean.u !== u) { a.agSure = M(u, 'agThread'); fightBoon(F, u, 'agThread'); fightEmit(F, 'agThread', { unit: u, from: F.agClean.u }); }
      if (M(u, 'agHalf') && isSkill(m)) { a.agKind = nHits(m) >= AG_MANY ? 'many' : 'few'; if (u.agKind && u.agKind !== a.agKind) { a.agHalfOn = M(u, 'agHalf'); fightBoon(F, u, 'agHalf'); fightEmit(F, 'agHalf', { unit: u, kind: a.agKind }); } }
    }
    return r;
  };

  // ---- how hard a blow of theirs lands
  const tw0 = twBoost; twBoost = function (F, a, b, beat) {
    const k = tw0.apply(this, arguments); if (a.actor.side !== 'hero' || beat || a.counter || !hurts(b.def)) return k;
    return k * (1 + (a.agMore || 0)) * (1 + (a.agHalfOn || 0));
  };

  // ---- an enemy's hit on one of them, as it's judged
  const cg0 = cqGuarded; cqGuarded = function (F, a, b, dmg, g) {
    dmg = cg0.apply(this, arguments); const t = a.target, e = a.actor; if (!(dmg > 0) || !t || t.side !== 'hero' || t.down || e.side !== 'enemy') return dmg;
    const S = F.agSuit;          // the Empty Suit steps in: nothing of the hit reaches them (sidestep: no Slow or status of it either)
    if (S && S.n > 0 && S.u.down) { S.n--; b.sidestep = b.agSuit = true; fightEmit(F, 'agSuitHit', { unit: t, suit: S.u, by: e, n: S.n }); return 0; }
    let k = 1; const was = dmg;
    if (M(t, 'agFirst') && !(t.agSeen && t.agSeen[e.id + ':' + a.id])) { k *= 1 - M(t, 'agFirst'); fightEmit(F, 'agQuarry', { unit: t, by: e }); fightBoonOnce(F, a, t, 'agFirst'); }
    const no = t.agNo && t.agNo[e.id]; if (no && M(t, 'agNotch')) { k *= 1 - Math.min(M(t, 'agNotchMax'), M(t, 'agNotch') * no); fightBoonOnce(F, a, t, 'agNotch'); }
    if (t.agPil > 0) { k *= 0.5; t.agPil--; fightEmit(F, 'agPillarHit', { unit: t, n: t.agPil }); }
    if (k === 1) return dmg; dmg = Math.max(1, Math.round(dmg * k)); b.agLess = was - dmg; return dmg;
  };

  // ---- a blow lands
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    if (a.move.agFavor) return favor(F, a, b);
    const foe = a.actor.side === 'enemy', T0 = b.tgt || a.target, d0 = b.def, veil0 = a.veilShot, line = foe ? allOf(F).filter(h => M(h, 'agLine')).map(h => [h, h.next, h.slow]) : null; let sure = false, r;
    if (foe) { if (T0 && d0.slow && M(T0, 'agLine')) b.def = Object.assign({}, d0, { slow: 0 }); }          // (White Line Coat)
    else if (a.agSure > 0 && hurts(d0)) { a.agSure--; sure = a.veilShot = true; }          // (Iron Thread)
    try { r = fr0.apply(this, arguments); } finally { b.def = d0; if (sure) a.veilShot = veil0; }
    if (line) for (const [h, n, s] of line) { if (h.next > n && h !== F.turn) { h.next = n; fightBoonOnce(F, a, h, 'agLine'); } if (h.slow && !s) { h.slow = 0; fightBoonOnce(F, a, h, 'agLine'); } }          // (what an enemy's own rules do to a turn, too)
    let L = null; for (let i = F.events.length - 1; i >= 0 && !L; i--) if (F.events[i].type === 'land' && F.events[i].blow === b) L = F.events[i];
    if (foe) blocked(F, a, b, b.struckU || T0, L); else if (a.actor.side === 'hero') struck(F, a, b, b.struckU || T0, L);
    return r;
  };
  // One Favor: the blade goes home, and all of them are cut at once. (What each of them takes is worked out before any of it is taken)
  const favor = (F, a, b) => {
    const u = a.actor, L = ArenaFavor.foes(F).map(o => [o, ArenaFavor.dmg(F, u, o)]); b.grade = 'clean'; a.bi = a.blows.length; a.done = true; a.lastL = b.L; a.endT = b.L + a.move.end; if (!L.length) return;
    const hits = L.map(([o, n]) => { const h = extra(F, o, n); if (!o.down) { o.agLose = true; (o.fx = o.fx || {}).agFavor = { n: 1, by: u.id, at: F.t }; } return h; });
    fightEmit(F, 'agFavorHit', { unit: hits[0].unit, from: u, hits, act: a });
  };
  // Twelve Strokes: one more clean one, or a miss
  const stroke = (F, u, g) => {
    if (!M(u, 'agTwelve') || u.agBell) return; if (g === 'miss' || g === 'wrong') { if (u.agStroke) fightEmit(F, 'agStroke', { unit: u, n: 0 }); u.agStroke = 0; return; } if (g !== 'clean') return;
    u.agStroke = (u.agStroke || 0) + 1; fightEmit(F, 'agStroke', { unit: u, n: u.agStroke });
    if (u.agStroke >= AG_STROKES) { u.agStroke = 0; u.agBell = true; }          // (the bell rings when the move is over: during it the camera is somewhere else)
  };
  function blocked(F, a, b, T, L) {
    const e = a.actor; if (!T || T.side !== 'hero') return; const ok = clean(b) && b.key === 'act' && !b.copyTook, A = a.agApp || (a.agApp = new Map()), q = A.get(T) || { n: 0, ok: true }; A.set(T, q);
    if (b.agSuit && !clean(b)) return;          // (the suit took it: nobody was hit)
    if (hurts(b.def)) { q.n++; if (!ok) q.ok = false; } if (b.input !== 'auto') stroke(F, T, b.grade);
    if (ok) {
      if (M(T, 'agStones') && (T.agSt || 0) < AG_STONES) { T.agSt = (T.agSt || 0) + 1; fightEmit(F, 'agStone', { unit: T, n: T.agSt }); }
      if (M(T, 'agNotch')) { const N = T.agNo || (T.agNo = {}), n0 = N[e.id] || 0; if (M(T, 'agNotch') * n0 < M(T, 'agNotchMax')) { N[e.id] = n0 + 1; fightEmit(F, 'agNotch', { unit: T, by: e, n: n0 + 1 }); } }
      if (M(T, 'agLate')) { T.agTh = (T.agTh || 0) + 1; if (T.agTh >= M(T, 'agLate')) { T.agTh = 0; (e.agBolt = e.agBolt || []).push(T); fightEmit(F, 'agCloud', { unit: e, from: T }); fightBoon(F, T, 'agLate'); } }
    }
    const back = L && L.counter > 0 ? L.party || [{ unit: T, dmg: L.counter }] : [];
    for (const p of back) {
      coin(F, p.unit);          // (a counter is a critical hit)
      if (!M(p.unit, 'agEven') || a.agCut || !a.blows.every(z => clean(z) && z.key === 'act')) continue;          // Even Count: the same counter, cut up. (a.agCut: there is one of him)
      a.agCut = true; const n = Math.max(1, a.blows.length), more = M(p.unit, 'agEvenMore') ? extra(F, e, p.dmg * M(p.unit, 'agEvenMore')).dmg : 0; GearPassives.mark(e, p.unit, n, 0);
      fightEmit(F, 'agCuts', { unit: e, from: p.unit, n, dmg: p.dmg + more, more, party: !!L.party }); fightBoon(F, p.unit, 'agEven');
    }
  }
  function struck(F, a, b, T, L) {
    const u = a.actor, m = a.move, mine = !(b.def.partner && a.partner), hit = [];
    if (b.input !== 'auto') stroke(F, u, b.grade);
    if (T && T.side === 'enemy' && b.dmg > 0) { hit.push([T, b.dmg]); if (b.crit && !m.ult) coin(F, mine ? u : a.partner); } if (L) for (const s of L.splash || []) if (s.dmg > 0) hit.push([s.unit, s.dmg]);
    const D = a.agD || (a.agD = new Map()), H = a.agH || (a.agH = new Map());
    for (const [o, d] of hit) { a.agAll = (a.agAll || 0) + d; if (mine) D.set(o, (D.get(o) || 0) + d); }
    if (L) { if (L.heal > 0 && T && T.side === 'hero') H.set(T, (H.get(T) || 0) + L.heal); for (const h of L.heals || []) if (h.heal > 0) H.set(h.unit, (H.get(h.unit) || 0) + h.heal); if (L.ward > 0) a.agW = L.ward; }
    // Braided Bow: the first arrow that goes in takes a share of the last ally's turn in with it
    if (hit.length && mine && M(u, 'agBraid') && !a.agTied && F.agDid && F.agDid.u !== u && F.agDid.n > 0) {
      a.agTied = true; const to = stand(F, hit[0][0]), n = Math.round(F.agDid.n * M(u, 'agBraid'));
      if (to && n > 0) { fightEmit(F, 'agBraid', Object.assign({ from: u, by: F.agDid.u, blow: b }, extra(F, to, n))); fightBoon(F, u, 'agBraid'); }
    }
    // Roadbreaker: the last hit of the skill shakes them loose, and they go in one after another. What finds no bar to fill stays on the sword
    if (a.done && u.agSt > 0 && M(u, 'agStones') && isSkill(m) && !m.ally && !a.agThrew && D.size) {
      const near = [...D].sort((p, q) => q[1] - p[1]).map(q => q[0]).concat(F.living('enemy')), hits = [];
      while (u.agSt > 0) {
        const o = near.find(barOpen); if (!o) break; u.agSt--; const h = { unit: o, broke: false }; o.stag = Math.min(o.stagMax, o.stag + o.stagMax * M(u, 'agStones'));
        if (o.stag >= o.stagMax - 1e-6) { o.stag = o.stagMax; h.broke = true; breakIt(F, o, u); } hits.push(h);
      }
      if (hits.length) { a.agThrew = true; fightEmit(F, 'agThrow', { unit: hits[0].unit, from: u, hits }); fightBoon(F, u, 'agStones'); hold(F, 0.25 + hits.length * 0.1 + 0.35); }
    }
  }

  // ---- a move is over
  const allClean = a => { if (a.pc) return typeof pcGrade === 'function' && pcGrade(a.pc) === 'clean'; const P = fightPresses(a); return P.length > 0 && P.every(clean); };
  const noMissed = a => { if (a.pc) return allClean(a); const P = fightPresses(a); return P.length > 0 && !P.some(b => !b.grade || missed(b)); };
  const ua0 = upActEnd; upActEnd = function (F) {
    const r = ua0.apply(this, arguments), a = F.lastAct; if (a && a.actor && !a.agEnd) { a.agEnd = true; if (a.actor.side === 'enemy') foeOver(F, a); else if (!a.counter) heroOver(F, a); }
    for (const h of F.living('hero')) if (h.agBell) { h.agBell = false; h.next = F.now - 1e-6; h.agRung = M(h, 'agTwelveMore'); fightEmit(F, 'agBell', { unit: h }); fightBoon(F, h, 'agTwelve'); hold(F, 0.6); }          // (Twelve Strokes: they go next, before anyone whose turn is due as well)
    const left = (F.agTill || 0) - F.t; if (left > 0) F.followWait = Math.max(F.followWait || 0, left);
    return r;
  };
  function foeOver(F, a) {
    const e = a.actor;
    for (const [h, q] of a.agApp || []) {
      if (M(h, 'agFirst')) (h.agSeen = h.agSeen || {})[e.id + ':' + a.id] = true;
      if (h.down || !q.n || !q.ok) continue;
      const k = M(h, 'agLine'); if (k) { h.next = Math.max(F.now, h.next - (100 / h.spd) * k); fightEmit(F, 'agSoon', { unit: h }); fightBoon(F, h, 'agLine'); }
      if (M(h, 'agHand')) { F.agHandK = M(h, 'agHand'); F.agHandBy = h; fightEmit(F, 'agHandOff', { unit: h }); fightBoon(F, h, 'agHand'); }
    }
    // Far Light: nobody missed anything, so she shoots, from wherever she is
    const w = allOf(F).find(q => M(q, 'agFar')); if (!w || !fuAble(w) || a.pc || !allClean(a) || !F.living('enemy').length) return;
    const t = stand(F, e); if (t) { followHit(F, 'farLight', w, t, { str: LOOSE_STR * M(w, 'agFar') }, 0.32, { back: true }); fightBoon(F, w, 'agFar'); }
  }
  function heroOver(F, a) {
    const u = a.actor, m = a.move, ok = allClean(a), D = a.agD || new Map(), H = a.agH || new Map(); F.agClean = { u, ok }; F.agDid = { u, n: a.agAll || 0 };
    if (u.agLent || u.agShot) { u.agLent = u.agShot = 0; power(u); } if (a.agKind) u.agKind = a.agKind; if (a.pc) stroke(F, u, ok ? 'clean' : 'good');
    if (u.down) return;
    if (M(u, 'agQuiet') && (M(u, 'agQuiet') > 1 ? noMissed(a) : ok) && F.living('hero').length > 1) { u.agHush = true; fightEmit(F, 'agHush', { unit: u }); }
    // the shadow gets up and does it too
    const sh = M(u, 'agShadow'); if (sh && u.hp < u.hpMax / 2 && !m.ally && !m.pair && D.size) {
      const hits = []; for (const [o, d] of D) { const to = o.down ? (D.size > 1 ? null : stand(F, o)) : o; if (to) hits.push(extra(F, to, d * sh)); }
      if (hits.length) { fightEmit(F, 'agShadow', { unit: hits[0].unit, from: u, hits, act: a }); fightBoon(F, u, 'agShadow'); hold(F, 1.15); }
    }
    // the Black Page
    if (M(u, 'agPage')) {
      if (a.id === KITS[u.kind].brace) { if (u.agPg && !u.agPgOpen) { u.agPgOpen = true; fightEmit(F, 'agPageOpen', { unit: u }); } }
      else if (isSpell(m) && m.cost && (D.size || H.size || a.agW) && (!u.agPg || u.agPgOpen)) { u.agPg = copyOf(a, D, H); u.agPgOpen = false; fightEmit(F, 'agWrite', { unit: u, el: u.agPg.el, name: u.agPg.name }); fightBoon(F, u, 'agPage'); }
    }
    // the Book of Eyes: three spells kept, and the fourth plays them
    if (M(u, 'agEyes') && isSpell(m)) {
      const B = u.agBook || (u.agBook = []);
      if (B.length < AG_BOOK) { B.push(copyOf(a, D, H)); fightEmit(F, 'agEye', { unit: u, n: B.length }); }
      else { u.agBook = []; const q = playBack(F, B, M(u, 'agEyes')); if (q.hits.length || q.heals.length || q.ward) { fightEmit(F, 'agEyes', Object.assign({ unit: u, els: B.map(p => p.el) }, q)); fightBoon(F, u, 'agEyes'); hold(F, 1.25); } }
    }
    // Standing Light
    if (m.song && M(u, 'agPillar')) { const L = F.living('hero').filter(h => !h.off).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id), h = L.find(q => !(q.agPil > 0)) || L[0]; if (h) { h.agPil = M(u, 'agPillar'); fightEmit(F, 'agPillar', { unit: h, from: u }); fightBoon(F, u, 'agPillar'); hold(F, 0.55); } }
  }
  // a spell as it went: who it hurt, who it healed, the shield it gave
  const copyOf = (a, D, H) => ({ id: a.id, name: a.move.name || '', el: a.move.el || null, D: [...D], H: [...H], W: a.agW || 0 });
  // ...and again, at a share of it. Whoever has fallen since, the next one gets it
  function playBack(F, L, k) {
    const hits = [], heals = []; let ward = 0;
    L.forEach((p, i) => {
      for (const [o, d] of p.D) { const to = stand(F, o); if (to) hits.push(Object.assign(extra(F, to, d * k), { i, el: p.el })); }
      for (const [h, d] of p.H) { if (h.down || h.off) continue; const n = Math.min(h.hpMax - h.hp, Math.max(1, Math.round(d * k))); if (n > 0) { h.hp += n; heals.push({ unit: h, heal: n, i }); } }
      ward = Math.max(ward, p.W * k);
    });
    if (ward >= 1) for (const h of F.living('hero')) { const n = Math.round(ward); if (!h.ward || h.ward.n < n) h.ward = { n, max: n, by: -9 }; }
    return { hits, heals, ward: Math.round(ward) };
  }
  // a follow-up of theirs is a hit of theirs like any other: a critical one throws a coin
  if (typeof fuAfter === 'function') { const fa0 = fuAfter; fuAfter = function (F, u, t, r, crit) { const q = fa0.apply(this, arguments); if (crit) coin(F, u); return q; }; }

  // ---- they fall, are pushed, are swapped
  const fh0 = fightHurt; fightHurt = function (F, u) {
    const was = u.down, r = fh0.apply(this, arguments);
    if (!was && u.down && M(u, 'agSuit') && F.living('hero').some(h => h !== u)) { F.agSuit = { u, n: M(u, 'agSuit'), max: M(u, 'agSuit'), t: F.t }; fightEmit(F, 'agSuitUp', { unit: u, n: F.agSuit.n }); fightBoon(F, u, 'agSuit'); }
    return r;
  };
  const fp0 = fightPush; fightPush = function (F, u, p, kind = 'push') { if (M(u, 'agLine')) { fightBoonOnce(F, F.act || {}, u, 'agLine'); return { unit: u, kind, n: 0 }; } return fp0.apply(this, arguments); };
  const sw0 = fightSwap; fightSwap = function (F, out, inn) {
    const r = sw0.apply(this, arguments); if (!r) return r;
    if (out.agLit) { out.agLit = 0; fightEmit(F, 'agDark', { unit: inn }); } if (out.agLent) { F.agHandK = out.agLent; out.agLent = 0; } out.agHush = false; power(out);
    return r;
  };

  // ---- a turn starts: each of these has a moment of its own before anybody does anything (engine.js, TURN_STEPS)
  TURN_STEPS.push(
    (F, u, S) => { if (!u.agLose) return; u.agLose = false; if (u.fx) delete u.fx.agFavor; if (!S.fr && !u.skip) S.fr = 'agFavor'; },          // (One Favor: gone, one way or another)
    (F, u) => {          // Late Thunder. One that fell first leaves its lightning to whoever goes next
      if (u.side !== 'enemy' || u.off) return; const L = []; for (const e of F.units) if (e.agBolt && (e === u || e.down)) { L.push(...e.agBolt); e.agBolt = null; } if (!L.length) return;
      const r = extra(F, u, L.reduce((n, h) => n + counterOf(F, h, u), 0)); fightEmit(F, 'agThunder', Object.assign(r, { from: L[0], n: L.length }));
    },
    (F, u) => { if (!M(u, 'agLight') || (u.agLit || 0) >= AG_LIGHTS) return; u.agLit = (u.agLit || 0) + 1; power(u); fightEmit(F, 'agLit', { unit: u, n: u.agLit }); },
    (F, u) => { if (u.side === 'hero') u.agHush = false; },
    (F, u, S) => { if (u.side !== 'hero' || !F.agHandK || S.fr || u.skip) return; u.agLent = F.agHandK; F.agHandK = 0; power(u); fightEmit(F, 'agHand', { unit: u, from: F.agHandBy }); },
    (F, u, S) => {
      if (!M(u, 'agPage') || !u.agPg || S.fr || u.skip || ((u.turnN || 0) + 1) % AG_PAGE) return; const q = playBack(F, [u.agPg], M(u, 'agPage')); if (!q.hits.length && !q.heals.length && !q.ward) return;
      fightEmit(F, 'agPage', Object.assign({ unit: u, el: u.agPg.el, name: u.agPg.name }, q)); fightBoon(F, u, 'agPage'); won(F);
    },
  );
  const AG_T = { agThunder: 0.95, agLit: 0.4, agHand: 0.45, agPage: 1.2 };
  const tt0 = turnFxTime; turnFxTime = function (type, d) { return AG_T[type] || tt0.apply(this, arguments); };

  // ---- what the menu says a move will do (js/foresee.js)
  if (typeof foreseeDamage === 'function') { const fd0 = foreseeDamage; foreseeDamage = function (F, me, u, m) {
    let d; if (M(me, 'agThread') && F.agClean && F.agClean.ok && F.agClean.u !== me) { const o0 = me.mods.openCrit, q0 = u.opened; me.mods.openCrit = 1; u.opened = null; try { d = fd0.apply(this, arguments); } finally { me.mods.openCrit = o0; u.opened = q0; } } else d = fd0.apply(this, arguments);
    if (!(d > 0) || !me || me.side !== 'hero') return d; const S = isSkill(m);
    if (S && M(me, 'agHalf') && me.agKind && me.agKind !== (nHits(m) >= AG_MANY ? 'many' : 'few')) d *= 1 + M(me, 'agHalf');
    if (me.agRung) d *= 1 + me.agRung; if (m.ult && me.agCoins) d *= 1 + M(me, 'agCoin') * me.agCoins;
    if (M(me, 'agShadow') && !m.pair && me.hp < me.hpMax / 2) d *= 1 + M(me, 'agShadow');
    if (M(me, 'agBraid') && !m.pair && F.agDid && F.agDid.u !== me) d += F.agDid.n * M(me, 'agBraid');
    return d;
  }; }

  // ---- what auto-battle makes of it
  if (typeof autoValue === 'function') { const av0 = autoValue; autoValue = function (F, u, id, cmd, t, ctx) {
    let v = av0.apply(this, arguments); const m = MOVES[id]; if (!m || !(v > 0) || v >= 4000) return v; const S = isSkill(m), hit = !m.ally && t && t.side === 'enemy' ? Math.min(t.hp, autoDamage(F, u, m, t).dmg) : 0;
    if (S && hit && u.agSt && M(u, 'agStones') && barOpen(t)) { const n = M(u, 'agStones') * u.agSt; v += autoBasic(F, u, t) * (t.stag / t.stagMax + n >= 1 ? 1.5 : n * 2); }          // (a bar they fill is a lost turn for it)
    if (S && hit && M(u, 'agHalf') && u.agKind && u.agKind !== (nHits(m) >= AG_MANY ? 'many' : 'few')) v += hit * M(u, 'agHalf');
    if (m.ult && M(u, 'agCoin')) v *= 0.75 + 0.25 * (u.agCoins || 0) / AG_COINS + M(u, 'agCoin') * (u.agCoins || 0);          // (it can wait for the coins)
    if (hit && isSpell(m) && m.cost && M(u, 'agPage') && (!u.agPg || u.agPgOpen)) v += hit * M(u, 'agPage') * 1.5;          // (what's written down comes back all fight: a big one)
    if (hit && isSpell(m) && M(u, 'agEyes') && (u.agBook || []).length < AG_BOOK) v += hit * M(u, 'agEyes');
    return v;
  }; }

  // ---- the counts beside the boons (js/boonpop.js)
  const fc0 = fightCounters; fightCounters = function (F) {
    const out = fc0.apply(this, arguments);
    for (const u of F.units) if (u.side === 'hero' && !u.down && u.mods) {
      const add = (key, n, max) => { if (u.mods[key]) out.push({ key, unit: u, n, max }); };
      add('agStones', u.agSt || 0, AG_STONES); add('agTwelve', u.agStroke || 0, AG_STROKES); add('agCoin', u.agCoins || 0, AG_COINS); add('agLate', u.agTh || 0, u.mods.agLate); add('agLight', u.agLit || 0, AG_LIGHTS); add('agEyes', (u.agBook || []).length, AG_BOOK + 1);
      if (u.agPg) add('agPage', (u.turnN || 0) % AG_PAGE, AG_PAGE);
    }
    return out;
  };
}

// ================================================================ what it all looks like
// what the weapons show of the fight as it goes: stones on the blade, lamps that are lit, eyes that are open. Out of a fight: all of them
const AgShow = { hero: AG_STONES, healer: AG_LIGHTS, mage: AG_BOOK };
// ---------------------------------------------------------------- in the hand
if (typeof WEAPON_LOOKS !== 'undefined') {
  const SLAB = ['#2c2622', '#5e544a', '#988a78', '#d6c8ae'], STONE = ['#33363e', '#6c727e', '#a8b0ba', '#eef2f4'], ROAD = ['#4a3018', '#8a6030', '#c89a54', '#f0d090'], STEEL = ['#2a3444', '#66788e', '#b2c4d6', '#ffffff'], THREAD = ['#0e2c4a', '#1f6cac', '#5cb8f4', '#d8f4ff'], WOOD = ['#3a2416', '#7a4e2c', '#b88450', '#f0cc94'];
  const STR1 = ['#4a2010', '#a04a1c', '#e08a34', '#ffd890'], STR2 = ['#16341c', '#2e7434', '#74c058', '#e0f8a8'], STR3 = ['#4a3a20', '#9a8450', '#e0cc90', '#fff8dc'], NIGHT = ['#0c0e24', '#262a54', '#565e9c', '#a8b4ec'], GOLD = ['#5c3c10', '#a87828', '#ecc054', '#fff0b0'], EYE = ['#1c1430', '#4a2c74', '#8a5cc0', '#d8b8f8'];
  const ASH = ['#241e20', '#5a5052', '#a09692', '#f4ece0'], CINDER = ['#6a1c10', '#d0481c', '#ff9a3c', '#ffeaa0'], CLOTH = ['#2a2630', '#5a5464', '#948c9c', '#d8d0dc'], INK = ['#08080e', '#16161f', '#30303e', '#5c5c70'], CHALK = ['#8088a0', '#c4ccdc', '#f4f6fc', '#ffffff'], IVORY = ['#6a5c40', '#b8a880', '#ece0bc', '#fffdf0'], DAWN = ['#1a3a5c', '#3c84b8', '#9cdcf4', '#ffffff'], LAMP = ['#b06a14', '#f8b838', '#fff0a8', '#ffffff'], DARKL = ['#2a2620', '#4a443a', '#6e665a', '#948a7a'], MARBLE = ['#5c6074', '#a4a8bc', '#e4e6f0', '#ffffff'];
  Object.assign(WEAPON_LOOKS, {
    // Roadbreaker: a slab of road, as wide at the end as anywhere, on a short grip
    roadbreaker: { blade: { half: [[0, 1.9], [0.05, 3.0], [0.3, 3.3], [0.7, 3.5], [0.985, 3.8], [1, 3.6]], core: [0.02, 0.03] }, steel: SLAB, guard: ROAD.slice(0, 3), grip: '#5a3a22', soul: ['#6c727e', '#a8b0ba', '#eef2f4'], x: ['agRoad'] },
    braidedBow: { wood: STR2, tips: STR3, grip: STR1, len: 14.4, bend: 3.0, x: ['agBraid'] },
    ironThread: { len: 30, w: 0.5, blade: 'needle', guard: 'agnone', steel: STEEL, guardC: WOOD, core: THREAD, x: ['agNeedle'] },
    oneLight: { wood: ['#2e2030', '#5c4458', '#927488', '#ccaebc'], brass: GOLD, lamp: LAMP, cage: 'agFive', crook: 'agnone', bells: 0, glow: '#ffd070' },
    bookOfEyes: { cover: EYE, trim: GOLD, corners: 'none', emblem: 'none', crystal: ['#1c8c78', '#48dcb4', '#d0fff0', '#ffffff'], shape: 'rect', w: 1.02, h: 1.02, x: ['agEyes'], glow: '#7af0c8' },
    // The Front Half: the end of somebody's great sword, broken off, held by a cloth round the break
    frontHalf: { blade: { half: [[0, 1.1], [0.2, 1.3], [0.24, 3.3], [0.5, 3.6], [0.72, 3.3], [0.9, 1.9], [1, 0.1]], core: [0.3, 0.86] }, steel: ASH, guard: CLOTH.slice(0, 3), grip: '#5a5464', soul: ['#d0481c', '#ff9a3c', '#ffeaa0'], x: ['agFront'], glow: '#ff8a4a' },
    blackPage: { cover: INK, trim: CHALK, corners: 'none', emblem: 'none', crystal: ['#c8d0e8', '#ffffff', '#ffffff', '#ffffff'], shape: 'rect', w: 0.4, h: 0.5, x: ['agPage'], glow: '#e8ecff' },
    evenCount: { len: 28, w: 0.8, blade: 'none', guard: 'agnone', steel: STEEL, guardC: GOLD, core: ['#6a1c28', '#c03c50', '#ff9098', '#ffe0dc'], x: ['agComb'], glow: '#e8f0ff' },
    farLight: { wood: NIGHT, tips: GOLD, grip: IVORY, len: 15.2, bend: 2.6, x: ['agFar'], glow: '#9cdcf4', aura: 'stars' },
    standingLight: { wood: MARBLE, brass: GOLD, lamp: ['#d8a030', '#ffe488', '#ffffff', '#ffffff'], cage: 'agPillar', crook: 'agnone', bells: 0, glow: '#fff0b0', aura: 'motes' },
  });
  const R = a => Looks.ramp(a), wt = () => (typeof App !== 'undefined' && App.wall) || 0;
  // (a sprite is kept until its look changes: the counts are part of it)
  const lk = Looks.key; Looks.key = function (kind) { const k = lk.call(this, kind); return k === 'roadbreaker' ? k + AgShow.hero : k === 'oneLight' ? k + AgShow.healer : k === 'bookOfEyes' ? k + AgShow.mage : k; };
  if (typeof lookSwordX === 'function') { const sx = lookSwordX; lookSwordX = function (H, T, P) {
    sx(H, T, P); const X = P.lookX; if (!X || !(X.includes('agRoad') || X.includes('agFront'))) return; const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1; if (L <= 9) return; const ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }), q = k => 1.8 + Math.max(1.5, L - 1.8) * k;
    if (X.includes('agRoad')) {          // laid stones and a crack across it; what it has picked up sits along the edge
      const S = R(SLAB), D = R(STONE), W = R(ROAD); prLine(at(q(0.1), -2.2), at(q(0.95), -2.6), S.h, true); for (const k of [0.27, 0.5, 0.74]) prLine(at(q(k), -2.6), at(q(k + 0.03), 2.8), S.d, true); prLine(at(q(0.05), 0.4), at(q(0.97), 0.2), S.d, true); prDot(at(q(0.62), -1), S.h); prDot(at(q(0.38), 1.6), S.l);
      prPart(); prCap(at(1.6, -3.4), at(1.6, 3.4), 0.9, 0.9, W, 0.6); prDot(at(1.6, -2.6), W.h);
      const at5 = [[0.84, -4.6, 2.6], [0.42, 4.2, 2.3], [0.52, -4.6, 2.2], [0.8, 4.6, 2.3], [0.2, -4.1, 2.2]];
      for (let i = 0; i < Math.min(AgShow.hero, 5); i++) { const [k, w, r] = at5[i], c = q(k); prPart(); prPoly([at(c - r, w * 0.92), at(c - r * 0.5, w + Math.sign(w) * r * 0.8), at(c + r * 0.6, w + Math.sign(w) * r * 0.7), at(c + r, w), at(c + r * 0.4, w - Math.sign(w) * r * 0.9), at(c - r * 0.6, w - Math.sign(w) * r * 0.8)], D, 0.65); prDot(at(c - 0.4, w - 0.3), D.h); }
    } else {          // teeth where it broke, fire still in the cracks, and a cloth to hold it by
      const S = R(ASH), F = R(CINDER), C = R(CLOTH), z = q(0.23); prPart(); prPoly([at(z, -3.2), at(z - 2.6, -2.4), at(z - 0.6, -1.2), at(z - 3.2, 0.2), at(z - 0.8, 1.2), at(z - 2.2, 2.6), at(z, 3.2)], S, 0.5); prLine(at(q(0.3), -2.4), at(q(0.7), -2.5), S.h, true); prLine(at(q(0.72), -2.2), at(q(0.95), -0.8), S.h, true);
      for (const [a, b, c, d] of [[0.3, 0.6, 0.42, -0.8], [0.42, -0.8, 0.52, 0.8], [0.52, 0.8, 0.68, -0.2]]) prLine(at(q(a), b), at(q(c), d), F.m, true); prDot(at(q(0.42), -0.8), F.h); prDot(at(q(0.52), 0.8), F.l);
      prPart(); for (const d of [-3.4, -1.8, -0.2, 1.4]) prCap(at(d, -1.5), at(d + 0.9, 1.5), 0.8, 0.8, C, 0.6); const e = at(-4.2), k = Math.sin(wt() * 2.2); prPart(); prChain([e, { x: e.x - 2.2, y: e.y + 2 }, { x: e.x - 3.4 + k * 0.6, y: e.y + 5 }, { x: e.x - 6 + k, y: e.y + 6.6 }], [0.9, 1.0, 0.9, 0.3], C, 0.6);
    }
  }; }
  if (typeof lookRapier === 'function') { const lr = lookRapier; lookRapier = function (at, L) {
    const X = L.x || []; if (!X.includes('agNeedle') && !X.includes('agComb')) return lr(at, L); const S = R(L.steel), W = R(L.guardC), C = R(L.core), n = L.len;
    if (X.includes('agNeedle')) {          // a long needle, eye and all, on a cotton reel. The thread goes through the eye and off behind him
      prPart(); prChain([at(3.4), at(6.4), at(12), at(n)], [1.0, 1.7, 1.25, 0.2], S, 0.55); prLine(at(5.4), at(9.4), S.d, true); prLine(at(6), at(8.6), '#0a1020', true); prLine(at(11, -0.6), at(n - 3, -0.1), S.h, true);
      prPart(); prCap(at(-1.2, -2.0), at(-1.2, 2.0), 1.5, 1.5, C, 0.6); prCap(at(1.4, -2.0), at(1.4, 2.0), 1.5, 1.5, C, 0.6); for (const d of [-1.8, -0.4, 1.0, 2.2]) prLine(at(d, -2.6), at(d + 0.5, 2.6), C.h, true); prPart(); prCap(at(3.2, -3.4), at(3.2, 3.4), 0.8, 0.8, W, 0.6); prPart(); prCap(at(-3.2, -3.0), at(-3.2, 3.0), 0.8, 0.8, W, 0.6); prDot(at(3.2, -2.6), W.h); prDot(at(-3.2, -2.2), W.h);
      const t = wt(), a = at(7.4, 0.2), b = at(2, 2.8), c = at(-3.6, 3), s = Math.sin(t * 2), o = Math.cos(t * 1.7); prPart(); prChain([a, at(8.4, 2.6), at(5, 4.2), b], [0.45, 0.45, 0.45, 0.45], C, 0.7); prPart(); prChain([c, { x: c.x - 3, y: c.y + 2 + s * 0.6 }, { x: c.x - 6, y: c.y + 0.4 - o * 0.8 }, { x: c.x - 9.5, y: c.y + 2.6 + s }], [0.55, 0.5, 0.5, 0.35], C, 0.7);
    } else {          // a straight blade with even teeth cut down one side of it, a gold mark by each
      const T = 6, a0 = 5, st = (n - 7.4) / T; prPart(); prPoly([at(1.4, -1.7), at(n - 3, -1.7), at(n + 1, 0.2), at(n - 3, 0.9), at(1.4, 0.9)], S, 0.55); for (let i = 0; i < T; i++) { const d = a0 + st * i; prPart(); prPoly([at(d, 0.6), at(d + st * 0.52, 0.6), at(d + st * 0.52, 3.3), at(d + st * 0.1, 3.0)], S, 0.55); prDot(at(d + st * 0.3, 2.8), S.h); prDot(at(d + st * 0.26, -0.4), W.l); }
      prLine(at(2, -1.4), at(n - 3, -1.4), S.h, true); prPart(); prCap(at(0.8, -3.2), at(0.8, 3.4), 0.85, 0.85, W, 0.6); prDot(at(0.8, -2.4), W.h); prPart(); prCap(at(0.8, 3.4), at(-3.6, 3.2), 0.6, 0.6, W, 0.6); prPart(); prCap(at(-0.6), at(-4.4), 0.95, 1.1, C, 0.6); for (const d of [-1.4, -2.8, -4]) prDot(at(d, -0.4), C.h);
    }
  }; }
  if (typeof lookBookX === 'function') { const bx = lookBookX; lookBookX = function (at, Rr, L, w, h, lit, open) {
    bx(at, Rr, L, w, h, lit, open); const X = L.x || [];
    // an eye at (a, b): shut, or looking up a bit from the page
    const eye = (a, b, r, on, I) => { const K = R(IVORY), D = R(EYE); prPart(); if (on) { prPoly([at(a - r * 1.5, b), at(a - r * 0.7, b - r * 0.95), at(a + r * 0.7, b - r * 0.95), at(a + r * 1.5, b), at(a + r * 0.7, b + r * 0.95), at(a - r * 0.7, b + r * 0.95)], K, 0.8); prLine(at(a - 0.9, b - r * 0.5), at(a - 0.9, b + r * 0.5), I.l, true); prLine(at(a + 0.9, b - r * 0.5), at(a + 0.9, b + r * 0.5), I.m, true); prLine(at(a, b - r * 0.7), at(a, b + r * 0.7), '#0a0814', true); } else { prChain([at(a - r * 1.3, b - 0.2), at(a, b + r * 0.55), at(a + r * 1.3, b - 0.2)], [0.45, 0.6, 0.45], D, 0.8); } };
    if (X.includes('agEyes')) {          // one great eye: on the cover when it is shut, across both pages when it is open. The three on its top edge open one at a time
      const I = R(L.crystal), n = Math.min(AgShow.mage, 3); if (!open) eye(0, 0.4, 2.7, true, I); else { prPart(); prEll(at(0, 0), 3.0, 3.3, I, 0.4); prPart(); prPoly([at(-0.8, -1.9), at(0.8, -1.9), at(1.1, 0), at(0.8, 1.9), at(-0.8, 1.9), at(-1.1, 0)], R(INK), 0.2); prDot(at(-1.6, -1.4), '#ffffff'); prDot(at(-0.6, -1.6), '#ffffff'); }
      const P = open ? [[-5.4, -2.4], [0, -3.4], [5.4, -2.4]] : [[-3.9, -2.3], [0.2, -3.2], [4.3, -2.3]]; P.forEach(([x, y], i) => eye(x, y - h, 1.9, i < n, I));
    }
    if (X.includes('agPage')) {          // no book at all: one black sheet, bigger than any page, that won't lie flat, written on in white
      const at0 = at; at = (a, b) => at0(a / (L.w || 1), b / (L.h || 1)); const K = R(INK), W = R(CHALK), k = Math.sin(wt() * 2.4) * 0.5, H = open ? 9 : 7, B = open ? 6.4 : 5.2; prPart(); prPoly([at(-B, -H + 0.8), at(-B * 0.3, -H - 0.6), at(B * 0.4, -H + 0.4), at(B + 0.6, -H - 1), at(B, H - 3 + k), at(B * 0.4, H + 0.4), at(-B * 0.3, H - 0.6), at(-B - 0.4, H + 0.6)], K, 0.45);
      prPart(); prPoly([at(B, H - 3 + k), at(B * 0.4, H + 0.4), at(B * 0.3, H - 3.6 + k)], W, 0.6);          // (its corner, turned up: white behind)
      for (let i = 0; i < (open ? 6 : 5); i++) { const y = -H + 2.6 + i * 2.2, e = [0.8, 0.5, 0.9, 0.35, 0.7, 0.2][i]; if (y > H - 2) break; prLine(at(-B * 0.7, y), at(lerp(-B * 0.7, B * 0.8, e), y - 0.3), lit ? W.h : W.l); if (i % 2 === 0) prDot(at(lerp(-B * 0.7, B * 0.8, e) + 1.6, y - 0.3), W.l); }
    }
  }; }
  if (typeof lookBow === 'function') { const lb = lookBow; lookBow = function (G, B, Rr, p) {
    lb(G, B, Rr, p); const L = Looks.of('archer') || {}, X = L.x || []; if (!X.includes('agBraid') && !X.includes('agFar')) return; const add = (a, ...vs) => vs.reduce((o, [v, k]) => ({ x: o.x + v.x * k, y: o.y + v.y * k }), a), mid = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), u = B.u, g = G.handL, t = wt();
    if (X.includes('agBraid')) {          // three cords wound over and under each other from the grip to the ends, and the ends left loose
      const C = [R(STR1), R(STR2), R(STR3)]; for (const [m, tip, sd] of [[B.midA, B.tipA, -1], [B.midB, B.tipB, 1]]) {
        const on = k => (k < 0.5 ? mid(g, m, k * 2) : mid(m, tip, k * 2 - 1)), n = { x: B.n.x * sd, y: B.n.y * sd }, N = 7; prPart(); prChain([on(0.1), on(0.5), on(1)], [1.7, 1.5, 1.25], C[1], 0.7);
        for (let i = 0; i < N; i++) { const c = on(0.13 + i / N * 0.87), Q = i % 2 ? C[2] : C[0]; for (const o of [-0.4, 0.4]) prLine(add(c, [u, -1.7], [n, -1.0 + o]), add(c, [u, 1.7], [n, 1.0 + o]), o < 0 ? Q.m : Q.l, true); }
        const d = { x: B.n.x * sd, y: B.n.y * sd }; for (let j = 0; j < 3; j++) { const s = Math.sin(t * 2.2 + j * 2 + sd) * 0.7, a = add(tip, [d, 0.6]), q = add(tip, [d, 2.4], [u, (j - 1) * 1.7]); prPart(); prChain([a, q, { x: q.x + (j - 1) * 0.8 - 1 + s, y: q.y + 2.4 }], [0.6, 0.55, 0.25], C[j], 0.7); } prPart(); prCap(add(tip, [u, -1.4]), add(tip, [u, 1.4]), 0.7, 0.7, C[2], 0.6);
      } prPart(); prEll(g, 1.5, 1.7, C[0], 0.5); prDot(add(g, [u, 0.6]), C[0].h);
    } else {          // long limbs that curl back at the ends, a small lamp hung from each, and a star where the arrow leaves
      const W = R(NIGHT), Y = R(GOLD), S = R(DAWN), K = R(IVORY); for (const [m, tip, sd] of [[B.midA, B.tipA, -1], [B.midB, B.tipB, 1]]) { const d = { x: B.n.x * sd, y: B.n.y * sd }, c1 = add(tip, [d, 1.8], [u, 1.2]), c2 = add(tip, [d, 2.4], [u, 3.6]), c3 = add(tip, [d, 0.8], [u, 5]); prPart(); prChain([tip, c1, c2, c3], [0.9, 0.8, 0.7, 0.35], W, 0.6); prLine(add(mid(g, m, 0.3), [u, 0.7]), add(mid(m, tip, 0.7), [u, 0.6]), W.h, true); for (const k of [0.45, 0.9]) prDot(mid(g, m, k), Y.l);
        const q = { x: c3.x + Math.sin(t * 1.8 + sd) * 0.5, y: c3.y + 2.6 }; prLine(c3, q, Y.m, true); prPart(); prPoly([{ x: q.x - 1.5, y: q.y }, { x: q.x, y: q.y - 1.4 }, { x: q.x + 1.5, y: q.y }, { x: q.x, y: q.y + 2 }], S, 0.6); prDot({ x: q.x, y: q.y }, S.h); }
      const o = add(g, [u, 2.8]); prPart(); prEll(g, 1.4, 1.6, K, 0.5); prPart(); prPoly([add(o, [u, 3.2]), add(o, [B.n, 0.8]), add(o, [B.n, 2.6], [u, 0]), add(o, [u, -0.9]), add(o, [B.n, -2.6]), add(o, [B.n, -0.8], [u, 0.6])], S, 0.6); prDot(add(o, [u, 0.4]), S.h); prDot(add(o, [u, 2.2]), S.h);
    }
  }; }
  if (typeof lookLantern === 'function') { const ll = lookLantern; lookLantern = function (G, Rr, p) {
    ll(G, Rr, p); const L = Looks.of('healer'); if (!L || (L.cage !== 'agFive' && L.cage !== 'agPillar')) return; const B = R(L.brass), lit = R(L.lamp), off = R(DARKL), g = clamp(p.glow, 0, 1), top = G.top, W = R(L.wood), P = (x, y) => ({ x: top.x + x, y: top.y + y }); if (G.lamp) AgShow.top = { x: top.x - G.lamp.x, y: top.y - G.lamp.y };
    if (L.cage === 'agFive') {          // a branch with five small lamps on it, one over the other, that come on from the bottom
      const n = Math.min(AgShow.healer, 5), t = wt(), H = [[3.6, 4.2], [-2.6, 1.6], [4.4, -1], [-2.4, -3.8], [1.6, -6.6]]; prPart(); prChain([P(0, 2), P(0.4, -1), P(0, -4.4), P(1.6, -8.4)], [0.9, 0.85, 0.75, 0.6], W, 0.6);
      H.forEach(([x, y], i) => { const on = i < n, s = Math.sin(t * 1.6 + i * 1.3) * 0.25, LR = on ? lit : off; prPart(); prCap(P(i === 4 ? 1.6 : 0.2, y - 2.6), P(x, y - 2), 0.55, 0.45, W, 0.6); prPart(); prCap(P(x + s - 0.9, y - 1.4), P(x + s + 0.9, y - 1.4), 0.55, 0.55, B, 0.6); prPart(); prPoly([P(x + s - 1.3, y - 0.8), P(x + s + 1.3, y - 0.8), P(x + s + 1, y + 1.6), P(x + s - 1, y + 1.6)], LR, on ? 0.75 : 0.4); if (on) prDot(P(x + s, y + 0.3), g > 0.4 || (Math.floor(t * 7) + i) % 5 ? lit.h : lit.l); });
    } else {          // a thin white column on a gold foot, ribbed, and the light standing on it with nothing round it
      const S = R(MARBLE), LR = g > 0.25 ? lit : R(['#8a6a20', '#e0b848', '#fff0b0', '#ffffff']), t = wt(), k = Math.sin(t * 2.4) * 0.4; prPart(); prCap(P(-2.6, 0.6), P(2.6, 0.6), 0.9, 0.9, B, 0.6); prDot(P(-1.8, 0.2), B.h); prPart(); prPoly([P(-1.6, -0.4), P(-1.3, -8.6), P(1.3, -8.6), P(1.6, -0.4)], S, 0.6); for (const x of [-0.5, 0.5]) prLine(P(x, -1), P(x * 0.8, -8), S.d, true); prPart(); prCap(P(-2.3, -9.4), P(2.3, -9.4), 0.8, 0.8, B, 0.6); prDot(P(-1.6, -9.8), B.h);
      prPart(); prPoly([P(-1.3, -10.6), P(-1.6, -12.6), P(0, -17 - k * 2 - g * 2), P(1.6, -12.6), P(1.3, -10.6)], LR, 0.7); prLine(P(0, -11.4), P(0, -14.6 - k), LR.h, true); prDot(P(-0.6, -12), LR.h);
    }
  }; }
}

// ---------------------------------------------------------------- their pictures in the bags
if (typeof IT_ART !== 'undefined') {
  Object.assign(IT_ART, {
    agRoad: '.......CCC./.....CCcccC/..sCCccccCD/.sls.cccCDD/..sccccCD../..CcccCDsl./.CcccCD.ss./oCccCD...../yoCD......./bob......../bb.........',
    agMail: '.CC.....CC./CccC.C.CccC/CccDCcCDccD/.CDCcccDCD./.CcDDDDCcD./.CccDCDccD./.DDDCcDDDD./.CcDcccDcD./.CcDDDDDcD./.DDDCcDDDD./...CcccD...',
    agBell: '.....y...../....yoo..../...CCcc..../..CwcccD.../..CwcccD.../..CwcccD.../.CCwccccD../.CcccccccD./CcccccccccD/oyoyoyoyoyo/....DcD....',
    agBraid: '..DCc....../...DCcD..../....sDCc.../....s.DCc../....s..DCc./llllllllCcw/....s..cDC./....s.cDC../....scDC.../...CcDC..../..cDC......',
    agNotch: '.CC.....CC./CwcC...CccD/CwccCCCcccD/.CcccccccD./.CdwdwdwcD./.CdwdwdwcD./.CdwdwdwcD./.CcccccccD./.CcccccccD./..CcccccD../...DDDDD...',
    agCoin: '...CCCCC.../..CwwcccD../.CwccccccD./Cwcc...ccDD/Cccc...ccDD/CccD...ccDD/CcccDDCcccD/.CccccDccD./..DcccDcD../...DDDDD.y./.........y.',
    agNeedle: '.........wC/........wcD/.......wcD./......wcD../.....wcD.../..uuwcD..../.u.uc..uu../u.wUD.u..u./.wcuuu...U./.cD....UU../...........',
    agLine: '..CC...CC../.CccCdCccC./CccCcwcCccC/CcDccwccDcC/CcD.cwc.DcC/.CC.ccc.CC./...ccwcc.../...ccwcc.../..CccwccC../..CcccccC../..DDDwDDD..',
    agCloud: '....CCC..../..CCwwcC.../.CwwcccCCC./CwcccccccwC/CcccccccccC/.DDccccccD./..DDyyDDD../....yyo..../...yyyyo.../.....yo..../....yo.....',
    agFive: '....ooo..../....sds..../....sds..../ooo..b..ooo/sds..b..sds/sds.bbb.sds/ooo..b..ooo/wyo..b..wyo/yyo.bbb.yyo/.....b...../....BBB....',
    agSuit: '...CCCCC.../..CwcccsC../..CDDDDDs../..CDDDDDs../...cDDDs.../.CC.DDD.ss./CwcCDDDcsdd/CcsCcccssdd/.d.Cwcssd../...Ccccsd../...ddddd...',
    agShoes: '..www....../.wwlww...../..CcsD...../..CccD...../..CccD...../..CwccCC.../..CcwccccC./..CcccccccD/..DDDDDDDDD/.........../.l..l..l..l',
    agEye: '.CCCCCCCCo./.CccccccDl./.CcwwwwcDl./.CwwggwwDl./.CwgddgwDl./.CwgddgwDl./.CwwggwwDl./.CcwwwwcDl./.CccccccDl./.DDDDDDDDo./..llllllll.',
    agPatch: '..CC...CC../.CwcC.CccC./CccccCccccD/CcuucCccccD/CcuucCcrrcD/CDcccCcrrDD/.DcccCcccD./..cccCcggD./..cooCcggD./..cooCcccD./..DDDDDDDD.',
    agShades: '.....DDD.../....DDDDD../..CC.DDDD../.CccsDDDD../.CccsDDD.../..csDDDDDD./.Cccs.DDDDD/CcccccsDDDD/CcccccsDDDD/CccccssDDDD/Cccccss.DDD',
    agHalf: '........CCC/......CCwcC/.....CwccCD/....CwcyCD./...CwcyoCD./..CwcyocCD./.CccocCCD../.DcDccCD.../..D.DcD..../.ll..D...../lss........',
    agSheet: '.CCCCCCCC../.CcccccccC./.CwwwwcwcC./.CcccccccC./.CwwwccccC./.CcccccccC./.CwwcwwwcC./.CcccccCCD./.CwwwcCwwl./.CcccccDwl./.CCCCCCDl..',
    agCount: '........CwC/.......Cwcc/......CwcD./.....CwcDc./....CwcD.D./...CwcDc.../.y.wcD.D.../..yoDc...../.r.oyD...../rr..oy...../r..........',
    agStar: '..CC......./...CccC..../.....CcC.../......Cc.w./.......cwuw/lllllllwwww/.......cwuw/......Cc.w./.....CcC.../...CccC..../..CC.......',
    agColumn: '.....w...../....yyy..../....ywo..../.....o...../..ooyyyoo../...CwcD..../...CwcD..../...CwcD..../...CwcD..../..oyyyyoo../.oyyyyyyoo.',
    agKnot: '...........w./........wgD../.......wDDd../......uDDDd../.....wDDDd.../....rcDDd..../...wCccd...../..CccCCcc..../.wcCcC..Ccc../.CccC.....Ccc/..CC........C',
  });
  Object.assign(IT_SPECIAL, { roadbreaker: 'agRoad', quarryMail: 'agMail', twelveStrokes: 'agBell', braidedBow: 'agBraid', notchedPlate: 'agNotch', shotCoin: 'agCoin', ironThread: 'agNeedle', whiteLineCoat: 'agLine', lateThunder: 'agCloud', oneLight: 'agFive', emptySuit: 'agSuit', quietFeet: 'agShoes', bookOfEyes: 'agEye', handMeDown: 'agPatch', secondShadow: 'agShades', frontHalf: 'agHalf', blackPage: 'agSheet', evenCount: 'agCount', farLight: 'agStar', standingLight: 'agColumn', oneFavor: 'agKnot' });
  Object.assign(IT_PAL, { roadbreaker: ['#d6c8ae', '#988a78', '#5e544a'], quarryMail: ['#d4dae2', '#98a0ac', '#565e6c'], twelveStrokes: ['#fff0b0', '#e0a83c', '#8a5a1c'], braidedBow: ['#f09a40', '#6cc04c', '#e8d8a0'], notchedPlate: ['#eef4fa', '#a4b0c4', '#566080'], shotCoin: ['#fff0b0', '#ecb040', '#8a5a1c'], ironThread: ['#ffffff', '#b2c4d6', '#5a6c84'], whiteLineCoat: ['#5c6684', '#333a50', '#1c2030'], lateThunder: ['#dce6f8', '#8a9cc4', '#4e5c84'], oneLight: ['#ffe08c', '#ecb040', '#6a5a3c'], emptySuit: ['#eef4fa', '#a4b0c4', '#0c0e18'], quietFeet: ['#d8c4f0', '#9a84c4', '#54427c'], bookOfEyes: ['#c49af0', '#6a44a0', '#3a2460'], handMeDown: ['#ecc898', '#b07e4c', '#6a4628'], secondShadow: ['#fff4d8', '#e0b068', '#3c2c6c'], frontHalf: ['#f4ece0', '#b8aca4', '#6a5e60'], blackPage: ['#7a7a94', '#1a1a26', '#0a0a12'], evenCount: ['#e8f2fa', '#b2c4d6', '#5a6c84'], farLight: ['#98a4f0', '#525ab0', '#262a54'], standingLight: ['#ffffff', '#d4d8e6', '#8a90a8'], oneFavor: ['#b0966a', '#f3e8cf', '#14111c'] });
}

// ================================================================ in the fight: what each of them does, seen
if (typeof View !== 'undefined' && typeof FX_KINDS !== 'undefined' && typeof Fx !== 'undefined') {
  const M = (u, k) => (u && u.side === 'hero' && u.mods && u.mods[k]) || 0, kind = (t, o) => Fx.kind(t, o), FXK = FX_KINDS;
  const px = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const topOf = v => v.y + Math.min(0, v.lift || 0) - (v.art.tall || 46), wait = (V, T) => Math.max(0, T - V.F.t), snd = (V, n, T, k) => Sfx.play(n, wait(V, T), k), lit = (V, x, y, r, col, a, t0, life) => V.lights.push({ x, y, r, col, a, t0, life });
  const word = (V, u, s, k, T) => V.num(u, null, 0, s, k, T), body = (V, u) => SigFx.body(V, u), hash = (i, j, s) => hash2(i, j, s);
  const STN = ['#1e2028', '#484c58', '#7e8490', '#b6bcc6', '#eef0f2'], THR = ['#0a1c34', '#1c5a94', '#48a4ec', '#a8dcff', '#ffffff'], NGT = ['#0a0716', '#1c1236', '#3a2670', '#7a5ae0', '#c8b4ff'], BOLT = ['#141c48', '#3450a8', '#7ca4f4', '#d4e6ff', '#ffffff'], WHT = ['#2a3040', '#6a7690', '#aab6cc', '#e4eaf4', '#ffffff'];
  const CORDS = [null, ['#0e2a14', '#26662c', '#5cb048', '#b4e888', '#f0ffd8'], ['#3a3018', '#8c7844', '#d0b878', '#f0e2b0', '#fffdf0']], GLD = GOLD_TONES, FAR = ['#14305c', '#3a78b8', '#8accf0', '#d8f4ff', '#ffffff'], PALE = ['#5a4a1c', '#a88c3c', '#e8d080', '#fff4c0', '#ffffff'];
  const elTones = el => (el && typeof mfxTones === 'function' && mfxTones(el)) || GLD, elLit = el => (el && typeof MFX_LIT !== 'undefined' && MFX_LIT[el]) || [255, 214, 130];
  // where the sword (bow, staff, book) of one of them is now, and a point along a blade
  const hand = (V, u) => { const v = V.of(u); try { return V.bladeAt(v); } catch (er) { return { x: v.x + V.dirOf(u) * 12, y: v.y - 26 }; } };
  const edge = (V, u) => { const v = V.of(u); try { return PartyFx.edgeAt(V, u); } catch (er) { return { g: { x: v.x + V.dirOf(u) * 8, y: v.y - 24 }, p: { x: v.x + V.dirOf(u) * 30, y: v.y - 26 } }; } };
  const along = (V, u, k) => { const E = edge(V, u); return { x: lerp(E.g.x, E.p.x, k), y: lerp(E.g.y, E.p.y, k) }; };
  // a small drawing written in letters, kept as a canvas
  const stamps = new Map(), stamp = (rows, pal) => { let c = stamps.get(rows); if (c) return c; c = document.createElement('canvas'); c.width = Math.max(...rows.map(r => r.length)); c.height = rows.length; const g = c.getContext('2d'); rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = pal[r[i]]; if (k) { g.fillStyle = k; g.fillRect(i, j, 1, 1); } } }); stamps.set(rows, c); return c; };
  const put = (q, c, x, y, flip) => { if (!flip) return q.drawImage(c, Math.round(x), Math.round(y)); q.save(); q.translate(Math.round(x) + c.width, Math.round(y)); q.scale(-1, 1); q.drawImage(c, 0, 0); q.restore(); };

  // ---- shapes
  const rock = (q, x, y, r, seed, T = STN) => {
    x = Math.round(x); y = Math.round(y); const n = Math.ceil(r) + 1;
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const R = r * (0.8 + 0.34 * hash(Math.floor((Math.atan2(j, i) + 4) * 1.6), seed, 5)), d = Math.hypot(i, j * 1.12); if (d > R + 0.7) continue; const l = (-i - j * 1.3) / (r * 1.6); fxPx(q, x + i, y + j, d > R - 0.2 ? T[0] : l > 0.5 ? T[4] : l > 0 ? T[3] : l > -0.5 ? T[2] : T[1]); }
  };
  // a stone on its way: from: where it leaves (a point, or asked each frame), to: the same
  FXK.agRock = (q, e, u, dt) => { const a = e.from(), b = e.to(), k = u, x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k) - Math.sin(Math.PI * k) * e.up; for (let i = 3; i > 0; i--) { const p = k - i * 0.09; if (p > 0) px(q, lerp(a.x, b.x, p) - 1, lerp(a.y, b.y, p) - Math.sin(Math.PI * p) * e.up, i < 3 ? 2 : 1, i < 3 ? 2 : 1, STN[i === 1 ? 3 : 2]); } rock(q, x, y, e.r, e.seed + Math.floor(dt * 26)); };
  // what a small heavy thing does where it hits: splinters of itself, thrown on
  FXK.agChip = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const a = e.a + (hash(i, e.seed, 1) - 0.5) * 2, s = 50 + 90 * hash(i, e.seed, 2), k = Math.max(0, 1 - dt / (e.life * (0.6 + 0.4 * hash(i, e.seed, 3)))); if (k <= 0) continue; const x = e.x + Math.cos(a) * s * dt, y = e.y + Math.sin(a) * s * dt * 0.8 + 190 * dt * dt, r = k > 0.6 ? 2 : 1; px(q, x, y, r + 1, r, e.T[1]); px(q, x, y, r, 1, e.T[3 + (i & 1)]); } };
  // a stone broken on a body: the pieces of it, flat for a moment, then gone
  FXK.agCrush = (q, e, u, dt) => { const k = easeOut(clamp(dt / 0.06, 0, 1)), f = bxFade(u, 0.35); for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + e.seed, L = (12 + 12 * hash(i, e.seed, 2)) * k; bxShard(q, e.x + Math.cos(a) * 5 * k, e.y + Math.sin(a) * 5 * k, a, L, 4.4, STN, f, e.seed + i); } };
  // Quarry Mail: a cut stone, whole for a moment, then in six
  const blockOf = (q, x, y, w, h, T, seed) => { px(q, x - 1, y - 1, w + 2, h + 2, T[0]); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) fxPx(q, Math.round(x) + i, Math.round(y) + j, j === 0 || i === 0 ? T[4] : j >= h - 2 || i >= w - 1 ? T[1] : hash(i, j, seed) > 0.86 ? T[1] : j < h * 0.45 ? T[3] : T[2]); };
  FXK.agSlab = (q, e, u, dt) => {
    const c = 0.07, W = 6, H = 10; if (dt < c) { for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) blockOf(q, e.x - W + i * W, e.y - 31 + j * H, W, H, STN, 3 + i + j * 2); const k = dt / c; bxStroke(q, [[e.x + e.dir * 6, e.y - 18, 1.2], [e.x, e.y - 20 + 2 * k, 0.8], [e.x - e.dir * 5 * k, e.y - 27, 0.5]], WHT, 0, 1); bxStroke(q, [[e.x + e.dir * 6, e.y - 18, 1], [e.x - 1, e.y - 11, 0.7], [e.x - e.dir * 5 * k, e.y - 4, 0.4]], WHT, 0, 2); return; }
    const d = dt - c; for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const s = 3 + i + j * 2, vx = (hash(s, 1, 9) - 0.4) * 110 * (i ? 1 : -1) - e.dir * 24, vy = -40 - 70 * hash(s, 2, 9) - (2 - j) * 14, y = e.y - 31 + j * H + vy * d + 260 * d * d, fl = e.y - H * 0.6; if (hash(s, 3, 9) < (d - 0.3) * 3.2) continue; blockOf(q, e.x - W + i * W + vx * d, Math.min(y, fl), W - (d > 0.2 ? 2 : 0), H - (d > 0.12 ? 4 : 1), STN, s); }
  };
  // Twelve Strokes: a bell on nothing, swung twice, and what comes off it at each stroke
  const BELL = [0, 1.6, 2.6, 3.4, 4, 4.4, 4.8, 5.1, 5.4, 5.7, 6, 6.4, 7, 7.8, 9, 10.2, 10.6], bellSwing = dt => Math.sin((dt - 0.1) * 8.2) * 0.62 * Math.exp(-Math.max(0, dt - 0.1) * 1.3) * (dt < 0.1 ? 0 : 1);
  const drawBell = (q, x, y, a, k, fade) => {
    const ca = Math.cos(a), sa = Math.sin(a), G = GLD, H = BELL.length;
    for (let j = -4; j <= 23; j++) for (let i = -17; i <= 17; i++) {
      const lx = (i * ca + j * sa) / k, ly = (-i * sa + j * ca) / k, r = Math.round(ly), w = r >= 0 && r < H ? BELL[r] : -1; if (!bxKeep(Math.round(x) + i, Math.round(y) + j, fade, 5)) continue;
      if (w >= 0 && Math.abs(lx) <= w + 0.9) { const s = lx / Math.max(1, w), rim = r >= H - 3; fxPx(q, Math.round(x) + i, Math.round(y) + j, Math.abs(lx) > w - 0.1 || r === H - 1 ? G[0] : rim && (Math.floor((lx + 12) * 0.8) & 1) ? G[1] : s < -0.3 && s > -0.68 ? G[4] : s < 0.1 ? G[3] : s < 0.62 ? G[2] : G[1]); }
      else if (r >= H && r < H + 3 && Math.hypot(lx + a * 7, ly - H - 0.6) < 2.1) fxPx(q, Math.round(x) + i, Math.round(y) + j, G[r === H ? 1 : 2]);
      else if (r < 0 && r > -4 && Math.abs(Math.hypot(lx, ly + 1.6) - 1.8) < 0.7) fxPx(q, Math.round(x) + i, Math.round(y) + j, G[2]);
    }
  };
  FXK.agBellK = (q, e, u, dt) => {
    const x = e.v.x, y = topOf(e.v) - 34, k = bxPop(dt, 0.1), fade = bxFade(u, 0.74); if (k <= 0) return; drawBell(q, x, y - (fade > 0 ? fade * 8 : 0), bellSwing(dt), Math.max(0.2, k), fade);
    for (const s of [0.12, 0.5]) { const d = dt - s; if (d <= 0 || d > 0.42) continue; const R = 13 + 30 * easeOut(d / 0.42), f = d / 0.42; for (const sd of [-1, 1]) for (let a = -34; a <= 34; a += 2) { const A = a * D2R, X = x + sd * Math.cos(A) * R, Y = y + 13 + Math.sin(A) * R * 0.9; if (hash(a, s * 50 | 0, 3) < f * 0.9) continue; fxPx(q, Math.round(X), Math.round(Y), f < 0.4 ? GLD[4] : GLD[3]); if (f < 0.5) fxPx(q, Math.round(X - sd), Math.round(Y), GLD[2]); } }
  };
  // Braided Bow: three cords wound round the arrow's way, pulled in after it, that come undone
  FXK.agCords = (q, e, u, dt) => {
    const dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, head = clamp(dt / e.hit, 0, 1), lo = Math.max(0, dt - e.hit), tail = smooth(clamp(lo / 0.3, 0, 1)) * 0.92, D = [];
    for (let j = 0; j < 3; j++) for (let s = tail * L; s <= head * L; s += 0.8) { const k = s / L, w = s * 0.17 + j * TAU / 3 - dt * 16, A = (6.4 - 4.4 * k) * (1 + lo * 5) * Math.min(1, (head * L - s) / 8 + 0.35), z = Math.cos(w), o = Math.sin(w) * A; if (lo > 0.1 && hash(s | 0, j, 7) < (lo - 0.1) * 2.6) continue; D.push([z, e.x0 + ux * s - uy * o, e.y0 + uy * s + ux * o, j]); }
    D.sort((a, b) => a[0] - b[0]); for (const [z, x, y, j] of D) { const T = e.C[j]; px(q, x - 1, y - 1, 3, 3, T[0]); px(q, x, y - 1, 2, 2, z > 0.3 ? T[3] : z > -0.4 ? T[2] : T[1]); }
  };
  // Notched Plate: a small plate of what it's made of, with this enemy's cuts in it, the last one going in now
  FXK.agTally = (q, e, u, dt) => {
    const n = e.n, W = n * 3 + 5, H = 13, k = bxPop(dt, 0.07), x = Math.round(e.v.x - W / 2), y = Math.round(topOf(e.v) - 17 - 2 * k), out = u > 0.8 ? (u - 0.8) / 0.2 : 0; if (k <= 0 || (out && out > 0.96)) return;
    q.save(); q.globalAlpha *= 1 - out; px(q, x - 1, y, W + 2, H, STN[0]); px(q, x, y - 1, W, H + 2, STN[0]); px(q, x, y, W, H, '#8c98b0'); px(q, x, y, W, 2, '#dfe6f2'); px(q, x, y, 1, H, '#c4cedf'); px(q, x, y + H - 2, W, 2, '#55607c');
    for (let i = 0; i < n; i++) { const c = i === n - 1 ? clamp((dt - 0.1) / 0.06, 0, 1) : 1, h = Math.round((H - 5) * c); if (h <= 0) continue; px(q, x + 3 + i * 3, y + 3, 1, h, '#1a2034'); px(q, x + 4 + i * 3, y + 3, 1, h, '#eef4ff'); } q.restore();
  };
  // Shot Coin: a coin turning on itself. a: how far round, hole: shot through
  const coinAt = (q, x, y, a, hole, big = 0) => { const c = Math.abs(Math.cos(a)), w = Math.max(0.6, (3.4 + big) * c), h = 3.7 + big, G = GLD; x = Math.round(x); y = Math.round(y); const n = 5; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const d = Math.hypot(i / (w + 0.9), j / (h + 0.9)); if (d > 1) continue; const e2 = Math.hypot(i / w, j / h); if (hole && c > 0.4 && Math.abs(i) < 1.6 * c && Math.abs(j) < 1.5) { fxPx(q, x + i, y + j, '#180e08'); continue; } fxPx(q, x + i, y + j, e2 > 1 ? G[0] : c < 0.3 ? G[3] : i < -w * 0.35 || j < -h * 0.55 ? G[4] : i > w * 0.4 || j > h * 0.5 ? G[1] : e2 < 0.45 ? G[2] : G[3]); } };
  FXK.agShots = (q, e, u, dt) => {
    e.P.forEach((p, i) => { const s = 0.1 + i * 0.1, d = dt - s, spin = (dt + i) * 9; if (d < 0) return coinAt(q, p.x, p.y, spin); const x = p.x + (hash(i, 3, 2) - 0.3) * 60 * d * e.dir, y = p.y - 60 * d + 300 * d * d; if (d < 0.07) { const f = d / 0.07; bxStroke(q, [[lerp(e.x, p.x, f * 0.9), lerp(e.y, p.y, f * 0.9), 0.5], [p.x, p.y, 1.5], [p.x + (p.x - e.x) * 0.5 * f, p.y + (p.y - e.y) * 0.5 * f, 0.3]], WHT, 0, 1); }
      if (d < 0.34) coinAt(q, x, y, spin * 2, true); if (d < 0.14) for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + 0.4, R = 4 + 40 * d; fxLine(q, Math.round(p.x + Math.cos(a) * R * 0.5), Math.round(p.y + Math.sin(a) * R * 0.5), Math.round(p.x + Math.cos(a) * R), Math.round(p.y + Math.sin(a) * R), j & 1 ? GLD[4] : '#ffffff'); } });
  };
  // Iron Thread: from one hand to the other needle, slack and then tight, and a light down it
  FXK.agThreadK = (q, e, u, dt) => {
    const a = e.from(), b = e.to(), g = clamp(dt / 0.12, 0, 1), sag = 15 * (1 - easeOut(clamp((dt - 0.08) / 0.16, 0, 1))) + (dt > 0.24 ? Math.sin(dt * 90) * 2.4 * Math.exp(-(dt - 0.24) * 12) : 0), fade = bxFade(u, 0.66), n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)), gl = (dt - 0.24) / 0.16;
    for (let i = 0; i <= n * g; i++) { const k = i / n, x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k) + Math.sin(Math.PI * k) * sag; if (!bxKeep(i, 3, fade, 4)) continue; const h = Math.abs(k - gl) < 0.07; px(q, x, y + 1, 1, 1, THR[0]); px(q, x, y, 1, 1, h ? '#ffffff' : (i >> 1) & 1 ? THR[2] : THR[3]); if (h) { px(q, x, y - 1, 1, 3, THR[3]); } }
  };
  // White Line Coat: the middle of a road goes by under them
  FXK.agRoadK = (q, e, u, dt) => { const fade = u < 0.15 ? 1 - u / 0.15 : u > 0.66 ? (u - 0.66) / 0.34 : 0, x = Math.round(e.v.x), y = Math.round(e.v.y + 1), go = dt * 330 * e.dir; for (let i = -58; i <= 58; i++) { const h = Math.round(5.4 * Math.pow(Math.max(0, 1 - (i / 59) ** 2), 0.42)), g = Math.abs(i) > 40 ? (Math.abs(i) - 40) / 18 : 0, on = (((i + go) % 27) + 27) % 27 < 15; for (let j = -h; j <= h; j++) { if (hash(i, j, 7) < Math.max(fade, g)) continue; fxPx(q, x + i, y + j, Math.abs(j) < 2 && on ? (j < 0 ? '#ffffff' : '#c4cad8') : Math.abs(j) === h ? '#3c4258' : hash(i + Math.round(go), j, 9) > 0.86 ? '#2a2e40' : '#171a26'); } } };
  // Late Thunder: a cloud of its own over the one it's for, and what comes out of it
  const PUFF = [[-9, 1, 5], [-3, -3, 6], [4, -2, 6.4], [11, 2, 4.4], [1, 3, 6]];
  const cloudAt = (q, x, y, t, k, flash) => { x = Math.round(x); y = Math.round(y); const T = ['#0c0f20', '#1c2240', '#303a62', '#4c5a88', '#7a88b4']; for (let j = -11; j <= 10; j++) for (let i = -16; i <= 17; i++) { let d = 9, up = 0; for (const [a, b, r] of PUFF) { const m = Math.hypot(i - a * k, (j - b * k) * 1.15) - r * k - Math.sin(t * 1.4 + a) * 0.5; if (m < d) { d = m; up = (j - b * k) / r; } } if (d > 0.6 || j > 6) continue; fxPx(q, x + i, y + j, d > -0.5 ? T[0] : flash ? (up < 0 ? '#ffffff' : BOLT[3]) : up < -0.55 ? T[4] : up < -0.1 ? T[3] : up < 0.45 ? T[2] : T[1]); } };
  FXK.agCloudK = (q, e, u, dt) => cloudAt(q, e.x, e.y + Math.sin(dt * 60) * u, dt, 1 + 0.12 * u, u > 0.55 && u < 0.7);
  FXK.agFork = (q, e, u, dt) => {
    const f = dt < 0.06 ? 0 : dt < 0.1 ? -1 : dt < 0.22 ? 1 : 2; if (dt < 0.3) cloudAt(q, e.x, e.y0 - 4, dt, 1, dt < 0.05 || (dt > 0.1 && dt < 0.16)); if (f < 0) return; const fade = f === 2 ? clamp((dt - 0.22) / 0.22, 0, 1) : 0, N = 6, P = [], s = e.seed + (f > 0 ? 1 : 0);
    for (let i = 0; i <= N; i++) { const k = i / N; P.push([e.x + (i === 0 || i === N ? 0 : (hash(i, s, 1) - 0.5) * 30), lerp(e.y0, e.y1, k), (f === 2 ? 0.7 : 1) * lerp(3.4, 2, k)]); }
    for (const [i, sd] of [[2, 1], [3, -1], [4, 1]]) { const p = P[i], h = 8 + 8 * hash(i, s, 4); bxStroke(q, [[p[0], p[1], 1.6], [p[0] + sd * h, p[1] + 6, 1.1], [p[0] + sd * (h + 3), p[1] + 13, 0.8], [p[0] + sd * (h + 11), p[1] + 21, 0.3]], BOLT, Math.max(fade, 0.05), s + i); } bxStroke(q, P, BOLT, fade, s);
    if (dt < 0.25) for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.08 + 0.84 * i / 8), r = 6 + 70 * dt; fxLine(q, Math.round(e.x + Math.cos(a) * r), Math.round(e.y1 + Math.sin(a) * r * 0.5), Math.round(e.x + Math.cos(a) * (r + 5)), Math.round(e.y1 + Math.sin(a) * (r + 5) * 0.5), i & 1 ? BOLT[3] : BOLT[2]); }
  };
  // One Light: the lamp that has just come on
  FXK.agLampK = (q, e, u, dt) => { const p = e.at(), k = bxPop(dt, 0.09), f = bxFade(u, 0.5), h = 5 * k * (1 + 0.15 * Math.sin(dt * 30)); if (f > 0.95) return; bxTri(q, p.x - 2.4 * k, p.y + 1, p.x + 2.4 * k, p.y + 1, p.x, p.y - h, (x, y, ed) => (bxKeep(x, y, f, 3) ? (ed > 0.2 ? '#ffffff' : PALE[3]) : null)); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.5, R = 5 + 26 * easeOut(clamp(dt / 0.3, 0, 1)); if (dt < 0.32) fxLine(q, Math.round(p.x + Math.cos(a) * R), Math.round(p.y - 2 + Math.sin(a) * R), Math.round(p.x + Math.cos(a) * (R + 4)), Math.round(p.y - 2 + Math.sin(a) * (R + 4)), dt < 0.16 ? PALE[4] : PALE[2]); } };

  // The Empty Suit: a helmet with nobody in it, a breastplate, arms and legs, each piece hanging a little apart from the next
  const SP = { k: '#10131e', D: '#04050a', h: '#f2f6fc', l: '#bcc8dc', m: '#8290ae', s: '#4c5878', g: '#d8a63c', y: '#ffe49a', e: '#2c3450' };
  const HELM = ['...kkkkkk...', '..khhhlllk..', '.khhhllmmsk.', '.khhllmmmsk.', '.khlkkkkkkk.', '.khkDDDDDDk.', '.khkDDDDDDk.', '.khlkkDkDkk.', '.khllmkmkk..', '.kkllmmmsk..', '..kkkmmskk..', '....kkkk....'];
  const CHEST = ['....kkkkkkkk....', '..kkDDDDDDDDkk..', '.khhkDDDDDDkmsk.', 'khhhlkkkkkkmmmsk', 'khhlllllmmmmmmsk', 'khhlllygmmmmmssk', 'kkhlllgggmmmmskk', '.khllygggymmmsk.', '.khlllgggmmmmsk.', '.kkhllygymmmskk.', '..khlllmmmmmsk..', '..kkggggggggkk..', '..kllmkllmkmsk..', '.khllmkllmkmmsk.', '.kkkkkkkkkkkkkk.'];
  const ARM = ['..kkkk..', '.khhlmk.', 'khhllmsk', 'khllmmsk', 'kkkkkkkk', '..kDDk..', '.khlmsk.', '.khlmsk.', '.khlmsk.', '.khlmsk.', '.kkkkkk.', '..kDDk..', '.khhlmk.', 'khhllmsk', 'khllmmsk', '.kkkkkk.'];
  const LEG = ['.kkkkkk.', '.khllmk.', '.khlmsk.', '.khlmsk.', '.kkkkkk.', '.khhlsk.', '.kkkkkk.', '..kllk..', '.khlmsk.', '.khlmsk.', '.khlmsk.', '.kkkkkk.', '.khllmsk', 'khhllmsk', 'kkkkkkkk'];
  // [drawing, x, y from the feet, lost with that many hits gone (3 hits), (5 hits)]
  const SUIT = [['armB', ARM, 5, -31, 3, 3], ['legB', LEG, 0, -15, 3, 5], ['legF', LEG, -8, -15, 3, 5], ['chest', CHEST, -8, -31, 3, 5], ['helm', HELM, -6, -44, 2, 2], ['armF', ARM, -13, -30, 1, 1]];
  const gone = (p, S) => (S.max > 3 ? p[5] : p[4]) <= S.max - S.n;
  const drawSuit = (q, S, x, y, t, flip, k = 1) => { SUIT.forEach((p, i) => { if (gone(p, S)) return; const c = stamp(p[1], SP), b = Math.sin(t * 2.1 + i * 1.7) * 0.8, up = (1 - k) * (30 + i * 13), X = flip ? -p[2] - c.width : p[2]; put(q, c, x + X, y + p[3] + b - up, flip); }); };
  FXK.agPieceK = (q, e, u, dt) => { const c = stamp(e.p, SP), x = e.x + e.vx * dt, y = Math.min(e.fl - 5, e.y + e.vy * dt + 330 * dt * dt), fade = u > 0.7 ? (1 - u) / 0.3 : 1; q.save(); q.globalAlpha *= fade; q.translate(Math.round(x + c.width / 2), Math.round(y + c.height / 2)); q.rotate(Math.round(clamp(e.vx * dt * 0.05, -3.2, 3.2) / (Math.PI / 4)) * (Math.PI / 4)); q.drawImage(c, -Math.round(c.width / 2), -Math.round(c.height / 2)); q.restore(); };
  // iron struck: short hard lines, all of them away from the blow
  FXK.agDent = (q, e, u, dt) => { const k = easeOut(clamp(dt / 0.05, 0, 1)), f = bxFade(u, 0.3), m = e.dir > 0 ? Math.PI : 0; for (let i = 0; i < 7; i++) { const a = m + (i - 3) * 0.42 + (hash(i, e.seed, 1) - 0.5) * 0.2, L = (13 + 15 * hash(i, e.seed, 2)) * k; bxStroke(q, [[e.x + Math.cos(a) * 3, e.y + Math.sin(a) * 3, i % 2 ? 1.2 : 2], [e.x + Math.cos(a) * L, e.y + Math.sin(a) * L, 0.2]], WHT, f, e.seed + i); } bxStroke(q, [[e.x + e.dir, e.y - 9 * k, 0.4], [e.x + e.dir * 2, e.y, 2.2], [e.x + e.dir, e.y + 9 * k, 0.4]], WHT, f, 3); };
  // Quiet Feet: where they stepped
  FXK.agSteps = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const d = dt - i * 0.09; if (d < 0) continue; const f = clamp(d / (e.life - i * 0.09 + 0.01), 0, 1); if (f > 0.96) continue; const x = e.x + e.dx * i * 8, y = e.y + (i & 1 ? 2 : -1); q.save(); q.globalAlpha *= 1 - f; px(q, x, y, 4, 2, '#d0c0ec'); px(q, x + (e.dx > 0 ? 5 : -2), y, 1, 1, '#d0c0ec'); px(q, x, y + 2, 4, 1, '#5c4a80'); q.restore(); } };

  // ---- eyes: The Book of Eyes. w half as wide as it's open, o how open, ax, ay what it looks at
  const eyeAt = (q, x, y, w, o, T, ax, ay, fade, seed) => {
    x = Math.round(x); y = Math.round(y); const h = w * 0.6 * o, d = Math.hypot(ax - x, ay - y) || 1, ix = (ax - x) / d * w * 0.34, iy = (ay - y) / d * w * 0.16, R = w * 0.44;
    for (let i = -w - 1; i <= w + 1; i++) { const c = Math.pow(Math.max(0, 1 - (i / (w + 0.5)) ** 2), 0.62), hu = h * c, hd = h * c * 0.86; for (let j = -Math.ceil(hu) - 2; j <= Math.ceil(hd) + 2; j++) { if (!bxKeep(x + i, y + j, fade, seed)) continue; const out = j < -hu || j > hd; if (out) { if (c > 0 && (j >= -hu - 2.4 && j < 0 || j <= hd + 1.2 && j > 0)) fxPx(q, x + i, y + j, j < 0 ? T[0] : T[1]); continue; } const r = Math.hypot(i - ix, j - iy); fxPx(q, x + i, y + j, r < R * 0.36 || (Math.abs(i - ix) < 1.2 && r < R * 0.8) ? '#08060e' : r < R * 0.7 ? T[3] : r < R ? T[2] : r < R + 1 ? T[0] : j < -hu + 2 ? '#9a94a8' : '#ece6e0'); } }
    if (o > 0.5) { px(q, x + ix - R * 0.6, y + iy - R * 0.6, 2, 2, '#ffffff'); if (w > 9) for (const k of [-0.62, -0.22, 0.22, 0.62]) { const lx = x + k * w * 1.05, ly = y - h * Math.pow(1 - k * k, 0.62) - 2; bxStroke(q, [[lx, ly, 1.1], [lx + k * 5, ly - 5 * o, 0.4]], [T[0], T[0], T[1], T[1], T[1]], fade, seed); } }
  };
  FXK.agEyeSmall = (q, e, u, dt) => { const o = dt < 0.1 ? dt / 0.1 : dt > 0.62 ? 1 - (dt - 0.62) / 0.1 : dt > 0.36 && dt < 0.44 ? 0.15 : 1; if (o > 0.05) eyeAt(q, e.v.x + e.dir * 6, topOf(e.v) - 9 - 5 * easeOut(clamp(dt / 0.3, 0, 1)), 7, o, e.T, e.v.x + e.dir * 90, e.v.y, 0, 1); };
  FXK.agEyeBig = (q, e, u, dt) => { const s = dt - e.sh, o = dt < 0.14 ? easeOut(dt / 0.14) : s > 0.24 ? 1 - clamp((s - 0.24) / 0.12, 0, 1) : s > -0.1 && s < 0 ? 0.55 : s >= 0 && s < 0.1 ? 1.18 : 1; if (o > 0.04) eyeAt(q, e.x, e.y + Math.sin(dt * 3 + e.seed) * 1.2, 15, o, e.T, e.ax, e.ay, 0, e.seed); };
  FXK.agBeam = (q, e, u, dt) => { const k = clamp(dt / 0.05, 0, 1), f = clamp((dt - 0.08) / (e.life - 0.08), 0, 1), w = (e.w || 2.8) * (1 - f * 0.8); bxStroke(q, [[lerp(e.x0, e.x1, f * 0.7), lerp(e.y0, e.y1, f * 0.7), w * 0.6], [lerp(e.x0, e.x1, Math.max(k, 0.1) * 0.6 + f * 0.3), lerp(e.y0, e.y1, Math.max(k, 0.1) * 0.6 + f * 0.3), w], [lerp(e.x0, e.x1, k), lerp(e.y0, e.y1, k), w * 0.8]], e.T, f * 0.5, 3); };
  // where one of them looked: an iris that shuts on it
  FXK.agIris = (q, e, u, dt) => { const R = 25 * (1 - 0.35 * easeOut(u)), f = bxFade(u, 0.45); for (let i = 0; i < 22; i++) { const a = i * TAU / 22 + 0.1, l = 6 + 7 * hash(i, e.seed, 2); bxStroke(q, [[e.x + Math.cos(a) * R, e.y + Math.sin(a) * R, 1.5], [e.x + Math.cos(a) * Math.max(4, R - l), e.y + Math.sin(a) * Math.max(4, R - l), 0.4]], e.T, f, e.seed + i); } for (let i = 0; i < 72; i++) { const a = i * TAU / 72; if (hash(i, e.seed, 4) < f) continue; px(q, e.x + Math.cos(a) * (R + 1), e.y + Math.sin(a) * (R + 1), 2, 2, e.T[i % 6 ? 1 : 2]); } };

  // The Second Shadow's cut and dart
  FXK.agDart = (q, e, u) => { const x = lerp(e.x0, e.x1, u), y = lerp(e.y0, e.y1, u), L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) || 1, ux = (e.x1 - e.x0) / L, uy = (e.y1 - e.y0) / L; bxStroke(q, [[x - ux * 26, y - uy * 26, 0.4], [x - ux * 8, y - uy * 8, 2.4], [x + ux * 3, y + uy * 3, 0.5]], NGT, 0, 3); };
  FXK.agRake = (q, e, u, dt) => { const f = bxFade(u, 0.3), k = easeOut(clamp(dt / 0.06, 0, 1)); for (const [o, l] of [[-9, 30], [0, 40], [9, 28]]) { const a = -0.95, X = e.x + o * 0.9, Y = e.y + o * 0.5; bxStroke(q, [[X - Math.cos(a) * l * e.dir, Y - Math.sin(a) * l, 0.4], [X + Math.cos(a) * l * (k - 0.5) * 0.5 * e.dir, Y + Math.sin(a) * l * (k - 0.5) * 0.5, 3.2], [X + Math.cos(a) * l * (k * 2 - 1) * e.dir, Y + Math.sin(a) * l * (k * 2 - 1), 0.4]], NGT, f, e.seed + o); } };

  // ---- a sheet of black paper with white writing on it. k: how much of it is written, open: how far it is unfolded, glow: the line being read
  const LINES = [0.86, 0.6, 0.94, 0.4, 0.8, 0.7, 0.9, 0.3];
  const sheetAt = (q, x, y, w, h, open, k, T, t, read) => {
    const W2 = w * open, sk = i => Math.sin(t * 3 + i * 0.35) * 0.9; x = Math.round(x); y = Math.round(y);
    for (let i = -Math.round(W2); i <= Math.round(W2); i++) { const s = Math.round(sk(i)); px(q, x + i, y - h - 1 + s, 1, h * 2 + 3, '#04040a'); px(q, x + i, y - h + s, 1, h * 2 + 1, Math.abs(i) > W2 - 1.5 ? '#4a4a62' : i < -W2 * 0.2 ? '#191926' : '#12121c'); px(q, x + i, y - h + s, 1, 1, '#5a5a74'); }
    const n = Math.min(LINES.length, Math.floor((h * 2 - 4) / 4)); for (let j = 0; j < n; j++) { const on2 = clamp(k * n - j, 0, 1); if (on2 <= 0) break; const L = (W2 * 2 - 6) * LINES[j] * on2, hot = read != null && Math.floor(read * n) === j; for (let i = 0; i < L; i++) { if (hash(i >> 1, j, 11) > 0.84) continue; const X = -W2 + 3 + i; px(q, x + X, y - h + 3 + j * 4 + Math.round(sk(X)), 1, i % 5 === 2 || hot ? 2 : 1, hot ? T[4] : '#e8ecf8'); } }
  };
  FXK.agSheetK = (q, e, u, dt) => { const o = bxPop(dt, 0.12), out = u > 0.82 ? (u - 0.82) / 0.18 : 0; if (o <= 0 || out > 0.97) return; sheetAt(q, e.at().x, e.at().y - 4 * easeOut(clamp(dt / 0.4, 0, 1)), e.w, e.h, Math.min(1, o) * (1 - out), e.turn ? 1 : clamp((dt - 0.1) / e.wr, 0, 1), e.T, dt, e.read ? clamp((dt - 0.2) / e.read, 0, 0.999) : null); };
  // what comes off the page: a stream of the spell's color with the writing still in it
  FXK.agVerse = (q, e, u, dt) => { const fly = 0.2, k = clamp(dt / fly, 0, 1), tl = clamp((dt - 0.1) / 0.26, 0, 1), mx = (e.x0 + e.x1) / 2, my = Math.min(e.y0, e.y1) - 22, at = s => ({ x: (1 - s) ** 2 * e.x0 + 2 * s * (1 - s) * mx + s * s * e.x1, y: (1 - s) ** 2 * e.y0 + 2 * s * (1 - s) * my + s * s * e.y1 }); if (tl >= 1) return; const P = []; for (let i = 0; i <= 8; i++) { const s = lerp(tl, k, i / 8), p = at(s); P.push([p.x, p.y, 0.5 + 2.6 * Math.sin(Math.PI * (0.12 + i / 8 * 0.8))]); } bxStroke(q, P, e.T, tl * 0.5, 6); for (let i = 0; i < 9; i++) { const s = lerp(tl, k, (i + 0.5) / 9), p = at(s), o = (hash(i, 3, 8) - 0.5) * 9; px(q, p.x, p.y + o, 2, 1, '#ffffff'); if (i & 1) px(q, p.x + 1, p.y + o - 1, 1, 3, '#ffffff'); } };
  FXK.agBloom = (q, e, u, dt) => { const k = easeOut(clamp(dt / 0.09, 0, 1)), f = bxFade(u, 0.35); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.2 + e.seed, L = (15 + 12 * hash(i, e.seed | 0, 3)) * k; bxShard(q, e.x + Math.cos(a) * 9 * k, e.y + Math.sin(a) * 9 * k, a, L, 3.6, e.T, f, 9 + i); } bxChips(q, e.x, e.y, 0, TAU, 10, 10, 26, dt, 0.35, e.T, 3, 60); };

  // Even Count: cuts the same length and the same way apart
  FXK.agCutK = (q, e, u, dt) => { const k = easeOut(clamp(dt / 0.05, 0, 1)), f = bxFade(u, 0.4), a = -0.3, L = 27; bxStroke(q, [[e.x - Math.cos(a) * L * e.dir, e.y - Math.sin(a) * L, 0.3], [lerp(e.x - Math.cos(a) * L * e.dir, e.x, k), lerp(e.y - Math.sin(a) * L, e.y, k), 2.3], [lerp(e.x - Math.cos(a) * L * e.dir, e.x + Math.cos(a) * L * e.dir, k), lerp(e.y - Math.sin(a) * L, e.y + Math.sin(a) * L, k), 0.3]], WHT, f, 5); };

  // Far Light: a straight thin ray with a star at the end of it
  const starAt = (q, x, y, r, T, turn = 0) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + turn, R = i & 1 ? r * 0.45 : r; bxStroke(q, [[x, y, i & 1 ? 1 : 1.8], [x + Math.cos(a) * R, y + Math.sin(a) * R, 0.2]], T, 0, 1); } px(q, x - 1, y - 1, 3, 3, '#ffffff'); };
  FXK.agRay = (q, e, u, dt) => { const k = clamp(dt / e.fly, 0, 1), tl = clamp((dt - e.fly) / 0.2, 0, 1), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k); if (tl < 1) bxStroke(q, [[lerp(e.x0, e.x1, tl), lerp(e.y0, e.y1, tl), 0.4], [x, y, 1.7 * (1 - tl)]], FAR, tl * 0.4, 2); if (k < 1) starAt(q, x, y, 9, FAR, dt * 6); };
  FXK.agFarHit = (q, e, u, dt) => { const k = easeOut(clamp(dt / 0.07, 0, 1)), f = bxFade(u, 0.3); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, L = (i % 4 === 0 ? 46 : i & 1 ? 17 : 30) * k * (1 - f * 0.4); bxStroke(q, [[e.x + Math.cos(a) * 4, e.y + Math.sin(a) * 4, i & 1 ? 1.8 : 3.4 * (1 - f)], [e.x + Math.cos(a) * L, e.y + Math.sin(a) * L, 0.2]], FAR, f, 7 + i); } };

  // Standing Light: the column behind one of them, and the fire on it
  const columnAt = (q, x, y, t, k, hot) => {
    x = Math.round(x); y = Math.round(y); const H = Math.round(47 * k), M5 = ['#23283c', '#5a6280', '#8e98b8', '#c6cee2', '#f4f6fc'], G = GLD; if (H < 2) return; const s = y - 4, tp = y - H;
    px(q, x - 7, y - 3, 15, 4, G[0]); px(q, x - 6, y - 2, 13, 2, G[2]); px(q, x - 6, y - 2, 7, 1, G[4]); px(q, x - 5, y - 5, 11, 2, G[0]); px(q, x - 4, y - 4, 9, 1, G[2]);
    if (s > tp) { px(q, x - 4, tp, 9, s - tp, M5[0]); [M5[3], M5[4], M5[1], M5[3], M5[2], M5[1], M5[2]].forEach((c, i) => px(q, x - 3 + i, tp, 1, s - tp, c)); }
    px(q, x - 6, tp - 4, 13, 5, G[0]); px(q, x - 5, tp - 3, 11, 3, G[2]); px(q, x - 5, tp - 3, 7, 1, G[4]); px(q, x - 5, tp - 1, 11, 1, G[1]); if (k < 0.9) return;
    const h = (hot ? 21 : 12) + Math.sin(t * 13) * 1.4, w = hot ? 5 : 3.4, sw = Math.sin(t * 5) * 1.2; bxTri(q, x - w, tp - 4, x + w + 1, tp - 4, x + sw, tp - 4 - h, (X, Y, ed) => { const d = (tp - 4 - Y) / h; return ed > 0.16 && d < 0.72 ? '#ffffff' : ed > 0.05 ? '#ffe9a0' : '#e8a030'; }); px(q, x - w + 1, tp - 5, w * 2, 1, '#fff6cc');
  };
  FXK.agShardK = (q, e, u, dt) => { for (let i = 0; i < 10; i++) { const vx = (hash(i, e.seed, 1) - 0.5) * 100, vy = -40 - 70 * hash(i, e.seed, 2), y0 = e.y - 4 - 42 * hash(i, e.seed, 3), y = Math.min(e.y, y0 + vy * dt + 320 * dt * dt); if (hash(i, 9, e.seed) < (dt - 0.25) * 2.4) continue; px(q, e.x + vx * dt - 1, y - 1, 5, 5, '#23283c'); px(q, e.x + vx * dt, y, 3, 3, i & 1 ? '#c6cee2' : '#8e98b8'); px(q, e.x + vx * dt, y, 2, 1, '#f4f6fc'); } };

  // ---------------------------------------------------------------- what stands there as long as it's true
  // stones and lamps and eyes on the weapons as they are now (js top: AgShow); stones on their way don't count yet
  const showNow = (F, t, V) => {
    const U = F.units.concat(F.bench || []), one = k => U.find(u => M(u, k)), h = one('agStones'), c = one('agLight'), m = one('agEyes'), Q = V.agSeq && V.agSeq.F === F ? V.agSeq : null;
    if (h) { let n = h.agSt || 0; if (Q && Q.L.length && t < Q.L[Q.L.length - 1][0]) { n = Q.was; for (const [T, k] of Q.L) if (t >= T) n = k; } AgShow.hero = n; }
    if (c) AgShow.healer = c.agLit || 0; if (m) AgShow.mage = V.agEyesTill > t && V.agEyesF === F ? AG_BOOK : (m.agBook || []).length;
  };
  const vd0 = View.draw; View.draw = function (F, t) {
    const S = { hero: AgShow.hero, healer: AgShow.healer, mage: AgShow.mage }; try { const f = F && F.units ? F : this.F; if (f && f.units) { showNow(f, this.F === f && typeof t === 'number' ? t : f.t, this); stands(this, f); } } catch (er) { console.error('arena gear', er); }
    try { return vd0.apply(this, arguments); } finally { Object.assign(AgShow, S); }
  };
  // nobody sees them: half see-through until their next turn
  const gh0 = View.ghostsOf; View.ghostsOf = function (v, t) {
    const u = v.u; if (u.side === 'hero' && (u.agHush || v.agHs)) { const on = !!u.agHush && !u.down, s = v.agHs || (v.agHs = { on: false, t: -9 }); if (on !== s.on) { s.on = on; s.t = t; } const k = clamp((t - s.t) / (on ? 0.35 : 0.2), 0, 1); v.alpha *= 1 - 0.52 * (on ? k : 1 - k); }
    return gh0.apply(this, arguments);
  };
  // what the suit took has no number
  const nm0 = View.num; View.num = function (u, x, y, text) { const r = nm0.apply(this, arguments), a = text === 0 && u && u.side === 'hero' && this.F && this.F.act; if (a && a.blows && a.blows.some(b => b.agSuit)) { const i = this.nums.indexOf(r); if (i >= 0) this.nums.splice(i, 1); } return r; };
  // the suit and the columns stand among the fighters
  function stands(V, F) {
    const S = F.agSuit; if (S && S.u.down && S.n > 0 && !(V.agSuitP && V.agSuitP.S === S)) {
      const v = V.of(S.u), x0 = v ? v.x : S.u.x, y0 = v ? v.y : S.u.y, P = { S, F, t0: F.t, t1: 1e9, x: x0, y0, lt: F.t, y: () => P.y0 + 0.5, draw: (q, t) => {
        if (!(S.n > 0) || !S.u.down || F.over) { P.t1 = 0; return; } const a = F.act, foe = a && a.actor.side === 'enemy' && !a.done, b = foe && (a.blows.find(z => !z.done && !z.judged && !z.grade) || a.blows[a.blows.length - 1]), T = foe && ((b && (b.struckU || b.tgt)) || a.target), w = P.stay && t < P.stay.t ? P.stay.w : T && T.side === 'hero' && T !== S.u ? V.of(T) : null, d = V.dirOf(S.u);
        const tx = w ? w.x + d * 15 : x0, ty = w ? w.y + 1 : y0, dt = clamp(t - P.lt, 0, 0.5), k = 1 - Math.exp(-dt * 13); P.lt = t; P.x += (tx - P.x) * k; P.y0 += (ty - P.y0) * k; const mv = Math.abs(tx - P.x) > 3; drawSuit(q, S, P.x, P.y0 - (mv ? 3 + Math.abs(Math.sin(t * 14)) * 3 : 0), t, d < 0, easeOut(clamp((t - P.t0) / 0.42, 0, 1))); } };
      V.agSuitP = P; (V.props = V.props || []).push(P);
    }
    for (const u of F.units) if (u.agPil > 0 && !u.down && !(V.agCol && V.agCol[u.id] && V.agCol[u.id].F === F && !V.agCol[u.id].off)) {
      const v = V.of(u); if (!v) continue; const P = { F, t0: F.t, t1: 1e9, y: () => (V.of(u) || v).y - 1.5, draw: (q, t) => { const w = V.of(u); if (!w || !(u.agPil > 0) || u.down) { P.off = true; P.t1 = 0; return; } const k = easeOut(clamp((t - P.t0 - 0.05) / 0.3, 0, 1)); columnAt(q, u.x - V.dirOf(u) * 13, u.y - 2, t, k, t - P.t0 < 0.5); } };
      (V.agCol = V.agCol || {})[u.id] = P; (V.props = V.props || []).push(P);
    }
  }
  // over their heads and round the blade
  const df0 = View.drawFx; View.drawFx = function (q, t) {
    const r = df0.apply(this, arguments), F = this.F; if (!F || !F.units) return r;
    try {
      for (const u of F.units) {
        const v = this.of(u); if (!v || v.alpha <= 0 || u.down) continue;
        if (u.side === 'enemy') { if (u.agBolt && u.agBolt.length) { const k = clamp((t - (u.agBoltT || 0)) / 0.25, 0, 1), fl = (t * 1.3 + u.id) % 1; cloudAt(q, v.x + Math.sin(t * 0.9) * 2, topOf(v) - 15 + (1 - k) * -6, t, 0.35 + 0.65 * easeOut(k), fl > 0.94); if (fl > 0.94 && !this.calm) px(q, v.x - 2, topOf(v) - 8, 1, 4, BOLT[3]); } continue; }
        if (u.agCoins) { const d = this.dirOf(u); for (let i = 0; i < u.agCoins; i++) { const p = coinSpot(v, i, u.agCoins, t), k = i === u.agCoins - 1 && u.agCoinT ? clamp((t - u.agCoinT) / 0.36, 0, 1) : 1; coinAt(q, lerp(v.x + d * 9, p.x, k), lerp(v.y - 28, p.y, k) - Math.sin(Math.PI * k) * (k < 1 ? 16 : 0), t * (k < 1 ? 22 : 5) + i * 1.3); } }
        const a = F.act; if (a && a.agHalfOn && a.actor === u && !a.agEnd) wholeBlade(this, q, u, t);
      }
      if (F.agHandK && F.agHandBy && !F.agHandBy.down) { const v = this.of(F.agHandBy); if (v) coatAt(q, v.x - this.dirOf(F.agHandBy) * 15, topOf(v) + 6 + Math.sin(t * 3) * 1.5, Math.sin(t * 4) * 0.12, 1); }
    } catch (er) { if (!this.agErr) { this.agErr = true; console.error('arena gear', er); } }
    return r;
  };
  const coinSpot = (v, i, n, t) => ({ x: v.x + (i - (n - 1) / 2) * 9, y: topOf(v) - 11 - (i % 2) * 3 + Math.sin(t * 2.4 + i) * 1.3 });
  const coatAt = (q, x, y, a, k) => { const c = typeof itemArt === 'function' && itemArt('handMeDown', false); if (!c) return; q.save(); q.translate(Math.round(x), Math.round(y)); q.rotate(a); q.scale(k, 1); q.drawImage(c, -7, -7); q.restore(); };
  FXK.agCoatK = (q, e, u, dt) => { const k = smooth(clamp(dt / e.fly, 0, 1)), w = e.v, x = lerp(e.x0, w.x, k), y = lerp(e.y0, w.y - 19, k) - Math.sin(Math.PI * k) * 24, land = dt - e.fly; if (land < 0) return coatAt(q, x, y, Math.sin(dt * 17) * 0.4, 0.8 + 0.3 * Math.sin(dt * 26)); q.save(); q.globalAlpha *= clamp(1 - land / 0.3, 0, 1); q.translate(Math.round(w.x - (e.dir || 1) * 2), Math.round(w.y - 18)); q.scale(1.2, 1.2); const c = itemArt('handMeDown', false); q.drawImage(c, -7, -6); q.restore(); };
  // The Front Half: the rest of the sword, in light, round the piece he holds
  function wholeBlade(V, q, u, t) {
    const a = F0(V).act, E = edge(V, u), dx = E.p.x - E.g.x, dy = E.p.y - E.g.y, L = Math.hypot(dx, dy); if (L < 5) return; const ux = dx / L, uy = dy / L, in_ = clamp((t - a.t0) / 0.2, 0, 1), back = (1 - easeOut(in_)) * 26, N = L * 1.42, T = BX_FIRE, f = Math.floor(t * 20);
    for (let s = -4; s <= N; s += 0.8) { const w = s < 1 ? 3 : s < N * 0.66 ? 6.4 : Math.max(0.3, 6.4 * (1 - (s - N * 0.66) / (N * 0.34))), m = Math.ceil(w * 1.3); for (let j = -m; j <= m; j++) { const o = j / 1.3, ed = Math.abs(o) / w; if (s < L && s > 1 && ed < 0.55) continue; const X = Math.round(E.g.x + ux * (s - back) - uy * o), Y = Math.round(E.g.y + uy * (s - back) + ux * o); if (hash(X, Y + f, 6) < (ed > 0.8 ? 0.45 : 0.2) + (1 - in_) * 0.4) continue; fxPx(q, X, Y, ed > 0.8 ? T[2] : s > L ? (ed < 0.3 ? T[4] : T[3]) : T[3]); } }
  }
  const F0 = V => V.F;
  const vr0 = View.reset; if (vr0) View.reset = function () { this.agSeq = this.agPose = this.agSuitP = this.agCol = null; this.agErr = false; this.agEyesTill = 0; return vr0.apply(this, arguments); };

  // ---------------------------------------------------------------- as it happens
  const seq = (V, was, L) => { V.agSeq = { F: V.F, was, L }; };
  const AgFx = {
    agStone(V, e, T) {
      const v = V.of(e.unit), d = V.dirOf(e.unit), k = [0.84, 0.42, 0.52, 0.8, 0.2][e.n - 1] || 0.5, x = v.x + d * 15, y = v.y - 1, at = T + 0.26; seq(V, e.n - 1, [[at, e.n]]);
      kind('agRock', { from: () => ({ x, y }), to: () => along(V, e.unit, k), up: 15, r: 3.2, seed: 3 + e.n, t0: T + 0.02, life: 0.24 }); Fx.dust({ x, y: v.y, dir: d, n: 4, t0: T + 0.02 }); Fx.dust({ x, y: v.y, dir: -d, n: 3, t0: T + 0.02 });
      const p = along(V, e.unit, k); kind('agChip', { x: p.x, y: p.y, a: -Math.PI / 2, n: 5, T: STN, seed: e.n, t0: at, life: 0.3 }); snd(V, 'agKnock', at - 0.01, e.n);
    },
    agThrow(V, e, T) {
      const u = e.from, d = V.dirOf(u), n = e.hits.length, k = M(u, 'agStones'), L = [], sum = new Map(); let last = T;
      e.hits.forEach((h, i) => { const tv = V.of(h.unit); if (!tv) return; const c = body(V, h.unit), t0 = T + 0.1 + i * 0.1, at = t0 + 0.13, X = c.x + (hash(i, 3, 1) - 0.5) * 12, Y = c.y + (hash(i, 4, 1) - 0.5) * 16; last = at; L.push([t0, (u.agSt || 0) + n - i - 1]);
        kind('agRock', { from: () => along(V, u, 0.7), to: () => ({ x: X, y: Y }), up: 9 + i * 2, r: 3.6, seed: 7 + i * 5, t0, life: 0.13 }); kind('agChip', { x: X, y: Y, a: d > 0 ? -0.5 : Math.PI + 0.5, n: 8, T: STN, seed: 20 + i, t0: at, life: 0.36 }); kind('agCrush', { hitBehind: h.unit, x: X, y: Y, seed: 30 + i, t0: at, life: 0.34 });
        tv.hit = { t0: at, amp: 2.6, dir: d, fl: 0.55 }; V.shake = { t0: at, amp: 2.5, dir: d, len: 0.14 }; snd(V, 'agKnock', at, 3 + i); sum.set(h.unit, (sum.get(h.unit) || 0) + 1); if (h.broke && V.breaks) V.breaks(h.unit, at); });
      seq(V, (u.agSt || 0) + n, L); for (const [o, c] of sum) if (!e.hits.some(h => h.unit === o && h.broke)) word(V, o, 'STAGGER +' + Math.round(c * k * 100) + '%', 'word', last + 0.05);
    },
    agQuarry(V, e, T) { const v = V.of(e.unit), d = V.dirOf(e.unit); kind('agSlab', { x: v.x + d * 12, y: v.y, dir: d, t0: T - 0.01, life: 0.72 }); Fx.dust({ x: v.x + d * 12, y: v.y, dir: d, n: 6, t0: T + 0.08 }); Fx.dust({ x: v.x + d * 10, y: v.y, dir: -d, n: 5, t0: T + 0.08 }); snd(V, 'agSlab', T + 0.03); },
    agBell(V, e, T) { const v = V.of(e.unit); kind('agBellK', { v, t0: T + 0.02, life: 1.2 }); lit(V, v.x, topOf(v) - 20, 46, [255, 214, 120], 0.3, T + 0.12, 0.4); snd(V, 'agStrokes', T + 0.12); word(V, e.unit, 'GOES NEXT', 'haste', T + 0.4).lift += 38; },          // (over the bell: what else it says about them comes under it)
    agBraid(V, e, T) {
      const b = hand(V, e.from), c = body(V, e.unit), d = V.dirOf(e.from), at = T + 0.13, by = V.toneOf(e.by), C = [by, CORDS[1], CORDS[2]]; kind('agCords', { x0: b.x, y0: b.y, x1: c.x, y1: c.y, C, hit: 0.12, t0: T, life: 0.62 });
      C.forEach((t5, i) => Fx.sparks({ x: c.x, y: c.y, dx: Math.cos(-0.9 + i * 0.9) * d, dy: Math.sin(-0.9 + i * 0.9), n: 6, speed: 150, t0: at, tones: [t5[4], t5[3], t5[2]] })); snd(V, 'agCord', T); SigFx.struck(V, e, at, e.from, 'taken', d); snd(V, 'hitGood', at);
    },
    agNotch(V, e, T) { const v = V.of(e.unit), d = V.dirOf(e.unit); kind('agTally', { v, n: e.n, t0: T + 0.05, life: 0.95 }); Fx.sparks({ x: v.x + d * 6, y: v.y - 26, dx: d, dy: -0.7, n: 7, speed: 130, t0: T + 0.02, tones: ['#ffffff', '#dfe6f2', '#8c98b0'] }); snd(V, 'agNotchS', T + 0.14, e.n); },
    agCoin(V, e, T) { e.unit.agCoinT = T; snd(V, 'agToss', T, e.n); },
    agShoot(V, e, T) { const v = V.of(e.unit), d = V.dirOf(e.unit), P = []; for (let i = 0; i < e.n; i++) P.push(coinSpot(v, i, e.n, T)); if (d < 0) P.reverse(); kind('agShots', { P, x: v.x + d * 10, y: v.y - 30, dir: d, t0: T, life: 0.1 + e.n * 0.1 + 0.4 }); P.forEach((p, i) => { snd(V, 'agShot', T + 0.1 + i * 0.1, i + 1); lit(V, p.x, p.y, 26, [255, 224, 150], 0.45, T + 0.1 + i * 0.1, 0.1); }); word(V, e.unit, 'ULTIMATE +' + Math.round(M(e.unit, 'agCoin') * e.n * 100) + '%', 'word', T + 0.12 + e.n * 0.1); },
    agThread(V, e, T) { const a = V.of(e.from), b = V.of(e.unit); if (!b) return; const A = a ? { x: a.x, y: a.y - 28 } : { x: b.x - 60, y: b.y - 30 }; kind('agThreadK', { from: () => (a && a.alpha > 0 ? { x: a.x + V.dirOf(e.unit) * 4, y: a.y + Math.min(0, a.lift || 0) - 27 } : A), to: () => along(V, e.unit, 0.12), t0: T, life: 0.66 }); kind('dGlint', { x0: b.x + 6, y0: b.y - 26, x1: b.x + V.dirOf(e.unit) * 34, y1: b.y - 28, s: 7, T: THR, t0: T + 0.38, life: 0.2 }); snd(V, 'agTaut', T); },
    agSoon(V, e, T) { const v = V.of(e.unit); if (!v) return; kind('agRoadK', { v, dir: V.dirOf(e.unit), floor: true, t0: T, life: 0.62 }); snd(V, 'agRoad', T); word(V, e.unit, 'TURN ' + Math.round(M(e.unit, 'agLine') * 100) + '% SOONER', 'haste', T + 0.12); },
    agCloud(V, e, T) { e.unit.agBoltT = T; snd(V, 'agRumble', T + 0.05); },
    agThunder(V, e, T) {
      const v = V.of(e.unit), c = body(V, e.unit), at = T + 0.24, y0 = topOf(v) - 14, y1 = v.y + 1; snd(V, 'agRumble', T); snd(V, 'agBolt', at); kind('agFork', { x: v.x, y0, y1, seed: 11 + (e.unit.id || 0) * 3, t0: at, life: 0.46 });
      kind('agCloudK', { x: v.x, y: y0 - 4, t0: T, life: 0.24 }); lit(V, v.x, c.y, 76, [190, 214, 255], 0.4, at, 0.14); V.shake = { t0: at, amp: 6, dir: 0, down: true, len: 0.24 }; Fx.sparks({ x: v.x, y: y1, dx: 0, dy: -1, n: 14, speed: 190, t0: at, tones: [BOLT[4], BOLT[3], BOLT[2]] }); SigFx.struck(V, e, at, e.from, 'taken', V.dirOf(e.from)); v.hit = { t0: at, amp: 5, dir: V.dirOf(e.from), hold: 0.05, fl: 1.1 };
    },
    agLit(V, e, T) { kind('agLampK', { at: () => { const p = hand(V, e.unit), q = AG_LAMPS[e.n - 1] || [0, 0], o = AgShow.top || { x: 0, y: 0 }; return { x: p.x + o.x + q[0], y: p.y + o.y + q[1] }; }, t0: T + 0.02, life: 0.5 }); const p = hand(V, e.unit); lit(V, p.x, p.y - 6, 40, [255, 210, 120], 0.35, T + 0.02, 0.4); snd(V, 'agLamp', T + 0.02, e.n); },
    agDark(V, e, T) { snd(V, 'agPuff', T); },
    agSuitUp(V, e, T) { snd(V, 'agSuitS', T + 0.05); word(V, e.unit, 'THE SUIT STANDS', 'word', T + 0.5); },
    agSuitHit(V, e, T) { if (V.agSuitP && V.agSuitP.F === V.F) V.agSuitP.stay = { w: V.of(e.unit), t: T + 0.55 };
      const S = V.F.agSuit, P = V.agSuitP, d = V.dirOf(e.suit), v = V.of(e.unit), x = P && P.S === S ? P.x : v.x + d * 15, y = P && P.S === S ? P.y0 : v.y, was = { max: S.max, n: e.n + 1 }, now = { max: S.max, n: e.n };
      SUIT.forEach((p, i) => { if (gone(p, was) || !gone(p, now)) return; kind('agPieceK', { p: p[1], x: x + (d < 0 ? -p[2] - p[1][0].length : p[2]), y: y + p[3], fl: y - 2, vx: -d * (30 + 60 * hash(i, 3, 5)), vy: -70 - 60 * hash(i, 4, 5), t0: T, life: 0.9 }); });
      Fx.sparks({ x: x + d * 6, y: y - 26, dx: -d, dy: -0.5, n: 14, speed: 190, t0: T, tones: ['#ffffff', '#bcc8dc', '#ffe49a'] }); kind('agDent', { x: x + d * 7, y: y - 24, dir: d, seed: e.n + 3, t0: T, life: 0.3 }); kind('agChip', { x: x + d * 7, y: y - 24, a: d > 0 ? -2.2 : -0.9, n: 9, T: ['#10131e', '#4c5878', '#8290ae', '#bcc8dc', '#f2f6fc'], seed: 40 + e.n, t0: T, life: 0.5 }); V.shake = { t0: T, amp: 4, dir: -d, len: 0.2 }; snd(V, e.n ? 'agClank' : 'agSuitOff', T); word(V, e.unit, e.n ? e.n + (e.n > 1 ? ' HITS LEFT' : ' HIT LEFT') : 'SUIT BROKEN', 'word', T + 0.08);
    },
    agHush(V, e, T) { const v = V.of(e.unit), d = V.dirOf(e.unit); kind('agSteps', { x: v.x + d * 16, y: v.y + 1, dx: -d, n: 4, floor: true, t0: T, life: 0.8 }); snd(V, 'agHushS', T); },
    agPast(V, e, T) { const v = V.of(e.unit), d = V.dirOf(e.unit); kind('agSteps', { x: v.x + d * 4, y: v.y + 1, dx: -d, n: 5, floor: true, t0: T, life: 0.9 }); snd(V, 'agHushS', T); word(V, e.unit, 'NOT SEEN', 'word', T + 0.1); },
    agEye(V, e, T) { const v = V.of(e.unit), P = (e.unit.agBook || [])[e.n - 1]; kind('agEyeSmall', { v, dir: V.dirOf(e.unit), T: elTones(P && P.el), t0: T, life: 0.74 }); snd(V, 'agLid', T, e.n - 1); },
    agEyes(V, e, T) {
      const u = e.unit, v = V.of(u), d = V.dirOf(u), y = topOf(v) - 24; V.agEyesTill = T + 1; V.agEyesF = V.F;
      e.els.forEach((el, i) => {
        const X = v.x + (i - 1) * 33 + d * 8, Y = y - (i === 1 ? 11 : 0), T5 = elTones(el), t0 = T + i * 0.07, sh = T + 0.46 + i * 0.17, H = (e.hits || []).filter(h => h.i === i), L = (e.heals || []).filter(h => h.i === i), f = (H[0] || L[0] || {}).unit, aim = f && V.of(f) ? body(V, f) : { x: X + d * 90, y: Y + 40 };
        kind('agEyeBig', { x: X, y: Y, T: T5, ax: aim.x, ay: aim.y, sh: sh - t0, seed: 5 + i, t0, life: sh - t0 + 0.38 }); snd(V, 'agLid', t0, i); lit(V, X, Y, 34, elLit(el), 0.24, t0, 0.4); if (H.length || L.length) snd(V, 'agStare', sh, i);
        for (const h of H) { const c = body(V, h.unit); kind('agBeam', { x0: X, y0: Y, x1: c.x, y1: c.y, T: T5, t0: sh, life: 0.26 }); kind('agIris', { hitBehind: h.unit, x: c.x, y: c.y, T: T5, seed: 3 + i, t0: sh + 0.05, life: 0.42 }); lit(V, c.x, c.y, 44, elLit(el), 0.35, sh + 0.05, 0.2); SigFx.struck(V, h, sh + 0.06, u, 'taken', d); snd(V, 'hitGood', sh + 0.06); }
        for (const h of L) { const w = V.of(h.unit); if (!w) continue; const c = body(V, h.unit); kind('agBeam', { x0: X, y0: Y, x1: c.x, y1: c.y, T: PALE, t0: sh, life: 0.3, w: 2 }); healed(V, h, sh + 0.06); }
      });
      if (e.ward) word(V, u, 'SHIELD +' + Math.round(e.ward), 'word', T + 0.9);
    },
    agHandOff(V, e, T) { snd(V, 'agFlap', T, 1); },
    agHand(V, e, T) { const v = V.of(e.unit), f = e.from && V.of(e.from), x0 = f ? f.x - V.dirOf(e.unit) * 15 : v.x - V.dirOf(e.unit) * 70, y0 = f ? topOf(f) + 6 : v.y - 60; kind('agCoatK', { v, x0, y0, fly: 0.32, t0: T, life: 0.64 }); snd(V, 'agFlap', T, 2); snd(V, 'agFlap', T + 0.3, 3); lit(V, v.x, v.y - 26, 36, [255, 206, 150], 0.3, T + 0.32, 0.25); word(V, e.unit, 'DAMAGE +' + Math.round((e.unit.agLent || 0) * 100) + '%', 'word', T + 0.36); },
    agShadow(V, e, T) {
      const u = e.from, v = V.of(u), F = V.F; if (!v) return; const d = V.dirOf(u), hits = e.hits.filter(h => V.of(h.unit)); if (!hits.length) return;
      const P = (V.agPose && V.agPose[u.id]) || v.p, far = u.kind !== 'hero' && u.kind !== 'duelist', rest = v.art.poses[v.art.rest] || v.art.poses.home || v.art.poses.idle, at = T + 0.52, tv = V.of(hits[0].unit), x0 = v.x - d * 14, y0 = v.y - 3, x1 = far ? x0 : tv.x - d * clamp((tv.art.hitX || 6) + 26, 30, 46), y1 = far ? y0 : tv.y + 2, A = {}, B = {};
      const S = { F, t0: T, t1: T + 1.12, y: t => (t < T + 0.36 || far ? y0 : y1), draw: (q, t) => {
        const dt = t - T, up = dt < 0.24 ? 0.06 + 0.94 * easeOut(dt / 0.24) : dt > 0.88 ? 1 - smooth(clamp((dt - 0.88) / 0.22, 0, 1)) : 1, go = far ? 0 : clamp((dt - 0.34) / 0.16, 0, 1), k = go * go, x = lerp(x0, x1, k), y = lerp(y0, y1, k) - Math.sin(Math.PI * k) * 9, hitP = t >= at - 0.03, p = hitP ? P : rest, D = hitP ? B : A; if (up < 0.05) return;
        if (!D.dk) { D.dk = {}; D.vi = {}; const c = { flip: false }; v.art.draw(Object.assign({}, p, c), D.dk, { tint: { color: '#120a26', a: 0.95 } }); v.art.draw(Object.assign({}, p, c), D.vi, { tint: { color: '#8a68f0', a: 1 } }); }
        const one = (st, ox, oy) => { q.save(); q.translate(Math.round(x) + ox, Math.round(y) + oy); if (v.flip) q.scale(-1, 1); q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, Math.round(st.oy * up), st.w, Math.max(1, Math.round(st.h * up))); q.restore(); };
        px(q, x - 13, y - 1, 26, 3, '#0a0716'); px(q, x - 9, y - 2, 18, 5, '#0a0716'); for (const [a, b] of [[-1, 0], [1, 0], [0, -1]]) one(D.vi, a, b); one(D.dk, 0, 0);
      } };
      (V.props = V.props || []).push(S); snd(V, 'agShade', T); snd(V, far ? 'agDartS' : 'agShadeCut', at - (far ? 0.12 : 0.05));
      hits.forEach((h, i) => { const c = body(V, h.unit), t1 = at + i * 0.06; if (far) kind('agDart', { x0: x0 + d * 16, y0: y0 - 28, x1: c.x, y1: c.y, t0: t1 - 0.13, life: 0.13 }); kind('agRake', { hitBehind: h.unit, x: c.x, y: c.y, dir: d, seed: 3 + i, t0: t1, life: 0.44 }); Fx.sparks({ x: c.x, y: c.y, dx: d, dy: -0.4, n: 12, speed: 190, t0: t1, tones: [NGT[4], NGT[3], NGT[2]] }); lit(V, c.x, c.y, 46, [150, 110, 250], 0.4, t1, 0.2); SigFx.struck(V, h, t1, u, 'taken', d); snd(V, 'hitGood', t1); }); V.shake = { t0: at, amp: 4, dir: d, len: 0.2 };
    },
    agHalf(V, e, T) { snd(V, 'agLock', T + 0.12); const p = along(V, e.unit, 0.05); Fx.sparks({ x: p.x, y: p.y, dx: V.dirOf(e.unit), dy: -0.5, n: 10, speed: 130, t0: T + 0.18, tones: ['#ffffff', BX_FIRE[4], BX_FIRE[3]] }); lit(V, p.x, p.y, 40, [255, 170, 90], 0.45, T + 0.18, 0.2); word(V, e.unit, 'DAMAGE +' + Math.round(M(e.unit, 'agHalf') * 100) + '%', 'word', T + 0.2); },
    agWrite(V, e, T) { const v = V.of(e.unit), d = V.dirOf(e.unit); kind('agSheetK', { at: () => ({ x: v.x + d * 16, y: topOf(v) - 21 }), w: 9, h: 12, wr: 0.5, T: elTones(e.el), t0: T, life: 0.95 }); snd(V, 'agScratch', T + 0.1); word(V, e.unit, 'SPELL RECORDED', 'word', T + 0.5); },
    agPageOpen(V, e, T) { const v = V.of(e.unit), d = V.dirOf(e.unit); kind('agSheetK', { at: () => ({ x: v.x + d * 16, y: topOf(v) - 21 }), w: 9, h: 12, wr: 9, T: WHT, t0: T, life: 0.7 }); snd(V, 'agTurn', T); word(V, e.unit, 'NEW PAGE', 'word', T + 0.2); },
    agPage(V, e, T) {
      const u = e.unit, v = V.of(u), d = V.dirOf(u), T5 = elTones(e.el), X = v.x + d * 20, Y = topOf(v) - 31, at = T + 0.62; kind('agSheetK', { at: () => ({ x: X, y: Y }), w: 15, h: 19, wr: 0.01, turn: true, read: 0.38, T: T5, t0: T, life: 1.05 }); snd(V, 'agTurn', T); snd(V, 'agVerseS', at - 0.18); word(V, u, String(e.name || '').toUpperCase(), 'word', T + 0.15); lit(V, X, Y, 46, elLit(e.el), 0.3, T + 0.2, 0.45);
      (e.hits || []).forEach((h, i) => { const c = body(V, h.unit), t1 = at + i * 0.08; if (!V.of(h.unit)) return; kind('agVerse', { x0: X, y0: Y, x1: c.x, y1: c.y, T: T5, t0: t1 - 0.2, life: 0.4 }); kind('agBloom', { hitBehind: h.unit, x: c.x, y: c.y, T: T5, seed: i, t0: t1, life: 0.46 }); lit(V, c.x, c.y, 56, elLit(e.el), 0.45, t1, 0.22); SigFx.struck(V, h, t1, u, 'taken', d); snd(V, 'hitGood', t1); if (!i) V.shake = { t0: t1, amp: 5, dir: d, len: 0.22 }; });
      (e.heals || []).forEach((h, i) => { const w = V.of(h.unit); if (!w) return; const c = body(V, h.unit); kind('agVerse', { x0: X, y0: Y, x1: c.x, y1: c.y, T: PALE, t0: at - 0.2 + i * 0.05, life: 0.4 }); healed(V, h, at + i * 0.05); }); if (e.ward) word(V, u, 'SHIELD +' + Math.round(e.ward), 'word', at + 0.1);
    },
    agCuts(V, e, T) {
      const v = V.of(e.unit), at = v.hit && v.hit.t0 > e.t ? v.hit.t0 : T + SLOW.hit, c = body(V, e.unit), d = V.dirOf(e.from), n = Math.min(e.n, 9), gap = Math.min(9, 44 / Math.max(1, n)), real = q => (V.slowmo ? V.realAfter(Math.max(0, q)) : Math.max(0, q)); for (let i = 0; i < n; i++) { const t0 = at + 0.03 + i * 0.045, y = c.y + (i - (n - 1) / 2) * gap; kind('agCutK', { x: c.x, y, dir: d, t0, life: 0.5 - i * 0.01 }); Sfx.real('agTick', real(t0 - T), i); }
      if (n > 1) word(V, e.unit, n + ' EVEN CUTS', 'word', at + 0.1 + n * 0.045); if (e.more > 0) SigFx.struck(V, { unit: e.unit, dmg: e.more, killed: false }, at + 0.06 + n * 0.045, e.from, 'taken', d);
    },
    agPillar(V, e, T) { const u = e.unit; snd(V, 'agColumn', T + 0.03); Fx.dust({ x: u.x - V.dirOf(u) * 13, y: u.y - 2, dir: -1, n: 5, t0: T + 0.05 }); Fx.dust({ x: u.x - V.dirOf(u) * 13, y: u.y - 2, dir: 1, n: 5, t0: T + 0.05 }); lit(V, u.x - V.dirOf(u) * 13, u.y - 56, 50, [255, 232, 160], 0.4, T + 0.3, 0.5); word(V, u, 'NEXT HIT HALVED', 'word', T + 0.35).lift += 31; },
    agPillarHit(V, e, T) { const u = e.unit, x = u.x - V.dirOf(u) * 13; lit(V, x, u.y - 50, 60, [255, 236, 180], 0.55, T, 0.22); snd(V, 'agColumnHit', T); if (!e.n) kind('agShardK', { x, y: u.y - 2, seed: 4, t0: T, life: 0.7 }); Fx.sparks({ x, y: u.y - 52, dx: 0, dy: -1, n: 12, speed: 140, t0: T, tones: PALE.slice(2).reverse() }); },
  };
  const healed = (V, h, T) => { const w = V.of(h.unit); if (!w) return; Fx.kind('motes', { x: w.x, y: w.y - 4, w: 13, n: 9, tones: [PALE[4], PALE[3], PALE[2]], t0: T, life: 0.7 }); word(V, h.unit, Math.round(h.heal), 'heal', T); lit(V, w.x, w.y - 24, 40, [255, 232, 170], 0.3, T, 0.3); };
  const AG_LAMPS = [[3.6, 5], [-2.6, 2.4], [4.4, 0], [-2.4, -3], [1.6, -6]];
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments), u = e.unit;
    if (e.type === 'land' && e.act && e.act.actor.side === 'hero') { const v = this.of(e.act.actor); if (v && v.p && M(e.act.actor, 'agShadow')) (this.agPose = this.agPose || {})[e.act.actor.id] = Object.assign({}, v.p); }
    if (e.type === 'follow' && e.id === 'farLight' && typeof FollowFx !== 'undefined') { try { FollowFx.draw(this, e.from, e.t + (e.at || 0)); } catch (er) { console.error('arena gear', er); } }
    if (AgFx[e.type] && u && this.of(u)) { try { AgFx[e.type](this, e, e.t); } catch (er) { console.error('arena gear ' + e.type, er); } }
    return r;
  };
  // her shot after an attack that got nothing
  if (typeof FollowFx !== 'undefined') FollowFx.farLight = function (V, e, t0) {
    const v = V.of(e.from), tv = V.of(e.unit); if (!tv) return; const d = V.dirOf(e.from), c = body(V, e.unit), fly = FOLLOW.farLight.hit, rr = v && v.react, bench = rr && rr.kind === 'fuBench', x0 = (bench ? rr.X : v ? v.x : c.x - d * 150) + d * 12, y0 = bench ? rr.Y - 67 : (v ? v.y : c.y + 20) - 21;
    kind('agRay', { x0, y0, x1: c.x, y1: c.y, fly, t0, life: fly + 0.22 }); kind('agFarHit', { hitBehind: e.unit, x: c.x, y: c.y, t0: t0 + fly, life: 0.5 }); Fx.sparks({ x: c.x, y: c.y, dx: d, dy: 0, n: 12, speed: 210, t0: t0 + fly, tones: [FAR[4], FAR[3], FAR[2]] }); lit(V, x0, y0, 34, [180, 230, 255], 0.45, t0, 0.16); lit(V, c.x, c.y, 60, [180, 230, 255], 0.45, t0 + fly, 0.25);
    snd(V, 'agFarS', t0); this.land(V, e, t0 + fly, d, 'good', 5); snd(V, 'hitGood', t0 + fly);
  };
}

// ================================================================ One Favor: what you see
// He drops in beside the party with his hands in his pockets, walks a few steps up the road, takes hold of the thing on his back and goes down low. Then
// he is past them all, with his back to them, and there is only a line as thin as a hair through each of them. He lifts the long blade off the floor and
// slides it home, and at the click every line comes open at once, they and the place behind them. It falls shut, and he walks off with one hand up.
// Nobody else moves for it. Seconds after he is called: FV_T. The enemies' halves: the wrap of sprDraw below, so it works on whatever they look like.
const Favor = { S: null, L: [] };          // S: he is here. L: the line through each of them, kept until the turn they lose
if (typeof View !== 'undefined' && typeof FX_KINDS !== 'undefined' && typeof Fx !== 'undefined' && typeof nobRig === 'function' && typeof N3 !== 'undefined' && typeof lcScene === 'function' && typeof lsCutUp === 'function') {
  const Z = { land: 0.42, up: 0.86, say: 0.95, stop: 2.1, grip: 2.42, low: 3.12, go: 3.76, out: 3.88, lift: 4.62, home: 5.26, hit: ArenaFavor.T.hit }; Z.shut = Z.hit + 0.44; Z.off = Z.hit + 0.6;
  const INK = '#07060c', OIL = ['#58e8b4', '#f080c8', '#6a8cf8'], oil = v => OIL[((Math.floor(v) % 3) + 3) % 3], U = (s, a, b) => clamp((s - a) / (b - a), 0, 1), still = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced';
  const px = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };

  // ---- him
  const A = (...o) => Object.assign({}, NOB_BASE, ...o), out = { pk: 0, pl: 1 }, P = {
    fall: A({ rt: 8, ff: 4, ffy: 7, fb: -5, fby: 12, tip: 8, lean: 0, cl: 1.7, ba: 6 }), land: A({ rt: 28, hx: -1, drop: 11.5, ff: 11, fb: -9, tip: 4, lean: 1, cl: 0.9 }), stand: A({ tip: 4, cl: 0.25 }),
    walk: A({ gt: 1, lean: 0, tip: -2, cl: 0.14 }), stop: A({ tip: 12, cl: 0.1 }),
    up: A({ gr: 1, rt: 4, lean: 0, tip: 6, ey: 2, cl: 0.2, ba: 6 }), low: A({ gr: 1, ff: 13, fb: -12, drop: 7, rt: 20, tip: 0, ey: 2, cl: 0.8, ba: 2 }), low2: A({ gr: 1, ff: 14, fb: -13, drop: 8.5, rt: 24, tip: -4, ey: 2, cl: 1.2, ba: 0 }),
    run: A({ gr: 1, ff: 13, fb: -16, fby: 5, drop: 7, rt: 32, hx: 3, tip: -10, ey: 2, cl: 1.6, ba: -4 }),
    past: A(out, { rHx: -17, rHy: -15, rt: 20, hx: 3, drop: 9.5, ff: 18, fb: -15, tip: -8, ey: 1, cl: 1.9 }), past2: A(out, { rHx: -17, rHy: -14, rt: 18, hx: 3, drop: 9.5, ff: 18, fb: -15, tip: -2, ey: 1, cl: 0.35 }),
    lift: A(out, { rHx: -9, rHy: -38, rt: -2, hx: 0, drop: 2, ff: 8, fb: -7, tip: 2, ey: 1, cl: 0.4 }), inn: A(out, { rHx: -5, rHy: -52, rt: -4, tip: 8, ey: 1, cl: 0.25 }), inn2: A(out, { rHx: -5.6, rHy: -47, rt: -2, tip: 11, ey: 1, cl: 0.2 }),
    click: A(out, { rHx: -6, rHy: -41, rt: 3, drop: 1, tip: 16, ey: 1, cl: 0.7 }), wave: A({ gt: 1, lean: 0, tip: -2, cl: 0.14, pl: 0, lHx: 8, lHy: -50 }),
  };
  const K = [[Z.land - 0.02, 'fall', 0], [Z.land + 0.04, 'land', 0.06, 'out'], [Z.land + 0.2, 'land', 0], [Z.up - 0.02, 'stand', 0.24], [Z.up + 0.1, 'walk', 0.12], [Z.stop - 0.08, 'walk', 0], [Z.stop + 0.1, 'stop', 0.18], [Z.grip - 0.26, 'stop', 0], [Z.grip, 'up', 0.26], [Z.grip + 0.24, 'up', 0], [Z.low, 'low', 0.44], [Z.go - 0.05, 'low2', 0.55, 'lin'],
    [Z.go, 'run', 0.05, 'in'], [Z.out, 'run', 0], [Z.out + 0.02, 'past', 0.02, 'lin'], [Z.lift, 'past2', 0.7, 'out'], [Z.lift + 0.4, 'lift', 0.4], [Z.home, 'inn', 0.24], [Z.hit - 0.06, 'inn2', 0.38, 'lin'], [Z.hit, 'click', 0.06, 'in'], [Z.off, 'click', 0], [Z.off + 0.26, 'stand', 0.26], [Z.off + 0.5, 'wave', 0.24]].map(([t, pose, i, ease]) => ({ t, pose, in: i || 0.001, ease }));
  const LEAVE = Z.off + 0.34, PACE = 48;
  // where his feet are, how far he has walked, and how high up he is (below nothing: off the floor)
  const at = (S, s) => {
    if (s < Z.land) { const k = U(s, 0, Z.land); return { x: S.x0, d: 0, lift: -260 * (1 - k * k) }; }
    if (s < Z.go) { const k = U(s, Z.up, Z.stop), e = k < 0.12 ? k * k / 0.24 : k > 0.88 ? 1 - (1 - k) * (1 - k) / 0.24 : k; const x = lerp(S.x0, S.x1, clamp((e - 0.06 * 0) / 1, 0, 1)); return { x, d: x - S.x0, lift: 0 }; }
    if (s < Z.out) return { x: lerp(S.x1, S.x2, U(s, Z.go, Z.out)), d: 0, lift: 0, gone: true };
    const w = PACE * Math.max(0, s - LEAVE); return { x: S.x2 + w, d: w, lift: 0 };
  };
  const body = (S, s) => {
    if (S.ps === s) return S.pb; const w = at(S, s), p = Object.assign({}, poseAt(K, P, 'fall', s)); if (p.gt > 0.02) nobWalk(p, w.d, p.gt); const R = nobBar(p, nobRig(p));
    S.ps = s; return (S.pb = { w, p, h: { x: w.x + R.hand.x, y: S.y + w.lift + R.hand.y } });
  };
  // the blade: from his hand, which way it points (0 ahead of him, 90 up, 180 behind) and how long it is just now. It is all the way out as he comes to rest
  const blade = (S, s) => {
    if (s < Z.out - 0.01 || s >= Z.hit) return null; const { h } = body(S, s), lie = 180 + Math.asin(clamp((S.y - 1 - h.y) / S.len, 0, 0.9)) / D2R, up = smooth(U(s, Z.lift + 0.02, Z.lift + 0.42)), ov = smooth(U(s, Z.lift + 0.36, Z.home)), inn = U(s, Z.home - 0.02, Z.hit - 0.05);
    const an = lerp(lerp(lie, 98, up), 244, ov), L = S.len * lerp(lerp(lerp(1, 0.46, up), 0.2, ov), 0.05, inn * inn * 0.35 + inn * 0.65); return { A: h, B: { x: h.x + Math.cos(an * D2R) * L, y: h.y - Math.sin(an * D2R) * L }, L, low: up < 0.5 };
  };
  const steel = (q, S, s, t) => { const b = blade(S, s); if (b && b.L > 9) N3.stretch(q, b.L > 60 ? 'blade' : 'bar', b.A, b.B, t, 1, b.L > 60 ? undefined : 0); };
  const him = (q, S, t) => {
    const s = t - S.t0, { w, p } = body(S, s), v = S.v; v.x = w.x; v.y = S.y; v.lift = w.lift; const cloth = View.clothOf(v, p, t); if (w.gone) return; const L = Light.at(w.x); ART.nobody.draw(p, S.st, { cloth });
    sprShadow(q, S.st, w.x, S.y, L.sx, L.sy, L.sh * clamp(1 + w.lift / 130, 0, 1)); sprDraw(q, S.st, w.x, S.y + w.lift, { shade: L.shade, rimL: L.rimL, rimR: L.rimR });
  };

  // ---- the lines. each: { u, x, y: its middle on the stage, rx, ry: that from the enemy's feet, vx, vy: which way it runs, t0 }
  const SLANT = [-27, 34, -64, 12, 58], open = s => (s < 0 ? 0 : s < 0.05 ? 1.15 * easeOut(s / 0.05) : s < Z.shut - Z.hit ? 1 + 0.15 * Math.exp(-(s - 0.05) * 14) : 1 - U(s, Z.shut - Z.hit, Z.shut - Z.hit + 0.055) ** 2);
  // how far an enemy's body reaches to the left and to the right of where it stands, from its picture as it is now (the thinnest of it doesn't count)
  const reach = v => {
    const st = v.st; try {
      if (!st || !st.w) throw 0; const D = st.c.getContext('2d').getImageData(0, 0, st.w, st.h).data, N = new Array(st.w).fill(0); for (let i = 3, k = 0; i < D.length; i += 4, k++) if (D[i] > 100) N[k % st.w]++; const m = Math.max(...N) * 0.15, a = N.findIndex(n => n >= m), b = st.w - 1 - N.slice().reverse().findIndex(n => n >= m), sc = st.sc || 1;
      return v.flip ? [st.ox + b * sc, -st.ox - a * sc] : [-st.ox - a * sc, st.ox + b * sc];
    } catch (e) { const w = v.art.wide || 34; return [w, w]; }
  };
  const begin = (V, a) => {
    const H = V.F.units.filter(u => u.side === 'hero' && !u.down), E = ArenaFavor.foes(V.F); if (!E.length || !H.length) return; const W = E.map(u => reach(V.of(u)).map(n => clamp(n, 12, 130)));
    const front = Math.max(...H.map(u => u.x)), near = Math.min(...E.map((u, i) => u.x - W[i][0])), far = Math.max(...E.map((u, i) => u.x + W[i][1])), x0 = front + 40, x1 = clamp(near - 50, x0 + 16, x0 + 62), x2 = clamp(far + 28, x1 + 90, AW - (still() ? 60 : 42)), y = Math.round(E.reduce((n, u) => n + u.y, 0) / E.length) + 2;
    const S = { F: V.F, a, t0: a.t0, x0, x1, x2, y, back: Math.min(...E.map(u => u.y)) - 1.2, near, far, left: Math.min(...H.map(u => u.x)), len: clamp(x2 - x1 - 6, 110, 300), st: {}, v: { x: x0, y, lift: 0, art: Object.create(ART.nobody, { mirror: { value: false } }), u: { id: 0, kind: 'nobody', side: 'enemy', mem: {} } }, c: 0, n: 0 };
    S.C = E.map((u, i) => { const c = SigFx.body(V, u), an = SLANT[i % SLANT.length] * D2R, v = V.of(u); return { u, i, x: c.x, y: c.y, rx: c.x - v.x, ry: c.y - (v.y + (v.lift || 0)), vx: Math.cos(an), vy: Math.sin(an), t0: a.t0 + Z.go + 0.05 + i * 0.03 }; }); Favor.S = S; Favor.L = S.C.slice();
    const row = (y, draw, t1) => (V.props = V.props || []).push({ F: V.F, t0: a.t0, t1: a.t0 + t1, y: t => y(t - a.t0), draw }); row(() => S.y, (q, t) => him(q, S, t), 12); row(s => (s < Z.lift + 0.3 ? S.back : S.y), (q, t) => steel(q, S, t - S.t0, t), Z.hit);
    Fx.kind('agFvStage', { S, floor: true, t0: a.t0 + 0.4, life: Z.shut + 1.2 }); Fx.kind('agFvPull', { x: x1, y, t0: a.t0 + Z.grip + 0.2, life: Z.go - Z.grip - 0.16 }); Fx.kind('agFvRun', { x0: x1 + 8, x1: x2, y: y - 25, t0: a.t0 + Z.go, life: 0.32 });
  };
  const CUES = [[0.02, 'nobCloth'], [Z.land, 'nobLand'], [Z.grip - 0.24, 'nobCloth'], [Z.grip - 0.04, 'nobGrip'], [Z.low - 0.1, 'agFvHush'], [Z.go, 'agFvGo'], [Z.lift, 'agFvLift'], [Z.home, 'agFvIn'], [Z.hit, 'agFvOpen'], [Z.shut, 'agFvShut'], [Z.off + 0.1, 'nobCloth']];
  const dust = (x, y, n, t) => { for (const d of [1, -1]) Fx.dust({ x, y, dir: d, n, t0: t }); };
  const step = (V, t) => {
    const S = Favor.S, s = t - S.t0; if (S.F !== V.F || s > 11.5) { Favor.S = null; return; }
    while (S.c < CUES.length && s >= CUES[S.c][0]) { const id = CUES[S.c++][1]; if (s < CUES[S.c - 1][0] + 0.3) Sfx.play(id); }
    if (s >= Z.land && !S.l) { S.l = 1; dust(S.x0, S.y, 8, t); V.shake = { t0: t, amp: 2.4, len: 0.16, down: true }; } if (s >= Z.go && !S.g) { S.g = 1; dust(S.x1, S.y, 9, t); dust(S.x2 - 6, S.y, 7, t + 0.1); }
    const w = at(S, s), n = Math.floor(w.d / NOB_STEP + 0.5); if (n !== S.n) { if (n > S.n && w.x < AW + 20) { Sfx.play('nobStep'); if (n % 2) Fx.dust({ x: w.x, y: S.y, dir: 1, n: 2, t0: t }); } S.n = n; }
  };
  // the camera: on him while he gets ready, out over all of them for what he does
  const cam = (V, t) => {
    const S = Favor.S, f = V.camNow; if (!S || !f || still() || (typeof SisStep !== 'undefined' && SisStep.on)) return; const s = t - S.t0; if (s > Z.off + 1) return;
    const Y = z => FIGHT_Y - (lerp(FIGHT_Y, CAM.feet, Math.min(1, Math.max(0, (z - 1) / (CAM.z - 1)))) - AH / 2) / z, sh = (x, z) => ({ x, y: Y(z), z }), w = at(S, s), all = clamp((AW - 24) / (S.x2 + 44 - (S.left - 40)), 1, 1.4), wide = sh((S.x2 + 44 + S.left - 40) / 2, all), low = sh(S.x1 + 26, 1.85);
    const n = N3.cam(f, s, [[0, 0.4, sh(S.x0 + 4, 1.42)], [Z.up, Z.stop, sh(lerp(S.x1, S.near, 0.25), 1.55)], [Z.grip - 0.1, Z.go - 0.05, low], [Z.go - 0.01, Z.go + 0.12, wide], [Z.lift + 0.1, Z.home + 0.2, sh(lerp((S.near + S.far) / 2, S.x2, 0.35), Math.min(1.5, all * 1.12))], [Z.hit - 0.02, Z.hit + 0.08, wide], [Z.off, Z.off + 0.9, f]]), hw = AW / 2 / n.z; n.x = clamp(n.x, Math.min(hw - 8, AW / 2), Math.max(AW - hw + 8, AW / 2));          // (never past the edge of the picture)
   
    const jx = Cam.ox + (f.x - AW / 2) * APX * Cam.zoom, jy = Cam.oy + (f.y - AH / 2) * APX * Cam.zoom, jz = Cam.zoom / f.z; V.camNow = n; Cam.zoom = n.z * jz; Cam.ox = -(n.x - AW / 2) * APX * Cam.zoom + jx; Cam.oy = -(n.y - AH / 2) * APX * Cam.zoom + jy;
  };

  Object.assign(FX_KINDS, {
    // the place behind them all: it goes dark as he goes down; then the lines, and what they do to it. (The stage's own picture is taken, divided along them, and each piece put back a little way off)
    agFvStage(q, e, u0, dt, t) {
      const S = e.S, s = t - S.t0; if (Favor.S !== S) return; const dk = 0.5 * smooth(U(s, Z.grip - 0.1, Z.low + 0.3)) * (1 - 0.3 * smooth(U(s, Z.go, Z.go + 0.2))) * (1 - smooth(U(s, Z.shut, Z.shut + 0.7))), veil = () => { if (dk > 0.01) { q.fillStyle = 'rgba(8,6,18,' + dk.toFixed(3) + ')'; q.fillRect(-60, -60, AW + 120, AH + 120); } };
      const o = open(s - Z.hit), on = S.C.filter(c => t >= c.t0), k = 1 / Math.sqrt(Math.max(1, on.length)), sl = 9 * o * k, ap = 4.5 * o * k, Sc = o > 0.02 && !still() && on.length ? lcScene(S) : null;
      if (Sc) {
        if (!S.pc) S.pc = lsCutUp(S.C.map(c => ({ c: { c: { x: c.x, y: c.y }, vx: c.vx, vy: c.vy }, i: c.i }))); const G = Sc.g, T = new DOMMatrix([Sc.S, 0, 0, Sc.S, Sc.P, Sc.P]), Ti = T.inverse(); G.save(); G.setTransform(T); G.fillStyle = INK; G.fillRect(-60, -60, AW + 120, AH + 120);
        for (const c of S.pc) { let ox = 0, oy = 0; for (const [i, z] of c.side) { const L = S.C[i]; ox += (-L.vy * ap + L.vx * sl) * z; oy += (L.vx * ap + L.vy * sl) * z; } const M = T.multiply(new DOMMatrix().translate(Math.round(ox), Math.round(oy))); G.save(); G.setTransform(M); G.beginPath(); c.P.forEach((v, j) => (j ? G.lineTo(v[0], v[1]) : G.moveTo(v[0], v[1]))); G.closePath(); G.clip(); G.setTransform(M.multiply(Ti)); G.drawImage(Sc.pad, 0, 0); G.restore(); }
        G.restore();
      }
      veil();
      for (const c of on) {          // each of them right across: as thin as a hair until then, and a shine that goes along it as the blade goes home
        const g = easeOut(U(t, c.t0, c.t0 + 0.07)), flat = Math.abs(c.vx) > Math.abs(c.vy), m = flat ? c.vy / c.vx : c.vx / c.vy, run = clamp(Math.floor(1 / Math.max(0.06, Math.abs(m))), 1, 12), n0 = flat ? c.x : c.y, k0 = flat ? c.y : c.x, R = 700, th = Math.sqrt(1 + m * m) * (ap + 0.6), al = 1 - U(s, Z.shut + 0.1, Z.shut + 0.6), sh = lerp(-420, 420, U(s, Z.home + 0.02 + c.i * 0.03, Z.hit - 0.08)); if (al <= 0) continue;
        for (let z = -R * g; z < R * g; z += run) {
          const v = Math.round(n0 + z), w = k0 + z * m; if (al < 1 && hash2(v >> 2, c.i, 7) > al) continue; const b = (off, h, col) => { q.fillStyle = col; if (flat) q.fillRect(v, Math.round(w + off), run + 1, h); else q.fillRect(Math.round(w + off), v, h, run + 1); };
          if (o > 0.05) { b(-th, 1, '#ffffff'); b(-th - 1, 1, oil(v / 30 + 1)); b(th, 1, oil(v / 24 + s * 9 + c.i)); if (o > 0.9) b(th + 1, 1, '#ffffff'); } else { const d = Math.abs(z - sh), hot = s > Z.home && d < 46, new0 = t - c.t0 < 0.12; b(0, 1, hot || new0 ? '#ffffff' : (v >> 2) % 3 ? 'rgba(210,226,250,0.62)' : 'rgba(255,255,255,0.8)'); if (hot && d < 26) { b(-1, 1, oil(v / 9)); b(1, 1, oil(v / 9 + 1)); } }
        }
      }
    },
    // what lies on the road is drawn in to him while he waits
    agFvPull(q, e, u, dt) { for (let i = 0; i < 44; i++) { const h = k => hash2(i, 33, k), s = dt - 0.62 * h(1), k = s / 0.42; if (k <= 0 || k >= 1) continue; const d = i % 2 ? 1 : -1, r = lerp(46 + 100 * h(2), 9, k * k), l = 3 + 13 * k * h(3), y = e.y - 1 + (h(4) - 0.6) * 15 * (1 - k * 0.7) - (h(5) > 0.7 ? 9 * (1 - k) : 0); px(q, d > 0 ? e.x + r : e.x - r - l, y, l, 1, h(6) > 0.72 ? oil(i) : h(6) > 0.3 ? '#9a96b8' : '#5c5878'); } },
    // where he has just been: a thin black ribbon through all of them, a white edge and a coloured one, and it goes from its tail
    agFvRun(q, e, u, dt) {
      const g = easeOut(U(dt, 0, 0.09)), end = U(dt, 0.1, e.life), W = e.x1 - e.x0, X = e.x0 + W * g, T = e.x0 + W * end * end; for (let x = Math.round(T); x <= X; x++) { const k = (x - e.x0) / W, w = 2.7 * Math.pow(Math.sin(Math.PI * clamp(k * 0.94 + 0.04, 0, 1)), 0.7) * (1 - end * 0.6), y = Math.round(e.y + 7 - 15 * Math.sin(Math.PI * Math.pow(k, 0.8))); if (w < 0.4) continue; const h = Math.max(1, Math.round(w * 2)), y0 = y - (h >> 1); px(q, x, y0, 1, h, INK); px(q, x, y0 - 1, 1, 1, '#ffffff'); if (w > 1.2) px(q, x, y0 + h, 1, 1, oil(x / 14 + dt * 20)); }
    },
    // through one of them: a long black leaf, open along the line, a white lip and a coloured one
    agFvLeaf(q, e, u, dt) { const o = e.k * open(dt), L = e.L * Math.min(1, o + 0.25); if (o < 0.03) return; for (let l = -L; l <= L; l += 0.8) { const k = 1 - Math.abs(l) / (L + 1), w = e.w * o * Math.pow(k, 1.3); if (w < 0.4) continue; for (let j = -w; j <= w; j += 0.8) px(q, e.x + e.vx * l - e.vy * j, e.y + e.vy * l + e.vx * j, 1, 1, j < -w + 1.2 ? '#ffffff' : j > w - 1.8 ? oil((l + 90) / 13 + dt * 9) : INK); } },
    // what comes off it: slivers of the same black, thrown off both lips
    agFvBits(q, e, u, dt) { for (let i = 0; i < e.n; i++) { const h = k => hash2(i, e.sd, k), z = i % 2 ? 1 : -1, l = (h(1) - 0.5) * e.L * 1.5, sp = 50 + 190 * h(2), k = (1 - Math.exp(-5 * dt)) / 5, x = e.x + e.vx * (l + l * 2.2 * k) - e.vy * z * sp * k, y = e.y + e.vy * (l + l * 2.2 * k) + e.vx * z * sp * k + 190 * dt * dt * h(5), n = (3 + 8 * h(3)) * (1 - u); if (u > 0.5 && h(4) < (u - 0.5) * 2) continue; const a = Math.atan2(e.vy, e.vx) + (h(6) - 0.5) * 7 * dt; for (let j = 0; j < n; j++) px(q, x + Math.cos(a) * (j - n / 2), y + Math.sin(a) * (j - n / 2), 1, j > 1 && j < n - 2 ? 2 : 1, j < n * 0.3 ? '#ffffff' : i % 3 ? INK : oil(i)); } },
  });
  FX_FLOOR.add('agFvStage');

  // ---- they are cut with it: each enemy's picture is drawn in two halves along its line, and the line stays on it until the turn it loses
  const now = { t: 0, m: new Map() }, sd0 = sprDraw; sprDraw = function (g, st, x, y, o) {
    const c = now.m.size && now.m.get(st); if (!c || !st.w) return sd0.apply(this, arguments); const k = c.k, cx = x + c.rx, cy = y + c.ry, R = 400;
    if (k > 0.02) for (const z of [-1, 1]) { g.save(); g.translate(Math.round((-c.vy * 3 + c.vx * 5) * k * z), Math.round((c.vx * 3 + c.vy * 5) * k * z)); g.beginPath(); g.moveTo(cx - c.vx * R, cy - c.vy * R); g.lineTo(cx + c.vx * R, cy + c.vy * R); g.lineTo(cx + c.vx * R - c.vy * R * z, cy + c.vy * R + c.vx * R * z); g.lineTo(cx - c.vx * R - c.vy * R * z, cy - c.vy * R + c.vx * R * z); g.closePath(); g.clip(); sd0.call(this, g, st, x, y, o); g.restore(); }
    else sd0.apply(this, arguments); if (k > 0.02 || !c.line) return;
    // (only where it has a body: the line is drawn on its own and the sprite cuts out what is not on it)
    const M = c.m || (c.m = { c: document.createElement('canvas') }), sc = st.sc || 1, f = o && o.flip ? -1 : 1, q = M.c.getContext('2d'); if (M.c.width !== st.w || M.c.height !== st.h) { M.c.width = st.w; M.c.height = st.h; } else { q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, st.w, st.h); }
    Object.assign(M, { w: st.w, h: st.h, ox: st.ox, oy: st.oy, sc: st.sc }); q.globalCompositeOperation = 'source-over'; const X = (f * c.rx - st.ox) / sc, Y = (c.ry - st.oy) / sc, N = 420 / sc, gl = c.gleam; for (let l = -N; l < N; l += 0.7) { const d = Math.abs(l * sc - gl); q.fillStyle = d < 10 ? '#ffffff' : c.new ? (d < 18 ? oil(l / 6) : 'rgba(225,238,255,0.85)') : d < 17 ? oil(l / 5) : INK; q.fillRect(Math.round(X + f * c.vx * l), Math.round(Y + c.vy * l), 1, 1); }
    q.globalCompositeOperation = 'destination-in'; q.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); sd0.call(this, g, M, x, y, { flip: o && o.flip, roll: o && o.roll, piv: o && o.piv, alpha: o && o.alpha });
  };
  const marks = (V, t) => {
    now.m.clear(); const S = Favor.S, s = S ? t - S.t0 : 1e9; Favor.L = Favor.L.filter(c => V.of(c.u) && !(c.u.down && t > (V.of(c.u).fallT || 0) + 0.2) && (s < Z.hit + 0.1 || c.u.agLose || c.over && t < c.over + 0.5));
    for (const c of Favor.L) { const v = V.of(c.u); if (!v.st || t < c.t0) continue; const again = c.over ? Math.max(0, 0.75 * castBump(t - c.over, 0, 0.34, 0.05, 0.12)) : 0; c.k = Math.max(open(s - Z.hit), again) * (still() ? 0.4 : 1); c.new = s < Z.hit; c.line = true; c.gleam = c.new ? lerp(-420, 420, U(s, Z.home + 0.02 + c.i * 0.03, Z.hit - 0.08)) : ((t * 70 + c.i * 60) % 260) - 130; now.m.set(v.st, c); }
  };

  // ---- and the rest of the picture around it
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments);
    try {
      if (e.type === 'act' && e.act && e.act.move.agFavor) begin(this, e.act);
      if (e.type === 'lost' && e.why === 'agFavor') { const c = Favor.L.find(q => q.u === e.unit), v = this.of(e.unit); if (c && v) { c.over = e.t; v.hit = { t0: e.t, amp: 3, dir: 1, fl: 0.6 }; const b = SigFx.body(this, e.unit); Fx.kind('agFvLeaf', { hitBehind: e.unit, x: b.x, y: b.y, vx: c.vx, vy: c.vy, k: 0.7, L: 38, w: 4, t0: e.t, life: Z.shut - Z.hit + 0.06 }); Sfx.play('agFvAgain'); } }
      if (e.type === 'agFavorHit') {
        const T = e.t, S = Favor.S, n = e.hits.length; this.shake = { t0: T, amp: 8, len: 0.34 };
        for (const h of e.hits) { const v = this.of(h.unit), c = S && S.C.find(q => q.u === h.unit); if (!v) continue; const b = SigFx.body(this, h.unit), D = c || { vx: 0.89, vy: -0.45 }, big = clamp(((v.art.tall || 46) + (v.art.wide || 34)) / 80, 0.9, 1.9); Fx.kind('agFvLeaf', { hitBehind: h.unit, x: b.x, y: b.y, vx: D.vx, vy: D.vy, k: 1, L: 62 * big, w: 8 * big, t0: T, life: Z.shut - Z.hit + 0.06 }); Fx.kind('agFvBits', { x: b.x, y: b.y, vx: D.vx, vy: D.vy, L: 44 * big, n: Math.round((n > 2 ? 18 : 26) * Math.min(1.4, big)), sd: 40 + h.unit.id * 7, t0: T, life: 0.85 });
          this.lights.push({ x: b.x, y: b.y, r: 60, col: [150, 226, 255], a: 0.3, t0: T, life: 0.18 }); SigFx.struck(this, h, T, { kind: 'nobody' }, 'counter', 1); if (h.killed) v.fallT = T + Z.shut - Z.hit + 0.04; }
        const F = this.F; this.agShut = { F, t: T + Z.shut - Z.hit };
      }
    } catch (er) { console.error('One Favor', er); }
    return r;
  };
  const up0 = View.update; View.update = function (t) {
    const r = up0.apply(this, arguments); if (this.agShut && this.F === this.agShut.F && t >= this.agShut.t) { this.shake = { t0: t, amp: 5, len: 0.26, down: true }; this.agShut = null; for (const x of [90, 210, 330, 450, 560]) Fx.dust({ x, y: FLOOR_TOP + 10, dir: x % 4 ? 1 : -1, n: 4, t0: t }); }
    if (Favor.S) { step(this, t); cam(this, t); } if (Favor.L.length || now.m.size) marks(this, t); return r;
  };
  const re0 = View.reset; View.reset = function () { Favor.S = null; Favor.L = []; now.m.clear(); this.agShut = null; return re0.apply(this, arguments); };
  const ao0 = View.actOf; View.actOf = function () { const a = ao0.apply(this, arguments); return a && a.move && a.move.agFavor ? null : a; };          // (nobody of theirs moves for it, and it isn't the wearer's spotlight)
  const so0 = View.spotOf; View.spotOf = function (a) { return a && a.move && a.move.agFavor ? null : so0.apply(this, arguments); };
  const sh0 = View.sceneHide; View.sceneHide = function (F, t) { const h = sh0 ? sh0.apply(this, arguments) || 0 : 0, S = Favor.S; if (!S || S.F !== F) return h; const s = t - S.t0; return Math.max(h, Math.min(smooth(U(s, Z.grip - 0.2, Z.grip + 0.15)), 1 - smooth(U(s, Z.hit + 0.02, Z.hit + 0.3)))); };
  if (typeof HeroFx !== 'undefined') { const ui0 = HeroFx.drawUI; HeroFx.drawUI = function (t) { const r = ui0.apply(this, arguments), S = Favor.S, s = S ? t - S.t0 : 0; if (S && s > Z.say && s < Z.say + 1.35 && !App.noHud) { const p = View.toUI(at(S, s).x + 16, S.y - 64); uiText('My turn.', clamp(p.x, 70, AW - 70), Math.max(46, p.y), { color: '#d8f6ec', edge: 'line', align: 'center' }); } return r; }; }
  // the song goes quiet from when he is down low until the click
  if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const k = d0.apply(this, arguments), S = Favor.S; if (!S || typeof App === 'undefined' || App.F !== S.F || App.screen === 'run' || !View.F) return k; const s = View.F.t - S.t0; return s > Z.low - 0.15 && s < Z.hit - 0.02 ? k * 0.12 : k; }; }
}

// ---------------------------------------------------------------- One Favor in the menu: under More, beside Swap
if (typeof Menu !== 'undefined' && Menu.rows && Menu.confirm) {
  const M = Menu, ro = M.rows, cf = M.confirm, ca = M.can, hi = M.prompt, wn = M.whyNot, here = () => typeof App !== 'undefined' && ArenaFavor.worn(App.F);
  M.rows = function () { const L = ro.apply(this, arguments); if (this.mode === 'more' && here() && !L.some(r => r.id === 'favor')) L.splice(L.findIndex(r => r.id === 'swap') + 1, 0, { id: 'favor', label: 'One Favor', note: ArenaFavor.spent(App.F) ? 'DONE' : 'ONCE A RUN' }); return L; };
  M.can = function (c) { return c && c.id === 'favor' ? ArenaFavor.can(App.F) : ca.apply(this, arguments); };
  M.whyNot = function (c) { return c && c.id === 'favor' ? (this.can(c) ? null : ArenaFavor.spent(App.F) ? 'Already used this run' : ArenaFavor.him(App.F) ? 'Cannot be used against ???' : 'Cannot be used right now') : wn.apply(this, arguments); };
  M.confirm = function () {
    const c = this.mode && this.mode !== 'target' && this.mode !== 'analyze' ? this.cur() : null; if (!c || c.id !== 'favor') return cf.apply(this, arguments); this.flashR = this.selRect ? { r: this.selRect.slice(), t: UIA.now() } : null;
    if (!this.can(c) || !App.F.choose({ cmd: 'favor' })) { Sfx.play('deny'); this.denyT = UIA.now(); return; } Sfx.play('ui'); this.mode = null;
  };
  if (hi) M.prompt = function () { const c = this.mode && this.mode !== 'target' && this.mode !== 'analyze' ? this.cur() : null; if (c && c.id === 'favor') return this.whyNot(c) || MOVES.oneFavor.hint; const r = hi.apply(this, arguments); return c && c.id === 'more' && this.mode === 'main' && typeof r === 'string' && here() ? r.replace(/^More: /, 'More: One Favor, ') : r; };
}

// ---------------------------------------------------------------- what's on them, as icons to point at
if (typeof STATUS_ART !== 'undefined') {
  const P = { k: '#1a1626', w: '#ffffff', l: '#d4dcea', s: '#8e9ab4', d: '#4e5870', y: '#ffe08c', o: '#e0a038', b: '#a8683a', B: '#5a3420', u: '#7cc0ee', U: '#2f78b0', r: '#e8584c', g: '#7af0a0', p: '#b8a0ff', P: '#6a4ac8' };
  const S = (id, rows) => { STATUS_ART[id] = { pal: P, rows: rows.split('/') }; };
  S('agNotched', 'wllllls/lklklks/lklklks/lklklkd/llllssd/.lsssd./..sdd..');
  S('agStorm', '..wuu../.wuuuU./wuuuUUU/...yy../..yyyo./...yo../...o...');
  S('agUnseen', '.wpp.../.ppP.../.ppP.../.pppP../.pppppP/wpppppP/PPPPPPP');
  S('agPillared', '...y.../..ywo../..oyo../.wllls./..wls../..wls../.wllss.');
  S('agPaged', 'lssssd./skkkkkd/skwwwkd/skkkkkd/skwwkkd/skkkkkd/.dddddd');
  S('agCoated', '.bb.bB./bbbbbbB/bubbbrB/.bbbbB./.bobgB./.bobgB./.bbbBB.');
  S('agCoined', '..yyy../.wyyoo./wyo.yoo/yy...oo/yyo.ooo/.yooob./..obb..');
  S('agBraided', '....www/.....ww/...yg.w/..go.../.yg..../go...../y......');
  S('agSuited', '..wll../.wllls./.lkkks./.lkkkd./.slssd./wls.lsd/ls...sd');
  S('agThreaded', '.....ww/....wl./.uuwl../u.wl.u./.wl..u./wluuu../l......');
  S('agLamps', '..ooo../.oywyo./.oyyyo./..ooo../...b.../...b.../..bBb..');
  S('agFavored', '.wwl..g/wwwl.g./wwl.u.s/wl.u.sd/l.p.sdd/.p.sddd/p..ddd.');
  S('agHalved', '....wwl/...wwll/..wyol./.wyol../.wols../dls..../dd.....');
}
if (typeof unitStatuses === 'function') {
  const M = (u, k) => (u && u.side === 'hero' && u.mods && u.mods[k]) || 0, nameOf = u => KITS[u.kind].name, pct = n => Math.round(n * 100) + '%';
  // (they have no page in the Glossary, so the note doesn't offer one)
  if (typeof Tips !== 'undefined') { const ta0 = Tips.add; Tips.add = function (x, y, w, h, title, body, gid, left) { return ta0.call(this, x, y, w, h, title, body, gid && /^ag[A-Z]/.test(gid) && !GLOSS[gid] ? null : gid, left); }; }
  const us0 = unitStatuses; unitStatuses = function (F, u) {
    const L = us0.apply(this, arguments); if (!F || !F.units || !u || u.down) return L; const add = (id, name, n, desc, unit) => L.push({ id, icon: id, n, name, desc, unit });
    if (u.side === 'enemy') {
      for (const h of F.units.concat(F.bench || [])) { const n = h.agNo && h.agNo[u.id]; if (n && M(h, 'agNotch')) add('agNotched', 'Notched Plate', n, `${n} notch${n > 1 ? 'es' : ''}: this enemy's hits do ${pct(Math.min(M(h, 'agNotchMax'), n * M(h, 'agNotch')))} less damage to ${nameOf(h)}.`); }
      if (u.agLose) add('agFavored', 'One Favor', 0, 'This enemy loses its next turn.');
      if (u.agBolt && u.agBolt.length) add('agStorm', 'Late Thunder', u.agBolt.length > 1 ? u.agBolt.length : 0, 'Lightning hits this enemy when its next turn starts.');
      return L;
    }
    if (u.agHush) add('agUnseen', 'Quiet Feet', 0, `Until ${nameOf(u)}'s next turn, attacks aimed at ${nameOf(u)} go to an ally instead.`);
    if (u.agPil > 0) add('agPillared', 'Standing Light', u.agPil > 1 ? u.agPil : 0, u.agPil > 1 ? `The next ${u.agPil} hits do half damage.` : 'The next hit does half damage.');
    if (u.agPg && M(u, 'agPage')) { const n = AG_PAGE - (u.turnN || 0) % AG_PAGE; add('agPaged', 'The Black Page', n, `${u.agPg.name} repeats in ${n} turn${n > 1 ? 's' : ''} at ${pct(M(u, 'agPage'))} power.${u.agPgOpen ? ' The next spell will be recorded instead.' : ''}`); }
    if (u.agLent) add('agCoated', 'Hand-Me-Down', 0, `${pct(u.agLent)} more damage and healing this turn.`);
    if (u.agCoins) add('agCoined', 'Shot Coin', u.agCoins, `The ultimate will be ${pct(u.agCoins * M(u, 'agCoin'))} stronger.`);
    if (u.agLit) add('agLamps', 'One Light at a Time', u.agLit, `${pct(u.agLit * M(u, 'agLight'))} more damage, healing and shields until Celestia swaps out.`);
    if (F.agSuit && F.agSuit.n > 0 && F.agSuit.u.down) add('agSuited', 'The Empty Suit', F.agSuit.n, `The suit takes the next ${F.agSuit.n > 1 ? F.agSuit.n + ' hits' : 'hit'} for the party.`);
    if (F.turn === u && !F.act) {          // (what counts for the turn they have now)
      if (M(u, 'agBraid') && F.agDid && F.agDid.u !== u && F.agDid.n > 0) add('agBraided', 'Braided Bow', 0, `Tess's first shot this turn also does ${Math.round(F.agDid.n * M(u, 'agBraid'))} damage.`);
      if (M(u, 'agThread') && F.agClean && F.agClean.ok && F.agClean.u !== u) add('agThreaded', 'Iron Thread', M(u, 'agThread') > 1 ? M(u, 'agThread') : 0, M(u, 'agThread') > 1 ? `Simon's first ${M(u, 'agThread')} hits this turn are critical hits.` : "Simon's first hit this turn is a critical hit.");
      if (M(u, 'agHalf') && u.agKind) add('agHalved', 'The Front Half', 0, u.agKind === 'many' ? `A skill with 1 or 2 hits does ${pct(M(u, 'agHalf'))} more damage now.` : `A skill with 3 or more hits does ${pct(M(u, 'agHalf'))} more damage now.`);
    }
    return L;
  };
}

// ================================================================ and what each of them sounds like
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // One Favor. It goes quiet; one cut, and the steel rings on in the quiet; the blade up off the floor, and home; the click, and everything he cut comes open; it falls shut
  agFvHush(S, t) { S.swish(t, { dur: 0.75, f0: 1100, fp: 620, f1: 110, q: 0.8, gain: 0.2, peak: 0.15 }); S.tone(t, 0.7, { type: 'sine', f0: 66, f1: 47, gain: 0.16, attack: 0.3 }); },
  agFvGo(S, t) { S.burst(t, { dur: 0.03, f: 5600, q: 1.6, gain: 0.3 }); S.swish(t, { dur: 0.26, f0: 1500, fp: 9200, f1: 2400, q: 1.2, gain: 0.46, peak: 0.3, pan: 0.4 }); S.thump(t, { f0: 150, f1: 42, dur: 0.18, gain: 0.4 }); for (const [f, g, d] of [[2349, 0.05, 1.5], [3951, 0.03, 1.1], [1174, 0.03, 0.8]]) S.tone(t + 0.04, d, { type: 'sine', f0: f, f1: f * 0.996, gain: g, attack: 0.002 }); },
  agFvLift(S, t) { S.swish(t, { dur: 0.6, f0: 420, fp: 1500, f1: 2300, q: 1.1, gain: 0.16, peak: 0.75 }); S.tone(t + 0.05, 0.7, { type: 'triangle', f0: 587, f1: 880, gain: 0.05, attack: 0.25 }); },
  agFvIn(S, t) { S.swish(t, { dur: 0.4, f0: 2600, fp: 5200, f1: 2000, q: 3.2, gain: 0.3, peak: 0.6 }); for (let i = 0; i < 5; i++) S.burst(t + 0.04 + i * 0.07, { dur: 0.012, f: 3200 + 260 * i, q: 4, gain: 0.05 }); },
  agFvOpen(S, t) { S.burst(t, { dur: 0.03, f: 2700, q: 3, gain: 0.5 }); S.tone(t, 0.12, { type: 'triangle', f0: 1320, f1: 1240, gain: 0.12, attack: 0.001 }); S.thump(t + 0.015, { f0: 128, f1: 27, dur: 0.6, gain: 0.55 }); S.swish(t + 0.01, { dur: 0.42, f0: 8200, fp: 3400, f1: 420, q: 1, gain: 0.44, peak: 0.06 }); S.burst(t + 0.015, { dur: 0.34, f: 2200, f1: 260, type: 'lowpass', gain: 0.34 }); S.tone(t + 0.02, 0.9, { type: 'sawtooth', f0: 73.4, f1: 69, gain: 0.07, attack: 0.01 }); S.debris(t + 0.05, 9, 0.34, 1900, 5200, 0.06); },
  agFvShut(S, t) { S.thump(t, { f0: 96, f1: 26, dur: 0.45, gain: 0.52 }); S.burst(t, { dur: 0.1, f: 1200, f1: 220, type: 'lowpass', gain: 0.34 }); S.burst(t, { dur: 0.02, f: 2100, q: 2.4, gain: 0.2 }); S.debris(t + 0.05, 6, 0.3, 500, 1700, 0.07); },
  agFvAgain(S, t) { S.burst(t, { dur: 0.025, f: 2500, q: 3, gain: 0.24 }); S.swish(t, { dur: 0.22, f0: 5600, fp: 2700, f1: 620, q: 1.2, gain: 0.24, peak: 0.1 }); S.thump(t + 0.01, { f0: 120, f1: 44, dur: 0.16, gain: 0.3 }); },
  // a stone against the blade, or an enemy. k: which one, each a little higher
  agKnock(S, t, k = 1) { const f = 210 + 26 * (k % 9); S.burst(t, { dur: 0.04, f: f * 8, q: 2.2, gain: 0.2 }); S.thump(t, { f0: f, f1: f * 0.4, dur: 0.09, gain: 0.3 }); S.debris(t + 0.02, 3, 0.09, 1500, 3600, 0.035); },
  agSlab(S, t) { S.burst(t, { dur: 0.05, f: 3000, q: 1.1, gain: 0.26 }); S.thump(t, { f0: 124, f1: 42, dur: 0.24, gain: 0.42 }); S.burst(t + 0.02, { dur: 0.26, f: 1400, f1: 340, q: 0.9, gain: 0.22 }); S.debris(t + 0.07, 12, 0.45, 600, 2400, 0.06); },
  agStrokes(S, t) { for (const [d, g] of [[0, 1], [0.38, 0.72]]) { S.ring(t + d, { f: 523, dur: 1.9, gain: 0.09 * g, parts: [1, 0.5, 1.2, 1.5, 2, 2.67, 3.01], vary: 0.002, air: 0.8 }); S.burst(t + d, { dur: 0.016, f: 3200, q: 2, gain: 0.1 * g }); } },
  agCord(S, t) { [392, 494, 587].forEach((f, i) => S.pluck(t + i * 0.035, { f, gain: 0.08, dur: 0.5 })); S.swish(t, { dur: 0.17, f0: 900, fp: 3800, f1: 2200, q: 2.4, gain: 0.14, peak: 0.7, pan: 0.5 }); },
  agNotchS(S, t, k = 1) { S.scrape(t, { dur: 0.08, f0: 3000, f1: 5400, q: 5, gain: 0.1 }); S.ring(t + 0.03, { f: 1480 + 110 * Math.min(k, 8), dur: 0.26, gain: 0.06, parts: [1, 2.76, 4.1] }); S.thump(t + 0.02, { f0: 240, f1: 120, dur: 0.05, gain: 0.14 }); },
  agToss(S, t, k = 1) { const f = sfxNote(1760, SFX_PENTA[Math.min(4, k - 1)]); S.ring(t, { f, dur: 0.4, gain: 0.05, parts: [1, 2.76, 5.4], vary: 0.004 }); S.noise(t + 0.02, 0.26, { filter: 'bandpass', f0: 2600, f1: 5200, q: 6, gain: 0.03, attack: 0.03 }); },
  agShot(S, t, k = 1) { const f = sfxNote(1760, SFX_PENTA[Math.min(4, k - 1)]); S.burst(t, { dur: 0.03, f: 2600, type: 'highpass', gain: 0.26 }); S.thump(t, { f0: 210, f1: 60, dur: 0.1, gain: 0.32 }); S.burst(t + 0.01, { dur: 0.12, f: 900, f1: 300, q: 0.8, gain: 0.14 }); S.ring(t + 0.012, { f, dur: 0.5, gain: 0.06, parts: [1, 2.76, 5.4], vary: 0.004 }); },
  // a thread pulled tight, and the note it gives
  agTaut(S, t) { S.scrape(t, { dur: 0.22, f0: 900, f1: 3400, q: 9, gain: 0.07, flutter: 80, peak: 0.85 }); S.pluck(t + 0.24, { f: 1175, gain: 0.1, dur: 0.6 }); S.ring(t + 0.24, { f: 2350, dur: 0.6, gain: 0.05, parts: [1, 2, 3.01] }); },
  agRoad(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 240, f1: 620, q: 1.2, gain: 0.2, attack: 0.12 }); S.swish(t + 0.05, { dur: 0.4, f0: 500, fp: 1900, f1: 420, q: 1.4, gain: 0.16, peak: 0.4, pan: 0.6 }); for (let i = 0; i < 4; i++) S.thump(t + 0.06 + i * 0.11, { f0: 92, f1: 60, dur: 0.05, gain: 0.12 }); },
  agRumble(S, t) { S.noise(t, 1.1, { filter: 'lowpass', f0: 230, f1: 90, q: 0.8, gain: 0.26, attack: 0.12 }); S.thump(t + 0.1, { f0: 64, f1: 30, dur: 0.5, gain: 0.2 }); },
  agBolt(S, t) { S.burst(t, { dur: 0.02, f: 6000, type: 'highpass', gain: 0.34 }); S.burst(t + 0.01, { dur: 0.16, f: 2600, f1: 500, q: 0.7, gain: 0.34 }); S.scrape(t, { dur: 0.16, f0: 5200, f1: 900, q: 2.4, gain: 0.16, flutter: 130 }); S.thump(t + 0.02, { f0: 120, f1: 30, dur: 0.6, gain: 0.5 }); S.noise(t + 0.08, 1.5, { filter: 'lowpass', f0: 520, f1: 70, q: 0.7, gain: 0.3, attack: 0.02 }); },
  agLamp(S, t, k = 1) { const f = sfxNote(523, SFX_PENTA[Math.min(5, k)]); S.burst(t, { dur: 0.03, f: 1900, q: 1.6, gain: 0.06 }); S.ring(t + 0.01, { f, dur: 1.1, gain: 0.06, parts: [1, 2, 3.01, 4.2], vary: 0.002, attack: 0.012, air: 0.8 }); S.ring(t + 0.07, { f: f * 1.5, dur: 0.8, gain: 0.03, parts: [1, 2], vary: 0.002, air: 0.8 }); },
  agPuff(S, t) { S.noise(t, 0.3, { filter: 'lowpass', f0: 1500, f1: 260, q: 0.7, gain: 0.24, attack: 0.02 }); },
  // armor getting up with nobody in it; a piece of it knocked off; all of it coming down
  agSuitS(S, t) { [0, 0.09, 0.16, 0.25, 0.33].forEach((d, i) => { S.ring(t + d, { f: 620 + 170 * i, dur: 0.24, gain: 0.055, parts: [1, 1.52, 2.7, 4.3] }); S.burst(t + d, { dur: 0.03, f: 2400 + 300 * i, q: 2, gain: 0.1 }); }); S.thump(t + 0.35, { f0: 120, f1: 50, dur: 0.16, gain: 0.28 }); },
  agClank(S, t) { S.burst(t, { dur: 0.04, f: 3400, q: 1.4, gain: 0.24 }); S.ring(t, { f: 740, dur: 0.5, gain: 0.1, parts: [1, 1.52, 2.7, 4.3, 5.9] }); S.thump(t, { f0: 170, f1: 60, dur: 0.14, gain: 0.32 }); S.ring(t + 0.34, { f: 980, dur: 0.22, gain: 0.04, parts: [1, 1.52, 2.7] }); S.ring(t + 0.46, { f: 1040, dur: 0.16, gain: 0.025, parts: [1, 1.52, 2.7] }); },
  agSuitOff(S, t) { SOUNDS.agClank(S, t); [0.08, 0.15, 0.2, 0.29, 0.36, 0.42, 0.52].forEach((d, i) => { S.ring(t + d, { f: 480 + 130 * ((i * 5) % 7), dur: 0.26, gain: 0.05, parts: [1, 1.52, 2.7, 4.3] }); S.burst(t + d, { dur: 0.03, f: 1800 + 240 * i, q: 1.8, gain: 0.09 }); }); },
  agHushS(S, t) { S.noise(t, 0.42, { filter: 'bandpass', f0: 5200, f1: 3400, q: 1.1, gain: 0.07, attack: 0.09 }); for (let i = 0; i < 3; i++) S.thump(t + 0.08 + i * 0.1, { f0: 130, f1: 80, dur: 0.04, gain: 0.07 }); },
  // an eye opening, and what it does then. k: which eye
  agLid(S, t, k = 0) { const f = [330, 415, 494][k % 3]; S.tone(t, 0.16, { type: 'triangle', f0: f * 0.6, f1: f * 1.5, gain: 0.1, attack: 0.02 }); S.burst(t + 0.06, { dur: 0.03, f: 1700, q: 3, gain: 0.09 }); S.ring(t + 0.09, { f: f * 2, dur: 0.5, gain: 0.04, parts: [1, 2.02, 3.1], vary: 0.003 }); },
  agStare(S, t, k = 0) { const f = [660, 831, 988][k % 3]; S.tone(t, 0.26, { type: 'sawtooth', f0: f * 1.6, f1: f * 0.5, gain: 0.07, attack: 0.004 }); S.tone(t, 0.3, { type: 'sine', f0: f, f1: f * 0.98, gain: 0.09, attack: 0.004 }); S.swish(t, { dur: 0.2, f0: 5200, fp: 3600, f1: 900, q: 2, gain: 0.13, peak: 0.2, pan: 0.5 }); S.thump(t + 0.05, { f0: 180, f1: 55, dur: 0.16, gain: 0.26 }); },
  agFlap(S, t, k = 1) { for (let i = 0; i < k; i++) S.noise(t + i * 0.07, 0.09, { filter: 'bandpass', f0: 900, f1: 420, q: 0.9, gain: 0.44, attack: 0.012 }); },
  // a shadow getting up; its cut; what it throws
  agShade(S, t) { S.tone(t, 0.5, { type: 'sawtooth', f0: 52, f1: 104, gain: 0.1, attack: 0.3 }); S.tone(t, 0.5, { type: 'sine', f0: 104, f1: 156, gain: 0.12, attack: 0.3 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 300, f1: 1500, q: 2.4, gain: 0.12, attack: 0.34 }); },
  agShadeCut(S, t) { S.swish(t, { dur: 0.16, f0: 500, fp: 2300, f1: 380, q: 1.2, gain: 0.26, peak: 0.4, pan: 0.6 }); S.thump(t + 0.05, { f0: 150, f1: 34, dur: 0.34, gain: 0.33 }); S.burst(t + 0.05, { dur: 0.2, f: 900, f1: 220, q: 0.8, gain: 0.24 }); S.tone(t + 0.05, 0.4, { type: 'triangle', f0: 208, f1: 98, gain: 0.08, attack: 0.004 }); },
  agDartS(S, t) { S.swish(t, { dur: 0.2, f0: 420, fp: 1700, f1: 700, q: 2, gain: 0.26, peak: 0.7, pan: 0.6 }); S.thump(t + 0.12, { f0: 150, f1: 36, dur: 0.3, gain: 0.4 }); S.burst(t + 0.12, { dur: 0.16, f: 1000, f1: 260, q: 0.8, gain: 0.2 }); },
  // two halves of a sword going together
  agLock(S, t) { S.scrape(t - 0.0, { dur: 0.1, f0: 1400, f1: 3800, q: 5, gain: 0.14, peak: 0.8 }); S.burst(t + 0.06, { dur: 0.04, f: 2800, q: 1.5, gain: 0.26 }); S.thump(t + 0.06, { f0: 190, f1: 70, dur: 0.12, gain: 0.32 }); S.ring(t + 0.06, { f: 1108, dur: 0.9, gain: 0.08, parts: [1, 1.5, 2.76, 5.4] }); },
  agScratch(S, t) { for (let i = 0; i < 7; i++) S.scrape(t + i * 0.07, { dur: 0.05, f0: 2600 + 500 * (i % 3), f1: 3600 + 300 * (i % 2), q: 3, gain: 0.17, flutter: 140 }); },
  agTurn(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 1300, f1: 3600, q: 0.8, gain: 0.18, attack: 0.05 }); S.burst(t + 0.17, { dur: 0.05, f: 1500, q: 0.9, gain: 0.16 }); S.tone(t + 0.02, 0.7, { type: 'sine', f0: 147, f1: 146, gain: 0.09, attack: 0.1 }); },
  agVerseS(S, t) { S.swish(t, { dur: 0.26, f0: 700, fp: 3000, f1: 1200, q: 1.7, gain: 0.22, peak: 0.75, pan: 0.6 }); [294, 370, 440].forEach((f, i) => S.tone(t + 0.18 + i * 0.012, 0.5, { type: 'triangle', f0: f, f1: f * 0.99, gain: 0.05, attack: 0.004 })); S.thump(t + 0.18, { f0: 160, f1: 44, dur: 0.24, gain: 0.34 }); },
  // one of an even row of cuts, all the same but the last
  agTick(S, t, k = 0) { S.burst(t, { dur: 0.02, f: 4600, q: 2, gain: 0.16 }); S.ring(t, { f: 1568, dur: 0.18, gain: 0.05, parts: [1, 2.76, 5.4], vary: 0.001 }); S.swish(t - 0.0, { dur: 0.07, f0: 2200, fp: 5200, f1: 3000, q: 2.2, gain: 0.1, peak: 0.3, pan: 0.2 }); if (k === 0) S.thump(t, { f0: 180, f1: 80, dur: 0.07, gain: 0.16 }); },
  agFarS(S, t) { S.burst(t, { dur: 0.025, f: 2400, q: 1.5, gain: 0.16 }); S.tone(t, 0.34, { type: 'sine', f0: 2350, f1: 1175, gain: 0.09, attack: 0.003 }); S.ring(t + 0.13, { f: 1175, dur: 1.4, gain: 0.07, parts: [1, 2, 3.01, 4.2], vary: 0.002, air: 0.9 }); S.swish(t, { dur: 0.16, f0: 3000, fp: 6400, f1: 3600, q: 3, gain: 0.1, peak: 0.6, pan: 0.6 }); S.thump(t + 0.13, { f0: 150, f1: 50, dur: 0.16, gain: 0.24 }); },
  agColumn(S, t) { S.noise(t, 0.36, { filter: 'lowpass', f0: 180, f1: 520, q: 0.8, gain: 0.24, attack: 0.16 }); S.thump(t + 0.3, { f0: 110, f1: 46, dur: 0.16, gain: 0.3 }); [523, 659, 784].forEach((f, i) => S.ring(t + 0.32 + i * 0.03, { f, dur: 1.2, gain: 0.04, parts: [1, 2, 3.01], vary: 0.002, air: 0.8, attack: 0.02 })); },
  agColumnHit(S, t) { [784, 988].forEach(f => S.ring(t, { f, dur: 0.6, gain: 0.06, parts: [1, 2, 3.01], vary: 0.002, air: 0.7 })); S.burst(t, { dur: 0.12, f: 1900, f1: 600, q: 0.9, gain: 0.22 }); S.thump(t, { f0: 130, f1: 48, dur: 0.18, gain: 0.32 }); S.debris(t + 0.04, 8, 0.3, 1200, 3400, 0.05); },
});
