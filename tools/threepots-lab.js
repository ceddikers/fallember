// THREE POTS, THE LAB: works out what every card should cost, by playing. (2026-12-22, the user: "develop a system and engine to help determine what a card
// should cost after tons of testing. The cards shouldn't have arbitrary costs ... but rather costs that truly are determined by their effectiveness".)
//
// After a card is added or its rule changed, run these four, in this order (45 minutes in all, nearly all of it the first):
//   node tools/threepots-lab.js play        plays games and writes them down: 3 minutes of the quick player, then 40 minutes of the good one
//   node tools/threepots-lab.js price       works out the costs from those games and writes tools/threepots-costs.js, which the game reads
//   node tools/threepots-lab.js prove       new decks, new games: does what a deck costs say how good it is? Is any deck too good for its cost?
//   node tools/threepots-lab.js houses      the house rules: does going first matter, and is a deck of any one kind hopeless, or a sure thing, at some table?
//   node tools/threepots-lab.js town        everyone in town: how often a careless, a thoughtful and a strong player beat them, with a deck they could have by then
//   node tools/threepots-lab.js add xAllIn --from rules-298d281a   one new card, and nothing else changed: brings the old games over and plays 4 minutes with the new card in one of the
//                                           two hands. Then price --only xAllIn, which leaves every other card's cost as it was. A few at once: add xDrake,xTwo and price --only xDrake,xTwo.
//                                           The same for cards whose rule was changed
//   node tools/threepots-lab.js cards       the last part of prove alone: is any card a must, or a waste? (half a minute)
//   node tools/threepots-lab.js check       the game's quick way of copying the table gives the same games as the plain way (a minute at most)
// Options: --mins 40 (play: longer is surer, and it adds to the games already there)  --workers 10  --games 160 (prove, town)  --before (town: with the old one-move brain)  --plain (town: without the house rules)  --only <a rule's id> (houses)  --at <a person's id>, --who careless, thoughtful or strong (town)  --dir <where the games are kept>
// The games are kept in tools/threepots-lab-games (git leaves it alone), in a folder for each set of rules: change what a card does and the lab starts a new one,
// because the old games were played with another card. Changing only the words on a card changes nothing.
//
// How a cost is found
//   1. A yardstick. Ten blank cards, 0 to 9, with no suit and nothing written on them. One point of cost is what one more on a blank card's number is worth (the
//      straight line through the ten). Blanks of 0, 1 and 2 turn out to be as bad as each other, so that is where cost starts: 0 is a card that does nothing for you.
//   2. A good player. It tries its best few moves by playing each out to the end many times, against hands it can only guess at. It beats the game's own brain
//      9 times in 10. (The game's brain looks one move ahead, and thinks little of a card that pays later.)
//   3. Games. Any seven cards against any seven, more than half of the hands leaning to one suit as real decks do. Each game says something about all fourteen cards.
//   4. Worth. From all the games at once: what each card adds by itself, and what each two add together (threepots-lab-fit.js).
//   5. The cost. Right when the best deck you can build with a card is as good as the best you can build without it (threepots-lab-price.js). Then a whole number.
const fs = require('fs'), path = require('path'), L = require('./threepots-lab-core.js'), { play } = require('./threepots-lab-play.js'), F = require('./threepots-lab-fit.js'), Q = require('./threepots-lab-price.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1] == null || process.argv[i + 1].startsWith('--') ? true : process.argv[i + 1]; }, cmd = process.argv[2], DIR = path.join(arg('dir', path.join(__dirname, 'threepots-lab-games')), 'rules-' + L.RULESET), workers = arg('workers') ? +arg('workers') : undefined, OUT = path.join(__dirname, 'threepots-costs.js');
const { CARDS, DEFS, FOES, P } = L, n = CARDS.length, all = CARDS.map((_, i) => i), plain = all.filter(i => !DEFS[CARDS[i]].sig), sig = all.filter(i => DEFS[CARDS[i]].sig), ids = D => D.map(i => CARDS[i]), at = D => D.map(i => CARDS.indexOf(i)), mean = L => L.reduce((a, b) => a + b, 0) / L.length;
const files = k => (fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.startsWith(k) && f.endsWith('.bin')).map(f => path.join(DIR, f)) : []);
const oldCost = CARDS.map(i => DEFS[i].val + (DEFS[i].sig ? 1 : 0)), newCost = () => CARDS.map(P.costOf);
// what the games say. The quick player's millions of games say well which pairs go together; the good player's say how much. So the first is the starting guess for the second
function learn(o = {}) {
  const quick = files('quick'), deep = files('deep'); if (!deep.length) throw new Error('no games yet for the rules as they are now (' + DIR + '): run play first'); const N = kept().length; let prior = null;
  if (quick.length) prior = F.fit(F.read(quick), N, { rounds: 2 }).pair;
  const buf = F.read(deep), R = F.fit(buf, N, { prior, keep: o.keep }); return { R, V: Q.points(R, L), buf };
}
// lists of cards a player may have: the ones you start with, with some you have won, with all of them
const having = () => [plain, ...[10, 10, 20, 20].map(k => plain.concat(P.shuffle(sig).slice(0, k))), all];
// (four times over, with other cards won, and the middle of the four)
function price(V, seed = 1, times = 4) { const R = []; for (let k = 0; k < times; k++) { L.seed(seed * 100 + k); R.push(Q.balance(V, having())); } const cost = Float64Array.from(all, i => mean(R.map(r => r.cost[i]))); return { cost, runs: R, wobble: Math.sqrt(mean(all.map(i => mean(R.map(r => (r.cost[i] - cost[i]) ** 2))))) }; }

