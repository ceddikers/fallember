'use strict';
// THE INK MASTER, in the Arena (docs/plan/88-arena-salt-glass-last.md 6.1, The Last, round 1): moves, rule and mind (data and engine only). The place, the brush and the animals: js/fields-arena-paper.js. Her: ar-ink.js, paint in the air: ar-ink-fx.js, the page and the roll: ar-ink-up.js and ar-ink-big.js, tells and sounds: ar-ink-hooks.js.
// Names start with ikp. Her everyday fight (js/foes/inkmaster*.js) isn't touched by any of this.
//
// A landscape on white paper as wide as the sky. Everything in it is an animal that hasn't got up yet: the mountains are a tiger, the river's a carp, the mist's a crane, the road's a snake, and the sun's one drop of red.
//
// THE RULE: WHAT'S HALF FINISHED IN THE PICTURE IS WHAT GETS UP ON HER NEXT TURN.
//  - while it's wet it's a unit of its own you can aim at (arInkWet), with about two good hits of health. Water does three times as much to it. Spoil it and it runs down the paper and never gets up;
//  - after a spoiled one she paints the next one thick: that one can't be spoiled, so it isn't there to aim at;
//  - one that gets up and is blocked clean the whole way runs back onto the paper, right over her: open;
//  - her own stroke comes on top, from the moment its last hit lands. With nothing to get up, that's all she has;
//  - her second half: black paper, and two at once. The white one gets up first and it's the only one that can be spoiled, the red one's always thick, hits harder and gets up as the white one's last hit lands. She's too busy to touch you herself.
//
//   ikpFirst  First Stroke      a crane flies off over your heads, at nobody
//   ikpTiger  The Mountains     a paw, the other paw, all of it          ikpCarp  The River    up through the paper under each of you
//   ikpCrane  The Mist          one dive                                 ikpSnake The Road     it strikes twice, and then all of it goes through
//   ikpSun    The Sun           one drop of red, three times             ikpBroad, ikpSplash, ikpDry   her own stroke, by itself (after a spoiled one)
//   ikpTurn   BLACK PAPER       the half                                 ikpWtiger_carp and so on: a white one and then a red one, ikpRtiger and so on: only the red one
//   ikpRoll   ROLLED UP         her big move
//
// a.sf.st says what the pictures need: { id, C: [{ k, red, thick, base, T, who }] the animals, S: { k, full, base, T, who } her stroke, last: the last hit, next: what she paints after it }. Its clock is the attack's own (arS)
const IKP_KEYS = ['tiger', 'carp', 'crane', 'snake', 'sun'], IKP_X = 476;
// each rhythm, seconds from when it gets up. The waits change. What comes right before a hit always takes as long as it did
const IKP_BT = {
  tiger: [[1.6, 2.3, 3.0], [1.6, 2.3, 3.35], [1.6, 2.65, 3.35]], carp: [[1.4, 1.9, 2.4], [1.4, 2.25, 2.75], [1.75, 2.25, 2.75]], crane: [[2.2], [2.6]],
  snake: [[1.3, 1.8, 2.5], [1.3, 1.8, 2.9], [1.3, 2.15, 2.85]], sun: [[1.5, 2.1, 2.8], [1.5, 2.45, 3.15], [1.85, 2.45, 3.15]],
  broad: [[1.5], [1.95]], splash: [[1.2, 1.7, 2.4], [1.2, 2.05, 2.55], [1.2, 1.7, 2.75]], dry: [[1.1, 1.7], [1.1, 2.05]],
};
// how hard: white, and the red one (it hits harder). wt: how heavy it looks and sounds
const IKP_HIT = {
  tiger: [[10, 0.85], [10, 0.85], [15, 0.96]], carp: [[10, 0.9], [10, 0.9], [10, 0.9]], crane: [[16, 1.24]], snake: [[9, 0.85], [9, 0.85], [14, 0.95]], sun: [[11, 0.88], [11, 0.88], [11, 0.88]],
  broad: [[15, 1.26]], splash: [[8, 0.82], [8, 0.82], [8, 0.82]], dry: [[9, 1.02], [9, 1.02]],
}, IKP_RED = 1.07;
// ROLLED UP. sign: she signs it · walk, grab, lift: over to the edge, under it, up · roll: it starts to come · T: what jumps out in front of it · strip: there's only this much left · shut: it closes over you · dark, string, seal, tip, cut, light: inside · flat: shaken out again
const IKP_ULT = { sign: 0.5, walk: 1.75, grab: 2.75, lift: 3.15, roll: 4.55, T: [5.8, 6.4, 7.0, 7.5, 8.3, 8.8, 9.5], K: ['crane', 'snake', 'snake', 'carp', 'tiger', 'tiger', 'tiger'], strip: 10.5, shut: 12.0, string: [12.75, 13.05, 13.35], seal: 13.85, tip: 14.5, cut: 14.8, light: 15.2, flat: 15.75, end: 5.2 };
// where you can get at each of them while it's wet: where you'd stand (x, y), and how high up the hits land
const IKP_AT = { tiger: [338, 214, 46], carp: [362, 276, 10], crane: [262, 212, 42], snake: [528, 272, 14], sun: [198, 206, 40] }, IKP_NAME = { tiger: 'Unfinished Tiger', carp: 'Unfinished Carp', crane: 'Unfinished Crane', snake: 'Unfinished Snake', sun: 'Unfinished Sun' };
// how long after the last hit: she's home, she starts to paint, it's painted · and with one blocked clean the whole way: when it runs over her, and how much longer her turn is for it
const IKP_AFTER = { home: 0.3, back: 0.78, paint: 0.8, done: 2.2, end: 2.45 }, IKP_BACK = { from: 0.42, T: 1.05, more: 1.25 };
const ikpIs = u => !!u && u.kind === 'arInk', ikpHer = F => (F ? F.units.find(ikpIs) : null), ikpWet = F => (F ? F.units.find(u => u.kind === 'arInkWet') : null), ikpCap = k => k[0].toUpperCase() + k.slice(1);
// ---------------------------------------------------------------- what's on the paper
// u.ikpP { w: the black (or white) one, thick, r: the red one, spoiled, t0: when } what gets up next · u.ikpN what she's painting on this turn
function ikpChoose(F, u) {
  const o = u.ikpP || {}, m = u.mem, ago = m.ikAgo || (m.ikAgo = {}), pick = not => { const L = IKP_KEYS.filter(k => !not.includes(k)), w = L.map(k => 0.35 + Math.min(4, (m.ikN || 0) - (ago[k] ?? -4))); let r = F.rng() * w.reduce((p, q) => p + q, 0); for (let i = 0; i < L.length; i++) { r -= w[i]; if (r <= 0) return L[i]; } return L[L.length - 1]; };
  m.ikN = (m.ikN || 0) + 1; const w = pick([o.w, o.r]); ago[w] = m.ikN; const r = u.arHalf ? pick([w, o.r, o.w]) : null; if (r) ago[r] = m.ikN; return { w, r, thick: !!u.ikpThick, spoiled: false, t0: F.now };
}
// it's there to be aimed at, or it isn't
function ikpLay(F, u) { const w = ikpWet(F), P = u.ikpP; if (!w) return; const on = !!P && !!P.w && !P.thick && !P.spoiled && !u.down; w.down = !on; if (!on) return; w.hp = w.hpMax; w.ikK = P.w; [w.x, w.y] = IKP_AT[P.w]; w.pickY = IKP_AT[P.w][2]; w.name = KITS.arInkWet.name = IKP_NAME[P.w]; }
const ikpBeat = (F, u, k) => { const L = IKP_BT[k], S = u.mem.ikBt || (u.mem.ikBt = {}), n = L.length, w = S[k]; let i = F.jgBeat != null ? F.jgBeat % n : Math.floor(F.rng() * (w == null ? n : n - 1)); if (F.jgBeat == null && w != null && i >= w) i++; S[k] = i; return L[i]; };
// ---------------------------------------------------------------- the moves
// (she starts gently: her first four animals hit a little less hard, and the first one of all comes without her own stroke after it. n: how many she's painted so far, nothing in practice)
const ikpEase = u => [1, 0.86, 0.9, 0.94, 0.97][u.mem.ikN || 0] || 1;
// one animal: from base on. who: the one it's for, for the two that only go for one
function ikpBeast(F, a, k, base, red, thick, who) {
  const T = ikpBeat(F, a.actor, k).map(t => base + t), W = who && (k === 'crane' || k === 'snake') ? T.map(() => who) : k === 'crane' || k === 'snake' ? T.map(() => sfkOne(a)) : k === 'carp' ? (L => T.map((t, i) => L[i % L.length]))(arFrom(F, true)) : jgWho(F, a, T.length);
  const L = T.map((t, i) => { const [wt, str] = IKP_HIT[k][i]; return sfkB(a, t, W[i], { wt, str: str * (red ? IKP_RED : 1) * ikpEase(a.actor), ranged: true, big: k === 'crane' || i === T.length - 1, el: k === 'sun' ? 'fire' : undefined, ikC: k, ikI: i, ikR: !!red }); });
  return { k, red: !!red, thick: !!(thick || red), base, T, who: W, L };
}
// her own: k, from base on. broad: full if it's the slow one
// (somebody else than `not` if there is somebody: nobody gets two of the heavy ones right after each other)
const ikpElse = (F, a, not) => { const L = jgWho(F, a, 3), n = F.living('hero').filter(h => h !== not); return not && n.length ? L.find(h => h !== not) || n[Math.floor(F.rng() * n.length)] : L[1]; };
function ikpStroke(F, a, k, base, not) {
  const b = ikpBeat(F, a.actor, k), T = b.map(t => base + t), g = k === 'splash' ? jgWho(F, a, T.length) : base > 0 ? T.map(() => ikpElse(F, a, not)) : T.map(() => sfkOne(a)), W = k === 'splash' ? g : T.map(() => g[0]);
  return { k, full: k === 'broad' && b[0] > 1.7, base, T, who: W, L: T.map((t, i) => { const [wt, str] = IKP_HIT[k][i]; return sfkB(a, t, W[i], { wt, str: str * (k === 'broad' && b[0] > 1.7 ? 1.03 : 1) * ikpEase(a.actor), ranged: true, big: k === 'broad', ikS: k, ikI: i }); }) };
}
function ikpSet(F, a, id, C, S, o) {
  const u = a.actor, L = C.flatMap(c => c.L).concat(S ? S.L : []), T = L.map(b => b.L - a.t0), last = Math.max(0, ...T);
  sfkSet(F, a, [[0.4, 'idle', 0.3]], L, Object.assign({ P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, st: Object.assign({ id, C, S: S || null, last, next: u.ikpN || null, was: u.ikpP || null, half: !!u.arHalf }, o) }));
}
// the stroke she has ready: never the one she had last time
const ikpHand = (F, u) => { const m = u.mem, L = ['broad', 'splash', 'dry'].filter(k => k !== m.ikHand); return (m.ikHand = F.ikpHand || L[Math.floor(F.rng() * L.length)]); };
const ikpBlack = k => (F, a) => { const u = a.actor, P = u.ikpP, c = ikpBeast(F, a, k, 0, false, P && P.w === k && P.thick); ikpSet(F, a, 'beast', [c], u.mem.ikN === 1 ? null : ikpStroke(F, a, ikpHand(F, u), c.T[c.T.length - 1], c.k === 'crane' || c.k === 'snake' ? c.who[0] : null)); };
const ikpAlone = k => (F, a) => { a.actor.mem.ikHand = k; ikpSet(F, a, 'stroke', [], ikpStroke(F, a, k, 0)); };
const ikpTwo = (k, r) => (F, a) => { const P = a.actor.ikpP, c = ikpBeast(F, a, k, 0, false, P && P.w === k && P.thick), w = ikpElse(F, a, k === 'crane' || k === 'snake' ? c.who[0] : null); ikpSet(F, a, 'two', [c, ikpBeast(F, a, r, c.T[c.T.length - 1], true, true, w)]); };
const ikpRedOne = r => (F, a) => ikpSet(F, a, 'two', [ikpBeast(F, a, r, 0, true, true)]);
function ikpRollPlan(F, a) {
  const U = IKP_ULT, W = jgWho(F, a, U.T.length), n = {}, C = []; U.K.forEach((k, i) => { const T = U.T[i]; if (k === 'snake' && n.snake) W[i] = W[i - 1]; n[k] = (n[k] || 0) + 1; let c = C.find(q => q.k === k); if (!c) C.push(c = { k, red: C.length % 2 === 1, thick: true, base: 0, T: [], who: [], L: [] }); const b = sfkB(a, T, W[i], { wt: 10, str: 0.83, ranged: true, ikC: k, ikI: c.T.length, ikR: c.red, ikU: true }); c.T.push(T); c.who.push(W[i]); c.L.push(b); });
  ikpSet(F, a, 'roll', C, null, { Z: U.shut }); const L = C.flatMap(c => c.L).concat(rfeAll(F, a, U.shut, { wt: 18, str: 1.37, ikZ: true })); jgSet(F, a, L); a.sf.st.last = U.shut; for (const c of C) c.base = c.T[0] - IKP_LEAD[c.k];
}
const ikpBare = (name, end, id) => ({ name, who: 'arInk', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, st: { id, C: [], S: null, last: 0, next: u.ikpN || null, was: u.ikpP || null, half: !!u.arHalf } }; }, lead: [], blows: [], tail: [], end });
const ikpM = (name, plan, o) => Object.assign({ name, who: 'arInk', ranged: true, delay: 0.9, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: IKP_AFTER.end }, o);
const IKP_LEAD = { crane: 2.2, snake: 1.3, carp: 1.4, tiger: 1.6 };          // (in the big move: how long before its first hit each of them gets up)
const IKP_FIRST = { up: 0.7, out: 2.6, paint: 2.3, done: 3.9, end: 4.2 }, IKP_HALF = { lift: 0.9, over: 2.5, down: 3.0, paint: 3.35, done: 5.0, end: 5.3 };
const IKP_WORD = { tiger: 'The Mountains', carp: 'The River', crane: 'The Mist', snake: 'The Road', sun: 'The Sun' }, IKP_PAIR = (w, r) => 'ikpW' + w + '_' + r, IKP_LONE = r => 'ikpR' + r;
// ---------------------------------------------------------------- her mind
function ikpMind(F, u) {
  const m = u.mem, P = u.ikpP; if (!m.ikMet) { m.ikMet = true; return sfkSay(u, 'ikpFirst'); }
  if (u.arHalf && P && P.r) return sfkSay(u, P.spoiled || !P.w ? IKP_LONE(P.r) : IKP_PAIR(P.w, P.r));
  if (P && P.w && !P.spoiled) return sfkSay(u, 'ikp' + ikpCap(P.w)); return sfkSay(u, 'ikp' + ikpCap(ikpHand(F, u)));
}
// which picture an attack is, by its id (practice, and the checking tools, which start one without anything having been painted)
const ikpOf = id => { let q = /^ikpW([a-z]+)_([a-z]+)$/.exec(id); if (q) return { w: q[1], r: q[2] }; q = /^ikpR([a-z]+)$/.exec(id); if (q && IKP_KEYS.includes(q[1])) return { w: null, r: q[1] }; const k = id.slice(3).toLowerCase(); return IKP_KEYS.includes(k) ? { w: k, r: null } : null; };
{
  const load = () => {
    const D = { first: ikpBare('First Stroke', IKP_FIRST.end, 'first'), turn: ikpBare('BLACK PAPER', IKP_HALF.end, 'turn') }; MOVES.ikpFirst = D.first; MOVES.ikpTurn = D.turn;
    for (const k of IKP_KEYS) { MOVES['ikp' + ikpCap(k)] = ikpM(IKP_WORD[k], ikpBlack(k), RFE_ROW); MOVES[IKP_LONE(k)] = ikpM('Red ' + ikpCap(k), ikpRedOne(k), RFE_ROW); for (const r of IKP_KEYS) if (r !== k) MOVES[IKP_PAIR(k, r)] = ikpM('White ' + ikpCap(k) + ', Red ' + ikpCap(r), ikpTwo(k, r), Object.assign({ delay: 1 }, RFE_ROW)); }
    Object.assign(MOVES, { ikpBroad: ikpM('Broad Stroke', ikpAlone('broad')), ikpSplash: ikpM('Splash', ikpAlone('splash'), RFE_ROW), ikpDry: ikpM('Dry Brush', ikpAlone('dry')), ikpRoll: ikpM('ROLLED UP', ikpRollPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: IKP_ULT.end })) });
    const one = IKP_KEYS.map(k => 'ikp' + ikpCap(k)), own = ['ikpBroad', 'ikpSplash', 'ikpDry'], red = IKP_KEYS.map(IKP_LONE), two = [['tiger', 'carp'], ['carp', 'crane'], ['crane', 'snake'], ['snake', 'sun'], ['sun', 'tiger']].map(q => IKP_PAIR(q[0], q[1])), late = Object.keys(MOVES).filter(id => /^ikp[WR][a-z]+(_[a-z]+)?$/.test(id) && ikpOf(id)).concat('ikpRoll');
    arEnemy('arInk', {
      name: 'The Ink Master', hp: 82000, str: 138, spd: 40, def: 28, res: 28, stagger: 92, weak: ['water'], resist: ['wind'], x: IKP_X, half: 'ikpTurn', big: 'ikpRoll', late, moves: one.concat(own, two, red, 'ikpRoll'), drill: one.concat(own, two, 'ikpRoll'),
      say: "The unfinished painting behind her attacks on her next turn. Destroy it while it is wet, or block its whole attack clean to make her Open.",
      stat: (F, u, add) => { const P = u.ikpP; if (!P) return; if (P.w && !P.spoiled) add(P.thick ? 'ikThick' : 'ikWet'); if (P.r) add('ikRed'); },
      ai: ikpMind, set: (F, u, id) => { u.mem.ikMet = true; const q = ikpOf(id); u.ikpP = q ? Object.assign({ thick: false, spoiled: false, t0: F.now }, q) : null; },
      start: (F, u, a) => { if (a.id === 'ikpTurn') arSecond(F, u); const w = ikpWet(F); if (w) w.down = true; if (!u.ikpN && a.id !== 'ikpRoll') u.ikpN = ikpChoose(F, u); if (a.id === 'ikpRoll') { u.ikpP = null; u.ikpN = ikpChoose(F, u); } u.ikpThick = false; const S = a.sf && a.sf.st; if (S) { S.next = u.ikpN; } },
      hit: (F, u, a, b) => {
        const S = a.sf && a.sf.st; if (!S) return;
        // (nobody left standing before it closes: it stops where it is, and it's over)
        if (S.id === 'roll') { if (!b.def.ikZ && !F.living('hero').length) se5Due(F, F.t + 0.05, () => { if (F.act === a && a.endT != null) a.endT = Math.min(a.endT, F.t + 1.5); }); return; }
        const c = S.C.find(q => q.L.includes(b)); if (c && c.L.every(q => q.grade) && c.L.every(arBlock)) { c.back = true; fightEmit(F, 'ikpClean', { unit: u, k: c.k }); }
        if (a.done && !S.end) { S.end = true; if (S.C.some(q => q.back)) { S.run = true; a.endT += IKP_BACK.more; const T = a.lastL + (a.tailLate || 0) + IKP_BACK.T + 0.24; se5Due(F, T, () => { if (!u.down && !F.over) arOpen(F, u, 'back'); }); } }
      },
      end: (F, u, a) => { u.ikpP = u.ikpN; u.ikpN = null; if (u.ikpP) { u.ikpP.t0 = F.now; ikpLay(F, u); fightEmit(F, 'ikpLaid', { unit: u, P: u.ikpP }); } },
    });
    KITS.arInk.arCard = 'low';
    if (typeof sfkGloss === 'function') sfkGloss([{ id: 'ikWet', name: 'Wet Paint', icon: 'ikWet', short: 'Her new painting. It attacks on her next turn.', full: "Her new painting. It attacks on her next turn unless it is destroyed first. It can be targeted like an enemy, and water does three times as much damage to it." },
      { id: 'ikThick', name: 'Thick Paint', icon: 'ikThick', short: "Attacks on her next turn and cannot be destroyed.", full: "It attacks on her next turn and cannot be destroyed. Blocking its whole attack clean makes it run back over her, and she is Open." },
      { id: 'ikRed', name: 'Red Paint', icon: 'ikRed', short: "Attacks after the white painting. Cannot be destroyed.", full: "It attacks after the white painting's last hit. It hits harder and cannot be destroyed." }]);
    KITS.arInkWet = { name: IKP_NAME.tiger, art: 'arInkWet', thing: true, hp: 6000, stats: Object.assign({}, KITS.arInk.stats, { def: 28, res: 28 }), stagger: 0, passive: true, noScale: true, weak: ['water'], resist: [], immune: Object.keys(FX).concat(['slow', 'bleed', 'exposed']), pulNo: true, trNo: true, hvNo: true, moves: [], ai: () => null };
    const mf0 = makeFight; makeFight = function (def, o) {
      let d = def; if ((def.enemies || []).some(e => e.kind === 'arInk') && !def.enemies.some(e => e.kind === 'arInkWet')) d = Object.assign({}, def, { enemies: def.enemies.concat({ kind: 'arInkWet', x: IKP_AT.tiger[0], y: IKP_AT.tiger[1] }) });
      const F = mf0.call(this, d, o), u = ikpHer(F), w = ikpWet(F); if (!u || !w) return F; w.passive = w.off = w.down = true; w.next = 1e9; w.stag = 0; w.stagMax = 1e9; w.hpMax = w.hp = ikpHealth(F); F.ikpHand = def.ikpHand; const P0 = def.ikpP; if (P0) { u.mem.ikMet = true; u.ikpP = Object.assign({ thick: false, spoiled: false, r: null, t0: 0 }, P0); if (P0.r) arSecond(F, u, true); ikpLay(F, u); }
      const ch0 = F.choose; F.choose = c => { const t = c && F.units[c.target]; if (t && t.kind === 'arInkWet') { const q = F.turn, m = MOVES[c.cmd === 'attack' ? kitBasic(q) : c.cmd === 'ult' ? KITS[q.kind].ult : c.move]; if (!ikpCan(F, m)) return false; } return ch0(c); };
      return F;
    };
    // what's done to wet paint stays with it. It only stops being there once the attack that spoiled it is over
    const fh0 = fightHurt; fightHurt = function (F, u, dmg) {
      if (u.kind !== 'arInkWet') { const r = fh0.apply(this, arguments); if (ikpIs(u) && u.down) { const w = ikpWet(F); if (w) w.down = true; } return r; }
      const h = ikpHer(F); if (!(dmg > 0) || u.hp <= 0 || !h) return; u.hp = Math.max(0, u.hp - dmg); fightEmit(F, 'ikpWetHit', { unit: h, dmg, left: u.hp / u.hpMax }); if (u.hp > 0 || !h.ikpP) return; h.ikpP.spoiled = true; h.ikpThick = true; fightEmit(F, 'ikpSpoil', { unit: h, k: h.ikpP.w });
    };
    const fe0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = fe0.apply(this, arguments), w = ikpWet(F); if (w && !w.down && w.hp <= 0) { w.down = true; if (typeof Menu !== 'undefined' && ikpHer(F)) Menu.lastTarget = ikpHer(F).id; } void a; return r; };
    SFK_DMG.push((F, u) => { if (u.kind !== 'arInkWet') return 1; const a = F.act; return a && a.move.el === 'water' ? 2 : 1; });          // (three times as much with the weakness on top)
    if (typeof autoOptions === 'function') { const ao0 = autoOptions; autoOptions = function (F) { return ikpThink(F, ao0.apply(this, arguments)); }; }
    if (typeof dropsFor === 'function') { const df0 = dropsFor; dropsFor = function (r, units, ...rest) { return df0(r, units.filter(u => u.kind !== 'arInkWet'), ...rest); }; }
    if (typeof Menu !== 'undefined') { const fo0 = Menu.foes; Menu.foes = function () { const L = fo0.apply(this, arguments), F = App.F, w = F && ikpWet(F); if (!w || w.down || w.hp <= 0 || this.mode !== 'target' || !this.pick || !this.pick.move || !ikpCan(F, this.pick.move)) return L; return L.concat(w).sort((p, q) => p.x - q.x || p.y - q.y); }; }
    arFights('arInk', 'arpaper');
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
// can this be aimed at the picture: anything that's for one enemy
const ikpCan = (F, m) => { const w = ikpWet(F); return !!w && !w.down && w.hp > 0 && !!m && !m.ally && !m.all && !m.hops && !m.party && !m.pair && !(m.blows || []).some(b => b.all) && m.spread !== 'row'; };
// about two good hits from anybody: twice what an ordinary good hit of the ones who are here does to it
function ikpHealth(F) { const w = ikpWet(F), L = F.units.filter(h => h.side === 'hero').map(h => { const s = h.st || {}; return Math.max(s.str || 0, s.mag || 0); }).sort((p, q) => q - p).slice(0, 3); if (!w || !L.length) return 6000; const A = L.reduce((p, q) => p + q, 0) / L.length; return Math.max(400, Math.round(A * IKP_WET / 10) * 10); }
const IKP_WET = 17;
// ---------------------------------------------------------------- auto-battle: spoil it when that can be done before her next turn, and otherwise go for her
function ikpThink(F, L) {
  const h = ikpHer(F), w = ikpWet(F), q = F.turn; if (!h || !w || w.down || w.hp <= 0 || !q || !L.length) return L; const T = F.forecast(9), i = T.findIndex((u, n) => n > 0 && u === h), P = (i < 0 ? T : T.slice(0, i)).filter(u => u.side === 'hero');
  const best = u => { let b = 0; const K = KITS[u.kind], ids = [kitBasic(u)].concat((K.skills || []).filter(id => MOVES[id] && u.focus >= F.costOf(MOVES[id], u))); for (const id of ids) { const m = MOVES[id]; if (ikpCan(F, m)) b = Math.max(b, autoDamage(F, u, m, w).dmg); } return b; };
  let sum = 0; for (const u of P) sum += best(u) * 0.92; const can = sum >= w.hp, add = []; if (!can) return L;
  for (const o of L) { if (o.target !== h.id || !(o.v > 0) || o.cmd === 'ult') continue; const m = MOVES[o.move || kitBasic(q)]; if (!ikpCan(F, m)) continue; const d = autoDamage(F, q, m, w).dmg; if (!(d > 0)) continue; const top = Math.max(...L.map(x => x.v)); add.push(Object.assign({}, o, { target: w.id, v: top * 0.9 + top * 0.6 * Math.min(1, d / w.hp) - ((m.cost || 0) * 0.03) * top })); }
  return add.length ? L.concat(add).sort((p, r) => r.v - p.v) : L;
}
