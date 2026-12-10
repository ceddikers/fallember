'use strict';
// THE EMBER SMITH's effects and sounds (plan 25 section 2.1): the iron's heat in every spark, the shoes and rivets
// that fly, the spark fountain, the flame along the floor, the casting, the blade's line and seam, the slag wave,
// Masterwork's camera, dark and slow motion, the crack of white iron under water or frost, and the door kicked open
// at half health. Pixel effects in the sprite library's way: whole pixels, short hand-picked ramps, see-through only in
// quarter steps, noise from hashes (never Math.random), and fire as one body (skBlaze).
const esPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
const esQ = (q, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; };
const ES_TONE = [['#f2f2f6', '#a0a0ac', '#6c6c78', '#2a2a32'], ['#fff0d8', '#ffc078', '#f05a1c', '#901e08'], ['#ffffff', '#fff8ec', '#ffe6ae', '#ffae48']];
const ES_HOT = ['#ffffff', '#fff0c0', '#ffd070', '#f47a1c', '#b83208', '#4a1004'];
const ES_LIGHT = [[200, 200, 220], [255, 120, 50], [255, 232, 190]];
const esTone = h => ES_TONE[clamp(h | 0, 0, 2)];
// where a point of him (pick(G, p) in his body frame) is on the stage at fight time T of his action
function esAt(a, T, pick) {
  const u = a.actor, td = View.dispTime ? View.dispTime(a, T) : T, p = Object.assign({}, poseAt(actionKeys(a), ES_POSES, 'idle', td));
  const st = View.strikeAt(a), dir = View.dirOf(u), x = Math.round(lerp(u.x, st.x, p.adv || 0)), y = Math.round(lerp(u.y, st.y, p.adv || 0));
  if (p.awo >= 0.5) p.ax = (lerp(u.x + dir * p.ax, st.x + dir * p.axs, clamp(p.aw, 0, 1)) - x) / dir;
  const G = esRig(p), s = p.fl > 0.5 ? -1 : 1, q = pick(G, p);
  return { x: x + s * q.x, y: y + q.y };
}
const esHitAt = (tv, u, dir, up) => ({ x: tv.x - dir * 4, y: u.y - (up == null ? 24 : up) });

