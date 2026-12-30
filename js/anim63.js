// Plan 63: hits that land hard, and bigger poses (docs/plan/63-hits-that-land.md). Behind ANIM63 (js/fx.js);
// ?kit=62 shows the game as plan 62 left it. Nothing here moves a hit, a press window or the end of a move: the hold
// on contact is drawn only (the pose waits, then catches up over what follows: View.warp), the engine's own room for
// the last blow (js/engine.js freezeOf) is left as it is, and every reaction is drawn on the one who is hit.
const H63 = {
  // ---- 1a: how heavy a blow is, in four steps, from its weight (blowWeight, 0 to about 1.3)
  // crushing: a heavy blow that ends a move, or any heavy blow of a boss or an ultimate
  cls(W, a, b) {
    if (W < 0.3) return 'light';
    if (W < 0.6) return 'medium';
    if (W < 0.95) return 'heavy';
    const last = a && b && a.blows && a.blows[a.blows.length - 1] === b, boss = a && KITS[a.actor.kind] && KITS[a.actor.kind].boss;
    return last || boss || (a && a.move && a.move.ult) ? 'crushing' : 'heavy';
  },
  HOLD: { light: [0.05, 0.08], medium: [0.08, 0.12], heavy: [0.11, 0.17], crushing: [0.14, 0.2] },
  // the hold on contact for a blow of weight W pressed g (good / clean; a miss keeps the old short one). In a quick
  // string (the next blow under 0.2 s away) the old hold, or the string would stutter.
  hold(g, W, a, b) {
    const old = freezeOf(g, W);
    if (g !== 'clean' && g !== 'good') return old;
    const nb = a && a.blows ? a.blows[a.blows.indexOf(b) + 1] : null;
    if (nb && nb.L - b.L < 0.2) return old;
    const h = this.HOLD[this.cls(W, a, b)][g === 'clean' ? 1 : 0];
    return nb ? Math.min(Math.max(old, h), Math.max(old, (nb.L - b.L) * 0.4)) : Math.max(old, h);
  },
  // the time the hold took, made up over what comes before the next blow (caught up 0.13 s before it), not in a tenth
  // of a second
  soften(w, a, b) {
    const nb = a.done ? null : a.blows[a.blows.indexOf(b) + 1];
    if (nb) w.catch = clamp(nb.L - 0.13 - (w.t0 + w.hold), w.catch, 0.5);
  },
};

// ---- the push tool (part 2a, and the party's reactions in 1b): a pose pushed k times as far from a base pose (k > 1 goes
// further, k < 1 stays nearer), in every number it moves; switches (which foot leads, which way it faces, a weapon
// that glows) are taken from the pose as they are. Then `add` (for example { drop: 3 }: castRig hips 3 lower).
const P63_KEEP = new Set(['adv', 'air', 'face', 'stOn', 'lunge', 'coil', 'k', 'wk', 'pull', 'look', 'sb', 'palm', 'bk', 'fl', 'rest', 'sw', 'surf', 'fear', 'glow', 'fby', 'ffy', 'jy', 'ha', 'haA', 'dz', 'roll']);
function push63(base, pose, k, add) {
  const o = {};
  for (const [n, v] of Object.entries(pose)) {
    const b = base[n];
    o[n] = typeof v === 'number' && typeof b === 'number' && !P63_KEEP.has(n) ? b + (v - b) * k : v;
  }
  for (const [n, v] of Object.entries(add || {})) o[n] = (typeof o[n] === 'number' ? o[n] : 0) + v;
  return o;
}
// how a body's hips go lower: castRig people raise `drop`, the hero's sculpted body `crouch`
// (the hero: his stance's hip height sth, lower by px, and the bend in his knees and back, crouch)
const low63 = (A, px) => ('sth' in A.poses.idle ? { sth: -px, crouch: px * 1.5 } : { drop: px });
// how low a pose's hips are (larger is lower), to find a move's low point
const hipsLow63 = p => (!p ? -99 : typeof p.sth === 'number' ? -p.sth : (p.drop || 0));

