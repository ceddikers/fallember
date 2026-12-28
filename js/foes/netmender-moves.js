'use strict';
// THE NET MENDER (area 5 act 2, plan 77 number 10): his moves, his rule, his mind (data and engine only). Drawn in netmender.js, effects in netmender-fx.js. Names start with nmd.
//
// An old man on a stool with a needle as long as his arm and about a quarter of a mile of net.
//
// HIS RULE: MIND THE HOLES. Whoever misses Cast is in the net (h.nmdNet), and all they can do in there is Brace.
//  - A friend can choose Attack and aim at them. It doesn't hurt: it cuts them out, there and then, and both of them gain 1 Focus.
//  - Trade can hand the net to a friend who minds it less (TR_THINGS.nmdNet).
//  - Braced for a turn, they've found the way out by the start of the next one.
//  - If they're still in there when his turn comes round, he hauls it in. He doesn't leave it long (his next turn comes round in half the time). One net out at a time.
//
//   nmdCast    Cast          stands up with an armful, round with it, and lets go. It opens in the air like a flower, hangs there, and comes down (1)
//   nmdHaul    Haul In       hand over hand, all the way across the deck, and there's a boot at the end of it (1). Clean, and he's the one who goes over
//   nmdNeedle  The Needle    in, out, and pull it tight (3)
//   nmdMend    Mend          takes a hole out of a friend. They get HP back
const NMD_AT = { needle: 60, boot: 47 }, NMD_HEAL = 0.14, NMD_OVER = 0.04, NMD_FL = 0.58, NMD_DROP = 0.17, nmdIs = u => !!u && u.kind === 'netmender', nmdIn = F => F.living('hero').find(h => h.nmdNet) || null;
const NMD_BT = { nmdCast: [[1, 0.12], [0, 0.44], [2, 0.02], [1, 0.36]], nmdHaul: [[0.52, 0.5], [0.44, 0.84], [0.42, 0.42, 0.5], [0.66, 0.38]], nmdNeedle: [[0, 0.46, 0.72], [0.34, 0.34, 1.0], [0.14, 0.82, 0.48]] };
// into it, and out of it. why: 'cut' (a friend), 'brace', 'hauled', 'pull', 'trade', 'swap', 'end'
function nmdPut(F, h, by) { h.nmdNet = { t0: F.t, by: by.id, br: 0 }; fightEmit(F, 'nmdNet', { unit: h, by }); }
function nmdOff(F, h, why, by) { if (!h.nmdNet) return; const n = h.nmdNet; h.nmdNet = null; fightEmit(F, 'nmdFree', { unit: h, by: by || null, why, was: n }); }
function nmdCastPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [n, hg] = jgBeat(F, a, NMD_BT.nmdCast), K = [[0.22, 'cA', 0.2], [0.46, 'cA2', 0.2], [0.74, 'cB', 0.24, 'out']]; let t = 0.78; const sw = [];
  for (let i = 0; i < n; i++) { K.push([t + 0.2, 'cS1', 0.2, 'lin'], [t + 0.4, 'cS2', 0.18, 'lin']); sw.push(t); t += 0.42; } K.push([t + 0.24, 'cW', 0.22, 'out'], [t + 0.36, 'cR', 0.08, 'in'], [t + 0.48, 'cF', 0.1, 'out']); const tr = t + 0.34, T = tr + NMD_FL + hg + NMD_DROP; K.push([Math.max(t + 0.9, T - 0.02), 'cL', 0.3]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 5, str: 0.6, nmdC: true })], { P: [[0, u.x, 0], [0.7, u.x - 2, 0], [t + 0.2, u.x + 5, 0, 'out'], [t + 0.36, u.x - 7, 0, 'in'], [T + 0.4, u.x - 5, 0], [T + 0.7, u.x, 0]], fl: [[0, 1]], tr, T, sw, hg, gr: 0.46, home: { at: 0.3, dur: 0.2 } }); a.move = Object.assign({}, a.move, { tail: [[0.34, 'cL', 0], [0.62, 'idle', 0.26]], end: 0.86 });
}
function nmdHaulPlan(F, a) {
  const u = a.actor, g = nmdIn(F) || sfkOne(a), G = jgBeat(F, a, NMD_BT.nmdHaul), n = G.length, K = [[0.24, 'hA', 0.22]], D = [], X = u.x - NMD_AT.boot; let t = 0.42;
  // hup. And hup
  G.forEach((d, i) => { K.push([t, 'hA', 0.06], [t + 0.15, 'hB', 0.13, 'in']); D.push([t + 0.02, t + 0.26, (i + 1) / (n + 1) * 0.74]); K.push([t + 0.15 + (d - 0.15) * 0.4, 'hB', 0], [t + d - 0.02, 'hA', Math.min(0.24, (d - 0.15) * 0.55)]); t += d; });
  const T = t + 0.34; K.push([t, 'hA', 0.02], [t + 0.14, 'hB', 0.12, 'in'], [T - 0.08, 'hK', 0.12, 'out'], [T, 'hT', 0.07, 'in']); D.push([t + 0.02, T, 1]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 11, str: 1.75, big: true, nmdH: true })], { P: [[0, u.x, 0]], fl: [[0, 1]], T, D, X, id: g.id, hv: G.reduce((L, d) => L.concat(L[L.length - 1] + d), [0.42]), home: { at: 0.3, dur: 0.1 } }); a.move = Object.assign({}, a.move, { tail: [[0.14, 'hT2', 0.1, 'out'], [0.42, 'hT2', 0], [0.7, 'idle', 0.26]], end: 0.95 });
}
function nmdNeedlePlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, d1, d2] = jgBeat(F, a, NMD_BT.nmdNeedle), gy = sfkGy(a, g, 2), X = g.x + NMD_AT.needle, t1 = 0.5 + (u.x - X - 26) / 205, T1 = t1 + 0.36 + w, T2 = T1 + d1, T3 = T2 + d2, K = [[0.24, 'gu', 0.22], [0.5, 'walk', 0.22], [t1 - 0.02, 'walk', 0]], P = [[0.26, u.x, 0], [0.46, u.x - 6, 10], [t1, X + 26, gy, 'walk']];
  // he looks for the right place to start
  if (w > 0.2) { K.push([t1 + 0.18, 'sL', 0.16]); P.push([t1 + 0.2, X + 22, gy]); } K.push([T1 - 0.1, 'sA', Math.min(0.24, 0.2 + w * 0.3), 'out'], [T1, 'sB', 0.07, 'in'], [T1 + 0.12, 'sB', 0], [T1 + 0.24, 'sC', 0.11, 'out']); P.push([T1 - 0.1, X + 30, gy, 'out'], [T1, X, gy, 'in'], [T1 + 0.12, X, gy], [T1 + 0.24, X + 20, gy, 'out']);
  K.push([T2 - 0.08, 'uA', Math.max(0.1, Math.min(0.26, d1 - 0.32)), 'out'], [T2, 'uB', 0.07, 'in'], [T2 + 0.12, 'uB', 0], [T2 + 0.26, 'uC', 0.12, 'out']); P.push([T2 - 0.08, X + 26, gy], [T2, X - 2, gy, 'in'], [T2 + 0.12, X - 2, gy], [T2 + 0.3, X + 30, gy, 'out']);
  // and tight
  K.push([T3 - 0.3, 'yA', Math.min(0.24, d2 - 0.3)], [T3 - 0.09, 'yA2', 0.2, 'out'], [T3, 'yB', 0.08, 'in']); P.push([T3 - 0.09, X + 24, gy, 'out'], [T3, X + 40, gy, 'in']);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 5, str: 0.62, nmdN: 0 }), sfkB(a, T2, g, { wt: 6, str: 0.72, nmdN: 1 }), sfkB(a, T3, g, { wt: 8, str: 0.95, big: true, nmdN: 2 })], { P, fl: [[0, 1]], T1, T2, T3, up: 0.28, past: true });
  nmdHome(a, T3, [[0.14, 'yC', 0.1, 'out'], [0.44, 'yC', 0]], X + 42, gy, 0.5, 0.72 + Math.abs(u.x - X - 42) / 420);
}
// back to the stool. He sits down the way old men do: a look round for it first
function nmdHome(a, T, tail, x, gy, at, dur) {
  const u = a.actor, S = a.sf; S.P.push([T + at, x, gy], [T + at + dur * 0.86, u.x - 4, 10, 'lin'], [T + at + dur, u.x, 0]); S.fl.push([T + at + 0.02, x < u.x ? 0 : 1], [T + at + dur - 0.02, 1]); S.home = { at: 9, dur: 1 }; S.sit = T + at + dur + 0.06; const L = tail.filter(q => q[0] < at); L.push([at + 0.12, 'walk', 0.18], [at + dur - 0.04, 'walk', 0], [at + dur + 0.12, 'gu', 0.16], [at + dur + 0.34, 'idle', 0.22]); a.move = Object.assign({}, a.move, { tail: L, end: at + dur + 0.38 });
}
const nmdHurt = (F, u) => F.living('enemy').filter(q => q !== u && !q.off && !q.passive && q.hp < q.hpMax * 0.75 && q.kind !== 'shipscat').sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0] || null;
function nmdMendPlan(F, a) {
  const u = a.actor, q = nmdHurt(F, u), w = q ? (ART[KITS[q.kind].art] && ART[KITS[q.kind].art].wide ? ART[KITS[q.kind].art].wide * 0.36 : 24) : 24, d = q && q.x < u.x ? 1 : -1, X = q ? clamp(q.x + d * (w + 24), 330, 612) : u.x, gy = q ? q.y - u.y + 3 : 0, t1 = 0.5 + Math.max(0.24, Math.hypot(u.x - X, gy) / 210), T = t1 + 1.12, K = [[0.24, 'gu', 0.22], [0.48, 'walk', 0.2], [t1 - 0.02, 'walk', 0], [t1 + 0.16, 'mA', 0.16]];
  for (let i = 0; i < 3; i++) K.push([t1 + 0.28 + i * 0.26, 'mB', 0.08, 'in'], [t1 + 0.42 + i * 0.26, 'mA', 0.13, 'out']); K.push([T - 0.02, 'mC', 0.12], [T + 0.16, 'mD', 0.08, 'in'], [T + 0.3, 'mC', 0.12], [T + 0.42, 'mD', 0.08, 'in'], [T + 0.6, 'mC', 0.12]);
  const e = T + 0.66, dur = Math.max(0.3, Math.hypot(u.x - X, gy) / 230), P = [[0.26, u.x, 0], [t1, X, gy, 'walk'], [e, X, gy], [e + dur, u.x, 0, 'lin']], fl = [[0, 1], [0.3, X < u.x ? 1 : 0], [t1 - 0.04, d > 0 ? 1 : 0], [e + 0.02, X < u.x ? 0 : 1], [e + dur - 0.02, 1]];
  K.push([e + 0.12, 'walk', 0.16], [e + dur - 0.03, 'walk', 0], [e + dur + 0.12, 'gu', 0.16], [e + dur + 0.34, 'idle', 0.22]); a.sf = { P, K, fl, mend: q ? q.id : null, t1, T, up: 0.28, sit: e + dur + 0.06, d }; jgLead(a, K); a.move = Object.assign({}, a.move, { end: e + dur + 0.4 });
  se5Due(F, a.t0 + T, () => { if (!q || q.down || u.down) return; const n = Math.min(q.hpMax - q.hp, Math.round(q.hpMax * NMD_HEAL)); if (n <= 0) return; q.hp += n; fightEmit(F, 'heal', { unit: q, heal: n }); });
}
const nmdM = (name, prep, o) => Object.assign({ name, who: 'netmender', ranged: true, delay: 1.05, camTall: 92, prep, lead: [], blows: [{ at: 2, input: 'guard', wt: 6, str: 0.7, big: true, keys: [] }], tail: [], end: 1.2 }, o);
Object.assign(MOVES, {
  nmdCast: nmdM('Cast', nmdCastPlan, {}), nmdHaul: nmdM('Haul In', nmdHaulPlan, { aimAt: F => nmdIn(F) }), nmdNeedle: nmdM('The Needle', nmdNeedlePlan, {}), nmdMend: nmdM('Mend', nmdMendPlan, { bare: true, blows: [], end: 3.2, delay: 0.9 }),
  // one of yours, cutting another one out. The swing is their own first one (nmdCutGo)
  nmdCut: { name: 'Cut Them Out', who: 'hero', ally: true, noCut: true, delay: 1, hint: 'Free an ally from the net. You both gain 1 Focus. Deals no damage', lead: [[0.12, 'ready', 0.1]], blows: [{ at: 0.6, input: 'act', wt: 0, beat: true, keys: [] }], tail: [[0.5, 'idle', 0.24]], end: 0.56 },
});
const nmdCan = (u, h) => !!(u && h && h !== u && h.side === u.side && h.nmdNet && !h.down && !h.off);
function nmdCutGo(F, u, h) {
  const id = kitBasic(u), m = MOVES[id], b = m.blows[0], bell = u.kind === 'healer', at = bell ? 0.95 : b.at; F.inputs.push([F.t, 'choose', 'nmdCut', h.id]); fightStart(F, u, 'nmdCut', h); const a = F.act, q = a.blows[0];
  q.def = Object.assign({}, q.def, { at, keys: b.keys }); for (const n of ['wind', 'lunge', 'thrust']) if (b[n] != null) q.def[n] = b[n]; if (['windA', 'windB'].includes(b.sfx)) q.def.sfx = b.sfx; a.move = Object.assign({}, m, { name: MOVES.nmdCut.name, ally: true, noCut: true, hint: MOVES.nmdCut.hint, blows: [q.def], lead: bell ? m.lead.slice(0, 2) : m.lead, tail: m.tail || [], end: m.end || 0.56 }); q.L += at - 0.6; a.lastL = q.L; return true;
}
KITS.netmender = { name: 'Net Mender', art: 'netmender', hp: 1540, stats: { str: 92, mag: 20, def: 18, res: 16, spd: 32, eva: 2 }, stagger: 36, weak: ['fire'], resist: ['water'], pickY: 36, moves: ['nmdCast', 'nmdHaul', 'nmdNeedle', 'nmdMend'], trFav: 'fx',
  ai: (F, u) => {
    const m = u.mem, C = gooMate(F, u, 'shipscat'), nap = !!(C && C.shcBed === u.id), q = nmdHurt(F, u); if (nmdIn(F) && !nap) return sfkSay(u, 'nmdHaul'); if (!m.n && !nap) return sfkSay(u, 'nmdCast');
    return sfkPick(F, u, [['nmdCast', nap || nmdIn(F) ? 0 : 1.5], ['nmdNeedle', 1], ['nmdMend', q && sfkAgo(u, 'nmdMend') > 1 ? 1.1 : 0]]);
  } };
{
  const mf0 = makeFight; makeFight = function () {
    nmdTrade(); const F = mf0.apply(this, arguments); for (const h of F.units.concat(F.bench || [])) h.nmdNet = null; if (!F.units.some(nmdIs)) return F;
    // in the net: Brace, and nothing else. And whoever isn't can aim Attack at them
    const c0 = F.choose; F.choose = function (c) {
      const u = F.turn; if (F.phase !== 'menu' || F.over || !u || !c || u.side !== 'hero') return c0.apply(this, arguments);
      if (u.nmdNet) { if (c.cmd !== 'brace') return false; const r = c0.apply(this, arguments); if (r && u.nmdNet) u.nmdNet.br = 1; return r; } if (c.cmd === 'attack' && nmdCan(u, F.units[c.target])) return nmdCutGo(F, u, F.units[c.target]); return c0.apply(this, arguments);
    };
    const s0 = F.canSwap; F.canSwap = () => !(F.turn && F.turn.nmdNet) && (!s0 || s0()); return F;
  };
  // braced, and it's their turn again: they're out
  const nt0 = fightNextTurn; fightNextTurn = function (F) { const r = nt0.apply(this, arguments), h = F.turn; if (h && h.nmdNet && F.phase === 'menu') { if (h.nmdNet.br || h.nmdNet.n > 1) nmdOff(F, h, 'brace'); else h.nmdNet.n = (h.nmdNet.n || 0) + 1; } return r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = nmdIs(u) && b.def && b.grade && !b.nmdSeen, h = his ? b.tgt || a.target : null; if (his) b.nmdSeen = true; const r = fr0.apply(this, arguments);
    if (a.id === 'nmdCut' && b.grade && !a.nmdDone) { a.nmdDone = true; const g = a.target; nmdOff(F, g, 'cut', u); fightGain(u, 1); if (!g.down) fightGain(g, 1); }
    if (his && h) {
      if (b.def.nmdC && b.grade !== 'clean' && b.grade !== 'good' && !h.down && !u.down && F.units.includes(h)) { nmdPut(F, h, u); a.move = Object.assign({}, a.move, { delay: 0.55 }); }
      if (b.def.nmdH) { const ok = se5Clean(b); if (ok && !u.down) { a.move = Object.assign({}, a.move, { tail: [[0.05, 'hT', 0], [0.18, 'ov1', 0.13], [0.36, 'ov2', 0.16, 'in'], [0.9, 'ov3', 0.2], [1.2, 'ov2', 0.18], [1.5, 'ov4', 0.2], [1.86, 'gu', 0.26], [2.14, 'idle', 0.24]], end: 2.2 }); a.sf.over = b.L - a.t0; if (isFinite(a.endT)) a.endT = b.L + 2.2; const n = Math.min(u.hp - 1, Math.round(u.hpMax * NMD_OVER)); se5Due(F, b.L + 0.36, () => { if (u.down) return; if (n > 0) { fightHurt(F, u, n); F.stats.dealt += n; } fightEmit(F, 'nmdOver', { unit: u, by: h, dmg: Math.max(0, n) }); }); } nmdOff(F, h, ok ? 'pull' : 'hauled', u); }
    }
    if (u && u.down && nmdIs(u)) for (const q of F.units) if (q.nmdNet && q.nmdNet.by === u.id) nmdOff(F, q, 'end'); return r;
  };
  // he's down, or whoever is in it is: nobody's holding the other end
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); for (const q of F.units) if (q.nmdNet && (q.down || !F.units.some(e => e.id === q.nmdNet.by && !e.down))) nmdOff(F, q, 'end'); return r; };
  const sw0 = typeof fightSwap === 'function' ? fightSwap : null; if (sw0) fightSwap = function (F, out, inn) { if (F.turn && F.turn.nmdNet) return false; const r = sw0.apply(this, arguments); if (r && out && out.nmdNet) nmdOff(F, out, 'swap'); return r; };
}
// whoever plays by themselves (auto-battle, the test bots): in it, they brace. Not in it, and somebody is: mostly they go and cut
{ const load = () => {
  sfkFights('netmender', 'The Net Mender', { x: 482 }); for (const e of ['', 'Act']) if (FIGHTS['netmender' + e]) FIGHTS['netmender' + e] = Object.assign({}, FIGHTS['netmender' + e], { field: 'raftmarket' });
  const cut = F => { const u = F.turn; return u && u.side === 'hero' ? F.living('hero').find(h => nmdCan(u, h) && !h.nmdNet.br) : null; };
  if (typeof autoChoose === 'function') { const ac0 = autoChoose; autoChoose = function (F) { const u = F.turn; if (F.phase === 'menu' && u && u.nmdNet) return F.choose({ cmd: 'brace' }) ? { cmd: 'brace' } : null; const h = F.phase === 'menu' ? cut(F) : null; if (h && F.choose({ cmd: 'attack', target: h.id })) return { cmd: 'attack', target: h.id }; return ac0.apply(this, arguments); }; }
  if (typeof botChoose === 'function') { const bc0 = botChoose; botChoose = function (B) { const F = B.F, u = F.turn; if (F.phase === 'menu' && u && u.nmdNet) return F.choose({ cmd: 'brace' }); const h = F.phase === 'menu' ? cut(F) : null; if (h && F.choose({ cmd: 'attack', target: h.id })) return true; return bc0.apply(this, arguments); }; }
  if (typeof pairOk === 'function') { const po0 = pairOk; pairOk = function (F, u, m) { const r = po0.apply(this, arguments); if (!r) return r; const p = typeof pairPartner === 'function' ? pairPartner(F, u, m) : null; return p && p.nmdNet || u && u.nmdNet ? false : r; }; }
  SFK_STAT.push((F, u, add) => { if (u.nmdNet) add('nmdNet'); });
  sfkGloss([
    { id: 'nmdNet', name: 'Netted', icon: 'nmdNet', short: 'Can only Brace. A friend can Attack them to cut them out.', full: 'In the net, a fighter can only Brace, and they are out by the start of their next turn. A friend can cut them out sooner: choose Attack and aim at them. It does no damage, and both of them gain 1 Focus. Trade can hand the net to a friend.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
function nmdTrade() { if (typeof TR_THINGS !== 'undefined' && !TR_THINGS.nmdNet) TR_THINGS.nmdNet = { name: 'The net', icon: { pal: { a: '#fff4c8', b: '#c8b078', c: '#dc6c2c' }, rows: ['..aba..', '.a.b.a.', 'a.a.a.a', 'ba.b.ab', 'a.a.a.a', 'c.a.a.c', '.c.c.c.'] }, can: (F, a, b) => !!a.nmdNet && !b.nmdNet && b.side === 'hero', go(F, a, b) { const n = a.nmdNet; a.nmdNet = null; fightEmit(F, 'nmdFree', { unit: a, by: b, why: 'trade', was: n }); b.nmdNet = Object.assign({}, n, { t0: F.t, br: 0, n: 0 }); fightEmit(F, 'nmdNet', { unit: b, by: F.units.find(q => q.id === n.by) || null, trade: a }); }, note: () => 'NOT IN IT', hint: 'Trade places with an ally. They take your place in the net', done: 'THEY ARE IN IT NOW' }; }
