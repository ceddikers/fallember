'use strict';
// THE PILOT (area 4 act 1's boss, docs/plan/75-area-4-enemies.md 6.1): her moves, her rule, her mind (data and engine only: tools load this without a page).
// Drawn in pilot.js, effects in pilot-fx.js. Her second half, in the fog: pilot2-moves.js. Every name starts with plt. How a move is laid out:
// js/foes/porter-moves.js (twn).
//
// Barefoot, sunburnt, cheerful. She walks boats in over the sand banks. She has a sounding pole twice as long as she is, with a lantern on the end of it.
//
// HER RULE: THE SAFE PATH. She plants a lantern at one of your places (F.plt). Whoever stands there doesn't sink, and the tide goes round them. Two moves
// later the tide comes in (High Water Mark). Whoever is there can be swapped, so you choose who gets it. Then she plants it somewhere else.
//
//   pltPost    This Way           the lantern, over your heads and down at somebody's place. She goes again almost at once
//   pltSound   Sounding           the pole goes down in the sand until it finds the bottom, and comes up under you (1)
//   pltTwain   Mark Twain         the heel of the pole, then the whole length of it (2)
//   pltVault   Vault              over your head, a heel on the way, and the lantern comes round after her (2)
//   pltRound   Round the Pole     she plants it and swings, feet first, one of you after another (3)
//   pltSoft    Soft Patch         two stamps. The sand gives way under you, and the second may get there first (2)
//   pltLight   Follow My Light    the lantern draws a figure in the air, and then the pole follows it, in the same time (4)
//   pltStilt   Stilts             up on the top of the pole, swaying, and down it comes with her on it (1)
//   pltTide    High Water Mark    the sea, for a moment. Everyone but the one by the lantern

const PLT_L = 108, PLT_HALF = 0.58, PLT_LAST = 0.22, PLT_WAIT = 2;          // (the pole's length; how many moves between the lantern and the tide)
const pltIs = u => !!u && u.kind === 'pilot';
const PLT_LT = { wt: 5, str: 0.6 }, PLT_MD = { wt: 7, str: 0.85 }, PLT_HV = { wt: 11, str: 1.35, big: true };
const PLT_BT = {
  pltSound: [[0.5, 0], [1.05, 1], [1.7, 2]], pltTwain: [[1.35, 2.05], [1.35, 2.4], [1.6, 2.2]], pltVault: [0.56, 0.95, 1.35], pltRound: [[0.78, 0.78], [0.72, 1.12], [1.1, 0.74]],
  pltSoft: [[1.75, 2.35], [2.5, 1.9], [2.05, 2.95]], pltLight: [[0.36, 0.36, 0.7], [0.66, 0.34, 0.34], [0.34, 0.62, 0.46]], pltStilt: [1, 2, 3], pltTide: [2.5, 2.95, 3.4],
};
// who the lantern is by: a place on the sand, whoever is standing there
const pltAt = F => { const L = F && F.plt; return L ? F.living('hero').find(h => Math.abs(h.x - L.x) < 3 && Math.abs(h.y - L.y) < 3) || null : null; };
function pltSafe(F, h) { return !!h && h.side === 'hero' && pltAt(F) === h; }

