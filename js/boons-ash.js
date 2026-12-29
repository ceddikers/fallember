'use strict';
// THE ASH BOONS (plan 27 section 7, "thirteen new ones, tied to the acts' rules"; built 2026-12-10 after the user's "make
// some Ash area specific boons"). They come up only in area 2 (BOONS[id].area = 2; the draw hides them elsewhere), and
// each is about what area 2 brings: Burn (the Ash Flats), Static (the Storm Ridge), Kindle, bonds and pair moves, swaps.
// Their rules are wrapped round the engine here, the way the foes' own rules are. Each one pops its icon over whoever
// it helped when it fires (fightBoon, js/boonpop.js).
// Left out of plan 27's list: Fifth Page (the archer's lore slots are set outside a fight, in the Arts screen) and
// Stamp It Out (there are no burning places on the stage yet). Grounded is new, for the Storm Ridge.
// "Banked Fire" was taken (the hero's Heat boon), so plan 27's Kindle boon is Long Kindle.

const ASH_BOONS = {
  freshLegs:   { party: true, tier: 1, bench: true, set: true, name: 'Fresh Legs',      text: 'Start on the bench or rest there for a turn. On entry, gain 1 Focus and act sooner.', mod: { freshLegs: 1 } },
  wetCloaks:   { party: true, tier: 1, set: true, name: 'Wet Cloaks',      text: 'Burn on your fighters lasts 1 turn less.', mod: { wetCloaks: 1 } },
  goodCompany: { party: true, tier: 1, set: true, name: 'Good Company',    text: 'Fights you win count double toward bonds for the rest of this run.', run: { bondTwice: 1 } },
  grounded:    { party: true, tier: 1, set: true, name: 'Grounded',        text: 'Party members can only build up 2 Static, preventing a Static stun.', mod: { grounded: 1 } },
  groundStake: { party: true, tier: 2, set: true, name: 'Ground Stake',    text: 'A CLEAN block that reflects Static adds twice as much stagger.', mod: { groundStake: 1 } },
  longKindle:  { party: true, tier: 2, set: true, name: 'Long Kindle',     text: 'Kindle lasts 1 more turn.', mod: { longKindle: 1 } },
  twoByTwo:    { party: true, tier: 2, set: true, name: 'Two by Two',      text: 'Pair moves hit 30% harder.', mod: { twoByTwo: 0.3 } },
  brightProud: { party: true, tier: 2, set: true, name: 'Bright and Proud', text: 'A Kindled fighter takes 25% less damage.', mod: { brightProud: 0.25 } },
  hotHands:    { for: 'hero',    tier: 2, set: true, name: 'Hot Hands',  text: '{hero} hits 12% harder for each Burn on him.', mod: { hotHands: 0.12 } },
  rainCharm:   { for: 'mage',    tier: 2, set: true, name: 'Rain Charm', text: "Sophie's water spells put out Burn on the whole party when they land in time.", mod: { rainCharm: 1 } },
  conductor:   { for: 'duelist', tier: 2, set: true, name: 'Conductor',  text: 'When Simon blocks a hit CLEAN, the attacker gets a Mark.', mod: { conductor: 1 } },
  coolHands:   { for: 'healer',  tier: 1, set: true, name: 'Cool Hands', text: 'Celestia also removes 1 Burn or 1 Static from each ally she heals.', mod: { coolHands: 1 } },
};
for (const id in ASH_BOONS) BOONS[id] = Object.assign({ area: 2 }, ASH_BOONS[id]);
// only once what they work on is there: a pair move learned (Two by Two), Kindle unlocked (Long Kindle, Bright and Proud)
const ashKindle = () => typeof Bank !== 'undefined' && !!(Bank.story && Bank.story.kindle);
BOONS.twoByTwo.ashNeeds = () => typeof pairLearned === 'function' && pairLearned().length > 0;
BOONS.longKindle.ashNeeds = ashKindle;
BOONS.brightProud.ashNeeds = ashKindle;

