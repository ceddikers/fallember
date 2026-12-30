'use strict';
// THE LAMPLIGHTER (area 1 act 3, plan 46 section 4.1): his moves, kit, his rule, his mind and test fights (data and engine
// only: tools/check.js loads this file in Node). Drawn in js/foes/lamplighter.js, effects in lamplighter-fx.js.
// Every name of his own starts with wick.
//
// A long man in a long coat with a very long pole: a taper burning on one side of its tip, a brass bell on the other. He works
// for the kind stranger, and puts out lights that don't belong to the house.
//
// HIS RULE: HE PUTS YOU OUT. While he's in the fight every good effect on one of the party shows as a small flame over their
// head (wickLightsOf). Snuff takes one and lights it on his pole, where it works for him; with none to take, it takes 1 Focus.
//  - the pole has room for WICK_ROOM flames, and each one burning makes his attacks WICK_HOT harder. He comes with two of his own;
//  - block every hit of one of his attacks perfectly and one flame goes home to whoever it was taken from (his own go out);
//  - a water spell, on him or on one of the party, puts one out for good;
//  - daze him, or beat him, and every one of them goes home;
//  - with none left on the pole he has to stop and light it again, and that takes his turn.
//
//   wickSnuff  Snuff              He walks up and tips the pole out over one fighter. The bell comes down over their head (1.75),
//                                 lifts, and raps them (2.3). It goes for whoever has the most good effects on them.
//   wickRules  House Rules        One full slow turn, the pole held upright, and the whole length of it comes round flat through
//                                 the party, the far one first (2.4), then the middle (2.86), then the near one (3.32).
//   wickHook   Back of the House  He feeds the pole forward through his gloves to whoever stands furthest back, hooks them by the
//                                 collar and pulls (2.2). They land on their face at the front.
//   wickWay    Light the Way      The taper to the floor: small flames run along it to one fighter's feet, each lighting the
//                                 next, close round them and stand up (2.5). Burn.
//   wickLight  Striking a Match   With no flames left: a match, two of his own lit again. No attack.
//   wickMoth   Good Evening       With a Lantern Moth: he lights its lantern. It hangs in reach until it has made its next move,
//                                 and that's a Lantern Drop, WICK_DROP harder.

