'use strict';
// THE SECRET BOSS, FORM 4: THE WHOLE ROAD, the places (plan 51, section 7). The game's own fields, going by fast: the far part slowly, the floor quicker the nearer it is, things
// standing in it behind everybody and in front, and between one place and the next the thing you go through: the Abbey's doors, its window, the front of the mist, a tree.
//
// View.F.nobSky.place: null, or { a: the field behind you, b: the one ahead (null: none yet), bx: where the line between them is, wall, hit: you have been through it, y: how far below its
// place it all still is, X: how far it has gone by, dir: which way it goes on the screen, v: how fast (0 .. 1) }. nobody4-road.js says what it is at any moment.
const NobPlace = (function () {
  const WIDE = {}, OBJ = {}, WALL = {}, L0 = -420, L1 = 1060, cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const PAL = {
    steppe: ['#120608', '#240c0e', '#3c1614', '#642418', '#ff8a3c'], abbey: ['#100c20', '#221a3c', '#3c3060', '#665494', '#ffd88a'], mere: ['#0c1638', '#1c3468', '#3c68a8', '#8cbce8', '#f4fcff'],
    mistpine: ['#120c22', '#241a3c', '#3c2e5a', '#64508a', '#c8b4e0'], cliff: ['#180c14', '#301820', '#50282c', '#7c4438', '#f0a878'],
  };
  // a field, and itself turned over beside it, so that it can go round for ever
  function wide(id) { if (WIDE[id]) return WIDE[id]; if (!Stage.cache[id]) Stage.warmOne(id); const b = Stage.cache[id].bg, W = b.width, c = cv(W * 2, b.height), g = c.getContext('2d'); g.drawImage(b, 0, 0); g.translate(W * 2, 0); g.scale(-1, 1); g.drawImage(b, 0, 0); return (WIDE[id] = c); }
  const IDS = ['steppe', 'abbey', 'mere', 'mistpine', 'cliff'];
  // one that has not been painted yet, if any: a field takes a moment (js/fieldwork.js has usually done them all long before this)
  const next = () => IDS.find(id => !WIDE[id]), ready = () => { for (const id of IDS) wide(id); for (const id of IDS) for (const k of [0, 1]) thing(id, k); for (const k of ['door', 'pane', 'tree']) for (const z of [0, 1]) wall(k, z); if (!MF) mist(cv(1, 1).getContext('2d'), 0, 190); };
  // how fast the floor goes by at this row, next to the row you are on
  const sp = y => (0.45 + 1.0 * (y - FLOOR_TOP) / (AH - FLOOR_TOP)) / (0.45 + 1.0 * (290 - FLOOR_TOP) / (AH - FLOOR_TOP));

  // ------------------------------------------------ what stands in them. near 1: close up, dark, right in front of you, and never higher than your feet (LOW): a whole pillar going
  // by in front hid the one who was being hit
  const LOW = { steppe: 86, abbey: 92, mere: 88, mistpine: 84, cliff: 86 };
  function thing(id, near) {
    const key = id + near; if (OBJ[key]) return OBJ[key]; const S = near ? 2 : 1, P = PAL[id], w = near && id !== 'mere' && id !== 'cliff' ? 170 : (id === 'mere' ? 60 : id === 'steppe' ? 70 : 40) * S, h = near ? LOW[id] : id === 'cliff' ? 64 : id === 'mere' ? 84 : 250, c = cv(w, h), g = c.getContext('2d'), h2 = (i, k) => hash2(i, k, id.length * 7 + near), px = (x, y, l, W = 1, H = 1) => { g.fillStyle = P[clamp(Math.round(l), 0, 4)]; g.fillRect(Math.round(x), Math.round(y), W, H); };
    const limb = (x, y, an, L, r, dep, k) => { for (let l = 0; l < L; l++) { const q = l / L, R = Math.max(0.6, r * (1 - 0.7 * q)); an += (h2(l >> 3, k) - 0.5) * 0.09; x += Math.cos(an); y += Math.sin(an); for (let j = -R; j <= R; j++) px(x - Math.sin(an) * j, y + Math.cos(an) * j, j < -R * 0.4 ? 2.6 - near : j > R * 0.4 ? 0 : 1 - near * 0.6, 2, 2); if (dep && l > L * 0.4 && l % Math.round(L / 5) === 0) limb(x, y, an + (h2(l, k + 3) < 0.5 ? -0.9 : 0.9), L * 0.36, R * 0.6, dep - 1, k * 3 + l); } };
    // the Abbey's pews, dry grass on the Steppe, ferns in the hollow
    if (near && id === 'abbey') {
      for (let x = 6; x < w - 6; x++) { const s = (x - 6) % 22; for (let y = 16; y < h; y++) px(x, y, y < 18 ? 3 : y < 24 ? 2 : y < 27 ? 0 : s < 2 ? 0 : s < 4 ? 1.7 : 1 - 0.6 * (y / h) + (bayer(x, y) - 0.5) * 0.5); }
      for (const X of [0, w - 16]) for (let y = 0; y < h; y++) { const R = y < 9 ? Math.sqrt(Math.max(0, 81 - (y - 9) ** 2)) * 0.9 : y < 13 ? 5 : 8; for (let x = -R; x < R; x++) px(X + 8 + x, y, x < -R + 2 ? 3 : 1.5 - x / 9 + (bayer(X + x + 20, y) - 0.5) * 0.6); }
      return (OBJ[key] = c);
    }
    if (near && id === 'steppe') { for (let i = 0; i < 90; i++) { const L = h * (0.35 + 0.62 * h2(i, 2)) * (1 - 0.5 * Math.abs(i / 45 - 1)), b = (h2(i, 3) - 0.35) * 1.1; let x = 30 + (w - 60) * (i / 90) + 8 * (h2(i, 4) - 0.5), an = -Math.PI / 2 + b * 0.3; for (let l = 0; l < L; l++) { px(x, h - l, (i % 3 ? 0.4 : 1.4) + 1.5 * (l / L) ** 2, l < L * 0.6 ? 2 : 1, 1); an += b * 0.014; x += Math.cos(an); } } return (OBJ[key] = c); }
    if (near && id === 'mistpine') { for (let i = 0; i < 15; i++) { const s = i / 7 - 1, L = h * (1.05 - 0.25 * Math.abs(s)) * (0.8 + 0.2 * h2(i, 2)); let x = w / 2 + s * 14, y = h, an = -Math.PI / 2 + s * 0.62; for (let l = 0; l < L; l++) { const q = l / L, W = 11 * Math.sin(Math.PI * Math.min(1, q * 0.86 + 0.14)); if (l % 4 === 0 && l > 8) for (const e of [-1, 1]) for (let j = 0; j < W; j++) px(x + Math.cos(an + e * 1.05) * j, y + Math.sin(an + e * 1.05) * j, (i % 2 ? 0.6 : 1.5) + (e * s < 0 ? 0.7 : 0) + q * 0.6, 2, 2); px(x, y, i % 2 ? 1 : 2, 2, 1); an += s * 0.013; x += Math.cos(an); y += Math.sin(an); } } return (OBJ[key] = c); }
    if (id === 'steppe') { limb(w * 0.5, h, -Math.PI / 2, h * 0.7, 7 * S, 2, 5); for (let i = 0; i < 16; i++) { const y = h - 4 - h2(i, 9) * h * 0.5; px(w * 0.5 + (h2(i, 8) - 0.5) * 8 * S, y, 4, 1, 2 + 5 * h2(i, 7)); } }
    if (id === 'abbey') for (let y = 0; y < h; y++) { const cap = y < 18 * S || y > h - 22 * S, R = (cap ? 18 : 12) * S - (cap ? ((y >> 2) % 3) * S : 0); for (let x = -R; x < R; x++) { const q = x / R, fl = cap ? 0 : 0.7 * Math.sin(q * 11); px(w / 2 + x, y, 2.4 - 2.2 * Math.abs(q + 0.35) + fl - near * 1.4 + (bayer(x + 40, y) - 0.5) * 0.8 - (!cap && y % (44 * S) < 2 ? 1.2 : 0)); } }
    if (id === 'mere') for (let x = 0; x < w; x++) { const q = x / w, top = h * (0.1 + 0.9 * Math.min(1, Math.abs(q - 0.36) * 2.1 + Math.abs(q - 0.7) * 0.2) + 0.1 * (h2(x >> 3, 2) - 0.5)); for (let y = Math.max(0, top); y < h; y++) px(x, y, y - top < 2 ? 4 : (q < 0.36 ? 3.1 : 1.7) - near * 1.1 + ((x + y * 0.6) % (17 * S) < 2 ? 1 : 0) + (bayer(x, y | 0) - 0.5) * 0.7); }
    if (id === 'mistpine') { for (let y = 0; y < h; y++) { const R = (9 + 5 * (y / h) ** 3) * S, o = 3 * S * Math.sin(y / 40 / S); for (let x = -R; x < R; x++) px(w / 2 + o + x, y, 1.8 - 1.7 * (x / R + 0.3) - near * 1.2 + (h2((x + 40) >> 1, y >> 4) - 0.5) * 1.8); } for (let i = 0; i < 6; i++) limb(w / 2, h * (0.08 + 0.14 * i), i % 2 ? -0.35 : Math.PI + 0.35, 14 * S, 2.4 * S, 0, i + 20); }
    if (id === 'cliff') { for (let y = 0; y < h; y++) { const R = 4.5 * S, o = (y - h) * 0.07; for (let x = -R; x < R; x++) px(w / 2 + o + x, y, (y < 3 ? 3.4 : 2.2) - 1.7 * (x / R + 0.3) - near + (h2(x + 9, y >> 3) - 0.5)); } for (let l = -w / 2; l < w / 2; l++) { const y = h * 0.26 + 10 * S * (l / w) ** 2 * 4 * (l < 0 ? 1 : 1.4); px(w / 2 + l, y, 2 - near, 1, 2 * S); } }
    return (OBJ[key] = c);
  }
  // ------------------------------------------------ what you go through. z 1: after you have
  const oak = ['#140a0c', '#2c1614', '#4c2a1c', '#744428', '#a46c3c'], GLASS = ['#e84860', '#f0b048', '#48b8a0', '#5878e8', '#b060d8', '#f4e8c0'];
  function wall(kind, z) {
    const key = kind + z; if (WALL[key]) return WALL[key]; const tree = kind === 'tree', W = tree ? 110 : 150, H = 400, c = cv(W, H), g = c.getContext('2d'), P = tree ? ['#100a1c', '#20162e', '#382840', '#5c4456', '#8c6c70'] : PAL.abbey, m = W / 2, R = k => hash2(k, 3, 91 + W), dot = (x, y, f) => { g.fillStyle = f; g.fillRect(x, y, 1, 1); };
    // (the hole: as far up and down as you are, its edge all splinters)
    const hole = (x, y) => { const X = (x - m) / (tree ? 70 : 44), Y = (y - 262) / (tree ? 40 : 66), s = hash2((x * 3 + y) >> 4, (y - x) >> 3, 7); return X * X * (tree ? 0.1 : 1) + Y * Y < 0.8 + 0.5 * s; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const b = bayer(x, y) - 0.5;
      if (tree) { const e = 42 + 10 * ((y - 200) / 200) ** 4 + 5 * Math.sin(y / 23) + 3 * (hash2(y >> 3, x < m ? 1 : 2, 5) - 0.5), q = (x - m) / e; if (Math.abs(q) > 1) continue; if (z && hole(x, y)) continue; const near = z && (hole(x, y - 5) || hole(x, y + 5)); const rib = hash2(Math.floor((q + 2) * 9 + 0.7 * Math.sin(y / 17)), y >> 5, 8); dot(x, y, near ? (b > 0 ? '#e8c898' : '#b88860') : Math.abs(q) > 0.95 ? P[0] : P[clamp(Math.round(1.9 - 1.7 * (q + 0.25) + (rib - 0.5) * 2.4 + b * 0.6), 0, 4)]); continue; }
      const X = Math.abs(x - m), arch = kind === 'door' ? X < 40 && y > 196 + (X / 40) ** 2 * 26 - 14 : X < 34 && y < 318 && y > 120 + (X / 34) ** 1.6 * 46, rim = !arch && (kind === 'door' ? X < 47 && y > 188 + (X / 47) ** 2 * 26 - 14 : X < 41 && y < 325 && y > 112 + (X / 41) ** 1.6 * 46);
      if (z && hole(x, y)) continue; const near = z && (hole(x - 4, y) || hole(x + 4, y) || hole(x, y - 4) || hole(x, y + 4));
      if (arch && kind === 'door') { const pl = Math.floor((x - m + 40) / 10), s = (x - m + 40) % 10, band = [214, 252, 290].some(v => Math.abs(y - v) < 4), st = band && Math.hypot(s - 5, ((y - 214 + 4) % 38) - 4) < 2; dot(x, y, near ? (b > 0 ? '#e0a868' : '#8c5834') : X < 1 ? oak[0] : st ? '#8c88a4' : band ? (y % 38 === 22 ? '#4c4860' : '#282438') : s === 0 ? oak[0] : oak[clamp(Math.round(2 + (s === 1 ? 1 : 0) + (hash2(pl, (y + pl * 13) >> 4, 4) - 0.5) * 1.8 + b * 0.8), 1, 4)]); continue; }
      if (arch) { const cx = Math.floor((x - m + 34 + 5 * Math.sin(y / 11)) / 11), cy = Math.floor((y + 6 * Math.sin(x / 7)) / 14), lead = ((x - m + 34 + 5 * Math.sin(y / 11)) % 11 + 11) % 11 < 1.3 || ((y + 6 * Math.sin(x / 7)) % 14 + 14) % 14 < 1.3 || X < 1; const G = GLASS[Math.floor(hash2(cx, cy, 12) * 6)]; dot(x, y, lead ? '#0c0818' : b > 0.28 ? '#ffffff' : G); continue; }
      if (rim) { dot(x, y, P[clamp(Math.round(2.6 + b), 0, 3)]); continue; }
      const ro = Math.floor(y / 18), bx = x + (ro % 2 ? 13 : 0), bk = Math.floor(bx / 26); dot(x, y, y % 18 === 0 || bx % 26 === 0 ? P[0] : P[clamp(Math.round(1.1 + (y % 18 === 1 ? 1 : 0) + (hash2(bk, ro, 6) - 0.5) * 1.5 + b * 0.8), 0, 3)]);
    }
    return (WALL[key] = c);
  }

  // ------------------------------------------------ drawn each frame
  const mod = (a, b) => ((a % b) + b) % b;
  function field(q, id, S, x0, x1) {
    const c = wide(id), W = c.width, M = Stage.M, X = S.X * S.dir, y0 = Math.round(S.y || 0); if (x1 <= x0) return; q.save(); q.beginPath(); q.rect(x0, -420, x1 - x0, 1300); q.clip(); q.imageSmoothingEnabled = false;
    const row = (sy, h, k) => { let o = -M + mod(Math.round(X * k), W) - W; while (o > x0) o -= W; for (; o < x1; o += W) if (o + W > x0) q.drawImage(c, 0, sy, W, h, o, sy - M + y0, W, h); };
    row(0, 1, 0.3); if (!y0) { q.drawImage(c, 0, 0, 8, 1, x0, -420, x1 - x0, 420 - M); }
    row(0, M + FLOOR_TOP, 0.3); for (let y = FLOOR_TOP; y < AH + M; y += 2) row(M + y, 2, sp(y)); q.drawImage(c, 40, c.height - 1, 8, 1, x0, AH + M + y0, x1 - x0, 300);
    Lens.chunky(g => { g.save(); g.beginPath(); g.rect(x0, -420, x1 - x0, 1300); g.clip(); things(g, id, S, 0); streaks(g, id, S, 0); g.restore(); }); q.restore();
  }
  // the things, standing along a line across it
  function things(g, id, S, near) {
    const o = thing(id, near), gap = near ? { steppe: 900, abbey: 760, mere: 940, mistpine: 620, cliff: 700 }[id] : { steppe: 330, abbey: 210, mere: 260, mistpine: 150, cliff: 120 }[id], y = near ? 400 : 226, k = near ? 2.1 : sp(226), n = Math.ceil(1500 / gap) + 1, span = n * gap;
    for (let i = 0; i < n; i++) { const x = mod(i * gap + (hash2(i, 4, id.length) - 0.5) * (id === 'abbey' || id === 'cliff' ? 0 : gap * 0.5) + S.X * S.dir * k, span) - 430, dy = near ? 0 : Math.round((hash2(i, 5, id.length) - 0.5) * (id === 'abbey' || id === 'cliff' ? 0 : 34)); g.drawImage(o, Math.round(x - o.width / 2), Math.round(y + dy - o.height + (S.y || 0))); }
  }
  function streaks(g, id, S, near) {
    const v = S.v == null ? 1 : S.v; if (v < 0.08) return; const P = PAL[id]; for (let i = 0; i < (near ? 16 : 34); i++) { const h = k => hash2(i, k, 23 + near), x = mod(h(1) * 1400 + S.X * S.dir * (near ? 2.6 : 1.2 + h(2)), 1400) - 400, y = near ? 120 + 260 * h(3) : 60 + 280 * h(3) ** 0.7; g.globalAlpha = (0.25 + 0.45 * h(4)) * v; g.fillStyle = h(5) > 0.6 ? P[4] : h(5) > 0.3 ? '#ffffff' : P[3]; g.fillRect(Math.round(x), Math.round(y + (S.y || 0)), Math.round((30 + 110 * h(6)) * v), near && h(7) > 0.6 ? 2 : 1); } g.globalAlpha = 1;
  }
  // the front of the mist: thick in the middle, all holes at both sides
  let MF = null; function mist(q, x, w) {
    if (!MF) { const c = MF = cv(w * 2, 500), g = c.getContext('2d'), C = ['#b4a4cc', '#9c8cb8', '#8474a4', '#6c5c8c'], n = (X, Y) => { const a = Math.floor(X), b = Math.floor(Y), f = smooth(X - a), k = smooth(Y - b); return lerp(lerp(hash2(a, b, 77), hash2(a + 1, b, 77), f), lerp(hash2(a, b + 1, 77), hash2(a + 1, b + 1, 77), f), k); }, fb = (X, Y) => n(X / 46, Y / 22) * 0.55 + n(X / 19 + 9, Y / 10) * 0.3 + n(X / 8, Y / 5 + 5) * 0.15;
      for (let y = 0; y < 500; y++) for (let X = 0; X < w * 2; X++) { const k = 1 - Math.abs(X - w) / w, v = fb(X, y), b = bayer(X, y); if (b > k * 2.6 - 0.5 + (v - 0.5) * 1.8) continue; const l = (fb(X, y - 4) - v) * 5 + (0.5 - v) * 3; g.fillStyle = C[clamp(Math.floor(1.6 + l + (b - 0.5) * 0.9), 0, 3)]; g.fillRect(X, y, 1, 1); } }
    q.drawImage(MF, Math.round(x - w), -80);
  }
  function draw(g, S) {
    g.imageSmoothingEnabled = false; const b = S.b && S.bx > L0, B = S.dir > 0 ? [L0, S.bx, S.bx, L1] : [S.bx, L1, L0, S.bx]; if (!b) field(g, S.a, S, L0, L1); else { field(g, S.b, S, Math.max(L0, B[0]), Math.min(L1, B[1])); field(g, S.a, S, Math.max(L0, B[2]), Math.min(L1, B[3])); if (S.wall === 'door' || S.wall === 'pane' || S.wall === 'tree') { const c = wall(S.wall, S.hit ? 1 : 0); Lens.chunky(q => q.drawImage(c, Math.round(S.bx - c.width / 2), -40)); } }
  }
  function front(g, S) {
    Lens.chunky(q => { const id = S.b && S.bx > 256 === S.dir > 0 ? S.b : S.a; if (!S.y) { things(q, id, S, 1); streaks(q, id, S, 1); } if (S.b && S.wall === 'mist') mist(q, S.bx, 190); if (id === 'mistpine') { const v = 0.35; for (let i = 0; i < 6; i++) { const h = k => hash2(i, k, 41), x = mod(h(1) * 1500 + S.X * S.dir * (0.9 + 0.5 * h(2)), 1500) - 430; mist2(q, x, 250 + 90 * h(3), 130 + 60 * h(4), 22 + 12 * h(5), v); } } });
  }
  function mist2(q, x, y, w, h, k) { for (let i = -w; i < w; i += 2) for (let j = -h; j < h; j += 2) { const r = (i / w) ** 2 + (j / h) ** 2; if (r > 1 || bayer((i + w) >> 1, (j + 99) >> 1) > (1 - r) * k * 1.7) continue; q.fillStyle = j < 0 ? '#a090b8' : '#8474a0'; q.fillRect(Math.round(x + i), Math.round(y + j), 2, 2); } }

  if (typeof View !== 'undefined') {
    const cur = () => { const F = typeof View !== 'undefined' && App.screen === 'fight' && View.F, S = F && F.nobSky; return S && S.place ? S.place : null; };
    const d0 = Stage.draw; Stage.draw = function (g) { const P = cur(); if (!P || P.y) d0.call(this, g); if (!P) return; draw(g, P); this.shrOff = true; };
    const f0 = Stage.drawFront; Stage.drawFront = function (g) { const P = cur(); if (!P) return f0.call(this, g); if (P.y) f0.call(this, g); this.shrOff = false; front(g, P); };
  }
  return { ready, next, wide, sp, draw, front, GLASS, oak, PAL };
})();