// ---------------------------------------------------------------- the kinds
// a flat burst the colour of the iron: a wide low flash with short rays along the floor and up
FX_KINDS.esFlat = (q, e, u, dt) => {
  const T = esTone(e.heat), k = clamp(dt / e.life, 0, 1), R = e.r * (0.35 + 0.65 * easeOut(Math.min(1, dt / 0.08)));
  for (let x = -Math.ceil(R); x <= R; x++) {
    const w = 1 - Math.abs(x) / R, hgt = Math.round((2 + w * w * (e.h || 8)) * (1 - k));
    for (let y = -hgt; y <= Math.ceil(hgt * 0.35); y++) {
      const d = Math.abs(y) / Math.max(1, hgt) + (1 - w) * 0.6;
      if (hash2(x + 99, y, e.seed + Math.floor(dt * 20)) < d * 0.8 + k * 0.4) continue;
      esQ(q, (1 - k) * (d < 0.4 ? 1 : 0.75)); esPx(q, e.x + x, e.y + y, d < 0.3 && k < 0.4 ? T[0] : d < 0.6 ? T[1] : T[2]);
    }
  }
  // rays: thin lines out along the floor and a few up, eaten from the inside as it fades
  for (let i = 0; i < 8; i++) {
    const ang = i < 4 ? (i < 2 ? 0 : Math.PI) + (hash2(i, 1, e.seed) - 0.5) * 0.3 : -Math.PI * (0.15 + 0.7 * hash2(i, 2, e.seed)), L = e.r * (0.7 + 0.6 * hash2(i, 3, e.seed)) * easeOut(Math.min(1, dt / 0.1));
    for (let s = L * k; s < L; s++) { esQ(q, (1 - k) * 0.75); esPx(q, e.x + Math.cos(ang) * s, e.y + Math.sin(ang) * s * (i < 4 ? 0.3 : 1), s < L * 0.6 ? T[1] : T[2]); }
  }
  esQ(q, 1);
};
// a mark of heat on the floor under the one the next beat is for: an ember ring that tightens to the beat
FX_KINDS.esMark = (q, e, u, dt) => {
  const k = clamp(dt / e.life, 0, 1), r = lerp(e.r0, 6, easeIn(k)), T = esTone(e.heat || 1);
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * TAU + dt * 2, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r * 0.28;
    if (hash2(i, Math.floor(dt * 12), e.seed) < 0.25) continue;
    esQ(q, 0.5 + 0.5 * k); esPx(q, x, y, k > 0.75 ? T[0] : T[1]);
  }
  esQ(q, 1);
};
FX_FLOOR.add('esMark');
// a groove scored in the ground by the skidding anvil: glowing where the iron just was, going dark
FX_KINDS.esGroove = (q, e, u, dt) => {
  for (let i = 0; i < e.path.length; i++) {
    const [x, tt] = e.path[i], age = e.t0 + dt - tt;
    if (age < 0) continue;
    const k = age / 0.9;
    esQ(q, k < 1 ? 1 : 0.75); esPx(q, x, e.y, k < 0.15 ? '#fff4cc' : k < 0.4 ? '#f47a1c' : k < 1 ? '#901e08' : '#1c1816');
    if (i % 3 === 0) esPx(q, x, e.y + 1, '#16141a');
  }
  esQ(q, 1);
};
FX_FLOOR.add('esGroove');
// a horseshoe in flight: path(T) is where it is; it spins; a ring-shaped trail where it spun; flat and white once batted
FX_KINDS.esShoe = (q, e, u, dt) => {
  const T = e.t0 + dt;
  if (T > e.t1) {
    // landed: lying by them (bent, the batted one), cooling
    if (!e.land) return;
    const k = clamp((T - e.t1) / (e.life - (e.t1 - e.t0)), 0, 1), c = k < 0.3 ? e.tones[1] : k < 0.7 ? e.tones[2] : '#3e3e48';
    esQ(q, 1 - k * 0.5);
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.1 + 0.8 * i / 8), bend = e.bent && i > 4 ? (i - 4) * 0.6 : 0; esPx(q, e.land.x + Math.cos(a) * 3.5 + bend, e.land.y - Math.sin(a) * 1.4 + bend * 0.5, c); }
    esQ(q, 1); return;
  }
  for (let j = 5; j >= 0; j--) {
    const tj = T - j * 0.03; if (tj < e.t0) continue;
    const p = e.path(tj), flat = e.flatT != null && tj >= e.flatT, spin = (tj - e.t0) * (e.spin || 18), tones = flat ? ES_TONE[2] : e.tones;
    if (j) {
      esQ(q, (1 - j / 6) * 0.5);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; if (hash2(i, j, e.seed) < 0.4) continue; esPx(q, p.x + Math.cos(a) * 4, p.y + Math.sin(a) * (flat ? 1.5 : 4), tones[2]); }
      continue;
    }
    esQ(q, 1);
    if (flat) { for (let x = -5; x <= 5; x++) { esPx(q, p.x + x, p.y, Math.abs(x) < 3 ? tones[0] : tones[1]); if (Math.abs(x) < 4) esPx(q, p.x + x, p.y + 1, tones[2]); } }
    else for (let i = 0; i <= 10; i++) { const a = spin + Math.PI * (0.15 + 1.7 * i / 10); esPx(q, p.x + Math.cos(a) * 3.5, p.y + Math.sin(a) * 3.5, i === 0 || i === 10 ? tones[2] : tones[i % 3 === 0 ? 0 : 1]); }
  }
  esQ(q, 1);
};
// a rivet: a white dot and a straight streak behind it
FX_KINDS.esRivet = (q, e, u, dt) => {
  const T = e.t0 + dt; if (T > e.t1) return;
  const k = clamp((T - e.t0) / (e.t1 - e.t0), 0, 1), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k);
  const ux = e.x1 - e.x0, uy = e.y1 - e.y0, D = Math.hypot(ux, uy) || 1, L = Math.min(30, D * k);
  for (let s = 0; s < L; s++) { esQ(q, s < 6 ? 1 : s < 16 ? 0.75 : 0.5); esPx(q, x - ux / D * s, y - uy / D * s, s < 4 ? '#ffffff' : s < 12 ? '#ffe6ae' : '#ffae48'); }
  esQ(q, 1); esPx(q, x, y, '#ffffff'); esPx(q, x + 1, y, '#ffffff'); esPx(q, x, y - 1, '#fff8ec');
};
// the spark fountain: one bright sheet up out of the anvil, which then falls on each of them in turn (e.falls: [{x, y, L}])
FX_KINDS.esFountain = (q, e, u, dt) => {
  const T = e.t0 + dt, H = e.h, top = { x: e.x + (e.dir || -1) * 14, y: e.y - H };
  const col = age => age < 0.12 ? ES_HOT[0] : age < 0.3 ? ES_HOT[1] : age < 0.55 ? ES_HOT[2] : age < 0.8 ? ES_HOT[3] : ES_HOT[4];
  for (let i = 0; i < 160; i++) {
    const h = j => hash2(i, j, e.seed), born = e.t0 + h(1) * 0.42, s = (T - born) / 0.4;
    if (s < 0 || s > 1) continue;
    const x = lerp(e.x, top.x, s) + (h(2) - 0.5) * (6 + 30 * s), y = e.y - H * easeOut(s) + h(3) * 4;
    esQ(q, s < 0.7 ? 1 : 0.75); esPx(q, x, y, col(s * 0.5 + h(4) * 0.3));
    if (h(5) < 0.4) esPx(q, x, y + 1, ES_HOT[3]);
  }
  e.falls.forEach((f, fi) => {
    for (let i = 0; i < 110; i++) {
      const h = j => hash2(i, j + fi * 7, e.seed + 3), d = (h(1) - 0.5) * 0.2, s = (T - (f.L - 0.45 + d)) / 0.45;
      if (s < 0 || s > 1.25) continue;
      const ss = Math.min(1, s), x = lerp(top.x, f.x, ss) + (h(2) - 0.5) * 18 * ss, y = lerp(top.y, f.y, ss * ss) - Math.sin(ss * Math.PI) * 18 + (s > 1 ? (s - 1) * 40 : 0);
      esQ(q, s > 1 ? 0.5 : 1); esPx(q, x, y, col(0.2 + s * 0.6 + h(3) * 0.2));
    }
  });
  esQ(q, 1);
};
// flame out of the forge door and along the floor, one body: down from the door to the ground and on to front(T)
FX_KINDS.esFloorFire = (q, e, u, dt, t) => {
  const T = e.t0 + dt, xf = e.front(T), fade = T > e.t1 ? clamp(1 - (T - e.t1) / 0.4, 0, 1) : 1;
  if (fade <= 0) return;
  const x0 = Math.min(e.door.x, xf) - 10, x1 = Math.max(e.door.x, xf) + 10, y0 = e.door.y - 26, W = Math.round(x1 - x0), H = Math.round(e.y - y0 + 2), dir = Math.sign(xf - e.door.x) || -1;
  skBlaze(q, Math.round(x0), Math.round(y0), W, H, (x, y) => {
    const along = (x - e.door.x) * dir, reach = (xf - e.door.x) * dir;
    if (along < -4 || along > reach + 4) return 0;
    const k = clamp(along / 30, 0, 1), yc = lerp(e.door.y, e.y - 5, easeOut(k)), th = lerp(5, 7, k), d = Math.abs(y - yc) / th;
    const tip = clamp((reach - along) / 14, 0, 1);
    return d < 1 ? (1.25 - d * 0.6) * tip * fade : 0;
  }, { len: 16 * fade + 4, seed: e.seed, t, wind: -dir * 0.3 });
};
// a pool of molten iron round their feet: bright, spreading, dulling to grey; at e.tb it is broken apart
FX_KINDS.esPool = (q, e, u, dt) => {
  const T = e.t0 + dt, grow = easeOut(clamp(dt / 0.3, 0, 1)), cool = clamp((T - e.t0 - 0.3) / 0.9, 0, 1), broke = T >= e.tb;
  if (broke && T > e.tb + 0.5) return;
  const rx = Math.max(1, e.rx * grow), ry = rx * 0.32;
  for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) {
    const d = (x * x) / (rx * rx) + (y * y) / (ry * ry), wob = 0.85 + 0.25 * hash2(x >> 1, y, e.seed); if (d > wob) continue;
    if (broke && hash2(x, y, e.seed + 5) < (T - e.tb) / 0.5 * 1.2) continue;
    const c = cool < 0.3 ? (d < 0.4 ? '#ffffff' : d < 0.7 ? '#ffe6ae' : '#f47a1c') : cool < 0.6 ? (d < 0.5 ? '#ffae48' : '#b83208') : cool < 0.95 ? (d < 0.6 ? '#6a4a40' : '#4c4c5a') : (hash2(x, y, 3) < 0.2 ? '#80808e' : '#4c4c5a');
    esQ(q, 1); esPx(q, e.x + x, e.y + y, c);
  }
  // set: a rim of grey iron up over their feet
  if (cool > 0.4 && !broke) for (let x = -6; x <= 6; x++) { const hh = Math.round(3 * (1 - Math.abs(x) / 7)); for (let y = 1; y <= hh; y++) esPx(q, e.x + x, e.y - y, y === hh ? '#80808e' : '#4c4c5a'); }
  esQ(q, 1);
};
FX_FLOOR.add('esPool');
// the stream poured from the ladle: a bright rope from the lip to the ground
FX_KINDS.esStream = (q, e, u, dt) => {
  const T = e.t0 + dt; if (T > e.t1) return;
  const a = e.from(T), n = Math.ceil(Math.hypot(e.x - a.x, e.y - a.y));
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = lerp(a.x, e.x, k) + Math.sin(k * 3 + dt * 20) * 0.6 * k, y = lerp(a.y, e.y, k * k * 0.3 + k * 0.7);
    esQ(q, 1); esPx(q, x, y, i % 4 === 0 ? '#ffffff' : '#ffe6ae'); if (k > 0.2) esPx(q, x + 1, y, '#ffae48');
  }
  esQ(q, 1);
};
// steam: one soft body that billows up and thins (the hammer quenched, the iron cracked)
FX_KINDS.esSteam = (q, e, u, dt) => {
  const k = clamp(dt / e.life, 0, 1);
  for (let i = 0; i < (e.n || 12); i++) {
    const h = j => hash2(i, j, e.seed), rise = (6 + h(1) * (e.h || 30)) * easeOut(k), sp = (h(2) - 0.5) * (e.w || 20) * easeOut(k);
    const r = (3 + h(3) * 5) * (0.6 + k * 1.5) * (e.s || 1), x = e.x + sp + (h(4) - 0.5) * 6, y = e.y - rise;
    esQ(q, (1 - k) * (0.75 - h(5) * 0.25)); q.fillStyle = k < 0.2 ? '#ffffff' : h(6) < 0.5 ? '#e6e2da' : '#b8b2a8';
    q.beginPath(); q.ellipse(Math.round(x), Math.round(y), r, r * 0.8, 0, 0, TAU); q.fill();
  }
  q.globalAlpha = 1;
};
// their weapon too hot to hold: a red glow at the hand and thin smoke curling off it
FX_KINDS.esHot = (q, e, u, dt) => {
  const v = View.of(e.unit); if (!v || e.unit.down) return;
  const k = clamp(dt / e.life, 0, 1), x = v.x + 7, y = e.unit.y - 22;
  esQ(q, (1 - k) * 0.75);
  for (let i = 0; i < 5; i++) esPx(q, x + (i % 3) - 1, y - (i >> 1), k < 0.4 ? '#ffae48' : '#da481a');
  for (let i = 0; i < 10; i++) { const h = j => hash2(i, j, e.seed), s = (dt * 0.8 + h(1)) % 1, sx = x + Math.sin(s * 6 + h(2) * 6) * 2 * s; esQ(q, (1 - s) * 0.5 * (1 - k)); esPx(q, sx, y - 2 - s * 18, s < 0.3 ? '#8a8690' : '#4a4652'); }
  esQ(q, 1);
};
// a line where a blade cut: white, then gold, then dull red, hanging, broken from its ends inward
FX_KINDS.esLine = (q, e, u, dt) => {
  const k = clamp(dt / e.life, 0, 1), n = Math.ceil(Math.hypot(e.x1 - e.x0, e.y1 - e.y0)), grow = clamp(dt / (e.grow || 0.05), 0, 1);
  for (let i = 0; i <= n * grow; i++) {
    const f = i / n; if (Math.min(f, 1 - f) * 2 < k * 0.9) continue;
    const x = lerp(e.x0, e.x1, f), y = lerp(e.y0, e.y1, f), c = k < 0.25 ? '#ffffff' : k < 0.5 ? '#fff0c0' : k < 0.75 ? '#ffae48' : '#b83208';
    esQ(q, 1); esPx(q, x, y, c);
    if (k < 0.5 && (e.w || 1) > 1) { esQ(q, 0.5); esPx(q, x, y - 1, '#ffe6ae'); esPx(q, x, y + 1, '#ffe6ae'); }
  }
  esQ(q, 1);
};
// a molten seam along the ground from x0 to x1, glowing, then bursting upward as one body at e.tb at x1
FX_KINDS.esSeam = (q, e, u, dt, t) => {
  const T = e.t0 + dt, run = clamp(dt / 0.3, 0, 1), dir = Math.sign(e.x1 - e.x0) || -1, n = Math.abs(e.x1 - e.x0);
  const k = T > e.tb ? clamp((T - e.tb) / 0.9, 0, 1) : 0, open = clamp(dt / 0.5, 0, 1);
  // the split: a jagged crack in the floor, its lips dark, molten inside, widening toward them
  for (let i = 0; i <= n * run; i++) {
    const x = e.x0 + dir * i, f = i / Math.max(1, n), jag = Math.round((hash2(i >> 2, 1, e.seed) - 0.5) * 3), w = Math.round((1 + 2 * f) * open);
    const flick = hash2(i, Math.floor(dt * 12), e.seed);
    for (let y = -w; y <= w; y++) {
      const d = Math.abs(y) / Math.max(1, w), c = d >= 0.99 && w > 0 ? '#1a0e0c' : d < 0.4 ? (flick < 0.3 ? '#ffffff' : '#ffe6ae') : d < 0.75 ? '#ffae48' : '#da481a';
      esQ(q, 1 - k * 0.75); esPx(q, x, e.y + jag + y * 0.5, c);
    }
    if (hash2(i, 2, e.seed) < 0.08 && open > 0.5) { esQ(q, (1 - k) * 0.75); esPx(q, x, e.y + jag - w - 1, '#3a2620'); }          // (thrown-up grit on the lips)
  }
  esQ(q, 1);
  // the burst: one tall body of fire up out of the end of the seam, through them
  if (T >= e.tb && T < e.tb + 0.9) {
    const W = 64, H = 104, kk = (T - e.tb) / 0.9, rise = easeOut(Math.min(1, kk * 3.5));
    skBlaze(q, Math.round(e.x1 - W / 2), Math.round(e.y - H), W, H + 3, (x, y) => {
      const up = (e.y - y) / (H * (0.35 + 0.65 * rise)); if (up < 0 || up > 1) return 0;
      const dx = (x - e.x1) / ((11 + 8 * kk) * (1 - 0.55 * up) + 2), wisp = Math.sin(y * 0.21 + kk * 9) * 0.25 * up;
      return Math.max(0, (1.3 - (dx + wisp) * (dx + wisp)) * Math.pow(1 - up, 0.7) * 1.25) * (1 - kk * kk);
    }, { len: 22, seed: e.seed, t, wind: 0 });
  }
};
// the slag wave: a slow heavy roll of molten slag; its crest bright, the body behind cooling to black crust with cracks
// of red. front(T) is where the crest is; it rolls from x0.
FX_KINDS.esSlag = (q, e, u, dt) => {
  // (the coordinator's pass) a real mass, drawn as a height field over the floor: each row of floor from the farthest of
  // them to the nearest gets its surface (one pixel, lit by how it slopes) and, on the nearest row, its face down to the
  // floor. The crest is a rolling hump, bowed (the middle leads), bright on its face; behind it the body dulls to
  // orange, then black crust with red cracks, which cools further once the wave has passed. front(T): the crest's x.
  const T = e.t0 + dt, xf = e.front(T), dir = e.dir, settle = T > e.t1 ? clamp((T - e.t1) / 1.0, 0, 1) : 0;
  const fade = clamp((e.life - dt) / 0.8, 0, 1), n = Math.round((xf - e.x0) * dir);
  if (n <= 0 || fade <= 0) return;
  const yA = Math.round(e.yA), yB = Math.round(e.yB), mid = (yA + yB) / 2, half = Math.max(4, (yB - yA) / 2);
  const ht = (i, yy) => {
    const nf = n - Math.round(Math.pow(Math.abs(yy - mid) / half, 2) * 10 + hash2(yy >> 1, 3, e.seed) * 3);   // (this row's front)
    const back = nf - i; if (back < 0) return 0;
    const ck = (back < 4 ? 0.6 + 0.4 * back / 4 : clamp(1 - (back - 4) / 22, 0, 1)) * (1 - settle);
    const lump = hash2(i >> 2, yy >> 2, e.seed) * 1.6;
    return 1.5 + lump + 15 * Math.pow(ck, 1.4) + Math.sin(i * 0.3 - dt * 6 + yy * 0.5) * 1.2 * ck;
  };
  for (let yy = yA; yy <= yB; yy++) {
    for (let i = 0; i <= n; i++) {
      const sp = easeOut(clamp(i / 70, 0, 1)), wob = (hash2(i >> 2, yy, e.seed + 5) - 0.5) * 3;
      const lo = lerp(e.y0 - 2, yA, sp) + wob, hi = lerp(e.y0 + 2, yB, sp) - wob;
      if (yy < lo || yy > hi) continue;
      const h = ht(i, yy); if (h <= 0) continue;
      const x = e.x0 + dir * i, hn = i < n ? ht(i + 1, yy) : 0, edge = yy >= hi - 1, back = n - i;
      const slope = h - hn, top = Math.round(yy - h), bot = edge ? yy : Math.round(yy - Math.min(h, Math.max(hn, h - 2)));
      const hot = h > 8, hs = hash2(i, yy, e.seed), cool = settle > hs * 0.9;
      for (let y = top; y <= bot; y++) {
        const f = (y - top) / Math.max(1, yy - top);          // (0 at the top of the face, 1 at the floor)
        let c;
        if (y === top) c = hot && !cool ? (slope > 0.6 && h > 13 ? '#ffffff' : slope > 0 ? '#fff0c0' : hs < 0.5 ? '#ffae48' : '#f47a1c')
          : back < 50 && !cool ? (hs < 0.45 ? '#f47a1c' : hs < 0.8 ? '#b83208' : '#5a2418')
            : (hash2(i >> 1, yy, e.seed + 3) < 0.07 && hash2(i, Math.floor(dt * 5) + yy, e.seed) < 0.6 * (1 - settle * 0.6) ? '#da481a' : hs < 0.4 ? '#3a3034' : '#221c22');
        else if (hot && !cool) c = f < 0.25 ? '#ffe6ae' : f < 0.55 ? '#ffae48' : f < 0.8 ? '#da481a' : '#5a2418';
        else c = back < 50 && !cool ? (f < 0.5 ? '#901e08' : '#3a1410') : '#16121a';
        esQ(q, fade); esPx(q, x, y, c);
      }
      if (hot && slope > 0.6 && !cool && hash2(i, yy, Math.floor(dt * 10)) < 0.05) { esQ(q, fade * 0.75); esPx(q, x + dir * 2, top - 2 - hs * 6, '#ffe6ae'); }   // (spatter)
    }
  }
  esQ(q, 1);
};
// a broad swept crescent round pivot (cx, cy) from angle a0 to a1 (radians, the short way), inner radius r0 to outer
// r1: white at the edge the blade led with, cooling from its trailing end
FX_KINDS.esArc = (q, e, u, dt) => {
  const k = clamp(dt / e.life, 0, 1), grow = clamp(dt / (e.grow || 0.06), 0, 1), D = e.a1 - e.a0;
  for (let r = Math.floor(e.r0); r <= e.r1; r++) {
    const rr = (r - e.r0) / Math.max(1, e.r1 - e.r0), steps = Math.ceil(Math.abs(D) * r * 1.2);
    for (let i = 0; i <= steps * grow; i++) {
      const f = i / steps, tail = f < k * 1.1;                          // (the trailing end burns out first)
      if (tail) continue;
      const thick = Math.sin(Math.min(1, f * 1.15) * Math.PI) * (0.55 + 0.45 * f);   // (thickest late in the sweep)
      if (1 - rr > thick + 0.1) continue;
      const a = e.a0 + D * f, x = e.cx + Math.cos(a) * r, y = e.cy + Math.sin(a) * r;
      const lead = rr > 0.82 ? 0 : rr > 0.55 ? 1 : rr > 0.3 ? 2 : 3;
      const c = [k < 0.35 ? '#ffffff' : '#ffe6ae', k < 0.4 ? '#fff0c0' : '#ffae48', '#ffae48', '#da481a'][lead];
      esQ(q, lead === 3 ? 0.5 : 1); esPx(q, x, y, c);
    }
  }
  esQ(q, 1);
};
// Masterwork's cut: a broad line through the row, reaching each of them on their beat (pts[j].L), white then
// cooling, a shimmer of heat over it, and a red afterglow band that hangs after
FX_KINDS.esCut = (q, e, u, dt) => {
  const T = e.t0 + dt, P = e.pts, at = (th, r) => ({ x: e.cx + Math.cos(th) * r, y: e.cy + Math.sin(th) * r * e.ry });
  for (let j = 0; j + 1 < P.length; j++) {
    const A = P[j], B = P[j + 1], g = clamp((T - (B.L - 0.07)) / 0.07, 0, 1); if (g <= 0) continue;
    const age = T - B.L, p0 = at(A.th, A.r), p1 = at(B.th, B.r), n = Math.ceil(Math.hypot(p1.x - p0.x, p1.y - p0.y) * 1.3) + 2;
    const hw = age < 0 ? 7 : Math.max(1.5, 7 - age * 6), hot = age < 0.25 ? 0 : age < 0.6 ? 1 : age < 1.0 ? 2 : 3, fadeA = clamp((e.end - T) / 0.5, 0, 1);
    for (let i = 0; i <= n * g; i++) {
      const f = i / n, { x, y } = at(lerp(A.th, B.th, f), lerp(A.r, B.r, f));
      for (let o = -Math.ceil(hw); o <= Math.ceil(hw); o++) {
        const d = Math.abs(o) / (hw + 0.5);
        const c = hot === 0 ? (d < 0.45 ? '#ffffff' : d < 0.75 ? '#fff0c0' : '#ffae48') : hot === 1 ? (d < 0.4 ? '#fff0c0' : d < 0.7 ? '#ffae48' : '#da481a')
          : hot === 2 ? (d < 0.5 ? '#f47a1c' : '#901e08') : (d < 0.5 ? '#b83208' : '#5a1a10');
        esQ(q, fadeA * (d > 0.8 ? 0.5 : 1)); esPx(q, x, y + o * 0.6, c);
      }
      // heat shimmer: a wavering thin veil above the line while it is hot
      if (hot < 2) { const w = Math.sin(x * 0.25 + dt * 18) * 1.5, h = 3 + hash2(Math.floor(x), 1, e.seed) * 7;
        if (hash2(Math.floor(x), Math.floor(dt * 20), e.seed) < 0.35) { esQ(q, fadeA * 0.25); esPx(q, x + w, y - hw - h, '#ffe6ae'); } }
    }
  }
  esQ(q, 1);
};
// Masterwork's ring: a flat band of heat along the floor from the anvil to them
FX_KINDS.esBand = (q, e, u, dt) => {
  const T = e.t0 + dt, k = clamp((T - e.t0) / (e.t1 - e.t0), 0, 1), x = lerp(e.x0, e.x1, easeIn(k)), fade = T > e.t1 ? clamp(1 - (T - e.t1) / 0.3, 0, 1) : 1;
  if (fade <= 0) return;
  for (let s = -12; s <= 12; s++) {
    const w = 1 - Math.abs(s) / 13;
    for (let y = -6; y <= 6; y++) {
      const d = Math.abs(y) / (6 * w + 0.5); if (d > 1 || hash2(s, y, e.seed + Math.floor(dt * 15)) < d * 0.6) continue;
      esQ(q, fade * (d < 0.4 ? 1 : 0.5)); esPx(q, x + s, e.y + y * 0.4 - (d < 0.3 ? 0 : 1), d < 0.3 ? '#ffffff' : d < 0.6 ? '#ffe6ae' : '#f47a1c');
    }
  }
  for (let i = 0, n = Math.abs(x - e.x0); i < n; i++) { esQ(q, fade * 0.5 * (i / n)); esPx(q, lerp(e.x0, x, i / n), e.y, '#f47a1c'); }
  esQ(q, 1);
};
FX_FLOOR.add('esBand');
FX_FLOOR.add('esSlag');          // (under them: they stand in it as it rolls through)
// ash falling across the stage after Masterwork
FX_KINDS.esAshFall = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), s = dt - h(1) * 0.8; if (s < 0) continue;
    const y = e.y0 + s * (14 + 10 * h(2)), x = e.x0 + h(3) * e.w + Math.sin(s * 2 + h(4) * 6) * 4;
    if (y > e.floor) continue;
    esQ(q, clamp(1 - dt / e.life, 0, 1) * 0.75); esPx(q, x, y, h(5) < 0.3 ? '#aca28c' : '#6a6258'); if (h(6) < 0.4) esPx(q, x + 1, y, '#4c4640');
  }
  esQ(q, 1);
};
// the bent blade thrown off: a bar turning on an arc, landing, lying, fading
FX_KINDS.esThrown = (q, e, u, dt) => {
  const k = clamp(dt / e.fly, 0, 1), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) - Math.sin(k * Math.PI) * e.arc, ang = k < 1 ? dt * e.spin : e.rest, L = e.len;
  esQ(q, clamp(1 - (dt - e.fly - 0.6) / 0.5, 0, 1));
  for (let s = -L / 2; s <= L / 2; s++) { const bend = s > L * 0.1 ? (s - L * 0.1) * 0.25 : 0; esPx(q, x + Math.cos(ang) * s - Math.sin(ang) * bend, y + Math.sin(ang) * s + Math.cos(ang) * bend, Math.abs(s) < 2 ? '#22170f' : k < 0.5 ? '#a0a0ac' : '#6c6c78'); }
  esQ(q, 1);
};
// a blade crumbling: flakes falling from along it
FX_KINDS.esCrumble = (q, e, u, dt) => {
  for (let i = 0; i < 60; i++) {
    const h = j => hash2(i, j, e.seed), f = h(1), s = dt - f * 0.4; if (s < 0) continue;
    const x = lerp(e.x0, e.x1, f) + (h(2) - 0.5) * 3 + s * (h(3) - 0.5) * 20, y = lerp(e.y0, e.y1, f) + s * s * 90;
    if (y > e.floor) continue;
    esQ(q, clamp(1 - s, 0, 1)); esPx(q, x, y, h(4) < 0.3 ? '#a0a0ac' : h(4) < 0.7 ? '#6c6c78' : '#3e3e48');
  }
  esQ(q, 1);
};

