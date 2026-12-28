'use strict';
// THE COLOSSUS NOBODY'S SEEN (area 6 act 2, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with clo.
//
// Footprints the size of a house, coming this way. You never see it. Water and sand show you where it stops.
//
// ITS RULE: WHICH PART OF IT IS DOWN HERE (u.cloP: 0 a foot, 1 a hand, 2 a knee).
//  - there's always one, and that's what you're hitting. A foot's hard (CLO_TAKE), a hand isn't, and a knee's where it hurts;
//  - everything it does starts with that one going up, and ends with another one coming down, somewhere else (u.cloN: which of CLO_SPOTS);
//  - what it's standing on it can't hit you with: a foot down, look out for its hands;
//  - broken, all of it's down here on one knee, with the sand all over it.
//
//   cloStep    Step                 the wet runs away from a place the shape of a foot, and then it's down   1 heavy. Three waits
//   cloFing    Fingers              five of them land, one after another, and drag                           5, quick
//   cloAir     Breath               the grass lies down, then the sea does, then you                         2, everyone
//   cloWalk    It's Only Walking    it isn't looking at you                                                  3, wild
//   cloFin     ONE HAND             (once, under 30%)                                                        3 fingers, the palm and the fist, those two on everyone
const CLO_LOW = 0.3, CLO_TAKE = [0.75, 1, 1.5], CLO_SPOTS = [-46, 0, 30], CLO_UP = 344, cloIs = u => !!u && u.kind === 'colossus', cloIt = F => F && F.units.find(cloIs);
const CLO_BT = {
  cloStep: [0.45, 1.0, 1.65], cloFing: [[0.3, 0.3, 0.3, 0.3, 0.58], [0.62, 0.3, 0.52, 0.28, 0.28], [0.14, 0.46, 0.28, 0.28, 0.72]], cloAir: [[0.4, 0.86], [0.85, 0.6], [0.2, 1.3]], cloWalk: [[0.2, 0.96, 0.96], [0.5, 0.84, 1.36], [0.1, 1.3, 0.84]],
  // before the first finger, between them, before the palm, and how long it's a fist
  cloFin: [[0.35, 0.86, 0.62, 1.2, 1.5], [0.7, 0.6, 1.0, 1.0, 1.95], [0.2, 1.1, 0.7, 1.45, 1.25]],
};
const CLO_ROW = { spread: 'row', mix: true, wild: true, carryAll: true };
// where its fingertips are from where the hand is: the little one, and so on to the thumb
const CLO_TIP = [[-62, -37], [-71, -14], [-60, 7], [-32, 12], [32, -3]], cloInit = u => { if (u.cloP == null) { u.cloP = 0; u.cloN = 1; u.cloH = u.x; } };
const cloB = (a, T, h, def) => sfkB(a, T, h, Object.assign({ wt: 10, big: true, ranged: true }, def));
// what comes after the last hit is hung on the last hit
function cloAfter(a) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]] }); }
// which one's next, and where: never the same one, never the same place
function cloNext(F, u, p) { cloInit(u); const q = p != null ? p : [0, 1, 2].filter(i => i !== u.cloP)[Math.floor(F.rng() * 2)], s = [0, 1, 2].filter(i => i !== u.cloN)[Math.floor(F.rng() * 2)]; u.cloN = s; return { p: q, x: u.cloH + CLO_SPOTS[s] }; }
// a move's bones. o.keep: what's down stays down. pt: which part of it that is from when on, [[seconds, 'foot' | 't0' | 'knee' | ...]]
const CLO_IDLE = ['foot', 't0', 'knee'], CLO_OFF = 0.46;
function cloSf(F, a, m, o) { const u = a.actor; cloInit(u); const x0 = u.x, p0 = u.cloP || 0, n = cloNext(F, u, o.next); u.x = n.x; const w = u.cloBrk ? 0.85 : 0; return Object.assign({ m, x0, p0, w, off: w + CLO_OFF, nx: n.p, fl: [[0, 1]], past: true, home: { at: 9, dur: 0.1 }, pt: [[0, CLO_IDLE[p0]]] }, o); }
// it goes up. It comes down again T seconds in, as whatever's next
const cloOff = (S, P, K) => { P.push([0, S.x0, 0, null, 0]); if (S.w) P.push([S.w, S.x0, 0, 'lin', 0]); P.push([S.w + 0.16, S.x0, 0, 'in', 5], [S.off, S.x0, 0, 'in', CLO_UP]); if (S.w) K.push([S.w, 'idle', 0.3]); K.push([S.w + 0.14, 'lift', 0.14], [S.off, 'high', 0.2]); };
function cloHome(F, a, S, P, K, T) { const u = a.actor; P.push([T - 0.2, u.x, 0, 'lin', CLO_UP], [T, u.x, 0, 'in', 0]); K.push([T - 0.2, 'high', 0.1], [T, 'land', 0.12, 'in'], [T + 0.12, 'land', 0], [T + 0.7, 'idle', 0.5]); S.pt.push([T - 0.22, CLO_IDLE[S.nx]]); S.back = T; se5Due(F, a.t0 + T, () => { if (!u.down && !u.broken) { u.cloP = S.nx; fightEmit(F, 'cloDown', { unit: u, p: S.nx }); } }); }

