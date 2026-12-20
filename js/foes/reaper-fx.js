'use strict';
// SELKA, THE MOON REAPER (plan 67): her effects, sounds, how she is found and how she falls. Body: reaper.js. Rule: reaper-moves.js.
// One glow, the blade's cold moon-blue; one warm thing, the wheat. The light comes off the blade as a thin crescent that is
// gone in a blink. The wheat is real: it stands in the ground round whoever it was planted on, and flies up in stalks when cut.

const MRM = ['#ffffff', '#d4e8ff', '#84b0f4', '#4464b0', '#1c2850'], MRG = ['#fff4c0', '#f0c048', '#b88828', '#6a4a10'], MRS = ['#8a7c84', '#5c4854', '#443440', '#2c2028'];
const mrfH = (i, j, s) => hash2(i, j, s || 7), mrfPx = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
const mrfLine = (q, a, b, w, c) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)))); for (let i = 0; i <= n; i++) mrfPx(q, lerp(a.x, b.x, i / n) - (w - 1) / 2, lerp(a.y, b.y, i / n) - (w - 1) / 2, w, w, c); };
// a crescent of light: an arc from angle a0 to a1 (degrees, 0 to the right, down is +) round c, thick in the middle, thin at its ends
function mrfArc(q, c, rx, ry, a0, a1, W, cols, al = 1) {
  const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * D2R * Math.max(rx, ry) * 1.2)); q.globalAlpha = al;
  for (let i = 0; i <= n; i++) {
    const k = i / n, a = lerp(a0, a1, k) * D2R, w = W * Math.pow(Math.sin(Math.PI * Math.min(1, k * 0.94 + 0.03)), 0.8), ca = Math.cos(a), sa = Math.sin(a);
    for (let j = 0; j < w; j++) { const f = j / Math.max(1, W), r = 1 - j / Math.max(rx, ry); mrfPx(q, c.x + ca * rx * r, c.y + sa * ry * r, 1, 1, cols[f < 0.25 ? 0 : f < 0.5 ? 1 : f < 0.78 ? 2 : 3]); }
  }
  q.globalAlpha = 1;
}

// ---------------------------------------------------------------- the wheat, standing in the ground where they stand
const MRW = {};
function mrwSpr(step, f) {
  const k = step * 10 + f; if (MRW[k]) return MRW[k];
  castRamps(MRP); const st = {}; prBegin(-30, -40, 30, 8); mrpWheat({ x: 0, y: 0 }, step, MRP.R, f / 8 * Math.PI); sprKeep(st, false);
  const c = document.createElement('canvas'); c.width = st.w; c.height = st.h; c.getContext('2d').drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h);
  return (MRW[k] = { c, ox: st.ox, oy: st.oy, w: st.w, h: st.h });
}
function mrwDraw(q, x, y, step, t, k = 1) {
  const s = mrwSpr(step, Math.floor(t * 4 + x) & 7), H = Math.max(1, Math.round(s.h * k)), base = s.oy + s.h; q.imageSmoothingEnabled = false;
  q.drawImage(s.c, 0, 0, s.w, s.h, Math.round(x + s.ox), Math.round(y + base - H), s.w, H);
}
// one thing on the stage for each fighter who has had wheat, drawn just in front of them. v.mrpG = { n, was, t0 }
function mrwStand(V, v) {
  if (v.mrpProp === V.F) return; v.mrpProp = V.F;
  (V.props || (V.props = [])).push({ F: V.F, t0: 0, t1: 1e9, y: () => v.u.y + 0.5, draw(q, t) {
    const G = v.mrpG; if (!G) return; const dt = t - G.t0, x = v.u.x, y = v.u.y, n = dt < 0 ? G.was : G.n; if (!n) return;
    if (dt >= 0 && dt < 0.45 && G.n > G.was) {          // up out of the ground, a little too far, and back
      const k = dt / 0.45, sp = 1 - Math.pow(1 - k, 3) * Math.cos(k * 7); mrwDraw(q, x, y, n, t, clamp(sp, 0.1, 1.25));
      for (let i = 0; i < 9; i++) { const u = k * 1.2 - mrfH(i, 1, v.u.id + n) * 0.3; if (u < 0 || u > 1) continue; mrfPx(q, x + (mrfH(i, 2, n) - 0.5) * 36, y - 3 - u * (12 + 12 * mrfH(i, 3, n)), 1, u < 0.4 ? 2 : 1, n === 3 ? MRG[u < 0.5 ? 0 : 1] : MRM[u < 0.5 ? 0 : 2]); }
    } else mrwDraw(q, x, y, n, t);
    if (n === 3 && (t * 0.7 + v.u.id * 0.3) % 1 < 0.12) { const i = Math.floor(t * 0.7 + v.u.id * 0.3) % 4; mrfPx(q, x + [-15, 13, -11, 17][i], y - [12, 11, 9, 13][i], 1, 1, '#ffffff'); }          // a glint off the ripe ears
  } });
}
// cut: the stalks fly up turning over, the ears shed, and it all comes down again
FX_KINDS.mrpStalks = (q, e, u, dt) => {
  const C = e.step === 3 ? MRG : e.step === 2 ? ['#c4e888', '#78b050', '#3c7038', '#1c3820'] : [MRM[0], MRM[2], MRS[0], MRS[1]], n = e.step === 1 ? 7 : 11 + e.step * 3;
  for (let i = 0; i < n; i++) {
    const H = j => mrfH(i, j, e.seed), vx = (H(1) - 0.5) * 90 + (e.d || 0) * 45, vy = -(70 + 130 * H(2)) * (e.step === 1 ? 0.5 : 1), x = e.x + (H(3) - 0.5) * 30 + vx * dt * (1 - 0.25 * u), y = e.y - 4 + vy * dt + 190 * dt * dt;
    if (y > e.y + 2 && dt > 0.1) { if (u < 0.8) mrfPx(q, x, e.y + 1 + 2 * H(5), e.step === 1 ? 1 : 3, 1, C[2]); continue; }
    if (e.step === 1) { mrfPx(q, x, y, 1, 1, C[H(4) < 0.5 ? 0 : 2]); continue; }
    const a = H(4) * TAU + dt * (5 + 9 * H(5)) * (H(6) < 0.5 ? -1 : 1), L = e.step === 3 ? 5 + 3 * H(7) : 3 + 2 * H(7), p = { x: x + Math.cos(a) * L, y: y + Math.sin(a) * L * 0.8 };
    mrfLine(q, { x, y }, p, 1, C[2]); if (e.step === 3) { mrfPx(q, p.x - 1, p.y - 1, 2, 2, C[1]); mrfPx(q, p.x, p.y - 1, 1, 1, C[0]); }
  }
  if (e.step === 3) for (let i = 0; i < 16; i++) { const H = j => mrfH(i, j, e.seed + 9), s = dt * (0.6 + 0.5 * H(1)); if (s > 1) continue; mrfPx(q, e.x + (H(2) - 0.5) * 60 + Math.sin(s * 5 + i) * 5 + (e.d || 0) * 20 * s, e.y - 10 - 46 * Math.sin(s * 2.2) * H(3), 1, 1, C[s < 0.5 ? 0 : 1]); }
};
// a ripe one reaped: its gold goes to her, in a thin stream
FX_KINDS.mrpGather = (q, e, u, dt) => {
  for (let i = 0; i < 14; i++) { const k = dt / 0.55 - i * 0.05; if (k < 0 || k > 1) continue; const s = k * k * (3 - 2 * k), x = lerp(e.x, e.v.x, s), y = lerp(e.y - 16, e.v.y - 26, s) - Math.sin(s * Math.PI) * (26 + 20 * mrfH(i, 1, e.seed)); mrfPx(q, x, y, 2, 1, MRG[i % 3 ? 1 : 0]); }
};

