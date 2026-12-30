'use strict';
// Boons played with the presses (docs/plan/106-items-every-fight.md, section 3; 2026-12-31): Don't Stop, Show Off, Standoff.
//   Don't Stop   after an attack with every press CLEAN, more presses follow on the same enemy, each a little sooner than the last
//   Show Off     while aiming a skill: harder presses for more damage and the Focus back
//   Standoff     a fight opens with everyone standing still, then a flash and one press
// The rules run in node too. What they look like is further down.

Object.assign(FIGHT_MODS, {
  dontStop: 0,        // Don't Stop: each extra press in time adds a hit of this much of what the attack dealt
  showOff: 0,         // Show Off: the skill can be shown off, for this much more damage
  standoff: 0,        // Standoff: the enemies lose this much of a turn
});
if (typeof PARTY_MODS !== 'undefined') PARTY_MODS.push('standoff');

// ================================================================ Don't Stop
// The string is a short action of its own (a.ds), played between the attack's last blow and the end of its turn. The attack is
// kept in a.ds.main and ends as it always does once the string is over, so the turn order, Focus and every other boon see one attack.
const DS = { top: 12, lead: 0.52, gap: 0.3, k: 0.94, share: 0.6, out: 0.4 };
// when each press is due, from the start of the string: 0.37 s apart at first, 0.16 s at the end
const DS_AT = Array.from({ length: DS.top }, (_, i) => { let t = DS.lead; for (let j = 0; j < i; j++) t += DS.gap * Math.pow(DS.k, j); return t; });
const dsGap = i => DS.gap * Math.pow(DS.k, Math.max(0, i - 1));
// how each of them goes on hitting: short pieces of the moves they have, one after the other. [wind-up, strike, after it]
const DS_BODY = {
  hero:    { input: 'press', str: 1, from: 'heroChain', P: [['gatherA63', 'cutA', 'followA', 0], ['gatherB63', 'cutB', 'followB', 1]] },
  duelist: { input: 'q', str: 1, from: 'duelString', P: [['glG63', 'gl', 'glF62', 0], ['flG63', 'fl', 'flF62', 0]] },
  archer:  { input: 'press', str: 1, ranged: true, P: [['qdNock2', 'qdLoose2', 'qdLooseF2'], ['qdNock3', 'qdLoose3', 'qdLooseF3'], ['qdNock4', 'qdLoose4', 'qdLooseF4']] },
  mage:    { input: 'q', mag: 1, ranged: true, P: [['wbW163', 'wbT1c62', 'wbT1c62'], ['wbW263', 'wbT2_lg', 'wbT2_lg']] },
  healer:  { input: 'press', mag: 1, ranged: true, P: [['tollUp62', 'toll', 'tollDn62'], ['tollRU62', 'tollR', 'tollRDn62']] },
};
const DS_ID = { hero: 'dsHero', duelist: 'dsDuelist', archer: 'dsArcher', mage: 'dsMage', healer: 'dsHealer' };
for (const kind in DS_ID) {
  const B = DS_BODY[kind], blow = i => { const d = { at: DS_AT[i], input: B.input, wt: 3, keys: [] }; if (B.str) d.str = 0.4; else d.mag = 0.4; return d; };
  MOVES[DS_ID[kind]] = Object.assign({
    name: "Don't Stop", who: kind, reach: B.ranged ? 0 : (B.from && MOVES[B.from] && MOVES[B.from].reach) || 50, noCut: true, dsMove: true,
    hint: 'Extra hits after a clean attack.', note: 'The first miss ends it.', lead: [], blows: DS_AT.map((_, i) => blow(i)), tail: [], end: DS.out,
    prompt: a => (a.done ? '' : 'Keep pressing ' + (B.input === 'q' ? (typeof shownKey === 'function' ? shownKey('Q') : 'Q') : 'Space') + ' in time, each press sooner than the last. A miss ends it.'),
  }, B.ranged ? { ranged: true } : {}, kind === 'duelist' ? { sweep: true } : {}, kind === 'mage' ? { qKeys: true } : {});
}
// did this attack earn it
function dsOk(F, a) {
  if (!a || a.ds || a.dsDone || a.counter || a.cut || F.over || F.script || F.drill) return false;
  const u = a.actor, m = a.move; if (!u || u.side !== 'hero' || u.down || !DS_ID[u.kind] || !F.units.includes(u) || m.ult || m.pair || m.ally || m.item || !a.blows.length) return false;
  if (!modsOf(F, u).dontStop || !(a.dealt > 0) || !dsNext(F, a.target)) return false;
  const P = fightPresses(a); return !!P.length && P.every(b => b.grade === 'clean');
}
// the one it goes on hitting: the same one, or the nearest still standing
const dsNext = (F, t) => (t && t.side === 'enemy' && !t.down && !t.off ? t : sigOther(F, t || F.living('enemy')[0] || { x: 0 }));
function dsStart(F, main) {
  const u = main.actor, id = DS_ID[u.kind], m = MOVES[id], t0 = F.t, W = F.win, wide = DS.share * Math.sqrt(W.clean / 0.07), B = DS_BODY[u.kind], n = Math.max(1, Math.round(main.dealt * modsOf(F, u).dontStop));
  const blows = m.blows.map((d, i) => {
    // (the windows shrink with the time between two presses: they are never so wide that any press at all is in time)
    const g = dsGap(i), k = i ? Math.min(1, wide * g / (W.good + W.late)) : 1, p = B.P[i % B.P.length], src = B.from && p[3] != null ? MOVES[B.from].blows[p[3]] : null;
    const def = Object.assign({}, d, { tight: k, keys: [[-Math.min(0.2, g * 0.5), p[0], Math.min(0.12, g * 0.38)], [0, p[1], Math.min(0.1, g * 0.42), 'in'], [Math.min(0.08, g * 0.3), p[2], Math.min(0.07, g * 0.26), 'out']] }, src && src.slash ? { slash: src.slash } : {}, src && src.sfx ? { sfx: src.sfx, wind: -Math.min(0.12, g * 0.4) } : {});
    return { def, i, L: t0 + DS_AT[i], input: d.input, grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null };
  });
  blows.forEach((b, i) => { b.open = Math.max(b.L - OPEN_MIN, i ? blows[i - 1].L + 0.02 : t0 + 0.1); });
  const a = F.act = { id, move: m, actor: u, target: dsNext(F, main.target), t0, bi: 0, cut: false, done: false, endT: Infinity, lastL: t0, blows, echo: null, echoes: null, paid: 0, primed: 0, first: false,
    pinSlow: true,          // (no slow motion of its own at the last press: js/payoff-archer.js)
    ds: { main, n: 0, dmg: n, near: !!main.dsNear, hits: [], groups: [] } };
  a.want = a.target; const p = B.P[0]; a.callKeys = a.ds.near || m.ranged ? [[t0, p[2], 0.001]] : [[t0 + 0.12, 'ready', 0.1], [t0 + 0.36, p[0], 0.22, 'out']];
  { const K = MOVES[kitBasic(u)] || {}; if (K.tail && K.tail.length) m.tail = K.tail; }          // (home as after their basic attack)
  F.phase = 'act'; fightBoon(F, u, 'dontStop'); fightEmit(F, 'boonHit', { unit: a.target, from: u, dmg: 0, kind: 'dsOpen', act: a });
}
function dsResolve(F, a, b) {
  const S = a.ds, ok = b.grade === 'clean' || b.grade === 'good'; b.at = F.t; a.bi++; a.lastL = b.L;
  if (ok && !a.actor.down) {
    const t = a.target = dsNext(F, a.target);
    if (t) { const r = sigHit(F, t, S.dmg); S.n++; b.dmg = r.dmg; fightEmit(F, 'boonHit', { unit: t, from: a.actor, dmg: r.dmg, killed: r.killed, kind: 'dontStop', n: S.n, act: a, blow: b, grade: b.grade }); }
  }
  const go = dsNext(F, a.target); if (ok && go && !a.actor.down && a.bi < a.blows.length) { a.target = go; return; }
  a.done = true; a.endT = F.t + (S.n ? DS.out : 0.36); S.endT = F.t; fightEmit(F, 'boonHit', { unit: a.target, from: a.actor, dmg: 0, kind: 'dsEnd', n: S.n, act: a, full: S.n >= DS.top });
}
{
  const R0 = fightResolve; fightResolve = function (F, a, b) {
    if (a && a.ds) return dsResolve(F, a, b);
    const n0 = F.events.length, r = R0.apply(this, arguments);
    if (a && a.actor && a.actor.side === 'hero' && modsOf(F, a.actor).dontStop) {
      for (let i = n0; i < F.events.length; i++) { const e = F.events[i]; if (e.type === 'land' && e.act === a) a.dealt = (a.dealt || 0) + (e.dmg || 0) + (e.splash || []).reduce((s, q) => s + (q.dmg || 0), 0); }
      // it goes straight on from the last blow: the walk home waits for the string (not when the mask comes off or on, or in a film of its own)
      const m = a.move; if (a.done && dsOk(F, a) && !a.unmask && !a.remask && !m.ownClock && !m.scene && !m.combo && !m.blink && !(a.spent && a.spent.n >= 6)) { a.dsNear = !m.ranged; a.endT = Math.min(a.endT, Math.max(F.t, b.L) + (a.fin ? 0.62 : 0.34)); }
    }
    return r;
  };
  const U0 = fightUpdate; fightUpdate = function (F) {
    if (F.phase === 'act') {
      const a = F.act;
      if (a && a.done && F.t >= a.endT) {
        if (a.ds) { a.ds.main.dsDone = true; a.ds.main.dsN = a.ds.n; F.act = a.ds.main; }
        else if (dsOk(F, a)) { a.dsDone = true; dsStart(F, a); return; }
      }
    }
    return U0.apply(this, arguments);
  };
  // the test bot presses along at its skill
  const S0 = botStep; botStep = function (B) {
    const F = B.F, a = F.phase === 'act' && F.act; if (!a || !a.ds) return S0.apply(this, arguments);
    B.readyAt = -1; const b = a.blows[a.bi]; if (a.done || !b || b === B.planned) return; B.planned = b;
    const k = pressWin(F, a, b), key = fightWants(b), r = B.r, sk = B.o.skill || 0;
    if (r() < sk) { b.want = 'clean'; F.press(key, b.L + (r() * 2 - 1) * k.clean * 0.9); }
    else if (r() < 0.5) { b.want = 'good'; F.press(key, b.L - lerp(k.clean + 0.002, k.good - 0.002, r())); }
    else { b.want = 'miss'; if (r() < 0.5) F.press(key, Math.max(b.open + 0.001, b.L - k.good - 0.02)); }
  };
}

