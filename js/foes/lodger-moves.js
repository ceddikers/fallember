'use strict';
// THE LODGER (area 5 act 3's optional boss, plan 77 section 6.3): her moves, her set's, the board, her mind (data and engine only). Drawn in lodger.js (her) and lodger2.js (the set), everything round them
// in lodger-fx.js and lodger2-fx.js. Every name starts with ldg. No drawing words in here (the tools load it without a page).
//
// She came to the lighthouse for a weekend, nine years ago. She's the best chess player there is, and she's had to live under the two worst. She has carved herself a set.
//
// THE RULE: IT'S YOUR MOVE. The floor is a board. Each of you has two squares, the front one and the back one (h.ldgC 'f' or 'b'), in your own row (h.ldgR 0 at the back of the
// stage, 1, 2 at the front). F.ldg is the game.
//  - she moves one piece a turn. Where it's going is chalked on the floor as soon as the last one has been (F.ldg.q = { u, id, sq: [[row, 'f' or 'b']...] });
//  - once a turn, whoever's turn it is can step to their other square (ldgStep; the key is in lodger2-fx.js). It's free;
//  - a piece that comes down on empty squares falls over (u.ldgDown), and everything does it double damage till it's up again;
//  - the knight comes down on one of two squares, the castle takes a whole row, so there's no stepping out of its way, and the bishop goes down all the front squares or all the back ones;
//  - a pawn comes one square nearer each time. With nobody on the front square of its row it goes straight through to your side, and it's a queen. And if you step while it's next to
//    you it has you on the way past (In Passing);
//  - take a piece and it costs her LDG_TOLL of her health. She won't get up while she's got more than LDG_LEFT of them left. Nobody can reach her till then.
// At half, or when they've all gone, SHE GETS UP (F.ldgHalf). Then she's the queen, and she moves like all of them.
//
//   the knight   ldgKnight   Knight             up, over and down, two along and one across (1, heavy)
//   the castle   ldgCastle   Castle             a tower with legs, straight down a row (1)
//   the bishop   ldgBishop   Bishop             in and out between you on the slant (2 or 3)
//   the pawns    ldgPawn     Pawn               one step, and a shield in the ribs (1, small)     ldgPass  In Passing (1, quick)     ldgPromo  All the Way (none)
//   the queen    ldgQueen    Queen              everywhere (5)
//   her          ldgTouch    Touch Move         flicks something at somebody, without getting up (1, very quick)
//                ldgGambit   Gambit             she offers you a pawn. Take it and the rest of them come, one after another
//                ldgCastling Castling           she and the castle change places. She's behind it till it moves
//                ldgRise     SHE GETS UP
//   after that   ldgTour     Knight's Tour      all the knight's moves, one after another, on foot (5)
//                ldgFile     Open File          straight down a row, at a run (1, very heavy)
//                ldgSlant    Long Diagonal      the bishop's way, and a turn at the end of it (3)
//                ldgPin      Pinned             a hairpin through your sleeve and into the floor. No stepping till it's out (1)
//                ldgOpen     Discovered Attack  the gown goes across, and the whole set was behind it (4)
//                ldgBlind    Blindfold          she plays the next three without looking, and you don't get any chalk
//                ldgMate     MATE IN TWELVE     (11 and 1) once, at 15%. She tells you every one of them first

const LDG_SQB = { w: 90, near: 344, vy: 112, q: 0.158 }, LDG_RANK = [4, 2, 0], LDG_FILE = { f: 3, b: 2 }, LDG_FAR = 1e7, LDG_LEFT = 2, LDG_TOLL = 0.07, LDG_HALF = 0.5, LDG_LAST = 0.15, LDG_SOFA = [500, 230], LDG_STAND = [6, 2], LDG_SPD = 46, LDG_FELL = 2, LDG_SEE = 1.25, LDG_WALL = [466, 254], LDG_NEED = 8;
// a square of the floor (the same sum as clrXY in js/fields-a5secret.js): files 0 .. 7 across, ranks 0 (nearest you) .. 7
const ldgXY = (f, r) => { const s = 1 / (1 + LDG_SQB.q * (r + 0.5)); return [Math.round(320 + (f - 3.5) * LDG_SQB.w * s), Math.round(LDG_SQB.vy + (LDG_SQB.near - LDG_SQB.vy) * s)]; };
const ldgSq = (row, c) => ldgXY(LDG_FILE[c], LDG_RANK[row]);
const LDG_SET = [['ldgknight', 5, 2], ['ldgcastle', 6, 0], ['ldgbishop', 7, 2], ['ldgpawn', 5, 4], ['ldgpawn', 5, 0]], LDG_KINDS = ['ldgknight', 'ldgcastle', 'ldgbishop', 'ldgpawn'];
const ldgIs = u => !!u && u.kind === 'lodger', ldgPc = u => !!u && LDG_KINDS.includes(u.kind), ldgHer = F => F.units.find(ldgIs), ldgLive = F => F.units.filter(u => ldgPc(u) && !u.down), ldgWhat = u => (u.ldgQ ? 'queen' : u.kind.slice(3));
const ldgHome = u => (u.ldgWall ? LDG_WALL : ldgXY(u.ldgF, u.ldgK));
// who's on these squares, in the order the squares are in
const ldgOn = (F, sq) => sq.map(([r, c]) => F.living('hero').find(h => !h.off && h.ldgR === r && h.ldgC === c)).filter(Boolean);
const ldgMine = (sq, h) => sq.some(([r, c]) => h.ldgR === r && h.ldgC === c);
const ldgSame = (a, b) => a[0] === b[0] && a[1] === b[1];
// what she had in mind for this one, if it's this one she had it in mind for
const ldgMarks = (F, a) => { const q = F.ldg && F.ldg.now; return q && q.id === a.id && q.u === a.actor ? q : { u: a.actor, id: a.id, sq: ldgSqs(F, a.id, a.actor), who: a.want || a.target }; };
const LDG_LT = { wt: 6 }, LDG_MD = { wt: 8 }, LDG_HV = { wt: 13, big: true };
const LDG_BT = {
  ldgKnight: [0, 0.42, 0.8], ldgCastle: [0, 0.36, 0.72], ldgBishop: [[0.56, 0.56], [0.42, 0.86], [0.84, 0.42]], ldgPawn: [0, 0.3, 0.55], ldgPass: [0, 0.26, 0.46], ldgQueen: [[0.5, 0.45, 0.62, 0.45], [0.45, 0.8, 0.36, 0.9], [0.72, 0.38, 0.5, 1.0]],
  ldgTouch: [0, 0.35, 0.62], ldgTour: [[0.45, 0.45, 0.75, 0.52], [0.62, 0.4, 0.4, 1.0], [0.4, 0.84, 0.42, 0.66]], ldgFile: [0, 0.4, 0.8], ldgSlant: [[0.52, 0.6], [0.4, 0.98], [0.84, 0.46]], ldgPin: [0, 0.4, 0.78], ldgOpen: [[0.52, 0.52, 0.6], [0.4, 0.86, 0.48], [0.8, 0.4, 0.8]], ldgMate: [0, 1, 2],
};

// ---------------------------------------------------------------- whose square
// which squares a move would go for. Whoever's in the mist is left out of it while anybody else is standing; somebody shouting for it gets it
function ldgSqs(F, id, u) {
  const H = F.living('hero').filter(h => !h.off), V = H.filter(h => !h.veiled), row = V.length ? V : H, r = F.aimRng || F.rng, one = L => L[Math.floor(r() * L.length)], at = h => [h.ldgR, h.ldgC], rows = [...new Set(H.map(h => h.ldgR))]; if (!row.length) return [];
  const t = typeof upTaunter === 'function' ? upTaunter(F, row) : null, g = t || one(row);
  if (id === 'ldgKnight') { const O = row.filter(h => h !== g), L = [at(g)]; if (O.length) L.push(at(one(O))); return L; }
  if (id === 'ldgCastle' || id === 'ldgFile') return [[g.ldgR, 'f'], [g.ldgR, 'b']];
  if (id === 'ldgBishop' || id === 'ldgSlant') { const n = H.filter(h => h.ldgC === 'f').length * 2 - H.length, c = t ? t.ldgC : n > 0 ? 'f' : n < 0 ? 'b' : r() < 0.5 ? 'f' : 'b'; return [0, 1, 2].filter(i => rows.includes(i)).map(i => [i, c]); }
  if (id === 'ldgPawn') return [[LDG_RANK.indexOf(u.ldgK), 'f']].filter(q => rows.includes(q[0]));
  if (id === 'ldgPin') return [at(g)];
  if (id === 'ldgTour') {          // everywhere there's somebody, but one safe square in every row
    if (rows.length === 1) { const c = g.ldgC; return [[rows[0], c]]; } return rows.map(i => { const h = H.find(q => q.ldgR === i); return [i, r() < 0.72 ? h.ldgC : h.ldgC === 'f' ? 'b' : 'f']; });
  }
  return [];
}

