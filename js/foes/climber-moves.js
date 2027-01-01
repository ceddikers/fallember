'use strict';
// THE CLIMBER (docs/plan/72-the-far-secret-bosses.md, section 2): somebody else who has been doing this the whole time, by your rules.
// The body and the pack: climber.js. The ember, the moves' effects, the panel, the sounds: climber-fx.js. Everything of theirs starts with cl.
//
// THE RULE. They play like the party does, and it's all on their panel:
//   Focus (u.clF), CL_FMAX at most. Every hit that isn't blocked CLEAN or dodged gives them 1, and so does Walk-In. Their moves cost what clCost says.
//   Two blocks (u.clB) each time their turn comes: an attack goes into the pack for half. One with every press CLEAN goes round it, and costs no block.
//   The ground is soft (u.clS, h.clS, 0 to 3 steps), for both sides:
//     them   a step each time they come down with the pack on, and for a heavy CLEAN hit. At 3 they're stuck: no blocks, and their next turn is lost.
//     you    a step for a heavy hit that isn't blocked CLEAN. Each makes your next turn come later. Running at them pulls you out.
//   They go for whoever is in deepest.
//
//   clWalk     Walk-In         0  up to them with a hand out. A low cut, and the pack swings them round into a high one (and sometimes another)
//   clStrap    Strap           2  the pack by one strap, round over their head, and down
//   clBack     Shoulder Check  1  a run, a turn at the last moment, pack first
//   clLeap     Leapfrog        2  the pack straight up; a hand on one head, a kick, the pack caught in the air and brought down
//   clCarry    Carry Me        3  they fall over backwards, the ember catches them, lifts them and drops them on you boots first. Three times
//   clTea      Tea Break       0  sits on the pack with a flask: 3 Focus, and takes half as much again until their next turn
// Their items, the cards you pick for them, and everything after the pack comes off: climber2-moves.js.

const CL_FMAX = 8, CL_START = 2, CL_BLOCKS = 2, CL_BLOCK_K = 0.5, CL_DEEP = 3, CL_TEA = 1.5, CL_TEAF = 3, CL_HEAVY = 9, CL_SLOW = 0.12, CL_SHOVE = 0.35;
const clIs = u => !!u && u.kind === 'climber', clOf = F => (F && F.units.find(u => clIs(u) && !u.down)) || null;
const clCostOf = id => (MOVES[id] && MOVES[id].clCost) || 0;
const clUp = u => u.clB > 0 && !u.clOff && !u.clArm && !u.clStuck && !u.clTea && !u.broken && !u.down;          // (can they still get the pack round in time)

function clFocus(F, u, d) { const was = u.clF; u.clF = clamp(was + d, 0, CL_FMAX); if (u.clF !== was) fightEmit(F, 'clFocus', { unit: u, d: u.clF - was, n: u.clF }); return u.clF - was; }
const clHas = (u, id) => !!u && !!u.clC && u.clC.includes(id) && !(u.clLost || []).includes(id);          // (a card of theirs, still hanging on the pack)
const clBlocksOf = u => (u.clOff ? 0 : clHas(u, 'thickSocks') ? 3 : CL_BLOCKS);
function clSink(F, u, why) {
  if (u.down || u.broken || u.clStuck || u.clOff) return; u.clS = Math.min(CL_DEEP, (u.clS || 0) + 1); fightEmit(F, 'clSunk', { unit: u, n: u.clS, why });
  if (u.clS >= CL_DEEP) { u.clStuck = true; u.clB = 0; if (!u.skip) u.skip = 1; fightEmit(F, 'clStuck', { unit: u }); }
}
function clSinkHero(F, h) { if (h.down) return; h.clS = Math.min(CL_DEEP, (h.clS || 0) + 1); fightPush(F, h, CL_SLOW * h.clS); fightEmit(F, 'clSunk', { unit: h, n: h.clS, why: 'hit' }); }

