'use strict';
// THE JUGGLER's ultimate, EVERYTHING AT ONCE (docs/plan/72-the-far-secret-bosses.md, 3.6). The rules and the timing. The picture: juggler-ult.js.
//
//   THE BOW      the lamps come on, a string at a time, until there is a tent of light over the road. Everything she has goes straight up
//   THE STAIRS   it comes back down and she runs up it: each thing is kicked at somebody as she passes, and falls in its own time (JG_THING)
//   THE RUN      down behind the party, and back through them: each is thrown up into the air as she goes by. Nothing to press
//   THE RING     all of them, everything that's left and JU.more fresh out of the trunk, round and round over her head
//   DOWN         one at a time, whoever comes round to her: she catches them by the wrist, swings them round her and lets go, and they come down turning over.
//                (the ring's own speed bends so that each of them gets there just as she reaches out.) Blocked CLEAN they land well and bring something down with them
//   THE SWING    on a trapeze, by the knees, over the party's heads. She throws what is left: the slow things first, the knife last,
//                each as long before the end as it takes to fall, so that all of it lands AT ONCE, on everybody, with the trunk and her on top
//   THE BOW      and while she bows, everyone who caught something throws it at her
//
// What was caught on the way isn't there at the end: the last hit is as hard as what is left in it.

const JU = { bow: 0.3, thr: 1.35, leap: 2.5, k0: 2.95, kick: 0.4, down: 0.72, fly: 0.86, sw: 0.6, sw2: 0.92, per: 2.1, amp: 48, off: 0.62, volley: 2.1, vhit: 0.5, more: 3, least: 4 };
const JU_K = [[0.5, 0.5, 0.8, 0.5, 0.5, 0.8], [0.8, 0.42, 0.42, 0.9, 0.42, 0.6], [0.42, 0.85, 0.42, 0.6, 0.42, 0.85]], JU_D = [[0, 0.75, 1.85, 2.95], [0, 1.1, 2.15, 3.25], [0, 0.72, 1.95, 3.0]];
const JU_STR = { thing: 0.5, iron: 1, feather: 0.15, chair: 0.3, down: 0.6, all: 0.9, per: 0.14 };
const juIs = a => !!a && a.id === 'jgUlt' && !!a.ju;

