'use strict';
// LORD HARU's ultimate, "Thank You for Coming" (plan 74, step 7). Once, at a fifth of his health. How it looks: haru5-fx.js.
//
//   he bows; he rips the sword out of the tree and the blossom near it comes off after it; he rides that down through one of you; it's a rope now, he
//   swings on it from the top branch through another; it winds itself into a ball with what's on the middle branches, he bats it at somebody, jumps, and
//   smashes it down on somebody else when it comes back up; it bursts all over the ground, he dives in, and only the point of his sword shows, like a
//   shark's fin, going round you; up through the last one; then all of it goes into the scabbard, and one draw for everybody.
//   It is the same blossom all the way, and each part of the tree is bare once it's been used.
//
// He is never still in it, and the last HR_GO seconds are the ones every draw of his has. Afterwards the tree is bare and he has a plain sword again: the first five attacks.

const HR_AT3 = 0.2, HR_PLAIN = ['hrAfter', 'hrPass', 'hrBeats', 'hrTaps', 'hrRake'], HR_PULL = [1.42, 1.86];          // (when it comes; taking hold of the sword, and it coming out)
Object.assign(HR_BT, { hrThank: [{ B: [3.35, 4.4, 5.85, 6.55, 8.2], tick: 9.9, cut: 10.5 }, { B: [3.35, 4.6, 6.1, 7, 8.6], tick: 10.3, cut: 11.2 }, { B: [3.65, 4.65, 6.1, 6.8, 8.75], tick: 10.45, cut: 11.2 }] });
if (typeof HR_POSES !== 'undefined') {
  const A = (n, o) => { HR_POSES[n] = Object.assign({}, CAST_BASE, HR_BASE, { run: 0, sh: 0, ns: 0 }, o); }, N = (a, b, c, d) => ({ rEx: a, rEy: b, rHx: c, rHy: d }), Y = (a, b, c, d) => ({ lEx: a, lEy: b, lHx: c, lHy: d }), ST = { ff: 8, fb: -8, drop: 2, lean: 1, sw: 1 };
  // the sword torn out and up; standing on the blossom; feet dug in, the scabbard held out to it all
  A('ripU', Object.assign({}, ST, { ff: 10, fb: -10, drop: 3, lean: -7, tip: -16, wa: -78 }, N(2, -45, 6, -57), Y(10, -34, 18, -40)));
  A('srf', Object.assign({}, ST, { ff: 15, fb: -14, drop: 10, lean: 5, tip: 3, wa: 168 }, N(-10, -33, -16, -32), Y(11, -34, 20, -39)));
  A('vnA', Object.assign({}, ST, { ff: 14, fb: 6, drop: 4, lean: -5, tip: -6, wa: 165 }, N(-9, -30, -14, -24), Y(5, -46, 7, -57))); A('vnC', Object.assign({}, ST, { ff: 16, fb: -12, drop: 3, lean: 6, tip: 2, wa: 2 }, N(9, -30, 18, -29), Y(5, -46, 7, -57)));
  A('pour', Object.assign({}, ST, { ff: 17, fb: -15, drop: 9, lean: -6, tip: 5, sa: -30, wa: -150 }, N(-8, -39, -14, -48), Y(8, -26, 10, -18)));
}
const HR_VINE = 30, HR_SWING = 68 * Math.PI / 180;          // (how high the branch is that he swings from; how far out he starts)
// a bending line through these places, as places on his path
function hrCurve(P, t0, t1, L, n = 18) { const m = L.length - 1; for (let j = 1; j <= n; j++) { const u = j / n * m, i = Math.min(m - 1, Math.floor(u)), k = u - i, g = c => { const a = L[Math.max(0, i - 1)][c], b = L[i][c], e = L[i + 1][c], f = L[Math.min(m, i + 2)][c]; return 0.5 * (2 * b + (e - a) * k + (2 * a - 5 * b + 4 * e - f) * k * k + (3 * b - a - 3 * e + f) * k * k * k); }; P.push([lerp(t0, t1, j / n), g(0), g(1)]); } }
function hrThankPlan(F, a) {
  const u = a.actor, R = jgBeat(F, a, HR_BT.hrThank), [b0, b1, b2, b3, b4] = R.B, W = jgWho(F, a, 5), H = F.living('hero'), C = hrMid(H), cy = C.y - u.y + 2, TX = HR_TREE.x - HR_TREE.w - 32, ty = HR_TREE.y - u.y + 5, x0 = Math.min(...H.map(h => h.x)) - HR_OFF, [p0, p1] = HR_PULL, y = i => hrGy(a, W[i]);
  const K = [[0.1, 'idle', 0], [0.42, 'bow', 0.3], [0.8, 'bow', 0], [1.02, 'opn', 0.2], [1.16, 'back', 0.12], [p0, 'trB', 0.16], [p1 - 0.06, 'trA', p1 - p0 - 0.06, 'in'], [p1 + 0.1, 'ripU', 0.14, 'in'], [p1 + 0.62, 'ripU', 0], [b0 - 0.44, 'srf', 0.28]];
  const P = [[1.04, u.x, 0], [p0 - 0.08, TX + 14, ty, 'out'], [p1 - 0.06, TX, ty, 'in'], [p1 + 0.12, TX - 16, ty, 'out', 0, 14], [b0 - 0.62, 462, 0, 'round', 0, 150], [b0 - 0.32, 438, y(0), 'round', 0, 158]], fl = [[0, 1], [1.02, 0], [p1 + 0.04, 1]], L = [], roll = [];
  // down through one of you on the back of it
  P.push([b0, W[0].x + HR_BY, y(0), 'in', 0, 0], [b0 + 0.13, W[0].x - HR_OFF, y(0), 'out', 0, 6]); K.push([b0 - 0.17, 'p0A', 0.14], [b0 - 0.1, 'p0A', 0], [b0, 'p0C', 0.1, 'in'], [b0 + 0.12, 'p0T', 0.11]); L.push(hrB(a, b0, W[0], Object.assign({ hr: 'p0', hrS: 1 }, HR_LT)));
  // up the far side, hold of the rope, and back through on it, from behind
  const g1 = W[1], sw = { g0: b1 - 0.5, g1: b1 + 0.56, off: b1 + 0.5, x: g1.x - 12, y: HR_VINE }, len = g1.y - 61 - HR_VINE, arm = s => { const th = -HR_SWING * Math.cos(Math.PI * clamp((s - sw.g0) / (sw.g1 - sw.g0), 0, 1)), yy = HR_VINE + Math.cos(th) * len + 57; return [s, sw.x + Math.sin(th) * len - 7, y(1), 0, 0, u.y + y(1) - yy]; };
  const S0 = arm(sw.g0); P.push([sw.g0 - 0.04, S0[1], S0[2], 'out', 0, S0[5]]); for (let i = 0; i <= 16; i++) P.push(arm(lerp(sw.g0, sw.off, i / 16))); fl.push([b0 + 0.3, 0]); roll.push([b0 + 0.14, sw.g0 - 0.06]); K.push([sw.g0, 'vnA', 0.2], [b1 - 0.1, 'vnA', 0], [b1, 'vnC', 0.1, 'in'], [b1 + 0.16, 'vnC', 0], [sw.off, 'vnA', 0.2]); L.push(hrB(a, b1, g1, Object.assign({ hr: 'p1', hrS: -1 }, HR_LT)));
  // lets go, over, down on the right; the ball comes together over his head; bat; jump; smash
  const h1 = b2 - 0.36, h2 = b3 - 0.3, X = C.x + 152, M = { x: C.x + 66, y: C.y - 126 }, zM = C.y + 2 - M.y - 30; P.push([sw.off + 0.3, X, cy, 'in', 0, 0], [h1 + 0.1, X, cy], [h2, M.x + 36, cy, 'out', 0, zM], [h2 + 0.14, M.x + 34, cy, 'out', 0, zM + 8]); roll.push([sw.off + 0.02, sw.off + 0.28]); fl.push([sw.off + 0.14, 1]);
  K.push([sw.off + 0.3, 'srf', 0.16], [h1 - 0.12, 'bgA', 0.24], [h1 - 0.09, 'bgA', 0], [h1, 'bgC', 0.09, 'in'], [h1 + 0.1, 'bgC', 0], [h2 - 0.12, 'bgA', 0.18], [h2 - 0.09, 'bgA', 0], [h2, 'bgC', 0.09, 'in'], [h2 + 0.12, 'bgC', 0]); L.push(hrB(a, b2, W[2], Object.assign({ hr: 'ball' }, HR_LT)), hrB(a, b3, W[3], Object.assign({ hr: 'ball', big: true }, HR_MD)));
  // head first into what's on the ground, round the lot of you, and up through the last
  const dv = b3 + 0.42, g4 = W[4], fx = C.x + 88, up = b4 - 0.14; P.push([dv, fx, cy, 'in', 0, -4]); hrCurve(P, dv + 0.06, up, [[fx, cy], [C.x + 24, cy + 48], [x0 + 8, cy + 38], [x0 - 22, cy - 8], [x0 + 24, cy - 44], [g4.x + 24, y(4)]]); K.push([dv - 0.1, 'p0C', 0.3], [dv + 0.1, 'loA', 0.1], [b4 - 0.09, 'loA', 0], [b4, 'loC', 0.09, 'in'], [b4 + 0.14, 'ripU', 0.12], [b4 + 0.4, 'ripU', 0]);
  P.push([b4 - 0.1, g4.x + 26, y(4), 0, 0, -12], [b4, g4.x + 28, y(4), 'out', 0, 6], [b4 + 0.36, C.x + 34, cy, 'out', 0, 150]); L.push(hrB(a, b4, g4, Object.assign({ hr: 'lo' }, HR_LT)));
  // over, down, and backwards on his heels while it all comes in
  const land = b4 + 0.8, g = { x: C.x + 8 }; roll.push([b4 + 0.3, land - 0.08]); K.push([b4 + 0.54, 'srf', 0.12], [land - 0.05, 'srf', 0], [land + 0.12, 'pour', 0.14, 'in'], [R.tick - 0.3, 'pour', 0], [R.tick - 0.12, 'shA', 0.17]);
  P.push([land, C.x + 126, cy, 'in', 0, 0], [R.tick - 0.06, g.x + HR_OFF + 92, cy, 'out'], [R.tick, g.x + HR_OFF + 92, cy]); hrDraw(K, R.tick, R.cut);
  P.push([R.cut - HR_GO, g.x + HR_OFF + 100, cy, 'out'], [R.cut - HR_GO + 0.13, g.x + HR_OFF + 97, cy], [R.cut - 0.075, g.x + HR_OFF + 8, cy, 'in'], [R.cut, g.x + HR_REACH, cy, 'in']); L.push(...hrAll(F, a, R.cut, { hr: 'last', str: 1.1, wt: 12 })); u.mem.thank = true;
  a.hr = Object.assign({}, R, { P, fl, roll, C, W, thank: true, dusk: true, land, sw, ball: { t0: h1 - 0.95, h1, b2, h2, b3, X, gy: cy, M }, fin: { t0: dv, t1: up, b4, x: fx } }); jgLead(a, K); jgSet(F, a, L);
}
Object.assign(MOVES, { hrThank: { name: 'Thank You for Coming', who: 'haru', ranged: true, spread: 'row', delay: 1.2, prep: hrThankPlan, lead: [], blows: hrOne, tail: [[0.44, 'drC', 0], [0.6, 'shA', 0.16], [0.72, 'drH', 0.1, 'in'], [0.88, 'back', 0.12], [1.16, 'back', 0], [1.42, 'bow', 0.24], [1.9, 'bow', 0], [2.2, 'idle', 0.28]], end: 2.25 } });
for (const n of ['haru', 'haruAct']) if (FIGHTS[n]) { FIGHTS[n + 'Thank'] = Object.assign({}, FIGHTS[n], { hrTry: 'hrThank' }); FIGHTS[n + 'Last'] = Object.assign({}, FIGHTS[n], { hrPart: 4 }); }
const hrNames5 = () => {
  if (typeof FOE_SHAPES !== 'undefined') { const S = { p0: ['enCut', { R: 36, a: -0.3 }], p1: ['enCut', { R: 36, a: 0.3 }], p2: ['enCut', { R: 36, a: 0 }], bg: ['enCut', { R: 46, a: 0.9 }], ball: ['enCrack', { R: 38 }], lo: ['enCut', { R: 40, a: -1.1 }], last: ['enCut', { R: 54, a: -0.05 }] }; FOE_SHAPES.hrThank = (V, o) => { const q = S[o.b.def.hr]; if (q) o.put(q[0], q[1]); }; }
};
if (typeof FOE_SHAPES !== 'undefined') hrNames5(); else if (typeof addEventListener === 'function') addEventListener('load', hrNames5);
{
  const ai0 = KITS.haru.ai; KITS.haru.ai = function (F, u) {
    const m = u.mem, S = m.seen || (m.seen = {}), one = id => { m.n = (m.n || 0) + 1; m.prev = m.last; m.last = id; S[id] = 1; return id; }; if (F.hrTry) return F.hrTry;
    if (m.bloom && !m.thank && u.hp <= u.hpMax * HR_AT3) return one('hrThank'); if (!m.thank) return ai0.call(this, F, u);
    const L = HR_PLAIN.filter(id => id !== m.last && id !== m.prev); return one(L[Math.floor(F.rng() * L.length)]);
  };
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0(def, o), u = F.units.find(hrIs); if (u && (def.hrTry === 'hrThank' || def.hrPart > 3)) { u.hrFell = u.mem.fell = u.hrBloom = u.mem.bloom = true; if (def.hrPart > 3) u.hp = Math.round(u.hpMax * HR_AT3); } return F; };
  const en0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = en0.apply(this, arguments); if (a && a.id === 'hrThank' && F.hrTry) F.hrGrowT = F.t; else if (a && a.id === 'hrThank') { a.actor.hrBare = true; a.actor.hrBloom = a.actor.hrFell = false; } return r; };          // (no blossom left; practising it, it grows back)
}
