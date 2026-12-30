'use strict';
// THE HORIZON (area 6 act 1, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). His rules and moves: data and engine only, this runs in Node. Names of its own start with hrz.
//
// A thin swordsman with an empty scabbard. When he wants a sword he jumps up and takes the line where the sea meets the sky, and the light goes with it.
//
// HIS RULE: HE'S HOLDING IT (u.hrzOn, u.hrzN how many turns he has had it, up to HRZ_TOP).
//  - his first cut starts with him taking it. From then on it's dark, and he keeps it from turn to turn. The one bright line there is, is the sword;
//  - every turn he keeps it, his cuts hit HRZ_MORE harder;
//  - a break, or one turn of yours that takes HRZ_HEAVY of his health, makes him drop it. It goes back where it belongs and it's light again. He has to take it again before he can cut, from the start;
//  - if nobody makes him drop it, he puts it back himself, and that's the heaviest hit he has.
//
//   hrzLow    Low            flat, right round, low over the deck                                  1, everyone
//   hrzUp     Upright        the line stands up, and he comes through with it, and back            2
//   hrzTwo    Two Lines      him, and what's in the water. The still one's him, and he goes first   2
//   hrzBack   Put It Back    slowly into the scabbard. When the last of it's in, it's day           1 heavy, late
//   hrzFin    HORIZON        (once, under 30%) he walks out and stands on it, and picks it up       3, and one through everybody
const HRZ_LOW = 0.3, HRZ_HEAVY = 0.06, HRZ_MORE = 0.1, HRZ_TOP = 3, hrzIs = u => !!u && u.kind === 'horizon', hrzHim = F => F && F.units.find(hrzIs);
const HRZ_BT = {
  hrzLow: [0.12, 0.6, 1.1], hrzUp: [[0.1, 0.98], [0.5, 0.74], [0.28, 1.36]], hrzTwo: [[0.4, 0.8], [0.85, 0.52], [0.16, 1.16]], hrzBack: [0.85, 1.35, 1.95],
  // between the four cuts
  hrzFin: [[1.15, 0.95, 1.95], [0.9, 1.3, 2.35], [1.35, 0.85, 1.6]],
};
const HRZ_ROW = { spread: 'row', mix: true, wild: true, carryAll: true }, HRZ_GRAB = 0.56, HRZ_DRAW = 1.12;
const hrzMul = u => 1 + HRZ_MORE * Math.min(HRZ_TOP, u.hrzN || 0), hrzB = (a, T, h, def) => sfkB(a, T, h, Object.assign({ wt: 9, big: true, ranged: true }, def, { str: +(def.str * hrzMul(a.actor)).toFixed(3) }));
// he has it, or he hasn't. how: took, put (he put it back), drop (you made him), toss (to walk out to it)
function hrzSet(F, u, on, how) { if (!!u.hrzOn === on) return; u.hrzOn = on; u.hrzAt = F.t; u.hrzHow = how; if (!on) u.hrzN = 0; fightEmit(F, 'hrzLine', { unit: u, on, how }); }
// he does all of this from where he stands or along his own path: nobody falling changes where he goes
const hrzStay = a => { for (const b of a.blows) b.sfkFor = null; };
// what comes after the last hit is hung on the last hit
function hrzAfter(a) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]] }); }
// if he hasn't got it he takes it first: down, up to it, and down again with it in his hand. How much longer that makes the move
function hrzTake(F, a, K, P) {
  const u = a.actor; if (u.hrzOn) { u.hrzN = Math.min(HRZ_TOP, (u.hrzN || 0) + 1); K.push([0, 'held', 0]); P.push([0, u.x, 0]); return 0; }
  u.hrzN = 0; K.push([0.26, 'dA', 0.26], [0.4, 'dB', 0.12, 'in'], [HRZ_GRAB, 'dC', 0.14, 'out'], [HRZ_GRAB + 0.07, 'dC', 0], [HRZ_GRAB + 0.26, 'dD', 0.17, 'in'], [HRZ_DRAW, 'held', 0.26, 'out']);
  P.push([0, u.x, 0], [0.32, u.x + 3, 0], [HRZ_GRAB, u.x, 0, 'out', 22], [HRZ_GRAB + 0.07, u.x, 0, 'lin', 22], [HRZ_GRAB + 0.26, u.x - 4, 0, 'in', 0], [HRZ_DRAW, u.x, 0]); se5Due(F, a.t0 + HRZ_GRAB, () => { if (!u.down) hrzSet(F, u, true, 'took'); }); return HRZ_DRAW;
}
const hrzSf = (a, o) => Object.assign({ fl: [[0, 1]], home: null }, o);

