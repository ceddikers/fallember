'use strict';
// The guide owns this page in place of boot(). Keep the game clock, drawing and
// audio cues, but stop after one command and never enter the run or save loop.
(() => {
  let state = null, notify = () => {}, playing = false, ended = false, error = '';
  let speed = 1, loop = true, muted = true, last = 0, pending = false;
  const tail = 0.8;

  function report() {
    notify({ playing, ended, progress: state?.progress || 0, error });
  }
  function sound() {
    Settings.sound = playing && !muted;
    if (Settings.sound) Sfx.start();
    // Scheduled cues can still ring after a pause. The healer has her own bus.
    const gain = Settings.sound ? Settings.sfxVol / 10 : 0;
    if (Sfx.out) Sfx.out.gain.value = 0.55 * gain;
    if (Chimes.vol) Chimes.vol.gain.value = gain;
  }
  function fail(e) {
    playing = false;
    error = e.message || String(e);
    sound();
    console.error('Move guide', state?.id, e);
    report();
    return false;
  }
  function requestFrame() {
    if (pending || !playing || typeof requestAnimationFrame !== 'function') return;
    pending = true;
    requestAnimationFrame(now => {
      pending = false;
      const dt = clamp((now - last) / 1000, 0, 0.1);
      last = now;
      if (playing) step(dt);
      requestFrame();
    });
  }
  function init(canvas, listener) {
    Store.canWrite = false;
    Settings.music = Settings.practice = false;
    Settings.pace = 'normal';
    App.canvas = canvas;
    canvas.width = 1280;
    canvas.height = 720;
    App.ctx = canvas.getContext('2d');
    App.screen = 'fight';
    App.live = true;
    App.runKind = null;
    App.auto = App.hold = App.blurred = false;
    notify = listener || (() => {});
    sound();
  }
  function draw(t) {
    UI.keyHits = [];
    uikitFrameStart();
    try { render(t); }
    finally { uikitFrameEnd(); }
  }
  function play(id, kind, opts = {}) {
    state = { id, kind, opts: { ...opts }, progress: 0, finish: null, presses: [] };
    error = '';
    ended = false;
    try {
      if (PairScene.S?.ported) PairScene.back(View);
      PairScene.S = null;
      GlossNote.q.length = 0;
      GlossNote.cur = Coach.on = null;
      App.acc = App.wall = App.uiT = App.overAt = 0;
      const { F, choose } = GuideModel.start(id, kind, state.opts);
      state.F = F;
      // The normal practice HUD looks up the title by encounter ID.
      FIGHTS.moveGuide = { ...F.def, name: MOVES[id].name };
      App.fight = 'moveGuide';
      Stage.use(fieldFor(F.def, null));
      Menu.reset();
      Fx.clear();
      View.reset(F);
      playing = true;
      sound();
      // The bot submits future presses. Show the input on its actual beat.
      const press = F.press, queue = state.presses;
      F.press = (key, t) => { press(key, t); queue.push([key, t]); };
      if (!choose()) throw Error('Could not start ' + id);
      state.action = F.act;
      state.bot = botMake(F, { seed: 1, skill: 1 });
      View.update(0);
      draw(0);
      last = performance.now();
      report();
      requestFrame();
      return true;
    } catch (e) { return fail(e); }
  }
  // A Clean extra hit is appended by the engine only after the last regular
  // impact. Allow room for it from the start, then use the actual end time.
  function duration(a) {
    if (Number.isFinite(a.endT)) return a.endT;
    const b = a.blows[a.blows.length - 1], D = HERO_FIN[a.id];
    const hit = !D || b.fin ? b.L : D.at != null ? a.t0 + D.at : b.L + finGap(D, b);
    return Math.max(hit + (D?.end || a.move.end || 0), a.t0 + (a.move.scene?.len || 0) + (D?.more || 0));
  }
  function advance(dt) {
    const { F, bot, presses, action } = state;
    App.wall += dt;
    App.uiT += dt;
    App.acc += dt * View.rate(F.t + App.acc);
    while (App.acc >= STEP) {
      if (F.act === action) botStep(bot);
      for (let j = presses.length - 1; j >= 0; j--) {
        const [key, t] = presses[j];
        if (t > F.t + STEP) continue;
        if (key !== 'release') View.press(key, t);
        presses.splice(j, 1);
      }
      F.step();
      App.acc -= STEP;
      if (F.act !== action && state.finish == null) {
        F.gapT = Infinity;
        state.finish = F.t + tail;
      }
    }
    const t = F.t + App.acc;
    View.update(t);
    const end = state.finish ?? (duration(action) + tail);
    state.progress = Math.max(state.progress, Math.min(0.999, t / end));
    return state.finish != null && t >= state.finish;
  }
  function step(dtSeconds) {
    if (!playing || !Number.isFinite(dtSeconds) || dtSeconds <= 0) return;
    try {
      // Bound each update so a slow frame still passes through the hit stops.
      let remaining = dtSeconds * speed;
      while (remaining > 0) {
        const slice = Math.min(remaining, 0.05);
        remaining -= slice;
        if (!advance(slice)) continue;
        state.progress = 1;
        if (loop) return play(state.id, state.kind, state.opts);
        ended = true;
        playing = false;
        sound();
        break;
      }
      draw(state.F.t + App.acc);
      report();
    } catch (e) { return fail(e); }
  }
  function toggle() {
    if (!state) return;
    if (ended || error) return play(state.id, state.kind, state.opts);
    playing = !playing;
    last = performance.now();
    sound();
    report();
    requestFrame();
    return playing;
  }
  window.MovePlayer = {
    init, play, toggle, step,
    setSpeed(value) { if (+value > 0 && Number.isFinite(+value)) speed = +value; },
    setMuted(value) { muted = !!value; sound(); },
    setLoop(value) { loop = !!value; },
    get id() { return state?.id; },
    get fight() { return state?.F; },
    get action() { return state?.action; },
    get playing() { return playing; },
    get ended() { return ended; },
    get error() { return error; },
    get progress() { return state?.progress || 0; },
  };
})();