// ---------------------------------------------------------------- the plan
function juPlan(F, a) {
  const u = a.actor, H = jgRow(F), solo = F.living('hero').length < 2, R = jgBeat(F, a, [0, 1, 2]), S = jgThings(u).map(o => [o, JG_THING[o.k].fly + F.rng() * 1.3]).sort((p, q) => q[1] - p[1]).map(q => q[0]).slice(0, solo ? 5 : 6);          // (the slow ones mostly first, so they're down before she is)
  const W = jgWho(F, a, Math.max(1, S.length)), out = [], clear = (t, g) => out.every(q => Math.abs(q.L - a.t0 - t) >= (q.tgt === g ? JG_NEAR : JG_GAP) - 1e-6), U = a.ju = { R, kicks: [], pops: [], downs: [] };
  let at = JU.k0, was = -9; S.forEach((o, i) => {
    const f = jgFlies(F, o.k); let r = Math.max(at, was + JU.kick); while (!f.every(x => clear(r + x, W[i]))) r += 0.05; was = r; at = r + JU_K[R][i % 6]; o.out = a; U.kicks.push({ o, r, g: W[i], how: 0 });
    f.forEach((x, j) => out.push(jgBlow(jgDef(o.k, { str: JU_STR[o.k] || JU_STR.thing, wt: o.k === 'iron' ? 9 : 4, jgSky: true, jg2: !!j }), a.t0 + r + x, W[i], { jgO: o, jgR: a.t0 + r, jgFly: x, jgHalf: j, jgLast: j === f.length - 1, jgWay: 'kick' })));
  });
  juHows(U, F); const lk = was > 0 ? was : JU.k0, lastL = Math.max(lk, ...out.map(b => b.L - a.t0)); U.land = lk + JU.down; U.D = Math.max(U.land + 0.5, lastL + 0.2);
  U.pops = H.slice().sort((p, q) => p.x - q.x || p.id - q.id).map((h, j) => ({ h, t: U.D + 0.3 + j * 0.42 })); U.C = U.pops[U.pops.length - 1].t + 0.42; U.r0 = U.C + 1.75;
  U.downs = U.pops.map((p, j) => ({ r: U.r0 + JU_D[R][j], h: p.h })); U.downs.forEach((d, j) => { const z = j === U.downs.length - 1, g = j ? d.r - U.downs[j - 1].r - 0.13 : 9; d.n = z && g >= JU.sw2 ? 2 : 1; d.c = d.r - (d.n > 1 ? JU.sw2 : Math.min(JU.sw, g)); d.L = d.r + JU.fly; out.push(jgBlow({ at: 0, input: 'guard', wt: 8, str: JU_STR.down, jg: 'hero', keys: [], juD: j }, a.t0 + d.L, d.h, { jgR: a.t0 + d.r, jgFly: JU.fly, jgLast: true })); });
  U.J = U.downs[U.downs.length - 1].L + 0.3; U.G = U.J + 0.88; U.X = U.G + JU.per; U.E = U.X + JU.off; a.jgEnd = U.E;
  for (const h of F.living('hero')) out.push(jgBlow({ at: 0, input: 'guard', wt: 13, str: JU_STR.all, big: true, crash: true, jg: 'all', keys: [] }, a.t0 + U.E, h, { jgLast: true }));
  jgLead(a, typeof juLead === 'function' ? juLead(U) : []); jgSet(F, a, out); const C = a.blows.filter(b => b.def.crash); for (const b of C) b.open = C[0].open;
}
// which way each is sent: never the same way twice running
const JU_HOW = ['Vol', 'Bik', 'Axe', 'Bak', 'Two', 'Spk'];
function juHows(U, F) { const L = JU_HOW.slice(0, 5); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } U.kicks.forEach((k, i) => { k.how = i === U.kicks.length - 1 && i > 1 ? 'Spk' : L[i % 5]; }); }
// THE RING. Where slot i of n is, q seconds after she starts back through them: up on the party's side, over, and down behind her; slower over the top, quicker
// through her hands. U.turn is how far round it is by then: her own beat, bent a little so whoever is next is at her hands at the moment she reaches for them
const JU_RING = { x: 350, y: 152, rx: 92, ry: 90 }, juTurn = q => 0.3 * q + 0.055 * q * q, JU_CATCH = 0.4414;          // (how far round they are when she can reach them, in turns from the top)
function juSlot(i, n, q, U) { const th = TAU * (i / n + (U && U.turn ? U.turn(Math.max(0, q)) : juTurn(Math.max(0, q)))), f = th - 0.28 * Math.sin(th); return { x: JU_RING.x + JU_RING.rx * Math.sin(f), y: JU_RING.y - JU_RING.ry * Math.cos(f), f }; }
function juBend(U, blows) {          // (who she catches, in what order, and the speed that makes it so)
  const left = U.pops.filter(p => !p.h.down), K = [{ q: 0, T: 0, m: 0.3 }]; let off = 0;
  // A kick KO can remove a landing from the middle. Match survivors to the remaining beats at their original times.
  for (const b of blows) {
    if (b.def.juD == null) continue;
    const d = U.downs[b.def.juD];
    if (!left.length) break; const q = d.c - U.D, was = K[K.length - 1], free = juTurn(q) + off; let best = null;
    for (const p of left) { const base = JU_CATCH - U.slot.get('h' + p.h.id) / U.n; for (let m = -1; m < 9; m++) { const T = base + m, slow = (T - was.T) / (q - was.q); if (slow < 0.16) continue; const c = Math.abs(T - free); if (!best || c < best.c) best = { c, p, T }; } }
    if (!best) break; d.p = best.p; b.tgt = d.h = d.p.h; left.splice(left.indexOf(best.p), 1); off = best.T - juTurn(q); K.push({ q, T: best.T, m: 0 });
  }
  const L = K.length - 1; for (let i = 1; i <= L; i++) { const a = (K[i].T - K[i - 1].T) / (K[i].q - K[i - 1].q), b = i < L ? (K[i + 1].T - K[i].T) / (K[i + 1].q - K[i].q) : Math.max(a, 0.5); K[i].m = 2 * a * b / (a + b); }          // (never backwards, never a jerk)
  U.turn = q => { let i = 0; while (i < L && q > K[i + 1].q) i++; if (i >= L) return K[L].T + K[L].m * (q - K[L].q); const A = K[i], B = K[i + 1], h = B.q - A.q, x = (q - A.q) / h, y = x * x, z = y * x; return (2 * z - 3 * y + 1) * A.T + (z - 2 * y + x) * h * A.m + (3 * y - 2 * z) * B.T + (z - y) * h * B.m; };
}
function juSlots(U, F, u) {          // (the fighters as far apart as they can be, everything else between them)
  const H = U.pops.filter(p => !p.h.down).map(p => p.h.id), O = jgThings(u).map(o => o.n), m = U.more = Math.min(JU.more, JG_MAX - O.length), n = Math.max(3, H.length + O.length + m), M = U.slot = new Map(), full = new Set(); U.n = n;
  H.forEach((id, j) => { const s = Math.round(j * n / H.length) % n; full.add(s); M.set('h' + id, s); }); let s = 0; for (const k of O.concat(Array.from({ length: m }, (_, i) => 'm' + i))) { while (full.has(s)) s++; full.add(s); M.set(k, s); }
}
const juNow = a => { const b = a.blows[a.bi]; if (!a.done && b && b.tgt) a.target = b.tgt; };          // (whose turn it is has changed: the one it's for is told)
const juHead = L => L.sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q));
function juRelease(a, j) {
  const b = a.blows.find(q => q.def.juD === j), p = a.ju.downs[j].p;
  if (!b) return;
  if (!p || !p.o || p.h.down) {          // (nothing to release: don't resolve an empty landing)
    a.blows.splice(b.i, 1); a.blows.forEach((q, i) => { q.i = i; });
  } else { p.gone = true; b.tgt = p.h; b.jgO = p.o; }
  juNow(a);
}

