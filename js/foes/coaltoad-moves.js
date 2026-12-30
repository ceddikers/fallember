'use strict';
// THE COAL TOAD (area 2 act 3, plan 46 section 7.3): its moves, kit, its rule, its mind and test fights (data and engine only:
// tools/check.js loads this file in Node). Drawn in js/foes/coaltoad.js, effects in coaltoad-fx.js.
// Every name of its own starts with toad.
//
// A toad as wide as the party, as low as their knees. It eats whatever's on fire. On this hill, that's everything.
//
// ITS RULE: WHAT'S IN ITS MOUTH IS WHAT COMES OUT. It spends a turn eating something off the stage and sits there with it
// glowing in its throat (u.gob) until its next turn, when it spits it. So the player can see what's coming:
//    a burning place on the party's side (it's gone)  ->  Belch        a rock      ->  Cannon
//    a lungful of ash                                 ->  Smokestack   a friend    ->  Express
//  - while it's holding something, one move that takes TOAD_HARD of its health off makes it choke: what's in there goes off
//    inside it (TOAD_BURST), and it's dazed. A friend is coughed up instead;
//  - any smaller hit gives it the hiccups: it spits on its very next turn, which comes at once, at TOAD_EARLY of the strength;
//  - the Brazier Bearer feeds it coals. Two coals are two breaths.
//
//   toadLick    Lick It Up    The tongue goes out to a burning place and wipes it off the floor. No attack.
//   toadRock    Bite the Hill It takes a bite out of the ground. No attack.
//   toadAsh     Deep Breath   It sucks the ash out of the air. No attack.
//   toadGulp    Gulp          The tongue goes round a friend and fetches it in, whole. No attack.
//   toadBelch   Belch         Rears up and lets one long rolling breath of fire go at one fighter (1.5). With two coals, a second
//                             at another (2.4). Burn.
//   toadCannon  Cannon        Gets its feet under it, and spits the rock flat and hard (1.62). It slides back with it.
//   toadStack   Smokestack    Points its face at the sky and coughs three times. Each lump comes down on somebody (1.7, 2.3, 2.9). Blind.
//   toadExpress Express       It spits its friend at you, head first (1.55). The friend gets up and bites (2.25), and trots home.
//   toadTongue  Tongue        Shuts its eyes. The tongue goes right across the stage and sticks to one fighter's arm (0.8), and it
//                             hauls itself over on it and lands on them (1.62).
//   toadFlop    Belly Flop    Jumps straight up off the top of the screen. Its shadow goes looking for someone, and stops (2.55).

