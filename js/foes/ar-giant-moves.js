'use strict';
// THE GIANT (docs/plan/88-arena-salt-glass-last.md 4.4, Salt, round 4): moves, rule and mind (data and engine only). Body: ar-giant.js, what it does in each move: ar-giant-fx.js (in its palm) and ar-giant-up.js (on its shoulder, and the run-up), tells and sounds: ar-giant-hooks.js. Names start with gia/GIA_.
//
// All of it at last: the one whose two hands you fought in area 3. It holds you in one of them.
//
// THE RULE: IT STARTS WITH ONE FINGER (u.giaN). It can use any attack up to that many.
//  - every hit of an attack blocked or dodged clean: one more finger. More than one hit through: one less. Anything else: it stays;
//  - at five the next one is always the Fist. Clean: the hand goes limp and it's open (arOpen). Either way it goes on with two;
//  - four attacks in a row without one more, and it puts up another by itself, but never past three (GIA_BORED).
// The hand that isn't busy holds them up. A finger goes up or down as its own moment, before anybody acts (F.giaQ, GIA_SHOW seconds, the event giaCount).
//
//   1: giaOne One Finger · giaShake Shaken Dry · 2: giaFlick Flick · giaPour Poured Out (near to far) · 3: giaStorm Storm in Its Fist · 4: giaShip Skipped Ship · 5: giaFist Fist (everyone)
//   giaHalf  OTHER HAND: it tips you out onto its shoulder. Poured Out and Skipped Ship need the palm, so they stop · 1: giaShrug Shrug · 3: giaOver Over Its Head · 4: giaCaught Caught
//   giaRun   THE RUN-UP. A wave always takes GIA_WAVE to get to you, and the light in the wall of water shows just as long before the fist
//
// a.sf.gia says what the pictures need to know: { id, T (seconds), who, n (hits), N (fingers) }
const GIA_X = 462, GIA_SHOW = 0.95, GIA_BORED = 4, GIA_WAVE = 1.2;
const GIA_LV = { giaOne: 1, giaShake: 1, giaFlick: 2, giaPour: 2, giaStorm: 3, giaShip: 4, giaFist: 5, giaShrug: 1, giaOver: 3, giaCaught: 4 };
const GIA_PALM = ['giaOne', 'giaShake', 'giaFlick', 'giaPour', 'giaStorm', 'giaShip'], GIA_UP = ['giaOne', 'giaShake', 'giaFlick', 'giaStorm', 'giaShrug', 'giaOver', 'giaCaught'];
const GIA_BT = {
  giaOne: [1.7, 2.1, 2.5], giaShake: [[1.4, 2.0, 2.7], [1.4, 2.4, 2.9], [1.8, 2.4, 3.1]], giaFlick: [1.9, 2.3, 1.6], giaPour: [[1.6, 2.1, 2.6], [1.6, 2.1, 3.0], [2.0, 2.5, 3.0]],
  giaStorm: [[1.5, 2.0, 2.5, 3.2], [1.5, 2.0, 2.8, 3.3], [1.5, 2.3, 2.8, 3.3]], giaShip: [[1.5, 2.05, 2.8], [1.5, 2.35, 2.9], [1.9, 2.45, 3.2]], giaFist: [2.3, 2.7, 2.0],
  giaShrug: [[1.4, 2.1], [1.4, 2.5], [1.8, 2.5]], giaOver: [2.2, 2.6, 1.9], giaCaught: [[1.5, 2.9], [1.5, 3.3], [1.9, 3.3]],
};
// OTHER HAND. tip: the palm turns over · air: you're falling · land: on its shoulder · look: the eye comes round · end
const GIA_HALF = { tip: 0.7, air: 1.5, land: 2.7, look: 3.5, end: 5.2 };
// THE RUN-UP. down: it has put you on the rock · rise: it stands up, and the sea runs off it · back: it turns round and wades off, a step at a time · turn: it turns to you · feet: T - GIA_WAVE · duck: its shoulder goes down · wall: the sea has piled up over it · light: where the fist comes from · T[6] the fist · open: how long the sea stays open · lift: the hand comes up under the rock · end: how long it goes on after the last hit
const GIA_RUN = { down: 0.7, rise: 1.0, back: 2.9, steps: [2.9, 3.35, 3.8, 4.2, 4.55], turn: 4.75, T: [6.6, 7.1, 8.0, 8.5, 9.3, 9.8, 12.6], duck: 9.35, wall: 10.3, light: 11.4, open: 14.2, lift: 15.0, end: 4.6 };
const giaOf = F => F && F.units.find(u => u.kind === 'arGiant');
const giaSet = (F, a, L, gia, o) => sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, gia: Object.assign({ N: a.actor.giaN || 1, up: !!a.actor.arHalf }, gia) }, o));
function giaMany(F, a, id, T, W, def) { T = T.slice(0, W.length); giaSet(F, a, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ ranged: true, giaI: i }, typeof def === 'function' ? def(i, T.length) : def))), { id, T, who: W, n: T.length }); }
const giaLone = (id, def) => (F, a) => { const g = sfkOne(a); giaMany(F, a, id, [jgBeat(F, a, GIA_BT[id])], [g], def); };
// two different ones of you, if there are two
const giaTwo = (F, a) => { const g = sfkOne(a), L = F.living('hero').filter(h => h !== g); return L.length ? [g, L[Math.floor(F.rng() * L.length)]] : [g]; };
const giaPlans = {
  giaOne: giaLone('giaOne', { wt: 16, str: 1.53, big: true, el: 'earth' }), giaFlick: giaLone('giaFlick', { wt: 16, str: 1.52, big: true }), giaOver: giaLone('giaOver', { wt: 18, str: 1.56, big: true, el: 'earth' }),
  giaShake: (F, a) => { const T = jgBeat(F, a, GIA_BT.giaShake); giaMany(F, a, 'giaShake', T, jgWho(F, a, T.length), { wt: 10, str: 1.33, el: 'water' }); },
  giaPour: (F, a) => giaMany(F, a, 'giaPour', jgBeat(F, a, GIA_BT.giaPour), arFrom(F, true), { wt: 10, str: 1.36, el: 'water' }),
  giaStorm: (F, a) => { const T = jgBeat(F, a, GIA_BT.giaStorm); giaMany(F, a, 'giaStorm', T, jgWho(F, a, T.length), { wt: 7, str: 1.06, el: 'storm' }); },
  giaShip: (F, a) => { const T = jgBeat(F, a, GIA_BT.giaShip); giaMany(F, a, 'giaShip', T, jgWho(F, a, T.length), { wt: 11, str: 1.33, big: true }); },
  giaFist: (F, a) => { const T = jgBeat(F, a, GIA_BT.giaFist); giaSet(F, a, rfeAll(F, a, T, { wt: 18, str: 1.56, giaI: 0, el: 'earth' }), { id: 'giaFist', T: [T], who: F.living('hero').slice(), n: 1 }); },
  giaShrug: (F, a) => giaMany(F, a, 'giaShrug', jgBeat(F, a, GIA_BT.giaShrug), giaTwo(F, a), { wt: 11, str: 1.33, big: true, el: 'earth' }),
  giaCaught: (F, a) => { const g = sfkOne(a), T = jgBeat(F, a, GIA_BT.giaCaught); giaMany(F, a, 'giaCaught', T, [g, g], i => (i ? { wt: 13, str: 1.3, big: true } : { wt: 9, str: 1.2 })); },
  giaRun: (F, a) => { const T = GIA_RUN.T, W = jgWho(F, a, 6); giaSet(F, a, W.map((h, i) => sfkB(a, T[i], h, { wt: 8, str: 0.98, ranged: true, giaI: i, el: 'water' })).concat(rfeAll(F, a, T[6], { wt: 22, str: 1.56, giaI: 6 })), { id: 'giaRun', T: T.slice(), who: W, n: 7 }); },
};
const giaM = (id, name, o) => Object.assign({ name, who: 'arGiant', ranged: true, delay: 0.95, camTall: 270, holdPc: true, prep: (F, a) => { giaPlans[id](F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.6 }, o);
{
  const load = () => {
    Object.assign(MOVES, {
      giaHalf: { name: 'OTHER HAND', who: 'arGiant', ranged: true, delay: 0.7, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, gia: { id: 'giaHalf', T: [], who: [], n: 0, N: a.actor.giaN || 1 } }; }, lead: [], blows: [], tail: [], end: GIA_HALF.end },
      giaOne: giaM('giaOne', 'One Finger', { end: 1.7 }), giaShake: giaM('giaShake', 'Shaken Dry', RFE_ROW), giaFlick: giaM('giaFlick', 'Flick', { end: 1.7 }), giaPour: giaM('giaPour', 'Poured Out', Object.assign({}, RFE_ROW, { end: 2.0 })),
      giaStorm: giaM('giaStorm', 'Storm in Its Fist', Object.assign({}, RFE_ROW, { end: 1.8 })), giaShip: giaM('giaShip', 'Skipped Ship', Object.assign({}, RFE_ROW, { end: 2.0 })), giaFist: giaM('giaFist', 'Fist', { end: 2.4 }),
      giaShrug: giaM('giaShrug', 'Shrug', Object.assign({}, RFE_ROW, { end: 1.5 })), giaOver: giaM('giaOver', 'Over Its Head', { end: 2.0 }), giaCaught: giaM('giaCaught', 'Caught', { end: 2.0 }),
      giaRun: giaM('giaRun', 'THE RUN-UP', Object.assign({}, RFE_ROW, { delay: 1.2, end: GIA_RUN.end })),
    });
    arEnemy('arGiant', {
      name: 'The Giant', hp: 100000, str: 92, spd: 38, def: 30, res: 24, stagger: 100, weak: ['storm'], resist: ['earth', 'water'], x: GIA_X, y: 0, half: 'giaHalf', big: 'giaRun', bigAt: 0.2,
      moves: ['giaOne', 'giaShake', 'giaFlick', 'giaPour', 'giaStorm', 'giaShip', 'giaFist', 'giaShrug', 'giaOver', 'giaCaught', 'giaRun'], drill: ['giaOne', 'giaShake', 'giaFlick', 'giaPour', 'giaStorm', 'giaShip', 'giaFist', 'giaShrug', 'giaOver', 'giaCaught', 'giaRun'], late: ['giaShrug', 'giaOver', 'giaCaught'],
      kit: { arCard: 'low' }, say: 'Block or dodge a whole attack clean to make it raise one more finger. At five fingers it makes a fist. Block or dodge the fist clean to make it Open.',
      ai: (F, u) => {
        const m = u.mem, N = u.giaN || 1; if (N >= 5) return sfkSay(u, 'giaFist'); if (!m.n) return sfkSay(u, 'giaOne');          // (it puts the first one down next to you)
        const L = (u.arHalf ? GIA_UP : GIA_PALM).filter(id => GIA_LV[id] <= N); return sfkPick(F, u, L.map(id => [id, (GIA_LV[id] === N ? 3 : GIA_LV[id] === N - 1 ? 2 : 1.3) * (u.arHalf && !GIA_PALM.includes(id) ? 1.5 : 1)]));
      },
      set: (F, u, id) => { u.giaN = Math.max(1, GIA_LV[id] || (id === 'giaRun' ? 3 : 1)); },
      start: (F, u) => { if (!u.giaN) u.giaN = 1; },
      end: (F, u, a, r) => {
        const id = a.id, was = u.giaN || 1; if (!r.n) return; let n = was, why = ''; if (id === 'giaFist') { n = 2; why = 'fist'; if (r.all) arOpen(F, u, 'fist'); } else { n = clamp(was + (r.all ? 1 : r.through > 1 ? -1 : 0), 1, 5); why = n > was ? 'clean' : n < was ? 'through' : ''; }
        u.giaW = n > was || id === 'giaFist' ? 0 : (u.giaW || 0) + 1; if (n === was && n < 3 && u.giaW >= GIA_BORED) { n++; u.giaW = 0; why = 'bored'; }
        if (n !== was) F.giaQ = { n, was, why };
      },
      stat: (F, u, add) => add('giaF' + (u.giaN || 1)),
      auto: (F, u, id, m, t) => (t.giaN >= 5 && !t.arOpen ? -(m && m.ult ? 9 : 0) - 0.8 * ((m && m.cost) || 0) : 0),
    });
    // one more finger, or one less: everybody waits until they've seen it
    TURN_STEPS.push(F => { const q = F.giaQ; if (!q) return; F.giaQ = null; const u = giaOf(F); if (!u || u.down) return; u.giaN = q.n; F.fxHold = GIA_SHOW; fightEmit(F, 'giaCount', { unit: u, n: q.n, was: q.was, why: q.why }); });
    arFights('arGiant', 'arpalm');
    const full = "How many fingers it's using. It can use any attack up to that many. Block or dodge every hit of an attack clean and it adds one. If more than one hit gets through, it takes one away. At five it makes a fist. If every fighter blocks or dodges that clean, it's open.";
    sfkGloss([1, 2, 3, 4, 5].map(n => ({ id: 'giaF' + n, name: n > 1 ? n + ' Fingers' : 'One Finger', icon: 'giaF' + n, short: n > 4 ? "The next one is a fist. Block or dodge it clean and it's open." : 'Block or dodge a whole attack clean and it adds a finger.', full })));
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
