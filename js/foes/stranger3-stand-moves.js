'use strict';
// THE STRANGER, FIGHT 2: HOW IT ENDS (plan 54 section 3, moves 14 to 16; 2026-12-22). Rules and moves only: how they look is
// js/foes/stranger3-stand-fx.js. Loaded after js/foes/stranger3-moves.js.
//
//   cwSing  Sing It Back     after the half. He hangs every sword over the party and rings one of Celestia's songs, with
//                            the last note wrong. He starts it again, and on that last note she sings it right: one press,
//                            hers. Clean, and the swords are all knocked out of the air and lie cold (then he has to stand
//                            them up, and he's open). Anything less, and they fall. It comes back some turns later until
//                            she gets it. On the bench, she runs in by herself as the turn before it ends.
//   cwThin   The Thin Sword  at a quarter, once. He puts his own sword in the floor, picks up the child's one, looks at it,
//                            and puts it back. No blow in it, and nobody says anything about it.
//   cwLast   His Own Sword   at 1 health, once, at once. He plants his staff, takes his sword in both hands, and the fire of
//                            all the others goes into it. Six cuts through the party, from both sides, on anyone, then one
//                            from high over the hero. If any of them are still standing after it, he stops (he yields); if
//                            none are, the fight is lost.

const CW_SING_AGAIN = 4, CW_LAST_GAPS = [0, 0.85, 0.75, 1.35, 0.55, 0.85], CW_LAST_DROP = 2.75;
const cwBenchHealer = F => (F.bench || []).find(q => q.kind === 'healer' && !q.down && q.hp > 0);
const cwSingCan = F => cwStanding(F).length >= 4 && !!(cwHealer(F) || (cwBenchHealer(F) && F.living('hero').some(h => h.kind !== 'hero')));

