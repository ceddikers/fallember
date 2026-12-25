'use strict';
// THE STRANGER, FIGHT 2 (plan 54 section 3; area 3 act 3's story boss, on the wound's floor). His rules, moves, kit and
// test fights: data and engine only. How it all looks is js/foes/stranger3-fx.js; the swords are drawn in
// js/foes/coldswords.js. His body is fight 1's (ART.stranger); he is his own kind here (strangerII), so nothing of fight
// 1's rules (js/foes/stranger2-moves.js) runs in this one.
//
// Fight 1 was light. This one is steel. He stands among seven cold swords stuck point down in the floor round him, each
// one somebody's, and each still cuts the way its bearer did. He never uses one alone: every move of his lifts two or
// more out of the floor and they fight together round him.
//
// THE SWORDS (kind csw + id: cswfrost, cswlong, cswpair, cswhook, cswheavy, cswthin, cswplain). Five are targets:
//  - Knock them down. One that takes enough damage falls over and lies cold for two of his turns (u.cwCold). A move that
//    needs it comes out one blow short.
//  - With four down at once he has to stop and stand them up (cwRaise): a turn with no blows, and until his next turn
//    he is open (he takes half as much again).
//  - The lit ones show the next move. He picks it as his turn ends (u.mem.cwNext, with the swords it will use); those
//    swords burn at the edge (u.cwLit) until he acts.
// The thin sword (a child's first blade) and the plain one (his own) can't be aimed at (off): the thin one is never used
// to hurt anyone, and the plain one stays in the floor until the half.
//
// Each sword's own cut (one blow each unless it says):
//   frost   a low wave of ice along the floor        one blow on each of them, nearest first, as the wave reaches them
//   long    one straight thrust the length of the stage  one blow, on the one furthest back (it goes past the rest)
//   pair    two quick crossing cuts, close            two blows on one of them
//   hook    it hooks one of them and pulls            one blow; not blocked cleanly, they are dragged out of place and their turn put back
//   heavy   it drops flat, and the floor jumps         one heavy blow
//
// His moves (this step, 2026-12-21: the six with the swords; his tricks, Her Song, the half and the end come next):
//   cwTwo    Two of Them              any two swords, one after the other. His first move, slow
//   cwGuard  The Guard and the Dancer the long thrust, and the pair coming in under it
//   cwFront  Cold Front               the frost wave along the floor, and the heavy sword dropped onto it, so the ice breaks
//                                     upward under each of them
//   cwHere   Come Here                the hook pulls one of them out of place, and two others meet them where they land
//   cwRound  Round                    four swords turn about him at arm's length, like spokes, while he walks through the party
//   cwRest   Laid to Rest             he lays one sword down flat in front of one of them, gently; then the others come down
//                                     point first all round it
//   cwRaise  (four down)              he stands them back up
//
// HIS FOUR TRICKS (2026-12-21). Each comes once on its own, gently (a turn with no swords lit: that is the tell), and
// after that it rides along at the end of his sword moves:
//   cwSleep  Sleep        a hand held out to the hero's blade from across the stage: not blocked cleanly, its fire goes out
//                         (Smothered) for three turns (two when it rides along)
//   cwKeep   Kept         one of them down: he draws their ember into his lantern and hangs it up out of reach (cwlamp).
//                         It can't be carried back. Break the lantern and they stand up again. After the first time he
//                         does it at the end of any move of his, whenever an ember lies free
//   cwSwap   In, and Out  he names who goes out and who comes in (Celestia first, if she is on the bench): not blocked
//                         cleanly, they swap as his move ends
//   cwAsk    A Question   he asks one of them something from their own story. Their next press: clean and they're fine;
//                         anything less, or no press at all (Brace), and they are shaken (Weak, two turns)
// Every blow is guarded (input 'guard'), at least 0.45 s apart.

const CW_PHASE = 0.56; // Arm Every One of Them on his next natural turn.
const CW_IDS = ['frost', 'long', 'pair', 'hook', 'heavy'], CW_COLD = 2, CW_OPEN = 1.5, CW_GAP = 0.45;
const cwBoss = F => F.units.find(u => u.kind === 'strangerII');
const cwOn = F => !!(F && F.units && cwBoss(F));
const cwSword = (F, id) => F.units.find(u => u.kind === 'csw' + id);
const cwUp = (F, id) => { const s = cwSword(F, id); return !!(s && !s.down); };
const cwStanding = F => CW_IDS.filter(id => cwUp(F, id));
// a die for this moment of the fight, from the seed (not F.rng: what he does stays the same whatever the party presses)
const cwDie = (F, k) => makeRng((Math.imul(F.seed, 2654435761) ^ Math.imul(F.n + 57 + k, 40503)) >>> 0)();
const cwRow = F => foeRow(F, F.living('hero'));          // (the party standing, nearest him first)
const cwPickOf = (F, L, k) => L[Math.floor(cwDie(F, k) * L.length) % L.length];

// ---------------------------------------------------------------- a blow, made in a plan
const CW_CUT = {
  frost: { wt: 5, str: 0.48, sfx: 'cwIceHit' },
  long: { wt: 10, str: 1.0, sfx: 'cwThrustHit' },
  pair: { wt: 5, str: 0.42, sfx: 'cwCrossHit' },
  hook: { wt: 6, str: 0.5, sfx: 'cwHookHit', cwHook: true },
  heavy: { wt: 11, str: 1.05, sfx: 'cwSlam' },
  rest: { wt: 6, str: 0.5, sfx: 'cwPointHit' },
  spoke: { wt: 6, str: 0.55, sfx: 'cwSpokeHit' },
};
function cwBlow(a, cut, sw, L, tgt, o = {}) {
  const def = Object.assign({ at: 0, input: 'guard', body: true, wind: 0, keys: [[-0.1, 'cwCock', 0.24, 'out'], [0, 'cwWhip', 0.08, 'in'], [0.3, 'cwPoint', 0.26, 'out']] }, CW_CUT[cut], o, { cwCut: cut, cwSw: sw });
  const b = { def, i: a.blows.length, L, input: 'guard', grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null, tgt };
  a.blows.push(b); return b;
}
// a sword's flight through the move (js/foes/stranger3-fx.js draws it): up out of the floor at t0, its blows, back in at back
function cwFly(a, sw, o) { const f = Object.assign({ sw }, o); (a.cwFl = a.cwFl || []).push(f); return f; }