// ---------------------------------------------------------------- off the blade
// the line her blade's tip draws in the dirt: it opens from x0 to x1, throws clods, and the seed shines in it a moment
FX_KINDS.mrpFurrow = (q, e, u, dt) => {
  const g = easeOut(clamp(dt / 0.1, 0, 1)), al = 1 - smooth(clamp((u - 0.55) / 0.45, 0, 1)), d = Math.sign(e.x1 - e.x0) || 1, L = Math.abs(e.x1 - e.x0); q.globalAlpha = al;
  for (let i = 0; i < L * g; i++) {
    const x = e.x0 + d * i, y = e.y + Math.round(2.5 * Math.sin(i / L * Math.PI)), hot = clamp(1 - (dt - i / L * 0.1) / 0.28, 0, 1);
    mrfPx(q, x, y + 1, 1, 1, MRS[3]); mrfPx(q, x, y, 1, 1, hot > 0.75 ? MRM[0] : hot > 0.4 ? MRM[1] : hot > 0 ? MRM[2] : MRS[2]); if (i % 5 === 0 && !hot) mrfPx(q, x, y - 1, 1, 1, MRS[1]);
  }
  for (let i = 0; i < 14; i++) { const H = j => mrfH(i, j, e.seed), s = dt - H(1) * 0.1; if (s < 0 || s > 0.55) continue; const x = lerp(e.x0, e.x1, H(1)) + d * 40 * H(2) * s, y = e.y - (60 + 90 * H(3)) * s + 260 * s * s; if (y < e.y) mrfPx(q, x, y, H(4) < 0.3 ? 2 : 1, 1, MRS[i % 3]); }
  q.globalAlpha = 1;
};
// the Crescent's light: a great thin moon standing where she cut, opening upward, then gone from the bottom
FX_KINDS.mrpCres = (q, e, u, dt) => {
  const g = easeOut(clamp(dt / 0.11, 0, 1)), f = clamp((dt - 0.12) / (e.life - 0.12), 0, 1), d = e.d, a = s => (d > 0 ? s : 180 - s);
  mrfArc(q, { x: e.x - d * 16, y: e.y - e.r * 0.82 }, e.r, e.r * 1.05, a(lerp(78, -100, f * f)), a(lerp(78, -100, g)), e.w * (1 - 0.75 * f), MRM, 1 - f * f);
  for (let i = 0; i < 16; i++) { const H = j => mrfH(i, j, e.seed), s = dt - 0.03; if (s < 0 || s > 0.5) continue; const A = a(lerp(70, -95, H(1))) * D2R, r = e.r + 60 * s * H(2); mrfPx(q, e.x - d * 16 + Math.cos(A) * r, e.y - e.r * 0.82 + Math.sin(A) * r - 20 * s, 1, H(3) < 0.4 ? 2 : 1, MRM[s < 0.2 ? 0 : 2]); }
};
// the ground torn upward under it
FX_KINDS.mrpTear = (q, e, u, dt) => {
  q.globalAlpha = 1 - smooth(clamp((u - 0.6) / 0.4, 0, 1));
  for (let i = 0; i < 22; i++) { const x = e.x + e.d * (i - 14) * 1.6, w = Math.round(1 + 2 * Math.sin(i / 21 * Math.PI)); mrfPx(q, x, e.y + Math.round(1.6 * Math.sin(i * 1.3)), 2, w, MRS[3]); if (dt < 0.25) mrfPx(q, x, e.y - 1, 1, 1, MRM[dt < 0.12 ? 1 : 2]); }
  for (let i = 0; i < 24; i++) { const H = j => mrfH(i, j, e.seed), vy = 120 + 180 * H(1), x = e.x + e.d * ((H(2) - 0.7) * 26 + 26 * H(3) * dt), y = e.y - vy * dt + 330 * dt * dt; if (y > e.y) continue; const s = H(4) < 0.35 ? 3 : 2; mrfPx(q, x, y, s, s - 1, MRS[i % 3]); mrfPx(q, x, y, 1, 1, MRM[2]); }
  q.globalAlpha = 1;
};
// off the Mill Wheel: flecks thrown round, and a short bright cut on each of them
FX_KINDS.mrpChaff = (q, e, u, dt) => {
  for (let i = 0; i < 18; i++) { const H = j => mrfH(i, j, e.seed), a = (e.an + (H(1) - 0.5) * 100) * D2R, v = e.v * (0.4 + 0.8 * H(2)), k = dt / (0.2 + 0.4 * H(3)); if (k > 1) continue; const x = e.x + Math.cos(a) * v * dt, y = e.y + Math.sin(a) * v * dt + 160 * dt * dt, L = 4 * (1 - k); mrfLine(q, { x: x - Math.cos(a) * L, y: y - Math.sin(a) * L }, { x, y }, 1, MRM[k < 0.4 ? 0 : k < 0.7 ? 1 : 2]); }
};
FX_KINDS.mrpNick = (q, e, u, dt) => {
  const g = easeOut(clamp(dt / 0.05, 0, 1)), f = clamp((dt - 0.06) / (e.life - 0.06), 0, 1), a = e.an * D2R, n = 56;
  for (let i = 0; i < n; i++) { const s = i / (n - 1) * 2 - 1; if (s > g * 2 - 1 || s < f * 2 - 1) continue; const w = Math.max(1, Math.round((e.w || 4) * (1 - s * s) * (1 - f * 0.6))), x = e.x + Math.cos(a) * e.r * s, y = e.y + Math.sin(a) * e.r * s - 7 * (1 - s * s); mrfPx(q, x - w / 2, y - w / 2, w, w, w > 2 ? MRM[0] : MRM[1]); mrfPx(q, x - w / 2, y + w / 2, w, 1, MRM[2]); }
};
// Harvest Moon: the one cut, from the moon to the ground; then its light runs along the ground and stands up under each of them
FX_KINDS.mrpFallCut = (q, e, u, dt) => {
  const g = clamp(dt / 0.07, 0, 1), f = clamp((dt - 0.1) / (e.life - 0.1), 0, 1), n = 90;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1); if (k > g || k < f * 1.02) continue;
    const x = lerp(e.x0, e.x1, k) + (e.x1 > e.x0 ? 1 : -1) * 34 * Math.sin(k * Math.PI), y = lerp(e.y0, e.y1, Math.pow(k, 0.9)), w = Math.max(1, Math.round(9 * Math.pow(Math.sin(Math.PI * Math.min(1, k * 0.9 + 0.08)), 0.7) * (1 - f * 0.7)));
    mrfPx(q, x - w / 2 - 1, y, w + 3, 3, MRM[3]); if (Math.abs(y - e.y1 + 28) < 34) continue; mrfPx(q, x - w / 2, y, w + 1, 3, MRM[1]);          // (behind whoever it lands on it is only dark blue: the glow off the white would hide them)
    mrfPx(q, x - w / 4, y, Math.max(1, w >> 1), 3, MRM[0]);
  }
};
FX_KINDS.mrpBlades = (q, e, u, dt) => {
  for (let i = 0; i < 9; i++) {
    const H = j => mrfH(i, j, e.seed), x = e.x + (i - 4) * 6 + 3 * (H(1) - 0.5), h = (20 + 34 * H(2)) * (e.big ? 1.3 : 1), g = easeOut(clamp((dt - 0.02 * Math.abs(i - 4)) / 0.1, 0, 1)), f = clamp((dt - 0.14) / 0.3, 0, 1); if (f >= 1 || g <= 0) continue;
    for (let y = h * f; y < h * g; y++) { const w = Math.max(1, Math.round(3 * (1 - y / h))); mrfPx(q, x + (i - 4) * 0.12 * y - w / 2, e.y - y, w, 1, y < 46 && Math.abs(i - 4) < 3 ? MRM[3] : y > h * 0.7 ? MRM[2] : w > 1 ? MRM[0] : MRM[1]); }
  }
};

