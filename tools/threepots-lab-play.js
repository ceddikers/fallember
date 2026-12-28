// Three Pots, the lab: plays games on many cores at once and writes each one down. See threepots-lab.js.
//   a game is 40 bytes: the twelve cards of side 0, the twelve of side 1 (their place in ALL), chips won by + 64, who began (bit 0) with the kinds of deck (bits 1-3, 4-6), and what each card cost
//   in that game (4 bits each). When decks are made up, every card costs 1 more or 1 less than it should one time in four each way: that is how the lab learns what a mana is worth
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads'), os = require('os'), fs = require('fs'), path = require('path');
const SUITS = ['blade', 'cup', 'leaf', 'stone'], { SIZE, DECK } = require('./threepots-lab-fit.js'), T = 2 * DECK;
// a deck to test with: any twelve cards, or twelve that lean to one suit, as most decks do. About one card in fourteen is a blank from the yardstick
// (lean: four hands in ten lean to dear cards or to cheap ones, some of them a lot. Without those the lab never sees what a hand full of 6s and 7s is worth, and calls it the best there is)
// (must: a card that has to be in it, or one of a few, for pricing new cards: see threepots-lab.js add)
function hand(L, must, base) {
  if (Array.isArray(must)) must = must[Math.random() * must.length | 0];
  const kind = Math.random() < 0.4 ? 0 : 1 + (Math.random() * 4 | 0), s = SUITS[kind - 1], lean = base && Math.random() < 0.4 ? Math.random() * 1.5 - 0.6 : 0;
  const w = id => (L.DEFS[id].suit === 'blank' ? 0.7 : kind && L.P.is(id, s) ? 4 : 1) * (lean ? Math.exp(lean * (base[id] - 3.5)) : 1); return [kind, must ? L.P.shuffle([must, ...L.draw(L.ALL.filter(i => i !== must), DECK - 1, w)]) : L.draw(L.ALL, DECK, w)];
}
if (isMainThread) {
  // play({ brain, secs, workers, seed, file, decks }) -> how many games. decks: pairs of decks to play instead of dealing hands (see threepots-lab.js prove)
  module.exports = { hand, play: o => new Promise((ok, no) => {
    try { os.setPriority(os.constants.priority.PRIORITY_LOW); } catch (e) {}          // (it takes only the time nothing else on the computer wants)
    const N = o.workers || Math.max(1, Math.min(10, os.cpus().length - 4)), t0 = Date.now(); let left = N, games = 0; const parts = [];
    // (decks: handed out a few games at a time to whoever is free, so no one is left with all the slow ones)
    const queue = []; for (const d of o.decks || []) for (let k = 0; k < d.n; k += 8) queue.push({ ...d, n: Math.min(8, d.n - k), from: k }); const sums = new Map();
    if (o.file) fs.mkdirSync(path.dirname(o.file), { recursive: true });
    for (let i = 0; i < N; i++) { const w = new Worker(__filename, { workerData: { ...o, decks: !!o.decks, me: i, until: t0 + (o.secs || 1e6) * 1000, seed: (o.seed || 1) * 1000 + i } });
      w.on('message', m => { if (m.buf) { games += m.buf.length / SIZE; if (o.file) fs.appendFileSync(o.file, m.buf); } if (m.out) { const t = sums.get(m.out.key); if (t) { t.n += m.out.n; t.w += m.out.w; t.f += m.out.f; } else sums.set(m.out.key, { id: m.out.id, n: m.out.n, w: m.out.w, f: m.out.f }); } if (m.next) w.postMessage(queue.shift() || null); }); w.on('error', no); w.on('exit', () => { if (!--left) { parts.push(...sums.values()); } if (!left) ok({ games, parts, secs: Math.round((Date.now() - t0) / 1000) }); }); }
  }) };
} else {
  const L = require('./threepots-lab-core.js'), o = workerData; L.seed(o.seed); const B = { quick: L.quick, deep: (S, pl) => L.deep(S, pl), deeper: (S, pl) => L.deep(S, pl, L.DEEPER) }; const mind = w => (S, pl) => L.B.think(S, pl, w); for (const f of [...L.FOES, L.TP.BOSS]) { B[f.id] = mind(f.mind); if (f.easy) B[f.id + '1'] = mind(f.easy); B[f.id + ' before'] = (S, pl) => L.P.choose(S, pl, f); } B.mid = mind({ think: 60, slip: 0.12, rash: 0.5 }); B.sharp = mind({ think: 400 }); const b = B[o.brain];          // (the people in town, as they play in the game, and two players for them to meet)
  // (w: games the first deck won. f: games won by whoever began)
  if (o.decks) { parentPort.on('message', d => { if (!d || Date.now() > o.until) { parentPort.close(); return; } let w = 0, f = 0; for (let k = 0; k < d.n; k++) { const m = L.game(d.a, d.b, (d.from + k) & 1, b, B[d.foe] || b, d.house); const r = m > 0 ? 1 : m ? 0 : 0.5; w += r; f += (d.from + k) & 1 ? 1 - r : r; } parentPort.postMessage({ out: { id: d.id, key: d.id + '|' + d.a + '|' + d.b + '|' + (d.house || ''), n: d.n, w, f }, next: 1 }); }); parentPort.postMessage({ next: 1 }); }
  else { const per = o.brain === 'quick' ? 4000 : 20, base = Object.fromEntries(L.ALL.map(i => [i, L.P.priceOf(i)])); let R = [], first = o.me & 1;
    while (Date.now() < o.until) { R = Buffer.alloc(per * SIZE); for (let k = 0; k < per; k++) { const many = Array.isArray(o.must), [ka, a] = hand(L, o.must && (many || !(k & 2)) ? o.must : null, base), [kb, c] = hand(L, o.must && (many || k & 2) ? o.must : null, base), cost = L.TP.costs.cost; for (const id of L.ALL) { const r = Math.random(); cost[id] = Math.min(L.P.MANA.max, Math.max(1, base[id] + (r < 0.25 ? -1 : r < 0.5 ? 1 : 0))); } const d = L.game(a, c, first, b, b), at = k * SIZE; a.concat(c).forEach((id, j) => { R[at + j] = L.IX[id]; R[at + T + 2 + (j >> 1)] |= cost[id] << (j & 1 ? 4 : 0); }); R[at + T] = Math.max(0, Math.min(128, d + 64)); R[at + T + 1] = first | ka << 1 | kb << 4; first ^= 1; } parentPort.postMessage({ buf: R }); } }
}
