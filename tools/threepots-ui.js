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
  const { SUIT, NICK, DECK_N, SLOTS, TALK, TALK_END, TALK_OPEN, clockWords, POTNAME, NIGHT_LOSS, NIGHT_PAY, nightOffer, sayMove, choose, blocked, textOf, knackOf, baseOf, suitsOf, shuffle, keep, deckOk, duel, unowned, priceOf } = TP.parts;
  const { DEFS, FOES, TRICKS, RULES, save: SAVE } = TP, { newGame, trickGame, apply, advance, total, movesLeft, settle, clone } = TP.core;
  const CW = 44, CH = 56, BW = 136, BH = 192, AW = 128, AH = 184, GOOD = '#9af0b4', BAD = '#ff8a7a', SHADE = '#05040a', SLAB = '#191213', STILL = '#cbb9a6';

  // ================================================================ the stage
  const Stage = { k: 2, u: 2, wide: true, whole: true, touch: !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) };
  const snap = v => Math.round(v * Stage.k) / Stage.k, zsnap = z => Math.max(1, Math.floor(z * Stage.k + 0.01) / Stage.k);
  // (2026-12-23, for phones) The notch, the round corners and the bar at the foot of the glass: the stage keeps clear of them. Only a page that says viewport-fit=cover has any
  let probe = null; const edgesOf = () => { if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.appendChild(probe); } const s = getComputedStyle(probe); return [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(v => parseFloat(v) || 0); };
  function fit() {
    // Phone toolbars can reduce the visible area without resizing the layout
    // viewport. Ignore transient zero sizes and leave pinch zoom to the browser.
    const vv = window.visualViewport;
    const visible = vv && vv.scale === 1 && vv.width > 0 && vv.height > 0;
    const width = visible ? Math.min(innerWidth, vv.width) : innerWidth;
    const height = visible ? Math.min(innerHeight, vv.height) : innerHeight;
    const [et, er, eb, el] = edgesOf(), c = App.canvas, cw = Math.max(160, width - el - er), ch = Math.max(160, height - et - eb), r = window.devicePixelRatio || 1, wide = cw / ch >= 1.2, [mw, mh] = wide ? [560, 300] : [270, 480];
    const most = Math.min(cw * r / mw, ch * r / mh); let k = Math.floor(most + 0.001), u = k / r, whole = true;
    // (a whole number of dots to a unit, unless that would leave the words too small to read: then a finer stage is made and brought down)
    // (on a phone's fine glass nobody sees the difference, so there the stage fills the screen: a phone on its side had words an eighth smaller than they could be)
    if (k < 1 || (u < 1.9 && k / most < (Stage.touch && r >= 2 ? 0.95 : 0.88))) { u = most / r; k = Math.max(2, Math.ceil(most)); whole = false; }
    k = Math.min(k, 8); W = Math.ceil(cw / u - 0.01); H = Math.ceil(ch / u - 0.01); Object.assign(Stage, { k, u, wide, whole });
    c.width = W * k; c.height = H * k; c.style.width = W * u + 'px'; c.style.height = H * u + 'px'; c.style.marginLeft = el + 'px'; c.style.marginTop = et + 'px'; UI.c = c; UI.g = c.getContext('2d');
    const was = CardFace.DD; CardFace.dots(k); if (CardFace.DD !== was || !fit.warmed) { fit.warmed = 1; CardFace.warm(); }
    once.clear();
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
  function list(id, x, y, w, h, tall, bare) {          // (bare: it shows by itself that there is more of it)
    const S = list[id] || (list[id] = { y: 0, v: 0 }), max = Math.max(0, tall - h); S.max = max; S.y = clamp(S.y, 0, max); lists.push(Object.assign(S, { bx: x, by: y, bw: w, bh: h }));
    const g = UI.g; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); CLIP = [x, y, w, h];
    S.done = () => { g.restore(); CLIP = null; if (max > 0 && !bare) { const bh = Math.max(14, h * h / tall), by = y + (h - bh) * S.y / max; g.fillStyle = '#2c2022'; g.fillRect(x + w - 2, y, 2, h); g.fillStyle = HOT[2]; g.fillRect(x + w - 2, snap(by), 2, bh);
        if (S.y < max - 1) { const G = g.createLinearGradient(0, y + h - 14, 0, y + h); G.addColorStop(0, 'rgba(11,8,9,0)'); G.addColorStop(1, 'rgba(11,8,9,0.85)'); g.fillStyle = G; g.fillRect(x, y + h - 14, w - 3, 14); } } };
    return S;
  }
  const at = e => { const r = App.canvas.getBoundingClientRect(); return [(e.clientX - r.left) / Stage.u, (e.clientY - r.top) / Stage.u]; };
  const Pointer = {
    down(e) {
      if (Press && Press.id !== e.pointerId) return;
      try { Sfx.start(); } catch (x) {} Stage.touch = e.pointerType === 'touch'; [Mouse.x, Mouse.y] = at(e); if (e.button > 0) return; e.preventDefault();
      const h = hitAt(Mouse.x, Mouse.y); Press = { h, x: Mouse.x, y: Mouse.y, t: Proto.t, id: e.pointerId, list: lists.find(q => mouseIn(q.bx, q.by, q.bw, q.bh)) }; if (Press.list) { Press.y0 = Press.list.y; Press.list.v = 0; }
      if (h && h.drag && h.drag.grab && !Stage.touch && !Peek && !Proto.trans) { Press.moved = true; Drag = h.drag; Drag.start(); }
      if (h && h.press && window.TPFeel) TPFeel.say('tpPress'); try { App.canvas.setPointerCapture(e.pointerId); } catch (x) {}
    },
    move(e) {
      if (Press && e.pointerId !== Press.id) return;
      if (e.pointerType === 'mouse') Stage.touch = false;
      const y1 = Mouse.y; [Mouse.x, Mouse.y] = at(e); const P = Press;
      // (held long enough to be read, then carried off all the same)
      if (P && P.held && P.h && P.h.drag && Math.hypot(Mouse.x - P.x, Mouse.y - P.y) > 7) { P.held = false; P.moved = true; Peek = null; Drag = P.h.drag; Drag.start(); }
      if (P && !P.moved && !P.held && Math.hypot(Mouse.x - P.x, Mouse.y - P.y) > (Stage.touch ? 6 : 4)) {
        P.moved = true;
        const drag = P.h?.drag, dx = Mouse.x-P.x, dy = Mouse.y-P.y;
        // A row may be pulled sideways, while a vertical gesture scrolls.
        const scroll = P.list && P.list.max > 0 && Math.abs(dy) > Math.abs(dx);
        if (drag && !Peek?.stay && (drag.canStart ? drag.canStart(P,dx,dy) : !scroll)) {
          Drag = drag; Drag.start();
        }
      }
      if (P && P.moved && !Drag && P.list) { P.list.y = clamp(P.y0 - (Mouse.y - P.y), 0, P.list.max); P.list.v = (y1 - Mouse.y) * 60; }
      if (!P || !P.moved) { const h = hitAt(Mouse.x, Mouse.y); if (h && h.id !== Mouse.hoverId && !Proto.trans && !Stage.touch) h.to(); Mouse.hoverId = h ? h.id : null; }
    },
    up(e) {
      const P = Press; if (!P || e.pointerId !== P.id) return;
      // A fast pull can reach pointerup before a coalesced move is delivered.
      if (!P.moved && P.h?.drag && Proto.name==='tpFields') this.move(e);
      [Mouse.x, Mouse.y] = at(e); Press = null;
      if (Drag) { const D = Drag; Drag = null; D.drop(Mouse.x, Mouse.y); }
      else if (P.held) Peek = null;
      else if (Peek && Peek.stay) { if (!Peek.bare && Peek.box && mouseIn(...Peek.box)) { Peek.bare = true; Peek.t = Proto.t - 0.12; } else Peek = null; }          // (on the card: its picture alone. Anywhere else, or again: closed)
      else if (!P.moved && !Proto.trans) { const h = hitAt(Mouse.x, Mouse.y); if (h && P.h && h.id === P.h.id) { if (Mouse.hoverId !== h.id) h.to(); (h.click || (() => Proto.key('Enter')))(); } }
      if (e.pointerType !== 'mouse') { Mouse.x = Mouse.y = -999; Mouse.hoverId = null; }
    },
    off() { if (Drag) Drag.drop(-999, -999); Drag = null; Press = null; if (Peek && !Peek.stay) Peek = null; Mouse.x = Mouse.y = -999; Mouse.hoverId = null; },
    wheel(e) { const L = lists.find(q => mouseIn(q.bx, q.by, q.bw, q.bh)); if (L) { L.y = clamp(L.y + e.deltaY / Stage.u * 0.6, 0, L.max); L.v = 0; } },
    step(dt) { const P = Press; if (P && !P.moved && !P.held && P.h && P.h.hold && Proto.t - P.t > (Stage.touch ? 0.32 : 0.6) * (Proto.animationRate ?? 1)) { P.held = true; Peek = { c: P.h.hold, t: Proto.t }; }
      for (const L of lists) if (Math.abs(L.v) > 4 && !(P && P.list === L)) { L.y = clamp(L.y + L.v * dt, 0, L.max); L.v *= Math.pow(0.04, dt); } },
  };

  // ================================================================ the pieces every screen is made of
  const num = (g, s, x, y, n, col, o = {}) => txt(g, String(s), x, y, n, col, Object.assign({ outline: INK }, o));
  const mark = (suit, x, y, n, col) => CardFace.mark(UI.g, suit, x, y, n, col), SUITCOL = { blade: '#f0764a', cup: '#ffc062', leaf: '#6cc08c', stone: '#cbb9a6' };
  const lines = (s, w) => uiWrapLines(s, w, {}).length, nameOf = id => NICK[id] || DEFS[id].name, verb = () => (Stage.touch ? 'Tap' : 'Click'), proper = n => n.toLowerCase().replace(/(^|\s)(?!the\b)[a-z]/g, m => m.toUpperCase());          // (THE CHARM-MAKER in the middle of a sentence: the Charm-maker)
  // a leaning button. o: click, hot (the one to press), off, red, tip, sub (a small line under the word), side (a small line at its right end), id
  // (it leans out a little as you point at it, goes down under the finger, and springs back)
  const felt = {};
  function btn(x, y, w, h, word, o = {}) {
    const g = UI.g, ov = !o.off && over(x, y, w, h), on = !o.off && (ov || o.hot), F = felt[o.id || word] || (felt[o.id || word] = { x: 0, y: 0, v: 0, t: 0 }), dtb = clamp(Proto.t - F.t, 0, 0.05), dp = ov && Press && !Press.moved ? 2 : 0; F.t = Proto.t; F.x += ((ov && !Stage.touch ? 2 : 0) - F.x) * (1 - Math.exp(-dtb * 24)); if (dp) { F.y = 2; F.v = 0; } else for (let s = dtb; s > 0; s -= 1 / 120) { const q = Math.min(s, 1 / 120); F.v += (-F.y * 1100 - F.v * 26) * q; F.y += F.v * q; } const dn = Math.round(F.y), x9 = x, y9 = y; x += F.x;
    const lean = Math.min(7, Math.round(h / 4)); x = Math.round(x); y = Math.round(y) + dn; w = Math.round(w - lean); h = Math.round(h);
    if (dn < 2) slab(g, x + 3, y + 3, w, h, lean, SHADE);
    if (o.red) slab(g, x, y, w, h, lean, RED); else if (on) blade(g, x, y, w, h, lean, 0, steel); else { slab(g, x, y, w, h, lean, SLAB); g.fillStyle = o.off ? '#3a2a26' : HOT[3]; g.fillRect(x + lean + 1, y + 4, 2, h - 8); }
    const col = o.off ? '#6a5a54' : on || o.red ? HOT[0] : STILL, T = bigText(word, o.n || 1, col, { outline: on ? HOT[4] : COAL[0] }), sw = o.side ? uiTextW(o.side) + 9 : 0, mid = x + (w + lean - sw) / 2 + 1; if (o.side) uiText(o.side, x + w - 2, y + h / 2 + 3, { color: o.off ? '#8a7468' : on ? HOT[1] : HY.dim, align: 'right' });
    if (T.tw > w - 12 || o.small) uiText(word, mid, y + h / 2 + 3, { color: col, align: 'center' }); else drawT(g, T, mid - T.tw / 2, y + (h - T.th) / 2 - (o.sub ? 5 : 0) + 1);
    if (o.sub) uiText(o.sub, mid, y + h - 5, { color: o.off ? '#6a5a54' : HY.dim, align: 'center' });
    if (!o.off) tap(x9, y9, w + lean, h, o.id || 'b:' + word, o.click, { pad: o.pad, press: true, drag: o.drag }); if (ov && o.tip) TIP = o.tip;
  }
  // a panel: coal, leaning a little, with a hot edge along its foot
  function panel(x, y, w, h, o = {}) { const g = UI.g; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); slab(g, x + 4, y + 4, w, h, 6, SHADE); if (o.hot === false) slab(g, x, y, w, h, 6, SLAB); else blade(g, x, y, w, h, 6, 0, steel); }
  // the screen's name, top left, and the way back
  function head(word, o = {}) { const n = o.n || (Stage.wide ? (H > 330 ? 3 : 2) : 2), T = bigText(word, n, CREAM, { outline: INK, ow: 2, shear: -0.06 }); if (T.tw > W - 70 && n > 1) return head(word, { n: n - 1 });
    const g = UI.g, k = back(Proto.age, 0.3), x = -10 - (1 - k) * 260; blade(g, Math.round(x), 6, T.tw + 54, 11 * n + 6, 14, 12, steel); drawT(g, T, x + 24, 5); return 11 * n + 16; }
  // the line along the foot: words on the left, the buttons on the right (on a tall screen, the buttons across the whole width). Returns its top
  function foot(say, B, o = {}) {
    const g = UI.g, dk = o.deny && Proto.t - o.deny < 0.4 ? uiDeny(Proto.t - o.deny) : 0, h = Stage.wide && !Stage.touch ? 26 : 32, dn = Stage.wide ? h - 26 >> 1 : 0, y = H - h; { const G = g.createLinearGradient(0, y, 0, H); G.addColorStop(0, 'rgba(32,20,22,0.94)'); G.addColorStop(1, 'rgba(10,6,9,0.97)'); g.fillStyle = G; g.fillRect(0, y, W, h); } g.fillStyle = HOT[3]; g.fillRect(0, y - 1, W, 1); g.fillStyle = 'rgba(255,214,160,0.16)'; g.fillRect(0, y, W, 0.6);
    if (Stage.wide) { let x = W - 6; for (const b of B.slice().reverse()) { const w = Math.max(64, uiTextW(b.k) * 1.5 + 26); x -= w; btn(x, y + 4, w - 6, h - 8, b.k, b); } if (say) { const L = uiWrapLines(say, x - 24, {}); L.slice(0, 2).forEach((s, i) => uiText(s, 14 + dk, y + dn + (L.length > 1 ? 11 : 16) + i * 10, { color: CREAM })); } }
    else { const w = (W - 8) / B.length; B.forEach((b, i) => btn(4 + i * w, y + 4, w - 3, h - 8, b.k, b)); if (say) { const L = uiWrapLines(say, W - 16, {}), yy = y - 6 - L.length * 10; g.fillStyle = 'rgba(11,8,9,0.9)'; g.fillRect(0, yy, W, L.length * 10 + 5); L.forEach((s, i) => uiText(s, W / 2 + dk, yy + 9 + i * 10, { color: CREAM, align: 'center' })); return yy; } }
    return y;
  }
  // a list of choices. R: [{ k, say, tag, dim, card, art }] (art: a card's picture, coming out of the dark at the end of the row); S: the screen, with sel and selT; go(i): what choosing one does
  // (S.picks: a click only marks the row, and pointing only lights it up, for a screen with a button that confirms it)
  function menu(R, x, y, w, h, S, go) {
    const g = UI.g, t = Proto.t, card0 = R.some(r => r.card) && !Stage.wide, most = Math.max(...R.map(r => bigText(r.k, 2, CREAM).tw + (r.tag ? uiTextW(r.tag) + 12 : 0) + (r.rule && Stage.wide ? uiTextW(r.rule) + 16 : 0))), sub = !Stage.wide && R.some(r => r.rule) ? 10 : 0, tw = w - 40 - (card0 ? 52 : 0), words = 8 + sub + Math.max(...R.map(r => (r.say ? lines(r.say, tw) * 10 + 2 : 0))), n = most <= w - 44 - (card0 ? 50 : 0) && h / R.length >= 24 + words ? 2 : 1;
    const air = n > 1 ? clamp(Math.floor(h / R.length) - n * 11 - words - 2, 0, 3) : 0, need = n * 11 + words + air + (n > 1 ? 2 : 4),          // (room under the words for the hot edge of the chosen one: on a phone on its side it ran through them)
      rh = clamp(Math.floor(h / R.length), Math.max(need, card0 ? 64 : 0), Math.max(need, card0 ? 72 : 56)), L = list('menu' + Proto.name + (S.town || ''), 0, y - 4, x + w + 14, h + 6, rh * R.length + 6);
    R.forEach((r, i) => {
      const inK = back(Proto.age - 0.06 - i * 0.03, 0.3), on = i === S.sel && !r.dim, a = on ? ease(t - S.selT, 0.12) : 0, xx = Math.round(x + (Stage.wide ? i * 3 : 0) - (1 - inK) * 240 + a * 6), yy = Math.round(y + i * rh - L.y), bh = rh - 5, ww = w - (Stage.wide ? R.length * 3 : 0);
      if (yy > y + h || yy + rh < y - 4) return;
      tap(xx, yy, ww, bh, 'row' + i, () => { if (S.sel !== i) { S.sel = i; S.selT = Proto.t; if (S.picks) snd('uiMove'); } if (!S.picks) go(i); }, { pad: 0, to: () => { if (S.sel !== i && !S.picks) { S.sel = i; S.selT = Proto.t; snd('uiMove'); } } });
      const lit = S.picks && !on && over(xx, yy, ww, bh); slab(g, xx + 4, yy + 4, ww, bh, 8, SHADE); if (on) blade(g, xx, yy, ww, bh, 8, 0, steel); else { slab(g, xx, yy, ww, bh, 8, lit ? '#2c2022' : SLAB); g.fillStyle = r.dim ? '#3a2a26' : HOT[3]; g.fillRect(xx + 8, yy + 5, 2, bh - 10); } if (r.art && !card0) TPLook.strip(r.art, xx, yy, ww, bh - (on ? 3 : 0), { a: r.dim ? 0.16 : on || lit ? 0.95 : 0.6 });
      const used = n * 10 + (r.rule ? sub : 0) + (r.say ? 3 + air + lines(r.say, tw) * 10 : 0), ty = yy + Math.max(3, Math.round((bh - used) / 2)); const RT = bigText(r.k, n, r.dim ? '#7a6a62' : on ? HOT[0] : STILL, { outline: on ? HOT[4] : COAL[0] }), low = r.rule ? sub : 0; drawT(g, RT, xx + 18, ty);
      if (r.rule) { if (sub) uiText(r.rule, xx + 18, ty + n * 10 + 10, { color: r.dim ? '#7a6a62' : HOT[1] }); else { uiText(r.rule, xx + 28 + RT.tw, ty + n * 5 + 3, { color: r.dim ? '#7a6a62' : HOT[1] }); } }          // (the rule at that table)
      if (r.say) uiWrap(r.say, xx + 18, ty + n * 10 + 11 + air + low, tw, { color: r.dim ? '#7a6a62' : on || lit ? CREAM : HY.dim }, 10);
      if (r.tag && r.art && !card0) { const tgw = uiTextW(r.tag) + 11; slab(g, xx + ww - tgw, ty - 2, tgw, 12, 3, 'rgba(10,6,8,0.72)'); }
      if (r.tag) uiText(r.tag, xx + ww - 6 - (card0 ? 52 : 0), ty + 7, { color: r.dim ? '#7a6a62' : r.hot ? HOT[1] : HOT[2], align: 'right' });
      if (r.card && card0) card(g, { id: r.card }, xx + ww - 48, yy + Math.round((bh - CH) / 2), r.back ? { dim: r.dim, back: 1 } : { dim: r.dim });
    });
    L.done();
    // (keys bring the chosen one into view)
    if (S.sel >= 0 && t - S.selT < 0.1 && !Press) { const q = S.sel * rh; if (q < L.y) L.y = q; else if (q + rh > L.y + h) L.y = Math.min(L.max, q + rh - h); }
  }
  const upDown = (S, n, code) => { if (code !== 'ArrowUp' && code !== 'ArrowDown') return false; S.sel = (S.sel + (code === 'ArrowUp' ? -1 : 1) + n) % n; S.selT = Proto.t; snd('uiMove'); return true; };

  // ================================================================ the cards
  // Fields cards carry their own printed stats. Keep Classic identities and costs untouched.
  // Compare both badges to the printed unit, even if a buff raised its HP cap.
  // Classic still uses its separate up/down colors for a single card value.
  const fieldStat = (value, base, hp=false) =>
    value > base ? '#78ff9a' : hp && value < base ? '#ff6265' : '#fff9eb';
  const valueInk = (c,v,b) => c.field ? fieldStat(v,b) : v > b ? GOOD : v < b ? BAD : CREAM;
  function health(g, c, x, y, n) {
    const r = n === 2 ? 16 : 8;
    CardFace.put(g, CardFace.socket('cup', r * 2 + 3, false, [1, n, 1]), x - r - 1.5, y - r - 1.5);
    const ruby = g.createLinearGradient(x, y - r, x, y + r);
    const low = c.hp < c.field.hp;
    ruby.addColorStop(0, low ? '#ab3445' : '#fd8060');
    ruby.addColorStop(0.36, low ? '#67162a' : '#ae2535');
    ruby.addColorStop(1, '#460f21');
    g.fillStyle = ruby; g.beginPath(); g.arc(x, y, r - n, 0, 7); g.fill();
    num(g, c.hp, x, y - 5 * n, n, fieldStat(c.hp, c.field.hp, true), { align: 'center' });
  }
  // the small one, 44 x 56 (z times that). o: z, sel, dim, lit, back
  function card(g, c, x, y, o = {}) {
    const z = o.z || 1; g.save(); g.translate(snap(x), snap(y)); if (z !== 1) g.scale(z, z);
    // (back: face down. n: its number, on its back: a card of your own that lies face down. turn: 0 to 1, turning over)
    if (o.turn > 0 && o.turn < 1) { const q = Math.max(0.04, Math.abs(Math.cos(o.turn * Math.PI))); g.translate(CW / 2 * (1 - q), 0); g.scale(q, 1); }
    g.fillStyle = 'rgba(5,4,10,0.6)'; g.fillRect(3, 4, CW - 2, CH - 1); g.fillRect(2, 5, CW, CH - 3);
    if (o.back && !(o.turn > 0.5)) { CardFace.put(g, CardFace.back(CW, CH, o.back), 0, 0); if (o.n != null) { g.fillStyle = INK; g.beginPath(); g.arc(8.5, 7.5, 8, 0, 7); g.fill(); g.strokeStyle = HOT[2]; g.lineWidth = 1; g.beginPath(); g.arc(8.5, 7.5, 7, 0, 7); g.stroke(); num(g, o.n, 8, 2, 1, HOT[0], { align: 'center' }); } if (o.sel) { g.strokeStyle = HOT[0]; g.lineWidth = 2; g.strokeRect(0, 0, CW, CH); } g.restore(); return; }
    const D = DEFS[c.id] || c.field, S = SUIT[D.suit], b = c.field ? c.field.attack : baseOf(c.id), v = c.v == null ? b : c.v;
    if (o.sel) { g.fillStyle = HOT[2]; g.fillRect(-2, -1, CW + 4, CH + 2); g.fillRect(-1, -2, CW + 2, CH + 4); g.fillStyle = HOT[0]; g.fillRect(-1, 0, CW + 2, CH); g.fillRect(0, -1, CW, CH + 2); }
    // At hand and reveal sizes use the original 160 x 208 portrait under its transparent
    // metal frame. Enlarging the cached table thumbnail softens the illustration twice.
    const detail = c.field && (o.enlarged || z > 1.2) && CardFace.lit(c.id);
    if (detail) {
      g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(detail, 2, 2, CW - 4, CH - 4); g.restore();
    }
    CardFace.put(g, CardFace.face(c.id, D.suit, D.sig, S.ink, D.suit2, !!detail), -CardFace.MG, -CardFace.MG);
    if (c.pin) CardFace.frost(g, 0, 0);
    num(g, v, 6, 0, 1, valueInk(c,v,b), { align: 'center' }); if (D.sig) CardFace.crown(g, CW / 2, -4, D.suit, o.dim, D.tier, D.suit2);
    if (c.field) health(g, c, o.tucked ? 5 : CW - 8, o.tucked ? 24 : 6, 1);
    if (o.lit) { g.fillStyle = HOT[1]; g.fillRect(3, CH - 2, CW - 6, 1.5); }
    // (what it costs. free: on the table nobody pays for it any more. poor: you can't pay for it now)
    const cost = o.free || D.suit === 'blank' || typeof TPGems === 'undefined' ? null : c.field ? c.field.cost : priceOf(c.id); if (cost != null && !o.poor) TPGems.small(g, cost, false, o.hot || (o.sel ? 1 : 0), c.uid);
    if (o.dim || o.poor) { g.fillStyle = o.dim ? 'rgba(11,8,9,0.6)' : 'rgba(11,8,14,0.52)'; g.fillRect(0, 0, CW, CH); } if (cost != null && o.poor) TPGems.small(g, cost, true);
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
  // the large one, 136 x 192, as it is now. o: still (no arrival), rot (leaning, for the title), bare (the picture alone), art (it can be opened to see the picture alone), h (how tall: less than 192 where there is less room. The picture ends sooner and the words are as large as ever)
  // how far down each picture its face is, in hundredths, for a card that is cut shorter: what is left of the picture is the part with the face in it
  const FACE = {
    bCrawl: 59, cOwl: 27, lSwarm: 31, sShell: 61, xQuick: 62, xBead: 24, xChain: 34, xTicket: 20, xPorter: 60, xGull: 15, xWash: 22, xHaru: 26,
    b1: 38, b2: 42, b3: 48, b4: 28, bCold: 40, bPick: 32, c1: 25, c2: 44, c3: 42, c4: 45, cFire: 40, cLamp: 25, l2: 32, l3: 36, l4: 42, l5: 24, lRam: 32, lToad: 30, s3: 38, s4: 45, s5: 38, s6: 40,
    sCairn: 25, sMail: 30, xAllIn: 28, xAnchor: 30, xAsOne: 27, xAshMother: 45, xBand: 45, xBarber: 33, xBath: 47, xBearer: 22, xBell: 35, xCaptain: 38, xClerk: 42, xClimber: 30, xCollector: 35, xCook: 35,
    xDancer: 46, xDealer: 28, xDiver: 30, xDrake: 30, xDrummer: 40, xEel: 38, xFell: 30, xFigure: 38, xGlutton: 20, xGrinder: 30, xHands: 38, xHarbour: 42, xHeron: 26, xHoard: 35, xHost: 30, xHunter: 42,
    xInk: 27, xJuggler: 35, xKeg: 42, xKnight: 30, xLamp: 46, xLancer: 30, xMagistrate: 25, xMason: 40, xNetter: 35, xNobody: 25, xOutrider: 35, xOx: 22, xPainter: 35, xPilgrim: 42, xPilot: 55, xPlanter: 42,
    xQuiet: 32, xReaper: 30, xRing: 22, xRival: 30, xRod: 40, xRoof: 50, xRoped: 25, xSable: 31, xSack: 24, xSaint: 38, xSawyers: 42, xShroud: 30, xSignal: 48, xSix: 25, xSkiff: 25, xSleeper: 40, xSteve: 40,
    xStilt: 25, xStranger: 30, xSun: 35, xSurveyor: 30, xSweeper: 40, xSwim: 30, xTailor: 38, xTamer: 30, xTwo: 25 };
  let bigId = null, bigT = 0; const unread = () => { bigId = null; };
  function bigCard(c, x, y, o = {}) {
    const g = UI.g, t = Proto.t, D = DEFS[c.id] || c.field, S = SUIT[D.suit], b = c.field ? c.field.attack : baseOf(c.id), v = c.v == null ? b : c.v, key = c.id + ':' + (c.uid || 0);
    if (!o.still) { if (bigId !== key) { bigId = key; bigT = t; } x += (1 - back(t - bigT, 0.16, 1.6)) * 26; }
    const K = !c.field && knackOf(c.id), rule = (K && K.text) || '';
    // Fields reserves four lines even when a suit icon is the card's only rule.
    const n = c.field ? 4 : o.lines ? o.lines.length : rule ? lines(rule, BW - 16) : 0;
    const BT = o.h || BH, cut = BT < BH && !o.bare;
    const seam = o.bare ? BT - 4 : BT - (cut ? 26 : 30) - (n ? n * 10 - 5 : 0);
    const up = cut ? Math.round(clamp((FACE[c.id] || 36) / 100 * AH - (seam - 10) * 0.54, 0, BH - BT)) : 0;
    const B = CardFace.big(c.id, D.suit, o.bare ? null : seam, D.sig, BT, up);
    g.save(); g.translate(snap(x), snap(y)); if (o.rot) { g.translate(BW / 2, BH); g.rotate(o.rot); g.translate(-BW / 2, -BH); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; }
    g.fillStyle = 'rgba(5,4,10,0.7)'; g.fillRect(6, 7, BW - 4, BT - 3);
    // The illustration and its cutout share a fixed crop. Only the metal crest catches light.
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (B.art) {
      const q = B.art.height / AH;
      g.drawImage(B.art, 0, up * q, B.art.width, (BT - 8) * q, 4, 4, AW, BT - 8);
    }
    CardFace.put(g, B.c, 0, 0);
    if (B.over) g.drawImage(B.over, 4 - 22, 4 - 40, 172, 224);
    if (D.sig) CardCrest.over(g, 0, 0, t, D.suit, D.tier === 'rare' ? 'gem' : 'legend', D.suit2, BT);
    if (o.bare) { g.restore(); return; }
    // (its suit's mark is on the bar with its name, and the way to the whole picture hangs on the bottom edge: nothing but the number lies over the picture's top)
    if (!o.rot) g.imageSmoothingEnabled = false; CardFace.plate(g, -6, seam - 6, BW - 6, D.suit, D.suit2); barText((c.field && !DEFS[c.id] ? D.name : nameOf(c.id)).toUpperCase(), !c.field && seam < 80 ? 27 : 10, seam + 6, S.ink); (DEFS[c.id] ? suitsOf(c.id) : [D.suit]).forEach((s, i, l) => mark(s, 104 - (l.length - 1 - i) * 14, seam - 2, 1, SUIT[s].ink));
    if (o.lines) o.lines.forEach(({ text, color, marks }, i) => {
      const y = seam + 21 + i * 10;
      if (marks) uiTextTint(text, 8, y, { color }, marks);
      else uiText(text, 8, y, { color });
    });
    else if (n) uiWrap(rule, 8, seam + 21, BW - 16, { color: CREAM }, 10);
    if (!o.rot && D.from) { const w = uiTextW('GROWN FORM') + 12; slab(g, -4, BT - 9, w, 11, 3, INK); uiText('GROWN FORM', 2, BT - 1, { color: HY.dim }); }
    if (o.art) { const w = uiTextW('ART') + 13; slab(g, BW - w + 5, BT - 8, w, 11, 3, INK); slab(g, BW - w + 4, BT - 9, w, 11, 3, o.art > 1 ? HOT[3] : '#4a3630'); uiText('ART', BW - w / 2 + 4.5, BT - 1, { color: '#fff2cc', align: 'center' }); }
    CardFace.put(g, CardFace.socket(D.suit, 37, false, [1, 2, 1]), -7, -7); num(g, v, 12, -1, 2, valueInk(c,v,b), { align: 'center' }); if (!o.rot && D.suit !== 'blank' && typeof TPGems !== 'undefined') TPGems.large(g, c.field ? c.field.cost : priceOf(c.id), -8, 32);
    if (c.field) health(g, c, BW - 11, 10, 2);
    g.restore();
  }
  // the suit's own rule, on a note of its own
  // (a card of two suits has both rules: give either of these a list. BRIEF: for a phone, where both are told in little room)
  const BRIEF = { leaf: 'Can move to another pot once.' }, noteH = (suit, w) => (Array.isArray(suit) ? suit.reduce((n, s) => n + noteH(s, w) + 5, -5) : 20 + lines(SUIT[suit].text, w - 14) * 10);
  function note(suit, x, y, w, custom) {
    if (Array.isArray(suit)) { for (const s of suit) { note(s, x, y, w); y += noteH(s, w) + 5; } return; }
    const g = UI.g, S = SUIT[suit], h = custom ? custom.h : noteH(suit, w); x = Math.round(x); y = Math.round(y); g.fillStyle = 'rgba(5,4,10,0.7)'; g.fillRect(x + 3, y + 3, w, h); g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#231a1b'; g.fillRect(x, y, w, h); g.fillStyle = S.col; g.fillRect(x, y, w, 14); g.fillStyle = 'rgba(255,242,204,0.35)'; g.fillRect(x, y, w, 1);
    if (!custom?.keyword) mark(suit, x + 5, y + 3, 1, S.ink);
    barText((custom || S).name.toUpperCase(), x + (custom?.keyword ? 7 : 18), y + 11, S.ink);
    uiWrap((custom || S).text, x + 7, y + 25, w - 14, { color: CREAM }, 10);
  }
  // where the large card does not fit (a phone on its side): the small one made bigger, and its words under it
  function stacked(c, x, y, w, h) {
    const g = UI.g, K0 = knackOf(c.id), key = c.id + ':' + (c.uid || 0); if (bigId !== key) { bigId = key; bigT = Proto.t; } const grown = K0 && K0.into && Proto.t - bigT > 2, q = grown ? { id: K0.into } : c, D = DEFS[q.id], S = SUIT[D.suit], K = knackOf(q.id), rule = (K && K.text) || '', a = rule ? lines(rule, w - 12) * 10 + 3 : 0, SS = suitsOf(q.id), said = s => (SS.length > 1 && BRIEF[s]) || SUIT[s].text, b = SS.reduce((n, s) => n + lines(said(s), w - 23) * 10 + 1, -1), z = zsnap(Math.min(2.5, (h - a - b - 30) / CH)), ch = CH * z, y1 = Math.round(y + Math.max(8, (h - ch - a - b - 18) / 2));
    card(g, q, x + (w - CW * z) / 2, y1, { z }); let yy = y1 + ch + 14; uiText((grown ? 'GROWS INTO ' : '') + nameOf(q.id).toUpperCase(), x + w / 2, yy, { color: HOT[0], align: 'center' }); yy += 12; if (rule) yy = uiWrap(rule, x + 6, yy, w - 12, { color: CREAM }, 10) + 3; for (const s of SS) { mark(s, x + 6, yy - 7, 1, SUIT[s].col); yy = uiWrap(said(s), x + 18, yy, w - 23, { color: rule ? HY.dim : CREAM }, 10) + 1; }
  }
  // reading a card beside the table
  // (every card looks the same way there: where it does not fit, its picture is cut shorter. Until 2026-12-24 it was drawn small instead with its words under it, and on an ordinary
  // screen some cards came out one way and some the other. The user: "why some look like this vs that", "i prefer right one")
  // (stays: it is still there when the mouse leaves the small card, so it can be clicked to see its picture alone)
  function reading(c, x, y0, y1, stays) {
    const D = DEFS[c.id], K = knackOf(c.id), top = !D.sig ? 5 : D.tier === 'rare' ? 24 : 42, room = y1 - y0 - top - BH - 3, less = Math.max(0, -room), h = BH - (D.sig ? CardCrest.fits(less) ?? 80 : Math.ceil(less)), n = K && K.text ? lines(K.text, BW - 16) * 10 - 5 : 0, y = Math.round(y0 + top + clamp(room / 2, 0, 30));
    if (h - 30 - n < 40) { stacked(c, x - 6, y0 + 4, BW + 12, y1 - y0 - 6); return; } bigCard(c, x, y, { h, art: !stays ? 0 : over(x, y, BW, h) ? 2 : 1 }); if (stays) tap(x, y, BW, h, 'readart', () => { Peek = { c, t: Proto.t, stay: true, bare: true }; });
    const t = Proto.t, key = c.id + ':' + (c.uid || 0), hot = !Stage.touch && !Drag && !Peek && (HOVER ? HOVER.id === c.id : over(x, y, BW, h)), into = K && K.into;
    if (hot) { asked = true; if (ask !== key) { ask = key; askT = t; } }
    if ((hot && t - askT > ASIDE) || (Stage.touch && into && t - bigT > 1.6)) { if (!beside || beside.key !== key) beside = { key, a: 0 }; Object.assign(beside, { on: true, SS: Stage.touch ? [] : suitsOf(c.id), x, y, at: y + h - (h < BH ? 26 : 30) - n, into: into && t - (hot ? askT : bigT) > 1.6 ? into : null }); }
  }
  // the rule every card of its suit has. Once you have pointed at a card for a second it comes out from the card's left side (its right, where there is no room), over everything, and it goes when you
  // point at something else or pick the card up. What the card grows into comes after it, further out. The user, 2026-12-24: "we can make the standard 4 types tooltip just appear on the left of it
  // after a second of hovering maybe?" Before that it lay under the card, which was cut shorter to make room for it. (On a touch screen, holding a card shows both.)
  const ASIDE = 1; let ask = null, askT = 0, asked = false, beside = null, besideT = 0;
  function aside() {
    const t = Proto.t, dt = clamp(t - besideT, 0, 0.05), S = beside, g = UI.g; besideT = t; if (!asked) ask = null; asked = false; if (!S) return;
    S.a = clamp(S.a + (S.on ? dt * 5.5 : -dt * 11), 0, 1); S.g = clamp((S.g || 0) + (S.on && S.into ? dt * 5.5 : -dt * 11), 0, 1); if (!S.on && !S.a) { beside = null; return; } if (S.into) S.grown = S.into;
    const e = 1 - (1 - S.a) ** 3, nw = S.SS.length ? 130 : 0, left = S.x - 16 - nw > 3, nx = Math.round((left ? S.x - 16 - nw : S.x + BW + 12) + (left ? 1 : -1) * (1 - e) * 18), nh = nw && noteH(S.SS, nw), ny = Math.round(clamp(S.at + 10 - nh, 4, H - nh - 4));          // (its foot is level with the foot of the name bar, so it never lies on the mana)
    if (S.g && S.grown) { const u = 1 - (1 - S.g) ** 3, dir = nw ? left : S.x - BW - 18 > 3, x2 = dir ? S.x - (nw ? 16 + nw + 12 : 18) - BW + (1 - u) * 18 : S.x + BW + 12 + (nw ? nw + 14 : 6) - (1 - u) * 18, y2 = clamp(S.y, 18, Math.max(18, H - BH - 6)); if (x2 > 2 && x2 + BW < W - 2) { g.save(); g.globalAlpha = S.g; bigCard({ id: S.grown }, x2, y2, { still: true }); slab(g, x2 + 10, y2 - 14, BW - 20, 13, 4, INK); uiText('GROWS INTO', x2 + BW / 2, y2 - 4, { color: HOT[0], align: 'center' }); g.restore(); } }
    if (nw) { g.save(); g.globalAlpha = S.a; const s0 = SUIT[S.SS[0]], py = clamp(S.at + 2, ny + 8, ny + nh - 8), ex = left ? nx + nw : nx, d = left ? 1 : -1; for (const [r, col] of [[7, INK], [5, S.SS.length > 1 || py > ny + 14 ? '#231a1b' : s0.col]]) { g.fillStyle = col; g.beginPath(); g.moveTo(ex - d, py - r); g.lineTo(ex + d * r, py); g.lineTo(ex - d, py + r); g.fill(); } note(S.SS, nx, ny, nw); g.restore(); }
    S.on = false;
  }
  // the same in words, for a tall screen: a small picture, its name and number, what it does, and its suit's rule
  function readout(c, x, y, w, h, o = {}) {
    const g = UI.g, D = DEFS[c.id], S = SUIT[D.suit], K = knackOf(c.id), v = c.v == null ? baseOf(c.id) : c.v; panel(x, y, w, h, { hot: false }); g.fillStyle = S.col; g.fillRect(x + 2, y + h - 2, w - 2, 2);
    const z = zsnap(Math.min(1.5, (h - 10) / CH)), cw = h >= CH + 6 ? CW * z : 0; if (cw) card(g, c, x + 10, y + (h - CH * z) / 2, { z });
    const tx = x + 16 + (cw || 0), wd = w - (tx - x) - 8, name = nameOf(c.id).toUpperCase(), T = bigText(name, 1, CREAM, { outline: INK }); let ty = y + 5; if (T.tw < wd - 40) drawT(g, T, tx, ty); else uiText(name, tx, ty + 9, { color: CREAM }); { let rx = x + w - 6; if (!cw) { uiText(String(v), rx, ty + 8, { color: CREAM, align: 'right' }); rx -= uiTextW(String(v)) + 4; } if (D.suit !== 'blank' && typeof TPGems !== 'undefined') rx -= TPGems.inline(g, priceOf(c.id), rx - 1, ty + 8, true) + 6; if (D.suit2) for (const s of suitsOf(c.id).reverse()) { rx -= 9; mark(s, rx, ty + 1, 1, SUIT[s].col); rx -= 3; } else for (const s of suitsOf(c.id)) { uiText(SUIT[s].name, rx, ty + 8, { color: SUITCOL[s], align: 'right' }); rx -= uiTextW(SUIT[s].name) + 4; } } ty += 24;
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
  // (how it looks is threepots-look.js. This is where everything on it lies)
  // where everything is, for the window as it is now (n: how many cards a side fit in a pot. past: the line of what has happened, down the left: threepots-history.js)
  // mana: a row for it. On a wide screen it lies at the end of the strip, on a tall one it has a line of its own between the strip and the hand
  // deck: your deck lies at the right end of your hand, and the hand is that much narrower
  function layout(n = SLOTS, mana, deck, separate = false) {
    const wide = Stage.wide, L = { n, wide, rail: wide ? 7 : 4, gap: wide ? 5 : 4 }, PW = 37, room = (th, pw) => { const ph = th - L.rail * 2, z = zsnap(Math.min((pw - 8) / (CW * 3 + 6), (ph - 70) / (CH * 2 + 4), 1.6)); return z; };
    if (wide) { const w = Math.min(W, 820), ox = (W - w) >> 1, sw = clamp(Math.round(w * 0.24), 146, 180); L.side = { x: ox + w - sw - 4, y: 4, w: sw }; L.tx = ox + 6 + PW; L.tw = w - sw - 18 - PW; const low = H < 330; L.top = low ? 22 : 26; L.say = { h: low ? 15 : 17 }; const all = H - L.top - L.say.h - (low ? 9 : 11), hand = CH + (low ? 2 : 6); L.th = clamp(all - hand, 194, 244); const rest = all - L.th; L.hz = zsnap(Math.min(1.7, (rest - 6) / CH)); L.th += Math.max(0, Math.min(70, rest - CH * L.hz - 8)); L.ty = L.top + 2; L.say.y = L.ty + L.th + 3; L.say.x = ox + 4; L.say.w = L.tx + L.tw - L.say.x; L.past = { x: ox + 7, y: L.ty, h: L.th }; L.hy = L.say.y + L.say.h + (low ? 3 : 8); L.hx = L.tx; L.hw = L.tw; }
    else { L.side = null; L.tx = 3; L.tw = W - 6; L.top = 46; L.btnY = H - 32; L.say = { h: 25 }; const mh = mana ? 20 : 0, all = L.btnY - L.top - L.say.h - 14 - mh; L.hz = zsnap(all > 420 ? 1.5 : all > 370 ? 1.25 : 1); const hand = CH * L.hz + 10; L.rh = clamp(all - hand - 206, 50, 104); L.th = Math.min(330, all - hand - L.rh); L.ty = L.top; const sp = Math.max(0, all - hand - L.rh - L.th); L.ry = L.ty + L.th + 4 + sp / 3; L.say.y = L.ry + L.rh + 4 + sp / 3; L.say.x = L.tx + PW; L.say.w = L.tw - PW; L.past = { x: 7, y: L.ry + 3, h: L.say.y + L.say.h - L.ry - 36 }; L.rx = 4 + PW; L.rw = W - 10 - PW; L.mana = { x: L.say.x - 2, y: L.say.y + L.say.h + 5, h: 14 }; L.hy = L.say.y + L.say.h + 9 + mh; L.hx = 9; L.hw = W - 13; }
    if (deck) { const z = wide ? Math.min(L.hz * 0.76, 1.1) : 0.8, dw = CW * z; L.deck = { x: L.hx + L.hw - dw - (wide ? 5 : 3), y: Math.min(L.hy + CH * L.hz * (wide ? 0.92 : 0.86), H - 9) - CH * z, w: dw, h: CH * z, z }; L.hw -= dw + (wide ? 16 : 10); }
    L.pw = Math.floor((L.tw - L.rail * 2 - L.gap * 2) / 3); L.z = room(L.th, L.pw);
    if (separate) L.z = Math.min(L.z, (L.pw - 5) / (CW * n + 12), (L.th - 2 * L.rail - 60) / (CH * 2));
    L.step = Math.min(CW * L.z + (separate ? 6 * L.z : 3), (L.pw - 4 - CW * L.z) / (n - 1)); L.py = L.ty + L.rail; L.ph = L.th - L.rail * 2;
    L.px = p => L.tx + L.rail + p * (L.pw + L.gap); L.rowW = CW * L.z + L.step * (n - 1); const edge = Math.max(3, Math.min(8, (L.ph - CH * L.z * 2 - 62) / 4));
    // (n: how many cards lie there. Where four only fit by lying over each other, up to three still lie as wide as three do, and a full four are a little smaller, so that every number shows)
    const lap = L.n > 3 && L.step < CW * L.z, st3 = Math.min(CW * L.z + 3, (L.pw - 4 - CW * L.z) / 2), z4 = lap ? L.z * 0.82 : L.z; // (over: more than the pot has places for, with a Thing on the Roof among them. They close up, a little smaller, so that all their numbers show)
    const over = n => n != null && n > L.n, zo = Math.min(L.z, L.z * 0.86); L.zOf = n => (over(n) ? zo : n > 3 ? z4 : L.z); L.stepOf = n => (over(n) ? Math.min(CW * zo + 2, (L.pw - 4 - CW * zo) / (n - 1)) : !lap || n == null ? L.step : n > 3 ? (L.pw - 3 - CW * z4) / (L.n - 1) : st3);
    L.slot = (p, pl, i, n) => [L.px(p) + (L.pw - (over(n) ? CW * zo + L.stepOf(n) * (n - 1) : lap && n > 3 ? L.pw - 3 : L.rowW)) / 2 + i * L.stepOf(n), pl ? L.py + edge : L.py + L.ph - edge - CH * L.zOf(n)]; L.m0 = L.py + edge + CH * L.z; L.m1 = L.py + L.ph - edge - CH * L.z; L.mid = (L.m0 + L.m1) / 2; L.gapMid = L.m1 - L.m0; return L;
  }

  // Collection, rewards and editor use the same still face as the table.
  function live(g, c, x, y, o, on) {
    card(g, c, x, y, on ? { ...o, hot:1 } : o);
  }
  // half way down the table: who is on which side of it
  const midY = () => { const M = Proto.cur?.deckView || TP.match; return M && M.L ? M.L.mid : H / 2; };
  return { FACE, Stage, midY, live, fit, prime, Pointer, tap, over, list, lists, btn, panel, head, foot, menu, upDown, card, bigCard, unread, proper, barText, note, noteH, reading, aside, stacked, readout, peek, dealer, layout, fieldStat, num, mark, lines, nameOf, verb, snap, zsnap, GOOD, BAD, SHADE, SLAB, STILL, SUITCOL, CW, CH, BW, BH,
    get TIP() { return TIP; }, set TIP(v) { TIP = v; }, get HOVER() { return HOVER; }, set HOVER(v) { HOVER = v; }, get Peek() { return Peek; }, set Peek(v) { Peek = v; }, get Press() { return Press; }, get Drag() { return Drag; } };
})();