// STEP. A place the shape of a foot goes dry. You're standing in it
const CLO_BALL = 44;
function cloStepPlan(F, a) {
  const g = sfkOne(a), w = jgBeat(F, a, CLO_BT.cloStep), S = cloSf(F, a, 'step', { g }), P = [], K = [], gy = sfkGy(a, g, 3), x = g.x + CLO_BALL, dry = S.w + 0.62, T = dry + 0.56 + w; cloOff(S, P, K);
  P.push([S.off + 0.04, x, gy, 'lin', CLO_UP], [T - 0.17, x, gy, 'lin', CLO_UP], [T, x, gy, 'in', 0], [T + 0.82, x, gy, 'lin', 0], [T + 1.0, x, gy, 'in', 6], [T + 1.3, x, gy, 'in', CLO_UP], [T + 1.34, a.actor.x, 0, 'lin', CLO_UP]); S.pt.push([S.off, 'foot']);
  K.push([T - 0.17, 'high', 0], [T, 'down', 0.1, 'in'], [T + 0.05, 'land', 0.05, 'in'], [T + 0.8, 'land', 0], [T + 1.0, 'lift', 0.18], [T + 1.3, 'high', 0.2]); cloHome(F, a, S, P, K, T + 1.72);
  sfkSet(F, a, K, [cloB(a, T, g, { str: 1.95, wt: 17, cloS: 0 })], Object.assign(S, { P, dry, T: [T] }));
}
// FINGERS. They come down round you. The little one first
function cloFingPlan(F, a) {
  const g = sfkOne(a), G = jgBeat(F, a, CLO_BT.cloFing), S = cloSf(F, a, 'fing', { g }), P = [], K = [], gy = sfkGy(a, g, 1), hov = S.w + 1.02, T = [hov + 0.16 + G[0]]; for (let i = 1; i < 5; i++) T.push(T[i - 1] + G[i]); cloOff(S, P, K); const X = i => g.x - CLO_TIP[i][0], Y = i => gy - CLO_TIP[i][1];
  P.push([S.off + 0.04, X(0) + 10, Y(0), 'lin', CLO_UP], [hov, X(0), Y(0), 'out', 34]); S.pt.push([S.off, 'q0']); T.forEach((t, i) => { P.push([Math.max(P[P.length - 1][0] + 0.02, t - 0.1), X(i), Y(i), 'lin', i ? 9 : 34], [t, X(i), Y(i), 'in', 0]); S.pt.push([t - 0.02, 'q' + (i + 1)]); if (i < 4) P.push([t + 0.07, X(i), Y(i), 'lin', 0]); });
  const Z = T[4]; P.push([Z + 0.2, X(4), Y(4), 'lin', 0], [Z + 0.86, X(4) + 96, Y(4) - 16, 'out', 0], [Z + 1.2, X(4) + 110, Y(4) - 16, 'in', CLO_UP], [Z + 1.24, a.actor.x, 0, 'lin', CLO_UP]);
  K.push([hov, 'hov', 0.3], [T[0] - 0.1, 'hov', 0]); T.forEach(t => K.push([t, 'tap', 0.07, 'in'], [t + 0.08, 'tap', 0])); K.push([Z + 0.2, 'tap', 0], [Z + 0.4, 'drag', 0.2], [Z + 0.86, 'drag', 0], [Z + 1.2, 'high', 0.2]); cloHome(F, a, S, P, K, Z + 1.62);
  sfkSet(F, a, K, T.map((t, i) => cloB(a, t, g, { str: i === 4 ? 0.66 : 0.36, wt: i === 4 ? 12 : 7, cloF: i })), Object.assign(S, { P, hov, T, drag: [Z + 0.2, Z + 0.86] }));
}
// BREATH. It gets down on a knee for it. In first: everything leans that way. And then out
function cloAirPlan(F, a) {
  const u = a.actor, [w, q] = jgBeat(F, a, CLO_BT.cloAir), S = cloSf(F, a, 'air', { next: 2 }), P = [], K = []; cloOff(S, P, K); const kn = S.off + 0.42, in0 = kn + 0.34, out = in0 + 0.8 + w, T = [out + 0.62, out + 0.62 + q]; P.push([S.off + 0.04, u.x, 0, 'lin', CLO_UP]); cloHome(F, a, S, P, K, kn);
  K.push([in0 + 0.5, 'in', 0.5], [out, 'in', 0], [out + 0.16, 'out', 0.14, 'in'], [T[1] - 0.34, 'out', 0], [T[1] - 0.18, 'in', 0.14], [T[1], 'out', 0.16, 'in'], [T[1] + 0.5, 'out', 0], [T[1] + 1.1, 'idle', 0.5]);
  sfkSet(F, a, K, [].concat(rfeAll(F, a, T[0], { str: 0.62, wt: 9, big: true, ranged: true, cloA: 0 }), rfeAll(F, a, T[1], { str: 0.95, wt: 12, big: true, ranged: true, cloA: 1 })), Object.assign(S, { P, in0, out, T, R0: sfkRow(F) }));
}
// IT'S ONLY WALKING. One foot, the other one, and the first again
function cloWalkPlan(F, a) {
  const G = jgBeat(F, a, CLO_BT.cloWalk), W = jgWho(F, a, 3), S = cloSf(F, a, 'walk', { W }), P = [], K = [], T = [S.w + 1.14 + G[0]]; T.push(T[0] + G[1]); T.push(T[1] + G[2]); cloOff(S, P, K); S.pt.push([S.off, 'foot']); K.push([T[0] - 0.17, 'high', 0]);
  T.forEach((t, i) => { const h = W[i], x = h.x + CLO_BALL, gy = sfkGy(a, h, 3); P.push([Math.max(P[P.length - 1][0] + 0.01, t - 0.24), x, gy, 'lin', CLO_UP], [t - 0.16, x, gy, 'lin', CLO_UP], [t, x, gy, 'in', 0], [t + 0.42, x, gy, 'lin', 0]); K.push([t - 0.16, 'high', 0.04], [t, 'down', 0.1, 'in'], [t + 0.05, 'land', 0.05, 'in'], [t + 0.42, 'land', 0], [t + 0.52, 'lift', 0.1]); });
  const Z = T[2], q = P[P.length - 1]; P.push([Z + 0.62, q[1], q[2], 'in', 6], [Z + 0.9, q[1], q[2], 'in', CLO_UP], [Z + 0.94, a.actor.x, 0, 'lin', CLO_UP]); K.push([Z + 0.9, 'high', 0.18]); cloHome(F, a, S, P, K, Z + 1.9);
  sfkSet(F, a, K, T.map((t, i) => cloB(a, t, W[i], { str: [0.66, 0.72, 0.84][i], wt: 11 + i, cloS: i })), Object.assign(S, { P, T }));
}
// ONE HAND. Everything here is a time in seconds from the start of it:
//   birds  they go up off the whole beach, and round something. legs: the sea breaks on it, twice. dig: sand starts to go up. over: the hand's over you, and it's stopped
//   T      a finger each. TP: the palm. lift: and up. fist: it shuts. TF: that's what it was for. day: the light's back
function cloFinPlan(F, a) {
  const u = a.actor, G = jgBeat(F, a, CLO_BT.cloFin), W = jgWho(F, a, 3), S = cloSf(F, a, 'fin', { fin: true }), P = [], K = [], birds = S.w + 0.5, legs = [S.w + 1.35, S.w + 2.15], dig = S.w + 2.8, over = S.w + 5.9, T = [over + 0.4 + G[0]]; T.push(T[0] + G[1]); T.push(T[1] + G[2]); const TP = T[2] + G[3] + 0.3, lift = TP + 0.75, fist = lift + 0.7, TF = fist + 0.75 + G[4], day = TF + 1.7, R = sfkRow(F);
  for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => W.indexOf(x) !== j); if (i >= 0) W[i] = h; }
  cloOff(S, P, K); P.push([S.off + 0.04, u.x, 0, 'lin', CLO_UP]); K.push([day, 'high', 0]); cloHome(F, a, S, P, K, day + 0.5); const D = (i, str, wt) => ({ str, wt, big: true, ranged: true, cloH: i });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], D(i, 0.42, 11))).concat(rfeAll(F, a, TP, Object.assign(D(3, 0.72, 15), { cloAll: 1 })), rfeAll(F, a, TF, Object.assign(D(4, 1.42, 19), { cloAll: 2 }))), Object.assign(S, { P, W, birds, legs, dig, over, T, TP, lift, fist, TF, day, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } })); for (const b of a.blows) b.sfkFor = null;
}
const CLO_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }];
const cloM = (name, plan, o) => Object.assign({ name, who: 'colossus', ranged: true, delay: 1, camTall: 176, carryAll: true, prep: (F, a) => { plan(F, a); cloAfter(a); }, lead: [], blows: CLO_B1, tail: [], end: 1.0 }, o);
Object.assign(MOVES, {
  cloStep: cloM('Step', cloStepPlan, { end: 2.3 }), cloFing: cloM('Fingers', cloFingPlan, { end: 2.2 }), cloAir: cloM('Breath', cloAirPlan, Object.assign({ end: 1.3 }, CLO_ROW)), cloWalk: cloM("It's Only Walking", cloWalkPlan, Object.assign({ end: 2.5 }, CLO_ROW)),
  cloFin: cloM('ONE HAND', cloFinPlan, Object.assign({ delay: 1.3, end: 2.9 }, CLO_ROW)),
});
KITS.colossus = { name: "The Colossus Nobody's Seen", plaque: 'The Colossus', art: 'colossus', elite: true,
  hp: 3300, stats: { str: 84, mag: 46, def: 20, res: 19, spd: 34, eva: 0 }, stagger: 64, weak: ['storm'], resist: ['earth'], immune: ['sleep'], pickY: 60, pulNo: true, trNo: true, hvNo: true, moves: ['cloStep', 'cloFing', 'cloAir', 'cloWalk', 'cloFin'],
  // (it can't hit you with what it's standing on)
  ai: (F, u) => { const m = u.mem, p = u.cloP || 0; if (u.hp / u.hpMax <= CLO_LOW && !m.cloFin) { m.cloFin = true; return sfkSay(u, 'cloFin'); } if (!m.n) return sfkSay(u, 'cloFing'); return sfkPick(F, u, p === 0 ? [['cloFing', 1.4], ['cloAir', 1]] : p === 1 ? [['cloStep', 1.2], ['cloWalk', 1.2]] : [['cloFing', 1], ['cloStep', 0.8], ['cloWalk', 0.8]]); } };

