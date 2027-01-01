'use strict';
// THE SPINDLE (area 5 act 2, docs/plan/82 section 4, 2026-12-25): its moves, its rule, its mind (data and engine only). Drawn in spindle.js, effects in spindle-fx.js. Names start with spd.
//
// Taller than the others, thin as a rail, and wound round from neck to knees with white thread. It fights with a long black spike, and the end of the thread goes through it.
//
// ITS RULE: CUT THEM OUT. Whoever misses Wrap is wrapped (h.spdIn), and all they can do is Brace.
//  - A friend can choose Attack and aim at them. It doesn't hurt: it cuts them out, there and then, and both of them gain 1 Focus.
//  - Braced for a turn, they're out by the start of their next one.
//  - If they're still in it when its turn comes round it winds them in, onto the point. One of you at a time.
// (The rule is the Net Mender's, js/foes/netmender-moves.js. It keeps its own copy, because it looks for him by name.)
//
//   spdWrap    Wrap         the spike goes past you, round you, and back (1)
//   spdNeedle  Needlework   straight in, straight out (3, wild)
//   spdWind    Wind In      reels in whoever's wrapped, onto the point (1 heavy)
const SPD_AT = { far: 176, pin: 116, reel: 108 }, spdIs = u => !!u && u.kind === 'spindle', spdHim = (F, u) => F.living('hero').find(h => h.spdIn && (!u || h.spdIn.by === u.id)) || null;
const SPD_BT = { spdWrap: [[0], [0.5], [0.24]], spdNeedle: [[0, 0.5, 0.75], [0, 0.75, 0.5], [0.2, 0.46, 0.92]], spdWind: [[0.5, 0.46], [0.42, 0.88], [0.42, 0.42, 0.54]] };
function spdPut(F, h, by) { h.spdIn = { t0: F.t, by: by.id, br: 0, n: 0 }; fightEmit(F, 'spdOn', { unit: h, by }); }
function spdOff(F, h, why, by) { if (!h.spdIn) return; const n = h.spdIn; h.spdIn = null; fightEmit(F, 'spdFree', { unit: h, by: by || null, why, was: n }); }
function spdWrapPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w] = jgBeat(F, a, SPD_BT.spdWrap), gy = sfkGy(a, g, -3), P = [[0, u.x, 0]], X = g.x + SPD_AT.far, t = mntGo(P, 0.1, u.x, 0, X, gy, mntN(u.x, X, 60), 0.18), tt = t + 0.44, T = tt + 0.66 + w, K = [[0.1, 'on', 0.08], [t, 'on', 0], [t + 0.2, 'wA', 0.18, 'out'], [tt - 0.1, 'wA', 0], [tt - 0.05, 'wA2', 0.06], [tt, 'wB', 0.06, 'in'], [tt + 0.2, 'wB', 0], [T - 0.2, 'yA', 0.2], [T - 0.08, 'yA', 0], [T, 'yB', 0.06, 'in']];
  P.push([T - 0.08, X, gy], [T, X + 12, gy, 'in'], [T + 0.42, X + 12, gy]); const e = mntBack(P, T + 0.44, X + 12, gy, u, 0.16), o = e - T; sfkSet(F, a, K, [sfkB(a, T, g, { wt: 6, str: 0.8, big: true, spdW: true })], { P, T, tt, lp: 0.2, fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }); mntEnd(a, [[0.16, 'yB', 0], [0.3, 'ct', 0.1, 'out'], [0.44, 'ct', 0], [0.56, 'on', 0.12], [o, 'on', 0], [o + 0.24, 'idle', 0.18]], o + 0.28);
}
function spdNeedlePlan(F, a) {
  const u = a.actor, G = jgBeat(F, a, SPD_BT.spdNeedle), W = jgWho(F, a, 3), X = W.map(g => g.x + SPD_AT.pin), Y = W.map(g => sfkGy(a, g, -3)), P = [[0, u.x, 0]], t = mntGo(P, 0.1, u.x, 0, X[0] + 24, Y[0], mntN(u.x, X[0] + 24, 60), 0.17), T = [t + 0.36 + G[0]], K = [[0.1, 'on', 0.08], [t - 0.04, 'on', 0], [t + 0.14, 'nA', 0.16]]; T.push(T[0] + G[1]); T.push(T[1] + G[2]);
  T.forEach((q, i) => { if (i) { const s = T[i - 1]; K.push([s + 0.12, 'nB', 0], [s + 0.24, 'nA', 0.11, 'out']); P.push([s + 0.12, X[i - 1], Y[i - 1]], [s + 0.24, X[i - 1] + 26, Y[i - 1], 'out'], [Math.max(s + 0.28, q - 0.14), X[i] + 24, Y[i], 'out']); } else P.push([q - 0.12, X[0] + 24, Y[0]]); K.push([q - 0.12, 'nA', 0], [q - 0.055, 'nA2', 0.06], [q, 'nB', 0.055, 'in']); P.push([q - 0.06, X[i] + 26, Y[i]], [q, X[i], Y[i], 'in']); });
  const L = T[2]; P.push([L + 0.16, X[2], Y[2]], [L + 0.3, X[2] + 40, Y[2], 'out']); const e = mntBack(P, L + 0.46, X[2] + 40, Y[2], u), o = e - L; sfkSet(F, a, K, T.map((q, i) => sfkB(a, q, W[i], { wt: 7, str: i === 2 ? 0.86 : 0.66, big: i === 2, spdN: i })), { P, T, fl: [[0, 1]], who: W.map(h => h.id), past: true, home: { at: 9, dur: 1 } }); stvStay(a); mntEnd(a, [[0.14, 'nB', 0], [0.28, 'yB', 0.1, 'out'], [0.44, 'yB', 0], [0.56, 'on', 0.12], [o, 'on', 0], [o + 0.24, 'idle', 0.18]], o + 0.28);
}
function spdWindPlan(F, a) {
  const u = a.actor, g = spdHim(F, u) || sfkOne(a), G = jgBeat(F, a, SPD_BT.spdWind), n = G.length, K = [[0.24, 'rA', 0.2]], D = [], hv = []; if (!g.spdIn && F.units.includes(g)) spdPut(F, g, u); let t = 0.4; G.forEach((d, i) => { hv.push(t); K.push([t, 'rA', 0.05], [t + 0.14, 'rB', 0.12, 'in'], [t + 0.14 + (d - 0.14) * 0.4, 'rB', 0], [t + d - 0.02, 'rA', Math.min(0.22, (d - 0.14) * 0.55)]); D.push([t + 0.02, t + 0.24, (i + 1) / (n + 1) * 0.72]); t += d; }); hv.push(t);
  const T = t + 0.4; K.push([t + 0.14, 'rB', 0.12, 'in'], [T - 0.18, 'rC', 0.16], [T - 0.055, 'rC2', 0.1], [T, 'rD', 0.055, 'in']); D.push([t + 0.02, T, 1]); sfkSet(F, a, K, [sfkB(a, T, g, { wt: 13, str: 1.8, big: true, spdR: true })], { P: [[0, u.x, 0], [T - 0.06, u.x + 6, 0], [T, u.x - 8, 0, 'in'], [T + 0.4, u.x - 8, 0], [T + 0.6, u.x, 0]], T, D, hv, X: u.x - 8 - SPD_AT.reel, id: g.id, fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }); mntEnd(a, [[0.3, 'rD', 0], [0.5, 'on', 0.18, 'out'], [0.8, 'idle', 0.26]], 0.96);
}
const spdM = (name, prep, o) => Object.assign({ name, who: 'spindle', ranged: true, delay: 1.05, camTall: 150, prep, lead: [], blows: RFE_B1, tail: [], end: 1.2 }, o);
Object.assign(MOVES, { spdWrap: spdM('Wrap', spdWrapPlan), spdNeedle: spdM('Needlework', spdNeedlePlan, RFE_ROW), spdWind: spdM('Wind In', spdWindPlan, { aimAt: (F, u) => spdHim(F, u) }),
  // one of yours, cutting another one out. The swing is their own first one (spdCutGo)
  spdCut: { name: 'Cut Them Out', who: 'hero', ally: true, noCut: true, delay: 1, hint: 'Cut the threads binding an ally. Both gain 1 Focus. Deals no damage', lead: [[0.12, 'ready', 0.1]], blows: [{ at: 0.6, input: 'act', wt: 0, beat: true, keys: [] }], tail: [[0.5, 'idle', 0.24]], end: 0.56 } });
