'use strict';
// THE COLLECTOR, the rest of his weapons (docs/plan/45-collector-nine-weapons.md, steps 18 to 25): the shield and spear, the
// hooked blades, the war fork, the iron staff, the long axe, the chain whip; the wooden sword; Nine Rack. Data and engine only
// (tools/check.js loads this in Node). The halberd, the hammer and his mind: collector-moves.js. How each looks: collector-kit.js
// and one file for each weapon after it.
//
// EACH HAS ONE RULE
//   3 Shield and spear  u.mem.cqFace: the one he is facing. He goes for them next, and their hits on him do half
//   5 Hooked blades     a blow they don't guard takes one of their good statuses (none: 2 Focus) and he wears it (u.mem.cqTook).
//                       Knock the blades out of his hands and all of it goes back
//   6 War fork          he throws one of them at another. The one who has to catch guards as they land: in time, nobody is hurt
//   7 Iron staff        u.mem.cqSeen: the moves he has seen. One he has seen does a quarter, and he answers it at once (cqAnswer)
//   8 Long axe          the last blow guarded perfectly sticks the axe in the ground: he loses his next turn getting it out
//   9 Chain whip        u.mem.cqLastBy: whoever moved last. He goes for them
// The wooden sword has none.
const CQ_HALF = 0.5, CQ_READ = 0.25, CQ_FOCUS = 2;
let cqMul = 1;          // (a blow of his that is caught: nothing, while it is worked out)
{
  const d0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    let k = 1;
    if (to.kind === 'collector' && !to.broken && from.side === 'hero') {
      if (to.wpn === 3 && to.mem.cqFace === from.id) k = CQ_HALF;
      else if (to.wpn === 7 && m && m.name && cqSeen(to, from, m)) k = CQ_READ;
    } else if (from.kind === 'collector') { if (cqMul === 0) return 0; if (from.bless > 0) k = BLESS_MUL; if (d && d.half) return Math.max(1, Math.round(to.hpMax * d.half * mul)); }
    return d0.call(this, from, to, d, m, mul * k, K);
  };
}
const cqSeen = (u, h, m) => !!(u.mem.cqSeen && u.mem.cqSeen[h.kind + ':' + m.name] && !(m.ult || m.pair || m.ally));          // (never an ultimate or a pair move: those are only once)

// ---------------------------------------------------------------- shaping his blows
const cqIndex = a => a.blows.forEach((b, i) => { b.i = i; });
const cqMk = (a, def, at, tgt) => ({ def, i: 0, L: a.t0 + at, input: def.input, grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null, tgt });
// the order the engine shuffled, once each
const cqRowOf = (F, a) => [...new Set(a.blows.map(b => b.tgt).filter(Boolean))].slice(0, F.living('hero').length);
function cqDone(F, a) { cqIndex(a); a.target = a.blows[0].tgt; a.multi = new Set(a.blows.map(b => b.tgt)).size > 1; cqOpen(F, a); for (const b of a.blows) if (b.def.crash) { const g = a.blows.filter(q => q.def.crash && Math.abs(q.L - b.L) < 0.02)[0]; b.open = Math.max(g.open, b.L - 0.6); } cqReady(F, a); }
// the whole row once each, starting with h if he has somebody in mind
const cqStart = (R, h) => (h && R.includes(h) ? [h].concat(R.filter(q => q !== h)) : R);
function cqRow1(F, a, first) { const R = cqStart(cqRowOf(F, a), first); a.blows = a.blows.slice(0, R.length); a.blows.forEach((b, i) => { b.tgt = R[i]; }); cqDone(F, a); }
// n blows: each of them once, then any, never the same one twice running
function cqMany(F, R, n, salt) { const r = cqRng(F, salt), L = []; for (let i = 0; i < n; i++) { const O = R.filter(h => h !== L[i - 1]); L.push(i < R.length ? R[i] : (O.length ? O : R)[Math.floor(r() * (O.length || R.length))]); } return L; }
// blows that all land at once (crash): one press for all of them, the first takes it and the rest are given it; whoever has
// fallen since is left out
function cqGroup(F, a, b) {
  const nb = a.blows[a.bi]; if (a.done || !nb || !nb.def.crash) return;
  if (!b.def.crash || Math.abs(b.L - nb.L) > 0.05) {
    let e = a.bi; while (e < a.blows.length && a.blows[e].def.crash && Math.abs(a.blows[e].L - nb.L) < 0.05) e++;
    const G = a.blows.slice(a.bi, e), was = G.map(q => q.tgt), L = (nb.def.toss ? was.filter((h, i) => !h.down && was.indexOf(h) === i) : F.living('hero').slice()).sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q)); if (!L.length) return;
    const K = nb.def.only ? L.filter(h => a.cqUp.has(h)) : L; if (!K.length) return;
    a.blows.splice(a.bi, G.length, ...G.slice(0, K.length)); for (let i = 0; i < Math.min(G.length, K.length); i++) a.blows[a.bi + i].tgt = K[i]; cqIndex(a);
  } else if (!nb.grade) { const no = fxHelpless(nb.tgt); nb.pressT = no ? null : b.pressT; nb.d = b.d; nb.key = no ? null : b.key; nb.grade = no ? 'miss' : b.grade; }
  a.target = nb.tgt;
}

// ---------------------------------------------------------------- what each weapon's plans do
// Spinning Plate: the row, then the rim into any one of them
function cqPlatePlan(F, a) { const u = a.actor, B = a.blows, E = B[B.length - 1], R = cqStart(cqRowOf(F, a), cqFaceOf(F, u)), W = B.slice(0, Math.min(R.length, B.length - 1)); W.forEach((b, i) => { b.tgt = R[i]; }); E.tgt = R[Math.floor(cqRng(F, 31)() * R.length)]; E.L = W[W.length - 1].L + 1.0; a.blows = W.concat(E); cqDone(F, a); }
// Downhill: past each of them, then the shield and the spear both into one
function cqHillPlan(F, a) { const u = a.actor, R = cqStart(cqRowOf(F, a), cqFaceOf(F, u)), D = a.move.blows, W = R.map((h, i) => cqMk(a, D[Math.min(i, 2)], D[0].at + 0.55 * i, h)), e = W[W.length - 1].L - a.t0, z = R[Math.floor(cqRng(F, 32)() * R.length)]; a.blows = W.concat([cqMk(a, D[3], e + 1.0, z), cqMk(a, D[4], e + 1.8, z)]); cqDone(F, a); }
// Pitch: up with one of them, and onto any friend
function cqPitchPlan(F, a) {
  const D = a.move.blows, u = a.target, O = F.living('hero').filter(h => h !== u), G = O.filter(h => !fxHelpless(h)), P = G.length ? G : O, c = P.length ? P[Math.floor(cqRng(F, 41)() * P.length)] : null; a.cqToss = u; a.cqCatch = c;
  a.blows = [cqMk(a, D[0], D[0].at, u)].concat(c ? [cqMk(a, D[1], D[1].at, c), cqMk(a, D[2], D[1].at + 0.001, u)] : [cqMk(a, Object.assign({}, D[2], { str: D[1].str, toss: 0 }), D[1].at, u)]); cqDone(F, a);
}
// Hay Day: up with each of them, each down and up again, and the swing for whoever is still in the air
function cqHayPlan(F, a) {
  const D = a.move.blows, R = cqRowOf(F, a), r = cqRng(F, 42), S = R.slice().map(h => [r(), h]).sort((p, q) => p[0] - q[0]).map(q => q[1]), n = R.length, t = D[0].at, g = 0.65; if (n > 1 && S[0] === R[n - 1]) S.push(S.shift());
  a.cqUp = new Set(R); a.cqRow = R; a.blows = R.map((h, i) => cqMk(a, D[0], t + g * i, h)).concat(S.map((h, i) => cqMk(a, D[1], t + g * (n + i), h)), R.map((h, i) => cqMk(a, D[2 + Math.min(i, 2)], t + g * (2 * n - 1) + 1.5 + 0.001 * i, h))); cqDone(F, a);
}
// Firewood: a half each for two of them
function cqSplitPlan(F, a) { const R = cqRowOf(F, a); a.blows.forEach((b, i) => { b.tgt = R[i % R.length]; }); cqDone(F, a); }
// The Tall Stone: three slabs, the whole of it on everybody, and the chop
function cqStonePlan(F, a) { const D = a.move.blows, R = cqRowOf(F, a), L = cqMany(F, R, 3, 51), z = R[Math.floor(cqRng(F, 52)() * R.length)], t = D[0].at; a.blows = L.map((h, i) => cqMk(a, D[i], t + 0.9 * i, h)).concat(R.map((h, i) => cqMk(a, D[3 + i], D[3].at + 0.001 * i, h)), [cqMk(a, D[6], D[6].at, z)]); cqDone(F, a); }
// Slingshot: through all of them, back through all of them another way, and both blades into one
function cqSlingPlan(F, a) {
  const D = a.move.blows, R = cqRowOf(F, a), r = cqRng(F, 61), n = R.length, S = R.slice().map(h => [r(), h]).sort((p, q) => p[0] - q[0]).map(q => q[1]); if (n > 1 && S[0] === R[n - 1]) S.push(S.shift());
  const t = D[0].at, u = t + 0.45 * (n - 1) + 0.9, e = u + 0.45 * (n - 1) + 1.1, z = S.filter(h => h !== S[n - 1]); a.cqN = n;
  a.blows = R.map((h, i) => cqMk(a, D[0], t + 0.45 * i, h)).concat(S.map((h, i) => cqMk(a, D[1], u + 0.45 * i, h)), [cqMk(a, D[2], e, (z.length ? z : S)[Math.floor(r() * (z.length || n))])]); cqDone(F, a);
}
// Three Pieces, Coil: n blows at any of them, and one for all
function cqThenAll(F, a, n, salt) { const D = a.move.blows, R = cqRowOf(F, a), L = cqMany(F, cqStart(R, a.actor.wpn === 9 ? cqLastOf(F, a.actor) : null), R.length > 1 ? n : Math.min(n, 4), salt), g = D[1].at - D[0].at, e = D[0].at + g * (L.length - 1), k = D.length - 3, w = D[k].at - D[k - 1].at; a.blows = L.map((h, i) => cqMk(a, D[Math.min(i, k - 1)], D[0].at + g * i, h)).concat(R.map((h, i) => cqMk(a, D[k + i], e + w + 0.001 * i, h))); cqDone(F, a); }
// the wooden sword: one long wait somewhere in the three; the walk down the row
// (before the one he waits on he is already standing ready for it. His front foot comes up before every cut, and that is what to watch)
const CQ_WAIT = 0.75, CQ_STAND = ['wdHi', 'wdLo', 'wdSi'];
function cqWaitPlan(F, a) {
  const k = Math.floor(cqRng(F, 71)() * 3); a.cqWait = k; a.blows.forEach((b, i) => { b.tgt = b.tgt || a.target; if (i >= k) b.L += CQ_WAIT; });
  const b = a.blows[k], q = CQ_STAND[k]; b.def = Object.assign({}, b.def, { wind: undefined, keys: [[-0.88, q, 0.18], [-0.34, q + 'W', 0.5], [-0.17, q + 'L', 0.17, 'out']].concat(b.def.keys.slice(1)) }); cqDone(F, a);
}
function cqLastPlan(F, a) { const D = a.move.blows, R = cqRowOf(F, a), O = R.length > 1 ? R.slice(0, -1) : R, z = O[Math.floor(cqRng(F, 72)() * O.length)]; a.blows = R.map((h, i) => cqMk(a, D[Math.min(i, 2)], D[0].at + 0.7 * i, h)).concat([cqMk(a, D[3], D[0].at + 0.7 * R.length, z)]); cqDone(F, a); }

