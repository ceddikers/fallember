'use strict';
// THE DUNE'S HAND (area 6 act 2, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with dnh.
//
// A woman in dark red with one arm. Where the other was there's black iron sand, and it stands up in spikes the way filings do round a magnet.
//
// HER RULE: HOW BIG IT IS, AND WHERE IT IS (u.dnhS 0 to 2: a hand, a wall, a hill. u.dnhOut: how many turns of yours it's still away for, 0 when she has it).
//  - after everything she does, it's still out there. For DNH_AWAY turns of yours (or till it's her turn) she has nothing: DNH_WEAK as much;
//  - hit her on two turns while it's away and it comes back a size smaller. Leave her alone and it comes back a size bigger. Each size hits harder;
//  - a break takes it off her there and then, and it's a size smaller.
//
//   dnhReach   Reach           along the ground, up, open, shut                                             2
//   dnhUp      Up              into the sand by her feet, and out of it under yours                         3, wild
//   dnhPull    Pull            her palm up, and everything steel you've got goes to her, with you on the end  1 and 1 heavy
//   dnhFist    Fist            up, one finger after another shut, and down                                  1 heavy
//   dnhFin     THE WHOLE DUNE  (once, under 30%) she lets go of her arm, and uses the hill                   4, and one on everyone
const DNH_LOW = 0.3, DNH_AWAY = 2, DNH_WEAK = 1.5, DNH_SZ = [0.84, 1, 1.18], DNH_HOME = 0.72, dnhIs = u => !!u && u.kind === 'duneshand', dnhHer = F => F && F.units.find(dnhIs);
const DNH_BT = {
  dnhReach: [[0.34, 0.72], [0.75, 0.46], [0.18, 1.12]], dnhUp: [[0.2, 0.86, 0.64], [0.44, 0.68, 1.14], [0.1, 1.06, 0.7]], dnhPull: [[0.5, 0.84], [0.72, 0.56], [0.34, 1.2]], dnhFist: [0.4, 0.9, 1.5],
  // before the first finger, between them, and before she shuts her own
  dnhFin: [[0.5, 0.92, 0.66, 1.16, 1.5], [0.8, 0.7, 1.12, 0.74, 1.9], [0.36, 1.12, 0.8, 0.7, 1.28]],
};
const DNH_ROW = { spread: 'row', mix: true, wild: true, carryAll: true };
const dnhMul = u => DNH_SZ[u.dnhS == null ? 1 : u.dnhS], dnhB = (a, T, h, def) => sfkB(a, T, h, Object.assign({ wt: 10, big: true, ranged: true }, def, { str: +(def.str * dnhMul(a.actor)).toFixed(3) })), dnhStay = a => { for (const b of a.blows) b.sfkFor = null; };
// it goes, and it comes back
function dnhGo(F, u) { if (u.down || u.dnhOut) return; u.dnhOut = DNH_AWAY; u.dnhHits = 0; u.dnhBy = null; u.dnhAt = F.t; fightEmit(F, 'dnhArm', { unit: u, out: true, size: u.dnhS }); }
function dnhBack(F, u, cut) { const was = u.dnhS, n = u.dnhHits || 0; if (!u.dnhOut && !cut) return; u.dnhS = clamp(was + (cut ? -1 : n >= 2 ? -1 : n === 0 ? 1 : 0), 0, 2); if (cut) { u.dnhOut = DNH_AWAY; u.dnhHits = 1; } else { u.dnhOut = 0; u.dnhHits = 0; } u.dnhBy = null; u.dnhAt = F.t; fightEmit(F, 'dnhArm', { unit: u, out: !!cut, size: u.dnhS, was }); }
// what comes after the last hit is hung on the last hit
function dnhAfter(a) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]] }); }
// if it isn't back yet when it's her turn, she waits for it. How much longer that makes the move
function dnhWait(F, a, K) { const u = a.actor; if (u.dnhS == null) u.dnhS = 1; if (!u.dnhOut) return 0; dnhBack(F, u); K.push([0.3, 'cA', 0.28], [DNH_HOME, 'cB', 0.3]); return DNH_HOME; }
const dnhSf = (a, o) => Object.assign({ fl: [[0, 1]], home: null, size: a.actor.dnhS }, o);
// (it's out there from a moment after the last hit)
const dnhLeave = (F, a, T) => { const u = a.actor; se5Due(F, a.t0 + T + 0.34, () => { if (!u.down && F.act === a) dnhGo(F, u); }); };

