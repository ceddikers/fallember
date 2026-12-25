'use strict';
// THE ASH MOTHER: where each of her runs, what her copies do while she acts, her effects, sounds, entrance and fall
// (moves: ashmother-moves.js; body: ashmother.js).
//
// Everything here is ash or ember. A tail comes off as a stream of ash and stands up as a copy; burst, the copy goes back
// to her the same way and the tail grows again. Her fire only ever comes up as something of hers: a jackal's head.

const AM_CLOUD = ['#c8bfae', '#9c9488', '#706a68', '#4a464a', '#262328'];          // (her ash: darker than the pens', or it glares under her)
const amBlow = (a, i) => a.blows[Math.min(i, a.blows.length - 1)].L - a.t0;
const amS = (a, t) => View.dispTime(a, t) - a.t0;          // seconds into the move, as shown
const amV = F => View.vis.find(v => v.u.kind === 'ashmother') || null;
function amPt(v, name) { const q = amSpot(v.p || v.art.poses.idle, name); return { x: v.x + q.x, y: v.y + (v.lift || 0) + q.y }; }
const amTo = b => { const v = View.of(b.tgt || (View.F.act && View.F.act.target)); return v ? { x: v.x, y: v.u.y - 24 + Math.min(0, v.lift || 0), fy: v.u.y, v } : null; };

// ================================================================ her runs
const AM_SIDE = [1, -1, 2, -2];          // (which side of her each copy stands up on)
// For each of her: P, the way she goes ([s, x, y] points, speeds carried through), and K, her poses on it ([s, pose, in, ease]).
function amTracks(a) {
  if (a.amTr) return a.amTr; const F = View.F, T = a.amTr = {}, all = F.units.filter(u => amIs(u) || (amCp(u) && !u.down));
  if (a.id === 'amSplit' || a.id === 'amFive') {
    // two come up where her tails were, and the three of them cross to their places
    const M = a.actor, O = a.amFrom && a.amFrom[M.id] || { x: M.x, y: M.y };
    for (const u of F.units.filter(u => amIs(u) || amCp(u))) {
      if (amCp(u) && u.down) continue; const own = amIs(u), up = AM_SIDE[u.amTail] || 0, S = own ? O : { x: O.x + 40, y: O.y + up * 17, }, dx = u.x - S.x, go = own ? 1.3 : 1.42 + 0.06 * u.amTail;
      // (off toward the party a little first, and round to the place)
      const m = { x: (S.x + u.x) / 2 - 26, y: (S.y + u.y) / 2 + (own ? 5 : up * 8) };
      T[u.id] = { P: [[go, S.x, S.y], [go + 0.4, m.x, m.y], [go + 0.95, u.x, u.y]], from: own ? 0 : -9, S,
        K: own ? null : [[0, 'spFlareF', 0], [1.2, 'spFlareF', 0.1], [go + 0.12, 'trot', 0.2], [go + 0.75, 'trot', 0.1], [go + 1.05, 'idle', 0.28, 'out']] };
    }
  } else if (a.id === 'amFangs') {
    all.forEach((u, i) => {
      const B = a.blows.filter(b => b.body === u.id), H = { x: u.x, y: u.y }, P = [], K = [[0.45, 'coil', 0.4]]; if (!B.length) return;
      const tv = B[0].tgt || a.target, X = tv.x, Y = tv.y, sg = H.y > Y + 4 ? 1 : H.y < Y - 4 ? -1 : (i % 2 ? 1 : -1), l = B[0].L - a.t0;
      P.push([l - 0.62, H.x, H.y], [l - 0.26, lerp(H.x, X + 74, 0.62), lerp(H.y, Y, 0.55) + sg * 6], [l, X + 72, Y + sg * 2], [l + 0.16, X + 2, Y - sg * 4], [l + 0.36, X - 66, Y - sg * 11]);
      K.push([l - 0.62, 'coilB', 0.15], [l - 0.42, 'run', 0.18, 'in'], [l - 0.12, 'open', 0.18, 'out'], [l - 0.02, 'bite', 0.11, 'in'], [l + 0.16, 'biteF', 0.14, 'out'], [l + 0.4, 'skid', 0.2, 'out']);
      let e = l + 0.36;
      if (B[1]) {          // (alone: round, and back through them the other way)
        const m = B[1].L - a.t0;
        P.push([l + 0.56, X - 96, Y - sg * 3], [m, X - 70, Y + sg * 2], [m + 0.16, X + 2, Y + sg * 6], [m + 0.36, X + 70, Y + sg * 6], [m + 0.85, H.x, H.y]);
        K.push([m - 0.14, 'run', 0.14], [m - 0.05, 'open', 0.1, 'out'], [m - 0.02, 'bite', 0.07, 'in'], [m + 0.16, 'biteF', 0.14, 'out'], [m + 0.34, 'homeRun', 0.18], [m + 0.75, 'homeRun', 0.1], [m + 1.15, 'idle', 0.34, 'out']); e = m + 1.15;
      } else {          // (round behind whoever it was, wide, and home)
        P.push([l + 0.52, X - 72, Y + sg * 4], [l + 0.74, X - 8, Y + sg * 25], [l + 0.95, lerp(X, H.x, 0.5), lerp(Y, H.y, 0.5) + sg * 20], [l + 1.22, H.x, H.y]);
        K.push([l + 0.62, 'homeRun', 0.2], [l + 1.1, 'homeRun', 0.1], [l + 1.5, 'idle', 0.34, 'out']); e = l + 1.5;
      }
      T[u.id] = { P, K, e };
    });
  } else if (a.id === 'amHowl') {
    const L = a.blows.map((b, i) => amBlow(a, i)), end = L[L.length - 1];
    for (const u of all) if (amCp(u)) {
      const d = 0.07 + 0.06 * u.amTail, K = [[0.5 + d, 'hwLow', 0.45], [0.95 + d, 'hwDraw', 0.4], [1.28 + d, 'howl', 0.26, 'in']];
      L.forEach((l, i) => { if (i) K.push([l - 0.3 + d, 'howlD', 0.2]); K.push([l - 0.02 + d, 'howlH', 0.16, 'in'], [l + 0.2 + d, 'howl', 0.2, 'out']); });
      K.push([end + 0.4 + d, 'howl', 0.1], [end + 0.75 + d, 'hwOff', 0.3], [end + 1.2 + d, 'idle', 0.42, 'out']); T[u.id] = { K };
    }
  } else if (a.id === 'amEyes') {
    // the copies drop too, and look where she looks, with nothing to look with
    for (const u of all) if (amCp(u)) T[u.id] = { K: [[0.6 + 0.08 * u.amTail, 'stLow', 0.45], [2.2, 'stLow', 0.1], [2.8, 'idle', 0.5, 'out']] };
  } else if (a.id === 'amRing') {
    // all of them round the party in one line; as each comes to the near end of the ring she cuts across it, through one of them
    const C = amMid(F), busy = {}; a.blows.forEach((b, i) => (busy[b.body] = busy[b.body] || []).push(b));
    all.forEach((u, i) => {
      const B = busy[u.id], H = { x: u.x, y: u.y }, P = [], K = [[0.3, 'coil', 0.28]], l0 = B ? B[0].L - a.t0 : amBlow(a, 0) + 0.45 * (all.filter(q => !busy[q.id]).indexOf(u) + 0.5), R = l0 - 0.32; let j = R; while (j - AM_LAP > 0.62) j -= AM_LAP;
      P.push([j - 0.42, H.x, H.y]); K.push([j - 0.4, 'coilB', 0.12], [j - 0.2, 'ringRun', 0.18, 'in']);
      const ring = (s0, s1) => { for (let s = s0; s < s1 - 1e-6; s += AM_LAP / 8) { const o = amRingAt(C, s - R); P.push([s, o.x, o.y]); } };
      ring(j, R); let e = R;
      if (B) {
        const cut = (l, X, Y, d) => { P.push([l, X - d * 72, Y + 2], [l + 0.16, X - d * 2, Y]); K.push([l - 0.14, 'ringRun', 0.1], [l - 0.06, 'snapOpen', 0.12, 'out'], [l - 0.01, 'snap', 0.08, 'in'], [l + 0.14, 'biteF', 0.12, 'out'], [l + 0.34, 'ringRun', 0.16]); };
        const q = amRingAt(C, 0); P.push([R, q.x, q.y]); cut(l0, B[0].tgt.x, B[0].tgt.y, -1); e = R + AM_LAP / 2;
        if (B[1]) { const m = B[1].L - a.t0, o = amRingAt(C, AM_LAP / 2); P.push([l0 + 0.4, o.x + 4, o.y]); cut(m, B[1].tgt.x, B[1].tgt.y, 1); P.push([m + 0.46, C.x + AM_RX + 8, C.y + 6]); e = m + 0.46; }
        else { ring(e, R + AM_LAP); e = R + AM_LAP; const o = amRingAt(C, 0); P.push([e, o.x, o.y - 6]); }
      } else { ring(R, R + AM_LAP); e = R + AM_LAP; const o = amRingAt(C, 0); P.push([e, o.x, o.y - 6]); }
      P.push([e + 0.5, H.x, H.y]); K.push([e, 'homeRun', 0.2], [e + 0.4, 'homeRun', 0.1], [e + 0.8, 'idle', 0.34, 'out']); T[u.id] = { P, K, e: e + 0.8 };
    });
  } else if (a.id === 'amTri') {
    all.forEach((u, i) => {
      const H = { x: u.x, y: u.y }, N = [0, 1, 2].filter(n => a.blows[n].body === u.id), P = [], K = [[0.3, 'coil', 0.28]]; if (!N.length) return;
      N.forEach((n, k) => { const l = amBlow(a, n), [A, B] = amTriLine(a, n); if (!k) { P.push([l - 0.62, H.x, H.y]); K.push([l - 0.6, 'coilB', 0.14], [l - 0.4, 'run', 0.18, 'in']); } P.push([l - 0.2, A[0], A[1]], [l + 0.2, B[0], B[1]]); K.push([l - 0.2, 'drag', 0.16], [l + 0.18, 'drag', 0.1]); });
      const f = amBlow(a, 3), [A, B] = amTriLine(a, N[N.length - 1]), l = amBlow(a, N[N.length - 1]), q = Math.hypot(B[0] - A[0], B[1] - A[1]), E = [B[0] + (B[0] - A[0]) / q * 18, B[1] + (B[1] - A[1]) / q * 10], out = f + 0.6 + 0.07 * i;
      P.push([l + 0.38, E[0], E[1]], [out, E[0], E[1]], [out + 0.3, a.target.x + 20, a.target.y + (E[1] > a.target.y ? 40 : -42)], [out + 0.8, H.x, H.y]);
      K.push([l + 0.32, 'skid', 0.12, 'out'], [l + 0.52, 'corner', 0.18], [f - 0.2, 'barkUp', 0.16], [f - 0.02, amIs(u) ? 'bark' : 'corner', 0.1, 'in'], [f + 0.3, 'corner', 0.24, 'out'], [out, 'corner', 0.1], [out + 0.16, 'homeRun', 0.16], [out + 0.74, 'homeRun', 0.1], [out + 1.1, 'idle', 0.34, 'out']);
      T[u.id] = { P, K, e: out + 1.1, stand: [l + 0.3, out], face: [a.target.x - E[0], a.target.y - E[1]] };
    });
  } else if (a.id === 'amSwap') {
    const O = all.map(u => a.amFrom && a.amFrom[u.id] || { x: u.x, y: u.y }), C = { x: O.reduce((n, o) => n + o.x, 0) / O.length, y: O.reduce((n, o) => n + o.y, 0) / O.length }; a.amC = C;
    all.forEach((u, i) => {
      const o = O[i], k = 0.04 * i, dx = C.x - o.x, dy = C.y - o.y, l = Math.hypot(dx, dy * 2) || 1, f = 56 / l;
      T[u.id] = { S: o, P: [[0.34 + k, o.x, o.y], [0.66 + k, C.x + (i % 2 ? 7 : -7), C.y + (i % 3 - 1) * 5], [0.94 + k, C.x + dx * f + 6 * (i - 1), C.y + clamp(dy * f, -26, 26)], [1.5 + k, u.x, u.y]],
        K: [[0.26, 'coil', 0.24], [0.42 + k, 'run', 0.14, 'in'], [1.3 + k, 'homeRun', 0.2], [1.45 + k, 'homeRun', 0.1], [1.85 + k, 'idle', 0.36, 'out']], e: 1.85 + k };
    });
  } else if (a.id === 'amCoals') {
    for (const u of all) {
      const B = a.blows.filter(b => b.body === u.id), K = [[0.44, 'dgTurn', 0.38]]; if (!B.length) { T[u.id] = { K: [[0.5, 'spLow', 0.4], [3.6, 'spLow', 0.1], [4.1, 'idle', 0.4, 'out']] }; continue; } let s = 0.54, f = 0;
      for (const b of B) { const k = b.L - a.t0 - AM_FLY; if (f) K.push([f + 0.3, 'dgTurn', 0.2, 'out']), s = Math.max(s, f + 0.42); while (s < k - 0.2) { K.push([s, Math.round(s / 0.11) % 2 ? 'dgA' : 'dgB', 0.1]); s += 0.11; } K.push([k - 0.08, 'dgKick', 0.1], [k + 0.04, 'dgKickF', 0.1, 'out']); f = k; }
      K.push([f + 0.4, 'dgLook', 0.3], [f + 1, 'dgLook', 0.1], [f + 1.5, 'idle', 0.42, 'out']); T[u.id] = { K };
    }
  } else if (a.id === 'amPack') {
    const C = amMid(F), last = amBlow(a, a.blows.length - 1), b = a.blows[a.blows.length - 1];
    all.forEach((u, i) => {
      if (!amIs(u)) {          // (the copies stay and sing it on, one after another, till she has landed)
        const d = 0.05 * i, K = [[0.5 + d, 'hwLow', 0.4], [0.86 + d, 'hwDraw', 0.32], [1.1 + d, 'howl', 0.22, 'in']]; for (let s = 2 + d; s < last - 0.7; s += 1.7) K.push([s, 'howlD', 0.35], [s + 0.35, 'howlH', 0.28], [s + 0.8, 'howl', 0.35]);
        K.push([last + 0.2 + d, 'howl', 0.2], [last + 0.6 + d, 'hwOff', 0.3], [last + 1.1 + d, 'idle', 0.4, 'out']); T[u.id] = { K }; return;
      }
      const H = { x: u.x, y: u.y }, R = last - 0.66, P = [], K = [[0.45, 'hwLow', 0.4], [0.8, 'hwDraw', 0.32], [1.05, 'howlH', 0.22, 'in'], [1.45, 'howl', 0.2]]; let j = R; while (j - AM_LAP > 2.05) j -= AM_LAP;
      P.push([j - 0.45, H.x, H.y]); K.push([j - 0.42, 'coilB', 0.14], [j - 0.22, 'ringRun', 0.18, 'in']); for (let s = j; s < R - 1e-6; s += AM_LAP / 8) { const o = amRingAt(C, s - R, 12); P.push([s, o.x, o.y]); } const q = amRingAt(C, 0, 12); P.push([R, q.x, q.y]);
      const X = b.tgt.x, Y = b.tgt.y, up = last - 0.46; P.push([up, X + 138, lerp(q.y, Y, 0.45)], [last, X + 62, Y + 1], [last + 0.3, X + 58, Y + 1], [last + 0.75, X + 62, Y + 1], [last + 1.3, H.x, H.y]);
      K.push([R - 0.02, 'ringRun', 0.1], [up - 0.03, 'lpCoil', 0.15], [up + 0.13, 'lpUp', 0.14, 'out'], [last - 0.12, 'lpOver', 0.16], [last, 'lpLand', 0.11, 'in'], [last + 0.34, 'lpLand', 0.1], [last + 0.75, 'glare', 0.3], [last + 0.95, 'homeRun', 0.2], [last + 1.24, 'homeRun', 0.1], [last + 1.65, 'idle', 0.36, 'out']);
      T[u.id] = { P, K, e: last + 1.65, jump: [up, last, 54] };
    });
  }
  return T;
}
// the ring round the party: its middle, its size, and how long once round it takes. From the near end (their right) it goes by
// the front, the far end, the back
const AM_RX = 136, AM_RY = 50, AM_LAP = 1.35, AM_FLY = 0.8;
function amMid(F) { const H = F.units.filter(u => u.side === 'hero' && !u.down), n = H.length || 1; return { x: H.reduce((m, u) => m + u.x, 0) / n + 4, y: clamp(H.reduce((m, u) => m + u.y, 0) / n, 262, 294) }; }
function amRingAt(C, s, o = 0) { const th = s / AM_LAP * TAU; return { x: C.x + (AM_RX + o) * Math.cos(th), y: C.y + (AM_RY + o * 0.3) * Math.sin(th) }; }
// Fire Triangle: its three lines, each past the one in the middle. The second is run the other way when the same one draws the third
function amTriLine(a, n) {
  const X = a.target.x, Y = a.target.y, c = clamp((347 - Y) / 30, 0.45, 1), h = clamp((Y - 216) / 50, 0.5, 1), L = [[[104, 28], [-92, 28]], [[42, -54], [-76, 36]], [[90, 36], [-64, -54]]][n].map(([x, y]) => [X + x, Y + y * (y > 0 ? c : h)]);
  return n === 1 && a.blows[1].body === a.blows[2].body ? [L[1], L[0]] : L;
}
const AM_RUN = { amSplit: 2, amFive: 2, amFangs: 1, amRing: 1, amTri: 1, amSwap: 1, amPack: 1 };
function amPosAt(v, t) {
  const u = v.u; if (!amIs(u) && !amCp(u)) return null; v.amOn = 0;
  if (amCp(u) && u.down) return v.amAt ? Object.assign({ up: v.amAt.up || 0, flip: null }, { x: v.amAt.x, y: v.amAt.y }) : null;          // (it goes where it was burst)
  if (u.down) return null;
  const F = View.F, a = F.act; if (!a || !AM_RUN[a.id]) return null;
  const T = amTracks(a)[u.id]; if (!T || !T.P) return null;
  const s = amS(a, t), P = T.P; if (s < P[0][0] && !T.S) return null; if (s > T.e + 0.1 && T.e) return null;
  const o = s < P[0][0] ? { x: P[0][1], y: P[0][2] } : ajSpline(P, s); if (s > P[0][0] && s < P[P.length - 1][0] + 0.06) v.amOn = AM_RUN[a.id];
  if (a.id === 'amSwap' && s > 0.98) v.amOn = 2;
  if (T.stand && s > T.stand[0] && s < T.stand[1]) { v.amOn = 3; v.amFace = Math.atan2(T.face[1] * 2.4, -T.face[0]) / D2R; if (v.amFace < 0) v.amFace += 360; }
  return { x: Math.round(o.x), y: Math.round(o.y), up: T.jump && s > T.jump[0] && s < T.jump[1] ? Math.round(T.jump[2] * 4 * (k => k * (1 - k))(Math.pow((s - T.jump[0]) / (T.jump[1] - T.jump[0]), 0.85))) : Math.max(0, Math.round((v.amJy || 0))), flip: null };
}
{
  const hook = () => {
    if (View.posHook && View.posHook.am) return; const ph0 = View.posHook;
    const h = function (v, t) { const o = ph0 ? ph0.call(this, v, t) : null; return o || amPosAt(v, t); };
    if (ph0) for (const k in ph0) h[k] = ph0[k]; h.am = true; View.posHook = h;
  };
  const rs0 = View.reset; View.reset = function (F) { hook(); return rs0.call(this, F); };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', hook);
  // her own poses in Three Fangs go by which of the three beats is hers
  ART.ashmother.keysOf = function (a, K) { if (a.id === 'amSplit' || a.id === 'amFive' || (!a.blows.length && a.id !== 'amSwap') || a.move.who !== 'ashmother') return K; const T = amTracks(a)[a.actor.id]; return T && T.K ? T.abs || (T.abs = T.K.map(k => ({ t: a.t0 + k[0], pose: k[1], in: k[2], ease: k[3] }))) : K; };
  // and what each copy does while she acts
  const po = View.poseOf;
  View.poseOf = function (v, t) {
    const r = po.call(this, v, t), a = this.F.act || this.F.lastAct; v.amJy = 0;
    if (!r || v.u.kind !== 'amcopy' || v.u.down || !a || a.actor.kind !== 'ashmother' || !a.blows || !MOVES[a.id] || a.move.who !== 'ashmother') return r;
    const T = a.amTr || (this.F.act === a ? amTracks(a) : null), Q = T && T[v.u.id]; if (!Q || !Q.K) return r;
    const s = amS(a, t), end = Q.K[Q.K.length - 1][0]; if (s < 0 || s > end + 0.02) return r;
    if (!Q.abs) Q.abs = Q.K.map(k => ({ t: k[0], pose: k[1], in: k[2], ease: k[3] }));
    const p = poseAt(Q.abs, v.art.poses, 'idle', s), k = (a.move.amSplit ? 1 : smooth(clamp(s / 0.2, 0, 1))) * (1 - smooth(clamp((s - end + 0.28) / 0.28, 0, 1)));
    r.p = poseMix(r.p, p, k); r.p.adv = 0; return r;
  };
}

