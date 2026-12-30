'use strict';
// (2026-12-30) What the game is done with is let go. The user: "the game feels a little.. heavy". The page held about 1 GB; the songs' part of it is in js/score.js
// and js/music.js.
//   - The 1,900 <script> tags: once a file has run, its tag only keeps a second copy of its text (about 80 MB in all).
//   - Places painted for acts left behind (2 MB each, a boss's own a good deal more): when an act is quite ready, those it can't need go. js/ahead.js knows which
//     it can, and has any other painted again, as it had it painted the first time.
const LetGo = {
  // (all but those the painters are given, js/fieldwork.js: online these carry their own text. The packs of tools/pack.js go like any other. A few hundred at a time)
  tags() {
    const own = typeof FieldWork !== 'undefined' ? FieldWork.SRC : /^$/, L = [...document.scripts].filter(s => s.src && !own.test(s.src));
    const some = () => { for (const s of L.splice(0, 200)) s.remove(); if (L.length) setTimeout(some, 40); }; some();
  },
  act: '', n: 0,
  places() {
    if (App.screen === 'town') this.act = '';
    if (++this.n % 120 || App.screen !== 'run' || typeof Run === 'undefined' || !Run.s || Run.s.result || typeof Arena !== 'undefined' && Arena.on) return;
    const key = String(Run.s.act || 1); if (key === this.act || !FieldWork.w || FieldWork.busy || FieldWork.busy2) return;
    const keep = new Set(Ahead.list()); if ([...keep].some(id => !Stage.cache[id] && !FieldWork.failed[id])) return; this.act = key; keep.add(Stage.field);
    for (const id of Object.keys(Stage.cache)) if (!keep.has(id)) delete Stage.cache[id];
  },
};
if (typeof document !== 'undefined') {
  addEventListener('load', () => setTimeout(() => LetGo.tags(), 1500));
  if (typeof FieldWork !== 'undefined') { const f0 = FieldWork.frame; FieldWork.frame = function () { const r = f0.apply(this, arguments); LetGo.places(); return r; }; }
}
