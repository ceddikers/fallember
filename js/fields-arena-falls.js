'use strict';
// THE ARENA, LIGHT, ROUND 2: THE GORGE. Loads after fields-arena-people.js. Names start with wrf.
//   FIELDS.arfalls     the bottom of a gorge at night, wet rock up both sides, one big waterfall at the back of it and the moon at the far end. The stone he sat on for thirty years is in front of it, worn down where he was
//   FIELDS.arfallsup   from the half on: it comes over the edge everywhere
//   FIELDS.arfallsend  after the big move: the sky's clear, and there's hardly any water left
const WRF = { hz: 198 };
{
  const SK = axfR(['#010405', '#02090b', '#051416', '#0a2224', '#123634', '#22544c', '#448070', '#8cc0a4', '#d4f4d4', '#fbffe8']), NT = axfR(['#010308', '#030814', '#071224', '#0c2038', '#163450', '#28546c', '#4c8494', '#90c0c0', '#dcf4e8', '#ffffff']), WT = axfR(['#010c12', '#04222c', '#084050', '#106878', '#249ca0', '#5cd0c4', '#b0f4e4', '#f4fffc']), MO = axfR(['#030a08', '#08180e', '#102c14', '#1e4a1e', '#3a742c', '#6ca844', '#b4e078']), RO = axfR(['#020506', '#060e0e', '#0e1c1a', '#1c302a', '#32483c', '#546a54', '#8ca080', '#d4dcb0']);
  const hz = WRF.hz, X0 = 8;
  // the walls: three of them on each side, one behind the other. [where it starts at the top, how it leans]
  const LE = [[66, 0.1], [148, 0.22], [226, 0.2]], RE = [[600, -0.06], [520, -0.16], [434, -0.14]];
  const jag = (y, i) => 22 * axfN(y / 34, i * 3 + 1, 931) + 9 * axfN(y / 7, i * 3 + 2, 931) - 13;
  // falling water on the rock: [x, half as wide, where it comes over, which wall]. Then what comes with the half
  const FL = [[74, 4, 30, 0], [492, 4, 26, 1], [582, 7, 12, 0]], FU = [[36, 9, 0, 0], [98, 4, 0, 1], [226, 7, 0, 2], [436, 5, 0, 2], [466, 9, 0, 1], [526, 5, 0, 1], [616, 10, 0, 0]];
  const falls = (x, y, wide, R, o) => { const n = axfN(x / 1.6, y / 26, 947), e = Math.abs(x) / wide; return axfPick(R, 2.6 + 3.4 * n + (e > 0.72 ? 1 : 0) + (Math.abs(n - 0.5) < 0.06 ? 1.2 : 0) + 1.6 * Math.exp(-Math.pow((y - hz) / 16, 2)) - (o || 0), Math.round(x), y); };
  const wall = o => { const R = o.end ? NT : SK, F = o.up ? FL.concat(FU) : o.end ? [[74, 2, 30, 0], [492, 2, 26, 1]] : FL, mx = 330, my = 96, big = o.up ? 36 : o.end ? 5 : 25; return (x, y) => {
    const X = x - X0; for (let i = 0; i < 3; i++) {
      const l = LE[i][0] + LE[i][1] * y + jag(y, i), r = RE[i][0] + RE[i][1] * y - jag(y, i + 5); const hit = big && i === 1 && Math.abs(X - 146) < big * (0.88 + 0.16 * axfN(y / 9, 5, 949)) + y * 0.03; if (hit) return falls((X - 146) * 0.7, y, (big + y * 0.03) * 0.7, o.end ? NT : WT, o.up ? 2.6 : 2.0); for (const [fx, fw, fy, fi] of F) { const w = fw + (y - fy) * 0.014; if (fi === i && Math.abs(X - fx) < w * (0.84 + 0.24 * axfN(y / 6, fx, 949)) && y > fy) return falls(X - fx, y, w, o.end ? NT : WT, (o.up ? 3.1 : 2.5) + 0.3 * i); } if (X > l && X < r) continue;
      const e = Math.min(Math.abs(X - l), Math.abs(X - r)), n1 = axfN(X / 4, y / 36, 933 + i), n2 = axfN(X / 14, y / 15, 935 + i), lg = Math.floor(y / 17 + n2 * 2.6), h = hash2(lg, X < 320 ? 1 : 2, 941 + i), mo = axfF(X / 20, y / 9, 943 + i) + (h > 0.5 && (y / 17 + n2 * 2.6) % 1 < 0.3 ? 0.12 : 0);
      const v = [0.1, 1.2, 2.5][i] + [2, 1.8, 1.4][i] * (n1 - 0.2) + [1, 0.8, 0.6][i] * (n2 - 0.4) + [2, 2.3, 1.7][i] * Math.exp(-e / [10, 10, 8][i]) * (0.3 + n1) + (h > 0.6 && (y / 17 + n2 * 2.6) % 1 < 0.14 ? 1 : 0) + [0.3, 1, 1.8][i] * Math.exp(-Math.pow((y - hz) / 30, 2)); return mo > 0.62 && i < 2 ? axfPick(MO, v * 0.9 + 0.7, x, y) : axfPick(R, v, x, y);
    }
    // the far end: cloud, and the moon
    const m = axfF(X / 46, y / 13, 937, 3), d = Math.hypot((X - mx) / 1.15, y - my), B = m > (o.end ? 0.68 : 0.52), q = Math.hypot(X - mx, y - my); if (o.end && !B && q > 30 && hash2(x, y, 951) < 0.012) return PK('#c8e8ec'); return axfPick(R, q < 25 && !B ? 5.8 + (q < 21 ? 0.6 : 0) - (axfN(X / 5, y / 5, 953) > 0.62 ? 0.8 : 0) : (o.end ? 2 : 3.2) + 2.9 * Math.exp(-d / 56) + (o.end ? 1.2 : 2.6) * (m - 0.5) + (q < 25 ? 1.4 : 0) + 1.4 * Math.exp(-Math.pow((y - hz) / 24, 2)), x, y);
  }; };
  // a rock out of the water, moss on top of it
  const rock = (g, x, y, w, h, sd, o) => { const n = 12, L = []; for (let i = 0; i <= n; i++) { const u = i / n; L.push([x - w + 2 * w * u, y - h * Math.pow(Math.sin(Math.PI * clamp(u, 0.02, 0.98)), 0.45) * (0.76 + 0.36 * hash2(i, 1, sd))]); } L.push([x + w * 1.04, y + 3], [x - w * 1.04, y + 3]); axfPoly(g, L, (X, Y) => { const u = (X - x) / w, v = (y - Y) / h, n1 = axfF(X / 9, Y / 6, sd + 3), top = v > 0.46 + 0.3 * axfN(X / 4, 2, sd + 5) - 0.1 * u; return top && !o.bare ? axfPick(MO, 1.4 + 3.2 * v * n1 + 1.2 * (n1 - 0.4) - 0.8 * u, X, Y) : axfPick(RO, 0.5 + 3.4 * v * (0.4 + n1) + 1.6 * (n1 - 0.5) - 0.9 * u + (Y > y - 1 ? 2.2 : 0), X, Y); }); };
  const place = o => (g, W, H) => {
    g.drawImage(axfImg(W, H, wall(o)), 0, 0); axfGlow(g, 338, 96, 150, o.end ? '#6cb0c8' : '#3cae98', 0.34, 0.8);
    // where the big one lands: spray, all along the back
    for (let i = 0; i < (o.end ? 60 : 420); i++) { const h = k => hash2(i, k, 961), a = (h(1) - 0.5) * 2, x = 154 + a * (o.up ? 90 : 62) * h(2), y = hz - 1 - 22 * h(3) * h(3) * (1 - Math.abs(a) * 0.4); g.fillStyle = h(4) > 0.5 ? '#d8fff4' : '#6cc8bc'; g.fillRect(Math.round(x), Math.round(y), 1 + (h(5) > 0.6), 1); }
    if (!o.end) axfGlow(g, 154, hz - 4, 74, '#8cf0e0', 0.44, 0.4);
    axfMirror(g, hz, { to: o.end ? '#02070e' : '#010a0c', dim: 0.44, k: 1.2 });
    // the pool: long flat ripples, and rings where it drips
    for (let i = 0; i < 90; i++) { const h = k => hash2(i, k, 971), y = hz + 3 + 168 * Math.pow(h(1), 1.4), k = 0.25 + (y - hz) / 130, x = W * h(2), l = (6 + 34 * h(3)) * k; axfLn(g, x, y, x + l, y, h(4) > 0.7 ? (o.end ? '#4c8494' : '#3c9c8c') : o.end ? '#0c2038' : '#0a2a2a'); }
    // the stone he sat on. It's flat on top, and hollow in the middle
    axfPoly(g, [[104, hz + 6], [116, hz - 8], [134, hz - 10], [154, hz - 7], [174, hz - 10], [192, hz - 7], [204, hz + 6]], (X, Y) => axfPick(RO, 3.4 + 2.4 * axfF(X / 8, Y / 4, 981) - (Y - hz + 9) * 0.22 + (Y < hz - 6 ? 1.6 : 0) - (Y > hz + 3 ? 1.4 : 0), X, Y)); for (let i = 0; i < 30; i++) { const h = k => hash2(i, k, 983), x = 108 + 92 * h(1); if (Math.abs(x - 154) < 15) continue; g.fillStyle = h(2) > 0.5 ? '#3a742c' : '#1e4a1e'; g.fillRect(Math.round(x), hz - 8 + Math.round(3 * h(3)), 2, 2 + Math.round(4 * h(4))); }
    if (!o.end) for (let i = 0; i < 90; i++) { const h = k => hash2(i, k, 985), a = Math.PI * h(1), r = 4 + 20 * h(2); g.fillStyle = h(3) > 0.4 ? '#ffffff' : '#b0f4e4'; g.fillRect(Math.round(154 + Math.cos(a) * r * 1.4), Math.round(hz - 8 - Math.sin(a) * r * 0.6), 1, 1); }
    // rocks in the pool, at the edges
    rock(g, 20, hz + 58, 54, 46, 991, o); rock(g, 72, hz + 24, 24, 17, 993, o); rock(g, 628, hz + 50, 44, 40, 995, o); rock(g, 566, hz + 20, 24, 15, 997, o); rock(g, 508, hz + 9, 12, 7, 999, o);
    // ropes with paper on them, from wall to wall over the pool: somebody still comes here
    for (const [x0, y0, x1, y1, s] of [[104, 118, 262, 136, 22], [286, 137, 486, 112, 26]]) { const n = 70; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + s * 4 * u * (1 - u); g.fillStyle = i & 1 ? '#8c7848' : '#4c4028'; g.fillRect(Math.round(x), Math.round(y), 3, 2); if (i % 12 === 6) for (let j = 0; j < 4; j++) { g.fillStyle = j & 1 ? '#8ca8a4' : '#dcece4'; g.fillRect(Math.round(x) + (j & 1 ? 1 : -1), Math.round(y) + 2 + j * 3, 3, 3); } } }
  };
  axfPlace('arfalls', { name: 'The Gorge', sun: { x: 330, y: 96 }, sunCol: [190, 255, 232], amb: [0.96, 1.02, 1], paint: place({}) });
  axfPlace('arfallsup', { name: 'The Gorge', sun: { x: 330, y: 96 }, sunCol: [190, 255, 232], amb: [0.97, 1.03, 1.02], paint: place({ up: 1 }) });
  axfPlace('arfallsend', { name: 'The Gorge', sun: { x: 330, y: 96 }, sunCol: [206, 238, 255], amb: [0.98, 1.01, 1.05], paint: place({ end: 1 }) });
}