// ---- 1b: the party's three reactions to a blow they take. Light: a flinch (head and shoulders back, feet stay).
// Medium: the stagger they have now (their hurt pose, a step back). Heavy and crushing: thrown (further back than hurt,
// the hips dropping as a knee gives), then a low recovery into their stance.
const PARTY63 = ['hero', 'duelist', 'archer', 'healer', 'mage'];
if (ANIM63) {
  REACT.flinch63 = { life: 0.36, keys: [[0, 'flinch63'], [0.1, 'flinch63'], [0.36, 'idle']],
    dx: (u, r) => { const s = Math.max(0, u * 0.36 - (r.hold || 0)), k = 16; return -(3 + 5 * (r.w || 0)) * k * s * Math.exp(1 - k * s); } };
  REACT.thrown63 = { life: 0.86, keys: [[0, 'thrown63'], [0.24, 'thrown63'], [0.46, 'recover63'], [0.86, 'idle']],
    dx: (u, r) => { const s = Math.max(0, u * 0.86 - (r.hold || 0)), k = 8; return -(13 + 12 * Math.min(1.3, r.w || 0)) * k * s * Math.exp(1 - k * s); } };
  for (const [name, A] of Object.entries(ART)) {
    if (!A || !A.poses || !A.poses.hurt || !A.poses.idle || !PARTY63.some(k => name.toLowerCase().startsWith(k))) continue;
    const I = A.poses.idle, H = A.poses.hurt;
    A.poses.flinch63 = push63(I, H, 0.45);
    A.poses.thrown63 = push63(I, H, 1.25, low63(A, 2.5));
    A.poses.recover63 = push63(I, H, 0.35, low63(A, 2));
  }
}
H63.partyReact = cls => cls === 'light' ? 'flinch63' : cls === 'medium' ? 'hurt' : 'thrown63';
// how much harder an enemy is thrown back by a blow of each weight (its spring push and rock, View.recoilOf)
H63.ENEMY_AMP = { light: 1, medium: 1.12, heavy: 1.3, crushing: 1.5 };

// ---- 1b and 1c, a party blow that lands on an enemy: thrown back harder by a heavier blow (a crushing one lifts a light
// foe off its feet), and under a heavy or crushing blow a short shake the way it went (none for light and medium ones;
// the blow that wins the fight has its own). Settings, Reduced motion turns the shake down as it does every other.
H63.enemyHit = function (V, tv, e, a, W, dir) {
  const cls = this.cls(W, a, e.blow);
  tv.hit.amp *= this.ENEMY_AMP[cls];
  if (cls === 'crushing' && (tv.art.mass || 1) < 1 && !tv.art.floats) tv.hit.up = true;
  if (e.finale || (cls !== 'heavy' && cls !== 'crushing')) return;
  const k = Math.min(1, Math.max(0, (W - 0.6) / 0.5));
  V.shake = cls === 'crushing' ? { t0: e.t, amp: 3 + k, dir, len: 0.2 } : { t0: e.t, amp: 1.5 + k, dir, len: 0.12 + 0.08 * k };
};

// ---- part 2: bigger poses. A move's wind-ups (every key before a hit, but the hit itself and what follows it) pushed k
// times as far from the fighter's standing pose, in the body only (feet, hips, lean, hands, the weapon's angle: never the
// switches or how far the body travels); and its lowest point after the last hit pushed lower. New pose names only
// (name + '63'), so nothing else that plays the old pose changes; no key's time moves.
const BODY63 = ['ff', 'fb', 'drop', 'lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy', 'wa', 'wb', 'ca', 'hx',
  // the hero's sculpted body
  'crouch', 'leanF', 'leanS', 'twist', 'hRf', 'hRs', 'hRu', 'hLf', 'hLs', 'hLu', 'bYaw', 'bPitch', 'sth', 'stf', 'stt', 'std'];
