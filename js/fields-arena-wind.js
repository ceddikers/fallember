'use strict';
// THE ARENA, GLASS, ROUND 1: BLACK GLASS, AND A SKY THAT TURNS. Loads after fields-arena-kit.js. The painting worker loads it too, so everything the painter needs is in here.
//   FIELDS.arwind        the first half and the second. The sky's live (js/foes/ar-gale-fx.js draws it): it goes round one spot low over the horizon, right behind where Gale stands
//     .parts.shut        16 pictures of the sky that go round (656 x 206, from -8, -8): the wind with nothing in the middle but a thread of light
//     .parts.open        the same with the hole in it, and all the light coming through
//     .parts.glass       what lies over the mirrored sky on the floor (656 wide from y 198 down): darker toward us, with a few long glints
//   FIELDS.arwindup      up inside it. .parts.up 12 pictures (656 x 376, from -8, -8), the hole in the middle at GWDF.up
//   FIELDS.arwindbowl    after the big move: a clear night, and the glass is one shallow bowl
// Every cloud's a long streak that runs along a spiral into the hole. ps is the same all the way along one line of the wind, l how far out it is (the log of it). To make it move, the noise is read a bit further along l
// in each picture. It closes on itself both ways, so the last picture goes over into the first.
const GWDF = { hz: 198, eye: [446, 142], up: [320, 150], n: 16, nu: 12, pt: 1.1, bowl: [330, 292] };
const GWD_SK = arRamp(['#010507', '#020a0d', '#04141a', '#082428', '#0e3c3a', '#1a6656', '#30a47c', '#6ce0ac', '#c0f8dc', '#ecfff6']);
{
  const TAU = Math.PI * 2;
  // noise that closes on itself: every X cells across, every Y cells down
  const pn = (x, y, X, Y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, x0 = ((xi % X) + X) % X, x1 = x0 + 1 === X ? 0 : x0 + 1, y0 = ((yi % Y) + Y) % Y, y1 = y0 + 1 === Y ? 0 : y0 + 1, a = hash2(x0, y0, s), b = hash2(x1, y0, s), c = hash2(x0, y1, s), d = hash2(x1, y1, s), u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  // one ring of pictures. W H: how big, C: the middle of it in the picture, kx ky: how flat the round of it is, look(q): how light each spot is
  function ring(W, H, C, kx, ky, N, look, seed) {
    const n = W * H, PS = new Float32Array(n), LL = new Float32Array(n), RR = new Float32Array(n), out = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (x - C[0]) / kx, dy = (y - C[1]) * ky, r = Math.hypot(dx, dy) + 1, l = Math.log(r), i = y * W + x; let p = (Math.atan2(dy, dx) - GWDF.pt * l) / TAU; p -= Math.floor(p); PS[i] = p; LL[i] = l; RR[i] = r; }
    for (let f = 0; f < N; f++) {
      const c = arPaint(W, H, 0, 0), P = c.P, k = f / N, q = { r: 0, big: 0, mid: 0, fin: 0, edge: false };
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const p = PS[i], l = LL[i]; q.r = RR[i]; q.big = pn(p * 15, l * 2.2 + k * 2, 15, 2, seed); q.mid = pn(p * 46, l * 2.6 + k * 3, 46, 3, seed + 1); q.fin = pn(p * 116, l * 3.4 + k * 4, 116, 4, seed + 2); q.edge = q.mid > 0.52 && pn(p * 46 + 0.36, l * 2.6 + k * 3, 46, 3, seed + 1) < q.mid - 0.03; const v = look(q); P[i] = GWD_SK[clamp(Math.floor(v + bayer(x, y) * 0.98), 0, 9)]; }
      out.push(c.done());
    } return out;
  }
  const near = r => Math.exp(-r / 150);
  const shut = q => { const n = near(q.r), e = Math.exp(-Math.pow(q.r / 9, 2)); return 0.5 + 1.5 * n + 3 * e + (q.big - 0.46) * (3 + 2.6 * n) + (q.mid - 0.5) * (2 + 1.8 * n) + (q.fin - 0.5) * 1.7 + (q.edge ? 0.5 + 0.8 * n : 0) - 1.2 * Math.exp(-Math.pow((q.r - 26) / 16, 2)); };
  const open = (sz, k = 1) => q => { const n = Math.exp(-q.r / (150 * k)), o = clamp((q.r - 40 * k) / (70 * k), 0, 1), e = Math.exp(-Math.pow(q.r / (sz * (1 + 0.6 * (q.big - 0.5))), 2)); return 0.3 + 2.9 * n + 6.8 * e + (q.big - 0.46) * (3.4 + 5 * n) + (q.mid - 0.5) * (2.6 + 3.4 * n) + (q.fin - 0.5) * 2.3 * o + (q.edge ? 1.7 * n + 0.7 : 0); };
  // the glass: a dark sheet over the mirrored sky, less of it further off, with thin long glints where it isn't quite flat
  function glass() {
    const H = 370 - GWDF.hz, c = arPaint(AW + 16, H, 0, 0); for (let y = 0; y < H; y++) { const k = y / H, a = Math.round(255 * (0.5 + 0.3 * Math.pow(k, 0.7))); for (let x = 0; x < AW + 16; x++) c.P[y * (AW + 16) + x] = ((a << 24) | (0x0a << 16) | (0x07 << 8) | 0x01) >>> 0; }
    for (let i = 0; i < 90; i++) { const h = j => hash2(i, j, 811), y = Math.round(3 + (H - 6) * Math.pow(h(1), 1.5)), x = h(2) * (AW + 16), L = (8 + 60 * h(3)) * (0.4 + y / H), col = PK(h(4) > 0.7 ? '#1c5a4a' : '#0c2c28'); for (let j = 0; j < L; j++) if (hash2(j >> 2, i, 813) > 0.22) c.put(x + j, y, col); }
    for (let x = 0; x < AW + 16; x++) { c.put(x, 0, PK(hash2(x >> 3, 1, 815) > 0.5 ? '#0e3c3a' : '#0a2c2c')); c.put(x, 1, PK('#010406')); } return c.done();
  }
  FIELDS.arwind = {
    name: 'Black Glass', sun: { x: GWDF.eye[0], y: GWDF.eye[1] }, sunCol: [160, 255, 214], amb: [0.94, 1, 0.98], lit: true, lights: [],
    paint(ST) {
      const M = 8, C = [GWDF.eye[0] + M, GWDF.eye[1] + M], W = AW + 16, H = GWDF.hz + M; this.parts = { shut: ring(W, H, C, 1.3, 1.5, GWDF.n, shut, 101), open: ring(W, H, C, 1.3, 1.5, GWDF.n, open(40), 101), glass: glass() };
      const s = fieldCanvas(); s.fill(0, 0, AW, AH, PK('#02090c')); const c = s.done(), g = c.getContext('2d'); g.drawImage(this.parts.shut[0], 0, 0); g.save(); g.translate(0, (GWDF.hz + M) * 2); g.scale(1, -1); g.drawImage(this.parts.shut[0], 0, 0); g.restore(); g.drawImage(this.parts.glass, 0, GWDF.hz + M); ST.bg = c; ST.front = fieldCanvas().done();
    },
  };
  FIELDS.arwindup = { name: 'All the Way Up', sun: { x: 320, y: 150 }, sunCol: [190, 255, 226], amb: [1, 1, 1], lit: true, lights: [], paint(ST) { const M = 8; this.parts = { up: ring(AW + 16, AH + 16, [GWDF.up[0] + M, GWDF.up[1] + M], 1.25, 1.2, GWDF.nu, open(52, 1.5), 131) }; const c = fieldCanvas().done(); c.getContext('2d').drawImage(this.parts.up[0], 0, 0); ST.bg = c; ST.front = fieldCanvas().done(); } };
  // ---------------------------------------------------------------- after it. Nothing up there but stars, and the glass goes down to the middle and up again at the sides
  const NIGHT = arRamp(['#010409', '#020710', '#040d1a', '#071626', '#0c2236', '#133248', '#1e4a5e', '#2f6a78']), RIM = x => GWDF.hz - 8 - 26 * Math.pow(Math.abs(x - GWDF.bowl[0]) / 320, 2.2);
  FIELDS.arwindbowl = { name: 'The Bowl', sun: { x: 330, y: 120 }, sunCol: [190, 226, 255], amb: [0.98, 1, 1], lit: true, lights: [], paint(ST) {
    const S = fieldCanvas(), M = 8; for (let y = -M; y < AH + M; y++) for (let x = -M; x < AW + M; x++) {
      const rim = RIM(x); if (y < rim) { const d = (rim - y) / 200, b = Math.exp(-Math.pow((x - 330 + (y - 90) * 1.7) / 74, 2)), n = arN2(x / 34 + y / 50, y / 22, 821); S.put(x, y, arPick(NIGHT, 0.5 + 2.6 * Math.exp(-d * 4.2) + b * (0.6 + 2.6 * (n - 0.36)), x, y)); continue; }
      // the bowl: rings round its middle, far apart at the front and close together at the back. The sides of it catch the sky
      const dx = (x - GWDF.bowl[0]) / 1, dy = (y - GWDF.bowl[1]) * (y < GWDF.bowl[1] ? 2.9 : 2.3), r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), up = clamp(r / 330, 0, 1.2), w = Math.sin(r / 13 + 1.6 * arN(a * 3 + 9, r / 60, 823)); let v = 0.35 + 2.4 * up * up + 0.9 * Math.max(0, -Math.sin(a)) * up + (w > 0.86 ? 1.1 + up : w > 0.7 ? 0.4 : 0) * clamp(r / 120, 0, 1) + 1.1 * (arN2(x / 40, y / 12, 825) - 0.5); if (y < rim + 1.5) v = 5.2 + 1.4 * arN(x / 20, 3, 826); S.put(x, y, arPick(NIGHT, v, x, y));
    }
    for (let i = 0; i < 420; i++) { const h = j => hash2(i, j, 831), x = h(1) * AW, y = Math.pow(h(2), 0.9) * 186, b = h(3); if (y > RIM(x) - 3) continue; S.put(x, y, PK(b > 0.93 ? '#ffffff' : b > 0.72 ? '#b8dcec' : b > 0.4 ? '#4c7088' : '#20384c')); if (b > 0.965) { S.put(x + 1, y, PK('#6c98b0')); S.put(x - 1, y, PK('#6c98b0')); S.put(x, y + 1, PK('#6c98b0')); S.put(x, y - 1, PK('#6c98b0')); } if (b > 0.5) { const Y = RIM(x) + (RIM(x) - y) * 0.62 + 14; if (Y < AH) S.put(x + (x - 330) * 0.06, Y, PK(b > 0.93 ? '#7fa6ba' : '#24405a')); } }
    // where he came down: cracks from the middle of it out to the sides
    for (let i = 0; i < 13; i++) { let a = i / 13 * TAU + 0.3 * hash2(i, 1, 841), x = GWDF.bowl[0], y = GWDF.bowl[1]; const L = 60 + 190 * hash2(i, 2, 841); for (let j = 0; j < L; j++) { if (j % 11 === 10) a += (hash2(i, j, 843) - 0.5) * 0.8; x += Math.cos(a) * 1; y += Math.sin(a) * (Math.sin(a) < 0 ? 0.34 : 0.43); if (y < RIM(x) + 2) break; const u = j / L; if (hash2(i, j >> 1, 845) < u * 0.5) continue; S.put(x, y, PK(u < 0.22 ? '#dff6ff' : u < 0.5 ? '#7fb0c4' : '#2f5a70')); S.put(x, y + 1, PK('#01040a')); } }
    ST.bg = S.done(); this.parts = { bowl: ST.bg }; ST.front = fieldCanvas().done(); } };
}
