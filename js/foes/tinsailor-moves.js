'use strict';
// THE TIN SAILOR (area 5 act 3, plan 77 number 19): his moves, his rule, his mind (data and engine only). Drawn in tinsailor.js, effects in tinsailor-fx.js. Names start with tns.
//
// Somebody wound him up a long time ago, and nobody's told him the ship's gone.
//
// HIS RULE: HE RUNS DOWN. u.tnsW is how much spring there is in him, 5 to 0.
//  - He starts the fight wound right up, and goes first. Every turn takes one off it (Topspin takes two), and the less there is the longer it is before his next.
//  - An attack on him with every press clean hits the key, and half of what's left goes. So does any attack at all made in the light (js/foes/beam-moves.js).
//  - Every press clean AND in the light turns him round as well, and his next move goes the wrong way.
//  - At nothing he stops, half way through a step, and everything done to him counts double until his next turn. Then somebody winds him, or if there's nobody he falls over, and that
//    does it.
//
//   tnsPipe    Hornpipe     arms folded, along the row, one kick for every turn left in his spring. The gaps get longer as he slows (1-5, wild)
//   tnsSalute  Salute       up next to somebody. The arm comes up, and stays there, and then it comes down (2)
//   tnsTop     Topspin      wound tight only: arms out, and he lets it all go at once, right through all of you (all)
//   tnsWrong   Wrong Way    he's been turned round. Into his own side, or into the wall (bare)
//   tnsOver    Over He Goes he'd stopped, and there's nobody to wind him (bare)
//   tnsWind    casWind, hobWind: a friend's turn, spent on his key (tnsWindPlan. The puffins have their own way of doing it)
const TNS_FULL = 5, TNS_DOUBLE = 2, TNS_BUMP = 0.07, TNS_LATE = [0.5, 0.5, 0.3, 0.14, 0, 0], tnsIs = u => !!u && u.kind === 'tinsailor';
const TNS_BT = { tnsPipe: [[1, 1.1, 1.3, 1.6], [1.3, 0.86, 1.2, 1.9], [0.9, 1.5, 0.9, 1.5]], tnsSalute: [0.62, 1.2, 0.36, 0.9], tnsTop: [[0.44, 0.7], [0.72, 0.36], [0.56, 0.54]] }, TNS_GAP = [0, 0, 0.9, 0.66, 0.5, 0.4], TNS_AT = { kick: 27, arm: 25, top: 12 };
// the one of his friends who's got nothing better to do: is there somebody here who's stopped and wants winding?
const tnsSlack = (F, u) => F.units.find(q => q !== u && tnsIs(q) && !q.down && !q.off && q.tnsW <= 0 && !q.broken) || null;
function tnsPipePlan(F, a) {
  const u = a.actor, n = clamp(u.tnsW || 1, 1, TNS_FULL), G = jgBeat(F, a, TNS_BT.tnsPipe), who = towWild(F, a, n), K = [], P = [[0.16, u.x, 0]], T = [], L = [], seen = []; for (const h of who) if (!seen.includes(h)) seen.push(h); seen.sort((p, q) => q.x - p.x || p.y - q.y); who.sort((p, q) => seen.indexOf(p) - seen.indexOf(q));          // (along the row, once)
  const slow = 1 + 0.09 * (TNS_FULL - n), g0 = who[0], X0 = g0.x + TNS_AT.kick; let t = 0.16 + Math.max(0.42, (u.x - X0) / 330) * slow; K.push([0.16, 'at', 0.12], [t - 0.06, 'at', 0], [t + 0.1, 'hp0', 0.14]); P.push([t, X0 + 8, sfkGy(a, g0, 2), 'walk']); t += 0.46;
  who.forEach((g, i) => {
    const f = i & 1 ? 'B' : 'A', last = i === n - 1; if (i) { const was = t; t += Math.max(0.36, TNS_GAP[n] * G[i - 1] * (1 + 0.1 * i)) + (who[i - 1] === g ? 0 : 0.14); const d = t - was; if (d > 0.62) K.push([was + 0.24, 'hp0', 0.12], [was + 0.24 + (d - 0.5) * 0.5, i & 1 ? 'hpX' : 'hpY', 0.12], [t - 0.28, 'hp0', 0.14]); else if (d > 0.46) K.push([was + 0.2, 'hp0', 0.1]); }
    const x = g.x + TNS_AT.kick, gy = sfkGy(a, g, 2), W = last && n > 1 ? 'Z' : f; K.push([t - 0.1, 'hu' + W, 0.12, 'out'], [t, 'hk' + W, 0.065, 'in'], [t + 0.1, 'hk' + W + '2', 0.08, 'out']); P.push([t - 0.1, x + 6, gy, null, 0, 5], [t, x, gy, 'in', last && n > 1 ? 5 : 2], [t + 0.12, x + 2, gy, null, 0]); T.push(t); L.push(sfkB(a, t, g, { wt: last ? 5 : 3, str: (last && n > 1 ? 0.62 : 0.42) + 0.07 * (TNS_FULL - n), big: last, tns: 'k', tnsF: f, reach: TNS_AT.kick }));
  });
  K.push([t + 0.42, 'hp0', 0.16]); sfkSet(F, a, K, L, { P, fl: [[0, 1]], T, n }); tnsHome(a, t, 0.5, 'bow');
}
// back to where he stands, on foot, and heels together. at: how long after the last of it he sets off
function tnsHome(a, T, at, pose) {
  const u = a.actor, S = a.sf, q = S.P[S.P.length - 1], w = 1 + 0.12 * (TNS_FULL - clamp(u.tnsW, 0, 5)), d = Math.max(0.3, Math.abs(u.x - q[1]) / 300) * w; S.P.push([T + at, q[1], q[2]], [T + at + d, u.x, 0, 'walk']); S.fl.push([T + at + 0.02, 0], [T + at + d + 0.02, 1]); S.home = { at: 9, dur: 1 }; S.past = true; S.hm = [at, at + d];
  a.move = Object.assign({}, a.move, { tail: [[0.14, S.end0 || 'hp0', 0.12], [at - 0.06, S.end0 || 'hp0', 0], [at + 0.06, 'at', 0.12], [at + d, 'at', 0], [at + d + 0.14, pose || 'at', 0.12], [at + d + 0.36, 'idle', 0.2]], end: at + d + 0.4 });
}
function tnsSalutePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, TNS_BT.tnsSalute), n = clamp(u.tnsW || 1, 1, 5), slow = 1 + 0.1 * (TNS_FULL - n), X = g.x + TNS_AT.arm, gy = sfkGy(a, g, 2), t0 = 0.16 + Math.max(0.42, (u.x - X) / 330) * slow, T1 = t0 + 0.62 + 0.04 * (5 - n), T2 = T1 + 0.42 + w * slow, K = [[0.16, 'at', 0.12], [t0, 'at', 0], [t0 + 0.12, 'at2', 0.1, 'out'], [T1 - 0.26, 'suA', 0.2, 'out'], [T1 - 0.1, 'suA2', 0.16], [T1, 'suB', 0.07, 'in'], [T1 + 0.1, 'suC', 0.08, 'out'], [T1 + 0.2, 'suC2', 0.08]];
  if (T2 - T1 > 0.95) K.push([T1 + 0.24 + (T2 - T1 - 0.5) * 0.5, 'suC', 0.12], [T2 - 0.34, 'suC2', 0.14]); K.push([T2 - 0.08, 'sdA', 0.18, 'out'], [T2, 'sdB', 0.065, 'in'], [T2 + 0.09, 'sdC', 0.08, 'out']);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 6, str: 0.58, tns: 'u', reach: TNS_AT.arm }), sfkB(a, T2, g, { wt: 9, str: 0.8, big: true, tns: 'd', reach: TNS_AT.arm })], { P: [[0.16, u.x, 0], [t0, X + 6, gy, 'walk'], [T1 - 0.1, X + 7, gy], [T1, X, gy, 'in'], [T2 - 0.08, X + 6, gy, 'out'], [T2, X, gy, 'in'], [T2 + 0.1, X + 1, gy]], fl: [[0, 1]], T1, T2, end0: 'sdC' }); tnsHome(a, T2, 0.44, 'at');
}
function tnsTopPlan(F, a) {
  const u = a.actor, H = F.living('hero').slice().sort((p, q) => q.x - p.x || p.y - q.y), one = H.length === 1, G = jgBeat(F, a, TNS_BT.tnsTop), Q = one ? [H[0], H[0]] : H, t0 = 1.5, T = [], P = [[0.3, u.x, 0], [0.86, u.x + 5, 0], [1.02, u.x + 2, 0, null, 0, 6]]; let t = t0; Q.forEach((g, i) => { if (i) t += one ? G[0] + 0.5 : G[(i - 1) % 2]; T.push(t); });
  // one line through all of them; on the way it leans over, first one way and then the other, the way a top does. On your own it goes by, thinks about it, and comes back
  Q.forEach((g, i) => { const gy = sfkGy(a, g, 3), back = one && i; P.push([T[i], g.x + (back ? -TNS_AT.top : TNS_AT.top), gy, i ? 'lin' : 'in']); if (one && !i) P.push([T[0] + 0.26, g.x - 74, gy + 10, 'out'], [T[0] + 0.26 + (T[1] - T[0] - 0.26) * 0.45, g.x - 78, gy + 3]); });
  const e = T[T.length - 1], l = Q[Q.length - 1], xe = one ? l.x + 84 : Math.max(24, l.x - 66), ye = sfkGy(a, l, 3), K = [[0.3, 'tpA', 0.24, 'out'], [0.62, 'tpA2', 0.3], [0.86, 'tpA3', 0.22], [1.02, 'tpB', 0.12, 'in'], [e + 0.2, 'tpB', 0]]; P.push([e + 0.34, xe, ye, 'out'], [e + 0.62, xe - (one ? -6 : 4), 22], [e + 1.36, u.x + 6, 6, null], [e + 1.5, u.x, 0]);
  sfkSet(F, a, K, Q.map((g, i) => sfkB(a, T[i], g, { wt: 7, str: one ? 0.7 : 0.92, big: true, tns: 't', tnsI: i })), { P, fl: [[0, 1]], T, spin: [0.94, e + 1.34], end: e + 1.5, past: true, home: { at: 9, dur: 1 } });
  a.move = Object.assign({}, a.move, { tail: [[0.7, 'tpB', 0], [1.3, 'tpC', 0.5], [1.52, 'dz', 0.16], [1.86, 'dz2', 0.24], [2.2, 'dz', 0.24], [2.5, 'idle', 0.24]], end: 2.4 });
}
// off he goes. There's a wall over there, or there's a friend
// a move with no blow in it is as long as it says before its plan is made: this says it again after
const tnsEnds = (F, a, end) => { a.move = Object.assign({}, a.move, { end }); se5Due(F, a.t0 + 0.02, () => { a.endT = a.t0 + end; }); };
function tnsWrongPlan(F, a) {
  const u = a.actor, m = F.living('enemy').find(q => q !== u && !q.off && q.x > u.x - 20) || null, X = m ? m.x - 30 : 712, gy = m ? m.y - u.y + 1 : 0, T = 0.7 + Math.max(0.3, Math.abs(X - u.x) / (m ? 190 : 260)), K = [[0.2, 'at', 0.14], [T - 0.3, 'at', 0], [T - 0.1, 'huZ', 0.14, 'out'], [T, 'hkZ', 0.07, 'in'], [T + 0.14, 'hurt', 0.08, 'out'], [T + 0.5, 'hurt', 0], [T + 0.74, 'dz', 0.2], [T + 1.0, 'dz2', 0.24], ...(m ? [[T + 1.3, 'at', 0.2], [T + 2.0, 'at', 0], [T + 2.2, 'idle', 0.2]] : [[T + 1.3, 'dz', 0.2], [T + 1.7, 'dz2', 0.36], [T + 2.1, 'dz', 0.36], [T + 2.4, 'at', 0.2], [T + 2.6, 'idle', 0.2]])], back = T + (m ? 1.3 : 0.9) + Math.max(0.3, Math.abs(X - 14 - u.x) / (m ? 220 : 170));
  a.sf = { P: [[0.3, u.x, 0], [T - 0.1, X - 6, gy, 'walk'], [T, X, gy, 'in'], [T + 0.24, X - 14, gy, 'out', 0, 8], [T + (m ? 1.3 : 0.9), X - 14, gy], [back, u.x, 0, 'walk']], fl: [[0, 0], [T + (m ? 1.06 : 0.7), 1]], K, T, mate: m ? m.id : null, home: { at: 9, dur: 1 } }; jgLead(a, K); tnsEnds(F, a, Math.max(T + 2.24, back + (m ? 0.3 : 0.5)));
  se5Due(F, a.t0 + T, () => { u.tnsTurned = 0; const q = m && !m.down ? m : u, d = Math.min(q.hp - 1, Math.max(1, Math.round(q.hpMax * TNS_BUMP))); if (d > 0) { fightHurt(F, q, d); F.stats.dealt += d; } fightEmit(F, 'tnsBump', { unit: q, by: u, dmg: Math.max(0, d) }); });
}
function tnsOverPlan(F, a) {
  const u = a.actor, T = 1.24, K = [[0.4, 'stp', 0.2], [0.5, 'fo1', 0.1], [T, 'fo2', 0.72, 'in'], [T + 0.12, 'fo2', 0], [T + 0.22, 'fo3', 0.08], [T + 0.62, 'fo3', 0], [T + 0.84, 'fo4', 0.2, 'out'], [T + 1.0, 'at', 0.12], [T + 1.3, 'bow', 0.16], [T + 1.56, 'idle', 0.2]]; a.sf = { P: [[0, u.x, 0], [T, u.x + 6, 0], [T + 0.62, u.x + 9, 0], [T + 0.84, u.x, 0, null, 0, 20]], fl: [[0, 1]], K, T, over: true, home: { at: 9, dur: 1 } }; jgLead(a, K); tnsEnds(F, a, T + 1.6);
  se5Due(F, a.t0 + T + 0.2, () => { if (u.down) return; u.tnsW = 4; fightEmit(F, 'tnsWound', { unit: u, by: null }); });
}
// a friend sees to it: over behind him, three good turns, and back. m: whoever's doing it (their poses wdA and wdB have both hands out in front of them, at the key)
const TNS_CRANK = [0, 0.42, 0.8], TNS_KEYX = 34;
function tnsWindPlan(F, a) {
  const u = a.actor, s = tnsSlack(F, u) || F.units.find(q => tnsIs(q) && !q.down), X = (s ? s.x : u.x) + TNS_KEYX, gy = (s ? s.y - u.y : 0) - 1, t = 0.3 + Math.max(0.3, Math.hypot(X - u.x, gy) / 190), T = TNS_CRANK.map(x => t + 0.24 + x), e = T[2] + 0.34, K = [[0.2, 'idle', 0.1], [t, 'wdA', 0.2]]; T.forEach(x => K.push([x, 'wdA', 0.1], [x + 0.26, 'wdB', 0.2, 'out'])); K.push([e + 0.1, 'wdA', 0.12]); const b = e + 0.2 + Math.max(0.3, Math.hypot(X - u.x, gy) / 190); K.push([b, 'idle', 0.3]);
  a.sf = { P: [[0.2, u.x, 0], [t, X, gy, 'walk'], [e + 0.2, X, gy], [b, u.x, 0, 'walk']], fl: [[0, X > u.x ? 0 : 1], [t - 0.06, 1], [e + 0.24, X > u.x ? 1 : 0], [b, 1]], K, wind: s ? s.id : -1, T, home: { at: 9, dur: 1 } }; jgLead(a, K); tnsEnds(F, a, b + 0.3);
  se5Due(F, a.t0 + e, () => { if (!s || s.down || u.down) return; s.tnsW = TNS_FULL; fightEmit(F, 'tnsWound', { unit: s, by: u }); });
}
const tnsM = (name, prep, o) => Object.assign({ name, who: 'tinsailor', ranged: true, delay: 1, camTall: 96, prep, lead: [], blows: [{ at: 2, input: 'guard', wt: 6, str: 0.7, big: true, keys: [] }], tail: [], end: 1.2 }, o);
Object.assign(MOVES, {
  tnsPipe: tnsM('Hornpipe', tnsPipePlan, { spread: 'row', mix: true, wild: true, walks: true }), tnsSalute: tnsM('Salute', tnsSalutePlan, { walks: true }), tnsTop: tnsM('Topspin', tnsTopPlan, { spread: 'row', mix: true, delay: 1.1, noHop: () => true }),
  tnsWrong: tnsM('Wrong Way', tnsWrongPlan, { bare: true, blows: [], end: 3, delay: 0.9 }), tnsOver: tnsM('Over He Goes', tnsOverPlan, { bare: true, blows: [], end: 3, delay: 0.6 }),
});
KITS.tinsailor = { name: 'Tin Sailor', art: 'tinsailor', hp: 1560, stats: { str: 74, mag: 16, def: 24, res: 12, spd: 33, eva: 0 }, stagger: 38, weak: ['storm'], resist: ['earth'], pickY: 40, moves: ['tnsPipe', 'tnsSalute', 'tnsTop', 'tnsWrong', 'tnsOver'],
  // hit him in the light, and it's the key you've hit: that's in fightEndAction below, with the rest of it
  ai: (F, u) => { const m = u.mem, W = u.tnsW; if (W <= 0) return sfkSay(u, 'tnsOver'); if (u.tnsTurned) return sfkSay(u, 'tnsWrong'); if (!m.n) return sfkSay(u, 'tnsPipe'); return sfkPick(F, u, [['tnsPipe', 1.2], ['tnsSalute', 1], ['tnsTop', W >= 4 && sfkAgo(u, 'tnsTop') > 2 ? 1.3 : 0]]); } };
