'use strict';
// LORD HARU, "Fall." (plan 74, step 4): at three quarters of his health his sword comes apart into petals, and every petal is a blade. The
// rules are still everybody's: block, dodge, counter. How it all looks: haru2-fx.js. The first five attacks: haru-moves.js.
//
//   hrFall   Fall.             once. Two fingers along the blade, it comes away as petals, and they fall on all of you: one press for everybody
//   hrClean  Spring Cleaning   the petals as one river, round behind you and through whoever they like, four times; then all of it on everybody
//   hrRain   Bit of Rain       a cloudburst on one of you, four times; he walks in under it and draws, and the cloud is cut in two
//   hrUp     Don't Get Up      thrown up in the air, four cuts up there; he lands first, and draws as you come down
//   hrFing   Two Fingers       five flicks, five spikes from five sides, each FLICK seconds after its flick; then all of them as one big sword
//
// A blow with def.crash lands on everybody at the same moment: one press for all of them, the first takes it and the rest are given it.

const HR_FLICK = 0.36, HR_AIR = 84;
Object.assign(HR_BT, {
  hrFall: [[3.4], [3.65], [3.95]],
  hrClean: [[1.5, 2, 2.5, 3, 4.2], [1.5, 1.95, 2.8, 3.25, 4.35], [1.9, 2.35, 2.8, 3.6, 4.6]],
  hrRain: [{ B: [1.2, 1.62, 2.04, 2.46], tick: 2.85, cut: 3.45 }, { B: [1.2, 1.62, 2.3, 2.72], tick: 3.1, cut: 4 }, { B: [1.2, 1.88, 2.3, 2.72], tick: 3.1, cut: 3.85 }],
  hrUp: [{ B: [1.1, 1.65, 2.07, 2.49, 3.2], tick: 3.7, cut: 4.3 }, { B: [1.1, 1.65, 2.07, 2.85, 3.27], tick: 3.8, cut: 4.7 }, { B: [1.1, 1.9, 2.32, 2.74, 3.5], tick: 4, cut: 4.75 }],
  hrFing: [[0.95, 1.37, 1.79, 2.6, 3.02, 4.2], [0.95, 1.37, 2.2, 2.62, 3.45, 4.65], [0.95, 1.8, 2.22, 2.64, 3.45, 4.5]],
});
if (typeof HR_POSES !== 'undefined') {
  const A = (n, o) => { HR_POSES[n] = Object.assign({}, CAST_BASE, HR_BASE, { run: 0, sh: 0 }, o); }, N = (a, b, c, d) => ({ rEx: a, rEy: b, rHx: c, rHy: d }), Y = (a, b, c, d) => ({ lEx: a, lEy: b, lHx: c, lHy: d }), ST = { ff: 8, fb: -8, drop: 2, lean: 1, sw: 1 };
  // the blade held out flat, two fingers from the guard to the tip; only the handle left; up; and down
  A('flA', Object.assign({}, ST, { wa: 0, tip: 8 }, N(2, -32, 11, -34), Y(9, -31, 15, -36))); A('flB', Object.assign({}, ST, { wa: 0, tip: 0, bl: 0 }, N(1, -32, 10, -34), Y(18, -33, 30, -36)));
  A('flC', Object.assign({}, ST, { wa: -70, tip: -6, bl: 0 }, N(6, -40, 12, -52), Y(7, -25, 8, -18))); A('flD', Object.assign({}, ST, { wa: -100, tip: -10, lean: -4, bl: 0 }, N(0, -47, 2, -60), Y(9, -34, 15, -42)));
  A('flE', Object.assign({}, ST, { ff: 17, fb: -15, drop: 10, lean: 10, wa: 20, tip: 4, bl: 0 }, N(11, -34, 22, -30), Y(3, -24, -4, -20)));
  // leading them about with the handle: out to each side, and low
  A('rel', Object.assign({}, ST, { wa: 12, bl: 0 }, N(8, -31, 18, -33), Y(6, -25, 5, -18))); A('cdL', Object.assign({}, ST, { wa: -40, tip: 2, bl: 0, lean: 3 }, N(9, -37, 19, -43), Y(6, -25, 5, -18))); A('cdR', Object.assign({}, ST, { wa: 35, tip: 6, bl: 0, lean: 3 }, N(8, -27, 18, -22), Y(6, -25, 5, -18)));
  A('shP', Object.assign({}, HR_POSES.shA, { bl: 0 })); A('drP', Object.assign({}, HR_POSES.drH));
  // two fingers of the far hand: back by his shoulder, and flicked; a big one, up and down
  A('fiA', Object.assign({}, ST, { sw: 0, tip: 5, op: 0 }, N(-5, -26, 5, -25), Y(10, -34, 10, -44))); A('fiC', Object.assign({}, ST, { sw: 0, tip: 3, lean: 2 }, N(-5, -26, 5, -25), Y(14, -33, 25, -37)));
  A('fuA', Object.assign({}, ST, { sw: 0, tip: -10, lean: -2 }, N(-5, -26, 5, -25), Y(8, -43, 9, -56))); A('fuC', Object.assign({}, ST, { sw: 0, tip: 10, lean: 5, drop: 5, ff: 11, fb: -11 }, N(-5, -26, 5, -25), Y(13, -29, 22, -23)));
}

