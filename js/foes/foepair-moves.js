'use strict';
// FOES THAT FIGHT TOGETHER (plan 30, docs/plan/30-enemy-audit.md 5.3): one move for each of act 1's three common
// pairings. Data, the engine's side and the plans (where things go and when the blows land); tools/check.js loads this
// file in Node. How they look is js/foes/foepair-fx.js.
//
//   Tickbird        Tusker + Duskwing. The Duskwing flies over and lands on the Tusker's back. The Tusker paws, sets
//                   and charges with it riding; at the last stride the bird springs off its back, climbs, and drops
//                   on them talons first. 2 hits, two bodies a beat apart: the tusks, then the talons from above.
//   Bank Shot       Sackhead + Millstone Man (the Mill). The Miller turns his stone to the Sackhead, hunkers down and
//                   knocks on it twice (ready). The Sackhead bowls his wheel at the stone; it caroms off with a clack
//                   and rolls across the floor into whoever stands at the back. 1 hit: the clack is the cue.
//   Wedge and Wheel Quarry Ox + Sackhead (the Quarry). The Ox drives his maul into the floor and the floor splits in
//                   a line to one of them; the Sackhead bowls his wheel into the crack, which steers it to them; the Ox
//                   leans on his pole like a wedge and a slab of floor heaves up under them, a ramp; the wheel runs up
//                   it into them. 2 hits: the slab, then the wheel.
//
// The rules (plan 30): the move belongs to the pair. It is the first one's turn, and the second one's next turn is
// spent too (engine.js fightEndAction, a.partner). It only plays when both stand and both can act (not asleep, stunned,
// frozen, confused, broken). Once a fight for each pair; never in a run's first fight; otherwise a chance (FP_CHANCE)
// on each of the leader's turns.
// The Quarry Ox (his routine, js/foes/quarryox2-moves.js): Wedge and Wheel takes the place of his turn without moving
// him on in his routine; his next turn is the move he would have made.
// The move's partner: m.pair = { foe: true, who } (engine.js asks pairmoves.js's pairPartner, which finds only the
// party: the partner is set here, around fightStart). Its poses are a.pairK, made for this act (view.js poseOf), and where it goes is
// js/foes/foepair-fx.js's (View.posHook).

const FP_CHANCE = 0.4;          // the chance on each of the leader's turns once it can
const FP_BUSY = ['sleep', 'stun', 'frozen', 'confused'];

