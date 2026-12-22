'use strict';
// THE THUNDER KNIGHT'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: thknight-moves.js; body: thknight.js). The bolts are eel-fx.js's.
//
// Two separate things, always: the FLASH, which makes no sound at all, away behind him at whatever distance the storm is; and the THUNDER,
// which is the blow. Between the two there is only a hum in his armour. Everything else is weight: iron, rust, and the ground giving.

const TN_RUSTY = ['#a87a52', '#7c4e2c', '#57321d', '#3a2014', '#24140e', '#140b09'], TN_STEEL = ['#f2f8f8', '#c2ced2', '#7d8c98', '#4a5868', '#2b3442', '#12161e'], TN_HOTT = ['#ffffff', '#d6f4ff', '#8ad2ff', '#3f92e6', '#2450a4', '#101c3c'];
// where he and his sword are at T
function tnPt(a, T) { const v = View.of(a.actor), p = poseAt(actionKeys(a), TN_POSES, 'idle', View.dispTime ? View.dispTime(a, T) : T), G = tnRig(p), s = View.dirOf(a.actor); return { p, G, s, w: P => ({ x: v.x + s * P.x, y: v.y + P.y }) }; }

// ---------------------------------------------------------------- the storm itself, behind everyone, as near as it is
ART.thknight.drawBack = function (q, v, t) {
  const u = v.u, F = View.F, a = F && F.act && F.act.actor === u ? F.act : null, big = a && a.id === 'tnStorm' && a.blows.length > 3 ? smooth(clamp((t - a.t0 - 0.7) / 0.9, 0, 1)) * (1 - smooth(clamp((t - a.blows[a.blows.length - 1].L - 0.9) / 1, 0, 1))) : 0, near = u.down ? 0 : u.tnNear || 0;
  if (v.tnSky == null) v.tnSky = near; const dt = clamp(t - (v.tnSkyT || t), 0, 0.1); v.tnSkyT = t; v.tnSky += clamp(near - v.tnSky, -dt * 0.9, dt * 0.9);
  const k = v.tnSky, y = (k < 1 ? lerp(-64, -18, k) : lerp(-18, 20, k - 1)) + big * lerp(74, 8, k / 2), out = u.down && v.tnDead ? clamp((t - v.tnDead) / 2, 0, 1) : 0; if (out >= 1) return;
  for (const [n, sp, dy, al] of [[1, 5, -8, 0.95], [0, 14, 6, 1]]) { const c = ceBank(n), o = ((t * sp) % 480 + 480) % 480; q.globalAlpha = al * (1 - out); for (let x = -160 - o; x < 800; x += 480) q.drawImage(c, Math.round(x), Math.round(y + dy - out * 40)); } q.globalAlpha = 1;
  // the same cloud lit from inside, when it flashes
  const L = v.tnLit; if (L && t >= L.t0 && t < L.t0 + 0.5) { const e = t - L.t0, f = (e < 0.06 ? 1 : 0.75 * (1 - (e - 0.06) / 0.44)) * (hash2(Math.floor(t * 26), 3, 5) < 0.25 && e > 0.06 ? 0.5 : 1), o = ((t * 14) % 480 + 480) % 480; for (const s of [1, 0.84, 0.68, 0.52, 0.36]) { q.save(); q.beginPath(); q.ellipse(L.x, y + 56, L.r * s, 64 * s, 0, 0, TAU); q.clip(); q.globalAlpha = f * 0.26; for (let x = -160 - o; x < 800; x += 480) q.drawImage(ceBank('lit'), Math.round(x), Math.round(y + 6)); q.restore(); } }
  if (k > 1 || big > 0) { const n = Math.round(90 * Math.max(clamp(k - 1, 0, 1) * 0.6, big)); for (let i = 0; i < n; i++) { const z = j => hash2(i, j, 6), ph = (t * (2 + z(1)) + z(2)) % 1, x = Math.round(z(3) * 760 - 60 - ph * 40), y1 = lerp(y + 96, 178 + z(4) * 170, ph); q.fillStyle = z(5) < 0.3 ? '#5d7f9c' : '#33475f'; q.fillRect(x, Math.round(y1), 1, 6); } }
  // small sparks at his feet when it is close
  if (k > 0.5 && !u.down) { const j = Math.floor(t * 12); if (hash2(j, 1, 8) < 0.2 * k) ceBolt(q, { x: v.x + (hash2(j, 2, 8) - 0.5) * 34, y: u.y - 4 }, { x: v.x + (hash2(j, 3, 8) - 0.5) * 78, y: u.y + 5 }, t, { w: 1, j: 8, seed: j & 63, dim: 0.3 }); }
};
// the flash: far off it is a thread on the horizon; near, a tree behind the hills; overhead it comes down just at his back. No sound
FX_KINDS.tnFlash = (q, e, u, dt) => {
  const n = e.n, A = { x: e.x + [10, 24, 30][n], y: [30, 10, -10][n] }, B = { x: e.x, y: [173, 178, 236][n] }; if (dt < 0.07) { q.fillStyle = `rgba(190,225,255,${[0.07, 0.11, 0.16][n]})`; q.fillRect(-60, -60, 780, 480); }
  if (dt < 0.09 || (dt > 0.13 && dt < 0.22)) ceBolt(q, A, B, e.t0, { w: [1, 2, 4][n], j: [12, 26, 34][n], seed: e.seed + (dt > 0.1 ? 1 : 0), forks: [0.25, 0.45, 0.6][n], dim: dt > 0.1 ? 0.5 : 0 }); for (let i = -7; i <= 7; i++) { q.globalAlpha = (1 - Math.abs(i) / 8) * 0.5 * (1 - u); q.fillStyle = '#8ad2ff'; q.fillRect(Math.round(B.x + i * [2, 4, 6][n]), B.y, [2, 4, 6][n], 1); } q.globalAlpha = 1;
};
// the ground opened by it: black, and hot blue down in it, cooling
FX_KINDS.tnScar = (q, e, u, dt) => {
  const go = easeOut(clamp(dt / 0.12, 0, 1)), heat = 1 - clamp((dt - 0.1) / (e.life * 0.55), 0, 1), off = clamp((u - 0.7) / 0.3, 0, 1);
  const run = (P, w, sd) => {
    const n = P.length - 1; for (let i = 0; i < n * go; i++) { const a = P[i], b = P[i + 1], l = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)); for (let k = 0; k < l; k += 0.8) { const f = (i + k / l) / n, W = w * (1 - f * 0.7), x = Math.round(lerp(a.x, b.x, k / l)), y = Math.round(lerp(a.y, b.y, k / l)); if (hash2(x, y, sd) < off) continue; const H = Math.max(1, Math.round(W)); q.fillStyle = '#05060a'; q.fillRect(x - 1, y - (H >> 1), 2, H); const g = heat * (1.2 - f * 0.5) + (hash2(x >> 1, Math.floor(dt * 10), sd) - 0.5) * 0.4; if (g > 0.22) { q.fillStyle = TN_HOTT[clamp(Math.round(4 - g * 4), 0, 4)]; q.fillRect(x, y - (H >> 2), 1, Math.max(1, H >> 1)); } } }
  };
  for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), an = (e.a0 == null ? i / e.n * TAU + z(1) * 0.6 : lerp(e.a0, e.a1, (i + z(1)) / e.n) * D2R), l = e.R * (0.55 + 0.5 * z(2)), x1 = e.x + Math.cos(an) * l, y1 = e.y + Math.sin(an) * l * 0.34, P = pgJag(e.x, e.y, x1, y1, 9, e.seed + i * 3); run(P, e.w || 4, e.seed + i); const m = P[P.length >> 1]; run(pgJag(m.x, m.y, m.x + Math.cos(an + 0.8) * l * 0.4, m.y + Math.sin(an + 0.8) * l * 0.14, 5, e.seed + i * 5 + 1), (e.w || 4) * 0.5, e.seed + i + 40); }
};
// rust, off his breastplate: one brown cloud that rolls over them, with grit and a few sparks in it
FX_KINDS.tnCloud = (q, e, u, dt, t) => {
  const S = [], go = clamp(dt / e.D, 0, 1), cut = clamp((dt - e.D) / (e.life - e.D), 0, 1); for (let i = 0; i < 17; i++) { const z = j => hash2(i, j, e.seed), k = Math.max(0, go * 1.25 - z(1) * 0.3), x = lerp(e.x0, e.x1, easeOut(Math.min(1, k))) + (z(2) - 0.5) * 34 * k + e.dir * 46 * cut * (0.5 + z(3)), y = lerp(e.y0, e.y1, Math.min(1, k)) + (z(4) - 0.5) * 40 * k - 8 * cut + Math.sin(dt * 5 + i) * 2, r = (4 + 10 * k) * (0.6 + 0.6 * z(5)) * (1 + 0.5 * cut); S.push([x, y, r]); }
  pgSmoke(q, S, { T: TN_RUSTY, t: dt, cut: 0.12 + cut * 0.85, seed: e.seed, k: Math.floor(dt * 12), floor: e.fy, a: 0.82 });
  for (let i = 0; i < 44; i++) { const z = j => hash2(i, j, e.seed + 9), b = S[i % S.length], x = b[0] + (z(1) - 0.5) * b[2] * 2.4, y = b[1] + (z(2) - 0.5) * b[2] * 2.2 + 30 * cut * z(3); if (z(4) < cut) continue; q.fillStyle = z(5) < 0.2 ? (Math.floor(t * 18 + i) % 3 ? '#8ad2ff' : '#ffffff') : TN_RUSTY[z(5) < 0.6 ? 0 : 1]; q.fillRect(Math.round(x), Math.round(y), z(6) < 0.4 ? 2 : 1, 1); }
};
// the sword's point along the ground: a low fan of sparks, and the line it scores
FX_KINDS.tnDrag = (q, e, u, dt, t) => {
  const T = e.t0 + dt, v = View.of(e.a.actor), H = e.H || (e.H = []); if (T < e.T1 && v && v.p) { const G = tnRig(v.p), P = { x: v.x + (v.flip ? -1 : 1) * G.tip.x, y: v.y + 2, t: T }; if (G.tip.y > -5) { H.push(P); if (hash2(Math.floor(t * 40), 2, 4) < 0.5) Fx.sparks({ x: P.x, y: P.y - 1, dx: e.dir * -0.7, dy: -0.5, n: 2, speed: 70, t0: T, tones: ['#fff0c8', '#ffb050', '#c0561a'] }); } }
  for (const p of H) { const k = (T - p.t) / 1.6; if (k > 1) continue; q.fillStyle = k < 0.12 ? '#ffd890' : k < 0.3 ? '#a0622f' : '#0b0d14'; if (hash2(Math.round(p.x), 1, 2) > k * k) q.fillRect(Math.round(p.x) - 1, Math.round(p.y), 3, k < 0.3 ? 2 : 1); }
};
for (const k of ['tnFlash', 'tnScar', 'tnDrag']) FX_FLOOR.add(k);
// current running along an arm and over somebody held by it
FX_KINDS.tnHeld = (q, e, u, dt, t) => { const v = View.of(e.a.actor), w = View.of(e.tgt); if (!v || !v.p || !w) return; const G = tnRig(v.p), s = v.flip ? -1 : 1, P = k => ({ x: v.x + s * k.x, y: v.y + k.y }), h = P(G.handL); ceBolt(q, P({ x: G.lean, y: G.sR.y + 8 }), P(G.elL), t, { w: 2, j: 7, seed: 3 }); ceBolt(q, P(G.elL), h, t, { w: 3, j: 8, seed: 5 }); for (let i = 0; i < 3; i++) ceBolt(q, h, { x: w.x + (hash2(i, Math.floor(t * 20), 3) - 0.5) * 22, y: w.u.y - 4 - 40 * hash2(i, Math.floor(t * 20), 4) }, t, { w: i ? 1 : 2, j: 12, seed: 8 + i, dim: u * 0.4 }); };
// ---------------------------------------------------------------- the whole bolt, held by the sword
const tnWholeA = (e, T) => { const K = e.K; if (T <= K[0].t) return K[0].a; for (let i = 1; i < K.length; i++) if (T < K[i].t) { const k = (T - K[i - 1].t) / (K[i].t - K[i - 1].t); return lerp(K[i - 1].a, K[i].a, i === 1 ? easeIn(k) : smooth(k)); } return K[K.length - 1].a; };
FX_KINDS.tnWhole = (q, e, u, dt, t) => {
  const T = e.t0 + dt, v = View.of(e.a.actor); if (!v || !v.p) return; const G = tnRig(v.p), s = v.flip ? -1 : 1, P = { x: v.x + s * G.tip.x, y: v.y + G.tip.y }, H = { x: v.x + s * G.hand.x, y: v.y + G.hand.y }, off = clamp((T - e.T1) / (e.life - (e.T1 - e.t0)), 0, 1), ray = (an, l) => ({ x: P.x + Math.cos(an) * l, y: P.y + Math.sin(an) * l });
  const an = tnWholeA(e, T), up = T < e.K[0].t, E = ray(an, up ? P.y + 90 : 470);
  // where it has just been: the sky it has burnt through, fading
  if (!up) for (let i = 14; i >= 1; i--) { const T0 = T - i * 0.018; if (T0 < e.K[0].t) continue; const b = tnWholeA(e, T0), a2 = tnWholeA(e, T0 + 0.02); if (Math.abs(a2 - b) < 0.002) continue; const A = ray(b, 470), B = ray(a2, 470); q.globalAlpha = 0.34 * (1 - i / 15) * (1 - off); q.fillStyle = i < 4 ? '#8ad2ff' : i < 9 ? '#3f92e6' : '#2450a4'; q.beginPath(); q.moveTo(P.x, P.y); q.lineTo(A.x, A.y); q.lineTo(B.x, B.y); q.fill(); } q.globalAlpha = 1; if (off >= 1) return;
  const w = (up ? lerp(1, 6, clamp(dt / 0.1, 0, 1)) : 7) * (1 - off); ceBolt(q, P, E, t, { w: w * 0.35, j: 60, seed: 4, forks: 0.5, dim: Math.min(1, 0.35 + off) }); ceBolt(q, P, E, t, { w: w * 0.35, j: 44, seed: 11, forks: 0.6, dim: off }); ceBolt(q, P, E, t, { w, j: 17, seed: 2, forks: 0.35, dim: off * 0.8 });
  for (let i = 0; i < 3; i++) ceBolt(q, H, { x: v.x + (hash2(i, Math.floor(t * 18), 2) - 0.5) * 90, y: v.u.y + 4 - 10 * i * hash2(i, Math.floor(t * 18), 3) }, t, { w: 1, j: 20, seed: 20 + i, dim: Math.min(1, 0.2 + off) });
};