// ---------------------------------------------------------------- the moves
const ES_ANVIL = G => G.anvilFace, ES_HEAD = G => G.ham, ES_TONGS = G => G.tongs || G.handL;
ART.smith.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return;
  const U = a.actor, id = a.id, fy = U.y, heat = U.esNumHeat != null ? U.esNumHeat : esHeat(U), H = esTone(heat), light = o => { if (V.lights) V.lights.push(o); };
  const live = i => !(a.done && i >= a.bi), at = (T, f) => esAt(a, T, f), lightOf = h => ES_LIGHT[clamp(h, 0, 2)];
  // a blow of the hammer on the anvil: a clear ring, sparks of the iron's colour
  const tap = (T, key, big) => {
    if (!due(key, T)) return;
    const p = at(T, ES_ANVIL);
    Sfx.play(big ? 'esAnvilHit' : 'esTap', T - t, { heat });
    Fx.sparks({ x: p.x, y: p.y - 1, dx: -dir * 0.3, dy: -1, n: big ? 10 : 4, speed: big ? 130 : 80, life: big ? 0.4 : 0.25, t0: T, tones: [H[0], H[1], H[2]] });
    Fx.star({ x: p.x, y: p.y - 1, t0: T, size: big ? 5 : 3 });
    light({ x: p.x, y: p.y - 3, r: big ? 34 : 18, col: lightOf(heat), a: big ? 0.35 : 0.2, t0: T, life: 0.12 });
  };
  const hitOn = (L, tv, tu, size, o = {}) => {
    const c = esHitAt(tv, tu, dir, o.up);
    Fx.star({ x: c.x, y: c.y, t0: L, size });
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: o.dy == null ? -0.4 : o.dy, n: 4 + size, speed: 100 + 10 * size, t0: L, tones: [H[0], H[1], H[2]] });
    V.shake = { t0: L, amp: 1 + size * 0.45, dir: o.down ? 0 : dir, down: !!o.down, len: 0.1 + size * 0.02 };
    light({ x: c.x, y: c.y, r: 20 + 4 * size, col: lightOf(heat), a: 0.3, t0: L, life: 0.14 });
    Sfx.play(o.sfx || 'esHit', L - t, { big: size > 6, heat });
  };
  // the row's beats: a ring of heat tightening on the floor under the one each is for, with a sound
  const cue = (b, i, ahead) => {
    const tv = V.of(b.tgt || a.target); if (!tv) return;
    const c0 = b.L - ahead;
    if (due('cue' + i, c0)) { Fx.kind('esMark', { x: tv.x, y: (b.tgt || a.target).y + 1, r0: 24, t0: c0, life: ahead, heat: Math.max(1, heat), seed: 70 + i }); Sfx.play('esCue', c0 - t); }
  };
  const setDown = (T, f) => { if (!due('set', T)) return; const p = at(T, f || (G => G.anvil)); Sfx.play('esAnvilSet', T - t); Fx.dust({ x: p.x, y: fy, dir: -dir, n: 4, t0: T }); Fx.dust({ x: p.x, y: fy, dir, n: 4, t0: T }); V.shake = { t0: T, amp: 1.5, down: true, len: 0.12 }; };
  const doorGlow = (T, r = 44) => { if (!due('door', T)) return; const p = at(T, G => G.door); Sfx.play('esDoor', T - t); light({ x: p.x, y: p.y, r, col: [255, 150, 70], a: 0.4, t0: T, life: 0.5 }); };

  if (id === 'esRhythm') setDown(a.t0 + 0.68);
  if (id === 'esKick') {
    setDown(a.t0 + 0.6);
    const b = a.blows[0];
    if (b && due('skid', b.L - 0.45)) {
      // the skid: the anvil's path, a groove left behind it, sparks off its foot
      const T0 = b.L - 0.45, path = [];
      let px = null;
      for (let k = 0; k <= 24; k++) {
        const T = T0 + 0.45 * k / 24, x = Math.round(at(T, G => G.anvil).x);
        if (px == null) path.push([x, T]); else for (let j = 1; j <= Math.abs(x - px); j++) path.push([px + Math.sign(x - px) * j, T]);
        px = x;
      }
      Fx.kind('esGroove', { path, y: fy, t0: T0, life: 2.6 });
      Sfx.play('esSkid', T0 - t);
      for (let k = 0; k < 6; k++) { const T = T0 + 0.07 * k, p = at(T, G => G.anvil); Fx.sparks({ x: p.x - dir * 8, y: fy - 1, dx: -dir, dy: -0.6, n: 4, speed: 90, life: 0.25, t0: T, tones: ['#ffffff', '#ffd070', '#f47a1c'] }); }
    }
  }
  if (id === 'esShoes') doorGlow(a.t0 + 0.2);
  if (id === 'esRivet') doorGlow(a.t0 + 0.2, 30);
  if (id === 'esSparks' && a.blows[0]) {
    const T0 = a.blows[0].L - 0.62;
    setDown(a.t0 + 0.34);
    if (due('strike', T0)) {
      const p = at(T0, ES_ANVIL), falls = a.blows.map(b => ({ x: V.of(b.tgt || a.target).x, y: (b.tgt || a.target).y - 30, L: b.L }));
      Sfx.play('esAnvilHit', T0 - t, { heat: 2 }); Sfx.play('esFountain', T0 + 0.05 - t);
      Fx.kind('esFountain', { x: p.x, y: p.y - 2, h: 96, dir, t0: T0, life: a.blows[a.blows.length - 1].L - T0 + 0.4, falls, seed: 91 });
      Fx.kind('esFlat', { x: p.x, y: p.y, r: 22, h: 10, heat: 2, t0: T0, life: 0.3, seed: 92 });
      Fx.ring({ x: p.x, y: fy + 1, r0: 4, r1: 36, ry: 0.28, t0: T0, life: 0.34, tones: ES_TONE[2] });
      V.shake = { t0: T0, amp: 3, down: true, len: 0.18 };
      light({ x: p.x, y: p.y - 40, r: 110, col: [255, 220, 160], a: 0.5, t0: T0, life: 1.7 });
    }
    a.blows.forEach((b, i) => cue(b, i, 0.8));
  }
  if (id === 'esBellows') {
    [0.45, 0.75, 1.05].forEach((T, k) => {
      if (!due('st' + k, a.t0 + T)) return;
      const p = at(a.t0 + T, G => ({ x: G.sx + G.fs * G.p.blx, y: -6 })), d = at(a.t0 + T, G => G.door);
      Sfx.play('esBellows', a.t0 + T - t, { k });
      Fx.dust({ x: p.x, y: fy, dir: -dir, n: 3, t0: a.t0 + T });
      light({ x: d.x, y: d.y, r: 40 + 10 * k, col: [255, 140, 60], a: 0.3 + 0.08 * k, t0: a.t0 + T, life: 0.2 });
      Fx.sparks({ x: d.x, y: d.y - 4, dx: dir * 0.2, dy: -1, n: 3 + 2 * k, speed: 70, life: 0.4, t0: a.t0 + T, tones: ES_HOT });
    });
    const bl = a.blows[a.blows.length - 1];
    if (bl && due('flame', a.t0 + 1.5)) {
      const T0 = a.t0 + 1.5, door = at(T0, G => G.door), hits = a.blows.map(b => ({ x: V.of(b.tgt || a.target).x, L: b.L }));
      const front = T => { if (T <= T0) return door.x; let px = door.x, pt = T0; for (const h of hits) { if (T <= h.L) return lerp(px, h.x, (T - pt) / (h.L - pt)); px = h.x; pt = h.L; } return px; };
      Fx.kind('esFloorFire', { door: { x: door.x, y: door.y }, y: fy, front, t0: T0, t1: bl.L + 0.15, life: bl.L - T0 + 0.6, seed: 33 });
      Sfx.play('esRoar', T0 - t, { dur: bl.L - T0 + 0.4 });
      light({ x: lerp(door.x, hits[hits.length - 1].x, 0.5), y: fy - 14, r: 120, col: [255, 140, 60], a: 0.45, t0: T0, life: bl.L - T0 + 0.4 });
    }
    a.blows.forEach((b, i) => cue(b, i, 0.8));
  }
  if (id === 'esCast') {
    doorGlow(a.t0 + 0.6);
    const b = a.blows[0], b2 = a.blows[1];
    if (b && due('pour', b.L - 0.25)) {
      const tv = V.of(a.target), T0 = b.L - 0.25;
      Fx.kind('esStream', { from: T => at(T, G => (G.ladle ? castAt(G.ladle, G.p.la)(3) : G.handL)), x: tv.x, y: fy, t0: T0, t1: b.L + 0.05, life: 0.4 });
      Fx.kind('esPool', { x: tv.x, y: fy + 1, rx: 14, t0: b.L - 0.08, tb: b2 ? b2.L : b.L + 1, life: (b2 ? b2.L : b.L + 1) - b.L + 0.6, seed: 44 });
      Sfx.play('esPour', T0 - t);
      light({ x: tv.x, y: fy - 4, r: 40, col: [255, 200, 120], a: 0.4, t0: b.L - 0.08, life: 0.7 });
    }
  }
  if (id === 'esTongs') {
    const b = a.blows[0];
    if (b && due('held', b.L + 0.6)) {
      const T = b.L + 0.6, p = at(T, G => G.door);
      Sfx.play('esFlare', T - t);
      Fx.kind('flare', { x: p.x, y: p.y, r: 16, ang: 0, life: 0.2, t0: T });
      Fx.sparks({ x: p.x, y: p.y, dx: dir * 0.3, dy: -1, n: 10, speed: 90, life: 0.4, t0: T, tones: ES_HOT });
      light({ x: p.x, y: p.y, r: 54, col: [255, 140, 60], a: 0.5, t0: T, life: 0.35 });
    }
  }
  if (id === 'esTemper') {
    if (due('dip', a.t0 + 0.7)) { const p = at(a.t0 + 0.7, ES_HEAD); Sfx.play('esQuench', a.t0 + 0.7 - t); Fx.kind('esSteam', { x: p.x, y: p.y, t0: a.t0 + 0.7, life: 1.3, n: 16, h: 70, w: 50, s: 1.6, seed: 61 }); Fx.kind('esSteam', { x: av.x, y: fy - 30, t0: a.t0 + 0.82, life: 1.1, n: 12, h: 40, w: 40, s: 1.5, seed: 62 }); }
    if (due('plate', a.t0 + 1.35)) {
      const T = a.t0 + 1.35, p = at(T, G => G.plate);
      Sfx.play('esPlate', T - t); Fx.star({ x: p.x, y: p.y, t0: T, size: 6 });
      Fx.ring({ x: p.x, y: p.y, r0: 3, r1: 26, ry: 1, t0: T, life: 0.4, tones: ['#ffffff', '#c8c8d0', '#4a4a56'] });
      Fx.ring({ x: p.x, y: p.y, r0: 3, r1: 40, ry: 1, t0: T + 0.12, life: 0.5, tones: ['#e6e6ee', '#8a8a96', '#2a2a32'] });
      Fx.sparks({ x: p.x, y: p.y, dx: dir, dy: -0.3, n: 6, speed: 90, t0: T, tones: ES_TONE[0] });
    }
  }
  if (id === 'esBlade') {
    doorGlow(a.t0 + 1.0, 60);
    if (due('draw', a.t0 + 1.4)) { Sfx.play('esDraw', a.t0 + 1.4 - t); const p = at(a.t0 + 1.4, G => G.door); Fx.sparks({ x: p.x, y: p.y, dx: -dir * 0.3, dy: -1, n: 14, speed: 100, life: 0.5, t0: a.t0 + 1.4, tones: ES_HOT }); light({ x: p.x, y: p.y - 20, r: 80, col: [255, 236, 200], a: 0.5, t0: a.t0 + 1.4, life: 1.4 }); }
    const bl = a.blows[a.blows.length - 1];
    if (bl && due('throw', bl.L + 0.45)) { const T = bl.L + 0.45, h = at(T - 0.1, G => G.hand); Fx.kind('esThrown', { x0: h.x, y0: h.y - 10, x1: h.x - dir * 70, y1: fy - 1, arc: 40, fly: 0.55, spin: 11, rest: 0.05, len: 70, t0: T, life: 1.7 }); Sfx.play('esThrow', T - t); Sfx.play('esClang', T + 0.55 - t); }
  }
  if (id === 'esSlag') {
    if (due('lift', a.t0 + 0.6)) Sfx.play('esHeave', a.t0 + 0.6 - t);
    setDown(a.t0 + 1.1, G => G.forgeAt);
    const b0 = a.blows[0], bl = a.blows[a.blows.length - 1];
    if (b0 && due('kick', b0.L - 0.45)) {
      const T0 = b0.L - 0.45, mouth = at(T0 + 0.12, G => G.forgeTop || G.forgeAt), hits = a.blows.map(b => ({ x: V.of(b.tgt || a.target).x, y: (b.tgt || a.target).y, L: b.L }));
      const pipe = at(T0 - 0.02, G => ({ x: G.forgeAt.x, y: G.forgeAt.y - 70 }));
      Fx.kind('esThrown', { x0: pipe.x, y0: pipe.y, x1: pipe.x + dir * 46, y1: fy + 3, arc: 26, fly: 0.5, spin: 9, rest: 0.1, len: 40, t0: T0, life: bl.L - T0 + 1.4 });
      Sfx.play('esClang', T0 + 0.5 - t);
      const x0 = mouth.x, front = T => { if (T <= T0 + 0.12) return x0; let px = x0, pt = T0 + 0.12; for (const h of hits) { if (T <= h.L) return lerp(px, h.x, smooth((T - pt) / (h.L - pt))); px = h.x; pt = h.L; } return px + (T - pt) * dir * 30; };
      Sfx.play('esKickForge', T0 - t); Sfx.play('esSlag', T0 + 0.1 - t, { dur: bl.L - T0 + 0.6 });
      const ys = hits.map(h => h.y).concat([fy]);
      Fx.kind('esSlag', { x0, dir, y0: fy, yA: Math.min(...ys) - 4, yB: Math.max(...ys) + 3, front, t0: T0 + 0.1, t1: bl.L + 0.4, life: bl.L - T0 + 2.0, seed: 81 });
      light({ x: lerp(x0, hits[hits.length - 1].x, 0.5), y: fy - 10, r: 130, col: [255, 140, 70], a: 0.45, t0: T0 + 0.1, life: bl.L - T0 + 0.6 });
      V.shake = { t0: T0, amp: 2, dir, len: 0.14 };
    }
    a.blows.forEach((b, i) => cue(b, i, 0.9));
  }
  if (id === 'esMaster') {
    setDown(a.t0 + 0.9);
    const cuts = a.blows.filter(b => b.def.esEach === 'mc');
    if (cuts.length) {
      const c0 = cuts[0], cl = cuts[cuts.length - 1];
      if (due('lift', c0.L - 1.4)) { Sfx.play('esDraw', c0.L - 1.4 - t); const p = at(c0.L - 1.4, ES_ANVIL); light({ x: p.x, y: p.y - 20, r: 90, col: [255, 236, 200], a: 0.5, t0: c0.L - 1.4, life: 1.6 }); }
      if (due('turn', c0.L - 0.95)) Sfx.play('esTurnSlow', c0.L - 0.95 - t);
      // the held moment: high over his head, the blade flashes end to end and the heat blooms off it
      if (due('glint', c0.L - 0.62)) {
        const T = c0.L - 0.62, tip = at(T, G => G.at(G.p.gL)), mid = at(T, G => G.at(G.p.gL * 0.55));
        Fx.kind('flare', { x: tip.x, y: tip.y, r: 34, ang: 0, life: 0.5, t0: T });
        Fx.star({ x: mid.x, y: mid.y, t0: T + 0.1, size: 7 });
        light({ x: mid.x, y: mid.y, r: 150, col: [255, 236, 200], a: 0.6, t0: T, life: 0.6 });
        Sfx.play('esFlare', T - t);
      }
      if (due('cutline', c0.L - 0.06)) {
        // the cut is level, swept round him: seen from here a flattened ring round his feet (ry: how flat), the
        // farthest back first, through each of them on their beat, and on past the last
        const T = c0.L - 0.06, C = { x: av.x, y: fy }, ry = 0.35, up = 26, pol = [];
        for (const b of cuts) { const u = b.tgt || a.target, tv = V.of(u); if (!tv) continue; const dx = tv.x - C.x, dy = (u.y - C.y) / ry; pol.push({ th: Math.atan2(dy, dx), r: Math.hypot(dx, dy), L: b.L }); }
        if (pol.length) {
          for (let k = 1; k < pol.length; k++) { while (pol[k].th - pol[k - 1].th > Math.PI) pol[k].th -= 2 * Math.PI; while (pol[k].th - pol[k - 1].th < -Math.PI) pol[k].th += 2 * Math.PI; }
          const sg = pol.length > 1 ? Math.sign(pol[pol.length - 1].th - pol[0].th) || 1 : (dir < 0 ? 1 : -1), z = pol[pol.length - 1];
          pol.unshift({ th: pol[0].th - sg * 0.45, r: pol[0].r * 0.8, L: T });
          pol.push({ th: z.th + sg * 0.4, r: z.r * 1.1, L: z.L + 0.1 });
          Sfx.play('esCutWide', T - t);
          Fx.kind('esCut', { cx: C.x, cy: C.y - up, ry, pts: pol, end: cl.L + 1.3, t0: T, life: cl.L + 1.3 - T, seed: 97 });
        }
        V.shake = { t0: c0.L, amp: 2, dir, len: 0.12 };
      }
      if (due('ashfall', cl.L + 1.85)) Fx.kind('esAshFall', { x0: av.x + dir * 20 - 220, w: 260, y0: fy - 110, floor: fy + 8, n: 110, t0: cl.L + 1.85, life: 3.0, seed: 99 });
      if (due('crumble', cl.L + 1.85)) { const T = cl.L + 1.85, h = at(T - 0.05, G => G.hand), tip = at(T - 0.05, G => G.at(G.p.gL)); Sfx.play('esCrumble', T - t); Fx.kind('esCrumble', { x0: h.x, y0: h.y, x1: tip.x, y1: tip.y, floor: fy + 2, t0: T, life: 1.6, seed: 98 }); }
    }
    a.blows.forEach((b, i) => cue(b, i, b.def.esEach === 'mr' ? 0.8 : 0.7));
  }

  // ---- each blow
  a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tu = b.tgt || a.target, tv = V.of(tu), L = b.L, d = b.def;
    if (!tv) return;
    if (d.rhythm != null) {
      tap(L - 0.5, 'ta' + i); tap(L - 0.25, 'tb' + i);
      if (due('sw' + i, L - 0.1)) Sfx.play('esSwing', L - 0.1 - t);
      if (due('h' + i, L)) {
        hitOn(L, tv, tu, 5 + d.rhythm, { down: true, dy: -0.6 });
        Fx.kind('esFlat', { x: tv.x, y: tu.y - 22, r: 16 + 4 * d.rhythm, h: 8, heat, t0: L, life: 0.28, seed: 10 + i });
        Fx.ring({ x: tv.x, y: fy + 1, r0: 4, r1: 18 + 10 * d.rhythm, ry: 0.28, t0: L + 0.02, life: 0.3 + 0.06 * d.rhythm, tones: ['#c4bcae', '#847a68', '#3a3438'] });
        Fx.dust({ x: tv.x - 6, y: fy, dir: -1, n: 2 + d.rhythm * 2, t0: L }); Fx.dust({ x: tv.x + 6, y: fy, dir: 1, n: 2 + d.rhythm * 2, t0: L });
      }
    }
    if (d.skid && due('sk' + i, L)) { hitOn(L, tv, tu, 5, { up: 6, dy: -0.8, sfx: 'esShin' }); Fx.dust({ x: tv.x, y: fy, dir: -dir, n: 5, t0: L }); }
    if (d.anvilHit) {
      if (due('sw' + i, L - 0.1)) Sfx.play('esSwing', L - 0.1 - t);
      if (due('ah' + i, L)) {
        const p = at(L, ES_ANVIL);
        Sfx.play('esAnvilHit', L - t, { heat }); Sfx.play('esBigRing', L - t);
        Fx.star({ x: p.x, y: p.y, t0: L, size: 7 });
        Fx.sparks({ x: p.x, y: p.y, dx: -dir * 0.4, dy: -1, n: 12, speed: 140, t0: L, tones: [H[0], H[1], H[2]] });
        // the shock goes through the anvil and bursts flat out of its far side into them
        Fx.ring({ x: p.x + dir * 10, y: p.y + 6, r0: 2, r1: 30, ry: 1, t0: L + 0.03, life: 0.3, tones: [H[0], H[1], H[2]] });
        Fx.kind('esFlat', { x: tv.x, y: tu.y - 12, r: 22, h: 12, heat, t0: L + 0.03, life: 0.3, seed: 20 });
        hitOn(L + 0.03, tv, tu, 8, { up: 14, dy: -0.5 });
        V.shake = { t0: L, amp: 4, down: true, len: 0.2 };
      }
    }
    if (d.shoe) {
      const tc = esHitAt(tv, tu, dir, 26), tones = heat > 1 ? ES_TONE[2] : ES_TONE[1];
      if (d.shoe < 3) {
        const Tr = d.shoe === 1 ? L - 0.3 : L - 0.17;
        if (due('sh' + i, Tr)) {
          const R = at(Tr, ES_TONGS), P = T => { const k = clamp((T - Tr) / (L - Tr), 0, 1); return { x: lerp(R.x, tc.x, k), y: lerp(R.y, tc.y, k) - Math.sin(k * Math.PI) * 22 }; };
          Fx.kind('esShoe', { path: P, t0: Tr, t1: L, life: L - Tr + 1.2, land: { x: tv.x + 6 + i * 3, y: fy - 1 }, tones, spin: 20, seed: 40 + i });
          Sfx.play('esToss', Tr - t);
        }
        if (due('shh' + i, L)) { hitOn(L, tv, tu, 4, { up: 26 }); Sfx.play('esShoeRing', L + 0.25 - t); }
      } else {
        const Tu = L - 0.55, Tb = L - 0.2;
        if (due('sh' + i, Tu)) {
          const R = at(Tu, ES_TONGS), B = at(Tb, ES_HEAD), P = T => {
            if (T < Tb) { const k = clamp((T - Tu) / (Tb - Tu), 0, 1); return { x: lerp(R.x, B.x, k), y: lerp(R.y, B.y, k) - Math.sin(k * Math.PI) * 46 }; }
            const k = clamp((T - Tb) / (L - Tb), 0, 1); return { x: lerp(B.x, tc.x, k), y: lerp(B.y, tc.y, k) };
          };
          Fx.kind('esShoe', { path: P, t0: Tu, t1: L, flatT: Tb, life: L - Tu + 1.4, land: { x: tv.x + 10, y: fy - 1 }, bent: true, tones, spin: 14, seed: 49 });
          Sfx.play('esToss', Tu - t);
        }
        if (due('bat' + i, Tb)) { const B = at(Tb, ES_HEAD); Sfx.play('esBat', Tb - t); Fx.star({ x: B.x, y: B.y, t0: Tb, size: 6 }); Fx.sparks({ x: B.x, y: B.y, dx: dir, dy: -0.2, n: 10, speed: 140, t0: Tb, tones: ES_TONE[2] }); light({ x: B.x, y: B.y, r: 40, col: ES_LIGHT[2], a: 0.4, t0: Tb, life: 0.15 }); }
        if (due('shh' + i, L)) { hitOn(L, tv, tu, 7, { up: 26, dy: -0.2 }); Sfx.play('esShoeRing', L + 0.3 - t); }
      }
    }
    if (d.rivet != null) {
      const Th = L - 0.08, c = esHitAt(tv, tu, dir, 20 + d.rivet * 3);
      if (due('rv' + i, Th)) {
        const s = at(Th, G => (G.tongs ? castAt(G.tongs, G.p.ta)(2 + (3 - d.rivet) * 2.2, -1.6) : G.handL));
        Fx.kind('esRivet', { x0: s.x, y0: s.y, x1: c.x, y1: c.y, t0: Th, t1: L, life: 0.1 });
        Sfx.play('esRivetHit', Th - t, { k: d.rivet });
        Fx.sparks({ x: s.x, y: s.y, dx: dir, dy: -0.4, n: 4, speed: 80, life: 0.2, t0: Th, tones: ES_TONE[2] });
      }
      if (due('rvh' + i, L)) { Fx.star({ x: c.x, y: c.y, t0: L, size: 3 }); Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.3, n: 3, speed: 70, life: 0.2, t0: L, tones: ES_TONE[2] }); V.shake = { t0: L, amp: 1, dir, len: 0.06 }; Sfx.play('esTick', L - t); }
    }
    if (d.spark != null && due('sp' + i, L)) { const c = esHitAt(tv, tu, dir, 30); Fx.sparks({ x: c.x, y: c.y - 6, dx: 0, dy: 1, n: 14, speed: 90, life: 0.4, t0: L, tones: ES_HOT }); light({ x: c.x, y: c.y, r: 40, col: [255, 220, 160], a: 0.4, t0: L, life: 0.2 }); Sfx.play('esSparkRain', L - t); }
    if (d.flame != null && due('fl' + i, L)) { Fx.kind('tongues', { x: tv.x, y: fy, w: 8, ry: 2, n: 4, h: 14, t0: L, life: 0.6, seed: 36 + i }); light({ x: tv.x, y: fy - 12, r: 40, col: [255, 140, 60], a: 0.4, t0: L, life: 0.25 }); Sfx.play('esFlameHit', L - t); }
    if (d.pour && due('po' + i, L)) { Sfx.play('esHiss', L - t); Fx.sparks({ x: tv.x, y: fy - 2, dx: 0, dy: -1, n: 8, speed: 70, life: 0.3, t0: L, tones: ES_HOT }); }
    if (d.smash) {
      if (due('sw' + i, L - 0.1)) Sfx.play('esSwing', L - 0.1 - t);
      if (due('sm' + i, L)) {
        hitOn(L, tv, tu, 8, { up: 6, down: true, dy: -0.9, sfx: 'esShatter' });
        for (const dd of [-1, 1]) { Fx.dust({ x: tv.x + dd * 6, y: fy, dir: dd, n: 5, t0: L }); Fx.sparks({ x: tv.x, y: fy - 2, dx: dd, dy: -0.8, n: 8, speed: 110, life: 0.45, t0: L, tones: ['#c8c8d0', '#80808e', '#4c4c5a'] }); }
        Fx.ring({ x: tv.x, y: fy + 1, r0: 4, r1: 30, ry: 0.28, t0: L, life: 0.3, tones: ['#c4bcae', '#847a68', '#3a3438'] });
      }
    }
    if (d.tongs) {
      if (due('tg' + i, L)) { const c = esHitAt(tv, tu, dir, 22); Sfx.play('esClamp', L - t); Fx.star({ x: c.x, y: c.y, t0: L, size: 4 }); Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.3, n: 5, speed: 70, life: 0.25, t0: L, tones: ES_TONE[0] }); }
      if (due('hot' + i, L + 0.6)) Fx.kind('esHot', { unit: tu, t0: L + 0.6, life: 3.0, seed: 55 });
    }
    if (d.blade) {
      if (due('sw' + i, L - 0.12)) Sfx.play('esSwingBig', L - 0.12 - t);
      if (due('bl' + i, L)) {
        // the white line that hangs where it cut: from over his head down through them to the ground
        const c = esHitAt(tv, tu, dir, 22), hd = at(L, G => G.hand), t0p = at(L - 0.14, G => G.at(G.p.gL)), t1p = at(L + 0.01, G => G.at(G.p.gL));
        const a0 = Math.atan2(t0p.y - hd.y, t0p.x - hd.x); let D = Math.atan2(t1p.y - hd.y, t1p.x - hd.x) - a0; while (D > Math.PI) D -= 2 * Math.PI; while (D < -Math.PI) D += 2 * Math.PI;
        const RL = Math.hypot(t1p.x - hd.x, t1p.y - hd.y);
        Fx.kind('esArc', { cx: hd.x, cy: hd.y, a0, a1: a0 + D, r0: RL * 0.4, r1: RL + 6, t0: L - 0.05, life: 0.55, grow: 0.06 });
        hitOn(L, tv, tu, 9, { down: true, dy: -0.8, sfx: 'esBladeHit' });
        V.punch = { t0: L, amp: 0.12, x: c.x, y: c.y };
        const nb = a.blows[i + 1];
        Fx.kind('esSeam', { x0: av.x + dir * 40, x1: tv.x, y: fy, t0: L + 0.04, tb: nb ? nb.L : L + 0.7, life: (nb ? nb.L : L + 0.7) - L + 0.8, seed: 77 });
        light({ x: c.x, y: c.y, r: 80, col: [255, 236, 200], a: 0.55, t0: L, life: 0.3 });
      }
    }
    if (d.seam && due('se' + i, L)) { hitOn(L, tv, tu, 7, { up: 14, dy: -1, sfx: 'esBurst' }); Fx.sparks({ x: tv.x, y: fy - 4, dx: 0, dy: -1, n: 16, speed: 150, life: 0.5, t0: L, tones: ES_HOT }); light({ x: tv.x, y: fy - 30, r: 70, col: [255, 190, 110], a: 0.5, t0: L, life: 0.5 }); }
    if (d.slag != null && due('sgs' + i, L)) Fx.kind('tongues', { x: tv.x, y: tu.y, w: 12, ry: 3, n: 5, h: 20, t0: L, life: 0.8, seed: 82 + i });
    if (d.slag != null && due('sg' + i, L)) { const c = esHitAt(tv, tu, dir, 10); Fx.star({ x: c.x, y: c.y, t0: L, size: 5 }); Fx.sparks({ x: c.x, y: fy - 6, dx: dir, dy: -1, n: 10, speed: 90, life: 0.4, t0: L, tones: ES_HOT }); V.shake = { t0: L, amp: 2, dir, len: 0.12 }; Sfx.play('esSlagHit', L - t); }
    if (d.ring != null) {
      tap(L - 0.65, 'ta' + i); tap(L - 0.4, 'tb' + i);
      if (due('rs' + i, L - 0.15)) {
        const T = L - 0.15, p = at(T, ES_ANVIL);
        tap(T, 'tc' + i, true);
        Fx.kind('esFlat', { x: p.x, y: p.y, r: 20, h: 10, heat: 2, t0: T, life: 0.3, seed: 60 + i });
        Fx.kind('esBand', { x0: p.x, x1: tv.x, y: fy + 1, t0: T, t1: L, life: 0.5, seed: 65 + i });
        V.shake = { t0: T, amp: 2, down: true, len: 0.12 };
      }
      if (due('rh' + i, L)) { hitOn(L, tv, tu, 5, { up: 6, dy: -1, sfx: 'esBandHit' }); Fx.kind('tongues', { x: tv.x, y: fy, w: 9, ry: 2, n: 4, h: 12, t0: L, life: 0.5, seed: 66 + i }); }
    }
    if (d.cut != null && due('ct' + i, L)) {
      const c = esHitAt(tv, tu, dir, 24);
      hitOn(L, tv, tu, 8 + d.cut, { dy: -0.3, sfx: 'esBeat' });
      Fx.kind('esFlat', { x: c.x, y: c.y, r: 26, h: 12, heat: 2, t0: L, life: 0.35, seed: 70 + i });
      Fx.kind('flare', { x: c.x, y: c.y, r: 30 + 4 * d.cut, ang: 0, life: 0.32, t0: L });
      light({ x: c.x, y: c.y, r: 70, col: [255, 240, 210], a: 0.55, t0: L, life: 0.3 });
      V.punch = { t0: L, amp: 0.1 + 0.04 * d.cut, x: c.x, y: c.y };
    }
  });
};

