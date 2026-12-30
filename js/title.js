'use strict';
// The active slot owns the company around the fire. Only starting a game
// (including a slot change) enters the town, a saved run or the intro.

const Title = {
  mode: 'menu', sel: 0, slot: 1, arm: null, msg: null, leaving: null, mouse: null,
  seen: false, seenKey: 'hyuugame.titleSeen',
  open() {
    this.panel = null; this.restore = null;
    App.screen = 'title'; this.mode = 'menu'; this.sel = 0; this.arm = null; this.msg = null; this.leaving = null;
    // (2026-12-10) a slot just chosen: the page was reloaded on it, so go straight on
    let go = false;
    try { go = sessionStorage.getItem('hyuugame.go') === '1'; sessionStorage.removeItem('hyuugame.go'); } catch (e) { /* none */ }
    this.elapsed = 0; this.freeAt = null; this.requested = App.uiT;
    this.waiting = false; this.unlocked = false; this.mouse = null;
    // One viewing across all slots, without creating a save for a new player.
    try { this.seen ||= localStorage.getItem(this.seenKey) === '1'; } catch (e) { /* session only */ }
    if (go) {
      this.start();
      if (App.screen !== 'title') return;
      this.settle();          // the new slot's naming box is already open
    }
    this.refreshSlots();
    TitleCamp.open(this.saves);
  },
  // into the game, on the save loaded now
  start() {
    Sfx.play('ui');
    // (v0.19.0) the very first time: the intro cutscene first (js/cutscene.js), then the street
    // (v0.20.0) and then the master's lessons in the Yard (js/lessons.js)
    if (!Bank.story.intro && !Bank.story.heroName && typeof Naming !== 'undefined') return void Naming.ask(() => this.start());          // (2026-12-13) a new save: his name first
    if (!Bank.story.intro) {
      Cutscene.play('intro', () => {
        Bank.story.intro = true;
        if (!Bank.story.tutorial) Bank.story.firstLessonPending = true;
        Bank.save();
        if (Bank.story.tutorial) Town.open('street'); else Tutorial.start('basics', 'street');
      });
      return;
    }
    if (Bank.story.firstLessonPending && !Bank.story.tutorial) return Tutorial.start('basics', 'street');
    Town.open('street');
  },

  // ---------------------------------------------------------------- the menu and the slots
  // Read the slots when the title opens or a slot is erased. A suspended run
  // can make its save quite large, so avoid parsing it on every frame.
  refreshSlots() {
    this.saves = typeof Slots === 'undefined' ? [] : Array.from({ length: SLOT_N }, (_, i) => Slots.info(i + 1));
    this.fileStates = this.saves.map((_, i) => Slots.snapshot(i + 1));
    this.save = this.saves.length ? this.saves[Slots.cur() - 1] : null;
    this.commands = [];
    if (this.save) this.commands.push({ id: 'continue', label: 'CONTINUE' });
    this.commands.push({ id: 'new', label: typeof Slots === 'undefined' ? 'START' : 'NEW GAME' });
    if (this.saves.some(Boolean)) this.commands.push({ id: 'load', label: 'LOAD GAME' });
    else if (typeof SlotBackup !== 'undefined') this.commands.push({ id: 'load', label: 'IMPORT SAVE' });
    this.commands.push({ id: 'options', label: 'OPTIONS' });
  },
  rows() { return this.commands; },
  shown() { return this.elapsed >= (this.seen ? TitleCamp.MENU : TitleCamp.SETTLED); },
  skip() {
    if (this.seen) this.settle();
  },
  settle() {
    this.waiting = false;
    this.elapsed = TitleCamp.SETTLED;
    this.freeAt = App.uiT - this.elapsed;
  },
  // The opening keystroke lights the spark. The right hand opens bars
  // three and four, with a slight timing variation on each performance.
  pianoTime(player, seconds) {
    const { HIT, FLARE } = TitleCamp;
    const first = player.C.ev.find(e => e.inst === 'grandf');
    const start = first ? first.t * player.sx + (first.o.late || 0) : HIT;
    if (seconds <= start) {
      const opening = player.C.ev.find(e => e.inst === 'grand');
      const strike = opening ? opening.t * player.sx + (opening.o.late || 0) : 0;
      return seconds <= strike ? 0 : (seconds - strike) * HIT / (start - strike);
    }
    const fourthBar = player.C.halves[6];
    const next = player.C.ev.find(e => e.inst === 'grandf' && e.t >= fourthBar - 1e-6);
    const end = next ? next.t * player.sx + (next.o.late || 0) : start + FLARE - HIT;
    if (seconds < end) return lerp(HIT, FLARE, (seconds - start) / (end - start));
    return FLARE + (seconds - end);
  },
  time() {
    if (!uiMotion() && this.seen) { this.settle(); return this.elapsed; }
    if (this.freeAt != null) return this.elapsed = App.uiT - this.freeAt;
    const ac = Sfx.ac, player = Score.cur;
    const audible = Settings.music && Settings.musicVol > 0 && ac && !Score.failed;
    if (audible && this.elapsed === 0 && ac.state === 'suspended' && !this.unlocked) {
      this.waiting = true;
      return 0;
    }
    this.waiting = false;
    if (audible && ac.state === 'running' && player?.id === 'opening' && !player.looped) {
      this.elapsed = this.pianoTime(player, Math.max(0, ac.currentTime - player.base));
      if (this.elapsed < TitleCamp.SETTLED) return this.elapsed;
    } else if (audible && !this.elapsed && App.uiT - this.requested < 3) {
      return 0;          // piano samples still loading
    }
    this.freeAt = App.uiT - this.elapsed;
    return this.elapsed;
  },
  no(text) { this.msg = { text, t0: App.wall }; Sfx.play('uiBack'); },
  pick(id) {
    if (id === 'continue') return this.start();
    if (id === 'new' && (typeof Slots === 'undefined' || !Slots.any())) return this.start();
    if (id === 'new' || id === 'load') {
      Sfx.play('ui');
      this.refreshSlots();
      this.mode = id; this.arm = null; this.msg = null;
      const saves = this.saves;
      const empty = saves.indexOf(null);
      this.slot = id === 'new' && empty !== -1 ? empty + 1 : Slots.cur();
      this.panel = { id, saves, cur: Slots.cur(), from: this.progress(), at: App.uiT };
      return;
    }
    if (id === 'options') { Options.open = true; Sfx.play('ui'); }
  },
  progress() {
    if (!this.panel) return 0;
    const to = this.mode === 'menu' ? 0 : 1;
    if (!uiMotion()) return to;
    const { at, from } = this.panel;
    return lerp(from, to, smooth((App.uiT - at) / (to ? 0.52 : 0.38)));
  },
  fileChanged(n) {
    if (Slots.matches(this.fileStates[n - 1])) return false;
    this.arm = this.restore = null;
    this.refreshSlots(); this.panel.saves = this.saves;
    this.no('Slot changed. Saves refreshed.');
    return true;
  },
  // a slot chosen on the slot screen
  take(n) {
    if (this.fileChanged(n)) return;
    if (this.arm === 'del' + n) { this.arm = null; return; }
    const used = Slots.used(n);
    if (this.mode === 'load') {
      if (!used) return SlotBackup.choose(this);
      if (n === Slots.cur()) return this.start();
      Sfx.play('ui'); return Slots.use(n, false);
    }
    // a new game over a save asks twice
    if (used && this.arm !== 'new' + n) { this.arm = 'new' + n; Sfx.play('uiMove'); return; }
    if (!used && n === Slots.cur()) return this.start();          // (the empty slot already loaded)
    this.arm = null; Sfx.play('ui'); Slots.use(n, true, this.fileStates[n - 1]);
  },
  del(n) {
    if (this.fileChanged(n) || !Slots.used(n)) return;
    if (this.arm !== 'del' + n) { this.arm = 'del' + n; Sfx.play('uiMove'); return; }
    this.arm = null; Sfx.play('uiBack'); Slots.remove(n, this.fileStates[n - 1]);
    this.refreshSlots();
    this.panel.saves = this.saves;
    if (!this.saves.some(Boolean)) { this.panel = null; this.mode = 'menu'; this.sel = 0; }
  },
  back() {
    Sfx.play('uiBack'); this.msg = null;
    if (this.restore) { this.restore = null; return; }
    if (this.arm) { this.arm = null; return; }
    this.panel.from = this.progress(); this.panel.at = App.uiT;
    this.mode = 'menu';
    this.sel = Math.max(0, this.rows().findIndex(r => r.id === this.panel.id));
  },
  focusSlot(n) {
    if (this.restore || n === this.slot) return;
    this.slot = n; this.arm = null; this.msg = null;
    Sfx.play('slotChime');
  },
  go() { this.key('Space'); },
  key(code) {
    if (code === 'KeyO' || code === 'KeyM' || this.leaving) return;
    if (!this.shown()) {
      if (this.waiting) {
        this.unlocked = true; this.waiting = false; this.requested = App.uiT;
      } else this.skip();
      return;
    }
    const act = ACT_KEYS.has(code) || code === 'Enter', up = code === 'ArrowUp' || code === 'KeyW', down = code === 'ArrowDown' || code === 'KeyS';
    if (this.mode === 'menu') {
      const R = this.rows();
      // (2026-12-12) the menu is a row now: Left and Right walk it, Up and Down still do
      const prev = up || code === 'ArrowLeft' || code === 'KeyA', next = down || code === 'ArrowRight' || code === 'KeyD';
      if (prev || next) { this.sel = (this.sel + (prev ? -1 : 1) + R.length) % R.length; Sfx.play('uiMove'); }
      else if (act) this.pick(R[clamp(this.sel, 0, R.length - 1)].id);
      return;
    }
    const left = up || code === 'ArrowLeft' || code === 'KeyA', right = down || code === 'ArrowRight' || code === 'KeyD';
    if (this.restore) {
      if (act) SlotBackup.confirm(this);
      else if (DODGE_KEYS.has(code) || code === 'Backspace') this.back();
      return;
    }
    if (this.mode === 'load' && !this.arm && (code === 'KeyQ' || code === 'KeyE')) {
      if (!this.fileChanged(this.slot)) {
        if (code === 'KeyE') SlotBackup.choose(this);
        else SlotBackup.download(this);
      }
      return;
    }
    if (left || right) this.focusSlot((this.slot - 1 + (left ? -1 : 1) + SLOT_N) % SLOT_N + 1);
    else if (act) this.take(this.slot);
    else if (code === 'Delete') this.del(this.slot);
    else if (DODGE_KEYS.has(code) || code === 'Backspace') this.back();
  },
  // where things are on the screen
  rowAt(x, y) { return TK.rowAt(x, y); },
  cardBox(n) { return { x: 22 + Math.round(112 * (this.progress() - 1)), y: 56 + (n - 1) * 85, w: 230, h: 76 }; },
  inBox: (B, x, y) => x >= B.x && x < B.x + B.w && y >= B.y && y < B.y + B.h,
  hover(x, y) {
    if (!this.shown() || this.leaving) return;
    if (this.panel && (this.mode === 'menu' || this.progress() < 0.55)) return;
    if (this.mode === 'menu') { const i = this.rowAt(x, y); if (i >= 0 && this.sel !== i) { this.sel = i; Sfx.play('uiMove'); } return; }
    for (let n = 1; n <= SLOT_N; n++) if (this.inBox(this.cardBox(n), x, y)) this.focusSlot(n);
  },
  click(x, y, button) {
    if (this.leaving) return;
    if (!this.shown()) return this.key('Space');
    if (button === 2) { if (this.mode !== 'menu') this.back(); return; }
    if (this.restore) return;
    if (this.panel && (this.mode === 'menu' || this.progress() < 0.55)) return;
    if (this.mode === 'menu') { const i = this.rowAt(x, y), r = this.rows()[i]; if (r) { this.sel = i; this.pick(r.id); } return; }
    for (let n = 1; n <= SLOT_N; n++) {
      if (this.inBox(this.cardBox(n), x, y)) { this.focusSlot(n); return this.take(n); }
    }
  },
  // the mouse moved: what is under it lights
  track() {
    const m = App.mouse;
    if (m && (!this.mouse || m[0] !== this.mouse[0] || m[1] !== this.mouse[1])) { this.mouse = m.slice(); this.hover(m[0], m[1]); }
  },

  // ---------------------------------------------------------------- drawing
  draw() {
    const g = UI.g, q = this.time();
    TK.start();
    if (!q) {
      TitleCamp.waiting(g, App.uiT, this.waiting);
    } else {
      const menu = this.mode === 'menu', p = this.progress();
      const live = TK.live() && (typeof Naming === 'undefined' || !Naming.open);
      if (this.panel) {
        if (!menu && live && p > 0.55) this.track();
        TitleCamp.preview(menu ? undefined : this.panel.saves[this.slot - 1]?.party || ['hero'], q);
        if (menu && !p) this.panel = null;
      }
      g.save();
      g.translate(Math.round(112 * p), 0);
      TitleCamp.draw(g, q, menu);
      if (q >= TitleCamp.MENU) {
        const rows = this.rows();
        this.sel = clamp(this.sel, 0, rows.length - 1);
        TitleCamp.menu(g, q, rows, this.sel, this.save, 1 - smooth(p * 2.8));
        if (menu && !p && live) this.track();
        if (q >= TitleCamp.SETTLED && !this.seen && !Options.open && (typeof Naming === 'undefined' || !Naming.open)) {
          this.seen = true;
          try { if (Store.canWrite) localStorage.setItem(this.seenKey, '1'); } catch (e) { /* session only */ }
        }
      }
      g.restore();
      if (p) TitleSlots.draw(g, this, p, q);
    }
    if (this.leaving) { g.save(); g.globalAlpha = clamp((App.wall - this.leaving) / 0.3, 0, 1); uiBox(0, 0, AW, AH, '#05040a'); g.restore(); }
  },
};

