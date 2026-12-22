'use strict';
// WHAT THE DEALER GIVES (docs/plan/56-three-more-secret-bosses.md, section 2.7, step 5). His road event: js/table.js.
//   House Edge, Double Down, Last Card   his boons, one to pick each time he is beaten.
//   The Deck     a keepsake: once a run, a pick of boons can be dealt again, three new ones in place of the three on offer.
//                (The plan said boons, gear or a level-up skill. Only boons come as a pick of three in this game.)
//   The Ace      Ash's relic sword, the first time he is beaten; a second Heartstone after that. Ash's first hit in every
//                fight is a critical hit.

// ---------------------------------------------------------------- the Ace, its shape
// Black steel with a white edge, square at the end with one corner cut off, a white spade for a guard and a white pommel with
// a red dot. (The user's pick of three shapes, 2026-12-21: "B". The other two are on tools/acesheet.html.)
const DL_CARD = ['#3a3440', '#a49c94', '#e8e0d0', '#fffaf0'], DL_INK = ['#0a0a10', '#20202c', '#3e3e50', '#8a8aa0'], DL_RED = ['#5a0c14', '#b8202c', '#f05048', '#ffb0a0'];
if (typeof WEAPON_LOOKS !== 'undefined') WEAPON_LOOKS.ace = { blade: { half: [[0, 1.3, 1.3], [0.06, 1.7, 1.7], [0.93, 1.7, 1.7], [1, 0.6, 1.7]], core: [0.1, 0.84] },
  steel: DL_INK, guard: DL_CARD, grip: '#3a0c14', soul: ['#c8c0b0', '#fffaf0', '#ffffff'], x: ['dlSpade'] };
if (typeof lookSwordX === 'function') {
  const dlSword0 = lookSwordX;
  lookSwordX = function (H, T, P) {
    dlSword0(H, T, P); const X = P.lookX; if (!X || !X.includes('dlSpade')) return;
    const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1; if (L <= 9) return;
    const ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }), g0 = 1.8, s = (d, w) => at(g0 + d, w);
    const W = Looks.ramp(DL_CARD), K = Looks.ramp(DL_INK), R = Looks.ramp(DL_RED);
    // the spade, wider than the blade: its point up the blade, its two round lobes toward the hand, three black pips on it
    prPart(); prEll(s(1.4, -2.5), 2.5, 2.5, W, 0.25); prEll(s(1.4, 2.5), 2.5, 2.5, W, 0.25); prPoly([s(1.2, -4.8), s(8, 0), s(1.2, 4.8)], W, 0.25);
    prDot(s(1.4, -2.5), K.m); prDot(s(1.4, 2.5), K.m); prDot(s(4.4, 0), K.m);
    prPart(); prEll(at(-3.6), 1.3, 1.3, W, 0.5); prDot(at(-3.6), R.m);
  };
}
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.ace = NEW_WEAPONS.ace = { name: 'The Ace', slot: 'weapon', rar: 4, relic: true, own: 'THE DEALER', stat: { str: 24, crit: 5 },
    fx: { aceFirst: 1 }, text: "His first hit in every fight is a critical hit, unless you miss the press.",
    fx5: { aceFirst: 2 }, text5: "His first two hits in every fight are critical hits, unless you miss the press.", embers: 200 };
  // its picture in the bags: the black blade, the white spade at the guard
  if (typeof IT_ART !== 'undefined') { IT_ART.ace = '........www/.......wCCw/......wCCw./.....wCCw../....wCCw.../..w.wCw..../.wwwwC...../wwwwo....../.wwooo...../..C..o...../.C.........'; IT_SPECIAL.ace = 'ace'; }
  ITEMS.relic_ace = { name: 'Relic: The Ace', rar: 4, kind: 'relic', gear: 'ace' };
}

