'use strict';
// THE WHITE HARE (docs/plan/88-arena-salt-glass-last.md 4.2, Salt, round 2): moves, rule and mind (data and engine only). Body: ar-hare.js, what it does in each move: ar-hare-fx.js and ar-hare-up.js, tells and sounds: ar-hare-hooks.js. Names start with har/HAR_, in the fight hr.
//
// A hare as big as a hill, asleep under the salt that's blown over it.
//
// THE RULE: DON'T WAKE IT. Every hit of its that isn't blocked or dodged clean makes a noise, and its ear goes up a step (u.hrN): flat, a bit up, half up, up. Every clean one brings the ear down a step.
//  - asleep it takes twice the damage (HAR_SOFT) and only twitches;
//  - the ear all the way up means it's awake: once that attack's over it gets up, and for three turns (u.hrWake) it does its other moves. Then it lies down again and the ear goes flat;
//  - in the second half the ear only has two steps, and it dreams harder.
//
//   asleep:  harBreath Breathes Out (near to far) · harKick Dream Kick (a bump runs under the salt: HAR_RUN) · harFlop Ear (the other one falls over, and gets pulled back) · harDream Dream Hares · harRoll Turns Over (everyone)
//   awake:   harJump Long Jump (the dark spot always starts HAR_SPOT before it lands) · harBox Boxing · harDrum Drumming · harDig Digging
//   harHalf  it wakes up by itself · harMoon  the big move
//
// a.sf.hr says what the pictures need to know: { id, T (seconds), who }
const HAR_X = 470, HAR_SOFT = 2, HAR_UP = 3, HAR_RUN = 0.62, HAR_SPOT = 0.95, HAR_BALL = 0.7, HAR_DASH = 0.62;
const HAR_BT = {
  harBreath: [[1.5, 2.0, 2.6], [1.5, 2.3, 2.9], [1.8, 2.3, 3.2]], harKick: [[1.6, 2.5], [1.6, 2.2], [2.0, 2.9]], harFlop: [[1.4, 2.1], [1.4, 2.5], [1.8, 2.5]], harRoll: [2.2, 2.6, 1.9],
  harDream: [[1.3, 1.8, 2.5, 3.0], [1.3, 2.1, 2.6, 3.1], [1.6, 2.1, 2.6, 3.4]], harDream5: [[1.3, 1.8, 2.3, 3.0, 3.5], [1.3, 2.1, 2.6, 3.1, 3.6], [1.6, 2.1, 2.9, 3.4, 3.9]],
  harJump: [2.4, 2.8, 2.1], harBox: [[1.1, 1.55, 2.0, 2.8], [1.1, 1.55, 2.35, 2.8], [1.4, 1.85, 2.3, 3.1]], harDrum: [[1.2, 1.7, 2.2, 2.7, 3.7], [1.2, 1.7, 2.5, 3.0, 3.8], [1.5, 2.0, 2.5, 3.3, 3.8]], harDig: [[1.6, 2.1, 2.8, 3.3, 4.1], [1.6, 2.1, 2.6, 3.4, 3.9], [1.9, 2.6, 3.1, 3.6, 4.4]],
};
const HAR_HALF = { ear: 0.5, eye: 1.0, rise: 1.7, shed: 1.9, stand: 3.2, shake: 3.6, end: 5.4 };
// BEHIND THE MOON. eye: one eye opens · rise: it gets up, and salt runs off it until sit, when it's sitting up with the moon between its ears · T[0..3] it drums · go: it jumps (T[4]: one of you was right behind it) · moon: it crosses the moon, over seconds · spot: the dark starts to grow · T[5] it lands · down: it lies down again
const HAR_ULT = { eye: 0.7, rise: 1.9, sit: 4.5, T: [5.8, 6.3, 6.8, 7.7, 9.0, 12.8], turn: 8.0, go: 8.94, moon: [10.0, 1.5], spot: 11.5, down: 14.3, end: 3.9 };
const HAR_AWAKE = ['harJump', 'harBox', 'harDrum', 'harDig'], HAR_ASLEEP = ['harBreath', 'harKick', 'harFlop', 'harDream', 'harRoll'];
const harOf = F => F && F.units.find(u => u.kind === 'arHare'), harMax = u => (u.arHalf ? 2 : HAR_UP), harSet = (F, a, L, hr, o) => sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, hr }, o));
function harMany(F, a, id, T, W, def) { harSet(F, a, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ ranged: true, hrI: i }, typeof def === 'function' ? def(i, T.length) : def))), { id, T, who: W, n: T.length }); }
function harBreathPlan(F, a) { const W = arFrom(F, true), T = jgBeat(F, a, HAR_BT.harBreath).slice(0, W.length); harMany(F, a, 'harBreath', T, W, { wt: 8, str: 1.04, el: 'wind' }); }
function harKickPlan(F, a) { const g = sfkOne(a), n = a.actor.arHalf || Math.random() < 0.5 ? 2 : 1, T = jgBeat(F, a, HAR_BT.harKick).slice(0, n); harMany(F, a, 'harKick', T, T.map(() => g), n > 1 ? { wt: 11, str: 1.03, big: true } : { wt: 13, str: 1.27, big: true }); }
function harFlopPlan(F, a) { const g = sfkOne(a), T = jgBeat(F, a, HAR_BT.harFlop); harMany(F, a, 'harFlop', T, [g, g], i => (i ? { wt: 8, str: 1.0 } : { wt: 11, str: 1.1, big: true })); }
function harDreamPlan(F, a) { const T = jgBeat(F, a, HAR_BT[a.actor.arHalf ? 'harDream5' : 'harDream']); harMany(F, a, 'harDream', T, jgWho(F, a, T.length), { wt: 6, str: 0.82 }); }
function harRollPlan(F, a) { const T = jgBeat(F, a, HAR_BT.harRoll); harSet(F, a, rfeAll(F, a, T, { wt: 16, str: 1.26, ranged: true, hrI: 0 }), { id: 'harRoll', T: [T], who: F.living('hero').slice(), n: 1 }); }
function harJumpPlan(F, a) { const g = sfkOne(a), T = jgBeat(F, a, HAR_BT.harJump); harMany(F, a, 'harJump', [T], [g], { wt: 18, str: 1.3, big: true }); }
function harBoxPlan(F, a) { const g = sfkOne(a), T = jgBeat(F, a, HAR_BT.harBox); harMany(F, a, 'harBox', T, T.map(() => g), i => (i > 2 ? { wt: 13, str: 1.09, big: true } : { wt: 8, str: 0.87 })); }
function harDrumPlan(F, a) { const T = jgBeat(F, a, HAR_BT.harDrum); harMany(F, a, 'harDrum', T, jgWho(F, a, T.length), i => (i > 3 ? { wt: 12, str: 1.03, big: true, el: 'earth' } : { wt: 8, str: 0.88, el: 'earth' })); }
function harDigPlan(F, a) { const T = jgBeat(F, a, HAR_BT.harDig); harMany(F, a, 'harDig', T, jgWho(F, a, T.length), { wt: 9, str: 0.88, big: true, el: 'earth' }); }
function harMoonPlan(F, a) {
  const T = HAR_ULT.T, W = jgWho(F, a, 4), L = F.living('hero'), o = L.filter(h => h !== W[3]), g = o.length ? o[Math.floor(Math.random() * o.length)] : L[0];
  harSet(F, a, W.map((h, i) => sfkB(a, T[i], h, { wt: 8, str: 0.81, ranged: true, hrI: i, el: 'earth' })).concat(sfkB(a, T[4], g, { wt: 15, str: 1.05, big: true, ranged: true, hrI: 4 }), rfeAll(F, a, T[5], { wt: 22, str: 1.3, ranged: true, hrI: 5 })), { id: 'harMoon', T: T.slice(), who: W.concat(g), n: 6, was: !!a.actor.hrWake });
}
const harM = (name, plan, o) => Object.assign({ name, who: 'arHare', ranged: true, delay: 0.95, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.4 }, o);
// it's awake for n turns / it lies down again
function harWake(F, u, n) { u.hrWake = n; u.hrSoon = false; u.hrN = harMax(u); u.mem.hrL = null; fightEmit(F, 'hrWake', { unit: u, n }); }
function harSleep(F, u) { u.hrWake = 0; u.hrSoon = u.hrForce = false; u.hrN = 0; fightEmit(F, 'hrSleep', { unit: u }); }
{
  const load = () => {
    Object.assign(MOVES, {
      harHalf: { name: 'IT WAKES UP BY ITSELF', who: 'arHare', ranged: true, delay: 0.7, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, hr: { id: 'harHalf', T: [], who: [], n: 0 } }; }, lead: [], blows: [], tail: [], end: HAR_HALF.end },
      harBreath: harM('Breathes Out', harBreathPlan, RFE_ROW), harKick: harM('Dream Kick', harKickPlan), harFlop: harM('Ear', harFlopPlan), harDream: harM('Dream Hares', harDreamPlan, RFE_ROW), harRoll: harM('Turns Over', harRollPlan, { end: 1.9 }),
      harJump: harM('Long Jump', harJumpPlan, { end: 2.1, holdPc: true }), harBox: harM('Boxing', harBoxPlan, { end: 1.7, holdPc: true }), harDrum: harM('Drumming', harDrumPlan, RFE_ROW), harDig: harM('Digging', harDigPlan, Object.assign({}, RFE_ROW, { end: 1.8, holdPc: true })),
      harMoon: harM('BEHIND THE MOON', harMoonPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: HAR_ULT.end, holdPc: true })),
    });
    arEnemy('arHare', {
      name: 'The White Hare', hp: 150000, str: 110, spd: 38, def: 24, res: 24, stagger: 92, weak: ['fire'], resist: ['frost', 'earth'], x: HAR_X, y: 0, half: 'harHalf', big: 'harMoon',
      moves: HAR_ASLEEP.concat(HAR_AWAKE, 'harMoon'), drill: HAR_ASLEEP.concat(HAR_AWAKE, 'harMoon'),
      say: "Every hit you don't block or dodge clean makes a noise, and its ear goes up a step. When the ear is all the way up, it wakes up.",
      ai: (F, u) => {
        const m = u.mem; if (!u.hrWake) return sfkPick(F, u, [['harBreath', 2.6], ['harKick', 2.7], ['harFlop', 2.5], ['harDream', 3], ['harRoll', sfkAgo(u, 'harRoll') > 2 ? 2.2 : 0]]);
        // awake: three of its four, none of them twice. When it woke up by itself it keeps the drumming for later
        if (!m.hrL || !m.hrL.length) { m.hrL = (u.hrForce ? ['harJump', 'harBox', 'harDig'] : HAR_AWAKE.slice()); for (let i = m.hrL.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), q = m.hrL[i]; m.hrL[i] = m.hrL[j]; m.hrL[j] = q; } } return sfkSay(u, m.hrL.shift());
      },
      set: (F, u, id) => { if (HAR_AWAKE.includes(id)) { u.hrWake = 3; u.hrN = harMax(u); } else { u.hrWake = 0; u.hrN = 0; } u.hrSet = true; }, setHalf: (F, u, quick) => { if (quick) { u.hrN = Math.min(u.hrN || 0, 1); return; } u.hrForce = true; u.mem.hrL = null; u.hrSoon = false; },
      // (while it's up because it woke up by itself, the big move has to wait: everybody gets to see this part, and one of its dreams after it)
      start: (F, u) => { if (u.hrForce) u.arLate = 0; },
      hit: (F, u, a, b) => {
        if (u.hrWake || u.hrSoon || !HAR_ASLEEP.includes(a.id) || a.hrAt === b.L) return; a.hrAt = b.L; const n0 = u.hrN || 0, n = clamp(n0 + (arClean(b) ? -1 : 1), 0, harMax(u)); if (n === n0) return; u.hrN = n; if (n >= harMax(u)) u.hrSoon = true; fightEmit(F, 'hrEar', { unit: u, n, was: n0, i: b.def.hrI, who: b.struckU || b.tgt || a.target });
      },
      end: (F, u, a) => {
        const id = a.id; if (id === 'harHalf') harWake(F, u, 3); else if (id === 'harMoon') harSleep(F, u); else if (HAR_AWAKE.includes(id) && u.hrWake) { u.hrWake--; const w = u.hrForce; if (!u.hrWake) { harSleep(F, u); if (w) u.arLate = 1; } else fightEmit(F, 'hrLess', { unit: u, n: u.hrWake }); } else if (u.hrSoon) harWake(F, u, 3);
      },
      dmg: (F, u) => (u.hrWake ? 1 : HAR_SOFT), stat: (F, u, add) => { if (u.hrWake) add('hrUp', u.hrWake); else { add('hrZ'); if (u.hrN) add('hrEar', u.hrN); } },
      auto: (F, u, id, m, t) => { const c = (m && m.cost) || 0; return t.hrWake ? -(m && m.ult ? 9 : 0) - 1.2 * c : 0.4 + 1.3 * c + (m && m.ult ? 9 : 0); },
    });
    arFights('arHare', 'arsalt');
    sfkGloss([{ id: 'hrZ', name: 'Asleep', icon: 'hrZ', short: 'It takes twice the damage. Too much noise wakes it up.', full: "It takes twice the damage. Every hit you don't block or dodge clean makes a noise, and its ear goes up a step. When the ear is all the way up, it wakes up." },
      { id: 'hrEar', name: 'Its Ear', icon: 'hrEar', short: 'How many steps its ear is up. All the way up, it wakes up.', full: "How many steps its ear is up. Every hit that isn't blocked or dodged clean is one step up, every clean one is one step down. After three steps it wakes up. In the second half two are enough." },
      { id: 'hrUp', name: 'Awake', icon: 'hrUp', short: 'It hits a lot harder. The number is how many turns until it lies down again.', full: "It takes normal damage and hits a lot harder. The number is how many more turns it's up. Then it lies down again and its ear goes flat." }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
