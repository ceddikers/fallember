'use strict';
// WHAT THE MAGISTRATE GIVES (docs/plan/56-three-more-secret-bosses.md, section 4.7, step 18). His road event: js/court.js.
//   Good Standing, Letter of the Law, Overruled   his boons, one to pick each time he is beaten.
//   The Blank Tablet   a keepsake: as a boss fight starts, the party may hang a law over it: three to pick from, drawn from five. It
//                      counts for both sides until the fight ends. Not in his own fight: he brings his own.
//   The Fair Scales    Celestia's relic staff, the first time he is beaten; a second Heartstone after that. Each heal of hers cures a bad
//                      effect. Nothing in the game stops healing but his law No Mending, so that is what her heals get past.

// ---------------------------------------------------------------- the Fair Scales
// An iron staff with a brass balance on top: her light burns in the near pan and outweighs the stone in the far one. (The user's pick of
// three shapes, 2026-12-20: "A".)
if (typeof WEAPON_LOOKS !== 'undefined') WEAPON_LOOKS.fairScales = { mgScales: true, wood: ['#1a1e28', '#39414f', '#69748a', '#aeb9cc'], brass: ['#4a3410', '#8a661c', '#dcb04a', '#fff0b4'], lamp: ['#b06a14', '#f0b83a', '#ffeaa8', '#ffffff'],
  stone: ['#2c2a30', '#5e5954', '#938c84', '#d8d0c4'], cord: ['#4a1420', '#8a2638', '#c8485a', '#f09aa0'], cage: 'mgScales', crook: 'none', bells: 0 };