// ---------------------------------------------------------------- the step
const ldgCan = (F, u) => !!(F.ldg && F.ldg.on && u && u.side === 'hero' && !u.down && F.phase === 'menu' && F.turn === u && !F.script && F.ldg.step !== F.stats.turns && u.ldgR != null && !(typeof fxHelpless === 'function' && fxHelpless(u)));
function ldgPut(F, h, c, how) { const from = [h.x, h.y]; h.ldgC = c; [h.x, h.y] = ldgSq(h.ldgR, c); fightEmit(F, 'ldgStep', { unit: h, from, to: [h.x, h.y], how }); }
function ldgStep(F, u) {
  if (!ldgCan(F, u)) return false; const B = F.ldg; B.step = F.stats.turns; F.inputs.push([F.t, 'step']);
  if (u.ldgPin) { u.ldgPin = 0; fightEmit(F, 'ldgUnpin', { unit: u }); return true; }
  ldgPut(F, u, u.ldgC === 'f' ? 'b' : 'f', 'step');
  // there's a pawn next to them, and it was waiting for that
  const p = !F.ldgHalf && ldgLive(F).find(q => q.kind === 'ldgpawn' && !q.ldgQ && !q.ldgBait && !q.ldgDown && q.ldgF === 4 && q.ldgK === LDG_RANK[u.ldgR] && !q.broken && !(typeof fxHelpless === 'function' && fxHelpless(q)));
  if (p && B.q && B.q.u !== p && !B.passed) { B.passed = true; B.held = B.q; B.heldAt = B.q.u.next; B.q = { u: p, id: 'ldgPass', sq: [], who: u }; p.next = F.now + 1e-4; }
  return true;
}

// ---------------------------------------------------------------- her turn: which piece, and where
const ldgOk = u => !u.down && !u.broken && !u.skip && !u.ldgDown && !(typeof fxHelpless === 'function' && fxHelpless(u));
function ldgNext(F, q, wait) { const B = F.ldg; B.q = q; for (const u of F.units) if (ldgIs(u) || ldgPc(u)) u.next = LDG_FAR; const k = q.u.slow > 0 ? (q.u.slow--, typeof TEMPO !== 'undefined' ? TEMPO.slow : 1.5) : 1; q.u.next = F.now + (100 / LDG_SPD) * wait * k; if (q.sq.length) fightEmit(F, 'ldgMark', { unit: q.u, sq: q.sq, id: q.id, blind: B.blind > 0 }); }
function ldgPlanNext(F) {
  const B = F.ldg, L = ldgHer(F), w = B.wait || 1; B.wait = 1; B.passed = false; B.n++;
  for (const u of ldgLive(F).concat(L)) {
    if (u.ldgDown > 0 && --u.ldgDown <= 0) { u.stance = null; const from = [u.x, u.y]; [u.x, u.y] = ldgIs(u) ? ldgXY(...LDG_STAND) : ldgHome(u); fightEmit(F, 'ldgHome', { unit: u, from }); }
    if (u.ldgBait > 0 && --u.ldgBait <= 0) { const from = [u.x, u.y]; u.hp = Math.max(u.hp, u.ldgWas || 1); [u.x, u.y] = ldgHome(u); fightEmit(F, 'ldgHome', { unit: u, from, kept: true }); }
  }
  if (F.ldgHalf) { const id = ldgMind(F, L); return ldgNext(F, { u: L, id, sq: ldgSqs(F, id, L) }, w * (B.n2++ ? 1 : 0.5)); }
  if (B.rush && B.rush.length) { const u = B.rush.shift(); if (ldgOk(u)) { const id = 'ldg' + ldgWhat(u)[0].toUpperCase() + ldgWhat(u).slice(1); return ldgNext(F, { u, id, sq: ldgSqs(F, id, u), rush: true }, 0.02); } return ldgPlanNext(F); }
  const P = ldgLive(F), can = P.filter(u => ldgOk(u) && !u.ldgBait), few = P.length <= LDG_LEFT, big = P.filter(u => u.kind !== 'ldgpawn' && ldgOk(u)), pw = P.filter(u => u.kind === 'ldgpawn' && !u.ldgQ && ldgOk(u)), O = []; if (!L.mem.n) L.mem.n = 0;
  for (const u of can) { const k = ldgWhat(u), W = { knight: 1.25, castle: 0.95, bishop: 1.4, pawn: 0.85, queen: 1.5 }[k]; O.push([u, 'ldg' + k[0].toUpperCase() + k.slice(1), u === B.last ? 0.12 : W * Math.min(2.2, 0.6 + 0.35 * (B.n - (u.ldgAt || -3)))]); }
  if (few) { O.push([L, 'ldgTouch', B.last === L ? 0.3 : 1.5]); const c = P.find(u => u.kind === 'ldgcastle' && ldgOk(u) && !u.ldgWall); if (c && B.last !== L && B.n - (B.wallAt ?? -9) > 4) O.push([L, 'ldgCastling', 1.0]); }
  else if (pw.length && big.length > 1 && B.n > 2 && B.n - (B.gamAt ?? -9) > 6) O.push([L, 'ldgGambit', 1.5]);
  if (!O.length) O.push([L, 'ldgTouch', 1]); let pick = O[0]; if (B.n === 1 && O[0][0].kind === 'ldgknight') pick = O[0]; else { let r = F.rng() * O.reduce((s, q) => s + q[2], 0); for (const q of O) { r -= q[2]; if (r <= 0) { pick = q; break; } } }
  const [u, id] = pick; B.last = u; u.ldgAt = B.n; ldgNext(F, { u, id, sq: ldgSqs(F, id, u) }, w);
}
function ldgMind(F, L) {
  const m = L.mem, B = F.ldg, row = F.living('hero').length > 1; if (!m.ldgB1) { m.ldgB1 = 1; return sfkSay(L, 'ldgTour'); } if (m.ldgB1 === 1) { m.ldgB1 = 2; return sfkSay(L, 'ldgOpen'); }
  return sfkPick(F, L, [['ldgTour', 1.2], ['ldgFile', 1.2], ['ldgSlant', 1.2], ['ldgPin', F.living('hero').some(h => h.ldgPin) ? 0 : 1.1], ['ldgOpen', sfkAgo(L, 'ldgOpen') > 2 ? 1.1 : 0], ['ldgBlind', B.blind <= 0 && sfkAgo(L, 'ldgBlind') > 5 && m.n > 3 ? 1.3 : 0], ['ldgTouch', row ? 0.5 : 0.7]]);
}
// looked at between turns, before anybody's picked
function ldgTick(F) {
  const B = F.ldg, L = B && ldgHer(F); if (!L || !B.on || F.over || F.act || L.down || F.script) return; const P = ldgLive(F), Q = B.q;
  if (!F.ldgHalf) {
    if (L.ldgSofa && P.length <= LDG_LEFT && !P.some(u => u.ldgWall)) { L.ldgSofa = false; L.ldgUp = true; L.stance = 'sit'; fightEmit(F, 'ldgSit', { unit: L }); }
    if (!L.ldgSofa && P.some(u => u.ldgWall)) L.ldgSofa = true;
    if (!P.length || L.hp <= Math.ceil(L.hpMax * LDG_HALF)) { if (!Q || Q.id !== 'ldgRise') ldgNext(F, { u: L, id: 'ldgRise', sq: [] }, 0.1); return; }
  } else if (L.hp <= L.hpMax * LDG_LAST && !L.mem.ldgMated) { if (!Q || Q.id !== 'ldgMate') ldgNext(F, { u: L, id: 'ldgMate', sq: [] }, 0.12); return; }
  if (Q && !Q.done && !Q.u.down) return;
  if (B.held && Q && Q.id === 'ldgPass') { const h = B.held; B.held = null; if (!h.u.down) { ldgNext(F, h, 0); h.u.next = Math.max(F.now + 1e-4, B.heldAt); return; } }
  ldgPlanNext(F);
}
// a piece is off the board
function ldgTaken(F, u, by) {
  const L = ldgHer(F), B = F.ldg; if (!L || L.down || u.ldgTk) return; u.ldgTk = true; const bait = u.ldgBait > 0, n = ldgLive(F).length, half = Math.ceil(L.hpMax * LDG_HALF), was = L.hp; L.hp = n ? Math.max(Math.min(L.hp, half), L.hp - Math.round(L.hpMax * LDG_TOLL)) : Math.min(L.hp, half); u.ldgBait = 0; u.ldgWall = false;
  if (F.stats) F.stats.dealt += was - L.hp; fightEmit(F, 'ldgTake', { unit: u, by: by || null, her: L, dmg: was - L.hp, what: ldgWhat(u), left: n });
  if (bait) { B.rush = ldgLive(F).filter(q => q.kind !== 'ldgpawn' && ldgOk(q)); for (let i = B.rush.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [B.rush[i], B.rush[j]] = [B.rush[j], B.rush[i]]; } if (B.rush.length) { B.q = null; fightEmit(F, 'ldgRush', { unit: L }); } }
}

