'use strict';
// THE STRANGER, FIGHT 2 (plan 54 section 3): how it looks and sounds. His rules and moves are js/foes/stranger3-moves.js,
// the swords' drawing js/foes/coldswords.js; his body is fight 1's (js/foes/stranger.js), with new poses for calling the
// swords. Everything here is worked from the fight clock and hashed noise (never Math.random).
//
// A sword in a move (a.cwFl, one flight each): up out of the floor at f.up (the stand empties), hangs over its place
// point down, goes at f.go, does its cut, and when the move is done flies home and goes back into the floor point first
// at f.back, with a knock and a puff of stone. While it is up, its stand on the stage is empty (cwHidden).

// ---------------------------------------------------------------- his poses: the far hand calls them, sends them, lays one down
{
  const P = KS_POSES, add = (n, hx, hy, sa, o = {}) => { P[n] = ks(hx, hy, sa, o); };
  add('cwBack', 9, -40, -88, { lg: 0.6 });
  add('cwLook', 9, -40, -88, { tip: -4, lean: -1, lHx: 5, lHy: -36, lg: 0.6 });          // (he looks round at them)
  add('cwCall', 9, -40, -88, { lean: -2, tip: -8, lHx: 13, lHy: -54, lg: 0.75 });         // (the far hand up, palm up: they lift)
  add('cwSend', 10, -41, -84, { lean: 4, tip: 2, lHx: 16, lHy: -46, lg: 0.6 });          // (thrown forward: they go)
  add('cwPoint', 10, -41, -82, { lean: 6, tip: 4, drop: 1, lHx: 18, lHy: -44, lg: 0.6 });
  add('cwLow', 9, -38, -86, { lean: 5, tip: 14, drop: 3, lHx: 14, lHy: -26, lg: 0.5 });          // (palm down to the floor)
  add('cwDrop', 9, -38, -86, { lean: 7, tip: 10, drop: 4, lHx: 16, lHy: -30, lg: 0.6 });
  add('cwPull', 8, -40, -92, { lean: -5, tip: -4, lHx: 4, lHy: -44, lg: 0.6 });          // (pulled back toward him)
  add('cwWide', 9, -40, -88, { lean: 0, tip: -2, lHx: 16, lHy: -40, lg: 0.7 });          // (the arm out, as they turn round him)
  add('cwCock', 6, -43, -102, { lean: -10, tip: -11, ff: 2, fb: -9, lHx: -7, lHy: -62, lg: 0.9 });          // (the far hand drawn back high: the sword pulls back with it)
  add('cwWhip', 12, -38, -72, { lean: 17, tip: 10, drop: 5, ff: 11, fb: -2, lHx: 30, lHy: -36, lg: 0.45 });          // (flung forward with his whole body: the sword goes)
  add('cwLay', 9, -37, -84, { lean: 6, tip: 22, drop: 3, lHx: 12, lHy: -30, lg: 0.45 });          // (gently: his head down)
  // (the half, 2026-12-21) pw: the angle of his own sword in his far hand once he has drawn it, on the screen (90 point
  // down, 180 at the party, 270 up). Every pose has one, so blends between them stay whole
  KS_BASE.pw = 112; for (const k in P) if (P[k] && P[k].pw == null) P[k].pw = 112;
  P.cwCock.pw = 296; P.cwWhip.pw = 168; P.cwCall.pw = 250; P.cwSend.pw = 186; P.cwPoint.pw = 176; P.cwWide.pw = 196; P.cwLay.pw = 100;
  add('cwReach', 9, -38, -86, { lean: 4, tip: 10, drop: 2, lHx: 6, lHy: -30, lg: 0.5, pw: 90 });          // (down to his own sword, in the floor beside him)
  add('cwSalute', 9, -40, -88, { lean: -2, tip: -4, lHx: 8, lHy: -62, lg: 0.6, pw: 272 });          // (up before his face)
  add('cwHigh', 8, -41, -92, { lean: -6, tip: -10, ff: 3, fb: -6, lHx: 4, lHy: -76, lg: 0.9, pw: 266 });          // (held high: they all come up)
  add('cwAimUp', 9, -40, -88, { lean: -2, tip: -2, lHx: 14, lHy: -60, lg: 0.7, pw: 222 });
  add('cwAimDn', 11, -38, -80, { lean: 8, tip: 6, drop: 2, ff: 6, lHx: 26, lHy: -40, lg: 0.6, pw: 164 });          // (it points each one down)
  // The Bearer's Cut: in at them, the sword out level at them; up and back over his shoulder; down through them
  add('cwBGlide', 10, -40, -86, { adv: 1, lean: 2, sl: 82, lHx: 10, lHy: -40, lg: 0.6, pw: 140 });
  add('cwBGuard', 10, -40, -84, { adv: 1, lean: 3, tip: 2, ff: 6, fb: -4, lHx: 18, lHy: -46, lg: 0.6, pw: 188 });
  add('cwBUp', 7, -44, -100, { adv: 1, lean: -10, tip: -10, ff: 3, fb: -9, lHx: -6, lHy: -76, lg: 0.9, pw: 302 });
  add('cwBCut', 12, -36, -70, { adv: 1, lean: 16, tip: 10, drop: 5, ff: 12, fb: -3, lHx: 28, lHy: -30, lg: 0.5, pw: 148 });
  add('cwBF', 12, -35, -70, { adv: 1, lean: 12, tip: 8, drop: 4, ff: 12, fb: -3, lHx: 24, lHy: -18, lg: 0.5, pw: 122 });
}

