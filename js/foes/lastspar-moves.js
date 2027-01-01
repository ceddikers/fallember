'use strict';
// THE LAST SPAR (area 6 act 3, docs/plan/81 section 8, 2026-12-28): Ash and his sister on the flat bit, halfway up. Rules and timing only, nothing here draws. Prefix osp, kind lastsis (her own body and her own seven moves, js/foes/sister*.js).
//
// First to three clean cuts. Nobody loses any health in it. There's a ring of little flames in the sand round each of them, and they're all that counts (F.osp.n: h his, s hers):
//   HERS GO OUT   when he hits CLEAN: up to 2 for an attack, up to 2 + what it costs for a skill, 1 for the extra hit, all of them for his ultimate. The last hit of her move blocked CLEAN: 1. All of it CLEAN: 2
//   HIS GO OUT    1 for each hit that gets through, 2 for the biggest
// Somebody's last one goes out: a clean cut for the other. They stop (ospStop), somebody says something, he scratches it in the sand, and both rings light again. One cut a move at the most.
// Her seven moves come in the order she taught them, then round again.
//
// The third cut is always the spinny one:
//   his     her ring's out and he has two. She shows him (ospShow), then he does it back (ospSpin): one press, at the same beat, and nothing on the screen to say when. Miss it and three of hers light again
//   hers    his ring's out and she has two. She does it at him and means it. Block it CLEAN and two of his light again. Anything else and she's won

const OSP_N = { h: 4, s: 11 }, OSP_ORDER = ['sisThree', 'sisElbow', 'sisRoof', 'sisScarf', 'sisCircle', 'sisUp', 'sisLight'], OSP_BEAT = 0.62, OSP_BIG = 11, OSP_BACK = { h: 2, s: 3 };
const ospIs = u => !!u && u.kind === 'lastsis', ospHer = F => F && F.osp && F.osp.her, ospHim = F => F && F.osp && F.osp.him;
// what a move of his is worth, all clean
const ospWorth = a => { const m = a.move, b = kitBasic(a.actor); return m.ult ? 99 : a.id === b ? 2 : 2 + Math.max(1, m.cost || 0); };

Object.assign(MOVES, {
  // they've stopped. She's home, he's gone to the front with his sword to scratch it down (js/foes/lastspar.js)
  ospStop: { name: 'One Each', noName: true, calm: true, bare: true, who: 'sister', ranged: true, noCounter: true, blows: [], delay: 0, lead: [[0.16, 'up', 0.16], [0.4, 'idle', 0.2]], tail: [], end: 3.3 },
  // THE SPINNY ONE, hers. A turn, a turn, and the cut. Where she is: SIS_PATH.spin (js/foes/lastspar-fx.js)
  ospShow: {
    name: 'The Spinny One', who: 'sister', reach: 43, delay: 0, sis: 'spin', ult: true, noCounter: true, plan(F, a) { a.blows.forEach(b => { b.tgt = a.target; }); },
    lead: [[0.2, 'up', 0.2], [0.5, 'n4s', 0.3], [1.7, 'n4s', 0], [2.0, 'n4t', 0.24], [2.36, 'n4g', 0.3], [2.6, 'n4g', 0]],
    blows: [{ at: 2.76 + 2 * OSP_BEAT + 0.2, input: 'guard', wt: 16, str: 1.4, wind: -0.3, sfx: 'rvHeavy', keys: [[-0.2 - 2 * OSP_BEAT, 'ospT', 0.2, 'in'], [-0.44 - OSP_BEAT, 'ospT', 0], [-0.2 - OSP_BEAT, 'ospT2', 0.2, 'in'], [-0.3, 'ospT2', 0], [-0.2, 'n4g', 0.1], [0, 'n4c', 0.2, 'in'], [0.14, 'n4f', 0.14, 'out'], [0.5, 'n4f0', 0]] }],
    tail: [[0.78, 'n4h', 0.24], [1.1, 'n5l', 0.3], [1.24, 'n5m', 0.12], [1.5, 'up', 0.22], [2.5, 'up', 0], [2.8, 'idle', 0.3]], end: 2.9,
  },
});
// his. A miss leaves him sat in the sand. n: how many tries it's had; every one's a bit slower
for (let n = 0; n < 3; n++) {
  const B = OSP_BEAT + 0.05 * n, T = 2.5 + 2 * B;
  MOVES['ospSpin' + (n || '')] = {
    name: 'The Spinny One', noName: true, who: 'hero', ranged: true, noCut: true, noCounter: true, delay: 0, ospMine: true, ospBeat: B, prompt: () => 'Do what she did', lead: [[0.3, 'ready', 0.2]],
    blows: [{ at: T, input: 'press', beat: true, wt: 0, wind: -0.2, keys: [[-2 * B - 0.9, 'brCoil', 0.4], [-2 * B - 0.24, 'brCoil', 0], [-2 * B, 'ospA', 0.24, 'lin'], [-B - 0.24, 'ospA', 0], [-B, 'ospB', 0.24, 'lin'], [-0.2, 'ospB', 0], [0, 'ospS', 0.2, 'in']] }],
    tail: [[0.16, 'ospF', 0.14, 'out'], [0.3, 'ospE', 0.001], [2.6, 'ospE', 0], [3.1, 'ready', 0.4]], end: 3.4,
  };
}