// the ones each rule picks out
const cqUp = (F, id) => F.living('hero').find(h => h.id === id && !h.off) || null;
const cqFaceOf = (F, u) => (u.mem.cqFace == null ? null : cqUp(F, u.mem.cqFace)), cqLastOf = (F, u) => (u.mem.cqLastBy == null ? null : cqUp(F, u.mem.cqLastBy));
function cqFaceNew(F, u) { const L = F.living('hero').filter(h => !h.off), O = L.filter(h => h.id !== u.mem.cqFace), P = O.length ? O : L; u.mem.cqFace = P.length ? P[Math.floor(cqRng(F, 33)() * P.length)].id : null; }
const cqAimF = (F, u) => cqFaceOf(F, u), cqAimL = (F, u) => cqLastOf(F, u);

const cqRep = (n, f) => Array.from({ length: n }, (_, i) => f(i)), cqAll = (at, keys, o) => cqRep(3, i => cqB(at + 0.001 * i, i ? [[0, keys[keys.findIndex(k => k[0] === 0)][1], 0.1]] : keys, Object.assign({ crash: i + 1 }, o)));
Object.assign(MOVES, {
  // ---------------- the tower shield and spear
  cqWall: {
    name: 'Wall Walk', who: 'collector', reach: 40, delay: 1.2, prep: cqReady, aimAt: cqAimF,
    lead: [[0.24, 'swUp', 0.24], [0.6, 'swWalk', 0.3], [1.3, 'swWalk', 0.3]],
    blows: [
      cqB(1.8, [[-0.36, 'swOpen', 0.12], [-0.14, 'swOpen2', 0.2], [0, 'swHook', 0.12, 'in'], [0.14, 'swHookB', 0.14, 'out']], { wt: 8, str: 0.85, wind: -0.3, cq: 'hook' }),
      cqB(2.5, [[-0.36, 'swBack', 0.18], [-0.14, 'swBack2', 0.2], [0, 'swSlam', 0.12, 'in'], [0.14, 'swSlamF', 0.14, 'out']], { wt: 11, str: 1.15, big: true, cq: 'door' }),
    ],
    tail: [[0.5, 'swSlamF', 0.2], [0.8, 'swWalk', 0.3], [1.5, 'swWalk', 0.4], [1.8, 'idleS', 0.3]], end: 1.8,
  },
  cqPlate: {
    name: 'Spinning Plate', who: 'collector', ranged: true, delay: 1.2, spread: 'row', mix: true, plan: cqPlatePlan,
    lead: [[0.24, 'spnUp', 0.24, 'out'], [0.46, 'spnSet', 0.2, 'in'], [0.76, 'spnCoil', 0.26], [0.92, 'spnGo', 0.14, 'in']],
    blows: [
      cqB(1.5, [[-0.2, 'spnWatch', 0.28], [0, 'spnWatch', 0.1]], { wt: 6, str: 0.62, wind: -0.3, cq: 'rim' }),
      cqB(2.1, [[-0.2, 'spnWatch2', 0.22], [0, 'spnWatch2', 0.1]], { wt: 6, str: 0.62, cq: 'rim' }),
      cqB(2.7, [[-0.2, 'spnWatch', 0.22], [0, 'spnWatch', 0.1]], { wt: 6, str: 0.62, cq: 'rim' }),
      cqB(3.7, [[-0.66, 'spnRun', 0.16], [-0.34, 'spnHigh', 0.2, 'out'], [-0.1, 'spnStamp', 0.18, 'in'], [0, 'spnStampF', 0.1, 'out'], [0.14, 'spnStampF', 0.1]], { wt: 10, str: 0.95, big: true, cq: 'kick' }),
    ],
    tail: [[0.5, 'spnFlip', 0.3], [0.72, 'spnTake', 0.2, 'out'], [1.4, 'swWalk', 0.4], [1.7, 'idleS', 0.3]], end: 1.7,
  },
  cqRoof: {
    name: 'Under the Roof', who: 'collector', reach: 16, delay: 1.2, prep: cqReady, aimAt: cqAimF,
    lead: [[0.3, 'srUp', 0.3], [0.6, 'srRun', 0.28], [1.24, 'srRun', 0.3]],
    blows: [
      cqB(1.6, [[-0.2, 'srDuck', 0.16], [0, 'srHeave', 0.12, 'in'], [0.16, 'srHeaveF', 0.16, 'out']], { wt: 9, str: 0.85, wind: -0.2, cq: 'roof' }),
      cqB(2.5, [[-0.5, 'srBack', 0.24], [-0.18, 'srCoil', 0.26], [0, 'srSwat', 0.13, 'in'], [0.14, 'srSwatF', 0.14, 'out']], { wt: 10, str: 1.05, big: true, cq: 'swat' }),
    ],
    tail: [[0.46, 'srSwatF', 0.2], [0.8, 'swWalk', 0.34], [1.4, 'swWalk', 0.4], [1.7, 'idleS', 0.3]], end: 1.7,
  },
  cqHill: {
    name: 'Downhill', who: 'collector', ranged: true, delay: 1.6, spread: 'row', mix: true, big: true, signature: true, plan: cqHillPlan,
    lead: [[0.3, 'shTurn', 0.3], [0.5, 'shGo', 0.2], [1.75, 'shGo', 0.5], [2.0, 'shLook', 0.22], [2.2, 'shDrop', 0.18, 'in'], [2.4, 'shStep', 0.18], [2.62, 'shRide', 0.2], [3.2, 'shRide2', 0.5]],
    blows: [
      cqB(3.6, [[-0.18, 'shLean', 0.18], [0, 'shHit', 0.12, 'in'], [0.16, 'shRide2', 0.16]], { wt: 8, str: 0.62, wind: -0.3, cq: 'ride' }),
      cqB(4.15, [[-0.16, 'shLean2', 0.18], [0, 'shHit2', 0.12, 'in'], [0.16, 'shRide2', 0.16]], { wt: 8, str: 0.62, cq: 'ride' }),
      cqB(4.7, [[-0.16, 'shLean', 0.18], [0, 'shHit', 0.12, 'in'], [0.16, 'shRide2', 0.16]], { wt: 8, str: 0.62, cq: 'ride' }),
      cqB(5.7, [[-0.6, 'shCrouch', 0.18], [-0.44, 'shJump', 0.14, 'out'], [0, 'shAir', 0.36]], { wt: 11, str: 0.75, big: true, cq: 'gong' }),
      cqB(6.5, [[-0.5, 'shAir2', 0.14], [-0.14, 'shAir2', 0.2], [0, 'shSpike', 0.13, 'in'], [0.16, 'shSpikeF', 0.16, 'out']], { wt: 14, str: 1.2, big: true, cq: 'sun' }),
    ],
    tail: [[0.9, 'shSpikeF', 0.4], [1.2, 'shPull', 0.3], [1.5, 'spnFlip', 0.26], [1.74, 'spnTake', 0.2, 'out'], [2.4, 'swWalk', 0.4], [2.7, 'idleS', 0.3]], end: 2.7,
  },
  // ---------------- the hooked blades
  cqCast: {
    name: 'Cast', who: 'collector', reach: 44, delay: 1.1, prep: cqReady,
    lead: [[0.24, 'okLink', 0.24], [0.6, 'okSwing', 0.3], [0.98, 'okSwing2', 0.34]],
    blows: [
      cqB(1.5, [[-0.36, 'okThrow', 0.12, 'in'], [0, 'okThrowF', 0.3, 'out'], [0.14, 'okTaut', 0.14]], { wt: 6, str: 0.8, wind: -0.36, cq: 'catch' }),
      cqB(2.2, [[-0.42, 'okHaul', 0.12, 'in'], [-0.16, 'okSlide', 0.2], [0, 'okSlash', 0.12, 'in'], [0.16, 'okSlashF', 0.16, 'out']], { wt: 8, str: 1.0, big: true, cq: 'slide' }),
    ],
    tail: [[0.46, 'okSlashF', 0.2], [0.7, 'okRun', 0.24], [1.3, 'okRun', 0.4], [1.56, 'idleO', 0.26]], end: 1.56,
  },
  cqShear: {
    name: 'Shears', who: 'collector', reach: 34, delay: 1.1, prep: cqReady,
    lead: [[0.2, 'okRun', 0.2], [0.74, 'okRun', 0.3], [0.98, 'okWide', 0.22, 'out']],
    blows: [
      cqB(1.3, [[-0.16, 'okWide', 0.12], [0, 'okLow', 0.13, 'in'], [0.1, 'okLow', 0.1]], { wt: 6, str: 0.6, wind: -0.28, cq: 'low' }),
      cqB(1.75, [[-0.15, 'okWideUp', 0.13, 'out'], [0, 'okHigh', 0.13, 'in'], [0.12, 'okHigh', 0.12]], { wt: 6, str: 0.6, cq: 'high' }),
      cqB(2.6, [[-0.5, 'okCross', 0.18], [-0.16, 'okCross2', 0.28], [0, 'okOpen', 0.12, 'in'], [0.16, 'okOpenF', 0.16, 'out']], { wt: 10, str: 1.0, big: true, cq: 'open' }),
    ],
    tail: [[0.46, 'okOpenF', 0.2], [0.7, 'okRun', 0.24], [1.3, 'okRun', 0.4], [1.56, 'idleO', 0.26]], end: 1.56,
  },
  cqThresh: {
    name: 'Threshing', who: 'collector', reach: 36, delay: 1.1, spread: 'row', mix: true, walks: true, plan: (F, a) => cqRow1(F, a),
    lead: [[0.24, 'okSpin', 0.24], [0.96, 'okSpin', 0.4]],
    blows: [
      cqB(1.3, [[-0.16, 'okFanL', 0.16], [0, 'okCutL', 0.13, 'in'], [0.16, 'okCutL', 0.12]], { wt: 7, str: 0.72, wind: -0.28, cq: 'fan' }),
      cqB(1.85, [[-0.16, 'okFanR', 0.2], [0, 'okCutR', 0.13, 'in'], [0.16, 'okCutR', 0.12]], { wt: 7, str: 0.72, cq: 'fan' }),
      cqB(2.4, [[-0.16, 'okFanL', 0.2], [0, 'okCutL', 0.13, 'in'], [0.16, 'okCutL', 0.12]], { wt: 8, str: 0.78, big: true, cq: 'fan' }),
    ],
    tail: [[0.4, 'okSpin', 0.22], [1.1, 'okSpin', 0.4], [1.4, 'idleO', 0.26]], end: 1.4,
  },
  cqSling: {
    name: 'Slingshot', who: 'collector', ranged: true, delay: 1.6, spread: 'row', mix: true, big: true, signature: true, plan: cqSlingPlan,
    lead: [[0.3, 'okWide', 0.3], [0.5, 'okTossL', 0.16, 'in'], [0.8, 'okWideUp', 0.22], [1.0, 'okTossR', 0.16, 'in'], [1.4, 'okTake', 0.3], [2.0, 'okPull', 0.5], [3.0, 'okPull2', 0.9], [3.6, 'okPull3', 0.5]],
    blows: [
      cqB(4.2, [[-0.3, 'okPull3', 0.1], [-0.18, 'okFly', 0.1, 'in'], [0, 'okFly', 0.1], [0.16, 'okFly', 0.1]], { wt: 8, str: 0.6, wind: -0.5, cq: 'through' }),
      cqB(6.0, [[-0.2, 'okFlyB', 0.06], [0, 'okFlyB', 0.1], [0.16, 'okFlyB', 0.1]], { wt: 8, str: 0.55, cq: 'back' }),
      cqB(8.0, [[-0.8, 'okTurnA', 0.14], [-0.5, 'okCatch', 0.24], [-0.16, 'okCross2', 0.24], [0, 'okOpen', 0.12, 'in'], [0.18, 'okOpenF', 0.18, 'out']], { wt: 14, str: 1.2, big: true, cq: 'both' }),
    ],
    tail: [[1.0, 'okOpenF', 0.4], [1.3, 'okRun', 0.3], [2.0, 'okRun', 0.5], [2.3, 'idleO', 0.3]], end: 2.3,
  },
  // ---------------- the war fork
  cqPitch: {
    name: 'Pitch', who: 'collector', reach: 52, delay: 1.2, plan: cqPitchPlan,
    lead: [[0.24, 'fkLow', 0.24], [0.9, 'fkRun', 0.3], [1.04, 'fkRun', 0.14]],
    blows: [
      cqB(1.4, [[-0.16, 'fkDip', 0.18], [0, 'fkLift', 0.12, 'in'], [0.16, 'fkLiftF', 0.16, 'out']], { wt: 8, str: 0.7, wind: -0.2, cq: 'lift' }),
      cqB(2.4, [[-0.62, 'fkHold', 0.2], [-0.4, 'fkCoil', 0.2], [-0.24, 'fkHeave', 0.13, 'in'], [0, 'fkHeaveF', 0.2, 'out'], [0.16, 'fkHeaveF', 0.1]], { wt: 11, str: 0.95, big: true, crash: 1, toss: 1, cq: 'land' }),
      cqB(2.401, [[0, 'fkHeaveF', 0.1]], { wt: 11, str: 0.8, big: true, crash: 2, toss: 2, cq: 'land' }),
    ],
    tail: [[0.5, 'fkRest', 0.3], [1.2, 'fkCarry', 0.4], [1.5, 'idleF', 0.3]], end: 1.5,
  },
  cqFurrow: {
    name: 'Furrow', who: 'collector', reach: 40, delay: 1.2, spread: 'row', mix: true, walks: true, plan: (F, a) => cqRow1(F, a),
    lead: [[0.26, 'fkUp', 0.26, 'out'], [0.4, 'fkStab', 0.12, 'in'], [0.64, 'fkPush', 0.2], [1.2, 'fkPush2', 0.4]],
    blows: [
      cqB(1.5, [[-0.14, 'fkDig', 0.14], [0, 'fkFling', 0.12, 'in'], [0.14, 'fkPush2', 0.14]], { wt: 7, str: 0.7, wind: -0.3, cq: 'heap' }),
      cqB(2.05, [[-0.14, 'fkDig', 0.16], [0, 'fkFling', 0.12, 'in'], [0.14, 'fkPush2', 0.14]], { wt: 7, str: 0.7, cq: 'heap' }),
      cqB(2.6, [[-0.14, 'fkDig', 0.16], [0, 'fkFling', 0.12, 'in'], [0.16, 'fkFlingF', 0.16, 'out']], { wt: 9, str: 0.78, big: true, cq: 'heap' }),
    ],
    tail: [[0.44, 'fkFlingF', 0.2], [0.76, 'fkCarry', 0.32], [1.3, 'fkCarry', 0.4], [1.6, 'idleF', 0.3]], end: 1.6,
  },
  cqPin: {
    name: 'Pin', who: 'collector', reach: 46, delay: 1.2, prep: cqReady,
    lead: [[0.24, 'fkHigh', 0.24], [0.86, 'fkHighR', 0.4]],
    blows: [
      cqB(1.2, [[-0.16, 'fkHighR', 0.1], [0, 'fkPin', 0.13, 'in'], [0.14, 'fkPin', 0.1]], { wt: 8, str: 0.7, wind: -0.24, cq: 'pin' }),
      cqB(2.2, [[-0.6, 'fkLean', 0.2], [-0.3, 'fkRear', 0.24, 'out'], [0, 'fkButt', 0.14, 'in'], [0.14, 'fkButt', 0.1]], { wt: 10, str: 0.75, cq: 'head' }),
      cqB(2.9, [[-0.36, 'fkHaul', 0.18], [-0.14, 'fkHaul', 0.1], [0, 'fkRip', 0.12, 'in'], [0.16, 'fkRipF', 0.16, 'out']], { wt: 10, str: 0.85, big: true, cq: 'rip' }),
    ],
    tail: [[0.46, 'fkRipF', 0.2], [0.8, 'fkCarry', 0.34], [1.3, 'fkCarry', 0.4], [1.6, 'idleF', 0.3]], end: 1.6,
  },
  cqHay: {
    name: 'Hay Day', who: 'collector', reach: 44, delay: 1.6, spread: 'row', mix: true, big: true, signature: true, walks: true, plan: cqHayPlan,
    lead: [[0.24, 'fkLow', 0.24], [0.6, 'fkSpit', 0.3], [1.2, 'fkRun', 0.4]],
    blows: [
      cqB(1.6, [[-0.18, 'fkDip', 0.16], [0, 'fkLift', 0.12, 'in'], [0.14, 'fkTossU', 0.14, 'out']], { wt: 7, str: 0.5, wind: -0.24, cq: 'up' }),
      cqB(3.55, [[-0.2, 'fkWait', 0.18], [0, 'fkJug', 0.14], [0.14, 'fkTossU', 0.12, 'out']], { wt: 7, str: 0.5, cq: 'down' }),
    ].concat(cqAll(6.35, [[-0.8, 'fkWait', 0.2], [-0.5, 'fkBat', 0.26], [-0.16, 'fkBat2', 0.3], [0, 'fkSwing', 0.13, 'in'], [0.2, 'fkSwingF', 0.2, 'out']], { wt: 14, str: 1.1, big: true, only: true, cq: 'bat' })),
    tail: [[0.9, 'fkSwingF', 0.4], [1.3, 'fkCarry', 0.4], [1.9, 'fkCarry', 0.4], [2.2, 'idleF', 0.3]], end: 2.2,
  },
  // ---------------- the iron staff
  cqEnds: {
    name: 'Long and Short', who: 'collector', reach: 46, delay: 1.1, prep: cqReady,
    lead: [[0.2, 'stTake', 0.2], [0.7, 'stRun', 0.3], [0.9, 'stWind', 0.18]],
    blows: [
      cqB(1.2, [[-0.14, 'stWind', 0.1], [0, 'stRib', 0.1, 'in'], [0.06, 'stRib', 0.05]], { wt: 6, str: 0.6, wind: -0.28, cq: 'far' }),
      cqB(1.55, [[-0.1, 'stRib', 0.08], [0, 'stSho', 0.1, 'in'], [0.12, 'stSho', 0.1]], { wt: 6, str: 0.6, cq: 'near' }),
      cqB(2.5, [[-0.56, 'stRest', 0.2], [-0.3, 'stRest', 0.14], [-0.13, 'stSlide', 0.14, 'out'], [0, 'stLong', 0.12, 'in'], [0.16, 'stLongF', 0.16, 'out']], { wt: 10, str: 1.0, big: true, cq: 'far' }),
    ],
    tail: [[0.46, 'stLongF', 0.2], [0.74, 'stRun', 0.28], [1.3, 'stRun', 0.4], [1.56, 'idleT', 0.26]], end: 1.56,
  },
  cqPole: {
    name: 'Top of the Post', who: 'collector', ranged: true, delay: 1.2, spread: 'row', mix: true, plan: (F, a) => cqRow1(F, a),
    lead: [[0.2, 'stTake', 0.2], [0.6, 'stRun', 0.3], [0.8, 'stSet', 0.16, 'in'], [0.98, 'stHop', 0.16, 'out'], [1.3, 'stTop', 0.28]],
    blows: [
      cqB(1.8, [[-0.26, 'stTip', 0.22], [0, 'stKick', 0.14, 'in'], [0.14, 'stKick', 0.1]], { wt: 7, str: 0.7, wind: -0.3, cq: 'heel' }),
      cqB(2.4, [[-0.24, 'stTip', 0.2], [0, 'stKick2', 0.14, 'in'], [0.14, 'stKick2', 0.1]], { wt: 7, str: 0.7, cq: 'heel' }),
      cqB(3.0, [[-0.24, 'stTip', 0.2], [0, 'stKick', 0.14, 'in'], [0.14, 'stKick', 0.1]], { wt: 9, str: 0.8, big: true, cq: 'heel' }),
    ],
    tail: [[0.4, 'stTop', 0.24], [0.62, 'stDown', 0.2, 'in'], [0.84, 'stSet', 0.2], [1.1, 'stRun', 0.24], [1.5, 'stRun', 0.3], [1.76, 'idleT', 0.26]], end: 1.76,
  },
  cqLeave: {
    name: 'Leave It Standing', who: 'collector', reach: 26, delay: 1.2, prep: cqReady,
    lead: [[0.2, 'stTake', 0.2], [0.5, 'stStand', 0.28], [0.64, 'stStand', 0.1], [0.84, 'stStroll', 0.2], [1.22, 'stStroll', 0.2]],
    blows: [
      cqB(1.6, [[-0.18, 'stSlap0', 0.18], [0, 'stSlap', 0.12, 'in'], [0.16, 'stSlapF', 0.16, 'out']], { wt: 7, str: 0.75, wind: -0.2, cq: 'slap' }),
      cqB(2.5, [[-0.5, 'stReach', 0.22], [-0.28, 'stReach', 0.1], [-0.14, 'stGrab', 0.12], [0, 'stRound', 0.13, 'in'], [0.16, 'stRoundF', 0.16, 'out']], { wt: 11, str: 1.1, big: true, cq: 'round' }),
    ],
    tail: [[0.46, 'stRoundF', 0.2], [0.74, 'stRun', 0.28], [1.3, 'stRun', 0.4], [1.56, 'idleT', 0.26]], end: 1.56,
  },
  cqThree: {
    name: 'Three Pieces', who: 'collector', reach: 58, delay: 1.6, spread: 'row', mix: true, big: true, signature: true, plan: (F, a) => cqThenAll(F, a, 6, 81),
    lead: [[0.3, 'stHold', 0.3], [0.7, 'stHold', 0.2], [0.86, 'stTwist', 0.14, 'in'], [1.1, 'stTwist', 0.1], [1.4, 'stDrop', 0.26, 'in'], [1.74, 'st3A', 0.3]],
    blows: cqRep(6, i => cqB(2.2 + 0.55 * i, [[-0.16, i % 2 ? 'st3B' : 'st3A', 0.17], [0, i % 2 ? 'st3Bk' : 'st3Ak', 0.14, 'in'], [0.12, i % 2 ? 'st3Bk' : 'st3Ak', 0.1]], { wt: 7, str: 0.48, wind: i ? undefined : -0.3, cq: 'bend' })).concat(
      cqAll(6.15, [[-0.86, 'st3W', 0.18], [-0.6, 'stHold', 0.22], [-0.34, 'stAim', 0.22], [-0.1, 'stAim', 0.1], [0, 'stDrive', 0.1, 'in'], [0.2, 'stDriveF', 0.2, 'out']], { wt: 14, str: 1.1, big: true, cq: 'drive' })),
    tail: [[0.9, 'stDriveF', 0.4], [1.2, 'stRun', 0.3], [1.7, 'stRun', 0.4], [2.0, 'idleT', 0.3]], end: 2.0,
  },
  // (his answer to a move he has seen)
  cqAnswer: {
    name: 'Seen It', who: 'collector', reach: 48, delay: 0, prep: cqReady,
    lead: [[0.16, 'stTake', 0.16], [0.5, 'stRun', 0.26]],
    blows: [cqB(0.95, [[-0.18, 'stWind', 0.2], [0, 'stLong', 0.13, 'in'], [0.14, 'stLongF', 0.14, 'out']], { wt: 7, str: 0.8, cq: 'far' })],
    tail: [[0.36, 'stLongF', 0.2], [0.6, 'stRun', 0.24], [1.0, 'stRun', 0.3], [1.24, 'idleT', 0.24]], end: 1.24,
  },
  // ---------------- the long axe
  cqTimber: {
    name: 'Timber', who: 'collector', reach: 50, delay: 1.3, prep: cqReady,
    lead: [[0.24, 'axSpit', 0.24], [0.6, 'axRub', 0.2], [0.8, 'axGrip', 0.18], [1.3, 'axStep', 0.4], [1.62, 'axUp', 0.3, 'out']],
    blows: [cqB(2.3, [[-0.4, 'axUp2', 0.24], [-0.14, 'axUp2', 0.2], [0, 'axDown', 0.13, 'in'], [0.16, 'axDownF', 0.16, 'out']], { wt: 15, str: 2.1, wind: -0.5, big: true, cq: 'timber' })],
    tail: [[0.6, 'axDownF', 0.3], [0.8, 'axLift', 0.2], [1.1, 'axCarry', 0.3], [1.7, 'axCarry', 0.4], [2.0, 'idleX', 0.3]], end: 2.0,
  },
  cqFirew: {
    name: 'Firewood', who: 'collector', ranged: true, delay: 1.3, spread: 'row', mix: true, plan: cqSplitPlan,
    lead: [[0.3, 'axCarry', 0.3], [0.56, 'axToe', 0.24], [0.74, 'axKick', 0.14, 'in'], [1.0, 'axUp', 0.22, 'out'], [1.22, 'axUp', 0.1]],
    blows: [
      cqB(1.7, [[-0.36, 'axMid', 0.11, 'in'], [0, 'axMidF', 0.3, 'out'], [0.1, 'axMidF', 0.1]], { wt: 11, str: 1.0, wind: -0.4, big: true, cq: 'log' }),
      cqB(2.3, [[0, 'axLean', 0.3], [0.1, 'axLean', 0.1]], { wt: 11, str: 1.0, big: true, cq: 'log' }),
    ],
    tail: [[0.4, 'axLean', 0.2], [0.8, 'axCarry', 0.3], [1.2, 'idleX', 0.3]], end: 1.2,
  },
  cqShort: {
    name: 'Short Grip', who: 'collector', reach: 32, delay: 1.2, prep: cqReady,
    lead: [[0.24, 'axChoke', 0.24], [0.7, 'axChokeR', 0.3], [0.88, 'axChokeR', 0.1]],
    blows: [
      cqB(1.1, [[-0.12, 'axC1', 0.1], [0, 'axC1h', 0.1, 'in'], [0.04, 'axC1h', 0.04]], { wt: 6, str: 0.42, wind: -0.28, cq: 'chip' }),
      cqB(1.4, [[-0.1, 'axC2', 0.04], [0, 'axC2h', 0.1, 'in'], [0.04, 'axC2h', 0.04]], { wt: 6, str: 0.42, cq: 'chip' }),
      cqB(1.7, [[-0.1, 'axC1', 0.04], [0, 'axC1h', 0.1, 'in'], [0.1, 'axC1h', 0.1]], { wt: 6, str: 0.42, cq: 'chip' }),
      cqB(2.8, [[-0.74, 'axLet', 0.2], [-0.44, 'axSlide', 0.26], [-0.14, 'axWide', 0.28], [0, 'axSweep', 0.13, 'in'], [0.18, 'axSweepF', 0.18, 'out']], { wt: 12, str: 1.1, big: true, cq: 'sweep' }),
    ],
    tail: [[0.5, 'axSweepF', 0.2], [0.8, 'axCarry', 0.3], [1.4, 'axCarry', 0.4], [1.7, 'idleX', 0.3]], end: 1.7,
  },
  cqStone: {
    name: 'The Tall Stone', who: 'collector', ranged: true, delay: 1.7, spread: 'row', mix: true, big: true, signature: true, plan: cqStonePlan,
    lead: [[0.3, 'axCarry', 0.3], [0.5, 'axHook', 0.2, 'in'], [0.76, 'axHeave', 0.22], [1.1, 'axHeaveF', 0.24, 'out'], [1.6, 'axLookUp', 0.4], [1.82, 'axWide', 0.2]],
    blows: [
      cqB(2.3, [[-0.3, 'axWide', 0.16], [-0.2, 'axBite', 0.1, 'in'], [0, 'axBiteF', 0.18, 'out'], [0.1, 'axBiteF', 0.1]], { wt: 9, str: 0.62, wind: -0.4, cq: 'slab' }),
      cqB(3.2, [[-0.36, 'axWide', 0.34], [-0.2, 'axBite', 0.1, 'in'], [0, 'axBiteF', 0.18, 'out'], [0.1, 'axBiteF', 0.1]], { wt: 9, str: 0.62, cq: 'slab' }),
      cqB(4.1, [[-0.36, 'axWide', 0.34], [-0.2, 'axBite', 0.1, 'in'], [0, 'axBiteF', 0.18, 'out'], [0.1, 'axBiteF', 0.1]], { wt: 9, str: 0.62, cq: 'slab' }),
    ].concat(cqAll(5.9, [[-1.3, 'axStepB', 0.3], [-0.9, 'axShove', 0.3], [-0.5, 'axShove2', 0.34], [0, 'axShoveF', 0.4], [0.16, 'axShoveF', 0.1]], { wt: 14, str: 0.9, big: true, cq: 'pillar' }),
      [cqB(7.5, [[-1.2, 'axRun', 0.16], [-0.62, 'axRun', 0.3], [-0.4, 'axJump', 0.16, 'out'], [-0.14, 'axTop', 0.2], [0, 'axDown', 0.14, 'in'], [0.18, 'axDownF', 0.18, 'out']], { wt: 15, str: 1.35, big: true, cq: 'half' })]),
    tail: [[0.9, 'axDownF', 0.4], [1.2, 'axLift', 0.28], [1.5, 'axCarry', 0.3], [2.2, 'axCarry', 0.4], [2.5, 'idleX', 0.3]], end: 2.5,
  },
  // ---------------- the chain whip
  cqCracks: {
    name: 'Three Cracks', who: 'collector', ranged: true, delay: 1.1, prep: cqReady, aimAt: cqAimL,
    lead: [[0.24, 'whLet', 0.24], [0.6, 'whBack', 0.3], [0.96, 'whUp', 0.3]],
    blows: [
      cqB(1.3, [[-0.2, 'whUp', 0.14], [-0.08, 'whOver', 0.12, 'in'], [0, 'whOverF', 0.08, 'out'], [0.12, 'whOverF', 0.1]], { wt: 6, str: 0.6, wind: -0.3, cq: 'crack' }),
      cqB(1.9, [[-0.24, 'whLow', 0.2], [-0.08, 'whUnder', 0.12, 'in'], [0, 'whUnderF', 0.08, 'out'], [0.1, 'whUnderF', 0.1]], { wt: 6, str: 0.6, cq: 'crack' }),
      cqB(2.35, [[-0.16, 'whSide', 0.13], [-0.06, 'whAcross', 0.1, 'in'], [0, 'whAcrossF', 0.06, 'out'], [0.16, 'whAcrossF', 0.1]], { wt: 9, str: 0.95, big: true, cq: 'crack' }),
    ],
    tail: [[0.44, 'whDraw', 0.26], [0.9, 'whCoil', 0.4], [1.2, 'idleC', 0.3]], end: 1.2,
  },
  cqJump: {
    name: 'Skipping Rope', who: 'collector', ranged: true, delay: 1.2, spread: 'row', mix: true, plan: (F, a) => cqRow1(F, a, cqLastOf(F, a.actor)),
    lead: [[0.24, 'whLet', 0.24], [0.5, 'whBack', 0.24], [0.74, 'whLay', 0.16, 'in'], [1.1, 'whLay', 0.2]],
    blows: [
      cqB(1.5, [[-0.26, 'whTurnU', 0.13, 'out'], [-0.1, 'whTurnD', 0.13, 'in'], [0, 'whTurnD', 0.06], [0.1, 'whLay', 0.1]], { wt: 7, str: 0.7, wind: -0.36, cq: 'wave' }),
      cqB(2.0, [[-0.24, 'whTurnU', 0.09, 'out'], [-0.1, 'whTurnD', 0.12, 'in'], [0, 'whTurnD', 0.06], [0.1, 'whLay', 0.1]], { wt: 7, str: 0.7, cq: 'wave' }),
      cqB(2.5, [[-0.24, 'whTurnU', 0.09, 'out'], [-0.1, 'whTurnD', 0.12, 'in'], [0, 'whTurnD', 0.06], [0.16, 'whTurnD', 0.1]], { wt: 9, str: 0.8, big: true, cq: 'wave' }),
    ],
    tail: [[0.46, 'whDraw', 0.28], [0.9, 'whCoil', 0.4], [1.2, 'idleC', 0.3]], end: 1.2,
  },
  cqWay: {
    name: 'The Long Way', who: 'collector', ranged: true, delay: 1.2, prep: cqReady, aimAt: cqAimL,
    lead: [[0.24, 'whLet', 0.24], [0.5, 'whBack', 0.24], [0.7, 'whOver', 0.14, 'in'], [0.86, 'whOverF', 0.14, 'out'], [1.5, 'whFeel', 0.4]],
    blows: [
      cqB(2.0, [[-0.3, 'whFeel', 0.1], [-0.12, 'whTurnU', 0.16, 'out'], [0, 'whTurnD', 0.1, 'in'], [0.14, 'whFeel', 0.14]], { wt: 8, str: 0.9, wind: -0.3, cq: 'behind' }),
      cqB(2.8, [[-0.4, 'whGrip', 0.2], [-0.16, 'whGrip2', 0.22], [0, 'whHaul', 0.13, 'in'], [0.16, 'whHaulF', 0.16, 'out']], { wt: 10, str: 1.0, big: true, cq: 'home' }),
    ],
    tail: [[0.46, 'whDraw', 0.28], [0.9, 'whCoil', 0.4], [1.2, 'idleC', 0.3]], end: 1.2,
  },
  cqCoil: {
    name: 'Coil', who: 'collector', ranged: true, delay: 1.6, spread: 'row', mix: true, big: true, signature: true, plan: (F, a) => cqThenAll(F, a, 5, 91),
    lead: [[0.24, 'whLet', 0.24], [0.5, 'whBack', 0.24], [0.86, 'whUp', 0.3], [1.1, 'whAcross', 0.2, 'in'], [1.4, 'whWalk', 0.28], [2.1, 'whWalk', 0.4]],
    blows: cqRep(5, i => cqB(2.6 + 0.6 * i, [[-0.3, 'whWalk', 0.14], [0, i % 2 ? 'whWalkB' : 'whWalkA', 0.26], [0.12, i % 2 ? 'whWalkB' : 'whWalkA', 0.1]], { wt: 6, str: 0.5, wind: i ? undefined : -0.3, cq: 'lap' })).concat(
      cqAll(6.3, [[-1.0, 'whWalk', 0.14], [-0.66, 'whGrip', 0.3], [-0.2, 'whGrip2', 0.4], [0, 'whHaul', 0.12, 'in'], [0.2, 'whHaulF', 0.2, 'out']], { wt: 14, str: 1.1, big: true, cq: 'undone' })),
    tail: [[0.9, 'whHaulF', 0.4], [1.3, 'whDraw', 0.4], [1.8, 'whCoil', 0.4], [2.1, 'idleC', 0.3]], end: 2.1,
  },
  // ---------------- the wooden sword: three plain cuts, down, up and across. His front foot comes up before each
  cqFirst: {
    name: 'First Lesson', who: 'collector', reach: 42, delay: 1.0, prep: cqReady,
    lead: [[0.2, 'wdTake', 0.2], [0.72, 'wdRun', 0.3], [0.9, 'wdHi', 0.16, 'out']],
    blows: [
      cqB(1.1, [[-0.14, 'wdHiL', 0.06], [0, 'wdDown', 0.12, 'in'], [0.06, 'wdDown', 0.05]], { wt: 6, str: 0.62, wind: -0.28, cq: 'down' }),
      cqB(1.45, [[-0.15, 'wdLoL', 0.14], [0, 'wdRise', 0.12, 'in'], [0.06, 'wdRise', 0.05]], { wt: 6, str: 0.62, cq: 'rise' }),
      cqB(1.8, [[-0.15, 'wdSiL', 0.14], [0, 'wdLevel', 0.12, 'in'], [0.14, 'wdLevelF', 0.14, 'out']], { wt: 9, str: 0.9, big: true, cq: 'level' }),
    ],
    tail: [[0.5, 'wdLevelF', 0.2], [0.8, 'wdRunZ', 0.3], [0.82, 'wdRun', 0.02, 'lin'], [1.4, 'wdRun', 0.4], [1.7, 'idleW', 0.3]], end: 1.7,
  },
  cqSecond: {
    name: 'Second Lesson', who: 'collector', reach: 42, delay: 1.1, plan: cqWaitPlan,
    lead: [[0.2, 'wdTake', 0.2], [0.72, 'wdRun', 0.3], [0.9, 'wdHi', 0.16, 'out']],
    blows: [
      cqB(1.1, [[-0.14, 'wdHiL', 0.06], [0, 'wdDown', 0.12, 'in'], [0.06, 'wdDown', 0.05]], { wt: 6, str: 0.7, wind: -0.28, cq: 'down' }),
      cqB(1.45, [[-0.15, 'wdLoL', 0.14], [0, 'wdRise', 0.12, 'in'], [0.06, 'wdRise', 0.05]], { wt: 6, str: 0.7, cq: 'rise' }),
      cqB(1.8, [[-0.15, 'wdSiL', 0.14], [0, 'wdLevel', 0.12, 'in'], [0.14, 'wdLevelF', 0.14, 'out']], { wt: 9, str: 1.0, big: true, cq: 'level' }),
    ],
    tail: [[0.5, 'wdLevelF', 0.2], [0.8, 'wdRunZ', 0.3], [0.82, 'wdRun', 0.02, 'lin'], [1.4, 'wdRun', 0.4], [1.7, 'idleW', 0.3]], end: 1.7,
  },
  // (def.half: that much of the whole of their health, unguarded)
  cqLast: {
    name: 'Last Lesson', who: 'collector', reach: 42, delay: 1.6, spread: 'row', mix: true, big: true, signature: true, walks: true, plan: cqLastPlan,
    lead: [[0.3, 'wdStill', 0.3], [0.8, 'wdBow', 0.46], [1.2, 'wdBow', 0.2], [1.6, 'wdStill', 0.36], [1.9, 'wdTake', 0.3], [2.3, 'wdRun', 0.3]],
    blows: [
      cqB(2.8, [[-0.36, 'wdHi', 0.12, 'out'], [-0.14, 'wdHiL', 0.16], [0, 'wdDown', 0.12, 'in'], [0.1, 'wdDown', 0.08]], { wt: 10, str: 1.3, half: 0.5, big: true, cq: 'down' }),
      cqB(3.5, [[-0.34, 'wdLo', 0.22], [-0.14, 'wdLoL', 0.16], [0, 'wdRise', 0.12, 'in'], [0.1, 'wdRise', 0.08]], { wt: 10, str: 1.3, half: 0.5, big: true, cq: 'rise' }),
      cqB(4.2, [[-0.34, 'wdSi', 0.22], [-0.14, 'wdSiL', 0.16], [0, 'wdLevel', 0.12, 'in'], [0.1, 'wdLevel', 0.08], [0.12, 'wdLevelB', 0.02, 'lin']], { wt: 10, str: 1.3, half: 0.5, big: true, cq: 'level' }),
      cqB(4.9, [[-0.36, 'wdHi', 0.2], [-0.14, 'wdHiL', 0.18], [0, 'wdDown', 0.12, 'in'], [0.2, 'wdDownF', 0.2, 'out']], { wt: 12, str: 1.4, half: 0.5, big: true, cq: 'last' }),
    ],
    tail: [[0.9, 'wdDownF', 0.4], [1.3, 'wdTake', 0.36], [1.6, 'wdStill', 0.3], [1.8, 'wdNod', 0.2], [2.1, 'wdStill', 0.24], [2.5, 'wdRun', 0.3], [3.1, 'wdRun', 0.4], [3.4, 'idleW', 0.3]], end: 3.4,
  },
  // ---------------- what he took from them, his own way
  cqFire: {
    name: 'Borrowed Fire', who: 'collector', reach: 42, delay: 1.2, el: 'fire', prep: cqReady, aimAt: (F, u) => cqLessonOf(F, u, 'cqFire'),
    lead: [[0.24, 'wdTake', 0.24], [0.5, 'wdDrag', 0.24], [1.3, 'wdDrag', 0.4], [1.62, 'wdDrag', 0.2]],
    blows: [cqB(2.2, [[-0.46, 'wdSwing', 0.1], [-0.28, 'wdFire', 0.18, 'out'], [-0.13, 'wdFireL', 0.14], [0, 'wdBurn', 0.13, 'in'], [0.18, 'wdBurnF', 0.18, 'out']], { wt: 13, str: 1.55, el: 'fire', wind: -0.46, big: true, inflict: { id: 'burn', n: 2 }, cq: 'fire' })],
    tail: [[0.7, 'wdBurnF', 0.3], [1.0, 'wdUpright', 0.3], [1.3, 'wdUpright', 0.2], [1.42, 'wdPuff', 0.1, 'in'], [1.7, 'wdPuff', 0.1], [2.0, 'wdRun', 0.3], [2.6, 'wdRun', 0.4], [2.9, 'idleW', 0.3]], end: 2.9,
  },
  cqGlide: {
    name: 'Borrowed Step', who: 'collector', reach: 34, delay: 1.2, prep: cqReady, aimAt: (F, u) => cqLessonOf(F, u, 'cqGlide'),
    lead: [[0.3, 'wdPoise', 0.3], [0.56, 'wdPoise', 0.1], [0.72, 'wdPush', 0.14, 'in'], [0.9, 'wdSkate', 0.16, 'out'], [1.14, 'wdSkate2', 0.22], [1.3, 'wdTrip', 0.13, 'in'], [1.6, 'wdTrip2', 0.26]],
    blows: [
      cqB(2.0, [[-0.26, 'wdShoulder', 0.16], [0, 'wdBarge', 0.14, 'in'], [0.1, 'wdBarge', 0.1]], { wt: 10, str: 0.95, wind: -0.3, big: true, cq: 'barge' }),
      cqB(2.7, [[-0.46, 'wdT1', 0.12], [-0.34, 'wdT2', 0.12, 'lin'], [-0.22, 'wdT1', 0.12, 'lin'], [-0.12, 'wdT3', 0.1, 'out'], [0, 'wdWhirl', 0.12, 'in'], [0.16, 'wdWhirlF', 0.16, 'out']], { wt: 10, str: 1.0, big: true, cq: 'spin' }),
    ],
    tail: [[0.4, 'wdTotter', 0.2], [0.7, 'wdTotter2', 0.3], [1.0, 'wdTake', 0.3], [1.3, 'wdRun', 0.26], [1.8, 'wdRun', 0.4], [2.1, 'idleW', 0.3]], end: 2.1,
  },
  cqFlight: {
    name: 'Borrowed Flight', who: 'collector', ranged: true, delay: 1.2, prep: cqReady, aimAt: (F, u) => cqLessonOf(F, u, 'cqFlight'),
    lead: [[0.3, 'wdNock', 0.3], [0.8, 'wdAim', 0.44], [1.1, 'wdAim2', 0.2], [1.24, 'wdLoose', 0.12, 'in'], [1.4, 'wdLooseF', 0.16, 'out'], [1.8, 'wdShade', 0.3]],
    blows: [cqB(2.9, [[-0.6, 'wdShade', 0.2], [0, 'wdShade2', 0.5], [0.14, 'wdShade2', 0.1]], { wt: 14, str: 1.55, wind: -0.6, big: true, cq: 'drop' })],
    tail: [[0.4, 'wdShade2', 0.2], [0.7, 'wdStroll', 0.3], [1.5, 'wdStroll', 0.4], [1.7, 'wdPick', 0.2], [1.8, 'wdPick', 0.1], [1.96, 'wdPull', 0.14, 'out'], [2.3, 'wdRun', 0.3], [2.9, 'wdRun', 0.4], [3.2, 'idleW', 0.3]], end: 3.2,
  },
});
// (the axe stuck: he pulls it out with a lump of the road on it, and drags that home. out: the moment it comes)
const CQ_STUCK = { tail: [[0.4, 'axDownF', 0.2], [0.6, 'axTug', 0.18], [0.74, 'axTug', 0.1], [0.94, 'axTug2', 0.16, 'in'], [1.06, 'axTug2', 0.1], [1.26, 'axDrag', 0.2, 'out'], [2.3, 'axDrag', 0.4], [2.6, 'axStuck', 0.3]], end: 2.6, out: 0.86 };
const CQ_TOLD = ['cqWall', 'cqPlate', 'cqRoof', 'cqHill', 'cqCast', 'cqShear', 'cqThresh', 'cqSling', 'cqPitch', 'cqFurrow', 'cqPin', 'cqHay', 'cqEnds', 'cqPole', 'cqLeave', 'cqThree', 'cqAnswer', 'cqTimber', 'cqFirew', 'cqShort', 'cqStone', 'cqCracks', 'cqJump', 'cqWay', 'cqCoil', 'cqFirst', 'cqSecond', 'cqLast', 'cqFire', 'cqGlide', 'cqFlight'];
KITS.collector.moves.push(...CQ_TOLD);
Object.assign(CQ_KIT, {
  3: { moves: ['cqWall', 'cqPlate', 'cqRoof'], ult: 'cqHill' }, 5: { moves: ['cqCast', 'cqShear', 'cqThresh'], ult: 'cqSling' }, 6: { moves: ['cqPitch', 'cqFurrow', 'cqPin'], ult: 'cqHay' },
  4: { moves: ['cqFirst', 'cqSecond'], ult: 'cqLast', more: ['cqFire', 'cqGlide', 'cqFlight'] }, 7: { moves: ['cqEnds', 'cqPole', 'cqLeave'], ult: 'cqThree' }, 8: { moves: ['cqTimber', 'cqFirew', 'cqShort'], ult: 'cqStone' }, 9: { moves: ['cqCracks', 'cqJump', 'cqWay'], ult: 'cqCoil' },
});
Object.assign(CQ_HOLD, { 5: 'idleO', 6: 'idleF', 7: 'idleT', 8: 'idleX', 9: 'idleC' });
for (const w of [3, 4, 5, 6, 7, 8, 9]) { FIGHTS['collector' + w] = Object.assign({}, FIGHTS.collector, { cqPicks: [w] }); FIGHTS['collector' + w + 'Act'] = Object.assign({}, FIGHTS.collectorAct, { cqPicks: [w] }); }

