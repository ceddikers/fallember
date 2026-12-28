'use strict';
// THE RINGER (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). His rules and moves: data and engine only, this runs in Node. Names of his own start with rgr.
//
// A gray man with a whole tree on a rope, the kind you ring a temple bell with. There's no bell. He hits the empty air, and for as long as it sounds there's one there.
//
// HIS RULE: IT'S STILL RINGING (u.rgrN: how many he's rung on top of each other, up to RGR_MAX).
//  - One, Under It and Two of Them leave it ringing when his turn's over, and you can see what there is of it. The next time he rings it there's a beat more in it for each;
//  - hit him with anything that costs 2 Focus or more while it's ringing (or an ultimate) and it stops. He's lost it (u.rgrOut), and that's his next turn gone: rgrLost;
//  - The Beam's just the beam. While he does that the last one dies away by itself.
//
//   rgrOne     One            there's a bell there, and the beats come out of the bottom of it, slower and slower     3 (up to 5), wild
//   rgrUnder   Under It       it's there over somebody, and it's dark in there                                        2 (up to 4)
//   rgrBeam    The Beam       he just hits you with it                                                                1 heavy. Three waits
//   rgrTwo     Two of Them    one high and one low, each with a beat of its own                                       4, wild
//   rgrLost    (he listens)   he's lost his turn
//   rgrSky     THE SKY        (once, under 30%)                                                                       5 on everyone, slower and slower, and then one more
const RGR_LOW = 0.3, RGR_MAX = 2, rgrIs = u => !!u && u.kind === 'ringer', rgrIt = F => F && F.units.find(rgrIs), RGR_RINGS = { rgrOne: 1, rgrUnder: 1, rgrTwo: 1 };
// before the first beat, and from each to the next. They always get further apart
const RGR_BT = {
  rgrOne: [[0.62, 0.45, 0.65, 0.9, 1.15], [0.5, 0.62, 0.86, 1.1, 1.3], [0.9, 0.38, 0.8, 1.0, 1.2]], rgrUnder: [[0.72, 0.8, 1.05, 1.3], [0.52, 1.25, 0.9, 1.2], [1.05, 0.56, 0.95, 1.3]], rgrBeam: [0.2, 0.58, 1.02],
  // which of the two (0 high, 1 low), and how long after he's hit the low one
  rgrTwo: [[[0, 0.55], [1, 0.95], [0, 1.4], [1, 2.2]], [[1, 0.6], [0, 1.0], [0, 1.45], [1, 1.95]], [[0, 0.5], [0, 0.9], [1, 1.5], [1, 2.5]]],
  // the last number: how long you think it's over for
  rgrSky: [[0.1, 0.5, 0.66, 0.86, 1.12, 2.5], [0.34, 0.62, 0.62, 1.0, 1.0, 3.0], [0, 0.72, 0.5, 0.8, 1.3, 2.1]],
};
const RGR_ROW = { spread: 'row', mix: true, wild: true, carryAll: true };
// where the end of the beam is from where his feet are when it lands, for each way of swinging it, and where the two bells of Two of Them are struck from
const RGR_AT = { tO: [111, 169], uT: [108, 129], bT: [136, 30], uK: [89, 161], rK: [-66, 158], tD: [150, 97] };
const rgrB = (a, T, h, def) => sfkB(a, T, h, Object.assign({ wt: 10, big: true, ranged: true }, def)), rgrMore = u => Math.min(RGR_MAX, u.rgrN || 0);
// what comes after the last hit is hung on the last hit
function rgrAfter(a) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]] }); }

