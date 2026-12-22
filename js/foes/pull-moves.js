'use strict';
// THE PULL (plan 52, area 3 act 2's rule; plan 54 section 1). Data and engine only (tools/check.js loads it in Node); drawn in js/foes/pull.js.
// Every name starts with pul.
//
// The wound is right overhead, and it pulls things up.
//  - Once a round it lifts one thing off the ground: one of you, or one of them. A round is as many turns as there are fighters standing.
//  - You're shown who a whole round before: dust climbs in a ring at their feet.
//  - They stay up through their next turn, and then come down.
//  - Between high and low a sword only does half. Arrows and spells do all of it either way. So:
//      a foe up there (or one that hangs there anyway) is for arrows, spells, and whoever of yours is up there too;
//      one of yours up there gets at everything high, and comes down on what's low a fifth harder.
//  - A kit can change what being lifted does to it: pulOpen (what everything does to it up there: the Diver's hose), pulNo (it can't be lifted), pulMarks
//    (it picks who goes next: the Surveyor), rides (u.high says where it is: the Skiff Man). u.pulPin: held down by something, turns left (the Anchor Man). u.pulNever: not any more (the Diver, his hose off).
// Only in fights with someone of the torn edge (KITS[kind].pulls) or with def.pull.

const PUL_BY = 46, PUL_YOU = 0.6, PUL_HALF = 0.5, PUL_DROP = 1.2, PUL_HIGHK = 0.5;

const pulOn = F => !!(F && F.pul && F.pul.on), pulUpNow = u => !!u && u.pulUp > 0 && !u.down;
const pulRides = u => !!(u && KITS[u.kind] && KITS[u.kind].rides && u.high && !u.broken && !u.down);          // up there by its own doing
const pulHigh = u => pulUpNow(u) || pulRides(u);
const pulCan = (F, u) => { const K = u && KITS[u.kind]; return !!K && !u.down && !u.off && !u.passive && !K.pulNo && !K.aloft && !K.rides && !u.pulNever && !pulUpNow(u); };
const pulMarker = F => F.units.find(u => !u.down && KITS[u.kind].pulMarks) || null;
// where it stands: its own place on the floor, or that much over it
function pulPlace(u) { if (u.pulY == null) u.pulY = u.y; u.y = u.pulY - (pulHigh(u) ? PUL_BY : 0); }
// who's next. why: who chose it (the wound, or the Surveyor)
function pulMark(F, u, why) { const P = F.pul; if (!P || !P.on) return; P.next = u || null; if (u) fightEmit(F, 'pulMark', { unit: u, why: why || 'sky' }); }
function pulPick(F) {
  const P = F.pul, all = F.units.filter(u => pulCan(F, u) && u !== P.last), you = all.filter(u => u.side === 'hero'), them = all.filter(u => u.side === 'enemy');
  const L = !them.length || (you.length && P.rng() < PUL_YOU) ? you : them; return L.length ? L[Math.floor(P.rng() * L.length)] : null;
}
function pulLift(F, u, by) {
  if (!pulOn(F) || !u || u.down) return false;
  if (u.pulPin > 0 || !pulCan(F, u)) { fightEmit(F, 'pulHeld', { unit: u }); return false; }
  u.pulUp = 1; u.pulSeen = 0; F.pul.last = u; pulPlace(u); fightEmit(F, 'pulUp', { unit: u, by: by || null }); if (KITS[u.kind].gotUp) KITS[u.kind].gotUp(F, u); return true;
}
function pulLower(F, u, why) { if (!u || !(u.pulUp > 0)) return false; u.pulUp = 0; u.pulSeen = 0; pulPlace(u); fightEmit(F, 'pulDown', { unit: u, why: why || 'turn' }); if (KITS[u.kind].gotDown) KITS[u.kind].gotDown(F, u); return true; }
const pulRound = F => Math.max(1, F.units.filter(u => !u.down && !u.passive && !u.off).length);