// ================================================================ the effects
FX_FLOOR.add('amScratch'); FX_FLOOR.add('amDrift'); FX_FLOOR.add('amStare');
// a stream of ash through the air along a bowed line from a place to a place: a tail going to stand up, or coming home.
// e: from(), to(): where (looked up each frame), bow, D (how long the head takes), w, hot
FX_KINDS.amStream = (q, e, u, dt) => {
  const A = e.A || (e.A = e.from()), B = e.to(), k = easeInOut(clamp(dt / e.D, 0, 1)), tail = clamp((dt - e.D * 0.35) / (e.D * 0.75), 0, 1), n = 16, P = [], dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1;
  const at = f => ({ x: A.x + dx * f - dy / l * e.bow * 4 * f * (1 - f), y: A.y + dy * f + dx / l * e.bow * 4 * f * (1 - f) + Math.sin(f * 7 - dt * 9) * 2.5 });
  const k0 = easeInOut(tail); if (k - k0 < 0.03) return;
  for (let i = 0; i <= n; i++) { const c = at(lerp(k, k0, i / n)); P.push([c.x, c.y]); }
  A2FX.stream(q, P, { w: e.w || 7, T: e.T || A2FX.ASH, hot: e.hot || 0, t: dt, seed: e.seed || 3 });
};
const easeInOut = k => k * k * (3 - 2 * k);
// Three Fangs: what she leaves along the line of a bite. Hers is sparks off her teeth and a low red tear in the air; a
// copy's is ash. e: pts (the way her jaws went), own
FX_KINDS.amTear = (q, e, u, dt) => {
  const P = e.P, n = P.length - 1, head = clamp(dt / 0.1, 0, 1), old = clamp((dt - 0.08) / (e.life - 0.08), 0, 1), C = e.own ? ['#fff6d8', '#ffc050', '#ff7a1e', '#b8380e', '#3a0c06'] : ['#dcd4c0', '#b6ad9c', '#8e867c', '#68635f', '#38363a'];
  for (let j = 0; j < 3; j++) {          // (three teeth, three lines)
    const off = (j - 1) * 6; for (let s = 0; s <= 60; s++) {
      const f = s / 60; if (f > head || f < old * 1.1 - 0.15 * hash2(s, j, 5)) continue; const i = Math.min(n - 1, Math.floor(f * n)), g = f * n - i, x = lerp(P[i][0], P[i + 1][0], g), y = lerp(P[i][1], P[i + 1][1], g) + off * Math.sin(f * Math.PI) + off * 0.3;
      const w = Math.sin(f * Math.PI) * (j === 1 ? 3.6 : 2.2) * (1 - old * 0.6), c = C[clamp(Math.floor(old * 4 + (1 - f) * 1.6 + (j === 1 ? 0 : 0.7)), 0, 4)];
      bzPx(q, x, y - w / 2, 2, Math.max(1, Math.round(w)), c); if (w > 2 && old < 0.4) bzPx(q, x, y - 0.5, 2, 1, C[0]);
    }
  }
};
// her jaws, as they close on someone: two rows of ember teeth, in the shape of a bite
FX_KINDS.amBite = (q, e, u, dt) => {
  const k = clamp(dt / 0.07, 0, 1), g = lerp(17, 2, k * k), old = clamp((dt - 0.1) / (e.life - 0.1), 0, 1), C = e.own ? ['#fffbe8', '#ffd070', '#ff8a2c', '#8a200c'] : ['#f0e8d4', '#b6ad9c', '#807b77', '#38363a'], R = e.own ? 17 : 13, n = e.own ? 6 : 5;
  if (old >= 1) return;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n * 2 - 1, x = e.x + f * R, yb = e.y + s * (g + R * 0.62 * Math.sqrt(1 - f * f * 0.8)), len = (i % 2 ? 7 : 10) * (e.own ? 1 : 0.75) * (1 - old);
    for (let j = 0; j < len; j++) { const w = Math.max(1, Math.round((1 - j / len) * 4)); bzPx(q, x - w / 2 - 0.5, yb - s * j, w + 1, 1, C[3]); bzPx(q, x - w / 2, yb - s * j, w, 1, C[clamp(Math.floor(j / len * 2 + old * 2), 0, 2)]); }
  }
};
// Pyre Howl: a jackal's head of fire comes up out of the ground round them, muzzle to the sky: one jaw in front of them and
// one behind, teeth inward. The jaws shut on the blow. e: x, fy, seed, dir (the side the long jaw is on); it begins 0.34 before
const AM_JAW = 0.34;
FX_KINDS.amPyre = (q, e, u, dt) => {
  const s = dt - AM_JAW, up = easeOut(clamp(dt / 0.22, 0, 1)), shut = Math.pow(clamp((s + 0.1) / 0.1, 0, 1), 2), cut = clamp((s - 0.22) / 0.55, 0, 1), h = up, S = [], w = e.dir || -1, x = e.x, y = e.fy + 3, sway = Math.sin(dt * 8) * 1.5 * (1 - shut);
  const bez = (A, f) => { const g = 1 - f; return [g * g * g * A[0][0] + 3 * g * g * f * A[1][0] + 3 * g * f * f * A[2][0] + f * f * f * A[3][0], (g * g * g * A[0][1] + 3 * g * g * f * A[1][1] + 3 * g * f * f * A[2][1] + f * f * f * A[3][1]) * h]; };
  const U = [[w * 23, 0], [w * lerp(39, 30, shut), 34], [w * lerp(34, 21, shut), 66], [w * lerp(19, -3, shut) + sway, 98]], D = [[-w * 21, 0], [-w * lerp(37, 28, shut), 26], [-w * lerp(34, 22, shut), 52], [-w * lerp(22, 1, shut) - sway, 78]], ht = 0.76 + 0.12 * shut * (1 - cut);
  const limb = (A, r0, r1, n) => { for (let i = 0; i <= n; i++) { const f = i / n, c = bez(A, f); S.push([x + c[0], y - c[1], lerp(r0, r1, Math.pow(f, 0.8)) * (0.5 + 0.5 * up), ht * (1 - 0.14 * f)]); } };
  limb(U, 15, 4.5, 17); limb(D, 12, 3.5, 14);
  for (let i = 0; i <= 8; i++) S.push([x + lerp(-19, 19, i / 8), y - 2, 6.5, ht * 0.9]);          // (the back of its throat, under their feet)
  for (const j of [0, 1]) for (let i = 0; i <= 7; i++) { const f = i / 7, b = bez(U, 0.16 + j * 0.14); S.push([x + b[0] + w * (6 + f * (23 - j * 4)), y - b[1] - (12 * f * f - 4 * f) * h, lerp(6.5, 1.5, f), ht * (0.95 - 0.3 * f)]); }          // (two ears, laid back)
  bzBlaze(q, S, { t: dt + e.seed, seed: e.seed, lick: 7 + 10 * cut, cut: cut * 0.95, big: true });
  if (up < 0.5 || cut > 0.4) return;
  for (const [A, n, m] of [[U, 7, 1], [D, 6, -1]]) for (let i = 0; i < n; i++) {          // its teeth, off the inside of each jaw
    const f = 0.34 + i / n * 0.6, c = bez(A, f), d = bez(A, f + 0.03), tx = d[0] - c[0], ty = -(d[1] - c[1]), l = Math.hypot(tx, ty) || 1, r = lerp(m > 0 ? 15 : 12, m > 0 ? 4.5 : 3.5, Math.pow(f, 0.8)), len = (i % 2 ? 7 : 11) * (i === n - 1 ? 1.15 : 1); let nx = -ty / l, ny = tx / l; if (nx * c[0] > 0) { nx = -nx; ny = -ny; }
    for (let j = 0; j < len; j++) { const g = 1 - j / len, bx = x + c[0] + nx * (r * 0.55 + j) + tx / l * j * 0.25, by = y - c[1] + ny * (r * 0.55 + j) + ty / l * j * 0.25, t2 = Math.max(1, Math.round(4 * g)); bzPx(q, bx, by - t2 / 2 - 0.5, 1 + (t2 > 2 ? 1 : 0), t2 + 1, '#b8380e'); bzPx(q, bx, by - t2 / 2, 1 + (t2 > 2 ? 1 : 0), t2, g > 0.25 ? '#fffbe8' : '#ffe0a0'); }
  }
  { const c = bez(U, 0.42), ex = Math.round(x + c[0] + w * 2), ey = Math.round(y - c[1]); for (let j = -7; j <= 6; j++) { const l = Math.round(6.5 * Math.sqrt(1 - j * j / 56)), x0 = ex + w * (-3 - j * 0.45); for (let i = 0; i < l; i++) bzPx(q, x0 + w * i, ey + j, 1, 1, '#2a0604'); } bzPx(q, ex - 1, ey - 1, 2, 3, '#fffbe8'); }          // and its eye
};
// where it is going to come up: ash drawn in over the floor to them, and two ember eyes opening in the ground. Who, not when:
// the eyes open at once and stay open till the head is up. e: x, fy, seed
FX_KINDS.amStare = (q, e, u, dt) => {
  const op = smooth(clamp(dt / 0.16, 0, 1)), go = clamp((dt - e.life + 0.12) / 0.12, 0, 1);
  for (let i = 0; i < 34; i++) { const z = j => hash2(i, j, e.seed), f = (dt * (0.9 + z(1)) + z(2)) % 1, r = 46 * (1 - f) + 6, an = z(3) * TAU + f * 1.3; bzPx(q, e.x + Math.cos(an) * r, e.fy + 1 + Math.sin(an) * r * 0.32, f > 0.6 ? 2 : 3, 1, f > 0.82 ? '#ff9a38' : A2FX.ASH[f > 0.5 ? 2 : 3], 0.5 + 0.5 * f); }
  for (const s of [-1, 1]) { const w = Math.round(8 * op * (1 - go)), x = Math.round(e.x + s * 11), y = e.fy + 2; for (let j = -2; j <= 2; j++) { const l = Math.round(w * Math.sqrt(1 - j * j / 7)), sl = s * j * -0.8; if (l > 0 && Math.abs(j) <= 2 * op) { bzPx(q, x - l + sl, y + j, l * 2, 1, Math.abs(j) === 2 ? '#8a200c' : Math.abs(j) === 1 ? '#ff8a2c' : '#ffe9a8'); if (!j) bzPx(q, x - 1, y - 1, 2, 3, '#2a0604'); } } }
};
// the howl itself: rings of shaken air going up from her mouth, ash carried on them. e: x, y, own
FX_KINDS.amSong = (q, e, u, dt) => {
  for (let i = 0; i < 3; i++) {
    const a = dt - i * 0.09; if (a < 0) continue; const k = a / (e.life - 0.18); if (k >= 1) continue; const r = 5 + 40 * easeOut(k), cx = e.x - 10 * k, cy = e.y - 26 * k;
    for (let j = 0; j < 46; j++) { const an = (-165 + j / 45 * 120) * D2R, n = hash2(j, i, 9); if (n < k * 0.9) continue; bzPx(q, cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.8, n > 0.7 ? 2 : 1, 1, e.own ? (k < 0.25 ? '#ffe9a8' : k < 0.5 ? '#ff9a38' : A2FX.ASH[2]) : A2FX.ASH[k < 0.4 ? 1 : 2]); }
  }
};
// Ember Eyes. The end of the beams along the floor at s: in from the side, through them, past, and back through them
function amBeamAt(a, s) {
  const c = amTo(a.blows[0]); if (!c) return null; const l0 = amBlow(a, 0), l1 = a.blows[1] ? amBlow(a, 1) : l0 + 0.4, K = [[l0 - 0.2, 58, 9], [l0, 0, 0], [l0 + 0.16, -44, -5], [l0 + 0.23, -46, -2], [l1, 0, 3], [l1 + 0.16, 54, 13]];
  if (s <= K[0][0]) return { x: c.x + K[0][1], y: c.fy + K[0][2], c }; const o = ajSpline(K, s); return { x: c.x + o.x, y: c.fy + o.y, c };
}
const amBeamSpan = a => [amBlow(a, 0) - 0.2, (a.blows[1] ? amBlow(a, 1) : amBlow(a, 0) + 0.4) + 0.16];
// (where they end: on the floor, or on whoever is standing there)
function amBeamEnd(a, s) { const g = amBeamAt(a, s); if (!g) return null; const k = Math.exp(-Math.pow((g.x - g.c.x) / 11, 2)); return { x: g.x + 3 * k, y: lerp(g.y, g.c.y, k), g }; }
// two thin beams, white at the heart, from her eyes to there; ash burning up along them
FX_KINDS.amBeam = (q, e, u, dt, t) => {
  const a = e.a, s = amS(a, t), [s0, s1] = amBeamSpan(a); if (s < s0 - 0.03 || s > s1 + 0.1) return; const E = amBeamEnd(a, clamp(s, s0, s1)), v = e.v; if (!E || !v.p || v.u.down) return;
  const on = clamp((s - s0 + 0.03) / 0.06, 0, 1), off = clamp((s - s1) / 0.1, 0, 1), o = amPt(v, 'eye'), W = (1 - off) * (2.1 + 0.6 * Math.sin(t * 70));
  for (const j of [0, 1]) {
    const A = { x: o.x - j * 4, y: o.y - j * 1.5 }, B = { x: lerp(A.x, E.x + (j ? 5 : -3), on), y: lerp(A.y, E.y + (j ? -2 : 2), on) }, dx = B.x - A.x, dy = B.y - A.y, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i <= n; i++) {
      const f = i / n, w = [W * 2 + 1, W + 0.6, Math.max(1, W * 0.5)][pass] * (0.55 + 0.45 * f), jit = pass === 0 ? Math.sin(i * 0.5 - t * 60) * 0.8 : 0, x = A.x + dx * f, y = A.y + dy * f + jit;
      if (pass === 0) { if (bayer(Math.round(x), Math.round(y)) < 0.55) bzPx(q, x, y - w / 2, 1, Math.max(1, Math.round(w)), '#c8340c'); } else bzPx(q, x, y - w / 2, 1, Math.max(1, Math.round(w)), pass === 1 ? (off > 0.3 ? '#ff7a1e' : '#ffb040') : '#fffbe8');
    }
    for (let i = 0; i < 7; i++) { const f = (hash2(i, j, 3) + t * 1.7) % 1, r = ((t * 2.3 + i * 0.31) % 1); bzPx(q, A.x + dx * f, A.y + dy * f - r * 11, 1, 1, r < 0.4 ? '#ffc050' : '#b8380e'); }
  }
  { const R = 8 * (1 - off) * on, x = Math.round(o.x), y = Math.round(o.y); for (let i = -R; i <= R; i++) { const w = Math.abs(i) < R * 0.35 ? 2 : 1; bzPx(q, x + i * 1.6, y, 2, w, Math.abs(i) < R * 0.5 ? '#fffbe8' : '#ffb040'); if (Math.abs(i) < R * 0.6) bzPx(q, x, y + i, w, 1, '#fffbe8'); } }          // (the star in her eye)
};
// the scratch they leave on the floor: melted white where they are, then red, then black; a low flame stands on it. e: a
FX_KINDS.amScratch = (q, e, u, dt, t) => {
  const a = e.a, [s0, s1] = amBeamSpan(a), now = e.done ? s1 : amS(a, t); if (now < s0) return; const N = 150; let prev = null; if (now >= s1 && !e.done) { e.done = true; e.td = t; }
  const age = e.done ? t - e.td : 0, end = Math.min(now, s1), S = []; if (!e.G) e.G = []; for (let i = 0; i <= N; i++) { const s = lerp(s0, s1, i / N); if (s > end) break; const g = e.G[i] || (e.G[i] = amBeamAt(a, s)); if (!g) return;
    const o = end - s + age, wear = clamp((dt - e.life + 0.7) / 0.7, 0, 1); if (hash2(i, 4, 7) < wear) { prev = g; continue; }
    const c = o < 0.07 ? '#fffbe8' : o < 0.16 ? '#ffd070' : o < 0.34 ? '#ff8a2c' : o < 0.62 ? '#c8400e' : o < 1 ? '#5a180a' : '#160c0c', w = o < 0.16 ? 4 : 3;
    if (prev) { const d = Math.max(1, Math.ceil(Math.abs(g.x - prev.x))); for (let j = 0; j < d; j++) { const x = lerp(prev.x, g.x, j / d), y = lerp(prev.y, g.y, j / d); bzPx(q, x, y - 1, 2, w, '#160c0c'); bzPx(q, x, y - (o < 0.16 ? 1 : 0), 2, w - 2 || 1, c); bzPx(q, x, y + 4, 2, 1, c); } }
    if (o > 0.04 && o < 0.6 && i % 3 === 0) S.push([g.x, g.y - 1, 4.2 * (1 - o / 0.6) + 1.6, 0.92 * (1 - o * 0.6)]); prev = g; }
  if (S.length) bzBlaze(q, S, { t, seed: 11, lick: 9 });
};
// a low drift of ash pulled along the floor to a place. e: x, fy, w, in (toward it) or out, seed
FX_KINDS.amDrift = (q, e, u, dt) => {
  for (let i = 0; i < (e.n || 70); i++) {
    const z = j => hash2(i, j, e.seed || 5), st = z(1) * 0.55, k = clamp((dt / e.life - st) / 0.45, 0, 1); if (k <= 0 || k >= 1) continue; const f = k * k, side = z(2) < 0.5 ? -1 : 1, x0 = side * e.w * (0.45 + 0.75 * z(3)), x = e.x + x0 * (1 - f) + (z(4) - 0.5) * 24, y = e.fy + (z(5) - 0.5) * 18 * (1 - f * 0.5) - Math.sin(k * Math.PI) * 9 * z(6);
    const l = 2 + Math.round(5 * Math.sin(k * Math.PI)); bzPx(q, x, y, l, 1, A2FX.ASH[z(7) < 0.3 ? 1 : z(7) < 0.7 ? 2 : 3]); bzPx(q, x + (side < 0 ? -2 : l), y + 1, 2, 1, A2FX.ASH[3]);
  }
};
// ash settling on her, fine and slow
FX_KINDS.amSettle = (q, e, u, dt) => { for (let i = 0; i < 60; i++) { const z = j => hash2(i, j, 17), a = dt - z(1) * (e.life - 1.5), y = e.fy - 96 + a * (34 + 20 * z(2)); if (a < 0 || y > e.fy - 4 - 20 * z(5)) continue; bzPx(q, e.x + (z(3) - 0.5) * 110 + Math.sin(a * 2.4 + i) * 5, y, z(4) < 0.3 ? 2 : 1, 1, A2FX.ASH[z(4) < 0.4 ? 0 : 1], clamp(a * 4, 0, 1)); } };

