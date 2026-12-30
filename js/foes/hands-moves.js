'use strict';
// THE GIANT'S HANDS (area 3 act 2's boss, plan 54 section 2): moves, kits and test fights (data only; tools/check.js can load it in Node).
// Drawn in js/foes/hands.js, effects in hands-fx.js and hands-fx2.js. Every name of its own starts with hnd.
//
// THEIR RULES
//  - THEY COVER EACH OTHER. When one has a quarter less of its health left than the other, the stronger one closes over it, and every blow
//    meant for the weak one lands on the strong one until the strong one's next turn. Daze the one covering to open it. Or keep them even.
//  - THE LEFT IS OUT OF REACH (half from swords), unless the right is beaten, and then it has to come down.
//  - LIFTED. The Pointing (anything short of a perfect block or a dodge) and Flick (not blocked at all) leave a fighter hanging in the air through their next turn. Up there they can get
//    at the stump: double on the left hand. But swords only half reach the right, and the right doesn't reach for them either.
//  - THE FIST, once, at half of what the two have between them: shut in, the left outside and out of it. Three squeezes, each harder. HND_SPOT
//    of the right's health done to its palm before the third, and it bursts open, dazed.
//  - CLAP, once, at a quarter, if they are both still there.
//
//   hndDrum    Drum          Right  All four fingers lift in an order, then come down in that order, one on each of you (1.55, 2.05, 2.55) and the last hard (3.25).
//   hndFlick   Flick         Right  One finger hooked back against the thumb, shaking, right in front of you. Then it goes (1.9).
//   hndHammer  Hammer        Right  A fist, up off the top of the screen. Its shadow finds you. It comes down once (2.2).
//   hndStone   Written Stone Left   It writes a letter in the sky; the floor under each of you does as it is told (2.1, 2.65, 3.2).
//   hndSweep   Sweep         Right  The edge of the hand along the whole floor, one pass, nearest first (1.45, 1.95, 2.45).
//   hndPinch   Pinch         Right  Finger and thumb shut on one of you (1.4). Not blocked: up you go, and down you come (2.75).
//   hndWalk    Knuckle Walk  Right  It walks over you on two fingers, as a child's hand does (1.3, 1.85, 2.4), and hops on one (3.2).
//   hndPoint   The Pointing  Left   One finger at one of you, a thin line from it, and the sky comes down the line (1.85). Lifted.
//   hndRain    Written Rain  Left   It writes, and the water falling off the hills bends over you, a sheet each (2.2, 2.75, 3.3). Slow.
//   hndCradle  Cat's Cradle  Both   Chains strung between the two of them, slack, so you see where; then pulled tight one at a time (1.9, 2.4, 2.9, 3.6).
//   hndCoverR/L Cover        Either (no blow)
//   hndFist, hndSq1, hndSq2, hndSq3   The Fist   Right   hndClap   Clap   Both (1.8, 2.5, 3.2, 4.1).
Object.assign(MOVES, {
  hndDrum: {
    name: 'Drum', who: 'handR', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2,
    lead: [[0.4, 'hdCreep', 0.4], [1.2, 'hdOver', 0.5]],
    blows: [
      { at: 1.55, input: 'guard', wt: 7, str: 0.55, keys: [[0, 'hdOver', 0.1]] },
      { at: 2.05, input: 'guard', wt: 7, str: 0.55, keys: [[0, 'hdOver', 0.1]] },
      { at: 2.55, input: 'guard', wt: 7, str: 0.55, keys: [[0, 'hdOver', 0.1]] },
      { at: 3.25, input: 'guard', wt: 11, str: 0.85, big: true, keys: [[-0.24, 'hdOverUp', 0.29, 'out'], [0, 'hdOver', 0.2, 'in']] }],
    tail: [[0.5, 'hdOver', 0.2], [1.2, 'idle', 0.6]], end: 1.25,
  },
  hndFlick: {
    name: 'Flick', who: 'handR', ranged: true, delay: 1.2,
    lead: [[0.3, 'hdBack', 0.3], [0.85, 'hdFlA', 0.5], [1.15, 'hdFlHook', 0.26], [1.8, 'hdFlHold', 0.6]],
    blows: [{ at: 1.9, input: 'guard', wt: 14, str: 1.55, big: true, keys: [[0, 'hdFlGo', 0.06, 'in'], [0.16, 'hdFlUp', 0.16, 'out']] }],
    tail: [[0.7, 'hdFlUp', 0.2], [1.35, 'idle', 0.6]], end: 1.4,
  },
  hndHammer: {
    name: 'Hammer', who: 'handR', ranged: true, delay: 1.4,
    lead: [[0.32, 'hdOpen', 0.32, 'out'], [0.62, 'hdFist', 0.26], [1.2, 'hdHigh', 0.5], [1.95, 'hdHighB', 0.7]],
    blows: [{ at: 2.2, input: 'guard', wt: 18, str: 1.9, big: true, keys: [[0, 'hdDown', 0.2, 'in'], [0.12, 'hdSink', 0.1, 'out']] }],
    tail: [[0.75, 'hdSink', 0.2], [1.1, 'hdLift', 0.34], [1.75, 'idle', 0.6]], end: 1.8,
  },
  hndStone: {
    name: 'Written Stone', who: 'handL', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.3,
    lead: [[0.3, 'hlReady', 0.3], [1.62, 'hlReady', 0.2], [1.86, 'hlHold', 0.22, 'out']],
    blows: [
      { at: 2.1, input: 'guard', wt: 9, mag: 0.75, el: 'earth', keys: [[-0.14, 'hlHold', 0.1], [0, 'hlLift', 0.12, 'in']] },
      { at: 2.65, input: 'guard', wt: 9, mag: 0.75, el: 'earth', keys: [[-0.16, 'hlHold', 0.22], [0, 'hlLift', 0.14, 'in']] },
      { at: 3.2, input: 'guard', wt: 9, mag: 0.75, el: 'earth', big: true, keys: [[-0.16, 'hlHold', 0.22], [0, 'hlLift', 0.14, 'in']] }],
    tail: [[0.5, 'hlWipe', 0.36], [1.2, 'idle', 0.5]], end: 1.25,
  },
});
const HND_UPBY = 80, HND_LOWBY = 64, HND_COVER = 0.25, HND_SPOT = 0.075, HND_LIFT2 = 2;
{
  const G = (at, wt, o, keys) => Object.assign({ at, input: 'guard', wt, keys }, o);
  Object.assign(MOVES, {
    hndSweep: {
      name: 'Sweep', who: 'handR', ranged: true, spread: 'row', delay: 1.2,
      lead: [[0.4, 'hdFlat', 0.4], [1.0, 'hdSwBack', 0.5], [1.12, 'hdSwBack', 0]],
      blows: [G(1.45, 9, { str: 0.72 }, [[0, 'hdSwA', 0.32, 'in']]), G(1.95, 9, { str: 0.72 }, [[0, 'hdSwB', 0.32, 'lin']]), G(2.45, 11, { str: 0.8, big: true }, [[0, 'hdSwC', 0.32, 'lin'], [0.22, 'hdSwD', 0.22, 'out']])],
      tail: [[0.5, 'hdSwD', 0.1], [1.35, 'idle', 0.8]], end: 1.4,
    },
    hndPinch: {
      name: 'Pinch', who: 'handR', ranged: true, delay: 1.2, hndGrab: true,
      lead: [[0.5, 'hdPiUp', 0.5], [1.1, 'hdPiOver', 0.5]],
      blows: [G(1.4, 6, { str: 0.5, grab: true }, [[0, 'hdPiShut', 0.2, 'in'], [0.2, 'hdPiShut', 0]]),
        G(2.75, 14, { str: 1.35, big: true }, [[-0.45, 'hdPiHigh', 0.6], [-0.2, 'hdPiHigh', 0], [0, 'hdPiDown', 0.17, 'in'], [0.2, 'hdPiDown', 0]])],
      tail: [[0.5, 'hdPiUp', 0.4], [1.15, 'idle', 0.6]], end: 1.2,
    },
    hndWalk: {
      name: 'Knuckle Walk', who: 'handR', ranged: true, spread: 'row', delay: 1.2,
      lead: [[0.45, 'hdWalk', 0.45], [0.6, 'hdWalk', 0]],
      blows: [G(1.3, 8, { str: 0.6 }, [[0, 'hdWalk', 0]]), G(1.85, 8, { str: 0.6 }, [[0, 'hdWalk', 0]]), G(2.4, 8, { str: 0.6 }, [[0, 'hdWalk', 0]]), G(3.2, 12, { str: 0.85, big: true }, [[0, 'hdWalk', 0]])],
      tail: [[0.5, 'hdWalk', 0], [1.4, 'idle', 0.8]], end: 1.45,
    },
    hndPoint: {
      name: 'The Pointing', who: 'handL', ranged: true, delay: 1.0, lifts: 'clean',
      lead: [[0.5, 'hlPtUp', 0.5], [0.9, 'hlPt', 0.3], [1.6, 'hlPtB', 0.6]],
      blows: [G(1.85, 8, { mag: 1.0, big: true }, [[0, 'hlPtGo', 0.12, 'in'], [0.2, 'hlPtLift', 0.2, 'out']])],
      tail: [[0.6, 'hlPtLift', 0.2], [1.2, 'idle', 0.5]], end: 1.25,
    },
    hndRain: {
      name: 'Written Rain', who: 'handL', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.3,
      lead: [[0.3, 'hlReady', 0.3], [1.5, 'hlReady', 0.2], [1.8, 'hlPull', 0.26, 'out']],
      blows: [G(2.2, 7, { mag: 0.68, el: 'water', slow: 1 }, [[0, 'hlDrag', 0.34]]), G(2.75, 7, { mag: 0.68, el: 'water', slow: 1 }, [[-0.2, 'hlPull', 0.17], [0, 'hlDrag', 0.2]]), G(3.3, 8, { mag: 0.75, el: 'water', slow: 1, big: true }, [[-0.2, 'hlPull', 0.17], [0, 'hlDrag', 0.2]])],
      tail: [[0.5, 'hlWipe', 0.36], [1.2, 'idle', 0.5]], end: 1.25,
    },
    hndCradle: {
      name: 'Cat\'s Cradle', who: 'handL', ranged: true, spread: 'row', mix: true, delay: 1.4,
      lead: [[0.5, 'hlCrA', 0.5], [1.5, 'hlCrA', 0]],
      blows: [G(1.9, 8, { str: 1.1 }, [[0, 'hlCrB', 0.16, 'in'], [0.2, 'hlCrA', 0.2]]), G(2.4, 8, { str: 1.1 }, [[0, 'hlCrB', 0.16, 'in'], [0.2, 'hlCrA', 0.2]]), G(2.9, 8, { str: 1.1 }, [[0, 'hlCrB', 0.16, 'in'], [0.2, 'hlCrA', 0.2]]), G(3.6, 13, { str: 1.5, big: true }, [[-0.16, 'hlCrA', 0.3], [0, 'hlCrC', 0.14, 'in'], [0.24, 'hlCrC', 0]])],
      tail: [[0.6, 'hlCrA', 0.3], [1.2, 'idle', 0.5]], end: 1.3,
    },
    hndCoverR: { name: 'Cover', who: 'handR', ranged: true, delay: 0.5, hndCovers: true, lead: [[0.6, 'hdCover', 0.6], [1.0, 'hdCover', 0]], blows: [], tail: [], end: 1.05, stance: 'hdCover' },
    hndCoverL: { name: 'Cover', who: 'handL', ranged: true, delay: 0.5, hndCovers: true, lead: [[0.6, 'hlCover', 0.6], [1.0, 'hlCover', 0]], blows: [], tail: [], end: 1.05, stance: 'hlCover' },
    hndFist: {
      name: 'The Fist', who: 'handR', ranged: true, spread: 'row', delay: 0.9, hndShuts: true,
      lead: [[0.6, 'hdOpen', 0.6, 'out'], [1.1, 'hdOpen', 0], [1.5, 'hdAway', 0.4, 'in']],
      blows: [G(2.1, 9, { str: 0.6 }, [[0, 'hdAway', 0]]), G(2.6, 9, { str: 0.6 }, [[0, 'hdAway', 0]]), G(3.1, 9, { str: 0.6, big: true }, [[0, 'hdAway', 0]])],
      tail: [[0.8, 'hdAway', 0]], end: 1.4, stance: 'hdAway',
    },
    hndSq1: { name: 'Squeeze', who: 'handR', ranged: true, spread: 'row', mix: true, delay: 0.9, hndSq: 1, lead: [[0.3, 'hdAway', 0.3]], blows: [G(1.2, 8, { str: 0.55 }, [[0, 'hdAway', 0]]), G(1.7, 8, { str: 0.55 }, [[0, 'hdAway', 0]]), G(2.2, 8, { str: 0.6, big: true }, [[0, 'hdAway', 0]])], tail: [[0.5, 'hdAway', 0]], end: 0.9, stance: 'hdAway' },
    hndSq2: { name: 'Squeeze', who: 'handR', ranged: true, spread: 'row', mix: true, delay: 0.9, hndSq: 2, lead: [[0.3, 'hdAway', 0.3]], blows: [G(1.2, 9, { str: 0.75 }, [[0, 'hdAway', 0]]), G(1.7, 9, { str: 0.75 }, [[0, 'hdAway', 0]]), G(2.2, 9, { str: 0.8, big: true }, [[0, 'hdAway', 0]])], tail: [[0.5, 'hdAway', 0]], end: 0.9, stance: 'hdAway' },
    hndSq3: { name: 'Crush', who: 'handR', ranged: true, spread: 'row', mix: true, delay: 1.2, hndSq: 3, lead: [[0.3, 'hdAway', 0.3]], blows: [G(1.6, 12, { str: 1.3, big: true }, [[0, 'hdAway', 0]]), G(2.1, 12, { str: 1.3, big: true }, [[0, 'hdAway', 0]]), G(2.6, 14, { str: 1.45, big: true }, [[0, 'hdAway', 0]])], tail: [[0.5, 'hdAway', 0]], end: 1.7 },
    hndClap: {
      name: 'Clap', who: 'handR', ranged: true, spread: 'row', mix: true, delay: 1.5,
      lead: [[0.7, 'hdClOpen', 0.7], [1.5, 'hdClOpen', 0]],
      blows: [G(1.8, 11, { str: 1.0, big: true }, [[-0.2, 'hdClOpen', 0], [0, 'hdClShut', 0.18, 'in'], [0.12, 'hdClShut', 0]]), G(2.5, 11, { str: 1.0, big: true }, [[-0.2, 'hdClOpen', 0.32], [0, 'hdClShut', 0.18, 'in'], [0.12, 'hdClShut', 0]]), G(3.2, 11, { str: 1.0, big: true }, [[-0.2, 'hdClOpen', 0.32], [0, 'hdClShut', 0.18, 'in'], [0.12, 'hdClShut', 0]]), G(4.1, 16, { str: 1.5, big: true }, [[-0.24, 'hdClWide', 0.5], [0, 'hdClShut', 0.2, 'in'], [0.3, 'hdClShut', 0]])],
      tail: [[0.6, 'hdClOpen', 0.3], [1.5, 'idle', 0.8]], end: 1.55,
    },
  });
  MOVES.hndFlick.lifts = true;
}