// ---------------------------------------------------------------- the pieces
// nobody there: no blow, and it's over on its side at x, y till she's had another go
function ldgMiss(F, a, K, o, T, x, y, end) {
  const u = a.actor; a.sf = Object.assign({ whiff: T, home: { at: 99, dur: 1 } }, o); a.sf.K = K; jgLead(a, K); a.blows = []; a.move = Object.assign({}, a.move, { blows: [], tail: [], bare: true, end });
  se5Due(F, a.t0 + T, () => { if (!u.down) { u.ldgDown = LDG_FELL; u.stance = ldgIs(u) ? 'oops2' : 'down'; fightEmit(F, 'ldgWhiff', { unit: u }); } }); se5Due(F, a.t0 + end - 0.05, () => { if (!u.down) { u.x = Math.round(x); u.y = Math.round(y); } });
}
function ldgKnightPlan(F, a) {
  const u = a.actor, q = ldgMarks(F, a), g = ldgOn(F, q.sq)[0], w = jgBeat(F, a, LDG_BT.ldgKnight), go = q.rush ? 0.5 : 0.82, T = go + 0.62 + w, s = g ? [g.x, g.y] : ldgSq(...(q.sq[0] || [1, 'f'])), gy = s[1] - u.y - 3, X = s[0] + 46, up = 104;
  const K = [[go - 0.36, 'rdy', 0.2], [go - 0.06, 'rdy2', 0.26, 'lin'], [go + 0.05, 'go', 0.08, 'in'], [go + 0.3, 'air', 0.16], [T - 0.16, 'air', 0], [T - 0.08, 'wd', 0.08, 'out'], [T, 'hit', 0.07, 'in']], P = [[go - 0.36, u.x, 0], [go - 0.02, u.x + 6, 0], [go + 0.22, lerp(u.x, X + 6, 0.5), 0, 'out', up * 0.9], [go + 0.4, X + 8, 0, null, up], [T - 0.16, X + 6, gy, null, up + 6], [T, X, gy, 'in', 0]];
  if (!g) { P.push([T + 0.12, X + 10, gy, null, 14], [T + 0.32, X + 44, gy, 'out', 0], [T + 1.1, X + 44, gy]); return ldgMiss(F, a, K.concat([[T + 0.12, 'tip', 0.12], [T + 0.32, 'down', 0.2, 'in'], [T + 1.0, 'down', 0]]), { P, fl: [[0, 1]], T, go, sq: q.sq, land: s }, T + 0.3, X + 44, s[1], T + 1.05); }
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ ldgP: 'knight' }, LDG_HV, { str: 1.5, wt: 15 }))], { P, fl: [[0, 1]], T, go, sq: q.sq, land: s, home: { at: 0.62, dur: 0.6, hop: 62, back: true } });
}
function ldgCastlePlan(F, a) {
  const u = a.actor, q = ldgMarks(F, a), row = (q.sq[0] || [1])[0], L = ldgOn(F, q.sq), g = L[0], w = jgBeat(F, a, LDG_BT.ldgCastle), go = (q.rush ? 0.5 : 0.95) + w, s = g ? [g.x, g.y] : ldgSq(row, 'f'), gy = ldgSq(row, 'f')[1] - u.y - 3, from = Math.max(u.x, 500), T = go + (from - s[0] - 37) / 640, K = [[0.24, 'rdy', 0.2], [0.46, 'run', 0.12], [go - 0.4, 'rdy', 0.12], [go - 0.12, 'rdy2', 0.3, 'lin'], [go, 'rdy2', 0], [go + 0.08, 'go', 0.08, 'in'], [T - 0.08, 'go', 0], [T, 'hit', 0.05, 'in']];
  const P = [[0.24, u.x, 0], [Math.max(0.5, go - 0.4), from, gy, 'walk'], [go - 0.02, from + 14, gy, 'out'], [T, s[0] + 37, gy, 'in']];
  if (!g) { P.push([T + 0.3, 40, gy, 'lin'], [T + 0.55, 24, gy, 'out'], [T + 1.0, 300, gy + 4, null, 0, 46], [T + 1.7, 300, gy + 4]); return ldgMiss(F, a, K.concat([[T + 0.3, 'go', 0], [T + 0.5, 'tip', 0.1], [T + 0.95, 'down', 0.3], [T + 1.7, 'down', 0]]), { P, fl: [[0, 1]], T, go, row, sq: q.sq }, T + 0.95, 300, u.y + gy + 4, T + 1.65); }
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ ldgP: 'castle' }, LDG_HV, { str: 1.55, wt: 15 }))], { P, fl: [[0, 1]], T, go, row, sq: q.sq, carry: ldgShove(T, 40), home: { at: 0.66, dur: 0.8, steps: 6 } });
}
// what's in its way goes with it a bit, if they were too slow
const ldgShove = (T, n) => (h, s, z, act) => { const b = act && act.blows[0]; if (!b || !b.grade || b.grade === 'clean' || h.down || z < 0) return { dx: 0, up: 0, dy: 0 }; const k = smooth(clamp(z / 0.16, 0, 1)) * (1 - smooth(clamp((z - 0.42) / 0.36, 0, 1))); return { dx: -n * k, up: 5 * Math.sin(Math.PI * clamp(z / 0.2, 0, 1)), dy: 0, roll: -8 * k }; };
// in on one slant and out on the other. c: which file he's weaving down
function ldgWeave(F, S, u, T, near = 40) { const P = [], H = S.map(([r, c]) => ldgSq(r, c)); H.forEach((q, i) => { const y = q[1] - u.y - 3; P.push([T[i], q[0] + near, y, i ? 'lin' : 'in']); if (i < H.length - 1) { const [x2, y2] = ldgXY(LDG_FILE[S[i][1]] - 1, LDG_RANK[S[i][0]] - 1); P.push([lerp(T[i], T[i + 1], 0.5), x2 + 4, y2 - u.y, 'lin']); } }); return P; }
function ldgBishopPlan(F, a) {
  const u = a.actor, q = ldgMarks(F, a), S = q.sq.slice(), ON = ldgOn(F, S), G = jgBeat(F, a, LDG_BT.ldgBishop), T0 = q.rush ? 0.95 : 1.3, up = F.rng() < 0.5; if (up) S.reverse(); const T = [T0]; for (let i = 1; i < S.length; i++) T.push(T[i - 1] + G[i - 1]);
  const K = [[0.3, 'rdy', 0.24], [0.62, 'rdy2', 0.2, 'out'], [0.8, 'go', 0.14, 'in']], P = [[0.34, u.x, 0], [0.62, u.x + 8, 0], ...ldgWeave(F, S, u, T)], n = S.length, L = [];
  T.forEach((t, i) => { const k = i % 2 ? '2' : ''; K.push([t - 0.1, 'wd' + k, 0.1, 'out'], [t, 'hit' + k, 0.06, 'in'], [t + 0.16, 'go', 0.12]); const h = ldgOn(F, [S[i]])[0]; if (h) L.push(sfkB(a, t, h, Object.assign({ ldgP: 'bishop', ldgI: i }, LDG_MD, { str: 0.92, big: i === n - 1 }))); });
  const e = P[P.length - 1];
  if (!L.length) { const t = T[n - 1]; P.push([t + 0.3, e[1] + 40, e[2] - 14, 'lin'], [t + 0.62, 330, 281 - u.y, 'out'], [t + 1.4, 330, 281 - u.y]); return ldgMiss(F, a, K.concat([[t + 0.3, 'tip', 0.14], [t + 0.6, 'down', 0.2, 'in'], [t + 1.4, 'down', 0]]), { P, fl: [[0, 1]], T, S, sq: q.sq }, t + 0.58, 330, 281, t + 1.35); }
  // only one of you there: he comes back for them
  if (L.length === 1) { const h = ON[0], i = S.findIndex(c => h.ldgR === c[0]), t = Math.max(T[n - 1], T[i] + 0.5) + 0.62; P.push([t - 0.3, h.x - 58, h.y - u.y + 14, 'lin'], [t, h.x - 36, h.y - u.y - 3, 'in']); K.push([t - 0.34, 'turn', 0.12], [t - 0.1, 'wd2', 0.12, 'out'], [t, 'hit2', 0.06, 'in']); L.push(sfkB(a, t, h, Object.assign({ ldgP: 'bishop', ldgI: 3, sfS: 1 }, LDG_HV, { str: 1.0 }))); T.push(t); }
  sfkSet(F, a, K, L, { P, fl: T.length > n ? [[0, 1], [T[n] - 0.32, 0], [T[n] + 0.3, 1]] : [[0, 1]], T, S, sq: q.sq, past: true, home: { at: 0.42, dur: 0.62, steps: 0 } });
}
// one step. Next to somebody, it shoves; with nobody in front of it, it goes through
function ldgPawnPlan(F, a) {
  const u = a.actor, q = ldgMarks(F, a), r = Math.max(0, LDG_RANK.indexOf(u.ldgK)), g = ldgOn(F, [[r, 'f']])[0], w = jgBeat(F, a, LDG_BT.ldgPawn), f = Math.max(4, u.ldgF - 1), [nx, ny] = ldgXY(f, u.ldgK); void q;
  const step = t => se5Due(F, a.t0 + t, () => { if (!u.down) { u.ldgF = f; u.x = nx; u.y = ny; } });
  if (!g) { const T = 0.85; a.sf = { P: [[0.3, u.x, 0], [T, nx, ny - u.y, null, 0, 16], [T + 0.4, nx, ny - u.y]], fl: [[0, 1]], T, home: { at: 99, dur: 1 } }; a.sf.K = [[0.3, 'rdy', 0.2], [0.5, 'go', 0.1], [T, 'hop', 0.1, 'in'], [T + 0.24, 'idle', 0.2]]; jgLead(a, a.sf.K); a.blows = []; a.move = Object.assign({}, a.move, { blows: [], tail: [], bare: true, end: T + 0.45 }); return step(T + 0.42); }
  const T = 0.98 + w, X = g.x + 24, K = [[0.24, 'rdy', 0.18], [T - 0.36, 'rdy2', Math.max(0.2, T - 0.62), 'lin'], [T - 0.28, 'go', 0.07, 'in'], [T - 0.06, 'wd', 0.08], [T, 'hit', 0.05, 'in']], P = [[0.24, u.x, 0], [T - 0.34, u.x + 7, 0], [T, X, g.y - u.y + 2, 'in'], [T + 0.12, X + 3, g.y - u.y + 2], [T + 0.52, nx, ny - u.y, null, 0, 20], [T + 0.9, nx, ny - u.y]];
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ ldgP: 'pawn' }, LDG_LT, { str: 0.78 }))], { P, fl: [[0, 1]], T, sq: [[r, 'f']], home: { at: 99, dur: 1 } }); step(T + 0.7);
}
function ldgPassPlan(F, a) {
  const u = a.actor, q = ldgMarks(F, a), g = q.who && !q.who.down ? q.who : sfkOne(a), w = jgBeat(F, a, LDG_BT.ldgPass), T = 0.62 + w, X = g.x + 22, gy = g.y - u.y + 2;
  sfkSet(F, a, [[0.14, 'rdy', 0.1], [T - 0.22, 'rdy2', Math.max(0.08, T - 0.4), 'lin'], [T - 0.14, 'go', 0.06, 'in'], [T, 'hit', 0.05, 'in']], [sfkB(a, T, g, Object.assign({ ldgP: 'pawn', ldgPs: true }, LDG_LT, { str: 0.7 }))], { P: [[0.14, u.x, 0], [T - 0.2, u.x + 5, 3], [T, X, gy, 'in'], [T + 0.14, X + 2, gy]], fl: [[0, 1]], T, home: { at: 0.4, dur: 0.44, hop: 18, back: true } });
}
// all the way across, and what comes back isn't a pawn
function ldgPromoPlan(F, a) {
  const u = a.actor, [ex, ey] = [66, ldgXY(3, u.ldgK)[1]], T = 1.35; a.sf = { P: [[0.24, u.x, 0], [T, ex, ey - u.y, 'walk'], [T + 1.7, ex, ey - u.y], [T + 1.9, ex, ey - u.y, 'out', 30], [T + 2.6, ...[ldgXY(6, 2)].map(q => [q[0], q[1] - u.y])[0], null, 0, 60], [T + 3.1, ldgXY(6, 2)[0], ldgXY(6, 2)[1] - u.y]], fl: [[0, 1], [T + 0.1, 0], [T + 2.4, 1]], T, ex, ey, turn: T + 0.9, home: { at: 99, dur: 1 } };
  a.sf.K = [[0.24, 'rdy', 0.14], [0.4, 'run', 0.12], [T, 'idle', 0.14], [T + 0.5, 'rdy', 0.3], [T + 0.86, 'rdy2', 0.3, 'lin'], [T + 0.94, 'crown', 0.06, 'in'], [T + 1.6, 'crown', 0], [T + 1.8, 'go', 0.14], [T + 2.6, 'hop', 0.1], [T + 2.8, 'idle', 0.2]]; jgLead(a, a.sf.K); a.blows = []; a.move = Object.assign({}, a.move, { end: T + 3.05 });
  se5Due(F, a.t0 + T + 0.9, () => { if (!u.down) { u.ldgQ = true; const K = KITS.ldgpawn, k = u.hpMax / K.hp; u.hpMax = Math.round(LDG_QUEEN.hp * k); u.hp = u.hpMax; u.name = 'The Queen'; u.stag = 0; u.stagMax = LDG_QUEEN.stagger; u.ldgF = 6; u.ldgK = 2; fightEmit(F, 'ldgCrown', { unit: u }); } });
  se5Due(F, a.t0 + T + 2.95, () => { if (!u.down) [u.x, u.y] = ldgXY(6, 2); });
}
const LDG_QUEEN = { hp: 4200, stagger: 60 };
function ldgQueenPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 5), G = jgBeat(F, a, LDG_BT.ldgQueen), T = [1.25]; for (const g of G) T.push(T[T.length - 1] + g); const K = [[0.3, 'rdy', 0.24], [0.66, 'rdy2', 0.28, 'lin'], [0.8, 'go', 0.1, 'in']], P = [[0.3, u.x, 0], [0.68, u.x + 10, 0]], fl = [[0, 1]];
  T.forEach((t, i) => { const d = i % 2 ? -1 : 1, h = W[i], y = h.y - u.y - 3, n = W[i + 1], g = i < 4 ? T[i + 1] - t : 1, k = i % 2 ? '2' : ''; K.push([t - 0.1, 'wd' + k, Math.min(0.12, i ? T[i] - T[i - 1] - 0.18 : 0.12), 'out'], [t, 'hit' + k, 0.05, 'in']); if (g > 0.5) K.push([t + 0.2, 'go', 0.12]); P.push([t, h.x + 36 * d, y, 'in']); if (n) { const e = i % 2 ? 1 : -1; P.push([t + g * 0.52, clamp(n.x - 62 * -e, 60, 420), lerp(y, n.y - u.y, 0.6) + (n === h ? 12 : 0), 'out']); fl.push([t + g * 0.5, i % 2 ? 1 : 0]); } });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ ldgP: 'queen', ldgI: i, sfS: i % 2 }, i === 4 ? LDG_HV : LDG_LT, { str: i === 4 ? 0.95 : 0.56 }))), { P, fl, T, W, past: true, home: { at: 0.5, dur: 0.6 } });
}