// REACH. Her shoulder goes back, and it runs at you over the ground like a fin. It stops in front of you, and what comes up is a hand, open. Then it shuts
function dnhReachPlan(F, a) {
  const u = a.actor, K = [], P = [[0, u.x, 0]], o = dnhWait(F, a, K), g = sfkOne(a), [w, q] = jgBeat(F, a, DNH_BT.dnhReach), run = o + 0.5, there = run + 0.62, L1 = there + w + 0.12, L2 = L1 + q;
  K.push([o + 0.34, 'rA', 0.32], [run, 'rB', 0.12, 'in'], [there, 'rC', 0.3], [L1 - 0.1, 'rD', Math.max(0.12, w)], [L1, 'rE', 0.1, 'in'], [L2 - 0.16, 'rF', Math.max(0.1, q - 0.3)], [L2, 'rG', 0.12, 'in'], [L2 + 0.4, 'rG', 0], [L2 + 0.9, 'idle', 0.44]); P.push([o + 0.34, u.x + 6, 0], [run, u.x - 12, 0, 'in'], [L2, u.x - 14, 0], [L2 + 0.8, u.x, 0]);
  sfkSet(F, a, K, [dnhB(a, L1, g, { str: 0.92, wt: 10, dnhR: 0 }), dnhB(a, L2, g, { str: 1.12, wt: 13, dnhR: 1 })], dnhSf(a, { k: 'reach', P, o, run, there, g, T: [L1, L2] })); dnhStay(a); dnhLeave(F, a, L2);
}
// UP. All of it goes down into the sand. You can see where it's going: the sand goes black, and stands up a little, and then a lot
function dnhUpPlan(F, a) {
  const u = a.actor, K = [], P = [[0, u.x, 0]], o = dnhWait(F, a, K), W = jgWho(F, a, 3), G = jgBeat(F, a, DNH_BT.dnhUp), dn = o + 0.46, T = [dn + 0.74 + G[0]]; T.push(T[0] + G[1]); T.push(T[1] + G[2]);
  K.push([o + 0.3, 'uA', 0.28], [dn, 'uB', 0.13, 'in'], [T[0] - 0.16, 'uB', 0]); T.forEach((t, i) => K.push([t - 0.14, 'uC', 0.12], [t, i === 1 ? 'uE' : 'uD', 0.12, 'in'], [t + 0.12, i === 1 ? 'uE' : 'uD', 0])); K.push([T[2] + 0.34, 'uD', 0], [T[2] + 0.9, 'idle', 0.5]);
  sfkSet(F, a, K, T.map((t, i) => dnhB(a, t, W[i], { str: [0.64, 0.68, 0.8][i], wt: 10, dnhU: i })), dnhSf(a, { k: 'up', P, o, dn, W, T })); dnhStay(a); dnhLeave(F, a, T[2]);
}
// PULL. She turns her palm up. Your sword goes to it, and you're holding the sword. It takes you flat out of the air, and it doesn't let go of the blade, and then it does
function dnhPullPlan(F, a) {
  const u = a.actor, K = [], P = [[0, u.x, 0]], o = dnhWait(F, a, K), g = sfkOne(a), [w, q] = jgBeat(F, a, DNH_BT.dnhPull), on = o + 0.46, L1 = on + 0.3 + w, L2 = L1 + q + 0.2, X = Math.min(u.x - 74, g.x + 168);
  K.push([o + 0.3, 'pA', 0.28], [on, 'pB', 0.14, 'out'], [L1 - 0.12, 'pC', 0.2 + w], [L1, 'pD', 0.1, 'in'], [L1 + 0.3, 'pE', 0.28], [L2 - 0.12, 'pF', Math.max(0.08, q - 0.24)], [L2, 'pG', 0.11, 'in'], [L2 + 0.36, 'pG', 0], [L2 + 0.9, 'idle', 0.46]); P.push([on, u.x + 5, 0], [L1, u.x - 6, 0, 'in'], [L2 - 0.12, u.x + 6, 0], [L2, u.x - 12, 0, 'in'], [L2 + 0.9, u.x, 0]);
  sfkSet(F, a, K, [dnhB(a, L1, g, { str: 0.72, wt: 9, dnhP: 0 }), dnhB(a, L2, g, { str: 1.42, wt: 15, dnhP: 1 })], dnhSf(a, { k: 'pull', P, o, on, g, X, T: [L1, L2] })); dnhStay(a); dnhLeave(F, a, L2);
}
// FIST. Up over her head. The fingers go in, one after another, and after the last of them you wait
function dnhFistPlan(F, a) {
  const u = a.actor, K = [], P = [[0, u.x, 0]], o = dnhWait(F, a, K), g = sfkOne(a), w = jgBeat(F, a, DNH_BT.dnhFist), up = o + 0.52, go = up + 0.24 + w, T = go + 0.2;
  K.push([o + 0.22, 'fA', 0.2], [up, 'fB', 0.28], [go, 'fC', go - up - 0.04, 'lin'], [T, 'fD', 0.15, 'in'], [T + 0.5, 'fD', 0], [T + 1.0, 'idle', 0.44]); P.push([up, u.x + 10, 0], [go, u.x + 14, 0, 'lin'], [T, u.x - 16, 0, 'in'], [T + 1.0, u.x, 0]);
  sfkSet(F, a, K, [dnhB(a, T, g, { str: 1.95, wt: 16, dnhF: true })], dnhSf(a, { k: 'fist', P, o, up, go, g, T: [T] })); dnhStay(a); dnhLeave(F, a, T);
}
// THE WHOLE DUNE. Everything here is a time in seconds from the start of it:
//   drop  her arm falls off her. run: black comes out of the white sand. blk: the hill goes black. up: it gets up. over: it's over all of you
//   T     four fingers. TF: she shuts her own hand. fall: it's only sand. day: the light's back
function dnhFinPlan(F, a) {
  const u = a.actor; if (u.dnhS == null) u.dnhS = 1; const K = [], P = [[0, u.x, 0]], G = jgBeat(F, a, DNH_BT.dnhFin), W = jgWho(F, a, 4), drop = u.dnhOut ? 0.1 : 0.42, run = 0.95, blk = 2.1, up = 3.9, over = 6.5, T = [over + 0.42 + G[0]]; for (let i = 1; i < 4; i++) T.push(T[i - 1] + G[i]); const TF = T[3] + G[4] + 0.5, fall = TF + 0.62, day = fall + 1.5, R = sfkRow(F);
  for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => W.indexOf(x) !== j); if (i >= 0) W[i] = h; } if (u.dnhOut) { u.dnhOut = 0; u.dnhHits = 0; }
  K.push([drop, 'sA', 0.36], [run, 'sB', 0.4], [blk + 0.4, 'sB', 0], [blk + 1.1, 'sC', 0.6], [up + 0.3, 'sC', 0], [over - 0.2, 'sD', over - up - 0.6]); T.forEach((t, i) => K.push([t - 0.12, 'sD', Math.min(0.3, G[i] * 0.4)], [t, 'sE' + (i & 1), 0.11, 'in'], [t + 0.1, 'sE' + (i & 1), 0])); K.push([T[3] + 0.5, 'sD', 0.34], [TF - 0.16, 'sF', TF - T[3] - 0.7, 'lin'], [TF, 'sG', 0.14, 'in'], [fall + 0.3, 'sG', 0], [day, 'sH', 0.8], [day + 0.9, 'idle', 0.7]);
  const D = (i, str, wt) => ({ str: +str.toFixed(3), wt, big: true, ranged: true, dnhH: i });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], D(i, 0.5, 11))).concat(rfeAll(F, a, TF, Object.assign(D(4, 1.42, 18), { dnhAll: true }))), dnhSf(a, { k: 'fin', fin: true, P, drop, run, blk, up, over, W, T, TF, fall, day, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } })); dnhStay(a); se5Due(F, a.t0 + drop, () => { if (!u.down) fightEmit(F, 'dnhDrop', { unit: u }); }); dnhLeave(F, a, TF + 2.35);
}
const DNH_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }];
const dnhM = (name, plan, o) => Object.assign({ name, who: 'duneshand', ranged: true, delay: 1, camTall: 176, carryAll: true, prep: (F, a) => { plan(F, a); dnhAfter(a); }, lead: [], blows: DNH_B1, tail: [], end: 1.0 }, o);
Object.assign(MOVES, {
  dnhReach: dnhM('Reach', dnhReachPlan, { end: 1.05 }), dnhUp: dnhM('Up', dnhUpPlan, Object.assign({ end: 1.05 }, DNH_ROW)), dnhPull: dnhM('Pull', dnhPullPlan, { end: 1.1 }), dnhFist: dnhM('Fist', dnhFistPlan, { end: 1.15 }),
  dnhFin: dnhM('THE WHOLE DUNE', dnhFinPlan, Object.assign({ delay: 1.3, end: 3.7 }, DNH_ROW)),
});
KITS.duneshand = { name: "The Dune's Hand", art: 'duneshand', elite: true, hp: 3300, stats: { str: 82, mag: 46, def: 18, res: 21, spd: 34, eva: 0 }, stagger: 62, weak: ['water'], resist: ['earth'], immune: ['sleep'], pickY: 60, pulNo: true, trNo: true, hvNo: true, moves: ['dnhReach', 'dnhUp', 'dnhPull', 'dnhFist', 'dnhFin'],
  ai: (F, u) => { const m = u.mem; if (u.hp / u.hpMax <= DNH_LOW && !m.dnhFin) { m.dnhFin = true; return sfkSay(u, 'dnhFin'); } if (!m.n) return sfkSay(u, 'dnhReach'); return sfkPick(F, u, [['dnhReach', 1], ['dnhUp', 1.1], ['dnhPull', 1], ['dnhFist', u.dnhS === 2 ? 1.6 : 0.9]]); } };

