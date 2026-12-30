'use strict';
// (2026-12-30) What the menus ask over and over is worked out once a picture. Each NEW tag went through every skill, lesson, glossary page and blueprint there is
// (the Forge's list: seven times a picture), and every look at the Arena's book asked the browser's store which save is being played. Kept only while one picture
// of the menus is drawn, and dropped the moment anything is saved, so nothing is ever a picture late.
{
  const once = () => {
    let on = false, keys = null, cur = 0;
    const r0 = renderRun, k0 = Fresh.keys, c0 = Slots.cur, s0 = Bank.save, m0 = glossMet;
    renderRun = function () { if (on) return r0.apply(this, arguments); on = true; keys = null; cur = 0; try { return r0.apply(this, arguments); } finally { on = false; keys = null; cur = 0; } };
    Fresh.keys = function () { return (on && keys || (keys = k0.apply(this, arguments))).slice(); };
    Slots.cur = function () { return on ? cur || (cur = c0.apply(this, arguments)) : c0.apply(this, arguments); };
    Bank.save = function () { keys = null; cur = 0; try { return s0.apply(this, arguments); } finally { keys = null; cur = 0; } };
    glossMet = function () { keys = null; try { return m0.apply(this, arguments); } finally { keys = null; } };
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', once); else once();
}
