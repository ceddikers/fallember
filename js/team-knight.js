'use strict';
// THE KNIGHT OUT OF THE FIRE (2026-12-27, docs/plan/89-pair-moves-storm.md, "The team move"). The campfire gets up, wearing something from everybody who
// sat round it. It was modelled in 3D and baked down to pixels (tools/knight/); js/knight-data.js holds every part of it on its own: how lit each pixel is and
// what it's made of. This file puts the parts together for the party you've got: nobody's part is there without them, and whatever it would have covered is.
//   Knight.plan([[key, shot, drawing, o], ...])     work these out, in this order, on another thread. o: see knPut below
//   Knight.get(key)                                  { c, x, y, w, h }: the picture, cut down to what's in it, and where that goes in its shot. Or null
//   Knight.draw(q, key, x, y, k)                     drawn with its shot's corner at (x, y), k times as big
//   Knight.at(shot, i)                               where its head, hands and heart are in that drawing
//   Knight.drop()                                    all of it let go
// The pictures are big and there are about ninety of them, so none is kept longer than the move.

// What the other thread runs. It has to stand on its own: nothing in here may use anything from outside it.
const KN_CORE = function () {
  const NAMES = ['none', 'bark', 'cut', 'stone', 'iron', 'ember', 'fire', 'hoop', 'eye', 'ice', 'icetrim', 'mask', 'cloud', 'lining', 'shaft', 'vane', 'head', 'gold', 'glass', 'chain', 'blade', 'edge', 'guard', 'grip', 'dark', 'masktrim'];
  // eight steps of light for each thing it's made of, then the same thing with the fire on it (tools/knight/palette.js)
  const R = {
    bark: ['07050c 0f0a16 1a1222 281a2e 3a2838 523a46 745656 a2847a', '0c0508 1e0c0e 3c1614 66261a 983e1e cc6426 f09a44 ffd07c'], cut: ['1c1018 38202a 5a3638 80544a a87a5e ca9e78 e4c49a f8e6c4', '2a0e10 541e18 8a3a20 c0602a e68c3c f8b456 ffd884 fff2c0'],
    stone: ['08080f 12121e 1e1f30 2e3046 434660 5e6280 8286a4 b6bad0', '100810 24121a 482222 763828 a8562e d67e3a f4ac58 ffdc94'], iron: ['06070e 0e1220 192036 283452 3c4c72 586c96 86a0c4 cae0f2', '0e060c 220e14 46201c 7a3a22 b05c2a de8a3a f8bc60 ffe8a8'],
    hoop: ['06060c 10101c 1c1e30 2e3248 464c68 666e8e 98a2c0 dce4f4', '100608 280e10 501e16 84381c ba5c26 e88c3c fcbe64 ffeaac'], ice: ['0b0618 170c34 261452 3a2078 5434a2 7a54cc a886ee e4d6ff', '180820 34104a 561c5e 823468 ae4e70 d47a78 f4ab88 ffe0b8'],
    icetrim: ['2a1660 4a2c98 7450ce a47ef0 c8aaff e0ccff f2e8ff ffffff', '3a1660 642c88 9450a4 c47cb8 e8a8c4 fcd0d0 fff0e8 ffffff'], mask: ['241c38 40365a 645a82 8e86aa b4aecb d4d0e2 ecebf4 ffffff', '38161c 683030 9c5444 cc8260 e8ae82 f8d4aa fff0d4 ffffff'],
    masktrim: ['120824 24104a 3c1c7a 5a32ac 7c52d6 a27cf0 c8acff ecdcff', '200824 40104a 6c1e6a 9c3880 c85c8a e88c94 fcbca8 ffe8d4'], cloud: ['03040e 070a1e 0c1334 142050 1e3272 2f4c9c 4e74c4 8eb0ee', '0a0818 1a1230 301a44 52284e 804256 b06658 d8946e f4cca0'],
    lining: ['04030c 0a0716 140c26 200f36 321648 4c2260 6e3480 9a58a8', '0a0510 1c0a1c 3a1424 642428 92402e bc6238 da8c50 f0bc80'], shaft: ['140a10 2a1618 482a1e 6c4426 946434 bc8a48 e0b870 f8e4ac', '141008 2a2010 4c3c18 746024 a08a36 c6b250 e2d47c f8f4bc'],
    vane: ['04141a 072a2c 0b433e 10614c 1c8658 3cb06a 80d890 d4f8c8', '0a1614 162c1e 2c4824 4c6a2a 768c36 a4ac50 d0d080 f4f0c0'], head: ['101420 222a3a 3a4658 5a6a7c 8296a4 b0c4cc dcecec ffffff', '1c1c10 3c3c20 646034 928a4a c0b468 e0d890 f6f2c0 ffffff'],
    gold: ['1c0e12 3c1e18 663a1c 965c20 c88628 ecb43c fcdc74 fff8cc', '2a0e0c 561e10 8c3e14 c26a1c ec9a2c fcc44c ffe68c fffbd8'], chain: ['120a12 28181c 463028 6a4c34 926e44 bc985c e0c484 fcecc0', '200a0a 441810 743214 a8541c d6802c f4ae4c ffd88a fff6d0'],
    blade: ['05040a 0c0a16 161426 24213c 383456 544e76 7e789e b8b4cc', '0c0408 200a10 42121a 721e20 a83226 d85a34 f49058 ffd0a0'], guard: ['12080c 2a1414 4c241a 763e20 a4602a cc8c3c ecbc64 fff0b8', '20080a 48140e 7c2a12 b24c1a de7a2a f8aa48 ffd888 fff8d4'],
    grip: ['0a0408 180a10 2c121a 461c26 662a32 8a4042 b06258 d89080', '140406 300a0c 561414 84221c b43c26 dc6438 f49860 ffcc9c'], dark: ['020206 04040a 06060e 080812 0a0a16 0c0c1a 0e0e1e 101022', '040204 080406 0c0608 10080a 140a0c 180c0e 1c0e10 201012'],
  }, G = {
    ember: '2a0a10 5e141a a02818 dc4e1a ff7c26 ffa844 ffd274 fff0b8', fire: '3a0c14 7a1a1a c03418 f05e1e ff8a2c ffb44a ffdc80 fff6cc', eye: '5a1010 a02614 e0521a ff8426 ffb044 ffd46c fff0a8 ffffff',
    glass: '8a3a10 c46a14 f09a20 ffc040 ffdc70 fff0a4 fffad8 ffffff', edge: '4a0c14 961a1c d83420 ff6428 ff9a40 ffc868 ffeeac ffffff',
  };
  const pk = h => (255 << 24 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0, row = s => s.split(' ').map(pk), cl = (v, a, b) => v < a ? a : v > b ? b : v;
  // what a pixel says about itself (R: what it is and how light, G: how warm and whether it's an edge, B: how hot) to its colour
  const LUT = new Uint32Array(32768), glow = new Uint8Array(32); for (let m = 1; m < NAMES.length; m++) {
    const n = NAMES[m], g = G[n] && row(G[n]), c = R[n] && row(R[n][0]), w = R[n] && row(R[n][1]); glow[m] = g ? 1 : 0;
    for (let v = 0; v < 128; v++) for (let s = 0; s < 8; s++) { const rim = v & 3, warm = v >> 2 & 3, heat = v >> 4, k = (v << 8) | (m << 3) | s; LUT[k] = g ? g[heat] : rim === 2 ? (warm > 1 ? w : c)[cl(s - 3, 0, 1)] : rim === 1 ? c[cl(s + 3, 5, 7)] : warm ? w[cl(Math.max(s, warm * 2 - 1) + (warm > 1 ? 1 : 0), 0, 7)] : c[s]; }
  }
  const FIRE = NAMES.indexOf('fire'), EMBER = NAMES.indexOf('ember'), EDGE = NAMES.indexOf('edge'), GLASS = NAMES.indexOf('glass'), EYE = NAMES.indexOf('eye'), IRON = NAMES.indexOf('iron'), BLADE = NAMES.indexOf('blade');
  // smooth noise that comes round again every PY cells down: the fire runs up through a loop of pictures and never jumps
  const hs = (x, y) => { let h = Math.imul(x * 374761393 + y * 668265263, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1911520717); return ((h ^ h >>> 16) >>> 0) / 4294967296; }, md = (a, n) => ((a % n) + n) % n;
  const nz = (x, y, py) => { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = md(Y, py), b = md(Y + 1, py), p = hs(X, a), q = hs(X + 1, a), r = hs(X, b), s = hs(X + 1, b); return p + (q - p) * u + (r + (s - r) * u - p - (q - p) * u) * v; };
  // One picture. L: its layers { p, still, x, y, w, h, D }. o:
  //   skip     { part: true }          left out, as if it wasn't there
  //   ph       0 .. 1                  how far round its loop the fire is
  //   cut      { p, nx, ny, d, w, hot }     that part has only come as far as the line nx * x + ny * y = d; its front, w wide, is still bright
  //   cold     { part: 0 .. 1 }        its own light going out: the shades and the heat go down together. 'all' for every part
  //   ax       [hx, hy, tx, ty]     where its sword is, hilt to tip (Knight.plan puts it in): the cold steel of it is lit by that
  //   gone     0 .. 1                  it comes apart, from the top down, burning along the edge of what's left
  //   lamp     0 .. 1                  how bright the lantern is
  const put = (L, W, H, o) => {
    const n = W * H, C = new Uint16Array(n), P = new Uint8Array(n), B = new Uint8Array(n).fill(255), N = L.length, taken = new Uint8Array(n), stills = L.filter(l => l.still), moves = L.filter(l => !l.still), skip = o.skip || {}, parts = L.map(l => l.p);
    // a moving part says which place it has in the pile. The still ones only know their order among themselves, and take the places left over
    for (const l of moves) for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) { const v = l.D[y * l.w + x]; if (v >>> 24) taken[(l.y + y) * W + l.x + x] |= 1 << (v >> 13 & 7); }
    const hid = o.hid, F = hid && new Uint8Array(n).fill(255);          // (hid: these are left out but still in front of what's behind them)
    for (const l of L) { const gh = skip[l.p]; if (gh && !(hid && hid[l.p])) continue; const id = parts.indexOf(l.p) + 1; for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) {
      const v = l.D[y * l.w + x]; if (!(v >>> 24)) continue; const i = (l.y + y) * W + l.x + x; let r = v >> 13 & 7; if (l.still) { let c = r, q = 0; for (; q < 8; q++) if (!(taken[i] >> q & 1) && c-- === 0) break; r = q; } if (gh) { if (r < F[i]) F[i] = r; continue; }
      if (o.cut && o.cut.p === l.p) { const c = o.cut, a = (l.x + x) * c.nx + (l.y + y) * c.ny + 26 * (nz((l.x + x) / 13, (l.y + y) / 13, 512) - 0.5) - c.d; if (a > 0) continue; if (a > -c.w) { if (r < B[i]) { B[i] = r; C[i] = 1 << 15 | (a > -c.w * 0.35 ? 7 : a > -c.w * 0.7 ? 6 : 5); P[i] = id; } continue; } }
      if (r < B[i]) { B[i] = r; C[i] = (v & 255) | (v >> 8 & 15) << 8 | (v >> 16 & 7) << 12; P[i] = id; }
    } } void stills; void N; if (F) for (let i = 0; i < n; i++) if (F[i] < B[i]) C[i] = 0;
    const out = new Uint32Array(n), ph = o.ph || 0, cold = o.cold, gone = o.gone || 0, lamp = o.lamp == null ? 1 : o.lamp, ice = R.icetrim[0].split(' ').map(pk); let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; let c = C[i]; if (!c) continue; if (c >> 15) out[i] = ice[c & 7]; else {
        const m = c >> 3 & 31; let h = c >> 12 & 7;
        if (m === FIRE) h = cl(Math.round(h + 5.2 * (nz(x / 13, y / 17 + ph * 4, 4) * 0.65 + nz(x / 6 + 9, y / 8 + ph * 8, 8) * 0.35 - 0.5)), 0, 7);
        else if (m === EMBER) h = cl(Math.round(h + 2.6 * (nz(x / 19 + 40, y / 15 + ph * 2, 2) - 0.5)), 0, 7); else if (m === EDGE) h = cl(Math.round(h + (o.fine ? 5 * (nz(x / 7 + 70, y / 11 + ph * 4, 4) * 0.55 + nz(x / 2.4 + 20, y / 5 + ph * 8, 8) * 0.45 - 0.44) : 3 * (nz(x / 11 + 70, y / 11 + ph * 4, 4) - 0.55))), 0, 7);
        if (m === GLASS && lamp < 1) h = Math.floor(h * lamp);
        const k = cold ? Math.max(cold.all || 0, cold[parts[P[i] - 1]] || 0) : 0;
        // its sword with no fire in it is steel: one face of it in the light and one in the dark, a ridge between them, and what the fire runs in cut dark into it
        const steel = k > 0 && parts[P[i] - 1] === 'sword' && (glow[m] || m === BLADE);
        if (steel) { if (k < 1 && nz(x / 9, y / 9, 512) * 0.8 + 0.1 > k) out[i] = LUT[c & 0xfff | h << 12]; else { const X = o.ax || [0, 0, 0, -1], dx = X[2] - X[0], dy = X[3] - X[1], l = Math.hypot(dx, dy) || 1, a = ((x - X[0]) * dx + (y - X[1]) * dy) / l, b = ((x - X[0]) * dy - (y - X[1]) * dx) / l, g = md(a + b * 0.55, l > 500 ? 250 : 90), st = 0.5 + 0.34 * (nz(b / 2.6 + 90, a / 60 + 64, 512) + nz(b / 7 + 40, a / 24 + 90, 512) - 1), v = (o.ax ? (b > 0 ? 3.9 : 1.7) + (Math.abs(b) < 1.3 ? 1.6 : 0) + (g < 26 ? 1.1 : 0) + (g < 7 ? 1 : 0) : 2.6) + 3.4 * (st - 0.5), dim = 1 - 0.55 * (cold.all || 0); out[i] = glow[m] ? (h > 4 && st > 0.66 && !cold.all ? LUT[EMBER << 3 | 1 << 12] : LUT[IRON << 3 | (m === EDGE ? cl(Math.round((v + 1.8) * dim), 1, 7) : b > 0 ? 2 : 1)]) : LUT[IRON << 3 | cl(Math.round(v * dim), 1, 7) | (c >> 8 & 3) << 8]; } }
        else if (k > 0) { if (glow[m]) { const e = nz(x / 9, y / 9, 512) * 0.7 + h * 0.06; if (k > e * 0.95) { out[i] = LUT[1 << 3 | (h > 4 && k < 0.8 ? 3 : 1)]; } else out[i] = LUT[c & 0xfff | cl(Math.round(h * (1 - k)), 0, 7) << 12]; } else { const s = cl(Math.round((c & 7) * (1 - 0.62 * k)), 0, 7), e = c >> 8 & 3, w = c >> 10 & 3; out[i] = LUT[(m << 3) | s | e << 8 | (k > 0.4 ? 0 : w) << 10]; } }
        else out[i] = LUT[c & 0xfff | h << 12];
      }
      if (gone) { const e = 0.62 * (y / H) + 0.38 * nz(x / 11, y / 11, 512) + 0.1 * nz(x / 3, y / 3, 512) - gone * 1.2 + 0.1; if (e < 0) { out[i] = 0; continue; } if (e < 0.018) out[i] = LUT[EDGE << 3 | 6 << 12]; else if (e < 0.04) out[i] = LUT[EDGE << 3 | 3 << 12]; else if (e < 0.06) out[i] = LUT[EDGE << 3 | 1 << 12]; }
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < 0) return null; const w = x1 - x0 + 1, h = y1 - y0 + 1, D = new Uint32Array(w * h); for (let y = 0; y < h; y++) D.set(out.subarray((y0 + y) * W + x0, (y0 + y) * W + x0 + w), y * w); return { x: x0, y: y0, w, h, D };
  };
  return { put, EYE };
};

