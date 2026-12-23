'use strict';
// THREE POTS on its own page, for phones (2026-12-23): what the browser needs and the game does not. The game itself is tools/threepots*.js, the same files the real page loads.
const TP_APP = (() => {
  const alone = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true, apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(Array.isArray(r) ? r[0] : r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };          // (iPhones from before 2022)
  // ---- sound. An iPhone lets it start only as the finger comes up, and stops it after a call or when another app plays
  const wake = () => { try { Sfx.start(); const a = Sfx.ac; if (a && a.state !== 'running' && !document.hidden) a.resume(); } catch (e) {} };
  for (const e of ['touchend', 'pointerup', 'click']) document.addEventListener(e, wake, { passive: true });
  // ---- the phone's own way back (the swipe from the edge, the button): one step back in the game, not out of it. A few steps are kept in hand, and a touch puts back the ones
  // used up, because a browser skips over steps that no touch made. On the title it leaves, as it should
  const KEEP = 4; let n = (history.state && history.state.tp) || 0;
  document.addEventListener('pointerup', () => { if (n < KEEP) { n++; try { history.pushState({ tp: n }, ''); } catch (e) {} } });
  addEventListener('popstate', e => {
    const m = (e.state && e.state.tp) || 0, fwd = m > n; n = m; if (fwd) return; const U = TP.ui; if (U.Drag) return; if (U.Peek) { U.Peek = null; return; }
    if (Proto.name === 'tpTitle') { if (n > 0) history.go(-n); return; } Proto.key('Escape'); });
  // ---- the page never scrolls, zooms or offers to save a picture under a held finger
  const still = e => { if (e.cancelable) e.preventDefault(); };
  addEventListener('load', () => { const c = document.getElementById('game'); c.addEventListener('touchstart', still, { passive: false }); c.addEventListener('touchmove', still, { passive: false }); if (window.visualViewport) visualViewport.addEventListener('resize', () => dispatchEvent(new Event('resize'))); });
  for (const e of ['gesturestart', 'dblclick', 'selectstart']) document.addEventListener(e, still, { passive: false });
  // ---- playing with no signal, and from the home screen (sw.js, manifest.webmanifest)
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && !/[?&]nosw/.test(location.search)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => { if (!(navigator.connection && navigator.connection.saveData)) setTimeout(() => r.active && r.active.postMessage('rest'), 12000); }).catch(e => console.warn('offline', e.message)));
  return { canInstall: () => !alone() && (apple || /Android/.test(navigator.userAgent)), how: () => (apple ? 'Tap Share, then Add to Home Screen. It plays full screen and works offline.' : 'In the browser menu, tap Add to Home screen. It plays full screen and works offline.'), wake };
})();
window.TP_APP = TP_APP;
