'use strict';
// A bot that presses like a person (2026-12-10, the user: "playing it like a human ... program bots to react on their
// own when they assume a move is about to hit"). The old press bot (botStep, engine.js) reads the true landing time
// of every blow and rolls a die for its grade: a blow with no warning is as easy for it as one with a long wind-up.
// This one times its presses only from what is on the screen or heard, and its hands wobble.
//
// What it sees:
//  - an enemy's blow: everything the game itself puts up for it. humanWatch() records each effect (Fx.add: rings,
//    marks, sparks, glows...) and each sound (Sfx.play / Sfx.wind) the view schedules while an enemy acts, at the
//    moment it shows; and the enemy's poses (the move's lead poses and the blow's keys) and the blows before it.
//    In the browser View.update must run every fight step (tools/humanrun.js does); without a view (node) only the
//    poses, the swish and the sound of the blow are known.
//  - the party's own presses: the ring that closes on the point of contact (0.6 s), the key squares of a cast or a
//    song (the move's qte lead), the blade's glow for a hold, the duelist's needle. Those are drawn, not scheduled,
//    so they are worked out here from the same numbers the drawing code uses (main.js, skillfx.js).
//
// How it presses an enemy's blow: it commits a reaction time before the hit. If by then it has seen a warning, it
// times its press from the latest one (a countdown ring or square is judged better than a pose or a sound); its guess
// is off by sd = sqrt(motor^2 + (weber * lead * novelty)^2), lead the time from that warning to the hit, novelty
// 1 + novel / (1 + times seen), so the first sight of a blow is guessed worst and it settles as it is learned (the
// memory goes across fights and runs). If nothing has shown by then, it can only react: it presses a reaction time
// after the next thing it sees (often too late), or after the hit itself.
//
// humanWatch() once; humanMake(F, profile, mem, seed) -> B; humanStep(B) before each F.step(). The menu, key strings
// and pair charge strings are the old bot's (botStep), with the profile's skill.

const HUMAN = {
  casual:  { name: 'casual',  motor: 0.045, weber: 0.15,  rt: 0.30, rtSd: 0.05, lapse: 0.04,  novel: 2.0, skill: 0.4,  wrongKey: 0.06 },
  average: { name: 'average', motor: 0.032, weber: 0.11,  rt: 0.26, rtSd: 0.04, lapse: 0.02,  novel: 1.6, skill: 0.6,  wrongKey: 0.03 },
  skilled: { name: 'skilled', motor: 0.022, weber: 0.075, rt: 0.22, rtSd: 0.03, lapse: 0.008, novel: 1.2, skill: 0.85, wrongKey: 0.01 },
};
const RING_K = 0.45;          // a countdown on screen (a ring or square closing): judged this much better than a wind-up
const HB = { on: false, viewT: 0 };

// Record what the view puts up while an enemy acts (effects and sounds), on that act, at the time each shows
function humanWatch() {
  if (HB.on || typeof Fx === 'undefined') return; HB.on = true;
  const note = (t, name, ring) => {
    const F = typeof App !== 'undefined' && App.F, a = F && F.act;
    if (!a || a.done || a.actor.side !== 'enemy') return;
    (a.hbSeen = a.hbSeen || []).push({ t, name, ring });
  };
  const add0 = Fx.add;
  Fx.add = function (o) {
    if (o) note(o.t0 != null ? o.t0 : HB.viewT, o.type, /ring|mark|aim|closing|target/i.test(o.type || ''));
    const r = add0.call(this, o);
    if (this.list.length > 600) this.list.splice(0, this.list.length - 300);          // never drawn here: keep it small
    return r;
  };
  if (typeof Sfx !== 'undefined') for (const k of ['play', 'wind']) {
    const f0 = Sfx[k];
    Sfx[k] = function (name, delay = 0, arg) { note(HB.viewT + (delay || 0), 'sound:' + name, false); return f0.apply(this, arguments); };
  }
  if (typeof View !== 'undefined') { const u0 = View.update; View.update = function (t) { HB.viewT = t; return u0.apply(this, arguments); }; }
}

function humanMake(F, profile, mem, seed) {
  const P = typeof profile === 'string' ? HUMAN[profile] : profile;
  const B = botMake(F, { seed: seed || 1, skill: P.skill, auto: true });
  B.human = P; B.mem = mem || {}; B.log = [];
  return B;
}

