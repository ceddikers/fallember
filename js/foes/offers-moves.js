'use strict';
// MAKE YOURSELF AT HOME (plan 71 section 3.3, area 4 act 2's rule; 2026-12-24). Data and engine only (tools/check.js loads it in Node); drawn in
// js/foes/offers.js. Every name starts with ofr.
//
// The staff can't help it: you are guests.
//  - Once a round somebody on their side offers one of you something nice. It waits beside them until the end of their next turn.
//  - On that turn a key says Thank you. It doesn't use the turn up (but sitting down in the chair does). Leaving it there costs nothing.
//  - Each thank-you counts. The third in one fight and that fighter is staying: they get into bed and miss the rest of it. After a win they
//    wake up with full HP. The last one standing never goes to bed.
//  - Every gift but the biscuit has a catch of its own as well (OFR below).
// u.ofr: { id, by } waiting for them. u.ofrN: how many they've taken. u.ofrBed: in bed. On in fights with someone of the harbour town (OFR_KINDS), or with def.offers.
// For an enemy's own moves: ofrGive(F, u, id, by). A kit can say ofrNo (it never offers anything) or ofrFav (the gift it likes to give).

const OFR_KINDS = new Set(['porter', 'laundress', 'bellboy', 'cook', 'barber', 'nightclerk', 'bathhand', 'bandfiddle', 'bandcello', 'banddrum', 'host']);
const OFR_BED = 3;
const OFR = {
  biscuit: { name: 'A Biscuit', text: '+2 Focus' },
  soup: { name: 'A Bowl of Soup', text: 'Focus to full. Takes 30% more damage for 2 turns' },
  chair: { name: 'A Chair', text: 'Heals 30% of max HP. Sitting down uses the turn' },
  coat: { name: 'A Warm Coat', text: 'A shield worth 25% of max HP. Slowed for 2 turns' },
  song: { name: 'A Song', text: 'Clears every bad status and heals 10%. The enemies like it too: they heal 4%' },
};
const OFR_ORDER = ['biscuit', 'soup', 'chair', 'coat', 'song'];
const ofrOn = F => !!(F && F.ofr && F.ofr.on), ofrCan = (F, u) => !!(ofrOn(F) && u && u.side === 'hero' && !u.down && u.ofr && F.phase === 'menu' && F.turn === u);
const ofrRound = F => Math.max(1, F.units.filter(u => !u.down && !u.passive && !u.off).length);
const ofrLast = (F, u) => F.living('hero').filter(h => h !== u && !h.off).length === 0;

function ofrGive(F, u, id, by) {
  if (!ofrOn(F) || !u || u.down || u.side !== 'hero') return false;
  const O = F.ofr, L = OFR_ORDER.filter(k => k !== O.last); if (!OFR[id]) id = L[Math.floor(O.rng() * L.length)]; O.last = id;
  u.ofr = { id, by: by || null, t0: F.t, seen: 0 }; fightEmit(F, 'ofrGive', { unit: u, by: by || null, id }); return true;
}
function ofrPick(F) {
  const O = F.ofr, H = F.living('hero').filter(h => !h.ofr && !h.off), E = F.living('enemy').filter(e => !e.off && !e.passive && !KITS[e.kind].ofrNo); if (!H.length || !E.length) return;
  const fresh = H.filter(h => h !== O.who), P = fresh.length ? fresh : H, u = P[Math.floor(O.rng() * P.length)], by = E[Math.floor(O.rng() * E.length)], fav = KITS[by.kind].ofrFav; O.who = u;
  ofrGive(F, u, fav && fav !== O.last && O.rng() < 0.6 ? fav : null, by);
}
// yes please
function ofrTake(F) {
  const u = F.turn; if (!ofrCan(F, u)) return false; const id = u.ofr.id; u.ofr = null; u.ofrN = (u.ofrN || 0) + 1; F.inputs.push([F.t, 'thanks']);
  const heal = k => { const n = Math.min(u.hpMax - u.hp, Math.ceil(u.hpMax * k)); if (n > 0) { u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); } };
  if (id === 'biscuit') fightGain(u, 2);
  if (id === 'soup') { fightGain(u, FOCUS_MAX); fightAfflict(F, u, 'vuln', { n: 2 }); }
  if (id === 'chair') heal(0.3);
  if (id === 'coat') { const n = Math.ceil(u.hpMax * 0.25); u.ward = { n: (u.ward ? u.ward.n : 0) + n, max: (u.ward ? u.ward.n : 0) + n, by: -9 }; u.slow = Math.max(u.slow || 0, 2); }
  if (id === 'song') { for (const k of Object.keys(u.fx || {})) if (FX[k] && FX[k].bad && !FX[k].noCure) { delete u.fx[k]; fightEmit(F, 'fxEnd', { unit: u, id: k, how: 'song' }); } u.slow = 0; u.bleed = 0; heal(0.1); for (const e of F.living('enemy')) { const n = Math.min(e.hpMax - e.hp, Math.ceil(e.hpMax * 0.04)); if (n > 0) { e.hp += n; fightEmit(F, 'heal', { unit: e, heal: n }); } } }
  fightEmit(F, 'ofrTake', { unit: u, id, n: u.ofrN });
  // Taking a seat spends this hero's turn without going through fightEndAction.
  const go = (gap, delay) => { u.stunGuard = false; u.next = F.now + (100 / u.spd) * delay; F.turn = null; F.phase = 'gap'; F.gapT = F.t + gap; };
  if (u.ofrN >= OFR_BED && !ofrLast(F, u)) { u.ofrBed = true; u.down = true; u.fx = {}; u.slow = 0; u.static = 0; u.brace = false; fightEmit(F, 'ofrBed', { unit: u }); go(2.0, 1); }
  else if (id === 'chair') go(1.3, 1);
  return true;
}
// up they get (after a win, or someone raised them)
function ofrWake(F, full) { for (const u of F.units.concat(F.bench || [])) if (u.ofrBed) { u.ofrBed = false; if (full) { u.down = false; u.hp = u.hpMax; fightEmit(F, 'ofrWake', { unit: u }); } } }

