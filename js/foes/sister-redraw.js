'use strict';
// ASH'S SISTER, DRAWN AGAIN AFTER HER PORTRAIT (2026-12-28, "can make her model look more like her sprite work?", then "Put it in"). Loads after js/foes/sister-motion.js.
// It is laid over js/foes/sister.js: the poses, the timing and the sword are the ones there, only how she is drawn is here. SISRE.on = false shows the one before (tools/sister-redraw.html has them side by side).
// From the portrait (docs/look/portraits/skit-sister.webp): hair in big waves over both shoulders, going from silver lavender to rose at the ends; a fringe in
// layers with flicks at the sides; a thin sun with long points, standing clear of her head; a short purple cape with a gold hem and a gold star; a brick red
// cowl; a cream bow with long tails; everything a little warmer and darker, so that light doesn't burn it out.
const SISRE = (() => {
  const P = Math.PI, SQ = Math.SQRT1_2, hx = h => PK(h), RGB = L => L.map(hexRGB);
  // ================================================================ colors, off the portrait
  const HUE = [RGB(['#5e4274', '#8b6aa6', '#b796c8', '#d9bfe2', '#f6e8f2']), RGB(['#74426e', '#a86a92', '#d093ae', '#ecb9c4', '#fbe2dc']), RGB(['#8a4260', '#c06a80', '#e2929a', '#f6b8ae', '#ffdcc8'])];
  const toned = H => [0, 1].map(a => Array.from({ length: 9 }, (_, f) => H[a].map((p, i) => packRGB(...p.map((v, k) => Math.round(v + (H[a + 1][i][k] - v) * f / 8))))));
  let TONE = toned(HUE);
  const tone = (t, g) => { const a = Math.min(1, Math.floor(g)), f = clamp(Math.round((g - a) * 8), 0, 8); return TONE[a][f][clamp(Math.round(t), 0, 4)]; };
  const R4 = a => ({ d: hx(a[0]), m: hx(a[1]), l: hx(a[2]), h: hx(a[3]), sep: hx(a[4] || a[0]), rgb: hexRGB(a[1]) });
  let C = {
    cape: ['#34204e', '#4e3272', '#6c4892', '#8c64ae', '#ac86c6'].map(hx), gold: ['#7a4030', '#c47a3c', '#f0b45c', '#ffe4a0'].map(hx), cowl: R4(['#5a1e34', '#a03444', '#cc5048', '#ea8062', '#3c1428']), bow: R4(['#a87078', '#ecc4b0', '#fbe2cc', '#fff4e4', '#6a3a50']),
    sun: R4(['#8a4a2c', '#d08a3c', '#f6c060', '#fff0b8', '#4a2226']), sunDim: R4(['#5c4e78', '#9486ac', '#bdb0cc', '#dcd2e2', '#382c50']), line: hx('#3a2246'), dress: R4(['#4a1a34', '#7c2a40', '#a43e4a', '#c45a54', '#341226']),
    frill: ['#a87078', '#e0bcae', '#fbe2cc', '#fff4e4'].map(hx), under: ['#5a1e34', '#8c3040', '#b8484a', '#d87058'].map(hx),
    skin: ['#a8686e', '#e2a496', '#fad4bc', '#ffe6d2'].map(hx), lash: hx('#3c1e44'), iris: hx('#6a3aa8'), irisL: hx('#a67ae0'), white: hx('#fff6f2'), blush: hx('#ee9c94'), brow: hx('#8b6aa6'),
  };
  const PAL = Object.assign({}, SIS_PAL, {
    coat: ['#2c1a42', '#4a2f6c', '#69468e', '#8a62ac', '#ac86c6'], lining: ['#5a1e34', '#a03444'], trim: ['#c47a3c', '#ffd88a'], shirt: ['#cdb0a4', '#fff0e4'], leather: ['#a8686e', '#dc9a90'], belt: '#3a1a2c', buckle: '#ffe4a0', skin: ['#c88478', '#fad4bc', '#ffe8d6'],
    scarf: ['#5a1e34', '#a03444', '#d0584c'], legs: ['#2a1a40', '#40285c', '#5a3c78'], boots: ['#54243a', '#8c4450', '#bc6c62'], plate: ['#54243a', '#8c4450', '#bc6c62', '#e8a884'], hair: ['#5e4274', '#8b6aa6', '#b796c8', '#d9bfe2', '#f6e8f2'], streak: ['#ee9c94', '#a67ae0'], guard: ['#7a4030', '#d08a3c', '#ffe4a0'],
  }); delete PAL.chars; delete PAL.R;
  // and all of her in fire's own colors (js/foes/sister.js sisAblaze sets her edges alight afterwards): gold hair going to rose, a wine red cape, a white-hot bow
  const FIRE = { TONE: toned([RGB(['#d05a2a', '#f08c36', '#ffb04a', '#ffcf78', '#ffeeb4']), RGB(['#b83244', '#e05c3c', '#fa8640', '#ffae58', '#ffd488']), RGB(['#7a1a4c', '#a82c56', '#d44658', '#f07050', '#ffa45a'])]), PAL: Object.assign({}, SIS_FIREPAL), C: Object.assign({}, C, {
    cape: ['#5c0f36', '#8c1c42', '#bc3248', '#e2564a', '#ff9458'].map(hx), gold: ['#e8702a', '#ffbe50', '#ffe88e', '#fffdf0'].map(hx), cowl: R4(['#f09a34', '#ffc858', '#ffe28a', '#fff6cc', '#c8502a']), bow: R4(['#ffb850', '#ffe08a', '#fff6cc', '#ffffff', '#d86838']), sun: R4(['#e8702a', '#ffbe50', '#ffe88e', '#fffdf0', '#a83040']), line: hx('#7a1a3c'),
    frill: ['#ffb850', '#ffe08a', '#fff6cc', '#ffffff'].map(hx), under: ['#74183c', '#b03046', '#e2564a', '#ff9458'].map(hx), skin: ['#ffa868', '#ffd090', '#fff0cc', '#fffbe8'].map(hx), lash: hx('#3c0a2c'), iris: hx('#7a1038'), irisL: hx('#c8344a'), white: hx('#fffbe4'), blush: hx('#ff8a5a'),
  }) }; delete FIRE.PAL.chars; delete FIRE.PAL.R;
  // ================================================================ a lock of hair: a curve, thick in the middle, light on the side the light is on, a dark line where it lies over something else
  function lock(Q, W, o = {}) {
    prPart(); const n = Q.length - 1, S = []; let len = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const dx = Q[i + 1].x - Q[i].x, dy = Q[i + 1].y - Q[i].y, l = Math.hypot(dx, dy) || 0.01; S.push({ x: Q[i].x, y: Q[i].y, dx: dx / l, dy: dy / l, l, at: len }); len += l; }
    Q.forEach((p, i) => { x0 = Math.min(x0, p.x - W[i] - 2); x1 = Math.max(x1, p.x + W[i] + 2); y0 = Math.min(y0, p.y - W[i] - 2); y1 = Math.max(y1, p.y + W[i] + 2); });
    const lift = o.lift || 0, h0 = o.hue ? o.hue[0] : 0.45, h1 = o.hue ? o.hue[1] : 1.7, shine = o.shine == null ? 0.22 : o.shine;
    for (let y = Math.max(PR.oy, Math.floor(y0)); y <= Math.min(PR.oy + PR.h - 1, y1); y++) for (let x = Math.max(PR.ox, Math.floor(x0)); x <= Math.min(PR.ox + PR.w - 1, x1); x++) {
      let best = 1e9, u = 0, w = 1, v = 0; const px = x + 0.5, py = y + 0.5;
      for (let i = 0; i < n; i++) { const s = S[i], qx = px - s.x, qy = py - s.y, c = clamp(qx * s.dx + qy * s.dy, 0, s.l), ex = qx - s.dx * c, ey = qy - s.dy * c, d = ex * ex + ey * ey; if (d < best) { best = d; w = lerp(W[i], W[i + 1], c / s.l); u = (s.at + c) / len; v = (ex * -0.62 + ey * -0.78) / Math.max(0.6, w); } }
      const d = Math.sqrt(best), i = (y - PR.oy) * PR.SW + x - PR.ox; if (d > w) { if (d <= w + 0.85 && PR.id[i] && PR.id[i] !== PR.cur && !o.soft && !(o.root && u < 0.2)) PR.col[i] = tone(o.sep || 0, clamp((u - h0) / (1 - h0), 0, 1) * h1); continue; }
      let t = 2.45 + v * 1.45 + lift - u * 0.25; if (Math.abs(u - shine) < 0.07 && v > -0.3) t += 0.9; if (o.vein && Math.abs(v + 0.12) < 0.2 && u > 0.12 && u < 0.9) t -= 0.9;
      PR.col[i] = tone(t, clamp((u - h0) / (1 - h0), 0, 1) * h1); PR.id[i] = PR.cur;
    }
  }
  // the lock number k of her long hair: side -1..1 across her, from (rx, ry), following the chain that carries it
  function fall(c, rx, ry, side, k, L, w, o = {}) {
    const H = c.H, t = c.t, N = 9, Q = [], W = [], flat = clamp(Math.abs(H[SIS_N].x) / SIS_L, 0, 1), up = clamp(-H[SIS_N].y / SIS_L * 1.2, 0, 1), q = L / SIS_L, wide = (o.wide == null ? 5 : o.wide) * (1 - 0.6 * flat) * (1 - 0.7 * up) + c.fl * 3;
    for (let i = 0; i <= N; i++) {
      const u = i / N, f = u * SIS_N, j = Math.min(SIS_N - 1, Math.floor(f)), z = f - j, a = H[j], b = H[j + 1], X = lerp(a.x, b.x, z) * q, Y = lerp(a.y, b.y, z) * q; let tx = b.x - a.x, ty = b.y - a.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      // out to its own side, a wave down it, and a flick at the end
      const wave = Math.sin(u * 5.4 + k * 1.9 - t * 2.4) * (0.5 + 1.1 * u) * (o.wave || 1), curl = Math.max(0, u - 0.72) / 0.28, off = side * wide * (0.25 * u + 0.75 * Math.sin(u * P * 0.5)) + wave + Math.sign(side || 0.001) * curl * curl * (o.curl == null ? 2.6 : o.curl), back = -curl * curl * (o.hook == null ? 1.6 : o.hook);
      let x = rx + X + ty * off + tx * back; if (o.face) { const d = (x - rx) * o.face, m = o.most + u * 1.2; if (d > m) x = rx + o.face * (m + (d - m) * 0.12); }          // (never over her eyes, however hard she stops)
      Q.push({ x, y: Math.min(ry + Y - tx * off + ty * back, 0.4 - c.jy0) }); W.push(w * (0.72 + 0.5 * Math.sin(Math.min(1, u * 1.25) * P * 0.62)) * (1 - 0.86 * Math.pow(u, 3.2)));
    }
    lock(Q, W, o);
  }
  // ================================================================ her head, by hand, from five sides. 1-5 hair, S s a skin, e lash, i I iris, w the light in it, x blush
  const HEAD = {
    SE: [
      '........33443.......',
      '.....3344554432.....',
      '....345554433543....',
      '...34555433345543...',
      '..3455543234455443..',
      '..35554323455443443.',
      '.345543234554324443.',
      '.345432345543234543.',
      '23544323455423S45432',
      '23543234543SS2SS4432',
      '2343234543SSSSSSS432',
      '1343234S3eeSSSSeeS42',
      '.33213431wiSSSSwiS2.',
      '.2432132siISSSSiIS..',
      '..2432.sxSSSSSSSx...',
      '..1332..sSSSSSSSs...',
      '...22....sSSSSSa....',
      '..........aSSSa.....',
      '....................'],
    E: [
      '.......33443........',
      '....334455443322....',
      '...33455443443432...',
      '..3345544344344332..',
      '.23345543445543443..',
      '.234554334554443443.',
      '23445433445444344432',
      '23444334454344234432',
      '23443245443234334431',
      '2344234443234S3S431.',
      '23431244323SSSSSS4..',
      '233123443SSSSSSeeS..',
      '.32134432SSSSSSwi1..',
      '.2134432sSSSSSSiIS..',
      '..2443.2sSSSSSxxS...',
      '..1332..aSSSSSSS....',
      '...22....asSSSs.....',
      '..........aass......',
      '....................'],
    S: [
      '.......334433.......',
      '.....3344554433.....',
      '....334455554433....',
      '...33445555445433...',
      '..2344555445544432..',
      '..2345544454554432..',
      '.234454445445454432.',
      '.234454345434454432.',
      '23445434454344543432',
      '23443443344343443432',
      '2343S34S343S43S43432',
      '234SSeeeS3SSeeeS4432',
      '133SSewiSSSSwieS331.',
      '.23SSeiISSSSiIeS32..',
      '.13.sSIISSSSIISs31..',
      '..2.sxxSSSSSSxxs2...',
      '..1..asSSSSSSsa.1...',
      '.......asSSsa.......',
      '....................'],
    NE: [
      '........33443.......',
      '.....334455443322...',
      '....3345555443443...',
      '...334455544344433..',
      '..2334455443445443..',
      '..23445544344554432.',
      '.234455443445544432.',
      '.234454434455443432.',
      '.2344544344554434332',
      '.23445434455443443S1',
      '.2344434455443443SS.',
      '.2344434454434433SS.',
      '..234344544344332S..',
      '..23434454434432....',
      '...233445443432.....',
      '...22334443332......',
      '....223343322.......',
      '......222222........',
      '....................'],
    N: [
      '.......334433.......',
      '.....3344554433.....',
      '....334455554433....',
      '...33445555544433...',
      '..2344555445544432..',
      '..2345554434554432..',
      '.234455443445544432.',
      '.234454434454454432.',
      '.234544344544344532.',
      '.234544344544344532.',
      '.234443445443444432.',
      '.234443445443444432.',
      '..2344344544344432..',
      '..2343344544334332..',
      '...23344554433332...',
      '...22334444333322...',
      '....223343433222....',
      '......22222222......',
      '....................'],
  };
  const keyed = (C, T) => { const K = { S: C.skin[2], s: C.skin[1], a: C.skin[0], e: C.lash, i: C.iris, I: C.irisL, w: C.white, x: C.blush }; for (let i = 0; i < 5; i++) K[i + 1] = T[0][0][i]; return K; }, tipped = new Map();
  let KEY = keyed(C, TONE); FIRE.KEY = keyed(FIRE.C, FIRE.TONE);
  // tipped the way the rig tips a head: whole rows and columns slid (three shears), so the drawn pixels are kept
  // her eyes shut: a lid with its outer corner up (1), or squeezed tight, > and < (2)
  function lids(rows, how) {
    const R = rows.map(r => [...r]), E = []; R[12].forEach((ch, x) => { if ('ewi'.includes(ch)) { const q = E[E.length - 1]; if (q && q[1] === x - 1) q[1] = x; else E.push([x, x]); } }); if (!E.length) return rows;
    for (const y of [11, 12, 13, 14]) R[y].forEach((ch, x) => { if ('ewiI'.includes(ch)) R[y][x] = 'S'; });
    E.forEach(([a, b], n) => { const right = E.length > 1 ? n === 1 : false, o = right ? b : a, d = right ? -1 : 1, w = b - a; const put = (k, y) => { R[y][o + d * k] = 'e'; }; if (how === 2) { put(0, 11); put(w, 12); if (w > 1) { put(1, 11); put(1, 13); } put(0, 13); } else { put(0, 12); for (let k = w > 1 ? 1 : 0; k <= w; k++) put(k, 13); } });
    return R.map(r => r.join(''));
  }
  function headArt(v, flip, roll, nod, shut) {
    const key = v + flip + roll + '/' + nod + '/' + (+shut || 0); if (tipped.has(key)) return tipped.get(key); let rows = shut ? lids(HEAD[v], +shut) : HEAD[v].slice(); if (nod) { const more = nod > 0 ? 5 : 15, less = nod > 0 ? 15 : 5; rows = rows.flatMap((r, i) => (i === less ? [] : i === more ? [r, r] : [r])); }
    const a = (flip ? -roll : roll) * P / 180, kx = -Math.tan(a / 2), ky = Math.sin(a), out = []; rows.forEach((r, y0) => [...r].forEach((ch, x0) => { if (ch === '.') return; let x = x0, y = y0; if (a) { x += Math.round(kx * (y - 15.5)); y += Math.round(ky * (x - 9.5)); x += Math.round(kx * (y - 15.5)); } out.push([flip ? 19 - x : x, y, ch]); }));
    tipped.set(key, out); return out;
  }
  const VIEW = [['E', false], ['SE', false], ['S', false], ['SE', true], ['E', true], ['NE', true], ['N', false], ['NE', false]];
  // a point of the head's own drawing, on the picture, tipped with it
  const onHead = (st, x, y) => { const m = VIEW[st.at.h][1] ? -1 : 1, r = st.at.roll * P / 180, X = (x - 9.5) * m, Y = y - 15.5; return { x: st.at.hx + 8 + X * Math.cos(r) - Y * Math.sin(r), y: st.at.hy + 15.5 + X * Math.sin(r) + Y * Math.cos(r) + (y < 12 ? st.at.nod : 0) }; };
  function head(st, shut) {
    const [v, f] = VIEW[st.at.h], X = Math.round(st.at.hx) - 2 - PR.ox, Y = Math.round(st.at.hy) - PR.oy; prPart();
    for (const [x, y, ch] of headArt(v, f, st.at.roll, st.at.nod, shut)) { const i = (y + Y) * PR.SW + x + X; if (x + X < 0 || y + Y < 0 || x + X >= PR.w || y + Y >= PR.h) continue; PR.col[i] = KEY[ch]; PR.id[i] = PR.cur; }
  }
  // ================================================================ the sun: a thin ring standing clear of her head, and long points
  function sun(st, t, lit) {
    if (lit < 0) return; const c = Math.cos(st.at.h * P / 4), x = st.at.hx + 7.5 - c * 2, y = st.at.hy + 7, r = 11, R = lit > 0.4 ? C.sun : C.sunDim, n = 9, ring = [];
    prPart(); for (let i = 0; i <= 22; i++) { const a = P * (1.3 - i / 22 * 1.6); ring.push({ x: x + Math.cos(a) * r, y: y - Math.sin(a) * r }); } prChain(ring, ring.map(() => 1.15), R, 0.9); for (let i = 7; i < 11; i++) prLine(ring[i], ring[i + 1], R.h, true);
    if (lit > 0.1) for (let k = 0; k < n; k++) { const a = P * (1.16 - k / (n - 1) * 1.32), h = (6 + Math.sin(t * 6 + k * 2.1) * 0.5) * Math.min(lit, 1.5), cs = Math.cos(a), sn = Math.sin(a), at = (d, o) => ({ x: x + cs * (r + d) - sn * o, y: y - sn * (r + d) - cs * o }); if (cs * c > 0.8 && sn < 0.2 && Math.abs(c) > 0.9) continue; prPoly([at(-0.6, -2), at(0.9, -1.75), at(h * 0.5, -0.95), at(h, -0.35), at(h, 0.35), at(h * 0.5, 0.95), at(0.9, 1.75), at(-0.6, 2)], R, 0.6); prLine(at(0.2, 0), at(h * 0.62, 0), R.h, true); }
  }
  // ================================================================ cloth that goes round her: a cone, so it is right from every side. put(h down it, f the way round from her front, u across the picture, d toward us, edge) gives the color
  function cone(st, mx, top, L, r0, r1, sw, dip, gap, put, up = 0) {          // up: how far her thighs push the hem up, in front and half as much behind
    const a = st.at.b * P / 4, cs = Math.cos(a), sn = Math.sin(a), seen = new Map(), key = (x, y) => (x + 200) * 1000 + y + 200; prPart();
    for (let s = 0; s <= 30; s++) { const h = s / 30, r = lerp(r0, r1, Math.pow(h, 0.62)), m = mx + sw * h * h; for (let x = Math.ceil(m - r - 0.5); x <= m + r - 0.5; x++) { const u = clamp((x + 0.5 - m) / r, -1, 1), d = Math.sqrt(1 - u * u), y = Math.floor(top + h * L + d * dip * (0.25 + 0.75 * h) - up * h * Math.max(u * cs, -0.5 * u * cs, 0)), f = Math.atan2(-u * sn + d * cs, u * cs + d * sn); if (Math.abs(f) < gap(h)) continue; seen.set(key(x, y), [x, y, h, f, u, d]); } }
    for (const [x, y] of seen.values()) for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1]]) if (!seen.has(key(x + ox, y + oy))) { const X = x + ox - PR.ox, Y = y + oy - PR.oy; if (X >= 0 && Y >= 0 && X < PR.w && Y < PR.h) { const i = Y * PR.SW + X; if (PR.id[i] && PR.id[i] !== PR.cur) PR.col[i] = C.line; } }
    for (const [x, y, h, f, u, d] of seen.values()) { const X = x - PR.ox, Y = y - PR.oy; if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) continue; PR.col[Y * PR.SW + X] = put(h, f, u, d, !seen.has(key(x, y + 1)), sn); PR.id[Y * PR.SW + X] = PR.cur; }
  }
  const wid = (st, S, F) => { const a = st.at.b * P / 4; return Math.hypot(S * Math.sin(a), F * Math.cos(a)); }, tn = (L, t) => L[clamp(Math.round(t), 0, L.length - 1)];
  function cape(st, c) {
    const a = st.at.b * P / 4, sw = clamp(c.H[3].x * 0.22, -2.4, 2.4), r1 = wid(st, 9.4, 6.8) + c.fl * 2, top = st.at.cy - 8.8, L = 8.6 - c.fl * 2.2;
    cone(st, st.at.cx, top, L, wid(st, 4.4, 3.4), r1, sw, 2.1, h => 0.32 + 0.12 * h, (h, f, u, d, end, sn) => { const g = Math.abs(f), hem = end || h > 0.94, fold = Math.sin(f * 5.2 + 0.7) * h; return hem || g < 0.5 + 0.1 * h && sn > -0.3 ? tn(C.gold, 2 - u * 1.1 - (hem && fold < -0.3 ? 0.8 : 0)) : tn(C.cape, 2.1 - u * 1.25 + d * 0.3 + fold * 0.85 - h * 0.35 + (h < 0.24 ? 0.7 : h < 0.34 ? -1.3 : 0)); });
    // the star on each side of it
    for (const sd of [-1, 1]) { const f = sd * 1.28, X = Math.cos(a + f), D = Math.sin(a + f); if (D < 0.45 || r1 < 5) continue; const x = Math.round(st.at.cx + sw * 0.4 + X * r1 * 0.86 - 0.5), y = Math.round(top + 0.62 * L + D * 1.6); prLine({ x, y: y - 1 }, { x, y: y + 1 }, C.gold[2], true); prLine({ x: x - 1, y }, { x: x + 1, y }, C.gold[2], true); prDot({ x, y }, C.gold[3]); }
  }
  // the skirt: the coat open over a dark red one, a gold hem, a cream frill under it
  function skirt(c) {
    const st = c.st, sw = clamp(c.H[4].x * 0.35, -3, 3), fl = c.fl, L = (8.2 - fl * 2) * (1 - 0.36 * (c.low || 0)); cone(st, st.at.cx, st.at.cy - 0.6, L, 3.1, wid(st, 8.6, 7) + fl * 3.6 + c.wide, sw, 1.5, () => -1, (h, f, u, d, end, sn) => { const g = Math.abs(f), pl = Math.sin(f * 7 + 1.1) * h, t = 1.5 - u * 1.1 + pl * 0.9, open = sn > -0.3 && g < 0.3 + 0.32 * h; if (end || h > 0.93) return tn(C.frill, t + 0.6); if (h > 0.74 || open) return tn(C.under, t - (open && h < 0.2 ? 1 : 0)); if (h > 0.6 || sn > -0.3 && g < 0.5 + 0.32 * h) return tn(C.gold, 2 - u * 1.1 + (pl < -0.3 ? -0.8 : 0)); return tn(C.cape, t + 0.4); }, 4.6 * (c.low || 0));
  }
  // an arm held out carries the cape with it
  function capeArm(A, H, st) { const L = Math.hypot(H.x - A.x, H.y - A.y); if (L < 7) return; const k = Math.min(5.4, L * 0.5) / L, e = { x: A.x + (H.x - A.x) * k, y: A.y + (H.y - A.y) * k + 0.6 }, R = { d: C.cape[0], m: C.cape[2], l: C.cape[3], h: C.cape[4], sep: C.line }; prPart(); prCap({ x: A.x, y: A.y }, e, 2.5, 3, R); const n = { x: -(H.y - A.y) / L, y: (H.x - A.x) / L }; prLine({ x: e.x + n.x * 2.8, y: e.y + n.y * 2.8 }, { x: e.x - n.x * 2.8, y: e.y - n.y * 2.8 }, C.gold[2], true); }
  // ================================================================ the cowl and the bow
  function cowl(st, c) { const a = st.at.b * P / 4, n = Math.sin(a), x = st.at.hx * 0.5 + (st.at.cx - 8) * 0.5 + 8, y = st.at.hy + 18.2; prPart(); prEll({ x: x - 0.4, y: y + 0.5 }, 4.7, 2.3, C.cowl); prPart(); prEll({ x: x + 0.2 + Math.cos(a) * 0.8, y: y + 1.5 }, 3.6, 1.7, C.cowl); void n; void c; }
  const BOW = ['.bb...bb.', 'bhhb.bhhb', 'bhBdkdBhb', '.bBdkdBb.', '...BkB...', '..hB.Bh..', '..B...B..', '.hB...Bh.', '.b.....b.'], BOWS = ['.bb..', 'bhhb.', 'bBBdk', '.bbdk', '..Bk.', '..hB.', '..B..', '.hB..', '.b...'];
  function bow(st, c) {
    const a = st.at.b * P / 4, n = Math.sin(a), cs = Math.cos(a); if (n < -0.3) return; const M = n > 0.3 ? BOW : BOWS, x = Math.round(st.at.cx + cs * 3.2 - M[0].length / 2 + (n > 0.3 ? 0 : cs * 1.4)) - PR.ox, y = Math.round(st.at.cy - 4.6 + n * 0.8) - PR.oy, s = clamp(c.H[3].x * 0.3 + Math.sin(c.t * 2.6) * 0.45, -3.4, 3.4), f = cs < -0.3 && n <= 0.3, B = C.bow, K = { b: B.m, B: B.l, h: B.h, d: B.d, k: B.sep }, set = new Map(); prPart();
    M.forEach((r, j) => [...r].forEach((ch, i0) => { if (ch === '.') return; const i = f ? r.length - 1 - i0 : i0, o = j > 4 ? Math.round(s * (j - 4) / 3) : 0; set.set((x + i + o) + ',' + (y + j), [x + i + o, y + j, K[ch]]); }));
    for (const [X, Y] of set.values()) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!set.has((X + u) + ',' + (Y + v))) { const q = (Y + v) * PR.SW + X + u; if (PR.id[q]) PR.col[q] = B.sep; } for (const [X, Y, k] of set.values()) { PR.col[Y * PR.SW + X] = k; PR.id[Y * PR.SW + X] = PR.cur; }
  }
  // ================================================================ all of it, in the order it lies
  const across = st => Math.abs(Math.sin(st.at.h * P / 4));
  function back(st, c) {          // the long hair behind her
    const h = st.at.h, D = Math.sin(h * P / 4), cs = Math.cos(h * P / 4), away = D < -0.3, wide = 5.2 + 2.6 * across(st), r = across(st), cx = st.at.hx + 7.5 - cs * 2.4, y = st.at.hy + 8;
    if (!away) fall(c, cx, y + 1, 0, 3, 25, 6.6 + 1.8 * r, { lift: -1.5, wide, wave: 0.5, curl: 0, soft: true, shine: -1 });
    const L = away ? [[-1, 22, 3.2], [1, 21, 3.2], [-0.5, 26, 3.6], [0.5, 25, 3.6], [0, 27, 3.8]] : [[-1, 24, 3], [1, 23, 3], [-0.6, 27, 3.2], [0.6, 26, 3.2]]; L.forEach(([s, len, w], k) => fall(c, cx + s * (3.4 + 3 * r), y + (away ? 4 : 1) + Math.abs(s) * 1.4, s, k, len, w * (0.8 + 0.12 * r), { wide, lift: away ? 0.1 - Math.abs(s) * 0.3 : -0.45, shine: -1, sep: away ? 1 : 0, root: away }));
  }
  function front(st, c) {          // and what comes forward over her shoulders
    const h = st.at.h, D = Math.sin(h * P / 4), cs = Math.cos(h * P / 4); if (D < -0.3) return; const m = cs < -0.1 ? -1 : 1, side = Math.abs(D) < 0.3, p = (x, y) => onHead(st, x, y);
    const full = D > 0.9, A = p(side ? 2.6 : full ? 0.8 : 1.4, 11), A2 = p(side ? 5.4 : full ? 2.2 : 4.4, 12.5), B = p(18.9, 10.5);
    const sh = 1 - 0.42 * clamp((c.low || 0) * 1.4, 0, 1);          // (shorter over her knee when she is low)
    fall(c, A.x, A.y, -m * 0.9, 1, 18 * sh, 2.1, { wide: side ? 1.5 : 2.6, wave: 1, lift: 0.3, shine: 0.14, curl: 2.4, face: m, most: side ? 0.6 : 1.6 }); fall(c, A2.x, A2.y, -m * 0.3, 4, 10.5 * sh, 1.15, { wide: 1, wave: 0.6, lift: 0.5, shine: 0.3, curl: 1.4, hue: [0.55, 1], sep: 1, face: m, most: 0.8 });
    if (!side) fall(c, B.x, B.y, m * 0.8, 2, 15 * sh, 1.6, { wide: 2.2, wave: 1, lift: 0.1, shine: 0.16, curl: 2.4, face: -m, most: -1.4 });
    // the flicks at the sides of her head
    const fl = (x, y, dx, dy, bx, by, w) => { const a = p(x, y), b = p(x + bx, y + by), e = p(x + dx, y + dy), s = clamp(c.H[2].x * 0.18, -1.6, 1.6); lock([a, { x: b.x + s * 0.5, y: b.y }, { x: e.x + s, y: e.y }], [w, w * 0.8, 0.35], { hue: [0.9, 0.3], lift: 0.2, shine: 0.3, sep: 1 }); };
    fl(2.2, 8, -3.4, 2.4, -2.4, 1.6, 1.1); if (!side) fl(17.6, 6, 3.3, 0.6, 2.2, 1.5, 0.95);
  }
  function dressed(c) {          // (called from inside her head being drawn, js/gc/hunter.js: after her body and near arms, before a raised arm and the sword)
    const st = c.st, away = Math.sin(st.at.b * P / 4) < -0.3, headAway = Math.sin(st.at.h * P / 4) < -0.3;
    if (!c.posed) { skirt(c); cuff0(st.hand, { x: st.at.cx + 1, y: st.at.cy - 7 }, c.pals.R, 0.72); hold0(st, c.pals, Math.floor(c.t * 10), c.noBlade, c.sho, c.shoT); c.done = true; }
    cape(st, c); if (!c.posed) { const k = c.sho; prPart(); const hx0 = st.at.cx - 5.4 + 0.6 * k, hy0 = st.at.cy + 0.9 - 5.4 * k + c.shoT; prCap({ x: hx0 - 0.4, y: hy0 - 2 }, { x: hx0, y: hy0 - 0.6 }, 1.5, 1.7, { d: C.cape[1], m: C.cape[2], l: C.cape[3], h: C.cape[3], sep: C.line }); prLine({ x: hx0 - 1.6, y: hy0 }, { x: hx0 + 1.2, y: hy0 }, C.gold[2], true); prPart(); prDot({ x: hx0 - 0.6, y: hy0 + 1 }, C.skin[2]); prDot({ x: hx0 + 0.4, y: hy0 + 1 }, C.skin[2]); prDot({ x: hx0 - 0.6, y: hy0 + 2 }, C.skin[1]); prDot({ x: hx0 + 0.4, y: hy0 + 2 }, C.skin[1]); } if (c.posed && st.shoulder && st.handAt) capeArm(st.shoulder, st.handAt, st); cowl(st, c); head(st, c.shut); if (!away) bow(st, c); if (!headAway) front(st, c); prPart();
  }
  // ================================================================ laid over what is there
  const cuff0 = sisCuff, hold0 = sisHold;
  FIRE.RAMP = Object.assign({}, SIS_FIRESET.ramp, { gold: FIRE.C.sun, peach: FIRE.C.sun, grey: C.sunDim });
  const RAMP = { sleeve: R4(['#34204e', '#5c3e82', '#7c589e', '#a07cbc', '#2a1838']), gold: C.sun, peach: C.sun, hem: R4(['#7c2a40', '#b0484e', '#d06c5c', '#ea9478', '#4a1a34']), frill: R4(['#b88a90', '#f0d4c4', '#fff0e2', '#fff6ee', '#7a4a60']), grey: C.sunDim };
  for (const v in HEAD) for (const [i, r] of HEAD[v].entries()) if (r.length !== 20) throw new Error('head ' + v + ' row ' + i + ' is ' + r.length);
  const blank = Array.from({ length: 18 }, (_, i) => (i === 9 ? '.......+........' : '................')), torso = {}; for (const v in SIS_TORSO) { const A = SIS_TORSO[v].map(r => r.replace(/[tG]/g, 'z')); A.forEach = function (f) { if (SIS.cur && SIS.cur.posed) skirt(SIS.cur); Array.prototype.forEach.call(this, f); }; torso[v] = A; }
  for (const Q of [PAL, FIRE.PAL]) {
    Q.maps = Object.assign({}, SIS_PAL.maps, { head: { SE: blank, E: blank, S: blank, NE: blank, N: blank, tag: 'sisterRe' }, torso }); Q.scarfEnds = { *[Symbol.iterator]() { const c = SIS.cur; if (c) { sun(c.st, c.t, c.lit); back(c.st, c); } } };
    GC.hunterChars(Q); for (const k of ['open', 'shut']) Object.defineProperty(Q.chars[k], '+', { get() { const c = SIS.cur; if (c) dressed(c); return undefined; }, enumerable: true });
  }
  const DAY = { C, TONE, KEY, PAL, RAMP }, api = { on: true, DAY, FIRE }; let now = DAY;
  const wear = S => { now = S; C = S.C; TONE = S.TONE; KEY = S.KEY; };
  // (her files say these by name, so they are swapped while she is being drawn and put back after)
  const G = typeof window !== 'undefined' ? window : globalThis, own = { sisSkirt: c => { if (!c.done) skirt(c); }, sisCuff: (H, S, R, k) => { if (!(SIS.cur && SIS.cur.done)) cuff0(H, S, now.PAL.R, k); }, sisHold: () => {}, sisWrap: () => {}, sisHairFront: () => {} };
  const D0 = ART.sister.draw; ART.sister.draw = function (p, st, o = {}) {
    if (!api.on || (o.live && o.live.solid === 1 && !o.fire)) return D0.call(this, p, st, o);          // (all fire: it comes back here with o.fire)
    const keep = {}, hf = GC.hunterFrame, was = now, T = SIS_TONE.slice(), R1 = Object.assign({}, SIS_RAMP); for (const k in own) { keep[k] = G[k]; G[k] = own[k]; } wear(o.fire ? FIRE : DAY); SIS_TONE[0] = TONE[0]; SIS_TONE[1] = TONE[1]; Object.assign(SIS_RAMP, now.RAMP);
    GC.hunterFrame = (s, J, pals, f, op) => { const c = SIS.cur; if (c) { c.pals = now.PAL; c.noBlade = o.noBlade; c.sho = p.sho || 0; c.shoT = p.shoT || 0; c.shut = f.blink ? (p.wince > 0.5 ? 2 : 1) : 0; c.jy0 = -Math.max(0, p.jy || 0); } f.blink = false; return hf(s, J, now.PAL, f, op); };
    try { return D0.call(this, p, st, o); } finally { GC.hunterFrame = hf; for (const k in own) G[k] = keep[k]; SIS_TONE[0] = T[0]; SIS_TONE[1] = T[1]; Object.assign(SIS_RAMP, R1); wear(was); }
  };
  return api;
})();
