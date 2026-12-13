'use strict';
// THE STEPPE ELITES' KEEPSAKES (plan 27 section 7, "Keepsake boons: one from each elite"; built 2026-12-13).
// Beating one of area 2's elites leaves the party its keepsake, a boon kept for the rest of the run, once a run, the
// way the Ember Smith leaves Tempered (js/foes/smith-moves.js). Each is that elite's own rule, turned round to help.
// What changed from the plan's table, and why:
//  - Lit Eyes was "fakes show a spark". After the Ash Mother hardly anything left in a run fakes, so it forgives the
//    mistake a fake is for: pressing too early.
//  - Count of Three counts counters, not single blocks: one long string is already three blocks.
//  - Finders Keepers pays 2 gold a block, 16 a fight (the plan's 4 and 40 paid more than the fight itself).
// Their rules are wrapped round the engine here. No drawing at load.

const KEEP_OF = { smith: 'kTempered', ashmother: 'kLitEyes', ashpainter: 'kPaintedLine', stormdancer: 'kTailWind', cloudeel: 'kEelSkin', thknight: 'kCountThree', tamer: 'kTreatBag', hoard: 'kFinders', lancer: 'kThreeBreaths' };
// the keepsake of the elite in this fight (a half-health start, 'stormdancerHalf', is still that elite)
function keepOf(foes) {
  for (const u of foes) for (const k in KEEP_OF) if (u.kind === k || (String(u.kind).startsWith(k) && u.kind.length > k.length && /^[A-Z]/.test(u.kind.slice(k.length)))) return KEEP_OF[k];
  return null;
}
const KEEP_LIT = 2, KEEP_GOLD = 2, KEEP_GOLD_MAX = 16, KEEP_BREATHS = 3, KEEP_STUN = 3;
Object.assign(FIGHT_MODS, { litEyes: 0, paintLine: 0, tailWind: 0, eelSkin: 0, countThree: 0, treatBag: 0, finders: 0, threeBreaths: 0 });
const KB = (name, text, mod, o) => Object.assign({ party: true, keep: true, set: true, tier: 2, name, text, mod }, o);
Object.assign(BOONS, {
  kLitEyes:      KB('Lit Eyes', 'In each fight, the first 2 times you block or dodge too early, it doesn\'t count. You can press again.', { litEyes: KEEP_LIT }),
  kPaintedLine:  KB('Painted Line', 'In each fight, the two fighters with the least HP are joined by a line of paint. When one is healed, the other gets a third as much.', { paintLine: 1 / 3 }),
  kTailWind:     KB('Tail Wind', "While no one in the party has Static, everyone's turns come 8% sooner.", { tailWind: 0.08 }),
  kEelSkin:      KB('Eel Skin', 'A fighter deals 8% more damage for each Static on them.', { eelSkin: 0.08 }),
  kCountThree:   KB('Count of Three', 'Every third counter in a fight Stuns the enemy it hits.', { countThree: KEEP_STUN }, { count: true }),
  kTreatBag:     KB('Treat Bag', 'Good effects on your fighters, like Haste and Regen, last 1 turn longer.', { treatBag: 1, hasteMore: 1 }),
  kFinders:      KB('Finders Keepers', 'Each perfect block pays 2 gold, up to 16 in one fight.', { finders: KEEP_GOLD }),
  kThreeBreaths: KB('Three Breaths', "When a fighter hasn't been hurt for 3 turns, their next skill costs no Focus.", { threeBreaths: KEEP_BREATHS }),
});
if (typeof BOON_COUNTERS !== 'undefined') BOON_COUNTERS.push(['countThree', 0]);
const keepM = (u, k) => (u && u.mods && u.mods[k]) || 0;

