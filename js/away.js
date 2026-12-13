'use strict';
// (2026-12-13) While the player is in another tab or window. The user: "can make it so music and the game doesnt freeze
// when tabbed out". A browser stops drawing a hidden page and slows its timers to one a second or less, but not a
// worker's, so a tiny worker ticks 20 times a second while the page is hidden and each tick runs the game's own frame:
// the clock, the music, scenes, talk and fights all go on in real time.
//
// The one thing that waits is a press. Played by hand, a fight goes on up to the next attack that wants a press or a
// block and waits there. Auto-battle leaves the presses to the player too, so it waits for QUICK seconds (a screenshot,
// a look at another window), then plays on without them: those blows land in full.
const Away = {
  TICK: 50, QUICK: 5, SLICE: 100, MOST: 2000,          // ms between ticks; s an auto-battle waits; ms run at once; ms caught up at most
  since: null, held: -1e9, w: null, timer: 0, drew: 0,

  is: () => document.hidden || !!App.blurred,
  // each time the page is left or come back to
  mark() {
    if (!Sfx.ac) return;          // nobody has pressed anything yet (or a page that only tests the game, on a clock of its own)
    if (this.holds()) this.held = performance.now();
    if (!this.is()) this.since = null; else if (this.since === null) this.since = performance.now();
    if (document.hidden) this.run(); else this.stop();
  },
  // a fight is waiting for the player to come back
  holds() {
    if (this.since === null || App.screen !== 'fight' || !App.F || !pressesDue(App.F)) return false;
    return !App.auto || performance.now() - this.since < this.QUICK * 1000;
  },

  // the click that brought the window back to a waiting fight is not a press in it
  justBack() { return performance.now() - this.held < 250; },
  // Hidden, only the clock needs every tick. Drawing is nearly all the work, and a browser gives a hidden page little of a
  // busy machine, so it draws 4 times a second (not never: scenes set off their sounds and move on as they draw).
  blind() {
    if (!document.hidden || !this.timer) return false;
    const n = performance.now(); if (n - this.drew < 250) return true;
    this.drew = n; return false;
  },

  run() {
    if (this.timer) return;
    if (!this.w) try {
      this.w = new Worker(URL.createObjectURL(new Blob(['let t=0;onmessage=e=>{clearInterval(t);if(e.data)t=setInterval(()=>postMessage(0),e.data)}'], { type: 'text/javascript' })));
      this.w.onmessage = () => this.tick(); this.w.onerror = () => { this.w = null; };
    } catch (e) { this.w = null; }
    if (this.w) this.w.postMessage(this.TICK);
    this.timer = setInterval(() => this.tick(), 500);          // (and the page's own timer, should there be no worker)
  },
  stop() { if (this.w) this.w.postMessage(0); clearInterval(this.timer); this.timer = 0; },
  tick() {
    const now = performance.now(), due = now - App.last;
    if (!document.hidden || due < this.TICK * 0.6) return;          // (ticks that piled up behind a slow one, or came in as the player did, run nothing)
    // a late tick is run in short steps, as the frames it stands for would have been
    const all = Math.min(due, this.MOST), n = Math.ceil(all / this.SLICE);
    App.last = now - all;
    for (let i = 1; i <= n; i++) try { frameBody(now - all + all * i / n); } finally { uikitFrameEnd(); }
  },
};