// ---------------------------------------------------------------- the rules
const hndIs = u => !!u && (u.kind === 'handR' || u.kind === 'handL'), hndOf = (F, k) => F.units.find(u => u.kind === k) || null, hndUpNow = u => !!u && u.hndUp > 0;
const hndOther = (F, u) => { const o = hndOf(F, u.kind === 'handR' ? 'handL' : 'handR'); return o && !o.down ? o : null; }, hndShare = u => (u && !u.down ? u.hp / u.hpMax : 0);
const hndAll = F => { const L = F.units.filter(hndIs); return L.reduce((n, u) => n + Math.max(0, u.hp), 0) / Math.max(1, L.reduce((n, u) => n + u.hpMax, 0)); };
const hndBeh = (F, u) => F.units.find(q => hndIs(q) && !q.down && !q.broken && q.hndCov && q !== u && q !== null) || null;          // (who is covering u)
function hndPick(F, u, L) {
  const m = u.mem; m.n = (m.n || 0) + 1; const ago = k => (m['t_' + k] == null ? 99 : m.n - m['t_' + k]), K = L.filter(k => k !== m.last && ago(k) >= Math.min(3, L.length - 1)), P = K.length ? K : L.filter(k => k !== m.last).length ? L.filter(k => k !== m.last) : L, id = P[Math.floor(F.rng() * P.length)];
  m['t_' + id] = m.n; return (m.last = id);
}
function hndCovers(F, u) { const o = hndOther(F, u), m = u.mem; if (!o || o.broken || hndShare(u) - hndShare(o) <= HND_COVER || (m.covN != null && (m.n || 0) - m.covN < 2)) return false; m.covN = m.n || 0; return true; }
const HND_AI = {
  R(F, u) {
    const H = F.hnd, m = u.mem, row = F.living('hero').length > 1; if (H.fist) return 'hndSq' + Math.min(3, H.fist);
    if (!m.fist && hndAll(F) <= 0.58) { m.fist = 1; return 'hndFist'; } if (m.fist && !m.clap && hndAll(F) <= 0.25 && hndOther(F, u)) { m.clap = 1; return 'hndClap'; }
    if (hndCovers(F, u)) return 'hndCoverR'; return hndPick(F, u, row ? ['hndDrum', 'hndFlick', 'hndHammer', 'hndSweep', 'hndPinch', 'hndWalk'] : ['hndFlick', 'hndHammer', 'hndPinch', 'hndSweep']);
  },
  L(F, u) {
    if (hndCovers(F, u)) return 'hndCoverL'; const up = F.units.some(h => h.side === 'hero' && hndUpNow(h)), o = hndOther(F, u);
    return hndPick(F, u, ['hndStone', 'hndRain'].concat(up ? [] : ['hndPoint'], o && !o.broken ? ['hndCradle'] : []));
  },
};
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0.apply(this, arguments); if (!F.units.some(hndIs)) return F; F.hnd = { fist: 0, spot: 0, need: 0, needK: (arguments[0] || {}).hndNeed, base: F.units.map(u => u.y) };
    if (def.hndAt) for (const u of F.units) if (hndIs(u)) u.hp = Math.round(u.hpMax * (Array.isArray(def.hndAt) ? def.hndAt[u.kind === 'handR' ? 0 : 1] : def.hndAt)); if (def.hndUp) for (const u of F.units) if (def.hndUp.includes(u.kind)) { u.hndUp = 1; u.y -= HND_UPBY; fightEmit(F, 'hndUp', { unit: u }); } if (def.hndOnce) { const r = hndOf(F, 'handR'); if (r) r.mem.fist = 1; } return F;
  };
  // where everyone really is: a lifted fighter HND_UPBY up, the left hand lower once it is the only one
  const place = F => { const B = F.hnd.base, r = hndOf(F, 'handR'); F.units.forEach((u, i) => { if (B[i] == null) return; if (u.side === 'hero') u.y = B[i] - (hndUpNow(u) && !u.down ? HND_UPBY : 0); else if (u.kind === 'handL' && !u.down && r && r.down) u.y = B[i] + HND_LOWBY; }); };
  const down = (F, h, why) => { if (hndUpNow(h)) { h.hndUp = 0; fightEmit(F, 'hndDown', { unit: h, why }); } };
  const open = (F, how) => { const H = F.hnd, r = hndOf(F, 'handR'), l = hndOf(F, 'handL'); if (!H.fist) return; H.fist = 0; if (l) { l.off = false; l.next = Math.max(l.next, F.now + 60 / l.spd); } if (r) { r.stance = null; if (how === 'burst' && !r.down) { r.broken = true; r.skip = true; r.stag = r.stagMax; } } fightEmit(F, 'hndOpen', { unit: r, how }); };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (!F.hnd) return fs0(F, actor, moveId, target); const H = F.hnd;
    if (hndIs(actor)) {
      actor.hndCov = false; if (H.fist && actor.kind === 'handL') moveId = 'hndStone';
      const reach = F.living('hero').filter(h => !hndUpNow(h)), m = MOVES[moveId]; if (actor.kind === 'handR' && !m.hndShuts && !m.hndSq && reach.length && hndUpNow(target)) target = reach[Math.floor(F.aimRng() * reach.length)];
      if (m.hndShuts) { for (const h of F.units) if (h.side === 'hero') down(F, h, 'fist'); place(F); }
      const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor) return r;
      if (actor.kind === 'handR' && m.spread && !m.hndShuts && !m.hndSq && moveId !== 'hndClap' && reach.length) { let i = 0; for (const b of a.blows) if (hndUpNow(b.tgt)) b.tgt = reach[i++ % reach.length]; if (a.blows[0]) a.target = a.blows[0].tgt; }
      if (m.hndShuts) { const l = hndOf(F, 'handL'); H.fist = 1; H.spot = 0; H.need = Math.round(actor.hpMax * (H.needK || HND_SPOT)); H.by = a; if (l && !l.down) l.off = true; fightEmit(F, 'hndShut', { unit: actor }); }
      return r;
    }
    // (what is meant for the one behind lands on the one in front)
    const m = MOVES[moveId]; if (actor.side === 'hero' && hndIs(target) && !m.ally && (m.blows || []).length) { const c = hndBeh(F, target); if (c) { fightEmit(F, 'hndTook', { unit: c, was: target }); target = c; } }
    return fs0(F, actor, moveId, target);
  };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (!hndUpNow(from) || !hndIs(to)) return fd0(from, to, d, m, mul, K); if (to.kind === 'handR') return (d.str || 0) > (d.mag || 0) && !d.arrow && !d.shaft ? Math.max(1, Math.round(fd0(from, to, d, m, mul * 0.5, K))) : fd0(from, to, d, m, mul, K);
    const g = to.grounded; to.grounded = 1; const n = fd0(from, to, d, m, mul * HND_LIFT2, K); to.grounded = g; return n;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (!F.hnd) return fr0(F, a, b); const H = F.hnd, ok = b.grade === 'clean' || b.grade === 'good', mine = hndIs(a.actor), hp = H.fist && !mine ? hndOf(F, 'handR').hp : 0;
    if (mine && a.move.hndGrab && b.i === 0 && a.blows.length > 1 && ok) a.blows = [b];          // (got away: there is no second half)
    const r = fr0(F, a, b), T = b.tgt || a.target;
    if (mine && a.move.hndGrab && b.i === 0 && T && T.down && !a.done) { a.blows = [b]; a.done = true; a.endT = b.L + a.move.end; }
    if (mine && a.move.lifts && (a.move.lifts === 'clean' ? b.grade !== 'clean' && !(b.key === 'dodge' && ok) : !ok) && T && T.side === 'hero' && !T.down && !hndUpNow(T)) { T.hndUp = 1; fightEmit(F, 'hndUp', { unit: T, by: a.actor }); }
    return r;
  };
  const fh0 = fightHurt;          // (every way of being hurt counts toward the spot)
  fightHurt = function (F, u, dmg) { const h = u.hp, r = fh0(F, u, dmg), H = F.hnd; if (H && H.fist && u.kind === 'handR' && u.hp < h) { H.spot += h - u.hp; fightEmit(F, 'hndSpot', { unit: u, k: Math.min(1, H.spot / H.need) }); } return r; };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, H = F.hnd; if (!H || !a) return fe0(F); const u = a.actor, m = a.move, r0 = hndOf(F, 'handR'), l0 = hndOf(F, 'handL');
    if (l0 && l0.off && (!H.fist || !r0 || r0.down)) l0.off = false;          // (before the fight is counted won)
    const wasUp = hndUpNow(u) && u.side === 'hero', r = fe0(F);
    if (m.hndCovers && !u.down && !u.broken) { u.hndCov = true; fightEmit(F, 'hndCover', { unit: u }); }
    if (wasUp && !m.lifts) down(F, u, 'turn'); for (const h of F.units) if (h.down && h.hndUp) h.hndUp = 0;
    if (H.fist && r0) { if (r0.down) open(F, 'fell'); else if (H.spot >= H.need && !hndIs(u)) open(F, 'burst'); else if (m.hndSq === 3) open(F, 'done'); else if (m.hndSq) H.fist = m.hndSq + 1; }
    if (r0 && r0.down && l0 && !l0.down) l0.grounded = 99; for (const q of [r0, l0]) if (q && (q.broken || q.down)) { if (q.hndCov) fightEmit(F, 'hndUncover', { unit: q }); q.hndCov = false; if (q.stance !== 'hdAway') q.stance = null; } place(F); return r;
  };
  const fn0 = fightNextTurn;
  fightNextTurn = function (F) { const H = F.hnd; if (H && H.fist) { const l = hndOf(F, 'handL'), r = hndOf(F, 'handR'); if (l && r) l.next = Math.max(l.next, r.next + 0.01); } return fn0(F); };
  const sw0 = fightSwap; fightSwap = function (F, out, inn) { const r = sw0(F, out, inn); if (r && F.hnd && out) { if (out.hndUp) { inn.hndUp = out.hndUp; out.hndUp = 0; fightEmit(F, 'hndUp', { unit: inn, kept: true }); } } return r; };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'hndCov', name: 'Covered', icon: 'hndCov', short: 'The other hand is in front and takes the hits. Fill the other hand\'s stagger bar to open this one.', full: 'When one of the giant\'s hands has much less HP left than the other, the stronger hand closes over it. Attacks aimed at the weak hand land on the strong hand until the strong hand\'s next turn. Fill the strong hand\'s stagger bar to open it early, or keep both hands at about the same HP.' },
  { id: 'hndUp', name: 'Lifted', icon: 'hndUp', short: 'In the air through the next turn. Double damage to the Left Hand. Swords do half damage to the Right Hand.', full: 'The wound has hold of this fighter until the end of their next turn. From up there anyone can get at the Left Hand\'s stump, and does double damage to it. Swords do half damage to the Right Hand, and the Right Hand attacks whoever is still on the floor.' },
  { id: 'hndSpot', name: 'Cracked Palm', icon: 'hndSpot', unit: '%', short: 'Enough damage before the third squeeze opens the fist.', full: 'The Right Hand has closed round the whole party. It squeezes three times, harder each time. With enough damage to the cracked palm before the third squeeze, the fist bursts open and is Broken. The number is how much of that damage is done.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
if (typeof clbStatuses === 'function') {
  const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (!F.hnd || u.down) return; if (hndUpNow(u)) add('hndUp'); if (hndIs(u) && hndBeh(F, u)) add('hndCov'); if (u.kind === 'handR' && F.hnd.fist) add('hndSpot', Math.max(1, Math.floor(100 * Math.min(1, F.hnd.spot / F.hnd.need)))); };
  const a0 = clbAuto; clbAuto = function (F, u, id, m, t) { let v = a0(F, u, id, m, t); if (F.hnd && hndIs(t)) { if (hndUpNow(u) && t.kind === 'handL') v += 60; const o = hndOther(F, t); if (o && hndShare(t) > hndShare(o) + 0.08) v += 30; if (hndBeh(F, t)) v -= 60; } return v; };
}
KITS.handR = { name: 'The Right Hand', title: 'The Giant\'s Hands', art: 'handR', boss: true, halfBar: 2, hp: 22200, stats: { str: 72, mag: 62, def: 30, res: 22, spd: 31 }, stagger: 80, weak: ['water'], resist: ['fire'],
  moves: ['hndDrum', 'hndFlick', 'hndHammer', 'hndSweep', 'hndPinch', 'hndWalk', 'hndCoverR', 'hndFist', 'hndSq1', 'hndSq2', 'hndSq3', 'hndClap'], ai: (F, u) => HND_AI.R(F, u) };
