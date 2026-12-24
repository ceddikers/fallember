// THREE POTS, THE LAB: works out what every card should cost, by playing. (2026-12-22, the user: "develop a system and engine to help determine what a card
// should cost after tons of testing. The cards shouldn't have arbitrary costs ... but rather costs that truly are determined by their effectiveness".)
// (Until 2026-12-24 a cost was what a card took up of a deck's limit. Now it is mana, paid when the card is played.)
//
// After the mana, or many cards' rules, were changed, run these:
//   node tools/threepots-lab.js play        plays games and writes them down: 3 minutes of the quick player, then 12 minutes of the good one
//   node tools/threepots-lab.js price       works out the prices from those games and writes tools/threepots-costs.js, which the game reads
//        then both again, two or three times: a card's price changes how it is played. All the games so far count each time, so it gets surer as it goes. Stop when few
//        prices still move. (--share 16,26,24,16,11,9,9: how many cards cost 1, 2, 3 and so on. --fair: no such shares, only the price that is fair. --prior and --pairs: what cards
//        and pairs were worth in earlier rules, as a first guess)
//   node tools/threepots-lab.js prove       new games: is a deck of the dearest cards too good, or one of the cheapest? How good are the five plans, and decks thrown together?
//   node tools/threepots-lab.js cards       is any card a must, or a waste? (half a minute, no games)
//   node tools/threepots-lab.js houses      the house rules: does going first matter, and is a deck of any one kind hopeless, or a sure thing, at some table?
//   node tools/threepots-lab.js town        everyone in town: how often a careless, a thoughtful and a strong player beat them, with a deck they could have by then
//   node tools/threepots-lab.js add xAllIn --from rules-298d281a   one new card, and nothing else changed: brings the old games over and plays 4 minutes with the new card in one of the
//                                           two hands. Then price --only xAllIn, which leaves every other card's price as it was. A few at once: add xDrake,xTwo and price --only xDrake,xTwo.
//                                           The same for cards whose rule was changed. (Give the new card a price by hand first: a guess will do)
//   node tools/threepots-lab.js check       the game's quick way of copying the table gives the same games as the plain way (a minute at most)
// Options: --mins 12 (play: longer is surer, and it adds to the games already there)  --workers 10  --games 40 (prove, town)  --before (town: with the old one-move brain)  --plain (town: without the house rules)  --only <a rule's id> (houses)  --at <a person's id>, --who careless, thoughtful or strong (town)  --dir <where the games are kept>  --dry (price: only say)  --gift 0.4 (price: how much less than fair a special card costs, so that winning one makes your deck better)  --prior <file> (price: a first guess for each card's worth, { card: points })
// The games are kept in tools/threepots-lab-games (git leaves it alone), in a folder for each set of rules: change what a card does or costs and the lab starts a new
// one, because the old games were played with another card. Changing only the words on a card changes nothing.
//
// How a price is found
//   1. A yardstick: ten blank cards with the numbers 0 to 9 and nothing written on them, for 3 mana each. One more on the number is one point. And every card's price goes
//      up or down by 1 now and then from game to game: that says how many points a mana is worth.
//   2. A good player. It tries its best few moves by playing each out to the end many times, against hands it can only guess at. It beats the game's own quick brain
//      9 times in 10. (The quick brain looks one move ahead, and thinks little of a card that pays later.)
//   3. Games. Any seven cards against any seven, more than half of the hands leaning to one suit as real decks do. Each game says something about all fourteen cards.
//   4. Worth. From all the games at once: what each card adds by itself at the price it has, and what each two add together (threepots-lab-fit.js).
//   5. The price. Right when the best deck you can build with a card is as good as the best you can build without it (threepots-lab-price.js). A card that is better
//      than that costs more mana the next time, by as much as a mana is worth; a worse one costs less.
const fs = require('fs'), path = require('path'), L = require('./threepots-lab-core.js'), { play } = require('./threepots-lab-play.js'), F = require('./threepots-lab-fit.js'), Q = require('./threepots-lab-price.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1] == null || process.argv[i + 1].startsWith('--') ? true : process.argv[i + 1]; }, cmd = process.argv[2], DIR = path.join(arg('dir', path.join(__dirname, 'threepots-lab-games')), 'rules-' + L.RULESET), workers = arg('workers') ? +arg('workers') : undefined, OUT = path.join(__dirname, 'threepots-costs.js');
const { CARDS, DEFS, FOES, P } = L, n = CARDS.length, all = CARDS.map((_, i) => i), plain = all.filter(i => !DEFS[CARDS[i]].sig), sig = all.filter(i => DEFS[CARDS[i]].sig), ids = D => D.map(i => CARDS[i]), at = D => D.map(i => CARDS.indexOf(i)), mean = L => L.reduce((a, b) => a + b, 0) / L.length;
const files = k => (fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.startsWith(k) && f.endsWith('.bin')).map(f => path.join(DIR, f)) : []);
const FREE = CARDS.map(() => 0), priceNow = CARDS.map(i => L.P.priceOf(i));
// what the games say. The quick player's millions of games say well which pairs go together; the good player's say how much. So the first is the starting guess for the second
function learn(o = {}) {
  const quick = files('quick'), deep = files('deep'); if (!deep.length) throw new Error('no games yet for the rules as they are now (' + DIR + '): run play first'); const N = kept().length; let prior = null, fast = null;
  if (quick.length) { const q = F.fit(F.read(quick), N, { rounds: 2 }); prior = q.pair; fast = Q.points(q, L, priceNow).gross; }
  // (a card that only had its number changed goes with the same cards as before: its old pairs are the first guess for its new ones)
  const K = kept(), was = K.map(c => { const k = K.indexOf('old:' + c); return k < 0 ? K.indexOf(c) : k; }); if (prior && was.some((k, i) => k !== i)) { const q = prior.slice(); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (was[i] !== i || was[j] !== j) q[i * N + j] = prior[was[i] * N + was[j]]; prior = q; }
  // (--pairs: pairs known from earlier rules, { 'a+b': points }. The good games say how far they still hold: R.lean, 1 is all the way. Found 2026-12-24: the pairs from before mana held to 1.0, the quick games' own to only 0.2)
  if (arg('pairs')) { const q = new Float64Array(N * N); for (const [ab, v] of Object.entries(JSON.parse(fs.readFileSync(arg('pairs'), 'utf8')))) { const [i, j] = ab.split('+').map(c => L.IX[c]); if (i != null && j != null) q[i * N + j] = q[j * N + i] = v * 0.11; } prior = q; }
  const buf = F.read(deep), R = F.fit(buf, N, { prior, keep: o.keep }); const V = Q.points(R, L, priceNow); if (fast) V.said = steady(V, fast); return { R, V, buf };
}
// Good games are slow to play, so luck still moves each card's worth. A first guess for it comes from the quick player's games and, with --prior, from what it was
// worth in earlier rules (a file: { card: points }). How far that guess can be trusted is measured on all the cards at once; each card then lies between the guess and its own games
function steady(V, fast) {
  const old = arg('prior') ? JSON.parse(fs.readFileSync(arg('prior'), 'utf8')) : null, X = all.map(i => [1, fast[i], ...(old ? [old[CARDS[i]] == null ? 3.4 : old[CARDS[i]]] : [])]), m = X[0].length; let real = 0.3, guess, w;
  // (cards with many games of their own say more about how good the guess is. A few rounds: how good it is says how much each card counts)
  for (let r = 0; r < 12; r++) { w = all.map(i => 1 / (V.se[i] ** 2 + real)); const A = X[0].map((_, a) => X[0].map((_, b) => X.reduce((s, x, i) => s + w[i] * x[a] * x[b], 0) + (a === b ? 1e-6 : 0))), B = F.solve(A, X[0].map((_, a) => X.reduce((s, x, i) => s + w[i] * x[a] * V.gross[i], 0)));
    guess = X.map(x => x.reduce((s, v, a) => s + v * B[a], 0)); const W2 = w.reduce((s, x) => s + x * x, 0); real = Math.max(0.05, all.reduce((s, i) => s + w[i] ** 2 * ((guess[i] - V.gross[i]) ** 2 * n / (n - m) - V.se[i] ** 2), 0) / W2); }
  const k = V.se.map(s => real / (real + s * s)); V.v = V.v.map((v, i) => v + (1 - k[i]) * (guess[i] - V.gross[i])); V.sure = mean(V.se.map((s, i) => Math.sqrt(k[i]) * s));
  return `each card: ${(100 * mean(k)).toFixed(0)}% its own games, the rest a first guess from the quick games${old ? ' and what it was worth before' : ''} (the guess is off by ${Math.sqrt(real).toFixed(2)}, luck by ${mean(V.se).toFixed(2)}). Together: to within ${V.sure.toFixed(2)}`;
}
// lists of cards a player may have: the ones you start with, with some you have won, with all of them
const having = () => [plain, ...[10, 10, 20, 20].map(k => plain.concat(P.shuffle(sig).slice(0, k))), all];
// (four times over, with other cards won, and the middle of the four)
function price(V, seed = 1, times = 4) { const R = []; for (let k = 0; k < times; k++) { L.seed(seed * 100 + k); R.push(Q.balance(V, having())); } const cost = Float64Array.from(all, i => mean(R.map(r => r.cost[i]))); return { cost, runs: R, wobble: Math.sqrt(mean(all.map(i => mean(R.map(r => (r.cost[i] - cost[i]) ** 2))))) }; }