{
  // knocked down, all of it's down here, and it's the knee that goes up first when it's over
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const r = fu0.apply(this, arguments); for (const u of F.units) if (cloIs(u)) { cloInit(u); if (u.broken && !u.cloBrk && !u.down) { u.cloBrk = true; u.cloP = 2; fightEmit(F, 'cloKneel', { unit: u, on: true }); } else if (!u.broken && u.cloBrk) { u.cloBrk = false; if (!u.down) fightEmit(F, 'cloKneel', { unit: u, on: false }); } } return r;
  };
}
{ const load = () => {
  RFE_KINDS.add('colossus'); sfkFights('colossus', "The Colossus Nobody's Seen", { low: 0.29, x: 500 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['colossus' + e]) FIGHTS['colossus' + e] = Object.assign({}, FIGHTS['colossus' + e], { field: 'lastbeachlate' });
  SFK_DMG.push((F, u) => (cloIs(u) && !u.broken ? CLO_TAKE[u.cloP || 0] : 1)); SFK_STAT.push((F, u, add) => { if (cloIs(u)) add(u.broken ? 'cloKnees' : ['cloFoot', 'cloHand', 'cloKnee'][u.cloP || 0]); });
  // (its foot's a waste of a big one)
  SFK_AUTO.push((F, u, id, m, t) => (cloIs(t) && !t.broken && m && m.cost ? [-4, 0, 6][t.cloP || 0] : 0));
  sfkGloss([{ id: 'cloFoot', name: 'Its Foot', icon: 'cloFoot', short: 'It takes a quarter less.', full: 'You can only hit the part of it that is down here. This is its foot, and it takes a quarter less. Its hands are free.' }, { id: 'cloHand', name: 'Its Hand', icon: 'cloHand', short: 'Its feet are free.', full: 'You can only hit the part of it that is down here. This is its hand, so look out for its feet.' }, { id: 'cloKnee', name: 'Its Knee', icon: 'cloKnee', short: 'It takes half again as much.', full: 'You can only hit the part of it that is down here. This is its knee, and it takes half again as much.' }, { id: 'cloKnees', name: 'Down', icon: 'cloKnee', short: 'All of it is down here.', full: 'It is broken, and down on one knee with sand all over it. You can see all of it.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
