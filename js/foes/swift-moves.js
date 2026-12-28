'use strict';
// THE SWIFT (area 6 act 2, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with swt.
//
// Barefoot, brown, two short spears, and one long braid that's always a little behind her.
//
// HER RULE: THE HIT, THEN HER, THEN THE SOUND (u.swtN 0 to 2: how far apart the three have got. u.swtWait: she's standing there waiting for the last of them).
//  - you press when nobody's there yet. What tells you is where she isn't: she's gone from her place, and a line opens in the sand toward you;
//  - every turn the three get further apart. The third time she's so far ahead that she has to stop and wait for the sound: SWT_WEAK as much till her next turn;
//  - block the last of it clean and you've stopped her right there: she's in front of you before she wanted to be.
//
//   swtHit     Hit, Her, Sound   the line comes straight at you                                              1
//   swtBack    There and Back    through you, round, and through you again from behind                       2
//   swtAll     All of You        one line through all of you, and she turns up three times afterward         3, wild
//   swtStill   Standing Still    she looks at you and doesn't move. She already has                          1
//   swtFin     FIRST             (once, under 30%) round the world, and round it again                       5, wild, and one on everyone when the sound gets here
const SWT_LOW = 0.3, SWT_WEAK = 1.5, SWT_GAP = [0.3, 0.46, 0.66], SWT_SND = [0.34, 0.5, 0.72], SWT_GO = 0.52, swtIs = u => !!u && u.kind === 'swift';
const SWT_BT = {
  swtHit: [0.42, 0.7, 1.1], swtBack: [[0.44, 0.78], [0.66, 0.56], [0.36, 1.16]], swtAll: [[0.44, 0.5, 0.78], [0.62, 0.74, 0.46], [0.36, 0.92, 0.52]], swtStill: [0.5, 1.0, 1.6],
  // how much longer the first is, what's between them, and how long the sound takes to get here
  swtFin: [[0, 1.6, 1.16, 0.84, 0.6, 3.8], [0.4, 1.36, 1.02, 0.76, 0.56, 3.6], [0.2, 1.74, 1.26, 0.92, 0.64, 4.1]],
};
const SWT_ROW = { spread: 'row', mix: true, wild: true, carryAll: true }, SWT_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }];
const swtB = (a, T, h, def) => sfkB(a, T, h, Object.assign({ wt: 10, big: true, ranged: true }, def));
// how far apart they are this time
function swtNow(F, a) { const u = a.actor; if (u.swtN == null) u.swtN = 0; if (u.swtWait) { u.swtWait = false; fightEmit(F, 'swtWait', { unit: u, on: false }); } return u.swtN; }
// and from here on, further. Or she's waiting
function swtGrow(F, a, T, wait) { const u = a.actor; se5Due(F, a.t0 + T, () => { if (u.down || u.broken) return; if (wait || u.swtN >= 2) { u.swtN = 0; u.swtWait = true; fightEmit(F, 'swtWait', { unit: u, on: true }); } else { u.swtN++; fightEmit(F, 'swtN', { unit: u, n: u.swtN }); } }); }
// what comes after the last hit is hung on the last hit
function swtAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]], end: end || a.move.end }); }

// down on her toes, and she isn't there
const swtOff = (K, go) => K.push([go - 0.28, 'sA', 0.2], [go - 0.06, 'sB', 0.18], [go, 'sC', 0.05, 'in'], [go + 0.012, 'gone', 0]);
// she turns up still running, and stops
const swtOn = (K, T, hold = 0.07) => K.push([T - 0.012, 'gone', 0], [T, 'rA', 0], [T + hold, 'rA', 0], [T + hold + 0.18, 'rB', 0.17, 'out']);
// it gets to her as well. Then she's home
const swtBye = (K, S, hm) => K.push([S, 'rS', Math.max(0.05, S - (K[K.length - 1] || [0])[0] - 0.02)], [S + 0.05, 'rJ', 0.05], [S + 0.2, 'rC', 0.14], [hm - 0.07, 'rC', 0], [hm, 'sC', 0.07, 'in'], [hm + 0.012, 'gone', 0], [hm + 0.1, 'gone', 0], [hm + 0.112, 'hA', 0], [hm + 0.2, 'hA', 0], [hm + 0.52, 'idle', 0.3]);
// where she ends up if you stop her: right there, with her spear against yours. b: seconds from the last hit
const swtStop = (o, X, gy, u) => ({ end: 1.16, tail: [[0, 'rA', 0], [0.05, 'rA', 0], [0.2, 'rB', 0.14, 'out'], [0.66, 'rB', 0], [0.73, 'sC', 0.07, 'in'], [0.742, 'gone', 0], [0.82, 'gone', 0], [0.832, 'hA', 0], [0.9, 'hA', 0], [1.14, 'idle', 0.24]], sf: { P: [[0, X, gy], [o.T, X, gy], [o.T + 0.2, X + 12, gy, 'out']], fl: [[0, 1]], her: [{ t: o.T, x: X, gy, fl: 1 }], snd: [], hm: o.T + 0.74, stop: true, home: { at: 0.75, dur: 0.01 } } });

