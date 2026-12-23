'use strict';
// THREE POTS, the screens (2026-12-22). The user: "can we do a full ui rehaul too to make it easy to understand, responsive, etc". The rules are in threepots.js.
//
// It fits any screen     The stage takes the window's own shape. One unit is always a whole number of the screen's dots where that can be done, so
//                        nothing is blurred by stretching. Two shapes: wide (table left, a side panel right) and tall (a phone held upright: one column).
// It says what to do     One strip between the table and your hand always says whose turn it is and what to do next. It is the only place for it.
// It shows the result    Carry a card over a pot and that pot shows what the totals would become, and whether you would be ahead. No sums to do.
// Any way in             Click, tap, drag, or keys. Pointing at a card reads it; on a touch screen, holding it does. At the table cards are only ever dragged.
// The look stays         docs/ui-kit.md: coal, ember, cream, leaning slabs, one hot choice. Cards and table are smooth, words are the game's own letters.
if (typeof App === 'undefined') window.App = {};          // (js/main.js's, when the whole game is there)
const TPUI = (() => {
  const { SUIT, NICK, DECK_N, DECK_PTS, SLOTS, TALK, TALK_END, TALK_OPEN, clockWords, POTNAME, NIGHT_LOSS, NIGHT_PAY, nightOffer, sayMove, choose, blocked, textOf, knackOf, costOf, baseOf, suitsOf, shuffle, keep, deckPts, deckOk, duel, unowned } = TP.parts;
  const { DEFS, FOES, TRICKS, RULES, save: SAVE } = TP, { newGame, trickGame, apply, advance, total, movesLeft, settle, clone } = TP.core;
  const CW = 44, CH = 56, BW = 136, BH = 192, AW = 128, AH = 184, GOOD = '#9af0b4', BAD = '#ff8a7a', SHADE = '#05040a', SLAB = '#191213', STILL = '#cbb9a6';

  // ================================================================ the stage
  const Stage = { k: 2, u: 2, wide: true, whole: true, touch: !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) };
  const snap = v => Math.round(v * Stage.k) / Stage.k, zsnap = z => Math.max(1, Math.floor(z * Stage.k + 0.01) / Stage.k);
  // (2026-12-23, for phones) The notch, the round corners and the bar at the foot of the glass: the stage keeps clear of them. Only a page that says viewport-fit=cover has any
  let probe = null; const edgesOf = () => { if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.appendChild(probe); } const s = getComputedStyle(probe); return [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(v => parseFloat(v) || 0); };
  function fit() {
    const [et, er, eb, el] = edgesOf(), c = App.canvas, cw = Math.max(160, innerWidth - el - er), ch = Math.max(160, innerHeight - et - eb), r = window.devicePixelRatio || 1, wide = cw / ch >= 1.2, [mw, mh] = wide ? [560, 300] : [270, 480];
    const most = Math.min(cw * r / mw, ch * r / mh); let k = Math.floor(most + 0.001), u = k / r, whole = true;
    // (a whole number of dots to a unit, unless that would leave the words too small to read: then a finer stage is made and brought down)
    // (on a phone's fine glass nobody sees the difference, so there the stage fills the screen: a phone on its side had words an eighth smaller than they could be)
    if (k < 1 || (u < 1.9 && k / most < (Stage.touch && r >= 2 ? 0.95 : 0.88))) { u = most / r; k = Math.max(2, Math.ceil(most)); whole = false; }
    k = Math.min(k, 8); W = Math.ceil(cw / u - 0.01); H = Math.ceil(ch / u - 0.01); Object.assign(Stage, { k, u, wide, whole });
    c.width = W * k; c.height = H * k; c.style.width = W * u + 'px'; c.style.height = H * u + 'px'; c.style.marginLeft = el + 'px'; c.style.marginTop = et + 'px'; UI.c = c; UI.g = c.getContext('2d');
    const was = CardFace.DD; CardFace.dots(k); if (CardFace.DD !== was || !fit.warmed) { fit.warmed = 1; CardFace.warm([() => tableArt(layout())]); }
    tables.clear(); once.clear();
  }
  // (2026-12-23) A browser that meets a new kind of drawing stops while it makes a program for it, up to a fifth of a second each, and keeps it for next time. The
  // first duel had several at once: the screen froze as you sat down, and again as their first card flew in. So the stage gets a dab of each before its first
  // frame, black on black, while the page is still opening. Only what the duel draws and no menu does: every kind costs a slow computer something. (Solid and
  // see-through are different kinds. So are plain and tilted, and square and rounded lines.)
  function prime() {
    const INKY = '#0b0809', INKY2 = '#0c090a', HALF = 'rgba(11,8,9,0.5)', [c, q] = mk(64, 64), g = uiBegin();
    const lin = (g, n, to) => stops(g.createLinearGradient(0, 0, 0, 40), n, to), rad = (g, n, to) => stops(g.createRadialGradient(20, 20, 1, 20, 20, 20), n, to), stops = (G, n, to) => { for (let i = 0; i < n; i++) G.addColorStop(i / (n - 1), i % 2 ? to : INKY); return G; };
    const box = (g, f) => { g.fillStyle = f; g.fillRect(4, 4, 30, 30); }, oval = (g, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(20, 20, 16, 9, 0, 0, 7); g.fill(); }, slant = (g, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(3, 9); g.lineTo(34, 4); g.lineTo(30, 33); g.lineTo(6, 30); g.fill(); }, round = (g, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(4, 4, 30, 30, 5); g.fill(); };
    const line = (g, col, w, join = 'miter', cap = 'butt') => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = join; g.lineCap = cap; g.beginPath(); g.moveTo(4, 4); g.lineTo(40, 12); g.lineTo(16, 34); g.closePath(); g.stroke(); }, ring = (g, col) => { g.strokeStyle = col; g.lineWidth = 0.8; g.beginPath(); g.ellipse(20, 20, 16, 9, 0, 0, 7); g.stroke(); };
    const inside = (g, f, soft) => { g.save(); g.beginPath(); if (soft) g.roundRect(2, 2, 40, 40, 5); else g.rect(2, 2, 40, 40); g.clip(); f(); g.restore(); }, pic = (g, z, fine = true) => { g.imageSmoothingEnabled = fine; g.imageSmoothingQuality = 'high'; g.drawImage(c, 4, 4, 64 * z, 64 * z); };
    // sheets of their own: the table, the backs, the marks and crowns
    box(q, INKY); round(q, lin(q, 5, INKY2)); oval(q, lin(q, 3, INKY2)); slant(q, lin(q, 6, INKY2)); oval(q, rad(q, 3, INKY2)); oval(q, HALF); round(q, HALF); ring(q, HALF); line(q, HALF, 0.8); line(q, INKY, 2.4, 'round'); inside(q, () => line(q, HALF, 0.8, 'miter', 'round'));
    inside(q, () => { box(q, rad(q, 3, HALF)); box(q, lin(q, 2, HALF)); box(q, HALF); line(q, HALF, 0.5); }, 1); inside(q, () => slant(q, INKY)); q.save(); q.rotate(0.8); oval(q, INKY); box(q, INKY); q.restore();
    { const [, p] = mk(64, 64); box(p, INKY); p.globalCompositeOperation = 'destination-in'; pic(p, 1, false); pic(p, 0.6); p.globalCompositeOperation = 'destination-out'; line(p, INKY, 0.5); p.globalCompositeOperation = 'source-in'; box(p, INKY); g.drawImage(p.canvas, 0, 0); }
    // the stage: chips, cards at rest and in the air, their shadows and shine, the line of past moves, the numbers that pop up
    pic(g, 1 / Stage.k, false); pic(g, 0.3); pic(g, 1.7); oval(g, INKY); box(g, lin(g, 2, HALF)); box(g, lin(g, 5, HALF)); inside(g, () => { pic(g, 0.3); pic(g, 1.7); });          // (the blend of five is the shine that crosses a large special card)
    for (const tilt of [0, 0.1]) { g.save(); g.rotate(tilt); inside(g, () => slant(g, HALF)); if (tilt) { pic(g, 0.3); slant(g, INKY); box(g, HALF); } g.globalAlpha = 0.5; round(g, INKY); box(g, INKY); pic(g, 0.3); g.restore(); } g.save(); g.globalAlpha = 0.5; pic(g, 1.7); inside(g, () => { box(g, HALF); box(g, INKY); slant(g, INKY); pic(g, 0.3); pic(g, 1.7); }); g.restore();
  }
  uiBegin = () => { const g = UI.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.fillStyle = COAL[0]; g.fillRect(0, 0, UI.c.width, UI.c.height); g.setTransform(Stage.k, 0, 0, Stage.k, 0, 0); return g; };
  uiEnd = () => {};          // (the stage is the page's own canvas)
  // (2026-12-23, for phones) The backdrop of tools/proto/kit.js, dot for dot, but its band, its drifting lines and the glow at its foot are painted once and kept: painted anew they were
  // fifteen to thirty thousand little squares a frame, five sixths of all the work the page did, and a phone could not keep up.
  const once = new Map(), sheet = (key, w, h, paint) => { let c = once.get(key); if (!c) { const [d, p] = mk(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h))); paint(p); once.set(key, c = d); } return c; };
  backdrop = (lean, word, wordAge, wordX, o = {}) => {
    const g = UI.g, t = Proto.t, bx = o.bandX || (lean > 0 ? 400 : 240), fr = Math.ceil(H * 0.55) + 1;
    g.drawImage(sheet('band' + lean + bx, W, H, p => { p.fillStyle = COAL[0]; p.fillRect(0, 0, W, H); for (let y = 0; y < H; y++) { const c = lean > 0 ? bx - y * 0.55 : bx + y * 0.55, w0 = 170, r = (col, x, w) => { p.fillStyle = col; p.fillRect(Math.round(x), y, w, 1); }; r('#150a0b', c, w0); r('#1f0e0e', c + 26, w0 - 52); p.fillStyle = '#28110f'; for (let x = 0; x < 70; x += 2) if (bayer(x + (y & 1), y) < 0.5) p.fillRect(Math.round(c + 50 + x + (y & 1)), y, 1, 1); r('#6a1c10', c, 1); r('#6a1c10', c + w0, 1); if (hash2(y, 3, 1) < 0.12) r(HOT[3], c + w0 + 1, 1); } }), 0, 0);
    for (let k = 0; k < 6; k++) { const off = ((t * (10 + k * 3) + k * 151) % 820) - 90, x = Math.round(lean > 0 ? off - fr : off); if (x < W && x + fr > 0) g.drawImage(sheet('line' + lean + k, fr + 1, H, p => { p.fillStyle = '#211617'; for (let y = 0; y < H; y++) if ((y + k * 7) % 23 < 15) p.fillRect(Math.round(lean > 0 ? fr - y * 0.55 : y * 0.55), y, 1, 1); }), x, 0); }
    if (word) { const T = bigText(word, o.wordN || 8, '#1a0e0f', { outline: '#2c1314', shear: -0.12, ow: 2 }), k = ease(wordAge, 0.35); drawT(g, T, wordX + (1 - k) * 70 * lean - ((t * 5) % 30) * lean, o.wordY === undefined ? 6 : o.wordY); }
    embers(g, t, 46); if (o.foot === false) return;
    const br = Math.round((0.85 + Math.sin(t * 1.3) * 0.15) * 40) / 40; g.drawImage(sheet('foot' + br, W, 70, p => { for (let y = H - 70; y < H; y++) { const d = (y - (H - 70)) / 70 * br; for (let x = (y & 1); x < W; x += 2) if (bayer(x, y) < d * 0.75) { p.fillStyle = bayer(x + 1, y) < d * 0.3 ? '#4a160c' : '#2a0e0a'; p.fillRect(x, y - (H - 70), 1, 1); } } }), 0, H - 70);
    for (let i = 0; i < 22; i++) { const sp = 6 + hash2(i, 5, 4) * 10, y = ((t * sp + hash2(i, 6, 4) * (H + 20)) % (H + 20)) - 10, x = (hash2(i, 7, 4) * W + t * 6 + Math.sin(t + i) * 6) % W; g.fillStyle = i % 3 ? '#3a3234' : '#5a5052'; g.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, 1); }
  };

  // ================================================================ the pointer: a mouse, a finger or a pen
  // A press that does not travel is a click. One that travels drags a card (o.drag) or scrolls the list under it. One that waits on a card shows it large.
  // (at the table a card is in your hand from the moment the mouse button goes down on it: drag.grab. A finger must travel first, because holding still is how it reads)
  let CLIP = null, TIP = null, HOVER = null, Peek = null, Press = null, Drag = null;
  const lists = [], noop = () => {};
  function tap(x, y, w, h, id, click, o = {}) {
    if (Stage.touch) { const q = o.pad == null ? 3 : o.pad; x -= q; y -= q; w += q * 2; h += q * 2; }
    if (CLIP) { const [a, b, c, d] = CLIP, x2 = Math.min(x + w, a + c), y2 = Math.min(y + h, b + d); x = Math.max(x, a); y = Math.max(y, b); w = x2 - x; h = y2 - y; if (w <= 0 || h <= 0) return; }
    Mouse.hits.push({ x, y, w, h, id, click, to: o.to || noop, drag: o.drag, hold: o.hold, press: o.press });
  }
  const over = (x, y, w, h) => !Drag && !(Peek && Peek.stay) && mouseIn(x, y, w, h) && (!CLIP || mouseIn(...CLIP));
  // a list that scrolls: returns how far down it is. Draw between list() and done()
  function list(id, x, y, w, h, tall) {
    const S = list[id] || (list[id] = { y: 0, v: 0 }), max = Math.max(0, tall - h); S.max = max; S.y = clamp(S.y, 0, max); lists.push(Object.assign(S, { bx: x, by: y, bw: w, bh: h }));
    const g = UI.g; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); CLIP = [x, y, w, h];
    S.done = () => { g.restore(); CLIP = null; if (max > 0) { const bh = Math.max(14, h * h / tall), by = y + (h - bh) * S.y / max; g.fillStyle = '#2c2022'; g.fillRect(x + w - 2, y, 2, h); g.fillStyle = HOT[2]; g.fillRect(x + w - 2, snap(by), 2, bh);
        if (S.y < max - 1) { const G = g.createLinearGradient(0, y + h - 14, 0, y + h); G.addColorStop(0, 'rgba(11,8,9,0)'); G.addColorStop(1, 'rgba(11,8,9,0.85)'); g.fillStyle = G; g.fillRect(x, y + h - 14, w - 3, 14); } } };
    return S;
  }
  const at = e => { const r = App.canvas.getBoundingClientRect(); return [(e.clientX - r.left) / Stage.u, (e.clientY - r.top) / Stage.u]; };
  const Pointer = {
    down(e) {
      try { Sfx.start(); } catch (x) {} Stage.touch = e.pointerType === 'touch'; [Mouse.x, Mouse.y] = at(e); if (e.button > 0) return; e.preventDefault();
      const h = hitAt(Mouse.x, Mouse.y); Press = { h, x: Mouse.x, y: Mouse.y, t: Proto.t, id: e.pointerId, list: lists.find(q => mouseIn(q.bx, q.by, q.bw, q.bh)) }; if (Press.list) { Press.y0 = Press.list.y; Press.list.v = 0; }
      if (h && h.drag && h.drag.grab && !Stage.touch && !Peek && !Proto.trans) { Press.moved = true; Drag = h.drag; Drag.start(); }
      if (h && h.press && window.TPFeel) TPFeel.say('tpPress'); try { App.canvas.setPointerCapture(e.pointerId); } catch (x) {}
    },
    move(e) {
      if (Press && e.pointerId !== Press.id) return; const y1 = Mouse.y; [Mouse.x, Mouse.y] = at(e); const P = Press;
      // (held long enough to be read, then carried off all the same)
      if (P && P.held && P.h && P.h.drag && Math.hypot(Mouse.x - P.x, Mouse.y - P.y) > 7) { P.held = false; P.moved = true; Peek = null; Drag = P.h.drag; Drag.start(); }
      if (P && !P.moved && !P.held && Math.hypot(Mouse.x - P.x, Mouse.y - P.y) > (Stage.touch ? 6 : 4)) { P.moved = true; if (P.h && P.h.drag && !(P.list && Math.abs(Mouse.y - P.y) > Math.abs(Mouse.x - P.x))) { Drag = P.h.drag; Drag.start(); } }
      if (P && P.moved && !Drag && P.list) { P.list.y = clamp(P.y0 - (Mouse.y - P.y), 0, P.list.max); P.list.v = (y1 - Mouse.y) * 60; }
      if (!P || !P.moved) { const h = hitAt(Mouse.x, Mouse.y); if (h && h.id !== Mouse.hoverId && !Proto.trans && !Stage.touch) h.to(); Mouse.hoverId = h ? h.id : null; }
    },
    up(e) {
      const P = Press; if (!P || e.pointerId !== P.id) return; [Mouse.x, Mouse.y] = at(e); Press = null;
      if (Drag) { const D = Drag; Drag = null; D.drop(Mouse.x, Mouse.y); }
      else if (P.held) Peek = null;
      else if (Peek && Peek.stay) { if (!Peek.bare && Peek.box && mouseIn(...Peek.box)) { Peek.bare = true; Peek.t = Proto.t - 0.12; } else Peek = null; }          // (on the card: its picture alone. Anywhere else, or again: closed)
      else if (!P.moved && !Proto.trans) { const h = hitAt(Mouse.x, Mouse.y); if (h && P.h && h.id === P.h.id) { if (Mouse.hoverId !== h.id) h.to(); (h.click || (() => Proto.key('Enter')))(); } }
      if (e.pointerType !== 'mouse') { Mouse.x = Mouse.y = -999; Mouse.hoverId = null; }
    },
    off() { if (Drag) Drag.drop(-999, -999); Drag = null; Press = null; if (Peek && !Peek.stay) Peek = null; Mouse.x = Mouse.y = -999; Mouse.hoverId = null; },
    wheel(e) { const L = lists.find(q => mouseIn(q.bx, q.by, q.bw, q.bh)); if (L) { L.y = clamp(L.y + e.deltaY / Stage.u * 0.6, 0, L.max); L.v = 0; } },
    step(dt) { const P = Press; if (P && !P.moved && !P.held && P.h && P.h.hold && Proto.t - P.t > (Stage.touch ? 0.32 : 0.6)) { P.held = true; Peek = { c: P.h.hold, t: Proto.t }; }
      for (const L of lists) if (Math.abs(L.v) > 4 && !(P && P.list === L)) { L.y = clamp(L.y + L.v * dt, 0, L.max); L.v *= Math.pow(0.04, dt); } },
  };

  // ================================================================ the pieces every screen is made of
  const num = (g, s, x, y, n, col, o = {}) => txt(g, String(s), x, y, n, col, Object.assign({ outline: INK }, o));
  const mark = (suit, x, y, n, col) => CardFace.mark(UI.g, suit, x, y, n, col), SUITCOL = { blade: '#f0764a', cup: '#ffc062', leaf: '#6cc08c', stone: '#cbb9a6' };
  const lines = (s, w) => uiWrapLines(s, w, {}).length, nameOf = id => NICK[id] || DEFS[id].name, verb = () => (Stage.touch ? 'Tap' : 'Click'), proper = n => n.toLowerCase().replace(/(^|\s)(?!the\b)[a-z]/g, m => m.toUpperCase());          // (THE CHARM-MAKER in the middle of a sentence: the Charm-maker)
  // a leaning button. o: click, hot (the one to press), off, red, tip, sub (a small line under the word), id
  // (it leans out a little as you point at it, goes down under the finger, and springs back)
  const felt = {};
  function btn(x, y, w, h, word, o = {}) {
    const g = UI.g, ov = !o.off && over(x, y, w, h), on = !o.off && (ov || o.hot), F = felt[o.id || word] || (felt[o.id || word] = { x: 0, y: 0, v: 0, t: 0 }), dtb = clamp(Proto.t - F.t, 0, 0.05), dp = ov && Press && !Press.moved ? 2 : 0; F.t = Proto.t; F.x += ((ov && !Stage.touch ? 2 : 0) - F.x) * (1 - Math.exp(-dtb * 24)); if (dp) { F.y = 2; F.v = 0; } else for (let s = dtb; s > 0; s -= 1 / 120) { const q = Math.min(s, 1 / 120); F.v += (-F.y * 1100 - F.v * 26) * q; F.y += F.v * q; } const dn = Math.round(F.y), x9 = x, y9 = y; x += F.x;
    const lean = Math.min(7, Math.round(h / 4)); x = Math.round(x); y = Math.round(y) + dn; w = Math.round(w - lean); h = Math.round(h);
    if (dn < 2) slab(g, x + 3, y + 3, w, h, lean, SHADE);
    if (o.red) slab(g, x, y, w, h, lean, RED); else if (on) blade(g, x, y, w, h, lean, 0, steel); else { slab(g, x, y, w, h, lean, SLAB); g.fillStyle = o.off ? '#3a2a26' : HOT[3]; g.fillRect(x + lean + 1, y + 4, 2, h - 8); }
    const col = o.off ? '#6a5a54' : on || o.red ? HOT[0] : STILL, T = bigText(word, o.n || 1, col, { outline: on ? HOT[4] : COAL[0] }), mid = x + (w + lean) / 2 + 1;
    if (T.tw > w - 12 || o.small) uiText(word, mid, y + h / 2 + 3, { color: col, align: 'center' }); else drawT(g, T, mid - T.tw / 2, y + (h - T.th) / 2 - (o.sub ? 5 : 0) + 1);
    if (o.sub) uiText(o.sub, mid, y + h - 5, { color: o.off ? '#6a5a54' : HY.dim, align: 'center' });
    if (!o.off) tap(x9, y9, w + lean, h, o.id || 'b:' + word, o.click, { pad: o.pad, press: true }); if (ov && o.tip) TIP = o.tip;
  }
  // a panel: coal, leaning a little, with a hot edge along its foot
  function panel(x, y, w, h, o = {}) { const g = UI.g; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); slab(g, x + 4, y + 4, w, h, 6, SHADE); if (o.hot === false) slab(g, x, y, w, h, 6, SLAB); else blade(g, x, y, w, h, 6, 0, steel); }
  // the screen's name, top left, and the way back
  function head(word, o = {}) { const n = o.n || (Stage.wide ? (H > 330 ? 3 : 2) : 2), T = bigText(word, n, CREAM, { outline: INK, ow: 2, shear: -0.06 }); if (T.tw > W - 70 && n > 1) return head(word, { n: n - 1 });
    const g = UI.g, k = back(Proto.age, 0.3), x = -10 - (1 - k) * 260; blade(g, Math.round(x), 6, T.tw + 54, 11 * n + 6, 14, 12, steel); drawT(g, T, x + 24, 5); return 11 * n + 16; }
  // the line along the foot: words on the left, the buttons on the right (on a tall screen, the buttons across the whole width). Returns its top
  function foot(say, B, o = {}) {
    const g = UI.g, dk = o.deny && Proto.t - o.deny < 0.4 ? uiDeny(Proto.t - o.deny) : 0, h = Stage.wide && !Stage.touch ? 26 : 32, dn = Stage.wide ? h - 26 >> 1 : 0, y = H - h; g.fillStyle = COAL[0]; g.fillRect(0, y, W, h); g.fillStyle = HOT[3]; g.fillRect(0, y - 1, W, 1); g.fillStyle = HOT[4]; g.fillRect(0, y, W, 1);
    if (Stage.wide) { let x = W - 6; for (const b of B.slice().reverse()) { const w = Math.max(64, uiTextW(b.k) * 1.5 + 26); x -= w; btn(x, y + 4, w - 6, h - 8, b.k, b); } if (say) { const L = uiWrapLines(say, x - 24, {}); L.slice(0, 2).forEach((s, i) => uiText(s, 14 + dk, y + dn + (L.length > 1 ? 11 : 16) + i * 10, { color: CREAM })); } }
    else { const w = (W - 8) / B.length; B.forEach((b, i) => btn(4 + i * w, y + 4, w - 3, h - 8, b.k, b)); if (say) { const L = uiWrapLines(say, W - 16, {}), yy = y - 6 - L.length * 10; g.fillStyle = 'rgba(11,8,9,0.9)'; g.fillRect(0, yy, W, L.length * 10 + 5); L.forEach((s, i) => uiText(s, W / 2 + dk, yy + 9 + i * 10, { color: CREAM, align: 'center' })); return yy; } }
    return y;
  }
  // a list of choices. R: [{ k, say, tag, dim, card }]; S: the screen, with sel and selT; go(i): what choosing one does
  // (S.picks: a click only marks the row, and pointing only lights it up, for a screen with a button that confirms it)
  function menu(R, x, y, w, h, S, go) {
    const g = UI.g, t = Proto.t, card0 = R.some(r => r.card) && !Stage.wide, most = Math.max(...R.map(r => bigText(r.k, 2, CREAM).tw + (r.tag ? uiTextW(r.tag) + 12 : 0) + (r.rule && Stage.wide ? uiTextW(r.rule) + 16 : 0))), sub = !Stage.wide && R.some(r => r.rule) ? 10 : 0, tw = w - 40 - (card0 ? 52 : 0), words = 8 + sub + Math.max(...R.map(r => (r.say ? lines(r.say, tw) * 10 + 2 : 0))), n = most <= w - 44 - (card0 ? 50 : 0) && h / R.length >= 24 + words ? 2 : 1;
    const air = n > 1 ? clamp(Math.floor(h / R.length) - n * 11 - words - 2, 0, 3) : 0, need = n * 11 + words + air + (n > 1 ? 2 : 4),          // (room under the words for the hot edge of the chosen one: on a phone on its side it ran through them)
      rh = clamp(Math.floor(h / R.length), Math.max(need, card0 ? 64 : 0), Math.max(need, card0 ? 72 : 56)), L = list('menu' + Proto.name + (S.town || ''), 0, y - 4, x + w + 14, h + 6, rh * R.length + 6);
    R.forEach((r, i) => {
      const inK = back(Proto.age - 0.06 - i * 0.03, 0.3), on = i === S.sel && !r.dim, a = on ? ease(t - S.selT, 0.12) : 0, xx = Math.round(x + (Stage.wide ? i * 3 : 0) - (1 - inK) * 240 + a * 6), yy = Math.round(y + i * rh - L.y), bh = rh - 5, ww = w - (Stage.wide ? R.length * 3 : 0);
      if (yy > y + h || yy + rh < y - 4) return;
      tap(xx, yy, ww, bh, 'row' + i, () => { if (S.sel !== i) { S.sel = i; S.selT = Proto.t; if (S.picks) snd('uiMove'); } if (!S.picks) go(i); }, { pad: 0, to: () => { if (S.sel !== i && !S.picks) { S.sel = i; S.selT = Proto.t; snd('uiMove'); } } });
      const lit = S.picks && !on && over(xx, yy, ww, bh); slab(g, xx + 4, yy + 4, ww, bh, 8, SHADE); if (on) blade(g, xx, yy, ww, bh, 8, 0, steel); else { slab(g, xx, yy, ww, bh, 8, lit ? '#2c2022' : SLAB); g.fillStyle = r.dim ? '#3a2a26' : HOT[3]; g.fillRect(xx + 8, yy + 5, 2, bh - 10); }
      const used = n * 10 + (r.rule ? sub : 0) + (r.say ? 3 + air + lines(r.say, tw) * 10 : 0), ty = yy + Math.max(3, Math.round((bh - used) / 2)); const RT = bigText(r.k, n, r.dim ? '#7a6a62' : on ? HOT[0] : STILL, { outline: on ? HOT[4] : COAL[0] }), low = r.rule ? sub : 0; drawT(g, RT, xx + 18, ty);
      if (r.rule) { if (sub) uiText(r.rule, xx + 18, ty + n * 10 + 10, { color: r.dim ? '#7a6a62' : HOT[1] }); else { uiText(r.rule, xx + 28 + RT.tw, ty + n * 5 + 3, { color: r.dim ? '#7a6a62' : HOT[1] }); } }          // (the rule at that table)
      if (r.say) uiWrap(r.say, xx + 18, ty + n * 10 + 11 + air + low, tw, { color: r.dim ? '#7a6a62' : on || lit ? CREAM : HY.dim }, 10);
      if (r.tag) uiText(r.tag, xx + ww - 6 - (card0 ? 52 : 0), ty + 7, { color: r.dim ? '#7a6a62' : r.hot ? HOT[1] : HOT[2], align: 'right' });
      if (r.card && card0) card(g, { id: r.card }, xx + ww - 48, yy + Math.round((bh - CH) / 2), { dim: r.dim });
    });
    L.done();
    // (keys bring the chosen one into view)
    if (S.sel >= 0 && t - S.selT < 0.1 && !Press) { const q = S.sel * rh; if (q < L.y) L.y = q; else if (q + rh > L.y + h) L.y = Math.min(L.max, q + rh - h); }
  }
  const upDown = (S, n, code) => { if (code !== 'ArrowUp' && code !== 'ArrowDown') return false; S.sel = (S.sel + (code === 'ArrowUp' ? -1 : 1) + n) % n; S.selT = Proto.t; snd('uiMove'); return true; };

  // ================================================================ the cards
  // what a card costs, on a leaning ember tag: the same tag on the small cards, the large one and the deck's own count
  const costTag = (x, y, id, o = {}) => { const s = o.word ? `COST ${costOf(id)}` : String(costOf(id)), w = o.word ? uiTextW(s) + 13 : 15; slab(UI.g, x + 1, y + 1, w, 11, 3, INK); slab(UI.g, x, y, w, 11, 3, HOT[4]); slab(UI.g, x, y, w, 1, 0, HOT[2]); uiText(s, x + w / 2 + 0.5, y + 8, { color: '#fff2cc', align: 'center' }); return w; };
  // the small one, 44 x 56 (z times that). o: z, sel, dim, lit, back, cost (show what it costs: where a deck is being built)
  function card(g, c, x, y, o = {}) {
    const z = o.z || 1; g.save(); g.translate(snap(x), snap(y)); if (z !== 1) g.scale(z, z);
    // (back: face down. n: its number, on its back: a card of your own that lies face down. turn: 0 to 1, turning over)
    if (o.turn > 0 && o.turn < 1) { const q = Math.max(0.04, Math.abs(Math.cos(o.turn * Math.PI))); g.translate(CW / 2 * (1 - q), 0); g.scale(q, 1); }
    g.fillStyle = 'rgba(5,4,10,0.6)'; g.fillRect(3, 4, CW - 2, CH - 1); g.fillRect(2, 5, CW, CH - 3);
    if (o.back && !(o.turn > 0.5)) { CardFace.put(g, CardFace.back(CW, CH, o.back), 0, 0); if (o.n != null) { g.fillStyle = INK; g.beginPath(); g.arc(8.5, 7.5, 8, 0, 7); g.fill(); g.strokeStyle = HOT[2]; g.lineWidth = 1; g.beginPath(); g.arc(8.5, 7.5, 7, 0, 7); g.stroke(); num(g, o.n, 8, 2, 1, HOT[0], { align: 'center' }); } if (o.sel) { g.strokeStyle = HOT[0]; g.lineWidth = 2; g.strokeRect(0, 0, CW, CH); } g.restore(); return; }
    const D = DEFS[c.id], S = SUIT[D.suit], b = baseOf(c.id), v = c.v == null ? b : c.v;
    if (o.sel) { g.fillStyle = HOT[2]; g.fillRect(-2, -1, CW + 4, CH + 2); g.fillRect(-1, -2, CW + 2, CH + 4); g.fillStyle = HOT[0]; g.fillRect(-1, 0, CW + 2, CH); g.fillRect(0, -1, CW, CH + 2); }
    // (live, 0 to 1: a special card being held or pointed at. Its picture comes a little nearer and moves behind the edge. sway: which way)
    const A = o.live > 0.01 && D.sig && CardFace.lit(c.id); if (A) { const n = 1 / (1 + 0.16 * o.live), [sx, sy] = o.sway || [0, 0], q = (1 - n) / 2; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(A, A.width * q * (1 + clamp(sx, -1, 1)), A.height * q * (1 + clamp(sy, -1, 1)), A.width * n, A.height * n, 2, 2, CW - 4, CH - 4); }
    CardFace.put(g, CardFace.face(c.id, D.suit, D.sig, S.ink, D.suit2, !!A), -CardFace.MG, -CardFace.MG); if (c.pin) CardFace.frost(g, 0, 0);
    if (D.sig && !o.dim) { const q = (Proto.t * 46 + (c.uid || 0) * 17) % 170 - 30; if (q < 74) { g.save(); g.beginPath(); g.rect(2, 2, CW - 4, CH - 4); g.clip(); g.fillStyle = 'rgba(255,242,204,0.18)'; g.beginPath(); g.moveTo(q, 0); g.lineTo(q + 4, 0); g.lineTo(q + 4 - CH / 2, CH); g.lineTo(q - CH / 2, CH); g.fill(); g.restore(); } }
    num(g, v, 6, 0, 1, v > b ? GOOD : v < b ? BAD : CREAM, { align: 'center' }); if (D.sig) CardFace.crown(g, CW / 2, -4, D.suit, o.dim, D.tier, D.suit2);
    if (o.lit) { g.fillStyle = HOT[1]; g.fillRect(3, CH - 2, CW - 6, 1.5); }
    if (o.dim) { g.fillStyle = 'rgba(11,8,9,0.6)'; g.fillRect(0, 0, CW, CH); }
    if (o.cost) costTag(-2, CH - 12, c.id);
    g.restore();
  }
  // words on a bar of its suit's metal: dark ones on the pale bars, with a thin light under them so they look pressed in
  const pressed = {};
  function barText(s, x, y, col) {
    if (cssRGB(col)[0] > 120) { uiText(s, x, y, { color: col }); return; }
    if (!pressed[s]) { const A = textArt(s, FONTS.S, 1, 0, col), w = A.c.width, h = A.c.height, [c, g] = mk(w, h), d = A.c.getContext('2d').getImageData(0, 0, w, h).data, on = (i, j) => i >= 0 && j >= 0 && d[(j * w + i) * 4 + 3] > 250;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on(i, j)) { g.fillStyle = col; g.fillRect(i, j, 1, 1); } else if (on(i, j - 1)) { g.fillStyle = 'rgba(255,244,200,0.55)'; g.fillRect(i, j, 1, 1); } pressed[s] = { c, x: A.x, y: A.y }; }
    const T = pressed[s]; UI.g.drawImage(T.c, Math.round(x) + T.x, Math.round(y) + T.y);
  }
  // the large one, 136 x 192, as it is now. o: still (no arrival), rot (leaning, for the title), bare (the picture alone), art (it can be opened to see the picture alone)
  let bigId = null, bigT = 0; const unread = () => { bigId = null; };
  function bigCard(c, x, y, o = {}) {
    const g = UI.g, t = Proto.t, D = DEFS[c.id], S = SUIT[D.suit], b = baseOf(c.id), v = c.v == null ? b : c.v, key = c.id + ':' + (c.uid || 0);
    if (!o.still) { if (bigId !== key) { bigId = key; bigT = t; } x += (1 - back(t - bigT, 0.16, 1.6)) * 26; }
    const K = knackOf(c.id), rule = (K && K.text) || '', n = rule ? lines(rule, BW - 16) : 0, seam = o.bare ? BH - 4 : BH - 30 - (n ? n * 10 - 5 : 0), B = CardFace.big(c.id, D.suit, o.bare ? null : seam, D.sig);
    g.save(); g.translate(snap(x), snap(y)); if (o.rot) { g.translate(BW / 2, BH); g.rotate(o.rot); g.translate(-BW / 2, -BH); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; }
    const legend = D.sig && typeof TPLegend !== 'undefined' ? TPLegend : null, age = t - (o.still ? -9 : bigT), box = { x: BW / 2, y: BH / 2, w: BW, h: BH, t, a: 1, n: 2.4, big: seam }, near = legend && !o.rot ? legend.near(x + BW / 2, y + BH / 2) : [0, 0], zm = 1.045, ox = AW * (1 - 1 / zm) / 2 * (1 + near[0]), oy = AH * (1 - 1 / zm) / 2 * (1 + near[1]);
    if (legend && !o.rot) legend.hold(c.id, box, 0); g.fillStyle = 'rgba(5,4,10,0.7)'; g.fillRect(6, 7, BW - 4, BH - 3);
    // (a special card's picture is a little larger than its window, and moves in it as you move)
    if (B.art) { const q = B.art.width / AW; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(B.art, ox * q, oy * q, AW / zm * q, AH / zm * q, 4, 4, AW, AH); } CardFace.put(g, B.c, 0, 0);
    for (let i = 0; i < 6; i++) { const u = (t * (0.1 + hash2(i, 3, 9) * 0.08) + hash2(i, 5, 9)) % 1, mx = 6 + hash2(i, 7, 9) * (BW - 14) + Math.sin(t * 1.5 + i) * 3, my = 6 + (1 - u) * (seam - 14); g.fillStyle = u > 0.8 ? S.col : HOT[i % 2]; if (mx > 5 && mx < BW - 6) { g.globalAlpha = 0.7; g.fillRect(snap(mx), snap(my), 0.5, 1); g.globalAlpha = 1; } }
    if (D.sig) { const q = (t * 90) % 420 - 60; if (q < BW + 90) { const G = g.createLinearGradient(4 + q, 4, 30 + q, 15); for (const [e, al] of [[0, 0], [0.5, 0.15], [0.62, 0.06], [0.7, 0.09], [1, 0]]) G.addColorStop(e, `rgba(255,242,204,${al})`); g.fillStyle = G; g.fillRect(4, 4, BW - 8, seam + 2); } }
    if (B.over) { const s = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; if (B.art) g.drawImage(B.over, 4 - (22 + ox + near[0] * 1.5) * zm, 4 - (40 + oy + near[1] * 1.5) * zm, 172 * zm, 224 * zm); else g.drawImage(B.over, 4 - 22, 4 - 40, 128 + 44, 184 + 40); g.imageSmoothingEnabled = s; }
    if (D.sig) CardCrest.over(g, 0, 0, t, D.suit, D.tier === 'rare' ? 'gem' : 'legend', D.suit2); if (legend && !o.rot) legend.hold(c.id, box, 1, age);
    if (o.bare) { g.restore(); return; }
    // (its suit's mark is on the bar with its name, and its cost and the way to the whole picture hang on the bottom edge: nothing but the number lies over the picture's top)
    if (!o.rot) g.imageSmoothingEnabled = false; CardFace.plate(g, -6, seam - 6, BW - 6, D.suit, D.suit2); barText(nameOf(c.id).toUpperCase(), 10, seam + 6, S.ink); suitsOf(c.id).forEach((s, i, l) => mark(s, 104 - (l.length - 1 - i) * 14, seam - 2, 1, SUIT[s].ink));
    if (n) uiWrap(rule, 8, seam + 21, BW - 16, { color: CREAM }, 10);
    if (o.rot); else if (D.from) { const w = uiTextW('GROWN FORM') + 12; slab(g, -4, BH - 9, w, 11, 3, INK); uiText('GROWN FORM', 2, BH - 1, { color: HY.dim }); } else costTag(-4, BH - 9, c.id, { word: 1 });
    if (o.art) { const w = uiTextW('ART') + 13; slab(g, BW - w + 5, BH - 8, w, 11, 3, INK); slab(g, BW - w + 4, BH - 9, w, 11, 3, o.art > 1 ? HOT[3] : '#4a3630'); uiText('ART', BW - w / 2 + 4.5, BH - 1, { color: '#fff2cc', align: 'center' }); }
    CardFace.put(g, CardFace.socket(D.suit, 37, false, [1, 2, 1]), -7, -7); num(g, v, 12, -1, 2, v > b ? GOOD : v < b ? BAD : CREAM, { align: 'center' });
    g.restore();
  }
  // the suit's own rule, on a note of its own
  // (a card of two suits has both rules: give either of these a list. BRIEF: for the narrow strip, which then holds two)
  const BRIEF = { leaf: 'Can move to another pot once.' }, noteH = (suit, w) => (Array.isArray(suit) ? suit.reduce((n, s) => n + noteH(s, w) + 5, -5) : 20 + lines(SUIT[suit].text, w - 14) * 10), rowH = (s, w, two) => (two ? Math.max(14, lines(BRIEF[s] || SUIT[s].text, w - 28) * 8 + 5) : Math.max(16, lines(SUIT[s].text, w - 28) * 9 + 7)), stripH = (list, w) => list.reduce((n, s) => n + rowH(s, w, list.length > 1), 0);
  function note(suit, x, y, w) {
    if (Array.isArray(suit)) { for (const s of suit) { note(s, x, y, w); y += noteH(s, w) + 5; } return; }
    const g = UI.g, S = SUIT[suit], h = noteH(suit, w); x = Math.round(x); y = Math.round(y); g.fillStyle = 'rgba(5,4,10,0.7)'; g.fillRect(x + 3, y + 3, w, h); g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#231a1b'; g.fillRect(x, y, w, h); g.fillStyle = S.col; g.fillRect(x, y, w, 14); g.fillStyle = 'rgba(255,242,204,0.35)'; g.fillRect(x, y, w, 1);
    mark(suit, x + 5, y + 3, 1, S.ink); barText(S.name.toUpperCase(), x + 18, y + 11, S.ink); uiWrap(S.text, x + 7, y + 25, w - 14, { color: CREAM }, 10);
  }
  function strip(list, x, y, w) { const g = UI.g, two = list.length > 1, lh = two ? 8 : 9; x = Math.round(x); y = Math.round(y); g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, stripH(list, w) + 2); for (const suit of list) { const S = SUIT[suit], L = uiWrapLines((two && BRIEF[suit]) || S.text, w - 28, {}), h = rowH(suit, w, two); g.fillStyle = '#231a1b'; g.fillRect(x, y, w, h); g.fillStyle = S.col; g.fillRect(x, y, 18, h); mark(suit, x + 4, y + (h - 10) / 2, 1, S.ink); L.forEach((s, i) => uiText(s, x + 24, y + (two ? 9 : 11) + i * lh, { color: CREAM })); y += h; if (two) { g.fillStyle = INK; g.fillRect(x, y - 1, w, 1); } } }
  // where the large card does not fit (a phone on its side): the small one made bigger, and its words under it
  function stacked(c, x, y, w, h) {
    const g = UI.g, K0 = knackOf(c.id), key = c.id + ':' + (c.uid || 0); if (bigId !== key) { bigId = key; bigT = Proto.t; } const grown = K0 && K0.into && Proto.t - bigT > 2, q = grown ? { id: K0.into } : c, D = DEFS[q.id], S = SUIT[D.suit], K = knackOf(q.id), rule = (K && K.text) || '', a = rule ? lines(rule, w - 12) * 10 + 3 : 0, SS = suitsOf(q.id), said = s => (SS.length > 1 && BRIEF[s]) || SUIT[s].text, b = SS.reduce((n, s) => n + lines(said(s), w - 23) * 10 + 1, -1), z = zsnap(Math.min(2.5, (h - a - b - 30) / CH)), ch = CH * z, y1 = Math.round(y + Math.max(8, (h - ch - a - b - 18) / 2));
    card(g, q, x + (w - CW * z) / 2, y1, { z }); let yy = y1 + ch + 14; uiText((grown ? 'GROWS INTO ' : '') + nameOf(q.id).toUpperCase(), x + w / 2, yy, { color: HOT[0], align: 'center' }); yy += 12; if (rule) yy = uiWrap(rule, x + 6, yy, w - 12, { color: CREAM }, 10) + 3; for (const s of SS) { mark(s, x + 6, yy - 7, 1, SUIT[s].col); yy = uiWrap(said(s), x + 18, yy, w - 23, { color: rule ? HY.dim : CREAM }, 10) + 1; }
  }
  // reading a card beside the table: the card, and its suit's rule under it (in a strip if there is no room for the whole note)
  // (stays: it is still there when the mouse leaves the small card, so it can be clicked to see its picture alone)
  function reading(c, x, y0, y1, stays) {
    const D = DEFS[c.id], K = knackOf(c.id), SS = suitsOf(c.id), nh = noteH(SS, BW), sh = stripH(SS, BW + 6), top = D.suit2 ? 33 : D.sig ? 36 : 5, room = y1 - y0 - top - BH, full = room >= nh + 12, tight = room >= sh + (D.suit2 ? 2 : 4), y = Math.round(y0 + top + (full ? Math.min(30, (room - nh - 12) / 2) : 0)); if (!tight) { stacked(c, x - 6, y0 + 4, BW + 12, y1 - y0 - 6); return; } bigCard(c, x, y, { art: !stays ? 0 : over(x, y, BW, BH) ? 2 : 1 }); if (stays) tap(x, y, BW, BH, 'readart', () => { Peek = { c, t: Proto.t, stay: true, bare: true }; });
    if (full) note(SS, x, y + BH + 9, BW); else strip(SS, x - 3, y + BH + (D.suit2 ? 2 : 3), BW + 6);
    if (K && K.into && Proto.t - bigT > 1.6) { const x2 = x - BW - 18, y2 = Math.max(18, y); bigCard({ id: K.into }, x2, y2, { still: true }); const g = UI.g; slab(g, x2 + 10, y2 - 14, BW - 20, 13, 4, INK); uiText('GROWS INTO', x2 + BW / 2, y2 - 4, { color: HOT[0], align: 'center' }); }
  }
  // the same in words, for a tall screen: a small picture, its name and number (its cost instead where a deck is being built), what it does, and its suit's rule
  function readout(c, x, y, w, h, o = {}) {
    const g = UI.g, D = DEFS[c.id], S = SUIT[D.suit], K = knackOf(c.id), v = c.v == null ? baseOf(c.id) : c.v; panel(x, y, w, h, { hot: false }); g.fillStyle = S.col; g.fillRect(x + 2, y + h - 2, w - 2, 2);
    const z = zsnap(Math.min(1.5, (h - 10) / CH)), cw = h >= CH + 6 ? CW * z : 0; if (cw) card(g, c, x + 10, y + (h - CH * z) / 2, { z });
    const tx = x + 16 + (cw || 0), wd = w - (tx - x) - 8, name = nameOf(c.id).toUpperCase(), T = bigText(name, 1, CREAM, { outline: INK }); let ty = y + 5; if (T.tw < wd - (o.cost ? 50 : 40)) drawT(g, T, tx, ty); else uiText(name, tx, ty + 9, { color: CREAM }); if (o.cost) costTag(x + w - uiTextW(`COST ${costOf(c.id)}`) - 18, ty, c.id, { word: 1 }); else { let rx = x + w - 6; uiText(String(v), rx, ty + 8, { color: CREAM, align: 'right' }); rx -= uiTextW(String(v)) + 4; if (D.suit2) for (const s of suitsOf(c.id).reverse()) { rx -= 9; mark(s, rx, ty + 1, 1, SUIT[s].col); rx -= 3; } else for (const s of suitsOf(c.id)) { uiText(SUIT[s].name, rx, ty + 8, { color: SUITCOL[s], align: 'right' }); rx -= uiTextW(SUIT[s].name) + 4; } } ty += 24;
    if (o.say) uiText(o.say, tx, ty - 2, { color: HOT[2] }), ty += 9;
    if (K && K.text) ty = uiWrap(K.text, tx, ty, wd, { color: CREAM }, 10) + 2;
    for (const s of suitsOf(c.id)) { const said = (D.suit2 && BRIEF[s]) || SUIT[s].text; if (!K || !K.text || ty + (lines(said, wd - 11) - 1) * 10 < y + h - 1) { mark(s, tx, ty - 7, 1, SUIT[s].col); ty = uiWrap(said, tx + 11, ty, wd - 11, { color: K && K.text ? HY.dim : CREAM }, 10) + 1; } }
    tap(x, y, w, h, 'read', () => { Peek = { c, t: Proto.t, stay: true }; }, { pad: 0 });
  }
  // one card held up over everything, or its picture alone (bare)
  function peek() {
    if (Peek.bare) { const g = UI.g, c = Peek.c, a = ease(Proto.t - Peek.t, 0.12), z = zsnap(Math.min(2.4, W / (BW + 22), H / (BH + 58))), w = W / z, h = H / z; g.fillStyle = `rgba(5,4,10,${0.88 * a})`; g.fillRect(0, 0, W, H); g.save(); g.scale(z, z); bigCard(c, (w - BW) / 2, Math.max(38, (h - BH) / 2 + 12) + (1 - a) * 12, { still: true, bare: true }); g.restore(); return; }
    const g = UI.g, c = Peek.c, K = knackOf(c.id), D = DEFS[c.id], a = ease(Proto.t - Peek.t, 0.12), late = K && K.into && Proto.t - Peek.t > 1.8, nw = BW + 8, SS = suitsOf(c.id), nh = noteH(SS, nw), side = H < BH + nh + 50, zw = side ? BW + nw + 40 : BW + 26, zh = side ? BH + 60 : BH + nh + 66, z = zsnap(Math.min(2, W / zw, H / zh)); g.fillStyle = `rgba(5,4,10,${0.84 * a})`; g.fillRect(0, 0, W, H);
    // (as large as the screen has room for)
    g.save(); g.scale(z, z); const w = W / z, h = H / z, x = side ? (w - BW - nw - 10) / 2 : (w - BW) / 2, y = Math.max(38, (h - BH - (side ? 0 : nh + 12)) / 2 + (side ? 12 : 4)) + (1 - a) * 12, foot = side ? Math.min(h - 6, y + BH + 14) : y + BH + nh + 30; bigCard(late ? { id: K.into } : c, x, y, { still: true, art: Peek.stay ? 1 : 0 }); Peek.box = [x * z, y * z, BW * z, BH * z]; if (late) { slab(g, x + 10, y - 15, BW - 20, 13, 4, INK); uiText('GROWS INTO', x + BW / 2, y - 5, { color: HOT[0], align: 'center' }); }
    if (side) note(SS, x + BW + 12, y + BH - nh - 8, nw); else note(SS, x - 4, y + BH + 12, nw); if (Peek.stay && foot < h - 2) { const mx = side ? x + BW + 12 + nw / 2 : w / 2, my = side ? y + BH + 4 : foot; uiText(`${verb()} the card to see its art.`, mx, my, { color: HY.dim, align: 'center' }); if (my + 10 < h - 2) uiText(`${verb()} outside it to close.`, mx, my + 10, { color: HY.dim, align: 'center' }); } g.restore();
  }
  // the Dealer's own body (js/foes/dealer.js draws him; his picture is kept in dealer-pic.js so this page need not load the game to show it)
  const dealerIm = new Image(); if (typeof DEALER_PIC !== 'undefined') dealerIm.src = DEALER_PIC; const tinted = {};
  function dealerPic(tint) { if (!dealerIm.naturalWidth) return null; const key = tint || 'plain'; if (tinted[key]) return tinted[key]; const [c, g] = mk(dealerIm.naturalWidth, dealerIm.naturalHeight); g.drawImage(dealerIm, 0, 0); if (tint) { g.globalCompositeOperation = 'source-in'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); } return (tinted[key] = c); }
  function dealer(x, y, n) {
    const g = UI.g, put = (tint, dx, dy) => { const c = dealerPic(tint); g.save(); g.translate(Math.round(x + dx) + c.width * n, Math.round(y + dy)); g.scale(-1, 1); g.drawImage(c, 0, 0, c.width * n, c.height * n); g.restore(); }; if (!dealerPic()) return;
    put(SHADE, 8, 5); for (const [dx, dy] of [[-n, 0], [n, 0], [0, -n], [0, n]]) put(INK, dx, dy); put('#22643f', -n, 0); put('#5aa47a', -1, -1); put(null, 0, 0);
  }

  // ================================================================ the table
  // Made once for each size: a wooden rail with brass studs, felt lit from over each pot, a ring for the chips, and a place for each card.
  const tables = new Map();
  function tableArt(L) {
    const key = [L.tw, L.th, L.pw, L.z, L.step, L.n].join(); if (tables.has(key)) return tables.get(key);
    const k = Stage.k, [c, g] = mk(L.tw * k, L.th * k), w = L.tw, h = L.th, R = L.rail, rr = (x, y, a, b, r) => { g.beginPath(); g.roundRect(x, y, a, b, r); }, grad = (x0, y0, x1, y1, S) => { const G = g.createLinearGradient(x0, y0, x1, y1); S.forEach(([a, q]) => G.addColorStop(a, q)); return G; }; g.scale(k, k);
    rr(0, 0, w, h, 6); g.fillStyle = INK; g.fill(); rr(0.7, 0.7, w - 1.4, h - 1.4, 5.5); g.fillStyle = grad(0, 0, 0, h, [[0, '#8a6846'], [0.03, '#6a4c32'], [0.5, '#4a3222'], [0.97, '#2a1a10'], [1, '#1c120c']]); g.fill(); g.save(); g.clip();
    for (let i = 0; i < 60; i++) { const top = i % 2, y = top ? hash2(i, 1, 5) * R : h - hash2(i, 1, 5) * R, x = hash2(i, 2, 5) * w; g.strokeStyle = hash2(i, 3, 5) < 0.5 ? 'rgba(28,18,12,0.35)' : 'rgba(180,140,100,0.16)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + hash2(i, 4, 5) * 50, y + (hash2(i, 5, 5) - 0.5)); g.stroke(); } g.restore();
    rr(R - 1, R - 1, w - R * 2 + 2, h - R * 2 + 2, 3); g.fillStyle = '#0b0705'; g.fill(); rr(R, R, w - R * 2, h - R * 2, 2.5); g.fillStyle = '#0d2c1c'; g.fill(); g.save(); g.clip();
    for (let p = 0; p < 3; p++) { const cx = L.px(p) - L.tx + L.pw / 2, cy = h / 2, r = Math.max(L.pw, h) * 0.62; g.save(); g.translate(cx, cy); g.scale(Math.min(1, L.pw / h * 1.35), 1); const G = g.createRadialGradient(0, 0, 4, 0, 0, r); G.addColorStop(0, 'rgba(56,140,90,0.85)'); G.addColorStop(0.5, 'rgba(34,96,60,0.6)'); G.addColorStop(1, 'rgba(13,44,28,0)'); g.fillStyle = G; g.fillRect(-w, -h, w * 2, h * 2); g.restore(); }
    for (let i = 0; i < w * h / 14; i++) { g.fillStyle = i % 2 ? 'rgba(160,220,180,0.05)' : 'rgba(4,16,10,0.12)'; g.fillRect(hash2(i, 1, 6) * w, hash2(i, 2, 6) * h, 0.8, 0.5); }          // (the nap of the cloth)
    g.fillStyle = grad(0, R, 0, R + 12, [[0, 'rgba(4,10,7,0.7)'], [1, 'rgba(4,10,7,0)']]); g.fillRect(0, R, w, 12); g.fillStyle = grad(R, 0, R + 8, 0, [[0, 'rgba(4,10,7,0.5)'], [1, 'rgba(4,10,7,0)']]); g.fillRect(R, 0, 8, h); g.restore();
    for (let p = 0; p < 3; p++) { const x = L.px(p) - L.tx, cx = x + L.pw / 2, cy = L.mid - L.ty;
      if (p) { g.strokeStyle = 'rgba(190,160,80,0.55)'; g.lineWidth = 0.8; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x - L.gap / 2, R + 6); g.lineTo(x - L.gap / 2, h - R - 6); g.stroke(); g.setLineDash([]); }
      g.strokeStyle = 'rgba(108,192,140,0.28)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(cx, cy, L.pw * 0.45, Math.min(38, L.gapMid * 0.62), 0, 0, 7); g.stroke();
      for (const pl of [1, 0]) for (let i = 0; i < L.n; i++) { const [sx, sy] = L.slot(p, pl, i), a = sx - L.tx, b = sy - L.ty, cw = CW * L.z, chh = CH * L.z, e = 5; if (L.step >= cw || !i) { rr(a + 1, b + 1, (L.step >= cw ? cw : cw + L.step * (L.n - 1)) - 2, chh - 2, 2); g.fillStyle = 'rgba(4,18,11,0.34)'; g.fill(); g.strokeStyle = 'rgba(108,192,140,0.3)'; g.lineWidth = 0.7; g.stroke(); } } }
    for (const [x, y] of [[R / 2, R / 2], [w - R / 2, R / 2], [R / 2, h - R / 2], [w - R / 2, h - R / 2]].concat([...Array(Math.floor(w / 60)).keys()].slice(1).flatMap(i => [[i * 60, R / 2], [i * 60, h - R / 2]]))) { const G = g.createRadialGradient(x - 0.5, y - 0.6, 0.1, x, y, 1.9); G.addColorStop(0, '#fff2cc'); G.addColorStop(0.4, '#e0a040'); G.addColorStop(1, '#5a3a10'); g.fillStyle = 'rgba(11,8,9,0.6)'; g.beginPath(); g.arc(x, y + 0.5, 2.3, 0, 7); g.fill(); g.fillStyle = G; g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); }
    tables.set(key, c); return c;
  }
  // where everything is, for the window as it is now (n: how many cards a side fit in a pot. past: the line of what has happened, down the left: threepots-history.js)
  function layout(n = SLOTS) {
    const wide = Stage.wide, L = { n, wide, rail: wide ? 7 : 4, gap: wide ? 5 : 4 }, PW = 34, room = (th, pw) => { const ph = th - L.rail * 2, z = zsnap(Math.min((pw - 8) / (CW * 3 + 6), (ph - 70) / (CH * 2 + 4), 1.6)); return z; };
    if (wide) { const w = Math.min(W, 820), ox = (W - w) >> 1, sw = clamp(Math.round(w * 0.24), 146, 180); L.side = { x: ox + w - sw - 4, y: 4, w: sw }; L.tx = ox + 6 + PW; L.tw = w - sw - 18 - PW; const low = H < 330; L.top = low ? 22 : 26; L.say = { h: low ? 15 : 17 }; const all = H - L.top - L.say.h - (low ? 9 : 11), hand = CH + (low ? 2 : 6); L.th = clamp(all - hand, 194, 244); const rest = all - L.th; L.hz = zsnap(Math.min(1.7, (rest - 6) / CH)); L.th += Math.max(0, Math.min(70, rest - CH * L.hz - 8)); L.ty = L.top + 2; L.say.y = L.ty + L.th + 3; L.say.x = L.tx; L.say.w = L.tw; L.past = { x: ox + 6, y: L.ty, h: L.th + 3 + L.say.h }; L.hy = L.say.y + L.say.h + (low ? 6 : 8); L.hx = L.tx; L.hw = L.tw; }
    else { L.side = null; L.tx = 3; L.tw = W - 6; L.top = 46; L.btnY = H - 32; L.say = { h: 25 }; const all = L.btnY - L.top - L.say.h - 14; L.hz = zsnap(all > 420 ? 1.5 : all > 370 ? 1.25 : 1); const hand = CH * L.hz + 10; L.rh = clamp(all - hand - 206, 50, 104); L.th = Math.min(330, all - hand - L.rh); L.ty = L.top; const sp = Math.max(0, all - hand - L.rh - L.th); L.ry = L.ty + L.th + 4 + sp / 3; L.say.y = L.ry + L.rh + 4 + sp / 3; L.say.x = L.tx + PW; L.say.w = L.tw - PW; L.past = { x: 6, y: L.ry, h: L.say.y + L.say.h - L.ry }; L.rx = 4 + PW; L.rw = W - 10 - PW; L.hy = L.say.y + L.say.h + 9; L.hx = 4; L.hw = W - 8; }
    L.pw = Math.floor((L.tw - L.rail * 2 - L.gap * 2) / 3); L.z = room(L.th, L.pw); L.step = Math.min(CW * L.z + 3, (L.pw - 4 - CW * L.z) / (n - 1)); L.py = L.ty + L.rail; L.ph = L.th - L.rail * 2;
    L.px = p => L.tx + L.rail + p * (L.pw + L.gap); L.rowW = CW * L.z + L.step * (n - 1); const edge = Math.max(3, Math.min(8, (L.ph - CH * L.z * 2 - 62) / 4));
    // (n: how many cards lie there. Where four only fit by lying over each other, up to three still lie as wide as three do, and a full four are a little smaller, so that every number shows)
    const lap = L.n > 3 && L.step < CW * L.z, st3 = Math.min(CW * L.z + 3, (L.pw - 4 - CW * L.z) / 2), z4 = lap ? L.z * 0.82 : L.z; L.zOf = n => (n > 3 ? z4 : L.z); L.stepOf = n => (!lap || n == null ? L.step : n > 3 ? (L.pw - 3 - CW * z4) / (L.n - 1) : st3);
    L.slot = (p, pl, i, n) => [L.px(p) + (L.pw - (lap && n > 3 ? L.pw - 3 : L.rowW)) / 2 + i * L.stepOf(n), pl ? L.py + edge : L.py + L.ph - edge - CH * L.zOf(n)]; L.m0 = L.py + edge + CH * L.z; L.m1 = L.py + L.ph - edge - CH * L.z; L.mid = (L.m0 + L.m1) / 2; L.gapMid = L.m1 - L.m0; return L;
  }

  // a card that lies somewhere else than on the table (your cards, a card you have won): a special one comes alive there too when you point at it. key: which of them it is
  const lives = {};
  function live(g, c, x, y, o, on, key) {
    const t = Proto.t, z = o.z || 1, sig = DEFS[c.id].sig, LG = typeof TPLegend === 'undefined' || typeof TPSmall === 'undefined' || DEFS[c.id].suit === 'blank' ? null : sig ? TPLegend : TPSmall, A = LG && (lives[key] = lives[key] || { a: 0, t: 0 }); if (A) { A.a = t - A.t > 0.3 && !on ? 0 : clamp(A.a + (on ? 1 : -1) * clamp(t - A.t, 0, 0.05) * 5, 0, 1); A.t = t; } if (!A || !A.a) { card(g, c, x, y, o); return; }
    const q = { x: Math.round(x + CW * z / 2), y: Math.round(y + CH * z / 2), w: CW * z, h: CH * z, t, a: A.a, n: 1 }; LG.hold(c.id, q, 0); card(g, c, x, y, sig ? Object.assign({ live: A.a, sway: LG.near(q.x, q.y) }, o) : o); LG.hold(c.id, q, 1);
  }
  // half way down the table: who is on which side of it
  const midY = () => { const M = TP.match; return M && M.L ? M.L.mid : H / 2; };
  return { Stage, midY, live, fit, prime, Pointer, tap, over, list, lists, btn, panel, head, foot, menu, upDown, card, costTag, bigCard, unread, proper, barText, note, noteH, reading, stacked, readout, peek, dealer, tableArt, layout, num, mark, lines, nameOf, verb, snap, zsnap, GOOD, BAD, SHADE, SLAB, STILL, SUITCOL, CW, CH, BW, BH,
    get TIP() { return TIP; }, set TIP(v) { TIP = v; }, get HOVER() { return HOVER; }, set HOVER(v) { HOVER = v; }, get Peek() { return Peek; }, set Peek(v) { Peek = v; }, get Press() { return Press; }, get Drag() { return Drag; } };
})();
