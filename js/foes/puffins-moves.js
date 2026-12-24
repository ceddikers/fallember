'use strict';
// THE PUFFINS (area 5 act 3, plan 77 number 17): their moves, their rule, their mind (data and engine only). Drawn in puffins.js, effects in puffins-fx.js. Names start with puf.
//
// A colony, in burrows. One enemy, six birds. They can hardly fly and they don't let it bother them.
//
// THE RULE: HOLES. There's a burrow in the floor in front of each of you, and one puffin down there somewhere: loose earth moves on top of the one it's in (u.pufH, that fighter's id).
//  - Attack when it's in front of you and up it comes with its feet in the air: your hits do more, and that bird's out (u.pufKO) until they've had their turn. Every bird that's out is one less in their next attack.
//  - Attack when it isn't, and one of the others gets you on the leg.
//  - In the light you can see them all: any attack made there gets one (js/foes/beam-moves.js).
//  - It moves on every time one of you has had a turn.
//
//   pufPeck   Peck             up to three, each in front of somebody, from below (wild)
//   pufSwap   Changing Places  all down. Three come up like corks, through you and down another hole (wild)
//   pufFish   Fish             one with six fish in its beak lands in front of you and gives you a slap with all of them (1)
//   pufTake   Take-Off         they have to run and run and run. Some of them make it (4, wild)
//   pufMop    The Mop          (with the Castaway) two of them take her down a hole (bare)
//   pufWind   Around and Around  (the Tin Sailor's stopped) they run on his key (bare)
const PUF_IN = 1.35, PUF_NIP = 0.05, PUF_LOW = 0.86, PUF_HX = 40, pufIs = u => !!u && u.kind === 'puffins', pufHole = h => ({ x: h.x + PUF_HX, y: h.y + 4 });
const PUF_BT = { pufPeck: [[0.5, 0.5], [0.36, 0.92], [0.84, 0.38], [0.42, 0.66]], pufSwap: [[0.52, 0.74], [0.34, 1.02], [0.88, 0.36], [0.62, 0.46]], pufFish: [0, 1, 2, 1], pufTake: [[0.4, 0.4, 0.74], [0.36, 0.84, 0.36], [0.72, 0.36, 0.48], [0.36, 0.36, 1.04]] };
// which places on the bank are empty with n of them out (js/foes/puffins.js has the places: 0 to 3 on top, 4 and 5 in holes)
const PUF_OUT = [2, 0, 4], pufHere = u => [3, 5, 2, 4, 0, 1].filter(s => !PUF_OUT.slice(0, u.pufKO || 0).includes(s));
// n blows in any order (jgWho), but never all of them on the same one while there's somebody else standing: at most two in three, and two are always for two of you
function towWild(F, a, n, W) {
  W = W || jgWho(F, a, n); const m = n === 2 ? 1 : Math.ceil(n * 2 / 3), H = F.living('hero').filter(h => W.length > 1 || h !== W[0]); if (n < 2 || H.length < 2) return W;
  for (let i = n - 1; i > 0; i--) { const c = W.filter(h => h === W[i]).length; if (c > m) { const o = H.filter(h => h !== W[i]); W[i] = o[Math.floor(F.rng() * o.length)]; } } return W;
}
function pufEnds(F, a, end) { a.move = Object.assign({}, a.move, { end }); se5Due(F, a.t0 + 0.02, () => { a.endT = a.t0 + end; }); }
function pufPeckPlan(F, a) {
  const u = a.actor, B = pufHere(u), n = Math.max(1, 3 - (u.pufKO || 0)), G = jgBeat(F, a, PUF_BT.pufPeck), who = towWild(F, a, n), T = [1.5 + 0.2 * F.rng()]; for (let i = 1; i < n; i++) T.push(T[i - 1] + G[i - 1]); const e = T[n - 1];
  const S = { pk: T.map((t, i) => ({ s: B[i], go: 0.34 + 0.13 * i, T: t, to: who[i].id })), hide: T.map((t, i) => ({ s: B[i], a: 0.34 + 0.13 * i, b: t + 0.9 + 0.08 * i })), T: e, P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.6, dur: 0.3 } };
  sfkSet(F, a, [[0.2, 'lk', 0.12], [0.34, 'dnA', 0.1], [0.6, 'lk', 0.12], [e - 0.4, 'lk', 0], [e, 'hop', 0.12]], T.map((t, i) => sfkB(a, t, who[i], { wt: i === n - 1 ? 7 : 5, str: i === n - 1 ? 0.72 : 0.58, big: i === n - 1, puf: 'peck', ranged: true })), S); a.move = Object.assign({}, a.move, { tail: [[0.3, 'lk', 0.16], [0.9, 'lk', 0], [1.14, 'idle', 0.2]], end: 1.24 });
}
function pufSwapPlan(F, a) {
  const u = a.actor, n = Math.max(1, 3 - (u.pufKO || 0)), G = jgBeat(F, a, PUF_BT.pufSwap), who = towWild(F, a, n), T = [1.62]; for (let i = 1; i < n; i++) T.push(T[i - 1] + G[i - 1]); const e = T[n - 1], H = F.living('hero'), pick = i => { const o = H.filter(h => h !== who[i]); return o.length ? pufHole(o[Math.floor(F.rng() * o.length)]) : { x: who[i].x - 40, y: who[i].y + 6 }; };
  // up out of the one in front of you, and down one that's in front of somebody else (on your own: behind you)
  const S = { jp: T.map((t, i) => { const A = pufHole(who[i]), to = pick(i); return { T: t, to: who[i].id, from: { x: A.x - 8, y: A.y }, land: { x: to.x < who[i].x + 6 ? to.x : who[i].x - 38, y: to.x < who[i].x + 6 ? to.y : who[i].y + 5 } }; }), T: e, P: [[0, u.x, 0]], fl: [[0, 1]], down: 0.5, up: e + 1.0, home: { at: 0.6, dur: 0.3 } };
  sfkSet(F, a, [[0.2, 'lk', 0.12], [0.36, 'dnA', 0.1], [0.52, 'dn', 0.12, 'in'], [0.7, 'rb', 0.1], [e, 'rb', 0]], T.map((t, i) => sfkB(a, t, who[i], { wt: i === n - 1 ? 8 : 6, str: i === n - 1 ? 0.8 : 0.64, big: i === n - 1, puf: 'cork', ranged: true })), S); a.move = Object.assign({}, a.move, { tail: [[0.8, 'rb', 0], [0.96, 'dn', 0.1], [1.12, 'hop', 0.12, 'out'], [1.3, 'lk', 0.12], [1.5, 'idle', 0.16]], end: 1.56 });
  se5Due(F, a.t0 + 0.8, () => { u.pufV = ((u.pufV || 0) + 1 + Math.floor(F.rng() * 2)) % 3; });
}
function pufFishPlan(F, a) {
  const u = a.actor, g = sfkOne(a), n = jgBeat(F, a, PUF_BT.pufFish), X = g.x + 32, t0 = 0.66, tl = t0 + Math.max(0.95, (u.x - 24 - X) / 210), ts = tl + 0.5, sw = []; let t = ts; for (let i = 0; i < n; i++) { sw.push(t); t += 0.34; } const T = t + 0.5, s = 1 - (1 - PUF_LOW) * (u.pufKO || 0);
  const S = { f: { t0, tl, ts, sw, T, x: X, y: g.y + 2, to: g.id, back: T + 0.8, end: T + 0.8 + Math.max(0.8, (u.x - 60 - X) / 190) }, T, P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.8, dur: 0.3 } }; S.hide = [{ s: 1, a: t0, b: S.f.end + 0.26 }];
  sfkSet(F, a, [[0.2, 'lk', 0.12], [T - 0.2, 'lk', 0], [T, 'hop', 0.12]], [sfkB(a, T, g, { wt: 11, str: 1.24 * s, big: true, puf: 'fish', ranged: true })], S); const r = S.f.end - T; a.move = Object.assign({}, a.move, { tail: [[0.4, 'hop', 0], [0.6, 'lk', 0.16], [r + 0.2, 'lk', 0], [r + 0.4, 'idle', 0.16]], end: r + 0.5 });
}
function pufTakePlan(F, a) {
  const u = a.actor, B = [1, 2, 3, 0, 4, 5].filter(s => pufHere(u).includes(s)), n = Math.max(1, 4 - (u.pufKO || 0)), G = jgBeat(F, a, PUF_BT.pufTake), who = towWild(F, a, n), T = [2.3]; for (let i = 1; i < n; i++) T.push(T[i - 1] + G[i - 1]); const e = T[n - 1], back = e + 1.15;
  const S = { tk: [], T: e, P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.8, dur: 0.3 } }; let j = 0;
  B.forEach((s, i) => { const trip = B.length > n && (i === 1 || (i === 4 && B.length > n + 1)), go = 0.42 + 0.09 * i, y = u.y + [6, -10, 15, -2, 22, -16][i]; if (trip) { S.tk.push({ s, go, y, trip: true, x: u.x - 92 - 30 * (i > 1), T: go + 0.98 + 0.14 * (i > 1), back: back + 0.3 }); return; } if (j >= n) { S.tk.push({ s, go, y, trip: true, x: u.x - 96, T: go + 0.9, back: back + 0.3 }); return; } const g = who[j]; S.tk.push({ s, go, y, to: g.id, T: T[j], lift: T[j] - 0.36, back: back + 0.12 * j, j }); j++; });
  S.hide = S.tk.map(q => ({ s: q.s, a: q.go, b: q.trip ? q.back + 0.1 : q.back + 0.42 }));
  sfkSet(F, a, [[0.2, 'lk', 0.12], [0.4, 'dnA', 0.12], [0.5, 'lk', 0.08], [e, 'lk', 0]], T.map((t, i) => sfkB(a, t, who[i], { wt: i === n - 1 ? 7 : 5, str: i === n - 1 ? 0.52 : 0.37, big: i === n - 1, puf: 'bump', ranged: true })), S); a.move = Object.assign({}, a.move, { tail: [[1.9, 'lk', 0], [2.02, 'hop', 0.1], [2.24, 'idle', 0.16]], end: 2.3 });
}
// two heads come up by the Castaway's mop. They look at her. They look at each other
function pufMopPlan(F, a) {
  const u = a.actor, c = gooMate(F, u, 'castaway'), X = (c ? c.x : u.x - 90) - 31, y = (c ? c.y : u.y) + 3, B = pufHere(u); a.sf = { mp: { x: X, y, c: c ? c.id : -1, dig: 0.5, up: 1.1, grab: 2.0, end: 3.0 }, hide: [{ s: B[0], a: 0.36, b: 3.6 }, { s: B[1], a: 0.46, b: 3.72 }], P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 9, dur: 1 } };
  jgLead(a, [[0.2, 'lk', 0.12], [3.4, 'lk', 0], [3.6, 'hop', 0.1], [3.9, 'idle', 0.16]]); se5Due(F, a.t0 + 2.0, () => { if (!c || c.down || u.down) return; c.casGone = 1; c.casUp = 1; fightEmit(F, 'pufMopped', { unit: c, by: u }); }); pufEnds(F, a, 4.0);
}
function pufWindPlan(F, a) {
  const u = a.actor, s = tnsSlack(F, u) || F.units.find(q => q.kind === 'tinsailor' && !q.down), B = pufHere(u).slice(0, 3), X = (s ? s.x : u.x - 80) + 22, y = (s ? s.y : u.y), d = Math.max(0.6, Math.abs(X - u.x) / 170), t1 = 0.5 + d + 0.2, T = [0, 0.3, 0.6, 0.9].map(x => t1 + x), e = T[3] + 0.4;
  a.sf = { wd: { x: X, y, t1, e, B, d }, hide: B.map((q, i) => ({ s: q, a: 0.4 + 0.08 * i, b: e + d + 0.36 + 0.08 * i })), P: [[0, u.x, 0]], fl: [[0, 1]], wind: s ? s.id : -1, T, home: { at: 9, dur: 1 } };
  jgLead(a, [[0.2, 'lk', 0.12], [e, 'lk', 0], [e + 0.1, 'hop', 0.1], [e + 0.4, 'lk', 0.12], [e + d + 0.3, 'lk', 0], [e + d + 0.6, 'idle', 0.16]]); se5Due(F, a.t0 + e, () => { if (!s || s.down || u.down) return; s.tnsW = TNS_FULL; fightEmit(F, 'tnsWound', { unit: s, by: u }); }); pufEnds(F, a, e + d + 0.7);
}
const pufM = (name, prep, o) => Object.assign({ name, who: 'puffins', ranged: true, delay: 0.95, camTall: 92, prep, lead: [], blows: [{ at: 2, input: 'guard', wt: 6, str: 0.7, big: true, keys: [] }], tail: [], end: 1.2 }, o);
Object.assign(MOVES, {
  pufPeck: pufM('Peck', pufPeckPlan, { spread: 'row', mix: true, wild: true }), pufSwap: pufM('Changing Places', pufSwapPlan, { spread: 'row', mix: true, wild: true }), pufFish: pufM('Fish', pufFishPlan, {}), pufTake: pufM('Take-Off', pufTakePlan, { spread: 'row', mix: true, wild: true, delay: 1.1 }),
  pufMop: pufM('The Mop', pufMopPlan, { bare: true, blows: [], end: 4, delay: 0.7 }), pufWind: pufM('Around and Around', pufWindPlan, { bare: true, blows: [], end: 4, delay: 0.7 }),
});
KITS.puffins = { name: 'Puffins', art: 'puffins', hp: 1540, stats: { str: 74, mag: 18, def: 18, res: 18, spd: 42, eva: 0 }, stagger: 36, weak: ['storm'], resist: ['frost'], pickY: 40, moves: ['pufPeck', 'pufSwap', 'pufFish', 'pufTake', 'pufMop', 'pufWind'],
  ai: (F, u) => { const m = u.mem, c = gooMate(F, u, 'castaway'); if (typeof tnsSlack === 'function' && tnsSlack(F, u)) return sfkSay(u, 'pufWind'); if (c && !c.casGone && m.n >= 1 && (m.mopAt == null || m.n - m.mopAt >= 4)) { m.mopAt = m.n; return sfkSay(u, 'pufMop'); } if (!m.n) return sfkSay(u, 'pufPeck'); return sfkPick(F, u, [['pufPeck', 1.1], ['pufSwap', 1], ['pufFish', 0.9], ['pufTake', 1.1]]); } };