// ---------------------------------------------------------------- the draw: an area's boons, there or once it has been reached (js/boons-everywhere.js)
{
  const draw0 = Run.draw;
  Run.draw = function (who, tier2, taken = []) {
    const s = this.s, here = typeof areaOf === 'function' ? areaOf(s) : 1;
    const hide = Object.keys(BOONS).filter(id => !BOONS[id].gone && (typeof boonOpen === 'function' ? !boonOpen(id) : (BOONS[id].area && BOONS[id].area !== here) || (BOONS[id].ashNeeds && !BOONS[id].ashNeeds())));
    hide.forEach(id => { BOONS[id].gone = true; });
    try { return draw0.call(this, who, tier2, taken); } finally { hide.forEach(id => { delete BOONS[id].gone; }); }
  };
}

// ---------------------------------------------------------------- their rules in the engine (wrapped, not edited)
// (Grounded and Ground Stake are read where Static is laid and thrown back, in fightResolve: js/engine.js)
const ashM = (u, k) => (u && u.mods && u.mods[k]) || 0;
// Fresh Legs: the one swapped in waits half as long, and gets 1 Focus. Only if they really rested: on the bench since
// the fight began, or through at least one turn since they were swapped out (else swapping two fighters back and forth
// in one menu would pile up Focus and turns for nothing)
{
  const sw0 = fightSwap;
  fightSwap = function (F, out, inn) {
    const rested = inn.ashBenchT == null || F.stats.turns > inn.ashBenchT;
    const ok = sw0(F, out, inn);
    if (ok) out.ashBenchT = F.stats.turns;
    if (ok && rested && ashM(inn, 'freshLegs')) {
      if (inn.next > F.now) inn.next = F.now + (inn.next - F.now) / 2;
      fightGain(inn, 1);
      fightBoon(F, inn, 'freshLegs');
    }
    return ok;
  };
}
// Wet Cloaks: a Burn laid on one of the party has a turn less (never less than 1)
{
  const af0 = fightAfflict;
  fightAfflict = function (F, u, id, o = {}) {
    const S = af0(F, u, id, o);
    if (S && id === 'burn' && u.side === 'hero' && ashM(u, 'wetCloaks') && !S.ashWet) { S.n = Math.max(1, S.n - 1); S.ashWet = true; fightBoon(F, u, 'wetCloaks'); }
    return S;
  };
}
// Hot Hands and Two by Two: in the damage itself
{
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    let n = fd0(from, to, d, m, mul, K);
    if (from && from.side === 'hero') {
      const hh = ashM(from, 'hotHands'), burn = from.fx && from.fx.burn;
      if (hh && burn) n = Math.round(n * (1 + hh * (burn.k || 1)));
      const tw = ashM(from, 'twoByTwo');
      if (tw && m && m.pair) n = Math.round(n * (1 + tw));
    }
    return n;
  };
}
// Bright and Proud: a Kindled fighter takes less
{
  const fh0 = fightHurt;
  fightHurt = function (F, u, dmg) {
    if (u && u.side === 'hero' && u.kindled && dmg > 1 && ashM(u, 'brightProud')) { dmg = Math.max(1, Math.round(dmg * (1 - ashM(u, 'brightProud')))); if (!F.ashProud || F.ashProud !== F.n) { F.ashProud = F.n; fightBoon(F, u, 'brightProud'); } }
    return fh0(F, u, dmg);
  };
}
// Long Kindle: one more turn of it, as it lights
{
  const em0 = fightEmit;
  fightEmit = function (F, type, data) {
    if (type === 'kindle' && data && data.unit && ashM(data.unit, 'longKindle') && data.unit.kindled === KINDLE_TURNS) { data.unit.kindled++; fightBoon(F, data.unit, 'longKindle'); }
    return em0(F, type, data);
  };
}
// Rain Charm, Conductor, Cool Hands: after a blow is judged
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const hp0 = new Map(F.units.filter(u => u.side === 'hero').map(u => [u, u.hp]));
    const r = fr0(F, a, b), U = a.actor, inTime = b.grade === 'clean' || b.grade === 'good';
    // Rain Charm: her water spell, landing in time, puts out every Burn on the party (once a spell)
    if (U.side === 'hero' && U.kind === 'mage' && ashM(U, 'rainCharm') && inTime && !a.ashRain && ((b.def && b.def.el) || a.move.el) === 'water') {
      const lit = F.living('hero').filter(h => h.fx && h.fx.burn);
      if (lit.length) { a.ashRain = true; for (const h of lit) { delete h.fx.burn; fightEmit(F, 'fxEnd', { unit: h, id: 'burn', how: 'cure' }); } fightBoon(F, U, 'rainCharm'); }
    }
    // Conductor: the duelist's perfect block marks whoever swung
    if (U.side === 'enemy' && !U.down) {
      const t = b.tgt || a.target;
      if (t && t.kind === 'duelist' && ashM(t, 'conductor') && b.grade === 'clean' && b.key === 'act' && t.markMax && (U.marks || 0) < t.markMax) {
        U.marks = Math.min(t.markMax, (U.marks || 0) + 1); fightBoon(F, t, 'conductor');
      }
    }
    // Cool Hands: whoever her heal reached sheds 1 Burn (a stack) or else 1 Static
    if (U.side === 'hero' && U.kind === 'healer' && ashM(U, 'coolHands')) {
      a.ashCool = a.ashCool || new Set();
      for (const [h, was] of hp0) {
        if (h.hp <= was || h.down || a.ashCool.has(h)) continue;
        a.ashCool.add(h);
        const B = h.fx && h.fx.burn;
        if (B) { if (B.k > 1) { B.k--; B.dmg = B.one * B.k; } else { delete h.fx.burn; fightEmit(F, 'fxEnd', { unit: h, id: 'burn', how: 'cure' }); } fightBoon(F, h, 'coolHands'); }
        else if (h.static > 0) { h.static--; fightBoon(F, h, 'coolHands'); }
      }
    }
    return r;
  };
}
// Good Company: bond points from a fight won come twice (bonds.js bondGain, from Run.afterFight)
if (typeof bondGain === 'function') {
  const bg0 = bondGain;
  bondGain = function (kinds, n) {
    const two = typeof Run !== 'undefined' && Run.s && Run.inFight && Run.runMod && Run.runMod('bondTwice');
    return bg0(kinds, two ? n * 2 : n);
  };
}
if (typeof Run !== 'undefined' && Run.afterFight) {
  const af0 = Run.afterFight;
  Run.afterFight = function (F, kind) { this.inFight = true; try { return af0.call(this, F, kind); } finally { this.inFight = false; } };
}