const WICK_ROOM = 3, WICK_HOT = 0.1, WICK_DROP = 0.4;
Object.assign(MOVES, {
  wickSnuff: {
    name: 'Snuff', who: 'lamplighter', reach: 96, delay: 1.15, aimAt: (F, u) => wickBrightest(F, u),
    lead: [[0.78, 'snWalk', 0.78, 'lin'], [1.0, 'snSet', 0.22, 'out'], [1.34, 'snTurn', 0.32], [1.75, 'snOver', 0.4], [1.9, 'snOver', 0]],
    blows: [{ at: 2.3, input: 'guard', wt: 8, str: 1.2, big: true, keys: [[-0.16, 'snLift', 0.24, 'out'], [0, 'snRap', 0.13, 'in'], [0.16, 'snRapF', 0.16, 'out']] }],
    tail: [[0.5, 'snUp', 0.32], [0.8, 'snBow', 0.28], [1.05, 'snBow', 0], [1.3, 'snRise', 0.24], [2.0, 'snHome', 0.7, 'lin'], [2.25, 'idle', 0.25, 'out']], end: 2.27,
  },
  wickRules: {
    name: 'House Rules', who: 'lamplighter', reach: 62, spread: 'row', planted: true, delay: 1.35, plan: (F, a) => wickRulesPlan(F, a),
    lead: [[0.72, 'snWalk', 0.72, 'lin'], [0.94, 'ruSet', 0.22, 'out'], [1.66, 'ruTurn', 0.5], [2.16, 'ruLevel', 0.48]],
    blows: [
      { at: 2.4, input: 'guard', wt: 7, str: 0.85, big: true, pass: 0, keys: [[0, 'ruSweepA', 0.2, 'in'], [0.1, 'ruSweepA', 0]] },
      { at: 2.86, input: 'guard', wt: 7, str: 0.85, pass: 1, keys: [[0, 'ruSweepB', 0.3, 'in'], [0.1, 'ruSweepB', 0]] },
      { at: 3.32, input: 'guard', wt: 8, str: 0.95, pass: 2, keys: [[0, 'ruSweepC', 0.3, 'in']] },
      { at: 3.78, input: 'guard', wt: 7, str: 0.85, pass: 3, keys: [[0, 'ruSweepC', 0.3]] }],
    tail: [[0.4, 'ruThru', 0.36, 'out'], [0.8, 'ruUp', 0.36], [1.5, 'snHome', 0.66, 'lin'], [1.75, 'idle', 0.25, 'out']], end: 1.77,
  },
  wickHook: {
    name: 'Back of the House', who: 'lamplighter', reach: 122, delay: 1.2, aimAt: (F, u) => wickBack(F),
    lead: [[0.62, 'snWalk', 0.62, 'lin'], [0.84, 'hkLook', 0.22, 'out'], [1.12, 'hkLook', 0], [1.34, 'hkLevel', 0.22], [1.92, 'hkOut', 0.58], [2.04, 'hkDip', 0.12]],
    blows: [{ at: 2.2, input: 'guard', wt: 9, str: 1.25, big: true, keys: [[0, 'hkTug', 0.16, 'in'], [0.3, 'hkPull', 0.3, 'out']] }],
    tail: [[0.7, 'hkDrop', 0.3], [0.95, 'hkDrop', 0], [1.2, 'snRise', 0.24], [1.85, 'snHome', 0.65, 'lin'], [2.1, 'idle', 0.25, 'out']], end: 2.12,
  },
  wickWay: {
    name: 'Light the Way', who: 'lamplighter', ranged: true, delay: 1.2,
    lead: [[0.3, 'wyLook', 0.28], [0.72, 'wyDown', 0.4], [0.9, 'wyTouch', 0.16], [1.5, 'wyTouch', 0], [1.85, 'wyWatch', 0.34]],
    blows: [{ at: 2.5, input: 'guard', wt: 8, str: 0.35, mag: 1.15, big: true, inflict: { id: 'burn', n: 2 }, keys: [[-0.16, 'wyCoil', 0.24], [0, 'wyRaise', 0.15, 'in'], [0.2, 'wyRaise', 0]] }],
    tail: [[0.7, 'wyTap', 0.3], [1.0, 'idle', 0.28, 'out']], end: 1.02,
  },
  wickLight: {
    name: 'Striking a Match', who: 'lamplighter', hint: 'He has no flames left. He stops to light his pole again', ranged: true, delay: 0.8, blows: [], bare: true,
    lead: [[0.3, 'mtSee', 0.28], [0.62, 'mtDown', 0.32], [0.82, 'mtBoot', 0.2], [0.94, 'mtStrike', 0.1, 'in'], [1.26, 'mtCup', 0.3], [1.62, 'mtCup', 0], [1.95, 'mtUp', 0.32], [2.3, 'idle', 0.34]],
    tail: [], end: 2.4,
  },
  wickMoth: {
    name: 'Good Evening', who: 'lamplighter', hint: 'He lights the moth\'s lantern. Its next attack is a bigger Lantern Drop', ranged: true, delay: 0.7, blows: [], bare: true,
    lead: [[0.3, 'evHat', 0.28], [0.55, 'evHat', 0], [0.8, 'evReach', 0.26], [1.15, 'evTouch', 0.34], [1.5, 'evTouch', 0], [1.85, 'evBack', 0.34], [2.15, 'idle', 0.3]],
    tail: [], end: 2.2,
  },
});

