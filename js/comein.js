'use strict';
// NOBODY SITS OUT (area 6's third act, plan 78 section 3.4, 2026-12-25). Three on the stage and three taking turns, as everywhere, but whoever
// swaps in runs in with a hit.
//   - A swap is still once a turn and costs nothing. The newcomer's attack is a move of their own (MOVES.inDuelist and the rest) that needs no press,
//     on the enemy the party last went for. It uses up nobody's turn: whoever was choosing gets the menu back.
//   - The hit is ready every third turn of the party's (COMEIN.every). With one on every swap the best thing to do was to swap every single turn, in
//     every fight: the bots did, it was 30% of all their damage, and fights took a third longer. Swapping in between is free as ever, without the hit.
//   - When one of them falls, somebody off the stage runs straight in for them, with the same hit. (Not for Ash: he can't be swapped, so he lies
//     where he fell and can be raised, as in every other fight.) The fight is lost when there is nobody left to run in and nobody standing.
//     Whatever raises the fallen reaches the ones off the stage too: they stay there, able to run in again.
//   - A pair move's partner can be off the stage. They run in for it, and out again.
// Voluntary entry attacks use def.swapHit. The full rule (def.comeIn) is for an act that says so (ACTS[n].comeIn), or a test page (COMEIN.test).
// How it looks: js/comein-fx.js. To play it: tools/comein.html. Bots: IN=1 node tools/seabal.js
//
//   F.comeIn     this fight has the rule            F.ciQ     who is about to run in for the fallen
//   F.ciN, F.ciAt  how many turns the party has had, and at which of them the last hit on a swap was (ciReady: is there one now?)
//   F.ciBack     whose menu opens again after a swap's hit
//   a.comeIn     'swap' or 'fell', on the act of a run-in       a.tagIn   a pair move whose partner came from off the stage
const COMEIN = { test: false, on: false, hp: 1, every: 3, IDS: { duelist: 'inDuelist', archer: 'inArcher', mage: 'inMage', healer: 'inHealer' } };

// (2026-12-29) No presses: "neither require presses". They just play, at the strength a Clean press used to give. Since there is one only every third turn, each is a
// showpiece in two parts: a first hit for a third of the damage, then a big finish with the rest. gives: what the fighter gets out of it when it's over.
// What's seen of them: js/plus/tagout.js
Object.assign(MOVES, {
  // Simon: skates in, over the top of it in a turning jump, cuts, lands with his back to it. Then his reflections arrive, late, and everything opens at once
  inDuelist: {
    name: 'Fashionably Late', who: 'duelist', comeIn: true, reach: 26, ranged: true, noCut: true, hint: 'Simon and his late reflections cut one enemy as he joins the fight.', note: 'Adds 1 Mark.',
    lead: [[0.08, 'glF', 0.02], [0.6, 'glF', 0.1], [0.74, 'axCr', 0.07], [0.82, 'axA', 0.05, 'out'], [0.87, 'axB', 0.02], [0.92, 'axA2', 0.02], [0.97, 'axB2', 0.02]],
    blows: [{ at: 1.04, input: 'auto', wt: 2, str: 0.45, mark: 1, wind: -0.16, sfx: 'windC', keys: [[0, 'axL', 0.03, 'in'], [0.12, 'axF', 0.06, 'out']] }, { at: 2.42, input: 'auto', wt: 5, str: 0.9, keys: [[0, 'axF', 0.1]] }],
    tail: [[0.8, 'glF', 0.1], [1.0, 'dsStop', 0.06], [1.2, 'idle', 0.12]], end: 1.3,
  },
  // Tess: swings in on a vine and shoots from the top of the swing. The vine springs back and takes the enemy with it, up to where her second arrow is waiting
  inArcher: {
    name: 'On the Run', who: 'archer', comeIn: true, ranged: true, noCut: true, hint: 'Tess swings in and shoots one enemy twice.', note: 'Adds 1 Steady.', gives: { steady: 1 },
    lead: [[0.08, 'drawLo', 0.02], [0.5, 'drawLo', 0.1], [0.62, 'fsSlide', 0.08, 'out']],
    blows: [{ at: 1.08, input: 'auto', wt: 2, str: 0.45, keys: [[-0.3, 'fsSlide', 0.1], [0, 'fsSlideL', 0.045, 'in']] }, { at: 2.36, input: 'auto', wt: 5, str: 0.9, keys: [[0, 'fsSlideL', 0.1]] }],
    tail: [[0.5, 'hdLand', 0.1], [0.8, 'settle', 0.12], [1.1, 'idle', 0.14]], end: 1.2,
  },
  // Sophie: rides in on a ball of light, and knocks it at them. It bounces off, up out of the picture, and comes down again very much bigger
  inMage: {
    name: 'Catch!', who: 'mage', comeIn: true, ranged: true, noCut: true, kind: 'attack', hint: 'Sophie drops a giant ball of light on one enemy.', note: 'Earns 1 Focus.', gives: { focus: 1 },
    lead: [[0.08, 'wishHold', 0.02], [0.6, 'wishHold', 0.1]],
    blows: [{ at: 1.16, input: 'auto', wt: 2, mag: 0.45, keys: [[-0.2, 'wishDown', 0.05, 'in']] }, { at: 2.5, input: 'auto', wt: 5, mag: 0.9, keys: [[0, 'wishDownF', 0.1]] }],
    tail: [[0.5, 'settle', 0.16], [0.8, 'idle', 0.16]], end: 1.1,
  },
  // Celestia: running flat out, can't stop, goes right round with the lantern held out. Its light winds itself round the enemy, and she pulls it tight
  inHealer: {
    name: 'Coming Through', who: 'healer', comeIn: true, reach: 34, ranged: true, noCut: true, hint: 'Celestia winds her lantern light around one enemy.', note: 'Adds 1 Resonance.', gives: { chime: 1 },
    lead: [[0.08, 'cmReady', 0.02], [0.68, 'cmReady', 0.1], [0.84, 'cmWind', 0.1, 'out'], [0.9, 'cmSpinB', 0.05], [0.95, 'cmCoil', 0.04]],
    blows: [{ at: 1.12, input: 'auto', wt: 2, mag: 0.45, keys: [[0, 'cmThrow', 0.03, 'in'], [0.1, 'cmFollow', 0.06, 'out']] }, { at: 2.36, input: 'auto', wt: 5, mag: 0.9, keys: [[0, 'cmFollow', 0.1]] }],
    tail: [[0.5, 'cmReady', 0.1], [0.9, 'ready', 0.12], [1.1, 'idle', 0.16]], end: 1.2,
  },
});
for (const id of Object.values(COMEIN.IDS)) MOVES[id].id = id;

