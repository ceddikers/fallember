'use strict';
// THE SECRET BOSS, FORM 2: BORROW THIS (plan 51, section 5). Rules and times: nobody2-moves.js (BW, nobLoan). Loads after nobody2.js.
// What he holds is the very thing the fighter was holding: whatever they have equipped, drawn by the same code (js/weapons.js), gone from their hand
// while it is in his, and handed back at the end with the handle towards them.

// ---------------------------------------------------------------- the five weapons, in anybody's hand: H the hand, an the way it points (0 ahead, -90 up)
function nobWeapon(k, H, an, q = {}) {
  const at = castAt(H, an), g = q.glow == null ? 1 : q.glow, c = Math.cos(an * D2R), s = Math.sin(an * D2R);
  if (k === 'hero') { const P = heroSwordPal(); GC.hunterChars(P); GC.hunterSword(H, at(27), P, true, 0); }
  else if (k === 'duelist') { castRamps(DUEL); const L = Looks.of('duelist') || WEAPON_LOOKS.duelNone, M = Looks.ramp(L.guardC); lookRapier(at, L); prPart(); prLine(at(-0.8), at(-1.6), DUEL.R.violet.m); prDot(at(-2.6), M.l); }
  else if (k === 'archer') { castRamps(ARCH); const p = { wa: an, pull: q.pull || 0, wk: q.pull > 0.05 ? 1 : 0, glow: 0 }, G = { handL: H }; lookBow(G, archBow(G, p), ARCH.R, p); }
  else if (k === 'mage') { mageChars(); const R = MAGE.R, o = clamp(q.open || 0, 0, 1); mageBook({ book: at(o > 0.45 ? 4 : 3.4), ux: { x: c, y: s }, uy: { x: -s, y: c } }, { bo: o, bf: q.flip || 0, glow: 0.2 }, lookBookR(R, Looks.of('mage'))); }
  else { castRamps(HEAL); const top = at(HEAL_TOP), hook = { x: top.x + 3, y: top.y + 0.5 }, B = at(-HEAL_BUTT); lookLantern({ at, hand: H, top, butt: B, hook, lamp: { x: hook.x, y: hook.y + 5 } }, HEAL.R, { glow: 0.9 * g }); }
}
// in his hand (called by nobDraw): two fingers on it. bwg: held by the other end, the handle out ahead; bwt: resting on his raised boot instead; bwy: thrown
// up out of it, so high. bwv: how much of it is still (or already) where its owner holds it (nvx nvy nva: there, as he would see it)
const nobTurn = (a, b, k) => a + ((((b - a) % 360) + 540) % 360 - 180) * k, BW_R = { hero: 15, duelist: 14, archer: 0, mage: 5, healer: 8 };
function nobHeld(p, G, R) {
  const k = BW_ID[Math.round(p.bw)], q = p.bwv || 0, a = q > 0.001 ? nobTurn(p.bwa, p.nva, q) : p.bwa, u = { x: Math.cos(a * D2R), y: Math.sin(a * D2R) }, r = BW_R[k] * p.bwg; let H = saiOff(G.hand, -u.x * r, -u.y * r - p.bwy);
  if (p.bwt > 0.01) H = saiMix(H, saiOff(G.front.F, 4, 0), p.bwt); if (q > 0.001) H = saiMix(H, { x: p.nvx, y: p.nvy }, q); nobWeapon(k, H, a, { pull: p.bwp, open: lerp(p.bwo, p.nvo || 0, q), flip: p.bwf, glow: p.bwl }); prPart(); nobHand(G.hand, G.elR, R, 0.5);
}
// where a fighter holds their own (on the stage): the hand, the way it points, how far open the book is
function nobWpnAt(v) {
  const k = v.u.kind, p = v.p; if (!p) return null; let H, a, o = 0;
  if (k === 'hero') { const E = v.art.edge(p); a = Math.atan2(E[1].y - E[0].y, E[1].x - E[0].x); H = { x: E[0].x - 3 * Math.cos(a), y: E[0].y - 3 * Math.sin(a) }; a /= D2R; }
  else if (k === 'duelist') { const G = duelRig(p); H = G.hand; a = duelAng(G, p); } else if (k === 'archer') { H = archRig(p).handL; a = p.wa; } else if (k === 'healer') { H = healRig(p).hand; a = p.wa; }
  else { const G = mageRig(p); a = Math.atan2(G.ux.y, G.ux.x); o = p.bo || 0; H = { x: G.book.x - 3.4 * Math.cos(a), y: G.book.y - 3.4 * Math.sin(a) }; a /= D2R; }
  return { x: v.x + (v.flip ? -1 : 1) * H.x, y: v.y + (v.lift || 0) + H.y, a: v.flip ? 180 - a : a, o };
}

