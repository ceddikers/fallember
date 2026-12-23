'use strict';
// THE JUGGLER (docs/plan/72-the-far-secret-bosses.md, section 3): what goes up comes down.
// The body: juggler.js. The objects in the air, the moves' effects, the dark, the sounds: juggler-fx.js. Everything of theirs starts with jg.
//
// THE RULE. The objects over their head (u.jgAir, a row of { k, n }) are the next attack, thrown in the order of the row.
//   Every turn they kick one more up (two from the half), never more than JG_MAX.
//   Each kind always falls its own way in its own time (JG_THING), so eight objects are the whole fight. Only the umbrella's time changes.
//     blocked CLEAN    that fighter catches it: one fewer in the air, and it goes back with whatever they do next (JG_BACK)
//     blocked, dodged  it bounces off and is hooked back up
//     missed           it hits, and goes back up off their head
//   Every JG_LOOSE of their health the party takes shakes one loose.
//   How many are up:  5 or more  half damage.  3 or 4  normal.  1 or 2  a quarter more, and a turn goes on getting things up.
//   None, or their stagger bar full: THE DROP. Everything lands on the floor and they are dazed for a round.
//
//   jgOpen  Opening Number  the next three in the row, a flick each
//   jgTop   Off the Top     three or four, from a handstand, with the feet. The last is held
//   jgOver  Catch This      two or three over the party's heads, caught on the far side, thrown from behind
//   jgKnife Knife Act       a board behind one fighter and three knives. Only the third is for them
//   jgWheel One Wheel       ridden through the whole party on one wheel, with everything still up
//   jgLadder Ladder         a ladder run up, that falls on one of them. Then the heel, and something dropped from the top
//   jgBox   Nobody in Here  into the trunk, and the trunk creeps up on one of them on bare feet. It waits. Then she comes out feet first
//   jgRally Keep It Going   a ball kicked at one fighter. Every block sends it back, and she sends it back again. The last one is the big one
//   jgHold  Hold This       a plate on a stick put in somebody's hand, then two kicks. Block both and the plate is theirs
//   jgHeads Mind Your Heads across the party on the tops of their heads, in any order, some of them twice
//   jgBounce High Bounce    (from the half) up and down on the rope, then right down to the floor with it, and up out of sight
//   jgTada  Ta-da           a finish with nothing after it. They wait for clapping: they take half as much again
//   jgVol   Volunteer       (from the half) one of the party into the pattern for a round
//   jgUlt   Everything at Once (under JG_ULT of their health, each once): juggler-ult.js
//   jgGather, jgHalf, jgDark: getting things up again; the second half; the lights going out

// fly: seconds from the hand to the fighter. str: how hard. n: the letter in a list
const JG_THING = {
  ball: { name: 'Ball', fly: 0.9, wt: 4, str: 0.62, say: 'comes in a round arc' },
  knife: { name: 'Knife', fly: 0.45, wt: 6, str: 0.95, say: 'comes flat and fast' },
  torch: { name: 'Torch', fly: 1.1, wt: 4, str: 0.6, say: 'turns end over end, and burns' },
  plate: { name: 'Plate', fly: 1.5, wt: 4, str: 0.62, say: 'sails past and comes back from behind' },
  feather: { name: 'Feather', fly: 2.4, wt: 2, str: 0.2, say: 'rocks down slowly and lands last. It takes 2 Focus' },
  iron: { name: 'Cannonball', fly: 1.9, wt: 12, str: 1.7, say: 'goes up out of sight, whistles, and lands hard' },
  chair: { name: 'Chair', fly: 1.0, fly2: 1.35, wt: 4, str: 0.45, say: 'hits twice: a leg, then the seat' },
  brolly: { name: 'Umbrella', fly: 1.3, hang: 0.9, wt: 6, str: 0.95, say: 'opens, hangs there, then drops' },
};
const JG_KINDS = Object.keys(JG_THING), JG_MAX = 7, JG_NEAR = 0.35, JG_GAP = 0.45, JG_LOOSE = 0.05, JG_HALF = 0.6, JG_DARK = 0.25, JG_ULT = [0.4, 0.15];
const JG_FLOW = 0.5, JG_FEW = 1.25, JG_OPEN = 1.5, JG_FROMUP = 1.35;
// what each does thrown back: of the thrower's STR or MAG, whichever is higher. stag: added to the stagger bar
const JG_BACK = { ball: { k: 0.75, stag: 4 }, knife: { k: 0.8, stag: 3, crit: 0.6 }, torch: { k: 0.6, stag: 3, burn: 1 }, plate: { k: 0.6, stag: 10 }, iron: { k: 1.9, stag: 10 }, chair: { k: 0.8, stag: 5 }, brolly: { k: 0.7, stag: 4 } };
const JG_W = { ball: 3, knife: 2, torch: 2, plate: 2, feather: 1.2, iron: 1, chair: 1.4, brolly: 0 };          // (how often each comes out of the trunk; the umbrella from the half)
const jgIs = u => !!u && u.kind === 'juggler', jgOf = F => (F && F.units.find(u => jgIs(u) && !u.down)) || null;
const jgThings = u => (u && u.jgAir ? u.jgAir.filter(o => o.k !== 'hero') : []), jgUpHero = (F, u) => u && u.jgAir && u.jgAir.find(o => o.k === 'hero');
const jgFirst = L => L[0].toUpperCase() + L.slice(1);

// ---------------------------------------------------------------- what is in the air
function jgPick(F, u) {
  const fo = F.jgForce ? F.jgForce.split(',') : null; if (fo) return fo[(u.jgN || 0) % fo.length];
  const m = u.mem, up = jgThings(u), n = k => up.filter(o => o.k === k).length, last = up.length && up[up.length - 1].k;
  if (m.dark && F.rng() < 0.7) return 'torch';
  // (from the half: more of what the party misses most. They think you enjoy it)
  const W = JG_KINDS.map(k => [k, (k === 'brolly' ? (m.half ? 1.6 : 0) : JG_W[k]) * (n(k) >= 2 ? 0 : n(k) ? 0.4 : 1) * (k === last ? 0.4 : 1) * (m.half ? 1 + 0.5 * Math.min(3, (F.jgMiss || {})[k] || 0) : 1)]);
  let r = F.rng() * W.reduce((s, q) => s + q[1], 0); for (const [k, w] of W) { r -= w; if (r < 0) return k; } return 'ball';
}
function jgPut(F, u, k, how, by) { const o = { k, n: u.jgN = (u.jgN || 0) + 1, at: F.t, how }; if (by) o.who = by.id; u.jgAir.push(o); fightEmit(F, 'jgUp', { unit: u, o, how }); return o; }
function jgAdd(F, u, n, how) { const L = []; while (n-- > 0 && jgThings(u).length < JG_MAX) L.push(jgPut(F, u, jgPick(F, u), how)); return L; }
const jgOff = (F, u, o) => { const i = u.jgAir.indexOf(o); if (i >= 0) u.jgAir.splice(i, 1); return i >= 0; };
const jgMul = u => { const n = jgThings(u).length; return u.broken ? 1 : (n >= 5 ? JG_FLOW : n && n <= 2 ? JG_FEW : 1) * (u.jgOpenUp ? JG_OPEN : 1); };
function jgAllFall(F, u, how) { const L = u.jgAir.slice(); u.jgAir = []; for (const o of L) if (o.k === 'hero') jgDown(F, u, o, 'fell'); fightEmit(F, 'jgFall', { unit: u, list: L.filter(o => o.k !== 'hero'), how }); }
function jgDrop(F, u) {          // nothing left up: they are dazed, as if the stagger bar had filled
  if (u.down || u.broken) return; u.broken = true; u.skip = true; u.stag = u.stagMax; u.jgOpenUp = false; if (F.mods.brokeMore) u.skip = 1 + F.mods.brokeMore;
  fightEmit(F, 'jgDrop', { unit: u });
}
function jgDown(F, u, o, how) { const h = F.units.find(q => q.id === o.who && q.side === 'hero'); if (h && h.jgUp) { h.jgUp = null; fightEmit(F, 'jgLanded', { unit: h, how }); } }

