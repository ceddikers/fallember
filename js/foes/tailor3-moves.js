'use strict';
// THE TAILOR's last move (data and engine only). Drawn in tailor3.js, effects and every hook the boss has in tailor3-fx.js.
//
//   tlrSky   The Sky, Again   once, at a tenth of their health or when they would first be beaten: "I'll show you how it was done."
//     the skirt comes off and becomes the sky (3 s, no hits; everything they've taken falls out of it and goes back where it belongs)
//     4 cuts      the shears shut on one of you, and the whole picture is cut along that line and slides apart
//     5 stitches  the shears shut, for a needle: each stab pulls one of the cuts closed, and the last pulls them all tight
//     1 cut       the shears opened until the points are off the screen, and shut on everyone at once
//   Block the last one clean and they jam, with 1 health left on the Tailor and your turn next. They don't do it twice.

Object.assign(TLR_BT, {
  // the gaps between the cuts; between the stitches; how long the big ones stand open
  tlrSky: [[[0.9, 0.74, 1.3], [0.62, 0.62, 1.0, 1.24], 0.5], [[1.24, 0.72, 0.8], [0.9, 0.6, 0.62, 1.4], 1.15], [[0.76, 1.2, 0.72], [0.6, 1.0, 0.6, 1.0], 1.8]],
});
const TLR_ULT = 0.1, TLR_CUTA = [-26, 36, 64, 5];          // (which way each cut goes, along the blade)
const TLR_CN = ['uc1', 'uc2', 'uc3', 'uc4'], TLR_SN = ['us1', 'us2', 'us3', 'us4', 'us5'];
function tlrSkyPlan(F, a) {
  const u = a.actor, all = F.units.filter(h => h.side === 'hero' && !h.down), up = F.living('hero'), [g1, g2, wait] = jgBeat(F, a, TLR_BT.tlrSky), n = up.length, y = (h, d = 1) => h.y - u.y + d, X = h => h.x + 49;
  const mix = k => { const L = []; while (L.length < k) { const M = up.slice(); for (let i = M.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [M[i], M[j]] = [M[j], M[i]]; } if (n > 1 && L.length && M[0] === L[L.length - 1]) M.push(M.shift()); L.push(...M); } return L.slice(0, k); }, C = mix(4), S = mix(5), X0 = 474;
  const T = [4.5]; for (const g of g1) T.push(T[T.length - 1] + g); const N = [T[3] + 2.3]; for (const g of g2) N.push(N[N.length - 1] + g); const G = N[4] + 1.36, W = G + 1.0, Z = W + wait + 0.62, my = up.reduce((s, h) => s + h.y, 0) / n - u.y - 6, XZ = 452;
  const P = [[0.12, u.x, 0], [0.86, X0, 8, 'walk'], [3.5, X0, 8]], K = [[0.24, 'runB', 0.18], [0.84, 'runB', 0], [1.04, 'skN', 0.2], [1.3, 'skU', 0.24], [1.5, 'skN2', 0.16], [1.76, 'skU2', 0.22, 'out'], [1.92, 'skG', 0.14], [2.04, 'skG', 0], [2.16, 'skR', 0.1, 'in'], [2.5, 'skD', 0.26], [2.62, 'skD', 0], [2.76, 'skT', 0.12, 'in'], [3.2, 'skT', 0], [3.5, 'skL', 0.24], [3.72, 'skL', 0], [3.94, 'ucR', 0.18]], fl = [[0, 1]];
  // the cuts: in, shut on them, and out the far side of it
  C.forEach((h, i) => { const t = T[i], again = i && C[i - 1] === h, m = TLR_CN[i], w = i === 3 ? 0.5 : 0.34; if (!i) P.push([3.92, X0, 8]); else P.push([T[i - 1] + 0.16, X(C[i - 1]) - 1, y(C[i - 1])]); P.push([t - 0.18, X(h) + (again ? 26 : 22), y(h), i === 2 ? null : 'out', 0, i === 2 ? 34 : i === 1 ? 8 : 0], [t - 0.09, X(h) + 20, y(h), null, i === 2 ? 34 : 0], [t, X(h), y(h), 'in']); if (i) K.push([T[i - 1] + 0.12, TLR_CN[i - 1], 0], [Math.min(t - 0.2, Math.max(T[i - 1] + 0.26, t - w)), m + 'a', 0.14]); else K.push([4.3, m + 'a', 0.2]); K.push([t - 0.07, m + 'a', 0], [t, m, 0.07, 'in']); });
  // back a way: the thread through the ring of the handles, and shut
  const r = T[3]; P.push([r + 0.26, X(C[3]) - 1, y(C[3])], [r + 0.9, 420, 0, 'out'], [N[0] - 0.4, 420, 0]); K.push([r + 0.3, 'uc4', 0], [r + 0.5, 'usB', 0.2], [r + 0.8, 'usN', 0.16], [r + 1.06, 'usN2', 0.2], [r + 1.3, 'usN2', 0], [r + 1.5, 'usN', 0.18], [r + 1.66, 'usN2', 0.1, 'in'], [N[0] - 0.42, 'us1a', 0.16]);
  S.forEach((h, i) => { const t = N[i], p = S[i - 1], q = N[i - 1], m = TLR_SN[i], hop = i === 2 ? 40 : i === 3 ? 12 : 0, big = i === 4; if (i) { P.push([q + 0.1, X(p) - 4, y(p)], [t - (big ? 0.5 : 0.2), X(h) + (big ? 66 : 30), y(h), 'out', 0, hop], [t - 0.1, X(h) + (big ? 74 : 28), y(h), null, i === 2 ? 34 : 0]); K.push([q + 0.1, TLR_SN[i - 1], 0], [q + 0.24, m + 'a', 0.14]); if (big) K.push([t - 0.14, 'us5b', 0.4]); } else P.push([t - 0.12, 420, y(h) * 0.4]); K.push([t - 0.08, big ? 'us5b' : m + 'a', 0]); P.push([t, X(h) - 4, y(h), 'in']); K.push([t, m, 0.07, 'in']); if (i === 3) fl.push([t - 0.44, 0], [t - 0.26, 1]); });
  // and the last of it: all the way open, a shiver, and shut
  const e = N[4]; P.push([e + 0.34, X(S[4]) - 4, y(S[4])], [G - 0.12, XZ, my, 'walk'], [W, XZ, my], [Z - 0.46, XZ, my], [Z - 0.27, XZ + 10, my, 'out'], [Z, XZ - 8, my, 'in']); K.push([e + 0.36, 'us5', 0], [e + 0.56, 'ucW', 0.2], [G - 0.1, 'ucW', 0], [G + 0.14, 'ulS', 0.2], [W, 'ulO', 0.7], [Z - 0.46, 'ulH', wait + 0.14], [Z - 0.27, 'ulB', 0.18, 'out'], [Z, 'ulX', 0.22, 'in'], [Z + 0.2, 'ulX', 0], [Z + 0.44, 'ulJ', 0.2]);
  a.tlr = { C, S, T, N, G, W, Z, off: 2.1, up: 2.76, open: 3.5, give: 2.3, back: Z + 2.6, all, my, XZ };
  const last = all.slice().sort((p, q) => q.x - p.x || p.y - q.y);
  twnSet(F, a, { P, fl, home: { at: 3.86, dur: 0.7, face: 0 } }, K, C.map((h, i) => tlrB(a, T[i], h, Object.assign({ pk: 'uc' + i, tlrN: i, cut: 0 }, TLR_MD, { str: 1.0 }))).concat(S.map((h, i) => tlrB(a, N[i], h, Object.assign({ pk: 'us' + i, tlrN: i, cut: 0 }, i === 4 ? TLR_HV : TLR_MD, { str: i === 4 ? 1.35 : 0.85 }))), last.map(h => tlrB(a, Z, h, { pk: 'uz', far: true, cut: 0, tlrLast: true, wt: 15, str: 1.5, big: true }))));
}
MOVES.tlrSky = { name: 'The Sky, Again', who: 'tailor', ult: true, ranged: true, spread: 'row', mix: true, wild: true, delay: 1.3, prep: tlrSkyPlan, lead: [], blows: tlrBare(12), tail: [[0.44, 'ulJ', 0], [1.4, 'ulJ', 0], [1.72, 'ulU', 0.26], [2.2, 'ulU', 0], [2.5, 'ulE', 0.24], [3.02, 'ulE', 0], [3.14, 'skR2', 0.12], [3.34, 'skR2', 0], [3.52, 'skB', 0.16], [3.66, 'skB', 0], [3.72, 'skB2', 0.06], [3.84, 'skB2', 0], [3.96, 'run', 0.12], [4.46, 'run', 0], [4.66, 'idle', 0.18]], end: 4.72, camTall: 130 };
KITS.tailor.moves.push('tlrSky');