// ---------------------------------------------------------------- the moves
ART.thknight.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av || !av.p) return; const id = a.id, T0 = a.t0, B = a.blows, E = B[B.length - 1], live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, T - t, o), sd = k => Math.floor(T0 * 31 + k * 13) & 127, near = clamp(a.actor.tnNear || 0, 0, 2), y0 = av.y;
  const light = (x, y, r, t0, life, al = 0.5) => V.lights.push({ x, y, r, col: [150, 205, 255], a: al * 0.7, t0, life }), shake = (t0, amp, len = 0.14) => { V.shake = { t0, amp, dir, len }; }, hit = (b, up = 22) => { const v = V.of(b.tgt || a.target); return v ? { x: v.x, y: v.u.y - up, fy: v.u.y, v } : null; };
  const bolt = (A, Z, L, o) => Fx.kind('ceBolt', Object.assign({ A, B: Z, t0: L, life: 0.26, seed: sd(L * 11) }, o)), forks = (c, L, R, o) => Fx.kind('ceForks', Object.assign({ x: c.x, y: c.y, R, t0: L, life: 0.32, seed: sd(L * 9) }, o)), scar = (x, y, L, R, o) => Fx.kind('tnScar', Object.assign({ x, y, R, n: 6, t0: L, life: 2, seed: sd(L * 7) }, o));
  const dust = (x, y, L, n = 4) => { for (const d of [-1, 1]) Fx.dust({ x, y, dir: d, n, t0: L }); }, rocks = (x, y, L, n, sp) => Fx.kind('pgRocks', { x, y, n, sp, dir: 0, t0: L, life: 1.3, seed: sd(L * 5) });
  const trail = (k, t0, T1, o) => { if (due('tr' + k, t0)) Fx.kind('pgTrail', Object.assign({ at: T => { const P = tnPt(a, T), G = P.G; return [P.w(G.at(G.k0 + 16)), P.w(G.tip), P.w(G.hand)]; }, t0, T1, tail: 0.2, life: T1 - t0 + 0.2, seed: sd(k * 3), tones: TN_STEEL }, o)); }, tipAt = T => { const P = tnPt(a, T); return P.w(P.G.tip); };
  // every flash, and the hum that fills the gap after it
  if (a.tnF) a.tnF.forEach((f, i) => {
    const n = id === 'tnStorm' ? i : near;
    if (due('fl' + i, f.t)) { const x = n === 2 ? av.x + 46 + 20 * hash2(i, sd(1), 3) : [500, 70, 400, 210][(sd(i) + i) % 4] + 40 * hash2(i, sd(2), 3), c = tnPt(a, f.t), e = c.w(c.G.slit); Fx.kind('tnFlash', { x, n, t0: f.t, life: 0.5, seed: sd(i) }); av.tnLit = { t0: f.t, x, r: [90, 150, 230][n] }; light(x, [150, 130, 160][n], [80, 130, 150][n], f.t, 0.26, [0.5, 0.6, 0.42][n]); light(e.x, e.y, 40, f.t, 0.4, 0.4); play('tnHum', f.t, { dur: f.g }); }
    if (due('th' + i, f.L)) play('tnThunder', f.L, { n });
  });
  for (const k of [0.3, 0.6]) if (!MOVES[id].ranged && due('st' + k, T0 + k)) dust(av.x, y0, T0 + k, 2);

  if (id === 'tnCleave') {
    const L = E.L; if (due('up', T0 + 0.86)) play('tnHeft', T0 + 0.86); trail(1, L - 0.14, L + 0.06, { tones: TN_HOTT, tail: 0.26 }); if (due('sw', L - 0.12)) play('tnSwing', L - 0.12);
    if (due('g', L)) { const x = tipAt(L).x, y = y0 + 3; bolt({ x: x - dir * 40, y: -20 }, { x, y }, L - 0.02, { w: 6, life: 0.34, j: 30 }); scar(x, y, L, 62, { w: 6 }); rocks(x, y, L, 12, 130); dust(x, y, L, 6); play('tnChop', L); shake(L, 4.6, 0.32); light(x, y - 24, 180, L, 0.5, 0.8); } const c = hit(B[0]); if (c && live(0) && due('h', L)) forks(c, L, 34, { n: 9 });
  }
  if (id === 'tnBanner') {
    const P = T0 + 0.9, L = E.L, c = hit(B[0]), g = { x: av.x + dir * 33, y: y0 + 2 }, top = { x: av.x + dir * 41, y: y0 - 64 }; if (due('gr', T0 + 0.62)) play('tnHeft', T0 + 0.62); if (due('pl', P)) { play('tnPlant', P); dust(g.x, g.y, P, 4); rocks(g.x, g.y, P, 5, 70); shake(P, 1.8); }
    if (c && due('b', L - 0.05)) { bolt({ x: top.x - dir * 30, y: -20 }, top, L - 0.05, { w: 5, life: 0.34, j: 30 }); bolt(top, g, L - 0.03, { w: 2, life: 0.4, j: 8 }); bolt({ x: lerp(top.x, g.x, 0.4), y: top.y + 24 }, c, L - 0.02, { w: 4, life: 0.34, j: 12 }); scar(g.x, g.y, L, 44, { n: 5, w: 4 }); light(top.x, top.y + 20, 160, L, 0.45, 0.7); shake(L, 3, 0.2); } if (c && live(0) && due('h', L)) forks(c, L, 32, { n: 9, life: 0.4 });
  }
  if (id === 'tnRust') B.forEach((b, i) => {
    const L = b.L, K = L - 0.19, c = hit(b); if (c && due('k' + i, K)) { const P = tnPt(a, K), h = P.w({ x: P.G.lean + 12, y: P.G.sR.y + 8 }); play('tnBeat', K, { i }); play('tnGrit', K + 0.04); Fx.kind('tnCloud', { x0: h.x, y0: h.y, x1: c.x, y1: c.y, fy: Math.max(c.fy, y0) + 4, dir, D: 0.3, t0: K, life: 1.15, seed: sd(i) }); Fx.sparks({ x: h.x, y: h.y, dx: dir, dy: -0.4, n: 8, speed: 100, t0: K, tones: TN_HOTT }); shake(K, 1.2); }
    if (c && live(i) && due('h' + i, L)) { play('tnGrit', L, { hi: true }); Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.3, n: 10, speed: 90, t0: L, tones: TN_RUSTY }); }
  });
  if (id === 'tnSweep') {
    if (due('dr', T0 + 0.1)) { Fx.kind('tnDrag', { a, dir, T1: E.L, t0: T0 + 0.1, life: E.L - T0 + 1.5 }); play('tnScrape', T0 + 0.15, { dur: B[0].L - T0 - 0.2 }); }
    B.forEach((b, i) => {
      const L = b.L, up = i !== 1, c = hit(b); trail(i + 1, L - 0.13, L + 0.12, { tail: 0.2 }); if (due('sw' + i, L - 0.13)) play('tnSwing', L - 0.13, { i });
      if (due('gr' + i, up ? L - 0.05 : L)) { const T = up ? L - 0.05 : L, x = tipAt(T).x; if (up) { rocks(x, y0 + 2, T, 6, 120); Fx.sparks({ x, y: y0, dx: dir, dy: -1.2, n: 14, speed: 150, t0: T, tones: ['#fff0c8', '#ffb050', '#c0561a'] }); } else { dust(x, y0 + 2, T, 5); rocks(x, y0 + 2, T, 8, 110); play('tnChop', T, { soft: true }); } shake(T, 2.6, 0.2); }
      if (c && live(i) && due('h' + i, L)) { play('tnClang', L, { i }); Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: up ? -0.9 : 0.4, n: 14, speed: 150, t0: L, tones: TN_STEEL }); }
    });
  }
  if (id === 'tnPeal' || id === 'tnStorm') B.forEach((b, i) => {
    if (b.def.peal == null) return; const L = b.L, f = a.tnF[i], c = hit(b), n = id === 'tnStorm' ? i : near; if (f && due('pt' + i, f.t)) { const p = tnPt(a, f.t), h = p.w(id === 'tnStorm' ? p.G.handL : p.G.tip); forks(h, f.t, 12, { n: 5, life: 0.25 }); if (c) Fx.kind('ceForks', { x: c.x, y: c.fy, R: 17, sq: 0.35, n: 6, t0: f.t + 0.04, life: 0.35, seed: sd(i) }); }
    if (c && due('b' + i, L - 0.04)) { bolt({ x: c.x + 24, y: -20 }, { x: c.x, y: c.fy - 10 }, L - 0.04, { w: 3 + n, life: 0.32, j: 32 }); light(c.x, c.y, 130, L, 0.4, 0.7); shake(L, 2.2 + n * 0.5, 0.2); } if (c && live(i) && due('h' + i, L)) { forks(c, L, 30, { n: 8 }); scar(c.x, c.fy + 2, L, 30, { n: 5, w: 3, life: 1.4 }); }
  });
  if (id === 'tnGrip') { const L = E.L; if (due('g', L)) { play('tnClang', L, { grip: true }); shake(L, 1.6); } const c = hit(B[0]); if (c && live(0) && due('z', L + 0.02)) { Fx.kind('tnHeld', { a, tgt: B[0].tgt || a.target, t0: L + 0.02, life: 0.62 }); play('tnZap', L, { dur: 0.6 }); for (let i = 0; i < 3; i++) light(c.x, c.y, 90, L + i * 0.2, 0.18, 0.5); forks(c, L + 0.35, 24, { n: 7 }); } }
  if (id === 'tnSky' && B.length > 1) {
    const L = B[0].L, M = B[1].L, c = hit(B[0]); if (due('lv', T0 + 0.6)) play('tnHeft', T0 + 0.6);
    if (c && due('ln', L - 0.04)) { const P = tnPt(a, L - 0.02), h = P.w(P.G.at(0)), tip = P.w(P.G.tip), k = 170 / Math.hypot(c.x - tip.x, c.y - tip.y); bolt({ x: h.x - dir * 30, y: -20 }, h, L - 0.04, { w: 5, life: 0.36, j: 30 }); bolt(h, tip, L - 0.03, { w: 5, life: 0.36, j: 5, forks: 0.6 }); for (const [w, j, s] of [[6, 7, 1], [2, 22, 2], [2, 26, 3]]) bolt(tip, { x: c.x + (c.x - tip.x) * k, y: c.y + (c.y - tip.y) * k }, L - 0.02, { w, j, life: 0.36, seed: sd(s) }); light(tip.x, tip.y, 150, L, 0.4, 0.7); shake(L, 3.8, 0.24); Fx.dust({ x: av.x - dir * 12, y: y0, dir: -dir, n: 7, t0: L }); } if (c && live(0) && due('h', L)) forks(c, L, 34, { n: 9 });
    trail(1, M - 0.14, M + 0.16, { tones: TN_HOTT }); if (due('sw', M - 0.14)) play('tnSwing', M - 0.14); const d = hit(B[1]); if (d && live(1) && due('h1', M)) { play('tnClang', M); forks(d, M, 24, { n: 7 }); Fx.sparks({ x: d.x, y: d.y, dx: dir, dy: -0.3, n: 16, speed: 170, t0: M, tones: TN_HOTT }); shake(M, 2.8, 0.2); }
  }
  if (id === 'tnRod') { const T = T0 + 0.94; if (due('kn', T)) { const x = av.x + dir * 22; play('tnPlant', T); dust(x, y0, T, 4); rocks(x, y0 + 2, T, 5, 70); scar(x, y0 + 2, T + 0.1, 34, { n: 5, w: 3 }); shake(T, 2); } if (due('bl', T + 0.12)) { bolt({ x: av.x - dir * 10, y: -20 }, { x: av.x + dir * 22, y: y0 - 78 }, T + 0.12, { w: 4, life: 0.3, j: 26 }); play('tnThunder', T + 0.12, { n: near, soft: true }); light(av.x, y0 - 50, 130, T + 0.12, 0.4, 0.6); } }
  if (id === 'tnGlare') { const L = E.L, c = hit(B[0]); if (due('ch', L - 0.4)) play('tnHum', L - 0.4, { dur: 0.36 }); if (c && due('b', L - 0.03)) { const P = tnPt(a, L), p = P.w(P.G.slit); bolt(p, c, L - 0.03, { w: 3, life: 0.28, j: 16 }); light(p.x, p.y, 70, L - 0.03, 0.3, 0.6); play('tnZap', L, { dur: 0.25 }); } if (c && live(0) && due('h', L)) { forks(c, L, 24, { n: 7 }); shake(L, 1.6); } }
  if (id === 'tnTwice') B.forEach((b, i) => { const L = b.L, c = hit(b); trail(i + 1, L - 0.13, L + 0.1, { tones: TN_HOTT, tail: 0.26 }); if (due('sw' + i, L - 0.13)) play('tnSwing', L - 0.13, { i }); if (c && due('b' + i, L - 0.02)) { const p = tipAt(L); bolt({ x: p.x + (i ? 30 : -30), y: -20 }, i ? { x: p.x, y: p.y } : { x: p.x, y: y0 + 2 }, L - 0.02, { w: 4 + i, life: 0.32, j: 30 }); if (!i) scar(p.x, y0 + 2, L, 44, { w: 4 }); shake(L, 3.2 + i, 0.24); light(c.x, c.y, 140, L, 0.4, 0.7); } if (c && live(i) && due('h' + i, L)) { play('tnClang', L, { i }); forks(c, L, 30 + 6 * i, { n: 8 }); } });
  if (id === 'tnStorm' && B.length > 3) {
    const cut = B.filter(b => b.def.whole != null), Z = cut[0].L, K = a.tnStruck; if (due('in', T0 + 0.8)) play('tnRoll', T0 + 0.8, { dur: 2 });
    if (due('st', K)) {
      const A = [{ t: Z - 0.24, a: -Math.PI / 2 - dir * 0.2 }], P = tnPt(a, Z), h = P.w(P.G.tip); cut.forEach(b => { const c = hit(b, 18); let an = Math.atan2(c.y - h.y, c.x - h.x); if (dir < 0 && an > 0) an -= TAU; A.push({ t: b.L, a: an }); }); const l = A[A.length - 1]; A.push({ t: l.t + 0.3, a: l.a + dir * 0.2 }); Fx.kind('tnWhole', { a, K: A, T1: l.t + 0.3, t0: K, life: l.t - K + 0.6 });
      play('tnThunder', K, { n: 2, big: true }); play('tnZap', K + 0.1, { dur: Z - K - 0.2, low: true }); av.tnLit = { t0: K, x: av.x, r: 300 }; light(av.x, y0 - 60, 300, K, 1.2, 1); shake(K, 5, 0.6); scar(av.x, y0 + 2, K, 80, { n: 9, w: 5, life: 4 }); rocks(av.x, y0, K, 14, 140); dust(av.x, y0, K, 6); Fx.kind('ceForks', { x: av.x, y: y0, R: 90, sq: 0.3, n: 12, t0: K, life: 0.6, seed: 4 });
    }
    if (due('sg', Z - 0.24)) play('tnSwing', Z - 0.24, { big: true }); if (due('ro', E.L + 0.5)) play('tnRoll', E.L + 0.5, { dur: 1.6 });
    cut.forEach((b, i) => { const L = b.L, c = hit(b); if (c && due('w' + i, L)) { play('tnThunder', L, { n: 2 }); play('tnChop', L, { soft: i < cut.length - 1 }); scar(c.x, c.fy + 3, L, 70, { n: 5, w: 5, a0: 150, a1: 390, life: 2.6 }); rocks(c.x, c.fy + 2, L, 8, 130); shake(L, 4.4 + i * 0.6, 0.3); light(c.x, c.y, 180, L, 0.5, 0.8); } if (c && live(3 + i) && due('wh' + i, L)) { forks(c, L, 40, { n: 9, life: 0.45 }); Fx.kind('ceCrack', { x: c.x, y: c.y, R: 34, t0: L, life: 0.24, seed: i }); } });
  }
};
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), t = e.t == null ? this.F.t : e.t;
    if (e.type === 'tnCloser') { const v = this.of(e.unit); if (v) { const x = v.x + 40; Sfx.play('tnThunder', 0.1, { n: e.n }); Sfx.play('tnRoll', 0.2, { dur: 1.6 }); Fx.kind('tnFlash', { x, n: e.n, t0: t + 0.1, life: 0.5, seed: 9 }); v.tnLit = { t0: t + 0.1, x, r: 200 }; this.lights.push({ x, y: 150, r: 220, col: [150, 205, 255], a: 0.5, t0: t + 0.1, life: 0.4 }); } }
    if (e.type === 'tnSting') { const v = this.of(e.unit), w = this.of(e.to); if (v && w) { const c = { x: w.x, y: w.u.y - 24 }; Sfx.play('tnZap', 0.02, { dur: 0.3 }); Fx.kind('ceBolt', { A: { x: v.x - 10, y: v.u.y - 46 }, B: c, t0: t + 0.02, life: 0.3, seed: 5, w: 3 }); Fx.kind('ceForks', { x: c.x, y: c.y, R: 24, n: 7, t0: t + 0.04, life: 0.3, seed: 6 }); } }
    return r;
  };
  // the ridge's own far lightning keeps quiet while he is here: every flash in this fight is one to count from
  if (typeof ridgeFlash === 'function') { const f0 = ridgeFlash; ridgeFlash = t => (View.F && View.F.units.some(u => tnIs(u)) ? null : f0(t)); }
  const win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1))), is = a => a.id === 'tnStorm' && a.blows.length > 3, EL = a => a.blows[a.blows.length - 1].L - a.t0, R0 = View.rate0, A = ART.thknight;
  A.cineCam = function (V, a, t, c) { if (!is(a) || Settings.motion === 'reduced') return null; const k = win(t - a.t0, 0.4, EL(a) + 0.9, 0.9, 0.8); return k <= 0 ? null : { x: lerp(c.x, 320, k), y: lerp(c.y, 180, k), z: lerp(c.z, 1, k) }; };
  A.cineDark = function (V, a, t) { return is(a) ? 0.4 * win(t - a.t0, 0.6, EL(a) + 0.1, 0.8, 0.5) : 0; };
  View.rate0 = function (t) { const r = R0.call(this, t), a = this.F && this.F.act; if (!a || !is(a) || Settings.motion === 'reduced') return r; const s = t - a.t0, k = a.tnStruck - a.t0; return r * lerp(1, 0.4, Math.max(win(s, k + 0.03, k + 0.28, 0.02, 0.14), win(s, EL(a) + 0.01, EL(a) + 0.14, 0.02, 0.16))); };
}

