'use strict';
// One new boon each for Ash, Celestia, Simon and Tess (docs/plan/106-items-every-fight.md, section 3; 2026-12-31).
//   Sheathe        his last attacks leave cuts on the enemies they hit. He uses Brace, puts the sword away, and they open
//   Held Note      the last press of a healing song can be held down, for more HP with every beat, until the note breaks
//   Formal Duel    the first enemy Simon attacks fights only him. Both hit each other harder until one of them falls
//   Pincushion     her arrows stay in the enemies. The next skill by Ash or Simon drives them in
// The rules come first and run in node too. What they look like is further down (BoFx).

Object.assign(FIGHT_MODS, {
  sheathe: 0,         // Sheathe: Brace deals this much of the damage of his last attacks again
  heldNote: 0,        // Held Note: each beat the last note is held heals this much of the target's max HP more
  formalDuel: 0,      // Formal Duel: the two deal this much more damage to each other
  pincushion: 0,      // Pincushion: each arrow driven in deals this much of her basic attack
});

// (a boon of one fighter is in the mods of the whole party: whose it is has to be asked)
const boHas = (F, u, key, kind) => (u && u.side === 'hero' && u.kind === kind ? modsOf(F, u)[key] || 0 : 0);

// ================================================================ Sheathe
// A cut is what one of his attacks did to one enemy (a skill or an ultimate too; not a counter, a follow-up or a pair move). Each enemy
// keeps the last SH.top of them. at: when the sword clicks home, seconds into the Brace; open: how long after that the cuts open.
const SH = { top: 3, at: 0.9, open: 0.1, out: 1.42, end: 1.72 };
const shSum = u => (u.shCuts || []).reduce((n, c) => n + c.dmg, 0);
const shHurt = (F, a, u) => Math.max(1, Math.round(shSum(u) * modsOf(F, a).sheathe));
const shOn = F => F.living('enemy').filter(u => !u.off && u.shCuts && u.shCuts.length);
function shCut(F, a, u, n) {
  if (!u || u.side !== 'enemy' || u.down || !(n > 0)) return;
  if (!a.shNo) a.shNo = F.shNo = (F.shNo || 0) + 1;
  const L = u.shCuts = u.shCuts || []; let c = L.find(q => q.no === a.shNo);
  if (!c) { c = { no: a.shNo, dmg: 0, t: F.t }; L.push(c); if (L.length > SH.top) L.shift(); }
  c.dmg += n;
}
function shOpen(F, a) {
  const u = a.actor, L = shOn(F), hits = L.map(t => { const n = t.shCuts.length, dmg = shHurt(F, u, t); t.shCuts = null; return Object.assign({ unit: t, n }, sigHit(F, t, dmg)); });
  if (hits.length) { fightEmit(F, 'boonHit', { unit: hits[0].unit, from: u, dmg: hits[0].dmg, kind: 'sheathe', hits, act: a }); fightBoon(F, u, 'sheathe'); }
}
{
  const A0 = upAfter; upAfter = function (F, a, b, c) {
    const u = a && a.actor;
    if (c && c.attacking && boHas(F, u, 'sheathe', 'hero') && !a.move.pair && !a.move.ally && !a.move.item) { shCut(F, a, b.struckU || a.target, c.dmg); for (const q of c.splash || []) shCut(F, a, q.unit, q.dmg); }
    return A0.apply(this, arguments);
  };
  const B0 = fightBrace; fightBrace = function (F, u) {
    const r = B0.apply(this, arguments), a = F.act;
    if (boHas(F, u, 'sheathe', 'hero') && a && a.actor === u && a.id === 'brace' && shOn(F).length) {
      a.move = MOVES.sheatheBrace; a.sheathe = { at: a.t0 + SH.at, done: false }; a.endT = a.t0 + SH.end;
      fightEmit(F, 'boonHit', { unit: u, from: u, dmg: 0, kind: 'shStart', act: a });
    }
    return r;
  };
  const U0 = fightUpdate; fightUpdate = function (F) {
    const a = F.phase === 'act' && F.act;
    if (a && a.sheathe && !a.sheathe.done && F.t >= a.sheathe.at) { a.sheathe.done = true; shOpen(F, a); }
    return U0.apply(this, arguments);
  };
}
if (MOVES.brace) MOVES.sheatheBrace = Object.assign({}, MOVES.brace, { who: 'hero', lead: [[0.34, 'shLow', 0.34, 'out'], [SH.at - 0.05, 'shStill', 0.4], [SH.at, 'shIn', 0.05, 'in'], [SH.out, 'shIn', 0.4], [SH.end, 'bracing', 0.3, 'out']], end: SH.end });

// ================================================================ Held Note
// Only on her songs that heal. The last answer pressed in time and not let go: from HN.free seconds after it the song waits (everything still
// to come in it is moved along, step by step: HN.creep is how much of its clock still runs), and every HN.beat seconds is one more beat.
// Let go: the heal lands as it would have, with the beats on top. After the last beat there are HN.over seconds left; then the note breaks.
const HN = { free: 0.12, beat: 0.42, top: 5, over: 0.38, creep: 0.05 };
const hnEnd = HN.beat * HN.top + HN.over;
// the last answer of a song of hers that heals, or null
function hnLast(F, a) {
  if (!a || !a.call || !a.move.song || !boHas(F, a.actor, 'heldNote', 'healer') || !upHeals(a.move) || !F.units.includes(a.actor)) return null;
  const n = a.call.length, b = a.blows[n - 1]; return b && b.def.answer && a.blows.slice(n).some(q => q.input === 'auto' && (q.def.heal || q.def.healParty)) ? b : null;
}
const hnHeld = (H, t) => Math.max(0, (H.end != null ? H.end : t) - H.t0);
// where the last note can still be, or is being, held
const hnOpen = (F, a) => !!a && !a.done && !a.hnPaid && !!hnLast(F, a);
function hnWait(a, dt) {
  a.t0 += dt; a.lastL += dt; if (a.answer0 != null) a.answer0 += dt; for (const c of a.call || []) c.t += dt; for (const b of a.blows) { b.L += dt; b.open += dt; } if (a.callKeys) for (const k of a.callKeys) k[0] += dt;
  if (a.str) a.str.t0 += dt;          // (a string of keys: its bar starts later too)
}
function hnStop(F, a, broke) {
  const H = a.hn; H.on = false; H.end = F.t; H.broke = !!broke; if (broke) H.n = 0;
  if (broke || H.n) fightEmit(F, 'boonHit', { unit: a.actor, from: a.actor, dmg: 0, kind: broke ? 'hnBreak' : 'hnLet', n: H.n, act: a });
}
{
  const P0 = fightPress; fightPress = function (F, p) {
    const a = F.phase === 'act' && !F.over ? F.act : null, last = a && a.actor && a.actor.side === 'hero' ? hnLast(F, a) : null;
    if (last && p.key === 'release') { a.hnDown = false; if (a.hn && a.hn.on) hnStop(F, a); }
    const r = P0.apply(this, arguments);
    if (last && p.key !== 'release' && last.pressT === p.t && last.grade && last.grade !== 'miss' && last.grade !== 'wrong') a.hnDown = true;
    return r;
  };
  const R0 = fightResolve; fightResolve = function (F, a, b) {
    const r = R0.apply(this, arguments);
    if (a && a.hnDown && !a.hn && a.actor.side === 'hero' && b === hnLast(F, a) && (b.grade === 'clean' || b.grade === 'good') && !a.done) a.hn = { t0: F.t + HN.free, n: 0, on: true, end: null, broke: false };
    if (a && a.hn && a.hn.n && !a.hnPaid && a.hnWho) {
      a.hnPaid = true; const heals = [];
      for (const h of a.hnWho) { if (h.down) continue; const n = Math.min(h.hpMax - h.hp, Math.ceil(h.hpMax * boHas(F, a.actor, 'heldNote', 'healer') * a.hn.n)); if (n > 0) { h.hp += n; heals.push({ unit: h, heal: n }); } }
      if (heals.length) { fightEmit(F, 'boonHit', { unit: heals[0].unit, from: a.actor, dmg: 0, kind: 'heldNote', heals, n: a.hn.n, act: a }); fightBoon(F, a.actor, 'heldNote'); }
    }
    return r;
  };
  // who the song healed (one ally; all of them while she is Kindled, or by Benediction)
  const A0 = upAfter; upAfter = function (F, a, b, c) {
    if (a && a.hn && a.hn.n && !a.hnWho && (b.def.heal || b.def.healParty)) a.hnWho = c && c.heals && c.heals.length ? c.heals.map(h => h.unit) : [b.struckU && b.struckU.side === 'hero' ? b.struckU : a.target];
    return A0.apply(this, arguments);
  };
  const U0 = fightUpdate; fightUpdate = function (F) {
    const a = F.phase === 'act' && F.act, H = a && a.hn;
    if (H && H.on) {
      if (F.t > H.t0) hnWait(a, STEP * (1 - HN.creep));
      const n = Math.min(HN.top, Math.floor(hnHeld(H, F.t) / HN.beat + 1e-6)); if (n > H.n) { H.n = n; fightEmit(F, 'boonHit', { unit: a.actor, from: a.actor, dmg: 0, kind: 'hnBeat', n, act: a }); }
      if (hnHeld(H, F.t) >= hnEnd) hnStop(F, a, true);
    }
    return U0.apply(this, arguments);
  };
  // the test bot lets go in the middle: on the third beat, or the first when it is clumsy
  const S0 = botStep; botStep = function (B) {
    const F = B.F, a = F.phase === 'act' && F.act, H = a && a.hn;
    if (H && H.on) { if (H.bot == null) H.bot = (B.r() < Math.max(0.5, B.o.skill || 0) ? 3.4 : 1.4) * HN.beat; if (hnHeld(H, F.t) >= H.bot) F.press('release', F.t); }
    return S0.apply(this, arguments);
  };
  // what is said at the foot of the screen (put on a healing song when she starts it: some of them load after this file)
  const say = (a, F) => (!a.call ? '' : a.hn && a.hn.on ? 'Keep holding. Let go before the red end' : a.hn ? '' : F.t < a.answer0 - 0.3 ? 'Listen to the bell, then repeat the rhythm' : 'Repeat the rhythm: Space or the left button on each note' + (hnLast(F, a) ? '. Hold the last one' : ''));
  const S1 = fightStart; fightStart = function (F, u) { const r = S1.apply(this, arguments), a = F.act; if (a && a.actor === u && !a.move.prompt && hnLast(F, a)) a.move.prompt = say; return r; };
  // the window lost its focus: no key goes up for the fight any more. (The same when a window of the game is opened over it: View.update below)
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('blur', () => { const F = typeof App !== 'undefined' && App.F, a = F && F.phase === 'act' && F.act; if (a && a.hn && a.hn.on) F.press('release', F.t); });
}

