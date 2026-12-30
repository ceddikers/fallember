'use strict';
// THE OUTRIDER, KNOCKED OFF (docs/plan/56-three-more-secret-bosses.md, section 3, step 9): the throw, her on foot with a sabre, the horse
// loose, and the Whistle: the rules and the moves. What it looks like: outrider-onfoot-fx.js. Her rule and the ride: outrider-moves.js.
//
// THE THROW. At a Gallop, the lance in a Pass blocked CLEAN catches on the block: she leaves the saddle, the rest of the pass is off, and she
//   loses OU_FALL_K of her health and some of her stagger bar. The lance flies, and stands in the ground behind her until she is back for it.
// ON FOOT (u.foot) she takes OU_FOOT_MORE damage from anything. The horse is an enemy with turns of its own (h.passive false), at OU_STAY.
//   its Wind bar is what there is to hit: at empty it shies and runs off (h.off), and she is on foot for one turn more.
//   ouDraw      Drawn Cut   a run with the sabre still in its sheath, drawn through one fighter, and turned back on them from behind. Over them
//                           with a flip, and home (2)
//   ouWhistle   Whistle     from her second turn: two fingers up, the horse comes round, she runs with it, and up. She takes the lance out of
//                           the ground on the way past. A Canter again (0)
//   ohKick      Kick        the horse, loose: past whoever stands nearest, and both hind feet back at them (1)
//   ohTrample   Trample     the horse, loose: one long loop through all of them (1 each)

const OU_FOOT_MORE = 1.5, OU_FALL_K = 0.05, OU_FALL_STAG = 0.25, OU_LANCE_AT = { x: 588, y: 292, wa: 83, lg: 33 }, OU_AWAY = 712;
const OU_CUT1 = 29, OU_CUT2 = 29, OU_L1 = 1.5, OU_L2 = 2.24;          // (how far from them she is at each cut, and when)
const OU_W = { whistle: 0.42, come: 0.85, run: 1.92, join: 2.52, grab: 2.97, len: 4.5 };
const OU_HOME = { x: 452, y: FIGHT_Y };

// ---------------------------------------------------------------- the moves
const OU_FTAIL = {          // her way home, by the cut it ended on: up and over them, down, and the sabre put away
  cut: [[0.3, 'sTurn', 0.14], [0.44, 'sHop', 0.12], [0.56, 'fTuck', 0.12], [0.94, 'fTuck', 0], [1.08, 'sLowS', 0.14], [1.2, 'sLowS', 0], [1.36, 'sRunS', 0.16], [1.84, 'sRunS', 0], [2.06, 'sPut', 0.22], [2.14, 'sPut', 0], [2.28, 'sStand', 0.14]],
  turn: [[0.24, 'sHop', 0.12], [0.36, 'fTuck', 0.12], [0.74, 'fTuck', 0], [0.88, 'sLowS', 0.14], [1.0, 'sLowS', 0], [1.16, 'sRunS', 0.16], [1.64, 'sRunS', 0], [1.86, 'sPut', 0.22], [1.94, 'sPut', 0], [2.08, 'sStand', 0.14]],
};
Object.assign(MOVES, {
  ouDraw: {
    name: 'Drawn Cut', who: 'outrider', ouFoot: true, reach: OU_CUT1, delay: 1.1,
    lead: [[0, 'sStand', 0], [0.46, 'sCoil', 0.36], [0.6, 'sCoil', 0], [0.76, 'sRun', 0.16], [OU_L1 - 0.2, 'sRun', 0], [OU_L1 - 0.1, 'sDrawB', 0.1]],
    blows: [ouBlow(OU_L1, 'cut', { wt: 7, str: 0.85, keys: [[0, 'sCut1', 0.1, 'in'], [0.07, 'sCut1', 0], [0.24, 'sCut1T', 0.15, 'out']] }),
      ouBlow(OU_L2, 'turn', { wt: 9, str: 1.05, big: true, keys: [[-0.36, 'sTurn', 0.16], [-0.14, 'sHigh', 0.2], [0, 'sCut2', 0.13, 'in'], [0.12, 'sCut2', 0]] })],
    tail: OU_FTAIL.turn, end: OU_AFTER.turn,
  },
  ouWhistle: {
    name: 'Whistle', who: 'outrider', hint: 'The horse comes back for her', ranged: true, bare: true, blows: [], delay: 1, ouCall: true,
    lead: [[0, 'sStand', 0], [0.3, 'sWh', 0.28], [0.86, 'sWh', 0], [1.14, 'sLook', 0.26], [1.8, 'sLook', 0], [2.0, 'sRunO', 0.2], [2.56, 'sRunO', 0], [2.68, 'cGrab', 0.14], [2.88, 'cUp', 0.2, 'out'], [3.04, 'cSit', 0.16, 'in'], [3.2, 'cTake', 0.2], [3.5, 'ride', 0.3], [4.2, 'ride', 0], [4.5, 'gStand', 0.3]], tail: [], end: OU_W.len,
  },
  ohKick: {
    name: 'Kick', who: 'outhorse', ouRide: true, reach: OU_KICK_R, delay: 1.1, aimAt: F => F.living('hero').filter(h => !h.veiled).reduce((b, h) => (!b || h.x > b.x ? h : b), null),
    lead: [[0, 'oStand', 0], [0.3, 'oGo', 0.3]],
    blows: [ouBlow(1.8, 'kick', { wt: 9, str: 0.95, body: true, keys: [[-0.14, 'gKick0', 0.16], [0, 'gKick', 0.12, 'in'], [0.12, 'gKick', 0], [0.3, 'gKickB', 0.18]] })],
    tail: ouTail(OU_AFTER.kick), end: OU_AFTER.kick,
  },
  ohTrample: {
    name: 'Trample', who: 'outhorse', ouRide: true, reach: OU_TRAMP_R, spread: 'row', mix: true, delay: 1.2,
    lead: [[0, 'oStand', 0], [0.3, 'oGo', 0.3]],
    blows: [0, 1, 2].map(i => ouBlow(1.6 + i * 1.02, 'tramp', { wt: 8, str: 0.6, body: true, keys: [[-0.12, 'oLeap0', 0.18], [0, 'oLeap', 0.12, 'in'], [0.08, 'oLeap', 0], [0.3, 'oGo', 0.22]] })),
    tail: ouTail(OU_AFTER.tramp), end: OU_AFTER.tramp,
  },
});