// ---------------------------------------------------------------- when each of them lands: three rhythms a move, never the same one twice running
const CL_BT = {
  clWalk: [[1.3, 1.85], [1.3, 2.45], [1.3, 1.85, 2.6]], clStrap: [{ T: 2.0, n: 1 }, { T: 2.62, n: 2 }, { T: 2.4, n: 1, slip: 1.5 }],
  clBack: [{ T: 1.35 }, { T: 1.85, trip: 0.72 }, { T: 0.95, quick: true }],
  clLeap: [[1.3, 1.85, 2.65], [1.3, 2.15, 2.65], [1.3, 1.85, 3.1]], clCarry: [[1.7, 2.5, 3.3], [1.7, 2.8, 3.42], [1.7, 2.32, 3.4]],
};
const clHit = (F, a, T, def, tgt) => jgBlow(Object.assign({ at: 0, input: 'guard', keys: [] }, def), a.t0 + T, tgt);
const clOnly = a => a.want && !a.want.down ? a.want : a.target;

const CL_WK = { stop: 0.76, dash: 0.13, off: 0.1 };          // (three bounds and they've stopped, out of reach; a lunge takes this long; the pack pulls them round this long after a hit)
function clWalkPlan(F, a) {
  const g = clOnly(a), B = jgBeat(F, a, CL_BT.clWalk), D = [{ cl: 'low', wt: 4, str: 0.5 }, { cl: 'high', wt: 5, str: 0.6 }, { cl: 'round', wt: 6, str: 0.7 }], N = [null], K = [[0.1, 'wkA', 0.1], [0.36, 'wkB', 0.16], [0.6, 'wkA', 0.16], [CL_WK.stop, 'wkA', 0], [CL_WK.stop + 0.2, 'cLoA', 0.2, 'out'], [B[0] - 0.11, 'cLoA', 0], [B[0], 'cLo', 0.09, 'in'], [B[0] + 0.1, 'cLo2', 0.1]];
  for (let i = 1; i < B.length; i++) {          // (round once with the pack. A long wait: they skid out of it, low, with the pick held right back. The third: round in the air)
    const T = B[i], P = B[i - 1], air = i > 1, dig = !air && T - P > 0.7, a0 = P + CL_WK.off, a1 = dig ? P + 0.5 : T - CL_WK.dash - 0.01; N.push({ a0, a1, air, dig });
    K.push([a0 + 0.08, 'spB', 0.12], [a1 - 0.07, 'spB', 0], [a1, dig ? 'dig' : 'cHiA', 0.07]); if (dig) K.push([T - 0.11, 'dig', 0]);
    K.push([T, air ? 'cMid' : 'cHi', 0.09, 'in'], [T + 0.1, air ? 'cMid2' : 'cHi2', 0.1]);
  }
  a.clW = { B, g, N }; jgLead(a, K); jgSet(F, a, B.map((T, i) => clHit(F, a, T, D[i], g)));
}
const CL_ST = { stop: 0.78, off: 1.02, slam: 0.5, on: 0.6 };          // (stopped in front of them; the pack is off; from the top to the ground)
function clStrapPlan(F, a) {
  const g = clOnly(a), B = jgBeat(F, a, CL_BT.clStrap), T = B.T, up = T - CL_ST.slam;
  a.clT = Object.assign({ g, up }, B);
  jgLead(a, [[0.18, 'rnA', 0.16], [CL_ST.stop - 0.06, 'rnA', 0], [CL_ST.stop + 0.06, 'stA', 0.12], [CL_ST.off, 'stB', 0.18], [CL_ST.off + 0.2, 'stC', 0.18], [up - 0.04, 'stC', 0], [up + 0.12, 'stUp', 0.14, 'out'], [T - 0.14, 'stUp', 0], [T, 'stDn', 0.12, 'in'], [T + 0.16, 'stLd', 0.14]]);
  const L = [clHit(F, a, T, { cl: 'strap', wt: 12, str: 1.55, big: true, sink: true, lands: true }, g)], o = clHas(a.actor, 'longStraps') && F.living('hero').filter(h => h !== g).sort((p, q) => Math.hypot(p.x - g.x, p.y - g.y) - Math.hypot(q.x - g.x, q.y - g.y))[0];
  if (o) { a.move.spread = 'row'; a.clT.g2 = o; a.clT.T2 = T + CL_ST.on; a.move.lead.push([T + 0.3, 'stTg', 0.12], [T + CL_ST.on - 0.1, 'stTg', 0], [T + CL_ST.on, 'stDn', 0.1, 'in'], [T + CL_ST.on + 0.14, 'stLd', 0.12]); L.push(clHit(F, a, T + CL_ST.on, { cl: 'strap', wt: 8, str: 0.8, big: true, sink: true, lands: true }, o)); }          // (Long Straps: it bounces, and they go with it)
  jgSet(F, a, L);
}
function clBackPlan(F, a) {
  const g = clOnly(a), B = jgBeat(F, a, CL_BT.clBack), T = B.T; a.clK = Object.assign({ g }, B);
  const K = B.quick ? [[0.3, 'shQ', 0.26], [0.5, 'shQ', 0]] : [[0.24, 'rnA', 0.18]]; if (B.trip) K.push([B.trip, 'rnA', 0], [B.trip + 0.1, 'trip', 0.1], [B.trip + 0.32, 'trip2', 0.2], [B.trip + 0.5, 'rnA', 0.16]);
  K.push([T - 0.22, B.quick ? 'shQ' : 'rnA', 0], [T - 0.12, 'shT', 0.09], [T, 'shH', 0.11, 'in'], [T + 0.12, 'shH', 0]);
  jgLead(a, K); jgSet(F, a, [clHit(F, a, T, { cl: 'back', wt: 8, str: 1, shove: true }, g)]);
}
const CL_LP = { toss: 0.42, run: 0.5, leap: 0.96, grab: 0.52 };          // (the pack leaves; they run; they jump; how long before the last hit they have hold of it again)
function clLeapPlan(F, a) {
  const B = jgBeat(F, a, CL_BT.clLeap), W = jgWho(F, a, 3), [T0, T1, T2] = B, G = Math.min(T2 - CL_LP.grab, T1 + 0.36); a.clL = { B, W, grab: G };
  jgLead(a, [[0.26, 'tsA', 0.24], [CL_LP.toss, 'tsB', 0.1, 'in'], [CL_LP.run + 0.1, 'rnF', 0.12], [CL_LP.leap - 0.05, 'rnF', 0], [CL_LP.leap + 0.1, 'vtA', 0.12], [T0, 'vtB', 0.14, 'in'], [T0 + 0.16, 'vtC', 0.14], [T1 - 0.18, 'kkA', 0.16], [T1, 'kkB', 0.12, 'in'], [T1 + 0.14, 'kkC', 0.14], [G, 'gbA', 0.16], [T2 - 0.24, 'gbB', 0.14], [T2 - 0.02, 'gbC', 0.16, 'in'], [T2 + 0.14, 'gbC', 0]]);
  jgSet(F, a, [clHit(F, a, T0, { cl: 'hand', wt: 4, str: 0.45 }, W[0]), clHit(F, a, T1, { cl: 'kick', wt: 6, str: 0.65 }, W[1]), clHit(F, a, T2, { cl: 'pack', wt: 11, str: 1.3, big: true, sink: true, lands: true }, W[2])]);
}
const CL_CM = { fall: 0.12, lift: 0.52, let: 0.36, gap: 0.1 };          // (over backwards; up they go; the ember lets go this long before a hit, and they hang there for gap of it)
function clCarryPlan(F, a) {
  let B = jgBeat(F, a, CL_BT.clCarry); if (clHas(a.actor, 'extraBounce')) B = B.concat(B[2] + (B[2] - B[1] > 0.7 ? 0.6 : 0.95)); const n = B.length, W = jgWho(F, a, n), K = [[0.12, 'cmA', 0.12], [0.42, 'cmB', 0.3, 'in'], [0.56, 'cmC', 0.12], [B[0] - CL_CM.let, 'cmC', 0]]; a.clC = { B, W };
  B.forEach((T, i) => { K.push([T - CL_CM.let + 0.1, 'cmD', 0.1], [T - 0.04, 'cmE', 0.14], [T, 'cmF', 0.04, 'in'], [T + 0.09, 'cmF', 0]); if (i < n - 1) K.push([T + 0.26, 'cmC', 0.16], [Math.max(T + 0.27, B[i + 1] - CL_CM.let), 'cmC', 0]); });
  jgLead(a, K); jgSet(F, a, B.map((T, i) => clHit(F, a, T, { cl: 'boots', wt: 7, mag: 0.8, str: 0, lands: i === n - 1, boot: i }, W[i])));
}
const clPlain = (x = {}) => [Object.assign({ at: 1.5, input: 'guard', wt: 5, str: 0.6, cl: 'low', keys: [] }, x)];
// (home again with the pack on. at: when they turn to go; they are back at at + dur)
const CL_GO = { clWalk: { at: 0.34, dur: 0.72 }, clStrap: { at: 1.0, dur: 0.86 }, clBack: { at: 1.06, dur: 0.76 }, clLeap: { at: 0.86, dur: 0.86 }, clCarry: { at: 0.62, dur: 0.8 } };
const clHomeKeys = id => { const G = CL_GO[id], e = G.at + G.dur; return [[G.at + 0.14, 'rnH', 0.14], [e - 0.08, 'rnH', 0], [e + 0.08, 'trn', 0.12], [e + 0.34, 'idle', 0.24]]; }, clEnd = id => CL_GO[id].at + CL_GO[id].dur + 0.4;

