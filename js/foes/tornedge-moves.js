'use strict';
// THE TORN EDGE, WHAT TAKES ALL OF ITS ENEMIES AT ONCE (area 3 act 2, plan 54). Loaded after the rest of them: in the game by its script tag, in the node tools by its name.
{
  const s0 = clbStatuses, a0 = clbAuto, has = L => L.filter(f => typeof f === 'function');
  const S = has([pulStatuses, rtgStatuses, typeof tthStatuses !== 'undefined' && tthStatuses, typeof cblStatuses !== 'undefined' && cblStatuses, typeof cgnStatuses !== 'undefined' && cgnStatuses, typeof skfStatuses !== 'undefined' && skfStatuses, typeof svyStatuses !== 'undefined' && svyStatuses, typeof dvrStatuses !== 'undefined' && dvrStatuses]);
  const A = has([rtgAuto, typeof tthAuto !== 'undefined' && tthAuto, typeof cblAuto !== 'undefined' && cblAuto, typeof cgnAuto !== 'undefined' && cgnAuto, typeof skfAuto !== 'undefined' && skfAuto, typeof svyAuto !== 'undefined' && svyAuto, typeof dvrAuto !== 'undefined' && dvrAuto]);
  clbStatuses = function (F, u, add) { s0(F, u, add); for (const f of S) f(F, u, add); };
  clbAuto = function (F, u, id, m, t) { let v = a0(F, u, id, m, t); for (const f of A) v += f(F, u, id, m, t) || 0; return v; };
}