// Ash Burial: what she digs up comes at them as a wave, low at the back, its lip curling over at the front, and breaks on
// them. e: x0, x1, fy, D (how long it takes), own
FX_FLOOR.add('amLine');
function amHeapCol(q, x, y0, y1, t, seed, lit) {          // one column of ash from y0 (top) down to y1, lit along its top
  const h = y1 - y0; for (let y = Math.round(y0); y < y1; y++) { const d = y - y0, n = hash2(Math.floor(x / 2), Math.floor((y + t * 26) / 2), seed), k = clamp(0.75 + d / 13 + (n - 0.5) * 0.9 + (lit || 0), 0, 3.9); bzPx(q, x, y, 1, 1, AM_CLOUD[Math.floor(k) + (k % 1 > bayer(x, y) ? 1 : 0)] || AM_CLOUD[4]); }
  return h;
}
FX_KINDS.amWave = (q, e, u, dt) => {
  const k = dt / e.D, brk = clamp((dt - e.D) / 0.3, 0, 1), dir = Math.sign(e.x1 - e.x0), m = Math.min(1.1, Math.pow(Math.max(0, k), 1.2)), X = lerp(e.x0, e.x1, m) - dir * 8, fy = Math.round(lerp(e.y0, e.y1, Math.min(1, m))) + 5, up = smooth(clamp(k / 0.5, 0, 1)), H = 54 * up * (1 - brk * brk), len = 112 * (0.3 + 0.7 * up); if (brk >= 1) return;
  for (let r = 0; r < H; r++) {          // row by row: a long back, a hollow face, and the top of it hanging over
    const f = r / H, n = hash2(Math.floor(r / 3), Math.floor(dt * 24), 5), rag = r < 4, back = len * Math.pow(1 - f, 1.35) * (0.94 + 0.1 * Math.sin(f * 19 - dt * 20)) + 3 * n, face = f < 0.62 ? lerp(15, -13, Math.sin(f / 0.62 * Math.PI / 2)) : lerp(-13, 17, Math.pow((f - 0.62) / 0.38, 0.9)), x0 = X + dir * (face + 4 * (hash2(r >> 1, Math.floor(dt * 24), 8) - 0.5)), w = Math.max(2, Math.round(back + face + 8 - (f > 0.62 ? 23 * Math.pow((f - 0.62) / 0.38, 3) : 0)));          // (2026-12-22: the top narrows to a torn edge; it ended in a flat slab)
    for (let i = 0; i < w; i++) { const x = Math.round(x0 - dir * i), y = fy - r + (rag ? 1 : 0); if (rag && hash2(x >> 1, r, 6) > 0.35 + r * 0.18) continue; const top = (1 - f) * 2.1 + i / w * 0.5, hollow = f < 0.72 && i < 10 ? (10 - i) * 0.2 : 0, v = 0.75 + top + hollow + (hash2(x >> 1, (y + Math.floor(dt * 30)) >> 1, 7) - 0.5) * 1.1, c = clamp(v, 0, 3.99); bzPx(q, x, y, 1, 1, AM_CLOUD[Math.floor(c) + (c % 1 > bayer(x, y) ? 1 : 0)]); }
  }
  // (the lip coming down off the top of it, in crumbs)
  for (let j = 0; j < 30 && H > 14; j++) { const z = n => hash2(j, n, 19), a = (dt * 3 + z(1)) % 1, x = X + dir * (20 + a * 13 + z(2) * 6), y = fy - H + 4 + a * a * H * 0.6 + z(3) * 5, r = z(4) < 0.35 ? 4 : 2; bzPx(q, x, y, r, r - 1, AM_CLOUD[1 + Math.floor(z(5) * 2.4)], 1 - a * 0.6); }
  for (let i = 0; i < 34; i++) { const z = j => hash2(i, j, 31), a = (dt * 2.2 + z(1)) % 1, b = z(2), x = X - dir * b * len * 0.7 - dir * a * 14, y = fy - H * Math.pow(1 - b * 0.7, 1.3) - Math.sin(a * Math.PI) * 12 * z(3); bzPx(q, x, y, z(4) < 0.3 ? 2 : 1, 1, z(5) < 0.14 ? '#ff8a2c' : AM_CLOUD[z(5) < 0.6 ? 1 : 2]); }
};
// what she throws up behind her as she digs: spurts of ash, each stroke one. e: x, y, fy, dir, n
FX_KINDS.amSpurt = (q, e, u, dt) => {
  for (let i = 0; i < (e.n || 34); i++) { const z = j => hash2(i, j, e.seed), s = 0.6 + 0.6 * z(1), vx = e.dir * (70 + 130 * z(2)), vy = -(60 + 120 * z(3)), x = e.x + vx * dt * (1 - dt * 0.4), y = Math.min(e.fy + 2, e.y + vy * dt + 320 * dt * dt), a = dt / (e.life * s); if (a >= 1) continue; const r = Math.max(1, Math.round((z(4) < 0.3 ? 6 : 3) * (1 - a))); bzPx(q, x, y, r, Math.max(1, r - 1), z(5) < 0.08 ? '#ff8a2c' : AM_CLOUD[clamp(Math.floor(z(6) * 2 + a * 2.5), 0, 3)]); }
};
// and how it leaves them: up to the waist in it, till they dig themselves out. e: v
FX_KINDS.amHeap = (q, e, u, dt, t) => {
  const v = e.v, on = smooth(clamp(dt / 0.26, 0, 1)), off = e.out ? clamp((t - e.out) / 0.3, 0, 1) : v.u.down || !v.u.amBury ? ((e.out = t), 0) : 0; if (off >= 1) { e.life = dt; return; }
  const X = Math.round(v.u.x), fy = v.u.y + 4, W = 34 + off * 16, H = 27 * on * (1 - off * off);
  for (let i = -Math.round(W); i <= W; i++) { const f = i / W, h = H * Math.pow(Math.max(0, 1 - f * f), 0.75) * (1 - 0.1 * Math.sin(i * 0.5) - 0.12 * hash2(i >> 1, 3, 4)); if (h >= 1) amHeapCol(q, X + i, fy + 3 - Math.abs(f) * 2 - h, fy + 3 - Math.abs(f) * 2, 0, 12, Math.max(0, f) * 1.1); }
  for (let i = 0; i < 7; i++) { const z = j => hash2(i, j, 9), a = (dt * 0.5 + z(1)) % 1, s = z(2) < 0.5 ? -1 : 1; bzPx(q, X + s * (6 + a * 24), fy - H * (1 - a * a) + 1, 2, 1, AM_CLOUD[0], 1 - a); }
};
// the dust of the ring they run: a low band along the ground where feet have just been. e: a, C, s0, s1, o
FX_FLOOR.add('amRound');
FX_KINDS.amRound = (q, e, u, dt) => {
  const on = smooth(clamp(dt / 0.6, 0, 1)) * (1 - smooth(clamp((dt - e.life + 0.6) / 0.6, 0, 1)));
  for (let i = 0; i < 150; i++) { const z = j => hash2(i, j, 3), age = (dt * 1.5 + z(1)) % 1; if (z(2) > on) continue; const o = amRingAt(e.C, (z(3) + Math.floor(dt * 1.5 + z(1)) * 0.37) * AM_LAP, (e.o || 0) + (z(4) - 0.5) * 22), l = Math.round(9 * (1 - age)) + 1; bzPx(q, o.x, o.y + 1 - age * 9 * z(5), l, age < 0.4 ? 2 : 1, AM_CLOUD[z(6) < 0.3 ? 1 : z(6) < 0.7 ? 2 : 3], 0.85 * (1 - age)); }
};
// Fire Triangle. One line of it: fire laid along the ground behind her as she runs, and left burning. e: A, B, t1 (when she
// is at the far end), own, up: when the whole of it goes
FX_KINDS.amLine = (q, e, u, dt, t) => {
  const k = smooth(clamp(dt / e.D, 0, 1)), n = 46, S = [], die = clamp((dt - e.life + 0.4) / 0.4, 0, 1), near = clamp((t - e.up + 0.5) / 0.5, 0, 1);
  for (let i = 0; i <= n; i++) { const f = i / n; if (f > k + 0.02) break; const age = (k - f) * e.D, x = lerp(e.A[0], e.B[0], f), y = lerp(e.A[1], e.B[1], f); bzPx(q, x - 3, y, 7, 2, '#1c1010'); S.push([x, y - 1, (e.own ? 5 : 3.8) * (1 - 0.35 * clamp(age * 2, 0, 1)) * (0.9 + 0.25 * Math.sin(i + t * 11)) + 2 * near, (e.own ? 0.86 : 0.74) + 0.06 * near]); }
  bzBlaze(q, S, { t, seed: 3 + e.n, lick: (e.own ? 10 : 7) + 5 * near, cut: die });
};
// and all three going up: walls of it off each line, leaning in, till they meet over whoever is inside; then the burst. e: L (the
// lines), x, fy; it begins AM_UP before the blow
const AM_UP = 0.3;
FX_KINDS.amTriUp = (q, e, u, dt, t) => {
  const g = easeIn(clamp(dt / AM_UP, 0, 1)), b = clamp((dt - AM_UP) / 0.16, 0, 1), cut = clamp((dt - AM_UP - 0.2) / 0.6, 0, 1), tip = { x: e.x, y: e.fy - 104 };
  // (the corners where the lines cross)
  const V = e.V, at = (P, f, s) => ({ x: lerp(P[0], tip.x, f) + s * Math.sin(f * Math.PI) * 5, y: lerp(P[1], tip.y, f) }), S = [];
  for (let c = 0; c < 3; c++) { const P = V[c], Q = V[(c + 1) % 3]; for (let i = 0; i <= 20; i++) { const f = i / 20 * g, p = at(P, f, Math.sin(t * 13 + c)); S.push([p.x, p.y, lerp(8.5, 4, f) * (1 + 0.35 * b), 0.8 + 0.08 * g]); } for (let i = 1; i < 20; i++) S.push([lerp(P[0], Q[0], i / 20), lerp(P[1], Q[1], i / 20), 6 + 2.5 * b + Math.sin(i * 1.3 + t * 12), 0.76]); }
  if (b > 0) for (let i = 0; i < 11; i++) { const f = i / 10; S.push([e.x + Math.sin(i * 1.9 + t * 9) * 7 * (1 - f), e.fy - f * 108, (17 - 9 * f) * easeOut(b), 0.8]); }
  bzBlaze(q, S, { t, seed: 17, lick: 12 + 10 * b + 8 * cut, cut: cut * 0.95, big: true });
};
function amTriCorners(a) {          // (where the three lines cross)
  const L = [0, 1, 2].map(n => amTriLine(a, n)), X = (p, q) => { const [[ax, ay], [bx, by]] = p, [[cx, cy], [dx, dy]] = q, d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx), k = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d; return [ax + (bx - ax) * k, ay + (by - ay) * k]; };
  return [X(L[0], L[1]), X(L[1], L[2]), X(L[2], L[0])];
}
// The Whole Pack: a dozen small ones made of ash, running the ring with her. Each is drawn once for each stride and way it can
// face, then kept. One peels off for each blow, over the ground at them, and is gone in a puff on them
const AM_PACK = 12, amPackSt = {};
function amPackSprite(g, w) {
  const k = g + ',' + w; if (amPackSt[k]) return amPackSt[k]; const st = amPackSt[k] = {}; ART.jackal.draw(Object.assign({}, ART.jackal.poses.idle, { gal: 1, run: 1, rise: 1, lean: 4, neck: -14, head: 2, tail: 24, ear: 0.7, jaw: 0.5, gait: g / 8, yaw: w * 20, hyaw: 0, q: 1 }), st, {});
  // The pack draws only the base sprite. Fold the ash tint and darkening
  // together, leaving the three unused rim/shade panels on the canvas.
  if (st.c && st.w > 1) {
    const im = st.g.getImageData(0, 0, st.w, st.h), D = im.data;
    for (let i = 0; i < D.length; i += 4) if (D[i + 3]) {
      const hot = D[i] > 200 && D[i + 1] > 90 && D[i + 2] < 120;
      const ash = Math.min(193, Math.round((D[i] + D[i + 1] + D[i + 2]) / 3 * 0.82));
      const L = hot ? 0 : ash / 209;
      D[i] = 26 + 130 * L; D[i + 1] = 25 + 120 * L; D[i + 2] = 30 + 110 * L;
    }
    st.g.putImageData(im, 0, 0);
  }
  return st;
}
function amPackPlanFx(a) {          // which of them goes at each blow
  if (a.amPk) return a.amPk; const R0 = 1.15, B = a.blows.slice(0, -1).map(b => b.L - a.t0), used = new Set(), O = a.amPk = { R0, go: {} };
  for (let i = 0; i < B.length; i++) { const s = B[i] - 0.36; let best = -1, bd = 9; for (let j = 0; j < AM_PACK; j++) { if (used.has(j)) continue; const f = (((s - R0) / AM_LAP + j / AM_PACK) % 1 + 1) % 1, d = Math.abs((f + 0.12) % 1 - 0.06); if (d < bd) { bd = d; best = j; } } used.add(best); O.go[best] = { i, s }; }
  return O;
}
FX_KINDS.amPackRun = (q, e, u, dt, t) => {
  const a = e.a, O = amPackPlanFx(a), s = amS(a, t), end = amBlow(a, a.blows.length - 1) - 0.1, D = []; if (s > end + 0.5) return;
  for (let j = 0; j < AM_PACK; j++) {
    const at = z => amRingAt(e.C, z - O.R0 + j / AM_PACK * AM_LAP, 8 * Math.sin(j * 2.4)), G = O.go[j]; let o, up = 0, d;
    if (G && s > G.s) { const b = a.blows[G.i], T = b.tgt, k = (s - G.s) / 0.36; if (k >= 1) continue; const P = at(G.s), m = k * k * (1.6 - 0.6 * k), n = Math.min(1, (k + 0.04) * (k + 0.04) * (1.6 - 0.6 * (k + 0.04))); o = { x: lerp(P.x, T.x + 14, m), y: lerp(P.y, T.y + 1, m) }; d = { x: -1, y: (T.y - P.y) / 200 }; up = 15 * Math.sin(k * Math.PI); if (n < 0) continue; }
    else { o = at(s); const n = at(s + 0.02); d = { x: n.x - o.x, y: (n.y - o.y) * 1.6 }; }
    const on = smooth(clamp((s - O.R0 - j * 0.045) / 0.3, 0, 1)) * (1 - smooth(clamp((s - end) / 0.4, 0, 1))); if (on > 0 && (!!e.back === (o.y < e.C.y && !(G && s > G.s)))) D.push({ o, d, up, on, j });
  }
  D.sort((m, n) => m.o.y - n.o.y);
  for (const { o, d, up, on, j } of D) {
    const w = clamp(Math.round(Math.atan2(d.y, Math.abs(d.x)) / D2R / 20), -3, 3), g = Math.floor((s * 3.4 + j * 0.37) * 8) % 8, x = Math.round(o.x), y = Math.round(o.y); q.fillStyle = 'rgba(8,6,10,0.4)'; q.fillRect(x - 15, y - 1, 30, 3); sprDraw(q, amPackSprite(g, w), x, y - Math.round(up), { flip: d.x > 0, alpha: on });
    const b = d.x > 0 ? -1 : 1; for (let i = 0; i < 7; i++) { const z = n => hash2(i, n, j), f = (t * 2.6 + z(1)) % 1; bzPx(q, x + b * (16 + f * 30), y - up - 12 - 16 * z(2) - f * 5, 1 + Math.round(4 * (1 - f)), 1, AM_CLOUD[f < 0.4 ? 1 : 2], on * (1 - f)); }
  }
};
// where the last of it lands: fire thrown out along the ground in a ring, and running in it, all round, heads of fire. e: x, fy
FX_KINDS.amCrown = (q, e, u, dt, t) => {
  const k = clamp(dt / (e.life - 0.25), 0, 1), r = 30 + 118 * easeOut(k), cut = Math.pow(k, 1.6), S = [], n = Math.round(40 + r * 0.4);
  for (let i = 0; i < n; i++) { const an = i / n * TAU; S.push([e.x + Math.cos(an) * r, e.fy + Math.sin(an) * r * 0.36, lerp(4.5, 3, k), 0.74]); }
  for (let i = 0; i < 7; i++) {
    const an = (i + 0.5) / 7 * TAU, c = Math.cos(an), x = e.x + c * r, y = e.fy + Math.sin(an) * r * 0.36, s = c < 0 ? -1 : 1, h = Math.sin(clamp(k * 1.5, 0, 1) * Math.PI) * 1.2 + 0.1, z = [[0, -6, 8], [s * 5, -16, 7.5], [s * 13, -22, 6.5], [s * 22, -20, 4.5], [s * 29, -18, 3], [s * 5, -30, 3.4], [s * 2, -37, 2.2], [s * 20, -12, 3], [s * 25, -9, 2]];          // (neck, skull, muzzle, ears, the jaw hanging)
    for (const [px, py, pr] of z) S.push([x + px * h, y + py * h, pr * (0.4 + 0.6 * h), 0.8]);
  }
  bzBlaze(q, S, { t, seed: 23, lick: 9 + 8 * k, cut: cut * 0.95, big: true });
};
// from half health her mane is alight: one low fire along her neck and back, behind her
ART.ashmother.drawBack = function (q, v, t) {
  const F = View.F, T = F && F.amFiveT; if (T == null || t < T || !v.p || v.u.down || (v.p.ash || 0) > 0.3) return;
  const on = smooth(clamp((t - T) / 0.5, 0, 1)), m = clamp(v.p.mane || 0.5, 0.5, 1.8), wr = v.p.wrap || 0, S = amSpine(v.p, 10).map((o, i) => [v.x + o.x, v.y + (v.lift || 0) + o.y - 1, (3.2 + 3.4 * Math.sin((i + 1) / 11 * Math.PI)) * on * (0.75 + 0.3 * m) * (1 - 0.7 * wr), 0.82]);
  bzBlaze(q, S, { t, seed: 9, lick: 8 + 4 * m, wind: clamp((v.amG ? v.amG.vx : 0) / 260, -1, 1) * -0.9 });
};

