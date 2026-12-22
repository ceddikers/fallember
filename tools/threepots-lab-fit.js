// Three Pots, the lab: from a pile of games to what each card is worth. See threepots-lab.js.
// A side's strength is the sum of what its seven cards are worth, plus what each pair of them is worth together. The chance to win follows from the difference
// between the two sides (a logistic curve). Every game says something about fourteen cards at once, so a few hundred thousand say a lot about each.
const fs = require('fs');
const read = files => { const B = [].concat(files).map(f => fs.readFileSync(f)); return Buffer.concat(B.map(b => b.subarray(0, b.length - b.length % 16))); };
function solve(A, b) { const n = b.length; A = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; for (let j = 0; j < n; j++) if (j !== i) { const f = A[j][i] / A[i][i]; if (f) for (let k = i; k <= n; k++) A[j][k] -= f * A[i][k]; } } return A.map((r, i) => r[n] / r[i]); }
const inv = A => { const n = A.length; const M = A.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]); for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i]; for (let k = 0; k < 2 * n; k++) M[i][k] /= d; for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i]; if (f) for (let k = 0; k < 2 * n; k++) M[j][k] -= f * M[i][k]; } } return M.map(r => r.slice(n)); };
// main: what each card is worth by itself. pair: what two are worth together, beyond that. n: how many card numbers there are. o.keep: a test for which games to use
// o.prior: a starting guess for the pairs. A pair is pulled back towards it (or towards nothing) by as much as luck could have made it look
function fit(buf, n, o = {}) {
  const G = buf.length / 16, use = o.keep || (() => true), main = new Float64Array(n), pair = new Float64Array(n * n), first = [0], cnt = new Float64Array(n), rounds = o.rounds || 3; let se, info, games = 0, sd = 0, lean = 0;
  const sg = Array.from({ length: 14 }, (_, j) => (j < 7 ? 1 : -1)), eta = at => { let e = first[0] * (buf[at + 15] & 1 ? -1 : 1); for (let j = 0; j < 7; j++) { const a = buf[at + j], b = buf[at + 7 + j]; e += main[a] - main[b]; for (let k = j + 1; k < 7; k++) e += pair[a * n + buf[at + k]] - pair[b * n + buf[at + 7 + k]]; } return e; };
  const y = at => { const m = buf[at + 14] - 64; return m > 0 ? 1 : m < 0 ? 0 : 0.5; };
  for (let r = 0; r < rounds; r++) {
    for (let it = 0; it < (r ? 1 : 4); it++) {          // Newton's steps for the cards by themselves (and for playing first)
      const H = Array.from({ length: n + 1 }, () => new Float64Array(n + 1)), g = new Float64Array(n + 1); cnt.fill(0); games = 0;
      for (let k = 0; k < G; k++) { if (!use(k)) continue; const at = k * 16, p = 1 / (1 + Math.exp(-eta(at))), w = p * (1 - p), d = y(at) - p, f = buf[at + 15] & 1 ? -1 : 1; games++;
        for (let i = 0; i < 14; i++) { const a = buf[at + i]; cnt[a]++; g[a] += sg[i] * d; for (let j = 0; j < 14; j++) H[a][buf[at + j]] += sg[i] * sg[j] * w; H[a][n] += sg[i] * f * w; H[n][a] += sg[i] * f * w; } g[n] += f * d; H[n][n] += w; }
      // (only differences between cards count, since every hand has seven: the cards' sum is held at nothing)
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) H[i][j] += games * 0.001; for (let i = 0; i < n; i++) if (!cnt[i]) H[i][i] += 1;
      info = inv(H.map(r => [...r])); const s = info.map(r => r.reduce((t, v, i) => t + v * g[i], 0)); for (let i = 0; i < n; i++) main[i] += s[i]; first[0] += s[n]; }
    se = info.map((r, i) => Math.sqrt(Math.max(0, r[i])));
    if (o.pairs === false) break;
    // pairs: one step each, held back by how unsure it is
    const g = new Float64Array(n * n), h = new Float64Array(n * n);
    for (let k = 0; k < G; k++) { if (!use(k)) continue; const at = k * 16, p = 1 / (1 + Math.exp(-eta(at))), w = p * (1 - p), d = y(at) - p; for (let s = 0; s < 2; s++) for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) { const a = buf[at + s * 7 + i], b = buf[at + s * 7 + j], q = a < b ? a * n + b : b * n + a; g[q] += s ? -d : d; h[q] += w; } }
    if (!r && o.prior) { let a = 0, b = 0; for (let q = 0; q < n * n; q++) if (h[q] > 1) { a += g[q] * o.prior[q]; b += h[q] * o.prior[q] ** 2; } lean = a / b; }          // (how far the starting guess can be trusted: 1 is all the way)
    if (!r) { let S = 0, N = 0; for (let q = 0; q < n * n; q++) if (h[q] > 20) { S += (g[q] / h[q] - (o.prior ? lean * o.prior[q] : 0)) ** 2 - 1 / h[q]; N++; } sd = o.sd || Math.sqrt(Math.max(1e-6, S / N)); }          // (how much real pairs differ, once luck is taken off)
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const q = i * n + j; const m0 = o.prior ? lean * o.prior[q] : 0, v = pair[q] + (g[q] - (pair[q] - m0) / sd ** 2) / (h[q] + 1 / sd ** 2); pair[q] = pair[j * n + i] = v; }
  }
  return { main, pair, first: first[0], se, cnt, games, sd, lean, eta, y };
}
module.exports = { read, fit, solve, inv };