// ---------------------------------------------------------------- how he comes, and how he falls
// Nobody is there. The sky goes white once, and he is standing in it, both hands on the sword, and lifts his head.
const tnStruckAt = (V, x, y, hy, t) => { Sfx.play('tnThunder', 0.02, { n: 2, big: true }); for (const [w, s] of [[7, 1], [3, 2], [2, 3]]) Fx.kind('ceBolt', { A: { x: x + 20, y: -30 }, B: { x, y: hy }, t0: t, life: 0.5, w, j: 26, seed: s }); Fx.kind('tnScar', { x, y: y + 2, R: 68, n: 8, w: 5, t0: t, life: 3, seed: 5 }); Fx.kind('pgRocks', { x, y, n: 10, sp: 120, dir: 0, t0: t, life: 1.3, seed: 6 }); V.shake = { t0: t, amp: 4, dir: 1, len: 0.35 }; V.lights.push({ x, y: y - 50, r: 260, col: [150, 205, 255], a: 0.8, t0: t, life: 0.6 }); };
TN_POSES.tnArr = Object.assign({}, TN_POSES.idle, { tip: 30, lean: 3, el: 0.9, hot: 0.6, eye: 0.2 }); TN_POSES.tnArrU = Object.assign({}, TN_POSES.idle, { tip: -12, lean: -2, el: 0.2, eye: 1.8 });
ARRIVE.thknight = {
  len: 2.7, keys: [[0, 'tnArr', 0], [1.5, 'tnArr', 0], [2.1, 'tnArrU', 0.55], [2.7, 'idle', 0.55]],
  at(v, s) { return { dx: s < 0.62 ? LIFE.edge(v, 200) : 0 }; },
  cues: [[0.05, () => Sfx.play('tnRoll', 0, { dur: 1 })], [0.6, (V, v, t) => { const x = v.u.x; Fx.kind('tnFlash', { x: x - 30, n: 2, t0: t, life: 0.5, seed: 3 }); tnStruckAt(V, x, v.u.y, v.u.y, t); v.tnLit = { t0: t, x, r: 260 }; }], [1.7, () => Sfx.play('tnHeft')]],
};
// He gets the sword into the ground and goes down on one knee behind it. He looks up. It finds him one last time; and the armour is empty.
FALL.thknight = {
  len: 3.4, lie: 0.4, keys: [[0, 'tnFlJ', 0.12, 'out'], [0.25, 'tnFlJ', 0], [0.65, 'tnFlS', 0.38], [1.0, 'tnFlK', 0.3, 'in'], [1.35, 'tnFlK', 0], [1.9, 'tnFlU', 0.5], [2.15, 'tnFlU', 0], [2.2, 'tnFlB', 0.05, 'in'], [2.5, 'tnFlB', 0], [2.95, 'tnFlE', 0.4, 'in']],
  cues: [[0.03, () => Sfx.play('tnClang')], [0.64, (V, v, t) => { const d = V.dirOf(v.u); Sfx.play('tnPlant'); Fx.dust({ x: v.u.x + d * 18, y: v.u.y, dir: d, n: 4, t0: t }); }], [1, (V, v, t) => { Sfx.play('tnChop', 0, { soft: true }); V.shake = { t0: t, amp: 2, dir: 1, len: 0.2 }; for (const d of [-1, 1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: d, n: 5, t0: t }); }],
    [2.18, (V, v, t) => { tnStruckAt(V, v.u.x, v.u.y, v.u.y - 72, t); v.tnLit = { t0: t, x: v.u.x, r: 260 }; }], [2.55, (V, v, t) => { v.tnDead = t; }], [2.92, (V, v, t) => { Sfx.play('tnClang', 0, { hollow: true }); Sfx.play('tnGrit'); Fx.kind('tnCloud', { x0: v.u.x, y0: v.u.y - 40, x1: v.u.x, y1: v.u.y - 16, fy: v.u.y + 3, dir: 1, D: 0.3, t0: t, life: 1.1, seed: 4 }); }]],
};