// ---------------------------------------------------------------- each sword's cut, from t (when it sets off), returning when it is done
// They all add their blows and their flight to a; tg: who it goes for (or null: its own choice)
function cwCutPlan(F, a, sw, t, tg, o = {}) {
  const row = cwRow(F); if (!row.length) return t;
  if (sw === 'frost') {          // in the floor in front of them, and the wave runs out of it along the floor, nearest first
    const plunge = t + 0.55, f = cwFly(a, 'frost', { kind: 'wave', go: t, plunge, hits: [] });
    let L = plunge + 0.55; for (const h of tg ? [tg] : row) { cwBlow(a, 'frost', 'frost', L, h, o.wave); f.hits.push(L); L += 0.5; }
    f.done = L - 0.5 + 0.35; return f.done;
  }
  if (sw === 'long') {          // drawn back level, then the length of the stage: at the one furthest back
    const h = tg || row[row.length - 1], L = t + 0.95; cwBlow(a, 'long', 'long', L, h, o.long);
    cwFly(a, 'long', { kind: 'thrust', go: t, L, tgt: h }); return L + 0.35;
  }
  if (sw === 'pair') {          // two blades, crossing, close
    const h = tg || cwPickOf(F, row, 11), L1 = t + 0.75, L2 = L1 + 0.45;
    cwBlow(a, 'pair', 'pair', L1, h, o.pair); cwBlow(a, 'pair', 'pair', L2, h, o.pair);
    cwFly(a, 'pair', { kind: 'cross', go: t, L: L1, L2, tgt: h }); return L2 + 0.3;
  }
  if (sw === 'hook') {          // out over them, the hook behind them, and pulled
    const h = tg || row[row.length - 1], L = t + 0.85; cwBlow(a, 'hook', 'hook', L, h, o.hook);
    cwFly(a, 'hook', { kind: 'hook', go: t, L, tgt: h, drag: o.drag || 36 }); return L + 0.6;
  }
  if (sw === 'heavy') {          // high over them, flat, and down
    const h = tg || row[0], L = t + 0.9; cwBlow(a, 'heavy', 'heavy', L, h, o.heavy);
    cwFly(a, 'heavy', { kind: 'drop', go: t, L, tgt: h }); return L + 0.4;
  }
  return t;
}
// every sword in the move up out of the floor first (lit, as they were), and back into it at the end
// (2026-12-21, set pieces) the swords of a move gather in a V in front of him, pointing at the party, before they go
// (js/foes/stranger3-fx.js cwFormAt); the moves that do it start half a second later, to give the gathering its time
const CW_SET = 0.5;
function cwFormAll(a) { (a.cwFl || []).filter(f => ['thrust', 'cross', 'hook', 'drop', 'wave'].includes(f.kind)).forEach((f, i) => { f.form = i; }); }
function cwLiftAll(a, t0) { (a.cwFl || []).forEach((f, i) => { f.up = t0 + 0.55 + i * 0.12; }); }
function cwBackAll(a) { const B = a.blows.length ? Math.max(...a.blows.map(b => b.L)) : a.t0 + 1; (a.cwFl || []).forEach((f, i) => { f.back = B + 0.9 + i * 0.1; }); a.cwEnd = B; }
// the swords the move was lit with, less any knocked down since (one blow short for each)
const cwSwOf = (F, a) => { const m = a.actor.mem, L = (m.cwNext === a.id && m.cwSw ? m.cwSw : cwSwFor(F, a.id, 40 + (m.n || 0) * 7)).filter(id => cwUp(F, id));          // (a move forced in a film: its own swords)
  return L.length ? L : cwStanding(F).slice(0, 2); };
function cwDone(F, a) {
  a.blows.sort((p, q) => p.L - q.L); let prev = -1;
  for (const b of a.blows) { if (b.L < prev + CW_GAP) b.L = prev + CW_GAP; prev = b.L; }
  a.blows.forEach((b, i) => { b.i = i; });
  cwBackAll(a); a.target = a.blows.length ? a.blows[0].tgt : a.target;
  a.cwEndT = Math.max(0, ...(a.cwFl || []).map(f => f.back)) + 0.4;
  cwRider(F, a);
}