// ================================================================ Show Off
// Chosen while a skill is being aimed (F.choose gets show: true). The windows of its presses are half as wide (a key string: half the
// time). Every press CLEAN: with the last hit each enemy it hit takes that share of the skill's damage again, and the Focus it cost comes back.
const SO = { tight: 0.5, late: 0.34 };
// can this choice be shown off: a skill of their own with presses, that hits enemies (not an ultimate, a pair move, or keys pressed ahead of a film)
function showCan(F, u, c) {
  const m = c && MOVES[c.move]; if (!m || !u || u.side !== 'hero' || (c.cmd !== 'skill' && c.cmd !== 'lore') || !modsOf(F, u).showOff) return false;
  return !(m.ult || m.pair || m.ally || m.item || m.combo) && m.blows.some(b => b.input !== 'auto') && m.blows.some(b => b.str || b.mag || b.reap || b.rend);
}
function showBegin(F, a) {
  const m = a.move; a.show = { by: new Map(), over: false, ok: 0 };
  if (m.sweep) { const more = modsOf(F, a.actor).perfectMore || 0; a.move = Object.assign({}, m, { perfectK: ((m.perfectK || PERFECT_K) + more) * SO.tight - more }); }          // (Simon's gold band narrows with the rest)
  if (a.str) { const cut = a.str.T * SO.tight; a.str.T -= cut; for (const b of a.blows) b.L -= cut; }
  fightEmit(F, 'boonHit', { unit: a.actor, dmg: 0, kind: 'soOpen', act: a });
}
function showLanded(F, a, b, n0) {
  const S = a.show; if (S.over) return;
  for (let i = n0; i < F.events.length; i++) { const e = F.events[i]; if (e.type !== 'land' || e.act !== a) continue; const add = (u, n) => { if (u && n > 0) S.by.set(u, (S.by.get(u) || 0) + n); }; add(S.on, e.dmg); for (const q of e.splash || []) add(q.unit, q.dmg); }
  const P = fightPresses(a);
  if (P.some(q => q.grade && q.grade !== 'clean') || a.done && P.some(q => !q.grade)) { S.over = true; fightEmit(F, 'boonHit', { unit: a.actor, dmg: 0, kind: 'soDrop', act: a }); return; }
  S.ok = P.filter(q => q.grade).length;
  if (!a.done) return; S.over = true;
  const u = a.actor, k = modsOf(F, u).showOff, hits = []; if (u.down) return;
  for (const [t, n] of S.by) if (!t.down && !t.off) hits.push(Object.assign({ unit: t }, sigHit(F, t, n * k)));
  const f0 = u.focus; if (a.focusSpent > 0) fightGain(u, a.focusSpent);
  a.endT = Math.max(a.endT, F.t + SO.late + 0.4); fightEmit(F, 'boonHit', { unit: hits.length ? hits[0].unit : u, from: u, dmg: hits.length ? hits[0].dmg : 0, kind: 'showOff', act: a, hits, focus: u.focus - f0 }); fightBoon(F, u, 'showOff');
}
{
  const M0 = makeFight; makeFight = function () {
    const F = M0.apply(this, arguments), c0 = F.choose;
    F.choose = c => { const u = F.turn; if (!(c && c.show && showCan(F, u, c))) return c0(c); u.showNext = c.move; const r = c0(c); u.showNext = null; return r; };
    return F;
  };
  const S0 = fightStart; fightStart = function (F, u, id) { const r = S0.apply(this, arguments), a = F.act; if (u && u.showNext && u.showNext === id && a && a.actor === u) { u.showNext = null; showBegin(F, a); } return r; };
  const K0 = pressK; pressK = function (F, a, b) { const k = K0.apply(this, arguments); return a && a.show && b.input !== 'guard' ? k * SO.tight : k; };
  const R0 = fightResolve; fightResolve = function (F, a, b) {
    if (!a || !a.show) return R0.apply(this, arguments);
    const n0 = F.events.length, r = R0.apply(this, arguments); a.show.on = b.struckU || a.target; showLanded(F, a, b, n0); return r;
  };
}

// ================================================================ Standoff
// Once a fight, before the first turn: everyone stands still, then a flash (at a time that is different every fight, on dice of its own),
// and one press. It is a short action of its own (a.stand) that no one's turn pays for.
const SD = { in: 0.24, still: 0.6, vary: 0.55, win: 0.42, grace: 0.3, first: 0.86, early: 0.7, late: 0.5 };
MOVES.standoffMove = { name: 'Standoff', who: 'hero', reach: 0, ranged: true, noCut: true, hint: 'One press at the flash.', note: 'Too early, and the enemies act sooner.', lead: [], blows: [{ at: 60, input: 'auto', keys: [] }], tail: [], end: 0.3, prompt: () => '' };
// not in the duels of the story, in lessons and drills, or when an enemy's own opening is a scene already (its entrance is that long, or strikes)
const STAND_DUELS = ['rival', 'rival4'];
function standOk(F) {
  if (!F.mods.standoff || F.turn || F.over || F.script || F.drill || F.carry || !F.living('hero').length) return false;
  if (typeof Run !== 'undefined' && Run.s && Run.s.duel && typeof App !== 'undefined' && App.F === F) return false;
  const foes = F.units.filter(u => u.side === 'enemy' && !u.down), A = u => (typeof ARRIVE !== 'undefined' && ARRIVE[u.kind]) || {};
  return foes.some(u => !u.off) && !foes.some(u => STAND_DUELS.includes(u.kind) || A(u).hit || A(u).len > 5.4);
}
function standStart(F) {
  const L = F.living('hero'), u = L.find(q => q.kind === 'hero') || L[0], m = MOVES.standoffMove, t0 = F.t, r = makeRng((Math.imul(F.seed || 1, 40503) ^ 0x51ed270b) >>> 0);
  const blows = [{ def: m.blows[0], i: 0, L: t0 + 60, input: 'auto', grade: null, pressT: null, d: null, dmg: 0, at: null, open: t0 + 59, holdT: null }], foe = F.living('enemy').find(q => !q.off);
  F.act = { id: 'standoff', move: m, actor: u, target: foe, want: foe, t0, bi: 0, cut: false, done: false, endT: Infinity, lastL: t0, blows, echo: null, echoes: null, paid: 0, primed: 0, first: false, free: true, callKeys: [],
    stand: { flash: t0 + SD.still + SD.vary * r(), win: SD.win * Math.sqrt(F.win.good / 0.16), res: null, resT: null, at: null, lit: false } };
  F.phase = 'act'; fightEmit(F, 'boonHit', { unit: u, dmg: 0, kind: 'sdOpen', act: F.act });
}
function standEnd(F, res) {
  const a = F.act, S = a.stand, k = F.mods.standoff, L = F.living('enemy').filter(q => !q.off), hits = []; S.res = res; S.resT = F.t; a.done = true; a.endT = F.t + SD[res];
  if (res === 'first') for (const q of L) { const P = fightPush(F, q, k), n = P.n, j = F.events.length; fightAfflict(F, q, 'vuln', { n: 1, by: a.actor }); for (const e of F.events.slice(j)) if (e.type === 'afflict') e.t += 0.05 + 0.05 * hits.length; hits.push({ unit: q, n, less: P.less }); }          // (its word comes with the cut)
  if (res === 'early') for (const q of L) { q.next = Math.max(F.now, q.next - 100 / q.spd * k); hits.push({ unit: q }); }
  fightEmit(F, 'boonHit', { unit: hits.length ? hits[0].unit : a.actor, from: a.actor, dmg: 0, kind: 'standoff', res, hits, act: a }); if (res === 'first') fightBoon(F, null, 'standoff');
}
{
  const U0 = fightUpdate; fightUpdate = function (F) {
    const a = F.act, S = a && a.stand;
    if (S) {
      if (!S.lit && !S.res && F.t >= S.flash) { S.lit = true; fightEmit(F, 'boonHit', { unit: a.actor, dmg: 0, kind: 'sdFlash', act: a }); }
      if (!S.res && F.t >= S.flash + S.win + F.hold) standEnd(F, 'late');
      if (a.done && F.t >= a.endT) { F.act = null; F.phase = 'gap'; F.gapT = F.t; }
      return;
    }
    if (F.mods.standoff && !F.standDone && F.phase === 'gap' && F.t >= F.gapT && !(typeof Coach !== 'undefined' && Coach.holds(F))) { F.standDone = true; if (standOk(F)) { standStart(F); return; } }
    return U0.apply(this, arguments);
  };
  const P0 = fightPress; fightPress = function (F, p) {
    const S = F.phase === 'act' && F.act && F.act.stand; if (!S) return P0.apply(this, arguments);
    if (S.res || p.key !== 'act' || p.t < F.act.t0 + SD.grace) return; S.at = p.t; if (p.t < S.flash) standEnd(F, 'early'); else if (p.t <= S.flash + S.win) standEnd(F, 'first');
  };
  // the test bot: on the flash at its skill, now and then too soon, or not at all
  const S0 = botStep; botStep = function (B) {
    const F = B.F, S = F.phase === 'act' && F.act && F.act.stand; if (!S) return S0.apply(this, arguments);
    B.readyAt = -1; if (B.standDone) return; B.standDone = true; const r = B.r;
    if (r() < (B.o.skill || 0)) F.press('act', S.flash + S.win * lerp(0.4, 0.9, r())); else if (r() < 0.5) F.press('act', S.flash - lerp(0.05, 0.3, r()));
  };
}

// ================================================================ the boons
if (typeof BOONS !== 'undefined' && typeof ANY_BOONS !== 'undefined') {
  ANY_BOONS.dontStop = { tier: 2, name: "Don't Stop", text: 'After an attack or skill with every press CLEAN, up to 12 extra presses follow, each sooner than the last. Each one in time hits for 6% of that damage. A miss ends them.', mod: { dontStop: 0.06 } };
  ANY_BOONS.showOff = { tier: 2, name: 'Show Off', text: 'While aiming a skill, turn Show Off on with a key: the press windows of the skill are half as wide. With every press CLEAN, it deals 50% more damage and refunds its cost.', mod: { showOff: 0.5 } };
  BOONS.standoff = { tier: 2, name: 'Standoff', text: 'Most fights open with a standoff: wait for the flash, then press. In time, all enemies lose 40% of a turn and are Vulnerable for 1 turn. Too early, and the enemies act sooner.', party: true, set: true, mod: { standoff: 0.4 } };
  for (const id of ['dontStop', 'showOff']) BOONS[id] = Object.assign({ any: true, set: true }, ANY_BOONS[id]);
}