const TOAD_HARD = 0.1, TOAD_BURST = 0.08, TOAD_EARLY = 0.7, TOAD_EATS = ['whelp', 'jackal'];
Object.assign(MOVES, {
  toadLick: {
    name: 'Lick It Up', who: 'coaltoad', hint: 'It eats the fire. Next turn it breathes the fire out', ranged: true, delay: 0.7, blows: [], bare: true, gob: 'fire',
    lead: [[0.3, 'tdPeer', 0.3], [0.52, 'tdShut', 0.2], [0.62, 'tdOut', 0.08, 'in'], [0.95, 'tdLap', 0.2], [1.16, 'tdIn', 0.18, 'in'], [1.36, 'tdGulp', 0.16, 'out'], [1.75, 'tdFull', 0.34], [2.0, 'tdFull', 0]],
    tail: [], end: 2.05,
  },
  toadRock: {
    name: 'Bite the Hill', who: 'coaltoad', hint: 'It eats a rock. Next turn it spits the rock at a fighter', ranged: true, delay: 0.7, blows: [], bare: true, gob: 'rock',
    lead: [[0.28, 'tdDown', 0.28], [0.52, 'tdGape', 0.22, 'out'], [0.64, 'tdChomp', 0.1, 'in'], [0.9, 'tdTug', 0.2], [1.02, 'tdTugB', 0.1], [1.16, 'tdTear', 0.12, 'in'], [1.4, 'tdToss', 0.22, 'out'], [1.56, 'tdGulp', 0.13, 'in'], [1.95, 'tdFull', 0.34], [2.15, 'tdFull', 0]],
    tail: [], end: 2.2,
  },
  toadAsh: {
    name: 'Deep Breath', who: 'coaltoad', hint: 'It breathes in the ash. Next turn it coughs the ash over the party', ranged: true, delay: 0.7, blows: [], bare: true, gob: 'ash',
    lead: [[0.35, 'tdBlow', 0.32], [0.62, 'tdDraw', 0.24, 'out'], [1.5, 'tdDrawB', 0.8], [1.66, 'tdGulp', 0.12, 'in'], [2.0, 'tdFull', 0.3], [2.2, 'tdFull', 0]],
    tail: [], end: 2.25,
  },
  toadGulp: {
    name: 'Gulp', who: 'coaltoad', hint: 'It swallows another enemy. Next turn it spits them at a fighter', ranged: true, delay: 0.7, blows: [], bare: true, gob: 'friend',
    lead: [[0.35, 'tdSide', 0.3], [0.6, 'tdSide', 0], [0.74, 'tdGape', 0.14], [0.82, 'tdOut', 0.07, 'in'], [1.12, 'tdWide', 0.26, 'in'], [1.28, 'tdGulp', 0.12, 'in'], [1.5, 'tdGulpB', 0.2], [1.85, 'tdFull', 0.32], [2.25, 'tdFull', 0]],
    tail: [], end: 2.3,
  },
  toadBelch: {
    name: 'Belch', who: 'coaltoad', ranged: true, delay: 1.2, el: 'fire', spits: true, plan: (F, a) => toadBreaths(F, a),
    lead: [[0.4, 'tdSwell', 0.38], [1.02, 'tdSwellB', 0.6], [1.2, 'tdSwellB', 0]],
    blows: [
      { at: 1.5, input: 'guard', wt: 9, mag: 1.15, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[-0.1, 'tdSpew', 0.11, 'in'], [0.34, 'tdSpewB', 0.36], [0.5, 'tdShutUp', 0.14]] },
      { at: 2.45, input: 'guard', wt: 9, mag: 1.0, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[-0.3, 'tdSwellB', 0.14], [-0.1, 'tdSpew', 0.11, 'in'], [0.34, 'tdSpewB', 0.36], [0.5, 'tdShutUp', 0.14]] }],
    tail: [[0.85, 'tdBurp', 0.28], [1.25, 'idle', 0.34]], end: 1.3,
  },
  toadCannon: {
    name: 'Cannon', who: 'coaltoad', ranged: true, delay: 1.2, spits: true,
    lead: [[0.34, 'tdFoot', 0.32], [0.86, 'tdLevel', 0.42], [1.3, 'tdSqueeze', 0.4]],
    blows: [{ at: 1.62, input: 'guard', wt: 13, str: 1.5, big: true, keys: [[-0.17, 'tdFire', 0.07, 'in'], [0.06, 'tdKick', 0.2, 'out'], [0.3, 'tdKick', 0]] }],
    tail: [[0.6, 'tdPeer', 0.28], [1.0, 'tdPeer', 0], [1.35, 'idle', 0.32]], end: 1.4,
  },
  toadStack: {
    name: 'Smokestack', who: 'coaltoad', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.3, spits: true, plan: (F, a) => toadRow(F, a),
    lead: [[0.42, 'tdSky', 0.4], [0.78, 'tdSkyS', 0.3], [0.9, 'tdSkyC', 0.08, 'in'], [1.12, 'tdSky', 0.2, 'out'], [1.4, 'tdSkyS', 0.24], [1.5, 'tdSkyC', 0.08, 'in']],
    blows: [
      { at: 1.7, input: 'guard', wt: 5, mag: 0.42, ash: 0, inflict: { id: 'blind', n: 1 }, keys: [[0.02, 'tdSky', 0.2, 'out'], [0.3, 'tdSkyS', 0.24], [0.4, 'tdSkyC', 0.08, 'in']] },
      { at: 2.3, input: 'guard', wt: 5, mag: 0.42, ash: 1, inflict: { id: 'blind', n: 1 }, keys: [[0.02, 'tdSky', 0.2, 'out'], [0.3, 'tdSkyF', 0.24]] },
      { at: 2.9, input: 'guard', wt: 5, mag: 0.42, ash: 2, inflict: { id: 'blind', n: 1 }, keys: [[0, 'tdSkyF', 0.1]] }],
    tail: [[0.4, 'tdCough', 0.3], [0.55, 'tdCoughB', 0.1, 'in'], [1.0, 'idle', 0.36]], end: 1.05,
  },
  toadExpress: {
    name: 'Express', who: 'coaltoad', ranged: true, delay: 1.2, spits: true,
    lead: [[0.36, 'tdSwell', 0.34], [0.9, 'tdSwellB', 0.5], [1.14, 'tdSqueeze', 0.22]],
    blows: [
      { at: 1.55, input: 'guard', wt: 10, str: 1.0, big: true, keys: [[-0.26, 'tdFire', 0.08, 'in'], [0, 'tdKick', 0.2, 'out']] },
      { at: 2.25, input: 'guard', wt: 6, str: 0.6, keys: [[-0.2, 'tdPeer', 0.3]] }],
    tail: [[0.6, 'tdPeer', 0], [1.15, 'idle', 0.34]], end: 1.2,
  },
  toadTongue: {
    name: 'Tongue', who: 'coaltoad', reach: 46, delay: 1.1,
    lead: [[0.3, 'tdPeer', 0.28], [0.54, 'tdShut', 0.22], [0.62, 'tdShut', 0]],
    blows: [
      { at: 0.8, input: 'guard', wt: 4, str: 0.45, lash: true, keys: [[-0.1, 'tdOut', 0.08, 'in'], [0.14, 'tdTaut', 0.12], [0.36, 'tdTautB', 0.2]] },
      { at: 1.62, input: 'guard', wt: 11, str: 1.0, body: true, big: true, keys: [[-0.32, 'tdGo', 0.14], [-0.14, 'tdFly', 0.18, 'lin'], [0, 'tdLand', 0.12, 'in'], [0.16, 'tdLandF', 0.14, 'out']] }],
    tail: [[0.45, 'tdSit', 0.28], [0.62, 'tdHopA', 0.14, 'out'], [0.78, 'tdHopB', 0.14, 'in'], [0.92, 'tdHopB', 0], [1.08, 'tdHopC', 0.14, 'out'], [1.24, 'tdHopD', 0.14, 'in'], [1.55, 'idle', 0.28, 'out']], end: 1.58,
  },
  toadFlop: {
    name: 'Belly Flop', who: 'coaltoad', reach: 40, delay: 1.3,
    lead: [[0.34, 'tdSquat', 0.32], [0.62, 'tdSquatB', 0.26], [0.72, 'tdLeap', 0.09, 'in'], [0.98, 'tdAway', 0.26, 'lin'], [1.4, 'tdSeek', 0.36], [1.78, 'tdSeekB', 0.34], [2.08, 'tdSeekC', 0.28]],
    blows: [{ at: 2.55, input: 'guard', wt: 14, str: 1.45, body: true, big: true, keys: [[-0.22, 'tdSeekC', 0], [0, 'tdFlop', 0.22, 'lin'], [0.08, 'tdFlopS', 0.06, 'out'], [0.26, 'tdFlopW', 0.16], [0.4, 'tdFlopV', 0.14]] }],
    tail: [[0.62, 'tdSit', 0.2], [0.78, 'tdHopA', 0.14, 'out'], [0.94, 'tdHopB', 0.14, 'in'], [1.08, 'tdHopB', 0], [1.24, 'tdHopC', 0.14, 'out'], [1.4, 'tdHopD', 0.14, 'in'], [1.7, 'idle', 0.28, 'out']], end: 1.74,
  },
});