// ---------------------------------------------------------------- where each sword is
const CW_LEN = { frost: 32, long: 44, pair: 21, hook: 34, heavy: 27, thin: 16, plain: 34 };
const cwSwU = (F, id) => F.units.find(u => u.kind === 'csw' + id);
const cwStandAt = su => ({ x: su.x, y: su.y - 2 - CW_LEN[su.kind.slice(3)] * 0.5 });
const cwHover = su => ({ x: su.x, y: su.y - 56 });
const cwMixP = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const cwEio = k => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
const cwAngTo = (a0, a1, k) => { let d = ((a1 - a0) % 360 + 540) % 360 - 180; return a0 + d * k; };
// a fighter where they are now (dragged by the hook, or where they stood); its middle
function cwHeroAt(V, a, h, t) { const o = cwDrag(V, a, h, t), x = h.x + (o ? o.dx : 0); return { x, y: h.y, mid: { x, y: h.y - 22 } }; }
// the hook's pull: how far a fighter has been dragged toward him at t (only if the hook took them)
function cwDrag(V, a, h, t) {
  if (!a || !a.cwFl || a.cwPulled !== h) return null;
  const f = a.cwFl.find(q => q.kind === 'hook' && q.tgt === h); if (!f || t < f.L) return null;
  const go = smooth(clamp((t - f.L) / 0.5, 0, 1)), home = a.cwEnd + 0.5, back = smooth(clamp((t - home) / 0.6, 0, 1));
  return { dx: f.drag * go * (1 - back) };
}
// a flight's start of the way home: when its own part is over
function cwFree(a, f) {
  if (f.kind === 'thrust' || f.kind === 'drop' || f.kind === 'hook') return f.L + 0.45;
  if (f.kind === 'cross') return f.L2 + 0.3;
  if (f.kind === 'wave') return (f.hits.length ? f.hits[f.hits.length - 1] : f.plunge) + 0.3;
  if (f.kind === 'onice') return f.L + 0.5 + 0.5 * (a.cwFl.find(q => q.kind === 'wave') || { hits: [] }).hits.length;
  if (f.kind === 'lay') return a.cwEnd + 0.15;
  if (f.kind === 'point') return a.cwEnd + 0.15;
  if (f.kind === 'rain') return f.L + 0.4;          // (out of them soon after: five stuck in one fighter read as a fence)
  if (f.kind === 'spoke') return a.cwWalk ? a.cwWalk.end + 0.1 : a.cwEnd;
  return a.cwEnd;
}
// where the frost sword goes into the floor: in front of the party, at the middle of their depth
function cwWaveSpot(V, a) {
  if (a.cwSpot) return a.cwSpot;
  const row = a.blows.filter(b => b.def.cwSw === 'frost').map(b => b.tgt).concat(cwRow(V.F)).filter(Boolean);
  return (a.cwSpot = row.length ? { x: Math.round(Math.max(...row.map(h => h.x)) + 62), y: Math.round(row.reduce((s, h) => s + h.y, 0) / row.length) } : { x: 330, y: FIGHT_Y });
}
// the ice at t: the stretches of floor it covers, [x0, y0, x1, y1, front?]. It runs from the sword to each of them in turn,
// reaching each on their blow (still: out to all of them at once, before the heavy sword breaks it)
function cwWaveSegs(V, a, f, t) {
  const S = cwWaveSpot(V, a), hs = a.blows.filter(b => b.def.cwSw === 'frost').map(b => ({ L: b.L, x: b.tgt.x + 6, y: b.tgt.y + 1 })), out = [], t0 = f.plunge + 0.1;
  if (t <= t0) return out;
  if (f.still) { const k = clamp((t - t0) / 0.65, 0, 1); for (const h of hs) out.push([S.x, S.y, lerp(S.x, h.x - 14, k), lerp(S.y, h.y, k), k < 1]); return out; }
  let p = S, T = t0;
  for (const h of hs) { const k = clamp((t - T) / (h.L - T), 0, 1); out.push([p.x, p.y, lerp(p.x, h.x, k), lerp(p.y, h.y, k), k < 1]); if (k < 1) break; p = h; T = h.L; }
  return out;
}
// one flight at t: [{ x, y, ang, id }] (two for the pair), or null when it is in its stand
function cwFlAt(V, a, f, t) {
  const F = V.F, su = cwSwU(F, f.sw); if (!su || t < f.up || t >= f.back) return null;
  const S = cwStandAt(su), H = cwHover(su), bob = Math.sin((t + su.id) * 3.1) * 1.5, free = cwFree(a, f);
  const at = (p, ang) => ({ x: p.x, y: p.y, ang: ang == null ? p.ang : ang, id: f.sw });
  let hov = { x: H.x, y: H.y + bob }, ha = 90;
  // (set pieces) into the V in front of him: they come in fast and settle with a little overshoot
  const FP = f.form != null ? cwFormAt(V, a, f, t) : null;
  if (FP) { const u = clamp((t - f.up - 0.4) / 0.45, 0, 1), k = cwOver(u); hov = { x: lerp(hov.x, FP.x, k), y: lerp(hov.y, FP.y, k) }; ha = cwAngTo(90, FP.ang, smooth(u)); }
  // its own part: where it is at time T (between go and free)
  const own = T => {
    const tg = f.tgt ? cwHeroAt(V, a, f.tgt, T) : null, P = tg ? tg.mid : null;
    if (f.kind === 'thrust') {          // drawn back level the length of the stage, pulled back hard, and through them
      const A = { x: P.x + 16, y: P.y }, R = { x: Math.min(452, P.x + 150), y: P.y - 2 };          // (kept on the screen: the camera shows up to about x 500)
      return [at(cwStrike(T, { H: hov, a0: ha, R, A, go: f.go, L: f.L, ang: 180, back: 22, thr: 6, snap: 0.1, cock: 0.24, arc: 18, hold: 0.16 }))];
    }
    if (f.kind === 'cross') {          // two blades, one slash each, the second right on the first's heels
      return [0, 1].map(j => {
        const L = j ? f.L2 : f.L, Q = { x: P.x + 22, y: P.y + (j ? 14 : -22) }, Rr = { x: P.x - 20, y: P.y + (j ? -18 : 12) }, mv = Math.atan2(Rr.y - Q.y, Rr.x - Q.x) / D2R;
        const pre = { x: Q.x + 10, y: Q.y + (j ? 6 : -8) };
        return Object.assign(cwStrike(T, { H: { x: hov.x + (j ? 4 : -4), y: hov.y }, a0: ha, R: pre, A: Rr, go: f.go + j * 0.08, L, ang: mv - 50, aE: mv - 125, tilt: -14, back: 12, thr: 8, snap: 0.11, cock: 0.2, hold: 0.1, spin: j ? -200 : 200 }), { id: 'pair' });
      });
    }
    if (f.kind === 'hook') {          // up behind them, cocked, and swung in; then it holds on and pulls
      const B1 = { x: P.x - 20, y: P.y - 36 }, C = { x: P.x - 6, y: P.y - 4 };
      return [at(cwStrike(T, { H: hov, a0: ha, R: B1, A: C, go: f.go, L: f.L, ang: 245, aE: 300, tilt: -16, back: 14, thr: 2, snap: 0.12, cock: 0.22, stay: true }))];
    }
    if (f.kind === 'onice') {
      const W = cwWaveSpot(V, a), X = W.x - 26, Y = W.y, D = { x: X, y: Y - 84 }, D2 = { x: X + 2, y: Y - 96 }, G = { x: X, y: Y - 7 }, s0 = f.L - 0.42;
      if (T < s0) {          // an arc over to the spot, turning flat as it goes
        const k = cwEio(clamp((T - f.go) / (s0 - f.go), 0, 1)), c = { x: lerp(hov.x, D.x, 0.5), y: Math.min(hov.y, D.y) - 22 };
        const q = (A, B, C) => (1 - k) * (1 - k) * A + 2 * k * (1 - k) * B + k * k * C;
        return [at({ x: q(hov.x, c.x, D.x), y: q(hov.y, c.y, D.y) }, cwAngTo(90, 180, smooth(k)) + Math.sin(k * Math.PI) * 14)];
      }
      if (T < f.L - 0.1) { const u = (T - s0) / (f.L - 0.1 - s0), k = 1 - (1 - u) ** 2, sh = u > 0.7 ? Math.sin(T * 90) * 0.9 : 0; return [at({ x: lerp(D.x, D2.x, k) + sh, y: lerp(D.y, D2.y, k) }, 180 - 8 * k)]; }          // (drawn up a little, tipping back)
      if (T < f.L) { const k = (T - f.L + 0.1) / 0.1; return [at(cwMixP(D2, G, k * k * k), 172 + 8 * k)]; }
      const d = T - f.L, b = d < 0.2 ? Math.sin(d / 0.2 * Math.PI) * 6 : d < 0.34 ? Math.sin((d - 0.2) / 0.14 * Math.PI) * 1.5 : 0;          // (it bounces once and settles)
      return [at({ x: G.x, y: G.y - b }, 180 + 5 * Math.exp(-d * 7) * Math.sin(d * 30))];
    }
    if (f.kind === 'drop') {          // high over them, flat; it rises a little more, and slams; one bounce
      const X = P.x + 12, Y = f.tgt.y, D = { x: X, y: Y - 84 }, G = { x: X, y: Y - 7 };
      if (T < f.L) return [at(cwStrike(T, { H: hov, R: D, A: G, go: f.go, L: f.L, a0: ha, ang: 180, tilt: 0, back: 16, thr: 0, snap: 0.11, cock: 0.26, arc: 20 }))];
      const d = T - f.L, b = d < 0.2 ? Math.sin(d / 0.2 * Math.PI) * 6 : d < 0.34 ? Math.sin((d - 0.2) / 0.14 * Math.PI) * 1.5 : 0;
      return [at({ x: G.x, y: G.y - b }, 180 + 5 * Math.exp(-d * 7) * Math.sin(d * 30))];
    }
    if (f.kind === 'wave') {
      const W = cwWaveSpot(V, a), G = { x: W.x, y: W.y - 15 }, c = { x: lerp(hov.x, G.x, 0.55), y: Math.min(hov.y, G.y) - 26 };
      const B = k => ({ x: (1 - k) * (1 - k) * hov.x + 2 * k * (1 - k) * c.x + k * k * G.x, y: (1 - k) * (1 - k) * hov.y + 2 * k * (1 - k) * c.y + k * k * G.y });
      const K = T2 => { const u = clamp((T2 - f.go) / (f.plunge - f.go), 0, 1); return u * u * (2.2 * u - 1.2); };          // (it draws back first, then speeds up all the way in)
      if (T < f.plunge) { const p = B(K(T)), p0 = B(K(T - 0.03)), vx = (p.x - p0.x) / 0.03, vy = (p.y - p0.y) / 0.03; return [at(p, 90 - clamp(vx * 0.12, -40, 40) * (1 - clamp(vy / 600, 0, 0.8)))]; }
      const d = T - f.plunge; return [at(G, 90 + 7 * Math.exp(-d * 6) * Math.sin(d * 46))];          // (it quivers in the floor)
    }
    if (f.kind === 'lay') {
      const G = { x: P.x + 34, y: f.tgt.y - 3 };          // (between them and him)
      const k = cwEio(clamp((T - f.go) / (f.L - f.go), 0, 1)); return [at(cwMixP(hov, G, k), cwAngTo(90, 180, smooth(clamp((k - 0.3) / 0.6, 0, 1))))];
    }
    if (f.kind === 'point') {          // up over them, pulled up a little more, and down point first into the floor
      // (set piece) a crown of points turning slowly over them, each stopping above its spot before it drops
      const off = [-16, 22, -4, 50, 10][f.slot % 5], dy = [6, -8, -10, 5, 10][f.slot % 5], Y = f.tgt.y + dy, cx = P.x + 14, th = TAU * f.slot / f.n + 1.3 * Math.min(T, f.L - 0.55);
      const ring = { x: cx + Math.cos(th) * 34, y: f.tgt.y - 92 + Math.sin(th) * 9 }, spot = { x: P.x + off, y: Y - 88 }, k = smooth(clamp((T - (f.L - 0.75)) / 0.3, 0, 1)), D = cwMixP(ring, spot, k), G = { x: P.x + off, y: Y - 15 };
      return [at(cwStrike(T, { H: hov, R: D, A: G, go: f.go, L: f.L, ang: 90, tilt: 0, back: 14, thr: 0, snap: 0.08, cock: 0.2, stay: true, arc: 24 }))];
    }
    if (f.kind === 'note') {          // (Her Song) over to hang above whoever it is for, then down on its beat (the wrong one late)
      const off = [-12, 16, -2, 28, 6][f.slot % 5], D = { x: P.x + off, y: f.tgt.y - 84 + (f.slot % 2) * 7 }, G = { x: P.x + off, y: f.tgt.y - 15 }, fr = cwNoteFall(f);
      if (T < f.go + 0.6) { const k = cwEio(clamp((T - f.go) / 0.6, 0, 1)); return [at({ x: lerp(hov.x, D.x, k), y: lerp(hov.y, D.y, k) - Math.sin(k * Math.PI) * 16 }, 90)]; }
      if (T < f.L - 0.3) { const sh = f.wrong && T > fr ? Math.sin(T * 70) * 1.6 : 0; return [at({ x: D.x + sh, y: D.y }, 90 + sh * 3)]; }
      return [at(cwStrike(T, { H: D, R: D, A: G, go: f.L - 0.3, L: f.L, ang: 90, tilt: 0, back: 12, thr: 0, snap: 0.08, cock: 0.2, stay: true }))];
    }
    if (f.kind === 'rain') {          // (Every One of Them) up into a line high over the row; they tremble more the nearer their fall; down point first
      const D = { x: P.x + f.off, y: f.tgt.y - 100 + (f.slot % 2) * 7 }, G = { x: P.x + f.off, y: f.tgt.y - 15 };
      if (T < f.go + 0.6) { const k = cwEio(clamp((T - f.go) / 0.6, 0, 1)); return [at({ x: lerp(hov.x, D.x, k), y: lerp(hov.y, D.y, k) - Math.sin(k * Math.PI) * 22 }, 90)]; }
      if (T < f.L - 0.3) { const n = clamp(1 - (f.L - 0.3 - T) / 0.8, 0, 1), sh = Math.sin(T * 64 + f.slot) * 1.4 * n; return [at({ x: D.x + sh, y: D.y - 3 * n }, 90 + sh * 2)]; }
      return [at(cwStrike(T, { H: D, R: D, A: G, go: f.L - 0.3, L: f.L, ang: 90, tilt: 0, back: 14, thr: 0, snap: 0.07, cock: 0.22, stay: true }))];
    }
    if (f.kind === 'spoke') {
      const p = cwSpokeAt(V, a, f, T), k = cwEio(clamp((T - f.up - 0.45) / Math.max(0.3, f.go + 0.6 - f.up - 0.45), 0, 1));
      return [at(cwMixP(hov, p, k), cwAngTo(90, p.ang, k))];
    }
    return [at(hov, 90)];
  };
  if (t < f.up + 0.45) { const k = smooth((t - f.up) / 0.45); return [at(cwMixP(S, H, k), 90)]; }
  if (t < f.go && f.kind !== 'spoke') return [at(f.kind === 'note' ? cwNoteJolt(hov, f, t) : hov, ha)];
  if (t < free) return own(t);
  if (f.kind === 'spoke' && t < f.back - 0.22) {          // (home still turning: out of the ring and up over its place)
    const k = cwEio(clamp((t - free) / Math.max(0.1, f.back - 0.22 - free), 0, 1)), o = cwSpokeAt(V, a, f, t);
    return [at({ x: lerp(o.x, H.x, k), y: lerp(o.y, H.y, k) - Math.sin(k * Math.PI) * 14 }, cwAngTo(o.ang, 90, k))];
  }
  // home: from where its part ended, back over its place, and down into the floor point first
  const E = own(free), e0 = E[0], dn = f.back - 0.22, k = cwEio(clamp((t - free) / Math.max(0.1, dn - free), 0, 1));
  if (t < dn) return E.map((e, j) => ({ x: lerp(e.x, H.x + (E.length > 1 ? (j ? 4 : -4) : 0), k), y: lerp(e.y, H.y, k) - Math.sin(k * Math.PI) * 18, ang: cwAngTo(e.ang, 90, k), id: e.id }));
  const k2 = (t - dn) / 0.22; void e0;
  return [at(cwMixP(H, S, k2 * k2), 90)];
}
// (set pieces) a sword's place in the V in front of him: all of them pointing at the party, breathing together
function cwFormAt(V, a, f, t) {
  const n = (a.cwFl || []).filter(q => q.form != null).length, bv = V.of(a.actor), B = bv ? { x: bv.x, y: bv.y } : { x: a.actor.x, y: a.actor.y }, o = f.form - (n - 1) / 2, br = Math.sin(t * 2.6);
  return { x: B.x - 36 + Math.abs(o) * 11, y: B.y - 46 + o * 12 + br * 2, ang: 180 + o * 16 + br * 3 };          // (in front of him at his chest: he stands near the top of the stage, so above his head is off the screen)
}
const cwOver = u => { const c = 1.5, k = u - 1; return 1 + (c + 1) * k * k * k + c * k * k; };
// One strike with weight (2026-12-21, the user: the moves had no "oomph"): over to its ready spot, turning to aim at
// them; pulled back hard and held a moment, shaking; snapped through, faster all the way in (cubic: it never slows into
// a hit); in them, quivering; then it rebounds out the way it came (or stays, stuck: o.stay). Returns { x, y, ang }.
function cwStrike(T, o) {
  const { H, R, A, go, L } = o, cock = (o.cock || 0.2) * 1.3, snap = (o.snap || 0.09) * 0.75, ang = o.ang, a0 = o.a0 == null ? 90 : o.a0, tilt = o.tilt == null ? 8 : o.tilt;
  const n = Math.hypot(A.x - R.x, A.y - R.y) || 1, ux = (A.x - R.x) / n, uy = (A.y - R.y) / n, back = (o.back == null ? 18 : o.back) * 1.6, thr = (o.thr == null ? 6 : o.thr) * 1.5;
  const c0 = L - snap - cock, R2 = { x: R.x - ux * back, y: R.y - uy * back }, E = { x: A.x + ux * thr, y: A.y + uy * thr }, aE = o.aE == null ? ang : o.aE;
  if (T < c0) { const k = cwEio(clamp((T - go) / Math.max(0.05, c0 - go), 0, 1)); return { x: lerp(H.x, R.x, k), y: lerp(H.y, R.y, k) - Math.sin(k * Math.PI) * (o.arc == null ? 14 : o.arc), ang: cwAngTo(a0, ang, smooth(k)) }; }
  if (T < L - snap) { const u = (T - c0) / cock, k = 1 - (1 - u) * (1 - u), sh = u > 0.45 ? Math.sin(T * 110) * 1.6 * (u - 0.3) : 0; return { x: lerp(R.x, R2.x, k) - uy * sh, y: lerp(R.y, R2.y, k) + ux * sh, ang: ang - tilt * k }; }
  if (T < L) { const u = (T - L + snap) / snap, k = u * u * u; return { x: lerp(R2.x, E.x, k), y: lerp(R2.y, E.y, k), ang: lerp(ang - tilt, aE, Math.min(1, u * 1.25)) }; }
  const d = T - L, wob = 7 * Math.exp(-d * 12) * Math.sin(d * 60), hold = o.hold || 0.14;
  if (d < hold || o.stay) return { x: E.x, y: E.y, ang: aE + wob };
  const r = d - hold, k = 1 - Math.exp(-r * 10);          // (torn out and flung back, turning over)
  return { x: E.x - ux * 30 * k, y: E.y - uy * 30 * k - 22 * k, ang: aE + wob + (o.spin == null ? 360 : o.spin) * (1 - Math.exp(-r * 7)) };
}
// (Her Song) when a sword rings as it falls: on its beat, a moment before it lands; the wrong one on the beat it should
// have had, and then it hangs there shaking for the extra moment
const cwNoteFall = f => f.L - 0.14 - (f.wrong ? CW_SONG_LATE : 0);
// its note rung as it comes up over its place: a little hop
function cwNoteJolt(p, f, t) { const d = t - f.ring; return d >= 0 && d < 0.18 ? { x: p.x, y: p.y - Math.sin(d / 0.18 * Math.PI) * 4 } : p; }
// a spoke at T: round him, spinning up from still (no sudden start), radius opening out as it gets going
function cwSpokeAt(V, a, f, T) {
  const bv = V.of(a.actor), B = { x: bv ? bv.x : a.actor.x, y: (bv ? bv.y : a.actor.y) - 30 }, R = 0.9, w = TAU / 1.1, s = T - (f.go - 0.4);
  let lunge = 0;          // (at its blow it lunges out at them and springs back)
  for (const b of a.blows) if (b.def.cwSw === f.sw) { const d = T - b.L; if (d > -0.12 && d < 0.4) lunge = Math.max(lunge, d < 0 ? (1 + d / 0.12) ** 3 : Math.exp(-d * 9)); }
  const th = (s <= 0 ? 0 : s < R ? w * s * s / (2 * R) : w * (s - R / 2)) + TAU * f.slot / f.n, r = 22 + 16 * smooth(clamp(s / R, 0, 1)) + 18 * lunge;
  return { x: B.x + Math.cos(th) * r, y: B.y + Math.sin(th) * r * 0.42, ang: Math.atan2(Math.sin(th) * 0.42, Math.cos(th)) / D2R };
}
// a spoke drawn among the fighters: its depth is how far below his middle it is on its circle (the circle is the floor
// round him seen from the side, so the lower half is nearer)
function cwSpokeProp(V, a, f) {
  f.cwProp = true;
  const F = V.F, depth = t => {
    const bv = V.of(a.actor), by = bv ? bv.y : a.actor.y, p = cwFlAt(V, a, f, t);
    if (!p) return by - 99;
    return by + (p[0].y - (by - 30)) * 3;
  };
  (V.props || (V.props = [])).push({ F, t0: f.up, t1: f.back, y: depth, draw: (q, t) => {
    if (F.act !== a) return;
    const P = cwFlAt(V, a, f, t); if (!P) return;
    const P0 = cwFlAt(V, a, f, t - 1 / 30) || P, p = P[0], p0 = P0[0];
    FX_KINDS.cwSwF(q, { id: p.id, x: Math.round(p.x), y: Math.round(p.y), ang: p.ang, prev: { x: p0.x, y: p0.y }, pang: p0.ang, t0: t }, 0);
  } });
}
// a stand empty while its sword is up (js/foes/coldswords.js asks)
function cwHidden(su, t) {
  const F = typeof View !== 'undefined' && View.F, a = F && F.act;
  if (su.kind === 'cswplain' && F) { const B = cwBoss(F); if (B && B.cwDrawn && t >= B.cwDrawn.t0) return true; }          // (in his hand)
  if (!a || !a.cwFl) return false;
  return a.cwFl.some(f => f.sw === su.kind.slice(3) && t >= f.up && t < f.back);
}