// when: at a tenth, or the turn after they'd have been beaten
function tlr3Ai(F, u) { if (u.tlrSky || u.hp / u.hpMax > TLR_ULT) return null; u.tlrSky = true; return twnDid(u, 'tlrSky'); }
{
  // what falls on everybody at once (Fold, and the last cut) is one press for all of them
  const frA = fightResolve; fightResolve = function (F, a, b) {
    const r = frA(F, a, b); if (!tlrIs(a.actor) || a.done) return r; const n = a.blows[a.bi];
    if (n && n !== b && !n.grade && n.tgt !== b.tgt && Math.abs(n.L - b.L) < 0.02) { const no = fxHelpless(n.tgt); n.pressT = no ? null : b.pressT; n.d = b.d; n.key = no ? null : b.key; n.grade = no ? 'miss' : b.grade; } return r;
  };
  // the last one, blocked clean by anybody, and the shears don't open again
  const fr0 = fightResolve; fightResolve = function (F, a, b) { if (a.id === 'tlrSky' && b.def.tlrLast && !b.tlrEase && a.blows.some(q => q.def.tlrLast && q.grade === 'clean')) { b.tlrEase = true; if (b.grade !== 'clean') b.def = Object.assign({}, b.def, { str: b.def.str * 0.2 }); } const r = fr0(F, a, b); if (a.id !== 'tlrSky' || !b.def.tlrLast || !b.grade || b.tlrDid) return r; b.tlrDid = true; const u = a.actor; if (b.grade === 'clean') { a.tlrJam = b.L; if (!u.down) { u.hp = 1; u.tlrBroke = true; } } return r; };
  // everything they've taken falls out of the skirt as it goes up
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); if (!F.units.some(tlrIs)) return F; const s0 = F.step; F.step = function () { const r = s0.apply(this, arguments), a = F.act; if (a && a.id === 'tlrSky' && a.tlr && !a.tlr.gave && F.t >= a.t0 + a.tlr.give) { a.tlr.gave = true; tlrGiveAll(F, a.actor, 'sky'); } return r; }; return F; };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = tlrOf(F), r = ea0.apply(this, arguments); if (!u || u.down || F.over) return r; if (a && a.id === 'tlrSky') { u.minHp = 0; for (const h of F.units) if (h.side === 'hero') { h.tlrCut = 0; } const L = F.living('hero'); if (u.tlrBroke) for (const h of L) h.next = Math.min(h.next, F.now + 0.01 + 0.01 * L.indexOf(h)); }
    // beaten, or as good as: they don't wait to be asked
    else if (!u.tlrSky && u.hp <= 1) u.next = Math.min(u.next, F.now + 0.01); return r;
  };
}
// auto-battle doesn't reach for a button that's been cut off (F.choose would turn it down anyway)
if (typeof autoOptions === 'function') { const ao0 = autoOptions; autoOptions = function (F) { const O = ao0.apply(this, arguments), w = F.turn; if (!w || !w.tlrLost || !w.tlrLost.length) return O; const sk = tlrBtnGone(w, 'skills'), it = tlrBtnGone(w, 'items'); return sk || it ? O.filter(o => !(sk && (o.cmd === 'skill' || o.cmd === 'lore')) && !(it && o.cmd === 'item')) : O; }; }
