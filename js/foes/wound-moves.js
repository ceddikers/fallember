'use strict';
// INSIDE THE WOUND, WHAT TAKES ALL OF ITS ENEMIES AT ONCE (area 3 act 3, plan 54). Loaded after the rest of them: in the game by its script tag, in the node
// tools by its name. Here: their statuses and what auto-battle thinks of them, gathered up, and a few fights of two for the test pages.
{
  const s0 = clbStatuses, a0 = clbAuto, has = L => L.filter(f => typeof f === 'function');
  const S = has([typeof slpStatuses !== 'undefined' && slpStatuses, typeof oflStatuses !== 'undefined' && oflStatuses, typeof twsStatuses !== 'undefined' && twsStatuses, typeof ctrStatuses !== 'undefined' && ctrStatuses, typeof rgwStatuses !== 'undefined' && rgwStatuses, typeof splStatuses !== 'undefined' && splStatuses, typeof qutStatuses !== 'undefined' && qutStatuses]);
  const A = has([typeof slpAuto !== 'undefined' && slpAuto, typeof oflAuto !== 'undefined' && oflAuto, typeof snfAuto !== 'undefined' && snfAuto, typeof ctrAuto !== 'undefined' && ctrAuto, typeof rgwAuto !== 'undefined' && rgwAuto, typeof splAuto !== 'undefined' && splAuto]);
  clbStatuses = function (F, u, add) { s0(F, u, add); if (u.flnCap) add('flnCap'); for (const f of S) f(F, u, add); };
  clbAuto = function (F, u, id, m, t) { let v = a0(F, u, id, m, t); for (const f of A) v += f(F, u, id, m, t) || 0; return v; };
  const two = (a, b) => Object.assign({}, FIGHTS.snufferAct, { name: 'Two of them', enemies: [{ kind: a, x: 440, y: FIGHT_Y + 12 }, { kind: b, x: 494, y: FIGHT_Y - 26 }] });
  if (FIGHTS.snufferAct) { FIGHTS.woundPlantSing = two('swordplanter', 'cantor'); FIGHTS.woundCapRing = two('snuffer', 'ringwalker'); FIGHTS.woundQuietCap = two('quiet', 'snuffer'); }
}
