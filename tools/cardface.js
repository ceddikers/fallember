'use strict';
// THE CARD ITSELF (2026-12-22): the edge, the number's socket, the panel under the picture, the back. The pictures are cardpaint.js's.
//   the picture is the card        it runs from edge to edge, behind the name; there is no window and no paper box
//   one big number                 in a socket that breaks the corner; nothing else at the top competes with it
//   the suit has a shape           Blade is cut on the slant, Cup is a coin, Leaf is a leaf, Stone is a cut block. The socket, the mark and the
//                                  corners of the card all take it, so a suit reads without its colour
//   coal under the words           cream on coal, like every other panel in the game (docs/ui-kit.md)
const CardFace = (() => {
  const W = 136, H = 192, CW = 44, CH = 56, AW = 128, AH = 184, MG = 5;          // (MG: the room round the little card for its socket)
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), css = q => `rgb(${q[0]},${q[1]},${q[2]})`, mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  const INK = rgb('#0b0809'), COAL = ['#0f0b0c', '#171112', '#211819', '#31241f'].map(rgb);
  const METAL = {          // (dark to light)
    blade: ['#3a0e0c', '#7a2014', '#b83a1c', '#e8683a', '#ffc09a'], cup: ['#4a240a', '#96581a', '#d8922a', '#ffc862', '#fff4c8'],
    leaf: ['#0c2618', '#1e5234', '#348456', '#62b880', '#c8f0c0'], stone: ['#25222a', '#4a464e', '#7a747a', '#aca6a4', '#ece6da'] };
  for (const k in METAL) METAL[k] = METAL[k].map(rgb);

  // (2026-12-22, the user: "more smooth design". The card is drawn at DD dots to a unit now, twice as fine as the interface round it, and every edge is
  // worked out DD times finer still and brought down, so nothing on it is stepped or speckled. threepots.js gives the stage the dots to show it.)
  // (Then the same day, "make it ... responsive": DD follows the screen, 2 to 4 dots to a unit, so a card is as sharp as the glass it is on. dots(n) sets it
  // and lets go of everything made for the old size.)
  let DD = 2, Q = 3;
  const kept = [], store = () => { const o = {}; kept.push(o); return o; };          // (everything made once and kept, so dots() can empty it)
  function dots(n) { n = Math.max(2, Math.min(4, n)); if (n === DD) return; DD = n; Q = n > 2 ? 2 : 3; for (const o of kept) for (const k in o) delete o[k]; }
  // (2026-12-23. The slow ones, the edges and the smoothing, stop after every row, so warm() can make them a few thousandths of a second at a time and
  // nothing on the screen waits. half: what is part done. now() is for whoever wants one this moment: it finishes what was begun)
  const half = store(), finish = it => { let r; do r = it.next(); while (!r.done); return r.value; };
  const now = (o, k, make) => { if (!o[k]) { o[k] = finish(half[k] || make()); delete half[k]; } return o[k]; };
  function* slowly(o, k, make) { while (!o[k]) { const r = (half[k] = half[k] || make()).next(); if (r.done) { o[k] = r.value; delete half[k]; } else yield; } }
  function* bring(px, w, h) {          // (px: [r, g, b, a] at w*Q x h*Q -> a canvas of w x h, averaged in light rather than in number)
    const [c, g] = make(w, h), im = g.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++, yield) for (let x = 0; x < w; x++) { let r = 0, e = 0, b = 0, a = 0; for (let v = 0; v < Q; v++) for (let u = 0; u < Q; u++) { const o = ((y * Q + v) * w * Q + x * Q + u) * 4, t = px[o + 3]; if (t) { r += px[o] * px[o] * t; e += px[o + 1] * px[o + 1] * t; b += px[o + 2] * px[o + 2] * t; a += t; } }
      const o = (y * w + x) * 4; if (a) { d[o] = Math.sqrt(r / a); d[o + 1] = Math.sqrt(e / a); d[o + 2] = Math.sqrt(b / a); d[o + 3] = a / Q / Q; } } g.putImageData(im, 0, 0); return c; }
  // ---- a shape becomes a piece of metal: how far in from its edge each dot is, lit by which way that edge faces. inside(x, y) is in units
  const forge = (...a) => finish(forging(...a));
  function* forging(w, h, inside, M, rings, mid) {
    const R = DD * Q, W2 = w * R, H2 = h * R, N = W2 * H2, inn = new Uint8Array(N), d = new Float32Array(N), [ra, rm, rb] = rings.map(v => v * R), px = new Uint8ClampedArray(N * 4), far = 1e6;
    for (let y = 0; y < H2; y++, yield) for (let x = 0; x < W2; x++) inn[y * W2 + x] = inside((x + 0.5) / R - 0.5, (y + 0.5) / R - 0.5) ? 1 : 0;
    // (distance to the edge, swept twice: 3-4 chamfer, near enough to true)
    const at = (x, y) => (x < 0 || y < 0 || x >= W2 || y >= H2 ? 0 : d[y * W2 + x]);
    for (let y = 0; y < H2; y++, yield) for (let x = 0; x < W2; x++) { const i = y * W2 + x; d[i] = inn[i] ? Math.min(far, at(x - 1, y) + 0.955, at(x, y - 1) + 0.955, at(x - 1, y - 1) + 1.369, at(x + 1, y - 1) + 1.369) : 0; }
    for (let y = H2 - 1; y >= 0; y--, yield) for (let x = W2 - 1; x >= 0; x--) { const i = y * W2 + x; if (inn[i]) d[i] = Math.min(d[i], at(x + 1, y) + 0.955, at(x, y + 1) + 0.955, at(x + 1, y + 1) + 1.369, at(x - 1, y + 1) + 1.369); }
    const tone = v => { const f = Math.max(0, Math.min(3.999, v)), i = Math.floor(f); return mix(M[i], M[i + 1], f - i); };
    for (let y = 0; y < H2; y++, yield) for (let x = 0; x < W2; x++) { const i = y * W2 + x, k = d[i]; if (!inn[i]) continue; let q;
      if (k <= ra) q = INK; else if (k <= ra + rm) { const gx = at(x + 2, y) - at(x - 2, y), gy = at(x, y + 2) - at(x, y - 2), l = Math.hypot(gx, gy) || 1, u = (k - ra) / rm, f = u < 0.45 ? 1 : -0.7 * (u - 0.45) / 0.55;          // (a rounded bar: its outer half faces out, its inner half turns away)
        q = tone(1.9 + f * (gx / l * 0.5 + gy / l * 0.86) * 1.7 + (u < 0.45 ? 0.45 : -0.35)); }
      else if (k <= ra + rm + rb) q = INK; else q = mid ? mid((x + 0.5) / R - 0.5, (y + 0.5) / R - 0.5) : null;
      if (!q) continue; const o = i * 4; px[o] = q[0]; px[o + 1] = q[1]; px[o + 2] = q[2]; px[o + 3] = 255; }
    const all = new Uint8ClampedArray(N * 4); for (let i = 0; i < N; i++) if (inn[i]) all[i * 4 + 3] = 255;
    return { c: yield* bring(px, w * DD, h * DD), hold: yield* bring(all, w * DD, h * DD), w, h };          // (hold: the whole shape filled, to cut a picture to it)
  }
  // ---- the four shapes, for a socket: u and v run -1 to 1
  const SHAPE = {
    blade: (u, v) => Math.abs(u + v * 0.3) <= 0.74 && Math.abs(v) <= 0.98 && u + v * 0.3 - v * 0.55 < 1.14 && u + v * 0.3 - v * 0.55 > -1.14,
    cup: (u, v) => u * u + v * v <= 0.98,
    leaf: (u, v) => { const p = (u - v) * 0.7071, q = (u + v) * 0.7071; return Math.abs(q) <= 0.96 * (1 - Math.pow(Math.abs(p) / 1.36, 2.3)); },
    stone: (u, v) => Math.abs(v) <= 0.96 && Math.abs(u) * 0.86 + Math.abs(v) * 0.42 <= 0.9 };
  const sockets = store();
  function socket(suit, n, fill, rings) { return now(sockets, suit + n + fill + rings, () => socketing(suit, n, fill, rings)); }
  function* socketing(suit, n, fill, rings) { const f = SHAPE[suit], r = (n - 1) / 2, M = METAL[suit], dk = mix(M[0], INK, 0.45), top = mix(M[1], INK, 0.35);
    return (yield* forging(n, n, (x, y) => f((x - r) / (r + 0.35), (y - r) / (r + 0.35)), M, rings, (x, y) => (fill ? mix(M[2], M[1], Math.max(0, Math.min(1, (y / n - 0.25) * 2))) : mix(top, dk, Math.max(0, Math.min(1, (y / n - 0.15) * 2.2)))))).c; }
  // ---- the card's outline: k is how much of a corner the shape takes
  const outline = (suit, w, h, k) => (x, y) => { const a = Math.min(x, w - 1 - x), b = Math.min(y, h - 1 - y);
    if (suit === 'blade') { const tr = x > w / 2 === y < h / 2; return a + b >= (tr ? k * 1.7 : k * 0.4); }          // (cut on the slant: two corners off, two sharp)
    if (suit === 'cup') { const r = k * 1.35; if (a >= r || b >= r) return true; return Math.hypot(r - a - 0.5, r - b - 0.5) <= r; }
    if (suit === 'leaf') { const tl = x > w / 2 === y > h / 2, r = tl ? k * 2.1 : k * 0.35; if (a >= r || b >= r) return true; return Math.hypot(r - a - 0.5, r - b - 0.5) <= r; }          // (a leaf: round two ways, pointed the other two)
    return !(a < k * 0.5 && b < k) && !(a < k && b < k * 0.5); };          // (stone: a step cut from each corner)
  const cut = (g, F) => { g.save(); g.globalCompositeOperation = 'destination-in'; g.drawImage(F.hold, 0, 0, F.w, F.h); g.restore(); };
  const sheet = (w, h) => { const [c, g] = make(w * DD, h * DD); g.scale(DD, DD); return [c, g]; };          // (a canvas drawn on in units)
  const put = (g, c, x, y) => { const s = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, x, y, c.width / DD, c.height / DD); g.imageSmoothingEnabled = s; };

  // ---- an old picture, drawn a dot at a time, made as fine as the new ones: near tones run together (which takes out the weave), then each corner is
  // rounded by its neighbours, twice (Scale2x), and the result brought down to DD dots
  const smooth = (A, o) => finish(smoothing(A, o));
  function* smoothing(A, o = {}) {
    const w = A.width, h = A.height, src = A.getContext('2d').getImageData(0, 0, w, h).data, rg = o.near || 26, n = o.pass == null ? 2 : o.pass; let a = new Float32Array(src);
    const soft = function* (d, r) { const G = []; for (let i = -r; i <= r; i++) G.push(Math.exp(-i * i / (r * r * 0.7))); let q = d; for (const [ux, uy] of [[1, 0], [0, 1]]) { const b = new Float32Array(q.length); for (let y = 0; y < h; y++, yield) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; let m = 0; const s = [0, 0, 0]; for (let k = -r; k <= r; k++) { const X = x + ux * k, Y = y + uy * k; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = (Y * w + X) * 4; if (q[j + 3] < 8) continue; const t = G[k + r]; for (let e = 0; e < 3; e++) s[e] += q[j + e] * t; m += t; } if (m) for (let e = 0; e < 3; e++) b[i + e] = s[e] / m; b[i + 3] = q[i + 3]; } q = b; } return q; };
    for (let k = 0; k < n; k++) { const U = yield* soft(a, 2), b = new Float32Array(a.length); for (let y = 0; y < h; y++, yield) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; b[i + 3] = a[i + 3]; if (a[i + 3] < 8) continue; let m = 0, m4 = 0; const s = [0, 0, 0]; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = (Y * w + X) * 4; if (a[j + 3] < 8) continue; const c = Math.hypot(U[i] - U[j], U[i + 1] - U[j + 1], U[i + 2] - U[j + 2]) / rg, t = Math.exp(-c * c - (u * u + v * v) / 3.6); for (let e = 0; e < 3; e++) s[e] += a[j + e] * t; m += t; }
        // (a dot that stands far off its softened surroundings is drawn, not woven: an eye, a spark, a bright edge. It is kept)
        const f = [s[0] / m, s[1] / m, s[2] / m], off = Math.hypot(a[i] - f[0], a[i + 1] - f[1], a[i + 2] - f[2]), kp = Math.max(0, Math.min(1, (off - (o.keep || 62)) / 40)); for (let e = 0; e < 3; e++) b[i + e] = f[e] + (a[i + e] - f[e]) * kp; } a = b; }
    let W = w, H = h, cur = a; const same = (d, i, j) => Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]) + Math.abs(d[i + 3] - d[j + 3]) < 42;
    for (let k = 0; k < 2; k++) { const nw = W * 2, nh = H * 2, d = new Float32Array(nw * nh * 4); for (let y = 0; y < H; y++, yield) for (let x = 0; x < W; x++) { const E = (y * W + x) * 4, B = y ? E - W * 4 : E, C = y < H - 1 ? E + W * 4 : E, L = x ? E - 4 : E, R = x < W - 1 ? E + 4 : E, p = [E, E, E, E];
        if (!same(cur, B, C) && !same(cur, L, R)) { if (same(cur, L, B)) p[0] = L; if (same(cur, B, R)) p[1] = R; if (same(cur, L, C)) p[2] = L; if (same(cur, C, R)) p[3] = R; }
        for (let q = 0; q < 4; q++) { const t = ((y * 2 + (q >> 1)) * nw + x * 2 + (q & 1)) * 4; for (let e = 0; e < 4; e++) d[t + e] = cur[p[q] + e]; } } cur = d; W = nw; H = nh; }
    const zm = o.zoom || 1, ow = Math.round(w * DD * zm), oh = Math.round(h * DD * zm), [c, g] = make(ow, oh), im = g.createImageData(ow, oh), f = W / ow, rr = Math.max(1.2, f * 1.05);          // (each dot takes in a little more than itself, so a slope reads as a line)
    const tap = n => { const L = []; for (let x = 0; x < n; x++) { const q = (x + 0.5) * f, l = []; for (let k = Math.floor(q - rr); k <= q + rr; k++) { const t = 1 - Math.abs(k + 0.5 - q) / rr; if (t > 0) l.push([k, t]); } L.push(l); } return L; }, tx = tap(ow), ty = tap(oh);
    for (let y = 0; y < oh; y++, yield) for (let x = 0; x < ow; x++) { let r = 0, e = 0, bb = 0, al = 0, m = 0; for (const [Y0, wy] of ty[y]) { const Y = Math.max(0, Math.min(H - 1, Y0)); for (const [X0, wx] of tx[x]) { const i = (Y * W + Math.max(0, Math.min(W - 1, X0))) * 4, t = wx * wy, z = t * cur[i + 3] / 255; r += cur[i] * z; e += cur[i + 1] * z; bb += cur[i + 2] * z; al += z; m += t; } } const o2 = (y * ow + x) * 4; if (al) { const up = o.lift ? 1.05 + 0.6 * Math.pow(1 - Math.min(1, Math.max(r, e, bb) / al / 255), 2.2) : 1; im.data[o2] = r / al * up; im.data[o2 + 1] = e / al * up; im.data[o2 + 2] = bb / al * up; im.data[o2 + 3] = al / m * 255; } }
    g.putImageData(im, 0, 0); return c;
  }

  // ---- the pictures (2026-12-22). Each is painted by cardpaint.js and kept as a file in cardpics/, four dots to a unit: a painting takes a second or two of hard
  // work, which is too much to ask of a phone fifty times over. tools/bake-cards.js makes the files again after a painting is changed. A card with no file
  // is painted here and now, if cardpaint.js is on the page. The small ones load with the page; a large one loads when it is first wanted, or by fetch().
  const FILES = typeof CARD_PICS !== 'undefined' ? CARD_PICS : { ids: [], over: [], v: 0, dir: 'cardpics/' }, pics = {}, lits = {}, live = typeof CardPaint !== 'undefined';
  // (Four at a time: asked for fifty at once, a small server turns some of them away. One that fails is asked for again, a little later each time.
  // The small ones go first, then a card somebody is looking at, then those being made ready.)
  const queue = []; let busy = 0;
  function next() {
    if (busy >= 4 || !queue.length) return; queue.sort((a, b) => b.rank - a.rank); const q = queue.shift(), im = new Image(), over = ok => { busy--; if (ok) q.done(im); else if (++q.tries < 6) setTimeout(() => { queue.push(q); next(); }, 250 * q.tries); else console.warn('no card picture', q.name); next(); };
    busy++; im.onload = () => over(true); im.onerror = () => over(false); im.src = `${FILES.dir}${q.name}.webp?v=${FILES.v}${q.tries ? '&again=' + q.tries : ''}`; next();
  }
  const load = (name, done, rank = 1) => { queue.push({ name, done, rank, tries: 0 }); next(); };
  const lose = id => { delete faces[id]; delete faces[id + '*']; for (const k in bigs) if (k.startsWith(id + ':')) delete bigs[k]; };
  function lit(id) {
    if (!lits[id]) { const q = lits[id] = { im: null }; if (FILES.ids.includes(id)) load(id + '-s', im => { q.im = im; lose(id); }, 3); else if (live && CardPaint.has(id)) q.im = CardPaint.littleFine(id, CW - 4, CH - 4); }
    return lits[id].im;
  }
  function pic(id, ready) {
    if (pics[id] && !ready) for (const q of queue) if (q.name === id || q.name === id + '-o') q.rank = 2;
    if (!pics[id]) { const q = pics[id] = { art: null, over: null }; if (FILES.ids.includes(id)) { load(id, im => { q.art = im; lose(id); }, ready ? 1 : 2); if (FILES.over.includes(id)) load(id + '-o', im => { q.over = im; lose(id); }, ready ? 1 : 2); } else if (live && CardPaint.has(id)) Object.assign(q, CardPaint.bigFine(id)); }
    return pics[id];
  }
  const fetch = ids => ids.forEach(id => { lit(id); pic(id, true); });          // (have these ready: your deck, the hand across the table)

  // ---- the large card, without its words. The picture runs to all four edges (2026-12-23, the user: "is there any way we can see more of the art on the cards?"), and the words lie on a
  // smoked panel that it shows through. seam: where that panel starts, from the top of the card (none: the picture alone)
  const bigs = store(), edges = store();
  const bigEdge = suit => forging(W, H, outline(suit, W, H, 6), METAL[suit], [1, 2, 1], null), smallEdge = (suit, sig) => { const M = METAL[suit]; return forging(CW, CH, outline(suit, CW, CH, 3), sig ? [M[2], M[3], M[4], M[4], M[4]] : M, [1, 1.5, 0.5], null); };
  // (a special card's picture is not in c: it is art, and whoever draws the card lays it under c, so that it can move)
  // two: its second suit. The left half is made of the first suit's metal and the right half of the second's
  // a picture of something h0 units tall, made shorter by taking n units out of the middle, where the sides run straight (top: what lies over the card's own top edge)
  const shorter = (c, n, top = 0) => { if (!n) return c; const y = Math.round((top + 72) * DD), m = Math.round(n * DD), [o, g] = make(c.width, c.height - m); g.drawImage(c, 0, 0, c.width, y, 0, 0, c.width, y); g.drawImage(c, 0, y + m, c.width, c.height - m - y, 0, y, c.width, c.height - m - y); return o; };
  const joined = (a, b, at = 0.5) => { const w = a.width, h = a.height, m = Math.round(w * at), [c, g] = make(w, h); g.drawImage(a, 0, 0, m, h, 0, 0, m, h); g.drawImage(b, m, 0, w - m, h, m, 0, w - m, h); return c; };
  // h: how tall it is. Where there is less room it ends sooner, and its picture with it. up: how far the picture is moved up in it, so that the face is in the part that is left
  function big(id, suit, seam, sig, h = H, up = 0) {
    const key = id + ':' + seam + ':' + h + ':' + up; if (bigs[key]) return bigs[key];
    const [c, g] = sheet(W, h), M = METAL[suit], P = pic(id), soft = q => { q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; }; soft(g);
    const loose = !!(sig && P.art); if (!loose) { g.fillStyle = css(COAL[1]); g.fillRect(0, 0, W, h); } if (loose); else if (P.art) g.drawImage(P.art, 4, 4 - up, AW, AH); else { const G = g.createRadialGradient(68, 70, 6, 68, 80, 110); G.addColorStop(0, css(M[1])); G.addColorStop(1, css(INK)); g.fillStyle = G; g.fillRect(4, 4, AW, AH); mark(g, suit, 44, 46, 6, css(M[2])); }          // (not here yet: its suit, for the moment it takes)
    // the panel's top edge leans like the game's own slabs
    if (seam != null) { const y0 = seam + 8, y1 = y0 - (W - 8) * 0.045, slope = (dy, y2, q) => { g.fillStyle = q; g.beginPath(); g.moveTo(4, y0 + dy); g.lineTo(W - 4, y1 + dy); g.lineTo(W - 4, y2 == null ? y1 + dy + 1 : y2); g.lineTo(4, y2 == null ? y0 + dy + 1 : y2); g.fill(); }, G = g.createLinearGradient(0, y1, 0, h - 4); G.addColorStop(0, 'rgba(15,11,12,0.56)'); G.addColorStop(1, 'rgba(15,11,12,0.74)'); slope(0, h - 4, G); slope(0, null, css(M[1])); }
    if (!sig) { const E = now(edges, 'b' + suit, () => bigEdge(suit)), F = h === H ? E : { c: shorter(E.c, H - h), hold: shorter(E.hold, H - h), w: W, h }; cut(g, F); put(g, F.c, 0, 0); }
    return (bigs[key] = { c, over: P.over, art: loose ? P.art : null });
  }
  // the bar the name sits on: leaning, its suit's metal, longer than the card is wide
  const plates = store();
  function plate(g, x, y, w, suit, two) {
    const h = 16, key = suit + w; if (two && !plates[key + two]) { plate(g, x, y, w, suit); plate(g, x, y, w, two); const at = 0.8, A = plates[key], [c, q] = make(A.width, A.height); q.drawImage(A, 0, 0); q.beginPath(); q.moveTo(A.width * at, 0); q.lineTo(A.width, 0); q.lineTo(A.width, A.height); q.lineTo(A.width * at - A.height * 0.35, A.height); q.clip(); q.clearRect(0, 0, A.width, A.height); q.drawImage(plates[two + w], 0, 0); plates[key + two] = c; }
    if (two) { put(g, plates[key + two], x - 3, y - 2); return; } if (!plates[key]) { const M = METAL[suit], [c, q] = sheet(w + 12, h + 4), lean = h * 0.35;
      const bar = (d, fill) => { q.fillStyle = fill; q.beginPath(); q.moveTo(3 + lean - d, 2 - d); q.lineTo(3 + lean + w + d, 2 - d); q.lineTo(3 + w + d, 2 + h + d); q.lineTo(3 - d, 2 + h + d); q.fill(); };
      bar(1, css(INK)); const G = q.createLinearGradient(0, 2, 0, 2 + h); G.addColorStop(0, css(M[4])); G.addColorStop(0.07, css(M[4])); G.addColorStop(0.1, css(M[3])); G.addColorStop(0.45, css(mix(M[3], M[2], 0.6))); G.addColorStop(0.8, css(M[2])); G.addColorStop(1, css(M[1])); bar(0, G);
      q.save(); q.beginPath(); q.moveTo(3 + lean, 2); q.lineTo(3 + lean + w, 2); q.lineTo(3 + w, 2 + h); q.lineTo(3, 2 + h); q.clip(); q.fillStyle = css(M[1]); for (const [e, t] of [[-9, 2], [-5, 1]]) { q.beginPath(); q.moveTo(3 + lean + w + e, 2 + 3); q.lineTo(3 + lean + w + e + t, 2 + 3); q.lineTo(3 + w + e + t + 1, 2 + h - 2); q.lineTo(3 + w + e + 1, 2 + h - 2); q.fill(); } q.restore(); plates[key] = c; }
    put(g, plates[key], x - 3, y - 2);
  }

  // ---- the suits' marks: shapes, not dots. n units to one of the old eight-by-eight dots
  const marks = store();
  const MARK = {
    blade: g => { g.save(); g.translate(4, 4); g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, -5.5); g.quadraticCurveTo(1.35, -3.9, 1.15, 1.5); g.lineTo(-1.15, 1.5); g.quadraticCurveTo(-1.35, -3.9, 0, -5.5); g.fill(); g.fillRect(-2.3, 1.9, 4.6, 1.05); g.fillRect(-0.6, 2.9, 1.2, 1.7); g.beginPath(); g.arc(0, 4.8, 0.85, 0, 7); g.fill(); g.restore(); },
    cup: g => { g.beginPath(); g.moveTo(0.3, 0.2); g.lineTo(7.7, 0.2); g.bezierCurveTo(7.7, 3.4, 6.2, 4.5, 4.75, 4.8); g.lineTo(4.75, 6.3); g.bezierCurveTo(5.4, 6.6, 6.5, 6.8, 6.7, 7.9); g.lineTo(1.3, 7.9); g.bezierCurveTo(1.5, 6.8, 2.6, 6.6, 3.25, 6.3); g.lineTo(3.25, 4.8); g.bezierCurveTo(1.8, 4.5, 0.3, 3.4, 0.3, 0.2); g.fill(); },
    leaf: g => { g.beginPath(); g.moveTo(8, 0); g.bezierCurveTo(8.5, 4.4, 6.2, 7.4, 1.9, 6.3); g.lineTo(0.7, 7.9); g.lineTo(0, 7.3); g.lineTo(1.3, 5.7); g.bezierCurveTo(-0.2, 2.4, 3, -0.4, 8, 0); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 0.55; g.beginPath(); g.moveTo(1.7, 6); g.quadraticCurveTo(3.4, 3.6, 6.3, 1.7); g.stroke(); g.globalCompositeOperation = 'source-over'; },
    stone: g => { g.beginPath(); g.moveTo(2.4, 0.3); g.lineTo(5.9, 0.3); g.lineTo(7.9, 3); g.lineTo(7.3, 6.4); g.lineTo(5.2, 7.8); g.lineTo(1.9, 7.6); g.lineTo(0.1, 5); g.lineTo(0.5, 2.2); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(2.4, 0.3); g.lineTo(3.3, 3); g.lineTo(7.9, 3); g.moveTo(3.3, 3); g.lineTo(1.9, 7.6); g.stroke(); g.globalCompositeOperation = 'source-over'; } };
  function mark(g, suit, x, y, n, col) { const key = suit + n + col; if (!marks[key]) { const [c, q] = make((8 * n + 2) * DD, (8 * n + 2) * DD); q.scale(DD * n, DD * n); q.translate(1 / n, 1 / n); q.fillStyle = q.strokeStyle = col; MARK[suit](q); marks[key] = c; } put(g, marks[key], x - 1, y - 1); }

  // ---- the little card, 44 x 56 with MG round it
  const faces = store();
  // (bare: without the picture, to lay over one that moves)
  function face(id, suit, sig, ink, two, bare) {
    const key = bare ? id + '*' : id; if (faces[key]) return faces[key];
    const [c, g] = sheet(CW + MG * 2, CH + MG * 2), [k, q] = sheet(CW, CH), M = METAL[suit], A = lit(id);
    if (!bare) { q.fillStyle = css(COAL[1]); q.fillRect(0, 0, CW, CH); } q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; if (bare); else if (A) q.drawImage(A, 2, 2, CW - 4, CH - 4); else { q.fillStyle = css(M[0]); q.fillRect(2, 2, CW - 4, CH - 4); mark(q, suit, 14, 20, 2, css(M[2])); }
    const edge = s => now(edges, 's' + s + !!sig, () => smallEdge(s, sig)), E = edge(suit), E2 = two && edge(two), F = two ? { c: joined(E.c, E2.c), hold: joined(E.hold, E2.hold), w: E.w, h: E.h } : E; if (!bare) cut(q, F); put(q, F.c, 0, 0); put(g, k, MG, MG);
    put(g, socket(suit, 19, false, [1, 1.5, 0.5]), MG - 4, MG - 4); const m2 = two || suit; put(g, socket(m2, 15, true, [1, 1, 0]), MG + CW - 13, MG + CH - 13); mark(g, m2, MG + CW - 9.5, MG + CH - 9.5, 1, two === 'cup' ? '#120d0e' : two ? '#f4e6cc' : ink);
    return (faces[key] = c);
  }
  // the little crown a special wears on its top edge
  const crowns = store();
  function crown(g, x, y, suit, dim, tier, two) {
    if (two) { const k2 = suit + two + !!dim; if (!crowns[k2]) { crown(g, x, y, suit, dim); crown(g, x, y, two, dim); crowns[k2] = joined(crowns[suit + !!dim], crowns[two + !!dim]); } put(g, crowns[k2], x - 7.5, y - 1); return; }
    if (tier === 'rare') { const k1 = suit + !!dim + 'gem'; if (!crowns[k1]) { const [c, q] = sheet(15, 9), M = METAL[suit], gem = (d, f) => { q.fillStyle = f; q.beginPath(); q.moveTo(7.5, 0.6 - d); q.lineTo(11.3 + d, 4.6); q.lineTo(7.5, 8.4 + d); q.lineTo(3.7 - d, 4.6); q.fill(); }; q.translate(0, 0.1); gem(0.6, css(INK)); gem(-0.3, css(M[dim ? 1 : 3])); q.fillStyle = css(M[dim ? 0 : 4]); q.beginPath(); q.moveTo(7.5, 1.4); q.lineTo(7.5, 4.6); q.lineTo(4.6, 4.6); q.fill(); q.fillStyle = css(M[dim ? 0 : 2]); q.beginPath(); q.moveTo(7.5, 7.6); q.lineTo(7.5, 4.6); q.lineTo(10.4, 4.6); q.fill(); crowns[k1] = c; } put(g, crowns[k1], x - 7.5, y - 1); return; }
    const key = suit + !!dim; if (!crowns[key]) { const [c, q] = sheet(15, 9), M = METAL[suit]; q.translate(7.5, 1.5); const path = () => { q.beginPath(); q.moveTo(-5, 0); q.lineTo(-2.2, 2.2); q.lineTo(0, -0.8); q.lineTo(2.2, 2.2); q.lineTo(5, 0); q.lineTo(3.8, 5.6); q.lineTo(-3.8, 5.6); q.closePath(); };
      q.lineJoin = 'round'; q.strokeStyle = css(INK); q.lineWidth = 2.4; path(); q.stroke(); const G = q.createLinearGradient(0, 0, 0, 6); G.addColorStop(0, '#fff2cc'); G.addColorStop(0.45, css(M[3])); G.addColorStop(1, css(M[2])); q.fillStyle = dim ? css(M[1]) : G; path(); q.fill(); q.fillStyle = dim ? css(M[0]) : '#fff2cc'; for (const u of [-1.8, 1.8]) { q.beginPath(); q.arc(u, 4, 0.7, 0, 7); q.fill(); } crowns[key] = c; }
    put(g, crowns[key], x - 7.5, y - 1);
  }
  // a frozen card: frost grown in from its edges, and a flake where the eye goes
  const ices = store();
  function frost(g, x, y) {
    if (!ices.c) { const [c, q] = sheet(CW, CH), rnd = (i, s) => { const n = Math.sin(i * 127.1 + s * 311.7) * 43758.5; return n - Math.floor(n); };
      q.save(); q.beginPath(); q.rect(1, 1, CW - 2, CH - 2); q.clip(); q.fillStyle = 'rgba(214,232,234,0.16)'; q.fillRect(0, 0, CW, CH);
      q.strokeStyle = 'rgba(244,250,248,0.7)'; q.lineCap = 'round'; const twig = (px, py, a, l, d) => { const ex = px + Math.cos(a) * l, ey = py + Math.sin(a) * l; q.lineWidth = d ? 0.5 : 0.9; q.beginPath(); q.moveTo(px, py); q.lineTo(ex, ey); q.stroke(); if (d < 2) for (const u of [0.4, 0.7]) for (const s of [-1, 1]) twig(px + (ex - px) * u, py + (ey - py) * u, a + s * 1.05, l * 0.36, d + 1); };
      for (let i = 0; i < 13; i++) { const e = i % 4, u = rnd(i, 1), px = e < 2 ? u * CW : e === 2 ? 0 : CW, py = e === 0 ? 0 : e === 1 ? CH : u * CH; twig(px, py, Math.atan2(CH / 2 - py, CW / 2 - px) + (rnd(i, 2) - 0.5), 5 + rnd(i, 3) * 5, 0); } q.restore();
q.translate(11, CH - 11); q.fillStyle = 'rgba(11,8,9,0.8)'; q.beginPath(); q.arc(0, 0, 8, 0, 7); q.fill(); q.strokeStyle = '#f4faf8'; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; q.lineWidth = 1.1; q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(a) * 5.8, Math.sin(a) * 5.8); q.stroke(); q.lineWidth = 0.8; for (const d of [-0.75, 0.75]) { q.beginPath(); q.moveTo(Math.cos(a) * 3.4, Math.sin(a) * 3.4); q.lineTo(Math.cos(a) * 3.4 + Math.cos(a + d) * 2.1, Math.sin(a) * 3.4 + Math.sin(a + d) * 2.1); q.stroke(); } }
      ices.c = c; }
    put(g, ices.c, x, y);
  }
  // ---- the back: ember on coal, three pots
  const backs = store();
  function pot(g, x, y, s) {          // (a pot of chips, 9 units wide at s = 1)
    g.save(); g.translate(x, y); g.scale(s, s); const body = d => { g.beginPath(); g.moveTo(-2.6 - d, -2.4); g.bezierCurveTo(-6 - d, -0.6, -5.2 - d, 4 + d, -2.4, 4 + d); g.lineTo(2.4, 4 + d); g.bezierCurveTo(5.2 + d, 4 + d, 6 + d, -0.6, 2.6 + d, -2.4); g.closePath(); g.fill(); };
    g.fillStyle = css(INK); body(1); g.beginPath(); g.ellipse(0, -3, 4.6, 1.9, 0, 0, 7); g.fill(); const G = g.createLinearGradient(-4, 0, 5, 3); G.addColorStop(0, '#ffd890'); G.addColorStop(0.35, '#ffb04a'); G.addColorStop(1, '#a8501a'); g.fillStyle = G; body(0);
    g.fillStyle = '#ffd890'; g.beginPath(); g.ellipse(0, -3, 3.7, 1.1, 0, 0, 7); g.fill(); g.fillStyle = '#6a2410'; g.beginPath(); g.ellipse(0, -2.9, 2.7, 0.6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,242,204,0.9)'; g.beginPath(); g.ellipse(-2.2, 0.4, 0.6, 1.5, 0.35, 0, 7); g.fill(); g.restore();
  }
  // (the Dealer's own: his green, edged in gold, with the stone from the card he keeps. kind 2, won in his second game)
  function gem(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); const poly = (P, c) => { g.fillStyle = c; g.beginPath(); P.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fill(); }, glow = g.createRadialGradient(0, 0, 2, 0, 0, 24); glow.addColorStop(0, 'rgba(120,255,176,0.55)'); glow.addColorStop(1, 'rgba(120,255,176,0)'); g.fillStyle = glow; g.fillRect(-24, -26, 48, 52);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = i % 2 ? 21 : 18; g.strokeStyle = i % 2 ? '#c88a2c' : '#7c4c12'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(Math.cos(a) * 14, Math.sin(a) * 16); g.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 1.05); g.stroke(); }
    poly([[0, -17.5], [12.5, 0], [0, 17.5], [-12.5, 0]], INK2); poly([[0, -15.6], [11, 0], [0, 15.6], [-11, 0]], '#ffd468'); poly([[0, -13.6], [9.4, 0], [0, 13.6], [-9.4, 0]], '#0a2a1c'); poly([[0, -12.6], [0, 0], [-8.6, 0]], '#8cffb8'); poly([[0, -12.6], [8.6, 0], [0, 0]], '#34b070'); poly([[-8.6, 0], [0, 0], [0, 12.6]], '#1f7a4c'); poly([[8.6, 0], [0, 12.6], [0, 0]], '#0f4a30'); poly([[0, -6.4], [4.4, 0], [0, 6.4], [-4.4, 0]], '#d8ffe4'); g.restore();
  }
  const INK2 = '#120d0e';
  // (2026-12-24, the Dealer's shop: three more, bought from him. Each goes with one of the cloths in threepots-look.js. They are painted in units from the middle of the card, u of
  // them to a dot of the 44 wide one, so the same back is sharp in a hand, on the shelf and held up large. small: the 18 x 24 one, which has room for one thing only)
  const rng = (i, s) => { const n = Math.sin(i * 127.1 + s * 311.7) * 43758.5; return n - Math.floor(n); }, fillG = (G, L) => { L.forEach(([a, c]) => G.addColorStop(a, c)); return G; };
  // a cherry blossom, r from its middle to the tip of a petal
  function bloom(g, x, y, r, a, pale) {
    g.save(); g.translate(x, y); g.rotate(a); const petal = q => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-0.72 * q, -0.34 * q, -0.6 * q, -0.98 * q, -0.17 * q, -q); g.lineTo(0, -0.85 * q); g.lineTo(0.17 * q, -q); g.bezierCurveTo(0.6 * q, -0.98 * q, 0.72 * q, -0.34 * q, 0, 0); };
    for (const pass of [0, 1]) for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * Math.PI * 0.4); if (!pass) { petal(r); g.lineJoin = 'round'; g.lineWidth = Math.max(0.7, r * 0.16); g.strokeStyle = 'rgba(58,14,34,0.9)'; g.stroke(); } else { petal(r); g.fillStyle = fillG(g.createRadialGradient(0, 0, r * 0.05, 0, -r * 0.2, r), pale ? [[0, '#e88aa6'], [0.35, '#fbd0da'], [1, '#fff6f4']] : [[0, '#c84a74'], [0.4, '#f49ab4'], [1, '#ffd6de']]); g.fill(); if (r > 5) { g.strokeStyle = 'rgba(200,74,116,0.35)'; g.lineWidth = r * 0.03; g.beginPath(); g.moveTo(0, -r * 0.2); g.lineTo(0, -r * 0.7); g.moveTo(-r * 0.05, -r * 0.2); g.lineTo(-r * 0.2, -r * 0.66); g.moveTo(r * 0.05, -r * 0.2); g.lineTo(r * 0.2, -r * 0.66); g.stroke(); } } g.restore(); }
    g.fillStyle = '#a82e58'; g.beginPath(); g.arc(0, 0, r * 0.13, 0, 7); g.fill(); if (r > 4) for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5 + 0.3, l = r * (i % 2 ? 0.42 : 0.32); g.strokeStyle = '#b83a64'; g.lineWidth = r * 0.035; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(q) * l, Math.sin(q) * l); g.stroke(); g.fillStyle = '#ffd468'; g.beginPath(); g.arc(Math.cos(q) * l, Math.sin(q) * l, r * 0.055, 0, 7); g.fill(); } g.restore();
  }
  const petalAt = (g, x, y, r, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r * 1.1, r * 0.2, -r * 0.7, -r, -r * 0.2, -r); g.lineTo(0, -r * 0.7); g.lineTo(r * 0.2, -r); g.bezierCurveTo(r * 0.7, -r, r * 1.1, r * 0.2, 0, r); g.fill(); g.restore(); };
  // a star of four points
  const star4 = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * 0.24 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  const crescent = (g, x, y, r, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 1.2147, 5.0685); g.arc(r * 0.42, 0, r * 0.94, 4.6364, 1.6468, true); g.closePath(); g.fill(); g.restore(); };
  const WARE = {
    3: { M: ['#3a1022', '#8a3a54', '#d47a90', '#f8bcc6', '#fff4f0'], ground: ['#5c1e3c', '#3a1026'], paint(g, small) {          // (Blossom: a branch from each end, and one flower where they meet)
      if (small) { for (const [x, y, r, a] of [[-15, -21, 4, 0.6], [15, 21, 4, 2], [15, -19, 3.4, 2.6], [-14, 19, 3.4, 1]]) petalAt(g, x, y, r, a, '#f49ab4'); bloom(g, 0, 0, 14.5, 0, true); return; }
      const half = () => { const wood = (P, w0, w1) => { for (const [k, c] of [[1.9, '#1c0812'], [1, '#6a3444'], [0.4, '#a8646c']]) { g.fillStyle = c; const at = t => { const q = 1 - t; return [q * q * q * P[0] + 3 * q * q * t * P[2] + 3 * q * t * t * P[4] + t * t * t * P[6], q * q * q * P[1] + 3 * q * q * t * P[3] + 3 * q * t * t * P[5] + t * t * t * P[7]]; }; g.beginPath(); const L = [], R = []; for (let i = 0; i <= 16; i++) { const t = i / 16, [x, y] = at(t), [x2, y2] = at(t + 0.01), l = Math.hypot(x2 - x, y2 - y) || 1, w = (w0 + (w1 - w0) * t) * (k > 1 ? 1 : k) + (k > 1 ? 0.5 : 0); L.push([x - (y2 - y) / l * w, y + (x2 - x) / l * w]); R.unshift([x + (y2 - y) / l * w, y - (x2 - x) / l * w]); } L.concat(R).forEach(([a, b]) => g.lineTo(a, b)); g.fill(); } };
        wood([-24, 24, -14, 21, -10, 14, -13, 3], 1.5, 0.5); wood([-15.5, 18, -8, 19.5, 0, 17, 5, 21.5], 0.9, 0.3); wood([-12.4, 9, -16, 5, -18, -1, -16.5, -6], 0.7, 0.25);
        for (const [x, y] of [[-16.4, -7.4], [6.4, 22.2]]) { g.fillStyle = '#5a1a34'; g.beginPath(); g.arc(x, y, 1.9, 0, 7); g.fill(); g.fillStyle = '#f49ab4'; g.beginPath(); g.arc(x, y, 1.45, 0, 7); g.fill(); } bloom(g, -14.6, 15.4, 5.6, 0.5); bloom(g, -3.8, 18.6, 4.6, 1.3); bloom(g, -13.8, 3.4, 4.2, 2.2, true); };
      for (const [x, y, r, a] of [[-9, -10, 1.7, 0.4], [-3, -14.5, 1.3, 2.2], [-11, -17, 1.2, 4], [9, 10, 1.7, 3.5], [3, 14.5, 1.3, 5.3], [11, 17, 1.2, 0.9], [-7, -21, 1.4, 1.2], [7, 21, 1.4, 4.3]]) petalAt(g, x, y, r, a, 'rgba(255,190,206,0.75)');
      half(); g.save(); g.rotate(Math.PI); half(); g.restore(); const G = fillG(g.createRadialGradient(0, 0, 2, 0, 0, 15), [[0, 'rgba(255,200,214,0.55)'], [1, 'rgba(255,200,214,0)']]); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); bloom(g, 0, 0, 10, 0, true); } },
    4: { M: ['#10162c', '#3e4c78', '#8a98c4', '#ccd6f0', '#ffffff'], ground: ['#101638', '#2c3a80'], paint(g, small) {          // (Moonlight: a crescent with the evening star in it, over water)
      if (small) { crescent(g, -1, 0, 15, -0.55, '#0a0e24'); crescent(g, -1, 0, 13.6, -0.55, '#e8eefc'); star4(g, 8, -4, 5.5, '#ffffff'); star4(g, -14, -19, 3, '#c0ccf0'); star4(g, 13, 18, 3, '#c0ccf0'); return; }
      const halo = fillG(g.createRadialGradient(0, -5, 4, 0, -5, 25), [[0, 'rgba(170,192,255,0.5)'], [0.5, 'rgba(120,146,232,0.2)'], [1, 'rgba(120,146,232,0)']]); g.fillStyle = halo; g.fillRect(-22, -28, 44, 56);
      for (let i = 0; i < 46; i++) { const x = (rng(i, 1) - 0.5) * 42, y = -27 + rng(i, 2) * 40, r = 0.18 + rng(i, 3) * 0.32; if (Math.hypot(x, y + 5) < 13) continue; g.fillStyle = `rgba(230,238,255,${0.45 + rng(i, 4) * 0.5})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      for (const r of [14.6, 17]) { g.strokeStyle = 'rgba(190,206,250,0.55)'; g.lineWidth = r > 15 ? 0.3 : 0.55; if (r > 15) g.setLineDash([0.5, 1.4]); g.beginPath(); g.arc(0, -5, r, 0, 7); g.stroke(); g.setLineDash([]); }
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, x = Math.cos(a) * 14.6, y = -5 + Math.sin(a) * 14.6, r = 1.75; g.fillStyle = '#0c1130'; g.beginPath(); g.arc(x, y, r + 0.5, 0, 7); g.fill(); g.fillStyle = '#4a5890'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); const k = i / 4; g.fillStyle = '#eef2ff'; g.beginPath(); if (i === 4) g.arc(x, y, r, 0, 7); else if (i && i < 4) { g.arc(x, y, r, -Math.PI / 2, Math.PI / 2); g.ellipse(x, y, Math.abs(1 - i / 2) * r, r, 0, Math.PI / 2, -Math.PI / 2, i < 2); } else if (i) { g.arc(x, y, r, Math.PI / 2, -Math.PI / 2); g.ellipse(x, y, Math.abs(1 - (8 - i) / 2) * r, r, 0, -Math.PI / 2, Math.PI / 2, i > 6); } g.fill(); }          // (the moon, all the way round from new to full and back)
      crescent(g, -0.6, -5, 9.8, -0.55, '#0a0e24'); crescent(g, -0.6, -5, 9, -0.55, fillG(g.createLinearGradient(-9, -12, 7, 5), [[0, '#ffffff'], [0.5, '#dce4fa'], [1, '#98a8dc']])); star4(g, 4.6, -8, 4, '#ffffff'); star4(g, 4.6, -8, 1.9, '#fff6d0');
      g.save(); g.beginPath(); g.rect(-22, 14.4, 44, 14); g.clip(); g.fillStyle = fillG(g.createLinearGradient(0, 14, 0, 28), [[0, '#2a3a86'], [1, '#0a0f2a']]); g.fillRect(-22, 14.4, 44, 14); for (let i = 0; i < 40; i++) { const y = 15.2 + Math.pow(rng(i, 6), 1.3) * 12, w = (1 + rng(i, 7) * 3.4) * (1 + (y - 14) * 0.08), x = (rng(i, 8) - 0.5) * (7 + (y - 14) * 1.3) + (i % 4 ? 0 : (rng(i, 9) - 0.5) * 30); g.fillStyle = i % 4 ? 'rgba(232,240,255,0.75)' : 'rgba(150,172,240,0.4)'; g.beginPath(); g.ellipse(x, y, w, 0.3, 0, 0, 7); g.fill(); } g.restore(); } },
    5: { M: ['#3a1408', '#a04e1c', '#ec9a40', '#ffd884', '#fffbe6'], ground: ['#4a2048', '#e8703c'], paint(g, small) {          // (First Light: the sun half up behind the hills, and one star still out)
      const hy = small ? 7 : 8.5, r = small ? 10 : 7.6; g.fillStyle = fillG(g.createLinearGradient(0, -28, 0, hy + 4), [[0, '#2e1a4a'], [0.4, '#7c2f5c'], [0.72, '#e0603e'], [0.92, '#ffb45a'], [1, '#ffe08c']]); g.fillRect(-23, -29, 46, 58);
      // (a few soft beams, wide and uneven, as light comes through a haze. Many thin ones, all alike, are a flag)
      for (const [a, w, k] of [[-2.72, 0.13, 0.3], [-2.12, 0.09, 0.24], [-1.84, 0.15, 0.3], [-1.12, 0.1, 0.26], [-0.5, 0.16, 0.3]]) { g.fillStyle = fillG(g.createRadialGradient(0, hy, r, 0, hy, 36), [[0, `rgba(255,232,170,${k})`], [1, 'rgba(255,210,140,0)']]); g.beginPath(); g.moveTo(0, hy); g.lineTo(Math.cos(a - w) * 60, hy + Math.sin(a - w) * 60); g.lineTo(Math.cos(a + w) * 60, hy + Math.sin(a + w) * 60); g.fill(); }
      if (!small) for (let i = 0; i < 5; i++) { const y = -13 + i * 4.2, x = [9, -11, 13, -6, -15][i], w = [7, 8, 6, 5, 7][i]; g.fillStyle = `rgba(255,${170 + i * 12},${140 + i * 6},0.5)`; g.beginPath(); g.ellipse(x, y, w, 0.55, 0, 0, 7); g.ellipse(x + 2.4, y - 0.8, w * 0.5, 0.45, 0, 0, 7); g.fill(); }
      const G = fillG(g.createRadialGradient(0, hy, r * 0.8, 0, hy, r * 2.4), [[0, 'rgba(255,244,190,0.85)'], [1, 'rgba(255,200,110,0)']]); g.fillStyle = G; g.fillRect(-23, -29, 46, 58); g.fillStyle = '#fff6cc'; g.beginPath(); g.arc(0, hy, r, 0, 7); g.fill(); g.fillStyle = '#fffdf0'; g.beginPath(); g.arc(0, hy, r * 0.78, 0, 7); g.fill();
      star4(g, small ? 11 : 10.5, small ? -17 : -18.5, small ? 4 : 2.6, '#fff8e0');
      const hill = (y0, amp, s, c, e) => { g.beginPath(); g.moveTo(-24, 30); for (let x = -24; x <= 24; x += 0.75) g.lineTo(x, y0 - amp * (Math.sin(x * 0.12 + s) + 0.5 * Math.sin(x * 0.27 + s * 2.1))); g.lineTo(24, 30); g.closePath(); g.fillStyle = c; g.fill(); if (e) { g.strokeStyle = e; g.lineWidth = 0.4; g.stroke(); } };
      if (small) { hill(hy + 4, 1.6, 0.6, '#3a1230'); return; } hill(hy + 2.6, 1.5, 0.4, '#9a3a48', '#ffc46a'); hill(hy + 6.6, 1.9, 2.6, '#5c1e40', '#f0804a'); hill(hy + 11.6, 1.6, 4.4, '#2a0e28', '#a83e48');
      for (let i = 0; i < 9; i++) { const x = -20 + i * 5 + rng(i, 5) * 3, y = hy + 11.4 - 1.6 * (Math.sin(x * 0.12 + 4.4) + 0.5 * Math.sin(x * 0.27 + 9.24)), t = 2.6 + rng(i, 6) * 2.4; if (Math.abs(x) < 4.5) continue; g.fillStyle = '#1c0a1e'; for (const [q, w] of [[0, 1.3], [0.3, 1.05], [0.6, 0.7]]) { g.beginPath(); g.moveTo(x - w, y - t * q + 0.6); g.lineTo(x, y - t * (q + 0.45)); g.lineTo(x + w, y - t * q + 0.6); g.fill(); } } } },
  };
  // the rim of a back: the same stepped corners as the Stone's edge, bright on top and dark underneath
  function rim(g, w, h, u, M) {
    const k = 3 * u, path = d => { g.beginPath(); const a = d, b = w - d, c = h - d, q = k * 0.62; for (const [x, y] of [[a + k, a], [b - k, a], [b - k, a + q * 0.8], [b - q * 0.8, a + q * 0.8], [b - q * 0.8, a + k], [b, a + k], [b, c - k], [b - q * 0.8, c - k], [b - q * 0.8, c - q * 0.8], [b - k, c - q * 0.8], [b - k, c], [a + k, c], [a + k, c - q * 0.8], [a + q * 0.8, c - q * 0.8], [a + q * 0.8, c - k], [a, c - k], [a, a + k], [a + q * 0.8, a + k], [a + q * 0.8, a + q * 0.8], [a + k, a + q * 0.8]]) g.lineTo(x, y); g.closePath(); };
    g.save(); g.globalCompositeOperation = 'destination-in'; path(0); g.fillStyle = '#000'; g.fill(); g.restore(); g.save(); path(0); g.clip(); g.lineJoin = 'miter'; const t = Math.max(0.75, u);
    path(t * 1.6); g.strokeStyle = css(INK); g.lineWidth = t * 3.3; g.stroke(); path(t * 1.65); g.strokeStyle = fillG(g.createLinearGradient(0, 0, w * 0.3, h), [[0, css(M[4])], [0.12, css(M[3])], [0.55, css(M[2])], [1, css(M[1])]]); g.lineWidth = t * 1.5; g.stroke(); path(t * 1.25); g.strokeStyle = fillG(g.createLinearGradient(0, 0, w * 0.2, h), [[0, 'rgba(255,255,255,0.85)'], [0.35, 'rgba(255,255,255,0.15)'], [1, 'rgba(0,0,0,0.35)']]); g.lineWidth = t * 0.35; g.stroke(); g.restore();
  }
  function backing(w, h, kind) {
    const [c, g] = sheet(w, h), B = WARE[kind], S = w < 30, u = w / CW, M = (B ? B.M : kind === 2 ? ['#3a2008', '#7c4c12', '#c88a2c', '#ffd468', '#fff8dc'] : ['#4a140c', '#8e2c14', '#d0541e', '#ff9a40', '#fff2cc']).map(rgb), two = B ? B.ground : kind === 2 ? ['#08241a', '#0e3a28'] : ['#3c100c', '#54180f'];
    if (B) { g.fillStyle = fillG(g.createLinearGradient(0, 0, 0, h), [[0, two[0]], [1, two[1]]]); g.fillRect(0, 0, w, h); } else { const n = 7 * u; g.fillStyle = two[0]; g.fillRect(0, 0, w, h); g.fillStyle = two[1]; for (let i = -12; i < 24; i += 2) { g.beginPath(); g.moveTo(i * n, 0); g.lineTo(i * n + n, 0); g.lineTo(i * n + n - h * 0.45, h); g.lineTo(i * n - h * 0.45, h); g.fill(); } }
    g.save(); g.translate(w / 2, h / 2); g.scale(u, u); if (B) B.paint(g, S);
    else if (kind === 2) gem(g, 0, 0, 1); else { const loz = (d, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(0, -23.8 - d); g.lineTo(20.5 + d, 0); g.lineTo(0, 23.8 + d); g.lineTo(-20.5 - d, 0); g.fill(); }; loz(0, css(INK)); loz(-1, fillG(g.createLinearGradient(-6, -20, 8, 22), [[0, css(M[4])], [0.4, css(M[3])], [1, css(M[1])]])); loz(-2.1, css(INK)); loz(-2.6, css(COAL[1])); for (const [x, y] of [[0, -7.4], [-6.6, 5], [6.6, 5]]) pot(g, x, y, 1); } g.restore();
    const G = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, h * 0.68); G.addColorStop(0, 'rgba(11,8,9,0)'); G.addColorStop(1, `rgba(11,8,9,${B ? 0.5 : 0.75})`); g.fillStyle = G; g.fillRect(0, 0, w, h); rim(g, w, h, S ? 0.55 : u, M); return c;
  }
  function back(w = CW, h = CH, kind = 1) {
    const key = w + 'x' + h + (kind > 1 ? 'k' + kind : ''); if (backs[key]) return backs[key]; if (WARE[kind] || w > 60) return (backs[key] = backing(w, h, kind));
    const [c, g] = sheet(w, h), S = w < 30, mine = kind > 1, M = (mine ? ['#3a2008', '#7c4c12', '#c88a2c', '#ffd468', '#fff8dc'] : ['#4a140c', '#8e2c14', '#d0541e', '#ff9a40', '#fff2cc']).map(rgb), n = S ? 4 : 7;
    g.fillStyle = mine ? '#08241a' : '#3c100c'; g.fillRect(0, 0, w, h); g.fillStyle = mine ? '#0e3a28' : '#54180f'; for (let i = -12; i < 24; i += 2) { g.beginPath(); g.moveTo(i * n, 0); g.lineTo(i * n + n, 0); g.lineTo(i * n + n - h * 0.45, h); g.lineTo(i * n - h * 0.45, h); g.fill(); }
    const G = g.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, h * 0.66); G.addColorStop(0, 'rgba(11,8,9,0)'); G.addColorStop(1, 'rgba(11,8,9,0.75)'); g.fillStyle = G; g.fillRect(0, 0, w, h);
    const F = forge(w, h, outline('stone', w, h, S ? 1.4 : 3), M, S ? [1, 1, 0] : [1, 1.5, 0.5], null);
    if (mine) gem(g, w / 2, h / 2, S ? 0.42 : 1); else if (S) for (const [x, y] of [[9, 8.6], [5.8, 15], [12.2, 15]]) pot(g, x, y, 0.55);
    else { const D = forge(w, h, (x, y) => Math.abs(x - w / 2 + 0.5) + Math.abs(y - h / 2 + 0.5) * 0.86 <= 20.5, M, [1, 1, 0.5], () => COAL[1]); put(g, D.c, 0, 0); for (const [x, y] of [[w / 2, h / 2 - 7.4], [w / 2 - 6.6, h / 2 + 5], [w / 2 + 6.6, h / 2 + 5]]) pot(g, x, y, 1); }
    cut(g, F); put(g, F.c, 0, 0); return (backs[key] = c);
  }
  // the edges take a moment to forge, so they are made while the title is up (first: what the page itself wants made, then the backs, which every duel opens on).
  // One job at a time; a job that comes in steps gets SLICE ms and then the screen has its turn, so this can run on into a duel and nobody sees it
  const SLICE = 6; let jobs = null;
  // (something is wanted before its turn: it goes to the front. False when there is no queue any more, and then whoever asks makes it at once)
  const soon = f => { if (!jobs) return false; jobs.unshift(f); return true; };
  function warm(first = []) {
    const L = first.concat(() => back(18, 24), () => back()), n = DD; let job = null;
    for (const s of ['blade', 'cup', 'leaf', 'stone']) L.push(...[[21, false, [1, 1.5, 0.5]], [15, true, [1, 1, 0]], [37, false, [1, 2, 1]]].map(a => () => slowly(sockets, s + a.join(''), () => socketing(s, ...a))), () => slowly(edges, 's' + s + false, () => smallEdge(s)), () => slowly(edges, 's' + s + true, () => smallEdge(s, true)),
      () => face('-' + s, s, false, '#fff'), () => face('+' + s, s, true, '#fff'), () => slowly(edges, 'b' + s, () => bigEdge(s)), () => big('-' + s, s, 120, false), () => typeof CardCrest !== 'undefined' && CardCrest.ready(s), () => typeof CardCrest !== 'undefined' && CardCrest.ready(s, 'gem'));
    jobs = L; const one = () => {
      if (DD !== n) return; if (!job) { if (!L.length) { if (jobs === L) jobs = null; return; } const r = L.shift()(); job = r && r.next ? r : null; }
      for (const t = performance.now(); job && performance.now() - t < SLICE;) if (job.next().done) job = null; setTimeout(one, SLICE); };
    setTimeout(one, 300); }
  return { get DD() { return DD; }, dots, put, mark, crown, frost, smooth, smoothing, finish, W, H, MG, METAL, big, plate, socket, face, back, bloom, petalAt, star4, crescent, shorter, warm, soon, fetch, pic, lit, FILES };
})();
