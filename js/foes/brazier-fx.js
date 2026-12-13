'use strict';
// THE BRAZIER BEARER'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: brazier-moves.js; body: brazier.js).
//
// Its signature is the hearth's own fire: full, round and heavy, one body with a white heart, the same fire that burns in
// its pot; and coals: black lumps, bright in their cracks, that tumble and lie breathing. Each move shapes them another way:
// a river and a pillar (Pour), shovelfuls falling out of the sky (Coal Shovel), one bright coal (Feed), a belch (Hot Coal),
// a wall it walks through and a bell (Fire Walk), and a dragon (Offering).

const BZ_C = ['#8a1c06', '#d8480c', '#ff8420', '#ffc04a', '#fff0b0', '#ffffff'], BZ_CRUST = ['#4e443c', '#2a2220', '#120d0c'], BZ_HOT = ['#fff0b0', '#ffc04a', '#ff8420', '#d8480c'];
const BZ_COOL = ['#ffffff', '#fff0b0', '#ffc04a', '#ff8420', '#d8480c', '#8a1c06', '#3a0e06', '#1c1210'];

// One body of fire out of discs S [x, y, r, heat]: they melt together, and the whole licks upward by lick pixels.
// cut 0..1: how far it has burned out (it breaks up from its edges in)
// one row of bzNoise(X / sx, y, seed) for X from x0 on, w of them: the same numbers, worked out once a cell instead of once a
// pixel (2026-12-12: a big fire costs a third of what it did)
function bzNoiseRow(out, x0, w, sx, y, seed) {
  const Y = Math.floor(y), v = smooth(y - Y); let c = 1e9, a = 0, b = 0;
  for (let i = 0; i < w; i++) { const x = (x0 + i) / sx, X = Math.floor(x); if (X !== c) { a = X === c + 1 ? b : lerp(hash2(X, Y, seed), hash2(X, Y + 1, seed), v); b = lerp(hash2(X + 1, Y, seed), hash2(X + 1, Y + 1, seed), v); c = X; } out[i] = a + (b - a) * smooth(x - X); }
}
let bzCN = null; const BZ_CN = () => bzCN || (bzCN = BZ_C.map(c => (255 << 24 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0));
const bzSheets = []; let bzSheetN = 0;
function bzSheet(w, h) {          // (four in turn, kept, so one being drawn isn't written over)
  const s = bzSheets[bzSheetN] || (bzSheets[bzSheetN] = { c: document.createElement('canvas') }); bzSheetN = (bzSheetN + 1) % 4;
  if (!s.g || s.c.width < w || s.c.height < h) { s.c.width = Math.max(s.c.width, w); s.c.height = Math.max(s.c.height, h); s.g = s.c.getContext('2d'); }
  s.im = s.g.createImageData(w, h); s.px = new Uint32Array(s.im.data.buffer); return s;
}
function bzBlaze(q, S, o) {
  if (!S.length) return;
  const lick = o.lick == null ? 10 : o.lick, t = o.t, seed = o.seed || 1, cut = o.cut || 0, wind = o.wind || 0;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y, r] of S) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
  x0 = Math.floor(x0 - 4 - Math.abs(wind) * lick); x1 = Math.ceil(x1 + 4 + Math.abs(wind) * lick); y0 = Math.floor(y0 - lick * 1.3); y1 = Math.ceil(y1 + 1);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, F = new Float32Array(w * h), A = new Int32Array(h).fill(w), Z = new Int32Array(h).fill(-1);          // (A, Z: where each row's heat begins and ends)
  for (const [cx, cy, r, ht] of S) { const r2 = r * r; for (let y = Math.max(y0, Math.floor(cy - r)), yb = Math.min(y1, cy + r); y <= yb; y++) {
    const d0 = r2 - (y - cy) * (y - cy); if (d0 <= 0) continue; const hw = Math.sqrt(d0), xa = Math.max(x0, Math.ceil(cx - hw)), xb = Math.min(x1, Math.floor(cx + hw)), j = y - y0, o = j * w - x0; if (xb < xa) continue;
    if (xa - x0 < A[j]) A[j] = xa - x0; if (xb - x0 > Z[j]) Z[j] = xb - x0;
    for (let x = xa; x <= xb; x++) { const v = ht * (1.15 - 0.75 * (r2 - d0 + (x - cx) * (x - cx)) / r2); if (v > F[o + x]) F[o + x] = v; }
  } }
  // (2026-12-12) o.big: a fire the width of the field, painted into a picture of its own and laid down once, not a run at a time
  const B = o.big ? bzSheet(w, h) : null;
  const L = [0.22, 0.45, 0.72, 1], N1 = new Float64Array(w), N2 = new Float64Array(w), G = new Float64Array(w);
  q.globalAlpha = 1;
  for (let y = 0; y < h; y++) {
    const Y = y + y0, sw = Math.sin(t * 7 + Y * 0.21 + seed) * 1.6;
    // (the heat of this row: its own, and what licks up from below)
    let any = false, a = A[y], z = Z[y]; G.fill(0); for (let x = a; x <= z; x++) { G[x] = F[y * w + x]; if (G[x] > 0.12) any = true; }
    for (let k = 0; k < 4; k++) { const l = L[k] * lick, yy = Math.round(y + l); if (yy < 0 || yy >= h) continue; const m = 0.9 - 0.62 * L[k], sh = -wind * l + sw * L[k], xa = Math.max(0, Math.floor(A[yy] - sh) - 1), xb = Math.min(w - 1, Math.ceil(Z[yy] - sh) + 1); if (Z[yy] < 0) continue; a = Math.min(a, xa); z = Math.max(z, xb); for (let x = xa; x <= xb; x++) { const X = Math.round(x + sh); if (X < 0 || X >= w) continue; const b = F[yy * w + X] * m; if (b > G[x]) { G[x] = b; if (b > 0.12) any = true; } } }
    if (!any) continue;
    const wr = z - a + 1; bzNoiseRow(N1, x0 + a, wr, 4.4, (Y + t * 60) / 6.5, seed); bzNoiseRow(N2, x0 + a, wr, 2, (Y + t * 85) / 3.2, seed + 5);
    let run = 0, c0 = -1;
    for (let x = a; x <= z + 1; x++) {
      let c = -1;
      if (x <= z) {
        let v = G[x];
        if (v > 0.12) {
          v += (N1[x - a] - 0.5) * 0.5 + (N2[x - a] - 0.5) * 0.24 - cut * 1.05;
          if (v > 0.26) c = v > 1.12 ? 5 : v > 0.93 ? 4 : v > 0.74 ? 3 : v > 0.54 ? 2 : v > 0.38 ? 1 : 0;
        }
      }
      if (c !== c0) { if (c0 >= 0) { if (B) B.px.fill(BZ_CN()[c0], y * w + run, y * w + x); else { q.fillStyle = BZ_C[c0]; q.fillRect(x0 + run, Y, x - run, 1); } } run = x; c0 = c; }
    }
  }
  if (B) { B.g.putImageData(B.im, 0, 0); const sm = q.imageSmoothingEnabled; q.imageSmoothingEnabled = false; q.drawImage(B.c, 0, 0, w, h, x0, y0, w, h); q.imageSmoothingEnabled = sm; }
}
// a lump of coal, r big, turned by an; k how cold (0 bright .. 1 dead)
function bzCoal(q, x, y, r, k, an, sd) {
  const R = Math.ceil(r + 1), c = Math.cos(an), s = Math.sin(an), X = Math.round(x), Y = Math.round(y), f = i => BZ_COOL[clamp(Math.round(1 + i + k * 6), 0, 7)];
  q.globalAlpha = 1;
  for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) {
    const d = Math.hypot(xx, yy), e = r * (0.84 + 0.34 * hash2(Math.floor((Math.atan2(yy, xx) - an + 9) * 1.2), sd, 1)); if (d > e) continue;
    const u = xx * c + yy * s, v = -xx * s + yy * c, seam = Math.abs(v + Math.sin(u * 0.9 + sd) * r * 0.25), cr = Math.abs(u - r * 0.3 * Math.sin(v + sd));
    q.fillStyle = seam < r * 0.28 ? f(0) : cr < r * 0.2 ? f(1.2) : xx + yy < -r * 0.5 ? BZ_CRUST[0] : yy > r * 0.5 ? BZ_CRUST[2] : BZ_CRUST[1];
    q.fillRect(X + xx, Y + yy, 1, 1);
  }
}
const bzPx = (q, x, y, w, h, c, a = 1) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); q.globalAlpha = 1; };
// a shadow on the ground
function bzShade(q, x, y, r, a) { for (let j = -2; j <= 2; j++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - j * j / 6.5))); if (w > 0) bzPx(q, x - w, y + j, w * 2, 1, '#0c0506', a); } }