// ONE. TS: he's hit it. T: when each beat gets to somebody
function rgrOnePlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, RGR_BT.rgrOne), n = 3 + rgrMore(u), W = jgWho(F, a, n), x = u.x - 22, TS = 1.36, T = [TS + B[0]]; for (let i = 1; i < n; i++) T.push(T[i - 1] + B[i]); const Z = T[n - 1];
  const K = [[0.01, 'idle', 0], [0.24, 'cS', 0.2], [0.5, 'cA', 0.24], [0.78, 'wB', 0.24], [1.2, 'wO', 0.38, 'out'], [TS, 'tO', 0.12, 'in'], [TS + 0.08, 'tO', 0], [TS + 0.27, 'tL', 0.17, 'in'], [TS + 0.62, 'hO', 0.34], [Z + 0.1, 'hO', 0], [Z + 0.5, 'rB', 0.36], [Z + 1.0, 'idle', 0.46]];
  sfkSet(F, a, K, T.map((t, i) => rgrB(a, t, W[i], { str: [0.76, 0.7, 0.64, 0.6, 0.56][i], wt: 12 - i, rgrI: i, rgrM: 'one' })), { m: 'one', TS, T, W, n, hx: x - RGR_AT.tO[0], hy: u.y - RGR_AT.tO[1], P: [[0, u.x, 0], [0.24, u.x, 0, 'lin'], [0.74, u.x + 4, 0, 'io'], [1.2, u.x + 10, 0, 'out', 0], [TS, x, 0, 'in', 16], [TS + 0.08, x, 0, 'lin', 17], [TS + 0.27, x - 3, 0, 'in', 0], [Z + 0.3, x - 3, 0, 'lin', 0], [Z + 0.95, u.x, 0, 'io', 0]], past: true, fl: [[0, 1]], home: { at: 9, dur: 0.1 } });
}
// UNDER IT. The bell's over one of you: cx, cy where its edge stands round them
function rgrUnderPlan(F, a) {
  const u = a.actor, g = sfkOne(a), B = jgBeat(F, a, RGR_BT.rgrUnder), n = 2 + rgrMore(u), gy = sfkGy(a, g, 3), x = g.x + 72 + RGR_AT.uT[0], TS = 1.5, T = [TS + B[0]]; for (let i = 1; i < n; i++) T.push(T[i - 1] + B[i]); const Z = T[n - 1], far = Math.min(1, Math.abs(u.x - x) / 110);
  const K = [[0.01, 'idle', 0], [0.2, 'cS', 0.18], [0.36, 'cA', 0.14], [0.54, 'cB', 0.16], [0.72, 'cA', 0.16], [0.92, 'cS', 0.16], [1.3, 'uW', 0.34, 'out'], [TS, 'uT', 0.11, 'in'], [TS + 0.08, 'uT', 0], [TS + 0.44, 'uH', 0.3], [Z + 0.06, 'uH', 0], [Z + 0.42, 'cS', 0.32], [Z + 0.6, 'cB', 0.16], [Z + 0.8, 'cA', 0.18], [Z + 1.02, 'cS', 0.2], [Z + 1.4, 'idle', 0.34]];
  sfkSet(F, a, K, T.map((t, i) => rgrB(a, t, g, { str: [0.86, 1.0, 0.8, 0.7][i], wt: 12, rgrI: i, rgrM: 'under' })), { m: 'under', TS, T, n, g, cx: g.x, cy: g.y + 7, hx: x - RGR_AT.uT[0], hy: g.y + 3 - RGR_AT.uT[1], far, P: [[0, u.x, 0], [0.24, u.x, 0, 'lin'], [0.94, x + 6, gy, 'io'], [1.3, x + 8, gy, 'out'], [TS, x, gy, 'in'], [Z + 0.3, x, gy, 'lin'], [Z + 1.04, u.x, 0, 'io']], past: true, fl: [[0, 1]], home: { at: 9, dur: 0.1 } });
}
// THE BEAM. In him, low, with all of it behind him
function rgrBeamPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, RGR_BT.rgrBeam), gy = sfkGy(a, g, 3), x = g.x + RGR_AT.bT[0] - 8, st = x + 62, go = 1.36 + w, T = go + 0.17, K = [[0.01, 'idle', 0], [0.26, 'rB', 0.24], [0.4, 'bA', 0.13], [0.56, 'bB', 0.15], [0.72, 'bA', 0.15], [0.88, 'bB', 0.15], [1.06, 'bS', 0.17], [1.32, 'bW', 0.26, 'out'], [go, 'bX', Math.max(0.05, w), 'io'], [T, 'bT', 0.15, 'in'], [T + 0.13, 'bT', 0], [T + 0.42, 'bH', 0.26], [T + 0.62, 'cS', 0.2], [T + 0.8, 'cB', 0.17], [T + 1.0, 'cA', 0.18], [T + 1.2, 'cS', 0.18], [T + 1.56, 'idle', 0.32]];
  sfkSet(F, a, K, [rgrB(a, T, g, { str: 1.75, wt: 19, rgrI: 0, rgrM: 'beam' })], { m: 'beam', g, go, T: [T], st, P: [[0, u.x, 0], [0.3, u.x, 0, 'lin'], [1.04, st, gy, 'io'], [1.32, st + 7, gy, 'out'], [go, st + 11, gy, 'io'], [T, x, gy, 'in'], [T + 0.16, x, gy, 'lin'], [T + 0.46, x + 16, gy, 'out'], [T + 1.24, u.x, 0, 'io']], past: true, fl: [[0, 1]], home: { at: 9, dur: 0.1 } });
}
// TWO OF THEM. S1: the low one, with all of him. S2: it comes back off it, and the other end rings the high one, behind him. L: [which, when, who]
function rgrTwoPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, RGR_BT.rgrTwo), W = jgWho(F, a, 4), x = u.x - 62, x2 = x + 8, S1 = 1.36, S2 = 2.12, L = B.map(([k, t], i) => [k, S2 + t, W[i]]), T = L.map(q => q[1]), Z = T[3];
  const K = [[0.01, 'idle', 0], [0.24, 'cS', 0.2], [0.44, 'cA', 0.18], [0.64, 'cB', 0.18], [0.84, 'cA', 0.17], [1.2, 'wO', 0.34, 'out'], [S1, 'tO', 0.12, 'in'], [S1 + 0.07, 'tO', 0], [S1 + 0.25, 'tL', 0.17, 'in'], [S2 - 0.17, 'rW', 0.32, 'io'], [S2, 'rK', 0.15, 'in'], [S2 + 0.08, 'rK', 0], [S2 + 0.46, 'rH', 0.34], [Z + 0.1, 'rH', 0], [Z + 0.44, 'cS', 0.32], [Z + 0.62, 'cB', 0.16], [Z + 0.8, 'cA', 0.17], [Z + 1.0, 'cS', 0.18], [Z + 1.36, 'idle', 0.34]];
  sfkSet(F, a, K, L.map(([k, t, h], i) => rgrB(a, t, h, { str: k ? 0.74 : 0.56, wt: k ? 13 : 9, rgrI: i, rgrM: 'two', rgrW: k })), { m: 'two', S1, S2, L, T, W, h1: [x - RGR_AT.tO[0], u.y - RGR_AT.tO[1]], h2: [x2 - RGR_AT.rK[0], u.y - RGR_AT.rK[1]], P: [[0, u.x, 0], [0.26, u.x, 0, 'lin'], [0.86, x + 20, 0, 'io'], [1.2, x + 32, 0, 'out', 0], [S1, x, 0, 'in', 16], [S1 + 0.07, x, 0, 'lin', 17], [S1 + 0.25, x - 2, 0, 'in', 0], [S2 - 0.17, x - 6, 0, 'io', 0], [S2, x2, 0, 'in', 0], [Z + 0.3, x2, 0, 'lin'], [Z + 1.02, u.x, 0, 'io']], past: true, fl: [[0, 1]], home: { at: 9, dur: 0.1 } });
}
// THE SKY. Everything here is a time in seconds from the start of it:
//   up: he's at the top. s1 s2 s3: he swings at nothing. TS: he hits it. T: the beats, from the top of the picture to the bottom. sw: it's still swinging, and it turns round. TF: that's the edge of it. day: it's gone
const RGR_TOP = [512, -86];
function rgrSkyPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, RGR_BT.rgrSky), [X, Y] = RGR_TOP, up = 1.9, s1 = 2.66, s2 = 3.56, TS = 5.3, T = [TS + 1.5 + B[0]]; for (let i = 1; i < 5; i++) T.push(T[i - 1] + B[i]); const T5 = T[4], TF = T5 + B[5], day = TF + 0.95, end = TF + 2.7;
  const K = [[0.01, 'idle', 0], [0.26, 'cS', 0.24], [0.46, 'cA', 0.18], [0.72, 'cB', 0.24], [0.98, 'cA', 0.24], [1.24, 'cB', 0.24], [1.5, 'cA', 0.24], [1.76, 'cS', 0.24], [2.06, 'sA', 0.28], [2.44, 'wB', 0.34, 'out'], [s1, 'rB', 0.2, 'in'], [s1 + 0.12, 'hB', 0.12, 'out'], [s2 - 0.26, 'wC', 0.5, 'io'], [s2, 'tB', 0.2, 'in'], [s2 + 0.2, 'hB', 0.2, 'out'], [4.44, 'wD', 0.66, 'io'], [TS - 0.13, 'wE', 0.7, 'lin'], [TS, 'tD', 0.13, 'in'], [TS + 0.12, 'tD', 0], [TS + 0.7, 'hD', 0.5], [T[0] - 0.1, 'hD', 0], [T[1], 'hB', 0.4], [T5 + 0.3, 'hB', 0], [T5 + 0.8, 'rB', 0.42], [T5 + 1.3, 'cS', 0.44], [TF + 1.6, 'cS', 0]];
  sfkSet(F, a, K, [].concat(...T.map((t, i) => rfeAll(F, a, t, { str: [0.32, 0.29, 0.26, 0.24, 0.22][i], wt: 9 - i, big: true, ranged: true, rgrI: i, rgrM: 'sky' })), rfeAll(F, a, TF, { str: 1.0, wt: 19, big: true, ranged: true, rgrI: 5, rgrM: 'sky', rgrEnd: 1 })), { m: 'sky', fin: true, up, s1, s2, TS, T, sw: T5 + 0.5, TF, day, end, hx: X - RGR_AT.tD[0], hy: u.y + Y - RGR_AT.tD[1], R0: sfkRow(F), P: [[0, u.x, 0], [0.3, u.x, 0, 'lin'], [up, X, Y, 'io'], [2.44, X + 5, Y, 'io'], [s1, X, Y, 'in'], [s2 - 0.26, X + 8, Y, 'io'], [s2, X - 2, Y, 'in'], [4.44, X + 12, Y, 'io'], [TS - 0.13, X + 15, Y, 'lin'], [TS, X, Y, 'in'], [TF + 1.5, X, Y, 'lin']], past: true, fl: [[0, 1]], home: { at: TF + 1.5, dur: 1.0 } });
  a.move = Object.assign({}, a.move, { end: end - TF });
}
// HE'S LOST IT. He stands the beam on its end, knocks on the ground with it, and puts his ear to it
function rgrLostPlan(F, a) { const u = a.actor; a.sf = { m: 'lost', W: [], T: [], P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 } }; se5Due(F, a.t0 + 1.3, () => { u.rgrOut = false; }); }
const RGR_B1 = [{ at: 1.6, input: 'guard', wt: 10, str: 1, big: true, keys: [] }];
// (he rings it from where he is: if somebody falls first, the beat goes to somebody else and he stays)
const rgrM = (name, plan, o) => Object.assign({ name, who: 'ringer', ranged: true, delay: 1, camTall: 176, carryAll: true, prep: (F, a) => { plan(F, a); if (a.sf.m !== 'beam') for (const b of a.blows) b.sfkFor = null; rgrAfter(a); }, lead: [], blows: RGR_B1, tail: [], end: 1.3 }, o);
Object.assign(MOVES, {
  rgrOne: rgrM('One', rgrOnePlan, RGR_ROW), rgrUnder: rgrM('Under It', rgrUnderPlan, { end: 1.7 }), rgrBeam: rgrM('The Beam', rgrBeamPlan, { end: 1.8 }), rgrTwo: rgrM('Two of Them', rgrTwoPlan, Object.assign({ end: 1.6 }, RGR_ROW)),
  rgrLost: { name: 'He Listens', who: 'ringer', bare: true, noCounter: true, ranged: true, delay: 0.8, camTall: 196, prep: rgrLostPlan, lead: [[0.05, 'lo', 0], [0.5, 'lk', 0.4], [0.62, 'li', 0.1, 'in'], [0.98, 'li', 0], [1.16, 'lk', 0.16], [1.26, 'li', 0.09, 'in'], [1.72, 'ln', 0.34], [2.3, 'ln', 0], [2.7, 'idle', 0.4]], blows: [], tail: [], end: 2.75 },
  rgrSky: rgrM('THE SKY', rgrSkyPlan, Object.assign({}, RGR_ROW, { delay: 1.2, end: 2.7 })),
});
KITS.ringer = { name: 'The Ringer', art: 'ringer', elite: true, hp: 3300, stats: { str: 82, mag: 34, def: 17, res: 14, spd: 45, eva: 0 }, stagger: 62, weak: ['frost'], resist: ['wind'], immune: ['sleep'], pickY: 60, moves: ['rgrOne', 'rgrUnder', 'rgrBeam', 'rgrTwo', 'rgrLost', 'rgrSky'],
  ai: (F, u) => { const m = u.mem; if (u.rgrOut) return sfkSay(u, 'rgrLost'); if (u.hp / u.hpMax <= RGR_LOW && !m.rgrSky) { m.rgrSky = true; return sfkSay(u, 'rgrSky'); } if (!m.n) return sfkSay(u, 'rgrOne'); if (m.last === 'rgrLost') return sfkSay(u, 'rgrBeam'); return sfkPick(F, u, [['rgrOne', 1.15], ['rgrUnder', 1.1], ['rgrTwo', F.living('hero').length > 1 ? 1.1 : 0.7], ['rgrBeam', 0.7]]); } };

