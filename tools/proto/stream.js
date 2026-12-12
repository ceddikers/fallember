'use strict';
// ?stream=1&secs=110&easy=0.06: plays the concept like a person would (tools/proto-film-drive.js films it).
// A walk through the Gate, Party, Status and Gear, setting out, the map, a fight with the menus and presses, the pause
// menu, and a second fight. Each frame is kept as a JPEG in FR.frames for the driver to collect (30 a second).
function protoStream(start, arg, Q) {
  const FPS = 30, SECS = +(Q.get('secs') || 110);
  const FR = window.FR = { frames: [], n: 0, done: false, log: [], errs: [] };
  addEventListener('error', e => FR.errs.push(String(e.message) + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  snd.mute = true;
  let T = 0, last = 0, seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const press = k => { Proto.key(k); last = T; FR.log.push(T.toFixed(1) + ' ' + k + ' on ' + Proto.name); };
  // the walk: [seconds after the last key, key] or a step that waits for something
  const W = (d, k) => ({ d, k });
  const plan = [
    W(2.8, 'ArrowDown'), W(0.7, 'ArrowDown'), W(1.0, 'Enter'),                    // Gate: down to Party
    W(1.8, 'ArrowRight'), W(1.3, 'ArrowRight'), W(1.6, 'Enter'),                   // Party: look along, open Status
    W(2.2, 'KeyE'), W(2.0, 'Escape'), W(1.4, 'Escape'),                             // Status, next fighter, back to the Gate
    W(1.2, 'ArrowDown'), W(1.0, 'Enter'),                                           // Gear
    W(1.8, 'ArrowRight'), W(1.5, 'ArrowRight'), W(1.2, 'Enter'), W(1.8, 'Escape'),
    W(1.2, 'ArrowUp'), W(0.35, 'ArrowUp'), W(0.35, 'ArrowUp'), W(1.0, 'Enter'),     // Set out
    W(4.2, 'Enter'),                                                                 // the party leaves town: on to the map
    { map: 1 }, { fight: 1 },
    W(4.0, 'Escape'), W(1.4, 'ArrowDown'), W(0.8, 'ArrowDown'), W(0.8, 'ArrowDown'), W(0.8, 'ArrowDown'), W(1.0, 'Enter'),   // pause menu: Boons
    W(1.6, 'ArrowRight'), W(1.2, 'ArrowRight'), W(1.6, 'Escape'), W(1.4, 'Escape'),
    { map: 1 }, { fight: 1 }, W(3.5, 'Escape'), { end: 1 },
  ];
  let pi = 0, mapAt = -1, fs = null;
  function fightStep() {
    const S = FightScr, M = S.menu;
    if (S.overT !== null) { if (Proto.t > S.overT + 3.2 && T - last > 1) { press('Enter'); return true; } return false; }
    if (!M) { fs = null; return false; }
    if (!fs || fs.M !== M) fs = { M, plan: rnd() < 0.5 ? 'skill' : 'attack', t0: T };
    const wait = T - last, age = T - fs.t0;
    if (age < 1.1 || wait < 0.75) return false;
    if (M.denyT && Proto.t - M.denyT < 0.4) return false;
    if (M.mode === 'main') {
      if (fs.plan === 'skill' && !fs.tried) { if (M.sel !== 1) press('ArrowDown'); else { fs.tried = 1; press('Enter'); } }
      else if (M.sel !== 0) press('ArrowUp'); else press('Enter');
    } else if (M.mode === 'skills') {
      if (!fs.picked) { fs.picked = 1; const n = Math.floor(rnd() * 3); fs.down = n; }
      if (fs.down > 0) { fs.down--; press('ArrowDown'); } else press('Enter');
      if (M.denyT && Proto.t - M.denyT < 0.1) { fs.plan = 'attack'; press('Escape'); }
    } else if (M.mode === 'target') {
      if (!fs.aimed && M.targets.length > 1 && rnd() < 0.6) { fs.aimed = 1; press('ArrowRight'); } else press('Enter');
    } else press('Escape');
    return false;
  }
  function act() {
    const p = plan[pi]; if (!p) return;
    if (Proto.trans) return;
    if (p.k) { if (T - last >= p.d) { press(p.k); pi++; } return; }
    if (p.end) { if (T - last > 2.5) FR.done = true; return; }
    if (p.map) {
      if (Proto.name !== 'map' || MapScr.travel) return;
      if (mapAt < 0) mapAt = T;
      const N = MapScr.next(), r = MapScr.at[0] + 1, want = N.findIndex(j => P_MAP_ROWS[r][j] === 'fight');
      if (T - mapAt < 2.6 || T - last < 0.9) return;
      if (want >= 0 && MapScr.sel % N.length !== want) { press('ArrowRight'); return; }
      press('Enter'); mapAt = -1; pi++; return;
    }
    if (p.fight) { if (Proto.name !== 'fight') return; if (fightStep()) pi++; }
  }
  Proto.swap(start, arg);
  const tick = () => {
    act();
    Proto.step(1 / FPS); Proto.draw(); T += 1 / FPS;
    FR.frames.push(App.canvas.toDataURL('image/jpeg', 0.9)); FR.n++;
    if (FR.n >= SECS * FPS) FR.done = true;
  };
  const ch = new MessageChannel();
  ch.port1.onmessage = () => {
    const t0 = performance.now();
    try { while (!FR.done && FR.frames.length < 90 && performance.now() - t0 < 50) tick(); } catch (e) { FR.errs.push('driver: ' + e.message + ' ' + String(e.stack).split('\n')[1]); FR.done = true; }
    if (!FR.done) setTimeout(() => ch.port2.postMessage(0), FR.frames.length >= 90 ? 30 : 0);
  };
  FR.take = () => { const f = FR.frames; FR.frames = []; return f; };
  FR.go = () => { setTimeout(() => ch.port2.postMessage(0), 100); return App.canvas.width + 'x' + App.canvas.height; };
}
