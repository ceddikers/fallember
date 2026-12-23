'use strict';
// The Shrine, seen (polish, 2026-12-23). It was two lines of text and a list, and giving something up went to the boons in a blur of two screens. Now the
// stone stands under the choices with its flame burning. What is given flies into it (blood from each fighter's plate, or the coins), the
// flame ducks, then goes up over the whole picture, and sinks away with the boons in front of you. Space goes on at once, as with the
// other gifts (js/stopfx.js).

const SHRINE = { X: 412, Y: 320, C: ['#fff0f2', '#ffb0c4', '#ff5e84', '#c22a54', '#5c1230'] };

// one flame, one body: broad low down, drawn to a point that sways, a couple of tongues let go off its top. (cx, by): the middle of its foot
function pixFlame(g, cx, by, H, W, t, C, o = {}) {
  const half = j => { const k = j / H; return k < 0.2 ? lerp(0.66, 1, k / 0.2) : Math.pow(1 - (k - 0.2) / 0.8, o.pow || 1.15); }, st = Math.max(1, Math.round(H / 130));
  for (let j = 0; j < H; j += st) {
    const k = j / H, sway = (Math.sin(t * 3.1 - k * 4.4) * 0.16 + Math.sin(t * 7.7 - k * 9.5) * 0.06) * k * W, lick = Math.sin(t * 12 + j * 0.9 / st) * k * Math.min(3, W * 0.05), hw = half(j) * W / 2 + lick; if (hw < 0.6) continue;
    const x = cx + sway, y = Math.round(by - j - st);
    for (const [r, c, top] of [[1, C[4], 1], [0.86, C[3], 1], [0.66, C[2], 0.86], [0.42, C[1], 0.62], [0.2, C[0], 0.4]]) { if (k > top) continue; const w = hw * r * (top < 1 ? 1 - Math.pow(k / top, 3) * 0.7 : 1); if (w < 0.5) continue; g.fillStyle = c; g.fillRect(Math.round(x - w), y, Math.max(1, Math.round(w * 2)), st); }
  }
  // tongues let go
  for (let i = 0; i < 3; i++) { const u = (t * 1.5 + i * 0.37) % 1, s = Math.max(1, Math.round((1 - u) * W * 0.09)), x = cx + Math.sin(t * 3.1 - 4.4 + i * 2) * W * 0.17, y = by - H * (0.9 + u * 0.5); g.fillStyle = u < 0.35 ? C[2] : u < 0.7 ? C[3] : C[4]; g.fillRect(Math.round(x - s / 2), Math.round(y - s), s, s + 1); }
}

// a wall of fire across the whole picture, its top at `level` above the foot of the screen: tongues of all sizes running along it, dark at their edges,
// hottest a little under them, and calm and deep below, so it can cover the screen without glaring
function fireWall(g, level, t, C, seed = 0) {
  const st = 3; if (level < -90) return;
  for (let x = 0; x < UW; x += st) {
    const a = Math.abs(Math.sin(x * 0.0165 + seed + Math.sin(t * 2.1 + x * 0.006) * 0.8)), b = Math.abs(Math.sin(x * 0.047 - t * 3.7 + seed * 2)), c = Math.abs(Math.sin(x * 0.121 + t * 6.3)), n = Math.pow(1 - a, 1.7) * 62 + Math.pow(1 - b, 2) * 30 + Math.pow(1 - c, 2.4) * 11;
    const y = Math.round((UH - level - n + 26) / st) * st; if (y >= UH) continue; const m = 0.6 + 0.4 * Math.sin(x * 0.03 + t * 2.7) + n / 60, d1 = 3 + st * Math.round(1.5 * m), d2 = d1 + st * Math.round(5 * m), d3 = d2 + st * Math.round(9 * m), d4 = d3 + st * Math.round(7 + 5 * m);
    for (const [q, h, k] of [[0, d1, C[4]], [d1, d2 - d1, C[3]], [d2, d3 - d2, C[2]], [d3, d4 - d3, C[3]], [d4, UH, C[4]]]) { const y0 = Math.max(0, y + q), h0 = Math.min(UH, y + q + h) - y0; if (h0 > 0) { g.fillStyle = k; g.fillRect(x, y0, st, h0); } }
    if (n > 58) { g.fillStyle = C[1]; g.fillRect(x, Math.max(0, y + d2 + 3), st, Math.round((n - 50) / st) * st); }
  }
  // sparks thrown off it
  for (let i = 0; i < 40; i++) { const u = (t * (0.9 + 0.5 * hash2(i, 1, 9)) + hash2(i, 2, 9)) % 1, x = hash2(i, 3, 9) * UW + Math.sin(t * 4 + i) * 6, y = UH - level - u * 110; if (y > 0 && y < UH) { g.fillStyle = u < 0.4 ? C[1] : u < 0.75 ? C[2] : C[3]; g.fillRect(Math.round(x), Math.round(y), u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1); } }
}