function pltPostPlan(F, a) {
  const L = F.living('hero'), was = F.plt, Q = L.filter(h => !was || Math.abs(h.x - was.x) > 3 || Math.abs(h.y - was.y) > 3), h = (Q.length ? Q : L)[Math.floor(F.rng() * (Q.length || L.length))];
  a.pltSpot = { x: h.x, y: h.y, t: 0.98 }; a.tw = { fl: [[0, 1]], P: [[0, a.actor.x, 0]], home: { at: 0, dur: 0.1 } }; jgLead(a, [[0.22, 'poA', 0.22], [0.42, 'poB', 0.2], [0.52, 'poC', 0.09, 'in'], [0.74, 'poD', 0.18, 'out'], [1.1, 'poD', 0]]);
}
// down it goes, a fathom at a time, until it stops; and the lever comes up
function pltSoundPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [w, n] = jgBeat(F, a, PLT_BT.pltSound), y = twnGy(a, g), X = g.x + 74, T = 1.5 + w, K = [[0.24, 'run', 0.2], [0.72, 'run', 0], [0.9, 'sdA', 0.18], [1.02, 'sdB', 0.1, 'in']];
  for (let i = 0; i <= n; i++) { const t = 1.02 + (i + 1) / (n + 1) * (w + 0.1); K.push([t - 0.1, 'sd' + i + 'r', 0.12], [t, 'sd' + (i + 1), 0.1, 'in']); }
  K.push([T - 0.14, 'sdE' + n, 0.14], [T - 0.07, 'sdE' + n, 0], [T, 'sdH', 0.07, 'in'], [T + 0.14, 'sdF', 0.13, 'out']); a.pltP = { T, n, X, y, g, w };
  twnSet(F, a, { P: [[0.1, u.x, 0], [0.78, X, y, 'walk'], [T - 0.1, X, y], [T, X - 4, y, 'in']], home: { at: 0.56, dur: 0.72, face: 0 } }, K, [twnB(a, T, g, Object.assign({ pk: 'up', pltDeep: n }, PLT_HV, { str: 1.1 + 0.15 * n, wt: 9 + n }))]);
}
function pltTwainPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [A, B] = jgBeat(F, a, PLT_BT.pltTwain), y = twnGy(a, g), X = g.x + 70;
  twnSet(F, a, { P: [[0.1, u.x, 0], [0.8, X + 8, y, 'walk'], [A - 0.1, X + 12, y], [A, X, y, 'in'], [B - 0.3, X + 14, y], [B - 0.1, X + 16, y], [B, X, y, 'in']], home: { at: 0.6, dur: 0.74, face: 0 } },
    [[0.24, 'run', 0.2], [0.7, 'run', 0], [0.94, 'twA', 0.24], [A - 0.08, 'twAb', 0.18], [A, 'twAc', 0.07, 'in'], [A + 0.13, 'twAf', 0.12, 'out'], [B - 0.28, 'twB', Math.min(0.34, B - A - 0.42)], [B - 0.08, 'twBb', 0.18], [B, 'twBc', 0.075, 'in'], [B + 0.13, 'twBf', 0.12, 'out']],
    [twnB(a, A, g, Object.assign({ pk: 'heel' }, PLT_MD)), twnB(a, B, g, Object.assign({ pk: 'lamp', sink: true }, PLT_HV))]);
}
// PV: where the pole goes in, when, when it lets go
function pltVaultPlan(F, a) {
  const u = a.actor, g = twnOnly(a), W = jgBeat(F, a, PLT_BT.pltVault), y = twnGy(a, g), X0 = g.x + 74, t0 = 0.92, A = t0 + 0.42, L = A + 0.46, B = L + W, X1 = g.x - 66;
  a.pltP = { t0, A, L, B, g, X0, foot: { x: X0 - 34, y: g.y + 1 } };
  twnSet(F, a, { after: true, P: [[0.1, u.x, 0], [t0, X0, y, 'walk'], [A - 0.12, g.x + 54, y, 'out', 20], [A, g.x + 24, y + 6, 'in', 0], [A + 0.17, g.x + 2, y - 2, 'out', 72], [L, X1, y - 3, 'in', 0], [B - 0.1, X1 - 7, y - 3], [B, X1 + 3, y - 1, 'in'], [B + 0.46, X1, y - 2], [B + 0.62, X1 + 8, y - 2], [B + 1.02, g.x + 80, y, null, 0, 66]], fl: [[0, 1], [L - 0.16, 0], [B + 0.6, 0], [B + 1.0, 0]], home: { at: 1.04, dur: 0.6, face: 0 } },
    [[0.24, 'run', 0.2], [t0 - 0.14, 'run', 0], [t0, 'vaP', 0.14], [A - 0.12, 'vaU', 0.26, 'out'], [A, 'vaK', 0.07, 'in'], [A + 0.16, 'vaO', 0.14, 'out'], [L - 0.04, 'vaD', 0.2], [L + 0.08, 'vaL', 0.08, 'in'], [L + 0.09, 'vaL0', 0], [B - 0.3, 'vaW', Math.min(0.3, W - 0.34)], [B - 0.08, 'vaWb', 0.18], [B, 'vaS', 0.075, 'in'], [B + 0.14, 'vaSf', 0.13, 'out']],
    [twnB(a, A, g, Object.assign({ pk: 'foot' }, PLT_LT, { str: 0.7 })), twnB(a, B, g, Object.assign({ pk: 'round' }, PLT_HV))]);
}
function pltRoundPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), [g1, g2] = jgBeat(F, a, PLT_BT.pltRound), T = [1.5, 1.5 + g1, 1.5 + g1 + g2], Q = W.map(h => ({ x: h.x + 92, y: h.y - 2 })), up = 0.92, P = [[0.1, u.x, 0], [up - 0.08, Q[0].x + 22, Q[0].y - u.y, 'walk']], K = [[0.24, 'run', 0.2], [up - 0.2, 'run', 0], [up, 'swP', 0.16]], fl = [[0, 1]];
  T.forEach((t, i) => {
    const h = W[i], X = Q[i].x - 50, y = twnGy(a, h, 1), m = i ? (T[i - 1] + t) / 2 + 0.02 : up + 0.26; P.push([m, Q[i].x + 8, Q[i].y - u.y - 5, null, 16], [t - 0.1, Q[i].x - 34, y - 3, null, 17], [t, X, y, 'in', 6], [t + 0.15, X - 4, y + 3, 'out', 7]);
    K.push([m, 'swT', i ? 0.16 : 0.2], [t - 0.09, 'swA', 0.12], [t, 'swK', 0.07, 'in'], [t + 0.13, 'swF', 0.12, 'out']);
  });
  a.pltP = { T, Q, W, up, end: T[2] + 0.34 }; P.push([T[2] + 0.34, Q[2].x + 4, Q[2].y - u.y, null, 8]);
  twnSet(F, a, { after: true, P, fl, home: { at: 0.4, dur: 0.66, hop: 44 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ pk: 'swing' }, i === 2 ? PLT_HV : PLT_MD, i === 2 ? { str: 1.05 } : {}))));
}
function pltSoftPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [A, B] = jgBeat(F, a, PLT_BT.pltSoft), s = [0.84, 1.3], X = u.x - 24; a.pltP = { W, s, T: [A, B] };
  const L = [twnB(a, A, W[0], Object.assign({ pk: 'pit', far: true, sink: true, pltN: 0 }, PLT_MD, { str: 1 })), twnB(a, B, W[1], Object.assign({ pk: 'pit', far: true, sink: true, pltN: 1 }, PLT_MD, { str: 1 }))];
  twnSet(F, a, { P: [[0.08, u.x, 0], [0.4, X, 2, 'walk']], home: { at: 0.3, dur: 0.4 } }, [[0.34, 'soA', 0.26], [s[0] - 0.12, 'soB', 0.3], [s[0], 'soC', 0.08, 'in'], [s[0] + 0.14, 'soD', 0.1, 'out'], [s[1] - 0.1, 'soB2', 0.18], [s[1], 'soC2', 0.08, 'in'], [s[1] + 0.16, 'soD2', 0.12, 'out'], [Math.min(A, B) - 0.05, 'soE', 0.24]], L);
}
// the figure: shown once in the air, then done again on you
const PLT_FIG = ['f1', 'f2', 'f3', 'f4'];
function pltLightPlan(F, a) {
  const u = a.actor, g = twnOnly(a), G = jgBeat(F, a, PLT_BT.pltLight), y = twnGy(a, g), X = g.x + 66, s0 = 1.02, S = [s0, s0 + G[0], s0 + G[0] + G[1], s0 + G[0] + G[1] + G[2]], d = S[3] - s0 + 0.86, T = S.map(s => s + d), K = [[0.24, 'run', 0.2], [0.7, 'run', 0], [0.86, 'f0', 0.16]];
  S.forEach((s, i) => K.push([s, PLT_FIG[i] + 's', i ? Math.min(0.3, S[i] - S[i - 1] - 0.03) : 0.15])); K.push([S[3] + 0.4, 'f0', 0.3]);
  T.forEach((t, i) => { const q = i ? Math.min(0.17, t - T[i - 1] - 0.18) : 0.2; K.push([t - 0.075, PLT_FIG[i] + 'a', q], [t, PLT_FIG[i] + 'c', 0.065, 'in'], [t + 0.1, PLT_FIG[i] + 'f', 0.09, 'out']); }); a.pltP = { S, T, g };
  const P = [[0.1, u.x, 0], [0.8, X + 20, y, 'walk'], [T[0] - 0.2, X + 20, y], [T[0], X, y, 'in']]; T.slice(1).forEach((t, i) => P.push([t - 0.1, X + 7, y], [t, X - (i === 2 ? 4 : 1), y, 'in']));
  twnSet(F, a, { P, home: { at: 0.56, dur: 0.72, face: 0 } }, K, T.map((t, i) => twnB(a, t, g, Object.assign({ pk: 'fig', pltN: i }, i === 3 ? PLT_HV : PLT_LT, i === 3 ? { str: 0.95 } : {}))));
}
// up on top of it, swaying; it goes over on one of the times it leans your way
const PLT_SWAY = 0.62, PLT_TOP = 98;
function pltStiltPlan(F, a) {
  const u = a.actor, g = twnOnly(a), n = jgBeat(F, a, PLT_BT.pltStilt), y = twnGy(a, g), Q = { x: g.x + PLT_TOP - 4, y: g.y + 1 }, up = 0.98, top = up + 0.44, go = top + 0.2 + n * PLT_SWAY, T = go + 0.5, P = [[0.1, u.x, 0], [up, Q.x + 16, y, 'walk'], [top, Q.x, y, 'out', PLT_TOP]], K = [[0.24, 'run', 0.2], [up - 0.14, 'run', 0], [up, 'swP', 0.12], [up + 0.18, 'stC', 0.16], [top, 'stU', 0.18]];
  const at = (t, a0) => { const r = a0 * D2R; P.push([t, Q.x - PLT_TOP * Math.sin(r), y, 'lin', PLT_TOP * Math.cos(r)]); }; let t = top; const lean = s => 9 * Math.sin((s - top - 0.1) / PLT_SWAY * TAU) * clamp((s - top) / 0.3, 0, 1);
  for (t = top + 0.08; t < go; t += 0.08) at(t, lean(t)); for (let i = 0; i <= 10; i++) { const k = i / 10; at(go + k * (T - go), 82 * Math.pow(k, 2.1)); }
  for (let i = 0; i < n; i++) K.push([top + 0.1 + i * PLT_SWAY + 0.16, 'stF', 0.22], [top + 0.1 + i * PLT_SWAY + 0.47, 'stB', 0.24]); K.push([go + 0.12, 'stF', 0.16], [T - 0.1, 'stD', 0.22], [T, 'stS', 0.07, 'in'], [T + 0.14, 'stG', 0.12, 'out']); a.pltP = { Q, up, top, go, T, n, g, lean };
  P.push([T + 0.14, g.x + 2, y, null, 14], [T + 0.52, g.x + 88, y, null, 0, 44]); twnSet(F, a, { after: true, P, fl: [[0, 1]], home: { at: 0.62, dur: 0.6, face: 0 } }, K, [twnB(a, T, g, Object.assign({ pk: 'fall', sink: true }, PLT_HV, { str: 1.75, wt: 13 }))]);
}
// HIGH WATER MARK. up: when it has come as far as the party and stands up; T: when it breaks
function pltTidePlan(F, a) {
  const u = a.actor, A = twnAll(F, a), L = A.filter(h => !pltSafe(F, h)), H = L.length ? L : A, T = jgBeat(F, a, PLT_BT.pltTide), x1 = Math.max(...A.map(h => h.x)), gap = 0.36 + 0.3 * F.rng(); a.pltP = { T, H, x1, gap, end: T + (H.length - 1) * gap, spot: F.plt ? { x: F.plt.x, y: F.plt.y } : null }; if (!L.length) a.pltAll = true;
  const E = a.pltP.end; twnSet(F, a, { after: true, P: [[0.1, u.x, 0], [0.5, u.x + 26, 6, 'walk'], [1.2, u.x + 26, 6], [1.56, x1 + 172, 3, null, 74, 40], [T - 0.3, x1 + 118, 2, 'lin', 86], [T, x1 + 24, 2, 'in', 60], [E + 0.18, -60, 2, 'lin', 40], [E + 0.7, -60, 4], [E + 1.7, u.x - 8, 2, null, 16], [E + 1.95, u.x, 0, null, 0, 14]], fl: [[0, 1], [E + 0.6, 0], [E + 1.76, 1]], home: { at: 9, dur: 0.1 } },
    [[0.36, 'run', 0.2], [0.56, 'tdA', 0.18], [0.84, 'tdB', 0.22], [0.94, 'tdC', 0.09, 'in'], [1.2, 'tdD', 0.2], [1.34, 'tdJ', 0.12], [1.56, 'tdR', 0.18], [T - 0.34, 'tdRb', T - 1.96 > 0.1 ? 0.3 : 0.1], [T, 'tdS', 0.2, 'in']], H.map((h, i) => twnB(a, T + i * gap, h, Object.assign({ pk: 'tide', far: true, el: 'water' }, PLT_HV, { str: H.length > 1 ? 1.7 : 2, wt: 13, sink: i === H.length - 1 }))));
}