// ---------------------------------------------------------------- his rule
const wickIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].snuffs;
const wickOf = u => u.wicks || (u.wicks = { f: [{ id: 'own' }, { id: 'own' }], seq: 0 });
// the good effects he can put out, the one he'd rather have first
const WICK_TAKES = ['revive', 'bless', 'haste', 'protect', 'regen', 'shell'];
const wickHas = (h, id) => (id === 'bless' ? h.bless > 0 : id === 'haste' ? h.haste > 0 : fxHas(h, id));
const wickLightsOf = h => (h.down ? [] : WICK_TAKES.filter(id => wickHas(h, id)));
function wickPick(F, L) { return L.length ? L[Math.floor(F.rng() * L.length)] : null; }
function wickBrightest(F, u) {
  const H = F.living('hero'), n = H.map(h => wickLightsOf(h).length), top = Math.max(...n);
  const L = top ? H.filter((h, i) => n[i] === top) : H.filter(h => h.focus >= 1); return wickPick(F, L.length ? L : H);
}
const wickBack = F => F.living('hero').slice().sort((p, q) => p.x - q.x || p.id - q.id)[0];
// the pole comes round from the back of the stage to the front of it
function wickRulesPlan(F, a) {
  const H = F.living('hero').slice().sort((p, q) => p.y - q.y || p.id - q.id); a.blows.length = Math.min(a.blows.length, H.length); a.blows.forEach((b, i) => { b.tgt = H[i]; }); a.target = H[0];
}
// one of theirs, onto his pole
function wickTake(F, u, h) {
  const S = wickOf(u); if (S.f.length >= WICK_ROOM || h.down) return;
  const id = wickLightsOf(h)[0]; let L = null;
  if (id === 'bless') { L = { id, n: h.bless }; h.bless = 0; } else if (id === 'haste') { L = { id, n: h.haste }; h.haste = 0; }
  else if (id) { L = { id, n: h.fx[id].n }; delete h.fx[id]; }
  else if (h.focus >= 1) { h.focus -= 1; L = { id: 'focus', n: 1 }; }
  if (!L) return; L.owner = h.id; L.k = ++S.seq; S.f.push(L); wickKeep(F, u);
  fightEmit(F, 'wickTook', { unit: h, by: u, id: L.id, slot: S.f.length - 1 });
}
// what burns on the pole works for him, for as long as it burns
function wickKeep(F, u) {
  for (const L of wickOf(u).f) {
    if (L.id === 'haste') { u.haste = Math.max(u.haste || 0, 1); u.slow = 0; }
    else if (L.id !== 'own' && L.id !== 'focus' && L.id !== 'bless') { if (fxHas(u, L.id)) u.fx[L.id].n = Math.max(u.fx[L.id].n, 3); else if (!(L.id === 'revive' && L.used)) { fightAfflict(F, u, L.id, { n: 3 }); if (L.id === 'revive') L.used = true; } }
  }
}
// one off the pole: home to its owner, or out. (His second life, once it's spent, has nothing left to give back)
function wickLose(F, u, i, home) {
  const S = wickOf(u), L = S.f[i]; if (!L) return; S.f.splice(i, 1); const spent = L.id === 'revive' && !fxHas(u, 'revive');
  if (L.id === 'haste') u.haste = 0; else if (u.fx && u.fx[L.id]) delete u.fx[L.id];
  const o = L.owner != null ? F.units.find(q => q.id === L.owner) : null, back = home && o && !o.down && !spent;
  if (back) { if (L.id === 'focus') fightGain(o, 1); else if (L.id === 'bless') o.bless = Math.max(o.bless || 0, L.n); else if (L.id === 'haste') { o.haste = Math.max(o.haste || 0, L.n); o.slow = 0; } else fightAfflict(F, o, L.id, { n: L.n }); }
  fightEmit(F, back ? 'wickHome' : 'wickOut', { unit: u, to: back ? o : null, id: L.id, slot: i, left: S.f.length });
}
function wickAll(F, u) { for (let i = wickOf(u).f.length - 1; i >= 0; i--) wickLose(F, u, i, true); }
// which one a good block sends home: one of the blocker's, else the last he took, else one of his own
function wickWhich(u, h) { const f = wickOf(u).f, at = p => { for (let i = f.length - 1; i >= 0; i--) if (p(f[i])) return i; return -1; }; let i = h ? at(L => L.owner === h.id) : -1; if (i < 0) i = at(L => L.id !== 'own'); return i < 0 ? f.length - 1 : i; }
const wickWet = (a, b) => ((b && b.def.el) || a.move.el) === 'water';

