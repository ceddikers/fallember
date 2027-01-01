'use strict';
// THE HUSH OWL (area 1 act 2, plan 46 section 3.2; stand-in name): its moves, kit, the stare, its mind and test fights (data
// and engine only: tools/check.js loads this file in Node). Drawn in js/foes/hushowl.js, its effects in hushowl-fx.js.
//
// An owl that stands upright and walks, its wings folded round it like a judge's cloak. It only believes what it's looking at.
//
// ITS RULE: THE STARE. It always watches one fighter, and its eyes light them up. It dodges everything that one throws at it
// (the duelist's Marks wear that down; an ultimate or a pair move can't be dodged). It doesn't see anyone else: their blows can't
// miss and are sure crits. As its own turn ends it looks at whoever hurt it most since the last one. So every round the party
// chooses who it will be watching next, and what the one it is watching does meanwhile. Its own blows go to the one it watches.
// (The plan had it look at whoever acted last: with two or more taking turns that is never the one about to strike.)
//  - swap the one it watches out and it has lost them: it watches nobody until its next turn;
//  - guard Full Stop perfectly and the light off the blade dazzles it: the same, for a round;
//  - against one fighter alone, a clean press still lands.
//
//   hoCloak   Cloak        Walks up, unhurried; the hem lifts; the wings open, black inside, and clap shut round one: 1.95.
//   hoStep    Long Step    Leans back; a leg comes out of the cloak, far too long. A foot on the chest, the other on the
//                          shoulder, and it has walked over them: 1.50, 2.05.
//   hoNotYou  Not You      Walks to someone it isn't watching, still staring at the one it is. The body turns under the head
//                          and kicks: 1.85.
//   hoStop    Full Stop    Every sound stops. It goes straight up, hangs over the one it watches with its wings wide, and drops
//                          feet first. The sound comes back 0.3 s before it lands: 2.90.

const HO_HUSH = [0.5, 2.6];          // Full Stop: from when, and until when, there is no sound (from the move's start)

