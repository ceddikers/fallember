'use strict';
// What goes with what (polish, 2026-12-23). There are nearly two hundred boons and many of them feed the same thing (counters, critical hits,
// Burn, Marks...), but the cards never said so: you had to remember all you held. Now a boon that works with one you have says
// which, that boon lights up on the shelf while you look at it, and a boon that would switch one of yours off warns you.
// A theme is a list of boons that all do more with each other there. Leave a boon out if you are not sure: this must never be wrong.

const BOON_THEMES = {
  counter: 'riposte hammerWrist primer coverCall returnCut copycat kCountThree mirrorStep petalByPetal goodPosture',
  crit: 'gambit loadedDice luckyCharm steadyDraw hotStreak bloodPrice mercyKnife kStormGlass',
  stagger: 'breaker hammerWrist rattle kStormGlass crushing heavyFall oneMore nmFall shatter',
  burn: 'burningGround emberTongue oilFlask fireArrows kWhelpScale steam longCurse',
  static: 'kEelSkin grounded', dodge: 'lightStep slipstream riposteStep mirrorStep houseEdge kKiteString copyStep',
  haste: 'tailwind slipstream kKiteString kTreatBag', brace: 'sheathe deepBreath shellWill patience kSketch goodPosture',
  block: 'stoneGuard rattle barbs drumbeat kThdStick kFinders kTempered snag houseEdge conductor stuckFast nbMine mirrorStep petalByPetal',
  marks: 'flourish executioner allIn hedge encore afterimage riposteStep huntingMark conductor shatter',
  heat: 'bankedFire wildfire lanternFire', water: 'bubble springRain rainCharm steam wellspring', spell: 'overflow thirdSpell',
  steady: 'heldBreath trueFlight calmBreath', shot: 'pincushion ricochet fullQuiver fireArrows huntingMark kHawkFeather',
  song: 'heldNote evensong warmLantern pitch harmony ringingNote bellToll longSong', heal: 'heldNote campfireBoon overflowingCup kMoonSheaf kPaintedLine coolHands lanternFire',
  streak: 'rhythm steadyHand dontStop showOff campfireBoon', slip: 'rhythm cleanSlate', edge: 'wallBack lastLight tightSpot secondWind lastCard kSixCoin', hurt: 'payback wakeUp qnGive',
  kill: 'knockedFlying reapersDue oilFlask encore spareChange bankShot mercyKnife mercy', swap: 'passingTorch safeLanding openSeam freshLegs tagOut glare runStart qnNap',
  ult: 'burningPact afterglow kBottledEmber', pair: 'twoByTwo twSay', kindle: 'longKindle brightProud',
  first: 'standoff firstLight steadyDraw headStart comesBack gambit', turn4: 'slowFuse qnFull', skill: 'pennyPinch doubleDown nbElse emberHeart', other: 'letter neverTwice nbElse changingTides improvisation', cast: 'passingTorch repeatPerformance improvisation pennyPinch doubleDown',
  item: 'deepPockets lastDrop homeRecipe badMedicine empties oneForMe openPouch roomInBoat handsFull',
  gold: 'wantedPoster tithe purse goldTooth kFinders spareChange', goodBlock: 'steady ironWill', bad: 'longCurse rustyNail marbles glare oilFlask emberTongue badMedicine',
};
// the same thing twice, or no help to each other, though they share a theme
const BOON_NOFIT = ['gambit steadyDraw', 'kKiteString riposteStep', 'burningPact kBottledEmber', 'purse goldTooth', 'longCurse steam', 'pennyPinch emberHeart'];
// a boon that switches others off
const BOON_CLASH = { ironWill: 'riposte hammerWrist primer coverCall returnCut copycat kCountThree petalByPetal goodPosture' };