// ---------------------------------------------------------------- the rules
// the hooks: what one of them had, on him now. { id, n, h: whose } (or { focus, h })
const CQ_GOOD = ['haste', 'regen', 'protect', 'shell', 'bless'];
function cqSteal(F, u, h) {
  const T = u.mem.cqTook || (u.mem.cqTook = []), id = CQ_GOOD.find(k => (k === 'haste' || k === 'bless' ? h[k] > 0 : h.fx && h.fx[k]));
  if (!id) { const n = Math.min(CQ_FOCUS, h.focus); if (n) { h.focus -= n; T.push({ focus: n, h: h.id }); fightEmit(F, 'cqTook', { unit: h, by: u, focus: n }); } return; }
  let n; if (id === 'haste' || id === 'bless') { n = h[id]; h[id] = 0; u[id] = Math.max(u[id] || 0, n); } else { n = h.fx[id].n; delete h.fx[id]; fightAfflict(F, u, id, { n }); }
  T.push({ id, n, h: h.id }); fightEmit(F, 'cqTook', { unit: h, by: u, id });
}
function cqGiveBack(F, u) {
  const T = u.mem.cqTook || []; u.mem.cqTook = []; if (!T.length) return;
  for (const q of T) { const h = cqUp(F, q.h); if (q.id) { if (q.id === 'haste' || q.id === 'bless') u[q.id] = 0; else if (u.fx) delete u.fx[q.id]; } if (!h) continue; if (q.focus) fightGain(h, q.focus); else if (q.id === 'haste' || q.id === 'bless') h[q.id] = Math.max(h[q.id] || 0, q.n); else fightAfflict(F, h, q.id, { n: q.n }); fightEmit(F, 'cqBack', { unit: h, id: q.id }); }
}
{
  const fr0 = fightResolve, fe0 = fightEndAction, fs0 = fightStart, mf0 = makeFight, ob0 = KITS.collector.onBroken;
  const isC = u => u && u.kind === 'collector';
  // a weapon comes into his hands: what its rule starts from
  const fresh = (F, u) => { const w = u.wpn; if (u.mem.cqHas === w) return; u.mem.cqHas = w; u.mem.cqFace = null; u.mem.cqSeen = null; if (w === 3) cqFaceNew(F, u); };
  makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (isC(u)) fresh(F, u); return F; };
  KITS.collector.onBroken = function (F, u) { if (u.wpn === 5) cqGiveBack(F, u); u.mem.cqStuck = false; u.mem.cqAns = null; ob0.apply(this, arguments); u.mem.cqHas = null; };
  KITS.collector.onLand = function (F, a, b, o) { if (a.actor.wpn === 5 && !o.inTime && !a.target.down && !b.stone && !b.sidestep) cqSteal(F, a.actor, a.target); };
  fightStart = function (F, u, id) {
    const r = fs0.apply(this, arguments), a = F.act; if (isC(u)) { fresh(F, u); if (u.mem.cqAns && id === 'cqAnswer') u.mem.cqAns = null; return r; }
    // a move he has seen, or one he is seeing now
    if (a && u.side === 'hero' && !a.move.ally && !a.move.item) for (const c of F.living('enemy')) if (isC(c) && c.wpn === 7 && !c.broken && (a.target === c || a.move.all)) a.cqOn = c, a.cqRead = cqSeen(c, u, a.move);
    return r;
  };
  fightResolve = function (F, a, b) {
    const u = a.actor; if (!isC(u) || b.input !== 'guard') return fr0.apply(this, arguments);
    const ok = b.grade === 'clean' || b.grade === 'good', w = u.wpn;
    if (b.def.toss && ok) cqMul = 0;
    if (a.id === 'cqHay' && b.def.cq === 'down' && a.cqUp && (ok || b.tgt.down)) {
      // off the fork and onto their feet: the swing is not for them
      a.cqUp.delete(b.tgt); a.cqOut = a.cqOut || {}; a.cqOut[b.tgt.id] = b.L; const i = a.blows.findIndex(q => q.def.cq === 'bat' && q.tgt === b.tgt); if (i > 0) { a.blows.splice(i, 1); cqIndex(a); const G = a.blows.find(q => q.def.cq === 'bat'); if (G && !G.def.keys[1]) G.def = MOVES.cqHay.blows[2]; }
    }
    const r = fr0.apply(this, arguments); cqMul = 1;
    if (a.target && a.target.down && a.cqUp) a.cqUp.delete(a.target);
    if (!a.done) cqGroup(F, a, b);
    // the axe: the last blow of it stopped dead
    if (w === 8 && a.done && b.grade === 'clean' && b.i === a.blows.length - 1 && !u.down && !u.broken) { u.mem.cqStuck = true; a.cqStuckAt = b.L; { const d = CQ_STUCK.end - a.move.end; a.move = Object.assign({}, a.move, { tail: CQ_STUCK.tail, end: CQ_STUCK.end }); if (a.endT != null) a.endT += d; } fightEmit(F, 'cqStuck', { unit: u, act: a }); }
    return r;
  };
  fightEndAction = function (F) {
    const a = F.act, A = a && a.actor, r = fe0.apply(this, arguments); if (!A || F.over) return r;
    for (const u of F.units) if (isC(u) && !u.down) {
      if (u.broken) continue; fresh(F, u);
      if (u.wpn === 3 && (A === u || !cqFaceOf(F, u))) cqFaceNew(F, u);
      if (A.side === 'hero' && F.units.includes(A) && !A.down) u.mem.cqLastBy = A.id;
      if (u.wpn === 7 && a.cqOn === u && A.side === 'hero') {
        if (a.cqRead && !A.down && F.living('hero').includes(A)) { if (!u.mem.cqAns) u.mem.cqAnsNext = u.next; u.mem.cqAns = A.id; u.next = F.now; }
        else if (a.blows.some(q => q.grade)) { (u.mem.cqSeen = u.mem.cqSeen || {})[A.kind + ':' + a.move.name] = true; }
      }
      if (A === u && a.id === 'cqAnswer' && u.mem.cqAnsNext != null) { u.next = Math.max(u.mem.cqAnsNext, F.now + 0.01); u.mem.cqAnsNext = null; }
      if (A === u && u.mem.cqStuck) { u.mem.cqStuck = false; u.skip = 1; u.stance = 'axStuck'; u.mem.cqFree = true; }
    }
    return r;
  };
  const ai0 = KITS.collector.ai;
  KITS.collector.ai = function (F, u) {
    if (u.mem.cqAns != null && u.wpn === 7 && cqUp(F, u.mem.cqAns)) return 'cqAnswer'; if (u.mem.cqAnsNext != null) { u.mem.cqAnsNext = null; u.mem.cqAns = null; }
    return ai0.apply(this, arguments);
  };
  MOVES.cqAnswer.aimAt = (F, u) => (u.mem.cqAns == null ? null : cqUp(F, u.mem.cqAns));
  // the turn he spends getting the axe out
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const C = F.units.filter(u => isC(u) && u.mem.cqFree && u.skip), r = nt0.apply(this, arguments);
    for (const u of C) if (!u.skip && !u.broken) { u.mem.cqFree = false; u.stance = 'idleX'; fightEmit(F, 'cqFree', { unit: u }); } return r;
  };
}