// THE HIT, HER, THE SOUND. The line comes at you slowly, and then it doesn't
function swtHitPlan(F, a) {
  const u = a.actor, n = swtNow(F, a), G = SWT_GAP[n], S = SWT_SND[n], w = jgBeat(F, a, SWT_BT.swtHit), g = sfkOne(a), gy = sfkGy(a, g), go = SWT_GO, T = go + w, X = g.x + 96, h = T + G, sd = h + S, hm = sd + 0.36, K = [];
  swtOff(K, go); swtOn(K, h); swtBye(K, sd, hm); const P = [[0, u.x, 0], [go, u.x, 0], [go + 0.02, X + 8, gy, 'lin'], [h - 0.03, X + 8, gy], [h - 0.01, X + 60, gy, 'lin'], [h + 0.26, X, gy, 'out'], [hm, X, gy]];
  sfkSet(F, a, K, [swtB(a, T, g, { str: 1.74, wt: 16, swt: 'hit' })], { m: 'hit', n, g, go, T: [T], G, S, W: [g], her: [{ t: h, x: X, gy, fl: 1 }], snd: [{ t: sd, i: 0 }], hm, P, past: true, fl: [[0, 1]], alt: swtStop({ T }, X + 8, gy, u), home: { at: hm - T + 0.014, dur: 0.01 } }); swtAfter(a, hm - T + 0.54); swtGrow(F, a, hm + 0.1);
}
// THERE AND BACK. It goes through you and on, and it comes round. She runs out the far side of you with her back to you
function swtBackPlan(F, a) {
  const u = a.actor, n = swtNow(F, a), G = SWT_GAP[n], S = SWT_SND[n], [w, q] = jgBeat(F, a, SWT_BT.swtBack), g = sfkOne(a), gy = sfkGy(a, g), go = SWT_GO, T1 = go + w, T2 = T1 + q, X = g.x + 78, h = T2 + G, sd = h + S, hm = sd + 0.4, K = [];
  swtOff(K, go); K.push([h - 0.012, 'gone', 0], [h, 'rA', 0], [h + 0.09, 'rA', 0], [h + 0.28, 'rB', 0.18, 'out']); swtBye(K, sd, hm); const P = [[0, u.x, 0], [go, u.x, 0], [go + 0.02, g.x + 102, gy + 4, 'lin'], [h - 0.04, g.x + 102, gy + 4], [h - 0.01, g.x - 70, gy + 4, 'lin'], [h + 0.3, X, gy + 4, 'out'], [hm, X, gy + 4]];
  sfkSet(F, a, K, [swtB(a, T1, g, { str: 0.9, wt: 9, swt: 'there' }), swtB(a, T2, g, { str: 1.06, wt: 11, swt: 'back' })], { m: 'back', n, g, go, T: [T1, T2], G, S, W: [g, g], her: [{ t: h, x: X, gy, fl: 0 }], snd: [{ t: sd - 0.16, i: 0 }, { t: sd, i: 1 }], hm, P, past: true, fl: [[0, 1], [h - 0.02, 0], [hm + 0.02, 1]], alt: swtStop({ T: T2 }, g.x + 102, gy + 4, u), home: { at: hm - T2 + 0.014, dur: 0.01 } }); swtAfter(a, hm - T2 + 0.54); swtGrow(F, a, hm + 0.1);
}
// ALL OF YOU. One line, through one of you and then another. When it's over she turns up beside each of you, one after the other, late
function swtAllPlan(F, a) {
  const u = a.actor, n = swtNow(F, a), G = SWT_GAP[n], S = SWT_SND[n] * 0.8, B = jgBeat(F, a, SWT_BT.swtAll), W = jgWho(F, a, 3), go = SWT_GO, T = [go + B[0]], K = [], P = [[0, u.x, 0], [go, u.x, 0]], her = [], snd = []; for (let i = 1; i < 3; i++) T.push(T[i - 1] + B[i]); { const l = W[2]; P.push([go + 0.02, l.x + 102, sfkGy(a, l), 'lin'], [T[2] + 0.12, l.x + 102, sfkGy(a, l)]); }
  swtOff(K, go); W.forEach((g, i) => { const h = T[2] + G + i * 0.32, X = g.x + 92, gy = sfkGy(a, g); her.push({ t: h, x: X, gy, fl: 1 }); snd.push({ t: h + S, i }); P.push([h - 0.03, X + 56, gy, 'lin'], [h - 0.01, X + 56, gy], [h + 0.22, X, gy, 'out']); K.push([h - 0.012, 'gone', 0], [h, 'rA', 0], [h + 0.06, 'rA', 0], [h + 0.2, 'rB', 0.13, 'out']); if (i < 2) K.push([h + 0.25, 'rB', 0], [h + 0.262, 'gone', 0]); });
  const sd = snd[2].t, hm = sd + 0.34, l = her[2]; P.push([hm, l.x, l.gy]); swtBye(K, sd, hm);
  sfkSet(F, a, K, T.map((t, i) => swtB(a, t, W[i], { str: [0.62, 0.66, 0.74][i], wt: 8, swt: 'all' })), { m: 'all', n, go, T, G, S, W, her, snd, hm, P, past: true, fl: [[0, 1]], alt: swtStop({ T: T[2] }, l.x + 10, l.gy, u), home: { at: hm - T[2] + 0.014, dur: 0.01 } }); swtAfter(a, hm - T[2] + 0.54); swtGrow(F, a, hm + 0.1);
}
// STANDING STILL. For two pictures she isn't there. Then she is, just as she was, and there's a line in the sand that's still shut
const SWT_FLK = 0.66;
function swtStillPlan(F, a) {
  const u = a.actor, n = swtNow(F, a), S = SWT_SND[n] + 0.2, w = jgBeat(F, a, SWT_BT.swtStill), g = sfkOne(a), T = 0.42 + w + SWT_FLK, f = T - SWT_FLK, sd = T + S, hm = sd + 0.2, K = [[0.34, 'tA', 0.3], [f, 'tA', 0], [f + 0.012, 'gone', 0], [f + 0.085, 'gone', 0], [f + 0.097, 'tA', 0], [T + 0.16, 'tA', 0], [T + 0.42, 'tB', 0.2], [sd, 'tB', 0], [sd + 0.05, 'tJ', 0.05], [sd + 0.5, 'idle', 0.4]];
  sfkSet(F, a, K, [swtB(a, T, g, { str: 1.62, wt: 15, swt: 'still' })], { m: 'still', n, g, go: f, T: [T], G: 0, S, W: [g], her: [], snd: [{ t: sd, i: 0 }], hm: 99, P: [[0, u.x, 0], [T, u.x, 0]], past: true, fl: [[0, 1]], home: { at: 0.6, dur: 0.01 } }); swtAfter(a, S + 0.62); swtGrow(F, a, hm);
}
// FIRST. She draws a line in the sand with her toe and gets down on it. The sound goes. Then she does
//   toe   she draws it. dn: she's down on it. go: gone. T: five, from all over the world, quicker each time. wk: she walks in. sit: she sits down. TF: the sound gets here. shut: it's all fallen in again
function swtFinPlan(F, a) {
  const u = a.actor; swtNow(F, a); const B = jgBeat(F, a, SWT_BT.swtFin), W = jgWho(F, a, 5), R = sfkRow(F), X0 = Math.min(u.x, 462), SX = 470, toe = 1.08, dn = 2.2, go = 3.5, T = [go + 1.5 + B[0]], K = []; for (let i = 1; i < 5; i++) T.push(T[i - 1] + B[i]);
  for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => j && W.indexOf(x) !== j); if (i >= 0) W[i] = h; }
  const TF = T[4] + B[5], wk = T[4] + 0.8, sit = Math.min(TF - 1.5, wk + 1.2), shut = TF + 1.1, up = TF + 1.9, P = [[0, u.x, 0], [0.24, u.x, 0], [0.94, X0, 0, 'walk'], [go, X0, 0], [go + 0.02, 578, 6, 'lin'], [wk, 578, 6], [sit, SX, 6, 'walk'], [up + 0.4, SX, 6], [up + 1.0, u.x, 0, 'walk']];
  K.push([0.26, 'fW', 0.22], [0.94, 'fW', 0], [toe + 0.06, 'fT0', 0.2], [toe + 0.6, 'fT1', 0.46], [toe + 0.76, 'fT1', 0], [dn, 'fK', 0.34], [go - 0.5, 'fK', 0], [go - 0.3, 'fU', 0.18], [go - 0.05, 'fU', 0], [go, 'sC', 0.05, 'in'], [go + 0.012, 'gone', 0], [go + 0.6, 'gone', 0], [go + 0.612, 'gW', 0], [wk - 0.012, 'gW', 0], [wk, 'wA', 0], [sit, 'wA', 0], [sit + 0.52, 'zA', 0.48], [TF - 0.25, 'zA', 0], [TF - 0.17, 'zB', 0.07], [TF + 0.9, 'zB', 0], [TF + 1.4, 'zA', 0.4], [up, 'zA', 0], [up + 0.42, 'fW', 0.38], [up + 1.0, 'fW', 0], [up + 1.34, 'idle', 0.3]);
  sfkSet(F, a, K, T.map((t, i) => swtB(a, t, W[i], { str: [0.46, 0.42, 0.42, 0.4, 0.4][i], wt: 10, swt: 'fin', swtI: i })).concat(rfeAll(F, a, TF, { str: 1.42, wt: 18, swt: 'fin', swtAll: true })), { m: 'fin', fin: true, n: 2, W, T, toe, dn, go, wk, sit, TF, shut, up, X0, SX, her: [], snd: [], hm: 99, P, past: true, fl: [[0, 1], [up + 0.38, 0], [up + 1.02, 1]], R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy }, home: { at: up + 1.0 - TF, dur: 0.02 } });
  for (const b of a.blows) b.sfkFor = null;          // (nobody sees her on the way there: it's what she leaves open that goes after somebody else)
  swtAfter(a, up + 1.36 - TF); swtGrow(F, a, up + 1.2, true);
}
const swtMv = (name, prep, o) => Object.assign({ name, who: 'swift', ranged: true, delay: 1, camTall: 172, carryAll: true, prep, lead: [], blows: SWT_B1, tail: [], end: 1.6 }, o);
Object.assign(MOVES, {
  swtHit: swtMv('Hit, Her, Sound', swtHitPlan), swtBack: swtMv('There and Back', swtBackPlan), swtAll: swtMv('All of You', swtAllPlan, SWT_ROW), swtStill: swtMv('Standing Still', swtStillPlan),
  swtFin: swtMv('FIRST', swtFinPlan, Object.assign({ delay: 1.3, end: 3.6 }, SWT_ROW)),
});
KITS.swift = { name: 'The Swift', art: 'swift', elite: true, hp: 3300, stats: { str: 80, mag: 34, def: 16, res: 18, spd: 43, eva: 0 }, stagger: 60, weak: ['earth'], resist: ['wind'], immune: ['sleep'], pickY: 58, moves: ['swtHit', 'swtBack', 'swtAll', 'swtStill', 'swtFin'],
  ai: (F, u) => { const m = u.mem; if (u.hp / u.hpMax <= SWT_LOW && !m.swtFin) { m.swtFin = true; return sfkSay(u, 'swtFin'); } if (!m.n) return sfkSay(u, 'swtHit'); return sfkPick(F, u, [['swtHit', 1], ['swtBack', 1], ['swtAll', 1.15], ['swtStill', 0.85]]); } };