Object.assign(MOVES, {
  // ---- Tickbird. The bird lands at 1.05; the Tusker sets at 2.18 and rams at 2.75; the bird leaves its back at
  // 2.51 (FP_TB.spring before the ram), tops out over them and drops onto them at 3.25.
  fpTickbird: {
    name: 'Tickbird', who: 'tusker', reach: 54, delay: 1.2, banner: true, pair: { foe: true, who: 'duskwing', keys: [] }, fp: 'tb',
    lead: [[0.3, 'fpTkLook', 0.3], [0.72, 'fpTkLook2', 0.3], [1.05, 'fpTkTake', 0.1, 'out'], [1.32, 'fpTkSnort', 0.24], [1.5, 'paw', 0.12], [1.66, 'pawDown', 0.1],
      [1.84, 'paw', 0.12], [1.98, 'pawDown', 0.1], [2.18, 'set', 0.2]],
    blows: [
      { at: 2.75, input: 'guard', wt: 11, str: 1.05, wind: -0.62, sfx: 'tSquealC', body: true, fpTusk: true,
        keys: [[-0.41, 'spring', 0.14], [-0.03, 'charge1', 0.38, 'in'], [0, 'ram', 0.03, 'lin'], [0.16, 'ramF', 0.16, 'out']] },
      { at: 3.25, input: 'guard', wt: 9, str: 0.95, wind: -0.44, sfx: 'dDive', body: true, partner: true, fpTalon: true,
        keys: [[-0.14, 'skid', 0.18], [0, 'fpTkWatch', 0.12]] },
    ],
    tail: [[0.45, 'turn', 0.22, 'in'], [0.72, 'trotHome', 0.27, 'lin'], [0.9, 'home', 0.16, 'out']], end: 0.92,
  },
  // ---- Bank Shot. From where he stands: the wheel leaves his hands at 1.62; the clack and the landing come from the
  // plan (fpBankPlan): the wheel's path is laid down once, and the blow lands when the wheel gets to them.
  fpBankShot: {
    name: 'Bank Shot', who: 'sackhead', ranged: true, aimBack: true, delay: 1.2, banner: true, pair: { foe: true, who: 'miller', keys: [] }, fp: 'bs',
    lead: [[0.3, 'fpBsTurn', 0.3], [0.74, 'fpBsUnhook', 0.26], [1.14, 'fpBsCrouch', 0.3, 'out'], [1.5, 'fpBsBowl', 0.12, 'in'], [1.62, 'fpBsGo', 0.04], [1.92, 'fpBsFollow', 0.26, 'out']],
    blows: [
      { at: 2.95, input: 'guard', wt: 10, str: 1.0, wind: -0.8, sfx: 'sqStone', body: true, fpWheel: true,
        keys: [[-0.62, 'fpBsSpin', 0.3], [0, 'fpBsCheer', 0.12, 'out']] },
    ],
    tail: [[0.46, 'fpBsReach', 0.3], [0.85, 'fpBsCatch', 0.12, 'in'], [1.1, 'rHook', 0.25, 'out'], [1.6, 'idle', 0.4]], end: 1.62,
    fpPlan: (F, a) => fpBankPlan(F, a),
  },
  // ---- Wedge and Wheel. From where he stands: the maul hits the floor at 1.45 (FP_WW.slam); the crack, the slab and
  // the wheel come from the plan (fpWedgePlan).
  fpWedge: {
    name: 'Wedge and Wheel', who: 'quarryox', ranged: true, delay: 1.3, banner: true, pair: { foe: true, who: 'sackhead', keys: [] }, fp: 'ww',
    lead: [[0.34, 'spSet', 0.3], [0.64, 'spCrouch', 0.28], [0.95, 'spLift', 0.31, 'out'], [1.16, 'spSway', 0.21], [1.32, 'spCoil', 0.16], [1.45, 'fpQxDrive', 0.13, 'in'], [1.56, 'spSlamB', 0.11, 'out'], [1.71, 'fpQxDriveF', 0.15], [1.9, 'fpQxLean', 0.19]],
    blows: [
      { at: 2.4, input: 'guard', wt: 9, str: 0.8, wind: -0.6, sfx: 'qxHeave', body: true, fpSlab: true,
        keys: [[-0.28, 'fpQxPry0', 0.2, 'out'], [0, 'fpQxPry', 0.1, 'in'], [0.25, 'fpQxPryF', 0.25, 'out']] },
      { at: 2.84, input: 'guard', wt: 9, str: 0.85, wind: -0.5, sfx: 'sqStone', body: true, partner: true, fpWheel: true,
        keys: [[-0.1, 'fpQxHold', 0.12], [0, 'fpQxHoldF', 0.1]] },
    ],
    tail: [[0.45, 'spPull', 0.3], [0.95, 'spShoulder', 0.4, 'out'], [1.7, 'idle', 0.5, 'out']], end: 1.9,
    fpPlan: (F, a) => fpWedgePlan(F, a),
  },
});
const FP_IDS = ['fpTickbird', 'fpBankShot', 'fpWedge'];
for (const id of FP_IDS) MOVES[id].id = id;

