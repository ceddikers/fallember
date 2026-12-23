'use strict';
// WHAT THE CLIMBER GIVES (docs/plan/72-the-far-secret-bosses.md, 2.8 and 2.9; 2026-12-23). How they are met: js/roomfortwo.js, js/scene-room.js.
//   Climbers' Rule, Packed Lunch, Travel Light   their boons, one to pick each time they are beaten.
//   The Spare Strap                              kept for good, the first time: one fighter at a time can wear a second charm.
//   and what they get: a card you pick for them for each win of yours (it stays: P.cards), and a go of one boon of yours after a win of theirs (P.lent).
// The screens for picking a card and for trading a boon: js/climber-cards.js. The rules here run in node too.
// (Two of the plan's boons changed. Packed Lunch gave 2 Focus as a fight starts, which is Kindling. Travel Light counted empty charm slots, and nobody
//  sets out with one empty.)

Object.assign(FIGHT_MODS, {
  climbRule: 0,       // Climbers' Rule: works on the reward screen, not in a fight (js/climber-cards.js)
  packedLunch: 0,     // Packed Lunch: this much of their max HP back as each fighter's third turn starts, and PL_FOCUS Focus
  travelLight: 0,     // Travel Light: this much more Speed for everyone, in a fight that starts with TL_MAX items or fewer in the pouch
});
const PL_TURN = 3, PL_FOCUS = 2, TL_MAX = 3;
const CLIMBER_BOONS = ['climbRule', 'packedLunch', 'travelLight'];
if (typeof BOONS !== 'undefined') Object.assign(BOONS, {
  climbRule:   { party: true, tier: 2, set: true, own: 'THE CLIMBER', name: "Climbers' Rule", text: 'After beating an elite or a boss, you can give up one boon and pick one of three new ones in its place.', mod: { climbRule: 1 } },
  packedLunch: { party: true, tier: 2, set: true, own: 'THE CLIMBER', name: 'Packed Lunch', text: "At the start of each fighter's third turn in a fight, they heal 15% of their max HP and gain 2 Focus.", mod: { packedLunch: 0.15 } },
  travelLight: { party: true, tier: 2, set: true, own: 'THE CLIMBER', name: 'Travel Light', text: 'If you have 3 items or fewer when a fight starts, everyone gets 12% more Speed for that fight.', mod: { travelLight: 0.12 } },
});
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // two cards changing places
    climbRule: ['ggggggg........', 'gwwwwwg.yyyy...', 'gwwgwwg....y...', 'gwgggwg..yyyyy.', 'gwwgwwg...yyy..', 'gwwwwwg....y...', 'gwwwwwg.rrrrrrr', 'gwwwwwg.rwwwwwr', 'ggggggg.rwrwrwr', '...y....rwrrrwr', '..yyy...rwrrrwr', '.yyyyy..rwwrwwr', '...y....rwwwwwr', '...yyyy.rwwwwwr', '........rrrrrrr'],
    // a cloth tied up at the top, and what's in it showing at the front
    packedLunch: ['...rr.....rr...', '..rrrr...rrrr..', '...rrrr.rrrr...', '.....rrrrr.....', '...rrrwwwrrr...', '..rrwrrrrrwrr..', '.rrrrrwwwrrrrr.', '.rrwrrrrrrrwrr.', 'rrrrrrrrrrrrrrr', 'rrwwwwwwwwwwwrr', 'rwwyywwggwwyywr', 'rwyyywggggwyyyr', 'rrwwwwwwwwwwwrr', '.rrrrrrrrrrrrr.', '...............'],
    // a boot with a wing on it
    travelLight: ['...............', '.w.............', '.www....nnnn...', '..wwww..nyyn...', '.wwwwwwwnyyn...', '..wwwwwwnyyn...', '...wwwwwnyyn...', '.....wwwnyyn...', '.......wnyyyn..', '........nyyyynn', '........nyyyyyy', '........nyyyyyy', '........rrrrrrr', '........rrrrrrr', '...............'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'packedLunch', name: 'Packed Lunch', icon: 'packedLunch', short: 'Eats at the start of their third turn: 15% HP and 2 Focus.', full: "Comes from the Packed Lunch boon. At the start of this fighter's third turn in the fight, they heal 15% of their max HP and gain 2 Focus. It happens once each fight." },
  { id: 'clLent', name: 'Borrowed Boon', icon: 'clLent', short: 'They borrowed this from you.', full: 'The Climber borrowed one of your boons for this fight. You still have it too.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
if (typeof STATUS_ART !== 'undefined') {
  STATUS_ART.packedLunch = { pal: { r: '#e8485c', w: '#f6f1e6', y: '#ffd27a', g: '#8cc85a' }, rows: ['.r...r.', '..r.r..', '..rrr..', '.rwrwr.', 'rrrrrrr', 'rywgwyr', '.rrrrr.'] };
  STATUS_ART.clLent = { pal: { w: '#f4f2ec', g: '#3c9c30', G: '#8cec4c', y: '#ffd27a' }, rows: ['wwwww..', 'wGGGw..', 'wGgGw..', 'wGGGwy.', 'wwwwwyy', '..yyyyy', '.....y.'] };
}
if (typeof giftStatuses === 'function') { const gs0 = giftStatuses; giftStatuses = function (F, u, add) { gs0(F, u, add); if (F.mods.packedLunch && !u.down && u.side === 'hero' && !u.plDone) add('packedLunch', Math.max(1, PL_TURN - (u.turnN || 0))); }; }

// ---------------------------------------------------------------- the rules
const tlCount = P => { let n = 0; for (const k in P || {}) n += Math.max(0, P[k] || 0); return n; };
{
  // Travel Light: read once, as the fight starts. The turns they have coming up are brought nearer by as much
  const mf0 = makeFight; makeFight = function (def, o) {
    const F = mf0(def, o), k = F.mods && F.mods.travelLight; if (!k || tlCount(fightPouch(F)) > TL_MAX) return F;
    for (const u of F.units.concat(F.bench || [])) if (u.side === 'hero') { const was = u.spd; u.spd = Math.round(was * (1 + k)); if (u.next > F.now) u.next = F.now + (u.next - F.now) * was / u.spd; } F.tlOn = true; return F;
  };
  // Packed Lunch: as their third turn comes up
  // (as their third turn starts, or the first after it that they aren't asleep or stunned for)
  const tm0 = turnMends; turnMends = function (F, u) {
    tm0(F, u); if (u.side !== 'hero' || u.down || !F.mods.packedLunch || u.plDone || (u.turnN || 0) + 1 < PL_TURN) return;
    u.plDone = true; const n = Math.min(u.hpMax - u.hp, Math.round(u.hpMax * F.mods.packedLunch)); u.hp += n; fightGain(u, PL_FOCUS); fightBoon(F, u, 'packedLunch'); if (n > 0) fightEmit(F, 'fxTick', { unit: u, id: 'regen', heal: n });
  };
}

// ---------------------------------------------------------------- what they borrowed, in their next fight: the boon's real name, and one plain thing by what kind of boon it is
const CL_LENT = { hit: 'They hit 10% harder.', tough: 'They have 10% more health.', focus: 'They start with 2 more Focus.', quick: 'They have 12% more Speed.' };
function clLentKind(e) { const B = typeof boonOf === 'function' ? boonOf(e) : BOONS[e], T = (B && B.text) || ''; return /Focus|ultimate/i.test(T) ? 'focus' : /Speed|turn sooner|next turn|first turn/i.test(T) ? 'quick' : /max HP|heal|less damage|shield|block|dodge|survive|damage taken/i.test(T) ? 'tough' : 'hit'; }
{
  const mf0 = makeFight; makeFight = function (def, o) {
    const F = mf0(def, o), L = def.clLent, u = F.units.find(q => q.kind === 'climber'); if (!u || !L || !L.k) return F; u.clLent = L;
    if (L.k === 'hit') { u.st = Object.assign({}, u.st, { str: Math.round(u.st.str * 1.1), mag: Math.round((u.st.mag || 0) * 1.1) }); } else if (L.k === 'tough') { const k = u.hp / u.hpMax; u.hpMax = Math.round(u.hpMax * 1.1); u.hp = Math.round(u.hpMax * k); }
    else if (L.k === 'focus') u.clF = Math.min(CL_FMAX, u.clF + 2); else if (L.k === 'quick') { const was = u.spd; u.spd = Math.round(was * 1.12); if (u.next > F.now) u.next = F.now + (u.next - F.now) * was / u.spd; }
    if (typeof GLOSS !== 'undefined' && GLOSS.clLent) Object.assign(GLOSS.clLent, { name: L.name, short: `Borrowed from you. ${CL_LENT[L.k]}`, full: `The Climber borrowed ${L.name} from you after the last fight. ${CL_LENT[L.k]} You still have yours.` }); return F;
  };
  if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (u.clLent && !u.down) add('clLent'); }; }
}

// ---------------------------------------------------------------- THE SPARE STRAP: a second charm, on one fighter at a time. Bank.wornAll[kind].charm2 (js/items.js keeps it, js/gear.js counts it)
const Strap = {
  has() { return typeof Bank !== 'undefined' && !!(Bank.story && Bank.story.strap); },
  on() { for (const k in Bank.wornAll) if (Bank.wornAll[k].charm2) return k; return null; },
  // puts it on Bank.who, or takes it off (null). What was on it comes off, whoever had it
  wear(uid) {
    if (!this.has()) return 'You need the Spare Strap'; const who = Bank.who, W = Bank.wornOf(who), p = uid ? Bank.piece(uid) : null, c = Bank.piece(W.charm); if (p && c && (c.uid === p.uid || c.id === p.id)) return KITS[who].name + ' already has that charm on';
    if (uid) for (const k in Bank.wornAll) for (const s in Bank.wornAll[k]) if (Bank.wornAll[k][s] === uid) Bank.wornAll[k][s] = null; for (const k in Bank.wornAll) if (Bank.wornAll[k].charm2) Bank.wornAll[k].charm2 = null; if (uid) W.charm2 = uid; Bank.save(); return null;
  },
};