// ---------------------------------------------------------------- laying the throws
const jgBlow = (def, L, tgt, o) => Object.assign({ def, i: 0, L, input: 'guard', grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null, tgt }, o);
const jgFlies = (F, k) => { const T = JG_THING[k]; return k === 'chair' ? [T.fly, T.fly2] : [T.fly + (T.hang ? Math.round(F.rng() * T.hang * 20) / 20 : 0)]; };
const jgDef = (k, x = {}) => { const T = JG_THING[k]; return Object.assign({ at: 0, input: 'guard', wt: T.wt, str: T.str, jg: k, big: k === 'iron', keys: [] }, x); };
// L: [{ o: the object, at: when it leaves the hand (seconds from the move's start), tgt }]. Each leaves no sooner than that, 0.2 s apart, and
// later if it would land on top of another. What is always kept is the time each takes to fall
function jgLay(F, a, L, o = {}) {
  const out = (o.with || []).slice(), clear = (t, tgt) => out.every(q => Math.abs(q.L - t) >= (q.tgt === tgt ? JG_NEAR : JG_GAP) - 1e-6); let was = -9;
  for (const e of L) {
    const f = jgFlies(F, e.o.k); let r = Math.max(e.at, was + 0.2); while (!f.every(x => clear(a.t0 + r + x, e.tgt))) r += 0.05;
    was = r; e.r = r; e.o.out = a;
    f.forEach((x, j) => out.push(jgBlow(jgDef(e.o.k, Object.assign({}, o.def, j ? { jg2: true } : {})), a.t0 + r + x, e.tgt, { jgO: e.o, jgR: a.t0 + r, jgFly: x, jgHalf: j, jgLast: j === f.length - 1, jgWay: o.way })));
  }
  return out;
}
function jgSet(F, a, out) {
  out.sort((p, q) => p.L - q.L); out.forEach((b, i) => { b.i = i; b.def.at = b.L - a.t0; }); a.blows = out; a.target = out[0].tgt;
  a.blows.forEach((b, i) => { b.open = Math.max(b.L - Math.max(OPEN_MIN, F.win.good + 0.08), i ? a.blows[i - 1].L + 0.02 : a.t0); });
}
const jgLead = (a, lead, o) => { a.move = Object.assign({}, a.move, o, { lead: lead.slice().sort((p, q) => p[0] - q[0]) }); };
// who each is for: the one they chose first, then whoever, as foeWild (never one who is up in the pattern)
const jgRow = F => { const L = F.living('hero').filter(h => !h.jgUp); return L.length ? L : F.living('hero'); };
function jgWho(F, a, n) { const row = jgRow(F), w = row.includes(a.want) ? a.want : row[0]; return foeWild([w].concat(row.filter(h => h !== w)), n, F.rng); }
const jgNext = (u, n) => jgThings(u).slice(0, n);
function jgBeat(F, a, L) {          // (a rhythm, never the same one twice running)
  const S = a.actor.mem.jgBt || (a.actor.mem.jgBt = {}), n = L.length, w = S[a.id]; let i = F.jgBeat != null ? F.jgBeat % n : Math.floor(F.rng() * (w == null ? n : n - 1)); if (F.jgBeat == null && w != null && i >= w) i++; S[a.id] = i; return L[i];
}
// a flick for each: the hand changes every time. big things take both
const JG_ARM = { ball: 'u', knife: 'f', torch: 'o', plate: 'f', feather: 'u', iron: 'b', chair: 'b', brolly: 'o' };
function jgFlicks(L, pre = 'w') {
  const K = []; L.forEach((e, i) => { const g = i ? e.r - L[i - 1].r : 1, w = Math.min(0.2, Math.max(0.08, g - 0.12)), s = JG_ARM[e.o.k] + (i % 2 ? '2' : '1'); if (i && g < 0.3) K.push([e.r, pre + s + 'b', Math.max(0.05, g * 0.9)]); else K.push([e.r - 0.07, pre + s + 'a', w], [e.r, pre + s + 'b', 0.07, 'in']);          // (right after another: the other arm, with no wind-up of its own)
    if (!L[i + 1] || L[i + 1].r - e.r > 0.36) K.push([e.r + 0.14, pre + s + 'b', 0]); }); return K;
}

// ---------------------------------------------------------------- the moves' timing
const JG_BT = { jgOpen: [[0, 0.6, 1.2], [0, 0.28, 1.35], [0, 1.05, 1.33]], jgTop: [0.5, 0.9, 1.4], jgOver: [[0, 0.55, 1.1], [0, 0.3, 1.2]], jgKnife: [[1, 1.4, 1.8], [1, 1.4, 2.5], [1, 1.9, 2.3]], jgWheel: [[1.1, 1.7, 2.4], [1.1, 2, 2.6]], jgLadder: [1.8, 2.1, 2.5],
  jgBox: [{ T: 3.15, pk: [2.5] }, { T: 3.9, pk: [2.5, 3.2] }, { T: 4.25, pk: [2.5], away: 3.05 }], jgRally: [[1.3, 1.05, 0.85, 1.7], [1.2, 0.85, 1.45, 1.55], [1.0, 1.5, 0.8, 1.6]], jgHold: [[2.05, 2.55], [2.05, 3.1], [2.55, 3.05]], jgHeads: [[0.7, 0.5, 1.05, 0.6], [0.5, 1.05, 0.5, 0.75], [1.05, 0.5, 0.7, 0.5]], jgBounce: [1, 2, 3] };