// so much less in the spring. At nothing he stops where he is
function tnsSpend(F, u, n) {
  if (u.down || u.tnsW <= 0) return; u.tnsW = Math.max(0, u.tnsW - n); if (u.tnsW > 0) return; u.tnsTurned = 0; u.next = Math.max(u.next, F.now + (100 / u.spd) * 0.85); fightEmit(F, 'tnsStop', { unit: u });
}
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (tnsIs(u)) { u.tnsW = TNS_FULL; u.tnsTurned = 0; const O = F.units.filter(q => q !== u && !q.off).map(q => q.next); if (O.length && !F.units.some(q => q !== u && tnsIs(q))) u.next = Math.min(u.next, Math.min(...O) - 0.01); } return F; };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, lit = a && typeof bmLit === 'function' && bmLit(F, a.actor), r = en0.apply(this, arguments); if (!a) return r; const u = a.actor;
    if (tnsIs(u) && !u.down) { if (a.id === 'tnsPipe' || a.id === 'tnsSalute') tnsSpend(F, u, 1); else if (a.id === 'tnsTop') tnsSpend(F, u, 2); if (u.next > F.now && a.id !== 'tnsOver') u.next += (100 / u.spd) * TNS_LATE[clamp(u.tnsW, 0, 5)]; return r; }
    // the key
    if (u.side === 'hero' && a.move && !a.move.ally && a.blows.length) for (const q of F.units) if (tnsIs(q) && !q.down && q.tnsW > 0 && a.blows.some(b => b.dmg > 0 && (a.move.all || (b.def && b.def.all) || (b.tgt || a.target) === q))) { const P = fightPresses(a), all = P.length > 0 && P.every(b => b.grade === 'clean'); if (!all && !lit) continue; const was = q.tnsW; if (all && lit && !q.broken) q.tnsTurned = 1; fightEmit(F, 'tnsKey', { unit: q, by: u, n: Math.ceil(was / 2), lit, turn: !!q.tnsTurned }); tnsSpend(F, q, Math.ceil(was / 2)); }
    return r;
  };
}
{ const load = () => {
  sfkFights('tinsailor', 'The Tin Sailor', { low: 0.3, x: 456 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['tinsailor' + e]) FIGHTS['tinsailor' + e].field = 'towerstair'; if (FIGHTS.tinsailorAct) FIGHTS.tinsailorLit = Object.assign({}, FIGHTS.tinsailorAct, { bmAt: 1 });
  SFK_STAT.push((F, u, add) => { if (!tnsIs(u)) return; if (u.tnsW > 0) add('tnsSpring', { n: u.tnsW }); else add('tnsStop'); if (u.tnsTurned) add('tnsTurned'); });
  SFK_DMG.push((F, u) => (tnsIs(u) && u.tnsW <= 0 ? TNS_DOUBLE : 1)); SFK_AUTO.push((F, u, id, m, t) => (tnsIs(t) && t.tnsW <= 0 ? 16 : 0));
  sfkGloss([
    { id: 'tnsSpring', name: 'Wound Up', icon: 'tnsSpring', short: 'How many turns are left in his spring. Hit him with every press clean to take half of them off.', full: 'The Tin Sailor runs on a spring. The number is how much is left. It goes down by 1 each turn he takes, and he gets slower and kicks fewer times. Attack him with every press clean, or attack him in the light, and you hit the key: half of his spring goes. Do both at once and he also turns the wrong way round. At 0 he stops.' },
    { id: 'tnsStop', name: 'Run Down', icon: 'tnsStop', short: 'He has stopped. Everything you do to him counts double.', full: 'The Tin Sailor has run down. Until his next turn, everything you do to him does double damage. Then a friend winds him up. If he has no friends left he falls over, and that winds him up as well.' },
    { id: 'tnsTurned', name: 'Turned Round', icon: 'tnsTurned', short: 'His next move goes the wrong way.', full: 'The Tin Sailor is facing the wrong way. On his next turn he walks into his own side, or into a wall, and hurts whoever he walks into.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