// ---------------------------------------------------------------- the plans
function cwSingPlan(F, a) {
  a.blows = []; a.cwFl = []; const row = cwRow(F), cel = cwHealer(F), t0 = a.t0, up = cwStanding(F).slice(0, 5); if (!row.length) return;
  const S = up.slice().sort((p, q) => cwDie(F, 80 + CW_IDS.indexOf(p)) - cwDie(F, 80 + CW_IDS.indexOf(q))), n = S.length;
  const id = CW_SONG_OF[Math.max(3, n)], sg = MOVES[id].song, pi = Math.floor(cwDie(F, 91) * sg.pats.length);
  const pat = sg.pats[pi].slice(0, n).map(o => o * CW_SONG_SLOW), notes = sg.notes[pi % sg.notes.length].slice(0, n);
  const c0 = t0 + 1.9, r0 = c0 + pat[n - 1] + 2.3, L = r0 + pat[n - 1];          // (once through, the last note flat; then again from r0, and hers on the last)
  if (cel) a.blows.push({ def: { at: 0, input: 'guard', wt: 1, str: 0, mag: 0, cwHer: true, wind: 0, keys: [[-0.3, 'cwCall', 0.2], [0, 'cwSend', 0.12, 'in']] }, i: 0, L, input: 'guard', grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null, tgt: cel });
  S.forEach((sw, i) => {
    const h = cwPickOf(F, row, 100 + i), D = L + 1.25 + i * 0.5, last = i === n - 1;
    cwBlow(a, 'rest', sw, D, h, Object.assign({ keys: [[-0.12, 'cwAimUp', 0.16, 'out'], [0, 'cwAimDn', 0.07, 'in']] }, last ? { wt: 9, str: 0.8 } : { str: 0.5 }));
    cwFly(a, sw, { kind: 'rain', go: c0 + pat[n - 1] + 0.75 + i * 0.05, L: D, tgt: h, off: [0, -14, 14, -7, 7][i], slot: i, up: c0 + pat[i] - 0.45 });
  });
  a.cwSing = { id, c0, r0, L, n, notes, pat, her: cel || null, sw: S };
  a.callKeys = pat.flatMap(o => [[c0 + o - 0.14, 'cwCall', 0.12], [c0 + o, 'cwSend', 0.07, 'in'], [c0 + o + 0.12, 'cwCall', 0.18, 'out']]).concat([[r0 - 0.7, 'cwWide', 0.6]]);
  const ups = a.cwFl.map(f => f.up);
  cwDone(F, a); a.cwFl.forEach((f, i) => { f.up = ups[i]; });
}
function cwThinPlan(F, a) { const t0 = a.t0; a.cwFl = []; a.cwThin = { own: t0 + 0.9, kneel: t0 + 1.3, take: t0 + 2.3, look: t0 + 3.0, turn: t0 + 4.5, back: t0 + 5.9, put: t0 + 6.6, mine: t0 + 7.5, end: t0 + 8.2 }; a.cwEndT = a.cwThin.end; }
function cwLastPlan(F, a) {
  a.blows = []; a.cwFl = []; const t0 = a.t0, row = cwRow(F); if (!row.length) return;
  const f0 = t0 + 6.6, T = a.cwLast = { fall: t0 + 0.1, rise: t0 + 1.7, plant: t0 + 2.5, both: t0 + 3.2, call: t0 + 3.6, lit: t0 + 5.1, first: f0 };
  let at = 0, prev = null, same = 0;
  const pick = i => { let h = cwPickOf(F, row, 120 + i * 3); if (h === prev && same >= 1 && row.length > 1) h = row.filter(q => q !== prev)[Math.floor(cwDie(F, 140 + i) * (row.length - 1))]; same = h === prev ? same + 1 : 0; prev = h; return h; };          // (anyone, in any order; never three times running)
  CW_LAST_GAPS.forEach((g, i) => { at += g; cwBlow(a, 'last', 'plain', f0 + at, pick(i), { wt: i === 3 ? 9 : 7, str: [0.55, 0.5, 0.65, 0.6, 0.5, 0.65][i], cwLastN: i, keys: [] }); });
  T.up = f0 + at + 0.5; T.L = f0 + at + CW_LAST_DROP;
  cwBlow(a, 'last', 'plain', T.L, cwHero(F) || row[0], { wt: 14, str: 1.35, cwLastN: 6, sfx: 'cwBearer', keys: [] });
  T.end = T.L + 4.2;
  a.blows.forEach((b, i) => { b.i = i; }); a.target = a.blows[0].tgt; a.cwEnd = T.L; a.cwEndT = T.end;
}
CW_CUT.last = { wt: 7, str: 0.55, sfx: 'cwLastHit' };
Object.assign(MOVES, {
  cwSing: { name: 'Her Song, Wrong Again', who: 'strangerII', ranged: true, delay: 1.0, plan: cwSingPlan, cwMove: true, noCounter: true,
    lead: [[0.6, 'cwLook', 0.6], [1.3, 'cwCall', 0.5, 'out']], blows: CW_STUB, tail: CW_HOME, end: 1.35 },
  cwThin: { name: 'The Thin Sword', who: 'strangerII', ranged: true, delay: 0.8, calm: true, plan: cwThinPlan, cwMove: true, cwNoHit: true, cwQuiet: true,
    lead: [[0.6, 'cwBack', 0.6]], blows: [{ at: 7.6, input: 'auto', wt: 0, str: 0, mag: 0, cwNothing: true, keys: [] }], tail: CW_HOME, end: 0.7 },
  cwLast: { name: 'His Own Sword', who: 'strangerII', ranged: true, delay: 0.6, plan: cwLastPlan, cwMove: true, banner: true, noCounter: true, cwQuiet: true,
    lead: [[0.3, 'cwBack', 0.3]], blows: CW_STUB, tail: [[0.6, 'cwBack', 0.6]], end: 4.2 },
});
KITS.strangerII.moves.push('cwSing', 'cwThin', 'cwLast');