{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0.apply(this, arguments), on = !F.hnd && (!!def.pull || F.units.some(u => KITS[u.kind].pulls));
    F.pul = { on, next: null, last: null, left: 0, n: 0, rng: makeRng((Math.imul((F.seed || 1) + 131, 2654435761)) >>> 0) };
    if (!on) return F; for (const u of F.units) { u.pulY = u.y; pulPlace(u); }
    F.pul.left = pulRound(F); if (!pulMarker(F)) pulMark(F, pulPick(F));
    if (def.pulUp) for (const u of F.units) if (def.pulUp.includes(u.kind)) pulLift(F, u);          // (for the films)
    return F;
  };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const P = F.pul, was = F.turn; if (!P || !P.on) return nt0(F);
    if (was && was.pulPin > 0 && --was.pulPin <= 0) { was.pulPin = 0; fightEmit(F, 'pulLoose', { unit: was }); }
    if (was && pulUpNow(was) && was.pulSeen) pulLower(F, was);
    for (const u of F.units) if (u.down && u.pulUp) { u.pulUp = 0; pulPlace(u); }
    if (P.next && (P.next.down || !F.units.includes(P.next))) P.next = null;
    if (!F.over && --P.left < 0) {
      const up = F.units.find(pulUpNow);
      if (up) P.left = 0;          // one at a time: the last one isn't down yet
      else { P.left = pulRound(F) - 1; P.n++; const u = P.next; P.next = null; if (u) pulLift(F, u); if (!pulMarker(F)) pulMark(F, pulPick(F)); }
    }
    const r = nt0(F), u = F.turn; if (pulUpNow(u)) u.pulSeen = 1; return r;
  };
  const sw0 = fightSwap;
  fightSwap = function (F, out, inn) {
    const base = out && out.pulY, r = sw0(F, out, inn); if (!r || !pulOn(F)) return r;
    inn.pulY = base != null ? base : inn.y; inn.pulUp = out.pulUp || 0; inn.pulSeen = out.pulSeen || 0; inn.pulPin = out.pulPin || 0; out.pulUp = out.pulSeen = out.pulPin = 0; out.y = out.pulY = base != null ? base : out.y; pulPlace(inn);
    if (F.pul.next === out) F.pul.next = inn; if (F.pul.last === out) F.pul.last = inn; if (inn.pulUp) fightEmit(F, 'pulUp', { unit: inn, kept: true }); return r;
  };
  // high and low
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (!from || !to || from.side !== 'hero' || to.side !== 'enemy') return fd0.apply(this, arguments);
    const T = KITS[to.kind], up = pulUpNow(from), blade = (d.str || 0) > (d.mag || 0) && !d.arrow && !d.shaft; let k = 1;
    if (T.aloft) { if (up && blade && !to.broken && !(to.grounded > 0)) k = 1 / T.aloft; }
    else if (pulUpNow(to) && T.pulOpen) k = T.pulOpen;
    else if (pulHigh(to)) { if (blade && !up) k = PUL_HALF; }
    else if (up && blade && T.pulls) k = PUL_DROP;
    return fd0(from, to, d, m, mul * k, K);
  };
}

if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'pulUp', name: 'Lifted', icon: 'pulUp', short: 'In the air through their next turn. Swords can hit enemies in the air, and hit 20% harder on the ground.', full: 'The wound has pulled this fighter off the ground until the end of their next turn. From up there a sword does full damage to enemies in the air, and 20% more to enemies on the ground. Some enemies can only be reached this way, and some will come for whoever is up there.' },
  { id: 'pulFoe', name: 'Off the Ground', icon: 'pulUp', short: 'Swords do half damage from the ground. Arrows, spells and lifted fighters do full damage.', full: 'This enemy is up in the air. A sword swung from the ground does half damage to it. Arrows and spells do full damage, and so does any fighter who is up in the air too.' },
  { id: 'pulNext', name: 'Next Up', icon: 'pulNext', short: 'The wound lifts this one when the next round starts.', full: 'Once a round the wound lifts one fighter or one enemy off the ground. You\'re shown who a round before: dust climbs in a ring at their feet. They stay up through their next turn.' },
  { id: 'pulPin', name: 'Anchored', icon: 'pulPin', short: 'Held down. The wound can\'t lift them.', full: 'An anchor\'s chain is round this fighter. Until it lets go, the wound can\'t lift them off the ground.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function pulStatuses(F, u, add) { if (!pulOn(F) || u.down) return; if (pulHigh(u)) add(u.side === 'hero' ? 'pulUp' : 'pulFoe'); if (F.pul.next === u) add('pulNext', Math.max(1, F.pul.left + 1)); if (u.pulPin > 0) add('pulPin', u.pulPin); }
