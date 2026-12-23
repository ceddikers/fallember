'use strict';
// THE TUSKER'S GRUDGE (plan 30, docs/plan/30-enemy-audit.md 5.2; the user, 2026-12-09: "Yeah that's a great fix to
// Tusker, maybe it can show a small thought bubble with the face of the ally it's thinking about lol"). Its rule, its
// new move, its mind and the engine hooks (data and engine only: tools/check.js loads this file in Node). How it looks
// is js/foes/tgrudge-fx.js.
//
// The plainest foe gets the plainest feeling: it holds a grudge.
//  - Its mark: whoever has hurt it most since its last turn. It changes the moment someone else passes them, and it
//    shows: the Tusker glares round at them, snorts, its bristles stand, and a thought bubble over its head holds their
//    face. Its next move that strikes one of you goes at its mark.
//  - Swap the marked fighter out and it loses them: at its turn it snorts at the empty place, turns round looking, and
//    that move goes at anyone. The grudge is gone.
//  - Each of its turns that it keeps the same mark, its rage grows (the bubble reddens). At three it uses RAMPAGE: it
//    turns and trots off the stage, the ground shakes, and it comes back at a full gallop straight through its mark,
//    wheels, and runs back through them. Two heavy hits. The grudge is spent.
//  - Easy the first time: in a run's first fight the grudge shows, but Rampage never comes.

Object.assign(MOVES, {
  tkRampage: {
    name: 'Rampage', who: 'tusker', reach: 54, delay: 1.4, banner: true, tkRampage: true,
    lead: [[0.3, 'tkGlare', 0.3, 'out'], [0.62, 'tkSnortUp', 0.32], [0.9, 'paw', 0.28], [1.1, 'pawDown', 0.2],
      [1.45, 'tkTurnOff', 0.35, 'in'], [2.0, 'tkTrotOff', 0.55, 'lin'], [2.25, 'tkOff', 0.25, 'lin'], [2.5, 'tkOffTurn', 0.25]],
    blows: [
      { at: 3.5, input: 'guard', wt: 14, str: 1.25, wind: -0.9, sfx: 'tSquealC', body: true, tkPass: 1,
        keys: [[-0.95, 'tkOffSet', 0.05], [-0.02, 'tkRun', 0.88, 'lin'], [0, 'ram', 0.02, 'lin'], [0.34, 'tkThrough', 0.34, 'lin']] },
      { at: 5.15, input: 'guard', wt: 14, str: 1.25, wind: -0.6, sfx: 'tSquealC', body: true, tkPass: 2,
        keys: [[-1.06, 'tkSkid', 0.38, 'out'], [-0.74, 'tkWheel', 0.32, 'in'], [-0.02, 'tkRunB', 0.72, 'lin'], [0, 'tkRamB', 0.02, 'lin'], [0.34, 'tkPastB', 0.34, 'lin']] },
    ],
    tail: [[0.4, 'tkSkidB', 0.3, 'out'], [0.95, 'tkTurnBack', 0.55], [1.3, 'home', 0.35, 'out']], end: 1.3,
  },
});