// Lit Eyes: an early block or dodge is taken back
{
  const fp0 = fightPress;
  fightPress = function (F, p) {
    const a = F.act, b = a && !a.done ? a.blows[a.bi] : null, open = b && !b.grade, n0 = F.events.length;
    const r = fp0(F, p);
    if (open && b.grade === 'miss' && b.input === 'guard' && b.d < 0 && a.actor.side === 'enemy' && (F.litN || 0) < F.mods.litEyes) {
      F.litN = (F.litN || 0) + 1;
      b.grade = null; b.pressT = null; b.d = null; b.key = null; b.ajFooled = false;
      for (let i = F.events.length - 1; i >= n0; i--) if (F.events[i].type === 'ajFooled') F.events.splice(i, 1);
      fightBoon(F, b.tgt || a.target, 'litEyes');
    }
    return r;
  };
}
// Painted Line: who is joined (the two lowest, from the first thing that happens), and a heal's third carried over
function paintPair(F) {
  if (!F.mods.paintLine) return null;
  const on = F.paintLine && F.paintLine.every(u => F.units.includes(u) && !u.down);
  if (on) return F.paintLine;
  const L = F.living('hero').slice().sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id);
  if (L.length < 2) return (F.paintLine = null);
  F.paintLine = L.slice(0, 2);
  fightEmit(F, 'paintLine', { from: F.paintLine[0], to: F.paintLine[1], set: true });
  return F.paintLine;
}
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const L = paintPair(F), was = L && L.map(u => u.hp), T = b.tgt || a.target, foe = a.actor.side === 'enemy', c0 = a.actor.countered || 0, bless0 = a.target && a.target.bless;
    const r = fr0(F, a, b);
    if (L) {
      const got = L.map((u, i) => Math.max(0, u.hp - was[i]));
      [0, 1].forEach(i => {
        const to = L[1 - i], n = Math.min(to.hpMax - to.hp, Math.round(got[i] * F.mods.paintLine));
        if (to.down || L[i].down || n < 1) return;
        to.hp += n; fightEmit(F, 'paintLine', { from: L[i], to }); fightEmit(F, 'heal', { unit: to, heal: n }); fightBoon(F, to, 'paintLine');
      });
    }
    if (foe && T && T.side === 'hero') {
      if (b.dmg > 0) { T.breathN = 0; T.breathFree = false; }          // Three Breaths: hurt, the count starts over
      if (F.mods.finders && b.key === 'act' && b.grade === 'clean' && (F.keepGold || 0) < KEEP_GOLD_MAX) { F.keepGold = Math.min(KEEP_GOLD_MAX, (F.keepGold || 0) + F.mods.finders); fightEmit(F, 'keepGold', { unit: T, n: F.mods.finders }); if (F.keepGold >= KEEP_GOLD_MAX || F.keepGold === F.mods.finders) fightBoon(F, T, 'finders'); }
      if (F.mods.countThree && (a.actor.countered || 0) > c0 && fightCount(F, null, 'countThree', F.mods.countThree) && !a.actor.down) { fightAfflict(F, a.actor, 'stun', { n: 1, by: T }); fightBoon(F, null, 'countThree'); }
    }
    // Treat Bag on a blessing (Haste has its own mod, the statuses are in fightAfflict below)
    if (!foe && b.def.bless && a.target.bless > (bless0 || 0) && keepM(a.target, 'treatBag')) a.target.bless += keepM(a.target, 'treatBag');
    return r;
  };
  const fa0 = fightAfflict;
  fightAfflict = function (F, u, id, o = {}) {
    const k = u && u.side === 'hero' && FX[id] && !FX[id].bad && FX[id].n ? keepM(u, 'treatBag') : 0;
    if (!k) return fa0(F, u, id, o);
    const S = fa0(F, u, id, Object.assign({}, o, { n: (o.n || FX[id].n) + k }));
    if (S) fightBoon(F, u, 'treatBag');
    return S;
  };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (from && from.side === 'hero' && from.static > 0 && to && to.side === 'enemy' && keepM(from, 'eelSkin')) mul *= 1 + keepM(from, 'eelSkin') * from.static;
    return fd0(from, to, d, m, mul, K);
  };
  // Tail Wind: the wait to this fighter's next turn, a little shorter
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const u = F.act.actor, r = fe0(F);
    if (u.side === 'hero' && keepM(u, 'tailWind') && u.next > F.now && !F.units.concat(F.bench || []).some(h => h.side === 'hero' && !h.down && h.static > 0)) {
      u.next = F.now + (u.next - F.now) * (1 - keepM(u, 'tailWind'));
      if (!F.windSaid) { F.windSaid = true; fightBoon(F, u, 'tailWind'); }
    } else if (u.side === 'hero') F.windSaid = false;
    return r;
  };
  // Three Breaths: the turns begun since the last hurt; at three, the next skill is free
  const fn0 = fightNextTurn;
  fightNextTurn = function (F) {
    const r = fn0(F), u = F.turn;
    if (u && u.side === 'hero' && F.phase === 'menu' && keepM(u, 'threeBreaths') && !u.breathFree) {
      u.breathN = u.breathN == null ? 0 : u.breathN + 1;
      if (u.breathN >= keepM(u, 'threeBreaths')) { u.breathFree = true; fightBoon(F, u, 'threeBreaths'); }
    }
    return r;
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const m = MOVES[moveId];
    if (actor && actor.breathFree && m && m.cost && !m.ult) { actor.breathFree = false; actor.breathN = 0; }
    return fs0(F, actor, moveId, target);
  };
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o), cost0 = F.costOf;
    F.costOf = (m, u = F.turn) => (u && u.breathFree && m && m.cost && !m.ult ? 0 : cost0(m, u));
    return F;
  };
}
// Finders Keepers: paid with the fight's gold (js/run.js asks hkPurse for what a fight itself put in their hands)
{
  const hp0 = typeof hkPurse === 'function' ? hkPurse : () => 0;
  globalThis.keepPurse = F => hp0(F) + ((F && F.keepGold) || 0);
}

