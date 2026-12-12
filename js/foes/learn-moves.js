'use strict';
// OLD MONSTERS LEARN (plan 16, monsters learn): docs/plan/done/16-monsters.md and docs/plan/12-story.md, "Old monsters learn.
// A Tusker met in act 3 has a move it didn't have in act 1." Data only (tools/check.js loads this file); drawn in
// js/foes/learn.js.
//
// Each monster an act keeps from the act before learns one new move for each later act it is met in, and that move
// answers what the act brings:
//   act 2, mist and dodging (the duelist joins)       act 3, out of reach and harms (the archer and the healer join)
//
//   Tusker    act 2  tkFeint    Feint        it starts its Gore and pulls up short, then hooks for real, and chops back. 2 hits
//             act 3  tkTrample  Trample      it gallops at whoever stands at the back and runs right over them. 4 hits
//   Duskwing  act 2  dwMist     Mist Dive    it climbs into the mist and is gone; it drops out of it on him and bites;
//                                            gone again; then out of the mist behind him, two kicks. 4 hits
//   Shellback act 2  shBounce   Bounce       curled up, it bounces on him twice, then high up into the mist and down. 3 hits
//   Rockjaw   act 3  rjDeep     Deep Burrow  it tunnels to whoever stands at the back: up under them for a snap, down
//                                            again, and up behind them with its whole body. 2 hits
//   Fogfang   act 3  ffLull     Sleep Howl   a low, soft howl from where it stands; two waves of fog roll over the
//                                            party, and the second puts whoever takes it in full to sleep. 2 hits
//
// Nothing here needs Kindle (area 1's rule). In act 1 every monster is exactly as before: FOE_LEARN is only read when a
// fight's def carries act 2 or 3 (js/run.js sets it), and then the engine gives the unit its learned moves (u.learn)
// and learnPick (below) works them into its turns.
//
// A move's aimBack: it goes for whoever stands furthest back (the party's back row), not a hero by the dice.