// ---------------------------------------------------------------- the rule
const tkOn = u => !!(u && u.kind === 'tusker' && KITS.tusker && KITS.tusker.grudge);
// (a run's first fight: no Rampage yet)
const tkRageOk = F => !(typeof Run !== 'undefined' && Run.s && (Run.s.fights || 0) < 1 && !F.noRunCheck);
function tkSetMark(F, u, h, why) {
  const m = u.mem;
  if (m.mark === h) return;
  m.mark = h; m.rage = 0; m.markT = F.t;
  fightEmit(F, 'tkMark', { unit: u, mark: h, why });
}
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const foe = a.actor.side === 'hero' ? a.target : null, hp0 = foe && tkOn(foe) ? foe.hp : null;
    const r = fr0(F, a, b);
    // whoever hurt it most since its last turn is its mark
    if (hp0 != null && foe.hp < hp0 && !foe.down) {
      const m = foe.mem, hurt = m.hurt = m.hurt || new Map(), by = a.actor;
      hurt.set(by, (hurt.get(by) || 0) + hp0 - foe.hp);
      let top = null, best = 0; for (const [h, n] of hurt) if (n > best && F.units.includes(h) && !h.down) { top = h; best = n; }
      if (top && top !== m.mark && (!m.mark || best > (hurt.get(m.mark) || 0))) tkSetMark(F, foe, top, 'hurt');
    }
    // Rampage spent the grudge
    if (tkOn(a.actor) && a.move.tkRampage && a.blows[a.blows.length - 1] === b) { a.actor.mem.mark = null; a.actor.mem.rage = 0; a.actor.mem.hurt = new Map(); fightEmit(F, 'tkMark', { unit: a.actor, mark: null, why: 'spent' }); }
    return r;
  };
}
// its turn: the move it means (its own dice), then who it goes for. Rage grows each turn it keeps its mark.
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (tkOn(actor) && !F.script) {
      const m = actor.mem, M = MOVES[moveId], h = m.mark;
      if (h && (!F.units.includes(h) || h.down)) {
        // lost: swapped out (or felled); it looks round for them, and goes at anyone
        fightEmit(F, 'tkLost', { unit: actor, mark: h });
        m.mark = null; m.rage = 0;
      } else if (h && !M.all && !M.ally) {
        target = upTaunter(F) || h;          // (plan 70: Over Here! pulls it off its mark)
        m.rage = (m.rage || 0) + 1;
        if (m.rage >= 3 && tkRageOk(F) && moveId !== 'tkRampage') moveId = 'tkRampage';
      }
      m.hurt = new Map();
    }
    return fs0(F, actor, moveId, target);
  };
}

KITS.tusker.grudge = true;
KITS.tusker.moves.push('tkRampage');
// test fights: the act's party against one Tusker (hero, mage, duelist), and one already at rage 2 on the hero
FIGHTS.tkGrudge = { name: 'Grudge', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }, { kind: 'mage', x: 186, y: FIGHT_Y - 30 }], enemies: [{ kind: 'tusker', x: 452, y: FIGHT_Y }] };
FIGHTS.tkRage = Object.assign({}, FIGHTS.tkGrudge, { tkRage: 2 });
FIGHTS.tkMarked = Object.assign({}, FIGHTS.tkGrudge, { tkRage: 0, tkWho: 'mage' });
FIGHTS.tkMarked1 = Object.assign({}, FIGHTS.tkGrudge, { tkRage: 1 });
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o);
    if (def.tkRage != null) { F.noRunCheck = true; for (const u of F.units) if (tkOn(u)) { u.mem.mark = F.units.find(q => q.kind === (def.tkWho || 'hero')); u.mem.rage = def.tkRage; u.mem.markT = 0.5; } }
    return F;
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js autoSwap asks tkThreat)
// The swap is the answer: one a Tusker will rampage at on its next turn goes to the bench (the hero never leaves).
function tkThreat(F, h) {
  return F.units.some(t => tkOn(t) && !t.down && t.mem.mark === h && (t.mem.rage || 0) >= 2 && tkRageOk(F));
}

// ---------------------------------------------------------------- its status icon (main.js unitStatuses asks tkStatuses)
function tkStatuses(F, u, add) {
  if (!tkOn(u) || u.down || !u.mem.mark) return;
  add('grudge', u.mem.rage || 0);
}
if (typeof GLOSSARY !== 'undefined') {
  const e = { id: 'grudge', name: 'Grudge', icon: 'grudge', unit: 'rage', short: 'It goes for whoever hurt it most. At 3 rage it rampages. Swap them out to lose it.',
    full: 'A Tusker remembers who hurt it most since its last turn and goes for them. Each turn it keeps the same grudge, its rage grows. At three it rampages: it runs right through them twice. Swap that fighter out and it loses them.' };
  GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e;
}
function tkIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.grudge) return;
  STATUS_ART.grudge = { pal: { a: '#ffe8a0', b: '#ff6a3a', c: '#a8301a', d: '#3a1a10' }, rows: ['b.....b', 'cb...bc', '.cb.bc.', '..d.d..', '.aa.aa.', '.bd.bd.', '.......'] };
}
tkIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', tkIcons);
