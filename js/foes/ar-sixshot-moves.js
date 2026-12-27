'use strict';
// SIX-SHOT, UNDER THE STARS (docs/plan/87-arena-stone-fire-sky.md 2.2, Fire, round 2): moves, rule and mind (data and engine only). The place: js/fields-arena-stars.js. Him: ar-sixshot.js, the sky and what's in the air: ar-sixshot-fx.js, tells and sounds: ar-sixshot-hooks.js. Names start with stc.
//
// A man against a fence at night, and every star in the sky is a coin he threw up there.
//
// THE RULE: COUNT THE STARS. He shoots at the sky. The bullet goes from star to star, STC_HOP seconds each, and one hop after the last of them it gets to you.
//  - the stars it's going to use wink first, in order;
//  - block a bullet clean (Space, not a dodge) and it goes back the way it came, star by star, and hits him (stcHome);
//  - six rounds (u.stcR), and then he has to reload: open till his next turn;
//  - his second half: the moon's a coin as well, and it turns over after each of his turns (u.stcMoon, 1: black side up). Under the black side the stars all wink at once, so you know how many and not where;
//  - after his big move there's nothing left up there (u.stcOut). The first thing he does is reload, and then he throws it all back up.
//
//   stcFirst   Warning Shot        round four stars and into the fence. Nobody gets hurt
//   stcOne     One Shot            two to five stars, then one of you
//   stcTwo     Two at Once         one bullet round the left of the sky, high, and one round the right, low
//   stcWalk    Walk the Fence      along the top rail, and one star right over somebody's head for every shot
//   stcShave   Close Shave         no rounds: smoke, and the saber out of it, up and across, and then the butt of the pistol
//   stcStars   Shooting Stars      he kicks the fence, stars drop, and he hits each of them on its way down
//   stcReload  Reload              open
//   stcMoon    HEADS OR TAILS      the half · stcRound All the Way Round (second half) · stcUlt his big move
//
// a.sf.st says what the pictures need to know: { id, black, S: [{ at: when it's fired, path: [places in the sky], T: when it hits, who, lane: 0 the high one, 1 the low one, drop: when a star starts to fall (stcStars) }], T, who }. Its clock is the attack's own (arS)
const STC_HOP = 0.35, STC_FIRE = 0.9, STC_X = 482, STC_Y = 252, STC_RAIL = 25, STC_MOONAT = [58, 84];
// where the coins are. 3, 4 and 5 are right over the places in your row. The panels at the top right cover everything above y 121 from x 426 on
const STC_SKY = [[22, 150], [104, 130], [146, 82], [206, 148], [262, 112], [318, 148], [352, 84], [404, 128], [448, 160], [492, 134], [538, 178], [582, 138], [618, 180]];
const STC_BT = {
  stcOne: [2, 3, 4, 5], stcTwo: [[2, 4], [3, 5], [4, 2], [5, 3]], stcRound: [7, 6, 8],
  stcWalk: [[1.4, 2.0, 2.7], [1.4, 2.35, 2.9], [1.75, 2.35, 3.05]], stcShave: [[1.4, 1.9, 2.7], [1.4, 2.25, 2.95], [1.75, 2.25, 3.05]], stcStars: [[1.5, 2.0, 2.6, 3.1], [1.5, 2.35, 2.85, 3.35], [1.8, 2.3, 2.8, 3.65]],
};
const STC_USE = { stcOne: 1, stcTwo: 2, stcWalk: 3, stcStars: 4, stcRound: 1, stcShave: 0 };          // (rounds)
// HEADS OR TAILS. look: up at the moon, fire, hit: it rings, over: it has turned over, end
const STC_HALF = { look: 0.5, fire: 1.15, hit: 1.45, over: 2.9, end: 3.9 };
// the first thing he does: fire, four stars, post: it's in the fence, end
const STC_ONE = { fire: 0.9, path: [9, 7, 4, 2], post: 6, end: 3.7 };
// EVERY LAST ONE. up: six shots straight up · sit: he sits down on the fence · far: the first ping a long way off · T: who they come home to · draw: the last lines go in · full: that's a revolver, and the moon is in its cylinder · click: the cylinder turns · hand: he points two fingers · fall: the hammer · bell: the moon's at the last star, and it's one hop to you · rain: the coins come down · end
const STC_ULT = { up: [0.8, 1.02, 1.24, 1.46, 1.68, 1.9], sit: 2.75, far: 3.5, T: [6.0, 6.7, 7.2, 8.0, 8.6, 11.4], draw: 8.75, full: 9.45, click: 9.8, hand: 10.15, fall: 10.7, bell: 11.05, rain: 12.0, end: 4.4 };
const stcIs = u => !!u && u.kind === 'arSixshot', stcHim = F => F && F.units.find(stcIs), stcHead = x => [3, 4, 5].reduce((b, i) => (Math.abs(STC_SKY[i][0] - x) < Math.abs(STC_SKY[b][0] - x) ? i : b), 3);
// ---------------------------------------------------------------- which stars
// n of the ones in L, no two in a row next to each other in the sky, mostly the long way across. end: which one it has to end on
function stcPath(F, n, L, end) {
  const D = (a, b) => Math.hypot(STC_SKY[a][0] - STC_SKY[b][0], STC_SKY[a][1] - STC_SKY[b][1]); let best = null, bv = -1e9;
  for (let k = 0; k < 14; k++) { const Q = L.filter(i => i !== end), P = []; while (P.length < n - (end != null ? 1 : 0) && Q.length) P.push(Q.splice(Math.floor(F.rng() * Q.length), 1)[0]); if (end != null) P.push(end); let v = 0; for (let i = 1; i < P.length; i++) { const d = D(P[i - 1], P[i]); v += d < 70 ? -3 : d < 260 ? 1 : 0.2; if (i > 1 && Math.sign(STC_SKY[P[i]][1] - STC_SKY[P[i - 1]][1]) !== Math.sign(STC_SKY[P[i - 1]][1] - STC_SKY[P[i - 2]][1])) v += 0.5; } if (v > bv) { bv = v; best = P; } }
  return best;
}
const STC_LEFT = [1, 2, 3, 4, 5, 6], STC_RIGHT = [7, 8, 9, 10, 11, 12], STC_ALL = STC_LEFT.concat(STC_RIGHT);
// ---------------------------------------------------------------- the moves
const stcSet = (F, a, L, st, o) => { const u = a.actor; L = L.filter(Boolean); u.stcR = Math.max(0, (u.stcR ?? 6) - (STC_USE[a.id] || 0)); sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, st: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), black: !!u.stcMoon, S: [] }, st) }, o)); };
const stcShot = (F, a, n, who, L, lane = 0, end) => ({ at: STC_FIRE, path: stcPath(F, n, L, end), T: STC_FIRE + STC_HOP * (n + 1), who, lane });
function stcOnePlan(F, a) { const S = [stcShot(F, a, jgBeat(F, a, STC_BT.stcOne), sfkOne(a), STC_ALL)]; stcSet(F, a, [sfkB(a, S[0].T, S[0].who, { wt: 14, str: 1.2, big: true, ranged: true, stB: 0 })], { id: 'one', S }); }
// two different ones of you if there are two. The one with fewer stars gets there first
function stcTwoPlan(F, a) {
  const n = jgBeat(F, a, STC_BT.stcTwo), W = jgWho(F, a, 2); if (W[1] === W[0]) { const o = arLine(F).filter(h => h !== W[0]); if (o.length) W[1] = o[Math.floor(F.rng() * o.length)]; }
  const S = [stcShot(F, a, n[0], W[n[0] < n[1] ? 0 : 1], STC_LEFT, 0), stcShot(F, a, n[1], W[n[0] < n[1] ? 1 : 0], STC_RIGHT, 1)].sort((p, q) => p.T - q.T); stcSet(F, a, S.map((s, i) => sfkB(a, s.T, s.who, { wt: 11, str: 1, big: true, ranged: true, stB: i })), { id: 'two', S });
}
function stcWalkPlan(F, a) { const T = jgBeat(F, a, STC_BT.stcWalk), W = jgWho(F, a, 3), S = T.map((t, i) => ({ at: t - 2 * STC_HOP, path: [stcHead(W[i].x)], T: t, who: W[i], lane: 0 })); stcSet(F, a, S.map((s, i) => sfkB(a, s.T, s.who, { wt: 9, str: 1, ranged: true, stB: i })), { id: 'walk', S }); }
function stcShavePlan(F, a) { const T = jgBeat(F, a, STC_BT.stcShave), g = sfkOne(a); stcSet(F, a, T.map((t, i) => sfkB(a, t, g, { wt: i > 1 ? 11 : 8, str: 1, big: i > 1, ranged: true, stC: i })), { id: 'shave' }); }
// a star for each, from right over whoever it's for or next to that, and hit one hop before it hits them
function stcStarsPlan(F, a) {
  const T = jgBeat(F, a, STC_BT.stcStars), W = jgWho(F, a, 4), used = {}, S = T.map((t, i) => { const w = W[i], L = [1, 2, 3, 4, 5, 6, 7].filter(k => !used[k]).sort((p, q) => Math.abs(STC_SKY[p][0] - w.x - 26) - Math.abs(STC_SKY[q][0] - w.x - 26)), k = L[0]; used[k] = 1; return { at: t - STC_HOP - 0.05, path: [k], T: t, who: w, lane: 0, drop: 0.6 + 0.06 * i }; });
  stcSet(F, a, S.map((s, i) => sfkB(a, s.T, s.who, { wt: 8, str: 0.8, ranged: true, stB: i })), { id: 'stars', S });
}
// behind you, all the way round and in from the left: the last one's always the one furthest over
function stcRoundPlan(F, a) { const n = jgBeat(F, a, STC_BT.stcRound), S = [stcShot(F, a, n, sfkOne(a), STC_ALL, 0, 0)]; S[0].path = S[0].path.slice(0, -1).sort((p, q) => STC_SKY[q][0] - STC_SKY[p][0]).concat(0); stcSet(F, a, [sfkB(a, S[0].T, S[0].who, { wt: 15, str: 1.24, big: true, ranged: true, stB: 0 })], { id: 'round', S }); }
function stcUltPlan(F, a) {
  const T = STC_ULT.T, W = jgWho(F, a, 5); a.actor.stcR = 0; stcSet(F, a, W.map((h, i) => sfkB(a, T[i], h, { wt: 9, str: 0.8, ranged: true, stU: i })).concat(rfeAll(F, a, T[5], { wt: 18, str: 1.26, stZ: true })), { id: 'ult' });
}
const stcBare = (name, end, id, st) => ({ name, who: 'arSixshot', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, st: Object.assign({ id, T: [], who: [], S: [], black: !!u.stcMoon, out: !!u.stcOut }, typeof st === 'function' ? st(F, a) : st) }; if (id === 'reload' && u.stcOut) a.move = Object.assign({}, a.move, { end: STC_RE.back }); }, lead: [], blows: [], tail: [], end });
const stcM = (name, plan, o) => Object.assign({ name, who: 'arSixshot', ranged: true, delay: 0.9, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.4 }, o);
// RELOAD. six empties out, and then he starts to put them in one by one (he's still at it when it's your turn). After his big move he throws the coins back up first
const STC_RE = { out: 0.75, end: 2.4, scoop: 1.5, up: 2.5, moon: 3.5, back: 5.0 };
// ---------------------------------------------------------------- a bullet that's been blocked: back round the same stars, and into him
const stcBackT = n => 0.12 + 0.09 * n;
function stcHome(F, u, a, b) {
  const M = a.sf && a.sf.st, h = b.tgt || a.target, s = M && b.def.stB != null ? M.S[b.def.stB] : null, n = s ? s.path.length : b.def.stU != null ? 3 : 0; if (!n || !h) return; const d = stcBackT(n); b.stcBk = d; fightEmit(F, 'stcBack', { unit: u, i: s ? b.def.stB : null, k: b.def.stU, n, at: b.L, d, from: h });
  se5Due(F, F.t + d, () => { if (u.down || F.over) return; const dmg = Math.max(1, Math.round(fightDamage(h, u, { str: 0.62, wt: 6 }, { kind: 'attack' }, 1, F.K))), hp0 = u.hp; fightHurt(F, u, dmg); F.stats.dealt += Math.max(0, hp0 - u.hp); fightEmit(F, 'stcHit', { unit: u, dmg, from: h }); arFell(F, u); });
}
// what he can do with the rounds he has. The saber's for when there's nothing else, or once in a while
function stcNext(F, u) {
  const m = u.mem, r = u.stcR ?? 6, h = !!u.arHalf; if (!h && !m.stMet) { m.stMet = true; return sfkSay(u, 'stcFirst'); } if (u.stcOut || r <= 0) return sfkSay(u, 'stcReload');
  if (h && !m.stNew) { m.stNew = true; return sfkSay(u, 'stcRound'); } const can = (id, w) => [id, r >= STC_USE[id] ? w : 0], L = [can('stcOne', 3.2), can('stcTwo', 3.2), can('stcWalk', 2.8), can('stcStars', 2.6), can('stcShave', 1.9), can('stcRound', h ? 3 : 0)]; return sfkPick(F, u, L);
}
{
  const load = () => {
    Object.assign(MOVES, {
      stcFirst: stcBare('Warning Shot', STC_ONE.end, 'first', () => ({ S: [{ at: STC_ONE.fire, path: STC_ONE.path.slice(), T: STC_ONE.fire + STC_HOP * 5, who: null, lane: 0, post: STC_ONE.post }] })), stcMoon: stcBare('HEADS OR TAILS', STC_HALF.end, 'moon'), stcReload: stcBare('Reload', STC_RE.end, 'reload'),
      stcOne: stcM('One Shot', stcOnePlan), stcTwo: stcM('Two at Once', stcTwoPlan, RFE_ROW), stcWalk: stcM('Walk the Fence', stcWalkPlan, Object.assign({}, RFE_ROW, { end: 1.9 })), stcShave: stcM('Close Shave', stcShavePlan, { end: 1.7 }), stcStars: stcM('Shooting Stars', stcStarsPlan, RFE_ROW), stcRound: stcM('All the Way Round', stcRoundPlan),
      stcUlt: stcM('EVERY LAST ONE', stcUltPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: STC_ULT.end })),
    });
    arEnemy('arSixshot', {
      name: 'Six-Shot, Under the Stars', hp: 60000, str: 95, spd: 38, def: 20, res: 18, stagger: 92, weak: ['frost'], resist: [], row: true, x: STC_X, y: STC_Y - FIGHT_Y, half: 'stcMoon', big: 'stcUlt', late: ['stcRound', 'stcUlt'],
      moves: ['stcOne', 'stcTwo', 'stcWalk', 'stcShave', 'stcStars', 'stcRound', 'stcUlt'], drill: ['stcOne', 'stcTwo', 'stcWalk', 'stcShave', 'stcStars', 'stcRound', 'stcUlt'],
      say: 'Count the stars. The bullet goes from one to the next, and one ping after the last one it gets to you. Block it clean and it goes back the same way.',
      ai: stcNext, set: (F, u, id) => { u.mem.stMet = true; if (id !== 'stcReload') u.stcR = 6; }, setHalf: (F, u) => { if (u.stcMoon == null) u.stcMoon = 1; },
      hit: (F, u, a, b) => { if (arBlock(b)) stcHome(F, u, a, b); },
      end: (F, u, a) => {
        const id = a.id; if (!/^stc/.test(id)) return; if (id === 'stcReload') { u.stcR = 6; u.stcOut = false; } if (id === 'stcUlt') u.stcOut = true; if (u.arHalf && !u.stcOut) { u.stcMoon = id === 'stcMoon' ? 1 : u.stcMoon ? 0 : 1; if (id !== 'stcMoon') fightEmit(F, 'stcTurn', { unit: u, black: u.stcMoon }); }
        if (id === 'stcReload') arOpen(F, u, 'empty');
      },
      stat: (F, u, add) => { add('stcR', u.stcR ?? 6); if (u.arHalf && !u.stcOut) add(u.stcMoon ? 'stcBlack' : 'stcSilver'); },
      auto: (F, u, id, m, t) => { const c = (m && m.cost) || 0; return !t.arOpen && (t.stcR ?? 6) <= 0 ? -1.6 * c : 0; },
    }); KITS.arSixshot.arCard = 'low';
    arFights('arSixshot', 'arstars');
    sfkGloss([{ id: 'stcR', name: 'Rounds', icon: 'stcR', short: 'Rounds left in his pistol. At 0 he has to reload, and that leaves him Open.', full: 'How many rounds are left in his pistol. When there are none, his next turn is a Reload, and he is Open until the turn after that.' },
      { id: 'stcSilver', name: 'Silver Side', icon: 'stcSilver', short: 'The stars wink in the order the bullet goes round them.', full: 'The moon has its silver side up. The stars wink in the order the bullet goes round them. It turns over after each of his turns.' },
      { id: 'stcBlack', name: 'Black Side', icon: 'stcBlack', short: 'The stars all wink at once. Count the pings.', full: 'The moon has its black side up. The stars all wink at the same time, so you only know how many there are. It turns over after each of his turns.' }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