// ---------------------------------------------------------------- Masterwork: the camera in, the stage dark, the turn slow
{
  const mwCut = a => a && a.id === 'esMaster' && a.blows.find(b => b.def.esEach === 'mc');
  ART.smith.cineCam = function (V, a, t, c) {
    const c0 = mwCut(a); if (!c0 || Settings.motion === 'reduced') return null;
    const sv = V.of(a.actor); if (!sv) return null;
    const q = t - a.t0, end = a.blows[a.blows.length - 1].L - a.t0;
    // in on him and the anvil as the forging starts, closer for the turn, out wide for the cut, back after
    const k = smooth(clamp((q - 0.6) / 1.0, 0, 1)) * (1 - smooth(clamp((t - (c0.L - 0.35)) / 0.3, 0, 1)));
    const turn = t >= c0.L - 1.0 && t < c0.L ? smooth(clamp((t - (c0.L - 1.0)) / 0.3, 0, 1)) * (1 - smooth(clamp((t - (c0.L - 0.35)) / 0.25, 0, 1))) : 0;
    const back = 1 - smooth(clamp((q - end - 0.6) / 0.8, 0, 1));
    if ((k <= 0 && turn <= 0) || back <= 0) return null;
    const close = { x: sv.x - 24, y: a.actor.y - 50, z: Math.max(c.z, 1.9) }, m = Math.max(k, turn) * back;
    return { x: lerp(c.x, close.x, m), y: lerp(c.y, close.y, m), z: lerp(c.z, close.z * (1 + 0.2 * turn), m) };
  };
  ART.smith.cineDark = function (V, a, t) {
    if (!mwCut(a)) return 0;
    const q = t - a.t0, end = a.blows[a.blows.length - 1].L - a.t0;
    return 0.62 * smooth(clamp((q - 0.5) / 0.8, 0, 1)) * (1 - smooth(clamp((q - end - 0.4) / 0.8, 0, 1)));
  };
  if (typeof View !== 'undefined') {
    const r0 = View.rate0;
    View.rate0 = function (t) {
      const r = r0.call(this, t), c0 = mwCut(this.F && this.F.act);
      if (!c0 || Settings.motion === 'reduced') return r;
      const s0 = c0.L - 1.0, s1 = c0.L - 0.15;
      if (t < s0 || t >= s1 + 0.1) return r;
      return r * (t < s0 + 0.1 ? lerp(1, 0.28, (t - s0) / 0.1) : t < s1 ? 0.28 : lerp(0.28, 1, (t - s1) / 0.1));
    };
  }
}