const PLT_ONE = [Object.assign({ at: 1.5, input: 'guard', keys: [] }, PLT_HV)], pltBare = n => Array.from({ length: n }, (_, i) => Object.assign({ at: 1.5 + i * 0.5, input: 'guard', keys: [] }, i === n - 1 ? PLT_HV : PLT_MD)), pltTail = (n, t = 0.36) => [[t, n, 0], [t + 0.22, 'runH', 0.2], [t + 0.82, 'runH', 0], [t + 1.08, 'idle', 0.26]];
Object.assign(MOVES, {
  pltPost: { name: 'This Way', who: 'pilot', hint: 'The fighter by the lantern cannot sink, and the tide goes around them', ranged: true, bare: true, delay: 0.3, prep: pltPostPlan, lead: [], blows: [], tail: [], end: 1.5 },
  pltSound: { name: 'Sounding', who: 'pilot', ranged: true, delay: 1, prep: pltSoundPlan, lead: [], blows: PLT_ONE, tail: pltTail('sdF'), end: 1.5, camTall: 100 },
  pltTwain: { name: 'Mark Twain', who: 'pilot', ranged: true, delay: 1.05, prep: pltTwainPlan, lead: [], blows: pltBare(2), tail: pltTail('twBf'), end: 1.5, camTall: 110 },
  pltVault: { name: 'Vault', who: 'pilot', ranged: true, delay: 1.1, prep: pltVaultPlan, lead: [], blows: pltBare(2), tail: [[0.44, 'vaSf', 0], [0.6, 'hoA', 0.14], [0.8, 'hoB', 0.18], [1.0, 'hoC', 0.18], [1.01, 'hoD', 0], [1.14, 'runH', 0.12], [1.62, 'runH', 0], [1.86, 'idle', 0.24]], end: 1.9, camTall: 130 },
  pltRound: { name: 'Round the Pole', who: 'pilot', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.15, prep: pltRoundPlan, lead: [], blows: pltBare(3), tail: [[0.3, 'swT', 0.16], [0.46, 'hoA', 0.12], [0.72, 'hoB', 0.22], [0.98, 'hoC', 0.22], [0.99, 'hoD', 0], [1.4, 'idle', 0.3]], end: 1.44, camTall: 120 },
  pltSoft: { name: 'Soft Patch', who: 'pilot', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.05, prep: pltSoftPlan, lead: [], blows: pltBare(2), tail: [[0.3, 'soE', 0], [0.7, 'idle', 0.34]], end: 0.8, camTall: 100 },
  pltLight: { name: 'Follow My Light', who: 'pilot', ranged: true, delay: 1.15, prep: pltLightPlan, lead: [], blows: pltBare(4), tail: [[0.34, 'f4f', 0], [0.35, 'f4z', 0], [0.6, 'runH', 0.24], [1.18, 'runH', 0], [1.44, 'idle', 0.26]], end: 1.5, camTall: 120 },
  pltStilt: { name: 'Stilts', who: 'pilot', ranged: true, delay: 1.15, prep: pltStiltPlan, lead: [], blows: PLT_ONE, tail: [[0.18, 'stG', 0], [0.3, 'hoB', 0.12], [0.5, 'hoC', 0.2], [0.51, 'hoD', 0], [0.78, 'runH', 0.2], [1.24, 'runH', 0], [1.48, 'idle', 0.24]], end: 1.52, camTall: 190 },
  pltTide: { name: 'High Water Mark', who: 'pilot', ranged: true, spread: 'row', mix: true, delay: 1.3, prep: pltTidePlan, lead: [], blows: pltBare(2), tail: [[0.3, 'tdS', 0], [0.7, 'tdR', 0.2], [1.62, 'tdR', 0], [1.95, 'vaL0', 0.16], [2.2, 'idle', 0.24]], end: 2.24, camTall: 170 },
});

