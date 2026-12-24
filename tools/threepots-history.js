'use strict';
// THREE POTS, what has happened (2026-12-22). The user: "instead of showing text to show what happened, can we instead take hearthstone's approach and make it like show the cards in a
// vertical line and then show what the card did to itself and others when hovered over?" So: a line of small pictures down the left, the newest on top. Pointing at one (or a tap, or the up and
// down keys) opens a picture of that move: the card, what it did to itself, and every other card it changed, theirs above and yours below as on the table.
// What a move did is not told by the cards' rules here: the table is looked at before and after it, so a new card needs nothing in this file.
const TPHist = (() => {
  const U = TPUI, { POTNAME, houseIs } = TP.parts, { Stage, tap, over, card, num, GOOD, BAD, SHADE, SLAB, STILL, CW, CH } = U;
  const TW = 30, TH = 24, NH = 13, GAP = 3, YOU = HOT[2], THEM = '#5aa47a', who = pl => (pl ? THEM : YOU);

  // ---------------------------------------------------------------- what a move did
  // every card on the table and in the hands: where it is and its number
  function look(G) {
    const at = {}; G.pots.forEach((P, p) => P.sides.forEach((side, w) => side.forEach(c => { at[c.uid] = { id: c.id, v: c.v, pin: !!c.pin, p, w, dark: P.sealed && w === 1 }; })));
    G.hands.forEach((H, w) => H.forEach(c => { at[c.uid] = { id: c.id, v: c.v, pin: false, p: -1, w }; })); return { at, chips: G.pots.map(P => P.chips), won: G.won.slice() };
  }
  // B: look() from before it. r: { pl, t, p, from, c (the card itself), dark, fx (the others it changed), chips (what each pot gained), got (chips taken at once) }
  function record(B, G, pl, a, mover) {
    const A = look(G), r = { pl, t: a.t, p: a.t === 'move' ? a.to : a.p, from: a.t === 'move' ? a.p : -1, c: null, dark: false, had: a.p == null ? 0 : B.chips[a.p], fx: [], chips: G.pots.map((P, p) => P.chips - B.chips[p]), got: null, t0: Proto.t }, cut = {};
    for (const [, uid, n] of G.did || []) cut[uid] = (cut[uid] || 0) + n;
    const one = (uid, b, z) => { const q = { id: z ? z.id : b.id, uid: +uid, was: b.id, v0: b.v, v1: z ? z.v : b.v, cut: cut[uid] || 0, w: b.w, p: b.p, pin: !!z && z.pin, froze: !!z && z.pin && !b.pin, gone: !z ? 'eaten' : z.p < 0 && b.p >= 0 ? 'hand' : '', came: !!z && z.p >= 0 && b.p >= 0 && z.p !== b.p }; q.up = q.gone ? 0 : q.v1 - q.v0 + q.cut; if (q.came) q.p = z.p; return q; };
    for (const uid in B.at) { const b = B.at[uid], z = A.at[uid]; if (mover && +uid === mover.uid) { r.c = Object.assign(one(uid, b, z), { p: r.p, came: false, gone: '' }); r.c.up = r.c.v1 - r.c.v0 + r.c.cut; continue; } if (b.p < 0) continue; const q = one(uid, b, z); if (q.gone || q.cut || q.up || q.froze || q.came) { q.dark = b.dark; r.fx.push(q); } }
    if (a.t === 'fold' && houseIs(G, 'forge')) for (const q of r.fx) if (q.gone) q.up = 1;          // (by the Smith's rule they come back stronger)
    r.fx.sort((x, y) => (x.p === r.p ? -1 : x.p) - (y.p === r.p ? -1 : y.p)); r.down = !!r.c && G.pots[r.p].sealed;
    r.dark = !!r.c && pl === 1 && a.t === 'play' && G.pots[a.p].sealed; if (r.dark) r.c.dark = true;          // (they laid it face down: which card it was is never shown)
    if (a.t === 'fold' || a.t === 'stand') for (const w of [0, 1]) if (G.won[w] > B.won[w]) r.got = { w, n: G.won[w] - B.won[w] };
    return r;
  }
  // (someone with nothing left to play stands by themselves)
  const stood = (pl, n) => ({ pl, t: 'stand', p: -1, from: -1, c: null, dark: false, fx: [], chips: [0, 0, 0], got: n ? { w: pl, n } : null, none: true, t0: Proto.t });

  // ---------------------------------------------------------------- the line
  const tall = r => (r.c ? TH : NH) + GAP;
  // the small picture cut to a tile. Theirs have their thick edge on top and yours underneath, the way the two of you sit
  function tile(M, r, x, y, on) {
    const g = UI.g, h = r.c ? TH : NH, col = who(r.pl); x = Math.round(x); g.fillStyle = 'rgba(5,4,10,0.7)'; g.fillRect(x + 2, y + 2, TW, h);
    g.fillStyle = on ? HOT[0] : INK; g.fillRect(x - 1, y - 1, TW + 2, h + 2); g.fillStyle = col; g.fillRect(x, y, TW, h);
    const y0 = y + (r.pl ? 3 : 1), h0 = h - 4;
    if (!r.c) { g.fillStyle = on ? '#3a2a26' : SLAB; g.fillRect(x + 1, y0, TW - 2, h0); uiText({ fold: 'FOLD', raise: 'RAISE', stay: 'STAY' }[r.t] || 'STAND', x + TW / 2 + 0.5, y0 + 8, { color: on ? HOT[0] : STILL, align: 'center' }); return; }
    g.fillStyle = COAL[1]; g.fillRect(x + 1, y0, TW - 2, h0); g.save(); g.beginPath(); g.rect(x + 1, y0, TW - 2, h0); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (r.dark) CardFace.put(g, CardFace.back(CW, CH, M.backOf(1)), x + (TW - CW) / 2, y0 + (h0 - CH) / 2 - 0.5);
    else { const im = CardFace.lit(r.c.id), w = TW - 2; if (im) g.drawImage(im, x + 1, y0 - w * 1.3 * 0.16, w, w * 1.3); }
    g.restore();
    if (r.t === 'move') { const ax = x + TW - 7, ay = y0 + h0 - 5.5; g.fillStyle = INK; g.beginPath(); g.moveTo(ax - 5, ay - 5.5); g.lineTo(ax + 6, ay); g.lineTo(ax - 5, ay + 5.5); g.fill(); g.fillStyle = HOT[1]; g.beginPath(); g.moveTo(ax - 3.4, ay - 3.4); g.lineTo(ax + 3.4, ay); g.lineTo(ax - 3.4, ay + 3.4); g.fill(); }          // (it moved)
  }
  // Draws the line, and says which move is being pointed at (or was tapped, or chosen with the keys)
  function line(M) {
    const g = UI.g, L = M.L.past, R = M.hist, t = Proto.t; let on = null; if (M.histPin && !R.includes(M.histPin)) M.histPin = null;
    if (M.histPin) tap(0, 0, W, H, 'pastveil', () => { M.histPin = null; }, { pad: 0 });          // (a tap anywhere puts it away)
    g.fillStyle = 'rgba(5,4,10,0.55)'; g.fillRect(L.x - 2, L.y, TW + 4, L.h); g.fillStyle = '#2c2022'; g.fillRect(L.x - 2, L.y, TW + 4, 1); g.fillRect(L.x - 2, L.y + L.h - 1, TW + 4, 1);
    if (!R.length) { g.fillStyle = 'rgba(255,226,190,0.05)'; for (let y = L.y + 4; y + TH < L.y + L.h; y += TH + GAP) g.fillRect(L.x, y, TW, TH); }
    const all = R.reduce((n, r) => n + tall(r), 0), S = U.list('past', L.x - 2, L.y + 1, TW + 6, L.h - 2, all + 5); if (M.histT !== R[0]) { M.histT = R[0]; S.y = 0; }          // (a new one brings the line back to its top)
    const k = R.length ? ease(t - R[0].t0, 0.28) : 1; let y = L.y + 4 - S.y - (R.length ? (1 - k) * tall(R[0]) : 0); M.histY = null;
    R.forEach((r, i) => { const h = tall(r) - GAP; if (y < L.y + L.h && y + h > L.y) { const ov = over(L.x - 2, y - 1, TW + 4, h + GAP - 0.5), is = M.histPin ? M.histPin === r : ov; if (!i) g.globalAlpha = k; tile(M, r, L.x, U.snap(y), is); g.globalAlpha = 1; if (is) { on = r; M.histY = y + h / 2; }
        tap(L.x - 2, y - 1, TW + 4, h + GAP, 'past' + r.n, () => { M.histPin = M.histPin === r ? null : r; }, { pad: 0 }); }
      if (M.histGo === r) { const at = y + S.y - L.y - 4; if (at < S.y) S.y = at; else if (at + h > S.y + L.h - 8) S.y = Math.min(S.max, at + h - L.h + 8); M.histGo = null; } y += h + GAP; });
    S.done(); if (on !== M.histOn) { M.histOn = on; M.histAt = t; } return on;
  }
  // the keys: down the line is further back
  function step(M, d) { const R = M.hist, i = R.indexOf(M.histPin) + d; if (!R.length) return; M.histPin = M.histPin ? R[i] || null : R[0]; M.histGo = M.histPin; snd('uiMove'); }

  // ---------------------------------------------------------------- one move, in a picture
  // a cut is a burst, a gain a leaf-green lozenge; each says by how much
  function badge(n, x, y, z) {
    const g = UI.g, cut = n < 0, P = (r, q) => { g.beginPath(); if (cut) for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10 - 0.16, d = (i % 2 ? 0.68 : i % 4 ? 0.92 : 1.08) * r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d * 1.12, y + Math.sin(a) * d); } else for (const [a, b] of [[-1.05, 0], [-0.5, -0.86], [0.5, -0.86], [1.05, 0], [0.5, 0.86], [-0.5, 0.86]]) g.lineTo(x + a * r, y + b * r); g.closePath(); g.fillStyle = q; g.fill(); };
    P(17 * z, INK); P(15 * z, cut ? HOT[1] : GOOD); P(13.2 * z, cut ? RED : '#1f5a3a'); num(g, (cut ? '' : '+') + n, x, y - (z < 0.7 ? 4 : 9), z < 0.7 ? 1 : 2, cut ? '#fff2cc' : '#d8ffe4', { align: 'center' });
  }
  // The same marks on the table itself, while a card is held over a pot (vis: how much of the card shows, where they lie over each other; i: which one it is)
  function mark(q, x, y, z, k, vis, i, tags) {
    if (k < 0.05) return; const thin = vis < 30, b = q.dark ? [] : [q.cut ? -q.cut : 0, q.up].filter(Boolean), cx = x + (thin ? vis / 2 + 2 : CW * z / 2), cy = y + CH * z * 0.56 + (thin && i % 2 ? 13 : 0), two = b.length > 1;
    b.forEach((n, j) => badge(n, cx + (two && !thin ? (j ? 11 : -11) * z : 0), cy + (two && thin ? j * 15 - 7 : 0), (thin ? 0.62 : Math.min(1, z)) * k));
    const s = q.gone === 'eaten' ? 'EATEN' : q.gone ? 'TO HAND' : q.froze ? 'FROZEN' : q.came ? 'COMES TOO' : ''; if (!s) return;
    // (on a card mostly under another, the word goes just below its number and over everything else)
    const under = thin && tags, w = uiTextW(s) + 8, tx = Math.round(under ? x - 1 : x + CW * z / 2 - w / 2), ty = Math.round(under ? y + 16 : y + CH * z - 13), f = () => { slab(UI.g, tx, ty, w, 11, 3, INK); slab(UI.g, tx, ty + 10, w, 1, 0, HOT[2]); uiText(s, tx + w / 2 + 1, ty + 8, { color: HOT[0], align: 'center' }); };
    if (under) tags.push(f); else f();
  }
  const arrow = (x, y, s, col) => { const g = UI.g; g.fillStyle = col; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 1.1, y); g.lineTo(x, y + s); g.fill(); };
  // the number it had and the number it has
  function fromTo(a, b, cx, y) { const wa = uiTextW(String(a)), wb = uiTextW(String(b)), x = Math.round(cx - (wa + wb + 11) / 2); uiText(String(a), x, y, { color: HY.dim }); arrow(x + wa + 3, y - 3.5, 3, HY.dim); uiText(String(b), x + wa + 11, y, { color: b > a ? GOOD : b < a ? BAD : CREAM }); }
  function chip(x, y) { const g = UI.g; for (let i = 0; i < 2; i++) { const y2 = y - i * 2.6; g.fillStyle = INK; g.beginPath(); g.ellipse(x, y2 + 0.8, 6, 3, 0, 0, 7); g.fill(); g.fillStyle = i ? '#a8a296' : '#6e1420'; g.beginPath(); g.ellipse(x, y2 + 0.5, 5.2, 2.3, 0, 0, 7); g.fill(); g.fillStyle = i ? '#f0ece0' : '#c45050'; g.beginPath(); g.ellipse(x, y2 - 0.4, 5.2, 2.1, 0, 0, 7); g.fill(); } }
  // a card with what was done to it: its new number in the corner, the change over its face, and under it the old number and the new
  const says = (q, r) => [q === r.c && r.down ? 'FACE DOWN' : '', q === r.c && r.t === 'play' && q.id === 'xMagistrate' && !r.down ? 'LOCKED IT' : '', q.gone === 'eaten' ? 'EATEN' : q.gone || q === r.c && r.home ? 'TO HAND' : '', q.froze ? 'FROZEN' : '', q.came ? 'CAME TOO' : '', q.p >= 0 && q.p !== r.p && r.t !== 'fold' ? POTNAME[q.p].toUpperCase() + ' POT' : ''].filter(Boolean);
  const moved = q => !q.gone && !q.dark && q.v0 !== q.v1, under = (q, r) => (moved(q) ? 1 : 0) + says(q, r).length;
  function shown(M, q, r, x, y, z, k) {
    const g = UI.g, cx = x + CW * z / 2, dark = q.dark; card(g, { id: q.id, v: q.v1, uid: q.uid, pin: q.pin }, x, y, Object.assign({ z, dim: q.gone === 'eaten' }, dark ? { back: M.backOf(1) } : null));
    const b = dark ? [] : [q.cut ? -q.cut : 0, q.up].filter(Boolean), zb = Math.min(1, z) * k; b.forEach((n, i) => badge(n, cx + (b.length > 1 ? (i ? 11 : -11) * z : 0), y + CH * z * 0.56, zb));
    let yy = y + CH * z + 11; if (moved(q)) { fromTo(q.v0, q.v1, cx, yy); yy += 10; } for (const s of says(q, r)) { uiText(s, cx, yy, { color: / POT$/.test(s) ? HY.dim : CREAM, align: 'center' }); yy += 10; }
  }
  function draw(M, r) {
    if (!r) return; const g = UI.g, wide = Stage.wide, age = Proto.t - M.histAt, k = back(age, 0.16, 1.2), pot = p => POTNAME[p].toUpperCase(), C = r.c, grew = C && C.was !== C.id;
    // the words over it: who, and into which pot
    const word = (r.pl ? 'OPPONENT ' : 'YOU ') + { play: 'PLAYED', move: 'MOVED', fold: 'FOLDED', stand: 'STOOD', raise: 'RAISED', stay: 'STAYED IN' }[r.t], plain = r.t === 'raise' ? (r.chips[r.p] ? `${r.had} chips are now ${r.had * 2}.` : `From ${r.had} chips to ${r.had * 2}.`) : r.t === 'stay' ? `The pot has ${r.had * 2} chips now, and nobody can fold it.` : '', room = { w: Math.min(W - 12, wide ? M.L.tw - 6 : W - 12), h: (wide ? H : M.L.ry) - 14 };
    // (as large as there is room for: a card can change every card you have)
    const rows = [1, 0].map(w => r.fx.filter(q => q.w === w)).filter(q => q.length), chips = r.chips.map((n, p) => [n, p]).filter(q => q[0]).sort((a, b) => (a[1] === r.p ? -1 : a[1]) - (b[1] === r.p ? -1 : b[1])); let z = 1, zc = 1.5, per, cw, rh, gw, gh, mw, mh, w, h;
    for (const s of [1, 0.75, 0.6, 0.5]) { z = s; zc = !C ? 0 : rows.length && (s < 1 || !wide) ? 1 : 1.5; cw = Math.max(CW * z + 7, ...r.fx.flatMap(q => says(q, r)).map(s => uiTextW(s) + 5)); mw = C ? CW * zc + (grew ? CW + 16 : 0) : 0; mh = C ? CH * zc + under(C, r) * 10 + chips.length * 13 + 8 : 0; per = Math.max(1, Math.floor((room.w - 24 - mw - (C ? 24 : 0)) / cw)); rh = rows.map(q => CH * z + 12 + Math.max(...q.map(c => under(c, r))) * 10);
      gw = rows.length ? Math.max(...rows.map(q => Math.min(q.length, per))) * cw : 0; gh = rows.reduce((n, q, i) => n + 11 + Math.ceil(q.length / per) * rh[i], 0); h = 26 + Math.max(mh, gh) + (r.got ? 17 : 0) + (r.t === 'stand' || plain ? 14 : 0); if (h <= room.h) break; }
    const hw = uiTextW(word) + (r.p >= 0 ? 14 + (r.t === 'move' ? uiTextW(pot(r.from)) + 12 : 0) + uiTextW(pot(r.p) + ' POT') : 0); w = Math.max(hw + 26, plain ? uiTextW(plain) + 24 : 0, mw + (C && gw ? 24 : 0) + gw + 24, r.none ? 122 : r.got ? 104 : r.t === 'stand' ? 84 : 0);
    const P = M.L.past, ty = M.histY == null ? P.y : M.histY, x = Math.round(wide ? P.x + TW + 14 - (1 - k) * 12 : clamp(P.x, 6, W - w - 6)), y = Math.round(wide ? clamp(ty - h / 2, 5, H - h - 6) : Math.max(5, M.L.ry - h - 9 + (1 - k) * 8));
    g.globalAlpha = ease(age, 0.09); g.fillStyle = 'rgba(5,4,10,0.7)'; g.fillRect(x + 4, y + 5, w, h); g.fillStyle = who(r.pl); g.fillRect(x - 1.5, y - 1.5, w + 3, h + 3); g.beginPath(); if (wide) { const yy = clamp(ty, y + 9, y + h - 9); g.moveTo(x - 1, yy - 7); g.lineTo(x - 8, yy); g.lineTo(x - 1, yy + 7); } else { const xx = P.x + TW / 2 + 2; g.moveTo(xx - 7, y + h + 1); g.lineTo(xx, y + h + 8); g.lineTo(xx + 7, y + h + 1); } g.fill(); g.fillStyle = '#171012'; g.fillRect(x, y, w, h);
    g.fillStyle = r.pl ? '#1d2a22' : '#3a1c10'; g.fillRect(x, y, w, 15); uiText(word, x + 9, y + 11, { color: r.pl ? GOOD : HOT[1] });
    if (r.p >= 0) { let xx = x + w - 9 - uiTextW(pot(r.p) + ' POT'); uiText(pot(r.p) + ' POT', xx, y + 11, { color: CREAM }); if (r.t === 'move') { arrow(xx - 8, y + 7.5, 3.4, HOT[1]); uiText(pot(r.from), xx - 12 - uiTextW(pot(r.from)), y + 11, { color: HY.dim }); } }
    const y0 = y + 22; let yy = y0;
    // the card itself
    if (C) { let cx = rows.length ? x + 11 : Math.round(x + (w - mw) / 2); const my = y0 + Math.max(0, (gh - mh) / 2); if (grew) { card(g, { id: C.was, v: C.v0 }, cx, my + (CH * zc - CH) / 2, {}); arrow(cx + CW + 5, my + CH * zc / 2, 5, HOT[1]); cx += CW + 16; }
      shown(M, C, r, cx, my, zc, k); yy = my + CH * zc + under(C, r) * 10 + 14;
      const cwd = Math.max(0, ...chips.map(([n, p]) => 16 + bigText((n > 0 ? '+' : '') + n, 1, CREAM).tw + (p === r.p ? 0 : 5 + uiTextW(pot(p))))); for (const [n, p] of chips) { const s = (n > 0 ? '+' : '') + n, e = p === r.p ? '' : pot(p), sx = Math.round(cx + CW * zc / 2 - cwd / 2); chip(sx + 6, yy - 1); num(g, s, sx + 15, yy - 8, 1, n > 0 ? HOT[0] : BAD); if (e) uiText(e, sx + 20 + bigText(s, 1, CREAM).tw, yy, { color: HY.dim }); yy += 13; }
      if (rows.length) { const ax = cx + CW * zc + 8; arrow(ax + 1, my + CH * zc / 2 + 1, 6, INK); arrow(ax, my + CH * zc / 2, 6, who(r.pl)); } }
    // the others: theirs above, yours below
    { const gx = x + (C ? 11 + mw + 22 : 12); let ry = y0 + (C ? Math.max(0, (mh - gh) / 2) : 0); rows.forEach((q, i) => { const them = q[0].w; uiText(them ? "OPPONENT'S" : 'YOURS', gx + 1, ry + 6, { color: them ? THEM : HOT[1] }); ry += 11; q.forEach((c, j) => shown(M, c, r, gx + (j % per) * cw + (cw - 7 - CW * z) / 2, ry + Math.floor(j / per) * rh[i], z, k)); ry += Math.ceil(q.length / per) * rh[i]; }); if (!C) yy = ry; }
    if (plain) { uiText(plain, x + 11, yy + 8, { color: CREAM }); yy += 12; }
    if (r.none) { uiText('Nothing left to play.', x + 11, yy + 8, { color: CREAM }); yy += 12; }
    if (r.got) { const s = (r.got.w ? 'OPPONENT GETS' : 'YOU GET'); yy = Math.max(yy, y + h - 17); uiText(s, x + 11, yy + 9, { color: r.got.w ? GOOD : HOT[1] }); const sx = x + 17 + uiTextW(s); chip(sx + 6, yy + 7); num(g, r.got.n, sx + 15, yy, 1, HOT[0]); }
    else if (r.t === 'stand' && !r.none) uiText('No more turns.', x + 11, yy + 8, { color: CREAM });
    g.globalAlpha = 1; return { x, y, w, h, z };
  }
  return { look, record, stood, line, step, draw, mark, arrow, TW };
})();