function humanGauss(r) { let u = 0; while (u === 0) u = r(); const v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// The poses and beats of an enemy blow a person sees: [{ t, name }]
function humanPoseCues(F, a, b) {
  const d = b.def || {}, m = a.move, i = a.blows.indexOf(b), prev = i > 0 ? a.blows[i - 1] : null, out = [];
  for (const k of m.lead || []) out.push({ t: a.t0 + k[0], name: 'pose' });
  for (const k of d.keys || []) if (k[0] < 0) out.push({ t: b.L + k[0], name: 'pose' });
  if (prev) { out.push({ t: prev.L, name: 'beat' }); for (const k of prev.def.keys || []) if (k[0] > 0) out.push({ t: prev.L + k[0], name: 'pose' }); }
  if (typeof View === 'undefined' || !HB.on) {
    // no view: the sounds the view would make (view.js: the blow's own sound at L + wind, else a swish at L - 0.3)
    if (d.sfx && d.wind) out.push({ t: b.L + d.wind, name: 'sound' });
    else if (i === 0 || (prev && b.L - prev.L > 0.5)) out.push({ t: b.L - 0.3, name: 'sound' });
  }
  out.push({ t: a.t0, name: 'start' });
  return out;
}

// The party's own cue for a press, as drawn
function humanHeroCue(F, a, b) {
  const d = b.def || {}, m = a.move, i = a.blows.indexOf(b), prev = i > 0 ? a.blows[i - 1] : null, out = [];
  const own = m.kind === 'cast' || m.kind === 'song' || m.kind === 'ult' || m.keyed || a.call || m.sweep || (KITS[a.actor.kind] || {}).steady || (b.input && b.input.length === 1);
  if (m.sweep) out.push({ t: a.t0, ring: true });                                                   // the needle, from the start
  else if (b.input === 'hold') out.push({ t: b.L + Math.min(-0.2, d.wind || -0.5), ring: true });   // the glow, to the flare
  else if (own) out.push({ t: Math.max(a.t0, b.L - ((m.qte && m.qte.lead) || 0.6)), ring: true });  // the key squares close
  else out.push({ t: Math.max(a.t0, b.L - 0.6), ring: true });                                      // the ring on the target
  if (prev && prev.L < b.L) out.push({ t: prev.L });
  return out;
}

function humanKey(B, a, b, seen) {
  const P = B.human, r = B.r, key0 = fightWants(b);
  if (a.actor.side === 'enemy' && key0 === 'dodge' && r() < 0.5 / (1 + seen)) return 'act';          // blocked by habit while new
  if (r() < P.wrongKey) return SPELL_KEYS.includes(key0) ? SPELL_KEYS[(SPELL_KEYS.indexOf(key0) + 1 + Math.floor(r() * 7)) % 8] : key0 === 'act' ? 'dodge' : key0;
  return key0;
}

function humanTimed(B, b, cue, seen) {
  const P = B.human, nov = 1 + P.novel / (1 + seen), lead = b.L - cue.t, w = P.weber * (cue.ring ? RING_K : 1) * nov;
  return b.L + humanGauss(B.r) * Math.sqrt(P.motor * P.motor + (w * lead) * (w * lead));
}

function humanStep(B) {
  const F = B.F, P = B.human, r = B.r;
  if (F.phase !== 'act') return botStep(B);
  const a = F.act, b = a.blows[a.bi];
  if (a.pc || !b || a.done || b.input === 'auto' || b.input === 'string') return botStep(B);
  if (B.planned !== b) {
    B.planned = b;
    const id = (a.actor.kind || '?') + ':' + (a.move.name || a.id) + ':' + a.blows.indexOf(b), seen = B.mem[id] || 0;
    B.mem[id] = seen + 1;
    B.cur = { b, id, seen, side: a.actor.side, rt: Math.max(0.14, P.rt + humanGauss(r) * P.rtSd), done: false, why: '' };
    B.log.push(B.cur);
    if (r() < P.lapse) { B.cur.done = true; B.cur.why = 'lapse'; }
    else if (a.actor.side === 'hero') {
      // its own cue is on screen ahead of time: plan from it now
      const cues = humanHeroCue(F, a, b).filter(c => b.L - c.t >= B.cur.rt).sort((x, y) => x.t - y.t), c = cues.pop() || { t: b.L - B.cur.rt, ring: true };
      const t = humanTimed(B, b, c, seen);
      B.cur.done = true; B.cur.why = 'timed'; B.cur.at = t; B.cur.lead = b.L - c.t;
      if (b.input === 'hold') { F.press('act', Math.max(b.open, b.L - 0.8) + 0.05 + r() * 0.1); F.press('release', Math.max(t, b.open + 0.02)); }
      else F.press(humanKey(B, a, b, seen), t);
      return;
    }
  }
  const C = B.cur;
  if (!C || C.done || C.b !== b) return;
  // an enemy's blow: what has shown so far
  const now = F.t, commit = b.L - C.rt;
  if (now < commit && now < b.L) return;
  const seenCues = (a.hbSeen || []).concat(humanPoseCues(F, a, b)).filter(c => c.t <= now + 1e-6 && c.t <= b.L + 0.01).sort((x, y) => x.t - y.t);
  const before = seenCues.filter(c => c.t <= commit + 0.02);
  // the latest warning before committing (the attack's start alone only counts when it is close)
  const c = before.length ? before[before.length - 1] : null;
  if (c && (c.name !== 'start' || b.L - c.t < 2.5)) {
    const t = humanTimed(B, b, c, C.seen);
    C.done = true; C.why = 'timed'; C.at = t; C.lead = b.L - c.t; C.cue = c.name;
    F.press(humanKey(B, a, b, C.seen), Math.max(t, now));
    return;
  }
  // nothing to time from: react to the next thing that shows (or the hit)
  const late = seenCues.filter(q => q.t > commit + 0.02);
  const trig = late.length ? late[0] : (now >= b.L ? { t: b.L, name: 'hit' } : null);
  if (!trig) return;
  const t = trig.t + C.rt + humanGauss(r) * P.motor;
  C.done = true; C.why = 'reacted'; C.at = t; C.lead = b.L - trig.t; C.cue = trig.name;
  F.press(humanKey(B, a, b, C.seen), Math.max(t, now));
}

// After a fight: each blow, and how it went (the engine's grade)
function humanTally(B, into) {
  for (const q of B.log) {
    const g = q.b.grade || 'miss', T = into[q.id] = into[q.id] || { side: q.side, n: 0, clean: 0, good: 0, miss: 0, reacted: 0, lapse: 0, off: 0, offN: 0, lead: 0, cues: {} };
    T.n++; T[g === 'clean' ? 'clean' : g === 'good' ? 'good' : 'miss']++; if (q.why === 'reacted') T.reacted++; if (q.why === 'lapse') T.lapse++;
    if (q.at != null) { T.off += Math.abs(q.at - q.b.L); T.offN++; T.lead += q.lead || 0; }
    if (q.cue) T.cues[q.cue] = (T.cues[q.cue] || 0) + 1;
  }
  B.log = [];
  return into;
}