// Tempo Dial shortens this wait only. Readiness and the swap menu use the same clock.
const ciLeft = F => F.ciAt == null ? 0 : Math.max(0, F.ciAt + COMEIN.every - (F.ciCut || 0) - F.ciN);
const ciReady = F => !!(F && F.comeIn) && ciLeft(F) === 0;
const ciOff = F => (F.bench || []).filter(b => !b.down && b.hp > 0 && !b.off), ciK = u => u.hp / u.hpMax;

// ---- the run-in
function ciGo(F, inn, why, back) {
  const L = F.living('enemy'), id = COMEIN.IDS[inn.kind]; if (!L.length || !id || inn.down) return false;
  const t = swapTarget(F, inn);
  // (it isn't their turn, so nothing they were saving for their next one goes into it)
  const keep = { primed: inn.primed, paid: inn.paid }; inn.primed = 0; inn.paid = 0;
  F.turn = inn; fightStart(F, inn, id, t); Object.assign(inn, keep);
  const a = F.act; a.free = a.hasted = true; a.comeIn = why; F.ciBack = back || null; return true;
}
// one of the party down and somebody off the stage still up: they change places now, and the newcomer runs in as soon as the moment is over
function ciFallen(F) {
  if (!F.comeIn || F.swapOnly || F.over || !F.living('enemy').length) return;
  for (let i = 0; i < F.units.length; i++) {
    const out = F.units[i]; if (out.side !== 'hero' || !out.down || out.kind === 'hero' || out.off || out.amBury) continue;
    const inn = ciOff(F).sort((p, q) => ciK(q) - ciK(p))[0]; if (!inn) return;
    F.bench[F.bench.indexOf(inn)] = out; F.units[i] = inn; inn.id = out.id; inn.x = out.x; inn.y = out.y; out.id = -1; inn.brace = false; inn.next = F.now + 100 / inn.spd * 0.5;
    F.ciQ.push(inn); fightEmit(F, 'swap', { out, inn, acting: false, slot: i, fell: true });
  }
}