Object.assign(MOVES, {
  // ---- the Tusker, act 2: Feint. It trots over and starts its Gore (head down, a hoof scraped, sunk back) and drives
  // at him on Gore's beat, but pulls up short with a snort and rocks back on its haunches. Then the real hook, late,
  // and off its recoil it chops its tusks back down across him.
  tkFeint: {
    name: 'Feint', who: 'tusker', reach: 80, delay: 1.1,
    lead: [[0.16, 'trot1', 0.16, 'in'], [0.36, 'trot2', 0.2, 'lin'], [0.52, 'trot3', 0.16, 'out'],
      [0.76, 'lower', 0.2], [0.94, 'scrape', 0.16], [1.1, 'gather', 0.16], [1.26, 'tkFake', 0.14, 'in'], [1.44, 'tkPull', 0.18, 'out'], [1.64, 'tkSly', 0.2]],
    blows: [
      { at: 1.96, input: 'guard', wt: 7, str: 0.6, wind: -0.3, sfx: 'tSnort',
        keys: [[-0.14, 'tkGather2', 0.18], [-0.04, 'drive', 0.1, 'in'], [0, 'hook', 0.04, 'lin'], [0.12, 'tkHookF', 0.12, 'out']] },
      { at: 2.26, input: 'guard', wt: 8, str: 0.7, wind: -0.14, sfx: 'tSnort',
        keys: [[-0.08, 'tkChopUp', 0.06], [0, 'tkChop', 0.08, 'in'], [0.16, 'tkChopF', 0.16, 'out']] },
    ],
    tail: [[0.4, 'settle', 0.24], [0.6, 'turn', 0.2, 'in'], [0.82, 'trotHome', 0.22, 'lin'], [0.98, 'home', 0.16, 'out']], end: 1.0,
  },
  // ---- the Tusker, act 3: Trample. Stamps once at home, sinks back, springs, and gallops at whoever stands at the
  // back; it runs right over them, four hooves coming down on them one after another, and on past; it skids, wheels
  // round, and trots home. The fastest string it has.
  tkTrample: {
    name: 'Trample', who: 'tusker', reach: 22, delay: 1.3, aimBack: true,
    lead: [[0.2, 'paw', 0.14], [0.4, 'pawDown', 0.12], [0.66, 'set', 0.22]],
    blows: [
      { at: 1.4, input: 'guard', wt: 4, str: 0.3, wind: -0.6, sfx: 'tSquealC', body: true,
        keys: [[-0.5, 'spring', 0.16], [-0.1, 'tkRun', 0.4, 'in'], [0, 'tkStompA', 0.1, 'in'], [0.1, 'tkLiftB', 0.1]] },
      { at: 1.66, input: 'guard', wt: 4, str: 0.3, body: true,
        keys: [[0, 'tkStompB', 0.1, 'in'], [0.1, 'tkLiftC', 0.1]] },
      { at: 1.92, input: 'guard', wt: 4, str: 0.3, body: true,
        keys: [[0, 'tkStompC', 0.1, 'in'], [0.1, 'tkLiftD', 0.1]] },
      { at: 2.18, input: 'guard', wt: 6, str: 0.45, body: true, wind: -0.1, sfx: 'tSnort',
        keys: [[0, 'tkStompD', 0.1, 'in'], [0.16, 'tkPast', 0.16, 'out']] },
    ],
    tail: [[0.44, 'tkSkid', 0.28], [0.7, 'tkWheel', 0.26, 'in'], [1.1, 'trotHome', 0.4, 'lin'], [1.28, 'home', 0.18, 'out']], end: 1.3,
  },

  // ---- the Duskwing, act 2: Mist Dive. It climbs on hard beats into the mist overhead and is gone (only its shadow
  // crosses the floor). It folds and drops out of the mist on him feet first, bites off the rebound, and beats back up
  // into the mist. Then out of the mist behind him, low: a kick from one foot, and the other off its rebound.
  dwMist: {
    name: 'Mist Dive', who: 'duskwing', reach: 18, delay: 1.2,
    lead: [[0.1, 'launch', 0.1], [0.4, 'climb', 0.3, 'out'], [0.64, 'dmStall', 0.24], [0.98, 'dmUp', 0.34, 'in'], [1.42, 'dmHide', 0.44]],
    blows: [
      { at: 2.12, input: 'guard', wt: 7, str: 0.6, wind: -0.5, sfx: 'dDive', body: true,
        keys: [[-0.5, 'dmFold', 0.2], [-0.07, 'dmDrop', 0.36, 'in'], [0, 'grab', 0.07, 'lin'], [0.14, 'dmGrabF', 0.14, 'out']] },
      { at: 2.4, input: 'guard', wt: 4, str: 0.35, wind: -0.1, sfx: 'dFlap',
        keys: [[-0.06, 'biteBack', 0.06], [0, 'bite', 0.06, 'in'], [0.14, 'biteF', 0.14, 'out'], [0.5, 'dmUp2', 0.36, 'in']] },
      { at: 3.42, input: 'guard', wt: 4, str: 0.35, wind: -0.4, sfx: 'dScreech',
        keys: [[-0.5, 'dmBehind', 0.02], [-0.12, 'dmSwoop', 0.38, 'in'], [0, 'dmKick1', 0.12, 'in'], [0.12, 'dmKick1F', 0.12, 'out']] },
      { at: 3.74, input: 'guard', wt: 5, str: 0.45, wind: -0.1, sfx: 'dFlap',
        keys: [[-0.08, 'dmKick2B', 0.08], [0, 'dmKick2', 0.08, 'in'], [0.14, 'dmKick2F', 0.14, 'out']] },
    ],
    tail: [[0.44, 'dmUp3', 0.3, 'in'], [0.62, 'dmHomeHi', 0.06], [1.12, 'dmDown', 0.5, 'out'], [1.4, 'home', 0.28]], end: 1.42,
  },

  // ---- the Shellback, act 2: Bounce. It tucks into a ball at home, rocks back, and bounds at him: down on him once,
  // a small bounce and down on him again, then a great bound up into the mist; it hangs there turning, and comes down
  // on him like a dropped stone. It rolls home and opens up.
  shBounce: {
    name: 'Bounce', who: 'shellback', reach: 20, delay: 1.2,
    lead: [[0.26, 'tuck0', 0.26], [0.6, 'tuck', 0.34, 'out'], [0.8, 'sbRock', 0.2], [1.08, 'sbHop1', 0.28, 'out']],
    blows: [
      { at: 1.36, input: 'guard', wt: 5, str: 0.4, wind: -0.3, sfx: 'shHiss', body: true,
        keys: [[-0.12, 'sbFall1', 0.16, 'in'], [0, 'sbHit1', 0.04, 'in'], [0.12, 'sbRb1', 0.12, 'out']] },
      { at: 1.62, input: 'guard', wt: 4, str: 0.35, body: true,
        keys: [[-0.06, 'sbFall2', 0.04, 'in'], [0, 'sbHit2', 0.06, 'in'], [0.16, 'sbRb2', 0.16, 'out'], [0.5, 'sbUp', 0.34, 'out'], [0.8, 'sbHang', 0.3]] },
      { at: 2.9, input: 'guard', wt: 11, str: 1.0, wind: -0.46, sfx: 'shHiss', body: true,
        keys: [[-0.08, 'sbDrop', 0.4, 'in'], [0, 'sbCrash', 0.08, 'in'], [0.2, 'sbCrashF', 0.2, 'out']] },
    ],
    tail: [[0.44, 'sbLand', 0.24], [1.02, 'rlHome', 0.58, 'lin'], [1.22, 'rlStop', 0.2, 'out'], [1.54, 'rlOpen', 0.32], [1.87, 'home', 0.33, 'out']], end: 1.89,
  },

  // ---- the Rockjaw, act 3: Deep Burrow. It digs in at home and tunnels to whoever stands at the back. Up under them
  // with no warning but a quick crack: one snap, and back down. Then the ridge runs round behind them, the floor heaves,
  // and it bursts up behind them with its whole body.
  rjDeep: {
    name: 'Deep Burrow', who: 'rockjaw', reach: 44, delay: 1.3, aimBack: true,
    lead: [[0.2, 'dg0', 0.2], [0.36, 'dgA', 0.16, 'in'], [0.5, 'dgB', 0.14], [0.64, 'dgC', 0.14], [0.8, 'dgD', 0.16], [0.96, 'dgGone', 0.16, 'in'],
      [1.5, 'tun2', 0.54, 'lin'], [1.72, 'lurk', 0.22]],
    blows: [
      { at: 2.2, input: 'guard', wt: 6, str: 0.55, wind: -0.24, sfx: 'rjGrowl', body: true,
        keys: [[-0.2, 'lurk2', 0.1], [-0.06, 'rdUp', 0.12, 'in'], [0, 'rdSnap', 0.06, 'in'], [0.14, 'rdSnapF', 0.14, 'out'], [0.4, 'rdDrop', 0.24, 'in']] },
      { at: 3.5, input: 'guard', wt: 12, str: 1.2, wind: -0.46, sfx: 'rjRumble', body: true,
        keys: [[-0.7, 'rdUnder', 0.2], [-0.3, 'rdLurkB', 0.22], [-0.12, 'rdBur0B', 0.18, 'in'], [-0.04, 'rdOpenB', 0.08, 'out'], [0, 'rdBurstB', 0.04, 'in'], [0.2, 'rdBurstFB', 0.2, 'out']] },
    ],
    tail: [[0.42, 'rdHangB', 0.22, 'out'], [0.62, 'rdDropB', 0.2, 'in'], [0.8, 'rdDrop2B', 0.18, 'out'],
      [1.36, 'tunHome', 0.56, 'lin'], [1.58, 'riseA', 0.22, 'out'], [1.9, 'riseB', 0.32, 'out'], [2.12, 'home', 0.22]], end: 2.14,
  },

  // ---- the Fogfang, act 3: Sleep Howl. From where it stands it drops low and howls softly at the party, head level,
  // and a wave of fog rolls out over them; it draws breath, lifts its head, and a second, longer howl rolls out. Each
  // wave falls on one of the party (spread); the second puts whoever takes it in full to sleep.
  ffLull: {
    name: 'Sleep Howl', who: 'fogfang', ranged: true, spread: true, delay: 1.0,
    lead: [[0.3, 'llSit', 0.3], [0.72, 'llDraw', 0.42, 'out']],
    blows: [
      { at: 1.5, input: 'guard', wt: 2, str: 0.3, wind: -0.62, sfx: 'llCroon',
        keys: [[-0.38, 'llDraw2', 0.3], [0, 'llCroon', 0.24, 'in'], [0.3, 'llCroonF', 0.3, 'out']] },
      { at: 2.5, input: 'guard', wt: 3, str: 0.3, wind: -0.62, sfx: 'llHowl', inflict: { id: 'sleep', n: 2 },
        keys: [[-0.5, 'llBreath', 0.2], [-0.14, 'llRise', 0.3], [0, 'llHowl', 0.14, 'in'], [0.5, 'llHold', 0.5], [0.84, 'llDown', 0.34]] },
    ],
    tail: [[1.24, 'home', 0.4]], end: 1.26,
  },
});

