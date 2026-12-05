'use strict';
// Moves and fighters, as data.
//
// A move:
//   lead     pose keys from the start of the move: [time the pose is reached, pose, seconds taken, ease]
//   blows    one entry per blow:
//     at       landing time, from the start of the move. Never changes once the move has begun.
//     input    'press' (a hero's attack), 'guard' or 'dodge' (the answer to an enemy's attack)
//     dmg      damage before timing
//     counter  true if a clean guard counters it (shown by a blue flash)
//     keys     pose keys timed from the landing: [seconds from the landing, pose, seconds taken, ease].
//              The swing starts 0.045 s before the landing so the freeze on contact catches it mid-cut.
//     wind     when the wind-up sound plays, from the landing (negative: before it), and its name (sfx)
//     slash    the slash drawn for the swing (see Fx.slash)
//   tail     pose keys after the last blow that landed, timed from its landing
//   end      seconds from the last landing until the move is over
//   cutTail, cutEnd   the same, when a missed press ended a chain early
//   reach    how far in front of its target the attacker stands to strike, in art pixels
//   ranged   true: it attacks from where it stands
//   who      the fighter (ART) that performs it, for the checking pages
//
// Rule for the data: the next blow's first key may not begin until 0.16 s after the previous landing,
// because a late press can still arrive until then. The beat-strip page checks this.

const MOVES = {
  // milestone 0's test move: three cuts with uneven gaps, the last one heavy
  testChain: {
    name: 'Three cuts', who: 'puppet', reach: 42,
    lead: [[0.06, 'ready', 0.06], [0.3, 'dash', 0.22]],
    blows: [
      { at: 0.56, input: 'press', dmg: 4, wind: -0.24, sfx: 'windA',
        keys: [[-0.16, 'gatherA', 0.08], [0, 'cutA', 0.045, 'in'], [0.11, 'followA', 0.06, 'out']],
        slash: { a0: 140, a1: -58, r: 35, w: 8 } },
      { at: 0.96, input: 'press', dmg: 4, wind: -0.23, sfx: 'windB',
        keys: [[-0.15, 'gatherB', 0.08], [0, 'cutB', 0.045, 'in'], [0.11, 'followB', 0.06, 'out']],
        slash: { a0: -150, a1: 98, r: 35, w: 8 } },
      { at: 1.48, input: 'press', dmg: 6, wind: -0.34, sfx: 'windC',
        keys: [[-0.24, 'gatherC', 0.1], [0, 'cutC', 0.045, 'in'], [0.12, 'followC', 0.07, 'out']],
        slash: { a0: 104, a1: -72, r: 38, w: 11 } },
    ],
    tail: [[0.28, 'settle', 0.12], [0.52, 'home', 0.22]], end: 0.54,
    cutTail: [[0.24, 'slip', 0.1], [0.42, 'settle', 0.12], [0.68, 'home', 0.22]], cutEnd: 0.7,
  },

  // the hero's basic chain: a dash, a falling cut, a rising backhand, and a heavy two-handed cut.
  // The same beats as the test move, which the beat strips and the bot already proved.
  heroChain: {
    name: 'Three cuts', who: 'hero', reach: 58,
    // a held crouch, then a burst that brakes into place (fast start, slowing down)
    lead: [[0.1, 'ready', 0.08], [0.3, 'dash', 0.17, 'out']],
    blows: [
      { at: 0.56, input: 'press', dmg: 5, wind: -0.24, sfx: 'windA',
        keys: [[-0.16, 'gatherA', 0.08], [0, 'cutA', 0.045, 'in'], [0.11, 'followA', 0.06, 'out']],
        slash: { a0: 128, a1: -52, r: 44, w: 8 } },
      { at: 0.96, input: 'press', dmg: 5, wind: -0.23, sfx: 'windB',
        keys: [[-0.15, 'gatherB', 0.08], [0, 'cutB', 0.045, 'in'], [0.11, 'followB', 0.06, 'out']],
        slash: { a0: -160, a1: 92, r: 44, w: 8 } },
      { at: 1.48, input: 'press', dmg: 8, wind: -0.34, sfx: 'windC',
        keys: [[-0.26, 'gatherC', 0.08], [-0.05, 'coilC', 0.19], [0, 'cutC', 0.045, 'in'], [0.12, 'followC', 0.07, 'out']],
        slash: { a0: 150, a1: -60, r: 46, w: 12 } },
    ],
    tail: [[0.28, 'settle', 0.12], [0.52, 'home', 0.22]], end: 0.54,
    cutTail: [[0.24, 'slip', 0.1], [0.42, 'settle', 0.12], [0.68, 'home', 0.22]], cutEnd: 0.7,
  },

  // The golem's three attacks. It walks over for the two strikes and pounds the floor from home.
  // Each swing always takes the same time once it starts; every one has its own wind-up sound.
  slam: {
    name: 'Haymaker', who: 'golem', reach: 64,
    lead: [[0.2, 'walk1', 0.2], [0.45, 'walk2', 0.22], [0.72, 'walk3', 0.24]],
    blows: [
      { at: 1.45, input: 'guard', dmg: 10, wind: -0.46, sfx: 'gWind',
        keys: [[-0.45, 'cock', 0.25], [0, 'punch', 0.06, 'in'], [0.14, 'punchF', 0.08, 'out']] },
    ],
    tail: [[0.32, 'recover', 0.2], [0.62, 'back1', 0.26], [0.92, 'home', 0.28]], end: 0.95,
  },
  smash: {
    name: 'Overhead smash', who: 'golem', reach: 56,
    lead: [[0.2, 'walk1', 0.2], [0.45, 'walk2', 0.22], [0.72, 'walk3', 0.24]],
    blows: [
      { at: 1.65, input: 'guard', dmg: 13, counter: true, wind: -0.62, sfx: 'gFlash', flashAt: -0.3,
        keys: [[-0.65, 'raise', 0.25], [-0.3, 'flash', 0.1], [-0.14, 'raised', 0.1], [0, 'smash', 0.07, 'in'], [0.16, 'smashF', 0.1, 'out']] },
    ],
    tail: [[0.36, 'recover', 0.2], [0.66, 'back1', 0.26], [0.96, 'home', 0.28]], end: 1.0,
  },
  pound: {
    name: 'Ground pound', who: 'golem', ranged: true,
    lead: [[0.15, 'brace', 0.15]],
    blows: [
      { at: 1.25, input: 'dodge', dmg: 11, wind: -0.72, sfx: 'gRumble', poundAt: -0.34,
        keys: [[-0.72, 'lift', 0.32], [-0.34, 'pound', 0.07, 'in'], [0, 'pound', 0.01], [0.2, 'rise', 0.16]] },
    ],
    tail: [[0.5, 'home', 0.25]], end: 0.55,
  },
};