// ---------------------------------------------------------------- effects
const CW_EMB = ['#ffffff', '#fff2b8', '#ffc450', '#f07818', '#a83408'], CW_ICE = ['#ffffff', '#bfe8ff', '#5aa8dc', '#2a6ca8', '#163a64'];          // (deep blues: pale ice burns out on this bright floor)
const CW_LIGHT_E = [255, 170, 90], CW_LIGHT_I = [150, 210, 255];
function cwPx(q, x, y, c, a = 1) { const A = Math.round(clamp(a, 0, 1) * 4) / 4; if (A <= 0) return; q.globalAlpha = A; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.globalAlpha = 1; }
function cwLn(q, x0, y0, x1, y1, c, a = 1) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) cwPx(q, lerp(x0, x1, i / n), lerp(y0, y1, i / n), c, a); }
// a sword in the air: its streak (ember lines off its point and pommel the way it came), then the sword
FX_KINDS.cwSwF = function (q, e) {
  if (e.prev) { const d = Math.hypot(e.x - e.prev.x, e.y - e.prev.y); if (d > 3) { const L = CW_LEN[e.id] * 0.5, u = castAt(e, e.ang); for (const s of [L, -L * 0.6]) { const p = u(s), p0 = castAt(e.prev, e.pang)(s); cwLn(q, p0.x, p0.y, p.x, p.y, d > 9 ? CW_EMB[2] : CW_EMB[3], d > 9 ? 0.75 : 0.5); } } }
  if (e.prev) { const d = Math.hypot(e.x - e.prev.x, e.y - e.prev.y); if (d > 8 && d < 40) {          // (fast: ghosts of the blade along the way it came; faster than that, the streak shows it)
    const n = Math.min(4, Math.floor(d / 8)), A0 = q.globalAlpha;
    for (let i = n; i >= 1; i--) { const k = i / (n + 1); q.globalAlpha = A0 * (0.5 - 0.35 * k); cswDraw(q, e.id, lerp(e.x, e.prev.x, k), lerp(e.y, e.prev.y, k), cwAngTo(e.ang, e.pang, k), 'lit', e.t0); }
    q.globalAlpha = A0; } }
  cswDraw(q, e.id, e.x, e.y, e.ang, 'lit', e.t0);
};
// the ice along the floor: a crust from the sword to the wave's front, rough-edged, with frost smoke over the front
FX_FLOOR.add('cwIceF');
FX_KINDS.cwIceF = function (q, e) {
  const fade = e.fade == null ? 1 : e.fade;
  for (const [x0, y0, x1, y1, front] of e.segs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) { const x = Math.round(lerp(x0, x1, i / n)), y = Math.round(lerp(y0, y1, i / n)), w = 1 + Math.round(hash2(x, y, 7) * 2.6) + (e.thick ? 1 : 0); for (let j = -w; j <= w; j++) cwPx(q, x, y + j, j === -w ? CW_ICE[1] : j === w ? CW_ICE[4] : Math.abs(j) < 2 ? CW_ICE[2] : CW_ICE[3], fade);
      // (Cold Front's crust) teeth of ice standing up out of it, waiting
      if (e.thick && hash2(x, 3, 11) > 0.72) { const th = 2 + Math.round(hash2(x, 4, 11) * 4); for (let k = 1; k <= th; k++) { cwPx(q, x, y - w - k, k === th ? '#ffffff' : CW_ICE[1], fade); if (k < th - 1) cwPx(q, x + 1, y - w - k, CW_ICE[3], fade); } } }
    if (front) for (let i = 0; i < 10; i++) { const s = hash2(i, Math.floor(e.t0 * 12), 9); cwPx(q, x1 + (s - 0.5) * 10, y1 - 2 - s * 10, CW_ICE[i % 2 ? 0 : 1], 0.6 * fade); }
  }
};
// (2026-12-21, the user: Cold Front "needs to look deadlier") the cracks: once the heavy sword lands, a jagged white crack
// runs through the ice from where it hit to each of them in turn, and the ice bursts up where it arrives
FX_FLOOR.add('cwCrackF');
FX_KINDS.cwCrackF = function (q, e) {
  const fade = e.fade == null ? 1 : e.fade;
  for (const [x0, y0, x1, y1, k, sd] of e.segs) {
    if (k <= 0) continue;
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 5)), pts = [];
    for (let i = 0; i <= n; i++) { const s = i / n, j = i === 0 || i === n ? 0 : (hash2(i, sd, 5) - 0.5) * 7; pts.push({ x: lerp(x0, x1, s), y: lerp(y0, y1, s) + j }); }
    const m = k * n;
    for (let i = 0; i < Math.ceil(m); i++) {
      const A = pts[i], B = pts[i + 1], f = Math.min(1, m - i), Bx = lerp(A.x, B.x, f), By = lerp(A.y, B.y, f);
      cwLn(q, A.x, A.y + 1, Bx, By + 1, CW_ICE[4], fade); cwLn(q, A.x, A.y, Bx, By, i >= m - 2 ? '#ffffff' : CW_ICE[1], fade);
      if (hash2(i, sd, 8) > 0.6) { const bx = A.x + (hash2(i, sd, 9) - 0.5) * 8, by = A.y + (hash2(i, sd, 10) > 0.5 ? 4 : -4); cwLn(q, A.x, A.y, bx, by, CW_ICE[2], fade * 0.8); }          // (little side cracks)
    }
  }
};
// (Her Song) a note over a sword as it rings: a small eighth note rising and fading, gold; the wrong one bent and dull violet
FX_KINDS.cwNoteF = function (q, e, u) {
  const A = 1 - u * u, x = Math.round(e.x + Math.sin(u * 5 + e.seed) * 2), y = Math.round(e.y - 14 * u), C = e.sour ? ['#3a1850', '#9a60c8', '#d8b0f0'] : ['#1a0e08', '#e8a83c', '#fff2b8'];
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [-1, 2], [0, 2]]) { cwPx(q, x + dx, y + dy + 1, C[0], A); cwPx(q, x + dx, y + dy, C[1], A); }
  cwPx(q, x, y, C[2], A);
  const lean = e.sour ? 1 : 0;
  for (let k = 1; k <= 7; k++) { const sx = x + 1 + (k > 3 ? lean : 0); cwPx(q, sx + 1, y - k, C[0], A); cwPx(q, sx, y - k, C[1], A); }
  for (let k = 0; k < 3; k++) cwPx(q, x + 2 + k + lean, y - 7 + k + (e.sour ? k : 0), C[1], A);
};
// the snap: a bright streak along the sword's path, thinning and fading fast (behind whoever it hits)
FX_FLOOR.add('cwStreakF');
FX_KINDS.cwStreakF = function (q, e, u) {
  const A = 1 - u, n = e.pts.length;
  for (let i = 1; i < n; i++) {
    const p = e.pts[i - 1], c = e.pts[i], w = i / n, a = A * (0.4 + 0.6 * w);
    if (a <= 0.05) continue;
    for (const o of [-1, 1]) cwLn(q, p.x, p.y + o, c.x, c.y + o, CW_EMB[2], a * 0.7);
    cwLn(q, p.x, p.y, c.x, c.y, w > 0.5 ? '#ffffff' : CW_EMB[1], a);
  }
};
// a shadow on the floor under something about to fall
FX_FLOOR.add('cwShadeF');
FX_KINDS.cwShadeF = function (q, e) {
  for (let dx = -Math.round(e.w); dx <= e.w; dx++) { const h = Math.round(Math.sqrt(Math.max(0, 1 - (dx / e.w) ** 2)) * e.w * 0.22); for (let dy = -h; dy <= h; dy++) cwPx(q, e.x + dx, e.y + dy, '#0a1424', e.a * (Math.abs(dx) > e.w * 0.7 ? 0.5 : 1)); }
};
// shards of ice thrown up and falling back
FX_KINDS.cwShardF = function (q, e, u) {
  const T = u * e.life;
  for (let i = 0; i < e.n; i++) {
    const H = j => hash2(i, j, e.seed || 7), vx = (H(1) - 0.5) * 190, vy = -(90 + H(2) * 170), x = e.x + vx * T, y = e.y + vy * T + 340 * T * T;
    if (y > e.y + 4) continue;
    const a = H(3) * TAU + T * (H(4) - 0.5) * 30, L = 2 + Math.round(H(5) * 3), A = 1 - Math.max(0, u - 0.7) / 0.3;
    cwLn(q, x, y, x + Math.cos(a) * L, y + Math.sin(a) * L, i % 3 ? CW_ICE[1] : '#ffffff', A); cwPx(q, x + 1, y + 1, CW_ICE[4], A);
  }
};
// ice breaking up under someone: shards up out of the crust
FX_KINDS.cwSpikesF = function (q, e, u) {
  const k = u < (e.big ? 0.12 : 0.25) ? u / (e.big ? 0.12 : 0.25) : 1, fall = u > 0.6 ? (u - 0.6) / 0.4 : 0;
  for (let i = 0; i < (e.n || 5); i++) {
    const H = j => hash2(i, j, e.seed || 3), x = e.x + (H(1) - 0.5) * (e.w || 26), h = Math.round((10 + H(2) * (e.h || 18)) * (e.big ? 1 - (1 - k) ** 3 : k) * (1 - fall * 0.6)), lean = (H(3) - 0.5) * (e.big ? 0.8 : 0.5);
    for (let y = 0; y < h; y++) { const w = Math.max(0, Math.round((1 - y / h) * (e.big ? 3.4 : 2.2)));for (let dx = -w - 1; dx <= w + 1; dx++) cwPx(q, x + dx + lean * y, e.y - y, Math.abs(dx) === w + 1 ? CW_ICE[4] : dx === -w ? (y > h - 3 ? CW_ICE[0] : CW_ICE[1]) : dx === w ? CW_ICE[3] : CW_ICE[2], 1 - fall); }
  }
};
// where a sword goes back into the floor, or lands: a ring of stone chips
function cwKnock(V, x, y, T, big) {
  Fx.dust({ x, y, dir: 1, n: big ? 7 : 4, t0: T }); Fx.dust({ x, y, dir: -1, n: big ? 6 : 3, t0: T });
  if (big) { Fx.kind('edgLumps', { x, y, n: 10, w: 30, sp: 220, seed: Math.round(T * 10) % 31, t0: T, life: 0.9 }); V.shake = { t0: T, amp: 5, down: true, len: 0.35 }; }
}

