'use strict';
// THE RIVAL, DUEL 4 (area 5 act 2, plan 77), drawn. It's him (ART.rivalGC, js/foes/rival.js): the same coat, the same hair, the same boots he thinks are the problem. What's
// different is what's in his hand: plain steel, with an iron guard and a cloth grip that he's wound himself, and no lightning in it at all. The poses here are the ones he
// hasn't needed before. Where he goes is planned in rival4-moves.js; how he runs, what he does while he waits, and which leg he's on are here.
const R4_BLADE_R = WNDR(['#343c4c', '#7c8898', '#c0ccd4', '#ffffff']), R4_IRON = WNDR(['#1c2028', '#3c444c', '#6c7880', '#b4c0c4']), R4_CLOTH = WNDR(['#4c2c20', '#8c5c3c', '#c8986c', '#f0d8ac']);
// narrow, straight, sharpened a few hundred times. A little nick out of it near the top that he hasn't got round to
function r4Sword(H, ang, sc = 1) {
  const at0 = castAt(H, ang), at = (k, s = 0) => at0(k * sc, s), B = R4_BLADE_R, L = RV_BLADE; prPart(); prCap(at(-4.6), at(1.6), 1, 0.9, R4_CLOTH); for (const k of [-3.6, -1.8, 0]) prLine(at(k, -0.9), at(k + 0.9, 0.9), R4_CLOTH.d, true); prPart(); prEll(at(-5.4), 1.2, 1.2, R4_IRON);
  prPart(); prPoly([at(2, -1.4), at(L - 4, -1.15), at(L + 0.6, 0.1), at(L - 3.4, 1.15), at(2, 1.4)], B, 0.9); prLine(at(3, -0.9), at(L - 3, -0.7), B.h, true); prLine(at(3, 0.9), at(L - 4, 0.8), B.d, true); prDot(at(L - 9, -1), B.d); prPart(); prCap(at(1.9, -3.1), at(1.9, 3.1), 0.85, 0.85, R4_IRON); prDot(at(1.4, -3), R4_IRON.h);
}
let R4_STEEL = false; { const s0 = rvSword; rvSword = function (H, ang, R, sc) { return R4_STEEL ? r4Sword(H, ang, sc) : s0(H, ang, R, sc); }; }
const R4_POSES = (() => {
  const P = {}, S = { adv: 0, bk: 0, air: 0, fire: 0, gls: 0, plant: 0, lsw: 0 }, src = RV_POSES_ALL; for (const n in src) P[n] = Object.assign({}, CAST_BASE, { face: 0, turn: 0, dz: 0, nos: 0, scb: 0, sunk: 0, lwa: 150 }, src[n], EDG_STAND, { ffy: src[n].ffy || 0, fby: src[n].fby || 0, fl: 1 }, S);
  const D = (n, o, b = 'idle') => { P[n] = Object.assign({}, P[b], o); };
  // the edge: the toes over it, looking down at how far it is
  D('r4Edge', { ff: 7, fb: -5, drop: 2, lean: 4, tip: 20, rEx: -4, rEy: -18, rHx: -8, rHy: -16, wa: 168, lEx: 5, lEy: -20, lHx: 10, lHy: -23, face: 0 }); D('r4Edge2', { drop: 4, lean: 1, tip: 8, lHx: 11, lHy: -19, rHx: -9, rHy: -14 }, 'r4Edge');
  D('r4Top', { ff: 9, fb: -11, ffy: 6, fby: 9, drop: 0, lean: 7, tip: 8, rEx: 7, rEy: -21, rHx: 14, rHy: -17, wa: 34, lEx: -7, lEy: -21, lHx: -13, lHy: -25 }, 'fc'); D('r4TopF', { rHx: 10, rHy: -10, wa: 70, tip: 12, lean: 8 }, 'r4Top');
  D('r4Land', { ff: 10, fb: -9, drop: 8, lean: 5, tip: 2, rEx: -5, rEy: -17, rHx: -9, rHy: -14, wa: 164, lEx: 5, lEy: -14, lHx: 9, lHy: -7 });
  // on tiptoe behind somebody's washing, the sword held up out of the way, one finger up; and then under it
  D('r4Sneak', { ff: 6, fb: -5, drop: 4, lean: 6, tip: 8, rEx: -3, rEy: -25, rHx: -3, rHy: -31, wa: -112, lEx: 7, lEy: -21, lHx: 9, lHy: -29, face: 1 }); D('r4Ghost', { ff: 7, fb: -6, drop: 3, lean: 2, tip: 0, rEx: 5, rEy: -27, rHx: 9, rHy: -33, wa: -70, lEx: 7, lEy: -26, lHx: 13, lHy: -31 });
  // Lightning Cross, the start of it: the point of the sword held up to the sky; harder; and a look along the blade to see if there's something wrong with it
  D('r4Up', { ff: 6, fb: -6, drop: 1, lean: -1, tip: -14, rEx: 2, rEy: -30, rHx: 4, rHy: -39, wa: -84, lEx: -5, lEy: -19, lHx: -10, lHy: -17, face: 2 }); D('r4Up2', { drop: -1, fby: 3, ffy: 2, rHy: -42, tip: -20, face: 0 }, 'r4Up'); D('r4Huh', { ff: 4, fb: -4, lean: 1, tip: 2, rEx: 5, rEy: -19, rHx: 9, rHy: -24, wa: -48, lEx: 7, lEy: -21, lHx: 14, lHy: -33, face: 2 });
  // the foot
  D('r4Look', { tip: 26, lean: 3, drop: 2, rEx: -1, rEy: -17, rHx: -4, rHy: -13, wa: 128, lEx: 6, lEy: -19, lHx: 5, lHy: -24, ff: 6, fb: -5, face: 0 }, 'ready'); D('r4Look2', { lEx: 7, lEy: -18, lHx: 13, lHy: -12, tip: 20 }, 'r4Look');
  D('r4KickG', { ff: -7, ffy: 6, fb: -4, drop: 3, lean: 3, tip: 14, rEx: -5, rEy: -19, rHx: -10, rHy: -18, wa: 176, lEx: 6, lEy: -22, lHx: 11, lHy: -25 }); D('r4Kick', { ff: 17, ffy: 3, fb: -4, drop: 5, lean: -6, tip: 2, rEx: -7, rEy: -21, rHx: -13, rHy: -21, wa: 190, lEx: 5, lEy: -23, lHx: 9, lHy: -29 }); D('r4KickF', { ff: 14, ffy: 8, lean: -5, tip: -6, drop: 3 }, 'r4Kick');
  // the pie: down over the edge of the roof for it, up on one hand, and away
  D('r4Reach', { ff: 9, fb: -7, drop: 9, lean: 8, tip: 22, rEx: -5, rEy: -19, rHx: -10, rHy: -19, wa: 184, lEx: 9, lEy: -13, lHx: 14, lHy: -4 }); D('r4Pie', { ff: 5, fb: -5, drop: 1, lean: -1, tip: -4, rEx: -3, rEy: -17, rHx: -5, rHy: -12, wa: 132, lEx: 7, lEy: -20, lHx: 11, lHy: -27 }); D('r4PieT', { lEx: 7, lEy: -22, lHx: 11, lHy: -31, tip: -14, drop: 0 }, 'r4Pie');
  D('r4PieG', { ff: 9, fb: -8, drop: 4, lean: -5, tip: -6, lEx: -4, lEy: -26, lHx: -7, lHy: -33, rEx: 3, rEy: -18, rHx: 7, rHy: -15, wa: 60 }, 'r4Pie'); D('r4Throw', { ff: 13, fb: -11, fby: 4, drop: 5, lean: 8, tip: 4, lEx: 9, lEy: -23, lHx: 18, lHy: -22, rEx: -5, rEy: -19, rHx: -11, rHy: -18, wa: 176 }, 'r4Pie'); D('r4ThrowF', { lEx: 7, lEy: -17, lHx: 13, lHy: -11, lean: 9, tip: 8 }, 'r4Throw'); D('r4Shrug', { lEx: 7, lEy: -18, lHx: 12, lHy: -24, rEx: -5, rEy: -17, rHx: -9, rHy: -20, wa: 150, tip: -6, face: 1 });
  // sat on the ridge with his legs stuck out, and an apple
  D('r4Sit', { ff: 15, fb: 9, drop: 11, lean: -4, tip: -2, rEx: -7, rEy: -15, rHx: -9, rHy: -8, wa: 158, lEx: 5, lEy: -17, lHx: 9, lHy: -20 }); D('r4Bite', { lEx: 6, lEy: -20, lHx: 6, lHy: -28, tip: 6, face: 2 }, 'r4Sit'); D('r4Wave', { lEx: 5, lEy: -27, lHx: 10, lHy: -37, tip: -4, face: 0 }, 'r4Sit');
  // on one foot, a long way up
  const M = { ff: 1, fb: -5, fby: 9, drop: 1, lean: 0 }; D('r4Mast', Object.assign({}, M, { tip: -4, rEx: -6, rEy: -23, rHx: -13, rHy: -25, wa: 186, lEx: 6, lEy: -23, lHx: 13, lHy: -25 })); D('r4MastS', Object.assign({}, M, { drop: 5, lean: 4, tip: 4, fb: -8, fby: 11, rEx: -5, rEy: -19, rHx: -9, rHy: -16, wa: 172, lEx: 4, lEy: -17, lHx: -2, lHy: -15, face: 2 })); D('r4MastG', { drop: 8, lean: 6, rHx: -11, rHy: -14, wa: 180 }, 'r4MastS');
  D('r4MastC', { ff: 10, fb: -14, fby: 10, drop: 5, lean: 9, tip: 4, rEx: 7, rEy: -20, rHx: 15, rHy: -19, wa: 4, lEx: 6, lEy: -19, lHx: 13, lHy: -18, face: 2 }); D('r4Teeter', { ff: 1, fb: -9, fby: 12, drop: 1, lean: -6, tip: -12, rEx: -5, rEy: -27, rHx: -11, rHy: -35, wa: 226, lEx: 6, lEy: -26, lHx: 13, lHy: -34, face: 3 }); D('r4Teeter2', { lean: 6, tip: 12, rHx: -13, rHy: -23, wa: 192, lHx: 15, lHy: -22, fb: 7, fby: 10 }, 'r4Teeter'); D('r4Drop', { ff: 7, fb: -7, ffy: 7, fby: 4, drop: 0, lean: -3, tip: -10, rEx: -5, rEy: -28, rHx: -9, rHy: -38, wa: 250, lEx: 6, lEy: -28, lHx: 10, lHy: -38, face: 3 }, 'r4Teeter');
  // it was slippery: the feet go out from under him, he's down, he sits up
  D('r4Slip', { ff: 14, fb: 6, ffy: 11, fby: 8, drop: 4, lean: -8, tip: -14, rEx: -6, rEy: -25, rHx: -12, rHy: -31, wa: 214, lEx: 5, lEy: -26, lHx: 9, lHy: -34, face: 3 }); D('r4Down', { ff: 15, fb: 9, drop: 12, lean: -9, tip: -22, rEx: -9, rEy: -13, rHx: -13, rHy: -7, wa: 176, lEx: -4, lEy: -13, lHx: -10, lHy: -7, face: 3 }); D('r4Down2', { tip: -4, lean: -5, face: 0, lEx: 5, lEy: -17, lHx: 3, lHy: -29 }, 'r4Down');
  D('guard', { face: 0, tip: 0 }, 'parry'); D('daze', { ff: 5, fb: -6, drop: 5, lean: 5, tip: 20, rEx: 1, rEy: -14, rHx: 4, rHy: -8, wa: 70, lEx: 3, lEy: -15, lHx: 5, lHy: -9, face: 3 }); return P;
})();
sfkArt('rival4', R4_POSES, () => {}, { rim: '#fff0c0', piv: 24, hitY: 23, stride: 30, smooth: { hold: { lean: 0.5, tip: 0.8, wa: 3 } },
  live(p, q, k, v, t) {
    // ahead: sword on his shoulder, bounces on his toes, checks his nails, checks behind him. Caught: he's ready. Three ahead: sat down
    const u = v.u, m = u.mem && u.mem.r4 ? u.mem.r4 : { gap: 1 }, P = R4_POSES, F = View.F; v.r4k = v.r4k || { a: 0, s: 0, t }; const Z = v.r4k, d = clamp(t - Z.t, 0, 0.1); Z.t = t; Z.a = clamp(Z.a + (m.gap ? -d : d) / 0.24, 0, 1); Z.s = clamp(Z.s + (m.gap >= 3 && !(F && F.act && F.act.actor === u) ? d : -d) / 0.3, 0, 1); const K = Object.keys(P.guard).filter(n => typeof P.guard[n] === 'number' && !EDG_SKIP.has(n));
    if (Z.a > 0) { clbMixIn(p, P.ready, smooth(Z.a) * k, K); p.drop += 0.8 * (0.5 + 0.5 * Math.sin(q * 5.2)) * Z.a * k; } const e = k * (1 - Z.a) * (1 - Z.s);
    if (e > 0) { const c = q % 8, B = (a, b) => smooth(clamp((c - a) / 0.2, 0, 1)) * (1 - smooth(clamp((c - b) / 0.24, 0, 1))) * e, h = B(2.4, 3.4), n = B(5.4, 6.8); p.drop -= 1.4 * Math.max(0, Math.sin(q * 6)) * B(0.6, 2) ; if (h) { p.tip -= 10 * h; p.lean -= 2 * h; } if (n) { p.lEx = lerp(p.lEx, 7, n); p.lEy = lerp(p.lEy, -19, n); p.lHx = lerp(p.lHx, 10, n); p.lHy = lerp(p.lHy, -27, n); p.tip += 9 * n; } }
    if (Z.s > 0) { const S = Object.assign({}, P.r4Sit), b = smooth(clamp(Math.sin(q * 1.5) * 3 - 1, 0, 1)); for (const n of K) S[n] = lerp(P.r4Sit[n], P.r4Bite[n], b); clbMixIn(p, S, smooth(Z.s) * k, K); }
  },
  state(v, p, t, a) {
    // running: whoever's running, the roofs do the going past
    const S = a && a.sf, s = a ? t - a.t0 : 0, on = S && S.run && s > S.run[0] && s < S.run[1] && !a.done ? Math.min(1, (s - S.run[0]) / 0.14, (S.run[1] - s) / 0.1) : 0; if (on > 0) { rv3Legs(p, s * 17, 11, 7, on); p.drop -= on * 1.5 * Math.abs(Math.cos(s * 17)); } else if (p.wg > 0.05) rv3Legs(p, p.wk * TAU, 7, 4, p.wg * 0.9);
    if (S && S.flip && s > S.flip[0] && s < S.flip[1]) { p.roll = 360 * smooth(clamp((s - S.flip[0]) / (S.flip[1] - S.flip[0]), 0, 1)); p.piv = 26; } if (S && S.sail && s > S.sail.foot && !(a.done && t - a.lastL > 0.45)) { p.roll = -10; p.piv = 2; }
    // over a gap, he's over it
    if (typeof r4Over === 'function' && !(S && (S.sail || S.one)) && (v.sfZ || 0) < 6) p.jy = 0, v.r4up = r4Over(v.x); else v.r4up = 0;
  },
  art: { mirror: true, ghosts: true, ghostTint: '#dce8f4', stepSfx: 'rvStep', tall: 48, wide: 40, mass: 1, front: 10, hitX: 5, face: { x: 1, y: -33 }, wonPose: 'poseB', cloth: (p, t) => ART.rivalGC.cloth(p, t), shoulder: p => rvRig(p).sR, edge(p) { const G = rvRig(p), at = castAt(G.hand, rvAng(G, p)); return [at(2 * G.bl), at(RV_BLADE * G.bl)]; }, hurt: (h, p) => ({ lean: p.lean - 5, tip: p.tip - 14, drop: p.drop + 2, face: 3, lEx: 5, lEy: -14, lHx: 9, lHy: -11 }) } });
ART.rival4.draw = function (p, st, o = {}) { const q = Object.assign({}, p, { face: Math.round(p.face || 0), fire: 0, air: Math.round(p.jy || 0) }); if (p.ghost) q.face = 0; R4_STEEL = true; try { ART.rivalGC.draw(q, st, o); } finally { R4_STEEL = false; } };