if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // the same cut again and again: three blades, each brighter than the last
    dontStop: ['......dX..Sd.ws', '......dX..Sd.ws', '.....dX..Sd.ws.', '.....dX..Sd.ws.', '....dX..Sd.ws..', '....dX..Sd.ws..', '...dX..Sd.ws...', '...dX..Sd.ws...', '..dX..Sd.ws....', '..dX..Sd.ws....', '.dX..Sd.ws.....', 'BBBBbbbyyyy....', 'BB..BB.cc......', 'B...B..c.......', 'B...b..g.......'],
    // a peacock's feather, its eye open
    showOff: ['.....mmmmm.....', '...mmygggymm...', '..mmgiiiiigmm..', '.mmgiIIIIIigmm.', '.mygiIvvvIigym.', '.mmgiIvXvIigmm.', '.mmgiIvvvIigmm.', '..mmgiIIIigmm..', '.m.mmgiiigmm.m.', '..m.mmgggmm.m..', '.m.m.mmgmm.m.m.', '..m.m.mym.m.m..', '...m.m.y.m.m...', '.....m.y.m.....', '.......y.......'],
    // a sword half out of its sheath, and the flash on the bare part of the blade
    standoff: ['.............pr', '............prR', '.......g...prR.', '.......yy.prR..', '.......yyyg....', '.......wwgg....', '......wwwS.G...', '..gyywwwwwyyg..', '.....wwww......', '...yysSw.......', '...vgg.y.......', '..vVXG.y.......', '.vVX...g.......', 'ygX............', 'yG.............'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}