function favourites(V) {
  const wins = d => 100 / (1 + Math.exp(-d * 7 / 12 * V.k)) - 50; L.seed(9); const sets = Array.from({ length: 12 }, (_, i) => (i < 3 ? all : plain.concat(P.shuffle(sig).slice(0, 4 + i * 2))));
  const c = Float64Array.from(FREE), waste = new Float64Array(n), must = new Float64Array(n), h = new Float64Array(n);
  for (const own of sets) { let A = Q.best(V, c, own, 1e9, { tries: 14, steps: 5000 }); const W = [], M = [];
    for (const i of own) { const a = Q.best(V, c, own, 1e9, { inn: i, from: A.D, tries: 5, steps: 3000 }), b = Q.best(V, c, own, 1e9, { out: i, from: A.D, tries: 5, steps: 3000 }); W[i] = a.s; M[i] = b.s; if (a.s > A.s) A = a; if (b.s > A.s) A = b; }
    for (const i of own) { h[i]++; waste[i] += wins(A.s - W[i]); must[i] += wins(A.s - M[i]); } }
  console.log('If you insist on a card you like, how many games in 100 does it lose you? And if you do not have a card, how many does that lose you?');
  for (const [say, X] of [['insisting on a card', waste], ['going without one', must]]) { const v = all.map(i => X[i] / h[i]), top = all.slice().sort((a, b) => v[b] - v[a]); console.log(`   ${say.padEnd(20)} loses you ${mean(v).toFixed(1)} on average, ${v[top[0]].toFixed(1)} at worst; over 3 for ${v.filter(x => x > 3).length} cards   (${top.slice(0, 8).map(i => DEFS[CARDS[i]].name + ' ' + v[i].toFixed(1)).join(', ')})`); }
}

