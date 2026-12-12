'use strict';
// THE COLLECTOR, a road boss (docs/plan/44-three-road-bosses.md, part four; his weapons: docs/plan/45-collector-nine-weapons.md):
// an old soldier with nine weapons on his back, met on the road in area 2 act 3. Look B, the Old Soldier
// (docs/look/foes/road-bosses/old-soldier-polish.png). "The Collector" is the plan's stand-in name.
// Data and engine only (tools/check.js loads this in Node). His body, idle, entrance and fall: js/foes/collector.js and
// collector-life.js. The rack: collector-rack.js. How the halberd's moves look: collector-halberd.js.
//
// HIS FIGHT (plan 45, section 1). He uses three weapons one after another (u.mem.cq.picks), each for CQ_SHARE of his health:
// its three moves in any order, then its ultimate. Built so far: the halberd (step 16), so for now he keeps it all fight and its
// ultimate comes round again with each share.
// KNOCKED OUT OF HIS HANDS. His stagger bar belongs to the weapon he holds. Filled, the weapon flies off and sticks in the ground
// (u.lost, a bit for each), and he stands there dazed with nothing. Next turn he takes up the next one first (a.cqPick: CQ_PICK
// seconds before the move itself), or the same one out of the ground when there is no other.
//
// THE HALBERD'S RULE. The weight of it carries on: each blow in a move is CQ_MOM stronger than the one before. A blow guarded
// perfectly stops the blade, and the next starts from nothing. a.cqMom: how many it has built up.
//   cqReap   Reaping Turn     low behind him, up through one of them; the weight takes him all the way round into one coming down
//   cqGate   Gate Bar         the shaft across his chest: he walks into each of them behind it, then the far end comes round
//   cqPost   Swing the Post   stood on its point in the road, and he swings his whole body round it, boots first, twice; then he
//                             rips the blade up out of the ground
//   cqWheel  Mountain Wheel   the ultimate. He hangs on the shaft until it bends to the floor, it throws him into the sky, and he
//                             comes down turning head over heels, one chop to a turn, along the row; then up off the last, and down
//
// THE METEOR HAMMER'S RULE (step 17). The weight stays where it lands (u.mem.cqBall: whose place on the stage, after Long Reach
// and Skipping Stone). On his next turn, before anything else, he hauls it back through whoever is standing there (a.cqYank: one
// more blow at the front, CQ_YANK.len seconds before the move itself). How it looks: collector-hammer.js, collector-hammer-fx.js.
//   cqLong   Long Reach       the weight whirled round over his head, wider and wider, and let go at one of them. It stays there
//   cqWrap   Wrap             the rope winds round one of them; he hauls them in onto his elbow, then tears the rope loose
//   cqSkip   Skipping Stone   the weight bounced off the road in front of each of them, up under the chin. It stays by the last
//   cqKnots  Every Knot       the ultimate. The rope wound on his elbow, his knee, his neck, and shot off it at one of them, five
//                             times, the blue ribbon left hanging round the lot of them; then he pulls the knot tight
const CQ_MOM = 0.15, CQ_SHARE = 0.24, CQ_PICK = 1.0;
const CQ_KIT = { 1: { moves: ['cqReap', 'cqGate', 'cqPost'], ult: 'cqWheel' }, 2: { moves: ['cqLong', 'cqWrap', 'cqSkip'], ult: 'cqKnots' } };          // (each weapon as it is built)
const cqB = (at, keys, o) => Object.assign({ at, input: 'guard', wt: 8, str: 1, body: true, keys }, o);