{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0.apply(this, arguments), on = !!def.offers || F.units.some(u => OFR_KINDS.has(u.kind));
    F.ofr = { on, left: 1, last: null, who: null, rng: makeRng((Math.imul((F.seed || 1) + 211, 2654435761)) >>> 0) };
    if (on && def.ofrN) for (const u of F.units) if (def.ofrN[u.kind] != null) u.ofrN = def.ofrN[u.kind];          // (for the films)
    if (on && def.ofrId) { const h = F.units.find(u => u.side === 'hero'); if (h) h.ofr = { id: def.ofrId, by: null, t0: 0, seen: 0 }; }
    return F;
  };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const O = F.ofr, was = F.turn; if (!O || !O.on) return nt0(F);
    if (was && was.ofr && was.ofr.seen) { was.ofr = null; fightEmit(F, 'ofrGone', { unit: was }); }          // (their turn went by: it's cleared away)
    for (const u of F.units.concat(F.bench || [])) if (u.ofrBed && !u.down) { u.ofrBed = false; u.ofrN = 0; fightEmit(F, 'ofrWake', { unit: u }); }          // (a Rising Ash got them up)
    if (!F.over && --O.left < 0) { O.left = ofrRound(F) - 1; ofrPick(F); }
    const r = nt0(F), u = F.turn; if (u && u.ofr) u.ofr.seen = 1; return r;
  };
  const sw0 = fightSwap;
  fightSwap = function (F, out, inn) { const r = sw0(F, out, inn); if (r && ofrOn(F)) { if (out.ofr) { inn.ofr = out.ofr; inn.ofr.seen = 0; out.ofr = null; } } return r; };
  const fe0 = fightEndAction;
  fightEndAction = function (F) { const r = fe0(F); if (F.over === 'won' && ofrOn(F)) ofrWake(F, true); return r; };
}
// ---------------------------------------------------------------- auto-battle and the test bots: they take two, and only when it helps
function ofrWant(F, u) {
  const o = u.ofr; if (!o || (u.ofrN || 0) >= OFR_BED - 1) return false; const f = u.hp / u.hpMax, bad = Object.keys(u.fx || {}).filter(k => FX[k] && FX[k].bad).length + (u.slow ? 1 : 0);
  return o.id === 'biscuit' ? u.focus <= 5 : o.id === 'soup' ? u.focus <= 2 && f > 0.45 : o.id === 'chair' ? f < 0.45 : o.id === 'coat' ? f < 0.65 && !u.ward : bad >= 1 && F.living('enemy').every(e => e.hp > e.hpMax * 0.96 || bad >= 2);
}
{
  const bs0 = botStep;
  botStep = function (B) {
    const F = B.F, u = F.turn; if (F.phase === 'menu' && !F.script && ofrCan(F, u) && ofrWant(F, u)) { if (B.ofrAt == null) B.ofrAt = F.t + 0.3; if (F.t < B.ofrAt) return; B.ofrAt = null; if (ofrTake(F)) return; } else B.ofrAt = null;
    return bs0(B);
  };
  if (typeof autoChoose === 'function') { const ac0 = autoChoose; autoChoose = function (F) { const u = F.turn; if (ofrCan(F, u) && ofrWant(F, u)) { ofrTake(F); if (F.phase !== 'menu') return { cmd: 'thanks' }; } return ac0(F); }; }
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'ofrN', name: 'Making Themselves at Home', icon: 'ofrN', short: 'Has taken this many gifts. At 3 they go to bed for the rest of the fight.', full: 'The staff offer a fighter a gift once a round. Taking it helps and does not use the turn (a chair does). A fighter who takes a third gift goes to bed until the fight is over or a Rising Ash gets them up. If the party wins, they wake up with full HP. The last fighter standing never goes to bed.' },
  { id: 'ofrHas', name: 'An Offer', icon: 'ofrHas', short: 'A gift is waiting for them. They can take it on their turn, or leave it.', full: 'One of the staff has put a gift beside this fighter. On their turn they can take it with a key. If they do not, it is cleared away.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
{ const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (!ofrOn(F) || u.down) return; if (u.ofrN > 0) add('ofrN', u.ofrN); if (u.ofr) add('ofrHas'); }; }
// to try the rule on its own: tools/film.html?fight=a4Offer
if (typeof FIGHTS !== 'undefined') FIGHTS.a4Offer = { name: 'Make yourself at home', offers: true, field: 'nightsquare', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], ofrN: { hero: 2, mage: 2, duelist: 2 }, enemies: [{ kind: 'quiet', x: 452, y: FIGHT_Y }] };