function jgOpenPlan(F, a) {
  const u = a.actor, up = jgUpHero(F, u), S = jgNext(u, up ? 2 : 3), B = jgBeat(F, a, JG_BT.jgOpen), W = jgWho(F, a, S.length), L = S.map((o, i) => ({ o, at: 0.75 + B[i], tgt: W[i] })), out = jgLay(F, a, L);
  const K = jgFlicks(L);
  if (up) {          // whoever is up there comes down last
    const h = F.units.find(q => q.id === up.who), T = Math.max(...out.map(b => b.L - a.t0), 1.6) + 0.75; up.out = a;
    out.push(jgBlow({ at: 0, input: 'guard', wt: 8, str: 0.8, jg: 'hero', keys: [] }, a.t0 + T, h, { jgO: up, jgR: a.t0 + T - 1, jgFly: 1, jgLast: true })); K.push([T - 0.75, 'wLook', 0.25], [T, 'wLook', 0]);
  }
  jgLead(a, [[0.3, 'wReady', 0.3], [0.5, 'wReady', 0], ...K]); jgSet(F, a, out);
}
function jgTopPlan(F, a) {
  const u = a.actor, S = jgNext(u, jgThings(u).length > 4 && F.living('hero').length > 1 ? 4 : 3), hold = jgBeat(F, a, JG_BT.jgTop), W = jgWho(F, a, S.length), T = 1.15, L = S.map((o, i) => ({ o, at: T + (i < S.length - 1 ? i * 0.45 : (S.length - 2) * 0.45 + hold), tgt: W[i] })), out = jgLay(F, a, L, { way: 'feet' }), K = [];
  L.forEach((e, i) => { const g = i ? e.r - L[i - 1].r : 1, s = i % 2 ? '2' : '1', last = i === L.length - 1; if (last && g > 0.45) K.push([L[i - 1].r + 0.3, 'hHold', 0.18], [e.r - 0.12, 'hHold', 0]); K.push([e.r - 0.08, 'hB' + s, last && g > 0.45 ? 0.04 : Math.min(0.2, g - 0.14)], [e.r, 'hK' + s, 0.08, 'in']); if (g > 0 && (last || L[i + 1].r - e.r > 0.36)) K.push([e.r + 0.12, 'hK' + s, 0]); });
  const e = L[L.length - 1].r; a.jgHs = [0.55, e + 0.62]; jgLead(a, [[0.22, 'hDip', 0.22], [0.36, 'hReach', 0.14], [0.72, 'hUp', 0.3], [0.9, 'hUp', 0], ...K, [e + 0.3, 'hUp', 0.18], [e + 0.58, 'hOff', 0.28], [e + 0.6, 'hOff0', 0.001], [e + 0.8, 'wReady', 0.2]]); jgSet(F, a, out);
}
// over the top: they throw them high, run past the end of the row in a cartwheel, and are under them on the other side
const JG_OVER = { throw: [0.45, 0.68, 0.9], run: 0.98, there: 1.95 };
function jgOverPlan(F, a) {
  const u = a.actor, S = jgNext(u, jgThings(u).length > 3 && F.living('hero').length > 1 ? 3 : 2).filter(o => o.k !== 'plate' || true), B = jgBeat(F, a, JG_BT.jgOver), W = jgWho(F, a, S.length), T = JG_OVER.there + 0.45, L = S.map((o, i) => ({ o, at: T + B[i], tgt: W[i] })), out = jgLay(F, a, L, { way: 'back' });
  a.jgOver = { t: JG_OVER.throw.slice(0, S.length), list: S }; const e = Math.max(L[L.length - 1].r + 0.35, Math.max(...out.map(b => b.L)) - a.t0 - 0.25); a.jgHome = e;
  jgLead(a, [[0.3, 'wb1a', 0.3], ...JG_OVER.throw.slice(0, S.length).map((t, i) => [t, i % 2 ? 'wu2b' : 'wu1b', i ? 0.16 : 0.12, 'in']), [JG_OVER.run + 0.12, 'rA', 0.2], [JG_OVER.there - 0.62, 'rB', 0.1], [JG_OVER.there - 0.45, 'cW0', 0.17], [JG_OVER.there, 'cW1', 0.45, 'lin'], [JG_OVER.there + 0.001, 'cW2', 0.001], [JG_OVER.there + 0.2, 'wReady', 0.2], ...jgFlicks(L)]); jgSet(F, a, out);
}
function jgKnifePlan(F, a) { const B = jgBeat(F, a, JG_BT.jgKnife), s = 1.05, b = a.blows[0], T = B.map(x => x + s); a.jgK = T.map(x => a.t0 + x - JG_THING.knife.fly); b.L = a.t0 + T[2]; b.tgt = a.target; b.jgR = a.jgK[2];
  const K = []; T.forEach((x, i) => { const r = x - JG_THING.knife.fly, g = i ? x - T[i - 1] : 1, p = i % 2 ? 'wf2' : 'wf1'; if (g > 0.7 && i) K.push([r - 0.3, 'kSee', 0.2]); K.push([r - 0.07, p + 'a', Math.min(0.2, g - 0.2)], [r, p + 'b', 0.07, 'in']); });
  jgLead(a, [[0.22, 'kPush0', 0.22], [0.36, 'kPush', 0.12, 'in'], [0.5, 'kPush', 0], [0.78, 'kBow', 0.2], [0.92, 'kBow', 0], ...K, [T[2] - 0.2, 'wf1b', 0]]); jgSet(F, a, a.blows); }