// ---------------------------------------------------------------- her, on the sofa
function ldgTouchPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, LDG_BT.ldgTouch), go = 0.78 + w, fly = 0.2, T = go + fly, up = F.ldgHalf ? 'st' : 'si';
  sfkSet(F, a, [[0.24, up + 'A', 0.2], [0.44, up + 'B', 0.14, 'out'], [go - 0.03, up + 'B2', Math.max(0.06, go - 0.5), 'lin'], [go + 0.02, up + 'C', 0.05, 'in']], [sfkB(a, T, g, Object.assign({ ldgF: true, ranged: true }, LDG_LT, { str: 0.98, wt: 7 }))], { P: [[0.2, u.x, 0], [T, u.x, 0]], fl: [[0, 1]], T, go, id: g.id, home: { at: 0.4, dur: 0.3 } }); const rest = up === 'st' ? 'idle' : u.ldgUp ? 'sit' : 'lie'; a.move = Object.assign({}, a.move, { tail: [[0.24, up + 'C', 0], [0.7, rest, 0.3]] });
}
function ldgBareSet(F, a, K, o, end) { a.sf = Object.assign({ fl: [[0, 1]], home: { at: 99, dur: 1 } }, o); a.sf.K = K; jgLead(a, K); a.blows = []; a.move = Object.assign({}, a.move, { end }); }
function ldgGambitPlan(F, a) {
  const u = a.actor, B = F.ldg, L = ldgLive(F).filter(q => q.kind === 'ldgpawn' && !q.ldgQ && ldgOk(q)), p = L[Math.floor(F.rng() * L.length)]; B.gamAt = B.n; if (!p) return ldgBareSet(F, a, [[0.4, 'lieT', 0.3], [1.0, 'lie', 0.3]], { P: [[0.2, u.x, 0]] }, 1.2);
  const [x, y] = ldgXY(4, 2), T = 1.25; ldgBareSet(F, a, [[0.3, 'lieT', 0.24], [0.9, 'lieF', 0.26], [T, 'lieF2', 0.1, 'in'], [T + 0.4, 'lieF2', 0], [T + 0.8, 'lieS', 0.3], [T + 1.7, 'lieS', 0]], { P: [[0.2, u.x, 0]], T, bait: p.id }, T + 1.7);
  se5Due(F, a.t0 + T, () => { if (p.down) return; const from = [p.x, p.y]; p.ldgBait = 2; p.ldgWas = p.hp; p.hp = Math.max(1, Math.round(p.hpMax * 0.02)); p.x = x; p.y = y; fightEmit(F, 'ldgBait', { unit: p, by: u, from }); });
}
function ldgCastlingPlan(F, a) {
  const u = a.actor, B = F.ldg, c = ldgLive(F).find(q => q.kind === 'ldgcastle'); B.wallAt = B.n; const T = 1.7;
  ldgBareSet(F, a, [[0.2, 'siA', 0.16], [0.4, 'hopA', 0.14], [0.62, 'rn1', 0.12], [T - 0.3, 'rn1', 0], [T, 'hopA', 0.12], [T + 0.24, 'sit', 0.14, 'in'], [T + 0.6, 'peek', 0.24], [T + 1.0, 'peek', 0]], { P: [[0.3, u.x, 0], [0.56, u.x - 40, 26, null, 0, 20], [1.05, u.x - 90, 58, 'walk'], [1.4, u.x - 10, 72, 'walk'], [T - 0.14, u.x + 46, 26, 'walk'], [T + 0.2, u.x, 0, null, 0, 26]], fl: [[0, 1], [1.02, 0], [T - 0.1, 1]], T, wall: c ? c.id : null }, T + 1.05);
  se5Due(F, a.t0 + 0.7, () => { if (c && !c.down) { const from = [c.x, c.y]; c.ldgWall = true; [c.x, c.y] = LDG_WALL; u.ldgSofa = true; u.stance = 'sit'; fightEmit(F, 'ldgWall', { unit: c, from }); } });
}
// ---- the pins, the belt, and down onto the board
function ldgRisePlan(F, a) {
  const u = a.actor, [X, Y] = ldgXY(...LDG_STAND), S = { bow: 0.4, pins: 1.7, hair: 2.5, belt: 3.3, down: 4.3, land: 4.72, end: 6.3 };
  ldgBareSet(F, a, [[0.4, 'sit', 0.3], [1.3, 'sit', 0], [1.7, 'pnA', 0.3], [2.3, 'pnA', 0], [2.5, 'pnB', 0.1, 'in'], [3.0, 'pnB', 0], [3.3, 'blA', 0.24], [3.56, 'blB', 0.1, 'in'], [4.1, 'blB', 0], [4.34, 'hopA', 0.14], [4.72, 'ldA', 0.1, 'in'], [5.1, 'idle', 0.34], [6.2, 'idle', 0]], Object.assign({ P: [[1.3, u.x, 0], [1.62, u.x - 6, 0, null, 14, 6], [4.24, u.x - 6, 0, null, 14], [4.72, X, Y - u.y, 'in', 0, 40], [6.2, X, Y - u.y]], up: true }, S), S.end);
  u.ldgHalf = true; se5Due(F, a.t0 + S.bow, () => { fightEmit(F, 'ldgLeave', { unit: u, list: ldgLive(F).map(q => q.id) }); for (const q of ldgLive(F)) { q.ldgKn = F.t + 0.12 * (q.id % 3); q.stance = 'kn'; q.next = LDG_FAR; } }); se5Due(F, a.t0 + S.land, () => { u.minHp = 1; for (const q of ldgLive(F)) { q.down = true; q.hp = 0; q.ldgGone = F.t; } });
  se5Due(F, a.t0 + S.end - 0.06, () => { u.x = X; u.y = Y; u.ldgSofa = false; u.stance = null; F.ldgHalf = true; fightEmit(F, 'ldgHalf', { unit: u }); });
}