// ---------------------------------------------------------------- the plans
function cwTwoPlan(F, a) {          // the two, one after the other: slow, his first move
  a.blows = []; a.cwFl = []; const S = cwSwOf(F, a), t0 = a.t0;
  let t = t0 + 1.5 + CW_SET; for (const s of S.slice(0, 2)) t = cwCutPlan(F, a, s, t) + 0.6;
  cwLiftAll(a, t0); cwFormAll(a); cwDone(F, a);
}
function cwGuardPlan(F, a) {          // the long thrust at the back one, the pair under it on the front one
  a.blows = []; a.cwFl = []; const S = cwSwOf(F, a), row = cwRow(F), t0 = a.t0;
  if (S.includes('long')) cwCutPlan(F, a, 'long', t0 + 1.3 + CW_SET, row[row.length - 1]);
  if (S.includes('pair')) cwCutPlan(F, a, 'pair', t0 + (S.includes('long') ? 1.7 : 1.3) + CW_SET, row[0]);
  cwLiftAll(a, t0); cwFormAll(a); cwDone(F, a);
}
function cwFrontPlan(F, a) {          // the wave; the heavy sword dropped onto it, and the ice breaks upward under each of them
  a.blows = []; a.cwFl = []; const S = cwSwOf(F, a), row = cwRow(F), t0 = a.t0;
  if (S.includes('frost') && S.includes('heavy')) {
    const plunge = t0 + 1.9, drop = plunge + 0.85, f = cwFly(a, 'frost', { kind: 'wave', go: t0 + 1.35, plunge, still: true, hits: [] });
    cwFly(a, 'heavy', { kind: 'onice', go: t0 + 1.7, L: drop, x: null });
    let L = drop + 0.4; for (const h of row) { cwBlow(a, 'frost', 'frost', L, h, { wt: 8, str: 0.78, sfx: 'cwIceBreak', cwBreak: true }); f.hits.push(L); L += 0.5; }
  } else for (const s of S) cwCutPlan(F, a, s, t0 + 1.4);
  cwLiftAll(a, t0); cwDone(F, a);
}
function cwHerePlan(F, a) {          // the hook pulls one out of place; the other two meet them where they land
  a.blows = []; a.cwFl = []; const S = cwSwOf(F, a), row = cwRow(F), t0 = a.t0, h = row[row.length - 1];
  let t = t0 + 1.4 + CW_SET;
  if (S.includes('hook')) t = cwCutPlan(F, a, 'hook', t, h, { drag: 54 }) - 0.15;
  a.cwHereOn = h;
  for (const s of S.filter(s => s !== 'hook')) { cwCutPlan(F, a, s, t, h, { wave: {} }); t += 0.5; }
  cwLiftAll(a, t0); cwFormAll(a); cwDone(F, a);
}
function cwRoundPlan(F, a) {          // four spokes round him as he walks through them: one blow per spoke still standing
  a.blows = []; a.cwFl = []; const S = cwSwOf(F, a), row = cwRow(F), t0 = a.t0;
  const W = a.cwWalk = { from: a.actor.x, to: Math.min(...row.map(h => h.x)) - 40, go: t0 + 1.6, spin: t0 + 1.3 };
  // he passes each of them in turn; a spoke meets each as he does, and the spokes left over go round again, at the front one
  const pass = row.slice().sort((p, q) => q.x - p.x), speed = 70;
  S.forEach((s, i) => { const h = pass[i % pass.length], L = W.go + (W.from - h.x) / speed + 0.1 + Math.floor(i / pass.length) * 0.55; cwBlow(a, 'spoke', s, L, h); });
  for (const s of S) cwFly(a, s, { kind: 'spoke', go: W.spin, slot: S.indexOf(s), n: S.length });
  W.end = W.go + (W.from - W.to) / speed; W.back = W.end + 0.4; W.home = W.back + (W.from - W.to) / 110;
  cwLiftAll(a, t0); cwDone(F, a);
  a.cwEnd = Math.max(a.cwEnd, W.end); for (const f of a.cwFl) f.back = Math.max(f.back, W.end + 0.6 + 0.1 * a.cwFl.indexOf(f));
  a.cwEndT = Math.max(W.home + 0.6, a.cwRideEnd || 0, ...a.cwFl.map(f => f.back + 0.4));
  for (const b of a.blows) if (b.def.cwRide) { b.L = Math.max(b.L, W.home + 0.7); a.cwRideEnd = b.L + 1.0; a.cwEndT = Math.max(a.cwEndT, a.cwRideEnd); }
}
function cwRestPlan(F, a) {          // one laid down flat before them, gently; the rest come down point first all round it
  a.blows = []; a.cwFl = []; const S = cwSwOf(F, a), row = cwRow(F), t0 = a.t0, h = cwPickOf(F, row, 21);
  const lay = S[0], lt = t0 + 2.2;
  if (lay) cwFly(a, lay, { kind: 'lay', go: t0 + 1.2, L: lt, tgt: h });
  const rest = S.slice(1);
  rest.forEach((s, i) => { const L = lt + 1.25 + i * 0.5, last = i === rest.length - 1; cwBlow(a, 'rest', s, L, h, last ? { wt: 10, str: 0.85 } : {}); cwFly(a, s, { kind: 'point', go: lt + 0.4 + i * 0.12, L, tgt: h, slot: i, n: rest.length }); });
  a.cwLaid = lay;
  cwLiftAll(a, t0); cwDone(F, a);
  if (!a.blows.length) a.cwNoBlow = true;
}
// Her Song, Wrong (move 11; 2026-12-21): for Celestia. He rings one of her own songs (Mending Light's three notes,
// Benediction's four or Vigil's five: one sword to a note, so swords knocked down make it shorter), each sword rising out
// of the floor on its note. Then they fall in the same rhythm, twice as slow as she sings it, and each rings again as it
// drops. One note is wrong: it rings a semitone flat, and that sword comes down late, on her. Listen for it.
const CW_SONG_OF = { 3: 'mendLight', 4: 'benediction', 5: 'vigil' }, CW_SONG_SLOW = 2, CW_SONG_LATE = 0.3;
const cwHealer = F => F.living('hero').find(h => h.kind === 'healer');
function cwSongPlan(F, a) {
  a.blows = []; a.cwFl = []; const S = cwSwOf(F, a), row = cwRow(F), t0 = a.t0, cel = cwHealer(F);
  const id = CW_SONG_OF[Math.max(3, Math.min(5, S.length))], sg = MOVES[id].song, pi = Math.floor(cwDie(F, 61) * sg.pats.length);
  const n = Math.min(S.length, sg.pats[pi].length), pat = sg.pats[pi].slice(0, n).map(o => o * CW_SONG_SLOW), notes = sg.notes[pi % sg.notes.length].slice(0, n);
  const c0 = t0 + 1.5, r0 = c0 + pat[n - 1] + 1.4;          // (the call from c0; the swords fall from r0, in the same rhythm)
  // the wrong note: one with room after it to come late (the last always has)
  const ok = pat.map((o, i) => i === n - 1 || pat[i + 1] - o >= CW_SONG_LATE + CW_GAP).map((v, i) => (v && i > 0 ? i : -1)).filter(i => i >= 0);
  const w = ok[Math.floor(cwDie(F, 63) * ok.length) % ok.length];
  for (let i = 0; i < n; i++) {
    const wrong = i === w, tg = wrong && cel ? cel : cwPickOf(F, row, 70 + i), L = r0 + pat[i] + (wrong ? CW_SONG_LATE : 0);
    cwBlow(a, 'rest', S[i], L, tg, wrong ? { wt: 10, str: 0.85, cwWrong: true } : { str: 0.55 });
    cwFly(a, S[i], { kind: 'note', ring: c0 + pat[i], go: r0 - 1.0 + i * 0.07, L, tgt: tg, slot: i, n, m: notes[i], wrong });
  }
  a.cwSong = { id, c0, r0, n, w, call: pat.map((o, i) => ({ t: c0 + o, m: notes[i] })) };
  cwLiftAll(a, t0); for (const f of a.cwFl) f.up = f.ring - 0.45;          // (each rises on its own note)
  a.callKeys = a.cwSong.call.flatMap(c => [[c.t - 0.14, 'cwCall', 0.12], [c.t, 'cwSend', 0.07, 'in'], [c.t + 0.12, 'cwCall', 0.18, 'out']]).concat([[r0 - 0.9, 'cwLook', 0.5]]);
  cwDone(F, a);
}
// ---------------------------------------------------------------- the half (2026-12-21)
// Every One of Them: at half, once. He stops being gentle. He reaches back and his own sword, the plain one, comes up
// out of the floor into his far hand (he keeps it from then on: u.cwDrawn, absolute times). Every sword still standing
// comes up at once, the thin one too (it hangs behind him: it never hurts anyone). They line up high over the party
// and fall down the row, front to back, the heavy one last and hardest, while he points them down with his own.
// Uneven gaps, so the last can't be counted in.
const CW_ALL_GAPS = [0, 0.5, 0.95, 1.4, 2.05];
function cwAllPlan(F, a) {
  a.blows = []; a.cwFl = []; const t0 = a.t0, row = cwRow(F); if (!row.length) return;
  a.actor.cwDrawn = a.actor.cwDrawn || { t0: t0 + 1.0, t1: t0 + 1.5 };
  for (const id of CW_IDS) { const su = cwSword(F, id); if (su && su.down) cwStandUp(F, su); }          // (every one: the ones knocked down come up too)
  const up = cwStanding(F), S = up.filter(s => s !== 'heavy').sort((p, q) => cwDie(F, 70 + CW_IDS.indexOf(p)) - cwDie(F, 70 + CW_IDS.indexOf(q))).concat(up.includes('heavy') ? ['heavy'] : []);
  const k = S.length, go = t0 + 2.5, L0 = t0 + 3.7, per = {};
  S.forEach((sw, i) => {
    const h = row[Math.min(row.length - 1, Math.floor(i * row.length / k))], j = per[h.id] = (per[h.id] || 0) + 1, last = i === k - 1;
    const L = L0 + CW_ALL_GAPS[Math.min(i, CW_ALL_GAPS.length - 1)] + Math.max(0, i - 4) * 0.45;
    cwBlow(a, 'point', sw, L, h, Object.assign({ keys: [[-0.12, 'cwAimUp', 0.18, 'out'], [0, 'cwAimDn', 0.07, 'in']] }, last ? { wt: 11, str: 1.0 } : { wt: 6, str: 0.55 }));
    cwFly(a, sw, { kind: 'rain', go: go + i * 0.05, L, tgt: h, off: [0, -16, 16, -8, 8][j - 1] || 0, slot: i });
  });
  if (cwSword(F, 'thin')) cwFly(a, 'thin', { kind: 'hang' });
  cwLiftAll(a, t0); for (const f of a.cwFl) f.up = t0 + 2.0 + 0.03 * (f.slot || 0);          // (all at once)
  cwDone(F, a);
  for (const f of a.cwFl) if (f.kind === 'hang') f.go = f.back;
}
function cwRaisePlan(F, a) { a.cwFl = []; a.cwRaise = { t0: a.t0 }; }