const JG_RIDE = 1.0;          // (up on the wheel and rocking on the spot before it goes)
function jgWheelPlan(F, a) {
  const B = jgBeat(F, a, JG_BT.jgWheel), row = jgRow(F).slice().sort((p, q) => q.x - p.x || p.id - q.id), D = a.blows; D.forEach((b, i) => { b.L = a.t0 + JG_RIDE + B[i] - 0.25; b.tgt = row[i % row.length]; }); a.jgEnd = D[2].L - a.t0 + 1.25;
  jgLead(a, [[0.35, 'uHop', 0.3], [0.5, 'uOn', 0.15], [0.8, 'uOn2', 0.3], [JG_RIDE, 'uLean', 0.2], [a.jgEnd, 'uRide', 0.35], [a.jgEnd + 0.02, 'uRide', 0]]); jgSet(F, a, D);
}
const JG_LAD = { up: 0.7, run: 0.84, top: 1.36, heel: 0.55 };          // (stood on its end; they start up it; they are at the top)
function jgLadderPlan(F, a) {
  const T = jgBeat(F, a, JG_BT.jgLadder) + 0.35, u = a.actor, D = a.blows; D[0].L = a.t0 + T; D[1].L = a.t0 + T + JG_LAD.heel; D.forEach(b => { b.tgt = a.target; });
  const row = jgRow(F).filter(h => h !== a.target), o = jgNext(u, 1)[0], L = o ? [{ o, at: JG_LAD.top + 0.12, tgt: row.length ? row[Math.floor(F.rng() * row.length)] : a.target }] : [], out = jgLay(F, a, L, { with: D, way: 'top' }); a.jgLd = { T, r: L.length ? L[0].r : null };
  const r = L.length ? L[0].r : null, onTop = r != null && r < T - 0.45; a.jgEnd = Math.max(T + JG_LAD.heel, ...out.map(b => b.L - a.t0)) + 0.1;
  jgLead(a, [[0.2, 'lGrab', 0.2], [JG_LAD.up, 'lSet', 0.24, 'out'], [JG_LAD.run, 'lStep', 0.14], [JG_LAD.top, 'lRun', 0.1], [JG_LAD.top + 0.02, 'lTop', 0.02], ...(onTop ? [[r - 0.07, 'lTopA', 0.12], [r, 'lTopB', 0.07, 'in'], [r + 0.14, 'lTopB', 0]] : []), [T - 0.32, 'lTop', 0.12], [T - 0.12, 'lJump', 0.16, 'out'], [T + JG_LAD.heel - 0.16, 'lTuck', 0.24], [T + JG_LAD.heel, 'lHeel', 0.1, 'in'], [T + JG_LAD.heel + 0.14, 'lHeel', 0], [T + JG_LAD.heel + 0.5, 'lLand', 0.24], [T + JG_LAD.heel + 0.501, 'lLand0', 0.001], [T + JG_LAD.heel + 0.66, 'lLand0', 0]]); jgSet(F, a, out);
}
// NOBODY IN HERE: in, along the floor in three goes, stopped dead in between. In front of them it waits: one look out, two looks, or a look and
// then a few steps away again. The rattle just before she comes out is always the same length
const JG_BOX = { hop: 0.14, shut: 0.5, up: 0.36, land: 0.72, pop: 0.07 };
function jgBoxPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, JG_BT.jgBox), T = B.T, b = a.blows[0], g = a.target, row = jgRow(F).filter(h => h !== g), o = jgNext(u, 1)[0]; b.L = a.t0 + T; b.tgt = g;
  a.jgBx = { T, g, go: [[0.85, 1.2, 0, 0.36], [1.45, 1.85, 0.36, 0.74], [2.05, 2.35, 0.74, 1]], away: B.away ? [[B.away, B.away + 0.3, 0, 24], [B.away + 0.72, B.away + 0.86, 24, 0]] : [] };
  const L = o ? [{ o, at: T + JG_BOX.up, tgt: row.length ? row[Math.floor(F.rng() * row.length)] : g }] : [], out = jgLay(F, a, L, { with: [b], way: 'top' }), r = L.length ? L[0].r : T + JG_BOX.up, K = [];
  for (const p of B.pk) K.push([p, 'bxIn', 0], [p + 0.2, 'bxPeek', 0.2], [p + 0.42, 'bxPeek', 0], [p + 0.5, 'bxIn', 0.08]);
  jgLead(a, [[JG_BOX.hop, 'bxHop0', 0.14], [0.28, 'bxHop', 0.12, 'out'], [JG_BOX.shut - 0.002, 'bxDrop', 0.16], [JG_BOX.shut, 'bxOpen', 0.001], [JG_BOX.shut + 0.1, 'bxIn', 0.1], ...K, [T - 0.24, 'bxIn', 0], [T - 0.12, 'bxSq', 0.12], [T - JG_BOX.pop - 0.002, 'bxSq', 0], [T - JG_BOX.pop, 'bxOut', 0.001], [T, 'bxKick', 0.066, 'in'], [T + 0.06, 'bxKick', 0], [T + 0.28, 'bxFl', 0.22, 'lin'], [T + 0.281, 'bxFl0', 0.001], [r - 0.02, 'bxThA', 0.05], [r + 0.03, 'bxThB', 0.05, 'in'], [Math.max(T + JG_BOX.land, r + 0.2), 'skOn', 0.16], [Math.max(T + JG_BOX.land, r + 0.2) + 0.25, 'skUp', 0.2]]); jgSet(F, a, out);
}
// KEEP IT GOING: when she kicks it (t) and when it gets there (L), five times. Back to her takes a bit under half of each wait, and most of the last one
const JG_RL = { t0: 0.95, L0: 1.8, back: 0.46, backLast: 0.7, str: [0.5, 0.6, 0.72, 0.85, 1.45], wt: [6, 7, 8, 9, 13], win: 2.4, stag: 12, how: ['V', 'H', 'S', 'V', 'O'] };
const jgBall = (F, u) => { const L = jgThings(u), o = L.find(q => q.k === 'ball'); if (o || L.length < JG_MAX) return o || jgPut(F, u, 'ball', 'trunk'); L[L.length - 1].k = 'ball'; return L[L.length - 1]; };          // (a ball she's got, or one out of the trunk)
function jgRallyPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, JG_BT.jgRally), D = a.blows[0].def, o = jgBall(F, u), K = [{ t: JG_RL.t0, L: JG_RL.L0 }]; o.out = a;
  B.forEach((g, i) => { const w = K[i].L; K.push({ t: w + g * (i === B.length - 1 ? JG_RL.backLast : JG_RL.back), L: w + g }); }); a.jgRl = { o, K, g: a.target };
  const P = [[0.2, 'rlKn', 0.2, 'out'], [0.36, 'wReady', 0.14], [0.54, 'rlKn', 0.16, 'out'], [0.68, 'wReady', 0.12]];
  K.forEach((k, i) => { const h = JG_RL.how[i]; if (h === 'O') P.push([k.t - 0.62, 'rlO0', 0.3], [k.t - 0.34, 'rlO0', 0], [k.t, 'rlO1', 0.34, 'in'], [k.t + 0.3, 'rlO2', 0.3, 'lin'], [k.t + 0.301, 'rlO3', 0.001], [k.t + 0.44, 'oLand', 0.12, 'in']); else P.push([k.t - 0.1, 'rl' + h + '0', 0.17], [k.t, 'rl' + h + '1', 0.08, 'in'], [k.t + 0.13, 'rl' + h + '1', 0], [k.t + 0.3, 'wReady', 0.17]); });
  jgLead(a, P); jgSet(F, a, K.map((k, i) => jgBlow(Object.assign({}, D, { str: JG_RL.str[i], wt: JG_RL.wt[i], big: i === K.length - 1, jgN: i }), a.t0 + k.L, a.target)));
}
const jgCutLead = (a, s) => { a.move = Object.assign({}, a.move, { lead: a.move.lead.filter(k => k[0] <= s + 0.02) }); };          // (it stopped early: what she would have done next is left out)
// HOLD THIS
function jgHoldPlan(F, a) {
  const B = jgBeat(F, a, JG_BT.jgHold), [T1, T2] = B, D = a.blows; a.jgHd = { T1, T2, g: a.target }; D[0].L = a.t0 + T1; D[1].L = a.t0 + T2; D.forEach(b => { b.tgt = a.target; });
  jgLead(a, [[0.2, 'gvUp', 0.2], [0.34, 'gvRun', 0.12], [0.84, 'gvRun', 0], [1.0, 'gvGive', 0.16], [1.12, 'gvGive', 0], [1.24, 'gvSp0', 0.1], [1.32, 'gvSp', 0.08, 'in'], [1.52, 'gvBack', 0.2], ...(T1 - 0.34 > 1.53 ? [[T1 - 0.34, 'gvBack', 0]] : []), [T1 - 0.1, 'swA', 0.2], [T1, 'swB', 0.1, 'in'], [T1 + 0.1, 'swB', 0], ...(T2 - T1 > 0.8 ? [[T1 + 0.34, 'hkW', 0.24], [T2 - 0.3, 'hkW', 0]] : []), [T2 - 0.12, 'hkA', 0.18], [T2, 'hkB', 0.12, 'in'], [T2 + 0.12, 'hkB', 0]]); jgSet(F, a, D);
}
// MIND YOUR HEADS: a low hop, a middling one or a high one between any two of them. How high she goes is how long she takes
const JG_HD = { run: 0.4, leap: 0.72, L0: 1.3, up: h => (h.kind === 'hero' ? 30 : 41) };          // (up: how high the top of a head is. Ash fights low)
function jgHeadsPlan(F, a) {
  const u = a.actor, n = u.mem.half ? 5 : 4, G = jgBeat(F, a, JG_BT.jgHeads), W = jgWho(F, a, n), D = a.blows[0].def, T = [JG_HD.L0]; for (let i = 1; i < n; i++) T.push(T[i - 1] + G[i - 1]);
  const K = [[0.2, 'mdA', 0.2], [0.3, 'mdA', 0], [JG_HD.run + 0.06, 'rB', 0.16], [JG_HD.leap - 0.08, 'rB', 0], [JG_HD.leap + 0.06, 'mdUp', 0.14, 'out']];
  T.forEach((t, i) => { const g = i < n - 1 ? T[i + 1] - t : 0; K.push([t - 0.09, 'mdDn', 0.12], [t, 'mdSt', 0.08, 'in'], [t + 0.07, 'mdSq', 0.07]); if (g) K.push([t + 0.17, 'mdUp', 0.1, 'out']); if (g > 0.9) K.push([t + 0.26, 'mdTk0', 0.08], [t + g - 0.24, 'mdTk', g - 0.5, 'lin'], [t + g - 0.239, 'mdTk0', 0.001]); });
  jgLead(a, K); jgSet(F, a, T.map((t, i) => jgBlow(Object.assign({}, D, i === n - 1 ? { str: 0.9, wt: 8 } : {}), a.t0 + t, W[i])));
}
// HIGH BOUNCE: one, two or three to get going, each higher. Then she takes the rope down to the floor with her and holds it there: that is always the one
const JG_BN = { l0: 0.42, dur: [0.5, 0.62, 0.74], h: [15, 28, 44], on: 0.12, pull: 0.22, hold: 0.28, air: 1.3, fall: 0.34, top: 290 };
function jgBouncePlan(F, a) {
  const n = jgBeat(F, a, JG_BT.jgBounce), q = [], K = [[0.3, 'bnC', 0.28], [JG_BN.l0 + 0.02, 'bnU', 0.12, 'out']]; let l = JG_BN.l0; for (let i = 0; i < n; i++) { const c = l + JG_BN.dur[i]; q.push({ l, c, h: JG_BN.h[i] }); l = c + JG_BN.on; }
  const c = q[n - 1].c, S = c + JG_BN.pull + JG_BN.hold, T = S + JG_BN.air, b = a.blows[0]; q.forEach((e, i) => { K.push([e.c - 0.02, 'bnL', 0.18]); if (i < n - 1) K.push([e.c + 0.07, 'bnC', 0.07], [e.c + JG_BN.on + 0.05, 'bnU', 0.09, 'out']); });
  a.jgBn = { q, c, S, T, g: a.target }; b.L = a.t0 + T; b.tgt = a.target;
  jgLead(a, [...K, [c + JG_BN.pull, 'bnDeep', 0.2], [S, 'bnDeep', 0], [S + 0.07, 'bnFly', 0.07, 'in'], [T - 0.6, 'bnFly', 0], [T - 0.55, 'bnBomb', 0.05], [T, 'bnBomb', 0]]); jgSet(F, a, a.blows);
}
const jgOne = (x = {}) => [Object.assign({ at: 1.5, input: 'guard', wt: 4, str: 0.6, jg: 'ball', keys: [] }, x)];

