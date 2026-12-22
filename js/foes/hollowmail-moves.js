'use strict';
// THE HOLLOW MAIL (area 2 act 3, plan 46 section 7.2): its moves, kit, its rule, its mind and test fights (data and engine
// only: tools/check.js loads this file in Node). Drawn in js/foes/hollowmail.js, effects in hollowmail-fx.js.
// Every name of its own starts with hmail.
//
// Somebody went up the hill to kill the dragon. This is the armour. The dragon's smoke wears it now.
//
// ITS RULE: THE SMOKE MOVES HOUSE. Beat the armour while it has a friend left, and the smoke comes out and goes to that friend
// (F.hmSmoke). When the friend has finished its next attack, the smoke puts two pieces of armour on it (u.hmWorn): it hits
// harder (HMAIL_HARD a piece) and takes less (HMAIL_LESS a piece) until they're knocked off. A piece comes off after HMAIL_WEAR of
// the friend's own health in damage, or at any perfect block of its attacks.
//  - Kill the Mail last, and the smoke has nowhere to go.
//  - Or put it out on the way: one water spell, or one perfect block of that attack.
// ITS OPENING: a perfect block knocks a piece of it flying (u.hmLost). It has to fetch it, and that's its turn.
//
//   hmailArm    Long Arm     Its arm comes off at the shoulder with the sword and comes down on somebody from right across the stage (1.85).
//   hmailMarch  March        The greaves walk over without it, kick somebody twice (1.95, 2.42) and stand on their foot. Then the
//                            rest of it arrives from above (3.75).
//   hmailHelm   Helm Toss    Takes its head off, looks at it, and bowls it at one of them. It bounces up off them and comes down on them twice more (2.05, 2.72, 3.2; 2026-12-23: it went from one to the next to the next).
//   hmailOrder  Last Order   Kneels. For one breath there's a man in it. He gets up and makes one proper cut (3.42).
//   hmailFetch  Fetch        No attack: the smoke reaches out for the piece that's lying there.

