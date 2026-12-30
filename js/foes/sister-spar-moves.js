'use strict';
// THE FIRST SPAR (plan 69 section 3, step 3): Ash's sister when she is only fire, and the rule all of her spars are built on. Only rules and
// timing here; what it looks like is js/foes/sister-spar.js. Not in the game yet: tools/film.html and tools/spar.html load these.
//
// THE ONE FIRE. There is one fire, and somebody has it (F.s1.who):
//   her     where it starts: she takes it out of Ash's sword. She hits harder, and each of her moves ends in blows made of fire (def.sisFire)
//   one of  block one of those CLEAN and it jumps to whoever blocked it. For their next two turns they hit harder and set her burning,
//   you     and she goes for them, with quick plain cuts. If one of her cuts gets through on them she has it back; so does she when the two turns are over
//   Ash     his sword is dark while anybody else has it: his fire skills still hit, but not as fire, and they set nobody burning
// It always goes back to her in the end, so somebody who blocks everything still sees her best moves.
//
//   sisThree  sisElbow  sisRoof     with the fire: as they are in sister-moves.js
//   sisThreeB sisElbowB sisRoofB    without it: half as long, no last cut, no wheel, no star

const S1_TURNS = 2, S1_HOLD = 1.3, S1_HERS = 1.2, S1_BURN = 2;
const S1_HOT = ['sisThree', 'sisElbow', 'sisRoof'], S1_BARE = ['sisThreeB', 'sisElbowB', 'sisRoofB'];
const s1Is = u => !!u && u.kind === 'sister1';
const s1Has = (F, u) => !!(F && F.s1 && F.s1.who === u);
const s1Dark = (F, u) => !!(F && F.s1 && u && u.kind === 'hero' && F.s1.who !== u);
const s1Aim = F => { const w = F.s1 && F.s1.who; return w && w.side === 'hero' && !w.down && !w.veiled && F.units.includes(w) ? w : null; };          // (without it she wants it back)

// the fire goes to somebody. why: took (a clean block), hit (one of hers got through), out (their two turns are over), down (they fell)
function s1Pass(F, to, why) {
  const S = F.s1, from = S.who; if (from === to) return; S.who = to; S.n = to.side === 'hero' ? S1_TURNS : 0; if (why === 'took') S.took = (S.took || 0) + 1;
  if (to === S.her && to.fx && to.fx.burn) { delete to.fx.burn; fightEmit(F, 'fxEnd', { unit: to, id: 'burn', how: 'fire' }); }          // (it was hers anyway)
  fightEmit(F, 's1Fire', { unit: to, from, why });
}

