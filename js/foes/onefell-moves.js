'use strict';
// THE ONE WHO FELL (area 3 act 3, an elite, plan 54 section 4): its moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/onefell.js.
// Every name of its own starts with ofl.
//
// What the wound kept of the hero each time he fell: him, in pale fire. Only the sword and the scarf are still red.
//
// ITS RULE: IT IS HIM.
//  - it fights with the skills the hero has on right now, with the same cuts and the same gaps between them. oflOf() turns each one round;
//  - it has more health the more runs this save has lost (OFL_EACH a run, OFL_CAP at most);
//  - block the same move perfectly twice and it starts leaving out a cut: its blade goes dark on the one it'll skip;
//  - the first time it should fall, it doesn't.
//
//   (his own)  Three Cuts, and whatever else he's wearing.
//   oflFirst   First Fall     Down on one knee, as if that's it. Then it isn't (1.75).
//   oflHome    Carried Home   The embers he's dropped come back to him through whoever is in the way (1.5, 1.95, 2.4, 3.05), and heal him a little.
//   oflNot     Not Yet        At no health at all: he gets up (1.9, 2.08, 2.26) with a quarter of it back. Once.

const OFL_EACH = 0.03, OFL_CAP = 0.45, OFL_LATE = 0.42, OFL_STR = 0.62, OFL_BACK = 0.25, OFL_HEAL = 0.05;
const OFL_SKILLS = ['heroChain', 'quickSlash', 'risingEmber', 'heartfire', 'cinderWheel', 'searBrand', 'blazingRush'];
const oflId = id => 'ofl' + id[0].toUpperCase() + id.slice(1);
// one of the hero's moves from the other side: the same poses at the same times, a little later to start, and a block where he has a press
function oflOf(id) {
  const m = MOVES[id], B = m.blows.filter(b => !b.beat), tot = B.reduce((s, b) => s + (b.str || 0) + (b.mag || 0), 0), k = OFL_STR * (1.5 + 0.35 * B.length) / Math.max(0.1, tot);
  return { name: id === 'heroChain' ? 'Three Cuts' : m.name, who: 'onefell', reach: Math.min(48, m.reach || 48), delay: id === 'quickSlash' ? 0.7 : 1, oflFrom: id,
    lead: [[0.34, 'ready', 0.3]].concat(m.lead.filter(q => q[1] !== 'ready').map(([t, p, d, e]) => [t + OFL_LATE, p, d, e])),
    blows: B.map((b, i) => ({ at: b.at + OFL_LATE, input: 'guard', wt: Math.round((b.wt || 5) * 0.8), str: ((b.str || 0) + (b.mag || 0)) * k, big: i === B.length - 1 && (b.wt || 0) >= 8, keys: b.keys })),
    tail: m.tail.concat([[m.tail[m.tail.length - 1][0] + 0.2, 'idle', 0.2]]), end: m.end + 0.3 };
}
// (filled in when a fight starts too: in the node tools the hero's skills load after this file)
const oflFill = () => { for (const id of OFL_SKILLS) if (MOVES[id] && !MOVES[oflId(id)]) MOVES[oflId(id)] = oflOf(id); };
oflFill();
Object.assign(MOVES, {
  oflFirst: {
    name: 'First Fall', who: 'onefell', reach: 48, delay: 1.1,
    lead: [[0.34, 'hurt', 0.3, 'out'], [0.74, 'kneel', 0.34, 'in'], [1.2, 'kneel', 0], [1.5, 'reApex', 0.28, 'out']],
    blows: [{ at: 1.75, input: 'guard', wt: 12, str: 1.35, big: true, keys: [[0, 'reSlam', 0.2, 'in'], [0.14, 'reSlamF', 0.13, 'out']] }],
    tail: [[0.5, 'settle', 0.2], [1.0, 'home', 0.4], [1.3, 'idle', 0.28]], end: 1.32,
  },
  oflHome: {
    name: 'Carried Home', who: 'onefell', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2,
    lead: [[0.4, 'ready', 0.36], [1.0, 'ulCall', 0.5]],
    blows: [1.5, 1.95, 2.4, 3.05].map((at, i) => ({ at, input: 'guard', wt: i > 2 ? 7 : 4, str: i > 2 ? 0.25 : 0.14, mag: i > 2 ? 0.95 : 0.54, big: i > 2, el: 'fire', keys: i === 1 || i === 2 ? [[-0.16, 'ulCall', 0.14], [0, 'ulCall2', 0.16]] : i ? [[-0.2, 'ulCall', 0.36], [0, 'ulCall2', 0.16, 'in']] : [[-0.1, 'ulCall2', 0.3]] })),
    tail: [[0.6, 'ready', 0.4], [1.0, 'idle', 0.34]], end: 1.05,
  },
  oflNot: {
    name: 'Not Yet', who: 'onefell', ranged: true, spread: 'sweep', delay: 0.9,
    lead: [[0.8, 'kneel', 0], [1.4, 'ulCall', 0.56], [1.64, 'ulCall2', 0.2]],
    blows: [1.9, 2.08, 2.26].map((at, i) => ({ at, input: 'guard', wt: 8, str: 0.3, mag: 1, el: 'fire', big: !i, slot: i, pass: 0, keys: i ? [] : [[0, 'reUp', 0.2, 'in']] })),
    tail: [[0.6, 'ready', 0.44], [1.0, 'idle', 0.34]], end: 1.05,
  },
});
const oflIs = u => !!u && u.kind === 'onefell';
const oflWorn = () => ['heroChain'].concat((KITS.hero.skills || []).filter(id => OFL_SKILLS.includes(id))).map(oflId).filter(id => MOVES[id]);
const oflLost = () => (typeof Bank !== 'undefined' && Bank ? Math.max(0, (Bank.runs || 0) - (Bank.wins || 0)) : 0);
KITS.onefell = { name: 'The One Who Fell', art: 'onefell', elite: true, hp: 2650, stats: { str: 68, mag: 70, def: 22, res: 20, spd: 30 }, stagger: 56, weak: ['water', 'frost'], resist: ['fire'],
  wound: true, get moves() { return OFL_SKILLS.map(oflId).filter(id => MOVES[id]).concat(['oflFirst', 'oflHome', 'oflNot']); },
  ai: (F, u) => {
    const m = u.mem; if (u.oflDue) return (m.last = 'oflNot'); const row = F.living('hero').length > 1, L = oflWorn().concat(['oflFirst'], row ? ['oflHome'] : []).filter(k => k !== m.last && k !== m.last2); m.last2 = m.last; return (m.last = L[Math.floor(F.rng() * L.length)] || 'oflFirst');
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.onefell = { name: 'The One Who Fell', field: 'woundin', heroes: H(), enemies: [{ kind: 'onefell', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.onefellAct = withParty(FIGHTS.onefell, two, []); FIGHTS.onefellLow = Object.assign({}, FIGHTS.onefellAct, { oflLow: true }); FIGHTS.onefellKnown = Object.assign({}, FIGHTS.onefellAct, { oflKnown: true }); }
}
{
  const mf0 = makeFight;
  makeFight = function (def) {
    oflFill(); const F = mf0.apply(this, arguments);
    for (const u of F.units) if (oflIs(u)) { const k = 1 + Math.min(OFL_CAP, OFL_EACH * oflLost()); u.hpMax = Math.round(u.hpMax * k); u.hp = u.hpMax; u.minHp = 1; u.oflC = {}; if (def.oflKnown) for (const id of OFL_SKILLS) u.oflC[oflId(id)] = 2; if (def.oflLow) { u.hp = 1; u.oflDue = true; } }
    return F;
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (oflIs(actor)) { if (actor.oflDue) moveId = 'oflNot'; else if (moveId === 'oflNot') moveId = 'oflFirst'; } const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor || !oflIs(actor)) return r;
    // it has been read: one of its cuts is for show. Never the last, and the body still makes it
    if (a.move.oflFrom && (actor.oflC[a.id] || 0) >= 2 && a.blows.length > 1) {
      const i = Math.floor(F.rng() * (a.blows.length - 1)), s = a.blows[i], n = a.blows[i + 1], d = s.L - n.L; a.oflSkip = { at: s.L }; n.def = Object.assign({}, n.def, { keys: s.def.keys.map(([t, p, q, e]) => [t + d, p, q, e]).concat(n.def.keys) }); a.blows.splice(i, 1); a.blows.forEach((b, j) => { b.i = j; b.open = Math.max(b.L - Math.max(OPEN_MIN, F.win.good + 0.08), j ? a.blows[j - 1].L + 0.02 : a.t0); }); fightEmit(F, 'oflSkip', { unit: actor, at: s.L });
    }
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const seen = b.oflSeen, r = fr0(F, a, b); b.oflSeen = !!b.grade; if (seen || !b.grade) return r; const u = a.actor;
    if (oflIs(u) && a.move.oflFrom && b.grade === 'clean') u.oflC[a.id] = (u.oflC[a.id] || 0) + 1;
    if (oflIs(u) && b.i === a.blows.length - 1 && !u.down) { const k = a.id === 'oflNot' ? OFL_BACK : a.id === 'oflHome' ? OFL_HEAL : 0; if (k) { const n = Math.min(u.hpMax - u.hp, Math.round(u.hpMax * k)); u.hp += n; if (n) fightEmit(F, 'heal', { unit: u, heal: n }); } if (a.id === 'oflNot') { u.oflDue = false; u.oflUsed = true; u.minHp = 0; } }
    return r;
  };
  // no health left, and it's still there: it's on its knee until its turn, which comes next
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) { for (const u of F.units) if (oflIs(u) && !u.down && !u.oflUsed && !u.oflDue && u.hp <= 1) { u.oflDue = true; u.broken = false; u.stag = 0; u.fx = {}; u.next = Math.min(...F.units.filter(q => !q.down && !q.passive).map(q => q.next)) - 1e-6; fightEmit(F, 'oflKnee', { unit: u }); } return nt0(F); };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'oflHim', name: 'Your Own Moves', icon: 'oflHim', short: 'It uses the skills Ash has on. Block one perfectly twice and it starts skipping cuts.', full: 'The One Who Fell fights with the skills Ash has equipped right now, with the same timing. Once you\'ve blocked the same move perfectly twice, it starts leaving out one of the cuts. Its sword goes dark on the one it\'s going to skip, so don\'t press for that one. It has more health the more runs you\'ve lost.' },
  { id: 'oflUp', name: 'Not Yet', icon: 'oflUp', short: 'It won\'t stay down the first time.', full: 'The first time the One Who Fell runs out of health, it gets back up with a quarter of it.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function oflStatuses(F, u, add) { if (!oflIs(u) || u.down) return; add('oflHim'); if (!u.oflUsed) add('oflUp'); }
function oflAuto(F, u, id, m, t) { return oflIs(t) && m.ult && !t.oflUsed && t.hp < t.hpMax * 0.2 ? -50 : 0; }
