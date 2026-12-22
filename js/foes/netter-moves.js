'use strict';
// THE EEL-NETTER (area 1 act 2, plan 46 section 3.1; stand-in name): her moves, kit, the rope, her mind and test fights (data
// and engine only: tools/check.js loads this file in Node). Drawn in js/foes/netter.js, her effects in netter-fx.js.
//
// She fishes the Mere for eels, and you walked through her nets.
//
// HER RULE: TIED TOGETHER. Her net catches two of the party and leaves a rope between them, drawn on the stage. While they're
// tied, any enemy blow that gets past one of them drags the other off their feet: they take half of it too (never their last HP).
//  - either of the two blocks a blow perfectly: the rope is cut;
//  - swap one of them out: they slip it as they go;
//  - daze her, or fell her: she lets go;
//  - alone against her, the hero is tied to a net stone, and a blow that gets past him makes his next turn come later.
// Cut it while she is leaning on it (Haul) and she sits down hard in the mud: her next turn comes later.
//
//   ntCast   Cast       The net comes off her shoulder, swings low, swings back, and opens flat in the air over two of them. Its
//                       rim of leads comes down on one (2.15), then on the other (2.65). They're tied.
//   ntHaul   Haul       (two tied) She picks up the rope, wraps it round her hips and walks backwards, dragging both of them in;
//                       the spear's fan comes up into one (3.0), then flat across the other (3.6).
//   ntGig    Gig        Three stabs into the floor, each nearer to one of them. The last goes deep; she drops her weight on the
//                       pole and the fan comes up out of the floor under them (2.15).
//   ntEel    Loose Eel  A thump on the trap. The eel shoots out, flops twice across the floor and throws one of them down by the
//                       leg (2.05). She whistles it back.

const NT_HALF = 0.5, NT_LATE = 0.35, NT_SIT = 0.7;          // what the other one takes; (alone) how much later his turn comes; how much later hers does when she sits
const NT_STAB = [0.62, 1.0, 1.42];          // Gig: when the spear goes into the floor
const NT_SAT = [[0.24, 'haTip', 0.2, 'in'], [0.42, 'haSit', 0.14, 'in'], [0.62, 'haSitB', 0.2, 'lin'], [1.1, 'ntSat', 0.48, 'out']];          // (and she slides home on the seat of her waders)

