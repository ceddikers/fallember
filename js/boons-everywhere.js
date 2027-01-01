'use strict';
// BOONS THAT TRAVEL (2026-12-29). The user: "i want it to be like, once its unlocked, maybe it can start showing up in any
// act in any area?" Until now a boon that belonged to one area was only drawn there, a secret boss's three could only be had by
// beating that boss again, and a keepsake only came from its own road event or elite. Now:
//  - An area's boons join the draw everywhere once that area has been reached (js/boons-ash.js asks boonOpen, js/boons37.js too).
//  - A secret boss's boons, once that boss has fallen, and a keepsake, once it has been had, turn up on their own now and then:
//    as the party's card after a fight, as one of a strong pick, and in the shops. They keep their own small chance, because there
//    are about 90 of them and they would crowd out everything else if they went into the usual pile.
// What stays put: a boon about one act's own rule (footprints, trades, the uphill sea), one about Burn or Static where nothing in
// the acts ahead gives it, and the few keepsakes that are one moment (the captain's hat, a receipt, a painting of who was there).
// Loads after js/dealer-gifts.js: the picks are changed in place, so the Deck still knows what it dealt.

const BW_STAY = new Set(['kPainting', 'kReceipt', 'kScarf', 'kHatSimon', 'kHatTess', 'kHatRival', 'kHatSister']);
const BW_ODDS = { pick: 0.2, strong: 0.35 }, BW_PAID = 40;          // how often one comes up; the gold for a keepsake they already hold
// the acts where something gives the party Burn or Static (measured from every enemy's moves)
const BW_ILL = { burn: [2, 3, 4, 5, 6, 7], static: [5] };
const BW_NEED = { wetCloaks: 'burn', coolHands: 'burn', rainCharm: 'burn', hotHands: 'burn', grounded: 'static', groundStake: 'static', kEelSkin: 'static' };
// a secret boss's name on its boons, where the map calls it something else
const BW_ALIAS = { 'THE PAINTER': 'painter', 'THE SHROUDED MAN': 'nightman', 'THE COLLECTOR': 'collector' };

const bwReach = () => Math.max(typeof areaOf === 'function' && Run.s ? areaOf(Run.s) : 1, typeof Town !== 'undefined' && Town.goArea ? Town.goArea() : 1);
// is one of these acts still ahead on this road (this act counts)
const bwAhead = (s, L) => !s || L.some(n => n >= (s.act || 1) && Math.ceil(n / 3) === areaOf(s));
// can this boon be offered here and now
function boonOpen(id) {
  const B = BOONS[id]; if (!B) return false;
  if (B.area && B.area > bwReach()) return false;
  if (B.ashNeeds && !B.ashNeeds()) return false;
  if (id === 'twSay' && !(typeof pairLearned === 'function' && pairLearned().length)) return false;
  return !BW_NEED[id] || bwAhead(Run.s, BW_ILL[BW_NEED[id]]);
}
// has this enemy ever fallen (this run counts; ??? and others change kind as they fight, so any form of them does)
function bwFelled(kind) {
  const hit = S => { for (const k in S || {}) if (k.startsWith(kind) && S[k] && S[k].felled) return true; return false; };
  return hit(Bank.seen) || !!(Run.s && hit(Run.s.seen));
}
let bwHomes = null;
function bwHome(own) {
  if (!bwHomes) { bwHomes = {}; if (typeof SECRET !== 'undefined') for (const k in SECRET) bwHomes[SECRET[k].name] = SECRET[k].kind; for (const n in BW_ALIAS) if (typeof SECRET !== 'undefined' && SECRET[BW_ALIAS[n]]) bwHomes[n] = SECRET[BW_ALIAS[n]].kind; }
  return bwHomes[own];
}
// won before: a boss's boon once the boss has fallen, a keepsake once it has been held (older saves: once its elite has fallen)
function boonWon(id) {
  const B = BOONS[id], had = Bank.story.boonsHad; if (had && had[id]) return true;
  if (B.sable) return !!Bank.story.sableBeat;
  if (B.own) { const k = bwHome(B.own); return !!k && bwFelled(k); }
  if (B.keep && typeof KEEP_OF !== 'undefined') for (const k in KEEP_OF) if (KEEP_OF[k] === id) return bwFelled(k);
  return false;
}
const bwKind = B => !!B && !B.gone && (!!B.own || !!B.sable || !!B.keep);
// the ones that could turn up in this pick
function bwList(s, taken = []) {
  if (!(s.party || []).length) return [];
  return Object.keys(BOONS).filter(id => bwKind(BOONS[id]) && !BW_STAY.has(id) && !Run.owns(id) && !taken.some(e => boonId(e) === id) && boonWon(id) && boonOpen(id)
    && !(typeof BoonFit !== 'undefined' && BoonFit.stops(id).length));
}

