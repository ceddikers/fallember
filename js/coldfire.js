'use strict';
// ASH'S FIRE, OUT (docs/plan/82-area-5-acts-2-and-3.md, section 5.2; 2026-12-25). The rival asks him to put it out, and for as long as he's in the fight there's no flame on
// Ash's sword or in anything he does. Every move's the same. What's left of the fire is the air it moved: white where the edge goes, a bit of gray after it, and gone.
// The colors are swapped in the lists that the fire's drawn from, only while such a fight is being drawn, so a campfire on the way home is still a campfire.
const COLD_KINDS = new Set(['rival4']);
(function () {
  if (typeof View === 'undefined' || typeof BLAZE_RGBA === 'undefined' || typeof blazePal !== 'function') return;
  const AIR = blazePal([[0.9, '#ffffff', 0.85], [0.76, '#eaf2fc', 0.5], [0.6, '#c0cede', 0.28], [0.44, '#98a8c0', 0.14], [0.3, '#7888a4', 0.06], [0.18, '#5c6c88', 0.02], [0.1, '#485470', 0]]), LIST = [];
  // each list keeps its own steps (how hot a pixel has to be) and takes the nearest cold color
  const pack = L => L.map(r => [r[0], (AIR.find(q => r[0] >= q[0] - 0.02) || AIR[AIR.length - 1])[1]]), both = (L, cold) => LIST.push({ L, hot: L.slice(), cold });
  both(BLAZE_RGBA, pack(BLAZE_RGBA)); if (typeof BLAZE_C01_RGBA !== 'undefined') both(BLAZE_C01_RGBA, pack(BLAZE_C01_RGBA)); if (typeof EMBER_RGBA !== 'undefined') both(EMBER_RGBA, pack(EMBER_RGBA));
  if (typeof EMB !== 'undefined') both(EMB, ['#141a26', '#3c485c', '#8494ac', '#b8c8dc', '#e8f0fa', '#ffffff']);
  const set = k => { for (const q of LIST) for (let i = 0; i < q.L.length; i++) q.L[i] = q[k][i]; }, cold = V => !!(V && V.F && V.F.units && V.F.units.some(u => COLD_KINDS.has(u.kind)));
  const d0 = View.draw; View.draw = function () { if (!cold(this)) return d0.apply(this, arguments); set('cold'); try { return d0.apply(this, arguments); } finally { set('hot'); } };
})();