// ---------------------------------------------------------------- each frame of one of his moves
const CW_FX = {};
function cwMoveFx(V, a, t, due, dir) {
  const F = V.F;
  // the swords: lift, flights, home
  for (const [i, f] of (a.cwFl || []).entries()) {
    const su = cwSwU(F, f.sw); if (!su) continue;
    if (due('up' + i, f.up)) { Sfx.play('cwLift', f.up - t); cwKnock(V, su.x, su.y, f.up, false); V.lights.push({ x: su.x, y: su.y - 30, r: 40, col: CW_LIGHT_E, a: 0.3, t0: f.up, life: 0.4 }); }
    if (f.go != null && due('go' + i, f.go)) Sfx.play('cwWhoosh', f.go - t);
    if (due('back' + i, f.back)) { Sfx.play('cwStick', f.back - t); cwKnock(V, su.x, su.y, f.back, false); }
    // (2026-12-21, the user: in Round the swords must show whether they're in front of him or behind) a spoke is a prop
    // sorted by depth with him and the party: on the far side of its circle it goes behind him, on the near side in front
    if (f.kind === 'spoke') { if (!f.cwProp) cwSpokeProp(V, a, f); if (due('sp' + i, f.go)) Sfx.play('cwSpin', f.go - t); continue; }
    const P = cwFlAt(V, a, f, t); if (!P) continue;
    const P0 = cwFlAt(V, a, f, t - 1 / 30) || P;
    const gh = !(f.kind === 'rain' && t < f.L - 0.3);          // (all of them going up together: their ghosts made a comb)
    P.forEach((p, j) => Fx.kind('cwSwF',{ id: p.id, x: Math.round(p.x), y: Math.round(p.y), ang: p.ang, prev: gh && P0[j] ? { x: P0[j].x, y: P0[j].y } : null, pang: P0[j] ? P0[j].ang : p.ang, t0: t, life: 1 / 30 }));
    // each kind's own moments
    if (f.kind === 'wave') {
      const W = cwWaveSpot(V, a);
      if (due('pl' + i, f.plunge)) { Sfx.play('cwStick', f.plunge - t); Sfx.play('cwIceRun', f.plunge - t + 0.05); cwKnock(V, W.x, W.y, f.plunge, false); V.lights.push({ x: W.x, y: W.y - 10, r: 60, col: CW_LIGHT_I, a: 0.4, t0: f.plunge, life: 0.5 }); }
      const segs = t < cwFree(a, f) + 0.5 ? cwWaveSegs(V, a, f, t) : [];
      if (segs.length) Fx.kind('cwIceF', { segs, thick: !!f.still, fade: clamp((cwFree(a, f) + 0.5 - t) / 0.5, 0, 1), t0: t, life: 1 / 30 });
    }
    if ((f.kind === 'drop' || f.kind === 'onice') && due('dr' + i, f.L)) {
      const G = cwFlAt(V, a, f, f.L + 0.01); if (G) cwKnock(V, G[0].x, G[0].y + 7, f.L, true);
      if (f.kind === 'onice' && G) {          // (the slam: the ice bursts up round it, shards everywhere, a cold flash)
        Sfx.play('cwSlam', f.L - t); Sfx.play('cwIceBreak', f.L - t + 0.05); Sfx.play('cwIceBreak', f.L - t + 0.18);
        const gx = G[0].x, gy = G[0].y + 7;
        Fx.kind('cwSpikesF', { x: gx, y: gy, n: 9, h: 30, w: 40, big: true, seed: 41, t0: f.L, life: 1.0 });
        Fx.kind('cwShardF', { x: gx, y: gy - 4, n: 26, seed: 13, t0: f.L, life: 0.9 });
        V.lights.push({ x: gx, y: gy - 14, r: 110, col: CW_LIGHT_I, a: 0.65, t0: f.L, life: 0.45 });
        V.shake = { t0: f.L, amp: 7, down: true, len: 0.45 };
      }
    }
    // (Cold Front) the heavy sword's shadow on the ice, growing as it comes over, darkest just before it falls
    if (f.kind === 'onice' && t >= f.go && t < f.L) {
      const W = cwWaveSpot(V, a), k = smooth(clamp((t - f.go) / (f.L - f.go), 0, 1));
      Fx.kind('cwShadeF', { x: W.x - 26, y: W.y + 1, w: 6 + 16 * k, a: 0.25 + 0.5 * k, t0: t, life: 1 / 30 });
      if (t > f.L - 0.45 && due('dread' + i, f.L - 0.45)) Sfx.play('cwIceRun', 0);
    }
    // (Cold Front) the cracks through the ice, from the slam to each of them in turn
    if (f.kind === 'onice') {
      const G = cwFlAt(V, a, f, f.L + 0.01), bs = a.blows.filter(b => b.def.cwBreak && b.tgt), last = bs.length ? bs[bs.length - 1].L : f.L;
      if (G && t >= f.L && t < last + 0.9) {
        let T0 = f.L; const segs = [], gx = G[0].x, gy = G[0].y + 7;
        for (const b of bs) { const h = cwHeroAt(V, a, b.tgt, b.L), k = clamp((t - T0 - 0.05) / Math.max(0.1, b.L - T0 - 0.05), 0, 1); segs.push([gx, gy, h.x, h.y + 1, k * k, b.i * 7 + 3]); T0 = Math.max(f.L, b.L - 0.35); }
        Fx.kind('cwCrackF', { segs, fade: clamp((last + 0.9 - t) / 0.5, 0, 1), t0: t, life: 1 / 30 });
      }
    }
    if (f.kind === 'note') {
      if (due('nw' + i, a.t0)) { Chimes.want(); if (i === 0) { const cel = cwHealer(F); if (cel) cwSay(V, a.actor, 'I taught you this one. You always came in late.', a.t0 + 0.4, 2.6); } }
      if (due('nr' + i, f.ring)) { Chimes.ring(f.m, f.ring - t); V.lights.push({ x: su.x, y: su.y - 56, r: 34, col: [255, 236, 170], a: 0.4, t0: f.ring, life: 0.5 }); Fx.kind('cwNoteF', { x: su.x + 6, y: su.y - 70, t0: f.ring, life: 0.9, seed: i }); }
      const fr = cwNoteFall(f), D = cwFlAt(V, a, f, fr);
      if (due('nf' + i, fr) && D) {
        if (f.wrong) { Chimes.ring(f.m - 1, fr - t); Sfx.play('cwSour', fr - t); Fx.kind('cwNoteF', { x: D[0].x + 6, y: D[0].y - 22, sour: true, t0: fr, life: 1.0, seed: i }); V.lights.push({ x: D[0].x, y: D[0].y, r: 40, col: [150, 90, 200], a: 0.45, t0: fr, life: 0.5 }); }
        else { Chimes.ring(f.m, fr - t); Fx.kind('cwNoteF', { x: D[0].x + 6, y: D[0].y - 22, t0: fr, life: 0.7, seed: i }); }
      }
    }
    if (f.kind === 'lay' && due('lay' + i, f.L)) { Sfx.play('cwLaySoft', f.L - t); V.lights.push({ x: f.tgt.x + 34, y: f.tgt.y - 6, r: 36, col: CW_LIGHT_E, a: 0.25, t0: f.L, life: 0.6 }); }
    if ((f.kind === 'point' || f.kind === 'rain') && due('pt' + i, f.L)) { const G = cwFlAt(V, a, f, f.L + 0.01); if (G) cwKnock(V, G[0].x, G[0].y + 15, f.L, false); }
  }
  // each blow: a glint on the steel at full draw; a bright streak along the snap; then where it lands
  for (const b of a.blows) {
    if (!b.tgt || b.def.cwSw === 'frost' || !b.def.cwSw) continue;
    const f = (a.cwFl || []).find(q => q.sw === b.def.cwSw); if (!f) continue;
    const near = T => { const P = cwFlAt(V, a, f, T); if (!P) return null; const h = cwHeroAt(V, a, b.tgt, b.L).mid; return P.slice().sort((p, q) => Math.hypot(p.x - h.x, p.y - h.y) - Math.hypot(q.x - h.x, q.y - h.y))[0]; };
    if (due('gl' + b.i, b.L - 0.14)) { const p = near(b.L - 0.14); if (p) { Fx.star({ x: p.x, y: p.y, t0: b.L - 0.14, size: 7, life: 0.16 }); Sfx.play('cwGlint', b.L - 0.14 - t); } }
    if (due('st' + b.i, b.L)) { const pts = []; for (let k = 0; k <= 8; k++) { const p = near(b.L - 0.09 + 0.09 * k / 8); if (p) pts.push({ x: p.x, y: p.y }); } if (pts.length > 1) Fx.kind('cwStreakF', { pts, t0: b.L, life: 0.22 }); }
  }
  for (const b of a.blows) {
    if (!b.tgt || !due('b' + b.i, b.L)) continue;
    const h = cwHeroAt(V, a, b.tgt, b.L).mid, ice = b.def.cwSw === 'frost';
    if (ice) { const tv = V.of(b.tgt), fy = (tv ? tv.y : b.tgt.y) + 1, br = b.def.cwBreak;
      Fx.kind('cwSpikesF', { x: h.x, y: fy, n: br ? 11 : 4, h: br ? 34 : 14, w: br ? 34 : 26, big: br, seed: b.i + 3, t0: b.L, life: br ? 1.1 : 0.9 });
      if (br) { Fx.kind('cwShardF', { x: h.x, y: fy - 6, n: 18, seed: b.i + 21, t0: b.L, life: 0.8 }); V.shake = { t0: b.L, amp: 4, down: true, len: 0.25 }; V.lights.push({ x: h.x, y: fy - 20, r: 70, col: CW_LIGHT_I, a: 0.5, t0: b.L, life: 0.3 }); } }
    const big = b.def.wt >= 9, tones = ice ? CW_ICE.slice(0, 3) : ['#ffffff', CW_EMB[1], CW_EMB[2]];
    Fx.sparks({ x: h.x, y: h.y, dx: dir, dy: -0.5, n: big ? 26 : 16, speed: big ? 260 : 210, t0: b.L, tones });
    Fx.sparks({ x: h.x, y: h.y, dx: dir, dy: 0.2, n: big ? 12 : 8, speed: 120, t0: b.L + 0.02, tones });
    Fx.star({ x: h.x, y: h.y - 3, t0: b.L, size: big ? 11 : 8 });
    V.lights.push({ x: h.x, y: h.y, r: big ? 64 : 50, col: ice ? CW_LIGHT_I : CW_LIGHT_E, a: 0.38, t0: b.L, life: 0.26 });          // (not so bright it washes out whoever is hit)
    V.shake = big ? { t0: b.L, amp: 6, down: true, len: 0.34 } : { t0: b.L, amp: 3, dir, len: 0.18 };          // (every blow lands with a jolt)
    V.punch = { t0: b.L, x: h.x, y: h.y, amp: big ? 0.07 : 0.035 };
  }
  vgCue(a, t);
}
// (Stand Them Up: he goes round, a hand on each, and each one comes up out of the floor in turn)
function cwRaiseFx(V, a, t, due) {
  const L = a.blows[0] ? a.blows[0].L : a.t0 + 2.6;
  if (due('raise', L)) { Sfx.play('cwStood', L - t); for (const s of V.F.units) if (s.kind.startsWith('csw') && !s.off) V.lights.push({ x: s.x, y: s.y - 20, r: 40, col: CW_LIGHT_E, a: 0.3, t0: L, life: 0.5 }); }
}
for (const id of ['cwTwo', 'cwGuard', 'cwFront', 'cwHere', 'cwRound', 'cwRest', 'cwSong']) CW_FX[id] = cwMoveFx;
// Every One of Them: his own sword up out of the floor into his hand; then all of them at once, with a jolt
CW_FX.cwAll = function (V, a, t, due, dir) {
  const D = a.actor.cwDrawn, av = V.of(a.actor), su = cwSwU(V.F, 'plain');
  if (D && su && due('dw0', D.t0)) { Sfx.play('cwLift', D.t0 - t); cwKnock(V, su.x, su.y, D.t0, false); V.lights.push({ x: su.x, y: su.y - 24, r: 44, col: CW_LIGHT_E, a: 0.35, t0: D.t0, life: 0.5 }); }
  if (D && av && due('dw1', D.t1)) { const H = ksHandAt(av); Sfx.play('cwStick', D.t1 - t); Sfx.play('cwGlint', D.t1 - t + 0.12); Fx.star({ x: H.x - 4, y: H.y - 20, t0: D.t1 + 0.12, size: 10, life: 0.3 }); V.lights.push({ x: H.x, y: H.y - 12, r: 50, col: CW_LIGHT_E, a: 0.45, t0: D.t1, life: 0.5 }); }
  const up = Math.min(...(a.cwFl || []).map(f => f.up)); if (isFinite(up) && due('allup', up)) { Sfx.play('cwWhoosh', up - t); Sfx.play('cwSlam', up - t + 0.02); V.shake = { t0: up, amp: 4, down: true, len: 0.4 }; if (av) V.lights.push({ x: av.x, y: av.y - 40, r: 150, col: CW_LIGHT_E, a: 0.35, t0: up, life: 0.6 }); }
  cwMoveFx(V, a, t, due, dir);
};
// The Bearer's Cut: a glint along the edge at the top of the swing; it lands like the heaviest thing in the fight
CW_FX.cwCut = function (V, a, t, due, dir) {
  const b = a.blows[0], h = b && (b.tgt || a.target); if (!b || !h) return;
  if (due('bg', b.L - 0.2)) { const av = V.of(a.actor); if (av) { const H = cwHeldAt(av, av.p, t); if (H) Fx.star({ x: H.tip.x, y: H.tip.y, t0: b.L - 0.2, size: 9, life: 0.2 }); } Sfx.play('cwGlint', b.L - 0.2 - t); Sfx.play('cwWhoosh', b.L - 0.12 - t); }
  if (due('bl', b.L)) {
    const m = cwHeroAt(V, a, h, b.L).mid, tv = V.of(h), fy = tv ? tv.y : h.y;
    Fx.sparks({ x: m.x, y: m.y, dx: dir, dy: -0.4, n: 34, speed: 300, t0: b.L, tones: ['#ffffff', CW_EMB[1], CW_EMB[2]] });
    Fx.sparks({ x: m.x, y: m.y, dx: dir, dy: 0.5, n: 14, speed: 150, t0: b.L + 0.02, tones: ['#ffffff', CW_EMB[1], CW_EMB[3]] });
    Fx.star({ x: m.x, y: m.y - 4, t0: b.L, size: 14 });
    V.lights.push({ x: m.x, y: m.y, r: 80, col: CW_LIGHT_E, a: 0.42, t0: b.L, life: 0.3 });
    cwKnock(V, m.x, fy, b.L, true);
    V.shake = { t0: b.L, amp: 8, down: true, len: 0.45 };
    V.punch = { t0: b.L, x: m.x, y: m.y, amp: 0.09 };
  }
};
// where his own sword is in his far hand (pose channel pw), and while he draws it, on its way up out of the floor
function cwHeldAt(v, p, t) {
  const B = v.u, D = B.cwDrawn; if (!D || t < D.t0 || !p) return null;
  const H = ksHandAt(v), ang = p.pw == null ? 112 : p.pw, r = ang * D2R, len = CW_LEN.plain, c = { x: H.x + Math.cos(r) * (len / 2 - 5), y: H.y + Math.sin(r) * (len / 2 - 5) };
  let x = c.x, y = c.y, A = ang;
  if (t < D.t1) {          // (up out of the floor, a turn in the air, and into his hand)
    const su = cwSwU(View.F, 'plain'), S = su ? cwStandAt(su) : c, u = clamp((t - D.t0) / (D.t1 - D.t0), 0, 1), k = cwOver(u);
    x = lerp(S.x, c.x, k); y = lerp(S.y, c.y, k) - Math.sin(u * Math.PI) * 18; A = cwAngTo(90, ang, smooth(u)) + Math.sin(u * Math.PI) * 180;
  }
  const R = A * D2R; return { x, y, ang: A, tip: { x: x + Math.cos(R) * len / 2, y: y + Math.sin(R) * len / 2 } };
}
// once drawn, it is always in his hand: a prop sorted just in front of him (behind him his robe and the one he cuts hid it), with a bright trail on a fast swing
function cwHeldProp(V, v) {
  const F = V.F; v.cwHeld = F; let last = null;
  (V.props || (V.props = [])).push({ F, t0: 0, t1: Infinity, y: () => v.y + 2, draw: (q, t) => {
    const P = cwHeldAt(v, v.p, t); if (!P) { last = null; return; }
    const ok = last && t > last.t && t - last.t < 0.1, p0 = ok ? last : P;
    FX_KINDS.cwSwF(q, { id: 'plain', x: Math.round(P.x), y: Math.round(P.y), ang: P.ang, prev: null, pang: p0.ang, t0: t }, 0);          // (no ghosts: a turning blade in a hand made a fan of them; the trail below shows the swing)
    if (ok) { const d = Math.hypot(P.tip.x - last.tip.x, P.tip.y - last.tip.y); if (d > 7) for (let i = 0; i <= 4; i++) { const k = i / 4; cwLn(q, lerp(last.tip.x, P.tip.x, k), lerp(last.tip.y, P.tip.y, k), lerp(last.x, P.x, k), lerp(last.y, P.y, k), i % 2 ? CW_EMB[1] : '#ffffff', 0.25 + 0.5 * k); } }
    if (!last || last.t !== t) last = { x: P.x, y: P.y, ang: P.ang, tip: P.tip, t };
  } });
}
CW_FX.cwRaise = cwRaiseFx;
{
  const af0 = ART.stranger.actFx;
  ART.stranger.actFx = function (V, a, t, due, dir) { if (a.actor.kind === 'strangerII' && CW_FX[a.id]) return CW_FX[a.id](V, a, t, due, dir); if (af0) return af0.call(this, V, a, t, due, dir); };
}