// (spread: the engine turns to each hit's own fighter as it comes. Without it, everything after the first landed on the first one's fighter)
Object.assign(MOVES, {
  jgOpen: { name: 'Opening Number', who: 'juggler', ranged: true, spread: 'row', aimEach: true, delay: 1, prep: jgOpenPlan, jgThrow: true, lead: [], blows: jgOne(), tail: [[0.35, 'wReady', 0.3], [0.75, 'idle', 0.35]], end: 0.8 },
  jgTop: { name: 'Off the Top', who: 'juggler', ranged: true, spread: 'row', aimEach: true, delay: 1.05, prep: jgTopPlan, jgThrow: true, lead: [], blows: jgOne(), tail: [[0.4, 'idle', 0.35]], end: 0.5 },
  jgOver: { name: 'Catch This', who: 'juggler', ranged: true, spread: 'row', aimEach: true, delay: 1.1, prep: jgOverPlan, jgThrow: true, lead: [], blows: jgOne(), tail: [[0.2, 'wReady', 0.2], [0.4, 'oCr', 0.2], [0.62, 'oUp', 0.16, 'out'], [1.02, 'oUp2', 0.4, 'lin'], [1.021, 'oUp3', 0.001], [1.2, 'oLand', 0.12, 'in'], [1.55, 'idle', 0.32]], end: 1.6 },
  jgKnife: { name: 'Knife Act', who: 'juggler', ranged: true, delay: 1, prep: jgKnifePlan, lead: [], blows: jgOne({ at: 2.85, wt: 8, str: 1.35, jg: 'knives' }), tail: [[0.3, 'kDone', 0.3], [0.7, 'kDone', 0], [1.05, 'idle', 0.35]], end: 1.1 },
  jgWheel: { name: 'One Wheel', who: 'juggler', ranged: true, spread: 'row', aimEach: true, delay: 1.15, prep: jgWheelPlan, lead: [], blows: [[1.95, 0.95, 7], [2.55, 0.7, 5], [3.2, 0.7, 5]].map(([at, str, wt]) => ({ at, input: 'guard', wt, str, jg: 'wheel', keys: [] })), tail: [[1.27, 'uRide', 0], [1.5, 'uOff', 0.2], [1.85, 'idle', 0.35]], end: 1.9 },
  jgLadder: { name: 'Ladder', who: 'juggler', ranged: true, spread: 'row', aimEach: true, delay: 1.15, prep: jgLadderPlan, jgThrow: true, lead: [], blows: [{ at: 2.15, input: 'guard', wt: 11, str: 1.45, big: true, jg: 'ladder', keys: [] }, { at: 2.7, input: 'guard', wt: 5, str: 0.7, jg: 'heel', keys: [] }], tail: [[0.75, 'lLand0', 0], [0.95, 'oUp', 0.18, 'out'], [1.35, 'bUp2', 0.4, 'lin'], [1.351, 'bUp3', 0.001], [1.5, 'oLand', 0.12, 'in'], [1.85, 'idle', 0.32]], end: 1.9 },
  jgBox: { name: 'Nobody in Here', who: 'juggler', ranged: true, spread: 'row', aimEach: true, delay: 1.15, prep: jgBoxPlan, jgThrow: true, lead: [], blows: jgOne({ at: 3.15, wt: 12, str: 1.5, big: true, jg: 'box' }), tail: [[0.3, 'skUp', 0], [0.46, 'skPush', 0.16], [0.6, 'skUp', 0.14], [1.1, 'skUp', 0], [1.2, 'oUp', 0.1, 'out'], [1.45, 'oLand', 0.14, 'in'], [1.8, 'idle', 0.32]], end: 1.85 },
  jgRally: { name: 'Keep It Going', who: 'juggler', ranged: true, delay: 1.1, prep: jgRallyPlan, noCounter: true, lead: [], blows: jgOne({ at: 1.8, wt: 6, str: 0.5, jg: 'rally' }), tail: [[0.7, 'wReady', 0.3], [1.1, 'idle', 0.35]], end: 1.2 },
  jgHold: { name: 'Hold This', who: 'juggler', ranged: true, delay: 1.05, prep: jgHoldPlan, lead: [], blows: [{ at: 2.05, input: 'guard', wt: 6, str: 0.85, jg: 'sweep', keys: [] }, { at: 2.55, input: 'guard', wt: 8, str: 1, jg: 'hkick', keys: [] }], tail: [[0.22, 'oCr', 0.12], [0.34, 'oUp', 0.12, 'out'], [0.76, 'bUp2', 0.42, 'lin'], [0.761, 'bUp3', 0.001], [0.9, 'oLand', 0.12, 'in'], [1.25, 'idle', 0.32]], end: 1.3 },
  jgHeads: { name: 'Mind Your Heads', who: 'juggler', ranged: true, spread: 'row', delay: 1.1, prep: jgHeadsPlan, lead: [], blows: jgOne({ at: 1.3, wt: 5, str: 0.62, jg: 'heads' }), tail: [[0.08, 'mdSq', 0], [0.2, 'oUp', 0.12, 'out'], [0.66, 'oUp2', 0.46, 'lin'], [0.661, 'oUp3', 0.001], [0.82, 'oLand', 0.12, 'in'], [1.15, 'idle', 0.32]], end: 1.2 },
  jgBounce: { name: 'High Bounce', who: 'juggler', ranged: true, delay: 1.15, prep: jgBouncePlan, lead: [], blows: jgOne({ at: 2.7, wt: 14, str: 1.7, big: true, jg: 'bounce' }), tail: [[0.08, 'bnBomb', 0], [0.2, 'oUp', 0.12, 'out'], [0.68, 'bUp2', 0.48, 'lin'], [0.681, 'bUp3', 0.001], [0.84, 'bnC', 0.12, 'in'], [1.2, 'idle', 0.34]], end: 1.25 },
  jgTada: { name: 'Ta-da', who: 'juggler', hint: 'She waits for clapping. She takes 50% more', ranged: true, bare: true, blows: [], delay: 0.9, lead: [[0.3, 'tSpin0', 0.3], [0.62, 'tSpin1', 0.32, 'lin'], [0.621, 'tSpin2', 0.001], [0.75, 'tDa', 0.13, 'in'], [1.9, 'tDa', 0]], tail: [], end: 1.9 },
  jgGather: { name: 'Get Them Up', who: 'juggler', hint: 'She throws more objects up instead of attacking', ranged: true, bare: true, blows: [], delay: 0.9, lead: [[0.3, 'gLook', 0.28], [0.55, 'gRun', 0.2], [0.85, 'gKick0', 0.2], [0.95, 'gKick', 0.09, 'in'], [1.15, 'gKick0', 0.16], [1.25, 'gKick', 0.09, 'in'], [1.45, 'gKick0', 0.16], [1.55, 'gKick', 0.09, 'in'], [1.75, 'gKick', 0], [2.1, 'idle', 0.35]], tail: [], end: 2.15 },
  jgHalf: { name: 'The Second Half', who: 'juggler', hint: 'She throws up everything she has. Two more objects every turn from now on', ranged: true, bare: true, blows: [], delay: 0.6, lead: [[0.4, 'xFinger', 0.35], [1.1, 'xFinger', 0], [1.4, 'gKick0', 0.25], [1.52, 'gKick', 0.1, 'in'], [1.75, 'gKick', 0], [2.35, 'oCr', 0.3], [2.5, 'oUp', 0.12, 'out'], [2.95, 'oUp2', 0.45, 'lin'], [2.951, 'oUp3', 0.001], [3.1, 'oLand', 0.12, 'in'], [3.45, 'uLookUp', 0.3], [3.6, 'uLookUp', 0], [3.9, 'idle', 0.3], [5.4, 'idle', 0], [5.75, 'xDown', 0.35], [6.6, 'xDown', 0], [7, 'idle', 0.4]], tail: [], end: 7.1 },
  jgDark: { name: 'Lights Out', who: 'juggler', hint: 'All you can see is what she throws', ranged: true, bare: true, blows: [], delay: 0.6, lead: [[0.4, 'xFinger', 0.35], [1.0, 'xFinger', 0], [1.3, 'xClap0', 0.26], [1.42, 'xClap', 0.1, 'in'], [2.9, 'xClap', 0], [3.3, 'idle', 0.4]], tail: [], end: 3.4 },
  jgVol: { name: 'Volunteer', who: 'juggler', hint: 'She throws a fighter up with the objects', ranged: true, bare: true, blows: [], delay: 1, lead: [[0.35, 'vPoint', 0.3], [1.0, 'vPoint', 0], [1.2, 'rA', 0.16], [1.75, 'vHold', 0.2], [2.3, 'vLook', 0.3], [2.6, 'vHold', 0.2], [2.78, 'vThrow0', 0.16], [2.88, 'vThrow', 0.09, 'in'], [3.2, 'vThrow', 0], [3.6, 'idle', 0.4]], tail: [], end: 3.7 },
  jgUlt: { name: 'Everything at Once', who: 'juggler', ult: true, ranged: true, spread: 'row', delay: 1.3, jgThrow: true, noCounter: true, lead: [], blows: jgOne(), tail: [], end: 2.4 },          // (all of it is in juggler-ult.js)
});