const Knight = {
  L: new Map(), jobs: [], w: null, core: null, wait: 0, dec: {}, gen: 0,
  has() { return typeof KNIGHT_ART !== 'undefined'; },
  at(shot, i) { const A = KNIGHT_ART[shot].at; return A[Math.min(i || 0, A.length - 1)]; },
  size(shot) { return [KNIGHT_ART[shot].W, KNIGHT_ART[shot].H, KNIGHT_ART[shot].n]; },
  get(key) { return this.L.get(key) || null; },
  // corner of the shot at (x, y), drawn k times as big. flat: as a shape in one colour
  draw(q, key, x, y, k = 1, flat) { const e = this.L.get(key); if (!e || !e.c) return false; const c = flat ? this.flat(e, flat) : e.c; q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, e.w, e.h, Math.round(x + e.x * k), Math.round(y + e.y * k), Math.round(e.w * k), Math.round(e.h * k)); return true; },
  flat(e, col) { const F = e.F || (e.F = {}); if (F[col]) return F[col]; const c = F[col] = document.createElement('canvas'); c.width = e.w; c.height = e.h; const g = c.getContext('2d'); g.drawImage(e.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, e.w, e.h); return c; },

  // the same with nearly all the light taken out of it: black, with what caught the light still there in the darkest of somebody's colours
  dusk(e, key, R) {
    const F = e.F || (e.F = {}); if (F[key]) return F[key]; const c = F[key] = document.createElement('canvas'); c.width = e.w; c.height = e.h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(e.c, 0, 0); const im = g.getImageData(0, 0, e.w, e.h), B = im.data, D = new Uint32Array(B.buffer), T = Duo.ramp(['#050308', R[0], R[1], R[2]]);
    for (let i = 0; i < D.length; i++) { if (B[i * 4 + 3] < 100) { D[i] = 0; continue; } const x = i % e.w, y = i / e.w | 0, v = (B[i * 4] * 0.34 + B[i * 4 + 1] * 0.46 + B[i * 4 + 2] * 0.2) / 255; D[i] = T[clamp(Math.floor(v * 4.6 - 0.35 + (bayer(x, y) - 0.5) * 0.4), 0, 3)]; } g.putImageData(im, 0, 0); return c;
  },
  drawDusk(q, key, x, y, who, R) { const e = this.L.get(key); if (!e || !e.c) return false; q.imageSmoothingEnabled = false; q.drawImage(this.dusk(e, 'dusk' + who, R), Math.round(x + e.x), Math.round(y + e.y)); return true; },

  // ---------------------------------------------------------------- working them out
  plan(list) {
    if (!this.has()) return; const G = this.gen, L = list.filter(j => !this.L.has(j[0])); for (const j of L) { this.L.set(j[0], { c: null }); const A = j[3] && j[3].cold && (j[3].cold.sword || j[3].cold.all) && this.at(j[1], j[2]); if (A && A.hilt) j[3].ax = [...A.hilt, ...A.tip]; } this.wait += L.length; if (!L.length) return;
    if (this.w === null) this.w = this.worker();
    if (this.w) { const D = {}; for (const j of L) if (!this.dec[j[1]]) { D[j[1]] = KNIGHT_ART[j[1]]; this.dec[j[1]] = true; } this.w.postMessage({ G, D, L }); } else { this.jobs.push(...L); this.step(); }
  },
  ready() { return this.wait <= 0; },
  take(key, r) { this.wait--; const e = this.L.get(key); if (!e) { if (r && r.c && r.c.close) r.c.close(); return; } if (r) Object.assign(e, r); },
  worker() {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') return false;
    try {
      const run = function () {
        const K = core(), SH = {}; const read = async l => { const b = atob(l[5]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const m = await createImageBitmap(new Blob([u], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = new OffscreenCanvas(m.width, m.height), g = c.getContext('2d'); g.drawImage(m, 0, 0); const D = new Uint32Array(g.getImageData(0, 0, m.width, m.height).data.buffer); return { i: l[0], p: l[1], still: !!l[2], x: l[3], y: l[4], w: m.width, h: m.height, D }; };
        const todo = []; let busy = false; const go = async () => { if (busy) return; busy = true; while (todo.length) { const [G, key, shot, i, o] = todo.shift(); try { const S = SH[shot]; for (const l of S.L) if (Array.isArray(l) && (l[2] || l[0] === i)) S.L[S.L.indexOf(l)] = await read(l); const r = K.put(S.L.filter(l => !Array.isArray(l) && (l.still || l.i === i)), S.W, S.H, o || {}); if (!r) { postMessage({ G, key, r: null }); continue; } const c = new OffscreenCanvas(r.w, r.h), g = c.getContext('2d'), im = g.createImageData(r.w, r.h); new Uint32Array(im.data.buffer).set(r.D); g.putImageData(im, 0, 0); const b = c.transferToImageBitmap(); postMessage({ G, key, r: { c: b, x: r.x, y: r.y, w: r.w, h: r.h } }, [b]); } catch (e) { postMessage({ G, key, r: null, err: String(e && e.message) }); } } busy = false; };
        onmessage = e => { const m = e.data; for (const s in m.D) SH[s] = { W: m.D[s].W, H: m.D[s].H, L: m.D[s].L.slice() }; for (const j of m.L) todo.push([m.G, ...j]); go(); };
      };
      const w = new Worker(URL.createObjectURL(new Blob(['const core=' + KN_CORE.toString() + ';(' + run.toString() + ')()'], { type: 'text/javascript' })));
      w.onmessage = e => { const m = e.data; if (m.err) console.warn('knight ' + m.key + ': ' + m.err); if (m.G !== this.gen) { if (m.r && m.r.c) m.r.c.close(); return; } this.take(m.key, m.r); };
      w.onerror = () => { console.warn('the knight is put together on the page'); this.w = false; const left = [...this.L].filter(([, e]) => !e.c); this.wait = 0; void left; };
      return w;
    } catch (e) { return false; }
  },
  // (no other thread to be had: one at a time here, between frames)
  async step() {
    if (this.busy) return; this.busy = true; const K = this.core || (this.core = KN_CORE()), G = this.gen; this.SH = this.SH || {};
    while (this.jobs.length && G === this.gen) {
      const [key, shot, i, o] = this.jobs.shift(), A = KNIGHT_ART[shot], S = this.SH[shot] || (this.SH[shot] = A.L.slice());
      for (let n = 0; n < S.length; n++) { const l = S[n]; if (!Array.isArray(l) || !(l[2] || l[0] === i)) continue; const m = new Image(); m.src = 'data:image/webp;base64,' + l[5]; try { await m.decode(); } catch (e) { continue; } const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(m, 0, 0); S[n] = { i: l[0], p: l[1], still: !!l[2], x: l[3], y: l[4], w: m.width, h: m.height, D: new Uint32Array(g.getImageData(0, 0, m.width, m.height).data.buffer) }; }
      const r = K.put(S.filter(l => !Array.isArray(l) && (l.still || l.i === i)), A.W, A.H, o || {}); let out = null; if (r) { const c = document.createElement('canvas'); c.width = r.w; c.height = r.h; const g = c.getContext('2d'), im = g.createImageData(r.w, r.h); new Uint32Array(im.data.buffer).set(r.D); g.putImageData(im, 0, 0); out = { c, x: r.x, y: r.y, w: r.w, h: r.h }; }
      if (G === this.gen) this.take(key, out); await new Promise(f => setTimeout(f, 20));
    }
    this.busy = false; if (this.jobs.length) this.step();
  },
  drop() { this.gen++; for (const e of this.L.values()) if (e.c && e.c.close) e.c.close(); this.L.clear(); this.jobs.length = 0; this.wait = 0; this.dec = {}; this.SH = null; if (this.w) { this.w.terminate(); this.w = null; } },
};