const ANG63 = new Set(['wa', 'wb', 'ca']);
const P63 = {
  // temperaments: k for the wind-ups, how much further down the low point goes (px), and whether the weapon's angle is
  // pushed too (not for blades that turn along the floor near straight down: the rival's)
  T: { heavy: { k: 1.5, low: 5, wpn: true }, person: { k: 1.3, low: 3, wpn: true }, ash: { k: 1.25, low: 3, wpn: true }, quick: { k: 1.12, low: 1.5, wpn: false },
    // (step 6) Tess, Celestia, Sophie: a little further, their bow, staff and book kept at their own angles
    soft: { k: 1.18, low: 2, wpn: false },
    // the beasts (their own channels: k a little lower than a person's, the low point in their crouch)
    beastHeavy: { k: 1.4, low: 4, wpn: true }, beast: { k: 1.25, low: 2.5, wpn: true } },
  made: [],
  names: new Map(),          // every pushed pose name made, and the pose it came from
  pose(A, name, k, low, wpn, chans) {
    const nn = name + (low ? '63lo' : '63'), P = A.poses;
    if (P[nn]) return nn;
    const base = P.idle || P[A.rest] || {}, src = P[name];
    if (!src) return name;
    if (low && !k) k = 1;
    // travel (walking, running, a dash in): how they get there, not the blow, so never pushed
    if (!low && (/walk|dash|run|hop|jog|stride|trot|gallop|glide|lope|canter|fly/i.test(name) || src.gait || src.run)) return name;
    const o = Object.assign({}, src);
    for (const c of chans || BODY63) {
      if (!wpn && (c === 'wa' || c === 'wb' || c === 'ca')) continue;
      if (typeof src[c] !== 'number' || typeof base[c] !== 'number') continue;
      // a weapon's angle is never pushed: the body and the arms reaching further back carry it. (Pushed as a plain number
      // from the standing pose, the Ogre's club, -118 standing and 150-206 drawn back, spun 130-160 degrees extra and whipped
      // most of a circle into the hit: the user saw Wide Swing get worse. Pushed the short way round, it turned toward the
      // swing instead, a smaller wind-up.)
      if (ANG63.has(c)) continue;
      o[c] = base[c] + (src[c] - base[c]) * k;
    }
    if (low) for (const [c, v] of Object.entries(chans ? (chans.includes('crouch') ? { crouch: low } : {}) : low63(A, low))) o[c] = (typeof o[c] === 'number' ? o[c] : 0) + v;
    P[nn] = o; this.names.set(nn, name); return nn;
  },
  // art: the drawing, or several that share the move's pose names (the hero's two looks); the first decides the low point
  move(id, art, kind, quiet, chans) {
    const arts = [].concat(art).map(n => ART[n]).filter(Boolean), m = MOVES[id], A = arts[0], T = this.T[kind];
    if (!ANIM63 || !m || !A || !T || m.plan) return quiet ? null : console.warn('anim63: not pushed', id);
    const one = (...q) => { let r; for (const X of arts) { const n = this.pose(X, ...q); if (X === A) r = n; } return r; };
    const re = K => K.map(k => k.slice());
    // a pose a hit lands on is never pushed, even where it is held before the hit (it would change on contact)
    const hitP = new Set((m.blows || []).flatMap(b => (b.keys || []).filter(k => Math.abs(k[0]) < 1e-6).map(k => k[1])));
    if (m.lead) m.lead = re(m.lead).map((k, i) => (i && !hitP.has(k[1]) ? (k[1] = one(k[1], T.k, 0, T.wpn, chans), k) : k));
    for (const b of m.blows || []) if (b.keys) b.keys = re(b.keys).map(k => (k[0] < -1e-6 && !hitP.has(k[1]) && (k[1] = one(k[1], T.k, 0, T.wpn, chans)), k));
    // the low point: of the keys after the last hit (its follow-through, then the tail), the one with the hips lowest
    const lb = (m.blows || []).filter(b => b.keys).slice(-1)[0], P = A.poses;
    if (lb) lb.keys = lb.keys.map(k => k.slice());
    if (m.tail) m.tail = re(m.tail);
    const lowOf = chans ? (q => (q ? q.crouch || 0 : -99)) : hipsLow63;
    const cand = [...(lb ? lb.keys.filter(k => k[0] > 1e-6) : []), ...(m.tail || [])].filter(k => k[1] !== 'idle' && k[1] !== 'home' && k[1] !== A.rest && P[k[1]]);
    if (cand.length) { let best = cand[0]; for (const k of cand) if (lowOf(P[k[1]]) > lowOf(P[best[1]])) best = k; if (!chans || chans.includes('crouch')) best[1] = one(best[1], 1, T.low, false, chans); }
    this.made.push(id);
  },
};
// The test group (plan 63 step 4): judged by the user before anything else is pushed.
if (ANIM63) {
  for (const id of ['ogDrive', 'ogSweep', 'ogBat', 'ogNail']) P63.move(id, 'ogre', 'heavy');
  for (const id of ['awMatch', 'awMill', 'awHook']) P63.move(id, 'ashwalker', 'person');
  for (const id of ['dcStep', 'dcDown', 'dcClap', 'dcStoop']) P63.move(id, 'stormdancer', 'quick');
  for (const id of ['rvFlash', 'rvWave', 'rvStar']) P63.move(id, ['rivalGC', 'rival'], 'quick');
  for (const id of ['heartfire', 'sunbreaker']) P63.move(id, 'heroGC', 'ash');
}