// ---------------------------------------------------------------- the Catch, and what he does with it
// Once with each weapon, after his second move with it, he stands with his free hand open (u.mem.cqOpenHand) until his next turn. A
// weapon skill on him that misses a press is his: h.cqLock[move id] = the Collector's id (its fighter can't use it), and
// u.mem.cqCaught holds { h, kind, id }, CQ_HOLDS of them at most. Plain attacks, spells, songs, items, ultimates and pair moves
// are safe. With the wooden sword he does his own version of each. Guard that perfectly, or knock a weapon out of his hands, and
// it goes back.
const CQ_HOLDS = 2, CQ_OWN = { hero: 'cqFire', duelist: 'cqGlide', archer: 'cqFlight' };
const cqCatchable = (u, m, cmd) => !!(m && CQ_OWN[u.kind] && u.side === 'hero' && (cmd == null || cmd === 'skill' || cmd === 'lore') && !m.ally && !m.ult && !m.pair && !m.item && !fxSpell(m));
const cqLocked = (u, id) => !!(u && u.cqLock && u.cqLock[id] != null);
const cqOpenOf = F => F.living('enemy').find(u => u.kind === 'collector' && u.mem.cqOpenHand && !u.broken) || null;
// the one whose move it was, when he shows them how he does it
function cqLessonOf(F, u, mv) { const L = (u.mem.cqCaught || []).filter(q => CQ_OWN[q.kind] === mv); return L.length ? cqUp(F, L[0].h) : null; }
function cqReturn(F, u, pick) {
  const L = u.mem.cqCaught || []; u.mem.cqCaught = L.filter(q => pick && !pick(q));
  for (const q of L) if (!u.mem.cqCaught.includes(q)) { const h = q.who; if (h.cqLock) delete h.cqLock[q.id]; fightEmit(F, 'cqMoveBack', { unit: h, by: u, move: q.id }); }
}
{
  const fr0 = fightResolve, fe0 = fightEndAction, fs0 = fightStart, mf0 = makeFight, ob0 = KITS.collector.onBroken, ai0 = KITS.collector.ai, isC = u => u && u.kind === 'collector';
  makeFight = function () {
    const F = mf0.apply(this, arguments); if (!F.units.some(isC)) return F; const c0 = F.choose;
    F.choose = function (c) { const u = F.turn; return u && c && (c.cmd === 'skill' || c.cmd === 'lore') && cqLocked(u, c.move) ? false : c0.apply(this, arguments); }; return F;
  };
  KITS.collector.onBroken = function (F, u) { u.mem.cqOpenHand = false; if ((u.mem.cqCaught || []).length) cqReturn(F, u); ob0.apply(this, arguments); };
  fightStart = function (F, u, id) {
    const C = u && u.side === 'hero' ? cqOpenOf(F) : null, r = fs0.apply(this, arguments), a = F.act;
    if (isC(u) && u.mem.cqOpenHand) { u.mem.cqOpenHand = false; fightEmit(F, 'cqHand', { unit: u, open: false }); }
    if (a && C && a.actor === u && cqCatchable(u, a.move) && (a.target === C || a.move.all) && ((KITS[u.kind].skills || []).includes(id) || (KITS[u.kind].lore || []).includes(id))) a.cqTry = { c: C, id };
    return r;
  };
  fightResolve = function (F, a, b) {
    const r = fr0.apply(this, arguments);
    if (a.cqTry && b.input !== 'auto' && b.input !== 'guard' && (b.grade === 'miss' || b.grade === 'wrong')) a.cqTry.miss = true;
    if (isC(a.actor) && a.actor.wpn === 4 && b.grade === 'clean' && Object.values(CQ_OWN).includes(a.id)) a.cqGive = true;
    return r;
  };
  fightEndAction = function (F) {
    const a = F.act, A = a && a.actor, r = fe0.apply(this, arguments); if (!A || F.over) return r;
    if (a.cqTry && a.cqTry.miss) {
      const { c, id } = a.cqTry, L = c.mem.cqCaught || (c.mem.cqCaught = []);
      if (c.mem.cqOpenHand && !c.down && !c.broken && L.length < CQ_HOLDS && !cqLocked(A, id)) { c.mem.cqOpenHand = false; L.push({ h: A.id, who: A, kind: A.kind, id }); (A.cqLock = A.cqLock || {})[id] = c.id; fightEmit(F, 'cqCaught', { unit: A, by: c, move: id }); }
    }
    if (isC(A) && !A.down && !A.broken) {
      if (a.cqGive) cqReturn(F, A, q => CQ_OWN[q.kind] === a.id);
      const C = cqNow(A), w = A.wpn || 1, K = CQ_KIT[w]; if (w !== 4 && A.mem.cqShown !== w && C.n >= 2 && !C.ult && K && K.moves.includes(a.id) && (A.mem.cqCaught || []).length < CQ_HOLDS) { A.mem.cqShown = w; A.mem.cqOpenHand = true; fightEmit(F, 'cqHand', { unit: A, open: true }); }
    }
    return r;
  };
  // with the wooden sword: every other turn one of the moves he took, the one he has done least
  KITS.collector.ai = function (F, u) {
    if (u.wpn === 4) { const C = cqNow(u), D = u.mem.cqDid || (u.mem.cqDid = {}), go = C.n % 2 === 1 && (u.mem.cqCaught || []).map(q => CQ_OWN[q.kind]).sort((p, q) => (D[p] || 0) - (D[q] || 0))[0]; if (go) { D[go] = (D[go] || 0) + 1; C.prev = go; C.n++; return go; } }
    return ai0.apply(this, arguments);
  };
}

