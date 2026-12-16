'use strict';
// THE MASTER, the young half: the pass, the scene's effects and camera, his moves' effects and sounds (rules:
// master-young-moves.js; body: master.js; the teacher's effects: master-fx.js).
// What's his own here: steel and old brown. The world is a faded picture of the pass under the wound (the one thing in it
// with its own colour); the party keeps its colours, the only things really there. His blade leaves thin white lines that
// open a beat after; before every cut a glint runs along the edge. Dust, ash, sparks off steel. No glow, no magic.

const MYF_STEEL = ['#ffffff', '#dfe4ee', '#8a92a4', '#2a2e3a'], MYF_ASH = ['#f0e2c8', '#c8b090', '#8a7458', '#4a3a2a'];
const MYF_DUST = ['#e8d4b0', '#c0a47c', '#8a7050'];
const myQ = a => Math.round(a * 4) / 4;          // see-through in quarters
const myRnd = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

// ---------------------------------------------------------------- the pass, painted once at the stage's own size
// (2026-12-16, redone: the floor starts where the stage's floor starts, FLOOR_TOP, so they stand on the mud of the pass and
// not on the line where it met the mountains; the road comes out of the gap and down between the two sides)
const MY_WOUND = { x: 372, y: 62 }, MY_M = 10;          // (MY_M: painted this far past each edge, for the shake)
const MY_GAP_X = 357, MY_HZ = FLOOR_TOP - 2;          // the gap in the mountains; the far edge of the floor
let myWorldCv = null;
function myPaintWorld() {
  if (myWorldCv) return myWorldCv;
  const M = MY_M, c = myWorldCv = document.createElement('canvas'); c.width = AW + M * 2; c.height = AH + M * 2;
  const g = c.getContext('2d'), R = myRnd(41); g.translate(M, M);
  const X0 = -M, X1 = AW + M, HZ = MY_HZ;
  const sky = g.createLinearGradient(0, -M, 0, HZ); sky.addColorStop(0, '#382618'); sky.addColorStop(0.55, '#8c6a46'); sky.addColorStop(1, '#d6b688');
  g.fillStyle = sky; g.fillRect(X0, -M, X1 - X0, HZ + M + 4);
  { const s = g.createRadialGradient(MY_GAP_X, HZ - 20, 4, MY_GAP_X, HZ - 20, 190); s.addColorStop(0, 'rgba(246,226,180,0.55)'); s.addColorStop(1, 'rgba(246,226,180,0)'); g.fillStyle = s; g.fillRect(MY_GAP_X - 200, HZ - 220, 400, 240); }
  for (let i = 0; i < 9; i++) { const y = 14 + R() * 120; g.fillStyle = `rgba(50,34,22,${0.05 + R() * 0.06})`; g.beginPath(); g.ellipse(R() * AW, y, 110 + R() * 170, 3 + R() * 5, 0, 0, 6.3); g.fill(); }
  // the wound: a long tear, thick in the middle, ragged at the lips, a few cracks off it, a red glow round it
  { const { x: wx, y: wy } = MY_WOUND; g.save(); g.translate(wx, wy); g.rotate(-0.22); g.translate(-wx, -wy);
    const gl = g.createRadialGradient(wx, wy, 3, wx, wy, 130); gl.addColorStop(0, 'rgba(120,30,24,0.55)'); gl.addColorStop(0.5, 'rgba(110,40,30,0.2)'); gl.addColorStop(1, 'rgba(110,40,30,0)'); g.fillStyle = gl; g.fillRect(wx - 150, wy - 130, 300, 260);
    const N = 60, J = [...Array(N + 1)].map((_, i) => [hash2(i, 1, 790), hash2(i, 2, 791)]);
    const half = k => Math.pow(Math.sin(Math.PI * Math.pow(k, 0.85)), 1.6) * 10, mid = k => wy - 9 * Math.sin(k * 3.1) + 7 * k + 3 * Math.sin(k * 17);
    for (const [col, sc] of [['#2a0408', 1.25], ['#6a0e12', 0.92], ['#a8221c', 0.58], ['#e0603e', 0.22]]) {
      g.fillStyle = col; g.beginPath();
      for (let i = 0; i <= N; i++) { const k = i / N; g.lineTo(wx - 98 + k * 196, mid(k) - half(k) * sc * (0.55 + 0.9 * J[i][0]) - (sc > 1 ? 1 : 0)); }
      for (let i = N; i >= 0; i--) { const k = i / N; g.lineTo(wx - 98 + k * 196, mid(k) + half(k) * sc * 0.7 * (0.55 + 0.9 * J[i][1]) + (sc > 1 ? 1 : 0)); }
      g.fill(); }
    g.strokeStyle = '#7a1418'; g.lineWidth = 1;
    for (const [x0, y0, dx, dy] of [[-60, -8, -20, -16], [30, -14, 14, -20], [76, 2, 26, 10], [-30, 8, -14, 18], [0, -16, 4, -16]]) { g.beginPath(); g.moveTo(wx + x0, wy + y0); g.lineTo(wx + x0 + dx * 0.5, wy + y0 + dy * 0.6); g.lineTo(wx + x0 + dx, wy + y0 + dy); g.stroke(); }
    g.restore(); }
  // ranges, far to near, darker as they come closer; they all end on the far edge of the floor
  const ridge = (seed, y, amp) => { const r = myRnd(seed), P = [0, 1, 2, 3].map(() => [r() * 6.28, 0.6 + r() * 2.4]); return x => y + P.reduce((s, [ph, f], i) => s + Math.sin(x / 640 * 6.28 * f * (i + 1) + ph) * amp / (i + 1.4), 0) + Math.sin(x * 0.9 + seed * 0.37) * 0.7; };
  const layer = (seed, y, amp, col) => { const f = ridge(seed, y, amp); g.fillStyle = col; g.beginPath(); g.moveTo(X0, HZ + 2); for (let x = X0; x <= X1; x += 2) g.lineTo(x, Math.min(HZ, Math.round(f(x)))); g.lineTo(X1, HZ + 2); g.fill(); };
  layer(3, 132, 22, '#b08e66'); layer(5, 152, 24, '#957450'); layer(9, 172, 14, '#7a5b3e');
  // the pass: two shoulders of rock coming down to the floor, the gap between them lit from behind
  const wl = ridge(13, 0, 5), wr = ridge(17, 0, 5);
  const yl = x => 58 + Math.pow(Math.max(0, x) / 276, 1.7) * (HZ - 58) + wl(x), yr = x => 48 + Math.pow(Math.max(0, AW - x) / 214, 1.7) * (HZ - 48) + wr(x);
  const rock = (f, xa, xb, inner) => {
    g.fillStyle = '#4a3422'; g.beginPath(); g.moveTo(xa, HZ + 2); for (let x = xa; inner > 0 ? x <= xb : x >= xb; x += 2 * inner) g.lineTo(x, Math.min(HZ, f(x))); g.lineTo(xb, HZ + 2); g.fill();
    // faces: slanting strata, the side toward the gap lit
    for (let i = 0; i < 26; i++) { const x = xa + (xb - xa) * R(), top = f(x); if (top >= HZ - 4) continue; const y = top + 4 + R() * (HZ - top - 8), L = 6 + R() * 20;
      g.fillStyle = R() < 0.5 ? '#3a2818' : '#5e4430'; g.fillRect(Math.round(x), Math.round(y), Math.round(L), 1); g.fillRect(Math.round(x + L * 0.6), Math.round(y + 1), Math.round(L * 0.4), 1); }
    g.fillStyle = 'rgba(236,206,156,0.4)'; for (let x = Math.min(xa, xb); x <= Math.max(xa, xb); x += 2) { const y = Math.round(f(x)); if (y < HZ - 1) g.fillRect(x, y, 2, 1); }
    g.fillStyle = 'rgba(30,20,12,0.35)'; for (let x = Math.min(xa, xb); x <= Math.max(xa, xb); x += 2) { const y = Math.round(f(x)); if (y < HZ - 1) g.fillRect(x, y + 1, 2, 2); }
  };
  rock(yl, X0, 280, 1); rock(yr, X1, 424, -1);
  for (const [xa, xb] of [[X0, 280], [X1, 424]]) { const sg = g.createLinearGradient(xa, 0, xb, 0); sg.addColorStop(0, 'rgba(24,16,10,0.45)'); sg.addColorStop(0.7, 'rgba(24,16,10,0.1)'); sg.addColorStop(1, 'rgba(240,210,160,0.12)');
    g.save(); g.beginPath(); const f = xa < 300 ? yl : yr; g.moveTo(xa, HZ + 1); for (let x = xa; xa < xb ? x <= xb : x >= xb; x += xa < xb ? 2 : -2) g.lineTo(x, Math.min(HZ, f(x))); g.lineTo(xb, HZ + 1); g.closePath(); g.clip(); g.fillStyle = sg; g.fillRect(Math.min(xa, xb), 0, Math.abs(xb - xa), HZ + 2);
    // gullies running down the faces
    for (let i = 0; i < 10; i++) { const x0 = xa + (xb - xa) * (0.1 + 0.8 * R()); let x = x0, y = f(x0) + 2; g.fillStyle = 'rgba(28,18,10,0.45)'; while (y < HZ) { g.fillRect(Math.round(x), Math.round(y), 1, 2); y += 2; x += (xb > xa ? 0.5 : -0.5) + (R() - 0.5); } }
    g.restore(); }
  // the road out of the gap: far and narrow, wide and worn at our feet, ruts in it
  const roadW = y => 3 + Math.pow((y - (HZ - 24)) / (AH + M - (HZ - 24)), 1.3) * 190;
  { g.fillStyle = '#8a6c48'; g.beginPath(); for (let y = HZ - 24; y <= AH + M; y += 2) g.lineTo(MY_GAP_X - roadW(y), y); for (let y = AH + M; y >= HZ - 24; y -= 2) g.lineTo(MY_GAP_X + roadW(y), y); g.fill(); }
  // the floor of the pass: trodden mud, hazy far off, dark near
  const fl = g.createLinearGradient(0, HZ, 0, AH + M); fl.addColorStop(0, '#a88a60'); fl.addColorStop(0.35, '#7e6142'); fl.addColorStop(1, '#45321f');
  g.fillStyle = fl; g.fillRect(X0, HZ, X1 - X0, AH + M - HZ);
  // (the road again over it, see-through, so it lies in the mud)
  { g.globalAlpha = 0.5; g.fillStyle = '#a2845a'; g.beginPath(); for (let y = HZ; y <= AH + M; y += 2) g.lineTo(MY_GAP_X - roadW(y) * 0.9, y); for (let y = AH + M; y >= HZ; y -= 2) g.lineTo(MY_GAP_X + roadW(y) * 0.9, y); g.fill(); g.globalAlpha = 1; }
  const depth = y => clamp((y - HZ) / (AH + M - HZ), 0, 1);
  // the far edge: a soft dark line where the floor meets the rock and the haze
  g.fillStyle = 'rgba(60,40,24,0.5)'; g.fillRect(X0, HZ, X1 - X0, 1); g.fillStyle = 'rgba(60,40,24,0.22)'; g.fillRect(X0, HZ + 1, X1 - X0, 2);
  // ruts: lines from the gap fanning toward us
  for (const s of [-0.62, -0.38, 0.38, 0.62]) { g.fillStyle = 'rgba(52,36,22,0.55)'; for (let y = HZ + 2; y <= AH + M; y += 1) { const x = MY_GAP_X + s * roadW(y); if (hash2(Math.round(x), y, 720) < 0.15) continue; g.fillRect(Math.round(x), y, 1 + Math.floor(depth(y) * 2.2), 1); }
    g.fillStyle = 'rgba(214,186,140,0.3)'; for (let y = HZ + 4; y <= AH + M; y += 1) { const x = MY_GAP_X + s * roadW(y) + 1 + Math.floor(depth(y) * 2.2); if (hash2(Math.round(x), y, 721) < 0.4) continue; g.fillRect(Math.round(x), y, 1, 1); } }
  // bands of the ground, closer together far off: darker and lighter streaks across, so the floor reads as lying down
  for (let i = 0; i < 26; i++) { const k = i / 26, y = Math.round(HZ + 3 + Math.pow(k, 1.9) * (AH + M - HZ)), d = depth(y);
    g.fillStyle = i % 2 ? `rgba(46,32,20,${0.1 + d * 0.12})` : `rgba(230,200,150,${0.08 + (1 - d) * 0.08})`;
    for (let x = X0; x < X1; x += 4) if (hash2(x >> 2, i, 722) < 0.55) g.fillRect(x, y, 4 + Math.round(hash2(x, i, 723) * 8 * d), 1 + Math.floor(d * 1.5)); }
  // stones and dry grass, small far off and bigger near; a stone has its light on top and its shadow under it
  for (let i = 0; i < 150; i++) {
    const y = HZ + 3 + Math.pow(R(), 1.3) * (AH + M - HZ - 3), x = X0 + R() * (X1 - X0), d = depth(y);
    if (y > 228 && y < 304 && ((x > 60 && x < 280) || (x > 400 && x < 560)) && R() < 0.7) continue;          // (where they stand: kept quiet)
    if (R() < 0.55) { const w = Math.max(1, Math.round(1 + d * 5 * (0.5 + R()))), h = Math.max(1, Math.round(w * 0.5));
      g.fillStyle = 'rgba(30,20,12,0.45)'; g.fillRect(Math.round(x) - 1, Math.round(y) + h - 1, w + 2, 1);
      g.fillStyle = '#5a4430'; g.fillRect(Math.round(x), Math.round(y), w, h); g.fillStyle = '#b89c74'; g.fillRect(Math.round(x), Math.round(y), Math.max(1, w - 1), 1); }
    else { const h = Math.round(2 + d * 7), n = 2 + Math.round(d * 3); g.fillStyle = R() < 0.5 ? '#6a5236' : '#8c7048';
      for (let j = 0; j < n; j++) { const lean = (j - (n - 1) / 2) * 0.5; for (let k = 0; k < h; k++) g.fillRect(Math.round(x + j * 1.2 + lean * k * 0.5), Math.round(y - k), 1, 1); } }
  }
  // puddles that hold the sky: the wound's red in them, the only colour on the floor
  for (const [px, py, rw] of [[86, 324, 22], [606, 306, 18], [318, 346, 24], [466, 212, 9], [196, 218, 10]]) {
    const rh = Math.max(2, Math.round(rw * 0.16 * (0.6 + depth(py)))), blob = (r0, h0) => { g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, k = 0.8 + 0.3 * hash2(i % 24, px, 724); g.lineTo(px + Math.cos(a) * r0 * k, py + Math.sin(a) * h0 * k); } g.fill(); };
    g.fillStyle = '#34261a'; blob(rw + 2, rh + 1);
    const pg = g.createLinearGradient(0, py - rh, 0, py + rh); pg.addColorStop(0, '#3e2c1e'); pg.addColorStop(1, '#8a6e4c'); g.fillStyle = pg; blob(rw, rh);
    g.fillStyle = '#8a1c18'; g.fillRect(Math.round(px - rw * 0.3), Math.round(py - rh * 0.3), Math.round(rw * 0.5), 1); g.fillStyle = '#c8402c'; g.fillRect(Math.round(px - rw * 0.15), Math.round(py - rh * 0.3), Math.round(rw * 0.2), 1);
    g.fillStyle = 'rgba(240,220,180,0.5)'; g.fillRect(Math.round(px + rw * 0.3), Math.round(py + rh * 0.4), Math.round(rw * 0.3), 1); }
  // the line of soldiers along the far edge, a spear each, small; the road through them
  for (let i = 0; i < 80; i++) { const x = X0 + 4 + i * 8 + R() * 3, y = HZ + 1 + Math.round(R() * 2); if (Math.abs(x - MY_GAP_X) < 34) continue; g.fillStyle = '#4a3422';
    g.fillRect(Math.round(x), y - 5, 2, 5); g.fillRect(Math.round(x), y - 7, 2, 2); g.fillStyle = '#3a2818'; g.fillRect(Math.round(x) + 2, y - 13, 1, 12); }
  // torn banners: two far off on the floor's edge, small; and stuck weapons where their soldiers fell, sized by how near
  const banner = (x, y, h, lean, side, s) => { g.save(); g.translate(x, y); g.rotate(lean); g.scale(s, s); g.fillStyle = '#2a1c10'; g.fillRect(0, -h, 2, h);
    g.fillStyle = '#6e3420'; g.beginPath(); g.moveTo(side > 0 ? 2 : 0, -h + 2); const w = 20 * side; g.lineTo(w, -h + 4); g.lineTo(w * 0.8, -h + 14); g.lineTo(w, -h + 22); g.lineTo(w * 0.55, -h + 19); g.lineTo(w * 0.4, -h + 30); g.lineTo(0, -h + 26); g.fill();
    g.fillStyle = '#94563a'; g.fillRect(side > 0 ? 3 : w + 2, -h + 6, Math.abs(w) - 6, 2); g.restore(); };
  banner(214, HZ + 8, 50, -0.08, 1, 0.55); banner(520, HZ + 10, 56, 0.1, -1, 0.6); banner(36, 252, 74, -0.1, 1, 0.9); banner(604, 262, 70, 0.08, -1, 0.95);
  for (let i = 0; i < 26; i++) { const y = HZ + 6 + Math.pow(R(), 1.1) * (AH + M - HZ - 6), x = X0 + R() * (X1 - X0), d = depth(y), a = (R() - 0.5) * 0.7, h = 5 + d * 22;
    if ((y > 226 && y < 306 && ((x > 60 && x < 280) || (x > 400 && x < 560))) || d > 0.3) continue;          // (near: the real swords, View.props)
    g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); g.fillStyle = 'rgba(30,20,12,0.4)'; g.fillRect(-1, 0, 4 + d * 4, 1);
    g.fillStyle = '#2e2418'; g.fillRect(0, -h, d > 0.5 ? 2 : 1, h); if (R() < 0.5) { g.fillStyle = '#4a3c2c'; g.fillRect(-1 - Math.floor(d * 2), -h + 3, 3 + Math.floor(d * 4), 1); } else { g.fillStyle = '#8a8070'; g.fillRect(0, -h - 2 - Math.round(d * 3), 1, 2 + Math.round(d * 3)); } g.restore(); }
  // grain, and the old picture's dark edges
  g.setTransform(1, 0, 0, 1, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data; let s = 9;
  for (let i = 0; i < d.length; i += 4) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; const n = ((s >>> 8) % 13) - 6; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(im, 0, 0); g.translate(M, M);
  const v = g.createRadialGradient(AW / 2, AH * 0.55, AH * 0.42, AW / 2, AH * 0.55, AW * 0.7); v.addColorStop(0, 'rgba(30,18,8,0)'); v.addColorStop(1, 'rgba(30,18,8,0.55)'); g.fillStyle = v; g.fillRect(X0, -M, X1 - X0, AH + M * 2);
  return c;
}
const MY_OLD = 'sepia(0.92) saturate(0.85) contrast(0.92) brightness(1.02)';