// ---------------------------------------------------------------- their mind
const JG_BODY = ['jgHold', 'jgHeads', 'jgBox'];          // (what she does with her own hands and feet, whatever is in the air)
const JG_PLAIN = ['jgOpen', 'jgTop', 'jgOver', 'jgKnife', 'jgWheel', 'jgLadder', 'jgBox', 'jgRally', 'jgHold', 'jgHeads'];
function jgAi(F, u) {
  const m = u.mem, n = jgThings(u).length, k = u.hp / u.hpMax, H = F.living('hero'), out = id => { m.prev = m.last; m.last = id; m.n = (m.n || 0) + 1; (m.seen = m.seen || {})[id] = true; return id; };
  if (F.jgTry) return out(F.jgTry);
  if (jgUpHero(F, u)) return out('jgOpen');
  if (!m.half && k <= JG_HALF) { m.half = m.n || 1; return out('jgHalf'); }
  if (!m.dark && k <= JG_DARK) { m.dark = m.n || 1; return out('jgDark'); }
  for (let i = 0; i < 2; i++) if (k <= JG_ULT[i] && !(m['ult' + i])) { m.ult0 = m['ult' + i] = true; return out('jgUlt'); }
  const S = m.seen || (m.seen = {}); if (n < 2 || n === 2 && (m.lowT != null && m.n - m.lowT < 2 || !m.first || F.rng() < 0.5)) return out('jgGather');
  if (n === 2) { const L = JG_BODY.filter(id => id !== m.last && id !== m.prev), N = L.filter(id => !S[id]), P = N.length ? N : L; m.lowT = m.n; return out(P[Math.floor(F.rng() * P.length)]); }          // (with two left up there she sometimes comes herself, and gets more up the turn after)
  if (!m.first) { m.first = true; return out('jgOpen'); }
  if (m.quiet && m.n - (m.tadaN || -9) > 3 && F.rng() < 0.6) { m.quiet = false; m.tadaN = m.n; return out('jgTada'); }
  if (m.half && H.length > 1 && m.n - (m.volN || -9) > 3 && F.rng() < 0.4) { m.volN = m.n; return out('jgVol'); }
  if (m.half && !m.bounced) { m.bounced = true; return out('jgBounce'); }          // (straight after the rope goes up: this is what it's for)
  // (the ones that throw what is up come round more often the more there is, and one that hasn't been seen yet before one that has. The ball has to be up there for her to kick it)
  const ball = jgThings(u).some(o => o.k === 'ball'), W = JG_PLAIN.concat(m.half ? 'jgBounce' : []).map(id => [id, (id === 'jgRally' && !ball ? 0 : 1) * (MOVES[id].jgThrow ? 1 + 0.2 * Math.max(0, n - 3) : 0.85) * (id === m.last ? 0 : id === m.prev ? 0.35 : 1) * (S[id] ? 1 : 3)]);
  let r = F.rng() * W.reduce((s, q) => s + q[1], 0); for (const [id, w] of W) { r -= w; if (r < 0) return out(id); } return out('jgOpen');
}

KITS.juggler = { pickY: 40, topBar: true, name: 'The Juggler', art: 'juggler', bossy: true, hp: 52000, stats: { str: 185, mag: 60, def: 26, res: 26, spd: 40, eva: 4 }, stagger: 130, weak: [], resist: [], immune: ['sleep', 'frozen', 'confused', 'doom'],
  moves: JG_PLAIN.concat('jgBounce', 'jgTada', 'jgGather', 'jgHalf', 'jgDark', 'jgVol', 'jgUlt'), ai: jgAi,
  onLand(F, a, b, r) {
    const u = a.actor, t = a.target, o = b.jgO, k = b.def.jg, clean = r.g === 'clean' && b.key === 'act', dodged = b.key === 'dodge' && r.inTime, hit = !r.inTime && !b.sidestep; if (r.inTime) a.jgSafe = (a.jgSafe || 0) + 1;
    if (clean) jgSeat(F, u, 1);
    if (k === 'rally') {          // (blocked, however well, it goes back to her. Let through or stepped out of, that is the end of it)
      const R = a.jgRl, back = b.key === 'act' && r.inTime, end = back && b.i === a.blows.length - 1; if (!back) { a.blows = a.blows.slice(0, b.i + 1); jgCutLead(a, F.t - a.t0); } if (end) { jgOff(F, u, R.o); a.jgWin = F.t + 0.42; jgSeat(F, u, 2); }
      fightEmit(F, 'jgRal', { unit: t, i: b.i, how: end ? 'won' : back ? 'back' : dodged ? 'by' : 'hit', o: R.o }); return;
    }
    if (k === 'sweep' || k === 'hkick') {          // (the plate stays up as long as they block. Kicked, it comes down on their head)
      const H = a.jgHd; if (H.lost == null && !(b.key === 'act' && r.inTime)) { H.lost = F.t; let d = 0; if (hit && !t.down) { d = Math.min(t.hp - 1, fightDamage(u, t, { str: 0.4 }, null, 1, F.K)); if (d > 0) { fightHurt(F, t, d); F.stats.taken += d; } fightAfflict(F, t, 'vuln', { n: 2, by: u }); } fightEmit(F, 'jgSmash', { unit: t, dmg: d }); }
      if (H.lost == null && k === 'hkick') { const q = { k: 'plate', n: u.jgN = (u.jgN || 0) + 1 }; jgCatch(F, u, t, q); fightEmit(F, 'jgKept', { unit: t, o: q }); } return;
    }
    if (k === 'heads') { if (t.down) { a.blows = a.blows.filter(q => q.i <= b.i || q.tgt !== t); a.blows.forEach((q, i) => { q.i = i; }); } return; }          // (nobody left standing there to land on: she goes on to the next)
    if (k === 'hero') {          // (the one who was thrown up comes down)
      jgOff(F, u, o); jgDown(F, u, o, 'down'); t.jgUp = null; let took = null;
      if (clean) { const q = jgThings(u).find(x => !x.out || x.out === a); if (q) { jgOff(F, u, q); jgCatch(F, u, t, q); took = q; } }
      else if (hit && a.id !== 'jgUlt') { const L = F.living('hero').filter(h => h !== t), h = L.length ? L[Math.floor(F.rng() * L.length)] : null; if (h) { const d = Math.min(h.hp - 1, Math.round(b.dmg * 0.6)); if (d > 0) { fightHurt(F, h, d); F.stats.taken += d; fightEmit(F, 'jgOnto', { unit: h, dmg: d }); } } }
      fightEmit(F, 'jgLanded', { unit: t, how: clean ? 'clean' : hit ? 'hit' : 'knee', took }); return;
    }
    if (!o || !JG_THING[k]) return;
    if (hit) { (F.jgMiss = F.jgMiss || {})[k] = (F.jgMiss[k] || 0) + 1;
      if (!t.down) { if (k === 'torch') fightAfflict(F, t, 'burn', { n: 2, by: u }); if (k === 'plate') fightAfflict(F, t, 'vuln', { n: 2, by: u }); if (k === 'feather') { const n = Math.min(2, Math.floor(t.focus || 0)); if (n > 0) { t.focus -= n; fightEmit(F, 'jgTook', { unit: t, n }); } } } }
    if (!b.jgLast) return;
    if (clean && jgOff(F, u, o)) { jgCatch(F, u, t, o); b.jgHow = 'caught'; } else b.jgHow = clean ? 'gone' : dodged ? 'floor' : hit ? 'hit' : 'off';
    fightEmit(F, 'jgLand', { unit: t, by: u, o, how: b.jgHow, b });
  } };