function favourites(V) {
  const wins = d => 100 / (1 + Math.exp(-d * 7 / 12 * V.k)) - 50; L.seed(9); const sets = Array.from({ length: 12 }, (_, i) => [i < 3 ? all : plain.concat(P.shuffle(sig).slice(0, 4 + i * 2)), (i % 4) / 3]);
  console.log('\n3. If you insist on a card you like, how many games in 100 does it lose you? And if you do not have a card, how many does that lose you?');
  for (const [name, c] of [['old', Float64Array.from(oldCost)], ['new', Float64Array.from(newCost())]]) {
    const mid = 12 * mean(Array.from(c)), waste = new Float64Array(n), must = new Float64Array(n), h = new Float64Array(n);
    for (const [own, r] of sets) { const lim = Math.round(mid - 6 + 12 * r); let A = Q.best(V, c, own, lim, { tries: 14, steps: 5000 }); const W = [], M = [];
      for (const i of own) { const a = Q.best(V, c, own, lim, { inn: i, from: A.D, tries: 5, steps: 3000 }), b = Q.best(V, c, own, lim, { out: i, from: A.D, tries: 5, steps: 3000 }); W[i] = a.s; M[i] = b.s; if (a.s > A.s) A = a; if (b.s > A.s) A = b; }
      for (const i of own) { h[i]++; waste[i] += wins(A.s - W[i]); must[i] += wins(A.s - M[i]); } }
    for (const [say, X] of [['insisting on a card', waste], ['going without one', must]]) { const v = all.map(i => X[i] / h[i]), top = all.slice().sort((a, b) => v[b] - v[a]); console.log(`   ${name} costs, ${say.padEnd(20)} loses you ${mean(v).toFixed(1)} on average, ${v[top[0]].toFixed(1)} at worst; over 3 for ${v.filter(x => x > 3).length} cards   (${top.slice(0, 6).map(i => DEFS[CARDS[i]].name + ' ' + v[i].toFixed(1)).join(', ')})`); }
  }
}

