'use strict';
// The game page: the real-time clock that drives the engine, input, the HUD and the options window.

const App = {
  canvas: null, ctx: null, F: null, seed: 1,
  last: 0, acc: 0, wall: 0, hold: false,      // hold: the checking tools freeze the clock with this
  sync: { real: 0, fight: 0 },        // a moment when the fight clock's exact time was known
  overAt: 0, fight: 'golem',
};

function newFight() {
  App.F = makeFight(FIGHTS[App.fight], { seed: App.seed, windows: Settings.windows, hold: Math.max(0, Settings.offset) / 1000 });
  App.acc = 0;
  View.reset(App.F); Fx.clear();
}

function resize() {
  const c = App.canvas, dpr = window.devicePixelRatio || 1;
  c.width = Math.max(1, Math.round(window.innerWidth * dpr)); c.height = Math.max(1, Math.round(window.innerHeight * dpr));
  view.s = Math.min(c.width / VW, c.height / VH);
  view.ox = Math.round((c.width - VW * view.s) / 2); view.oy = Math.round((c.height - VH * view.s) / 2);
  setCursor(c);
}

// The fight clock's time at a real timestamp (a key event's own), less the player's timing offset.
function fightTimeOf(ts) {
  if (!(Math.abs(ts - performance.now()) < 2000)) ts = performance.now();      // a browser with odd event clocks
  return App.sync.fight + (ts - App.sync.real) / 1000 - Settings.offset / 1000;
}

function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - App.last) / 1000;
  App.last = now;
  // A hidden tab, an open window or a stall pauses the fight: a press is never judged against a clock
  // that jumped. Short slow frames are caught up in full, so the clock keeps real time.
  if (document.hidden || Options.open || App.hold || dt > 0.25 || dt < 0) dt = 0;
  App.wall += dt; App.acc += dt;
  const F = App.F;
  while (App.acc >= STEP) { F.step(); App.acc -= STEP; }
  App.sync.real = now; App.sync.fight = F.t + App.acc;
  const t = F.t + App.acc;
  if (F.over && !App.overAt) App.overAt = App.wall;
  View.update(t);
  render(t);
}

function render(t) {
  const g = Lens.begin();
  Stage.draw(g);
  Light.build(App.wall, View.glows(t).map(l => Object.assign({}, l, { a: l.a * 0.6 })));
  Light.apply(g);
  Lens.chunky(q => Fx.drawFloor(q, t));
  View.draw(g, t);
  Lens.chunky(q => Fx.draw(q, t));
  Light.glow(g, View.glows(t));
  Stage.drawFront(g);
  Lens.end(App.ctx, { tilt: 0.85 });
  uiBegin();
  drawHud(t);
  if (Options.open) Options.draw();
  uiEnd(App.ctx);
}

// ---------------------------------------------------------------- HUD

const GRADE_COL = { clean: '#ffe08c', good: '#f2f4ff', miss: '#9a98ae', wrong: '#9a98ae', taken: '#ff8a6e', counter: '#a8dcff' };

function uiRing(x, y, r, color) {
  const g = UI.g; g.fillStyle = color;
  const n = Math.max(8, Math.ceil(r * 7));
  for (let i = 0; i < n; i++) { const a = i / n * TAU; g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 1, 1); }
}

