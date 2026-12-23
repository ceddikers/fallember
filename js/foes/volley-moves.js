'use strict';
// VOLLEYS (v0.62.0): the Duskwing sets feathers in the air on a beat, then fire them on the same beat (data only:
// tools/check.js loads this file). Drawn in js/foes/volley.js.
//
// The user (2026-12-07): "maybe the duskwing could shoot feathers out in a ding ding ding or some sort of pattern that
// has an obvious beat to it, and then the block is that obvious beat ... setting the feathers/or some sort of projectile,
// into the air and then after a second they shoot at the player with the exact same rhythm so the player knows".
//
// m.volley (engine.js fightStart): { start, rest, fly, pats, notes, keys }
//   start  when the first shot is set (after the lead)
//   pats   the rhythms, each a list of beats in seconds from the first. One is picked by the seed and the moment.
//   rest   from the last shot set to the first fired (about a second, VOLLEY_REST at least)
//   fly    how long a shot takes from leaving to landing. The landings keep the rhythm, and every landing is a guard.
//   notes  the ding of each beat, in steps of the monster's own scale (volley.js VL_LOOK): the same note when it is set
//          and when it lands, so the answer sounds like the call.
//   keys   (vol) => the poses for the set and the shots, on the fight clock (the blows themselves carry none).
// The move's first blow is every shot but the last; its last blow is the last shot (a little heavier).
// spread 'row' (a whole-party volley): the shots go along the party, nearest first, round again.
//
// Each monster has its own take:
//   dwFeathers  Feather Volley  Duskwing. Each beat of its wings sheds a feather that hangs in the air, point first. One
//                               of the party. Rhythms of 3 or 4.
//   dwStorm     Feather Storm   Duskwing. It climbs, and four feathers hang in a fan over the whole party; then they
//                               come down along the row.
//
// Only the Duskwing has them for now (the user, 2026-12-07: "the rhythm thing, i want to be duskwing for now and then in
// future areas maybe other winged enemies can do something like it, but i really want originality"). A whole-party volley
// blocked clean all through is countered by the whole party (engine.js PARTY_COUNTER_K, view.js partyCounter).

// pose keys for the set and the shots: one pair of keys a beat, [before, pose] then [on the beat, pose]
function vlKeys(set, fire, o) {
  return vol => {
    const K = [], n = vol.sets.length, S = vol.sets, R = vol.fires;
    S.forEach((s, i) => { K.push([s - (o.setIn || 0.1), set[0], o.setIn || 0.1], [s, set[1], 0.06, 'in']); });
    if (o.hold) K.push([S[n - 1] + 0.3, o.hold, 0.28, 'out'], [R[0] - 0.24, o.hold, 0.1]);
    R.forEach((f, i) => { K.push([f - (o.fireIn || 0.1), fire[0], o.fireIn || 0.1], [f, i === n - 1 && o.last ? o.last : fire[1], 0.06, 'in']); });
    return K;
  };
}

Object.assign(MOVES, {
  // ---- the Duskwing: Feather Volley (one of the party)
  dwFeathers: {
    name: 'Feather Volley', who: 'duskwing', ranged: true, delay: 1.0, camTall: 240,
    lead: [[0.24, 'gaLift', 0.24], [0.6, 'gaRear', 0.36, 'out']],
    volley: { start: 0.8, rest: 1.0, fly: 0.22,
      pats: [[0, 0.3, 0.6], [0, 0.2, 0.6], [0, 0.4, 0.6], [0, 0.3, 0.5, 0.8]],
      notes: [[0, 2, 4], [0, 0, 4], [0, 3, 4], [0, 2, 3, 5]],
      keys: vlKeys(['gaRise1', 'gaStroke'], ['gaRise1', 'gaStroke2'], { hold: 'gaRear', last: 'gaStroke3' }) },
    blows: [
      { at: 0, input: 'guard', wt: 3, str: 0.3, body: true, keys: [] },
      { at: 0, input: 'guard', wt: 4, str: 0.42, body: true, big: true, keys: [] },
    ],
    tail: [[0.3, 'gaFollow2', 0.3], [0.7, 'gaSettle', 0.4], [1.2, 'home', 0.5]], end: 1.22,
  },
  // ---- the Duskwing: Feather Storm (the whole party)
  dwStorm: {
    name: 'Feather Storm', who: 'duskwing', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, camTall: 240,
    lead: [[0.24, 'gaLift', 0.24], [0.66, 'gaCock', 0.42, 'out']],
    volley: { start: 0.9, rest: 1.0, fly: 0.26,
      pats: [[0, 0.25, 0.5, 0.75], [0, 0.25, 0.5, 1.0], [0, 0.5, 0.75, 1.0], [0, 0.25, 0.75, 1.0]],
      notes: [[0, 2, 4, 5], [0, 2, 4, 7], [0, 4, 5, 7], [0, 2, 5, 7]],
      keys: vlKeys(['gaCock', 'gaStroke'], ['gaRise1', 'gaStroke2'], { setIn: 0.12, hold: 'gaCock3', last: 'gaStroke3' }) },
    blows: [
      { at: 0, input: 'guard', wt: 2, str: 0.26, body: true, keys: [] },
      { at: 0, input: 'guard', wt: 3, str: 0.34, body: true, big: true, keys: [] },
    ],
    tail: [[0.34, 'gaThrow3', 0.3], [0.8, 'gaSettle', 0.44], [1.3, 'home', 0.5]], end: 1.32,
  },
});

