'use strict';
// THE BANNER (area 6 act 1, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with bnr.
//
// A knight on a small black boat with ten meters of black silk. The silk's the enemy: she's always on the other side of it.
//
// HER RULE: AIM AT HER OUTLINE. After each of her moves the flag's across the stage and she's behind it (u.bnrUp). There are three places to aim at along it, and she's at one of them (u.bnrAt).
//   The cloth's pulled tight over her there, and you see her through it. The two others are just wind. Hit the right one: half as much again. Hit cloth: a tenth. After everybody's turn she moves on.
//   In the engine there's only ever one of her. While somebody's going for one of the places she's stood there for the length of it (u.x), so every move, whatever it is, goes where it was aimed
//   without knowing any of this; then she's back where she really is. What nobody aims (all of them at once, burning, a counter) does what it always does.
//   Knocked off balance, the flag comes down and she's out in the open until her next turn.
//
//   bnrThru    Through It     the flag's between you and her, and the point comes through it         1. Three waits
//   bnrWrap    Wrap           it goes round one of you, shuts, and she pulls                         2
//   bnrColors  Colors         rolled up, it goes down the row like a whip                            4, wild
//   bnrPlant   Plant          it takes her up out of sight. Then she comes down with it              1 heavy. Two waits
//   bnrFin     NO WIND        (once, at 30%) everything stops, and the flag's the sky                5 from outside it, and then one long cut through it and everyone
const BNR_LOW = 0.3, BNR_RIGHT = 1.5, BNR_CLOTH = 0.1, BNR_GAP = 64, BNR_POLE = 108, BNR_SEE = 0.8, bnrIs = u => !!u && u.kind === 'banner', bnrHer = F => F && F.units.find(bnrIs);
const bnrX = (u, i) => (u.bnrH == null ? u.x : u.bnrH) + (i - 1) * BNR_GAP, bnrHid = u => bnrIs(u) && !!u.bnrUp && !u.broken && !u.down;
const BNR_BT = {
  bnrThru: [0.5, 1.0, 1.6], bnrWrap: [[0.1, 0.78], [0.42, 1.02], [0.2, 1.42]], bnrColors: [[0.46, 0.66, 0.44], [0.68, 0.42, 0.86], [0.42, 0.42, 1.04]], bnrPlant: [0.62, 1.12, 1.6],
  // between the five, and how long there's nothing at all before she cuts it
  bnrFin: [[0.95, 1.3, 0.44, 1.4, 1.9], [1.3, 0.5, 1.4, 1.0, 2.3], [0.8, 0.48, 1.5, 1.2, 2.0]],
};
const BNR_ROW = { spread: 'row', mix: true, wild: true, carryAll: true };
const bnrB = (a, T, h, def, o) => Object.assign(sfkB(a, T, h, Object.assign({ wt: 9, str: 1, big: true, ranged: true }, def)), o);
// what comes after the last hit is hung on the last hit
function bnrAfter(a) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]] }); }
// where she'll be when it's over: never where she was
function bnrNext(F, u) { const L = [0, 1, 2].filter(i => i !== u.bnrAt), i = L[Math.floor(F.rng() * L.length)]; u.bnrAt = i; return i; }
// every move starts the same way: along behind it to the pole, and she's got it out of the water. BNR_ON: when she has
const BNR_ON = 0.4;
function bnrSf(F, a, m, o) { const u = a.actor, x0 = u.x, H = u.bnrH == null ? u.x : u.bnrH; u.bnrUp = true; u.bnrPick = null; bnrNext(F, u); u.x = bnrX(u, u.bnrAt); return Object.assign({ m, x0, H, px: H + BNR_POLE, fl: [[0, 1]], home: { at: 0.62, dur: 0.6 } }, o); }
const BNR_K0 = [[0.18, 'sA', 0.18], [BNR_ON - 0.06, 'sB', 0.2]];