// (which number stands for which card in the games kept here)
// (after the cards of today come those that were changed, as they were: 'old:xDrake'. Their games still say what the other thirteen cards were worth)
const kept = () => { try { return JSON.parse(fs.readFileSync(path.join(DIR, 'cards.json'), 'utf8')); } catch (e) { return L.ALL; } }, names = (old = kept().slice(L.ALL.length)) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(path.join(DIR, 'cards.json'), JSON.stringify(L.ALL.concat(old))); };
// (plain cards of one suit have the same rule, so only the number can make one better: luck in the games must not make a Blade 3 dearer than a Blade 4. Each lies mostly on the
// line through the four of its suit, and never below the one before it)
function inOrder(gross) {
  const sets = ['b', 'c', 'l', 's'].map(s => all.filter(i => new RegExp(`^${s}\\d$`).test(CARDS[i])).sort((a, b) => DEFS[CARDS[a]].val - DEFS[CARDS[b]].val)); let up = 0, sq = 0; const mid = sets.map(S => [mean(S.map(i => DEFS[CARDS[i]].val)), mean(S.map(i => gross[i]))]);
  sets.forEach((S, k) => S.forEach(i => { const x = DEFS[CARDS[i]].val - mid[k][0]; up += x * (gross[i] - mid[k][1]); sq += x * x; })); const slope = Math.max(0.3, up / sq);
  sets.forEach((S, k) => { let was = -99; for (const i of S) { gross[i] = was = Math.max(was + 0.15, 0.3 * gross[i] + 0.7 * (mid[k][1] + slope * (DEFS[CARDS[i]].val - mid[k][0]))); } }); return gross;
}
const CMD = {
  async play() {
    names(); const mins = +arg('mins', 12), s = Date.now() % 1e5 | 0, q = await play({ brain: 'quick', secs: Math.min(180, mins * 12), seed: s, workers, file: path.join(DIR, `quick-${s}.bin`) }); console.log(`${q.games} quick games`);
    const d = await play({ brain: 'deep', secs: mins * 60, seed: s + 1, workers, file: path.join(DIR, `deep-${s}.bin`) }); console.log(`${d.games} good games, in ${DIR}`);
  },
  // one new card, or a few with commas between them; a card that was in the old games and does something else now counts as new too. The old games are still true of every other card, so they are kept: each card's number in them is looked up by name (cards.json, beside the games) and written as it is now
  async add() {
    const list = process.argv[3].split(','), id = list.length > 1 ? list : list[0], from = path.join(path.dirname(DIR), String(arg('from', ''))), s = Date.now() % 1e5 | 0; for (const c of list) if (!CARDS.includes(c)) throw new Error('no such card: ' + c);
    if (arg('from')) { const was = JSON.parse(fs.readFileSync(path.join(from, 'cards.json'), 'utf8')), was1 = c => { if (!list.includes(c)) return c; let n = 'old:' + c; while (was.includes(n)) n = 'old:' + n; return n; }, old = was.filter(c => c.startsWith('old:') || list.includes(c)).map(was1), to = was.map(c => { const k = old.indexOf(was1(c)); return k >= 0 ? L.ALL.length + k : L.IX[c] == null ? 255 : L.IX[c]; }); names(old);
      for (const f of fs.readdirSync(from).filter(f => f.endsWith('.bin'))) { const b = F.read(path.join(from, f)), out = Buffer.from(b); for (let i = 0; i < b.length; i++) if (i % F.SIZE < 14 && (out[i] = to[b[i]]) === 255) throw new Error('a card in the old games is gone: ' + was[b[i]]); fs.writeFileSync(path.join(DIR, f), out); console.log(f, b.length / F.SIZE, 'games brought over'); } }
    names(); const d = await play({ brain: 'deep', must: id, secs: +arg('mins', 4) * 60, seed: s, workers, file: path.join(DIR, `deep-${list[0]}${list.length > 1 ? '-and-' + (list.length - 1) : ''}-${s}.bin`) }); console.log(`${d.games} good games with ${list.map(c => DEFS[c].name).join(', ')}`);
  },
  async price() {
    const { R, V } = learn(), B = price(V), zero = mean(V.blanks.slice(0, 3)), line = Q.manaLine(V), mid = mean(Array.from(B.cost)), last = L.P.manaAt(L.P.MANA.turns, false), max = Math.min(9, last);
    const gross = inOrder(CARDS.map((c, i) => B.cost[i] - mid - line.drop(priceNow[i]))), want = +arg('mean', mean(priceNow)), fair = Q.prices(gross, line, want, max), gift = +arg('gift', 0.4), kind = i => (DEFS[CARDS[i]].sig ? gift * (line.drop(3) - line.drop(4)) : 0), SH = arg('fair') ? null : Q.shared(gross.map((g, i) => g - kind(i)), line, String(arg('share', '16,26,24,16,11,9,9')).split(',').map(Number)), cost = SH ? SH.cost : fair.map((c, i) => Math.max(1, Math.round(DEFS[CARDS[i]].sig ? c - gift : c))), V2 = V.v.map((v, i) => v + line.drop(cost[i]) - line.drop(priceNow[i]));
    console.log(`${R.games} good games (${path.basename(DIR)}). A card's worth is known to within ${V.se[0].toFixed(2)} points, and the four balancings differ by ${B.wobble.toFixed(2)}`);
    if (V.said) console.log(V.said); console.log(`what is known of pairs holds to ${R.lean.toFixed(2)} (1 is all the way; the games alone say ${R.trust ? R.trust.map(x => x.toFixed(2)).join(' give or take ') : '-'})`); console.log(`Blanks 0 to 9 are worth ${V.blanks.map(b => (b - zero).toFixed(1)).join(' ')}. One mana is ${(line.drop(2) - line.drop(3)).toFixed(2)} points near 2, ${(line.drop(5) - line.drop(6)).toFixed(2)} near 5 (to within ${(R.priceSe[0] / V.k).toFixed(2)}). Whoever begins wins ${(100 / (1 + Math.exp(-R.first))).toFixed(0)} in 100. A hand that costs 6 more or less than ${F.ALLIN} in all loses ${(V.curve * 36).toFixed(1)} points (to within ${(R.curveSe / 10 / V.k * 36).toFixed(1)})`);
    console.log(`the average card costs ${mean(cost).toFixed(2)}; ${cost.filter((c, i) => c !== priceNow[i]).length} prices move, ${cost.filter((c, i) => Math.abs(c - priceNow[i]) > 1).length} of them by more than 1`);
    if (arg('dump')) fs.writeFileSync(arg('dump'), JSON.stringify({ gross: Object.fromEntries(CARDS.map((c, i) => [c, +gross[i].toFixed(2)])), drop: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(p => +line.drop(p).toFixed(2)) }));
    const net = gross.map((g, i) => g + line.drop(cost[i])), mid2 = mean(net), off = net.map(x => x - mid2); console.log(`at these prices a card is ${mean(off.map(Math.abs)).toFixed(2)} points too good or too bad on average; over 1 point: ${off.filter(x => x > 1).length} too good, ${off.filter(x => x < -1).length} too bad`);
    const pad = (s, k) => String(s).padEnd(k); console.log(pad('card', 18), pad('number', 7), pad('strength', 9), pad('fair', 6), pad('mana', 5), pad('was', 4), 'too good');
    for (const i of all.slice().sort((a, b) => gross[a] - gross[b])) console.log(pad(DEFS[CARDS[i]].name, 18), pad(DEFS[CARDS[i]].val, 7), pad(gross[i].toFixed(1), 9), pad(fair[i].toFixed(1), 6), pad(cost[i], 5), pad(cost[i] === priceNow[i] ? '' : priceNow[i], 4), off[i].toFixed(1));
    const only = arg('only') ? arg('only').split(',').map(c => CARDS.indexOf(c)) : []; if (only.length) for (const i of all) if (!only.includes(i)) cost[i] = priceNow[i];
    for (const i of only) console.log(`only priced: ${DEFS[CARDS[i]].name} ${cost[i]}`); if (arg('dry')) return;
    // (the pairs worth telling the game about: the ones that help by a fifth of a point or more, or get in each other's way by as much)
    const pairs = []; for (const a of all) for (const b of all) if (a < b && Math.abs(V.q[a][b]) >= 0.2) pairs.push([a, b, V.q[a][b]]); pairs.sort((x, y) => y[2] - x[2]);
    const row = (L, k) => { const out = []; for (let i = 0; i < L.length; i += k) out.push('    ' + L.slice(i, i + k).join(' ')); return out.join('\n'); };
    fs.writeFileSync(OUT, `'use strict';\n// What every card costs, and why. Written by the lab (node tools/threepots-lab.js price) from ${R.games} games between good players: don't change it by hand.\n// Change a card's rule, then run the lab again. How it works is at the top of tools/threepots-lab.js.\nconst TPCosts = (() => {\n  // card=mana,worth: what it costs, and what it is worth by itself at that price, in points (one point is one more on a blank card's number;\n  // 0 is a blank that does nothing for you)\n  const COST = \`\n${row(all.slice().sort((a, b) => cost[a] - cost[b] || fair[a] - fair[b]).map(i => `${CARDS[i]}=${cost[i]},${(V2[i] - zero).toFixed(1)}`), 10)}\`;\n  // card+card=points: what two cards are worth together, beyond what each is worth by itself. Less than nothing: they get in each other's way\n  const PAIR = \`\n${row(pairs.map(([a, b, v]) => `${CARDS[a]}+${CARDS[b]}=${v.toFixed(1)}`), 10)}\`;\n  const cost = {}, worth = {}, pair = {};\n  // what a deck loses when seven of its cards cost more or less than \`all\` mana on average: points for each mana off, squared\n  const curve = { all: ${F.ALLIN}, off: ${V.curve.toFixed(4)} };\n  for (const m of COST.matchAll(/(\\w+)=(\\d+),(-?[\\d.]+)/g)) { cost[m[1]] = +m[2]; worth[m[1]] = +m[3]; }\n  for (const m of PAIR.matchAll(/(\\w+)\\+(\\w+)=(-?[\\d.]+)/g)) { (pair[m[1]] = pair[m[1]] || {})[m[2]] = +m[3]; (pair[m[2]] = pair[m[2]] || {})[m[1]] = +m[3]; }\n  return { cost, worth, pair, curve };\n})();\n`);
    console.log('written: ' + OUT);
  },
  // decks against decks: the twelve dearest cards, the twelve cheapest, the twelve that are worth most by themselves, a bit of every price, the five plans, the deck you start with, and some thrown together
  async prove() {
    const k = +arg('games', 40), by = f => all.slice().sort((a, b) => f(b) - f(a)), W = i => P.worthOf(CARDS[i]); L.seed(12); const pr = i => priceNow[i], some = (f, m) => P.shuffle(all.filter(f)).slice(0, m);
    const D = [['the 12 dearest', by(i => pr(i) * 100 + W(i)).slice(0, 12)], ['the 12 cheapest', by(i => W(i) - pr(i) * 100).slice(0, 12)], ['12 worth the most', by(W).slice(0, 12)], ...[1, 2, 3].map(x => ['every price ' + x, [...some(i => pr(i) <= 2, 4), ...some(i => pr(i) === 3 || pr(i) === 4, 4), ...some(i => pr(i) >= 5, 4)]]),
      ...L.TP.plans.PLANS.map(p => ['plan: ' + p.id, at(L.TP.plans.build(p.id, CARDS))]), ['the first deck', at(P.START_DECK)], ...[1, 2, 3, 4].map(x => ['thrown together ' + x, P.shuffle(all).slice(0, 12)])];
    const M = []; D.forEach((a, i) => D.forEach((b, j) => i < j && M.push({ id: i + ':' + j, a: ids(a[1]), b: ids(b[1]), n: k }))); const R = await play({ brain: 'deep', decks: P.shuffle(M), workers, seed: Date.now() % 1e5 }), w = D.map(() => 0), g = D.map(() => 0); let f = 0, games = 0;
    for (const r of R.parts) { const [a, b] = r.id.split(':').map(Number); w[a] += r.w; w[b] += r.n - r.w; g[a] += r.n; g[b] += r.n; f += r.f; games += r.n; }
    console.log(`${games} new games between good players. Whoever goes first wins ${(100 * f / games).toFixed(0)} in 100\n${'deck'.padEnd(20)}wins   mana a card`); for (const i of D.map((_, i) => i).sort((a, b) => w[b] / g[b] - w[a] / g[a])) console.log(D[i][0].padEnd(20) + (100 * w[i] / g[i]).toFixed(0).padStart(4) + '   ' + mean(D[i][1].map(pr)).toFixed(1) + '   ' + ids(D[i][1]).join(' '));
  },
  // is any card a must, or a waste? (No games: worked out from what the lab knows, in seconds.) For every card, the best deck with it against the best without it, over
  // 12 collections and limits. What a deck gives up is told in wins: a point of a deck's worth is 7/12 of a point in the hand
  async cards() { favourites(learn().V); },
  // everyone in town, as they play in the game, against three kinds of player: careless (one move ahead, a beginner), thoughtful (looks ahead half the time, and slips) and strong (looks far
  // ahead every time). Each has a deck they could have by then: the prizes won so far and three other cards (eight for the Dealer's second game, which comes after the whole town), built round each of the five plans
  async town() {
    const k = Math.ceil(+arg('games', 100) / 5), M = [], BOSS = L.TP.BOSS, ORDER = ['dealer1', ...FOES.map(f => f.id), 'boss'].filter(id => !arg('at') || id === arg('at')), cost = {}; L.seed(5);
    for (const id of ORDER) { const boss = id === 'boss', i = boss ? FOES.length : Math.max(0, FOES.findIndex(f => f.id === id)), f = boss ? BOSS : FOES[i], deck = (L.TP.save.won = Object.fromEntries(FOES.slice(0, i).map(x => [x.id, 1])), P.foeDeck(f)), own = P.START.concat(FOES.slice(0, i).map(x => x.prize), P.shuffle(ids(sig).filter(c => !DEFS[c].only)).slice(0, boss ? 8 : i ? 3 : 0)); const good = D => (D.reduce((s, c) => s + P.worthOf(c), 0) / D.length).toFixed(1), mine = []; cost[id] = [good(deck), mine];
      for (const p of L.TP.plans.PLANS) { const a = L.TP.plans.build(p.id, [...new Set(own)]); mine.push(+good(a)); M.push({ id, a, b: deck, n: k, house: arg('plain') || id === 'dealer1' ? '' : f.house, foe: arg('before') ? f.id + ' before' : id }); } }          // (--before: as they played until 2026-12-22, one move ahead)
    const row = (t, F) => console.log(t.padEnd(22) + ORDER.map(id => String(F(id)).padStart(9)).join('')); row('', id => (id === 'dealer1' ? 'dealer' : id)); row('', id => (id === 'dealer1' ? '1st game' : '')); row('a card of theirs', id => cost[id][0]); row('a card of yours', id => mean(cost[id][1]).toFixed(1));
    for (const [say, brain, x] of [['a careless player', 'quick', 2], ['a thoughtful one', 'mid', 1], ['a strong one', 'sharp', 1]].filter(([say]) => !arg('who') || say.includes(arg('who')))) { const R = await play({ brain, decks: P.shuffle(M.map(m => ({ ...m, n: m.n * x }))), workers, seed: 6 }); row(say, id => { const L = R.parts.filter(r => r.id === id); return (100 * mean(L.map(r => r.w / r.n))).toFixed(0); }); }
  },
  // the five plans' decks (as someone halfway through town could build them) against each other, by each house rule. Both sides are the thoughtful player
  async houses() {
    L.seed(4); const R = Object.keys(L.TP.HOUSE).filter(h => !arg('only') || h === arg('only')), PL = L.TP.plans.PLANS, own = P.START.concat(P.shuffle(ids(sig).filter(c => !DEFS[c].only)).slice(0, 8)), D = PL.map(p => L.TP.plans.build(p.id, own)), M = [], k = Math.ceil(+arg('games', 480) / 10);
    for (const h of arg('only') ? R : ['', ...R]) for (let i = 0; i < PL.length; i++) for (let j = i + 1; j < PL.length; j++) M.push({ id: [h, i, j].join(), a: D[i], b: D[j], n: k, house: h });
    const q = await play({ brain: 'mid', decks: P.shuffle(M), workers, seed: 21 }), pc = L => (100 * mean(L)).toFixed(0).padStart(6); console.log(`${q.games || M.length * k} games, wins in 100 (${k * 10} games a line)`);
    console.log('rule'.padEnd(20) + 'begins' + PL.map(p => p.id.padStart(7)).join(''));
    for (const h of arg('only') ? R : ['', ...R]) { const L2 = q.parts.map(r => ({ ...r, k: r.id.split(',') })).filter(r => r.k[0] === h); console.log((h ? L.TP.HOUSE[h].name : 'plain').padEnd(20) + pc(L2.map(r => r.f / r.n)) + PL.map((p, i) => ' ' + pc(L2.filter(r => +r.k[1] === i || +r.k[2] === i).map(r => (+r.k[1] === i ? r.w / r.n : 1 - r.w / r.n)))).join('')); }
  },
  async check() {
    const run = slow => new Promise((ok, no) => require('child_process').execFile(process.execPath, ['-e', `const L=require(${JSON.stringify(path.join(__dirname, 'threepots-lab-core.js'))});L.seed(77);let h=0;for(let n=0;n<6000;n++){h=(h*31+L.game(L.draw(L.ALL,7,()=>1),L.draw(L.ALL,7,()=>1),n&1)+50)>>>0}for(const r of Object.keys(L.TP.HOUSE))for(let n=0;n<200;n++){h=(h*31+L.game(L.draw(L.CARDS,7,()=>1),L.draw(L.CARDS,7,()=>1),n&1,undefined,undefined,r)+50)>>>0}console.log(h)`], { env: { ...process.env, TP_SLOW: slow } }, (e, out) => (e ? no(e) : ok(out.trim())))), [a, b] = await Promise.all([run(''), run('1')]);
    console.log(a === b ? '6,000 games, and 200 more by each house rule, came out the same by the game\'s own code and by its plain, slow version' : 'DIFFERENT: a card or a pot has a new field that clone() in threepots.js does not copy'); if (a !== b) process.exitCode = 1;
  },
};
module.exports = { L, F, Q, play, learn, price, having, ids, at, priceNow, all, plain, sig, n, files, DIR };
if (require.main === module) { if (!CMD[cmd]) console.log(fs.readFileSync(__filename, 'utf8').split('\nconst fs')[0]); else CMD[cmd]().catch(e => { console.error(e); process.exit(1); }); }