// ---- step 6: everyone else, at the test group's size (the user said to go on before judging it; the sizes are P63.T).
// Left as they are: pair moves, ultimates and scenes (their own cinematics), moves with no blow the body lands, moves
// whose keys are written as they start (a plan), the bosses that are still on purpose (the Master, Nobody, the Saint,
// the Shrouded Man, the One Wing), and fighters whose drawing isn't the castRig body or the hero's (the beasts: their
// bodies have their own channels, for a pass of their own).
if (ANIM63) {
  const PARTY_T = { hero: 'ash', duelist: 'quick', archer: 'soft', healer: 'soft', mage: 'soft' };
  const STILL = new Set(['master', 'nobody', 'nobody2', 'nobody3', 'nobody4', 'saint', 'shroud', 'asone', 'dealer']);
  const QUICK = new Set(['rival', 'stormdancer', 'stormdancerHalf', 'sable', 'sixshot', 'inkmaster', 'gleaner']);
  // measured worse than plan 62 when pushed (a longer still moment, or two moves now tracing the same path): left as they were
  const WORSE = new Set(['wildfire', 'wingbeat', 'piercingShot', 'rmLock_archer', 'pgGrave', 'rvLeap', 'rv2Road', 'saLock', 'saDial', 'cqPost', 'cqStone', 'cqCoil', 'popFly', 'cqCast']);
  const done = new Set([...P63.made, ...WORSE]);
  const ok = id => { const m = MOVES[id]; return m && !done.has(id) && !m.pair && !m.scene && !m.ult && !m.song && !m.plan && (m.blows || []).some(b => (b.keys || []).some(k => Math.abs(k[0]) < 1e-6)); };
  const body = an => { const A = ART[an]; return A && A.poses && A.poses.idle && ('sth' in A.poses.idle || 'drop' in A.poses.idle); };
  const artsOf = k => [...new Set([artOf(k), KITS[k].art, KITS[k].art + 'GC'].filter(n => body(n)))];
  for (const [id, m] of Object.entries(MOVES)) if (PARTY_T[m.who] && ok(id)) { P63.move(id, artsOf(m.who), PARTY_T[m.who], true); done.add(id); }
  for (const [k, K] of Object.entries(KITS)) {
    if (PARTY_T[k] || STILL.has(k) || /Old$/.test(k) || !K.moves) continue;
    const arts = artsOf(k); if (!arts.length) continue;
    const mass = ART[arts[0]].mass || 1, kind = QUICK.has(k) || mass <= 0.8 ? 'quick' : mass >= 1.8 ? 'heavy' : 'person';
    for (const id of K.moves) if (ok(id)) { P63.move(id, arts, kind, true); done.add(id); }
  }
}

// ---- step 6, the beasts: drawings with their own channels (a stag's neck, a toad's squash, a drake's wings). The body
// channels are found from the art itself: every number that takes more than three values across its poses, but travel,
// turns and spins (anything past 170 degrees), effects (glow, heat, mist, sparks, breath) and switches. The low point is
// their crouch where they have one in pixels; 'sink' is burrowing for some of them, so never pushed.
const BEAST_SKIP63 = new Set(['adv', 'run', 'go', 'gal', 'pace', 'hov', 'air', 'jy', 'step', 'stepN', 'glow', 'heat', 'hot', 'mist', 'flash', 'eye', 'spark',
  'lit', 'breath', 'cold', 'blue', 'fire', 'charge', 'chg', 'cha', 'chl', 'sw', 'sb', 'sit', 'hide', 'yaw', 'hyaw', 'dz', 'ox', 'oz', 'px', 'py', 'x', 'y', 'sink',
  'mound', 'rel', 'fx', 'fy', 'gx', 'gy', 'full', 'trail', 'spin', 'roll', 'twirl', 'tumble', 'flip', 'ph', 'melt', 'flare', 'vents', 'swell', 'bag', 'lid', 'lidB', 'wind', 'fan']);