// Fighters. basic: the move the action key starts. counter: damage of the free hit after a clean guard
// of a blue-flash strike. passive: never takes a turn. ai(F, unit): picks an enemy's move.
const KITS = {
  puppet: { name: 'Stand-in', art: 'puppet', hp: 30, basic: 'testChain', counter: 5 },
  post: { name: 'Training post', art: 'post', hp: 60, passive: true },
  hero: { name: 'Hero', art: 'hero', hp: 60, basic: 'heroChain', counter: 12 },
  golem: {
    name: 'Sparring Golem', art: 'golem', hp: 160, moves: ['slam', 'smash', 'pound'],
    // each attack shown once on its own, in order; then a seeded mix that never repeats one three times
    ai(F, u) {
      const m = u.mem, list = KITS.golem.moves;
      m.n = (m.n || 0) + 1;
      let id = m.n <= 3 ? list[m.n - 1] : list[Math.floor(F.rng() * 3)];
      if (m.n > 3 && id === m.last && id === m.last2) id = list[(list.indexOf(id) + 1 + Math.floor(F.rng() * 2)) % 3];
      m.last2 = m.last; m.last = id;
      return id;
    },
  },
};

const FIGHTS = {
  golem: { heroes: [{ kind: 'hero', x: 196, y: FIGHT_Y }], enemies: [{ kind: 'golem', x: 452, y: FIGHT_Y }] },
  test: { heroes: [{ kind: 'puppet', x: 196, y: FIGHT_Y }], enemies: [{ kind: 'post', x: 444, y: FIGHT_Y }] },
};

// Every pose key of an action so far, with times on the fight clock, in order.
function actionKeys(a) {
  const m = a.move, K = [];
  const add = (t, k) => K.push({ t: t + k[0], pose: k[1], in: k[2], ease: k[3] });
  for (const k of m.lead || []) add(a.t0, k);
  const n = a.done ? a.bi : a.blows.length;
  for (let i = 0; i < n; i++) for (const k of a.blows[i].def.keys) add(a.blows[i].L, k);
  if (a.done) for (const k of (a.cut ? m.cutTail || m.tail : m.tail)) add(a.lastL, k);
  return K;
}

// The pose at time t: every channel eased at one speed from the last pose reached to the next.
// base: the pose before the first key. P: the fighter's table of poses.
function poseAt(K, P, base, t) {
  let cur = P[base], out = cur;
  for (const k of K) {
    if (t >= k.t) { cur = out = P[k.pose]; continue; }
    if (t > k.t - k.in) {
      let u = (t - (k.t - k.in)) / k.in;
      u = k.ease === 'in' ? u * u : k.ease === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u);
      const to = P[k.pose]; out = {};
      for (const c in cur) out[c] = cur[c] + (to[c] - cur[c]) * u;
    }
    break;
  }
  return out;
}

// Checks a move's data against the rules above. Returns a list of problems (empty when it's sound).
function checkMove(id) {
  const m = MOVES[id], bad = [];
  let prevEnd = (m.lead || []).reduce((a, k) => Math.max(a, k[0]), 0);
  m.blows.forEach((b, i) => {
    const first = b.at + b.keys[0][0] - b.keys[0][2];
    if (i === 0 && first < prevEnd - 1e-9) bad.push(`blow 1 gathers at ${first.toFixed(3)} before the lead ends at ${prevEnd.toFixed(3)}`);
    if (i > 0 && first < m.blows[i - 1].at + 0.16 - 1e-9) bad.push(`blow ${i + 1} gathers ${(first - m.blows[i - 1].at).toFixed(3)} s after the last landing (needs 0.16)`);
    if (!b.keys.some(k => k[0] === 0)) bad.push(`blow ${i + 1} has no pose on its landing`);
    for (let j = 1; j < b.keys.length; j++) if (b.keys[j][0] - b.keys[j][2] < b.keys[j - 1][0] - 1e-9) bad.push(`blow ${i + 1} key ${j + 1} starts before key ${j} is reached`);
  });
  return bad;
}
