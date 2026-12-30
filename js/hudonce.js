'use strict';
// (2026-12-30) Everybody's statuses are worked out once a picture. The interface asks for the same list eight or nine times (the icons, their room, the tag over a head),
// and each time the question went through some forty bosses and pieces of equipment that add their own. It goes round all of those: the last of them (the rival, the
// dancer, the smith) add theirs once the page is ready, so this waits for that too. Everybody gets a copy, to do with as they like.
{
  const once = () => {
    let L = null; const u0 = unitStatuses, h0 = drawHud;
    unitStatuses = Object.assign(function (F, u) { if (!L) return u0.apply(this, arguments); let q = L.get(u); if (!q) L.set(u, q = u0.apply(this, arguments)); return q.slice(); }, u0);
    drawHud = Object.assign(function () { L = new Map(); try { return h0.apply(this, arguments); } finally { L = null; } }, h0);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', once); else once();
}