// (which number stands for which card in the games kept here)
// (after the cards of today come those that were changed, as they were: 'old:xDrake'. Their games still say what the other thirteen cards were worth)
const kept = () => { try { return JSON.parse(fs.readFileSync(path.join(DIR, 'cards.json'), 'utf8')); } catch (e) { return L.ALL; } }, names = (old = kept().slice(L.ALL.length)) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(path.join(DIR, 'cards.json'), JSON.stringify(L.ALL.concat(old))); };
const CMD = {
  async play() {
    names(); const mins = +arg('mins', 40), s = Date.now() % 1e5 | 0, q = await play({ brain: 'quick', secs: Math.min(180, mins * 12), seed: s, workers, file: path.join(DIR, `quick-${s}.bin`) }); console.log(`${q.games} quick games`);
    const d = await play({ brain: 'deep', secs: mins * 60, seed: s + 1, workers, file: path.join(DIR, `deep-${s}.bin`) }); console.log(`${d.games} good games, in ${DIR}`);
  },
  // one new card, or a few with commas between them; a card that was in the old games and does something else now counts as new too. The old games are still true of every other card, so they are kept: each card's number in them is looked up by name (cards.json, beside the games) and written as it is now
  async add() {
    const list = process.argv[3].split(','), id = list.length > 1 ? list : list[0], from = path.join(path.dirname(DIR), String(arg('from', ''))), s = Date.now() % 1e5 | 0; for (const c of list) if (!CARDS.includes(c)) throw new Error('no such card: ' + c);
    if (arg('from')) { const was = JSON.parse(fs.readFileSync(path.join(from, 'cards.json'), 'utf8')), old = was.filter(c => c.startsWith('old:') || list.includes(c)).map(c => (c.startsWith('old:') ? c : 'old:' + c)), to = was.map(c => { const k = old.indexOf(list.includes(c) ? 'old:' + c : c); return k >= 0 ? L.ALL.length + k : L.IX[c] == null ? 255 : L.IX[c]; }); names(old);
      for (const f of fs.readdirSync(from).filter(f => f.endsWith('.bin'))) { const b = F.read(path.join(from, f)), out = Buffer.from(b); for (let i = 0; i < b.length; i++) if (i % 16 < 14 && (out[i] = to[b[i]]) === 255) throw new Error('a card in the old games is gone: ' + was[b[i]]); fs.writeFileSync(path.join(DIR, f), out); console.log(f, b.length / 16, 'games brought over'); } }
    names(); const d = await play({ brain: 'deep', must: id, secs: +arg('mins', 4) * 60, seed: s, workers, file: path.join(DIR, `deep-${list[0]}${list.length > 1 ? '-and-' + (list.length - 1) : ''}-${s}.bin`) }); console.log(`${d.games} good games with ${list.map(c => DEFS[c].name).join(', ')}`);
  },
  async price() {
    const { R, V } = learn(), B = price(V), zero = mean(V.blanks.slice(0, 3)), cost = Array.from(B.cost, c => Math.max(1, Math.round(c - zero)));
    console.log(`${R.games} good games. Blanks 0 to 9 are worth ${V.blanks.map(b => (b - zero).toFixed(1)).join(' ')} points. A card's worth is known to within ${V.se[0].toFixed(2)}, and the four balancings differ by ${B.wobble.toFixed(2)}`);
    const pad = (s, k) => String(s).padEnd(k); console.log(pad('card', 18), pad('number', 7), pad('alone', 6), pad('fair', 6), pad('cost', 5), 'was');
    for (const i of all.slice().sort((a, b) => B.cost[a] - B.cost[b])) console.log(pad(DEFS[CARDS[i]].name, 18), pad(DEFS[CARDS[i]].val, 7), pad((V.v[i] - zero).toFixed(1), 6), pad((B.cost[i] - zero).toFixed(1), 6), pad(cost[i], 5), oldCost[i]);
    const only = arg('only') ? arg('only').split(',').map(c => CARDS.indexOf(c)) : []; if (only.length) for (const i of all) if (!only.includes(i)) cost[i] = P.costOf(CARDS[i]);
    for (const i of only) console.log(`only priced: ${DEFS[CARDS[i]].name} ${cost[i]}`); if (arg('dry')) return;
    // (the pairs worth telling the game about: the ones that help by a fifth of a point or more, or get in each other's way by as much)
    const pairs = []; for (const a of all) for (const b of all) if (a < b && Math.abs(V.q[a][b]) >= 0.2) pairs.push([a, b, V.q[a][b]]); pairs.sort((x, y) => y[2] - x[2]);
    const row = (L, k) => { const out = []; for (let i = 0; i < L.length; i += k) out.push('    ' + L.slice(i, i + k).join(' ')); return out.join('\n'); };
    fs.writeFileSync(OUT, `'use strict';\n// What every card costs, and why. Written by the lab (node tools/threepots-lab.js price) from ${R.games} games between good players: don't change it by hand.\n// Change a card's rule, then run the lab again. How it works is at the top of tools/threepots-lab.js.\nconst TPCosts = (() => {\n  // card=cost,worth: what it costs, and what it is worth by itself in the same points (one point is one more on a blank card's number;\n  // 0 is a blank that does nothing for you)\n  const COST = \`\n${row(all.slice().sort((a, b) => B.cost[a] - B.cost[b]).map(i => `${CARDS[i]}=${cost[i]},${(V.v[i] - zero).toFixed(1)}`), 10)}\`;\n  // card+card=points: what two cards are worth together, beyond what each is worth by itself. Less than nothing: they get in each other's way\n  const PAIR = \`\n${row(pairs.map(([a, b, v]) => `${CARDS[a]}+${CARDS[b]}=${v.toFixed(1)}`), 10)}\`;\n  const cost = {}, worth = {}, pair = {};\n  for (const m of COST.matchAll(/(\\w+)=(\\d+),(-?[\\d.]+)/g)) { cost[m[1]] = +m[2]; worth[m[1]] = +m[3]; }\n  for (const m of PAIR.matchAll(/(\\w+)\\+(\\w+)=(-?[\\d.]+)/g)) { (pair[m[1]] = pair[m[1]] || {})[m[2]] = +m[3]; (pair[m[2]] = pair[m[2]] || {})[m[1]] = +m[3]; }\n  return { cost, worth, pair };\n})();\n`);
    console.log('written: ' + OUT);
  },
  // Three questions, asked of the costs before all this and of the ones in threepots-costs.js, with decks and games the costs were not made from
  async prove() {
    const { V } = learn(), old = Float64Array.from(oldCost), now = Float64Array.from(newCost()), sum = (c, D) => D.reduce((s, i) => s + c[i], 0), SU = ['blade', 'cup', 'leaf', 'stone'], k = +arg('games', 160); L.seed(Date.now());
    const themed = (own = all) => { const s = SU[Math.random() * 4 | 0], A = P.shuffle(own.filter(i => P.is(CARDS[i], s))), m = 6 + (Math.random() * 3 | 0); return A.slice(0, m).concat(P.shuffle(own.filter(i => !A.slice(0, m).includes(i))).slice(0, N12 - m)); }, N12 = 12;
    // 1. does what a deck costs say how good it is? A hundred and twenty decks, some thrown together, some themed, some built with care from part of the cards, all against each other
    const D = []; for (let i = 0; i < 40; i++) { D.push(P.shuffle(all).slice(0, 12), themed()); const own = plain.concat(P.shuffle(sig).slice(0, 4 + Math.random() * 26 | 0)); D.push(Q.best(V, now, own, 12 * mean(Array.from(now)) - 9 + Math.random() * 18, { tries: 2 }).D); }
    const M = []; for (let r = 0; r < k; r++) { const O = P.shuffle(D.map((_, i) => i)); for (let i = 0; i + 1 < O.length; i += 2) M.push({ id: O[i] + ':' + O[i + 1], a: ids(D[O[i]]), b: ids(D[O[i + 1]]), n: 1 }); }
    // 2. is any deck too good for its cost? The best deck that can be bought, against fair ones that spend as much
    const tests = []; for (const [name, c] of [['old', old], ['new', now]]) { const mid = 12 * mean(Array.from(c)); for (const lim of [mid - 6, mid, mid + 6].map(Math.round)) { const B = Q.best(V, c, all, lim, { tries: 12 }); let F0 = []; for (let g = 0; F0.length < 40 && g < 4e5; g++) { const T = themed(), z = sum(c, T); if (z <= lim && z >= lim - 1) F0.push(T); } tests.push({ name, lim, B, w: 0, n: 0 }); F0.forEach(T => M.push({ id: 'T' + (tests.length - 1), a: ids(B.D), b: ids(T), n: Math.ceil(k / 8) })); } }
    const R = await play({ brain: 'deep', decks: P.shuffle(M), workers, seed: Date.now() % 1e5 }), w = D.map(() => 0), g = D.map(() => 0); let games = 0;
    for (const r of R.parts) { games += r.n; if (r.id[0] === 'T') { const T = tests[+r.id.slice(1)]; T.w += r.w; T.n += r.n; } else { const [a, b] = r.id.split(':').map(Number); w[a] += r.w; w[b] += r.n - r.w; g[a] += r.n; g[b] += r.n; } }
    const rate = w.map((x, i) => 100 * x / g[i]), cor = (X, Y) => { const a = mean(X), b = mean(Y); let xy = 0, xx = 0, yy = 0; X.forEach((x, i) => { xy += (x - a) * (Y[i] - b); xx += (x - a) ** 2; yy += (Y[i] - b) ** 2; }); return xy / Math.sqrt(xx * yy); };
    const noise = mean(rate.map((r, i) => r * (100 - r) / g[i])), v = mean(rate.map(r => (r - 50) ** 2)), can = Math.sqrt(1 - noise / v);          // (luck alone keeps even a perfect cost from matching every time)
    console.log(`${games} new games between good players.\n\n1. Does what a deck costs say how good it is? ${D.length} new decks, ${mean(g).toFixed(0)} games each. 100% would be perfect`);
    for (const [name, c] of [['old', old], ['new', now]]) { const say = L => (100 * Math.max(0, cor(L.map(i => sum(c, D[i])), L.map(i => rate[i])) / can) ** 2).toFixed(0) + '%', I = D.map((_, i) => i); console.log(`   ${name} costs explain ${say(I.filter(i => i % 3 === 0))} of it for decks thrown together, ${say(I.filter(i => i % 3 === 1))} for decks with a suit in mind   (and ${say(I.filter(i => i % 3 === 2))} for decks built as well as can be, but those were built by the new costs, so that is no fair race)`); }
    console.log('\n2. Is any deck too good for its cost? The best deck there is, against fair decks that cost as much. 50 would be even'); for (const T of tests) console.log(`   ${T.name} costs, limit ${T.lim}: wins ${(100 * T.w / T.n).toFixed(0)} in 100 (+-${(100 * 0.5 / Math.sqrt(T.n)).toFixed(1)})   ${ids(T.B.D).join(' ')}`);
    // (some lead is only right: cards that go together should win. How much would be left if every cost were exactly fair, with nothing rounded?)
    const zero = mean(V.blanks.slice(0, 3)), fair = Float64Array.from(price(V).cost, c => c - zero), mid = 12 * mean(Array.from(fair)), lead = [-6, 0, 6].map(off => { const lim = mid + off, A = Q.best(V, fair, all, lim, { tries: 12 }).D, F1 = []; for (let g = 0; F1.length < 400 && g < 4e5; g++) { const T = themed(), z = sum(fair, T); if (z <= lim && z >= lim - 1) F1.push(T); } return Q.worth(V, A) - mean(F1.map(X => Q.worth(V, X))); });
    console.log(`   with costs that were exactly fair and not rounded, it would still win about ${(100 / (1 + Math.exp(-mean(lead) * 7 / 12 * V.k))).toFixed(0)}: cards that go together`);
    favourites(V);
  },
  // 3. is any card a must, or a waste? (No games: worked out from what the lab knows, in seconds.) For every card, the best deck with it against the best without it, over
  // 12 collections and limits. What a deck gives up is told in wins: a point of a deck's worth is 7/12 of a point in the hand
  async cards() { favourites(learn().V); },
  // everyone in town, as they play in the game, against three kinds of player: careless (one move ahead, a beginner), thoughtful (looks ahead half the time, and slips) and strong (looks far
  // ahead every time). Each has a deck they could have by then: the prizes won so far and three other cards (eight for the Dealer's second game, which comes after the whole town), as dear as the limit allows, built round each of the five plans
  async town() {
    const k = Math.ceil(+arg('games', 100) / 5), M = [], BOSS = L.TP.BOSS, ORDER = ['dealer1', ...FOES.map(f => f.id), 'boss'].filter(id => !arg('at') || id === arg('at')), cost = {}; L.seed(5);
    for (const id of ORDER) { const boss = id === 'boss', i = boss ? FOES.length : Math.max(0, FOES.findIndex(f => f.id === id)), f = boss ? BOSS : FOES[i], own = P.START.concat(FOES.slice(0, i).map(x => x.prize), P.shuffle(ids(sig).filter(c => !DEFS[c].only)).slice(0, boss ? 8 : i ? 3 : 0)); cost[id] = [P.deckPts(f.deck), P.DECK_PTS + P.PTS_STEP * i];
      for (const p of L.TP.plans.PLANS) M.push({ id, a: L.TP.plans.build(p.id, [...new Set(own)], cost[id][1]), b: f.deck, n: k, house: arg('plain') || id === 'dealer1' ? '' : f.house, foe: arg('before') ? f.id + ' before' : id }); }          // (--before: as they played until 2026-12-22, one move ahead)
    const row = (t, F) => console.log(t.padEnd(22) + ORDER.map(id => String(F(id)).padStart(9)).join('')); row('', id => (id === 'dealer1' ? 'dealer' : id)); row('', id => (id === 'dealer1' ? '1st game' : '')); row('their deck costs', id => cost[id][0]); row('yours may cost', id => cost[id][1]);
    for (const [say, brain, x] of [['a careless player', 'quick', 2], ['a thoughtful one', 'mid', 1], ['a strong one', 'sharp', 1]].filter(([say]) => !arg('who') || say.includes(arg('who')))) { const R = await play({ brain, decks: P.shuffle(M.map(m => ({ ...m, n: m.n * x }))), workers, seed: 6 }); row(say, id => { const L = R.parts.filter(r => r.id === id); return (100 * mean(L.map(r => r.w / r.n))).toFixed(0); }); }
  },
  // the five plans' decks (as someone halfway through town could build them) against each other, by each house rule. Both sides are the thoughtful player
  async houses() {
    L.seed(4); const R = Object.keys(L.TP.HOUSE).filter(h => !arg('only') || h === arg('only')), PL = L.TP.plans.PLANS, own = P.START.concat(P.shuffle(ids(sig).filter(c => !DEFS[c].only)).slice(0, 8)), D = PL.map(p => L.TP.plans.build(p.id, own, P.DECK_PTS + 6)), M = [], k = Math.ceil(+arg('games', 480) / 10);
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
module.exports = { L, F, Q, play, learn, price, having, ids, at, oldCost, newCost, all, plain, sig, n, files, DIR };
if (require.main === module) { if (!CMD[cmd]) console.log(fs.readFileSync(__filename, 'utf8').split('\nconst fs')[0]); else CMD[cmd]().catch(e => { console.error(e); process.exit(1); }); }