// ---------------------------------------------------------------- the queen
function ldgWhiffHer(F, a, K, o, T, x, end) { ldgMiss(F, a, K.concat([[T, 'oops', 0.12, 'out'], [T + 0.7, 'oops2', 0.2], [end, 'oops2', 0]]), o, T, x, ldgXY(...LDG_STAND)[1], end); }
// five landings. Each one's a leap: two squares along and one across
function ldgTourPlan(F, a) {
  const u = a.actor, q = ldgMarks(F, a), ON = ldgOn(F, q.sq), G = jgBeat(F, a, LDG_BT.ldgTour), T = [1.3]; for (const g of G) T.push(T[T.length - 1] + g); const K = [[0.3, 'trA', 0.24], [0.66, 'trA2', 0.3, 'lin'], [0.78, 'trB', 0.08, 'in']], P = [[0.3, u.x, 0], [0.7, u.x + 8, 0]], W = ON.length ? foeWild(ON, 5, F.rng) : [], fl = [[0, 1]], X = [];
  T.forEach((t, i) => { const h = W[i], s = h ? [h.x, h.y] : ldgSq(...(q.sq[i % Math.max(1, q.sq.length)] || [1, 'f'])), d = i % 2 ? -1 : 1, g = t - (i ? T[i - 1] : 0.78), y = s[1] - u.y + 3; X.push([s[0], s[1]]); P.push([t - Math.min(0.2, g * 0.4), s[0] + 44 * d, y - 10, null, 74, 0], [t, s[0] + 24 * d, y, 'in', 0]); K.push([t - Math.min(0.2, g * 0.45), 'trC', Math.min(0.14, g * 0.3)], [t, i % 2 ? 'trE' : 'trD', 0.06, 'in']); if (i < 4) { K.push([t + 0.13, 'trB', 0.09]); fl.push([t + 0.12, i % 2 ? 1 : 0]); } });
  if (!W.length) { const t = T[4]; P.push([t + 0.2, ldgSq(1, 'f')[0] + 66, 278 - u.y, 'out'], [t + 1.6, ldgSq(1, 'f')[0] + 66, 278 - u.y]); return ldgWhiffHer(F, a, K, { P, fl, T, X, sq: q.sq, tour: true }, t + 0.24, ldgSq(1, 'f')[0] + 66, t + 1.5); }
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ ldgT: i, sfS: i % 2 }, i === 4 ? LDG_HV : LDG_LT, { str: i === 4 ? 0.98 : 0.56 }))), { P, fl, T, X, W, sq: q.sq, tour: true, past: true, home: { at: 0.5, dur: 0.7, hop: 70, back: true } });
}
function ldgFilePlan(F, a) {
  const u = a.actor, q = ldgMarks(F, a), row = (q.sq[0] || [1])[0], g = ldgOn(F, q.sq)[0] || sfkOne(a), w = jgBeat(F, a, LDG_BT.ldgFile), go = 1.12 + w, y = ldgSq(row, 'f')[1] - u.y + 2, from = 548, T = go + (from - g.x - 28) / 700;
  const K = [[0.2, 'rn1', 0.14], [0.62, 'flA', 0.18], [go - 0.06, 'flA2', Math.max(0.1, go - 0.72), 'lin'], [go + 0.05, 'flB', 0.08, 'in'], [T - 0.07, 'flB', 0], [T, 'flC', 0.05, 'in'], [T + 0.16, 'flC2', 0.12]], P = [[0.2, u.x, 0], [0.62, from, y, 'walk'], [go - 0.02, from + 12, y], [T, g.x + 28, y, 'in'], [T + 0.1, g.x + 24, y], [T + 0.44, -70, y, 'in'], [T + 0.46, 730, 0, 'lin'], [T + 1.2, u.x, 0, 'walk']];
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ ldgR: true }, LDG_HV, { str: 1.75, wt: 16 }))], { P, fl: [[0, 1]], T, go, row, sq: q.sq, carry: ldgShove(T, 52), past: true, home: { at: 99, dur: 1 } });
}
function ldgSlantPlan(F, a) {
  const u = a.actor, q = ldgMarks(F, a), S = q.sq.slice(), G = jgBeat(F, a, LDG_BT.ldgSlant), ON = ldgOn(F, S); if (F.rng() < 0.5) S.reverse(); const T = [1.25]; for (let i = 1; i < S.length; i++) T.push(T[i - 1] + G[i - 1]);
  const K = [[0.3, 'slA', 0.24], [0.8, 'slA2', 0.34, 'lin'], [0.92, 'slB', 0.1, 'in']], P = [[0.3, u.x, 0], [0.84, u.x + 12, 0], ...ldgWeave(F, S, u, T, 28)], L = [], n = S.length;
  T.forEach((t, i) => { K.push([t - 0.1, i % 2 ? 'slW2' : 'slW', 0.1, 'out'], [t, i % 2 ? 'slH2' : 'slH', 0.06, 'in'], [t + 0.17, 'slB', 0.12]); const h = ldgOn(F, [S[i]])[0]; if (h) L.push(sfkB(a, t, h, Object.assign({ ldgS: i }, LDG_MD, { str: 0.82 }))); }); const e = P[P.length - 1];
  if (!L.length) { const t = T[n - 1]; P.push([t + 0.3, 356, 278 - u.y, 'out'], [t + 1.6, 356, 278 - u.y]); return ldgWhiffHer(F, a, K, { P, fl: [[0, 1]], T, S, sq: q.sq, slant: true }, t + 0.34, 356, t + 1.5); }
  // and a turn at the end of it, on whoever's nearest
  { const h = L.length > 1 ? ON[Math.floor(F.rng() * ON.length)] : ON[0], t = T[n - 1] + 0.95, y = h.y - u.y + 4; P.push([t - 0.55, h.x + 70, y + 8, null], [t - 0.2, h.x + 58, y], [t, h.x + 34, y, 'in']); K.push([t - 0.55, 'spA', 0.2], [t - 0.14, 'spA2', 0.36, 'lin'], [t, 'spB', 0.08, 'in']); L.push(sfkB(a, t, h, Object.assign({ ldgS: 3 }, LDG_HV, { str: 1.15 }))); T.push(t); void e; }
  sfkSet(F, a, K, L, { P, fl: [[0, 1]], T, S, sq: q.sq, slant: true, past: true, home: { at: 0.6, dur: 0.6, steps: 4 } });
}
function ldgPinPlan(F, a) {
  const u = a.actor, q = ldgMarks(F, a), g = ldgOn(F, q.sq)[0], w = jgBeat(F, a, LDG_BT.ldgPin), go = 0.95 + w, T = go + 0.36, s = g ? [g.x, g.y] : ldgSq(...(q.sq[0] || [1, 'f'])), y = s[1] - u.y + 3, K = [[0.3, 'piA', 0.22], [0.5, 'piB', 0.14, 'out'], [go - 0.03, 'piB2', Math.max(0.08, go - 0.56), 'lin'], [go + 0.06, 'piG', 0.08, 'in'], [T - 0.1, 'piU', 0.1, 'out'], [T, 'piD', 0.06, 'in']], P = [[0.3, u.x, 0], [go - 0.02, u.x + 8, 0], [T - 0.1, s[0] + 46, y, null, 30, 14], [T, s[0] + 26, y, 'in', 0]];
  if (!g) { P.push([T + 1.6, s[0] + 40, y]); return ldgWhiffHer(F, a, K, { P, fl: [[0, 1]], T, go, sq: q.sq, pin: true }, T + 0.3, Math.max(300, s[0] + 40), T + 1.5); }
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ ldgN: true }, LDG_MD, { str: 1.15, wt: 10, big: true }))], { P, fl: [[0, 1]], T, go, sq: q.sq, pin: true, home: { at: 0.7, dur: 0.62, hop: 40, back: true } });
}
// round she goes, and the gown goes right across; and there they all are
function ldgOpenPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 4), G = jgBeat(F, a, LDG_BT.ldgOpen), T = [2.05]; for (const g of G) T.push(T[T.length - 1] + g); const O = ['ldgpawn', 'ldgbishop', 'ldgknight']; for (let i = 2; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [O[i], O[j]] = [O[j], O[i]]; } O.push('ldgcastle'); const sw = 1.05;
  sfkSet(F, a, [[0.3, 'opA', 0.24], [sw - 0.1, 'opA2', 0.5, 'lin'], [sw + 0.08, 'opB', 0.12, 'in'], [sw + 0.5, 'opC', 0.24], [T[3], 'opC', 0]], T.map((t, i) => sfkB(a, t, W[i], Object.assign({ ldgO: O[i], ldgI: i, ranged: true }, i === 3 ? LDG_HV : LDG_MD, { str: i === 3 ? 1.1 : 0.62 }))), { P: [[0.3, u.x, 0], [0.8, u.x - 56, 0, 'walk'], [sw - 0.02, u.x - 50, 0], [sw + 0.3, u.x + 18, 0, 'out'], [T[3], u.x + 18, 0]], fl: [[0, 1]], T, W, O, sw, out: true, home: { at: 0.6, dur: 0.5, steps: 2 } });
}
function ldgBlindPlan(F, a) {
  const u = a.actor; ldgBareSet(F, a, [[0.4, 'bfA', 0.3], [1.0, 'bfB', 0.24], [1.7, 'bfB2', 0.2], [2.3, 'bfC', 0.3], [2.9, 'bfC', 0]], { P: [[0.2, u.x, 0]], tie: 1.2 }, 2.9); se5Due(F, a.t0 + 1.5, () => { if (!u.down) { F.ldg.blind = 4; u.ldgBl = true; fightEmit(F, 'ldgBlind', { unit: u, on: true }); } });
}
// ---------------------------------------------------------------- MATE IN TWELVE
// The first four of the set come down round her and she sends every one of them herself: she waves the knight over her own head, puts her shoulder to the castle, winds the bishop up and kicks the pawn. Then she
// stamps and the board stands up, with the whole back row at the far end of it, and she goes from square to square the way each of them does as she calls it down. LDG_QM: the squares she's on for those seven.
// The twelfth has been standing up there the whole time, next to the king
const LDG_QM = [[5, 3], [7, 1], [5, 1], [5, 2], [6, 4], [4, 2], [6, 2]];
const LDG_CALL = ['knight', 'castle', 'bishop', 'pawn', 'knight', 'bishop', 'castle', 'pawn', 'knight', 'bishop', 'castle'];
const LDG_MT = [[[0, 1.25, 2.4, 3.4], [0, 0.62, 1.16, 1.66, 2.16, 2.64, 3.4]], [[0, 1.5, 2.5, 3.6], [0, 0.52, 1.3, 1.78, 2.26, 2.74, 3.6]], [[0, 1.1, 2.5, 3.5], [0, 0.7, 1.2, 1.7, 2.18, 3.0, 3.6]]];
function ldgMatePlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 11), [A, C] = LDG_MT[jgBeat(F, a, LDG_BT.ldgMate)], T = A.map(t => 3 + t), up = T[3] + 0.6, b0 = up + 1.75; for (const t of C) T.push(b0 + t); const stop = T[10] + 0.5, H = F.living('hero'), own = F.ldg.pawn, step = stop + (own ? 2.25 : 0.75), S = { up, stop, look: own ? stop + 1.2 : step, step, last: step + 1.45 };
  const L = T.map((t, i) => sfkB(a, t, W[i], Object.assign({ ldgM: i, ldgO: LDG_CALL[i], ranged: true }, i === 10 ? LDG_HV : LDG_LT, { str: i === 10 ? 0.8 : 0.46 }))); for (const h of H) L.push(sfkB(a, S.last, h, { crash: true, wt: 16, str: 1.6, big: true, ldgZ: true, ranged: true }));
  const [t0, t1, t2, t3] = T, x = u.x, K = [[0.36, 'mtA', 0.26], [0.8, 'mtB', 0.22], [t0 - 0.78, 'slA2', 0.2], [t0 - 0.6, 'slH', 0.07, 'in'], [t1 - 0.74, 'flA2', 0.24], [t1 - 0.6, 'flB', 0.07, 'in'], [t1 - 0.46, 'flC', 0.12, 'lin'], [t2 - 0.7, 'spA', 0.2], [t2 - 0.6, 'spA2', 0.08], [t2 - 0.5, 'spB', 0.07, 'in'], [t2 - 0.38, 'spC', 0.08, 'out'], [t2 + 0.08, 'hopA', 0.1], [t3 - 0.7, 'ldA', 0.07, 'in'], [t3 - 0.6, 'trB', 0.08], [t3 - 0.52, 'trF', 0.05, 'in'], [up - 0.34, 'wlk', 0.2], [up - 0.1, 'trB', 0.14], [up, 'trE', 0.05, 'in'], [up + 0.56, 'mtU', 0.4]];
  const P = [[0.5, x, 0], [1.1, x - 24, 2, 'walk'], [t0 - 0.7, x - 24, 2], [t0 - 0.58, x - 38, 4, 'in'], [t0 + 0.04, x - 38, 4], [t1 - 0.78, x - 14, -14, null, 0, 14], [t1 - 0.62, x - 14, -14], [t1 - 0.4, x - 42, -14, 'in'], [t2 - 0.76, x - 42, -14], [t2 - 0.34, x - 6, -12, 'out'], [t2 - 0.02, x - 6, -12], [t3 - 0.7, x + 8, 22, null, 0, 40], [t3 - 0.58, x + 8, 22], [t3 - 0.46, x - 2, 22, 'in'], [t3 - 0.12, x - 2, 22], [up - 0.14, x + 20, 21, 'walk'], [up, x + 20, 21, null, 0, 12]];
  // the seven: over and across for a knight, on the slant for a bishop, dead straight for a castle, one square for a pawn
  let q = [x + 20, 21]; LDG_QM.forEach(([f, r], j) => { const t = T[4 + j], o = LDG_CALL[4 + j], e = j === 6 ? [x, 0] : (n => [n[0], n[1] - u.y])(ldgXY(f, r)), d = o === 'knight' ? 0.36 : o === 'pawn' ? 0.24 : j === 6 ? 0.5 : 0.42; P.push([t - d, q[0], q[1]], [t - 0.01, e[0], e[1], o === 'knight' ? null : 'out', 0, o === 'knight' ? 58 : 0]); q = e;
    if (o === 'knight') K.push([t - 0.24, 'hopA', 0.1], [t, 'trE', 0.06, 'in']); else if (o === 'bishop') K.push([t - 0.32, 'spA2', 0.08], [t - 0.18, 'spB', 0.08], [t - 0.02, 'spC', 0.09]); else if (o === 'pawn') K.push([t - 0.14, 'trB', 0.12], [t, 'trF', 0.05, 'in']); else if (j === 6) K.push([t - 0.42, 'mtU', 0.18], [t - 0.06, 'mtU', 0], [t + 0.02, 'flC', 0.07, 'in']); else K.push([t - 0.22, 'slB', 0.12], [t, 'slH', 0.07, 'in']); });
  K.push([stop + 0.3, 'mtF', 0.28]); if (own) K.push([S.look - 0.1, 'mtF', 0], [S.look + 0.24, 'mtL', 0.24]);
  // how it ends. Hers: up she goes with it and down she comes with it, and then the board throws her. Yours: it's her that gets hit
  const mine = [[step + 0.3, 'mtP', 0.24], [S.last - 0.62, 'mtU', 0.4], [S.last - 0.46, 'trA2', 0.12], [S.last - 0.34, 'trC', 0.08, 'out'], [S.last - 0.1, 'hopA', 0.14], [S.last, 'ldA', 0.06, 'in']], mP = [[S.last - 0.44, x, 0], [S.last, x - 26, 2, null, 0, 84], [S.last + 0.26, x - 26, 2], [S.last + 0.66, x, 0, null, 0, 34]], yours = [[S.last - 0.06, 'mtL', 0], [S.last + 0.05, 'oops', 0.06, 'out']], yP = [[S.last, x, 0], [S.last + 0.34, x + 22, 0, 'out', 0, 18], [S.last + 2.6, x + 22, 0], [S.last + 3.4, x, 0, 'walk']];
  sfkSet(F, a, K.concat(mine), L, Object.assign(S, { P: P.concat(mP), fl: [[0, 1]], T, W, mate: true, own, ult: true, past: true, home: { at: 99, dur: 1 } }));
  se5Due(F, a.t0 + stop, () => { const n = a.blows.filter(b => b.def.ldgM != null && (b.grade === 'clean' || b.key === 'dodge' && b.grade !== 'miss')).length, ours = own && n >= Math.min(LDG_NEED, 11); a.ldgN = n; a.sf.ours = ours; if (ours) { for (const b of a.blows) if (b.def.ldgZ) b.def = Object.assign({}, b.def, { str: 0.001, wt: 1, ldgWin: true }); a.sf.K = K.concat(yours); a.sf.P = P.concat(yP); jgLead(a, a.sf.K, { tail: [[0.4, 'oops', 0], [0.66, 'oops2', 0.2], [2.4, 'oops2', 0], [3.0, 'daze', 0.4]] }); } fightEmit(F, 'ldgTwelve', { unit: u, clean: n, ours, own }); });
}
const LDG_ONE = [{ at: 1.2, input: 'guard', wt: 10, str: 1, big: true, keys: [] }], ldgBare = n => Array.from({ length: n }, (_, i) => Object.assign({}, LDG_ONE[0], { at: 1 + i * 0.4 }));
const ldgMv = (name, who, prep, n, o) => Object.assign({ name, who, ranged: true, delay: 1, camTall: 140, prep, lead: [], blows: n ? (n > 1 ? ldgBare(n) : LDG_ONE) : [], tail: [], end: 1.3 }, n ? null : { bare: true, end: 2 }, n > 1 ? { spread: 'row', mix: true, wild: true } : null, o);
Object.assign(MOVES, {
  ldgKnight: ldgMv('Knight', 'ldgknight', ldgKnightPlan, 1, { tail: [[0.14, 'stk', 0.08, 'out'], [0.5, 'stk', 0], [0.66, 'go', 0.12], [1.18, 'idle', 0.16, 'in']], end: 1.3 }),
  ldgCastle: ldgMv('Castle', 'ldgcastle', ldgCastlePlan, 1, { tail: [[0.12, 'stk', 0.08, 'out'], [0.46, 'stk', 0], [0.68, 'run', 0.14], [1.4, 'idle', 0.14]], end: 1.5 }),
  ldgBishop: ldgMv('Bishop', 'ldgbishop', ldgBishopPlan, 3, { tail: [[0.16, 'stk', 0.1, 'out'], [0.4, 'go', 0.16], [1.0, 'idle', 0.2]], end: 1.1 }),
  ldgPawn: ldgMv('Pawn', 'ldgpawn', ldgPawnPlan, 1, { delay: 0.8, tail: [[0.12, 'stk', 0.06, 'out'], [0.3, 'go', 0.1], [0.54, 'hop', 0.08], [0.76, 'idle', 0.16]], end: 0.85 }),
  ldgPass: ldgMv('In Passing', 'ldgpawn', ldgPassPlan, 1, { delay: 0.4, tail: [[0.12, 'stk', 0.06, 'out'], [0.4, 'go', 0.1], [0.84, 'idle', 0.16]], end: 0.95 }),
  ldgPromo: ldgMv('All the Way', 'ldgpawn', ldgPromoPlan, 0, { delay: 0.8 }),
  ldgQueen: ldgMv('Queen', 'ldgpawn', ldgQueenPlan, 5, { delay: 1.1, tail: [[0.16, 'stk', 0.1, 'out'], [0.5, 'go', 0.16], [1.06, 'idle', 0.2]], end: 1.2 }),
  ldgTouch: ldgMv('Touch Move', 'lodger', ldgTouchPlan, 1, { delay: 0.8, end: 0.95 }),
  ldgGambit: ldgMv('Gambit', 'lodger', ldgGambitPlan, 0, { delay: 0.9 }),
  ldgCastling: ldgMv('Castling', 'lodger', ldgCastlingPlan, 0, { delay: 0.7 }),
  ldgRise: ldgMv('SHE GETS UP', 'lodger', ldgRisePlan, 0, { delay: 0.5 }),
  ldgTour: ldgMv("Knight's Tour", 'lodger', ldgTourPlan, 5, { delay: 1.1, camTall: 170, tail: [[0.14, 'trF', 0.1, 'out'], [0.46, 'trF', 0], [0.62, 'trB', 0.12], [1.2, 'ldA', 0.1, 'in'], [1.5, 'idle', 0.24]], end: 1.55 }),
  ldgFile: ldgMv('Open File', 'lodger', ldgFilePlan, 1, { delay: 1.05, tail: [[0.44, 'flC2', 0], [0.46, 'rn1', 0], [1.14, 'rn1', 0], [1.4, 'idle', 0.24]], end: 1.45 }),
  ldgSlant: ldgMv('Long Diagonal', 'lodger', ldgSlantPlan, 4, { delay: 1.1, tail: [[0.16, 'spC', 0.12, 'out'], [0.52, 'spC', 0], [0.7, 'rn1', 0.14], [1.2, 'idle', 0.24]], end: 1.3 }),
  ldgPin: ldgMv('Pinned', 'lodger', ldgPinPlan, 1, { delay: 1, tail: [[0.14, 'piD2', 0.1, 'out'], [0.56, 'piD2', 0], [0.72, 'hopA', 0.12], [1.28, 'ldA', 0.1, 'in'], [1.55, 'idle', 0.24]], end: 1.6 }),
  ldgOpen: ldgMv('Discovered Attack', 'lodger', ldgOpenPlan, 4, { delay: 1.15, camTall: 170, tail: [[0.5, 'opC', 0], [0.9, 'opD', 0.24], [1.4, 'idle', 0.26]], end: 1.45 }),
  ldgBlind: ldgMv('Blindfold', 'lodger', ldgBlindPlan, 0, { delay: 0.6 }),
  ldgMate: ldgMv('MATE IN TWELVE', 'lodger', ldgMatePlan, 12, { delay: 1.5, ult: true, noCounter: true, camTall: 220, tail: [[0.24, 'ldA', 0], [0.36, 'hopA', 0.1], [0.68, 'trA', 0.08, 'in'], [0.82, 'trA', 0], [1.2, 'wlk', 0.3], [1.44, 'mtL', 0.22], [2.4, 'mtL', 0], [2.66, 'wlk', 0.24], [2.96, 'trA2', 0.26], [3.14, 'trA2', 0], [3.6, 'idle', 0.38]], end: 4.05 }),
});
const LDG_MOVES = ['ldgTouch', 'ldgGambit', 'ldgCastling', 'ldgRise', 'ldgTour', 'ldgFile', 'ldgSlant', 'ldgPin', 'ldgOpen', 'ldgBlind', 'ldgMate'];
// what the one whose turn it is does: what she'd planned. (A pawn with nobody in front of it by now goes through)
function ldgAi(F, u) {
  const B = F.ldg, q = B && B.q && B.q.u === u ? B.q : null; if (!q) return ldgIs(u) ? (F.ldgHalf ? 'ldgFile' : 'ldgTouch') : { ldgknight: 'ldgKnight', ldgcastle: 'ldgCastle', ldgbishop: 'ldgBishop', ldgpawn: u.ldgQ ? 'ldgQueen' : 'ldgPawn' }[u.kind];
  if (q.id === 'ldgPawn' && u.ldgF <= 4 && !ldgOn(F, [[LDG_RANK.indexOf(u.ldgK), 'f']]).length) q.id = 'ldgPromo'; return q.id;
}
const ldgKit = (name, hp, o) => Object.assign({ name, art: 'ldgset', hp, stats: { str: 86, mag: 50, def: 30, res: 26, spd: LDG_SPD, eva: 0 }, stagger: 44, weak: ['fire'], resist: ['water'], immune: ['sleep', 'confused', 'poison', 'doom', 'blind', 'silence'], pickY: 40, pulNo: true, sfkNo: true, trNo: true, ldgPiece: true, moves: [], ai: ldgAi }, o);
Object.assign(KITS, {
  lodger: { name: 'The Lodger', art: 'lodger', boss: true, hp: 27000, stats: { str: 90, mag: 60, def: 30, res: 32, spd: LDG_SPD, eva: 0 }, stagger: 110, weak: ['wind'], resist: ['earth'], immune: ['sleep', 'frozen', 'confused', 'doom'], pickY: 52, pulNo: true, sfkNo: true, trNo: true, moves: LDG_MOVES, ai: ldgAi },
  ldgknight: ldgKit('The Knight', 4300, { moves: ['ldgKnight'] }), ldgcastle: ldgKit('The Castle', 5200, { moves: ['ldgCastle'], stats: { str: 86, mag: 50, def: 44, res: 30, spd: LDG_SPD, eva: 0 }, stagger: 60 }), ldgbishop: ldgKit('The Bishop', 4300, { moves: ['ldgBishop'] }), ldgpawn: ldgKit('A Pawn', 2300, { moves: ['ldgPawn', 'ldgPass', 'ldgPromo', 'ldgQueen'], stagger: 30 }),
});