Object.assign(MOVES, {
  hoCloak: {
    name: 'Cloak', who: 'hushowl', reach: 38, delay: 1.1, aimAt: (F, u) => hoWatch(F, u),
    lead: [[0.95, 'walk', 0.95, 'lin'], [1.12, 'ckStop', 0.17, 'out'], [1.34, 'ckHem', 0.2], [1.62, 'ckOpen', 0.26, 'out'], [1.8, 'ckWide', 0.18]],
    blows: [{ at: 1.95, input: 'guard', wt: 9, str: 1.35, fold: true, keys: [[0, 'ckShut', 0.1, 'in'], [0.14, 'ckSqueeze', 0.12, 'out'], [0.4, 'ckSqueeze', 0.2]] }],
    tail: [[0.58, 'ckLet', 0.16, 'out'], [0.95, 'ckGather', 0.34], [1.75, 'walkHome', 0.75, 'lin'], [2.05, 'idle', 0.3, 'out']], end: 2.08,
  },
  hoStep: {
    name: 'Long Step', who: 'hushowl', reach: 37, delay: 1.0, aimAt: (F, u) => hoWatch(F, u),
    lead: [[0.8, 'walk', 0.8, 'lin'], [1.0, 'lsStop', 0.18, 'out'], [1.32, 'lsBack', 0.3]],
    blows: [
      { at: 1.5, input: 'guard', wt: 5, str: 0.7, foot: 1, keys: [[-0.05, 'lsOut', 0.12, 'in'], [0, 'lsFoot', 0.05, 'in'], [0.14, 'lsFootF', 0.14, 'out'], [0.32, 'lsClimb', 0.18]] },
      { at: 2.05, input: 'guard', wt: 7, str: 0.85, foot: 2, keys: [[-0.1, 'lsRaise', 0.14], [0, 'lsStamp', 0.08, 'in'], [0.13, 'lsStampF', 0.12, 'out']] }],
    tail: [[0.38, 'lsOff', 0.24], [0.5, 'lsLand', 0.12, 'in'], [0.78, 'lsSettle', 0.24], [0.98, 'lsHop', 0.18, 'out'], [1.45, 'lsOver', 0.46, 'lin'], [1.62, 'lsDown', 0.17, 'in'], [1.95, 'idle', 0.32, 'out']], end: 1.98,
  },
  hoNotYou: {
    name: 'Not You', who: 'hushowl', reach: 42, delay: 1.0, aimAt: (F, u) => hoOther(F, u),
    lead: [[0.9, 'nyWalk', 0.9, 'lin'], [1.1, 'nyStop', 0.2, 'out'], [1.42, 'nyStare', 0.25], [1.7, 'nyTurn', 0.24]],
    blows: [{ at: 1.85, input: 'guard', wt: 7, str: 1.15, kick: true, keys: [[0, 'nyKick', 0.12, 'in'], [0.16, 'nyKickF', 0.15, 'out']] }],
    tail: [[0.45, 'nyDown', 0.24], [0.8, 'nyLook', 0.28, 'out'], [1.55, 'walkHome', 0.7, 'lin'], [1.85, 'idle', 0.3, 'out']], end: 1.88,
  },
  hoStop: {
    name: 'Full Stop', who: 'hushowl', reach: 4, delay: 1.5, aimAt: (F, u) => hoWatch(F, u),
    lead: [[0.35, 'fsCoil', 0.33], [0.62, 'fsRise', 0.24, 'out'], [1.05, 'fsUp', 0.42, 'out'], [2.0, 'fsOver', 0.9], [2.55, 'fsHang', 0.5], [2.66, 'fsTuck', 0.11]],
    blows: [{ at: 2.9, input: 'guard', wt: 13, str: 2, big: true, drop: true, keys: [[-0.06, 'fsDrop', 0.16, 'in'], [0, 'fsHit', 0.06, 'lin'], [0.12, 'fsCrouch', 0.1, 'out']] }],
    tail: [[0.5, 'fsCrouch', 0.2], [0.85, 'fsStand', 0.32], [1.05, 'lsHop', 0.18, 'out'], [1.55, 'lsOver', 0.48, 'lin'], [1.74, 'lsDown', 0.18, 'in'], [2.05, 'idle', 0.3, 'out']], end: 2.08,
  },
});

// ---------------------------------------------------------------- the stare
const hoIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].stare;
const hoUp = (F, w) => !!w && !w.down && !w.off && F.units.includes(w);
// who it is watching now, or null (dazzled, or it has lost them). At the start of a fight: the one at the front
function hoWatch(F, u) {
  if (u.watch === undefined) u.watch = F.living('hero').slice().sort((a, b) => b.x - a.x || a.id - b.id).filter(h => !F.units.some(o => o !== u && hoIs(o) && !o.down && o.watch === h))[0] || F.living('hero')[0] || null;
  return hoUp(F, u.watch) && !u.broken ? u.watch : null;
}
// (Not You) anyone but the one it is watching
function hoOther(F, u) { const w = hoWatch(F, u), L = F.living('hero').filter(h => h !== w); return L.length ? L[Math.floor(F.aimRng() * L.length)] : w; }
// its turn ends: it looks at whoever hurt it most since the last one (nobody did: it keeps watching the same one). Two owls
// never watch the same fighter while there is someone else to watch
function hoPick(F, u) {
  const H = u.hoHurt || {}, hs = F.living('hero'), taken = h => hs.length > 1 && F.units.some(o => o !== u && hoIs(o) && !o.down && o.watch === h);
  const was = hoUp(F, u.watch) ? u.watch : null, L = hs.filter(h => !taken(h)).sort((a, b) => (H[b.id] || 0) - (H[a.id] || 0) || (b === was) - (a === was) || b.x - a.x);
  u.hoHurt = {}; u.watch = L[0] || hs[0] || null;
  fightEmit(F, 'hoWatch', { unit: u, who: u.watch, moved: u.watch !== was });
}
function hoLose(F, u, why) { u.watch = null; fightEmit(F, 'hoLost', { unit: u, why }); }
const hoStrikes = b => !b.def.beat && !b.def.heal && !b.def.item && !!(b.def.str || b.def.mag);
const hoChance = (F, u) => Math.max(0, 1 - EVA_PIN * markWorth(F, u));          // (how surely it dodges the one it watches)
// (engine.js) does it dodge this blow?
function hoSlip(F, a, b, u, inTime, clean) {
  if (!hoIs(u) || a.actor.side !== 'hero' || !hoStrikes(b) || b.def.noEvade || a.move.ult || a.move.pair || u.exposed > 0 || fxHelpless(u) || hoWatch(F, u) !== a.actor) return false;
  if (F.living('hero').length < 2) return !clean;          // (nobody else to strike it: what is perfectly done lands)
  const k = 'ho' + u.id; if (a[k] === undefined) a[k] = F.critRng() < hoChance(F, u);
  return a[k];
}
// (engine.js) is this blow, from someone it isn't watching, a sure crit?
const hoSure = (F, a, g) => hoIs(a.target) && a.actor.side === 'hero' && g !== 'miss' && F.living('hero').length > 1 && hoWatch(F, a.target) !== a.actor;

