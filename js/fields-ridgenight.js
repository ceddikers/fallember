'use strict';
// THE EYE OF THE STORM (plan 48 step 5; 2026-12-13): the Storm Ridge on the one night the rain stops. Where the Shrouded Man is met
// and fought (js/nightman.js, js/scene-ridge.js). The ridge itself is js/fields-ridge.js, painted as it is; only its sky is new: the
// eye has opened over their heads, full of stars, and the storm is a wall all the way round it, still raining on everyone else.
const RNIGHT = { x: 330, y: 34, rx: 268, ry: 112 };          // the opening: its middle, and how far it goes
const RNIGHT_SKY = ['#05040c', '#080716', '#0e0b22', '#171032', '#241543', '#38194e', '#552456', '#7a3560'];
FIELDS.ridgenight = {
  name: 'The Eye of the Storm', sun: { x: 330, y: 60 }, sunCol: [214, 206, 255], amb: [0.6, 0.58, 0.8], lanterns: [], lights: [],
  paint(S) {
    const S0 = { M: S.M }, c0 = typeof fieldWound === 'function' ? fieldWound.rec : null; FIELDS.ridge.paint(S0); if (c0) c0.length = 0;          // (its wound is behind the stars tonight, only its light)
    const bg = S0.bg, W = bg.width, H = bg.height, M = Stage.M, g = bg.getContext('2d'), I = g.getImageData(0, 0, W, H), D = I.data, P = new Uint32Array(D.buffer);
    const CLOUD = ['#05070c', '#090c14', '#0e131e', '#141b2a', '#1c2638', '#26324a', '#33425e', '#46587a', '#62789c', '#8ea4c8'].map(PK), SKY = RNIGHT_SKY.map(PK);
    const rod = (x, y, i) => RIDGE_RODS.some(([X, Y, h, far]) => far && y < Y + 3 && y >= Y - h - 4 && (x === X || x === X + 1) && y >= Y - h || far && x >= X - 3 && x <= X + 4 && y >= Y - h - 4 && y < Y && D[i * 4] > D[i * 4 + 2] + 6);          // (the rods are still there: black iron, and the copper on it)
    for (let y = -M; y < 176; y++) for (let x = -M; x < AW + M; x++) {
      const i = (y + M) * W + x + M; if (y >= RIDGE_CREST(x) - 1 || y > 60 && rod(x, y, i)) continue;
      const n1 = flbNoise(x / 44, y / 20, 2501), n2 = flbNoise(x / 10, y / 6, 2503), n3 = flbNoise(x / 20, y / 11, 2505);
      const dx = (x - RNIGHT.x) / RNIGHT.rx, dy = (y - RNIGHT.y) / RNIGHT.ry, r = Math.hypot(dx, dy) + (flbNoise(x / 60, y / 34, 2507) - 0.5) * 0.26 + (n3 - 0.5) * 0.1 + (n2 - 0.5) * 0.05;
      if (r < 1) {          // the stars: a river of them from low left to high right, thinner toward the wall
        const mid = 96 - 0.2 * (x - 300) + 14 * Math.sin(x * 0.011), d = (y - mid) / 48, m = n1 * 0.55 + n3 * 0.3 + n2 * 0.15;
        let v = Math.exp(-d * d) * (m * 1.7 - 0.28) + 0.1 * m + 0.16 * Math.max(0, r - 0.72); v = clamp(v, 0, 1) * 7.2;
        let p = SKY[clamp(Math.floor(v + bayer(x, y) * 0.95), 0, 7)]; const z = hash2(x, y, 2511), th = (0.005 + 0.03 * clamp(v / 5, 0, 1)) * (r > 0.94 ? 0.2 : 1);
        if (z < th) { const b = hash2(x, y, 2513); p = PK(b > 0.93 ? '#fff3de' : b > 0.75 ? '#ffbeaa' : b > 0.4 ? '#8a7ec0' : '#54488c'); }
        P[i] = p; continue;
      }
      // the wall: cloud wound round the opening, its lip lit by the stars, darker behind, rain hanging from it lower down
      const a = Math.atan2(dy, dx), lip = Math.exp(-Math.pow((r - 1.03) / 0.07, 2)), sp = Math.sin(5 * a + r * 9 + n1 * 5);
      let v = 0.16 + 0.24 * Math.max(0, sp) + 0.46 * lip + (n2 - 0.5) * 0.16 + (n3 - 0.5) * 0.22 - 0.14 * clamp((r - 1.1) / 0.5, 0, 1);
      if (y > 96) v -= 0.12 * Math.max(0, Math.sin((x - y * 0.45) * 0.11 + n1 * 4));
      P[i] = CLOUD[clamp(Math.floor(v * 9 + bayer(x, y) * 0.9), 0, 9)];
    }
    // the ground under it: the cold goes out of it a little, toward the colour of the stars
    for (let y = -M; y < AH + M; y++) for (let x = -M; x < AW + M; x++) { if (y < 176 && y < RIDGE_CREST(x) - 1) continue; const i = ((y + M) * W + x + M) * 4; D[i] = Math.min(255, D[i] * 1.06 + 2); D[i + 1] = D[i + 1] * 0.94; D[i + 2] = Math.min(255, D[i + 2] * 1.02 + 2); }
    g.putImageData(I, 0, 0);
    this.lights = [{ x: 330, y: 110, r: 320, col: [200, 190, 255], a: 0.12 }];
    S.bg = bg; S.front = S0.front;
  },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.ridgenight = null;
// lightning a long way off, inside the wall: one side or the other, every few seconds
function rnightFlash(t) { const P = 6.1, n = Math.floor(t / P), dt = t - n * P - hash2(n, 1, 2541) * 4; if (dt < 0 || dt > 0.5) return null; const k = dt < 0.06 ? 0.8 : dt < 0.12 ? 0.2 : dt < 0.18 ? 1 : Math.max(0, 1 - (dt - 0.18) / 0.32); return { k, x: hash2(n, 2, 2543) < 0.5 ? 20 + 50 * hash2(n, 3, 2545) : AW - 20 - 50 * hash2(n, 3, 2545), y: 70 + 70 * hash2(n, 4, 2547) }; }
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.ridgenight = {
  back(q, t) {
    for (let i = 0; i < 70; i++) {          // some of them twinkle
      const a = hash2(i, 1, 2521) * TAU, r = Math.sqrt(hash2(i, 2, 2521)) * 0.86, x = RNIGHT.x + Math.cos(a) * r * RNIGHT.rx, y = RNIGHT.y + Math.sin(a) * r * RNIGHT.ry; if (y < -30 || y > RIDGE_CREST(x) - 8) continue;
      const tw = 0.5 + 0.5 * Math.sin(t * (1.4 + 2.4 * hash2(i, 3, 2521)) + i * 2.3), b = hash2(i, 4, 2521), P = (dx, dy, c) => faPx(q, x + dx, y + dy, c); if (tw > 0.2) P(0, 0, tw > 0.6 ? '#ffffff' : '#ffd6bc'); if (b > 0.86 && tw > 0.4) for (const [m, n] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { P(m, n, '#f58aa0'); if (tw > 0.8) P(m * 2, n * 2, '#551d44'); }
    }
    // the rain, out past the edge of it, both sides
    for (let i = 0; i < 80; i++) { const sd = i % 2, sp = 150 + 70 * hash2(i, 1, 2531), life = 130 / sp, ph = (t + hash2(i, 2, 2531) * life) % life, x0 = hash2(i, 3, 2531) * 76, x = sd ? AW + 10 - x0 : x0 - 10, y = 66 + ph * sp; if (y > RIDGE_CREST(x) - 2) continue; q.fillStyle = 'rgba(130,150,195,0.4)'; for (let k = 0; k < 4; k++) q.fillRect(Math.round(x + ph * 30 - k * 0.3), Math.round(y - k), 1, 1); }
    // no wind: the rags hang down
    for (const [rx, base, h] of RIDGE_RODS) { const L = h > 40 ? 12 : 7, y0 = base - h + 3; for (let i = 0; i < L; i++) { const w = Math.sin(t * 0.9 + rx - i * 0.2) * (i / L) * 1.2; faPx(q, rx + 2 + w, y0 + i, i < 2 ? '#6a2a2a' : hash2(i, rx, 1551) < 0.3 ? '#a8a090' : '#8a3a34'); if (h > 40) faPx(q, rx + 3 + w, y0 + i, '#5a2222'); } }
  },
  glow(g, t) {
    for (const [x, y] of [[150, 236], [470, 226], [318, 330], [560, 318]]) faBlob(g, x, y, 14, [120, 240, 220], 0.08 + 0.03 * Math.sin(t * 1.7 + x));
    faBlob(g, 300, 96, 190, [150, 110, 200], 0.1); const f = rnightFlash(t); if (f) { faBlob(g, f.x, f.y, 120, [190, 210, 255], 0.5 * f.k); faBlob(g, f.x, f.y, 46, [230, 238, 255], 0.4 * f.k); }
  },
};
