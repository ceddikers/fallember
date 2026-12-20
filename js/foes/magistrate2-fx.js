'use strict';
// THE MAGISTRATE, the rest of his fight: what is seen and heard (plan 56, step 16). The rules are in magistrate2-moves.js.
// The court that comes back (pillars, the gallery, his high bench), the court's great maul, OBJECTION! and its menu.

// ---------------------------------------------------------------- the court, painted once and kept
const MJ_CV = {}, MJ_WALL = { dk: '#100d15', d: '#1e1a26', m: '#322c3a', l: '#4b4350', h: '#6d626a', g: '#8a6a30', G: '#c09a4c' }, MJ_OAK = { dk: '#0f090b', d: '#1f1214', m: '#341f1c', l: '#4c2f25', h: '#6e4732' };
function mjCv(key, w, h, fn) {
  if (MJ_CV[key]) return MJ_CV[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  fn((x, y, col, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), ww, hh); }, g); return (MJ_CV[key] = c);
}
const MJ_PH = 250, MJ_PW = 40;
// a fluted column, its foot worn and chipped; n says which one (its cracks)
const mjPillar = n => mjCv('pil' + n, MJ_PW, MJ_PH, px => {
  const W = MJ_WALL, T = [W.dk, W.d, W.m, W.l, W.h], mid = MJ_PW / 2;
  for (let y = 0; y < MJ_PH; y++) {
    const up = MJ_PH - 1 - y, foot = up < 5 ? 19 : up < 9 ? 17 : up < 12 ? 15 : up < 15 ? 16 : 0, r = foot || 12.5 + up * -0.006;
    for (let x = 0; x < MJ_PW; x++) {
      const d = (x + 0.5 - mid) / r; if (Math.abs(d) > 1) continue;
      if (foot && hash2(x >> 1, up >> 1, n + 40) < 0.1 && Math.abs(d) > 0.8) continue;
      let l = 0.52 - d * 0.42 - Math.pow(Math.abs(d), 4) * 0.45;          // (lit from the left, where the party's light is)
      if (!foot) { const f = ((Math.asin(d) / Math.PI + 0.5) * 8) % 1; l += f < 0.2 ? -0.28 : f > 0.75 ? 0.1 : 0; if (up % 46 === 20) l -= 0.3; } else if (up === 4 || up === 8 || up === 11 || up === 14) l += 0.25; else if (up === 5 || up === 9 || up === 12) l -= 0.3;
      l += (hash2(x, y, n) - 0.5) * 0.1 + ((x + y) & 1 ? 0.05 : -0.05);
      px(x, y, T[clamp(Math.floor(l * 5), 0, 4)]);
    }
  }
  let x = mid - 6 + 8 * hash2(n, 1, 7); for (let y = MJ_PH - 90; y < MJ_PH - 26; y++) { x += (hash2(y, n, 3) - 0.5) * 1.8; px(x, y, W.dk); if (y % 3) px(x + 1, y, W.l); }
});
// the gallery: a panelled front with a rail, and rows of empty seats going up behind it
const MJ_GW = 720, MJ_GH = 64;
const mjGallery = () => mjCv('gal', MJ_GW, MJ_GH, px => {
  const K = MJ_OAK, W = MJ_WALL;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 48; i++) {          // (the seats' backs)
    const x = i * 15 + (r % 2 ? 7 : 0), y = r * 8, gone = hash2(i, r, 9) < 0.12; if (gone) continue;
    for (let yy = 0; yy < 22; yy++) for (let xx = 0; xx < 12; xx++) { if (yy < 2 && (xx < 2 - yy || xx > 9 + yy)) continue; px(x + xx, y + yy, yy < 1 ? K.l : xx === 0 ? K.m : xx === 11 ? K.dk : yy > 12 ? K.dk : r === 2 ? K.m : K.d); }
  }
  for (let x = 0; x < MJ_GW; x++) {
    px(x, 27, K.h); px(x, 28, K.l); px(x, 29, K.m); px(x, 30, K.dk); for (let y = 31; y < MJ_GH; y++) { const u = x % 36, v = y - 31, pan = u > 4 && u < 32 && v > 4 && v < 25; let c = K.m; if (pan) c = u === 5 || v === 5 ? K.dk : u === 31 || v === 24 ? K.l : K.d; if (v > 28) c = v === 29 ? K.l : K.dk; if (hash2(x >> 2, y, 5) < 0.12) c = c === K.m ? K.d : c; px(x, y, c); }
    if (x % 36 === 0) { px(x - 1, 22, W.d, 4, MJ_GH - 22); px(x - 1, 22, W.l, 1, MJ_GH - 22); px(x - 1, 19, W.m, 4, 3); px(x, 19, W.h, 2, 1); px(x, 44, W.g, 2, 2); }
  }
});
// the high bench, front on: a lip to stand behind, carved panels, the scales in old gold
const MJ_BW = 104, MJ_BH = 62;
const mjBench = () => mjCv('bench', MJ_BW, MJ_BH, (px, g) => {
  const K = MJ_OAK, W = MJ_WALL;
  for (let y = 0; y < 7; y++) for (let x = 4 - Math.min(4, y); x < MJ_BW - 4 + Math.min(4, y); x++) px(x, y, y < 1 ? K.l : (x + y) % 9 === 0 ? K.m : hash2(x >> 2, y, 3) < 0.2 ? K.m : '#5c3a2b');          // (the top he stands on)
  for (let x = 0; x < MJ_BW; x++) { px(x, 7, '#a8764e'); px(x, 8, K.h); px(x, 9, K.l); px(x, 10, K.m); px(x, 11, K.dk); }
  for (let y = 12; y < MJ_BH; y++) for (let x = 4; x < MJ_BW - 4; x++) {
    const u = (x - 4) % 32, v = y - 12, pan = u > 4 && u < 27 && v > 4 && v < 40; let c = K.m; if (x === 4) c = K.h; if (x === MJ_BW - 5) c = K.dk; if (pan) c = u === 5 || v === 5 ? K.dk : u === 26 || v === 39 ? K.h : K.d; if (!pan && hash2(x, y >> 2, 6) < 0.1) c = K.l; px(x, y, c);
  }
  for (const x of [4, 36, 68, MJ_BW - 8]) { px(x, 12, W.m, 4, MJ_BH - 12); px(x, 12, W.h, 1, MJ_BH - 12); px(x + 3, 12, W.dk, 1, MJ_BH - 12); }
  const cx = MJ_BW / 2, G = W.G, g0 = W.g; px(cx - 1, 19, G, 2, 20); px(cx - 9, 21, G, 18, 1); px(cx - 5, 39, g0, 10, 2); px(cx - 1, 17, '#f0dca0', 2, 2);
  for (const s of [-9, 8]) { for (let i = 0; i < 6; i++) { px(cx + s - i * 0.5, 22 + i, g0); px(cx + s + 1 + i * 0.5, 22 + i, g0); } px(cx + s - 3, 28, G, 7, 1); px(cx + s - 2, 29, g0, 5, 1); }
});
// the court's own maul, his own one grown as big as a man: a square stone head, its corner gone, a thick handle up out of it
// into a collar of old gold, and two chains to the handle's iron end
const MJ_VW = 46, MJ_VH = 122, MJ_VT = 88;          // (MJ_VT: where the stone starts)
const mjGavel = () => mjCv('gav', MJ_VW, MJ_VH, px => {
  const T = ['#151316', '#272429', '#3a353a', '#544d4e', '#716863', '#938778'], D = ['#140b08', '#26170f', '#3a2517', '#543a24', '#6e5132'], mid = MJ_VW / 2, hy = (MJ_VT + MJ_VH) / 2;
  for (let y = 4; y < MJ_VT; y++) for (let x = -5; x < 5; x++) { const wrap = (y > 26 && y < 34) || (y > 54 && y < 62), e = Math.abs(x + 0.5); let l = 0.62 - x * 0.09 + (hash2(x + 9, y >> 3, 2) - 0.5) * 0.18; if (e > 4) l = x < 0 ? 0.75 : 0; const A = wrap ? ['#160d08', '#241509', '#33200f', '#523620', '#7a5634'] : D; if (wrap && (y + x) % 4 === 0) l -= 0.3; px(mid + x, y, A[clamp(Math.floor(l * 5), 0, 4)]); }
  for (let y = 0; y < 8; y++) for (let x = -7; x < 7; x++) if (!((y < 2 || y > 6) && Math.abs(x + 0.5) > 5)) px(mid + x, y, y < 1 || x < -5 ? '#a2aab8' : x > 4 ? '#101218' : y === 4 ? '#2e323c' : '#59606e');
  for (let y = MJ_VT; y < MJ_VH; y++) for (let x = 0; x < MJ_VW; x++) {
    const ex = Math.min(x, MJ_VW - 1 - x), ey = Math.min(y - MJ_VT, MJ_VH - 1 - y); if (ex + ey < 2) continue;
    if (x > MJ_VW - 10 && y > MJ_VH - 9 && (x - (MJ_VW - 10)) + (y - (MJ_VH - 9)) > 8 + hash2(x >> 1, 4, 1) * 2) continue;          // (the corner that broke off)
    const sx = (x - mid) / mid, sy = (y - hy) / ((MJ_VH - MJ_VT) / 2); let l = 0.6 - sy * 0.2 - sx * 0.16 + (hash2(x >> 1, y >> 1, 4) - 0.5) * 0.2 + (hash2(x >> 3, y >> 2, 8) - 0.5) * 0.14;
    if (y < MJ_VT + 2) l = 0.95; else if (x < 2) l += 0.2; if (y > MJ_VH - 3 || x > MJ_VW - 3) l -= 0.35; const r = Math.hypot(sx * 1.15, sy * 1.15); if (r > 0.7 && r < 0.78) l -= 0.28; if (r > 0.78 && r < 0.86) l += 0.1;          // (a worn ring cut round its face)
    px(x, y, T[clamp(Math.floor(l * 6), 0, 5)]);
  }
  let x = 13; for (let y = MJ_VT + 3; y < MJ_VH - 8; y++) { x += (hash2(y, 2, 3) - 0.45) * 2; px(x, y, '#100e12'); if (y % 3) px(x + 1, y, '#716863'); }
  x = 34; for (let y = MJ_VH - 4; y > MJ_VT + 12; y--) { x -= (hash2(y, 5, 3) - 0.35) * 1.6; px(x, y, '#201e1d'); }
  for (let y = MJ_VT - 5; y < MJ_VT + 2; y++) for (let k = -10; k < 10; k++) px(mid + k, y, y === MJ_VT - 5 ? '#c8a860' : k < -7 ? '#ad8738' : k > 6 || y === MJ_VT + 1 ? '#4a340f' : y === MJ_VT - 2 ? '#5e4316' : '#7f6228');
});