// ================================================================ Formal Duel
// F.duel: { who (Simon), foe, k, on, t0, B }. It starts with the first attack of his own on an enemy (not a pair move, nor the
// hit he runs in with: the game aims that one) and lasts until one of the two falls; there is one a fight. FD.B: how much later that first attack comes, for the salute and the glove.
const FD = { B: 1.05, throwT: 0.5, slap: 0.74, floor: 1 };
const duelHere = D => !!D && D.on && !D.who.down && !D.foe.down && !D.who.off && !D.foe.off && D.who.id >= 0;          // (his id is -1 on the bench: the duel waits for him)
function duelStart(F, a, k) {
  const m = a.move, u = a.actor, foe = a.target, slow = !(m.ult || m.scene || m.combo || m.song || a.pc), D = F.duel = { who: u, foe, k, on: true, t0: F.t, B: slow ? FD.B : 0, act: a };
  for (const q of [u, foe]) Object.defineProperty(q, 'boDuel', { value: D, enumerable: false, configurable: true, writable: true });
  if (slow) { a.up0 = a.t0; a.duelIn = true; hnWait(a, FD.B); }
  fightEmit(F, 'boonHit', { unit: foe, from: u, dmg: 0, kind: 'duel', D, act: a }); if (!slow) { D.named = true; fightBoon(F, u, 'formalDuel'); }
}
{
  const S0 = fightStart; fightStart = function (F, u) {
    const r = S0.apply(this, arguments), a = F.act, k = boHas(F, u, 'formalDuel', 'duelist'), m = a && a.move;
    if (k && !F.duel && a.actor === u && !m.ally && !m.item && !m.pair && !m.comeIn && (m.blows || []).length && a.target && a.target.side === 'enemy' && !a.target.off && !a.target.down) duelStart(F, a, k);
    return r;
  };
  const T0 = upTaunter; upTaunter = function (F, pool) { const D = F.duel; return D && F.turn === D.foe && duelHere(D) && (pool || F.units).includes(D.who) ? D.who : T0.apply(this, arguments); };
  const D0 = fightDamage; fightDamage = function (from, to) {
    const n = D0.apply(this, arguments), D = from && to && from.side !== to.side && from.boDuel; return D && D === to.boDuel && duelHere(D) ? Math.round(n * (1 + D.k)) : n;
  };
  const U0 = fightUpdate; fightUpdate = function (F) {
    const D = F.duel;
    if (D && D.on) { if (!D.named && F.t >= D.t0 + FD.slap) { D.named = true; fightBoon(F, D.who, 'formalDuel'); } if (D.who.down || D.foe.down) { D.on = false; D.end = F.t; } }
    return U0.apply(this, arguments);
  };
}

// ================================================================ Pincushion
// u.boPins: how many of her arrows are in an enemy. Every arrow of hers that does damage stays in, on every enemy it hits, and so does a
// follow-up's. The first hit of the next skill by Ash or Simon drives in all that the enemy holds: each is k of her basic attack, and twice
// that when there are PN.top of them.
const PN = { top: 8, full: 2 };
// Which blows are an arrow going in, for the moves that do not say so themselves (def.arrow), or say it of something else. What she sends that
// is no arrow (the hawk, the herd, the bell, a rope, a tree) leaves none, and neither does the extra hit at the end of a clean move.
const PN_IN = { arrowRain: [1, 2, 3], piercingShot: [0], tetherShot: [0, 1], burrowShot: [1], popFly: [2], rimeCoffin: [0], stillSecond: [1, 2, 3, 4], ventShot: [0], deepWater: [0], sideDoor: [4], allIveGot: [0, 1, 2, 3, 4, 5, 6, 7], longShot: [1], inArcher: [0, 1], wingbeat: [] };
const pnArrow = (a, b) => !b.fin && (PN_IN[a.id] ? PN_IN[a.id].includes(b.i) : !!b.def.arrow);
const pnBase = () => MOVES[KITS.archer.basic].blows.reduce((n, b) => n + (b.str || 0), 0);
const pnTess = F => F.units.concat(F.bench || []).find(u => u.side === 'hero' && u.kind === 'archer');
const pnDmg = (F, t) => { const u = pnTess(F), k = boHas(F, u, 'pincushion', 'archer'), n = t.boPins || 0; return k && n ? fightDamage(u, t, { str: pnBase() * k * n * (n >= PN.top ? PN.full : 1), arrow: true }, null, 1, F.K) : 0; };
const pnSkill = m => !!m && !m.ult && !m.pair && !m.ally && !m.item && (m.blows || []).length > 0;
const pnDrives = a => !!a && !a.ds && a.focusSpent != null && a.actor.side === 'hero' && (a.actor.kind === 'hero' || a.actor.kind === 'duelist') && pnSkill(a.move);
function pnAdd(F, u, t, at) {
  if (!t || t.side !== 'enemy' || t.down || (t.boPins || 0) >= PN.top) return;
  t.boPins = (t.boPins || 0) + 1; fightEmit(F, 'boonHit', { unit: t, from: u, dmg: 0, kind: 'pin', n: t.boPins, at: at || 0 });
}
// They go in as part of the blow, before the engine looks at who is still standing: a skill whose arrows fell its enemy ends there, as any
// other does. If the extra hit of a clean move is still to come, the enemy is kept for it (as the engine does with the blow itself).
function pnDrive(F, P, t) {
  const dmg = pnDmg(F, t), n = t.boPins, a = P.a; if (!dmg) return; t.boPins = 0; P.on = false; let r;
  if (dmg >= t.hp && finComes(a, P.b) && (t.hp > 1 || a.finHold) && !t.slips && !KITS[t.kind].leans && !KITS[t.kind].stare) { a.finHold = true; r = Object.assign(t.hp > 1 ? sigHit(F, t, t.hp - 1) : {}, { dmg, killed: false }); } else r = sigHit(F, t, dmg);
  P.on = true; P.hits.push(Object.assign({ unit: t, n }, r));
}
{
  const A0 = upAfter; upAfter = function (F, a, b, c) {
    const u = a && a.actor;
    if (c && c.attacking && !a.move.pair && !a.move.item && boHas(F, u, 'pincushion', 'archer') && pnArrow(a, b)) {
      const hit = [[b.struckU || a.target, c.evaded ? 0 : c.dmg], ...(c.splash || []).map(q => [q.unit, q.dmg])].filter(q => q[1] > 0).map(q => q[0]); for (const t of new Set(hit)) pnAdd(F, u, t);
    }
    return A0.apply(this, arguments);
  };
  // (only the blow's own damage counts, and only until the fight goes on to the next blow: not what other boons and gear add)
  const G0 = fightHurt; fightHurt = function (F, u, n) { const r = G0.apply(this, arguments), P = F.pnNow; if (P && P.on && n > 0 && P.a.bi === P.bi && u.side === 'enemy' && u.boPins && !u.down) pnDrive(F, P, u); return r; };
  const X0 = sigHit; sigHit = function (F) { const P = F.pnNow; if (!P || !P.on) return X0.apply(this, arguments); P.on = false; try { return X0.apply(this, arguments); } finally { P.on = true; } };
  // (shown just after the blow that did it)
  const R0 = fightResolve; fightResolve = function (F, a, b) {
    const was = F.pnNow, P = F.pnNow = pnDrives(a) && F.units.some(t => t.boPins) ? { a, b, bi: a.bi, on: true, hits: [] } : null, t = a && a.ds && boHas(F, a.actor, 'pincushion', 'archer') ? dsNext(F, a.target) : null; let r;
    try { r = R0.apply(this, arguments); } finally { F.pnNow = was || null; }
    if (P && P.hits.length) { fightEmit(F, 'boonHit', { unit: P.hits[0].unit, from: a.actor, dmg: P.hits[0].dmg, kind: 'pinIn', hits: P.hits, act: a }); fightBoon(F, pnTess(F), 'pincushion'); }
    if (t && b.dmg > 0) pnAdd(F, a.actor, t);          // (Don't Stop: each hit of hers there is one more arrow)
    return r;
  };
  const H0 = followHit; followHit = function (F, id, u, t, d, at) { const r = H0.apply(this, arguments); if (u && r && r.dmg > 0 && !r.killed && boHas(F, u, 'pincushion', 'archer')) pnAdd(F, u, t, (at || F.t) + ((FOLLOW[id] || {}).hit || 0)); return r; };
}

