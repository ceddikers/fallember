'use strict';
// Two swords (plan 52 section 5). From the second act of area 3 on, Ash fights with his own sword in his right hand and
// the rival's in his left: the old blade burns ember red, the new one gold, and both colours are in every cut.
//
// How it is done: nothing about his moves' timing, reach or damage changes. When he has the second sword (TwoSwords.on()),
// every pose in his table (GCH.poses) is swapped for a copy with the left hand on its own hilt and three more channels:
//   two           1 when the second sword is out
//   lYaw, lPitch  where it points, measured as bYaw and bPitch are (from the chest)
// Poses he strikes or stands in often are drawn for two swords here (POSES); every other pose gets its second blade by rule
// (byRule): a two-handed pose becomes both blades side by side, a one-handed one keeps its free arm, with a sword in it.
// js/gc/hunter.js draws it (f.two). The moves that need two swords are in js/twoswords-moves.js and -fx.js.
//
// ?two=1 in the address puts it in his hand for a look.

const TwoSwords = {
  force: typeof location !== 'undefined' && /[?&]two=1\b/.test(location.search),
  on() { return this.force || !!(typeof Bank !== 'undefined' && Bank && Bank.story && Bank.story.twoSwords); },
  is: false, one: null, both: null,
};

if (typeof document !== 'undefined' && typeof GCH !== 'undefined') (function twoSwordsLook() {
  const P = GCH.poses, PI = Math.PI;
  GCH.ch.push('lYaw', 'lPitch');
  // ---- the poses drawn for two. R and L: that hand [forward, side, up] and its blade [yaw, pitch] in the world (0
  // ahead, + to his right, ±PI behind him; up is +, and past straight up it leans back over him). tw: the chest's twist, x: his body,
  // if they change. Anything else is the old pose, with its swords placed by rule (byRule).
  const WIDE = { sth: 8.5, stf: -1, stt: 5, sLf: 11, sRf: -11 };          // (feet wide, hips low, side on to them)
  const POSES = {
    // standing: the gold one low in front, aimed at them; his own held high behind his shoulder, already wound up
    idle:  { R: [-13, 13, 86, -0.19, 2.54], L: [20, -5, 60, -0.1, 0.24], tw: 0.8, x: WIDE },
    ready: { R: [-14, 12, 86, -0.19, 2.48], L: [21, -5, 56, -0.1, 0.2], tw: 0.9, x: { sth: 7, stf: -3, stt: 7, sLf: 11, sRf: -13 } },
    // running: his own still high behind, the gold one low along his side
    dash:  { R: [-12, 12, 78, -0.19, 2.85], L: [8, -12, 56, -0.4, -0.05], tw: 0.5 },
    settle: { R: [-6, 13, 78, -0.19, 2.3], L: [17, -6, 60, -0.15, 0.3], tw: 0.6 },
    slip:  { R: [-4, 14, 70, -0.19, 2.2], L: [14, -9, 58, -0.3, 0.3] },
    // three cuts: his own from over his shoulder; the gold one up from low on the far side as his own is swept back up; his own down
    gatherA63: { R: [-15, 10, 98, -0.19, 2.75], L: [19, -6, 62, -0.1, 0.3] }, gatherA: { R: [-13, 10, 96, -0.19, 2.7], L: [19, -6, 62, -0.1, 0.3], tw: 0.95 },
    followA: { R: [24, -6, 56, -0.7, -0.45], L: [-12, -12, 56, -2.8, 0.1], tw: -0.9 },
    gatherB63: { R: [17, 2, 56, -0.45, -0.1], L: [-16, -11, 52, -2.85, -0.05], tw: -1.2 }, gatherB: { R: [17, 2, 58, -0.45, 0], L: [-14, -11, 54, -2.85, 0], tw: -1.05 },
    // blocking: the gold one out across him, his own still back for the answer
    guard: { R: [-10, 13, 80, -0.19, 2.5], L: [27, -3, 62, -0.1, 1.05], tw: 0.5 },
    braced: { R: [-10, 13, 76, -0.19, 2.5], L: [27, -3, 58, -0.1, 1.05], tw: 0.5 },
    counter: { R: [32, 4, 66, -0.1, 0.12], L: [4, -13, 60, -1.3, 0.1] },
    bracing: { R: [15, 6, 68, 0, -1.5], L: [12, -8, 70, 0, -1.62] },
    hurt:  { R: [8, 20, 50, 1.2, 0.05], L: [14, -18, 78, -0.9, 0.9] },
    kneel: { R: [20, 8, 64, 0.3, -1.5], L: [6, -14, 40, -0.6, -0.35] },
    hop:   { R: [-6, 18, 76, 0.2, 2.2], L: [14, -16, 66, -0.4, 0.3] },
    // the ultimate's call: his own straight up, the gold one low in front
    ulCall: { L: [16, -8, 60, -0.1, 0.1] }, ulCall2: { L: [17, -8, 56, -0.1, 0.1] },
    vic: { R: [8, 8, 72, -0.95, 2.5], L: [4, -14, 50, -0.5, -0.45] },
    // (a hand has to be free to throw: the gold one waits low)
    tossW: { L: [10, -12, 50, -0.4, -0.3] }, toss: { L: [8, -12, 50, -0.4, -0.3] }, tossF: { L: [8, -12, 50, -0.4, -0.3] }, tossS: { L: [8, -12, 50, -0.4, -0.3] },
  };
  POSES.home = POSES.idle;

  // ---- which sword makes each cut. One at a time: while one cuts, the other is drawn back for the next, so each cut's end
  // is the other's wind-up (the user, 2026-12-19: "swinging the swords should be a one at a time type deal"). R his own, G the
  // gold one, a letter for each blow with keys; `fin` its finishing hit, which takes the sword that did not make the last cut.
  const LEADS = {
    heroChain: ['RGR', 'G'], quickSlash: ['R', 'G'], risingEmber: ['GR', 'G'], heartfire: ['R', 'G'], cinderWheel: ['RG', 'R'], searBrand: ['RG', 'R'],
    blazingRush: ['RGR', 'G'], phoenixSpiral: ['RGRGRG', 'R'], sunbreaker: ['RR', 'G'], backdraft: ['RG', 'R'], wildfire: ['RGR', 'G'], hearthguard: ['RR', 'G'],
    lastEmber: ['RRRGRGR'], twinEmbers: ['RRRGR'], flintSteel: ['GRG', 'R'], carryHome: ['RGRRGR'],
  };
  const SHARED = new Set(['idle', 'home', 'ready', 'dash', 'settle', 'slip', 'hop', 'guard', 'braced', 'ulCall', 'ulCall2']);
  const ROLE = {};          // pose name: { g: the gold one leads, part: 'wind' | 'hit' | 'after', keep: its chest turns as the old one's did }
  const roles = () => {
    const take = (keys, g) => {
      if (!keys) return;
      const w = keys.filter(k => k[0] < 0 && !SHARED.has(k[1])).pop(), keep = g && w && TwoSwords.one[w[1]] !== undefined ? TwoSwords.one[w[1]].twist < 0 : g && w && P[w[1]] ? P[w[1]].twist < 0 : false;
      for (const k of keys) if (!SHARED.has(k[1]) && !ROLE[k[1]]) ROLE[k[1]] = { g, keep, part: k[0] === 0 || (k[3] === 'in' && !/Dart/.test(k[1])) ? 'hit' : k[0] > 0 || /F\d*$/.test(k[1]) ? 'after' : 'wind' };
    };
    for (const id in LEADS) {
      const m = MOVES[id]; if (!m) continue;
      const bs = (m.blows || []).filter(b => b.keys); bs.forEach((b, i) => take(b.keys, LEADS[id][0][i] === 'G'));
      if (LEADS[id][1] && typeof HERO_FIN !== 'undefined' && HERO_FIN[id]) take(HERO_FIN[id].def.keys, LEADS[id][1] === 'G');
      for (const T of [m.tail, m.cutTail]) for (const k of T || []) if (!SHARED.has(k[1]) && !ROLE[k[1]]) ROLE[k[1]] = { g: false, part: 'after' };
    }
  };
  // does the gold one make this cut? (d: a blow, or a pose's name)
  TwoSwords.gold = d => { const n = typeof d === 'string' ? d : ((d.keys || []).find(k => k[0] === 0) || [])[1]; return !!(n && ROLE[n] && ROLE[n].g); };

  // ---- where the one that is not cutting waits. The gold one: out in front, aimed at them, while his own winds up; drawn back low on
  // his far side as his own goes by. His own: aimed at them while the gold one winds up; swept up over his shoulder as the gold one
  // goes by, and there it is already wound up for the next.
  const WAIT = {
    G: { wind: [18, -6, 60, -0.1, 0.3], hit: [-2, -13, 58, -2.3, 0.05], after: [-11, -12, 58, -2.75, 0.1] },
    R: { wind: [17, 7, 58, -0.25, 0.2], hit: [2, 14, 76, -0.15, 1.5], after: [-12, 13, 88, -0.19, 2.5] },
  };
  const wrap = (a, hi) => { while (a > hi) a -= 2 * PI; while (a < hi - 2 * PI) a += 2 * PI; return a; };
  // every pose not drawn above, by rule
  const byRule = (n, p) => {
    const r = ROLE[n] || { g: false, part: p.hRf > 22 ? 'hit' : 'wind' }, W = p.bYaw + p.twist, low = (p.sth - 9) * 0.6;
    if (!r.g) {
      const w = WAIT.G[r.part], free = Math.hypot(p.hLf - p.hRf, p.hLs - p.hRs, p.hLu - p.hRu) > 15;          // (an arm that was free keeps its place, if it is out in front)
      return { L: r.part === 'wind' && free && p.hLf > 6 ? [p.hLf, p.hLs, p.hLu - 4, w[3], w[4]] : [w[0], w[1], w[2] + low, w[3], w[4]] };
    }
    const w = WAIT.R[r.part], R = [w[0], w[1], w[2] + low, w[3], w[4]];
    if (r.part === 'wind' && p.bPitch < 1.3 && p.hRf < 8) return { R, L: [Math.min(-14, p.hRf), -11, Math.max(50, p.hRu), -2.85, Math.max(-0.08, p.bPitch)], tw: r.keep ? p.twist : -p.twist };          // (drawn back where it can be seen, not behind his legs)
    return r.keep
      ? { R, L: [p.hRf, Math.min(-4, p.hRs), p.hRu, wrap(W, 1.9), p.bPitch], tw: p.twist + (r.part === 'wind' ? 0 : 0.3) }          // (his chest is turned that way already)
      : { R, L: [p.hRf, -p.hRs, p.hRu, wrap(-W, 1.9), p.bPitch], tw: -p.twist };                                                  // (his own sword's cut, the other way round)
  };
  const make = (n, p) => {
    const o = Object.assign({}, POSES[n] ? null : byRule(n, p), POSES[n]), q = Object.assign({}, p, { two: 1 });
    if (o.tw != null) { q.bYaw += q.twist - o.tw; q.twist = o.tw; }
    if (o.R) { q.hRf = o.R[0]; q.hRs = o.R[1]; q.hRu = o.R[2]; q.bYaw = o.R[3] - q.twist; q.bPitch = o.R[4]; }
    if (o.x) Object.assign(q, o.x);          // (his body too: feet, hips, lean)
    q.hLf = o.L[0]; q.hLs = o.L[1]; q.hLu = o.L[2]; q.lYaw = o.L[3] - q.twist; q.lPitch = o.L[4];
    return q;
  };
  TwoSwords.POSES = POSES; TwoSwords.make = make;
  // poses that are only ever drawn with two (the new moves'): add(name, pose, L) with the same L as above
  TwoSwords.add = (n, p, L, x) => { const q = gcFlat(p, Object.assign({ adv: 1, air: 0, bk: 0, dz: 0 }, x)); q.two = 1; q.hLf = L[0]; q.hLs = L[1]; q.hLu = L[2]; q.lYaw = L[3] - q.twist; q.lPitch = L[4]; q._own2 = 1; P[n] = q; };
  // put the second sword in his hand, or take it out. The table itself stays the same object: everything looks poses up in it
  // by name. (Whatever is added to it later is found the next time.)
  TwoSwords.sync = function () {
    const want = this.on();
    if (want === this.is && this.n === Object.keys(P).length) return;
    if (!this.one) this.one = {};
    if (want) roles();
    for (const n in P) {
      const p = P[n];
      if (!p._own2 && p.two == null) { p.two = 0; p.lYaw = 0; p.lPitch = 0; }
      if (p._own2) continue;
      if (want && !p.two) { this.one[n] = p; P[n] = make(n, p); }
      else if (!want && p.two && this.one[n]) P[n] = this.one[n];
    }
    this.is = want; this.n = Object.keys(P).length;
    for (const id in MOVES) if (MOVES[id].who === 'hero') for (const b of MOVES[id].blows || []) { b._path = null; b._path2 = null; b._arc = undefined; }          // (the arcs his blade sweeps, kept by js/view.js)
    if (typeof HERO_FIN !== 'undefined') for (const id in HERO_FIN) { HERO_FIN[id].def._path = null; HERO_FIN[id].def._path2 = null; HERO_FIN[id].def._arc = undefined; }
  };

  // ---- the blade: the rival's sword in little, broad and straight with a gold guard, its core white-hot
  const G = { steel: ['#7a4a10', '#c88a28', '#f4cc68', '#fff6d8'], gold: ['#5a3408', '#b8842a', '#e8bc58', '#ffe9a8'], grip: ['#240a08', '#561a14', '#863224', '#aa5038'] };
  const ramp = a => ({ d: PK(a[0]), m: PK(a[1]), l: PK(a[2]), h: PK(a[3]), sep: PK(a[0]), rgb: hexRGB(a[1]) });
  let R2 = null;
  TwoSwords.draw = function (H, T, hot) {
    R2 = R2 || { steel: ramp(G.steel), gold: ramp(G.gold), grip: ramp(G.grip), core: ['#ffffff', '#fff0b8', '#ffd45a'].map(PK) };
    const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w });
    prPart(); prCap(at(-3.2), at(1), 0.8, 0.8, R2.grip); prDot(at(-3.8), R2.gold.h);
    prPart();
    const g0 = 1.8, B = Math.max(1.5, L - g0), q = k => g0 + B * k, half = L > 9 ? [[0, 1.4], [0.06, 2.1], [0.78, 1.8], [0.92, 1.1], [1, 0.1]] : [[0, 1.4], [0.7, 1.9], [1, 0.4]];
    prPoly([...half.map(([k, w]) => at(q(k), w)), ...half.map(([k, w]) => at(q(k), -w)).reverse()], R2.steel, 0);
    if (L > 9) {
      const lit = -uy * -0.5 + ux * -0.8 > 0 ? 1 : -1;
      for (const sd of [-lit, lit]) for (let k = 1; k < half.length - 1; k++) prLine(at(q(half[k][0]), sd * (half[k][1] - 0.4)), at(q(half[k + 1][0]), sd * Math.max(0, half[k + 1][1] - 0.4)), sd === lit ? R2.steel.h : R2.steel.m, true);
      prLine(at(q(0.04)), at(q(0.86)), hot ? R2.core[0] : R2.core[1], true);
    }
    prDot(at(q(1) - 0.4), R2.steel.h);
    prPart(); prCap(at(g0 - 0.2, -3.2), at(g0 - 0.2, 3.2), 0.8, 0.8, R2.gold);
    prDot(at(g0 + 0.9, -3.9), R2.gold.h); prDot(at(g0 + 0.9, 3.9), R2.gold.l); prDot(at(g0 - 0.2), R2.core[0]);
  };

  // ---- what the frame is told about it, and the cut's second trail
  const info0 = gcFrameInfo;
  gcFrameInfo = function (p) {          // eslint-disable-line no-func-assign
    const f = info0.apply(this, arguments);
    f.two = p.two > 0.5 ? { yaw: p.lYaw, pitch: p.lPitch, draw: TwoSwords.draw } : null;
    return f;
  };
  // the swing of the second one: its edge at each step of the same stroke, in gold
  TwoSwords.smear = ['#ffffff', '#ffe9a0', '#e0a038', '#6a4410'];
  ART.heroGC.edge2 = p => ART.heroGC.geom(p).edge2;
  TwoSwords.path = function (sm, p, n, E1) {          // (E1: his own sword's. Only the one that cut leaves a trail: the one whose point came forward furthest)
    const E = [];
    for (let i = 0; i <= n; i++) { const e = ART.heroGC.edge2(sm.sample ? sm.sample(i / n) : poseMix(sm.from, p, i / n)); if (!e) return null; E.push(e); }
    const got = e => { const x = e.map(q => q[q.length - 1].x); return Math.max(...x) - x[0] + (x[n] - x[0]); };
    if (got(E1) >= got(E)) return null;
    return s => { const u = clamp(s, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)), k = u - i; return E[i].map((q, j) => ({ x: lerp(q.x, E[i + 1][j].x, k), y: lerp(q.y, E[i + 1][j].y, k) })); };
  };
  // in step with the story: checked each time he is drawn (cheap), and in full as a fight starts
  // a cut's path is the path of the sword that makes it (the fire along it, the light on the one it hits)
  const path0 = View.bladePath;
  View.bladePath = function (a, d) {
    if (!TwoSwords.is || a.actor.kind !== 'hero' || !TwoSwords.gold(d)) return path0.apply(this, arguments);
    const A = ART.heroGC, e1 = A.edge, p1 = d._path;
    A.edge = A.edge2; d._path = d._path2;
    try { return path0.call(this, a, d); } finally { d._path2 = d._path; d._path = p1; A.edge = e1; }
  };
  const draw0 = ART.heroGC.draw, reset0 = View.reset;
  ART.heroGC.draw = function () { if (TwoSwords.n === undefined || TwoSwords.on() !== TwoSwords.is) TwoSwords.sync(); return draw0.apply(this, arguments); };
  View.reset = function () { TwoSwords.sync(); return reset0.apply(this, arguments); };
})();