function ospAi(F, u) { const S = F.osp; if (!S) return OSP_ORDER[0]; if (S.only) return S.only; const id = OSP_ORDER[S.i % OSP_ORDER.length]; S.i++; return id; }
KITS.lastsis = { get name() { return typeof nameIn === 'undefined' ? 'Sister' : nameIn('{sister}'); }, art: 'sister', boss: true, hp: 9000, stats: { str: 40, mag: 40, def: 20, res: 20, spd: 32, eva: 0 }, stagger: 0, weak: [], resist: [], immune: ['burn', 'stun', 'sleep', 'frozen', 'confused', 'blind', 'doom', 'slow', 'bleed', 'weak', 'vuln', 'curse', 'silence', 'poison'], hvNo: true, sfkNo: true, pulNo: true, trNo: true, moves: OSP_ORDER.concat('ospStop', 'ospShow'), ai: ospAi };
FIGHTS.lastspar = { name: 'The Last Spar', field: 'flatbit', area: 6, act: 3, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'lastsis', x: 452, y: FIGHT_Y }] };
for (const [k, o] of [['His', { sc: { h: 2, s: 1 }, n: { h: 4, s: 1 } }], ['Hers', { sc: { h: 1, s: 2 }, n: { h: 1, s: 11 } }], ['One', { sc: { h: 0, s: 0 }, n: { h: 4, s: 1 } }], ['Two', { sc: { h: 1, s: 0 }, n: { h: 1, s: 11 } }], ['All', { sc: { h: 2, s: 2 }, n: { h: 2, s: 2 } }]]) FIGHTS['lastspar' + k] = Object.assign({}, FIGHTS.lastspar, { osp: o });          // (test fights: somewhere in the middle of it)

