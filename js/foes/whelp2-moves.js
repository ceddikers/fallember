'use strict';
// THE EMBER WHELP: HICCUPS (plan 30, docs/plan/30-enemy-audit.md 5.2, "Ember Whelp: hiccups"). Its rule, its new move,
// its mind and the engine hooks (data and engine only: tools/check.js loads this file in Node). How it looks is
// js/foes/whelp2-fx.js.
//
// It hasn't got the hang of its fire yet.
//  - It knows its next move a turn ahead. When that move is a fire move (Ember Breath, Ember Fall), its throat glows
//    from the end of its turn until the fire comes: the tell, on its body.
//  - A clean hit (one timed perfectly) that lands on it while its throat glows gives it a hiccup: a puff of smoke, a
//    jolt (one a move, however many blows the move has). (Any hit was too easy: with three of the party acting between
//    its turns, every fire move backfired.)
//  - At three hiccups its fire move backfires (BACKFIRE): it draws breath, hiccups, and the fire comes out of its nose.
//    It sneezes, burns itself, and burns any of the brood beside it. The move is spent; the hiccups start again.
//  - When its fire goes off as it should, that clears its throat: the hiccups start again. So the three must come in
//    one glow, between its turns.
//  - The question: hit it now, while the throat glows, not later.
// Funny through the creature (its face, its sneeze, the smoke ring after), never the fight: the damage is real.

const WH_HIC = 3;              // hiccups to a backfire
const WH_SELF = 0.09;          // what the backfire takes off it, a share of its max health
const WH_BROOD = 0.07;         // and off each of the brood beside it
const WH_SNEEZE = 1.62;        // (seconds into Backfire) the sneeze: the burn lands
const WH_BESIDE = 120;         // how near another of the brood must stand to be caught (stage pixels)
const WH_KINDS = ['whelp', 'drake'];          // the brood (the drake: plan 25, not built yet)

Object.assign(MOVES, {
  // Backfire: it sits back and draws breath (the glow climbs to its throat), holds it, cheeks full... a hiccup jerks
  // its head; the fire comes out of its nose in two jets; it sneezes, head thrown down and forward, and the fire
  // bursts round its own head and onto whoever of the brood is beside it. It shakes its head, blinks, and puffs one
  // sheepish smoke ring.
  ewBackfire: {
    name: 'Backfire', who: 'whelp', ranged: true, delay: 1.0, el: 'fire', whBack: true,
    lead: [[0.16, 'ewBrSet', 0.16], [0.5, 'ewBrDraw', 0.34, 'out'], [0.78, 'ewBrDraw2', 0.24], [1.04, 'ewBrHigh', 0.26],
      [1.2, 'whCheeks', 0.16], [1.3, 'whHicA', 0.08, 'in'], [1.42, 'whNose', 0.1, 'out'], [1.56, 'whSneezeA', 0.14, 'in'],
      [1.62, 'whSneeze', 0.06, 'in'], [1.86, 'whSneezeF', 0.24, 'out'], [2.2, 'whShake', 0.3], [2.46, 'whShake2', 0.18],
      [2.66, 'whBlink', 0.2], [3.0, 'whRing', 0.3], [3.4, 'home', 0.3]],
    blows: [], tail: [], end: 3.45,
  },
});