// ---------------------------------------------------------------- how long it's away, and how often she's been hit by then
{
  const fh0 = fightHurt; fightHurt = function (F, u) { if (!dnhIs(u) || u.down || !u.dnhOut) return fh0.apply(this, arguments); const hp = u.hp, r = fh0.apply(this, arguments), a = F.act; if (a && a.actor.side === 'hero' && hp > u.hp && u.dnhBy !== a) { u.dnhBy = a; u.dnhHits = (u.dnhHits || 0) + 1; } return r; };
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const r = fu0.apply(this, arguments), a = F.act; if (F.dnhLast === undefined) F.dnhLast = null;
    if (a !== F.dnhLast) { const p = F.dnhLast; F.dnhLast = a; if (p && p.actor && p.actor.side === 'hero') for (const u of F.units) if (dnhIs(u) && !u.down && u.dnhOut && u.dnhAt < p.t0) { if (u.dnhOut <= 1) { if (!(a && a.actor === u)) dnhBack(F, u); } else { u.dnhOut--; fightEmit(F, 'dnhCount', { unit: u, n: u.dnhOut }); } } }
    for (const u of F.units) if (dnhIs(u)) { if (u.dnhS == null) u.dnhS = 1; if (u.broken && !u.dnhBrk && !u.down) { u.dnhBrk = true; dnhBack(F, u, true); } else if (!u.broken) u.dnhBrk = false; } return r;
  };
}
{ const load = () => {
  RFE_KINDS.add('duneshand'); sfkFights('duneshand', "The Dune's Hand", { low: 0.29, x: 492 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['duneshand' + e]) FIGHTS['duneshand' + e] = Object.assign({}, FIGHTS['duneshand' + e], { field: 'lastbeachlate' });
  SFK_DMG.push((F, u) => (dnhIs(u) && u.dnhOut ? DNH_WEAK : 1)); SFK_STAT.push((F, u, add) => { if (!dnhIs(u)) return; add('dnhArm', (u.dnhS == null ? 1 : u.dnhS) + 1); if (u.dnhOut) add('dnhAway', u.dnhOut); });
  SFK_AUTO.push((F, u, id, m, t) => (dnhIs(t) && t.dnhOut ? 5 : 0));          // (this is when to hit her)
  sfkGloss([{ id: 'dnhArm', name: 'Iron Arm', icon: 'dnhArm', short: 'How big it is, 1 to 3. The bigger it is, the harder she hits.', full: 'How big her arm of iron sand is, from 1 to 3. Each size hits harder.' }, { id: 'dnhAway', name: 'Arm Away', icon: 'dnhAway', short: 'She takes half again as much until it comes back.', full: 'After she attacks her arm stays out there, and she takes half again as much. Hit her on two turns while it is away and it comes back smaller. Leave her alone and it comes back bigger.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
