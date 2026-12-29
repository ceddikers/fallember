'use strict';
// THE SECRET BOSS (plan 51): the kit, in data only (tools/check.js loads this file in Node). "nobody" is a stand-in name: the bar says ???.
// Drawn in js/foes/nobody.js. Form 1 so far, and only the body (step 1): the real moves come in step 2.
//
//   nobPace    they wander over, have a look at one of you, yawn in your face and wander back (no blow)
//   nobBluff   The Last Cut   he takes hold of the thing on his back, the big banner comes up, he comes at you, and doesn't draw it (below)
//   nobMine    Mine        the rest of your own move, done to you (below)
//
// MINE, the rule of the whole fight (kit.leans, asked by engine.js). Only a PERFECT press touches him. Anything less, and he catches that hit, your
// move stops there, and he does the rest of it to you: as many kicks as you had hits left (the one you fluffed counts), in your own move's rhythm.
// Block every one of them perfectly and you get it back: the hits he took land on him after all.
// (a.nobMine on the party's act: { i, n, at, defs, cut }; u.mem.mine on him until he has answered; events 'nobCatch', 'nobBack'.)

// his kicks: a high side kick, a low one, a knee; and the last of a string, the leg straight up and down like an axe
const nobK = k => [[-0.1, 'w' + k, 0.15], [-0.07, 'w' + k, 0], [0, 'c' + k, 0.07, 'in'], [0.09, 'f' + k, 0.09, 'out']], NOB_KICKS = [nobK('H'), nobK('L'), nobK('K')], NOB_AXE = [[-0.16, 'wA', 0.18, 'out'], [-0.08, 'wA', 0], [0, 'cA', 0.08, 'in'], [0.14, 'cA', 0]];
// THE LAST CUT (the user, 2026-12-13: "sometimes grab for his sword and act like hes about to use it but not, like really make him dislikable").
// A great move's whole show, and then nothing: "NAH." Press block while he has hold of it and you've flinched: he laughs, turns his back on you, and
// heels you in the face. Hold still and most times you only get patted on the head; one time in three the heel comes anyway. His eyes stay shut
// all through the act and only open on you before the real kick, so the look still never lies. (a.bluff: { at, done, flinch, kick }; events 'nobFlinch', 'nobNah'.)
const NOB_NAH = 3.4, NOB_HOME = [[2.4, 'back', 2.1, 'lin'], [2.6, 'turnH0', 0.2], [2.62, 'turnH', 0.02], [2.95, 'idle', 0.33]];
Object.assign(MOVES, {
  nobBluff: {
    name: 'The Last Cut', banner: true, who: 'nobody', reach: 26, delay: 1.1, plan: (F, a) => { a.bluff = { at: a.t0 + NOB_NAH, from: a.t0 + 0.6 }; },
    lead: [[0.3, 'gpUp', 0.24, 'out'], [0.55, 'gpHold', 0.2], [2.25, 'gpLow', 1.5], [2.45, 'gpLow', 0], [2.7, 'gpRun', 0.22, 'in'], [2.8, 'gpYank', 0.09, 'out'], [3.35, 'gpYank', 0], [3.65, 'gpNah', 0.3], [3.85, 'gpNah', 0]],
    blows: [{ at: 4.8, input: 'guard', keys: [[-0.58, 'turnT', 0.2], [-0.56, 'turnB', 0.02], [-0.3, 'hlW', 0.24], [-0.08, 'hlW', 0], [0, 'hlC', 0.07, 'in'], [0.16, 'hlC', 0]], wt: 8, str: 0.45, body: true }],
    tail: [[0.3, 'backT', 0.14]].concat(NOB_HOME), end: 3.0,
  },
  nobPace: {
    name: 'Hm.', who: 'nobody', reach: 30, delay: 1.2,
    lead: [[0.2, 'walk', 0.2], [2.9, 'walkT', 2.7, 'lin'], [3.15, 'stopT', 0.25], [3.6, 'peerT', 0.4], [4.1, 'peerT', 0], [4.6, 'yawnT', 0.45], [5.5, 'yawnT', 0], [5.85, 'stopT', 0.33], [6.07, 'turnT', 0.22], [6.09, 'turnB', 0.02], [6.35, 'backT', 0.26],
      [9.05, 'back', 2.7, 'lin'], [9.25, 'turnH0', 0.2], [9.27, 'turnH', 0.02], [9.6, 'idle', 0.33]], blows: [], tail: [], end: 9.7,
  },
  nobMine: {
    name: 'Mine.', who: 'nobody', reach: 25, delay: 0, aimAt: (F, u) => (u.mem.mine && !u.mem.mine.to.down && F.units.includes(u.mem.mine.to) ? u.mem.mine.to : F.living('hero')[0]), plan: (F, a) => nobMinePlan(F, a),
    lead: [[0.1, 'mnUp', 0.1, 'out'], [0.3, 'mnUp', 0], [0.5, 'mnRun', 0.2, 'in']],
    blows: [0, 1, 2, 3, 4, 5].map(i => ({ at: 0.85 + i * 0.45, input: 'guard', keys: NOB_KICKS[i % 3], wt: 6, str: 0.3, body: true, kick: i % 3 })),
    tail: [[0.26, 'mnDone', 0.16], [0.5, 'mnDone', 0], [0.86, 'mnOut', 0.36], [1.1, 'idle', 0.24]], end: 1.15,
  },
});
// ---------------------------------------------------------------- from form 2: he doesn't kick your move back at you, he DOES it
// (the user, 2026-12-13: "the guy legitimately using the ability"; "from form 2 and 3 but just kicks and stuff in form 1".) nobTake: the whole move
// he caught, start to finish, at its own timing: every hit of it that did damage is one for you to block (never closer than NOB_GAP, NOB_MAX at most).
// What it looks like is the party's own effects, run by a stand-in and drawn the other way round: js/foes/nobody-take.js.
// a.take: { id, move, kind, how: 'spell' | 'arrow' | 'blade', t0, bl: [{ def, i, L, j }] } (j: which of his blows it is, if it is one)
// (approved on five of them, 2026-12-13: "yeah thats the move"; now all of the party's moves that hurt, but not ultimates, pair moves or the tug of war)
const nobHurts = d => !d.beat && ((d.str || 0) + (d.mag || 0)) > 0;
const NOB_PULL = 1.0;          // how long he takes to draw a blade out of his coat
const NOB_WAIT = 0.75;          // how long a finished spell hangs there before he sends it
const nobHow = (m, kind = m.who) => (kind === 'mage' || kind === 'healer' ? 'spell' : kind === 'archer' ? 'arrow' : 'blade');
const nobMoveId = m => Object.keys(MOVES).find(k => MOVES[k] === m);
const nobCanTake = M => { const m = M && M.move, id = m && nobMoveId(m); return !!id && !m.ult && !m.pair && !m.scene && !m.ownClock && !id.startsWith('rmLock') && m.blows.some(nobHurts); };
// how many times as long as theirs the blade is he does it with: in form 3 it is made of the black metal, in form 4 it is one of the three that go round him. He stands that
// much further off, and what comes off the blade is that much bigger (nobody3-take.js). NOB_HX: how far in front of him his hand is
const NOB_LONG = { 3: 2.4, 4: 1.7 }, NOB_HX = 9, nobForm = K => (K.four ? 4 : K.form || 1), nobReach = (K, r) => { const k = NOB_LONG[nobForm(K)] || 1; return Math.round(r * k - NOB_HX * (k - 1) - (k > 1 ? 10 : 0)); };          // (and ten closer, so that the steel of it gets to you)
function nobTakePlan(F, a) {
  const M = a.actor.mem.mine; if (!M) return; const m = M.move, id = nobMoveId(m), kind = M.to.kind, how = nobHow(m, kind), t0 = a.t0 + (how === 'blade' ? NOB_PULL : 0.4), g = n => 'g_' + kind + '_' + n; let add = 0, last = null;
  // which of its hits are yours to block: a flurry goes by at its own speed, and only the beats of it you can answer count (the last always does)
  const N = m.blows.reduce((n, d, i) => (nobHurts(d) ? i : n), -1);
  const bl = m.blows.map((d, i) => {
    let hit = nobHurts(d), L = t0 + d.at + add; if (hit && how === 'spell' && last == null) { L += NOB_WAIT; add += NOB_WAIT; }
    if (hit && last != null && L - last < NOB_GAP) { if (i !== N && L - last < 0.3) hit = false; else { add += last + NOB_GAP - L; L = last + NOB_GAP; } } if (hit) last = L; return { def: d, i, L, hit, j: -1 };
  });
  let H = bl.filter(q => q.hit); if (H.length > NOB_MAX) H = H.slice(0, NOB_MAX - 1).concat(H[H.length - 1]); const sum = H.reduce((n, q) => n + (q.def.str || 0) + (q.def.mag || 0), 0), tot = Math.min(1.1, 0.4 * H.length), K = [], add1 = (t, p, n, e) => K.push([t, p, n, e]);
  H.forEach((q, j) => { q.j = j; });
  add1(a.t0 + 0.12, 'mnUp', 0.1, 'out');
  if (how === 'blade') { for (const k of KITS[a.actor.kind].four ? [[0.3, 'n4Call', 0.18], [0.56, 'n4Call', 0], [0.64, 'n4Got', 0.08, 'in'], [0.84, 'tkDraw', 0.16], [1.02, 'tkDraw', 0]] : [[0.34, 'tkIn', 0.2], [0.46, 'tkIn', 0], [0.64, 'tkPull', 0.16, 'out'], [0.74, 'tkPull', 0], [0.84, 'tkDraw', 0.08, 'in'], [1.02, 'tkDraw', 0]]) add1(a.t0 + k[0], k[1], k[2], k[3]); for (const k of m.lead || []) add1(t0 + k[0], g(k[1]), k[2], k[3]); for (const q of bl) if (q.j < 0) for (const k of q.def.keys || []) add1(q.L + k[0], g(k[1]), k[2], k[3]); }
  else { add1(t0 + 0.2, how === 'spell' ? 'tkOut' : 'tkNock', 0.26, 'out'); if (how === 'spell') for (const q of bl) if (!q.hit) { add1(q.L, 'tkTap', 0.07, 'in'); add1(q.L + 0.16, 'tkOut', 0.12); } }
  // (his own touches: the spell hangs there finished while he puts the hand away and shuts his eyes; between two arrows the arm just hangs)
  if (how === 'spell' && H.length) { const L = H[0].L; add1(L - 0.84, 'tkWait', 0.26); add1(L - 0.5, 'tkWait', 0); }
  if (how === 'arrow') H.forEach((q, j) => { if (j && q.L - H[j - 1].L > 1) { add1(H[j - 1].L + 0.36, 'tkHang', 0.2); add1(q.L - 0.76, 'tkHang', 0); } });
  // (an arrow that does no damage of its own, up into the sky or down into the ground, is still drawn and let go)
  if (how === 'arrow') for (const q of bl) if (q.j < 0 && q.def.input === 'hold') for (const k of [[-0.6, 'tkNock', 0.16], [-0.3, 'tkAim', 0.22], [-0.14, 'tkAim', 0], [-0.07, 'tkFlick', 0.06, 'in'], [0, 'tkFlick', 0], [0.14, 'tkNockN', 0.12]]) add1(q.L + k[0], k[1], k[2], k[3]);
  const keys = d => (how === 'blade' ? (d.keys || []).map(k => [k[0], g(k[1]), k[2], k[3]]) : how === 'spell' ? [[-0.42, 'tkW', 0.16], [-0.32, 'tkW', 0], [-0.25, 'tkK', 0.07, 'in'], [0, 'tkK', 0], [0.2, 'tkF', 0.16]] : [[-0.6, 'tkNock', 0.16], [-0.3, 'tkAim', 0.22], [-0.14, 'tkAim', 0], [-0.07, 'tkFlick', 0.06, 'in'], [0, 'tkFlick', 0], [0.14, 'tkNockN', 0.12]]);
  if (how === 'blade' && typeof NobTake !== 'undefined') NobTake.poses(kind);
  a.callKeys = K; a.move = Object.assign({}, a.move, { name: m.name, ranged: !!m.ranged, reach: how === 'blade' ? nobReach(KITS[a.actor.kind], m.reach || 25) : m.reach || 25 });
  a.blows = H.map((q, j) => { const w = ((q.def.str || 0) + (q.def.mag || 0)) / sum; return Object.assign({}, a.blows[0], { i: j, L: q.L, tgt: a.target, def: Object.assign({}, a.blows[0].def, { keys: keys(q.def), str: Math.min(0.42, tot * w), wt: q.def.wt || 6, body: how === 'blade' }) }); });
  a.take = { id, move: m, kind, how, t0, bl };
}
Object.assign(MOVES, {
  nobTake: {
    name: 'Mine.', who: 'nobody', reach: 25, delay: 0, aimAt: (F, u) => MOVES.nobMine.aimAt(F, u), plan: (F, a) => nobTakePlan(F, a), lead: [],
    blows: [{ at: 0.9, input: 'guard', keys: [[-0.1, 'tkW', 0.1], [0, 'tkK', 0.07, 'in']], wt: 6, str: 0.5 }],
    tail: [[0.4, 'mnOut', 0.36], [0.64, 'idle', 0.24]], end: 1.6,
  },
});