// ================================================================ the auto fighter
// What Brace does with the cuts there are, and what the arrows add to a skill on the enemy that holds them. (The duel it sees by itself: his
// damage to that enemy is higher. Held Note is a press: nobody else can hold it.)
if (typeof autoOptions === 'function') { const O0 = autoOptions; autoOptions = function (F) {
  const L = O0.apply(this, arguments), u = F.turn; if (!L || !u || u.side !== 'hero') return L;
  // (its own marks for an attack are higher than the damage alone: what these add is put on the same scale)
  const A = L.find(o => o.cmd === 'attack'), foe = A && F.units.find(t => t.id === A.target), scale = foe ? clamp(A.v / Math.max(1, autoBasic(F, u, foe)), 1, 3) : 1;
  if (boHas(F, u, 'sheathe', 'hero')) { const b = L.find(o => o.cmd === 'brace'), n = shOn(F).reduce((s, t) => s + Math.min(t.hp, shHurt(F, u, t)), 0); if (b && n) b.v = Math.max(0, b.v) + scale * n / clamp(F.delayOf ? F.delayOf(MOVES.brace, u) : 1, 0.5, 1); }          // (Brace is the shorter turn)
  if ((u.kind === 'hero' || u.kind === 'duelist') && F.living('enemy').some(t => t.boPins)) for (const o of L) {
    const m = o.cmd === 'skill' && MOVES[o.move]; if (!pnSkill(m)) continue; const T = m.all ? F.living('enemy').filter(t => !t.off) : F.units.filter(t => t.id === o.target && t.side === 'enemy'); for (const t of T) o.v += scale * Math.min(t.hp, pnDmg(F, t));
  }
  return !boHas(F, u, 'sheathe', 'hero') && !F.living('enemy').some(t => t.boPins) ? L : L.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0));
}; }

// ================================================================ the boons
if (typeof BOONS !== 'undefined') Object.assign(BOONS, {
  sheathe: { for: 'hero', tier: 2, set: true, name: 'Sheathe', text: "When {hero} uses Brace, every enemy is damaged again for 30% of what his last 3 attacks dealt to it.", mod: { sheathe: 0.3 } },
  heldNote: { for: 'healer', tier: 2, set: true, name: 'Held Note', text: 'The last press of a healing song can be held. Each beat heals 3% of max HP more, up to 15%. Held too long, the note breaks and the extra is lost.', mod: { heldNote: 0.03 } },
  formalDuel: { for: 'duelist', tier: 2, set: true, name: 'Formal Duel', text: 'The first enemy Simon attacks on his turn each fight aims its single-target attacks at him. Both deal 30% more damage to each other until one of them falls.', mod: { formalDuel: 0.3 } },
  pincushion: { for: 'archer', tier: 2, set: true, name: 'Pincushion', text: "Arrows from Tess stay in enemies, up to 8. The next skill by {hero} or Simon that hits drives them in: 12% of her basic attack's damage each, or 24% each with 8.", mod: { pincushion: 0.12 } },
});