if (typeof healRig === 'function') {
  // where it all hangs. The light of her spells comes from the flame, so the rig's lamp is moved onto it
  const rig0 = healRig; healRig = function (p) {
    const G = rig0(p), L = Looks.of('healer'); if (!L || !L.mgScales) return G;
    const T = G.top, dx = T.x - G.butt.x, dy = T.y - G.butt.y, n = Math.hypot(dx, dy) || 1, u = { x: dx / n, y: dy / n }, at = a => ({ x: T.x + u.x * a, y: T.y + u.y * a }), c = at(8), sw = (G.lamp.x - G.hook.x) * 0.6;
    const E1 = { x: Math.max(G.hook.x + 3, T.x + 8.5), y: c.y + 2.2 }, E2 = { x: c.x - 10, y: c.y - 2.4 };
    const P1 = { x: E1.x + sw, y: Math.max(G.hook.y + 7.4, E1.y + 8) }, P2 = { x: E2.x + sw * 0.7, y: E2.y + 5.4 };
    G.scales = { u, n, at, c, E1, E2, P1, P2 }; G.lamp = { x: P1.x, y: P1.y - 2.4 }; return G;
  };
  const lan0 = lookLantern; lookLantern = function (G, R, p) {
    const L = Looks.of('healer'), Z = G.scales; if (!L || !L.mgScales || !Z) return lan0(G, R, p);
    const I = Looks.ramp(L.wood), B = Looks.ramp(L.brass), S = Looks.ramp(L.stone), F = clamp(p.glow, 0, 1) > 0.25 ? Looks.ramp(L.lamp) : R.dim, C = Looks.ramp(L.cord), { u, n, at, c, E1, E2, P1, P2 } = Z, T = G.top, b = G.butt;
    const chain = (a, z) => { const k = Math.max(2, Math.round(Math.hypot(z.x - a.x, z.y - a.y))); for (let i = 0; i <= k; i++) prDot({ x: lerp(a.x, z.x, i / k), y: lerp(a.y, z.y, i / k) }, i % 2 ? B.m : B.h); };
    // the staff, its brass foot, and the cord round the grip
    prPart(); prCap(b, at(9.5), 1.0, 0.9, I); for (let i = 3; i < n - 2; i++) prDot({ x: b.x + u.x * i + u.y * 0.6, y: b.y + u.y * i - u.x * 0.6 }, I.l);
    prPart(); prCap(b, { x: b.x + u.x * 2.4, y: b.y + u.y * 2.4 }, 1.5, 1.3, B);
    if (G.hand) { prPart(); prCap({ x: G.hand.x - u.x * 2, y: G.hand.y - u.y * 2 }, { x: G.hand.x + u.x * 2, y: G.hand.y + u.y * 2 }, 0.8, 0.8, C); }
    // the bar, the ball on top, the pin it turns on
    prPart(); prCap(E2, c, 0.8, 1.3, B, 0.5); prCap(c, E1, 1.3, 0.8, B, 0.5); prPart(); prEll(at(11), 1.7, 1.7, B, 0.5); prPart(); prEll(c, 1.9, 1.9, B, 0.5); prDot(c, B.h);
    for (const [E, P] of [[E1, P1], [E2, P2]]) for (const s of [-3.6, 3.6]) chain(E, { x: P.x + s, y: P.y });
    for (const P of [P1, P2]) { prPart(); prPoly([{ x: P.x - 4.6, y: P.y }, { x: P.x + 4.6, y: P.y }, { x: P.x + 2.6, y: P.y + 2.6 }, { x: P.x - 2.6, y: P.y + 2.6 }], B, 0.4); for (let i = -4; i <= 4; i++) prDot({ x: P.x + i, y: P.y }, B.h); }
    // a stone weight in one, her light in the other
    prPart(); prPoly([{ x: P2.x - 1.8, y: P2.y }, { x: P2.x + 1.8, y: P2.y }, { x: P2.x + 1.2, y: P2.y - 2.8 }, { x: P2.x - 1.2, y: P2.y - 2.8 }], S, 0.4);
    prPart(); prPoly([{ x: P1.x - 2.3, y: P1.y - 0.4 }, { x: P1.x - 2, y: P1.y - 2.6 }, { x: P1.x + 0.4, y: P1.y - 6.4 }, { x: P1.x + 2.1, y: P1.y - 2.8 }, { x: P1.x + 2.2, y: P1.y - 0.4 }], F, 0.3); prDot({ x: P1.x, y: P1.y - 1.6 }, F.h); prDot({ x: P1.x, y: P1.y - 2.6 }, F.h);
  };
}
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.fairScales = NEW_WEAPONS.fairScales = { name: 'The Fair Scales', slot: 'weapon', who: 'healer', rar: 4, relic: true, own: 'THE MAGISTRATE', stat: { mag: 30, hp: 90, res: 6 },
    fx: { healCure: 1 }, text: "Each of her heals also cures one bad effect. The Magistrate's law against healing doesn't stop her.",
    fx5: { healCure: 2 }, text5: "Each of her heals also cures two bad effects. The Magistrate's law against healing doesn't stop her.", embers: 200 };
  if (typeof IT_ART !== 'undefined') { IT_ART.fairscales = '......y....../.yyyyyyy...../.y....syyyyy./y.y...s....y./yly...s...y.y/yyy...s...y.y/......s...ywy/......s...yoy/......s...yyy/......s....../......s....../......s....../......y......'; IT_SPECIAL.fairScales = 'fairscales'; }
  ITEMS.relic_fairScales = { name: 'Relic: The Fair Scales', rar: 4, kind: 'relic', gear: 'fairScales' };
}

