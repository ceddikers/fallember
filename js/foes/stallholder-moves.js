'use strict';
// THE STALLHOLDER (area 5 act 2, plan 77 number 9): her moves, her rule, her mind (data and engine only). Drawn in stallholder.js, effects in stallholder-fx.js. Names start with stl.
//
// Forty pockets, a folding table and a voice.
//
// HER RULE: YOU BREAK IT, YOU'VE BOUGHT IT. Everything she throws is stock.
//  - A clean block catches it. A potion goes in the pouch (two a fight at most; after that it's a Focus). A teapot has tea in it: 1 Focus. A plate can be sold: 3 gold. Nobody wants the
//    fish, or a bomb that's lit, so they go back to her. The big vase is put down behind whoever caught it and stays there, and she has to pay 10 gold for it.
//  - A miss breaks it, and it's 5 gold.
//  - She likes a deal. After any swap (js/foes/trade-moves.js) the next thing she throws is a potion.
//
//   stlGo      Everything Must Go        four things off the table, one after another. No two weigh the same, so what's thrown first may not land first (4, wild)
//   stlVase    Genuine Article           out from behind the table with a vase as big as she is, wobbling, and over with it (1)
//   stlFold    The Tablecloth's Extra    whips the cloth away, and the table shuts on you. Then it's flat, and so are you (2)
//   stlTwo     Two for One               the same plate twice, one just behind the other (2)
//   stlTix     Tickets                   with a Jouster: she sells some. Each of his tilts does more (js/foes/raft-hooks.js says how it looks)
const STL_ST = { plate: { fl: 0.36, up: 7, str: 0.46, wt: 3 }, pot: { fl: 0.64, up: 58, str: 0.55, wt: 5 }, fish: { fl: 0.5, up: 26, str: 0.5, wt: 4 }, potion: { fl: 0.56, up: 42, str: 0.42, wt: 3 }, bomb: { fl: 0.86, up: 84, str: 0.86, wt: 8, big: true } }, STL_KINDS = ['plate', 'pot', 'fish', 'potion', 'bomb'];
const STL_FEE = 5, STL_SOLD = 10, STL_BOTTLES = 2, STL_BACK = 0.6, STL_TIX = 0.15, stlIs = u => !!u && u.kind === 'stallholder';
const STL_BT = { stlGo: [[0.42, 0.34, 0.58], [0.34, 0.6, 0.36], [0.62, 0.36, 0.42], [0.38, 0.46, 0.66]], stlVase: [0, 0.44, 0.92], stlFold: [[0, 0.62], [0.36, 0.92], [0.14, 1.24]], stlTwo: [[0.1, 0.3], [0.5, 0.42], [0.28, 0.52]] }, STL_AT = { vase: 40, fold: 47, slap: 45, hand: 26 };
const stlShuffle = (F, L) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
// how she throws each: [the pose with it in her hand, wound up, let go, after]
const STL_HOW = { plate: ['grF', 'wdF', 'thF', 'foF'], pot: ['grN', 'wdU', 'thU', 'foU'], potion: ['grN', 'wdU', 'thU', 'foU'], fish: ['grN', 'wdO', 'thO', 'foO'], bomb: ['grB', 'wdB', 'thB', 'foB'] };
function stlGoPlan(F, a) {
  const u = a.actor, G = jgBeat(F, a, STL_BT.stlGo), n = 4 + Math.min(1, u.stlBack || 0), K = [], Q = []; let L = stlShuffle(F, STL_KINDS); while (L.length < n) L.push('plate'); L = L.slice(0, n); u.stlBack = 0; if (u.stlGift) { u.stlGift = 0; L = ['potion'].concat(L.filter(k => k !== 'potion')).slice(0, n); if (L.length < n) L.push('plate'); }
  let t = 0.72; L.forEach((k, i) => { const S = STL_ST[k], H = STL_HOW[k]; if (i) t += G[(i - 1) % 3]; for (let j = 0; j < 9; j++) if (Q.some(q => Math.abs(q.T - t - S.fl) < 0.44)) t += 0.06; Q.push({ k, t0: t, T: t + S.fl, gr: t - 0.3, i }); K.push([t - 0.22, H[0], 0.13], [t - 0.08, H[1], 0.13, 'out'], [t, H[2], 0.07, 'in'], [t + 0.1, H[3], 0.1, 'out']); });
  Q.sort((p, q) => p.T - q.T); const to = jgWho(F, a, n); Q.forEach((q, i) => { q.to = to[i].id; q.b = i; }); const last = Q[n - 1].T; K.push([Math.max(t + 0.42, last - 0.02), 'ta', 0.24]);
  sfkSet(F, a, K, Q.map((q, i) => { const S = STL_ST[q.k]; return sfkB(a, q.T, to[i], { wt: S.wt, str: S.str, big: S.big, stl: q.k, stlI: i }); }), { P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.4, dur: 0.1 } }); a.stl = Q; a.move = Object.assign({}, a.move, { tail: [[0.3, 'ta', 0], [0.6, 'idle', 0.24]], end: 1.0 });
}
function stlTwoPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, d] = jgBeat(F, a, STL_BT.stlTwo), fl = 0.4, t0 = 0.94 + w, K = [[0.24, 'grF', 0.2], [0.42, 'twA', 0.16]], Q = [{ k: 'plate', t0, T: t0 + fl, to: g.id, gr: 0.26, i: 0, b: 0 }, { k: 'plate', t0: t0 + d, T: t0 + d + fl, to: g.id, gr: 0.26, i: 1, b: 1, far: true }];
  // round once with one in each hand, and out comes the first of them. The other arm's still on its way
  if (w > 0.2) K.push([t0 - 0.3, 'twA2', 0.24]); K.push([t0 - 0.08, 'twB', 0.2], [t0, 'twC', 0.07, 'in'], [t0 + Math.max(0.12, d - 0.14), 'twD', 0.12, 'out'], [t0 + d, 'twE', 0.07, 'in'], [t0 + d + 0.12, 'twF', 0.1, 'out']);
  sfkSet(F, a, K, Q.map((q, i) => sfkB(a, q.T, g, { wt: 5, str: i ? 0.8 : 0.66, big: i > 0, stl: 'plate', stlI: i })), { P: [[0, u.x, 0], [0.5, u.x + 4, 0], [t0, u.x - 5, 0, 'in'], [t0 + d, u.x - 9, 0], [t0 + d + 0.5, u.x, 0]], fl: [[0, 1]], home: { at: 0.3, dur: 0.2 } }); a.stl = Q; a.move = Object.assign({}, a.move, { tail: [[0.26, 'twF', 0], [0.5, 'ta', 0.2], [0.8, 'idle', 0.2]], end: 0.98 });
}
function stlVasePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, STL_BT.stlVase), gy = sfkGy(a, g, 2), X = g.x + STL_AT.vase, x1 = X + 62, t1 = 1.02 + (u.x - x1) / 150, T = t1 + 0.56 + w, K = [[0.2, 'dk', 0.18], [0.44, 'dk2', 0.14], [0.8, 'hvA', 0.3, 'out'], [0.98, 'hvW', 0.16]], P = [[0.8, u.x, 0], [0.98, u.x + 3, 1], [lerp(0.98, t1, 0.4), lerp(u.x, x1, 0.34), 14, 'lin'], [t1, x1, gy, 'lin']];
  // that's a lot of vase
  let t = t1; for (let i = 0; i < Math.round(w / 0.46); i++) { K.push([t + 0.2, i & 1 ? 'hvL' : 'hvR', 0.18], [t + 0.44, i & 1 ? 'hvR' : 'hvL', 0.22]); P.push([t + 0.22, x1 + (i & 1 ? -7 : 9), gy], [t + 0.46, x1 + (i & 1 ? 8 : -6), gy]); t += 0.46; }
  K.push([T - 0.34, 'hvB', 0.18], [T - 0.1, 'hvC', 0.18, 'out'], [T, 'hvD', 0.08, 'in']); P.push([T - 0.34, x1 + 4, gy], [T - 0.1, X + 16, gy, 'in'], [T, X, gy, 'lin']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 12, str: 1.75, big: true, stl: 'vase' })], { P, fl: [[0, 1]], T, t1, past: true }); a.stlV = { up: 0.44, T, g: g.id }; stlHome(a, T, [[0.12, 'hvE', 0.08, 'out'], [0.5, 'hvE', 0], [0.7, 'du', 0.16], [0.82, 'du2', 0.1], [0.94, 'du', 0.1]], X + 4, gy, 1.08, 1.0);
}
// back round the end of the table on foot
function stlHome(a, T, tail, x, gy, at, dur, o = {}) {
  const u = a.actor, S = a.sf, pz = o.pose || 'walk'; S.P.push([T + at, x, gy], [T + at + dur * 0.8, u.x - 10, 13 + (gy - 13) * 0.2, 'lin'], [T + at + dur, u.x, 0, 'lin']); S.fl.push([T + at + 0.02, 0], [T + at + dur + 0.06, 1]); S.home = { at: 9, dur: 1 }; const L = tail.filter(q => q[0] < at); L.push([at + 0.08, pz, 0.16], [at + dur - 0.04, pz, 0], ...(o.more || [[at + dur + 0.2, 'idle', 0.22]])); a.move = Object.assign({}, a.move, { tail: L, end: at + dur + (o.end || 0.24) });
}
function stlFoldPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, d] = jgBeat(F, a, STL_BT.stlFold), gy = sfkGy(a, g, 2), X = g.x + STL_AT.fold, T1 = 1.5 + (u.x - X - 60) / 330 + w, T2 = T1 + d, X2 = g.x + STL_AT.slap, up = 0.56, K = [[0.24, 'clA', 0.2], [0.4, 'clA', 0], [0.5, 'clB', 0.08, 'in'], [0.68, 'clB', 0], [0.86, 'tbL', 0.16], [1.0, 'tbU', 0.14]], P = [[0.86, u.x, 0], [1.0, u.x + 5, 4]];
  // she can hold that open as long as she likes
  P.push([T1 - 0.36 - w, X + 34, gy, 'step']); if (w > 0.2) { K.push([T1 - 0.36 - w * 0.5, 'tbU2', w * 0.45], [T1 - 0.34, 'tbU', w * 0.4]); P.push([T1 - 0.34, X + 28, gy]); } K.push([T1 - 0.1, 'tbO', 0.2, 'out'], [T1, 'tbC', 0.07, 'in'], [T1 + 0.12, 'tbC2', 0.08]); P.push([T1 - 0.1, X + 4, gy, 'out'], [T1, X, gy, 'in'], [T1 + 0.14, X + 1, gy]);
  K.push([T1 + 0.26, 'tbP', 0.12, 'out']); P.push([T1 + 0.3, X2 + 22, gy, 'out', 0, 5]); if (d > 0.8) K.push([T2 - 0.36, 'tbQ', d - 0.72]); K.push([T2 - 0.1, 'tbR', 0.2, 'out'], [T2, 'tbS', 0.07, 'in']); P.push([T2 - 0.1, X2 + 20, gy], [T2, X2, gy, 'in']);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 8, str: 0.85, stlF: 0 }), sfkB(a, T2, g, { wt: 10, str: 1.05, big: true, stlF: 1 })], { P, fl: [[0, 1]], T1, T2, up, past: true }); a.stlT = { off: 0.86, on: T2 + 1.86, up: 0.5 };
  stlHome(a, T2, [[0.13, 'tbT', 0.08, 'out'], [0.4, 'tbT', 0]], X2 + 4, gy, 0.5, 1.1, { pose: 'cry', more: [[1.76, 'tbL', 0.14], [1.86, 'sn', 0.1, 'in'], [2.06, 'sn', 0], [2.3, 'rn', 0.16], [2.7, 'rn2', 0.3], [3.0, 'ta', 0.18], [3.24, 'idle', 0.2]], end: 1.66 });
}
function stlTixPlan(F, a) { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]] }; jgLead(a, [[0.24, 'txA', 0.2], [0.56, 'txB', 0.2], [0.86, 'txA', 0.2], [1.16, 'txB', 0.2], [1.6, 'txB', 0], [1.86, 'idle', 0.22]]); a.stlX = 1; se5Due(F, a.t0 + 0.9, () => { const J = gooMate(F, u, 'jouster'); if (!J || u.down) return; J.stlTix = Math.min(3, (J.stlTix || 0) + 1); fightEmit(F, 'stlTix', { unit: J, by: u, n: J.stlTix }); }); }
// the engine's side: what happens to the goods
const stlPurse = (F, n) => { F.stlGold = (F.stlGold || 0) + n; if (typeof Run !== 'undefined' && Run && Run.s && typeof App !== 'undefined' && App.F === F && App.runKind) Run.s.gold = Math.max(0, Math.round((Run.s.gold || 0) + n)); };
function stlCatch(F, a, b, u, h) {
  const k = b.def.stl, N = gooMate(F, u, 'netmender'); let got = 'none', n = 0;
  if (N && !N.broken && k !== 'vase' && k !== 'fish' && k !== 'bomb') { got = 'net'; u.stlBack = Math.min(1, (u.stlBack || 0) + 1); }          // (an old man's net gets there first)
  else if (k === 'potion') { const P = fightPouch(F); if (P && (P.potion || 0) < pouchMax() && (F.stlGot || 0) < STL_BOTTLES) { P.potion = (P.potion || 0) + 1; F.stlGot = (F.stlGot || 0) + 1; got = 'pouch'; } else { got = 'focus'; fightGain(h, 1); } }
  else if (k === 'pot') { got = 'focus'; fightGain(h, 1); } else if (k === 'plate') { got = 'gold'; n = 3; stlPurse(F, n); } else if (k === 'vase') { got = 'vase'; n = STL_SOLD; stlPurse(F, n); }
  else if (k === 'fish' || k === 'bomb') { got = 'back'; se5Due(F, b.L + STL_BACK, () => { if (u.down) return; const m = Math.min(u.hp - 1, Math.max(1, Math.round(u.hpMax * (k === 'bomb' ? 0.055 : 0.02)))); if (m > 0) { fightHurt(F, u, m); F.stats.dealt += m; } fightEmit(F, 'stlBack', { unit: u, by: h, k, dmg: Math.max(0, m) }); }); }
  b.stlGot = got; fightEmit(F, 'stlCatch', { unit: h, by: u, k, got, n, net: got === 'net' ? N : null });
}
const stlM = (name, prep, o) => Object.assign({ name, who: 'stallholder', ranged: true, delay: 1.05, camTall: 92, prep, lead: [], blows: [{ at: 2, input: 'guard', wt: 6, str: 0.7, big: true, keys: [] }], tail: [], end: 1.2 }, o);
Object.assign(MOVES, {
  stlGo: stlM('Everything Must Go', stlGoPlan, { spread: 'row', mix: true, wild: true }), stlVase: stlM('Genuine Article', stlVasePlan, {}), stlFold: stlM("The Tablecloth's Extra", stlFoldPlan, {}), stlTwo: stlM('Two for One', stlTwoPlan, {}), stlTix: stlM('Tickets', stlTixPlan, { bare: true, blows: [], end: 1.9, delay: 0.8 }),
});
KITS.stallholder = { name: 'Stallholder', art: 'stallholder', hp: 1480, stats: { str: 74, mag: 20, def: 16, res: 18, spd: 33, eva: 3 }, stagger: 34, weak: ['fire'], resist: [], pickY: 46, moves: ['stlGo', 'stlVase', 'stlFold', 'stlTwo', 'stlTix'], trFav: 'focus',
  trAfter: (F, u, a, b) => { if (!u.stlGift) { u.stlGift = 1; fightEmit(F, 'stlGift', { unit: u }); } void a; void b; },
  ai: (F, u) => { const m = u.mem, J = gooMate(F, u, 'jouster'); if (J && (J.stlTix || 0) < 3 && m.n && sfkAgo(u, 'stlTix') > 2 && F.rng() < 0.7) return sfkSay(u, 'stlTix'); if (!m.n) return sfkSay(u, 'stlGo'); return sfkPick(F, u, [['stlGo', u.stlGift || u.stlBack ? 2.4 : 1.2], ['stlVase', 1], ['stlFold', 1], ['stlTwo', 0.9]]); } };
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = stlIs(u) && b.def && b.def.stl && b.grade && !b.stlSeen; if (his) b.stlSeen = true; const h = his ? b.tgt || a.target : null, r = fr0.apply(this, arguments);
    if (his && h) { if (se5Clean(b)) stlCatch(F, a, b, u, h); else if (b.grade !== 'good' && b.grade !== 'clean' && b.grade !== 'dodge') { stlPurse(F, -STL_FEE); fightEmit(F, 'stlBroke', { unit: h, by: u, k: b.def.stl, n: STL_FEE }); } }
    return r;
  };
}
{ const load = () => {
  sfkFights('stallholder', 'The Stallholder', { x: 484 }); for (const e of ['', 'Act']) if (FIGHTS['stallholder' + e]) FIGHTS['stallholder' + e] = Object.assign({}, FIGHTS['stallholder' + e], { field: 'raftmarket' });
  SFK_STAT.push((F, u, add) => { if (stlIs(u)) { add('stlBuy'); if (u.stlGift) add('stlGift'); } if (u.stlTix) add('stlTix', { n: u.stlTix }); });
  sfkGloss([
    { id: 'stlBuy', name: 'You Break It, You Bought It', icon: 'stlBuy', short: 'Block what she throws CLEAN to catch it. Miss, and it costs 5 gold.', full: 'Everything the Stallholder throws is for sale. A clean block catches it: the first two potions go in the pouch and later ones give 1 Focus, tea gives 1 Focus, plates are worth 3 gold and the big vase 10. A fish or a lit bomb goes back at her. A miss breaks it and costs 5 gold.' },
    { id: 'stlGift', name: 'She Likes a Deal', icon: 'stlGift', short: 'The party made a trade. Her next throw is a potion.', full: 'She saw two fighters make a trade, and she likes a deal. The first thing she throws in her next Everything Must Go is a potion.' },
    { id: 'stlTix', name: 'Tickets Sold', icon: 'stlTix', short: 'More people are watching. Each ticket sale makes his tilts do 15% more.', full: 'The Stallholder is selling tickets for the Jouster. Each time she does, his tilts do 15% more damage, up to 45%. Beat her first and she cannot sell any more.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