// ---------------------------------------------------------------- his moves (each plan makes its own blows: the list here is a stand-in)
// The Bearer's Cut (after the half): his own sword, in his own hand. He glides in and cuts once. No trick in it: one
// timing, always the same, and the hardest single blow of the fight.
const CW_BEARER = [[0.4, 'glide1', 0.4, 'in'], [0.8, 'cwBGlide', 0.4, 'out'], [1.5, 'cwBGuard', 0.5, 'out']];
const CW_STUB = [{ at: 3.6, input: 'guard', wt: 1, str: 0.1, body: true, keys: [[0, 'cwSend', 0.15, 'in']] }];
const CW_HOME = [[0.6, 'cwBack', 0.5], [1.3, 'home', 0.7, 'out']];
Object.assign(MOVES, {
  cwTwo: { name: 'Two of Them', who: 'strangerII', ranged: true, delay: 1.2, plan: cwTwoPlan, cwMove: true,
    lead: [[0.6, 'cwLook', 0.6], [1.2, 'cwCall', 0.6, 'out']], blows: CW_STUB, tail: CW_HOME, end: 1.35 },
  cwGuard: { name: 'The Guard and the Dancer', who: 'strangerII', ranged: true, delay: 1.0, plan: cwGuardPlan, cwMove: true,
    lead: [[0.5, 'cwCall', 0.5, 'out'], [1.1, 'cwSend', 0.4, 'in']], blows: CW_STUB, tail: CW_HOME, end: 1.35 },
  cwFront: { name: 'Cold Front', who: 'strangerII', ranged: true, delay: 1.0, plan: cwFrontPlan, cwMove: true,
    lead: [[0.5, 'cwCall', 0.5, 'out'], [1.3, 'cwLow', 0.6, 'in'], [2.5, 'cwDrop', 0.3, 'in']], blows: CW_STUB, tail: CW_HOME, end: 1.35 },
  cwHere: { name: 'Come Here', who: 'strangerII', ranged: true, delay: 1.0, plan: cwHerePlan, cwMove: true,
    lead: [[0.5, 'cwCall', 0.5, 'out'], [1.2, 'cwSend', 0.4, 'in'], [2.2, 'cwPull', 0.3, 'in']], blows: CW_STUB, tail: CW_HOME, end: 1.35 },
  cwRound: { name: 'Round', who: 'strangerII', ranged: true, delay: 1.0, plan: cwRoundPlan, cwMove: true, cwWalks: true,
    lead: [[0.5, 'cwCall', 0.5, 'out'], [1.2, 'cwWide', 0.5, 'out']], blows: CW_STUB, tail: [[0.8, 'cwWide', 0.6], [1.6, 'home', 0.8, 'out']], end: 1.7 },
  cwRest: { name: 'Laid to Rest', who: 'strangerII', ranged: true, delay: 1.1, plan: cwRestPlan, cwMove: true,
    lead: [[0.6, 'cwCall', 0.6, 'out'], [1.6, 'cwLay', 0.8, 'in'], [2.6, 'cwLay', 0.6], [3.2, 'cwCall', 0.5, 'out']], blows: CW_STUB, tail: CW_HOME, end: 1.35 },
  cwSong: { name: 'Her Song, Wrong', who: 'strangerII', ranged: true, delay: 1.0, plan: cwSongPlan, cwMove: true,
    lead: [[0.6, 'cwLook', 0.6], [1.2, 'cwCall', 0.4, 'out']], blows: CW_STUB, tail: CW_HOME, end: 1.35 },
  cwAll: { name: 'Every One of Them', who: 'strangerII', ranged: true, delay: 1.2, plan: cwAllPlan, cwMove: true,
    lead: [[0.5, 'cwLook', 0.5], [1.0, 'cwReach', 0.45, 'out'], [1.55, 'cwSalute', 0.2, 'in'], [2.05, 'cwHigh', 0.45, 'out'], [3.1, 'cwAimUp', 0.5]], blows: CW_STUB, tail: CW_HOME, end: 1.35 },
  cwCut: { name: "The Bearer's Cut", who: 'strangerII', reach: 54, delay: 1.0, cwMove: true,
    lead: CW_BEARER,
    blows: [{ at: 2.5, input: 'guard', wt: 13, str: 1.45, wind: -0.5, sfx: 'cwBearer', body: true, cwBearer: true,
      keys: [[-0.5, 'cwBUp', 0.45, 'out'], [-0.2, 'cwBLoad', 0.16, 'out'], [-0.055, 'cwBDrive', 0.09, 'in'], [0, 'cwBCut', 0.055, 'lin'], [0.1, 'cwBF', 0.1, 'out'], [0.34, 'cwBLand', 0.2, 'out']] }],          // (held high a beat; the load; then one stroke of 0.145 s, his weight first and the blade last)
    tail: [[0.6, 'cwBLand', 0.2], [1.1, 'glideB', 0.5, 'in'], [1.7, 'home', 0.5, 'out']], end: 2.0 },
  cwRaise: { name: 'Stand Them Up', who: 'strangerII', ranged: true, delay: 0.8, calm: true, plan: cwRaisePlan, cwMove: true, cwNoHit: true,
    lead: [[0.6, 'cwLook', 0.6], [1.4, 'cwLow', 0.8, 'in'], [2.2, 'cwCall', 0.8, 'out']], blows: [{ at: 2.6, input: 'auto', wt: 0, str: 0, mag: 0, cwStandUp: true, keys: [[0, 'cwCall', 0.3, 'out']] }], tail: CW_HOME, end: 1.35 },
});
// the swords each move is lit with (the AI's pick; any it can't have it does without)
const CW_NEEDS = { cwGuard: ['long', 'pair'], cwFront: ['frost', 'heavy'], cwHere: ['hook'] };
function cwSwFor(F, id, k) {
  const up = cwStanding(F), sh = L => L.slice().sort((p, q) => cwDie(F, k + CW_IDS.indexOf(p)) - cwDie(F, k + CW_IDS.indexOf(q)));
  if (id === 'cwTwo') return sh(up).slice(0, 2);
  if (id === 'cwGuard') return ['long', 'pair'].filter(s => up.includes(s));
  if (id === 'cwFront') return ['frost', 'heavy'].filter(s => up.includes(s));
  if (id === 'cwHere') return ['hook'].concat(sh(up.filter(s => s !== 'hook')).slice(0, 2)).filter(s => up.includes(s));
  if (id === 'cwRound') return sh(up).slice(0, 4);
  if (id === 'cwRest') return sh(up).slice(0, 5);
  if (id === 'cwSong') return sh(up).slice(0, 5);
  if (id === 'cwAll') return up.slice();
  return [];
}
// a move he can make: its swords mostly standing
function cwCan(F, id) {
  if (CW_TRICKS.includes(id)) return cwTrickCan(F, id);
  const up = cwStanding(F);
  if (CW_NEEDS[id]) return CW_NEEDS[id].some(s => up.includes(s)) && up.length >= 2;
  if (id === 'cwRound') return up.length >= 3;
  if (id === 'cwRest') return up.length >= 3;
  if (id === 'cwSong') return up.length >= 3 && !!cwHealer(F);
  if (id === 'cwAll') return true;
  if (id === 'cwCut') { const B = cwBoss(F); return !!(B && B.cwDrawn); }
  return up.length >= 1;
}