{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); if ((def.comeIn || def.swapHit) && F.bench.length) { F.swapOnly = !def.comeIn; F.comeIn = true; F.ciQ = []; F.ciBack = F.ciLast = F.ciAt = null; F.ciN = 0; } return F; };
  const sw0 = fightSwap; fightSwap = function (F, out, inn) {
    const turn = F.turn, r = sw0.apply(this, arguments); if (!r || !F.comeIn) return r;
    if (ciReady(F) && ciGo(F, inn, 'swap', turn === out ? null : turn)) {
      F.ciCut = 0;
      F.ciAt = F.ciN;
    }
    return r;
  };
  const st0 = fightStart; fightStart = function (F, u, id, t) {
    const r = st0.apply(this, arguments); if (!F.comeIn) return r;
    const a = F.act; if (a && a.actor === u && u.side === 'hero' && a.target && a.target.side === 'enemy') F.ciLast = a.target;
    // a pair move with somebody who is off the stage: they come and stand beside the one who called them
    if (a && a.partner && !F.units.includes(a.partner)) { a.tagIn = true; a.partner.x = u.x - 34; a.partner.y = u.y + (u.y > FIGHT_Y + 20 ? -14 : 14); }
    return r;
  };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    if (!F.comeIn) return ea0.apply(this, arguments);
    const a = F.act, u = a.actor, own = a.comeIn, was = own ? { bless: u.bless, xp: u.xp && Object.assign({}, u.xp) } : null;
    if (own) a.upHit = null;          // (one hit and nothing more: nobody follows it up)
    ciFallen(F); const r = ea0.apply(this, arguments); if (own) Object.assign(u, was); return r;
  };
  const rs0 = fightResolve; fightResolve = function (F, a, b) {
    const r = rs0.apply(this, arguments), G = F.comeIn && a.comeIn && a.move.gives; if (G && b.i === a.blows.length - 1) { const u = a.actor; if (G.steady && u.steadyMax) u.steady = Math.min(u.steadyMax, u.steady + G.steady); if (G.chime && u.chimeMax) u.chime = Math.min(u.chimeMax, u.chime + G.chime); if (G.focus) fightGain(u, G.focus); }
    if (!F.comeIn || F.swapOnly || a.actor.side !== 'hero' || !b.def.raise || modsOf(F, a.actor).upNoon) return r;
    const k = fightCastMul(a) / DMG_MULT.clean;
    for (const h of F.bench) if (h.down && !h.amBury) { h.down = false; h.hp = Math.max(1, Math.round(h.hpMax * b.def.raise * k)); h.next = F.now + 100 / h.spd; h.stag = 0; h.haste = h.slow = 0; h.fx = {}; fightEmit(F, 'ciRaised', { unit: h, heal: h.hp }); }
    return r;
  };
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const before = F.stats.turns, r = nt0.apply(this, arguments);
    // Reopening a turn after Double Cast or handing it to a reserve earns no recharge.
    if (F.comeIn && F.phase === 'menu' && F.stats.turns !== before && F.stats.turns !== F.swapLock) F.ciN++;
    return r;
  };
  const fe0 = turnFell; turnFell = function (F, u) { if (F.comeIn && u && u.down) ciFallen(F); return fe0.apply(this, arguments); };
  // between turns: first whoever runs in for the fallen, then the menu of the one whose turn it still is
  const tf0 = fightTurnFx; fightTurnFx = function (F) {
    if (!F.comeIn || F.over) return tf0.apply(this, arguments);
    while (F.ciQ.length) { const inn = F.ciQ.shift(); if (F.units.includes(inn) && !inn.down && ciGo(F, inn, 'fell', F.ciBack)) return true; }
    const u = F.ciBack; F.ciBack = null; if (u && !u.down && F.units.includes(u) && F.living('enemy').length) { F.turn = u; F.phase = 'menu'; return true; }
    return tf0.apply(this, arguments);
  };
}

// ---- pair moves: anyone who is up will do
if (typeof pairPartner === 'function') {
  const pp0 = pairPartner; pairPartner = function (F, u, m) { return pp0.apply(this, arguments) || (F.comeIn && !F.swapOnly ? ciOff(F).find(q => q.kind === m.pair.who) || null : null); };
  const pw0 = pairWhyNot; pairWhyNot = function (F, u, m) { const r = pw0.apply(this, arguments); return r && F.comeIn && !F.swapOnly && /front three/.test(r) ? KITS[m.pair.who].name + ' must be standing' : r; };
}

// ---- Auto-battle: when the hit is ready, whoever is most hurt changes with whoever is freshest (never for somebody in a worse state)
if (typeof autoSwap === 'function') {
  const as0 = autoSwap; autoSwap = function (F) {
    if (!F.comeIn || F.swapOnly) return as0.apply(this, arguments); if (as0.apply(this, arguments)) return true;
    if (COMEIN.lazy || !F.canSwap() || !ciReady(F)) return false;
    const inn = ciOff(F).sort((p, q) => ciK(q) - ciK(p))[0], out = F.living('hero').filter(h => h.kind !== 'hero' && !h.off).sort((p, q) => ciK(p) - ciK(q))[0];
    return !!inn && !!out && (F.ciEager || ciK(inn) >= ciK(out) - 0.12) && F.swap(out, inn);          // (F.ciEager: a fight where it's the hit that counts, the Stranger's lamp)
  };
}

// ---- a run's fight has the rule in an act that says so, or on a test page
const withComeIn = def => Object.assign(def, { comeIn: true, enemies: COMEIN.hp === 1 ? def.enemies : def.enemies.map(e => Object.assign({}, e, { hpMax: Math.round((e.hpMax || KITS[e.kind].hp) * COMEIN.hp) })) });
if (typeof Run !== 'undefined' && Run.fight) {
  const wp0 = withParty; withParty = function (def, party, bench) { const d = wp0.apply(this, arguments); return COMEIN.on && bench && bench.length ? withComeIn(d) : d; };
  const rf0 = Run.fight; Run.fight = function (enc) { const A = typeof ACTS !== 'undefined' && this.s && ACTS[this.s.act]; COMEIN.on = !enc.solo && !!(COMEIN.test || A && A.comeIn); try { return rf0.apply(this, arguments); } finally { COMEIN.on = false; } };
}