// ---------------------------------------------------------------- its rule
const toadIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].swallows;
const TOAD_SPITS = { fire: 'toadBelch', rock: 'toadCannon', ash: 'toadStack', friend: 'toadExpress' };
const toadGulped = { toadLick: 1.2, toadRock: 1.5, toadAsh: 1.6, toadGulp: 1.22 };          // when it's down, from the move's start
const toadPal = (F, u) => F.units.filter(o => o !== u && o.side === u.side && !o.down && !o.off && !o.broken && !o.toadIn && TOAD_EATS.includes(o.kind)).sort((p, q) => Math.abs(p.x - u.x) - Math.abs(q.x - u.x) || p.id - q.id)[0] || null;
const toadPlace = F => F.living('hero').find(h => h.place) || null;
// three lumps, one for each of them in any order; with fewer than three, the rest come down on somebody again
function toadRow(F, a) {
  const R = F.living('hero').slice(); for (let i = R.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [R[i], R[j]] = [R[j], R[i]]; }
  foeWild(R, a.blows.length, F.rng).forEach((h, i) => { a.blows[i].tgt = h; }); a.target = a.blows[0].tgt;
}
// a breath for each coal in there, the second at somebody else
function toadBreaths(F, a) {
  const g = a.actor.gob; if (!g || g.n < 2) { a.blows.length = 1; return; }
  const L = F.living('hero').filter(h => h !== a.target); a.blows[0].tgt = a.target; a.blows[1].tgt = L.length ? L[Math.floor(F.rng() * L.length)] : a.target;
}
// out again: the friend it had in there. They take their next turn when they'd have been due
function toadOut(F, u, how) {
  const g = u.gob, o = g && g.pal != null ? F.units.find(q => q.id === g.pal) : null; if (!o) return null;
  o.off = false; o.toadIn = false; o.next = Math.max(F.now + (100 / o.spd) * 0.6, F.now + 0.01); fightEmit(F, 'toadOut', { unit: o, by: u, how }); return o;
}
// it swallowed wrong
function toadChoke(F, u) {
  const g = u.gob; if (!g) return; const pal = toadOut(F, u, 'choke'); u.gob = null; let n = 0;
  if (!pal) { n = Math.min(u.hp - 1, Math.round(u.hpMax * TOAD_BURST * (g.n > 1 ? 1.5 : 1))); if (n > 0) { fightHurt(F, u, n); F.stats.dealt += n; } }
  u.broken = true; u.skip = true; u.stance = null; u.stag = u.stagMax; fightEmit(F, 'toadChoke', { unit: u, dmg: Math.max(0, n), what: g.what });
}