// a blow on each of them, in the order the engine shuffled (mix: true), and the move's last blow on any one of them. The user,
// 2026-12-12: "make sure the full team targets are randomly chosen"
const cqRng = (F, k) => makeRng((Math.imul(F.seed, 2654435761) ^ Math.imul(F.n + k, 1597334677)) >>> 0);
function cqRowPlan(F, a, gap) {
  const B = a.blows, E = B[B.length - 1], n = Math.min(F.living('hero').length, B.length - 1), row = B.slice(0, n).map(b => b.tgt);
  a.blows = B.slice(0, n).concat(E); a.blows.forEach((b, i) => { b.i = i; }); E.tgt = row[Math.floor(cqRng(F, 11)() * n)];
  E.L = a.blows[n - 1].L + gap; a.multi = n > 1; a.target = a.blows[0].tgt; cqOpen(F, a); cqReady(F, a);
}
function cqOpen(F, a) { a.blows.forEach((b, i) => { b.open = Math.max(b.L - Math.max(OPEN_MIN, F.win.good + 0.08), i ? a.blows[i - 1].L + 0.02 : a.t0); }); }
// nothing in his hands as his turn comes: he takes a weapon up first, and the whole move waits for it
function cqReady(F, a) {
  const u = a.actor; a.cqMom = 0; if (!u.mem.cqPick) return;
  a.cqPick = { t0: a.t0, w: u.wpn, ground: u.mem.cqPick === 'ground' }; u.mem.cqPick = null;
  a.t0 += CQ_PICK; for (const b of a.blows) { b.L += CQ_PICK; b.open += CQ_PICK; }
}
// ---- the hammer
const CQ_YANK = { len: 1.55, at: 1.0, stay: { cqLong: 1, cqSkip: 1 },
  keys: [[-1.33, 'yGrip', 0.22], [-1.08, 'yGrip2', 0.2], [-0.76, 'yTaut', 0.28], [-0.55, 'yPull', 0.15, 'in'], [-0.42, 'yPullF', 0.13, 'out'], [-0.2, 'chCatch', 0.2], [-0.02, 'idleH', 0.18]],
  def: cqB(1.0, [], { wt: 9, str: 1.0, yank: true, big: true, cq: 'yank' }) };