// ---------------------------------------------------------------- his icons
(function tnIcons() {
  if (typeof STATUS_ART === 'undefined') { if (typeof document !== 'undefined' && !tnIcons.n) { tnIcons.n = 1; document.addEventListener('DOMContentLoaded', tnIcons); } return; }
  STATUS_ART.tnStorm = { pal: { a: '#ffffff', b: '#8ad2ff', c: '#5a6f88', d: '#33445c' }, rows: ['..ccc...', '.cccccc.', 'cdcccddc', '.dddddd.', '...ab...', '..ab....', '..aab...', '...b....'] };
  STATUS_ART.tnRod = { pal: { a: '#ffffff', b: '#8ad2ff', c: '#8a98a4', d: '#a0622f' }, rows: ['...a....', '.b.c.b..', '..bcb...', '...c....', '...c....', '..ddd...', '...c....', '.bbcbb..'] };
})();

// ---------------------------------------------------------------- sounds: the thunder far off, near and right here; rust; a hum
Object.assign(SOUNDS, {
  tnStep(S, t) { S.thump(t, { f0: 92, f1: 38, dur: 0.16, gain: 0.26 }); S.burst(t + 0.01, { dur: 0.04, f: 1500, q: 2.4, gain: 0.07 }); S.scrape(t + 0.05, { dur: 0.12, f0: 900, f1: 500, q: 2, gain: 0.03, flutter: 40 }); },
  tnHum(S, t, o = {}) { const d = o.dur || 1; S.tone(t, d, { type: 'sawtooth', f0: 100, f1: 104, gain: 0.035, attack: 0.05 }); S.tone(t, d, { type: 'sine', f0: 200, f1: 206, gain: 0.06, attack: 0.05 }); S.noise(t, d, { filter: 'highpass', f0: 4800, f1: 5200, gain: 0.02, attack: 0.06 }); },
  tnThunder(S, t, o = {}) {
    const n = o.n || 0, g = (o.soft ? 0.6 : 1) * (o.big ? 1.2 : 1);
    if (n === 0) { S.thump(t, { f0: 80, f1: 30, dur: 0.5, gain: 0.42 * g }); S.noise(t, 2.2, { filter: 'lowpass', f0: 420, f1: 60, gain: 0.34 * g, attack: 0.03 }); S.noise(t + 0.35, 1.5, { filter: 'lowpass', f0: 260, f1: 50, gain: 0.2 * g, attack: 0.15 }); }
    else if (n === 1) { S.burst(t, { dur: 0.05, f: 1500, q: 0.5, gain: 0.26 * g }); S.thump(t, { f0: 105, f1: 28, dur: 0.6, gain: 0.5 * g }); S.noise(t, 1.5, { filter: 'lowpass', f0: 1100, f1: 70, gain: 0.36 * g, attack: 0.006 }); }
    else { S.burst(t, { dur: 0.07, f: 2600, q: 0.4, gain: 0.4 * g }); S.noise(t, 0.35, { filter: 'highpass', f0: 8000, f1: 1200, gain: 0.26 * g, attack: 0.001 }); S.thump(t, { f0: 130, f1: 24, dur: 0.8, gain: 0.6 * g }); S.noise(t + 0.05, 1.4, { filter: 'lowpass', f0: 1800, f1: 60, gain: 0.36 * g, attack: 0.006 }); }
  },
  tnRoll(S, t, o = {}) { const d = o.dur || 1.5; S.noise(t, d, { filter: 'lowpass', f0: 130, f1: 260, gain: 0.26, attack: d * 0.4 }); S.noise(t + d * 0.3, d * 0.8, { filter: 'lowpass', f0: 300, f1: 60, gain: 0.2, attack: d * 0.2 }); },
  tnHeft(S, t) { S.scrape(t, { dur: 0.22, f0: 480, f1: 900, q: 2.4, gain: 0.09, flutter: 52 }); S.burst(t + 0.18, { dur: 0.03, f: 1900, q: 3, gain: 0.08 }); S.noise(t, 0.26, { filter: 'bandpass', f0: 300, f1: 520, gain: 0.08, attack: 0.1 }); },
  tnSwing(S, t, o = {}) { const k = o.big ? 0.65 : 1 + 0.08 * (o.i || 0); S.swish(t, { dur: o.big ? 0.5 : 0.26, f0: 160 * k, fp: 760 * k, f1: 210 * k, q: 0.8, gain: 0.34, peak: 0.6 }); },
  tnChop(S, t, o = {}) { const g = o.soft ? 0.6 : 1; S.thump(t, { f0: 120, f1: 30, dur: 0.36, gain: 0.5 * g }); S.burst(t, { dur: 0.05, f: 700, q: 0.8, gain: 0.3 * g }); S.debris(t + 0.04, 12, 0.5, 500, 1900, 0.04 * g); },
  tnClang(S, t, o = {}) { const k = o.hollow ? 0.6 : 1 + 0.06 * (o.i || 0); S.burst(t, { dur: 0.03, f: 2300 * k, q: 1.2, gain: 0.24 }); for (const [f, g] of [[410, 0.08], [655, 0.06], [1130, 0.045]]) S.tone(t, o.hollow ? 1 : 0.5, { type: 'triangle', f0: f * k, f1: f * k * 0.985, gain: g, attack: 0.002 }); S.thump(t, { f0: 160, f1: 60, dur: 0.16, gain: 0.26 }); },
  tnPlant(S, t) { S.thump(t, { f0: 130, f1: 44, dur: 0.22, gain: 0.4 }); S.burst(t, { dur: 0.04, f: 1100, q: 1, gain: 0.2 }); S.debris(t + 0.03, 7, 0.3, 600, 1800, 0.03); },
  tnBeat(S, t, o = {}) { const k = 1 + 0.07 * (o.i || 0); S.thump(t, { f0: 118 * k, f1: 48, dur: 0.24, gain: 0.42 }); for (const f of [250, 396, 590]) S.tone(t, 0.6, { type: 'triangle', f0: f * k, f1: f * k * 0.98, gain: 0.06, attack: 0.002 }); },
  tnGrit(S, t, o = {}) { S.noise(t, 0.4, { filter: 'bandpass', f0: o.hi ? 2600 : 1500, f1: 900, gain: 0.11, attack: 0.03 }); S.debris(t, 10, 0.4, 1600, 4200, 0.02); },
  tnScrape(S, t, o = {}) { const d = o.dur || 1; S.scrape(t, { dur: d, f0: 760, f1: 980, q: 2.6, gain: 0.07, flutter: 38 }); S.noise(t, d, { filter: 'highpass', f0: 3200, f1: 4200, gain: 0.03, attack: 0.1 }); },
  tnZap(S, t, o = {}) { const d = o.dur || 0.4, k = o.low ? 0.5 : 1; S.tone(t, d, { type: 'square', f0: 118 * k, f1: 112 * k, gain: 0.07, attack: 0.004 }); S.tone(t, d, { type: 'sawtooth', f0: 59, f1: 57, gain: 0.07, attack: 0.004 }); S.noise(t, d, { filter: 'highpass', f0: 3600, f1: 2600, gain: 0.1, attack: 0.004 }); },
});