// ---------------------------------------------------------------- the plans (unit places, fight seconds)
const FP_TB = { land: 1.05, spring: 0.24, top: 0.06, rake: 24 };          // the bird: on its back at land; off it spring s before the ram; topped out top s after
const FP_BS = { go: 1.62, rel: 14, v1: 190, clack: 29, v2: 330, hit: 16, back: 0.85 };
const FP_WW = { slam: 1.45, maul: 46, vc: 420, slab: 0.25, rel: 18, v1: 200, v2: 300, ramp: 24, hop: 0.09, back: 0.9 };
const fpDist = (p, q) => Math.hypot(q.x - p.x, q.y - p.y);
// Bank Shot: the wheel from his hands to the stone (side: +1 the Miller stands further from the party, so the Sackhead
// turns round to bowl back at him), the clack, then across to them. a.fp keeps it for the view.
function fpBankPlan(F, a) {
  const s = a.actor, m = a.partner, tg = a.target, t0 = a.t0;
  const side = m.x >= s.x ? 1 : -1;
  const R0 = { x: s.x + side * FP_BS.rel, y: s.y }, C = { x: m.x - side * FP_BS.clack, y: m.y + 2 }, E = { x: tg.x + (C.x >= tg.x ? 1 : -1) * FP_BS.hit, y: tg.y + 1 };
  const Tr = t0 + FP_BS.go, Tc = Tr + Math.max(0.2, fpDist(R0, C) / FP_BS.v1), L = Tc + Math.max(0.6, fpDist(C, E) / FP_BS.v2);
  a.fp = { kind: 'bs', side, R0, C, E, Tr, Tc, L, Q: { x: s.x - 34, y: s.y } };
  a.blows[0].L = L;
}
// Wedge and Wheel: the crack from the maul to them, the wheel into the crack and along it, the slab, the hop
function fpWedgePlan(F, a) {
  const o = a.actor, s = a.partner, tg = a.target, t0 = a.t0;
  const dir = tg.x < o.x ? -1 : 1, S = { x: o.x + dir * FP_WW.maul, y: o.y }, Z = { x: tg.x - dir * 10, y: tg.y };
  const Ts = t0 + FP_WW.slam, crack = fpDist(S, Z) / FP_WW.vc, L1 = Ts + crack + FP_WW.slab;
  // where the wheel meets the crack: the nearest point on it to just in front of the Sackhead, not too near either end
  const P = { x: s.x + dir * 34, y: s.y }, dx = Z.x - S.x, dy = Z.y - S.y, k = clamp(((P.x - S.x) * dx + (P.y - S.y) * dy) / (dx * dx + dy * dy), 0.12, 0.62);
  const K = { x: S.x + dx * k, y: S.y + dy * k }, R0 = { x: s.x + dir * FP_WW.rel, y: s.y }, E = { x: tg.x - dir * FP_WW.ramp, y: tg.y + 1 }, H = { x: tg.x - dir * 12, y: tg.y + 1 };
  const t1 = Math.max(0.12, fpDist(R0, K) / FP_WW.v1), t2 = fpDist(K, E) / FP_WW.v2;
  // he bowls as the crack goes by him; never before the crack has reached where the wheel meets it, and the wheel lands
  // at least a beat after the slab
  let Tr = Ts + 0.2;
  Tr = Math.max(Tr, Ts + crack * k - t1 + 0.05);
  Tr = Math.max(Tr, L1 + 0.34 - t1 - t2 - FP_WW.hop);
  const Tk = Tr + t1, Te = Tk + t2, L2 = Te + FP_WW.hop;
  a.fp = { kind: 'ww', dir, S, Z, K, R0, E, H, Ts, crack, Tr, Tk, Te, L1, L2, Q: { x: s.x - 34, y: s.y } };
  a.blows[0].L = L1; if (a.blows[1]) a.blows[1].L = L2;
}

