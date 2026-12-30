'use strict';
// THE WALRUS (area 5 act 1, plan 77 number 2): his moves, his rule, his mind (data and engine only). Drawn in walrus.js, effects in walrus-fx.js. Names start with wlr.
//
// He climbs aboard and lies down. He isn't against anybody; you're between him and somewhere to lie.
//
// HIS RULE: HE'S HEAVY. The deck doesn't lean by itself while he's on it: his end is the low end. Lying at his own end he has the boat leaning so that the party always hits downhill.
//  After two turns he has had enough of it there and slides to the party's end (u.wlrNear), and then it's the party that fights uphill. The lamp on the mast swings the turn before, as it
//  does for any lean. Block that slide clean and he goes back where he came from.
//
//   wlrFlop     Flop        up on his hips, and both flippers down (1)
//   wlrTusks    Tusks       up, and down with his tusks, one side and then the other (2: one time in three he doesn't bother with the second)
//   wlrBelch    Belch       a cloud, at whoever's in front: their next turn comes later (1)
//   wlrBudge    Budge Up    the length of the deck on his belly, taking somebody with him (1), and now he's at your end
//   wlrBack     Budge Back  (from your end, no blow) that's enough of that

const WLR_REST = 2, WLR_PUSH = 0.3, wlrIs = u => !!u && u.kind === 'walrus', wlrLow = u => (u.wlrNear ? -1 : 1), wlrTired = u => (u.mem.lay || 0) >= WLR_REST;
const WLR_BT = { wlrFlop: [0, 0.32, 0.7], wlrTusks: [[0.05, 0.62], [0.4, 0.9], [0, 1.15]], wlrBelch: [0, 0.4, 0.85], wlrBudge: [0, 0.4, 0.8] };
// how long it takes him to get himself over there: he goes like a sack that has somewhere to be
const wlrGo = (x0, x1) => Math.max(0.22, Math.abs(x1 - x0) / 210), WLR_HOME = u => ({ at: 0.62, dur: Math.max(0.5, wlrGo(u.wlrNear ? 0 : 160, 0)), back: true, steps: u.wlrNear ? 2 : 4 });
const wlrNearX = F => sfkRow(F).x1 + 92;
function wlrFlopPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, WLR_BT.wlrFlop), X = g.x + 58, gy = sfkGy(a, g, 1), go = 0.34 + wlrGo(u.x, X), up = go + 0.4, T = up + 0.3 + w;
  const K = [[0.2, 'up', 0.2, 'out'], [0.34, 'gal', 0.12], [go, 'gal', 0], [go + 0.14, 'low', 0.14], [up, 'rea', 0.24, 'out'], [T - 0.16, 'flA', Math.max(0.14, w + 0.06), 'out'], [T - 0.08, 'flA2', 0.08], [T, 'flB', 0.08, 'in']];
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 13, str: 1.2, big: true })], { P: [[0.26, u.x, 0], [go, X + 6, gy, 'walk'], [up, X + 10, gy], [T - 0.1, X + 14, gy, 'out'], [T, X + 1, gy, 'in']], fl: [[0, 1]], T, up, home: WLR_HOME(u) });
}
function wlrTusksPlan(F, a) {
  const u = a.actor, [A, B] = jgWho(F, a, 2), G = jgBeat(F, a, WLR_BT.wlrTusks), one = F.rng() < 1 / 3 && a.id === 'wlrTusks', at = g => g.x + 45, X = at(A), gy = sfkGy(a, A, 1), go = 0.34 + wlrGo(u.x, X), T1 = go + 0.52 + G[0], mv = A !== B, T2 = T1 + Math.max(mv ? 0.74 : 0, G[1]), yb = sfkGy(a, B, 1);
  const K = [[0.2, 'up', 0.2, 'out'], [0.34, 'gal', 0.12], [go, 'gal', 0], [go + 0.12, 'low', 0.12], [T1 - 0.1, 'tkA', Math.max(0.24, T1 - go - 0.34), 'out'], [T1, 'tkB', 0.09, 'in'], [T1 + 0.16, 'tkB2', 0.12, 'out']], P = [[0.26, u.x, 0], [go, X + 10, gy, 'walk'], [T1 - 0.09, X + 14, gy, 'out'], [T1, X, gy, 'in']], L = [sfkB(a, T1, A, { wt: 9, str: 0.75, wlrT: 0 })];
  if (one) K.push([T1 + 0.52, 'tkC', 0.3, 'out']); else { K.push([T2 - 0.1, 'tkC', Math.max(0.26, T2 - T1 - 0.34), 'out'], [T2, 'tkD', 0.09, 'in']); if (mv) P.push([T1 + 0.22, X + 6, gy, 'out'], [T2 - 0.16, at(B) + 14, yb, 'step', 0, 5]); else P.push([T2 - 0.12, X + 13, gy, 'out']); P.push([T2, at(B), yb, 'in']); L.push(sfkB(a, T2, B, { wt: 11, str: 1.0, wlrT: 1, big: true })); }
  sfkSet(F, a, K, L, { P, fl: [[0, 1]], one, home: one ? { at: 1.2, dur: WLR_HOME(u).dur, back: true, steps: WLR_HOME(u).steps } : WLR_HOME(u) });
  if (one) a.move = Object.assign({}, a.move, { tail: [[0.16, 'tkB2', 0.12, 'out'], [0.52, 'tkC', 0.3, 'out'], [0.62, 'tkC', 0], [0.98, 'yawn', 0.3], [1.2, 'low', 0.2], [1.9, 'low', 0.1], [2.1, 'idle', 0.2]], end: 2.1 });
}
function wlrBelchPlan(F, a) {
  const u = a.actor, H = F.living('hero').slice().sort((p, q) => q.x - p.x), g = H[0] || sfkOne(a), w = jgBeat(F, a, WLR_BT.wlrBelch), X = Math.min(u.x, g.x + 138), gy = sfkGy(a, g, 1) * 0.7, go = 0.3 + (X < u.x - 4 ? wlrGo(u.x, X) : 0), bl = go + 1.02 + w, T = bl + 0.34;
  sfkSet(F, a, [[0.2, 'up', 0.2, 'out'], [0.3, 'gal', 0.1], [go, 'gal', 0], [go + 0.16, 'low', 0.16], [go + 0.46, 'blA', 0.28], [go + 0.62, 'blB', 0.14], [bl - 0.3, 'blC', Math.max(0.12, bl - go - 0.94)], [bl - 0.08, 'blD', 0.2, 'out'], [bl, 'blE', 0.08, 'in'], [T, 'blF', 0.2]], [sfkB(a, T, g, { wt: 7, str: 0.62, el: 'wind', wlrG: true })], { P: [[0.22, u.x, 0], [go, X, gy, 'walk'], [bl, X + 5, gy], [bl + 0.1, X + 15, gy, 'out'], [T, X + 12, gy]], fl: [[0, 1]], go, bl, home: { at: 0.5, dur: Math.max(0.4, wlrGo(X, u.x)), back: true, steps: Math.max(1, Math.round((u.x - X) / 40)) } });
}
function wlrBudgePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, WLR_BT.wlrBudge), gy = sfkGy(a, g, 1), go = 1.0 + w, X = g.x + 47, T = go + 0.2 + Math.abs(u.x - X) / 330;
  sfkSet(F, a, [[0.24, 'up', 0.2, 'out'], [0.6, 'bdA', 0.3], [go - 0.3, 'bdB', 0.24], [go - 0.08, 'bdB2', 0.2, 'out'], [go + 0.06, 'bdC', 0.12, 'in'], [T - 0.1, 'bdS', 0.2], [T, 'bdR', 0.09, 'in']], [sfkB(a, T, g, { wt: 12, str: 1.25, big: true, wlrS: true })], { P: [[0.5, u.x, 0], [go - 0.06, u.x + 16, 0, 'out'], [go + 0.1, u.x + 2, 0, 'in'], [T, X, gy, 'in']], fl: [[0, 1]], go, T, past: true, home: { at: 9, dur: 1 } });
}
function wlrBackPlan(F, a) {
  const u = a.actor, H = u.wlrHome, x = u.x, d = H.x - x, dy = H.y - u.y, n = Math.max(3, Math.round(d / 36)), t1 = 1.02 + d / 150, K = [[0.26, 'up', 0.24, 'out'], [0.62, 'yawn', 0.26], [0.86, 'low', 0.2], [1.02, 'gal', 0.12], [t1, 'gal', 0], [t1 + 0.22, 'rea2', 0.2, 'out'], [t1 + 0.4, 'lay', 0.14, 'in'], [t1 + 0.7, 'idle', 0.3]];
  a.sf = { P: [[0.96, x, 0], [t1, H.x, dy, 'walk'], [t1 + 0.26, H.x + 4, dy], [t1 + 0.4, H.x, dy, 'in']], K, fl: [[0, 1], [0.9, 0], [t1 + 0.12, 1]], back: t1 + 0.4, n }; jgLead(a, K); a.move = Object.assign({}, a.move, { end: t1 + 0.8 }); u.wlrNear = false; u.mem.lay = 0; se5Due(F, a.t0 + t1 + 0.4, () => { if (u.down) return; se5Put(null, u, H.x, H.y); wlrTip(F, u); });
}
// his end is the low end, from now
function wlrTip(F, u) { const w = wlrLow(u); if (typeof leanOn !== 'function' || !leanOn(F)) return; F.ln.hold = 0; F.ln.left = lnRound(F); F.rollNext = w; if (F.roll !== w) lnSet(F, w, 'walrus', u); }
const WLR_ONE = [{ at: 1.2, input: 'guard', wt: 10, str: 1, big: true, keys: [] }];
Object.assign(MOVES, {
  wlrFlop: { name: 'Flop', who: 'walrus', ranged: true, delay: 1.1, prep: wlrFlopPlan, lead: [], blows: WLR_ONE, tail: [[0.08, 'flC', 0.08, 'out'], [0.24, 'flD', 0.14, 'out'], [0.4, 'flC', 0.14], [0.62, 'low', 0.2], [1.4, 'gal', 0.1], [1.6, 'idle', 0.24]], end: 1.7 },
  wlrTusks: { name: 'Tusks', who: 'walrus', ranged: true, delay: 1.1, spread: 'row', mix: true, wild: true, prep: wlrTusksPlan, lead: [], blows: WLR_ONE, tail: [[0.16, 'tkD2', 0.12, 'out'], [0.5, 'low', 0.26], [1.4, 'gal', 0.1], [1.6, 'idle', 0.24]], end: 1.7 },
  wlrBelch: { name: 'Belch', who: 'walrus', ranged: true, delay: 0.9, prep: wlrBelchPlan, lead: [], blows: WLR_ONE, tail: [[0.2, 'blF', 0], [0.42, 'low', 0.2], [1.2, 'low', 0], [1.44, 'idle', 0.22]], end: 1.5 },
  wlrBudge: { name: 'Budge Up', who: 'walrus', ranged: true, delay: 1.15, prep: wlrBudgePlan, lead: [], blows: WLR_ONE, tail: [[0.34, 'bdR', 0], [0.56, 'up', 0.2], [0.7, 'gal', 0.14], [1.2, 'gal', 0], [1.4, 'rea2', 0.18, 'out'], [1.56, 'lay', 0.14, 'in'], [1.9, 'idle', 0.3]], end: 1.95 },
  wlrBack: { name: 'Budge Back', who: 'walrus', ranged: true, delay: 0.8, bare: true, prep: wlrBackPlan, lead: [], blows: [], tail: [], end: 3 },
});
KITS.walrus = { name: 'Walrus', art: 'walrus', hp: 1900, stats: { str: 74, mag: 40, def: 26, res: 16, spd: 22, eva: 0 }, stagger: 54, weak: ['fire'], resist: ['water'], pickY: 34, pulNo: true,
  moves: ['wlrFlop', 'wlrTusks', 'wlrBelch', 'wlrBudge', 'wlrBack'],
  ai: (F, u) => { const m = u.mem; if (wlrTired(u)) return sfkSay(u, u.wlrNear ? 'wlrBack' : 'wlrBudge'); m.lay = (m.lay || 0) + 1; if (!m.n) return sfkSay(u, 'wlrFlop'); return sfkPick(F, u, [['wlrFlop', 1.1], ['wlrTusks', 1.1], ['wlrBelch', 0.8]]); } };
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = F.units.find(wlrIs); for (const q of F.units) if (wlrIs(q)) q.wlrHome = { x: q.x, y: q.y }; if (u && F.ln && F.ln.on && def.lnRoll == null) { F.roll = 0; F.rollNext = 1; F.ln.left = 0; lnFeel(F); } return F; };
  // nobody else gets to say how the boat leans. (The wheel does, for a round)
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const L = F.ln, u = L && L.on && !F.over && F.living('enemy').find(wlrIs); if (!u) return nt0.apply(this, arguments); const w = wlrLow(u); F.rollNext = wlrTired(u) ? -w : w;
    if (!F.script && L.left <= 0) { L.left = lnRound(F); if (L.hold > 0) L.hold--; else if (F.roll !== w) { L.n++; lnSet(F, w, 'walrus', u); F.phase = 'gap'; F.gapT = Math.max(F.gapT || 0, F.t + 1.05); return; } }
    return nt0.apply(this, arguments);
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = wlrIs(u) && b.def && !b.wlrSeen && b.grade, h = b.tgt || a.target; if (his) b.wlrSeen = true; const r = fr0.apply(this, arguments); if (!his) return r; const S = a.sf, z = b.L - a.t0;
    // it gets into everything
    if (b.def.wlrG && b.grade === 'miss' && h && !h.down) { const q = fightPush(F, h, WLR_PUSH); fightEmit(F, 'wlrFug', { unit: h, n: q.n }); }
    if (b.def.wlrS && S) {
      const q = se5At(S.P, z), clean = se5Clean(b); a.wlrStop = clean;
      if (clean || u.down) {          // stopped dead: he goes back down the way he came
        const H = u.wlrHome; S.P = S.P.filter(p => p[0] <= z + 0.001).concat([[z + 0.1, q.x + 3, q.gy, 'out'], [z + 0.44, q.x + 10, q.gy], [z + 1.16, H.x, H.y - u.y, 'in'], [z + 1.3, H.x + 10, H.y - u.y, 'out'], [z + 1.46, H.x, H.y - u.y]]); u.mem.lay = 0; a.wlrBk = b.L + 0.44; se5Tail(a, b, [[0.1, 'bdR', 0], [0.26, 'bdX', 0.14, 'out'], [0.44, 'bdX', 0], [0.6, 'bdY', 0.16], [1.16, 'bdY', 0], [1.28, 'flD', 0.12, 'out'], [1.7, 'idle', 0.34]], 1.75);
      } else {
        const far = Math.max(74, (h || u).x - 104), X = wlrNearX(F), x1 = Math.min(far + 70, q.x); S.P = S.P.filter(p => p[0] <= z + 0.001).concat([[z + 0.36, x1, q.gy, 'out'], [z + 0.6, x1 + 2, q.gy], [z + 1.2, X, FIGHT_Y - u.y, 'walk'], [z + 1.44, X + 4, FIGHT_Y - u.y], [z + 1.56, X, FIGHT_Y - u.y, 'in']]) ; a.wlrTake = h && !h.down ? { id: h.id, t0: b.L, x1: far, up: b.L + 0.98 } : null;
        se5Put(a, u, X, FIGHT_Y); u.wlrNear = true; u.mem.lay = 0; wlrTip(F, u);
      }
    } return r;
  };
}
{ const load = () => {
  sfkFights('walrus', 'The Walrus', { x: 452 }); for (const e of ['', 'Act']) if (FIGHTS['walrus' + e]) FIGHTS['walrus' + e] = Object.assign({}, FIGHTS['walrus' + e], { field: 'opensea' });
  SFK_STAT.push((F, u, add) => { if (wlrIs(u) && F.ln && F.ln.on) add('wlrLow'); });
  sfkGloss([{ id: 'wlrLow', name: 'Heavy', icon: 'wlrLow', short: 'The deck leans toward the end he is lying at.', full: 'He is heavier than the whole party. While he lies at his own end, the deck leans that way and the party hits downhill. After two turns he slides to the party\'s end and the deck leans the other way. Blocking that slide CLEAN sends him back.' }]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