const ShrineView = {
  // the stone: a slab on a foot on a step, worn at the edges, moss on the shaded side
  stone(g) {
    if (!this.im) {
      const [c, q] = mk(84, 34), R = (x, y, w, h, k) => { q.fillStyle = k; q.fillRect(x, y, w, h); }, O = '#120d16';
      R(8, 0, 68, 9, O); R(9, 1, 66, 7, '#6e6674'); R(9, 1, 66, 2, '#b4acb4'); R(9, 1, 3, 7, '#938a96'); R(71, 3, 4, 5, '#453e4c'); R(9, 6, 66, 2, '#544c5a'); R(30, 1, 24, 1, '#ffb0c4'); R(26, 2, 32, 1, '#d87a94');
      R(22, 9, 40, 16, O); R(23, 9, 38, 15, '#544c5a'); R(23, 9, 4, 15, '#7c7480'); R(55, 9, 6, 15, '#3a3342'); R(23, 9, 38, 2, '#2c2632'); R(36, 13, 12, 8, '#3a3342'); R(37, 14, 10, 6, '#c22a54'); R(39, 13, 6, 1, '#c22a54'); R(40, 15, 4, 4, '#ff5e84');
      R(2, 24, 80, 10, O); R(3, 25, 78, 9, '#625a68'); R(3, 25, 78, 2, '#a49ca6'); R(3, 25, 3, 9, '#8a828e'); R(75, 27, 6, 7, '#403948'); R(20, 29, 1, 5, '#453e4c'); R(48, 30, 1, 4, '#453e4c');
      for (const [x, y, w] of [[62, 24, 9], [66, 26, 12], [14, 7, 5], [70, 8, 6]]) { R(x, y, w, 1, '#5a7a4a'); R(x + 1, y + 1, Math.max(1, w - 4), 1, '#3c5636'); }
      // what others left: a few coins, a ribbon
      R(16, 22, 4, 2, '#c8962c'); R(16, 22, 3, 1, '#ffdc6a'); R(12, 23, 4, 1, '#c8962c'); R(64, 0, 5, 1, '#7a90c8'); R(67, 1, 1, 4, '#7a90c8');
      this.im = c;
    }
    g.drawImage(this.im, SHRINE.X - 42, SHRINE.Y - 34);
  },
  flame(g, H, W, t) { pixFlame(g, SHRINE.X, SHRINE.Y - 33, H, W, t, SHRINE.C); },
  glow(g, k, R = 130) { const X = SHRINE.X, Y = SHRINE.Y - 50, G = g.createRadialGradient(X, Y, 4, X, Y, R); G.addColorStop(0, `rgba(255,110,150,${0.42 * k})`); G.addColorStop(0.5, `rgba(200,40,90,${0.16 * k})`); G.addColorStop(1, 'rgba(80,10,40,0)'); g.fillStyle = G; g.fillRect(X - R, Y - R, R * 2, Math.min(R * 2, 326 - Y + R)); },
  // under the choices, behind them (js/run.js, the event screen)
  draw(g, open) {
    const k = uiEase(open - 0.25, 0.35); if (k <= 0) return; const t = uiMotion() ? UIA.now() : 1.3, on = StopFX.on && StopFX.on.kind === 'shrine';
    g.save(); g.globalAlpha *= k; g.translate(0, Math.round((1 - k) * 8)); this.glow(g, 0.9 + 0.1 * Math.sin(t * 5)); g.fillStyle = 'rgba(5,2,8,0.5)'; g.fillRect(SHRINE.X - 48, SHRINE.Y - 1, 96, 3); this.stone(g); if (!on) this.flame(g, 40, 26, t);
    for (let i = 0; i < 9; i++) { const u = (t * (0.24 + 0.03 * (i % 4)) + i * 0.137) % 1; g.globalAlpha = k * (1 - u) * 0.8; g.fillStyle = i % 3 ? '#ff7a9a' : '#ffd0dc'; g.fillRect(Math.round(SHRINE.X + Math.sin(i * 2.4 + t * 1.3 + u * 3) * (10 + u * 22)), Math.round(SHRINE.Y - 40 - u * 66), 1, 1); }
    g.restore();
  },
  // given: { gold } or blood. from: where each stream starts
  give(gold, then) {
    const R = (RunUI.whoRows || []).filter(r => r.x1 < 190), from = gold ? [[64, 153]] : R.length ? R.map(r => [r.x0 + 14, (r.y0 + r.y1) / 2]) : [[40, 90]];
    if (typeof StopFX === 'undefined' || !StopFX.start({ kind: 'shrine', gold, from, n: gold ? 9 : 7 }, () => { then(); StopFX.start({ kind: 'shrineOut' }); })) then();
  },
  T: { fly: 0.42, duck: 0.5, up: 0.66, end: 0.92 },
  fx(o, t) {
    const g = UI.g, T = this.T, w = UIA.now(), X = SHRINE.X, Y = SHRINE.Y - 46;
    if (o.kind === 'shrineOut') {          // it sinks, wide, off the new screen
      const k = clamp((t - 0.05) / (o.life - 0.05), 0, 1); fireWall(g, lerp(UH + 60, -80, Math.pow(k, 1.5)), w, SHRINE.C, 2); return;
    }
    g.save(); g.fillStyle = `rgba(10,3,8,${0.45 * clamp(t / 0.3, 0, 1)})`; g.fillRect(0, 0, UW, UH);
    // the flame: a gulp for each thing that reaches it, a duck, and up
    let gulp = 0; const L = []; o.from.forEach(([x, y], a) => { for (let i = 0; i < o.n; i++) L.push([x, y, 0.02 + i * 0.028 + a * 0.015, a, i]); });
    for (const [, , d] of L) { const s = t - d - T.fly * 0.62; if (s > 0 && s < 0.16) gulp = Math.max(gulp, 1 - s / 0.16); }
    const duck = clamp((t - T.duck) / 0.1, 0, 1) * (t < T.up ? 1 : 0), k = clamp((t - T.up) / (T.end - T.up), 0, 1), e = Math.pow(k, 1.7), H = t < T.up ? (40 + 12 * gulp) * (1 - 0.62 * duck) : lerp(16, 210, easeOut(clamp(k / 0.6, 0, 1))), W = t < T.up ? 26 + 8 * gulp + 10 * duck : lerp(36, 74, k);
    this.glow(g, 1 + 1.4 * k, 130 + 120 * k); this.stone(g); pixFlame(g, X, SHRINE.Y - 33, Math.max(8, H), W, w, SHRINE.C); if (k > 0) fireWall(g, lerp(-80, UH + 60, e), w, SHRINE.C, 2);
    if (t >= T.duck && !o.d1) { o.d1 = true; Sfx.play('shrineTake'); } if (t >= T.up && !o.d2) { o.d2 = true; Sfx.play('flare'); }
    // blood or coins, slow at first and then snatched in
    for (const [x, y, d, a, i] of L) { const q = clamp((t - d) / (T.fly * 0.62), 0, 1); if (q <= 0 || q >= 1) continue; const p = q * q, h = hash2(i, a, 5), bx = lerp(x, X, p), by = lerp(y, Y, p) - Math.sin(q * Math.PI) * (26 + h * 40) + (h - 0.5) * 16 * (1 - q); if (o.gold) { g.fillStyle = '#5a3c0c'; g.fillRect(Math.round(bx) - 2, Math.round(by) - 2, 5, 5); g.fillStyle = (i + Math.floor(t * 20)) % 3 ? '#f4c44c' : '#fff2b8'; g.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 3, 3); } else { g.fillStyle = '#5c0a1c'; g.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 3, 3); g.fillStyle = i % 3 ? '#e02a44' : '#ff8a96'; g.fillRect(Math.round(bx), Math.round(by), 2, 2); } }
    g.restore();
  },
};