const HMAIL_LESS = 0.2, HMAIL_HARD = 0.14, HMAIL_WEAR = 0.07, HMAIL_BACK = 1.2;
Object.assign(MOVES, {
  hmailArm: {
    name: 'Long Arm', who: 'hollowmail', ranged: true, delay: 1.1, loses: 'arm',
    lead: [[0.32, 'hlPull', 0.3], [0.66, 'hlOff', 0.34], [1.24, 'hlHigh', 0.56], [1.5, 'hlHighB', 0.26]],
    blows: [{ at: 1.85, input: 'guard', wt: 12, str: 1.75, body: true, big: true, keys: [[-0.11, 'hlSwA', 0.23, 'in'], [0, 'hlHit', 0.11, 'lin'], [0.12, 'hlHitF', 0.12, 'out'], [0.3, 'hlHitG', 0]] }],
    tail: [[0.84, 'hlReel', 0.48], [1.12, 'hlSnap', 0.28, 'in'], [1.25, 'hlSnapB', 0.13, 'out'], [1.65, 'idle', 0.38]], end: 1.68,
  },
  hmailMarch: {
    name: 'March', who: 'hollowmail', reach: 30, delay: 1.35, loses: 'leg',
    lead: [[0.28, 'hlStir', 0.26], [0.46, 'hlStep', 0.16], [1.62, 'hlThere', 1.16, 'lin']],
    blows: [
      { at: 1.95, input: 'guard', wt: 5, str: 0.7, body: true, keys: [[-0.13, 'hlK1u', 0.18], [0, 'hlK1', 0.12, 'in'], [0.14, 'hlK1b', 0.13]] },
      { at: 2.42, input: 'guard', wt: 5, str: 0.7, body: true, keys: [[-0.13, 'hlK2u', 0.17], [0, 'hlK2', 0.12, 'in'], [0.22, 'hlFoot', 0.2, 'in']] },
      { at: 3.75, input: 'guard', wt: 12, str: 1.15, body: true, big: true, keys: [[-0.88, 'hlUp', 0.2], [-0.5, 'hlRise', 0.38], [-0.18, 'hlOver', 0.32, 'out'], [0, 'hlDrop', 0.18, 'in'], [0.12, 'hlDropS', 0.1, 'out']] }],
    tail: [[0.42, 'hlDropS', 0], [0.8, 'hlTurn', 0.38], [1.8, 'hlHome', 1.0, 'lin'], [2.12, 'idle', 0.32]], end: 2.14,
  },
  hmailHelm: {
    name: 'Helm Toss', who: 'hollowmail', ranged: true, delay: 1.3, loses: 'helm',
    lead: [[0.3, 'hlHands', 0.28], [0.56, 'hlTwist', 0.2, 'in'], [0.9, 'hlLook', 0.3], [1.16, 'hlLookB', 0.2], [1.5, 'hlBowlB', 0.3], [1.66, 'hlBowl', 0.14, 'in'], [1.85, 'hlBowlF', 0.16, 'out']],
    blows: [
      { at: 2.05, input: 'guard', wt: 7, str: 0.8, body: true, keys: [[0.2, 'hlWatch', 0.3]] },
      { at: 2.72, input: 'guard', wt: 7, str: 0.7, body: true, keys: [[0.1, 'hlWatchB', 0.2]] },
      { at: 3.2, input: 'guard', wt: 8, str: 0.8, body: true, keys: [[0.1, 'hlWatch', 0.2]] }],
    tail: [[0.46, 'hlOpen', 0.3], [0.64, 'hlCatch', 0.12, 'in'], [0.98, 'hlRoll', 0.32], [1.1, 'hlNod', 0.1, 'out'], [1.45, 'idle', 0.3]], end: 1.5,
  },
  hmailOrder: {
    name: 'Last Order', who: 'hollowmail', reach: 48, delay: 1.9, loses: 'arm', order: true,
    lead: [[0.42, 'hlKneel', 0.4, 'in'], [0.6, 'hlKneel', 0], [1.2, 'hlMan', 0.55], [1.46, 'hlMan', 0], [1.9, 'hlStand', 0.44], [2.02, 'hlStand', 0], [2.82, 'hlStride', 0.8]],
    blows: [{ at: 3.42, input: 'guard', wt: 15, str: 2.45, body: true, big: true, keys: [[-0.28, 'hlCutUp', 0.3], [-0.2, 'hlCutUp', 0], [-0.11, 'hlCutA', 0.09, 'in'], [-0.05, 'hlCutB', 0.06, 'lin'], [0, 'hlCut', 0.05, 'lin'], [0.12, 'hlCutF', 0.12, 'out'], [0.42, 'hlCutF', 0]] }],
    tail: [[0.82, 'hlProper', 0.4], [1.1, 'hlSalute', 0.28], [1.46, 'hlSalute', 0], [1.64, 'hlLoose', 0.18, 'in'], [1.94, 'hlTurn', 0.28], [2.94, 'hlHome', 1.0, 'lin'], [3.24, 'idle', 0.3]], end: 3.26,
  },
  hmailFetch: {
    name: 'Fetch', who: 'hollowmail', hint: 'You knocked a piece off. It has to go and get it', ranged: true, delay: 0.75, blows: [], bare: true, fetch: true,
    lead: [[0.3, 'hlGrope', 0.28], [0.72, 'hlReach', 0.36], [0.84, 'hlGrab', 0.1, 'in'], [1.2, 'hlReelIn', 0.34, 'in'], [1.32, 'hlSnapB', 0.1, 'out'], [1.65, 'idle', 0.3]],
    tail: [], end: 1.7,
  },
});

// ---------------------------------------------------------------- its rule
const hmailIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].hollow;
const hmailOn = (F, u) => !!u && !u.down && F.units.includes(u);
// who the smoke goes to: the nearest friend standing
const hmailPal = (F, u) => F.units.filter(o => o !== u && o.side === u.side && !o.down && !o.off && !hmailIs(o) && !o.hmWorn).sort((p, q) => Math.abs(p.x - u.x) - Math.abs(q.x - u.x) || p.id - q.id)[0] || null;
function hmailLeave(F, u) {          // the armour is down: out it comes
  u.hmGone = true; const to = hmailPal(F, u); if (!to) return;
  F.hmSmoke = { from: u, to, t: F.t }; to.next = Math.max(to.next, F.now + (100 / to.spd) * 0.3); fightEmit(F, 'hmailSmoke', { unit: to, from: u });
}
function hmailOut(F, how) { const S = F.hmSmoke; if (!S) return; F.hmSmoke = null; fightEmit(F, 'hmailOut', { unit: S.to, from: S.from, how }); }
function hmailWear(F, u) { F.hmSmoke = null; u.hmWorn = { n: 2, hp: 0 }; fightEmit(F, 'hmailWear', { unit: u }); if (u.kind === 'whelp' && typeof fightAfflict === 'function') fightAfflict(F, u, 'blind', { n: 1, by: u }); }          // (the helmet is much too big for it: it can't see out)
function hmailKnock(F, u, how) { const W = u.hmWorn; if (!W) return; W.n--; W.hp = 0; fightEmit(F, 'hmailPiece', { unit: u, left: W.n, how }); if (W.n <= 0) u.hmWorn = null; }