// coals thrown out of a point: they fall, bounce once, roll and lie breathing, then go black
FX_KINDS.bzScatter = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const z = j => hash2(i, j, e.seed), sd = e.dir ? e.dir * (z(1) < 0.75 ? 1 : -0.6) : i % 2 ? 1 : -1, vx = sd * e.sp * (0.3 + 0.9 * z(2)), up = e.sp * (0.8 + 1.1 * z(3)), g = 430, fy = e.fy + (z(4) - 0.4) * 9, r = (e.r || 2.3) * (0.75 + 0.6 * z(5));
    const t1 = (up + Math.sqrt(up * up + 2 * g * Math.max(1, fy - e.y))) / g, v1 = up * 0.3, t2 = 2 * v1 / g, s = dt - t1, gone = e.life - z(6) * 0.35;
    if (dt > gone) continue;
    let x, y, an;
    if (s < 0) { x = e.x + vx * dt; y = e.y - up * dt + g * dt * dt / 2; an = dt * 13 * sd; }
    else { const sl = 1 - Math.exp(-s * 5); x = e.x + vx * t1 + vx * 0.14 * sl; y = s < t2 ? fy - v1 * s + g * s * s / 2 : fy; an = sd * (t1 * 13 + sl * 2); }
    const cool = clamp(s / Math.max(0.1, gone - t1), 0, 1);
    bzCoal(q, x, y - r * 0.6, r, s < 0 ? 0 : cool * 0.95 - 0.12 * Math.max(0, Math.sin(dt * 5 + i)), an, i * 7 + (e.seed & 31));
  }
};
// Pour: the river. Coals run along the ground from x0 to x1, the front getting there at e.T1 (a heavy, slowing run), piling
// over one another; a bank of fire rides on it; behind it the bed cools to black
FX_KINDS.bzRiver = (q, e, u, dt, t) => {
  const T = e.t0 + dt, k = clamp(dt / (e.T1 - e.t0), 0, 1), f = 1 - Math.pow(1 - k, 1.5), D = e.x1 - e.x0, x = e.x0 + D * f, die = clamp((T - e.T2) / 0.9, 0, 1), n = Math.round(Math.abs(D * f)), dir = Math.sign(D) || 1, S = [];
  for (let i = 0; i <= n; i++) {          // the bed
    const px = e.x0 + dir * i, age = (n - i) / 110 + die, hw = (4.2 + 2.6 * bzNoise(px / 9, 1, e.seed)) * (i > n - 6 ? (n - i + 1) / 7 : 1) * (1 - die * 0.4), top = Math.round(e.y - hw * 0.8), H = Math.round(hw * 1.6);
    for (let j = 0; j < H; j++) {
      const edge = Math.min(j, H - 1 - j), v = 1.05 - age * 0.75 + (bzNoise((px - dir * t * 26) / 3.4, (top + j) / 2.2, e.seed + 3) - 0.5) * 1.1 - (edge < 1 ? 0.6 : 0);
      if (die > 0.6 && hash2(px, top + j, 3) < (die - 0.6) * 2.5) continue;
      bzPx(q, px, top + j, 1, 1, v > 1.1 ? BZ_C[4] : v > 0.85 ? BZ_C[3] : v > 0.6 ? BZ_C[2] : v > 0.35 ? BZ_C[1] : v > 0.12 ? BZ_C[0] : '#1c100e');
    }
  }
  for (let d = 0; d < n; d += 7) S.push([x - dir * d, e.y - 3, 5.5 * (1 - 0.5 * d / Math.max(40, n)), (1 - die) * (1.05 - 0.75 * d / Math.max(50, n))]);
  if (die < 0.95) bzBlaze(q, S, { t, seed: e.seed, lick: 13, wind: -dir * 0.5, cut: die * 0.8 });
  for (let i = 0; i < 12; i++) {
    const z = j => hash2(i, j, e.seed), back = z(1) * Math.min(n, 60), ph = t * (9 + 5 * z(2)) + i;
    bzCoal(q, x - dir * back, e.y + (z(3) - 0.5) * 6 - Math.max(0, Math.sin(ph)) * 4 * (1 - k * 0.6) * (1 - die) - 1, 2 + 1.4 * z(4), die * 0.95 + back / 160, dir * t * (k < 1 ? 11 : 0) + i, i * 5);
  }
};
// Pour: the pillar. Where the river pooled, the ground goes up in one column of fire
FX_KINDS.bzPillar = (q, e, u, dt, t) => {
  const up = easeOut(clamp(dt / 0.13, 0, 1)), die = clamp((dt - 0.3) / (e.life - 0.3), 0, 1), H = e.h * up * (1 + die * 0.35), S = [];
  for (let i = 0; i <= 13; i++) {
    const f = i / 13; if (f < die * 1.05) continue;
    S.push([e.x + Math.sin(f * 4 - t * 11) * 2.5 * f, e.y - H * f, e.w * (f < 0.14 ? 1.25 : 1.02 - 0.62 * f) * (1 - die * 0.45), 1.25 - 0.45 * f - die * 0.3]);
  }
  bzBlaze(q, S, { t, seed: e.seed, lick: 22, cut: die * 0.5 });
};
// low fire round the feet, in front of whoever stands in it
FX_KINDS.bzSkirt = (q, e, u, dt, t) => {
  const S = [], k = clamp(dt / e.life, 0, 1), w = e.w * easeOut(clamp(dt / 0.1, 0, 1));
  for (let i = -3; i <= 3; i++) S.push([e.x + i * w / 3, e.y + 2 - Math.abs(i) * 0.5, 4.5 * (1 - Math.abs(i) * 0.1) * (1 - k * 0.5), 1 - k * 0.4]);
  bzBlaze(q, S, { t, seed: e.seed, lick: 9, cut: k * 0.75 });
};
// Coal Shovel: a load, turning over in the air as one clump, its fire streaming behind it
const bzLob = (e, s) => ({ x: lerp(e.x0, e.x1, s), y: lerp(e.y0, e.y1, s) - e.h * 4 * s * (1 - s) });
FX_KINDS.bzLoad = (q, e, u, dt, t) => {
  const s = clamp(dt / e.D, 0, 1), P = bzLob(e, s), S = [];
  for (let j = 0; j < 15; j++) { const g = s - j * 0.022; if (g < 0) break; const Q = bzLob(e, g); S.push([Q.x, Q.y, 7.5 * (1 - j / 17), 1.1 - j * 0.055]); }
  bzBlaze(q, S, { t, seed: e.seed, lick: 7 });
  for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + dt * 9 * -e.dir, r = i ? 4.6 : 0, l = 1 + 0.5 * s * hash2(i, 2, e.seed); bzCoal(q, P.x + Math.cos(an) * r * l, P.y + Math.sin(an) * r * 0.85 * l, 2.2 + hash2(i, 1, e.seed), 0, an * 1.5, i * 9); }
};
FX_KINDS.bzLoadShade = (q, e, u, dt) => { const s = clamp(dt / e.D, 0, 1); bzShade(q, lerp(e.x0, e.x1, s), e.y, 4 + 11 * s, 0.25 + 0.5 * s); };
// where a load lands: a crown, the fire thrown out flat to both sides and up at its rim, its middle already dropping
FX_KINDS.bzCrown = (q, e, u, dt, t) => {
  const k = clamp(dt / e.life, 0, 1), go = easeOut(clamp(dt / 0.16, 0, 1)), S = [];
  for (let i = -5; i <= 5; i++) { const f = i / 5, a = Math.abs(f); S.push([e.x + f * e.r * (0.35 + 0.75 * go), e.y - (3 + 15 * a * Math.sin(Math.min(1, k * 1.7) * Math.PI) + 7 * (1 - a) * (1 - go)), (3.4 + 3 * a) * (1 - k * 0.55), 1.15 - k * 0.5]); }
  bzBlaze(q, S, { t, seed: e.seed, lick: 12, cut: k * k * 0.8 });
};
// Feed: one bright coal through the air, a thin ribbon of fire after it
FX_KINDS.bzLobbed = (q, e, u, dt, t) => {
  const s = clamp(dt / e.D, 0, 1), to = e.to && e.to(); if (to) { e.x1 = to.x; e.y1 = to.y; }
  const P = bzLob(e, s), S = [];
  for (let j = 0; j < 18; j++) { const g = s - j * 0.02; if (g < 0) break; const Q = bzLob(e, g); S.push([Q.x, Q.y, 4.4 * (1 - j / 20), 1.15 - j * 0.05]); }
  bzBlaze(q, S, { t, seed: e.seed, lick: 5 }); bzCoal(q, P.x, P.y, 3.1, -0.1, -e.dir * dt * 12, 4);
};
// Feed: the whelp fed: the heat goes off it along the ground in one ring of fire
FX_KINDS.bzStoked = (q, e, u, dt, t) => {
  const v = e.v, k = clamp(dt / e.life, 0, 1), S = [], r = (12 + 30 * easeOut(k)) * (v.u.kind === 'drake' ? 1.8 : 1);
  for (let i = 0; i < 54; i++) { const an = i / 54 * TAU, z = clamp(bzNoise(i / 4, t * 2, 5) * 1.6 - 0.3, 0.1, 1.1); S.push([v.x + Math.cos(an) * r, v.y + 1 + Math.sin(an) * r * 0.3, (2 + 3 * z) * (1 - k * 0.6), 0.7 + 0.4 * z - k * 0.4]); }
  bzBlaze(q, S, { t, seed: e.seed, lick: 10 + 6 * k, cut: k * k });
};
// Hot Coal: the belch. A jet of fire from its mouth that opens into rolling balls; it thins away from the mouth first
FX_KINDS.bzBelch = (q, e, u, dt, t) => {
  const S = [], R = e.reach;
  for (let i = 0; i < 16; i++) {
    const st = i * e.len / 16, a = (dt - st) / 0.3; if (a < 0 || a > 1.25) continue;
    const f = Math.min(1, 1 - Math.pow(1 - Math.min(1, a), 2)), z = hash2(i, 1, e.seed) - 0.5;
    S.push([e.x + e.dir * R * f, e.y + e.fall * f * f + z * 14 * f - 7 * Math.max(0, a - 0.5), (2.6 + e.r * f) * (a > 0.65 ? Math.max(0.1, 1 - (a - 0.65) * 1.5) : 1), 1.3 - 0.75 * a]);
  }
  bzBlaze(q, S, { t, seed: e.seed, lick: 9, wind: e.dir * 0.3 });
};
// Fire Walk: the spilled coals burning along the ground from x0 to x1. front: the low row that burns before its legs
FX_KINDS.bzWall = (q, e, u, dt, t) => {
  const T = e.t0 + dt, run = clamp(dt / 0.4, 0, 1), die = clamp((T - e.T2) / 0.7, 0, 1), D = e.x1 - e.x0, n = Math.max(2, Math.round(Math.abs(D) / 3.5)), S = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n; if (f > run) break;
    const x = e.x0 + D * f, g = clamp((run - f) * 4, 0, 1), z = clamp(bzNoise(x / 9, t * 1.6, e.seed) * 1.5 - 0.25, 0.05, 1.1), h = (e.front ? 5 : 20) * (0.45 + 0.9 * z) * g * (1 - die * 0.7);
    if (!e.front && i % 2) bzCoal(q, x + (hash2(i, 1, 5) - 0.5) * 6, e.y + (hash2(i, 2, 5) - 0.5) * 5, 2.4 + hash2(i, 3, 5), die * 0.9, i, i * 3);
    for (let j = 0; j <= 2; j++) S.push([x, e.y - 2 - h * j / 2, (e.front ? 2.2 + 3.4 * z : 7) * (1 - j * 0.24) * (1 - die * 0.5), (e.front ? 0.72 + 0.4 * z : 1.1) - j * 0.16]);
  }
  bzBlaze(q, S, { t, seed: e.seed, lick: e.front ? 10 : 18, cut: die * 0.8 });
};
// Fire Walk: the pot rings. The sound itself, seen: thin bronze rings shivering out of the iron, one after another
FX_KINDS.bzToll = (q, e, u, dt) => {
  for (let i = 0; i < 4; i++) {
    const a = (dt - i * 0.085) / 0.5; if (a < 0 || a > 1) continue;
    const r = 9 + 46 * easeOut(a), C = a < 0.2 ? '#ffffff' : a < 0.45 ? '#ffe0a0' : a < 0.7 ? '#d89a4a' : '#7a4a22', N = Math.ceil(r * 5);
    for (let j = 0; j < N; j++) {
      const an = j / N * TAU; if (hash2(j >> 2, i, e.seed) < a * 1.25 - 0.35) continue;
      const w = r + Math.sin(an * 14 + dt * 60) * 1.8 * (1 - a);
      bzPx(q, e.x + Math.cos(an) * w, e.y + Math.sin(an) * w * 0.8, 1, 1, C, a > 0.75 ? 0.5 : 1);
      if (i === 0 && a < 0.5) bzPx(q, e.x + Math.cos(an) * (w - 1), e.y + Math.sin(an) * (w - 1) * 0.8, 1, 1, '#ffc04a', 0.75);
    }
  }
};
// the pot it set down, burning on after it has gone
FX_KINDS.bzLeft = (q, e, u, dt, t) => {
  const f = clamp(1 - dt / 26, 0.12, 1), x = Math.round(e.x), y = Math.round(e.y), I = ['#08080a', '#17171c', '#2c2c34', '#54545f'];
  for (let j = -10; j <= 10; j++) { const w = Math.round(13 * Math.sqrt(1 - j * j / 112)); for (let i = -w; i <= w; i++) { const l = -i / 26 - j / 11 + (hash2(i, j, 5) - 0.5) * 0.25; bzPx(q, x + i, y + j, 1, 1, Math.abs(i) > w - 1 || j > 8 ? I[0] : l > 0.6 ? I[2] : l > -0.3 ? I[1] : I[0]); } }
  for (let i = -2; i <= 2; i++) bzPx(q, x + i * 4 - 1, y - 1, 2, 5 - Math.abs(i), Math.sin(t * 3 + i) > 0.2 ? BZ_C[2] : BZ_C[1]);
  bzPx(q, x - 13, y - 9, 26, 3, I[2]); bzPx(q, x - 12, y - 10, 24, 1, BZ_C[2]);
  bzBlaze(q, [[x, y - 12, 8, 1.1], [x - 5, y - 11, 5, 1], [x + 5, y - 11, 5, 1], [x + 1, y - 12 - 7 * f, 5 * f + 1, 1]], { t, seed: e.seed, lick: 5 + 13 * f });
};