// What each kind learns, by act: { act: { moves: [...], str } }. str: a small push to its STR in that act and after.
const FOE_LEARN = {
  tusker: { 2: { moves: ['tkFeint'], str: 2 }, 3: { moves: ['tkTrample'], str: 2 } },
  duskwing: { 2: { moves: ['dwMist'], str: 2 } },
  shellback: { 2: { moves: ['shBounce'], str: 2 } },
  rockjaw: { 3: { moves: ['rjDeep'], str: 2 } },
  fogfang: { 3: { moves: ['ffLull'], str: 2 } },
};
// What a kind has learned by an act: { moves, str } (nothing in act 1)
function learnOf(kind, act) {
  const L = FOE_LEARN[kind], out = { moves: [], str: 0 };
  if (!L) return out;
  for (let a = 2; a <= (act || 1); a++) if (L[a]) { out.moves.push(...L[a].moves.filter(id => MOVES[id])); out.str += L[a].str || 0; }
  return out;
}
// Every move a kind ever learns (the checking pages: tools/film.html &emove)
const learnAll = kind => learnOf(kind, 9).moves;

// (plan 16, monsters learn) Called by the engine after the kit's own AI has chosen (only for a unit with u.learn).
// Its second turn shows the newest move it learned; after that a learned move about one turn in three, never the
// same one twice running. A kit's special picks (Shell Up, the howl that rallies the pack) are left alone.
function learnPick(F, u, id) {
  const L = u.learn, m = u.mem, M = MOVES[id];
  m.lt = (m.lt || 0) + 1;
  if (!L || !L.length || (M && (M.plateUp || (M.blows || []).some(b => b.rally)))) return id;
  let pick = null;
  if (m.lt === 2 && !m.lnUsed) pick = L[L.length - 1];
  else if (m.lt > 2 && m.prevLearn !== id && F.rng() < 0.34) {
    const fresh = L.filter(k => k !== m.prevLearn);
    pick = fresh.length ? fresh[Math.floor(F.rng() * fresh.length)] : null;
  }
  if (pick) { m.lnUsed = true; m.prevLearn = pick; return pick; }
  m.prevLearn = null;
  return id;
}

// test fights for the checking pages (tools/film.html: &fight=learnTusker&emove=tkFeint; add &with=archer for the
// moves that go for the back row)
FIGHTS.learnTusker = { name: 'A Tusker', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'tusker', x: 452, y: FIGHT_Y }] };
FIGHTS.learnDusk = { name: 'A Duskwing', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'duskwing', x: 452, y: FIGHT_Y - 6 }] };
