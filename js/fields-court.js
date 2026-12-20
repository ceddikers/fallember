'use strict';
// THE HANGING COURT (plan 56, step 17): where the Magistrate is met, and fought. A round stone room off the same torn hillside as
// the rest of act 2 (FIELDS.tornedge, js/fields-top.js): no roof, half a floor, held up by four chains over nothing.
// Same light as there: the wound stands up the sky behind it, in the gap where the wall has fallen out.
const CT_DISC = [320, 291, 330, 93], CT_GAP = [232, 426];          // (the floor: middle, half its width, half its depth; where the wall is gone)
// how far down the floor goes at x before it is broken off
const ctEdge = x => 336 + Math.sin(x * 0.037 + 1) * 5 + (flbNoise(x / 27, 1, 2601) - 0.5) * 22 + (flbNoise(x / 7, 2, 2601) - 0.5) * 7 + (hash2(x >> 3, 5, 2601) < 0.16 ? -5 : 0) - 26 * Math.pow(clamp((x - 470) / 150, 0, 1), 1.3) - 14 * Math.pow(clamp((90 - x) / 100, 0, 1), 1.5);
const CT_RINGS = [[84, 234, 4.2, -30], [556, 234, 4.2, 30], [26, 296, 6, -14], [616, 288, 6, 14]];          // (the four chains: where each is made fast, how thick, how far it leans)
FIELDS.hangcourt = {
  name: 'The Hanging Court', sun: FIELDS.tornedge.sun, sunCol: FIELDS.tornedge.sunCol, amb: [0.64, 0.55, 0.66], lanterns: [], lit: FIELDS.tornedge.lit,
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.hangcourt, T = TP_TEAR, [CX, CY, RX, RY] = CT_DISC; flMats(); FL.begin(c, F.lit);
    const ROCK = matGet('teRock', '#5e466e', { light: '#ffc890', shadow: '#1c0f36' }), GR = matGet('teGrass', '#5a7a58', { light: '#ffe890', shadow: '#1e1640', sat: 0.7 });
    const ST = matGet('hcStone', '#645c74', { light: '#f4deb4', shadow: '#1e1640' }), ST2 = matGet('hcStone2', '#746a80', { light: '#fae8c4', shadow: '#261c48' }), ST3 = matGet('hcStone3', '#564e68', { light: '#e8cca4', shadow: '#181236' }), BR = matGet('hcBrass', '#a07a3a', { light: '#ffe8a8', shadow: '#3a1e2c' });
    const seg = (x, y) => { const dx = T[2] - T[0], dy = T[3] - T[1], k = clamp(((x - T[0]) * dx + (y - T[1]) * dy) / (dx * dx + dy * dy), 0.1, 0.8); return Math.hypot((x - T[0] - dx * k) / 1.35, y - T[1] - dy * k); };
    tpSky(c, { L: TP_L2, y1: 220, seed: 2381, th: 0.5, len: 110, thick: 24, fan: 210,
      near: (x, y) => Math.pow(clamp(1 - seg(x, y) / 250, 0, 1), 1.25) * 0.95 + clamp((y - 90) / 120, 0, 1) * 0.2,
      sky: ['#170d34', '#24124a', '#3a1a5e', '#5c286e', '#8a3c74', '#ac4c64', '#d06a52', '#e88a4c', '#f4a858'], cloud: ['#21133f', '#341d56', '#4c2a6c', '#6e3a7c', '#9c4e7c', '#c06068', '#e07e54', '#f0a054', '#ffc470', '#ffe0a0'] });
    tpTear(c, ...T, 14, 11);
    tpSea(c, 176, 350, 8, ['#ffc080', '#e8926a', '#c06a6c', '#984e74', '#86467e', '#5e3474', '#422662', '#2c1a4c'], 2383, 370);
    // ---- other pieces of the hill, far off, in the gap
    const isle = (x, y, w, h, o, more) => tpLit(TP_L2, x, y, 1.15, () => { const top = tpIsle(x, y, w, h, { R: ROCK, G: GR, ...o }); if (more) more(top, o.depth); }, { z: 0.12 });
    isle(262, 150, 19, 23, { seed: 3, depth: 0.62 }, (t, d) => { flColumn(256, t(256) - 11, t(256) + 1, 1, ST, { depth: d, seed: 1, cap: true, course: 9 }); });
    isle(404, 130, 13, 17, { seed: 5, depth: 0.58 }); isle(300, 92, 7, 9, { seed: 6, depth: 0.5 });

    // ---- the wall, curved round the back: what still stands of it on each side, with its tall windows, and its stones gone toward the gap
    const wallTop = x => { const d = x < CT_GAP[0] + 8 ? CT_GAP[0] + 8 - x : x > CT_GAP[1] - 8 ? x - CT_GAP[1] + 8 : 0; return 186 - Math.pow(clamp(d / 190, 0, 1), 0.72) * (x < 320 ? 158 : 138) + (hash2(x >> 4, 3, 2603) - 0.5) * 13 + (hash2(x >> 2, 4, 2603) - 0.5) * 4; };
    const foot = x => CY - RY * 0.985 * Math.sqrt(Math.max(0, 1 - Math.pow((x - CX) / (RX * 1.015), 2))) + 1;
    const WIN = [[22, 104, 15], [84, 108, 14], [142, 124, 12], [520, 120, 13], [582, 106, 15], [642, 100, 15]], holes = WIN.map(([x, y, r]) => flArchHole(x, y, r, 170));
    const gone = (x, y) => y < wallTop(x) || y > foot(x) + 1 || holes.some(h => h(x, y));
    for (const [a, b, s] of [[-16, 244, 5], [414, 656, 6]]) tpLit(TP_L2, a < 0 ? 110 : 540, 130, 1, () => flMasonry(a, 18, b - a, 300, ST, { course: 8, len: 15, seed: s, skip: gone, aoAt: (x, y) => clamp(1 - (foot(x) - y) / 16, 0, 0.5) + clamp((a < 0 ? 60 - x : x - 590) / 130, 0, 0.5) }));
    WIN.forEach(([x, y, r], i) => { if (y - r > wallTop(x) + 3) flArchRing(x, y, r, ST2, { thick: 4, n: 9 }); for (let j = -r - 2; j <= r + 2; j++) for (let k = 0; k < 4; k++) if (170 > wallTop(x + j)) FL.px(x + j, 170 + k, ST2, [0, k ? 0.1 : 1, 0.7], { bias: k ? -0.8 : 1 }); });
    // (a moulding along it, at a man's height: the line the court's panelling stood under)
    for (let x = -c.M; x < AW + c.M; x++) { const f = Math.round(foot(x)); if (wallTop(x) < f - 20) for (let k = 0; k < 4; k++) FL.px(x, f - 20 + k, k === 3 ? ST3 : ST2, [0, k < 2 ? 0.9 : -0.2, 0.6], { bias: k === 0 ? 1 : k === 3 ? -1.2 : 0 }); }
    flIvy(-14, 44, 46, 60, MAT.maple, 13);

    // ---- the floor: rings of slabs round a round stone with the scales cut in it, laid in brass; broken off along the front
    const rows = [0, 0.17, 0.33, 0.5, 0.67, 0.84, 1.0], inX = (x, y) => Math.hypot((x - CX) / RX, (y - CY) / RY);
    const scales = (u, v) => { const a = Math.abs(u); if (a < 1.3 && v > -22 && v < 24) return true; if (Math.abs(v + 17) < 1.8 && a < 33) return true; if (v > 22 && v < 25 && a < 13) return true; for (const s of [-1, 1]) { const p = u - s * 31, t = (v + 16) / 18; if (t > 0 && t < 1 && Math.abs(Math.abs(p) - t * 12) < 1.2) return true; if (v > 2 && v < 7 && Math.abs(p) < 14 - (v - 2) * 1.8) return true; } return false; };
    for (let y = FLOOR_TOP - 4; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const fx = (x - CX) / RX, fy = (y - CY) / RY, r = Math.hypot(fx, fy); if (r > 1 || y > ctEdge(x)) continue;
      const a = Math.atan2(fy, fx), i = Math.min(rows.length - 2, rows.findIndex(q => r < q) - 1), n = Math.max(1, Math.round(rows[i + 1] * 26)), A = (a / Math.PI + 1) / 2 * n + hash2(i, 1, 2611), k = Math.floor(A) % n, f = A - Math.floor(A), da = Math.min(f, 1 - f) / n * Math.PI * 2 * r * 190, dr = Math.min(r - rows[i], rows[i + 1] - r) * (60 + 180 * Math.abs(fx / Math.max(r, 0.01)));
      const id = hash2(i, k, 2613), pit = flbNoise(x / 3, y / 2, 2615), vein = flbNoise(x / 21 + i, y / 8, 2617), path = Math.exp(-Math.pow((x - 360 + (y - 198) * 0.3) / (34 + (y - 198) * 0.6), 2)), wear = flbNoise(x / 40, y / 13, 2619);
      let R = [ST, ST2, ST3][Math.floor(id * 3)], N = [(id - 0.5) * 0.35, 1, 0.3], bias = -1.7 + (hash2(k, i, 2621) - 0.5) * 0.9 + (pit - 0.5) * 0.6 + (wear - 0.5) * 1 - 0.75 + path * 0.75, ao = 0;
      const br = i === 4 && r < 0.7 && r > 0.685;
      if (br) { R = BR; bias = -1.2 + path * 0.5 + (pit - 0.5); if (hash2(Math.floor(a * 30), 2, 2623) < 0.25) { R = ST3; bias = -2.6; ao = 0.4; } }          // (a thin ring of it, pieces of it prised out)
      else if (i === 0 && scales((x - CX) / 1, (y - CY) * 2.1)) { R = BR; bias = -1.5 + path * 0.4 + (pit - 0.5); if (wear < 0.34 && pit > 0.5) { R = ST3; bias = -2.6; } }
      else if ((i > 0 && da < 1) || (dr < 0.9 && i > 0)) { bias = -2.9; ao = 0.5; }
      else if (dr < 2.2 && fy > 0 === r - rows[i] < 0.03) bias += 0.6; else if (Math.abs(vein - 0.5) < 0.013) bias -= 1;
      if (i > 2 && hash2(k, i, 2625) < 0.06) { bias -= 1.4; R = ST3; const nr = clamp(1 - Math.min(da, dr) / 9, 0, 1), tuft = hash2(x >> 1, y, 2627); if (nr * 0.75 + flbNoise(x / 9, y / 5, 2629) * 0.6 + (tuft - 0.5) * 0.5 > 0.82) { R = GR; N = [(tuft - 0.5) * 0.6, 0.9, 0.3]; bias = -2 + tuft * 1.3; } }          // (slabs sunk and grown over)
      const e = ctEdge(x) - y; if (e < 2.2) bias += 1.1; FL.px(x, y, R, N, { flat: true, noMark: true, bias, ao });
    }
    // where it broke: the slabs' own thickness, rubble under them, then the underside's rock going back into the dark
    for (let x = -c.M; x < AW + c.M; x++) {
      if (inX(x, ctEdge(x)) > 1.02) continue; const e = Math.floor(ctEdge(x)), th = 12 + flbNoise(x / 9, 4, 2631) * 15 + flbNoise(x / 3, 5, 2631) * 6;
      for (let j = 0; j < th; j++) { const row = Math.floor(j / 6), k = Math.floor((x + row * 7 + hash2(row, 1, 2633) * 5) / 11), b = hash2(k, row, 2635), jn = (x + row * 7 + Math.floor(hash2(row, 1, 2633) * 5)) % 11 === 0 || j % 6 === 5; FL.px(x, e + j + 1, j < 6 ? ST : ROCK, [(b - 0.5) * 1.2, j < 1 ? 0.7 : 0, 0.8], { ao: 0.15 + j / th * 0.6 + (jn ? 0.5 : 0), bias: (b - 0.5) - 0.9 - (j > 6 ? 0.5 : 0) }); }
    }
    // ---- what has fallen in: wall stones along the back and off to both sides
    for (const [x, y, w, h, s] of [[216, 203, 22, 9, 1], [240, 210, 12, 5, 2], [420, 204, 18, 8, 3], [402, 211, 10, 4, 4], [446, 212, 9, 4, 8], [596, 238, 26, 9, 5], [584, 250, 12, 5, 6], [34, 246, 22, 8, 7], [56, 256, 11, 5, 9]]) { fieldPool(c, x + w / 2 + 2, y + h, w * 0.75, 3, [34, 16, 58], 0.55); flBox(x, y, w, h, s % 2 ? ST : ST3, { topR: ST2, topH: Math.max(2, h >> 1) }); }
    // ---- the four chains: an iron ring on a block each, and up out of sight, drawn tight
    for (const [x, y, s] of CT_RINGS) { const w = Math.round(s * 2.4); fieldPool(c, x, y + 5, w * 1.6, 4, [34, 16, 58], 0.6); flBox(x - w, y - 3, w * 2 + 1, Math.round(s * 2), ST, { topR: ST2, topH: 3 }); }
    for (const [x, y, s, dx] of CT_RINGS) { tpChain(x + dx, -24, x, y - s * 2.4, 2, s, { bias: -0.1, depth: s < 5 ? 0.08 : 0 }); for (let a = 0; a < 70; a++) { const q = a / 70 * Math.PI * 2; for (let r = s; r < s * 1.5; r += 0.5) FL.px(x + Math.cos(q) * r, y - s * 1.6 + Math.sin(q) * r, MAT.iron, [Math.cos(q) * 0.6, -Math.sin(q) * 0.6, 0.6], {}); } }
    flRim([346, 80], [255, 214, 140], 0.62, { y0: -c.M, y1: FLOOR_TOP + 4, w: 1 }); flRim([346, 80], [255, 200, 140], 0.3, { y0: FLOOR_TOP + 4, y1: AH + c.M, w: 1 });
    for (let y = 150; y < 206; y++) for (let x = -c.M; x < AW + c.M; x++) fieldShade(c, x, y, Math.sin(Math.PI * (y - 150) / 56) * 0.2 * Math.exp(-Math.pow((x - 340) / 110, 2)), [255, 170, 100]);
    flToStage(F); F.lanterns = []; F.lights.push({ x: 350, y: 110, r: 300, col: [255, 196, 120], a: 0.1 }, { x: 350, y: 230, r: 190, ry: 0.5, col: [255, 190, 120], a: 0.03 }); F.feet = [];
    S.bg = c.done(); S.front = fieldCanvas().done();
  },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.hangcourt = null;
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.hangcourt = {
  back(q, t) {
    q.save(); q.beginPath(); q.rect(244, 100, 170, 96); q.clip(); faSlide(q, faBand('teMist1', 900, 18, '#f0a07c', 0.4, 4), 170, 5, t, 0.6); q.restore();
    // grit off the broken edge, going up past it, slowly, toward the wound
    for (let i = 0; i < 30; i++) {
      const P = 7 + hash2(i, 1, 2641) * 6, z = t / P + hash2(i, 2, 2641), cyc = Math.floor(z), ph = z - cyc, sd = hash2(i, cyc, 2643), x0 = sd < 0.35 ? sd * 180 : sd > 0.65 ? 580 + (sd - 0.65) * 170 : 244 + (sd - 0.35) * 560, y0 = sd < 0.35 || sd > 0.65 ? 290 + hash2(i, cyc, 2645) * 40 : 200, k = ph * ph, x = lerp(x0, 340, k * 0.45) + Math.sin(t * 0.9 + i) * 4, y = lerp(y0, 40, k);
      if (y > 206 && x > 100 && x < 560) continue; q.globalAlpha = Math.min(1, ph * 6) * (1 - Math.pow(ph, 5)); faPx(q, x, y, i % 3 ? '#4a3858' : '#8a7c90'); faPx(q, x, y - 1, '#ffcc88');
    }
    q.globalAlpha = 1;
  },
  front(q, t) { faAsh(q, t, { seed: 2647, n: 8, near: 0.3, wind: 5, fall: -9, y0: 60, y1: AH, embers: 8, rise: -14, life: 5 }); },
  glow(g, t) { FIELD_ANIM.tornedge.glow(g, t); },
};