// Save selection shares the title's live clearing. Only the left side of the
// picture falls into shadow, leaving room for the selected company on the right.
const TitleSlots = {
  rule(g, x, y, w, color) {
    const line = g.createLinearGradient(x, y, x + w, y);
    line.addColorStop(0, 'transparent'); line.addColorStop(0.5, color); line.addColorStop(1, 'transparent');
    g.fillStyle = line; g.fillRect(x, y, w, 1);
  },
  diamond(x, y, color) {
    for (let j = -2; j <= 2; j++) uiBox(x - 2 + Math.abs(j), y + j, 5 - 2 * Math.abs(j), 1, color);
    uiBox(x, y, 1, 1, '#ffe2a2');
  },
  // Four clipped corners and a fine gilt edge on the illuminated side.
  frame(g, x, y, w, h, on) {
    const panel = g.createLinearGradient(x, y, x + w, y + h);
    panel.addColorStop(0, on ? '#49202a' : '#171626');
    panel.addColorStop(0.45, on ? '#261821' : '#11111e');
    panel.addColorStop(1, on ? '#19131f' : '#0c0c18');
    const cut = (d, color) => {
      const r = 6 - d;
      g.fillStyle = color; g.fillRect(x + d, y + 6, w - d * 2, h - 12);
      for (let i = 0; i < r; i++) {
        g.fillRect(x + 6 - i, y + d + i, w - 12 + 2 * i, 1);
        g.fillRect(x + 6 - i, y + h - 1 - d - i, w - 12 + 2 * i, 1);
      }
    };
    cut(0, on ? '#d38a48' : '#494054'); cut(1, panel);
    this.rule(g, x + 4, y, w - 8, on ? '#fff2ac' : '#796077');
    if (on) {
      this.rule(g, x + 4, y + h - 1, w - 8, '#ffcb76');
      TitleCamp.halo(g, x + 23, y + 30, 38, 44, '#ef601b37');
      for (const sx of [x + 7, x + w - 8]) for (const sy of [y + 6, y + h - 7]) {
        uiBox(sx, sy, 2, 1, '#df9e64');
      }
    }
  },
  card(g, title, n, t) {
    const { x, y, w, h } = title.cardBox(n);
    const info = title.panel.saves[n - 1], on = n === title.slot;
    const gold = on ? '#ffcf84' : '#b09d97', text = on ? '#fff4d2' : '#d1c9c6';
    const small = on ? '#e8c7a8' : '#afa4b0', cx = x + 22, left = x + 48;
    this.frame(g, x, y, w, h, on);
    if (!on && n !== title.panel.cur) this.diamond(cx, y + 23, '#796076');
    uiText('0' + n, cx, y + 46, { align: 'center', font: 'M', color: gold });
    uiBox(cx - 7, y + 55, 15, 1, on ? '#b86636' : '#594458');
    uiBox(x + 41, y + 10, 1, h - 20, on ? '#794332' : '#362e43');
    if (!info) {
      uiText('EMPTY', left + 6, y + 42, { font: 'M', track: 2, color: gold });
      // A little unlit camp, with one coal when the slot is in focus.
      const px = x + w - 44, py = y + 42;
      const wood = on ? '#ae7456' : '#635366';
      for (let i = -7; i <= 7; i++) {
        uiBox(px + i, py + Math.round(i / 3), 1, 2, wood);
        uiBox(px + i, py - Math.round(i / 3), 1, 2, wood);
      }
      this.rule(g, px - 28, py + 5, 56, wood);
      if (on) TitleCamp.spark(g, px, py - 6, t);
      else for (const [a, b] of [[-2, -5], [2, -9], [0, -14]]) uiBox(px + a, py + b, 2, 2, wood);
      return;
    }
    uiText(info.name, left, y + 18, { font: 'M', track: 1, color: text });
    uiText('LV. ' + info.hero, x + w - 12, y + 17, { color: gold, align: 'right', track: 1 });
    uiText(info.where, left, y + 31, { color: small });
    if (n === title.panel.cur) {
      // A long area name needs the whole line. Keep the current-save mark in the slot gutter.
      if (uiTextW(info.where) + uiTextW('Last played') + 8 <= x + w - 12 - left)
        uiText('Last played', x + w - 12, y + 31, { color: gold, align: 'right' });
      else uiText('LAST', cx, y + 29, { color: gold, align: 'center' });
    }
    g.save(); g.globalAlpha *= on ? 1 : 0.71;
    info.party.slice(0, 5).forEach((who, i) => uiPortrait(who, 'neutral', left + 35 * i, y + 37, 32));
    g.restore();
  },
  details(g, title) {
    const n = title.slot, info = title.panel.saves[n - 1], fresh = title.panel.id === 'new';
    if (title.restore) { SlotBackup.preview(g, title); return; }
    const erase = title.arm === 'del' + n, replace = title.arm === 'new' + n;
    const warn = erase || replace;
    const center = 432;
    let headline, sub;
    if (warn) {
      headline = (erase ? 'Delete ' : 'Overwrite ') + info.name + ' in slot ' + n + '?';
      sub = 'This will permanently erase this save.';
    } else if (!info) {
      headline = fresh ? 'Start a new game' : 'Empty slot';
      sub = fresh ? 'Slot ' + n : 'Import a backup into slot ' + n + '.';
    } else {
      headline = info.runs + (info.runs === 1 ? ' run' : ' runs') + '   ·   ' + info.embers + (info.embers === 1 ? ' ember' : ' embers');
      sub = Slots.ago(info.at);
    }
    this.rule(g, center - 111, 266, 222, warn ? '#ff6e49' : '#c9894e');
    this.diamond(center, 266, warn ? '#f14028' : '#d68745');
    uiText(headline, center, 286, { font: 'M', color: warn ? '#ff976a' : '#ffe2a8', align: 'center' });
    const denied = title.msg && App.wall - title.msg.t0 < 1.6;
    uiText(denied ? title.msg.text : sub, center, 302, { color: warn || denied ? '#ffd4ba' : '#cabcc0', align: 'center' });
    if (title.mode !== 'menu') this.controls(g, title, info, fresh, erase, replace);
  },
  controls(g, title, info, fresh, erase, replace) {
    const keys = [['ARROWS', 'Choose']];
    if (erase) keys.push(['DEL', 'Confirm delete']);
    else if (replace) keys.push(['SPACE', 'Confirm overwrite']);
    else {
      if (fresh || info) keys.push(['SPACE', fresh ? (info ? 'Overwrite' : 'Start') : 'Load']);
      if (!fresh) {
        if (info) keys.push(['Q', 'Export'], ['E', 'Import']);
        else keys.push(['SPACE', 'Import']);
      }
      if (info) keys.push(['DEL', 'Delete']);
    }
    keys.push(['SHIFT', title.arm ? 'Cancel' : 'Back'], ['ESC', 'Options']);
    const parts = keys.map(([key, label]) => {
      const name = shownKey(key);
      const kw = uiTextW(name) + 10;
      return { name, label, kw, code: key === 'DEL' ? 'Delete' : uiKeyCode(key), w: kw + 6 + uiTextW(label) };
    });
    const gap = Math.max(5, Math.min(21, Math.floor((AW - 20 - parts.reduce((a, b) => a + b.w, 0)) / (parts.length - 1))));
    let x = Math.round((AW - parts.reduce((a, b) => a + b.w, 0) - gap * (parts.length - 1)) / 2);
    for (const { name, label, kw, code, w } of parts) {
      const hit = { x: x - 3, y: 326, w: w + 6, h: 22, code };
      const over = code && App.mouse && title.inBox(hit, ...App.mouse);
      if (code && TK.live()) UI.keyHits.push(hit);
      const c = over ? '#fff3c8' : code === 'Delete' || (code === 'Space' && replace) ? '#e59579' : '#e6c498';
      uiBox(x, 330, kw, 14, over ? '#523024' : '#191524');
      uiBox(x, 330, kw, 1, over ? '#fcc771' : '#695262');
      uiBox(x, 343, kw, 1, '#483341');
      uiText(name, x + 5, 340, { color: c });
      uiText(label, x + kw + 6, 340, { color: over ? c : '#d4c7c6' });
      x += w + gap;
    }
  },
  draw(g, title, p, t) {
    const still = !uiMotion();
    const pan = Math.round(112 * p);
    const shade = g.createLinearGradient(0, 0, 352, 0);
    shade.addColorStop(pan / 352, '#050510');
    shade.addColorStop((pan + 102) / 352, 'rgba(9,9,23,' + 0.97 * p + ')');
    shade.addColorStop((pan + 240) / 352, '#09091700');
    g.save(); g.fillStyle = shade; g.fillRect(0, 0, 352, AH);
    g.globalAlpha = p;
    this.rule(g, 6, 317, AW - 12, '#74505a');
    const cx = 137 + pan - 112;
    g.globalAlpha = smooth((p - 0.15) / 0.85);
    uiText(title.panel.id === 'new' ? 'NEW GAME' : 'LOAD GAME', cx, 36, { font: 'M', color: '#ffe4af', align: 'center', track: 3 });
    for (const sign of [-1, 1]) {
      const x = cx + sign * 83;
      this.rule(g, x - 28, 31, 56, '#c78450'); this.diamond(x, 31, '#df884a');
    }
    for (let n = 1; n <= SLOT_N; n++) {
      g.globalAlpha = smooth((p - 0.12 * n) / 0.64);
      this.card(g, title, n, still ? 0 : t);
    }
    const box = title.cardBox(title.slot), target = box.y + 23;
    let cursor = title.panel.cursor;
    if (cursor?.to !== target) cursor = title.panel.cursor = { from: cursor?.y ?? target, to: target, at: t };
    cursor.y = still ? target : lerp(cursor.from, target, smooth((t - cursor.at) / 0.18));
    g.globalAlpha = smooth((p - 0.12 * title.slot) / 0.64);
    TitleCamp.spark(g, box.x + 22, cursor.y, still ? 0 : t);
    g.globalAlpha = smooth((p - 0.48) / 0.52);
    if (g.globalAlpha > 0) this.details(g, title);
    g.restore();
  },
};