// the one standing where the weight is lying, or null
const cqBallAt = (F, u) => { const b = u.mem.cqBall; return b ? F.living('hero').find(h => h.id === b.id && !h.off) || null : null; };
// the weight is out there: he hauls it back first, and everything else waits for it
function cqYankFirst(F, a) {
  const u = a.actor, q = u.mem.cqBall; if (!q || a.cqPick) return; const tgt = cqBallAt(F, u), D = CQ_YANK; u.mem.cqBall = null;
  a.cqYank = { t0: a.t0, L: a.t0 + D.at, x: q.x, y: q.y, tgt }; a.blows.forEach(b => { if (!b.tgt) b.tgt = a.target; b.L += D.len; });
  if (tgt) { a.blows.unshift({ def: D.def, i: 0, L: a.t0 + D.at, input: 'guard', grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null, tgt }); a.blows.forEach((b, i) => { b.i = i; }); a.target = tgt; }
  const m = a.move; a.move = Object.assign({}, m, { lead: D.keys.concat(m.lead), plan: m.plan || cqYankFirst }); a.t0 += D.len; cqOpen(F, a);
}
// (js/auto.js, the swap) would it finish the one standing there if they miss the guard?
function cqThreat(F, h) { return F.living('enemy').some(u => u.kind === 'collector' && !u.broken && u.mem.cqBall && u.mem.cqBall.id === h.id && fightDamage(u, h, CQ_YANK.def, MOVES.cqLong, 1, F.K) >= h.hp); }
const cqOne = (F, a) => { cqReady(F, a); cqYankFirst(F, a); };
// Skipping Stone: each of them once, in the order the engine shuffled
function cqSkipPlan(F, a) { const n = Math.min(F.living('hero').length, a.blows.length); a.blows = a.blows.slice(0, n); a.target = a.blows[0].tgt; cqOpen(F, a); cqOne(F, a); }
// Every Knot: each of them once, then any, never the same one twice running; then the pull, on all of them. What he winds it on
// says who is next: his neck for the one at the back, his elbow or his back for the middle, his knee or heel for the nearest us
const CQ_PART = [['Ne', 'Ne'], ['El', 'Ba'], ['Kn', 'He']];
function cqPartKeys(F, a, b) {
  const row = F.units.filter(u => u.side === 'hero').sort((p, q) => p.y - q.y || p.id - q.id), k = row.length < 2 ? 1 : row.length < 3 ? [0, 2][row.indexOf(b.tgt)] : clamp(row.indexOf(b.tgt), 0, 2), n = a.blows.filter(q => q.i < b.i && q.def.part && CQ_PART[k].includes(q.def.part)).length, P = CQ_PART[k][n % 2];
  b.def = Object.assign({}, MOVES.cqKnots.blows[0], { part: P, keys: [[-0.5, 'k' + P, 0.18], [-0.26, 'k' + P + '2', 0.22], [-0.1, 'k' + P + 'S', 0.15], [0, 'k' + P + 'F', 0.1, 'out']] });
}
function cqKnotPlan(F, a) {
  const r = cqRng(F, 12), R = [...new Set(a.blows.slice(0, 5).map(b => b.tgt))], W = a.blows.slice(0, R.length > 1 ? 5 : 3), C = a.blows.slice(5, 5 + R.length);
  W.forEach((b, i) => { if (i >= R.length) { const O = R.filter(h => h !== W[i - 1].tgt); b.tgt = (O.length ? O : R)[Math.floor(r() * (O.length || R.length))]; } });
  const L = W[W.length - 1].L + CQ_TIGHT; C.forEach((b, i) => { b.tgt = R[i]; b.L = L + 0.001 * i; });
  a.blows = W.concat(C); a.blows.forEach((b, i) => { b.i = i; }); W.forEach(b => cqPartKeys(F, a, b)); a.target = W[0].tgt; cqOpen(F, a); C.forEach(b => { b.open = L - 0.6; }); cqOne(F, a);
}
const CQ_TIGHT = 1.65;          // (from the last shot to the pull)
// the pull lands on everyone still standing, and the one press is for all of them: the first takes it, the rest are given it
function cqTightNext(F, a, b) {
  const nb = a.blows[a.bi]; if (a.done || !nb) return; if (nb.def.part && !nb.grade) cqPartKeys(F, a, nb); if (!nb.def.crash) return;
  if (!b.def.crash) {
    const L = F.living('hero').slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q)); if (!L.length) return;
    a.blows.length = Math.min(a.blows.length, a.bi + L.length); for (let i = a.bi; i < a.blows.length; i++) a.blows[i].tgt = L[i - a.bi];
  } else if (!nb.grade) { const no = fxHelpless(nb.tgt); nb.pressT = no ? null : b.pressT; nb.d = b.d; nb.key = no ? null : b.key; nb.grade = no ? 'miss' : b.grade; }
  a.target = nb.tgt;
}
Object.assign(MOVES, {
  cqReap: {
    name: 'Reaping Turn', who: 'collector', reach: 56, delay: 1.2, prep: cqReady,
    lead: [[0.2, 'hTake', 0.2], [0.22, 'hTake0', 0.02, 'lin'], [0.36, 'hDrop', 0.14, 'in'], [0.45, 'hUnder', 0.09, 'lin'], [0.6, 'hTrail', 0.15, 'out'], [1.02, 'hTrail2', 0.42], [1.2, 'rtCoil', 0.18, 'out']],
    blows: [
      cqB(1.4, [[-0.08, 'rtPass', 0.12, 'in'], [0, 'rtRise', 0.08, 'lin'], [0.1, 'rtRiseF', 0.1, 'lin'], [0.2, 'rtUp', 0.1, 'out']], { wt: 8, str: 1.0, wind: -0.3, cq: 'rise' }),
      cqB(2.2, [[-0.46, 'rtT1', 0.1], [-0.43, 'rtT2', 0.03, 'lin'], [-0.33, 'rtT3', 0.1, 'lin'], [-0.23, 'rtT2', 0.1, 'lin'], [-0.2, 'rtT1', 0.03, 'lin'], [-0.11, 'rtHigh', 0.09, 'out'], [0, 'rtChop', 0.11, 'in'], [0.14, 'rtChopF', 0.14, 'out']], { wt: 11, str: 1.1, big: true, cq: 'chop' }),
    ],
    tail: [[0.52, 'rtChopF', 0.2], [0.74, 'hLift', 0.22], [1.0, 'hCarry', 0.26], [1.45, 'hCarry', 0.4], [1.68, 'hBack', 0.23], [1.7, 'hTake', 0.02, 'lin'], [1.86, 'hPlant', 0.16, 'in'], [2.1, 'idle', 0.24]], end: 2.1,
  },
  cqGate: {
    name: 'Gate Bar', who: 'collector', reach: 26, delay: 1.2, spread: 'row', mix: true, walks: true, plan: (F, a) => cqRowPlan(F, a, 0.75),
    lead: [[0.2, 'hTake', 0.2], [0.22, 'hTake0', 0.02, 'lin'], [0.46, 'gbBar', 0.24, 'out'], [1.0, 'gbCome', 0.54]],
    blows: [
      cqB(1.3, [[-0.14, 'gbBack1', 0.16], [0, 'gbPush1', 0.1, 'in'], [0.14, 'gbPush1F', 0.14, 'out']], { wt: 6, str: 0.62, wind: -0.24, cq: 'push' }),
      cqB(1.95, [[-0.16, 'gbBack2', 0.3], [0, 'gbPush2', 0.11, 'in'], [0.14, 'gbPush2F', 0.14, 'out']], { wt: 6, str: 0.62, cq: 'push' }),
      cqB(2.6, [[-0.16, 'gbBack3', 0.3], [0, 'gbPush3', 0.11, 'in'], [0.16, 'gbPush3F', 0.16, 'out']], { wt: 7, str: 0.62, cq: 'push' }),
      cqB(3.35, [[-0.3, 'gbTurn', 0.28], [-0.12, 'gbLow', 0.18, 'out'], [0, 'gbButt', 0.11, 'in'], [0.12, 'gbButtF', 0.12, 'out']], { wt: 9, str: 0.85, big: true, cq: 'butt' }),
    ],
    tail: [[0.4, 'gbButtF', 0.2], [0.72, 'hCarryB', 0.32], [1.4, 'hCarryB', 0.5], [1.66, 'hBack', 0.26], [1.68, 'hTake', 0.02, 'lin'], [1.84, 'hPlant', 0.16, 'in'], [2.08, 'idle', 0.24]], end: 2.08,
  },
  cqPost: {
    name: 'Swing the Post', who: 'collector', reach: 50, delay: 1.2, prep: cqReady,
    lead: [[0.2, 'hTake', 0.2], [0.22, 'hTake0', 0.02, 'lin'], [0.4, 'spUp', 0.18, 'out'], [0.74, 'spRun', 0.34], [0.88, 'spStab', 0.12, 'in'], [0.98, 'spGrab', 0.1]],
    blows: [
      cqB(1.5, [[-0.4, 'spTuck', 0.12], [-0.16, 'spTuck', 0.1], [0, 'spKick', 0.14, 'in'], [0.1, 'spKick', 0.1]], { wt: 8, str: 0.7, wind: -0.34, cq: 'boot' }),
      cqB(2.2, [[-0.42, 'spTuck', 0.12], [-0.16, 'spTuck', 0.1], [0, 'spKick', 0.14, 'in'], [0.1, 'spKick', 0.1]], { wt: 8, str: 0.75, cq: 'boot' }),
      cqB(3.1, [[-0.62, 'spTuck', 0.12], [-0.52, 'spLand', 0.1, 'in'], [-0.36, 'spGrip', 0.16], [-0.12, 'spHaul', 0.24], [0, 'spRip', 0.11, 'in'], [0.16, 'spRipF', 0.16, 'out']], { wt: 11, str: 1.05, big: true, cq: 'rip' }),
    ],
    tail: [[0.44, 'spRipF', 0.2], [0.76, 'hCarry', 0.32], [1.3, 'hCarry', 0.5], [1.54, 'hBack', 0.24], [1.56, 'hTake', 0.02, 'lin'], [1.72, 'hPlant', 0.16, 'in'], [1.96, 'idle', 0.24]], end: 1.96,
  },
  cqWheel: {
    name: 'Mountain Wheel', who: 'collector', reach: 52, delay: 1.6, spread: 'row', mix: true, walks: true, big: true, signature: true, plan: (F, a) => cqRowPlan(F, a, 1.35),
    lead: [[0.2, 'hTake', 0.2], [0.22, 'hTake0', 0.02, 'lin'], [0.46, 'mwHigh', 0.24, 'out'], [0.6, 'mwStab', 0.12, 'in'], [0.8, 'mwHold', 0.2], [1.25, 'mwPull', 0.42], [1.8, 'mwHang', 0.5], [2.1, 'mwHang2', 0.3], [2.14, 'mwGo', 0.04, 'in'], [2.4, 'mwFly', 0.2, 'out'], [2.95, 'mwTop', 0.5], [3.3, 'mwBall', 0.3]],
    blows: [
      cqB(3.9, [[-0.14, 'mwBall', 0.1], [0, 'mwChop', 0.12, 'in'], [0.12, 'mwChop', 0.1], [0.28, 'mwBall', 0.16]], { wt: 9, str: 0.8, wind: -0.5, big: true, cq: 'wheel' }),
      cqB(4.68, [[-0.14, 'mwBall', 0.1], [0, 'mwChop', 0.12, 'in'], [0.1, 'mwChop', 0.1], [0.24, 'mwBall', 0.14]], { wt: 9, str: 0.8, big: true, cq: 'wheel' }),
      cqB(5.34, [[-0.14, 'mwBall', 0.1], [0, 'mwChop', 0.12, 'in'], [0.1, 'mwChop', 0.1], [0.3, 'mwBall', 0.2]], { wt: 9, str: 0.8, big: true, cq: 'wheel' }),
      cqB(6.69, [[-0.5, 'mwTop2', 0.3], [-0.14, 'mwTop3', 0.3], [0, 'mwEnd', 0.14, 'in'], [0.2, 'mwEndF', 0.2, 'out']], { wt: 14, str: 1.3, big: true, cq: 'split' }),
    ],
    tail: [[1.0, 'mwEndF', 0.4], [1.3, 'hLift', 0.3], [1.6, 'hCarry', 0.3], [2.2, 'hCarry', 0.5], [2.46, 'hBack', 0.26], [2.48, 'hTake', 0.02, 'lin'], [2.64, 'hPlant', 0.16, 'in'], [2.9, 'idle', 0.26]], end: 2.9,
  },
  // ---------------- the meteor hammer
  cqLong: {
    name: 'Long Reach', who: 'collector', ranged: true, delay: 1.2, prep: cqOne,
    lead: [[0.2, 'chUp', 0.2], [0.5, 'chSpin', 0.3], [1.14, 'chSpin2', 0.6]],
    blows: [cqB(1.7, [[-0.4, 'chThrow0', 0.16], [-0.27, 'chThrow', 0.13, 'in'], [0, 'chThrowF', 0.24, 'out'], [0.16, 'chHold', 0.16], [0.34, 'chHoldB', 0.16, 'out']], { wt: 13, str: 1.5, wind: -0.5, big: true, cq: 'ball' })],
    tail: [[0.6, 'chHoldB', 0.2], [0.9, 'chLet', 0.3], [1.3, 'idleHo', 0.4]], end: 1.3,
  },
  cqWrap: {
    name: 'Wrap', who: 'collector', ranged: true, delay: 1.2, prep: cqOne,
    lead: [[0.2, 'chLow', 0.2], [0.86, 'chLow2', 0.5], [1.0, 'chSling', 0.13, 'in'], [1.22, 'chSlingF', 0.2, 'out'], [1.52, 'chGrip', 0.24]],
    blows: [
      cqB(1.9, [[-0.26, 'chHaul0', 0.12], [-0.08, 'chElbow0', 0.16, 'in'], [0, 'chElbow', 0.08, 'in'], [0.12, 'chElbowF', 0.12, 'out']], { wt: 9, str: 0.85, wind: -0.3, cq: 'elbow' }),
      cqB(2.7, [[-0.44, 'chTurn', 0.18], [-0.18, 'chWind2', 0.24, 'out'], [0, 'chYankO', 0.14, 'in'], [0.14, 'chYankF', 0.14, 'out']], { wt: 10, str: 0.95, big: true, cq: 'loose' }),
    ],
    tail: [[0.4, 'chCatch', 0.24], [0.62, 'chCatch2', 0.2], [1.0, 'idleH', 0.3]], end: 1.1,
  },
  cqSkip: {
    name: 'Skipping Stone', who: 'collector', ranged: true, delay: 1.2, spread: 'row', mix: true, plan: cqSkipPlan,
    lead: [[0.2, 'chUp', 0.2], [0.6, 'chSkA', 0.4], [1.04, 'chSkHigh', 0.34, 'out']],
    blows: [
      cqB(1.4, [[-0.2, 'chSkDown', 0.13, 'in'], [0, 'chSkUp', 0.18, 'out'], [0.12, 'chSkUp', 0.1]], { wt: 7, str: 0.72, wind: -0.3, cq: 'chin' }),
      cqB(2.05, [[-0.2, 'chSkDown2', 0.15, 'in'], [0, 'chSkUp2', 0.18, 'out'], [0.12, 'chSkUp2', 0.1]], { wt: 7, str: 0.72, cq: 'chin' }),
      cqB(2.7, [[-0.2, 'chSkDown3', 0.15, 'in'], [0, 'chSkUp3', 0.18, 'out'], [0.12, 'chSkUp3', 0.1]], { wt: 9, str: 0.8, big: true, cq: 'chin' }),
    ],
    tail: [[0.44, 'chThrowF', 0.28, 'in'], [0.62, 'chHoldB', 0.18], [0.95, 'chLet', 0.3], [1.35, 'idleHo', 0.4]], end: 1.35,
  },
  cqKnots: {
    name: 'Every Knot', who: 'collector', ranged: true, delay: 1.6, spread: 'row', mix: true, big: true, signature: true, plan: cqKnotPlan,
    lead: [[0.2, 'chSide', 0.2], [0.6, 'chSide2', 0.4], [1.0, 'chSide', 0.3], [1.24, 'chSide2', 0.2]],
    blows: [1.95, 2.87, 3.79, 4.71, 5.63].map(at => cqB(at, [[-0.5, 'kEl', 0.18], [-0.26, 'kEl2', 0.22], [-0.1, 'kElS', 0.15], [0, 'kElF', 0.1, 'out']], { wt: 7, str: 0.55, cq: 'shot', part: 'El' })).concat([0, 1, 2].map(i =>
      cqB(7.28 + 0.001 * i, i ? [[0, 'chPull', 0.1]] : [[-1.18, 'chCatch', 0.24], [-0.9, 'chLook', 0.26], [-0.62, 'chTwo', 0.26], [-0.34, 'chTwo2', 0.26, 'out'], [0, 'chPull', 0.3, 'in'], [0.2, 'chPullF', 0.2, 'out']], { wt: 14, str: 1.05, big: true, crash: i + 1, cq: 'tight' }))),
    tail: [[0.9, 'chPullF', 0.3], [1.3, 'chCatch2', 0.4], [1.7, 'idleH', 0.4]], end: 1.8,
  },
});