// ---------------------------------------------------------------- the night: darker, and the moon coming up behind the hills. They stay to the end of the fight
const MR_MOON = { x: 402, y: 100, r: 48, pulse: null, split: null, dark: null, last: null };
function mrMoonSpr() {
  if (MRW.moon) return MRW.moon;
  const r = MR_MOON.r, c = document.createElement('canvas'); c.width = c.height = r * 2 + 2; const g = c.getContext('2d'), C = ['#443844', '#62504c', '#806854', '#967e5e', '#a48e6a', '#b09a74'];
  const CR = [[-13, -9, 10], [9, -17, 6], [13, 7, 9], [-6, 15, 7], [-22, 10, 5], [2, 1, 4], [22, -8, 4], [6, 25, 4]];
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y); if (d > r + 0.2) continue; let v = 5.1 - 1.7 * Math.pow(d / r, 3) - 0.42 * ((x + y) / r);
    for (const [a, b, s] of CR) { const e = Math.hypot(x - a, y - b) / s; if (e < 1) v -= 0.95 * (1 - e * e * 0.5); else if (e < 1.22 && x < a) v += 0.3; }
    v += (flbNoise((x + 60) / 9, (y + 60) / 9, 41) - 0.5) * 1.2; if (d > r - 1.2) v -= 0.5; g.fillStyle = C[clamp(Math.floor(v + bayer(x + 99, y + 99) * 0.9), 0, 5)]; g.fillRect(x + r, y + r, 1, 1);
  }
  return (MRW.moon = c);
}
// the moon; for a while after Harvest Moon (s seconds) it is in two halves, a line of light between them, and then it closes
function mrMoonDraw(q, x, y, s) {
  const c = mrMoonSpr(), r = MR_MOON.r, o = s < 0 || s > 2.2 ? 0 : s < 0.12 ? easeOut(s / 0.12) : 1 - smooth(clamp((s - 1.3) / 0.8, 0, 1)); if (o <= 0) { q.drawImage(c, x - r, y - r); return; }
  // the cut runs the way she fell: down and to the left
  const X = 0.8, Y = 0.6, nx = Y, ny = X, g = 10 * o;
  for (const d of [-1, 1]) { q.save(); q.beginPath(); const px = x + nx * d * 0.5, py = y + ny * d * 0.5; q.translate(Math.round(nx * g * d + X * 3 * o * d), Math.round(ny * g * d - Y * 3 * o * d)); q.moveTo(px - X * 90, py + Y * 90); q.lineTo(px + X * 90, py - Y * 90); q.lineTo(px + X * 90 + nx * 90 * d, py - Y * 90 + ny * 90 * d); q.lineTo(px - X * 90 + nx * 90 * d, py + Y * 90 + ny * 90 * d); q.closePath(); q.clip(); q.drawImage(c, x - r, y - r); q.restore(); }
  for (let i = -r - 14; i <= r + 14; i++) { const k = 1 - Math.abs(i) / (r + 14), w = Math.max(1, Math.round(4 * k * o * (s < 0.4 ? 1.6 : 1))); mrfPx(q, x + X * i - w / 2, y - Y * i - w / 2, w, w, k > 0.4 ? '#fff4d8' : '#f0c878'); }
  for (let i = 0; i < 26; i++) { const H = j => mrfH(i, j, 37), f = s / (0.8 + H(1)); if (f > 1) continue; const z = (H(2) - 0.5) * 2 * r; q.globalAlpha = 1 - f; mrfPx(q, x + X * z + (H(3) - 0.5) * 30 * f, y - Y * z + 50 * f * f * H(4) + 6 * f, H(5) < 0.3 ? 2 : 1, 1, MRG[f < 0.4 ? 0 : 1]); } q.globalAlpha = 1;
}
FX_KINDS.mrpNight = (q, e, u, dt) => {
  const k = e.on ? 1 : smooth(clamp(dt / 1.1, 0, 1)), M = MR_MOON, up = e.on ? 1 : smooth(clamp((dt - 0.7) / 1.8, 0, 1)), r = M.r, y = lerp(212, M.y, up), crest = x => (typeof hnightCrest === 'function' ? hnightCrest(x) : 160);
  const O = typeof mreMoonAt === 'function' ? mreMoonAt(e.t0 + dt) : { x: 0, y: 0, a: 1, z: 1 };          // (Moon Scythe: pulled about, and then not there)
  q.globalAlpha = 0.34 * k; mrfPx(q, -400, -400, 1500, 1200, '#050620'); q.globalAlpha = 1; if (O.a <= 0) return;
  // a soft light round it, in flat steps, then the moon, none of it in front of the hills
  q.save(); q.beginPath(); q.moveTo(M.x - 130, -400); for (let x = M.x - 130; x <= M.x + 130; x += 2) q.lineTo(x, Math.round(crest(x)) - 1); q.lineTo(M.x + 130, -400); q.closePath(); q.clip();
  const s = M.pulse == null ? -1 : e.t0 + dt - M.pulse, pu = s >= 0 ? clamp(1 - s / 0.8, 0, 1) : 0;
  for (const [R, a] of [[112, 0.05], [86, 0.07], [66, 0.1], [56, 0.16]]) { const rr = Math.round(R + 3 * Math.sin(dt * 0.8 + R) + 16 * pu); q.globalAlpha = (a + 0.08 * pu) * k * O.a; q.fillStyle = '#f0c880'; for (let j = -rr; j <= rr; j++) { const w = Math.floor(Math.sqrt(rr * rr - j * j)); q.fillRect(M.x - w, Math.round(y) + j, w * 2, 1); } }
  q.globalAlpha = O.a; q.save(); q.translate(Math.round(M.x + O.x), Math.round(y + O.y)); q.scale(O.z, O.z); mrMoonDraw(q, 0, 0, M.split == null ? -1 : e.t0 + dt - M.split); q.restore(); const ec = typeof mreEclipse === 'function' ? mreEclipse(e.t0 + dt) : 0; if (ec > 0) mreBlackMoon(q, Math.round(M.x), Math.round(y), ec, e.t0 + dt);
  // two thin clouds drifting over the face of it
  for (const [cy, sp, L, z] of [[14, 3, 46, 1], [-12, 2, 30, 2]]) {
    const cx = ((dt * sp + z * 60) % 190) - 95;
    for (let i = -L; i < L; i++) { const h = 2.4 * Math.sqrt(Math.max(0, 1 - i * i / (L * L))) * (0.6 + 0.8 * flbNoise((i + cx * 0.3 + 200) / 8, z * 3, 9)); if (h > 0.8) { q.globalAlpha = 0.7; mrfPx(q, M.x + cx + i, y + cy - h / 2, 1, Math.round(h), '#39456e'); } }
  }
  q.restore(); q.globalAlpha = 1;
};
FX_KINDS.mrpFlash = (q, e, u) => { q.globalAlpha = (1 - u) * (e.a || 0.3); mrfPx(q, -400, -400, 1500, 1200, '#dce8ff'); q.globalAlpha = 1; };
FX_KINDS.mrpDust = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const H = j => mrfH(i, j, e.seed), w = e.n > 1 ? i / (e.n - 1) * 2 - 1 : 0, k = easeOut(u), R = e.r * (0.35 + 0.4 * H(2)) * (1 - u * 0.5), x = e.x + w * e.r * (0.3 + 1.6 * k), y = e.y - 2 - e.r * (0.2 + 0.7 * H(1)) * k; if (R < 1) continue;
    q.globalAlpha = 0.8 * (1 - smooth(clamp(u * 1.6 - 0.6, 0, 1))); for (let yy = -R; yy <= R; yy++) { const hw = Math.sqrt(R * R - yy * yy); mrfPx(q, x - hw, y + yy, Math.max(1, Math.round(hw * 2)), 1, yy < -R * 0.3 ? '#8c90b0' : yy < R * 0.3 ? '#5c6084' : '#3a3c5c'); }
  }
  q.globalAlpha = 1;
};
// chaff blowing away over the ground, at the end
FX_KINDS.mrpBlow = (q, e, u, dt) => {
  for (let i = 0; i < 46; i++) { const H = j => mrfH(i, j, e.seed), s = dt - H(1) * 1.1; if (s < 0 || s > 1.7) continue; const k = s / 1.7; q.globalAlpha = 1 - k * k; mrfPx(q, e.x + (H(2) - 0.5) * 40 + e.d * 170 * k * (0.5 + H(3)), e.y - 4 - 70 * k * H(4) - 5 * Math.sin(s * 5 + i), i % 4 ? 1 : 3, 1, MRG[i % 3]); }
  q.globalAlpha = 1;
};
for (const k of ['mrpFurrow', 'mrpTear', 'mrpNight']) FX_FLOOR.add(k);

