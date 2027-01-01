'use strict';
// WET SAND (plan 71 section 3.3, area 4 act 1's rule; 2026-12-24). Data and engine only (tools/check.js loads it in Node); drawn in js/foes/wetsand.js.
// Every name starts with ws.
//
// Everyone stands on wet sand, both sides.
//  - A fighter who is hit without a clean block sinks one step (one a move, however many hits it has). Three steps at most.
//  - Each step makes the wait for their next turn WS_SLOW longer.
//  - Going at an enemy on foot pulls them out. So does Brace, and so does being swapped. A pair move pulls both out.
//  - Enemies sink too: a heavy hit drives them down a step, and at three they're stuck, their next turn is pushed back by a whole wait (a boss half),
//    and they pull themselves out. A turn of their own frees them one step.
//  - A kit can say no: wsNo (it flies, or it lives in the sand). wsMax: how far it goes down.
// u.ws is the step. On in fights with someone of the dry sea (WS_KINDS), or with def.wetsand.

const WS_KINDS = new Set(['flatfoot', 'lampcrab', 'barnacle', 'sandray', 'gull', 'figurehead', 'captain', 'heron', 'pilot']);
const WS_MAX = 3, WS_SLOW = 0.1, WS_HEAVY = 1.15;          // (WS_HEAVY: a blow of the party's this heavy (wt) or a clean finisher drives them down)

const wsOn = F => !!(F && F.wsOn), wsStep = u => (u && u.ws) || 0;
const wsCan = u => !!u && !u.down && !u.off && !u.passive && !KITS[u.kind].wsNo && !(typeof pulHigh === 'function' && pulHigh(u));
// down n steps. Returns how many it went
function wsSink(F, u, n = 1) {
  if (!wsOn(F) || !wsCan(u) || (typeof pltSafe === 'function' && pltSafe(F, u))) return 0;          // (by the Pilot's lantern: js/foes/pilot-moves.js)
  const top = KITS[u.kind].wsMax || WS_MAX, was = wsStep(u); u.ws = Math.min(top, was + n); const d = u.ws - was;
  if (d) { if (u.side === 'hero') u.next += (100 / u.spd) * WS_SLOW * d; fightEmit(F, 'wsSink', { unit: u, step: u.ws, n: d }); }
  if (u.side === 'enemy' && u.ws >= top && !u.wsStuck) { u.wsStuck = true; const p = fightPush(F, u, 1, 'push'); fightEmit(F, 'wsStuck', { unit: u, push: p }); }
  return d;
}
function wsFree(F, u, n = 9) { if (!u || !wsStep(u)) return false; u.ws = Math.max(0, u.ws - n); if (!u.ws) u.wsStuck = false; fightEmit(F, 'wsFree', { unit: u, step: u.ws }); return true; }
// does this move take them over there on their own feet?
const wsRuns = m => !m.ranged && !m.ally && !m.self && (m.blows || []).some(b => !b.beat);

{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0.apply(this, arguments); F.wsOn = !!def.wetsand || F.units.some(u => WS_KINDS.has(u.kind)); if (!F.wsOn) return F;
    if (def.wsAt) for (const u of F.units) if (def.wsAt[u.kind]) u.ws = def.wsAt[u.kind];          // (for the films)
    const d0 = F.delayOf; F.delayOf = function (m, u) { return d0.apply(this, arguments) * (1 + WS_SLOW * (wsRuns(m) ? 0 : wsStep(u || F.turn))); };
    return F;
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const r = fs0(F, actor, moveId, target); if (!wsOn(F)) return r; const m = MOVES[moveId], a = F.act;
    if (actor.side === 'hero' && wsStep(actor) && (wsRuns(m) || moveId === 'brace' || m.pair)) wsFree(F, actor);
    if (a && a.partner && wsStep(a.partner)) wsFree(F, a.partner);
    if (actor.side === 'enemy') a.wsHit = new Set();
    return r;
  };
  const br0 = fightBrace;
  fightBrace = function (F, u) { const r = br0.apply(this, arguments); if (wsOn(F)) wsFree(F, u); return r; };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) { const r = nt0(F), u = F.turn; if (wsOn(F) && u && u.side === 'enemy' && wsStep(u)) wsFree(F, u, u.wsStuck ? 9 : 1); return r; };
  const sw0 = fightSwap;
  fightSwap = function (F, out, inn) { const r = sw0(F, out, inn); if (r && wsOn(F)) { out.ws = 0; inn.ws = 0; } return r; };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const t = a.target, hp0 = t ? t.hp : 0, r = fr0(F, a, b); if (!wsOn(F) || !t || t.down) return r;
    if (a.actor.side === 'enemy' && b.input === 'guard' && !b.def.beat && b.grade !== 'clean' && a.target === t) { const S = a.wsHit || (a.wsHit = new Set()); if (!S.has(t) && !a.move.wsNo) { S.add(t); wsSink(F, t, 1); } }
    if (a.actor.side === 'hero' && t.side === 'enemy' && t.hp < hp0 && !a.wsHeavy && (b.def.wt || 0) >= WS_HEAVY && b.grade !== 'miss' && b.grade !== 'wrong') { a.wsHeavy = true; wsSink(F, t, 1); }
    return r;
  };
}

if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'wsDeep', name: 'Sinking', icon: 'wsDeep', short: 'Down in the wet sand. Each step makes the wait for the next turn 10% longer.', full: 'A hit that is not blocked CLEAN drives this fighter a step down into the wet sand, three at most. Each step makes the wait for their next turn 10% longer. Any attack that runs up to an enemy pulls them out, and so do Brace and being swapped.' },
  { id: 'wsFoe', name: 'Sinking', icon: 'wsDeep', short: 'Sinking in wet sand. At three steps it is stuck and its turn comes much later.', full: 'Heavy hits drive an enemy a step down into the wet sand. At three steps it is stuck: its next turn is pushed back by up to 75% of a turn (elites 50%, bosses 30%), and then it is all the way out. Before that it gets one step back out each time its turn comes.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
{
  const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (wsOn(F) && !u.down && wsStep(u)) add(u.side === 'hero' ? 'wsDeep' : 'wsFoe', wsStep(u)); };
  // auto-battle: two or three steps down, going at them on foot is worth more
  const a0 = clbAuto; clbAuto = function (F, u, id, m, t) { let v = a0(F, u, id, m, t); if (wsOn(F) && u.side === 'hero' && wsStep(u) >= 2 && wsRuns(m)) v += 0.12 * wsStep(u); return v; };
}
// to try the rule on its own: tools/film.html?fight=a4Wet
if (typeof FIGHTS !== 'undefined') FIGHTS.a4Wet = { name: 'Wet sand', wetsand: true, field: 'seafloor', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], wsAt: { hero: 1, mage: 3, archer: 2, quiet: 2 }, enemies: [{ kind: 'quiet', x: 452, y: FIGHT_Y }] };