// ================================================================ what it looks like
// ---------------------------------------------------------------- Don't Stop: every hit leaves its mark on the enemy, and at the end they all go at once
const DS_TONES = {
  hero: ['#ffffff', '#ffe08a', '#ff8a2e', '#a02a18'], duelist: ['#ffffff', '#e2ccff', '#a868ff', '#4a2090'], archer: ['#ffffff', '#dcf8ac', '#86cc44', '#2c6420'],
  mage: ['#ffffff', '#c4f6ff', '#5ccaf2', '#2a5ab0'], healer: ['#ffffff', '#fff0b0', '#ffc040', '#9a5a10'],
};
// (a layer of their own over the fighters: a finisher that draws on a layer inside the effects' one wipes what was already on it)
const PRESS_TOP = {}, pressFx = (name, o) => Fx.kind(name, Object.assign(o, { hitBehind: PRESS_TOP }));
if (typeof View !== 'undefined') { const d0 = View.draw; View.draw = function (g, t) { const r = d0.apply(this, arguments); if (Fx.list.some(e => e.hitBehind === PRESS_TOP)) Lens.chunky(q => Fx.drawBehind(q, PRESS_TOP, t)); return r; }; }
// the middle of a fighter as it is drawn. For a floating enemy the usual point counts its height twice and can be far over its head, so the
// sprite itself says where, smoothed (its box jumps as the wings beat). [how far down the box the body is, where that is not the middle]
const PRESS_MID = { slamp: 0.78, cloudeel: 0.55, roof: 0.72 };
const pressMid = (V, u) => {
  const c = SigFx.body(V, u), v = V.of(u), s = v && v.art.floats && v.st; if (!s || !(s.h > 0) || !Number.isFinite(s.oy)) return c;
  const t = V.F ? V.F.t : 0, up = s.oy + s.h * (s.sc || 1) * (PRESS_MID[u.kind] || 0.5), m = v.pressUp; if (!m || t < m.t || t - m.t > 0.4) v.pressUp = { t, up }; else if (t > m.t) { m.up = lerp(m.up, up, 1 - Math.exp(-(t - m.t) / 0.15)); m.t = t; }
  return { x: c.x, y: v.y + Math.min(0, v.lift || 0) + v.pressUp.up };
};
const pressStruck = (V, ...a) => { const b0 = SigFx.body; SigFx.body = (V, u) => (SigFx.body = b0, pressMid(V, u)); try { return SigFx.struck(V, ...a); } finally { SigFx.body = b0; } };          // (its number comes off the same place)
// an effect stays with the one it hits (thrown up, pushed along) for as long as that one stands: e.x, e.y (or the end of a flight, e.x1, e.y1) follow it
const pressStay = (e, V, u, x, y) => { const c0 = pressMid(V, u), at = [c0.x, c0.y]; e.move = e => { if (u.down || !V.of(u)) return; const c = pressMid(V, u), dx = c.x - at[0], dy = c.y - at[1]; at[0] = c.x; at[1] = c.y; e[x] += dx; e[y] += dy; }; return e; };
const DsFx = {
  on(V, e) {
    const a = e.act, S = a.ds, u = a.actor, T = DS_TONES[u.kind], F = V.F, dir = V.dirOf(u), d = q => Math.max(0, q - F.t);
    if (e.kind === 'dsOpen') { Sfx.play('dsOpen'); return; }
    if (e.kind === 'dsEnd') {
      for (const G of S.groups) if (G.end == null) this.close(V, G, Math.max(e.t, S.nT || 0) + 0.09);
      if (e.n > 2) Sfx.play('dsLast', d(Math.max(e.t, S.nT || 0) + 0.09), e.n / DS.top);
      return;
    }
    const fly = a.move.ranged ? 0.1 : 0, t1 = e.t + fly, i = e.n - 1, c = this.at(V, e.unit, dir, u.kind);
    let G = S.groups[S.groups.length - 1];
    if (!G || G.u !== e.unit) { if (G && G.end == null) this.close(V, G, e.t); G = { u: e.unit, kind: u.kind, T, dir, L: [], end: null, seed: (e.unit.id * 7 + i) & 63 }; S.groups.push(G); G.fx = pressFx('dsMarks', { x: c.x, y: c.y, G, t0: e.t, life: 9 }); }
    G.L.push({ t: t1, i: G.L.length });
    if (fly) { const v = V.of(u), h = this.hand(V, u); pressFx('dsShot', { x0: h.x, y0: h.y, x1: c.x - dir * 6, y1: c.y + ((i * 7) % 11) - 5, T, who: u.kind, fly, t0: e.t, life: fly }); if (v) v.kick = { t0: e.t, amp: 1.2, dir: -dir }; }
    pressStruck(V, { unit: e.unit, dmg: e.dmg, killed: e.killed }, t1, u, 'tick', dir);
    { const v = V.of(e.unit); if (v) v.hit = { t0: t1, amp: 2 + i * 0.12, dir, fl: 0.35, up: i % 2 === 1 }; }
    V.lights.push({ x: c.x, y: c.y, r: 24 + i, col: IbFx.rgb(T[2]), a: 0.2, t0: t1, life: 0.12 }); V.shake = { t0: t1, amp: 1 + i * 0.1, dir, len: 0.1 };
    Sfx.play('dsHit', d(t1), { who: u.kind, n: i }); S.nT = t1; S.shown = e.n; S.was = e.n - 1;
    if (e.killed) this.close(V, G, t1 + 0.05);
  },
  // where the marks are on it: the middle, or on a long body so far to the front that their near end is where a weapon meets it
  IN: { hero: 22, duelist: 24, archer: 14, mage: 16, healer: 18 },
  at(V, u, dir, kind) { const c = pressMid(V, u), v = V.of(u); return { x: c.x - dir * Math.max(0, ((v && v.art.hitX) || 5) - this.IN[kind]), y: c.y }; },
  hand(V, u) { const v = V.of(u), dir = V.dirOf(u); return { x: (v ? v.x : u.x) + dir * 14, y: (v ? v.y : u.y) - 30 }; },
  close(V, G, t) { G.end = t; if (G.fx) G.fx.life = t - G.fx.t0 + 0.42; const c = this.at(V, G.u, G.dir, G.kind); if (G.L.length > 2) { V.lights.push({ x: c.x, y: c.y, r: 40, col: IbFx.rgb(G.T[2]), a: 0.34, t0: t, life: 0.25 }); V.shake = { t0: t, amp: 1.6 + G.L.length * 0.18, dir: G.dir, len: 0.2 }; const v = V.of(G.u); if (v && !G.u.down) v.hit = { t0: t, amp: 3 + G.L.length * 0.2, dir: G.dir, fl: 0.6 }; } },
  // the count, small, beside where the press is shown
  count(t, a, x, y) {
    const S = a.ds, N = t < S.nT ? S.was : S.shown; if (!N) return; const T = DS_TONES[a.actor.kind], age = t < S.nT ? 9 : t - S.nT, out = a.done ? clamp(1 - (t - S.endT - 0.25) / 0.2, 0, 1) : 1; if (out <= 0) return;
    const g = UI.g, s = String(N), n = age < 0.07 && uiMotion() ? 3 : 2, P = bigText(s, n, age < 0.05 ? '#ffffff' : T[1], { outline: INK, ow: 2 }), w = txtHits(N);
    g.save(); g.globalAlpha *= out; drawT(g, P, Math.round(x), Math.round(y - P.th / 2)); uiText(w, Math.round(x + P.tw + 4), Math.round(y + 4), { color: T[1], edge: 'line' }); g.restore();
  },
};
const txtHits = n => (n === 1 ? 'hit' : 'hits');
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // the marks on the enemy: one for each hit, in the fighter's own shape. They stay until the string is over, then fly apart
  dsMarks(q, e, u, dt) {
    const G = e.G, now = e.t0 + dt, T = G.T, ov = View.of(G.u), c = ov ? DsFx.at(View, G.u, G.dir, G.kind) : e; if (ov && !G.u.down) { e.x = c.x; e.y = c.y; }
    const X = e.x, Y = e.y, z = G.end != null && now >= G.end ? clamp((now - G.end) / 0.4, 0, 1) : 0;
    for (const h of G.L) { const s = now - h.t; if (s < 0) continue; DS_MARK[G.kind](q, X, Y, h.i, s, z, T, G); }
  },
  // what an archer, a mage or a healer sends for each press
  dsShot(q, e, u, dt) {
    const T = e.T, k = clamp(dt / e.fly, 0, 1), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k), a = Math.atan2(e.y1 - e.y0, e.x1 - e.x0), cs = Math.cos(a), sn = Math.sin(a);
    if (e.who === 'archer') { for (let s = -13; s <= 5; s++) { const X = Math.round(x + cs * s), Y = Math.round(y + sn * s); fxPx(q, X, Y, s > 2 ? T[0] : s < -9 ? T[2] : '#c89a62'); if (s > 1 && s < 4 || s < -10) { fxPx(q, X, Y - 1, s > 2 ? T[0] : T[1]); fxPx(q, X, Y + 1, s > 2 ? T[0] : T[1]); } } for (let s = 14; s < 34; s += 1) if (s % 3) fxPx(q, Math.round(x - cs * s), Math.round(y - sn * s), T[s < 22 ? 1 : 2]); return; }
    const R = e.who === 'mage' ? 5 : 4; for (let s = 0; s < 26; s++) { const w = R * (1 - s / 26); for (let o = -w; o <= w; o++) fxPx(q, Math.round(x - cs * s - sn * o), Math.round(y - sn * s + cs * o), s < 5 && Math.abs(o) < w - 1.5 ? T[0] : s < 11 ? T[1] : T[2]); }
  },
});
// one mark: q, the middle of the enemy, which one it is, how long it has been there, how far they have flown apart (0 to 1), the colours
const dsLine = (q, x0, y0, x1, y1, w, c, bend = 0) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), nx = -(y1 - y0) / n, ny = (x1 - x0) / n; for (let i = 0; i <= n; i++) { const u = i / n, b = bend * Math.sin(Math.PI * u), th = Math.max(1, Math.round(w * Math.sin(Math.PI * clamp(u, 0.08, 0.92)))), x = lerp(x0, x1, u) + nx * b, y = lerp(y0, y1, u) + ny * b; for (let k = 0; k < th; k++) fxPx(q, Math.round(x + nx * (k - (th - 1) / 2)), Math.round(y + ny * (k - (th - 1) / 2)), typeof c === 'function' ? c(u) : c); } };
const DS_MARK = {
  // Ash: cuts burning across it, each at another slant
  hero(q, X, Y, i, s, z, T) {
    const an = (i % 2 ? 1 : -1) * (0.45 + 0.3 * ((i >> 1) % 3)) + (i > 5 ? 0.14 : 0), L = 23 - (i % 3) * 2, go = clamp(s / 0.05, 0, 1), cs = Math.cos(an) * (i % 2 ? -1 : 1), sn = Math.sin(an) * (i % 2 ? -1 : 1), oy = [0, -6, 7, -11, 3, 10, -3, -8, 5, -13, 12, 1][i % 12];
    const off = z * z * 26, x0 = X - cs * L + cs * off, y0 = Y + oy - sn * L + sn * off, len = 2 * L * go * (1 - z), col = z > 0 && z < 0.2 || s < 0.07 ? T[0] : null;
    if (len < 1) return; const w = (s < 0.09 ? 4 : 2) * (z ? 1 - z * 0.5 : 1);
    if (!z || z < 0.5) dsLine(q, x0, y0 + 1, x0 + cs * len, y0 + sn * len + 1, w + 1, T[3], 4); dsLine(q, x0, y0, x0 + cs * len, y0 + sn * len, w, col || (p => (p > 0.3 && p < 0.7 ? T[1] : T[2])), 4);
  },
  // Simon: thrusts, long and thin, each with a glint where it went in
  duelist(q, X, Y, i, s, z, T, G) {
    const oy = [0, -8, 7, -14, 12, -4, 4, -11, 9, -17, 15, 1][i % 12], ox = [0, 3, -3, 5, 1, -5, 6, -2, 4, 0, -4, 2][i % 12], an = -oy * 0.02, d = G.dir, L = 26, go = clamp(s / 0.04, 0, 1), cs = Math.cos(an) * d, sn = Math.sin(an), off = z * z * 40;
    const x0 = X + ox - cs * L + cs * off, y0 = Y + oy - sn * L, len = (L * 1.75) * go * (1 - z * 0.8); dsLine(q, x0, y0 + 1, x0 + cs * len, y0 + sn * len + 1, 2, T[3]); dsLine(q, x0, y0, x0 + cs * len, y0 + sn * len, s < 0.07 ? 3 : 1, s < 0.07 || z && z < 0.2 ? T[0] : p => (p > 0.55 ? T[1] : T[2]));
    const r = s < 0.1 ? 7 : z ? Math.round(4 * (1 - z)) + 2 : 3; for (let k = -r; k <= r; k++) { const c = Math.abs(k) < r / 2 ? T[0] : T[1]; fxPx(q, Math.round(X + ox + off * cs), Math.round(Y + oy + k), c); fxPx(q, Math.round(X + ox + k + off * cs), Math.round(Y + oy), c); }
  },
  // Tess: arrows, standing in it
  archer(q, X, Y, i, s, z, T, G) {
    const oy = [0, -11, 9, -19, 17, -5, 5, -15, 13, -23, 21, 2][i % 12], ox = [2, 8, -3, 4, 9, -6, 6, -2, 3, 9, -1, 11][i % 12], an = oy * 0.03, d = G.dir, wob = s < 0.25 ? Math.sin(s * 70) * 2 * (1 - s / 0.25) : 0, cs = Math.cos(an) * d, sn = Math.sin(an);
    const x1 = X + d * ox - d * 34 * z, y1 = Y + oy + (z ? 60 * z * z - 30 * z : 0), L = 19 + (i % 3) * 3; if (z > 0.75 && i % 2) return;
    for (let k = 0; k <= L; k++) {
      const x = Math.round(x1 - cs * k), y = Math.round(y1 - sn * k + wob * k / L), hot = s < 0.06 || z && z < 0.15; fxPx(q, x, y + 1, '#1a1410'); fxPx(q, x, y, hot || k < 2 ? T[0] : k > L - 5 ? T[2] : '#d8b080');
      if (k > L - 5) { fxPx(q, x, y - 1, hot ? T[0] : T[1]); if (k % 2) fxPx(q, x, y + 1, T[2]); }
    }
    if (s < 0.1) { const r = Math.round(9 * (1 - s * 6)), x = Math.round(x1), y = Math.round(y1); for (let k = -r; k <= r; k++) { const c = Math.abs(k) < r / 2 ? T[0] : T[1]; fxPx(q, x, y + k, c); if (Math.abs(k) < r * 0.6) fxPx(q, x + k, y, c); } }
  },
  // Sophie: petals of light, a flower with one more petal for every hit
  mage(q, X, Y, i, s, z, T) {
    const an = (i * 5 % 12) / 12 * Math.PI * 2 - Math.PI / 2 + z * 0.9, r0 = 5 + z * z * 30, L = 15 * clamp(s / 0.06, 0, 1) * (1 - z * 0.7), cs = Math.cos(an), sn = Math.sin(an) * 0.92, w0 = (s < 0.08 ? 4 : 3) * (1 - z * 0.5);
    for (let k = 0; k <= L; k += 0.6) { const p = k / 15, w = w0 * Math.sin(Math.PI * Math.pow(p, 0.7)); for (let o = -w - 1; o <= w + 1; o += 0.6) { const e = Math.abs(o) > w; fxPx(q, Math.round(X + cs * (r0 + k) - sn * o), Math.round(Y + sn * (r0 + k) + cs * o), e ? T[3] : s < 0.07 || z && z < 0.2 ? T[0] : Math.abs(o) < w * 0.4 ? T[1] : T[2]); } }
  },
  // Celestia: rays, a sun with one more ray for every hit
  healer(q, X, Y, i, s, z, T) {
    const an = (i * 7 % 12) / 12 * Math.PI * 2 - Math.PI / 2, far = (i % 2 ? 21 : 26) * clamp(s / 0.06, 0, 1), r0 = 8 + z * z * 34, L = far * (1 - z * 0.8), cs = Math.cos(an), sn = Math.sin(an) * 0.92;
    for (let k = 0; k <= L; k += 0.7) { const w = (s < 0.08 ? 3.4 : 2.6) * (1 - k / Math.max(1, L)); for (let o = -w; o <= w; o += 0.7) fxPx(q, Math.round(X + cs * (r0 + k) - sn * o), Math.round(Y + sn * (r0 + k) + cs * o), s < 0.07 || z && z < 0.2 ? T[0] : k < L * 0.35 ? T[1] : k < L * 0.8 ? T[2] : T[3]); }
  },
};
if (typeof BoonPop !== 'undefined') { const e0 = BoonPop.event; BoonPop.event = function (V, e) {
  if (e.type === 'boonHit' && (e.kind === 'dontStop' || e.kind === 'dsOpen' || e.kind === 'dsEnd')) return DsFx.on(V, e);
  return e0.apply(this, arguments);
}; }
// ---- where to press. Ash's ring and Simon's needle are their own (js/main.js, js/partyfx.js). The others: one thing coming to one mark, over and over
const DsCue = {
  draw(t, a) {
    const k = a.actor.kind, at = View.cueSpot(), S = a.ds, T = DS_TONES[k], g = UI.g, B = a.blows, b = a.done ? null : B[a.bi]; if (t < a.t0 + 0.05) return;
    if (k === 'hero') { const c = View.toUI(View.contactAt(a).x, View.contactAt(a).y); return DsFx.count(t, a, c.x - 34, c.y - 44); }
    if (k === 'duelist') return DsFx.count(t, a, at.x - (a.ds.n > 9 ? 112 : 104), at.y - 2);
    const last = B.slice(0, a.bi).pop(), x = Math.round(at.x), y = Math.round(at.y + 6), pd = last && last.pressT != null ? t - last.pressT : 9;
    if (a.done && t > S.endT + 0.4) return;
    cueBox(x - 60, x + 60, y - 30, y + 16);
    if (k === 'mage') {          // her light bounces on the one key, lower and sooner each time
      cueKey(x, y + (pd < 0.05 ? 2 : pd < 0.1 ? 1 : 0), 21, { letter: 'q', now: b && t + CUE_AHEAD >= b.L, next: !!b, pd, grade: a.done && last ? last.grade : null }); if (pd < 0.24 && last.grade) cueBurst(x, y, 21, pd, last.grade);
      if (b) cueHop(t, B.map(q => q.L), B.map(() => ({ x, y })), 21, 0.5, 'light', 'wisp', B.slice(0, a.bi + 1));
    } else {          // Tess: arrowheads run along a string into the notch. Celestia: notes run along a line into her bell
      const X0 = x - 26, W = 92, px = 150, art = k === 'archer' ? shotLook({ id: 'bowShot' }).g : 'bell'; g.save();
      g.globalAlpha = 0.82; uiBox(X0 - 14, y - 10, W + 26, 21, '#0a0607'); g.globalAlpha = 1; uiBox(X0 - 13, y - 10, W + 24, 1, T[3]); uiBox(X0 - 13, y + 10, W + 24, 1, T[3]); uiBox(X0, y, W + 6, 1, T[3]);
      pressPut(art, X0, y, { how: pd < 0.06 ? '#ffffff' : k === 'archer' ? 'slot' : pd < 0.2 ? undefined : 'dim', rim: k === 'healer' && b && Math.abs(b.L - t) < pressWin(App.F, a, b).clean ? '#ffffff' : undefined });
      if (b) for (let i = a.bi; i < B.length; i++) { const dx = (B[i].L - t) * px; if (dx > W || dx < -12) continue; if (k === 'archer') pressPut(art, X0 + dx, y, { flip: true, al: i === a.bi ? 1 : 0.6 }); else { const r = i === a.bi ? 3 : 2, c = i === a.bi ? T[0] : T[2]; for (let j = -r; j <= r; j++) { const w = r - Math.abs(j); uiBox(X0 + dx - w, y + j, w * 2 + 1, 1, c); } } }
      if (a.done && last && last.grade !== 'clean' && last.grade !== 'good') uiBox(X0 - 6, y, 13, 1, '#e8503a');
      g.restore(); cueKey(X0 - 34, y, 15, { letter: 'act', now: b && Math.abs(b.L - t) < 0.05, next: !!b, pd });
    }
    DsFx.count(t, a, x - (k === 'mage' ? 70 : 128), y);
  },
};
if (typeof PartyFx !== 'undefined') { const u0 = PartyFx.drawUI; PartyFx.drawUI = function (t) { const a = App.F && App.F.act, r = a && a.ds && a.done ? undefined : u0.apply(this, arguments); if (a && a.ds) DsCue.draw(t, a); return r; }; }
if (typeof MageFx !== 'undefined') { const u0 = MageFx.drawUI; MageFx.drawUI = function () { if (App.F && App.F.act && App.F.act.ds) return; return u0.apply(this, arguments); }; }
// (the ring on the enemy is Ash's alone: the others have what is above)
if (typeof cueRing === 'function') { const c0 = cueRing, h0 = cueRingHit, own = a => a && a.ds && a.actor.kind !== 'hero'; cueRing = function (x, y, r, i, n, a) { if (own(a)) return; return c0.apply(this, arguments); }; cueRingHit = function (x, y, d, g, a) { if (own(a)) return; return h0.apply(this, arguments); }; }
// (the count stands where CLEAN and GOOD would: only a miss is written out)
if (typeof PressFeel !== 'undefined') { const p0 = PressFeel.pressed; PressFeel.pressed = function (a, b) { const r = p0.apply(this, arguments); if (a.ds && (b.grade === 'clean' || b.grade === 'good')) this.word = null; return r; }; }