// ---------------------------------------------------------------- her rule on foot
function ouFootAi(F, u, go) { u.footN = (u.footN || 0) + 1; return go(u.footN > 1 + (u.footMore || 0) ? 'ouWhistle' : u.mem.cut !== 'ouDraw' ? (u.mem.cut = 'ouDraw') : (u.mem.cut = 'ouVault')); }          // (one of her two, then the other)
function ouHorseAi(F, u) { const id = u.mem.last !== 'ohTrample' && F.living('hero').length > 1 ? 'ohTrample' : 'ohKick'; return (u.mem.last = id); }
// she is on the floor and the horse isn't hers for now
function ouAfoot(F, u, h) {
  u.foot = true; u.footN = 0; u.footMore = 0; u.pickY = 24; ouSetGait(F, u, 0, 'thrown');
  h.passive = false; h.off = false; h.next = F.now + 0.75 * 100 / h.spd; h.hp = Math.max(h.hp, Math.round(h.hpMax * 0.5)); h.x = OU_STAY.x; h.y = OU_STAY.y; h.mem.last = null;
}
// back on it: a Canter, and it stays one on her next turn
function ouBackUp(F, u, h) {
  u.foot = false; u.pickY = 0; u.ouFresh = true; u.mem.g = 1; h.passive = true; h.off = false; h.ouGone = false; h.hp = Math.max(h.hp, Math.round(h.hpMax * 0.6)); h.x = u.x; h.y = u.y;
  ouSetGait(F, u, 1, 'mount');
}
// loose and out of Wind: it runs off, and it isn't there when she would have whistled
function ouShy(F, u, h) { if (h.off) return; h.off = h.passive = true; h.ouGone = true; h.ouGoneT = F.t; h.hp = Math.round(h.hpMax * 0.5); u.footMore = 1; fightEmit(F, 'ouShied', { unit: h }); }
const ouCatches = (a, b) => (a.id === 'ouLong' ? b.def.ou === 'last' : a.id === 'ouPass' && (b.def.ou === 'lance' || b.def.ou === 'back') && ouGaitOf(a.actor) > 1) && b.key === 'act' && !a.ouThrown && !a.actor.down;
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (!ouCatches(a, b)) return fr0(F, a, b);
    sigOath(F, a, b); const u = a.actor, h = ouHorseOf(F); if (b.grade !== 'clean' || !h || h.down) return fr0(F, a, b);
    // the rest of the pass is off; and being thrown is what she pays, so there is no counter on top of it
    a.cut = true; a.ouThrown = { L: b.L, i: a.bi, back: b.def.ou === 'back', x: a.target.x, y: a.target.y }; a.blows = a.blows.concat([{ def: b.def, i: 9, L: b.L + 9, grade: null, tgt: a.target }]);
    const r = fr0(F, a, b); a.blows = a.blows.filter(q => q.i !== 9); if (u.down) { a.ouThrown = null; return r; }
    const n = Math.min(u.hp - 1, Math.round(u.hpMax * OU_FALL_K)); if (n > 0) { fightHurt(F, u, n); F.stats.dealt += n; } if (!u.broken) u.stag = Math.min(u.stagMax - 1, u.stag + u.stagMax * OU_FALL_STAG);
    ouAfoot(F, u, h); fightEmit(F, 'ouThrown', { unit: u, by: a.target, dmg: n, act: a }); return r;
  };
  const mf0 = makeFight;
  makeFight = function (def, o) { const F = mf0(def, o), u = ouOf(F), h = ouHorseOf(F); if (u && h && def.ouFoot) { ouAfoot(F, u, h); F.events.length = 0; if (def.ouFoot === 2) h.hp = 2; if (def.ouFoot < 3) h.next = u.next + 60 / h.spd; } return F; };
  const em0 = fightEmit;
  fightEmit = function (F, type, data) { if (type === 'actEnd' && data.act && data.act.move.ouCall && !data.act.actor.down) { const u = data.act.actor, h = ouHorseOf(F); if (h && u.foot) { ouBackUp(F, u, h); em0(F, 'ouMounted', { unit: u }); } } return em0(F, type, data); };
  // test fights: on foot already; the same with the horse nearly out of Wind; and with the horse's turn first
  FIGHTS.ouFoot = Object.assign({}, FIGHTS.outrider, { ouFoot: 1 }); FIGHTS.ouShy = Object.assign({}, FIGHTS.outrider, { ouFoot: 2 }); FIGHTS.ouLoose = Object.assign({}, FIGHTS.outrider, { ouFoot: 3 });
  if (typeof withParty === 'function') for (const id of ['ouFoot', 'ouShy', 'ouLoose']) FIGHTS[id + 'Act'] = withParty(FIGHTS[id], [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
}
for (const g of [
  { id: 'ouAfoot', name: 'On Foot', icon: 'ouAfoot', short: 'Knocked off her horse. She takes 50% more damage until she gets back on.', full: 'She takes 50% more damage from everything. The horse runs loose and attacks on its own turns. On her second turn she whistles for it and gets back on. Empty the horse\'s Wind and it runs off, so she stays on foot one turn longer.' },
  { id: 'ouLoose', name: 'Loose', icon: 'ouLoose', short: 'The horse attacks on its own. Empty its Wind and it runs off.', full: 'With no rider, the horse kicks and tramples on turns of its own. It cannot be beaten. Emptying its Wind makes it run off, and the Outrider stays on foot one turn longer.' },
]) if (typeof GLOSSARY !== 'undefined') { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function ouIcons9() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.ouAfoot) return; const pal = { i: '#c8d0d8', I: '#ffffff', b: '#58a0d2', r: '#e8503a', l: '#8a5a3a', L: '#c48a5a' };
  STATUS_ART.ouAfoot = { pal, rows: ['..LLl..', '..LLl..', '..LLl..', '..LLl..', '.LLLLl.', 'LLLLLl.', 'iiiii..'] };          // (a riding boot)
  STATUS_ART.ouLoose = { pal, rows: ['r.iii..', '.iI.ii.', 'ri...i.', '.i...i.', 'rii.ii.', '.......', 'b.b.b..'] };          // (the shoe, and the rein broken under it)
}
ouIcons9(); if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', ouIcons9);