// it goes to another one. Half the time that's in front of whoever's next (then you can use it), and half the time it isn't
function pufGo(F, u) { const H = F.living('hero'); if (!H.length) return; const w = u.pufH; let g; if (H.length < 2) g = w === H[0].id ? null : H[0]; else { const L = H.filter(h => h.id !== w), nx = H.slice().sort((p, q) => p.next - q.next)[0]; g = L.includes(nx) && F.rng() < 0.55 ? nx : L[Math.floor(F.rng() * L.length)]; } u.pufH = g ? g.id : -1; fightEmit(F, 'pufGone', { unit: u, from: w, to: u.pufH }); }
const pufSees = (F, u, h) => u.pufH === h.id || (typeof bmLit === 'function' && !!bmLit(F, h));
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (pufIs(u)) { u.pufKO = 0; u.pufV = 0; const H = F.living('hero'); u.pufH = H.length ? H.slice().sort((p, q) => p.next - q.next)[0].id : -1; } return F; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, L = u.side === 'hero' && a.move && !a.move.ally ? F.units.filter(q => pufIs(q) && !q.down) : null, H = L && L.map(q => q.hp), r = fr0.apply(this, arguments);
    if (L) L.forEach((q, i) => { if (q.hp < H[i]) { const Z = a.pufHit = a.pufHit || {}; if (Z[q.id] == null) { Z[q.id] = pufSees(F, q, u) ? 1 : 0; if (Z[q.id] && !q.down) { q.pufKO = Math.min(PUF_OUT.length, (q.pufKO || 0) + 1); fightEmit(F, 'pufGot', { unit: q, by: u, n: q.pufKO, at: b.L }); } } } }); return r;
  };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, r = en0.apply(this, arguments); if (!a) return r;
    if (pufIs(u)) { if (!u.down && a.blows.length) { if (u.pufKO) fightEmit(F, 'pufUp', { unit: u, n: u.pufKO }); u.pufKO = 0; } return r; }
    if (u.side !== 'hero') return r; for (const q of F.units) if (pufIs(q) && !q.down && !q.off) {
      if (a.pufHit && a.pufHit[q.id] === 0 && !u.down && !q.broken) { const d = Math.min(u.hp - 1, Math.round(u.hpMax * PUF_NIP)); if (d > 0) fightHurt(F, u, d); fightEmit(F, 'pufNip', { unit: q, by: u, dmg: Math.max(0, d) }); } pufGo(F, q);
    } return r;
  };
}
{ const load = () => {
  sfkFights('puffins', 'The Puffins', { low: 0.3, x: 472 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['puffins' + e]) FIGHTS['puffins' + e].field = 'lightrock'; if (FIGHTS.puffinsAct) FIGHTS.puffinsLit = Object.assign({}, FIGHTS.puffinsAct, { bmAt: 1 });
  SFK_DMG.push((F, u) => (pufIs(u) && F.act && F.act.actor.side === 'hero' && u.pufH === F.act.actor.id ? PUF_IN : 1));
  SFK_STAT.push((F, u, add) => { if (!pufIs(u)) return; add('pufIn'); if (u.pufKO) add('pufKO', { n: u.pufKO }); });
  SFK_AUTO.push((F, u, id, m, t) => (pufIs(t) && !m.ally ? (pufSees(F, t, u) ? 9 : -5) : 0));
  sfkGloss([
    { id: 'pufIn', name: 'Burrows', icon: 'pufIn', short: 'Look for the burrow with loose earth moving on it. If it is in front of the fighter whose turn it is, attack. If it is not, one of the birds bites back.', full: 'There is a burrow in front of each fighter, and a puffin in one of them. You can tell which one by the loose earth moving on top. A fighter who attacks with the puffin in front of them deals 35% more damage and knocks one bird out. A fighter who attacks when it is somewhere else gets bitten after the attack. An attack made in the light always knocks one out. The puffin moves each time one of you finishes a turn.' },
    { id: 'pufKO', name: 'Birds Out', icon: 'pufKO', short: 'How many puffins are lying down. Their next attack has that many fewer birds in it.', full: 'Each puffin that is knocked out stays down until the others have had their turn. Their next attack has one bird less for each of them, up to 3.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