// ---------------------------------------------------------------- Nine Rack (plan 45, section 4; step 25)
// Once, when he is down to CQ_NINE of his health. As he gets there he puts his weapon away and stands with nothing in his hands
// (u.mem.cqAway, u.wpn 0). On his next turn he sets the rack down in the road, throws everything on it up into the dark, and takes
// each one as it comes down. A weapon knocked out of his hands earlier (u.lost) isn't there: that blow is missing, and the time it
// would have taken is a breath. From then on the rack stays where he put it, and he has only the wooden sword.
// Times from the start of the move. L: the blows, by what they are (b.def.cq). c: it comes into his hand. r: it leaves it.
const CQ_NINE = 0.28, NN = { rack: 1.0, up: 1.5, ring: 9.2, go: 12.0, leap: 12.27, reach: 14.0, dive: 14.6, end: 15.2, bare: 14.1,
  L: { n1: 3.5, n2: 4.4, n3: 5.4, n6: 6.5, n7: 7.25, n5: 8.6, n9: 10.4, rain: 12.55, nE: 15.2 },
  c: { 1: 2.6, 2: 3.88, 8: 4.9, 6: 6.08, 7: 6.89, 5: 8.1, 9: 9.1, 3: 14.5 }, r: { 1: 3.76, 2: 4.9, 8: 5.6, 6: 6.7, 7: 7.54, 5: 9.0, 9: 12.0, 3: 15.96 } };
