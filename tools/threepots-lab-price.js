// Three Pots, the lab: from what cards are worth to what they should cost. See threepots-lab.js.
//   v[i]     what card i is worth by itself, in points. A point is what one more on the number of a blank card is worth
//   q[i][j]  what i and j are worth together, beyond that, when both are in your hand
// You hold 7 of your 12, so two cards of a deck are in your hand together 6 times in 11 that the first one is: a deck is worth the sum of v, plus 6/11 of the sum of q.
// The rule: a cost is right when the best deck you can build with the card is as good as the best you can build without it. If the deck with it is better the card
// is too cheap, and everyone must play it; if worse it is too dear, and nobody should. So: find both decks for every card, move every cost a little, and go round
// again until nothing moves. (What two cards are worth together ends up shared between them, so a card is a bargain in a deck made for it and a poor buy in any other.)
const KAPPA = 6 / 11, N = 12, { ALLIN } = require('./threepots-lab-fit.js');
// (Since 2026-12-24 a cost is mana, and is paid in the game. What balance() finds is then how many points too good or too bad a card is at the price it has now, and
// prices(), at the end, turns that into the price that would make it fair)
// points: the straight line through the ten blanks turns a worth into a number of points
// now: what every card costs at present (its place in CARDS). v is then what it is worth at that price, and gross what it is worth before
function points(R, L, now) {
  const b = L.BLANKS.map(i => R.main[L.IX[i]]), my = b.reduce((x, y) => x + y) / b.length, mx = (b.length - 1) / 2, k = b.reduce((s, y, x) => s + (x - mx) * (y - my), 0) / b.reduce((s, _, x) => s + (x - mx) ** 2, 0), n = Math.round(Math.sqrt(R.pair.length));
  const off = p => (R.price[0] * (p - 3) + R.price[1] * (p - 3) ** 2) / k, gross = L.CARDS.map(i => mx + (R.main[L.IX[i]] - my) / k);
  return { k, off, now, curve: Math.max(0, -R.curve / 10 / k), gross, blanks: b.map(v => mx + (v - my) / k), v: gross.map((g, i) => g + off(now[i])), se: L.CARDS.map(i => R.se[L.IX[i]] / k), q: L.CARDS.map(i => Float64Array.from(L.CARDS, j => R.pair[L.IX[i] * n + L.IX[j]] / k)) };
}
// (bent: what a deck loses by what its cards cost in all. Seven of the twelve are in your hand)
const bent = (V, P) => -V.curve * (P * 7 / 12 - ALLIN) ** 2, priceSum = (V, D) => D.reduce((s, i) => s + V.now[i], 0);
const worth = (V, D) => { let s = bent(V, priceSum(V, D)); for (let a = 0; a < D.length; a++) { s += V.v[D[a]]; for (let b = a + 1; b < D.length; b++) s += KAPPA * V.q[D[a]][D[b]]; } return s; };
// the best twelve from the cards in own (places in V.v) that cost no more than max. inn: must hold this card. out: must not
// o.pay: count what a deck costs against it, a point for a point (then max is not needed): the deck that gives the most for its cost
function best(V, cost, own, max, o = {}) {
  let L = own.filter(i => i !== o.out && i !== o.inn), top = null, topS = -1e9; const n = L.length; if (n < N) return null;
  for (let go = 0; go < (o.tries || 3); go++) {
    const D = [], used = new Uint8Array(V.v.length); if (o.inn != null) { D.push(o.inn); used[o.inn] = 1; }
    if (go === 0 && o.from) for (const i of o.from) if (D.length < N && !used[i] && i !== o.out) { D.push(i); used[i] = 1; }
    while (D.length < N) { const i = L[Math.random() * n | 0]; if (!used[i]) { used[i] = 1; D.push(i); } }
    let c = D.reduce((s, i) => s + cost[i], 0), s = worth(V, D), pr = priceSum(V, D); const net = o.pay ? () => s - c : () => s; const lock = o.inn != null ? 1 : 0, steps = o.steps || 2600, over = o.pay ? x => x + Math.max(0, x - max) * 3 : x => Math.max(0, x - max) * 3;
    for (let t = 0; t < steps; t++) {
      const T = 1.6 * (1 - t / steps) ** 2 + 0.02, a = lock + (Math.random() * (N - lock) | 0), x = L[Math.random() * n | 0]; if (used[x]) continue; const y = D[a], qx = V.q[x], qy = V.q[y]; let d = V.v[x] - V.v[y];
      for (let b = 0; b < N; b++) if (b !== a) d += KAPPA * (qx[D[b]] - qy[D[b]]); const pr2 = pr + V.now[x] - V.now[y]; d += bent(V, pr2) - bent(V, pr); const c2 = c + cost[x] - cost[y], gain = d - over(c2) + over(c); if (gain > 0 || Math.random() < Math.exp(gain / T)) { D[a] = x; used[x] = 1; used[y] = 0; s += d; c = c2; pr = pr2; }
      if (net() > topS && c <= max + 1e-9) { topS = net(); top = D.slice(); } }
  }
  return top && { s: topS, D: top };
}
// the costs at which no card is a must and none is a waste. S: lists of cards a player may have (places). A deck pays a point of cost for a point of worth, so a
// cost is in the yardstick's points, and the best deck of all comes out worth just what it costs, as twelve blanks do
function balance(V, S, o = {}) {
  const n = V.v.length, cost = Float64Array.from(o.from || V.v), gap = new Float64Array(n), rounds = o.rounds || 30, log = [], top = [], late = new Float64Array(n); let lates = 0;
  for (let r = 0; r < rounds; r++) {
    const g = new Float64Array(n), w = new Float64Array(n), sc = r < rounds / 2 ? 0.6 : 0.3; let net = 0;
    for (const own of S) { const A = best(V, cost, own, 1e9, { pay: 1, tries: 5 }); net += A.s / S.length; if (r === rounds - 1) top.push(A.D);
      for (const i of own) { const has = A.D.includes(i), B = best(V, cost, own, 1e9, { pay: 1, [has ? 'out' : 'inn']: i, from: A.D, tries: 2, steps: 1500 }); g[i] += has ? Math.max(0, A.s - B.s) : Math.min(0, B.s - A.s); w[i]++; } }
    let big = 0; for (let i = 0; i < n; i++) if (w[i]) { gap[i] = g[i] / w[i]; big = Math.max(big, Math.abs(gap[i])); } log.push(+big.toFixed(2)); if (o.fixed) return { cost, gap, log, net };
    for (let i = 0; i < n; i++) cost[i] += sc * gap[i] + net / N * 0.7;
    if (r >= rounds / 2) { lates++; for (let i = 0; i < n; i++) late[i] += cost[i]; }          // (near the end the costs only jitter about where they belong: the middle of that is the answer)
  }
  return { cost: late.map(c => c / lates), gap, log, top };
}
// what a mana is worth, in points: a smooth line, which may bend. drop(p) is what costing p takes off a card; back(d) the price that takes off d
function manaLine(V) {
  // (never a line that says dearer is better: at the ends, where there are few games, luck can bend it up)
  const D = [0]; for (let q = 1; q <= 120; q++) D.push(D[q - 1] + Math.min(-0.012, V.off(q / 10) - V.off((q - 1) / 10))); const drop = p => { const q = Math.max(0, Math.min(11.99, p)) * 10, k = Math.floor(q); return D[k] + (D[k + 1] - D[k]) * (q - k); };
  return { drop, back: d => { let lo = 0, hi = 11.9; for (let n = 0; n < 40; n++) { const m = (lo + hi) / 2; if (drop(m) > d) lo = m; else hi = m; } return (lo + hi) / 2; } };
}
// from what every card is worth before its price is taken off, to prices: every card is left worth the same, and the average card costs `mean`
function prices(gross, line, mean, max) {
  let lo = -20, hi = 30, P = null; const at = C => gross.map(g => Math.max(1, Math.min(max, line.back(C - g)))); for (let n = 0; n < 50; n++) { const C = (lo + hi) / 2; P = at(C); if (P.reduce((s, x) => s + x, 0) / P.length > mean) lo = C; else hi = C; }
  return P;
}
// The same, with a set number of cards at every price. A mana is worth little on a cheap card and a lot on a dear one, so prices that are fair to the last tenth
// bunch up at 1 and 5, and a deck of those has no 2 or 3 to play. This keeps the order (the best cards cost the most) and shares the prices out: share[k] parts of
// the cards cost k + 1. off: how many points too good (more than 0) or too bad each card then is, beside the middle one
function shared(gross, line, share) {
  const n = gross.length, by = gross.map((_, i) => i).sort((a, b) => gross[a] - gross[b]), all = share.reduce((s, x) => s + x, 0), cost = Array(n); let upTo = 0, k = 0; const ends = share.map(x => Math.round((upTo += x) / all * n));
  by.forEach((i, r) => { while (r >= ends[k]) k++; cost[i] = k + 1; }); const net = gross.map((g, i) => g + line.drop(cost[i])), mid = net.slice().sort((a, b) => a - b)[n >> 1]; return { cost, off: net.map(x => x - mid) };
}
module.exports = { shared, points, worth, best, balance, manaLine, prices, KAPPA };
