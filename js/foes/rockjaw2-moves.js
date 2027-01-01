'use strict';
// ROCKJAW: THE SOFT BACK (plan 30, docs/plan/30-enemy-audit.md, "Rockjaw: the soft back"). Its rule, its mind and the
// engine hooks (data and engine only: tools/check.js loads it in Node). How it looks is js/foes/rockjaw2-fx.js.
//
// Its plate is gone (act 1 keeps plates for the Shellback, the Sackhead and the Shell Beast). In its place: the stone
// head faces you, so cuts meet stone (its Defense, as before). Its back is soft fur. After Lunge Bite it runs home and
// stops with its back to you, sniffing; after Burrow (and Deep Burrow) it comes up out of the floor facing away and
// shakes the dirt off. Until its next turn its back is open: every blow that lands on it is a sure crit (engine.js,
// a.target.softBack), and the dust on its fur puffs out. Its mind: under half health it burrows more often.

KITS.rockjaw.plates = null; KITS.rockjaw.hp = 1150;          // (the plate made his cuts weaker; the fight keeps its length)
const RJ_BACK_MOVES = new Set(['rjLunge', 'rjBurrow', 'rjDeep']);
// the moves end facing away (their last keys go to the turned-away poses of js/foes/rockjaw2-fx.js)
{
  const T = MOVES.rjLunge.tail;
  MOVES.rjLunge.tail = T.slice(0, 4).concat([[1.48, 'rjBackA', 0.26, 'out'], [1.72, 'rjBack', 0.24]]);
  for (const id of ['rjBurrow', 'rjDeep']) if (MOVES[id]) {
    const t = MOVES[id].tail, n = t.length;
    MOVES[id].tail = t.slice(0, n - 3).concat([[t[n - 3][0], 'rjRiseA', 0.22, 'out'], [t[n - 2][0], 'rjRiseB', 0.32, 'out'], [t[n - 1][0], 'rjBack', 0.22]]);
  }
}
function rjBackOn(F, u) {
  u.softBack = true; u.stance = 'rjBack';
  fightEmit(F, 'rjBack', { unit: u });
}
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b), u = a.actor, foe = a.target;
    if (u.kind === 'rockjaw' && RJ_BACK_MOVES.has(a.id) && a.blows[a.blows.length - 1] === b && !u.down && !u.broken) rjBackOn(F, u);
    // a break (or anything else that clears its stance) turns it round again
    if (foe && foe.softBack && foe.stance !== 'rjBack') foe.softBack = false;
    return r;
  };
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (actor.kind === 'rockjaw' && actor.softBack) { actor.softBack = false; actor.stance = null; }
    return fs0(F, actor, moveId, target);
  };
}
// its mind: hurt (under half), it burrows more, so a hurt Rockjaw shows its back more
{
  const ai0 = KITS.rockjaw.ai;
  KITS.rockjaw.ai = function (F, u) {
    const id = ai0(F, u);
    if (u.hp < u.hpMax / 2 && u.mem.prev !== 'rjBurrow' && id !== 'rjBurrow' && F.rng() < 0.4) return (u.mem.prev = 'rjBurrow');
    return id;
  };
}
FIGHTS.rjBack = Object.assign({}, FIGHTS.rockjaw, { rjBack: true });
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o);
    if (def.rjBack) for (const u of F.units) if (u.kind === 'rockjaw') { u.softBack = true; u.stance = 'rjBack'; }
    return F;
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks rjAuto)
// Save the big hit for the turn it shows its back: a costly blow at its turned back is worth more, and a costly blow
// at its stone face is worth a little less.
function rjAuto(F, u, id, m, t) {
  if (!t || t.kind !== 'rockjaw' || m.ally || !m.blows || (typeof fxSpell === 'function' && fxSpell(m))) return 0;
  if (!m.cost) return t.softBack ? 60 : 0;
  return t.softBack ? 120 + 6 * m.cost : -40;
}

// ---------------------------------------------------------------- its status icon (main.js unitStatuses asks rjStatuses)
function rjStatuses(F, u, add) { if (u.kind === 'rockjaw' && u.softBack && !u.down) add('softBack'); }
if (typeof GLOSSARY !== 'undefined') {
  const e = { id: 'softBack', name: 'Back Turned', icon: 'softBack', short: 'Its soft back faces the party. Every physical hit in time is a crit.',
    full: 'After its Lunge Bite or Burrow, a Rockjaw stands with its back to the party until its next turn. Its back is soft fur, so every physical hit in time on it is a critical hit. Save the strongest hit for this.' };
  GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e;
}
function rjIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.softBack) return;
  STATUS_ART.softBack = { pal: { a: '#fff0c8', b: '#e0a060', c: '#8a5a32', d: '#3a2418' }, rows: ['..a.a..', '.aba.a.', 'abcbab.', 'bccccb.', 'cccccc.', '.dddd..', '.......'] };
}
rjIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', rjIcons);