// the world behind the fighters (as Sable's): from u.mem.worldAt = { drain, lift }
//   drain: the yard goes old brown from the edges in, over 1.6 s
//   lift:  the yard breaks open from his feet outward and the pass is there, over 1.2 s; ash at the edge
//   after: the pass, for the rest of the fight
let myYardCv = null;
// (the view sets these; no rule reads them) drain at t, the pass there 5.5 s later
// (2026-12-16) flash: the pass breaking into the yard for a few frames on the drum beats, longer each time
function myWorldOn(u, t) { u.mem.worldAt = { drain: t, lift: t + 6.05, flash: [[t + 0.5, 0.07], [t + 1.4, 0.1], [t + 2.3, 0.14], [t + 3.2, 0.2]] }; }
const myFlashOn = (W, t) => !!(W.flash && W.flash.some(([f, d]) => t >= f && t < f + d));
// at rest he stands as he is: the young him with his sword in its sheath while the pass is up, the old man otherwise
{ const A = ART.master; let r0 = A.rest; delete A.rest;
  Object.defineProperty(A, 'rest', { configurable: true, get() { const S = typeof View !== 'undefined' && View.F && myWorldOf(View), t = View.F && View.F.t;
    return S && t >= S.W.lift && !(S.W.end && t >= S.W.end) ? 'yHome' : r0; }, set(v) { r0 = v; } }); }
