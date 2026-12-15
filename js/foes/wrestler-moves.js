'use strict';
// THE WRESTLER (area 2 act 2, plan 52): his moves, kit, his rule, his mind and test fights (data and engine only: tools/check.js
// loads this file in Node). Drawn in js/foes/wrestler.js, effects in wrestler-fx.js. Every name of his own starts with wrs.
//
// He has kept the pass for thirty winters. Nobody crosses until they've put him off it.
//
// HIS RULE: FOOTING. Everyone stands on a mark (u.wrsHome), and behind each of them the ridge is loose: u.wrsF is how many steps
// back from it they stand (0 to WRS_EDGE), and their place on the stage really moves, a step of WRS_STEP each (wrsSlide: a skid,
// never a jump).
//  - A blow of his that isn't guarded in time pushes its fighter back a step (b.def.push: Over the Hip, two).
//  - Guarded in time: they hold their ground, unless it was one of his heavy ones (big): that still slides them a step. Guarded PERFECTLY (a block, not a dodge): they win a step back, and if the blow was
//    his and his body was on them (b.def.shove), he goes back a step.
//  - At WRS_EDGE they're on the edge. One more push and they go OVER (wrsOver): into the crack, a WRS_FALL of their health, half
//    a turn late (WRS_LATE), and back up on their mark.
//  - A swap puts whoever comes in on the mark.
//  - HIM: the same. A perfect block on a shove, or a heavy attack of theirs (3 Focus or more, an ultimate, a pair move: once per
//    attack) puts him back a step. At WRS_EDGE one more and HE goes over: he hangs from the crack (u.wrsHang), takes WRS_HANG of
//    everything, and spends his next turn climbing back up (wrsClimb).
//  - ON HIS GROUND: while he stands, a heavy blow (big) of any of his friends that isn't guarded in time pushes a step too.
//  - He goes for whoever is furthest back (wrsFar).
//
//   wrsRoom   Make Room     He claps the chalk off his hands, walks up and shoves: left palm, right palm, both (1.95, 2.5, 3.25).
//   wrsHip    Over the Hip  Low, arms wide, a beat. In, the belt, over the hip (2.3): two steps if it gets them.
//   wrsClap   Thunderclap   Arms wide, a breath, and three claps from his mark: each crack goes to one of them (1.7, 2.45, 3.25).
//   wrsDig    Dig In        Spits in his palms, chalks them, grinds his feet in: a step of his own back, and he can't be shoved
//                           until his next turn.
//   wrsClimb  Climb         (after he went over) Up out of the crack, and back to his mark.