// ---------------------------------------------------------------- the court, behind everyone
const MJ_PILX = [34, 152, 270, 414, 532, 640];
function mjCourtDraw(q, C, t) {
  const red = typeof Settings !== 'undefined' && Settings.motion === 'reduced', base = FLOOR_TOP + 9, img = (c, x, y) => q.drawImage(c, Math.round(x), Math.round(y));
  if (C.t2 != null) {          // (the gallery comes up out of the ground, shaking)
    const u = clamp((t - C.t2 - 0.08) / 0.55, 0, 1), k = 1 - Math.pow(1 - u, 2.4), y = base - 4 - MJ_GH * k, j = !red && u > 0 && u < 1 ? (Math.floor(t * 30) % 2 ? 1 : -1) : 0;
    if (u > 0) { q.save(); q.beginPath(); q.rect(-400, -400, 1500, 400 + base - 4); q.clip(); img(mjGallery(), 340 - MJ_GW / 2 + j, y); q.restore(); q.fillStyle = 'rgba(6,4,10,0.5)'; q.fillRect(-60, base - 4, 800, 2); }
  }
  if (C.t1 != null) MJ_PILX.forEach((x, i) => {
    const d = t - C.t1 - 0.06 - mjPilAt(i), k = clamp(d / 0.26, 0, 1), y = base + 4 - 262 * (1 - k * k), set = d > 0.26 ? Math.round(2 * Math.exp(-(d - 0.26) * 12) * Math.abs(Math.cos((d - 0.26) * 34))) : 0; if (d < 0) return;
    for (let z = 0; z < 5; z++) { q.fillStyle = 'rgba(6,4,10,' + (0.34 * k).toFixed(2) + ')'; q.fillRect(Math.round(x - 24 + z * 2), base + 1 + z, 48 - z * 2 + 8, 1); }
    img(mjPillar(i), x - MJ_PW / 2, y - MJ_PH - set);
  });
}
const mjPilAt = i => [0.3, 0.14, 0, 0.07, 0.21, 0.36][i];
{
  const sd = Stage.draw; Stage.draw = function (g) {
    const r = sd.apply(this, arguments), F = typeof App !== 'undefined' && App.F || View.F; if (!F || !F.mjCourt || (App.screen && App.screen !== 'fight')) return r;
    Lens.chunky(q => mjCourtDraw(q, F.mjCourt, F.t)); return r;
  };
}