function myWorldOf(V) { const u = V.F && V.F.units.find(q => q.kind === 'master'); return u && u.mem && u.mem.worldAt ? { u, W: u.mem.worldAt } : null; }
{
  const sb0 = View.drawSlowBack;
  View.drawSlowBack = function (g, t) {
    const S = myWorldOf(this);
    if (!S || t < S.W.drain) return sb0.call(this, g, t);
    const W = S.W, c = g.canvas;
    if (W.end && t >= W.end + 1.2) return sb0.call(this, g, t);
    const sv = this.of(S.u), cx = LPAD + APX * (sv ? sv.x : AW * 0.7), cy = LPAD + APX * (S.u.y - 10);
    if (t < W.lift || !myYardCv || (W.end && t >= W.end)) {
      if (!myYardCv) myYardCv = document.createElement('canvas');
      if (myYardCv.width !== c.width || myYardCv.height !== c.height) { myYardCv.width = c.width; myYardCv.height = c.height; }
      const yg = myYardCv.getContext('2d'); yg.setTransform(1, 0, 0, 1, 0, 0); yg.clearRect(0, 0, c.width, c.height); yg.drawImage(c, 0, 0);
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const world = () => { g.imageSmoothingEnabled = false; const W0 = myPaintWorld(); g.drawImage(W0, 0, 0, W0.width, W0.height, LPAD - APX * MY_M, LPAD - APX * MY_M, W0.width * APX, W0.height * APX); };
    const old = () => { g.filter = MY_OLD; g.drawImage(myYardCv, 0, 0); g.filter = 'none'; };
    if (t >= W.lift && !W.props) { W.props = true; for (const sw of myField(S.u)) myPropAdd(this, S.u, sw); }
    if (t < W.lift && myFlashOn(W, t)) world();
    else if (t < W.lift) {
      // the brown coming in from the edges: everything outside a shrinking ellipse round him
      const k = clamp((t - W.drain) / 2.2, 0, 1), R = (1 - smooth(k)) * Math.hypot(c.width, c.height) * 0.75, n = 40;
      // the brown creeping in: a ragged edge, crawling, the last of the colour round him gone at the end
      const edge = () => { for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = R * (0.8 + 0.2 * hash2(i % n, Math.floor(t * 6), 707)); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.7; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
      g.save(); g.beginPath(); g.rect(0, 0, c.width, c.height); if (R > 2) edge(); g.clip('evenodd'); old(); g.restore();
      if (R > 2 && k < 1) { g.save(); g.beginPath(); edge(); g.clip(); g.globalAlpha = smooth(k) * 0.85; old(); g.restore(); g.globalAlpha = 1; }
    } else {
      const k = clamp((t - W.lift) / 1.5, 0, 1);
      if (k < 1) {
        old();
        // (2026-12-16) the yard burns away from his feet like an old picture held to a flame: a ragged hole, a charred band
        // round it, the bright burning line, and embers lifting off it; the pass under it
        const R = (0.1 + 0.9 * Math.pow(k, 0.85)) * Math.hypot(c.width, c.height) * 0.95, n = 120;          // (steady, so the burning line is seen going across)
        const vn = (x, s) => { const i = Math.floor(x), f = x - i; return lerp(hash2(((i % 1000) + 1000) % 1000, s, 701), hash2((((i + 1) % 1000) + 1000) % 1000, s, 701), smooth(f)); };          // (a smooth wobble, not spikes: burnt paper)
        const rad = i => { const j = i % n; return R * (0.74 + 0.2 * vn(j / 9, 3) + 0.08 * vn(j / 3.2, 4) + 0.025 * hash2(j, Math.floor(t * 14), 708)); };
        const P = [...Array(n + 1)].map((_, i) => { const a = i / n * TAU, r = rad(i); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62]; });
        const path = () => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
        g.save(); path(); g.clip(); world(); g.restore();
        g.lineJoin = 'round';
        path(); g.strokeStyle = 'rgba(26,14,6,0.8)'; g.lineWidth = APX * 9; g.stroke();
        path(); g.strokeStyle = 'rgba(60,30,12,0.9)'; g.lineWidth = APX * 5; g.stroke();
        path(); g.strokeStyle = '#d8622a'; g.lineWidth = APX * 2.5; g.stroke();
        path(); g.strokeStyle = '#ffe0a0'; g.lineWidth = APX * 1; g.stroke();
        // embers off the burning line, and flakes of the picture curling away
        for (let i = 0; i < 140; i++) { const j = Math.floor(hash2(i, 5, 702) * n), [ex, ey] = P[j], life = 0.5 + 0.5 * hash2(i, 6, 703), age = ((t - W.lift) + hash2(i, 7, 704) * 0.6) % life, f = age / life;
          const x = ex + (ex - cx) * 0.06 * f + Math.sin(i + t * 6) * APX * 2, y = ey - f * APX * (14 + 22 * hash2(i, 8, 705));
          g.globalAlpha = (1 - f) * (1 - k * 0.6); g.fillStyle = i % 4 === 0 ? '#ffe6a8' : i % 4 === 1 ? '#f08a3a' : i % 4 === 2 ? '#b8441c' : MYF_ASH[3];
          const z = i % 4 === 3 ? APX * 2 : APX; g.fillRect(Math.round(x), Math.round(y), z, z); }
        g.globalAlpha = 1;
      } else if (W.end && t >= W.end) { world();
        // the memory over: the pass fades and the yard is there again, in its own colours
        g.globalAlpha = smooth((t - W.end) / 1.2); g.drawImage(myYardCv || c, 0, 0); g.globalAlpha = 1;
      } else world();
    }
    g.restore();
    sb0.call(this, g, t);
  };
  // the yard's lanterns and its sun are not at the pass
{ const lg0 = Light.glow;
  Light.glow = function (g, extra) {
    const S = App.screen === 'fight' && View.F ? myWorldOf(View) : null, t = View.F ? View.F.t : 0;
    if (!S || t < S.W.lift + 0.3 || (S.W.end && t >= S.W.end + 0.6)) return lg0.call(this, g, extra);
    const L0 = Stage.lanterns, S0 = Stage.sun; Stage.lanterns = []; Stage.sun = { x: -9999, y: -9999 };
    try { return lg0.call(this, g, extra); } finally { Stage.lanterns = L0; Stage.sun = S0; }
  }; }
// the yard's near posts and trees belong to the yard: gone with it
  const df0 = Stage.drawFront;
  Stage.drawFront = function (g) {
    const V = View, S = App.screen === 'fight' && V.F ? myWorldOf(V) : null, t = V.F ? V.F.t : 0;
    if (S && S.W.end && t >= S.W.end + 0.6) return df0.call(this, g);
    if (S && t >= S.W.lift + 0.3) return;          // (the yard's front posts belong to the yard)
    if (S && t >= S.W.drain) { g.save(); g.filter = MY_OLD; df0.call(this, g); g.restore(); return; }
    return df0.call(this, g);
  };
}

// ---------------------------------------------------------------- effect kinds
// a glint running along his blade: crossed needles at the edge, found on him when it is drawn (e.u, e.dx, e.dy)
FX_KINDS.myGlint = (q, e, u) => {
  let x, y; if (e.u) { const v = View.of(e.u); if (!v) return; const d = View.dirOf(e.u); x = Math.round(v.x + d * e.dx); y = Math.round(v.y - e.dy - (v.lift || 0)); } else { x = Math.round(e.x); y = Math.round(e.y); }          // (or at a spot: e.x, e.y)
  const s = Math.sin(Math.PI * Math.min(1, u * 1.3)), L = Math.round(e.r * s), H = Math.round(e.r * 0.4 * s); if (L < 1) return;
  q.fillStyle = MYF_STEEL[3]; q.fillRect(x - 1, y - L - 1, 3, 2 * L + 3); q.fillRect(x - H - 1, y - 1, 2 * H + 3, 3);
  q.fillStyle = MYF_STEEL[1]; q.fillRect(x, y - L, 1, 2 * L + 1); q.fillRect(x - H, y, 2 * H + 1, 1);
  q.fillStyle = MYF_STEEL[0]; q.fillRect(x - 1, y - 1, 3, 3);
};
// a cut that is made now and opens later (Gone): a hair-thin line across them that sharpens as the click comes, then opens
FX_KINDS.myHair = (q, e, u, dt) => {
  const T = e.open - e.t0, k = clamp(dt / T, 0, 1); if (dt > T + 0.3) return;
  const n = e.len, a = e.ang, cx = e.x, cy = e.y;
  for (let j = -n; j <= n; j++) {
    const x = Math.round(cx + Math.cos(a) * j), y = Math.round(cy - Math.sin(a) * j), f = 1 - Math.abs(j) / n;
    if (dt < T) { if (hash2(j, Math.floor(dt * 20), e.seed) > 0.4 + 0.6 * k) continue; q.globalAlpha = myQ(0.5 + 0.5 * k); q.fillStyle = f > 0.5 ? MYF_STEEL[0] : MYF_STEEL[1]; q.fillRect(x, y, 1, 1); }
    else { const o = (dt - T) / 0.3, w = Math.round((1 - o) * 3 * f); if (w < 1) continue; q.globalAlpha = 1; q.fillStyle = MYF_STEEL[3]; q.fillRect(x, y - w, 1, 2 * w + 1); q.fillStyle = MYF_STEEL[0]; q.fillRect(x, y - Math.max(0, w - 1), 1, 2 * Math.max(0, w - 1) + 1); }
  }
  q.globalAlpha = 1;
};
// (2026-12-16) his cut on them: a razor line through them, there at once, that holds a beat and then opens (the two
// lips parting and thinning away), with short white lines flying out from it. e: { x, y, ang, len, keep (a faint line
// left that long, for Ten Steps), big }
FX_KINDS.myStrike = (q, e, u, dt) => {
  const c = Math.cos(e.ang), s = Math.sin(e.ang), n = e.len, big = e.big ? 1 : 0;
  if (n > 0) {
    const open = dt < 0.1 ? 0 : Math.min(1, (dt - 0.1) / 0.2), w = dt < 0.1 ? 1 + big : open < 1 ? 1 : 0, gap = Math.round(open * (2 + big));
    const grow = Math.min(1, dt / 0.04);
    for (let j = -n; j <= n; j++) {
      if (Math.abs(j) > n * grow) continue;
      const f = 1 - Math.abs(j) / n, x = e.x + c * j, y = e.y - s * j;
      if (w > 0) {
        if (gap === 0) { q.fillStyle = MYF_STEEL[3]; q.fillRect(Math.round(x), Math.round(y) - w - 1, 1, 2 * w + 3); q.fillStyle = f > 0.3 ? MYF_STEEL[0] : MYF_STEEL[1]; q.fillRect(Math.round(x), Math.round(y) - w + 1, 1, Math.max(1, 2 * w - 1)); }
        else if (f > open * 0.8) { q.fillStyle = MYF_STEEL[1]; q.fillRect(Math.round(x - s * gap), Math.round(y - c * gap), 1, 1); q.fillRect(Math.round(x + s * gap), Math.round(y + c * gap), 1, 1); }
      } else if (e.keep && dt < 0.3 + e.keep && f > 0.15 && (j & 1)) { q.globalAlpha = myQ(0.5 * (1 - (dt - 0.3) / e.keep)); q.fillStyle = MYF_STEEL[2]; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.globalAlpha = 1; }
    }
  }
  // the white lines flying out from where it went in
  if (dt < 0.16) { const k = dt / 0.16, m = 7 + big * 5;
    for (let i = 0; i < m; i++) { const a = (i / m) * TAU + hash2(i, 1, e.seed || 801) * 0.5, r0 = 5 + k * (26 + big * 20), L = Math.round((1 - k) * (5 + big * 4)) + 1;
      q.fillStyle = i % 3 ? MYF_STEEL[0] : MYF_STEEL[1]; for (let l = 0; l < L; l++) q.fillRect(Math.round(e.x + Math.cos(a) * (r0 + l)), Math.round(e.y + Math.sin(a) * (r0 + l) * 0.8), 1, 1); } }
};
// (2026-12-16) Gone: the line he cut on his way past, straight through them, thin and still until the sword clicks home;
// then it flares across the stage and goes. e: { x0, x1, y, click }
FX_KINDS.myIai = (q, e, u, dt, t) => {
  const a = Math.min(e.x0, e.x1), b = Math.max(e.x0, e.x1), y = Math.round(e.y);
  if (t < e.click) { const grow = Math.min(1, dt / 0.06), xa = e.x0 < e.x1 ? a : b - (b - a) * grow, xb = e.x0 < e.x1 ? a + (b - a) * grow : b;
    q.fillStyle = MYF_STEEL[1]; for (let x = Math.floor(xa); x <= xb; x++) if (hash2(x, Math.floor(t * 16), 802) > 0.12) q.fillRect(x, y, 1, 1); return; }
  const k = (t - e.click) / 0.35; if (k >= 1) return; const w = k < 0.3 ? 2 : 1, ext = 60 * Math.min(1, k * 4);
  for (let x = Math.floor(a - ext); x <= b + ext; x++) { const f = 1 - Math.min(1, Math.max(0, a - x, x - b) / (ext + 1)); if (f <= 0 || hash2(x, 3, 803) > f + 0.2) continue;
    q.fillStyle = MYF_STEEL[3]; q.fillRect(x, y - w - 1, 1, 2 * w + 3); q.fillStyle = MYF_STEEL[0]; q.fillRect(x, y - w + 1, 1, Math.max(1, 2 * w - 1)); }
};
// (2026-12-16) Under the Arrows: the volley going up from his side and over, dark against the sky, before they come down.
// e: { xs, xe, n, rise (s), dir }
FX_KINDS.myVolleyArc = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) { const st = hash2(i, 1, 804) * 0.5, k = (dt - st) / e.rise; if (k < 0 || k > 1) continue;
    const xs = e.xs + (hash2(i, 2, 805) - 0.5) * 80, xe = e.xe + (hash2(i, 3, 806) - 0.5) * 160, h = 150 + hash2(i, 4, 807) * 70, ys = 250;
    const X = s => lerp(xs, xe, s), Y = s => ys - Math.sin(Math.PI * s * 0.62) * h, x = X(k), y = Y(k), x2 = X(k - 0.02), y2 = Y(k - 0.02), L = Math.hypot(x - x2, y - y2) || 1, ux = (x - x2) / L, uy = (y - y2) / L;
    q.globalAlpha = myQ(Math.min(1, (1 - k) * 4)); q.fillStyle = '#2a1c12'; for (let j = 0; j < 7; j++) q.fillRect(Math.round(x - ux * j), Math.round(y - uy * j), 1, 1);
    q.fillStyle = MYF_ASH[1]; q.fillRect(Math.round(x - ux * 6), Math.round(y - uy * 6) - 1, 1, 1); q.fillStyle = MYF_STEEL[1]; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
  q.globalAlpha = 1;
};
// a carried or thrown thing: e.at(t) -> { x, y, ang } or null. kinds: spear, shield, sword (stuck), halves (of the wooden one)
FX_KINDS.myProp = (q, e, u, dt, t) => {
  const P = e.at(t); if (!P) return; const { x, y, ang } = P, c = Math.cos(ang), s = Math.sin(ang);
  const line = (l0, l1, col, w = 1) => { q.fillStyle = col; for (let j = l0; j <= l1; j += 0.5) q.fillRect(Math.round(x + c * j), Math.round(y - s * j), w, w); };
  if (e.what === 'spear' && e.at(t - 0.03)) { const B = e.at(t - 0.03), d = Math.hypot(B.x - x, B.y - y); if (d > 4) { for (let k = 1; k <= 3; k++) { const f = k / 3; q.globalAlpha = myQ(0.6 * (1 - f) + 0.1); q.fillStyle = MYF_ASH[0]; for (let j = 0; j < d * 1.4; j += 1) { const xx = x + (B.x - x) * (j / d) * f * 1.6, yy = y + (B.y - y) * (j / d) * f * 1.6; q.fillRect(Math.round(xx), Math.round(yy + (k - 2)), 1, 1); } } q.globalAlpha = 1; } }
  if (e.what === 'spear') { line(-16, 12, '#5a3a20'); line(-16, 12, '#8a6034', 1); line(12, 17, MYF_STEEL[2]); line(13, 16, MYF_STEEL[0]); }
  else if (e.what === 'sword') { line(0, 4, '#2a2630', 2); line(5, 22, MYF_STEEL[2]); line(6, 21, MYF_STEEL[1]); q.fillStyle = '#141216'; q.fillRect(Math.round(x + c * 4) - 1, Math.round(y - s * 4) - 1, 3, 3); }
  else if (e.what === 'stuck') {          // (2026-12-16) point down in the ground: pommel, grip, guard, the blade to the floor
    const L = Math.max(4, Math.round(e.gy - y)); q.fillStyle = '#3a2c22'; q.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 2);
    line(0, 4, '#2a2630', 2); q.fillStyle = '#5a5664'; q.fillRect(Math.round(x + c * 5) - 3, Math.round(y - s * 5), 7, 1); q.fillStyle = '#2a2630'; q.fillRect(Math.round(x + c * 5) - 3, Math.round(y - s * 5) + 1, 7, 1);
    line(6, L, MYF_STEEL[2], 2); line(6, L, MYF_STEEL[1]); q.fillStyle = MYF_DUST[2]; q.fillRect(Math.round(x + c * L) - 2, Math.round(e.gy), 5, 1); }
  else if (e.what === 'half') { line(0, 10, '#8a6034'); line(1, 9, '#c4925a'); }
  else if (e.what === 'shield') {
    const r = 7; for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) { const d = Math.hypot(xx * 1.4, yy); if (d > r) continue;
      q.fillStyle = d > r - 1.2 ? '#2a2420' : d < 1.6 ? '#9a9aa4' : (xx + yy) % 5 === 0 ? '#4a3220' : '#6a4a2c'; q.fillRect(Math.round(x + xx * 0.7), Math.round(y + yy), 1, 1); }
  }
};
// an arrow coming down at a spot on the floor: a shadow on the floor closing in from 0.9 s before (the cue), the arrow's
// streak in the last 0.3 s, and the arrow stuck there afterward
FX_KINDS.myArrow = (q, e, u, dt, t) => {
  const L = e.L, T = t, ang = 1.1, c = Math.cos(ang), s = Math.sin(ang);
  if (T < L) {
    const k = clamp((T - (L - 0.9)) / 0.9, 0, 1);
    if (e.cue && k > 0) { const r = Math.round(10 - 7 * k); q.globalAlpha = myQ(0.25 + 0.5 * k); q.fillStyle = MYF_ASH[3]; for (let a = 0; a < TAU; a += 0.25) q.fillRect(Math.round(e.x + Math.cos(a) * r * 1.6), Math.round(e.y + Math.sin(a) * r * 0.5), 1, 1); q.fillRect(e.x - 1, e.y, 3, 1); q.globalAlpha = 1; }
    if (T > L - 0.3) { const f = (L - T) / 0.3, hx = e.x + c * 200 * f * (e.d || 1), hy = e.y - e.h - s * 200 * f; q.fillStyle = '#2e2216';
      for (let j = 0; j < 14; j++) q.fillRect(Math.round(hx + c * j * (e.d || 1)), Math.round(hy - s * j), 1, 1); q.fillStyle = MYF_ASH[0]; q.fillRect(Math.round(hx), Math.round(hy), 1, 1); }
  } else if (e.stick) { const k = (T - L) < 0.06 ? 0.5 : 1; q.fillStyle = '#2e2216'; for (let j = 2; j < 11 * k; j++) q.fillRect(Math.round(e.sx + c * j * (e.d || 1)), Math.round(e.sy - s * j), 1, 1); q.fillStyle = '#c8b090'; q.fillRect(Math.round(e.sx + c * 10 * (e.d || 1)), Math.round(e.sy - s * 10) - 1, 1, 2); }
};
// one of the ones who held the pass: his young body in another's hair, faded brown, a stance, the raise, the cut on L
const MY_COMRADE = { hero: { hu: 0, sw: 2, pl: 21 }, mage: { hu: 1, sw: 0, pl: 30 }, duelist: { hu: 2, sw: 2, pl: 25 }, archer: { hu: 3, sw: 0, pl: 28 }, healer: { hu: 4, sw: 0, pl: 30 } };
FX_KINDS.myComrade = (q, e, u, dt, t) => {
  const k = (tt, pose, dur, ease) => ({ t: tt, pose, in: dur, ease }), W = MY_COMRADE[e.kind] || MY_COMRADE.hero;
  const p = Object.assign({}, poseAt([k(e.L - 0.34, 'yRaise', 0.3, 'out'), k(e.L, 'yCut', 0.07, 'in'), k(e.L + 0.4, 'yReady', 0.3, 'out')], MASTER_POSES, e.stance, t), { hu: W.hu, sw: W.sw, pl: W.pl, sh: 0, yg: 3 });
  const fin = Math.min(1, dt / 0.25), fout = Math.min(1, (e.t0 + e.life - t) / 0.35), al = myQ(Math.min(fin, fout) * 0.9); if (al <= 0) return;
  e.st = e.st || {}; ART.master.draw(p, e.st, { tint: { color: '#c49a64', a: 0.55, in: true } });
  sprDraw(q, e.st, e.x, e.y, { alpha: al, flip: true });
};
// (2026-12-16) the older him left standing where he took the step, his colour gone; then he goes to ash from the head down,
// the ash blown back the way the step came from. e: { x, y, pose, t0, life, d (the way he faces), hold }
FX_KINDS.myShed = (q, e, u, dt) => {
  if (!e.st) { e.st = {}; const p = Object.assign({}, MASTER_POSES[e.pose]); ART.master.draw(p, e.st, { tint: { color: '#e6d2ae', a: 0.62, in: true } }); }
  const H = 58, D = e.life - e.hold, f = clamp((dt - e.hold) / D, 0, 1), line = Math.round(e.y - H + f * (H + 4));
  if (f < 1) { q.save(); q.beginPath(); q.rect(e.x - 60, line, 120, 90); q.clip(); sprDraw(q, e.st, e.x, e.y, { alpha: myQ(dt < 0.08 ? 1 : 0.85), flip: true }); q.restore(); }
  // the ash: each grain comes off as the line passes its height, and drifts back and up
  for (let i = 0; i < 46; i++) { const hy = e.y - H * hash2(i, 1, 715), born = e.hold + D * clamp((hy - (e.y - H)) / (H + 4), 0, 1), age = dt - born; if (age < 0 || age > 0.9) continue;
    const x = e.x + (hash2(i, 2, 716) - 0.5) * 14 - e.d * age * (30 + 40 * hash2(i, 3, 717)), y = hy - age * (10 + 16 * hash2(i, 4, 718)) + Math.sin(age * 9 + i) * 1.5;
    q.globalAlpha = myQ(1 - age / 0.9); q.fillStyle = MYF_ASH[i % 4]; q.fillRect(Math.round(x), Math.round(y), i % 5 ? 1 : 2, 1); }
  q.globalAlpha = 1;
};
// the horde coming down the mountain at them (The Pass): rows of beasts, far and small to near and big, darker as they
// come; at the cut, the front rows come apart along it. Drawn on the floor layer, behind the fighters.
let myBeastSt = null;
function myBeast() { if (myBeastSt) return myBeastSt; const A = ART[KITS.tusker.art], st = {}, p = Object.assign({}, A.poses[A.rest]); A.draw(p, st, { tint: { color: '#3a2818', a: 0.5, in: true } }); return (myBeastSt = st); }
FX_KINDS.myHorde = (q, e, u, dt, t) => {
  const st = myBeast(), go = clamp(dt / (e.cut - e.t0), 0, 1), after = t - e.cut, fade = after > 1.4 ? clamp(1 - (after - 1.4) / 0.6, 0, 1) : 1; if (fade <= 0) return;
  for (let r = 0; r < 5; r++) {
    const depth = r / 4, n = 9 - r, y = Math.round(188 + depth * 52 + go * 10 * (0.4 + depth)), sc = 0.18 + depth * 0.3 + go * 0.08;
    for (let i = 0; i < n; i++) {
      const x = Math.round(e.x0 + (i - (n - 1) / 2) * (44 + depth * 30) + hash2(r, i, 711) * 20 - go * (60 + depth * 120) + Math.sin(dt * 9 + i + r) * 1.5), bob = Math.round(Math.abs(Math.sin(dt * 10 + i * 1.7 + r)) * 2);
      const split = after > 0 && r >= 2, off = split ? Math.min(1, after / 0.5) : 0;
      q.save(); q.globalAlpha = myQ((0.5 + depth * 0.5) * fade); q.translate(x, y - bob);
      if (split) { q.save(); q.beginPath(); q.rect(-60, -80, 120, 80 - 14 * sc * 2); q.clip(); q.translate(off * 6, -off * 4 - off * off * 8); q.scale(sc, sc); sprDraw(q, st, 0, 0); q.restore();
        q.save(); q.beginPath(); q.rect(-60, -14 * sc * 2, 120, 80); q.clip(); q.translate(0, off * off * 4); q.scale(sc, sc); sprDraw(q, st, 0, 0); q.restore(); }
      else { q.scale(sc, sc); sprDraw(q, st, 0, 0); }
      q.restore();
    }
  }
  // dust kicked up behind them
  q.globalAlpha = myQ(0.5 * fade); q.fillStyle = MYF_DUST[0];
  for (let i = 0; i < 60; i++) { const x = Math.round(e.x0 - 200 + hash2(i, 1, 712) * 420 - go * 100), y = Math.round(200 + hash2(i, 2, 713) * 60 - ((dt * 30 + i * 7) % 30)); q.fillRect(x, y, 2, 1); }
  q.globalAlpha = 1;
};
// the cut across the whole pass: a white line from the horde's side to the far edge, drawn out over its sweep, then held
FX_KINDS.myPassCut = (q, e, u, dt) => {
  const sw = clamp(dt / e.sweep, 0, 1), hold = dt - e.sweep, w = hold < 0 ? 2 : hold < 0.5 ? 3 : hold < 1.0 ? 2 : hold < 1.4 ? 1 : 0; if (!w) return;
  const x0 = e.x0, x1 = lerp(e.x0, e.x1, easeOut(sw)), y = (x) => Math.round(lerp(e.y0, e.y1, (x - e.x0) / (e.x1 - e.x0)));
  const a = Math.min(x0, x1), b = Math.max(x0, x1);
  for (let x = Math.floor(a); x <= b; x++) { const yy = y(x); q.fillStyle = MYF_STEEL[3]; q.fillRect(x, yy - w - 1, 1, 2 * w + 3); q.fillStyle = MYF_STEEL[1]; q.fillRect(x, yy - w, 1, 2 * w + 1); q.fillStyle = MYF_STEEL[0]; q.fillRect(x, yy - Math.max(0, w - 1), 1, 2 * Math.max(0, w - 1) + 1); }
};
// her, far up the road, walking away, and looking back once (the end of The Pass)
FX_KINDS.myGirl = (q, e, u, dt) => {
  const fin = Math.min(1, dt / 0.6), fout = Math.min(1, (e.life - dt) / 0.6), al = myQ(Math.min(fin, fout)); if (al <= 0) return;
  const x = Math.round(e.x - dt * 2), y = e.y, back = dt > e.life * 0.45 && dt < e.life * 0.75, leg = Math.floor(dt * 4) % 2;
  q.globalAlpha = al * 0.9; q.fillStyle = 'rgba(255,230,190,0.25)'; q.fillRect(x - 5, y - 16, 12, 18); q.globalAlpha = al;
  q.fillStyle = '#2a1c12';
  q.fillRect(x, y - 13, 3, 3); q.fillRect(x, y - 10, 3, 6); q.fillRect(x + (leg ? 0 : 1), y - 4, 1, 4); q.fillRect(x + (leg ? 2 : 1), y - 4, 1, 4);
  q.fillStyle = '#e07040'; q.fillRect(back ? x - 2 : x + 3, y - 13, 2, 1); q.fillRect(back ? x - 3 : x + 4, y - 12, 1, 3);          // (her ponytail, the ember's colour: the only bright thing up there)
  if (back) { q.fillStyle = '#c89878'; q.fillRect(x + 2, y - 12, 1, 1); }
  q.globalAlpha = 1;
};
// (2026-12-16) Going back: ash coming up off him, faster and thicker with each step he takes into the past; a slow ring of
// dust turning round his feet. e: { u, steps (absolute times), end }
FX_KINDS.myAura = (q, e, u, dt, t) => {
  const v = View.of(e.u); if (!v) return;
  const n = e.steps.filter(s => t >= s).length, pow = 0.6 + 0.3 * n, fade = Math.min(1, dt / 0.6, Math.max(0, (e.end + 0.15 - t) / 0.3)); if (fade <= 0) return;
  for (let i = 0; i < 30 + n * 22; i++) {
    const sp = 40 + 70 * hash2(i, 1, 900) * pow, life = 0.6 + 0.6 * hash2(i, 2, 901), age = (dt + hash2(i, 3, 902) * life) % life, f = age / life;
    const x = Math.round(v.x + (hash2(i, 4, 903) - 0.5) * (26 + n * 8) + Math.sin(dt * 3 + i) * 2), y = Math.round(v.y - age * sp), L = 3 + Math.round((6 + n * 3) * hash2(i, 5, 904));
    q.globalAlpha = myQ(fade * (1 - f * f) * (0.7 + 0.3 * hash2(i, 6, 905))); q.fillStyle = i % 5 === 0 ? '#f08a3a' : MYF_ASH[i % 2]; q.fillRect(x, y - L, i % 3 ? 1 : 2, L);
  }
  for (let i = 0; i < 24; i++) { const a = dt * (1.2 + n * 0.6) + i / 24 * Math.PI * 2, R = 22 + n * 6;
    q.globalAlpha = myQ(fade * 0.5 * (0.5 + 0.5 * Math.sin(a * 3))); q.fillStyle = MYF_DUST[i % 3]; q.fillRect(Math.round(v.x + Math.cos(a) * R), Math.round(v.y + Math.sin(a) * R * 0.28), 2, 1); }
  q.globalAlpha = 1;
};
// (2026-12-16) Going back, the quiet: ash hanging in the air round him, barely moving, until the pull throws it outward
FX_KINDS.myStill = (q, e, u, dt, t) => {
  const v = View.of(e.u); if (!v) return; const P = t - e.pull, out = Math.max(0, P);
  for (let i = 0; i < 46; i++) { const ox = (hash2(i, 1, 930) - 0.5) * 110, oy = -4 - hash2(i, 2, 931) * 70, d = Math.hypot(ox, oy * 1.4) + 1;
    const x = Math.round(v.x + ox + Math.sin(dt * 0.8 + i) * 1.5 + ox / d * out * 260), y = Math.round(v.y + oy + Math.cos(dt * 0.6 + i) * 1 + oy / d * out * 180);
    const a = Math.min(1, dt / 0.3) * (P > 0 ? Math.max(0, 1 - P / 0.35) : 1); if (a <= 0) continue;
    q.globalAlpha = myQ(a * (0.45 + 0.45 * hash2(i, 3, 932))); q.fillStyle = i % 6 === 0 ? '#f08a3a' : MYF_ASH[i % 2];
    if (P > 0) q.fillRect(x, y, 1 + Math.round(out * 30 * Math.abs(ox) / d), 1); else q.fillRect(x, y, 1, i % 4 ? 1 : 2); }
  q.globalAlpha = 1;
};
// (2026-12-16) a cut in the empty air that stays where it was made, a thin line flickering, until it opens: thick and
// bright for a moment, sparks off both ends, gone
FX_KINDS.myAirCut = (q, e, u, dt, t) => {
  const c = Math.cos(e.ang), s2 = Math.sin(e.ang), op = t - e.open, grow = Math.min(1, dt / 0.04), h = e.len / 2;
  if (op < 0) { for (let j = -h; j <= -h + e.len * grow; j += 1) { if (hash2(Math.round(j), Math.floor(t * 20), e.seed) < 0.15) continue;
      const x = Math.round(e.x + c * j), y = Math.round(e.y + s2 * j); q.globalAlpha = dt < 0.08 ? 0.6 : 0.35; q.fillStyle = '#fff6e6'; q.fillRect(x - 1, y - 1, 3, 3); q.globalAlpha = 1; q.fillStyle = '#ffffff'; q.fillRect(x, y, 1, 1); } q.globalAlpha = 1; return; }
  const k = op / 0.3; if (k >= 1) return; const ext = h * (1 + 0.8 * k), w = k < 0.4 ? 3 : 2;
  q.globalAlpha = myQ(1 - k);
  if (k < 0.5) { q.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const r = 2 + k * 30; q.fillRect(Math.round(e.x + c * (h + r) * (i % 2 ? 1 : -1)), Math.round(e.y + s2 * (h + r) * (i % 2 ? 1 : -1)) + i - 2, 2, 1); } }
  for (let j = -ext; j <= ext; j += 0.5) { const x = Math.round(e.x + c * j), y = Math.round(e.y + s2 * j), f = 1 - Math.abs(j) / ext, ww = Math.max(1, Math.round(w * f));
    q.fillStyle = '#fff0d8'; q.fillRect(x - ww, y - ww, 2 * ww + 1, 2 * ww + 1); q.fillStyle = '#ffffff'; q.fillRect(x - (ww >> 1), y - (ww >> 1), ww, ww); }
  q.globalAlpha = 1;
};
// the pull: where the blade went up out of the ground, a bright streak, the core white, embers on its edges, thinning upward
FX_KINDS.myRise = (q, e, u, dt) => {
  const run = Math.min(1, dt / 0.08), top = Math.round(lerp(e.y0, e.y1, run)), fade = 1 - u;
  for (let y = e.y0; y >= top; y--) { const f = (e.y0 - y) / (e.y0 - e.y1), w = Math.max(1, Math.round((1 - f) * 4 * fade));
    q.globalAlpha = myQ(fade * (1 - f * 0.6) * 0.6); q.fillStyle = '#f08a3a'; q.fillRect(Math.round(e.x) - w - 1, y, 2 * w + 3, 1);
    q.globalAlpha = myQ(fade); q.fillStyle = '#ffffff'; q.fillRect(Math.round(e.x) - (w >> 1), y, w, 1); }
  q.globalAlpha = 1;
};
// (2026-12-16) The Point: the air off the end of his blade, a line that runs to them in an instant and stays a breath
FX_KINDS.myPointAir = (q, e, u, dt) => {
  const run = Math.min(1, dt / 0.05), n = Math.max(1, Math.round(Math.abs(e.x1 - e.x0))), m = Math.round(n * run), al = myQ(1 - u);
  for (let j = 0; j <= m; j++) { const f = j / n, x = Math.round(lerp(e.x0, e.x1, f)), y = Math.round(lerp(e.y0, e.y1, f)), w = dt < 0.1 ? 2 : 1;
    q.globalAlpha = al * (0.4 + 0.6 * f); q.fillStyle = j % 6 < 4 ? '#ffffff' : MYF_ASH[0]; q.fillRect(x, y - (w > 1 ? 1 : 0), 1, w); }
  q.globalAlpha = 1;
};
FX_FLOOR.add('myShed'); FX_FLOOR.add('myHorde'); FX_FLOOR.add('myArrow'); FX_FLOOR.add('myGirl');