// ---------------------------------------------------------------- what shows
// the painted line: a brush stroke along the floor from one to the other, laid as a fight starts, and again with a bead
// of white running down it each time a heal crosses
if (typeof FX_KINDS !== 'undefined') FX_KINDS.keepPaint = function (q, e, u, dt) {
  const n = Math.max(8, Math.round(Math.hypot(e.x1 - e.x0, e.y1 - e.y0))), head = Math.min(1, dt / 0.4), tail = Math.max(0, (dt - e.life + 0.5) / 0.5), side = e.x1 < e.x0 ? -1 : 1;
  for (let i = 0; i <= n; i++) {
    const k = i / n; if (k > head || k < tail) continue;
    const bow = Math.sin(k * Math.PI) * 5, x = Math.round(lerp(e.x0, e.x1, k)), y = Math.round(lerp(e.y0, e.y1, k) + bow), dry = hash2(i, 3, 9), w = Math.max(1, Math.round(2.6 * Math.pow(Math.sin(Math.min(1, k * 1.15 + 0.12) * Math.PI), 0.5)));
    for (let j = 0; j < w; j++) { if (k > 0.55 && dry < (k - 0.5) * 0.8 && j !== 1) continue; q.fillStyle = j === 0 ? '#f4ecdc' : j === 1 ? '#c8b8a0' : '#6a5a50'; q.fillRect(x, y + j - 1, 1, 1); }
  }
  if (!e.set) { const k = clamp((dt - 0.05) / 0.4, 0, 1); if (k > 0 && k < 1) { const x = Math.round(lerp(e.x0, e.x1, k)), y = Math.round(lerp(e.y0, e.y1, k) + Math.sin(k * Math.PI) * 5); q.fillStyle = '#ffffff'; q.fillRect(x - 1, y - 2, 3, 3); q.fillStyle = '#b8f0a8'; q.fillRect(x - 2 - side, y - 1, 1, 1); q.fillRect(x - 4 * side, y - 1, 2, 1); } }
};
if (typeof View !== 'undefined') {
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.apply(this, arguments);
    if (e.type === 'paintLine') {
      const A = this.of(e.from), B = this.of(e.to);
      const t0 = Math.max(e.t, this.F.intro ? this.F.intro.end + 0.2 : 0);
      if (A && B) Fx.kind('keepPaint', { x0: A.x, y0: e.from.y + 1, x1: B.x, y1: e.to.y + 1, set: !!e.set, floor: true, t0, life: e.set ? 1.6 : 0.95 });
    }
    if (e.type === 'keepGold') { this.num(e.unit, null, 0, '+' + e.n + ' gold', 'tick', e.t + 0.1); Sfx.play('coin', 0.04); }
    return r;
  };
}