// ---------------------------------------------------------------- the rule, round the engine
// k of somebody's flames go out. o: whose, 'h' or 's'
function ospPut(F, o, k, by) {
  const S = F.osp; if (!S || k <= 0 || S.out || S.n[o] <= 0) return 0; const was = S.n[o], n = Math.min(was, k); S.n[o] = was - n; S.stats[o] += n; fightEmit(F, 'ospPuff', { unit: o === 'h' ? S.him : S.her, o, n, left: S.n[o], by });
  if (S.n[o] === 0) { const w = o === 's' ? 'h' : 's'; S.out = o; if (S.sc[w] >= 2) { S.match = w; fightEmit(F, 'ospMatch', { who: w }); } else { S.sc[w]++; S.last = w; fightEmit(F, 'ospCut', { who: w, n: S.sc[w] }); } } return n;
}
const ospLight = (F, h, s) => { const S = F.osp; if (h != null) S.n.h = h; if (s != null) S.n.s = s; S.out = null; fightEmit(F, 'ospLit', { h, s }); };
function ospWin(F, w) { const S = F.osp, u = S.her; S.win = w; S.sc[w] = 3; void u; if (typeof fightOdWin === 'function') fightOdWin(F); fightEmit(F, 'ospWin', { who: w }); F.over = 'won'; F.phase = 'over'; F.qsAwayEnd = true; F.ospWord = w === 'h' ? 'THREE TO ' + ['NONE', 'ONE', 'TWO'][S.sc.s] : 'SHE WINS'; fightEmit(F, 'over', { result: 'won' }); }          // (over is won either way: nobody's hurt. F.osp.win says whose it was)
{
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments), her = F.units.find(ospIs); if (!her) return F; const him = F.units.find(q => q.side === 'hero' && q.kind === 'hero') || F.units.find(q => q.side === 'hero'), o = def.osp || {};
    F.osp = { her, him, n: Object.assign({}, OSP_N, o.n), max: OSP_N, sc: Object.assign({ h: 0, s: 0 }, o.sc), stats: { h: 0, s: 0 }, i: o.i || 0, only: def.ospOnly || '', out: null, match: null, stop: false, win: null, tries: 0, last: null, marks: [] }; return F;
  };
  const fh0 = fightHurt; fightHurt = function (F, u, d) { return F.osp ? fh0.call(this, F, u, 0) : fh0.apply(this, arguments); };
  const re0 = fightResolve; fightResolve = function (F, a, b) {
    const S = F.osp, hers = S && ospIs(a.actor), r = re0.apply(this, arguments); if (!S || !b || !b.grade || F.over) return r;
    if (hers) {
      const act = b.key !== 'dodge' && !b.evaded, last = b === a.blows[a.blows.length - 1];
      if (a.id === 'ospShow') { S.shown = b.grade; return r; }
      if (b.grade === 'miss' && !b.evaded) ospPut(F, 'h', b.def.wt >= OSP_BIG ? 2 : 1, a);
      else if (last && b.grade === 'clean' && act) ospPut(F, 's', a.blows.every(q => q.grade === 'clean' && q.key !== 'dodge') ? 2 : 1, a);
    } else if (a.actor.side === 'hero' && !a.move.ospMine && a.target && a.target.side === 'enemy') {
      if (b.fin) { ospPut(F, 's', 1, a); return r; } const P = fightPresses(a), i = P.indexOf(b), W = Math.min(ospWorth(a), S.max.s), n = P.length; if (!n) { if (b === a.blows[a.blows.length - 1]) ospPut(F, 's', Math.min(W, 2), a); return r; }
      if (i >= 0 && b.grade === 'clean') ospPut(F, 's', Math.round(W * (i + 1) / n) - Math.round(W * i / n), a);
    }
    return r;
  };
  // what comes next: somebody's cut, the spinny one, or the end
  const go = (F, q, id, t) => { const nx = q.next; F.turn = q; fightStart(F, q, id, t); const a = F.act; a.free = a.hasted = true; a.ospNx = nx; return true; };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const S = F.osp, a = F.act; ea0.apply(this, arguments); if (!S || !a || F.over || S.win) return; if (a.ospNx != null) a.actor.next = Math.max(a.ospNx, F.now);
    if (a.id === 'ospStop') ospLight(F, S.max.h, S.max.s);
    else if (a.id === 'ospShow') { if (S.match === 'h') S.spin = true; else if (S.shown === 'clean') { S.match = null; ospLight(F, OSP_BACK.h, null); } else ospWin(F, 's'); }
    else if (a.move.ospMine) { S.spin = false; if (a.blows[0].grade && a.blows[0].grade !== 'miss') ospWin(F, 'h'); else { S.tries++; S.match = null; ospLight(F, null, OSP_BACK.s); } }
    else if (S.out) S.stop = true;
  };
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const S = F.osp; if (!S || F.over || S.win) return nt0.apply(this, arguments);
    if (S.spin) return go(F, S.him, 'ospSpin' + (Math.min(2, S.tries) || ''), S.her);
    if (S.stop) { S.stop = false; if (S.match) return go(F, S.her, 'ospShow', S.him); return go(F, S.her, 'ospStop', S.him); }
    return nt0.apply(this, arguments);
  };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'ospRing', name: 'Her Flames', icon: 'ospRing', short: 'CLEAN hits put them out. All out: a clean cut for {hero}.', full: 'Nobody loses HP in this fight. CLEAN hits put out the flames around her: up to 2 for an attack, more for skills that cost more, and every flame for an ultimate. Blocking the last hit of her move CLEAN puts out 1, and blocking the whole move CLEAN puts out 2. When every flame is out, {hero} gets a clean cut. The first to 3 wins. The third cut needs one more hit in time. On a miss, 3 of her flames light again.' },
  { id: 'ospMine', name: 'His Flames', icon: 'ospMine', short: 'Each hit that gets through puts one out. All out: a clean cut for her.', full: 'Nobody loses HP in this fight. Each of her hits that gets past the block puts out one of the flames around {hero}, and the biggest hits put out 2. When every flame is out, she gets a clean cut. The first to 3 wins. Her third cut is one more move. A CLEAN press stops it, and 2 flames light again.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
