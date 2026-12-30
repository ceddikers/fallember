'use strict';
// (2026-12-30) Whoever is only waiting is painted when there is time for it. The user: "the game feels a little.. heavy".
// A fighter's body is painted dot by dot (1 to 4 ms each), and breathing moves it a hair every frame, so all six were painted again on every
// single picture: 10 ms of it, where a 120 Hz screen has 8 for everything. Areas 5 and 6 already painted theirs less often while they stand
// (js/foes/a5-kit.js, gatethree.js: "standing there breathing: ten times a second is plenty"). Now everybody does, but only if the picture is short of time:
//   - Never held: whoever's move it is and whoever it is on, a blow, a flinch, a block, a run, a fall, an entrance, a change of stance, anything that moves,
//     and whoever another file asks to be painted now (v.key = '').
//   - While pictures fit, everybody is painted for every one, as before. When they don't, the bodies get what the rest of the picture leaves (ROOM of its time), and
//     LEAST ms at least: whoever has waited longest and moves most first, and nobody more than 30 times a second. The others keep the picture they have for LONG seconds at most
//     while they have hardly moved since it was painted (MOVED, in the units of their pose), SOON if they have, and not at all if they have moved FAR.
// Where they stand, their shadow, light and glow are still worked out for every picture. View.draw asks. ?still=old in the address shows it as it was.
const Still = {
  off: typeof location !== 'undefined' && /[?&]still=old\b/.test(location.search),
  LEAST: 2.5, ROOM: 0.72, ROOM60: 0.86, FAST: 1 / 30 - 0.004, SOON: 1 / 19, LONG: 1 / 11, MOVED: 1.6, FAR: 6,
  t: null, spent: 0, must: 0, mustNow: 0, rest: 0, now: false, due: new Set(), roomy: true, held: 0, painted: 0,          // spent: ms on bodies in this picture; must: of that, on those who can't wait; rest: all else in a picture. still.go: how fast it moves, units of its pose a second

  // a new picture: whose turn is it?
  plan(V, t) {
    const P = typeof Pace !== 'undefined' && Pace.drew ? Pace : null;
    if (P && this.t !== null) { this.rest += (Math.max(0, P.ms - this.spent) - this.rest) * 0.12; this.must += (this.mustNow - this.must) * 0.2; }
    this.t = t; this.spent = this.mustNow = 0; this.due.clear(); const per = P ? P.n * P.turn : 0; let room = P ? Math.max(this.LEAST, per * (per > 14 ? this.ROOM60 : this.ROOM) - this.rest - this.must) : 1e9; this.roomy = true;
    for (const v of V.vis.filter(v => v.still && !v.still.must).map(v => [v, (t - v.still.t) * (1 + v.still.go / 12)]).sort((a, b) => b[1] - a[1]).map(q => q[0])) { if (room > 0) this.due.add(v); if ((room -= v.still.ms) < 0) this.roomy = false; }
  },
  // may this one keep the picture it has?  look: what it wears and how it is lit, busy: View.draw knows it has to be painted now
  waits(V, v, p, t, look, busy) {
    if (this.t !== t) this.plan(V, t);
    const S = v.still, F = V.F; this.now = true;
    if (this.off || busy || !v.key || !S || S.F !== F || S.art !== v.art || S.st !== v.st || S.look !== look || !v.st.w || !F) return false;
    const since = t - S.t; if (since < 0 || since > this.LONG || Math.abs(v.x - S.x) > 1 || Math.abs(v.y - S.y) > 1 || Math.abs((v.lift || 0) - S.l) > 2 || v.flip !== S.flip || this.stirs(V, v, t)) return false;
    this.now = false; if (this.roomy || this.due.has(v) && since >= this.FAST) return false;
    let d = 0; for (const k in p) { const n = p[k]; if (typeof n === 'number') d += Math.abs(n - (S.p[k] || 0)); }
    if (since > 0.008) S.go += (d / since - S.go) * 0.2;
    if (d > this.FAR || d > this.MOVED && since > this.SOON) return false;
    this.held++;
    if (v.art.hipsHx) v.x += Math.round(V.hipsOf(v, S.p) - V.hipsOf(v, p));          // (the feet of the picture it keeps stay where they were)
    return true;
  },
  // anything going on with it, or about to
  stirs(V, v, t) {
    const F = V.F, a = F.act, u = v.u;
    if (v.react || v.run || v.runner || u.off || v.hit && t - v.hit.t0 < 1.3 || v.fallT != null && t < v.fallT + 4 || v.guardT != null && t >= v.guardT && t - v.guardT < 0.5 || v.stanceT0 != null && t - v.stanceT0 < 0.3) return true;
    if (F.intro && t < F.intro.end || F.arrive && F.arrive[u.id] != null && V.arriveOf(v, t)) return true;
    if (a && (a.partner === u || a.move && (a.move.pair || a.move.scene || a.move.ult))) return true;
    if (a && a.blows) for (const b of a.blows) if (Math.abs(b.L - t) < 0.12) return a.target === u || u.side !== a.actor.side;          // (a blow landing: the side it lands on)
    return false;
  },
  drew(V, v, p, t, look, ms) {
    this.spent += ms; this.painted++; if (this.now) this.mustNow += ms; const S = v.still || (v.still = { p: {}, ms, go: 0 }), q = S.p; S.ms += (ms - S.ms) * 0.2; S.must = this.now;
    for (const k in q) if (!(k in p)) delete q[k]; for (const k in p) q[k] = p[k];
    S.F = V.F; S.art = v.art; S.st = v.st; S.look = look; S.t = t; S.x = v.x; S.y = v.y; S.l = v.lift || 0; S.flip = v.flip;
  },
};
