'use strict';
// THE CLIMBER's ultimate, THE SHORT WAY UP (docs/plan/72-the-far-secret-bosses.md, 2.6). The rules and the timing. The picture: climber2-ult.js,
// and the places going by: climber2-ult-place.js.
//
//   THE STAMP    "Want to see my best run?" The road opens under everybody, and they all fall, past every place in the game, down to the first road
//   THE RUN      back up, all of it, with the party running after them. Every place is over the one before. Wherever they stamp, the ember throws everyone up to the next
//     0 the cliff road    a loose rock, off the back of a heel
//     1 the steppe        under the long grass, and a cut at the shins
//     2 the storm ridge   straight up over one of you, and the wind puts them down on somebody else
//     3 the last stair    up the chain rail and off the end of it, boots first
//     4 the hanging hills nothing weighs anything. Then it does
//     5 here              flat out, and every place they've been comes up behind them with them still running in it. They all catch up, and it's one cut,
//                         at whoever has blocked the most CLEAN
//   All six CLEAN and they go over their own feet. They're on their back until their next turn, and everything hurts them half as much again
//
// THE RING (u.clU, of CU_MAX): fills as they're hurt and with every hit of theirs that isn't blocked CLEAN or dodged. Full, it's on show for a turn of
// the party's at least, and then it comes. Once with the pack on, once without. Breaking them takes a good part of it away again.

const CU_MAX = 100, CU_G = { hurt: 200, off: 420, hit: 6, broke: 40 }, CU_OPEN = 1.5;
const CU = { stamp: 1.62, drop: 1.98, fall: 0.96, up: 0.46, float: 1.12, slam: 0.17, last: 0.66, rock: 0.24, gust: 0.5, chain: 0.52, dash: 1.46, V: 430, V2: 500, D: 520 };
// (how much longer than it could they take at each stop: three rhythms. quick: how much sooner each is without the pack)
const CU_R = [[0, 0.3, 0.1, 0.25, 0, 0.22], [0.28, 0, 0.42, 0, 0.32, 0.45], [0.12, 0.45, 0, 0.35, 0.16, 0]], CU_QUICK = 0.16;
const CU_AT = [1.06, 0.74, 0.62, 0.92, 0, 2.1], CU_STAY = [0, 0.36, 0.36, 0.42, 0.44, 0.52];          // (from landing in a place to its hit; from the last hit to being thrown up to it)
const CU_HIT = [{ cl: 'uRock', wt: 5, str: 0.5 }, { cl: 'uShin', wt: 5, str: 0.55 }, { cl: 'uBlown', wt: 8, str: 0.8 }, { cl: 'uBoots', wt: 8, str: 0.8 }, { cl: 'uChop', wt: 9, str: 0.95, big: true }, { cl: 'uCut', wt: 13, str: 1.9, big: true }];
const cuIs = a => !!a && a.id === 'clUlt' && !!a.cu;