// ================================================================ her moves
const AM_ACT = {
  amSplit({ a, av, K, due }) {
    const T0 = a.t0, B = T0 + AM_BORN, fy = av.y;
    if (due('sh', T0 + 0.34)) { K.play('amShake', T0 + 0.34); Fx.kind('a2Flakes', { x: av.x, y: av.y - 44, w: 46, h: 20, n: 26, fy: fy + 3, t0: T0 + 0.4, life: 1.5, seed: K.sd(1) }); }
    if (due('yp', B - 0.04)) K.play('amYip', B - 0.04);
    amCopiesV().forEach((c, i) => {
      const up = AM_SIDE[c.u.amTail] || 0; if (c.u.amTail >= (a.move.five ? AM_MOST : AM_COPIES) || !due('st' + i, B - 0.16)) return; const tr = { x: av.x + 40, y: fy + up * 17 };
      Fx.kind('amStream', { from: () => amPt(av, ['tail0', 'tail2', 'back', 'chest'][c.u.amTail]), to: () => ({ x: tr.x + 4, y: tr.y - 20 }), bow: up * -9, D: 0.26, w: 8, hot: 0, T: AM_CLOUD, t0: B - 0.16, life: 0.5, seed: 3 + i }); K.play('amPeel', B - 0.14 + i * 0.05);
      for (let j = 0; j < 2; j++) Fx.kind('ajAshPuff', { x: tr.x + (j ? 26 : -14), y: tr.y - 12 - j * 12, r: 27 + j * 5, t0: B - 0.05 + i * 0.05 + j * 0.07, life: 0.95, sd: 3 + i * 5 + j * 2 });
    });
    if (due('cl', B + 0.05)) { K.play('amCloud', B + 0.02); for (let j = 0; j < 5; j++) Fx.kind('ajAshPuff', { x: av.x - 40 + j * 36, y: fy + 16 + (j % 2) * 8, r: 17 + (j % 3) * 4, t0: B + 0.02 + Math.abs(j - 2) * 0.05, life: 1.05, sd: 21 + j * 3 }); K.shake(B, 1.4, 0.16); }
    if (due('an', T0 + 2.05)) K.play('amAnswer', T0 + 2.05);
  },
  amFangs({ a, K, due, B }) {
    const T0 = a.t0; if (due('gr', T0 + 0.2)) K.play('amGrowl', T0 + 0.2);
    B.forEach((b, i) => {
      const L = b.L, c = amTo(b), v = View.of(View.F.units.find(u => u.id === b.body) || a.actor), own = b.def.own; if (!c || !v) return;
      if (due('go' + i, L - 0.6)) { K.play('amDash', L - 0.6, { own }); Fx.dust({ x: v.x + 18, y: v.y, dir: 1, n: 6, t0: L - 0.56 }); if (own) K.play('amYip', L - 0.5); }
      if (K.live(i) && v.u.down && !own) return;
      if (K.live(i) && due('hi' + i, L)) {
        const back = a.blows.filter(x => x.body === b.body).indexOf(b), d = back ? 1 : -1, P = [[c.x - d * 34, c.y - 10], [c.x - d * 14, c.y - 4], [c.x + d * 8, c.y + 2], [c.x + d * 36, c.y - 1]];
        K.play(own ? 'amBite' : 'amAshBite', L); Fx.kind('amBite', { x: c.x, y: c.y, own, t0: L - 0.05, life: 0.3 }); Fx.kind('amTear', { P, own, t0: L - 0.02, life: own ? 0.42 : 0.32 });
        if (own) { K.light(c.x, c.y, 70, L, 0.25, 0.4); K.shake(L, 2.4); K.sparks(c, L, 16, { dx: d, speed: 210 }); Fx.kind('a2Blast', { x: c.x + d * 4, y: c.y + 4, R: 20, n: 7, a0: d < 0 ? -240 : -60, a1: d < 0 ? -120 : 60, hot: 0.7, T: AM_CLOUD, t0: L, life: 0.5, seed: 2 }); }
        else { K.shake(L, 1, 0.1); Fx.kind('a2Flakes', { x: c.x, y: c.y, w: 16, h: 12, n: 14, dir: d, fy: c.fy + 2, t0: L, life: 1, seed: K.sd(i) }); }
      }
      if (due('sk' + i, L + 0.36)) { const q = { x: v.x, y: v.y }; K.play('amSkid', L + 0.36); Fx.dust({ x: q.x - 12, y: q.y, dir: -1, n: 6, t0: L + 0.36 }); }
    });
  },
  amHowl({ a, av, K, due, B }) {
    const T0 = a.t0; if (due('dr', T0 + 0.5)) { K.play('amDraw', T0 + 0.5); Fx.kind('amDrift', { x: av.x, fy: av.y + 2, w: 120, n: 60, t0: T0 + 0.45, life: 0.95, seed: 7 }); }
    B.forEach((b, i) => {
      const L = b.L, c = amTo(b); if (!c) return;
      if (due('ey' + i, L - 0.74)) Fx.kind('amStare', { x: c.x, fy: c.fy, t0: L - 0.74, life: 0.44, seed: 3 + i });
      if (due('ho' + i, L - 0.16)) { K.play('amHowl', L - 0.16, { i }); for (const v of [av].concat(amCopiesV().filter(v => !v.u.down))) { const m = amPt(v, 'nose'); Fx.kind('amSong', { x: m.x, y: m.y, own: v === av, t0: L - 0.1 + (v === av ? 0 : 0.09), life: 0.62 }); } }
      if (K.live(i) && due('py' + i, L - AM_JAW)) {
        Fx.kind('amPyre', { x: c.x, fy: c.fy, dir: i % 2 ? 1 : -1, seed: 5 + i * 3, t0: L - AM_JAW, life: 1.15 }); K.play('amPyre', L - AM_JAW, { i }); K.light(c.x, c.fy - 40, 110, L - AM_JAW, 0.85, 0.28); K.shake(L, 2.4 + i * 0.5, 0.22);
        K.sparks({ x: c.x, y: c.fy - 84 }, L, 14, { dx: 0, dy: -1, speed: 170 }); Fx.kind('a2Burn', { floor: true, x: c.x, y: c.fy + 2, r: 24, hot: 0.9, t0: L, life: 2.4, seed: K.sd(i) });
        K.play('amSnap', L);
      }
    });
  },
  amEyes({ a, av, K, due, B }) {
    const T0 = a.t0, [s0, s1] = amBeamSpan(a); if (due('lo', T0 + 0.35)) K.play('amGrowl', T0 + 0.35); if (due('ch', T0 + 0.8)) { K.play('amCharge', T0 + 0.8); Fx.kind('amDrift', { x: av.x - 40, fy: av.y + 2, w: 80, n: 40, t0: T0 + 0.55, life: 0.8, seed: 9 }); }
    if (due('be', T0 + s0)) { K.play('amBeam', T0 + s0, { dur: s1 - s0 }); Fx.kind('amScratch', { a, t0: T0 + s0, life: 3.2 }); Fx.kind('amBeam', { a, v: av, t0: T0 + s0 - 0.02, life: s1 - s0 + 1 }); const e = amPt(av, 'eye'); K.light(e.x, e.y, 80, T0 + s0, s1 - s0 + 0.2, 0.5); }
    B.forEach((b, i) => { const c = amTo(b), L = b.L; if (!c || !K.live(i) || !due('h' + i, L)) return; K.play('amSear', L); K.light(c.x, c.y, 84, L, 0.28, 0.45); K.shake(L, 1.6); K.sparks(c, L, 12, { dx: i ? 1 : -1, speed: 190 }); Fx.kind('a2Blast', { x: c.x, y: c.y + 4, R: 17, n: 7, hot: 0.95, T: AM_CLOUD, t0: L, life: 0.45, seed: 1 + i }); Fx.kind('bzSkirt', { x: c.x, y: c.fy + 2, w: 14, t0: L, life: 0.55, seed: K.sd(i) }); });
  },
  amBury({ a, av, K, due, B }) {
    const T0 = a.t0, b = B[0], L = b.L, c = amTo(b), k = L - 0.42; if (!c) return; const x = av.x - 34, fy = av.y;
    [0.62, 0.74, 0.86, 0.98, 1.1].forEach((s, i) => { if (due('dg' + i, T0 + s)) { K.play('amDig', T0 + s, { i }); Fx.kind('amSpurt', { x: x + 14, y: fy - 4, fy: fy + 4, dir: -1, n: 26 + i * 4, t0: T0 + s, life: 0.75, seed: 3 + i }); } });
    if (due('ki', k)) { K.play('amWave', k); K.shake(k, 1.6, 0.16); Fx.kind('amSpurt', { x, y: fy - 8, fy: fy + 4, dir: -1, n: 60, t0: k, life: 0.9, seed: 12 }); Fx.kind('amWave', { x0: x - 6, x1: c.x + 4, y0: fy, y1: c.fy, D: L - k, t0: k, life: L - k + 0.36 }); }
    if (K.live(0) && due('hi', L)) { K.play('amBuried', L); K.shake(L, 2.6, 0.24); for (let j = 0; j < 3; j++) Fx.kind('ajAshPuff', { x: c.x - 22 + j * 22, y: c.fy - 30 - (j % 2) * 14, r: 22, t0: L + j * 0.03, life: 0.8, sd: 4 + j * 3 }); Fx.kind('a2Flakes', { x: c.x, y: c.y - 22, w: 40, h: 22, n: 30, fy: c.fy + 2, t0: L, life: 1.6, seed: 6 }); }
  },
  amRing({ a, av, K, due, B }) {
    const T0 = a.t0, C = amMid(View.F), l0 = amBlow(a, 0), e = amBlow(a, B.length - 1); if (due('ro', T0 + l0 - 1.7)) { Fx.kind('amRound', { C, t0: T0 + l0 - 1.7, life: e - l0 + 2.5 }); K.play('amGrowl', T0 + 0.2); }
    for (let i = 0; i < 12; i++) { const s = l0 - 1.6 + i * 0.23; if (s < e + 0.4 && due('pa' + i, T0 + s)) K.play('amPads', T0 + s, { i }); }
    B.forEach((b, i) => amNip(a, b, i, K, due, 0));
  },
  amTri({ a, av, K, due, B }) {
    const T0 = a.t0, f = B[3].L; if (due('gr', T0 + 0.2)) K.play('amGrowl', T0 + 0.2);
    for (let i = 0; i < 3; i++) {
      const b = B[i], L = b.L, [P, Q] = amTriLine(a, i), own = b.def.own, c = amTo(b); if (!c) return;
      if (due('ln' + i, L - 0.2)) { Fx.kind('amLine', { A: P, B: Q, D: 0.4, own, n: i, up: f, t0: L - 0.2, life: f - L + 0.55 }); K.play('amLine', L - 0.2, { own }); K.play('amDash', L - 0.5, { own }); }
      if (K.live(i) && due('h' + i, L)) { K.play('amSear', L); K.light(c.x, c.y, own ? 80 : 56, L, 0.24, own ? 0.42 : 0.28); K.shake(L, own ? 2 : 1.2); K.sparks(c, L, own ? 14 : 8, { dx: Math.sign(Q[0] - P[0]), speed: 190 }); Fx.kind('bzSkirt', { x: c.x, y: c.fy + 2, w: own ? 18 : 13, t0: L, life: 0.5, seed: K.sd(i) }); }
    }
    if (due('bk', f - AM_UP - 0.04)) { K.play('amBark', f - AM_UP); const m = amPt(av, 'mouth'); Fx.kind('amSong', { x: m.x, y: m.y, own: true, t0: f - AM_UP, life: 0.5 }); }
    const c = amTo(B[3]); if (c && K.live(3) && due('up', f - AM_UP)) {
      Fx.kind('amTriUp', { x: c.x, fy: c.fy, V: amTriCorners(a), t0: f - AM_UP, life: AM_UP + 0.85 }); K.play('amRise', f - AM_UP); K.light(c.x, c.fy - 50, 130, f - AM_UP, 0.9, 0.34); K.shake(f, 4, 0.3); K.sparks({ x: c.x, y: c.fy - 90 }, f, 24, { dx: 0, dy: -1, speed: 230 }); Fx.kind('a2Burn', { floor: true, x: c.x, y: c.fy + 2, r: 34, hot: 0.95, t0: f, life: 2.6, seed: 2 });
      Fx.kind('a2Blast', { floor: true, x: c.x, y: c.fy, R: 44, n: 9, hot: 0.8, T: AM_CLOUD, t0: f, life: 0.6, seed: 1 }); K.play('amBoom', f);
    }
  },
  amSwap({ a, K, due }) {
    const T0 = a.t0, C = a.amC || { x: 450, y: 288 }, s = T0 + 0.6; if (due('gr', T0 + 0.1)) K.play('amYip', T0 + 0.12);
    if (due('cl', s)) { K.play('amCloud', s + 0.04); K.shake(s + 0.06, 1.4, 0.14); for (let j = 0; j < 9; j++) { const an = j * 2.4, r = 10 + j * 8; Fx.kind('ajAshPuff', { x: C.x + Math.cos(an) * r, y: C.y - 26 + Math.sin(an) * r * 0.42, r: 25 + (j % 3) * 5, t0: s + j * 0.025, life: 1.0, sd: 5 + j * 3 }); } Fx.kind('a2Bank', { floor: true, x: C.x, y: C.y + 4, w: 74, r: 10, T: AM_CLOUD, t0: s + 0.06, life: 1.4, seed: 2 }); }
    if (due('an', T0 + 1.7)) K.play('amAnswer', T0 + 1.7);
  },
  amCoals({ a, K, due, B }) {
    B.forEach((b, i) => {
      const v = View.of(View.F.units.find(u => u.id === b.body) || a.actor), L = b.L, k = L - AM_FLY, c = amTo(b); if (!v || !c) return; const x = v.x - 36, fy = v.y, own = amIs(v.u);
      [0.4, 0.24].forEach((d, j) => { if (due('dg' + i + j, k - d)) { K.play('amDig', k - d, { i: j }); Fx.kind('amSpurt', { x: x + 14, y: fy - 4, fy: fy + 4, dir: -1, n: 18, t0: k - d, life: 0.55, seed: 2 + i * 2 + j }); } });
      if (due('ki' + i, k)) { const o = { x0: x - 4, y0: fy, h0: 14, x1: c.x, y1: c.fy, h1: c.fy - c.y, apex: 92 + (i % 3) * 14, tA: k, tB: L, t0: k, life: L - k + 0.01, sd: i % 3 + (own ? 1 : 0) }; Fx.kind('ajCoal', o); Fx.kind('ajCoalShadow', Object.assign({}, o, { floor: true })); K.play('ajCoalUp', k); Fx.kind('amSpurt', { x, y: fy - 8, fy: fy + 4, dir: -1, n: 30, t0: k, life: 0.7, seed: 20 + i }); }
      if (K.live(i) && due('h' + i, L)) { K.play('amCoalHit', L, { i }); K.light(c.x, c.y, 76, L, 0.26, 0.4); K.shake(L, 1.8); K.sparks(c, L, 14, { dx: -0.4, dy: -0.8, speed: 200 }); Fx.kind('a2Blast', { x: c.x, y: c.y + 4, R: 24, n: 8, hot: 0.95, T: AM_CLOUD, t0: L, life: 0.5, seed: 1 + i % 3 }); Fx.kind('bzCrown', { x: c.x, y: c.fy + 2, r: 24, t0: L, life: 0.5, seed: 3 + i }); Fx.kind('a2Burn', { floor: true, x: c.x, y: c.fy + 2, r: 17, hot: 0.8, t0: L, life: 1.6, seed: K.sd(i) }); }
    });
  },
  amFive(o) {
    AM_ACT.amSplit(o); const { a, av, K, due } = o, B = a.t0 + AM_BORN;
    if (due('fv', B - 0.1)) { K.play('amPyre', B); K.light(av.x, av.y - 60, 120, B, 0.8, 0.3); for (let j = 0; j < 8; j++) Fx.kind('ajAshPuff', { x: av.x - 74 + j * 25, y: av.y - 14 - (j * 37 % 46), r: 28 + (j % 3) * 5, t0: B - 0.04 + (j * 5 % 8) * 0.02, life: 1.15, sd: 31 + j * 3 }); }
  },
  amPack({ a, av, K, due, B }) {
    const T0 = a.t0, C = amMid(View.F), n = B.length - 1, end = B[n].L, c = amTo(B[n]);
    if (due('dr', T0 + 0.35)) { K.play('amDraw', T0 + 0.35); Fx.kind('amDrift', { x: av.x, fy: av.y + 2, w: 150, n: 90, t0: T0 + 0.3, life: 0.95, seed: 7 }); }
    // Spread cache misses over the wind-up instead of building eight poses
    // in a single frame or several new headings when the pack first appears.
    if (!a.done && (a.amWarm || 0) < 56 && View.F.t < T0 + 1.15) {
      const i = a.amWarm || 0;
      amPackSprite(i % 8, [0, 1, -1, 2, -2, 3, -3][i >> 3]);
      a.amWarm = i + 1;
    }
    if (due('ho', T0 + 1)) { K.play('amHowl', T0 + 1, { i: 2 }); K.play('amAnswer', T0 + 1.5); const m = amPt(av, 'nose'); for (const d of [0, 0.22]) Fx.kind('amSong', { x: m.x, y: m.y, own: true, t0: T0 + 1.02 + d, life: 0.8 }); K.shake(T0 + 1.05, 1.6, 0.5); }
    if (due('ru', T0 + 1.15)) { for (const back of [true, false]) Fx.kind('amPackRun', { a, C, back, floor: back, t0: T0 + 1.15, life: end - T0 - 0.7 });          // (the far half of the ring behind the party, the near half in front)
      Fx.kind('amRound', { C, o: 4, t0: T0 + 1.1, life: end - T0 - 0.7 }); Fx.kind('amDrift', { x: C.x, fy: C.y, w: 170, n: 120, t0: T0 + 1.05, life: 1, seed: 11 }); }
    for (let i = 0; i < 40; i++) { const s = T0 + 1.3 + i * 0.2; if (s < end - 0.7 && due('pa' + i, s)) K.play('amPads', s, { i, o: 1 }); }
    for (let i = 0; i < n; i++) amNip(a, B[i], i, K, due, 1);
    if (due('lp', end - 0.5)) { K.play('amLeap', end - 0.5); Fx.dust({ x: av.x + 20, y: av.y, dir: 1, n: 9, t0: end - 0.46 }); }
    if (c && K.live(n) && due('cr', end)) {
      const g = { x: c.x, y: c.y }; K.play('amBite', end); K.play('amBoom', end); K.light(c.x, c.fy - 30, 190, end, 0.9, 0.45); K.shake(end, 6, 0.4); K.sparks(g, end, 34, { dy: -0.7, speed: 280 });
      Fx.kind('amBite', { x: c.x, y: c.y, own: true, t0: end - 0.05, life: 0.4 }); Fx.kind('amCrown', { x: c.x, fy: c.fy + 2, t0: end, life: 1.2 }); Fx.kind('a2Blast', { floor: true, x: c.x, y: c.fy, R: 52, n: 10, hot: 0.85, T: AM_CLOUD, t0: end, life: 0.7, seed: 2 }); Fx.kind('a2Burn', { floor: true, x: c.x, y: c.fy + 2, r: 40, hot: 0.95, t0: end, life: 2.6, seed: 1 });
    }
  },
};
// one snap at someone's legs on the way past: hers of ember, a copy's (or one of the pack's, gone in it) of ash
function amNip(a, b, i, K, due, pack) {
  const L = b.L, c = amTo(b), own = b.def.own; if (!c || !K.live(i) || !due('hi' + i, L)) return; const d = pack ? -1 : a.blows.filter(x => x.body === b.body).indexOf(b) ? 1 : -1, y = c.y + 8;
  K.play(own ? 'amBite' : 'amAshBite', L); Fx.kind('amBite', { x: c.x, y, own, t0: L - 0.05, life: 0.26 }); Fx.kind('amTear', { P: [[c.x - d * 32, y - 3], [c.x - d * 10, y + 3], [c.x + d * 10, y + 4], [c.x + d * 32, y - 2]], own, t0: L - 0.02, life: own ? 0.4 : 0.3 });
  if (own) { K.light(c.x, y, 66, L, 0.24, 0.4); K.shake(L, 2.2); K.sparks({ x: c.x, y }, L, 14, { dx: d, speed: 200 }); } else { K.shake(L, pack ? 1.6 : 1, 0.1); Fx.kind('a2Flakes', { x: c.x, y, w: 16, h: 12, n: 12, dir: d, fy: c.fy + 2, t0: L, life: 1, seed: K.sd(i) }); }
  if (pack) for (let j = 0; j < 2; j++) Fx.kind('ajAshPuff', { x: c.x + 12 - j * 24, y: c.fy - 20 - j * 8, r: 18, t0: L - 0.02 + j * 0.03, life: 0.6, sd: 5 + i + j * 3 });
}
// their names and health step aside while they run through the party
ART.ashmother.noTag = ART.amcopy.noTag = (v, t) => { if (v.u.down && v.u.kind === 'amcopy') return true;          // (2026-12-23: the copies start the fight fallen, and their names stood over hers for its first two seconds)
  const a = View.F && View.F.act; return !!a && (a.id === 'amPack' || a.id === 'amRing' || a.id === 'amTri' || a.id === 'amSwap') && a.actor.kind === 'ashmother' && t > a.t0 + 0.4; };
