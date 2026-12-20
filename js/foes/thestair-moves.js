'use strict';
// THE LAST CLIMB, WHAT TAKES ALL OF ITS ENEMIES AT ONCE (area 3 act 1, plan 54). Loaded after the rest of them: in the game by its script tag, in the node tools by its name.

// the hard pair: one of you stuck in place while the count climbs
FIGHTS.bdcGate = { name: 'The Chain Warden and the Bead Counter', field: 'laststair', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'chainwarden', x: 440, y: FIGHT_Y + 14 }, { kind: 'beadcounter', x: 528, y: FIGHT_Y - 14 }] };
if (typeof withParty === 'function') FIGHTS.bdcGateAct = withParty(FIGHTS.bdcGate, [{ kind: 'mage' }, { kind: 'duelist' }], []);
// the climb's own icons and what Auto knows, all together (the first two's are in glowmaw-moves.js)
{
  const s0 = clbStatuses, a0 = clbAuto, S = [cwdStatuses, bdcStatuses, lmtStatuses, swpStatuses, rmpStatuses, gltStatuses], A = [cwdAuto, bdcAuto, swpAuto, rmpAuto];
  clbStatuses = function (F, u, add) { s0(F, u, add); for (const f of S) f(F, u, add); };
  clbAuto = function (F, u, id, m, t) { let v = a0(F, u, id, m, t); for (const f of A) v += f(F, u, id, m, t); return v; };
}
