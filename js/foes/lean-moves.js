'use strict';
// THE DECK LEANS (plan 76 section 3, area 5 act 1's rule; 2026-12-24). Data and engine only (tools/check.js loads it in Node); drawn in js/foes/lean.js.
// Every name starts with ln.
//
// The fights are on a boat, and the boat isn't level. Once a round it goes over to a new lean, and everybody can see the one after that coming.
//  - A blow going downhill does LN_DOWN more. Going uphill, LN_UP less. Both sides, every blow; Burn and the like don't care.
//  - The lamp on the mast swings toward the NEXT lean a round early.
//  - About one round in five is a big swell: it counts double, and whatever is loose goes with it (a kit's lnSwell).
//  - The wheel: once a fight somebody off the field can go hard over. Each of them steers differently (LN_WHEEL). With nobody on the bench the rival has it.
//
// F.roll: -2..2, above 0 with the ENEMIES' end down (good for the party). F.rollNext: the one after it. u.lnM: how much more or less this fighter's blows do now.
// For an enemy: lnK(F, u) is above 0 when it's fighting downhill (1, or 2 in a big swell), so its own pick can wait for the hill. lnTip(F, n, rounds): an
// enemy leans the boat itself (n as F.roll). KITS[x].lnSwell(F, u, roll): what a loose thing does when the big one comes.
// On in fights with someone of the open sea (LN_KINDS), or with def.lean.

const LN_KINDS = new Set(['octopus', 'rocketeer', 'theeight', 'swordfish', 'walrus', 'loosecannon', 'boarder', 'jellies']);
const LN_DOWN = 0.25, LN_UP = 1 / 6, LN_BAG = [1, -1, 0, 1, -1], LN_BIG = [0, 0, 1, 0, 0];
// at the wheel, once a fight. pick: they ask which
const LN_WHEEL = {
  hero: { text: 'Tilt the deck steeply in your favor. The party hits downhill for 50% more damage', short: 'STEEP' },
  mage: { text: 'Tilt the deck your way. A wave washes bad effects off both sides', short: 'A WAVE' },
  duelist: { text: 'Hold the current tilt for 2 more rounds', short: 'HELD' },
  archer: { text: 'Keep the deck flat or tilted your way for 2 rounds', short: 'YOU CHOOSE', pick: true },
  healer: { text: 'Level the deck for 2 rounds and restore 8% of each ally\'s max HP', short: 'FLAT' },
};
const leanOn = F => !!(F && F.ln && F.ln.on), lnSide = u => (u.side === 'hero' ? 1 : -1), lnK = (F, u) => (leanOn(F) ? F.roll * lnSide(u) : 0);
const lnMul = (k, more) => (k > 0 ? 1 + (LN_DOWN + (more || 0)) * k : k < 0 ? 1 + LN_UP * k : 1);
const lnRound = F => Math.max(2, F.units.filter(u => !u.down && !u.passive && !u.off).length);
function lnFeel(F) { for (const u of F.units.concat(F.bench || [])) u.lnM = lnMul(lnK(F, u), u.side === 'hero' ? F.mods.lnSail : 0); }
// the next lean out of the bag: never the same tilt twice running, never flat twice
function lnDraw(F) {
  const L = F.ln; if (!L.bag.length) { L.bag = LN_BAG.slice(); for (let i = L.bag.length - 1; i > 0; i--) { const j = Math.floor(L.rng() * (i + 1)); [L.bag[i], L.bag[j]] = [L.bag[j], L.bag[i]]; } }
  let i = L.bag.findIndex(v => v !== Math.sign(F.rollNext || 0)); if (i < 0) i = 0; let v = L.bag.splice(i, 1)[0];
  if (!L.big.length) { L.big = LN_BIG.slice(); for (let k = L.big.length - 1; k > 0; k--) { const j = Math.floor(L.rng() * (k + 1)); [L.big[k], L.big[j]] = [L.big[j], L.big[k]]; } }
  if (v) { const b = L.big.pop(); if (b && L.n > 0) v *= 2; } return v;
}
function lnSet(F, v, how, by) { const was = F.roll; F.roll = v; lnFeel(F); fightEmit(F, 'lnRoll', { was, roll: v, next: F.rollNext, how: how || '', by: by || null }); }
// an enemy (or the wheel) leans it: it stays so for this many more rounds
function lnTip(F, v, rounds = 0, how = 'tip', by = null) { if (!leanOn(F)) return false; F.ln.hold = Math.max(F.ln.hold, rounds); F.ln.left = lnRound(F); lnSet(F, v, how, by); return true; }