// ---------------------------------------------------------------- Offering: the dragon
// Where it is at fight time T: a smooth line through its way points [T, x, y]
function bzWay(P, T) {
  const n = P.length;
  if (T <= P[0][0]) return { x: P[0][1], y: P[0][2] };
  if (T >= P[n - 1][0]) return { x: P[n - 1][1], y: P[n - 1][2] };
  let i = 0; while (P[i + 1][0] < T) i++;
  const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)], h = c[0] - b[0], s = (T - b[0]) / h, s2 = s * s, s3 = s2 * s;
  const r = j => { const m0 = (c[j] - a[j]) / Math.max(0.01, c[0] - a[0]) * h, m1 = (d[j] - b[j]) / Math.max(0.01, d[0] - b[0]) * h; return (2 * s3 - 3 * s2 + 1) * b[j] + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * c[j] + (s3 - s2) * m1; };
  return { x: r(1), y: r(2) };
}
// Its body is the pot's fire drawn out long: thick behind the head, thinning to a whip; the head dark-eyed, horned, its jaws
// open on the dive
FX_KINDS.bzDragon = (q, e, u, dt, t) => {
  const T = e.t0 + dt, end = e.P[e.P.length - 1][0], die = clamp((T - end) / 0.4, 0, 1), S = [], LEN = 120, B = [];
  let p = bzWay(e.P, T), run = 0, s = T; B.push([p.x, p.y, 0]);
  while (run < LEN && s > e.t0) { s -= 0.006; const n = bzWay(e.P, s); run += Math.hypot(n.x - p.x, n.y - p.y); p = n; B.push([p.x, p.y, run]); }
  let last = -9;
  for (const [x, y, d] of B) {
    if (d - last < 3) continue; last = d;
    const f = d / LEN; if (f < die * 1.1) continue;
    const wv = Math.sin(d * 0.11 - T * 13) * 3.2 * f;
    S.push([x + wv * 0.4, y + wv, (f < 0.12 ? 6 + f * 16 : 8 * Math.pow(Math.max(0, 1 - f), 0.7) + 1.2) * (1 - die * 0.5), 0.98 - 0.4 * f]);
  }
  bzBlaze(q, S, { t, seed: e.seed, lick: 9, cut: die * 0.6 });
  if (die > 0.2 || B.length < 4) return;
  // the head, along the way it is going (x forward along the snout, y down toward its jaw)
  const b = B.find(c => c[2] > 7) || B[B.length - 1], an = Math.atan2(B[0][1] - b[1], B[0][0] - b[0]), c = Math.cos(an), n = Math.sin(an), up = c < 0 ? -1 : 1, hx = B[0][0], hy = B[0][1];
  const near = e.L.reduce((m, L) => Math.min(m, Math.abs(T - L)), 9), J = 5 * clamp(1 - (near - 0.08) / 0.2, 0.15, 1);
  const Z = 1.45, at = (x, y) => [hx + (c * x - n * y * up) * Z, hy + (n * x + c * y * up) * Z], poly = (Q, C) => A1FX.poly(q, Q.map(([x, y]) => at(x, y)), C);
  const D = '#3a0c04', O = '#c8400c';
  poly([[-6, -4], [-21, -15], [-9, -9], [1, -7.5]], D); poly([[-6, -5], [-18.5, -13], [-8, -7.5], [0, -6]], '#ffe08a'); poly([[-8, 0], [-20, -6], [-9, -5]], D); poly([[-8, -1], [-17.5, -5], [-9, -4]], '#ff8420');
  poly([[-10, -6], [-2, -8.8], [6, -6.6], [15.5, -4], [16.5, 1.5], [4, 2], [-4, 7.2], [-11, 6]], D);
  poly([[-9, -4.6], [-2, -7.2], [5.5, -5.2], [14, -2.6], [14.8, 0.3], [3, 0.6], [-4, 5.6], [-10, 4.6]], O); poly([[-8, -4], [-2, -6.3], [5, -4.3], [13, -2], [13, -0.6], [3, -0.4], [-4, 3.6], [-9, 3]], '#ffc04a'); poly([[-6, -3.6], [-2, -5.4], [5, -3.6], [11, -1.8], [2, -2], [-4, 0.5]], '#fff0b0');
  poly([[-5, 3], [3, 1.6 + J * 0.4], [13, 1.8 + J], [11, 5.4 + J], [1, 6 + J * 0.6], [-6, 7]], D); poly([[-3, 3.8], [3, 2.8 + J * 0.4], [11.4, 2.8 + J], [10, 4.3 + J], [1, 4.8 + J * 0.6]], '#ff8420');
  for (const x of [12, 8, 5]) { const z = at(x, 1.6); bzPx(q, z[0], z[1], 1, 2, '#ffffff'); }
  const ey = at(1.5, -3), e2 = at(0, -3.4), ns = at(12, -1.8);
  bzPx(q, ey[0] - 1, ey[1], 3, 2, '#1a0402'); bzPx(q, e2[0], e2[1] - 1, 2, 1, '#1a0402'); bzPx(q, ns[0], ns[1], 1, 1, '#a82a08');
};
// where it goes through someone: the fire tears open along its way
FX_KINDS.bzRend = (q, e, u, dt, t) => {
  const k = clamp(dt / e.life, 0, 1), S = [], go = easeOut(clamp(dt / 0.1, 0, 1));
  for (let i = -6; i <= 6; i++) { const f = i / 6; S.push([e.x + Math.cos(e.an) * f * 30 * go + Math.sin(f * 5) * 2, e.y + Math.sin(e.an) * f * 30 * go - k * 9, 6.5 * (1 - Math.abs(f) * 0.85) * (1 - k * 0.6) + 0.8, 1.35 - k * 0.6]); }
  bzBlaze(q, S, { t, seed: e.seed, lick: 8, cut: k * k * 0.8 });
};
for (const k of ['bzRiver', 'bzPillar', 'bzCrown', 'bzLoadShade', 'bzStoked', 'bzWall', 'bzLeft']) FX_FLOOR.add(k);