// the laws are hauled higher while the great maul is coming down, and while one of the party is acting: their keys and
// bars are drawn right where the laws hang
function mjLawUp(F, t) {
  const want = F.act && !F.act.done && F.act.actor.side === 'hero' && (F.act.blows || []).length ? 1 : 0, K = F.mjHaul;
  if (!K || t < K.t) F.mjHaul = { t, k: want }; else if (t > K.t) { const d = Math.min(0.1, t - K.t) / 0.35; K.k = clamp(K.k + clamp(want - K.k, -d, d), 0, 1); K.t = t; }
  return Math.max(62 * smooth(F.mjHaul.k), mjRulingUp(F, t));
}
function mjRulingUp(F, t) {
  const a = F.act || F.lastAct; if (!a || a.id !== 'mjRuling' || !a.mjShown) return 0; const S = a.t0 + a.mjS + MJ_RUL.first - 1.25, E = a.blows[a.blows.length - 1].L + MJ_RUL.down + 0.2;
  return 62 * smooth(clamp((t - S) / 0.5, 0, 1)) * (1 - smooth(clamp((t - E) / 0.6, 0, 1)));
}
// ---------------------------------------------------------------- him up on the bench, the great maul, the shadow it throws
FX_KINDS.mjShade = function (q, e, u, dt) {
  const k = clamp(dt / e.grow, 0, 1), rx = Math.round(e.r * (0.35 + 0.65 * k * k)), ry = Math.max(2, Math.round(rx * 0.3)), a = dt > e.grow + 0.12 ? 1 - clamp((dt - e.grow - 0.12) / 0.35, 0, 1) : 0.3 + 0.45 * k;
  for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry)))); q.globalAlpha = a; q.fillStyle = '#07040b'; q.fillRect(Math.round(e.x - w), Math.round(e.y + y), w * 2, 1); } q.globalAlpha = 1;
};
FX_FLOOR.add('mjShade');
// the bang on the bench: splinters and a flat sheet of dust off the wood
FX_KINDS.mjRap = function (q, e, u, dt) { for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, h = hash2(i, e.seed, 1), x = e.x + s * (6 + 34 * h * easeOut(u)), y = e.y - (2 + 18 * hash2(i, e.seed, 2)) * Math.sin(Math.PI * Math.min(1, u * 1.2)); mjPx(q, x, y, i % 3 ? '#e2c48e' : '#fff6dc', 1 - u, i % 3 ? 1 : 2, 1); } q.globalAlpha = 1; };
function mjGavelDraw(q, b, t, prev) {
  const g = b.tgt, gv = View.of(g), s = t - b.L, top = g.y - 132, hit = g.y - 27, good = b.grade && b.key === 'act' && (b.grade === 'clean' || b.grade === 'good'), from = Math.max(-1.0, prev == null ? -1 : prev - b.L + 0.12); if (s < from || s > 1.05) return;
  let y, x = g.x;
  if (s < -MJ_RUL.drop) { const k = clamp((s - from) / Math.min(0.42, -MJ_RUL.drop - from), 0, 1); y = lerp(-50, top, 1 - (1 - k) * (1 - k)); x += Math.sin(s * 5) * 2 * (1 - clamp((s + 0.6) / 0.3, 0, 1)); }
  else if (s < 0) { const k = (s + MJ_RUL.drop) / MJ_RUL.drop; y = lerp(top, hit, k * k); }
  else if (s < 0.34) y = good ? hit - 16 * Math.sin(Math.PI * Math.min(1, s / 0.3)) : hit + 7 * Math.min(1, s / 0.05);
  else y = lerp(good ? hit : hit + 7, -60, Math.pow((s - 0.34) / 0.7, 1.7));
  const X = Math.round(x - MJ_VW / 2), Y = Math.round(y - MJ_VH);
  if (Y > -10) for (const c of [17, MJ_VW - 17]) mjChainQ(q, { x: X + c, y: -12 + (Y & 1) }, { x: X + c, y: Y + 1 });
  if (s > -0.2 && s < 0.02) for (let i = 3; i > 0; i--) { q.globalAlpha = 0.14 * (4 - i); q.drawImage(mjGavel(), X, Y - i * 13); } q.globalAlpha = 1; q.drawImage(mjGavel(), X, Y);
}
{
  const st0 = ART.magistrate.state, bk0 = ART.magistrate.drawBack;
  ART.magistrate.state = function (v, p, t, a) { st0.call(this, v, p, t, a); const k = mjBenchUp(View.F, t); if (k > 0 && !v.u.down) { const j = k < 1 && Math.floor(t * 30) % 2 ? 1 : 0; v.lift = (v.lift || 0) - Math.round(MJ_RUL.high * k) + j; } };
  ART.magistrate.drawBack = function (q, v, t) {
    bk0.call(this, q, v, t); const k = mjBenchUp(View.F, t); if (k <= 0) return; const h = Math.round(MJ_RUL.high * k) + 7;
    q.fillStyle = 'rgba(6,4,10,0.45)'; for (let i = 0; i < 5; i++) q.fillRect(Math.round(v.x - 54 + i * 2), Math.round(v.y + 2 + i), 108 - i * 4, 1);
    q.drawImage(mjBench(), 0, 0, MJ_BW, h, Math.round(v.x - MJ_BW / 2), Math.round(v.y + 4 - h), MJ_BW, h);
  };
}