// ---- (plan 19 section 2, new basic attacks) Wing Blade: the wing's hard leading edge used like a scythe, one wide
// pass. It rows in high and banks away from him, the near wing cocked up and back over its shoulder like a blade
// drawn, hangs there a beat on the far wing (drifting, never still), then turns its whole body through the cut:
// shoulders, hips and tail swing round together and the wing comes over the top and down through him in one arc,
// carrying on low past him before it rights itself. 1 hit, its basic attack.
Object.assign(MOVES, {
  dwBlade: {
    name: 'Wing Blade', who: 'duskwing', reach: 46, delay: 1,
    lead: [[0.12, 'launch', 0.12], [0.42, 'glide', 0.3, 'in'], [0.64, 'wbBank', 0.22, 'out']],
    blows: [
      { at: 1.4, input: 'guard', wt: 7, str: 1.05, wind: -0.5, sfx: 'wbDraw',
        keys: [[-0.56, 'wbBeat', 0.2, 'out'], [-0.34, 'wbCock', 0.22, 'out'], [-0.12, 'wbCock2', 0.22], [-0.04, 'wbTurn', 0.08, 'in'], [0, 'wbCut', 0.04, 'lin'], [0.26, 'wbCutF', 0.26, 'out']] },
    ],
    tail: [[0.56, 'wbRight', 0.3, 'out'], [0.84, 'flyOut', 0.28], [1.14, 'home', 0.3]], end: 1.16,
  },
});
// (smoothing pass 2, 2026-12-07) the Flurry's whip leaves it turned right round (yaw 188): it used to spin back to face
// him in 0.2 s on the way out; now it banks round over half a second while it climbs away
if (MOVES.flurry) MOVES.flurry.tail = [[0.3, 'lashOut', 0.22, 'out'], [0.58, 'lashOut2', 0.28], [0.84, 'flyOut', 0.26], [1.12, 'home', 0.28, 'out']], MOVES.flurry.end = 1.14;
KITS.duskwing.moves.push('dwBlade');
// Wing Blade is its basic attack now (three turns in eight); the Rake stays in the mix
KITS.duskwing.ai = (F, u) => aiMix(F, u, ['dwBlade', 'rake', 'dwSnap', 'dwBlade', 'dwGale', 'flurry', 'dwBlade', 'dive']);

// In their kits, from act 1. Each opens with its volley the first time, so the fight shows it early; after that the
// volley is part of the mix (and a whole-party one only once there are two or more to aim at).
(function () {
  const add = (kind, ids, first, list) => {
    const K = KITS[kind];
    if (!K) return;
    for (const id of ids) if (!K.moves.includes(id)) K.moves.push(id);
    const prev = K.ai;
    K.ai = (F, u) => {
      const m = u.mem;
      m.vn = (m.vn || 0) + 1;
      if (m.vn === 1) return first(F);
      const id = prev(F, u);
      // about one turn in three, the volley instead (never twice running)
      const v = list(F).filter(k => k !== m.vlast);
      if (v.length && F.rng() < 0.34 && !MOVES[id].plateUp) { m.vlast = v[Math.floor(F.rng() * v.length)]; return m.vlast; }
      m.vlast = null;
      return id;
    };
  };
  const party = F => F.living('hero').length >= 2;
  add('duskwing', ['dwFeathers', 'dwStorm'], F => (party(F) ? 'dwStorm' : 'dwFeathers'), F => (party(F) ? ['dwFeathers', 'dwStorm'] : ['dwFeathers']));
})();

// test fights for the checking pages (tools/film.html &fight=volleyDusk&emove=dwFeathers)
FIGHTS.volleyDusk = { name: 'A Duskwing', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'duskwing', x: 452, y: FIGHT_Y - 6 }] };
if (typeof withParty === 'function') FIGHTS.volleyParty = withParty({ name: 'A Duskwing', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
  enemies: [{ kind: 'duskwing', x: 470, y: FIGHT_Y - 10 }] }, [{ kind: 'mage' }, { kind: 'archer' }], []);