// ---------------------------------------------------------------- his boons, and the Deck
Object.assign(FIGHT_MODS, {
  houseEdge: 0,       // House Edge: a clean guard gives that fighter this much Focus (once for each enemy move)
  doubleDown: 0,      // Double Down: after a skill with every press clean, that fighter's next skill deals this much more
  lastCard: 0,        // Last Card: 1, once a fight, a fighter who would fall stays up on 1 HP if the guard before that blow was clean (or that one was)
  deck: 0,            // the Deck: 1, the party has it (what it does is outside the fights: the reward screen)
  aceFirst: 0,        // the Ace: this many of his first hits in a fight are critical hits
});
if (typeof BOONS !== 'undefined') Object.assign(BOONS, {
  houseEdge:  { party: true, tier: 2, set: true, own: 'THE DEALER', name: 'House Edge', text: 'A clean block or dodge gives that fighter 2 Focus.', mod: { houseEdge: 2 } },
  doubleDown: { party: true, tier: 2, set: true, own: 'THE DEALER', name: 'Double Down', text: "After a skill with every press clean, that fighter's next skill deals 50% more damage.", mod: { doubleDown: 0.5 } },
  lastCard:   { party: true, tier: 2, set: true, own: 'THE DEALER', name: 'Last Card', text: 'Once each fight, a fighter who would fall stays up with 1 HP, if their last block or dodge before that hit was clean.', mod: { lastCard: 1 } },
  kDeck:      { party: true, keep: true, set: true, tier: 2, name: 'The Deck', text: 'Once each run, when you are offered three boons, you can deal three new ones instead.', mod: { deck: 1 } },
});
const DEALER_BOONS = ['houseEdge', 'doubleDown', 'lastCard'];
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // a red chip with a gold ring and a pale middle
    houseEdge: ['...............', '.....GGGGG.....', '...GGgggggGG...', '..GggRRRRRggG..', '..GgRrrrrrRgG..', '.GgRrryyyrrRgG.', '.GgRryyyyyrRgG.', '.GgRryyyyyrRgG.', '.GgRrryyyrrRgG.', '..GgRrrrrrRgG..', '..GggRRRRRggG..', '...GGgggggGG...', '.....GGGGG.....', '...............', '...............'],
    // two cards, the one on top laid sideways across it, a gold mark on each
    doubleDown: ['...............', '..nnnnnnn......', '..nwwwwwn......', '..nwrwwwn......', '..nwwwwwn......', '..nwwnnnnnnnnn.', '..nwwnwwwwwwwn.', '..nwwnwwwgwwwn.', '..nwwnwwgggwwn.', '..nwwnwwwgwwwn.', '..nnnnwwwwwwwn.', '......nnnnnnnn.', '...............', '...............', '...............'],
    // one card standing alone, a red heart on it
    lastCard: ['...............', '...nnnnnnnn....', '...nwwwwwwn....', '...nwrwwwwn....', '...nwwwwwwn....', '...nwrrwrrn....', '...nwrrrrrn....', '...nwwrrrwn....', '...nwwwrwwn....', '...nwwwwwwn....', '...nwwwwrwn....', '...nwwwwwwn....', '...nnnnnnnn....', '...............', '...............'],
    // his deck, squared, the top card's back in red
    kDeck: ['...............', '...............', '....RRRRRRRR...', '...RrprprprR...', '...RprprprpR...', '...RrprprprR...', '...RprprprpR...', '...RrprprprR...', '...RprprprpR...', '...RrprprprR...', '...RRRRRRRRn...', '...nnnnnnnnn...', '....nnnnnnnn...', '...............', '...............'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'doubleDown', name: 'Double Down', icon: 'doubleDown', short: 'The next skill deals 50% more damage.', full: 'Comes from the Double Down boon. This fighter used a skill with every press clean, so their next skill deals 50% more damage.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
if (typeof STATUS_ART !== 'undefined') STATUS_ART.doubleDown = { pal: { w: '#f6f1e6', n: '#7a6a5a', g: '#dcbe72', r: '#e8503a' }, rows: ['nnnn...', 'nwrn...', 'nwnnnnn', 'nwnwwwn', 'nnnwgwn', '...wwwn', '...nnnn'] };
if (typeof giftStatuses === 'function') {
  const gs0 = giftStatuses;
  giftStatuses = function (F, u, add) { gs0(F, u, add); if (!u.down && u.side === 'hero' && F.mods.doubleDown && u.ddReady) add('doubleDown'); };
}

// ---------------------------------------------------------------- the rules
const dlSkill = m => !!(m && m.cost && !m.ult);
{
  // a press on an enemy's blow: it and the one before are kept on the one it was aimed at (Last Card: the blow that fells someone was
  // nearly always missed, so it looks at the guard before it), and a clean one pays (House Edge)
  const rs0 = fightResolve; fightResolve = function (F, a, b) {
    const t = b.tgt || a.target, guard = a.actor && a.actor.side === 'enemy' && t && t.side === 'hero' && b.input && b.input !== 'auto' && b.grade;
    if (guard) { t.dlPrev = t.dlGuard; t.dlGuard = b.grade; }
    const out = rs0.apply(this, arguments);
    if (guard && b.grade === 'clean' && F.mods.houseEdge && !t.down) { const on = a.heOn = a.heOn || []; if (!on.includes(t)) { on.push(t); fightGain(t, F.mods.houseEdge); fightBoon(F, t, 'houseEdge'); } }
    return out;
  };
  const hu0 = fightHurt; fightHurt = function (F, u, dmg) {
    if (F.mods.lastCard && !F.lcUsed && u.side === 'hero' && !u.down && dmg > 0 && u.hp - dmg <= 0 && (u.dlGuard === 'clean' || u.dlPrev === 'clean') && !(u.fx && u.fx.revive)) {
      F.lcUsed = true; u.hp = 1; fightBoon(F, u, 'lastCard'); return;
    }
    return hu0.apply(this, arguments);
  };
  // Double Down: on in the skill's blows, then the action's end says whether the next one gets it
  const tb0 = twBoost; twBoost = function (F, a, b, beat) {
    const k = tb0(F, a, b, beat), u = a.actor; if (!u || u.side !== 'hero' || beat || !u.ddReady || !F.mods.doubleDown || !dlSkill(a.move) || !((b.def.str || 0) + (b.def.mag || 0))) return k;
    a.ddOn = true; fightBoonOnce(F, a, u, 'doubleDown'); return k * (1 + F.mods.doubleDown);
  };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor;
    if (u && u.side === 'hero' && F.mods.doubleDown && dlSkill(a.move) && !a.counter) {
      if (a.ddOn) u.ddReady = false;
      const P = fightPresses(a); if (P.length && P.every(q => q.grade === 'clean')) u.ddReady = true;
    }
    return ea0.apply(this, arguments);
  };
  // the Ace: his first hits in a fight are always critical hits
  const cr0 = fightCrit; fightCrit = function (F, u, clean) {
    const n = u.side === 'hero' ? modsOf(F, u).aceFirst : 0;
    if (n && (u.aceN || 0) < n) { u.aceN = (u.aceN || 0) + 1; return true; }
    return cr0.apply(this, arguments);
  };
  // (a first hit that crits on its own, a sure one or Steady Draw's, still counts as one of them)
  const rs1 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, n = u && u.side === 'hero' ? modsOf(F, u).aceFirst : 0, was = u && u.aceN;
    const out = rs1.apply(this, arguments);
    if (n && b.crit && u.aceN === was && (u.aceN || 0) < n) u.aceN = (u.aceN || 0) + 1;
    return out;
  };
}
// the auto-battle: a skill with Double Down on is worth half as much again
if (typeof clbAuto === 'function') { const ca = clbAuto; clbAuto = function (F, u, id, m, t) { const v = ca(F, u, id, m, t); return F.mods.doubleDown && u.ddReady && dlSkill(m) && !m.ally ? v + autoDamage(F, u, m, t).dmg * F.mods.doubleDown : v; }; }

