'use strict';
// THE TWO WHO STAYED (area 3 act 3, an elite, plan 54 section 4): their moves, kit, rule, mind and test fights (data and engine only). Drawn in
// js/foes/twostayed.js. Every name of their own starts with tws.
//
// Two people who went in together and wouldn't leave each other. He's gold, she's pale blue, and all that's left of them is fire. They're still dancing.
//
// THEIR RULE: TOGETHER.
//  - they tie the two of you on the stage who are closest (the best bond) with a thread: what one takes from them, the other feels TWS_SHARE of;
//  - swap either one out and the thread breaks. They'll tie another with Yours and Mine;
//  - a block by the one who's hit keeps it off the other too.
//
//   twsHand    Hand in Hand    They run at you with their arms out between them (1.2), and come round and do it again (1.85).
//   twsBack    Back to Back    Round and round, through all of you (1.4, 1.58, 1.76).
//   twsStep    Step for Step   His foot (1.0), her foot (1.3), and both (1.75).
//   twsYours   Yours and Mine  A thread each (1.25, 1.75). Whoever they're for are tied.
//   twsCatch   Catch Me        He throws her, and she comes down on you (1.6).
//   twsWait    Wait for Me     She goes first (1.0). He's late (1.9).
//   twsDance   One More Dance  Under half: round and round whoever they come to. Three turns (1.8, 2.26, 2.72), two more (3.42, 3.88) and a hard one (4.5).