// ---------------------------------------------------------------- the light off the blade itself, wherever it goes fast
// v.mrpB is where the blade is (reaper.js). The last tenth of a second of it, filled in round her hands between the steps
ART.reaper.drawOver = function (q, v, t) {
  const B = v.mrpB; if (!B) return; let H = v.mrpT; if (!H || (H.length && (H[H.length - 1].t > t || t - H[H.length - 1].t > 0.12))) H = v.mrpT = [];
  if (!H.length || H[H.length - 1].t < t) H.push(Object.assign({ t }, B)); while (H.length && t - H[0].t > 0.11) H.shift();
  const a = View.F && View.F.act; if (!a || a.actor !== v.u || a.move.mrp === 'cast' || a.move.mrp === 'moon') return;
  const pol = (g, p) => ({ a: Math.atan2(p.y - g.y, p.x - g.x), r: Math.hypot(p.x - g.x, p.y - g.y) });
  for (let i = 1; i < H.length; i++) {
    const A = H[i - 1], C = H[i], go = Math.hypot(C.mid.x - A.mid.x, C.mid.y - A.mid.y); if (go / Math.max(1e-3, C.t - A.t) < 420) continue;
    const age = (t - C.t) / 0.11, N = clamp(Math.ceil(go / 1.5), 2, 60), W = Math.round(9 * (1 - age)); q.globalAlpha = 0.85 * (1 - age * age);
    const pts = ['mid', 'tip'].map(k => { const o = pol(A.grip, A[k]), w = pol(C.grip, C[k]); if (w.a - o.a > Math.PI) w.a -= TAU; if (w.a - o.a < -Math.PI) w.a += TAU; return [o, w]; });
    for (let n = 0; n <= N; n++) {
      const k = n / N, g = { x: lerp(A.grip.x, C.grip.x, k), y: lerp(A.grip.y, C.grip.y, k) }, P = pts.map(([o, w]) => { const an = lerp(o.a, w.a, k), r = lerp(o.r, w.r, k); return { x: g.x + Math.cos(an) * r, y: g.y + Math.sin(an) * r, r }; }).sort((x, y) => y.r - x.r);
      const dx = P[1].x - P[0].x, dy = P[1].y - P[0].y, D = Math.hypot(dx, dy) || 1; for (let j = 0; j < W; j++) mrfPx(q, P[0].x + dx / D * j, Math.min(v.u.y + 3, P[0].y + dy / D * j), 1, 1, MRM[j < 2 && age < 0.4 ? 0 : j < 4 ? 1 : j < 7 ? 2 : 3]);
    }
  }
  q.globalAlpha = 1;
};