// ---------------------------------------------------------------- poses (beside them, adv 1, but for the bow)
{
  const P = NOB_POSES, T = (...o) => Object.assign({}, NOB_BASE, { pk: 0, gl: 0, ey: 0, adv: 1 }, ...o), W = (a, b, o) => Object.assign({ wd: 1, w0: a, w1: b }, o);
  P.bwOut = T({ rHx: 14, rHy: -24, rt: 4, fk: 0.7, gl: 1, tip: 4, cl: 0.15 }); P.bwPin = T({ rHx: 19, rHy: -22, rt: 8, hx: 2, ff: 8, fb: -5, fk: 0.5, gl: 1, tip: 8, cl: 0.2, bwg: 1, bwa: 296 }); P.bwHv = T({ rHx: 9, rHy: -31, rt: -6, hx: -2, bwa: 296, bwg: 1, tip: 2, cl: 0.4 }); P.bwHvA = T(P.bwHv, { bwa: 656, bwg: 0 });
  // up out of his fingers, over once, and down into his hand by the handle. He doesn't look at it; he looks at you
  P.bwTs = T({ rHx: 10, rHy: -22, rt: 4, drop: 2, bwa: 296, bwg: 1, tip: 8, cl: 0.2 }); P.bwTt = T({ rHx: 10, rHy: -33, rt: -3, bwa: 116, bwg: 0.5, bwy: 27, bwo: 0.4, tip: 6, cl: 0.4 }); P.bwTc = T({ rHx: 9, rHy: -23, rt: 3, drop: 1, bwa: -64, tip: 10, cl: 0.2 });
  // the sword: looked down, hilt to point; down across you from over his shoulder; and back up the same line. Over once in his wrist as he sinks; and it has been done
  P.bwHs = T({ rHx: 9, rHy: -27, rt: -4, bwa: -72, tip: 10, cl: 0.1 }); P.bwH1w = T({ rHx: -4, rHy: -41, rt: -14, hx: -4, ff: 6, fb: -8, drop: 2, bwa: -150, tip: 10, ey: 1, cl: 0.2 }); P.bwH1 = T({ rHx: 13, rHy: -27, rt: 12, hx: 5, ff: 14, fb: -9, drop: 4, bwa: 2, tip: -4, ey: 1, cl: 1 }, W(-80, 12, { wr: 36, wx: 4 })); P.bwH1f = T({ rHx: 2, rHy: -15, rt: 24, hx: 6, ff: 14, fb: -9, drop: 6, bwa: 122, tip: -12, ey: 1, cl: 1.2 }, W(-20, 100, { wr: 34, wx: 4, wd: 0.7 }));
  P.bwH2w = T({ rHx: -6, rHy: -18, rt: 20, hx: 3, ff: 13, fb: -9, drop: 6, bwa: 158, tip: -10, ey: 1, cl: 0.3 }); P.bwH2 = T({ rHx: 14, rHy: -28, rt: 2, hx: 6, ff: 14, fb: -9, drop: 3, bwa: -4, tip: 0, ey: 1, cl: 1 }, W(110, -6, { wr: 36, wx: 4 })); P.bwH2f = T({ rHx: 5, rHy: -45, rt: -14, hx: 4, ff: 12, fb: -8, drop: 1, bwa: -118, tip: 10, ey: 1, cl: 1.3 }, W(40, -110, { wr: 36, wx: 4, wd: 0.7 }));
  P.bwHw = T({ rHx: -9, rHy: -18, rt: 12, hx: -3, drop: 5, ff: 11, fb: -9, bwa: 168, tip: 4, ey: 1, cl: 0.1 }); P.bwHe = T(P.bwHw, { ey: 2, cl: 0.5 }); P.bwHc = T({ rHx: 14, rHy: -30, rt: 4, hx: 6, drop: 4, ff: 14, fb: -10, bwa: -8, tip: -4, ey: 2, cl: 1.3 }, W(140, -24, { wr: 38, wx: 4 })); P.bwHf = T({ rHx: 6, rHy: -45, rt: -10, hx: 6, drop: 3, ff: 14, fb: -10, bwa: -118, tip: 8, ey: 2, cl: 1.5 }, W(60, -120, { wr: 38, wx: 4 }));
  P.bwHr = T({ rHx: 8, rHy: -18, bwa: 62, tip: 12, ey: 1, cl: 0.4 });
  // the rapier: the point up by his nose; up, across, and from under you, up again with all of him behind it
  P.bwDs = T({ rHx: 7, rHy: -26, bwa: -86, tip: 6, rt: -2, ey: 1, cl: 0.1 }); P.bwD1w = T({ rHx: 4, rHy: -17, bwa: 48, rt: 16, hx: -3, drop: 6, ff: 9, fb: -8, tip: -2, cl: 0.1 }); P.bwD1 = T({ rHx: 14, rHy: -36, bwa: -20, rt: 0, hx: 5, ff: 13, fb: -8, drop: 2, tip: 0, cl: 1 }, W(60, -30, { wr: 36, wx: 6 })); P.bwD1f = T({ rHx: 8, rHy: -47, bwa: -70, rt: -10, hx: 4, ff: 12, fb: -7, tip: 8, cl: 1.2 }, W(0, -80, { wr: 36, wx: 6, wd: 0.7 }));
  P.bwD2w = T({ rHx: 2, rHy: -45, bwa: -110, rt: -12, hx: 0, ff: 9, fb: -7, tip: 8, cl: 0.4 }); P.bwD2 = T({ rHx: 15, rHy: -27, bwa: 8, rt: 10, hx: 6, ff: 14, fb: -9, drop: 4, tip: -2, cl: 1 }, W(-80, 16, { wr: 36, wx: 6 })); P.bwD2f = T({ rHx: 6, rHy: -14, bwa: 78, rt: 22, hx: 5, ff: 14, fb: -9, drop: 6, tip: -10, cl: 1.1 }, W(-10, 80, { wr: 34, wx: 6, wd: 0.7 }));
  P.bwDw = T({ rHx: -5, rHy: -13, bwa: 140, rt: 24, drop: 8, ff: 11, fb: -9, hx: -2, tip: -6, ey: 1, cl: 0.2 }); P.bwDe = T(P.bwDw, { ey: 2, cl: 0.5 }); P.bwDc = T({ rHx: 15, rHy: -27, bwa: 4, rt: 4, drop: 2, ff: 13, fb: -8, hx: 5, tip: -8, ey: 2, cl: 1.2 }, W(130, 0, { wr: 36, wx: 4 })); P.bwDf = T({ rHx: 8, rHy: -51, bwa: -76, rt: -12, air: 4, ff: 10, fb: -6, fby: 3, hx: 5, tip: -14, ey: 2, cl: 1.5 }, W(80, -80, { wr: 36, wx: 4 }));
  // the bow: round his finger, twice; one end of it up under you, and round, and the other (it only ever turns the one way). Then one hop back (adv), the bow across his boot, and the string back to his cheek
  P.bwAs = T({ rHx: 11, rHy: -28, bwa: -24, tip: 12, cl: 0.1 }); P.bwA1w = T({ rHx: -3, rHy: -18, bwa: -165, rt: 18, hx: -3, drop: 7, ff: 9, fb: -8, tip: -4, ey: 1, cl: 0.2 }); P.bwA1 = T({ rHx: 12, rHy: -27, bwa: -282, rt: 6, hx: 6, drop: 3, ff: 13, fb: -8, tip: -2, ey: 1, cl: 1 }, W(110, 0, { wr: 28, wx: 5 })); P.bwA1f = T({ rHx: 11, rHy: -39, bwa: -344, rt: -6, hx: 6, ff: 12, fb: -7, tip: 6, ey: 1, cl: 1.2 }, W(40, -70, { wr: 28, wx: 5, wd: 0.7 }));
  P.bwA2w = T({ rHx: 4, rHy: -20, bwa: -370, rt: 14, hx: 1, drop: 6, ff: 12, fb: -8, tip: -4, ey: 1, cl: 0.3 }); P.bwA2 = T({ rHx: 13, rHy: -39, bwa: -466, rt: -4, hx: 6, air: 2, ff: 11, fb: -6, fby: 3, tip: 4, ey: 1, cl: 1.1 }, W(90, -30, { wr: 30, wx: 5 })); P.bwA2f = T({ rHx: 7, rHy: -46, bwa: -560, rt: -12, hx: 4, air: 3, ff: 9, fb: -5, fby: 4, tip: 10, ey: 1, cl: 1.3 }, W(10, -90, { wr: 30, wx: 5, wd: 0.7 }));
  const B = { adv: 0.68 }; P.bwAc = T({ rHx: 6, rHy: -22, bwa: -660, rt: 14, drop: 7, cl: 0.1 }); P.bwAh = T({ adv: 0.84, rHx: 7, rHy: -26, bwa: -690, air: 12, ff: 8, ffy: 6, fb: -6, fby: 8, rt: 4, cl: -0.3 }); P.bwAl = T(B, { rHx: 7, rHy: -24, bwa: -700, rt: 10, drop: 5, cl: 0.4 }); P.bwAn = T(B, { adv: 1, rHx: 9, rHy: -26, bwa: -740, rt: 4, drop: 2 });
  P.bwAf = T(B, { ff: 15, ffy: 25, fb: -2, rt: -12, tip: 12, rHx: 9, rHy: -27, bwa: -720, bwt: 1, cl: 0.2 }); P.bwAd = T(B, { ff: 17, ffy: 27, fb: -3, rt: -16, tip: 16, rHx: 5, rHy: -30, bwa: -720, bwt: 1, bwp: 1, ey: 1, cl: 0.3 }); P.bwAe = T(P.bwAd, { ey: 2, cl: 0.6 }); P.bwAg = T(B, { ff: 18, ffy: 27, fb: -3, rt: -20, tip: 16, rHx: -9, rHy: -32, bwa: -720, bwt: 1, bwp: 0, ey: 2, cl: 1.4 }); P.bwAr = T(B, { rHx: 9, rHy: -25, bwa: -706, tip: 10, ey: 1, cl: 0.3 });
  P.bwAo = T(P.stOff, { adv: 0.5 }); P.bwAod = T(P.stOffD, { adv: 0.5 });
  // the book: lands open in his palm, a page turned, shut; across your face with it and back again; open again, right under his nose; and shut, in your face
  P.bwMo = T({ rHx: 10, rHy: -29, bwa: 0, bwo: 1, tip: 18, cl: 0.1 }); P.bwMp = T(P.bwMo, { bwf: 1 }); P.bwMs = T(P.bwMo, { bwo: 0, bwf: 1, tip: 6 }); P.bwM1w = T({ rHx: -6, rHy: -35, bwa: -170, rt: -16, hx: -4, ff: 6, fb: -8, drop: 2, tip: 10, ey: 1, bwf: 1, cl: 0.2 }); P.bwM1 = T({ rHx: 17, rHy: -36, bwa: 6, rt: 12, hx: 6, ff: 14, fb: -9, drop: 2, tip: 0, ey: 1, bwf: 1, cl: 1 }, W(-90, 4, { wr: 27, wx: 5 })); P.bwM1f = T({ rHx: 5, rHy: -20, bwa: 100, rt: 24, hx: 6, ff: 14, fb: -9, drop: 4, tip: -10, ey: 1, bwf: 1, cl: 1.2 }, W(-20, 80, { wr: 25, wx: 5, wd: 0.7 }));
  P.bwM2w = T({ rHx: -3, rHy: -24, bwa: 140, rt: 20, hx: 3, ff: 12, fb: -9, drop: 4, tip: -8, ey: 1, bwf: 1, cl: 0.3 }); P.bwM2 = T({ rHx: 18, rHy: -38, bwa: -16, rt: 0, hx: 6, ff: 14, fb: -8, drop: 1, tip: 2, ey: 1, bwf: 1, cl: 1 }, W(90, -16, { wr: 27, wx: 5 })); P.bwM2f = T({ rHx: 7, rHy: -48, bwa: -100, rt: -14, hx: 4, ff: 12, fb: -7, tip: 10, ey: 1, bwf: 1, cl: 1.3 }, W(20, -100, { wr: 27, wx: 5, wd: 0.7 }));
  P.bwMr = T({ rHx: 8, rHy: -34, bwa: -6, bwo: 1, rt: -4, tip: 12, cl: 0.1 }); P.bwMq = T(P.bwMr, { bwf: 1, tip: 16 }); P.bwMe = T({ rHx: 15, rHy: -37, bwa: 0, bwo: 1, bwf: 1, rt: 8, hx: 3, tip: 2, ey: 2, cl: 0.5 }); P.bwMc = T({ rHx: 19, rHy: -36, bwa: 0, bwo: 0, bwf: 1, rt: 14, hx: 6, ff: 10, fb: -7, tip: -2, ey: 2, cl: 1.4 }); P.bwMh = T({ rHx: 6, rHy: -23, bwa: 30, bwf: 1, tip: 12, ey: 1, cl: 0.3 });
  // the staff: round in his fingers, the lantern to his mouth, and out; your feet swept from under you, and back across you on the way down; lined up; all the way round behind him, and through; and then he watches
  const O = { bwl: 0 }; P.bwLb = T({ rHx: 4, rHy: -14, bwa: -66, rt: 2, tip: -4, cl: 0.1 }); P.bwLp = T(P.bwLb, O, { tip: 12, rt: 8, ey: 1 }); P.bwLt = T({ rHx: 10, rHy: -30, bwa: -64, rt: -4, tip: 8, cl: 0.3 }); P.bwLa = T(O, { rHx: 9, rHy: -25, bwa: 66, rt: 12, drop: 2, ff: 5, fb: -7, tip: 16, cl: 0.1 }); P.bwLk = T(P.bwLa, { tip: -22, rt: 6 });
  P.bwL1w = T(O, { rHx: -6, rHy: -30, bwa: 190, rt: 4, hx: -4, drop: 3, ff: 8, fb: -8, tip: 4, ey: 1, cl: 0.2 }); P.bwL1 = T(O, { rHx: 10, rHy: -18, bwa: 46, rt: 20, hx: 4, drop: 7, ff: 13, fb: -10, tip: -6, ey: 1, cl: 1 }, W(150, 40, { wr: 40, wx: 3 })); P.bwL1f = T(O, { rHx: 14, rHy: -31, bwa: -24, rt: 4, hx: 5, drop: 3, ff: 13, fb: -9, tip: 2, ey: 1, cl: 1.2 }, W(90, -30, { wr: 40, wx: 3, wd: 0.7 }));
  P.bwL2w = T(O, { rHx: 4, rHy: -46, bwa: -96, rt: -10, hx: 1, ff: 10, fb: -8, tip: 8, ey: 1, cl: 0.4 }); P.bwL2 = T(O, { rHx: 12, rHy: -29, bwa: -6, rt: 12, hx: 5, drop: 4, ff: 13, fb: -9, tip: -2, ey: 1, cl: 1 }, W(-90, 0, { wr: 38, wx: 3 })); P.bwL2f = T(O, { rHx: 8, rHy: -22, bwa: 64, rt: 18, hx: 3, drop: 5, ff: 11, fb: -8, tip: 2, ey: 1, cl: 1.1 }, W(-20, 70, { wr: 38, wx: 3, wd: 0.7 }));
  P.bwLw = T(O, { rHx: -8, rHy: -42, bwa: 232, rt: -8, hx: -3, ff: 8, fb: -7, tip: 12, ey: 1, cl: 0.2 }); P.bwLe = T(P.bwLw, { ey: 2, cl: 0.5 }); P.bwLc = T(O, { rHx: 11, rHy: -22, bwa: 52, rt: 12, hx: 4, drop: 3, ff: 12, fb: -9, tip: 4, ey: 2, cl: 1.2 }, W(205, 40, { wr: 40, wx: 3 })); P.bwLf = T(O, { rHx: 4, rHy: -48, bwa: -128, rt: -14, hx: 4, ff: 11, fb: -8, fby: 3, tip: -6, ey: 2, cl: 1.5 }, W(50, -120, { wr: 40, wx: 3 }));
  P.bwLs = T(O, { rHx: 2, rHy: -26, bwa: -112, rt: -6, tip: -24, ey: 0, cl: 0.3 }); P.bwLd = T(O, { rHx: 4, rHy: -26, bwa: -104, rt: 2, tip: 14, ey: 0, cl: 0.1 });
  P.bwGv = T({ rHx: 12, rHy: -24, bwa: 180, bwg: 1, bwf: 1, rt: 4, tip: -4, ey: 1, bwl: 0, cl: 0.15 }); P.bwGvA = T(P.bwGv, { bwa: -540 });
}