// ---------------------------------------------------------------- the plan. T: the six hits. g: down in each place. f: thrown up to it (f[0]: falling)
function cuPlan(F, a) {
  const u = a.actor, off = !!u.clOff, E = jgBeat(F, a, CU_R), q = off ? CU_QUICK : 0, W = jgWho(F, a, 6), H = F.living('hero'), T = [], f = [CU.drop], g = [CU.drop + CU.fall];
  for (let i = 0; i < 6; i++) {
    if (i) { f[i] = T[i - 1] + CU_STAY[i]; g[i] = f[i] + (i === 4 ? CU.float + E[4] - q : i === 5 ? CU.last : CU.up); }
    T[i] = g[i] + (i === 4 ? 0 : CU_AT[i] + E[i] - q);
  }
  // the storm ridge: over one of them, and down on another
  const o = H.filter(h => h !== W[2]), A = o.length ? o[Math.floor(F.rng() * o.length)] : null;
  a.cu = { T, f, g, W, A, off, end: g[5] }; a.move.spread = 'row'; jgLead(a, typeof cuLead === 'function' ? cuLead(a.cu) : []); jgSet(F, a, CU_HIT.map((d, i) => clHit(F, a, T[i], Object.assign({}, d, { cu: i }), W[i])));
}
// who the last one is for: whoever has blocked the most of them CLEAN. Nobody has more than anybody else: whoever it was going to be
function cuLast(F, a) {
  const b = a.blows.find(q => q.def.cu === 5), H = F.living('hero'); if (!b || !H.length || b.grade) return; const n = h => a.blows.filter(q => q.tgt === h && q.grade === 'clean' && q.key === 'act').length, m = Math.max(...H.map(n)), L = H.filter(h => n(h) === m);
  b.tgt = L.includes(b.tgt) ? b.tgt : L[0]; a.cu.W[5] = b.tgt; const x = a.blows[a.bi]; if (x && x.tgt) a.target = x.tgt;
}
const cuClean = a => a.blows.length === 6 && a.blows.every(q => q.grade === 'clean' && q.key === 'act' && !q.copyTook);

// ---------------------------------------------------------------- the ring
const clUltOver = u => (u.clUN || 0) >= 2 || (u.clUN === 1 && !u.clOff);          // (used up for now)
function clRing(F, u, n) {
  if (!u || u.down || !(n > 0) || clUltOver(u) || (F.act && F.act.id === 'clUlt') || u.clU >= CU_MAX) return; u.clU = Math.min(CU_MAX, u.clU + n); if (u.clU >= CU_MAX) { u.clUS = 0; fightEmit(F, 'clRingFull', { unit: u }); }
}
const clUltNow = (F, u) => u.clU >= CU_MAX && u.clUS > 0 && !clUltOver(u) && !u.clArm && !u.clLift && !u.clFelled && !F.clCopy && !F.clTry && !(u.clOff && clPkOf(F) && clPkOf(F).clFell);

