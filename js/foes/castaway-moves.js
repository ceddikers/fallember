'use strict';
// THE CASTAWAY (area 5 act 3, plan 77 number 20): his moves, his rule, his mind (data and engine only). Drawn in castaway.js, effects in castaway-fx.js. Names start with cas.
//
// He's been on this rock a while. He has a dinner suit, a pocket full of coconuts, and a friend. The friend's a mop.
//
// HIS RULE: DON'T HIT THE MOP. He holds her out in front of him.
//  - An attack that hits the whole row, or isn't aimed with every press clean, catches the mop. Then he's upset (u.casUp): his turns come twice as often, and he swings the bucket.
//  - Leave her alone and he hardly fights at all. He keeps stopping to ask what she thinks.
//  - An attack made in the light never catches her. If he's upset he sees her face with the light on it, and he forgets he was cross (js/foes/beam-moves.js, bmHit).
//  - With the puffins: they take her down a hole (u.casGone, js/foes/puffins-moves.js pufMop). He spends his next turn getting her back, and he's upset after that.
//
//   casFine   We're Fine, Thank You   the other end of the mop. A few little prods, and then a big one (1)
//   casCoco   Coconuts                out of an inside pocket. One's thrown flat, one goes high and one bounces, in any order (3, wild)
//   casDare   How Dare You            upset only: over the top, and all the way round, on one of you, and then again on another (4)
//   casHello  Come and Say Hello      she'd like to shake hands. One press: clean, and there's something for you in his pocket (1)
//   casAsk    One Moment              he stops to ask her about it (bare)
//   casReach  She's Down There        both arms down a hole (bare)
//   casWind   Allow Me                the Tin Sailor's stopped. He puts her down to do it (tnsWindPlan, bare)
const CAS_AT = { fine: 50, dare: 46, hello: 42 }, CAS_FL = { flat: 0.36, high: 0.98, hop: 0.74 }, CAS_FAST = 0.5, casIs = u => !!u && u.kind === 'castaway';
const CAS_BT = { casFine: [[], [0.5], [0.36, 0.56], [0.34, 0.34, 0.62]], casCoco: [[0.62, 0.9], [0.86, 0.5], [0.54, 0.62], [0.96, 0.74]], casDare: [[0.74, 0.34, 1.0], [1.06, 0.1, 0.66], [0.62, 0.24, 1.24]], casHello: [0.36, 0.9, 1.4, 0.6] };
const casEnds = (F, a, end) => { a.move = Object.assign({}, a.move, { end }); se5Due(F, a.t0 + 0.02, () => { a.endT = a.t0 + end; }); };
// back to where he stands. at: how long after the last of it he sets off. L: what he does until then, in seconds after T. (Called again when a handshake goes well: he's got something to give you first)
function casHome(a, T, at, L, last) {
  const u = a.actor, S = a.sf, end = L.length ? L[L.length - 1][1] : 'at'; if (!S.p0) { S.p0 = S.P.length; S.f0 = S.fl.length; } S.P.length = S.p0; S.fl.length = S.f0; const q = S.P[S.P.length - 1], d = Math.max(0.36, Math.abs(u.x - q[1]) / 230); S.P.push([T + at, q[1], q[2]], [T + at + d, u.x, 0, 'walk']); S.fl.push([T + at + 0.02, 0], [T + at + d + 0.02, 1]); S.home = { at: 9, dur: 1 }; S.past = true;
  a.move = Object.assign({}, a.move, { tail: [...L, [at - 0.06, end, 0], [at + 0.08, 'wk', 0.14], [at + d, 'wk', 0], [at + d + 0.2, last || 'idle', 0.2]], end: at + d + 0.26 }); return at + d + 0.26;
}
function casFinePlan(F, a) {
  const u = a.actor, g = sfkOne(a), N = jgBeat(F, a, CAS_BT.casFine), X = g.x + CAS_AT.fine, gy = sfkGy(a, g, 2), t0 = 0.2 + Math.max(0.42, (u.x - X - 16) / 215), K = [[0.2, 'wk', 0.14], [t0 - 0.04, 'wk', 0], [t0 + 0.14, 'fnA', 0.16], [t0 + 0.3, 'fnB', 0.14]], P = [[0.2, u.x, 0], [t0, X + 16, gy, 'walk'], [t0 + 0.3, X + 18, gy]]; let t = t0 + 0.32;
  // off you go. No, really
  N.forEach((d, i) => { t += 0.14; K.push([t, 'fnP', 0.08, 'in'], [t + 0.12, 'fnB', 0.12], [t + d - 0.02, i & 1 ? 'fnB' : 'fnB2', Math.max(0.06, d - 0.16)]); P.push([t, X + 15, gy, 'in'], [t + 0.14, X + 18, gy]); t += d; });
  const T = t + 0.4; K.push([T - 0.1, 'fnC', 0.26, 'out'], [T, 'fnD', 0.07, 'in'], [T + 0.1, 'fnD2', 0.09, 'out']); P.push([T - 0.1, X + 24, gy, 'out'], [T, X, gy, 'in'], [T + 0.1, X + 2, gy]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 8, str: 0.96, big: true, cas: 'end', reach: CAS_AT.fine })], { P, fl: [[0, 1]], T, prod: N.length, t0 }); casHome(a, T, 0.76, [[0.36, 'fnD2', 0], [0.52, 'fnT', 0.14]]);
}
function casCocoPlan(F, a) {
  const u = a.actor, up = !!u.casUp, G = jgBeat(F, a, CAS_BT.casCoco), L = ['flat', 'high', 'hop'], K = [], Q = []; for (let i = 2; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  const H = { flat: ['ccW', 'ccT', 'ccF'], high: ['ccU', 'ccV', 'ccX'], hop: ['ccW', 'ccS', 'ccS2'] }; let t = 1.02, was = 0.16;
  // they don't fit in that pocket. It takes a tug
  L.forEach((k, i) => { if (i) t += Math.max(0.62, G[i - 1] * (up ? 0.8 : 1)); for (let j = 0; j < 12; j++) if (Q.some(q => Math.abs(q.T - t - CAS_FL[k]) < 0.46)) t += 0.06; const g = t - was; K.push([was + g * 0.3, 'ccA', g * 0.24], [was + g * 0.52, 'ccA2', g * 0.18], [was + g * 0.62, 'ccB', 0.07, 'out'], [t - 0.09, H[k][0], 0.16, 'out'], [t, H[k][1], 0.07, 'in'], [t + 0.12, H[k][2], 0.1, 'out']); Q.push({ k, t0: t, T: t + CAS_FL[k], pop: was + g * 0.6, i }); was = t + 0.14; });
  Q.sort((p, q) => p.T - q.T); const to = towWild(F, a, 3); Q.forEach((q, i) => { q.to = to[i].id; q.b = i; }); const lt = Q[2].T;
  sfkSet(F, a, K, Q.map((q, i) => sfkB(a, q.T, to[i], { wt: q.k === 'high' ? 7 : 5, str: q.k === 'high' ? 0.62 : 0.52, big: q.k === 'high', cas: q.k, casI: i })), { P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.3, dur: 0.2 } }); a.casC = Q; const r = Math.max(0, was - 0.14 + 0.2 - lt); a.move = Object.assign({}, a.move, { tail: [[r + 0.1, 'ccF', 0], [r + 0.34, 'idle', 0.24]], end: r + 0.6 });
}
function casDarePlan(F, a) {
  const u = a.actor, G = jgBeat(F, a, CAS_BT.casDare), W = towWild(F, a, 2), K = [[0.18, 'drR0', 0.14]], P = [[0.12, u.x, 0]], fl = [[0, 1]], T = [], L = []; let t = 0.12, x = u.x;
  W.forEach((g, n) => {
    const X = g.x + CAS_AT.dare, gy = sfkGy(a, g, 2), d = Math.max(n ? 0.34 : 0.4, Math.hypot(x - X - 14, n ? g.y - W[0].y : 0) / (n ? 200 : 290)), wait = n ? G[1] : 0; if (n && wait > 0.2) { K.push([t + wait, 'cry', 0.2]); P.push([t + wait, x, P[P.length - 1][2]]); t += wait; }
    K.push([t + 0.1, 'drR0', 0.1], [t + d - 0.06, 'drR0', 0]); P.push([t + d, X + 14, gy, 'walk']); t += d;
    // over the top of his head and down
    const a1 = t + 0.42; K.push([a1 - 0.22, 'drA', 0.2], [a1 - 0.09, 'drA2', 0.12, 'out'], [a1, 'drB', 0.075, 'in'], [a1 + 0.12, 'drB2', 0.1, 'out']); P.push([a1 - 0.09, X + 18, gy], [a1, X, gy, 'in'], [a1 + 0.12, X + 3, gy]); T.push(a1); L.push(sfkB(a, a1, g, { wt: 6, str: 0.42, cas: 'over', reach: CAS_AT.dare }));
    // and all the way round. The second time he goes round twice
    const w = G[n ? 2 : 0], a2 = a1 + Math.max(0.6, w), S = n ? 0.56 : 0.34; K.push([a2 - S - 0.12, 'drC', Math.max(0.1, a2 - S - 0.26 - a1)], [a2 - S, 'drS', 0.1], [a2 - 0.08, 'drS', 0], [a2, 'drD', 0.08, 'in'], [a2 + 0.12, 'drD2', 0.1, 'out']); const turns = n ? 2 : 1; for (let i = 0; i < turns; i++) { const s = a2 - S + i * S / turns; fl.push([s + S / turns * 0.18, 0], [s + S / turns * 0.66, 1]); }
    P.push([a2 - S, X + 16, gy], [a2 - 0.08, X + 8, gy, 'lin'], [a2, X, gy, 'in'], [a2 + 0.12, X + 2, gy]); T.push(a2); L.push(sfkB(a, a2, g, { wt: n ? 9 : 6, str: n ? 0.72 : 0.48, big: !!n, cas: 'round', casN: turns, reach: CAS_AT.dare })); t = a2 + 0.2; x = X;
  });
  sfkSet(F, a, K, L, { P, fl, T }); casHome(a, T[3], 0.86, [[0.34, 'drD2', 0], [0.56, 'cry', 0.2]]);
}
function casHelloPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, CAS_BT.casHello), X = g.x + CAS_AT.hello, gy = sfkGy(a, g, 2), t0 = 0.2 + Math.max(0.5, (u.x - X) / 170), t1 = t0 + 0.62, T = t1 + 0.3 + w, K = [[0.2, 'wk', 0.14], [t0 - 0.04, 'wk', 0], [t0 + 0.22, 'hlA', 0.2], [t0 + 0.46, 'hlA2', 0.16], [t1, 'hlB', 0.2]];
  for (let t = t1, i = 0; t + 0.27 < T - 0.18; i++, t += 0.27) K.push([t + 0.27, i & 1 ? 'hlB' : 'hlB2', 0.2]);          // (go on, she says)
  K.push([T - 0.09, 'hlU', 0.18, 'out'], [T, 'hlC', 0.08, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 6, str: 0.62, big: false, cas: 'shake', reach: CAS_AT.hello })], { P: [[0.2, u.x, 0], [t0, X, gy, 'walk'], [T, X, gy]], fl: [[0, 1]], T, t1, g: g.id }); casHome(a, T, 1.0, [[0.12, 'hlN', 0.08, 'out'], [0.62, 'hlN', 0], [0.8, 'at', 0.16]]);
}
// it went well. Up and down, up and down; and he's just remembered he's got something for you
function casShaken(F, a, b, h) {
  const u = a.actor, fin = casHome(a, b.L, 2.36, [[0.16, 'hlU', 0.12], [0.32, 'hlC', 0.12], [0.48, 'hlU', 0.12], [0.64, 'hlC', 0.12], [0.86, 'hlA2', 0.18], [1.08, 'ccA', 0.16], [1.3, 'ccA2', 0.18], [1.4, 'ccB', 0.08, 'out'], [1.62, 'hlG', 0.16], [2.1, 'hlG', 0], [2.3, 'hlA', 0.16]]); a.endT = b.L + fin; a.casG = { at: b.L + 1.62, g: h.id, end: b.L - a.t0 + 2.1 };
  const P = fightPouch(F); let got = 'focus'; if (P && (P.potion || 0) < pouchMax() && !F.casGot) { F.casGot = 1; got = 'potion'; } a.casG.got = got; se5Due(F, b.L + 1.72, () => { if (h.down) return; if (got === 'potion') P.potion = (P.potion || 0) + 1; else fightGain(h, 2); fightEmit(F, 'casGift', { unit: h, by: u, got }); });
}
function casAskPlan(F, a) { const u = a.actor, k = Math.floor(F.rng() * 4), n = 1 + (k & 1); a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], ask: k }; const K = [[0.26, 'akA', 0.22], [0.56, 'akB', 0.26], [1.0, 'akB', 0]]; let t = 1.0; for (let i = 0; i < n; i++) { K.push([t + 0.16, 'akC', 0.14], [t + 0.34, 'akB', 0.16]); t += 0.36; } K.push([t + 0.24, 'akD', 0.2], [t + 1.0, 'akD', 0], [t + 1.24, 'idle', 0.24]); a.sf.say = [0.5, t + 0.14]; jgLead(a, K); casEnds(F, a, t + 1.26); }
// she's down there somewhere
function casReachPlan(F, a) {
  const u = a.actor, X = u.x - 6; a.sf = { P: [[0.1, u.x, 0], [0.36, X, 2, 'step'], [2.24, X, 2], [2.42, X + 18, 2, 'out', 0, 9], [2.9, X + 18, 2], [3.2, u.x, 0, 'walk']], fl: [[0, 1]], T: 2.32, hole: X - 25, home: { at: 9, dur: 1 } };
  jgLead(a, [[0.36, 'rcA', 0.2], [0.62, 'rcB', 0.22], [0.9, 'rcA', 0.2], [1.16, 'rcB', 0.2], [1.5, 'rcC', 0.24], [1.62, 'rcC2', 0.08], [1.74, 'rcC', 0.08], [1.86, 'rcC2', 0.08], [2.2, 'rcC3', 0.3], [2.34, 'rcD', 0.1, 'out'], [2.5, 'rcE', 0.1, 'in'], [2.9, 'cry', 0.2], [3.3, 'cry', 0], [3.5, 'idle', 0.2]]);
  se5Due(F, a.t0 + 2.32, () => { u.casGone = 0; if (!u.down) fightEmit(F, 'casBack', { unit: u }); }); casEnds(F, a, 3.52);
}
const casM = (name, prep, o) => Object.assign({ name, who: 'castaway', ranged: true, delay: 1, camTall: 104, prep, lead: [], blows: [{ at: 2, input: 'guard', wt: 6, str: 0.7, big: true, keys: [] }], tail: [], end: 1.2 }, o);
Object.assign(MOVES, {
  casFine: casM("We're Fine, Thank You", casFinePlan, {}), casCoco: casM('Coconuts', casCocoPlan, { spread: 'row', mix: true, wild: true }), casDare: casM('How Dare You', casDarePlan, { spread: 'row', mix: true, wild: true, walks: true, noHop: () => true, delay: 0.7 }), casHello: casM('Come and Say Hello', casHelloPlan, { noCounter: true }),
  casAsk: casM('One Moment', casAskPlan, { bare: true, blows: [], end: 3, delay: 0.7 }), casReach: casM("She's Down There", casReachPlan, { bare: true, blows: [], end: 3.6, delay: 0.7 }), casWind: casM('Allow Me', (F, a) => { tnsWindPlan(F, a); a.sf.casPut = 1; }, { bare: true, blows: [], end: 3, delay: 0.7 }),
});
KITS.castaway = { name: 'Castaway', art: 'castaway', hp: 1600, stats: { str: 74, mag: 20, def: 16, res: 18, spd: 32, eva: 4 }, stagger: 34, weak: ['fire'], resist: ['wind'], pickY: 44, moves: ['casFine', 'casCoco', 'casDare', 'casHello', 'casAsk', 'casReach', 'casWind'],
  bmHit: (F, e) => { if (!e.casUp || e.casGone || e.down) return; e.casUp = 0; e.casCalmed = F.now; fightEmit(F, 'casCalm', { unit: e }); },
  ai: (F, u) => { const m = u.mem; if (u.casGone) return sfkSay(u, 'casReach'); if (typeof tnsSlack === 'function' && tnsSlack(F, u)) return sfkSay(u, 'casWind'); if (u.casUp) return sfkPick(F, u, [['casDare', 1.7], ['casCoco', 1], ['casFine', 0.6]]); if (!m.n) return sfkSay(u, 'casHello'); return sfkPick(F, u, [['casAsk', 1.1], ['casFine', 1], ['casCoco', 0.9], ['casHello', 0.7]]); } };
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = casIs(u) && b.def && b.def.cas === 'shake' && b.grade && !b.casSeen, h = his ? b.tgt || a.target : null, C = u.side === 'hero' && a.move && !a.move.ally ? F.units.filter(q => casIs(q) && !q.down) : null, H = C && C.map(q => q.hp); if (his) b.casSeen = true; const r = fr0.apply(this, arguments);
    if (his && h && !u.down && !h.down && b.grade === 'clean') casShaken(F, a, b, h);
    if (C) C.forEach((q, i) => { if (q.hp < H[i]) { const all = !!(a.move.all || (b.def && b.def.all) || (b.tgt || a.target) !== q); (a.casHit = a.casHit || {})[q.id] = Math.max(all ? 2 : 1, (a.casHit && a.casHit[q.id]) || 0); } });          // (1: him alone, 2: him along with everybody)
    return r;
  };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, lit = a && typeof bmLit === 'function' && bmLit(F, u), r = en0.apply(this, arguments); if (!a) return r;
    if (casIs(u)) { if (u.casUp && !u.down && u.next > F.now) u.next = F.now + (u.next - F.now) * CAS_FAST; return r; }
    // did that catch her?
    if (a.casHit && !lit) for (const q of F.units) if (casIs(q) && !q.down && !q.casUp && !q.casGone && a.casHit[q.id]) { const P = fightPresses(a), all = P.every(b => b.grade === 'clean'), row = a.casHit[q.id] > 1; if (all && !row) { fightEmit(F, 'casNear', { unit: q }); continue; } q.casUp = 1; if (q.next > F.now) q.next = F.now + (q.next - F.now) * CAS_FAST; fightEmit(F, 'casMop', { unit: q, by: u, row }); }
    return r;
  };
}
{ const load = () => {
  sfkFights('castaway', 'The Castaway', { low: 0.3, x: 470 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['castaway' + e]) FIGHTS['castaway' + e].field = 'lightrock'; if (FIGHTS.castawayAct) FIGHTS.castawayLit = Object.assign({}, FIGHTS.castawayAct, { bmAt: 1 });
  SFK_STAT.push((F, u, add) => { if (!casIs(u)) return; add(u.casGone ? 'casGone' : u.casUp ? 'casUp' : 'casMop'); });
  SFK_AUTO.push((F, u, id, m, t) => { if (!casIs(t) || t.casUp || t.casGone || (typeof bmLit === 'function' && bmLit(F, u))) return 0; return m.all ? -14 : 0; });
  sfkGloss([
    { id: 'casMop', name: "Don't Hit the Mop", icon: 'casMop', short: 'Hit the mop and he gets upset. Attack one enemy at a time, with every press clean.', full: 'He holds his mop out in front of him. If your attack hits the whole row, or if any of your presses is not clean, it catches the mop and he gets upset. Leave the mop alone and he hardly fights. Attacks made in the light never hit the mop.' },
    { id: 'casUp', name: 'Upset', icon: 'casUp', short: 'You hit the mop. His turns come twice as often. An attack made in the light calms him down.', full: 'Somebody hit his mop. Until he calms down, his turns come twice as often and he swings the bucket at you. Attack him in the light and he sees her face lit up, and he calms down again.' },
    { id: 'casGone', name: 'She Is Down the Hole', icon: 'casGone', short: 'The puffins took his mop. He will spend his next turn getting her back.', full: 'The puffins have taken his mop down a hole. He spends his next turn pulling her out again. After that he is upset.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