// ---------------------------------------------------------------- what happens when
{
  const up0 = fightUpdate; fightUpdate = function (F) {
    const a = F.act; if (juIs(a) && F.phase === 'act') {
      const u = a.actor, U = a.ju, s = F.t - a.t0, once = (k, at) => { const S = a.jgDid = a.jgDid || {}; if (S[k] || s < at) return false; return (S[k] = true); };
      if (once('ju0', 0.35)) jgSeat(F, u, 4);
      if (once('juD', U.D)) {          // (where everybody will be is known from here on, so who comes down and when is too: the hint under the fight names the right one)
        juSlots(U, F, u); juBend(U, a.blows); juNow(a);
      }
      U.pops.forEach((p, j) => { if (once('juP' + j, p.t) && !p.h.down && !p.h.jgUp) { p.h.jgUp = { t: F.t, ult: true }; p.o = jgPut(F, u, 'hero', 'ult', p.h); p.o.out = a; } });
      for (let i = 0; i < (U.more || 0); i++) if (once('juM' + i, U.C + 0.15 + i * 0.28)) { const o = jgAdd(F, u, 1, 'trunk')[0]; if (o) { o.out = a; o.ju = F.t - a.t0; U.slot.set(o.n, U.slot.get('m' + i)); } }
      // (caught, and then let go: from the catch on nothing of the others' landings holds the ring up, see ownClock in View.dispTime)
      if (once('juW', U.C)) { a.move = Object.assign({}, a.move, { ownClock: true, hz: 60 }); } if (once('juW2', U.J)) { a.move = Object.assign({}, a.move, { ownClock: false }); }
      U.downs.forEach((d, j) => { if (once('juR' + j, d.r)) juRelease(a, j); });
      // (she stamps on the trunk and what's still in it goes up with her: there are always some to throw)
      if (once('juT', U.J + 0.45) && !a.done && U.slot) for (let i = 0; jgThings(u).length < JU.least; i++) { const o = jgAdd(F, u, 1, 'trunk')[0]; if (!o) break; o.out = a; o.ju = F.t - a.t0; const full = new Set(jgThings(u).map(q => U.slot.get(q.n))); let k = 0; while (full.has(k)) k += 2; if (k >= U.n) { k = 0; while (full.has(k) && k < U.n) k++; } U.slot.set(o.n, k % U.n); }
      if (once('juG', U.G) && !a.done && F.living('hero').length) {
        let C = a.blows.filter(b => b.def.crash); const H = juHead(F.living('hero').slice()); if (C.length > H.length) { const cut = C.slice(H.length); a.blows = a.blows.filter(b => !cut.includes(b)); C = C.slice(0, H.length); a.blows.forEach((b, i) => { b.i = i; }); } C.forEach((b, i) => { b.tgt = H[i]; });
        const L = jgThings(u).slice().sort((p, q) => JG_THING[q.k].fly - JG_THING[p.k].fly || p.n - q.n); U.fin = L.map((o, i) => { const b = C[i % C.length], fly = JG_THING[o.k].fly; o.out = a; b.def.str += JU_STR.per * (o.k === 'iron' ? 2 : o.k === 'feather' ? 0.4 : 1); return { o, b, fly, r: U.E - fly }; }); juNow(a);
      }
      // the bow, and everything they caught
      const w = a.done ? F.t - a.lastL : -1; if (w >= JU.volley - 0.35 && once('juB', 0)) u.jgOpenUp = true;
      if (w >= JU.volley && once('juV', 0)) { const L = []; for (const h of F.living('hero')) { for (const o of h.jgHeld || []) L.push({ h, o }); h.jgHeld = []; } if (L.length && !u.down) { U.vol = L; U.vt = F.t + JU.vhit; a.endT = Math.max(a.endT, U.vt + 0.9); fightEmit(F, 'jgVolley', { unit: u, list: L, dur: JU.vhit }); } }
      if (U.vol && F.t >= U.vt) { const L = U.vol; U.vol = null; fightEmit(F, 'juHit', { unit: u, n: L.length }); for (const { h, o } of L) if (!u.down) jgBack(F, h, u, o, 1.25); if (L.length > 2 && new Set(L.map(q => q.h.id)).size >= Math.min(3, F.living('hero').length) && !u.down && !u.broken) jgAllFall(F, u, 'volley'); }
    }
    return up0(F);
  };
  // it all lands on everybody at the same moment: one press for all of them
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const r = fr0(F, a, b); if (!juIs(a) || a.done || !b.def.crash) return r; const n = a.blows[a.bi]; if (n && n.def.crash && !n.grade) { const no = fxHelpless(n.tgt); n.pressT = no ? null : b.pressT; n.d = b.d; n.key = no ? null : b.key; n.grade = no ? 'miss' : b.grade; } return r;
  };
  const ol0 = KITS.juggler.onLand; KITS.juggler.onLand = function (F, a, b, r) {
    if (!juIs(a)) return ol0.call(this, F, a, b, r); const u = a.actor, t = a.target, U = a.ju;
    if (b.def.jg === 'all') {
      const clean = r.g === 'clean' && b.key === 'act', hit = !r.inTime && !b.sidestep, L = (U.fin || []).filter(q => q.b === b); if (r.inTime) a.jgSafe = (a.jgSafe || 0) + 1;
      if (clean) { jgSeat(F, u, 1); const q = L.find(e => e.o.k !== 'feather') || L[0]; if (q && jgOff(F, u, q.o)) { q.how = 'caught'; jgCatch(F, u, t, q.o); fightEmit(F, 'jgLand', { unit: t, by: u, o: q.o, how: 'caught', b }); } }
      else if (hit && !t.down) { if (L.some(q => q.o.k === 'torch')) fightAfflict(F, t, 'burn', { n: 2, by: u }); if (L.some(q => q.o.k === 'plate')) fightAfflict(F, t, 'vuln', { n: 2, by: u }); } return;
    }
    const x = ol0.call(this, F, a, b, r); if (t.down) { a.blows = a.blows.filter(q => q.i <= b.i || q.tgt !== t || !(q.def.crash || q.def.jg === 'hero')); a.blows.forEach((q, i) => { q.i = i; }); } return x;
  };
  const en0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = en0(F); if (juIs(a)) { const u = a.actor; for (const p of a.ju.pops) if (p.h.jgUp && p.h.jgUp.ult) { p.h.jgUp = null; } u.jgAir = u.jgAir.filter(o => o.k !== 'hero' || o.how !== 'ult'); } return r; };
}
// (stay: from the time she lands behind them nobody hops out of her way: she's about to throw them)
Object.assign(MOVES.jgUlt, { prep: juPlan, end: 3.0, tail: [[0.14, 'juStomp', 0], [0.36, 'juTada', 0.16, 'out'], [0.92, 'juTada', 0], [1.1, 'juRide', 0.16], [1.48, 'juRide', 0], [1.66, 'juOff', 0.14], [1.86, 'juBow0', 0.16], [2.04, 'juBow', 0.18], [2.62, 'juBow', 0], [3.0, 'idle', 0.34]] });
