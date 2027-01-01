'use strict';
// THE STAFF OF THE HARBOUR TOWN (area 4 act 2, plan 75), and THE PORTER. First: the few tools all of act 2's staff share for laying a move out (names start
// with twn). Below them: the Porter's moves, kit, rule and mind (names start with ptr). Data and rules only: tools load this without a page.
//
// How a move is laid out. a.tw = { P, fl, home }: P is where the body is, [seconds, x, how far down the stage (gy), how it gets there, how high (z), a hop],
// ways: 'walk' (on its own feet), 'in' (quicker and quicker: a rush), 'out' (off quickly, slowing), 'lin', or smooth; fl which way it faces [seconds, 1 at the
// party]; home { at, dur }: seconds after the last hit it sets off home, and how long that takes. js/foes/porter.js reads it.

const twnB = (a, T, tgt, def, o) => Object.assign(jgBlow(Object.assign({ at: 0, input: 'guard', keys: [] }, def), a.t0 + T, tgt), { twFor: tgt }, o);
function twnSet(F, a, o, K, L) { a.tw = Object.assign({ fl: [[0, 1]] }, o); jgLead(a, K, o.m); jgSet(F, a, L); return L; }
const twnOnly = a => (a.want && !a.want.down ? a.want : a.target);
const twnGy = (a, g, d = 2) => g.y - a.actor.y + d;
// everyone standing, the one it chose first, the rest in any order (each once)
function twnAll(F, a) { const L = F.living('hero'), w = L.includes(a.want) ? a.want : L[0], R = L.filter(h => h !== w); for (let i = R.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [R[i], R[j]] = [R[j], R[i]]; } return [w].concat(R); }
const twnNear = F => F.living('hero').slice().sort((p, q) => q.x - p.x || p.id - q.id);
// which move: none twice running, one not seen yet sooner. L: [[id, how much it wants it]...]
function twnPick(F, u, L) { const m = u.mem, S = m.twSeen || (m.twSeen = {}); if (F.twTry && L.some(q => q[0] === F.twTry)) return F.twTry; L = L.map(([id, w]) => [id, id === m.twLast ? 0 : w * (S[id] ? 1 : 2.2) * (id === m.twPrev ? 0.6 : 1)]).filter(q => q[1] > 0); let r = F.rng() * L.reduce((s, q) => s + q[1], 0), id = L[0][0]; for (const [k, w] of L) { id = k; r -= w; if (r < 0) break; } return twnDid(u, id); }
const twnDid = (u, id) => { const m = u.mem, S = m.twSeen || (m.twSeen = {}); m.twPrev = m.twLast; m.twLast = id; S[id] = (S[id] || 0) + 1; return id; };
const TWN_FIELD = 'harbourtown';