// ---------------------------------------------------------------- the laws a blank tablet can say
const BT_LAWS = {
  hard: { name: 'Hit Harder', short: 'Everyone deals 30% more damage.' },
  easy: { name: 'Go Easy', short: 'Everyone deals 25% less damage.' },
  same: { name: 'Same Speed', short: 'Everyone has the same speed.' },
  tricks: { name: 'No Tricks', short: 'Nobody can give bad effects.' },
  worse: { name: 'Hurt and Angry', short: 'The less HP someone has, the more damage they deal, up to 50%.' },
};
const BT_IDS = Object.keys(BT_LAWS), BT_HARD = 1.3, BT_EASY = 0.75, BT_WORSE = 0.5, BT_SHOW = 1.9;
const btIcon = id => 'mjLaw_bt' + id.charAt(0).toUpperCase() + id.slice(1);
for (const id of BT_IDS) BT_LAWS[id].full = BT_LAWS[id].short + ' You hung this law up with the Blank Tablet. It lasts until the fight ends.';
Object.assign(FIGHT_MODS, {
  standing: 0,        // Good Standing: a fighter who hasn't missed a block or a dodge this fight deals this much more
  letter: 0,          // Letter of the Law: the third different move in a row of a fighter deals this much more
  overruled: 0,       // Overruled: the first bad effect an enemy gives each fighter goes back onto it
  blankTab: 0,        // the Blank Tablet: 1, a law can be picked as a boss fight starts
  healCure: 0,        // the Fair Scales: each heal of hers cures this many bad effects, and No Mending isn't for her
});
Object.assign(BOONS, {
  standing:  { party: true, tier: 2, set: true, own: 'THE MAGISTRATE', name: 'Good Standing', text: 'A fighter deals 20% more damage until they miss a block or dodge in that fight.', mod: { standing: 0.2 } },
  letter:    { party: true, tier: 2, set: true, own: 'THE MAGISTRATE', name: 'Letter of the Law', text: "When a fighter uses three different moves in a row, the third deals 60% more damage.", mod: { letter: 0.6 } },
  overruled: { party: true, tier: 2, set: true, own: 'THE MAGISTRATE', name: 'Overruled', text: 'In each fight, the first bad effect an enemy gives each fighter goes back onto that enemy.', mod: { overruled: 1 } },
  kBlankTab: { party: true, keep: true, set: true, tier: 2, name: 'The Blank Tablet', text: "When a boss fight starts, you can pick a law for it. Both sides have to follow it. The Magistrate won't let you use it on him.", mod: { blankTab: 1 } },
});
const COURT_BOONS = ['standing', 'letter', 'overruled'];
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // a shield with a gold tick on it, not a mark anywhere else
    standing: ['...............', '..sssssssssss..', '..swwwwwwwwws..', '..swiiiiiiiws..', '..swiiiiiigws..', '..swiiiiiggws..', '..swigiiggiws..', '..swiggggiiws..', '..swiiggiiiws..', '...swiiiiiws...', '...swiiiiiws...', '....swiiiws....', '.....swwws.....', '......sss......', '...............'],
    // three lines on a sheet, one, two, and the third struck in gold
    letter: ['..nnnnnnnnnn...', '..nwwwwwwwwnn..', '..nwwwwwwwwwn..', '..nwbbbbbwwwn..', '..nwwwwwwwwwn..', '..nwbbbbbbbwn..', '..nwwwwwwwwwn..', '..nwwwwwwwwwn..', '.gggggggggggggg', '.gGGGGGGGGGGGGg', '.gggggggggggggg', '..nwwwwwwwwwn..', '..nwwwwwwwwwn..', '..nnnnnnnnnnn..', '...............'],
    // a drop of poison turned round on its way
    overruled: ['...............', '.....rrrrrr....', '....rrrrrrrr...', '...rrr....rrr..', '...rr......rr..', 'rrrrrrr....rrr.', '.rrrrr..i...rr.', '..rrr..iii..rr.', '...r...iIi..rr.', '......iiIii.rr.', '......iiiii.rr.', '.......iii.rrr.', '..........rrr..', '......rrrrrr...', '...............'],
    // his tablet with nothing on it, on its two chains
    kBlankTab: ['...s.......s...', '...S.......S...', '...s.......s...', '..SSSSSSSSSSS..', '.SssssssssssSs.', '.SsssssssssssB.', '.SsssssssssssB.', '.SsssssssssssB.', '.SsssssssssssB.', '.SsssssssssssB.', '.SsssssssssssB.', '.SsssssssssssB.', '.SsssssssssssB.', '..BBBBBBBBBBB..', '...............'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'standing', name: 'Good Standing', icon: 'standing', short: '20% more damage until they miss a block or dodge.', full: 'Comes from the Good Standing boon. This fighter deals 20% more damage until they miss a block or a dodge in this fight.' },
  { id: 'letter', name: 'Letter of the Law', icon: 'letter', short: 'Different moves in a row. The third deals 60% more damage.', full: 'Comes from the Letter of the Law boon. It counts how many different moves this fighter has used in a row. The third deals 60% more damage, and the count starts again. Using one of them twice starts it over.' },
].concat(BT_IDS.map(id => ({ id: btIcon(id), name: 'Your Law: ' + BT_LAWS[id].name, icon: btIcon(id), short: BT_LAWS[id].short, full: BT_LAWS[id].full })))) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
if (typeof STATUS_ART !== 'undefined') {
  const pal = { g: '#dcbe72', G: '#f0dca0', s: '#b8afa2', S: '#e2d6ba', r: '#e8503a', R: '#ffb07a', i: '#5a9a6a', p: '#a06ad0', w: '#f6f1e6', b: '#7a6a5a' }, put = (id, rows) => { STATUS_ART[id] = { pal, rows }; };
  put('standing', ['sssssss', 's....gs', 's...ggs', 'sg.gg.s', 'sggg..s', '.sg..s.', '..sss..']); put('letter', ['wwwwww.', 'wbbbww.', 'wwwwww.', 'wbbbbw.', 'wwwwww.', 'ggggggg', 'wwwwww.']);
  put(btIcon('hard'), ['...g...', '..gGg..', '.gGGGg.', 'ggGGGgg', '..gGg..', '..gGg..', '..ggg..']); put(btIcon('easy'), ['..ggg..', '..gGg..', '..gGg..', 'ggGGGgg', '.gGGGg.', '..gGg..', '...g...']);
  put(btIcon('same'), ['.......', 'ggggggg', 'GGGGGGG', '.......', 'ggggggg', 'GGGGGGG', '.......']); put(btIcon('tricks'), ['r..p..r', '.r.p.r.', '..rpr..', '.pprpp.', '.prprp.', '.rpppr.', 'r.ppp.r']);
  put(btIcon('worse'), ['.rr.rr.', 'rRrrrrr', 'rrrgrrr', 'rrggrrr', '.rrggr.', '..rgr..', '...r...']);
}
// beside a name: the party's own boons, and the law on whoever is the boss
const btBoss = F => F.units.find(u => u.side === 'enemy' && !u.down && fightBossy(u)) || F.living('enemy')[0];
{
  const gs0 = typeof giftStatuses === 'function' ? giftStatuses : () => {};
  giftStatuses = function (F, u, add) {
    gs0(F, u, add); if (u.down) return;
    if (u.side === 'hero') { if (F.mods.standing && !u.slipped) add('standing'); if (F.mods.letter && u.llIds && u.llIds.length) add('letter', u.llIds.length); }
    else if (F.btLaw && u === btBoss(F)) add(btIcon(F.btLaw));
  };
}

