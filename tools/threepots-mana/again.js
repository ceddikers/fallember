// again.js <secs> <workers> <out.json> <gross.json> [names]: the same test as fun.js, but on the game as it is now, with the prices the lab found. Score it with score.js.
//   It makes a copy of the card game for every version (in the folder of out.json), changes MANA in it, and stretches the prices to fit how much mana there is.
//   gross.json: how strong every card is before its price is taken off (node tools/threepots-lab.js price --dry --dump gross.json)
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads'), fs = require('fs'), path = require('path');
const V = { '4 to 7': [4, 4], '3 to 6': [3, 4], '5 to 8': [5, 4], '3 to 7': [3, 5], '2 to 6': [2, 5], '1 to 6': [1, 6] }, all = ([s, t]) => t * s + t * (t - 1) / 2;
if (isMainThread) {
  const secs = +process.argv[2], nw = +process.argv[3], out = path.resolve(process.argv[4]), gross = JSON.parse(fs.readFileSync(process.argv[5])).gross, pick = process.argv[6] ? process.argv[6].split(';') : Object.keys(V), SRC = path.join(__dirname, '..'), R = {}, dirs = {}, t0 = Date.now(); let q = 0;
  for (const n of pick) { R[n] = []; const D = dirs[n] = path.join(path.dirname(out), 'again ' + n), [s, t] = V[n]; fs.mkdirSync(D, { recursive: true }); for (const f of fs.readdirSync(SRC)) if (/^threepots.*\.js$/.test(f)) fs.copyFileSync(path.join(SRC, f), path.join(D, f));
    const g = path.join(D, 'threepots.js'); fs.writeFileSync(g, fs.readFileSync(g, 'utf8').replace(/const MANA = \{ start: \d+, up: 1, turns: \d+/, `const MANA = { start: ${s}, up: 1, turns: ${t}`)); const c = path.join(D, 'threepots-costs.js'), T = fs.readFileSync(c, 'utf8'), i = T.indexOf('const PAIR');
    fs.writeFileSync(c, T.slice(0, i).replace(/(\w+)=(\d+),/g, (_, id, p) => `${id}=${Math.max(1, Math.min(s + t - 1, Math.round(p * all(V[n]) / 22)))},`) + T.slice(i)); }
  // (one process has one version of the rules, so each worker takes a version, plays it for a while, and takes the next)
  const run = async () => { while (Date.now() - t0 < secs * 1000) { const n = pick[q++ % pick.length]; await new Promise((ok, no) => { const w = new Worker(__filename, { workerData: { dir: dirs[n], gross, secs: Math.max(10, Math.min(30, secs / 5)), seed: q * 13 + (+process.env.SEED || 0) } }); w.on('message', r => R[n].push(...r)); w.on('error', no); w.on('exit', ok); }); } };
  Promise.all([...Array(nw)].map(run)).then(() => { fs.writeFileSync(out, JSON.stringify({ V, R })); console.log('games', Object.values(R).reduce((s, r) => s + r.length, 0)); process.exit(0); });
} else {
  const { dir, gross, secs, seed } = workerData, L = require(path.join(dir, 'threepots-lab-core.js')), { P, DEFS, CARDS, B } = L, M = P.MANA, t0 = Date.now(), R = []; require('os').setPriority(15); L.seed(seed * 131 + 7);
  const pool = CARDS.filter(c => !DEFS[c].only).sort((a, b) => gross[b] - gross[a]), W = c => gross[c], best = pool.slice(0, 24), h = d => P.shuffle(d).slice(0, 7), part = (a, b, n) => P.shuffle(pool.slice(Math.floor(a * pool.length), Math.floor(b * pool.length))).slice(0, n);
  while (Date.now() - t0 < secs * 1000) {
    const u = Math.random(), kind = u < 0.55 ? 'game' : u < 0.75 ? 'skill' : 'deck', f = Math.random() < 0.5 ? 0 : 1; let a, b;
    if (kind === 'deck') { a = h(P.shuffle(best).slice(0, 12)); b = h([...part(0, 0.15, 2), ...part(0.15, 0.35, 2), ...part(0.35, 0.65, 4), ...part(0.65, 0.85, 2), ...part(0.85, 1, 2)]); } else { const some = () => { const k = (Math.random() - 0.5) * 0.8; return L.draw(pool, 7, c => Math.exp(k * W(c))); }; a = some(); b = some(); }
    const g = { kind, p: [], hard: 0, dec: 0, acts: 0, turns: 0, dead: 0, big: 0, left: 0, got: 0, cards: 0 }, T = [0, 1].map(() => Array.from({ length: M.turns + 1 }, () => ({ n: 0, left: null, hand: null }))), hand = [7, 7];
    const mind = who => (S, w) => { const J = B.start(S, w, who); J.step(); const a = J.pick(), Q = [...J.root.kids.values()].filter(k => k.n); if (Q.length > 1) { const x = Q.reduce((x, y) => (y.n > x.n ? y : x)), v = Math.max(0, Math.min(1, x.w / x.n)); g.p.push([w ? 1 - v : v, S.tn[w]]); g.dec++; if (J.close() > 0.5) g.hard++; } return a; };
    const good = mind({ think: 80 }), weak = mind({ think: 40, slip: 0.12, rash: 0.5 });
    // (log is called before each move: what a turn had left is what it had before its last move, less what that cost)
    g.d = L.game(a, b, f, good, kind === 'skill' ? weak : good, null, (S, w, x) => { g.acts++; const z = T[w][S.tn[w]], c = x.t === 'play' ? S.hands[w][x.i] : null; if (c) { z.n++; g.cards++; } z.left = S.mana[w] - (c ? P.priceOf(c.id) : x.t === 'move' ? M.move : 0); z.hand = S.hands[w].length - (c ? 1 : 0); });
    for (const w of [0, 1]) { let had = 7; for (let n = 1; n <= M.turns; n++) { const z = T[w][n], got = P.manaAt(n, w === f); if (had || z.n) { g.turns++; if (!z.n) g.dead++; if (z.n > 1) g.big++; g.got += got; g.left += z.left == null ? got : z.left; } if (z.hand != null) had = z.hand; } } g.f = f; R.push(g); }
  parentPort.postMessage(R);
}
