'use strict';
// Films the game from the title screen as a new player sees it: tools/filmrun.html?secs=100
// The game's own frame() runs at 30 a second on a made-up clock; keys are pressed at a person's pace; fights are pressed
// by the human-like bot (tools/humanbot.js). Each frame is kept as a JPEG for tools/filmrun-drive.js to collect.
(() => {
  const Q = new URLSearchParams(location.search), SECS = +(Q.get('secs') || 100), FPS = 30, DT = 1000 / FPS;
  const FR = window.FR = { frames: [], n: 0, done: false, log: [], errs: [] };
  window.addEventListener('error', e => FR.errs.push(String(e.message) + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  Store.canWrite = false;
  Settings.music = false; Settings.sound = false; Settings.autoText = true;
  humanWatch();
  let now = 1000, state = '', since = 0, lastKey = -1e9, BF = null, B = null, menuAt = 0;
  const key = code => { padSend('keydown', code); padSend('keyup', code); lastKey = now; FR.log.push(Math.round((now - 1000) / 100) / 10 + 's ' + code + ' on ' + state); };
  const MEM = {};
  function drive() {
    const st = App.screen + '|' + (App.screen === 'run' ? RunUI.mode : '') + (App.F ? '|' + (App.F.over || '') : '');
    if (st !== state) { state = st; since = now; FR.log.push(Math.round((now - 1000) / 100) / 10 + 's -> ' + st); }
    const wait = now - since, idle = now - lastKey;
    if (App.screen === 'fight' && App.F) {
      const F = App.F;
      if (BF !== F) {
        BF = F; B = humanMake(F, 'average', MEM, 7);
        const step0 = F.step;
        F.step = function () {
          // a person looks at the menu a moment before choosing
          if (F.phase === 'menu' && !F.over) { if (!menuAt) menuAt = now; if (now - menuAt < 900) return step0.apply(this, arguments); }
          else menuAt = 0;
          try { humanStep(B); } catch (e) { FR.errs.push('bot: ' + e.message); }
          return step0.apply(this, arguments);
        };
      }
      const held = (typeof Coach !== 'undefined' && Coach.on) || (typeof LevelShow !== 'undefined' && LevelShow.on) || (Tutorial.on && Tutorial.on()) || App.hold;
      if ((held || F.over) && idle > 2200) key('Space');
      return;
    }
    if (App.screen === 'title') { if (wait > 2600 && idle > 1400) key('Space'); return; }
    if (App.screen === 'cutscene') return;          // Auto text moves it on
    // the town: look round a moment, then walk right toward the Gate (held, as a person would)
    if (App.screen === 'town') { if (wait > 1500 && !FR.walking) { FR.walking = 1; padSend('keydown', 'ArrowRight'); FR.log.push('walk right'); } return; }
    // anything else: read a little, then go on
    if (wait > 1800 && idle > 1600) key('Space');
  }
  function tick() {
    drive();
    now += DT; frame(now);
    FR.frames.push(App.canvas.toDataURL('image/jpeg', 0.9)); FR.n++;
    if (FR.n >= SECS * FPS) FR.done = true;
  }
  const ch = new MessageChannel();
  ch.port1.onmessage = () => {
    const t0 = performance.now();
    try { while (!FR.done && FR.frames.length < 90 && performance.now() - t0 < 50) tick(); } catch (e) { FR.errs.push('driver: ' + e.message + ' ' + String(e.stack).split('\n')[1]); FR.done = true; }
    if (!FR.done) setTimeout(() => ch.port2.postMessage(0), FR.frames.length >= 90 ? 30 : 0);
  };
  FR.take = () => { const f = FR.frames; FR.frames = []; return f; };
  // the driver sets the window to 1280 x 720, then FR.go()
  FR.go = () => { dispatchEvent(new Event('resize')); App.last = now; setTimeout(() => ch.port2.postMessage(0), 200); return innerWidth + 'x' + innerHeight; };
})();
