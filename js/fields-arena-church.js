'use strict';
// OUT OF THE WINDOW (Lancet, Light's last round): a church at night. In the wall behind you there's a rose window, and next to it the tall one she broke out of, with all the light coming in through the hole. archurch the rose is where it belongs, archurch2 it's out of the wall and it's the floor now, with one round pane under each of you, archurchend there's no glass left in it: the sun's up, it comes in through the empty frame and lays the window's colors on the floor. The painting worker loads it too. Names start with lnw.
// Every pane has a number: R * 32 + i. R: 0 the middle one, 1 to 3 the rings round it (8, 12 and 16), and on the floor 4 the three round ones you stand on, 5 what's between them (6), 6 to 8 the rings (12, 16 and 20). i goes round clockwise, starting on the right
//   lnwRose(x, y)      what's there in the rose: null outside it, or [number (-1: stone, -2: lead), how light it is 0 to 1, a number of its own]
//   lnwWheel(x, y)     the same for the floor
//   lnwAt(R, i)        the middle of a pane on the screen: { x, y, k: how big a thing is there, r: about how big it is }
const LNW_X = 262, LNW_Y = 106, LNW_RR = [14, 38, 65, 93], LNW_N = [1, 8, 12, 16, 3, 6, 12, 16, 20], LNW_FR = [0, 0, 0, 0, 25, 84, 120, 160, 204], LNW_HZ = 150, LNW_H = 138, LNW_D = 0.0042, LNW_WY = 198;
const lnwFl = (X, Z) => { const z = Math.max(0.4, 1 + Z * LNW_D); return { x: LNW_X + X / z, y: LNW_HZ + LNW_H / z, k: 1 / z }; };
const lnwAng = (R, i) => (i + 0.5) / LNW_N[R] * TAU;
function lnwAt(R, i) {
  if (!R) return { x: LNW_X, y: LNW_Y, k: 0.4, r: 14 }; if (R < 4) { const r = (LNW_RR[R - 1] + LNW_RR[R]) / 2, a = lnwAng(R, i); return { x: LNW_X + Math.cos(a) * r, y: LNW_Y + Math.sin(a) * r, k: 0.4, r: 14 }; }
  if (R === 4) return Object.assign(lnwFl((i - 1) * 52, 0), { r: 25 }); const r = R === 5 ? 62 : (LNW_FR[R - 1] + LNW_FR[R]) / 2, a = lnwAng(R, i); return Object.assign(lnwFl(Math.cos(a) * r, -Math.sin(a) * r), { r: 20 });
}
// inside one bay: u across (-1 to 1), v out (0 to 1), hw half its width there. Lead round it, a round pane in it, and a bar or two
function lnwBay(R, i, u, v, hw, len, rd) {
  const round = v > 0.6 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.6) / 0.38, 2))) : v < 0.12 ? 0.5 + 4.1 * v : 1, e = (0.88 * round - Math.abs(u)) * hw, ev = Math.min(v * len - 0.6, (0.985 - v) * len); if (e < 0 || ev < 0) return [-1, clamp(1 + e / 3, 0, 1) * 0.5, 0]; if (e < 1.1) return [-2, 0, 0];
  const q = Math.hypot(u * hw, (v - 0.6) * len), id = R * 32 + i; if (Math.abs(q - rd) < 0.62) return [-2, 0, 0]; if (q < rd) return q < rd * 0.42 ? [id, 0.86, 90] : Math.abs(((Math.atan2(u, v - 0.6) / TAU + 1) * 5) % 1 - 0.5) * q * 1.25 > q * 0.62 - 0.4 ? [-2, 0, 0] : [id, 0.62, 80 + Math.floor((Math.atan2(u, v - 0.6) / TAU + 1.1) * 5) % 5];
  if (Math.abs(u * hw) < 0.56 && (v < 0.6 || v > 0.9)) return [-2, 0, 0]; const s = u > 0 ? 1 : 0, b = v < 0.34 ? 0 : 1; if (Math.abs(v - 0.34 - 0.06 * Math.abs(u)) * len < 0.56) return [-2, 0, 0]; return [id, 0.42, s * 2 + b];
}
function lnwRose(x, y) {
  const dx = x - LNW_X, dy = y - LNW_Y, r = Math.hypot(dx, dy); if (r > LNW_RR[3]) return null; const a = (Math.atan2(dy, dx) / TAU + 1) % 1; if (r < LNW_RR[0]) { const t = a * 8 % 1; return r > 12.6 ? [-2, 0, 0] : Math.abs(r - 5.4) < 0.6 || (r > 5.4 && Math.min(t, 1 - t) * r * 0.785 < 0.5) ? [-2, 0, 0] : [0, r < 5.4 ? 0.95 : 0.6, Math.floor(a * 8) + 10]; }
  const R = r < LNW_RR[1] ? 1 : r < LNW_RR[2] ? 2 : 3, t = a * LNW_N[R], i = Math.floor(t) % LNW_N[R], r0 = LNW_RR[R - 1], len = LNW_RR[R] - r0; return lnwBay(R, i, (t % 1 - 0.5) * 2, (r - r0) / len, Math.PI * r / LNW_N[R], len, [0, 4.4, 5.2, 5.6][R]);
}
function lnwWheel(x, y) {
  if (y < LNW_HZ + 20) return null; const z = LNW_H / (y - LNW_HZ), X = (x - LNW_X) * z, Z = (z - 1) / LNW_D, px = z, pz = z * z / (LNW_H * LNW_D); for (let c = 0; c < 3; c++) { const dx = X - (c - 1) * 52, r = Math.hypot(dx, Z), nx = Math.hypot(dx * px, Z * pz) / Math.max(1, r); if (r < 25.4) { const a = (Math.atan2(Z, dx) / TAU + 1) % 1, t = a * 8 % 1; if (r > 25.4 - 1.2 * nx || Math.abs(r - 11) < 0.62 * nx) return [-2, 0, 0]; if (r > 11 && Math.min(t, 1 - t) * r * 0.785 < 0.6 * nx) return [-2, 0, 0]; return [4 * 32 + c, r < 11 ? 0.9 : 0.6, Math.floor(a * 8) + 10]; } }
  const r = Math.hypot(X, Z); if (r > LNW_FR[8]) return null; const a = (Math.atan2(-Z, X) / TAU + 1) % 1, n = Math.hypot(X * px, Z * pz) / Math.max(1, r), R = r < 84 ? 5 : r < 120 ? 6 : r < 160 ? 7 : 8, t = a * LNW_N[R], i = Math.floor(t) % LNW_N[R], u = Math.min(t % 1, 1 - t % 1) * TAU / LNW_N[R] * r, tn = Math.hypot(Z * px, X * pz) / Math.max(1, r); if (u < 0.75 * tn) return [-2, 0, 0]; if (LNW_FR[R] - r < 1.3 * n) return [-2, 0, 0]; const v = R === 5 ? r / 84 : (r - LNW_FR[R - 1]) / (LNW_FR[R] - LNW_FR[R - 1]);
  if (R > 5) { const w = Math.PI * r / LNW_N[R], q = Math.hypot((t % 1 - 0.5) * 2 * w, (v - 0.5) * (LNW_FR[R] - LNW_FR[R - 1])), rd = 10; if (Math.abs(q - rd) < 0.65 * Math.max(n, 1)) return [-2, 0, 0]; if (q < rd) return [R * 32 + i, 0.86, 90]; if (Math.abs(t % 1 - 0.5) * 2 * w < 0.55 * tn) return [-2, 0, 0]; } return [R * 32 + i, 0.46, (t % 1 > 0.5 ? 2 : 0) + (v > 0.5 ? 1 : 0)];
}
// which color a pane has got when there's nothing in it: 0 blue, 1 violet, 2 red, 3 gold, 4 green
const lnwHue = (id, k) => { const R = id >> 5, i = id & 31; return k >= 90 ? 3 : k >= 80 ? (i & 1 ? 2 : 0) : R === 4 ? (k & 1 ? 3 : [0, 2, 1][i]) : R === 5 ? (i & 1 ? 1 : 0) : R === 0 ? (k & 1 ? 2 : 3) : (i + R) % 4 === 3 ? 2 : (i + (k & 2 ? 1 : 0)) % 3 === 0 ? 1 : (R === 3 || R === 7) && i % 4 === 2 ? 4 : 0; };
{
  const HU = () => [['#030618', '#07103c', '#0c1f6c', '#1838ac', '#3c70e4', '#90c0ff'], ['#0a0318', '#1c0a3c', '#381470', '#6028ac', '#9858e4', '#d8b0ff'], ['#140208', '#380814', '#701024', '#b42038', '#ec5460', '#ffb4a8'], ['#1c0c02', '#4c2404', '#8c4c08', '#cc8418', '#f4bc4c', '#fff0b0'], ['#02120e', '#04302a', '#085c48', '#108c64', '#44c890', '#b4ffd0']].map(axfR);
  const place = o => function (g, W, H) {
    const G = HU(), ST = axfR(o.end ? ['#0c0810', '#1a121a', '#30242a', '#4c3c3c', '#746052', '#a89070', '#d8c090'] : ['#04040a', '#090a14', '#111220', '#1c1e32', '#2e3248', '#4c5470', '#8088a8']), LT = axfR(['#4c2408', '#7c4410', '#a86c20', '#cc9438', '#e4b860', '#f0d490', '#f6e4b4']), NT = axfR(['#02030c', '#060a1e', '#0c1534', '#16244c', '#284068']), DW = axfR(['#64486c', '#9c6468', '#cc8860', '#e8b070', '#f4d090', '#f8e4b8']), INK = PK('#040308');
    const N = (x, y, a, b, s) => axfN(x / a, y / b, s), pick = (P, v, x, y) => axfPick(P, v, x, y);
    // a tall window with a point: how far inside it (px), or less than 0
    const tall = (x, y, cx, w, ys, y1) => { const dx = Math.abs(x - cx); if (y > y1) return -1; if (y > ys) return Math.min(w - dx, y1 - y); return 2 * w - Math.hypot(dx + w, ys - y); };
    const cols = [[14, 15], [143, 12], [381, 12], [556, 14], [648, 14]];
    const wall = (x, y) => {
      const dx = x - LNW_X, dy = y - LNW_Y, r = Math.hypot(dx, dy), gold = Math.exp(-Math.hypot((x - 470) / 90, (y - 110) / 90)) * (o.end ? 0.8 : 1), sun = o.end ? Math.exp(-Math.pow((r - 96) / 40, 2)) * 1.6 : 0;
      for (const [cx, w] of cols) { const u = (x - cx) / w; if (Math.abs(u) < 1) { const f = Math.abs(((u + 1) * 1.5) % 1 - 0.5) * 2, bulge = Math.sqrt(1 - Math.pow(((u + 1) * 1.5) % 1 * 2 - 1, 2)); return pick(ST, 0.7 + 2.1 * bulge * (0.6 + 0.4 * (cx > 470 ? -u : cx < 200 ? u : cx > 300 ? u : -u)) + 1.4 * gold + sun * 0.8 + 0.5 * N(x, y, 9, 30, 1701) - 0.3 * f + (y > 184 ? 1 : 0) + (y > 180 && y < 184 ? -1.4 : 0), x, y); } }
      // the rose
      if (r < 105) {
        const c = lnwRose(x + 0.5, y + 0.5); if (!c || r > LNW_RR[3]) { const t = (Math.atan2(dy, dx) / TAU + 1) * 24, e = Math.abs(t % 1 - 0.5) * 2; return pick(ST, 2.2 + (r > 103 ? -1.8 : r > 100 ? 1.2 : r < 95 ? 1.6 : 0) - dy / 60 - (e > 0.93 ? 1.6 : 0) + sun + gold, x, y); }
        if (o.out) {
          // no glass in it. Some of the lead's still hanging there
          const a = Math.atan2(dy, dx), edge = 84 + 9 * N(a * 24, 1, 1, 1, 1703) - 5 * hash2(Math.floor((a + 4) * 9), 1, 1705), near = r > edge; if (near && c && c[0] === -1) return pick(ST, 2 + 2 * c[1] + sun, x, y); if (near && c && c[0] === -2) return INK; if (near && c && hash2(c[0], c[2], 1707) > 0.72) return pick(G[lnwHue(c[0], c[2])], o.end ? 4.2 : 2.6, x, y);
          if (o.end) { const s = Math.hypot(dx + 20, dy - 46); return pick(DW, clamp(4.9 - s / 26 + 1.2 * (N(x, y, 44, 6, 1709) - 0.5) + (y > 176 ? -1 : 0), 0, 5), x, y); }
          const st = hash2(x, y, 1711); if (st > 0.9965) return PK(st > 0.9985 ? '#e8f0ff' : '#7c94c8'); const mo = Math.hypot(x - 300, y - 124); return mo < 13 ? PK(mo < 11 && Math.hypot(x - 305, y - 121) > 10 ? '#d8e4f8' : '#16244c') : pick(NT, 1 + 1.6 * N(x, y, 50, 12, 1713) + 2 * Math.exp(-mo / 26), x, y);
        }
        if (c[0] === -2) return INK; if (c[0] === -1) return pick(ST, 1.1 + 2.4 * c[1] - dy / 120, x, y); const h = lnwHue(c[0], c[2]), n = N(x + y, y - x, 11, 5, 1715); return pick(G[h], 0.9 + 1.5 * c[1] + 1.2 * (n - 0.5) + 0.7 * (hash2(c[0], c[2], 1717) - 0.5) + 0.5 * Math.max(0, dx / 90), x, y);
      }
      // the one she came out of: a hole, and the light in it
      { const e = tall(x, y, 470, 47, 74, 190); if (e > -6) { if (e < 0) return pick(ST, 3 + (e > -2 ? 1.6 : 0) + gold * 1.4, x, y); const jag = 5 + 15 * Math.pow(N(x * 1.3 + y * 0.4, y, 12, 9, 1721), 1.6) + 5 * hash2(Math.floor((x + y * 1.7) / 7), Math.floor((y - x * 0.4) / 9), 1723) + (y > 164 ? (y - 164) * 0.7 : 0); if (e < jag) { const l = Math.min(Math.abs(((x * 0.9 + y * 0.3) % 13 + 13) % 13 - 6), Math.abs(((y * 0.8 - x * 0.35) % 17 + 17) % 17 - 8)); if (e < 1.4 || l < 1 || e > jag - 1) return e > jag - 1.6 && hash2(x >> 1, y >> 1, 1725) > 0.4 ? PK('#c08838') : INK; return pick(G[Math.floor(hash2(Math.floor((x * 0.9 + y * 0.3) / 13), Math.floor((y * 0.8 - x * 0.35) / 17), 1727) * 2.99)], 2.6 + 1.4 * N(x, y, 7, 7, 1729), x, y); } const ra = Math.atan2(y - 112, x - 470), ray = N(ra * 12, 1, 1, 1, 1731); return pick(LT, clamp(5.3 - Math.hypot((x - 470) / 20, (y - 112) / 34) + 1.4 * (ray - 0.5) - (o.end ? 0.3 : 0), 0, 6), x, y); } }
      // two more that are still whole: only the night behind them (or the morning)
      for (const [cx, w, ys, y1] of [[78, 38, 82, 186], [603, 32, 84, 186]]) { const e = tall(x, y, cx, w, ys, y1); if (e > -5) { if (e < 0) return pick(ST, 2 + (e > -1.6 ? 1.2 : 0) + sun * 0.5, x, y); const u = (x - cx) / w, bar = Math.abs(Math.abs(u) - 0.02) * w < 1, dm = Math.abs(((x + y) % 15 + 15) % 15 - 7) < 0.7 || Math.abs(((x - y) % 15 + 15) % 15 - 7) < 0.7, ro = Math.hypot(x - cx, y - ys + 14); if (e < 1.4 || bar || dm || Math.abs(ro - 15) < 0.8) return INK; const k = hash2(Math.floor((x + y) / 15), Math.floor((x - y) / 15), 1733); return pick(G[ro < 15 ? 3 : k > 0.72 ? 1 : k > 0.6 ? 2 : 0], (o.end ? 2.5 : 1) + 1.3 * k + 0.8 * N(x, y, 8, 8, 1735) + (y - ys) / 120, x, y); } }
      // stone: blocks, and ribs that come together high up
      const by = Math.floor(y / 17), bx = Math.floor((x + (by & 1) * 15) / 31), mx = (x + (by & 1) * 15) - bx * 31, my = y - by * 17, k = hash2(bx, by, 1737); return pick(ST, 1.1 + 0.8 * k + 0.7 * (N(x, y, 14, 10, 1739) - 0.5) - (mx < 1 || my < 1 ? 1 : 0) + (my > 0.9 && my < 2.1 ? 0.35 : 0) + 1.9 * gold + sun - (y < 40 ? (40 - y) / 34 : 0) + (y > 188 ? -0.6 : 0), x, y);
    };
    g.save(); g.translate(8, 8); const WL = axfImg(W, LNW_WY + 8, (x, y) => wall(x, y), 8, 8); g.drawImage(WL, -8, -8);
    // the floor: big smooth slabs, and in them everything that's over them, upside down
    g.drawImage(axfImg(W, H - LNW_WY - 8, (x, y) => {
      const z = LNW_H / (y - LNW_HZ), X = (x - LNW_X) * z, Z = (z - 1) / LNW_D, tx = Math.floor(X / 52 + 0.5), tz = Math.floor(Z / 52 + 0.5), fx = Math.abs(X / 52 + 0.5 - tx), fz = Math.abs(Z / 52 + 0.5 - tz), ln = Math.min(fx, 1 - fx) * 52 / z < 0.6 || Math.min(fz, 1 - fz) * 52 / (z * z) * 0.58 < 0.42, gd = Math.exp(-Math.pow((x - 470 + (y - 198) * 0.5) / (30 + (y - 198) * 0.4), 2)) * (1.5 - (y - 198) / 150), base = 1.25 + 0.5 * hash2(tx, tz, 1741) + 0.5 * (N(X, Z, 26, 9, 1743) - 0.5) - (ln ? 0.8 : 0) + Math.max(0, gd) * 1.5 + (y < 201 ? 0.9 : 0), w = o.wheel ? lnwWheel(x + 0.5, y + 0.5) : null;
      if (w) { if (w[0] === -2) return o.end ? pick(ST, base * 0.8, x, y) : INK; const h = lnwHue(w[0], w[2]), n = N(X + Z, Z - X, 17, 9, 1745); if (o.end) return pick(G[h], 1.9 + 1.1 * w[1] + 1 * (n - 0.5) + 0.9 * Math.max(0, 1 - Math.hypot((x - 262) / 170, (y - 262) / 60)), x, y); return pick(G[h], 0.55 + 1.35 * w[1] + 1.1 * (n - 0.5) + 0.5 * hash2(w[0], w[2], 1747) + 0.7 * Math.max(0, gd), x, y); }
      if (o.wheel) { const r = Math.hypot(X, Z); if (r < 212) return pick(ST, r > 209 ? 1 : 4.2, x, y); } return pick(ST, base + (o.end ? 1.2 * Math.exp(-Math.pow((x - 262) / 190, 2)) : 0), x, y);
    }, 8, -LNW_WY), -8, LNW_WY);
    { g.save(); g.beginPath(); g.rect(-8, LNW_WY + 2, W, H); g.clip(); g.globalAlpha = o.wheel ? (o.end ? 0.1 : 0.08) : 0.24; g.globalCompositeOperation = 'lighter'; g.translate(0, 2 * LNW_WY + 2); g.scale(1, -1); g.drawImage(WL, -8, -8); g.restore(); }
    // what falls in through the holes, across the dark
    g.save(); g.globalCompositeOperation = 'lighter'; const beam = (x0, y0, x1, y1, w0, w1, c, a) => { const L = g.createLinearGradient(x0, y0, x1, y1); L.addColorStop(0, `rgba(${c},${a})`); L.addColorStop(1, `rgba(${c},0)`); g.fillStyle = L; const an = Math.atan2(y1 - y0, x1 - x0), s = Math.sin(an), q = Math.cos(an); g.beginPath(); g.moveTo(x0 - s * w0, y0 + q * w0); g.lineTo(x1 - s * w1, y1 + q * w1); g.lineTo(x1 + s * w1, y1 - q * w1); g.lineTo(x0 + s * w0, y0 - q * w0); g.fill(); };
    if (o.end) for (const [x, w, a] of [[222, 13, 0.17], [250, 9, 0.12], [282, 16, 0.18], [312, 8, 0.1]]) beam(x, 96, x - 34, 330, w, w * 2.6, '255,214,140', a); beam(462, 90, 330, 330, 17, 52, '255,206,120', o.end ? 0.12 : 0.15); beam(478, 80, 420, 330, 13, 34, '255,206,120', o.end ? 0.1 : 0.12); if (o.out && !o.end) beam(286, 110, 250, 330, 30, 74, '130,170,255', 0.1); g.restore(); g.restore();
  };
  axfPlace('archurch', { name: 'Behind the Altar', sun: { x: 262, y: 104 }, sunCol: [196, 204, 255], amb: [0.98, 0.97, 1.05], paint: place({}) });
  axfPlace('archurch2', { name: 'On the Window', sun: { x: 262, y: 118 }, sunCol: [180, 200, 255], amb: [0.97, 0.98, 1.06], paint: place({ out: 1, wheel: 1 }) });
  axfPlace('archurchend', { name: 'Morning', sun: { x: 262, y: 118 }, sunCol: [255, 220, 160], amb: [1.05, 1.0, 0.94], paint: place({ out: 1, wheel: 1, end: 1 }) });
}