Object.assign(MOVES, {
  ntCast: {
    name: 'Cast', who: 'netter', ranged: true, spread: 'row', mix: true, delay: 0.7, plan: (F, a) => { if (new Set(a.blows.map(b => b.tgt)).size < 2) a.blows.length = 1; },
    lead: [[0.36, 'caTake', 0.32], [0.74, 'caLow', 0.36], [1.06, 'caFore', 0.3], [1.42, 'caWind', 0.34, 'out'], [1.56, 'caUnder', 0.13, 'in'], [1.66, 'caFling', 0.1, 'lin'], [1.68, 'caLet', 0.02], [1.88, 'caOpen', 0.18, 'out']],
    blows: [
      { at: 2.15, input: 'guard', wt: 4, str: 0.45, net: 0, keys: [[0, 'caWatch', 0.16, 'in'], [0.26, 'caReach', 0.22]] },
      { at: 2.65, input: 'guard', wt: 4, str: 0.45, net: 1, keys: [[0, 'caWatchB', 0.18, 'in']] }],
    tail: [[0.3, 'caPull', 0.24, 'in'], [0.52, 'caPullF', 0.16, 'out'], [0.86, 'caHand', 0.28], [1.14, 'caHandB', 0.26], [1.44, 'caUp', 0.26], [1.76, 'idle', 0.3, 'out']], end: 1.78,
  },
  ntHaul: {
    name: 'Haul', who: 'netter', reach: 96, delay: 1.25, carryAll: true, aimAt: (F, u) => ntPickTied(F, u), plan: (F, a) => ntHaulPlan(F, a),
    lead: [[0.72, 'haWalk', 0.72, 'lin'], [0.98, 'haGrab', 0.24], [1.3, 'haWrap', 0.3], [1.6, 'ha1', 0.27, 'out'], [1.78, 'haSet1', 0.16], [2.05, 'ha2', 0.27, 'out'], [2.22, 'haSet2', 0.16], [2.5, 'ha3', 0.28, 'out'], [2.82, 'haLow', 0.24]],
    blows: [
      { at: 3.0, input: 'guard', wt: 8, str: 0.9, haul: 0, keys: [[0, 'haDrive', 0.12, 'in'], [0.16, 'haDriveF', 0.14, 'out']] },
      { at: 3.6, input: 'guard', wt: 6, str: 0.75, haul: 1, keys: [[-0.16, 'haOver', 0.24], [0, 'haSlap', 0.12, 'in'], [0.16, 'haSlapF', 0.14, 'out']] }],
    tail: [[0.46, 'haDrop', 0.26], [1.2, 'walkHome', 0.7, 'lin'], [1.5, 'idle', 0.3, 'out']], end: 1.52,
  },
  ntGig: {
    name: 'Gig', who: 'netter', reach: 52, delay: 1.05, aimAt: (F, u) => ntWho(F, u),
    lead: [[0.4, 'giUp1', 0.38], [0.62, 'giIn1', 0.1, 'in'], [0.72, 'giIn1', 0], [0.9, 'giUp2', 0.17], [1.0, 'giIn2', 0.08, 'in'], [1.08, 'giIn2', 0], [1.28, 'giUp3', 0.18], [1.42, 'giIn3', 0.1, 'in'], [1.66, 'giDeep', 0.2], [1.96, 'giLean', 0.26]],
    blows: [{ at: 2.15, input: 'guard', wt: 10, str: 1.4, gig: true, big: true, keys: [[0, 'giHeave', 0.11, 'in'], [0.16, 'giHeaveF', 0.14, 'out']] }],
    tail: [[0.5, 'giDown', 0.28], [1.25, 'walkHome', 0.72, 'lin'], [1.55, 'idle', 0.3, 'out']], end: 1.58,
  },
  ntEel: {
    name: 'Loose Eel', who: 'netter', ranged: true, delay: 1.0, aimAt: (F, u) => ntWho(F, u),
    lead: [[0.4, 'eeTurn', 0.38], [0.72, 'eeCock', 0.28], [0.86, 'eeThump', 0.1, 'in'], [0.89, 'eeOut', 0.03], [1.1, 'eeOutF', 0.2, 'out'], [1.3, 'eeDip', 0.16, 'in'], [1.46, 'eeWatch', 0.16, 'out'], [1.7, 'eeDip', 0.16, 'in'], [1.86, 'eeWatch', 0.16, 'out']],
    blows: [{ at: 2.05, input: 'guard', wt: 7, str: 1.25, eel: true, keys: [[0, 'eeWatch', 0.1], [0.16, 'eeGot', 0.15, 'out']] }],
    tail: [[0.46, 'eeCall', 0.28, 'out'], [0.64, 'eeCallB', 0.16], [0.9, 'eeCall', 0.2], [1.2, 'eeOpen', 0.22], [1.36, 'eeCatch', 0.1, 'in'], [1.56, 'eeCatchF', 0.16, 'out'], [1.9, 'idle', 0.32, 'out']], end: 1.92,
  },
});