// ---------------------------------------------------------------- their pictures (boonicons.js letters)
const ASH_ICONS = {
  // a boot mid-stride, a puff of ash behind it
  freshLegs: ['...............', '.....BBBB......', '.....BccB......', '.....BcbB......', '.....BcbB......', '.....BcbB......', '..n..BcbbB.....', '.nNn.BcbbbBB...', '..n..BccbbbbBB.', '.....BcbbbbbbbB', '.n...BBBBBBBBBB', 'nNn..NNNNNNNNNN', '.n.............'],
  // a hooded cloak, wet, a drop falling off its hem
  wetCloaks: ['......III......', '....IIiiiII....', '...IiiJJJiiI...', '...IiJ...JiI...', '..IiiJ...JiiI..', '..IiJJ...JJiI..', '.IiiJJJJJJJiiI.', '.IiJJJJJJJJJiI.', 'IiiJJJJJJJJJJiI', 'IIIJIIJJIJJIJII', '..i....i....i..', '..I....i....I..', '.......I.......'],
  // two mugs knocked together
  goodCompany: ['...n.......n...', '..nNn.....nNn..', '.BBBBB...BBBBB.', '.BccbB...BbccB.', '.BcbbBB.BBbbcB.', '.BcbbBcBcBbbcB.', '.BcbbBB.BBbbcB.', '.BcbbB...BbbcB.', '.BbbbB...BbbbB.', '.BBBBB...BBBBB.'],
  // a copper rod in the ground, a bolt going into it
  grounded: ['......w........', '.....ws........', '....ws.........', '....wwws.......', '......ws.......', '.....ws........', '......a........', '.....aaa.......', '......a........', '......aA.......', '......aA.......', '......aA.......', '......aA.......', '..oooOaAOooo...', '.oOOOOOOOOOOO..'],
  // a stake driven in, a bolt bouncing off it
  groundStake: ['.........w.....', '........ws.....', '.......ws......', '......wwwws....', '........ws.....', '.......ws......', '..g...w....g...', '...g.cbbB.g....', '.....cbbB......', '.....cbbB......', '.....cbbB......', '......bB.......', '..oooOObOOooo..', '.oOOOOOOOOOOOo.'],
  // a fire banked under a lid of ash, still lit inside
  longKindle: ['.......y.......', '......yfy......', '.....yffFy.....', '.....fFfFf.....', '....fFyyFFf....', '....FyyyyfF....', '...oFfyyyfFo...', '..ooooFFFoooo..', '.oOooooooooOoo.', '.OOOOOOOOOOOOO.'],
  // two hands, one over the other
  twoByTwo: ['...............', '..ggg....ggg...', '.gyyGg..gyyGg..', 'gy...gGgy...Gg.', 'gy....yGg....g.', 'gG....gyG....g.', '.gG..gGgG...Gg.', '..gGGg..gGGGg..', '...............'],
  // a chest crest with a flame on it
  brightProud: ['..GGGGGGGGGGG..', '..GgggggggggG..', '..Ggg.fy.gggG..', '..Gg.fyyf.ggG..', '..Gg.fFyF.ggG..', '..Ggg.FF.gggG..', '...GgggggggG...', '....GgggggG....', '.....GgggG.....', '......GgG......', '.......G.......'],
  // a fist wrapped in flame
  hotHands: ['..y..y...y.....', '.yfy.fy.yfy....', '.fFf.Ff.fFf....', '..rpppppppR....', '.rppppppppR....', '.rprprprprR....', '.rpppppppprR...', '.rRpppppppprR..', '..rRRpppppRR...', '...rRRRRRRR....', '....rrrrrr.....'],
  // a rain cloud over a small fire going out
  rainCharm: ['....IIIIII.....', '..IIiiiiiiII...', '.IiiwwiiiiiiI..', '.IiiiiiiiiiiI..', '..IIIIIIIIII...', '...i...i...i...', '..i...i...i....', '...............', '......n.n......', '.....fnFn......', '....oFeEFo.....', '...ooooooooo...'],
  // a rapier tip with a spark jumping off it
  conductor: ['.............w.', '............ws.', '..w.......ws...', '.wsw.....ws....', '..w.....ws.....', '.......ws......', '......ws.......', '.....ws........', '...gGs.........', '..gyG..........', '.gGgG..........', '.G..G..........'],
  // an open hand, a snowflake of cold in its palm
  coolHands: ['...n.n.n.......', '...nNnNnNn.....', '...nNnNnNn.....', '...nNNNNNNn....', 'n..nNNiNNNn....', 'nn.nNNiwiNNn...', '.nnnNiwwwiNn...', '..nNNNiwiNNn...', '...nNNNiNNn....', '....nNNNNn.....', '.....nnnn......'],
};
if (typeof BOON_ICONS !== 'undefined') for (const id in ASH_ICONS) { BOON_ICONS[id] = ASH_ICONS[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
