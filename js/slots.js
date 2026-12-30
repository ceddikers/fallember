'use strict';
// (2026-12-10) Save slots. The user: "can you add a new game/continue button and save slots?"
//
// Three slots, each a whole save of its own (what Bank keeps: gear, materials, levels, story). Settings stay
// shared. Slot 1 is the old save ('hyuugame.bank'), so nothing saved before is lost. The slot in use is kept
// in 'hyuugame.slot'. Changing slot reloads the page behind a fade (every part of the game starts clean on the
// new save) and goes straight on into the game ('hyuugame.go' in this tab's session storage).
const SLOT_N = 3;
const Slots = {
  keyOf: n => n === 1 ? 'hyuugame.bank' : 'hyuugame.bank.' + n,
  // A new tab begins on the most recently chosen slot. Once loaded, its town, Arena
  // and road always refer to the same slot, even after a refresh.
  cur() {
    if (!this.slot) {
      let n = 1;
      try { n = +sessionStorage.getItem('hyuugame.slot') || +localStorage.getItem('hyuugame.slot'); }
      catch (e) { try { n = +localStorage.getItem('hyuugame.slot'); } catch (_) { /* unavailable */ } }
      this.slot = Number.isInteger(n) && n >= 1 && n <= SLOT_N ? n : 1;
      try { if (Store.canWrite) sessionStorage.setItem('hyuugame.slot', String(this.slot)); } catch (e) { /* unavailable */ }
    }
    return this.slot;
  },
  read(n) { try { return bankRead(this.keyOf(n)).data || null; } catch (e) { return null; } },
  // Compare against what this tab loaded, including separately written checkpoints.
  // The storage event can arrive later than the next keypress, so check before every write too.
  keys(n) { const k = this.keyOf(n); return [k, k + '.run', k + '.arena']; },
  snapshot(n) {
    try { return Object.fromEntries(this.keys(n).map(k => [k, localStorage.getItem(k)])); }
    catch (e) { this.fail(this.keyOf(n)); return null; }
  },
  watch() { return this.expected ||= this.snapshot(this.cur()); },
  matches(snapshot) {
    try { return !!snapshot && Object.keys(snapshot).every(k => localStorage.getItem(k) === snapshot[k]); }
    catch (e) { this.fail(Bank.key); return false; }
  },
  current() {
    if (!this.watch() || this.stale) return false;
    if (this.matches(this.expected)) return true;
    this.stale = true; this.warn(); return false;
  },
  errors: new Set(),
  ready() { return Store.canWrite && this.current() && !this.errors.size; },
  fail(key) { this.errors.add(key); this.warn(); return false; },
  warn() {
    // Above fades, options and embedded card games. Let players continue using the controls underneath.
    if (typeof document === 'undefined' || !document.body) return;
    if (!this.alert && (this.stale || this.errors.size)) {
      const el = this.alert = document.createElement('div');
      el.setAttribute('role', 'alert');
      el.style.cssText = 'position:fixed;z-index:10000;top:0;left:50%;transform:translateX(-50%);pointer-events:none;background:#30141e;color:#ffdeb4;border-bottom:2px solid #db7746;font:600 clamp(11px,1.15vw,18px) monospace;text-align:center;padding:5px 14px;width:max-content;max-width:95vw';
      document.body.appendChild(el);
    }
    if (this.alert) {
      this.alert.hidden = !this.stale && !this.errors.size;
      this.alert.textContent = this.stale ? 'Slot ' + this.cur() + ' changed in another tab. Saving is paused here. Reload to use the newer save.'
        : 'Could not save. Check browser storage and free space before leaving.';
    }
  },
  write(key, raw) {
    if (!Store.canWrite || !this.current() || !Object.hasOwn(this.expected, key)) return false;
    try {
      if (raw == null) localStorage.removeItem(key); else localStorage.setItem(key, raw);
      this.expected[key] = raw;
      if (this.errors.delete(key)) this.warn();
      return true;
    } catch (e) { return this.fail(key); }
  },
  // Imports, new games and erasures act on the same set of keys. Save the old values
  // until all writes succeed, and roll back on a storage quota error.
  replace(n, values, before) {
    if (!Store.canWrite || !this.matches(before) || (n === this.cur() && !this.current())) return false;
    const [town, run, arena] = this.keys(n), spare = town + '.bak';
    const next = { [town]: values.town || null, [run]: values.run || null, [arena]: values.arena || null, [spare]: null };
    const done = [], put = (k, v) => v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
    try {
      const prev = { ...before, [spare]: localStorage.getItem(spare) };
      const delta = k => (next[k] || '').length - (prev[k] || '').length;
      try {
        for (const k of Object.keys(next).sort((a, b) => delta(a) - delta(b))) {
          if (next[k] === prev[k]) continue;
          put(k, next[k]); done.push(k);
        }
      } catch (e) {
        for (const k of done.reverse()) put(k, prev[k]);
        throw e;
      }
      if (n === this.cur()) this.expected = this.snapshot(n);
      for (const k of Object.keys(next)) this.errors.delete(k);
      this.warn();
      return true;
    } catch (e) { return this.fail(town); }
  },
  used(n) { return !!this.read(n); },
  any() { for (let n = 1; n <= SLOT_N; n++) if (this.used(n)) return true; return false; },
  // what a slot's card says
  info(n) { return this.describe(this.read(n)); },
  describe(s) {
    if (!s) return null;
    const st = s.story || {}, lv = s.lv || {}, hero = (lv.hero && lv.hero.lv) || 1;
    const where = st.cleared6 ? 'Area 6 cleared' : st.cleared5 ? 'Area 6 · Act ' + Math.max(1, Math.min(3, +st.reach6 || 1)) : st.cleared4 ? 'Area 5 · Act ' + Math.max(1, Math.min(3, +st.reach5 || 1)) : st.cleared3 ? 'Area 4 · Act ' + Math.max(1, Math.min(3, +st.reach4 || 1)) : st.cleared2 ? 'Area 3 · Act ' + Math.max(1, Math.min(3, +st.reach3 || 1)) : st.cleared1 ? 'Area 2 · Act ' + Math.max(1, Math.min(3, +st.reach2 || 1)) : 'Area 1 · Act ' + Math.max(1, Math.min(3, +st.reach1 || 1));
    const met = k => k === 'mage' ? !!st.metMage : !!(st['met' + k.charAt(0).toUpperCase() + k.slice(1)] || st.cleared1);
    const party = ['hero'].concat((typeof ROSTER !== 'undefined' ? ROSTER : []).filter(met));
    return { where, hero, name: (st.heroName && st.heroName.n) || (typeof HERO_DEFAULT !== 'undefined' ? HERO_DEFAULT : 'Ash'), party, runs: s.runs || 0, embers: s.embers || 0, wins: s.wins || 0, at: s.at || 0 };
  },
  // when it was last played, in plain words
  ago(at) {
    if (!at) return '';
    const m = Math.floor((Date.now() - at) / 60000);
    if (m < 1) return 'Played just now';
    if (m < 60) return 'Played ' + m + (m === 1 ? ' minute' : ' minutes') + ' ago';
    const h = Math.floor(m / 60); if (h < 24) return 'Played ' + h + (h === 1 ? ' hour' : ' hours') + ' ago';
    const d = Math.floor(h / 24); if (d < 14) return 'Played ' + d + (d === 1 ? ' day' : ' days') + ' ago';
    return 'Played ' + new Date(at).toLocaleDateString();
  },
  // play slot n (fresh: wipe it first), by reloading on it (the title goes on with the slot already loaded itself)
  use(n, fresh, before) {
    if (!Store.canWrite) return false;
    try {
      sessionStorage.setItem('hyuugame.slot', String(n));
      sessionStorage.setItem('hyuugame.go', '1');
      if (fresh && !this.replace(n, {}, before || this.snapshot(n))) {
        sessionStorage.setItem('hyuugame.slot', String(this.cur()));
        sessionStorage.removeItem('hyuugame.go');
        return false;
      }
    } catch (e) { return this.fail(this.keyOf(n)); }
    try { localStorage.setItem('hyuugame.slot', String(n)); } catch (e) { /* preference only */ }
    this.reload();
    return true;
  },
  reload() { Title.leaving = App.wall; setTimeout(() => location.reload(), 380); },
  remove(n, before) {
    if (!this.replace(n, {}, before || this.snapshot(n))) return false;
    if (n === this.cur()) this.reload();
    return true;
  },
};
Bank.key = Slots.keyOf(Slots.cur());
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('storage', e => {
  if (Slots.expected && (e.key === null || Object.hasOwn(Slots.expected, e.key))) Slots.current();
});