// Full Stop only once it has been struck; nothing twice running; Not You needs someone else to kick
function hoAi(F, u) {
  const m = u.mem, w = hoWatch(F, u), ids = ['hoCloak', 'hoStep'].concat(w && F.living('hero').length > 1 ? ['hoNotYou'] : [], m.prev && m.prev !== 'hoStop' && !m.stopped ? ['hoStop'] : []).filter(id => id !== m.prev);
  const id = ids[Math.floor(F.rng() * ids.length)];
  m.stopped = id === 'hoStop' ? 2 : Math.max(0, (m.stopped || 0) - 1); m.prev = id;
  return id;
}
KITS.hushowl = { name: 'Hush Owl', art: 'hushowl', hp: 1150, stats: { str: 33, def: 10, res: 12, spd: 24 }, stagger: 24, weak: ['fire'], resist: ['wind'], stare: true,
  moves: ['hoCloak', 'hoStep', 'hoNotYou', 'hoStop'], ai: hoAi };

FIGHTS.hushowl = { name: 'A Hush Owl', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'hushowl', x: 452, y: FIGHT_Y }] };
FIGHTS.owlPack = { name: 'Hush Owl and Fogfang', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'fogfang', x: 440, y: FIGHT_Y + 14 }, { kind: 'hushowl', x: 522, y: FIGHT_Y - 14 }] };
FIGHTS.owlTwo = { name: 'Two Hush Owls', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'hushowl', x: 440, y: FIGHT_Y + 14 }, { kind: 'hushowl', x: 522, y: FIGHT_Y - 14 }] };
if (typeof withParty === 'function') FIGHTS.hushowlAct = withParty(FIGHTS.hushowl, [{ kind: 'mage' }, { kind: 'duelist' }], []);

