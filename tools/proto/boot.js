'use strict';
// Starts the concept (tools/proto/index.html) instead of the game. ?start=gate|menu|map|fight|party|...
// ?film=1&keys=0.8:ArrowDown,1.4:Enter&len=6&fps=20: plays the keys on its own clock and puts every frame in
// <pre id="frames"> for tools/mkproto.py.
window.removeEventListener('load', boot);
Store.canWrite = false;
window.addEventListener('load', () => {
  try { Store.load(); Bank.load(); if (typeof baseGearGive === 'function') baseGearGive(); applyArts(); } catch (e) {}
  App.canvas = document.getElementById('game'); App.ctx = App.canvas.getContext('2d');
  view.s = 1; view.ox = 0; view.oy = 0;
  App.noHud = true; App.live = true;
  const Q = new URLSearchParams(location.search), FILM = Q.has('film') || Q.has('stream');
  Proto.canvas = App.canvas; Proto.film = FILM; Proto.you = Q.has('you') ? Q.get('you') === '1' : !FILM; if (Q.has('easy')) Proto.easy = +Q.get('easy'); Proto.debugHits = Q.has('hits');
  if (Q.has('layout')) MenuScr.layout = +Q.get('layout');
  if (Q.has('dest')) GateScr.dest = +Q.get('dest');
  loadNewArt(); PicArt.warm('half.'); PicArt.warm('full.'); PicArt.warm('cutin.'); PicArt.warm('face.');
  const start = Q.get('start') || 'gate', arg = start === 'fight' ? { type: Q.get('type') || 'fight', node: [+(Q.get('row') || 2), 0] } : start === 'map' ? { fresh: true } : null;
  const ready = () => Object.keys(PORTRAIT_ART).filter(n => /^(half|full|cutin)\./.test(n)).every(n => PicArt.get(n)) && newArtReady();
  if (Q.has('stream')) { const go = () => ready() ? protoStream(start, arg, Q) : setTimeout(go, 50); go(); return; }
  if (FILM) {
    const fps = +(Q.get('fps') || 20), len = +(Q.get('len') || 6), keys = (Q.get('keys') || '').split(',').filter(Boolean).map(s => { const [a, b] = s.split(':'); return [+a, b]; });
    const every = +(Q.get('every') || 1);
    const go = () => {
      if (!ready()) return setTimeout(go, 50);
      Proto.swap(start, arg);
      if (Q.has('ehp') && App.F) for (const u of App.F.units) if (u.side === 'enemy') u.hp = Math.max(1, Math.round(u.hpMax * +Q.get('ehp')));
      const out = [];
      for (let f = 0; f <= len * fps; f++) {
        for (const k of keys) if (k[0] <= f / fps && !k.done) { k.done = true; Proto.key(k[1]); }
        Proto.step(f ? 1 / fps : 0); Proto.draw();
        if (f % every === 0) { const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(App.canvas, 0, 0, 640, 360); out.push(c.toDataURL('image/png')); }
      }
      const pre = document.createElement('pre'); pre.id = 'frames'; pre.textContent = out.join('\n'); document.body.appendChild(pre);
    };
    go();
    return;
  }
  addEventListener('keydown', e => {
    Sfx.start();
    if (e.repeat) return;
    if (/^(Arrow|Space|Enter|Escape|Tab|Key|Digit|Backspace)/.test(e.code)) e.preventDefault();
    Proto.key(e.code);
  });
  addEventListener('mousedown', () => Sfx.start());
  // the mouse, in the sheet's 640 x 360 pixels (the canvas is fitted to the window, letterboxed)
  const toSheet = e => { const r = App.canvas.getBoundingClientRect(), s = Math.min(r.width / 1280, r.height / 720), ox = (r.width - 1280 * s) / 2, oy = (r.height - 720 * s) / 2; return [(e.clientX - r.left - ox) / s / 2, (e.clientY - r.top - oy) / s / 2]; };
  App.canvas.addEventListener('mousemove', e => {
    [Mouse.x, Mouse.y] = toSheet(e);
    const h = hitAt(Mouse.x, Mouse.y);
    if (h && h.id !== Mouse.hoverId && !Proto.trans) h.to();
    Mouse.hoverId = h ? h.id : null;
  });
  App.canvas.addEventListener('mouseleave', () => { Mouse.x = Mouse.y = -99; Mouse.hoverId = null; });
  App.canvas.addEventListener('click', e => {
    [Mouse.x, Mouse.y] = toSheet(e);
    const h = hitAt(Mouse.x, Mouse.y);
    if (!h || Proto.trans) return;
    if (h.id !== Mouse.hoverId) h.to();
    Mouse.hoverId = h.id;
    (h.click || (() => Proto.key('Enter')))();
  });
  App.canvas.addEventListener('contextmenu', e => { e.preventDefault(); Proto.key('Escape'); });
  let wheelT = 0;
  App.canvas.addEventListener('wheel', e => { e.preventDefault(); const now = performance.now(); if (now - wheelT < 90) return; wheelT = now; Proto.key(e.deltaY > 0 ? 'ArrowDown' : 'ArrowUp'); }, { passive: false });
  Proto.swap(start, arg);
  let last = performance.now();
  const loop = now => { Proto.step(Math.min(0.05, (now - last) / 1000)); last = now; Proto.draw(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  App.canvas.focus();
});
