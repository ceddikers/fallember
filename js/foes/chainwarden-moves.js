'use strict';
// THE CHAIN WARDEN (area 3 act 1, plan 54 section 5): his moves, kit, his rule, his mind and test fights (data and engine only). Drawn in
// js/foes/chainwarden.js, effects in chainwarden-fx.js. Every name of his starts with cwd.
//
// A tall hooded man of the Abbey who keeps the gate on the stair. He has a length of stair chain with a gold lock on the end of it, as big as his head.
//
// HIS RULE: HE LOCKS ONE OF YOU TO HIS CHAIN.
//  - the one in the lock can't be swapped out, and he hits nobody else;
//  - block Yank perfectly and the lock springs open. Daze him and it opens too;
//  - block Lock On perfectly and it never closes.
//
//   cwdLock  Lock On         The lock swung round over his head, twice, and thrown (1.62). Anything but a perfect block and it shuts.
//   cwdYank  Yank            A short tug to find out who's on the end (1.05), then his whole weight, backward (1.95).
//   cwdSlack Slack and Snap  He lets the chain go loose and sends one ripple down it (1.2), then cracks it straight (2.0).
//   cwdRail  Rail Slam       Both arms up and the chain goes up with them in one high loop, and the loop comes down on you (1.8).
//   cwdDrop  Lock and Drop   With nobody in the lock he walks up with it: round at the knees (1.2), then over the top (2.05).

Object.assign(MOVES, {
  cwdLock: {
    name: 'Lock On', who: 'chainwarden', ranged: true, delay: 1,
    lead: [[0.24, 'lkSet', 0.24], [0.58, 'lkUp', 0.32], [0.86, 'lkRound', 0.28, 'lin'], [1.12, 'lkRoundB', 0.26, 'lin']],
    blows: [{ at: 1.62, input: 'guard', wt: 6, str: 0.75, keys: [[-0.3, 'lkThrow', 0.18, 'in'], [-0.04, 'lkThru', 0.24, 'out']] }],
    tail: [[0.3, 'lkWatch', 0.28], [0.86, 'idle', 0.4]], end: 0.95,
  },
  cwdYank: {
    name: 'Yank', who: 'chainwarden', ranged: true, delay: 1,
    lead: [[0.26, 'yaTake', 0.26], [0.72, 'yaReach', 0.36]],
    blows: [
      { at: 1.05, input: 'guard', wt: 4, str: 0.5, keys: [[0, 'yaTug', 0.16, 'in'], [0.16, 'yaTugF', 0.15, 'out']] },
      { at: 1.95, input: 'guard', wt: 9, str: 1.05, big: true, keys: [[-0.44, 'yaReachB', 0.26], [-0.2, 'yaSink', 0.24], [0, 'yaHaul', 0.2, 'in'], [0.2, 'yaHaulF', 0.2, 'out']] }],
    tail: [[0.55, 'yaEase', 0.32], [0.95, 'idle', 0.38]], end: 1.0,
  },
  cwdSlack: {
    name: 'Slack and Snap', who: 'chainwarden', ranged: true, delay: 1,
    lead: [[0.3, 'slLoose', 0.3], [0.66, 'slDip', 0.3], [0.84, 'slFlick', 0.16, 'in']],
    blows: [
      { at: 1.2, input: 'guard', wt: 4, str: 0.6, keys: [[-0.12, 'slFlickF', 0.2, 'out']] },
      { at: 2.0, input: 'guard', wt: 8, str: 0.95, big: true, keys: [[-0.44, 'slLoose', 0.2], [-0.2, 'slHigh', 0.24, 'out'], [0, 'slCrack', 0.18, 'in'], [0.18, 'slCrackF', 0.18, 'out']] }],
    tail: [[0.48, 'yaEase', 0.28], [0.88, 'idle', 0.38]], end: 0.92,
  },
  cwdRail: {
    name: 'Rail Slam', who: 'chainwarden', ranged: true, delay: 1.2,
    lead: [[0.3, 'raWrap', 0.3], [0.62, 'raSink', 0.3], [1.12, 'raUp', 0.4, 'out'], [1.42, 'raTop', 0.3]],
    blows: [{ at: 1.8, input: 'guard', wt: 11, str: 1.4, big: true, keys: [[0, 'raDown', 0.22, 'in'], [0.16, 'raDownF', 0.16, 'out']] }],
    tail: [[0.5, 'yaEase', 0.34], [0.95, 'idle', 0.42]], end: 1.0,
  },
  cwdDrop: {
    name: 'Lock and Drop', who: 'chainwarden', reach: 52, delay: 1,
    lead: [[0.16, 'drSet', 0.16], [0.7, 'drWalk', 0.54, 'lin'], [0.94, 'drBack', 0.28]],
    blows: [
      { at: 1.2, input: 'guard', wt: 5, str: 0.65, keys: [[0, 'drLow', 0.2, 'in'], [0.18, 'drLowF', 0.18, 'out']] },
      { at: 2.05, input: 'guard', wt: 9, str: 1.0, big: true, keys: [[-0.4, 'drRise', 0.26], [-0.18, 'drTop', 0.22, 'out'], [0, 'drOver', 0.18, 'in'], [0.16, 'drOverF', 0.14, 'out']] }],
    tail: [[0.5, 'drPick', 0.34], [1.15, 'cwdHome', 0.58, 'lin'], [1.4, 'idle', 0.25, 'out']], end: 1.42,
  },
});

const cwdIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].gaoler;
const cwdHeld = (F, u) => (u && u.cwdOn && !u.cwdOn.down && F.units.includes(u.cwdOn) ? u.cwdOn : null);          // (who is in his lock)
const cwdBy = (F, h) => F.units.find(u => cwdIs(u) && !u.down && u.cwdOn === h) || null;          // (whose lock they are in)
function cwdFree(F, u, why) { const h = u.cwdOn; if (!h) return; u.cwdOn = null; fightEmit(F, 'cwdFree', { unit: u, hero: h, why }); }
KITS.chainwarden = { name: 'The Chain Warden', art: 'chainwarden', hp: 1700, stats: { str: 50, mag: 60, def: 20, res: 22, spd: 27 }, stagger: 46, weak: ['storm'], resist: ['earth'],
  gaoler: true, moves: ['cwdLock', 'cwdYank', 'cwdSlack', 'cwdRail', 'cwdDrop'],
  ai: (F, u) => {
    const m = u.mem;
    if (!cwdHeld(F, u)) { m.last = m.last !== 'cwdLock' ? 'cwdLock' : 'cwdDrop'; return m.last; }
    // Yank at least every third turn: it's the way out
    m.since = (m.since || 0) + 1; const L = ['cwdYank', 'cwdSlack', 'cwdRail'].filter(k => k !== m.last); let k = m.since >= 3 && m.last !== 'cwdYank' ? 'cwdYank' : L[Math.floor(F.rng() * L.length)];
    if (m.last === 'cwdLock') k = 'cwdYank'; if (k === 'cwdYank') m.since = 0; return (m.last = k);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.chainwarden = { name: 'The Chain Warden', field: 'laststair', heroes: H(), enemies: [{ kind: 'chainwarden', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') FIGHTS.chainwardenAct = withParty(FIGHTS.chainwarden, two, []);
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (cwdIs(actor)) { const h = cwdHeld(F, actor); if (h && moveId !== 'cwdLock') target = h; else if (!h && /^cwd(Yank|Slack|Rail)$/.test(moveId)) moveId = 'cwdDrop'; }
    return fs0(F, actor, moveId, target);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b), u = a.actor; if (!cwdIs(u) || u.down) return r; const h = b.tgt || a.target;
    if (a.id === 'cwdLock' && b.grade !== 'clean' && h && !h.down && !u.broken && F.units.includes(h)) { u.cwdOn = h; fightEmit(F, 'cwdShut', { unit: u, hero: h }); }
    if (a.id === 'cwdYank' && b.grade === 'clean' && b.key !== 'dodge' && u.cwdOn) { a.cwdSprung = F.t; cwdFree(F, u, 'block'); }
    return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) { const r = fu0(F); for (const u of F.units) if (u.cwdOn && (u.down || u.broken || u.cwdOn.down || !F.units.includes(u.cwdOn))) cwdFree(F, u, u.down ? 'fell' : u.broken ? 'daze' : 'gone'); return r; };
  const sw0 = fightSwap;
  fightSwap = function (F, out, inn) { if (out && F.units.includes(out) && cwdBy(F, out)) { fightEmit(F, 'cwdNo', { unit: out }); return false; } return sw0(F, out, inn); };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'cwdKey', name: 'Lock and Chain', icon: 'cwdKey', short: 'He has one of you locked up and hits nobody else. Block Yank CLEAN to open the lock.', full: 'The Chain Warden has locked one fighter to his chain. He only attacks that fighter, and they can\'t be swapped out. Block his Yank CLEAN and the lock opens. Filling his stagger bar opens it too.' },
  { id: 'cwdLocked', name: 'Locked Up', icon: 'cwdLocked', short: 'Can\'t be swapped out, and the Chain Warden only hits you. Block Yank CLEAN to get free.', full: 'This fighter is locked to the Chain Warden\'s chain. They can\'t be swapped out, and he only attacks them. Block his Yank CLEAN and the lock opens. Filling his stagger bar opens it too.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function cwdStatuses(F, u, add) { if (u.down) return; if (cwdIs(u) && cwdHeld(F, u)) add('cwdKey'); if (u.side === 'hero' && cwdBy(F, u)) add('cwdLocked'); }
function cwdAuto(F, u, id, m, t) { return t && cwdIs(t) && cwdHeld(F, t) && t.stagMax ? 14 * clamp((t.stag || 0) / t.stagMax, 0, 1) : 0; }