for (const [id, on] of [['sisThree', [3]], ['sisElbow', [1]], ['sisRoof', [0, 1, 2]]]) for (const i of on) MOVES[id].blows[i].sisFire = true;
Object.assign(MOVES, {
  // through them, up through them, down through them, and a hop home. The wait is in the turn, or in the air
  sisThreeB: {
    name: 'Three Cuts', who: 'sister', reach: 43, delay: 0.95, plan: sisPlan, sis: 'threeB', aimAt: s1Aim,
    lead: [[0.12, 'up', 0.12], [0.28, 'n1p', 0.16, 'out'], [0.4, 'n1p', 0], [0.5, 'n1d', 0.1, 'in']],
    blows: [
      { at: 0.8, input: 'guard', wt: 5, str: 0.4, wind: -0.18, sfx: 'rvSwish', keys: [[-0.13, 'n1d', 0], [0, 'n1c', 0.13, 'in'], [0.09, 'n1f', 0.09, 'out'], [0.2, 'n1f', 0], [0.34, 'n1s', 0.14]] },
      { at: 1.38, input: 'guard', wt: 5, str: 0.4, wind: -0.18, sfx: 'rvSwish', holds: [0, 0.32], keys: [[-0.2, 'n2g', 0.1], [-0.13, 'n2g', 0], [0, 'n2c', 0.13, 'in'], [0.12, 'n2f', 0.12, 'out'], [0.24, 'n2t', 0.12, 'lin'], [0.37, 'n3g', 0.13, 'lin'], [0.37, 'n3g0', 0]] },
      { at: 1.96, input: 'guard', wt: 7, str: 0.55, wind: -0.2, sfx: 'rvSwish', holds: [0, 0.26], keys: [[-0.13, 'n3g0', 0], [0, 'n3c', 0.13, 'in'], [0.07, 'n3f', 0.07, 'out'], [0.3, 'n3f', 0]] }],
    tail: [[0.38, 'oP', 0.08], [0.5, 'hopA', 0.12], [0.7, 'hopA', 0], [0.78, 'bounce', 0.08], [0.94, 'up', 0.16], [1.08, 'idle', 0.14]], end: 1.2,
  },
  // straight in at a run, round behind them, the elbow, and a plain cut on the way past
  sisElbowB: {
    name: 'Just the Elbow', who: 'sister', reach: 43, delay: 0.95, plan: sisPlan, sis: 'elbowB', aimAt: s1Aim,
    lead: [[0.12, 'up', 0.12], [0.22, 'dash', 0.1], [0.5, 'dash', 0], [0.66, 'eT', 0.14], [0.82, 'eT', 0]],
    blows: [
      { at: 1.12, input: 'guard', wt: 4, str: 0.3, wind: -0.16, sfx: 'rvSwish', body: true, keys: [[-0.12, 'eG', 0.16], [0, 'eE', 0.12, 'in'], [0.18, 'eL', 0.18, 'out']] },
      { at: 1.78, input: 'guard', wt: 7, str: 0.7, wind: -0.2, sfx: 'rvSwish', holds: [0, 0.3, 0.6], keys: [[-0.46, 'eL', 0], [-0.32, 'eW', 0.14, 'out'], [-0.2, 'eR', 0.12], [-0.12, 'eR', 0], [0, 'eC', 0.12, 'in'], [0.1, 'eF', 0.1, 'out']] }],
    tail: [[0.26, 'eH', 0.16, 'out'], [0.5, 'eH', 0], [0.62, 'b1', 0.12], [0.88, 'b2', 0.26, 'lin'], [1.12, 'b3', 0.24, 'lin'], [1.3, 'up', 0.18], [1.42, 'idle', 0.12]], end: 1.46,
  },
  // up as high as anybody can jump, a look down, and the sword first
  sisRoofB: {
    name: 'Off a Step', who: 'sister', reach: 41, delay: 1, plan: sisPlan, sis: 'roofB', aimAt: s1Aim,
    lead: [[0.12, 'up', 0.12], [0.26, 'oG', 0.14], [0.38, 'oG', 0], [0.5, 'oD', 0.12, 'out'], [0.56, 'oU', 0.06, 'out'], [0.76, 'oU', 0]],
    blows: [{ at: 1.36, input: 'guard', wt: 8, str: 1, wind: -0.24, sfx: 'rvHeavy', holds: [0, 0.28, 0.56], keys: [[-0.46, 'oV', 0.2, 'out'], [-0.24, 'oV', 0], [-0.14, 'n3g0', 0.1], [0, 'oC', 0.1, 'in'], [0.08, 'oL', 0.08, 'out']] }],
    tail: [[0.34, 'oL2', 0.26], [0.46, 'oL2', 0], [0.54, 'oP', 0.08], [0.62, 'n4r', 0.08, 'lin'], [0.86, 'n4q', 0.24, 'lin'], [0.96, 'n5l', 0.1, 'lin'], [0.96, 'n5m', 0], [1.14, 'up', 0.18], [1.24, 'idle', 0.1]], end: 1.28,
  },
  // (a burn took the last of her between turns: nothing more than putting the sword down, and then she sits, as she does after any last hit)
  sisEnough: { name: 'Enough', noName: true, calm: true, who: 'sister', ranged: true, blows: [], delay: 1, lead: [[0.2, 'up', 0.2]], tail: [], end: 0.24 },
});