// ---------------------------------------------------------------- who, and whether they can
const fpAble = u => !!u && !u.down && !u.off && !u.passive && !u.broken && !u.skip && !FP_BUSY.some(id => fxHas(u, id));
function fpPartner(F, u, m) {
  if (!m || !m.pair || !m.pair.foe) return null;
  const L = F.units.filter(q => q.side === u.side && q !== u && q.kind === m.pair.who && fpAble(q));
  return L.length ? L.reduce((b, q) => (Math.abs(q.x - u.x) + Math.abs(q.y - u.y) < Math.abs(b.x - u.x) + Math.abs(b.y - u.y) ? q : b)) : null;
}
// (a run's first fight: no pair moves yet, as with the Tusker's Rampage)
const fpRunOk = F => !!F.noRunCheck || !(typeof Run !== 'undefined' && Run.s && (Run.s.fights || 0) < 1);
// The leader's pick, before its own: a pair move it can do now, by chance (a test fight's forced one first)
function fpPick(F, u) {
  if (F.script && !F.fpForce) return null;
  for (const id of FP_IDS) {
    const M = MOVES[id];
    if (M.who !== u.kind || (F.pairUsed && F.pairUsed[id]) || !fpAble(u) || !fpPartner(F, u, M)) continue;
    if (F.fpForce === id) return id;
    if (!fpRunOk(F)) continue;
    const r = makeRng((Math.imul(F.seed || 1, 2654435761) ^ Math.imul((F.n || 0) + 31 + u.id * 7, 40503)) >>> 0)();
    if (r < FP_CHANCE) return id;
  }
  return null;
}
// The hooks go on once every file has loaded (tools/check.js loads the foe files in name order, and the leaders' kits,
// the Ox's routine and learnPick come after this one): on the first fight made.
function fpInstall() {
  if (fpInstall.done) return;
  fpInstall.done = true;
  for (const kind of new Set(FP_IDS.map(id => MOVES[id].who))) {
    const K = KITS[kind]; if (!K || !K.ai || K.ai.fp) continue;
    const ai0 = K.ai, ai = function (F, u) { return fpPick(F, u) || ai0.call(this, F, u); };          // (the Ox's routine is not asked, so it keeps its place)
    ai.fp = true; K.ai = ai;
  }
  // a monster that has learned moves keeps the pair move it picked
  if (typeof learnPick === 'function' && !learnPick.fp) { const lp0 = learnPick; learnPick = function (F, u, id) { return MOVES[id] && MOVES[id].fp ? id : lp0(F, u, id); }; learnPick.fp = true; }
}
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    fpInstall();
    const F = mf0(def, o);
    // a test fight: the pair move first (the leader acts first, and the run's first-fight rule is off)
    if (def.fpForce) {
      F.fpForce = def.fpForce; F.noRunCheck = true;
      const L = F.units.find(q => q.kind === MOVES[def.fpForce].who);
      if (L) L.next = Math.min(...F.units.map(q => q.next)) - 0.01;
    }
    return F;
  };
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const M = MOVES[moveId];
    if (!M || !M.fp) return fs0(F, actor, moveId, target);
    // a foe's pair move: its partner (engine.js asks pairmoves.js, which finds only the party's), set on the act after
    F.fpNext = fpPartner(F, actor, M);
    const r = fs0(F, actor, moveId, target), a = F.act;
    if (a && a.move === M && a.actor === actor) {
      a.partner = F.fpNext;
      // the path laid down once, the blows timed from it, and their windows opened as fightStart opens them (not
      // m.plan: a planned move's next blow turns to someone else when its target falls; this one ends there)
      if (M.fpPlan && a.partner) {
        M.fpPlan(F, a);
        a.blows.forEach((b, i) => { b.open = b.input === 'hold' ? b.open : Math.max(b.L - Math.max(OPEN_MIN, F.win.good + 0.08), i ? a.blows[i - 1].L + 0.02 : a.t0); });
      }
      if (F.fpForce === moveId) F.fpForce = null;
      fightEmit(F, 'fpPair', { act: a });
    }
    F.fpNext = null;
    return r;
  };
}

// ---------------------------------------------------------------- test fights: the act's party, the pair, the move first
// (tools/film.html: &fight=fpTickbird&wait=all; each fight's leader opens with the pair move)
{
  const party = [{ kind: 'hero', x: 232, y: FIGHT_Y }, { kind: 'mage', x: 186, y: FIGHT_Y - 30 }];
  const foes = kinds => (typeof placeEnemies === 'function' ? placeEnemies(kinds) : kinds.map((k, i) => ({ kind: k, x: [440, 522][i], y: FIGHT_Y + [14, -14][i] + (k === 'duskwing' ? -6 : 0) })));
  FIGHTS.fpTickbird = { name: 'Tickbird', heroes: party, enemies: foes(['tusker', 'duskwing']), fpForce: 'fpTickbird' };
  FIGHTS.fpBankShot = { name: 'Bank Shot', heroes: party, enemies: foes(['sackhead', 'miller']), fpForce: 'fpBankShot' };
  FIGHTS.fpWedge = { name: 'Wedge and Wheel', heroes: party, enemies: foes(['sackhead', 'quarryox']), fpForce: 'fpWedge' };
  // the other way round: the Miller in front, the Sackhead behind him (the bank comes off his back the other way)
  FIGHTS.fpBankShot2 = { name: 'Bank Shot', heroes: party, enemies: [{ kind: 'miller', x: 440, y: FIGHT_Y + 14 }, { kind: 'sackhead', x: 522, y: FIGHT_Y - 14 }], fpForce: 'fpBankShot' };
  // the hero alone
  FIGHTS.fpTickbird1 = Object.assign({}, FIGHTS.fpTickbird, { heroes: [party[0]] });
}