// a point on it at fight time T of its move: pick(G)
function bzAt(a, T, pick) {
  const p = poseAt(actionKeys(a), BZ_POSES, 'idle', View.dispTime ? View.dispTime(a, T) : T), P = pick(bzRig(p)), S = View.strikeAt(a), k = p.adv || 0, fy = lerp(a.actor.y, S.y, k);
  return { x: lerp(a.actor.x, S.x, k) + View.dirOf(a.actor) * P.x, y: fy + P.y, fy };
}
const bzBite = v => { if (v.u.kind === 'coaltoad') return toadMouth(v); const m = whPt(View, v, WH_MOUTH, 1); return { x: m.x, y: m.y }; };

ART.brazier.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return;
  const id = a.id, T0 = a.t0, live = i => !(a.done && i >= a.bi), sd = k => Math.floor(T0 * 37 + k * 17) & 127, play = (n, T, o) => Sfx.play(n, T - t, o);
  const light = (x, y, r, t0, life, al = 0.4, o) => V.lights.push(Object.assign({ x, y, r, col: [255, 140, 60], a: al, t0, life }, o)), shake = (t0, amp, len = 0.12) => { V.shake = { t0, amp, dir, len }; };
  const scat = (x, y, fy, n, sp, t0, o) => Fx.kind('bzScatter', Object.assign({ x, y, fy, n, sp, dir, t0, life: 1.7, seed: sd(n + x) }, o));
  const blast = (x, y, R, t0, o) => Fx.kind('a2Blast', Object.assign({ floor: true, x, y, R, n: 8, t0, life: 0.7, seed: sd(1) % 3 + 1, T: ['#8d8087', '#5d5159', '#3c333c', '#251f28', '#120e15'], hot: 0.9 }, o));
  const thud = (x, y, t0) => { Fx.dust({ x, y, dir: 1, n: 4, t0 }); Fx.dust({ x, y, dir: -1, n: 4, t0 }); };
  const hit = (b, up = 20) => { const v = V.of(b.tgt || a.target); return v ? { x: v.x, y: v.u.y - up, fy: v.u.y, v } : null; };

  if (id === 'bzPour' && a.blows[0]) {
    const b = a.blows[0], L = b.L, c = hit(b), Tl = T0 + 1.2;
    if (due('li', T0 + 0.1)) play('bzShift', T0 + 0.1);
    if (due('hi', T0 + 0.55)) play('bzHeave', T0 + 0.55);
    if (c && due('po', Tl - 0.12)) {
      const p = bzAt(a, Tl, G => ({ x: G.mouth.x + 14, y: G.mouth.y }));
      play('bzPour', Tl - 0.12); thud(p.x, av.u.y, Tl); light(p.x, av.u.y - 10, 60, Tl, 0.6, 0.3);
      Fx.kind('bzRiver', { x0: p.x, x1: c.x - dir * 4, y: c.fy + 1, t0: Tl, T1: L - 0.2, T2: L + 0.15, life: 2.2, seed: sd(2) });
    }
    if (c && live(0) && due('pl', L - 0.02)) {
      play('bzGoUp', L - 0.02); light(c.x, c.fy - 30, 110, L, 0.5, 0.55); shake(L, 2.4, 0.2);
      Fx.kind('bzPillar', { x: c.x, y: c.fy + 2, w: 13, h: 74, t0: L - 0.02, life: 0.85, seed: sd(3) }); Fx.kind('bzSkirt', { x: c.x, y: c.fy + 2, w: 17, t0: L, life: 0.7, seed: sd(4) });
      blast(c.x, c.fy + 1, 30, L + 0.04, { sq: 0.55, n: 10 }); scat(c.x, c.fy - 8, c.fy + 2, 8, 95, L, { dir: 0 });
    }
  }
  if (id === 'bzShovel') {
    if (due('sd', T0 + 0.34)) { const p = bzAt(a, T0 + 0.34, G => G.pot); play('bzSet', T0 + 0.34); thud(p.x, av.u.y, T0 + 0.34); shake(T0 + 0.34, 0.8); }
    if (due('dr', T0 + 0.5)) play('bzDraw', T0 + 0.5);
    a.blows.forEach((b, i) => {
      const L = b.L, R = L - BZ_LOB, c = hit(b); if (!c) return;
      if (due('dg' + i, R - 0.24)) { const p = bzAt(a, R - 0.2, G => G.mouth); play('bzDig', R - 0.24); scat(p.x, p.y, av.u.y, 3, 44, R - 0.18, { r: 1.7, life: 1.1 }); }
      if (due('th' + i, R)) {
        const p = bzAt(a, R, G => G.blade); play('bzHeave2', R);
        Fx.kind('bzLoad', { x0: p.x, y0: p.y, x1: c.x + 2, y1: c.y, h: 46, D: L - R, hit: L, t0: R, life: L - R, dir, seed: sd(i + 6) }); Fx.kind('bzLoadShade', { x0: p.x, x1: c.x + 2, y: c.fy + 1, D: L - R, t0: R, life: L - R });
      }
      if (live(i) && due('la' + i, L)) {
        play('bzLand', L, { i }); Fx.kind('bzCrown', { x: c.x, y: c.fy, r: 24, t0: L, life: 0.55, seed: sd(i + 9) });
        blast(c.x + 1, c.y, 17, L, { n: 7 }); scat(c.x, c.y, c.fy + 2, 5, 62, L, { dir: 0, seed: sd(i * 5) }); light(c.x, c.y, 64, L, 0.3, 0.45); shake(L, 1.3);
      }
    });
    const E = a.blows[a.blows.length - 1]; if (E && due('up', E.L + 1.1)) play('bzShift', E.L + 1.1);
  }
  if (id === 'bzFeed') {
    const w = a.feedTo, wv = w && V.of(w);
    if (due('pi', T0 + 0.45)) { const p = bzAt(a, T0 + 0.5, G => G.mouth); play('bzPick', T0 + 0.45); scat(p.x, p.y, av.u.y, 2, 30, T0 + 0.5, { r: 1.5, life: 1 }); }
    if (wv && due('to', T0 + 0.97)) {
      const R = T0 + 0.97, C = T0 + BZ_CATCH, p = bzAt(a, R, G => G.handL), m = bzBite(wv); play('bzToss', R);
      Fx.kind('bzLobbed', { x0: p.x, y0: p.y, x1: m.x, y1: m.y, to: () => bzBite(wv), h: 26, D: C - R, t0: R, life: C - R, dir: Math.sign(m.x - p.x) || 1, seed: sd(1) });
    }
  }
  if (id === 'bzCough' && a.blows[0]) {
    const L = a.blows[0].L;
    if (due('pi', T0 + 0.4)) play('bzPick', T0 + 0.4);
    if (due('gu', T0 + 0.74)) { play('bzGulp', T0 + 0.74); }
    if (due('sw', L - 0.34)) play('bzSwell', L - 0.34, { dur: 0.3 });
    if (live(0) && due('co', L - 0.07)) {
      const p = bzAt(a, L, G => G.lips), c = hit(a.blows[0]), R = c ? Math.abs(c.x - p.x) + 12 : 50;
      play('bzBelch', L - 0.05); Fx.kind('bzBelch', { x: p.x, y: p.y, reach: R, fall: c ? c.y + 2 - p.y : 10, r: 11, len: 0.3, dir, t0: L - 0.07, life: 0.75, seed: sd(2) });
      if (c) { blast(c.x, c.y, 24, L, { n: 9, a0: dir < 0 ? -260 : -80, a1: dir < 0 ? -100 : 80 }); scat(c.x, c.y, c.fy, 4, 58, L, { r: 1.8 }); light(c.x, c.y, 84, L - 0.05, 0.45, 0.5); }
      shake(L, 1.6, 0.16);
    }
    if (live(0) && a.blows[0].grade !== 'clean' && due('c2', L + 0.4)) {          // (not while a perfect block's counter is landing on it)
      const p = bzAt(a, L + 0.44, G => G.lips), c2fy = p.fy; play('bzHack', L + 0.4);
      Fx.kind('bzBelch', { x: p.x, y: p.y, reach: 15, fall: 4, r: 3, len: 0.05, dir, t0: L + 0.42, life: 0.3, seed: sd(3) }); scat(p.x + dir * 5, p.y, c2fy, 3, 46, L + 0.45, { r: 1.6, life: 1.2 });
    }
  }
  if (id === 'bzWalk' && a.blows[0]) {
    const b = a.blows[0], L = b.L, c = hit(b);
    if (due('st', T0 + 0.72)) { const p = bzAt(a, T0 + 0.72, G => G.pot); play('bzSet', T0 + 0.72); thud(p.x, p.fy, T0 + 0.72); shake(T0 + 0.72, 0.8); }
    if (c && due('ti', T0 + 0.88)) {
      const p = bzAt(a, T0 + 0.92, G => ({ x: G.pot.x + 6, y: 0 })), x1 = c.x - dir * 10, w = { x0: p.x - dir * 6, x1, t0: T0 + 0.9, T2: L + 0.2, life: L - T0 + 0.1, seed: sd(1) };
      play('bzPour', T0 + 0.88); light((p.x + x1) / 2, c.fy - 16, 96, T0 + 0.95, L - T0 - 0.6, 0.35);
      Fx.kind('bzWall', Object.assign({ y: c.fy - 1 }, w)); Fx.kind('bzWall', Object.assign({}, w, { y: c.fy + 3, front: true, seed: sd(2), floor: false }));
    }
    [1.45, 1.85, 2.25].forEach((s, i) => { if (due('w' + i, T0 + s)) { play('bzTread', T0 + s, { i }); shake(T0 + s, 0.9 + i * 0.3, 0.08); } });
    if (due('ra', L - 0.5)) play('bzHeave', L - 0.5);
    if (c && live(0) && due('be', L)) {
      play('bzBell', L); Fx.kind('bzToll', { x: c.x - dir * 6, y: c.y - 8, t0: L, life: 0.8, seed: sd(3) }); blast(c.x - dir * 3, c.fy + 1, 34, L, { sq: 0.6, n: 11 });
      scat(c.x - dir * 6, c.y - 4, c.fy + 2, 11, 110, L, { dir: 0, r: 2.6 }); thud(c.x, c.fy, L); light(c.x, c.y, 120, L, 0.4, 0.55); shake(L, 3.4, 0.28);
      Fx.kind('bzSkirt', { x: c.x, y: c.fy + 2, w: 20, t0: L + 0.02, life: 0.6, seed: sd(4) });
    }
  }
  if (id === 'bzOffer') {
    const R = T0 + 1.62;
    if (due('kn', T0 + 0.42)) { play('bzSet', T0 + 0.42); thud(av.x, av.u.y, T0 + 0.42); }
    if (due('ch', T0 + 0.6)) play('bzChant', T0 + 0.6, { dur: 1.7 });
    if (due('ri', T0 + 1.2)) play('bzRise', T0 + 1.2);
    if (due('dr', R)) {
      const p = bzAt(a, R, G => G.mouth), P = [[R, p.x, p.y], [R + 0.14, p.x - dir * 10, p.y - 24], [R + 0.3, p.x + dir * 8, p.y - 44], [R + 0.46, p.x + dir * 44, p.y - 40]];
      // through each in turn: in from above and behind its shoulder, low over the ground past them, and up round to the next
      a.blows.forEach((b, i) => {
        const c = hit(b, 22), n = a.blows[i + 1], g = n ? n.L - b.L : 0.6; if (!c) return;
        if (i) P.push([b.L - 0.16, c.x - dir * 34, c.y - 44]);
        P.push([b.L, c.x, c.y], [b.L + 0.1, c.x + dir * 27, c.y + 8]);
        if (n) P.push([b.L + 0.1 + (g - 0.26) * 0.5, c.x + dir * 40, c.y - 46]); else P.push([b.L + 0.28, c.x + dir * 44, c.y - 34], [b.L + 0.5, c.x + dir * 8, c.y - 86]);
      });
      a.bzP = P; Fx.kind('bzDragon', { P, L: a.blows.map(b => b.L), t0: R, life: P[P.length - 1][0] - R + 0.45, seed: sd(1) }); light(p.x, p.y - 20, 110, R, 0.6, 0.5);
    }
    a.blows.forEach((b, i) => {
      const c = hit(b, 22), L = b.L; if (!c || !a.bzP) return;
      if (due('sw' + i, L - 0.2)) play('bzDive', L - 0.2, { i });
      if (live(i) && due('th' + i, L)) {
        const p0 = bzWay(a.bzP, L - 0.02), p1 = bzWay(a.bzP, L + 0.02); play('bzThrough', L, { i });
        Fx.kind('bzRend', { x: c.x, y: c.y, an: Math.atan2(p1.y - p0.y, p1.x - p0.x), t0: L, life: 0.42, seed: sd(i + 2) }); Fx.kind('bzSkirt', { x: c.x + dir * 8, y: c.fy + 2, w: 15, t0: L + 0.05, life: 0.5, seed: sd(i + 5) });
        Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: 0.2, n: 10, speed: 150, t0: L, tones: BZ_HOT }); light(c.x, c.y, 80, L, 0.35, 0.5); shake(L, 1.3 + i * 0.4, 0.14);
      }
    });
  }
};