// THROUGH IT. It swings round in front of you. You can see where she's leaning on it
function bnrThruPlan(F, a) {
  const h = sfkOne(a), n = jgBeat(F, a, BNR_BT.bnrThru), T0 = 1.12, L = T0 + n, S = bnrSf(F, a, 'thru', { T: [L], T0, home: { at: 0.66, dur: 0.62, hop: 46 } }), gy = sfkGy(a, h);
  const K = BNR_K0.concat([[0.78, 'tA', 0.34], [T0, 'tB', 0.26], [L - 0.14, 'tC', Math.max(0.3, n - 0.2), 'lin'], [L, 'tD', 0.12, 'in'], [L + 0.12, 'tE', 0.12, 'out'], [L + 0.52, 'tE', 0], [L + 0.72, 'hop', 0.2], [L + 1.14, 'hop', 0], [L + 1.4, 'idle', 0.26]]);
  sfkSet(F, a, K, [bnrB(a, L, h, { str: 2.05, wt: 13 })], Object.assign(S, { P: [[0, S.x0], [BNR_ON, S.px - 14], [0.92, h.x + 190, gy, null, 0, 0], [T0, h.x + 186, gy], [L - 0.12, h.x + 173, gy, 'lin'], [L, h.x + 163, gy, 'in']], past: [-16, 0, 0.3] }));
}
// WRAP. Out, round, and shut. Then she turns her back on you and pulls
function bnrWrapPlan(F, a) {
  const h = sfkOne(a), [w, g] = jgBeat(F, a, BNR_BT.bnrWrap), T0 = 1.0, L1 = 1.44 + w, L2 = L1 + g, S = bnrSf(F, a, 'wrap', { T: [L1, L2], T0, home: { at: 0.8, dur: 0.6 } }), x = Math.max(S.H - 34, h.x + 176), gy = 0.6 * sfkGy(a, h, 0);
  const K = BNR_K0.concat([[0.72, 'wA', 0.3], [T0 - 0.1, 'wA', 0], [T0 + 0.06, 'wB', 0.16, 'in'], [L1 - 0.12, 'wB', 0], [L1, 'wC', 0.12, 'in'], [L1 + 0.26, 'wC', 0], [L2 - 0.26, 'wD', Math.max(0.2, g - 0.6)], [L2 - 0.08, 'wD', 0], [L2, 'wE', 0.1, 'in'], [L2 + 0.46, 'wE', 0], [L2 + 0.86, 'uA', 0.3], [L2 + 1.36, 'idle', 0.4]]);
  sfkSet(F, a, K, [bnrB(a, L1, h, { str: 0.95, wt: 10, bnrN: 0 }), bnrB(a, L2, h, { str: 1.25, wt: 13, bnrN: 1 })], Object.assign(S, { who: h, P: [[0, S.x0], [BNR_ON, S.px - 14], [0.8, x, gy], [L1, x, gy], [L1 + 0.3, x - 4, gy], [L2 - 0.1, x + 8, gy, 'lin'], [L2, x + 26, gy, 'in']] }));
}
// COLORS. Every one of them comes from somewhere else: over the top, back across, from under, and the last with everything
function bnrColorsPlan(F, a) {
  const W = jgWho(F, a, 4), q = jgBeat(F, a, BNR_BT.bnrColors), T = [1.28]; q.forEach(g => T.push(T[T.length - 1] + g)); const S = bnrSf(F, a, 'colors', { T, home: { at: 0.72, dur: 0.6 } }), x = S.H - 14, D = ['c1', 'c2', 'c3', 'c4'], K = BNR_K0.concat([[0.7, 'cR', 0.28]]);
  T.forEach((t, i) => { const p = i ? T[i - 1] : 0.7, up = Math.min(0.34, (t - p) * 0.55); K.push([Math.max(p + 0.16, t - 0.2), D[i] + 'a', up], [t - 0.16, D[i] + 'a', 0], [t - 0.04, D[i] + 'b', 0.12, 'in'], [t + 0.1, D[i] + 'b', 0]); }); K.push([T[3] + 0.5, 'c4b', 0], [T[3] + 0.84, 'uA', 0.3], [T[3] + 1.32, 'idle', 0.4]);
  sfkSet(F, a, K, W.map((h, i) => bnrB(a, T[i], h, { str: i === 3 ? 0.78 : 0.52, wt: i === 3 ? 12 : 8, bnrN: i })), Object.assign(S, { P: [[0, S.x0], [BNR_ON, S.px - 14], [0.84, x + 12], [T[0], x], [T[1] - 0.1, x + 8], [T[1], x - 4, 0, 'in'], [T[2] - 0.1, x + 6], [T[2], x - 6, 0, 'in'], [T[3] - 0.12, x + 18], [T[3], x - 14, 0, 'in']] }));
}
// PLANT. The pole goes in the water, the flag fills, and there's nobody on the boat. Its shadow's on you
function bnrPlantPlan(F, a) {
  const h = sfkOne(a), n = jgBeat(F, a, BNR_BT.bnrPlant), up = 1.06, L = up + 0.62 + n, S = bnrSf(F, a, 'plant', { T: [L], up, dn: L - 0.24, home: { at: 1.12, dur: 0.66, hop: 60 } }), gy = sfkGy(a, h, -3), x = S.H - 24;
  const K = BNR_K0.concat([[0.74, 'pA', 0.3], [up - 0.04, 'pA', 0], [up + 0.12, 'pB', 0.14, 'in'], [L - 0.3, 'pB', 0], [L - 0.29, 'pC', 0], [L - 0.02, 'pC', 0], [L + 0.04, 'pD', 0.06, 'in'], [L + 0.74, 'pD', 0], [L + 1.0, 'pE', 0.24], [L + 1.2, 'hop', 0.18], [L + 1.66, 'hop', 0], [L + 1.92, 'idle', 0.26]]);
  sfkSet(F, a, K, [bnrB(a, L, h, { str: 2.35, wt: 15, bnrZ: true })], Object.assign(S, { who: h, P: [[0, S.x0], [BNR_ON, S.px - 14], [0.76, x], [up, x], [up + 0.5, x - 60, gy, 'in', 330], [L - 0.24, h.x + 24, gy, 'lin', 330], [L, h.x + 8, gy, 'lin', 6], [L + 0.1, h.x + 12, gy, 'out', 0]], past: true }));
}
// NO WIND. Everything here is a time in seconds from the start of it:
//   lift  she's got it up over her head, all of it streaming. stop: everything stops. off: it comes off the pole. full: it's all of the sky. dark: it's down on you
//   T     the five. TF: she cuts it, and everyone. op: how long till it's fallen open. wind: the wind's back
function bnrFinPlan(F, a) {
  const g = jgBeat(F, a, BNR_BT.bnrFin), W = jgWho(F, a, 5), R = sfkRow(F); for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => W.indexOf(x) !== j); if (i >= 0) W[i] = h; }
  const lift = 1.3, stop = 2.1, off = 3.0, full = 4.7, dark = 5.7, T = [dark + 1.0]; for (let i = 0; i < 4; i++) T.push(T[i] + g[i]); const TF = T[4] + g[4], S = bnrSf(F, a, 'fin', { T, TF, lift, stop, off, full, dark, wind: TF + 1.55, fin: true, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy }, home: { at: 3.0, dur: 0.7 } }), x = S.H - 20;
  const K = BNR_K0.concat([[0.9, 'nA', 0.4], [lift, 'nB', 0.4, 'in'], [off - 0.14, 'nB', 0], [off, 'nC', 0.14, 'in'], [full - 0.9, 'nD', 0.7], [dark, 'nD', 0], [dark + 0.02, 'nH', 0], [T[4] + 0.8, 'nH', 0], [TF - 0.075, 'nI', TF - 0.875 - T[4], 'lin'], [TF - 0.066, 'nF', 0], [TF + 1.55, 'nF', 0], [TF + 2.2, 'nG', 0.6], [TF + 2.9, 'nG', 0], [TF + 3.3, 'uA', 0.4], [TF + 3.8, 'idle', 0.4]]);
  sfkSet(F, a, K, W.map((h, i) => bnrB(a, T[i], h, { str: i === 4 ? 0.66 : 0.46, wt: i === 4 ? 12 : 9, bnrF: i })).concat(rfeAll(F, a, TF, { wt: 17, str: 1.45, bnrAll: true })), Object.assign(S, { P: [[0, S.x0], [BNR_ON, S.px - 14], [0.9, x], [dark, x], [T[4] + 0.6, x], [TF - 0.1, S.H - 34], [TF, S.H - 34]] }));
}
const BNR_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], bnrM = (name, plan, o) => Object.assign({ name, who: 'banner', ranged: true, delay: 1, camTall: 186, carryAll: true, prep: (F, a) => { plan(F, a); bnrAfter(a); }, lead: [], blows: BNR_B1, tail: [], end: 1.3 }, o);
Object.assign(MOVES, {
  bnrThru: bnrM('Through It', bnrThruPlan, { end: 1.42 }), bnrWrap: bnrM('Wrap', bnrWrapPlan, { end: 1.5 }), bnrColors: bnrM('Colors', bnrColorsPlan, Object.assign({ end: 1.42 }, BNR_ROW)), bnrPlant: bnrM('Plant', bnrPlantPlan, { delay: 1.1, end: 1.95 }),
  bnrFin: bnrM('NO WIND', bnrFinPlan, Object.assign({ delay: 1.3, end: 3.9 }, BNR_ROW)),
});
KITS.banner = { name: 'The Banner', art: 'banner', elite: true, hp: 3900, stats: { str: 82, mag: 44, def: 21, res: 24, spd: 36, eva: 0 }, stagger: 62, weak: ['fire'], resist: ['frost'], immune: ['sleep'], pickY: 62, pulNo: true, trNo: true, hvNo: true, moves: ['bnrThru', 'bnrWrap', 'bnrColors', 'bnrPlant', 'bnrFin'],
  ai: (F, u) => { const m = u.mem; if (u.hp / u.hpMax <= BNR_LOW && !m.bnrFin) { m.bnrFin = true; return sfkSay(u, 'bnrFin'); } if (!m.n) return sfkSay(u, 'bnrThru'); return sfkPick(F, u, [['bnrThru', 1.1], ['bnrWrap', 1], ['bnrColors', 1.1], ['bnrPlant', 0.9]]); } };