// ---------------------------------------------------------------- the rope
const ntIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].ropes;
const ntOn = (F, h) => !!h && !h.down && !h.off && F.units.includes(h);
// the rope she holds: { a, b } (b null: a net stone), or null
function ntTied(F, u) { const R = u.ntRope; return R && !u.down && ntOn(F, R.a) && (R.stone || ntOn(F, R.b)) ? R : null; }
const ntOf = (F, h) => F.units.find(u => ntIs(u) && ntTied(F, u) && (u.ntRope.a === h || u.ntRope.b === h)) || null;
const ntMate = (u, h) => (u.ntRope.a === h ? u.ntRope.b : u.ntRope.a);
function ntTie(F, u, a, b) { u.ntRope = { a, b: b || null, stone: !b, t0: F.t }; fightEmit(F, 'ntTie', { unit: u, a, b: b || null }); }
function ntCut(F, u, how, by) { const R = u.ntRope; if (!R) return; u.ntRope = null; u.mem.free = 1; fightEmit(F, 'ntCut', { unit: u, a: R.a, b: R.b, how, by: by || null }); }
const ntPickTied = (F, u) => { const R = ntTied(F, u); return R ? (R.b && F.aimRng() < 0.5 ? R.b : R.a) : null; };
// Gig and Loose Eel: one of the two she has tied, more often than not
const ntWho = (F, u) => (ntTied(F, u) && F.aimRng() < 0.7 ? ntPickTied(F, u) : null);
function ntHaulPlan(F, a) {
  const R = ntTied(F, a.actor), one = a.target, two = R ? ntMate(a.actor, one) : null;
  a.blows[0].tgt = one; if (two && two !== one) a.blows[1].tgt = two; else a.blows.length = 1;
}
KITS.netter = { name: 'Eel-Netter', art: 'netter', hp: 1600, stats: { str: 33, def: 12, res: 12, spd: 27 }, stagger: 34, weak: ['storm'], resist: ['water'], ropes: true,
  moves: ['ntCast', 'ntHaul', 'ntGig', 'ntEel'],
  // the net first; then one of the others, the rope in her hands more often than not; a cut rope is a turn or two before the next net
  ai: (F, u) => {
    const m = u.mem, R = ntTied(F, u); let ids;
    if (R) ids = R.stone ? ['ntHaul', 'ntGig', 'ntEel'] : ['ntHaul', 'ntHaul', 'ntGig', 'ntEel'];
    else if (!m.prev || (m.prev !== 'ntCast' && !m.free)) ids = ['ntCast'];
    else ids = ['ntGig', 'ntEel'];
    ids = ids.filter(id => id !== m.prev); m.free = 0;
    return (m.prev = ids[Math.floor(F.rng() * ids.length)]);
  },
  onBroken: (F, u) => ntCut(F, u, 'daze'), onFall: (F, u) => ntCut(F, u, 'fell') };