// ---------------------------------------------------------------- where he is: Round walks him through them and back
{
  const st0 = ART.stranger.state;
  ART.stranger.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a);
    if (v.u.kind === 'strangerII' && v.u.cwDrawn && v.cwHeld !== View.F && View.F) cwHeldProp(View, v);
    if (v.u.kind !== 'strangerII' || !a || a.actor !== v.u) return;
    const W = a.cwWalk; if (!W) return;
    // (the same line through them as the blows are timed on, 70 px a second, with half a second getting up to speed and
    // half a second slowing to a stop)
    const v0 = 70, h = 0.25, K = [[W.go - h, W.from], [W.go + h, W.from - v0 * h, 'in'], [W.end - h, W.to + v0 * h, 'lin'], [W.end + h, W.to, 'out'], [W.back + h, W.to], [W.home + h, W.from, 'io']];
    if (t >= W.go - h && t <= W.home + h + 0.1) vgWalkTo(v, p, t, K);
    if (t > W.end + h + 0.1 && t < W.home + h - 0.1) p.fl = 0;          // (turned round to walk home)
  };
}
// the hook's pull: the dragged one goes where the hook takes them
{
  const hook = () => { if (View.posHook && View.posHook.cw) return; const h0 = View.posHook, h = function (v, t) { const o = h0 ? h0.call(this, v, t) : null; if (o) return o; const a = View.F && View.F.act; if (!a || !a.cwFl || v.u.side !== 'hero') return null; const d = cwDrag(this, a, v.u, t); return d && Math.abs(d.dx) > 0.5 ? { x: Math.round(v.u.x + d.dx), y: v.u.y, up: 0 } : null; }; if (h0) for (const k in h0) h[k] = h0[k]; h.cw = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { hook(); return r0.apply(this, arguments); }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', hook);
}
// knocked down, stood up, open
{
  const on0 = View.on;
  View.on = function (e) {
    on0.call(this, e);
    if (!this.F || !cwOn(this.F)) return;
    const t = e.t != null ? e.t : this.F.t, u = e.unit;
    if (e.type === 'cwKnocked') { Sfx.play('cwKnock', 0.05); cwKnock(this, u.x, u.y, t + 0.05, false); Fx.sparks({ x: u.x, y: u.y - 16, dx: -1, dy: -0.6, n: 10, speed: 120, t0: t + 0.05, tones: ['#ffffff', '#c8d4e4', '#6c7a8c'] }); this.num(u, null, 0, 'DOWN', 'word', t + 0.1); }
    if (e.type === 'cwStood') { cwKnock(this, u.x, u.y, t, false); }
    if (e.type === 'cwOpen') this.num(u, null, 0, 'OPEN', 'word', t + 0.2);
  };
}

// ---------------------------------------------------------------- his four tricks
// What he says. Every line is true: he never lies (plan 52).
const CW_NAME = u => (u.kind === 'hero' ? '{hero}' : CAST_NAMES[u.kind] || u.kind);
const CW_ASK = {
  hero: 'Who taught you to hold it like that? It wasn\'t your master.',
  mage: 'What do you write on the pages nobody gets to read?',
  duelist: 'Do you want to know where the fire from your theater went?',
  archer: 'How many has it taken from you? You\'d know the number.',
  healer: 'Did I ever lie to you? Even once?',
};
// their answer, when the press after it is clean
const CW_ANSWER = {
  hero: 'Doesn\'t matter.',
  mage: 'Nice try. Those pages stay shut.',
  duelist: 'Later. I\'m working.',
  archer: 'Yes. Don\'t make me count you.',
  healer: 'No. That\'s what makes this hard.',
};
const cwSay = (V, u, text, t0, life, color) => { V.sayLines = (V.sayLines || []).filter(s => s.t0 + s.life > t0 - 1 && s.t0 < t0 + 30); V.sayLines.push({ u, text: nameIn(text), t0, life, color: color || '#ffe8b0' }); };
// the hero's blade, roughly: in front of him at the hand
const cwBladeAt = (V, h) => { const v = V.of(h); return v ? { x: v.x + 20, y: v.y - 14 } : { x: h.x + 20, y: h.y - 14 }; };
// Sleep: pale motes drift from his open hand along a slack line to the blade; at the blade the fire goes out in grey smoke
FX_KINDS.cwHushF = function (q, e, u) {
  const n = 22;
  for (const st of [-4, 0, 4]) for (let i = 0; i < n; i++) {
    const k = clamp(u * 1.5 - i / n * 0.5, 0, 1); if (k <= 0 || k >= 1) continue;
    const x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) + Math.sin(k * Math.PI) * (10 + st) + Math.sin(i * 1.7 + u * 9 + st) * 2, a = 1 - Math.abs(k - 0.5) * 0.8;
    cwPx(q, x - 1, y, '#3c4a64', a * 0.8); cwPx(q, x + 1, y + 1, '#3c4a64', a * 0.8);
    cwPx(q, x, y, i % 3 ? '#d8e6ff' : '#ffffff', a); cwPx(q, x + 1, y, '#a8bcdc', a);
  }
};
// grey smoke off the blade where the fire was
FX_KINDS.cwSmokeF = function (q, e, u) {
  for (let i = 0; i < (e.n || 44); i++) {
    const H = j => hash2(i, j, 5), r = u * (12 + H(1) * (e.h || 26)), x = e.x + (H(2) - 0.5) * (e.w || 16) + Math.sin(u * 4 + i) * 3, y = e.y - r - H(3) * 4, a = (e.a || 0.9) * (1 - u);
    const c = H(4) < 0.4 ? '#1c1c26' : H(4) < 0.8 ? '#3c3c48' : '#6c6c78';
    cwPx(q, x, y, c, a); cwPx(q, x + 1, y, c, a); cwPx(q, x, y - 1, c, a * 0.7);
  }
  if (!e.thin && u < 0.3) for (let i = 0; i < 8; i++) cwPx(q, e.x + (hash2(i, 9, 1) - 0.5) * 12, e.y - hash2(i, 3, 1) * 10, i % 2 ? CW_EMB[1] : CW_EMB[2], 1 - u / 0.3);
};
// while the fire is out: a thin smoke off the blade every so often
function cwSmotherWatch(V, t) {
  for (const v of V.vis || []) {
    const h = v.u; if (h.kind !== 'hero' || h.down || !(h.fx && h.fx.smother) || !h.cwSlept) continue;
    const k = Math.floor(t / 0.7); if (v.cwSmk === k) continue; v.cwSmk = k;
    const B = cwBladeAt(V, h); Fx.kind('cwSmokeF', { x: B.x + 2, y: B.y + 2, n: 8, h: 14, w: 6, a: 0.6, thin: true, t0: t, life: 1.1 });
  }
}
// Kept: their ember carried up on an arc to his lantern, with a little tail
FX_KINDS.cwEmberF = function (q, e, u) {
  const P = k => ({ x: lerp(e.x0, e.x1, k), y: lerp(e.y0, e.y1, k) - Math.sin(k * Math.PI) * 30 });
  const k = smooth(u);
  for (let j = 0; j < 8; j++) { const p = P(Math.max(0, k - j * 0.025)); cwPx(q, p.x, p.y, j < 2 ? '#fff4cc' : j < 5 ? CW_EMB[1] : CW_EMB[2], 1 - j / 9); }
  const p = P(k); cwPx(q, p.x - 1, p.y, '#ffffff'); cwPx(q, p.x + 1, p.y, '#ffffff'); cwPx(q, p.x, p.y - 1, '#ffffff'); cwPx(q, p.x, p.y + 1, '#ffffff');
};
// In, and Out: a thread from his hand to the one called out, a beckoning pull along it
FX_KINDS.cwCallF = function (q, e, u) {
  const n = Math.round(Math.hypot(e.x1 - e.x0, e.y1 - e.y0) / 2);
  for (let i = 0; i <= n; i++) { const k = i / n; if (k > u * 1.6) break; const sag = Math.sin(k * Math.PI) * 8 * (1 - u), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) + sag, A = 1 - Math.max(0, u - 0.7) / 0.3; cwPx(q, x, y + 1, KS_GLOW[4], A); cwPx(q, x, y - 1, KS_GLOW[4], A * 0.6); cwPx(q, x, y, (i + Math.floor(u * 20)) % 5 ? KS_GLOW[2] : KS_GLOW[0], A); }
};
// a question waiting on its answer: one small light going slowly round their head
function cwAskProp(V, h, T) {
  (V.props || (V.props = [])).push({ F: V.F, t0: T, t1: 1e9, y: () => h.y + 3, draw: (q, t) => {
    if (!h.cwAsked || h.down) return;
    const v = V.of(h); if (!v) return;
    const a = (t - T) * 2.2, x = v.x + Math.cos(a) * 11, y = v.y - (ART[artOf(h.kind)].tall || 50) - 4 + Math.sin(a) * 3;
    cwPx(q, x, y, '#fff4cc'); cwPx(q, x - 1, y, KS_GLOW[2], 0.75); cwPx(q, x + 1, y, KS_GLOW[2], 0.75); cwPx(q, x, y - 1, KS_GLOW[3], 0.5);
    for (let j = 1; j < 5; j++) { const b = a - j * 0.18; cwPx(q, v.x + Math.cos(b) * 11, v.y - (ART[artOf(h.kind)].tall || 50) - 4 + Math.sin(b) * 3, KS_GLOW[3], 0.5 - j * 0.1); }
  } });
}
// each trick blow, gentle or riding along
function cwTrickFx(V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return;
  const hand = () => ksHandAt(av);
  for (const b of a.blows) {
    const k = b.def.cwTrick; if (!k || !b.tgt) continue;
    const ride = b.def.cwRide, i = b.i, tg = b.tgt;
    if (k === 'sleep') {
      if (due('ts' + i, b.L - (ride ? 1.2 : 2.0))) cwSay(V, a.actor, ride ? 'Let it sleep.' : 'Let that fire sleep a while. It\'s been burning for years.', b.L - (ride ? 1.2 : 2.0), ride ? 1.2 : 2.4);
      if (due('th' + i, b.L - 0.7)) { const H = hand(), B = cwBladeAt(V, tg); Fx.kind('cwHushF', { x0: H.x, y0: H.y, x1: B.x, y1: B.y, t0: b.L - 0.7, life: 0.85 }); Sfx.play('cwHush', b.L - 0.7 - t); }
      if (due('tb' + i, b.L + 0.3)) { const B = cwBladeAt(V, tg); if (b.grade && b.grade !== 'clean' && tg.fx && tg.fx.smother) { tg.cwSlept = true; Fx.kind('cwSmokeF', { x: B.x, y: B.y, t0: b.L, life: 1.4 }); V.num(tg, null, 0, 'FIRE OUT', 'word', b.L + 0.2); } V.lights.push({ x: B.x, y: B.y, r: 46, col: [150, 170, 210], a: 0.35, t0: b.L, life: 0.4 }); }
    }
    if (k === 'swap' && a.cwSwap) {
      const { out, inn } = a.cwSwap, T0 = b.L - (ride ? 1.3 : 1.9);
      if (due('ws' + i, T0)) cwSay(V, a.actor, CW_NAME(out) + ', sit down a while. ' + (inn.kind === 'healer' ? 'Celestia, come here where I can see you.' : CW_NAME(inn) + ', you\'re in.'), T0, ride ? 1.9 : 2.4);
      if (due('wc' + i, b.L - 0.5)) { const H = hand(), o = V.of(out); if (o) Fx.kind('cwCallF', { x0: H.x, y0: H.y, x1: o.x, y1: o.y - 22, t0: b.L - 0.5, life: 1.0 }); Sfx.play('cwCallS', b.L - 0.5 - t); }
    }
    if (k === 'ask') {
      const T0 = b.L - (ride ? 1.1 : 2.3);
      if (due('as' + i, T0)) cwSay(V, a.actor, CW_ASK[tg.kind] || 'What are you climbing toward?', T0, ride ? 2.4 : 2.8);
      if (due('aw' + i, b.L - 0.5)) { const H = hand(), o = V.of(tg); if (o) Fx.kind('sgWave', { x0: H.x, y0: H.y, x1: o.x, y1: o.y - 22, t0: b.L - 0.5, life: 0.5 }); Sfx.play('cwAskS', b.L - 0.5 - t); }
    }
    if (k === 'keep' && due('ks' + i, b.L - 1.5)) cwSay(V, a.actor, 'I\'ve got you. You\'re safe in here.', b.L - 1.5, 2.2);
  }
}
for (const id of ['cwSleep', 'cwKeep', 'cwSwap', 'cwAsk']) CW_FX[id] = cwTrickFx;
{
  const mv0 = cwMoveFx;
  cwMoveFx = function (V, a, t, due, dir) { mv0(V, a, t, due, dir); if (a.cwRideK) cwTrickFx(V, a, t, due, dir); };
  for (const id of ['cwTwo', 'cwGuard', 'cwFront', 'cwHere', 'cwRound', 'cwRest', 'cwSong']) CW_FX[id] = cwMoveFx;
}
{
  const up0 = View.update;
  View.update = function (t) { const r = up0.apply(this, arguments); if (this.F && cwOn(this.F)) cwSmotherWatch(this, t); return r; };
}
// the lantern he keeps them in: fight 1's kept lantern, hung lower (in reach), in his light
const CW_LAMP_UP = 44;
ART.cwlamp = Object.assign({}, ART.keptlamp || {}, {
  hitY: CW_LAMP_UP, tall: CW_LAMP_UP + 12, face: { x: 0, y: -CW_LAMP_UP - 4 }, tagUp: CW_LAMP_UP - 26,
  state(v, p, t) {
    const u = v.u; v.fallT = null;
    p.who = Math.max(0, KP_WHO.indexOf(u.keeps ? u.keeps.kind : (v.cwWho || 'hero'))); if (u.keeps) v.cwWho = u.keeps.kind;
    p.lg = u.down ? 0 : 1;
    if (!u.down) { const k = v.cwInT != null ? clamp((t - v.cwInT) / 0.6, 0, 1) : 1; v.alpha = Math.round(k * 4) / 4; p.hov = CW_LAMP_UP - (1 - smooth(k)) * 30; v.cwOut = null; }
    else { if (v.cwOut == null) v.cwOut = t; v.alpha = v.cwBroke ? 0 : Math.round(clamp(1 - (t - v.cwOut) / 0.5, 0, 1) * 4) / 4; p.hov = CW_LAMP_UP; }
  },
});
ART.cwlamp.crystal = p => ({ x: 0, y: -(p.hov == null ? CW_LAMP_UP : p.hov) - 4 });
ART.cwlamp.glowOf = function (v, t, out) { if (v.u.down || v.alpha <= 0) return; out.push({ x: v.x, y: v.y - (v.p ? v.p.hov : CW_LAMP_UP) - 4, r: 46, col: KS_LIGHT, a: 0.25 * v.alpha }); };
// kept, freed, asked, answered
{
  const on0 = View.on;
  View.on = function (e) {
    on0.call(this, e);
    if (!this.F || !cwOn(this.F)) return;
    const V = this, t = e.t != null ? e.t : this.F.t, u = e.unit;
    if (e.type === 'cwKept') {
      const hv = V.of(u), lv = V.of(e.lamp), T = t + 0.05;
      if (lv) { lv.cwInT = T + 0.8; lv.cwBroke = false; }
      if (hv) Fx.kind('cwEmberF', { x0: hv.x, y0: hv.y - 18, x1: e.lamp.x, y1: e.lamp.y - CW_LAMP_UP - 2, t0: T, life: 0.9 });
      Sfx.play('cwKeepS', 0.05);
      V.lights.push({ x: e.lamp.x, y: e.lamp.y - CW_LAMP_UP, r: 60, col: KS_LIGHT, a: 0.4, t0: T + 0.85, life: 0.5 });
      const A = V.F.act; if (!(A && A.id === 'cwKeep')) cwSay(V, cwBoss(V.F), 'I\'ve got you.', T, 1.4);
      V.num(u, null, 0, 'KEPT', 'word', T + 0.9);
    }
    if (e.type === 'cwFreed') {
      const lv = V.of(e.lamp), hv = V.of(u), y = e.lamp.y - CW_LAMP_UP;
      if (lv) lv.cwBroke = true;
      Sfx.play('cwFreeS', 0);
      Fx.sparks({ x: e.lamp.x, y, dx: 0, dy: -0.4, n: 18, speed: 120, t0: t, tones: KS_GLOW });
      Fx.star({ x: e.lamp.x, y, t0: t, size: 9 });
      V.lights.push({ x: e.lamp.x, y, r: 80, col: KS_LIGHT, a: 0.5, t0: t, life: 0.5 });
      if (hv) { Fx.kind('cwEmberF', { x0: e.lamp.x, y0: y, x1: hv.x, y1: hv.y - 18, t0: t + 0.1, life: 0.6 }); V.lights.push({ follow: hv, r: 50, col: KS_LIGHT, a: 0.35, t0: t + 0.7, life: 0.6 }); }
    }
    if (e.type === 'cwAsked') cwAskProp(V, u, t);
    if (e.type === 'cwAnswered') { cwSay(V, u, CW_ANSWER[u.kind] || 'No.', t + 0.4, 1.8, '#ffffff'); }
    if (e.type === 'cwShaken') { V.num(u, null, 0, 'SHAKEN', 'word', t + 0.2); Sfx.play('cwShakeS', 0.2); }
  };
}