// ---------------------------------------------------------------- the three places
// is this something you point at her? (not if it hits all of them, and not if it's for one of your own)
const bnrPts = m => !!m && !m.all && !m.ally && !m.party && !m.self;
{
  const mf0 = makeFight; makeFight = function () {
    const F = mf0.apply(this, arguments), u = bnrHer(F); if (!u) return F; u.bnrH = u.x; u.bnrAt = 1; u.bnrUp = true; u.bnrPick = null;
    const c0 = F.choose; F.choose = function (c) {
      const q = c && F.units[c.target]; if (!q || !bnrHid(q) || F.phase !== 'menu' || !F.turn || c.cmd === 'brace' || c.cmd === 'item' || c.cmd === 'swap') return c0.apply(this, arguments);
      const m = c.move ? MOVES[c.move] : c.cmd === 'ult' ? MOVES[KITS[F.turn.kind].ult] : null; if (m && !bnrPts(m)) return c0.apply(this, arguments);
      // (the menu says which. Auto-battle and the players in the tools look, and mostly they've got it right)
      const at = c.bnrK != null ? c.bnrK : F.rng() < (F.bnrSee == null ? BNR_SEE : F.bnrSee) ? q.bnrAt : (q.bnrAt + 1 + Math.floor(F.rng() * 2)) % 3, x = q.x; q.bnrPick = at; q.x = bnrX(q, at); const r = c0.apply(this, arguments);
      if (!r) { q.bnrPick = null; q.x = x; } else F.inputs.push([F.t, 'bnrAim', at]); return r;
    };
    return F;
  };
  // somebody's had their turn: she's back where she is, and then she's somewhere else. And the flag's down for as long as she can't hold it up
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const r = fu0.apply(this, arguments), u = bnrHer(F); if (!u || u.down || u.bnrH == null) return r; const a = F.act, mine = a && a.actor === u && F.phase === 'act', go = F.phase === 'act' && a && a.actor !== u && !a.done;
    if (go) u.bnrGo = true; else if (u.bnrGo && !mine && F.phase !== 'act') { u.bnrGo = false; const was = u.bnrAt; u.bnrPick = null; if (bnrHid(u) && !F.over) bnrNext(F, u); u.x = bnrX(u, u.bnrAt); if (was !== u.bnrAt) fightEmit(F, 'bnrShift', { unit: u, from: was, to: u.bnrAt }); }
    if (u.broken && u.bnrUp) { u.bnrUp = false; fightEmit(F, 'bnrDrop', { unit: u }); } else if (!u.broken && !u.bnrUp && !go) { u.bnrUp = true; fightEmit(F, 'bnrRaise', { unit: u }); }
    return r;
  };
}
{ const load = () => {
  RFE_KINDS.add('banner'); sfkFights('banner', 'The Banner', { low: 0.29, x: 484 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['banner' + e]) FIGHTS['banner' + e] = Object.assign({}, FIGHTS['banner' + e], { field: 'fleetlate' });
  SFK_DMG.push((F, u) => { if (!bnrIs(u) || !bnrHid(u) || !F.act || F.act.actor.side !== 'hero') return 1; if (F.act.asking) return bnrPts(F.act.move) ? BNR_RIGHT : 1; if (u.bnrPick == null) return 1;          // (the menu's number is what it does to her, wherever you're pointing. It doesn't say where she is)
    return u.bnrPick === u.bnrAt ? BNR_RIGHT : BNR_CLOTH; });
  SFK_STAT.push((F, u, add) => { if (bnrIs(u)) add(bnrHid(u) ? 'bnrHid' : 'bnrOut'); });
  // (a big one's worth keeping for when the flag's down)
  SFK_AUTO.push((F, u, id, m, t) => (!bnrIs(t) ? 0 : bnrHid(t) ? (m && m.all ? -4 : 2) : Math.min(14, (m && m.cost || 0) * 3 + 3)));
  sfkGloss([{ id: 'bnrHid', name: 'Behind the Flag', icon: 'bnrHid', short: 'Aim at her outline for half again as much damage. Hitting only cloth does a tenth.', full: 'Aim at her outline for half again as much damage. Hitting only cloth does a tenth.' }, { id: 'bnrOut', name: 'In the Open', icon: 'bnrOut', short: 'The flag is down, so you can hit her anywhere.', full: 'The flag is down, so you can hit her anywhere.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