// The Ember Well, under its list while there is room for it (five fighters fill the screen): a ring of stones with the fire far down in it, and embers rising
// out of it past the choices
const WellView = {
  X: 395, Y: 319,
  stones() {
    if (this.im) return this.im; const [c, q] = mk(120, 52), O = '#120d16', el = (cx, cy, rx, ry, k) => { q.fillStyle = k; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - y * y / (ry * ry + 0.01))); q.fillRect(cx - w, cy + y, w * 2, 1); } };
    el(60, 38, 55, 13, O); q.fillRect(5, 16, 110, 22); el(60, 37, 54, 12, '#3e3644'); q.fillStyle = '#3e3644'; q.fillRect(6, 16, 108, 21);
    // the wall: three courses, each stone its own shade, lit from the upper left
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a0 = (i + (r % 2) * 0.5) / 9 * Math.PI, a1 = (i + 0.9 + (r % 2) * 0.5) / 9 * Math.PI, x0 = Math.round(60 - Math.cos(a0) * 54), x1 = Math.round(60 - Math.cos(Math.min(Math.PI, a1)) * 54), h = hash2(i, r, 21), k = x0 < 34 ? ['#8a828e', '#7c7480'] : x0 < 74 ? ['#6e6674', '#625a68'] : ['#4c4454', '#423a4a']; if (x1 - x0 < 3) continue; for (let x = x0; x < x1; x++) { const dy = Math.round(Math.sin(Math.acos(clamp((60 - x) / 54, -1, 1))) * 11); q.fillStyle = k[h > 0.5 ? 0 : 1]; q.fillRect(x, 17 + r * 8 + dy, 1, 7); q.fillStyle = 'rgba(255,240,230,0.16)'; q.fillRect(x, 17 + r * 8 + dy, 1, 1); } }
    el(60, 15, 56, 14, O); el(60, 14, 55, 13, '#a49ca6'); el(60, 15, 54, 12, '#857c8a'); el(60, 14, 44, 9, O); el(60, 15, 42, 8, '#3a1018'); el(60, 17, 36, 6, '#8a2a18'); el(60, 18, 27, 4, '#e0641c'); el(60, 19, 16, 2, '#ffd27a');
    for (const [x, y] of [[14, 9], [30, 4], [52, 2], [76, 3], [96, 7], [108, 13], [22, 23], [44, 27], [72, 27], [98, 22]]) { q.fillStyle = '#5a525e'; q.fillRect(x, y, 1, 3); }
    for (const [x, y, w] of [[96, 24, 10], [100, 26, 9], [10, 30, 8], [84, 40, 14]]) { q.fillStyle = '#5a7a4a'; q.fillRect(x, y, w, 1); q.fillStyle = '#3c5636'; q.fillRect(x + 1, y + 1, w - 3, 1); }
    return (this.im = c);
  },
  draw(g, open, floor) {
    const k = uiEase(open - 0.2, 0.4), room = 322 - floor; if (k <= 0) return; const t = uiMotion() ? UIA.now() : 2, X = this.X, Y = this.Y - 38, B = 0.85 + 0.15 * Math.sin(t * 2.3) * Math.sin(t * 5.1);
    g.save(); g.globalAlpha *= k; { const G = g.createRadialGradient(X, Y, 4, X, Y, 150); G.addColorStop(0, `rgba(255,150,60,${0.4 * B})`); G.addColorStop(0.5, `rgba(200,70,20,${0.14 * B})`); G.addColorStop(1, 'rgba(120,30,10,0)'); g.fillStyle = G; g.fillRect(X - 150, Y - 150, 300, 326 - Y + 150); }
    if (room >= 44) { g.drawImage(this.stones(), X - 60, this.Y - 52); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,140,40,${0.16 * B})`; g.beginPath(); g.ellipse(X, this.Y - 36, 34, 6, 0, 0, TAU); g.fill(); g.restore(); }
    for (let i = 0; i < 34; i++) { const u = (t * (0.16 + 0.1 * hash2(i, 1, 31)) + hash2(i, 2, 31)) % 1, x = X + (hash2(i, 3, 31) - 0.5) * 60 + Math.sin(t * 1.4 + i * 1.7 + u * 4) * (4 + u * 16), y = this.Y - 38 - u * (190 + 40 * hash2(i, 4, 31)); g.globalAlpha = k * (u < 0.08 ? u / 0.08 : 1 - u) * 0.9; g.fillStyle = u < 0.25 ? '#ffe9a8' : u < 0.6 ? '#ffa04a' : '#c8501c'; const s = i % 4 || u > 0.5 ? 1 : 2; g.fillRect(Math.round(x), Math.round(y), s, s); }
    g.restore();
  },
};
Object.assign(SOUNDS, { shrineTake(S, t) { S.burst(t, { dur: 0.22, f: 420, q: 0.8, gain: 0.16 }); S.tone(t, { f: 220, f1: 92, dur: 0.24, gain: 0.12, type: 'triangle' }); } });