// LOW. He folds right down with it out behind him, and round it comes, flat, over the deck from the front of it to the back
function hrzLowPlan(F, a) {
  const u = a.actor, K = [], P = [], o = hrzTake(F, a, K, P), w = jgBeat(F, a, HRZ_BT.hrzLow), up = o + 0.46, go = up + 0.12 + w, T = go + 0.17;
  // (it goes round behind him for as long as you have to wait: he's never just standing there with it)
  K.push([o + 0.3, 'l0', 0.28], [go, 'lA2', go - o - 0.3, 'lin'], [T, 'lC', T - go, 'in'], [T + 0.13, 'lD', 0.13, 'out'], [T + 0.42, 'lD', 0], [T + 0.96, 'held', 0.5]); P.push([o + 0.3, u.x + 4, 0], [go, u.x + 24, 0, 'lin'], [T, u.x - 22, 0, 'in'], [T + 0.2, u.x - 26, 0, 'out']);
  sfkSet(F, a, K, rfeAll(F, a, T, { wt: 11, str: +(0.92 * hrzMul(u)).toFixed(3), big: true, ranged: true, hrzL: true }), hrzSf(a, { P, o, up, go, T: [T], home: { at: 0.42, dur: 0.5, steps: 1, back: true } })); hrzStay(a);
}
// UPRIGHT. It stands up in his hand, top of the sky to the bottom of the sea. He comes across with it out in front of him, and then he comes back
function hrzUpPlan(F, a) {
  const u = a.actor, K = [], P = [], o = hrzTake(F, a, K, P), [A, B] = jgWho(F, a, 2), [w, g] = jgBeat(F, a, HRZ_BT.hrzUp), up = o + 0.46, go = up + 0.14 + w, L1 = go + 0.27, L2 = L1 + g, go2 = L2 - 0.2, ya = sfkGy(a, A, 3), yb = sfkGy(a, B, 3), X = Math.max(112, A.x - 92), R = 45;
  K.push([o + 0.3, 'u0', 0.28], [go, 'uB', go - o - 0.3, 'lin'], [go + 0.1, 'uC', 0.1, 'out'], [L1 + 0.1, 'uC', 0], [L1 + 0.24, 'uD', 0.14], [L1 + 0.38, 'uT', 0.14], [L1 + 0.5, 'uA', 0.12], [go2, 'uB', Math.max(0.05, go2 - L1 - 0.5), 'lin'], [go2 + 0.09, 'uC', 0.09, 'out'], [L2 + 0.26, 'uC', 0], [L2 + 0.42, 'uD', 0.16], [L2 + 0.8, 'uT', 0.3], [L2 + 1.2, 'held', 0.36]);
  P.push([o + 0.3, u.x + 2, 0], [go, u.x + 24, 0, 'lin'], [L1, A.x + R, ya, 'in'], [L1 + 0.26, X, ya, 'out'], [L1 + 0.42, X - 4, lerp(ya, yb, 0.5), 'lin'], [Math.max(L1 + 0.5, go2), X - 8, yb, 'lin'], [L2, B.x - R, yb, 'in']);
  sfkSet(F, a, K, [hrzB(a, L1, A, { str: 0.98, hrzU: 0 }), hrzB(a, L2, B, { str: 1.06, wt: 10, hrzU: 1 })], hrzSf(a, { P, o, up, go, go2, W: [A, B], X, T: [L1, L2], fl: [[0, 1], [L1 + 0.38, 0]], past: [176, 0, 0.4], home: { at: 0.4, dur: 0.4 } })); hrzStay(a);
}
// TWO LINES. He holds it out level from one side of the picture to the other, over his head or down at the water. The other one's its reflection. He cuts, and a moment later so does it
function hrzTwoPlan(F, a) {
  const u = a.actor, K = [], P = [], o = hrzTake(F, a, K, P), [A, B] = jgWho(F, a, 2), [w, g] = jgBeat(F, a, HRZ_BT.hrzTwo), low = F.rng() < 0.5, up = o + 0.5, go = up + 0.22 + w, L1 = go + 0.14, L2 = L1 + g, d = low ? 22 : 0, n = low ? 'n' : 'm';
  K.push([o + 0.32, n + '0', 0.3], [go, n + 'B', go - o - 0.32, 'lin'], [L1, n + 'C', L1 - go, 'in'], [L1 + 0.36, n + 'D', 0.34], [L2 + 0.12, n + 'D', 0], [L2 + 0.7, 'held', 0.5]); P.push([o + 0.32, u.x + 2, 0], [go, u.x + 18, d, 'lin'], [L1, u.x - 18, d, 'in'], [L1 + 0.14, u.x - 22, d, 'out']);
  sfkSet(F, a, K, [hrzB(a, L1, A, { str: 1.02, hrzT: low ? 1 : 0 }), hrzB(a, L2, B, { str: 0.96, hrzT: low ? 0 : 1, hrzG: true })], hrzSf(a, { P, o, up, go, low, W: [A, B], T: [L1, L2], home: { at: 0.24, dur: 0.46, steps: 1, back: true } })); hrzStay(a);
}
// PUT IT BACK. Up in front of his face, round, and in. It gets darker as it goes in. The last bit goes in quickly
function hrzBackPlan(F, a) {
  const u = a.actor, K = [], P = [], o = hrzTake(F, a, K, P), h = sfkOne(a), n = jgBeat(F, a, HRZ_BT.hrzBack), up = o + 0.38, mo = up + 0.44, on = mo + 0.1, T = on + n;
  K.push([up, 'bA', 0.36], [mo, 'bB', 0.38], [on, 'bB', 0], [T - 0.07, 'bC', n - 0.07, 'lin'], [T, 'bD', 0.07, 'in'], [T + 0.5, 'bD', 0], [T + 0.86, 'bE', 0.32], [T + 1.3, 'idle', 0.4]); P.push([up, u.x, 0], [mo, u.x + 6, 0], [T, u.x + 6, 0], [T + 1.0, u.x, 0]);
  sfkSet(F, a, K, [hrzB(a, T, h, { str: 1.95, wt: 14, hrzB: true })], hrzSf(a, { P, o, up, mo, on, T: [T] })); hrzStay(a); se5Due(F, a.t0 + T, () => { if (!u.down) hrzSet(F, u, false, 'put'); });
}
// HORIZON. Everything here is a time in seconds from the start of it:
//   walk  he goes out over the sea, and he's standing on it. bend: he's got hold of it. lift: it comes away. big: he's as big as he's going to be
//   T     three cuts. TF: the last one. still: and nothing moves until then. day: it's light and he's back where he was
function hrzFinPlan(F, a) {
  const u = a.actor, K = [], had = u.hrzOn, o = had ? 0.62 : 0, k = hrzMul(u), [g1, g2, g3] = jgBeat(F, a, HRZ_BT.hrzFin), W = jgWho(F, a, 3), R = sfkRow(F); for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => W.indexOf(x) !== j); if (i >= 0) W[i] = h; }
  if (had) { K.push([0, 'held', 0], [0.24, 'oA', 0.24], [0.36, 'oB', 0.1, 'in'], [o, 'oB', 0]); se5Due(F, a.t0 + 0.33, () => { if (!u.down) hrzSet(F, u, false, 'toss'); }); }
  const w0 = o + 0.5, w1 = w0 + 2.7, bend = w1 + 0.62, lift = bend + 0.34, big = lift + 1.75, L0 = big + 0.92, L1 = L0 + g1, L2 = L1 + g2, TF = L2 + g3, still = TF + 1.0, day = still + 1.15, T = [L0, L1, L2];
  K.push([o + 0.42, 'wT', 0.36]); for (let i = 0, t = w0; t < w1 - 0.1; i++, t += 0.27) K.push([t + 0.27, i & 1 ? 'wB' : 'wA', 0.27, 'lin']); K.push([w1 + 0.16, 'wS', 0.24], [w1 + 0.3, 'wS', 0], [bend, 'fB', 0.32], [lift, 'fC', 0.3], [lift + 0.7, 'fD', 0.66], [big, 'gH', 0.8]);
  // each of them back and up, and through. It stays where it stopped till he pulls it out again
  const bs = [], cut = (i, t) => { const p = i ? T[i - 1] : big - 0.3, b = Math.max(p + 0.34, t - 0.56); bs.push(b); K.push([b, 'g' + i + 'A', Math.min(0.4, b - p - 0.11)], [t - 0.13, 'g' + i + 'B', Math.max(0.06, t - 0.13 - b), 'lin'], [t, 'g' + i + 'C', 0.13, 'in'], [t + 0.1, 'g' + i + 'C', 0]); }; T.forEach((t, i) => cut(i, t));
  { const b = L2 + 0.95; bs.push(b); K.push([L2 + 0.42, 'g2C', 0], [b, 'g30', b - L2 - 0.44], [TF - 0.12, 'g3B', TF - 0.12 - b, 'lin'], [TF, 'g3C', 0.12, 'in'], [TF + 0.45, 'g3C', 0], [TF + 0.5, 'zA', 0.04], [day + 0.5, 'zA', 0], [day + 0.9, 'zB', 0.36], [day + 1.5, 'idle', 0.5]); }
  const D = (i, str, wt) => ({ str: +(str * k).toFixed(3), wt, big: true, ranged: true, hrzF: i });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], D(i, 0.62, 10))).concat(rfeAll(F, a, TF, Object.assign(D(3, 1.38, 17), { hrzAll: true }))), hrzSf(a, { P: [[0, u.x, 0]], fl: [[0, 1], [o + 0.24, 0], [lift + 0.1, 1]], fin: true, x0: u.x, o, had, walk: [w0, w1], bend, lift, big, T, W, TF, still, day, b: bs, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } })); hrzStay(a);
}
const hrzM = (name, plan, o) => Object.assign({ name, who: 'horizon', ranged: true, delay: 1, camTall: 176, carryAll: true, prep: (F, a) => { plan(F, a); hrzAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.0 }, o);
Object.assign(MOVES, {
  hrzLow: hrzM('Low', hrzLowPlan, { spread: 'row' }), hrzUp: hrzM('Upright', hrzUpPlan, Object.assign({ end: 1.24 }, HRZ_ROW)), hrzTwo: hrzM('Two Lines', hrzTwoPlan, Object.assign({ end: 0.96 }, HRZ_ROW)), hrzBack: hrzM('Put It Back', hrzBackPlan, { end: 1.36 }),
  hrzFin: hrzM('HORIZON', hrzFinPlan, Object.assign({ delay: 1.3, end: 3.7 }, HRZ_ROW)),
});
KITS.horizon = { name: 'The Horizon', art: 'horizon', elite: true, hp: 3300, stats: { str: 82, mag: 40, def: 19, res: 20, spd: 34, eva: 0 }, stagger: 62, weak: ['frost'], resist: ['fire'], immune: ['sleep'], pickY: 60, pulNo: true, trNo: true, hvNo: true, moves: ['hrzLow', 'hrzUp', 'hrzTwo', 'hrzBack', 'hrzFin'],
  ai: (F, u) => { const m = u.mem; if (u.hp / u.hpMax <= HRZ_LOW && !m.hrzFin) { m.hrzFin = true; return sfkSay(u, 'hrzFin'); } if (!m.n) return sfkSay(u, 'hrzLow'); const n = u.hrzOn ? (u.hrzN || 0) + 1 : 0; if (n > HRZ_TOP) return sfkSay(u, 'hrzBack'); return sfkPick(F, u, [['hrzLow', 1], ['hrzUp', 1.1], ['hrzTwo', 1.1]].concat(n > 1 ? [['hrzBack', 0.9 * n]] : [])); } };

// ---------------------------------------------------------------- what makes him drop it
{
  const drop = (F, u) => { if (u.hrzOn && !u.down && !(F.act && F.act.actor === u)) hrzSet(F, u, false, 'drop'); };
  const fh0 = fightHurt; fightHurt = function (F, u) { if (!hrzIs(u) || u.down) return fh0.apply(this, arguments); const hp = u.hp, r = fh0.apply(this, arguments), a = F.act, d = hp - u.hp; if (a && a.actor !== u && d > 0) { if (u.hrzBy !== a) { u.hrzBy = a; u.hrzSum = 0; } u.hrzSum += d; if (u.hp > 0 && u.hrzSum >= HRZ_HEAVY * u.hpMax) drop(F, u); } return r; };
  const fu0 = fightUpdate; fightUpdate = function (F) { for (const u of F.units) if (u.kind === 'horizon') { if (u.down && u.hrzOn) hrzSet(F, u, false, 'drop'); else if (u.broken) drop(F, u); } return fu0.apply(this, arguments); };
}
{ const load = () => {
  RFE_KINDS.add('horizon'); sfkFights('horizon', 'The Horizon', { low: 0.29, x: 482 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['horizon' + e]) FIGHTS['horizon' + e] = Object.assign({}, FIGHTS['horizon' + e], { field: 'fleetlate' });
  SFK_STAT.push((F, u, add) => { if (hrzIs(u) && u.hrzOn) add('hrzHeld', u.hrzN || 0); });
  SFK_AUTO.push((F, u, id, m, t) => (hrzIs(t) && t.hrzOn ? Math.min(9, (m && m.cost || 0) * 2) : 0));          // (one heavy turn and he drops it)
  sfkGloss([{ id: 'hrzHeld', name: 'Holding the Horizon', icon: 'hrzHeld', short: 'Hits 10% harder each turn he holds it. A break or a very heavy hit makes him drop it.', full: 'Each turn he holds the horizon he hits 10% harder, up to 30%. Breaking him, or taking 6% of his HP in one turn, makes him drop it.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
