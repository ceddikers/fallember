'use strict';
// THE HILLS WITH THE FIRES OUT (plan 49 step 5; 2026-12-13): the Ember Hills where the Saint sits. Where she is met and fought
// (js/quietnight.js, js/scene-lightsout.js). The hills are js/fields-hills.js, painted as they are and then put to sleep: every
// brazier out, the glow gone from their tops, the wound behind the cloud, a clear night over them, and the river of embers is
// water. No moon in the sky: that's her.
const HNIGHT_SKY = ['#05040e', '#080818', '#0c0e24', '#121632', '#1a2042', '#262c54', '#383c68', '#54527e'];
const HNIGHT_LAND = ['#04040a', '#090a14', '#0f1120', '#171a2e', '#21253e', '#2e3350', '#404564', '#585d7c', '#787c98', '#a09fb4', '#cdc6ca', '#f2e6d4'];
const HNIGHT_STREAM = ['#070914', '#0c1122', '#141c34', '#222e4e', '#42527a', '#8c93ae', '#e6d8bc'];
// the line the hills stand against (their own three crests: js/fields-hills.js)
const hnightCrest = x => Math.min(152 - 26 * Math.pow(Math.max(0, Math.sin(x * 0.014 + 0.4)), 1.5) - 6 * Math.sin(x * 0.037), 176 - 20 * Math.pow(Math.max(0, Math.sin(x * 0.019 + 2.1)), 1.4) - 4 * Math.sin(x * 0.05), 190 - 9 * Math.pow(Math.max(0, Math.sin(x * 0.026 + 4.4)), 1.3) - 2 * Math.sin(x * 0.09));
FIELDS.hillsnight = {
  name: 'The Hills with the Fires Out', sun: { x: 420, y: 70 }, sunCol: [222, 220, 255], amb: [0.64, 0.64, 0.84], lanterns: [], lights: [],
  paint(S) {
    const S0 = { M: S.M }, c0 = typeof fieldWound === 'function' ? fieldWound.rec : null; FIELDS.hills.paint(S0); if (c0) c0.length = 0;          // (its wound is behind the cloud)
    const bg = S0.bg, W = bg.width, H = bg.height, M = Stage.M, g = bg.getContext('2d'), I = g.getImageData(0, 0, W, H), D = I.data, P = new Uint32Array(D.buffer);
    const SKY = HNIGHT_SKY.map(PK), LAND = HNIGHT_LAND.map(PK), STREAM = HNIGHT_STREAM.map(PK);
    for (let y = -M; y < AH + M; y++) for (let x = -M; x < AW + M; x++) {
      const i = (y + M) * W + x + M, k = i * 4, by = bayer(x, y), cr = hnightCrest(x);
      if (y < cr - 0.5) {
        // a clear sky, darkest at the top; long thin cloud low down, its upper edges pale; a thicker bank where the wound is
        const n1 = flbNoise(x / 70, y / 9, 2701), n2 = flbNoise(x / 22, y / 5, 2703), h = clamp(y / 150, 0, 1), bank = Math.exp(-Math.pow((x - 420) / 120, 2) - Math.pow((y - 74) / 24, 2)), m = n1 * 0.7 + n2 * 0.3 + 0.5 * bank + 0.2 * h - 0.02;
        let v = 0.5 + 3.4 * Math.pow(h, 1.5), c = smooth(clamp((m - 0.72) / 0.2, 0, 1)); const up = flbNoise(x / 70, (y - 3) / 9, 2701) * 0.7 + flbNoise(x / 22, (y - 3) / 5, 2703) * 0.3 + 0.5 * Math.exp(-Math.pow((x - 420) / 120, 2) - Math.pow((y - 77) / 24, 2)) + 0.2 * h - 0.02;
        v += c * (0.5 + 6 * clamp((m - up) * 3, 0, 0.5)); let p = SKY[clamp(Math.floor(v + by * 0.95), 0, 7)]; const z = hash2(x, y, 2711);
        if (c < 0.3 && z < 0.0085 * (1 - 0.6 * h)) { const b = hash2(x, y, 2713); p = PK(b > 0.9 ? '#fffbea' : b > 0.66 ? '#ffe4b4' : b > 0.3 ? '#8a90b8' : '#4c5480'); }
        P[i] = p; continue;
      }
      const R = D[k], G = D[k + 1], B = D[k + 2], hot = clamp((R - B - 70) / 80, 0, 1) * clamp((R - 120) / 60, 0, 1);
      // the river: black water, moonlight broken up on it
      const yc = hillsRiver(x), w = 3.5 + 1.5 * Math.sin(x * 0.03 + 1), d = Math.abs(y - yc) / w;
      if (d <= 1.05 && B < R * 0.42) { const v = flbNoise(x / 9, y / 1.6, 2721), e = Math.exp(-Math.pow((x - 400) / 170, 2)); P[i] = STREAM[clamp(Math.floor(0.6 + 1.6 * v + (v > 0.6 ? 7 * (v - 0.6) * (0.5 + 1.4 * e) : 0) + by * 0.9), 0, 6)]; continue; }
      // the land: how light it was, in the colours of the night. What was alight is the darkest now: it has burnt out
      let L = (R * 0.36 + G * 0.46 + B * 0.18) / 255; L = lerp(L, 0.1 * L, hot); const far = clamp((200 - y) / 60, 0, 1), a = Math.exp(-Math.pow((x - 410) / 210, 2) - Math.pow((y - 246) / 60, 2));
      let v = Math.pow(L * 1.55, 0.86) * 11 * (1 + 0.3 * a) + 0.7 * far; if (y < cr + 2.5 && y < 196) v += 1.8;          // (a pale line along the tops)
      P[i] = LAND[clamp(Math.floor(v + by * 0.9 - 0.2), 0, 11)];
    }
    g.putImageData(I, 0, 0);
    const f = S0.front && S0.front.getContext('2d'); if (f) { const J = f.getImageData(0, 0, S0.front.width, S0.front.height), E = J.data; for (let i = 0; i < E.length; i += 4) { if (!E[i + 3]) continue; const L = (E[i] + E[i + 1] + E[i + 2]) / 3; E[i] = L * 0.7; E[i + 1] = L * 0.74; E[i + 2] = L * 1.25; } f.putImageData(J, 0, 0); }
    this.lights = [{ x: 420, y: 150, r: 330, col: [214, 214, 255], a: 0.16 }];
    S.bg = bg; S.front = S0.front;
  },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.hillsnight = null;
if (typeof FRONT_DARK !== 'undefined') FRONT_DARK.hillsnight = ['#05050c', '#0a0c18', '#1a1e34'];
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.hillsnight = {
  back(q, t) {
    for (let i = 0; i < 54; i++) {          // some of the stars twinkle
      const x = hash2(i, 1, 2731) * AW, y = Math.pow(hash2(i, 2, 2731), 1.3) * 120; if (y > hnightCrest(x) - 10 || Math.abs(x - 420) < 90 && Math.abs(y - 74) < 24) continue;
      const tw = 0.5 + 0.5 * Math.sin(t * (0.9 + 1.6 * hash2(i, 3, 2731)) + i * 2.3), b = hash2(i, 4, 2731); if (tw > 0.3) faPx(q, x, y, tw > 0.7 ? '#ffffff' : '#c8c4dc'); if (b > 0.84 && tw > 0.55) for (const [m, n] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) faPx(q, x + m, y + n, '#8a86ac');
    }
    for (let i = 0; i < 60; i++) {          // the light on the river, coming and going where it is
      const z = hash2(i, 1, 2741), x = 400 + (z - 0.5) * 420 * (0.4 + z), y = hillsRiver(x) + (hash2(i, 2, 2741) - 0.5) * 6, f = Math.sin(t * (1 + hash2(i, 3, 2741)) + i * 1.7); if (f < 0.1) continue; const n = 1 + Math.round(3 * f); for (let k = 0; k < n; k++) faPx(q, x + k, y, f > 0.75 ? '#fffbea' : '#b0aac0');
    }
    // mist, lying in the low ground and hardly moving
    for (let i = 0; i < 26; i++) { const sp = 1.5 + 2 * hash2(i, 1, 2751), w = 40 + 60 * hash2(i, 2, 2751), x = ((hash2(i, 3, 2751) * (AW + 160) + t * sp) % (AW + 160)) - 80, y = 198 + 34 * hash2(i, 4, 2751); for (let k = 0; k < w; k++) { const e = Math.sin(Math.PI * k / w); if (bayer(Math.round(x + k), Math.round(y)) < 0.42 * e) { q.globalAlpha = 0.3; faPx(q, x + k, y, '#8a92b4'); } } } q.globalAlpha = 1;
  },
  // ash coming down, slow and pale, straight down: there is no wind
  front(q, t) { for (let i = 0; i < 34; i++) { const sp = 5 + 6 * hash2(i, 1, 2761), y = ((hash2(i, 2, 2761) * 300 + t * sp) % 300) + 50, x = hash2(i, 3, 2761) * AW + 5 * Math.sin(t * 0.5 + i * 1.9); q.globalAlpha = 0.5 * Math.sin(Math.PI * clamp((y - 50) / 300, 0, 1)); faPx(q, x, y, hash2(i, 4, 2761) > 0.6 ? '#d8d2d4' : '#7c80a0'); } q.globalAlpha = 1; },
  glow(g, t) { faBlob(g, 400, 214, 150, [170, 176, 235], 0.07 + 0.015 * Math.sin(t * 0.6)); faBlob(g, 420, 80, 110, [190, 90, 110], 0.035 + 0.012 * Math.sin(t * 0.5)); },
};