Object.assign(MOVES, {
  clWalk: { name: 'Walk-In', who: 'climber', ranged: true, delay: 0.95, prep: clWalkPlan, lead: [], blows: clPlain(), tail: [[0.2, 'cHi2', 0], ...clHomeKeys('clWalk')], end: clEnd('clWalk') },
  clStrap: { name: 'Strap', who: 'climber', clCost: 2, ranged: true, delay: 1.1, prep: clStrapPlan, lead: [], blows: clPlain({ cl: 'strap', wt: 12, str: 1.55, big: true }), tail: [[0.44, 'stTg', 0.2], [0.62, 'stTg', 0], [0.78, 'stOn', 0.14, 'out'], [0.96, 'stBk', 0.14], ...clHomeKeys('clStrap')], end: clEnd('clStrap') },
  clBack: { name: 'Shoulder Check', who: 'climber', clCost: 1, ranged: true, delay: 1, prep: clBackPlan, lead: [], blows: clPlain({ cl: 'back', wt: 8, str: 1 }), tail: [[0.34, 'shSt', 0.2, 'in'], [0.66, 'shSt', 0], [0.84, 'shUp', 0.16], [1.04, 'shUp', 0], ...clHomeKeys('clBack')], end: clEnd('clBack') },
  clLeap: { name: 'Leapfrog', who: 'climber', clCost: 2, ranged: true, spread: 'row', delay: 1.15, prep: clLeapPlan, lead: [], blows: clPlain({ cl: 'pack', wt: 11, str: 1.3 }), tail: [[0.3, 'lpOf', 0.16], [0.5, 'lpLd', 0.16, 'in'], [0.66, 'stTg', 0.14], [0.8, 'stBk', 0.12], ...clHomeKeys('clLeap')], end: clEnd('clLeap') },
  clCarry: { name: 'Carry Me', who: 'climber', clCost: 3, ranged: true, spread: 'row', delay: 1.2, prep: clCarryPlan, lead: [], blows: clPlain({ cl: 'boots', wt: 7, mag: 0.8, str: 0 }), tail: [[0.14, 'cmF', 0], [0.4, 'cmL', 0.18, 'in'], [0.56, 'cmL', 0], ...clHomeKeys('clCarry')], end: clEnd('clCarry') },
  clTea: { name: 'Tea Break', who: 'climber', hint: 'They sit down for a drink, get 3 Focus and take 50% more damage', ranged: true, bare: true, blows: [], delay: 0.9, lead: [[0.3, 'teA', 0.26], [0.52, 'teB', 0.16, 'in'], [0.74, 'sit', 0.2], [1.0, 'pour', 0.24], [1.55, 'pour', 0], [1.8, 'sip', 0.24], [2.3, 'sip', 0], [2.55, 'sit', 0.24]], tail: [], end: 2.6 },
});