// ---------------------------------------------------------------- the Deck: deal a pick of boons again
// A pick of three dealt from the run's boons (Run.pick or Run.offer) is marked with how it was dealt, so the reward screen can deal
// it again. A boss's own boons are not a deal (they are his three), so the Deck can't change them.
if (typeof Run !== 'undefined') {
  const pk0 = Run.pick, of0 = Run.offer;
  Run.pick = function (tier2) { const out = pk0.apply(this, arguments); Run.dlLast = { out, how: ['pick', tier2] }; return out; };
  Run.offer = function (n, tier2) { const out = of0.apply(this, arguments); Run.dlLast = { out, how: ['offer', n, tier2] }; return out; };
}
const deckMay = R => !!(R && R.dlHow && R.boons && R.boons.length && !R.whoFor && !R.copyFor && !R.svc && Run.s && !Run.s.deckUsed && Run.owns('kDeck'));
function deckDeal(R) {
  const s = Run.s, [fn, ...args] = R.dlHow, old = R.boons; let best = null;
  for (let i = 0; i < 6; i++) { const nx = (fn === 'offer' ? Run.offer : Run.pick).apply(Run, args), same = nx.filter(id => old.includes(id)).length; if (nx.length && (!best || same < best.same)) best = { nx, same }; if (best && !best.same) break; }
  if (!best) return false;
  s.deckUsed = true; R.boons = best.nx; R.dealt = true; Run.dlLast = null; return true;
}
if (typeof RunUI !== 'undefined') {
  const op0 = RunUI.open; RunUI.open = function (mode) {
    if (mode === 'reward' && this.reward && Run.dlLast && Run.dlLast.out === this.reward.boons) this.reward.dlHow = Run.dlLast.how;
    return op0.apply(this, arguments);
  };
  const ro0 = RunUI.rows; RunUI.rows = function () {
    const out = ro0.apply(this, arguments), R = this.reward;
    if (this.mode !== 'reward' || !deckMay(R) || !out.length || !out[out.length - 1] || out[out.length - 1].label !== 'Take nothing') return out;
    out.splice(out.length - 1, 0, { label: 'Deal again (the Deck)', sub: 'Three new boons in place of these. Once a run', act: () => { if (deckDeal(R)) { Sfx.play('ui'); this.sel = 0; this.t0 = App.wall; this.n = (this.n || 0) + 1; } } });
    return out;
  };
}
