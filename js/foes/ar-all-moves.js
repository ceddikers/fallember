'use strict';
// THE PEOPLE OF IRON AND LIGHT (docs/plan/88-arena-salt-glass-last.md 7 and 8): the bit of rules all ten share (data and engine only). Their drawing kit is ar-people.js. Names start with axm.
//   axmSet(F, a, blows, st)    the plan of an attack. st says what the pictures need to know: { id, T: when they hit, who, p: which part of the fight, .. }. Its clock is the attack's own
//   axmB(a, T, who, i, o)      one hit, the i-th of its attack
//   axmMoves(kind, { id: [name, plan, options] })   axmBare(kind, name, end, id)  a scene with no hits
//   axmDeal(F, L)              one of L at random, by the fight's own dice (a test can ask for one: F.jgBeat)
//   axmWay(F, u, key, L)       one of L, never the one before (so no attack has the same rhythm twice running)
//   axmCount(F, u, key, n, ev) one more of n (a whole attack clean). At n they're open, and it starts again when that's over
//   axmLost(F, a, b, last, L)  nobody's left standing in the middle of the big move: it stops at one of L's quiet moments
//   AXM_STR                    how hard: one for the whole turn, each of two or three, each of a quick row, the small ones of the big move, its last
const AXM_STR = { one: 1.35, few: 1.12, row: 0.91, up: 0.87, last: 1.42 };
const axmSet = (F, a, L, st) => { L = L.filter(Boolean); const u = a.actor; sfkSet(F, a, [[0.4, 'idle', 0.3]], L, { P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, st: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), p: u.axP || 0 }, st) }); };
const axmB = (a, T, who, i, o) => sfkB(a, T, who, Object.assign({ wt: 12, str: AXM_STR.few, ranged: true, axI: i }, o));
const axmDeal = (F, L) => L[F.jgBeat != null ? F.jgBeat % L.length : Math.floor(F.rng() * L.length)];
function axmWay(F, u, key, L) { if (F.jgBeat != null) return L[F.jgBeat % L.length]; const m = u.mem.axW || (u.mem.axW = {}); let i = Math.floor(F.rng() * L.length); if (L.length > 1 && i === m[key]) i = (i + 1 + Math.floor(F.rng() * (L.length - 1))) % L.length; m[key] = i; return L[i]; }
// two (or n) different ones of you, in any order. When there are fewer of you than that, somebody gets it more than once
function axmWho(F, a, n) { const W = jgWho(F, a, n), H = F.living('hero'); for (let i = 1; i < W.length; i++) if (W[i] === W[i - 1]) { const o = H.filter(h => h !== W[i - 1] && h !== W[i + 1]), p = o.length ? o : H.filter(h => h !== W[i - 1]); if (p.length) W[i] = p[Math.floor(F.rng() * p.length)]; } return W; }
// everybody once, in any order, and then around again (never the same one twice running)
const axmEach = (F, n) => { const H = F.living('hero').slice(), L = []; for (let i = H.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [H[i], H[j]] = [H[j], H[i]]; } for (let i = 0; i < n; i++) L.push(i < H.length ? H[i] : H.length > 2 && i === 3 ? H[n > 4 ? 0 : Math.floor(F.rng() * 2)] : H[i % H.length]); return L; };
const axmBare = (kind, name, end, id) => ({ name, who: kind, ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, st: { id, T: [], who: [], p: u.axP || 0 } }; }, lead: [], blows: [], tail: [], end });
function axmMoves(kind, L) { const o = {}; for (const id in L) { const [name, plan, x = {}] = L[id]; o[id] = Object.assign({ name, who: kind, ranged: true, delay: 0.9, camTall: 270, holdPc: true, prep: (F, a) => { plan(F, a, a.actor); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.6 }, x.row ? RFE_ROW : null, x); delete o[id].row; } Object.assign(MOVES, o); return Object.keys(o); }
function axmCount(F, u, key, n, ev, why) { if (!arCan(u) || u.broken) return; u[key] = Math.min(n, (u[key] || 0) + 1); fightEmit(F, ev, { unit: u, n: u[key] }); if (u[key] >= n) arOpen(F, u, why || key); }
function axmLost(F, a, b, last, L) { if (b.def[last] || F.living('hero').length || !a.sf || !a.sf.st) return; const s = b.L - a.t0; a.sf.st.stop = L.find(x => x > s + 0.12) ?? s + 0.4; se5Due(F, F.t + 0.05, () => { if (F.act === a && a.endT != null) a.endT = Math.min(a.endT, F.t + 1.5); }); }
const axmLoad = load => { if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); };