// ---------------------------------------------------------------- stopped: she's there before the engine has counted it, so whoever stopped her has somebody to hit
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) { if (a && swtIs(a.actor) && a.sf && a.sf.alt && b && b.i === a.blows.length - 1 && b.grade === 'clean' && b.key !== 'dodge') { const Q = a.sf.alt, T = b.L - a.t0; a.sf.alt = null; sfkCut(a, b, Q.tail, Q.end, Q.sf); a.move.lead = (a.move.lead || []).concat([[T - 0.002, 'gone', 0], [T, 'rA', 0]]); fightEmit(F, 'swtStop', { unit: a.actor, tgt: b.tgt || a.target }); } return fr0.apply(this, arguments); };
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); for (const u of F.units) if (swtIs(u)) { if (u.swtN == null) u.swtN = 0; if (u.broken && !u.swtBrk && !u.down) { u.swtBrk = true; u.swtN = 0; if (u.swtWait) { u.swtWait = false; fightEmit(F, 'swtWait', { unit: u, on: false }); } } else if (!u.broken) u.swtBrk = false; } return r; };
}
{ const load = () => {
  RFE_KINDS.add('swift'); sfkFights('swift', 'The Swift', { low: 0.29, x: 492 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['swift' + e]) FIGHTS['swift' + e] = Object.assign({}, FIGHTS['swift' + e], { field: 'lastbeachlate' });
  SFK_DMG.push((F, u) => (swtIs(u) && u.swtWait ? SWT_WEAK : 1)); SFK_STAT.push((F, u, add) => { if (!swtIs(u)) return; if (u.swtWait) add('swtWait', 1); else add('swtGap', (u.swtN || 0) + 1); });
  SFK_AUTO.push((F, u, id, m, t) => (swtIs(t) && t.swtWait ? 5 : 0));          // (this is when to hit her)
  sfkGloss([{ id: 'swtGap', name: 'Ahead of the Sound', icon: 'swtGap', short: 'It goes up every turn. After 3 she has to stop and wait.', full: 'How far she is ahead of her own sound, from 1 to 3. It goes up every turn. After 3 she has to stop and wait for it, and takes half again as much until her next turn.' }, { id: 'swtWait', name: 'Waiting', icon: 'swtWait', short: 'She takes half again as much until her next turn.', full: 'She got too far ahead of her own sound and has to wait for it. She takes half again as much until her next turn.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