const WRS_STEP = 16, WRS_EDGE = 2, WRS_FALL = 0.1, WRS_LATE = 0.5, WRS_HANG = 1.5, WRS_HEAVY = 3;
// the times of going over, from its start: the last skid, the drop, the hurt, up again, and the walk back to the mark
const WRS_OV = { skid: 0.2, drop: 0.3, hurt: 0.42, up: 1.15, walk: 1.3, home: 0.6 };
Object.assign(MOVES, {
  wrsRoom: {
    name: 'Make Room', who: 'wrestler', reach: 50, delay: 1.1, aimAt: (F, u) => wrsFar(F),
    lead: [[0.26, 'wrDust', 0.26], [0.44, 'wrDustB', 0.18, 'in'], [0.6, 'wrDust', 0.16], [0.74, 'wrDustB', 0.14, 'in'], [1.45, 'wrWalk', 0.71, 'lin'], [1.6, 'wrSet', 0.15, 'in']],
    blows: [
      { at: 1.95, input: 'guard', wt: 6, str: 0.6, body: true, push: 1, shove: true, palm: 'L', keys: [[-0.22, 'wrPalmLw', 0.13], [0, 'wrPalmL', 0.1, 'in'], [0.14, 'wrPalmLf', 0.14, 'out']] },
      { at: 2.5, input: 'guard', wt: 6, str: 0.6, body: true, push: 1, shove: true, palm: 'R', keys: [[-0.2, 'wrPalmRw', 0.16], [0, 'wrPalmR', 0.1, 'in'], [0.14, 'wrPalmRf', 0.14, 'out']] },
      { at: 3.25, input: 'guard', wt: 12, str: 1.25, body: true, big: true, push: 1, shove: true, palm: 'B', keys: [[-0.42, 'wrBothW', 0.16], [-0.12, 'wrBothW2', 0.12, 'in'], [0, 'wrBoth', 0.12, 'in'], [0.16, 'wrBothF', 0.16, 'out'], [0.36, 'wrBothF', 0]] }],
    tail: [[0.66, 'wrStand', 0.3], [1.56, 'wrBack', 0.9, 'lin'], [1.84, 'idle', 0.28, 'out']], end: 1.86,
    cutTail: [[0.3, 'wrReel', 0.3, 'out'], [0.9, 'wrReelB', 0.6, 'lin'], [1.1, 'wrTeeter', 0.2]], cutEnd: 1.12,
  },
  wrsHip: {
    name: 'Over the Hip', who: 'wrestler', reach: 34, delay: 1.2, aimAt: (F, u) => wrsFar(F),
    lead: [[0.3, 'wrLow', 0.3], [0.7, 'wrWide', 0.4], [1.05, 'wrWide', 0], [1.62, 'wrRun', 0.57, 'lin']],
    blows: [{ at: 2.3, input: 'guard', wt: 14, str: 1.7, body: true, big: true, push: 2, shove: true, throw: true, keys: [[-0.5, 'wrGrab', 0.16, 'in'], [-0.28, 'wrLoad', 0.22], [0, 'wrHeave', 0.14, 'in'], [0.2, 'wrHeaveF', 0.2, 'out'], [0.46, 'wrHeaveF', 0]] }],
    tail: [[0.72, 'wrStand', 0.3], [1.62, 'wrBack', 0.9, 'lin'], [1.9, 'idle', 0.28, 'out']], end: 1.92,
    cutTail: [[0.3, 'wrReel', 0.3, 'out'], [0.9, 'wrReelB', 0.6, 'lin'], [1.1, 'wrTeeter', 0.2]], cutEnd: 1.12,
  },
  wrsClap: {
    name: 'Thunderclap', who: 'wrestler', ranged: true, spread: 'row', mix: true, delay: 1.2, el: 'storm', clap: true, aimAt: (F, u) => wrsFar(F),
    lead: [[0.4, 'wrBreathe', 0.4], [1.0, 'wrBreatheB', 0.6, 'lin']],
    blows: [1.7, 2.45, 3.25].map((at, i) => ({ at, input: 'guard', wt: i === 2 ? 9 : 6, str: i === 2 ? 0.8 : 0.55, el: 'storm', push: 1, big: i === 2, clapN: i,
      keys: [[i ? -0.42 : -0.46, i ? 'wrSpreadB' : 'wrSpread', i ? 0.14 : 0.2], [-0.24, 'wrClapHit', 0.08, 'in'], [0, 'wrClapHold', 0.14]] })),
    tail: [[0.5, 'wrClapLow', 0.4], [0.95, 'idle', 0.4, 'out']], end: 0.98,
  },
  wrsDig: {
    name: 'Dig In', who: 'wrestler', hint: 'He wins back a step, and nothing can push him until his next turn', ranged: true, delay: 1, blows: [], bare: true,
    lead: [[0.34, 'wrPouch', 0.32], [0.72, 'wrSpit', 0.3], [1.0, 'wrRub', 0.2], [1.14, 'wrRubB', 0.12], [1.28, 'wrRub', 0.12], [1.42, 'wrRubB', 0.12], [1.86, 'wrDig', 0.38], [2.3, 'wrDigB', 0.4, 'lin'], [2.72, 'idle', 0.4, 'out']], tail: [], end: 2.76,
  },
  wrsClimb: {
    name: 'Climb', who: 'wrestler', hint: 'He climbs back up. No attack this turn', ranged: true, delay: 0.8, blows: [], bare: true,
    lead: [[0, 'wrHang', 0], [0.4, 'wrHangPull', 0.4], [0.9, 'wrHangUp', 0.5], [1.3, 'wrKneeUp', 0.36, 'out'], [1.75, 'wrStandUp', 0.42], [2.65, 'wrBack', 0.9, 'lin'], [2.95, 'idle', 0.3, 'out']], tail: [], end: 3.0,
  },
});
// the ones who have given the most ground: him or her next. Even, it's anyone
function wrsFar(F) {
  const H = F.living('hero').filter(h => !h.off), m = Math.max(0, ...H.map(h => h.wrsF || 0)); if (!m) return null;
  const L = H.filter(h => (h.wrsF || 0) === m); return L.length === 1 ? L[0] : L[Math.floor(F.aimRng() * L.length)];
}

