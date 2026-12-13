'use strict';
// THE SAWYERS (area 1 act 2, plan 46 section 3.3; stand-in name): their moves, kit, whose grip is going, their mind and test
// fights (data and engine only: tools/check.js loads this file in Node). Drawn in js/foes/sawyers.js, effects in sawyers-fx.js.
//
// Two sisters and one saw. One enemy, one bar of health, two people: the big one in front, the thin one behind her.
//
// THEIR RULE: BOTH ENDS. Every hit lands on one of them: attacks made up close land on the big one, attacks made from where you
// stand (spells, arrows) go over her to the thin one.
//  - the same one hit by two attacks running, whoever makes them: she loses her grip, the saw springs back and puts them both on
//    the floor. Their next turn comes most of a turn later. Getting up, they hold on tight until they've made two moves;
//  - one of them left alone for a whole round winds up: their attacks hit 20% harder, then 40%. A hit on her ends it.
// So: two on one end for the opening, or spread them out to keep the saw weak.
//
//   syCross   Crosscut     The big one runs past one fighter with her end; they brace, and pull the saw across between them: the
//                          big one (1.95), the thin one (2.5), then the big one with everything she's got (3.3).
//   syTimber  Timber       They run to a pine at the back of the stage, two strokes, and shout. It comes down along the back of
//                          the party (2.75) and rolls toward us through the rest of them, 0.55 s apart. Two pines a fight.
//   sySpring  Springboard  The big one turns round and holds her end down. The thin one jumps on the other end; it bends right
//                          back, and throws her over her sister's head onto one fighter, boots first (2.3).
//   syWhet    Whet         They sit down back to back on their log. One of them files the teeth: the next Crosscut lays
//                          Vulnerable, unless she is the one who gets hit first.

const SY_TREE = 88, SY_UP = 66, SY_NEXT = 46;          // the pine: this far in front of them, this far up the stage; the second one this much nearer the party
const SY_WIND = 0.2, SY_WMAX = 2, SY_SPILL = 0.8, SY_ROLL = 0.55;          // a step of winding up; the most of them; the turn a spill costs; how long the pine takes from one fighter to the next
Object.assign(MOVES, {
  syCross: {
    name: 'Crosscut', who: 'sawyers', reach: 4, delay: 1.15, prep: (F, a) => syHard(F, a),
    lead: [[0.4, 'crRun', 0.4, 'in'], [0.95, 'crPass', 0.55, 'lin'], [1.2, 'crTurn', 0.24, 'out'], [1.62, 'crGatherB', 0.36]],
    blows: [
      { at: 1.95, input: 'guard', wt: 4, str: 0.5, pull: 0, keys: [[0, 'crPullB', 0.16, 'in'], [0.16, 'crFarB', 0.16, 'out'], [0.36, 'crGatherT', 0.18]] },
      { at: 2.5, input: 'guard', wt: 4, str: 0.5, pull: 1, keys: [[0, 'crPullT', 0.14, 'in'], [0.17, 'crFarT', 0.17, 'out'], [0.58, 'crLoadB', 0.38]] },
      { at: 3.3, input: 'guard', wt: 7, str: 0.85, pull: 2, keys: [[0, 'crHeaveB', 0.18, 'in'], [0.2, 'crHeaveF', 0.2, 'out']] }],
    tail: [[0.55, 'crBreathe', 0.3], [0.8, 'crLift', 0.24], [1.5, 'crHome', 0.7, 'lin'], [1.8, 'idle', 0.3, 'out']], end: 1.82,
  },
  syTimber: {
    name: 'Timber', who: 'sawyers', ranged: true, spread: 'row', delay: 1.35, plan: (F, a) => syTimberPlan(F, a),
    lead: [[0.35, 'tiRun', 0.35, 'in'], [0.85, 'tiAt', 0.5, 'lin'], [1.08, 'tiSet', 0.22, 'out'], [1.24, 'tiPullB', 0.15, 'in'], [1.36, 'tiFarB', 0.12, 'out'], [1.6, 'tiPullT', 0.2, 'in'], [1.74, 'tiFarT', 0.14, 'out'], [1.98, 'tiBack', 0.22], [2.12, 'tiShout', 0.12, 'out'], [2.5, 'tiShoutB', 0.36]],
    blows: [
      { at: 2.75, input: 'guard', wt: 5, str: 0.6, log: 0, big: true, keys: [[0, 'tiJolt', 0.1], [0.2, 'tiWatch', 0.18]] },
      { at: 3.3, input: 'guard', wt: 4, str: 0.48, log: 1, keys: [[0, 'tiWatch', 0.1]] },
      { at: 3.85, input: 'guard', wt: 4, str: 0.48, log: 2, keys: [[0, 'tiWatch', 0.1]] },
      { at: 4.4, input: 'guard', wt: 4, str: 0.48, log: 3, keys: [[0, 'tiWatch', 0.1]] }],
    tail: [[0.4, 'tiTurn', 0.24], [1.05, 'tiHome', 0.65, 'lin'], [1.36, 'idle', 0.3, 'out']], end: 1.38,
  },
  sySpring: {
    name: 'Springboard', who: 'sawyers', reach: 112, delay: 1.15, prep: (F, a) => syHard(F, a),
    lead: [[0.5, 'spRun', 0.5, 'lin'], [0.82, 'spSet', 0.3], [1.0, 'spCrouch', 0.16], [1.2, 'spHop', 0.2, 'out'], [1.38, 'spOn', 0.18, 'in'], [1.72, 'spBend', 0.3, 'out'], [1.8, 'spThrow', 0.07, 'in'], [2.04, 'spUp', 0.24, 'out']],
    blows: [{ at: 2.3, input: 'guard', wt: 10, str: 1.5, boots: true, big: true, keys: [[0, 'spStomp', 0.26, 'in'], [0.1, 'spSquash', 0.08, 'out']] }],
    tail: [[0.42, 'spOff', 0.28, 'out'], [0.68, 'spLand', 0.24, 'in'], [0.86, 'spLandF', 0.16, 'out'], [1.5, 'spHome', 0.62, 'lin'], [1.8, 'idle', 0.3, 'out']], end: 1.82,
  },
  syWhet: {
    name: 'Whet', who: 'sawyers', ranged: true, delay: 0.8, blows: [], bare: true, prep: (F, a) => { const S = syOf(a.actor); S.next = F.rng() < 0.5 ? 'b' : 't'; a.syFile = S.next; },
    lead: [[0.4, 'whTurn', 0.38], [0.7, 'whDown', 0.28, 'in'], [0.9, 'syWhet', 0.2, 'out'], [2.2, 'syWhet', 0]],
    tail: [], end: 2.2,
  },
});