{
  // the pick after a fight: in the party's place; in a strong one, whose party card is a run-changer, in one fighter's place
  const pk0 = Run.pick;
  Run.pick = function (strong) {
    const out = pk0.apply(this, arguments), s = this.s; if (this.pactPick || !out.length) return out;
    const L = bwList(s, out); if (!L.length || s.r() >= (strong ? BW_ODDS.strong : BW_ODDS.pick)) return out;
    const plain = e => { const B = boonOf(e); return B && !B.pair && !B.change && !B.follow && !B.sig; };
    let i = out.findIndex(e => (!boonWho(e) || boonWho(e) === 'any') && plain(e));
    if (i < 0) { const W = out.map((e, j) => j).filter(j => plain(out[j])); i = strong && W.length > 1 ? W[Math.floor(s.r() * W.length)] : -1; }
    if (i >= 0) out[i] = L[Math.floor(s.r() * L.length)];
    return out;
  };
  // the shops and the Trader: in the place of one strong boon
  const of0 = Run.offer;
  Run.offer = function (n, strong) {
    const out = of0.apply(this, arguments), s = this.s; if (!strong || !out.length) return out;
    const L = bwList(s, out); if (L.length && s.r() < BW_ODDS.strong) out[Math.floor(s.r() * out.length)] = L[Math.floor(s.r() * L.length)];
    return out;
  };
  // a keepsake held once is known from then on (the Arena's borrowed boons don't count)
  const gn0 = Run.gain;
  Run.gain = function (e) {
    const B = BOONS[boonId(e)];
    if (B && B.keep && !(typeof Arena !== 'undefined' && Arena.own)) (Bank.story.boonsHad = Bank.story.boonsHad || {})[boonId(e)] = 1;
    return gn0.apply(this, arguments);
  };
}

// Now that a keepsake can be in hand before its own event or elite comes round, that one pays gold instead, and says so
let bwHad = null;
const bwHadSay = () => BOONS[bwHad.id].name + ' is already owned: ' + Run.bonusGold(BW_PAID) + ' gold instead';
{
  const kp0 = RE.keep;
  RE.keep = function (s, id) { if (!Run.owns(id)) return kp0.apply(this, arguments); RE.gold(s, BW_PAID); bwHad = { id, t: App.wall }; };
  const ct0 = RE.costText;
  RE.costText = function (t) { const r = ct0.apply(this, arguments); if (!bwHad || bwHad.t !== App.wall || typeof r !== 'string') return r; const say = bwHadSay(); bwHad = null; return (r ? r + '.  ' : '') + say; };
  const af0 = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const s = this.s, k = kind === 'elite' && F && F.over === 'won' && typeof keepOf === 'function' ? keepOf(F.units.filter(u => u.side === 'enemy')) : null, had = k && BOONS[k] && this.owns(k);
    const r = af0.apply(this, arguments), R = typeof RunUI !== 'undefined' && RunUI.reward;
    if (had && s && R && R.boons) { const paid = this.bonusGold(BW_PAID); s.gold += paid; R.gold = (R.gold || 0) + paid; bwHad = { id: k, t: App.wall }; if (!R.note) R.note = bwHadSay(); bwHad = null; }
    return r;
  };
}
if (typeof RunUI !== 'undefined') {
  const op0 = RunUI.open;
  RunUI.open = function (mode) { const R = this.reward; if (mode === 'reward' && R && bwHad && bwHad.t === App.wall) { if (!R.plain && !R.keep && !R.note) R.note = bwHadSay(); bwHad = null; } return op0.apply(this, arguments); };
  // a secret boss's own pick says what winning them once does
  const rl0 = RunUI.rule;
  RunUI.rule = function () {
    const R = this.mode === 'reward' && this.reward;
    if (R && R.boons && R.boons.length && !R.whoFor && !R.copyFor && !R.svc && !R.again && !R.dlHow && R.boons.every(e => (BOONS[boonId(e)] || {}).own || (BOONS[boonId(e)] || {}).sable)) return 'Pick one boon or skip. These boons can now appear in any area';
    return rl0.apply(this, arguments);
  };
}
if (typeof GLOSSARY !== 'undefined') { const G = (Array.isArray(GLOSSARY) ? GLOSSARY : Object.values(GLOSSARY)).find(q => q && q.id === 'boons'); if (G && G.full) G.full += ' After an area is reached, its boons can appear in every other area, except a few about Burn or Static, which only appear where enemies cause it. A secret boss\'s boons can appear in every area after the boss is beaten, and most keepsakes after they are owned once.'; }