// ---------------------------------------------------------------- his rule
const wrsIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].footing;
const wrsOn = F => !!F.wrs;          // a fight with him in it (everyone has footing)
const wrsDir = u => (u.side === 'hero' ? 1 : -1);          // which way is forward for them
const wrsUp = F => F.living('enemy').filter(q => wrsIs(q) && !q.wrsHang);
// a skid: from where they are to x, over d seconds, easing out (the view sees each step of it). walk: on their feet, not skidding
function wrsSlide(F, u, x, d, walk = false) { u.wrsSk = { x0: u.x, x1: x, t0: F.t, d, walk }; }
const wrsAt = u => u.wrsHome - wrsDir(u) * WRS_STEP * (u.wrsF || 0);
function wrsLater(F, t, f) { (F.wrsT || (F.wrsT = [])).push([t, f]); F.wrsT.sort((a, b) => a[0] - b[0]); }
const wrsBusy = F => (F.wrsT || []).length ? F.wrsT[F.wrsT.length - 1][0] : 0;

// back n steps; past the edge, over
function wrsPush(F, u, n, by, o = {}) {
  if (!n || u.down || u.wrsOv || u.wrsHang) return;
  if (wrsIs(u) && u.wrsBrace) { fightEmit(F, 'wrsHeld', { unit: u }); return; }
  let k = 0; while (k < n && (u.wrsF || 0) < WRS_EDGE) { u.wrsF = (u.wrsF || 0) + 1; k++; }
  if (k) { wrsSlide(F, u, wrsAt(u), o.d || 0.26 + 0.08 * k); fightEmit(F, 'wrsPush', { unit: u, n: u.wrsF, k, by, thrown: !!o.thrown, d: o.d || 0.26 + 0.08 * k }); }
  if (k < n) wrsOver(F, u, by, k ? (o.d || 0.34) : 0);
}
function wrsGain(F, u) {
  if (u.down || u.wrsOv || u.wrsHang || !(u.wrsF > 0)) return; u.wrsF--; wrsSlide(F, u, wrsAt(u), 0.3, true); fightEmit(F, 'wrsGain', { unit: u, n: u.wrsF });
}
// over the edge. A fighter: into the crack, hurt, late, and up again on the mark. Him: hanging there until his next turn
function wrsOver(F, u, by, wait = 0) {
  const T = F.t + wait, back = u.wrsHome - wrsDir(u) * WRS_STEP * (WRS_EDGE + 1.4); u.wrsOv = T;
  wrsLater(F, T, () => { if (u.down) return; wrsSlide(F, u, back, WRS_OV.skid); fightEmit(F, 'wrsOver', { unit: u, by, t: F.t }); });
  if (wrsIs(u)) { u.wrsHang = true; wrsLater(F, T + WRS_OV.drop, () => { u.wrsOv = 0; fightEmit(F, 'wrsHangs', { unit: u }); }); return; }
  wrsLater(F, T + WRS_OV.hurt, () => {
    if (u.down) return; const n = Math.max(0, Math.min(u.hp - 1, Math.round(u.hpMax * WRS_FALL))); if (n) { fightHurt(F, u, n); F.stats.taken += n; }
    u.next += (100 / u.spd) * WRS_LATE; fightEmit(F, 'wrsFell', { unit: u, dmg: n });
  });
  wrsLater(F, T + WRS_OV.walk, () => { u.wrsF = 0; if (!u.down) wrsSlide(F, u, u.wrsHome, WRS_OV.home, true); fightEmit(F, 'wrsUp', { unit: u }); });
  wrsLater(F, T + WRS_OV.walk + WRS_OV.home, () => { u.wrsOv = 0; });
}
// an attack of the party's heavy enough to shove him
const wrsHeavy = m => (m.cost || 0) >= WRS_HEAVY || !!m.ult || !!m.pair;