// ---------------------------------------------------------------- the rules
{
  const tb0 = twBoost; twBoost = function (F, a, b, beat) {
    const k = tb0(F, a, b, beat), u = a.actor; if (!u || u.side !== 'hero' || beat || a.move.ally || !((b.def.str || 0) + (b.def.mag || 0))) return k;
    const S = F.mods.standing && !u.slipped ? F.mods.standing : 0; if (S && !u.stoodUp) { u.stoodUp = true; fightBoon(F, u, 'standing'); }
    return k * (1 + S) * (1 + (a.llUp || 0));
  };
  // Letter of the Law: what they have used in a row, newest last. A heal or a song counts as one of the moves, but the extra waits for an attack
  const fs0 = fightStart; fightStart = function (F, u, id) {
    const out = fs0.apply(this, arguments), a = F.act;
    if (!F.mods.letter || !a || a.actor !== u || u.side !== 'hero' || a.counter || !(a.move.blows || []).length) return out;
    const I = u.llIds || [], hits = !a.move.ally && a.move.blows.some(b => (b.str || 0) + (b.mag || 0) > 0);
    if (I.includes(id)) u.llIds = [id]; else if (I.length >= 2 && hits) { u.llIds = []; a.llUp = F.mods.letter; fightBoon(F, u, 'letter'); } else u.llIds = I.concat(id).slice(-2);
    return out;
  };
  // a bad effect on its way: Overruled turns each fighter's first one round; No Tricks stops every one
  const turned = (F, u, by) => !!(F.mods.overruled && !u.ovUsed && u.side === 'hero' && by && by.side === 'enemy' && !by.down);
  const fa0 = fightAfflict; fightAfflict = function (F, u, id, o = {}) {
    const bad = FX[id] && FX[id].bad;
    if (bad && F.btLaw === 'tricks') return null;
    if (bad && !u.down && turned(F, u, o.by) && !fxBlocked(u, id)) { u.ovUsed = true; fightBoon(F, u, 'overruled'); fa0(F, o.by, id, { n: o.n, by: u }); return null; }
    return fa0.apply(this, arguments);
  };
  // (Slow isn't one of FX: the engine asks pageClean just before it lays one on a fighter)
  let inFx = 0; const wrapFx = fightAfflict; fightAfflict = function () { inFx++; try { return wrapFx.apply(this, arguments); } finally { inFx--; } };
  const pc0 = pageClean; pageClean = function (F, u) {
    const a = F.act, by = a && a.actor;
    if (!inFx && turned(F, u, by)) { u.ovUsed = true; fightBoon(F, u, 'overruled'); if (!(KITS[by.kind].immune || []).includes('slow')) { by.slow = Math.max(by.slow || 0, 1); by.slowAt = F.t; } return true; }
    return pc0(F, u);
  };
  const rs0 = fightResolve; fightResolve = function (F, a, b) {
    const all = F.units.concat(F.bench || []), law = F.btLaw === 'tricks', was = law ? all.map(u => [u, u.bleed, u.static]) : null;
    if (law && (b.def.slow || b.def.slows)) b.def = Object.assign({}, b.def, { slow: 0, slows: 0 });
    const out = rs0.apply(this, arguments), t = b.tgt || a.target;
    if (law) for (const [u, bl, st] of was) { if (u.bleed && !bl) u.bleed = null; if ((u.static || 0) > (st || 0)) u.static = st; }
    if (F.mods.standing && a.actor.side === 'enemy' && b.grade === 'miss' && b.input !== 'auto' && t && t.side === 'hero') t.slipped = true;
    // each heal of hers cures, once for each of them in one song
    const n = a.actor.kind === 'healer' && a.actor.side === 'hero' && (b.def.heal || b.def.healParty) ? modsOf(F, a.actor).healCure : 0;
    if (n) { const kin = fightKin(a.actor); a.hcOn = a.hcOn || []; for (const h of b.def.healParty || (kin && kin.party) ? F.living('hero') : [a.target]) if (h && !h.down && !a.hcOn.includes(h)) { a.hcOn.push(h); for (let i = 0; i < n; i++) for (const id of fightCleanse(h, true)) { fightEmit(F, 'fxEnd', { unit: h, id, how: 'cleanse' }); fightBoonOnce(F, a, a.actor, 'healCure'); } } }
    return out;
  };
  const fd0 = fightDamage; fightDamage = function (from, to, d, m, mul, K) {
    const L = from.btLaw, k = !L ? 1 : L === 'hard' ? BT_HARD : L === 'easy' ? BT_EASY : L === 'worse' ? 1 + BT_WORSE * (1 - clamp(from.hp / from.hpMax, 0, 1)) : 1;
    return fd0(from, to, d, m, k === 1 ? mul : (mul == null ? 1 : mul) * k, K);
  };
  if (typeof mjBreaks === 'function') { const br0 = mjBreaks; mjBreaks = function (F, u, q, L) { return L === 'mend' && !q.item && u.kind === 'healer' && modsOf(F, u).healCure ? '' : br0(F, u, q, L); }; }
}