ART.reaper.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v) return; const id = a.move.mrp, T0 = a.t0, B = a.blows, tv = b => V.of(b.tgt || a.target), live = i => !(a.done && i >= a.bi), play = (k, T, o) => Sfx.play(k, Math.max(0, T - t), o);
  const shake = (t0, amp, len = 0.16) => { V.shake = { t0, amp, dir: 0, len }; }, light = (x, y, r, T, A, life) => V.lights.push({ x, y, r, col: [160, 196, 255], a: A, t0: T, life });
  const nick = (h, i, T, an, r, w) => Fx.kind('mrpNick', { x: h.u.x, y: h.u.y - 26, an, r, w, seed: i, t0: T, life: 0.24, hitBehind: h.u }), dust = (x, y, T, n, r, seed) => Fx.kind('mrpDust', { x, y, n, r, seed, t0: T, life: 0.4 + 0.03 * r });
  // home: where her feet come down
  const home = { sow: 0.9, rise: 1.46, harvest: 1.58 }[id], ZL = B.length ? B[B.length - 1].L : 0; if (home && a.done) { if (due('hp', ZL + home - 0.38)) play('mrpSwish', ZL + home - 0.38, { soft: 1 }); if (due('hl', ZL + home)) { play('mrpStep', ZL + home); dust(v.u.x, v.u.y + 1, ZL + home, 4, 7, 6); } }
  if (ZL && a.done && (id === 'cast' || id === 'mill' || id === 'reap')) { const T = ZL + { cast: 0.6, mill: 0.66, reap: 0.88 }[id]; if (due('hr', T)) play('mrpStep', T, { run: 1 }); }
  if (id === 'sow') {
    if (due('st', T0 + 0.1)) play('mrpStep', T0 + 0.1); if (due('w0', T0 + 0.6)) play('mrpDraw', T0 + 0.6);
    B.forEach((b, i) => {
      const h = tv(b), L = b.L; if (!h || !live(i)) return; if (due('w' + i, L - 0.14)) play('mrpSwish', L - 0.14, { i }); if (!due('b' + i, L)) return; const x = h.u.x, y = h.u.y; play('mrpCut', L, { i });
      Fx.kind('mrpFurrow', { x0: x - dir * (i ? -24 : 34), x1: x + dir * (i ? -30 : 20), y: y + 2 + i * 3, seed: 4 + i * 5, t0: L, life: 1.4 }); nick(h, i, L, dir > 0 ? (i ? -160 : 12) : i ? -20 : 168, 24, 4); light(x, y - 12, 60, L, 0.3, 0.2); shake(L, 3, 0.12);
    });
  }
  if (id === 'cast') {
    const R = T0 + 0.58; if (due('rn', T0 + 0.85)) play('mrpStep', T0 + 0.85, { run: 1 }); if (due('tk', T0 + 0.35)) play('mrpRustle', T0 + 0.35, { d: 0.4 }); if (due('th', R)) play('mrpThrow', R);
    B.forEach((b, i) => {
      const h = tv(b); if (!h || !live(i)) return; if (due('w' + i, b.L - 0.15)) play('mrpSwish', b.L - 0.15, { i });
      if (due('b' + i, b.L)) { play('mrpCut', b.L, { i }); play('mrpSeed', b.L, { i }); nick(h, i, b.L, dir > 0 ? 6 : 174, 28, 5); shake(b.L, 3, 0.12); }
    });
  }
  if (id === 'rise' && B[0]) {
    const L = B[0].L, h = tv(B[0]); if (due('w', T0 + 0.1)) play('mrpDraw', T0 + 0.1); if (due('rn', T0 + 0.5)) { play('mrpStep', T0 + 0.5, { run: 1 }); dust(v.u.x, v.u.y, T0 + 0.5, 4, 8, 2); }
    if (due('dr', T0 + 0.9)) play('mrpDrag', T0 + 0.9, { d: L - T0 - 0.95 }); if (due('sw', L - 0.12)) play('mrpSwish', L - 0.12, { big: 1 });
    if (h && live(0) && due('b', L)) { const x = h.u.x, y = h.u.y; play('mrpCut', L, { big: 1 }); Fx.kind('mrpTear', { x, y: y + 2, d: dir, seed: 6, t0: L, life: 1.5 }); Fx.kind('mrpCres', { x, y, d: dir, r: 46, w: 11, seed: 8, t0: L - 0.01, life: 0.48, hitBehind: h.u }); light(x, y - 34, 130, L, 0.28, 0.28); shake(L, 8, 0.24); }
    if (due('ld', L + 0.68)) { play('mrpStep', L + 0.68); dust(v.x, v.y, L + 0.68, 5, 9, 5); }
  }
  if (id === 'mill') {
    if (due('s0', T0 + 0.4)) play('mrpStep', T0 + 0.4); for (let k = 0; k < 2; k++) if (due('r' + k, T0 + 0.5 + k * 0.4)) play('mrpSwish', T0 + 0.5 + k * 0.4, { i: k, soft: 1 });
    B.forEach((b, i) => {
      const h = tv(b), L = b.L; if (!h || !live(i)) return; if (due('w' + i, L - 0.13)) play('mrpSwish', L - 0.13, { i }); if (!due('b' + i, L)) return; const x = h.u.x, y = h.u.y - 28;
      play('mrpCut', L, { i, mid: 1 }); nick(h, i, L, dir > 0 ? 62 : 118, 30, 3); dust(x + dir * -26, h.u.y + 2, L, 4, 7, 3 + i); Fx.kind('mrpTear', { x: x - dir * 4, y: h.u.y + 2, d: dir, seed: 12 + i, t0: L, life: 0.9 }); Fx.kind('mrpChaff', { x, y, an: dir > 0 ? 60 : 120, v: 190, seed: 3 + i * 4, t0: L, life: 0.65 }); light(x, y, 70, L, 0.1, 0.2); shake(L, 5, 0.16);
    });
  }
  if (id === 'reap' && B[0]) {
    const L = B[0].L, end = B[B.length - 1].L; if (due('st', T0 + 0.12)) play('mrpStep', T0 + 0.12, { run: 1 }); if (due('hm', T0 + 1.0)) play('mrpHum', T0 + 1.0, { d: L - T0 - 1.0 }); if (due('sw', L - 0.12)) play('mrpSwish', L - 0.12, { big: 1 });
    if (live(0) && due('wv', L - 0.03)) {
      dust(v.x, v.y + 2, L, 5, 9, 9); play('mrpDrag', L + 0.05, { d: end - L + 0.4 });
    }
    B.forEach((b, i) => { const h = tv(b); if (!h || !live(i) || !due('b' + i, b.L)) return; play('mrpCut', b.L, { big: !i, i }); light(h.u.x, h.u.y - 14, 100, b.L, 0.24, 0.24); shake(b.L, i ? 5 : 7, 0.2); });
  }
  if (id === 'moon') { if (due('r', T0 + 0.7)) play('mrpDraw', T0 + 0.7); if (due('g', T0 + 1.5)) light(v.x + dir * 12, v.u.y - 70, 100, T0 + 1.5, 0.2, 1.4); if (due('lo', T0 + 0.5)) play('mrpStep', T0 + 0.5); if (due('tw', T0 + 0.8)) play('mrpSwish', T0 + 0.8, { long: 1, big: 1 }); if (due('hp2', T0 + 1.9)) play('mrpLeap', T0 + 1.9); if (due('sp', T0 + 2.14)) { play('mrpClank', T0 + 2.14); play('mrpQuake', T0 + 2.14); dust(v.u.x + dir * 12, v.u.y + 1, T0 + 2.14, 6, 9, 4); shake(T0 + 2.14, 5, 0.22); } if (due('rs', T0 + 2.7)) play('mrpRustle', T0 + 2.7, { d: 0.7 }); }
  if (id === 'harvest' && B[0]) {
    const L = B[0].L, h = tv(B[0]); if (due('hm', T0 + 0.2)) play('mrpHum', T0 + 0.2, { d: 0.8 });
    if (due('jp', T0 + 0.97)) { play('mrpLeap', T0 + 0.97); MR_MOON.pulse = T0 + 1.35; dust(v.u.x, v.u.y, T0 + 0.97, 8, 13, 3); } if (due('bl', T0 + 1.4)) play('mrpBell', T0 + 1.4, { soft: 1 }); if (due('fl', L - 0.3)) play('mrpSwish', L - 0.3, { big: 1, long: 1 });
    if (h && live(0) && due('cut', L)) {
      const x = h.u.x, y = h.u.y; play('mrpCut', L, { big: 1, huge: 1 }); play('mrpQuake', L); Fx.kind('mrpFallCut', { x0: lerp(v.u.x, x, 0.4), y0: y - 190, x1: x - dir * 6, y1: y + 2, t0: L - 0.05, life: 0.5, hitBehind: h.u }); Fx.kind('mrpFlash', { a: 0.04, t0: L, life: 0.14 });
      Fx.kind('mrpTear', { x, y: y + 2, d: dir, seed: 16, t0: L, life: 2.2 }); dust(x, y + 8, L, 10, 11, 8); shake(L, 11, 0.36);
    }
    B.forEach((b, i) => { const g = tv(b); if (i && live(i) && due('w' + i, b.L - 0.26)) play('mrpSwish', b.L - 0.26, { big: 1, i }); if (!g || !live(i) || !due('b' + i, b.L)) return; if (i) { play('mrpCut', b.L, { big: 1, i, huge: i === 2 }); shake(b.L, i === 2 ? 10 : 6, i === 2 ? 0.32 : 0.2); } if (i === 2) { play('mrpQuake', b.L); Fx.kind('mrpTear', { x: g.u.x, y: g.u.y + 2, d: dir, seed: 26, t0: b.L, life: 2 }); dust(g.u.x, g.u.y + 8, b.L, 9, 10, 4); } if (i !== 1) Fx.kind('mrpBlades', { x: g.u.x, y: g.u.y + 1, big: !i, seed: 5 + i * 3, t0: b.L, life: 0.5, hitBehind: g.u }); light(g.u.x, g.u.y - 24, i ? 110 : 170, b.L, i ? 0.16 : 0.1, 0.3); });
  }
};