// caught: it stays in their hand until their next turn. Two hands: a third is put down
function jgCatch(F, u, h, o) {
  const L = h.jgHeld = h.jgHeld || []; o.out = null; F.stats.jgCaught = (F.stats.jgCaught || 0) + 1;
  if (o.k === 'feather') { const f0 = h.focus; fightGain(h, 2); fightEmit(F, 'jgGave', { unit: h, o, n: h.focus - f0 }); return; }
  if (o.k === 'chair') { const n = Math.min(h.hpMax - h.hp, Math.ceil(h.hpMax * 0.08)); if (n > 0) { h.hp += n; fightEmit(F, 'heal', { unit: h, heal: n }); } }
  if (o.k === 'brolly' && !h.ward) { const n = Math.ceil(h.hpMax * 0.14); h.ward = { n, max: n, by: h.id }; }
  if (L.length + (o.k === 'iron' ? 2 : 1) > 2 && L.length) L.shift(); L.push(o);
}
// the empty chairs: somebody comes out and sits down (only for show)
function jgSeat(F, u, n) { const w = F.jgSeats || 0; F.jgSeats = Math.min(12, w + n); if (F.jgSeats > w) fightEmit(F, 'jgSat', { unit: u, n: F.jgSeats }); }

FIGHTS.juggler = { name: 'The Juggler', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'juggler', x: 462, y: FIGHT_Y }] };
for (const k of JG_KINDS) FIGHTS['jg' + jgFirst(k)] = Object.assign({}, FIGHTS.juggler, { jgForce: k, jgTry: 'jgOpen' });          // (test fights: one kind only)
FIGHTS.jg5 = Object.assign({}, FIGHTS.juggler, { jgUp: 6 });
if (typeof withParty === 'function') for (const id of ['juggler', 'jg5']) FIGHTS[id + 'Act'] = withParty(FIGHTS[id], [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);

// ---------------------------------------------------------------- the rule, round the engine
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o), u = F.units.find(jgIs); if (!u) return F; F.jgOn = true; F.jgForce = def.jgForce || ''; F.jgTry = def.jgTry || ''; F.jgSeats = 0; u.jgAir = []; u.jgF = F; u.jgHurt = 0;
    const L = def.jgForce ? null : ['ball', 'knife', 'torch', 'plate']; if (L) { L.splice(1 + Math.floor(F.rng() * 3), 1); for (const k of L) u.jgAir.push({ k, n: u.jgN = (u.jgN || 0) + 1, at: -9, how: 'start' }); } else for (let i = 0; i < 3; i++) u.jgAir.push({ k: jgPick(F, u), n: u.jgN = (u.jgN || 0) + 1, at: -9, how: 'start' });
    if (def.jgUp) while (u.jgAir.length < def.jgUp) u.jgAir.push({ k: jgPick(F, u), n: u.jgN = (u.jgN || 0) + 1, at: -9, how: 'start' }); return F;
  };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    let k = mul == null ? 1 : mul; if (jgIs(to) && to.jgAir) k *= jgMul(to); if (from.jgUp && from.side === 'hero' && to.side === 'enemy') k *= JG_FROMUP;
    return fd0(from, to, d, m, mul == null && k === 1 ? mul : k, K);
  };
  // every so much of their health shakes one loose: the last in the row
  const fh0 = fightHurt;
  // (2026-12-24) burn, poison or petals at the start of her turn can knock the last thing out of the air as well: that dazes her too
  const tf0 = fightTurnFx; fightTurnFx = function (F) {
    const u = F.jgOn && F.units.find(jgIs), n = u ? jgThings(u).length : 0, r = tf0(F);
    if (n && !F.over && !u.down && !u.broken && !jgThings(u).length) { if (u.jgAir.length) { const o = u.jgAir[0]; u.jgAir = []; jgDown(F, u, o, 'fell'); } jgDrop(F, u); } return r;
  };
  fightHurt = function (F, u, dmg) {
    const was = u.hp, r = fh0(F, u, dmg); if (!F.jgOn || !jgIs(u) || u.down || u.broken) return r;
    u.jgHurt += Math.max(0, was - u.hp); const lim = u.hpMax * JG_LOOSE;
    while (u.jgHurt >= lim) { u.jgHurt -= lim; const L = jgThings(u).filter(o => !o.out), o = L[L.length - 1]; if (o) { jgOff(F, u, o); fightEmit(F, 'jgLoose', { unit: u, o }); } }
    return r;
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, id, target) {
    if (jgIs(actor)) {
      actor.jgOpenUp = false; const m = actor.mem; if (id === 'jgHalf') m.half = m.half || m.n || 1; if (id === 'jgDark') m.dark = m.dark || m.n || 1;          // (however it was started)
      if (!['jgGather', 'jgHalf', 'jgDark', 'jgTada', 'jgVol'].includes(id)) { if (id === 'jgUlt') jgAdd(F, actor, Math.max(0, 4 - jgThings(actor).length), 'trunk'); else if (actor.jgAir.length || m.half) jgAdd(F, actor, m.half ? 2 : 1, 'trunk'); if (!jgThings(actor).length) jgAdd(F, actor, 2, 'trunk'); }
      if (F.living('hero').every(h => h.jgUp)) { const o = jgUpHero(F, actor); if (o) { jgOff(F, actor, o); jgDown(F, actor, o, 'down'); } if (id === 'jgOpen' && !jgThings(actor).length) jgAdd(F, actor, 2, 'trunk'); }
      if (target && target.jgUp) { const L = jgRow(F); target = L[Math.floor(F.aimRng() * L.length)] || target; }
      if (id === 'jgVol') { const L = F.living('hero').filter(h => h.id !== m.volWho), P = L.length ? L : F.living('hero'); target = P[Math.floor(F.rng() * P.length)]; m.volWho = target.id; }
    }
    return fs0.call(this, F, actor, id, target);
  };
  // the bare moves' own moments, and what a fighter is holding thrown back
  const up0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.act; if (!a || !F.jgOn) return up0(F);
    if (jgIs(a.actor)) {
      const u = a.actor, s = F.t - a.t0, once = (k, at) => { const S = a.jgDid = a.jgDid || {}; if (S[k] || s < at) return false; return (S[k] = true); };
      if (a.jgWin && F.t >= a.jgWin) { a.jgWin = 0; if (!u.down) { if (!u.broken) u.stag = Math.min(u.stagMax - 1, u.stag + JG_RL.stag); jgBack(F, a.target, u, { k: 'ball', n: a.jgRl.o.n }, JG_RL.win); } }          // (the last one came back past her)
      if (a.id === 'jgGather') [0.95, 1.25, 1.55].forEach((x, i) => { if (once('g' + i, x)) jgAdd(F, u, 1, 'trunk'); });
      if (a.id === 'jgTada' && once('t', 0.75)) u.jgOpenUp = true;
      if (a.id === 'jgHalf') { if (once('h', 1.55)) { u.jgAir = []; fightEmit(F, 'jgAway', { unit: u }); } [3.7, 4, 4.3, 4.6, 4.9].forEach((x, i) => { if (once('d' + i, x)) jgAdd(F, u, 1, 'sky'); }); }
      if (a.id === 'jgDark' && once('k', 1.45)) { for (const o of u.jgAir) if (o.k !== 'hero' && F.rng() < 0.75) o.k = 'torch'; fightEmit(F, 'jgNight', { unit: u }); while (jgThings(u).length < 5) jgPut(F, u, 'torch', 'trunk'); }
      if (a.id === 'jgVol' && once('v', 2.88)) { const h = a.target; if (h && !h.down) { h.jgUp = { t: F.t, n: u.jgN + 1 }; jgPut(F, u, 'hero', 'vol', h); } }
    } else if (a.actor.side === 'hero') {
      const h = a.actor, u = jgOf(F);
      if (!a.jgSet && a.done && h.jgHeld && h.jgHeld.length && u && !h.down) {
        a.jgSet = true; const T = F.t + (a.move.ranged || !(a.move.blows || []).length ? 0.3 : 0.42); a.jgB = h.jgHeld.map((o, i) => ({ o, at: T + i * 0.24, hit: T + 0.24 + i * 0.24 })); h.jgHeld = []; a.endT = Math.max(a.endT, a.jgB[a.jgB.length - 1].hit + 0.45); fightEmit(F, 'jgThrown', { unit: h, to: u, list: a.jgB });
      }
      if (a.jgB) for (const q of a.jgB) if (!q.done && F.t >= q.hit) { q.done = true; if (u && !u.down) jgBack(F, h, u, q.o); }
    }
    return up0(F);
  };
  const en0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, w = a.actor; en0(F); if (!F.jgOn) return; const u = F.units.find(jgIs); if (!u || u.down) return;
    if (w === u) {
      // what was thrown and not caught is back up, at the end of the row
      const out = u.jgAir.filter(o => o.out); for (const o of out) o.out = null; if (out.length) u.jgAir = u.jgAir.filter(o => !out.includes(o)).concat(out);
      const n = a.blows.filter(b => !b.def.beat).length; u.mem.quiet = n > 0 && (a.jgSafe || 0) >= n;
      if (a.id === 'jgUlt') jgFinale(F, u);
    }
    if (!F.over && !u.broken && !jgThings(u).length && a.id !== 'jgHalf') { if (u.jgAir.length) { const o = u.jgAir[0]; u.jgAir = []; jgDown(F, u, o, 'fell'); } jgDrop(F, u); }
  };
  const em0 = fightEmit;
  fightEmit = function (F, type, data) {
    if (F.jgOn && type === 'swap' && data.out && data.inn) { data.inn.jgHeld = data.out.jgHeld || []; data.out.jgHeld = []; }
    const r = em0(F, type, data); if (!F.jgOn) return r;
    if (type === 'land' && data && jgIs(data.broke)) jgAllFall(F, data.broke, 'broke');
    if (type === 'land' && data && data.act.actor.side === 'hero' && data.grade === 'clean' && data.blow.i === data.act.blows.length - 1) { const u = jgOf(F); if (u && data.act.blows.every(b => b.grade === 'clean' || b.input === 'auto')) jgSeat(F, u, 1); }
    if (type === 'recover' && jgIs(data.unit)) { data.unit.jgHurt = 0; jgAdd(F, data.unit, 3, 'trunk'); }
    return r;
  };
  const sw0 = fightSwap; fightSwap = function (F, out, inn) { if (out && out.jgUp) return false; return sw0(F, out, inn); };
}
// one of them flying back at the Juggler
function jgBack(F, h, u, o, k = 1) {
  const B = JG_BACK[o.k]; if (!B) return 0; const mag = h.st.mag > h.st.str, crit = !!B.crit && F.rng() < B.crit, d = { [mag ? 'mag' : 'str']: B.k * k };
  const r = sigHit(F, u, fightDamage(h, u, d, null, crit ? 1.6 : 1, F.K)); if (!u.down && B.burn) fightAfflict(F, u, 'burn', { n: B.burn, by: h });
  let broke = false; if (!u.down && !u.broken && u.stagMax) { u.stag = Math.min(u.stagMax, u.stag + B.stag * k); if (u.stag >= u.stagMax) { broke = true; u.broken = true; u.skip = 1 + (F.mods.brokeMore || 0); jgAllFall(F, u, 'broke'); } }
  fightEmit(F, 'jgBack', { unit: u, by: h, o, dmg: r.dmg, crit, broke }); return r.dmg;
}
// the end of Everything at Once: everyone who is holding something throws it together
function jgFinale(F, u) {
  const L = []; for (const h of F.living('hero')) { for (const o of h.jgHeld || []) L.push([h, o]); h.jgHeld = []; } if (!L.length) return;
  fightEmit(F, 'jgVolley', { unit: u, list: L.map(([h, o]) => ({ h, o })) }); for (const [h, o] of L) if (!u.down) jgBack(F, h, u, o, 1.25);
  if (new Set(L.map(q => q[0].id)).size >= Math.min(3, F.living('hero').length) && !u.down && !u.broken) { jgAllFall(F, u, 'volley'); }
  if (u.down && !F.over && !F.living('enemy').length) { F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); }
}