FIGHTS.netter = { name: 'An Eel-Netter', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'netter', x: 452, y: FIGHT_Y }] };
FIGHTS.netterStalker = { name: 'Eel-Netter and Mire Stalker', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'stalker', x: 440, y: FIGHT_Y + 14 }, { kind: 'netter', x: 522, y: FIGHT_Y - 14 }] };
if (typeof withParty === 'function') {
  FIGHTS.netterAct = withParty(FIGHTS.netter, [{ kind: 'mage' }, { kind: 'duelist' }], []);
  // (for filming: two of them tied already)
  FIGHTS.netterTied = Object.assign({}, FIGHTS.netterAct, { ntTied: true });
}

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const mf0 = makeFight;
  makeFight = function (def, o) { const F = mf0(def, o); if (def.ntTied) { const u = F.units.find(ntIs), H = F.living('hero'); if (u && H.length) { ntTie(F, u, H[0], H[1]); u.mem.prev = 'ntCast'; } } return F; };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (ntIs(actor) && actor.stance === 'ntSat') actor.stance = null;
    // Drive Them In: a Mire Stalker beside her goes for the ones in the net
    const her = actor.kind === 'stalker' && actor.side === 'enemy' && !actor.mem.swBy && (MOVES[moveId].blows || []).length ? F.units.find(o => ntIs(o) && ntTied(F, o)) : null, R = her && her.ntRope;
    return fs0(F, actor, moveId, R && target !== R.a && target !== R.b ? R.b || R.a : target);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const foe = a.actor.side === 'enemy', her = foe && ntIs(a.actor) ? a.actor : null, clean = b.grade === 'clean' && b.key === 'act';
    // the rope goes while all her weight is on it: the rest of the move never comes
    if (her && a.id === 'ntHaul' && b.i === 0 && clean) { a.blows.length = 1; a.move = Object.assign({}, a.move, { tail: NT_SAT, end: 1.14 }); a.ntSat = true; }
    const r = fr0(F, a, b); if (!foe) return r;
    const h = b.struckU || a.target, u = ntOf(F, h);
    if (u) {
      if (clean) ntCut(F, u, 'blade', h);
      else if (b.dmg > 0 && b.grade !== 'good') {
        if (u.ntRope.stone) { if (!h.down) { h.next += (100 / h.spd) * NT_LATE; fightEmit(F, 'ntYank', { unit: h, from: h, dmg: 0, late: true, rope: u }); } }
        else {
          const o = ntMate(u, h), n = Math.min(Math.max(0, o.hp - 1), Math.max(1, Math.round(b.dmg * NT_HALF)));
          if (n > 0) { fightHurt(F, o, n); F.stats.taken += n; }
          fightEmit(F, 'ntYank', { unit: o, from: h, dmg: n, rope: u });
        }
      }
      // (one of them has fallen: there is nobody on the other end)
      if (u.ntRope && !ntTied(F, u)) ntCut(F, u, 'fell');
    }
    // the net closes on them as its second edge comes down, unless both of them batted it off
    if (her && a.id === 'ntCast' && b.i === a.blows.length - 1 && !her.down && !a.blows.every(q => q.grade === 'clean')) {
      const L = [...new Set(a.blows.map(q => q.tgt))].filter(q => ntOn(F, q));
      if (L.length) ntTie(F, her, L[0], L[1] || F.living('hero').find(q => q !== L[0]));
    }
    return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, r = fe0(F);
    if (!a || F.over) return r;
    if (a.ntSat && !u.down && !u.broken) { u.stance = 'ntSat'; fightPush(F, u, NT_SIT); fightEmit(F, 'ntSits', { unit: u }); }
    for (const o of F.units) if (ntIs(o) && o.ntRope && !ntTied(F, o)) ntCut(F, o, 'fell');
    return r;
  };
  const sw0 = fightSwap;
  fightSwap = function (F, out, inn) {
    const u = ntOf(F, out), ok = sw0(F, out, inn);
    if (ok && u) ntCut(F, u, 'swap', out);
    return ok;
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks ntAuto)
// With two of them tied, filling her daze gauge is worth more: it makes her let go.
function ntAuto(F, u, id, m, t) {
  if (!t || m.ally || !ntIs(t) || t.down || t.broken || !ntTied(F, t) || !t.stagMax) return 0;
  return 60 * clamp((m.blows || []).reduce((n, b) => n + (b.beat ? 0 : b.wt || 0), 0) / Math.max(1, t.stagMax - t.stag), 0, 1);
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks ntStatuses)
function ntStatuses(F, u, add) {
  if (u.down) return;
  if (ntIs(u)) { if (ntTied(F, u)) add('ntHolds'); }
  else if (u.side === 'hero') { const o = ntOf(F, u); if (o) add(o.ntRope.stone ? 'ntStone' : 'ntTied'); }
}
if (typeof GLOSSARY !== 'undefined') for (const e of [
  { id: 'ntHolds', name: 'Holding the Rope', icon: 'ntHolds', short: 'She has two of you tied together. Any hit that gets past one also hurts the other.',
    full: 'The Eel-Netter has tied two of your fighters together. When an enemy\'s hit gets past one of them, the other takes half the damage too. Block any hit CLEAN with either fighter and the rope is cut. Swapping one out or filling her stagger bar also works. Cut the rope while she is pulling on it and she falls over, so her next turn comes later.' },
  { id: 'ntTied', name: 'Tied', icon: 'ntTied', short: 'Tied to another fighter. A hit that gets past one of you also does half its damage to the other.', full: 'This fighter is tied to another one. If an enemy\'s hit gets past either of them, the other takes half the damage. A clean block by either fighter cuts the rope. So does swapping one of them out, or filling the Eel-Netter\'s stagger bar.' },
  { id: 'ntStone', name: 'Tied to a Stone', icon: 'ntStone', short: 'A hit that gets past you makes your next turn come later. Block CLEAN to cut the rope.', full: 'This fighter is tied to a heavy stone. If an enemy\'s hit gets past them, their next turn comes later. A clean block cuts the rope. So does filling the Eel-Netter\'s stagger bar.' },
]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
function ntIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.ntTied) return;
  const pal = { a: '#f2e6bc', b: '#b09a64', c: '#5c4c2c', d: '#1c160c', o: '#ff9a3a', O: '#a04a10', s: '#7c8496', S: '#3a4050' };
  STATUS_ART.ntHolds = { pal, rows: ['a.a.a.a', '.b.b.b.', 'a.a.a.a', '.b.b.b.', 'b.a.a.b', '.o.b.o.', '.O...O.'] };
  STATUS_ART.ntTied = { pal, rows: ['oo...oo', 'oO...Oo', 'b.....b', 'ab...ba', '.abcba.', '..aba..', '.......'] };
  STATUS_ART.ntStone = { pal, rows: ['oo.....', 'oOb....', '..ab...', '...aSS.', '..SsssS', '..SsssS', '...SSS.'] };
}
ntIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', ntIcons);