{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e); if (e.type !== 'mrpWheat' && e.type !== 'mrpMoonUp') return r; const T = e.t;
    if (e.type === 'mrpMoonUp') { MR_MOON.pulse = null; Fx.kind('mrpNight', { t0: T + 0.5, life: 1e6 }); Sfx.play('mrpRise', 0.6); Sfx.play('mrpBell', 1.2); return r; }
    const v = this.of(e.unit); if (!v) return r;
    v.mrpG = { n: e.n, was: e.was, t0: T + (e.n < e.was ? 0 : e.how === 'moon' ? 2.7 : 0.02) }; mrwStand(this, v);          // (Moonrise: it grows once the moon is up)
    if (e.n > e.was) { if (e.how === 'grow') Sfx.play('mrpRustle', 0, { d: 0.35 }); return r; }
    const id = e.unit.id || 0; Fx.kind('mrpStalks', { x: e.unit.x, y: e.unit.y, step: e.was, d: e.how === 'reap' ? -1 : 0, seed: 3 + id * 7 + Math.round(T * 10) % 50, t0: T, life: 1.2 }); Sfx.play('mrpStalk', 0, { step: e.was });
    const B = e.how === 'reap' && e.was === 3 && this.vis.find(q => q && q.u.kind === 'reaper'); if (B) Fx.kind('mrpGather', { x: e.unit.x, y: e.unit.y, v: B, seed: id + 1, t0: T + 0.2, life: 1.2 });
    return r;
  };
  // a fight that starts with wheat down or the moon up (the test fights)
  const up0 = View.update;
  View.update = function (t) {
    const F = this.F, B = F && this.mrpSeen !== F && mrpOf(F);
    if (B) { this.mrpSeen = F; if (F.def && F.def.mrpMoon && !Fx.list.some(e => e.type === 'mrpNight')) Fx.kind('mrpNight', { on: 1, t0: t - 1, life: 1e6 }); for (const v of this.vis) if (v && v.u.mrpW && !v.mrpG) { v.mrpG = { n: v.u.mrpW, was: v.u.mrpW, t0: t - 9 }; mrwStand(this, v); } }
    return up0.apply(this, arguments);
  };
}

// the camera stands back for the moon: as it comes up, and while she hangs in front of it
ART.reaper.cineCam = function (V, a, t, c) {
  if ((a.id !== 'mrpMoon' && a.id !== 'mrpHarvest') || Settings.motion === 'reduced') return null;
  const s = t - a.t0, moon = a.id === 'mrpMoon', L = moon ? 3.3 : a.blows[0].L - a.t0 - 0.12, k = smooth(clamp((s - 0.35) / 0.6, 0, 1)) * (1 - smooth(clamp((s - L) / (moon ? 0.6 : 0.22), 0, 1)));
  return k <= 0 ? null : { x: lerp(c.x, moon ? 356 : 336, k), y: lerp(c.y, 178, k), z: lerp(c.z, 1.02, k) };
};