// The Whole Pack: in on her as she howls; back for the ring; then onto the one pair of lit eyes in it, round with her, and in
{
  const win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1))), R0 = View.rate0;
  ART.ashmother.cineCam = function (V, a, t, c) {
    if (a.id !== 'amPack' || Settings.motion === 'reduced') return null; const v = V.of(a.actor), s = t - a.t0, n = a.blows.length - 1, E = a.blows[n].L - a.t0, k = win(s, 0.2, E + 0.9, 0.6, 0.8), C = amMid(V.F); if (k <= 0 || !v) return null;
    let x = a.actor.x - 34, y = a.actor.y - 62, z = 1.45; const to = (X, Y, Z, w) => { x = lerp(x, X, w); y = lerp(y, Y, w); z = lerp(z, Z, w); };
    to(C.x + 26, C.y - 30, 1.12, smooth(clamp((s - 1.35) / 0.6, 0, 1))); to(lerp(C.x, v.x, 0.55), lerp(C.y, v.y, 0.5) - 34, 1.3, smooth(clamp((s - E + 1.45) / 0.5, 0, 1))); const h = a.blows[n].tgt || a.target; to(h.x + 22, h.y - 40, 1.42, smooth(clamp((s - E + 0.6) / 0.5, 0, 1))); to(h.x + 14, h.y - 44, 1.16, smooth(clamp((s - E - 0.06) / 0.5, 0, 1)));
    return { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) };
  };
  ART.ashmother.cineDark = function (V, a, t) { if (a.id !== 'amPack') return 0; const s = t - a.t0, E = a.blows[a.blows.length - 1].L - a.t0; return 0.3 * win(s, 0.4, E - 1.3, 0.6, 0.6) + 0.52 * win(s, E - 1.3, E - 0.02, 0.6, 0.06); };
  View.rate0 = function (t) { const r = R0.call(this, t), a = this.F && this.F.act; if (!a || a.id !== 'amPack' || Settings.motion === 'reduced') return r; const s = t - a.t0, E = a.blows[a.blows.length - 1].L - a.t0; return r * Math.min(lerp(1, 0.5, win(s, E - 0.5, E - 0.12, 0.1, 0.1)), lerp(1, 0.35, win(s, E + 0.01, E + 0.14, 0.02, 0.14))); };
}
ART.ashmother.actFx = function (V, a, t, due, dir) { const av = V.of(a.actor); if (av && AM_ACT[a.id]) AM_ACT[a.id]({ a, av, K: tmKit(V, a, t, dir), due, dir, B: a.blows }); };
// Ember Eyes: her head follows what her eyes are burning
{
  const st0 = ART.ashmother.state;
  ART.ashmother.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a); if (!a || a.id !== 'amEyes' || !a.blows.length) return; const s = amS(a, t), [s0, s1] = amBeamSpan(a), w = smooth(clamp((s - 0.5) / 0.45, 0, 1)) * (1 - smooth(clamp((s - s1 - 0.05) / 0.2, 0, 1))); if (w <= 0) return;
    const E = amBeamEnd(a, clamp(s, s0, s1)), e = amPt(v, 'eye'); if (E) p.head = lerp(p.head, clamp(-Math.atan2(E.y - e.y, Math.abs(E.x - e.x)) / D2R + 6, -40, 14), w);
  };
}