// ---------------------------------------------------------------- sounds: steel out of stone, through the air, into people, back into stone; ice
Object.assign(SOUNDS, {
  cwLift(S, t) { S.noise(t, 0.35, { filter: 'bandpass', f0: 1800, f1: 3600, q: 2, gain: 0.05, attack: 0.05 }); S.ring(t + 0.2, { f: 1480, dur: 0.9, gain: 0.04, parts: [1, 2.71, 4.2], vary: 0.004 }); },
  cwWhoosh(S, t) { S.swish(t, { dur: 0.4, f0: 300, fp: 1500, f1: 600, q: 1.4, gain: 0.1, peak: 0.6, pan: 0.3 }); },
  cwStick(S, t) { S.thump(t, { f0: 180, f1: 80, dur: 0.14, gain: 0.16 }); S.burst(t, { dur: 0.02, f: 3200, type: 'highpass', gain: 0.07 }); S.ring(t + 0.01, { f: 880, dur: 0.6, gain: 0.03, parts: [1, 2.76], vary: 0.004 }); },
  cwThrustHit(S, t) { S.burst(t, { dur: 0.02, f: 4200, type: 'highpass', gain: 0.18 }); S.thump(t, { f0: 160, f1: 60, dur: 0.2, gain: 0.24 }); S.ring(t, { f: 1320, dur: 0.5, gain: 0.05, parts: [1, 2.76], vary: 0.004 }); },
  cwCrossHit(S, t) { S.burst(t, { dur: 0.015, f: 4800, type: 'highpass', gain: 0.16 }); S.thump(t, { f0: 140, f1: 70, dur: 0.12, gain: 0.16 }); S.ring(t, { f: 1760, dur: 0.35, gain: 0.04, parts: [1, 2.76], vary: 0.004 }); },
  cwHookHit(S, t) { S.burst(t, { dur: 0.02, f: 2600, type: 'bandpass', gain: 0.16 }); S.thump(t, { f0: 150, f1: 70, dur: 0.16, gain: 0.2 }); S.noise(t + 0.05, 0.4, { filter: 'lowpass', f0: 900, f1: 300, q: 0.8, gain: 0.06, attack: 0.02 }); },
  cwSlam(S, t) { S.thump(t, { f0: 110, f1: 40, dur: 0.4, gain: 0.34 }); S.burst(t, { dur: 0.04, f: 2200, type: 'bandpass', gain: 0.14 }); S.ring(t, { f: 440, dur: 0.9, gain: 0.06, parts: [1, 2.32, 3.6], vary: 0.004 }); },
  cwIceHit(S, t) { S.burst(t, { dur: 0.03, f: 5200, type: 'highpass', gain: 0.14 }); S.thump(t, { f0: 140, f1: 70, dur: 0.14, gain: 0.16 }); for (let i = 0; i < 3; i++) S.ring(t + i * 0.03, { f: 2093 + i * 330, dur: 0.4, gain: 0.025, parts: [1, 2.76], vary: 0.006 }); },
  cwIceBreak(S, t) { S.burst(t, { dur: 0.06, f: 3800, type: 'highpass', gain: 0.18 }); S.noise(t, 0.4, { filter: 'highpass', f0: 3000, f1: 1500, q: 0.8, gain: 0.08, attack: 0.005 }); S.thump(t, { f0: 130, f1: 60, dur: 0.22, gain: 0.22 }); },
  cwBearer(S, t) { S.thump(t, { f0: 170, f1: 30, dur: 0.6, gain: 0.8 }); S.burst(t, { dur: 0.06, f: 2600, q: 1.1, gain: 0.42 }); S.burst(t + 0.02, { dur: 0.3, f: 1200, f1: 200, type: 'lowpass', gain: 0.35 }); for (const [f, g] of [[620, 0.13], [1250, 0.07], [1870, 0.04]]) S.tone(t, 1.0, { type: 'triangle', f0: f, f1: f * 0.995, gain: g, attack: 0.001 }); },
  cwSour(S, t) { S.ring(t, { f: 622, dur: 0.6, gain: 0.03, parts: [1, 1.06], vary: 0.02 }); S.ring(t + 0.01, { f: 659, dur: 0.5, gain: 0.025, parts: [1, 2.1], vary: 0.02 }); },
  cwGlint(S, t) { S.ring(t, { f: 3520, dur: 0.25, gain: 0.03, parts: [1, 1.5], vary: 0.004 }); },
  cwIceRun(S, t) { S.noise(t, 0.8, { filter: 'bandpass', f0: 2400, f1: 1200, q: 1.6, gain: 0.06, attack: 0.1 }); },
  cwPointHit(S, t) { S.thump(t, { f0: 170, f1: 70, dur: 0.16, gain: 0.2 }); S.burst(t, { dur: 0.02, f: 3600, type: 'highpass', gain: 0.12 }); },
  cwSpokeHit(S, t) { S.burst(t, { dur: 0.015, f: 4400, type: 'highpass', gain: 0.14 }); S.thump(t, { f0: 150, f1: 70, dur: 0.14, gain: 0.18 }); },
  cwSpin(S, t) { for (let i = 0; i < 4; i++) S.swish(t + i * 0.28, { dur: 0.3, f0: 260, fp: 1300, f1: 500, q: 1.3, gain: 0.07, peak: 0.6, pan: 0.5 }); },
  cwLaySoft(S, t) { S.ring(t, { f: 659, dur: 1.4, gain: 0.05, parts: [1, 2.32, 3.9], vary: 0.003 }); S.thump(t, { f0: 120, f1: 80, dur: 0.12, gain: 0.06 }); },
  cwKnock(S, t) { S.burst(t, { dur: 0.03, f: 2800, type: 'bandpass', gain: 0.16 }); S.ring(t, { f: 740, dur: 0.8, gain: 0.06, parts: [1, 2.4, 3.9], vary: 0.004 }); S.thump(t + 0.25, { f0: 140, f1: 70, dur: 0.14, gain: 0.12 }); },
  cwHush(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 900, f1: 400, q: 1.2, gain: 0.05, attack: 0.3 }); S.tone(t + 0.6, 0.6, { type: 'sine', f0: 392, f1: 370, gain: 0.03, attack: 0.1 }); },
  cwCallS(S, t) { S.ring(t, { f: 784, dur: 0.8, gain: 0.04, parts: [1, 2.76], vary: 0.003 }); S.swish(t + 0.3, { dur: 0.4, f0: 500, fp: 1200, f1: 400, q: 1.2, gain: 0.05, peak: 0.5, pan: -0.4 }); },
  cwAskS(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 247, f1: 247, gain: 0.05, attack: 0.4 }); S.ring(t + 0.6, { f: 988, dur: 1.0, gain: 0.04, parts: [1, 2.76], vary: 0.003 }); },
  cwKeepS(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 1200, f1: 2600, q: 1.5, gain: 0.04, attack: 0.2 }); S.ring(t + 0.8, { f: 523, dur: 1.4, gain: 0.05, parts: [1, 2.4, 3.9], vary: 0.003 }); },
  cwFreeS(S, t) { S.burst(t, { dur: 0.05, f: 3600, type: 'highpass', gain: 0.16 }); S.ring(t, { f: 1047, dur: 1.2, gain: 0.06, parts: [1, 2.76, 4.2], vary: 0.004 }); S.thump(t, { f0: 160, f1: 80, dur: 0.14, gain: 0.12 }); },
  cwShakeS(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 330, f1: 311, gain: 0.04, attack: 0.05 }); },
  cwStood(S, t) { S.ring(t, { f: 988, dur: 1.2, gain: 0.05, parts: [1, 2.76, 4.2], vary: 0.004 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 1600, f1: 3200, q: 2, gain: 0.04, attack: 0.05 }); },
});