// ================================================================ what it looks like
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // the salute: the thin blade up before his face, and down
  fdSteel(S, t) { S.swish(t, { dur: 0.2, f0: 2600, fp: 5200, f1: 4200, q: 2.2, gain: 0.12, peak: 0.5 }); S.ring(t + 0.05, { f: 2349, dur: 0.8, gain: 0.03, parts: [1, 2.32, 3.9], air: 0.9 }); S.swish(t + 0.5, { dur: 0.12, f0: 1500, fp: 3600, f1: 900, q: 1.3, gain: 0.16, peak: 0.6 }); },
  // his glove, slapping against it, and dropping
  fdSlap(S, t) { S.burst(t, { dur: 0.035, f: 1500, q: 0.7, gain: 0.5 }); S.burst(t + 0.008, { dur: 0.07, f: 620, q: 0.8, gain: 0.3 }); S.thump(t, { f0: 220, f1: 90, dur: 0.08, gain: 0.24 }); S.burst(t + 0.24, { dur: 0.05, f: 420, q: 0.7, gain: 0.12 }); },
  // an arrow staying in: a short knock of wood that hums
  pnStick(S, t, n = 1) { S.burst(t, { dur: 0.018, f: 1300, q: 1.6, gain: 0.16 }); S.tone(t, 0.14, { type: 'triangle', f0: 300 + 14 * n, f1: 270 + 14 * n, gain: 0.05, attack: 0.002 }); },
  // all of them driven in: the knocks run into each other under one deep blow, and the shafts crack
  pnDrive(S, t, n = 4) { S.thump(t, { f0: 160, f1: 42, dur: 0.24, gain: 0.34 + 0.05 * n }); for (let i = 0; i < n; i++) { S.burst(t + 0.011 * i, { dur: 0.022, f: 1700 - 90 * i, q: 1.4, gain: 0.2 }); S.tone(t + 0.011 * i, 0.09, { type: 'triangle', f0: 420 - 26 * i, f1: 180, gain: 0.05, attack: 0.002 }); } for (let i = 0; i < Math.ceil(n / 2); i++) S.burst(t + 0.1 + 0.035 * i, { dur: 0.03, f: 2300 - 210 * i, q: 2.4, gain: 0.1 }); if (n > 7) S.ring(t + 0.02, { f: 1175, dur: 0.9, gain: 0.035, parts: [1, 1.5, 2.7], air: 0.9 }); },
  // what is left of them, on the floor
  pnDrop(S, t, n = 3) { for (let i = 0; i < Math.min(6, n + 1); i++) S.burst(t + 0.05 * i + 0.02 * (i % 2), { dur: 0.025, f: 1000 + 170 * ((i * 3) % 5), q: 2.6, gain: 0.12 - 0.012 * i }); },
  // the note she holds: a little higher and fuller with every beat; the last one trembles
  hnTone(S, t, n = 0) { n = clamp(n, 0, 5); const f = sfxNote(587, [0, 2, 4, 7, 9, 11][n]), g = 0.036 + 0.006 * n; [1, 1.5, 2].forEach((m, i) => S.tone(t, 0.6, { type: i ? 'sine' : 'triangle', f0: f * m, f1: f * m * (n > 4 ? 1.03 : 1.003), gain: g / (1 + i), attack: 0.06 })); S.ring(t, { f: f * 2, dur: 0.5, gain: 0.016 + 0.004 * n, parts: [1, 2.76], air: 0.9 }); if (n > 4) for (let i = 0; i < 5; i++) S.tone(t + 0.07 * i, 0.06, { type: 'square', f0: f * 2.12, f1: f * 2.02, gain: 0.012, attack: 0.004 }); },
  hnLet(S, t, n = 1) { S.swish(t, { dur: 0.34, f0: 900, fp: 3800, f1: 2400, q: 1.1, gain: 0.1 + 0.02 * n, peak: 0.7 }); [0, 4, 7, 12].slice(0, 2 + Math.ceil(n / 2)).forEach((m, i) => S.ring(t + 0.24 + 0.03 * i, { f: sfxNote(1175, m), dur: 0.9, gain: 0.036, parts: [1, 2.01, 3.4], air: 0.9 })); },
  hnSnap(S, t) { S.burst(t, { dur: 0.02, f: 2100, q: 0.8, gain: 0.42 }); S.tone(t, 0.34, { type: 'sawtooth', f0: 1240, f1: 220, gain: 0.05, attack: 0.003 }); for (let i = 0; i < 5; i++) S.ring(t + 0.02 * i, { f: 1900 - 260 * i, dur: 0.2, gain: 0.03, parts: [1, 2.9], air: 0.4 }); S.thump(t, { f0: 200, f1: 70, dur: 0.14, gain: 0.3 }); },
  // the sword sliding home, and the click
  shSlide(S, t) { S.scrape(t, { dur: 0.44, f0: 900, f1: 2700, q: 9, gain: 0.06, flutter: 46, peak: 0.85 }); },
  shClick(S, t) { S.burst(t, { dur: 0.016, f: 2600, q: 1.6, gain: 0.42 }); S.thump(t, { f0: 180, f1: 70, dur: 0.08, gain: 0.3 }); S.ring(t, { f: 2349, dur: 0.6, gain: 0.034, parts: [1, 2.76, 5.4], air: 0.8 }); },
  // every cut opening at once
  shOpen(S, t) { S.burst(t, { dur: 0.03, f: 5600, type: 'highpass', gain: 0.24 }); S.swish(t, { dur: 0.22, f0: 5200, fp: 7600, f1: 900, q: 0.9, gain: 0.26, peak: 0.2 }); S.thump(t, { f0: 190, f1: 38, dur: 0.34, gain: 0.52 }); S.noise(t + 0.02, 0.44, { filter: 'bandpass', f0: 1500, f1: 420, q: 0.6, gain: 0.24, attack: 0.01 }); },
});
// colours a shape row by row: f(x, y) gives a colour or null
function boRuns(q, x0, y0, x1, y1, f) {
  x0 = Math.floor(x0); x1 = Math.ceil(x1); y0 = Math.floor(y0); y1 = Math.ceil(y1);
  for (let y = y0; y <= y1; y++) { let c0 = null, xs = x0; for (let x = x0; x <= x1 + 1; x++) { const c = x <= x1 ? f(x, y) : null; if (c === c0) continue; if (c0) { q.fillStyle = c0; q.fillRect(xs, y, x - xs, 1); } c0 = c; xs = x; } }
}
// is his sword in its sheath right now
const shAway = (a, t) => !!a && !!a.sheathe && t >= a.sheathe.at && t <= a.t0 + SH.out + 0.06;
const boMotion = () => typeof uiMotion !== 'function' || uiMotion();
// (kept in a list of their own and drawn after everything else: the moves of the party draw a front layer over what is in Fx, and wipe it)
const boFx = (kind, o) => { BoFx.list.push(Object.assign({ kind }, o)); };
const BoFx = {
  list: [],
  drawList(q, t) {
    for (const e of this.list) { const dt = t - e.t0; if (dt < 0 || dt >= e.life) continue; q.save(); try { FX_KINDS[e.kind](q, e, dt / e.life, dt, t); } finally { q.restore(); } }
    if (this.list.length) this.list = this.list.filter(e => t < e.t0 + e.life);
  },
  // the lines his cuts leave on a body: [how far from its middle, x and y, the angle, half the length]
  CUTS: [[0, 1, -0.62, 25], [-4, -6, 0.42, 21], [5, 7, -0.2, 22]],
  size(v) { return clamp(((v.art.hitX || 14) + (v.art.hitY || 25)) / 39, 0.8, 1.7); },
  // where his hand holds the hilt
  hilt(V, u) { return PartyFx.edgeAt(V, u).g; },
  // the still moment
  shStart(V, e) {
    const a = e.act, t0 = e.t, F = V.F, d = q => Math.max(0, t0 + q - F.t);
    V.boStill = { a, t0, t1: t0 + SH.at + SH.open };
    Sfx.play('whoosh', d(0.05), 0.6); Sfx.play('shSlide', d(SH.at - 0.44));
    shOn(F).forEach((u, i) => { const v = V.of(u); if (v) v.boCut = { n: u.shCuts.length, t0: t0 + 0.44 + i * 0.06, t1: t0 + SH.at + SH.open + i * 0.05 }; });
  },
  sheathe(V, e) {
    const F = V.F, a = V.of(e.from), t0 = e.t, d = q => Math.max(0, t0 + q - F.t), T = typeof rsWorn === 'function' && rsWorn() ? RS_SMEAR : HERO_SMEAR;
    Sfx.play('shClick', d(0)); Sfx.play('shOpen', d(SH.open));
    if (a) { const g = this.hilt(V, e.from); boFx('shGlint', { u: e.from, t0, life: 0.26 }); V.lights.push({ x: g.x, y: g.y, r: 26, col: [255, 236, 200], a: 0.35, t0, life: 0.16 }); }
    e.hits.forEach((h, i) => {
      const v = V.of(h.unit), T0 = t0 + SH.open + i * 0.05; if (!v) return; const k = this.size(v), c = this.mid(V, v);
      if (v.boCut) v.boCut.t1 = T0;
      this.CUTS.slice(0, h.n).forEach(([x, y, an, L], j) => boFx('shGash', { v, dx: c.x - v.x + x * k, dy: c.y - v.y + y * k, an, L: L * k * 1.16, w: (j ? 3 : 8.5) * k, T, seed: h.unit.id * 7 + j, t0: T0 + j * 0.03, life: 0.62 }));
      boFx('shFall', { x: c.x, y: c.y, k, floor0: v.y, n: boMotion() ? 10 + 6 * h.n : 6, T, seed: h.unit.id * 11 + 3, t0: T0 + 0.05, life: 0.8 });
      V.lights.push({ x: c.x, y: c.y, r: 46 * k, col: [255, 170, 90], a: 0.34, t0: T0, life: 0.24 });
      SigFx.struck(V, h, T0, e.from, 'taken', 1);
    });
    if (boMotion()) V.shake = { t0: t0 + SH.open, amp: 2.6 + 0.5 * e.hits.length, dir: 1, len: 0.22 };
  },
  // a cut that is still there: a hair of light across the body
  // the middle of the cuts, on the stage: where it is hit, or the middle of its picture if that is not on it
  mid(V, v) { const c = SigFx.body(V, v.u), m = this.spots(v).mid; return { x: v.x + (v.flip ? -1 : 1) * m[0], y: c.y + m[1] }; },
  line(q, v, c, k, n, on, al) {
    this.CUTS.slice(0, n).forEach(([dx, dy, an, L0], j) => {
      const L = L0 * k, cs = Math.cos(an), sn = Math.sin(an), top = on(j); if (top <= 0) return;
      for (let s = -L; s <= -L + 2 * L * Math.min(1, top); s++) sgPx(q, c.x + dx * k + cs * s, c.y + dy * k + sn * s, al.c(s / L, j), al.a(s / L, j));
    });
  },
  // while his cuts are on them: two or three faint scratches, a glint running down one of them now and then
  drawCuts(V, q, t) {
    const F = V.F;
    for (const v of V.vis) {
      const u = v.u; if (u.side !== 'enemy' || u.down || u.off || v.alpha <= 0.4 || !v.p) continue;
      if (!v.boCut && !(u.shCuts && u.shCuts.length)) continue; const k = this.size(v), c0 = this.mid(V, v), S = v.boCut;
      if (S && t >= S.t1) v.boCut = null; else if (S) {          // he has put it away: each cut shows, white, all the way across
        this.line(q, v, c0, k, S.n, j => (t - S.t0 - j * 0.05) / 0.07, { c: s => (Math.abs(s) < 0.75 ? '#ffffff' : '#ffd9a8'), a: () => 1 });
      } else if (u.shCuts && u.shCuts.length && t > u.shCuts[u.shCuts.length - 1].t + 0.5) {
        const g = boMotion() ? ((t * 0.55 + u.id * 0.37) % 1) * 5 - 1.4 : 9;
        this.line(q, v, c0, k * 0.5, u.shCuts.length, () => 1, { c: s => (Math.abs(s - g) < 0.3 ? '#ffffff' : Math.abs(s) < 0.6 ? '#ffb070' : '#a8402c'), a: s => (Math.abs(s - g) < 0.3 ? 1 : 0.62) });
      }
    }
  },
  // ---- Held Note: a string of light from her lantern to everyone she heals. It swings wider and burns brighter with every beat, a small note runs
  // along it on each, and near its end it goes red and shakes
  HN: ['#3a1c06', '#a8641c', '#f0b040', '#ffe49a', '#fffbe6'], HR: ['#2c0610', '#8a1626', '#e8402c', '#ff9468', '#ffe6d0'],
  hnTo(F, a) { const L = a.blows.some(b => b.def.healParty) || a.actor.kindled ? F.living('hero') : [a.target]; return L.filter(u => u !== a.actor || L.length === 1); },
  hnCurve(V, a, u) { const p = PartyFx.at(V, a.actor), c = SigFx.body(V, u), own = u === a.actor; return { x0: p.x, y0: p.y, x1: own ? c.x - V.dirOf(u) * 3 : c.x, y1: c.y - 4, h: own ? 34 : 16 + Math.abs(c.x - p.x) * 0.1, own }; },
  // how it swings at s (0 her lantern .. 1 them): pixels off its line
  hnOff(s, t, held, red) { const A = 1.2 + 1.1 * Math.min(5, held / HN.beat), j = red && boMotion() ? (hash2(Math.round(s * 26), Math.floor(t * 30), 5) - 0.5) * 9 * red : 0; return Math.sin(Math.PI * s) * (A * Math.sin(s * 15 - (boMotion() ? t * 17 : 3)) + j); },
  // the point at s, off pixels to the side of the line
  hnPt(C, s, off) {
    const H = C.h * (C.own ? 4 : 2.8), dx = C.x1 - C.x0 + (C.own ? Math.cos(Math.PI * s) * 63 : 0), dy = C.y1 - C.y0 - H * (1 - 2 * s), L = Math.hypot(dx, dy) || 1;
    return [lerp(C.x0, C.x1, s) + (C.own ? Math.sin(Math.PI * s) * 20 : 0) - dy / L * off, lerp(C.y0, C.y1, s) - H * s * (1 - s) + dx / L * off];
  },
  hnGlyph(q, x, y, T, al = 1) { for (const [i, j, c] of [[-2, 2, 2], [-1, 2, 3], [0, 2, 3], [-2, 3, 2], [-1, 3, 4], [0, 3, 3], [-1, 4, 2], [1, 2, 3], [1, 1, 3], [1, 0, 3], [1, -1, 3], [1, -2, 4], [1, -3, 4], [2, -3, 3], [3, -2, 3], [3, -1, 2]]) sgPx(q, x + i, y + j, T[c], al); },
  hnBeat(V, e) {
    const a = e.act, F = V.F, n = e.n, T = n >= HN.top ? this.HR : this.HN; Sfx.play('hnTone', 0, n); a.hn.at = a.hn.at || []; a.hn.at[n] = e.t;
    const p = PartyFx.at(V, a.actor); V.lights.push({ x: p.x, y: p.y, r: 24 + 5 * n, col: n >= HN.top ? [255, 120, 80] : [255, 214, 130], a: 0.24, t0: e.t, life: 0.34 }); void T; void F;
  },
  hnLet(V, e) { const a = e.act; Sfx.play('hnLet', 0, e.n); a.hn.show = { a, t0: e.t, how: 'let', n: e.n, held: hnHeld(a.hn, e.t) }; V.boNote = a.hn.show; },
  hnBreak(V, e) {
    const a = e.act; Sfx.play('hnSnap'); V.boNote = null; if (boMotion()) V.shake = { t0: e.t, amp: 1.6, dir: 0, len: 0.16 };
    this.hnTo(V.F, a).forEach((u, k) => { const C = this.hnCurve(V, a, u); boFx('hnSnap', { C, held: hnEnd, T: this.HR, seed: 5 + k * 9, t0: e.t, life: 0.6 }); }); V.num(a.actor, null, 0, 'NOTE BROKEN', 'slow', e.t + 0.04);
  },
  heldNote(V, e) { for (const h of e.heals) { V.num(h.unit, null, 0, '+' + h.heal, 'glow', e.t + 0.16); const c = SigFx.body(V, h.unit); boFx('hnBloom', { u: h.unit, x: c.x, y: c.y, n: e.n, T: this.HN, seed: h.unit.id * 5 + 1, t0: e.t + 0.1, life: 0.8 }); } },
  // one string, from s0 to s1 of its length
  // (a string that sounds: it swings to both sides of its line at once, the far side darker)
  hnString(q, C, t, held, T, red, s0 = 0, s1 = 1) {
    const L = Math.hypot(C.x1 - C.x0, C.y1 - C.y0) + C.h * 1.6, n = Math.max(12, Math.round(L * 1.7)), w = held / HN.beat, P = [];
    for (let i = Math.round(n * s0); i <= n * s1; i++) { const s = i / n, o = this.hnOff(s, t, held, red), a = this.hnPt(C, s, o), b = this.hnPt(C, s, -o); P.push([Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1])]); }
    for (const p of P) { sgPx(q, p[2], p[3], T[2], 0.95); if (w > 1.9) sgPx(q, p[2] + 1, p[3], T[1], 0.9); }
    if (w > 0.9) for (const p of P) { sgPx(q, p[0] + 1, p[1], T[2]); sgPx(q, p[0], p[1] + 1, T[w > 2.9 ? 2 : 1]); if (w > 2.9) sgPx(q, p[0] - 1, p[1], T[2]); if (w > 3.9) { sgPx(q, p[0] + 1, p[1] + 1, T[2]); sgPx(q, p[0], p[1] - 1, T[1]); } }
    for (const p of P) sgPx(q, p[0], p[1], w > 1.9 ? T[4] : T[3]);
  },
  drawNote(V, q, t) {
    const F = V.F, a = F.act, H = a && a.hn, S = V.boNote;
    if (H && H.on && t > H.t0) {
      const held = hnHeld(H, t), w = held / HN.beat, red = clamp((w - 4) / 1.6, 0, 1), T = w > 4.55 && (!boMotion() || Math.floor(t * 12) % 2) || w >= 5 ? this.HR : this.HN;
      for (const u of this.hnTo(F, a)) { const C = this.hnCurve(V, a, u); this.hnString(q, C, t, held, T, w > 3.9 ? 0.25 + red : 0, 0, easeOut(clamp(held / 0.2, 0, 1)));
        for (let n = 1; n <= H.n; n++) { const k = (t - ((H.at || [])[n] || 0)) / 0.4; if (k < 0 || k >= 1) continue; const [x, y] = this.hnPt(C, k, this.hnOff(k, t, held, 0)); this.hnGlyph(q, Math.round(x), Math.round(y) - 6, T); } }
    } else if (S) {          // let go: the string runs into them, from her end
      const k = (t - S.t0) / 0.32; if (k >= 1 || k < 0 || S.a.actor.down) { if (k >= 1) V.boNote = null; return; }
      for (const u of this.hnTo(F, S.a)) { const C = this.hnCurve(V, S.a, u); this.hnString(q, C, t, S.held * (1 - 0.5 * k), this.HN, 0, k * k, 1); const [x, y] = this.hnPt(C, k * k, 0); for (let i = 0; i < 4 + S.n; i++) { const an = i / (4 + S.n) * TAU + t * 9; sgPx(q, x + Math.cos(an) * (3 + S.n * 0.6), y + Math.sin(an) * (3 + S.n * 0.6), this.HN[4]); } sgPx(q, x, y, '#ffffff'); sgPx(q, x + 1, y, '#ffffff'); }
    }
  },
  // the long tail of the last note, right of the bells: five beats, and the red end where it breaks
  drawTail(V, t) {
    const F = V.F, a = F && F.act; if (!a || !hnOpen(F, a) || (a.hn && !a.hn.on && t > a.hn.end + 0.7)) return; const last = hnLast(F, a); if (last.grade && !a.hn && !a.hnDown) return;
    const top = V.cueSpot(), n = a.call.length, span = a.call[n - 1].t - a.call[0].t, W = Math.max(40, span * 74), x0 = Math.round(top.x + W / 2) + 11, y = Math.round(top.y), B = 12, R = 12, H = a.hn, held = H ? hnHeld(H, t) : 0, w = H && H.broke ? 9 : held / HN.beat, on = !!H && (H.on || H.n > 0 || H.broke), g = UI.g;
    if (t < a.answer0 - 0.6 && !on) return;
    g.save(); const out = H && !H.on ? clamp((t - H.end - 0.4) / 0.3, 0, 1) : 0; g.globalAlpha *= (1 - out) * (on ? 1 : 0.85);
    const Wd = B * HN.top + R; uiBox(x0 - 3, y - 6, Wd + 6, 12, '#0a0607'); uiBox(x0 - 2, y - 5, Wd + 4, 1, on ? '#7a5a24' : '#4a3418');
    const hot = H && H.on && w >= 4, fl = hot && boMotion() && Math.floor(t * (w >= 5 ? 16 : 8)) % 2;
    for (let i = 0; i < HN.top; i++) { const x = x0 + i * B, f = clamp(w - i, 0, 1), lit = H && H.n > i; uiBox(x, y - 2, B - 1, 4, '#2a1c10'); if (f > 0) uiBox(x, y - 2, Math.round((B - 1) * f), 4, H.broke ? '#6a2a24' : i === 4 || fl ? '#ff8a4a' : '#f0b040'); uiBox(x + B - 2, y - 4, 2, 8, lit ? (H.broke ? '#8a3a30' : '#fffbe6') : '#6a4c22'); }
    const rx = x0 + B * HN.top; for (let i = 0; i < R; i++) uiBox(rx + i, y - 3, 1, 6, (i + 0) % 4 < 2 ? (fl ? '#ff5a3a' : '#b8281e') : '#5c1012');
    if (H && H.on) { const X = x0 + Math.min(Wd - 1, Math.round(w <= HN.top ? w * B : B * HN.top + (held - HN.beat * HN.top) / HN.over * R)); uiBox(X - 1, y - 6, 3, 12, '#0a0607'); uiBox(X, y - 6, 1, 12, '#ffffff'); }
    const word = !on ? 'HOLD' : H.broke ? 'BROKEN' : !H.on ? '+' + H.n * 3 + '%' : w >= 4.6 ? 'LET GO' : H.n ? '+' + H.n * 3 + '%' : 'HOLD';
    uiText(word, x0 + Math.round(Wd / 2), y - 10, { color: H && H.broke ? '#ff8a6e' : word === 'LET GO' ? (fl ? '#ffffff' : '#ff8a6e') : on ? '#ffe49a' : '#b9a27a', edge: 'line', align: 'center', track: 1 }); g.restore();
  },
  // ---- Formal Duel: he salutes and throws his glove at it. The glove stays on the floor before it for as long as the duel lasts, and a line of
  // chalk is drawn before each of the two
  FG: { w: '#d6cde2', l: '#a196bc', d: '#6a5e8c', k: '#1e1630', v: '#7a4cc8', V: '#4c2c88', g: '#d8a848' },
  GLOVE: ['..w.w.w..', '..w.w.w.w', '..wlwlwlw', 'w.wlwlwwl', 'wdwwwwwwl', '.wwwwwwl.', '..wwwwld.', '..gvvvg..', '.vvvvvvV.', '.vVVVVVV.'],
  drawGlove(q, x, y, turn, T = this.FG) {          // turn: quarter turns
    const G = this.GLOVE, w = 9, h = 10, k = ((Math.round(turn) % 4) + 4) % 4, on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && G[j][i] !== '.', at = (i, j) => (k === 0 ? [i, j] : k === 1 ? [h - 1 - j, i] : k === 2 ? [w - 1 - i, h - 1 - j] : [j, w - 1 - i]);
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) if (!on(i, j) && (on(i + 1, j) || on(i - 1, j) || on(i, j + 1) || on(i, j - 1))) { const [a, b] = at(i, j); sgPx(q, x + a - 4, y + b - 5, T.k); }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on(i, j)) { const [a, b] = at(i, j); sgPx(q, x + a - 4, y + b - 5, T[G[j][i]]); }
  },
  duel(V, e) {
    const D = e.D, d = q => Math.max(0, e.t + q - V.F.t); V.boDuel = D; if (!D.B) return;
    Sfx.play('fdSteel', d(0.1)); Sfx.play('fdSlap', d(FD.slap)); boFx('fdSalute', { u: D.who, t0: e.t + 0.14, life: 0.36 });
    const v = V.of(D.foe); if (v) { boFx('fdPuff', { v, D, dir: V.dirOf(D.who), t0: e.t + FD.slap, life: 0.4, seed: 7 }); if (boMotion()) (V.boDue = V.boDue || []).push({ T: e.t + FD.slap, f: () => { v.hit = { t0: e.t + FD.slap, amp: 2.5, dir: V.dirOf(D.who), fl: 0.35 }; } }); }
  },
  // the glove in the air
  drawDuel(V, q, t) {
    const D = V.boDuel; if (!D || !D.B || !D.on) return; const s = t - D.t0, a = V.of(D.who), b = V.of(D.foe); if (s < FD.throwT || s >= FD.floor || !a || !b) return;
    const dir = V.dirOf(D.who), [x1, y1] = this.slapAt(V, D), x0 = a.x + dir * 12, y0 = a.y - 27, G = this.gloveAt(V, D);
    if (s < FD.slap) { const k = (s - FD.throwT) / (FD.slap - FD.throwT); this.drawGlove(q, Math.round(lerp(x0, x1, k)), Math.round(lerp(y0, y1, k) - 16 * 4 * k * (1 - k)), boMotion() ? k * 6 : 0); for (let i = 1; i < 5; i++) { const w = k - i * 0.05; if (w > 0) sgPx(q, lerp(x0, x1, w), lerp(y0, y1, w) - 64 * w * (1 - w), this.FG.l, 0.6 - 0.1 * i); } }
    else { const k = (s - FD.slap) / (FD.floor - FD.slap); this.drawGlove(q, Math.round(lerp(x1, G.x, k)), Math.round(lerp(y1, G.y, k * k) - 10 * 4 * k * (1 - k) * 0.4), boMotion() ? 6 + k * 3 : 1); }
  },
  slapAt(V, D) { const b = V.of(D.foe), c = SigFx.body(V, D.foe), st = b.st || {}, w = clamp((st.w || 40) * (st.sc || 1) * 0.26, 7, 26); return [c.x - V.dirOf(D.who) * w, c.y + 1]; },
  gloveAt(V, D) { const b = V.of(D.foe), st = b.st || {}, w = clamp((st.w || 40) * (st.sc || 1) * 0.42, 16, 40); return { x: Math.round(D.foe.x - V.dirOf(D.who) * (w + 8)), y: Math.round(D.foe.y + 3) }; },
  drawChalk(V, q, t) {
    const D = V.boDuel; if (!D || (!D.on && t > D.end + 0.5) || (!D.B && V.F.act === D.act)) return; const s = t - D.t0; if (D.on && !duelHere(D)) return;
    const out = D.on ? 1 : 1 - clamp((t - D.end) / 0.5, 0, 1), dir = V.dirOf(D.who), G = this.gloveAt(V, D), a = V.F.act, hot = D.on && a && !a.done && (a.actor === D.foe && a.target === D.who || a.actor === D.who && a.target === D.foe);
    if (s > 0.2 || !D.B) for (const [x, y, k] of [[D.who.x + dir * 19, D.who.y, 0], [G.x + dir * 9, G.y - 2, 1]]) {          // a stroke of chalk, across the way between them
      const g = D.B ? clamp((s - (k ? 0.95 : 0.2)) / 0.18, 0, 1) : 1; for (let i = 0; i < 15 * g; i++) { const h = hash2(i, k, 31); if (h < 0.1 || h > out) continue; const X = x + dir * (3 - i * 0.42), Y = y - 6 + i; sgPx(q, X, Y, hot ? '#ffffff' : this.FG.l, 0.9); sgPx(q, X + 1, Y, hot ? this.FG.v : this.FG.d, h > 0.3 ? 0.8 : 0.35); if (h > 0.8) sgPx(q, X - 1, Y, this.FG.d, 0.5); }
    }
    if (s >= FD.floor || !D.B) { if (out > 0.5 || boMotion() && Math.floor(t * 20) % 2) { for (let i = -4; i < 5; i++) sgPx(q, G.x + i, G.y + 5, '#0a0610', 0.45); this.drawGlove(q, G.x, G.y, 1); } }
  },
  // ---- Pincushion: her arrows, where they went in. Each has a place on the body that is worked out once from its picture and goes with it
  PT: { s: '#e0b070', S: '#8a5a30', k: '#2a1810', g: '#b8f0a0', G: '#4fa85a', D: '#1e5a38', w: '#f4ffe8' },
  // (worked out again when it changes its form, or when its picture gets much lower or taller: one that lies down, or gets up)
  spots(v) {
    const st = v.st || {}, sc = st.sc || 1, w = st.w || 0, h = st.h || 0, K = v.boKeep; if (K && K.art === v.art && h * sc > K.h * 0.6 && h * sc < K.h * 1.7) return K.out;
    const out = [], b = SigFx.body(View, v.u), up = v.y + (v.lift || 0), by = b.y - up, ox = st.ox || 0, oy = st.oy || 0; let d = null; try { if (w > 8 && h > 8) d = st.c.getContext('2d').getImageData(0, 0, w, h).data; } catch (e) { d = null; }
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 120, well = (x, y) => { const X = Math.round((x - ox) / sc), Y = Math.round((y - oy) / sc); return on(X, Y) && on(X + 2, Y) && on(X - 2, Y) && on(X, Y + 2) && on(X, Y - 2); };
    let cx = (v.flip ? -1 : 1) * (b.x - v.x), cy = by; const L = [];
    if (d) for (let y = 2; y < h - 2; y += 2) for (let x = 2; x < w - 2; x += 2) if (well(x * sc + ox, y * sc + oy)) L.push([x * sc + ox, y * sc + oy]);
    // (the place where it is hit is not always on it: a moth high in the air, one that lies in the mud. Then: its middle)
    if (L.length && !well(cx, cy)) { const mx = L.reduce((n, q) => n + q[0], 0) / L.length, my = L.reduce((n, q) => n + q[1], 0) / L.length; [cx, cy] = L.reduce((p, q) => (Math.hypot(q[0] - mx, q[1] - my) < Math.hypot(p[0] - mx, p[1] - my) ? q : p)); }
    const near = clamp(w * sc * 0.4, 10, 50), nh = clamp(h * sc * 0.3, 9, 36), id = v.u.id, put = (x, y, i) => out.push({ x, y: y - by, an: 0.12 + 0.62 * hash2(i, 5, id + 40) });
    for (let gap = clamp(Math.sqrt(near * nh) * 0.8, 8, 22); out.length < PN.top && gap > 0; gap -= 2) for (let i = 0; i < 70 && out.length < PN.top; i++) {
      const r = Math.sqrt(hash2(i, id, 61)), an = hash2(i, id, 62) * TAU, x = cx + Math.cos(an) * r * near, y = cy + Math.sin(an) * r * nh; if (out.some(o => Math.hypot(o.x - x, (o.y + by - y) * 1.4) < gap) || L.length && !well(x, y)) continue; put(x, y, i);
    }
    for (let i = 0; out.length < PN.top; i++) { const q = L.length ? L[Math.floor(hash2(i, id, 63) * L.length)] : [cx, cy]; put(q[0], q[1], i); }
    out.mid = [cx - (v.flip ? -1 : 1) * (b.x - v.x), cy - by]; if (d) v.boKeep = { art: v.art, h: h * sc, out }; return out;          // (not kept before there is a picture of it)
  },
  pinAt(V, v, p) { const b = SigFx.body(V, v.u); return [v.x + (v.flip ? -1 : 1) * p.x, b.y + p.y]; },
  // one arrow: its point at (x, y), and L pixels of it to be seen. an: which way it flew
  arrow(q, x, y, an, L, T = this.PT) {
    const c = Math.cos(an), s = Math.sin(an), P = []; for (let i = 0; i <= L; i++) P.push([Math.round(x - c * i), Math.round(y - s * i), i]);
    for (const [a, b] of P) { sgPx(q, a, b + 1, T.k, 0.9); sgPx(q, a, b - 1, T.k, 0.55); }
    const n = P.length; P.forEach(([a, b, i]) => { const e = n - 1 - i; if (e < 5 && L > 4) { if (e > 0) { sgPx(q, a, b - 1, e < 3 ? T.g : T.G); sgPx(q, a, b + 1, e < 3 ? T.G : T.D); if (e < 3) { sgPx(q, a, b - 2, T.G); sgPx(q, a, b + 2, T.D); } } sgPx(q, a, b, e ? T.w : T.k); } else sgPx(q, a, b, i % 4 === 3 ? T.S : T.s); });
  },
  pin(V, e) {
    const v = V.of(e.unit); if (!v) return; const S = this.spots(v), L = v.boPin = v.boPin || [], i = [...Array(PN.top).keys()].find(k => !L.some(p => p.i === k)), T = Math.max(e.t, e.at || 0); if (i == null || !S[i]) return;
    L.push(Object.assign({ i, T, dir: e.from ? Math.sign(v.x - V.of(e.from)?.x) || 1 : 1 }, S[i])); if (V.boStuck !== e.t) { V.boStuck = e.t; Sfx.play('pnStick', Math.max(0, T - V.F.t), e.n); }
  },
  drawPins(V, q, t) {
    for (const v of V.vis) {
      const L = v.boPin; if (!L || !L.length) continue; if (v.fallT != null && t >= v.fallT || v.u.down && t > (v.boGone = v.boGone || t) + 0.6) { v.boPin = null; const P = L.filter(p => p.T <= t); if (P.length && (v.alpha == null || v.alpha > 0.3)) { Sfx.play('pnDrop', 0.28, P.length); boFx('pnDrop', { P: P.map(p => [...this.pinAt(V, v, p), p.dir > 0 ? p.an : Math.PI - p.an]), y: v.u.y, seed: v.u.id + 3, t0: t, life: 1.5 }); } continue; }
      if (v.u.off || v.alpha != null && v.alpha < 0.4) continue;
      const S = this.spots(v); if (v.boOn !== S) { v.boOn = S; for (const p of L) Object.assign(p, S[p.i]); }
      for (const p of L) { const dt = t - p.T; if (dt < 0) continue; const [x, y] = this.pinAt(V, v, p), w = boMotion() ? 0.3 * Math.sin(dt * 70) * Math.exp(-dt * 11) : 0, an = (p.dir > 0 ? p.an : Math.PI - p.an) + w; this.arrow(q, x, y, an, 16); if (dt < 0.05) for (let k = -2; k < 3; k++) sgPx(q, x + k, y, '#ffffff'); }
    }
  },
  pinIn(V, e) {
    let top = 0; const a = V.of(e.from); e.hits.forEach(h => {
      const v = V.of(h.unit); if (!v) return; const L = (v.boPin || []).map(p => [...this.pinAt(V, v, p), p.dir > 0 ? p.an : Math.PI - p.an]); v.boPin = null; top = Math.max(top, h.n); const dir = Math.sign(v.x - (a ? a.x : 0)) || 1, c = SigFx.body(V, h.unit);
      if (L.length) boFx('pnIn', { L, n: h.n, dir, floor0: h.unit.y, seed: h.unit.id * 7 + 2, t0: e.t, life: h.n >= PN.top ? 0.95 : 0.75 });
      V.lights.push({ x: c.x, y: c.y, r: 30 + 5 * h.n, col: [196, 255, 170], a: 0.3, t0: e.t + 0.06, life: 0.22 }); SigFx.struck(V, h, e.t + 0.08, null, h.n >= PN.top ? 'counter' : 'taken', dir);
    });
    Sfx.play('pnDrive', 0.03, top); if (boMotion()) V.shake = { t0: e.t + 0.06, amp: 1.5 + 0.35 * top, dir: 1, len: 0.2 };
  },
  // the floor goes dark while everything is still
  drawStill(V, q, t) {
    const S = V.boStill; if (!S || S.a.actor.down || !boMotion()) return; if (t > S.t1 + 0.25) { V.boStill = null; return; }
    const al = Math.min(smooth(clamp((t - S.t0 - 0.12) / 0.3, 0, 1)), 1 - clamp((t - S.t1) / 0.12, 0, 1)) * 0.5; if (al <= 0) return;
    q.save(); q.globalAlpha = Math.round(al * 8) / 8; q.fillStyle = '#07040c'; q.fillRect(-400, -400, 1600, 1200); q.restore();
  },
};
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // the string snaps: its pieces fly apart and fall
  hnSnap(q, e, u, dt, t) {
    const C = e.C, n = 22; for (let i = 0; i < n; i++) { const s0 = i / n, h = hash2(i, e.seed, 1), g = hash2(i, e.seed, 2); if (u > 0.55 + 0.45 * h) continue; const [x, y] = BoFx.hnPt(C, s0, BoFx.hnOff(s0, e.t0, e.held, 1)), X = x + (h - 0.5) * 70 * dt, Y = y - 34 * g * dt + 190 * dt * dt, an = h * 6 + dt * (8 + 10 * g), L = 2.5 + 2 * g; for (let k = -L; k <= L; k++) sgPx(q, X + Math.cos(an) * k, Y + Math.sin(an) * k, u < 0.12 ? '#ffffff' : u < 0.45 ? e.T[3] : e.T[2]); }
  },
  // the beats she held, going into whoever it was for: small notes, down onto them one after another
  hnBloom(q, e, u, dt, t) {
    const v = View.of(e.u), x0 = v ? v.x : e.x; for (let i = 0; i < e.n; i++) { const k = (dt - i * 0.07) / 0.42; if (k < 0 || k >= 1) continue; const s = i % 2 ? 1 : -1, x = x0 + s * (12 - 8 * k) * (0.6 + 0.4 * Math.cos(k * 3)), y = e.y - 34 + 40 * k * k; BoFx.hnGlyph(q, Math.round(x), Math.round(y), e.T, k > 0.8 ? 0.6 : 1); }
  },
  // a gleam going up his blade as he holds it before his face
  fdSalute(q, e, u) { const E = PartyFx.edgeAt(View, e.u), k = clamp(u * 1.5, 0, 1), x = lerp(E.g.x, E.p.x, k), y = lerp(E.g.y, E.p.y, k), n = Math.round(6 * Math.sin(Math.PI * Math.min(1, u * 1.1))); for (let i = 0; i <= 10; i++) { const w = k - i * 0.05; if (w > 0) sgPx(q, lerp(E.g.x, E.p.x, w), lerp(E.g.y, E.p.y, w), i < 4 ? '#ffffff' : '#c9b4ff', 1 - i * 0.08); } for (let i = -n; i <= n; i++) { sgPx(q, x + i, y, Math.abs(i) < 2 ? '#ffffff' : '#c9b4ff'); if (Math.abs(i) < n - 1) sgPx(q, x, y + i, Math.abs(i) < 2 ? '#ffffff' : '#c9b4ff'); } },
  // the slap of the glove: a little chalk off it
  fdPuff(q, e, u, dt) { const [x0, y0] = BoFx.slapAt(View, e.D); for (let i = 0; i < 20; i++) { const h = hash2(i, e.seed, 1), g = hash2(i, e.seed, 2), an = Math.PI + (h - 0.5) * 2.6, sp = 40 + 90 * g; if (u > 0.5 + 0.5 * g) continue; const X = x0 + e.dir * Math.cos(an) * sp * dt, Y = y0 + Math.sin(an) * sp * dt + 30 * dt * dt; sgPx(q, X, Y, u < 0.3 ? '#ffffff' : '#cfc6e4'); if (g > 0.5) sgPx(q, X + 1, Y, '#8e82b4'); } },
  // the arrows going in: the shafts vanish into the body, and come out of its far side together as one fan of long green spikes. The feathers
  // and splinters drop
  pnIn(q, e, u, dt) {
    const T = BoFx.PT, full = e.n >= PN.top, N = e.L.length, S = e.S || (e.S = e.L.map(([x, y, an], i) => { const s = Math.cos(an) > 0 ? 1 : -1, rank = e.L.filter(p => p[1] < y || p[1] === y && p[0] < x).length, a2 = (N > 1 ? lerp(-0.42, 0.62, rank / (N - 1)) : 0.2) + (hash2(i, e.seed, 5) - 0.5) * 0.12; return { a: s > 0 ? a2 : Math.PI - a2, len: (full ? 78 : 40 + 4 * e.n) * (0.78 + 0.34 * hash2(i, e.seed, 4)), w: full ? 4.6 : 3.4 }; })), out = t => clamp((t - 0.26) / 0.3, 0, 1);
    for (const pass of [0, 1]) e.L.forEach(([x, y, an], i) => {          // (all the dark edges first, so they are one shape)
      const t = dt - i * 0.008, k = clamp(t / 0.06, 0, 1); if (k < 1) { if (pass) BoFx.arrow(q, x + Math.cos(an) * 8 * k, y + Math.sin(an) * 8 * k, an, Math.round(lerp(16, 3, k))); return; }
      const h = easeOut(clamp((t - 0.06) / 0.07, 0, 1)), g = out(t), A = S[i], c = Math.cos(A.a), sn = Math.sin(A.a); if (g >= 1) return; const L = A.len * h, j0 = A.len * g * g;
      for (let j = j0; j <= L; j += 0.7) {
        const f = j / A.len, w = A.w * Math.pow(1 - f, 0.75) * (1 - 0.6 * g) * Math.min(1, 0.35 + f * 5); for (let o = -w - 1.2; o <= w + 1.2; o += 0.7) { const X = x + c * j - sn * o, Y = y + sn * j + c * o, r = Math.abs(o) / Math.max(0.6, w); if (!pass) { if (r > 1 || w < 1) sgPx(q, X, Y, '#0c3420', 0.95); } else if (r <= 1) sgPx(q, X, Y, r < 0.34 ? (g < 0.4 ? '#ffffff' : T.w) : r < 0.7 ? T.g : T.G); }
      }
    });
    e.L.forEach(([x, y, an], i) => { const d2 = dt - 0.06 - i * 0.008; if (d2 < 0) return; for (let j = 0; j < 6; j++) { const g = hash2(j, i, e.seed), z = hash2(j, i, e.seed + 1); if (u > 0.55 + 0.45 * g) continue; const X = x - Math.cos(an) * 6 + (z - 0.7) * 110 * e.dir * d2, Y = Math.min(e.floor0 + 1, y - (20 + 60 * g) * d2 + 200 * d2 * d2); if (j < 3) { sgPx(q, X, Y, T.g); sgPx(q, X + 1, Y, T.G); sgPx(q, X + (g > 0.5 ? 1 : -1), Y - 1, T.G); } else { sgPx(q, X, Y, T.s); sgPx(q, X + 1, Y + (z > 0.5 ? 1 : 0), T.S); } } });
  },
  // the enemy is gone: they drop, bounce once and lie there a moment
  pnDrop(q, e, u, dt) {
    if (u > 0.8 && boMotion() && Math.floor(dt * 24) % 2) return; e.P.forEach(([x, y, an], i) => { const F0 = e.y - 1 + (i % 3) * 3, h = Math.max(1, F0 - y), tf = Math.sqrt(2 * h / 420), g = hash2(i, e.seed, 1), side = Math.cos(an) > 0 ? 1 : -1; let Y, a2, X = x - side * 14 * Math.min(dt, tf + 0.25) * (0.5 + g); if (dt < tf) { Y = y + 210 * dt * dt; a2 = an + side * dt * 3 * (g - 0.3); } else { const b = dt - tf, b1 = 0.24; Y = b < b1 ? F0 - 7 * (0.6 + g) * 4 * (b / b1) * (1 - b / b1) : F0; const a1 = an + side * tf * 3 * (g - 0.3), flat = side > 0 ? 0 : Math.PI; a2 = lerp(a1, flat + (g - 0.5) * 0.24, clamp(b / b1, 0, 1)); } BoFx.arrow(q, X, Y, a2, 16); });
  },
  // a cut opening: from a line to a long narrow wound of fire, white in the middle, torn at its edges, burning out from the ends
  shGash(q, e, u, dt, t) {
    const v = e.v, x0 = v.x + e.dx, y0 = v.y + e.dy, cs = Math.cos(e.an), sn = Math.sin(e.an), T = e.T, op = dt < 0.07 ? easeOut(dt / 0.07) : 1 - smooth((u - 0.2) / 0.8) * 0.92, L = e.L * (u < 0.35 ? 1 : 1 - 0.35 * (u - 0.35) / 0.65), W = Math.max(0.5, e.w * op), R = L + 4;
    boRuns(q, x0 - R, y0 - R, x0 + R, y0 + R, (x, y) => {
      const dx = x - x0, dy = y - y0, s = dx * cs + dy * sn; if (Math.abs(s) > L) return null; const o = Math.abs(dy * cs - dx * sn), f = 1 - (s / L) * (s / L), tear = 0.72 + 0.5 * hash2(Math.round(s / 2), dy * cs > dx * sn ? 1 : 2, e.seed), w = W * Math.pow(f, 0.8) * tear;
      if (o > Math.max(w, 0.6)) return null; const r = o / Math.max(w, 0.6);
      return dt < 0.05 ? (r < 0.6 ? '#ffffff' : T[1]) : u > 0.55 ? (r < 0.45 ? T[2] : T[3]) : r < 0.22 ? T[0] : r < 0.5 ? T[1] : r < 0.8 ? T[2] : T[3];
    });
  },
  // what comes out of them: embers, thrown a little and falling to the floor
  shFall(q, e, u, dt) {
    for (let i = 0; i < e.n; i++) {
      const s = hash2(i, e.seed, 1), w = hash2(i, e.seed, 2), an = -Math.PI * (0.1 + 0.8 * s), sp = 24 + 60 * w, x = e.x + (s - 0.5) * 22 * e.k + Math.cos(an) * sp * dt, y = Math.min(e.floor0 + 1, e.y + (w - 0.5) * 16 + Math.sin(an) * sp * dt + 170 * dt * dt); if (u > 0.5 + 0.5 * w) continue;
      sgPx(q, x, y, u < 0.25 ? e.T[0] : u < 0.55 ? e.T[1] : e.T[2]); if (w > 0.55 && u < 0.5) sgPx(q, x, y - 1, e.T[1]);
    }
  },
  // the hilt meeting the sheath: one small cross of light
  shGlint(q, e, u) { const n = Math.round(9 * (1 - u)), g = BoFx.hilt(View, e.u); for (let i = -n; i <= n; i++) { sgPx(q, g.x + i, g.y, Math.abs(i) < n * 0.4 ? '#ffffff' : '#ffd9a8'); if (Math.abs(i) < n * 0.7) sgPx(q, g.x, g.y + i, Math.abs(i) < n * 0.4 ? '#ffffff' : '#ffd9a8'); } },
});
// ---------------------------------------------------------------- his poses: low over the sword at his hip, and still
if (typeof GCH !== 'undefined' && GCH.poses && GCH.poses.flG) {
  const P = GCH.poses, G = P.flG;
  P.shLow = Object.assign({}, G);
  P.shStill = Object.assign({}, G, { crouch: G.crouch + 3, leanF: G.leanF + 0.05, hRf: G.hRf + 1 });
  P.shIn = Object.assign({}, G, { crouch: G.crouch + 5, leanF: G.leanF + 0.08, hRf: G.hRf - 7, hRu: G.hRu + 1 });
  // the sword is in its sheath from the click until he stands up again
  const L0 = ART.heroGC.live; ART.heroGC.live = function (v, p, t, act, a) {
    const r = L0.apply(this, arguments); if (!shAway(a, t)) return r;
    return Object.assign({}, r, { f: Object.assign({}, r.f, { sheathed: true }), key: r.key + '|sh' });
  };
}
// ---------------------------------------------------------------- their pictures
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // the sword half way out of its sheath, and the cut it left
    sheathe: [
      '............ww.', '...........wsS.', 'fF........wsS..', '.fEe.....wsS...', '..fEEe..wsS....', '...fFEewsS.....', '....fyyEEe.....', '....yGyFEEe....', '...bBgG.fFEe...', '..bBkg...fFEe..', '.bBk......fFEe.', 'cBk.........fF.', 'Bk.............', '...............', '...............',
    ],
    // a note, and the long line it is held for
    heldNote: [
      '...............', '.....yyy.......', '.....yGgggG....', '.....yG..ggG...', '.....yG...ggG..', '.....yG....gG..', '.....yG...gG...', '.....yG........', '..yyyyG........', '.ywyygG.yyygfff', '.yyyygG.yyggfFE', '.yyyggG.GGGGEEe', '..gggG.........', '...GG..........', '...............',
    ],
    // the glove he throws
    formalDuel: [
      '....n...n......', '...nnN.nnN.n...', '...nnN.nnNnnN..', '.n.nnN.nnNnnN..', 'nnNnnN.nnNnnN..', '.nnNnnnnnnnnN..', '.nnnnnnnnnnnN..', '..nnnnnnnnnN...', '...nnnnnnnNN...', '....nnnnNNN....', '....vVvVvVv....', '....gyggygG....', '...vvVVVVVXX...', '..vvVVVVVVXXX..', '...............',
    ],
    // the enemy she has shot full
    pincushion: [
      '.mM........Mm..', 'mmM.......cMmm.', 'MMc.......c.MM.', '...c..rr.c.....', '....crrrRc.....', '....rrRRRRR....', 'mM.rrRRRRRRR...', 'mmccrRRRRRRRccc', 'mM.rRRRRRRRR.mM', '...RRRRRRRRR...', '....RRRRRRR....', '...c.RRRRRc....', 'MMc.......c.MM.', 'mmM........cMmm', '.mM.........Mm.',
    ],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
