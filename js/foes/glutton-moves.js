'use strict';
// THE GLUTTON (elite, area 3 act 1, plan 54 section 4): its moves, kit, its rule, its mind and test fights (data and engine only). Drawn in
// js/foes/glutton.js, effects in glutton-fx.js. Every name of its own starts with glt.
//
// A Glowmaw that never stopped eating. It can't stand up any more: it drags itself along by its front paws, and the whole stage is lit by its belly.
//
// ITS RULE: YOU CAN COUNT WHAT IT HAS EATEN.
//  - every ember in it shows through its skin, and each one makes it hit GLT_HOT harder;
//  - every perfect block makes it cough one up: back on the boards, yours to catch;
//  - its fire moves (Belch, Hot Breath, Heartburn) each burn three. With fewer than three in it, it can't use them;
//  - daze it and three come up at once.
//
//   gltSwallow  Swallow         It hauls itself over the nearest ember and eats it (0.95), and its jaws shut on whoever is next (1.95).
//   gltPaw      Heavy Paws      One paw (1.1), and the other (1.8).
//   gltFlop     Belly Flop      Up on its hind end, and all of it comes down on one of you (1.7).
//   gltLick     Lick the Stair  Its tongue, right along the boards through every one of you (1.2, 1.7, 2.2), and any ember that was in the way goes with it. Slow.
//   gltRoll     Roll Over       It tips over on its side and keeps going, over one of you and then who knows (1.5, 2.1, 2.7).
//   gltSecond   Second Helping  It sits back with its mouth open and the sky drops three into it; then it comes down (2.35).
//   gltBelch    Belch           (burns three) A swallow, a swallow, and a ring of burning gas (1.75). Burn.
//   gltBreath   Hot Breath      (burns three) It lies down flat and breathes out: a bank of scalding smoke that wanders about between you (1.7, 2.3, 2.9). Silence.
//   gltHeart    Heartburn       (burns three; under half health, or seven in it) It goes up in a fountain, and the fountain comes down (2.45, 3.0, 3.55). Burn.