const CQ_OF = { n1: 1, n2: 2, n3: 8, n6: 6, n7: 7, n5: 5, nE: 3 };
function cqNinePlan(F, a) {
  const D = a.move.blows, u = a.actor, R = cqRowOf(F, a), n = R.length, r = cqRng(F, 101), has = w => !(u.lost >> w & 1), B = [], add = (i, h, at) => B.push(cqMk(a, D[i], at == null ? D[i].at : at, h)); a.cqHas = [1, 2, 3, 5, 6, 7, 8, 9].filter(has);
  const T = { n1: R[0], n2: R[1 % n], n3: R[2 % n], n6: R[0], n7: R[0], n5: R[1 % n], n9: R[2 % n] }; D.forEach((d, i) => { if (T[d.cq] && (d.cq === 'n9' || has(CQ_OF[d.cq]))) add(i, T[d.cq]); });
  // what falls on them afterward: one each, and not the one the ring went through first
  const S = R.map(h => [r(), h]).sort((p, q) => p[0] - q[0]).map(q => q[1]); if (n > 1 && S[0] === T.n9) S.push(S.shift()); const k = D.findIndex(d => d.cq === 'rain'); S.slice(0, 3).forEach((h, i) => add(k + i, h));
  const e = D.findIndex(d => d.cq === 'nE'); if (has(3)) R.forEach((h, i) => add(e + i, h)); else a.move = Object.assign({}, a.move, NN_BARE(D[k + Math.min(2, n - 1)].at));
  // (the fork isn't there: the staff finds them with their feet on the ground)
  if (!has(6)) for (const b of B) if (b.def.cq === 'n7') b.def = Object.assign({}, b.def, { keys: [[-0.42, 'nnGrab7', 0.18], [-0.18, 'stWind', 0.2], [0, 'stLong', 0.13, 'in'], [0.14, 'stLongF', 0.14, 'out']] });
  if (!has(9) && !has(2)) a.cqNoRope = true; a.blows = B; cqDone(F, a);
}
// (from the last thing he does with the spear; or, with no spear, from the last of the rain)
const NN_HOME = e => [[e + 0.96, 'nnRise', 0.26], [e + 1.17, 'nnTurn', 0.19], [e + 1.36, 'nnWalk', 0.19], [e + 2.05, 'nnWalk', 0.4], [e + 2.32, 'nnHook', 0.26], [e + 2.62, 'nnTurnW', 0.22], [e + 2.8, 'nnOffW', 0.18], [e + 3.0, 'nnLookW', 0.25], [e + 3.4, 'nnLookW', 0.2], [e + 3.75, 'idleW', 0.35]];
const NN_BARE = at => { const e = NN.bare - at; return { tail: [[e - 0.14, 'nnFall', 0.3], [e, 'nnLand', 0.12, 'in'], [e + 0.5, 'nnLand', 0.2]].concat(NN_HOME(e)), end: e + 3.8 }; };
Object.assign(MOVES, {
  cqNine: {
    name: 'Nine Rack', who: 'collector', ranged: true, delay: 1.6, spread: 'row', mix: true, big: true, signature: true, plan: cqNinePlan,
    lead: [[0.3, 'nnKnees', 0.3], [0.62, 'nnOff', 0.3], [0.94, 'nnDown', 0.22, 'in'], [1.3, 'nnDig', 0.34], [1.42, 'nnDig', 0.1], [1.56, 'nnHeave', 0.14, 'in'], [1.76, 'nnHeaveF', 0.2, 'out'], [2.2, 'nnSky', 0.36], [2.58, 'nnReach', 0.3], [2.76, 'nnGot', 0.16, 'in'], [2.96, 'nnGot', 0.1]],
    blows: [
      cqB(3.5, [[-0.46, 'rtT1', 0.08], [-0.43, 'rtT2', 0.03, 'lin'], [-0.33, 'rtT3', 0.1, 'lin'], [-0.23, 'rtT2', 0.1, 'lin'], [-0.2, 'rtT1', 0.03, 'lin'], [-0.11, 'rtHigh', 0.09, 'out'], [0, 'rtChop', 0.11, 'in'], [0.1, 'rtChopF', 0.1, 'out'], [0.27, 'nnFling', 0.17, 'out']], { wt: 9, str: 0.6, wind: -0.36, big: true, cq: 'n1' }),
      cqB(4.4, [[-0.36, 'nnWhA', 0.18], [-0.17, 'nnWhB', 0.17], [-0.06, 'nnWhC', 0.11, 'in'], [0, 'nnWhCF', 0.06, 'out'], [0.1, 'nnWhCF', 0.1]], { wt: 9, str: 0.6, big: true, cq: 'n2' }),
      cqB(5.4, [[-0.68, 'nnHaul', 0.16, 'in'], [-0.46, 'nnTake8', 0.22], [-0.15, 'axUp2', 0.26], [0, 'axDown', 0.13, 'in'], [0.14, 'axDownF', 0.14, 'out']], { wt: 13, str: 0.7, big: true, cq: 'n3' }),
      cqB(6.5, [[-0.82, 'nnKnee', 0.12], [-0.72, 'nnStamp', 0.1, 'in'], [-0.44, 'nnGrab6', 0.22], [-0.16, 'fkDip', 0.2], [0, 'fkLift', 0.12, 'in'], [0.14, 'fkLiftF', 0.14, 'out']], { wt: 8, str: 0.45, cq: 'n6' }),
      cqB(7.25, [[-0.4, 'nnGrab7', 0.18], [-0.16, 'nnBat', 0.2], [0, 'nnBatU', 0.13, 'in'], [0.13, 'nnBatUF', 0.13, 'out']], { wt: 9, str: 0.45, big: true, cq: 'n7' }),
      cqB(8.6, [[-1.06, 'nnPlant', 0.13, 'in'], [-0.84, 'nnVault', 0.2, 'out'], [-0.5, 'nnSkyR', 0.28], [-0.2, 'nnX0', 0.24], [0, 'nnX', 0.14, 'in'], [0.16, 'nnXF', 0.16, 'out']], { wt: 11, str: 0.65, big: true, cq: 'n5' }),
      cqB(10.4, [[-1.42, 'nnSnag', 0.2], [-1.2, 'nnGrab9', 0.18], [-0.9, 'nnWhirl', 0.28], [0, 'nnWhirl', 0.3], [0.4, 'nnWhirl2', 0.34], [0.64, 'nnWhirl', 0.22], [0.86, 'nnWhirl2', 0.2]], { wt: 11, str: 0.6, big: true, cq: 'n9' }),
      cqB(12.55, [[-0.73, 'nnHaulD', 0.22, 'in'], [-0.55, 'nnLet', 0.12, 'in'], [-0.35, 'nnDuck', 0.16], [-0.19, 'nnLeap', 0.14, 'out'], [0, 'nnLeap', 0.1]], { wt: 8, str: 0.4, cq: 'rain' }),
      cqB(13.0, [[0, 'nnLeap', 0.1]], { wt: 8, str: 0.4, cq: 'rain' }), cqB(13.45, [[0, 'nnLeap', 0.1]], { wt: 8, str: 0.4, cq: 'rain' }),
    ].concat(cqAll(15.2, [[-0.64, 'shAir', 0.2], [-0.16, 'shAir2', 0.36], [0, 'shSpike', 0.14, 'in'], [0.2, 'shSpikeF', 0.2, 'out']], { wt: 15, str: 0.9, big: true, cq: 'nE' })),
    tail: [[0.7, 'shSpikeF', 0.4]].concat(NN_HOME(0)), end: 3.8,
  },
});
KITS.collector.moves.push('cqNine'); CQ_HOLD[0] = 'idleN';
FIGHTS.collectorNine = Object.assign({}, FIGHTS.collector, { cqPicks: [1, 9, 6], cqStart: 0 }); FIGHTS.collectorNineAct = Object.assign({}, FIGHTS.collectorAct, { cqPicks: [1, 9, 6], cqStart: 0 });
{
  const mf0 = makeFight, fs0 = fightStart, fe0 = fightEndAction, ai0 = KITS.collector.ai, isC = u => u && u.kind === 'collector', M = u => u.mem;
  // it is time, and nothing of his is lying about waiting for him
  const due = u => !M(u).cqNine && cqNow(u).nine && u.hp > 0 && u.hp / u.hpMax <= CQ_NINE, free = u => !M(u).cqBall && !M(u).cqStuck && !M(u).cqFree && M(u).cqAns == null && !(M(u).cqTook || []).length;
  makeFight = function (def) { const F = mf0.apply(this, arguments); for (const u of F.units) if (isC(u)) { cqNow(u).nine = def.cqNine != null ? def.cqNine : cqNow(u).picks.length > 2; if (def.cqStart === 0) { M(u).cqAway = true; cqSet(u, 0); } } return F; };
  KITS.collector.ai = function (F, u) {
    if (due(u) && u.wpn === 5 && (M(u).cqTook || []).length) cqGiveBack(F, u);          // (he is done with the hooks: what he took with them goes back)
    if (due(u) && free(u)) return 'cqNine'; if (due(u) && u.wpn === 2 && M(u).cqBall) return 'cqWrap'; return ai0.apply(this, arguments);
  };
  fightStart = function (F, u, id) {
    if (isC(u) && id === 'cqNine') { if (M(u).cqPick === 'ground' && M(u).cqGot) u.lost = (u.lost || 0) | 1 << M(u).cqGot; M(u).cqPick = M(u).cqGot = null; M(u).cqNine = M(u).cqAway = true; M(u).cqBall = null; cqSet(u, 0); }
    return fs0.apply(this, arguments);
  };
  fightEndAction = function (F) {
    const a = F.act, A = a && a.actor, r = fe0.apply(this, arguments); if (!A || F.over) return r;
    if (isC(A) && a.id === 'cqNine' && !A.down) { const h = A.hp / A.hpMax; A.lost = 1 << 1 | 1 << 2 | 1 << 3 | 1 << 5 | 1 << 6 | 1 << 7 | 1 << 8 | 1 << 9; M(A).cqNoRack = true; M(A).cqAway = false; A.mem.cq = { picks: [4], i: 0, hi: h, lo: h - CQ_SHARE, n: 0, ult: false, bag: [], prev: null }; cqSet(A, 4); return r; }
    for (const u of F.units) if (isC(u) && !u.down && !u.broken && u.wpn && due(u) && free(u)) { M(u).cqOpenHand = false; M(u).cqAway = true; cqSet(u, 0); }
    return r;
  };
}
