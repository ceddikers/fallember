// The title screen (2026-12-05). The user generated a picture of the whole roster on the cliff road at
// sunset, looking up at the wound in the sky (docs/look/portraits/title-scene.webp), and asked for all the
// generated art to go in "with natural integration". The game opened straight on the town's street; now
// it opens on that picture. It fades up from black, the light breathes, embers drift up past the party.
// (v0.22.0) The name is written across the sky; since v0.23.1 in the logo the user chose.
// (2026-12-10) The user: "can you add a new game/continue button and save slots?" The PRESS SPACE slab became a
// menu (Continue, New Game, Load Game, Options), and New Game and Load Game open a screen of three save slots
// (js/slots.js).

const Title = {
  t0: 0, mode: 'menu', sel: 0, slot: 1, arm: null, msg: null, leaving: null, mouse: null,
  open() {
    App.screen = 'title'; this.t0 = App.wall; this.mode = 'menu'; this.sel = 0; this.arm = null; this.msg = null; this.leaving = null;
    // (2026-12-10) a slot just chosen: the page was reloaded on it, so go straight on
    let go = false;
    try { go = sessionStorage.getItem('hyuugame.go') === '1'; sessionStorage.removeItem('hyuugame.go'); } catch (e) { /* none */ }
    if (go) this.start();
  },
  // into the game, on the save loaded now
  start() {
    Sfx.play('ui');
    // (v0.19.0) the very first time: the intro cutscene first (js/cutscene.js), then the street
    // (v0.20.0) and then the master's lessons in the Yard (js/lessons.js)
    if (!Bank.story.intro && !Bank.story.heroName && typeof Naming !== 'undefined') return void Naming.ask(() => this.start());          // (2026-12-13) a new save: his name first
    if (!Bank.story.intro) { Cutscene.play('intro', () => { Bank.story.intro = true; Bank.save(); if (Bank.story.tutorial) Town.open('street'); else Tutorial.start('basics', 'street'); }); return; }
    Town.open('street');
  },

  // ---------------------------------------------------------------- the menu and the slots
  rows() {
    if (typeof Slots === 'undefined') return [{ id: 'new', label: 'START' }, { id: 'options', label: 'OPTIONS' }];          // (a tool page without js/slots.js)
    const has = Slots.used(Slots.cur()), any = Slots.any();
    return (has ? [{ id: 'continue', label: 'CONTINUE' }] : []).concat([{ id: 'new', label: 'NEW GAME' }], any ? [{ id: 'load', label: 'LOAD GAME' }] : [], [{ id: 'options', label: 'OPTIONS' }]);
  },
  shown() { return App.wall - this.t0 > 1.3; },
  no(text) { this.msg = { text, t0: App.wall }; Sfx.play('uiBack'); },
  pick(id) {
    if (id === 'continue') return this.start();
    if (id === 'new') { if (typeof Slots === 'undefined' || !Slots.any()) return this.start(); Sfx.play('ui'); this.mode = 'new'; this.slot = this.firstEmpty(); this.arm = null; return; }
    if (id === 'load') { Sfx.play('ui'); this.mode = 'load'; this.slot = Slots.cur(); this.arm = null; return; }
    if (id === 'options') { Options.open = true; Sfx.play('ui'); }
  },
  firstEmpty() { for (let n = 1; n <= SLOT_N; n++) if (!Slots.used(n)) return n; return Slots.cur(); },
  // a slot chosen on the slot screen
  take(n) {
    const used = Slots.used(n);
    if (this.mode === 'load') {
      if (!used) return this.no('Nothing saved in this slot');
      if (n === Slots.cur()) return this.start();
      Sfx.play('ui'); return Slots.use(n, false);
    }
    // a new game over a save asks twice
    if (used && this.arm !== 'new' + n) { this.arm = 'new' + n; Sfx.play('uiMove'); return; }
    if (!used && n === Slots.cur()) return this.start();          // (the empty slot already loaded)
    Sfx.play('ui'); Slots.use(n, true);
  },
  del(n) {
    if (!Slots.used(n)) return;
    if (this.arm !== 'del' + n) { this.arm = 'del' + n; Sfx.play('uiMove'); return; }
    this.arm = null; Sfx.play('uiBack'); Slots.remove(n);
    if (!Slots.any()) { this.mode = 'menu'; this.sel = 0; }
  },
  back() { Sfx.play('uiBack'); this.mode = 'menu'; this.arm = null; this.sel = 0; },
  go() { this.key('Space'); },
  key(code) {
    if (code === 'KeyO' || code === 'KeyM' || this.leaving) return;
    if (!this.shown()) { if (App.wall - this.t0 > 0.4) this.t0 = App.wall - 1.3; return; }          // (a key skips the fade in)
    const act = ACT_KEYS.has(code) || code === 'Enter', up = code === 'ArrowUp' || code === 'KeyW', down = code === 'ArrowDown' || code === 'KeyS';
    if (this.mode === 'menu') {
      const R = this.rows();
      // (2026-12-12) the menu is a row now: Left and Right walk it, Up and Down still do
      const prev = up || code === 'ArrowLeft' || code === 'KeyA', next = down || code === 'ArrowRight' || code === 'KeyD';
      if (prev || next) { this.sel = (this.sel + (prev ? -1 : 1) + R.length) % R.length; Sfx.play('uiMove'); }
      else if (act) this.pick(R[clamp(this.sel, 0, R.length - 1)].id);
      return;
    }
    const left = code === 'ArrowLeft' || code === 'KeyA', right = code === 'ArrowRight' || code === 'KeyD';
    if (left || right) { this.slot = (this.slot - 1 + (left ? -1 : 1) + SLOT_N) % SLOT_N + 1; this.arm = null; Sfx.play('uiMove'); }
    else if (act) this.take(this.slot);
    else if (code === 'Delete') this.del(this.slot);
    else if (DODGE_KEYS.has(code) || code === 'Backspace') this.back();
  },
  // where things are on the screen
  // (plan 40) the menu's rows are tilted blades: where each is on screen is recorded as it is drawn (TK.rects)
  rowAt(x, y) { return TK.rowAt(x, y); },
  cardBox(n) { const w = 180, gap = 16, x0 = Math.round((AW - (w * SLOT_N + gap * (SLOT_N - 1))) / 2); return { x: x0 + (n - 1) * (w + gap), y: 84, w, h: 186 }; },
  delBox(n) { const C = this.cardBox(n); return { x: C.x + C.w - 62, y: C.y + C.h - 22, w: 52, h: 16 }; },
  inBox: (B, x, y) => x >= B.x && x < B.x + B.w && y >= B.y && y < B.y + B.h,
  hover(x, y) {
    if (!this.shown() || this.leaving) return;
    if (this.mode === 'menu') { const i = this.rowAt(x, y); if (i >= 0 && this.sel !== i) { this.sel = i; Sfx.play('uiMove'); } return; }
    for (let n = 1; n <= SLOT_N; n++) if (this.inBox(this.cardBox(n), x, y) && this.slot !== n) { this.slot = n; this.arm = null; Sfx.play('uiMove'); }
  },
  click(x, y, button) {
    if (this.leaving) return;
    if (!this.shown()) return this.key('Space');
    if (button === 2) { if (this.mode !== 'menu') this.back(); return; }
    if (this.mode === 'menu') { const i = this.rowAt(x, y), r = this.rows()[i]; if (r) { this.sel = i; this.pick(r.id); } return; }
    for (let n = 1; n <= SLOT_N; n++) {
      if (Slots.used(n) && this.inBox(this.delBox(n), x, y)) { this.slot = n; return this.del(n); }
      if (this.inBox(this.cardBox(n), x, y)) { if (this.slot !== n) this.arm = null; this.slot = n; return this.take(n); }
    }
  },
  // the mouse moved: what is under it lights
  track() {
    const m = App.mouse;
    if (m && (!this.mouse || m[0] !== this.mouse[0] || m[1] !== this.mouse[1])) { this.mouse = m.slice(); this.hover(m[0], m[1]); }
  },

  // ---------------------------------------------------------------- drawing
  draw(t) {
    const g = UI.g, q = t - this.t0;
    uiBox(0, 0, AW, AH, '#05040a');
    // the picture fades up, and the sky's light breathes slowly
    g.save(); g.globalAlpha = clamp(q / 1.2, 0, 1);
    uiPic('scene.title', 0, 0);
    g.globalAlpha = clamp(q / 1.2, 0, 1) * (0.06 + 0.04 * Math.sin(q * 0.9));
    uiBox(0, 0, AW, 150, '#ffb070');
    g.restore();
    // embers drifting up from the road (hashed, so they never flicker from frame to frame)
    for (let k = 0; k < 18; k++) {
      const life = 5 + hash2(k, 1, 3) * 4, f = ((q + hash2(k, 2, 3) * life) % life) / life;
      const x = Math.round(40 + hash2(k, 3, 3) * 560 + Math.sin(q * 0.8 + k) * 6), y = Math.round(AH - 30 - f * 230);
      if (q < 1 || f > 0.92) continue;
      uiPx(x, y, f < 0.5 ? HY.hot[1] : HY.hot[2]);
      if (k % 3 === 0) uiPx(x, y + 1, HY.hot[3]);
    }
    // (v0.23.1) the name, across the sky above the party, in the logo the user chose ("A · Crowned": engraved
    // gold capitals, a fine rule and an ember star; js/logo-data.js, made by tools/mklogo.py). It settles in as
    // the picture comes up, then breathes slowly. Its letters' top sits 12 pixels down, centred over the party.
    const nk = clamp((q - 0.9) / 0.7, 0, 1);
    if (nk > 0 && this.mode === 'menu') {
      const drop = Math.round((1 - uiEase(nk, 1)) * 6), L = PORTRAIT_ART['logo.title'];
      g.save(); g.globalAlpha = uiEase(nk, 1) * (0.93 + 0.07 * Math.sin(q * 1.3));
      if (L) uiPic('logo.title', 292 - Math.round(L[0] / 2), 12 - L[3] - drop);
      else uiText(GAME_NAME, 268, 55 - drop, { font: 'M', n: 4, color: '#ffd890', edge: 'line', align: 'center', track: 4, cut: true });
      g.restore();
    }
    // (2026-12-10) the menu; (plan 40) a command list of tilted blades cutting in from the right after the fade
    TK.start();
    if (this.mode === 'menu') {
      if (this.shown()) {
        this.track();
        const R = this.rows(), sel = clamp(this.sel, 0, R.length - 1), id = R[sel].id, at = TitleKit.row(R, sel, UIK.t - TK.selT('title.sel', sel), q - 1.3);
        // what Continue goes on to
        const I = id === 'continue' ? Slots.info(Slots.cur()) : null;
        if (I) {
          const s = I.where + '  ·  ' + I.name + ', level ' + I.hero, w = uiTextW(s) + 30, x = at.x + 4, y = at.y - 20, k = ease(q - 1.5, 0.25);
          g.save(); g.globalAlpha = k; slab(g, x + 3, y + 3, w, 16, 6, '#05040a'); slab(g, x, y, w, 16, 6, '#191213'); g.fillStyle = HY.hot[3]; g.fillRect(x + 6, y + 4, 2, 8);
          uiText(s, x + 16, y + 11, { color: HY.gold }); g.restore();
        }
        const say = { continue: 'Go on from where you stopped.', new: 'Start a new game.', load: 'Play from another save slot.', options: 'Sound, timing, keys and how the game looks.', start: 'Start the game.' }[id];
        if (q - 1.3 > 0.2) TK.foot(say, [['ARROWS', 'choose'], ['SPACE', id === 'options' ? 'open' : 'go'], ['ESC', 'options']]);
        TK.sparks();
      }
    } else this.drawSlots();
    if (this.msg && App.wall - this.msg.t0 < 1.6) TK.msg(this.msg.text, App.wall - this.msg.t0);
    TK.version();
    // leaving for another slot: down to black before the page reloads
    if (this.leaving) { g.save(); g.globalAlpha = clamp((App.wall - this.leaving) / 0.3, 0, 1); uiBox(0, 0, AW, AH, '#05040a'); g.restore(); }
  },
  // (2026-12-10) the slot screen: three cards over the darkened picture
  drawSlots() {
    const g = UI.g, m = App.mouse, open = UIA.since('title.mode', this.mode), selT = TK.selT('title.slot', this.slot + ':' + this.mode);
    this.track();
    g.save(); g.globalAlpha = 0.72; uiBox(0, 0, AW, AH, '#05040a'); g.restore();
    backdrop(1, this.mode === 'new' ? 'NEW GAME' : 'LOAD GAME', open, 240, { clear: true, foot: false, wordN: 7 });
    for (let n = 1; n <= SLOT_N; n++) {
      const C = this.cardBox(n), on = n === this.slot, I = Slots.info(n), inK = back(open - 0.05 - n * 0.06, 0.3), lift = on ? Math.round(6 * back(UIK.t - selT, 0.22)) : 0;
      const x = C.x + Math.round((1 - inK) * 300), y = C.y - lift, hh = 26;
      if (inK <= 0) continue;
      // the card: a leaning coal slab; the chosen one steel along its top, a hot line under it
      slab(g, x + 6, y + 6, C.w, C.h, 12, on ? HY.hot[4] : '#05040a');
      slab(g, x, y, C.w, C.h, 12, on ? '#221819' : '#151011');
      const hl = 12 * hh / C.h, hx = x + 12 - hl;          // (the header leans with the card)
      if (on) blade(g, hx, y, C.w, hh, hl, 0, steel); else { slab(g, hx, y, C.w, hh, hl, '#1e1617'); g.fillStyle = HY.hot[3]; g.fillRect(x + 18, y + 6, 2, hh - 12); }
      txt(g, 'SLOT ' + n, x + 26, y + 7, 1, on ? HY.hot[0] : HY.dim, { outline: on ? HY.hot[4] : INK });
      if (n === Slots.cur() && I) uiText('last played', x + C.w - 12, y + 17, { color: on ? HY.cream : HY.faint, align: 'right' });
      if (!I) {
        txt(g, 'EMPTY', x + C.w / 2 + 6, y + 82, 2, on ? CREAM : HY.faint, { align: 'center', outline: INK });
        if (this.mode === 'new' && on) uiText('Space: start here', x + C.w / 2 + 4, y + 118, { color: HY.dim, align: 'center' });
        continue;
      }
      // the faces of everyone who has joined
      const k = Math.min(I.party.length, 5), fw = Math.min(33, Math.floor((C.w - 30) / k));
      I.party.slice(0, 5).forEach((who, i) => uiPortrait(who, 'neutral', x + 18 + i * fw, y + 34, 32, { alpha: on ? 1 : 0.7 }));
      let ty = y + 84;
      uiText(I.where, x + 14, ty, { color: on ? '#ffffff' : HY.cream }); ty += 13;
      uiText(I.name + ', level ' + I.hero, x + 14, ty, { color: HY.body }); ty += 12;
      uiText(I.runs + (I.runs === 1 ? ' run' : ' runs') + '  ·  ' + I.embers + ' embers', x + 14, ty, { color: HY.body }); ty += 12;
      uiText(Slots.ago(I.at), x + 14, ty, { color: HY.dim });
      const armed = this.arm === 'new' + n ? 'Press again to erase it and start over' : this.arm === 'del' + n ? 'Press again to erase it' : null;
      if (armed) uiWrap(armed, x + 12, y + C.h - 34, C.w - 80, { color: '#ff9a6a' });
      // Delete, a small button at the card's foot
      const D = this.delBox(n), dOn = (m && this.inBox(D, m[0], m[1] + lift)) || this.arm === 'del' + n, dx = D.x + (x - C.x), dy = D.y - lift;
      slab(g, dx, dy, D.w, D.h, 4, dOn ? '#5a1a12' : '#241a1c');
      if (dOn) { g.fillStyle = '#ff9a6a'; g.fillRect(dx + 2, dy + D.h - 1, D.w - 6, 1); }
      uiText('DELETE', dx + D.w / 2 + 2, dy + 11, { color: dOn ? '#ffd0b0' : HY.dim, align: 'center' });
    }
    titleSlab(this.mode === 'new' ? 'NEW GAME' : 'LOAD GAME', open, { n: 3 });
    TK.foot(this.mode === 'new' ? 'Choose a slot for the new game.' : 'Choose a save to play.', [['ARROWS', 'choose']].concat(this.mode === 'new' || Slots.info(this.slot) ? [['SPACE', this.mode === 'new' ? 'start' : 'load']] : [], Slots.info(this.slot) ? [['DEL', 'delete']] : [], [['SHIFT', 'back'], ['ESC', 'options']]));          // (polish: an empty slot has nothing to load or delete)
    coverOpen(open, 1);
  },
};
