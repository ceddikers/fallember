'use strict';
// Playing with a controller (polish, 2026-12-23). It worked, but it was a keyboard in disguise. Now:
//  - every cue, key slab and hint shows the button to press, for the pad in hand (Xbox, PlayStation's shapes, Nintendo). In a fight they
//    used to say Q W E R while the buttons were X Y LB RB
//  - outside a fight the buttons are the ones a player expects: the shoulders turn tabs and step through fighters, Y opens the menu or the
//    list (Tab), X goes home from the map, the right stick looks over it. Tab and H had no button at all
//  - a direction held down walks through a long list (the keyboard's arrows too)
//  - hits are felt: the pad shakes when the camera does, as hard, and ticks on a clean press (Options, Battle: Rumble)
//  - a controller that drops out in a fight opens the options, so nobody is hit while they look for the cable

for (const [F, L] of [[FONT_S, { '✕': '#...#/.#.#./..#../.#.#./#...#', '○': '.###./#...#*3/.###.', '□': '#####/#...#*3/#####', '△': '..#../.#.#.*2/#...#/#####' }],
  [FONT_E, { '✕': '1:##....##/.##..##./..####../...##.../..####../.##..##./##....##', '○': '1:..####../.##..##./##....##*3/.##..##./..####..', '□': '1:########/##....##*5/########', '△': '1:...##.../..####../..#..#../.##..##./.#....#./##....##/########' }]])
  Object.assign(F.g, makeFont(F.cap, F.space, L).g);