// ---------------------------------------------------------------- the swords standing in the ground of the pass
// (2026-12-16, the user: "i want the battlefield to have swords in the ground that look like decoration but he actually pulls
// them up dramatically and uses them during moves"). Nine stand about the field among the fighters (drawn in their order,
// View.props). In Thrown Sword and Swords in the Ground he runs to the nearest, rips it out and throws it; where it comes
// down it stands in the ground again, so the field changes as the fight goes. Only the view keeps them (u.mem.swords).
const MY_FIELD0 = [[352, 230, -0.12], [566, 236, 0.18], [424, 316, 0.08], [298, 334, -0.2], [612, 304, 0.24], [508, 340, -0.1], [206, 216, 0.14], [86, 326, -0.22], [140, 212, -0.1]];
function myField(u) { return u.mem.swords || (u.mem.swords = MY_FIELD0.map(([x, y, l], i) => ({ x, y, l, up: true, id: i }))); }
const myFieldOn = (W, t) => !!W && t >= W.lift + 0.6 && !(W.end && t >= W.end + 0.6);
// one sword, its point in the ground at (x, y), leaning l from upright; now and then a glint at the guard
function mySwordStuck(q, s, t) {
  const sn = Math.sin(s.l), cs = Math.cos(s.l), P = j => [Math.round(s.x + sn * j), Math.round(s.y - cs * j)], k = clamp((s.y - FLOOR_TOP) / 150, 0, 1), B = Math.round(12 + k * 4);
  q.fillStyle = 'rgba(30,20,12,0.45)'; q.fillRect(s.x - 2, s.y, 9, 1); q.fillRect(s.x + 7, s.y + 1, 5, 1);
  for (let j = 0; j <= B; j++) { const [x, y] = P(j); q.fillStyle = MYF_STEEL[3]; q.fillRect(x - 1, y, 1, 1); q.fillStyle = j < 2 ? '#6a6458' : MYF_STEEL[2]; q.fillRect(x, y, 1, 1); q.fillStyle = j > 2 ? MYF_STEEL[1] : '#8a7a62'; q.fillRect(x + 1, y, 1, 1); q.fillStyle = MYF_STEEL[3]; q.fillRect(x + 2, y, 1, 1); }
  { const [x, y] = P(B + 1); q.fillStyle = '#1e140c'; q.fillRect(x - 3, y - 1, 8, 3); q.fillStyle = '#6a5236'; q.fillRect(x - 2, y, 6, 1); q.fillStyle = '#a08458'; q.fillRect(x - 2, y - 1 + 1, 2, 1); }
  for (let j = B + 2; j <= B + 6; j++) { const [x, y] = P(j); q.fillStyle = '#140c06'; q.fillRect(x - 1, y, 4, 1); q.fillStyle = (j & 1) ? '#5a4030' : '#2a1c12'; q.fillRect(x, y, 2, 1); }
  { const [x, y] = P(B + 7); q.fillStyle = '#140c06'; q.fillRect(x - 1, y - 1, 4, 3); q.fillStyle = '#9a8a62'; q.fillRect(x, y - 1, 2, 2); }
  q.fillStyle = '#4a3624'; q.fillRect(s.x - 2, s.y - 1, 6, 2); q.fillStyle = '#6a5038'; q.fillRect(s.x - 1, s.y - 1, 1, 1);
  const ph = (t + s.id * 1.37) % 4.1; if (ph < 0.22) { const [x, y] = P(B + 1), r = Math.round(Math.sin(Math.PI * ph / 0.22) * 4); if (r > 0) { q.fillStyle = MYF_STEEL[0]; q.fillRect(x, y - r, 1, 2 * r + 1); q.fillRect(x - r, y, 2 * r + 1, 1); } }
}
const mySwordGuard = s => { const k = clamp((s.y - FLOOR_TOP) / 150, 0, 1), j = Math.round(12 + k * 4) + 1; return { x: s.x + Math.sin(s.l) * j, y: s.y - Math.cos(s.l) * j }; };
function myPropAdd(V, u, s) {
  V.props = V.props || [];
  V.props.push({ F: V.F, t0: 0, t1: 1e9, y: () => s.y, draw: (q, t) => { const S = myWorldOf(V); if (s.up && S && myFieldOn(S.W, t)) mySwordStuck(q, s, t); } });
}
// his runs to the swords: a path over the view's own place for him (View.posHook), then back to it
function myPathOf(v, t) {
  if (!v.u || v.u.kind !== 'master') return null;
  const F = View.F, a = F && F.act; if (!a || a.actor !== v.u || !a.myRun) return null;
  const R = a.myRun, home = { x: v.x, y: v.y }; let k = -1; for (let i = 0; i < R.length; i++) if (t >= R[i].dash) k = i;
  if (k < 0) return null;
  const [b0, b1] = a.myBack, L = R[k], from = k ? R[k - 1].st : home;
  const walk = e => e < 0.12 ? e * e / 0.24 : e > 0.88 ? 1 - (1 - e) * (1 - e) / 0.24 : 0.06 + (e - 0.12) * (0.88 / 0.76);          // (a steady pace, easing only at the ends)
  const d = View.dirOf(v.u), face = (dx, x) => (Math.abs(dx) < 1 ? ((L.tv ? L.tv.x : x) - x) : dx) * d < 0 ? !v.flip : v.flip;
  if (t >= b0) { if (t >= b1) return null; const e = walk((t - b0) / (b1 - b0)); return { x: Math.round(lerp(L.st.x, home.x, e)), y: Math.round(lerp(L.st.y, home.y, e)), up: 0, flip: face(home.x - L.st.x, L.st.x) }; }
  const e = clamp((t - L.dash) / (L.arr - L.dash), 0, 1), x = lerp(from.x, L.st.x, walk(e)), y = lerp(from.y, L.st.y, walk(e));
  return { x: Math.round(x), y: Math.round(y), up: 0, flip: face(e < 1 ? L.st.x - from.x : 0, x) };
}
function myHookPath() { if (View.posHook && View.posHook.my) return; const h0 = View.posHook, h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || myPathOf(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.my = true; View.posHook = h; }
// a move that pulls swords: picks them, runs, rips, throws; the thrown one comes down beyond the last one it hits
function myPulls(V, a, t, due, play, u, v, dir) {
  const m = a.move, T0 = a.t0;
  if (due('mySwPick', T0)) {
    myHookPath(); const F0 = myField(u); let cur = { x: v.x, y: v.y }; a.myRun = [];
    const throws = m.many ? a.blows : [a.blows[0]];
    throws.forEach((b, k) => {
      const tv = V.of(b.tgt) || v, cand = F0.filter(s => s.up && !s.res && !(Math.abs(s.x - tv.x) < 16 && Math.abs(s.y - tv.y) < 12));
      const inner = cand.filter(s => s.x > 70 && s.x < 570 && s.y < 326); if (inner.length) cand.splice(0, cand.length, ...inner);          // (not out at the edges of the screen)
      let s = cand.sort((p, q) => Math.hypot(p.x - cur.x, p.y - cur.y) - Math.hypot(q.x - cur.x, q.y - cur.y))[0];
      if (!s) { s = { x: Math.round(clamp(cur.x + dir * 26, 40, 600)), y: Math.round(clamp(cur.y + 4, FLOOR_TOP + 16, 340)), l: 0.12, up: true, id: F0.length }; F0.push(s); myPropAdd(V, u, s); }
      s.res = true;
      const face = Math.sign(tv.x - s.x) || dir, R = m.many ? b.L - MY_PULL.fly : T0 + m.relAt, PL = MY_PULL;
      a.myRun.push({ s, st: { x: s.x - face * 7, y: s.y }, face, tgt: b.tgt, tv, dash: R - PL.walk, arr: R - PL.arr, rip: R - PL.rip, up: R - PL.up, hang: R - PL.hang, held: R - PL.rip, rel: R, b });
      cur = a.myRun[k].st;
    });
    const last = a.blows[a.blows.length - 1].L, back = m.many ? 0.3 : 0.4;
    a.myBack = [last + back, last + back + 1.6];
    if (!u.mem.pulledView) { u.mem.pulledView = true; a.myFirst = true; }          // (the first sword he picks up: the camera goes with him)
  }
  if (!a.myRun) return;
  a.myRun.forEach((L, k) => {
    // his steps there: quiet, a little dust at each
    for (let j = 1; j <= 4; j++) { const Tj = L.dash + (L.arr - L.dash) * j / 4; if (due('mySwStep' + k + '_' + j, Tj)) { const hv = V.of(u); play('myWalkStep', Tj); if (hv) Fx.dust({ x: hv.x, y: hv.y, dir: -dir, n: 2, t0: Tj, tones: MYF_DUST }); } }
    // the pull: no strain in it. The blade slides up out of the dirt with a scrape, a little earth falling off the point
    if (due('mySwRip' + k, L.rip)) {
      const s = L.s; s.up = false; s.res = false; play('mySlide', L.rip);
      Fx.sparks({ x: s.x, y: s.y - 3, dx: 0, dy: 1, n: 6, speed: 30, t0: L.rip + 0.25, life: 0.6, tones: ['#8a6c48', '#5a4430', '#c0a47c'] });
      Fx.dust({ x: s.x, y: s.y, dir: L.face, n: 3, t0: L.rip + 0.05, tones: MYF_DUST });
    }
    if (due('mySwUp' + k, L.up)) { Fx.kind('myGlint', { u, dx: 2, dy: 44, r: 6, t0: L.up + 0.05, life: 0.4 }); play('myGlintS', L.up + 0.05); }
    // in his hand, drawn back; thrown spinning; through the one (and on through the next, Thrown Sword); down into the ground
    if (due('mySwHeld' + k, L.held)) {
      const hits = m.many ? [L.b] : a.blows.filter(b => b.def.cut === 'ySpear'), tvs = hits.map(b => V.of(b.tgt) || L.tv), lastTv = tvs[tvs.length - 1];
      const G = { x: Math.round(clamp(lastTv.x + L.face * 26, 30, 610)), y: Math.round(clamp(lastTv.y + 8, FLOOR_TOP + 14, 340)) }, landT = hits[hits.length - 1].L + 0.22;
      const P = h => ({ x: h.x, y: h.y - 22 });
      Fx.kind('myProp', { what: 'sword', t0: L.held, life: landT - L.held, at: tt => {
        const hv = V.of(u); if (!hv) return null;
        const s0 = L.s, sj = clamp((s0.y - FLOOR_TOP) / 150, 0, 1) * 4 + 19, ground = { x: s0.x + Math.sin(s0.l) * sj, y: s0.y - Math.cos(s0.l) * sj, ang: Math.atan2(-Math.cos(s0.l), -Math.sin(s0.l)) };
        const upP = { x: hv.x - L.face * 5, y: hv.y - 40, ang: L.face > 0 ? 1.2 : Math.PI - 1.2 }, side = { x: hv.x + L.face * 7, y: hv.y - 20, ang: -Math.PI / 2 + L.face * 0.35 }, backP = { x: hv.x - L.face * 7, y: hv.y - 40, ang: L.face > 0 ? 0.5 : Math.PI - 0.5 };
        const mix = (A, B, f) => { f = smooth(clamp(f, 0, 1)); return { x: lerp(A.x, B.x, f), y: lerp(A.y, B.y, f), ang: lerp(A.ang, B.ang, f) }; };
        if (tt < L.up) return mix(ground, upP, (tt - L.rip) / (L.up - L.rip));
        if (tt < L.hang + 0.25) return mix(upP, side, (tt - L.hang) / 0.25);
        if (tt < L.rel) return mix(side, backP, (tt - (L.rel - 0.3)) / 0.22);
        let A = { x: hv.x + L.face * 6, y: hv.y - 32 }, T1 = L.rel;
        for (let i = 0; i < hits.length; i++) { const B = P(tvs[i]); if (tt < hits[i].L) { const f = (tt - T1) / (hits[i].L - T1); return { x: lerp(A.x, B.x, f), y: lerp(A.y, B.y, f), ang: tt * 30 }; } A = B; T1 = hits[i].L; }
        const f = clamp((tt - T1) / 0.22, 0, 1); return { x: lerp(A.x, G.x, f), y: lerp(A.y, G.y - 20, f) - Math.sin(Math.PI * f) * 10, ang: lerp(tt * 30, -Math.PI / 2 + L.face * 0.2, f * f) }; } });
      a.myLand = a.myLand || []; a.myLand.push({ k, G, landT });
    }
    if (due('mySwRel' + k, L.rel)) play('myThrow', L.rel);
  });
  for (const D of a.myLand || []) if (due('mySwLand' + D.k, D.landT)) {
    const F0 = myField(u), s = { x: D.G.x, y: D.G.y, l: (hash2(D.k, Math.round(T0 * 10), 890) - 0.5) * 0.5, up: true, id: F0.length }; F0.push(s); myPropAdd(V, u, s);
    play('myStake', D.landT); Fx.dust({ x: s.x, y: s.y, dir: 1, n: 5, t0: D.landT, tones: MYF_DUST }); Fx.dust({ x: s.x, y: s.y, dir: -1, n: 5, t0: D.landT, tones: MYF_DUST });
    Fx.sparks({ x: s.x, y: s.y - 2, dx: 0, dy: -1, n: 8, speed: 90, t0: D.landT, life: 0.4, tones: ['#8a6c48', '#5a4430', '#c0a47c'] });
  }
}

// ---------------------------------------------------------------- the camera: Going back and The Pass are scenes
{
  const cc0 = ART.master.cineCam;
  ART.master.cineCam = function (V, a, t, c) {
    // the first sword he picks up in a fight: the camera follows him slowly over to it and stays close while he pulls it up
    if (Settings.motion !== 'reduced' && a.myFirst && a.myRun && a.myRun[0]) { const L = a.myRun[0], w = Math.min(smooth(clamp((t - (L.dash + 0.2)) / 1.2, 0, 1)), smooth(clamp((L.rel + 0.1 - t) / 0.35, 0, 1)));
      const sv = V.of(a.actor); if (w > 0 && sv) return { x: lerp(c.x, sv.x, w), y: lerp(c.y, a.actor.y - 30, w), z: lerp(c.z, 1.7, w) }; }
    if (Settings.motion === 'reduced' || !(a.move.back || a.move.pass)) return cc0 ? cc0.call(this, V, a, t, c) : null;
    const sv = V.of(a.actor); if (!sv) return null; const q = t - a.t0, end = a.t0 + (a.move.end || 0) + (a.blows.length ? a.blows[a.blows.length - 1].L - a.t0 : a.move.lead[a.move.lead.length - 1][0]);
    const go = (A, B, k) => ({ x: lerp(A.x, B.x, smooth(k)), y: lerp(A.y, B.y, smooth(k)), z: lerp(A.z, B.z, smooth(k)) });
    const him = z => ({ x: sv.x - 10, y: a.actor.y - 36, z }), face = { x: sv.x - 2, y: a.actor.y - 44, z: 2.7 }, all = { x: AW / 2, y: AH / 2, z: 1 };
    let r;
    if (a.move.back) {
      // (2026-12-16, the user: "so much cooler ... way more vfx and camera work, giving him cool anime vibes") a snap in on
      // him as he plants the wooden sword, a slow push while he talks, a creep in through the steps, a kick on every beat,
      // a whip out as the yard tears away, a snap in on him for the last line, and out
      const cuts = { x: sv.x + View.dirOf(a.actor) * 22, y: a.actor.y - 34, z: 2.2 };
      const hilt = z => ({ x: sv.x + View.dirOf(a.actor) * 8, y: a.actor.y - 16, z }), up = z => ({ x: sv.x + View.dirOf(a.actor) * 3, y: a.actor.y - 44, z });
      const fast = (A, B, k) => { const e = 1 - Math.pow(1 - clamp(k, 0, 1), 3); return { x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), z: lerp(A.z, B.z, e) }; };
      if (q < 0.22) r = fast(c, him(2.75), q / 0.22);
      else if (q < 0.7) r = go(him(2.75), him(2.35), (q - 0.22) / 0.48);
      else if (q < 2.4) r = him(2.35 + (q - 0.7) * 0.1);
      else if (q < 3.6) r = go(him(2.52), him(1.8), (q - 2.4) / 1.2);
      // (2026-12-16) the pick-up: the camera drifts down to the hilt of the sword standing in front of him and stays low
      // and close while his hand closes on it; on the pull it snaps up to him, holds, then draws back slowly so the yard
      // is seen tearing away all round him
      else if (q < 7.2) r = him(1.8 + (q - 3.6) * 0.05);
      else if (q < 7.7) r = go(him(1.98), hilt(2.7), (q - 7.2) / 0.5);
      else if (q < 8.45) r = hilt(2.7 + (q - 7.7) * 0.2);
      else if (q < 8.6) r = fast(hilt(2.85), up(2.5), (q - 8.45) / 0.15);
      else if (q < 8.95) r = up(2.5 - (q - 8.6) * 0.1);
      else if (q < 9.75) r = go(up(2.465), all, (q - 8.95) / 0.8);
      else if (q < 9.91) r = fast(all, face, (q - 9.75) / 0.16);
      else if (q < 10.3) r = Object.assign({}, face, { z: 2.7 + (q - 9.91) * 0.09 });
      else if (q < 10.42) r = fast(Object.assign({}, face, { z: 2.735 }), cuts, (q - 10.3) / 0.12);
      else if (q < 11.32) r = cuts;
      else if (q < 11.5) r = fast(cuts, all, (q - 11.32) / 0.18);
      else if (t < end - 0.45) r = all;
      else r = go(all, c, (t - (end - 0.45)) / 0.4);
      // a kick in on each beat: the plant, the three steps, the sword breaking, the pull, the snap in, the cuts opening, the click
      for (const [s0, amt] of [[0.22, 0.05], [4.1, 0.07], [5.0, 0.08], [5.9, 0.09], [6.62, 0.12], [8.45, 0.16], [9.91, 0.06], [11.15, 0.1], [12.3, 0.06]]) { const d = q - s0; if (d >= 0 && d < 0.6) r = Object.assign({}, r, { z: r.z * (1 + amt * Math.exp(-d * 8)) }); }
    } else {
      const C = a.t0 + a.move.cutAt;
      if (t < C - 3.8) r = go(c, all, (q - 0) / 0.8);
      else if (t < C - 0.5) r = go(all, him(1.6), (t - (C - 3.8)) / 3.3);
      else if (t < C) r = go(him(1.6), all, (t - (C - 0.5)) / 0.5);
      else if (t < end - 1.6) r = all;
      else r = go(all, c, (t - (end - 1.6)) / 1.2);
    }
    return { x: r.x, y: r.y, z: r.z };
  };
  // the stage darker round him while the horde comes (The Pass)
  const cd0 = ART.master.cineDark;
  ART.master.cineDark = function (V, a, t) {
    if (a.id === 'myGone' && a.blows[0]) { const P0 = a.t0 + a.move.passAt, B = a.blows[0].L; return t < P0 ? 0 : t < P0 + 0.1 ? (t - P0) / 0.1 * 0.45 : t < B ? 0.45 : Math.max(0, 0.45 - (t - B) * 1.5); }
    if (a.move.back) { const q = t - a.t0, L = a.blows[0] ? a.blows[0].L - a.t0 : 99;
      if (q >= 11.62 && q < L + 0.3) return q < 11.72 ? (q - 11.62) / 0.1 * 0.45 : q < L ? 0.45 : Math.max(0, 0.45 - (q - L) * 1.5);          // the wait for the click
      if (q >= 10.36 && q < 11.5) return q < 10.46 ? (q - 10.36) / 0.1 * 0.3 : q < 11.15 ? 0.3 : Math.max(0, 0.3 - (q - 11.15) * 0.9);          // the cuts in the air
      return q < 7.95 ? 0 : q < 8.1 ? (q - 7.95) / 0.15 * 0.55 : q < 8.45 ? 0.55 : Math.max(0, 0.55 - (q - 8.45) * 2.5); }
    if (a.move.pass) { const C = a.t0 + a.move.cutAt, q = t - a.t0; return q < 0.6 ? q / 0.6 * 0.35 : t < C + 0.2 ? 0.35 : Math.max(0, 0.35 - (t - C - 0.2) * 0.2); }
    return cd0 ? cd0.call(this, V, a, t) : 0;
  };
}