KITS.hollowmail = { name: 'The Hollow Mail', art: 'hmail', hp: 1950, stats: { str: 50, def: 24, res: 10, spd: 22 }, stagger: 46, weak: ['water'], resist: ['fire'], hollow: true,
  moves: ['hmailArm', 'hmailMarch', 'hmailHelm', 'hmailOrder', 'hmailFetch'],
  // a piece missing comes first. Otherwise never the same twice running, and every fourth attack is the Last Order
  ai: (F, u) => {
    const m = u.mem; if (u.hmLost) return 'hmailFetch';
    m.n = (m.n || 0) + 1; if (m.n % 4 === 0) { m.last = 'hmailOrder'; return m.last; }
    const L = ['hmailArm', 'hmailMarch', 'hmailHelm'].filter(id => id !== m.last); m.last = L[Math.floor(F.rng() * L.length)]; return m.last;
  } };
FIGHTS.hollowmail = { name: 'The Hollow Mail', field: 'hills', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'hollowmail', x: 466, y: FIGHT_Y }] };
FIGHTS.hmailWhelp = { name: 'The Hollow Mail and a Whelp', field: 'hills', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'whelp', x: 416, y: FIGHT_Y + 14 }, { kind: 'hollowmail', x: 516, y: FIGHT_Y - 14 }] };
FIGHTS.hmailWhelps = { name: 'The Hollow Mail and two Whelps', field: 'hills', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'whelp', x: 404, y: FIGHT_Y + 18 }, { kind: 'whelp', x: 470, y: FIGHT_Y - 16 }, { kind: 'hollowmail', x: 548, y: FIGHT_Y + 2 }] };
if (typeof withParty === 'function') { FIGHTS.hollowmailAct = withParty(FIGHTS.hollowmail, [{ kind: 'mage' }, { kind: 'duelist' }], []); if (KITS.whelp) { FIGHTS.hmailWhelpAct = withParty(FIGHTS.hmailWhelp, [{ kind: 'mage' }, { kind: 'duelist' }], []); FIGHTS.hmailWhelpsAct = withParty(FIGHTS.hmailWhelps, [{ kind: 'mage' }, { kind: 'duelist' }], []); } }

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const water = (a, b) => a.move.el === 'water' || (b && b.def && b.def.el === 'water');
  // the pieces on a friend: less in, more out
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (from.side !== to.side) { if (to.hmWorn) mul *= 1 - HMAIL_LESS * to.hmWorn.n; if (from.hmWorn) mul *= 1 + HMAIL_HARD * from.hmWorn.n; }
    return fd0(from, to, d, m, mul, K);
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (hmailIs(actor)) { if (actor.hmLost && KITS[actor.kind].moves.includes(moveId)) moveId = 'hmailFetch'; else if (!actor.hmLost && moveId === 'hmailFetch') moveId = 'hmailArm'; }
    const r = fs0(F, actor, moveId, target), a = F.act; if (a && a.actor === actor && moveId === 'hmailFetch' && actor.hmLost) a.hmBack = a.t0 + HMAIL_BACK; return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const mine = a.actor.side === 'hero', T = mine ? F.living('enemy').filter(u => u.hmWorn) : [], pre = T.map(u => u.hp), r = fr0(F, a, b);
    if (mine) {
      if (F.hmSmoke && water(a, b)) hmailOut(F, 'water');
      T.forEach((u, i) => { const W = u.hmWorn; if (!W || u.hp >= pre[i] || u.down) return; W.hp += pre[i] - u.hp; if (W.hp >= u.hpMax * HMAIL_WEAR) hmailKnock(F, u, 'hit'); });
    } else if (b.grade === 'clean' && b.key === 'act') {
      const u = a.actor; if (F.hmSmoke && F.hmSmoke.to === u) hmailOut(F, 'block');
      if (u.hmWorn && !a.hmKnock) { a.hmKnock = true; hmailKnock(F, u, 'block'); }
      // a piece of it goes flying, when the last blow has landed
      if (hmailIs(u) && a.move.loses && !u.hmLost) u.hmLost = { k: a.move.loses, at: a.blows[a.blows.length - 1].L };
    }
    return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null; if (a && a.hmBack && F.t >= a.hmBack) { a.hmBack = null; if (!a.actor.down) { const k = a.actor.hmLost && a.actor.hmLost.k; a.actor.hmLost = null; fightEmit(F, 'hmailBack', { unit: a.actor, k }); } }
    const r = fu0(F);
    if (!F.over && F.phase !== 'act') for (const u of F.units) if (hmailIs(u) && u.down && !u.hmGone) hmailLeave(F, u);
    const S = F.hmSmoke; if (S && !F.over && !hmailOn(F, S.to)) { F.hmSmoke = null; const to = hmailPal(F, S.from); if (to) { F.hmSmoke = { from: S.from, to, t: F.t }; fightEmit(F, 'hmailSmoke', { unit: to, from: S.from, again: true }); } else fightEmit(F, 'hmailOut', { unit: S.to, from: S.from, how: 'gone' }); }
    return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, S = F.hmSmoke, u = a && a.actor; let on = false;
    if (S && u && u.side === 'hero' && water(a)) hmailOut(F, 'water');
    else if (S && u === S.to && !u.down && !u.broken && (a.move.blows || []).length) { hmailWear(F, u); on = true; }
    const r = fe0(F); if (on && F.phase === 'gap') F.gapT += 1.1; return r;          // (everybody watches it get dressed)
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks hmailAuto)
// Its friends go first; a water spell is worth a turn while the smoke is on its way.
function hmailAuto(F, u, id, m, t) {
  if (m.ally) return 0; let v = 0; const wet = m.el === 'water' || (m.blows || []).some(b => b.el === 'water'); if (F.hmSmoke && wet) v += 55;
  if (t && hmailIs(t) && (m.blows || []).length) { const pal = hmailPal(F, t); if (pal) { let n = 0; for (const b of m.blows) if ((b.str || 0) + (b.mag || 0) > 0) n += fightDamage(u, t, b, m, 1, F.K); v -= n >= t.hp ? (pal.hp < pal.hpMax * 0.35 ? 10 : 45) : 14; } }
  return v;
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks hmailStatuses)
function hmailStatuses(F, u, add) {
  if (u.down) return; if (hmailIs(u)) { if (u.hmLost) add('hmailLost'); else if (hmailPal(F, u)) add('hmailIn'); }
  if (F.hmSmoke && F.hmSmoke.to === u) add('hmailDrift'); if (u.hmWorn) add('hmailWorn', u.hmWorn.n);
}
if (typeof GLOSSARY !== 'undefined') for (const e of [
  ['hmailIn', 'Living Smoke', 'If you beat it before its friends, its smoke gives one of them its armor. Beat it last.', 'Only smoke is wearing this armor. If you beat it while a friend is still standing, the smoke comes out and gives that friend two pieces of armor. Beat it last and that can\'t happen.'],
  ['hmailLost', 'Missing Piece', 'You knocked a piece off. It will spend its next turn getting it back.', 'A clean block knocks a piece of the Hollow Mail flying. It spends its next turn getting it back, so it doesn\'t attack.'],
  ['hmailDrift', 'Smoke Coming', 'After its next attack it gets two pieces of armor. A water spell or a clean block puts the smoke out.', 'The smoke from the Hollow Mail is going to this enemy. After its next attack, it gets two pieces of armor. Use any water spell, or block one hit of that attack CLEAN, and the smoke goes out.'],
  ['hmailWorn', 'Borrowed Armor', 'Each piece: 20% less damage taken, 14% more damage dealt. Hit it or block CLEAN to knock them off.', 'It\'s wearing pieces of the Hollow Mail. Each one means it takes 20% less damage and hits 14% harder. A piece falls off when it loses 7% of its health, or when you block one of its attacks CLEAN.'],
]) { const g = { id: e[0], name: e[1], icon: e[0], short: e[2], full: e[3] }; GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function hmailIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.hmailIn) return;
  const pal = { k: '#1c1a20', K: '#4a4750', W: '#b8b4bc', g: '#8c6a3c', G: '#e0bc7c', o: '#ff8a24', y: '#ffe08a', s: '#463d50', S: '#a094a8', b: '#6fd0f0' };
  STATUS_ART.hmailIn = { pal, rows: ['.S.sS..', '..sSs..', '.GggG..', '.KWKKk.', '.KkookK', '.KKkkk.', '..KKk..'] };
  STATUS_ART.hmailLost = { pal, rows: ['....GG.', '...KWKk', '...Kook', 'S...kk.', '.s.....', 'SsS..o.', '.sSs.o.'] };
  STATUS_ART.hmailDrift = { pal, rows: ['..SS...', '.SssS..', '.s.oSS.', '....ssS', '.SSs.s.', 'Ssss...', '.s.....'] };
  STATUS_ART.hmailWorn = { pal, rows: ['GG...GG', 'KWgGgKk', 'KWKKKKk', '.KKoKk.', '.KWKKk.', '.gGgGg.', '..kkk..'] };
}
hmailIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', hmailIcons);
