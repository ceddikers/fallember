'use strict';
// THE SECRET BOSS, FORM 4: WHAT A RALLY IS FOR (2026-12-23): the rules, data only. Loads after nobody4e-moves.js. How it looks: nobody4-heat.js
//
// Every second time you catch the last of what he answers with, everybody strikes him together, whoever it was at (N4_RUSH.each; the engine's own party counter, a.allIn in
// js/engine.js: only the last of it has to be clean). The sixth time that also breaks his guard (N4_RUSH.floor), and he stands there and takes it.
// (Measured before choosing: pressing 95% of everything clean, most rallies still end at 3 or 4 and none got to 10. A prize at 10 would be one nobody sees; every third was still only in half of the fights of a player that good.)
const N4_RUSH = { each: 2, floor: 6 };
const n4RushAt = n => n > 0 && n % N4_RUSH.each === 0;
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const B = a.actor; if (B.side !== 'enemy' || !KITS[B.kind].four || !F.rally || !F.rally.on || F.nobLanded || !b.def.last || b.grade !== 'clean' || b.key !== 'act') return fr0(F, a, b);
    if (!N4_ANS.includes(a.id) && a.id !== 'nobMine' && !(a.id === 'nobTake' && !B.mem.all && !a.n4More)) return fr0(F, a, b);
    const n = F.rally.n + 1; if (n4RushAt(n)) { a.allIn = n; if (n === N4_RUSH.floor && B.stagMax && !B.broken) B.stag = B.stagMax - 0.5; } return fr0(F, a, b);
  };
}