// ---------------------------------------------------------------- what the icons and notes say
if (typeof clbStatuses === 'function') {
  const s0 = clbStatuses; clbStatuses = function (F, u, add) {
    s0(F, u, add); if (!F.jgOn || u.down) return;
    if (jgIs(u)) { const n = jgThings(u).length; if (u.jgOpenUp) add('jgTada'); if (!u.broken && n) add(n >= 5 ? 'jgFlow' : n <= 2 ? 'jgFew' : 'jgSome', n); }
  };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'jgSome', name: 'In the Air', icon: 'jgSome', short: 'Objects over her head. They are the next attack, in this order. Block one CLEAN to catch it.', full: 'The objects in the air are the next attack, in the order shown. Each kind always falls the same way and takes the same time. Block one CLEAN and that fighter catches it, then throws it back on their next turn. Hits on the Juggler shake objects loose. With none left in the air, the Juggler is dazed.' },
  { id: 'jgFlow', name: 'In the Flow', icon: 'jgFlow', short: 'Five or more objects in the air. She takes half damage.', full: 'With five or more objects in the air the Juggler takes half damage. Catch some with CLEAN blocks, or keep hitting to shake them loose.' },
  { id: 'jgFew', name: 'Nervous', icon: 'jgFew', short: 'Only one or two objects in the air. She takes 25% more damage.', full: 'With one or two objects in the air the Juggler takes 25% more damage and has to spend a turn getting more up. Get rid of the last ones and she is dazed.' },
  { id: 'jgTada', name: 'Waiting for Applause', icon: 'jgTada', short: 'Takes 50% more damage until her next turn.', full: 'The Juggler is waiting for clapping and takes 50% more damage until her next turn.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
// (the table these go in is js/main.js's, which the game loads after the enemies and the film page before them)
const jgIcons = () => Object.assign(STATUS_ART, {
  jgSome: { pal: { r: '#f45c70', w: '#fbf2e4', g: '#f0c048' }, rows: ['...r...', '..rrr..', '...r...', '.w...g.', 'www.ggg', '.w...g.', '.......'] },
  jgFlow: { pal: { r: '#f45c70', w: '#fbf2e4', g: '#f0c048' }, rows: ['..r.g..', '.rrggg.', '..r.g..', 'w.....r', 'ww...rr', 'w.....r', '..g.w..'] },
  jgFew: { pal: { r: '#f45c70', b: '#8ab8ff' }, rows: ['..rrr..', '.rrrrr.', '.rrrrr.', '..rrr..', 'b.....b', '.b...b.', 'b.....b'] },
  jgTada: { pal: { r: '#f45c70', g: '#f0c048' }, rows: ['g..r..g', '.g.r.g.', '..ggg..', 'rrgggrr', '..ggg..', '.g.r.g.', 'g..r..g'] },
});
if (typeof STATUS_ART !== 'undefined') jgIcons(); else if (typeof addEventListener === 'function') addEventListener('load', jgIcons);
