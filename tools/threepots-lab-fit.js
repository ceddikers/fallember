// Three Pots, the lab: from a pile of games to what each card is worth. See threepots-lab.js.
// A side's strength is the sum of what the twelve cards of its deck are worth, plus what each pair of them is worth together. The chance to win follows from the difference
// between the two sides (a logistic curve). Every game says something about twenty-four cards at once, so a few hundred thousand say a lot about each.
const fs = require('fs');
const read = files => { const B = [].concat(files).map(f => fs.readFileSync(f)); return Buffer.concat(B.map(b => b.subarray(0, b.length - b.length % SIZE))); };
function solve(A, b) { const n = b.length; A = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; for (let j = 0; j < n; j++) if (j !== i) { const f = A[j][i] / A[i][i]; if (f) for (let k = i; k <= n; k++) A[j][k] -= f * A[i][k]; } } return A.map((r, i) => r[n] / r[i]); }
const inv = A => { const n = A.length; const M = A.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]); for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i]; for (let k = 0; k < 2 * n; k++) M[i][k] /= d; for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i]; if (f) for (let k = 0; k < 2 * n; k++) M[j][k] -= f * M[i][k]; } } return M.map(r => r.slice(n)); };
// A game is SIZE bytes: 24 cards (the deck of side 0, then of side 1), the chips side 0 won by + 64, who began, and what each of the 24 cost in that game (two to a byte)
// (Until 2026-12-24 there was no drawing, and a side was the seven cards in its hand. Now which cards you get to see is luck, so a card is worth what having it in your deck is worth)
// main: what each card is worth by itself, before its price is taken off. price: what a price takes off, for any card: price[0] * (p - 3) + price[1] * (p - 3)^2. Every card's price
// goes up or down by one now and then, so every card of a game says something about that. pair: what two are worth together, beyond that. n: how many card numbers there are
// curve: what a deck loses when its twelve cards cost more or less than ALLIN mana in all: curve * (sum - ALLIN)^2 / 10. Cards that cost a lot are good one by one and bad together
// How far a game was won counts too, not only who won it: that says about half as much again
// o.keep: a test for which games to use. o.prior: a starting guess for the pairs. A pair is pulled back towards it (or towards nothing) by as much as luck could have made it look
const D = 12, T = 2 * D, SIZE = 40, ALLIN = 38, costIn = (buf, at, j) => (buf[at + T + 2 + (j >> 1)] >> (j & 1 ? 4 : 0)) & 15;
function fit(buf, n, o = {}) {
  const G = Math.floor(buf.length / SIZE), use = o.keep || (() => true), E = 4, m = n + E, main = new Float64Array(m), pair = new Float64Array(n * n), cnt = new Float64Array(n), rounds = o.rounds || 3; let se, games = 0, sd = 0, lean = 0, trust = null, phi = 1;
  const sg = Array.from({ length: T }, (_, j) => (j < D ? 1 : -1)), SOFT = Float64Array.from({ length: 129 }, (_, d) => 1 / (1 + Math.exp(-(d - 64) / 3))), y = at => SOFT[buf[at + T]];
  // (beyond the cards: who began, and the prices of the one side less those of the other)
  const X = new Float64Array(E), extra = at => { let a = 0, b = 0, s0 = 0, s1 = 0; for (let j = 0; j < T; j++) { const p = costIn(buf, at, j) - 3; a += sg[j] * p; b += sg[j] * p * p; if (j < D) s0 += p + 3; else s1 += p + 3; } X[0] = buf[at + T + 1] & 1 ? -1 : 1; X[1] = a; X[2] = b; X[3] = ((s0 - ALLIN) ** 2 - (s1 - ALLIN) ** 2) / 10; };
  const eta = at => { extra(at); let e = X[0] * main[n] + X[1] * main[n + 1] + X[2] * main[n + 2] + X[3] * main[n + 3]; for (let j = 0; j < D; j++) { const a = buf[at + j], b = buf[at + D + j]; e += main[a] - main[b]; for (let k = j + 1; k < D; k++) e += pair[a * n + buf[at + k]] - pair[b * n + buf[at + D + k]]; } return e; };
  for (let r = 0; r < rounds; r++) {
    for (let it = 0; it < (r ? 1 : 4); it++) {          // Newton's steps for the cards by themselves, the prices and playing first
      const H = Array.from({ length: m }, () => new Float64Array(m)), g = new Float64Array(m); let off = 0, all = 0; cnt.fill(0); games = 0;
      for (let k = 0; k < G; k++) { if (!use(k)) continue; const at = k * SIZE, p = 1 / (1 + Math.exp(-eta(at))), w = p * (1 - p), d = y(at) - p; games++; off += d * d; all += w;
        for (let i = 0; i < T; i++) { const a = buf[at + i], Ha = H[a], q = sg[i] * w; cnt[a]++; g[a] += sg[i] * d; for (let j = 0; j < T; j++) Ha[buf[at + j]] += q * sg[j]; for (let e = 0; e < E; e++) { Ha[n + e] += q * X[e]; H[n + e][a] += q * X[e]; } }
        for (let e = 0; e < E; e++) { g[n + e] += X[e] * d; for (let f = 0; f < E; f++) H[n + e][n + f] += w * X[e] * X[f]; } }
      // (only differences between cards count, since every deck has twelve: the cards' sum is held at nothing)
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) H[i][j] += games * 0.001; for (let i = 0; i < n; i++) if (!cnt[i]) H[i][i] += 1; for (let e = 1; e < E; e++) H[n + e][n + e] += 1e-6 * games + 1e-3;
      const info = inv(H.map(r => [...r])), s = info.map(r => r.reduce((t, v, i) => t + v * g[i], 0)); for (let i = 0; i < m; i++) main[i] += s[i]; phi = off / all; se = info.map((r, i) => Math.sqrt(Math.max(0, r[i] * phi))); }
    if (o.pairs === false) break;
    // pairs: one step each, held back by how unsure it is
    const g = new Float64Array(n * n), h = new Float64Array(n * n);
    for (let k = 0; k < G; k++) { if (!use(k)) continue; const at = k * SIZE, p = 1 / (1 + Math.exp(-eta(at))), w = p * (1 - p) / phi, d = (y(at) - p) / phi; for (let s = 0; s < 2; s++) for (let i = 0; i < D; i++) for (let j = i + 1; j < D; j++) { const a = buf[at + s * D + i], b = buf[at + s * D + j], q = a < b ? a * n + b : b * n + a; g[q] += s ? -d : d; h[q] += w; } }
    if (!r && o.prior) { let a = 0, b = 0; for (let q = 0; q < n * n; q++) if (h[q] > 1) { a += g[q] * o.prior[q]; b += h[q] * o.prior[q] ** 2; } lean = Math.max(0, Math.min(1, (a + 0.6 / 0.09) / (b + 1 / 0.09))); trust = [a / b, 1 / Math.sqrt(b)]; }          // (how far the starting guess can be trusted: 1 is all the way. With few games the answer is only a guess itself, so it starts from 0.6)
    if (!r) { let S = 0, N = 0; for (let q = 0; q < n * n; q++) if (h[q] > 1) { S += h[q] * (g[q] / h[q] - (o.prior ? lean * o.prior[q] : 0)) ** 2 - 1; N += h[q]; } sd = o.sd || Math.sqrt(Math.max(1e-6, S / N)); }          // (how much real pairs differ, once luck is taken off)
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const q = i * n + j; const m0 = o.prior ? lean * o.prior[q] : 0, v = pair[q] + (g[q] - (pair[q] - m0) / sd ** 2) / (h[q] + 1 / sd ** 2); pair[q] = pair[j * n + i] = v; }
  }
  return { main: main.slice(0, n), first: main[n], price: [main[n + 1], main[n + 2]], priceSe: [se[n + 1], se[n + 2]], curve: main[n + 3], curveSe: se[n + 3], pair, se: se.slice(0, n), cnt, games, sd, lean, trust, phi, eta, y };
}
module.exports = { read, fit, solve, inv, SIZE, ALLIN, DECK: D };