// ---------------------------------------------------------------- Show Off: a fan of feathers opens behind them. Each clean press lights some of it. One press
// that isn't clean and it falls. All of it lit, the feathers fly at the enemy
const SO_EYE = { hero: ['#fff6c8', '#2a9ab0', '#10203a'], duelist: ['#ffe8a0', '#8a4af0', '#1a0a3a'], archer: ['#fff0a0', '#2ab0a0', '#0a2a3a'], mage: ['#fff4d0', '#ff7ac0', '#2a1a5a'], healer: ['#fffbe0', '#ff9a4a', '#5a2408'] };
const SO_N = 9;
const SoFx = {
  // a feather from (x, y) along angle a, L long: a stem, barbs and the eye near its tip. lit: 0 to 1. len: how much of it is still there
  feather(q, x, y, a, len, T, E, lit, k = 1, L = len) {
    const cs = Math.cos(a), sn = Math.sin(a), at = (s, o) => [Math.round(x + cs * s - sn * o), Math.round(y + sn * s + cs * o)], C = lit > 0.5 ? [T[1], T[2], T[3]] : [T[2], T[3], '#241a2c'], put = (s, o, c) => { const p = at(s, o); fxPx(q, p[0], p[1], c); };
    for (let s = 6; s < len; s += 0.8) { const u = s / L, w = (u < 0.45 ? 1 + 3 * u : u < 0.72 ? 2.4 + 9 * (u - 0.45) : 4.8 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.72) / 0.3, 2)))) * k; for (let o = -w; o <= w; o += 0.8) { const edge = Math.abs(o) > w - 1; put(s, o, edge ? C[2] : (Math.floor(s * 0.55 + Math.abs(o) * 0.8) & 1) ? C[1] : C[0]); } }
    for (let s = 0; s < Math.min(len, L * 0.7); s++) put(s, 0, lit > 0.5 ? T[0] : C[0]);
    const m = L * 0.78, R = 3.6 * k; if (len < m) return; for (let i = -R; i <= R; i += 0.7) for (let o = -R; o <= R; o += 0.7) { const d = Math.hypot(i, o * 1.15); if (d <= R) put(m + i, o, d > R - 1.1 ? (lit > 0.5 ? E[0] : C[1]) : d > R - 2.3 ? (lit > 0.5 ? E[1] : C[2]) : E[2]); }
  },
  root(V, u) { const v = V.of(u), d = V.dirOf(u); return v ? { x: v.x - d * 3, y: v.y + Math.min(0, v.lift || 0) - 17, d } : { x: u.x, y: u.y - 17, d }; },
  on(V, e) {
    const a = e.act, u = a.actor, d = q => Math.max(0, q - V.F.t);
    if (e.kind === 'soOpen') { a.show.fx = Fx.kind('soFan', { hitBehind: u, a, u, t0: e.t, life: 60 }); const c = this.root(V, u); V.lights.push({ x: c.x, y: c.y - 10, r: 44, col: IbFx.rgb(DS_TONES[u.kind][2]), a: 0.22, t0: e.t, life: 0.5 }); Sfx.play('soOpen'); return; }
    const X = a.show.fx; if (e.kind === 'soDrop') { if (X) { X.fall = e.t; X.life = e.t - X.t0 + 0.8; } Sfx.play('soDrop'); return; }
    const T = DS_TONES[u.kind], E = SO_EYE[u.kind], c = this.root(V, u), t1 = e.t + SO.late; if (X) { X.fly = e.t + 0.02; X.life = e.t - X.t0 + 0.14; }
    if (e.focus) V.num(u, null, 0, '+' + e.focus + ' FOCUS', 'haste', e.t + 0.2);
    Sfx.play('soFly', d(e.t));
    e.hits.forEach((h, j) => {
      const b = pressMid(V, h.unit); for (let i = 0; i < SO_N; i++) if (i % e.hits.length === j) { const an = this.angle(i, 1, c.d); pressFx('soDart', pressStay({ x0: c.x + Math.cos(an) * 26, y0: c.y + Math.sin(an) * 26, x1: b.x + ((i * 5) % 9) - 4, y1: b.y + ((i * 7) % 13) - 6, T, E, h: 12 + (i % 4) * 5, t0: e.t + 0.02 + i * 0.008, life: SO.late - 0.03 }, V, h.unit, 'x1', 'y1')); }
      pressFx('soEye', pressStay({ x: b.x, y: b.y, T, E, dir: V.dirOf(u), t0: t1, life: 0.95 }, V, h.unit, 'x', 'y')); V.lights.push({ x: b.x, y: b.y, r: 58, col: IbFx.rgb(T[2]), a: 0.36, t0: t1, life: 0.24 });
      pressStruck(V, h, t1, u, 'counter', V.dirOf(u)); const v = V.of(h.unit); if (v) v.hit = { t0: t1, amp: 5.5, dir: V.dirOf(u), fl: 1 };
    });
    if (e.hits.length) { V.shake = { t0: t1, amp: 4, dir: V.dirOf(u), len: 0.26 }; Sfx.play('soHit', d(t1)); }
  },
  // where feather i stands when the fan is open by k (0 to 1): folded, they all lie back
  angle(i, k, d) { const back = d > 0 ? -Math.PI * 0.86 : -Math.PI * 0.14, to = -Math.PI / 2 - d * 0.2 + (i / (SO_N - 1) - 0.5) * 2.7 * d; return lerp(back, to, k); },
};
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  soFan(q, e, u, dt, t) {
    const now = t != null ? t : e.t0 + dt, V = View, S = e.a.show, c = SoFx.root(V, e.u), T = DS_TONES[e.u.kind], E = SO_EYE[e.u.kind], mo = uiMotion(); if (e.u.down) return;
    if (S && !S.over && App.F && App.F.act !== e.a && now > e.t0 + 0.2) { S.over = true; e.fall = now; e.life = dt + 0.8; }
    const open = mo ? back(clamp(dt / 0.42, 0, 1), 1) : 1, vx = e.px == null || now <= e.pt ? e.vx || 0 : (c.x - e.px) / Math.max(1 / 120, now - e.pt); e.px = c.x; e.pt = now; e.vx = lerp(e.vx || 0, clamp(vx, -500, 500), 0.25);
    const P = fightPresses(e.a), share = e.fly ? 1 : P.length ? P.filter(b => b.grade === 'clean').length / P.length : 0, lean = mo ? clamp(e.vx * 0.0011, -0.5, 0.5) : 0, fall = e.fall ? now - e.fall : 0;
    // (the outer feathers first, so the middle ones lie on top)
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
      const g = [4, 3, 5, 2, 6, 1, 7, 0, 8].indexOf(i), lit = share > 0 && g < Math.round(share * SO_N) ? 1 : 0, L = (36 - Math.abs(i - 4) * 1.7) * Math.min(1, 0.35 + dt * 3); let a = SoFx.angle(i, open, c.d) - lean + (mo ? Math.sin(now * 3.2 + i * 0.7) * 0.03 : 0), x = c.x, y = c.y;
      if (e.fall) { const s = Math.max(0, fall - g * 0.03), side = i < 4 ? -c.d : c.d; if (s > 0.62) continue; a += side * s * 1.9; y += 90 * s * s; x += side * 16 * s; if (s > 0.42 && Math.floor(now * 30) % 2 && mo) continue; }
      SoFx.feather(q, x, y, a, L, T, E, e.fall ? 0 : lit, e.fly && now >= e.fly ? 0.8 : 1);
    }
  },
  // one feather flying: quill first, a line of light behind it
  soDart(q, e, u, dt) {
    e.move(e); const k = clamp(dt / e.life, 0, 1), at = z => [lerp(e.x0, e.x1, z * z * (1.6 - 0.6 * z)), lerp(e.y0, e.y1, z * z * (1.6 - 0.6 * z)) - e.h * 4 * z * (1 - z)], [x, y] = at(k), [x2, y2] = at(Math.min(1, k + 0.05)), a = k >= 0.95 ? Math.atan2(e.y1 - e.y0, e.x1 - e.x0) : Math.atan2(y2 - y, x2 - x), cs = Math.cos(a), sn = Math.sin(a);
    for (let s = -11; s <= 8; s += 0.8) { const w = s < 3 ? 2.6 * Math.sin(Math.PI * clamp((s + 11) / 15, 0, 1)) : 0.4; for (let o = -w; o <= w; o += 0.8) fxPx(q, Math.round(x + cs * s - sn * o), Math.round(y + sn * s + cs * o), s > 2 ? e.T[0] : Math.abs(o) < 1 ? e.E[0] : e.T[1]); }
    for (let i = 1; i < 14; i++) { const z = k - i * 0.03; if (z < 0) break; const [p, r] = at(z); fxPx(q, Math.round(p), Math.round(r), e.T[i < 6 ? 1 : 2]); if (i < 5) fxPx(q, Math.round(p), Math.round(r) + 1, e.T[2]); }
  },
  // where they meet they are one great feather: it drives in quill first, shivers, and comes apart from the tip down
  soEye(q, e, u, dt) {
    e.move(e); const T = e.T, E = e.E, mo = uiMotion(), L = 50, z = clamp((dt - 0.3) / 0.36, 0, 1), sh = mo && dt < 0.34 ? Math.sin(dt * 70) * 0.09 * Math.exp(-dt * 9) : 0, a = -Math.PI / 2 - e.dir * 0.62 + sh, off = 16 * Math.max(0, 1 - dt / 0.04) - 5, cs = Math.cos(a), sn = Math.sin(a), x = e.x + cs * off, y = e.y + sn * off;
    if (dt < 0.13) for (let i = 0; i < 9; i++) { const b = a + Math.PI + (i - 4) * 0.36, r0 = 3 + dt * 130, r1 = r0 + (i % 2 ? 7 : 12) * (1 - dt / 0.13); for (let r = r0; r < r1; r += 0.8) { const X = Math.round(e.x + Math.cos(b) * r), Y = Math.round(e.y + Math.sin(b) * r); fxPx(q, X, Y, T[0]); fxPx(q, X, Y + 1, T[2]); } }
    SoFx.feather(q, x, y, a, L * (1 - z), dt < 0.05 ? [T[0], T[0], T[0], T[1]] : T, E, 1, 2.1, L);
    if (z > 0) for (let i = 0; i < 30; i++) { const s = 0.3 + 0.7 * ((i * 7) % 30) / 30, w = dt - 0.3 - (1 - s) * 0.36; if (w <= 0) continue; const o = ((i * 11) % 19) - 9, X = e.x + cs * L * s - sn * o + e.dir * w * (6 + i % 9) + Math.sin(w * 9 + i) * 2, Y = e.y + sn * L * s + cs * o - 14 * w + 60 * w * w; for (let j = 0; j < 4; j++) fxPx(q, Math.round(X + cs * j), Math.round(Y + sn * j), j < 2 ? T[1] : T[2]); }
  },
});
if (typeof BoonPop !== 'undefined') { const e0 = BoonPop.event; BoonPop.event = function (V, e) { if (e.type === 'boonHit' && (e.kind === 'showOff' || e.kind === 'soOpen' || e.kind === 'soDrop')) return SoFx.on(V, e); return e0.apply(this, arguments); }; }
// ---- turning it on: under the name of the skill being aimed (Q, X on a controller, or a click on it)
const soMenu = () => {
  const can = M => M.mode === 'target' && M.pick && M.pick.choice && App.F && App.F.phase === 'menu' && !App.auto && showCan(App.F, App.F.turn, M.pick.choice);
  const flip = M => { const c = M.pick.choice; c.show = !c.show; M.soT = UIA.now(); Sfx.play(c.show ? 'soTick' : 'uiBack'); };
  const draw0 = Menu.draw; Menu.draw = function (t) {
    if (!carded) { carded = true; card(); } const r = draw0.apply(this, arguments); this.soR = null; if (!can(this) || !this.pick.button) return r;
    const on = !!this.pick.choice.show, B = this.pick.button, u = App.F.turn, T = DS_TONES[u.kind] || DS_TONES.hero, g = UI.g, x = B[0] + 8, y = B[1] + 36, age = this.soT != null ? UIA.now() - this.soT : 9, w = 112, hov = App.mouse && App.mouse[0] >= x && App.mouse[0] < x + w && App.mouse[1] >= y && App.mouse[1] < y + 18;
    slab(g, x + 2, y + 2, w, 17, 6, '#05040a'); slab(g, x, y, w, 17, 6, on ? T[3] : hov ? '#2a2026' : 'rgba(14,10,11,0.9)'); if (on) { g.fillStyle = T[1]; g.fillRect(x + 6, y, w - 2, 1); }
    cueKey(x + 13, y + 8, 13, { letter: 'q', next: true, now: age < 0.08 }); uiText('SHOW OFF', x + 27, y + 12, { color: on ? '#ffffff' : hov ? CREAM : '#a89c94', edge: 'line' }); uiText(on ? 'ON' : 'OFF', x + w - 8, y + 12, { color: on ? T[1] : '#7a6e6a', edge: 'line', align: 'right' });
    this.soR = [x, y, w, 18]; if (typeof Tips !== 'undefined') Tips.add(x, y, w, 18, 'SHOW OFF ' + (on ? 'ON' : 'OFF'), BOONS.showOff.text);
    if (on) { const D = uiMotion() ? clamp(age / 0.2, 0, 1) : 1; for (let i = 0; i < 5; i++) SoFx.feather(g, x + w + 6, y + 14, -Math.PI / 2 + (i - 2) * 0.42 * D, 15, T, SO_EYE[u.kind], 1, 0.5); }
    return r;
  };
  const key0 = Menu.key; Menu.key = function (code) { if (code === 'KeyQ' && can(this)) { flip(this); return true; } return key0.apply(this, arguments); };
  const click0 = Menu.click; Menu.click = function (x, y, b) { const R = this.soR; if (!b && R && can(this) && x >= R[0] && x < R[0] + R[2] && y >= R[1] && y < R[1] + R[3]) { flip(this); return; } return click0.apply(this, arguments); };
  // the card of the enemy aimed at counts it in: clean, it is that much more (put on at the first draw: js/foresee.js, which works the numbers out, is loaded later)
  const card = () => { const pd0 = Menu.predict; Menu.predict = function (m, u) { const r = pd0.apply(this, arguments); return u && u.side === 'enemy' && can(this) && this.pick.choice.show && this.pick.move === m ? r.map(v => Math.round(v * (1 + modsOf(App.F, App.F.turn).showOff))) : r; }; }; let carded = false;
  const pr0 = Menu.prompt; Menu.prompt = function () { if (can(this) && this.pick.choice.show) return 'Show Off is on: ' + (this.pick.move.string ? 'half the time for the keys' : 'press windows are half as wide') + '. With every press CLEAN: 50% more damage, cost refunded'; return pr0.apply(this, arguments); };
};
if (typeof Menu !== 'undefined') soMenu();

