'use strict';
// THE JELLIES (area 5 act 1, plan 77 number 5): their moves, their rule, their mind (data and engine only). Drawn in jellies.js, effects in jellies-fx.js. Names start with jly.
//
// Nine moon jellies that came up out of the water and over the rail, about head height. One enemy, nine bodies, and nobody in charge.
//
// THEIR RULE: DON'T TOUCH. Anybody who runs into them to attack is stung, once an attack: a little health, and a Static. Arrows, spells and thrown things are fine.
//  - They go downhill (u.jlyPl). The deck runs down to us: they're in among us (-1). It runs down to them: they're all round their own side, stinging it (1). Flat: where they
//    started (0).
//  - Static counts in their fights the way it does on the ridge (fightStormy): storm hits hurt more for each, at three they stun, and a clean block throws all of it back.
//  - They thin out as they're hurt (jlyN: a ninth of their health each), and hit less hard for it. The last one doesn't sting and doesn't attack. If there's nobody else left on
//    their side it goes home, and that's the fight.
//
//   jlyDrift   Drift        the whole bloom goes over one of us in three clumps, trailing (3, light)
//   jlyClose   Close        all of them round one of us. They shut at once, then open (1)
//   jlyAll     Close        the same with everybody inside it, when they're in among us (everyone, 1)
//   jlyShow    Light Show   they all go out. They come on one at a time, and the last one is over whoever it is (1)
//   jlyMess    Wrong Crowd  in among their own side: they sting that instead
//   jlyPretty  Very Pretty  there's one left. This is all it does
//   jlyOff     Going Home   over the rail
const JLY_N = 9, JLY_STING = 0.045, JLY_SIDE = 0.055, jlyIs = u => !!u && u.kind === 'jellies', jlyN = u => (u.hp <= 0 ? 0 : clamp(Math.ceil(JLY_N * u.hp / u.hpMax), 1, JLY_N)), jlyLast = u => jlyN(u) <= 1;
const JLY_BT = { jlyDrift: [[0, 0.5, 0.5], [0.3, 0.5, 0.95], [0, 0.95, 0.42]], jlyClose: [[0, 0.42], [0.2, 0.8], [0, 1.2]], jlyAll: [[0, 0.5], [0.25, 0.85], [0.1, 1.25]], jlyShow: [0, 1, 2] };
const jlyMates = (F, u) => F.living('enemy').filter(q => q !== u && !q.off && !jlyIs(q)), jlyK = u => 0.6 + 0.4 * (jlyN(u) - 1) / (JLY_N - 1), jlyEl = (a, T, g, d) => sfkB(a, T, g, Object.assign({}, d, { str: d.str * jlyK(a.actor) }));
// where the unit itself is: in front of us when they're in among us
function jlyGo(F, u, pl) {
  if (pl === (u.jlyPl || 0)) return; const H = F.living('hero'); u.jlyPl = pl; u.jlyAt = F.t; if (pl < 0 && H.length) { u.x = clamp(Math.max(...H.map(h => h.x)) + 66, 290, 350); u.y = FIGHT_Y; } else { u.x = u.jlyHome.x; u.y = u.jlyHome.y; }
}
// everybody on their own side, once
function jlySelf(F, u, at) { se5Due(F, at, () => { if (u.down || jlyLast(u)) return; const L = jlyMates(F, u); if (!L.length) return; const D = L.map(o => ({ u: o, n: Math.max(1, Math.round(o.hpMax * JLY_SIDE)) })); fightEmit(F, 'jlySide', { unit: u, list: D }); for (const d of D) { fightHurt(F, d.u, d.n); F.stats.dealt += d.n; } }); }
function jlyDriftPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, g1, g2] = jgBeat(F, a, JLY_BT.jlyDrift), T1 = 1.3 + w, T = [T1, T1 + g1, T1 + g1 + g2], gy = sfkGy(a, g, 2);
  sfkSet(F, a, [[0.3, 'go', 0.3]], T.map((s, i) => jlyEl(a, s, g, { wt: i === 2 ? 5 : 3, str: i === 2 ? 0.56 : 0.42, big: i === 2, jlyI: i })), { P: [[0.2, u.x, 0], [T1 - 0.5, g.x + 60, gy], [T1 - 0.1, g.x + 46, gy], [T[2] + 0.2, g.x + 46, gy], [T[2] + 1.2, u.x, 0]], fl: [[0, 1]], T, who: g.id, past: true, home: { at: 1.2, dur: 0.02 } });
}
function jlyClosePlan(F, a) {
  const u = a.actor, all = a.id === 'jlyAll', g = sfkOne(a), [w, sh] = jgBeat(F, a, JLY_BT[a.id]), shut = 1.15 + w, T = shut + sh, H = F.living('hero'), gx = all ? H.reduce((n, h) => n + h.x, 0) / H.length : g.x, gy = all ? 0 : sfkGy(a, g, 2);
  const B = all ? H.slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q)).map(h => jlyEl(a, T, h, { wt: 8, str: 0.76, big: true, crash: true })) : [jlyEl(a, T, g, { wt: 9, str: 1.05, big: true })];
  sfkSet(F, a, [[0.3, 'go', 0.3]], B, { P: [[0.2, u.x, 0], [shut - 0.3, gx + 46, gy], [T + 0.3, gx + 46, gy], [T + 1.3, u.x, 0]], fl: [[0, 1]], shut, T, who: all ? null : g.id, past: true, home: { at: 1.3, dur: 0.02 } });
}
// when each of them comes on. how: 0 as even as a clock, 1 faster and faster, 2 in twos
function jlyNotes(n, how) { const L = []; let t = 0.95; for (let i = 0; i < n; i++) { L.push(t); t += how === 1 ? lerp(0.32, 0.09, i / Math.max(1, n - 2)) : how === 2 ? (i % 2 ? 0.34 : 0.12) : 0.2; } return L; }
function jlyShowPlan(F, a) {
  const u = a.actor, g = sfkOne(a), N = jlyNotes(Math.max(3, jlyN(u)), jgBeat(F, a, JLY_BT.jlyShow)), last = N[N.length - 1] + 0.14, T = last + 0.46, gy = sfkGy(a, g, 2); N[N.length - 1] = last;
  sfkSet(F, a, [[0.3, 'go', 0.3]], [jlyEl(a, T, g, { wt: 10, str: 1.2, big: true })], { P: [[0.2, u.x, 0], [0.9, g.x + 60, gy], [last, g.x + 46, gy], [T + 0.3, g.x + 46, gy], [T + 1.3, u.x, 0]], fl: [[0, 1]], N, T, who: g.id, past: true, home: { at: 1.3, dur: 0.02 } });
}
function jlyBarePlan(F, a) {
  const u = a.actor, end = a.id === 'jlyMess' ? 1.8 : a.id === 'jlyOff' ? 1.5 : 2.3; a.sf = { P: [[0.1, u.x, 0], [end, u.x, 0]], fl: [[0, 1]] }; jgLead(a, [[0.3, 'go', 0.3], [end, 'idle', 0.4]]); a.move = Object.assign({}, a.move, { end }); if (a.id === 'jlyMess') jlySelf(F, u, a.t0 + 0.8);
  if (a.id === 'jlyOff') se5Due(F, a.t0 + 1.1, () => { if (!u.down) { u.jlyWent = true; fightHurt(F, u, u.hp); } });
}
const JLY_ONE = [{ at: 1.6, input: 'guard', wt: 8, str: 1.1, big: true, keys: [] }], jlyBare = (name, end) => ({ name, who: 'jellies', ranged: true, delay: 1, bare: true, prep: jlyBarePlan, lead: [], blows: [], tail: [], end });
const JLY_TAIL = [[0.6, 'go', 0], [1.2, 'idle', 0.4]];
Object.assign(MOVES, {
  jlyDrift: { name: 'Drift', who: 'jellies', el: 'storm', ranged: true, delay: 1.05, camTall: 130, prep: jlyDriftPlan, lead: [], blows: JLY_ONE, tail: JLY_TAIL, end: 1.25 },
  jlyClose: { name: 'Close', who: 'jellies', el: 'storm', ranged: true, delay: 1.1, camTall: 130, prep: jlyClosePlan, lead: [], blows: JLY_ONE, tail: JLY_TAIL, end: 1.35 },
  jlyAll: { name: 'Close', who: 'jellies', el: 'storm', ranged: true, delay: 1.2, camTall: 130, spread: 'row', mix: true, prep: jlyClosePlan, lead: [], blows: JLY_ONE, tail: JLY_TAIL, end: 1.35 },
  jlyShow: { name: 'Light Show', who: 'jellies', el: 'storm', ranged: true, delay: 1.1, camTall: 150, prep: jlyShowPlan, lead: [], blows: JLY_ONE, tail: JLY_TAIL, end: 1.35 },
  jlyMess: jlyBare('Wrong Crowd', 1.8), jlyPretty: jlyBare('Very Pretty', 2.3), jlyOff: jlyBare('Going Home', 1.5),
});
KITS.jellies = { name: 'Jellies', art: 'jellies', hp: 1500, stats: { str: 74, mag: 60, def: 10, res: 26, spd: 30, eva: 0 }, stagger: 40, weak: ['wind'], resist: ['water', 'storm'], pickY: 66, wsNo: true, pulNo: true,
  moves: ['jlyDrift', 'jlyClose', 'jlyAll', 'jlyShow', 'jlyMess', 'jlyPretty', 'jlyOff'],
  ai: (F, u) => {
    const m = u.mem, own = jlyMates(F, u); if (jlyLast(u)) { if (!own.length && m.pretty) return 'jlyOff'; m.pretty = 1; return 'jlyPretty'; }
    const pl = u.jlyPl || 0; if (pl < 0 && F.living('hero').length > 1 && sfkAgo(u, 'jlyAll') > 1) return sfkSay(u, 'jlyAll'); if (pl > 0 && own.length && sfkAgo(u, 'jlyMess') > 1) return sfkSay(u, 'jlyMess'); if (!m.n) return sfkSay(u, 'jlyDrift');
    return sfkPick(F, u, [['jlyDrift', 1.1], ['jlyClose', 1], ['jlyShow', 1.1]]);
  } };
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (jlyIs(u)) { u.jlyHome = { x: u.x, y: u.y }; u.jlyPl = 0; const s = F.roll ? Math.sign(F.roll) : 0; if (s) jlyGo(F, u, s); } return F; };
  // the deck goes over, and so do they
  const em0 = fightEmit; fightEmit = function (F, type, d) { const r = em0.apply(this, arguments); if (type !== 'lnRoll') return r; const s = Math.sign(d.roll || 0); for (const u of F.units) if (jlyIs(u) && !u.down && u.jlyHome) { const was = u.jlyPl || 0; jlyGo(F, u, s); if (s > 0 && was <= 0) jlySelf(F, u, F.t + 0.95); } return r; };
  // Static counts here, whatever the road is
  const st0 = fightStormy; fightStormy = function (F, a) { return (a.actor.side === 'enemy' && (jlyIs(a.actor) || a.id === 'swfJelly')) || st0.apply(this, arguments); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = jlyIs(u), t0 = u.side === 'hero' && b.grade ? b.tgt || a.target : null, m = a.move, n0 = t0 && jlyIs(t0) ? jlyN(t0) : 0, r = fr0.apply(this, arguments);
    // everybody at once: one press for all of them. The first takes it, the rest are given it (and nobody has two coming)
    if (his && b.def.crash && b.grade && !a.done) {
      const L = b.L, same = q => q.def.crash && !q.grade && Math.abs(q.L - L) < 1e-6; let cut = false; for (let j = a.blows.length - 1; j >= a.bi; j--) { const q = a.blows[j]; if (same(q) && (q.tgt.down || a.blows.some((p, i) => i !== j && p.def.crash && p.tgt === q.tgt && (p.grade || i >= a.bi && i < j)))) { a.blows.splice(j, 1); cut = true; } }
      if (cut) { a.blows.forEach((q, i) => (q.i = i)); if (a.bi >= a.blows.length) { a.done = true; a.endT = b.L + a.move.end; return r; } } const n = a.blows[a.bi]; if (n && same(n)) { a.target = n.tgt; const no = fxHelpless(n.tgt); n.pressT = no ? null : b.pressT; n.d = b.d; n.key = no ? null : b.key; n.grade = no ? 'miss' : b.grade; }
    }
    if (n0) {
      const n1 = jlyN(t0); if (n1 < n0) fightEmit(F, 'jlyOut', { unit: t0, was: n0, n: n1 });
      // somebody has just run into them
      if (n0 > 1 && b.dmg > 0 && !m.ranged && m.kind !== 'cast' && !a.jlyTk && !u.down) { a.jlyTk = true; const n = Math.min(u.hp - 1, Math.max(1, Math.round(u.hpMax * JLY_STING))), was = u.static || 0; u.static = Math.min(STATIC_MAX, was + 1); if (n > 0) fightHurt(F, u, n); fightEmit(F, 'jlyStung', { unit: u, by: t0, dmg: Math.max(0, n) }); }
    } return r;
  };
}
{ const load = () => {
  sfkFights('jellies', 'The Jellies', { x: 446 }); for (const e of ['', 'Act']) if (FIGHTS['jellies' + e]) FIGHTS['jellies' + e] = Object.assign({}, FIGHTS['jellies' + e], { field: 'opensea' });
  SFK_STAT.push((F, u, add) => { if (jlyIs(u) && !u.down && !jlyLast(u)) add('jlySting'); });
  SFK_AUTO.push((F, u, id, m, t) => { if (!jlyIs(t) || jlyLast(t) || m.ranged || m.kind === 'cast' || !(m.blows || []).some(b => b.str)) return 0; return -14 - 8 * (u.static || 0) - (u.hp < u.hpMax * 0.3 ? 16 : 0); });
  sfkGloss([{ id: 'jlySting', name: 'Stings', icon: 'jlySting', short: 'Close attacks sting the attacker.', full: 'Attacking the Jellies up close costs a little HP and gives 1 Static. Arrows, spells and thrown items are safe. Pair moves are not, except Tide Hymn. They drift to the lower end of the deck. At their own end they sting their own side.' }]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
