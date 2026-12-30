'use strict';
// (2026-12-13) The party's names, the user's: "Ash is good, Sophie, Simon, Tess, Celestia", and "maybe the MC can be given a
// name by the player?". The hero is named at the start of a new save (Ash, unless another is typed) and can be renamed in
// Options. His name is kept as Bank.story.heroName = { n } (an object: Bank.load turns a plain string into true).
//
// In the game's text the hero is written {hero}, and nameIn puts his name in: uiText, uiTextW, uiWrapLines, uiTextTint and
// bigText all do it. Lines that type out letter by letter go through nameLine first, so their length is right. The others'
// names never change, so they are written out as they are.
//
// A fighter who hasn't joined yet is "THE GIRL" or "THE ARCHER" over their lines, and has a name once they have met (castTags).
// In the scene where they join, the lines said before the name carry a tag of their own (tag: 'THE GIRL').
const CAST_NAMES = { mage: 'Sophie', duelist: 'Simon', archer: 'Tess', healer: 'Celestia' };
const CAST_BEFORE = { mage: 'THE GIRL', duelist: 'THE DUELIST', archer: 'THE ARCHER', healer: 'THE HEALER' };
const CAST_ROLES = { mage: 'mage', duelist: 'duelist', archer: 'archer', healer: 'healer' };
const HERO_DEFAULT = 'Ash', NAME_MAX = 8;
const heroName = () => { const h = typeof Bank !== 'undefined' && Bank.story && Bank.story.heroName; return (h && typeof h.n === 'string' && h.n) || HERO_DEFAULT; };
// HIS SISTER'S NAME: Rin (2026-12-31, the user; "only once shes introduced, otherwise Ash's Sister"). Ash says it on the bottom of the sea
// (js/area4-story.js a4Up), or at the next fire for a save that was already past that (js/camp4.js RIN_TALK). Until then she is ASH'S SISTER, everywhere.
// Her tag stays 'HIS SISTER' in the scripts (it is her key as well: js/skits.js) and is changed here, as it is drawn. In a sentence, write:
//   {sis} his sister / Rin    {Sis} the same, starting a sentence    {hsis} Ash's sister / Rin    {sister} {SISTER} a name or a title
const SIS_WORDS = [{ sister: "{hero}'s Sister", SISTER: "{HERO}'S SISTER", sis: 'his sister', Sis: 'His sister', hsis: "{hero}'s sister" }, { sister: 'Rin', SISTER: 'RIN', sis: 'Rin', Sis: 'Rin', hsis: 'Rin' }];
const SIS_TAGS = { 'HIS SISTER': 'SISTER', "ASH'S SISTER": 'SISTER', 'His Sister': 'sister', "Ash's Sister": 'sister' };
const sisMet = () => {
  if (typeof Bank !== 'undefined' && Bank.story && (Bank.story.campActRin || Bank.story.campActWren)) return true;          // (the second one: a save from before 2026-12-31, when she had another name)
  const c = typeof CampTalk !== 'undefined' && CampTalk.on && CampTalk.script === 'Rin' && CampTalk.lines, i = c ? c.findIndex(l => l.named) : -1; return i >= 0 && CampTalk.i >= i;          // (as he says it)
};
const sisIn = s => (Object.prototype.hasOwnProperty.call(SIS_TAGS, s) ? SIS_WORDS[+sisMet()][SIS_TAGS[s]] : /\{[hsS]/.test(s) ? s.replace(/\{(sister|SISTER|sis|Sis|hsis)\}/g, (m, k) => SIS_WORDS[+sisMet()][k]) : s);
const nameIn = s0 => { let s = typeof padWords !== 'undefined' && App.padUsed && typeof s0 === 'string' ? padWords(s0) : s0; if (typeof s === 'string') s = sisIn(s); return typeof s === 'string' && s.indexOf('{') >= 0 ? s.replace(/\{hero\}/g, heroName()).replace(/\{HERO\}/g, () => heroName().toUpperCase()) : s; };          // (padWords: a key named in a sentence, as the controller's button: js/padfeel.js)
const nameLine = l => (l && typeof l.text === 'string' && l.text.indexOf('{') >= 0 ? Object.assign({}, l, { text: nameIn(l.text) }) : l);
// the names over the lines of a scene; more: the others in it
function castTags(more) {
  const T = {};
  Object.defineProperty(T, 'hero', { enumerable: true, configurable: true, get: () => heroName().toUpperCase() });
  for (const k in CAST_NAMES) Object.defineProperty(T, k, { enumerable: true, configurable: true, get: () => (typeof rosterOpen !== 'function' || rosterOpen(k) ? CAST_NAMES[k].toUpperCase() : CAST_BEFORE[k]) });
  return Object.assign(T, more || {});
}

// ---------------------------------------------------------------- naming him
// Typed on the keys, or picked from the letters with the arrows, the mouse or a pad. Enter is always done.
const Naming = {
  open: false, v: '', fresh: true, r: 2, c: 1, then: null, can: false, n: 0,
  ROWS: ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ'], X: 170, Y: 182, CW: 23, CH: 24,
  // then(): once he has a name; back(): left without one (Escape)
  ask(then, back, o) { this.o = o || null; this.open = true; this.then = then; this.back = back || null; this.v = o ? o.value : heroName(); this.fresh = true; this.r = 2; this.c = 1; this.n++; this.deny = -9; Sfx.play('ui'); },
  add(ch) {
    if (!/^[A-Za-z0-9'-]$/.test(ch)) return;
    if (this.fresh) { this.v = ''; this.fresh = false; }          // (the name already there is written over)
    if (this.v.length >= (this.o ? this.o.max : NAME_MAX)) { this.deny = UIA.now(); Sfx.play('deny'); return; }
    this.v += this.v ? ch : ch.toUpperCase(); Sfx.play('uiMove');
  },
  erase() { if (this.fresh) { this.fresh = false; this.v = ''; } else this.v = this.v.slice(0, -1); Sfx.play('uiBack'); },
  done() {
    const O = this.o, n = this.v.replace(/^[-']+|[-']+$/g, '') || (O ? O.dflt : HERO_DEFAULT);
    if (O) O.set(n); else Bank.story.heroName = { n }; Bank.save(); this.open = false; Sfx.play('lvBright');
    const f = this.then; this.then = null; if (f) f();
  },
  leave() { this.open = false; Sfx.play('uiBack'); const f = this.back; this.then = null; if (f) f(); },
  press() { if (this.r < 2) { const ch = this.ROWS[this.r][this.c]; this.add(this.v && !this.fresh ? ch.toLowerCase() : ch); } else if (this.c === 0) this.erase(); else this.done(); },
  // e: the key itself ({ code, key, pad }), before the player's own keys are read into it: every letter is a letter here
  key(e) {
    const c = e.code;
    if (c === 'Escape') return this.leave();
    if (c === 'Enter' || c === 'NumpadEnter') return this.done();
    if (c === 'Backspace' || c === 'Delete' || (e.pad && DODGE_KEYS.has(c))) return this.erase();
    if (c === 'Space') return this.press();
    if (c.startsWith('Arrow')) {
      const lr = c === 'ArrowLeft' ? -1 : c === 'ArrowRight' ? 1 : 0;
      if (lr) { const n = this.r < 2 ? 13 : 2; this.c = (this.c + lr + n) % n; }
      else { const was = this.r; this.r = (this.r + (c === 'ArrowUp' ? 2 : 1)) % 3; if (was === 2) this.c = this.c ? 9 : 3; else if (this.r === 2) this.c = this.c > 6 ? 1 : 0; }
      Sfx.play('uiMove'); return;
    }
    if (!e.pad && e.key && e.key.length === 1) this.add(e.key);
  },
  box(r, c) { return r < 2 ? [this.X + c * this.CW, this.Y + r * this.CH, this.CW - 3, this.CH - 4] : [this.X + (c ? 152 : 0), this.Y + 2 * this.CH + 6, c ? 144 : 144, 22]; },
  at(x, y) { for (let r = 0; r < 3; r++) for (let c = 0; c < (r < 2 ? 13 : 2); c++) { const [bx, by, w, h] = this.box(r, c); if (x >= bx && x < bx + w + (r < 2 ? 3 : 0) && y >= by && y < by + h + 2) return [r, c]; } return null; },
  hover(x, y) { const h = this.at(x, y); if (h && (h[0] !== this.r || h[1] !== this.c)) { [this.r, this.c] = h; Sfx.play('uiMove'); } },
  click(x, y, button) {
    if (button === 2) return this.erase();
    const h = this.at(x, y);
    if (h) { [this.r, this.c] = h; return this.press(); }
    const hint = uiKeyAt(x, y);
    if (hint) this.key({ code: hint.code, pad: true });
  },
  draw() {
    const g = UI.g, w = UIA.now(), q = UIA.since('naming', this.n, w), k = uiEase(q, 0.2);
    g.save(); g.globalAlpha = Math.min(1, q / 0.15) * 0.86; uiBox(0, 0, AW, AH, '#05040a'); g.restore();
    g.save(); g.globalAlpha *= Math.min(1, q / 0.2);
    const dx = Math.round((1 - k) * -30), x = this.X + dx;
    slab(g, x - 34, 62, 372, 208, 26, '#05040a'); slab(g, x - 38, 58, 372, 208, 26, '#191213');
    if (this.o) this.o.pic(g, x - 4, 80); else uiPortrait('hero', 'neutral', x - 4, 80, 64, {});
    uiText(this.o ? this.o.title : "HERO'S NAME", x + 80, 92, { color: HOT[2], track: 2 });
    // the name, large, over a blade; chosen whole until something is typed
    const sh = uiDeny(w - this.deny), nx = x + 80 + sh;
    const word = size => bigText(this.v, size, this.fresh ? HOT[1] : CREAM, { outline: INK, shear: -0.06 });
    let nm = this.v ? word(3) : null;
    if (nm && nm.tw > 208) nm = word(2);
    if (nm) drawT(g, nm, nx, 118 - Math.round(nm.th / 2));
    if (Math.floor(w * 2.4) % 2 === 0) uiBox(nx + (nm ? nm.tw + 4 : 0), 106, 2, 26, HOT[1]);
    uiBox(x + 80, 142, 220, 1, HY.hot[3]); uiText(this.v.length + ' / ' + (this.o ? this.o.max : NAME_MAX), x + 300, 155, { color: HY.dim, align: 'right' });
    uiText(App.padUsed ? 'Pick letters, then choose DONE.' : 'Type a name, or press Enter to keep the current name.', x + 80, 168, { color: HY.body });
    for (let r = 0; r < 3; r++) for (let c = 0; c < (r < 2 ? 13 : 2); c++) {
      const B = this.box(r, c), on = r === this.r && c === this.c, bx = B[0] + dx, by = B[1];
      slab(g, bx, by, B[2], B[3], 4, on ? '#c8502a' : r === 2 && c === 1 ? '#4a2a20' : '#2a1f20');
      uiText(r < 2 ? this.ROWS[r][c] : c ? 'DONE' : 'ERASE', bx + B[2] / 2 + 1, by + B[3] / 2 + 4, { color: on ? '#ffffff' : HY.cream, align: 'center', track: r === 2 ? 2 : 0 });
    }
    g.restore();
    // The keyboard is read literally here. A rebound action key can be a letter in the name.
    const hints = App.padUsed ? [['SPACE', 'pick'], ['SHIFT', 'erase']] : [['SPACE', 'pick', true], ['ENTER', 'done']];
    uiKeys([['ARROWS', 'letters'], ...hints, ['ESC', 'back']], AW / 2, AH - 8);
  },
};
