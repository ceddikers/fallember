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
  cur() { try { const n = parseInt(localStorage.getItem('hyuugame.slot'), 10); return n >= 1 && n <= SLOT_N ? n : 1; } catch (e) { return 1; } },
  read(n) { try { return JSON.parse(localStorage.getItem(this.keyOf(n)) || 'null'); } catch (e) { try { return JSON.parse(localStorage.getItem(this.keyOf(n) + '.bak') || 'null'); } catch (e2) { return null; } } },          // (.bak: the last good copy, js/items.js)
  used(n) { return !!this.read(n); },
  any() { for (let n = 1; n <= SLOT_N; n++) if (this.used(n)) return true; return false; },
  // what a slot's card says
  info(n) {
    const s = this.read(n); if (!s) return null;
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
  use(n, fresh) {
    if (!Store.canWrite) return;
    try {
      if (fresh) { localStorage.removeItem(this.keyOf(n)); localStorage.removeItem(this.keyOf(n) + '.bak'); }
      localStorage.setItem('hyuugame.slot', String(n));
      sessionStorage.setItem('hyuugame.go', '1');
    } catch (e) { /* no storage */ }
    Title.leaving = App.wall;
    setTimeout(() => location.reload(), 380);
  },
  remove(n) {
    if (!Store.canWrite) return;
    try { localStorage.removeItem(this.keyOf(n)); localStorage.removeItem(this.keyOf(n) + '.bak'); } catch (e) { /* no storage */ }
    // the save in memory was this one: start clean on the title
    if (n === this.cur()) { Title.leaving = App.wall; setTimeout(() => location.reload(), 380); }
  },
};
Bank.key = Slots.keyOf(Slots.cur());