// ---------------------------------------------------------------- his mind: the next move picked as his turn ends, and shown by its swords
function cwPick(F, u) {
  const m = u.mem; m.cwUsed = m.cwUsed || {}; m.cwRide = null;
  // a trick's first, gentle time: Kept at once when an ember lies free; the others every other turn or so
  const fresh = CW_TRICKS.filter(id => !m.cwUsed[id] && cwCan(F, id));
  if (fresh.includes('cwKeep')) return cwLight(F, u, 'cwKeep');
  if (fresh.length && (m.n || 0) >= 1 && (m.n || 0) - (m.cwTrickN == null ? -9 : m.cwTrickN) >= 2 && F.rng() < 0.6) return cwLight(F, u, fresh[Math.floor(F.rng() * fresh.length)]);
  // Her Song when Celestia is on the stage: most likely just after he has called her in, and not twice in three turns
  const called = m.prev === 'cwSwap' || m.cwRode === 'cwSwap';
  if (cwCan(F, 'cwSong') && (m.n || 0) - (m.cwSongN == null ? -9 : m.cwSongN) >= 3 && F.rng() < (called ? 0.8 : 0.35)) { m.cwSongN = (m.n || 0) + 1; cwLight(F, u, 'cwSong'); return cwRide(F, u); }
  // the half: Every One of Them next, whatever else
  if (u.hp <= u.hpMax * CW_PHASE && !m.cwHalf) { m.cwHalf = true; return cwLight(F, u, 'cwAll'); }
  // after it, his own cut: not twice in three turns
  if (cwCan(F, 'cwCut') && m.prev !== 'cwAll' && (m.n || 0) - (m.cwCutN == null ? -9 : m.cwCutN) >= 2 && F.rng() < 0.4) { m.cwCutN = (m.n || 0) + 1; return cwLight(F, u, 'cwCut'); }
  const pool = ['cwGuard', 'cwFront', 'cwHere', 'cwRound', 'cwRest', 'cwTwo'].filter(id => cwCan(F, id) && id !== m.prev && id !== m.prev2);
  const id = pool.length ? pool[Math.floor(F.rng() * pool.length)] : 'cwTwo';
  cwLight(F, u, id); cwRide(F, u);
}
// once a trick has had its gentle time, it can ride along at the end of a sword move
function cwRide(F, u) {
  const m = u.mem, ride = ['cwSleep', 'cwSwap', 'cwAsk'].filter(r => m.cwUsed[r] && cwCan(F, r) && r !== m.cwRode);
  if (ride.length && F.rng() < 0.5) m.cwRide = ride[Math.floor(F.rng() * ride.length)];
}
function cwLight(F, u, id) {
  u.mem.cwNext = id; u.mem.cwSw = cwSwFor(F, id, 40 + (u.mem.n || 0) * 7);
  for (const s of F.units) if (s.kind && s.kind.startsWith('csw')) s.cwLit = u.mem.cwSw.includes(s.kind.slice(3)) && !s.down;
}
function cwAi(F, u) {
  const m = u.mem; m.n = (m.n || 0) + 1;
  const pick = id => { m.prev2 = m.prev; m.prev = id; return id; };
  if (u.hp <= u.hpMax * CW_PHASE && !m.cwHalf) { m.cwHalf = true; cwLight(F, u, 'cwAll'); }
  if (m.cwNext !== 'cwAll' && CW_IDS.filter(id => !cwUp(F, id)).length >= 4) { for (const s of F.units) s.cwLit = false; m.cwSw = []; return pick('cwRaise'); }
  let id = m.cwNext || 'cwTwo';
  if (!cwCan(F, id)) { id = 'cwTwo'; cwLight(F, u, id); }
  if (CW_TRICKS.includes(id)) { m.cwUsed = m.cwUsed || {}; m.cwUsed[id] = true; m.cwTrickN = m.n; m.cwRide = null; return pick(id); }
  if (!m.cwSw || !m.cwSw.length) cwLight(F, u, id);
  m.cwRode = m.cwRide || null;
  return pick(id);
}

// ---------------------------------------------------------------- his kit, the swords', the fight
KITS.strangerII = { name: 'The Stranger', art: 'stranger', boss: true, hp: 35000,
  stats: { str: 84, mag: 80, def: 28, res: 30, spd: 42 }, stagger: 80,
  weak: ['storm'], resist: ['frost'], yields: 1e-9, immune: ['burn'], wound: true,          // (wound: act 3's embers rule is on)
  moves: ['cwTwo', 'cwGuard', 'cwFront', 'cwHere', 'cwRound', 'cwRest', 'cwSong', 'cwAll', 'cwCut', 'cwRaise', 'cwSleep', 'cwKeep', 'cwSwap', 'cwAsk'], ai: cwAi };