// (its magic is set for act 3 outright, as the Brazier Bearer's: an act's foeScale raises health and strength only)
KITS.coaltoad = { name: 'The Coal Toad', art: 'coaltoad', hp: 2150, stats: { str: 46, mag: 120, def: 20, res: 12, spd: 24 }, stagger: 44, weak: ['water'], resist: ['fire'], swallows: true,
  moves: ['toadLick', 'toadRock', 'toadAsh', 'toadGulp', 'toadBelch', 'toadCannon', 'toadStack', 'toadExpress', 'toadTongue', 'toadFlop'],
  // holding something: it spits it. Otherwise it eats, a friend or a fire before anything else, with a jump at them in between
  ai: (F, u) => {
    const m = u.mem; if (u.gob) { m.ate = 0; return TOAD_SPITS[u.gob.what]; }
    m.n = (m.n || 0) + 1; const fed = m.fed !== false; m.fed = !fed;
    if (m.n > 1 && fed && F.rng() < 0.7) { const id = F.rng() < 0.5 ? 'toadTongue' : 'toadFlop'; m.jump = m.jump === id ? (id === 'toadTongue' ? 'toadFlop' : 'toadTongue') : id; return m.jump; }
    m.fed = true; let ids = ['toadRock', 'toadAsh']; if (toadPlace(F)) ids = ['toadLick', 'toadLick', 'toadLick', ...ids]; if (toadPal(F, u)) ids = ['toadGulp', 'toadGulp', 'toadGulp', ...ids];
    ids = ids.filter(id => id !== m.last); m.last = ids[Math.floor(F.rng() * ids.length)]; return m.last;
  } };