// ---------------------------------------------------------------- the Blank Tablet
const btMay = F => !!(F.mods.blankTab && !F.btDone && !F.script && !F.mjLaws && F.living('enemy').some(fightBossy) && F.living('hero').length);
function btHang(F, id) {
  F.btPick = null; F.btDone = true; const L = BT_LAWS[id]; if (!L) { fightEmit(F, 'btOff', {}); return; }
  F.btLaw = id; const all = F.units.concat(F.bench || []); for (const u of all) u.btLaw = id;
  if (id === 'same') {          // (the middle of both sides: the party's own average, and the enemies')
    const av = s => { const Q = all.filter(u => u.side === s && !u.down && !u.passive); return Q.reduce((n, u) => n + u.spd, 0) / Math.max(1, Q.length); }, S = Math.round((av('hero') + av('enemy')) / 2);
    for (const u of all) if (!u.passive) { if (u.next != null && isFinite(u.next)) u.next = F.now + (u.next - F.now) * u.spd / S; u.spd = S; }
  }
  fightEmit(F, 'btLaw', { law: id });
}
{
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    if (btMay(F)) {
      const r = makeRng((Math.imul(F.seed, 48271) ^ 0x2f6b91c3) >>> 0), L = BT_IDS.slice(), ids = []; while (ids.length < 3) ids.push(L.splice(Math.floor(r() * L.length), 1)[0]);
      F.btDone = true; F.btPick = { ids: BT_IDS.filter(id => ids.includes(id)).concat('none'), t0: F.t }; F.turn = F.living('hero').reduce((b, h) => (h.next < b.next ? h : b)); F.phase = 'menu'; fightEmit(F, 'btPick', {}); return;
    }
    if (F.btLaw) for (const u of F.units) if (!u.btLaw) u.btLaw = F.btLaw;          // (whoever came in late)
    return nt0.apply(this, arguments);
  };
  const mf0 = makeFight; makeFight = function () {
    const F = mf0.apply(this, arguments), ch = F.choose, sw = F.swap;
    F.choose = c => { if (!F.btPick) return c && c.cmd === 'btLaw' ? false : ch(c); if (!c || c.cmd !== 'btLaw' || !F.btPick.ids.includes(c.id)) return false; F.inputs.push([F.t, 'btLaw', c.id]); btHang(F, c.id); F.turn = null; F.phase = 'gap'; F.gapT = F.t + (c.id === 'none' ? 0.6 : BT_SHOW); return true; };
    F.swap = (p, q) => (F.btPick ? false : sw(p, q));
    return F;
  };
}
// the auto-battle's pick: level a faster boss, go easy when somebody starts low, otherwise what ends it sooner
function btBest(F) {
  const H = F.living('hero'), B = btBoss(F), sp = H.reduce((n, h) => n + h.spd, 0) / H.length, low = Math.min(...H.map(h => h.hp / h.hpMax));
  const v = { none: 1, hard: 1.2, easy: low < 0.6 ? 2.5 : 1.3, same: 3 * (B.spd / sp - 1) + 1, tricks: 0.9, worse: 0.8 };
  return F.btPick.ids.slice().sort((a, b) => v[b] - v[a])[0];
}
if (typeof autoChoose === 'function') { const ac = autoChoose; autoChoose = function (F) { if (F.btPick) { const id = btBest(F); return F.choose({ cmd: 'btLaw', id }) ? { cmd: 'btLaw', id } : null; } return ac.apply(this, arguments); }; }
{ const bc = botChoose; botChoose = function (B) { return B.F.btPick ? B.F.choose({ cmd: 'btLaw', id: btBest(B.F) }) : bc(B); }; }
// Letter of the Law: with two different ones behind them, a third is worth that much more
if (typeof clbAuto === 'function') { const ca = clbAuto; clbAuto = function (F, u, id, m, t) { const v = ca(F, u, id, m, t), I = F.mods.letter && u.llIds; return !I || !I.length || m.ally || I.includes(id) ? v : v + autoDamage(F, u, m, t).dmg * F.mods.letter * (I.length > 1 ? 1 : 0.25); }; }

