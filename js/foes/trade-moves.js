'use strict';
// TRADE (plan 76 section 3.2, area 5 act 2's rule; 2026-12-24). Data and engine only (tools/check.js loads it in Node); drawn in js/foes/trade.js.
// Every name starts with tr.
//
// Nobody on the Raft has any money, so everybody swaps.
//  - Once a round, on anyone's turn, the party can press Trade: the one whose turn it is swaps one thing with a friend. Their places in the turn order, all their
//    bad effects, or their Focus. It's free and it doesn't use the turn up (swap places and the friend goes now, and you go when they would have).
//  - Now and then, at the start of a round, an enemy holds a hand out to one of you. One press. Clean: the deal goes the other way round. In time: no deal.
//    Missed: you've shaken on it.
//
// For an enemy: trSwap(F, a, b, what) does a swap between any two, 'turn', 'fx' or 'focus'. trDeal(F, by, to, what): this enemy makes an offer now.
// A kit can say trNo (it never offers), trFav (what it likes to swap), trAfter(F, u, a, b, what) (after any swap).
// TR_THINGS.id = { name, icon, foes, can(F, a, b), go(F, a, b), note(F, b) }: one more thing the party can swap (the cat, a net). foes: with an enemy as well.
// u.trStuck: nothing about their place can change. On in fights with someone of the Raft (TR_KINDS), or with def.trade.

const TR_KINDS = new Set(['firechief', 'shipwright', 'kitefighter', 'stallholder', 'netmender', 'goose', 'jouster', 'shipscat', 'brack', 'odile']);
const TR_WAITS = [0, 0.5, 0.2, 0.75], TR_CHANCE = 0.45;
Object.assign(MOVES, {
  trShake: {
    name: 'A Deal', who: 'hero', ranged: true, ally: true, noCut: true, delay: 0, self: true, trDeal: true,
    hint: 'Press as the hands meet. CLEAN wins the deal, GOOD cancels it. Miss and the enemy wins',
    lead: [[0.2, 'trReach', 0.24, 'out']],
    blows: [{ at: 1.7, input: 'act', wt: 0, beat: true, keys: [[-0.1, 'trReach', 0.1], [0, 'trReach', 0.1, 'in'], [0.4, 'trReach', 0.2]] }],
    tail: [[1.0, 'idle', 0.3]], end: 1.15,
  },
});
const trOn = F => !!(F && F.tr && F.tr.on), trRound = F => Math.max(2, F.units.filter(u => !u.down && !u.passive && !u.off).length);
const trBad = u => Object.keys(u.fx || {}).filter(k => FX[k] && FX[k].bad && !FX[k].noCure).concat(u.slow > 0 ? ['slow'] : [], u.bleed ? ['bleed'] : []);
const TR_GOOD = ['haste', 'bless', 'regen'], trGood = u => TR_GOOD.filter(k => (typeof u[k] === 'number' && u[k] > 0) || (u.fx && u.fx[k]));
const TR_NAME = { burn: 'BURN', poison: 'POISON', sleep: 'SLEEP', stun: 'STUN', frozen: 'ICE', blind: 'BLIND', silence: 'SILENCE', confused: 'CONFUSION', paralyze: 'PARALYSIS', weak: 'WEAK', vuln: 'VULNERABLE', frost: 'FROST', slow: 'SLOW', bleed: 'BLEEDING', haste: 'HASTE', bless: 'BLESSING', regen: 'REGEN' };