// ---------------------------------------------------------------- the game itself
{
  const mf0 = makeFight; makeFight = function (def, o) {
    const e = def.enemies && def.enemies.find(q => q.kind === 'lodger'); if (!e) return mf0.apply(this, arguments);
    const hp = (e.hpMax || KITS.lodger.hp) / KITS.lodger.hp, st = (e.stats && e.stats.str || KITS.lodger.stats.str) / KITS.lodger.stats.str, half = !!def.ldgHalf, set = half ? [] : def.ldgFew ? LDG_SET.filter(q => def.ldgFew.includes(q[0])) : LDG_SET;
    const E = [Object.assign({}, e, half ? { x: ldgXY(...LDG_STAND)[0], y: ldgXY(...LDG_STAND)[1] } : { x: LDG_SOFA[0], y: LDG_SOFA[1] })].concat(set.map(([k, f, r]) => { const S = Object.assign({}, KITS[k].stats); S.str = Math.round(S.str * st); return { kind: k, x: ldgXY(f, r)[0], y: ldgXY(f, r)[1], hpMax: Math.round(KITS[k].hp * hp), stats: S }; }));
    const F = mf0.call(this, Object.assign({}, def, { enemies: E }), o), L = ldgHer(F); F.ldg = { on: true, n: 0, n2: 0, q: null, blind: 0, step: -1, pawn: def.ldgOwn != null ? def.ldgOwn : typeof Bank !== 'undefined' && !!(Bank.story && Bank.story.a4Chess) };
    let i = 0; for (const u of F.units) if (ldgPc(u)) { [, u.ldgF, u.ldgK] = set[i++]; if (def.ldgNear && u.kind === 'ldgpawn') { u.ldgF = 4; [u.x, u.y] = ldgHome(u); } }
    // everybody on a square: him in front, in the middle row, and the others behind him
    F.units.filter(u => u.side === 'hero').sort((p, q) => p.y - q.y).forEach((h, n, A) => { h.ldgR = A.length === 1 ? 1 : A.length === 2 ? (h.kind === 'hero' ? 1 : h.y < FIGHT_Y ? 0 : 2) : n; h.ldgC = h.kind === 'hero' || A.length === 1 ? 'f' : 'b'; [h.x, h.y] = ldgSq(h.ldgR, h.ldgC); });
    if (half) { F.ldgHalf = true; L.ldgHalf = true; L.minHp = 1; L.mem.ldgB1 = 0; L.hp = Math.min(L.hp, Math.round(L.hpMax * LDG_HALF)); } else { L.ldgSofa = true; L.stance = 'lie'; L.minHp = Math.ceil(L.hpMax * LDG_HALF); } if (def.sfkLow) L.hp = Math.round(L.hpMax * def.sfkLow);
    { const all = F.living; F.living = side => { const Q = all(side); if (side !== 'enemy') return Q; const N = Q.filter(u => !u.ldgSofa); return N.length ? N : Q; }; }
    { const f0 = F.forecast; F.forecast = function () { const Q = f0.apply(this, arguments), B = F.ldg, H = ldgHer(F); let was = false; return Q.map(u => (u && ldgPc(u) ? (B.q && u === B.q.u && !was ? ((was = true), u) : H) : u)); }; }
    ldgTick(F); return F;
  };
  const tf0 = fightTurnFx; fightTurnFx = function (F) { if (F.ldg) ldgTick(F); return tf0.apply(this, arguments); };
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const B = F.ldg; if (!B) return nt0.apply(this, arguments); ldgTick(F); const q = B.q, r = nt0.apply(this, arguments);
    if (q && F.turn === q.u) { q.done = true; if (!F.act) B.now = null; } return r;
  };
  const fs0 = fightStart; fightStart = function (F, actor) { const B = F.ldg; if (B && (ldgIs(actor) || ldgPc(actor))) { B.now = B.q && B.q.u === actor ? B.q : null; if (actor.ldgWall && arguments[2] !== 'idle') { actor.ldgWall = false; } } return fs0.apply(this, arguments); };
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, B = F.ldg, mine = B && a && (ldgIs(a.actor) || ldgPc(a.actor)); if (mine) { B.wait = a.id === 'ldgPass' ? 1 : a.move.delay || 1; if (F.ldgHalf && B.blind > 0 && a.id !== 'ldgBlind' && --B.blind <= 1) { B.blind = 0; const L = ldgHer(F); L.ldgBl = false; fightEmit(F, 'ldgBlind', { unit: L, on: false }); } if (a.id === 'ldgMate') { a.actor.mem.ldgMated = true; a.actor.minHp = 0; } }
    const r = fe0.apply(this, arguments); if (mine) { a.actor.next = LDG_FAR; B.now = null; } return r;
  };
  const fh0 = fightHurt; fightHurt = function (F, u) { const was = u && u.down, r = fh0.apply(this, arguments); if (F.ldg && ldgPc(u) && !was && u.down) ldgTaken(F, u, F.act && F.act.actor.side === 'hero' ? F.act.actor : null); return r; };
  const sw0 = fightSwap; fightSwap = function (F, out, inn) { const r = sw0.apply(this, arguments); if (r && F.ldg && F.ldg.on) { inn.ldgR = out.ldgR; inn.ldgC = out.ldgC; inn.ldgPin = 0; } return r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const L = a.actor, h = b.tgt || a.target, D = b.def, hers = F.ldg && D && b.grade && !b.ldgSn && (ldgIs(L) || ldgPc(L)); if (hers) b.ldgSn = true; const r = fr0.apply(this, arguments); if (!hers) return r; const clean = se5Clean(b), out = b.key === 'dodge' && b.grade !== 'miss';
    if (D.ldgN && !clean && !out && h && !h.down) { h.ldgPin = 1; fightEmit(F, 'ldgPinned', { unit: h, by: L, at: b.L }); }
    // twelve, and it's yours
    if (D.ldgWin && !a.ldgWon) { a.ldgWon = true; const k = clean || out ? 0.06 : b.grade === 'good' ? 0.04 : 0.02, n = Math.max(1, Math.min(L.hp - 1, Math.round(L.hpMax * k))); se5Due(F, a.t0 + a.sf.last + 0.3, () => { if (L.down) return; if (F.stats) F.stats.dealt += n; fightHurt(F, L, n); if (!L.broken) { L.broken = true; L.skip = true; L.stag = L.stagMax; } fightEmit(F, 'ldgWon', { unit: L, dmg: n }); }); }
    return r;
  };
}
// ---------------------------------------------------------------- auto-battle and the test bots: off the chalk, unless it lets a pawn through; and what to hit
function ldgWant(F, u) {
  const B = F.ldg, q = B && B.q; if (!ldgCan(F, u)) return false; if (u.ldgPin) return true; if (!q || B.blind > 0) return false; const to = u.ldgC === 'f' ? 'b' : 'f', on = ldgMine(q.sq, u), safe = !ldgMine(q.sq, { ldgR: u.ldgR, ldgC: to }), p = ldgLive(F).find(w => w.kind === 'ldgpawn' && !w.ldgQ && w.ldgF === 4 && w.ldgK === LDG_RANK[u.ldgR]);
  if (on && safe) return !(q.id === 'ldgPawn' && u.hp > u.hpMax * 0.3); if (!on && safe && p && u.ldgC === 'b' && u.hp > u.hpMax * 0.4) return true; return false;
}
{
  const bs0 = botStep; botStep = function (B) {
    const F = B.F, u = F.turn; if (F.ldg && F.phase === 'menu' && B.ldgSaw !== F.stats.turns) { if (ldgWant(F, u)) { if (B.ldgAt == null) { B.ldgAt = F.t + 0.35; const s = B.skill == null ? 0.7 : B.skill; if (((F.stats.turns * 2654435761) >>> 0) / 4294967296 > 0.35 + 0.65 * s) { B.ldgSaw = F.stats.turns; B.ldgAt = null; return bs0(B); } } if (F.t < B.ldgAt) return; B.ldgAt = null; B.ldgSaw = F.stats.turns; ldgStep(F, u); return; } B.ldgAt = null; } return bs0(B);
  };
}
// (to try her: tools/film.html?fight=lodger, lodgerAct with three of you, lodgerFew with the knight and the castle left, lodgerNear with the pawns next to you, lodgerUp the second half, lodgerLow just over the last of it)
{ const load = () => {
  SFK_DMG.push((F, u) => (u.ldgDown > 0 && ldgPc(u) ? 2 : u.ldgDown > 0 && ldgIs(u) ? 1.5 : 1) * (ldgIs(u) && u.ldgBl ? LDG_SEE : 1));
  SFK_AUTO.push((F, u, id, m, t) => { if (!F.ldg || !t) return 0; if (t.ldgBait) return -400; const q = F.ldg.q; return (t.ldgDown > 0 ? 60 : 0) + (ldgPc(t) && q && q.u === t ? 26 : 0) + (t.kind === 'ldgpawn' && !t.ldgQ && t.ldgF === 4 ? 24 : 0) + (t.ldgQ ? 30 : 0); });
  sfkFights('lodger', 'The Lodger', { x: 500 }); const f = (n, from, o) => { if (FIGHTS[from]) FIGHTS[n] = Object.assign({}, FIGHTS[from], { field: 'cellar5' }, o); }; f('lodger', 'lodger'); f('lodgerAct', 'lodgerAct');
  f('lodgerFew', 'lodgerAct', { ldgFew: ['ldgknight', 'ldgcastle'] }); f('lodgerNear', 'lodgerAct', { ldgNear: true }); f('lodgerUp', 'lodgerAct', { ldgHalf: true }); f('lodgerUp1', 'lodger', { ldgHalf: true }); f('lodgerLow', 'lodgerAct', { ldgHalf: true, sfkLow: 0.16, ldgOwn: true }); f('lodgerQueen', 'lodgerAct', { ldgHalf: true, sfkLow: 0.16, ldgOwn: false }); f('lodgerOne', 'lodger', { ldgHalf: true, sfkLow: 0.16, ldgOwn: true });
  SFK_STAT.push((F, u, add) => { if (!F.ldg) return; if (u.ldgDown > 0) add('ldgDown'); if (u.ldgBait > 0) add('ldgBait'); if (u.side === 'hero' && u.ldgPin) add('ldgPin'); if (ldgIs(u) && u.ldgBl) add('ldgBlind', F.ldg.blind - 1); });
  sfkGloss([{ id: 'ldgDown', name: 'Fallen Over', icon: 'ldgDown', short: 'It takes double damage until it is back up.', full: "It came down on an empty square. Until it's up again a piece takes double damage, and she takes half as much again." },
    { id: 'ldgPin', name: 'Pinned', icon: 'ldgPin', short: "Can't step to another square. Use the step to pull the pin out.", full: 'Her hairpin is through your sleeve and into the floor. Your next step pulls it out instead of moving you.' },
    { id: 'ldgBait', name: 'Offered', icon: 'ldgBait', short: 'She is giving this one away. Take it and the others attack at once.', full: 'One hit takes it. Then every big piece she has left attacks, one after another. Leave it alone and it goes back where it was.' },
    { id: 'ldgBlind', name: 'Blindfold', icon: 'ldgBlind', short: 'No chalk on the floor. She takes a quarter more damage.', full: "She plays with her eyes covered for this many more turns. There's no chalk to show where she's going, and she takes a quarter more damage." }]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }

// MATE IN TWELVE gathers: the clock's going, and it's going faster. A file of the board for every time she hits it, from her side over to yours, and what's coming is up on the wall behind her
const LDG_CLK = [-2.45, -2.02, -1.66, -1.35, -1.09, -0.86, -0.66, -0.48, -0.32];
GATHER.ldgMate = { B: 2.8, tint: '#020e0a', dark: 0.4, rise: 0.8, cam: { z: 1.24, in: 1.06, up: 92, lean: 0.05 }, K: LDG_CLK.flatMap((s, i) => { const g = i ? s - LDG_CLK[i - 1] : 0.35; return i === 8 ? [[s, 'tkB', 0.05, 'in'], [-0.12, 'tkU', 0.18, 'out'], [0.06, 'tkU', 0]] : [[s - g * 0.4, 'tkA', Math.min(0.16, g * 0.4), 'out'], [s, 'tkB', Math.min(0.08, g * 0.3), 'in']]; }).sort((p, q) => p[0] - q[0]), P: [] };