// ---------------------------------------------------------------- (2026-12-21) his moves as set pieces: the camera, the dark, the slow motion
// The user picked "bigger sword set pieces": in on him while he gathers them, wide for the strikes (a punch in on each),
// and on the move's big hit time slows and the camera closes on it.
{
  const win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1)));
  const mine = a => a && a.actor && a.actor.kind === 'strangerII' && a.move && a.move.cwMove && !a.move.cwTrickMove && a.id !== 'cwRaise' && (a.blows.length || a.cwFl && a.cwFl.length);
  // the big hit: Cold Front's slam; otherwise the heaviest blow (the last of equals); Her Song's wrong note
  const bigOf = (V, a) => {
    const ice = (a.cwFl || []).find(f => f.kind === 'onice');
    if (ice) { const W = cwWaveSpot(V, a); return { L: ice.L, x: W.x - 26, y: W.y - 22 }; }
    let B = null; for (const b of a.blows) if ((b.tgt || a.target) && !b.def.cwTrick && (!B || (b.def.cwWrong ? 99 : b.def.wt) >= (B.def.cwWrong ? 99 : B.def.wt))) B = b;
    if (!B) return null; const h = cwHeroAt(V, a, B.tgt || a.target, B.L).mid; return { L: B.L, x: h.x, y: h.y };
  };
  const first = a => { const L = a.blows.filter(b => !b.def.cwTrick).map(b => b.L); return L.length ? Math.min(...L) - 0.5 : a.t0 + 2; };
  const cc0 = ART.stranger.cineCam, cd0 = ART.stranger.cineDark, r0 = View.rate0;
  ART.stranger.cineCam = function (V, a, t, c) {
    if (!mine(a)) return cc0 ? cc0.call(this, V, a, t, c) : null;
    if (Settings.motion === 'reduced') return null;
    const z0 = c.z, go = (k, x, y, z) => { if (k > 0) c = { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, Math.max(z, z0 * z / 1.2), k) }; };          // (zooms relative to the fight's own camera: it is often at 1.5 already)
    const bv = V.of(a.actor), B = bv ? { x: bv.x, y: bv.y } : a.actor, W = a.cwWalk, lay = (a.cwFl || []).find(f => f.kind === 'lay');
    if (W) { go(win(t, a.t0 + 0.3, W.go, 0.5, 0.3), B.x - 34, B.y - 52, 1.5); go(win(t, W.go, W.back + 0.2, 0.3, 0.6), B.x - 10, B.y - 42, 1.3); }
    else if (a.id === 'cwAll') {          // (in on him as he draws his sword and they come up; then over to the party, wide enough for the line over them)
      const up = Math.min(...a.cwFl.map(f => f.up)), Lz = Math.max(...a.blows.map(b => b.L)), R = cwRow(V.F), px = R.length ? R.reduce((s, h) => s + h.x, 0) / R.length : B.x - 200;
      go(win(t, a.t0 + 0.3, up + 0.35, 0.5, 0.35), B.x - 30, B.y - 52, 1.5);
      const k = win(t, up + 0.4, Lz + 0.6, 0.5, 0.6); if (k > 0) c = { x: lerp(c.x, px + 20, k), y: lerp(c.y, FIGHT_Y - 70, k), z: lerp(c.z, 1.2, k) };
    }
    else if (a.cwSong) go(win(t, a.t0 + 0.3, a.cwSong.r0 - 0.7, 0.5, 0.45), B.x - 30, B.y - 62, 1.45);
    else if (lay) { go(win(t, a.t0 + 0.3, lay.go + 0.3, 0.5, 0.3), B.x - 36, B.y - 60, 1.45); go(win(t, lay.go + 0.3, lay.L + 0.55, 0.5, 0.45), lay.tgt.x + 34, lay.tgt.y - 30, 1.75); }
    else go(win(t, a.t0 + 0.3, first(a), 0.5, 0.35), B.x - 40, B.y - 40, 1.5);
    const G = bigOf(V, a); if (G) go(win(t, G.L - 0.4, G.L + 0.5, 0.18, 0.35), G.x, G.y, 1.45);
    return c;
  };
  ART.stranger.cineDark = function (V, a, t) {
    const k0 = cd0 ? cd0.call(this, V, a, t) || 0 : 0; if (!mine(a)) return k0;
    const G = bigOf(V, a), lay = (a.cwFl || []).find(f => f.kind === 'lay'), end = a.cwSong ? a.cwSong.r0 - 0.7 : a.cwWalk ? a.cwWalk.go : lay ? lay.L + 0.55 : first(a);
    return Math.max(k0, 0.24 * win(t, a.t0 + 0.3, end, 0.5, 0.35), G ? 0.4 * win(t, G.L - 0.3, G.L + 0.3, 0.12, 0.3) : 0);
  };
  View.rate0 = function (t) {          // (a breath of slow motion on the big hit)
    const r = r0.call(this, t), a = this.F && this.F.act; if (!mine(a) || Settings.motion === 'reduced') return r;
    const G = a.cwBigL != null ? a.cwBigL : (a.cwBigL = (bigOf(this, a) || { L: -9 }).L);
    return r * (1 - 0.68 * win(t, G - 0.24, G + 0.06, 0.06, 0.22));
  };
}