// measured worse when pushed (one more still moment, or the same path as the drake's other breath): left as they were
const P63_BEAST_WORSE = new Set(['ewBreath', 'dkBurn', 'dkBreath']);
function beastChans63(A) {
  const vals = {};
  for (const p of Object.values(A.poses)) for (const [c, v] of Object.entries(p)) if (typeof v === 'number') (vals[c] = vals[c] || []).push(v);
  return Object.entries(vals).filter(([c, v]) => !BEAST_SKIP63.has(c) && !P63_KEEP.has(c) && new Set(v.map(x => Math.round(x * 100))).size > 3 && Math.max(...v.map(Math.abs)) < 170)
    .map(([c]) => c).filter(c => c !== 'crouch' || Math.max(...vals.crouch) > 2);
}
if (ANIM63) {
  const STILL = new Set(['master', 'sawyers', 'swarm', 'slamp', 'cloudeel']);
  const castBody = an => { const A = ART[an]; return A && A.poses && A.poses.idle && ('sth' in A.poses.idle || 'drop' in A.poses.idle); };
  const done = new Set(P63.made), skip = typeof P63_BEAST_WORSE !== 'undefined' ? P63_BEAST_WORSE : new Set();
  for (const [k, K] of Object.entries(KITS)) {
    if (STILL.has(k) || /Old$/.test(k) || !K.moves || ['hero', 'duelist', 'archer', 'healer', 'mage'].includes(k)) continue;
    const an = artOf(k), A = ART[an]; if (!A || !A.poses || !A.poses.idle || castBody(an)) continue;
    const chans = beastChans63(A), mass = A.mass || 1, kind = mass <= 0.8 ? 'quick' : mass >= 1.8 ? 'beastHeavy' : 'beast';
    for (const id of K.moves) {
      const m = MOVES[id];
      if (!m || done.has(id) || skip.has(id) || m.pair || m.scene || m.ult || m.plan || !(m.blows || []).some(b => (b.keys || []).some(q => Math.abs(q[0]) < 1e-6))) continue;
      P63.move(id, [an, K.art].filter((x, i, l) => ART[x] && l.indexOf(x) === i), kind, true, chans); done.add(id);
    }
  }
}

// ---- a move can be played by a fighter it wasn't pushed for (two kits listing the same move, an item or a move one of
// them lends another): every drawing that has a pose but not its pushed copy gets the pose itself under the new name, so
// no key ever names a pose a drawing lacks (it plays as it did for that one)
// (2026-12-30: asked the other way round, the pushed names of the poses a drawing has instead of every pushed name of every
// drawing, in the same order as before: this was a tenth of a second of every loading. The names are listed without reading the
// poses: the One Fell's (js/foes/onefell.js) are copied from Ash's the first time they're read, and must not be before their time)
P63.lend = (arts, names) => {
  const all = [...names], from = new Map(), has = (p, i) => { const L = from.get(p); if (L) L.push(i); else from.set(p, [i]); };
  all.forEach(([nn, base], i) => { has(nn, i); has(base, i); });
  for (const A of arts) {
    if (!A || !A.poses) continue;
    const P = A.poses, want = new Set();
    for (let o = P; o && o !== Object.prototype; o = Object.getPrototypeOf(o)) for (const p of Reflect.ownKeys(o)) { const L = from.get(p); if (L) for (const i of L) want.add(i); }
    const todo = [...want].sort((x, y) => x - y);
    for (let j = 0; j < todo.length; j++) {
      const i = todo[j], [nn, base] = all[i]; if (P[nn] || !P[base]) continue;
      P[nn] = P[base];
      const more = from.get(nn).filter(k => k > i && !want.has(k)); if (more.length) { for (const k of more) want.add(k); todo.push(...todo.splice(j + 1).concat(more).sort((x, y) => x - y)); }          // (one lent on in its turn)
    }
  }
};
if (ANIM63) P63.lend(Object.values(ART), P63.names);