// the moment he lets go of it: the heel, or a pat on the head and home
const nobRoll = (F, k) => { let h = Math.imul(F.seed + k * 7919, 2654435761) ^ Math.imul(F.n + 1, 1597334677); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };          // (mixed well, so whether he bluffs and whether he kicks have nothing to do with each other)
{
  const fp0 = fightPress; fightPress = function (F, p) {
    const a = F.act, B = F.phase === 'act' && a && a.bluff; if (B && !B.done && !B.flinch && p.t >= B.from && p.t < B.at && (p.key === 'act' || p.key === 'dodge')) { B.flinch = true; fightEmit(F, 'nobFlinch', { unit: a.target }); } return fp0(F, p);
  };
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const r = fu0(F), a = F.act, B = F.phase === 'act' && a && a.bluff; if (!B || B.done || F.t < B.at) return r;
    B.done = true; B.kick = !!B.flinch || nobRoll(F, 11) < 0.34; fightEmit(F, 'nobNah', { unit: a.actor, flinch: !!B.flinch }); if (B.kick) return r;
    const t = a.t0; a.blows = []; a.done = true; a.bi = 0; a.lastL = t + 5.3;
    a.callKeys = [[4.08, 'patU', 0.2], [4.2, 'patD', 0.1], [4.34, 'patU', 0.12], [4.46, 'patD', 0.1], [4.6, 'patU', 0.12], [4.72, 'patD', 0.1], [4.9, 'patD', 0], [5.15, 'turnT', 0.22], [5.17, 'turnB', 0.02]].map(k => [t + k[0], ...k.slice(1)]); a.endT = t + 5.3 + MOVES.nobBluff.end; return r;
  };
}
// ---------------------------------------------------------------- LINKS: how his own combos work (plan 51, section 3), and the first of them
// A combo is links: a few quick hits, then one big one (def.end) that sends you into the next link. He only looks at you for that one (ey: 2, at least half
// a second before it). Block it PERFECTLY and the combo stops there: he is knocked back, and whoever blocked it hits him back (their counter, one step
// stronger for every blow of it they had blocked perfectly). Dodge it in time and it stops too, with no hit back. Anything less and it goes on. b.nobT: when a blow was settled; a.nobBrk: the one that stopped it.
const nobSafe = b => b.grade === 'clean' || b.key === 'dodge' && b.grade === 'good';          // (it never touched them)
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const m = a.move; if (!m.links || a.actor.side !== 'enemy') return fr0(F, a, b); b.nobT = F.t; const rest = () => { if (a.done && a.callKeys) a.callKeys = a.callKeys.filter(k => k[0] <= b.L + 0.02); };
    if (!b.def.end || !nobSafe(b)) {
      const r = fr0(F, a, b); rest(); const n = a.blows[a.bi];
      // One press covers a wave (targets are staggered by 1 ms). The next wave needs its own press.
      if (!a.done && b.def.crash && n && n.def.crash && !n.grade && Math.abs(n.L - b.L) < 0.01) { const no = fxHelpless(n.tgt); n.pressT = no ? null : b.pressT; n.d = b.d; n.key = no ? null : b.key; n.grade = no ? 'miss' : b.grade; } return r;
    }
    // (the engine answers a string that was blocked perfectly from end to end: for this one moment, that's all there was of it)
    const keep = a.blows.slice(0, b.i + 1), C = keep.filter(q => q === b || q.grade === 'clean' && q.key === 'act'); a.nobBrk = b; a.move = Object.assign({}, m, { tail: m.stopTail, end: m.stopEnd });
    a.blows = C; C.forEach((q, i) => { q.i = i; }); let r; try { r = fr0(F, a, b); } finally { a.blows = keep; keep.forEach((q, i) => { q.i = i; }); a.bi = keep.length; } rest(); fightEmit(F, 'nobStop', { unit: a.actor, act: a, by: a.target }); return r;
  };
}
Object.assign(MOVES, {
  // STROLL: straight at one of you, looking somewhere else. A shoulder; a heel behind the knee, and as you drop | a knee is there already. Kept up off his
  // instep and his knee like a ball | and kicked away. He walks to where you'll come down, his back to you | and sends you up once more with a heel over his
  // own back, and steps out of the way. (Where you are while that goes on: nobTossOf, js/foes/nobody-links.js.)
  nobStroll: {
    name: 'Stroll', who: 'nobody', reach: 25, delay: 1, links: true,
    lead: [[0.2, 'stWalk0', 0.2], [2.35, 'stWalk', 2.15, 'lin']],
    blows: [
      { at: 2.6, input: 'guard', link: 0, k: 'bump', keys: [[-0.07, 'stBumpW', 0.14], [0, 'stBump', 0.07, 'in'], [0.14, 'stBump', 0]], wt: 4, str: 0.1, body: true },
      { at: 3.12, input: 'guard', link: 0, k: 'hook', keys: [[-0.16, 'stHookW', 0.18], [-0.1, 'stHookW', 0], [0, 'stHook', 0.09, 'in'], [0.14, 'stHookP', 0.12, 'out']], wt: 5, str: 0.14, body: true },
      { at: 4.0, input: 'guard', link: 0, k: 'knee', end: true, keys: [[-0.56, 'stSee', 0.16], [-0.32, 'stKneeW', 0.2], [-0.1, 'stKneeW', 0], [0, 'stKnee', 0.08, 'in'], [0.14, 'stKnee', 0], [0.32, 'stStand', 0.18]], wt: 9, str: 0.28, body: true },
      { at: 4.72, input: 'guard', link: 1, k: 'tap1', keys: [[-0.2, 'stTapW', 0.18], [0, 'stTap', 0.12, 'in'], [0.12, 'stTap', 0], [0.26, 'stStand', 0.14]], wt: 3, str: 0.08, body: true },
      { at: 5.3, input: 'guard', link: 1, k: 'tap2', keys: [[-0.14, 'stTap2W', 0.16], [0, 'stTap2', 0.1, 'in'], [0.1, 'stTap2', 0], [0.24, 'stStand', 0.14]], wt: 3, str: 0.08, body: true },
      { at: 6.1, input: 'guard', link: 1, k: 'side', end: true, keys: [[-0.54, 'stSee', 0.1], [-0.24, 'stSideW', 0.24], [-0.08, 'stSideW', 0], [0, 'stSide', 0.07, 'in'], [0.16, 'stSide', 0], [0.4, 'stStand', 0.24]], wt: 10, str: 0.32, body: true },
      { at: 8.0, input: 'guard', link: 2, k: 'heel', end: true, keys: [[-1.44, 'stWalk', 0.06], [-0.78, 'stWalk', 0], [-0.64, 'stTurn', 0.12], [-0.62, 'stBack', 0.02], [-0.5, 'stBackS', 0.12], [-0.22, 'stHeelW', 0.22], [-0.08, 'stHeelW', 0], [0, 'stHeel', 0.08, 'in'], [0.18, 'stHeel', 0]], wt: 12, str: 0.5, body: true },
    ],
    // (a step out of the way; you land where he was; he looks at what is lying there, and goes home)
    tail: [[0.36, 'stBackS', 0.18], [0.62, 'stGo', 0.12], [1.3, 'stGo', 0], [1.62, 'stDown', 0.3], [1.95, 'stDown', 0], [2.05, 'stGo', 0.1], [4.0, 'back', 1.95, 'lin'], [4.2, 'turnH0', 0.2], [4.22, 'turnH', 0.02], [4.55, 'idle', 0.33]], end: 4.6,
    stopTail: [[0.12, 'stOff', 0.1, 'out'], [0.5, 'stOff', 0], [0.9, 'stOffD', 0.3], [1.3, 'mnOut', 0.36], [1.6, 'idle', 0.3]], stopEnd: 1.65,
  },
});
// The other three. None of them leaves him standing in front of one of you, so where he is comes from nobWhere (js/foes/nobody-links.js), not from adv.
const nobMk = (a, def, at, tgt) => ({ def: Object.assign({}, def, { keys: [] }), i: 0, L: a.t0 + at, input: 'guard', grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null, tgt });
function nobRow(F, a, mix) { const z = a.blows[0].tgt || a.target, R = mix ? [z, ...F.living('hero').filter(u => u !== z)] : foeRow(F, F.living('hero'), a).slice(); if (mix) for (let i = R.length - 1; i > 1; i--) { const j = 1 + Math.floor(nobRoll(F, 20 + i) * i); [R[i], R[j]] = [R[j], R[i]]; } return R; }
function nobSet(a, B, K) { a.blows = B; B.forEach((b, i) => { b.i = i; }); a.target = B[0].tgt; a.multi = false; a.callKeys = K.map(k => [a.t0 + k[0], k[1], k[2], k[3]]).sort((p, q) => p[0] - q[0]); }
// where he ends up after one of them: down off whatever he was on, a moment, home
const NOB_OFF = { tail: [[0.34, 'slLand', 0.3, 'in'], [0.62, 'slStand', 0.24], [0.8, 'slStand', 0], [0.9, 'slBack', 0.1], [2.9, 'slBack', 0], [3.1, 'turnH0', 0.2], [3.12, 'turnH', 0.02], [3.45, 'idle', 0.33]], end: 3.5, stopTail: [[0.12, 'slOff', 0.1, 'out'], [0.5, 'slOff', 0], [0.9, 'slOffD', 0.3], [1.3, 'mnOut', 0.36], [1.6, 'idle', 0.3]], stopEnd: 1.65 };
// a stone flies this long; what he does with it in between, from one hit to the next (knee, then heel, then instep), quicker each time
const PB_FLY = 0.18, PB_GAP = [1.2, 1.0, 0.9, 0.9];
function nobPebblePlan(F, a) {
  const D = a.move.blows, R = nobRow(F, a, true), B = [], K = [[0.3, 'pbLook', 0.26], [0.62, 'pbLook', 0], [0.78, 'pbToe', 0.14], [0.94, 'pbFlick', 0.1, 'out'], [1.04, 'pbFlick', 0], [1.36, 'pbKnee', 0.16], [1.46, 'pbKnee', 0]]; let t = 1.9; a.pb = { at: [[0.9, 'flick'], [1.36, 'pbKnee']], kick: [], pop: 0 };
  R.forEach((h, i) => {
    B.push(nobMk(a, D[0], t, h)); a.pb.kick.push(t - PB_FLY); K.push([t - PB_FLY - 0.1, 'pbKickW', 0.14], [t - PB_FLY, 'pbKick', 0.07, 'in'], [t - PB_FLY + 0.12, 'pbKick', 0], [t + 0.2, 'pbStand', 0.2]);
    const g = i === R.length - 1 ? 1.2 : PB_GAP[i], c = [['pbTap'], ['pbHeel'], ['pbTap']][i % 3][0], k = t + g * 0.46; a.pb.at.push([k, c]); K.push([k - 0.02, c, 0.12], [k + 0.06, c, 0]);
    if (i < R.length - 1) { const q = t + g * 0.46 + g * 0.2; K.push([q, 'pbKnee', 0.12]); a.pb.at.push([q, 'pbKnee']); } t += g;
  });
  // up, very high. He waits for it, and looks at you
  const p = t - 0.18, L = p + 1.62, z = R[Math.floor(nobRoll(F, 31) * R.length)]; a.pb.pop = p; K.push([p - 0.14, 'pbPopW', 0.14], [p, 'pbPop', 0.08, 'in'], [p + 0.14, 'pbPop', 0], [p + 0.4, 'pbWait', 0.26], [L - PB_FLY - 0.46, 'pbWait', 0], [L - PB_FLY - 0.34, 'pbSee', 0.12], [L - PB_FLY - 0.12, 'pbBigW', 0.2], [L - PB_FLY, 'pbBig', 0.07, 'in'], [L - PB_FLY + 0.2, 'pbBig', 0]);
  a.pb.kick.push(L - PB_FLY); B.push(nobMk(a, D[1], L, z)); nobSet(a, B, K);
}
// up the party: a boot on the first one's shoulder, on the next one's head, and the next; a good look at the view from there; and down on them with both
function nobStonesPlan(F, a) {
  const D = a.move.blows, R = nobRow(F, a, false), n = R.length, B = R.map((h, i) => nobMk(a, D[0], 2.1 + 0.62 * i, h)), e = 2.1 + 0.62 * (n - 1), K = [[0.2, 'slWalk', 0.2], [1.72, 'slWalk', 0], [1.88, 'slHop', 0.12]]; a.st = { R, top: a.t0 + e, jump: a.t0 + e + 2.75 };
  R.forEach((h, i) => { const t = 2.1 + 0.62 * i, p = i % 2 ? 'slStepB' : 'slStep'; K.push([t, p, 0.1, 'in'], [t + 0.12, p, 0]); if (i < n - 1) K.push([t + 0.36, 'slHop', 0.18]); });
  K.push([e + 0.4, 'slOne', 0.24], [e + 0.9, 'slOne', 0], [e + 1.15, 'slView', 0.24], [e + 2.1, 'slView', 0], [e + 2.4, 'slDownS', 0.2], [e + 2.75, 'slDownS', 0], [e + 2.95, 'slTuck', 0.16, 'out'], [e + 3.06, 'slTuck', 0], [e + 3.16, 'slStomp', 0.1, 'in']);
  B.push(nobMk(a, D[1], e + 3.16, R[n - 1])); nobSet(a, B, K);
}
// one leg, straight up. Far too long. Then the road jumps with everybody on it, and the same leg goes through each of you in the air
function nobLegPlan(F, a) {
  const D = a.move.blows, R = nobRow(F, a, true), n = R.length, W = 2.9 + 1.5 * nobRoll(F, 41), L = 2.6 + W, B = R.map((h, i) => nobMk(a, D[0], L + 0.001 * i, h)), hit = i => L + 0.74 + 0.46 * i, P = [['olA', 'olAw'], ['olB', 'olBw'], ['olC', 'olCw']];
  const K = [[0.2, 'slWalk', 0.2], [1.8, 'slWalk', 0], [2.0, 'slStand', 0.16], [2.6, 'olUp', 0.5], [L - 1.2, 'olUp', 0], [L - 0.5, 'olUpS', 0.12], [L - 0.14, 'olTop', 0.2, 'out'], [L, 'olDown', 0.1, 'in'], [L + 0.18, 'olDown', 0], [L + 0.42, 'slHop', 0.2]];
  R.forEach((h, i) => { const t = hit(i), p = i === n - 1 ? P[2] : P[i % 2]; B.push(nobMk(a, i === n - 1 ? D[2] : D[1], t, h)); K.push([t - 0.12, p[1], 0.2], [t, p[0], 0.08, 'in'], [t + 0.12, p[0], 0]); });
  a.leg = { R, L: a.t0 + L, hit: R.map((h, i) => a.t0 + hit(i)), up: a.t0 + 2.6 }; nobSet(a, B, K);
}
Object.assign(MOVES, {
  nobPebble: Object.assign({ name: 'Pebble', who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobPebblePlan(F, a), lead: [],
    blows: [{ at: 1.9, input: 'guard', keys: [[0, 'pbKick', 0.1]], wt: 5, str: 0.24, k: 'stone' }, { at: 5, input: 'guard', end: true, keys: [[0, 'pbBig', 0.1]], wt: 11, str: 0.42, k: 'break' }] }, NOB_OFF, { tail: [[0.4, 'pbStand', 0.3], [0.9, 'pbStand', 0], [1.2, 'idle', 0.3]], end: 1.3, stopTail: [[0.12, 'slOff', 0.1, 'out'], [0.5, 'slOff', 0], [0.9, 'slOffD', 0.3], [1.3, 'idle', 0.34]], stopEnd: 1.4 }),
  nobStones: Object.assign({ name: 'Stepping Stones', who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, spread: 'row', plan: (F, a) => nobStonesPlan(F, a), lead: [],
    blows: [{ at: 2.1, input: 'guard', keys: [[0, 'slStep', 0.1]], wt: 5, str: 0.2, body: true, k: 'step' }, { at: 6, input: 'guard', end: true, keys: [[0, 'slStomp', 0.1]], wt: 13, str: 0.46, body: true, k: 'stomp' }] }, NOB_OFF),
  nobLeg1: Object.assign({ name: 'One Leg', banner: true, who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobLegPlan(F, a), lead: [],
    blows: [{ at: 6, input: 'guard', end: true, crash: 1, keys: [[0, 'olDown', 0.1]], wt: 13, str: 0.36, body: true, big: true, k: 'quake' }, { at: 7, input: 'guard', keys: [[0, 'olA', 0.1]], wt: 8, str: 0.26, body: true, k: 'air' }, { at: 8, input: 'guard', end: true, keys: [[0, 'olC', 0.1]], wt: 11, str: 0.34, body: true, k: 'last' }] }, NOB_OFF),
});
const NOB_GAP = 0.42, NOB_MAX = 6;          // (his kicks are never closer together than this, and never more than this)
function nobSlip(F, a, b, inTime, clean) {
  if (b.def.beat || b.def.noEvade || a.move.ally || a.counter) return false;
  // (a spell lands by itself once its keys are done: it's his unless every key was perfect)
  const auto = b.input === 'auto', P = auto ? fightPresses(a).filter(q => q.i < b.i && q.grade) : null; if (auto ? !P.length || P.every(q => q.grade === 'clean') : clean) return false;
  if (!a.nobMine && !a.target.broken) {
    const R = a.blows.filter(q => q.i >= b.i && !q.def.beat && (auto || q.input !== 'auto')); a.nobMine = { i: b.i, at: R.map(q => q.L - b.L), defs: R.map(q => q.def), cut: !a.move.pair && !a.move.scene && !a.move.ult && !auto, good: !auto && inTime };
    fightEmit(F, 'nobCatch', { unit: a.target, act: a, good: inTime });
  }
  return !a.target.broken || !inTime;
}
// your rhythm, stretched if it was too quick to block; the last one is the axe
function nobMinePlan(F, a) {
  const M = a.actor.mem.mine || { at: [0, 0.4, 0.92], defs: [] }, at = M.at.slice(0, NOB_MAX), n = at.length; let g = Infinity; for (let i = 1; i < n; i++) g = Math.min(g, at[i] - at[i - 1]); const k = g < NOB_GAP ? NOB_GAP / Math.max(0.05, g) : 1;
  a.blows = a.blows.slice(0, n); let L = a.t0 + 0.85; a.blows.forEach((b, i) => { if (i) L += Math.min(1.1, Math.max(NOB_GAP, (at[i] - at[i - 1]) * k)); const end = i === n - 1; b.L = L; b.i = i; b.tgt = a.target; b.def = Object.assign({}, b.def, end ? { keys: NOB_AXE, str: 0.5, wt: 11, big: true, kick: 3 } : {}); });
}
{
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, M = a && a.nobMine, r = fe0(F); if (!u || F.over) return r;
    if (M && a.target && !a.target.down && !a.target.broken && !u.down && u.side === 'hero') { const t = a.target; t.mem.mine = Object.assign({ to: u, move: a.move }, M); if (t.mem.mineNext == null) t.mem.mineNext = t.next; t.next = F.now; return r; }
    if (a.id !== 'nobMine' && a.id !== 'nobTake') return r; const mine = u.mem.mine; u.mem.mine = null; if (u.mem.mineNext != null) { u.next = Math.max(u.mem.mineNext, F.now + 0.01); u.mem.mineNext = null; }
    if (!mine || u.down || mine.to.down || !a.blows.every(b => b.grade === 'clean')) return r;
    // every one of them blocked perfectly: what he took lands on him after all
    const dmg = Math.round(mine.defs.reduce((s, d) => s + fightDamage(mine.to, u, d, mine.move, 1, F.K), 0)); if (dmg > 0) { fightHurt(F, u, dmg); fightEmit(F, 'nobBack', { unit: u, by: mine.to, dmg, n: mine.defs.length }); }
    if (u.down && !F.living('enemy').length) { F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); } return r;
  };
}
// ---------------------------------------------------------------- INTEREST, and how he gets back up (plan 51, sections 3 and 4)
// Five eyes by his name. F.nob: { v: 0 .. 5 in halves, seen: moves he has seen, last: { fighter: their last move }, calm }. Three open when his
// health runs out and he isn't done with you: he is only lying there. Fewer, and you have won: he gets up behind you, yawns and leaves.
//   F.nobFake: { t0, go, show }   the false win (js/foes/nobody-rise.js shows it; with nothing to show it on, the fight goes straight on)
//   F.nobBored: { t0 }            he walks off; the win stands
const NOB_EYES = 5, NOB_NEED = 3, NOB_PAY = { xp: 600, gold: 150 };
const nobOf = F => F.units.find(u => u.side === 'enemy' && KITS[u.kind].art === 'nobody');
const nobMind = F => F.nob || (F.nob = { v: 0, seen: {}, last: {}, calm: 0, t: -9, d: 0 });
function nobMood(F, n, why) {
  const N = nobMind(F), v = clamp(N.v + n, 0, NOB_EYES); if (v === N.v) return; N.d = Math.sign(v - N.v); N.v = v; N.t = F.t; const W = N.why; if (W && W.t === F.t && Math.sign(W.n) === Math.sign(n)) W.L.push(why); else if (!W || W.t !== F.t) N.why = { t: F.t, n, L: [why] }; fightEmit(F, 'nobMood', { unit: nobOf(F), up: n > 0, why });
}
function nobWatch(F, a) {
  const u = a && a.actor; if (!u) return; const N = nobMind(F), m = a.move;
  if (u.side === 'enemy') {
    if (a.nobBrk) nobMood(F, 1, 'stop');
    if (a.id === 'nobMine' || a.id === 'nobTake') { const G = a.blows.filter(b => b.grade); if (G.length && G.every(b => b.grade === 'clean')) nobMood(F, 1, 'back'); else if (G.length > 1 && G.every(b => b.grade === 'miss')) nobMood(F, -1, 'ate'); }
    return;
  }
  const hits = !m.ally && a.blows.some(b => !b.def.beat); if (!hits) { if (++N.calm >= 2) { N.calm = 0; nobMood(F, -1, 'calm'); } return; } N.calm = 0;
  const id = nobMoveId(m) || m.name, big = m.ult || m.pair || m.scene, skill = !!m.cost || big, was = N.last[u.kind]; N.last[u.kind] = id;
  if (big) nobMood(F, 1, 'big'); else if (skill && was === id) nobMood(F, -1, 'again'); else if (skill && !N.seen[id]) nobMood(F, 0.5, 'new'); N.seen[id] = true;
  const P = a.blows.filter(b => b.input !== 'auto' && b.grade); if (skill && !big && P.length && P.every(b => b.grade === 'clean')) nobMood(F, 0.5, 'clean');
}
// back on his feet, full health, one hand out (n 3: both of them, nobody2-moves.js)
function nobForm2(F, n = 2) {
  const u = nobOf(F), N = nobMind(F); u.kind = 'nobody' + n; u.st = Object.assign({}, u.st, { str: Math.round(KITS.nobody.stats.str * NOB_POW[n]) }); u.hpMax = Math.round(KITS.nobody.hp * NOB_HP[n]); u.down = false; u.hp = u.hpMax; u.fx = {}; u.stag = 0; u.broken = false; u.skip = false; u.bleed = null; u.marks = 0; u.stance = null; u.off = false; u.haste = u.slow = 0; u.mem = { turns: 1 }; N.v = 0; N.seen = {}; F.nobPaid = 1;
  F.over = null; F.nobFake = null; F.phase = 'gap'; F.gapT = F.t + 0.1; u.next = F.now + (100 / u.spd) * 0.9; fightEmit(F, 'nobForm', { unit: u, n });
}
{
  const fe0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = fe0(F); if (nobOf(F) && a && !F.nobFake) nobWatch(F, a); return r; };
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const G = F.nobFake; if (G) { if (G.show) G.show(F, G); else if (F.t >= G.t0 + 0.3) (G.three ? nobForm4 : G.two ? nobForm3 : nobForm2)(F); return; }
    const r = fu0(F); if (F.over !== 'won') return r; const u = nobOf(F); if (u && KITS[u.kind].art === 'nobody' && KITS[u.kind].form >= 2 && !KITS[u.kind].four && !F.nobBored) F.nobBored = { t0: F.t }; if (F.nobSeen || !u || u.kind !== 'nobody') return r; F.nobSeen = true;
    if (nobMind(F).v < NOB_NEED) { F.nobBored = { t0: F.t }; return r; }
    F.nobFake = { t0: F.t, go: null, show: typeof NobRise !== 'undefined' ? NobRise.step : null }; if (!F.nobFake.show) F.over = null; return r;
  };
}
const NOB_POW = { 2: 2.5, 3: 3.2, 4: 3.6 }, NOB_HP = { 2: 1.4, 3: 1.9, 4: 2.9 };          // (2026-12-15, tools/nobodybal.js) how hard each form hits, and how much HP it has, beside the first
KITS.nobody = { name: '???', art: 'nobody', bossy: true, leans: true, hp: 14000, stats: { str: 125, mag: 100, def: 20, res: 20, spd: 36, eva: 0 }, stagger: 70, weak: [], resist: [], moves: ['nobPace', 'nobStroll', 'nobPebble', 'nobStones', 'nobLeg1', 'nobBluff', 'nobMine'], ai: (F, u) => { const m = u.mem; if (m.mine) return KITS[u.kind].form >= 2 && nobCanTake(m.mine) ? 'nobTake' : 'nobMine'; m.turns = (m.turns || 0) + 1; if (!m.leg && u.hp <= u.hpMax / 2) { m.leg = true; return m.prev = 'nobLeg1'; } if (m.turns === 1) return m.prev = 'nobPace'; if (m.prev !== 'nobBluff' && m.turns > 2 && nobRoll(F, 5) < 0.22) return m.prev = 'nobBluff'; const L = ['nobStroll', 'nobPebble', 'nobStones'].filter(k => k !== m.last); return m.prev = m.last = L[Math.floor(nobRoll(F, 9) * L.length)]; } };
KITS.nobody2 = Object.assign({}, KITS.nobody, { form: 2, moves: ['nobPace', 'nobStroll', 'nobPebble', 'nobStones', 'nobLeg1', 'nobBluff', 'nobMine', 'nobTake'] });          // (form 2: for now only what his counter becomes)
FIGHTS.nobody2 = { name: '???', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'nobody2', x: 440, y: FIGHT_Y }] };
FIGHTS.nobody = { name: '???', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'nobody', x: 440, y: FIGHT_Y }] };
// auto-battle (js/auto.js) keeps him interested: never the same skill twice running from one fighter, things he hasn't seen first, and an ultimate or a pair
// move to finish a form with. It matters more the fewer eyes are open and the nearer he is to falling. His last form can't be bored.
function nobAuto(F, u, id, m, t) {
  const B = nobOf(F); if (!B || u.side !== 'hero' || KITS[B.kind].four || !m) return 0; const N = nobMind(F), need = [0, 3, 4, 5][KITS[B.kind].form || 1], gap = need - N.v, b = autoBasic(F, u, B), big = m.ult || m.pair || m.scene, skill = !!m.cost || big;
  if (gap <= -1 && N.v >= NOB_EYES) return 0; const w = b * (0.6 + 0.35 * clamp(gap, 0, 3)) * (B.hp < B.hpMax * 0.35 ? 1.8 : 1), k = nobMoveId(m) || m.name; if (m.ally) return N.calm >= 1 ? -w * 0.6 : 0;
  if (big) return w * 1.2; if (!skill) return 0; return N.last[u.kind] === k ? -w * 1.6 : N.seen[k] ? w * 0.3 : w;
}
