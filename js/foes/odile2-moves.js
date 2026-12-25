'use strict';
// ODILE, THE SECOND HALF (plan 82 section 3.3): on her own threads (data and engine only). Drawn in odile2.js, effects in odile2-fx.js.
// The puppet's in pieces. She looks at it, lets her sleeves down, takes the clock hand out of her hair and steps off the bar, and stops a hand's width above the stage. There's one on the end of the
// threads again, and it's her.
//
//   odlCut     WITHOUT IT                    (half) off the bar
//   odlCradle  Cat's Cradle                  a loop of thread from hand to hand, and it closes on somebody (3, wild)
//   odlFlown   Flown In                      she swings through the row on a long thread, one way, the other way, and straight down (4, wild)
//   odlEncore  Encore                        whatever one of you did last, she has somebody do it again (as many as it had, up to 4)
//   odlTrap    Trapdoor                      a square of light round your feet. She's under there already (1)
//   odlLine2   Your Line                     three threads, the same as before
//   odlUlt     THE WHOLE TOWN ON STRINGS     (once, at 15%) masts for bones, hatch covers for hands, and then the houses (10)
const ODL2_BT = {
  odlCradle: [[0.7, 1.25, 1.75], [0.7, 1.15, 1.95], [0.7, 1.45, 2.2]], odlFlown: [[0.8, 1.4, 1.9, 2.7], [0.8, 1.3, 2.0, 2.45], [0.8, 1.5, 2.3, 2.8]], odlEncore: [0, 0.35], odlTrap: [1.3, 1.9, 0.95],
  odlUlt: [[0.72, 0.62, 1.16, 1.62, 0.66, 1.9, 1.04, 1.95, 1.36], [0.56, 0.82, 1.1, 1.62, 0.72, 1.82, 0.94, 2.1, 1.28], [0.86, 0.52, 1.2, 1.62, 0.6, 2.0, 1.12, 1.84, 1.46]],
};
const ODL_HOV_ = 9, ODL2_R = { cut: 40, up: 17 }, odlMv2 = (name, prep, more) => Object.assign(odlMv(name, prep === odlCutPlan ? prep : function (F, a) { odlForce(F, a.actor); return prep.apply(this, arguments); }, more), { who: 'odile', camTall: (more && more.camTall) || 200 }), odlHome2 = o => Object.assign({ at: 0.5, dur: 0.62, fly: true, hop: 44 }, o || {});

