'use strict';
// THE GOLEM, AWAKE (docs/plan/87-arena-stone-fire-sky.md 1.1, the first fight of Stone): moves, rule and mind (data and engine only). Its stones and its quarry: js/fields-arena-quarry.js. Body: ar-golem.js, effects: ar-golem-fx.js, tells and sounds: ar-golem-hooks.js. Names start with gmA.
//
// It's the Sparring Golem, the first thing anybody fights in this game, and it's opened its eye.
//
// THE RULE: IT SHOWS YOU FIRST. The first time it uses an attack, it does it to one of the half-cut blocks beside you, at exactly the speed it'll have. Then it turns round and does it to you.
//  - block a whole attack clean, and the stone that hit you cracks and drops off it (u.gmAOff). With three gone it has to lean on the wall and pull new ones out, and it's open;
//  - at half (NO MORE LESSONS) whatever it hasn't shown yet gets done to the blocks that are left. From there on it does two different attacks a turn, and the second one starts as the last hit of the first one lands.
//
//   gmAPunch  Haymaker      the fist leaves the wrist, crosses the pit on a rope of light, and gets pulled back. As long as the punch in the tutorial
//   gmAOver   Overhead      an arm four stones long, and each stone lands after the one before
//   gmAEye    The Eye       a beam at one of you, then the next, then the next
//   gmASlide  Landslide     it falls apart, rolls through each of you, puts itself together on the step behind you, and swings
//   gmAPound  Ground Pound  both fists into the floor, and up again under one of you, twice
//   gmARune   Rune Blast    out of the hole in its chest. Weakened if it gets through
//   gmATwo                  (second half) two of those, one into the other
//   gmAHalf, gmAUlt         showing the rest of them, and THE FIRST LESSON
//
// a.sf.gm says what the pictures need to know: parts [{ id, t0, T, who, demo, bk, E, off }], one after the other or one into the other. bk: which block it's for. off: what the waits before each hit are
const GMA_BLK = [[336, 252], [272, 352], [340, 326], [168, 216], [164, 344], [392, 348]], GMA_REST = 0.72, GMA_NEED = 3;
const GMA_ATK = {
  gmAPunch: { k: 'punch', T: [1.7], str: [1.42], wt: [12], big: 1, E: [[0], [0.35], [0.7]], take: ['fin', 'fon', 'upn', 'shn', 'hu1'] },
  gmAOver: { k: 'over', T: [1.3, 1.8, 2.3, 3.1], str: [1.04, 1.04, 1.04, 1.3], wt: [6, 6, 7, 10], big: 0, E: [[0, 0, 0, 0], [0, 0, 0.35, 0], [0, 0.35, 0, 0]], take: ['fif', 'fof', 'upf', 'shf', 'hu2'] },
  gmAEye: { k: 'eye', T: [1.6, 2.4, 3.2], str: [1.17, 1.17, 1.17], wt: [6, 6, 6], mag: 1, big: 0, any: 1, E: [[0, 0, 0], [0, 0.35, 0], [0, 0, 0.4]], take: ['shn', 'shf', 'hu1', 'hu2', 'upn'] },
  gmASlide: { k: 'slide', T: [1.2, 1.7, 2.3, 3.4], str: [1.04, 1.04, 1.04, 1.29], wt: [8, 8, 8, 10], big: 0, E: [[0, 0, 0, 0], [0, 0.35, 0, 0], [0, 0, 0, 0.4]], take: ['hu1', 'hu2', 'shf', 'shn', 'fif'] },
  gmAPound: { k: 'pound', T: [1.5, 2.2], str: [1.29, 1.29], wt: [9, 9], big: 1, any: 1, E: [[0, 0], [0, 0.35], [0.4, 0]], take: ['fif', 'fin', 'fof', 'fon', 'shf'] },
  gmARune: { k: 'rune', T: [1.9], str: [1.4], wt: [11], mag: 1, big: 1, E: [[0], [0.35], [0.7]], take: ['bel', 'hu2', 'hu1', 'shf', 'shn'], weak: 1 },
}, GMA_SIX = Object.keys(GMA_ATK);
const gmAOf = F => F && F.units.find(u => u.kind === 'arGolem'), gmASeen = u => u.gmASeen || (u.gmASeen = {}), gmABks = u => u.gmABk || (u.gmABk = GMA_BLK.map(() => null)), gmAGone = (u, id) => !!u.gmAOff && u.gmAOff.some(q => q.id === id);
// a party makes an enemy's strength go up, not its magic (withParty). Its light should hit as hard as its stones do
const gmAMag = u => (u.st && u.st.mag ? Math.max(1, u.st.str / u.st.mag) : 1), GMA_LAST = 1.47;
// which of its rhythms: the table's own one the first time, and after that never the same one twice running
function gmABeat(F, u, id) { const B = u.mem.gmABt || (u.mem.gmABt = {}), n = GMA_ATK[id].E.length, w = B[id]; let i = F.jgBeat != null ? F.jgBeat % n : w == null ? 0 : Math.floor(F.rng() * (n - 1)); if (F.jgBeat == null && w != null && i >= w) i++; B[id] = i; return i; }
// the block an attack gets shown on, or -1 when that one's gone. Each has its own, one it can reach without anything crossing you: the landslide goes along the wall behind you, the pound comes up out of the floor, the rest is on its side of you
const GMA_OWN = { gmAPunch: 0, gmAEye: 1, gmARune: 2, gmASlide: 3, gmAPound: 4, gmAOver: 5 }, gmABkFor = (u, id) => (gmABks(u)[GMA_OWN[id]] == null ? GMA_OWN[id] : -1), GMA_LATE = 0.017;
// one of its attacks, laid on the clock from t0 (o.bk: only shown, on that block). o.k: how much weaker. It adds what hits to L
function gmAPart(F, a, id, t0, L, o = {}) {
  const A = GMA_ATK[id], u = a.actor, off = A.E[o.beat ?? gmABeat(F, u, id)], demo = o.bk != null; let w = 0; const T = A.T.map((t, i) => t0 + t + (w += off[i])), p = { id: A.k, move: id, t0, T, off, demo, bk: demo ? o.bk : -1, who: [], n: o.n || 0, end: T[T.length - 1] };
  if (demo) { p.at = { x: GMA_BLK[o.bk][0], y: GMA_BLK[o.bk][1] }; p.who = T.map(() => p.at); se5Due(F, a.t0 + p.end + GMA_LATE, () => { gmABks(u)[o.bk] = F.t; }); return p; }
  const first = o.tgt && !o.tgt.down ? o.tgt : sfkOne(a); let W, H = T.map((_, i) => i);
  if (A.k === 'slide') { const Q = jgWho(F, a, 9).filter((h, i, l) => l.indexOf(h) === i), R = arLine(F).filter(h => !Q.includes(h)), O = Q.concat(R).slice(0, 3); H = O.map((_, i) => i).concat([3]); const X = arLine(F); W = O.concat([X[Math.floor(F.rng() * X.length)]]); if (X.length > 1 && W[W.length - 1] === O[O.length - 1] && T[3] - T[O.length - 1] < 0.6) W[W.length - 1] = O[0]; }
  else W = A.any ? jgWho(F, a, T.length) : T.map(() => first);
  p.T = H.map(i => T[i]); p.H = H; p.who = W; H.forEach((h, i) => { const v = A.str[h] * (o.k || 1) * (A.mag ? gmAMag(u) : 1); L.push(sfkB(a, T[h], W[i], Object.assign({ wt: A.wt[h], big: !!A.big || h === 3, ranged: true, gmP: p.n, gmH: h, gmK: A.k }, A.mag ? { mag: v } : { str: v }, A.weak ? { inflict: { id: 'weak', n: 2 } } : null))); }); return p;
}
function gmASet(F, a, parts, L, o) { sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 0]], home: { at: 0.2, dur: 0.3 }, gm: Object.assign({ parts }, o) })); }
// one attack. The first time: on a block, and then on one of you
function gmAPlan(F, a, id) {
  const u = a.actor, L = [], P = [], S = gmASeen(u); let t0 = 0, beat = null; const bk = S[id] || u.arHalf || u.gmADrill ? -1 : gmABkFor(u, id); S[id] = true;
  if (bk >= 0) { beat = gmABeat(F, u, id); P.push(gmAPart(F, a, id, 0, L, { bk, beat })); t0 = P[0].end + GMA_REST + (id === 'gmASlide' ? 0.42 : 0); } P.push(gmAPart(F, a, id, t0, L, { beat, n: P.length })); gmASet(F, a, P, L);
}
// two different ones. A landslide always comes second: it ends up behind you
function gmATwoPlan(F, a) {
  const u = a.actor, L = [], was = u.mem.gmAW || [], W = GMA_SIX.map(id => [id, (was.includes(id) ? 0.45 : 1) * (id === 'gmASlide' ? 0.8 : 1)]), pick = () => { let r = F.rng() * W.reduce((s, q) => s + q[1], 0); for (const q of W) { r -= q[1]; if (r <= 0) { const id = q[0]; q[1] = 0; return id; } } return W.find(q => q[1] > 0)[0]; };
  let A = u.gmAPair ? u.gmAPair.slice() : [pick(), pick()]; if (A[0] === 'gmASlide') A = [A[1], A[0]]; u.mem.gmAW = A; const p1 = gmAPart(F, a, A[0], 0, L, { k: 0.74 }), row = arLine(F), last = p1.who[p1.who.length - 1], N = row.filter(h => h !== last), p2 = gmAPart(F, a, A[1], p1.end, L, { k: 0.74, n: 1, tgt: N.length ? N[Math.floor(F.rng() * N.length)] : row[0] });
  gmASet(F, a, [p1, p2], L, { two: true }); a.move = Object.assign({}, a.move, { name: MOVES[A[0]].name + ', ' + MOVES[A[1]].name });
}
// THE BIG MOVE. sit: back in its hole · out: the first blocks come out of the wall · feet, knees, chest: when each of those is up · over: it leans in · cock: the first arm goes back · fall: it lets go
const GMA_ULT = { sit: 0.75, shake: 0.55, out: 0.95, feet: 1.7, knees: 2.2, chest: 2.85, over: 3.3, cock: 4.1, T: [5.8, 7.0, 8.1, 9.6, 10.2, 10.7, 12.6], fall: 11.7, up: 13.7, end: 15.9 };
function gmAUltPlan(F, a) {
  const J = GMA_ULT, T = J.T, W = jgWho(F, a, 3), E = jgWho(F, a, 3), str = [1.14, 1.05, 1.17, 0.85, 0.85, 0.85], mk = gmAMag(a.actor), S = W.concat(E), L = S.map((h, i) => sfkB(a, T[i], h, Object.assign({ wt: i < 3 ? 13 : 6, big: i < 3, ranged: true, gmU: i, gmK: 'ult' }, i < 3 ? { str: str[i] } : { mag: str[i] * mk })));
  gmASet(F, a, [], L.concat(rfeAll(F, a, T[6], { wt: 18, str: GMA_LAST, gmZ: true, gmK: 'ult' })), { ult: J, T: T.slice(), who: S, id: 'ult' }); a.actor.gmAN = 0;
}
const GMA_HALF = { white: 0.9, snap: 1.25, go: 1.7 };
function gmAHalfPlan(F, a) {
  const u = a.actor, S = gmASeen(u), B = gmABks(u).map((t, i) => (t == null ? i : -1)).filter(i => i >= 0), N = GMA_SIX.filter(id => !S[id]), P = []; let t = GMA_HALF.go; N.sort((p, q) => (p === 'gmASlide') - (q === 'gmASlide'));          // (the landslide last, for the same reason)
  N.forEach((id, i) => { S[id] = true; const k = gmABkFor(u, id); if (k < 0) return; const p = gmAPart(F, a, id, t, [], { bk: k, n: i }); P.push(p); t = p.end; }); B.filter(k => !P.some(p => p.bk === k)).forEach(i => se5Due(F, a.t0 + GMA_HALF.snap, () => { gmABks(u)[i] = F.t; }));
  a.sf = { P: [[0, u.x, 0]], fl: [[0, 0]], K: [], home: { at: 0.2, dur: 0.3 }, gm: { id: 'half', parts: P, half: GMA_HALF, last: t } }; a.move = Object.assign({}, a.move, { end: t + 1.3 });
}
const gmAMv = (name, plan, o) => Object.assign({ name, who: 'arGolem', ranged: true, delay: 0.9, camTall: 280, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.4 }, o);
{
  const load = () => {
    Object.assign(MOVES, {
      gmAPunch: gmAMv('Haymaker', (F, a) => gmAPlan(F, a, 'gmAPunch')), gmAOver: gmAMv('Overhead', (F, a) => gmAPlan(F, a, 'gmAOver')), gmAEye: gmAMv('The Eye', (F, a) => gmAPlan(F, a, 'gmAEye'), RFE_ROW), gmASlide: gmAMv('Landslide', (F, a) => gmAPlan(F, a, 'gmASlide'), Object.assign({}, RFE_ROW, { end: 1.9 })),
      gmAPound: gmAMv('Ground Pound', (F, a) => gmAPlan(F, a, 'gmAPound'), RFE_ROW), gmARune: gmAMv('Rune Blast', (F, a) => gmAPlan(F, a, 'gmARune')), gmATwo: gmAMv('Two in a Row', gmATwoPlan, Object.assign({}, RFE_ROW, { end: 1.9 })), gmAUlt: gmAMv('THE FIRST LESSON', gmAUltPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: 2.9 })),
      gmAHalf: { name: 'NO MORE LESSONS', who: 'arGolem', ranged: true, delay: 0.7, bare: true, noCounter: true, camTall: 280, prep: gmAHalfPlan, lead: [], blows: [], tail: [], end: 3 },
    });
    arEnemy('arGolem', {
      name: 'The Golem, Awake', hp: 32000, str: 55, spd: 30, def: 26, res: 8, stagger: 90, weak: ['storm'], resist: [], x: 452, y: 0, half: 'gmAHalf', big: 'gmAUlt', bigAt: 0.3, late: ['gmATwo'],
      moves: [...GMA_SIX, 'gmATwo', 'gmAUlt'], drill: [...GMA_SIX, 'gmATwo', 'gmAUlt'],
      say: "It shows each new attack on a stone block first. A whole attack blocked or dodged clean knocks a stone off it. With three off it is Open.",
      ai: (F, u) => { if (u.arHalf) return sfkSay(u, 'gmATwo'); const S = gmASeen(u); return sfkPick(F, u, GMA_SIX.map(id => [id, S[id] ? 1 : 2.4])); },
      set: (F, u, id) => { u.gmADrill = true; if (id === 'gmATwo') u.gmABk = GMA_BLK.map(() => -1e3); },
      setHalf: (F, u, quick) => { if (!quick) return; for (const id of GMA_SIX) gmASeen(u)[id] = true; u.gmABk = GMA_BLK.map(() => -1e3); },
      hit: (F, u, a, b) => {
        const d = b.def, G = a.sf && a.sf.gm; if (!G) return;
        // the giant loses a stone for every clean one, and what comes down at the end is that much less
        if (d.gmU != null && arClean(b)) { u.gmAN = (u.gmAN || 0) + 1; for (const q of a.blows) if (q.def.gmZ && !q.grade) q.def = Object.assign({}, q.def, { str: GMA_LAST * (1 - 0.07 * u.gmAN) }); fightEmit(F, 'gmAStone', { unit: u, id: 'giant', n: u.gmAN, i: d.gmU }); return; }
        if (d.gmP == null) return; const L = a.blows.filter(q => q.def.gmP === d.gmP && q.input === 'guard'); if (L.some(q => !q.grade) || !L.every(arClean)) return; const A = Object.values(GMA_ATK).find(q => q.k === d.gmK), id = A.take.find(q => !gmAGone(u, q)); if (!id) return;
        (u.gmAOff = u.gmAOff || []).push({ id, t: F.t, by: d.gmK, g: b.tgt ? { x: b.tgt.x, y: b.tgt.y } : null }); fightEmit(F, 'gmAStone', { unit: u, id, n: u.gmAOff.length });
      },
      start: (F, u, a) => { if (a.id === 'gmAUlt') { u.gmALate = true; u.gmABk = gmABks(u).map(t => t ?? F.t); } },
      end: (F, u) => { if ((u.gmAOff || []).length >= GMA_NEED) arOpen(F, u, u.gmALate ? 'dig' : 'lean'); },
      shut: (F, u) => { u.gmANew = (u.gmAOff || []).map(q => q.id); u.gmAOff = []; u.gmABack = F.t; },
      stat: (F, u, add) => { const n = (u.gmAOff || []).length; if (n && !u.arOpen) add('gmAOff', n); },
      auto: (F, u, id, m) => (m && m.ult && u.arOpen ? 6 : m && m.ult && (u.gmAOff || []).length === 2 ? -6 : 0),
    });
    KITS.arGolem.topBar = true; arFights('arGolem', 'arquarry');          // (its icons stay under its bar: it's all over the place)
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