// ================================================================ a copy stands up, a copy bursts
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'amBorn') for (const v of amCopiesV()) { v.fallT = null; v.fallAlpha = null; v.fallFrom = undefined; v.fallFromT = undefined; v.amAt = null; v.amGone = null; v.amP = null; v.hit = null; v.key = ''; v.hpLag = v.u.hp; v.amG = null; v.smDrawn = null; }
    if (e.type === 'amBury') { const v = this.of(e.unit); if (v) Fx.kind('amHeap', { v, t0: e.t, life: 600 }); }
    if (e.type === 'amDugOut') { const u = e.unit; Sfx.play('amDugOut', 0); Fx.kind('a2Flakes', { x: u.x, y: u.y - 16, w: 46, h: 14, n: 30, fy: u.y + 3, t0: e.t, life: 1.1, seed: 3 }); for (let j = 0; j < 2; j++) Fx.kind('ajAshPuff', { x: u.x - 16 + j * 32, y: u.y - 12, r: 17, t0: e.t + j * 0.04, life: 0.6, sd: 4 + j * 5 }); }
    if (e.type === 'amBurst') {
      const v = this.of(e.unit), M = amV(); if (!v) return r; const t = e.t, x = v.x, y = v.y, up = v.lift || 0; v.amAt = { x, y, up: -up }; v.amGone = t; v.amP = v.p ? Object.fromEntries(Object.entries(v.p).filter(([, n]) => typeof n === 'number')) : null;
      Sfx.play('amCopyBurst', 0); for (let j = 0; j < 3; j++) Fx.kind('ajAshPuff', { x: x + [-34, 2, 34][j], y: y - [40, 34, 44][j] + up, r: 25, t0: t + j * 0.03, life: 0.75, sd: 11 + j * 3 }); Fx.kind('a2Flakes', { x, y: y - 40, w: 50, h: 34, n: 34, fy: y + 3, t0: t + 0.05, life: 1.9, seed: 5 }); Fx.kind('a2Bank', { floor: true, x, y: y + 3, w: 40, r: 8, T: AM_CLOUD, t0: t + 0.1, life: 1.2, seed: 1 });
      if (M && !e.last && !M.u.down) { const tl = e.unit.amTail; Fx.kind('amStream', { from: () => ({ x, y: y - 28 }), to: () => amPt(M, ['tail0', 'tail2', 'back', 'chest'][tl]), bow: tl ? -16 : 12, D: 0.5, w: 9, hot: 0.05, T: AM_CLOUD, t0: t + 0.2, life: 0.95, seed: 4 + tl }); Sfx.play('amHome', 0.2); }
    }
    return r;
  };
  // what a blow did to a copy is nothing: no number, a word
  const nm = View.num;
  View.num = function (u, x, y, text, kind, t, o) { if (u && u.kind === 'amcopy' && typeof text === 'number') { const last = this.amNum; if (last && last.u === u && Math.abs(last.t - t) < 0.6) return last.e; const e = nm.call(this, u, x, y, 'A COPY', 'slow', t, o); this.amNum = { u, t, e }; return e; } return nm.call(this, u, x, y, text, kind, t, o); };
}
{ const aa = View.arriveAlpha; View.arriveAlpha = function (v, t) { return v.u.kind === 'amcopy' && v.u.down ? 0 : aa.call(this, v, t); }; }          // (not there yet)
FALL.amcopy = { len: 0.4, lie: 0, keys: [[0, 'hurtA', 0], [0.4, 'hurtA', 0]], at() { return {}; } };          // (amState takes it apart, by the moment it burst)