// ================================================================================================================================
// THE PORTER (area 4 act 2). A small round man under a pile of luggage twice as tall as he is. The pile leans; he runs to be under it. It has been like this
// for years and it has never once been his fault.
//
// HIS RULE: I'LL TAKE THAT FOR YOU.
//  - He takes the charm off one of you and puts it on top of the pile (u.ptrHas on the fighter). While he has it, it does nothing for you.
//  - The pile is five bags high (u.ptrBags). The last hit of every attack knocks one off, a critical hit two.
//  - When there are none left it has all come down on him: he takes damage, sits on the floor and loses a turn, and you get your charm back.
//
//   ptrTake   I'll Take That       leans in, takes it off you, throws it up on top (1; block it and he hasn't got it)
//   ptrBacks  Mind Your Backs      can't stop: through one of you, round, and through the next, the pile coming after him (one each)
//   ptrHat    Hatboxes             three off the top, one after another. One of them has something in it (3)
//   ptrTrunk  This One's Heavy     the big trunk down off his back, and a kick like a mule's (1)
//   ptrTop    Top Heavy            it leans over you. It leans back. It leans over you. (2: the pile, and the hatbox that comes last)
const PTR_BAGS = 5, PTR_AGAIN = 4, PTR_FELL = 0.16;
const ptrIs = u => !!u && u.kind === 'porter', ptrHeld = F => F.units.concat(F.bench || []).filter(h => h.ptrHas);
const PTR_BT = {
  ptrTake: [1.45, 1.65, 1.95], ptrBacks: [[1.3, 1.86, 2.42], [1.3, 1.98, 2.5], [1.5, 2.04, 2.76]], ptrHat: [[1.2, 1.74, 2.28], [1.2, 1.9, 2.36], [1.42, 1.9, 2.6]], ptrTrunk: [2.1, 2.35, 2.75], ptrTop: [[2.2, 2.78], [2.75, 3.25], [1.75, 2.42], [3.2, 3.72]],
};
const PTR_LT = { wt: 4, str: 0.32 }, PTR_MD = { wt: 7, str: 0.72 }, PTR_HV = { wt: 12, str: 1.3, big: true };
// what they're wearing, from the run if there is one: { name, stat, fx }
function ptrCharm(h) {
  try { if (typeof Run !== 'undefined' && Run.s && typeof gearStat === 'function') { const L = h.kind === 'hero' ? Run.s.gear : ((Run.s.party || []).find(p => p.kind === h.kind) || {}).gear, p = (L || []).find(q => GEAR[q.id] && GEAR[q.id].slot === 'charm'); if (p) return { name: GEAR[p.id].name, stat: gearStat(GEAR[p.id], p.lv), fx: Object.keys((typeof gearFx === 'function' && gearFx(GEAR[p.id], p.lv)) || {}), list: L, p }; } } catch (e) { /* (a test page without a run) */ }
  return { name: 'charm', stat: { spd: 3, crit: 4, res: 3 }, fx: [] };
}
function ptrGrab(F, h, by) {
  if (h.ptrHas || h.down) return false; const C = ptrCharm(h), was = {}; for (const k in C.stat) { const n = C.stat[k]; if (k === 'hp') { const m = Math.max(1, h.hpMax - n); was.hpMax = h.hpMax - m; h.hpMax = m; h.hp = Math.min(h.hp, m); } else if (typeof h.st[k] === 'number') { const m = Math.max(k === 'crit' ? 0 : 1, h.st[k] - n); was[k] = h.st[k] - m; h.st[k] = m; if (k === 'spd') h.spd = m; } }
  const mods = {}; if (C.fx.length && h.mods) for (const k of C.fx) { mods[k] = h.mods[k]; const base = Object.assign({}, F.mods); try { const i = C.list.indexOf(C.p); C.list.splice(i, 1); const M = Run.modsFor(h.kind); C.list.splice(i, 0, C.p); if (M[k] != null) modAdd(base, k, M[k]); } catch (e) { /* (as it was) */ } h.mods[k] = base[k]; }
  h.ptrHas = { by: by.id, name: C.name, was, mods }; fightEmit(F, 'ptrGot', { unit: h, by, name: C.name }); return true;
}
function ptrGive(F, h, why) { const H = h.ptrHas; if (!H) return; h.ptrHas = null; for (const k in H.was) if (k === 'hpMax') h.hpMax += H.was[k]; else { h.st[k] += H.was[k]; if (k === 'spd') h.spd = h.st.spd; } if (h.mods) for (const k in H.mods) h.mods[k] = H.mods[k]; fightEmit(F, 'ptrBack', { unit: h, by: F.units[H.by], why }); }
function ptrOff(F, u, n) { if (u.down || u.broken || u.ptrBags <= 0) return; const was = u.ptrBags; u.ptrBags = Math.max(0, was - n); fightEmit(F, 'ptrOff', { unit: u, was, n: u.ptrBags }); if (u.ptrBags > 0) return;
  const d = Math.min(u.hp - 1, Math.round(u.hpMax * PTR_FELL)); if (d > 0) fightHurt(F, u, d); u.broken = true; u.skip = true; u.stance = null; u.stag = u.stagMax; fightEmit(F, 'ptrCrash', { unit: u, dmg: Math.max(0, d) }); for (const h of ptrHeld(F)) if (h.ptrHas.by === u.id) ptrGive(F, h, 'crash'); }

function ptrTakePlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, PTR_BT.ptrTake), y = twnGy(a, g, 3), X = g.x + 34; a.ptP = { T, g };
  twnSet(F, a, { P: [[0.16, u.x, 0], [0.96, X, y, 'walk'], [T - 0.12, X + 5, y], [T, X - 4, y, 'in']], home: { at: 0.95, dur: 0.86, face: 0 } },
    [[0.16, 'tkGo', 0.16], [0.96, 'tkGo', 0], [1.14, 'tkBow', 0.18], [T - 0.13, 'tkBack', T - 1.3], [T, 'tkPluck', 0.09, 'in'], [T + 0.12, 'tkPluckF', 0.12, 'out'], [T + 0.32, 'tkToss', 0.14], [T + 0.62, 'tkLook', 0.18], [T + 0.78, 'tkGot', 0.1]], [twnB(a, T, g, Object.assign({ pt: 'pluck', far: true }, PTR_LT))]);
}
function ptrBacksPlan(F, a) {
  const T = jgBeat(F, a, PTR_BT.ptrBacks), H = twnAll(F, a), u = a.actor, P = [[0.2, u.x, 0], [0.6, u.x + 16, 0, 'walk']], K = [[0.2, 'rnSet', 0.2], [0.6, 'rnSetB', 0.36]], fl = [[0, 1]]; a.ptP = { T: H.map((h, i) => T[i]), H };
  H.forEach((h, i) => { const d = i % 2 ? -1 : 1, y = twnGy(a, h, 2), X = h.x + d * 11, t = T[i]; if (i) { fl.push([T[i - 1] + 0.22, d > 0 ? 1 : 0]); } P.push([t - 0.1, X + d * 26, y, 'walk'], [t, X, y, 'lin'], [t + 0.2, X - d * 52, y, 'walk']); K.push([t - 0.09, 'rnLag', i ? 0.2 : 0.3], [t, 'rnBump', 0.08, 'in'], [t + 0.12, 'rnBumpF', 0.12, 'out'], [t + 0.24, 'rnSkid', 0.1]); });
  twnSet(F, a, { P, fl, after: true, home: { at: 0.62, dur: 0.8, face: H.length % 2 ? 0 : 0 } }, K, H.map((h, i) => twnB(a, T[i], h, Object.assign({ pt: 'bump' }, PTR_MD, { str: 0.8, big: i === H.length - 1 }))));
}
function ptrHatPlan(F, a) {
  const T = jgBeat(F, a, PTR_BT.ptrHat), W = jgWho(F, a, 3), u = a.actor, J = Math.floor(F.rng() * 3), K = [[0.26, 'htDip', 0.26]], P = [[0.3, u.x, 0]]; a.ptP = { T, W, J, fly: 0.38, pop: T.map(t => t - 0.38 - 0.42) };
  T.forEach((t, i) => { const go = t - 0.38, up = go - 0.42; const q = i && t - T[i - 1] < 0.56, z = i < 2 && T[i + 1] - t < 0.56; K.push(...(q ? [[up + 0.16, 'htHop', 0.13, 'out']] : [[up, 'htDip', 0.08], [up + 0.1, 'htHop', 0.1, 'out']]), [go - 0.1, i === J ? 'htBackJ' : 'htBack', q ? 0.16 : 0.2], [go, 'htFling', 0.09, 'in'], [go + (z ? 0.06 : 0.1), 'htFlingF', z ? 0.06 : 0.1, 'out']); P.push(...(q ? [[up + 0.14, u.x + 4, 0, 'out', 7], [up + 0.24, u.x + 6, 0, 'in', 0]] : [[up, u.x + (i ? 5 : 0), 0], [up + 0.1, u.x + 4, 0, 'out', 7], [up + 0.22, u.x + 6, 0, 'in', 0]]), [go - 0.1, u.x + 9, 0], [go, u.x - 7, 0, 'in']); });
  twnSet(F, a, { P, home: { at: 0.36, dur: 0.3 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ pt: i === J ? 'jack' : 'hat', far: true }, i === J ? PTR_HV : PTR_MD, { str: i === J ? 0.95 : 0.52 }))));
}
function ptrTrunkPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, PTR_BT.ptrTrunk), go = T - 0.4; a.ptP = { T, g, go, down: 0.62, back: T + 0.52, home: T + 1.05 };
  twnSet(F, a, { P: [[0.62, u.x + 8, 0], [1.0, u.x + 4, 0, 'walk'], [go - 0.12, u.x + 10, 0], [go, u.x - 2, 0, 'in'], [T, u.x + 16, 0, 'out'], [T + 0.3, u.x + 16, 0]], fl: [[0, 1], [0.86, 0], [T + 0.06, 1]], home: { at: 1.2, dur: 0.3 } },
    [[0.3, 'trSquat', 0.3], [0.5, 'trLift', 0.14], [0.62, 'trDown', 0.1, 'in'], [0.86, 'trDown', 0], [1.02, 'trTurn', 0.12], [1.16, 'trSpit', 0.12], [go - 0.34, 'trCoil', go - 1.6], [go - 0.1, 'trCoilB', 0.2], [go, 'trKick', 0.09, 'in'], [go + 0.12, 'trKickF', 0.12, 'out'], [T + 0.1, 'trStag', 0.16], [T + 0.46, 'trPull', 0.2], [T + 0.62, 'trPullB', 0.14, 'in'], [T + 0.94, 'trCatch', 0.24], [T + 1.08, 'trLift', 0.1]], [twnB(a, T, g, Object.assign({ pt: 'trunk', far: true }, PTR_HV, { str: 1.3 }))]);
}
function ptrTopPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [A, B] = jgBeat(F, a, PTR_BT.ptrTop), y = twnGy(a, g, 3), X = g.x + 58, K = [[0.2, 'tpGo', 0.2], [0.94, 'tpGo', 0]], P = [[0.18, u.x, 0], [0.94, X, y, 'walk']], S = []; let t = 0.94, i = 0;
  // over them, back, over them further, back further: as many times as there's room for, always moving
  while (t < A - 0.62) { const L = Math.min(0.42, (A - 0.42 - t)), w = i % 2 ? 'tpBackA' : i > 1 ? 'tpOverB' : 'tpOverA'; t += L; K.push([t, w, L]); P.push([t, X + (i % 2 ? 9 : -7), y]); S.push(t); i++; }
  K.push([A - 0.13, 'tpBackB', A - 0.13 - t], [A, 'tpFall', 0.13, 'in'], [A + 0.14, 'tpFallF', 0.12, 'out'], [B, 'tpFallF', 0], [B + 0.24, 'tpHaul', 0.2], [B + 0.5, 'tpUp', 0.22]); P.push([A - 0.13, X + 12, y], [A, X - 3, y, 'in'], [B, X - 3, y]);
  a.ptP = { A, B, g, S }; twnSet(F, a, { P, home: { at: 0.6, dur: 0.9, face: 0 } }, K, [twnB(a, A, g, Object.assign({ pt: 'pile' }, PTR_HV, { str: 1.15 })), twnB(a, B, g, Object.assign({ pt: 'last', far: true }, PTR_LT, { str: 0.4 }))]);
}
const ptrBare = n => Array.from({ length: n }, (_, i) => Object.assign({ at: 1.5 + i * 0.5, input: 'guard', keys: [] }, i === n - 1 ? PTR_HV : PTR_MD));
Object.assign(MOVES, {
  ptrTake: { name: "I'll Take That", who: 'porter', ranged: true, delay: 0.9, prep: ptrTakePlan, lead: [], blows: [Object.assign({ at: 1.5, input: 'guard', keys: [] }, PTR_LT)], tail: [[0.9, 'tkGot', 0], [1.1, 'homeW', 0.2], [1.76, 'homeW', 0], [2.0, 'idle', 0.24]], end: 2.0, camTall: 112 },
  ptrBacks: { name: 'Mind Your Backs', who: 'porter', ranged: true, spread: 'row', mix: true, walks: true, delay: 1.05, prep: ptrBacksPlan, lead: [], blows: ptrBare(3), tail: [[0.36, 'rnPant', 0.14], [0.62, 'homeW', 0.2], [1.36, 'homeW', 0], [1.6, 'idle', 0.24]], end: 1.6, camTall: 112 },
  ptrHat: { name: 'Hatboxes', who: 'porter', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.0, prep: ptrHatPlan, lead: [], blows: ptrBare(3), tail: [[0.3, 'htFlingF', 0], [0.6, 'idle', 0.28]], end: 0.8, camTall: 116 },
  ptrTrunk: { name: "This One's Heavy", who: 'porter', ranged: true, delay: 1.1, prep: ptrTrunkPlan, lead: [], blows: ptrBare(1), tail: [[1.2, 'trLift', 0], [1.45, 'idle', 0.24]], end: 1.55, camTall: 112 },
  ptrTop: { name: 'Top Heavy', who: 'porter', ranged: true, delay: 1.1, prep: ptrTopPlan, lead: [], blows: ptrBare(2), tail: [[0.6, 'homeW', 0.2], [1.42, 'homeW', 0], [1.66, 'idle', 0.24]], end: 1.7, camTall: 122 },
});
KITS.porter = { name: 'The Porter', art: 'porter', hp: 1250, stats: { str: 58, mag: 26, def: 20, res: 14, spd: 30 }, stagger: 46, weak: ['fire'], resist: [], ofrFav: 'coat',
  moves: ['ptrTake', 'ptrBacks', 'ptrHat', 'ptrTrunk', 'ptrTop'],
  ai: (F, u) => { const H = F.living('hero'), free = H.filter(h => !h.ptrHas), held = ptrHeld(F).length; if (!u.mem.twLast || (!held && free.length && u.mem.twLast !== 'ptrTake' && F.rng() < 0.5)) return twnDid(u, 'ptrTake'); return twnPick(F, u, [['ptrBacks', H.length > 1 ? 1.2 : 0.8], ['ptrHat', 1], ['ptrTrunk', 1], ['ptrTop', 1.1]]); } };
{
  FIGHTS.porter = { name: 'The Porter', field: TWN_FIELD, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'porter', x: 462, y: FIGHT_Y }] }; if (typeof withParty === 'function') FIGHTS.porterAct = withParty(FIGHTS.porter, [{ kind: 'mage' }, { kind: 'duelist' }], []);
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (ptrIs(u)) u.ptrBags = PTR_BAGS; for (const h of F.units.concat(F.bench || [])) if (h.ptrHas) h.ptrHas = null; return F; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const seen = b.ptrSeen, r = fr0(F, a, b); b.ptrSeen = !!b.grade; if (seen || !b.grade) return r; const h = b.struckU || b.tgt || a.target; if (!h) return r;
    if (ptrIs(a.actor)) { if (a.id === 'ptrTake' && h.side === 'hero' && b.grade !== 'clean' && b.grade !== 'good') ptrGrab(F, h, a.actor); }
    else if (a.actor.side === 'hero' && a.blows[a.blows.length - 1] === b && b.grade !== 'miss') for (const o of new Set([h].concat(a.blows.filter(q => q === b).map(q => q.tgt).filter(Boolean)))) if (ptrIs(o)) ptrOff(F, o, b.crit ? 2 : 1);
    return r;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const r = fu0.apply(this, arguments); for (const u of F.units) if (ptrIs(u)) { if (u.ptrBags === 0 && !u.broken && !u.down) { u.ptrBags = PTR_AGAIN; fightEmit(F, 'ptrStack', { unit: u, n: u.ptrBags }); } if (u.broken && u.ptrBags > 0 && !u.down) { const was = u.ptrBags; u.ptrBags = 0; fightEmit(F, 'ptrOff', { unit: u, was, n: 0 }); fightEmit(F, 'ptrCrash', { unit: u, dmg: 0 }); for (const h of ptrHeld(F)) if (h.ptrHas.by === u.id) ptrGive(F, h, 'crash'); } if (u.down) for (const h of ptrHeld(F)) if (h.ptrHas.by === u.id) ptrGive(F, h, 'fell'); } return r;
  };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'ptrBags', name: 'Luggage', icon: 'ptrBags', short: 'How many bags the Porter still has on his back. The last hit of every attack knocks one off. At none, it all comes down on him.', full: 'The Porter carries five bags. The last hit of every attack on him knocks one off, and a critical hit knocks off two. When they are all gone the pile comes down on him: he takes damage, loses a turn, and gives back any charm he took. Then he stacks four of them up again.' },
  { id: 'ptrHas', name: 'Charm Taken', icon: 'ptrHas', short: "The Porter has this fighter's charm. It does nothing until he gives it back.", full: "The Porter put this fighter's charm on top of his luggage. Its stats and its effect are gone until the pile comes down or he is beaten." },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function ptrStatuses(F, u, add) { if (ptrIs(u) && !u.down) add('ptrBags', u.ptrBags); if (u.side === 'hero' && !u.down && u.ptrHas) add('ptrHas', 1); }