KITS.lamplighter = { name: 'The Lamplighter', art: 'lamplighter', hp: 2050, stats: { str: 36, mag: 36, def: 11, res: 15, spd: 34 }, stagger: 46, weak: ['frost'], resist: ['fire'], snuffs: true,
  moves: ['wickSnuff', 'wickRules', 'wickHook', 'wickWay', 'wickLight', 'wickMoth'],
  // never the same attack twice running; the bell whenever somebody's bright and there's room on the pole
  ai: (F, u) => {
    const S = wickOf(u), m = u.mem; m.n = (m.n || 0) + 1; if (!S.f.length) return (m.prev = 'wickLight');
    const H = F.living('hero'), lit = H.reduce((n, h) => n + wickLightsOf(h).length, 0), moth = F.living('enemy').find(o => o.kind === 'moth' && !o.wickLit && !o.broken);
    let ids = ['wickWay']; if (H.length > 1) ids.push('wickRules', 'wickHook'); else ids.push('wickRules');
    if (S.f.length < WICK_ROOM && (lit || H.some(h => h.focus >= 1))) ids.push('wickSnuff', 'wickSnuff'); if (S.f.length < WICK_ROOM && lit) ids.push('wickSnuff', 'wickSnuff', 'wickSnuff');
    if (moth && m.n - (m.moth || -9) > 3) ids.push('wickMoth', 'wickMoth');
    ids = ids.filter(id => id !== m.prev); m.prev = ids[Math.floor(F.rng() * ids.length)]; if (m.prev === 'wickMoth') m.moth = m.n;
    return m.prev;
  },
  onBroken: (F, u) => wickAll(F, u) };