// ================================================================ in and out
// The ash on the ground comes together, stands up, and is her. She shakes it off, and her eyes light.
ARRIVE.ashmother = {
  len: 3.2,
  keys: [[0, 'lie', 0], [1.0, 'lie', 0], [1.5, 'rise1', 0.42], [1.9, 'rise2', 0.4, 'out'], [2.0, 'spShake', 0.1], [2.36, 'spShake', 0.1], [2.56, 'glare', 0.2, 'out'], [2.85, 'glare', 0.1], [3.2, 'idle', 0.35]],
  at(v, s, p) { p.ash = Math.max(0, 1 - smooth(clamp((s - 0.35) / 1.1, 0, 1))); if (s < 2.44) p.lit = 0; return {}; },
  cues: [[0, (V, v, t) => { Sfx.play('amGather'); Fx.kind('amDrift', { x: v.u.x, fy: v.u.y + 1, w: 210, n: 150, t0: t, life: 1.35, seed: 21 }); }],
    [0.35, (V, v, t) => Fx.kind('a2Bank', { floor: true, x: v.u.x, y: v.u.y + 3, w: 52, r: 10, T: AM_CLOUD, t0: t, life: 1.5, seed: 1 })],
    [1.95, (V, v, t) => { Sfx.play('amShake'); Fx.kind('a2Flakes', { x: v.u.x, y: v.u.y - 44, w: 50, h: 24, n: 34, fy: v.u.y + 3, t0: t, life: 1.7, seed: 8 }); for (let j = 0; j < 3; j++) Fx.kind('ajAshPuff', { x: v.u.x - 34 + j * 32, y: v.u.y - 50 - (j % 2) * 10, r: 17, t0: t + 0.08 + j * 0.07, life: 0.7, sd: 5 + j * 4 }); }],
    [2.5, (V, v, t) => { Sfx.play('amYip'); const e = amPt(v, 'eye'); Fx.star({ x: e.x, y: e.y, t0: t, size: 6 }); V.lights.push({ x: e.x, y: e.y, r: 60, col: [255, 130, 50], a: 0.45, t0: t, life: 0.5 }); }]],
};
// She walks round once where she stands, as a dog does, lies down with her tails over her, and the ash settles on her like a
// blanket. Then there is only the ash.
Object.assign(AM_POSES, {
  fl1: Object.assign({}, AM_POSES.weary, { yaw: 110 }), fl2: Object.assign({}, AM_POSES.weary, { yaw: 200 }), fl3: Object.assign({}, AM_POSES.weary, { yaw: 290, crouch: 10 }),
  fl4: Object.assign({}, AM_POSES.lie, { yaw: 384, crouch: 18, neck: -40, head: -6, lit: 0.3, gal: 0.1, wrap: 0.5 }), fl5: Object.assign({}, AM_POSES.lie, { yaw: 384, lit: 0.22 }), fl6: Object.assign({}, AM_POSES.lieB, { yaw: 384, lit: 0 }),
});
FALL.ashmother = {
  len: 4.3, lie: 0.15,
  keys: [[0, 'hurtA', 0], [0.5, 'weary', 0.4], [0.95, 'fl1', 0.45, 'lin'], [1.35, 'fl2', 0.4, 'lin'], [1.75, 'fl3', 0.4, 'lin'], [2.2, 'fl4', 0.45, 'lin'], [2.7, 'fl5', 0.45, 'out'], [3.4, 'fl6', 0.6], [4.3, 'fl6', 0]],
  at(v, s, p) { p.snow = smooth(clamp((s - 2.6) / 1.1, 0, 1)); p.ash = smooth(clamp((s - 3.7) / 0.6, 0, 1)); const g = clamp((s - 0.55) / 1.65, 0, 1); p.gait = g * 5; return { dx: -13 * Math.sin(g * Math.PI), dy: 4 * Math.sin(g * TAU) }; },
  cues: [[0.02, () => Sfx.play('amYelp')], [2.5, (V, v, t) => { Sfx.play('amSigh'); Fx.dust({ x: v.x - 20, y: v.u.y, dir: -1, n: 4, t0: t }); Fx.kind('amSettle', { x: v.x, fy: v.u.y, t0: t, life: 2.2 }); }],
    [3.75, (V, v, t) => { Sfx.play('amCopyBurst'); Fx.kind('a2Bank', { floor: true, x: v.x, y: v.u.y + 3, w: 58, r: 9, T: AM_CLOUD, t0: t, life: 1.8, seed: 2 }); }]],
};