// ---------------------------------------------------------------- their mind: they spend like a careful player
const clDeepest = F => { const L = F.living('hero').filter(h => (h.clS || 0) > 0); return L.length ? L.reduce((a, b) => ((b.clS || 0) > (a.clS || 0) ? b : a)) : null; };
function clAi(F, u) {
  if (u.clOff) return clAi2(F, u);
  const m = u.mem, n = u.clF, H = F.living('hero'), out = id => { m.prev = m.last; m.last = id; m.n = (m.n || 0) + 1; (m.seen = m.seen || {})[id] = true; return id; };
  if (u.clArm) return out(CL_ITEM[u.clArm]); if (F.clTry) return out(F.clTry); if (!m.n) return out('clWalk');
  const near = H.some(h => (h.od || 0) >= 0.7 * (typeof OD_MAX === 'number' ? OD_MAX : 100));          // (somebody's ultimate is close: they want to see it, so they sit down)
  const W = n >= 5 ? { clCarry: 3, clStrap: 2.4, clLeap: 1.4 } : n >= 3 ? { clCarry: 1.6, clLeap: 2, clStrap: 1.6, clBack: 1, clWalk: 0.6 } : n >= 2 ? { clLeap: 1.8, clStrap: 1.4, clBack: 1.4, clWalk: 1.6 } : n >= 1 ? { clBack: 1.8, clWalk: 2.2, clTea: m.last === 'clTea' ? 0 : 0.6 } : { clWalk: 1.7, clTea: near ? 3 : 1.3 };
  const dig = m.n > 3 && m.last !== 'clTea' ? clBagWant(F, u) : ''; if (dig) W.clDig = 1.1;
  const L = Object.entries(W).map(([id, w]) => [id, clCostOf(id) > n ? 0 : w * (id === m.last ? 0.12 : id === m.prev ? 0.6 : 1) * (m.seen && m.seen[id] ? 1 : 2)]);
  let r = F.rng() * L.reduce((s, q) => s + q[1], 0); for (const [id, w] of L) { r -= w; if (r < 0) return out(id); } return out('clWalk');
}
KITS.climber = { pickY: 34, topBar: true, name: 'The Climber', art: 'climber', bossy: true, hp: 52000, stats: { str: 172, mag: 172, def: 26, res: 26, spd: 41, eva: 3 }, stagger: 130, weak: [], resist: [], immune: ['sleep', 'frozen', 'confused', 'doom'],
  moves: ['clWalk', 'clStrap', 'clBack', 'clLeap', 'clCarry', 'clTea'], ai: clAi,
  onLand(F, a, b, r) {
    const u = a.actor, t = a.target, clean = r.g === 'clean' && b.key === 'act', dodged = b.key === 'dodge' && r.inTime, hit = !r.inTime && !b.sidestep; if (clean || dodged) a.clSafe = (a.clSafe || 0) + 1;
    if (!clean && !dodged && !b.sidestep) clFocus(F, u, 1);
    if (b.def.shove && hit && !t.down) { const q = fightPush(F, t, CL_SHOVE); fightEmit(F, 'clShoved', { unit: t, n: q.n }); }
    if (b.def.sink && !clean && !dodged && !b.sidestep) clSinkHero(F, t);
    if (b.def.lands) a.clLands = true;
  } };