// ---------------------------------------------------------------- Standoff: the picture closes to a strip, the two sides stand dark against a low band of light, and nothing
// moves but a dry leaf. Then white behind them, and a line of light from one side to the other. In time, it goes through every enemy
const SD_POSE = { hero: ['gatherA63', 'cutA', 'followA'], duelist: ['glG63', 'gl', 'glF62'], archer: ['qdNock2', 'qdLoose2', 'qdLooseF2'], mage: ['wbW163', 'wbT1c62', 'wbT1c62'], healer: ['tollUp62', 'toll', 'tollDn62'] };
const SD_T = ['#ffffff', '#fff0c0', '#ffc860', '#a85420', '#2a1008'];
const SdFx = {
  // how tall each is in the strip (a floating one: as high as its sprite reaches when they come to a stop)
  tall: v => { const a = SdFx.of(), s = v.st, h = v.art.camTall || (v.art.tall || 50) + (v.art.floats ? 40 : 0); if (!a || !v.art.floats || !s || !(s.h > 0)) return Math.min(112, h); if (v.sdA !== a) { v.sdA = a; v.sdTall = clamp(8 - s.oy, 60, 150); } return v.sdTall; },
  of() { const F = typeof App !== 'undefined' && App.F, a = F && F.act; return a && a.stand ? a : null; },
  // how closed the strip is
  k(a, t) { const S = a.stand, mo = uiMotion(), on = mo ? smooth(clamp((t - a.t0) / SD.in, 0, 1)) : 1; if (!S.res) return on; const s = t - S.resT - (S.res === 'first' ? 0.34 : S.res === 'early' ? 0.26 : 0.2); return on * (1 - (mo ? smooth(clamp(s / 0.26, 0, 1)) : s > 0 ? 1 : 0)); },
  line(a, t) { const S = a.stand; return S.lit ? (S.res === 'late' ? 0 : S.res ? Math.max(0, 1 - (t - S.resT) / 0.2) : 1 - 0.75 * clamp((t - S.flash) / S.win, 0, 1)) : 0; },
  on(V, e) {
    const a = e.act, S = a.stand, d = q => Math.max(0, q - V.F.t); if (e.kind === 'sdOpen') { Sfx.play('sdHush'); return; } if (e.kind === 'sdFlash') { Sfx.play('sdFlash'); return; }
    if (e.res === 'late') return; if (e.res === 'early') { Sfx.play('sdEarly'); e.hits.forEach((h, j) => { const v = V.of(h.unit); if (v) v.kick = { t0: e.t + 0.06 * j, amp: 5, dir: V.dirOf(h.unit) }; V.num(h.unit, null, 0, 'NEXT TURN SOONER', 'haste', e.t + 0.3 + 0.06 * j); }); return; }
    if (typeof glossMet === 'function' && e.hits.some(h => h.less)) glossMet('pushFull'); Sfx.play('sdDraw'); V.shake = { t0: e.t + 0.05, amp: 4, dir: 1, len: 0.24 };
    e.hits.forEach((h, j) => {
      const b = pressMid(V, h.unit), v = V.of(h.unit), T = e.t + 0.05 + 0.05 * j; pressFx('sdCut', { x: b.x, y: b.y, on: () => pressMid(V, h.unit), L: clamp(26 + (v ? v.art.tall || 50 : 50) * 0.32, 34, 66), a: [-0.5, 0.42, -0.24, 0.6][j % 4], t0: T, life: 0.5 }); V.lights.push({ x: b.x, y: b.y, r: 48, col: [255, 214, 140], a: 0.34, t0: T, life: 0.22 });
      if (v) v.hit = { t0: T, amp: 6, dir: 1, fl: 1 }; Sfx.play('sdHit', d(T), j); V.num(h.unit, null, 0, h.n <= 1e-9 ? 'PUSH LIMIT REACHED' : h.less ? 'PUSHED BACK A LITTLE' : 'TURN PUSHED BACK', 'slow', T + 0.16);
    });
  },
  // behind the fighters: the dark, a low band of light, and white at the flash
  back(g, t, a) {
    const S = a.stand, k = this.k(a, t), mo = uiMotion(), s = S.lit ? t - S.flash : -1; if (k <= 0) return; const w = clamp((t - a.t0) / 1.2, 0, 1), y = FIGHT_Y - 34, X = -LPAD, W = AW + LPAD * 2;
    g.save(); g.globalAlpha = 0.78 * k; g.fillStyle = '#0c0610'; g.fillRect(X, -LPAD, W, AH + LPAD * 2);
    const G = g.createLinearGradient(0, y - 84, 0, y + 62), q = (s >= 0 ? 0.95 : 0.5 + 0.35 * w) * k; g.globalAlpha = 1; for (const [p, al, c] of [[0, 0, '255,130,60'], [0.3, 0.3, '255,140,64'], [0.5, 0.82, '255,196,112'], [0.58, 1, '255,226,160'], [0.66, 0.62, '255,166,84'], [1, 0, '255,110,50']]) G.addColorStop(p, `rgba(${c},${(al * q).toFixed(3)})`);
    g.fillStyle = G; g.fillRect(X, y - 84, W, 146);
    if (mo && s >= 0) { const f = s < 0.09 ? 1 : Math.max(0, 1 - (s - 0.09) / 0.22) * 0.8; if (f > 0) { g.globalAlpha = f * k; g.fillStyle = '#fff4d8'; g.fillRect(X, -LPAD, W, AH + LPAD * 2); } }
    g.restore();
  },
  // how dark the fighters are against it (0 to 1): they are lit again as they strike
  sil(a, t) { const S = a.stand; return this.k(a, t) * (S.res === 'first' ? Math.max(0, 1 - (t - S.resT) / 0.1) : 1); },
  // over them: the leaf, and the line
  front(g, t, a) {
    const S = a.stand, k = this.k(a, t), mo = uiMotion(), s = S.lit ? t - S.flash : -1; if (k <= 0) return;
    const L = this.line(a, t), y0 = FIGHT_Y - 27, H = View.vis || [], hx = Math.max(...H.filter(v => v.u.side === 'hero' && !v.u.down).map(v => v.x)), ex = Math.max(...H.filter(v => v.u.side === 'enemy' && !v.u.down).map(v => v.x));
    Lens.chunky(q => {
      if (mo && !S.lit) {          // a dry leaf goes over between the two sides
        const u = t - a.t0, x = lerp(hx, ex, 0.06) + u * 74, y = FIGHT_Y - 52 + Math.sin(u * 5.2) * 9 + u * 16, r = u * 4.4, cs = Math.cos(r), sn = Math.sin(r) * 0.5; for (let i = -7; i <= 7; i += 0.6) { const w = 3.4 * (1 - i * i / 49); for (let o = -w; o <= w; o += 0.6) fxPx(q, Math.round(x + i * cs - o * sn), Math.round(y + i * sn + o * cs), Math.abs(o) < 0.5 ? '#3a1608' : o < 0 ? '#c86a2c' : '#84401c'); }
      }
      if (L > 0 && Number.isFinite(hx) && Number.isFinite(ex)) {
        const x0 = hx + 16, x1 = AW + 30, go = mo ? clamp(s / 0.07, 0, 1) : 1, w = 3.2 * L, X = lerp(x0, x1, go), broke = S.res === 'early'; if (broke) return;
        for (let x = Math.round(x0); x < X; x++) { const p = (x - x0) / (x1 - x0), h = Math.max(0.5, w * Math.pow(Math.sin(Math.PI * clamp(p, 0.02, 0.98)), 0.5)), n = Math.round(h); for (let j = -n - 1; j <= n + 1; j++) fxPx(q, x, y0 + j, Math.abs(j) <= n * 0.5 ? SD_T[0] : Math.abs(j) <= n ? SD_T[1] : SD_T[2]); }
      }
    });
  },
  // how high each bar is: the strip just holds everyone (at the end of the camera's push)
  bars() {
    const L = View.vis.filter(v => !v.u.down && !v.u.off), c = View.camTarget(App.F.t + 9), at = y => AH / 2 + (y - c.y) * c.z; if (!L.length) return [80, 80];
    return [clamp(Math.min(...L.map(v => at(v.y - this.tall(v)))) - 8, 72, 126), clamp(AH - Math.max(...L.map(v => at(v.y))) - 12, 62, 104)];
  },
  // the two bars, what to do, and the key
  ui(t, a) {
    const S = a.stand, k = this.k(a, t), g = UI.g; if (k <= 0) return; const [T0, B0] = S.bars || (S.bars = this.bars()), T = Math.round(T0 * k), low = Math.max(...View.vis.filter(v => !v.u.down && !v.u.off).map(v => View.toUI(v.x, v.y).y)), B = Math.round(clamp(AH - low - 9, 40, B0) * k), lit = S.lit && !S.res, X = AW / 2;
    g.fillStyle = '#060309'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, T + LPAD); g.fillRect(-LPAD, AH - B, AW + LPAD * 2, B + LPAD); g.fillStyle = S.res === 'early' ? '#c8482e' : lit ? '#fff4d0' : '#b07838'; g.fillRect(-LPAD, T - 1, AW + LPAD * 2, 1); g.fillRect(-LPAD, AH - B, AW + LPAD * 2, 1);
    if (k < 0.9) return; uiText('STANDOFF', X, T - 12, { font: 'M', color: HY.gold, align: 'center', edge: 'line' });
    const y = Math.round(AH - B / 2) - 1, word = S.res === 'first' ? ['IN TIME', HY.gold] : S.res === 'early' ? ['TOO EARLY', '#ff7a5e'] : S.res === 'late' ? ['TOO LATE', '#a89c94'] : lit ? ['NOW', '#ffffff'] : ['WAIT FOR THE FLASH', '#d8c8b8'], pd = S.at != null ? t - S.at : 9;
    cueKey(X - 58, y, lit ? 25 : 21, { letter: 'act', now: lit, next: !S.res, pd, grade: S.res === 'first' ? 'clean' : S.res ? 'miss' : null }); uiText(word[0], X - 34, y + 4, { font: 'M', color: word[1], edge: 'line' });
  },
  pose(v, t, a) {
    const S = a.stand, P = SD_POSE[v.u.kind], A = v.art; if (!P || !P.every(p => A.poses[p])) return null; const on = Math.min(0.3, SD.still * 0.5), K = [{ t: a.t0 + on, pose: P[0], in: on, ease: 'out' }];
    if (S.res === 'first') K.push({ t: S.resT + 0.05, pose: P[1], in: 0.05, ease: 'in' }, { t: S.resT + 0.14, pose: P[2], in: 0.08, ease: 'out' }, { t: S.resT + SD.first, pose: A.rest, in: 0.36 }); else if (S.res) K.push({ t: S.resT + 0.3, pose: A.rest, in: 0.28 });
    return Object.assign({}, poseAt(K, A.poses, A.rest, t));
  },
};
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // the line, gone through one of them: one long straight cut, white, that thins and slides on
  sdCut(q, e, u, dt) {
    const at = e.on && e.on() || e, X = at.x, Y = at.y, o = clamp(dt / 0.05, 0, 1), z = clamp((dt - 0.12) / 0.38, 0, 1), cs = Math.cos(e.a), sn = Math.sin(e.a), L = e.L || 40, from = -L + 2 * L * z * z, to = -L + 2 * L * o, w0 = 0.1 * L * (1 - z) + 0.4;
    for (let k = from; k <= to; k += 0.7) { const p = 1 - Math.pow(k / L, 2), w = w0 * p; for (let j = -w - 1.4; j <= w + 1.4; j += 0.7) { const d = Math.abs(j); fxPx(q, Math.round(X + cs * k - sn * j), Math.round(Y + sn * k + cs * j), d > w + 0.6 ? SD_T[4] : d > w * 0.66 ? SD_T[2] : d > w * 0.36 ? SD_T[1] : SD_T[0]); } }
    if (dt > 0.04) for (let i = 0; i < 8; i++) { const s = dt - 0.04, b = e.a + (i % 2 ? 1 : -1) * (0.25 + i * 0.05), v = 60 + i * 14, x = X + cs * (i * 6 - 20) + Math.cos(b) * v * s, y = Y + sn * (i * 6 - 20) + Math.sin(b) * v * s + 130 * s * s; if (s < 0.3 + i * 0.015) { fxPx(q, Math.round(x), Math.round(y), SD_T[s < 0.1 ? 0 : 2]); fxPx(q, Math.round(x) + 1, Math.round(y), SD_T[s < 0.1 ? 1 : 3]); } }
  },
});
if (typeof BoonPop !== 'undefined') { const e0 = BoonPop.event; BoonPop.event = function (V, e) { if (e.type === 'boonHit' && (e.kind === 'standoff' || e.kind === 'sdOpen' || e.kind === 'sdFlash')) return SdFx.on(V, e); return e0.apply(this, arguments); }; }
if (typeof View !== 'undefined') {
  const po0 = View.poseOf, ct0 = View.camTarget, sb0 = View.drawSlowBack, sh0 = View.sceneHide;
  View.poseOf = function (v, t) {
    const a = SdFx.of(), S = a && a.stand; if (!S || v.u.down) return po0.apply(this, arguments);
    if (v.u.side === 'hero') { const r = po0.apply(this, arguments), p = SdFx.pose(v, t, a); if (p) { r.p = p; r.smear = null; } return r; }
    // (the enemies come to a stop, and catch up with themselves afterwards)
    const end = S.res ? S.resT : Infinity, still = x => a.t0 + 0.2 * (1 - Math.exp(-Math.max(0, x - a.t0) / 0.2)), tt = t < end ? still(t) : lerp(still(end), t, smooth(clamp((t - end) / 0.5, 0, 1))); return po0.call(this, v, tt);
  };
  View.camTarget = function (t) {
    const a = SdFx.of(); if (!a) return ct0.apply(this, arguments); const L = this.vis.filter(v => !v.u.down && !v.u.off); if (!L.length) return ct0.apply(this, arguments);
    const S = a.stand, x0 = Math.min(...L.map(v => v.x)) - 34, x1 = Math.max(...L.map(v => v.x + (v.u.side === 'enemy' ? Math.min(90, v.art.wide || 34) : 0))) + 16, tall = Math.max(50, ...L.map(SdFx.tall)), low = Math.max(...L.map(v => v.y)) + 10, top = Math.min(...L.map(v => v.y - SdFx.tall(v))), air = Math.max(50, ...L.filter(v => v.art.floats).map(v => low - v.y + SdFx.tall(v))), hold = uiMotion() ? 0.14 * clamp((t - a.t0) / 1.3, 0, 1) : 0, z = clamp(Math.min((AW - 16) / (x1 - x0), 198 / tall, 214 / air), 1, 1.75) * (1 + (S.res ? 0 : hold));
    return { x: (x0 + x1) / 2, y: Math.min((top + low) / 2 + 6 / z, AH + LPAD - 116 / z), z };          // (the strip in the middle of the screen, the bars over whatever is past the end of the field)
  };
  View.drawSlowBack = function (g, t) { const r = sb0.apply(this, arguments), a = SdFx.of(); if (a) SdFx.back(g, t, a); return r; };
  View.sceneHide = function (F, t) { const h = sh0 ? sh0.apply(this, arguments) || 0 : 0, a = F && F.act && F.act.stand && F.act; return a ? Math.max(h, SdFx.k(a, t)) : F && F.intro && F.mods.standoff && !F.standDone && standOk(F) && !(typeof Coach !== 'undefined' && Coach.holds(F)) ? 1 : h; };          // (and it does not slide in just before)
}
// (dark against it, lit only on the side that faces the others)
if (typeof Light !== 'undefined') { const l0 = Light.at; Light.at = function (x) { const r = l0.apply(this, arguments), a = SdFx.of(), F = App.F; if (!a || !r) return r; const k = SdFx.sil(a, F.t), L = F.units.filter(u => !u.down && u.side === 'hero'), mid = Math.max(...L.map(u => u.x)) + 20, left = x < mid; return Object.assign({}, r, { shade: Math.max(r.shade || 0, 0.8 * k), rimL: lerp(r.rimL || 0, left ? 0 : 1, k), rimR: lerp(r.rimR || 0, left ? 1 : 0, k) }); }; }
if (typeof HeroFx !== 'undefined') { const f0 = HeroFx.drawFlash; HeroFx.drawFlash = function (g, t) { const a = SdFx.of(); if (a) SdFx.front(g, t, a); return f0.apply(this, arguments); }; }
if (typeof PartyFx !== 'undefined') { const u0 = PartyFx.drawUI; PartyFx.drawUI = function (t) { const a = SdFx.of(); if (a) { SdFx.ui(t, a); return; } return u0.apply(this, arguments); }; }
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const k = d0.apply(this, arguments), a = SdFx.of(); return a && App.screen === 'fight' ? k * (a.stand.res ? 0.7 : 0.12) : k; }; }

