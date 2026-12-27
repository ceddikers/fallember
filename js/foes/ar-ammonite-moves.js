'use strict';
// THE LAST AMMONITE (docs/plan/88-arena-salt-glass-last.md 4.5, the last fight of Salt, new): moves, rule and mind (data and engine only). Place: js/fields-arena-bottom.js. Body: ar-ammonite.js, effects: ar-ammonite-fx.js, the scenes: ar-ammonite-up.js, tells and sounds: ar-ammonite-hooks.js. Names start with amm.
//
// A shell as tall as a church on the bottom of the empty sea, and a ray as wide as a road that turns the sand to black glass.
//
// THE RULE: SPLIT THE RAY, AND YOU GET A WALL.
//  - block a ray clean and the melted sand sets in front of you: a wall. One each. It stays with the place in the row, so whoever swaps in has it too;
//  - with a wall up, the next ray that comes at you: blocked clean, the wall throws it back, the wall's gone, and the shell's open (if it can't be opened right now, the wall just stays). Dodged clean, you keep the wall. Anything else, and the wall takes it for you and breaks;
//  - ONE LIGHT IS ONE HIT. The lights go on in the shell one chamber at a time, and the ray comes AMM_AFTER after the last one. That never changes. No lights: it's going to hit you with something solid.
//
//   ammFirst  Past You            one light, and the ray goes by you into the bow of a ship. Nobody's hit
//   ammOne    One Light           one slow ray
//   ammTwo    Two Lights          the ray, off, and on again from its other side
//   ammThree  Three Lights        it walks the ray through all of you
//   ammFive   Five Lights         short ones, from three quarters of its health on
//   ammHook   Hook                an arm comes up out of the sand behind one of you
//   ammDrop   All Its Weight      it stops floating
//   ammEdge   On Its Edge         through one of you, round the bowl, and through somebody else
//   ammHalf   IT UNWINDS          the half
//   ammBoom   Boom                its whole length over one of you, into somebody else, and back
//   ammPoint  Point First         a long way out, round, and in with the point
//   ammUlt    FOURTEEN LIGHTS     its big move
//
// a.sf.am says what the pictures need to know: { id, L (when each light goes on), T (the hits), who, n }. Its clock is the attack's own (arS)
const AMM_X = 500, AMM_AFTER = 1.0;
// L: the lights, T: the hits. The last light is always AMM_AFTER before the first hit; what changes is how fast they climb and how far apart the hits are
const AMM_BT = {
  ammOne: [{ L: [0.6], T: [1.6] }, { L: [0.95], T: [1.95] }, { L: [1.3], T: [2.3] }],
  ammTwo: [{ L: [0.45, 0.9], T: [1.9, 2.7] }, { L: [0.6, 0.9], T: [1.9, 2.5] }, { L: [0.5, 1.25], T: [2.25, 3.25] }],
  ammThree: [{ L: [0.4, 0.8, 1.2], T: [2.2, 2.75, 3.3] }, { L: [0.6, 0.9, 1.2], T: [2.2, 2.75, 3.65] }, { L: [0.4, 0.95, 1.5], T: [2.5, 3.4, 3.95] }],
  ammFive: [{ L: [0.36, 0.72, 1.08, 1.44, 1.8], T: [2.8, 3.3, 3.8, 4.5, 5.0] }, { L: [0.4, 0.65, 0.9, 1.15, 1.4], T: [2.4, 2.9, 3.7, 4.2, 4.7] }, { L: [0.4, 0.85, 1.3, 1.75, 2.2], T: [3.2, 3.9, 4.4, 4.9, 5.7] }],
  ammHook: [[1.4, 2.0], [1.4, 2.4], [1.75, 2.35]], ammDrop: [1.9, 2.3, 2.6], ammEdge: [[1.7, 2.9], [1.7, 3.25], [2.05, 3.15]],
  ammBoom: [[1.5, 2.1, 3.0], [1.5, 2.45, 3.05], [1.85, 2.45, 3.4]], ammPoint: [2.1, 2.5, 2.9],
};
// the first ray of the fight: on: its one light, ray, hit: it's in the ship's bow, off, end
const AMM_ONE = { on: 0.8, ray: 1.8, hit: 2.05, off: 3.0, end: 4.1 };
// IT UNWINDS. still: it stops swaying, crack: the first rib, last: the last one, go: it starts to unroll, lock: straight, look: the eye opens again, end
const AMM_HALF = { still: 0.3, crack: 0.7, last: 2.5, go: 2.6, lock: 3.95, look: 4.7, end: 6.2 };
// FOURTEEN LIGHTS. back: it goes away across the bowl, lay: it lies down pointing at you, L0 to L1: the fourteen lights, leak: thin rays, drag: a step nearer each time, sum: when the four big ones are there, T: the pushes, last: all of you. Counted from the last hit: split: the ship comes apart, back, end
const AMM_ULT = { back: 0.4, lay: 2.2, L0: 2.7, L1: 5.6, leak: [6.2, 6.7, 7.5], drag: [8.6, 9.1, 9.6, 10.4], sum: [11.5, 12.0, 12.5, 13.0], T: [14.0, 14.6, 15.2], last: 16.4, split: 0.9, home: 2.7, end: 4.6 };
const AMM_BACK = 0.2;          // (how long a ray that's thrown back needs to get there)
const ammIs = u => !!u && u.kind === 'arAmmonite', ammOf = F => F && F.units.find(ammIs);
// ---------------------------------------------------------------- the walls. F.amW: one for each of the three places in the row
const ammLane = h => (h.y < 268 ? 1 : h.y > 309 ? 2 : 0), ammW = F => F.amW || (F.amW = [null, null, null]), ammHas = (F, h) => !!F && !!F.amW && !!h && h.side === 'hero' && !!F.amW[ammLane(h)];
function ammWall(F, u, h, t) { const W = ammW(F), k = ammLane(h); if (W[k]) return false; F.amN = (F.amN || 0) + 1; W[k] = { id: F.amN, t: t ?? F.t }; fightEmit(F, 'ammWall', { unit: u, lane: k, id: F.amN, hero: h, at: t ?? F.t }); return true; }
// why: back (it threw a ray back), took (it took one for somebody), down (they're down), end
function ammBreak(F, u, k, why, h) { const W = ammW(F), w = W[k]; if (!w) return false; W[k] = null; fightEmit(F, 'ammGone', { unit: u, lane: k, id: w.id, why, hero: h || null, at: F.t }); return true; }
const ammDown = (F, u) => { const W = F.amW; if (!W) return; for (let k = 0; k < 3; k++) if (W[k] && !F.units.some(q => q.side === 'hero' && !q.down && ammLane(q) === k)) ammBreak(F, u, k, 'down'); };
// a ray that's been thrown back: all the way up its own shell. K: how hard, n: how many walls threw it (they come home one after the other)
function ammThrow(F, u, h, K, o) {
  const d = AMM_BACK + (o && o.wait || 0); fightEmit(F, 'ammBack', { unit: u, lane: ammLane(h), hero: h, at: F.t, d, big: !!(o && o.big) });
  se5Due(F, F.t + d, () => {
    if (u.down || F.over) return; const dmg = Math.max(1, Math.round(fightDamage(h, u, { str: K, wt: 10 }, { kind: 'attack' }, 1, F.K))), hp0 = u.hp; fightHurt(F, u, dmg); F.stats.dealt += Math.max(0, hp0 - u.hp); fightEmit(F, 'ammHit', { unit: u, dmg, hero: h, big: !!(o && o.big) });
    if (arFell(F, u)) return; if (o && o.big && !u.arOpen) u.arLast = -9; arOpen(F, u, 'ring');
  });
}
// ---------------------------------------------------------------- its attacks
const ammSet = (F, a, L, am, o) => { L = L.filter(Boolean); sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, am: Object.assign({ L: [], T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), late: !!a.actor.ammLong }, am) }, o)); };
const ammRay = (a, t, h, i, def) => sfkB(a, t, h, Object.assign({ wt: 10, str: 1, el: 'light', ranged: true, amR: true, amI: i }, def));
// n of them in turn from the end that's nearest to it, and round again if there are fewer of you: one light is always one hit
const ammRound = (F, n) => { const R = arFrom(F, true); return Array.from({ length: n }, (_, i) => R[i % R.length]); };
function ammOnePlan(F, a) { const B = jgBeat(F, a, AMM_BT.ammOne); ammSet(F, a, [ammRay(a, B.T[0], sfkOne(a), 0, { wt: 15, str: 1.24, big: true })], { id: 'one', L: B.L }); }
function ammTwoPlan(F, a) { const B = jgBeat(F, a, AMM_BT.ammTwo), g = sfkOne(a); ammSet(F, a, B.T.map((t, i) => ammRay(a, t, g, i, { wt: 11, str: 1.06, big: i > 0 })), { id: 'two', L: B.L }); }
function ammThreePlan(F, a) { const B = jgBeat(F, a, AMM_BT.ammThree), W = ammRound(F, 3); ammSet(F, a, B.T.map((t, i) => ammRay(a, t, W[i], i, { wt: 11, str: 1.07 })), { id: 'three', L: B.L }); }
function ammFivePlan(F, a) { const B = jgBeat(F, a, AMM_BT.ammFive), W = jgWho(F, a, 5); ammSet(F, a, B.T.map((t, i) => ammRay(a, t, W[i], i, { wt: 8, str: 0.85 })), { id: 'five', L: B.L }); }
function ammHookPlan(F, a) { const T = jgBeat(F, a, AMM_BT.ammHook), g = sfkOne(a); ammSet(F, a, T.map((t, i) => sfkB(a, t, g, { wt: 10 + i, str: i ? 1.06 : 0.99, big: !!i, ranged: true })), { id: 'hook' }); }
function ammDropPlan(F, a) { const T = jgBeat(F, a, AMM_BT.ammDrop); ammSet(F, a, [sfkB(a, T, sfkOne(a), { wt: 17, str: 1.24, big: true, ranged: true })], { id: 'drop' }); }
// (through somebody, and back through somebody else. With nobody else there, back through the same one)
function ammEdgePlan(F, a) { const T = jgBeat(F, a, AMM_BT.ammEdge), g = sfkOne(a), O = arLine(F).filter(h => h !== g), h = O.length ? O[Math.floor(F.rng() * O.length)] : g; ammSet(F, a, [sfkB(a, T[0], g, { wt: 13, str: 1.05, big: true, ranged: true }), sfkB(a, T[1], h, { wt: 13, str: 1.05, big: true, ranged: true })], { id: 'edge' }); }
function ammBoomPlan(F, a) { const T = jgBeat(F, a, AMM_BT.ammBoom), W = jgWho(F, a, 3); ammSet(F, a, T.map((t, i) => sfkB(a, t, W[i], { wt: 12, str: 1.06, big: i > 1, ranged: true })), { id: 'boom' }); }
function ammPointPlan(F, a) { const T = jgBeat(F, a, AMM_BT.ammPoint); ammSet(F, a, [sfkB(a, T, sfkOne(a), { wt: 18, str: 1.23, big: true, ranged: true })], { id: 'point' }); }
function ammUltPlan(F, a) {
  const J = AMM_ULT, E = arFrom(F, true), W = jgWho(F, a, 4), P = ammRound(F, 3), leak = E.map((h, i) => ammRay(a, J.leak[i], h, i, { wt: 8, str: 0.79, amR: false, amU: 'leak' })), drag = W.map((h, i) => ammRay(a, J.drag[i], h, i, { wt: 8, str: 0.785, amR: false, amU: 'drag' })), push = J.T.map((t, i) => ammRay(a, t, P[i], i, { wt: 12, str: 1, amP: true }));
  const all = rfeAll(F, a, J.last, { wt: 20, str: 1.22, el: 'light', amR: true, amZ: true }); ammSet(F, a, leak.concat(drag, push, all), { id: 'ult', L: Array.from({ length: 14 }, (_, i) => lerp(J.L0, J.L1, i / 13)), n: leak.length, m: drag.length, J });
}
const ammBare = (name, end, id) => ({ name, who: 'arAmmonite', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, am: { id, L: id === 'first' ? [AMM_ONE.on] : [], T: [], who: [], late: !!a.actor.ammLong } }; }, lead: [], blows: [], tail: [], end });
const ammM = (name, plan, o) => Object.assign({ name, who: 'arAmmonite', ranged: true, delay: 0.95, camTall: 270, holdPc: true, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.4 }, o);
{
  const load = () => {
    Object.assign(MOVES, {
      ammFirst: ammBare('Past You', AMM_ONE.end, 'first'), ammHalf: ammBare('IT UNWINDS', AMM_HALF.end, 'half'),
      ammOne: ammM('One Light', ammOnePlan), ammTwo: ammM('Two Lights', ammTwoPlan), ammThree: ammM('Three Lights', ammThreePlan, { spread: 'row', end: 1.5 }), ammFive: ammM('Five Lights', ammFivePlan, Object.assign({}, RFE_ROW, { end: 1.5 })),
      ammHook: ammM('Hook', ammHookPlan, { end: 1.5 }), ammDrop: ammM('All Its Weight', ammDropPlan, { end: 1.8 }), ammEdge: ammM('On Its Edge', ammEdgePlan, { spread: 'row', end: 1.8 }),
      ammBoom: ammM('Boom', ammBoomPlan, Object.assign({}, RFE_ROW, { end: 1.6 })), ammPoint: ammM('Point First', ammPointPlan, { end: 2.0 }), ammUlt: ammM('FOURTEEN LIGHTS', ammUltPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: AMM_ULT.end })),
    });
    const ROLLED = u => [['ammOne', 0.9], ['ammTwo', 2.4], ['ammThree', 3.4], ['ammFive', u.hp <= u.hpMax * 0.75 ? 4.6 : 0], ['ammHook', 2.6], ['ammDrop', 1.5], ['ammEdge', 3]], LONG = u => [['ammOne', 0.7], ['ammTwo', 1.9], ['ammThree', 3], ['ammFive', 4.4], ['ammHook', 1.9], ['ammBoom', 3.8], ['ammPoint', sfkAgo(u, 'ammPoint') > 2 ? 2.8 : 0]];
    const ALL = ['ammOne', 'ammTwo', 'ammThree', 'ammFive', 'ammHook', 'ammDrop', 'ammEdge', 'ammBoom', 'ammPoint', 'ammUlt'], RAYS = ['ammOne', 'ammTwo', 'ammThree', 'ammFive'];
    arEnemy('arAmmonite', {
      name: 'The Last Ammonite', hp: 112000, str: 117, spd: 40, pace: [1, 1, 2.2, 3.4], def: 28, res: 26, stagger: 100, weak: ['storm'], resist: ['water', 'light'], x: AMM_X, y: 0, bigAt: 0.2, half: 'ammHalf', big: 'ammUlt', late: ['ammBoom', 'ammPoint', 'ammUlt'], moves: ALL, drill: ALL,
      say: 'Count the lights: one light is one hit. Block a ray clean and you get a glass wall. The next ray you block clean goes back at it.',
      ai: (F, u) => {
        const m = u.mem; if (!m.amMet) { m.amMet = true; if (!u.arHalf) return sfkSay(u, 'ammFirst'); } if (m.amMet !== 2) { m.amMet = 2; if (!u.arHalf) return sfkSay(u, F.rng() < 0.5 ? 'ammOne' : 'ammTwo'); } if (u.arHalf && !m.amLate) { m.amLate = true; return sfkSay(u, 'ammBoom'); }
        // (never more than two solid ones in a row: the rays are what the fight's about)
        const L = (u.ammLong ? LONG : ROLLED)(u), id = sfkPick(F, u, (m.amSolid || 0) >= 2 ? L.filter(q => RAYS.includes(q[0])) : L); m.amSolid = RAYS.includes(id) ? 0 : (m.amSolid || 0) + 1; return id;
      },
      set: (F, u, id) => { u.mem.amMet = 2; if (id === 'ammUlt') for (const h of F.living('hero')) ammWall(F, u, h, -9); },
      setHalf: (F, u, quick) => { if (quick) { u.ammLong = true; fightEmit(F, 'ammLong', { unit: u, quick: true }); } },
      hit: (F, u, a, b) => {
        const h = b.struckU || b.tgt; if (!h) return; const has = ammHas(F, h);
        if (b.def.amZ) { const L = a.blows.filter(q => q.def.amZ); if (!L.every(q => q.grade)) return; const got = L.some(arBlock), W = ammW(F); let n = 0; for (let k = 0; k < 3; k++) if (W[k]) { const w = F.units.find(q => q.side === 'hero' && !q.down && ammLane(q) === k); if (got && w) ammThrow(F, u, w, 1.5, { big: true, wait: 0.12 * n++ }); ammBreak(F, u, k, got && w ? 'back' : 'end', w); } }
        else if (b.def.amP) { if (has && arClean(b)) fightEmit(F, 'ammHeld', { unit: u, lane: ammLane(h), hero: h, at: F.t }); }
        else if (b.def.amR && arBlock(b)) { if (!has) ammWall(F, u, h); else if (arCan(u)) { ammBreak(F, u, ammLane(h), 'back', h); ammThrow(F, u, h, 1.9); } else fightEmit(F, 'ammHeld', { unit: u, lane: ammLane(h), hero: h, at: F.t }); }
        else if (b.def.amR && has && arClean(b)) fightEmit(F, 'ammHeld', { unit: u, lane: ammLane(h), hero: h, at: F.t });
        ammDown(F, u);
      },
      end: (F, u, a) => { if (a.id === 'ammHalf') u.ammLong = true; ammDown(F, u); },
    });
    arFights('arAmmonite', 'arbottom');
    // a wall takes what it's meant to take: all of a ray that isn't blocked or dodged clean, and half of the last one of the big move
    const fr0 = fightResolve; fightResolve = function (F, a, b) {
      if (!ammIs(a.actor) || !b.def.amR || b.grade === 'clean' || !a.target) return fr0.apply(this, arguments); let h = a.target; if (!F.units.includes(h)) h = F.units.find(q => q.side === 'hero' && !q.down && Math.abs(q.x - a.target.x) < 1) || F.living('hero')[0];
      if (!ammHas(F, h)) return fr0.apply(this, arguments); if (b.def.amZ) { const d = b.def; b.def = Object.assign({}, d, { str: d.str / 2 }); const r = fr0.apply(this, arguments); b.def = d; return r; }
      const w = h.ward, n = F.events.length; h.ward = { n: 1e9, max: 1e9, by: -9 }; const r = fr0.apply(this, arguments); h.ward = w; for (const e of F.events.slice(n)) if (e.blow === b && e.warded) { e.warded = 0; e.amTook = true; } if (b.grade !== 'clean') { b.amTook = true; ammBreak(F, a.actor, ammLane(h), 'took', h); } return r;
    };
    SFK_STAT.push((F, u, add) => { if (u.side === 'hero' && !u.down && ammHas(F, u)) add('ammWall'); });
    sfkGloss([{ id: 'ammWall', name: 'Glass Wall', icon: 'ammWall', short: 'The next ray you block clean goes back at the shell. Dodge it clean and you keep the wall.', full: 'Block the next ray clean and the wall throws it back at the shell, which opens it up. Dodge it clean and you keep the wall. If you do neither, the wall takes the ray for you and breaks.' }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