// ---------------------------------------------------------------- the whelp at its side: it watches the coal, and snaps it up
{
  const id0 = ART.whelp.idle;
  ART.whelp.idle = function (p, t, id, c) {
    id0.call(this, p, t, id, c);
    const F = View.F, a = F && F.act, u = c && c.u;
    if (!a || !a.feedTo || !u || a.feedTo !== u || u.down) return;
    const s = t - a.t0, C = BZ_CATCH, see = castBump(s, 0.35, C - 0.1, 0.25, 0.12), gather = castBump(s, C - 0.42, C - 0.16, 0.2, 0.1), up = castBump(s, C - 0.16, C + 0.02, 0.14, 0.2), gulp = castBump(s, C + 0.22, C + 0.6, 0.12, 0.3);
    if (a.actor.x > u.x) p.yaw += (150 - p.yaw) * smooth(clamp(s / 0.4, 0, 1)) * (1 - smooth(clamp((s - C - 0.35) / 0.4, 0, 1)));          // (it turns round to look at whoever is feeding it)
    p.head += 22 * see; p.neck += 10 * see; p.tail += 10 * see * Math.sin(t * 14); p.crouch += 4 * gather; p.lean += 4 * gather;
    p.rise = (p.rise || 0) + 7 * up; p.lean -= 16 * up; p.head += 8 * up; p.jaw = Math.max(p.jaw * (1 - gulp), 1.1 * castBump(s, C - 0.2, C - 0.01, 0.14, 0.04)); p.wing += 40 * up; p.fold = Math.min(p.fold, 1 - up);
    p.head += 14 * gulp; p.neck += 8 * gulp; p.throat = Math.max(p.throat || 0, gulp);
  };
}
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type !== 'bzStoke' || e.spent) return r;
    const v = this.of(e.unit); if (!v) return r;
    const m = e.unit.kind === 'whelp' ? bzBite(v) : e.unit.kind === 'drake' ? tmPt(v, 'mouth') : { x: v.x, y: v.y - 30 };
    Sfx.play('bzSnap', 0); Sfx.play('bzStoke', 0.3); Fx.star({ x: m.x, y: m.y, t0: e.t, size: 5 });
    Fx.kind('bzScatter', { x: m.x, y: m.y, fy: v.u.y, n: 3, sp: 42, dir: 0, r: 1.5, t0: e.t, life: 1, seed: 9 }); Fx.kind('bzStoked', { v, t0: e.t + 0.3, life: 0.6, seed: 12 });
    this.lights.push({ x: v.x, y: v.y - 20, r: 70, col: [255, 140, 60], a: 0.45, t0: e.t + 0.3, life: 0.5 });
    this.num(e.unit, null, 0, 'STOKED', 'weak', e.t + 0.42);
    return r;
  };
}