// ---------------------------------------------------------------- the wheel
const lnHands = F => (F.bench || []).filter(u => !u.down && LN_WHEEL[u.kind]);
const lnCanWheel = (F, u) => !!(leanOn(F) && F.ln.wheel && u && u.side === 'hero' && !u.down && F.phase === 'menu' && F.turn === u && !F.script);
// who: a kind on the bench (nobody there: the rival). way: Tess's choice, 1 or 0
function lnWheel(F, who, way) {
  if (!lnCanWheel(F, F.turn)) return false; const L = F.ln, u = lnHands(F).find(q => q.kind === who); if (who && !u) return false; L.wheel = false; F.inputs.push([F.t, 'wheel']);
  fightEmit(F, 'lnHard', { who: who || 'rival', unit: u || null, way });
  if (!who) return true;
  if (who === 'hero') lnTip(F, 2, 0, 'wheel', u);
  if (who === 'mage') { for (const h of F.units.concat(F.bench || [])) { if (h.down) continue; for (const k of Object.keys(h.fx || {})) if (FX[k] && FX[k].bad && !FX[k].noCure) { delete h.fx[k]; fightEmit(F, 'fxEnd', { unit: h, id: k, how: 'wave' }); } h.slow = 0; h.bleed = null; } lnTip(F, 1, 0, 'wheel', u); }
  if (who === 'duelist') { L.hold = Math.max(L.hold, 2); L.left = lnRound(F); fightEmit(F, 'lnHeld', { unit: u, roll: F.roll }); }
  if (who === 'archer') lnTip(F, way ? 1 : 0, 1, 'wheel', u);
  if (who === 'healer') { lnTip(F, 0, 1, 'wheel', u); for (const h of F.living('hero').concat((F.bench || []).filter(q => !q.down))) { const n = Math.min(h.hpMax - h.hp, Math.ceil(h.hpMax * 0.08)); if (n > 0) { h.hp += n; if (F.units.includes(h)) fightEmit(F, 'heal', { unit: h, heal: n }); } } }
  return true;
}
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0.apply(this, arguments), on = !!def.lean || F.units.some(u => LN_KINDS.has(u.kind));
    F.ln = { on, left: 0, n: 0, hold: 0, wheel: on, bag: [], big: [], rng: makeRng((Math.imul((F.seed || 1) + 401, 2654435761)) >>> 0) }; F.roll = 0; F.rollNext = 0;
    if (on) { F.ln.left = lnRound(F); F.rollNext = def.lnNext != null ? def.lnNext : F.ln.rng() < 0.5 ? 1 : -1; if (def.lnRoll != null) F.roll = def.lnRoll; lnFeel(F); } return F;
  };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const L = F.ln; if (!L || !L.on || F.over) return nt0(F);
    if (!F.script && L.left <= 0) {          // (the round is up: the deck goes over, and that gets its own moment before anyone moves)
      L.left = lnRound(F); if (L.hold > 0) { L.hold--; lnFeel(F); return nt0(F); }
      const v = F.rollNext; L.n++; F.rollNext = lnDraw(F); lnSet(F, v, 'round');
      if (Math.abs(v) > 1) for (const u of F.units.slice()) { const K = KITS[u.kind]; if (!u.down && K.lnSwell) K.lnSwell(F, u, v); }
      if (F.over) return; F.phase = 'gap'; F.gapT = Math.max(F.gapT || 0, F.t + (Math.abs(v) > 1 ? 1.7 : 1.05)); return;
    }
    const r = nt0(F); if (F.phase !== 'gap' && F.turn !== undefined) L.left--; if (F.units.some(u => u.lnM == null)) lnFeel(F); return r;
  };
  // every blow, whoever it's from (foretellings and auto-battle ask here too, so they know about the hill)
  const fd0 = fightDamage;
  fightDamage = function (from, to) { const n = fd0.apply(this, arguments); if (from.lnM == null || from.lnM === 1 || from.side === to.side) return n; return Math.max(1, Math.round(n * from.lnM)); };
  const sw0 = fightSwap; fightSwap = function (F) { const r = sw0.apply(this, arguments); if (leanOn(F)) lnFeel(F); return r; };
}
// ---------------------------------------------------------------- auto-battle and the test bots: the wheel when it's against them and stays so
function lnWant(F) {
  const L = lnHands(F); if (!L.length || F.living('enemy').every(e => e.hp < e.hpMax * 0.12)) return null; const has = k => L.some(u => u.kind === k), bad = F.living('hero').reduce((n, h) => n + Object.keys(h.fx || {}).filter(k => FX[k] && FX[k].bad).length, 0);
  if (F.roll > 0 && F.ln.left >= 2 && has('duelist')) return ['duelist'];
  if (F.roll < 0) return has('hero') ? ['hero'] : bad >= 2 && has('mage') ? ['mage'] : has('archer') ? ['archer', 1] : has('mage') ? ['mage'] : has('healer') ? ['healer'] : null;
  return null;
}
{
  const bs0 = botStep;
  botStep = function (B) {
    const F = B.F, u = F.turn, w = F.phase === 'menu' && lnCanWheel(F, u) ? lnWant(F) : null;
    if (w) { if (B.lnAt == null) B.lnAt = F.t + 0.3; if (F.t < B.lnAt) return; B.lnAt = null; lnWheel(F, ...w); return; } B.lnAt = null;
    return bs0(B);
  };
  if (typeof autoChoose === 'function') { const ac0 = autoChoose; autoChoose = function (F) { const w = lnCanWheel(F, F.turn) ? lnWant(F) : null; if (w) lnWheel(F, ...w); return ac0(F); }; }
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'lnLean', name: 'The Lean', icon: 'lnLean', short: 'Hits going downhill do 25% more. Hits going uphill do a sixth less.', full: 'The deck leans one way or the other, and changes once a round. Whoever is higher up hits 25% harder; whoever is lower down hits a sixth softer. The lamp on the mast swings toward the next lean a round early. A big swell counts double. Once a fight, someone on the bench can take the wheel.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
// to try the rule on its own: tools/film.html?fight=a5Lean
if (typeof FIGHTS !== 'undefined') FIGHTS.a5Lean = { name: 'The deck leans', lean: true, field: 'opensea', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'quiet', x: 452, y: FIGHT_Y }] };