const BoonFit = {
  of: {},
  init() {
    for (const t in BOON_THEMES) for (const id of BOON_THEMES[t].split(' ')) { if (!BOONS[id]) console.warn('boonfit: no boon ' + id); (this.of[id] = this.of[id] || []).push(t); }
    this.no = new Set(BOON_NOFIT.flatMap(s => { const [a, b] = s.split(' '); return [a + '+' + b, b + '+' + a]; }));
  },
  // the ones held that this one works with, the ones it shares most with first
  goes(e) {
    const id = boonId(e), T = this.of[id], s = Run.s; if (!T || !s) return [];
    return [...new Set(s.boons || [])].filter(o => boonId(o) !== id).map(o => [o, (this.of[boonId(o)] || []).filter(t => T.includes(t)).length]).filter(q => q[1] && !this.no.has(id + '+' + boonId(q[0])) && !this.clash(id, boonId(q[0]))).sort((a, b) => b[1] - a[1]).map(q => q[0]);
  },
  clash(a, b) { const has = (p, q) => !!BOON_CLASH[p] && BOON_CLASH[p].split(' ').includes(q); return has(a, b) || has(b, a); },
  stops(e) { const s = Run.s; return s ? [...new Set(s.boons || [])].filter(o => this.clash(boonId(e), boonId(o))) : []; },
  // the row being looked at, for the shelf
  lit(id) { const r = typeof RunUI !== 'undefined' && this.on && UIA.now() - this.at < 0.1 ? this.on : null; return !!r && r.includes(id); },
  // "Who gets it?": what this fighter holds themselves that it goes with
  sub(id, k, holds) { const H = this.goes(id).filter(e => holds.includes(e)); return H.length ? 'goes with ' + boonNameOf(H[0]) + (H.length > 1 ? ' +' + (H.length - 1) : '') : ''; },
  // the words after its name, in the room there is
  draw(r, x, y, room, on) {
    const bad = this.stops(r.boon), L = bad.length ? bad : this.goes(r.boon); if (on) { this.on = L; this.at = UIA.now(); this.now = r.boon; } if (!L.length) return;
    const c = bad.length ? '#ff7a5a' : '#a8e6a0', name = e => boonNameOf(e) + (boonWho(e) && boonWho(e) !== 'any' && !boonOf(e).sig ? ' (' + KITS[boonWho(e)].name + ')' : ''), mine = bad.length && !!BOON_CLASH[boonId(r.boon)], pre = bad.length ? (mine ? 'stops ' : 'stopped by ') : 'goes with ';
    let s = ''; for (let n = Math.min(2, L.length); n > 0 && !s; n--) { const q = pre + L.slice(0, n).map(name).join(', ') + (L.length > n ? ' +' + (L.length - n) : ''); if (uiTextW(q) + 10 <= room) s = q; }
    if (!s) { const q = pre + boonNameOf(L[0]); s = uiTextW(q) + 10 <= room ? q : bad.length ? pre + bad.length : 'fits ' + L.length; if (uiTextW(s) + 10 > room) return; }
    const k = on && uiMotion() ? 0.5 + 0.5 * Math.sin(UIA.now() * 6) : 0; for (let i = -2; i <= 2; i++) uiBox(x + 2 - (2 - Math.abs(i)), y - 4 + i, (2 - Math.abs(i)) * 2 + 1, 1, k > 0.5 ? '#ffffff' : c);
    uiText(s, x + 9, y, { color: c });
  },
};
BoonFit.init();
// Offers lean toward what is held: when a card drawn goes with nothing, three times in ten another is drawn that does (of the same sort: the same
// fighter, the same strength), once two boons are held. Measured on 150 runs: with 4 to 6 boons held, two picks in five had anything that fit.
{
  const LEAN = 0.3, d0 = Run.draw;
  Run.draw = function (who, tier2, taken) {
    const e = d0.apply(this, arguments), s = this.s; if (!e || !s || s.boons.length < 2 || BoonFit.goes(e).length || s.r() >= LEAN) return e;
    for (let i = 0; i < 16; i++) { const q = d0.apply(this, arguments); if (q && BoonFit.goes(q).length && !BoonFit.stops(q).length) return q; }
    return e;
  };
}