// ---------------------------------------------------------------- her mind: the lantern, PLT_WAIT moves, the tide, and round again
const pltLeft = u => (u.mem.pltW == null ? 0 : u.mem.pltW);
function pltAi(F, u) {
  const m = u.mem; if (typeof plt2Ai === 'function') { const id = plt2Ai(F, u); if (id) return id; }
  if (m.pltW == null) { m.pltW = PLT_WAIT; return 'pltPost'; }
  if (m.pltW <= 0) { m.pltW = null; return twnDid(u, 'pltTide'); }
  m.pltW--; const row = F.living('hero').length > 1; if (!m.twLast) return twnDid(u, 'pltTwain');
  return twnPick(F, u, [['pltSound', 1], ['pltTwain', 1], ['pltVault', 1.1], ['pltRound', row ? 1.2 : 0.6], ['pltSoft', row ? 1 : 0.5], ['pltLight', 1.1], ['pltStilt', 0.9]].concat(typeof plt2List === 'function' ? plt2List(F, u) : []));
}
KITS.pilot = { name: 'The Pilot', art: 'pilot', boss: true, hp: 30000, stats: { str: 92, mag: 60, def: 26, res: 26, spd: 36 }, stagger: 84, weak: ['storm'], resist: ['water'], immune: ['sleep', 'frozen', 'confused', 'doom'],
  moves: ['pltPost', 'pltSound', 'pltTwain', 'pltVault', 'pltRound', 'pltSoft', 'pltLight', 'pltStilt', 'pltTide'], ai: pltAi,
  onLand(F, a, b, r) { const t = a.target; if (b.def.sink && t && !t.down && r && !r.inTime && !b.sidestep && typeof wsSink === 'function') wsSink(F, t, 1); } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.pilot = { name: 'The Pilot', field: 'shoreboss', heroes: H(), enemies: [{ kind: 'pilot', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.pilotAct = withParty(FIGHTS.pilot, two, []); FIGHTS.pilotLit = Object.assign({}, FIGHTS.pilotAct, { pltSpot: 1 }); FIGHTS.pilotHalf = Object.assign({}, FIGHTS.pilotAct, { pltHp: 0.51 }); FIGHTS.pilotLow = Object.assign({}, FIGHTS.pilotAct, { pltHp: 0.16, pltFog: true }); FIGHTS.pilotFog = Object.assign({}, FIGHTS.pilotAct, { pltHp: 0.48, pltFog: true }); }
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = F.units.find(pltIs); if (u) { if (def.pltHp) u.hp = Math.round(u.hpMax * def.pltHp); if (def.pltFog) { u.pltFog = true; u.pltHalf = true; } if (def.pltSpot != null) { const h = F.living('hero')[def.pltSpot]; if (h) F.plt = { x: h.x, y: h.y, t: -9, n: 1 }; } } return F; };
  const up0 = fightUpdate; fightUpdate = function (F) {
    const r = up0.apply(this, arguments), a = F.act; if (a && a.id === 'pltPost' && a.pltSpot && !a.pltDid && F.t >= a.t0 + a.pltSpot.t) { a.pltDid = true; F.plt = { x: a.pltSpot.x, y: a.pltSpot.y, t: F.t, n: ((F.plt && F.plt.n) || 0) + 1 }; const h = pltAt(F); if (h && typeof wsFree === 'function') wsFree(F, h); fightEmit(F, 'pltLit', { unit: a.actor, hero: h }); }
    return r;
  };
  // the tide puts it out, for whoever it was by
  const en0 = fightEndAction; fightEndAction = function (F) { const a = F.act; if (a && a.id === 'pltTide' && F.plt) { F.plt = null; fightEmit(F, 'pltOut', { unit: a.actor }); } return en0.apply(this, arguments); };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'pltSafe', name: 'By the Lantern', icon: 'pltSafe', short: 'Cannot sink. High Water Mark cannot reach them.', full: 'The Pilot plants a lantern at one fighter\'s place. Whoever stands there cannot sink into the sand, and High Water Mark goes around them. If another fighter swaps in there, the lantern covers that fighter instead. The lantern goes out after High Water Mark, and she plants it somewhere else.' },
  { id: 'pltTide', name: 'Tide Coming In', icon: 'pltTide', short: 'High Water Mark is this many of her moves away.', full: 'High Water Mark is this many of the Pilot\'s moves away. At 1 it is the next one. It hits everyone except whoever stands by her lantern.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
{ const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (u.down) return; if (pltSafe(F, u)) add('pltSafe'); if (pltIs(u) && F.plt && u.mem.pltW != null) add('pltTide', u.mem.pltW + 1); }; }