// ---------------------------------------------------------------- each move's effects
{
  const af0 = ART.master.actFx;
  ART.master.actFx = function (V, a, t, due, dir) {
    if (!(a.move.young || a.move.back)) return af0.call(this, V, a, t, due, dir);
    const v = V.of(a.actor); if (!v) return;
    const play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), u = a.actor, T0 = a.t0, m = a.move;
    const at = h => { const tv = V.of(h); return tv ? { x: tv.x, y: tv.y - 22 } : null; };
    // ---- Going back
    if (m.back) {
      if (due('myWorld', T0) && !u.mem.worldAt) myWorldOn(u, T0 + 2.4);
      // (2026-12-16) his three lines, the lines that rush in at the screen's edges, the gleam across the screen and the red
      // edge, drawn over everything (HeroFx.drawUI below)
      if (due('myBackUi', T0)) u.mem.backUi = {
        words: [[T0 + 0.75, T0 + 2.35, 'You want to know what it was like.'], [T0 + 4.3, T0 + 5.85, 'I was about your age.'], [T0 + 10.0, T0 + 11.3, 'Keep up.']],
        lines: [[T0 + 0.22, 0.7, 0.8], [T0 + 4.1, 0.5, 0.5], [T0 + 5.0, 0.5, 0.65], [T0 + 5.9, 0.5, 0.8], [T0 + 6.62, 0.7, 1], [T0 + 8.45, 1.0, 1.2], [T0 + 9.91, 0.4, 0.7], [T0 + 11.15, 0.6, 1], [T0 + 11.62, 0.35, 0.8], [(a.blows[0] ? a.blows[0].L : T0 + 12.3), 0.6, 1]],
        gleam: T0 + 8.45, red: T0 + 8.45, gust: (a.blows.length ? a.blows[a.blows.length - 1].L : T0 + 12.3) + 0.62 };
      // the plant: the wooden sword's tip set down in front of him, and the yard jumps
      if (due('myPlant', T0 + 0.24)) { const P = T0 + 0.24; play('myShock', P, { k: 0.6 }); V.shake = { t0: P, amp: 2.5, dir: 0, len: 0.3 };
        Fx.ring({ x: v.x + dir * 10, y: v.y, t0: P, r0: 4, r1: 70, ry: 0.28, life: 0.5, tones: MYF_ASH.slice(0, 3) });
        Fx.dust({ x: v.x + dir * 10, y: v.y, dir: 1, n: 6, t0: P, tones: MYF_DUST }); Fx.dust({ x: v.x + dir * 10, y: v.y, dir: -1, n: 6, t0: P, tones: MYF_DUST }); }
      // the ash coming up off him, stronger with every step, until the yard goes
      if (due('myAura', T0 + 2.4)) Fx.kind('myAura', { u, t0: T0 + 2.4, steps: [T0 + 4.1, T0 + 5.0, T0 + 5.9], end: T0 + 6.62, life: 4.6 });
      // the quiet after the wooden sword breaks: the ash stops where it is and hangs in the air until the pull
      if (due('myStill', T0 + 6.62)) Fx.kind('myStill', { u, t0: T0 + 6.62, pull: T0 + 8.45, life: 2.4 });
      [4.1, 5.0, 5.9].forEach((s0, k) => { if (!due('myStepRing' + k, T0 + s0)) return; const P = T0 + s0;
        Fx.ring({ x: v.x, y: v.y, t0: P, r0: 6, r1: 60 + k * 30, ry: 0.28, life: 0.55, tones: MYF_ASH.slice(0, 3) });
        V.shake = { t0: P, amp: 1.6 + k, dir: 0, len: 0.25 }; play('myShock', P, { k: 0.4 + k * 0.2 }); });
      if (due('mySnapX', T0 + 6.62)) { V.shake = { t0: T0 + 6.62, amp: 3.5, dir: 0, len: 0.35 }; play('myShock', T0 + 6.62, { k: 0.9 }); }
      // the sword comes up out of the ground: the yard tears away in one blast
      if (due('myLiftX', T0 + 8.45)) { const P = T0 + 8.45; play('myShock', P, { k: 1.25 });
        Fx.ring({ x: v.x, y: v.y, t0: P, r0: 10, r1: 300, ry: 0.3, life: 0.8, tones: MYF_ASH.slice(0, 3) });
        Fx.ring({ x: v.x, y: v.y, t0: P + 0.08, r0: 10, r1: 200, ry: 0.3, life: 0.7, tones: ['#f8b060', '#e07040', '#8a3a20'] });
        Fx.sparks({ x: v.x, y: v.y - 20, dx: 0, dy: -1, n: 36, speed: 220, t0: P, life: 0.9, tones: ['#ffe0b0', '#f08a3a', ...MYF_ASH.slice(0, 2)] });
        for (const d2 of [-1, 1]) Fx.dust({ x: v.x + d2 * 14, y: v.y, dir: d2, n: 12, t0: P, tones: MYF_DUST });
        V.shake = { t0: P, amp: 5, dir: 0, len: 0.6 }; V.lights.push({ x: v.x, y: v.y - 30, r: 220, col: [255, 236, 210], a: 0.5, t0: P, life: 0.35 }); }
      if (due('mySnapIn', T0 + 9.75)) play('myWhip', T0 + 9.75);
      // the draw's stroke down to his side: an arc, the dirt flicked off the blade
      if (due('myFlickD', T0 + 8.78)) { const P = T0 + 8.78; play('myWhip', P - 0.06);
        Fx.slash({ x: v.x + dir * 6, y: v.y - 30, dir, r: 30, w: 3, a0: 85, a1: -70, t0: P - 0.08, life: 0.26, tones: MYF_STEEL.slice(0, 3) });
        Fx.sparks({ x: v.x + dir * 16, y: v.y - 12, dx: dir, dy: 0.4, n: 12, speed: 150, t0: P, life: 0.5, tones: MYF_DUST.concat(['#6a5038']) }); }
      // six cuts at the air; each stays hanging where it was made, and all of them open on the flick
      if (due('myAirCuts', T0 + 10.46)) for (let i = 0; i < 6; i++) { const T = T0 + 10.46 + i * 0.1;
        Fx.kind('myAirCut', { x: v.x + dir * (16 + 26 * hash2(i, 1, 940)), y: v.y - 14 - 34 * hash2(i, 2, 941), ang: (hash2(i, 3, 942) - 0.5) * 2.6, len: 16 + 12 * hash2(i, 4, 943), open: T0 + 11.15, t0: T - 0.03, life: T0 + 11.5 - T, seed: 944 + i });
        play('myAir', T - 0.03); }
      if (due('myAirOpen', T0 + 11.15)) { const P = T0 + 11.15; play('myShock', P, { k: 0.8 }); play('myOpenAll', P);
        V.shake = { t0: P, amp: 3, dir: 0, len: 0.3 }; Fx.ring({ x: v.x + dir * 28, y: v.y - 30, t0: P, r0: 6, r1: 60, life: 0.4, tones: MYF_STEEL.slice(0, 3) });
        V.lights.push({ x: v.x + dir * 28, y: v.y - 30, r: 90, col: [240, 244, 255], a: 0.4, t0: P, life: 0.25 }); }
      // gone: where he stood, the shape of him in ash; a line along the floor where he went; behind them, the sheath
      if (due('myBlink', T0 + 11.62) && a.blows[0]) { const P = T0 + 11.62, B = a.blows[0], far = V.of(a.target);
        play('myWhip', P - 0.02); Fx.dust({ x: v.x, y: v.y, dir: -dir, n: 10, t0: P, tones: MYF_DUST });
        Fx.kind('myShed', { x: v.x, y: v.y, pose: 'yFlick3', d: dir, hold: 0.12, t0: P - 0.01, life: 0.9 });
        if (far) Fx.kind('myIai', { x0: v.x, x1: far.x + dir * 70, y: v.y - 24, click: B.L, t0: P, life: B.L - P + 0.4 }); }
      if (a.blows[0] && due('myShhB', a.blows[0].L - 0.42)) play('mySheath', a.blows[0].L - 0.42);
      if (a.blows[0] && due('myClickBk', a.blows[0].L)) { const L = a.blows[0].L; play('myClick', L - 0.01); V.impact = { t0: L, x: v.x, y: v.y - 24 }; }
      a.blows.forEach((b, i) => { if (!due('myBk' + i, b.L)) return; const P = at(b.tgt); if (!P) return;
        Fx.kind('myStrike', { x: P.x, y: P.y, ang: (i % 2 ? 0.5 : -0.5) * dir, len: 30, big: true, t0: b.L, life: 0.45, seed: 950 + i });
        Fx.sparks({ x: P.x, y: P.y, dx: -dir, dy: -0.2, n: 10, speed: 150, t0: b.L, life: 0.34, tones: MYF_STEEL.slice(0, 3) }); });
      // and back where he started, as if he never left
      { const B = a.blows[a.blows.length - 1]; if (B && due('myBlinkHome', B.L + 0.6)) { const P = B.L + 0.6; play('myWhip', P); Fx.dust({ x: v.x, y: v.y, dir, n: 8, t0: P, tones: MYF_DUST }); }
        if (B && due('myGustS', B.L + 0.62)) play('myGust', B.L + 0.62); }
      if (due('myLook', T0 + 1.4)) { Fx.kind('myGlint', { u, dx: 8, dy: 46, r: 5, t0: T0 + 1.4, life: 0.5 }); play('mtGlint', T0 + 1.4); }
      if (due('myDrain', T0 + 2.4)) { play('myDrain', T0 + 2.4); for (const k of [0, 1, 2, 3]) play('myDrum', T0 + 2.9 + k * 0.9); }
      [4.1, 5.0, 5.9].forEach((s, k) => { if (!due('myAge' + k, T0 + s)) return;
        Fx.sparks({ x: v.x, y: v.y - 40, dx: 0, dy: 1, n: 10 + k * 4, speed: 30, t0: T0 + s - 0.05, life: 0.8, tones: MYF_ASH.slice(0, 3) });
        Fx.dust({ x: v.x, y: v.y, dir: -dir, n: 4, t0: T0 + s, tones: MYF_DUST });
        if (typeof FX_KINDS.mtGash === 'function') Fx.kind('mtGash', { x: v.x + dir * 4, y: v.y + 1, d: dir, len: 14 + k * 8, t0: T0 + s, life: 3, seed: 730 + k });
        play('myStep', T0 + s);
        // (2026-12-16) the older him stays where he stood, and goes to ash
        Fx.kind('myShed', { x: v.x, y: v.y, pose: ['yLook0', 'ySt1', 'ySt2'][k], d: dir, hold: 0.5, t0: T0 + s - 0.02, life: 1.9 }); });
      // the pass breaking in on the drum beats
      [2.9, 3.8, 4.7, 5.6].forEach((s, k) => { if (due('myFl' + k, T0 + s)) play('myFlash', T0 + s, { gain: 0.6 + k * 0.15 }); });
      // the wooden sword splits: the two halves fall from his hand
      if (due('mySnap', T0 + 6.6)) {
        play('mySnap', T0 + 6.62); V.impact = { t0: T0 + 6.62, x: v.x + dir * 4, y: v.y - 22 };
        for (const s2 of [-1, 1]) { const x0 = v.x + dir * 4, y0 = v.y - 22, t0 = T0 + 6.62; Fx.kind('myProp', { what: 'half', t0, life: 1.4, at: tt => { const k = Math.min(1, (tt - t0) / 0.5); return { x: x0 + s2 * 6 * k, y: Math.min(v.y - 1, y0 + 200 * k * k * 0.5 - 10 * k), ang: 1.4 + s2 * k * 2.2 }; } }); }
        Fx.sparks({ x: v.x + dir * 4, y: v.y - 22, dx: 0, dy: -1, n: 10, speed: 80, t0: T0 + 6.62, tones: ['#e8c088', '#c4925a', '#8a6034'], life: 0.5 });
      }
      // a sword stuck in the ground beside him, where a dead soldier left it; he pulls it up out of the ground
      // (2026-12-16) a soldier's sword, standing in the ground in front of him: the past showing through, it flickers
      // there and gone like the old film, then stays; a glint along it and a hum as the camera finds it
      if (due('myStuck', T0 + 6.95)) {
        const sx = v.x + dir * 8, gy = v.y, P0 = T0 + 8.45;
        Fx.kind('myProp', { what: 'stuck', d: dir, gy, t0: T0 + 6.95, life: P0 + 0.12 - T0 - 6.95, at: tt => {
          const f = tt - T0 - 6.95; if (f < 0.5 && [0.06, 0.16, 0.22, 0.34].findIndex(z => f < z) % 2 === 0) return null;
          const k = clamp((tt - P0) / 0.1, 0, 1); return { x: sx, y: gy - 19 - 14 * k, ang: -Math.PI / 2 + dir * 0.06 }; } });
        play('myFlash', T0 + 6.95, { gain: 0.4 }); play('myFlash', T0 + 7.17, { gain: 0.5 });
      }
      if (due('myHumS', T0 + 7.3)) { play('myHum', T0 + 7.3); Fx.kind('myGlint', { x: v.x + dir * 8, y: v.y - 15, r: 6, t0: T0 + 7.55, life: 0.45 }); }
      // the hand closes on the hilt: everything else goes dark, two heartbeats
      if (due('myGripS', T0 + 8.0)) { play('myPulse', T0 + 8.0); play('myPulse', T0 + 8.28); }
      // the pull: one stroke up out of the earth, a streak where the blade went, clods thrown up, the yard goes
      if (due('myPull', T0 + 8.45)) { const P = T0 + 8.45; play('myDraw', P - 0.04); V.impact = { t0: P, x: v.x + dir * 8, y: v.y - 20 };
        Fx.kind('myRise', { x: v.x + dir * 8, y0: v.y, y1: v.y - 70, t0: P, life: 0.5 });
        Fx.kind('myGlint', { u, dx: 6, dy: 50, r: 10, t0: P + 0.12, life: 0.5 });
        Fx.sparks({ x: v.x + dir * 8, y: v.y - 2, dx: 0, dy: -1, n: 18, speed: 170, t0: P, life: 0.7, tones: MYF_DUST.concat(['#6a5038']) });
        Fx.dust({ x: v.x + dir * 8, y: v.y, dir: 1, n: 8, t0: P, tones: MYF_DUST }); Fx.dust({ x: v.x + dir * 8, y: v.y, dir: -1, n: 8, t0: P, tones: MYF_DUST }); }
      if (due('myLift', T0 + 8.45)) { play('myHorn', T0 + 8.75); play('myLift', T0 + 8.45); play('myBurn', T0 + 8.45); V.shake = { t0: T0 + 8.45, amp: 2.4, dir: 0, len: 0.4 }; Fx.ring({ x: v.x, y: v.y, t0: T0 + 8.45, r0: 6, r1: 90, ry: 0.3, life: 0.6, tones: MYF_ASH.slice(0, 3) }); }
      if (due('myClickB', T0 + 9.85)) play('myClick', T0 + 9.85);
      if (due('myEye', T0 + 10.0)) { Fx.kind('myGlint', { u, dx: 2, dy: 45, r: 9, t0: T0 + 10.0, life: 0.45 }); play('myGlintS', T0 + 10.0); }
      return;
    }
    // ---- his moves: a glint before every cut (the one tell), the cut itself in steel, sparks off the edge
    a.blows.forEach((b, i) => {
      const G = b.L - 0.32, cut = b.def.cut;
      if (cut !== 'yArrow' && cut !== 'yFive' && cut !== 'yKnock' && cut !== 'ySpear' && cut !== 'ySword' && due('myG' + i, G)) { Fx.kind('myGlint', { u, dx: 12, dy: 30, r: 6, t0: G, life: 0.3 }); play('myGlintS', G); }
      if (!due('myL' + i, b.L)) return;
      const P = at(b.tgt || a.target); if (!P) return;
      if (cut === 'ySlash' || cut === 'yDraw') {
        const hi = i % 2 === 0; Fx.slash({ x: P.x, y: P.y + (hi ? -4 : 6), dir, r: 26, w: 3, a0: hi ? 60 : -50, a1: hi ? -40 : 50, t0: b.L, life: 0.18, tones: MYF_STEEL.slice(0, 3) });
        Fx.sparks({ x: P.x, y: P.y, dx: -dir, dy: -0.3, n: 6, speed: 120, t0: b.L, life: 0.3, tones: MYF_STEEL.slice(0, 3) });
        if (typeof FX_KINDS.mtPress === 'function') Fx.kind('mtPress', { x: P.x, y: P.y + 2, d: -dir, len: 50, t0: b.L, life: 0.4, seed: 740 + i });
        const steps = a.id === 'mySteps', last = steps && i === a.blows.length - 1;
        Fx.kind('myStrike', { x: P.x, y: P.y + (hi ? -3 : 5), ang: (hi ? 0.55 : -0.5) * -dir + (steps ? (hash2(i, 1, 808) - 0.5) * 1.2 : 0), len: steps ? 20 : 26, keep: steps ? 1.6 : 0, t0: b.L, life: steps ? 2 : 0.4, seed: 810 + i });
        // Ten Steps' last: a cross over all of them, and a frame of negative
        if (last) { Fx.kind('myStrike', { x: P.x, y: P.y, ang: 0.8, len: 44, big: true, t0: b.L, life: 0.5, seed: 830 }); Fx.kind('myStrike', { x: P.x, y: P.y, ang: -0.8, len: 44, big: true, t0: b.L + 0.05, life: 0.5, seed: 831 });
          V.impact = { t0: b.L, x: P.x, y: P.y }; V.shake = { t0: b.L, amp: 3, dir: -dir, len: 0.3 }; }
      }
      if (cut === 'yBash') { V.impact = { t0: b.L, x: P.x, y: P.y }; Fx.kind('myStrike', { x: P.x, y: P.y, ang: 0, len: 0, big: true, t0: b.L, life: 0.2, seed: 840 }); Fx.ring({ x: P.x, y: P.y, t0: b.L, r0: 4, r1: 34, ry: 1, life: 0.3, tones: MYF_ASH.slice(0, 3) }); Fx.dust({ x: P.x, y: P.y + 22, dir: -dir, n: 8, t0: b.L, tones: MYF_DUST }); V.shake = { t0: b.L, amp: 2.4, dir: -dir, len: 0.2 }; }
      if (cut === 'yKnock') { Fx.dust({ x: P.x, y: P.y + 22, dir: -dir, n: 6, t0: b.L, tones: MYF_DUST }); }
      if (cut === 'ySword') { Fx.sparks({ x: P.x, y: P.y, dx: -dir, dy: -0.2, n: 10, speed: 150, t0: b.L, life: 0.32, tones: MYF_STEEL.slice(0, 3) }); Fx.kind('myStrike', { x: P.x, y: P.y, ang: 0, len: 0, t0: b.L, life: 0.2, seed: 880 + i }); }
      if (cut === 'ySpear') { Fx.sparks({ x: P.x, y: P.y, dx: -dir, dy: 0, n: 8, speed: 140, t0: b.L, life: 0.3, tones: ['#c4925a', '#8a6034', MYF_STEEL[1]] }); }
      if (cut === 'yOpen') { Fx.kind('myStrike', { x: P.x, y: P.y, ang: -0.35 * dir, len: 30, big: true, t0: b.L, life: 0.45, seed: 850 }); Fx.slash({ x: P.x, y: P.y, dir: -dir, r: 34, w: 4, a0: 40, a1: -30, t0: b.L, life: 0.22, tones: MYF_STEEL.slice(0, 3) }); Fx.sparks({ x: P.x, y: P.y, dx: dir, dy: -0.2, n: 12, speed: 160, t0: b.L, life: 0.36, tones: MYF_STEEL.slice(0, 3) }); V.lights.push({ x: P.x, y: P.y, r: 60, col: [240, 244, 255], a: 0.4, t0: b.L, life: 0.2 }); }
      if (cut === 'yFive') Fx.kind('myStrike', { x: P.x, y: P.y, ang: 0.6 * -dir, len: 24, t0: b.L, life: 0.4, seed: 860 + i });
      if (cut === 'yFive') Fx.slash({ x: P.x, y: P.y, dir, r: 26, w: 3, a0: 70, a1: -40, t0: b.L, life: 0.2, tones: ['#fff4e0', '#e8c890', '#8a6a40'] });
      if (cut === 'yArrow') Fx.dust({ x: P.x, y: P.y + 22, dir: dir, n: 3, t0: b.L, tones: MYF_DUST });
    });
    // The Click (2026-12-16): standing in front of them. A blink of steel you could miss (a thin arc, a hiss), a hair line
    // left on them; the sheath slides home and clicks, and the cut opens
    if (a.id === 'myGone' && a.blows[0]) {
      const B = a.blows[0], P0 = T0 + m.passAt, tv = V.of(a.target);
      if (tv && due('myBlink', P0)) { play('myGlintS', P0); Fx.slash({ x: tv.x, y: tv.y - 26, dir, r: 22, w: 1, a0: 50, a1: -40, t0: P0, life: 0.08, tones: MYF_STEEL.slice(0, 2) });
        Fx.kind('myHair', { x: tv.x, y: tv.y - 24, len: 14, ang: -0.35 * dir, t0: P0 + 0.02, open: B.L, life: B.L - P0 + 0.4, seed: 751 }); }
      if (due('myShh', B.L - 0.5)) play('mySheath', B.L - 0.5);
    }
    // The Point: the air off the point, a thin line of it running from his blade to them as the thrust stops
    if (a.id === 'myPoint' && a.blows[0]) {
      const B = a.blows[0], tv = V.of(a.target);
      if (due('myPtGl', B.L - 0.5)) { Fx.kind('myGlint', { u, dx: 26, dy: 34, r: 6, t0: B.L - 0.5, life: 0.35 }); play('myGlintS', B.L - 0.5); }
      if (tv && due('myPtAir', B.L - 0.05)) Fx.kind('myPointAir', { x0: v.x + dir * 30, x1: tv.x, y0: v.y - 34, y1: tv.y - 26, t0: B.L - 0.05, life: 0.4 });
    }
    // (2026-12-16) Thrown Sword and Swords in the Ground: to a sword standing in the ground, ripped out, thrown; where it
    // comes down it stands in the ground again
    if (m.pulls && a.blows.length) myPulls(V, a, t, due, play, u, v, dir);
    // Under the Arrows: the volley goes up from the far side; an arrow for each of them, its shadow on the floor first; and
    // many more coming down all round
    if (a.id === 'myArrows' && a.blows.length) {
      if (due('myVolley', T0 + m.signalAt)) {
        play('myVolley', T0 + m.signalAt);
        { const hv = a.blows.map(b => V.of(b.tgt)).filter(Boolean), xe = hv.length ? hv.reduce((n, h) => n + h.x, 0) / hv.length : v.x + dir * 200;
          Fx.kind('myVolleyArc', { xs: v.x - dir * 90, xe, n: 46, rise: m.arrowAt - m.signalAt - 0.2, t0: T0 + m.signalAt, life: m.arrowAt - m.signalAt + 0.4 }); }
        for (const b of a.blows) if (b.def.cut === 'yArrow') { const tv = V.of(b.tgt); if (tv) Fx.kind('myArrow', { x: tv.x, y: tv.y + 1, h: 30, L: b.L, sx: tv.x + 3, sy: tv.y - 18, d: -dir, cue: true, stick: false, t0: T0, life: b.L - T0 + 0.1 }); }
        const last = a.blows[a.blows.length - 1].L;
        for (let i = 0; i < 26; i++) { const L = T0 + m.arrowAt - 0.2 + hash2(i, 1, 760) * (last - T0 - m.arrowAt + 0.4), x = Math.round(40 + hash2(i, 2, 761) * 560), y = Math.round(292 + hash2(i, 3, 762) * 50);
          Fx.kind('myArrow', { x, y, h: 0, L, sx: x, sy: y, d: -dir, cue: false, stick: true, t0: T0, life: last - T0 + 2 }); }
      }
      for (const b of a.blows) if (b.def.cut === 'yArrow' && due('myAr' + b.i, b.L - 0.3)) play('myArrow', b.L - 0.3);
    }
    // The Five at the Pass: they step out of the smoke, one in front of each of them
    if (a.id === 'myFive' && due('myFiveIn', T0 + m.appearAt)) {
      play('myHorn', T0 + m.appearAt);
      for (const b of a.blows) { const tv = V.of(b.tgt); if (!tv) continue;
        const x = tv.x - dir * 30, t0 = T0 + m.appearAt + b.i * 0.12;
        Fx.kind('myComrade', { kind: b.tgt.kind, x, y: tv.y, L: b.L, stance: ['yReady', 'yCrouch', 'yHome', 'ySlashLoad', 'yReady'][b.i % 5], t0, life: b.L - t0 + 0.9 });
        Fx.kind('mtSteam', { x, y: tv.y - 20, n: 10, r: 22, up: 10, s: 4, t0, life: 0.9, seed: 770 + b.i, a: 0.6 });
        Fx.kind('myGlint', { x: x + dir * 6, y: tv.y - 40, r: 6, t0: a.blows[0].L - 0.36, life: 0.32 }); }
      play('myGlintS', a.blows[0].L - 0.36);
    }
    // The Pass: drums, the horde coming down, the one cut, the line across everything; then her, far up the road
    if (m.pass && a.blows.length) {
      const C = T0 + m.cutAt, last = a.blows[a.blows.length - 1].L;
      if (due('myHordeIn', T0 + 0.4)) { play('myHorn', T0 + 0.5); Fx.kind('myHorde', { x0: 560, t0: T0 + 0.4, cut: C, life: last - T0 + 2.4 }); for (let k = 0; k < 8; k++) play('myDrum', T0 + 1.0 + k * 0.55); }
      if (due('myPassStep', C - 0.12)) { play('myWhip', C - 0.12); Fx.dust({ x: v.x, y: v.y, dir: -dir, n: 12, t0: C - 0.12, tones: MYF_DUST }); }
      if (due('myPassCut', C)) { play('myPassCut', C); const ys = a.blows.map(b => (V.of(b.tgt) || v).y - 22);
        Fx.kind('myPassCut', { x0: AW + 10, x1: -10, y0: Math.min(...ys) - 30, y1: Math.max(...ys) + 4, sweep: last - C + 0.1, t0: C, life: last - C + 1.6 });
        V.shake = { t0: C, amp: 3, dir: 0, len: 0.5 }; V.impact = { t0: C, x: v.x, y: v.y - 24 }; V.lights.push({ x: AW / 2, y: 240, r: 300, col: [255, 244, 224], a: 0.4, t0: C, life: 0.25 }); }
      if (due('myGirlIn', last + 0.9)) Fx.kind('myGirl', { x: 358, y: 176, t0: last + 0.9, life: 3.0 });
      if (due('myEnd', last + 3.6) && u.mem.worldAt) { u.mem.worldAt.end = last + 3.6; play('myDrain', last + 3.6); }
    }
  };
}