// ---------------------------------------------------------------- the salute: the blade up before his face, down and out, and the glove from his other hand
if (typeof DUEL_POSES !== 'undefined' && typeof castPose === 'function') {
  const at = Object.assign({}, DUEL_POSES.idle, { adv: 0 }), P = DUEL_POSES;
  P.fdSalute = castPose(Object.assign({}, at, { ff: 3, fb: -3, drop: 0, lean: 0, tip: -3, rEx: 3, rEy: -16, rHx: 7, rHy: -22, wa: -88, lEx: -6, lEy: -17, lHx: -9, lHy: -12, wb: 120 }));
  P.fdBack = castPose(Object.assign({}, at, { ff: 4, fb: -5, drop: 1, lean: -3, tip: -4, rEx: 4, rEy: -15, rHx: 10, rHy: -13, wa: 32, lEx: -9, lEy: -21, lHx: -14, lHy: -25, wb: 160 }));
  P.fdThrow = castPose(Object.assign({}, at, { ff: 9, fb: -7, drop: 3, lean: 4, tip: 4, rEx: -4, rEy: -16, rHx: -8, rHy: -12, wa: 46, lEx: 8, lEy: -21, lHx: 15, lHy: -24, wb: -10 }));
  P.fdGard = castPose(Object.assign({}, at, { ff: 7, fb: -6, drop: 3, lean: 1, rEx: 3, rEy: -18, rHx: 9, rHy: -19, wa: -8, lEx: -7, lEy: -19, lHx: -11, lHy: -24, wb: 150 }));
  const K0 = actionKeys; actionKeys = function (a) {
    const K = K0.apply(this, arguments); if (!a.duelIn) return K; const t0 = a.up0, L = [[0.12, 'fdSalute', 0.14], [0.42, 'fdBack', 0.12], [0.52, 'fdThrow', 0.08, 'in'], [0.84, 'fdGard', 0.16]].map(k => ({ t: t0 + k[0], pose: k[1], in: k[2], ease: k[3] }));
    L.push(...K); if (K.move) L.move = K.move; for (const n of Object.keys(K)) if (!(n in L)) L[n] = K[n]; return L;
  };
}
// ---------------------------------------------------------------- what is on them, as icons to point at
if (typeof STATUS_ART !== 'undefined' && typeof unitStatuses === 'function') {
  const P = { r: '#ff7a4a', R: '#a02a20', w: '#fff4e0', s: '#c8d0e4', d: '#5c6480', v: '#9a6cf0', y: '#e8c468', b: '#c08a50', g: '#8fe07a', G: '#3f8a4a', k: '#1a1420', B: '#6a4a6a' }, S = (id, rows) => { STATUS_ART[id] = { pal: P, rows: rows.split('/') }; };
  S('boCut', '......w/.....wr/....wr./...wr../..wr.../.wR..../wR.....'); S('boDuel', 's.....s/.s...s./..s.s../...s.../.ys.sy./.vy.yv./v.....v'); S('boPins', 'gG...../.gbbbbw/gG...../......./gG...../.gbbbbw/gG.....');
  if (typeof Tips !== 'undefined') { const ta0 = Tips.add; Tips.add = function (x, y, w, h, title, body, gid, left) { return ta0.call(this, x, y, w, h, title, body, gid && /^bo[A-Z]/.test(gid) && !GLOSS[gid] ? null : gid, left); }; }          // (they have no page in the Glossary)
  const us0 = unitStatuses; unitStatuses = function (F, u) {
    const L = us0.apply(this, arguments); if (!F || !F.units || !u || u.down) return L; const add = (id, name, n, desc) => L.push({ id, icon: id, n, name, desc }), pc = k => Math.round(100 * k) + '%';
    if (u.side === 'enemy' && u.shCuts && u.shCuts.length) { const h = F.units.find(q => q.kind === 'hero' && q.side === 'hero'); if (h && boHas(F, h, 'sheathe', 'hero')) add('boCut', 'Sheathe', u.shCuts.length, `When ${KITS[h.kind].name} uses Brace, this enemy takes ${shHurt(F, h, u)} damage.`); }
    const D = u.boDuel; if (D && duelHere(D) && F.units.includes(D.who)) add('boDuel', 'Formal Duel', 0, u === D.foe ? `Aims its single-target attacks at ${KITS[D.who.kind].name}. The two deal ${pc(D.k)} more damage to each other.` : `${KITS[u.kind].name} and the enemy with this icon deal ${pc(D.k)} more damage to each other. It aims its single-target attacks at ${KITS[u.kind].name}.`);
    if (u.side === 'enemy' && u.boPins) { const n = pnDmg(F, u); if (n) add('boPins', 'Pincushion', u.boPins, `The next skill by ${KITS.hero.name} or ${KITS.duelist.name} that hits this enemy deals ${n} more damage.`); }
    return L;
  };
}
// ---------------------------------------------------------------- where they are drawn
if (typeof BoonPop !== 'undefined') { const e0 = BoonPop.event, MINE = { shStart: 1, sheathe: 1, hnBeat: 1, hnLet: 1, hnBreak: 1, heldNote: 1, duel: 1, pin: 1, pinIn: 1 }; BoonPop.event = function (V, e) { if (e.type !== 'boonHit' || !MINE[e.kind]) return e0.apply(this, arguments); BoFx[e.kind](V, e); }; }
if (typeof View !== 'undefined') {
  const safe = f => { try { f(); } catch (err) { console.error(err); } };
  const fl = View.drawAimFloor, rs = View.reset;
  // (put on last, when every script is there: a party move's own front layer wipes what was drawn before it)
  const top = () => { const df = View.drawFx; View.drawFx = function (q, t) {
    const a = this.F && this.F.act, off = this.bladeOff; let r;          // (in its sheath: no fire of his Heat and no embers along a blade that is not there)
    if (shAway(a, t)) { this.bladeOff = (u, T) => u === a.actor || !!off && !!off.call(this, u, T); try { r = df.apply(this, arguments); } finally { this.bladeOff = off; } } else r = df.apply(this, arguments);
    if (this.F) safe(() => { BoFx.drawCuts(this, q, t); BoFx.drawPins(this, q, t); BoFx.drawDuel(this, q, t); BoFx.drawNote(this, q, t); BoFx.drawList(q, t); }); return r; }; };
  if (typeof window === 'undefined' || document.readyState === 'complete') top(); else window.addEventListener('load', top);
  View.drawAimFloor = function (q, t) { const r = fl.apply(this, arguments); if (this.F) safe(() => { BoFx.drawStill(this, q, t); BoFx.drawChalk(this, q, t); }); return r; };
  const up = View.update; View.update = function (t) { const r = up.apply(this, arguments), D = this.boDue; if (D && D.length) this.boDue = D.filter(d => t < d.T || (d.f(), false)); const F = this.F, H = F && F.act && F.act.hn; if (H && H.on && !H.shut && typeof gameWindowOpen === 'function' && gameWindowOpen()) { H.shut = true; F.press('release', F.t); } return r; };
  View.reset = function () { BoFx.list = []; this.boStill = this.boNote = this.boDuel = this.boDue = this.boStuck = null; return rs.apply(this, arguments); };
  const ui = PartyFx.drawUI; PartyFx.drawUI = function (t) { const r = ui.apply(this, arguments); if (View.F) safe(() => BoFx.drawTail(View, t)); return r; };
}