// ---------------------------------------------------------------- one swap, whoever it's between
function trMoveFx(a, b, ids) {          // (each effect as it is, with what's left on it)
  for (const k of ids) { if (k === 'slow') { b.slow = Math.max(b.slow || 0, a.slow); a.slow = 0; } else if (k === 'bleed') { b.bleed = a.bleed; a.bleed = null; } else if (typeof a[k] === 'number' && TR_GOOD.includes(k)) { b[k] = Math.max(b[k] || 0, a[k]); a[k] = 0; } else if (a.fx && a.fx[k]) { b.fx = b.fx || {}; b.fx[k] = a.fx[k]; delete a.fx[k]; } }
}
function trSwap(F, a, b, what) {
  if (!a || !b || a === b || a.down || b.down) return false; const D = { a, b, what };
  if (what === 'turn') {
    if (a.trStuck || b.trStuck) return false;
    if (F.turn === b) { const c = a; a = b; b = c; }
    if (F.turn === a && F.phase === 'menu') { const n = b.next; b.next = F.now - 1e-6; a.next = Math.max(n, F.now + 1e-6); a.tsFx = { i: TURN_STEPS.length, fr: '' }; F.turn = null; F.phase = 'gap'; F.gapT = F.t + 0.75; D.now = true; }          // (what their turn started with has been paid already)
    else { const n = a.next; a.next = b.next; b.next = n; }
  } else if (what === 'fx') { const A = trBad(a), B = trBad(b), both = A.filter(k => B.includes(k)); if (!A.length && !B.length) return false; D.ids = A.concat(B); const go = A.filter(k => !both.includes(k)), come = B.filter(k => !both.includes(k)); trMoveFx(a, b, go); trMoveFx(b, a, come); D.go = go; D.come = come; }
  else if (what === 'focus') { if (a.focus == null || b.focus == null) return false; const n = a.focus; a.focus = b.focus; b.focus = n; }
  else if (TR_THINGS[what]) TR_THINGS[what].go(F, a, b); else return false;
  fightEmit(F, 'trSwap', D); for (const u of F.units) { const K = KITS[u.kind]; if (!u.down && K.trAfter) K.trAfter(F, u, a, b, what); } return true;
}
const TR_THINGS = {};
// ---------------------------------------------------------------- the party's own
const trCan = (F, u) => !!(trOn(F) && F.tr.free && u && u.side === 'hero' && !u.down && F.phase === 'menu' && F.turn === u && !F.script && trPals(F, u).length);
const trPals = (F, u) => F.living('hero').filter(h => h !== u && !h.off && !fxHelpless(h));
function trWho(F, u, what) {
  if (what === 'turn') return u.trStuck ? [] : trPals(F, u).filter(h => !h.trStuck); if (what === 'fx') return trPals(F, u).filter(h => trBad(u).length || trBad(h).length); if (what === 'focus') return trPals(F, u).filter(h => h.focus !== u.focus);
  const T = TR_THINGS[what]; return T ? trPals(F, u).concat(T.foes ? F.living('enemy').filter(e => !e.off && !e.passive) : []).filter(h => T.can(F, u, h)) : [];
}
function trDo(F, what, who) { const u = F.turn; if (!trCan(F, u) || !trWho(F, u, what).includes(who)) return false; F.tr.free = false; F.inputs.push([F.t, 'trade']); return trSwap(F, u, who, what); }