// ---------------------------------------------------------------- where she is, on her own feet or in the air
// { x, y, up (px off the floor), roll (degrees), fl (1 facing the party), d (px run), sp, run (how much of the stride is laid over the pose) }
const ouArc = (u, h, from = 0) => from * (1 - u) * (1 - u) + h * 4 * u * (1 - u);          // (from a height, up and down to the floor)
const ouPts = L => L.map(([t, x, y]) => ({ t, x, y }));
function ouCutWay(a, T) {
  const H = a.actor, G = a.target, n = a.done ? a.bi : 2, Y = ouLaneY(G.y + 3), L1 = OU_L1, L2 = OU_L2, z = n < 2 ? L1 + 0.44 : L2 + 0.24, x2 = n < 2 ? G.x - 44 : G.x - OU_CUT2, key = 'c' + n;
  if (!a._ouC || a._ouC.key !== key) {
    const P = [[0, H.x, H.y], [0.3, H.x + 2, H.y], [0.6, H.x + 8, H.y], [L1 - 0.5, lerp(H.x, G.x, 0.3), lerp(H.y, Y, 0.5)], [L1, G.x + OU_CUT1, Y], [L1 + 0.14, G.x - 8, Y]];
    if (n < 2) P.push([L1 + 0.34, G.x - 42, Y]); else P.push([L1 + 0.32, G.x - 38, Y], [L1 + 0.48, G.x - 46, Y], [L2, x2, Y]);
    P.push([z, x2 - 1, Y], [z + 0.52, G.x + 88, Y], [z + 0.74, G.x + 112, lerp(Y, H.y, 0.2)], [z + 1.4, H.x - 8, H.y], [z + 1.62, H.x, H.y]);
    a._ouC = Object.assign(ouLine(ouPts(P), []), { key });
  }
  const s = T - a.t0, W = ouOn(a._ouC, s), q = clamp((s - z) / 0.52, 0, 1), air = q > 0 && q < 1;
  return { x: W.x, y: W.y, d: W.d, sp: W.sp, up: air ? ouArc(q, 60) : 0, roll: air ? 360 * smooth(clamp((q - 0.06) / 0.84, 0, 1)) : 0, fl: s < L1 + 0.3 || s > z + 1.42 ? 1 : 0, air, run: air || (s > L1 - 0.03 && s < L1 + 0.1) || (n > 1 && s > L2 - 0.2 && s < z) ? 0 : smooth(clamp((W.sp - 36) / 70, 0, 1)), jump: z };
}
// the throw. Blocked as she comes in, she goes back off it over the horse's quarters; blocked from behind, the lance is a pole and it takes her over them
function ouThrowWay(a, T) {
  const C = a.ouThrown, s = T - C.L, H = a.actor, fwd = C.back, x0 = C.x + (fwd ? -OU_PASS_R : OU_PASS_R), y0 = ouLaneY(C.y + 4), fly = fwd ? 0.74 : 0.56, q = clamp(s / fly, 0, 1), land = fwd ? 0.8 : 0.6;
  const r = clamp((s - fly) / (fwd ? 0.4 : 0.62), 0, 1), along = s < fly ? land * q : lerp(land, 1, easeOut(r)), up = s < fly ? ouArc(q, fwd ? 62 : 30, 24) : s < fly + 0.16 && !fwd ? 5 * Math.sin(Math.PI * (s - fly) / 0.16) : 0;
  const roll = fwd ? 360 * smooth(clamp((s - 0.1) / (fly - 0.12), 0, 1)) : -235 * smooth(clamp(s / fly, 0, 1)) - 125 * easeOut(clamp((s - fly) / 0.34, 0, 1));
  return { x: lerp(x0, H.x, along), y: lerp(y0, H.y, smooth(clamp(s / (fly + 0.3), 0, 1))), up, roll: Math.abs(roll) > 359 ? 0 : roll, fl: fwd && s < 1.42 ? 0 : 1, d: 0, sp: 0, run: 0, air: s < fly, fly, fwd, s };
}
// the Whistle: the horse's way round to her, past her, round at the edge of the stage and home; and hers on foot until she has hold of it
function ouCallWay(a, h) {
  if (!a._ouH) {
    const gone = h.ouGone, H = OU_HOME, x0 = gone ? OU_AWAY : h.x, s0 = gone ? 0.6 : OU_W.come;
    a._ouH = ouLine(ouPts([[0, x0, h.y], [s0, x0, h.y], ...(gone ? [[1.0, 590, 254]] : []), [1.24, 500, 250], [1.6, 396, 238], [1.84, 350, 247], [2.04, 362, 270], [2.28, 420, 288], [OU_W.join, 490, 290], [2.74, 540, 291], [OU_W.grab, 581, 291], [3.2, 603, 285], [3.4, 594, 277], [3.66, 556, 279], [4.18, H.x + 5, H.y], [4.34, H.x, H.y], [4.5, H.x, H.y]]), [[1.66, 0.36, -1], [3.1, 0.36, 1]]);
  }
  return a._ouH;
}
function ouCallFoot(a, s) { const D = OU_W.join - OU_W.run, k = clamp((s - OU_W.run) / D, 0, 1), e = Math.pow(k, 1.7), x = lerp(OU_HOME.x, 498, e); return { x, y: lerp(OU_HOME.y, 290, e), up: 0, roll: 0, fl: s < OU_W.run - 0.06 ? 1 : 0, d: x - OU_HOME.x, sp: k > 0 ? 78 * Math.pow(k, 0.7) / D : 0, run: smooth(clamp(k / 0.25, 0, 1)), air: false }; }