KITS.handL = { name: 'The Left Hand', art: 'handL', boss: true, halfBar: 1, hp: 18000, stats: { str: 49, mag: 93, def: 22, res: 30, spd: 26 }, stagger: 70, weak: ['storm'], resist: ['fire'], aloft: 0.5, aloftStag: true,
  moves: ['hndStone', 'hndRain', 'hndPoint', 'hndCradle', 'hndCoverL'], ai: (F, u) => HND_AI.L(F, u) };
{
  const H = [{ kind: 'hero', x: 232, y: FIGHT_Y }]; FIGHTS.hands = { name: 'The Giant\'s Hands', field: 'tornedge', heroes: H, enemies: [{ kind: 'handR', x: 486, y: FIGHT_Y }, { kind: 'handL', x: 470, y: FIGHT_Y - 162 }] };
  if (typeof withParty === 'function') FIGHTS.handsParty = withParty(FIGHTS.hands, [{ kind: 'mage' }, { kind: 'duelist' }], []);
  // (for filming: half gone, the last quarter, one hand far weaker than the other)
  if (FIGHTS.handsParty) { const P = o => Object.assign({}, FIGHTS.handsParty, o); FIGHTS.handsHalf = P({ hndAt: 0.49 }); FIGHTS.handsBurst = P({ hndAt: 0.49, hndNeed: 0.004 });          // (films only: the palm gives early)
    FIGHTS.handsUp = P({ hndUp: ['hero', 'duelist'] }); FIGHTS.handsLate = P({ hndAt: 0.24, hndOnce: true }); FIGHTS.handsCovR = P({ hndAt: [0.95, 0.6] }); FIGHTS.handsCovL = P({ hndAt: [0.6, 0.95] }); }
}
