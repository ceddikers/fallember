'use strict';
// The timing engine: fight logic with no drawing in it.
//
// - Logic runs in fixed steps of 1/60 s. The same seed and the same presses always give the same fight.
// - A press is judged by time, not by frame: each press carries the fight-clock time it was made at
//   (worked out from the key event's own timestamp), and that is compared with the landing time of the
//   blow, which comes from the move's data. A slow frame cannot turn a clean press into a miss.
// - Moves are data (moves.js): for each blow its landing time, the kind of input, and pose keys timed
//   backward and forward from the landing. Heroes and enemies use the same format.
//
// Nothing here touches the page, the canvas, sound or the save, so tools can run fights flat out.

const STEP = 1 / 60;

// How close to the landing a press must be, in seconds. clean: either side of the landing. good: this
// early at most. late: this late at most (a blow waits this long for a press before it counts as missed).
const WINDOWS = {
  strict: { clean: 0.05, good: 0.12, late: 0.07 },
  normal: { clean: 0.07, good: 0.16, late: 0.10 },
  generous: { clean: 0.10, good: 0.22, late: 0.13 },
};
const OPEN_MIN = 0.30;       // a press earlier than this before a landing isn't meant for that blow
const TURN_GAP = 0.4;        // the pause between one turn and the next
const DMG_MULT = { clean: 1.5, good: 1, miss: 0.5, wrong: 0.5 };
const GRADES = ['clean', 'good', 'miss', 'wrong'];

// def: { heroes: [{ kind, x, y }], enemies: [{ kind, x, y }] }, kinds from KITS (moves.js)
// o: seed, windows ('strict' | 'normal' | 'generous'), hold (seconds a blow stays open longer, to
// make room for a positive timing offset)
function makeFight(def, o = {}) {
  const F = {
    def, seed: (o.seed || 1) >>> 0, rng: makeRng(o.seed || 1),
    win: WINDOWS[o.windows || 'normal'], hold: Math.max(0, o.hold || 0),
    t: 0, n: 0, units: [], phase: 'gap', gapT: 0, turn: null, ti: -1, act: null, lastAct: null,
    queue: [], inputs: [], events: [], over: null, digest: 2166136261,
    stats: { clean: 0, good: 0, miss: 0, wrong: 0, turns: 0 },
  };
  const add = (u, side) => {
    const K = KITS[u.kind];
    F.units.push({ id: F.units.length, side, kind: u.kind, name: K.name, hp: K.hp, hpMax: K.hp, x: u.x, y: u.y, down: false, passive: !!K.passive, mem: {} });
  };
  def.heroes.forEach(u => add(u, 'hero'));
  def.enemies.forEach(u => add(u, 'enemy'));

  // A press of 'act' or 'dodge' made at fight time t. Presses may arrive a little out of order.
  F.press = (key, t) => {
    const p = { t, key };
    let i = F.queue.length;
    while (i > 0 && F.queue[i - 1].t > t) i--;
    F.queue.splice(i, 0, p);
    F.inputs.push([t, key]);
  };

  // One step of 1/60 s.
  F.step = () => {
    const t1 = (F.n + 1) * STEP;
    while (F.queue.length && F.queue[0].t <= t1) fightPress(F, F.queue.shift());
    F.n++; F.t = t1;
    fightUpdate(F);
  };
  F.living = side => F.units.filter(u => u.side === side && !u.down);
  return F;
}

function fightEmit(F, type, data) { F.events.push(Object.assign({ type, t: F.t }, data)); }

function fightPress(F, p) {
  if (F.over) return;
  if (F.phase === 'ready') {
    // no menu yet: the action key starts the hero's basic attack on the first enemy
    if (p.key === 'act') fightStart(F, F.turn, KITS[F.turn.kind].basic, F.living('enemy')[0]);
    return;
  }
  if (F.phase !== 'act') return;
  const a = F.act, b = a.blows[a.bi];
  if (a.done || !b || b.grade) return;       // already answered: a second press changes nothing
  if (p.t < b.open) return;                  // too early to be meant for this blow
  const d = p.t - b.L, W = F.win;
  b.pressT = p.t; b.d = d; b.key = p.key;
  if (p.key !== (b.input === 'dodge' ? 'dodge' : 'act')) b.grade = 'wrong';
  else if (Math.abs(d) <= W.clean) b.grade = 'clean';
  else if (d >= -W.good && d <= W.late) b.grade = 'good';
  else b.grade = 'miss';
}

function fightStart(F, actor, moveId, target) {
  const m = MOVES[moveId], t0 = F.t;
  const a = F.act = {
    id: moveId, move: m, actor, target, t0, bi: 0, cut: false, done: false, endT: Infinity, lastL: t0,
    blows: m.blows.map((b, i) => ({ def: b, i, L: t0 + b.at, input: b.input, grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0 })),
  };
  a.blows.forEach((b, i) => {
    const prev = i ? a.blows[i - 1].L + F.win.late + F.hold + 0.02 : t0;
    b.open = Math.max(b.L - Math.max(OPEN_MIN, F.win.good + 0.08), prev);
  });
  F.phase = 'act';
  fightEmit(F, 'act', { act: a });
}

function fightUpdate(F) {
  if (F.phase === 'act') {
    const a = F.act;
    while (!a.done) {
      const b = a.blows[a.bi];
      if (b.grade && F.t >= b.L) fightResolve(F, a, b);
      else if (!b.grade && F.t >= b.L + F.win.late + F.hold) { b.grade = 'miss'; fightResolve(F, a, b); }
      else break;
    }
    if (a.done && F.t >= a.endT) fightEndAction(F);
  } else if (F.phase === 'gap' && F.t >= F.gapT) fightNextTurn(F);
}

