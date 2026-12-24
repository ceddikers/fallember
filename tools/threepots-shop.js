'use strict';
// THREE POTS, the Dealer's shop (2026-12-24, the user: "Build the shop"). In town, once he has been beaten at cards: cards nobody else has, cloths for the table and sets of chips, for
// embers. What he has lies in front of you on three shelves. A click looks at it, and the button at the bottom right takes it. No card here is stronger than one you win in a fight.
// (Four cards are there from the start. Twelve more, the user: "lets add some cards to the shop! like shop only cards, can be some normal enemies?", each once you have met whoever is on it: the
// game says what is on sale. The shelf grows a second row, then pages. What you have bought stands last.)
// (On its own, the card game has no embers: the cards are won like any other, and the cloths and chips are simply there to choose from.)
(() => {
  const U = TPUI, { DEFS, save: SAVE, host: HOST } = TP, { keep, textOf } = TP.parts, { Stage, tap, over, head, foot, card, reading, lines, verb, SHADE, SLAB, STILL, CW, CH, BW } = U;
  const LOOK = { '': 'HOUSE', blossom: 'BLOSSOM', moon: 'MOONLIGHT', dawn: 'FIRST LIGHT' }, looks = (kind, say0, say) => Object.keys(LOOK).map(v => ({ id: v && kind + '-' + v, kind, v, name: LOOK[v], say: v ? say : say0 }));
  const WARES = Object.keys(DEFS).filter(id => DEFS[id].shop), SHELF = [{ k: 'CARDS', L: [] }, { k: 'CLOTHS', L: looks('cloth', 'Every table has a cloth of its own.', 'It covers every table you play at.') }, { k: 'CHIPS', L: looks('chips', 'White, red and gold.', 'They go in every pot you play for.') }];
  const Shop = {
    r: 0, i: 0, page: 0, rows: 1, pageT: -9, pageD: 1, selT: -9, deny: -9, putT: -9, was: '', got: null, landed: 0, line: '', lineT: -99, shown: null,
    shelves: () => (HOST ? SHELF : SHELF.slice(1)), it() { const S = this.shelves(); this.r = Math.min(this.r, S.length - 1); this.i = Math.min(this.i, S[this.r].L.length - 1); return S[this.r].L[this.i]; },
    // the cards he has to sell, the new ones first and those you have bought last, and how many more there are to come. As you found them when you came in: nothing moves while you stand there
    stock() { const L = WARES.filter(id => HOST.shop[id] || SAVE.coll.includes(id)).map(id => ({ id, kind: 'card' })), at = this.r ? null : SHELF[0].L[this.i]; SHELF[0].L = L.filter(this.fresh).concat(L.filter(w => !this.has(w) && !this.fresh(w)), L.filter(this.has)); const n = at ? SHELF[0].L.findIndex(w => w.id === at.id) : -1; if (n >= 0) this.i = n; else if (!this.r) this.i = 0; },
    more: () => WARES.some(id => !HOST.shop[id] && !SAVE.coll.includes(id)),
    // new since you were last here, until you have looked at it. (The first time, nothing is marked: it is all new)
    fresh: w => !!HOST && w.kind === 'card' && !!SAVE.seen.wares && !SAVE.seen.wares.includes(w.id) && !SAVE.coll.includes(w.id),
    news() { return HOST && HOST.shop ? WARES.filter(id => HOST.shop[id] && (SAVE.seen.wares ? this.fresh({ id, kind: 'card' }) : SAVE.seen.shop && DEFS[id].foe && !SAVE.coll.includes(id))).length : 0; },
    look() { const w = this.it(); if (w && Proto.t - this.selT > 1.2 && this.fresh(w)) { SAVE.seen.wares.push(w.id); keep(); } },
    has: w => (w.kind === 'card' ? SAVE.coll.includes(w.id) : !w.v || !HOST || (SAVE.bought || []).includes(w.id)), on: w => w.kind !== 'card' && (SAVE[w.kind] || '') === w.v, price: w => HOST.shop[w.id],
    left() { return SHELF.flatMap(S => S.L).filter(w => !this.has(w)); },
    enter() {
      this.selT = Proto.t; this.got = null; this.deny = -9; if (!HOST) return; if (!SAVE.seen.wares) { SAVE.seen.wares = WARES.filter(id => HOST.shop[id] && !(SAVE.seen.shop && DEFS[id].foe)); keep(); } const n = this.news(); this.stock(); CardFace.fetch(SHELF[0].L.map(w => w.id)); this.shown = HOST.embers;
      if (Proto.t - (this.leftT || -99) > 60 || !this.leftT) this.tell(!this.left().length ? (this.more() ? 'Nothing new yet. We could play instead.' : "You've bought everything I had. We could play instead.") : !SAVE.seen.shop ? 'Have a look. I get more cards in when you meet someone new out there.' : n ? (n > 1 ? 'I have some new ones since you were last here.' : 'I have a new one since you were last here.') : this.empty ? 'Back for another look? Go ahead.' : 'There you are. Have a look.'); this.empty = true;
      if (!SAVE.seen.shop) { SAVE.seen.shop = 1; keep(); }
    },
    tell(s) { this.line = s; this.lineT = Proto.t; },
    pick(r, i) { if (r === this.r && i === this.i) return; this.r = r; this.i = i; this.selT = Proto.t; snd('uiMove'); if (!r && HOST) this.turn(Math.floor(i / (this.rows * 4))); },
    // the next page of cards, or the one before
    turn(p) { const n = Math.ceil(SHELF[0].L.length / (this.rows * 4)); p = clamp(p, 0, Math.max(0, n - 1)); if (p === this.page) return false; this.pageD = p > this.page ? 1 : -1; this.page = p; this.pageT = Proto.t; return true; },
    flip(d) { const per = this.rows * 4, n = Math.ceil(SHELF[0].L.length / per), p = this.page + d; if (p < 0 || p >= n) { snd('deny'); return; } if (this.r) { this.turn(p); snd('uiMove'); } else this.pick(0, Math.min(p * per + this.i % per, SHELF[0].L.length - 1)); },
    // the button: buy it, put it on, or put the card in your deck
    take() {
      const w = this.it(); if (this.has(w)) { if (w.kind === 'card') { if (SAVE.deck.includes(w.id)) { snd('deny'); return; } snd('ok'); this.leftT = Proto.t; Proto.go('tpDeck', { put: w.id, from: 'tpShop' }, 'cut'); } else if (this.on(w)) snd('deny'); else { this.put(w); keep(); } return; }
      if (HOST.embers < this.price(w)) { this.deny = Proto.t; snd('deny'); this.tell(`You need ${this.price(w) - HOST.embers} more for that. I'll keep it here for you.`); return; }
      this.empty = false; const n = SHELF[0].L.filter(this.has).length; if (w.kind === 'card') { SAVE.coll.push(w.id); TP.gained(w.id); this.got = { id: w.id, t: Proto.t }; this.landed = 0; } else { (SAVE.bought = SAVE.bought || []).push(w.id); this.put(w); } HOST.buy(w.id, SAVE); snd('coin');
      this.tell(!this.left().length ? "That's everything I had." : w.kind === 'card' && this.more() && SHELF[0].L.every(this.has) ? "That's all for now. Meet someone new and I'll have their card too." : w.kind === 'card' ? (n ? 'Another one for your deck.' : 'Put it in your deck before you forget.') : w.kind === 'cloth' ? "I'll have it on the table when you sit down." : "I'll count them out before we start.");
    },
    put(w) { this.was = SAVE[w.kind] || ''; SAVE[w.kind] = w.v; this.putT = Proto.t; snd('dlLay'); TPFeel.buzz(14); },
    key(code) {
      if (this.got) { if (!/^(Enter|Space|Escape)$/.test(code)) return; if (Proto.t - this.got.t < 1) { this.got.t = Proto.t - 1; return; } this.got = null; this.lineT = this.selT = Proto.t; snd('ok'); return; }
      const S = this.shelves(), n = S.length, m = /^Arrow(\w+)/.exec(code); if (m) this.along(m[1], S); else if (code === 'Escape') Proto.go('tpTitle', null, 'wipe'); else if (code === 'KeyM') TP.flipMusic(); else if (code === 'Enter' || code === 'Space') this.take();
    },

    // from thing to thing: along a shelf (and on to the next page of cards), and from one shelf to the next in the same place
    along(d, S) {
      const cards = HOST && !this.r, L = S[this.r].L, per = this.rows * 4, n = S.length; if (d === 'Left' || d === 'Right') { this.pick(this.r, (this.i + (d === 'Left' ? L.length - 1 : 1)) % L.length); return; }
      const up = d === 'Up'; if (cards) { const j = this.i + (up ? -4 : 4), p = Math.floor(this.i / per); if (j >= p * per && Math.floor(j / 4) <= Math.floor((Math.min(L.length, (p + 1) * per) - 1) / 4)) { this.pick(0, Math.min(j, L.length - 1)); return; } }
      const r = (this.r + (up ? n - 1 : 1)) % n, c = this.i % 4; if (HOST && !r) { const a = this.page * per, last = Math.min(SHELF[0].L.length, a + per) - 1; this.pick(0, Math.min(last, up ? a + Math.floor((last - a) / 4) * 4 + c : a + c)); } else this.pick(r, c);
    },

    // ---------------------------------------------------------------- what it looks like
    // an ember, dot by dot: a dark red edge, an orange body, and a hot heart low down
    ember(x, y, n = 1) { const g = UI.g; for (const [a, b, w, h, c] of [[1, 3, 5, 6, '#8a2410'], [0, 4, 7, 4, '#8a2410'], [2, 1, 3, 3, '#8a2410'], [3, 0, 1, 2, '#8a2410'], [2, 3, 3, 5, '#ff8a2a'], [1, 5, 5, 2, '#ff8a2a'], [3, 1, 1, 3, '#ff8a2a'], [2, 5, 3, 2, '#ffd27a'], [3, 4, 1, 4, '#ffd27a'], [3, 6, 1, 1, '#fff3d6']]) { g.fillStyle = c; g.fillRect(x + a * n, y + b * n, w * n, h * n); } },
    // how many you have, top right. It counts down as you pay
    purse(y) { const g = UI.g, d = HOST.embers - this.shown, dt = clamp(Proto.t - (this.purseT || 0), 0, 0.05); this.purseT = Proto.t; this.shown = Math.abs(d) < 0.6 ? HOST.embers : this.shown + d * (1 - Math.exp(-dt * 9)); const n = Math.round(this.shown), bad = Proto.t - this.deny < 0.4, T = bigText(String(n), 2, bad ? '#e8503a' : n !== HOST.embers ? HOT[0] : HOT[1], { outline: INK }), w = T.tw + 46, x = W - w - 4 + (bad ? uiDeny(Proto.t - this.deny) : 0); slab(g, x + 3, y + 3, w, 25, 7, SHADE); slab(g, x, y, w, 25, 7, SLAB); g.fillStyle = HOT[3]; g.fillRect(x + 7, y + 5, 2, 15); this.ember(x + 14, y + 4, 2); drawT(g, T, x + w - 9 - T.tw, y + 3); return w; },
    // the three shelves, and what stands on them
    shelf(S, r, x, y, w, h) {
      const g = UI.g, t = Proto.t, here = r === this.r, k = back(Proto.age - 0.06 - r * 0.05, 0.32), wide = Stage.wide, lw = wide ? (w > 330 ? 82 : 58) : 0, dx = -(1 - k) * (w + 40), n = wide && w > 330 ? 2 : 1, T = bigText(S.k, n, here ? HOT[0] : STILL, { outline: here ? HOT[4] : COAL[0], shear: wide ? -0.06 : 0 }); x += dx;
      slab(g, x - 14 + 4, y + 4, w + 14, h, 9, SHADE); if (here) blade(g, x - 14, y, w + 14, h, 9, 0, steel); else { slab(g, x - 14, y, w + 14, h, 9, SLAB); g.fillStyle = '#3a1a16'; g.fillRect(x - 14, y + h - 1, w + 5, 1); }
      // (the cards: one row or two, and a page at a time)
      const cards = HOST && !r, rows = cards ? this.rows : 1, per = rows * 4, P = cards ? Math.ceil(S.L.length / per) : 1, i0 = cards ? this.page * per : 0, top = y + (wide ? 0 : 13), room = (h - (wide ? 0 : 13)) / rows, st = (w - lw - 16) / 4, slide = cards ? 1 - ease(t - this.pageT, 0.2) : 0; if (wide) drawT(g, T, x + 5, y + (h - T.th) / 2 - (P > 1 ? 17 : 1)); else drawT(g, T, x + 8, y + 2);
      S.L.slice(i0, i0 + per).forEach((it, j) => {
        const i = i0 + j, by = wide ? y + Math.floor(j / 4) * room : j < 4 ? y : top + Math.floor(j / 4) * room, bh = wide || j >= 4 ? room : room + 13, top0 = top + Math.floor(j / 4) * room, foot0 = top0 + room, on = here && i === this.i, cx = Math.round(x + lw + 6 + st * (j % 4 + 0.5) + slide * 18 * this.pageD), bx = cx - st / 2, ov = over(bx, by, st, bh), a = on ? ease(t - this.selT, 0.14) : 0, mine = this.has(it), use = this.on(it), up = Math.round(a * 4 + (ov && !on && !Stage.touch ? 2 : 0)), hot = on || ov, th = room - 17, ty = top0 + 3 - up; g.save(); g.globalAlpha *= 1 - slide;
        tap(bx, by, st, bh, 'w' + r + i, () => this.pick(r, i), { pad: 0, hold: it.kind === 'card' ? { id: it.id } : undefined }); if (on) TPLook.glow(cx, ty + th / 2, 44 + 6 * a);
        if (it.kind === 'card') { const n = wide ? 0 : 5, z = Math.min(1.25, (th - n) / (CH + 2), (st - 7) / CW); const X = cx - CW * z / 2, Y = (n ? top0 + 5 - up / 2 : ty) + (th - CH * z) / 2 + 1; card(g, { id: it.id }, X, Y, { z, sel: on }); if (this.fresh(it)) this.tag(X + CW * z - 15, Y - 3);          // (upright: the number on its corner keeps clear of the shelf's name)
        if (ov) U.HOVER = { id: it.id }; }
        else if (it.kind === 'cloth') this.fold(it.v, cx, ty + th / 2 + 1, Math.min(st - 8, 58), Math.min(th, 46), on, hot);
        else { const z = Math.min(2.4, st / 24, th / 21), y0 = ty + th / 2 + 6 * z; g.save(); g.translate(cx, y0); g.scale(z, z); for (let q = 0; q < 4; q++) TPFeel.chipAt(-3.4, 1 - q * 3, q + 2, 1, it.v, true); for (let q = 0; q < 2; q++) TPFeel.chipAt(5.2, 2.6 - q * 3, q + 1, 1, it.v, true); g.restore(); if (on) this.frame(cx - st / 2 + 5, ty + 1, st - 10, th - 1); }
        // its price, or that it is yours
        const say = mine ? (use ? 'IN USE' : HOST ? 'YOURS' : '') : String(this.price(it)); if (!say) { g.restore(); return; } const few = !mine && HOST.embers < this.price(it), pw = uiTextW(say) + (mine ? 10 : 21), px = Math.round(cx - pw / 2), py = Math.round(foot0 - 15); slab(g, px + 1, py + 1, pw, 13, 3, INK); slab(g, px, py, pw, 13, 3, use ? HOT[4] : on ? '#3a1c10' : INK); if (mine) uiText(say, cx + 0.5, py + 10, { color: use ? '#fff2cc' : HY.dim, align: 'center' }); else { this.ember(px + 5, py + 2); uiText(say, px + 15, py + 10, { color: few ? '#c8705a' : hot ? HOT[0] : HOT[1] }); } g.restore();
      });
      if (P > 1) this.pager(P, x, y, wide ? lw : w - 16, h, T, wide);
    },
    tag(x, y) { const g = UI.g; slab(g, x + 1, y + 1, 26, 10, 2, INK); slab(g, x, y, 26, 10, 2, HOT[1]); U.barText('NEW', x + 5, y + 8, '#3a120a'); },
    // which page of cards this is, and an arrow each way. Under the shelf's name on a wide screen, beside it on a tall one
    pager(P, x, y, w, h, T, wide) {
      const g = UI.g, bw = wide ? 20 : 30, bh = wide ? 20 : 15, gap = wide ? 9 : 8 + P * 6, X = wide ? x + 5 : x + w - bw * 2 - gap - 2, Y = Math.round(wide ? y + (h + T.th) / 2 - 11 : y + 1); [-1, 1].forEach((d, k) => { const bx = X + k * (bw + gap), off = d < 0 ? this.page === 0 : this.page === P - 1, ov = !off && over(bx, Y, bw, bh), cx = bx + bw / 2, cy = Y + bh / 2; slab(g, bx + 1, Y + 1, bw, bh, 3, INK); slab(g, bx, Y, bw, bh, 3, off ? '#1a1012' : ov ? HOT[4] : '#3a1c10'); g.fillStyle = off ? '#4a3a36' : ov ? HOT[0] : HOT[1]; g.beginPath(); g.moveTo(cx + 3 * d, cy); g.lineTo(cx - 2.5 * d, cy - 4.5); g.lineTo(cx - 2.5 * d, cy + 4.5); g.fill(); tap(bx, Y, bw, bh, 'pg' + d, () => this.flip(d), { pad: wide ? 3 : 5 }); });
      for (let i = 0; i < P; i++) { const a = i === this.page, cx = wide ? X + bw + gap / 2 - (P - 1) * 4 + i * 8 : X + bw + 7 + i * 6, cy = wide ? Y + bh + 7 : Y + bh / 2; g.fillStyle = INK; g.fillRect(cx - 2.5, cy - 2.5, 5, 5); g.fillStyle = a ? HOT[1] : '#6a4a3a'; g.fillRect(cx - 1.5, cy - 1.5, 3, 3); }
    },
    // corners round what you are looking at, where it is not a card
    frame(x, y, w, h) { const g = UI.g; for (const [c, o] of [[INK, 1], [HOT[0], 0]]) { g.fillStyle = c; for (const [X, Y, i, j] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { g.fillRect((i > 0 ? X : X - 8) - o, (j > 0 ? Y : Y - 1.5) - o, 8 + o * 2, 1.5 + o * 2); g.fillRect((i > 0 ? X : X - 1.5) - o, (j > 0 ? Y : Y - 8) - o, 1.5 + o * 2, 8 + o * 2); } } },
    // a cloth, folded: the middle of it on top, and its folds showing along the foot
    table(v) { return TPLook.ready(U.layout(3), 'dealer', v, 4); },
    fold(v, cx, cy, w, h, on, hot) {
      const g = UI.g, T = this.table(v), x = Math.round(cx - w / 2), y = Math.round(cy - h / 2), hh = h - 7; if (!T) return; const k = T.c.width / (U.layout(3).tw + T.m * 2), L = U.layout(3), r = Math.min(L.pw * 0.5, L.gapMid * 0.62), ch = r * 2 * hh / w; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.fillStyle = SHADE; g.fillRect(x + 3, y + 4, w, h);
      for (let i = 2; i >= 0; i--) { const yy = y + hh - 5 + i * 3.4; g.fillStyle = INK; g.beginPath(); g.roundRect(x - 1 + i * 0.5, yy, w + 2 - i, 7, 3); g.fill(); g.save(); g.beginPath(); g.roundRect(x + i * 0.5, yy + 1, w - i, 5, 2.4); g.clip(); g.drawImage(T.c, (L.px(1) - L.tx + T.m) * k, (L.th * 0.3 + T.m) * k, L.pw * k, 12 * k, x, yy + 1, w, 5); g.fillStyle = `rgba(0,0,0,${0.18 + i * 0.12})`; g.fillRect(x, yy + 3, w, 3); g.restore(); }
      g.fillStyle = INK; g.beginPath(); g.roundRect(x - 1, y - 1, w + 2, hh + 2, 3); g.fill(); g.beginPath(); g.roundRect(x, y, w, hh, 2); g.clip(); g.drawImage(T.c, (L.px(1) + L.pw / 2 - r - L.tx + T.m) * k, (L.mid - L.ty - ch / 2 + T.m) * k, r * 2 * k, ch * k, x, y, w, hh); g.fillStyle = 'rgba(255,244,220,0.14)'; g.fillRect(x, y, w, 1); g.restore(); if (on) this.frame(x - 4, y - 4, w + 8, h + 7);
    },
    // what you are looking at, close up: a card to read, or your table with the cloth or the chips on it
    show(w, x, y0, pw, y1) {
      const g = UI.g, t = Proto.t, a = ease(t - this.selT, 0.16); if (w.kind === 'card') { reading({ id: w.id }, Math.round(x + (pw - BW) / 2), y0, y1, true); return; }
      const L = U.layout(3), fresh = this.on(w) && t - this.putT < 0.5, cloth = w.kind === 'cloth' ? w.v : SAVE.cloth || '', chips = w.kind === 'chips' ? w.v : SAVE.chips || '', T = this.table(cloth), T0 = fresh && w.kind === 'cloth' && this.table(this.was), N = bigText(w.name, 2, HOT[0], { outline: INK, shear: -0.04 }), Ls = lines(w.say, pw - 8), wh = N.th + Ls * 10 + 14, hh = y1 - y0 - wh, near = w.kind === 'chips' ? 2.3 : 1, s = Math.min((pw - 6) / (L.tw + 10), (hh - 6) / (L.th + 10)), bw = L.tw * s, bh = L.th * s, bx = Math.round(x + (pw - bw) / 2), by = Math.round(y0 + Math.max(2, (hh - bh) / 2) + (1 - a) * 6), m = T && T.m;
      g.save(); g.globalAlpha = a; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.fillStyle = 'rgba(3,2,5,0.5)'; g.beginPath(); g.roundRect(bx - 2, by + 3, bw + 6, bh + 5, 6); g.fill(); if (!T) { g.restore(); return; }
      // (chips: nearer, over the middle pot)
      g.beginPath(); g.rect(bx - m * s, by - m * s, bw + m * 2 * s, bh + m * 2 * s); if (near > 1) g.clip(); g.translate(bx + bw / 2, by + bh / 2); g.scale(s * near, s * near); g.translate(-L.tx - L.tw / 2, -(near > 1 ? L.mid : L.ty + L.th / 2)); const lay = (Q, f) => { g.save(); if (f < 1) { g.beginPath(); g.rect(L.tx - m, L.ty - m, (L.tw + m * 2) * f, L.th + m * 2); g.clip(); } g.drawImage(Q.c, L.tx - m, L.ty - m, L.tw + m * 2, L.th + m * 2); g.restore(); }; if (T0) lay(T0, 1); lay(T, T0 ? ease(t - this.putT, 0.4) : 1);
      // (a game half played: their cards are face down here, yours are the first of your deck)
      const z = L.zOf(3), D = SAVE.deck.length > 4 ? SAVE.deck : ['b1', 'c1', 'l1', 's1', 'b2']; [[0, 0, 1], [1, 0, 1], [1, 1, 1], [2, 0, 1], [0, 0, 0], [0, 1, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0]].forEach(([p, i, pl], j) => { const [cx, cy] = L.slot(p, pl, i, 3); card(g, { id: D[(j + 1) % D.length] }, cx, cy, pl ? { z, back: 1 } : { z }); });
      const Z = near > 1 ? 2.2 : 1.7, drop = fresh && w.kind === 'chips' ? t - this.putT : 9; for (let p = 0; p < 3; p++) { g.save(); g.translate(L.px(p) + L.pw / 2, L.mid + 5); g.scale(Z, Z); [[-9, 0, 5], [6, -1.6, 3], [0, 4, 2 + p]].forEach(([dx, dy, n], q) => { for (let j = 0; j < n; j++) { const f = clamp((drop - q * 0.05 - j * 0.03) / 0.16, 0, 1); if (f > 0) TPFeel.chipAt(dx, dy - j * 3 - (1 - f * f) * 26, j + q + p, 1, chips, true); } }); g.restore(); }
      g.restore(); if (near > 1) { g.save(); g.globalAlpha = a; for (const [c, o, lw] of [[INK, 1.5, 3], ['#8a5a26', 1, 1.4], ['#ffd27a', 0.6, 0.5]]) { g.strokeStyle = c; g.lineWidth = lw; g.strokeRect(bx - m * s - o, by - m * s - o, bw + m * 2 * s + o * 2, bh + m * 2 * s + o * 2); } g.restore(); }
      const ty = Math.round(Math.min(by + bh + m * s + 6, y1 - wh + 4)); g.save(); g.globalAlpha = a; drawT(g, N, Math.round(x + pw / 2 - N.tw / 2), ty); uiWrapLines(w.say, pw - 8, {}).forEach((q, i) => uiText(q, x + pw / 2, ty + N.th + 14 + i * 10, { color: CREAM, align: 'center' })); g.restore();
    },
    // how many rows of cards there is room for. (The window turned or was pulled: the page that has what you are looking at)
    fit(rows) { if (rows !== this.rows) { this.rows = rows; this.page = HOST && !this.r ? Math.floor(this.i / (rows * 4)) : 0; } },
    draw() {
      U.TIP = null; U.HOVER = null; const g = UI.g, t = Proto.t, wide = Stage.wide; this.look();
      if (this.got) { const s = t - this.got.t - 0.1, cx = W / 2; g.fillStyle = '#0b0708'; g.fillRect(0, 0, W, H); const gl = g.createRadialGradient(cx, H * 0.46, 10, cx, H * 0.46, Math.max(W, H) * 0.6); gl.addColorStop(0, '#5a2410'); gl.addColorStop(1, 'rgba(11,7,8,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); tap(0, 0, W, H, 'got', () => this.key('Enter'), { pad: 0 }); TP.landing(this, this.got.id, s, 'YOURS NOW', `${verb()} anywhere to go on.`); return; }
      backdrop(1, wide ? 'THE SHOP' : 'SHOP', Proto.age, 260, { wordN: 7 }); for (const w of SHELF[1].L) if (!this.table(w.v)) break;          // (the cloths are made one after another, a little of each frame)
      const w = this.it(), mine = this.has(w), S = this.shelves(), y0 = head(HOST ? (wide ? "THE DEALER'S SHOP" : 'SHOP') : wide ? 'CLOTHS AND CHIPS' : 'YOUR TABLE', { n: 2 }) + 2, act = !mine ? { k: `BUY ${this.price(w)}`, hot: true } : w.kind === 'card' ? (SAVE.deck.includes(w.id) ? { k: 'IN YOUR DECK', off: true } : { k: 'PUT IN DECK', hot: true }) : this.on(w) ? { k: 'IN USE', off: true } : { k: 'USE THIS', hot: true };
      const said = this.line && t - this.lineT < 7, y1 = foot(said ? `The Dealer: "${this.line}"` : `${verb()} something to see it up close.`, [{ k: 'BACK', click: () => Proto.key('Escape') }, Object.assign(act, { id: 'take', click: () => this.take() })], { deny: this.deny });
      if (wide) {
        const pw = Math.min(250, Math.max(182, Math.round(W * 0.34))), px = W - pw - 6, rw = px - (HOST ? 72 : 14), top = y0 + 5, all = y1 - top - 2, tall = HOST && S[0].L.length > 4 && all >= 236, rh = Math.min(104, Math.floor((all - (tall ? Math.round(all * 0.52) : 0)) / (S.length - (tall ? 1 : 0)))), h0 = tall ? Math.min(176, Math.round(all * 0.52)) : rh, py = HOST ? 30 : 8; this.fit(tall ? 2 : 1); if (HOST) this.purse(3);
        // (he stands at the end of his shelves)
        if (HOST) U.dealer(px - 72, y1 - 96 + (Math.sin(t * 2.2) > 0.3 ? 1 : 0), 2); this.show(w, px, py, pw, y1 - 4); S.forEach((q, r) => this.shelf(q, r, 0, top + (r ? h0 + (r - 1) * rh : 0) + (S.length < 3 ? 10 : 0), rw, (r ? rh : h0) - 6));
      } else {
        this.fit(1); const rh = clamp(Math.floor((y1 - y0) * 0.178), 70, 96), sy = y1 - rh * S.length - 1; if (HOST) this.purse(3); const him = HOST && W > 250, pw = him ? W - 84 : W - 12; if (him) U.dealer(W - 82, sy - 92 + (Math.sin(t * 2.2) > 0.3 ? 1 : 0), 2);
        this.show(w, 4, y0 + 2, pw, sy - 4); S.forEach((q, r) => this.shelf(q, r, 0, sy + r * rh, W - 8, rh - 5));
      }
    },
  };
  Proto.add('tpShop', Shop); TP.shop = Shop;
})();