const TWS_SHARE = 0.45;
Object.assign(MOVES, {
  twsHand: {
    name: 'Hand in Hand', who: 'twostayed', reach: 26, delay: 1.1,
    lead: [[0.36, 'tsTurnTo', 0.34], [0.7, 'tsReady', 0.3], [0.98, 'tsRunA', 0.22]],
    blows: [{ at: 1.2, input: 'guard', wt: 6, str: 0.8, keys: [[0, 'tsLine', 0.2, 'lin'], [0.16, 'tsLineF', 0.16, 'out']] }, { at: 1.85, input: 'guard', wt: 7, str: 0.95, keys: [[-0.28, 'tsRound', 0.24], [0, 'tsLineB', 0.24, 'in'], [0.16, 'tsLineBF', 0.16, 'out']] }],
    tail: [[0.4, 'tsLineBF', 0], [1.06, 'tsHome', 0.6, 'lin'], [1.4, 'idle', 0.34]], end: 1.42,
  },
  twsBack: {
    name: 'Back to Back', who: 'twostayed', reach: 46, spread: 'sweep', planted: true, delay: 1.1,
    lead: [[0.4, 'tsTurnTo', 0.36], [0.86, 'tsBack', 0.42], [1.16, 'tsBackB', 0.28]],
    blows: [1.4, 1.58, 1.76].map((at, i) => ({ at, input: 'guard', wt: 6, str: 0.75, slot: i, pass: 0, keys: [[0, ['tsSpinA', 'tsSpinB', 'tsSpinC'][i], i ? 0.17 : 0.2, i ? 'lin' : 'in']] })),
    tail: [[0.24, 'tsSpinF', 0.2, 'out'], [0.9, 'tsHome', 0.58, 'lin'], [1.24, 'idle', 0.34]], end: 1.26,
  },
  twsStep: {
    name: 'Step for Step', who: 'twostayed', reach: 34, delay: 1.1,
    lead: [[0.36, 'tsTurnTo', 0.32], [0.78, 'tsKickA', 0.36]],
    blows: [{ at: 1.0, input: 'guard', wt: 4, str: 0.5, keys: [[0, 'tsKick', 0.16, 'in']] }, { at: 1.3, input: 'guard', wt: 4, str: 0.5, keys: [[-0.12, 'tsKickB', 0.14], [0, 'tsKick2', 0.12, 'in'], [0.12, 'tsKick2F', 0.12, 'out']] }, { at: 1.75, input: 'guard', wt: 8, str: 0.95, big: true, keys: [[-0.2, 'tsKickC', 0.2], [0, 'tsKick3', 0.16, 'in'], [0.14, 'tsKick3F', 0.14, 'out']] }],
    tail: [[0.4, 'tsKick3F', 0], [1.04, 'tsHome', 0.58, 'lin'], [1.38, 'idle', 0.34]], end: 1.4,
  },
  twsYours: {
    name: 'Yours and Mine', who: 'twostayed', ranged: true, spread: 'row', delay: 1, ties: true,
    lead: [[0.44, 'tsTurnTo', 0.4], [0.94, 'tsPull', 0.44]],
    blows: [{ at: 1.25, input: 'guard', wt: 5, mag: 0.7, keys: [[-0.14, 'tsCast', 0.14, 'in'], [0.06, 'tsCast', 0]] }, { at: 1.75, input: 'guard', wt: 5, mag: 0.7, keys: [[-0.32, 'tsPullB', 0.18], [-0.14, 'tsCastB', 0.14, 'in'], [0.06, 'tsCastB', 0]] }],
    tail: [[0.4, 'tsCastB', 0], [0.9, 'idle', 0.46]], end: 0.95,
  },
  twsCatch: {
    name: 'Catch Me', who: 'twostayed', reach: 92, delay: 1.1,
    lead: [[0.4, 'tsTurnTo', 0.36], [0.84, 'tsLift', 0.4], [1.12, 'tsLiftB', 0.26], [1.34, 'tsFly', 0.2, 'out']],
    blows: [{ at: 1.6, input: 'guard', wt: 12, str: 1.45, big: true, keys: [[0, 'tsDrop', 0.24, 'in'], [0.16, 'tsDropF', 0.14, 'out']] }],
    tail: [[0.42, 'tsDropF', 0], [0.82, 'tsCaught', 0.36, 'out'], [1.4, 'tsHome', 0.5, 'lin'], [1.74, 'idle', 0.34]], end: 1.76,
  },
  twsWait: {
    name: 'Wait for Me', who: 'twostayed', reach: 34, delay: 1.1,
    lead: [[0.36, 'tsLetGo', 0.32], [0.74, 'tsSheGo', 0.34]],
    blows: [{ at: 1.0, input: 'guard', wt: 6, str: 0.7, keys: [[0, 'tsSheHit', 0.18, 'in'], [0.14, 'tsSheHitF', 0.14, 'out']] }, { at: 1.9, input: 'guard', wt: 9, str: 1.1, big: true, keys: [[-0.5, 'tsHeSees', 0.26], [-0.24, 'tsHeRun', 0.22, 'in'], [0, 'tsHeHit', 0.22, 'lin'], [0.14, 'tsHeHitF', 0.14, 'out']] }],
    tail: [[0.44, 'tsHeHitF', 0], [1.1, 'tsHome', 0.6, 'lin'], [1.44, 'idle', 0.34]], end: 1.46,
  },
  twsDance: {
    name: 'One More Dance', who: 'twostayed', reach: 30, spread: 'row', mix: true, wild: true, walks: true, delay: 1.4,
    lead: [[0.5, 'tsBow', 0.46], [1.0, 'tsBow', 0], [1.4, 'tsHold', 0.36], [1.62, 'tsWaltzB', 0.2]],
    blows: [1.8, 2.26, 2.72, 3.42, 3.88, 4.5].map((at, i) => ({ at, input: 'guard', wt: i > 4 ? 10 : 6, str: i > 4 ? 1.0 : 0.58, big: i > 4, keys: i === 3 || i === 5 ? [[-0.3, 'tsWaltzA', 0.22], [-0.14, 'tsWaltzB', 0.14], [0, 'tsWaltzC', 0.14, 'in']] : [[-0.22, i % 3 === 1 ? 'tsWaltzC' : 'tsWaltzB', 0.22, 'lin'], [0, i % 3 === 1 ? 'tsWaltzD' : i % 3 ? 'tsWaltzA' : 'tsWaltzC', 0.22, 'lin']] })),
    tail: [[0.3, 'tsDip', 0.28, 'out'], [0.8, 'tsDip', 0], [1.46, 'tsHome', 0.6, 'lin'], [1.8, 'idle', 0.34]], end: 1.82,
  },
});
const twsIs = u => !!u && u.kind === 'twostayed', twsLive = F => { const L = F && F.twsL; return L && F.units.includes(L[0]) && F.units.includes(L[1]) && !L[0].down && !L[1].down && F.units.some(u => twsIs(u) && !u.down) ? L : null; };
KITS.twostayed = { name: 'The Two Who Stayed', art: 'twostayed', elite: true, hp: 2900, stats: { str: 67, mag: 72, def: 19, res: 22, spd: 29 }, stagger: 60, weak: ['frost'], resist: ['fire', 'light'],
  wound: true, moves: ['twsHand', 'twsBack', 'twsStep', 'twsYours', 'twsCatch', 'twsWait', 'twsDance'],
  ai: (F, u) => {
    const m = u.mem, row = F.living('hero').length > 1; if (u.hp < u.hpMax * 0.5 && row && !(m.dance > 0)) { m.dance = 5; return (m.last = 'twsDance'); } if (m.dance > 0) m.dance--;
    if (row && !twsLive(F) && m.last !== 'twsYours') return (m.last = 'twsYours');
    const L = ['twsHand', 'twsStep', 'twsCatch', 'twsWait'].concat(row ? ['twsBack'] : []).filter(k => k !== m.last && k !== m.last2); m.last2 = m.last; return (m.last = L[Math.floor(F.rng() * L.length)]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.twostayed = { name: 'The Two Who Stayed', field: 'woundin', heroes: H(), enemies: [{ kind: 'twostayed', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') FIGHTS.twostayedAct = withParty(FIGHTS.twostayed, two, []);
}
// the two on the stage who are closest
function twsPair(F) { const H = F.living('hero').filter(h => !h.copy); let best = null, n = -1; for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) { const k = typeof bondRank === 'function' && typeof bondKey === 'function' ? bondRank(bondKey(H[i].kind, H[j].kind)) + bondPts(bondKey(H[i].kind, H[j].kind)) * 1e-4 : 0; if (k > n) { n = k; best = [H[i], H[j]]; } } return best; }
function twsTie(F, u, why) { const L = twsPair(F); if (!L) return; F.twsL = L; fightEmit(F, 'twsTie', { unit: u, a: L[0], b: L[1], why }); }
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = F.units.find(twsIs); F.twsL = null; if (u) twsTie(F, u, 'start'); return F; };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (twsIs(actor) && moveId === 'twsYours') { const L = twsPair(F); if (L) target = L[0]; } const r = fs0(F, actor, moveId, target), a = F.act;
    if (a && a.actor === actor && a.id === 'twsYours') { const L = twsPair(F); if (L) { a.blows.forEach((b, i) => { b.tgt = L[i % 2]; }); a.target = L[0]; } } return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const h = b.tgt || a.target, hp0 = h && h.hp, seen = b.twsSeen, r = fr0(F, a, b); b.twsSeen = !!b.grade; if (seen || !b.grade || !twsIs(a.actor)) return r;
    const L = twsLive(F) || (F.twsL && F.twsL.includes(h) && h.down ? F.twsL : null); if (L && L.includes(h) && a.id !== 'twsYours') { const o = L[0] === h ? L[1] : L[0], took = hp0 - h.hp; if (took > 0 && !o.down) { const dmg = Math.min(o.hp - 1, Math.round(took * TWS_SHARE)); if (dmg > 0) { o.hp -= dmg; F.stats.taken += dmg; fightEmit(F, 'twsFelt', { unit: o, from: h, dmg, grade: b.grade }); } } }
    if (a.id === 'twsYours' && b.i === a.blows.length - 1 && !a.actor.down) twsTie(F, a.actor, 'move'); return r;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) { if (F.twsL && !twsLive(F)) { const L = F.twsL; F.twsL = null; fightEmit(F, 'twsCut', { a: L[0], b: L[1] }); } return fu0(F); };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'twsTied', name: 'Tied', icon: 'twsTied', short: 'When the Two hurt one, the other also loses HP. Swap one out to break the thread.', full: 'The Two Who Stayed have tied together the two fighters with the strongest bond. When they hurt one, the other loses 45% as much HP. Swapping either of them out breaks the thread, until the Two tie another.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function twsStatuses(F, u, add) { const L = twsLive(F); if (L && L.includes(u)) add('twsTied'); }
function twsAuto() { return 0; }
