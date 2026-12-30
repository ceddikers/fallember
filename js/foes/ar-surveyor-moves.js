'use strict';
// THE SURVEYOR, WHOSE LINES CUT (docs/plan/87-arena-stone-fire-sky.md 3.1, Sky, round 1): moves, rule and mind (data and engine only). The place: js/fields-arena-hills.js. Her: ar-surveyor.js, the map, the lines and the hills: ar-surveyor-fx.js, the second half: ar-surveyor-up.js, tells and sounds: ar-surveyor-hooks.js. Names start with srv (svy is the fight she had before this one).
//
// A hillside in the sky, cut into cubes and pulled apart, and one woman with a map made of light.
//
// THE RULE: SHE DRAWS IT FIRST, AND IT ALWAYS TAKES 1.2 SECONDS TO GET TO YOU (SRV_DRAW).
//  - the map's as big as she is, with a light on it for each of you. The pen goes through somebody's light, and 1.2 s later the same line's on the ground, under them. That never changes. When she draws does;
//  - block a whole drawing clean (either key) and the map tears there (u.srvTear). At three it comes apart in her hands, and she's open;
//  - on her next turn she unrolls a new one first (u.srvNew: everything SRV_LEAD later);
//  - her second half: the map's the floor, and she draws on it with the point of the staff. It tears the same way, and at three she goes through it up to her waist.
//
//   srvFirst   One Line            a hill nobody's standing on comes apart in two
//   srvFault   Fault Line          one line, and the ground opens along it
//   srvCross   Cross-Section       two of them, and they cross where you are
//   srvGrid    Grid                five, this way and that. The first ones land while she's still drawing
//   srvStar    Brass Star          a weight goes up till it's a star. It drops when she marks the map
//   srvScale   To Scale            two fingers on the map, and two hills shut on all of you
//   srvLevel   Dead Level          a line through the air at your neck, and one at your knees
//   srvLetGo   SHE LETS GO OF THE MAP      the half · srvHill Half a Hill · srvWalk Walk Through · srvBack There and Back (second half) · srvNorth her big move
//
// a.sf.sr says what the pictures need to know: { id, low: the map's the floor, ld: how much later everything is, T, who, L: [{ T: when it lands, m: when she draws it (T - 1.2), who, x, y: the spot it goes through, k: how steep it is on the ground, x0, x1: from where to where }] }. Its clock is the attack's own (arS)
const SRV_DRAW = 1.2, SRV_X = 452, SRV_LEAD = 0.8, SRV_TEARS = 3;
const SRV_BT = {
  srvFault: [1.7, 2.1, 2.5], srvCross: [[1.6, 2.2], [1.6, 2.55], [2.0, 2.45]], srvGrid: [[1.8, 2.3, 2.9, 3.4, 4.2], [1.8, 2.3, 3.1, 3.6, 4.1], [2.2, 2.7, 3.2, 4.0, 4.5]],
  srvStar: [2.0, 2.4, 2.8], srvScale: [2.2, 1.8, 2.6], srvLevel: [[1.6, 2.4], [1.6, 2.1], [2.0, 2.8]],
  srvHill: [[1.6, 2.2, 3.0], [1.6, 2.45, 2.95], [2.0, 2.5, 3.3]], srvWalk: [1.3, 1.7, 2.1], srvBack: [[1.7, 2.6], [1.7, 2.3], [2.1, 3.0]],
};
// the first thing she does: draw, 1.2 s, and the hill's in two
const SRV_ONE = { draw: 1.0, end: 3.9 };
// SHE LETS GO OF THE MAP. up: over her head · go: her hands open · fold: it starts to unfold · down: it's the floor · plant: the point of the staff goes in · end
const SRV_HALF = { up: 0.5, go: 1.1, fold: 1.45, down: 3.2, plant: 3.55, end: 4.5 };
// TRUE NORTH. plant: the staff in the middle of the map · lit: the needle comes out of it both ways · turn: it starts to swing · T: when the light that cuts gets to somebody (the thin needle's there 1.2 s before) · line: it has come to rest, down the middle of you · end
const SRV_ULT = { plant: 0.75, lit: 1.2, turn: 1.9, T: [5.9, 6.4, 6.9, 8.0, 8.5, 9.5, 11.6], line: 10.4, end: 4.6 };
const srvIs = u => !!u && u.kind === 'arSurveyor', srvHer = F => F && F.units.find(srvIs);
// ---------------------------------------------------------------- the lines
// one line on the ground through where somebody stands. k: how far down it goes for each px to the right
const srvLine = (T, h, k, o) => Object.assign({ T, m: T - SRV_DRAW, who: h, x: h.x, y: h.y, k, x0: 24, x1: 470 }, o);
// who, n times: nobody twice in a row while there's somebody else
const srvWho = (F, a, n) => { const W = jgWho(F, a, n), row = F.living('hero'); for (let i = 1; i < n; i++) if (W[i] === W[i - 1] && row.length > 1) { const o = row.filter(h => h !== W[i]); W[i] = o[Math.floor(F.rng() * o.length)]; } return W; };
const srvUD = F => F.living('hero').slice().sort((p, q) => p.y - q.y);          // (the ones standing, from the back to the front)
const srvLd = a => { const u = a.actor, d = u.srvNew ? SRV_LEAD : 0; u.srvNew = false; return d; };
const srvT = (T, d) => (Array.isArray(T) ? T.map(t => t + d) : T + d);
function srvSet(F, a, B, sr, o) {
  const u = a.actor; B = B.filter(Boolean); sfkSet(F, a, [[0.4, 'guard', 0.3]], B, Object.assign({ P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, sr: Object.assign({ T: B.map(b => b.L - a.t0), who: B.map(b => b.tgt), low: !!u.arHalf, ld: 0, L: [] }, sr) }, o));
}
// ---------------------------------------------------------------- the moves
function srvFaultPlan(F, a) { const ld = srvLd(a), T = srvT(jgBeat(F, a, SRV_BT.srvFault), ld), h = sfkOne(a); srvSet(F, a, [sfkB(a, T, h, { wt: 15, str: 1.15, big: true, ranged: true, srL: 0 })], { id: 'fault', ld, L: [srvLine(T, h, F.rng() < 0.5 ? 0.13 : -0.13)] }); }
function srvCrossPlan(F, a) { const ld = srvLd(a), T = srvT(jgBeat(F, a, SRV_BT.srvCross), ld), h = sfkOne(a), s = F.rng() < 0.5 ? 1 : -1; srvSet(F, a, T.map((t, i) => sfkB(a, t, h, { wt: i ? 12 : 9, str: 1, big: i > 0, ranged: true, srL: i })), { id: 'cross', ld, L: T.map((t, i) => srvLine(t, h, (i ? -s : s) * 0.27)) }); }
function srvGridPlan(F, a) { const ld = srvLd(a), T = srvT(jgBeat(F, a, SRV_BT.srvGrid), ld), W = srvWho(F, a, 5), K = [0.06, -0.3, 0.02, 0.32, -0.09]; srvSet(F, a, T.map((t, i) => sfkB(a, t, W[i], { wt: 8, str: 0.79, ranged: true, srL: i })), { id: 'grid', ld, L: T.map((t, i) => srvLine(t, W[i], K[i])) }); }
function srvStarPlan(F, a) { const ld = srvLd(a), T = srvT(jgBeat(F, a, SRV_BT.srvStar), ld), h = sfkOne(a); srvSet(F, a, [sfkB(a, T, h, { wt: 16, str: 1.15, big: true, ranged: true, srL: 0 })], { id: 'star', ld, up: 0.35 + ld, L: [srvLine(T, h, 0, { spot: true })] }); }
function srvScalePlan(F, a) { const ld = srvLd(a), T = srvT(jgBeat(F, a, SRV_BT.srvScale), ld), R = F.living('hero'), x = R.reduce((s, h) => s + h.x, 0) / R.length, y = R.reduce((s, h) => s + h.y, 0) / R.length; srvSet(F, a, rfeAll(F, a, T, { wt: 15, str: 1.17, srZ: true }), { id: 'scale', ld, L: [{ T, m: T - SRV_DRAW, who: null, x, y, k: 0, x0: Math.min(...R.map(h => h.x)) - 24, x1: Math.max(...R.map(h => h.x)) + 24 }] }); }
function srvLevelPlan(F, a) { const ld = srvLd(a), T = srvT(jgBeat(F, a, SRV_BT.srvLevel), ld), h = sfkOne(a); srvSet(F, a, T.map((t, i) => sfkB(a, t, h, { wt: i ? 11 : 10, str: 1, big: i > 0, ranged: true, srL: i })), { id: 'level', ld, L: T.map((t, i) => srvLine(t, h, 0, { up: i ? 8 : 33 })) }); }
// ---- the second half
function srvHillPlan(F, a) { const ld = srvLd(a), T = srvT(jgBeat(F, a, SRV_BT.srvHill), ld), W = srvWho(F, a, 3); srvSet(F, a, T.map((t, i) => sfkB(a, t, W[i], { wt: 11, str: 1, big: true, ranged: true, srL: i })), { id: 'hill', ld, L: T.map((t, i) => srvLine(t, W[i], 0, { spot: true })) }); }
// the staff gets the one behind her, and the line it leaves gets the one in front of her. She goes between them
function srvWalkPlan(F, a) {
  const ld = srvLd(a), t = srvT(jgBeat(F, a, SRV_BT.srvWalk), ld), R = srvUD(F), i = R.length > 2 ? Math.floor(F.rng() * 2) : 0, [A, B] = R.length > 1 ? [R[i], R[i + 1]] : [R[0], R[0]];
  srvSet(F, a, [sfkB(a, t, A, { wt: 11, str: 1, big: true, ranged: true, srW: 0 }), sfkB(a, t + SRV_DRAW, B, { wt: 11, str: 1, big: true, ranged: true, srW: 1 })], { id: 'walk', ld, go: t - SRV_DRAW, y: A === B ? A.y - 14 : (A.y + B.y) / 2, L: [srvLine(t + SRV_DRAW, B, 0)] });
}
function srvBackPlan(F, a) { const ld = srvLd(a), T = srvT(jgBeat(F, a, SRV_BT.srvBack), ld), h = sfkOne(a), k = F.rng() < 0.5 ? 0.05 : -0.05; srvSet(F, a, T.map((t, i) => sfkB(a, t, h, { wt: i ? 12 : 10, str: 1, big: i > 0, ranged: true, srL: i })), { id: 'back', ld, L: T.map((t, i) => srvLine(t, h, k, { x0: -10, x1: 650, back: i > 0 })) }); }
// the needle goes over all of you, comes back over two, goes over one. From the front of the picture to the back and round again, so it's always whoever it really passes
function srvNorthPlan(F, a) {
  srvLd(a); const T = SRV_ULT.T, R = srvUD(F).reverse(), n = R.length, S = []; if (F.rng() < 0.5) R.reverse(); const def = (i, z) => ({ wt: 9, str: 0.74, ranged: true, srU: i, ...z });
  R.forEach((h, i) => S.push([T[n > 1 ? i : 1], h])); R.slice().reverse().slice(0, 2).forEach((h, i) => S.push([T[3 + (n > 1 ? i : 0)], h])); S.push([T[5], n > 2 ? R[1] : R[0]]);
  srvSet(F, a, S.map(([t, h], i) => sfkB(a, t, h, def(i))).concat(rfeAll(F, a, T[6], { wt: 18, str: 1.18, srZ: true })), { id: 'north', L: S.map(([t, h]) => srvLine(t, h, 0)), end: T[6] });
}
const srvBare = (name, end, id, st) => ({ name, who: 'arSurveyor', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor; u.srvNew = false; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, sr: Object.assign({ id, T: [], who: [], L: [], ld: 0, low: id !== 'letgo' && !!u.arHalf }, st) }; }, lead: [], blows: [], tail: [], end });
const srvM = (name, plan, o) => Object.assign({ name, who: 'arSurveyor', ranged: true, delay: 0.9, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.5 }, o);
function srvNext(F, u) {
  const m = u.mem, h = !!u.arHalf; if (!h && !m.srMet) { m.srMet = true; return sfkSay(u, 'srvFirst'); } if (h && !m.srNew) { m.srNew = true; return sfkSay(u, 'srvHill'); }
  return sfkPick(F, u, [['srvFault', h ? 1.1 : 2.2], ['srvCross', h ? 1.6 : 3.2], ['srvGrid', h ? 3 : 3.6], ['srvStar', h ? 1.4 : 1.8], ['srvScale', 2.2], ['srvLevel', h ? 1.5 : 3], ['srvHill', h ? 3.6 : 0], ['srvWalk', h ? 3.2 : 0], ['srvBack', h ? 2.6 : 0]]);
}
// where a whole clean drawing tears the map: on the light of the last one it was for
function srvRip(F, u, a) {
  const M = a.sf && a.sf.sr, l = M && M.L[M.L.length - 1], n = u.srvTear = (u.srvTear || 0) + 1, at = { x: l ? l.x : 226, y: l ? l.y : 288 }; (u.srvRips = u.srvRips || []).push(at); fightEmit(F, 'srvTear', { unit: u, n, x: at.x, y: at.y, low: !!u.arHalf });
  if (n >= SRV_TEARS && arOpen(F, u, 'map')) { u.srvTorn = true; fightEmit(F, 'srvApart', { unit: u, low: !!u.arHalf }); }
}
{
  const load = () => {
    Object.assign(MOVES, {
      srvFirst: srvBare('One Line', SRV_ONE.end, 'first', { m: SRV_ONE.draw, at: SRV_ONE.draw + SRV_DRAW }), srvLetGo: srvBare('SHE LETS GO OF THE MAP', SRV_HALF.end, 'letgo'),
      srvFault: srvM('Fault Line', srvFaultPlan), srvCross: srvM('Cross-Section', srvCrossPlan), srvGrid: srvM('Grid', srvGridPlan, RFE_ROW), srvStar: srvM('Brass Star', srvStarPlan), srvScale: srvM('To Scale', srvScalePlan, Object.assign({}, RFE_ROW, { end: 1.8 })), srvLevel: srvM('Dead Level', srvLevelPlan),
      srvHill: srvM('Half a Hill', srvHillPlan, Object.assign({}, RFE_ROW, { end: 1.6 })), srvWalk: srvM('Walk Through', srvWalkPlan, Object.assign({}, RFE_ROW, { end: 2.1, holdPc: true })), srvBack: srvM('There and Back', srvBackPlan),
      srvNorth: srvM('TRUE NORTH', srvNorthPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: SRV_ULT.end })),
    });
    const all = ['srvFault', 'srvCross', 'srvGrid', 'srvStar', 'srvScale', 'srvLevel', 'srvHill', 'srvWalk', 'srvBack', 'srvNorth'];
    arEnemy('arSurveyor', {
      name: 'The Surveyor', hp: 92000, str: 100, spd: 50, def: 20, res: 20, stagger: 92, weak: ['storm'], resist: ['earth'], x: SRV_X, y: 0, half: 'srvLetGo', big: 'srvNorth', late: ['srvHill', 'srvWalk', 'srvBack', 'srvNorth'], moves: all, drill: all,
      say: "Whatever she draws on the map is on the ground 1.2 seconds later. Watch whose light the pen goes through, then count. A whole drawing blocked or dodged clean tears the map, and three tears make her Open.",
      ai: srvNext, set: (F, u) => { u.mem.srMet = u.mem.srNew = true; }, setHalf: (F, u, quick) => { if (u.srvTorn) { u.srvTear = 0; u.srvRips = []; u.srvTorn = false; } if (quick) u.srvQuick = true; },
      hit: (F, u, a) => { const n = arTally(a); if (!a.srRip && n.all && !u.broken && a.blows.filter(b => b.input === 'guard').length === n.n) { a.srRip = true; srvRip(F, u, a); } },          // (as soon as the last one's blocked)
      shut: (F, u) => { u.srvTear = 0; u.srvRips = []; u.srvTorn = false; u.srvNew = true; },
      stat: (F, u, add) => { if (u.srvTear) add('srvTear', Math.min(SRV_TEARS, u.srvTear)); },
      auto: (F, u, id, m, t) => { const c = (m && m.cost) || 0; return !t.arOpen && (t.srvTear || 0) >= SRV_TEARS - 1 ? -0.7 * c : 0; },
    });
    arFights('arSurveyor', 'arhills');
    sfkGloss([{ id: 'srvTear', name: 'Torn Map', icon: 'srvTear', short: 'How many times her map is torn. At 3 it comes apart, and she is Open.', full: 'Every drawing blocked or dodged clean from start to finish tears her map once. At 3 tears the map comes apart and she is Open until her next turn. Then she starts with a new map.' }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