// (and she stays sharp up there: the top of the screen is out of focus otherwise)
ART.reaper.blurK = (v, t) => { const a = View.F && View.F.act; if (a && a.actor === v.u && a.id !== 'mrpMoon' && a.id !== 'mrpHarvest') return 1 - 0.9 * smooth(clamp((t - a.t0 - 0.6) / 0.4, 0, 1)) * (a.done ? 1 - smooth(clamp((t - a.lastL - 0.3) / 0.4, 0, 1)) : 1); if (!a || a.actor !== v.u || (a.id !== 'mrpMoon' && a.id !== 'mrpHarvest')) return 1; const s = t - a.t0, L = a.id === 'mrpMoon' ? 3.3 : a.blows[0].L - a.t0; return 1 - 0.95 * smooth(clamp((s - 0.35) / 0.6, 0, 1)) * (1 - smooth(clamp((s - L) / 0.6, 0, 1))); };

// HOW SHE IS FOUND (3.4 s; she is there already): her back to the road, mowing at nothing. She stops, the scythe goes up on
// her shoulder, and she looks round.
ARRIVE.reaper = {
  len: 3.95, there: true, keys: [[0, 'eMowA', 0], [0.35, 'eMowB', 0.3, 'in'], [0.6, 'eMowB', 0], [1.0, 'eMowA', 0.4], [1.3, 'eMowB', 0.28, 'in'], [1.55, 'eMowB', 0], [2.0, 'eRest', 0.43], [2.28, 'eRest', 0], [2.42, 'eTurnB', 0.14, 'in'], [2.44, 'eTurn', 0.02, 'lin'], [2.66, 'eLook', 0.22, 'out'], [2.92, 'eLook', 0], [3.06, 'aOver', 0.14, 'in'], [3.18, 'aCut', 0.12, 'lin'], [3.38, 'aUp', 0.2, 'out'], [3.48, 'aStamp', 0.1, 'in'], [3.58, 'aStamp', 0], [3.95, 'idle', 0.37]],
  cues: [[0.15, () => Sfx.play('mrpSwish', 0, { soft: 1 })], [0.36, (V, v, t) => { Sfx.play('mrpStalk', 0, { step: 2 }); Fx.kind('mrpStalks', { x: v.x + 34, y: v.y, step: 2, d: 0, seed: 5, t0: t, life: 0.9 }); }],
    [1.1, () => Sfx.play('mrpSwish', 0, { soft: 1, i: 1 })], [1.31, (V, v, t) => { Sfx.play('mrpStalk', 0, { step: 2 }); Fx.kind('mrpStalks', { x: v.x + 34, y: v.y, step: 2, d: 0, seed: 9, t0: t, life: 0.9 }); }],
    [1.9, () => Sfx.play('mrpDraw', 0)], [2.6, () => Sfx.play('mrpBell', 0, { soft: 1 })],
    [2.98, () => Sfx.play('mrpSwish', 0, { big: 1 })], [3.48, (V, v, t) => { Sfx.play('mrpClank', 0); Fx.kind('mrpDust', { x: v.x - 10, y: v.y + 1, n: 5, r: 7, seed: 3, t0: t, life: 0.6 }); V.shake = { t0: t, amp: 3, len: 0.16 }; }]],
};
// HOW SHE FALLS (3.6 s): the scythe goes up out of her hands, she sits down in the dirt, and it comes down blade first beside
// her and stays there, shaking. The last of the wheat blows away.
FALL.reaper = {
  len: 3.6, lie: 1.3, keys: [[0, 'hurt', 0.1, 'out'], [0.4, 'hurt', 0], [0.72, 'fSlip', 0.32], [0.94, 'fToss', 0.22, 'out'], [1.12, 'fTossB', 0.18, 'lin'], [1.28, 'fDrop1', 0.16, 'lin'], [1.42, 'fDrop2', 0.14, 'lin'], [1.53, 'downB', 0.11, 'in'], [1.6, 'downQ', 0.07], [1.68, 'downR', 0.08], [1.8, 'downB', 0.12], [2.3, 'down', 0.5], [3.2, 'downZ', 0.9]],
  cues: [[0.55, () => Sfx.play('mrpDraw', 0)], [0.74, () => Sfx.play('mrpSwish', 0, { long: 1 })], [1.1, () => Sfx.play('mrpSwish', 0, { soft: 1, i: 1 })],
    [1.26, (V, v, t) => { Sfx.play('mrpSit', 0); Fx.kind('mrpDust', { x: v.x, y: v.y, n: 6, r: 7, seed: 4, t0: t, life: 0.6, hitBehind: v.u }); }],
    [1.53, (V, v, t) => { const B = v.mrpB, x = B ? B.tip.x : v.x - 50; Sfx.play('mrpCut', 0, { mid: 1 }); Sfx.play('mrpClank', 0.03); Fx.kind('mrpTear', { x, y: v.y + 1, d: -1, seed: 5, t0: t, life: 1.4 }); Fx.kind('mrpBlow', { x: v.x, y: v.y, d: 1, seed: 4, t0: t + 0.1, life: 3 }); Sfx.play('mrpRustle', 0.4, { d: 1.4 }); V.shake = { t0: t, amp: 4, len: 0.2 }; }],
    [2.5, () => Sfx.play('mrpBell', 0, { soft: 1 })]],
};