// ---------------------------------------------------------------- the rule shown: heat, the crack, the cooling, the door
if (typeof View !== 'undefined') {
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    const v = e.unit && e.unit.side === 'enemy' && KITS[e.unit.kind] && KITS[e.unit.kind].art === 'smith' ? this.of(e.unit) : null;
    if (!v || !v.p) return r;
    const T = e.t, s = v.flip ? -1 : 1, G = esRig(v.p), ham = { x: v.x + s * G.ham.x, y: v.y + G.ham.y }, door = { x: v.x + s * G.door.x, y: v.y + G.door.y };
    if (e.type === 'esHeat' && e.why === 'heat' && e.to > e.from) {
      Sfx.play('esHeatUp', 0, { to: e.to });
      Fx.kind('flare', { x: ham.x, y: ham.y, r: e.to > 1 ? 16 : 10, ang: 0, life: 0.18, t0: T });
      this.lights.push({ x: ham.x, y: ham.y, r: e.to > 1 ? 60 : 36, col: ES_LIGHT[e.to], a: 0.45, t0: T, life: 0.3 });
      this.num(e.unit, null, 0, e.to > 1 ? 'WHITE HOT' : 'RED HOT', 'slow', T + 0.05);
    }
    if (e.type === 'esCrack') {
      Sfx.play('esCrack', 0);
      Fx.kind('esSteam', { x: ham.x, y: ham.y, t0: T, life: 1.4, n: 16, h: 50, w: 40, s: 1.3, seed: 81 });
      Fx.sparks({ x: ham.x, y: ham.y, dx: 0, dy: -1, n: 16, speed: 140, life: 0.5, t0: T, tones: ['#ffffff', '#c8d8e8', '#6c6c78'] });
      Fx.star({ x: ham.x, y: ham.y, t0: T, size: 8 });
      this.lights.push({ x: ham.x, y: ham.y, r: 50, col: [220, 230, 240], a: 0.4, t0: T, life: 0.3 });
      this.shake = { t0: T, amp: 2.5, dir: 0, len: 0.16 };
      this.num(e.unit, null, 0, 'IRON CRACKED', 'slow', T + 0.1);
    }
    if (e.type === 'esCool') {
      Sfx.play('esQuench', 0);
      Fx.kind('esSteam', { x: ham.x, y: ham.y, t0: T, life: 1.0, n: 10, h: 30, w: 20, s: 0.9, seed: 82 });
      this.num(e.unit, null, 0, 'IRON COOLED', 'slow', T + 0.1);
    }
    if (e.type === 'esHalf') {
      Sfx.play('esDoorKick', 0);
      Fx.kind('flare', { x: door.x, y: door.y, r: 22, ang: 0, life: 0.24, t0: T });
      Fx.sparks({ x: door.x, y: door.y, dx: -s, dy: -0.8, n: 20, speed: 140, life: 0.6, t0: T, tones: ES_HOT });
      this.lights.push({ x: door.x, y: door.y, r: 90, col: [255, 140, 60], a: 0.55, t0: T, life: 0.5 });
      this.shake = { t0: T, amp: 3, dir: 0, len: 0.2 };
      this.num(e.unit, null, 0, 'FORGE OPEN', 'slow', T + 0.2);
    }
    return r;
  };
  // his numbers stamped in the colour of the iron he swung (grey, red or white)
  const n0 = View.num;
  View.num = function (u, x, y, text, kind, t, o = {}) {
    const by = o && o.by, K = by && KITS[by.kind];
    if (K && K.art === 'smith' && NUM_STYLE.smith1) {
      const h = by.esNumHeat != null ? by.esNumHeat : esHeat(by);
      if (h > 0) { K.art = 'smith' + h; try { return n0.call(this, u, x, y, text, kind, t, o); } finally { K.art = 'smith'; } }
    }
    return n0.call(this, u, x, y, text, kind, t, o);
  };
}