{
  const quiet = (F, u, out) => { if (!u.rgrN && !out) return; const n = u.rgrN || 0; u.rgrN = 0; fightEmit(F, 'rgrStop', { unit: u, n, out: !!out }); };
  const fe0 = fightEmit; fightEmit = function (F, type, o) {
    const r = fe0.apply(this, arguments); if (!o || (type !== 'actEnd' && type !== 'land')) return r; const a = o.act, u = a && a.actor;
    if (type === 'actEnd' && rgrIs(u) && !u.down && !u.broken) { if (RGR_RINGS[a.id]) u.rgrN = rgrMore(u) < RGR_MAX ? (u.rgrN || 0) + 1 : RGR_MAX; else if (a.id === 'rgrBeam' || a.id === 'rgrSky') quiet(F, u); }
    // it costs 2 Focus or more, and it's landed on him
    if (type === 'land' && u && u.side === 'hero' && rgrIs(a.target) && a.target.rgrN && !a.target.down && o.dmg > 0 && o.grade !== 'miss' && !o.counter) { const M = MOVES[a.id] || {}; if (M.cost > 1 || M.ult || M.od) { a.target.rgrOut = true; quiet(F, a.target, true); } }
    return r;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); for (const u of F.units) if (rgrIs(u) && (u.broken || u.down) && (u.rgrN || u.rgrOut)) { u.rgrOut = false; quiet(F, u); } return r; };
}
{ const load = () => {
  RFE_KINDS.add('ringer'); sfkFights('ringer', 'The Ringer', { low: 0.29, x: 492 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['ringer' + e]) FIGHTS['ringer' + e] = Object.assign({}, FIGHTS['ringer' + e], { field: 'duneslate' });
  SFK_STAT.push((F, u, add) => { if (!rgrIs(u)) return; if (u.rgrN) add('rgrRing', u.rgrN); if (u.rgrOut) add('rgrOut'); });
  SFK_AUTO.push((F, u, id, m, t) => (rgrIs(t) && t.rgrN && !t.broken && m && m.cost > 1 ? 5 : 0));
  sfkGloss([{ id: 'rgrRing', name: 'Still Ringing', icon: 'rgrRing', short: 'Hit him with a skill that costs 2 Focus or more. He loses a turn.', full: 'The bell he rang is still sounding, and the next time he rings it there is one more hit in it. Hit him with a skill that costs 2 Focus or more, or an ultimate, and it stops. Then he loses his next turn.' }, { id: 'rgrOut', name: 'Lost the Note', icon: 'rgrOut', short: 'He loses his next turn.', full: 'You stopped the bell while it was ringing. He spends his next turn listening for it.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