const KEEP_ICONS = {
  // a wolf's eyes in the dark, lit
  kLitEyes: ['...............', '.oo.........oo.', '.oOo.......oOo.', '.oOOo.ooo.oOOo.', '.oOOOoOOOoOOOo.', '.oOOOOOOOOOOOo.', '.oOyOOOOOOOyOo.', '.oOfyfOOOfyfOo.', '.oOOFyOOOyFOOo.', '..oOOOOOOOOOo..', '...oOOOOOOOo...', '....oOOkOOo....', '.....oOOOo.....', '......ooo......'],
  // two dabs of white joined by one brush stroke
  kPaintedLine: ['...............', '...........bb..', '..........bcc..', '.........bcc...', '........bcc....', '..nNn..ggb.....', '.nNwNn.kk.nNn..', '.nNNNnkk.nNwNn.', '..nNNkk..nNNNn.', '...nNNNNNNNNn..', '....nnNNNNnn...', '......nnnn.....', '...............'],
  // a ribbon caught in the wind
  kTailWind: ['...............', '..iiiiiii......', '.i.......iI....', '..........iI...', '.iiiiiiiiiiI...', '...........ii..', '.rr..........i.', '.rRRrr......ii.', '..rRRRRriiiiI..', '....rrRRRr.....', '.iiiii..rRRr...', '......ii..rRr..', '.......iI..r...', '......iI.......', '...............'],
  // a strip of wet blue skin, a spark on it
  kEelSkin: ['...............', '..IIII.........', '.IiiiJII....w..', '.IiwiiiJI..ws..', '..IiiiiiJIws...', '...IIiiiiJwww..', '.....IIiiiJws..', '.......IiiwsI..', '........IwiiJI.', '.........IiiiJI', '..........IiiJI', '..........IiiJI', '.........IiiJI.', '........IIIII..', '...............'],
  // a gauntlet, three fingers up
  kCountThree: ['....w..w..w....', '...sSsSSsSSs...', '...sSsSSsSSs...', '...sSsSSsSSs...', '...dSdSSdSSd...', '...sSsSSsSSs...', '...sSSSSSSSs.s.', '...sSSSSSSSssSs', '...dSSSSSSSSSd.', '...dSSSSSSSSd..', '....dSSSSSSd...', '....gGGGGGGg...', '...gGGGGGGGGg..', '...gggggggggg..'],
  // a tied bag, a treat falling out of it
  kTreatBag: ['.....b.b.......', '....bcbcb......', '.....rrr.......', '....bcccb......', '...bcccccb.....', '..bccccccBb....', '..bcccccBBb....', '.bccccccBBBb...', '.bcccccBBBBb...', '.bcccccBBBBb...', '..bccBBBBBb.gg.', '...bbbbbbb.gyyg', '............gg.'],
  // a coin caught between two fingers
  kFinders: ['.....gggg......', '...ggyyyygg....', '..gyywwyyyGg...', '..gywyyyyyGg...', '.gyywyggyyyGg..', '.gyyyygGyyyGg..', '.gyyyygGyyyGg..', '.pgyyyggyyGgp..', '.ppgyyyyyGgppR.', '.pppggggggpppR.', '..ppp....pppR..', '..pppR..pppRR..', '...ppRRRppRR...', '....ppppRR.....'],
  // three breaths of cold air
  kThreeBreaths: ['...............', '..nnnnnnn......', '.n.......nN....', '..........nN...', '.........nN....', '...............', '..iiiiiiiiii...', '.i..........iI.', '............iI.', '...........iI..', '...............', '..nnnnnn.......', '.n......nN.....', '........nN.....', '.......nN......'],
};
if (typeof BOON_ICONS !== 'undefined') for (const id in KEEP_ICONS) { BOON_ICONS[id] = KEEP_ICONS[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