// ---------------------------------------------------------------- sounds
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  esStep(S, t) { S.thump(t, { f0: 110, f1: 55, dur: 0.12, gain: 0.12 }); S.burst(t, { dur: 0.04, f: 700, q: 0.8, gain: 0.03 }); S.ring(t + 0.01, { f: 660, dur: 0.12, gain: 0.008, parts: [1, 2.7] }); },
  esAnvilSet(S, t) { S.thump(t, { f0: 90, f1: 40, dur: 0.22, gain: 0.3 }); S.ring(t, { f: 420, dur: 0.6, gain: 0.04, parts: [1, 2.2, 4.1] }); S.noise(t, 0.25, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.06 }); },
  esSpit(S, t) { S.burst(t, { dur: 0.03, f: 3200, q: 2, gain: 0.05 }); },
  esHiss(S, t) { S.noise(t, 0.5, { filter: 'highpass', f0: 3500, f1: 2000, gain: 0.08, attack: 0.01 }); },
  esGrunt(S, t) { S.tone(t, 0.18, { type: 'sawtooth', f0: 110, f1: 80, gain: 0.05, attack: 0.02 }); S.noise(t, 0.16, { filter: 'bandpass', f0: 400, f1: 300, q: 2, gain: 0.04 }); },
  esCoolDown(S, t) { S.noise(t, 1.2, { filter: 'lowpass', f0: 600, f1: 120, gain: 0.07, attack: 0.1 }); S.ring(t + 0.2, { f: 220, dur: 1.2, gain: 0.02, parts: [1, 2.5] }); },
  // two taps and a strike: a clear ring, brighter with the heat
  esTap(S, t, o = {}) { S.ring(t, { f: 1760 + 220 * (o.heat || 0), dur: 0.5, gain: 0.05, parts: [1, 2.76, 5.4] }); S.burst(t, { dur: 0.015, f: 6000, q: 2, gain: 0.05 }); },
  esAnvilHit(S, t, o = {}) { S.ring(t, { f: 1320 + 180 * (o.heat || 0), dur: 0.9, gain: 0.09, parts: [1, 2.76, 5.4, 8.9] }); S.thump(t, { f0: 160, f1: 60, dur: 0.16, gain: 0.25 }); S.burst(t, { dur: 0.03, f: 5000, q: 1.5, gain: 0.1 }); },
  esBigRing(S, t) { S.ring(t + 0.02, { f: 520, dur: 1.4, gain: 0.06, parts: [1, 2.4, 4.6] }); },
  esSwing(S, t) { S.swish(t, { dur: 0.22, f0: 200, fp: 700, f1: 300, q: 1, gain: 0.1, peak: 0.55 }); },
  esSwingBig(S, t) { S.swish(t, { dur: 0.3, f0: 180, fp: 900, f1: 260, q: 0.8, gain: 0.14, peak: 0.6 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1200, f1: 400, gain: 0.07, attack: 0.05 }); },
  esHit(S, t, o = {}) { S.thump(t, { f0: 150, f1: 55, dur: o.big ? 0.26 : 0.16, gain: o.big ? 0.34 : 0.24 }); S.burst(t, { dur: 0.05, f: 1800, q: 1.6, gain: o.big ? 0.16 : 0.1 }); if (o.heat > 1) S.noise(t, 0.3, { filter: 'highpass', f0: 3000, f1: 1600, gain: 0.05 }); },
  esShin(S, t) { S.thump(t, { f0: 130, f1: 60, dur: 0.14, gain: 0.25 }); S.ring(t, { f: 900, dur: 0.3, gain: 0.04, parts: [1, 2.6] }); },
  esSkid(S, t) { S.scrape(t, { dur: 0.45, f0: 900, f1: 1800, q: 3, gain: 0.1, flutter: 45, peak: 0.2 }); },
  esDoor(S, t) { S.scrape(t, { dur: 0.12, f0: 500, f1: 300, q: 4, gain: 0.05, flutter: 30 }); S.fire(t + 0.05, { dur: 0.5, f0: 200, fp: 900, f1: 200, gain: 0.07 }); },
  esToss(S, t) { S.swish(t, { dur: 0.16, f0: 500, fp: 1400, f1: 700, q: 1.6, gain: 0.05 }); },
  esShoeRing(S, t) { S.ring(t, { f: 2093, dur: 0.6, gain: 0.04, parts: [1, 2.3, 4.7] }); S.ring(t + 0.12, { f: 2093, dur: 0.3, gain: 0.02, parts: [1, 2.3] }); },
  esBat(S, t) { S.ring(t, { f: 980, dur: 0.7, gain: 0.08, parts: [1, 2.76, 5.4] }); S.thump(t, { f0: 200, f1: 80, dur: 0.1, gain: 0.2 }); },
  esRivetHit(S, t, o = {}) { S.ring(t, { f: 2400 + 200 * (o.k || 0), dur: 0.25, gain: 0.05, parts: [1, 2.76] }); S.burst(t, { dur: 0.015, f: 7000, q: 2, gain: 0.05 }); },
  esTick(S, t) { S.burst(t, { dur: 0.03, f: 2600, q: 2, gain: 0.08 }); S.thump(t, { f0: 200, f1: 100, dur: 0.05, gain: 0.08 }); },
  esFountain(S, t) { S.noise(t, 1.6, { filter: 'highpass', f0: 4000, f1: 2500, gain: 0.07, attack: 0.05 }); S.fire(t, { dur: 0.8, f0: 300, fp: 1600, f1: 300, gain: 0.1 }); },
  esSparkRain(S, t) { S.noise(t, 0.35, { filter: 'highpass', f0: 5000, f1: 3000, gain: 0.07, attack: 0.02 }); },
  esCue(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 2000, f1: 4000, q: 3, gain: 0.025, attack: 0.15 }); },
  esBellows(S, t, o = {}) { S.thump(t, { f0: 120, f1: 60, dur: 0.1, gain: 0.15 }); S.noise(t, 0.35, { filter: 'bandpass', f0: 400 + 150 * (o.k || 0), f1: 200, q: 0.8, gain: 0.1, attack: 0.01 }); S.fire(t + 0.05, { dur: 0.4, f0: 200, fp: 800 + 300 * (o.k || 0), f1: 200, gain: 0.06 }); },
  esRoar(S, t, o = {}) { S.fire(t, { dur: o.dur || 1.5, f0: 250, fp: 2200, f1: 300, gain: 0.2, hold: 0.7, lick: 5 }); },
  esFlameHit(S, t) { S.fire(t, { dur: 0.3, f0: 400, fp: 1800, f1: 400, gain: 0.08 }); },
  esPour(S, t) { S.fire(t, { dur: 0.5, f0: 300, fp: 900, f1: 300, gain: 0.08 }); S.noise(t + 0.2, 0.6, { filter: 'highpass', f0: 3000, f1: 1500, gain: 0.05 }); },
  esShatter(S, t) { S.thump(t, { f0: 140, f1: 50, dur: 0.3, gain: 0.32 }); S.debris(t, 10, 0.2, 1500, 5000, 0.05); S.ring(t, { f: 700, dur: 0.4, gain: 0.04, parts: [1, 2.3, 3.9] }); },
  esClamp(S, t) { S.burst(t, { dur: 0.03, f: 3000, q: 3, gain: 0.08 }); S.ring(t, { f: 1500, dur: 0.2, gain: 0.03, parts: [1, 2.4] }); },
  esFlare(S, t) { S.fire(t, { dur: 0.5, f0: 300, fp: 2000, f1: 400, gain: 0.12, attack: 0.02 }); S.noise(t + 0.25, 0.5, { filter: 'highpass', f0: 3000, f1: 1500, gain: 0.04 }); },
  esQuench(S, t) { S.noise(t, 0.9, { filter: 'highpass', f0: 2800, f1: 1200, gain: 0.16, attack: 0.01 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 700, f1: 300, q: 1.4, gain: 0.08, attack: 0.03 }); },
  esPlate(S, t) { S.ring(t, { f: 740, dur: 1.2, gain: 0.09, parts: [1, 2.76, 5.4, 8.9] }); S.thump(t, { f0: 180, f1: 70, dur: 0.12, gain: 0.2 }); },
  esDraw(S, t) { S.scrape(t, { dur: 0.6, f0: 600, f1: 2400, q: 3, gain: 0.08, flutter: 40, peak: 0.6 }); S.fire(t, { dur: 0.7, f0: 300, fp: 1500, f1: 400, gain: 0.08 }); },
  esBladeHit(S, t) { S.thump(t, { f0: 130, f1: 40, dur: 0.34, gain: 0.38 }); S.burst(t, { dur: 0.06, f: 1600, q: 1.2, gain: 0.18 }); S.noise(t, 0.5, { filter: 'highpass', f0: 3000, f1: 1500, gain: 0.07 }); },
  esBurst(S, t) { S.fire(t, { dur: 0.7, f0: 200, fp: 2400, f1: 300, gain: 0.22, attack: 0.01 }); S.thump(t, { f0: 100, f1: 40, dur: 0.3, gain: 0.3 }); },
  esThrow(S, t) { S.swish(t, { dur: 0.5, f0: 300, fp: 700, f1: 300, q: 1, gain: 0.06 }); },
  esClang(S, t) { S.ring(t, { f: 380, dur: 0.9, gain: 0.07, parts: [1, 2.3, 4.1, 6.2] }); S.thump(t, { f0: 160, f1: 70, dur: 0.1, gain: 0.15 }); },
  esHeave(S, t) { S.tone(t, 0.25, { type: 'sawtooth', f0: 95, f1: 120, gain: 0.04, attack: 0.05 }); S.scrape(t, { dur: 0.3, f0: 300, f1: 500, q: 2, gain: 0.04, flutter: 20 }); },
  esKickForge(S, t) { S.thump(t, { f0: 120, f1: 45, dur: 0.3, gain: 0.35 }); S.ring(t, { f: 300, dur: 1.0, gain: 0.06, parts: [1, 2.2, 3.7] }); },
  esSlag(S, t, o = {}) { S.fire(t, { dur: o.dur || 2, f0: 150, fp: 700, f1: 150, gain: 0.18, hold: 0.8, lick: 2.5 }); S.noise(t, o.dur || 2, { filter: 'lowpass', f0: 300, f1: 120, gain: 0.1, attack: 0.2 }); },
  esSlagHit(S, t) { S.thump(t, { f0: 90, f1: 40, dur: 0.3, gain: 0.25 }); S.noise(t, 0.4, { filter: 'highpass', f0: 2500, f1: 1200, gain: 0.06 }); },
  esTurnSlow(S, t) { S.swish(t, { dur: 0.9, f0: 120, fp: 400, f1: 150, q: 0.8, gain: 0.1, peak: 0.7 }); S.ring(t, { f: 196, dur: 1.2, gain: 0.04, parts: [1, 1.5, 2] }); },
  esCutWide(S, t) { S.swish(t, { dur: 0.35, f0: 300, fp: 2600, f1: 600, q: 0.8, gain: 0.18, peak: 0.3 }); S.ring(t + 0.05, { f: 1568, dur: 1.6, gain: 0.05, parts: [1, 2.76, 5.4] }); },
  esBeat(S, t) { S.thump(t, { f0: 160, f1: 50, dur: 0.3, gain: 0.32 }); S.burst(t, { dur: 0.05, f: 2600, q: 1.4, gain: 0.14 }); S.ring(t, { f: 1046, dur: 0.6, gain: 0.04, parts: [1, 2.76] }); },
  esBandHit(S, t) { S.fire(t, { dur: 0.3, f0: 300, fp: 1600, f1: 300, gain: 0.1 }); S.thump(t, { f0: 140, f1: 60, dur: 0.14, gain: 0.18 }); },
  esCrumble(S, t) { S.noise(t, 1.0, { filter: 'bandpass', f0: 1800, f1: 600, q: 0.8, gain: 0.06, attack: 0.05 }); S.debris(t, 14, 0.8, 800, 3000, 0.025); },
  esHeatUp(S, t, o = {}) { S.fire(t, { dur: 0.4, f0: 200, fp: o.to > 1 ? 2600 : 1400, f1: 300, gain: 0.08 }); if (o.to > 1) S.ring(t + 0.05, { f: 2637, dur: 0.6, gain: 0.03, parts: [1, 2.76] }); },
  esCrack(S, t) { S.burst(t, { dur: 0.04, f: 3500, q: 1.5, gain: 0.2 }); S.ring(t, { f: 1100, dur: 0.3, gain: 0.07, parts: [1, 1.7, 2.9] }); S.noise(t + 0.02, 1.0, { filter: 'highpass', f0: 3000, f1: 1200, gain: 0.18, attack: 0.01 }); },
  esDoorKick(S, t) { S.thump(t, { f0: 140, f1: 50, dur: 0.25, gain: 0.3 }); S.ring(t, { f: 420, dur: 0.8, gain: 0.06, parts: [1, 2.3, 4.2] }); S.fire(t + 0.05, { dur: 1.0, f0: 200, fp: 1800, f1: 300, gain: 0.14 }); },
});