// ---- half: she comes down
const ODL_CT = { look: 0.5, open: 1.7, slv: 2.3, pin: 3.0, step: 3.84, drop: 4.0, stop: 4.42, up: 5.1, end: 6.3 };
function odlCutPlan(F, a) {
  const u = a.actor, q = ODL_CT; a.sf = { P: [[q.stop, u.x, 0], [q.stop + 0.1, u.x, 0], [q.up - 0.1, u.x - 8, 0], [q.end - 0.5, u.x, 0]], fl: [[0, 1]], od: Object.assign({ m: 'cut' }, q), home: { at: 99, dur: 1 } };
  jgLead(a, (a.sf.K = [[0.01, 'sit', 0], [q.look - 0.3, 'sit', 0], [q.look, 'cuL', 0.3], [q.open, 'cuL', 0], [q.open + 0.24, 'cuO', 0.2], [q.slv - 0.06, 'cuO', 0], [q.slv + 0.1, 'cuS', 0.12, 'in'], [q.pin - 0.1, 'cuS', 0.0], [q.pin + 0.08, 'cuP', 0.16], [q.pin + 0.34, 'cuP', 0], [q.pin + 0.46, 'cuQ', 0.1, 'out'], [q.step, 'cuE', 0.26], [q.drop + 0.04, 'cuF', 0.1, 'in'], [q.stop - 0.02, 'cuF', 0], [q.stop + 0.03, 'cuJ', 0.05, 'in'], [q.stop + 0.24, 'cuH', 0.18, 'out'], [q.up - 0.08, 'cuH', 0], [q.up, 'cuR', 0.07, 'in'], [q.end - 0.6, 'cuR', 0], [q.end - 0.3, 'idle', 0.26]])); a.move = Object.assign({}, a.move, { end: q.end });
}
// a loop from one hand to the other. She goes past them with it, and it shuts
function odlCradlePlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), T = jgBeat(F, a, ODL2_BT.odlCradle).map(t => t + 0.72), R = sfkRow(F), X0 = Math.min(u.x - 6, R.x1 + 128), y0 = R.cy - u.y - 4, K = [[0.24, 'ccA', 0.2], [0.44, 'ccA', 0], [0.56, 'ccB', 0.1, 'out'], [0.72, 'ccA', 0.12], [0.86, 'ccB', 0.1, 'out']], P = [[0.1, u.x, 0], [0.62, X0, y0, 'out', 22], [0.9, X0 + 6, y0, null, 26]], fl = [[0, 1]]; let d = 1, px = X0 + 6;
  T.forEach((t, i) => {
    const g = W[i], gy = sfkGy(a, g, 1); if (i) d = px > g.x ? 1 : -1; const s = i ? T[i - 1] + 0.14 : 0.96; if (i) { K.push([s + 0.1, 'ccA', 0.1]); fl.push([Math.max(s, t - 0.34), d > 0 ? 1 : 0]); }
    P.push([Math.max(s + 0.04, t - 0.2), g.x + d * 78, gy, 'out', 6], [t - 0.07, g.x + d * 72, gy, null, 8], [t - 0.012, g.x + d * 25, gy, 'in', -31], [t + 0.04, g.x + d * 21, gy, 'out', -31], [t + 0.17, g.x - d * 34, gy + 4, 'out', -10]); K.push([t - 0.16, 'ccB', 0.1, 'out'], [t - 0.06, 'ccP', 0.09], [t - 0.01, 'ccX', 0.05, 'in'], [t + 0.14, 'ccX', 0]); px = g.x - d * 34;
  });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: i === 2 ? 11 : 8, str: i === 2 ? 0.92 : 0.68, big: true, odlW: i })), { P, fl, od: { m: 'cradle', T, W }, home: odlHome2() }); stvStay(a);
}
// one long thread and all of the dark over the stage to swing in. Whichever side she went out of, that's the side she comes back from, unless it's straight down
function odlFlownPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 4), T = jgBeat(F, a, ODL2_BT.odlFlown).map(t => t + 0.86), dn = 1 + Math.floor(F.rng() * 3), K = [[0.18, 'flW', 0.16], [0.3, 'flP', 0.1, 'out']], P = [[0.22, u.x, 0], [0.32, u.x + 8, 0, 'out', 4]], fl = [[0, 1]], over = W.map((_, i) => i === dn); let d = -1, x = u.x + 8;
  T.forEach((t, i) => {
    const g = W[i], gy = sfkGy(a, g, 1), s = i ? T[i - 1] : 0.34;
    if (over[i]) {          // up over their head, a stop, and down
      const m = i ? lerp(s + 0.1, t, 0.5) : 0.66; P.push([m, g.x + 6, gy, 'out', 176], [t - 0.17, g.x + 5, gy, null, 182], [t, g.x + 12, gy, 'in', 12], [t + 0.1, g.x + 13, gy, 'out', 8]); K.push([m, 'flT', 0.14, 'out'], [t - 0.14, 'flD', 0.1], [t, 'flX', 0.06, 'in'], [t + 0.1, 'flX', 0]); fl.push([m - 0.04, 1]); d = d; x = g.x + 14; return;
    }
    if (i) d = i && over[i - 1] ? (W[i].x < 226 ? 1 : -1) : -d; const X = g.x - d * ODL2_R.cut, out = clamp(g.x - d * 178, 26, 612), far = Math.abs(out - X), m = i ? s + 0.14 + (t - s - 0.14) * 0.46 : 0.68; fl.push([m - 0.03, d < 0 ? 1 : 0]);
    P.push([m, out, gy * 0.6, 'out', 104 * clamp(far / 140, 0.5, 1)], [t - 0.07, lerp(out, X, 0.62), gy, 'in', -6], [t, X, gy, 'lin', -27], [t + 0.05, g.x + d * 8, gy + 5, 'lin', -27], [t + 0.14, g.x + d * 62, gy + 5, 'out', 2]); K.push([m, 'flA', 0.14, 'out'], [t - 0.08, 'flP2', 0.12], [t, 'flS', 0.05, 'in'], [t + 0.13, 'flS', 0]); x = g.x + d * 62;
  });
  void x; sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: i === 3 ? 11 : 7, str: i === 3 ? 0.84 : 0.56, big: true, odlF: over[i] ? 'down' : 'by' })), { P, fl, od: { m: 'flown', T, W, over }, home: odlHome2() }); stvStay(a);
}
// the last thing one of you did, by somebody made of threads. If it was too long, or was never seen, it's their own plain attack
function odlEncorePlan(F, a) {
  const u = a.actor, w = jgBeat(F, a, ODL2_BT.odlEncore), S = F.odlSaw && F.units.some(h => h.id === F.odlSaw.uid) ? F.odlSaw : null, h = S ? F.units.find(q => q.id === S.uid) : F.living('hero')[0], ok = S && S.T.length && S.T[S.T.length - 1] < 3.6, M = ODL_ACT[h.kind] || ODL_ANY; let t = ok ? S.T.slice() : M.t.slice();
  { const L = [t[0]]; for (const q of t) if (q - L[L.length - 1] > 0.33) L.push(q); while (L.length > 4) L.splice(1 + Math.floor((L.length - 1) / 2), 1); t = L; }
  const row = F.living('hero').filter(q => q !== h), g = row.length ? (row.includes(a.want) ? a.want : row[0]) : F.living('hero')[0], go = 1.05 + w, T0 = go + clamp(t[0], 0.5, 1.25), T = t.map(q => T0 + q - t[0]), n = T.length, sum = n === 1 ? 1.45 : n === 2 ? 1.7 : 2.0, K = [[0.2, 'plA', 0.16], [0.62, 'plA', 0], [0.7, 'plB', 0.07, 'in'], [go - 0.06, 'plB', 0]], end = T[n - 1];
  T.forEach((q, i) => K.push([q - Math.min(0.2, i ? (q - T[i - 1]) * 0.5 : 0.2), i & 1 ? 'plB' : 'plA', 0.1], [q, i & 1 ? 'plA' : 'plB', 0.05, 'in'])); a.target = g; const far = ok ? !!(S.a.move.ranged || S.a.move.kind === 'cast') : M.r > 100;
  sfkSet(F, a, K, T.map((q, i) => sfkB(a, q, g, { wt: 6 + (i === n - 1 ? 4 : 0), str: Math.round(sum * (i === n - 1 ? (n > 1 ? 1.3 : 1) : 1) / (n + (n > 1 ? 0.3 : 0)) * 100) / 100, big: i === n - 1, odlE: i })), { P: [[0.2, u.x, 0], [0.62, u.x + 12, -8, 'out', 20], [end, u.x + 12, -8, null, 20]], fl: [[0, 1]], od: { m: 'encore', h: h.id, g: g.id, kind: h.kind, id: ok ? S.id : M.id, saw: ok ? S.a : null, go, T, t0: t[0], r: far ? 148 : 42, far, end }, home: odlHome2({ at: 0.6, dur: 0.4, hop: 6 }) }); stvStay(a);
}
// down through the boards, and up through somebody else's
function odlTrapPlan(F, a) {
  const u = a.actor, g = sfkOne(a), T = 0.98 + jgBeat(F, a, ODL2_BT.odlTrap), gy = sfkGy(a, g, 2), fall = T - 0.62, K = [[0.16, 'tpA', 0.14], [0.4, 'tpA', 0], [0.52, 'tpD', 0.08, 'in'], [T - 0.1, 'tpU', 0], [T, 'tpU', 0], [T + 0.12, 'tpV', 0.1, 'out'], [T + 0.42, 'tpV', 0]];
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 15, str: 1.7, big: true, odlD: true })], { P: [[0.3, u.x, 0, null, 0], [0.42, u.x, 0, 'out', 16], [0.66, u.x, 0, 'in', -130], [0.7, g.x + ODL2_R.up, gy, 'lin', -130], [T - 0.1, g.x + ODL2_R.up, gy, null, -120], [T, g.x + ODL2_R.up, gy, 'in', 4], [T + 0.13, g.x + ODL2_R.up + 2, gy, 'out', 66], [T + 0.44, g.x + ODL2_R.up + 8, gy, null, 74]], fl: [[0, 1]], hid: [[0.64, T - 0.12]], od: { m: 'trap', T, fall, h: g.id, x0: u.x, y0: u.y },
    carry: (h, s, w, A) => {          // (they go in up to the waist, and out again)
      if (h !== g || h.down) return null; const b = A.blows[0], q = b.grade ? s - T : -1; if (s < fall) return s > 0.98 ? { dx: 0, up: 0, dy: 0 } : null; const inn = s < fall + 0.12 ? Math.pow((s - fall) / 0.12, 2) : 1; if (q < 0) return { dx: 0, up: -34 * inn + (s > T ? 0 : 1.6 * Math.sin((s - fall) * 24) * Math.max(0, 1 - (s - fall) / 0.3)) };
      if (b.grade === 'clean') { const k = clamp(q / 0.34, 0, 1); return k >= 1 ? null : { dx: -26 * smooth(k), up: -34 * (1 - k) + 44 * Math.sin(Math.PI * k) }; } const k = clamp(q / 0.66, 0, 1); return k >= 1 ? null : { dx: -18 * k, up: -34 * Math.max(0, 1 - k * 5) + 74 * Math.sin(Math.PI * Math.pow(k, 0.8)), roll: 30 * Math.sin(Math.PI * k), piv: 30 };
    }, home: odlHome2({ at: 0.6, hop: 20 }) }); stvStay(a);
}
// ---- THE WHOLE TOWN ON STRINGS. The times: dn the curtain falls, kn somebody knocks, op it goes up and there's the town, arm her arms go out, rope every rope, sail the sails, knee, feet. Then she does it and the giant does it after her:
// T0 flat, T1 it drags, T2 it shuts, T3 it leans on the stage and the stage tips, she runs down its arm and T4, T5 goes through two of us, T6 a street of houses on one line, T7 the same street on its way back, T8 she lets go of the houses, T9 and there's nothing holding the giant up either
const ODL_UT = { up: 0.4, dn: 0.7, kn: 1.62, op: 2.3, arm: 2.7, rope: 3.0, sail: 3.7, knee: 4.3, feet: 5.05, T: 6.15 };
function odlUltPlan(F, a) {
  const u = a.actor, R = sfkRow(F), q = ODL_UT, G = jgBeat(F, a, ODL2_BT.odlUlt), W = foeWild(R.H, 5, F.rng), T = [q.T]; for (const g of G) T.push(T[T.length - 1] + g);
  const N = R.H.length, A = W[3], B = W[4], ya = sfkGy(a, A, 1), yb = sfkGy(a, B, 1), hx = clamp(R.cx + 10, 180, 250), tc = T[8] - 0.42, r0 = T[3] + 0.34, up = (Y, dy = -10) => u.y + dy - ODL_HOV_ - Y;          // up: how high she has to be for her feet to be at Y
  const K = [[0.2, 'uA', 0.18], [q.dn, 'uA', 0], [q.dn + 0.12, 'uB', 0.1, 'in'], [q.arm - 0.1, 'uB', 0], [q.arm + 0.04, 'uC', 0.12, 'in'], [q.sail, 'uC', 0], [q.knee - 0.2, 'uD', 0.3], [q.knee, 'uE', 0.08, 'in'], [q.feet - 0.2, 'uD', 0.22], [q.feet, 'uE', 0.1, 'in'], [T[0] - 0.5, 'uF', 0.24], [T[0] - 0.08, 'uF', 0], [T[0], 'uG', 0.07, 'in'], [T[1] - 0.22, 'uG', 0], [T[1] - 0.1, 'uK', 0.1], [T[1], 'uH', 0.1, 'in'], [T[2] - 0.2, 'uF', 0.14], [T[2], 'uI', 0.06, 'in'], [T[2] + 0.2, 'uI', 0]], P = [[0.2, u.x, 0], [0.4, u.x - 22, -10, 'out', 6], [q.arm, u.x - 22, -10, null, 6], [q.knee, u.x - 28, -10, null, 26], [q.feet + 0.1, 452, -10, null, 58]], fl = [[0, 1]];
  // she hangs in front of it and it does whatever she does
  P.push([T[0] - 0.4, 458, -10, 'out', 78], [T[0] - 0.09, 462, -10, null, 86], [T[0], 426, -10, 'in', 34], [T[0] + 0.18, 420, -10, 'out', 42], [T[1] - 0.12, 400, -10, null, 54], [T[1], 452, -10, 'in', 46], [T[1] + 0.16, 468, -10, 'out', 60], [T[2] - 0.12, 444, -10, 'out', 86], [T[2], 420, -10, 'in', 48], [T[2] + 0.22, 414, -10, 'out', 58]);
  // up onto its shoulder, and it leans on the stage with both hands
  P.push([T[2] + 0.5, 352, -10, 'out', up(46)], [T[3] - 0.44, 292, -10, 'in', up(86)], [T[3] - 0.22, 292, -10, null, up(86)], [T[3] - 0.1, 291, -10, 'out', up(62)], [T[3], 290, -10, 'in', up(124)], [r0, 290, -10, null, up(123)]); K.push([T[2] + 0.34, 'flT', 0.12, 'out'], [T[3] - 0.44, 'cuJ', 0.1, 'in'], [T[3] - 0.2, 'cuJ', 0], [T[3] - 0.1, 'uE', 0.09, 'out'], [T[3], 'cuJ', 0.07, 'in'], [r0 - 0.06, 'cuJ', 0]);
  // down its arm: along the top of it, over the wheel it has for an elbow, and the rest of the way on her heels
  for (let i = 0; i < 4; i++) K.push([r0 + 0.03 + 0.085 * i, i & 1 ? 'rnB' : 'rnA', 0.08]); K.push([r0 + 0.45, 'hpJ', 0.09, 'out'], [r0 + 0.57, 'slD', 0.09], [r0 + 0.8, 'slD', 0], [r0 + 0.92, 'uB', 0.07], [r0 + 1.0, 'flA', 0.08, 'out']); P.push([r0 + 0.36, 200, -10, 'lin', up(106)], [r0 + 0.47, 170, -10, 'out', up(77)], [r0 + 0.58, 142, -10, 'in', up(108)], [r0 + 0.88, 84, -10, 'lin', up(148)]);
  // off the back of its hand, head over heels, and through the first of them from behind; the other one on the way back
  const X0 = Math.min(A.x - 74, 110); P.push([T[4] - 0.2, X0, ya, 'out', up(84, ya)], [T[4] - 0.05, A.x - 62, ya, 'in', 20], [T[4], A.x - ODL2_R.cut, ya, 'lin', 6], [T[4] + 0.13, A.x + 54, ya + 4, 'out', 22]); fl.push([r0 + 0.94, 0]); K.push([T[4] - 0.08, 'flP2', 0.1], [T[4], 'flS', 0.05, 'in'], [T[4] + 0.14, 'flS', 0]); const rl = [[r0 + 0.9, 0], [T[4] - 0.08, 360], [T[4] - 0.07, 0]];
  const m = lerp(T[4] + 0.13, T[5], 0.5), xm = Math.max(A.x + 60, B.x + 96); fl.push([m - 0.04, 1]); P.push([m, xm, lerp(ya, yb, 0.5), 'out', 92], [T[5] - 0.05, B.x + 62, yb, 'in', 18], [T[5], B.x + ODL2_R.cut, yb, 'lin', 6], [T[5] + 0.13, B.x - 58, yb + 4, 'out', 26]); K.push([m, 'flA', 0.12, 'out'], [T[5] - 0.07, 'flP2', 0.1], [T[5], 'flS', 0.05, 'in'], [T[5] + 0.14, 'flS', 0]);
  // up in the middle of it all, a hand of the giant's on either side of her. What her arms do, the street does
  const xc = 326, mm = (T[6] + T[7]) / 2; P.push([T[5] + 0.52, 96, -10, 'out', up(120)], [T[5] + 1.0, xc - 26, -10, null, up(158)], [T[6] - 0.7, xc + 10, -10, 'out', up(148)], [T[6] - 0.08, xc - 8, -10, 'in', up(166)], [mm, xc - 34, -10, 'out', up(152)], [T[7] - 0.06, xc + 2, -10, 'in', up(168)], [T[7] + 0.42, xc + 26, -10, 'out', up(150)], [tc - 0.6, xc, -10, null, up(136)], [tc, xc, -10, null, up(132)], [tc + 0.1, xc, -10, 'out', up(126)], [T[8] + 0.12, xc + 24, -10, 'in', up(196)], [T[8] + 0.95, u.x - 18, -10, null, 30]); fl.push([T[5] + 0.4, 0], [T[5] + 0.94, 1]);
  K.push([T[5] + 0.4, 'flT', 0.14, 'out'], [T[5] + 0.62, 'uD', 0.16], [T[5] + 1.12, 'uE', 0.3, 'out'], [T[6] - 0.66, 'uK', 0.2], [T[6] - 0.04, 'uG', 0.34, 'in'], [mm, 'uH', 0.3, 'out'], [T[7] - 0.02, 'uK', 0.34, 'in'], [T[7] + 0.4, 'uC', 0.26, 'out'], [tc - 0.7, 'uE', 0.4], [tc - 0.03, 'uE', 0], [tc + 0.03, 'uZ', 0.06, 'in'], [T[8] + 0.16, 'uZ', 0], [T[8] + 0.36, 'flT', 0.18, 'out'], [T[8] + 0.9, 'cuR', 0.2], [T[9] - 0.05, 'cuR', 0], [T[9] + 0.05, 'cuF', 0.09, 'in']);
  const all = (t, def, one, more) => rfeAll(F, a, t, Object.assign({ str: N > 1 ? more : one }, def)), L = [0, 1, 2].map(i => sfkB(a, T[i], W[i], { wt: 10, str: 0.58, big: true, odlG: i })).concat(all(T[3], { wt: 8, odlT: true }, 0.4, 0.26), [sfkB(a, T[4], A, { wt: 8, str: 0.54, big: true, odlF: 'by' }), sfkB(a, T[5], B, { wt: 8, str: 0.54, big: true, odlF: 'by' })], all(T[6], { wt: 9, odlC: -1 }, 0.34, 0.24), all(T[7], { wt: 9, odlC: 1 }, 0.34, 0.24), all(T[8], { wt: 10, odlH: true }, 0.46, 0.36), all(T[9], { wt: 16, odlZ: true }, 0.9, 0.68));
  const tip = s => { const k = s - (T[3] - 0.5), e = r0 + 0.96; return k <= 0 || s > e + 0.5 ? 0 : k < 0.5 ? smooth(k / 0.5) : 1 - smooth(clamp((s - e) / 0.5, 0, 1)); };          // (the stage, picked up by one side, for as long as she's on the arm)
  sfkSet(F, a, K, L, { P, fl, rlK: rl, od: { m: 'ult', T, W: W.slice(0, 3), q, tip, r0, tc, hx, tG: T[9] - 0.36, R: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy, yb: Math.max(...R.H.map(h => h.y)) } }, carry: (h, s) => { let dx = -30 * tip(s), dz = 0; for (const [t, d] of [[T[6], -1], [T[7], 1]]) { const k = (s - t) / 0.6; if (k > 0 && k < 1) { dx += d * 24 * Math.sin(Math.PI * Math.pow(k, 0.6)); dz += 9 * Math.sin(Math.PI * Math.min(1, k * 1.5)); } } return dx || dz ? { dx, up: dz } : null; }, home: odlHome2({ at: 1.9, dur: 0.8 }) }); stvStay(a);
}
Object.assign(MOVES, {
  odlCut: { name: 'WITHOUT IT', who: 'odile', ranged: true, bare: true, hint: 'She comes down', delay: 0.6, prep: odlCutPlan, lead: [], blows: [], tail: [], end: ODL_CT.end },
  odlCradle: Object.assign(odlMv2('Cat\'s Cradle', odlCradlePlan, { delay: 1.05, tail: [[0.34, 'ccX', 0], [0.6, 'ccA', 0.2], [1.16, 'idle', 0.26]], end: 1.2 }), RFE_ROW),
  odlFlown: Object.assign(odlMv2('Flown In', odlFlownPlan, { delay: 1.1, camTall: 236, tail: [[0.3, 'flA', 0.16], [0.7, 'flT', 0.2], [1.16, 'idle', 0.24]], end: 1.2 }), RFE_ROW),
  odlEncore: odlMv2('Encore', odlEncorePlan, { delay: 1.15, tail: [[0.4, 'plB', 0], [0.7, 'cuH', 0.24], [1.1, 'idle', 0.26]], end: 1.2 }),
  odlTrap: odlMv2('Trapdoor', odlTrapPlan, { delay: 1.15, camTall: 190, tail: [[0.5, 'tpV', 0], [0.76, 'flT', 0.2], [1.2, 'idle', 0.24]], end: 1.25 }),
  odlLine2: odlMv2('Your Line', odlLinePlan, { delay: 1, noCounter: true, tail: [[0.3, 'plB', 0], [0.7, 'idle', 0.26]], end: 1.0 }),
  odlUlt: Object.assign(odlMv2('THE WHOLE TOWN ON STRINGS', odlUltPlan, { delay: 1.5, ult: true, noCounter: true, camTall: 262, tail: [[0.5, 'cuF', 0], [0.86, 'cuH', 0.4], [1.8, 'cuH', 0], [2.1, 'uE', 0.2, 'out'], [2.6, 'flT', 0.14], [2.9, 'idle', 0.24]], end: 3.0 }), RFE_ROW),
});
function odlAi(F, u) {
  const m = u.mem, row = F.living('hero').length; if (!m.cut) { m.cut = true; return sfkSay(u, 'odlCut'); } if (u.hp <= u.hpMax * ODL_LAST && !m.ult) { m.ult = true; return sfkSay(u, 'odlUlt'); }
  if (odlReady(F) && sfkAgo(u, 'odlLine2') > 1) return sfkSay(u, 'odlLine2'); if (!m.first) { m.first = true; return sfkSay(u, 'odlFlown'); }
  return sfkPick(F, u, [['odlCradle', 1.1], ['odlFlown', 1.3], ['odlEncore', F.odlSaw ? 1.2 : 0.5], ['odlTrap', row > 1 ? 1.1 : 0.9]]);
}
Object.assign(KITS.odile, { moves: ['odlCut', 'odlCradle', 'odlFlown', 'odlEncore', 'odlTrap', 'odlLine2', 'odlUlt'], ai: odlAi });
