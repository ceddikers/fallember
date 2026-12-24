'use strict';
// THE LIGHT GOES ROUND (plan 76 section 3.2, area 5 act 3's rule; 2026-12-24). Data and engine only (tools/check.js loads it in Node); drawn in js/foes/beam.js.
// Every name starts with bm.
//
// The great lens turns, lamp or no lamp, and one place in the turn order is in its light. Not a person, a place: whoever's turn comes up there does half as much
// again with everything they do that turn, hits and heals, theirs or yours. Then the light moves on to another place. So a push, a quick move, a break or a swap
// can put somebody into it or knock somebody out.
//
// F.bm.at: how many turns from now the lit one is (0: it's this turn). bmLit(F, u): u is in the light now. bmWho(F): who stands there as things are.
// For an enemy: bmMove(F, n) moves the place n turns (toward now if below 0), bmToward(F, u, n) moves it n steps toward u's next turn, bmOff(F, turns): nobody's
// lit for that many turns. F.bm.mul: how much more (1.5). KITS[x].bmHit(F, u, actor, dmg): after each hit made in the light. KITS[x].bmAfter(F, u, who): after
// somebody's lit turn. On in fights with someone of the lighthouse (BM_KINDS), or with def.beam.

const BM_KINDS = new Set(['postman', 'shadowplayer', 'glassblower', 'puffins', 'lampmoths', 'tinsailor', 'castaway', 'hornblower']), BM_MUL = 1.5, BM_FAR = 7;
const bmOn = F => !!(F && F.bm && F.bm.on), bmLit = (F, u) => !!(bmOn(F) && u && F.bm.who === u), bmRound = F => Math.max(2, F.units.filter(u => !u.down && !u.passive && !u.off).length);
const bmWho = F => { if (!bmOn(F) || F.bm.dark > 0) return null; if (F.bm.who) return F.bm.who; const L = F.forecast(8); return L[F.bm.at + (F.phase === 'gap' || !F.turn ? -1 : 0)] || null; };
function bmRoll(F) { const B = F.bm, n = bmRound(F); let v; do v = 2 + Math.floor(B.rng() * Math.min(BM_FAR - 2, n + 1)); while (v === B.last && B.rng() < 0.7); B.last = v; B.at = clamp(v + B.shift, 1, BM_FAR); B.shift = 0; }
function bmMove(F, n) { if (!bmOn(F) || !n) return false; const B = F.bm; if (B.who || B.at < 1) B.shift += n; else B.at = clamp(B.at + n, 1, BM_FAR); fightEmit(F, 'bmMove', { n }); return true; }
function bmToward(F, u, n = 1) { if (!bmOn(F)) return false; const B = F.bm, L = F.forecast(8), i = L.findIndex((q, j) => j > 0 && q === u); if (i < 0 || B.at === i) return false; return bmMove(F, Math.sign(i - B.at) * Math.min(n, Math.abs(i - B.at))); }
function bmOff(F, turns) { if (!bmOn(F)) return false; F.bm.dark = Math.max(F.bm.dark, turns); fightEmit(F, 'bmDark', { n: turns }); return true; }
function bmEnd(F) { const B = F.bm, u = B.who; if (!u) return; u.bmM = null; B.who = null; for (const e of F.units) { const K = KITS[e.kind]; if (!e.down && K.bmAfter) K.bmAfter(F, e, u); } fightEmit(F, 'bmPast', { unit: u }); }
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0.apply(this, arguments), on = !!def.beam || F.units.some(u => BM_KINDS.has(u.kind));
    F.bm = { on, at: 0, last: 0, shift: 0, dark: 0, who: null, mul: BM_MUL, n: 0, rng: makeRng((Math.imul((F.seed || 1) + 607, 2654435761)) >>> 0) }; if (on) F.bm.at = def.bmAt || 2 + Math.floor(F.bm.rng() * 2); return F;
  };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const B = F.bm; if (!B || !B.on || F.over) return nt0(F);
    if (B.who) bmEnd(F); if (F.over) return;
    if (B.dark > 0) { if (--B.dark <= 0) bmRoll(F); return nt0(F); }
    if (B.at < 1) bmRoll(F);
    if (--B.at > 0) return nt0(F);
    // the lit place has come up: whoever's turn this is
    const u = typeof turnPick === 'function' ? turnPick(F) : null; if (u) { B.who = u; u.bmM = B.mul; B.n++; fightEmit(F, 'bmLit', { unit: u }); }
    const r = nt0(F); if (B.who && F.turn !== B.who && F.phase !== 'gap') { B.who.bmM = null; B.who = F.turn; if (F.turn) F.turn.bmM = B.mul; } return r;
  };
  const fd0 = fightDamage;
  fightDamage = function (from, to) { const n = fd0.apply(this, arguments); return from.bmM && from.side !== to.side ? Math.max(1, Math.round(n * from.bmM)) : n; };
  // what they mend is half as much again too
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (!bmOn(F)) return fr0(F, a, b); const u = a.actor, d = b.def, heals = u.bmM && (d.heal || d.healParty || d.healAll), m0 = u.st.mag, H = F.units.map(q => q.hp); if (heals) u.st.mag = m0 * u.bmM; let r; try { r = fr0(F, a, b); } finally { if (heals) u.st.mag = m0; }
    if (F.bm.who === u) { let n = 0; F.units.forEach((q, i) => { if (q.side !== u.side && H[i] != null && q.hp < H[i]) n += H[i] - q.hp; }); if (n > 0) { fightEmit(F, 'bmHit', { unit: u, dmg: n }); for (const e of F.units) { const K = KITS[e.kind]; if (!e.down && K.bmHit) K.bmHit(F, e, u, n); } } } return r;
  };
}
// auto-battle and the test bots: a big move in the light is worth more by itself (fightDamage says so); out of it, one that pushes the enemy who is about to be lit
function bmAuto(F, u, id, m, t) { if (!bmOn(F) || !t || t.side !== 'enemy' || bmLit(F, u)) return 0; const w = bmWho(F); return w === t && (m.blows || []).some(b => b.push || b.delay || b.stag > 1) ? 14 : 0; }
{ const late = () => {          // (in Node this file loads before the ones it adds to)
  const a0 = clbAuto; clbAuto = function (F, u, id, m, t) { return a0(F, u, id, m, t) + bmAuto(F, u, id, m, t); };
  const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (bmLit(F, u) && !u.down) add('bmLight'); };
}; if (typeof clbAuto === 'function') late(); else globalThis.BM_LATE = late; }          // (called at the end of trade-moves.js)
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'bmLight', name: 'In the Light', icon: 'bmLight', short: 'Everything they do this turn does 50% more.', full: 'One place in the turn order is lit. Whoever\'s turn comes up there does 50% more with everything they do that turn, hits and heals. It works for enemies too. After that the light moves on to another place. Quick moves, pushes, breaking an enemy and swapping can all change who is standing there when it comes.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
// to try the rule on its own: tools/film.html?fight=a5Beam
if (typeof FIGHTS !== 'undefined') FIGHTS.a5Beam = { name: 'The light goes round', beam: true, bmAt: 1, field: 'towerstair', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'quiet', x: 452, y: FIGHT_Y }] };
