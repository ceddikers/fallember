'use strict';
// THE TIGER (act 3, common). A real tiger, in long grass. The whole hillside's one: the light and the shadow in the grass are its stripes, the top of the hill's its ears, its shoulder and its back, and two patches of sun are its eyes. The real one's coming out of the middle of it.
// The big one's drawn blind first, as light, white fur, stripes and which way the coat lies, and then every blade of grass on the hill takes its colour from that. Everything's in this block: no names outside it.
{
  const W = 400, H = 225;
  // a body out of groups of muscles, with the coat's light, its markings and single hairs laid over it (from tools/wound-beasts.js, which isn't loaded in this page)
  function sculpt(G, T, o = {}) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const g of G) for (const [a, b, c, d, r, q] of g.m) { const R = Math.max(r, q) + 5; x0 = Math.min(x0, a - R, c - R); x1 = Math.max(x1, a + R, c + R); y0 = Math.min(y0, b - R, d - R); y1 = Math.max(y1, b + R, d + R); }
    const [bx0, by0, bx1, by1] = prBox(x0, y0, x1, y1), W = bx1 - bx0 + 3, Hh = by1 - by0 + 3, H = new Float32Array(W * Hh), I = new Int8Array(W * Hh).fill(-1), D = new Int8Array(W * Hh);
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      const X = x + bx0 - 1 + PR.ox + 0.5, Y = y + by0 - 1 + PR.oy + 0.5; let best = -1e9, id = -1;
      G.forEach((g, gi) => {
        const K = g.k || 0.5; let s = 0, n = 0;
        for (const [a, b, c, d, r, q, z = 0] of g.m) { const ex = c - a, ey = d - b, L = ex * ex + ey * ey, t = L ? clamp(((X - a) * ex + (Y - b) * ey) / L, 0, 1) : 0, R = r + (q - r) * t, dd = (X - a - ex * t) ** 2 + (Y - b - ey * t) ** 2; if (dd >= R * R) continue; s += Math.exp(K * (Math.sqrt(R * R - dd) * 0.85 + z)); n++; }
        if (n) { const h = Math.log(s) / K + (g.z || 0) + 40; if (h > best) { best = h; id = gi; } }
      });
      if (id >= 0) { H[y * W + x] = best; I[y * W + x] = id; }
    }
    prPart(); const N = T.length;
    for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x, id = I[i]; if (id < 0) { D[i] = -1; continue; }
      const same = j => I[j] >= 0 && Math.abs(H[j] - H[i]) < 5 ? H[j] : null, l = same(i - 1), r = same(i + 1), u = same(i - W), d = same(i + W), h = H[i];
      const gx = l !== null && r !== null ? (r - l) / 2 : l !== null ? Math.min(h - l, 0) - 0.8 * (r === null && I[i + 1] < 0) : r !== null ? Math.max(r - h, 0) + 0.8 * (I[i - 1] < 0) : 0, gy = u !== null && d !== null ? (d - u) / 2 : u !== null ? Math.min(h - u, 0) - 0.8 : d !== null ? Math.max(d - h, 0) + 0.8 : 0;
      const n = 1 / Math.hypot(gx, gy, 1), g = G[id], X = x + bx0 - 1 + PR.ox, Y = y + by0 - 1 + PR.oy;
      let t = 0.42 + 0.36 * (-gx * 0.26 + gy * 0.7) * n + 0.12 * n + (g.tone || 0) + (o.mark ? o.mark(X, Y, id, gy * n) : 0);
      // a soft dark line where one muscle group passes in front of another
      for (const j of [i - 1, i + 1, i - W, i + W]) if (I[j] >= 0 && I[j] !== id && H[j] > h + 2.2) { t -= 0.2; break; }
      D[i] = clamp(Math.floor(t * N), 0, N - 1); const col = o.tint && o.tint(X, Y, t, id), p = (y + by0 - 1) * PR.SW + x + bx0 - 1; PR.col[p] = col || T[D[i]]; PR.id[p] = PR.cur; if (col) D[i] = -2;
    }
    // hairs: one tone off the coat, thin, lying the way the coat lies; at the edge some stand a little proud of the body
    const S = o.step || 3; let q = 0;
    for (let y = 1; y < Hh - 1; y += S) for (let x = 1; x < W - 1; x += S) {
      q++; const px = clamp(Math.round(x + hash2(q, 1, 4) * S), 1, W - 2), py = clamp(Math.round(y + hash2(q, 2, 4) * S), 1, Hh - 2), i = py * W + px, id = I[i]; if (id < 0 || D[i] < 0) continue; const g = G[id]; if (g.skin) continue;
      const X = px + bx0 - 1 + PR.ox, Y = py + by0 - 1 + PR.oy, a = (typeof g.fur === 'function' ? g.fur(X, Y) : g.fur) + (hash2(q, 3, 4) - 0.5) * 0.5, L = (g.len || 5) * (0.6 + 0.8 * hash2(q, 4, 4)), up = hash2(q, 5, 4) > 0.5 ? 1 : -1; let out = 0;
      for (let k = 0; k < L; k++) { const cx = Math.round(px + Math.cos(a) * k), cy = Math.round(py + Math.sin(a) * k); if (cx < 0 || cy < 0 || cx >= W || cy >= Hh) break; const j = cy * W + cx, p = (cy + by0 - 1) * PR.SW + cx + bx0 - 1; if (cx + bx0 < 1 || cy + by0 < 1 || cx + bx0 > PR.w || cy + by0 > PR.h) break;
        if (I[j] < 0) { if (Y > -9 || ++out > (g.tuft ?? 2)) break; if (PR.col[p] && PR.id[p] !== PR.cur) break; PR.col[p] = T[clamp(D[i] + (up > 0 ? 1 : 0), 0, N - 1)]; PR.id[p] = PR.cur; continue; }
        if (I[j] !== id || D[j] < 0 || Math.abs(H[j] - H[i]) > 9) break; PR.col[p] = T[clamp(D[j] + up, 0, N - 1)]; }
    }
  }
  // ---------------------------------------------------------------- the big one. u across its face, v down its nose, from between the eyes
  const OX = 146, OY = 70, F = (u, v) => ({ x: OX + (u < 0 ? u * 0.9 : u) * 0.975 - v * 0.2, y: OY + (u < 0 ? u * 0.9 : u) * 0.2 + v * 0.98 });
  function guide() {
    // how the light falls on it
    const GR = Array.from({ length: 24 }, (_, i) => packRGB(i * 10 + 5, 0, 0)), cap = (a, b, c, d, r, q, z = 0) => { const A = F(a, b), B = F(c, d); return [A.x, A.y, B.x, B.y, r, q, z]; };
    prBegin(0, 0, W, H); sculpt([
      { m: [[258, 84, 262, 150, 56, 76], [300, 104, 350, 130, 58, 90], [390, 96, 430, 130, 62, 90], [226, 88, 236, 150, 44, 64]], z: -30, k: 0.16, skin: 1 },
      { m: [[196, 76, 222, 90, 46, 52], [186, 104, 206, 128, 44, 48]], z: -18, k: 0.18, skin: 1 },
      { m: [cap(-46, -34, -56, -46, 17, 13), cap(46, -34, 56, -46, 17, 13)], z: -8, k: 0.4, skin: 1 },
      { m: [cap(-18, -14, 18, -14, 38, 38), cap(-20, 16, 20, 16, 36, 36), cap(-40, 26, -46, 44, 20, 16), cap(40, 26, 46, 44, 20, 16), cap(-14, 44, 14, 44, 28, 28), cap(0, 60, 0, 68, 15, 12)], z: 0, k: 0.22, skin: 1 },
      { m: [cap(0, -8, 0, 34, 10, 11, 26), cap(-13, 50, -9, 54, 14, 13, 17), cap(13, 50, 9, 54, 14, 13, 17), cap(-34, -14, -11, 0, 9, 8, 26), cap(34, -14, 11, 0, 9, 8, 26)], z: 0, k: 0.2, skin: 1 }], GR, { step: 9 });
    const L = new Float32Array(W * H).fill(-1); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = PR.col[y * PR.SW + x]; if (c) L[y * W + x] = ((c & 255) - 5) / 230; }
    // what's white, what's black
    const layer = f => { const [c, g] = a6Cv(W, H); g.fillStyle = '#fff'; f(g); const D = g.getImageData(0, 0, W, H).data, M = new Float32Array(W * H); for (let i = 0; i < M.length; i++) M[i] = D[i * 4 + 3] / 255; return M; };
    const blob = (g, u, v, ru, rv, a = 0) => { const p = F(u, v); g.beginPath(); g.ellipse(p.x, p.y, ru, rv, (a + 11) * D2R, 0, TAU); g.fill(); }, st = (g, P, w) => { const S = a5Sp(P, 14, true), n = S.length - 1; for (let i = 0; i <= n; i++) { const z = i / n, r = w * Math.pow(Math.sin(Math.PI * Math.pow(clamp(z, 0.001, 0.999), 0.7)), 0.8); g.beginPath(); g.arc(S[i].x, S[i].y, Math.max(0.4, r), 0, TAU); g.fill(); } }, fs = (g, P, w) => { for (const s of [-1, 1]) st(g, P.map(([u, v]) => F(u * s, v)), w * (0.85 + 0.3 * hash2(P[0][1], s, 5))); };
    const white = layer(g => { for (const s of [-1, 1]) { blob(g, 27 * s, -13, 14, 5.6, -26 * s); blob(g, 45 * s, 26, 14, 21, -16 * s); blob(g, 14 * s, 52, 16, 13); blob(g, 27 * s, 11, 13, 4.6, -14 * s); blob(g, 51 * s, -39, 8, 8); } blob(g, 0, 68, 20, 12); });
    const black = layer(g => {
      fs(g, [[1, -46], [2, -36], [1, -22]], 2.4); fs(g, [[4, -42], [14, -45], [26, -50]], 3); fs(g, [[3, -33], [14, -35], [30, -42], [38, -40]], 3.6); fs(g, [[4, -24], [12, -26], [20, -31]], 3); fs(g, [[36, -30], [44, -24], [48, -12]], 3.4); fs(g, [[32, -26], [40, -17], [43, -5]], 2.6);
      fs(g, [[33, 2], [47, 4], [58, 16], [60, 32]], 4.4); fs(g, [[37, 14], [47, 20], [53, 34], [50, 48]], 4); fs(g, [[35, 28], [42, 36], [44, 50], [36, 62]], 3.4); fs(g, [[62, 2], [70, 20], [68, 42], [56, 60]], 4.4); fs(g, [[8, 9], [14, 1], [26, -5], [42, -6]], 3); fs(g, [[9, 6], [9, 14], [11, 24]], 2.2); fs(g, [[3, 0], [4, 8], [3, 16]], 1.4); fs(g, [[2, 22], [8, 26], [12, 32]], 1.3); fs(g, [[36, -42], [44, -54], [56, -60]], 2.8); fs(g, [[54, -60], [68, -54], [68, -40]], 3.2);
      fs(g, [[1, 52], [2, 58], [14, 62], [27, 71]], 2); for (const s of [-1, 1]) for (const [u, v] of [[14, 46], [20, 48], [16, 52], [23, 53], [18, 57]]) blob(g, u * s, v, 1.3, 1);
      for (const [P, w] of [[[[214, 40], [212, 66], [222, 100]], 5], [[[230, 32], [232, 60], [244, 96], [238, 128]], 6.4], [[[252, 22], [250, 56], [262, 92], [256, 126]], 6], [[[272, 24], [276, 60], [274, 104], [284, 140]], 7.4], [[[292, 34], [300, 66], [296, 96]], 5], [[[310, 42], [318, 76], [312, 118], [320, 150]], 7], [[[330, 46], [340, 72], [336, 100]], 5], [[[348, 42], [360, 78], [354, 120], [364, 152]], 7.6], [[[370, 36], [380, 66], [376, 98]], 5.4], [[[390, 32], [402, 70], [396, 118]], 7.4], [[[200, 138], [214, 150], [234, 152]], 5], [[[208, 122], [224, 130], [246, 126]], 4]]) st(g, P.map(([x, y]) => ({ x, y })), w); });
    const nose = layer(g => { g.beginPath(); const q = [[-13, 38], [0, 36], [13, 38], [8, 47], [1.4, 52], [-1.4, 52], [-8, 47]].map(p => F(...p)); q.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.fill(); }), lids = layer(g => { for (const s of [-1, 1]) { g.beginPath(); const q = a5Sp([[10, 9, 1], [17, 2], [27, -2], [38, -3, 1], [30, 5], [20, 9]].map(([u, v, c]) => Object.assign(F(u * s, v), { c })), 6); q.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.fill(); } });
    return { L, white, black, nose, lids };
  }
  const EYES = [F(-24, 3), F(24, 3)];
  // ---------------------------------------------------------------- the real one, coming down out of the grass: forelegs out, hind legs still pushing. x+ is its nose
  const TILT = 11 * D2R, TC = Math.cos(TILT), TS = Math.sin(TILT), ro = (x, y) => [x * TC - y * TS, x * TS + y * TC], back = (x, y) => [x * TC + y * TS, -x * TS + y * TC], mm = L => L.map(([a, b, c, d, r, q, z]) => [...ro(a, b), ...ro(c, d), r, q, z]);
  const OR = a6R(['#2c0e0c', '#5a2010', '#964016', '#d06c20', '#f0983c', '#ffc878', '#fff0c0']), WT = a6R(['#4c4860', '#7c7890', '#b4b0bc', '#e8e4e4', '#ffffff']), BL = a6R(['#030308', '#0a080e', '#181218', '#2c2226']);
  const HK = 1.16, hd = (x, y) => [55 + (x - 54) * HK, -20 + (y + 14) * HK], dh = (x, y) => [54 + (x - 55) / HK, -14 + (y + 20) / HK], hm = L => L.map(([a, b, c, d, r, q, z]) => [...hd(a, b), ...hd(c, d), r * HK, q * HK, z]);
  const TM = [0, 1].map(HEAD => { const [c, g] = a6Cv(600, 240); g.fillStyle = '#fff'; g.scale(2, 2); g.translate(180, 60); const st = (P, w) => { const S = a5Sp(P.map(([x, y]) => ({ x, y })), 12, true), n = S.length - 1; for (let i = 0; i <= n; i++) { const z = i / n, r = w * Math.pow(Math.sin(Math.PI * Math.pow(clamp(z, 0.001, 0.999), 0.62)), 0.75); g.beginPath(); g.arc(S[i].x, S[i].y, Math.max(0.3, r), 0, TAU); g.fill(); } };
    if (HEAD) g.translate(0, 0); for (const [P, w] of HEAD ? [[[[54, -7], [49, -4], [47, 3]], 1.5], [[[55, -12], [49, -12], [43, -7]], 1.4], [[[50, -30], [54, -27], [57, -23]], 1.1], [[[47, -25], [53, -25.4], [59, -24]], 1], [[[46, -20], [51, -21.4], [55, -20.6]], 1.1], [[[58, -16.4], [52, -16.4], [46, -13]], 1.2], [[[63, -20], [66, -16], [68, -12]], 0.7]] : [[[[16, -26], [13, -14], [16, -2]], 2.2], [[[7, -27], [4, -12], [8, 2], [4, 9]], 2.5], [[[-1, -27], [-4, -17], [-2, -7]], 2], [[[-8, -27], [-12, -10], [-7, 5]], 2.7], [[[-16, -27], [-20, -16], [-17, -7]], 1.9], [[[-23, -26], [-28, -10], [-23, 5]], 2.6], [[[-32, -26], [-37, -14], [-33, -5]], 2.1], [[[-41, -23], [-47, -8], [-41, 5]], 2.7], [[[-51, -21], [-57, -6], [-49, 7]], 2.6], [[[-60, -16], [-64, -3], [-55, 11]], 2.3], [[[-33, 8], [-42, 14], [-56, 11]], 2.1], [[[-36, 17], [-44, 21], [-56, 18]], 1.8], [[[-54, 21], [-58, 27], [-63, 32]], 1.5], [[[-66, 24], [-69, 32]], 1.3], [[[25, -22], [22, -8], [28, 3]], 2.1], [[[33, -26], [31, -11], [35, 0]], 2], [[[25, 8], [34, 11], [38, 19]], 1.5], [[[43, 14], [47, 22], [43, 30]], 1.4], [[[56, 19], [59, 27], [55, 35]], 1.3], [[[39, -34], [36, -18], [40, -2]], 2.4], [[[45, -34], [42, -18], [46, 0]], 2.1]]) st(P, w);
    if (!HEAD) for (let i = 0; i < 5; i++) { const x = -68 - i * 9, y = [-15, -20.4, -21.4, -20.6, -25][i]; st([[x + 1, y - 7], [x - 1, y], [x + 1, y + 7]], 1.9); } g.beginPath(); g.arc(-112, -33, 6, 0, TAU); g.fill(); const D = g.getImageData(0, 0, 600, 240).data; return (x, y) => { const X = Math.round((x + 180) * 2), Y = Math.round((y + 60) * 2); return X >= 0 && Y >= 0 && X < 600 && Y < 240 && D[(Y * 600 + X) * 4 + 3] > 120; }; });
  const wht = (x, y, id) => { const n = 2.4 * (hash2(Math.round(x / 2), Math.round(y / 2), 41) - 0.5), d = (a, b, r, q = 1) => Math.hypot(x - a, (y - b) * q) < r + n * 0.5; if (id === 2) return y + n > (x > 24 ? -1 : 3.4); if (id === 6) return d(68, -8, 7) || d(51, -4, 7) || d(59.6, -23.4, 3.6, 1.5) || d(61, -13, 4, 1.4); if (id === 7) return true; if (id === 4) return y + n > -4; if (id === 5) return y + n > (x < 30 ? 13 : 0.5 * x - 1) || x > 74; if (id === 3) return (x > -43 && y > 9 + 0.9 * (-34 - x) + n) || (x < -58 && y > 0.6 * -x - 8); if (id === 1) return y > 15 + n || x > 78; if (id === 0) return x > -40 && y > 14; return false; };
  function beast() {
    const G = [
      { m: mm([[-44, 0, -34, 20, 13, 8.4], [-34, 20, -56, 31, 7, 4.6], [-56, 31, -67, 39, 4.8, 5.4]]), z: -12, tone: -0.12, fur: 2.2, len: 3 },
      { m: mm([[26, 2, 48, 10, 9.4, 6.8], [48, 10, 72, 12, 6.6, 5.4], [72, 12, 81, 14.6, 6.6, 6]]), z: -10, tone: -0.1, fur: 3.2, len: 3 },
      { m: mm([[-46, -5, -26, -8, 16, 16.6], [-26, -8, 4, -9, 16.4, 17], [4, -9, 26, -8, 17.6, 17.4], [26, -5, 36, -3, 16, 12.4], [18, -21, 24, -20, 7, 7, 4]]), fur: Math.PI - 0.1, len: 4 },
      { m: mm([[-50, -4, -42, 6, 16.6, 14], [-44, 6, -46, 22, 12, 8], [-46, 22, -68, 28, 7.6, 4.8], [-68, 28, -83, 35, 5, 5.6]]), z: 5, fur: 2.3, len: 4 },
      { m: mm([[28, -12, 46, -19, 15.8, 15], [42, -10, 48, -10, 13, 12]]), z: 3, fur: 2.9, len: 6, tuft: 3 },
      { m: mm([[20, -3, 32, 12, 13.6, 10.6], [32, 12, 52, 24, 9.4, 7.2], [52, 24, 68, 30, 7, 6.4], [68, 30, 77, 32.6, 7.4, 6.8]]), z: 8, fur: 3, len: 3 },
      { m: mm(hm([[50, -18, 57, -18, 11.8, 11], [45, -10, 49, -6, 10, 9], [61, -13, 70, -10.6, 8, 6.4], [57, -22, 62, -20, 5, 4.4, 5]])), z: 10, k: 0.6, fur: 2.9, len: 3 },
      { m: mm(hm([[54, -2, 64, 5.6, 5.2, 4]])), z: 9, fur: 2.6, len: 2 },
      { m: mm(hm([[47, -26, 44, -32, 5.4, 4.6]])), z: 7, fur: 4, len: 3 }, { m: mm(hm([[57, -27, 57, -32, 4.4, 3.6]])), z: -2, tone: -0.1, fur: 4, len: 2 },
      { m: mm([[-58, -11, -78, -21, 5.6, 4.8], [-78, -21, -98, -20, 4.8, 4.4], [-98, -20, -112, -33, 4.4, 4]]), z: -4, fur: 3.5, len: 4 }];
    const T = OR; sculpt(G, T, { tint: (X, Y, t, id) => { const Z = back(X, Y), [x, y] = id > 5 && id < 10 ? dh(...Z) : Z, v = (n, k = 0) => clamp(Math.floor((t + k) * n), 0, n - 1); if (id === 8) { const d = Math.hypot(x - 45.6, y + 29); return d < 2.8 ? WT[v(5, -0.1)] : BL[v(4)]; } if (id !== 7 && id !== 9 && TM[id === 6 ? 1 : 0](x, y)) return BL[v(4, -0.12)]; if (wht(x, y, id)) return WT[v(5, 0.12)]; return 0; } });
    const q0 = (x, y) => { const p = ro(x, y); return { x: p[0], y: p[1] }; }, q = (x, y) => q0(...hd(x, y)), dot = (x, y, c) => prDot(q(x, y), PK(c));
    // the mouth, the nose, the eye, the claws
    prPart(); prNoRim(); a5Mass([['p', [q(56, -5), q(64, -5.4), q(71, -4.6), q(67, 0), q(63, 2), q(57, -0.4)], 2, 0.4]], a5R(['#14040a', '#3c0c14', '#74202c', '#a84048']), { grain: 0, amb: 0.1 }); prNoRim();
    for (const [x, y, l, d] of [[70, -5, 5, 1], [66.6, -5, 2, 1], [63.6, 2.4, 4, -1], [60.4, -0.4, 2, -1]]) a5Mass([['c', q(x, y), q(x - 0.6, y + l * d), 1.1, 0.3]], a5R(['#a8a090', '#ece4d0', '#ffffff']), { grain: 0, amb: 0.5 }); a5Mass([['c', q(74, -13), q(75.6, -10.6), 2.2, 1.7]], a5R(['#1c0a10', '#5c2c34', '#a8605c']), { grain: 0, amb: 0.2 });
    // (its eye, by hand: the lid slants down to the nose)
    { const e = q(61, -17.4), R0 = Math.round(e.x), R1 = Math.round(e.y), E = ['kk......', '.kkkk...', 'wkaaykk.', '.kakyyk.', '..kaaykk', '..wkkk..'], C = { k: '#050408', a: '#ffb020', y: '#fff0a0', w: '#f4ece0' }; prPart(); prNoRim(); E.forEach((r, a) => [...r].forEach((c, b) => { if (C[c]) prDot({ x: R0 - 4 + b, y: R1 - 3 + a }, PK(C[c])); })); }
    for (const [x, y] of [[83, 36], [81, 38.6], [84, 32.6], [86.6, 17], [85.4, 19.6], [87, 14]]) a5Mass([['c', q0(x - 1.6, y - 1), q0(x + 2.4, y + 1.8), 1.2, 0.4]], a5R(['#8c8478', '#ece4d0', '#ffffff']), { grain: 0, amb: 0.5 }); for (let i = 0; i < 5; i++) { const a = q(69 - i * 0.7, -8 + i * 0.9), b = q(62 - i * 2, -2 + i * 3.4); if (i < 4) prLine(a, { x: lerp(a.x, b.x, 0.9), y: lerp(a.y, b.y, 0.9) }, PK('#ffffff'), false); }
  }
  // ---------------------------------------------------------------- and the grass that makes it
  const CO = [['#0a1c30', '#183c4a', '#305e58'], ['#17384a', '#35624f', '#6c8c4e'], ['#2c5648', '#6c8a46', '#c0b85a'], ['#4a7042', '#a8aa4c', '#fbe690'], ['#8c9444', '#f4d670', '#fffce0']], BK = [['#02050f', '#050c1a', '#0c1a2c'], ['#040a18', '#0a1828', '#1c3a48']], WH = [['#35586a', '#749492', '#b4c8ac'], ['#6c8878', '#ccd0a0', '#fffde4']];
  A6.tiger = { act: 3, tier: 'common', name: 'The Tiger', fig: () => a6Fig([-130, -70, 104, 66], beast, { act: 3, lit: { dim: 0.04, wash: 0.24 } }), finish: { bloom: 0.6, vig: 0.3, th: 214 }, draw(S) {
    const g = S.g, G = guide(), SX = 384, SY = 40; a6Dune(g, { sx: SX, sy: SY, grass: 0.4 });
    const at = (M, x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : M[Math.round(y) * W + Math.round(x)]), on = (x, y) => at(G.L, clamp(Math.round(x), 0, W - 1), clamp(Math.round(y), 0, H - 1)) >= 0, gnd = x => a6Hill(x) + 4;
    const kind = (x, y) => { const X = clamp(Math.round(x), 0, W - 1), Y = clamp(Math.round(y), 0, H - 1), i = Y * W + X; if (G.L[i] < 0) return null; return { l: G.L[i], b: G.black[i] > 0.5, w: G.white[i] > 0.5, n: G.nose[i] > 0.5, e: G.lids[i] > 0.5 }; };
    const rim = (x, y) => { for (let j = 2; j <= 9; j++) if (!on(x + j * 0.5, y - j)) return 1 - j / 11; return 0; };
    // under the blades
    g.drawImage(a6Img((x, y) => { const k = kind(x, y); if (!k) return 0; const n = flbNoise(x / 2, y / 5, 7101) - 0.5; if (k.b || k.n) return PK(n > 0.12 ? '#0a1626' : '#040814'); const v = clamp((k.l - 0.2) * 1.5 + n * 0.5, 0, 0.99); return k.w ? a6Pick(a6R(['#2c4c60', '#5c7c84', '#a0b49c']), v * 3, x, y) : a6Pick(a6R(['#0a1c30', '#17384a', '#2c5648', '#4a7042']), v * 3.4, x, y); }), 0, 0);
    const B = []; for (let i = 0; i < 26000; i++) { const h = k => hash2(i, k, 7111), x = -6 + 412 * h(1), y = 232 * h(2); if (!on(x, y) && y < gnd(x)) continue; B.push([x, y, i]); } B.sort((a, b) => a[1] - b[1]);
    const front = ([x, y]) => (x > 226 && y > 192 - 0.06 * (x - 226)) || y > 206, blade = ([x, y, i], f) => {
      const h = k => hash2(i, k, 7121), k = kind(x, y); let dx = -0.4 - 0.4 * h(3), dy = -1, L = (5 + 7 * y / H) * (0.6 + 0.7 * h(4)), C;
      if (k) {
        const fx = x - (OX - 6), fy = y - (OY + 34), fd = Math.hypot(fx * 0.9, fy), face = clamp(1 - (fd - 62) / 26, 0, 1); dx = lerp(0.55 + 0.4 * (h(3) - 0.5), fx / (fd + 8) * 1.1 + 0.3 * (h(3) - 0.5), face); dy = lerp(-0.85, fy / (fd + 8) - 0.34, face); const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n; L = lerp(8 + 6 * h(4), 5 + 5 * h(4), face);
        const r = rim(x, y), l = k.l + 0.26 * (h(5) - 0.5) + 0.16 * Math.sin(x * 0.05 - y * 0.09 + 3 * flbNoise(x / 30, y / 20, 7123)); if (k.n || k.e) return; C = k.b ? BK[h(6) > 0.8 ? 1 : 0] : k.w ? WH[l > 0.52 || r > 0.4 ? 1 : 0] : r > 0.45 && h(7) > 0.2 ? CO[4] : CO[clamp(Math.floor((l - 0.24) * 6.6), 0, 3)];
      } else { const w = Math.sin(x * 0.045 + y * 0.03 + 3.4 * flbNoise(x / 36, y / 40, 7131)); C = w > 0.42 ? BK[h(6) > 0.6 ? 1 : 0] : CO[clamp(Math.floor(1.2 + 1.5 * h(5) - w * 0.8), 0, 3)]; }
      for (let j = 0; j < L; j++) { const u = j / L, X = x + dx * j + (k ? 0 : dx * j * u * 0.6), Y = y + dy * j; if (k && !k.b) { const q = kind(X, Y); if (q && (q.b || q.e || q.n) && u > 0.25) break; } else if (k && u > 0.3) { const q = kind(X, Y); if (q && !q.b) break; } a6Px(g, X, Y, C[u < 0.4 ? 0 : u < 0.76 ? 1 : 2]); }
    };
    for (const b of B) if (!front(b)) blade(b);
    // its eyes, two patches of sun, and its nose, a wet hollow
    g.drawImage(a6Img((x, y) => { const i = y * W + x; if (G.nose[i] > 0.5) return PK(G.nose[i - W * 2] < 0.5 ? '#a8a878' : hash2(x, y >> 1, 3) > 0.76 ? '#2c2c3c' : '#0c0c18'); if (G.lids[i] < 0.5) return 0; const e = EYES[x < OX ? 0 : 1], d = Math.hypot(x - e.x, (y - e.y)); if (G.lids[i - W] < 0.5 || G.lids[i + W] < 0.5) return PK('#04060e'); if (d < 2.3) return PK('#05060e'); return PK(d < 4 ? '#ffb428' : y < e.y ? '#ffe878' : '#fff9cc'); }), 0, 0);
    for (const e of EYES) { a6Px(g, e.x - 1, e.y - 2, '#ffffff'); a6Glow(g, e.x, e.y, 20, '#ffc850', 0.32); }
    // the hole it's come out of, the grass laid open round it, and its shadow
    const TX = 214, TY = 161, HX = 276, HY = 143; g.drawImage(a6Img((x, y) => { const a = Math.atan2(y - HY, x - HX), d = Math.hypot((x - HX) / 36, (y - HY) / 27) + 0.6 * (hash2(Math.round(a * 30), 1, 7141) - 0.5); if (d < 1) return PK(hash2(Math.round((x + y * 0.5) / 1.4), y >> 3, 7143) > 0.72 ? '#0c1c2c' : '#03060e'); const q = Math.hypot((x - (TX - 16)) / 74, (y - 205) / 9); return q < 0.8 + 0.4 * hash2(x >> 2, y, 7145) ? PK('#050a18') : 0; }), 0, 0);
    for (let i = 0; i < 520; i++) { const h = k => hash2(i, k, 7151), a = h(1) * TAU, r = 0.55 + 0.7 * h(2), x = HX + Math.cos(a) * 36 * r, y = HY + Math.sin(a) * 27 * r, L = 8 + 15 * h(3), C = CO[clamp(Math.floor(0.6 + 3.2 * h(4) + 0.6 * Math.cos(a)), 0, 3)], b = a + 0.9 * (h(5) - 0.5); let X = x, Y = y, t = b; for (let j = 0; j < L; j++) { const u = j / L; a6Px(g, X, Y, C[u < 0.4 ? 0 : u < 0.76 ? 1 : 2]); X += Math.cos(t); Y += Math.sin(t) * 0.9 - 0.16; t += 0.02 * Math.sign(Math.sin(b)); } }
    a6Put(g, a6Fig([-130, -70, 104, 66], beast, { act: 3, lit: { dim: 0.04, wash: 0.24 } }), TX, TY);
    for (const b of B) if (front(b)) blade(b);
    // grass coming with it
    for (let i = 0; i < 120; i++) { const h = k => hash2(i, k, 7161), z = h(1), x = lerp(290, 96, z) + 30 * (h(2) - 0.5), y = lerp(122, 190, z) + (h(3) - 0.5) * (60 - 14 * z); if (Math.hypot(x - 150, y - 156) < 32) continue; const L = 4 + 9 * h(4), a = Math.PI * (0.94 + 0.3 * (h(5) - 0.5)), C = h(6) > 0.72 ? '#f4d670' : h(6) > 0.36 ? '#8a9c48' : '#1c4048'; for (let j = 0; j < L; j++) a6Px(g, x + Math.cos(a) * j, y - Math.sin(a) * j * 0.7 + 0.03 * j * j, C); }
    a6Put(g, a6Rim(a6Hero('heroGC', 'guard', 3), '#ffeaa0', 0.9, -0.4, { w: 2, dim: 0.06, to: '#141c4c' }), 46, 207, { right: true }); a6Tuft(g, 30, 64, 211, { h: 8, seed: 6 });
  } };
}