// ---------------------------------------------------------------- whose end is whose
const syIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].twoEnds;
const syOf = u => u.sy || (u.sy = { last: null, w: { b: 0, t: 0 }, hit: { b: true, t: true }, firm: 0, file: null, edge: false, pines: 2 });
// which of them an action of the party's lands on: 'b' the big one, 't' the thin one, 'both'
const sySide = a => (a.partner ? 'both' : a.move.ranged ? 't' : 'b');
const syWound = u => Math.max(syOf(u).w.b, syOf(u).w.t);
function syHard(F, a) { const k = 1 + SY_WIND * syWound(a.actor); if (k > 1) for (const b of a.blows) b.def = Object.assign({}, b.def, { str: b.def.str * k }); }
// the pine lands on whoever stands furthest back, and rolls forward
function syTimberPlan(F, a) {
  const H = F.living('hero').slice().sort((p, q) => p.y - q.y || p.id - q.id); a.blows.length = Math.min(a.blows.length, H.length); a.blows.forEach((b, i) => { b.tgt = H[i]; }); a.target = H[0]; syHard(F, a);
}
KITS.sawyers = { name: 'The Sawyers', art: 'sawyers', hp: 2700, stats: { str: 32, def: 13, res: 12, spd: 36 }, stagger: 52, weak: ['fire'], resist: ['wind'], twoEnds: true,
  moves: ['syCross', 'syTimber', 'sySpring', 'syWhet'],
  // never the same move twice; a sharpened saw is used at once
  ai: (F, u) => {
    const S = syOf(u), m = u.mem; m.n = (m.n || 0) + 1; let ids;
    if (S.edge) ids = ['syCross'];
    else { ids = ['syCross', 'sySpring']; if (S.pines > 0 && m.n > 1) ids.push('syTimber'); if (m.n > 1 && m.n - (m.whet || -9) > 3) ids.push('syWhet'); ids = ids.filter(id => id !== m.prev); }
    m.prev = ids[Math.floor(F.rng() * ids.length)]; if (m.prev === 'syWhet') m.whet = m.n;
    return m.prev;
  },
  actEnd: (F, u, a) => {
    const S = syOf(u);
    if (a.id === 'syWhet') { S.file = a.syFile || 'b'; S.edge = true; u.stance = 'syWhet'; fightEmit(F, 'syFile', { unit: u, side: S.file }); }
    // the crash sets a Tusker off: it goes sooner
    if (a.id === 'syTimber') for (const o of F.living('enemy')) if (o.kind === 'tusker') { o.next = Math.max(F.now, o.next - (100 / o.spd) * 0.35); fightEmit(F, 'syStartle', { unit: o }); }
  },
  onBroken: (F, u) => { const S = syOf(u); if (S.file) fightEmit(F, 'syDrop', { unit: u, side: S.file }); S.file = null; S.edge = false; S.w.b = S.w.t = 0; S.last = null; } };