// ---------------------------------------------------------------- over the screen (in screen pixels, over the stage):
// the black bars of a film for his two scenes; the old film's flicker, scratches and specks while the yard goes brown;
// a white frame as each flash of the pass breaks in; the ash blown across when the yard burns away
{
  const ui0 = typeof HeroFx !== 'undefined' && HeroFx.drawUI;
  if (ui0) HeroFx.drawUI = function (t) {
    const r = ui0.apply(this, arguments);
    if (App.screen !== 'fight' || !View.F || typeof UI === 'undefined' || !UI.g) return r;
    const g = UI.g, F = View.F, a = F.act || F.lastAct, S = myWorldOf(View);
    g.save();
    // the bars
    if (a && a.move && (a.move.back || a.move.pass) && a.actor && a.actor.kind === 'master') {
      const end = a.t0 + (a.move.end || 0) + (a.blows.length ? a.blows[a.blows.length - 1].L - a.t0 : a.move.lead[a.move.lead.length - 1][0]);
      const k = Math.min(smooth(clamp((t - a.t0) / 0.5, 0, 1)), smooth(clamp((end - t) / 0.5, 0, 1))), h = Math.round(26 * k);
      if (h > 0) { g.fillStyle = '#050304'; g.fillRect(0, 0, AW, h); g.fillRect(0, AH - h, AW, h); }
      const B = a.move.back && a.actor.mem.backUi;
      if (B) {
        // lines rushing in from the screen's edges toward him (he is at the middle of the screen in those shots)
        for (const [s0, len, pw] of B.lines) { const d = t - s0; if (d < 0 || d >= len) continue; const k = 1 - d / len, fr = Math.floor(t * 24);
          for (let i = 0; i < Math.round(70 * pw); i++) { const ang = hash2(i, fr, 910) * Math.PI * 2, r0 = 150 + 120 * hash2(i, fr + 1, 911) * (1 - 0.4 * pw), r1 = 420, cx = AW / 2, cy = AH / 2;
            g.globalAlpha = myQ(k * (0.35 + 0.5 * hash2(i, 2, 912))); g.fillStyle = i % 4 ? '#f6ead0' : '#ffffff';
            const L = Math.round((r1 - r0)), ca = Math.cos(ang), sa = Math.sin(ang);
            for (let j = 0; j < L; j += 2) { const w = 1 + Math.floor((2 + 2 * pw) * j / L); g.fillRect(Math.round(cx + ca * (r0 + j)), Math.round(cy + sa * (r0 + j)), w, w); } } }
        // the gleam: one bright line straight across the screen as the sword comes up, opening and closing
        { const d = t - B.gleam; if (d >= 0 && d < 0.45) { const k = d < 0.06 ? d / 0.06 : 1 - (d - 0.06) / 0.39, y = Math.round(AH / 2 + 2), hh = Math.max(1, Math.round(5 * k));
          g.globalAlpha = myQ(k * 0.5); g.fillStyle = '#fff6e6'; g.fillRect(0, y - hh * 3, AW, hh * 6); g.globalAlpha = myQ(k); g.fillStyle = '#ffffff'; g.fillRect(0, y - (hh >> 1), AW, hh); } }
        // the red at the screen's edges, the old war's sky coming in
        { const d = t - B.red; if (d >= 0 && d < 1.6) { const k = d < 0.1 ? d / 0.1 : 1 - (d - 0.1) / 1.5;
          const G = g.createRadialGradient(AW / 2, AH / 2, AH * 0.35, AW / 2, AH / 2, AW * 0.62); G.addColorStop(0, 'rgba(176,40,24,0)'); G.addColorStop(0.6, 'rgba(176,40,24,0.35)'); G.addColorStop(1, 'rgba(120,16,8,0.8)');
          g.globalAlpha = k; g.fillStyle = G; g.fillRect(0, 0, AW, AH); } }
        // a gust as the scene lets go: streaks across the whole screen
        { const d = t - B.gust; if (d >= 0 && d < 0.5) { const dd = View.dirOf(a.actor);
          for (let i = 0; i < 90; i++) { const sp = 900 + 500 * hash2(i, 1, 920), x0 = hash2(i, 2, 921) * AW, y = Math.round(hash2(i, 3, 922) * AH), x = Math.round(dd > 0 ? (x0 + d * sp) % (AW + 80) - 40 : AW + 40 - (x0 + d * sp) % (AW + 80)), L = 12 + Math.round(30 * hash2(i, 4, 923));
            g.globalAlpha = myQ((1 - d / 0.5) * 0.6); g.fillStyle = i % 3 ? '#f6ead0' : MYF_ASH[1]; g.fillRect(dd > 0 ? x - L : x, y, L, 1); } } }
        // his words, in the bar under the picture, a letter at a time
        g.globalAlpha = 1;
        for (const [s0, s1, w] of B.words) { if (t < s0 || t >= s1 || h < 20) continue; const n = Math.min(w.length, Math.floor((t - s0) * 34) + 1), W2 = uiTextW(w, { font: 'M' });
          g.globalAlpha = Math.min(1, (s1 - t) / 0.2); uiText(w.slice(0, n), Math.round(AW / 2 - W2 / 2), AH - 19, { font: 'M', color: '#f4e6cc' }); }
        g.globalAlpha = 1;
      }
    }
    if (S) {
      const W = S.W;
      // the old film
      if (t >= W.drain - 0.1 && t < W.lift + 0.5) {
        const fade = Math.min(clamp((t - W.drain + 0.1) / 0.6, 0, 1), clamp((W.lift + 0.5 - t) / 0.5, 0, 1)), fr = Math.floor(t * 12);
        g.globalAlpha = fade * (0.04 + 0.05 * hash2(fr, 1, 780)); g.fillStyle = hash2(fr, 2, 781) < 0.5 ? '#000000' : '#fff4dc'; g.fillRect(0, 0, AW, AH);
        for (let i = 0; i < 3; i++) if (hash2(fr, 10 + i, 782) < 0.55) { const x = Math.round(hash2(fr, 20 + i, 783) * AW), y0 = Math.round(hash2(fr, 30 + i, 784) * AH * 0.5), L = Math.round(AH * (0.3 + 0.7 * hash2(fr, 40 + i, 785)));
          g.globalAlpha = fade * 0.35; g.fillStyle = '#f6ead0'; g.fillRect(x, y0, 1, L); }
        for (let i = 0; i < 14; i++) { g.globalAlpha = fade * 0.5; g.fillStyle = i % 3 ? '#1a120a' : '#f6ead0'; g.fillRect(Math.round(hash2(fr, 50 + i, 786) * AW), Math.round(hash2(fr, 70 + i, 787) * AH), 1 + (i % 4 === 0 ? 1 : 0), 1); }
      }
      // a white frame as the pass breaks in
      if (W.flash) for (const [f] of W.flash) if (t >= f && t < f + 0.035) { g.globalAlpha = 0.45; g.fillStyle = '#fff6e6'; g.fillRect(0, 0, AW, AH); }
      // the ash blown across as the yard burns away (from his side toward them)
      const q = t - W.lift;
      if (q >= 0 && q < 1.6) { const d = View.dirOf(S.u);
        for (let i = 0; i < 160; i++) { const sp = 260 + 260 * hash2(i, 1, 790), y = Math.round(hash2(i, 2, 791) * AH), x0 = hash2(i, 3, 792) * AW * 1.4, x = Math.round(d < 0 ? AW + 60 - ((x0 + q * sp) % (AW * 1.4)) : ((x0 + q * sp) % (AW * 1.4)) - 60), L = 2 + Math.round(6 * hash2(i, 4, 793));
          g.globalAlpha = myQ((1 - q / 1.6) * (0.3 + 0.6 * hash2(i, 5, 794))); g.fillStyle = i % 5 === 0 ? '#f08a3a' : MYF_ASH[i % 4]; g.fillRect(x, y + Math.round(Math.sin(q * 5 + i) * 3), L, 1); } }
    }
    g.restore();
    return r;
  };
}