FIGHTS.lamplighter = { name: 'The Lamplighter', field: 'mine', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'lamplighter', x: 456, y: FIGHT_Y }] };
FIGHTS.lampMoth = { name: 'The Lamplighter and a Lantern Moth', field: 'mine', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'moth', x: 432, y: FIGHT_Y + 14 }, { kind: 'lamplighter', x: 512, y: FIGHT_Y - 14 }] };
if (typeof withParty === 'function') { FIGHTS.lamplighterAct = withParty(FIGHTS.lamplighter, [{ kind: 'mage' }, { kind: 'duelist' }], []); if (KITS.moth) FIGHTS.lampMothAct = withParty(FIGHTS.lampMoth, [{ kind: 'mage' }, { kind: 'duelist' }], []); }

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const big = actor.wickLit && actor.kind === 'moth'; if (big) moveId = 'lmDrop';
    const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor) return r;
    let k = 1; if (big) { k = 1 + WICK_DROP; a.wickBig = true; }
    if (wickIs(actor)) {
      const S = wickOf(actor); k = (1 + WICK_HOT * S.f.length) * (S.f.some(L => L.id === 'bless') ? BLESS_MUL : 1); a.wickN = S.f.length;
      if (moveId === 'wickLight') a.wickAt = a.t0 + 1.3;
      if (moveId === 'wickMoth') { a.wickBug = F.living('enemy').find(o => o.kind === 'moth' && !o.wickLit) || null; a.wickAt = a.t0 + 1.2; }
    }
    if (k !== 1) for (const b of a.blows) b.def = Object.assign({}, b.def, { str: (b.def.str || 0) * k }, b.def.mag ? { mag: b.def.mag * k } : {});
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b), u = a.actor;
    if (wickIs(u) && !u.down && a.blows.length) {
      const h = b.tgt || a.target;
      if (a.id === 'wickSnuff' && b.grade && b.grade !== 'clean') wickTake(F, u, h);
      if (b === a.blows[a.blows.length - 1] && !u.broken && a.blows.every(q => q.grade === 'clean')) wickLose(F, u, wickWhich(u, h), true);
    } else if (u.side === 'hero' && wickWet(a, b)) {
      const t = b.struckU || b.tgt || a.target; if (wickIs(t) && b.dmg > 0) (a.wickWets = a.wickWets || new Set()).add(t);
    }
    return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null;
    if (a && a.wickAt && F.t >= a.wickAt) {
      a.wickAt = null; const u = a.actor;
      if (a.id === 'wickLight') { wickOf(u).f.push({ id: 'own' }, { id: 'own' }); fightEmit(F, 'wickLit', { unit: u }); }
      const o = a.wickBug; if (o && !o.down) { o.wickLit = true; if (!(o.grounded > 0)) o.grounded = 1; o.next = Math.min(o.next, F.now + (100 / o.spd) * 0.8); fightEmit(F, 'wickMothLit', { unit: o, by: u }); }
    }
    for (const u of F.units) if (u.wicks && u.down && u.wicks.f.length) wickAll(F, u);          // (beaten: they all go home)
    return fu0(F);
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act;
    if (a) {
      if (a.wickBig) a.actor.wickLit = false;
      if (a.actor.side === 'hero' && a.move.ally && a.move.el === 'water') { const u = F.living('enemy').find(wickIs); if (u) (a.wickWets = a.wickWets || new Set()).add(u); }
      if (a.wickWets) for (const u of a.wickWets) if (!u.down && !u.broken && wickOf(u).f.length) wickLose(F, u, wickOf(u).f.length - 1, false);
    }
    const r = fe0(F); for (const u of F.units) if (u.wicks && !u.down && !u.broken) wickKeep(F, u); return r;
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks wickAuto)
// A water spell is worth a flame, and the last flame is worth a turn of his. Good effects can wait while he's up and has
// room on his pole.
function wickAuto(F, u, id, m, t) {
  let v = 0; const L = F.living('enemy').filter(wickIs); if (!L.length) return 0;
  const wet = m.el === 'water' || (m.blows || []).some(b => b.el === 'water');
  if (wet && (m.ally || wickIs(t))) { const n = wickOf(m.ally ? L[0] : t).f.length; v += n === 1 ? 90 : n ? 35 : 0; }
  if (m.ally && (m.blows || []).some(b => b.grant || b.bless || b.quicken) && L.some(o => !o.broken && wickOf(o).f.length < WICK_ROOM)) v -= 30;
  return v;
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks wickStatuses)
function wickStatuses(F, u, add) {
  if (u.down) return; if (u.wickLit) add('wickMoth'); if (!wickIs(u)) return;
  const f = wickOf(u).f; if (f.length) add('wickFlames', f.length); else add('wickNone');
  if (f.some(L => L.id === 'bless')) add('bless');
}
if (typeof GLOSSARY !== 'undefined') for (const e of [
  { id: 'wickFlames', name: 'Flames on the Pole', icon: 'wickFlames', short: 'His attacks hit 10% harder for each flame. Snuff turns a fighter\'s good effect into a flame.',
    full: 'Each flame on his pole makes his attacks hit 10% harder. Snuff takes one good effect from a fighter and lights it here, where it helps him instead. A fighter with no good effects loses 1 Focus. Blocking every hit of one of his attacks CLEAN sends one flame back to its owner. Any water spell puts one out. Filling his stagger bar sends every flame back. With no flames left, he loses a turn lighting his pole again.' },
  { id: 'wickNone', name: 'Out', icon: 'wickNone', short: 'No flames left on his pole. He spends his next turn lighting it again.', full: 'The Lamplighter has no flames left on his pole. He spends his next turn lighting it again and does not attack.' },
  { id: 'wickMoth', name: 'Lantern Lit', icon: 'wickMoth', short: 'The moth hangs low, so every attack reaches it. Its next attack is a Lantern Drop that hits 40% harder.', full: 'The Lamplighter lit the moth\'s lantern. It hangs low until it has attacked, so every attack does full damage to it. Its next attack is a Lantern Drop that hits 40% harder.' },
]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
function wickIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.wickFlames) return;
  const pal = { o: '#c8600c', g: '#f8a41c', y: '#ffdc5c', w: '#fffbe0', b: '#c8943a', B: '#84581c', s: '#8c8898', S: '#4c4a58', i: '#8c94a6' };
  STATUS_ART.wickFlames = { pal, rows: ['...g...', '..gg...', '..gyg..', '.gywyg.', '.oywyo.', '.bbbbb.', '..BBB..'] };
  STATUS_ART.wickNone = { pal, rows: ['..s....', '...s...', '..s....', '...S...', '...i...', '.bbbbb.', '..BBB..'] };
  STATUS_ART.wickMoth = { pal, rows: ['i..g..i', 'SigggiS', 'SiywyiS', '.SywyS.', '..ggg..', '...o...', '.......'] };
}
wickIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', wickIcons);