// ---------------------------------------------------------------- laying them out. a.hr as before, and: wave when the wave lands, riv the river's path [t, x, y] on the stage
const hrAll = (F, a, T, def) => F.living('hero').slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q)).map(h => hrB(a, T, h, Object.assign({ crash: true, big: true }, HR_MD, def)));
const hrMid = L => ({ x: L.reduce((s, h) => s + h.x, 0) / L.length, y: L.reduce((s, h) => s + h.y, 0) / L.length });
function hrFallPlan(F, a) {
  const u = a.actor, [T] = jgBeat(F, a, HR_BT.hrFall), K = [[0.3, 'out', 0.2], [0.62, 'flA', 0.26], [0.85, 'flA', 0], [1.75, 'flB', 0.9, 'lin'], [2.1, 'flB', 0], [2.36, 'flC', 0.2], [T - 0.78, 'flC', 0], [T - 0.5, 'flD', 0.24], [T - 0.12, 'flD', 0], [T, 'flE', 0.12, 'in']]; u.mem.fell = true;
  a.hr = { B: [T], wave: T, C: hrMid(F.living('hero')), P: [[0, u.x, 0]], fl: [[0, 1]], off: [0.85, 1.75], hat: 2.4 }; jgLead(a, K); jgSet(F, a, hrAll(F, a, T, { hr: 'wave' }));
}
function hrCleanPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, HR_BT.hrClean), W = jgWho(F, a, 4), T = B[4], C = hrMid(F.living('hero')), x1 = u.x - 64, K = [[0.2, 'out', 0.18], [0.46, 'rel', 0.2]], L = [], V = [[0.3, u.x - 20, u.y - 32], [0.62, u.x - 95, u.y - 78], [B[0] - 0.42, C.x - 95, C.y - 92], [B[0] - 0.2, C.x - 118, C.y - 40]];
  W.forEach((g, i) => { const d = i % 2 ? -1 : 1, t = B[i], n = i < 3 ? B[i + 1] : T - 0.5; L.push(hrB(a, t, g, Object.assign({ hr: 'riv', hrS: -d }, HR_LT))); V.push([t, g.x, g.y - 24], i < 3 ? [(t + n) / 2, g.x + d * 84, g.y - (i % 2 ? 92 : 8)] : [t + 0.22, g.x + d * 74, g.y - 80]); K.push([t - 0.24, i % 2 ? 'cdR' : 'cdL', 0.16], [t, i % 2 ? 'cdL' : 'cdR', 0.12, 'in']); });
  V.push([T - 0.5, x1 + 40, C.y - 150]); K.push([T - 0.44, 'flD', 0.26], [T - 0.12, 'flD', 0], [T, 'flE', 0.12, 'in']);
  a.hr = { B, W, wave: T, C, P: [[0.7, u.x, 0], [B[3], x1, 0, 'walk']], fl: [[0, 1]], off: [0.24, 0.46], riv: V, rivEnd: T - 0.3 }; jgLead(a, K); jgSet(F, a, L.concat(hrAll(F, a, T, { hr: 'wave' })));
}
function hrRainPlan(F, a) {
  const u = a.actor, g = hrOnly(a), R = jgBeat(F, a, HR_BT.hrRain), gy = hrGy(a, g), K = [[0.2, 'out', 0.18], [0.46, 'rel', 0.2], [0.78, 'flC', 0.24]], P = [[1.05, u.x, 0], [R.tick - 0.06, g.x + HR_OFF, gy, 'walk']];
  for (const T of R.B) K.push([T - 0.12, 'flC', 0.14], [T, 'cdR', 0.1, 'in']); K.push([R.tick - 0.2, 'shP', 0.16]); hrDraw(K, R.tick, R.cut); hrLunge(P, g, gy, R.cut);
  a.hr = Object.assign({}, R, { g, P, fl: [[0, 1]], off: [0.24, 0.46], rain: { x: g.x, y: g.y, up: 108 }, riv: [[0.3, u.x - 20, u.y - 32], [0.5, u.x - 50, u.y - 90], [0.75, (u.x + g.x) / 2, g.y - 138], [1, g.x, g.y - 112], [1.2, g.x - 30, g.y - 106]], rivEnd: 1 });
  jgLead(a, K); jgSet(F, a, R.B.map(T => hrB(a, T, g, Object.assign({ hr: 'rain' }, HR_LT))).concat(hrB(a, R.cut, g, HR_HV)));
}
function hrUpPlan(F, a) {
  const u = a.actor, g = hrOnly(a), R = jgBeat(F, a, HR_BT.hrUp), [T0] = R.B, gy = hrGy(a, g), Z = HR_AIR, K = [[0.2, 'out', 0.18], [0.46, 'cdR', 0.2], [T0 - 0.3, 'cdR', 0], [T0, 'flC', 0.2, 'in'], [T0 + 0.18, 'p0A', 0.14]], fl = [[0, 1]], S = [1], P = [[T0 + 0.08, u.x, 0]], L = [hrB(a, T0, g, Object.assign({ hr: 'gey' }, HR_LT))], hi = [6, -14, 16, 0], roll = [];
  let at = { x: g.x + HR_OFF + 24, z: Z + 6 }; P.push([R.B[1] - 0.16, at.x, gy, 'out', 0, at.z]);
  for (let i = 0; i < 4; i++) {
    const T = R.B[i + 1], d = i % 2 ? -1 : 1, z = Z + hi[i], big = i === 3, n = 'p' + i % 3; S.push(d); fl.push([T - 0.25, d > 0 ? 1 : 0]);
    const to = { x: g.x - d * (HR_OFF + 4), z: Z + (hi[i + 1] || 0) }; P.push([T - 0.14, at.x, gy, 'round', 0, at.z], [T, g.x + d * HR_BY, gy, 'in', 0, z], [T + 0.13, to.x, gy, 'out', 0, to.z]); at = to; L.push(hrB(a, T, g, Object.assign({ hr: big ? 'bg' : n, hrS: d, big }, HR_LT)));
    if (big) K.push([T - 0.2, 'bgA', 0.14], [T - 0.1, 'bgA', 0], [T, 'bgC', 0.09, 'in'], [T + 0.13, 'bgT', 0.11]); else { K.push([T - 0.16, n + 'A', 0.13], [T - 0.1, n + 'A', 0], [T, n + 'C', 0.1, 'in'], [T + 0.12, n + 'T', 0.11]); if (R.B[i + 2] - T > 0.6) roll.push([T + 0.16, R.B[i + 2] - 0.2]); }
  }
  const e = R.B[4]; P.push([R.tick - 0.1, g.x + HR_OFF, gy, 'round', 14, 0]); fl.push([e + 0.22, 1]); K.push([R.tick - 0.12, 'shA', 0.16]); hrDraw(K, R.tick, R.cut); hrLunge(P, g, gy, R.cut); S.push(1); L.push(hrB(a, R.cut, g, HR_HV));
  a.hr = Object.assign({}, R, { g, P, fl, S, roll, off: [0.24, 0.46], on: [T0 + 0.1, T0 + 0.32], air: { t0: T0, t1: R.cut } }); jgLead(a, K); jgSet(F, a, L);
}
const HR_FROM = [-2.35, -0.55, -1.57, -2.9, -0.12];          // (which way each spike comes from, as angles round the fighter)
function hrFingPlan(F, a) {
  const u = a.actor, g = hrOnly(a), B = jgBeat(F, a, HR_BT.hrFing), T = B[5], D = HR_FROM.slice(), K = [[0.26, 'fiA', 0.22]], L = []; for (let i = 4; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [D[i], D[j]] = [D[j], D[i]]; }
  for (let i = 0; i < 5; i++) { const t = B[i] - HR_FLICK; K.push([Math.max(0.3, t - 0.06), 'fiA', i && B[i] - B[i - 1] > 0.5 ? 0.18 : 0.14], [t + 0.05, 'fiC', 0.05, 'in'], [t + 0.18, 'fiC', 0]); L.push(hrB(a, B[i], g, Object.assign({ hr: 'spk', hrS: Math.cos(D[i]) < -0.2 ? -1 : 1 }, HR_LT))); }
  K.push([T - 0.72, 'fuA', 0.24], [T - 0.13, 'fuA', 0], [T, 'fuC', 0.12, 'in']); L.push(hrB(a, T, g, Object.assign({}, HR_MD, { hr: 'giant', big: true })));
  a.hr = { B, g, D, giant: T, P: [[0, u.x, 0]], fl: [[0, 1]] }; jgLead(a, K); jgSet(F, a, L);
}
{
  const P = { who: 'haru', ranged: true, lead: [], blows: hrOne, end: hrEnd }, back = [[0.34, 'flE', 0], [0.56, 'shP', 0.2], [0.7, 'drH', 0.12, 'in'], [0.9, 'back', 0.14], [1.12, 'back', 0], [1.36, 'idle', 0.24]];
  Object.assign(MOVES, {
    hrFall: Object.assign({}, P, { name: 'Fall.', spread: 'row', delay: 0.9, prep: hrFallPlan, tail: back }),
    hrClean: Object.assign({}, P, { name: 'Spring Cleaning', spread: 'row', delay: 1.15, prep: hrCleanPlan, tail: back }),
    hrRain: Object.assign({}, P, { name: 'Bit of Rain', delay: 1.1, prep: hrRainPlan, tail: hrTail('drC') }),
    hrUp: Object.assign({}, P, { name: 'Don\'t Get Up', delay: 1.15, prep: hrUpPlan, tail: hrTail('drC') }),
    hrFing: Object.assign({}, P, { name: 'Two Fingers', delay: 1.05, prep: hrFingPlan, tail: [[0.4, 'fuC', 0], [0.7, 'idle', 0.26]] }),
  });
}
const HR_PETALS = ['hrClean', 'hrRain', 'hrUp', 'hrFing']; HR_DRAWS.add('hrRain').add('hrUp');
const hrNames2 = () => {
  if (typeof FOE_SHAPES !== 'undefined') { const S = { wave: ['enCut', { R: 40, a: 0.9 }], riv: ['enCut', { R: 38, a: 0.1 }], rain: ['enCut', { R: 36, a: 1.5 }], gey: ['enCut', { R: 40, a: -1.5 }], spk: ['enPierce', { R: 34 }], giant: ['enCut', { R: 52, a: 1.4 }], bg: ['enCut', { R: 44, a: 0.5 }], draw: ['enCut', { R: 48, a: -0.06 }], p0: ['enCut', { R: 36, a: -0.3 }], p1: ['enCut', { R: 36, a: 0.3 }], p2: ['enCut', { R: 36, a: 0 }] }; for (const id of ['hrFall'].concat(HR_PETALS)) FOE_SHAPES[id] = (V, o) => { const q = S[o.b.def.hr]; if (q) o.put(q[0], q[1]); }; }
};
if (typeof FOE_SHAPES !== 'undefined') hrNames2(); else if (typeof addEventListener === 'function') addEventListener('load', hrNames2);