Object.assign(MOVES, { clUlt: { name: 'The Short Way Up', who: 'climber', ranged: true, spread: 'row', ult: true, delay: 1.1, prep: cuPlan, lead: [], blows: clPlain({ cl: 'uCut', wt: 13, str: 1.9 }), tail: [[0.2, 'idle', 0.2]], end: 2.5 } });
KITS.climber.moves.push('clUlt');
{
  const ai0 = KITS.climber.ai; KITS.climber.ai = function (F, u) { if (clUltNow(F, u)) { const m = u.mem; m.prev = m.last; m.last = 'clUlt'; m.n = (m.n || 0) + 1; return 'clUlt'; } return ai0.call(this, F, u); };
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0(def, o), u = F.units.find(clIs); if (u) { u.clU = def.clU || 0; u.clUN = def.clUN || 0; u.clUS = 0; } return F; };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) {
    if (F.clOn && clIs(actor)) { if (actor.clTrip) { actor.clTrip = false; fightEmit(F, 'clStand', { unit: actor }); } if (id === 'clUlt') { actor.clU = 0; actor.clUS = 0; actor.clUN = (actor.clUN || 0) + (actor.clOff && !actor.clUN ? 2 : 1); } }
    return fs0.call(this, F, actor, id, target);
  };
  const fh0 = fightHurt; fightHurt = function (F, u, n) { const was = u.hp, r = fh0(F, u, n); if (F.clOn && clIs(u) && u.hp < was) clRing(F, u, (was - u.hp) / u.hpMax * (u.clOff ? CU_G.off : CU_G.hurt)); return r; };
  const fd0 = fightDamage; fightDamage = function (from, to, d, m, mul, K) { return fd0(from, to, d, m, clIs(to) && to.clTrip ? (mul == null ? 1 : mul) * CU_OPEN : mul, K); };
  const ol0 = KITS.climber.onLand; KITS.climber.onLand = function (F, a, b, r) {
    const u = a.actor; if (!cuIs(a)) { const fine = (r.g === 'clean' && b.key === 'act') || (b.key === 'dodge' && r.inTime) || b.sidestep; ol0.call(this, F, a, b, r); if (!fine) clRing(F, u, CU_G.hit); return; }
    if (b.def.cu === 4) cuLast(F, a);          // (nobody gets Focus out of this, and nobody sinks: the ground is somewhere else)
  };
  // every one of them CLEAN: they're over before the party gets to them
  const fr0 = fightResolve; fightResolve = function (F, a, b) { if (cuIs(a) && b.def.cu === 5 && !a.cuFell && cuClean(a)) { a.cuFell = true; a.actor.clTrip = true; } return fr0(F, a, b); };
  const up0 = fightUpdate; fightUpdate = function (F) {
    const a = F.act; if (cuIs(a) && F.phase === 'act') { const s = F.t - a.t0; if (!a.cuOff && s >= CU.stamp) { a.cuOff = true; for (const h of F.units) if (h.clS && !h.down) { h.clS = 0; fightEmit(F, 'clOut', { unit: h }); } } if (!a.cuPick && s >= a.cu.g[5]) { a.cuPick = true; cuLast(F, a); } }          // (off the ground: nobody is in it any more)
    return up0(F);
  };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, w = a && a.actor; en0(F); if (!F.clOn || !a) return; const u = F.units.find(clIs); if (!u || u.down) return;
    if (w.side === 'hero' && !a.free && u.clU >= CU_MAX) u.clUS = (u.clUS || 0) + 1; if (w === u && a.id === 'clUlt' && u.clTrip && u.clOff) u.clWait = Math.max(u.clWait || 0, 1);          // (with the pack off their next turn is right after the next of yours: they need another to get up)
  };
  const co0 = clOffNow; clOffNow = function (F, u, quiet) { if (!u.clUN) u.clUN = 1; return co0(F, u, quiet); };          // (the first one never came: what's in the ring is kept)
  const em0 = fightEmit; fightEmit = function (F, type, data) { if (F.clOn && type === 'land' && data && clIs(data.broke)) { const u = data.broke; u.clTrip = false; if (u.clU > 0 && !clUltOver(u)) { u.clU = Math.max(0, u.clU - CU_G.broke); u.clUS = 0; } } return em0(F, type, data); };
}

// ---------------------------------------------------------------- what the icons and notes say
if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (F.clOn && !u.down && clIs(u) && u.clTrip) add('clTrip'); }; }
if (typeof GLOSSARY !== 'undefined') { const g = { id: 'clTrip', name: 'On Their Back', icon: 'clTrip', short: 'Takes 50% more damage until their next turn.', full: 'You blocked all of The Short Way Up CLEAN, and the Climber fell over their own feet. They take 50% more damage until their next turn.' }; GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
{ const ic = () => { STATUS_ART.clTrip = { pal: { b: '#8a5c34', B: '#d8a468', y: '#d6a844', s: '#e6bea2', w: '#ffffff', d: '#4a4650' }, rows: ['w...w..', '..w...w', 'b.....b', 'bb...bb', 'yysBBBb', 'yysBBBb', 'ddddddd'] }; }; if (typeof STATUS_ART !== 'undefined') ic(); else if (typeof addEventListener === 'function') addEventListener('load', ic); }

// ---------------------------------------------------------------- test fights
{
  const D = FIGHTS.climber, T = { Ult: { clTry: 'clUlt' }, UltOff: { clTry: 'clUlt', clOff: true, clHp: 0.3 }, Ring: { clU: 90 }, RingOff: { clOff: true, clHp: 0.3, clU: 96, clUN: 1 } }; for (const id in T) { FIGHTS['climber' + id] = Object.assign({}, D, { clF: 4 }, T[id]); if (typeof withParty === 'function') FIGHTS['climber' + id + 'Act'] = withParty(FIGHTS['climber' + id], [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]); }
}