const CW_IMMUNE = ['sleep', 'confused', 'stun', 'frozen', 'burn', 'poison', 'blind', 'silence', 'weak', 'vuln', 'slow', 'daze'];
const CW_ALL = ['frost', 'long', 'pair', 'hook', 'heavy', 'thin', 'plain'], CW_NAMES = { frost: 'The frost sword', long: 'The long sword', pair: 'The short pair', hook: 'The hooked sword', heavy: 'The heavy sword', thin: 'The thin sword', plain: 'The plain sword' };
for (const id of CW_ALL) KITS['csw' + id] = { name: CW_NAMES[id], art: 'csw' + id, hp: 2200, stats: { str: 0, mag: 0, def: 30, res: 20, spd: 10 }, stagger: 0,
  passive: true, immune: CW_IMMUNE, moves: [], ai: () => null };

// the lantern he keeps them in (hung between them and him once it holds someone; down and dark until then)
KITS.cwlamp = { name: 'His Lantern', art: 'cwlamp', hp: 2600, stats: { str: 0, mag: 0, def: 24, res: 16, spd: 10 }, stagger: 0,
  passive: true, immune: CW_IMMUNE, moves: [], ai: () => null };

// where they stand: he in the middle of the ring; his own sword behind him, the thin one at his side
const CW_RING = { frost: [-58, -8], long: [-34, -18], plain: [-6, -24], hook: [24, -18], heavy: [44, -4], pair: [-42, 9], thin: [30, 12] };          // (the camera shows up to about x 500)
const CW_X = 452, CW_LAMP_X = CW_X - 96;          // (his lantern, once it keeps someone, hangs between them and him)
const CW_PLACE_E = [{ kind: 'strangerII', x: CW_X, y: FIGHT_Y }].concat(CW_ALL.map(id => ({ kind: 'csw' + id, x: CW_X + CW_RING[id][0], y: FIGHT_Y + CW_RING[id][1] })), [{ kind: 'cwlamp', x: CW_LAMP_X, y: FIGHT_Y + 4 }]);
FIGHTS.strangerII = { name: 'The Stranger', field: 'woundin', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: CW_PLACE_E.map(e => Object.assign({}, e)) };
// act 3's party: the hero with the mage and the archer, the rest on the bench
FIGHTS.strangerIIAct = withParty(FIGHTS.strangerII, [{ kind: 'mage' }, { kind: 'archer' }], [{ kind: 'duelist' }, { kind: 'healer' }]);
// (a test fight) from just after the half: his own sword already in his hand, a little under half his health
FIGHTS.strangerIIHalf = Object.assign({}, FIGHTS.strangerIIAct, { cwHalf: true });
if (typeof placeEnemies === 'function') {
  const cwBasePlace = placeEnemies;
  placeEnemies = function (kinds) { return kinds[0] === 'strangerII' ? CW_PLACE_E.map(e => Object.assign({}, e)) : cwBasePlace(kinds); };
}

// ---------------------------------------------------------------- his rules in the engine (wrapped, not edited)
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o); const B = cwBoss(F); if (!B) return F;
    for (const u of F.units) if (u.kind === 'cswthin' || u.kind === 'cswplain') u.off = true;
    if (def && def.cwHalf) { B.cwDrawn = { t0: -2, t1: -1 }; B.mem.cwHalf = true; B.hp = Math.round(B.hpMax * 0.45); }
    cwLight(F, B, 'cwTwo');
    return F;
  };
}
// a sword knocked down lies cold; he is open after standing them up
{
  const fh0 = fightHurt;
  fightHurt = function (F, u, dmg) {
    if (u && u.kind === 'strangerII' && u.cwOpen && dmg > 0) dmg = Math.round(dmg * CW_OPEN);
    const was = u.down;
    fh0(F, u, dmg);
    if (!was && u.down && u.kind && u.kind.startsWith('csw')) { u.cwCold = CW_COLD; u.cwLit = false; fightEmit(F, 'cwKnocked', { unit: u }); }
  };
}
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (!cwOn(F) || a.actor.kind !== 'strangerII') return fr0(F, a, b);
    // Stand Them Up: no press; every one of them up again
    if (b.def.cwStandUp) {
      b.grade = 'clean'; b.dmg = 0; b.at = F.t; a.bi++; a.lastL = b.L;
      if (a.bi >= a.blows.length) { a.done = true; a.endT = b.L + a.move.end; }
      for (const s of F.units) if (s.kind.startsWith('csw') && s.down) cwStandUp(F, s);
      a.actor.cwOpen = true; fightEmit(F, 'cwOpen', { unit: a.actor });
      return;
    }
    fr0(F, a, b);
    if (a.cwEndT && a.endT != null) a.endT = Math.max(a.endT, a.cwEndT);          // (until every sword is back in the floor)
    // the hook: not blocked cleanly, they are dragged out of place and lose a place in the turns
    const t = b.tgt || a.target;
    if (b.def.cwHook && b.grade !== 'clean' && t && !t.down) { const q = fightPush(F, t, 0.4); a.cwPulled = t; fightEmit(F, 'cwPulled', { unit: t, n: q.n }); }
  };
}
function cwStandUp(F, s) { Object.assign(s, { down: false, hp: s.hpMax, cwCold: 0, fx: {}, stag: 0, broken: false }); fightEmit(F, 'cwStood', { unit: s }); }
// as his turn ends: the cold ones count down and stand, he is no longer open (if it was a turn after Stand Them Up), and the next move is lit
{
  const se0 = fightStrangerEnd;
  fightStrangerEnd = function (F, a) {
    se0(F, a);
    const B = cwBoss(F); if (!B || a.actor !== B || B.down || B.yielded) return;
    if (a.move !== MOVES.cwRaise) B.cwOpen = false;
    for (const s of F.units) if (s.kind.startsWith('csw') && s.down && s.cwCold > 0 && --s.cwCold <= 0) cwStandUp(F, s);
    cwPick(F, B);
  };
}