FIGHTS.sawyers = { name: 'The Sawyers', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'sawyers', x: 456, y: FIGHT_Y }] };
FIGHTS.sawyersTusker = { name: 'The Sawyers and a Tusker', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'tusker', x: 440, y: FIGHT_Y + 14 }, { kind: 'sawyers', x: 520, y: FIGHT_Y - 14 }] };
if (typeof withParty === 'function') FIGHTS.sawyersAct = withParty(FIGHTS.sawyers, [{ kind: 'mage' }, { kind: 'duelist' }], []);

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (syIs(actor)) {
      const S = syOf(actor); if (actor.stance === 'sySpill' || actor.stance === 'syWhet') actor.stance = null;
      // a whole round with nobody at her: she has had time to wind up
      for (const s of ['b', 't']) { if (S.hit[s]) S.w[s] = 0; else S.w[s] = Math.min(SY_WMAX, S.w[s] + 1); S.hit[s] = false; }
      S.firm = Math.max(0, S.firm - 1); S.file = null;
      const r = fs0(F, actor, moveId, target), a = F.act;
      if (a && a.actor === actor) { if (moveId === 'syCross' && S.edge) { a.sySharp = true; S.edge = false; } if (moveId === 'syTimber') { a.syPine = 2 - S.pines; S.pines--; } }
      return r;
    }
    const r = fs0(F, actor, moveId, target);
    if (F.act && actor.side === 'hero') F.act.syHp = F.units.filter(u => syIs(u) && !u.down).map(u => [u, u.hp]);
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b);
    if (a.sySharp && b.dmg > 0 && b.grade !== 'clean') { const h = b.struckU || a.target; if (h && !h.down && !a.syCut) { a.syCut = true; fightAfflict(F, h, 'vuln', { n: 2, by: a.actor }); } }
    return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act;
    if (a && a.syHp) for (const [u, hp] of a.syHp) {
      if (u.down || u.hp >= hp) continue;
      const S = syOf(u), s = sySide(a);
      if (S.file && (s === S.file || s === 'both')) { fightEmit(F, 'syDrop', { unit: u, side: S.file }); S.file = null; S.edge = false; if (u.stance === 'syWhet') u.stance = null; }
      if (s === 'both') { S.hit.b = S.hit.t = true; S.w.b = S.w.t = 0; S.last = null; continue; }
      const again = S.last === s && !S.firm && !u.broken; S.hit[s] = true; S.w[s] = 0; S.last = s;
      if (!again) continue;
      S.firm = 2; S.last = null; S.file = null; S.edge = false; S.w.b = S.w.t = 0; S.hit.b = S.hit.t = true; u.stance = 'sySpill'; S.spill = s;
      fightPush(F, u, SY_SPILL); fightEmit(F, 'sySpill', { unit: u, side: s });
    }
    return fe0(F);
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks syAuto)
// A second hit on the same end is worth a turn of theirs; the one with the file is worth hitting before the saw is sharp; and a
// hit on the one winding up takes the edge off their next attack.
function syAuto(F, u, id, m, t) {
  if (!t || m.ally || !syIs(t) || t.down || !(m.blows || []).length) return 0;
  const S = syOf(t), s = m.pair ? 'both' : m.ranged ? 't' : 'b'; let v = 0;
  if (s !== 'both' && S.last === s && !S.firm && !t.broken) v += 70;
  if (S.file && (s === S.file || s === 'both')) v += 35;
  return v + (s === 'both' ? syWound(t) : S.w[s]) * 18;
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks syStatuses)
function syStatuses(F, u, add) {
  if (!syIs(u) || u.down) return;
  const S = syOf(u), w = syWound(u);
  if (S.firm) add('syFirm'); else if (S.last) add(S.last === 'b' ? 'sySlipB' : 'sySlipT');
  if (w > 0) add(S.w.b >= S.w.t ? 'syWindB' : 'syWindT', w);
  if (S.file) add(S.file === 'b' ? 'syFileB' : 'syFileT'); else if (S.edge) add('sySharp');
}
if (typeof GLOSSARY !== 'undefined') for (const e of [
  { id: 'sySlipB', name: 'Slipping: the Big One', icon: 'sySlipB', short: 'Hit the big one again and they both fall over. Attacks made up close hit her.',
    full: 'The last attack hit the big sister. If the next one hits her too, she loses her grip, the saw springs back and they both fall over. Their next turn comes much later. Attacks made up close hit the big one. Spells and arrows hit the thin one.' },
  { id: 'sySlipT', name: 'Slipping: the Thin One', icon: 'sySlipT', short: 'Hit the thin one again and they both fall over. Spells and arrows hit her.',
    full: 'The last attack hit the thin sister. If the next one hits her too, she loses her grip, the saw springs back and they both fall over. Their next turn comes much later. Spells and arrows hit the thin one. Attacks made up close hit the big one.' },
  { id: 'syFirm', name: 'Holding Tight', icon: 'syFirm', short: 'They were just knocked over. They can\'t lose their grip again until they have made a move or two.', full: 'They fell over a moment ago, so now they are holding on tight. Hitting the same sister twice does nothing extra until they have made a move or two.' },
  { id: 'syWindB', name: 'Big One Winding Up', icon: 'syWindB', short: 'Nobody hit the big one last round, so their attacks hit 20% harder for each step.', full: 'Nobody hit the big sister for a whole round, so she has had time to get a good swing ready. Their attacks hit 20% harder for each step, up to 40%. Hit her to stop it. Attacks made up close hit the big one.' },
  { id: 'syWindT', name: 'Thin One Winding Up', icon: 'syWindT', short: 'Nobody hit the thin one last round, so their attacks hit 20% harder for each step.', full: 'Nobody hit the thin sister for a whole round, so she has had time to get a good swing ready. Their attacks hit 20% harder for each step, up to 40%. Hit her to stop it. Spells and arrows hit the thin one.' },
  { id: 'syFileB', name: 'Sharpening: the Big One', icon: 'syFile', short: 'The big one is sharpening the saw. Hit her up close to stop it, or the next Crosscut makes you Vulnerable.', full: 'The big sister has the file. If she finishes, their next Crosscut leaves whoever it hits Vulnerable. Hit her before their next turn and she drops it. Attacks made up close hit the big one.' },
  { id: 'syFileT', name: 'Sharpening: the Thin One', icon: 'syFile', short: 'The thin one is sharpening the saw. Hit her with a spell or an arrow to stop it, or the next Crosscut makes you Vulnerable.', full: 'The thin sister has the file. If she finishes, their next Crosscut leaves whoever it hits Vulnerable. Hit her before their next turn and she drops it. Spells and arrows hit the thin one.' },
  { id: 'sySharp', name: 'Sharp Saw', icon: 'syFile', short: 'Their next Crosscut makes whoever it hits Vulnerable.', full: 'The saw has been sharpened. Their next Crosscut leaves whoever it hits Vulnerable. A perfect block stops it.' },
]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
function syIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.sySlipB) return;
  const pal = { r: '#e8442e', R: '#8c1a16', s: '#f2c69c', S: '#a0664a', a: '#eaf6f8', b: '#8fa3ae', c: '#4d5d6a', w: '#c89c68', W: '#6a4428', y: '#ffd98a' };
  STATUS_ART.sySlipB = { pal, rows: ['.rrrr..', 'rrrrrRR', 'sssss.R', 'SsssS..', '.......', 'abababa', 'c.c.c.c'] };
  STATUS_ART.sySlipT = { pal, rows: ['..rrr..', '..rrrRR', '..sss.R', '..sS...', '..s....', 'abababa', 'c.c.c.c'] };
  STATUS_ART.syWindB = { pal, rows: ['.rrrr.y', 'rrrrryy', 'ssssyyy', 'SsssS.y', '......y', 'abababa', 'c.c.c.c'] };
  STATUS_ART.syWindT = { pal, rows: ['..rr..y', '..rr.yy', '..ss.yy', '..s..yy', '..s...y', 'abababa', 'c.c.c.c'] };
  STATUS_ART.syFirm = { pal, rows: ['.......', 'ss...ss', 'Sss.ssS', 'Sss.ssS', 'abababa', 'c.c.c.c', '.......'] };
  STATUS_ART.syFile = { pal, rows: ['y...y..', '.y.y..W', 'y.y..w.', '..a.w..', '.a.w...', 'abababa', 'c.c.c.c'] };
}
syIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', syIcons);
