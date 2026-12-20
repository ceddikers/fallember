'use strict';
// EMBERS OF THE FALLEN (plan 52, area 3 act 3's rule; plan 54 section 4). Data and engine only (tools/check.js loads it in Node); drawn in
// js/foes/fallen.js. Every name starts with fln.
//
// Inside the wound nobody goes out all at once. One of the party who falls leaves their ember burning over them.
//  - On their turn a fighter can call it back, once, without using the turn up: it comes to their hand and goes home, with one press.
//    Clean: they stand up with FLN_CLEAN of their health. In time: FLN_GOOD. Missed: it drops back, and the Focus is spent.
//  - It costs FLN_COST Focus, and each time the same fighter falls again they come back with less.
//  - An ember under the Snuffer's cap (u.flnCap: him) can't be called until it's lifted.
// Only in fights with someone of the wound's (KITS[kind].wound) or with def.fallen.

const FLN_COST = 2, FLN_CLEAN = 0.4, FLN_GOOD = 0.22, FLN_LESS = 0.6;

Object.assign(MOVES, {
  flnCarry: {
    name: 'Carry Them Back', who: 'hero', ranged: true, ally: true, noCut: true, delay: 0, self: true, carries: true,
    hint: 'Their ember comes to your hand: press as it gets there, and they get up. It costs 2 Focus. It doesn\'t use up your turn, but you can only do it once a turn',
    lead: [[0.2, 'tossW', 0.2]],
    blows: [{ at: 0.86, input: 'act', wt: 0, beat: true, keys: [[-0.14, 'tossW', 0.1], [0, 'toss', 0.14, 'in'], [0.14, 'tossF', 0.14, 'out']] }],
    tail: [[0.46, 'idle', 0.26]], end: 0.6,
  },
});

const flnOn = F => !!(F && F.fln && F.fln.on), flnLive = F => (flnOn(F) ? F.units.filter(u => u.side === 'hero' && u.down && !u.copy) : []);
const flnFree = F => flnLive(F).filter(u => !u.flnCap);
const flnCan = (F, u) => !!(u && u.side === 'hero' && !u.down && F.phase === 'menu' && F.turn === u && u.flnTurn !== F.stats.turns && (u.focus || 0) >= FLN_COST && flnFree(F).length);
function flnUncap(F, h, why) { const by = h.flnCap; if (!by) return; h.flnCap = null; by.flnHolds = null; fightEmit(F, 'flnUncap', { unit: h, by, why }); }
function flnCarryBack(F, to) {
  const u = F.turn; if (!flnCan(F, u)) return false; const h = to && flnFree(F).includes(to) ? to : flnFree(F)[0]; u.flnTurn = F.stats.turns; u.focus -= FLN_COST; F.inputs.push([F.t, 'carry', h.id]);
  fightStart(F, u, 'flnCarry', u); const a = F.act; a.fln = h; a.free = true; a.hasted = true; return true;
}
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); F.fln = { on: !!def.fallen || F.units.some(u => KITS[u.kind].wound), back: 0 }; if (def.flnDown) for (const u of F.units) if (u.side === 'hero' && def.flnDown.includes(u.kind)) { u.down = true; u.hp = 0; } return F; };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b);
    if (a.id === 'flnCarry' && a.fln) {
      const h = a.fln, g = b.grade, n = h.flnN || 0, k = (g === 'clean' ? FLN_CLEAN : g === 'good' ? FLN_GOOD : 0) * Math.pow(FLN_LESS, n); a.fln = null;
      if (k && h.down) { h.flnN = n + 1; h.down = false; h.hp = Math.max(1, Math.round(h.hpMax * k)); h.next = F.now + 100 / h.spd; h.stag = 0; h.haste = h.slow = 0; h.fx = {}; F.fln.back++; fightEmit(F, 'flnBack', { unit: h, by: a.actor, heal: h.hp, grade: g }); }
      else fightEmit(F, 'flnMiss', { unit: h, by: a.actor });
    }
    return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) { const a = F.act, r = fe0(F); if (a && a.id === 'flnCarry' && F.phase === 'gap' && !a.actor.down) { F.phase = 'menu'; F.turn = a.actor; } return r; };
  // a cap comes off with whoever put it there, and off anyone who got up some other way
  const fu0 = fightUpdate; fightUpdate = function (F) { if (flnOn(F)) for (const h of F.units) if (h.flnCap && (!h.down || h.flnCap.down)) flnUncap(F, h, 'gone'); return fu0(F); };
}
// auto-battle and the test bots: somebody back on their feet is worth 2 Focus
{
  const bs0 = botStep;
  botStep = function (B) { const F = B.F, u = F.turn; if (F.phase === 'menu' && flnCan(F, u) && !F.script) { if (B.flnAt == null) B.flnAt = F.t + 0.3; if (F.t < B.flnAt) return; B.flnAt = null; if (flnCarryBack(F)) return; } else B.flnAt = null; return bs0(B); };
}
if (typeof autoChoose === 'function') { const ac0 = autoChoose; autoChoose = function (F) { if (flnCan(F, F.turn) && flnCarryBack(F)) return { cmd: 'carry' }; return ac0(F); }; }
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'fallen', name: 'Embers of the Fallen', icon: 'fallen', short: 'Spend 2 Focus on your turn to carry a fallen fighter back.', full: 'Inside the wound, a fighter who falls leaves their ember burning where they fell. On anyone\'s turn, spend 2 Focus to call it back with a press. A clean press brings them back with 40% of their health, a press in time with 22%. It doesn\'t use up the turn. Each time the same fighter falls, they come back with less.' },
  { id: 'flnCap', name: 'Capped', icon: 'flnCap', short: 'The Snuffer\'s cap is on their ember. Land a clean hit on him to get it off.', full: 'The Snuffer has put his cap over this fighter\'s ember, so it can\'t be carried back. Land a clean hit on the Snuffer, or beat him, and the cap comes off.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