// ================================================================ sounds
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // the string opens: a breath drawn in, and two quick ticks
  dsOpen(S, t) { S.swell(t, 0.3, { f0: 300, f1: 3400, gain: 0.09 }); S.burst(t + 0.14, { dur: 0.012, f: 3200, q: 4, gain: 0.1 }); S.burst(t + 0.28, { dur: 0.012, f: 4200, q: 4, gain: 0.12 }); },
  // one hit of it, a little sharper and higher each time (o.n: which)
  dsHit(S, t, o = {}) {
    const n = o.n || 0, w = o.who || 'hero', up = 1 + n * 0.045;
    S.thump(t, { f0: 150 * up, f1: 60, dur: 0.08, gain: 0.2 });
    if (w === 'hero') { S.burst(t, { dur: 0.04, f: 2200 * up, q: 0.9, gain: 0.2 }); S.fire(t, { dur: 0.16, f0: 500, fp: 2600 * up, f1: 600, gain: 0.09, attack: 0.008, peak: 0.15, hold: 0.05 }); }
    else if (w === 'duelist') { S.ring(t, { f: 1900 * up, dur: 0.18, gain: 0.05, parts: [1, 2.41] }); S.burst(t, { dur: 0.02, f: 6000, type: 'highpass', gain: 0.12 }); }
    else if (w === 'archer') { S.burst(t, { dur: 0.03, f: 1100 * up, q: 2, gain: 0.24 }); S.tone(t, 0.07, { type: 'triangle', f0: 320 * up, f1: 200, gain: 0.09 }); }
    else if (w === 'mage') { S.pluck(t, { f: 660 * up, gain: 0.06, dur: 0.22 }); S.noise(t, 0.09, { filter: 'highpass', f0: 5200, f1: 8000, gain: 0.05 }); }
    else S.ring(t, { f: 880 * up, dur: 0.34, gain: 0.07, parts: [1, 2.01, 3] });
  },
  // a fan snaps open; turned on in the menu; it falls; the feathers go; they strike
  soOpen(S, t) { for (let i = 0; i < 6; i++) S.burst(t + i * 0.028, { dur: 0.018, f: 1800 + i * 420, q: 2.5, gain: 0.09 + i * 0.012 }); S.swish(t, { dur: 0.3, f0: 500, fp: 3600, f1: 1400, q: 1, gain: 0.1, peak: 0.5 }); S.ring(t + 0.17, { f: 1568, dur: 0.5, gain: 0.035, parts: [1, 1.5, 2] }); },
  soTick(S, t) { S.burst(t, { dur: 0.014, f: 2400, q: 3, gain: 0.1 }); S.burst(t + 0.04, { dur: 0.014, f: 3200, q: 3, gain: 0.1 }); S.pluck(t + 0.06, { f: 1175, gain: 0.05, dur: 0.3 }); },
  soDrop(S, t) { for (let i = 0; i < 5; i++) S.noise(t + i * 0.07, 0.09, { filter: 'bandpass', f0: 1500 - i * 200, f1: 700, q: 1.2, gain: 0.06 }); S.tone(t, 0.32, { type: 'triangle', f0: 392, f1: 233, gain: 0.05 }); },
  soFly(S, t) { S.swish(t, { dur: 0.24, f0: 900, fp: 5200, f1: 2400, q: 1.4, gain: 0.16, peak: 0.8 }); },
  soHit(S, t) { S.thump(t, { f0: 210, f1: 40, dur: 0.26, gain: 0.42 }); S.burst(t, { dur: 0.08, f: 3000, f1: 900, q: 0.8, gain: 0.3 }); for (const [i, f] of [[0, 784], [1, 988], [2, 1175], [3, 1568]]) S.ring(t + 0.012 * i, { f, dur: 0.6, gain: 0.04, parts: [1, 2.01, 3] }); },
  // the standoff: wind and one thin held note; the flash; the draw, and the line going through each; too early
  sdHush(S, t) { S.noise(t, 1.5, { filter: 'bandpass', f0: 420, f1: 700, q: 0.7, gain: 0.07 }); S.ring(t + 0.05, { f: 1976, dur: 1.6, gain: 0.012, parts: [1, 1.006] }); S.thump(t, { f0: 90, f1: 38, dur: 0.4, gain: 0.3 }); S.thump(t + 0.52, { f0: 84, f1: 38, dur: 0.3, gain: 0.2 }); },
  sdFlash(S, t) { S.burst(t, { dur: 0.02, f: 6200, q: 1.2, gain: 0.3 }); S.ring(t, { f: 2637, dur: 0.7, gain: 0.07, parts: [1, 1.5, 2.02, 3.01] }); S.swish(t, { dur: 0.16, f0: 1800, fp: 7000, f1: 3200, q: 1.2, gain: 0.2, peak: 0.3 }); },
  sdDraw(S, t) { S.swish(t, { dur: 0.2, f0: 700, fp: 5200, f1: 1500, q: 1.1, gain: 0.3, peak: 0.35 }); S.ring(t + 0.02, { f: 1318, dur: 0.6, gain: 0.05, parts: [1, 2.76, 5.4] }); S.thump(t + 0.04, { f0: 190, f1: 36, dur: 0.3, gain: 0.44 }); },
  sdHit(S, t, j = 0) { S.burst(t, { dur: 0.05, f: 3400 + 300 * j, f1: 1100, q: 0.9, gain: 0.24 }); S.ring(t, { f: 1760 * Math.pow(1.12, j), dur: 0.35, gain: 0.03, parts: [1, 2.7] }); },
  sdEarly(S, t) { S.burst(t, { dur: 0.05, f: 900, f1: 300, q: 1.4, gain: 0.26 }); S.tone(t, 0.3, { type: 'square', f0: 196, f1: 131, gain: 0.05 }); S.thump(t + 0.02, { f0: 120, f1: 40, dur: 0.28, gain: 0.34 }); },
  // it is over, and every mark goes at once (k: how much of the string was made)
  dsLast(S, t, k = 0.5) { S.thump(t, { f0: 190, f1: 42, dur: 0.24, gain: 0.26 + 0.16 * k }); S.burst(t, { dur: 0.09, f: 2600, f1: 700, q: 0.7, gain: 0.2 + 0.12 * k }); S.ring(t + 0.01, { f: 1245 * (1 + 0.3 * k), dur: 0.5, gain: 0.05, parts: [1, 2.76, 5.4] }); },
});