KITS.clpack = { name: 'The Pack', art: 'clpack', thing: true, pickY: 30, hp: 3000, stats: { str: 0, mag: 0, def: 20, res: 20, spd: 10, eva: 0 }, stagger: 0, passive: true, weak: [], resist: [], barCol: '#d8a468', immune: ['sleep', 'frozen', 'confused', 'doom', 'stun', 'poison', 'burn', 'bleed', 'slow', 'weak', 'blind', 'silence', 'vuln', 'chill', 'paralyze'], moves: [], ai: () => null };          // (hidden until it comes off them: climber2-moves.js)
FIGHTS.climber = { name: 'The Climber', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'climber', x: 462, y: FIGHT_Y }, { kind: 'clpack', x: 462, y: FIGHT_Y }] };
if (typeof withParty === 'function') FIGHTS.climberAct = withParty(FIGHTS.climber, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
for (const id of ['clWalk', 'clStrap', 'clBack', 'clLeap', 'clCarry', 'clTea']) FIGHTS['climber' + id.slice(2)] = Object.assign({}, FIGHTS.climber, { clTry: id, clF: 6 });          // (test fights: one move only)
FIGHTS.climberSunk = Object.assign({}, FIGHTS.climber, { clS0: 2, clB0: 0 });          // (and one more good hit puts them in up to the knees)

// ---------------------------------------------------------------- the rule, round the engine
{
  const mf0 = makeFight;
  makeFight = function (def, o) { const F = mf0(def, o), u = F.units.find(clIs); if (!u) return F; F.clOn = true; F.clTry = def.clTry || ''; u.clF = def.clF == null ? CL_START : def.clF; u.clB = def.clB0 == null ? CL_BLOCKS : def.clB0; u.clS = def.clS0 || 0; u.clHome = F; return F; };
  // an attack of the party's going into the pack: half, unless every press so far was CLEAN
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (!clIs(to) || !to.clHome) return fd0(from, to, d, m, mul, K); let k = mul == null ? 1 : mul; const F = to.clHome, a = F.act;
    if (to.clTea) k *= CL_TEA;
    if (a && a.actor === from && from.side === 'hero' && m === a.move && (a.clPack || clUp(to))) { if (!a.clPack && fightPresses(a).some(q => q.grade && q.grade !== 'clean')) a.clPack = true; if (a.clPack) k *= CL_BLOCK_K; }
    return fd0(from, to, d, m, k === 1 && mul == null ? mul : k, K);
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, id, target) {
    if (F.clOn && clIs(actor) && !MOVES[id].clFree) {
      actor.clB = clBlocksOf(actor); if (actor.clTea) { actor.clTea = false; fightEmit(F, 'clStand', { unit: actor }); }
      const c = clCostOf(id); if (c) clFocus(F, actor, -c); const D = clDeepest(F); if (D && !actor.clOff && target && target.side === 'hero' && !target.clS && F.aimRng() < 0.75) target = D;
    }
    const r = fs0.call(this, F, actor, id, target); if (F.clOn && F.act && F.act.actor.side === 'hero') { const u = clOf(F); F.act.clSaw = !!u && clUp(u); } return r;
  };
  const up0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.act; if (a && F.clOn && a.id === 'clTea' && clIs(a.actor) && !a.actor.down) { const u = a.actor, s = F.t - a.t0; if (!a.clSat && s >= 0.52) { a.clSat = true; u.clTea = true; } if (!a.clDrank && s >= 1.9) { a.clDrank = true; clFocus(F, u, CL_TEAF); if (clHas(u, 'bigBreakfast')) clHeal(F, u, CL_FED); } }
    return up0(F);
  };
  const en0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, w = a.actor; en0(F); if (!F.clOn) return; const u = F.units.find(clIs); if (!u) return;
    if (w.side === 'hero') { if (a.clPack) { u.clB = Math.max(0, u.clB - 1); F.clHid = true; fightEmit(F, 'clBlocked', { unit: u, n: u.clB }); } if (w.clS && !w.down && !a.move.ranged && (a.move.blows || []).length && a.move.kind !== 'cast') { w.clS = 0; fightEmit(F, 'clOut', { unit: w }); } }
    if (w === u && !u.down) { if (a.id === 'clWalk' || a.id === 'clFeet') clFocus(F, u, 1);          // (the plain attacks give one back, as the party's does)
      if (a.clLands) clSink(F, u, 'pack'); const n = u.clOff ? 0 : a.blows.length; if (n && (a.clSafe || 0) >= n) fightEmit(F, 'clThanks', { unit: u }); }
  };
  const em0 = fightEmit;
  fightEmit = function (F, type, data) {
    if (F.clOn && type === 'swap' && data.inn) data.inn.clS = 0;
    const r = em0(F, type, data); if (!F.clOn) return r;
    if (type === 'land' && data && data.act.actor.side === 'hero' && data.grade === 'clean' && data.blow.def && (data.blow.def.wt || 0) >= CL_HEAVY && data.dmg > 0) { const a = data.act, u = clOf(F); if (u && a.target === u && !a.clPack && !a.clDrove && !u.clTea) { a.clDrove = true; clSink(F, u, 'hit'); } }
    if (type === 'land' && data && clIs(data.broke)) { data.broke.clTea = false; data.broke.clS = 0; data.broke.clStuck = false; data.broke.clB = 0; }
    if (type === 'turn' && clIs(data.unit) && data.unit.clStuck) { data.unit.clStuck = false; data.unit.clS = 0; em0(F, 'clOut', { unit: data.unit }); }
    return r;
  };
}