KITS.wrestler = { name: 'The Wrestler', art: 'wrestler', hp: 1650, stats: { str: 44, def: 14, res: 10, spd: 26 }, stagger: 40, weak: ['water'], resist: ['earth'], footing: true,
  moves: ['wrsRoom', 'wrsHip', 'wrsClap', 'wrsDig', 'wrsClimb'],
  // Hanging: he climbs. Pushed back two or more, he digs in, now and then. Someone two steps back: the throw, to finish it. Never the
  // same twice running
  ai: (F, u) => {
    const m = u.mem; if (u.wrsHang) return 'wrsClimb'; m.n = (m.n || 0) + 1;
    if ((u.wrsF || 0) >= 2 && (m.dig || -9) < m.n - 3 && F.rng() < 0.45) { m.dig = m.n; m.last = 'wrsDig'; return m.last; }
    const far = wrsFar(F); if (far && far.wrsF >= 2 && m.last !== 'wrsHip' && F.rng() < 0.55) { m.last = 'wrsHip'; return m.last; }
    const L = ['wrsRoom', 'wrsHip', 'wrsClap'].filter(id => id !== m.last); m.last = L[Math.floor(F.rng() * L.length)]; return m.last;
  } };
FIGHTS.wrestler = { name: 'The Wrestler', field: 'ridge', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'wrestler', x: 452, y: FIGHT_Y }] };
FIGHTS.wrsKite = { name: 'The Wrestler and a Storm Kite', field: 'ridge', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'kite', x: 412, y: FIGHT_Y + 18 }, { kind: 'wrestler', x: 486, y: FIGHT_Y - 12 }] };
FIGHTS.wrsRam = { name: 'The Wrestler and a Thunder Ram', field: 'ridge', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'ram', x: 414, y: FIGHT_Y + 16 }, { kind: 'wrestler', x: 494, y: FIGHT_Y - 14 }] };
FIGHTS.wrsRod = { name: 'The Wrestler and a Rod Bearer', field: 'ridge', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'wrestler', x: 440, y: FIGHT_Y + 12 }, { kind: 'rodbearer', x: 536, y: FIGHT_Y - 12 }] };
if (typeof withParty === 'function') for (const [id, need] of [['wrestler', 'wrestler'], ['wrsKite', 'kite'], ['wrsRam', 'ram'], ['wrsRod', 'rodbearer']]) if (KITS[need]) FIGHTS[id + 'Act'] = withParty(FIGHTS[id], [{ kind: 'mage' }, { kind: 'duelist' }], []);
if (typeof withParty === 'function') FIGHTS.wrestlerBench = withParty(FIGHTS.wrestler, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }]);

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o); if (!F.units.some(wrsIs)) return F; F.wrs = true;
    for (const u of F.units.concat(F.bench || [])) { u.wrsHome = u.x; u.wrsF = 0; }
    for (const u of F.units) if (wrsIs(u) && def.wrsF != null) { u.wrsF = def.wrsF; u.x = wrsAt(u); }          // (a test fight's start: tools/film.html &wrsF=)
    for (const u of F.units) if (u.side === 'hero' && def.wrsH != null) { u.wrsF = def.wrsH; u.x = wrsAt(u); }
    return F;
  };
  // hanging off the edge, everything gets him
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { if (to && to.wrsHang && from && from.side !== to.side) mul *= WRS_HANG; return fd0(from, to, d, m, mul, K); };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (wrsIs(actor)) { actor.wrsBrace = false; if (moveId === 'wrsClimb' && !actor.wrsHang) moveId = 'wrsRoom'; }
    const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor || !wrsIs(actor)) return r;
    if (moveId === 'wrsDig') wrsLater(F, a.t0 + 1.86, () => { if (actor.down) return; if (actor.wrsF > 0) { actor.wrsF--; wrsSlide(F, actor, wrsAt(actor), 0.42, true); } actor.wrsBrace = true; fightEmit(F, 'wrsDug', { unit: actor, n: actor.wrsF }); });
    if (moveId === 'wrsClimb') wrsLater(F, a.t0 + 1.75, () => { if (actor.down) return; actor.wrsHang = false; actor.wrsF = 0; wrsSlide(F, actor, actor.wrsHome, 0.9, true); fightEmit(F, 'wrsClimbed', { unit: actor }); });
    return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    if (F.wrs) {
      const T = F.wrsT; while (T && T.length && F.t >= T[0][0]) T.shift()[1]();
      for (const u of F.units.concat(F.bench || [])) { const S = u.wrsSk; if (!S) continue; const k = clamp((F.t - S.t0) / S.d, 0, 1); u.x = lerp(S.x0, S.x1, S.walk ? smooth(k) : easeOut(k)); if (k >= 1) u.wrsSk = null; }
    }
    return fu0(F);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (!F.wrs) return fr0(F, a, b);
    const u = a.actor, h = b.tgt || a.target, D = b.def || {};
    if (u.side === 'hero') {          // their attack: did it hit him, and was it heavy
      const W = F.living('enemy').filter(wrsIs), pre = W.map(q => q.hp), r = fr0(F, a, b);
      if (wrsHeavy(a.move)) W.forEach((q, i) => { if (q.hp < pre[i]) (a.wrsOn || (a.wrsOn = new Set())).add(q); });
      return r;
    }
    if (!h || h.side !== 'hero' || b.input !== 'guard') return fr0(F, a, b);
    const g = b.grade, mine = wrsIs(u), perfect = g === 'clean' && b.key === 'act', got = g === 'miss' || g === 'wrong';
    // a perfect block on his shove: he's put back a step. On his edge, he goes: the rest of the move is cut, and he reels back to it
    if (mine && perfect && D.shove && !u.wrsBrace && !u.wrsHang && (u.wrsF || 0) >= WRS_EDGE) { a.cut = true; a.wrsOff = true; }
    const r = fr0(F, a, b);
    if (h.down) return r;
    if (perfect) { wrsGain(F, h); if (mine && D.shove) { fightEmit(F, 'wrsRebuff', { unit: u, by: h, blow: b }); if (a.wrsOff) wrsOver(F, u, h, 0.95); else wrsPush(F, u, 1, h); } }
    else if (got) { const n = mine ? D.push || 0 : D.big && wrsUp(F).length ? 1 : 0; if (n) wrsPush(F, h, n, u, D.throw ? { thrown: true, d: 0.46 } : {}); }
    else if (g === 'good' && mine && D.big) wrsPush(F, h, 1, u, { held: true, d: 0.3 });          // (his heavy ones slide you a step even blocked: only a perfect block stops them)
    return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act; let wait = 0;
    if (F.wrs && a) {
      if (a.wrsOn) for (const q of a.wrsOn) if (!q.down) wrsPush(F, q, 1, a.actor, { d: 0.34 });
      const end = wrsBusy(F); if (end > F.t) wait = end - F.t + 0.1;
    }
    const r = fe0(F); if (wait && F.phase === 'gap') F.gapT = Math.max(F.gapT, F.t + wait); return r;
  };
  // the bench pulls them up: whoever comes in stands on the mark
  const sw0 = fightSwap;
  fightSwap = function (F, out, inn) {
    const home = out.wrsHome, ok = sw0(F, out, inn); if (!ok || !F.wrs) return ok;
    inn.wrsHome = home; inn.x = home; inn.wrsF = 0; inn.wrsSk = null; out.wrsF = 0; out.wrsSk = null; return ok;
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks wrsAuto)
// Over the edge he's worth everything. On his edge, anything heavy sends him. Heavy moves walk him back; cheap ones while he's dug in
function wrsAuto(F, u, id, m, t) {
  if (m.ally || !t || !wrsIs(t) || !(m.blows || []).length) return 0; const hv = wrsHeavy(m);
  if (t.wrsHang) return 30 + 10 * (m.cost || 0);
  if (t.wrsBrace) return hv ? -25 : 6;
  if ((t.wrsF || 0) >= WRS_EDGE) return hv ? t.hpMax * 0.08 : 0;
  return hv ? 8 + 10 * (t.wrsF || 0) : 0;
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks wrsStatuses)
function wrsStatuses(F, u, add) {
  if (!F || !F.wrs || u.down) return;
  if (wrsIs(u)) { if (u.wrsHang) add('wrsHang'); else if (u.wrsF >= WRS_EDGE) add('wrsEdgeHim'); else if (u.wrsF) add('wrsBackHim', u.wrsF); if (u.wrsBrace) add('wrsBrace'); return; }
  if (u.side !== 'hero') return; if (u.wrsF >= WRS_EDGE) add('wrsEdge'); else if (u.wrsF) add('wrsBack', u.wrsF);
}
if (typeof GLOSSARY !== 'undefined') for (const e of [
  ['wrsBack', 'Giving Ground', 'Pushed back from their mark. At 2 they are on the edge.', 'The Wrestler pushes you back a step with every hit you don\'t block in time. Block him perfectly to win a step back. Swap out to start again on your mark.'],
  ['wrsEdge', 'On the Edge', 'One more push and they go over.', 'Two steps back, on the edge. The next hit that isn\'t blocked in time sends them over: they lose a tenth of their health and their next turn comes later. Block perfectly, or swap them out.'],
  ['wrsBackHim', 'Pushed Back', 'Pushed back from his mark. At 2 he is on the edge.', 'Every perfect block on his shoves puts him back a step, and so does any skill that costs 3 or more. At 2 he is on the edge.'],
  ['wrsEdgeHim', 'On the Edge', 'One more push and he goes over.', 'He is on the edge. One more perfect block on a shove, or one more skill that costs 3 or more, and he goes over. He hangs there for a turn and takes 50% more.'],
  ['wrsHang', 'Hanging On', 'Takes 50% more. Loses his next turn climbing up.', 'He went over the edge and is hanging on by his fingers. Everything does 50% more to him until he climbs back up, and climbing takes his next turn.'],
  ['wrsBrace', 'Dug In', 'Can\'t be pushed until his next turn.', 'He dug his feet in. Nothing can push him back until his next turn, so save your big skills.'],
]) { const g = { id: e[0], name: e[1], icon: e[0], short: e[2], full: e[3] }; GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function wrsIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.wrsBack) return;
  const pal = { k: '#16100c', g: '#5a4634', G: '#8c7254', w: '#f2ece0', W: '#c8bea8', o: '#e8902a', O: '#ffc864', r: '#d84a2c', s: '#2a2018' };
  STATUS_ART.wrsBack = { pal, rows: ['...w...', '..ww...', '.wwwwww', '..ww...', '...w...', 'GGGGGGG', 'gskgsgk'] };
  STATUS_ART.wrsEdge = { pal, rows: ['r..w...', 'r.www..', 'r..w...', '..w.w..', 'GGGG...', 'gsgk.k.', 'ggk..k.'] };
  STATUS_ART.wrsBackHim = { pal, rows: ['...o...', '...oo..', 'oooooo.', '...oo..', '...o...', 'GGGGGGG', 'gskgsgk'] };
  STATUS_ART.wrsEdgeHim = { pal, rows: ['...o..r', '..ooo.r', '...o..r', '..o.o..', '...GGGG', '.k.kgsg', '.k..kgg'] };
  STATUS_ART.wrsHang = { pal, rows: ['.......', 'GGG.GGG', 'gsWkWsg', '..ooo..', '..oOo..', '..o.o..', '.......'] };
  STATUS_ART.wrsBrace = { pal, rows: ['.w...w.', '.ww.ww.', '..www..', '..o.o..', '.oo.oo.', 'GGGGGGG', 'kkgsgkk'] };
}
wrsIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', wrsIcons);