// ---------------------------------------------------------------- in the engine (wrapped, not edited; engine.js asks hoSlip and hoSure)
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (hoIs(actor) && actor.hoDazed) { actor.hoDazed = false; actor.stance = null; }
    // Look There: a Fogfang beside it goes for the one it is staring at
    const owl = actor.kind === 'fogfang' && actor.side === 'enemy' && (MOVES[moveId].blows || []).length ? F.units.find(o => hoIs(o) && !o.down && o.side === actor.side && hoWatch(F, o)) : null;
    const r = fs0(F, actor, moveId, owl ? owl.watch : target);
    if (owl) fightEmit(F, 'hoLook', { unit: owl, who: owl.watch });
    return r;
  };
  // who hurt it, and how much (a counter is the one who was struck at)
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const L = F.units.filter(u => hoIs(u) && !u.down).map(u => [u, u.hp]), by = a.actor.side === 'hero' ? a.actor : b.tgt || a.target, r = fr0(F, a, b);
    for (const [u, hp] of L) if (hp > u.hp && by && by.side === 'hero') { u.hoHurt = u.hoHurt || {}; u.hoHurt[by.id] = (u.hoHurt[by.id] || 0) + hp - u.hp; }
    return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, r = fe0(F);
    if (F.over || !a) return r;
    if (hoIs(u) && !u.down && !u.broken) {
      if (a.id === 'hoStop' && a.blows[0].grade === 'clean') { u.hoHurt = {}; u.hoDazed = true; u.stance = 'dazed'; hoLose(F, u, 'dazzled'); } else hoPick(F, u);
    }
    for (const o of F.units) if (hoIs(o) && !o.down && o !== u && o.watch && !hoUp(F, o.watch)) hoPick(F, o);          // (the one it was watching has fallen)
    return r;
  };
  const sw0 = fightSwap;
  fightSwap = function (F, out, inn) {
    const L = F.units.filter(o => hoIs(o) && !o.down && hoWatch(F, o) === out), ok = sw0(F, out, inn);
    if (ok) for (const o of L) { if (o.hoHurt) delete o.hoHurt[inn.id]; hoLose(F, o, 'swap'); }
    return ok;
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks hoAuto)
// The one it watches does something else; the others strike it while they're sure to crit.
function hoAuto(F, u, id, m, t) {
  if (!t || m.ally || !hoIs(t) || t.down || F.living('hero').length < 2 || !(m.blows || []).some(b => !b.beat && !b.heal && (b.str || b.mag))) return 0;
  if (hoWatch(F, t) !== u) return 110;
  return m.ult || m.pair || fxHelpless(t) || t.exposed > 0 ? 0 : -1600 * hoChance(F, t) + (u.markMax && m.blows.some(b => b.mark) ? 250 : 0);
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks hoStatuses)
function hoStatuses(F, u, add) {
  if (u.down) return;
  if (hoIs(u)) { if (hoWatch(F, u)) add('hoStare'); else add('hoBlind'); }
  else if (u.side === 'hero' && F.units.some(o => hoIs(o) && !o.down && hoWatch(F, o) === u)) add('hoSeen');
}
if (typeof GLOSSARY !== 'undefined') for (const e of [
  { id: 'hoStare', name: 'Staring', icon: 'hoStare', short: 'Dodges everything from the fighter it is watching. Everyone else\'s hits crit if pressed in time.',
    full: 'The Hush Owl always watches one fighter. It dodges every attack from them, except ultimates and pair moves. When only one fighter is standing, their CLEAN hits land. It cannot see anyone else, so it never dodges them, and their hits always crit if pressed in time. When its turn ends, it looks at the fighter who hurt it most since its last turn. Simon\'s Marks make it dodge less. Swapping out the fighter it is watching makes it lose them until its next turn.' },
  { id: 'hoSeen', name: 'Watched', icon: 'hoSeen', short: 'The owl is watching this fighter. It dodges their attacks, and most of its own go to them.', full: 'The Hush Owl is watching this fighter. It dodges all their attacks, except ultimates and pair moves. When only one fighter is standing, their CLEAN hits land. Heal, help the others, or swap out.' },
  { id: 'hoBlind', name: 'Can\'t See You', icon: 'hoBlind', short: 'Not watching anyone. Until its next turn, every hit crits if pressed in time.', full: 'The Hush Owl has lost sight of everyone. Until its next turn it dodges nothing, and every hit crits if pressed in time.' },
]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
function hoIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.hoStare) return;
  const pal = { a: '#fff2b0', b: '#ffb52e', c: '#b85a10', d: '#2a1408', e: '#6a6270', f: '#3a3442' };
  STATUS_ART.hoStare = { pal, rows: ['d.....d', 'dd...dd', 'cbc.cbc', 'bdb.bdb', 'cbc.cbc', '...d...', '.......'] };
  STATUS_ART.hoSeen = { pal, rows: ['...b...', '.bb.bb.', 'b.cbc.b', '..bdb..', 'b.cbc.b', '.bb.bb.', '...b...'] };
  STATUS_ART.hoBlind = { pal, rows: ['f.....f', 'ff...ff', 'e.e.e.e', '.e...e.', 'e.e.e.e', '...f...', '.......'] };
}
hoIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', hoIcons);