function drawHud(t) {
  const F = App.F;
  uiText('MILESTONE 1 · THE FIRST EXCHANGE', 8, 14, { color: '#fff3d6', edge: 'line', track: 1 });
  uiText(VERSION, AW - 7, AH - 7, { color: '#cfd6ee', edge: 'line', align: 'right' });
  uiText('Esc options · P practice ring · M sound · R restart', 8, AH - 7, { color: '#b9c0dc', edge: 'line' });

  for (const v of View.vis) {
    const u = v.u;
    if (u.side === 'enemy') {
      // health over each enemy
      const x = u.x - 32, y = u.y - 84;
      uiText(u.name, u.x, y - 5, { color: '#f2f4ff', edge: 'line', align: 'center' });
      uiBar(x, y, 64, 4, u.hp / u.hpMax, '#d8483c', v.hpLag / u.hpMax);
    } else {
      // the hero's health, in a plate at the bottom left
      uiSlab(8, AH - 46, 118, 26);
      uiText('HP', 15, AH - 33, { color: '#ffe08c', edge: 'line' });
      uiText(u.hp + ' / ' + u.hpMax, 119, AH - 33, { color: u.hp / u.hpMax < 0.3 ? '#ff8a6e' : '#f2f4ff', edge: 'line', align: 'right' });
      uiBar(15, AH - 28, 104, 4, u.hp / u.hpMax, '#4cc87a', v.hpLag / u.hpMax);
    }
  }
  // damage numbers: they rise and stop; colour and size show the timing, with no words
  for (const n of View.nums) {
    const q = t - n.t0, y = n.y - Math.round(9 * easeOut(q / 0.3));
    if (q < 0 || (q > 0.62 && Math.floor(q * 30) % 2)) continue;
    const big = n.grade === 'clean' || n.grade === 'counter';
    uiText(n.text, n.x, y, { font: big ? 'M' : 'S', n: big ? 2 : 1, color: GRADE_COL[n.grade], edge: 'line', align: 'center' });
  }
  // the prompt, or how the fight ended
  if (F.over && App.wall > App.overAt + 0.9) {
    const won = F.over === 'won';
    uiText(won ? 'VICTORY' : 'DEFEATED', AW / 2, 120, { font: 'M', n: 3, color: won ? '#ffe08c' : '#ff8a6e', edge: 'line', align: 'center' });
    uiText(won ? 'Space: fight again' : 'Space: Try Again', AW / 2, 142, { color: '#fff3d6', edge: 'line', align: 'center' });
  }
  const a = F.act, enemyTurn = a && a.actor.side === 'enemy';
  const line = F.over ? '' : F.phase === 'ready' ? 'Space or left click: attack' : a && !enemyTurn ? 'Press again as each cut lands'
    : enemyTurn ? 'Space or left click: guard  ·  Shift or right click: dodge' : '';
  if (line) uiText(line, AW / 2, AH - 26, { color: '#fff3d6', edge: 'line', align: 'center' });

  if (Settings.practice) {
    // a ring that closes on the point of contact as the blow lands
    const a = F.act, b = a && !a.done ? a.blows[a.bi] : null;
    if (b && !b.grade) {
      const c = View.contactAt(a), left = b.L - t;
      uiRing(c.x, c.y, 6, '#ffffff');
      if (left > 0 && left < 0.6) uiRing(c.x, c.y, 6 + left * 80, b.input === 'dodge' ? '#ff6a5a' : '#ffe08c');
    }
    // how each press was timed, and the tally
    uiSlab(AW - 132, 6, 126, 58);
    uiText('PRACTICE', AW - 126, 18, { color: '#fff3d6', track: 1 });
    View.readout.forEach((r, i) => {
      const ms = r.d === null ? 'no press' : (r.d >= 0 ? '+' : '') + Math.round(r.d * 1000) + ' ms';
      uiText(r.what === 'cut' ? `cut ${r.i + 1}` : r.what, AW - 126, 30 + i * 10, { color: '#b9c0dc' });
      uiText(ms, AW - 62, 30 + i * 10, { color: GRADE_COL[r.grade], align: 'right' });
      uiText(r.grade === 'wrong' ? 'miss' : r.grade, AW - 12, 30 + i * 10, { color: GRADE_COL[r.grade], align: 'right' });
    });
    const s = F.stats;
    uiText(`clean ${s.clean} · good ${s.good} · missed ${s.miss + s.wrong}`, AW - 7, 76, { color: '#cfd6ee', edge: 'line', align: 'right' });
  }
}

// ---------------------------------------------------------------- options