// ---------------------------------------------------------------- which one, from three quarters down: "Fall." first, then petals and steel by turns, never two of the petals running
const HR_AT = 0.75;
HR_MOVES.push(...HR_PETALS);
KITS.haru.ai = function (F, u) {
  if (F.hrTry) return F.hrTry; const m = u.mem, S = m.seen || (m.seen = {}); if (!m.fell && u.hp <= u.hpMax * HR_AT) { m.prev = m.last; m.last = 'hrFall'; S.hrFall = 1; m.n = (m.n || 0) + 1; return 'hrFall'; }
  if (!m.n) { m.n = 1; S.hrAfter = 1; return (m.last = 'hrAfter'); } const was = HR_PETALS.includes(m.last) || m.last === 'hrFall';
  const L = HR_MOVES.map(id => { const p = HR_PETALS.includes(id); return [id, id === m.last || (p && (!m.fell || was)) ? 0 : (S[id] ? 1 : 2.4) * (p ? 2.6 : 1) * (id === m.prev ? 0.6 : 1) * (id === 'hrAfter' ? 0.8 : 1)]; });
  let r = F.rng() * L.reduce((s, q) => s + q[1], 0), id = 'hrBeats'; for (const [k, w] of L) { if (w <= 0) continue; id = k; r -= w; if (r < 0) break; } m.n++; m.prev = m.last; m.last = id; S[id] = 1; return id;
};
for (const id of ['hrFall'].concat(HR_PETALS)) for (const n of ['haru', 'haruAct']) if (FIGHTS[n]) FIGHTS[n + id.slice(2)] = Object.assign({}, FIGHTS[n], { hrTry: id });
{
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0(def, o), u = F.units.find(hrIs); if (u && (HR_PETALS.includes(def.hrTry) || def.hrPart > 1)) u.hrFell = u.mem.fell = def.hrPart > 1 ? false : true; if (u && def.hrPart > 1) u.hp = Math.round(u.hpMax * HR_AT); return F; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {          // (one press for everybody)
    const r = fr0(F, a, b); if (!a.hr || !hrIs(a.actor) || a.done || !b.def.crash) return r; const n = a.blows[a.bi]; if (n && n.def.crash && !n.grade && Math.abs(n.L - b.L) < 1e-6) { const no = fxHelpless(n.tgt); n.pressT = no ? null : b.pressT; n.d = b.d; n.key = no ? null : b.key; n.grade = no ? 'miss' : b.grade; } return r;
  };
  const en0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = en0.apply(this, arguments); if (a && a.id === 'hrFall') a.actor.hrFell = true; return r; };
}