FIGHTS.coaltoad = { name: 'The Coal Toad', field: 'hills', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'coaltoad', x: 468, y: FIGHT_Y }] };
FIGHTS.toadWhelp = { name: 'The Coal Toad and a Whelp', field: 'hills', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'whelp', x: 420, y: FIGHT_Y + 14 }, { kind: 'coaltoad', x: 516, y: FIGHT_Y - 14 }] };
FIGHTS.toadJackal = { name: 'The Coal Toad and a Jackal', field: 'hills', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'jackal', x: 420, y: FIGHT_Y + 14 }, { kind: 'coaltoad', x: 516, y: FIGHT_Y - 14 }] };
FIGHTS.toadBrazier = { name: 'The Coal Toad and a Brazier Bearer', field: 'hills', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'coaltoad', x: 430, y: FIGHT_Y + 14 }, { kind: 'brazier', x: 528, y: FIGHT_Y - 14 }] };
if (typeof withParty === 'function') { FIGHTS.coaltoadAct = withParty(FIGHTS.coaltoad, [{ kind: 'mage' }, { kind: 'duelist' }], []); if (KITS.whelp) FIGHTS.toadWhelpAct = withParty(FIGHTS.toadWhelp, [{ kind: 'mage' }, { kind: 'duelist' }], []); }

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const g = toadIs(actor) ? actor.gob : null;
    if (toadIs(actor)) { if (moveId === 'toadLick' && !toadPlace(F)) moveId = 'toadRock'; if (moveId === 'toadGulp' && !toadPal(F, actor)) moveId = 'toadAsh'; }
    const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor || !toadIs(actor)) return r;
    if (a.move.gob) {
      a.toadAt = a.t0 + toadGulped[moveId]; if (moveId === 'toadLick') { a.toadFire = toadPlace(F); a.toadWipe = a.t0 + 0.9; }
      if (moveId === 'toadGulp') { a.toadPal = toadPal(F, actor); a.toadGrab = a.t0 + 0.92; }
    }
    if (a.move.spits) {
      a.toadG = g || { what: Object.keys(TOAD_SPITS).find(k => TOAD_SPITS[k] === moveId), n: 1 }; const k = g && g.early ? TOAD_EARLY : 1; a.toadLeave = a.blows[0].L - 0.2; actor.gob = g ? Object.assign(g, { going: true }) : null;
      if (k !== 1) for (const b of a.blows) b.def = Object.assign({}, b.def, b.def.str ? { str: b.def.str * k } : {}, b.def.mag ? { mag: b.def.mag * k } : {});
    }
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (a.actor.side !== 'hero') return fr0(F, a, b);
    const T = F.living('enemy').filter(u => toadIs(u) && u.gob), pre = T.map(u => [u, u.hp]), r = fr0(F, a, b);
    for (const [u, hp] of pre) if (u.hp < hp) { const M = a.toadHit || (a.toadHit = new Map()); M.set(u, (M.get(u) || 0) + hp - u.hp); }
    return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null, u = a && toadIs(a.actor) ? a.actor : null, r0 = a && a.feedTo;
    if (u && a.toadGrab && F.t >= a.toadGrab) { a.toadGrab = null; const o = a.toadPal; if (o && !o.down && !u.down) { o.off = true; o.toadIn = true; o.next = 1e9; } }
    if (u && a.toadWipe && F.t >= a.toadWipe) { a.toadWipe = null; if (!u.down && a.toadFire && a.toadFire.place) placeOut(F, a.toadFire, 'lick'); }
    if (u && a.toadAt && F.t >= a.toadAt) {
      a.toadAt = null; if (!u.down) {
        let what = a.move.gob, g = { what, n: 1, t: F.t };
        if (what === 'friend') g.pal = a.toadPal.id; u.gob = g; fightEmit(F, 'toadAte', { unit: u, what, n: 1 });
      }
    }
    if (u && a.toadLeave && F.t >= a.toadLeave) { a.toadLeave = null; const g = u.gob; if (g && g.what !== 'friend') u.gob = null; }
    const r = fu0(F);
    // fed by the Brazier Bearer: not stoked, loaded. One coal more in its mouth
    if (r0 && a.fed && !a.toadFed && toadIs(r0)) { a.toadFed = true; if (r0.stoked) { r0.stoked = false; const n = r0.gob && r0.gob.what === 'fire' ? Math.min(2, r0.gob.n + 1) : 1; r0.gob = { what: 'fire', n, t: F.t }; fightEmit(F, 'toadAte', { unit: r0, what: 'fire', n, fed: true }); } }
    // knocked out, or dazed some other way, with something in there: whoever it was climbs out
    for (const o of F.units) if (o.gob && (o.down || o.broken)) { toadOut(F, o, o.down ? 'fall' : 'choke'); o.gob = null; }
    return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act;
    if (a && toadIs(a.actor) && a.id === 'toadExpress' && a.actor.gob) { toadOut(F, a.actor, 'spat'); a.actor.gob = null; }
    if (a && a.toadHit) for (const [u, n] of a.toadHit) if (u.gob && !u.down && !u.broken) {
      if (n >= u.hpMax * TOAD_HARD) toadChoke(F, u); else if (!u.gob.early) { u.gob.early = true; u.next = Math.min(u.next, F.now + (100 / u.spd) * 0.05); fightEmit(F, 'toadHic', { unit: u }); }
    }
    return fe0(F);
  };
  // the Brazier Bearer feeds it as it feeds the whelps, while there's room in there
  if (typeof BZ_EATS !== 'undefined') {
    BZ_EATS.push('coaltoad'); const bh0 = bzHungry;
    bzHungry = function (F, u) {
      const o = bh0(F, u); if (!o || !toadIs(o) || !o.gob || (o.gob.what === 'fire' && o.gob.n < 2)) return o;
      return F.units.find(q => q !== u && q.side === u.side && !q.down && !q.off && !toadIs(q) && BZ_EATS.includes(q.kind) && !q.stoked && !(q.mem && q.mem.whBack)) || null;
    };
  }
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks toadAuto)
// One move hard enough to choke it is worth its next attack, the burst and the daze. One that isn't only hurries it.
function toadAuto(F, u, id, m, t) {
  if (m.ally || !t || !toadIs(t) || !t.gob || t.broken || !(m.blows || []).length) return 0;
  let n = 0; for (const b of m.blows) if ((b.str || 0) + (b.mag || 0) > 0) n += fightDamage(u, t, b, m, 1, F.K);
  if (n >= t.hpMax * TOAD_HARD * 0.9) return 60 + t.hpMax * TOAD_BURST * 0.5;
  return t.gob.early ? 0 : -18;
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks toadStatuses)
function toadStatuses(F, u, add) {
  if (u.down || !toadIs(u)) return; const g = u.gob; if (!g) return;
  add({ fire: 'toadFire', rock: 'toadRock', ash: 'toadAsh', friend: 'toadPal' }[g.what], g.n > 1 ? g.n : undefined); if (g.early) add('toadHic');
}
if (typeof GLOSSARY !== 'undefined') for (const e of [
  ['toadFire', 'Mouth Full: Fire', 'Its next move is Belch, a breath of fire at one fighter. Hit it hard now and it chokes.', 'The Coal Toad is holding fire in its mouth. On its next turn it breathes it at one fighter. If it has two coals, it breathes twice.'],
  ['toadRock', 'Mouth Full: Rock', 'Its next move is Cannon, one very hard hit. Hit it hard now and it chokes.', 'The Coal Toad is holding a rock in its mouth. On its next turn it spits it at one fighter, very hard.'],
  ['toadAsh', 'Mouth Full: Ash', 'Its next move is Smokestack, three hits that can blind you. Hit it hard now and it chokes.', 'The Coal Toad is holding ash in its mouth. On its next turn it coughs it over all of you, three times. It can blind you.'],
  ['toadPal', 'Mouth Full: Friend', 'Its next move is Express: it spits its friend at you. Hit it hard now and it chokes.', 'The Coal Toad is holding one of its friends in its mouth. On its next turn it spits them at you, and then they bite. If it chokes, its friend gets out.'],
]) { const g = { id: e[0], name: e[1], icon: e[0], short: e[2], full: e[3] + ' Take a tenth of its health off with one move and it chokes: it gets hurt and Broken, and the attack never comes. A smaller hit makes it spit right away, but 30% weaker.' }; GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
if (typeof GLOSSARY !== 'undefined') { const g = { id: 'toadHic', name: 'Hiccups', icon: 'toadHic', short: 'The hit was too weak. It spits right away, but 30% weaker.', full: 'A hit too weak to make the Coal Toad choke gives it the hiccups. It spits what it has in its mouth right away, but the attack is 30% weaker.' }; GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function toadIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.toadFire) return;
  const pal = { k: '#241b1d', K: '#63504b', y: '#fff2b8', o: '#ffa030', r: '#d8480c', g: '#ffc83c', a: '#8c8284', A: '#5c5458', w: '#d8d0cc' };
  const T = (a, b, c) => ({ pal, rows: ['.gK.gK.', 'KKKKKKK', 'kkkkkkk', a, b, c, '..kkk..'] });
  STATUS_ART.toadFire = T('koyyyok', 'royyyor', '.royor.'); STATUS_ART.toadRock = T('krkKkrk', 'rkKKkkr', '.rkkkr.'); STATUS_ART.toadAsh = T('kAawaAk', 'AawaAaA', '.AaaaA.'); STATUS_ART.toadPal = T('kokokok', 'rkkkkyr', '.okoko.');
  STATUS_ART.toadHic = { pal, rows: ['....ww.', '...waaw', '.ww.ww.', 'waaw...', 'waawo..', '.ww..o.', '....o..'] };
}
toadIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', toadIcons);