const Options = {
  open: false, row: 0,
  rows: [
    { label: 'Timing windows', get: () => Settings.windows[0].toUpperCase() + Settings.windows.slice(1), step(d) { const L = ['strict', 'normal', 'generous']; Settings.windows = L[clamp(L.indexOf(Settings.windows) + d, 0, 2)]; }, hint: 'How close to the landing a press must be.' },
    { label: 'Timing offset', get: () => (Settings.offset > 0 ? '+' : '') + Settings.offset + ' ms', step(d) { Settings.offset = clamp(Settings.offset + d * 5, -150, 150); }, hint: 'Raise it if well-timed presses are judged late.' },
    { label: 'Practice ring', get: () => (Settings.practice ? 'On' : 'Off'), step() { Settings.practice = !Settings.practice; }, hint: 'A closing ring and the timing of each press.' },
    { label: 'Sound', get: () => (Settings.sound ? 'On' : 'Off'), step() { Settings.sound = !Settings.sound; }, hint: 'Each move has its own wind-up and landing sound.' },
    { label: 'Depth blur', get: () => (Settings.blur ? 'On' : 'Off'), step() { Settings.blur = !Settings.blur; }, hint: 'Softens the top and bottom of the stage.' },
    { label: 'Close', get: () => '', step() { Options.open = false; }, hint: '' },
  ],
  X: 190, Y: 76, W: 260, H: 186,

  change(d) {
    this.rows[this.row].step(d);
    Store.save();
    const F = App.F;
    F.win = WINDOWS[Settings.windows]; F.hold = Math.max(0, Settings.offset) / 1000;
    Sfx.play('ui');
  },
  key(code) {
    if (code === 'Escape' || code === 'KeyO') { this.open = false; Sfx.play('ui'); }
    else if (code === 'ArrowUp' || code === 'KeyW') { this.row = (this.row + this.rows.length - 1) % this.rows.length; Sfx.play('uiMove'); }
    else if (code === 'ArrowDown' || code === 'KeyS') { this.row = (this.row + 1) % this.rows.length; Sfx.play('uiMove'); }
    else if (code === 'ArrowLeft' || code === 'KeyA') this.change(-1);
    else if (code === 'ArrowRight' || code === 'KeyD' || code === 'Enter' || code === 'Space') this.change(1);
  },
  rowAt(x, y) { const i = Math.floor((y - (this.Y + 36)) / 18); return x >= this.X + 10 && x <= this.X + this.W - 10 && i >= 0 && i < this.rows.length ? i : -1; },
  click(x, y, button) { const i = this.rowAt(x, y); if (i >= 0) { this.row = i; this.change(button === 2 ? -1 : 1); } },
  draw() {
    const { X, Y, W, H } = this;
    uiBox(0, 0, AW, AH, 'rgba(4,4,14,0.55)');
    uiPanel(X, Y, W, H, 'OPTIONS');
    this.rows.forEach((r, i) => {
      const y = Y + 36 + i * 18, on = i === this.row;
      if (on) { uiBox(X + 10, y, W - 20, 15, '#2a4284'); uiBox(X + 10, y, W - 20, 1, '#5a7ac8'); uiBox(X + 10, y + 14, W - 20, 1, '#16224c'); uiBox(X + 10, y, 2, 15, '#f2deb0'); }
      uiText(r.label, X + 20, y + 11, { color: on ? '#ffffff' : '#c6cde6' });
      const v = r.get();
      if (v) uiText(on ? '< ' + v + ' >' : v, X + W - 20, y + 11, { color: on ? '#ffe08c' : '#e4e8f8', align: 'right' });
    });
    uiText(this.rows[this.row].hint, X + W / 2, Y + H - 22, { color: '#b9c0dc', align: 'center' });
    uiText('Arrows to change · Esc to close', X + W / 2, Y + H - 10, { color: '#7f88ac', align: 'center' });
  },
};

// ---------------------------------------------------------------- input

const ACT_KEYS = new Set(['Space', 'Enter', 'KeyJ', 'KeyZ']);
const DODGE_KEYS = new Set(['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyX']);

function gamePress(key, ts) {
  const F = App.F;
  if (F.over) {
    if (key === 'act' && App.wall > App.overAt + 0.9) { App.seed++; App.overAt = 0; newFight(); }
    return;
  }
  const ft = fightTimeOf(ts);
  F.press(key, ft);
  View.press(key, ft);
}

function boot() {
  Store.load();
  App.canvas = document.getElementById('game'); App.ctx = App.canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('keydown', e => {
    if (e.repeat) { if (ACT_KEYS.has(e.code) || e.code.startsWith('Arrow')) e.preventDefault(); return; }
    Sfx.start();
    if (ACT_KEYS.has(e.code) || e.code.startsWith('Arrow') || e.code === 'Tab') e.preventDefault();
    if (Options.open) { Options.key(e.code); return; }
    if (e.code === 'Escape' || e.code === 'KeyO') { Options.open = true; Sfx.play('ui'); }
    else if (e.code === 'KeyP') { Settings.practice = !Settings.practice; Store.save(); Sfx.play('ui'); }
    else if (e.code === 'KeyM') { Settings.sound = !Settings.sound; Store.save(); Sfx.play('ui'); }
    else if (e.code === 'KeyR') { App.overAt = 0; newFight(); }
    else if (ACT_KEYS.has(e.code)) gamePress('act', e.timeStamp);
    else if (DODGE_KEYS.has(e.code)) gamePress('dodge', e.timeStamp);
  });
  App.canvas.addEventListener('mousedown', e => {
    Sfx.start();
    e.preventDefault();
    if (Options.open) {
      const dpr = window.devicePixelRatio || 1, r = App.canvas.getBoundingClientRect();
      Options.click(((e.clientX - r.left) * dpr - view.ox) / (view.s * APX), ((e.clientY - r.top) * dpr - view.oy) / (view.s * APX), e.button);
      return;
    }
    if (e.button === 0) gamePress('act', e.timeStamp);
    else if (e.button === 2) gamePress('dodge', e.timeStamp);
  });
  App.canvas.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => { App.last = performance.now(); });
  newFight();
  App.last = performance.now();
  requestAnimationFrame(frame);
}
window.addEventListener('load', boot);