Object.assign(SOUNDS, {
  // the scythe through the air: a long steel whisper
  mrpSwish(S, t, o = {}) { const g = (o.soft ? 0.5 : 1) * (o.big ? 1.3 : 1), d = o.long ? 0.42 : o.big ? 0.3 : 0.22, f = 1 + 0.08 * (o.i || 0); S.noise(t, d, { filter: 'bandpass', f0: 900 * f, f1: 4200 * f, q: 1.6, gain: 0.24 * g, attack: d * 0.55 }); S.tone(t, d, { type: 'sine', f0: 1500 * f, f1: 2500 * f, gain: 0.018 * g, attack: d * 0.6 }); if (o.big) S.noise(t, d, { filter: 'lowpass', f0: 260, f1: 900, gain: 0.2, attack: d * 0.6 }); },
  mrpCut(S, t, o = {}) {
    const g = o.big ? 1.15 : o.mid ? 0.95 : 0.8, f = 1 + 0.06 * (o.i || 0); S.burst(t, { dur: 0.014, f: 5200 * f, q: 1.2, gain: 0.45 * g }); S.noise(t, 0.1, { filter: 'highpass', f0: 3600, f1: 1600, gain: 0.3 * g, attack: 0.001 }); S.thump(t, { f0: 190 * f, f1: o.big ? 40 : 66, dur: o.big ? 0.34 : 0.16, gain: 0.7 * g });
    for (const [m, a] of [[1, 0.05], [2.76, 0.028], [5.4, 0.014]]) S.tone(t, o.big ? 0.8 : 0.4, { type: 'sine', f0: 1240 * f * m, f1: 1236 * f * m, gain: a * g, attack: 0.001 });
    if (o.huge) { S.thump(t, { f0: 110, f1: 26, dur: 0.8, gain: 1 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 1800, f1: 120, gain: 0.4, attack: 0.002 }); }
  },
  mrpDraw(S, t) { S.noise(t, 0.35, { filter: 'bandpass', f0: 2600, f1: 5200, q: 4, gain: 0.1, attack: 0.2 }); S.tone(t + 0.1, 0.5, { type: 'sine', f0: 2100, f1: 2140, gain: 0.02, attack: 0.1 }); },
  mrpDrag(S, t, o = {}) { const d = o.d || 0.4; S.noise(t, d, { filter: 'bandpass', f0: 700, f1: 1500, q: 1.2, gain: 0.2, attack: d * 0.5 }); for (let i = 0; i < 7; i++) S.burst(t + d * i / 7, { dur: 0.012, f: 1400 + 300 * (i % 3), q: 2, gain: 0.09 }); },
  mrpStep(S, t, o = {}) { for (let i = 0; i < (o.run ? 3 : 2); i++) { S.thump(t + i * 0.13, { f0: 120, f1: 60, dur: 0.07, gain: 0.26 }); S.noise(t + i * 0.13, 0.06, { filter: 'lowpass', f0: 900, f1: 300, gain: 0.09, attack: 0.004 }); } },
  // dry stalks
  mrpRustle(S, t, o = {}) { const d = o.d || 0.4; S.noise(t, d, { filter: 'bandpass', f0: 3200, f1: 5200, q: 0.8, gain: 0.07, attack: d * 0.4 }); for (let i = 0; i < d * 26; i++) S.burst(t + d * ((i * 0.618) % 1), { dur: 0.008, f: 3000 + 2600 * ((i * 0.37) % 1), q: 3, gain: 0.05 }); },
  mrpStalk(S, t, o = {}) { const g = o.step === 3 ? 1 : o.step === 2 ? 0.75 : 0.4; S.noise(t, 0.14, { filter: 'bandpass', f0: 5200, f1: 2200, q: 0.9, gain: 0.22 * g, attack: 0.002 }); for (let i = 0; i < 8; i++) S.burst(t + i * 0.022, { dur: 0.01, f: 2200 + 500 * (i % 4), q: 3, gain: 0.12 * g * (1 - i / 9) }); },
  mrpThrow(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 600, f1: 2200, q: 1, gain: 0.17, attack: 0.08 }); SOUNDS.mrpRustle(S, t + 0.05, { d: 0.2 }); },
  mrpSeed(S, t, o = {}) { const f = [880, 988, 1174][(o.i || 0) % 3]; for (let i = 0; i < 6; i++) S.burst(t + i * 0.018, { dur: 0.008, f: 2600 + 400 * (i % 3), q: 4, gain: 0.2 - i * 0.02 }); S.tone(t, 0.3, { type: 'sine', f0: f, f1: f, gain: 0.07, attack: 0.002 }); S.thump(t, { f0: 160, f1: 90, dur: 0.08, gain: 0.3 }); },
  mrpHum(S, t, o = {}) { const d = o.d || 0.7; for (const [m, g] of [[1, 0.05], [1.5, 0.035], [2, 0.03], [3, 0.014]]) S.tone(t, d, { type: 'sine', f0: 220 * m, f1: 246 * m, gain: g, attack: d * 0.7 }); },
  mrpRun(S, t, o = {}) { const d = o.d || 0.8; S.noise(t, d, { filter: 'bandpass', f0: 1200, f1: 2600, q: 1.4, gain: 0.12, attack: d * 0.3 }); },
  mrpLeap(S, t) { S.thump(t, { f0: 150, f1: 50, dur: 0.16, gain: 0.5 }); S.noise(t, 0.45, { filter: 'bandpass', f0: 400, f1: 2400, q: 0.9, gain: 0.2, attack: 0.06 }); },
  mrpQuake(S, t) { S.noise(t, 1.3, { filter: 'lowpass', f0: 320, f1: 60, gain: 0.34, attack: 0.02 }); for (let i = 0; i < 6; i++) S.thump(t + 0.12 + i * 0.12, { f0: 78, f1: 34, dur: 0.14, gain: 0.26 - i * 0.03 }); },
  // one low bell, a long way off
  mrpBell(S, t, o = {}) { const g = o.soft ? 0.5 : 1; for (const [m, a, d] of [[0.5, 0.1, 3.2], [1, 0.12, 2.8], [1.19, 0.06, 2.2], [1.5, 0.04, 1.8], [2, 0.05, 1.5], [2.52, 0.025, 1]]) S.tone(t, d, { type: 'sine', f0: 220 * m, f1: 219.4 * m, gain: a * g, attack: 0.004 }); S.burst(t, { dur: 0.02, f: 1300, q: 1.5, gain: 0.12 * g }); },
  mrpRise(S, t) { S.noise(t, 2.4, { filter: 'lowpass', f0: 120, f1: 420, gain: 0.2, attack: 1.6 }); for (const f of [110, 164.8, 220, 329.6]) S.tone(t + 0.3, 2.4, { type: 'sine', f0: f, f1: f, gain: 0.035, attack: 1.5 }); },
  mrpClank(S, t) { for (const [w, g] of [[0, 1], [0.16, 0.5], [0.25, 0.25]]) { S.burst(t + w, { dur: 0.02, f: 2600, q: 2, gain: 0.3 * g }); for (const f of [830, 1990, 3350]) S.tone(t + w, 0.35, { type: 'sine', f0: f, f1: f * 0.995, gain: 0.04 * g, attack: 0.001 }); S.thump(t + w, { f0: 150, f1: 80, dur: 0.08, gain: 0.3 * g }); } },
  mrpSit(S, t) { S.thump(t, { f0: 110, f1: 44, dur: 0.2, gain: 0.55 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 1100, f1: 260, gain: 0.16, attack: 0.004 }); },
});
if (typeof mrpIcons === 'function') mrpIcons();
