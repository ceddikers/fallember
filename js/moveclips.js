'use strict';
// WHEN SOMEBODY LEARNS AN ENDGAME MOVE, the level-up screen shows the move itself, not a figure next to a target: its best four or five seconds, filmed in the game (node tools/moveclips.js, again
// whenever a move's look or timing changes). One file a move, js/clips/<move>.js, loaded when a level-up is about to teach it. Not there yet, or not in HAVE: the preview is the one it was
// (js/skillpreview.js). With reduced motion it's one still picture.
const MoveClips = {
  HAVE: new Set(['furnace', 'runawayBlade', 'ashfall', 'splitSecond', 'everyEmber', 'tripleAxel', 'blackIce', 'partyOfOne', 'brilliant', 'joyride', 'timber', 'longShot', 'runWild', 'thinIce', 'cloudNine', 'closedBook', 'smallWorld', 'holdOnTight', 'openTheDoor', 'lighthouse', 'asLoud']),
  V: '2', C: {}, asked: {}, lost: {},
  need(id) { if (!this.HAVE.has(id) || this.asked[id] || typeof document === 'undefined') return; this.asked[id] = 1; const s = document.createElement('script'); s.src = 'js/clips/' + id + '.js?v=' + this.V; s.onload = () => s.remove(); s.onerror = () => { s.remove(); if ((this.lost[id] = (this.lost[id] || 0) + 1) < 4) setTimeout(() => { this.asked[id] = 0; this.need(id); }, 800 * this.lost[id]); }; document.head.appendChild(s); },          // (2026-12-30: asked for again, up to three times)
  got(id, m, src) { const im = new Image(); im.onload = () => { this.C[id] = Object.assign({ im }, m); }; im.src = src; },
  // draws it at (x, y), w by h, leaning like the panel it's in. False: it isn't here yet
  draw(g, id, x, y, w, h, age) {
    this.need(id); const c = this.C[id]; if (!c) return false; const len = c.n / c.fps, X = 0.16, lean = 7;
    const put = (i, k) => { g.globalAlpha = al * k; g.drawImage(c.im, (i % c.cols) * c.w, Math.floor(i / c.cols) * c.h, c.w, c.h, x, y, w, h); }, al = g.globalAlpha;
    // (from one part to the next, and from its end to its start, it goes over in a moment instead of jumping)
    let t = age % len, i = Math.min(c.n - 1, Math.floor(t * c.fps)), a = 0; if (!uiMotion()) { i = c.still == null ? Math.floor(c.n * 0.8) : c.still; t = -1; }
    g.save(); g.beginPath(); g.moveTo(x + lean, y); g.lineTo(x + w, y); g.lineTo(x + w - lean, y + h); g.lineTo(x, y + h); g.closePath(); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; put(i, 1);
    if (t >= 0) for (const n of [...c.parts, 0]) { const from = a / c.fps, d = t - from; if (d >= 0 && d < X && n && (a || age >= len)) put(a ? a - 1 : c.n - 1, 1 - d / X); a += n; }
    if (age < 0.25 && t >= 0) { g.globalAlpha = al * (1 - Math.max(0, age) / 0.25); g.fillStyle = CREAM; g.fillRect(x, y, w, h); }
    g.restore(); return true;
  },
};
if (typeof LevelShow !== 'undefined') { const st = LevelShow.start; LevelShow.start = function (q, done, ...rest) {
  for (const e of q || []) for (const id of e.learned || []) MoveClips.need(id);
  return st.call(this, q, done && function () { MoveClips.C = {}; MoveClips.asked = {}; return done.apply(this, arguments); }, ...rest);          // (a sheet is about 16 MB once it's open)
}; }