// Relentless: a sharp breath when he takes the extra turn; a whole move blocked clean: he steps back to reset
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e); if (!String(e.type).startsWith('my')) return r;
    const u = e.unit, T = e.t; if (!u) return r;
    const v = this.of(u);
    if (e.type === 'myRelent' && v) { Fx.kind('myGlint', { u, dx: 12, dy: 30, r: 8, t0: T + 0.05, life: 0.35 }); Sfx.play('myRelentS', 0.05); }
    if (e.type === 'myReset' && v) { Fx.dust({ x: v.x, y: v.y, dir: this.dirOf(u), n: e.big ? 12 : 6, t0: T + 0.1, tones: MYF_DUST }); if (e.big) this.num(u, null, 0, 'OFF BALANCE', 'perfect', T + 0.2); }
    return r;
  };
}

Object.assign(SOUNDS, {
  // steel: a thin fast swish and a bright slice; the sheath sliding shut, the click; the draw's ring
  myCut(S, t) { S.swish(t - 0.03, { dur: 0.1, f0: 1400, fp: 4200, f1: 2600, q: 1.1, gain: 0.16, peak: 0.7 }); S.burst(t, { dur: 0.02, f: 3200, q: 2.4, gain: 0.34 }); S.thump(t, { f0: 200, f1: 70, dur: 0.08, gain: 0.32 }); },
  myGlintS(S, t) { S.tone(t, 0.18, { type: 'sine', f0: 3520, f1: 3480, gain: 0.025, attack: 0.005 }); },
  mySheath(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 2600, f1: 4200, q: 2.2, gain: 0.12, attack: 0.03 }); },
  myClick(S, t) { S.burst(t, { dur: 0.012, f: 3600, q: 4, gain: 0.5 }); S.burst(t + 0.004, { dur: 0.02, f: 1300, q: 5, gain: 0.32 }); S.thump(t, { f0: 260, f1: 120, dur: 0.06, gain: 0.3 }); },
  myDraw(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 2200, f1: 5200, q: 2, gain: 0.14, attack: 0.02 }); S.ring(t + 0.26, { f: 1760, dur: 1.4, gain: 0.05, parts: [1, 2.76, 5.4] }); },
  myWhip(S, t) { S.swish(t, { dur: 0.16, f0: 600, fp: 2600, f1: 900, q: 0.9, gain: 0.2, peak: 0.4 }); },
  myRelentS(S, t) { S.noise(t, 0.12, { filter: 'bandpass', f0: 900, f1: 1800, q: 1.4, gain: 0.18, attack: 0.01 }); },
  // the past coming: a long low drain, far war drums, a horn
  myDrain(S, t) { S.burst(t, { dur: 2.0, f: 1200, f1: 120, type: 'lowpass', gain: 0.18 }); S.thump(t, { f0: 60, f1: 24, dur: 1.6, gain: 0.3 }); S.ring(t, { f: 147, dur: 2.6, gain: 0.06, parts: [1, 1.5, 2.02] }); },
  myDrum(S, t) { S.thump(t, { f0: 90, f1: 40, dur: 0.4, gain: 0.34 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 600, f1: 200, gain: 0.08, attack: 0.002 }); },
  myHorn(S, t) { S.tone(t, 1.6, { type: 'sawtooth', f0: 147, f1: 145, gain: 0.05, attack: 0.25 }); S.tone(t, 1.6, { type: 'triangle', f0: 220, f1: 218, gain: 0.04, attack: 0.3 }); S.noise(t, 1.4, { filter: 'bandpass', f0: 500, f1: 400, q: 2, gain: 0.04, attack: 0.3 }); },
  myLift(S, t) { S.thump(t, { f0: 70, f1: 24, dur: 0.8, gain: 0.6 }); S.noise(t, 1.2, { filter: 'lowpass', f0: 2600, f1: 200, gain: 0.28, attack: 0.004 }); },
  myStep(S, t) { S.thump(t, { f0: 120, f1: 50, dur: 0.12, gain: 0.34 }); S.noise(t, 0.4, { filter: 'highpass', f0: 4000, f1: 2000, gain: 0.04, attack: 0.05 }); },
  mySnap(S, t) { S.burst(t, { dur: 0.03, f: 1800, q: 2, gain: 0.5 }); S.burst(t + 0.01, { dur: 0.05, f: 700, q: 3, gain: 0.3 }); S.noise(t, 0.1, { filter: 'highpass', f0: 2000, f1: 1200, gain: 0.2, attack: 0.002 }); },
  myPull(S, t) { S.noise(t, 0.2, { filter: 'lowpass', f0: 900, f1: 300, gain: 0.2, attack: 0.01 }); S.thump(t + 0.1, { f0: 160, f1: 80, dur: 0.08, gain: 0.2 }); },
  myThrow(S, t) { S.swish(t, { dur: 0.3, f0: 400, fp: 1600, f1: 700, q: 0.8, gain: 0.2, peak: 0.3 }); },
  mySpearHit(S, t) { S.thump(t, { f0: 180, f1: 60, dur: 0.12, gain: 0.5 }); S.burst(t, { dur: 0.02, f: 1600, q: 2.4, gain: 0.3 }); },
  myBash(S, t) { S.thump(t, { f0: 140, f1: 40, dur: 0.26, gain: 0.8 }); S.burst(t, { dur: 0.04, f: 520, q: 1.6, gain: 0.5 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1600, f1: 200, gain: 0.2, attack: 0.003 }); },
  myThud(S, t) { S.thump(t, { f0: 120, f1: 40, dur: 0.2, gain: 0.5 }); },
  myRun(S, t) { for (let k = 0; k < 3; k++) S.thump(t + k * 0.09, { f0: 130, f1: 50, dur: 0.08, gain: 0.3 }); },
  myVolley(S, t) { S.noise(t, 1.0, { filter: 'bandpass', f0: 1400, f1: 3000, q: 0.9, gain: 0.06, attack: 0.4 }); for (let k = 0; k < 4; k++) S.burst(t + k * 0.07, { dur: 0.02, f: 900 + k * 60, q: 3, gain: 0.08 }); },
  myArrow(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 2400, f1: 900, gain: 0.03, attack: 0.02 }); S.thump(t + 0.3, { f0: 220, f1: 90, dur: 0.06, gain: 0.3 }); },
  myPassCut(S, t) { S.noise(t, 1.4, { filter: 'lowpass', f0: 5000, f1: 300, gain: 0.32, attack: 0.002 }); S.burst(t, { dur: 0.04, f: 3000, q: 1.6, gain: 0.5 }); S.thump(t, { f0: 70, f1: 22, dur: 1.0, gain: 0.8 }); },
  myFlash(S, t, o) { const k = (o && o.gain) || 1; S.ring(t, { f: 1240, dur: 0.6, gain: 0.07 * k, parts: [1, 2.7, 4.1] }); S.burst(t, { dur: 0.03, f: 2400, q: 2, gain: 0.3 * k }); S.noise(t, 0.4, { filter: 'bandpass', f0: 700, f1: 400, q: 1.2, gain: 0.08 * k, attack: 0.01 }); S.thump(t, { f0: 90, f1: 40, dur: 0.3, gain: 0.4 * k }); },
  myBurn(S, t) { S.noise(t, 1.3, { filter: 'bandpass', f0: 600, f1: 3000, q: 0.7, gain: 0.22, attack: 0.05 }); for (let k = 0; k < 10; k++) S.burst(t + 0.05 + k * 0.09 + (k % 3) * 0.02, { dur: 0.012, f: 2200 + (k % 4) * 500, q: 3, gain: 0.12 }); },
  myOpenAll(S, t) { S.ring(t, { f: 2093, dur: 1.0, gain: 0.06, parts: [1, 2.4, 3.9] }); S.burst(t, { dur: 0.03, f: 3000, q: 2, gain: 0.4 }); S.thump(t, { f0: 160, f1: 60, dur: 0.14, gain: 0.4 }); S.noise(t, 0.3, { filter: 'highpass', f0: 5000, f1: 2400, gain: 0.08, attack: 0.002 }); },
  myRip(S, t) { S.noise(t - 0.12, 0.2, { filter: 'lowpass', f0: 700, f1: 260, gain: 0.22, attack: 0.04 }); S.thump(t, { f0: 120, f1: 45, dur: 0.18, gain: 0.5 }); S.noise(t, 0.16, { filter: 'bandpass', f0: 2400, f1: 5200, q: 1.6, gain: 0.2, attack: 0.005 }); S.ring(t + 0.05, { f: 1568, dur: 1.2, gain: 0.07, parts: [1, 2.76, 5.4] }); },
  myStake(S, t) { S.thump(t, { f0: 150, f1: 55, dur: 0.12, gain: 0.45 }); S.burst(t, { dur: 0.02, f: 900, q: 2, gain: 0.25 }); S.ring(t + 0.01, { f: 880, dur: 0.6, gain: 0.04, parts: [1, 2.4] }); },
  myWalkStep(S, t) { S.thump(t, { f0: 110, f1: 60, dur: 0.07, gain: 0.12 }); S.noise(t, 0.08, { filter: 'lowpass', f0: 900, f1: 400, gain: 0.04, attack: 0.005 }); },
  mySlide(S, t) { S.noise(t, 0.45, { filter: 'bandpass', f0: 900, f1: 2600, q: 1.4, gain: 0.12, attack: 0.08 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 500, f1: 250, gain: 0.08, attack: 0.03 }); S.ring(t + 0.42, { f: 2349, dur: 0.9, gain: 0.03, parts: [1, 2.76] }); },
  myAir(S, t) { S.swish(t, { dur: 0.08, f0: 1600, fp: 4800, f1: 2800, q: 1.2, gain: 0.12, peak: 0.6 }); },
  myHum(S, t) { S.ring(t, { f: 880, dur: 1.4, gain: 0.04, parts: [1, 2.76, 5.4] }); S.tone(t, 1.2, { type: 'sine', f0: 110, f1: 108, gain: 0.05, attack: 0.3 }); },
  myPulse(S, t) { S.thump(t, { f0: 70, f1: 30, dur: 0.18, gain: 0.55 }); S.thump(t + 0.14, { f0: 60, f1: 28, dur: 0.16, gain: 0.35 }); },
  myGust(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 600, f1: 2400, q: 0.8, gain: 0.16, attack: 0.04 }); S.noise(t + 0.05, 0.4, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.1, attack: 0.02 }); },
  myPointS(S, t) { S.burst(t, { dur: 0.02, f: 4200, q: 2.5, gain: 0.3 }); S.noise(t - 0.06, 0.1, { filter: 'highpass', f0: 3000, f1: 6000, gain: 0.06, attack: 0.05 }); },
  myShock(S, t, o) { const k = Math.min(1.25, (o && o.k) || 1); S.burst(t, { dur: 0.012, f: 3800, q: 3, gain: 0.22 * k }); S.thump(t, { f0: 64, f1: 20, dur: 0.5 + 0.4 * k, gain: 0.5 + 0.35 * k }); S.noise(t, 0.35 + 0.3 * k, { filter: 'lowpass', f0: 2200, f1: 160, gain: 0.16 + 0.16 * k, attack: 0.002 }); S.burst(t, { dur: 0.02, f: 1100, q: 1, gain: 0.25 + 0.2 * k }); S.noise(t + 0.03, 0.5, { filter: 'bandpass', f0: 300, f1: 120, q: 0.8, gain: 0.1 * k, attack: 0.01 }); },
  myWind(S, t) { S.noise(t, 1.2, { filter: 'bandpass', f0: 500, f1: 900, q: 0.8, gain: 0.1, attack: 0.4 }); },
  myPassHit(S, t) { S.burst(t, { dur: 0.03, f: 2600, q: 2, gain: 0.4 }); S.thump(t, { f0: 160, f1: 60, dur: 0.16, gain: 0.5 }); },
});