// ---------------------------------------------------------------- its entrance and its fall
// It trudges in bowed under the weight, slowly; sets its feet; the pot sinks and it hitches it back up; the fire jumps and
// settles.
ARRIVE.brazier = {
  len: 2.2, keys: [[0, 'arWalk', 0], [1.3, 'arWalk', 0], [1.52, 'arPlant', 0.2, 'in'], [1.85, 'arSteady', 0.26, 'out'], [2.2, 'idle', 0.32]],
  at(v, s) { return { dx: s < 1.4 ? lerp(LIFE.edge(v, 60), 0, 1 - Math.pow(1 - clamp(s / 1.4, 0, 1), 1.25)) : 0 }; },
  cues: [[0.1, () => Sfx.play('bzChant', 0, { dur: 1.2 })],
    [1.5, (V, v, t) => {
      const G = bzRig(BZ_POSES.arPlant), s = V.dirOf(v.u); Sfx.play('bzSet'); V.shake = { t0: t, amp: 1, dir: -1, len: 0.1 };
      for (const d of [-1, 1]) Fx.dust({ x: v.u.x + d * 8, y: v.u.y, dir: d, n: 4, t0: t });
      Fx.kind('bzScatter', { x: v.u.x + s * G.mouth.x, y: v.u.y + G.mouth.y, fy: v.u.y, n: 3, sp: 34, dir: s, r: 1.7, t0: t, life: 1.2, seed: 5 });
    }], [1.7, () => Sfx.play('bzShift')]],
};
// Its knee goes; it gets the pot down gently first, in both hands; a pat on its side; then it bows over and is still. The
// fire burns on after it has gone.
FALL.brazier = {
  len: 2.6, lie: 0.5, keys: [[0, 'flJolt', 0.1, 'out'], [0.2, 'flJolt', 0], [0.6, 'flKnee', 0.38, 'in'], [1.05, 'flSet', 0.4], [1.45, 'flPat', 0.3, 'out'], [1.7, 'flPat', 0], [2.3, 'flBow', 0.6], [2.6, 'flOut', 0.3]],
  cues: [[0.05, () => Sfx.play('bzShift')],
    [0.58, (V, v, t) => { Sfx.play('bzTread'); V.shake = { t0: t, amp: 1, dir: 1, len: 0.1 }; for (const d of [-1, 1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: d, n: 4, t0: t }); }],
    [1.05, () => Sfx.play('bzSetSoft')], [1.45, () => Sfx.play('bzPat')],
    [1.75, (V, v, t) => { const d = V.dirOf(v.u); Sfx.play('bzChant', 0, { dur: 0.9, low: true }); Fx.kind('bzLeft', { x: v.u.x + d * 28, y: v.u.y - 10, dir: d, t0: t, life: 90, seed: 4 }); }]],
};