// ================================================================ her sounds
Object.assign(SOUNDS, {
  amStep(S, t) { S.thump(t, { f0: 120, f1: 60, dur: 0.07, gain: 0.07 }); S.burst(t, { dur: 0.05, f: 900, f1: 400, type: 'lowpass', gain: 0.05 }); },
  // a deep yip-laugh: four quick notes going up and tipping over
  amYip(S, t) { for (let i = 0; i < 4; i++) S.tone(t + i * 0.085, 0.08, { type: 'triangle', f0: 330 + i * 70, f1: 470 + i * 60 - (i === 3 ? 260 : 0), gain: 0.1, attack: 0.004, air: 0.5 }); },
  // and the thinner ones that answer it
  amAnswer(S, t) { for (const [d, k] of [[0, 1.55], [0.19, 1.75]]) for (let i = 0; i < 3; i++) S.tone(t + d + i * 0.075, 0.065, { type: 'triangle', f0: (330 + i * 70) * k, f1: (450 + i * 50) * k, gain: 0.035, attack: 0.004, air: 0.8 }); },
  amGrowl(S, t) { S.scrape(t, { dur: 0.6, f0: 190, f1: 130, q: 3, gain: 0.13, flutter: 27, peak: 0.4 }); S.tone(t, 0.55, { type: 'sawtooth', f0: 74, f1: 60, gain: 0.04, attack: 0.1 }); },
  amShake(S, t) { for (let i = 0; i < 9; i++) S.burst(t + i * 0.058, { dur: 0.045, f: 700 + (i % 2) * 500, q: 1.1, gain: 0.09 - Math.abs(i - 4) * 0.01 }); S.noise(t, 0.6, { filter: 'highpass', f0: 3200, gain: 0.025, attack: 0.1 }); },
  amPeel(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 700, f1: 2600, q: 1.1, gain: 0.08, attack: 0.05 }); },
  amCloud(S, t) { S.thump(t, { f0: 100, f1: 42, dur: 0.22, gain: 0.24 }); S.burst(t, { dur: 0.6, f: 800, f1: 160, type: 'lowpass', gain: 0.16 }); },
  amDash(S, t, o) { const g = o && o.own ? 1 : 0.6; S.swish(t, { dur: 0.42, f0: 300, fp: 1500, f1: 600, q: 1, gain: 0.1 * g, peak: 0.7 }); for (let i = 0; i < 4; i++) S.thump(t + 0.06 + i * 0.1, { f0: 130, f1: 60, dur: 0.06, gain: 0.1 * g }); },
  amBite(S, t) { S.burst(t, { dur: 0.03, f: 2800, type: 'highpass', gain: 0.24 }); S.thump(t, { f0: 190, f1: 60, dur: 0.16, gain: 0.4 }); S.scrape(t + 0.01, { dur: 0.16, f0: 1700, f1: 700, q: 3, gain: 0.1, flutter: 60, peak: 0.2 }); S.fire(t, { dur: 0.3, f0: 500, fp: 2200, f1: 600, gain: 0.12, attack: 0.01, peak: 0.1 }); },
  amAshBite(S, t) { S.burst(t, { dur: 0.2, f: 1100, f1: 300, type: 'lowpass', gain: 0.18 }); S.thump(t, { f0: 130, f1: 60, dur: 0.1, gain: 0.16 }); S.debris(t + 0.02, 5, 0.2, 1400, 3000, 0.02); },
  amSkid(S, t) { S.scrape(t, { dur: 0.28, f0: 1200, f1: 600, q: 2.4, gain: 0.06, flutter: 45, peak: 0.2 }); },
  amDraw(S, t) { S.noise(t, 0.85, { filter: 'bandpass', f0: 400, f1: 1500, q: 1.2, gain: 0.07, attack: 0.6 }); },
  // the howl: low, long, two voices a little apart; each breath of it higher than the last
  amHowl(S, t, o) { const k = [1, 1.122, 1.335][(o && o.i) || 0]; for (const [m, g] of [[1, 0.11], [1.006, 0.07], [2.01, 0.03]]) { S.tone(t, 0.2, { type: 'triangle', f0: 250 * k * m, f1: 392 * k * m, gain: g, attack: 0.05, air: 0.7 }); S.tone(t + 0.18, 0.4, { type: 'triangle', f0: 392 * k * m, f1: 330 * k * m, gain: g, attack: 0.02, air: 0.8 }); } },
  amPyre(S, t, o) { const i = (o && o.i) || 0; S.fire(t, { dur: 0.85, f0: 180, fp: 2400 + i * 300, f1: 320, gain: 0.34, attack: 0.02, peak: 0.14, hold: 0.3, lick: 8 }); S.thump(t, { f0: 120, f1: 38, dur: 0.3, gain: 0.42 }); S.debris(t + 0.05, 6, 0.3, 700, 1900, 0.03); },
  amSnap(S, t) { S.burst(t, { dur: 0.04, f: 1900, q: 2, gain: 0.2 }); S.thump(t, { f0: 210, f1: 90, dur: 0.08, gain: 0.2 }); },
  amCharge(S, t) { S.tone(t, 0.42, { type: 'sine', f0: 420, f1: 1500, gain: 0.06, attack: 0.3 }); S.noise(t, 0.42, { filter: 'bandpass', f0: 1200, f1: 4200, q: 5, gain: 0.04, attack: 0.35 }); },
  amBeam(S, t, o) { const d = (o && o.dur) || 0.8; S.tone(t, d, { type: 'sawtooth', f0: 920, f1: 760, gain: 0.04, attack: 0.02 }); S.tone(t, d, { type: 'sine', f0: 1840, f1: 1500, gain: 0.04, attack: 0.02 }); S.noise(t, d + 0.1, { filter: 'highpass', f0: 3600, f1: 2600, gain: 0.05, attack: 0.02 }); S.scrape(t, { dur: d, f0: 2600, f1: 1500, q: 2, gain: 0.04, flutter: 80, peak: 0.5 }); },
  amSear(S, t) { S.burst(t, { dur: 0.05, f: 3200, type: 'highpass', gain: 0.2 }); S.fire(t, { dur: 0.36, f0: 700, fp: 3200, f1: 700, gain: 0.2, attack: 0.01, peak: 0.1 }); S.thump(t, { f0: 150, f1: 60, dur: 0.12, gain: 0.24 }); },
  amDig(S, t, o) { S.scrape(t, { dur: 0.1, f0: 700 + 120 * ((o && o.i) || 0), f1: 400, q: 1.6, gain: 0.1, flutter: 50, peak: 0.2 }); S.burst(t, { dur: 0.1, f: 1300, f1: 500, type: 'lowpass', gain: 0.08 }); },
  // a wave of ash, coming, and breaking on them; and the last of it running down
  amWave(S, t) { S.noise(t, 0.5, { filter: 'lowpass', f0: 300, f1: 1500, gain: 0.24, attack: 0.36 }); S.thump(t, { f0: 110, f1: 46, dur: 0.2, gain: 0.26 }); },
  amBuried(S, t) { S.thump(t, { f0: 120, f1: 34, dur: 0.34, gain: 0.5 }); S.burst(t, { dur: 0.7, f: 1500, f1: 160, type: 'lowpass', gain: 0.3 }); S.noise(t + 0.15, 0.9, { filter: 'highpass', f0: 2600, gain: 0.03, attack: 0.1 }); },
  amDugOut(S, t) { S.burst(t, { dur: 0.35, f: 1300, f1: 300, type: 'lowpass', gain: 0.16 }); S.debris(t + 0.03, 8, 0.35, 1500, 3400, 0.018); },
  // a gallop: three and a gap
  amPads(S, t, o) { for (let i = 0; i < 3; i++) S.thump(t + i * 0.055, { f0: 120 + (i + ((o && o.i) || 0)) % 3 * 14, f1: 56, dur: 0.05, gain: o && o.o ? 0.1 : 0.07 }); },
  amLine(S, t, o) { S.fire(t, { dur: 0.5, f0: 400, fp: 2600, f1: 500, gain: o && o.own ? 0.22 : 0.13, attack: 0.06, peak: 0.4 }); },
  amBark(S, t) { for (const d of [0, 0.13]) { S.tone(t + d, 0.1, { type: 'sawtooth', f0: 420, f1: 190, gain: 0.1, attack: 0.004, air: 0.4 }); S.burst(t + d, { dur: 0.07, f: 1100, q: 1.2, gain: 0.14 }); } },
  amRise(S, t) { S.fire(t, { dur: 1.1, f0: 200, fp: 3400, f1: 300, gain: 0.36, attack: 0.24, peak: 0.3, hold: 0.25, lick: 7 }); S.tone(t, 0.3, { type: 'sine', f0: 120, f1: 520, gain: 0.07, attack: 0.25 }); },
  amBoom(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 96, f1: 28, gain: 0.46, attack: 0.004 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 4400, f1: 200, gain: 0.34, attack: 0.004 }); S.fire(t + 0.03, { dur: 1.2, f0: 700, fp: 3000, f1: 260, gain: 0.24, attack: 0.03, hold: 0.3, lick: 7 }); },
  amCoalHit(S, t, o) { const k = 1 + 0.06 * ((o && o.i) || 0); S.thump(t, { f0: 180 * k, f1: 50, dur: 0.16, gain: 0.36 }); S.burst(t, { dur: 0.06, f: 2400 * k, q: 1.4, gain: 0.18 }); S.fire(t, { dur: 0.4, f0: 500, fp: 2600 * k, f1: 500, gain: 0.18, attack: 0.01, peak: 0.1 }); S.debris(t + 0.02, 6, 0.25, 900, 2600, 0.03); },
  amLeap(S, t) { S.swish(t, { dur: 0.5, f0: 200, fp: 1500, f1: 300, q: 0.9, gain: 0.2, peak: 0.6 }); S.scrape(t, { dur: 0.5, f0: 260, f1: 150, q: 3, gain: 0.13, flutter: 31, peak: 0.5 }); },
  amCopyBurst(S, t) { S.thump(t, { f0: 130, f1: 44, dur: 0.18, gain: 0.26 }); S.burst(t, { dur: 0.45, f: 1200, f1: 180, type: 'lowpass', gain: 0.2 }); S.debris(t + 0.04, 8, 0.4, 1600, 3600, 0.018); },
  amHome(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 2200, f1: 500, q: 1.3, gain: 0.05, attack: 0.1 }); S.tone(t + 0.5, 0.18, { type: 'triangle', f0: 240, f1: 330, gain: 0.04, attack: 0.03, air: 0.5 }); },
  amGather(S, t) { S.noise(t, 1.6, { filter: 'bandpass', f0: 260, f1: 1100, q: 0.9, gain: 0.09, attack: 1.0 }); S.debris(t + 0.2, 16, 1.2, 1500, 3400, 0.012); },
  amYelp(S, t) { S.tone(t, 0.1, { type: 'triangle', f0: 640, f1: 900, gain: 0.1, attack: 0.003, air: 0.5 }); S.tone(t + 0.09, 0.3, { type: 'triangle', f0: 820, f1: 380, gain: 0.08, attack: 0.01, air: 0.6 }); },
  amSigh(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 700, f1: 260, q: 1, gain: 0.08, attack: 0.2 }); S.tone(t + 0.1, 0.7, { type: 'triangle', f0: 190, f1: 120, gain: 0.035, attack: 0.2, air: 0.6 }); },
});

// ---------------------------------------------------------------- her icon: three of her, one with an eye lit
(function amIcons() {
  if (typeof STATUS_ART === 'undefined') { if (typeof document !== 'undefined' && !amIcons.n) { amIcons.n = 1; document.addEventListener('DOMContentLoaded', amIcons); } return; }          // (main.js, which has the table, loads after this)
  STATUS_ART.amBury = { pal: { a: '#dcd4c0', b: '#9c9488', c: '#4a464a', d: '#f0d0a0' }, rows: ['...dd...', '...dd...', '..dddd..', '..dddd..', '.aabaab.', 'aabbabbb', 'bbcbbcbc', '........'] };
  STATUS_ART.amThree = { pal: { a: '#ffc050', b: '#dcd4c0', c: '#807b77' }, rows: ['b.b....', 'bbb.c.c', 'bab.ccc', 'bbb.ccc', '.b...c.', '..c.c..', '..ccc..'] };
})();