// ---------------------------------------------------------------- what is drawn: the tablet let down between the two sides, written on, and hauled away
if (typeof View !== 'undefined') {
  const BT = { in: 0.34, write: 0.22, up: 1.45 };
  const btY = (F, t) => {
    const P = F.btTab, d = t - P.t0, k = clamp(d / BT.in, 0, 1); let y = k < 1 ? lerp(30, MJ_LAWY - 20, 1 - (1 - k) * (1 - k)) : MJ_LAWY - 25 + 5 * Math.exp(-(d - BT.in) * 7) * Math.cos((d - BT.in) * 22);
    if (P.t1 != null) y -= 240 * Math.pow(clamp((t - P.t1 - (P.id ? BT.up : 0)) / 0.45, 0, 1), 1.6); return y;
  };
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), F = this.F;
    if (e.type === 'btPick') {
      F.btTab = { t0: e.t, t1: null, id: '' }; Sfx.play('mjChain'); Sfx.play('mjClank', 0.3);
      (this.props || (this.props = [])).push({ F, t0: e.t, t1: Infinity, y: () => 0, draw: (q, t) => {
        const P = F.btTab, y = btY(F, t), X = MJ_LAWX; if (y < -30) return; const lit = P.id && t > P.t1 + BT.write;
        for (const s of [-1, 1]) mjChainQ(q, { x: X + s * 10, y: -8 + (Math.round(y) & 1) }, { x: X + s * 10, y: y - MJ_LH / 2 }, 0, 1, 1);
        sprDraw(q, mjLawSpr(lit ? 'bt' + P.id.charAt(0).toUpperCase() + P.id.slice(1) : 'blank', lit ? 1 : 0), X, y, {});
      } });
    }
    if (e.type === 'btLaw' && F.btTab) { F.btTab.t1 = e.t; F.btTab.id = e.law; Sfx.play('mjWriteS'); Sfx.play('mjChain', BT.up); Fx.kind('mjMotes', { x: MJ_LAWX, y: MJ_LAWY - 16, w: 30, n: 16, t0: e.t + BT.write, life: 0.8, seed: 5 }); }
    if (e.type === 'btOff' && F.btTab) { F.btTab.t1 = e.t; Sfx.play('mjChain'); }
    return r;
  };
  if (typeof HeroFx !== 'undefined' && HeroFx.drawUI) {
    const ui0 = HeroFx.drawUI; HeroFx.drawUI = function (t) {
      if (typeof Menu !== 'undefined' && !Menu.btLawOn) btMenu();
      const r = ui0.apply(this, arguments), F = View.F, P = F && F.btTab; if (!P || !P.id || App.noHud || t < P.t1 + BT.write || t > P.t1 + BT.up) return r;
      const L = BT_LAWS[P.id], p = View.toUI(MJ_LAWX, btY(F, t) + MJ_LH / 2 + 3); uiText(L.name.toUpperCase(), Math.round(p.x), Math.round(p.y) + 8, { color: HY.gold, align: 'center', track: 1, edge: 'line' });
      uiText(L.short, Math.round(p.x), Math.round(p.y) + 20, { color: HY.cream, align: 'center', edge: 'line' }); return r;
    };
  }
}
function btMenu() {
  if (typeof lawPickMenu !== 'function') return;
  lawPickMenu({ mode: 'btLaw', cmd: 'btLaw', key: 'btPick', word: 'PICK A LAW', sub: 'Both sides have to follow it.', of: id => BT_LAWS[id] || { name: 'Leave it blank', short: 'No law for this fight.' } });
}
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') btMenu(); });
