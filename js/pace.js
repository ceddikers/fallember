'use strict';
// (2026-12-30) Pictures at even times. The user: "the game feels a little.. heavy". On a fast screen (120 Hz or more) the game drew as many pictures as it
// could: when a fight's took longer than one turn of the screen, some came after 8 ms, some after 17, some after 25, and that is what looked heavy, more than
// the number of them. Now, when they don't fit, it draws every second one (60 a second on a 120 Hz screen), all the same time apart, and goes back to all of
// them once they fit again. Never fewer than 58 a second by choice, so a 60 Hz screen is never touched. A press is judged by its own time (fightTimeOf, js/main.js),
// not by the picture it falls in. ?pace=old in the address shows it as it was.
const Pace = {
  off: typeof location !== 'undefined' && /[?&]pace=old\b/.test(location.search),
  turn: 16.7, n: 1, work: 0, gaps: [], prev: 0, drew: 0, calm: 0, ms: 0, light: true,          // ms between two turns of the screen; a picture every n turns; what one takes, ms (and what the last one took)

  // is this turn of the screen left out?
  skip(now) {
    const gap = now - this.prev; this.prev = now;
    // Get an initial display interval before the first attack. After that use
    // the longer window so an occasional missed refresh won't change cadence.
    if (this.light && gap > 2 && gap < 40) {
      const G = this.gaps; G.push(gap);
      if (G.length >= (this.measured ? 90 : 20)) {
        this.turn = G.sort((a, b) => a - b)[Math.floor(G.length / 10)];
        this.measured = true; G.length = 0;
      }
    }
    const out = !this.off && this.n > 1 && !document.hidden && now - this.drew < (this.n - 0.5) * this.turn && now >= this.drew; if (out) this.light = true; return out;
  },
  done(now, ms) {
    this.drew = now; this.ms = ms; this.light = ms < this.turn * 0.6; this.work += (ms - this.work) * (ms > this.work ? 0.12 : 0.04);          // (quick to notice that it is too much, slow to believe it has got better)
    const most = Math.max(1, Math.floor(17.3 / this.turn)); let n = 1; while (n < most && this.work > n * this.turn * 0.78) n++; if (this.n > most) { this.n = most; this.calm = now; }          // (the screen itself has got slower: a laptop on its battery, another screen)
    if (n >= this.n) { this.n = n; this.calm = now; } else if (this.work > (this.n - 1) * this.turn * 0.55) this.calm = now; else if (now - this.calm > 1500) { this.n--; this.calm = now; }
  },
};
{
  const f0 = frameBody;
  frameBody = function (now) { if (Pace.skip(now)) return; const a = performance.now(); try { return f0.apply(this, arguments); } finally { Pace.done(now, performance.now() - a); } };
}