// ---------------------------------------------------------------- sounds: coals shifting, the shovel's scrape, iron, and one low held note
Object.assign(SOUNDS, {
  bzStep(S, t) { S.thump(t, { f0: 92, f1: 42, dur: 0.16, gain: 0.16 }); S.debris(t + 0.02, 3, 0.08, 1100, 2400, 0.02); },
  bzTread(S, t, o = {}) { S.thump(t, { f0: 84 - 6 * (o.i || 0), f1: 36, dur: 0.24, gain: 0.26 + 0.05 * (o.i || 0) }); S.debris(t, 8, 0.2, 900, 2600, 0.04); S.fire(t, { dur: 0.5, f0: 260, fp: 1300, f1: 300, gain: 0.09, attack: 0.03 }); },
  bzShift(S, t) { S.debris(t, 12, 0.35, 900, 2600, 0.05); S.noise(t, 0.3, { filter: 'lowpass', f0: 700, f1: 260, gain: 0.04, attack: 0.04 }); },
  bzSlop(S, t) { S.debris(t, 8, 0.2, 1300, 3200, 0.05); S.fire(t, { dur: 0.3, f0: 400, fp: 1500, f1: 400, gain: 0.06, attack: 0.02 }); },
  bzSet(S, t) { S.thump(t, { f0: 120, f1: 48, dur: 0.18, gain: 0.24 }); S.ring(t, { f: 310, dur: 0.45, gain: 0.07, parts: [1, 2.3, 3.9] }); S.debris(t + 0.03, 8, 0.2, 1000, 2800, 0.05); },
  bzSetSoft(S, t) { S.thump(t, { f0: 110, f1: 55, dur: 0.14, gain: 0.12 }); S.ring(t, { f: 300, dur: 0.35, gain: 0.03, parts: [1, 2.3] }); S.debris(t + 0.05, 5, 0.25, 1000, 2400, 0.025); },
  bzPat(S, t) { for (const d of [0, 0.16]) { S.thump(t + d, { f0: 200, f1: 120, dur: 0.06, gain: 0.08 }); S.ring(t + d, { f: 420, dur: 0.2, gain: 0.02, parts: [1, 2.4] }); } },
  bzHeave(S, t) { S.swish(t, { dur: 0.4, f0: 160, fp: 520, f1: 240, q: 0.8, gain: 0.1, peak: 0.6 }); S.debris(t, 6, 0.3, 900, 2200, 0.04); },
  bzHeave2(S, t) { S.swish(t, { dur: 0.26, f0: 220, fp: 1100, f1: 400, q: 1, gain: 0.14, peak: 0.45 }); S.fire(t, { dur: 0.55, f0: 260, fp: 1400, f1: 420, gain: 0.08, attack: 0.05 }); },
  bzPour(S, t) { S.debris(t, 34, 0.7, 700, 3000, 0.05); S.fire(t, { dur: 0.9, f0: 240, fp: 1300, f1: 500, gain: 0.14, attack: 0.08, hold: 0.6 }); S.noise(t, 0.7, { filter: 'lowpass', f0: 500, f1: 1100, gain: 0.07, attack: 0.1 }); },
  bzGoUp(S, t) { S.thump(t, { f0: 130, f1: 34, dur: 0.4, gain: 0.4 }); S.fire(t, { dur: 1.0, f0: 300, fp: 3400, f1: 260, gain: 0.32, attack: 0.02, peak: 0.12, lick: 7 }); S.debris(t + 0.05, 14, 0.4, 900, 3000, 0.05); },
  bzDraw(S, t) { S.scrape(t, { dur: 0.22, f0: 900, f1: 2200, q: 4, gain: 0.07, flutter: 40 }); },
  bzDig(S, t) { S.scrape(t, { dur: 0.2, f0: 1500, f1: 800, q: 3, gain: 0.14, flutter: 70, peak: 0.2 }); S.ring(t, { f: 900, dur: 0.14, gain: 0.04, parts: [1, 2.7] }); S.debris(t + 0.04, 12, 0.16, 900, 2800, 0.06); },
  bzLand(S, t, o = {}) { S.thump(t, { f0: 150 - 10 * (o.i || 0), f1: 48, dur: 0.22, gain: 0.28 }); S.fire(t, { dur: 0.55, f0: 400, fp: 2600, f1: 300, gain: 0.18, attack: 0.01, peak: 0.12 }); S.debris(t + 0.02, 12, 0.3, 1000, 3200, 0.06); },
  bzPick(S, t) { S.debris(t, 5, 0.12, 1300, 2800, 0.05); S.noise(t + 0.06, 0.25, { filter: 'highpass', f0: 3600, f1: 5200, gain: 0.03, attack: 0.04 }); },
  bzToss(S, t) { S.swish(t, { dur: 0.3, f0: 260, fp: 900, f1: 380, q: 1, gain: 0.07, peak: 0.4 }); S.fire(t, { dur: 0.35, f0: 400, fp: 1500, f1: 600, gain: 0.06, attack: 0.03 }); },
  bzSnap(S, t) { S.burst(t, { dur: 0.03, f: 1900, q: 2, gain: 0.16 }); S.thump(t, { f0: 260, f1: 110, dur: 0.07, gain: 0.14 }); S.debris(t + 0.04, 4, 0.1, 1600, 3000, 0.05); },
  bzStoke(S, t) { S.fire(t, { dur: 0.8, f0: 200, fp: 2000, f1: 300, gain: 0.2, attack: 0.06, peak: 0.3 }); S.tone(t, 0.5, { type: 'triangle', f0: 98, f1: 196, gain: 0.06, attack: 0.08 }); },
  bzGulp(S, t) { S.tone(t, 0.12, { type: 'sine', f0: 220, f1: 90, gain: 0.14, attack: 0.01 }); S.fire(t + 0.08, { dur: 0.6, f0: 160, fp: 800, f1: 300, gain: 0.08, attack: 0.15 }); },
  bzSwell(S, t, o = {}) { S.swell(t, o.dur || 0.3, { f0: 180, f1: 1500, gain: 0.14 }); },
  bzBelch(S, t) { S.thump(t, { f0: 170, f1: 60, dur: 0.2, gain: 0.24 }); S.tone(t, 0.28, { type: 'sawtooth', f0: 130, f1: 72, gain: 0.07, attack: 0.01 }); S.fire(t, { dur: 0.8, f0: 500, fp: 3000, f1: 300, gain: 0.28, attack: 0.02, peak: 0.2, lick: 11 }); },
  bzHack(S, t) { S.tone(t, 0.12, { type: 'sawtooth', f0: 150, f1: 90, gain: 0.05, attack: 0.008 }); S.burst(t, { dur: 0.09, f: 800, q: 1, gain: 0.12 }); },
  // the empty pot coming down: a cracked iron bell, low, beating against itself
  bzBell(S, t) { S.thump(t, { f0: 150, f1: 36, dur: 0.36, gain: 0.45 }); S.burst(t, { dur: 0.04, f: 2400, q: 1.2, gain: 0.24 }); S.ring(t, { f: 196, dur: 2.2, gain: 0.2, parts: [1, 2.02, 2.76, 4.1, 5.4] }); S.ring(t, { f: 200, dur: 1.9, gain: 0.12, parts: [1, 2.4, 3.7] }); S.debris(t + 0.04, 18, 0.5, 900, 3000, 0.06); S.fire(t, { dur: 0.6, f0: 300, fp: 1800, f1: 260, gain: 0.14, attack: 0.02 }); },
  // one low note, hummed behind a clay mask
  bzChant(S, t, o = {}) { const d = o.dur || 1.4, f = o.low ? 82.4 : 98, e = o.low ? 0.94 : 1; S.tone(t, d, { type: 'triangle', f0: f, f1: f * e, gain: 0.09, attack: 0.18 }); S.tone(t, d, { type: 'sawtooth', f0: f * 1.004, f1: f * 1.004 * e, gain: 0.018, attack: 0.25 }); S.tone(t, d * 0.9, { type: 'sine', f0: f * 2, f1: f * 2, gain: 0.03, attack: 0.3 }); },
  bzRise(S, t) { S.fire(t, { dur: 1.1, f0: 160, fp: 1900, f1: 700, gain: 0.2, attack: 0.4, peak: 0.6, lick: 5 }); S.tone(t, 0.9, { type: 'triangle', f0: 98, f1: 147, gain: 0.06, attack: 0.3 }); },
  bzDive(S, t, o = {}) { S.swish(t, { dur: 0.3, f0: 260, fp: 1500 + 250 * (o.i || 0), f1: 400, q: 0.8, gain: 0.16, peak: 0.65 }); S.fire(t, { dur: 0.4, f0: 300, fp: 1800, f1: 500, gain: 0.12, attack: 0.08 }); },
  bzThrough(S, t, o = {}) { S.thump(t, { f0: 170, f1: 50, dur: 0.22, gain: 0.26 + 0.05 * (o.i || 0) }); S.fire(t, { dur: 0.6, f0: 500, fp: 3200, f1: 300, gain: 0.22, attack: 0.01, peak: 0.1, lick: 9 }); },
});