// ---------------------------------------------------------------- his mind: when each comes
{
  const can0 = cwCan;
  cwCan = function (F, id) { return id === 'cwSing' ? cwSingCan(F) : id === 'cwThin' || id === 'cwLast' ? true : can0(F, id); };
  const sw0 = cwSwFor;
  cwSwFor = function (F, id, k) { return id === 'cwSing' ? cwStanding(F).slice(0, 5) : id === 'cwThin' || id === 'cwLast' ? [] : sw0(F, id, k); };
  const pick0 = cwPick;
  cwPick = function (F, u) {
    const m = u.mem, n = m.n || 0;
    if (m.cwHalf && m.prev === 'cwAll' && m.cwHalfN == null) m.cwHalfN = n;
    if (u.hp <= u.hpMax * 0.25 && m.cwHalf && !m.cwThinDone && m.prev !== 'cwAll') { m.cwRide = null; m.cwThinDone = true; return cwLight(F, u, 'cwThin'); }
    // (from the second turn after the half; then every few turns until she sings it back)
    if (m.cwHalfN != null && n > m.cwHalfN && !m.cwSung && n - (m.cwSingN == null ? -9 : m.cwSingN) >= CW_SING_AGAIN && cwSingCan(F)) { m.cwSingN = n + 1; m.cwRide = null; return cwLight(F, u, 'cwSing'); }
    return pick0(F, u);
  };
  const ai0 = KITS.strangerII.ai;
  KITS.strangerII.ai = function (F, u) {
    const m = u.mem;
    if (u.hp <= 1 && !m.cwLastUsed) { m.n = (m.n || 0) + 1; m.cwLastUsed = true; m.cwRide = null; for (const s of F.units) s.cwLit = false; m.prev = 'cwLast'; return 'cwLast'; }
    if (u.hp <= u.hpMax * CW_PHASE && !m.cwHalf) return ai0(F, u);
    if (m.cwNext === 'cwThin') { m.n = (m.n || 0) + 1; m.prev2 = m.prev; m.prev = 'cwThin'; return 'cwThin'; }
    return ai0(F, u);
  };
}

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (!cwOn(F) || a.actor.kind !== 'strangerII' || !(b.def.cwHer || b.def.cwNothing)) {
      const r = fr0(F, a, b);
      if (b.def.cwLastN === 6 && a.cwLast) { a.cwLast.how = b.grade === 'clean' && b.key !== 'dodge' ? 'clash' : 'spent'; a.cwLast.who = b.tgt; a.actor.cwLost = { t: b.L, how: a.cwLast.how }; fightEmit(F, 'cwLastEnd', { unit: a.actor, how: a.cwLast.how }); }
      return r;
    }
    b.dmg = 0; b.at = F.t; a.bi++; a.lastL = b.L;
    if (b.def.cwNothing) b.grade = 'clean';
    else if (b.grade === 'clean' && b.tgt && !b.tgt.down) {          // (sung back: no more blows, and every sword that was in the air is down)
      a.blows.length = a.bi; a.cwSungT = b.L; a.actor.mem.cwSung = true;
      a.cwFell = a.cwFl; a.cwFl = []; a.cwRideK = null;
      for (const id of a.cwSing.sw) { const s = cwSword(F, id); if (s && !s.down) { s.down = true; s.hp = 0; s.cwCold = CW_COLD; s.cwLit = false; s.fx = {}; } }
      fightEmit(F, 'cwSang', { unit: b.tgt, act: a }); a.cwEndT = b.L + 5.4;
    } else fightEmit(F, 'cwNotSung', { unit: b.tgt, act: a });
    if (a.bi >= a.blows.length) { a.done = true; a.endT = Math.max(b.L + a.move.end, a.cwEndT || 0); }
    else a.target = a.blows[a.bi].tgt;
  };
  const se0 = fightStrangerEnd;
  fightStrangerEnd = function (F, a) {
    const B = cwBoss(F); if (!B) return se0(F, a);
    if (a.actor === B && a.move === MOVES.cwLast) B.mem.cwLastDone = true;
    // his end is held until his last move is done, and then only if one of them is still standing
    const hold = B.minHp && (!B.mem.cwLastDone || !F.living('hero').length);
    if (hold) { const mh = B.minHp; B.minHp = 0; try { se0(F, a); } finally { B.minHp = mh; } } else se0(F, a);
    if (!B.down && B.hp <= 1 && !B.mem.cwLastUsed && F.living('hero').length) { B.next = Math.min(B.next, F.now); B.stun = 0; if (B.fx) for (const k of ['sleep', 'stun', 'frozen']) delete B.fx[k]; }
    // Celestia on the bench when he is about to ring her song wrong: she comes in by herself, for whoever is fittest
    if (a.actor === B && !B.yielded && B.hp > 1 && B.mem.cwNext === 'cwSing' && !cwHealer(F)) {
      const inn = cwBenchHealer(F), out = F.living('hero').filter(h => h.kind !== 'hero').sort((p, q) => q.hp / q.hpMax - p.hp / p.hpMax || p.id - q.id)[0], i = F.units.indexOf(out), bi = (F.bench || []).indexOf(inn);
      if (inn && out && i >= 0 && bi >= 0) {
        inn.id = out.id; inn.x = out.x; inn.y = out.y; F.units[i] = inn; F.bench[bi] = out; out.id = -1; out.cwAsked = false;
        inn.next = Math.max(F.now, out.next) + 100 / inn.spd * 0.3; inn.brace = false;
        fightEmit(F, 'swap', { out, inn, acting: false, slot: i, called: true }); fightEmit(F, 'cwRanIn', { unit: inn });
      }
    }
  };
}
// (test fights) under a quarter; and at his last health
FIGHTS.strangerIILast = Object.assign({}, FIGHTS.strangerIIHalf, { cwEnd: true });
{
  const mf0 = makeFight;
  makeFight = function (def, o) { const F = mf0(def, o), B = cwBoss(F); if (B && def && def.cwEnd) { B.hp = 1; B.mem.cwThinDone = true; } return F; };
}