// ---------------------------------------------------------------- his four tricks
const CW_TRICKS = ['cwSleep', 'cwKeep', 'cwSwap', 'cwAsk'], CW_KEEP_HP = 0.35;
const cwLamp = F => F.units.find(u => u.kind === 'cwlamp');
const cwHero = F => F.living('hero').find(h => h.kind === 'hero');
const cwEmbers = F => (typeof flnFree === 'function' && typeof flnOn === 'function' && flnOn(F) ? flnFree(F) : []);
// who goes out (the fittest of them on the stage, never the hero) and who comes in (Celestia first; then the most hurt)
function cwSwapPair(F) {
  const on = F.living('hero').filter(h => h.kind !== 'hero' && !h.cwIn), bench = (F.bench || []).filter(q => !q.down && q.hp > 0);
  if (!on.length || !bench.length) return null;
  const out = on.slice().sort((p, q) => q.hp / q.hpMax - p.hp / p.hpMax || p.id - q.id)[0];
  const inn = bench.find(q => q.kind === 'healer') || bench.slice().sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0];
  return { out, inn };
}
function cwTrickCan(F, id) {
  if (id === 'cwSleep') return !!cwHero(F);
  if (id === 'cwKeep') { const L = cwLamp(F); return !!(L && L.down && cwEmbers(F).length && F.living('hero').length); }
  if (id === 'cwSwap') return !!cwSwapPair(F);
  if (id === 'cwAsk') return F.living('hero').some(h => !h.cwAsked);
  return false;
}
// whom he asks: one he hasn't asked yet (Celestia first), else anyone not waiting on an answer
function cwAskWho(F) {
  const m = cwBoss(F).mem, L = F.living('hero').filter(h => !h.cwAsked), fresh = L.filter(h => !(m.cwAskedK || []).includes(h.kind));
  const P = fresh.length ? fresh : L;
  return P.find(h => h.kind === 'healer') || cwPickOf(F, P, 33);
}
// a trick's blow: gentle (on its own) or riding along after a sword move
const CW_TB = {
  sleep: (ride) => ({ input: 'guard', wt: 5, str: 0, mag: 0.32, wind: -0.6, body: true, shock: true, inflict: { id: 'smother', n: ride ? 2 : 3 }, sfx: 'cwHush',
    keys: [[-0.6, 'clOpen', 0.3, 'out'], [0, 'askHand', 0.1, 'in'], [0.3, 'askHandF', 0.3, 'out']] }),
  swap: () => ({ input: 'guard', wt: 5, str: 0.3, mag: 0, wind: -0.52, body: true, shock: true, sfx: 'cwCallS',
    keys: [[-0.52, 'clOpen', 0.26, 'out'], [0, 'clBeckon', 0.1, 'in'], [0.3, 'clBeckonF', 0.3, 'out']] }),
  ask: () => ({ input: 'auto', wt: 0, str: 0, mag: 0, keys: [[-0.9, 'askOpen', 0.5, 'out'], [0, 'askHand', 0.1, 'in'], [0.4, 'askHandF', 0.4, 'out']] }),
  keep: () => ({ input: 'auto', wt: 0, str: 0, mag: 0, keys: [[-0.6, 'bkCup2', 0.3, 'out'], [0, 'bkShut', 0.1, 'in'], [0.3, 'bkShutF', 0.3, 'out']] }),
};
function cwTBlow(F, a, k, L, tgt, ride) {
  const def = Object.assign(CW_TB[k](ride), { at: 0, cwTrick: k, cwRide: !!ride });
  const b = { def, i: a.blows.length, L, input: def.input, grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null, tgt };
  a.blows.push(b);
  if (k === 'swap') a.cwSwap = cwSwapPair(F);
  return b;
}
// the gentle forms: a turn of their own, no swords
function cwTrickPlan(k, at) {
  return function (F, a) {
    a.blows = []; a.cwFl = []; a.cwTrickK = k;
    const t = k === 'sleep' ? cwHero(F) : k === 'swap' ? (cwSwapPair(F) || {}).out : k === 'ask' ? cwAskWho(F) : cwEmbers(F)[0];
    if (!t) { a.cwNoBlow = true; return; }
    cwTBlow(F, a, k, a.t0 + at, t, false);
    a.target = t; a.cwEndT = a.t0 + at + 1.2;
  };
}
// riding along: after the last sword blow, while the swords go home
function cwRider(F, a) {
  const m = a.actor.mem, k = m.cwNext === a.id && m.cwRide;
  if (!k || !cwTrickCan(F, k)) return;
  const id = k.slice(2).toLowerCase(), t = id === 'sleep' ? cwHero(F) : id === 'swap' ? (cwSwapPair(F) || {}).out : cwAskWho(F);
  if (!t) return;
  const L = Math.max(a.cwEnd || a.t0 + 1, ...a.blows.map(b => b.L)) + (id === 'ask' ? 1.2 : 0.8);
  cwTBlow(F, a, id, L, t, true); a.cwRideK = id;
  a.cwEndT = Math.max(a.cwEndT || 0, L + 1.0); a.cwRideEnd = L + 1.0;
}
Object.assign(MOVES, {
  cwSleep: { name: 'Sleep', who: 'strangerII', ranged: true, delay: 1.0, plan: cwTrickPlan('sleep', 2.6), cwMove: true, cwTrickMove: true,
    lead: [[0.5, 'bkLift', 0.5], [1.3, 'clRaise', 0.7, 'out']], blows: [cwTB0('sleep', 2.6)], tail: [[0.7, 'bkOpen', 0.5], [1.2, 'home', 0.5, 'out']], end: 1.22 },
  cwKeep: { name: 'Kept', who: 'strangerII', ranged: true, delay: 1.0, calm: true, plan: cwTrickPlan('keep', 2.5), cwMove: true, cwTrickMove: true, cwNoHit: true,
    lead: [[0.5, 'bkLift', 0.5], [1.2, 'bkCup', 0.7, 'out']], blows: [cwTB0('keep', 2.5)], tail: [[0.7, 'bkOpen', 0.5], [1.2, 'home', 0.5, 'out']], end: 1.22 },
  cwSwap: { name: 'In, and Out', who: 'strangerII', ranged: true, delay: 1.0, plan: cwTrickPlan('swap', 2.4), cwMove: true, cwTrickMove: true,
    lead: [[0.5, 'clTurn', 0.5], [1.2, 'clRaise', 0.6, 'out']], blows: [cwTB0('swap', 2.4)], tail: [[0.7, 'home', 0.6]], end: 0.9 },
  cwAsk: { name: 'A Question', who: 'strangerII', ranged: true, delay: 1.0, calm: true, plan: cwTrickPlan('ask', 3.0), cwMove: true, cwTrickMove: true, cwNoHit: true,
    lead: [[0.6, 'askLook', 0.6], [1.6, 'askLean', 0.9, 'out']], blows: [cwTB0('ask', 3.0)], tail: [[0.7, 'home', 0.6]], end: 0.9 },
});
function cwTB0(k, at) { return Object.assign(CW_TB[k](false), { at, cwTrick: k }); }
function cwKeepHero(F, h) {
  const L = cwLamp(F);
  if (!L || !L.down || !h || !h.down || h.flnCap || h.side !== 'hero') return false;
  Object.assign(L, { down: false, cwDormant: false, hp: L.hpMax, keeps: h, flnHolds: h, fx: {}, stag: 0, broken: false });
  h.flnCap = L; h.cwKeptT = F.t;
  fightEmit(F, 'cwKept', { unit: h, lamp: L });
  return true;
}
function cwLampDark(L) { Object.assign(L, { down: true, hp: 0, cwDormant: true, keeps: null, flnHolds: null, fx: {} }); }
function cwLampBreak(F, L) {
  const h = L.keeps; cwLampDark(L);
  if (!h) return;
  h.flnCap = null;
  if (!h.down) return;
  Object.assign(h, { down: false, hp: Math.max(1, Math.ceil(h.hpMax * CW_KEEP_HP)), fx: {}, stag: 0, haste: 0, slow: 0 });
  h.next = Math.max(F.now, h.next || 0, F.now + 100 / h.spd * 0.4);
  fightEmit(F, 'cwFreed', { unit: h, lamp: L });
}
// a question answered: clean, they shrug it off; anything less, they are shaken
function cwAnswer(F, u, clean) {
  u.cwAsked = false;
  if (clean) { fightEmit(F, 'cwAnswered', { unit: u }); return; }
  const B = cwBoss(F); fightAfflict(F, u, 'weak', { n: 2, by: B || u }); fightEmit(F, 'cwShaken', { unit: u });
}
{
  const mf0 = makeFight;
  makeFight = function (def, o) { const F = mf0(def, o); for (const u of F.units) if (u.kind === 'cwlamp') cwLampDark(u); return F; };
  const fh0 = fightHurt;
  fightHurt = function (F, u, dmg) { const was = u.down; fh0(F, u, dmg); if (!was && u.down && u.kind === 'cwlamp') cwLampBreak(F, u); };
  const fb0 = fightBrace;
  fightBrace = function (F, u) { if (u && u.cwAsked && cwOn(F)) cwAnswer(F, u, false); return fb0(F, u); };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (!cwOn(F)) return fr0(F, a, b);
    const u = a.actor, k = b.def.cwTrick, t = b.tgt || a.target;
    // his tricks that take no press: the question asked, the ember kept
    if (u.kind === 'strangerII' && (k === 'ask' || k === 'keep')) {
      b.grade = 'clean'; b.dmg = 0; b.at = F.t; a.bi++; a.lastL = b.L;
      if (a.bi >= a.blows.length) { a.done = true; a.endT = Math.max(b.L + a.move.end, a.cwEndT || 0); }
      if (k === 'ask' && t && !t.down && t.side === 'hero') { t.cwAsked = true; (u.mem.cwAskedK = u.mem.cwAskedK || []).push(t.kind); fightEmit(F, 'cwAsked', { unit: t, act: a }); }
      if (k === 'keep') { const h = t && t.down && !t.flnCap ? t : cwEmbers(F)[0]; if (h) cwKeepHero(F, h); }
      return;
    }
    const r = fr0(F, a, b);
    if (u.kind === 'strangerII' && k === 'swap' && b.grade !== 'clean' && t && !t.down && a.cwSwap && a.cwSwap.out === t) a.cwSwapGo = a.cwSwap;
    if (a.cwRideEnd && a.endT != null) a.endT = Math.max(a.endT, a.cwRideEnd);
    // the asked one's first press
    if (u.side === 'hero' && u.cwAsked && !a.cwAskSeen && b.grade && b.input !== 'auto') { a.cwAskSeen = true; cwAnswer(F, u, b.grade === 'clean'); }
    return r;
  };
  const se0 = fightStrangerEnd;
  fightStrangerEnd = function (F, a) {
    if (!cwOn(F)) return se0(F, a);
    const u = a.actor, B = cwBoss(F), L = cwLamp(F);
    // an action of theirs with no press in it (an item, say) answers nothing: shaken
    if (u.side === 'hero' && u.cwAsked && !a.cwAskSeen && !a.free && a.move && !a.move.ally) cwAnswer(F, u, false);
    // the swap he called: they trade places as his move ends
    if (u === B && a.cwSwapGo) {
      const { out, inn } = a.cwSwapGo, i = F.units.indexOf(out), bi = (F.bench || []).indexOf(inn);
      if (i >= 0 && bi >= 0 && !out.down && !inn.down) {
        inn.id = out.id; inn.x = out.x; inn.y = out.y; F.units[i] = inn; F.bench[bi] = out; out.id = -1;
        inn.next = Math.max(F.now, out.next) + 100 / inn.spd * 0.3; inn.brace = false; inn.cwIn = true; out.cwAsked = false;
        fightEmit(F, 'swap', { out, inn, acting: false, slot: i, called: true });
      }
    }
    se0(F, a);
    if (L && !L.down && L.keeps && !L.keeps.down) { L.keeps.flnCap = null; cwLampDark(L); }          // (up again some other way)
    if (!B || u !== B) return;
    for (const h of F.units) if (h.side === 'hero' && h.cwIn && a.cwSwapGo && a.cwSwapGo.inn !== h) h.cwIn = false;
    if (B.yielded) { if (L && L.keeps) cwLampBreak(F, L); return; }
    // after the first time, he keeps any ember lying free as each move of his ends
    if (B.mem.cwUsed && B.mem.cwUsed.cwKeep && a.id !== 'cwKeep' && L && L.down) { const h = cwEmbers(F)[0]; if (h && cwKeepHero(F, h)) a.cwKeptAfter = h; }
  };
}
if (typeof clbStatuses === 'function') {
  const cs0 = clbStatuses;
  clbStatuses = function (F, u, add) {
    if (!cwOn(F)) return cs0(F, u, add);
    const kept = u.flnCap && u.flnCap.kind === 'cwlamp';
    cs0(F, u, kept ? (id, n) => add(id === 'flnCap' ? 'cwKept' : id, n) : add);
    if (u.side === 'hero' && u.cwAsked && !u.down) add('cwAsked');
    if (u.kind === 'cwlamp' && u.keeps && !u.down) add('cwKeeps');
  };
}

