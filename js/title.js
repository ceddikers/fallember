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
      if (up || down) { this.sel = (this.sel + (up ? -1 : 1) + R.length) % R.length; Sfx.play('uiMove'); }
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
  rowBox(i) { return { x: AW - 182, y: AH - 46 - (this.rows().length - 1 - i) * 30, w: 190, h: 24 }; },
  cardBox(n) { const w = 176, gap = 14, x0 = Math.round((AW - (w * SLOT_N + gap * (SLOT_N - 1))) / 2); return { x: x0 + (n - 1) * (w + gap), y: 96, w, h: 170 }; },
  delBox(n) { const C = this.cardBox(n); return { x: C.x + C.w - 52, y: C.y + C.h - 20, w: 44, h: 14 }; },
  inBox: (B, x, y) => x >= B.x && x < B.x + B.w && y >= B.y && y < B.y + B.h,
  hover(x, y) {
    if (!this.shown() || this.leaving) return;
    if (this.mode === 'menu') { this.rows().forEach((r, i) => { if (this.inBox(this.rowBox(i), x, y) && this.sel !== i) { this.sel = i; Sfx.play('uiMove'); } }); return; }
    for (let n = 1; n <= SLOT_N; n++) if (this.inBox(this.cardBox(n), x, y) && this.slot !== n) { this.slot = n; this.arm = null; Sfx.play('uiMove'); }
  },
  click(x, y, button) {
    if (this.leaving) return;
    if (!this.shown()) return this.key('Space');
    if (button === 2) { if (this.mode !== 'menu') this.back(); return; }
    if (this.mode === 'menu') { this.rows().forEach((r, i) => { if (this.inBox(this.rowBox(i), x, y)) { this.sel = i; this.pick(r.id); } }); return; }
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
    // (2026-12-10) the menu: slabs cut in from the right after the fade, one after another
    if (this.mode === 'menu') {
      if (this.shown()) this.track();
      this.rows().forEach((r, i) => {
        const s = clamp((q - 1.3 - i * 0.07) / 0.25, 0, 1); if (s <= 0) return;
        const B = this.rowBox(i), on = i === this.sel, x = B.x + Math.round((1 - uiEase(s, 1)) * B.w) + (on ? -8 : 0);
        uiCut(x, B.y, B.w + 30, B.h, { cut: 'left', lean: 10, fade: 4, embers: on ? 3 : 0 });
        if (on) uiBox(x + 13, B.y + 5, 2, B.h - 10, HY.hot[1]);
        g.save(); g.globalAlpha = on ? 0.85 + 0.15 * Math.sin(q * 3) : 0.7;
        uiText(r.label, x + 24, B.y + 16, { color: on ? '#ffffff' : HY.cream, track: 2 });
        g.restore();
      });
      // what Continue goes on to
      const I = this.rows()[this.sel] && this.rows()[this.sel].id === 'continue' && this.shown() ? Slots.info(Slots.cur()) : null;
      if (I) uiText(I.where + '  ·  Hero level ' + I.hero, AW - 12, this.rowBox(0).y - 8, { color: HY.gold, edge: 'line', align: 'right' });
    } else this.drawSlots();
    if (this.msg && App.wall - this.msg.t0 < 1.6) uiText(this.msg.text, AW / 2, AH - 24, { color: '#ff9a6a', edge: 'line', align: 'center' });
    uiText(VERSION, 6, AH - 6, { color: HY.faint, edge: 'line' });
    // leaving for another slot: down to black before the page reloads
    if (this.leaving) { g.save(); g.globalAlpha = clamp((App.wall - this.leaving) / 0.3, 0, 1); uiBox(0, 0, AW, AH, '#05040a'); g.restore(); }
  },
  // (2026-12-10) the slot screen: three cards over the darkened picture
  drawSlots() {
    const g = UI.g, m = App.mouse;
    this.track();
    g.save(); g.globalAlpha = 0.66; uiBox(0, 0, AW, AH, '#05040a'); g.restore();
    uiText(this.mode === 'new' ? 'NEW GAME' : 'LOAD GAME', AW / 2, 62, { font: 'M', n: 2, color: '#ffd890', edge: 'line', align: 'center', track: 2 });
    uiText(this.mode === 'new' ? 'Choose a slot for the new game' : 'Choose a save', AW / 2, 80, { color: HY.dim, edge: 'line', align: 'center' });
    for (let n = 1; n <= SLOT_N; n++) {
      const C = this.cardBox(n), on = n === this.slot, I = Slots.info(n), lift = on ? -4 : 0, y = C.y + lift;
      uiBox(C.x - 1, y - 1, C.w + 2, C.h + 2, on ? HY.hot[2] : '#0a0607');
      uiBox(C.x, y, C.w, C.h, on ? '#2a1d1c' : '#17110f');
      uiBox(C.x, y, C.w, 1, on ? HY.hot[1] : HY.hot[4]);
      uiText('SLOT ' + n, C.x + 10, y + 16, { color: on ? HY.hot[2] : HY.dim, track: 2 });
      if (n === Slots.cur() && I) uiText('last played', C.x + C.w - 10, y + 16, { color: HY.faint, align: 'right' });
      if (!I) {
        uiText('Empty', C.x + C.w / 2, y + 88, { font: 'M', color: on ? HY.cream : HY.faint, align: 'center' });
        if (this.mode === 'new' && on) uiText('Space: start here', C.x + C.w / 2, y + 106, { color: HY.dim, align: 'center' });
        continue;
      }
      // the faces of everyone who has joined
      const k = Math.min(I.party.length, 5), fw = Math.min(33, Math.floor((C.w - 20) / k));
      I.party.slice(0, 5).forEach((who, i) => uiPortrait(who, 'neutral', C.x + 10 + i * fw, y + 26, 32, { alpha: on ? 1 : 0.75 }));
      let ty = y + 76;
      uiText(I.where, C.x + 10, ty, { color: on ? '#ffffff' : HY.cream }); ty += 13;
      uiText('Hero level ' + I.hero, C.x + 10, ty, { color: HY.body }); ty += 12;
      uiText(I.runs + (I.runs === 1 ? ' run' : ' runs') + '  ·  ' + I.embers + ' embers', C.x + 10, ty, { color: HY.body }); ty += 12;
      uiText(Slots.ago(I.at), C.x + 10, ty, { color: HY.dim });
      const armed = this.arm === 'new' + n ? 'Press again to erase it and start over' : this.arm === 'del' + n ? 'Press again to erase it' : null;
      if (armed) uiWrap(armed, C.x + 10, y + C.h - 22, C.w - 64, { color: '#ff9a6a' });
      const D = this.delBox(n), dOn = m && this.inBox(D, m[0], m[1] - lift);
      uiText('Delete', D.x + D.w, D.y + 10 + lift, { color: dOn || this.arm === 'del' + n ? '#ff9a6a' : HY.faint, align: 'right' });
    }
    uiKeys([['ARROWS', 'choose'], ['SPACE', this.mode === 'new' ? 'start' : 'load'], ['DEL', 'delete'], ['SHIFT', 'back'], ['ESC', 'options']], AW / 2, AH - 6);
  },
};