function fightHurt(F, u, dmg) {
  u.hp = Math.max(0, u.hp - dmg);
  if (u.hp <= 0) u.down = true;
}

// A blow lands: work out what it does from how it was answered.
function fightResolve(F, a, b) {
  const m = a.move, attacking = a.actor.side === 'hero', g = b.grade;
  let dmg = 0, counter = 0;
  if (attacking) {
    dmg = Math.max(1, Math.round(b.def.dmg * DMG_MULT[g]));
  } else if (b.input === 'dodge') {
    dmg = g === 'clean' || g === 'good' ? 0 : b.def.dmg;
  } else {
    dmg = g === 'clean' ? 0 : g === 'good' ? Math.ceil(b.def.dmg / 2) : b.def.dmg;
    if (g === 'clean' && b.def.counter) counter = KITS[a.target.kind].counter || 0;
  }
  b.dmg = dmg; b.at = F.t;
  fightHurt(F, a.target, dmg);
  if (counter) fightHurt(F, a.actor, counter);
  F.stats[g]++;
  a.bi++; a.lastL = b.L;
  const last = a.bi >= a.blows.length, stop = a.target.down || a.actor.down;
  // a missed press ends a hero's chain there
  if (attacking && (g === 'miss' || g === 'wrong') && !last && !stop) a.cut = true;
  if (last || a.cut || stop) { a.done = true; a.endT = b.L + (a.cut ? m.cutEnd || m.end : m.end); }
  let h = F.digest;
  for (const v of [F.n, GRADES.indexOf(g), dmg, counter, ...F.units.map(u => u.hp)]) h = Math.imul(h ^ v, 16777619) >>> 0;
  F.digest = h;
  fightEmit(F, 'land', { act: a, blow: b, grade: g, dmg, counter, d: b.d });
}

function fightEndAction(F) {
  F.lastAct = F.act; F.act = null;
  fightEmit(F, 'actEnd', { act: F.lastAct });
  if (!F.living('enemy').length) { F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); return; }
  if (!F.living('hero').length) { F.over = 'lost'; F.phase = 'over'; fightEmit(F, 'over', { result: 'lost' }); return; }
  F.phase = 'gap'; F.gapT = F.t + TURN_GAP;
}

function fightNextTurn(F) {
  // turns simply go round; order by speed arrives with the turn strip (milestone 2)
  let u = null;
  for (let i = 0; i < F.units.length && !u; i++) {
    F.ti = (F.ti + 1) % F.units.length;
    const c = F.units[F.ti];
    if (!c.down && !c.passive) u = c;
  }
  F.turn = u; F.stats.turns++;
  fightEmit(F, 'turn', { unit: u });
  if (u.side === 'hero') F.phase = 'ready';
  else fightStart(F, u, KITS[u.kind].ai(F, u), F.living('hero')[0]);
}

// ---------------------------------------------------------------- the press bot

// Plays a fight flat out, landing a set share of its presses cleanly. Of the rest, half are good and
// half are missed (not pressed, pressed too early, or the wrong key). It records what it meant each
// press to be, so its intentions can be checked against what the engine judged.
// o: seed, skill (0..1), windows, maxT
function botRun(def, o = {}) {
  const F = makeFight(def, { seed: o.seed, windows: o.windows });
  const B = botMake(F, o);
  const out = { F, blows: 0, mismatch: 0, list: [] };
  while (!F.over && F.t < (o.maxT || 900)) {
    botStep(B);
    F.step();
    for (const e of F.events) {
      if (e.type !== 'land') continue;
      out.blows++;
      if (e.blow.want !== e.grade) { out.mismatch++; out.list.push({ t: e.t, want: e.blow.want, got: e.grade, d: e.d }); }
    }
    F.events.length = 0;
  }
  return out;
}

// The bot's mind, one step at a time, so a page can film the fight it plays.
function botMake(F, o = {}) {
  return { F, o, r: makeRng(((o.seed || 1) * 7919 + Math.round((o.skill || 0) * 1000)) >>> 0), planned: null, readyAt: -1 };
}
function botStep(B) {
  const F = B.F, o = B.o, r = B.r;
  if (F.phase === 'ready') { if (B.readyAt < 0) { B.readyAt = F.t + 0.25; F.press('act', B.readyAt); } } else B.readyAt = -1;
  if (F.phase !== 'act') return;
  const a = F.act, b = a.blows[a.bi];
  if (a.done || !b || b === B.planned) return;
  B.planned = b;
  const W = F.win, key = b.input === 'dodge' ? 'dodge' : 'act', other = key === 'act' ? 'dodge' : 'act';
  if (r() < (o.skill || 0)) { b.want = 'clean'; F.press(key, b.L + (r() * 2 - 1) * W.clean * 0.9); }
  else if (r() < 0.5) {
    b.want = 'good';
    F.press(key, r() < 0.3 ? b.L + lerp(W.clean + 0.004, W.late - 0.004, r()) : b.L - lerp(W.clean + 0.004, W.good - 0.004, r()));
  } else {
    const how = r();
    if (how < 0.4) b.want = 'miss';                                            // no press at all
    else if (how < 0.75) { b.want = 'miss'; F.press(key, b.L - W.good - 0.01 - r() * 0.03); }   // too early
    else { b.want = 'wrong'; F.press(other, b.L + (r() * 2 - 1) * W.clean * 0.9); }
  }
}
