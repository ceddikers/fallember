'use strict';
// THE SUN DOGS (act 3, common). Three hounds running out of the sun, still on fire from it, with the ring round it behind them and an extra sun on each side. The light's tearing off their backs and the grass is burnt where they've been. Two of them are only light. The one in front's real: it's the darkest, it's the only one with a shadow, and it's about to land.
// Coursing hounds, as they are (a deep narrow chest, the belly drawn right up, a long neck and a longer head) and as nobody wants to meet them: heads down, ears flat, hackles up, lips off their teeth, nothing in their eyes but white. Everything's in this block: no names outside it.
{
  const W = 400, H = 225, SX = 300, SY = 50, hill = x => 166 - 46 * Math.pow(clamp(x / 400, 0, 1), 1.1) + 4 * Math.sin(x * 0.021 + 0.6);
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
  // ---------------------------------------------------------------- the hounds. Heads down, ears flat, lips off their teeth. COAT is the real one: burnt gold, dark. GLOW is the other two
  const COAT = a6R(['#0e060e', '#2a0e16', '#561e14', '#8e3a12', '#cc701a', '#ffb840', '#fff0ac']), GLOW = a6R(['#8a3a10', '#c4641a', '#ee982c', '#ffc24c', '#ffe28c', '#fff8d0', '#ffffff']);
  // three moments of the run. h: where the head is, which way it points, how far open, how big. F, B: elbow, wrist, toes; stifle, hock, toes
  const RUN = {
    // just before it lands: coming down front first
    pounce: { tilt: 17, hip: [-30, -66], loin: [-15, -72], rib: [1, -66], chest: [14, -61], wth: [18, -76], nk: [36, -70], h: [44, -69, 9, 32, 1.24], tail: [[-38, -70], [-54, -77], [-72, -75], [-88, -84]], F: [[20, -58, 29, -41, 47, -28, 57, -21], [23, -60, 36, -45, 57, -37, 68, -31]], B: [[-38, -50, -60, -51, -76, -41], [-29, -52, -50, -59, -67, -54]] },
    // gathered: the back's a bow, and the hind feet have come past the front ones
    in: { tilt: 0, hip: [-22, -43], loin: [-10, -56], rib: [4, -55], chest: [15, -48], wth: [20, -61], nk: [36, -46], h: [43, -41, 7, 24, 1.16], tail: [[-30, -40], [-44, -30], [-60, -28], [-76, -36]], F: [[18, -46, 16, -28, 0, -14, -9, -4], [22, -48, 23, -30, 10, -15, 1, -6]], B: [[-4, -27, -11, -10, 8, -3], [3, -31, -3, -15, 16, -9]] },
    // stretched right out, just clear of the sun
    land: { tilt: 13, hip: [-32, -51], loin: [-16, -57], rib: [0, -51], chest: [14, -46], wth: [19, -59], nk: [37, -49], h: [44, -46, 7, 20, 1.14], tail: [[-42, -53], [-58, -53], [-76, -61], [-90, -71]], F: [[20, -44, 30, -28, 48, -18, 58, -12], [23, -46, 38, -34, 58, -30, 69, -25]], B: [[-42, -34, -62, -38, -76, -30], [-34, -38, -52, -46, -69, -44]] } };
  const SPOT = {};
  function hound(k, T) {
    const p = RUN[k], real = T === COAT, c = Math.cos(p.tilt * D2R), sn = Math.sin(p.tilt * D2R), ro = (x, y) => [x * c - (y + 60) * sn, x * sn + (y + 60) * c - 60], un = (x, y) => [x * c + (y + 60) * sn, -x * sn + (y + 60) * c - 60], mm = L => L.map(([a, b, d, e, r, q, z]) => [...ro(a, b), ...ro(d, e), r, q, z]), q = (x, y) => { const z = ro(x, y); return { x: z[0], y: z[1] }; };
    const [hx, hy, ha, jaw, S] = p.h, hc = Math.cos(ha * D2R) * S, hs = Math.sin(ha * D2R) * S, M = (u, v) => [hx + u * hc - v * hs, hy + u * hs + v * hc], jc = Math.cos((ha + jaw) * D2R) * S, js = Math.sin((ha + jaw) * D2R) * S, [jx, jy] = M(1, 6), J = (u, v) => [jx + u * jc - v * js, jy + u * js + v * jc], hm = (f, a, b, d, e, r, w, z) => [...f(a, b), ...f(d, e), r * S, w * S, z], TIPS = [];
    const toes = (wx, wy, x, y, r) => { const a = Math.atan2(y - wy, x - wx); return [-0.42, 0, 0.42].map(o => { const X = x + Math.cos(a + o) * 6, Y = y + Math.sin(a + o) * 6; TIPS.push([X, Y, a + o * 0.6]); return [x, y, X, Y, r, r * 0.74]; }); };
    const fore = ([sx, sy, ex, ey, wx, wy, x, y], z, tone) => ({ m: mm([[sx, sy, ex, ey, 8.6, 5.8], [ex, ey, lerp(ex, wx, 0.4), lerp(ey, wy, 0.4), 5.8, 5], [lerp(ex, wx, 0.4), lerp(ey, wy, 0.4), wx, wy, 5, 2.5], [wx, wy, wx, wy, 3.1, 3.1], [wx, wy, x, y, 2.6, 3], ...toes(wx, wy, x, y, 2.2)]), z, tone, k: 0.8, fur: 1.4, len: 3 });
    const hind = ([sx, sy, kx, ky, x, y], z, tone) => ({ m: mm([[p.hip[0] - 1, p.hip[1] + 2, sx, sy, 11.4, 7.6], [sx, sy, lerp(sx, kx, 0.5), lerp(sy, ky, 0.5), 7, 4.4], [lerp(sx, kx, 0.5), lerp(sy, ky, 0.5), kx, ky, 4.2, 2.3], [kx, ky, kx, ky, 3, 3], [kx, ky, x, y, 2.4, 2.8], ...toes(kx, ky, x, y, 2)]), z, tone, k: 0.8, fur: 2, len: 3 });
    const G = [
      hind(p.B[1], -12, -0.16), fore(p.F[1], -10, -0.12),
      { m: mm([0, 1, 2].map(i => [...p.tail[i], ...p.tail[i + 1], 2.6 - i * 0.6, 2 - i * 0.6])), z: -4, fur: 2.8, len: 3 },
      { m: mm([[...p.hip, ...p.loin, 10.6, 7.4], [...p.loin, ...p.rib, 7.4, 13.4], [...p.rib, ...p.chest, 13.6, 16]]), k: 0.7, fur: Math.PI, len: 4 },
      { m: mm([[p.chest[0] - 6, p.chest[1] + 7, p.chest[0] + 9, p.chest[1] + 3, 12.4, 9.6]]), z: 2, fur: 2.6, len: 4 },
      { m: mm([[p.wth[0] + 2, p.wth[1] + 5, ...p.nk, 11, 7.8], [...p.nk, hx - 2, hy, 7.8, 7]]), z: 3, fur: 2.9, len: 6, tuft: 4 },
      { m: mm([[p.wth[0] - 3, p.wth[1] + 5, p.F[0][0] + 2, p.F[0][1] - 1, 6.4, 7.6]]), z: 7, k: 0.8, fur: 1.9, len: 4 },
      hind(p.B[0], 5, 0),
      { m: mm([[p.hip[0] + 7, p.hip[1] + 3, p.B[0][0] + 3, p.B[0][1] - 3, 6.6, 5.4]]), z: 8, k: 0.8, tone: 0.03, fur: 1.8, len: 3 },
      fore(p.F[0], 8, 0),
      { m: mm([hm(J, 0, 0, 10, 0.4, 3.4, 2.4), hm(J, 10, 0.4, 19, 0, 2.4, 1.7)]), z: 6, tone: -0.1, fur: 3, len: 2 },
      { m: mm([hm(M, -3, 0, 5, -0.6, 7.2, 6), hm(M, 0, 4.6, 5, 5, 5, 3.4, 1), hm(M, 6, 0.4, 18, 1, 4.9, 3.3), hm(M, 18, 1, 25, 1.6, 3.2, 2.5)]), z: 10, k: 1, fur: 3, len: 2 },
      { m: mm([hm(M, 3, -5, 11.4, -1.4, 2.3, 1.5)]), z: 16, tone: 0.04, skin: 1 },
      { m: mm([hm(M, -4, -4.4, -13, -8.4, 3.2, 2.4), hm(M, -13, -8.4, -23, -8, 2.4, 0.7)]), z: 14, tone: -0.1, fur: 3, len: 3 }];
    sculpt(G, T, { mark: (X, Y, id, up) => { const [x, y] = un(X, Y); let v = up > 0.45 ? 0.08 : up < -0.4 ? -0.12 : 0; if (id === 3) { const r = (x - p.rib[0] + 13) / 26, d = y - lerp(p.rib[1], p.chest[1], clamp(r, 0, 1)); if (r > 0 && r < 1.1 && d > -7) v += 0.17 * Math.sin((x + d * 0.42) * 1.5) * clamp((d + 7) / 6, 0, 1); if (x < p.rib[0] - 8 && d > 2) v += 0.1 * Math.sin((x - d) * 1.1); } if (id === 4) v += 0.1 * Math.sin((x * 0.6 + y) * 0.9); if (id === 5) v += 0.12 * Math.sin((y * 0.8 + x * 0.55) * 0.95); if (id === 7 || id === 8) v += 0.09 * Math.sin((x + y * 0.35) * 0.95); return v; } });
    const dot = (P, col, over = false) => prDot(Array.isArray(P) ? q(P[0], P[1]) : P, typeof col === 'number' ? col : PK(col), over), hot = real ? ['#1c0408', '#5c1410', '#b43c14', '#ff9830'] : ['#7c2c0c', '#c45418', '#ffa030', '#fff0a0'];
    // the mouth, hot at the back of the throat, and the teeth
    prPart(); prNoRim(); const V = [M(5.4, 4.8), M(15, 4.2), M(24.4, 3.6), J(19, -1), J(11, -1.4), J(3, -2)].map(z => { const w = q(...z); return [w.x, w.y, 1]; }); a5Mass([['p', V, 1, 0.3]], a5R(hot), { grain: 0, amb: -0.1 }); prNoRim(); for (let i = 0; i < 26; i++) { const a = i / 25, b = M(4 + 5 * hash2(i, 1, 3), 6 + 4 * hash2(i, 2, 3)); dot(b, hot[a > 0.4 ? 3 : 2]); }
    const tooth = (f, u, v, len, w, dn) => { len *= S; const n = Math.ceil(len * 1.6); for (let i = 0; i <= n; i++) { const z = i / n, hw = w * S * (1 - z) + 0.24; for (let e = -hw; e <= hw; e += 0.5) dot(f(u + e / S - 0.9 * z * z * dn, v + dn * len * z / S), z < 0.16 ? '#c89858' : e < -hw * 0.3 ? '#f0d8a0' : '#ffffff'); } };
    for (const [u, l, w] of [[8.6, 2.6, 1.1], [11.4, 3.4, 1.2], [14.2, 2.8, 1.1], [16.8, 2.2, 0.9], [20.4, 6.2, 1.25], [23.4, 2.4, 0.8], [25, 2, 0.7]]) tooth(M, u, 3.7, l, w, 1); for (const [u, l, w] of [[6.6, 2.4, 1], [9.4, 3, 1.1], [12.2, 2.4, 1], [16.4, 5.2, 1.1], [18.6, 1.8, 0.7]]) tooth(J, u, -0.9, l, w, -1);
    // the lip off them, the skin of the muzzle gathered up, the nose
    for (let u = 6.4; u < 26; u += 0.5) { dot(M(u, 3.2 - 0.5 * Math.sin(u * 1.9)), real ? '#1a0508' : '#8a3a10'); if (u > 8) dot(M(u, 4 - 0.5 * Math.sin(u * 1.9)), real ? '#8c3020' : '#d07028'); } for (const [u0, v0, u1, v1] of [[10, -2.4, 12.6, 1.4], [12.6, -2, 15, 1.4], [15.2, -1.4, 17.2, 1.4], [18, -0.8, 19.4, 1.2]]) for (let i = 0; i <= 6; i++) { dot(M(lerp(u0, u1, i / 6), lerp(v0, v1, i / 6)), T[1]); dot(M(lerp(u0, u1, i / 6) - 0.9, lerp(v0, v1, i / 6)), T[4]); } for (const [u, v] of [[25.6, -0.6], [26.6, -0.2], [27.2, 0.6], [26, 0.6], [27, 1.4], [26.2, 1.6]]) dot(M(u, v), '#0c0408'); dot(M(26, -1), '#c88850');
    // the eye: white hot, nothing in it
    for (let u = 4.4; u < 12; u += 0.45) { dot(M(u, -3.6 + (u - 4.4) * 0.42), real ? '#0c0408' : '#5c1c0c'); if (!real) dot(M(u, -4.5 + (u - 4.4) * 0.42), '#8a3a10'); dot(M(u, -0.6 + (u - 4.4) * 0.2), real ? '#1c080c' : '#5c1c0c'); if (!real) dot(M(u, 0.3 + (u - 4.4) * 0.2), '#a84c14'); } for (let u = 6; u < 11; u += 0.4) { dot(M(u, -2.4 + (u - 6) * 0.34), '#ffffff'); if (u > 6.6 && u < 10.4) dot(M(u, -1.5 + (u - 6) * 0.26), '#fffbe0'); }
    // claws
    for (const [x, y, a] of TIPS) for (let i = 0; i <= 8; i++) { const z = i / 8, X = x + Math.cos(a + z * 0.7) * z * 5, Y = y + Math.sin(a + z * 0.7) * z * 5 - 0.6; dot([X, Y], z < 0.25 ? '#3c1810' : '#fff6d8'); if (z < 0.6) dot([X, Y + 0.9], z < 0.25 ? '#1c0a0c' : '#c8a068'); }
    // tendons down the legs, lit
    for (const L of [p.F[0].slice(2), p.B[0]]) for (let i = 0; i <= 20; i++) { const z = i / 20; if (hash2(i, 4, 9) > 0.8) continue; dot([lerp(L[0], L[2], 0.3 + 0.66 * z) + 0.4, lerp(L[1], L[3], 0.3 + 0.66 * z) - 0.6], T[5]); }
    const sp = P => { const z = q(...P); return [z.x, z.y]; }; SPOT[k] = { eye: sp(M(8.4, -1.8)), back: [sp(M(-1, -7)), sp([p.nk[0], p.nk[1] - 7]), sp([p.wth[0], p.wth[1] - 3]), sp([p.rib[0], p.rib[1] - 13]), sp([p.loin[0], p.loin[1] - 7]), sp([p.hip[0] - 4, p.hip[1] - 9]), sp(p.tail[1]), sp(p.tail[3])], hock: [sp([p.B[0][2], p.B[0][3]]), sp([p.B[1][2], p.B[1][3]]), sp([p.F[0][2] - 4, p.F[0][3]])] };
  }
  const BOX = [-112, -112, 104, 10], solid = k => a6Rim(a6Fig(BOX, () => hound(k, COAT), { light: false, rim: '#ffd060' }), '#ffe890', -0.6, -0.8, { w: 2, dim: 0, a: 0.9 }), ghost = k => a6Fig(BOX, () => hound(k, GLOW), { light: false, line: false, rim: '#fff6c4' });
  // one of the two that are only light: you can see the hill through it, and it's going at the back
  function light(g, k, X, Y, z, sd) {
    const f = ghost(k), D = f.c.getContext('2d').getImageData(0, 0, f.w, f.h).data, at = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? 0 : D[(y * f.w + x) * 4 + 3] > 90);
    const I = g.getImageData(0, 0, W, H), E = I.data, mix = (x, y, c, a) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; for (let q = 0; q < 3; q++) E[i + q] += (c[q] - E[i + q]) * a; }, X0 = Math.round(X - f.ox * z), Y0 = Math.round(Y + f.oy * z), in_ = (x, y) => at(Math.floor(x / z), Math.floor(y / z));
    for (let y = 0; y < f.h * z; y++) for (let x = 0; x < f.w * z; x++) { if (!in_(x, y)) continue; const u = Math.floor(x / z), v = Math.floor(y / z), i = (v * f.w + u) * 4, tail = clamp((-(u + f.ox) - 34) / 80, 0, 1), n = flbNoise(u / 11 + sd, v / 2.2, sd + 3), edge = !in_(x - 1, y) || !in_(x, y - 1); if (n < tail * 0.7 - 0.06) continue; mix(X0 - x, Y0 + y, edge ? [255, 252, 224] : [D[i], D[i + 1], D[i + 2]], edge ? 0.97 : 0.8 + 0.16 * n - 0.2 * tail); }
    g.putImageData(I, 0, 0);
  }
  // the light tearing off its back: locks of it, each with its own root, and hairs between them. wind: which way it goes in the end
  const FIRE = ['#4c1414', '#a43c16', '#ec8424', '#ffc650', '#fff4c0'];
  function blaze(g, k, X, Y, z, wind, n, sd, T = FIRE) {
    const S = SPOT[k], B = a5Sp(S.back.map(([x, y]) => ({ x: X - x * z, y: Y + y * z })), 10, true), m = B.length - 1;
    const lock = (P, a0, L, w, h, i) => { const pts = []; let { x, y } = P; const N = 16, ph = 6 * h(7), am = 0.2 + 0.5 * h(8); for (let e = 0; e <= N; e++) { const t = e / N, a = lerp(a0, wind + 0.5 * (h(9) - 0.55), smooth(clamp(t * 2.2, 0, 1))) + am * Math.sin(t * 5.4 + ph) * t * (1.1 - 0.5 * t); pts.push([x, y, w * Math.pow(Math.sin(Math.PI * clamp(0.16 + 0.84 * t, 0, 1)), 0.8)]); x += Math.cos(a) * L / N; y += Math.sin(a) * L / N; } return pts; };
    for (let i = 0; i < n; i++) { const h = c => hash2(i, c, sd), u = clamp((i + 0.2 + 0.7 * h(1)) / n, 0, 1), e = Math.min(m - 1, Math.floor(u * m)), P = B[e], Q = B[e + 1], a0 = Math.atan2(Q.y - P.y, Q.x - P.x), L = z * (20 + 112 * Math.pow(h(2), 1.9)) * (u < 0.14 ? 0.5 : 1), w = z * (1.3 + 3.8 * h(3) * h(3)) * (u > 0.8 ? 0.7 : 1); hrStroke(g, lock({ x: P.x, y: P.y + 2 * z }, a0 - 0.2 * h(4), L, w, h, i), T, 0.06 + 0.2 * h(5), sd + i); }
    for (let i = 0; i < n * 7; i++) { const h = c => hash2(i, c, sd + 40), u = h(1), e = Math.min(m - 1, Math.floor(u * m)), P = B[e], Q = B[e + 1], a0 = Math.atan2(Q.y - P.y, Q.x - P.x), L = z * (8 + 64 * h(2) * h(2)), pts = lock({ x: P.x, y: P.y + (1 + 5 * h(3)) * z }, a0 - 0.5 * h(4), L, 1, h, i); for (let e2 = 1; e2 < pts.length; e2++) { const t = e2 / pts.length; if (hash2(e2 >> 1, i, sd + 41) < t * 0.6) continue; a6Ln(g, pts[e2 - 1][0], pts[e2 - 1][1], pts[e2][0], pts[e2][1], T[t < 0.25 ? 4 : t < 0.55 ? 3 : t < 0.8 ? 2 : 1]); } }
  }
  A6.sundogs = { act: 3, tier: 'common', name: 'The Sun Dogs', fig: () => [solid('pounce'), solid('in')], finish: { bloom: 0.66, vig: 0.34, th: 216 }, draw(S) {
    const g = S.g; a6Dune(g, { sx: SX + 30, sy: 120, light: 0.9, wind: 0.9, hill, hz: 142 });
    // the sky round it: high thin ice, the ring, a second one starting, and the two other suns with their tails pointing away
    g.drawImage(a6Img((x, y) => {
      if (y >= hill(x)) return 0; const dx = x - SX, dy = y - SY, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), cl = flbNoise(x / 54 + 4, y / 8, 9401) * 0.62 + flbNoise(x / 16, y / 4, 9403) * 0.38, SKY = a6R(['#26407c', '#3a5a9c', '#5a7cb8', '#86a2cc', '#b8bccc', '#e4cfae', '#f8e0a0', '#fff0b8', '#fffbe0', '#ffffff']);
      let v = 0.7 + 1.3 * y / 140 + (d < 11 ? 9 : 6.6 * Math.exp(-(d - 11) / 15)) + 1.7 * Math.exp(-d / 90) + (cl > 0.54 ? (cl - 0.54) * 9 : 0) - 1.1 * Math.exp(-Math.pow((d - 62) / 26, 2)); const gap = flbNoise(5 + 2.6 * Math.cos(a), 5 + 2.6 * Math.sin(a), 9407), R = 90 + 2.4 * (flbNoise(a * 6 + 9, 2, 9409) - 0.5), q = d - R, str = clamp((gap - 0.26) * 3.6, 0, 1);
      if (q > -3 && q < 26) v += str * (q < 0 ? 3.4 * (1 + q / 3) : 5.4 * Math.exp(-q / 8)) * (0.75 + 0.5 * hash2(Math.round(a * 90), Math.round(q / 5), 9411)); const R2 = d - 184; if (R2 > -3 && R2 < 22) v += 1.4 * clamp((flbNoise(3 + 3 * Math.cos(a), 3 + 3 * Math.sin(a), 9413) - 0.42) * 4, 0, 1) * Math.exp(-Math.abs(R2) / 8);
      for (const s of [-1, 1]) { const ex = (x - (SX + s * 93)) * s, ey = y - SY - 1, e = Math.hypot(ex * (ex > 0 ? 0.42 : 1.1), ey); v += 8.6 * Math.exp(-e / 8.4) + (ex > 0 ? 3 * Math.exp(-ex / 40) * Math.exp(-Math.pow(ey / (3 + ex * 0.05), 2)) : 0); } if (Math.abs(dy) < 1.6) v += 0.9 * Math.exp(-Math.abs(dx) / 150);
      return a6Pick(SKY, v, x, y); }), 0, 0);
    g.drawImage(a6Img((x, y) => { if (y <= 142 || y >= hill(x)) return 0; const n = flbNoise(x / 9, (y - 142) * 0.9, 9311); return a6Pick(a6R(['#28488c', '#3c60a4', '#5c84bc', '#94b4d0', '#fff0c0', '#ffffff']), 0.7 + 1.8 * n + 3 * Math.exp(-Math.pow((x - 176) / 40, 2)) * n, x, y); }), 0, 0);
    // the way they came, burnt into the grass, and what's either side of it knocked flat
    const WAY = a5Sp([{ x: 412, y: 147 }, { x: 372, y: 166 }, { x: 318, y: 183 }, { x: 262, y: 191 }, { x: 208, y: 187 }], 12, true), wide = t => (6 + 9 * t) * Math.min(1, (1 - t) / 0.24 + 0.1), near = (x, y) => { let b = 1e9, bi = 0; for (let i = 0; i < WAY.length; i++) { const d = Math.hypot((x - WAY[i].x) * 0.62, (y - WAY[i].y) * 1.9); if (d < b) { b = d; bi = i; } } const t = bi / (WAY.length - 1); return [b - wide(t), WAY[bi], t]; };
    const BL = []; for (let i = 0; i < 11000; i++) { const h = k => hash2(i, k, 9441), x = 178 + 226 * h(1), y = 126 + 94 * h(2); if (y > hill(x) + 1) BL.push([x, y, i]); } BL.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of BL) { const h = k => hash2(i, k, 9443), [d, P, t] = near(x, y), up = y < P.y ? -1 : 1, z = 0.5 + 0.7 * (y - 120) / 90, e = d + 5 * (h(4) - 0.5) + 6 * (flbNoise(x / 9, y / 5, 9445) - 0.5); if (e > 20 || h(3) < (e - 3) / 17) continue; const burnt = e < 0, rim = !burnt && e < 2.4, L = z * (burnt ? 4 + 5 * h(6) : 6 + 8 * h(6)), C = burnt ? (h(5) > 0.9 ? ['#3c0e10', '#c8501a', '#ffc650'] : ['#05030a', '#100810', h(7) > 0.7 ? '#4c1a14' : '#1c1218']) : rim ? ['#5c1c10', '#dc6c1c', '#ffdc78'] : h(7) > 0.75 ? ['#2c4c34', '#8c8c40', '#e8cc70'] : ['#0e2430', '#24483c', '#5c7c44'], dx = burnt ? -0.4 + (h(8) - 0.5) * 1.6 : -0.95, dy = burnt ? -0.8 : up < 0 ? -0.5 : 0.16; for (let j = 0; j < L; j++) { const u = j / L; a6Px(g, x + dx * j * (burnt ? u : 1), y + dy * j * (burnt ? 1 : 1 - 0.5 * u) - (burnt ? 0 : 1.6 * Math.sin(u * 3)), C[Math.min(2, Math.floor(3 * u))]); } }
    // it's still alight in places
    for (let i = 0; i < 40; i++) { const h = k => hash2(i, k, 9447), e = Math.floor(h(1) * 0.94 * (WAY.length - 1)), P = WAY[e], t = e / (WAY.length - 1), z = 0.4 + 0.8 * t, sd = h(3) > 0.5 ? 1 : -1, x0 = P.x + (h(2) - 0.5) * 20 * z, y0 = P.y + sd * wide(t) / 1.9 + 1, HH = z * (5 + 16 * h(4) * h(4)); for (let s2 = 0; s2 < 6; s2++) { const q = c => hash2(s2 * 7 + c, i, 9449), o = (q(1) - 0.5) * 11 * z, L = HH * (0.35 + 0.75 * q(2)), b = 0.6 + 1.2 * q(3); for (let j = 0; j < L; j++) { const u = j / L; if (hash2(j >> 1, s2, i) < u * 0.4) continue; a6Px(g, x0 + o * (1 - 0.4 * u) + 5 * z * u * u + b * Math.sin(u * 4 + 6 * q(4)), y0 - j + 2 * q(5), FIRE[u < 0.12 && q(6) > 0.6 ? 4 : u < 0.45 ? 3 : u < 0.8 ? 2 : 1]); } } }
    // the two that are only light: one just out of the sun, one down and running
    const A3 = [300, 121, 0.6], B2 = [322, 184, 0.96]; blaze(g, (ghost('land'), 'land'), ...A3, -0.7, 12, 9461); light(g, 'land', ...A3, 3);
    a6Glow(g, 336, 146, 62, '#ffb040', 0.22); blaze(g, (ghost('in'), 'in'), ...B2, -0.3, 18, 9465); light(g, 'in', ...B2, 7);
    // and the one that's real, with its shadow on him
    const f = solid('pounce'), X = 140, Y = 189; a6Shadow(g, f, X - 2, 217, { len: 0.8, flat: 0.4, a: 0.86, col: '#040624' }); blaze(g, 'pounce', X, Y, 1.06, -0.42, 24, 9471, ['#3c0c12', '#8c2c14', '#dc6c1e', '#ffb43c', '#fff0b4']); a6Put(g, f, X, Y);
    // hackles, standing right up
    { const B = a5Sp(SPOT.pounce.back.slice(0, 5).map(([x, y]) => ({ x: X - x, y: Y + y })), 12, true); for (let i = 0; i < 90; i++) { const h = k => hash2(i, k, 9475), u = h(1), P = B[Math.floor(u * (B.length - 1))], L = 5 + 12 * h(2) * Math.sin(Math.PI * clamp(u + 0.1, 0, 1)); for (let j = 0; j < L; j++) { const t = j / L; a6Px(g, P.x + 0.75 * j + 0.03 * j * j, P.y + 2 - 0.95 * j + 0.03 * j * j, t < 0.3 ? '#8e3a12' : t < 0.6 ? '#ffb840' : '#fff4c0'); } } }
    for (const [k, x, y, z, r] of [['pounce', X, Y, 1, 11], ['in', ...B2, 5], ['land', ...A3, 4]]) { const [a, b] = SPOT[k].eye; a6Glow(g, x - a * z, y + b * z, r, '#fff4c8', r > 9 ? 0.6 : 0.3); if (r < 9) for (let e = -1.6; e <= 1.6; e += 0.5) a6Px(g, x - (a + e) * z, y + (b + e * 0.45) * z, '#ffffff'); }
    a6Bits(g, 230, (i, h) => { const z = h(1), x = lerp(150, 402, z) + 40 * (h(5) - 0.5), y = lerp(120, 84, z) + (h(2) - 0.6) * 90, c = h(3); return { x, y, c: c > 0.7 ? '#fff4c0' : c > 0.35 ? '#ffb840' : '#e0641c', w: 1 + (h(4) > 0.8), h: 1 }; }, 6);
    a6Put(g, a6Rim(a6Hero('heroGC', 'braced', 3), '#ffc060', 0.8, -0.7, { w: 2, dim: 0.16, to: '#141440' }), 40, 210, { right: true }); a6Tuft(g, 24, 56, 214, { h: 8, seed: 6 });
  } };
}