const CQ_POST_CUT = { tail: [[0.1, 'spKick', 0.1], [0.36, 'spTuck', 0.2], [0.52, 'spLand', 0.14, 'in'], [0.74, 'spGrip', 0.22], [0.98, 'hLift', 0.24, 'out'], [1.24, 'hCarry', 0.26], [1.9, 'hCarry', 0.5], [2.14, 'hBack', 0.24], [2.16, 'hTake', 0.02, 'lin'], [2.32, 'hPlant', 0.16, 'in'], [2.56, 'idle', 0.24]], end: 2.56 };

// ---------------------------------------------------------------- his mind
const cqNow = u => u.mem.cq || (u.mem.cq = { picks: [1], i: 0, hi: 1, lo: 1 - CQ_SHARE, n: 0, ult: false, bag: [], prev: null });
// the next weapon of his, or null
const cqNextW = u => { const C = cqNow(u); for (let i = C.i + 1; i < C.picks.length; i++) if (CQ_KIT[C.picks[i]]) return C.picks[i]; return null; };
function cqNextSet(u, w) { const C = cqNow(u); if (w) C.i = C.picks.indexOf(w); C.hi = Math.min(C.hi, C.lo, u.hp / u.hpMax); C.lo = C.hi - CQ_SHARE; C.n = 0; C.ult = false; C.bag = []; u.stag = 0; }
function cqAi(F, u) {
  const C = cqNow(u), w = u.wpn || C.picks[C.i], K = CQ_KIT[w] || CQ_KIT[1], go = id => { C.prev = id; C.n++; return id; }, used = (C.hi - u.hp / u.hpMax) / CQ_SHARE;
  if (!C.ult && C.prev !== K.ult && ((C.n >= 3 && used > 0.3) || used > 0.62)) { C.ult = true; return go(K.ult); }
  if (w === 2 && C.ult && used >= 1 && cqNextW(u) && C.prev !== 'cqWrap') return go('cqWrap');          // (done with it: the weight comes home with him)
  if (!C.bag.length) C.bag = K.moves.slice();
  const L = C.bag.filter(id => id !== C.prev && !(MOVES[id].spread && F.living('hero').length < 2 && C.bag.length > 1)), id = (L.length ? L : K.moves.filter(q => q !== C.prev))[Math.floor(F.rng() * (L.length || K.moves.length - 1))];
  C.bag = C.bag.filter(q => q !== id); return go(id);
}
// (step 16) 14000 is a first guess: the balance is step 28
KITS.collector = { name: 'The Collector', art: 'collector', bossy: true, hp: 14000, stats: { str: 60, mag: 14, def: 22, res: 18, spd: 34, eva: 0 }, stagger: 60, weak: [], resist: [],
  moves: ['cqReap', 'cqGate', 'cqPost', 'cqWheel', 'cqLong', 'cqWrap', 'cqSkip', 'cqKnots'], ai: cqAi,
  // dazed: whatever he holds is knocked out of his hands
  onBroken(F, u) {
    const w = u.wpn == null ? 1 : u.wpn; if (!w) return; u.mem.cqBall = null;
    const nx = cqNextW(u); u.wpn = 0; fightEmit(F, 'cqLost', { unit: u, w });
    u.mem.cqGot = nx || w; u.mem.cqPick = nx ? 'rack' : 'ground'; if (nx) u.lost = (u.lost || 0) | 1 << w;
    cqNextSet(u, nx);
  } };