// never the same one twice running; Off the Roof is never more than three of her turns away
function s1Ai(F, u) {
  const m = u.mem, hot = s1Has(F, u); if (u.minHp && u.hp <= u.minHp) return 'sisEnough'; if (F.s1.only) return F.s1.only;
  const L = hot ? S1_HOT : S1_BARE, k = hot ? 'hot' : 'bare', n = m[k + 'N'] = (m[k + 'N'] || 0) + 1, out = id => { if (id === L[2]) m[k + 'R'] = n; m[k] = id; return id; };
  if (n === 1) return out(L[0]); if (n - (m[k + 'R'] || 0) >= 3) return out(L[2]);
  const P = L.filter(id => id !== m[k]); return out(P[Math.floor(F.rng() * P.length)]);
}
KITS.sister1 = { get name() { return typeof nameIn === 'undefined' ? 'Sister' : nameIn('{sister}'); }, art: 'sister', boss: true, yields: 1e-9, hp: 23000, stats: { str: 70, mag: 70, def: 22, res: 22, spd: 40, eva: 3 }, stagger: 70, weak: [], resist: ['fire'], immune: ['stun', 'sleep'],
  moves: S1_HOT.concat(S1_BARE), ai: s1Ai,
  onLand(F, a, b, r) {
    const S = F.s1, t = a.target; if (!S || t.side !== 'hero') return;
    if (b.def.sisFire && S.who === a.actor && !a.s1Took && r.g === 'clean' && b.key === 'act' && !t.down) { a.s1Took = true; s1Pass(F, t, 'took'); }
    else if (!b.def.sisFire && S.who === t && !r.inTime && !b.sidestep) s1Pass(F, S.her, 'hit');
  } };
FIGHTS.sister1 = { get name() { return typeof nameIn === 'undefined' ? 'Sister' : nameIn('{sister}'); }, field: 'woundin', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'sister1', x: 452, y: FIGHT_Y }] };
if (typeof withParty === 'function') FIGHTS.sister1Act = withParty(FIGHTS.sister1, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
for (const id of S1_HOT.concat(S1_BARE)) FIGHTS['s1' + id.slice(3)] = Object.assign({}, FIGHTS.sister1, { s1Only: id, s1Who: /B$/.test(id) ? 'hero' : '' });          // (test fights: one move only)

// ---------------------------------------------------------------- the rule, round the engine
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o), u = F.units.find(s1Is); if (!u) return F;
    u.sisSolid = 1; F.s1 = { her: u, who: u, n: 0, only: def.s1Only || '', took: 0 }; for (const q of F.units.concat(F.bench || [])) q.s1F = F;
    if (def.s1Who) { const h = F.units.find(q => q.side === 'hero' && q.kind === def.s1Who); if (h) { F.s1.who = h; F.s1.n = def.s1Turns || S1_TURNS; } }
    return F;
  };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { const F = to && to.s1F, S = F && F.s1; if (!S || S.who !== from) return fd0(from, to, d, m, mul, K); return fd0(from, to, d, m, (mul == null ? 1 : mul) * (from.side === 'hero' ? S1_HOLD : S1_HERS), K); };
  // his fire isn't fire while his sword is dark, and hers doesn't keep anyone's off her while somebody else has it
  const el0 = fightElement;
  fightElement = function (to, d, m) { const F = to && to.s1F, S = F && F.s1, e = d.el || (m && m.el); if (!S || to !== S.her || e !== 'fire') return el0(to, d, m); const w = F.act ? F.act.actor : F.turn; return s1Dark(F, w) || S.who !== S.her ? 1 : el0(to, d, m); };
  const br0 = fxBurnRoll; fxBurnRoll = function (F, u, d) { return s1Dark(F, u) ? false : br0(F, u, d); };
  const bl0 = fxBlocked; fxBlocked = function (u, id) { return id === 'burn' && s1Is(u) && s1Has(u.s1F, u) ? 'immune' : bl0(u, id); };
  const en0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act; en0(F); const S = F.s1; if (!S || F.over) return;
    if (S.who.side === 'hero' && a.actor === S.who && !a.free) { if (--S.n <= 0) s1Pass(F, S.her, 'out'); else fightEmit(F, 's1Left', { unit: S.who, n: S.n }); }
  };
  const up0 = fightUpdate;
  fightUpdate = function (F) { const S = F.s1; if (S && S.who.down && S.who !== S.her && !F.over) s1Pass(F, S.her, 'down'); return up0(F); };
  const em0 = fightEmit;
  fightEmit = function (F, type, data) {
    const r = em0(F, type, data), S = F.s1; if (!S) return r;
    if (type === 'swap' && data.out === S.who) { S.who = data.inn; em0(F, 's1Fire', { unit: data.inn, from: data.out, why: 'swap' }); }          // (whoever comes in is handed it)
    if (type === 'land' && data && data.act && data.act.actor === S.who && S.who.side === 'hero' && data.dmg > 0 && !data.act.s1Lit && !S.her.down) { data.act.s1Lit = true; fightAfflict(F, S.her, 'burn', { n: S1_BURN, by: S.who }); }
    return r;
  };
}

