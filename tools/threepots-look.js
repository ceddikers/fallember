'use strict';
// THREE POTS, what everything lies in (2026-12-23, the user: "make visuals look better"). The cards had become paintings, and round them the game was still flat black. So: a place behind every
// screen, painted in the same hand (it is one of the card pictures, far out of focus, with lights drifting through it); a table of wood, brass and cloth, a different cloth for each person you
// play; panels with some light on them; and pictures in the lists. The leaning blades and the lettering are the game's own and stay.
// It replaces three of the kit's pieces (slab, blade, backdrop) for this page alone.
const TPLook = (() => {
  const U = TPUI, { Stage, SLAB, CW, CH } = U, snap = U.snap;
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext('2d')]; };
  const store = () => { let k = 0, m = new Map(); return (key, f) => { if (k !== Stage.k + ':' + W + ':' + H) { k = Stage.k + ':' + W + ':' + H; m = new Map(); } let v = m.get(key); if (v === undefined) { v = f(); if (v) m.set(key, v); } return v; }; };
  const calm = () => typeof TPFeel !== 'undefined' && TPFeel.calm;

  // ---------------------------------------------------------------- the places
  // art: whose picture it is made from. at: which part of it, and how near. dim: darker, where words lie straight on it. glow: the colour of its lights. cloth: the middle of the table. thread: what is sewn on it
  const PLACE = {
    dealer: { art: 'b3', at: [0.9, 0.12, 1.1], glow: '255,140,70', cloth: [58, 142, 92], thread: '224,188,96' },
    gate: { art: 'xRoped', glow: '196,214,240', cloth: [82, 110, 140], thread: '206,214,226' },
    smith: { art: 'lToad', at: [0.5, 0, 1.3], glow: '255,120,44', cloth: [150, 62, 42], thread: '236,172,98' },
    scholar: { art: 'c1', glow: '255,204,120', cloth: [46, 96, 156], thread: '222,196,126' },
    spar: { art: 'l3', glow: '255,166,84', cloth: [112, 110, 50], thread: '232,202,120' },
    charm: { art: 'sMail', glow: '226,170,255', cloth: [116, 72, 154], thread: '230,190,236' },
    judge: { art: 'xSun', glow: '255,188,104', cloth: [84, 80, 100], thread: '230,186,104' },
    boss: { art: 'xAllIn', glow: '255,196,100', cloth: [30, 92, 74], thread: '246,208,108' },
    cup: { dim: 0.52, art: 'c3', at: [0.5, 0.04, 1], glow: '255,220,140', cloth: [146, 42, 56], thread: '246,212,130' },
    night: { art: 'cLamp', glow: '170,214,255' },
    title: { art: 'cFire', at: [0.7, 0.35, 1], glow: '255,150,64' }, deck: { art: 'bCold', at: [0.5, 0.95, 1], glow: '255,136,88' }, tricks: { art: 'xHoard', glow: '255,206,110', cloth: [58, 142, 92], thread: '224,188,96' }, rules: { dim: 0.56, art: 'b4', at: [0.9, 0.55, 1.1], glow: '255,180,110' }, options: { art: 'l2', at: [0.5, 0.6, 1], glow: '180,200,240' },
  };
  // (2026-12-24, the Dealer's shop: cloths of your own. The one you use lies on every table you sit down at, and a pattern is sewn into it. Each goes with one of the backs in cardface.js.
  // sew(g, T, over): T is { w, h, cx (the middles of the three pots), cy, rx, ry (the ring round the chips), X (the lines between the pots), th (its thread, by strength) }. over: a second time, on top of the lines)
  const { petalAt, star4, crescent } = CardFace, TAU = Math.PI * 2;
  // (a flower in outline: thread, not paint)
  const flower = (g, x, y, r, a, fill, line) => { g.save(); g.translate(x, y); g.rotate(a); for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); g.beginPath(); g.moveTo(0, -r * 0.16); g.bezierCurveTo(-0.5 * r, -0.42 * r, -0.56 * r, -0.94 * r, -0.17 * r, -r); g.lineTo(0, -0.84 * r); g.lineTo(0.17 * r, -r); g.bezierCurveTo(0.56 * r, -0.94 * r, 0.5 * r, -0.42 * r, 0, -r * 0.16); g.fillStyle = fill; g.fill(); if (r > 12) { g.strokeStyle = line; g.lineWidth = Math.max(0.6, r * 0.03); g.stroke(); g.beginPath(); for (const q of [-0.2, 0, 0.2]) { g.moveTo(q * r * 0.3, -r * 0.3); g.lineTo(q * r, -r * 0.6); } g.stroke(); } g.restore(); } g.fillStyle = line; g.beginPath(); g.arc(0, 0, r * (r > 12 ? 0.1 : 0.2), 0, 7); g.fill(); g.restore(); };
  // a cloud in outline: three humps on a flat foot
  const cloud = (g, x, y, r) => { g.beginPath(); g.moveTo(x - r * 1.7, y); g.quadraticCurveTo(x - r * 1.7, y - r * 0.6, x - r, y - r * 0.55); g.quadraticCurveTo(x - r * 0.7, y - r * 1.25, x, y - r * 1.05); g.quadraticCurveTo(x + r * 0.7, y - r * 1.2, x + r * 0.95, y - r * 0.5); g.quadraticCurveTo(x + r * 1.8, y - r * 0.5, x + r * 1.8, y); g.closePath(); };
  const CLOTH = {
    blossom: { cloth: [170, 82, 112], thread: '255,212,222', *sew(g, T, over) {
      const { w, h, cx, cy, rx, ry, X, th } = T, r0 = Math.min(rx, ry); if (over) { for (const x of X) flower(g, x, cy, Math.min(9, r0 * 0.3), 0.3, th(0.95), 'rgba(150,40,84,0.8)'); return; }
      cx.forEach((x, i) => flower(g, x, cy, r0 * 0.9, i * 0.25, th(0.13), th(0.34))); yield;
      for (let i = 0; i < 70; i++) { const x = hash2(i, 1, 71) * w, y = hash2(i, 2, 71) * h; petalAt(g, x, y, 1.6 + hash2(i, 3, 71) * 2.2, hash2(i, 4, 71) * 6.3, th(0.16 + hash2(i, 5, 71) * 0.26)); }
      for (const x of X) for (const m of [-1, 1]) flower(g, x + m * 1.5, cy + m * (cy - 22) * 0.62, Math.min(6, r0 * 0.2), m, th(0.5), th(0.8)); } },
    moon: { cloth: [52, 66, 142], thread: '206,220,255', *sew(g, T, over) {
      const { w, h, cx, cy, rx, ry, X, th } = T, r0 = Math.min(rx, ry); if (over) { for (const x of X) { star4(g, x, cy, Math.min(10, r0 * 0.34), 'rgba(14,18,50,0.7)'); star4(g, x, cy, Math.min(8.6, r0 * 0.3), th(0.95)); } return; }
      // (the middle pot is the full moon; it waxes on the left of it and wanes on the right)
      const m = r0 * 0.78; g.fillStyle = th(0.2); g.beginPath(); g.arc(cx[1], cy, m, 0, 7); g.fill(); g.strokeStyle = th(0.4); g.lineWidth = 0.6; g.stroke(); g.fillStyle = 'rgba(30,40,100,0.16)'; for (const [a, b, r] of [[-0.35, -0.3, 0.22], [0.3, 0.1, 0.3], [-0.2, 0.42, 0.16], [0.2, -0.5, 0.12]]) { g.beginPath(); g.arc(cx[1] + a * m, cy + b * m, r * m, 0, 7); g.fill(); }
      crescent(g, cx[0], cy, m, Math.PI - 0.35, th(0.26)); crescent(g, cx[2], cy, m, -0.35, th(0.26)); yield;
      for (let i = 0; i < 90; i++) { const x = hash2(i, 1, 72) * w, y = hash2(i, 2, 72) * h, b = hash2(i, 3, 72); if (b > 0.8) star4(g, x, y, 2.2 + b * 1.6, th(0.55)); else { g.fillStyle = th(0.25 + b * 0.4); g.beginPath(); g.arc(x, y, 0.35 + b * 0.45, 0, 7); g.fill(); } } yield;
      // (four small groups of stars, joined by a thread)
      for (let k = 0; k < 4; k++) { const x0 = w * [0.17, 0.42, 0.62, 0.86][k], y0 = k % 2 ? h - 26 : 26, P = Array.from({ length: 5 }, (_, i) => [x0 + (i - 2) * w * 0.034 + (hash2(k, i, 73) - 0.5) * 6, y0 + (hash2(k, i, 74) - 0.5) * 22]); g.strokeStyle = th(0.4); g.lineWidth = 0.6; g.setLineDash([2, 1.4]); g.beginPath(); P.forEach(([a, b]) => g.lineTo(a, b)); g.stroke(); g.setLineDash([]); for (const [a, b] of P) star4(g, a, b, 2.6, th(0.8)); } } },
    dawn: { cloth: [188, 100, 66], thread: '255,222,146', *sew(g, T, over) {
      const { w, h, cx, cy, rx, ry, X, th } = T, r0 = Math.min(rx, ry), m = r0 * 0.8, half = (x, y, r, on, line) => { g.fillStyle = on; g.beginPath(); g.arc(x, y, r, Math.PI, TAU); g.fill(); g.strokeStyle = line; g.lineWidth = Math.max(0.7, r * 0.035); g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 7; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22); g.lineTo(x + Math.cos(a) * r * (i % 2 ? 1.62 : 1.42), y + Math.sin(a) * r * (i % 2 ? 1.62 : 1.42)); g.stroke(); } for (const [d, q] of [[0, 1.5], [0.28, 1.05], [0.54, 0.6]]) { g.beginPath(); g.moveTo(x - r * q, y + r * d + r * 0.1); g.lineTo(x + r * q, y + r * d + r * 0.1); g.stroke(); } g.lineCap = 'butt'; };
      if (over) { for (const x of X) { const r = Math.min(6.4, r0 * 0.24); g.fillStyle = 'rgba(74,24,28,0.75)'; g.beginPath(); g.arc(x, cy, r * 1.9, 0, 7); g.fill(); half(x, cy + r * 0.3, r, th(1), th(1)); } return; }
      // (the sky before the sun is up: plum overhead, gold low down)
      const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, 'rgba(84,24,74,0.62)'); G.addColorStop(0.45, 'rgba(150,50,70,0.2)'); G.addColorStop(0.7, 'rgba(255,170,80,0.08)'); G.addColorStop(1, 'rgba(255,176,84,0.34)'); g.fillStyle = G; g.fillRect(0, 0, w, h); yield;
      // (hills along the foot, one behind the other, and clouds over them)
      for (let k = 0; k < 3; k++) { const y0 = h - 46 + k * 15; g.beginPath(); g.moveTo(-2, h + 2); for (let x = -2; x <= w + 4; x += 4) g.lineTo(x, y0 - 9 * Math.sin(x / w * (7 + k * 2) + k * 2.1) - 4 * Math.sin(x / w * 17 + k)); g.lineTo(w + 4, h + 2); g.closePath(); g.fillStyle = `rgba(74,20,48,${0.2 + k * 0.06})`; g.fill(); g.strokeStyle = th(0.42); g.lineWidth = 0.7; g.stroke(); } yield;
      for (let i = 0; i < 9; i++) { const x = (i + 0.2 + hash2(i, 1, 75) * 0.6) / 9 * w, y = 24 + hash2(i, 2, 75) * (cy - 30), r = 5 + hash2(i, 3, 75) * 5; cloud(g, x, y, r); g.fillStyle = th(0.1); g.fill(); g.strokeStyle = th(0.34); g.lineWidth = 0.6; g.stroke(); }
      half(cx[1], cy + m * 0.3, m * 0.62, th(0.3), th(0.42)); star4(g, cx[0], cy, m * 0.75, th(0.28)); star4(g, cx[0] + m * 0.62, cy - m * 0.5, m * 0.22, th(0.4));
      // (and on the other side, two birds on their way out)
      g.strokeStyle = th(0.45); g.lineCap = 'round'; for (const [a, b, q] of [[-0.1, 0.12, 0.5], [0.42, -0.36, 0.3]]) { const x = cx[2] + a * m, y = cy + b * m; g.lineWidth = Math.max(0.9, q * m * 0.12); g.beginPath(); g.moveTo(x - q * m, y - q * m * 0.5); g.quadraticCurveTo(x - q * m * 0.35, y - q * m * 0.62, x, y); g.quadraticCurveTo(x + q * m * 0.35, y - q * m * 0.62, x + q * m, y - q * m * 0.5); g.stroke(); } g.lineCap = 'butt'; } },
  };
  // which one a screen lies in: the table's, the one of whoever is chosen on the list, or the screen's own
  function where() {
    const n = Proto.name, M = window.TPMatch || (typeof TPMatch !== 'undefined' && TPMatch), S = Proto.screens; if (n === 'tpMatch' || (n === 'tpRules' && S.tpRules.from === 'tpMatch')) return M.trick ? 'tricks' : M.mode === 'cup' ? 'cup' : M.foe && PLACE[M.foe.id] ? M.foe.id : 'dealer';
    if (n === 'tpTown') { const f = S.tpTown.all()[S.tpTown.sel]; return f && PLACE[f.id] ? f.id : 'dealer'; }
    return { tpFields: 'dealer', tpTitle: 'title', tpCup: 'cup', tpNight: 'night', tpDeck: 'deck', tpPlans: 'deck', tpTricks: 'tricks', tpRules: 'rules', tpOptions: 'options', tpShop: 'dealer' }[n] || 'title';
  }
  // three soft passes over a few thousand dots: the same as a wide lens, on any browser (canvas has a blur of its own, but not in every phone)
  function soften(g, w, h, r) {
    let D; try { D = g.getImageData(0, 0, w, h); } catch (e) { return; } const d = D.data, line = new Float32Array(Math.max(w, h) * 3);
    const pass = (n, m, at, step) => { for (let j = 0; j < m; j++) { const o = at(j); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) line[i * 3 + c] = d[o + i * step + c]; for (let c = 0; c < 3; c++) { let s = 0; for (let i = -r; i <= r; i++) s += line[clamp(i, 0, n - 1) * 3 + c]; for (let i = 0; i < n; i++) { d[o + i * step + c] = s / (r * 2 + 1); s += line[Math.min(n - 1, i + r + 1) * 3 + c] - line[Math.max(0, i - r) * 3 + c]; } } } };
    for (let k = 0; k < 3; k++) { pass(w, h, j => j * w * 4, 4); pass(h, w, j => j * 4, w * 4); }
    // (blurring washes a picture out: its colours are brought back, and its darks)
    for (let i = 0; i < d.length; i += 4) { const y = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, q = 0.55 + 0.6 * Math.min(1, y / 150); for (let c = 0; c < 3; c++) d[i + c] = clamp((y + (d[i + c] - y) * 1.75) * q, 0, 255); } g.putImageData(D, 0, 0);
  }
  const places = store();
  function scene(id) {
    return places(id, () => {
      const im = CardFace.lit(PLACE[id].art); if (!im) return null; const [ax, ay, az] = PLACE[id].at || [0.5, 0.3, 1], iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, w = Stage.wide ? 320 : 180, h = Math.round(w * (H + 24) / (W + 24)), z = Math.max(w / iw, h / ih) * az, [c, g] = make(w, h); g.imageSmoothingQuality = 'high';
      g.drawImage(im, (w - iw * z) * ax, (h - ih * z) * ay, iw * z, ih * z); soften(g, w, h, 4);
      const [o, q] = make(W + 24, H + 24), B = o.width, A = o.height; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, B, A);
      // graded down, so that words can lie on it: dusk over all of it, the corners darker, the foot nearly black
      q.globalCompositeOperation = 'multiply'; q.fillStyle = '#b4aab0'; q.fillRect(0, 0, B, A); q.globalCompositeOperation = 'source-over'; q.fillStyle = `rgba(10,7,12,${PLACE[id].dim || 0.16})`; q.fillRect(0, 0, B, A);
      let G = q.createRadialGradient(B / 2, A * 0.38, A * 0.2, B / 2, A * 0.45, Math.max(B, A) * 0.72); G.addColorStop(0, 'rgba(8,5,9,0)'); G.addColorStop(1, 'rgba(8,5,9,0.7)'); q.fillStyle = G; q.fillRect(0, 0, B, A);
      G = q.createLinearGradient(0, A * 0.55, 0, A); G.addColorStop(0, 'rgba(8,5,9,0)'); G.addColorStop(1, 'rgba(8,5,9,0.6)'); q.fillStyle = G; q.fillRect(0, 0, B, A);
      return o;
    });
  }
  // a round light out of focus: brighter at its rim, as a lens makes them
  const discs = {}; const disc = col => discs[col] || (discs[col] = (() => { const [c, g] = make(64, 64), G = g.createRadialGradient(32, 32, 0, 32, 32, 31); G.addColorStop(0, `rgba(${col},0.34)`); G.addColorStop(0.78, `rgba(${col},0.42)`); G.addColorStop(0.9, `rgba(${col},0.7)`); G.addColorStop(1, `rgba(${col},0)`); g.fillStyle = G; g.fillRect(0, 0, 64, 64); return c; })());
  let now = null, was = null, since = -9;
  function draw() {
    const g = UI.g, t = Proto.t, id = where(); if (id !== now) { was = now; now = id; since = t; if (PLACE[id]) CardFace.lit(PLACE[id].art); }
    g.fillStyle = COAL[0]; g.fillRect(0, 0, W, H); const k = was ? clamp((t - since) / 0.45, 0, 1) : 1, dx = calm() ? 0 : Math.sin(t * 0.11) * 8, dy = calm() ? 0 : Math.cos(t * 0.083) * 6, a0 = g.globalAlpha; g.imageSmoothingEnabled = true;
    for (const [q, a] of [[k < 1 ? was : null, 1], [id, k]]) { const c = q && scene(q); if (!c || a <= 0) continue; g.globalAlpha = a0 * a; g.drawImage(c, -12 + dx, -12 + dy, W + 24, H + 24); } g.globalAlpha = a0;
    const P = PLACE[id], col = P.glow;
    // a leaning fall of light, as the band of embers used to lean
    { const br = 0.8 + 0.2 * Math.sin(t * 0.7), x = W * 0.62 + (calm() ? 0 : Math.sin(t * 0.13) * 20), G = g.createLinearGradient(x - 90, 0, x + 90, 60); G.addColorStop(0, `rgba(${col},0)`); G.addColorStop(0.5, `rgba(${col},${0.1 * br})`); G.addColorStop(1, `rgba(${col},0)`); g.fillStyle = G; g.beginPath(); g.moveTo(x - 60, 0); g.lineTo(x + 100, 0); g.lineTo(x + 100 - H * 0.55 + 90, H); g.lineTo(x - 60 - H * 0.55 - 90, H); g.fill(); }
    // the lights
    const D = disc(col); for (let i = 0; i < 15; i++) { const s = 9 + hash2(i, 1, 21) * 26, v = 1.6 + hash2(i, 2, 21) * 3.4, y = H + s - ((calm() ? 0 : t * v) + hash2(i, 3, 21) * (H + s * 2)) % (H + s * 2), x = hash2(i, 4, 21) * W + (calm() ? 0 : Math.sin(t * 0.2 + i * 1.7) * 9), a = (0.1 + 0.16 * hash2(i, 5, 21)) * (0.7 + 0.3 * Math.sin(t * (0.5 + hash2(i, 6, 21)) + i)); g.globalAlpha = a0 * a; g.drawImage(D, x - s, y - s, s * 2, s * 2); } g.globalAlpha = a0;
    if (!calm()) embers(g, t, 26);
    g.imageSmoothingEnabled = false;          // (the soft picture is done. Left on, it softened every word and slab drawn after it: "a lot seems.. blurry?", 2026-12-24)
    if (Proto.name !== 'tpMatch' && t - since > 0.25) { const f = next(id); if (f) ready(U.layout(f[1]), f[0]); }
  }
  // the table you are likely to sit down at next, from this screen, and how many cards a side it holds
  function next(id) { const n = Proto.name, S = Proto.screens, P = TP.parts, F = n === 'tpTown' ? S.tpTown.all()[S.tpTown.sel] : n === 'tpTitle' ? (TP.host && TP.host.at !== 'town' ? TP.FOES[0] : TP.FOES.find(f => !TP.save.won[f.id] && P.seated(f)) || TP.BOSS) : n === 'tpNight' && TP.save.night ? P.foeAt(TP.save.night.wins) : null; if (F) return PLACE[F.id] ? [F.id, F.house === 'four' && !(F.easy && !TP.save.won[F.id]) ? 4 : undefined] : null; return n === 'tpCup' || n === 'tpTricks' ? [id] : null; }

  // ---------------------------------------------------------------- slabs and blades with light on them
  // (their edges are cut clean now. In steps, as the kit cuts them, they looked rough beside the pictures)
  const shade = {}, tint = (c, k) => { const key = c + k; if (shade[key]) return shade[key]; const n = parseInt(c.slice(1), 16), f = v => Math.round(clamp(k > 0 ? v + (255 - v) * k : v * (1 + k), 0, 255)); return (shade[key] = `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`); }, HEX = /^#[0-9a-f]{6}$/i;
  const shape = (g, x, y, w, h, lean) => { g.beginPath(); g.moveTo(x + lean, y); g.lineTo(x + lean + w, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); };
  const slab0 = slab, blade0 = blade, steel0 = steel, COALS = { [SLAB]: 1, '#2c2022': 1, '#171012': 1, '#1d2a22': 1, '#3a1c10': 1 };
  slab = function (g, x, y, w, h, lean, color, tip = 0) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (tip || h < 1 || w < 1) { slab0(g, x, y, w, h, lean, color, tip); return; } if (color === U.SHADE) color = 'rgba(4,3,8,0.5)'; shape(g, x, y, w, h, lean);
    if (h < 9 || !HEX.test(color) || color === INK) { g.fillStyle = color; g.fill(); return; }
    const coal = COALS[color], G = g.createLinearGradient(0, y, 0, y + h); if (coal) { G.addColorStop(0, tint(color, 0.13)); G.addColorStop(Math.min(0.5, 16 / h), tint(color, 0.03)); G.addColorStop(1, tint(color, -0.28)); } else { G.addColorStop(0, tint(color, 0.16)); G.addColorStop(1, tint(color, -0.2)); }
    g.fillStyle = G; const a = g.globalAlpha; if (coal && h > 30) g.globalAlpha = a * 0.9; g.fill(); g.globalAlpha = a; g.fillStyle = coal ? 'rgba(255,226,190,0.17)' : 'rgba(255,240,215,0.3)'; g.fillRect(x + lean, y, w, 0.6);
  };
  blade = function (g, x, y, w, h, lean, tip, fn) {
    if (fn !== steel0 || h < 9) { blade0(g, x, y, w, h, lean, tip, fn); return; } x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const e = tip || 0, cut = () => { g.beginPath(); g.moveTo(x + lean, y); g.lineTo(x + lean + w - e, y); if (e) g.lineTo(x + lean / 2 + w, y + h / 2); g.lineTo(x + w - e, y + h); g.lineTo(x, y + h); g.closePath(); };
    // (the hot edge lights what is under it)
    { const G = g.createLinearGradient(0, y + h, 0, y + h + 7); G.addColorStop(0, 'rgba(255,120,44,0.3)'); G.addColorStop(1, 'rgba(255,120,44,0)'); g.fillStyle = G; g.fillRect(x + 2, y + h, w - e - 2, 7); }
    const G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, '#5c484a'); G.addColorStop(Math.min(0.3, 5 / h), '#3a2c2f'); G.addColorStop(Math.max(0.5, 1 - 9 / h), '#241b1e'); G.addColorStop(1, '#3a1a12'); cut(); g.fillStyle = G; g.fill(); g.save(); g.clip();
    g.fillStyle = 'rgba(255,232,206,0.5)'; g.fillRect(x, y, w + lean, 0.7); g.fillStyle = HOT[3]; g.fillRect(x, y + h - 3, w + lean, 1); g.fillStyle = HOT[2]; g.fillRect(x, y + h - 2, w + lean, 1); g.fillStyle = HOT[1]; g.fillRect(x, y + h - 1, w + lean, 1); g.restore();
  };
  backdrop = function () { draw(); };

  // ---------------------------------------------------------------- a picture in a row of a list, coming out of the dark at its right end
  const strips = store(), FOCUS = { xRoped: 0.24, lToad: 0.2, xHoard: 0.4, cLamp: 0.18, c1: 0.2, xSun: 0.22, sMail: 0.3, xPilgrim: 0.42 };
  function strip(id, x, y, w, h, o = {}) {
    const q = CardFace.pic(id), im = q && (q.art || CardFace.lit(id)); if (!im) return; const sw = Math.round(Math.min(w * 0.62, 210)), key = [id, sw, h, !!q.art].join(), g = UI.g, lean = o.lean == null ? 8 : o.lean;
    const c = strips(key, () => { const k = Stage.k, [c, g] = make(sw * k, h * k), iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, dh = sw * ih / iw; g.scale(k, k); g.imageSmoothingQuality = 'high'; const f = FOCUS[id] == null ? 0.28 : FOCUS[id]; g.drawImage(im, 0, clamp(h / 2 - dh * f, h - dh, 0), sw, dh);
      const G = g.createLinearGradient(0, 0, sw, 0); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(0.5, 'rgba(0,0,0,0.75)'); G.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = G; g.fillRect(0, 0, sw, h); g.globalCompositeOperation = 'source-atop'; const G2 = g.createLinearGradient(0, 0, 0, h); G2.addColorStop(0, 'rgba(14,8,10,0.42)'); G2.addColorStop(0.5, 'rgba(14,8,10,0.05)'); G2.addColorStop(1, 'rgba(14,8,10,0.4)'); g.fillStyle = G2; g.fillRect(0, 0, sw, h); return c; });
    g.save(); shape(g, x, y, w, h, lean); g.clip(); g.globalAlpha *= o.a == null ? 1 : o.a; g.drawImage(c, x + w + lean - sw, y, sw, h); g.restore();
  }

  // ---------------------------------------------------------------- the table
  // (It takes a third of a second to make one, which you would feel as you sit down. So it is made in small steps while you are still choosing whose table to sit at: ready())
  const tables = store(), M0 = 7, ro = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  // (mine: the cloth you use, or the one the shop is showing. '' is each table's own)
  const job = (L, id, mine = TP.save.cloth) => { const C = CLOTH[mine]; return tables([C ? 'cloth ' + mine : id, L.tw, L.th, L.pw, L.z, L.step, L.n].join(), () => ({ go: craft(L, C || (PLACE[id].cloth ? PLACE[id] : PLACE.dealer)), T: null })); };
  function table(L, id = where(), mine) { const J = job(L, id, mine); while (!J.T) { const s = J.go.next(); if (s.done) J.T = s.value; } return J.T; }
  function ready(L, id, mine, ms = 4) { const J = job(L, id, mine), t0 = performance.now(); while (!J.T && performance.now() - t0 < ms) { const s = J.go.next(); if (s.done) J.T = s.value; } return J.T; }
  function* craft(L, P) {
      const k = Stage.k, w = L.tw, h = L.th, R = L.rail, wide = L.wide, m = M0, [c, g] = make((w + m * 2) * k, (h + m * 2) * k), rgb = (f, a = 1) => `rgba(${P.cloth.map(v => Math.round(clamp(v * f, 0, 255))).join()},${a})`, th = a => `rgba(${P.thread},${a})`, lin = (x0, y0, x1, y1, S) => { const G = g.createLinearGradient(x0, y0, x1, y1); S.forEach(([a, q]) => G.addColorStop(a, q)); return G; }; g.scale(k, k); g.translate(m, m);
      const e = wide ? 3 : 1.5, X = -e, Y = -e, A = w + e * 2, B = h + e * 2, D = R + e;          // (the frame goes a little past where the table used to end)
      // the frame: four lengths of dark wood, mitred, with their grain running along them
      ro(g, X - 1, Y - 1, A + 2, B + 2, 7); g.fillStyle = 'rgba(6,3,5,0.9)'; g.fill(); g.save(); ro(g, X, Y, A, B, 6); g.clip();
      const side = function* (pts, G, along, len, across) { g.save(); g.beginPath(); pts.forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); g.clip(); g.fillStyle = G; g.fillRect(X, Y, A, B); for (let i = 0; i < len / 5; i++) { if (i % 20 === 19) yield; const u = hash2(i, along, 31) * len, v = hash2(i, along, 32) * D, n = 18 + hash2(i, along, 33) * 60, d = hash2(i, along, 34); g.strokeStyle = d < 0.6 ? `rgba(18,8,4,${0.18 + d * 0.3})` : `rgba(226,168,112,${(d - 0.6) * 0.34})`; g.lineWidth = 0.35 + d * 0.4; g.beginPath(); const p = (s, o) => (across ? [pts[0][0] < w / 2 && along === 2 ? X + v + o : X + A - v - o, Y + s] : [X + s, along === 0 ? Y + v + o : Y + B - v - o]); g.moveTo(...p(u, 0)); g.quadraticCurveTo(...p(u + n / 2, (hash2(i, along, 35) - 0.5) * 1.6), ...p(u + n, 0)); g.stroke(); } g.restore(); };
      const W0 = '#7a5236', W1 = '#54341f', W2 = '#351d11', W3 = '#1c0e08';
      yield* side([[X, Y], [X + A, Y], [X + A - D, Y + D], [X + D, Y + D]], lin(0, Y, 0, Y + D, [[0, '#9a6c48'], [0.12, W0], [0.75, W1], [1, W2]]), 0, A, false); yield* side([[X, Y + B], [X + A, Y + B], [X + A - D, Y + B - D], [X + D, Y + B - D]], lin(0, Y + B - D, 0, Y + B, [[0, W0], [0.2, W1], [0.8, W2], [1, W3]]), 1, A, false);
      yield* side([[X, Y], [X + D, Y + D], [X + D, Y + B - D], [X, Y + B]], lin(X, 0, X + D, 0, [[0, W0], [0.2, W1], [1, W2]]), 2, B, true); yield* side([[X + A, Y], [X + A - D, Y + D], [X + A - D, Y + B - D], [X + A, Y + B]], lin(X + A - D, 0, X + A, 0, [[0, W1], [0.7, W2], [1, W3]]), 3, B, true); g.restore();
      // a line of brass let into the wood, and the shadow the frame throws on the cloth
      if (D > 5) { const i = D * 0.46; ro(g, X + i, Y + i + 0.5, A - i * 2, B - i * 2, 4); g.strokeStyle = 'rgba(10,4,2,0.7)'; g.lineWidth = 1.1; g.stroke(); ro(g, X + i, Y + i, A - i * 2, B - i * 2, 4); g.strokeStyle = lin(0, 0, w, h, [[0, '#f0cc82'], [0.3, '#a8722e'], [0.55, '#e8bc6a'], [0.8, '#8a5a22'], [1, '#c89a4c']]); g.lineWidth = 0.75; g.stroke(); }
      ro(g, R - 1.2, R - 1.2, w - R * 2 + 2.4, h - R * 2 + 2.4, 3); g.fillStyle = '#080406'; g.fill(); ro(g, R, R, w - R * 2, h - R * 2, 2.5); g.fillStyle = rgb(0.24); g.fill(); g.save(); g.clip();
      // the cloth, lit from above by one lamp, with a pool of light on each pot
      { g.save(); g.translate(w / 2, h * 0.46); g.scale(w / h * 0.9, 1); const G = g.createRadialGradient(0, 0, 0, 0, 0, h * 0.72); G.addColorStop(0, rgb(0.62)); G.addColorStop(0.6, rgb(0.42)); G.addColorStop(1, rgb(0.24, 0)); g.fillStyle = G; g.fillRect(-w, -h, w * 2, h * 2); g.restore(); }
      for (let p = 0; p < 3; p++) { yield; const cx = L.px(p) - L.tx + L.pw / 2, r = Math.max(L.pw, h) * 0.52; g.save(); g.translate(cx, L.mid - L.ty); g.scale(Math.min(1, L.pw / h * 1.35), 1); const G = g.createRadialGradient(0, 0, 2, 0, 0, r); G.addColorStop(0, rgb(1.02, 0.9)); G.addColorStop(0.45, rgb(0.72, 0.6)); G.addColorStop(1, rgb(0.4, 0)); g.fillStyle = G; g.fillRect(-w, -h, w * 2, h * 2); g.restore(); }
      // its weave
      yield; for (let y = R; y < h - R; y += 1.6) { g.fillStyle = `rgba(255,255,255,${0.012 + 0.016 * hash2(y * 10 | 0, 1, 41)})`; g.fillRect(R, y, w - R * 2, 0.5); g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(R, y + 0.8, w - R * 2, 0.5); } yield; for (let x = R; x < w - R; x += 1.6) { g.fillStyle = `rgba(0,0,0,${0.02 + 0.03 * hash2(x * 10 | 0, 2, 41)})`; g.fillRect(x, R, 0.5, h - R * 2); }
      for (let i = 0; i < w * h / 26; i++) { if (i % 500 === 0) yield; g.fillStyle = i % 2 ? rgb(1.5, 0.09) : 'rgba(4,4,8,0.12)'; g.fillRect(hash2(i, 1, 6) * w, hash2(i, 2, 6) * h, 1, 0.45); }
      g.fillStyle = lin(0, R, 0, R + 16, [[0, 'rgba(3,2,5,0.78)'], [1, 'rgba(3,2,5,0)']]); g.fillRect(0, R, w, 16); g.fillStyle = lin(R, 0, R + 10, 0, [[0, 'rgba(3,2,5,0.5)'], [1, 'rgba(3,2,5,0)']]); g.fillRect(R, 0, 10, h); g.fillStyle = lin(w - R - 10, 0, w - R, 0, [[0, 'rgba(3,2,5,0)'], [1, 'rgba(3,2,5,0.35)']]); g.fillRect(w - R - 10, 0, 10, h); g.restore();
      // what is sewn on it: a lozenge, a stitched line between the pots, and a ring for the chips
      const loz = (x, y, r, a) => { g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.moveTo(x, y - r + 0.6); g.lineTo(x + r, y + 0.6); g.lineTo(x, y + r + 0.6); g.lineTo(x - r, y + 0.6); g.fill(); g.fillStyle = th(a); g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill(); };
      const own = P.sew && { w, h, cx: [0, 1, 2].map(p => L.px(p) - L.tx + L.pw / 2), cy: L.mid - L.ty, rx: L.pw * 0.45, ry: Math.min(wide ? 40 : L.pw * 0.45, L.gapMid * 0.62), X: [1, 2].map(p => L.px(p) - L.tx - L.gap / 2), th }, sewn = function* (over) { if (!own) return; g.save(); g.beginPath(); g.rect(R, R, w - R * 2, h - R * 2); g.clip(); yield* P.sew(g, own, over); g.restore(); };
      yield; yield* sewn(false);
      for (let p = 0; p < 3; p++) { yield; const x = L.px(p) - L.tx, cx = x + L.pw / 2, cy = L.mid - L.ty, rx = L.pw * 0.45, ry = Math.min(wide ? 40 : L.pw * 0.45, L.gapMid * 0.62);
        if (p) { const X1 = x - L.gap / 2; g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.3; g.setLineDash([3.4, 2.4]); g.beginPath(); g.moveTo(X1 + 0.5, R + 9.5); g.lineTo(X1 + 0.5, h - R - 9); g.stroke(); g.strokeStyle = th(0.6); g.lineWidth = 0.9; g.beginPath(); g.moveTo(X1, R + 9); g.lineTo(X1, h - R - 9); g.stroke(); g.setLineDash([]); loz(X1, R + 5, 2.2, 0.75); loz(X1, h - R - 5, 2.2, 0.75); }
        g.strokeStyle = 'rgba(0,0,0,0.26)'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy + 0.7, rx, ry, 0, 0, 7); g.stroke(); g.strokeStyle = th(0.5); g.lineWidth = 0.9; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke(); g.strokeStyle = th(0.26); g.lineWidth = 0.55; g.beginPath(); g.ellipse(cx, cy, rx - 3, ry - 3, 0, 0, 7); g.stroke(); for (const s of [-1, 1]) loz(cx + s * rx, cy, 2.4, 0.7);
        // the places for the cards: pressed into the cloth
        for (const pl of [1, 0]) for (let i = 0; i < L.n; i++) { const [sx, sy] = L.slot(p, pl, i), a = sx - L.tx, b = sy - L.ty, cw = CW * L.z, chh = CH * L.z; if (!(L.step >= cw || !i)) continue; const bw = (L.step >= cw ? cw : cw + L.step * (L.n - 1)) - 2; ro(g, a + 1, b + 1, bw, chh - 2, 2.5); g.fillStyle = lin(0, b, 0, b + chh, [[0, 'rgba(2,3,6,0.42)'], [0.25, 'rgba(2,3,6,0.26)'], [1, 'rgba(2,3,6,0.16)']]); g.fill(); g.strokeStyle = lin(0, b, 0, b + chh, [[0, 'rgba(0,0,0,0.5)'], [0.5, th(0.22)], [1, th(0.42)]]); g.lineWidth = 0.7; g.stroke(); } }
      yield* sewn(true);
      // brass on the corners, each held by a nail, and nails along the wood
      const brass = (x, y, r) => { g.fillStyle = 'rgba(8,4,4,0.6)'; g.beginPath(); g.arc(x, y + 0.5, r + 0.5, 0, 7); g.fill(); const G = g.createRadialGradient(x - r * 0.35, y - r * 0.4, 0.1, x, y, r); G.addColorStop(0, '#fff6d8'); G.addColorStop(0.4, '#e0a850'); G.addColorStop(1, '#5a3810'); g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
      const n = wide ? 17 : 11; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.save(); g.translate(i ? X + A : X, j ? Y + B : Y); g.scale(i ? -1 : 1, j ? -1 : 1); const q = D * 0.86, path = d => { g.beginPath(); g.moveTo(-d, 4); g.quadraticCurveTo(-d, -d, 4, -d); g.lineTo(n, -d); g.lineTo(n + 2.5, q / 2); g.lineTo(n, q + d); g.lineTo(q + 2, q + d); g.lineTo(q + d, q + 2); g.lineTo(q + d, n); g.lineTo(q / 2, n + 2.5); g.lineTo(-d, n); g.closePath(); }; path(0.8); g.fillStyle = 'rgba(8,3,3,0.75)'; g.fill(); path(0); g.fillStyle = lin(0, 0, n, n, j ? [[0, '#a87432'], [0.5, '#7a4e1c'], [1, '#4a2c0e']] : [[0, '#ffe2a0'], [0.4, '#cf9846'], [1, '#7a4e1c']]); g.fill(); g.strokeStyle = 'rgba(255,240,200,0.4)'; g.lineWidth = 0.5; g.stroke(); g.restore(); brass((i ? X + A - D * 0.45 : X + D * 0.45), (j ? Y + B - D * 0.45 : Y + D * 0.45), wide ? 1.9 : 1.3); }
      return { c, m };
  }
  function drawTable(L, y) { const g = UI.g, T = table(L); for (let i = 4; i > 0; i--) { g.fillStyle = `rgba(3,2,5,${0.13})`; g.beginPath(); g.roundRect(L.tx - i * 1.5, y - i + 5, L.tw + i * 3, L.th + i * 2.5, 8); g.fill(); } g.drawImage(T.c, L.tx - T.m, snap(y) - T.m, L.tw + T.m * 2, L.th + T.m * 2); }
  // the rack at the table's side for what has happened: the same wood, brass and cloth, and on a wide screen two brass hinges hold it to the table. L.past: where its cloth is
  const racks = store(), RD = 3.6, clothOf = () => CLOTH[TP.save.cloth] || (PLACE[where()].cloth ? PLACE[where()] : PLACE.dealer), thread = a => `rgba(${clothOf().thread},${a})`;
  function rack(L) { const P = clothOf(), q = L.past, w = TPHist.TW + 1; return racks([P.cloth, w, q.h, L.wide].join(), () => {
    const k = Stage.k, m = 6, h = q.h, D = RD, [c, g] = make((w + D * 2 + m * 2) * k, (h + D * 2 + m * 2) * k), rgb = (f, a = 1) => `rgba(${P.cloth.map(v => Math.round(clamp(v * f, 0, 255))).join()},${a})`, lin = (x0, y0, x1, y1, S) => { const G = g.createLinearGradient(x0, y0, x1, y1); S.forEach(([a, b]) => G.addColorStop(a, b)); return G; }; g.scale(k, k); g.translate(m + D, m + D); const X = -D, Y = -D, A = w + D * 2, B = h + D * 2;
    for (let i = 3; i > 0; i--) { g.fillStyle = 'rgba(3,2,5,0.14)'; ro(g, X - i, Y - i + 3, A + i * 2, B + i * 2 - 1, 6); g.fill(); } ro(g, X - 0.8, Y - 0.8, A + 1.6, B + 1.6, 4.6); g.fillStyle = 'rgba(6,3,5,0.9)'; g.fill(); g.save(); ro(g, X, Y, A, B, 4); g.clip();
    const side = (pts, G, up, s) => { g.save(); g.beginPath(); pts.forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); g.clip(); g.fillStyle = G; g.fillRect(X, Y, A, B); const n = up ? B : A; for (let i = 0; i < n / 4; i++) { const u = hash2(i, s, 61) * n, v = hash2(i, s, 62) * D, l = 14 + hash2(i, s, 63) * 40, d = hash2(i, s, 64), p = up ? [(s === 2 ? X : X + A - D) + v, Y + u] : [X + u, (s ? Y + B - D : Y) + v]; g.strokeStyle = d < 0.6 ? `rgba(18,8,4,${0.18 + d * 0.3})` : `rgba(226,168,112,${(d - 0.6) * 0.34})`; g.lineWidth = 0.4; g.beginPath(); g.moveTo(...p); g.lineTo(up ? p[0] : p[0] + l, up ? p[1] + l : p[1]); g.stroke(); } g.restore(); };
    side([[X, Y], [X + A, Y], [X + A - D, Y + D], [X + D, Y + D]], lin(0, Y, 0, 0, [[0, '#a4744e'], [0.4, '#6a4529'], [1, '#351d11']]), false, 0); side([[X, Y + B], [X + A, Y + B], [X + A - D, Y + B - D], [X + D, Y + B - D]], lin(0, h, 0, Y + B, [[0, '#7a5236'], [0.4, '#54341f'], [1, '#1c0e08']]), false, 1);
    side([[X, Y], [X + D, Y + D], [X + D, Y + B - D], [X, Y + B]], lin(X, 0, 0, 0, [[0, '#8a5e3e'], [0.4, '#54341f'], [1, '#351d11']]), true, 2); side([[X + A, Y], [X + A - D, Y + D], [X + A - D, Y + B - D], [X + A, Y + B]], lin(w, 0, X + A, 0, [[0, '#5c3a23'], [0.6, '#45291a'], [1, '#1c0e08']]), true, 3); g.restore();
    { const i = D * 0.48; ro(g, X + i, Y + i + 0.4, A - i * 2, B - i * 2, 2.6); g.strokeStyle = 'rgba(10,4,2,0.6)'; g.lineWidth = 0.9; g.stroke(); ro(g, X + i, Y + i, A - i * 2, B - i * 2, 2.6); g.strokeStyle = lin(0, 0, w, h, [[0, '#f0cc82'], [0.3, '#a8722e'], [0.55, '#e8bc6a'], [0.8, '#8a5a22'], [1, '#c89a4c']]); g.lineWidth = 0.6; g.stroke(); }
    // the cloth, lit from above
    ro(g, -0.7, -0.7, w + 1.4, h + 1.4, 1.8); g.fillStyle = '#080406'; g.fill(); ro(g, 0, 0, w, h, 1.4); g.fillStyle = rgb(0.2); g.fill(); g.save(); g.clip(); { const G = g.createRadialGradient(w / 2, 0, 0, w / 2, 0, h * 0.8); G.addColorStop(0, rgb(0.62)); G.addColorStop(0.5, rgb(0.4, 0.8)); G.addColorStop(1, rgb(0.24, 0)); g.fillStyle = G; g.fillRect(0, 0, w, h); }
    for (let y = 0; y < h; y += 1.6) { g.fillStyle = `rgba(255,255,255,${0.012 + 0.016 * hash2(y * 10 | 0, 1, 41)})`; g.fillRect(0, y, w, 0.5); g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(0, y + 0.8, w, 0.5); } for (let x = 0; x < w; x += 1.6) { g.fillStyle = `rgba(0,0,0,${0.02 + 0.03 * hash2(x * 10 | 0, 2, 41)})`; g.fillRect(x, 0, 0.5, h); }
    g.fillStyle = lin(0, 0, 0, 12, [[0, 'rgba(3,2,5,0.75)'], [1, 'rgba(3,2,5,0)']]); g.fillRect(0, 0, w, 12); g.fillStyle = lin(0, 0, 5, 0, [[0, 'rgba(3,2,5,0.5)'], [1, 'rgba(3,2,5,0)']]); g.fillRect(0, 0, 5, h); g.fillStyle = lin(w - 5, 0, w, 0, [[0, 'rgba(3,2,5,0)'], [1, 'rgba(3,2,5,0.35)']]); g.fillRect(w - 5, 0, 5, h); g.restore();
    // brass: a corner on each, and the hinges
    const nail = (x, y, r) => { g.fillStyle = 'rgba(8,4,4,0.6)'; g.beginPath(); g.arc(x, y + 0.4, r + 0.4, 0, 7); g.fill(); const G = g.createRadialGradient(x - r * 0.35, y - r * 0.4, 0.1, x, y, r); G.addColorStop(0, '#fff6d8'); G.addColorStop(0.4, '#e0a850'); G.addColorStop(1, '#5a3810'); g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.save(); g.translate(i ? X + A : X, j ? Y + B : Y); g.scale(i ? -1 : 1, j ? -1 : 1); const n = 8, q = D * 0.92, path = d => { g.beginPath(); g.moveTo(-d, 2.6); g.quadraticCurveTo(-d, -d, 2.6, -d); g.lineTo(n, -d); g.lineTo(n + 1.6, q / 2); g.lineTo(n, q + d); g.lineTo(q + 1, q + d); g.lineTo(q + d, q + 1); g.lineTo(q + d, n); g.lineTo(q / 2, n + 1.6); g.lineTo(-d, n); g.closePath(); }; path(0.6); g.fillStyle = 'rgba(8,3,3,0.75)'; g.fill(); path(0); g.fillStyle = lin(0, 0, n, n, j ? [[0, '#a87432'], [0.5, '#7a4e1c'], [1, '#4a2c0e']] : [[0, '#ffe2a0'], [0.4, '#cf9846'], [1, '#7a4e1c']]); g.fill(); g.strokeStyle = 'rgba(255,240,200,0.4)'; g.lineWidth = 0.4; g.stroke(); g.restore(); nail(i ? X + A - D * 0.5 : X + D * 0.5, j ? Y + B - D * 0.5 : Y + D * 0.5, 1); }
    if (L.wide) for (const f of [0.27, 0.73]) { const y = h * f, x = w + D * 0.35; g.fillStyle = 'rgba(8,3,3,0.8)'; ro(g, x - 0.7, y - 8.7, 8.4, 17.4, 1.6); g.fill(); g.fillStyle = lin(x, 0, x + 7, 0, [[0, '#b8843c'], [0.3, '#ffe2a0'], [0.5, '#8a5a22'], [0.62, '#f0cc82'], [1, '#7a4e1c']]); ro(g, x, y - 8, 7, 16, 1.1); g.fill(); g.fillStyle = 'rgba(40,18,6,0.7)'; for (const d of [-3.2, 0, 3.2]) g.fillRect(x + 2.5, y + d - 0.3, 2, 0.6); for (const d of [-5.6, 5.6]) nail(x + 1.4, y + d, 0.7), nail(x + 5.6, y + d, 0.7); }
    return { c, m: m + D };
  }); }
  function drawRack(L, yo = 0) { const T = rack(L), k = Stage.k; UI.g.drawImage(T.c, L.past.x - 0.5 - T.m, snap(L.past.y + yo) - T.m, T.c.width / k, T.c.height / k); }
  // a place pressed into the cloth
  function dent(x, y, w, h) { const g = UI.g, G = g.createLinearGradient(0, y, 0, y + h), E = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, 'rgba(2,3,6,0.42)'); G.addColorStop(1, 'rgba(2,3,6,0.16)'); E.addColorStop(0, 'rgba(0,0,0,0.5)'); E.addColorStop(0.5, thread(0.16)); E.addColorStop(1, thread(0.34)); ro(g, x + 0.5, y + 0.5, w - 1, h - 1, 2.2); g.fillStyle = G; g.fill(); g.strokeStyle = E; g.lineWidth = 0.7; g.stroke(); }
  // a pane of smoked glass, for a panel with little on it: the place shows through
  function glass(x, y, w, h) { const g = UI.g; shape(g, x, y, w, h, 6); const G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, 'rgba(24,15,18,0.74)'); G.addColorStop(1, 'rgba(12,8,11,0.5)'); g.fillStyle = G; g.fill(); g.fillStyle = 'rgba(255,226,190,0.2)'; g.fillRect(x + 6, y, w, 0.6); g.fillStyle = 'rgba(255,150,70,0.35)'; g.fillRect(x, y + h - 0.8, w, 0.8); }
  // the place itself, faint, on a large panel (the result, the band with the house rule): x, y, w, h and how far it leans
  function wash(x, y, w, h, lean = 0, a = 0.45) { const g = UI.g, c = scene(where()); if (!c) return; const z = Math.max((w + lean) / c.width, h / c.height), sw = (w + lean) / z, sh = h / z; g.save(); shape(g, x, y, w, h, lean); g.clip(); g.globalAlpha *= a; g.imageSmoothingEnabled = true; g.drawImage(c, (c.width - sw) / 2, (c.height - sh) * 0.3, sw, sh, x, y, w + lean, h); g.restore(); }
  // a small piece of the Dealer's table, for the rules
  function board(x, y, w, h) { const g = UI.g, G = g.createLinearGradient(x, y, x + w, y + h); G.addColorStop(0, '#8a5e3e'); G.addColorStop(0.5, '#54341f'); G.addColorStop(1, '#2a160c'); g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = G; g.fillRect(x, y, w, h); g.fillStyle = '#c89a4c'; g.fillRect(x + 1.6, y + 1.6, w - 3.2, 0.7); g.fillRect(x + 1.6, y + h - 2.3, w - 3.2, 0.7); g.fillRect(x + 1.6, y + 1.6, 0.7, h - 3.2); g.fillRect(x + w - 2.3, y + 1.6, 0.7, h - 3.2);
    const C = g.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, h * 0.6); C.addColorStop(0, '#3a8e5c'); C.addColorStop(0.5, '#256640'); C.addColorStop(1, '#123622'); g.fillStyle = C; g.fillRect(x + 4, y + 4, w - 8, h - 8); g.fillStyle = 'rgba(3,2,5,0.45)'; g.fillRect(x + 4, y + 4, w - 8, 1.5); }
  // the light behind the cards on the title
  function glow(x, y, r) { const g = UI.g, k = 0.85 + (calm() ? 0 : 0.15 * Math.sin(Proto.t * 0.9)), G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(255,176,96,${0.34 * k})`); G.addColorStop(0.45, `rgba(255,120,50,${0.14 * k})`); G.addColorStop(1, 'rgba(255,100,40,0)'); g.fillStyle = G; g.fillRect(x - r, y - r, r * 2, r * 2); }
  return { PLACE, CLOTH, where, scene, strip, table, ready, drawTable, drawRack, dent, thread, glass, wash, board, glow };
})();