const GLT_MAX = 9, GLT_START = 3, GLT_BURN = 3, GLT_HOT = 0.03;
Object.assign(MOVES, {
  gltSwallow: {
    name: 'Swallow', who: 'glutton', reach: 106, delay: 1.1, takes: 0.95, takesX: 92, takesGo: 0.6,
    lead: [[0.16, 'glSet', 0.16], [0.66, 'glDrag', 0.5, 'lin'], [0.84, 'swOver', 0.18, 'out'], [0.97, 'swEat', 0.13, 'in'], [1.3, 'swGulp', 0.3, 'out'], [1.66, 'biCoil', 0.34]],
    blows: [{ at: 1.95, input: 'guard', wt: 8, str: 1.0, big: true, keys: [[-0.05, 'biOpen', 0.18, 'in'], [0, 'biShut', 0.05, 'out'], [0.18, 'biHold', 0.16, 'out']] }],
    tail: [[0.5, 'glSet', 0.3], [1.16, 'glBack', 0.62, 'lin'], [1.5, 'idle', 0.34]], end: 1.54,
  },
  gltPaw: {
    name: 'Heavy Paws', who: 'glutton', reach: 92, delay: 1.1,
    lead: [[0.16, 'glSet', 0.16], [0.62, 'glDrag', 0.46, 'lin'], [0.9, 'paUp', 0.28]],
    blows: [
      { at: 1.1, input: 'guard', wt: 7, str: 0.8, keys: [[0, 'paHit', 0.18, 'in'], [0.16, 'paHitF', 0.16, 'out']] },
      { at: 1.8, input: 'guard', wt: 8, str: 0.9, big: true, keys: [[-0.26, 'paUpB', 0.34], [0, 'paHitB', 0.2, 'in'], [0.18, 'paHitBF', 0.18, 'out']] }],
    tail: [[0.5, 'glSet', 0.3], [1.12, 'glBack', 0.58, 'lin'], [1.46, 'idle', 0.34]], end: 1.5,
  },
  gltFlop: {
    name: 'Belly Flop', who: 'glutton', reach: 86, delay: 1.3,
    lead: [[0.16, 'glSet', 0.16], [0.6, 'glDrag', 0.44, 'lin'], [0.84, 'flLow', 0.24], [1.28, 'flUp', 0.42, 'out'], [1.48, 'flTop', 0.2]],
    blows: [{ at: 1.7, input: 'guard', wt: 13, str: 1.7, big: true, keys: [[0, 'flHitB', 0.2, 'in'], [0.14, 'flFlat', 0.12, 'out'], [0.34, 'flWob', 0.2]] }],
    tail: [[0.7, 'glSet', 0.34], [1.32, 'glBack', 0.58, 'lin'], [1.66, 'idle', 0.34]], end: 1.7,
  },
  gltLick: {
    name: 'Lick the Stair', who: 'glutton', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1, gltLicks: 0.95,
    lead: [[0.3, 'liLow', 0.3], [0.66, 'liBack', 0.34], [0.9, 'liOut', 0.2, 'in']],
    blows: [
      { at: 1.2, input: 'guard', wt: 5, str: 0.6, slow: 1, keys: [[0, 'liA', 0.26]] },
      { at: 1.7, input: 'guard', wt: 5, str: 0.6, slow: 1, keys: [[0, 'liB', 0.36]] },
      { at: 2.2, input: 'guard', wt: 5, str: 0.6, slow: 1, keys: [[0, 'liA', 0.36]] }],
    tail: [[0.24, 'liIn', 0.2, 'in'], [0.6, 'swGulp', 0.3, 'out'], [1.1, 'idle', 0.44]], end: 1.14,
  },
  gltRoll: {
    name: 'Roll Over', who: 'glutton', reach: 16, spread: 'row', mix: true, wild: true, backs: 62, walks: true, delay: 1.4,
    lead: [[0.4, 'roTip', 0.4], [0.62, 'roTipB', 0.2], [1.2, 'roGo', 0.56, 'in']],
    blows: [
      { at: 1.5, input: 'guard', wt: 11, str: 0.95, big: true, keys: [[0, 'roA', 0.3, 'lin']] },
      { at: 2.1, input: 'guard', wt: 11, str: 0.95, big: true, keys: [[0, 'roB', 0.6, 'lin']] },
      { at: 2.7, input: 'guard', wt: 11, str: 1.05, big: true, keys: [[0, 'roC', 0.6, 'lin']] }],
    tail: [[0.84, 'roHome', 0.84, 'out'], [1.2, 'roDizzy', 0.34], [1.6, 'idle', 0.4]], end: 1.64,
  },
  gltSecond: {
    name: 'Second Helping', who: 'glutton', ranged: true, delay: 1.2, gltFeeds: 1.2,
    lead: [[0.3, 'glSet', 0.3], [0.76, 'seUp', 0.44, 'out'], [1.2, 'seOpen', 0.3], [1.62, 'seOpen', 0], [1.82, 'seShut', 0.16, 'in'], [2.08, 'seGulp', 0.26]],
    // (it comes down first, and the floor it throws up gets to them on the beat)
    blows: [{ at: 2.44, input: 'guard', wt: 8, str: 0.8, big: true, keys: [[-0.16, 'flHitB', 0.2, 'in'], [0, 'flFlat', 0.14, 'out']] }],
    tail: [[0.5, 'flWob', 0.3], [0.94, 'idle', 0.42]], end: 0.98,
  },
  gltBelch: {
    name: 'Belch', who: 'glutton', ranged: true, delay: 1.2, burns: 1.42,
    lead: [[0.28, 'beSwell', 0.28], [0.5, 'beDown', 0.2], [0.78, 'beSwellB', 0.26], [0.98, 'beDown', 0.18], [1.3, 'beBack', 0.3, 'out']],
    blows: [{ at: 1.75, input: 'guard', wt: 10, mag: 1.22, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[-0.33, 'beOut', 0.12, 'in'], [-0.1, 'beOutF', 0.22, 'out']] }],
    tail: [[0.3, 'beShy', 0.32], [0.8, 'beShy', 0], [1.2, 'idle', 0.38]], end: 1.24,
  },
  gltBreath: {
    name: 'Hot Breath', who: 'glutton', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.3, burns: 1.3,
    lead: [[0.4, 'brIn', 0.4], [0.86, 'brInB', 0.42], [1.2, 'brLow', 0.3, 'in'], [1.36, 'brOut', 0.16]],
    blows: [
      { at: 1.7, input: 'guard', wt: 6, mag: 0.6, el: 'fire', inflict: { id: 'silence', n: 1 }, keys: [[0, 'brA', 0.3]] },
      { at: 2.3, input: 'guard', wt: 6, mag: 0.6, el: 'fire', inflict: { id: 'silence', n: 1 }, keys: [[0, 'brB', 0.5]] },
      { at: 2.9, input: 'guard', wt: 6, mag: 0.6, el: 'fire', inflict: { id: 'silence', n: 1 }, keys: [[0, 'brA', 0.5]] }],
    tail: [[0.4, 'brEnd', 0.36], [0.96, 'idle', 0.5]], end: 1.0,
  },
  gltHeart: {
    name: 'Heartburn', who: 'glutton', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.5, burns: 1.6,
    lead: [[0.34, 'heAche', 0.34], [0.6, 'heAcheB', 0.22], [0.86, 'heAche', 0.22], [1.2, 'heRear', 0.32], [1.6, 'heUp', 0.2, 'in']],
    blows: [
      { at: 2.45, input: 'guard', wt: 10, mag: 0.97, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[-0.5, 'heUpB', 0.3], [0, 'heWatch', 0.36]] },
      { at: 3.0, input: 'guard', wt: 10, mag: 0.97, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[0, 'heWatchB', 0.4]] },
      { at: 3.55, input: 'guard', wt: 10, mag: 0.97, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[0, 'heWatch', 0.4]] }],
    tail: [[0.4, 'heSag', 0.36], [0.9, 'heSag', 0], [1.36, 'idle', 0.44]], end: 1.4,
  },
});

const gltIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].belly, gltFed = u => u.fed || 0;
KITS.glutton = { name: 'The Glutton', art: 'glutton', elite: true, hp: 3600, stats: { str: 66, mag: 250, def: 22, res: 14, spd: 24 }, stagger: 70, weak: ['water'], resist: ['fire'],
  belly: true, wantsEmbers: true, moves: ['gltSwallow', 'gltPaw', 'gltFlop', 'gltLick', 'gltRoll', 'gltSecond', 'gltBelch', 'gltBreath', 'gltHeart'],
  gotEmber(F, u) { u.fed = Math.min(GLT_MAX, gltFed(u) + 1); fightEmit(F, 'gltAte', { unit: u, n: u.fed }); },
  ai: (F, u) => {
    const m = u.mem, n = gltFed(u), say = id => { m.n = (m.n || 0) + 1; m['t_' + id] = m.n; if (/^glt(Belch|Breath|Heart)$/.test(id)) m.fire = m.n; return (m.last = id); }, ago = id => (m['t_' + id] == null ? 99 : m.n - m['t_' + id]);
    const row = F.living('hero').length > 1, rest = m.fire == null ? (m.n || 0) >= 1 : m.n - m.fire >= 2, pick = L => { const K = L.filter(k => k !== m.last && ago(k) >= 2); return say((K.length ? K : L)[Math.floor(F.rng() * (K.length || L.length))]); };
    if (n >= GLT_BURN && rest) { if (row && (u.hp < u.hpMax / 2 || n >= 7) && ago('gltHeart') >= 4) return say('gltHeart'); return pick(row ? ['gltBelch', 'gltBreath'] : ['gltBelch', 'gltPaw']); }
    const lie = emfFree(F, 1).length; if (lie && n < GLT_MAX && m.last !== 'gltSwallow' && F.rng() < 0.7) return say(row && lie > 1 && m.last !== 'gltLick' ? 'gltLick' : 'gltSwallow');
    if (n < 2 && ago('gltSecond') >= 4) return say('gltSecond');
    return pick(['gltPaw', 'gltFlop'].concat(row ? ['gltRoll', 'gltLick'] : []));
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.glutton = { name: 'The Glutton', field: 'laststair', heroes: H(), enemies: [{ kind: 'glutton', x: 478, y: FIGHT_Y }] };
  if (typeof withParty === 'function') FIGHTS.gluttonAct = withParty(FIGHTS.glutton, two, []);
  if (FIGHTS.gluttonAct) FIGHTS.gluttonFull = Object.assign({}, FIGHTS.gluttonAct, { gltFed: 9 });          // (for filming: fed already)
}
{
  const mouth = u => ({ x: u.x - 92, y: u.y - 52 });
  const mf0 = makeFight;
  makeFight = function (def, o) { const F = mf0.apply(this, arguments); for (const u of F.units) if (gltIs(u)) u.fed = def.gltFed || GLT_START; return F; };
  function gltCough(F, u, n, why) { let k = 0; while (k < n && gltFed(u) > 0) { u.fed--; emfDrop(F, mouth(u), 'cough'); k++; } if (k) fightEmit(F, 'gltCough', { unit: u, n: k, why }); }
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (gltIs(actor) && MOVES[moveId].burns && gltFed(actor) < GLT_BURN) moveId = 'gltPaw'; if (moveId === 'gltSwallow' && !emfNear(F, actor.x)) moveId = 'gltPaw';
    const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor || !gltIs(actor)) return r; const m = a.move, n = gltFed(actor), k = 1 + GLT_HOT * n; a.gltN = n;
    for (const b of a.blows) if (b.def.str) b.def = Object.assign({}, b.def, { str: b.def.str * k });
    if (m.burns) a.gltBurn = a.t0 + m.burns; if (m.gltLicks) a.gltLick = a.blows[a.blows.length - 1].L + 0.2; if (m.gltFeeds) a.gltFeed = [0, 0.2, 0.4].map(s => a.t0 + m.gltFeeds + s); return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null, u = a && gltIs(a.actor) && !a.actor.down ? a.actor : null;
    if (u && a.gltBurn && F.t >= a.gltBurn) { a.gltBurn = null; u.fed = Math.max(0, gltFed(u) - GLT_BURN); fightEmit(F, 'gltBurnt', { unit: u, n: u.fed }); }
    if (u && a.gltLick && F.t >= a.gltLick) { a.gltLick = null; for (const e of emfFree(F, 0).slice()) if (gltFed(u) < GLT_MAX) { const from = { x: e.x, y: e.y }; emfTake(F, e, 'foe', u); u.fed++; fightEmit(F, 'gltAte', { unit: u, n: u.fed, from }); } }
    if (u && a.gltFeed && a.gltFeed.length && F.t >= a.gltFeed[0]) { a.gltFeed.shift(); if (gltFed(u) < GLT_MAX) { u.fed = gltFed(u) + 1; fightEmit(F, 'gltAte', { unit: u, n: u.fed, sky: true }); } }
    const r = fu0(F); for (const q of F.units) if (gltIs(q) && gltFed(q) > 0) { if (q.down) { fightEmit(F, 'gltAll', { unit: q, n: q.fed }); q.fed = 0; } else if (q.broken && !q.gltDz) { q.gltDz = true; gltCough(F, q, 3, 'daze'); } if (!q.broken) q.gltDz = false; }
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) { const s = b.gltSeen, r = fr0(F, a, b); b.gltSeen = !!b.grade; if (!s && b.grade === 'clean' && b.key !== 'dodge' && gltIs(a.actor) && !a.actor.down) gltCough(F, a.actor, 1, 'block'); return r; };
}
if (typeof GLOSSARY !== 'undefined') {
  const g = { id: 'gltFed', name: 'Embers Eaten', icon: 'gltFed', short: 'Each one makes it hit 3% harder. Each clean block makes it cough one up. Its fire moves burn 3.', full: 'You can count the embers in the Glutton\'s belly. Each one makes its hits 3% harder. Every clean block makes it cough one up onto the floor, where you can catch it for Focus. Belch, Hot Breath and Heartburn each burn 3 of them, and with fewer than 3 it can\'t use them. Fill its stagger bar and it coughs up 3 at once.' };
  GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g;
}
function gltStatuses(F, u, add) { if (!u.down && gltIs(u) && gltFed(u) > 0) add('gltFed', gltFed(u)); }