// ---------------------------------------------------------------- the party's auto-battle: a lit sword is worth knocking down
function cwAuto(F, u, id, m, t) {
  if (!cwOn(F) || m.ally) return 0;
  let v = 0;
  for (const e of (m.all || m.hops ? F.living('enemy') : [t])) if (e && e.kind && e.kind.startsWith('csw') && !e.down) {
    const d = autoDamage(F, u, m, e).dmg;
    v += (d >= e.hp ? 520 : 260 * d / e.hp) * (e.cwLit ? 1.6 : 0.7);
  }
  for (const e of (m.all || m.hops ? F.living('enemy') : [t])) if (e && e.kind === 'cwlamp' && e.keeps && !e.down) { const d = autoDamage(F, u, m, e).dmg; v += d >= e.hp ? 1400 : 700 * d / e.hp; }
  return v;
}

// ---------------------------------------------------------------- his statuses, as icons: Open on him, Cold on a sword (with its turns)
function cwStatuses(F, u, add) {
  if (!cwOn(F)) return;
  if (u.kind === 'strangerII' && u.cwOpen && !u.down) add('cwOpen', 0);
  if (u.kind.startsWith('csw') && u.cwLit && !u.down) add('cwLit', 0);
}

// the boss of area 3's act 3 (put in from here because js/area3.js loads before his kinds exist)
if (typeof ACTS !== 'undefined' && ACTS[9]) ACTS[9].enc.boss = [{ name: 'The Stranger', kinds: ['strangerII', 'cswfrost', 'cswlong', 'cswpair', 'cswhook', 'cswheavy', 'cswthin', 'cswplain', 'cwlamp'], afterCut: 'area3Truth' }];