// ---------------------------------------------------------------- what goes with the two moves
{
  const fx0 = ART.magistrate.actFx, cam0 = ART.magistrate.cineCam;
  ART.magistrate.actFx = function (V, a, t, due, dir) {
    if (a.id !== 'mjObject' && a.id !== 'mjRuling') return fx0.call(this, V, a, t, due, dir);
    const v = V.of(a.actor), T0 = a.t0, u = a.actor, play = (n, at) => Sfx.play(n, Math.max(0, at - t)); if (!v) return;
    if (a.id === 'mjObject') {
      if (due('ob', T0 + 0.02)) { play('mjObjS', T0 + 0.02); V.shake = { t0: T0 + 0.02, amp: 4, dir: -dir, len: 0.26 }; if (!a.mjFromSeat) Fx.kind('mjKnock', { x: v.x, y: v.y - 34, d: -dir, r: 26, n: 12, seed: 9, t0: T0 + 0.02, life: 0.3 }); }
      if (!a.mjFromSeat) [0.7, 0.9, 1.1].forEach((k, i) => { if (due('s' + i, T0 + k)) { play('mjSlab', T0 + k); for (const d of [1, -1]) Fx.kind('mjDust', { x: u.x - dir * 10 + d * 11, y: u.y + 1, d, r: 5, t0: T0 + k, life: 0.5, seed: i * 2 + d }); } });
      if (due('st', T0 + (a.mjFromSeat ? 0.5 : 1.45))) play('mjSit', T0 + (a.mjFromSeat ? 0.5 : 1.45)); return;
    }
    const S = T0 + a.mjS; if (a.mjUp != null) (a.mjSatUp ? [0.94, 1.16, 1.38] : [1.14, 1.36, 1.58]).forEach((k, i) => { if (due('ck' + i, T0 + a.mjUp + k)) play('mjClank', T0 + a.mjUp + k); });
    MJ_RUL.hits.forEach((h, i) => {
      const at = S + h; if (due('hv' + i, at - 0.4)) play('mjHeave', at - 0.4); if (!due('fl' + i, at)) return; const x = u.x + dir * 15, y = u.y;
      play('mjBoom', at); Fx.kind('mjCrack', { x, y: y + 1, r: 18 + 7 * i, t0: at, life: 2.2, seed: 5 + i }); for (const d of [1, -1]) Fx.kind('mjDust', { x: x + d * 6, y: y + 2, d, r: 9 + 3 * i, t0: at, life: 0.9, seed: 8 + d + i * 3 }); Fx.kind('mjChips', { x, y, n: 14, v: 90, t0: at, life: 1.1, seed: 4 + i }); V.shake = { t0: at, amp: 4 + i, dir, len: 0.34 };
      if (i === 0) MJ_PILX.forEach((X, j) => { const L = at + 0.32 + mjPilAt(j); if (j % 2 === 0) Sfx.play('mjPillar', Math.max(0, L - t)); for (const d of [1, -1]) Fx.kind('mjDust', { x: X + d * 10, y: FLOOR_TOP + 14, d, r: 9, t0: L, life: 1, seed: j * 2 + d }); });
      if (i === 1) { play('mjGrind', at + 0.08); for (let j = 0; j < 9; j++) Fx.kind('mjDust', { x: 20 + j * 78, y: FLOOR_TOP + 10, d: j % 2 ? 1 : -1, r: 8, t0: at + 0.1 + 0.05 * (j % 4), life: 0.9, seed: 30 + j }); }
      if (i === 2) { play('mjGrind', at + 0.1); for (const d of [1, -1]) for (const k of [0.1, 0.4, 0.7]) Fx.kind('mjDust', { x: u.x + d * 44, y: u.y + 4, d, r: 10, t0: at + k, life: 0.9, seed: 50 + d + Math.round(k * 10) }); }
    });
    const L = S + MJ_RUL.laws; if (due('lw', L)) (a.mjRul || []).forEach((id, i, A) => { play('mjChain', L + 0.26 + i * 0.2); play('mjClank', L + 0.6 + i * 0.2); Fx.kind('mjMotes', { x: mjSlotX(i, A.length), y: MJ_LAWY + 16, w: 34, n: 18, t0: L + 0.76 + i * 0.2, life: 1.1, seed: 3 + i }); });
    a.blows.forEach((b, i) => {
      if (a.done && b.i >= a.bi) return; const g = b.tgt, end = i === a.blows.length - 1, prev = i ? a.blows[i - 1] : null, near = prev && prev.tgt === g ? prev.L : null, at = b.L - MJ_RUL.drop, lead = Math.min(1, prev ? b.L - prev.L - 0.12 : 1);
      if (due('sh' + i, b.L - lead)) { Fx.kind('mjShade', { x: g.x, y: g.y + 1, r: end ? 32 : 28, grow: lead, t0: b.L - lead, life: lead + 0.5, seed: i }); play('mjChain', b.L - lead + 0.1); V.props = (V.props || []).concat({ F: V.F, t0: b.L - lead, t1: b.L + 1.06, y: () => g.y + 0.5, draw: (q, tt) => mjGavelDraw(q, b, tt, near) }); }
      if (due('rp' + i, at)) { play('mjRapS', at); const c = v.p ? mjAt(v, mjRig(v.p).maul.c) : { x: u.x + dir * 27, y: u.y - 50 }; Fx.kind('mjRap', { x: u.x + dir * 27, y: u.y - MJ_RUL.high - 1, t0: at, life: 0.4, seed: 60 + i }); V.shake = { t0: at, amp: 2, dir, len: 0.12 }; }
      if (due('hit' + i, b.L)) {
        play('mjGavelS', b.L); Fx.kind('mjKnock', { x: g.x, y: g.y - 27, d: dir, r: end ? 34 : 28, n: 14, seed: 4 + i, t0: b.L, life: 0.32 }); Fx.kind('mjChips', { x: g.x, y: g.y - 26, n: 14, v: 80, t0: b.L, life: 1, seed: 14 + i }); Fx.kind('mjCrack', { x: g.x, y: g.y + 1, r: end ? 28 : 21, t0: b.L + 0.03, life: 2, seed: 24 + i }); for (const d of [1, -1]) Fx.kind('mjDust', { x: g.x + d * 8, y: g.y + 2, d, r: end ? 13 : 10, t0: b.L + 0.03, life: 0.9, seed: 34 + i * 2 + d });
        V.shake = { t0: b.L, amp: end ? 7 : 5, dir, len: 0.34 }; V.punch = { t0: b.L, amp: end ? 0.14 : 0.08, x: g.x, y: g.y - 30 };
      }
    });
    const D = a.blows[a.blows.length - 1].L + MJ_RUL.down; if (due('dw', D)) play('mjGrind', D);
  };
  // (the whole court while it comes back, then everyone and the bench together)
  ART.magistrate.cineCam = function (V, a, t, c) {
    if (a.id !== 'mjRuling') return cam0 ? cam0.call(this, V, a, t, c) : null; if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return null;
    const S = a.t0 + a.mjS, L = a.blows[a.blows.length - 1].L, k = smooth(clamp((t - S - 0.2) / 0.7, 0, 1)) * (1 - smooth(clamp((t - L - 0.9) / 0.9, 0, 1))); return k > 0 ? { z: lerp(c.z, 1, k), x: lerp(c.x, 320, k), y: lerp(c.y, 180, k) } : null;
  };
}