// ---------------------------------------------------------------- what the icons and notes say
if (typeof clbStatuses === 'function') {
  const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (!F.clOn || u.down) return; if (clIs(u)) { if (u.clTea) add('clTea'); if (clUp(u)) add('clGuard', u.clB); } if (u.clStuck) add('clStuck'); else if (u.clS) add(u.side === 'hero' ? 'clDeep' : 'clSunk', u.clS); };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'clGuard', name: 'Pack', icon: 'clGuard', short: 'The next attack hits the pack for half damage. An all-CLEAN attack goes round it.', full: 'The Climber turns the pack toward the attacker, and the attack does half damage. They can do it a few times before each of their turns, so use small attacks first. An attack with every press CLEAN goes round the pack and does full damage.' },
  { id: 'clSunk', name: 'Sinking', icon: 'clSunk', short: 'The pack is heavy and the ground is soft. At 3 they are stuck and lose a turn.', full: 'The Climber sinks a step each time they land with the pack on, and each time a heavy CLEAN hit lands on them. At 3 steps they are stuck: they cannot block, and they lose their next turn.' },
  { id: 'clStuck', name: 'Stuck', icon: 'clStuck', short: 'Cannot block. Loses the next turn.', full: 'The Climber is in up to the knees. They cannot block with the pack, and they lose their next turn getting out.' },
  { id: 'clDeep', name: 'Sinking', icon: 'clSunk', short: 'Turns come later. Run at an enemy to get out.', full: 'A fighter sinks a step when a heavy hit is not blocked CLEAN or dodged. Each step makes their next turn come later, and the Climber often attacks the fighter in deepest. Running up to an enemy to attack gets them out. Swapping out works too.' },
  { id: 'clTea', name: 'Tea Break', icon: 'clTea', short: 'Sitting down. Takes 50% more damage until their next turn.', full: 'The Climber is sitting on the pack with a drink. They take 50% more damage and cannot block until their next turn.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
const clIcons = () => { const pal = { b: '#8a5c34', B: '#d8a468', r: '#c8505a', g: '#8cec4c', w: '#f4f2ec', s: '#8a8494', d: '#4a4650', l: '#c8c4d4' }; Object.assign(STATUS_ART, {
  clGuard: { pal, rows: ['.rrrrr.', '.bbbbb.', 'bBBBBBb', 'bBbbbBb', 'bBBgBBb', 'bBBBBBb', '.bbbbb.'] },
  clSunk: { pal, rows: ['..bb...', '..bb...', '..bb...', '..bbb..', 's.bbb.s', 'dsssssd', '.ddddd.'] },
  clStuck: { pal, rows: ['r.bb..r', '.rbb.r.', '..bb...', 'l.bb..l', 'slsslss', 'dsssssd', '.ddddd.'] },
  clTea: { pal, rows: ['..w.w..', '.w.w...', '.......', 'ggggg..', 'gwwwg.g', 'ggggggg', '.ggg...'] },
}); };
if (typeof STATUS_ART !== 'undefined') clIcons(); else if (typeof addEventListener === 'function') addEventListener('load', clIcons);