FIGHTS.collector = { name: 'The Collector', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'collector', x: 452, y: FIGHT_Y }] };
FIGHTS.collectorAct = withParty(FIGHTS.collector, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
// (def.cqPicks: the weapons he uses, in order. One fight for each weapon built, to look at it alone)
FIGHTS.collector2 = Object.assign({}, FIGHTS.collector, { cqPicks: [2] }); FIGHTS.collector2Act = Object.assign({}, FIGHTS.collectorAct, { cqPicks: [2] });
const CQ_HOLD = { 1: null, 2: 'idleH', 3: 'idleS', 4: 'idleW' };          // (how he stands with each: CQ_REST, collector.js)
const cqSet = (u, w) => { u.wpn = w; u.stance = CQ_HOLD[w] || null; };
{
  const fr0 = fightResolve, fe0 = fightEndAction, fs0 = fightStart, mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0.apply(this, arguments);
    for (const u of F.units) if (u.kind === 'collector') { const C = cqNow(u); if (def.cqPicks) C.picks = def.cqPicks.slice(); cqSet(u, C.picks[0]); }
    return F;
  };
  fightStart = function (F, u, id, t) { if (u && u.kind === 'collector' && u.mem.cqGot) { cqSet(u, u.mem.cqGot); u.mem.cqGot = null; }
    if (u && u.kind === 'collector') for (const w in CQ_KIT) if ((CQ_KIT[w].ult === id || CQ_KIT[w].moves.includes(id) || (CQ_KIT[w].more || []).includes(id)) && (u.wpn || 1) !== +w) cqSet(u, +w);          // (a tool asking for one move by name: he has its weapon)
    return fs0.apply(this, arguments); };
  fightResolve = function (F, a, b) {
    const u = a.actor; if (!u || u.kind !== 'collector' || b.input !== 'guard') return fr0.apply(this, arguments);
    if (u.wpn === 2) { const r = fr0.apply(this, arguments); if (a.id === 'cqKnots') cqTightNext(F, a, b); return r; }
    if (u.wpn != null && u.wpn !== 1) return fr0.apply(this, arguments);
    if (a.cqMom > 0 && !b.cqUp) { b.cqUp = a.cqMom; b.def = Object.assign({}, b.def, { str: b.def.str * (1 + CQ_MOM * a.cqMom) }); }
    const r = fr0.apply(this, arguments);
    if (b.grade != null && !b.cqDone) { b.cqDone = true; const stop = b.grade === 'clean'; if (stop && a.cqMom > 0) fightEmit(F, 'cqStop', { unit: u, blow: b }); a.cqMom = stop ? 0 : (a.cqMom || 0) + 1; }
    // (the one he went for is down before the end: he comes off the post the short way)
    if (a.id === 'cqPost' && a.done && a.bi < a.blows.length && !a.cqCut) { a.cqCut = true; const d = CQ_POST_CUT.end - a.move.end; a.move = Object.assign({}, a.move, CQ_POST_CUT); a.endT += d; }
    return r;
  };
  fightEndAction = function (F) {
    const a = F.act, A = a && a.actor; if (A && A.kind === 'collector' && CQ_YANK.stay[a.id] && !A.broken && !A.down) { const h = a.blows[a.blows.length - 1].tgt || a.target; A.mem.cqBall = { id: h.id, x: h.x, y: h.y }; A.stance = 'idleHo'; } else if (A && A.kind === 'collector' && A.wpn === 2 && !A.broken) A.stance = 'idleH';
    const r = fe0.apply(this, arguments);
    for (const u of F.units) if (u.kind === 'collector' && !u.down && !u.broken && u.mem.cq && u.mem.cq.ult && !u.mem.cqBall && u.hp / u.hpMax <= u.mem.cq.lo) { const w = cqNextW(u); cqNextSet(u, w); if (w) cqSet(u, w); }
    return r;
  };
}