// ---------------------------------------------------------------- what the icons and notes say
if (typeof clbStatuses === 'function') {
  const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); const S = F.s1; if (!S || u.down) return; if (S.who === u) add(u === S.her ? 'sisFire' : 'sisHeld', u === S.her ? undefined : S.n); else if (s1Dark(F, u)) add('sisDark'); };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'sisFire', name: 'The fire', icon: 'sisFire', short: 'She hits harder. Block the last hit of her move CLEAN to take the fire.', full: 'There is only one fire, and she took it out of {hero}\'s sword. While she has it she does 20% more damage, cannot catch Burn, and the last hit of each move is made of fire. Blocking that hit CLEAN moves the fire to the fighter who blocked it. When she drops from the sky, blocking any of her hits CLEAN takes the fire.' },
  { id: 'sisHeld', name: 'The fire', icon: 'sisHeld', unit: 'turn', short: 'Does 30% more damage and causes Burn. She attacks this fighter, and her hits take the fire back.', full: 'This fighter took her fire. Their attacks do 30% more damage and cause Burn. She only attacks this fighter now, with quick plain cuts. If one gets through the block, she has the fire again. It goes back to her after 2 of this fighter\'s turns. After a swap, whoever comes in gets it.' },
  { id: 'sisDark', name: 'Dark sword', icon: 'sisDark', short: '{hero}\'s fire skills count as fire only when he has the fire.', full: 'The fire is out of {hero}\'s sword. His fire skills still hit and he still builds Heat, but they do not count as fire and cannot cause Burn. When {hero} takes the fire, his sword lights again.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
const s1Icons = () => { const pal = { r: '#c8446c', o: '#f0823a', y: '#ffc24a', w: '#fff2c4', d: '#4a4458', g: '#8a84a0', l: '#c8c4d8' }; Object.assign(STATUS_ART, {
  sisFire: { pal, rows: ['...o...', '.o.y.o.', '..yyy..', 'oyywyyo', '.ywwwy.', '.y...y.', '.......'] },
  sisHeld: { pal, rows: ['...r...', '..ro...', '..ooro.', '.royoo.', '.oywyo.', '.oywyo.', '..ooo..'] },
  sisDark: { pal, rows: ['.....dl', '....dgl', '...dgl.', 'd.dgl..', '.ddl...', '.ddd...', 'd...d..'] },
}); };
if (typeof STATUS_ART !== 'undefined') s1Icons(); else if (typeof addEventListener === 'function') addEventListener('load', s1Icons);
// (the line under her move's name says how to take the fire, until somebody has done it twice)
if (typeof foeTell === 'function') { const f0 = foeTell; foeTell = function (a, id) { const S = a && a.actor && a.actor.s1F && a.actor.s1F.s1; return S && a.actor === S.her && S.who === S.her && S.took < 2 && (a.move.blows || []).some(b => b.sisFire) ? 'Block her last hit CLEAN to take the fire' : f0(a, id); }; }