// ---------------------------------------------------------------- the hit (both of him, the whole fight)
// (2026-12-16, the user: "the impact of each seemingly weak swing should shock the player", then "i guess i didnt mean a
// real crater but just like the effect of a really strong hit despite looking weak") His swings are small and unhurried;
// what they do is not. On contact everything holds a beat, then the force goes through them all at once: a deep boom
// under a sharp crack, a ring of air thrown off the point of contact and on out behind them, streaks of air torn past
// them, they are driven back far further than a swing like that should, the screen jolts. A moment later the wind of it
// catches up: dust blown off the floor behind them and rolled away. Blocked, it still comes, a little less. Lighter blows
// (Ten Steps, the taps) get less of it; the young him a little more than the old.
// the air torn out past them: streaks running off to the edge of the screen from the point of contact
FX_KINDS.myWake = (q, e, u, dt) => {
  const k = e.k || 1;
  for (let i = 0; i < 14; i++) { const sp = (500 + 500 * hash2(i, e.seed, 840)) * k, x0 = e.x + e.dir * (6 + dt * sp), L = Math.round((18 + 50 * hash2(i, e.seed, 841)) * k * Math.min(1, dt / 0.05 + 0.2)), y = Math.round(e.y + (hash2(i, e.seed, 842) - 0.5) * 46 * k);
    const al = (1 - u) * (0.4 + 0.6 * hash2(i, e.seed, 843)); if (al <= 0.03) continue;
    q.globalAlpha = myQ(al); q.fillStyle = i % 3 ? MYF_ASH[0] : '#ffffff'; q.fillRect(Math.round(Math.min(x0, x0 - e.dir * L)), y, L, i % 4 ? 1 : 2); }
  // the air ring where it left them, flattened like a blade's plane
  const r = 6 + 70 * k * easeOut(Math.min(1, dt / 0.25)), al = myQ(0.7 * (1 - Math.min(1, dt / 0.3)));
  if (al > 0) { q.globalAlpha = al; q.fillStyle = '#ffffff'; for (let j = -10; j <= 10; j++) { const a = j / 10 * 1.1, x = Math.round(e.x + e.dir * Math.cos(a) * r * 0.45), y = Math.round(e.y + Math.sin(a) * r); q.fillRect(x, y, 1, 2); } }
  q.globalAlpha = 1;
};
// (2026-12-16, the user: "like imagine ... when [he] punches and the aftershock of the punch creates a giant crater") The ground
// behind the one he hit is punched down into a crater, far wider than the swing: a bowl with its far wall in light and its
// near wall in shadow, a rim of thrown-up dirt, rocks round it. It stays a while. Made once into its own canvas.
// the ring of air thrown off the point of contact: a tall thin ellipse, standing across the line of the blow, that runs
// on out behind them and widens as it goes (a second one just after)
FX_KINDS.myPress = (q, e, u, dt) => {
  for (const [lag, col] of [[0, '#ffffff'], [0.05, MYF_ASH[0]]]) { const d = dt - lag; if (d < 0) continue; const f = Math.min(1, d / 0.32); if (f >= 1) continue;
    const R = (8 + 34 * e.k) * (0.3 + 0.7 * easeOut(f)), cx = e.x + e.dir * (6 + 120 * e.k * easeOut(f)), al = myQ((1 - f) * 0.9);
    q.globalAlpha = al; q.fillStyle = col;
    for (let j = -16; j <= 16; j++) { const a = j / 16 * Math.PI / 2, x = Math.round(cx + e.dir * Math.cos(a) * R * 0.28), y = Math.round(e.y + Math.sin(a) * R); q.fillRect(x, y, f < 0.4 ? 2 : 1, 1); } }
  q.globalAlpha = 1;
};
// the blast: a wall of dust rolled out low over the ground from the crater, fanned away from him, and rocks thrown up
FX_KINDS.myBlast = (q, e, u, dt) => {
  const k = e.k;
  for (let i = 0; i < 30; i++) { const a = (hash2(i, e.seed, 860) - 0.5) * 1.9, sp = (260 + 420 * hash2(i, e.seed, 861)) * k, tr = sp * (1 - Math.exp(-dt * 3.2)) / 3.2, r = (5 + 18 * k * hash2(i, e.seed, 862)) * (0.5 + Math.min(1, dt * 2.5));
    const x = e.x + e.dir * Math.cos(a) * tr, y = e.y + Math.sin(a) * tr * 0.3 - r * 0.5 - dt * 10, al = (1 - u) * (1 - u) * (0.45 + 0.4 * hash2(i, e.seed, 863)); if (al < 0.03) continue;
    q.globalAlpha = myQ(al); q.fillStyle = i % 4 === 0 ? '#e8d4b0' : i % 4 === 1 ? '#c0a47c' : i % 4 === 2 ? '#a08660' : '#8a7050';
    q.beginPath(); q.ellipse(Math.round(x), Math.round(y), r, r * 0.6, 0, 0, Math.PI * 2); q.fill(); }
  q.globalAlpha = 1;
};
{
  const el0 = View.enemyLands;
  View.enemyLands = function (e) {
    const r = el0.call(this, e);
    const a = e.act, b = e.blow, u = a && a.actor; if (!u || u.kind !== 'master' || !b || b.key === 'dodge' || e.counter) return r;
    const cut = b.def.cut; if (cut === 'yArrow' || cut === 'yKnock') return r;          // (the arrows are not his; the knock is the bash's second half)
    const hv = this.of(a.target), av = this.of(u); if (!hv || !av) return r;
    const dir = this.dirOf(u), g = e.grade, blocked = (g === 'clean' || g === 'good'), young = !!a.move.young, str = b.def.str || 0.8;
    const k = clamp((str - 0.25) / 0.85, 0.3, 1.25) * (young ? 1.1 : 1) * (g === 'clean' ? 0.8 : blocked ? 0.95 : 1.15);
    // a beat longer on contact (never into the next blow's window), then the force
    const w = this.warp; if (w && w.act === a) {
      const nb = a.done ? null : a.blows[a.blows.indexOf(b) + 1], lim = nb ? nb.L - 0.13 : a.endT - 0.12;
      w.hold += clamp((nb ? nb.L - b.L - 0.36 : 0.2) * 0.4, 0, 0.12 * Math.min(1, k));
      w.catch = clamp(lim - (w.t0 + w.hold), 0.06, 0.5); }
    const T = e.t + (w ? w.hold : 0.08), x = a.target.x, y = a.target.y, c = this.contactAt(a), sd = Math.round(T * 100) % 991;
    Sfx.play('myShock', T - e.t, { k });
    this.shake = { t0: T, amp: 3 + 4 * k, dir, down: true, len: 0.3 + 0.22 * k };
    this.punch = { t0: T, amp: 0.03 + 0.035 * Math.min(1, k), x: c.x, y: c.y };
    if (k >= 0.9 && !blocked) this.impact = { t0: T, x: c.x, y: c.y };
    Fx.kind('myPress', { x: c.x, y: c.y, dir, k: Math.min(1.2, k), t0: T, life: 0.4 });
    Fx.kind('myWake', { x: c.x, y: c.y, dir, k: Math.min(1.2, k), t0: T, life: 0.45, seed: sd });
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.2, n: Math.round(8 + 10 * k), speed: 220 + 120 * k, t0: T, life: 0.35, tones: ['#ffffff', MYF_ASH[0], MYF_ASH[1]] });
    // the wind of it, catching up a moment later: dust off the floor behind them, rolled away
    Fx.kind('myBlast', { x: x + dir * 10, y: y + 1, dir, k: Math.min(1.1, k * 0.85), t0: T + 0.22, life: 1.1, seed: sd + 5 });
    Fx.dust({ x, y, dir, n: Math.round(6 + 8 * k), t0: T, tones: MYF_DUST }); if (blocked) Fx.dust({ x, y, dir: -dir, n: Math.round(3 + 4 * k), t0: T + 0.02, tones: MYF_DUST });
    // driven back further than a swing like that should
    if (hv.react && (hv.react.kind === 'braced' || hv.react.kind === 'hurt')) hv.react.w = (hv.react.w || 0) + 0.6 + 0.8 * k;
    return r;
  };
}
