'use strict';
// IRIS (area 5 act 3's elite, docs/plan/82 section 5). Data and engine only (tools/check.js loads it in Node). Drawn: prisma.js. On the stage: prisma-fx.js. Names start with prs.
// The lamp left this tower nine years ago. A bit of its light was still going round inside the glass. This is that. There's no color in her at all: it's all inside.
//
// HER RULE: THE COLOR'S THE CLOCK. In the lit place she comes apart into seven of herself, one in each color, and every color has its own moment and its own note. It's always the same one: PRS_C.
//  - She uses some of them and not others. The ones she's using draw. The rest go out.
//  - Each color always comes at you the same way, too: red's a thrust, violet's from the top (PRS_ATK in prisma-fx.js).
//  - Out of the light she's only white, and after every turn like that the light comes two places nearer to her. Knock her out of it, or get there first.
//  - At half her health the glass cracks (u.prsHalf): from then on she uses one more of them.
//
//   prsSplit   Split            (in the light) three of the seven, wild
//   prsFull    Full Width       (in the light) five of the seven, wild, from both sides and from above
//   prsWhite   White            one step, right across the room (1, very quick)
//   prsGlass   Behind Glass     into one pane and out of another behind you, twice
//   prsGone    Nothing Left     takes the color out of somebody. The light does nothing for them for two turns (1)
//   prsSeven   SEVEN            (once, under 30%) seven of her, each with her own way across the room, and then all seven run back into one. One cut, everyone, and the color comes back after it
const PRS_LOW = 0.3, PRS_NO = 2, PRS_C = [0.8, 1.3, 1.8, 2.3, 2.8, 3.3, 3.8], PRS_Z = 1.05, prsIs = u => !!u && u.kind === 'iris';
const PRS_BT = { prsWhite: [0.55, 0.95, 0.72], prsGlass: [[0.95, 0.5], [0.95, 0.9], [1.2, 0.62]], prsGone: [1.1, 1.6, 1.32] };
const prsLane = (a, h, d = 0) => h.y - a.actor.y + d;
// n of the seven: never the same ones as last time, never a long wait with nothing in it
function prsPickC(F, u, n, gap) { let L = null; for (let k = 0; k < 40; k++) { const S = [0, 1, 2, 3, 4, 5, 6]; while (S.length > n) S.splice(Math.floor(F.rng() * S.length), 1); L = S; if (S[0] > 2 || S.some((c, i) => i && c - S[i - 1] > gap) || S.join('') === u.mem.prsS) continue; break; } u.mem.prsS = L.join(''); return L; }
// one turn out of the light brings it nearer
const prsDrift = (F, a, T) => { const u = a.actor; se5Due(F, a.t0 + T + 0.4, () => { if (!u.down && typeof bmToward === 'function' && bmOn(F) && !F.bm.who) bmToward(F, u, 2); }); };
function prsApart(F, a, n, full) {
  const u = a.actor, C = prsPickC(F, u, n, full ? 2 : 3), W = jgWho(F, a, n), R = sfkRow(F), T = C.map(c => PRS_Z + PRS_C[c]), TL = T[n - 1];
  // where they come to a stop: a fan out of her, or all round you
  const at = c => { if (!full) return { x: u.x - 118 + 34 * c, y: u.y - 46 + 12 * c, h: 0 }; const i = C.indexOf(c), g = i < 0 ? null : W[i], s = i < 0 ? c % 3 : i % 3; if (!g) return { x: R.cx + [-120, 180, 150][s], y: R.cy + 8 * (c - 3), h: s === 2 ? 70 : 0 }; return s === 0 ? { x: Math.max(18, R.x0 - 74 - 10 * i), y: g.y, h: 0 } : s === 1 ? { x: R.x1 + 118 + 12 * i, y: g.y, h: 0 } : { x: g.x + 44, y: g.y, h: clamp(g.y - 186, 40, 96) }; };
  const cp = PRS_C.map((_, c) => { const i = C.indexOf(c), p = at(c); return { c, x: p.x, y: p.y, h: p.h, on: i >= 0, T: i >= 0 ? T[i] : null, g: i >= 0 ? W[i] : null }; });
  sfkSet(F, a, [[0.18, 'spA', 0.18, 'out'], [0.52, 'spA', 0], [0.66, 'spB', 0.12], [0.78, 'spC', 0.08, 'in'], [TL - 0.06, 'spC', 0], [TL - 0.04, 'guard', 0], [TL + 0.5, 'guard', 0], [TL + 0.8, 'idle', 0.26]], C.map((c, i) => sfkB(a, T[i], W[i], { wt: 7, str: full ? 0.46 : 0.62, big: true, ranged: true, prsC: c })), { P: [[0, u.x, 0]], fl: [[0, 1]], cp, z: PRS_Z, T, full: !!full, hid: [[0.76, TL - 0.02]], home: null }); stvStay(a); a.move = Object.assign({}, a.move, { end: 1.2 });
}
const prsSplitPlan = (F, a) => prsApart(F, a, a.actor.prsHalf ? 4 : 3, false), prsFullPlan = (F, a) => prsApart(F, a, a.actor.prsHalf ? 6 : 5, true);
function prsWhitePlan(F, a) {
  const u = a.actor, g = sfkOne(a), T = jgBeat(F, a, PRS_BT.prsWhite), y = prsLane(a, g, 3);
  sfkSet(F, a, [[0.2, 'iaA', 0.18, 'out'], [T - 0.12, 'iaP', Math.max(0.08, T - 0.36)], [T - 0.04, 'iaB', 0.05, 'in'], [T + 0.08, 'iaB', 0], [T + 0.16, 'iaC', 0.08], [T + 0.72, 'iaC', 0], [T + 0.84, 'jmA', 0.1], [T + 1.2, 'jmA', 0], [T + 1.32, 'idle', 0.14]], [sfkB(a, T, g, { wt: 12, str: 1.5, big: true, prsW: true })], { P: [[T - 0.1, u.x, 0], [T, g.x + 62, y, 'in'], [T + 0.08, g.x - 88, y, 'out']], fl: [[0, 1]], T, past: true, home: { at: 0.78, dur: 0.46, hop: 74, fly: true, back: true } }); stvStay(a); prsDrift(F, a, T);
}
function prsGlassPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [t1, g1] = jgBeat(F, a, PRS_BT.prsGlass), T = [t1, t1 + g1], [p, q] = W, same = p === q, y = W.map(h => prsLane(a, h, 3)), e = T[0] - 0.46, A = { x: u.x - 84, y: u.y }, B = { x: p.x - 74, y: p.y + 3 }, D = { x: p.x + 76, y: p.y + 3 }, C = same ? D : { x: q.x - 74, y: q.y + 3 }, m = same ? 1 : -1;
  sfkSet(F, a, [[0.1, 'rnA', 0.1], [e + 0.1, 'rnA', 0], [e + 0.12, 'rsP', 0], [T[0] - 0.08, 'rsP', 0], [T[0], 'rsB', 0.06, 'in'], [T[0] + 0.08, 'rsF', 0.08, 'out'], [T[0] + 0.14, 'rsF', 0], [T[0] + 0.22, 'rnA', 0.08], [T[1] - 0.17, 'snP', 0], [T[1] - 0.07, 'snP', 0], [T[1], 'snB', 0.06, 'in'], [T[1] + 0.26, 'snB', 0], [T[1] + 0.5, 'jmA', 0.12], [T[1] + 0.9, 'idle', 0.2]], W.map((h, i) => sfkB(a, T[i], h, { wt: 9, str: 0.88, big: true, prsG: i })),
    { P: [[0.06, u.x, 0], [e + 0.06, A.x - 4, 0, 'in'], [e + 0.1, B.x - 6, y[0], 'snap'], [T[0] - 0.2, B.x - 6, y[0]], [T[0], p.x - 48, y[0], 'in'], [T[0] + 0.1, p.x - 40, y[0], 'out'], [T[0] + 0.26, D.x - 4, y[0], 'in'], [T[0] + 0.3, C.x + (same ? 4 : -6), y[1], 'snap'], [T[1] - 0.17, C.x + (same ? 4 : -6), y[1]], [T[1], q.x + 54 * m, y[1], 'in']], fl: same ? [[0, 1], [e + 0.08, 0], [T[0] + 0.28, 1]] : [[0, 1], [e + 0.08, 0], [T[1] + 0.94, 1]], T, panes: [[A.x, A.y, 0.04, e + 0.02, 1], [B.x, B.y, 0.12, T[0] - 0.2, 0], [D.x, D.y, 0.2, T[0] + 0.24, 1]].concat(same ? [] : [[C.x, C.y, 0.28, T[1] - 0.17, 0]]), same, hid: [[e + 0.05, T[0] - 0.2], [T[0] + 0.25, T[1] - 0.17]], home: { at: 0.46, dur: 0.48, hop: 66, fly: true, back: true } }); prsDrift(F, a, T[1]);
}
function prsGonePlan(F, a) {
  const u = a.actor, g = sfkOne(a), T = jgBeat(F, a, PRS_BT.prsGone), y = prsLane(a, g, 3), X = g.x + 60;
  sfkSet(F, a, [[0.18, 'nlA', 0.18], [T - 0.36, 'nlA', 0], [T - 0.18, 'rsP', 0.16, 'out'], [T - 0.06, 'rsP', 0], [T, 'rsB', 0.06, 'in'], [T + 0.08, 'rsF', 0.08, 'out'], [T + 0.16, 'rsF', 0], [T + 0.4, 'nlH', 0.2], [T + 0.92, 'nlH', 0], [T + 1.0, 'nlF', 0.07, 'in'], [T + 1.2, 'nlF', 0], [T + 1.5, 'idle', 0.24]], [sfkB(a, T, g, { wt: 12, str: 1.35, big: true, prsN: true })], { P: [[0.1, u.x, 0], [T - 0.3, X + 34, y, 'walk'], [T - 0.08, X + 26, y], [T, X, y, 'in']], fl: [[0, 1]], T, home: { at: 1.24, dur: 0.6, steps: 3, back: true } }); a.move = Object.assign({}, a.move, { end: 1.9 }); prsDrift(F, a, T);
}
// SEVEN. She goes up in front of the great lens and the light goes through her, and there are seven. Each has her own way across the room (prsSvnMk in prisma-fx.js) and the next one's already coming. When they've cut they run round the lens,
// one behind the other, and one at a time they run back into her. Then there's no color in the room at all. She cuts. Nothing. And then it all comes back at once
const PRS_FX = 456, PRS_SV = { tb: 2.06, off: 7.7, w: 5, on: 9.2, gap: 0.8 };          // (tb: there's seven of her; off: the first one leaves the lens; on: she's herself again; gap: how long nothing happens, after the cut)
function prsSevenPlan(F, a) {
  const u = a.actor, R = sfkRow(F), W = jgWho(F, a, 7), V = PRS_SV, T = PRS_C.map((_, c) => 3.4 + 0.5 * c), TF = V.on + 0.98, y0 = FIGHT_Y - u.y - 12, w = u.y + y0, yl = 226 - u.y;
  const cp = PRS_C.map((_, c) => ({ c, g: W[c], T: T[c], on: true, x: 0, y: 0, h: 0 }));
  sfkSet(F, a, [[0.1, 'rnA', 0.1], [0.58, 'rnA', 0], [0.68, 'iaA', 0.09], [0.8, 'jmA', 0.1, 'out'], [1.16, 'jmA', 0], [1.4, 'fnA', 0.22], [1.78, 'fnB', 0.34], [1.95, 'drP', 0.15, 'out'], [V.tb, 'drB', 0.07, 'in'], [V.tb + 0.02, 'guard', 0], [V.on + 0.06, 'guard', 0], [V.on + 0.16, 'wlk', 0.1], [V.on + 0.5, 'wlk', 0], [V.on + 0.68, 'iaA', 0.18], [TF - 0.12, 'iaP', 0.18], [TF - 0.05, 'iaB', 0.05, 'in'], [TF + 0.1, 'iaB', 0], [TF + 0.22, 'iaC', 0.12], [TF + V.gap - 0.1, 'iaC', 0], [TF + V.gap, 'nlF', 0.08, 'in'], [TF + 1.66, 'nlF', 0], [TF + 1.8, 'jmA', 0.12], [TF + 2.26, 'idle', 0.2]], W.map((h, i) => sfkB(a, T[i], h, { wt: 7, str: 0.5, big: true, ranged: true, prsC: i })).concat(rfeAll(F, a, TF, { wt: 17, str: 1.7, prsZ: true })),
    { P: [[0.08, u.x, 0], [0.58, 398, yl + 6, 'in'], [0.68, 390, yl + 4, 'out'], [1.16, 322, yl, 'out', 62], [1.9, 320, yl, 'soft', 80], [V.tb, 320, yl, 'in', 72], [V.on - 0.2, PRS_FX, y0, 'none'], [V.on + 0.06, PRS_FX, y0], [V.on + 0.56, PRS_FX - 34, y0, 'walk'], [TF - 0.11, PRS_FX - 28, y0, 'out'], [TF, R.cx + 30, 3, 'in'], [TF + 0.09, R.x0 - 84, 3, 'out']], fl: [[0, 1], [0.86, 0], [0.98, 1]], cp, T, TF, fin: true, past: true, W, w, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy }, hid: [[V.tb, V.on]], home: { at: 1.74, dur: 0.56, hop: 84, fly: true, back: true } }); stvStay(a);
}
// what comes after the last hit is hung on the last hit, so she goes home the way the plan says (2026-12-25: with nothing there she was back in one frame when her turn ended)
function prsAfter(a) {
  if (!a.blows.length || !a.sf || !a.sf.home || (a.move.tail || []).length) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1], P = a.sf.P; if (!z) return;
  a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]] }); if (a.sf.past == null && P[P.length - 1][0] > T + 0.01) a.sf.past = true;
}
const prsM = (name, prep, o) => Object.assign({ name, who: 'iris', ranged: true, delay: 1, camTall: 170, prep: (F, a) => { prep(F, a); prsAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.1 }, o);
Object.assign(MOVES, {
  prsSplit: prsM('Split', prsSplitPlan, RFE_ROW), prsFull: prsM('Full Width', prsFullPlan, Object.assign({ delay: 1.1 }, RFE_ROW)), prsWhite: prsM('White', prsWhitePlan, { delay: 0.92, end: 1.4 }), prsGlass: prsM('Behind Glass', prsGlassPlan, Object.assign({}, RFE_ROW, { end: 1.1 })), prsGone: prsM('Nothing Left', prsGonePlan, { end: 1.9 }),
  prsSeven: prsM('SEVEN', prsSevenPlan, Object.assign({ delay: 1.3, camTall: 260 }, RFE_ROW, { end: 2.5 })),
});
KITS.iris = { name: 'Iris', art: 'iris', elite: true, hp: 3300, stats: { str: 82, mag: 60, def: 20, res: 26, spd: 37, eva: 0 }, stagger: 62, weak: ['earth'], resist: ['light'], immune: ['blind'], pickY: 56, pulNo: true, hvNo: true, moves: ['prsSplit', 'prsFull', 'prsWhite', 'prsGlass', 'prsGone', 'prsSeven'],
  ai: (F, u) => {
    const m = u.mem; if (u.hp / u.hpMax <= PRS_LOW && !m.prsFin) { m.prsFin = true; return sfkSay(u, 'prsSeven'); }
    if (typeof bmLit === 'function' && bmLit(F, u)) { m.prsL = (m.prsL || 0) + 1; return m.prsL === 1 ? sfkSay(u, 'prsSplit') : sfkPick(F, u, [['prsSplit', 1], ['prsFull', 1.3]]); }
    if (!m.n) return sfkSay(u, 'prsWhite'); const got = F.units.some(h => h.side === 'hero' && !h.down && h.prsNo > 0); return sfkPick(F, u, [['prsWhite', 1], ['prsGlass', 1.2], ...(got || sfkAgo(u, 'prsGone') < 3 ? [] : [['prsGone', 1.2]])]);
  } };
{
  // the color goes out of whoever she catches with that one; a clean block or a dodge keeps it
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const r = fr0.apply(this, arguments), h = b.tgt || a.target; if (b.def.prsN && b.grade && !b.prsSeen) { b.prsSeen = true; if (h && !h.down && !se5Clean(b) && !rfeOut(b)) { h.prsNo = PRS_NO; fightEmit(F, 'prsGone', { unit: h, from: a.actor }); } } return r; };
  // the light does nothing for them, and it comes back after two of their turns
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const was = F.turn; if (was && was.prsNo > 0 && !was.down && was.prsT !== F.stats.turns) { was.prsT = F.stats.turns; if (--was.prsNo <= 0) fightEmit(F, 'prsBack', { unit: was }); } const r = nt0.apply(this, arguments), w = F.bm && F.bm.who; if (w && w.prsNo > 0) w.bmM = null; return r;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const r = fu0.apply(this, arguments); if (F.prsHas == null) F.prsHas = F.units.some(prsIs); if (!F.prsHas) return r; let up = false;
    for (const u of F.units) if (prsIs(u) && !u.down) { up = true; if (!u.prsHalf && u.hp <= u.hpMax * 0.5 && !(F.act && F.act.actor === u)) { u.prsHalf = true; fightEmit(F, 'prsHalf', { unit: u }); } }
    if (!up) for (const u of F.units) if (u.prsNo > 0) { u.prsNo = 0; fightEmit(F, 'prsBack', { unit: u }); } return r;
  };
}
{ const load = () => {
  if (typeof BM_KINDS !== 'undefined') BM_KINDS.add('iris'); sfkFights('iris', 'Iris', { low: 0.29, x: 474 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['iris' + e]) FIGHTS['iris' + e] = Object.assign({}, FIGHTS['iris' + e], { field: 'lamproom', beam: true, act: 3, area: 5 });
  const A = FIGHTS.irisAct || FIGHTS.iris; FIGHTS.irisLit = Object.assign({}, A, { bmAt: 1 });          // (for filming: she's in the light at once)
  SFK_STAT.push((F, u, add) => { if (prsIs(u)) add(u.prsHalf ? 'prsCrack' : 'prsRule'); if (u.prsNo > 0) add('prsNo', u.prsNo); });
  sfkGloss([
    { id: 'prsRule', name: 'Seven Colors', icon: 'prsRule', short: 'In the light she splits into seven colors. Each color always hits at the same moment: red first, violet last.', full: 'When Iris\'s turn is in the light she splits into seven colors, and some of them attack. Each color always hits at the same moment, and always the same way: red, orange, yellow, green, blue, indigo, violet, half a second apart. After a turn out of the light, the light moves closer to her.' },
    { id: 'prsCrack', name: 'Seven Colors, Cracked', icon: 'prsCrack', short: 'One more of her colors attacks each time she splits.', full: 'Iris is under half her health. One more of her seven colors attacks every time she splits. Each color still hits at its own moment, red first and violet last.' },
    { id: 'prsNo', name: 'No Color', icon: 'prsNo', short: 'Being in the light does nothing for them.', full: 'Iris took their color. If their turn comes up in the light they get no bonus from it. It wears off after two of their turns.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
