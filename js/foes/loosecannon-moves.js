'use strict';
// THE LOOSE CANNON (area 5 act 1, plan 77 number 3): its moves, its rule, its mind (data and engine only). Drawn in loosecannon.js, effects in loosecannon-fx.js. Names start with lcn.
//
// Two tonnes, four wheels, broken ropes, nobody holding it. It isn't against anybody.
//
// ITS RULE: IT GOES DOWNHILL. It doesn't choose. The deck leans your way and it rolls at your side; the deck leans theirs and it goes through its own friends (LCN_FRIEND of their HP each),
//  or into the rail behind it if it hasn't any (LCN_SELF of its own). A big swell sends it off at once.
//  A hard hit (LCN_HARD of its HP in one blow, or a critical one) or a clean block turns it round. That matters when it's lit: when the deck next moves it goes off, at whatever it's
//  pointing at. Turn it round again and it's pointing at you again. Water or ice on it puts the fuse out, and so does breaking it.
//
//   lcnRoll    Roll        very slowly, and then very fast (1). With the Walrus lying in the way, over the top of him
//   lcnBack    Rebound     and it comes back off your rail (2)
//   lcnLit     It's Lit    a spark off a wheel. Nothing happens yet
//   lcnBang    Bang        that was the deck moving (1, big)
//   lcnBangF   Bang        the same, pointing the other way
//   lcnDown    Wrong Way   down its own end
const LCN_HARD = 0.075, LCN_FRIEND = 0.13, LCN_SELF = 0.07, LCN_SHOT = 0.2, lcnIs = u => !!u && u.kind === 'loosecannon', LCN_RAIL = 604, LCN_OFF = -78;
const LCN_BT = { lcnRoll: [0.05, 0.5, 0.95], lcnBack: [[0.1, 0.52], [0.45, 0.95], [0.8, 0.3]], lcnBang: [0.15, 0.6, 1.1] };
const lcnFriends = (F, u) => F.living('enemy').filter(q => q !== u && !q.off), lcnFace = u => (u.lcnWay < 0 ? 0 : 1);
function lcnTurn(F, u, by) { u.lcnWay = u.lcnWay < 0 ? 1 : -1; fightEmit(F, 'lcnTurn', { unit: u, way: u.lcnWay, by: by || null }); }
function lcnOut(F, u, why) { if (!u.lcnLit) return; u.lcnLit = false; fightEmit(F, 'lcnOut', { unit: u, why }); }
// one of its own side is in the way
function lcnKnock(F, u, o, share, how) { if (!o || o.down) return; const n = Math.max(1, Math.round(o.hpMax * share)); fightEmit(F, 'lcnKnock', { unit: o, by: u, dmg: n, how }); fightHurt(F, o, n); F.stats.dealt += n; }
// (it creeps, and a plank stops it, and it creeps. It never gets as far as being still)
function lcnCreep(u, K, P, w) {
  P.push([0.24, u.x, 0], [0.5, u.x - 9, 0, 'in'], [0.62, u.x - 6, 0, 'out']); K.push([0.24, 'sh', 0.14], [0.5, 'crp', 0.14], [0.6, 'stp', 0.07, 'in']); let t = 0.72, x = u.x - 6;
  for (let n = Math.round(w / 0.42); n > 0; n--) { P.push([t + 0.3, x - 10, 0, 'in'], [t + 0.4, x - 7, 0, 'out']); K.push([t + 0.12, 'crp', 0.12], [t + 0.3, 'crp', 0], [t + 0.38, 'stp', 0.07, 'in']); x -= 7; t += 0.42; }
  K.push([t + 0.14, 'crp', 0.14]); P.push([t, x, 0]); return [t, x];
}
// home from wherever off the left of the stage it has got to: back up between them, slower and slower
const lcnGap = F => { const H = F.living('hero').map(h => h.y); if (H.length < 2) return (H[0] || FIGHT_Y) + 30; H.sort((a, b) => a - b); let y = H[0] - 24, best = -1; for (let i = 1; i < H.length; i++) if (H[i] - H[i - 1] > best) { best = H[i] - H[i - 1]; y = (H[i] + H[i - 1]) / 2 + 2; } return y; };
function lcnRollPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, LCN_BT.lcnRoll), K = [], P = [], [go, x0] = lcnCreep(u, K, P, w), W = F.living('enemy').find(q => q.kind === 'walrus' && q.wlrNear), gy = sfkGy(a, g, 3), T = go + (W ? 0.78 : 0.68), f = lcnFace(u), X = g.x + 46;
  if (W) { const wy = W.y - u.y + 4; P.push([T - 0.34, W.x + 52, wy, 'in'], [T - 0.2, W.x - 8, wy, 'lin', 44], [T, X, gy, 'lin', 4, 26]); K.push([T - 0.34, 'run', 0.2], [T - 0.22, 'upS', 0.1], [T - 0.08, 'air', 0.1], [T, 'bmp', 0.07, 'in']); F.lcnBy = { id: u.id, t0: a.t0 + T - 0.36, t1: a.t0 + T + 1.6 }; }
  else { P.push([T, X, gy, 'in']); K.push([T - 0.26, 'run', 0.26], [T - 0.05, 'run', 0], [T, 'bmp', 0.06, 'in']); }
  const yb = lcnGap(F) - u.y; P.push([T + 0.17, g.x - 40, gy, 'lin'], [T + 0.36, LCN_OFF, gy, 'lin'], [T + 0.62, LCN_OFF, yb, 'lin'], [T + 1.56, u.x, 0, 'out']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 13, str: 1.4, big: true, lcnS: true })], { P, fl: [[0, f]], go, T, ramp: W ? W.id : null, rail: [T + 0.38], past: true, home: { at: 1.56, dur: 0.02 } }); void x0;
}
function lcnBackPlan(F, a) {
  const u = a.actor, [A, B] = jgWho(F, a, 2), G = jgBeat(F, a, LCN_BT.lcnBack), K = [], P = [], [go] = lcnCreep(u, K, P, G[0]), f = lcnFace(u), ya = sfkGy(a, A, 3), yb = sfkGy(a, B, 3), T1 = go + 0.64, R = T1 + 0.36, T2 = R + 0.36 + G[1];
  K.push([T1 - 0.26, 'run', 0.26], [T1 - 0.05, 'run', 0], [T1, 'bmp', 0.06, 'in'], [T1 + 0.14, 'run', 0.1], [R, 'run', 0], [R + 0.06, 'runB', 0.05], [T2 - 0.05, 'runB', 0], [T2, 'bmpB', 0.06, 'in']);
  P.push([T1, A.x + 46, ya, 'in'], [R - 0.03, LCN_OFF, ya, 'lin'], [T2 - 0.34, LCN_OFF, yb, 'lin'], [T2, B.x - 46, yb, 'lin'], [T2 + 0.18, B.x + 44, yb, 'lin'], [T2 + 0.95, u.x, 0, 'out']);
  sfkSet(F, a, K, [sfkB(a, T1, A, { wt: 10, str: 0.85, lcnB: 0 }), sfkB(a, T2, B, { wt: 11, str: 1.0, big: true, lcnB: 1 })], { P, fl: [[0, f]], go, T: T1, rail: [R], T2, B: B.id, past: true, home: { at: 0.96, dur: 0.02 } });
}
function lcnLitPlan(F, a) {
  const u = a.actor, s = u.lcnWay < 0 ? -1 : 1, K = [[0.2, 'sh', 0.16], [0.42, 'crp', 0.18], [0.56, 'stp', 0.07, 'in'], [0.74, 'crp', 0.14], [0.86, 'jlt', 0.06, 'in'], [1.04, 'idle', 0.16], [1.3, 'stl', 0.2], [1.8, 'stl', 0], [2, 'idle', 0.2]];
  a.sf = { P: [[0.24, u.x, 0], [0.54, u.x - 11 * s, 0, 'in'], [0.68, u.x - 7 * s, 0, 'out'], [0.86, u.x + 5 * s, 0, 'in'], [1.1, u.x, 0, 'out']], K, fl: [[0, lcnFace(u)]], lit: 0.86 }; jgLead(a, K); a.move = Object.assign({}, a.move, { end: 1.9 });
  se5Due(F, a.t0 + 0.86, () => { if (u.down || u.broken) return; u.lcnLit = true; u.lcnAt = F.t; fightEmit(F, 'lcnLit', { unit: u }); });
}
function lcnBangPlan(F, a) {
  const u = a.actor, away = a.id === 'lcnBangF'; u.lcnWay = away ? -1 : 1; const s = away ? -1 : 1, w = jgBeat(F, a, LCN_BT.lcnBang), go = 0.62 + w, T = go + 0.1, K = [[0.2, 'sh', 0.16], [0.44, 'aim', 0.2, 'out'], [go - 0.02, 'aim2', Math.max(0.1, go - 0.5), 'lin'], [go + 0.05, 'fir', 0.05, 'out'], [go + 0.1, 'fir', 0]], P = [[go, u.x, 0], [go + 0.1, u.x + 26 * s, 0, 'out', 9], [go + 0.28, u.x + 42 * s, 0, 'out', 0, 5], [go + 0.62, u.x + 46 * s, 0, 'out'], [go + 1.3, u.x, 0]];
  const sf = { P, fl: [[0, lcnFace(u)]], go, T, away, past: true, home: { at: 1.22, dur: 0.02 } }; u.lcnDue = false; if (!away) { const g = sfkOne(a), gy = sfkGy(a, g, 2); for (const q of P) if (q[0] <= go) q[2] = gy * 0.75; else if (q[0] < go + 1) q[2] = gy * 0.75; P.unshift([0.2, u.x, 0]); sfkSet(F, a, K, [sfkB(a, T, g, { wt: 14, str: 1.9, big: true, lcnG: true })], sf); }
  else {
    a.sf = sf; sf.K = K.concat([[go + 0.4, 'stl', 0.2], [go + 1.1, 'stl', 0], [go + 1.4, 'idle', 0.2]]); jgLead(a, sf.K); a.move = Object.assign({}, a.move, { end: go + 1.5 }); const o = lcnFriends(F, u).sort((p, q) => Math.abs(p.x - u.x) - Math.abs(q.x - u.x))[0]; sf.at = o ? o.id : null; if (o) se5Due(F, a.t0 + T, () => lcnKnock(F, u, o, LCN_SHOT, 'shot'));
  }
  se5Due(F, a.t0 + go, () => { u.lcnLit = false; });
}
function lcnDownPlan(F, a) {
  const u = a.actor, L = lcnFriends(F, u).filter(q => q.x > u.x + 8).sort((p, q) => p.x - q.x), K = [[0.2, 'sh', 0.16], [0.46, 'crpB', 0.16], [0.6, 'stpB', 0.08, 'in'], [0.86, 'crpB', 0.14]], P = [[0.22, u.x, 0], [0.5, u.x + 9, 0, 'in'], [0.64, u.x + 6, 0, 'out']], go = 0.72, hits = []; let t = go, x = u.x + 6;
  L.forEach((o, i) => { const X = o.x - 34, T = t + (i ? Math.max(0.1, (X - x) / 420) : 0.3 + (X - x) / 330), y = o.y - u.y + 3; P.push([T, X, Math.abs(y) < 60 ? y : 0, i ? 'lin' : 'in']); K.push([T - 0.04, 'runB', 0.14], [T, 'bmpB', 0.05, 'in'], [T + 0.1, 'runB', 0.08]); hits.push([T, o.id]); se5Due(F, a.t0 + T, () => { if (!u.down) lcnKnock(F, u, o, LCN_FRIEND, 'roll'); }); t = T; x = X; });
  const R = t + (L.length ? Math.max(0.14, (LCN_RAIL - x) / 380) : 0.4 + (LCN_RAIL - x) / 380); P.push([R, LCN_RAIL, P[P.length - 1][2], L.length ? 'lin' : 'in'], [R + 0.16, LCN_RAIL - 16, 0, 'out'], [R + 1.0, u.x, 0]); K.push([R - 0.04, 'runB', 0.1], [R, 'bmpB', 0.05, 'in'], [R + 0.24, 'stl', 0.16], [R + 0.9, 'crp', 0.16], [R + 1.02, 'stp', 0.08, 'in'], [R + 1.24, 'idle', 0.2]);
  a.sf = { P, K, fl: [[0, lcnFace(u)]], go, rail: [R], hits }; jgLead(a, K); a.move = Object.assign({}, a.move, { end: R + 1.3 }); if (!L.length) se5Due(F, a.t0 + R, () => { if (!u.down) lcnKnock(F, u, u, Math.min(LCN_SELF, (u.hp - 1) / u.hpMax), 'rail'); });
}
const LCN_ONE = [{ at: 1.2, input: 'guard', wt: 12, str: 1.2, big: true, keys: [] }];
Object.assign(MOVES, {
  lcnRoll: { name: 'Roll', who: 'loosecannon', ranged: true, delay: 1.1, prep: lcnRollPlan, lead: [], blows: LCN_ONE, tail: [[0.12, 'run', 0.08], [0.6, 'runB', 0], [1.2, 'runB', 0.1], [1.5, 'crp', 0.2], [1.62, 'stp', 0.07, 'in'], [1.9, 'idle', 0.2]], end: 1.95 },
  lcnBack: { name: 'Rebound', who: 'loosecannon', ranged: true, delay: 1.15, spread: 'row', mix: true, wild: true, prep: lcnBackPlan, lead: [], blows: LCN_ONE, tail: [[0.14, 'runB', 0.1], [0.7, 'crpB', 0.3], [1.0, 'stpB', 0.08, 'in'], [1.3, 'idle', 0.2]], end: 1.35 },
  lcnLit: { name: "It's Lit", who: 'loosecannon', ranged: true, delay: 0.95, bare: true, prep: lcnLitPlan, lead: [], blows: [], tail: [], end: 1.9 },
  lcnBang: { name: 'Bang', who: 'loosecannon', ranged: true, delay: 1.0, prep: lcnBangPlan, lead: [], blows: LCN_ONE, tail: [[0.1, 'fir', 0], [0.26, 'stl', 0.14], [0.8, 'stl', 0], [1.2, 'crp', 0.2], [1.3, 'stp', 0.06, 'in'], [1.6, 'idle', 0.2]], end: 1.6 },
  lcnBangF: { name: 'Bang', who: 'loosecannon', ranged: true, delay: 1.0, bare: true, prep: lcnBangPlan, lead: [], blows: [], tail: [], end: 2.4 },
  lcnDown: { name: 'Wrong Way', who: 'loosecannon', ranged: true, delay: 0.95, bare: true, prep: lcnDownPlan, lead: [], blows: [], tail: [], end: 3 },
});
KITS.loosecannon = { name: 'Loose Cannon', art: 'loosecannon', hp: 1750, stats: { str: 76, mag: 20, def: 32, res: 12, spd: 23, eva: 0 }, stagger: 50, weak: ['storm'], resist: ['fire'], pickY: 34, pulNo: true,
  moves: ['lcnRoll', 'lcnBack', 'lcnLit', 'lcnBang', 'lcnBangF', 'lcnDown'],
  lnSwell: (F, u, v) => { u.mem.swell = v; u.next = F.now + 1e-6; },
  ai: (F, u) => {
    const m = u.mem, sw = m.swell; m.swell = 0; if (u.lcnLit) return sfkSay(u, u.lcnWay < 0 ? 'lcnBangF' : 'lcnBang'); if (sw) return sfkSay(u, sw < 0 ? 'lcnRoll' : 'lcnDown'); const k = F.ln && F.ln.on ? lnK(F, u) : 1, lit = sfkAgo(u, 'lcnLit') > 2 ? 0.8 : 0;
    if (k > 0) return sfkPick(F, u, [['lcnRoll', 1.1], ['lcnBack', 1.1], ['lcnLit', lit * 0.6]]); if (k < 0) return sfkPick(F, u, [['lcnDown', 1], ['lcnLit', lit * 1.6]]); return sfkPick(F, u, [['lcnLit', Math.max(0.2, lit * 1.4)], ['lcnBack', 0.4], ['lcnRoll', 0.4]]);
  } };
{
  // it stands nearest to them: whoever else is there is behind it, which is their mistake
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = F.units.find(lcnIs); if (!u) return F; for (const q of F.units) if (lcnIs(q)) q.lcnWay = 1; const E = F.units.filter(q => q.side === 'enemy' && !lcnIs(q) && !q.off && q.kind !== 'swordfish'), o = E.sort((p, q) => p.x - q.x)[0]; if (o && o.x < u.x) { const x = u.x, y = u.y; u.x = o.x; u.y = o.y; o.x = x; o.y = y; if (o.wlrHome) o.wlrHome = { x, y }; } return F; };
  // the deck moves, and if it's lit, that's that
  const ls0 = lnSet; lnSet = function (F, v) { const was = F.roll, r = ls0.apply(this, arguments); if (v !== was) for (const u of F.units) if (lcnIs(u) && u.lcnLit && !u.down && !u.broken) { u.lcnDue = true; u.next = F.now + 1e-6; fightEmit(F, 'lcnDue', { unit: u }); } return r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = lcnIs(u) && b.def && !b.lcnSeen && b.grade; if (his) b.lcnSeen = true; const t0 = !his && u.side === 'hero' && b.grade ? b.tgt || a.target : null, lit0 = t0 && lcnIs(t0) && t0.lcnLit, r = fr0.apply(this, arguments);
    if (his && (b.def.lcnS || b.def.lcnB === 1) && a.sf) {
      const S = a.sf, z = b.L - a.t0, q = se5At(S.P, z), clean = se5Clean(b); if (!clean && !u.down) return r; a.lcnStop = true; const s = b.def.lcnB ? -1 : 1, h = b.tgt || a.target;
      // stopped dead: up on two wheels, round, and down
      if (s > 0) S.P = S.P.filter(p => p[0] <= z + 0.001).concat([[z + 0.08, q.x - 2, q.gy, 'out'], [z + 0.3, q.x + 24, q.gy, 'out', 16], [z + 0.44, q.x + 34, q.gy, 'in', 0], [z + 0.6, q.x + 38, q.gy, 'out'], [z + 1.3, u.x, 0]]); else S.P = S.P.filter(p => p[0] <= z + 0.001).concat([[z + 0.34, h.x + 58, q.gy, 'lin', 0, 58], [z + 0.5, h.x + 74, q.gy, 'out'], [z + 1.3, u.x, 0]]);
      S.rail = (S.rail || []).filter(R => R < z); S.land = z + (s > 0 ? 0.44 : 0.34); S.home = { at: 1.32, dur: 0.02 }; se5Tail(a, b, [[0.07, 'rr', 0.06, 'out'], [0.28, 'rr', 0], [S.land - z, 'lnd', 0.1, 'in'], [S.land - z + 0.2, 'stl', 0.16], [1.2, 'crp', 0.2], [1.34, 'stp', 0.07, 'in'], [1.6, 'idle', 0.2]], 1.65); lcnTurn(F, u, h); return r;
    }
    const e = b.struckU; if (t0 && lcnIs(e) && !e.down && b.dmg > 0 && !b.lcnTk) {
      b.lcnTk = true; const el = b.def.el || a.move.el; if (lit0 && (el === 'water' || el === 'frost')) lcnOut(F, e, 'wet'); if (e.broken) lcnOut(F, e, 'broken');
      if (!a.lcnTurned && !e.broken && (b.dmg >= e.hpMax * LCN_HARD || b.crit)) { a.lcnTurned = true; lcnTurn(F, e, u); }
    } return r;
  };
}
{ const load = () => {
  sfkFights('loosecannon', 'The Loose Cannon', { x: 450 }); for (const e of ['', 'Act']) if (FIGHTS['loosecannon' + e]) FIGHTS['loosecannon' + e] = Object.assign({}, FIGHTS['loosecannon' + e], { field: 'opensea' });
  SFK_STAT.push((F, u, add) => { if (!lcnIs(u)) return; if (u.lcnLit) add('lcnLit'); if (u.lcnWay < 0) add('lcnAway'); });
  // (lit and pointing at us: something heavy, or something wet. Lit and pointing at them: leave it alone)
  SFK_AUTO.push((F, u, id, m, t) => { if (!lcnIs(t) || !t.lcnLit) return 0; const el = m.el || ((m.blows || [])[0] || {}).el, wet = el === 'water' || el === 'frost'; return t.lcnWay < 0 ? -14 - (m.cost || 0) * 10 - (wet ? 30 : 0) : wet ? 40 : 10 + (m.cost || 0) * 8; });
  sfkGloss([{ id: 'lcnLit', name: 'Lit', icon: 'lcnLit', short: 'It goes off the next time the deck moves.', full: 'The fuse is burning. The next time the deck leans another way, the cannon goes off at whatever it is pointing at. A hard hit turns it round, and another one turns it back. Water or ice puts the fuse out.' }, { id: 'lcnAway', name: 'Turned round', icon: 'lcnAway', short: 'It is pointing away from you.', full: 'A hard hit, a critical hit or a clean block turns the cannon round. If it goes off now, it goes off at its own side. Hit it hard again and it will be pointing at you.' }]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