const PAD_BRANDS = {
  xbox: { Space: 'A', ShiftLeft: 'B', KeyQ: 'X', KeyW: 'Y', KeyE: 'LB', KeyR: 'RB', KeyA: 'LT', KeyS: 'RT', KeyD: 'L3', KeyF: 'R3', KeyG: 'VIEW', Escape: 'MENU' },
  sony: { Space: '✕', ShiftLeft: '○', KeyQ: '□', KeyW: '△', KeyE: 'L1', KeyR: 'R1', KeyA: 'L2', KeyS: 'R2', KeyD: 'L3', KeyF: 'R3', KeyG: 'SHARE', Escape: 'OPTIONS' },
  nintendo: { Space: 'B', ShiftLeft: 'A', KeyQ: 'Y', KeyW: 'X', KeyE: 'L', KeyR: 'R', KeyA: 'ZL', KeyS: 'ZR', KeyD: 'L3', KeyF: 'R3', KeyG: '-', Escape: '+' },
};
const PadFeel = {
  gp: null, down: {}, held: {}, shook: null, rt: 0, FIRST: 0.36, NEXT: 0.085,
  brand(id) { return /054c|playstation|dualshock|dualsense|sony/i.test(id) ? 'sony' : /057e|nintendo|pro controller|joy-?con/i.test(id) ? 'nintendo' : 'xbox'; },
  use(gp) { App.padUsed = true; if (this.gp && this.gp.id === gp.id) { this.gp = gp; return; } this.gp = gp; Object.assign(PAD_NAME, PAD_BRANDS[this.brand(gp.id || '')]); },
  // is this a screen of lists and pages (true), or does it want the fight's own letters?
  menus() {
    if (Options.open || Glossary.open || Confirm.open) return true;
    if (App.screen === 'run') return !(RunUI.mode === 'event' && typeof RoadEv !== 'undefined' && RoadEv.E && RoadEv.game && RoadEv.phase === 'game');
    return App.screen === 'town' || App.screen === 'title';
  },
  onMap: show => App.screen === 'run' && RunUI.mode === 'map' && (show || (!Options.open && !Glossary.open && !Confirm.open)),
  // which key button i stands for on this screen
  code(i, show) {          // (show: only to print it; the map's foot is seen behind an open question)
    if (this.menus()) {
      if (i === 4) return 'KeyQ'; if (i === 5) return 'KeyE'; if (i === 3) return 'Tab';
      if (i === 2 && App.screen === 'run' && RunUI.mode === 'over' && !Options.open && !Glossary.open && !Confirm.open && RunEnd.practice()) return 'KeyR';
      if (i === 2) return this.onMap(show) ? 'KeyH' : App.screen === 'title' && Title.mode !== 'menu' && !Options.open ? 'Delete' : null;
      if (i === 6) return this.onMap() ? 'PageUp' : null; if (i === 7) return this.onMap() ? 'PageDown' : null; if (i === 10) return null;
    } else if (i === 3 && App.screen === 'fight' && App.auto && !Menu.mode) return 'Tab';
    return PAD_KEYS[i];
  },
  // the button that gives a key here, by its name on this pad; '' for none
  button(code) { for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 10, 11, 8, 9]) if (this.code(i, true) === code) return PAD_NAME[PAD_KEYS[i]] || ''; return ''; },
  poll() {
    const L = navigator.getGamepads ? navigator.getGamepads() : [], w = performance.now() / 1000, now = {}; let any = null, ry = 0;
    for (const gp of L) {
      if (!gp || gp.mapping !== 'standard') continue; let on = false;
      gp.buttons.forEach((b, i) => { if (PAD_KEYS[i] && (b.pressed || b.value > 0.5)) now['b' + i] = on = true; });
      const [x, y] = gp.axes, was = this.down, far = (v, k) => v > (was[k] ? 0.45 : 0.6);          // (let go a little later than it was pushed, so it never flickers)
      if (far(-y, 'b12')) now.b12 = on = true; if (far(y, 'b13')) now.b13 = on = true; if (far(-x, 'b14')) now.b14 = on = true; if (far(x, 'b15')) now.b15 = on = true;
      if (Math.abs(gp.axes[3] || 0) > 0.25) { ry = gp.axes[3]; on = true; }
      if (on || (App.padUsed && this.gp && gp.id === this.gp.id)) any = gp;
      if (on) this.use(gp);
    }
    if (any) this.gp = any;
    for (const k in now) if (!this.down[k]) { const c = this.code(+k.slice(1)); this.held[k] = { c, t: w, n: w + this.FIRST }; if (c) padSend('keydown', c, true); }
    for (const k in this.down) if (!now[k]) { const h = this.held[k]; delete this.held[k]; if (h && h.c) padSend('keyup', h.c, true); }
    this.down = now;
    for (const k of ['b12', 'b13']) { const h = this.held[k]; if (h && w >= h.n && this.walks()) { h.n = w + this.NEXT; padSend('keydown', h.c); } }
    const dt = Math.min(0.05, w - this.rt); this.rt = w; if (ry && this.onMap() && RunUI.canLook()) RunUI.scrollBy(ry * Math.abs(ry) * 330 * dt);
  },
  // a list an arrow held down walks through: not the map's stops, the street, or a fight outside its menu
  walks() {
    if (Confirm.open || (typeof Naming !== 'undefined' && Naming.open)) return false; if (Options.open || Glossary.open) return !Controls.wait;
    if (App.screen === 'town') return Town.mode !== 'street'; if (App.screen === 'run') return RunUI.mode !== 'map' && !(typeof RoadEv !== 'undefined' && RunUI.mode === 'event' && RoadEv.busy && RoadEv.busy());
    return App.screen === 'fight' && !!Menu.mode && Menu.mode !== 'main';
  },
  rumble(strong, weak, ms) {
    const gp = this.gp, v = gp && gp.vibrationActuator; if (!v || !App.padUsed || Settings.rumble === false || (typeof Away !== 'undefined' && Away.is())) return;
    try { const p = v.playEffect('dual-rumble', { startDelay: 0, duration: Math.round(ms), strongMagnitude: clamp(strong, 0, 1), weakMagnitude: clamp(weak, 0, 1) }); if (p && p.catch) p.catch(() => {}); } catch (e) { /* a pad that can't */ }
  },
  // each frame of a fight: the camera's shake, felt once
  feel(t) { const s = View.shake; if (!s || s === this.shook || t < s.t0) return; this.shook = s; if (t - s.t0 > 0.12) return; this.rumble(s.amp / 9, 0.12 + s.amp / 6, 50 + 900 * Math.min(0.42, s.len || 0.22)); },
};
padPoll = () => PadFeel.poll();
window.addEventListener('gamepaddisconnected', e => {
  if (!App.padUsed || (PadFeel.gp && e.gamepad && e.gamepad.id !== PadFeel.gp.id)) return; PadFeel.down = {}; PadFeel.held = {};
  if (App.screen === 'fight' && App.F && !App.F.over && !Options.open && !LevelShow.on) { Options.open = true; Sfx.play('ui'); }
});
// the keyboard's arrows, held: the browser repeats the key, and here every so often one of the repeats counts
{ let last = 0; window.addEventListener('keydown', e => { if (!e.repeat || e.pad || (e.code !== 'ArrowUp' && e.code !== 'ArrowDown') || !PadFeel.walks()) return; const w = performance.now() / 1000; if (w - last < PadFeel.NEXT) return; last = w; padSend('keydown', e.code); App.padUsed = false; }); }