// ---------------------------------------------------------------- theirs
// what it would ask of h: { what, give, take, words }. null: nothing worth a handshake
function trTerms(F, e, h, want) {
  const bad = trBad(e), good = trGood(h), L = [];
  if (bad.length) { const g = bad[Math.floor(F.tr.rng() * bad.length)], t = good.length ? good[0] : null; L.push({ what: 'fx', give: g, take: t, words: 'MY ' + TR_NAME[g] + ' FOR YOUR ' + (t ? TR_NAME[t] : 'FOCUS') }); }
  if (h.next < e.next - 1e-6 && !h.trStuck && !(KITS[e.kind].boss)) L.push({ what: 'turn', words: 'MY PLACE FOR YOURS' });
  if (h.focus >= 2) L.push({ what: 'focus', words: 'A FISH FOR YOUR FOCUS' });
  return L.find(q => q.what === want) || L[Math.floor(F.tr.rng() * L.length)] || null;
}
function trDeal(F, by, to, what) {
  if (!trOn(F) || !by || !to || by.down || to.down || F.tr.deal) return false; const T = trTerms(F, by, to, what || KITS[by.kind].trFav); if (!T) return false; F.tr.deal = Object.assign({ by, to }, T); return true;
}
function trShaken(F, g, D) {
  const { by, to, what, give, take } = D, gain = (u, n) => fightGain(u, n);
  if (by.down || to.down || g === 'good') return;
  if (g === 'clean') {
    if (what === 'turn') { fightPush(F, by, 0.4); to.next = Math.max(F.now + 1e-6, Math.min(to.next, to.next - (100 / to.spd) * 0.35)); }
    else { const mine = trGood(by); if (mine.length) trMoveFx(by, to, mine.slice(0, 1)); else gain(to, 2); if (give && by.fx && by.fx[give] && by.fx[give].n > 0) by.fx[give].n++; }
  } else if (what === 'turn') { const n = by.next; by.next = to.next; to.next = n; }
  else { if (what === 'fx') { trMoveFx(by, to, [give]); if (take) trMoveFx(to, by, [take]); else to.focus = Math.max(0, to.focus - 2); } if (what === 'focus') { to.focus = Math.max(0, to.focus - 2); to.trFish = (to.trFish || 0) + 1; const n = Math.min(to.hpMax - to.hp, Math.ceil(to.hpMax * 0.03)); if (n > 0) { to.hp += n; fightEmit(F, 'heal', { unit: to, heal: n }); } } }
}
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0.apply(this, arguments), on = !!def.trade || F.units.some(u => TR_KINDS.has(u.kind));
    F.tr = { on, free: on, left: 0, n: 0, wait: -1, skip: 1, deal: null, rng: makeRng((Math.imul((F.seed || 1) + 503, 2654435761)) >>> 0) }; F.tr.left = trRound(F);
    if (on && def.trFirst) trDeal(F, F.units.find(u => u.side === 'enemy'), F.units.find(u => u.side === 'hero'), def.trFirst); return F;
  };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const R = F.tr; if (!R || !R.on || F.over) return nt0(F);
    if (R.deal && !F.script) {
      const D = R.deal; R.deal = null;
      if (!D.by.down && !D.to.down && !D.to.off && !fxHelpless(D.to) && !fxHelpless(D.by) && !D.by.broken) {
        fightStart(F, D.to, 'trShake', D.to); const a = F.act; a.free = true; a.hasted = true; a.trDeal = D; let w; do w = Math.floor(R.rng() * TR_WAITS.length); while (w === R.wait); R.wait = w; for (const b of a.blows) b.L += TR_WAITS[w]; a.lastL += TR_WAITS[w];
        R.act = a; fightEmit(F, 'trOffer', { act: a, deal: D, at: a.blows[0].L }); return;
      }
    }
    if (--R.left < 0) {          // (a new round: the party can trade again, and somebody over there may have an idea)
      R.left = trRound(F) - 1; R.free = true; R.n++;
      if (R.skip > 0) R.skip--; else if (R.rng() < TR_CHANCE) { const E = F.living('enemy').filter(e => !e.off && !e.passive && !e.broken && !KITS[e.kind].trNo), H = F.living('hero').filter(h => !h.off && !fxHelpless(h) && h !== R.who); if (E.length && H.length) { const h = H[Math.floor(R.rng() * H.length)], e = E[Math.floor(R.rng() * E.length)]; if (trDeal(F, e, h)) { R.who = h; R.skip = 1; return fightNextTurn(F); } } }
    }
    return nt0(F);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b); if (!trOn(F) || !a.trDeal) return r; const g = b.grade === 'clean' ? 'clean' : b.grade === 'good' ? 'good' : 'miss';
    trShaken(F, g, a.trDeal); fightEmit(F, 'trDone', { grade: g, deal: a.trDeal }); return r;
  };
}
// ---------------------------------------------------------------- auto-battle and the test bots: the healer goes now if somebody needs her; a full Focus bar goes to whoever can spend it first
function trWant(F, u) {
  if (!trCan(F, u) || (F.tr.saw === F.stats.turns)) return null; const H = F.living('hero'), low = H.some(h => h.hp < h.hpMax * 0.35), P = trWho(F, u, 'turn'), he = P.find(h => h.kind === 'healer');
  if (low && he && u.kind !== 'healer' && he.focus >= 2) return ['turn', he];
  if (u.focus <= 1) { const f = trWho(F, u, 'focus').filter(h => h.focus >= 6).sort((a, b) => b.focus - a.focus)[0]; if (f && f.next > F.now + 60 / u.spd) return ['focus', f]; }
  const mine = trBad(u); if (mine.some(k => ['silence', 'weak', 'blind', 'confused', 'paralyze', 'frost'].includes(k))) { const f = trWho(F, u, 'fx').filter(h => trBad(h).length < mine.length && h.hp > h.hpMax * 0.5).sort((a, b) => b.next - a.next)[0]; if (f) return ['fx', f]; }
  return null;
}
{
  const bs0 = botStep;
  botStep = function (B) {
    const F = B.F, w = F.phase === 'menu' ? trWant(F, F.turn) : null;
    if (w) { if (B.trAt == null) B.trAt = F.t + 0.3; if (F.t < B.trAt) return; B.trAt = null; trDo(F, ...w); return; } B.trAt = null; return bs0(B);
  };
  if (typeof autoChoose === 'function') { const ac0 = autoChoose; autoChoose = function (F) { const w = trWant(F, F.turn); if (w && trDo(F, ...w) && F.phase !== 'menu') return { cmd: 'trade' }; return ac0(F); }; }
}
// to try the rule on its own: tools/film.html?fight=a5Trade (trFirst: what the enemy asks for straight away)
if (typeof FIGHTS !== 'undefined') { FIGHTS.a5Trade = { name: 'Trade', trade: true, field: 'raftmarket', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'quiet', x: 452, y: FIGHT_Y }] }; FIGHTS.a5Deal = Object.assign({}, FIGHTS.a5Trade, { trFirst: 'focus' }); }
if (typeof globalThis !== 'undefined' && globalThis.BM_LATE) { globalThis.BM_LATE(); globalThis.BM_LATE = null; }          // (Node loads beam-moves.js before the functions it adds to)