// ---------------------------------------------------------------- what happens to whoever it is
const BW_UP = { hero: [-1, 1], duelist: [1, -1], archer: [1, 1], mage: [0, 0], healer: [-1, -1] };          // (which way each of the two goes through you)
NOB_TOSS.nobBorrow = function (a, T, u) {
  const b = a.blows[2], K = a.bt.k, d = View.dirOf(a.actor), G = a.bt.W.give; if (a.bt.R[0] !== u) return null; const t = T - a.t0;
  if (!b || b.nobT == null || T < b.nobT || nobSafe(b)) { if (u.down || a.nobBrk) return null; const k = castBump(t, BW_TAKE - 0.02, BW_TAKE + 0.4, 0.06, 0.3); if (k > 0.02) return { x: -d * 4 * k, up: 0, roll: -d * 5 * k, pose: null };          // (a tug, as it goes)
    for (const i of [1, 0]) { const q = a.blows[i]; if (!q || q.nobT == null || T < q.nobT || nobSafe(q)) continue; const s = T - q.nobT, w = castBump(s, 0, 0.4, 0.05, 0.26), up = BW_UP[K][i]; return w > 0.02 ? { x: d * 7 * w, up: up > 0 ? 7 * w : 0, roll: d * (up > 0 ? 12 : up < 0 ? -9 : 5) * w, pose: up < 0 ? 'kneel' : 'hurt', w } : null; } return null; }
  const s = T - b.nobT, up1 = q => smooth(clamp((G - 0.3 - s) / (q || 0.3), 0, 1)), still = K === 'hero' ? 0.46 : 0;
  if (u.down) { const z = s - still, D = 0.85, k = z / D; return z < 0 || k >= 1 ? null : { x: d * 30 * Math.sin(k * Math.PI), up: nobArc(z, D, 0, 0, 460), roll: d * 360 * smooth(k), pose: 'hurt' }; }
  // the sword: nothing. And then your knees go
  if (K === 'hero') return s < still ? { x: d * 3, up: 0, roll: 0, pose: 'hurt', w: 0.25 } : { x: d * 3, up: 0, roll: d * 4 * up1(), pose: 'kneel', w: smooth(clamp((s - still) / 0.12, 0, 1)) * up1() };
  if (K === 'duelist') { const D = 0.86, k = s / D; return k < 1 ? { x: d * 16 * smooth(k), up: nobArc(s, D, 0, 0, 760), roll: d * 360 * smooth(k), pose: k < 0.85 ? 'hurt' : null } : { x: d * 16 * up1(), up: 0, roll: 0, pose: 'kneel', w: 0.8 * smooth(clamp((s - D) / 0.1, 0, 1)) * up1() }; }
  // the bow, the book: blown down the road on your heels, and back in two hops
  if (K === 'archer' || K === 'mage') { const X = K === 'mage' ? 92 : 78, o = easeOut(clamp(s / 0.5, 0, 1)), h = clamp((s - 0.95) / 0.6, 0, 1), m = K === 'mage' && s < 0.5 ? 1 : 0; return h >= 1 ? null : { x: d * X * o * (1 - h), up: m ? nobArc(s, 0.5, 0, 0, 640) : h > 0 ? 7 * Math.abs(Math.sin(h * TAU)) : 0, roll: m ? d * 360 * smooth(s / 0.5) : d * 14 * (1 - clamp(s / 0.5, 0, 1)), pose: s < 0.42 ? 'hurt' : s < 0.95 ? 'kneel' : null, w: s < 0.42 ? 1 : 0.8 }; }
  // the staff: up, out of sight, for as long as it takes; and down
  const D = 1.7, k = s / D; if (k < 1) return { x: d * 10 * k, up: nobArc(s, D, 0, -14, 1150), roll: d * (1170 * k), pose: 'hurt' }; const q = s - D; if (q < 0.55) return { x: d * 10, up: -14 + 6 * Math.max(0, Math.sin(Math.min(1, q / 0.2) * Math.PI)), roll: d * 90, pose: 'hurt' };
  const z = (q - 0.55) / 0.4; return z >= 1 ? null : { x: d * 10 * (1 - z), up: -14 * (1 - z) + 18 * Math.sin(z * Math.PI), roll: d * 90 * (1 - smooth(Math.min(1, z * 1.3))), pose: z < 0.5 ? 'hurt' : null };
};