shownKey = (sk => function (k) {
  if (!App.padUsed) return sk(k);
  if (k === 'ARROWS' || k === 'UP/DOWN') return 'STICK'; if (k === 'WHEEL') return 'R-STICK';
  const c = { SPACE: 'Space', SHIFT: 'ShiftLeft', ESC: 'Escape', TAB: 'Tab', DEL: 'Delete', ENTER: 'Space' }[k] || (/^[A-Z]$/.test(k) ? 'Key' + k : null); return (c && PadFeel.button(c)) || k;
})(shownKey);
// Words that name a key ("Space: block", "Press Q while...", "Q/E: tabs"), as this pad's button. Every sentence the game writes passes through here (nameIn)
const PAD_SAY = new Map();
function padWords(s) {
  if (s.length < 4 || !/Space|Shift|\bEsc\b|\bTab\b|[Aa]rrows|Up\/Down|Q\/E|[Pp]ress [A-Z]\b|Q, W|\([A-Z]\)/.test(s)) return s;
  const P = PAD_NAME, key = P.Space + s; let r = PAD_SAY.get(key); if (r !== undefined) return r; if (PAD_SAY.size > 400) PAD_SAY.clear();
  r = s.replace('Press a number to pick, or use the arrows and Space.', 'Use the stick and Space to pick.').replace(/(Space|Shift) or (the left button|click)/g, '$1').replace(' You can click it too.', '')
    .replace(/\b([Pp]ress) ([A-Z])\b/g, (m, p, k) => {
      // Wrapped text is read again as it is drawn. Keep the A in "Press A"
      // from being read as the keyboard spell key and changed to LT.
      if (k === P.Space || k === P.ShiftLeft) return m;
      const b = k === 'C' || k === 'V' ? P.KeyA : k === 'H' ? P.KeyQ : P['Key' + k];
      return b ? p + ' ' + b : m;
    })
    .replace(/Q, W, E and R/g, () => `${P.KeyQ}, ${P.KeyW}, ${P.KeyE} and ${P.KeyR}`).replace(/Q\/E/g, () => P.KeyE + '/' + P.KeyR).replace(/\bG or Esc\b/g, () => P.ShiftLeft)
    .replace(/(Arrows|Up\/Down)(?: or mouse)?:/g, 'Stick:').replace(/Left\/Right or Tab:/g, () => P.KeyE + '/' + P.KeyR + ':')
    .replace(/\bSpace\b/g, () => P.Space).replace(/(^|[^e] |[^ ])\bShift\b/g, (m, a) => a + P.ShiftLeft).replace(/\bEsc\b/g, () => P.Escape).replace(/\bTab\b/g, () => P.KeyW)
    .replace(/ \(([A-Z])\)/g, (m, k) => (k === 'F' ? ` (${P.KeyF})` : k === 'G' ? ` (${P.KeyG})` : k === 'R' ? ` (${P.KeyR})` : /[PTMNO]/.test(k) ? '' : m));
  PAD_SAY.set(key, r); return r;
}
{
  const up = View.update, pr = PressFeel.pressed; View.update = function (t) { const r = up.apply(this, arguments); PadFeel.feel(t); return r; };
  PressFeel.pressed = function (a, b) { const r = pr.apply(this, arguments); if (b.grade === 'clean') PadFeel.rumble(0.1, 0.55, 45); return r; };
}
Options.rows.splice(Options.rows.findIndex(r => r.label === 'Text speed'), 0, { label: 'Rumble', tab: 'battle', only: () => !!App.padUsed, get: () => (Settings.rumble === false ? 'Off' : 'On'), step() { Settings.rumble = Settings.rumble === false; PadFeel.rumble(0.7, 0.7, 180); }, hint: 'The controller shakes when a hit lands.' });