const spdCan = (u, h) => !!(u && h && h !== u && h.side === u.side && h.spdIn && !h.down && !h.off);
function spdCutGo(F, u, h) {
  const id = kitBasic(u), m = MOVES[id], b = m.blows[0], bell = u.kind === 'healer', at = bell ? 0.95 : b.at; F.inputs.push([F.t, 'choose', 'spdCut', h.id]); fightStart(F, u, 'spdCut', h); const a = F.act, q = a.blows[0];
  q.def = Object.assign({}, q.def, { at, keys: b.keys }); for (const n of ['wind', 'lunge', 'thrust']) if (b[n] != null) q.def[n] = b[n]; if (['windA', 'windB'].includes(b.sfx)) q.def.sfx = b.sfx; a.move = Object.assign({}, m, { name: MOVES.spdCut.name, ally: true, noCut: true, hint: MOVES.spdCut.hint, blows: [q.def], lead: bell ? m.lead.slice(0, 2) : m.lead, tail: m.tail || [], end: m.end || 0.56 }); q.L += at - 0.6; a.lastL = q.L; return true;
}
KITS.spindle = { name: 'The Spindle', art: 'spindle', hp: 1550, stats: { str: 74, mag: 36, def: 18, res: 20, spd: 32, eva: 0 }, stagger: 40, weak: ['fire'], resist: ['earth'], pickY: 92, moves: ['spdWrap', 'spdNeedle', 'spdWind'],
  ai: (F, u) => { if (spdHim(F, u)) return sfkSay(u, 'spdWind'); if (!u.mem.n) return sfkSay(u, 'spdWrap'); return sfkPick(F, u, [['spdWrap', spdHim(F) ? 0 : 1.4], ['spdNeedle', 1.2]]); } };
{
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments); for (const h of F.units.concat(F.bench || [])) h.spdIn = null; if (!F.units.some(spdIs)) return F; if (def && def.spdIn) { const h = F.units.find(q => q.kind === def.spdIn); if (h) h.spdIn = { t0: 0, by: F.units.find(spdIs).id, br: 0, n: 0 }; }
    const c0 = F.choose; F.choose = function (c) {
      const u = F.turn; if (F.phase !== 'menu' || F.over || !u || !c || u.side !== 'hero') return c0.apply(this, arguments);
      if (u.spdIn) { if (c.cmd !== 'brace') return false; const r = c0.apply(this, arguments); if (r && u.spdIn) u.spdIn.br = 1; return r; } if (c.cmd === 'attack' && spdCan(u, F.units[c.target])) return spdCutGo(F, u, F.units[c.target]); return c0.apply(this, arguments);
    };
    const s0 = F.canSwap; F.canSwap = () => !(F.turn && F.turn.spdIn) && (!s0 || s0()); return F;
  };
  const nt0 = fightNextTurn; fightNextTurn = function (F) { const r = nt0.apply(this, arguments), h = F.turn; if (h && h.spdIn && F.phase === 'menu') { if (h.spdIn.br || h.spdIn.n > 1) spdOff(F, h, 'brace'); else h.spdIn.n = (h.spdIn.n || 0) + 1; } return r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, its = spdIs(u) && b.def && b.grade && !b.spdSeen, h = its ? b.tgt || a.target : null; if (its) b.spdSeen = true; const r = fr0.apply(this, arguments);
    if (a.id === 'spdCut' && b.grade && !a.spdDone) { a.spdDone = true; const g = a.target; spdOff(F, g, 'cut', u); fightGain(u, 1); if (!g.down) fightGain(g, 1); }
    if (its && h) { if (b.def.spdW && b.grade !== 'clean' && b.grade !== 'good' && !h.down && !u.down && F.units.includes(h) && !spdHim(F)) { spdPut(F, h, u); a.move = Object.assign({}, a.move, { delay: 0.55 }); } if (b.def.spdR) spdOff(F, h, se5Clean(b) ? 'pull' : 'wound', u); }
    if (u && u.down && spdIs(u)) for (const q of F.units) if (q.spdIn && q.spdIn.by === u.id) spdOff(F, q, 'end'); return r;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); for (const q of F.units) if (q.spdIn && (q.down || !F.units.some(e => e.id === q.spdIn.by && !e.down))) spdOff(F, q, 'end'); return r; };
  const sw0 = typeof fightSwap === 'function' ? fightSwap : null; if (sw0) fightSwap = function (F, out, inn) { if (F.turn && F.turn.spdIn) return false; const r = sw0.apply(this, arguments); if (r && out && out.spdIn) spdOff(F, out, 'swap'); return r; };
}
// whoever plays by themselves (auto-battle, the test bots): wrapped, they brace. Not wrapped, and somebody is: they go and cut
{ const load = () => {
  sfkFights('spindle', 'The Spindle'); for (const e of ['', 'Act']) if (FIGHTS['spindle' + e]) FIGHTS['spindle' + e] = Object.assign({}, FIGHTS['spindle' + e], { field: 'raftmarket' }); if (FIGHTS.spindleAct) { FIGHTS.spindleIn = Object.assign({}, FIGHTS.spindleAct, { spdIn: 'duelist' }); FIGHTS.spindleCut = Object.assign({}, FIGHTS.spindleAct, { spdIn: 'hero' }); }          // (practice only: somebody is in the thread from the start)
  const cut = F => { const u = F.turn; return u && u.side === 'hero' ? F.living('hero').find(h => spdCan(u, h) && !h.spdIn.br) : null; };
  if (typeof autoChoose === 'function') { const ac0 = autoChoose; autoChoose = function (F) { const u = F.turn; if (F.phase === 'menu' && u && u.spdIn) return F.choose({ cmd: 'brace' }) ? { cmd: 'brace' } : null; const h = F.phase === 'menu' ? cut(F) : null; if (h && F.choose({ cmd: 'attack', target: h.id })) return { cmd: 'attack', target: h.id }; return ac0.apply(this, arguments); }; }
  if (typeof botChoose === 'function') { const bc0 = botChoose; botChoose = function (B) { const F = B.F, u = F.turn; if (F.phase === 'menu' && u && u.spdIn) return F.choose({ cmd: 'brace' }); const h = F.phase === 'menu' ? cut(F) : null; if (h && F.choose({ cmd: 'attack', target: h.id })) return true; return bc0.apply(this, arguments); }; }
  if (typeof pairOk === 'function') { const po0 = pairOk; pairOk = function (F, u, m) { const r = po0.apply(this, arguments); if (!r) return r; const p = typeof pairPartner === 'function' ? pairPartner(F, u, m) : null; return p && p.spdIn || u && u.spdIn ? false : r; }; }
  SFK_STAT.push((F, u, add) => { if (u.spdIn) add('spdIn'); });
  sfkGloss([{ id: 'spdIn', name: 'Wrapped', icon: 'spdIn', short: 'Can only Brace. An ally can use Attack to cut them out.', full: 'Wrapped in thread, a fighter can only Brace on their next turn. They are out by the start of the turn after that. An ally can cut them out sooner: choose Attack and aim at them. It does no damage, and both of them gain 1 Focus.' }]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
if (typeof albPairs === 'function') albPairs();