// ---------------------------------------------------------------- OBJECTION!, and the law the party writes
FX_LOST_WORD.rest = 'LOST TURN';
{
  const on0 = View.on; View.on = function (e) { const r = on0.call(this, e); if (e.type === 'mjWrit') { Sfx.play('mjWriteS'); Sfx.play('mjChain', 0.4); Sfx.play('mjClank', 0.7); } return r; };
  const ui0 = HeroFx.drawUI; HeroFx.drawUI = function (t) {
    if (!Menu.mjPickOn && View.F && View.F.mjLaws) mjPickMenu();          // (the film page draws before the page has finished loading)
    const r = ui0.apply(this, arguments), F = View.F, a = F && (F.act || F.lastAct); if (!a || a.id !== 'mjObject' || App.noHud) return r; const d = t - a.t0 - 0.06; if (d < 0 || d > 1.75) return r;
    const g = UI.g, n = 4, T = bigText('OBJECTION!', n, HOT[0], { outline: HOT[4] }), k = back(clamp(d / 0.2, 0, 1), 0.24), off = d > 1.5 ? Math.round(420 * Math.pow((d - 1.5) / 0.25, 2)) : 0, x = Math.round(AW / 2 - T.tw / 2 - (1 - k) * 260) + off, y = 134;
    slab(g, x - 26 + 5, y - 10 + 5, T.tw + 60, n * 8 + 34, 12, '#05040a'); slab(g, x - 26, y - 10, T.tw + 60, n * 8 + 34, 12, '#b0361c'); popWord(g, 'OBJECTION!', x, y, n, d, HOT[0], null, { outline: HOT[4] }); return r;
  };
}
// a pick of laws in the middle of a fight. S: { mode, cmd (what F.choose is told), key (F[key].ids, the pick), word, sub, of(id): { name, short } }
function lawPickMenu(S) {
  const M = S.mode, flag = M + 'On', row = M + 'Row'; if (Menu[flag]) return; Menu[flag] = true; const on = m => m.mode === M, wrap = (k, fn) => { const o = Menu[k]; Menu[k] = function (...A) { return on(this) ? fn.apply(this, A) : o.apply(this, A); }; };
  Menu[row] = 0;
  const up = Menu.update; Menu.update = function () { const r = up.apply(this, arguments), F = App.F; if (F && F[S.key] && F.phase === 'menu' && this.mode && this.mode !== M && !App.auto) { this.mode = M; this[row] = 0; } return r; };
  wrap('rows', () => (App.F[S.key] ? App.F[S.key].ids : []).map(id => ({ id, label: S.of(id).name })));
  wrap('sel', function () { return this[row]; }); wrap('curRow', function () { return this[row]; }); wrap('setRow', function (i) { this[row] = i; }); wrap('back', () => false); wrap('can', () => true); wrap('whyNot', () => null);
  wrap('move', function (d) { const n = this.rows().length; this[row] = (this[row] + d + n) % n; Sfx.play('uiMove'); });
  wrap('prompt', function () { const c = this.cur(); return c ? S.of(c.id).short : ''; });
  wrap('confirm', function () { const c = this.cur(); if (c && App.F.choose({ cmd: S.cmd, id: c.id })) { Sfx.play('ui'); this.mode = null; } });
  const k0 = Menu.key; Menu.key = function (code) { const d = on(this) && /^(?:Digit|Numpad)([1-9])$/.exec(code); if (d) { if (d[1] <= this.rows().length) { this[row] = d[1] - 1; this.confirm(); } return true; } return k0.call(this, code); };
  wrap('draw', function () {
    const w = UIA.now(), open = UIA.since('menu.mode', M, w), g = UI.g, rows = this.rows(), sel = this[row], K = rows.map((r, i) => Object.assign(MENU2.row(r), { num: MENU2.num(M, r, i) })), at = MENU2.at(M, rows.length); if (!rows.length) return; MENU2.sparks(w);
    if (K[sel]) at.n2 = MENU2.size(at, K[sel], sel); const ps = UIA.since('menu.sel', M + ':' + sel, w);
    const cw = 226, says = this.prompt(), hy = at.y - 17 - (8 + 11 * uiWrapLines(keyWords(says), cw - 20, { color: HY.cream }).length) - 48; popWord(g, S.word, 16, hy, 2, open, HOT[0], null, { outline: HOT[4] }); uiText(S.sub, 16, hy + 33, { color: HOT[1], edge: 'line' });
    cmdList(K, at, sel, UIK.t - ps, open); if (open > 0.1) this.drawCard(null, 12, at.y - 14, cw, keyWords(says)); const C = this.cells()[sel]; if (C) this.selRect = C;
  });
}
const mjPickMenu = () => lawPickMenu({ mode: 'mjPick', cmd: 'mjWrit', key: 'mjPick', word: 'OBJECTION!', sub: 'Write him a law. Only he has to obey it.', of: id => MJ_WRITS[id] });
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') mjPickMenu(); });

