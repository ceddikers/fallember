'use strict';
// (v0.40.0) The fields come alive. The user: "can we try to make the enviornments you made with as much love as the
// chars and boon icons? oh and the campfire! shading, moving parts, etc!"
//
// Each field's picture is painted once (fields.js, fields2.js). On top of it, each frame, its moving parts are drawn
// the way the camp does it (camp.js): in art pixels (Lens.chunky), lit by the same light map, with soft glows added
// for the bloom. A field can have:
//   back(q, t)   behind the fighters, lit (lantern flames, mist, water, cloth, the swinging lamp);
//   front(q, t)  in front of the fighters (snow, rain, ash, leaves on the wind);
//   glow(g, t)   soft light added on top (flames, crystals, the wound breathing);
//   tick(t)      moves the field's lights with its parts (the lamp's swing, the crystals' breath).

// a dithered band of mist or smoke, painted once two screens wide, then slid across
function faBand(key, w, h, col, dens, seed) {
  const C = faBand.cache || (faBand.cache = {});
  if (C[key]) return C[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h), P = new Uint32Array(img.data.buffer), v = PK(col);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / w * Math.PI * 2;
    const k = Math.sin(Math.PI * y / h) * dens * (0.45 + 0.35 * Math.sin(u * 3 + seed) + 0.2 * Math.sin(u * 7 + seed * 2 + y * 0.15));
    if (bayer(x, y) < k) P[y * w + x] = v;
  }
  g.putImageData(img, 0, 0);
  return (C[key] = c);
}
// slides a band across the screen, wrapping
function faSlide(q, band, y, speed, t, alpha = 1) {
  const w = band.width, off = ((t * speed) % w + w) % w;
  q.save(); q.globalAlpha = alpha;
  for (let x = -off - 16; x < AW + 16; x += w) q.drawImage(band, Math.round(x), y);
  q.restore();
}
const faPx = (q, x, y, col) => { q.fillStyle = col; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
// a soft glow, added (Light.grad, as the camp's bloom)
function faBlob(g, x, y, r, col, a) { if (a <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(Light.grad(col), x - r, y - r, r * 2, r * 2); }
// a small flame in a lantern's glass, leaning and flickering: 3 or 4 pixels tall
function faFlame(q, x, y, t, s) {
  const f = Math.sin(t * 11 + s) * Math.sin(t * 6.7 + s * 2), lean = Math.round(Math.sin(t * 2.3 + s) * 0.8), tall = f > 0.3 ? 4 : 3;
  faPx(q, x, y + 1, '#e8a050'); faPx(q, x, y, f > -0.4 ? '#fff4d0' : '#ffe2a0'); faPx(q, x + lean, y - 1, '#ffd890');
  if (tall > 3) faPx(q, x + lean, y - 2, '#f0a040');
}
// how a light source flickers (0.85 .. 1)
const faFlick = (t, s) => 0.9 + 0.1 * Math.sin(t * 9 + s) * Math.sin(t * 5.3 + s * 2);
// a bird far off, gliding and now and then beating its wings
function faBird(q, x, y, t, s, col) {
  const flap = Math.sin(t * 9 + s) > 0.2 && Math.sin(t * 0.7 + s) > 0;
  faPx(q, x, y, col); faPx(q, x - 1, y - (flap ? 1 : 0), col); faPx(q, x + 1, y - (flap ? 1 : 0), col);
  faPx(q, x - 2, y - (flap ? 2 : 0), col); faPx(q, x + 2, y - (flap ? 2 : 0), col);
}

// (v0.89.1, plan 43, sheet C13) Ash and embers in the air, after the user's sheet. Ash is a flake, not a speck: a pale
// face with a dark edge, tumbling as it drifts (flat, face on, edge on, turning), the near ones bigger and brighter.
// An ember is a short streak along the way it is going, a hot head and a darker tail; it cools as it goes (gold, orange,
// red), and at the end of its life it turns into a flake of ash. Fire itself stays one body (skBlaze); these are only
// what drifts off it.
const FA_ASH = { warm: ['#e8dcd0', '#a8988e', '#5e5052'], cool: ['#d8d4dc', '#96909e', '#4e4a58'], dark: ['#8a7e7a', '#5a5052', '#2e2628'] };
function faFlake(q, x, y, t, s, near, pal = FA_ASH.warm, a = 1) {
  const X = Math.round(x), Y = Math.round(y), ph = Math.floor((t * (1.1 + hash2(s, 7, 1711) * 1.6) + hash2(s, 8, 1711) * 4) % 4);
  q.globalAlpha = a;
  q.fillStyle = pal[near ? 0 : 1]; q.fillRect(X, Y, 1, 1);
  if (near === 2) {          // (v0.89.1: a big flake, 4 or 5 pixels across, so the ash can be seen while playing; it tumbles the same four ways)
    const R = [[[-2, 0, 5, 1, 1], [-1, 1, 4, 1, 2], [-1, 0, 2, 1, 0]], [[-1, -1, 3, 3, 1], [-1, -1, 3, 1, 0], [-2, 0, 1, 1, 1], [0, 1, 2, 1, 2]], [[0, -2, 1, 4, 1], [1, -1, 1, 3, 2], [0, -2, 1, 2, 0]], [[-2, 1, 2, 1, 2], [-1, 0, 2, 1, 1], [0, -1, 3, 1, 0], [1, 0, 1, 1, 2]]][ph];
    for (const [a0, b0, w, h, c] of R) { q.fillStyle = pal[c]; q.fillRect(X + a0, Y + b0, w, h); }
    q.globalAlpha = 1; return;
  }
  q.fillStyle = pal[2];
  if (!near) { if (ph === 1) q.fillRect(X + 1, Y, 1, 1); q.globalAlpha = 1; return; }
  // (a near flake is two or three pixels whichever way it turns, so it still reads where the lens softens the air)
  if (ph === 0) { q.fillRect(X + 2, Y, 1, 1); q.fillStyle = pal[1]; q.fillRect(X + 1, Y, 1, 1); }          // flat, side on: a sliver
  else if (ph === 1) { q.fillRect(X + 1, Y + 1, 1, 1); q.fillRect(X, Y + 1, 1, 1); q.fillStyle = pal[0]; q.fillRect(X + 1, Y, 1, 1); }          // face on: a little plate
  else if (ph === 2) { q.fillRect(X, Y + 1, 1, 1); q.fillStyle = pal[1]; q.fillRect(X + 1, Y - 1, 1, 1); }          // edge on, tipped
  else { q.fillRect(X - 1, Y + 1, 1, 1); q.fillStyle = pal[1]; q.fillRect(X + 1, Y, 1, 1); }          // turning over
  q.globalAlpha = 1;
}
function faEmber(q, x, y, vx, vy, heat, a = 1, big = false) {
  if (a <= 0) return;
  const H = ['#a8301a', '#e0501c', '#ff9a2a', '#ffd070', '#fff0b8'], n = Math.hypot(vx, vy) || 1, ux = -vx / n, uy = -vy / n;
  const hi = clamp(Math.round(heat * 4), 0, 4), len = (heat > 0.55 ? 2 : heat > 0.2 ? 1 : 0) * (big ? 2 : 1);
  q.globalAlpha = Math.min(1, a);
  for (let i = len; i >= 0; i--) { q.fillStyle = H[Math.max(0, hi - (big ? i : i * 2))]; q.fillRect(Math.round(x + ux * i), Math.round(y + uy * i), big && i < 2 ? 2 : 1, big && i < 2 ? 2 : 1); }
  q.globalAlpha = 1;
}
// A drift of ash over a band of the screen (y0..y1), with embers among it. o: n flakes, near (share of big ones), wind
// and fall (pixels a second), sway, big (how many of them are big flakes), bigE (how many embers are big), pal, dark; embers (how many), rise (their way up or down, pixels a second), life (s).
function faAsh(q, t, o) {
  const s = o.seed || 1, x0 = o.x0 != null ? o.x0 : -20, W = (o.x1 != null ? o.x1 : AW + 20) - x0, y0 = o.y0 || 0, H = (o.y1 || AH) - y0;
  const wind = o.wind || 0, fall = o.fall || 0, sway = o.sway || 4, pal = FA_ASH[o.pal || 'warm'] || o.pal;
  const wx = typeof Stir !== 'undefined' ? Stir.wx(t) : 0;          // (plan 79: pushed along by the last blows, js/stir.js)
  for (let i = 0; i < (o.n || 0); i++) {
    const v = 0.6 + 0.8 * hash2(i, 1, s), near = i < (o.big || 0) ? 2 : hash2(i, 2, s) < (o.near != null ? o.near : 0.3);
    const x = x0 + (((hash2(i, 3, s) * W + t * wind * v + wx * v + Math.sin(t * 0.9 + i) * sway) % W) + W) % W;
    const y = y0 + (((hash2(i, 4, s) * H + t * fall * v + Math.sin(t * 1.7 + i * 2) * 1.5) % H) + H) % H;
    faFlake(q, x, y, t, i + s, near, hash2(i, 9, s) < (o.dark || 0) ? FA_ASH.dark : pal);          // (o.dark: the share of charred flakes, which read on a bright ground)
  }
  for (let i = 0; i < (o.embers || 0); i++) {
    const P = (o.life || 4) * (0.7 + 0.6 * hash2(i, 5, s)), z = t / P + hash2(i, 6, s), cyc = Math.floor(z), ph = z - cyc;
    const sx = x0 + hash2(i, cyc, s + 1) * W, sy = y0 + hash2(i, cyc, s + 2) * H, wob = Math.sin(t * 2.3 + i * 1.7);
    const vx = wind * 1.3 + wob * 6, vy = (o.rise || 0) + Math.cos(t * 1.9 + i) * 3;
    const x = sx + wx * 0.8 + wind * 1.3 * ph * P + Math.sin(ph * 5 + i) * 4, y = sy + (o.rise || 0) * ph * P;
    const a = ph < 0.08 ? ph / 0.08 : 1;
    if (ph < 0.8) faEmber(q, x, y, vx, vy, 1 - ph * 1.1, a, i < (o.bigE || 0));
    else faFlake(q, x, y, t, i + s + 50, false, pal, (1 - ph) / 0.2);          // cooled to ash
  }
}
// A stream of ash smoke drifting across (the sheet's second row): a curling ribbon, its crest pale, its belly dark, a
// fleck of ember caught in it now and then. len: pixels; drawn from x, y, sliding with the wind and wrapping.
function faWisp(q, t, x, y, len, s, wind, pal = ['#b8aca6', '#6e6264', '#3a3034']) {
  const W = AW + len + 40, x0 = ((((x + t * wind) % W) + W) % W) - len - 20;
  for (let j = 0; j < len; j++) {
    const k = j / len, env = Math.sin(Math.PI * k), yy = y + Math.sin(j * 0.11 + t * 0.7 + s) * 3 * env + Math.sin(j * 0.29 - t * 1.3 + s * 2) * 1.2 * env;
    const th = Math.round(0.6 + 1.6 * env * (0.6 + 0.4 * Math.sin(j * 0.17 + s))), X = Math.round(x0 + j);
    if (bayer(X, Math.round(yy)) > env * 1.6) continue;          // thin and broken at its ends
    for (let i = -th; i <= th; i++) { q.fillStyle = i === -th ? pal[0] : i === th ? pal[2] : pal[1]; q.fillRect(X, Math.round(yy) + i, 1, 1); }
    if (hash2(j, Math.floor(t * 4 + s), 1721) < 0.025 * env) faEmber(q, X, yy, wind, 0, 0.7);
  }
}

const FIELD_ANIM = {
  // ---- the Cliff Road: mist creeping between the ridges, the lanterns burning, grass on the lip in the wind,
  // birds far out over the valley, the wound breathing
  cliff: {
    back(q, t) {
      faSlide(q, faBand('cliffMist1', 760, 18, '#c69aa4', 0.42, 1), 146, 3, t, 0.9);
      faSlide(q, faBand('cliffMist2', 820, 16, '#a87a94', 0.38, 2), 164, -5, t, 0.9);
      for (let i = 0; i < 3; i++) { const p = ((t * 0.018 + i * 0.37) % 1.4) - 0.2; faBird(q, 140 + p * 380, 112 + i * 9 + Math.sin(t * 0.6 + i) * 3, t, i * 2.1, '#3a2a44'); }
      faFlame(q, 104, 122, t, 1); faFlame(q, 552, 126, t, 2);
      for (let i = 0; i < 70; i++) {
        const x = Math.floor(hash2(i, 1, 501) * (AW + 16)) - 8, h = 3 + Math.floor(hash2(i, 2, 501) * 4), sway = Math.sin(t * 2.2 + x * 0.05) * 0.35;
        for (let j = 0; j < h; j++) faPx(q, x + sway * j, 198 - j, j === h - 1 ? '#7a9a5a' : '#4a6844');
      }
    },
    glow(g, t) {
      faBlob(g, 486, 40, 34, [255, 110, 80], 0.16 + 0.06 * Math.sin(t * 1.3));
      faBlob(g, 104, 124, 10, [255, 210, 140], 0.25 * faFlick(t, 1)); faBlob(g, 552, 128, 10, [255, 210, 140], 0.25 * faFlick(t, 2));
    },
  },

  // ---- the Drowned Court (v0.56.0, after the stranger pictures): the sunset's pink glittering on the calm water and
  // light running along it, the tide lapping over the court's edge, the water running down the stairs and foaming off
  // each tread, rings in the pools, the two lanterns, stars twinkling, and red maple leaves drifting down
  tidecourt: {
    back(q, t) {
      for (let i = 0; i < 80; i++) {
        const y = 151 + Math.floor(hash2(i, 1, 511) * 40), reach = 40 + (y - 150) * 3, x = 300 + (hash2(i, 2, 511) - 0.5) * 2 * reach;
        const k = Math.sin(t * (1.5 + hash2(i, 3, 511) * 2) + i * 1.7);
        if (k > 0.55) { faPx(q, x, y, k > 0.85 ? '#fff0f0' : '#f0b0c0'); faPx(q, x + 1, y, '#d890a8'); if (k > 0.9) faPx(q, x - 1, y, '#d890a8'); }
      }
      for (let i = 0; i < 50; i++) {          // blue light along the water away from the sunset
        const y = 154 + Math.floor(hash2(i, 4, 511) * 36), x = Math.floor(hash2(i, 5, 511) * AW), k = Math.sin(t * (1.2 + hash2(i, 6, 511)) + i * 2.3);
        if (k > 0.7) { faPx(q, x, y, '#c8d8ff'); faPx(q, x + 1, y, '#8aa4e8'); faPx(q, x + 2, y, '#8aa4e8'); }
      }
      for (let i = 0; i < 40; i++) { const x = Math.floor(hash2(i, 1, 701) * AW), y = Math.floor(hash2(i, 2, 701) * 70); if (Math.sin(t * 2 + i * 3.1) > 0.85) faPx(q, x, y, '#ffffff'); }
      for (let x = -8; x < 470; x++) {
        const w = Math.sin(t * 0.9 + x * 0.045) + 0.5 * Math.sin(t * 1.7 - x * 0.09), y = 189 + Math.round(w * 1.5);
        if (hash2(x >> 1, Math.floor(t * 3), 513) < 0.85) faPx(q, x, y, '#eef0ff');
        if (w > 0.6) faPx(q, x, y + 2, '#b0b8e8');
        if (w > 1.1 && hash2(x, Math.floor(t * 6), 515) < 0.3) faPx(q, x, y - 2, '#ffffff');
      }
      // the stream down the stairs: bright drops sliding down each short fall, spray at each lip
      for (let i = 0; i < 8; i++) {
        const x = 560 + Math.round(Math.sin(i * 1.3) * 4), y = 198 - (i + 1) * 11;
        for (let k = 0; k < 5; k++) { const ph = (t * 1.8 + hash2(i, k, 531)) % 1, xx = x - 5 + Math.floor(hash2(k, i, 533) * 10); faPx(q, xx, y + ph * 11, '#ffffff'); faPx(q, xx, y + ph * 11 - 1, '#c8d8ff'); }
        if (hash2(i, Math.floor(t * 8), 535) < 0.5) faPx(q, x - 7 + Math.floor(hash2(i, Math.floor(t * 8), 537) * 14), y + 11, '#eef4ff');
      }
      for (const [px, py, rx, ry] of [[70, 236, 34, 7], [586, 252, 40, 8], [120, 344, 60, 12], [520, 350, 70, 13]]) {
        for (let r = 0; r < 2; r++) {
          const ph = (t * 0.55 + hash2(px, r, 517) * 3) % 1.6; if (ph > 1) continue;
          const cx = px + (hash2(px, Math.floor(t * 0.55 + r), 519) - 0.5) * rx, cy = py + (hash2(py, Math.floor(t * 0.55 + r), 519) - 0.5) * ry * 0.6, R = 1 + ph * 9;
          for (let a = 0; a < 24; a++) { const an = a / 24 * Math.PI * 2; faPx(q, cx + Math.cos(an) * R, cy + Math.sin(an) * R * 0.35, ph < 0.5 ? '#d0d0f0' : '#7a78b0'); }
        }
      }
      faFlame(q, 128, 120, t, 3);
    },
    // maple leaves drifting down from the top left, tumbling (a leaf turns edge-on and back as it falls)
    front(q, t) {
      const C = ['#e04a3a', '#c8303a', '#f07040', '#a82a3a'];
      for (let i = 0; i < 16; i++) {
        const sp = 18 + hash2(i, 1, 541) * 16, life = 420 / sp, ph = (t + hash2(i, 2, 541) * life) % life, y = -10 + ph * sp;
        const x = hash2(i, 3, 541) * 420 - 20 + ph * 10 + Math.sin(ph * 1.6 + i) * 18, flip = Math.abs(Math.sin(ph * 3 + i));
        q.fillStyle = C[i % 4]; const w = flip > 0.4 ? 3 : 1;
        q.fillRect(Math.round(x - (w >> 1)), Math.round(y), w, 1); q.fillRect(Math.round(x), Math.round(y - 1), 1, 3);
        if (w === 3) { q.fillRect(Math.round(x - 2), Math.round(y - 1), 1, 1); q.fillRect(Math.round(x + 2), Math.round(y - 1), 1, 1); }
      }
    },
    glow(g, t) {
      faBlob(g, 128, 122, 10, [255, 210, 140], 0.25 * faFlick(t, 3));
      faBlob(g, 512, 128, 16, [255, 200, 120], 0.34 * faFlick(t, 4)); faBlob(g, 512, 128, 40, [255, 170, 90], 0.12 * faFlick(t, 4));
      faBlob(g, 300, 150, 90, [255, 150, 170], 0.08 + 0.02 * Math.sin(t * 0.7));
      faBlob(g, 560, 160, 60, [150, 180, 255], 0.06 + 0.02 * Math.sin(t * 1.3));          // the spray off the stairs
    },
  },

  // ---- the Wayside Shrine: the cloth strips on the prayer cords fluttering, the stone lanterns burning, the candle
  // in the doorway, frost glinting, leaves blowing across the plaza
  shrine: {
    back(q, t) {
      for (const s of FIELDS.shrine.strips || []) {
        for (let j = 1; j <= s.len; j++) {
          const k = j / s.len, dx = Math.round(Math.sin(t * 3.2 + s.x * 0.21) * 1.6 * k + Math.sin(t * 7 + s.x) * 0.5 * k + 1.2 * k);
          faPx(q, s.x + dx, s.y + j, s.col); if (j < s.len - 1) faPx(q, s.x + 1 + dx, s.y + j, j < 2 ? s.col : toneOf(s.col, 0.8, 0));
        }
      }
      // incense smoke rising from the burner by the steps, one thin ribbon curling as it climbs and thinning out
      for (let j = 0; j < 46; j++) {
        const k = j / 46, x = 270 + Math.sin(t * 1.4 - j * 0.16) * (1 + k * 6) + k * 5, y = 184 - j;
        if (hash2(j, Math.floor(t * 4 + j * 0.2), 535) < 1 - k * 0.8) { faPx(q, x, y, k < 0.4 ? '#d8d0d8' : '#a8a0b0'); if (k > 0.3 && k < 0.8) faPx(q, x + 1, y, '#8a8498'); }
      }
      for (const lx of [160, 480]) {
        q.fillStyle = '#e8a050'; q.fillRect(lx - 4, 156, 8, 5);
        faFlame(q, lx, 157, t, lx); faFlame(q, lx - 2, 158, t, lx + 1);
      }
      const cf = faFlick(t, 7); faPx(q, 320, 163, cf > 0.95 ? '#ffd890' : '#e8a050'); faPx(q, 320, 164, '#8a4a28');
      for (const [fx, fy, rx, ry] of [[276, 192, 26, 6], [160, 202, 30, 6], [214, 214, 40, 7], [96, 236, 30, 6]]) {
        for (let i = 0; i < 5; i++) {
          const k = Math.sin(t * (1.3 + i * 0.4) + fx + i * 2.2); if (k < 0.92) continue;
          const x = fx + (hash2(fx, i, 531) - 0.5) * rx * 1.4, y = fy + (hash2(fy, i, 531) - 0.5) * ry;
          faPx(q, x, y, '#ffffff'); faPx(q, x - 1, y, '#c8daee'); faPx(q, x + 1, y, '#c8daee'); faPx(q, x, y - 1, '#c8daee'); faPx(q, x, y + 1, '#c8daee');
        }
      }
    },
    front(q, t) {
      for (let i = 0; i < 7; i++) {
        const p = (t * (0.05 + 0.02 * hash2(i, 1, 533)) + hash2(i, 2, 533)) % 1, x = -20 + p * (AW + 40), y = 150 + hash2(i, 3, 533) * 160 + p * 40 + Math.sin(t * 2 + i) * 6;
        const flip = Math.sin(t * 5 + i * 3) > 0, col = i % 3 ? '#c8783a' : '#a84a2a';
        faPx(q, x, y, col); if (flip) faPx(q, x + 1, y, toneOf(col, 0.7, 0)); else faPx(q, x, y + 1, toneOf(col, 0.7, 0));
      }
    },
    glow(g, t) {
      for (const lx of [160, 480]) faBlob(g, lx, 158, 16, [255, 200, 120], 0.3 * faFlick(t, lx));
      faBlob(g, 320, 160, 12, [255, 170, 90], 0.22 * faFlick(t, 7));
      faBlob(g, 486, 150, 46, [255, 220, 150], 0.14 + 0.03 * Math.sin(t * 0.8));
    },
  },

  // ---- Mistpine Hollow: dust turning in the shafts of light, the shafts brightening and fading as the canopy moves,
  // mist drifting low between the trunks, needles falling
  mistpine: {
    // (v0.56.0, the mountain road) mist drifting through the valleys, the waterfalls running, the temple windows and
    // the stone lantern flickering, the sun's light glinting on the road, and maple leaves coming down
    back(q, t) {
      faSlide(q, faBand('roadMist1', 900, 30, '#d0c4dc', 0.3, 3), 120, 4, t, 0.8);
      faSlide(q, faBand('roadMist2', 760, 22, '#c8bcd8', 0.32, 4), 162, -5, t, 0.8);
      for (const [x0, x1, y0, y1] of [[404, 414, 120, 176], [362, 368, 146, 176]]) for (let x = x0; x < x1; x++) for (let k = 0; k < 4; k++) {
        const y = y0 + ((t * 40 + hash2(x, k, 871) * (y1 - y0)) % (y1 - y0)); faPx(q, x, y, '#ffffff'); faPx(q, x, y - 1, '#dce4ff');
      }
      for (const [x, y] of [[366, 95], [378, 96], [398, 115], [356, 135]]) if (Math.sin(t * 2.3 + x) > 0.6) faPx(q, x, y, '#fff6c8');
      for (let i = 0; i < 24; i++) { const x = 200 + hash2(i, 1, 873) * 260, y = 202 + hash2(i, 2, 873) * 50, k = Math.sin(t * 1.6 + i * 2.1); if (k > 0.75) faPx(q, x, y, '#fff0d0'); }
    },
    front(q, t) {
      const C = ['#e04a3a', '#c8303a', '#f07040', '#f0a040'];
      for (let i = 0; i < 12; i++) {
        const sp = 16 + hash2(i, 1, 875) * 14, life = 420 / sp, ph = (t + hash2(i, 2, 875) * life) % life, y = -6 + ph * sp;
        const x = AW - 20 - hash2(i, 3, 875) * 380 - ph * 9 + Math.sin(ph * 1.5 + i) * 16, flip = Math.abs(Math.sin(ph * 3 + i));
        q.fillStyle = C[i % 4]; const w = flip > 0.4 ? 3 : 1;
        q.fillRect(Math.round(x - (w >> 1)), Math.round(y), w, 1); q.fillRect(Math.round(x), Math.round(y - 1), 1, 3);
      }
    },
    glow(g, t) {
      faBlob(g, 470, 96, 70, [255, 200, 150], 0.18 + 0.03 * Math.sin(t * 0.5));
      faBlob(g, 588, 163, 12, [255, 210, 140], 0.35 * faFlick(t, 5)); faBlob(g, 588, 163, 34, [255, 170, 90], 0.12 * faFlick(t, 5));
      faBlob(g, 375, 112, 30, [255, 190, 110], 0.1 + 0.03 * Math.sin(t * 1.1));
      faBlob(g, 330, 214, 120, [255, 200, 150], 0.07);
    },
  },


  // ---- the Frozen Mere: snow falling, wisps of snow blown across the ice, the stars twinkling, the moon's streak
  // shimmering in the ice, glints on the frozen fall, the wound breathing behind its cloud
  mere: {
    back(q, t) {
      for (let i = 0; i < 70; i++) {
        const k = Math.sin(t * (0.8 + hash2(i, 3, 301) * 1.7) + i * 2.3); if (k < 0.75) continue;
        faPx(q, Math.floor(hash2(i, 1, 301) * AW), Math.floor(hash2(i, 2, 301) * 120) - 4, '#ffffff');
      }
      for (let y = 199; y < 262; y += 1) {
        const w = 8 + (y - 198) * 0.2, x = 504 + Math.sin(t * 2 + y * 0.6) * 2;
        if (hash2(y, Math.floor(t * 5), 551) < 0.3) faPx(q, x + (hash2(y, Math.floor(t * 5), 553) - 0.5) * w * 2, y, '#f0f4ff');
      }
      for (let i = 0; i < 10; i++) { const k = Math.sin(t * (1.2 + i * 0.3) + i * 1.9); if (k > 0.9) { const x = 572 + hash2(i, 1, 555) * 28, y = 70 + hash2(i, 2, 555) * 120; faPx(q, x, y, '#ffffff'); faPx(q, x, y - 1, '#c8dcf0'); faPx(q, x, y + 1, '#c8dcf0'); } }
      faSlide(q, faBand('mereWisp1', 700, 10, '#e8f0ff', 0.45, 5), 206, 26, t, 0.55);
      faSlide(q, faBand('mereWisp2', 900, 12, '#dae4f4', 0.4, 6), 300, 38, t, 0.45);
    },
    front(q, t) {
      for (let i = 0; i < 140; i++) {
        const near = i < 30, sp = near ? 26 + hash2(i, 1, 557) * 12 : 10 + hash2(i, 1, 557) * 10, y = ((t * sp + hash2(i, 2, 557) * 380) % 380) - 10;
        const x = ((hash2(i, 3, 557) * (AW + 40) + Math.sin(t * 0.8 + i) * 8 + t * (near ? 14 : 6)) % (AW + 40)) - 20;
        q.fillStyle = near ? '#f4f8ff' : '#b8c8e4'; q.fillRect(Math.round(x), Math.round(y), near ? 2 : 1, near ? 2 : 1);
      }
    },
    glow(g, t) {
      faBlob(g, 206, 46, 30, [255, 90, 90], 0.12 + 0.05 * Math.sin(t * 1.1));
      faBlob(g, 504, 36, 40, [200, 215, 255], 0.16 + 0.02 * Math.sin(t * 0.7));
      faBlob(g, 452, 176, 22, [255, 180, 100], 0.22 + 0.04 * Math.sin(t * 7) * Math.sin(t * 3.1));
      faBlob(g, 452, 222, 16, [255, 170, 90], 0.1 + 0.03 * Math.sin(t * 7));
    },
  },

  // ---- the Lantern Abbey: every little lantern flickering on its own, the candles in their niches, coloured light
  // falling from the windows with dust turning in it, moths round the lanterns
  abbey: {
    back(q, t) {
      for (const [i, L] of (FIELDS.abbey.lamps || []).entries()) {
        const f = Math.sin(t * (6 + (i % 5)) + i * 1.3) * Math.sin(t * 3.7 + i);
        faPx(q, L.x, L.y + 3, f > 0.2 ? '#fff8d0' : '#ffe8a8'); faPx(q, L.x, L.y + 4, f > -0.3 ? '#ffd890' : '#f0a040');
      }
      for (const nx of [243, 397, 88, 552]) faFlame(q, nx, 142, t, nx);
      for (const [wx, s] of [[166, 0], [320, 1], [474, 2]]) for (let i = 0; i < 12; i++) {
        const u = (hash2(wx, i, 561) + t * 0.015) % 1, y = 90 + u * 200, x = wx + (y - 90) * 0.35 + (hash2(i, wx, 563) - 0.5) * 50 + Math.sin(t * 0.6 + i) * 4;
        if (Math.sin(t * 1.1 + i * 2 + s) > 0) faPx(q, x, y, '#f0e0c0');
      }
      for (const [cx, cy, s] of [[152, 96, 0], [488, 98, 1], [320, 58, 2]]) for (let m = 0; m < 2; m++) {
        const a = t * (2.4 + m) + s * 2 + m * 3, x = cx + Math.cos(a) * (7 + m * 3), y = cy + Math.sin(a * 1.3) * 5;
        faPx(q, x, y, '#d8d0c0'); if (Math.sin(t * 30 + m) > 0) faPx(q, x + 1, y, '#a89a8a');
      }
    },
    glow(g, t) {
      for (const [i, L] of (FIELDS.abbey.lamps || []).entries()) if (i % 2 === 0) faBlob(g, L.x, L.y + 4, 9, [255, 190, 110], 0.16 * faFlick(t, i));
      for (const nx of [243, 397, 88, 552]) faBlob(g, nx, 142, 9, [255, 190, 110], 0.25 * faFlick(t, nx));
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const [wx, col, s] of [[166, '200,90,110', 0], [320, '230,200,140', 1], [474, '100,140,230', 2]]) {
        const a = 0.06 + 0.02 * Math.sin(t * 0.4 + s * 2);
        const gr = g.createLinearGradient(wx, 120, wx + 60, 300); gr.addColorStop(0, 'rgba(' + col + ',' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
        g.fillStyle = gr; g.globalAlpha = 1; g.beginPath(); g.moveTo(wx - 20, 120); g.lineTo(wx + 20, 120); g.lineTo(wx + 110, 300); g.lineTo(wx + 10, 300); g.closePath(); g.fill();
      }
      g.restore();
    },
  },

  // ---- Hollowdeep Mine: the lamp swinging on its chain (and its light with it), the crystals breathing, water
  // dripping from the roof into the dark, dust in the lamp's light
  mine: {
    lamp(t) { const a = Math.sin(t * 1.15) * 0.16 + Math.sin(t * 0.43) * 0.05, L = 98; return { x: 320 + Math.sin(a) * L, y: -8 + Math.cos(a) * L, a }; },
    tick(t) {
      const p = this.lamp(t);
      if (Stage.lanterns[0]) { Stage.lanterns[0].x = p.x; Stage.lanterns[0].y = p.y - 6; }
      if (Light.extra) Light.extra.forEach((l, i) => { l.a = (i < 2 ? 0.42 : 0.3) * (0.82 + 0.18 * Math.sin(t * 0.9 + i * 1.7)); });
    },
    back(q, t) {
      const p = this.lamp(t);
      for (let i = 0; i < 98; i += 1) if (i % 3) faPx(q, 320 + Math.sin(p.a) * i, -8 + Math.cos(p.a) * i, i % 3 === 1 ? '#4a4a56' : '#2a2a34');
      const LAMP = ['..iii..', '.iiiii.', '.igGgi.', 'igGWGgi', 'igGWGgi', 'igGGGgi', '.igGgi.', '.iiiii.', '..iii..'];
      const C = { i: '#231d30', g: '#c97c34', G: '#e2a650', W: faFlick(t, 9) > 0.95 ? '#fff4d0' : '#f0cc88' };
      LAMP.forEach((row, j) => [...row].forEach((ch, i) => { if (C[ch]) faPx(q, p.x - 3 + i, p.y - 4 + j, C[ch]); }));
      for (let i = 0; i < 4; i++) {
        const sx = [120, 230, 410, 520][i], cyc = 2.2 + i * 0.4, ph = (t + i * 0.9) % cyc, fall = 196 + i * 6;
        if (ph < 1) { const y = 4 + ph * ph * (fall - 4); faPx(q, sx, y, '#a8d8e8'); faPx(q, sx, y - 1, '#6a9ab0'); }
        else if (ph < 1.3) { const r = (ph - 1) / 0.3 * 5; for (let a = 0; a < 10; a++) faPx(q, sx + Math.cos(a / 10 * Math.PI * 2) * r, fall + Math.sin(a / 10 * Math.PI * 2) * r * 0.3, '#7ab0c4'); }
      }
      for (let i = 0; i < 18; i++) {
        const u = (hash2(i, 1, 571) + t * 0.01) % 1, x = p.x + (hash2(i, 2, 571) - 0.5) * 90 + Math.sin(t * 0.5 + i) * 6, y = p.y + 6 + u * 90;
        if (Math.sin(t * 1.2 + i * 2.1) > 0.1) faPx(q, x, y, '#c8b890');
      }
    },
    glow(g, t) {
      const p = this.lamp(t); faBlob(g, p.x, p.y, 22, [255, 190, 110], 0.35 * faFlick(t, 9));
      for (const [x, y, s] of [[74, 140, 0], [96, 120, 1], [44, 110, 2], [566, 134, 3], [594, 108, 4], [612, 156, 5], [24, 244, 6], [612, 254, 7]]) faBlob(g, x, y, 22, [90, 230, 220], 0.12 + 0.08 * Math.sin(t * 0.9 + s * 1.7));
    },
  },

  // ---- the Ashfall Steppe: the air over the burnt ground shimmering with heat, smoke drifting, the cracks breathing
  // light, soft heat rising like a haze, grey ash falling
  steppe: {
    back(q, t) {
      faSlide(q, faBand('steppeSmoke1', 900, 22, '#1e1012', 0.55, 7), 112, 5, t, 0.9);
      faSlide(q, faBand('steppeSmoke2', 760, 16, '#3a1818', 0.45, 8), 142, -8, t, 0.8);
    },
    front(q, t) {
      for (let i = 0; i < 46; i++) {
        const sp = 9 + hash2(i, 1, 581) * 8, y = ((t * sp + hash2(i, 2, 581) * 380) % 380) - 10, x = ((hash2(i, 3, 581) * (AW + 40) + t * 10 + Math.sin(t * 0.9 + i) * 6) % (AW + 40)) - 20;
        q.fillStyle = i % 4 ? '#5a5050' : '#8a7a76'; q.fillRect(Math.round(x), Math.round(y), 2, 1); if (Math.sin(t * 2 + i) > 0) q.fillRect(Math.round(x), Math.round(y) + 1, 1, 1);
      }
    },
    // the heat shimmer: the picture over the ground re-drawn in thin slices, each shifted a little, side to side
    under(g, t) {
      if (!Stage.bg) return;
      for (let y = 150; y < 214; y += 2) {
        const dx = Math.sin(t * 3.1 + y * 0.45) * 0.7 * Math.sin(Math.PI * (y - 150) / 64);
        g.drawImage(Stage.bg, 0, y + Stage.M, Stage.bg.width, 2, -Stage.M + dx, y, Stage.bg.width, 2);
      }
    },
    glow(g, t) {
      for (const [x, y, s] of [[80, 318, 0], [150, 244, 1], [560, 326, 2], [620, 236, 3], [220, 350, 4], [480, 352, 5]]) faBlob(g, x, y, 34, [255, 110, 40], 0.12 + 0.08 * Math.sin(t * 0.8 + s * 1.9));
      faBlob(g, 475, 186, 18, [255, 120, 50], 0.2 + 0.08 * Math.sin(t * 1.7));
      for (let i = 0; i < 7; i++) { const u = (t * 0.05 + i / 7) % 1, x = 60 + i * 86 + Math.sin(t * 0.4 + i) * 20, y = 300 - u * 200; faBlob(g, x, y, 16, [255, 120, 60], 0.08 * Math.sin(Math.PI * u)); }
      faBlob(g, 330, 66, 90, [255, 90, 60], 0.12 + 0.04 * Math.sin(t * 0.9));
    },
  },

  // ---- the Torn Sky: the torn clouds turning into the wound, the rift flaring, rays wheeling out from it, broken
  // stones rising slowly toward it from the platform's edge
  tornsky: {
    back(q, t) {
      for (let k = 0; k < 9; k++) {
        const side = k % 2 ? 1 : -1, r0 = 110 + k * 18, a0 = (k * 0.7) % 1.2 - 0.6 + t * 0.04 * side, len = 60 + k * 6;
        for (let i = 0; i < len; i++) {
          const a = a0 + i / len * 1.1 * side, r = r0 - i * 0.6 - ((t * 3 + k * 10) % 30), x = Math.round(320 + side * Math.cos(a) * r * 1.5), y = Math.round(92 + Math.sin(a) * r * 0.6);
          const th = Math.round(4 * Math.sin(Math.PI * i / len));
          for (let j = -th - 1; j <= th + 1; j++) faPx(q, x, y + j, j <= -th ? '#ffd0a8' : j > th ? '#2a1e40' : '#5a3c6e');
        }
      }
      for (let y = 10; y < 180; y += 2) { const u = (y - 80) / 110, w = Math.max(0, 14 * (1 - u * u)) * (0.6 + 0.4 * Math.sin(t * 7 + y * 0.3)); if (w > 1) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(320 + Math.sin(y * 0.04) * 10 - w), y, Math.round(w * 2), 2); } }
      for (let i = 0; i < 14; i++) {
        const u = (t * 0.035 + hash2(i, 1, 591)) % 1, x0 = 40 + hash2(i, 2, 591) * 560, y = 360 - u * 300, x = lerp(x0, 320, u * u * 0.7);
        const s = hash2(i, 3, 591) < 0.3 ? 2 : 1;
        q.fillStyle = '#2a2236'; q.fillRect(Math.round(x), Math.round(y), s + 1, s + 1); q.fillStyle = '#f0d8a8'; q.fillRect(Math.round(x) + (x < 320 ? s : 0), Math.round(y), 1, s);
      }
    },
    glow(g, t) {
      faBlob(g, 320, 92, 120, [255, 230, 180], 0.22 + 0.08 * Math.sin(t * 1.4));
      faBlob(g, 320, 92, 40, [255, 250, 230], 0.3 + 0.1 * Math.sin(t * 3.1));
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 8; i++) {
        const a = t * 0.06 + i * Math.PI / 4, al = 0.035 + 0.02 * Math.sin(t * 0.7 + i);
        g.fillStyle = 'rgba(255,236,200,' + al.toFixed(3) + ')'; g.globalAlpha = 1;
        g.beginPath(); g.moveTo(320, 92); g.lineTo(320 + Math.cos(a - 0.05) * 600, 92 + Math.sin(a - 0.05) * 400); g.lineTo(320 + Math.cos(a + 0.05) * 600, 92 + Math.sin(a + 0.05) * 400); g.closePath(); g.fill();
      }
      g.restore();
    },
  },
};