// ---------------------------------------------------------------- the rule
const whOn = u => !!(u && u.kind === 'whelp' && !u.down);
const whFire = id => !!(MOVES[id] && MOVES[id].el === 'fire' && MOVES[id].who === 'whelp' && !MOVES[id].whBack);
const whBrood = (F, u) => F.units.filter(q => q !== u && q.side === u.side && !q.down && WH_KINDS.includes(q.kind) && Math.abs(q.x - u.x) < WH_BESIDE && Math.abs(q.y - u.y) < 80);
// its next move, chosen a turn ahead (its own dice): the throat glows when it is a fire move
function whPlan(F, u) {
  const K = KITS.whelp, ai = K.ai === whAi ? whAi0 : K.ai;
  const id = ai(F, u), m = u.mem;
  m.whNext = id; m.whGlow = whFire(id);
  if (m.whGlow) { m.glowT = F.t; fightEmit(F, 'whGlow', { unit: u }); }
}
const whAi0 = KITS.whelp.ai;
function whAi(F, u) {
  const m = u.mem;
  if (m.whNext) { const id = m.whNext; m.whNext = null; return id; }
  return whAi0(F, u);
}
KITS.whelp.ai = whAi;
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o);
    for (const u of F.units) if (u.kind === 'whelp') {
      whPlan(F, u);
      if (def.whHic != null) { u.mem.hic = def.whHic; if (def.whGlowNow && !u.mem.whGlow) { u.mem.whNext = 'ewBreath'; u.mem.whGlow = true; u.mem.glowT = -1; } }
    }
    return F;
  };
}
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const foe = a.actor.side === 'hero' ? a.target : null, glow = whOn(foe) && foe.mem.whGlow && !foe.mem.whBack;
    const r = fr0(F, a, b);
    // a hit landing while its throat glows: a hiccup (one a move)
    if (glow && !F.script && b.dmg > 0 && b.grade === 'clean' && !foe.down && !(a.whHic && a.whHic.has(foe))) {
      (a.whHic = a.whHic || new Set()).add(foe);
      const m = foe.mem; m.hic = Math.min(WH_HIC, (m.hic || 0) + 1); m.hicT = F.t;
      if (m.hic >= WH_HIC) m.whBack = true;
      fightEmit(F, 'whHic', { unit: foe, n: m.hic, by: a.actor });
    }
    return r;
  };
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (actor.kind === 'whelp' && !F.script) {
      const m = actor.mem;
      m.whGlow = false;
      if (m.whBack && whFire(moveId)) { moveId = 'ewBackfire'; m.whBack = false; m.hic = 0; }
      else if (whFire(moveId) && m.hic) { m.hic = 0; fightEmit(F, 'whClear', { unit: actor }); }          // its fire goes off: that clears its throat
    }
    return fs0(F, actor, moveId, target);
  };
}
// the sneeze: the burn lands on it and on the brood beside it
// (Stoked, it burns them all that much more, and the stoking is gone)
function whSneeze(F, u) {
  const hits = [], hot = u.stoked ? BZ_STOKE : 1;
  u.stoked = false;
  for (const q of [u].concat(whBrood(F, u))) {
    const n = Math.min(q.hp - (q.minHp || 0), Math.max(1, Math.round(q.hpMax * (q === u ? WH_SELF : WH_BROOD) * hot)));
    if (n <= 0) continue;
    fightHurt(F, q, n); F.stats.dealt += n;
    hits.push({ unit: q, dmg: n });
  }
  fightEmit(F, 'whSneeze', { unit: u, hits });
}
{
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.act;
    if (a && F.phase === 'act' && a.move.whBack && !a.whDone && F.t >= a.t0 + WH_SNEEZE) { a.whDone = true; if (!a.actor.down) whSneeze(F, a.actor); }
    // (Wing Fan) sat on its tail with its chest glowing: it has fanned its own fire up
    if (a && F.phase === 'act' && a.move.fan && !a.fanned && F.t >= a.blows[a.blows.length - 1].L + 0.6) { a.fanned = true; if (!a.actor.down && !a.actor.broken && !a.actor.stoked) { a.actor.stoked = true; fightEmit(F, 'bzStoke', { unit: a.actor, self: true }); } }
    return fu0(F);
  };
}
{
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act;
    fe0(F);
    // its turn is over: it chooses the next (the throat lights now, if it is fire)
    if (a && a.actor.kind === 'whelp' && !a.actor.down && !F.over) whPlan(F, a.actor);
  };
}
KITS.whelp.hiccups = true;
KITS.whelp.moves.push('ewBackfire');
// test fights: two hiccups already and its throat glowing (film with &first=hero: one landed hit backfires its Breath);
// and the same beside a second whelp (the brood caught in the sneeze)
FIGHTS.whHiccup = { name: 'Hiccups', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }, { kind: 'mage', x: 186, y: FIGHT_Y - 30 }], enemies: [{ kind: 'whelp', x: 452, y: FIGHT_Y }], whHic: 2, whGlowNow: true };
FIGHTS.whHiccup0 = Object.assign({}, FIGHTS.whHiccup, { name: 'Hiccups (none yet)', whHic: 0 });
FIGHTS.whBrood = { name: 'Hiccups (brood)', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }, { kind: 'mage', x: 186, y: FIGHT_Y - 30 }],
  enemies: [{ kind: 'whelp', x: 440, y: FIGHT_Y + 14 }, { kind: 'whelp', x: 530, y: FIGHT_Y - 14 }], whHic: 2, whGlowNow: true };

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks whAuto)
// Hit the glowing throat: each hiccup is a third of a backfire, which costs it its fire move and burns it (and the brood).
function whAuto(F, u, id, m, t) {
  if (!whOn(t) || !t.mem.whGlow || t.mem.whBack || m.ally || !(m.blows || []).some(b => (b.str || 0) + (b.mag || 0) > 0)) return 0;
  const left = Math.max(1, WH_HIC - (t.mem.hic || 0)), fire = MOVES[t.mem.whNext];
  const sum = fire ? (fire.blows || []).reduce((n, b) => n + (b.str || 0) + (b.mag || 0), 0) : 2.5;
  const saved = fightDamage(t, u, { str: sum }, {}, 1, F.K) + t.hpMax * WH_SELF + whBrood(F, t).length * t.hpMax * WH_BROOD;
  const S = F.stats, n = (S.clean || 0) + (S.good || 0) + (S.miss || 0), clean = n >= 3 ? (S.clean || 0) / n : 0.4;
  return saved / left * clean;
}

// ---------------------------------------------------------------- its status icons (main.js unitStatuses asks whStatuses)
function whStatuses(F, u, add) {
  if (!whOn(u)) return;
  if (u.mem.whGlow) add('hotThroat');
  if (u.mem.hic) add('hiccups', u.mem.hic);
}
if (typeof GLOSSARY !== 'undefined') {
  const es = [
    { id: 'hotThroat', name: 'Hot Throat', icon: 'hotThroat', short: 'Its next move is fire. A clean hit now gives it a hiccup.',
      full: 'An Ember Whelp\'s throat glows when its next move is a fire move. A clean hit on it while it glows gives it a hiccup.' },
    { id: 'hiccups', name: 'Hiccups', icon: 'hiccups', unit: 'hiccup', short: 'At 3 hiccups its fire move backfires: it burns itself and any whelp beside it. Its fire going off clears them.',
      full: 'An attack with a clean hit on an Ember Whelp while its throat glows gives it a hiccup, one per attack. At three, its fire comes out of its nose instead: it sneezes and burns itself and any whelp standing beside it, and the move is lost.' },
  ];
  for (const e of es) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
}
function whIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.hiccups) return;
  STATUS_ART.hotThroat = { pal: { a: '#fff0b0', b: '#ffa040', c: '#c84a1a', d: '#3a1008' }, rows: ['..b....', '.bab...', '.bab.d.', '..bcdd.', '.ddcd..', 'dd.c...', '.......'] };
  STATUS_ART.hiccups = { pal: { a: '#f4eee6', b: '#b8aea2', c: '#6e655c', d: '#2a2420' }, rows: ['....aa.', '...abba', '.aa.aa.', 'abba...', 'abbac..', '.aac...', '..c....'] };
}
whIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', whIcons);