Object.assign(SOUNDS, {
  mjObjS(S, t) { S.thump(t, { f0: 170, f1: 40, dur: 0.34, gain: 0.5 }); S.burst(t, { dur: 0.05, f: 1600, q: 1, gain: 0.34 }); for (const [f, d] of [[392, 0], [587, 0.05], [784, 0.1]]) S.tone(t + 0.04 + d, 0.6, { type: 'triangle', f0: f, f1: f, gain: 0.07, attack: 0.004 }); },
  mjWriteS(S, t) { for (let i = 0; i < 7; i++) S.burst(t + i * 0.055, { dur: 0.04, f: 1500 + 500 * (i % 3), q: 2.2, gain: 0.07 }); S.thump(t + 0.42, { f0: 190, f1: 70, dur: 0.14, gain: 0.26 }); },
  mjPillar(S, t) { S.thump(t, { f0: 96, f1: 28, dur: 0.5, gain: 0.46 }); S.burst(t, { dur: 0.3, f: 320, f1: 90, type: 'lowpass', gain: 0.2 }); S.burst(t + 0.02, { dur: 0.05, f: 520, q: 1.2, gain: 0.16 }); },
  mjGrind(S, t) { S.burst(t, { dur: 0.75, f: 190, f1: 120, type: 'lowpass', gain: 0.3 }); for (let i = 0; i < 9; i++) S.burst(t + i * 0.08, { dur: 0.06, f: 420 + 120 * (i % 3), q: 1.6, gain: 0.07 }); S.thump(t + 0.72, { f0: 110, f1: 40, dur: 0.24, gain: 0.34 }); },
  mjRapS(S, t) { S.burst(t, { dur: 0.03, f: 1250, q: 2.4, gain: 0.4 }); S.thump(t, { f0: 330, f1: 110, dur: 0.12, gain: 0.42 }); S.burst(t + 0.07, { dur: 0.05, f: 700, q: 2, gain: 0.08 }); },
  mjGavelS(S, t) { S.thump(t, { f0: 140, f1: 30, dur: 0.46, gain: 0.6 }); S.burst(t, { dur: 0.06, f: 780, q: 1.1, gain: 0.4 }); S.burst(t + 0.03, { dur: 0.32, f: 420, f1: 90, type: 'lowpass', gain: 0.24 }); for (let i = 0; i < 4; i++) S.tone(t + 0.02 + i * 0.03, 0.1, { type: 'triangle', f0: 1500 - 120 * i, f1: 1300, gain: 0.025, attack: 0.001 }); },
});
