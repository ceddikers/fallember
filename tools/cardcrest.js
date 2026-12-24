'use strict';
// THE FRAMES OF THE SPECIAL CARDS (2026-12-23). The user: "can we make sure nothing looks tacky, including art and animation, or 'beta' but all polished and release worthy".
// The frames before this one (tools/cardframe.js) were drawn dot by dot at half the detail of the paintings inside them, so the best cards had the roughest edges.
// The ideas are the ones the user picked there, a dragon on the top edge and its wings along it, cast in the suit's metal. The making is new: every piece is a clean shape,
// lit from the top left, with a dark line round it and a bright line where the light catches, worked out finer than the screen and brought down.
//   legend   a dragon's head with its wings open along the top edge, corner plates, a stone under the card
//   gem      (a rare card) the same edge, and one cut stone in a setting
// Two suits: the left half in one metal and the right half in the other, joined down the middle of the dragon's face.
// What moves is small: one band of light crosses the metal every few seconds, the eyes and the stones burn a little brighter and a little lower.
const CardCrest = (() => {
  const W = 136, H = 192, OX = 24, OY = 48, FW = W + OX * 2, FH = H + OY + 16, CX = W / 2, TAU = Math.PI * 2;
  const INK = '#0b0809', rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), hex = q => `rgb(${q.map(v => Math.round(v)).join()})`, mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
  // each suit's metal, dark to light, and its stone: dark, body, light
  const M = {
    blade: ['#2a0b0a', '#5e1710', '#9c2c18', '#d2532c', '#f79a62', '#ffe2c0'], cup: ['#2c1406', '#6a390e', '#a8681a', '#dc9c30', '#ffd070', '#fff6d0'],
    leaf: ['#08200f', '#154526', '#2a7244', '#4ea26a', '#94d8a4', '#e4ffe0'], stone: ['#17161c', '#383842', '#62626e', '#94949e', '#cacad0', '#fbfaf4'] };
  const J = { blade: ['#4a2204', '#e09018', '#ffe08a'], cup: ['#4a0808', '#d8301c', '#ffa070'], leaf: ['#4a2204', '#e09018', '#ffe08a'], stone: ['#4a0808', '#d8301c', '#ffa070'] };
  const EYE = { blade: ['#ffb030', '#fff4c8'], cup: ['#ff5a24', '#ffe0a0'], leaf: ['#ffb030', '#fff4c8'], stone: ['#ff5a24', '#ffe0a0'] };

  // ---------------------------------------------------------------- how a piece of metal is made
  let g = null, m = null;
  const shape = d => new Path2D(d), lin = (x0, y0, x1, y1, stops) => { const G = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([e, c]) => G.addColorStop(e, c)); return G; };
  // (a dark line round it, its body, then light along the edges that face up and left and shade along the others)
  function piece(d, fill, o = {}) {
    const p = shape(d); g.lineJoin = 'round'; g.strokeStyle = o.ink || INK; g.lineWidth = o.line == null ? 1.7 : o.line; if (g.lineWidth) g.stroke(p); g.fillStyle = fill; g.fill(p);
    g.save(); g.clip(p); const w = o.edge == null ? 0.75 : o.edge; if (w) { g.lineWidth = w * 1.5; g.save(); g.translate(-w * 0.75, -w * 0.8); g.strokeStyle = o.lo || m[0]; g.globalAlpha = 0.75; g.stroke(p); g.restore(); g.save(); g.translate(w * 0.7, w * 0.8); g.strokeStyle = o.hi || m[4]; g.globalAlpha = o.ha == null ? 0.95 : o.ha; g.stroke(p); g.restore(); }
    if (o.over) o.over(p); g.restore();
  }
  const cut = (d, w, c) => { g.lineCap = 'round'; g.strokeStyle = c; g.lineWidth = w; g.stroke(shape(d)); };
  // the same piece on both sides of the middle: s is 1 on the right, -1 on the left, where the light is stronger
  const both = f => { for (const s of [1, -1]) { g.save(); g.translate(CX, 0); g.scale(s, 1); f(s); g.restore(); } };
  function stone(x, y, r, j, o = {}) {          // (a cut stone: a dark rim, eight sides, a bright table)
    const P = (k, a) => [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * (o.tall || 1)], ring = (k, off = 0) => 'M' + Array.from({ length: 8 }, (_, i) => P(k, (i + off) / 8 * TAU + TAU / 16).map(v => v.toFixed(3)).join()).join('L') + 'Z';
    g.fillStyle = INK; g.fill(shape(ring(1.22))); for (let i = 0; i < 8; i++) { const a0 = i / 8 * TAU + TAU / 16, a1 = a0 + TAU / 8, am = (a0 + a1) / 2, l = -Math.cos(am) * 0.55 - Math.sin(am) * 0.85, A = P(1, a0), B = P(1, a1), C = P(0.55, a1), D = P(0.55, a0); g.fillStyle = l > 0 ? mix(j[1], j[2], l * 0.85) : mix(j[1], j[0], -l * 0.85); g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C); g.lineTo(...D); g.closePath(); g.fill(); g.lineWidth = 0.2; g.strokeStyle = g.fillStyle; g.stroke(); }
    g.fillStyle = lin(x - r * 0.4, y - r * 0.5, x + r * 0.4, y + r * 0.5, [[0, mix(j[1], j[2], 0.75)], [0.5, j[1]], [1, mix(j[1], j[0], 0.45)]]); g.fill(shape(ring(0.57))); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.36 * (o.tall || 1), r * 0.2, r * 0.1, -0.7, 0, TAU); g.fill();
  }

  // ---------------------------------------------------------------- the edge, the same for both
  function edge(K) {
    const a = 3, b = 4, j = J[K];          // (three units outside the card and four over it)
    const ringOf = (o, i, c = 0) => { const q = (d, r) => `M${-d + r},${-d}H${W + d - r}L${W + d},${-d + r}V${H + d - r}L${W + d - r},${H + d}H${-d + r}L${-d},${H + d - r}V${-d + r}Z`; return q(o, c) + (i == null ? '' : ` M${i},${i}V${H - i}H${W - i}V${i}Z`); };
    g.fillStyle = INK; g.fill(shape(ringOf(a + 1, b + 0.6, 3)), 'evenodd');
    // four bars, meeting at a slant in the corners, each lit by which way it faces
    const bars = [[`M${-a},${-a}H${W + a}L${W - b},${b}H${b}Z`, 0, -a, 0, b, [m[4], m[3], m[2]]], [`M${-a},${-a}L${b},${b}V${H - b}L${-a},${H + a}Z`, -a, 0, b, 0, [m[4], m[3], m[2]]], [`M${W + a},${-a}V${H + a}L${W - b},${H - b}V${b}Z`, W - b, 0, W + a, 0, [m[3], m[2], m[1]]], [`M${-a},${H + a}L${b},${H - b}H${W - b}L${W + a},${H + a}Z`, 0, H - b, 0, H + a, [m[3], m[2], m[1]]]];
    g.save(); g.clip(shape(ringOf(a, null, 3))); for (const [d, x0, y0, x1, y1, c] of bars) { g.fillStyle = lin(x0, y0, x1, y1, [[0, c[0]], [0.45, c[1]], [1, c[2]]]); g.fill(shape(d)); } g.restore();
    // a channel sunk down the middle of it, with small scales cut in its floor
    g.save(); g.clip(shape(ringOf(1.3, 2.2)), 'evenodd'); g.fillStyle = m[0]; g.fillRect(-9, -9, W + 18, H + 18);
    g.lineWidth = 0.5; g.strokeStyle = m[2]; for (let v = -4; v < Math.max(W, H) + 6; v += 3.2) { for (const [x, y, dx, dy] of [[v, 0.45, 1, 0], [v, H - 0.45, 1, 0], [0.45, v, 0, 1], [W - 0.45, v, 0, 1]]) { g.beginPath(); if (dx) { g.moveTo(x, y - 1.9); g.quadraticCurveTo(x + 2.6, y, x, y + 1.9); } else { g.moveTo(x - 1.9, y); g.quadraticCurveTo(x, y + 2.6, x + 1.9, y); } g.stroke(); } } g.restore();
    // where the light catches it: along the outside at the top and left, along the inner lip at the bottom and right
    g.lineCap = 'butt'; const L = (d, w, c, al = 1) => { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = w; g.stroke(shape(d)); g.globalAlpha = 1; };
    L(`M${-a + 0.3},${H}V0L0,${-a + 0.3}H${W}`, 0.6, m[5], 0.9); L(`M${W - 2.2},2.4V${H - 2.2}H2.4`, 0.5, m[4], 0.8); L(`M${W + 1.3},-1V${H + 1.3}H-1`, 0.45, m[4], 0.45); L(`M2.1,${H - 3}V2.1H${W - 3}`, 0.5, INK, 0.6); L(`M-1.4,${H}V-1.4H${W}`, 0.45, INK, 0.55);
    L(`M${b},${b}H${W - b}V${H - b}H${b}Z`, 1, INK); 
    // corner plates
    for (const [x, y, sx, sy] of [[W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1], [0, 0, 1, 1]]) { const f = (u, v) => `${(x + (u - a) * sx).toFixed(2)},${(y + (v - a) * sy).toFixed(2)}`, d = `M${f(3, -0.8)}L${f(20, -0.8)}L${f(16.5, 3.4)}L${f(17.6, 5.4)}L${f(11, 7.6)}L${f(7.6, 11)}L${f(5.4, 17.6)}L${f(3.4, 16.5)}L${f(-0.8, 20)}L${f(-0.8, 3)}Z`;
      piece(d, lin(x + (sx < 0 ? -14 : -3), y + (sy < 0 ? -14 : -3), x + (sx < 0 ? 3 : 14), y + (sy < 0 ? 3 : 14), [[0, m[4]], [0.5, m[3]], [1, m[1]]]), { line: 1.4, edge: 0.6 }); cut(`M${f(3.6, 13)}L${f(6, 7.4)}L${f(7.4, 6)}L${f(13, 3.6)}`, 0.6, m[0]); const [cx, cy] = f(4, 4).split(',').map(Number); g.fillStyle = INK; g.beginPath(); g.arc(cx, cy, 1.9, 0, TAU); g.fill(); g.fillStyle = m[4]; g.beginPath(); g.arc(cx, cy, 1.3, 0, TAU); g.fill(); g.fillStyle = m[2]; g.beginPath(); g.arc(cx + 0.3, cy + 0.35, 0.95, 0, TAU); g.fill(); }
    // under the card: a stone held between two leaves of metal
    both(s => piece(`M1,${H - 3}L15,${H - 1.2}L20,${H + 1.4}L13,${H + 4.4}L5,${H + 5.4}L0,${H + 8.5}V${H - 3}Z`, lin(0, H - 4, 0, H + 8, [[0, m[s < 0 ? 4 : 3]], [0.6, m[2]], [1, m[1]]]), { line: 1.4, edge: 0.6 })); stone(CX, H + 1.4, 3.3, j);
  }

  // ---------------------------------------------------------------- the dragon
  function dragon(K) {
    const e = EYE[K];
    // its wings, open along the top edge: five blades a side, the long low ones in front
    both(s => { const tips = [[23, -20.5], [33, -17], [43, -12.4], [52, -7], [59, -0.6]]; tips.forEach(([x, y], i) => { const r = 1 + i * 1.5, d = `M6,${-10 + r}C${x * 0.42},${y - 5 + i * 1.3} ${x * 0.8},${y - 2.6 + i * 0.5} ${x},${y}C${x * 0.86},${y + 3.8} ${x * 0.62},${y + 6.4 - i * 0.2} ${x * 0.46},${y + 8.6 - i}L7,3Z`;
      piece(d, lin(x * 0.4, y - 4, x * 0.55, y + 9, [[0, m[s < 0 ? 4 : 3]], [0.42, m[s < 0 ? 3 : 2]], [1, m[1]]]), { line: 1.5, edge: 0.6, ha: 0.8 }); cut(`M9,${-7 + r}C${x * 0.45},${y - 0.6 + i * 1.1} ${x * 0.75},${y + 0.6 + i * 0.3} ${x * 0.93},${y + 0.5}`, 0.5, m[0]); });
      piece('M8,-3C20,-6 34,-3 47,1.2L43,5.4C30,2.6 18,2.4 6,5.6Z', lin(0, -5, 0, 6, [[0, m[s < 0 ? 4 : 3]], [0.5, m[2]], [1, m[1]]]), { line: 1.5, edge: 0.6 }); for (const u of [16, 23, 30, 37]) cut(`M${u},${-2.4 + (u - 16) * 0.12}L${u - 2.4},${2 + (u - 16) * 0.06}`, 0.5, m[0]); });
    // horns, swept out and up
    both(s => { piece('M3.6,-20C5.6,-27.5 13.6,-28.5 14.6,-42C21.6,-33 19.6,-22.6 10.4,-16.6Z', lin(4, -34, 18, -26, [[0, m[s < 0 ? 5 : 4]], [0.5, m[s < 0 ? 4 : 3]], [1, m[1]]]), { line: 1.6, edge: 0.7 }); for (const [x0, y0, x1, y1] of [[7.4, -24.8, 13, -20.4], [10.4, -27, 16, -23.6], [12.8, -30, 18, -28], [14.2, -34, 18.4, -33]]) cut(`M${x0},${y0}Q${(x0 + x1) / 2 + 1},${(y0 + y1) / 2 - 1.4} ${x1},${y1}`, 0.55, m[1]);
      piece('M8.6,-17.6C13,-20.5 18.6,-20.6 23.6,-24.4C22.6,-17.6 18,-13.4 11,-12.4Z', lin(9, -22, 20, -12, [[0, m[s < 0 ? 4 : 3]], [1, m[1]]]), { line: 1.4, edge: 0.6 });          // (the ear-spine)
      // the cheek, in three points
      piece('M9.6,-13L18.4,-9.6L12.6,-7.2L17,-1.6L10.8,-1.8L12,4.4L6.4,1.2L4.6,-6Z', lin(4, -12, 15, 2, [[0, m[s < 0 ? 3 : 2]], [1, m[1]]]), { line: 1.5, edge: 0.6 }); });
    // teeth, then the long nose over them
    both(() => { for (const [x, y, l, w] of [[4.4, 6.4, 5.4, 1.3], [6.4, 1.6, 3.8, 1.1]]) { g.fillStyle = INK; g.beginPath(); g.moveTo(x - w - 0.7, y - 1); g.lineTo(x + w + 0.6, y - 1); g.lineTo(x - 0.4, y + l + 1.3); g.fill(); g.fillStyle = '#efe2bc'; g.beginPath(); g.moveTo(x - w, y - 1); g.lineTo(x + w, y - 1); g.lineTo(x - 0.4, y + l); g.fill(); g.fillStyle = '#a88f62'; g.beginPath(); g.moveTo(x + w * 0.2, y - 1); g.lineTo(x + w, y - 1); g.lineTo(x - 0.4, y + l); g.fill(); } });
    both(s => { piece('M0,-23L4.6,-22.4L9.4,-17.4L10,-12.6L4,-8.4L3.2,-4.4L5.8,-0.6L6.8,4L5,8L0,10.6Z', lin(0, -20, 9, 6, [[0, m[s < 0 ? 4 : 2]], [0.55, m[s < 0 ? 3 : 2]], [1, m[1]]]), { line: 1.6, edge: 0.6, ha: s < 0 ? 0.9 : 0.5 }); });
    both(s => {
      g.fillStyle = m[s < 0 ? 5 : 3]; g.globalAlpha = s < 0 ? 1 : 0.95; g.fill(shape('M0,-21.6L2.2,-20.4L2.6,-10.6L1.6,-7L2,-1L2.6,3.4L1.4,6.4L0,7.4Z')); g.globalAlpha = 1; cut('M2.4,-19.6L2.8,-10.8L1.9,-7L2.3,-1L3,3.2', 0.45, m[1]);          // (the ridge of the nose)
      for (const y of [-4.6, -2.2, 0.2]) cut(`M2.6,${y}L4.6,${y + 1.5}`, 0.45, m[0]);
      g.fillStyle = INK; g.fill(shape('M2.6,3.6C3.6,2.4 5.4,3 5.8,4.6C5,5.6 3.4,5.4 2.6,3.6Z')); g.fill(shape('M2.9,-8.6L4,-11.4L10.6,-15.4L10.4,-12.2L6.4,-8.2L3.6,-7.4Z'));
      const E = lin(3, -8, 10, -13, [[0, e[0]], [0.45, e[1]], [1, e[0]]]); g.fillStyle = E; g.fill(shape('M4,-9.2L5,-10.9L9.6,-13.7L8.4,-11.2L6,-8.9Z')); g.fillStyle = INK; g.fill(shape('M6.6,-12.1L7.2,-12.4L7,-9.8L6.5,-9.4Z'));
      piece('M1.6,-13.2L3.6,-11.6L11.6,-17L13.6,-20.4L7.6,-18.8L3.2,-16.4Z', lin(2, -19, 10, -12, [[0, m[s < 0 ? 5 : 4]], [1, m[2]]]), { line: 1.1, edge: 0.5 }); });          // (the brow, hard down over the eye)
    for (const [y, r] of [[-26.6, 2.6], [-22.6, 2.2]]) piece(`M${CX},${y - r * 1.9}L${CX + r},${y + r}L${CX},${y + r * 1.7}L${CX - r},${y + r}Z`, lin(CX - r, y, CX + r, y, [[0, m[5]], [0.5, m[4]], [0.52, m[2]], [1, m[1]]]), { line: 1.2, edge: 0.4 });
    stone(CX, -16.6, 2.3, J[K], { tall: 1.35 });
  }

  // ---------------------------------------------------------------- one cut stone
  function gem(K) {
    both(s => { piece('M10,-3.6C18,-9.6 27,-7.4 33,-3.4C38,-0.4 43,0 48,-0.4L43,3.8C32,5.4 20,4.8 8,5.6Z', lin(0, -8, 0, 5, [[0, m[s < 0 ? 4 : 3]], [0.55, m[2]], [1, m[1]]]), { line: 1.5, edge: 0.65 }); cut('M14,-2.4C21,-5.6 27,-4 33,-0.6C36,1 39,1.5 42,1.4', 0.55, m[0]);
      piece('M8,-6C12,-13 19,-14.4 24.4,-13C20.4,-11.4 18.4,-9 17,-5.4C14,-5 11,-3 9,0Z', lin(8, -14, 20, -4, [[0, m[s < 0 ? 5 : 4]], [0.6, m[s < 0 ? 3 : 2]], [1, m[1]]]), { line: 1.4, edge: 0.6 }); });
    const c = 'M-13,-3L-10.4,-11L-4.6,-16.2L0,-19.4L4.6,-16.2L10.4,-11L13,-3L9,5.4L0,9.6L-9,5.4Z'; g.save(); g.translate(CX, 0); piece(c, lin(-10, -14, 10, 8, [[0, m[4]], [0.45, m[3]], [1, m[1]]]), { line: 1.7, edge: 0.8 }); g.fillStyle = m[0]; g.beginPath(); g.arc(0, -4.4, 8.4, 0, TAU); g.fill(); g.strokeStyle = m[4]; g.lineWidth = 0.5; g.globalAlpha = 0.7; g.beginPath(); g.arc(0, -4.4, 8.4, 0.3, 2.4); g.stroke(); g.globalAlpha = 1; g.restore();
    stone(CX, -4.4, 6.5, J[K]); for (const [x, y, a] of [[-7.4, -11, 0.8], [7.4, -11, -0.8], [-7.2, 2.2, 2.36], [7.2, 2.2, -2.36]]) { g.save(); g.translate(CX + x, y); g.rotate(a); piece('M-1.6,-2L1.6,-2L1.1,2.6L0,3.6L-1.1,2.6Z', lin(-1.6, 0, 1.6, 0, [[0, m[5]], [1, m[2]]]), { line: 1, edge: 0.3 }); g.restore(); }
  }

  // ---------------------------------------------------------------- made once for each metal and each size of dot
  const made = {}, blank = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function build(kind, a, b) {
    const D = CardFace.DD, key = [kind, a, b || '', D].join(); if (made[key]) return made[key];
    if (b) { const A = build(kind, a), B = build(kind, b), h = (p, q) => { const c = blank(p.width, p.height), n = p.width / 2, k = c.getContext('2d'); k.drawImage(p, 0, 0, n, p.height, 0, 0, n, p.height); k.drawImage(q, n, 0, n, p.height, n, 0, n, p.height); return c; }; return (made[key] = { c: h(A.c, B.c), shine: h(A.shine, B.shine), D }); }
    const Z = D > 2 ? 2 : 3, big = blank(FW * D * Z, FH * D * Z); g = big.getContext('2d'); m = M[a]; g.scale(D * Z, D * Z); g.translate(OX, OY); edge(a); (kind === 'gem' ? gem : dragon)(a);
    const down = s => { let q = s; const c = blank(FW * D, FH * D), k = c.getContext('2d'); k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high'; k.drawImage(q, 0, 0, c.width, c.height); return c; }, c = down(big), shine = blank(c.width, c.height), k = shine.getContext('2d');
    k.drawImage(c, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = m[5]; k.fillRect(0, 0, c.width, c.height); k.globalCompositeOperation = 'destination-in'; k.globalAlpha = 1; k.drawImage(c, 0, 0);
    g = null; return (made[key] = { c, shine, D });
  }
  function* ready(suit, kind = 'legend') { build(kind, suit); yield; }
  // For a card that is shorter than 192. The scales down its sides come every 3.2 units, so only some lengths can be taken out without a break in them (within half a unit, which nobody sees): fits() is the nearest of those that is enough
  const CUTS = [0, 3, 6, 10, 13, 16, 19, 22, 26, 29, 32, 35, 38, 42, 45, 48, 51, 54, 58, 61, 64, 67, 70, 74, 77, 80], fits = n => CUTS.find(c => c >= n), cutTo = (B, n) => { if (!n) return B; const L = B.short = B.short || {}; return L[n] || (L[n] = { c: CardFace.shorter(B.c, n, OY), shine: CardFace.shorter(B.shine, n, OY) }); };
  // x, y: the card's own corner. H1: how tall the card is
  function over(g2, x, y, t, suit, kind, suit2, H1 = H) {
    const FH = H1 + OY + 16, B = cutTo(build(kind, suit, suit2), H - H1), s = g2.imageSmoothingEnabled; g2.imageSmoothingEnabled = true; g2.imageSmoothingQuality = 'high'; g2.drawImage(B.c, x - OX, y - OY, FW, FH);
    // one band of light across the metal
    const every = kind === 'gem' ? 9 : 6.5, q = (t % every) / 1.5; if (q < 1) { const u = -40 + q * (W + H1 + 110), f = (d, w, al) => { g2.save(); g2.beginPath(); g2.moveTo(x + u + d, y - OY); g2.lineTo(x + u + d + w, y - OY); g2.lineTo(x + u + d + w - FH * 0.62, y - OY + FH); g2.lineTo(x + u + d - FH * 0.62, y - OY + FH); g2.clip(); g2.globalAlpha *= al; g2.drawImage(B.shine, x - OX, y - OY, FW, FH); g2.restore(); }; f(0, 5, 0.42); f(8, 2, 0.26); f(-3, 11, 0.14); }
    // the eyes, or the stone, breathing
    // (the transparency is put back as it was, never divided back: some browsers round it, a hair over 1 is refused, and the rest of the card stayed faded)
    const k = 0.5 + 0.5 * Math.sin(t * 1.7), was = g2.globalAlpha, glow = (cx, cy, r, c, a) => { const G = g2.createRadialGradient(cx, cy, 0, cx, cy, r); G.addColorStop(0, c); G.addColorStop(1, 'rgba(0,0,0,0)'); g2.globalAlpha = was * a; g2.globalCompositeOperation = 'lighter'; g2.fillStyle = G; g2.fillRect(cx - r, cy - r, r * 2, r * 2); g2.globalCompositeOperation = 'source-over'; g2.globalAlpha = was; };
    if (kind === 'gem') glow(x + CX, y - 4.4, 11, J[suit][1], 0.22 + 0.3 * k); else for (const z of [-1, 1]) glow(x + CX + 7 * z, y - 11.2, 6.5, EYE[z > 0 && suit2 ? suit2 : suit][0], 0.3 + 0.42 * k); glow(x + CX, y + H1 + 1.4, 6, J[suit][1], 0.15 + 0.25 * k);
    g2.imageSmoothingEnabled = s;
  }
  return { over, ready, build, fits, FW, FH, OX, OY };
})();