// ---------------------------------------------------------------- who is holding it, the camera, and what comes off it
{
  const loan = u => { const V = View, a = V.F && V.F.act; return a && a.bt && (u == null || a.target === u || a.actor === u) ? nobLoan(a, V.dispTime(a, V.F.t)) : null; };
  const b0 = View.bladeOff; View.bladeOff = function (u, t) { return !!(u.side === 'hero' && loan(u)) || !!(b0 && b0.call(this, u, t)); };
  const st0 = ART.nobody.state; ART.nobody.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a); if (!(a && a.bt && a.actor === v.u)) return; p.bw = loan(v.u) === 'him' ? BW_ID.indexOf(a.bt.k) : 0; const T = View.dispTime(a, t), s = T - a.t0;
    const gv = a.lastL + a.bt.W.give, g = a.done && !a.nobBrk ? T - gv : -9, rw = a.done ? smooth(clamp((g + 0.04) / 0.2, 0, 1)) * (1 - smooth(clamp((g - 0.22) / 0.26, 0, 1))) : smooth(clamp((s - 2.28) / 0.2, 0, 1)) * (1 - smooth(clamp((s - BW_TAKE) / 0.22, 0, 1))), uv = View.of(a.target), O = rw > 0.001 && uv && !a.target.down ? nobWpnAt(uv) : null; p.bwv = 0;
    if (O) { const f = v.flip ? -1 : 1, A = f < 0 ? 180 - O.a : O.a, H = { x: (O.x - v.x) * f, y: O.y - v.y - (v.lift || 0) }, r = Math.min(BW_R[a.bt.k], a.bt.k === 'hero' ? 6 : 9), ty = H.y + Math.sin(A * D2R) * r, b = clamp((ty + 23) / 15, 0, 1) * rw; p.rt += 28 * b; p.drop += 7 * b; p.hx += 5 * b; p.ff += 5 * b; p.tip -= 8 * b; const E = p.drop - p.air; p.nvx = H.x; p.nvy = H.y; p.nva = A; p.nvo = O.o; p.rHx = lerp(p.rHx, H.x + Math.cos(A * D2R) * r, rw); p.rHy = lerp(p.rHy, H.y + Math.sin(A * D2R) * r - E, rw); p.bwv = a.done ? smooth(clamp((g + 0.02) / 0.2, 0, 1)) : s >= BW_TAKE ? 1 - smooth(clamp((s - BW_TAKE) / 0.22, 0, 1)) : 0; }
    if (!a.done) v.ord = { t, y: a.target.y + (s < 3.5 || a.bt.k === 'mage' ? 1 : -1) }; else if (T < gv + 0.6) v.ord = { t, y: a.target.y + (!a.nobBrk && T > gv - 0.3 ? 1 : -1) };          // (behind you for the blow, so nothing of it covers you; in front to take and to give back)
  };
  const cam0 = ART.nobody.cineCam; ART.nobody.cineCam = function (V, a, t, c) {
    if (!a.bt) return cam0.call(this, V, a, t, c); if (Settings.motion === 'reduced') return null; const T = V.dispTime(a, t), s = T - a.t0, u = a.target, d = V.dirOf(a.actor), K = a.bt.k, E = a.bt.E, far = K === 'archer' ? smooth(clamp((s - 5) / 0.5, 0, 1)) : 0, e = a.done ? T - a.lastL : s - E, out = a.nobBrk ? 1 - smooth(clamp((e - 0.5) / 0.6, 0, 1)) : K === 'hero' ? 1 - smooth(clamp((e - 1) / 0.7, 0, 1)) : 1 - easeOut(clamp((e - 0.02) / 0.3, 0, 1)), k = smooth(clamp((s - 2.1) / 0.7, 0, 1)) * out; if (k <= 0.001) return null;
    return { x: lerp(c.x, u.x - d * (14 + 34 * far), k), y: lerp(c.y, u.y - 34, k), z: lerp(c.z, 1.75 - 0.4 * far + (K === 'archer' ? 0 : 0.12 * clamp((s - E + 1) / 1, 0, 1)), k) };
  };
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), a = e.act; if (!a || !a.bt) return r; const u = a.target, d = this.dirOf(a.actor), v = this.of(a.actor), K = a.bt.k, Sp = (id, at) => Sfx.play(id, at);
    if (e.type === 'act') { const E = a.bt.E; Sp('nobCatch', BW_TAKE); Sp('nobTwirl', 2.98); Sp('nobCatch', K === 'archer' || K === 'healer' ? 3.36 : 3.4); Sp('nobCloth', BW_TAKE + 0.06); Fx.kind('nobTake2', { a, u, d, uv: this.of(u), t0: a.t0 + BW_TAKE, life: 0.24 }); Sp('nobCloth', a.bt.W.give + E + 0.1);
      if (K === 'healer') { Sp('nobPuff', 3.74); Fx.kind('nobPuff', { a, v, t0: a.t0 + 3.74, life: 1.1 }); } if (K === 'archer') { Sp('nobStep', 5.0); Sp('nobLand', 5.36); Sp('nobBowUp', 5.9); } if (K === 'mage') { Sp('nobPage', 3.4); Sp('nobPage', 6.05); } if (K === 'hero' || K === 'duelist') Sp('nobPull', E - 1); if (K === 'healer') Sp('nobCloth', E - 0.9); return r; }
    if (e.type === 'nobStop') { Fx.kind('nobHome', { a, u, v, k: K, d, t0: e.t, life: 0.15 }); Sp('nobCatch'); return r; } if (e.type !== 'land') return r;
    const k = e.blow.def.k, safe = nobSafe(e.blow), c = { x: u.x - d * 4, y: u.y - 27 };
    if (k !== 'bwE') { const n = k === 'bw1' ? 0 : 1; if (K === 'duelist') Fx.kind('nobStroke', { a, n, u, d, t0: e.t - 0.05, life: 9 }); if (K === 'mage') { Sp('nobBop'); c.y = u.y - 36; } else if (K === 'archer') { Sp('nobTok'); Sp('nobPull'); c.y = u.y - (n ? 40 : 26); } else if (K === 'healer') { Sp('nobTok'); Sp('nobPull'); c.y = u.y - (n ? 28 : 6); } else Sp(K === 'hero' ? 'nobCut' : 'nobPull'); if (!safe) Fx.kind('nobBurst', { x: c.x, y: c.y, d, t0: e.t, life: 0.24, r: 15, seed: n + 2 }); return r; }
    const T = e.t;
    if (K === 'hero') { Sp('nobCut'); Sp('nobShut', 0.42); Fx.kind('nobOpen', { x: u.x, y: u.y - 27, d, thin: safe, t0: T, life: 0.95 }); if (!safe) { this.nobBoom = { t: T + 0.44 }; for (const q of [1, -1]) Fx.dust({ x: u.x, y: u.y, dir: q, n: 7, t0: T + 0.5 }); } }
    if (K === 'duelist') { Sp('nobCut'); Fx.kind('nobStroke', { a, n: 2, u, d, t0: T - 0.05, life: 9 }); a.nobPen = T; if (!safe) { Sp('nobLift', 0.04); Fx.kind('nobLift', { x: u.x, y: u.y, t0: T, life: 0.5, h: 80, seed: 4 }); for (const q of [1, -1]) Fx.dust({ x: u.x + d * 16, y: u.y, dir: q, n: 7, t0: T + 0.86 }); Sp('nobLand', 0.86); } }
    if (K === 'archer') { Sp('nobLoose'); if (!safe) Sp('nobSkid', 0.08); Fx.kind('nobBlast', { x: u.x, y: u.y, d, road: 0, thin: true, hang: 0, t0: T, life: 0.5 }); Fx.kind('nobBurst', { x: c.x, y: c.y, d, t0: T, life: 0.36, r: 40, seed: 5 }); }
    if (K === 'mage') { Sp('nobClap'); Fx.kind('nobBlast', { x: u.x, y: u.y - 6, d, road: 0, thin: safe, hang: 0, t0: T, life: 0.6 }); Fx.kind('nobInk', { x: u.x - d * 18, y: u.y - 38, d, t0: T, life: 1.0 }); if (!safe) for (const q of [1, -1]) Fx.dust({ x: u.x + d * 92, y: u.y, dir: q, n: 6, t0: T + 0.5 }); }
    if (K === 'healer') { Sp('nobGolf'); if (!safe) { Sp('nobLift', 0.03); Fx.kind('nobLift', { x: u.x, y: u.y, t0: T, life: 0.55, h: 150, seed: 2 }); Fx.kind('nobBurst', { x: u.x, y: u.y - 8, d, an: -90, t0: T, life: 0.4, r: 44, seed: 3 }); for (const q of [1, -1]) Fx.dust({ x: u.x, y: u.y, dir: q, n: 9, t0: T }); if (!u.down) { Sp('nobFlat', 1.7); this.nobThud = { t: T + 1.7 }; for (const q of [1, -1]) Fx.dust({ x: u.x + d * 10, y: u.y, dir: q, n: 10, t0: T + 1.7 }); Fx.kind('nobCrack', { x: u.x + d * 10, y: u.y + 1, r: 42, n: 5, seed: 8, t0: T + 1.7, life: 1.6 }); } } }
    if (K === 'archer' || K === 'mage') if (!safe) for (let i = 0; i < 4; i++) Fx.dust({ x: u.x + d * (16 + 18 * i), y: u.y, dir: -d, n: 4, t0: T + 0.05 + 0.07 * i });
    this.shake = { t0: T, amp: safe ? 3 : K === 'hero' ? 2 : K === 'healer' ? 7 : 5, dir: d, len: 0.28 }; return r;
  };
}
Object.assign(FX_KINDS, {
  // two fingers shut on it: a line of light down the length of it, once
  nobTake2(q, e, u) { if (!e.at) { const O = nobWpnAt(e.uv), r = Math.min(BW_R[e.a.bt.k], 9); e.at = O ? { x: Math.round(O.x + Math.cos(O.a * D2R) * r), y: Math.round(O.y + Math.sin(O.a * D2R) * r) } : { x: e.u.x - e.d * 8, y: e.u.y - 22 }; } const { x, y } = e.at, w = Math.round(13 * Math.sin(Math.min(1, u * 1.2) * Math.PI)); if (w < 1) return; q.fillStyle = '#ffffff'; q.fillRect(x - w, y, w * 2, 1); q.fillRect(x, y - (w >> 1), 1, w); q.fillStyle = nobOilC(0); q.fillRect(x - (w >> 1), y - 1, w, 1); q.fillStyle = nobOilC(1); q.fillRect(x - (w >> 1), y + 1, w, 1); },
  // stopped: it comes out of his hand, over once, and back into yours
  nobHome(q, e, u) { if (!e.st) { e.st = {}; prBegin(-50, -50, 50, 50); nobWeapon(e.k, { x: e.k === 'healer' ? -5 : e.k === 'hero' || e.k === 'duelist' ? -13 : 0, y: 0 }, 0, { glow: 0 }); sprKeep(e.st, true, null); } const x = lerp(e.v.x + e.d * 12, e.u.x - e.d * 6, u), y = lerp(e.u.y - 30, e.u.y - 22, u) - 14 * Math.sin(u * Math.PI); sprDraw(q, e.st, x, y, { roll: e.d * (0.4 + u) * TAU, piv: 0.01 }); },
  // (the sword) a thin black line from one side of the stage to the other. It hangs there. Then it opens, the wind goes into it, and it shuts
  nobOpen(q, e, u, dt) {
    const g = easeOut(clamp(dt / 0.06, 0, 1)), s = dt - 0.4, o = e.thin ? 0 : s < 0 ? 0 : Math.sin(clamp(s / 0.34, 0, 1) * Math.PI), end = e.thin ? clamp((dt - 0.12) / 0.2, 0, 1) : clamp((s - 0.34) / 0.16, 0, 1), L = 420; if (end >= 1) return;
    const at = x => Math.round(e.y + x * 0.05 * e.d); const t = View.F.t;
    if (o > 0) for (let i = 0; i < 64; i++) { const h = k => hash2(i, k, 31), side = i % 2 ? 1 : -1, x = (h(1) - 0.5) * 2 * 330, f = (s * 3.2 + h(2)) % 1, r = 74 * (1 - f * f) + 4, l = 14 + 26 * f; for (let j = 0; j < l; j++) { if (hash2(j >> 2, i, 5) < 0.2) continue; q.fillStyle = j < l * 0.5 ? '#e8e4f0' : '#7a7690'; q.fillRect(Math.round(e.x + x * (0.75 + 0.25 * (r / 66)) ), at(x) + side * Math.round(r + j), 1, 1); } }
    for (let x = -L; x < L; x++) { const a = x * e.d, k = (a + L) / (2 * L); if (k > g) continue; if (end > 0 && Math.abs(x) / L > 1 - end) continue; const X = Math.round(e.x + x), Y = at(x), w = o * 8 * Math.pow(Math.max(0, 1 - Math.abs(x) / 350), 0.7) * (0.86 + 0.14 * Math.sin(x * 0.19) + 0.1 * Math.sin(x * 0.07 + 2)), h = Math.max(0, Math.round(w)); q.fillStyle = '#06050b'; q.fillRect(X, Y - h, 1, h * 2 + 1 + (Math.abs(x) < 260 ? 1 : 0)); if ((x + Math.floor(t * 60)) % 23 > 5) { q.fillStyle = nobOilC(Math.floor((x + L + t * 60) / 23)); q.fillRect(X, Y - h - 1, 1, 1); if (h > 1) q.fillRect(X, Y + h + 2, 1, 1); } }
  },
  // (the rapier) the strokes of his letter, standing in the air behind you until the last one; then all of it at once
  nobStroke(q, e, u, dt) {
    const a = e.a, P = a.nobPen, T = View.F.t; if (a.nobBrk || View.F.act !== a || a.done && P == null) { if (e.off == null) e.off = dt; } const z = P == null ? 0 : T - P, o = e.off != null ? (dt - e.off) / 0.18 : P == null ? 0 : clamp((z - 0.3) / 0.35, 0, 1); if (o >= 1) { e.life = 0; return; }
    const H = 24, W = 17, S = [[[-W, H], [-W, -H]], [[-W, -H], [W, H]], [[W, H], [W, -H]]][e.n], cx = e.u.x, cy = e.u.y - 27, g = easeOut(clamp(dt / 0.08, 0, 1)), n = Math.ceil(Math.hypot(S[1][0] - S[0][0], S[1][1] - S[0][1])), hot = P == null ? 0 : Math.exp(-z * 7);
    for (let i = 0; i < n * g; i++) { const k = i / n; if (hash2(i, e.n, 3) < o) continue; const x = cx + lerp(S[0][0], S[1][0], k) + 1.2 * Math.sin(k * 5 + e.n), y = cy + lerp(S[0][1], S[1][1], k), w = Math.max(1, Math.round((1 + 3 * Math.sin(Math.PI * Math.min(1, k * 1.15))) * (1 + 1.4 * hot))); q.fillStyle = hot > 0.45 ? '#ffffff' : '#07060c'; q.fillRect(Math.round(x - w / 2), Math.round(y), w, 2); q.fillStyle = nobOilC(Math.floor(k * 3 + e.n + T * 2)); q.fillRect(Math.round(x + w / 2), Math.round(y), 1, 2); }
  },
  // (the lantern) out: a thread of smoke
  nobPuff(q, e, u, dt) { const v = e.v, f = v.flip ? -1 : 1, x0 = v.x + f * 18, y0 = v.y - 38; for (let i = 0; i < 26; i++) { const s = dt - i * 0.022; if (s < 0) continue; const y = y0 - 34 * s, x = x0 + f * 6 * s + (2 + 5 * s) * Math.sin(s * 6 + i * 0.12); if (s > 0.75) continue; q.fillStyle = s < 0.25 ? '#c8c4d4' : s < 0.5 ? '#8a869e' : '#5e5a72'; q.fillRect(Math.round(x), Math.round(y), s < 0.4 ? 2 : 1, 1); } },
  // (the book) the writing blown clean off the page: five lines of it, straight through you and off down the road
  nobInk(q, e, u, dt) { const k = easeOut(clamp(dt / 0.7, 0, 1)); for (let r = 0; r < 6; r++) { const c = r - 2.5; for (let i = 0; i < 17; i++) { const D = 26 + 330 * k * (0.7 + 0.3 * hash2(r, 1, 2)) - i * 8; if (D < 4 || u > 0.55 + 0.45 * hash2(i, r, 9)) continue; if (i % 5 === 4) continue; const x = Math.round(e.x + e.d * D), y = Math.round(e.y + c * (5 + D * 0.12) + 3 * Math.sin(D * 0.045 + r)), m = Math.floor(16 * hash2(i, r, 4)); q.fillStyle = '#07060c'; q.fillRect(x, y, 4, 1); q.fillRect(x + (m & 3), y - 2, 1, 5); if (m & 4) q.fillRect(x, y + 2, 3, 1); if (m & 8) q.fillRect(x + 3, y - 2, 1, 3); q.fillStyle = nobOilC(i + r); q.fillRect(x + (m & 3), y - 3, 1, 1); } } },
});
for (const k of ['nobOpen', 'nobStroke', 'nobInk']) FX_FLOOR.add(k);
Object.assign(SOUNDS, {
  nobCut(S, t) { S.swish(t - 0.02, { dur: 0.16, f0: 1800, fp: 6800, f1: 5200, q: 2.4, gain: 0.2, peak: 0.4, pan: -0.1 }); S.tone(t, 0.7, { type: 'sine', f0: 3140, f1: 3120, gain: 0.035, attack: 0.002 }); },
  nobTwirl(S, t) { for (let i = 0; i < 3; i++) S.swish(t + i * 0.12, { dur: 0.1, f0: 900, fp: 2400 - 300 * i, f1: 1100, q: 1.6, gain: 0.07, peak: 0.5 }); },
  nobShut(S, t) { S.swish(t - 0.3, { dur: 0.34, f0: 240, fp: 1500, f1: 400, q: 0.8, gain: 0.2, peak: 0.85 }); S.thump(t, { f0: 110, f1: 34, dur: 0.5, gain: 0.5 }); S.burst(t, { dur: 0.05, f: 1500, q: 1.5, gain: 0.2 }); },
  nobBop(S, t) { S.thump(t, { f0: 190, f1: 96, dur: 0.1, gain: 0.3 }); S.burst(t, { dur: 0.045, f: 900, f1: 420, type: 'lowpass', gain: 0.24 }); },
  nobPage(S, t) { S.swish(t, { dur: 0.22, f0: 1600, fp: 4200, f1: 2400, q: 1.4, gain: 0.07, peak: 0.6, pan: 0.1 }); },
  nobPuff(S, t) { S.swish(t, { dur: 0.3, f0: 700, fp: 1500, f1: 500, q: 0.9, gain: 0.12, peak: 0.25, pan: 0.2 }); },
  nobBowUp(S, t) { for (let i = 0; i < 6; i++) S.burst(t + i * 0.07, { dur: 0.03, f: 620 + 60 * i, q: 5, gain: 0.07 + 0.012 * i }); },
  nobLoose(S, t) { S.tone(t - 0.07, 0.3, { type: 'triangle', f0: 190, f1: 120, gain: 0.16, attack: 0.002 }); S.swish(t - 0.06, { dur: 0.3, f0: 900, fp: 3600, f1: 900, q: 1, gain: 0.2, peak: 0.25, pan: -0.3 }); S.thump(t, { f0: 130, f1: 44, dur: 0.25, gain: 0.4 }); },
  nobClap(S, t) { S.burst(t, { dur: 0.06, f: 1500, f1: 500, type: 'lowpass', gain: 0.5 }); S.thump(t, { f0: 150, f1: 36, dur: 0.45, gain: 0.5 }); S.swish(t + 0.02, { dur: 0.6, f0: 1800, fp: 800, f1: 200, q: 0.6, gain: 0.2, peak: 0.1, pan: -0.4 }); },
  nobGolf(S, t) { S.swish(t - 0.14, { dur: 0.16, f0: 500, fp: 2600, f1: 2200, q: 1.1, gain: 0.2, peak: 0.9 }); S.burst(t, { dur: 0.04, f: 1900, q: 3, gain: 0.4 }); S.thump(t, { f0: 240, f1: 70, dur: 0.2, gain: 0.45 }); S.swish(t + 0.05, { dur: 0.9, f0: 1400, fp: 3000, f1: 4200, q: 4, gain: 0.05, peak: 0.3 }); },
});
